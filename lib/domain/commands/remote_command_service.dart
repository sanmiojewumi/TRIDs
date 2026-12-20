import 'dart:math';

import '../../core/constants/app_constants.dart';
import '../auth/auth_gateway.dart';
import '../models/audit_entry.dart';
import '../models/auth_session.dart';
import '../models/connection_status.dart';
import '../models/remote_command.dart';
import '../models/vehicle_snapshot.dart';
import '../vehicle/vehicle_integration.dart';
import 'command_audit_log.dart';

/// Executes remote commands through the required safety pipeline.
///
/// A submitted command is never treated as completed. Success requires a
/// vehicle acknowledgement and a confirmed resulting state.
class RemoteCommandService {
  RemoteCommandService({
    required this._authGateway,
    required this._integration,
    required this._auditLog,
    DateTime Function()? clock,
    String Function()? idFactory,
  }) : _clock = clock ?? DateTime.now,
       _idFactory = idFactory ?? _defaultId;

  final AuthGateway _authGateway;
  final VehicleIntegration _integration;
  final CommandAuditLog _auditLog;
  final DateTime Function() _clock;
  final String Function() _idFactory;

  final Set<String> _usedNonces = <String>{};
  final List<DateTime> _recentAttempts = <DateTime>[];

  CommandAuditLog get auditLog => _auditLog;

  RemoteCommandRequest createRequest({
    required RemoteCommandType type,
    required RemoteCommandConfirmation confirmation,
  }) {
    final DateTime now = _clock().toUtc();
    return RemoteCommandRequest(
      id: _idFactory(),
      type: type,
      nonce: _idFactory(),
      issuedAt: now,
      expiresAt: now.add(AppConstants.commandExpiry),
      confirmation: confirmation,
    );
  }

  Future<RemoteCommandResult> execute(RemoteCommandRequest request) async {
    final DateTime now = _clock().toUtc();
    final AuthSession session = _authGateway.currentSession();

    final RemoteCommandResult? gateFailure = await _evaluateGates(
      request: request,
      session: session,
      now: now,
    );
    if (gateFailure != null) {
      _record(session, gateFailure);
      return gateFailure;
    }

    _recentAttempts.add(now);

    final RemoteCommandResult result = await _integration.sendCommand(request);
    _record(session, result);
    return result;
  }

  Future<RemoteCommandResult?> _evaluateGates({
    required RemoteCommandRequest request,
    required AuthSession session,
    required DateTime now,
  }) async {
    if (now.isAfter(request.expiresAt)) {
      return _reject(
        request,
        RemoteCommandStatus.expired,
        'Command expired before it could be submitted.',
      );
    }

    if (_usedNonces.contains(request.nonce)) {
      return _reject(
        request,
        RemoteCommandStatus.rejected,
        'Replay protection rejected a reused command nonce.',
      );
    }

    // Consume the nonce as soon as the request is evaluated so a captured
    // command cannot be replayed after a later gate failure.
    _usedNonces.add(request.nonce);

    if (_isRateLimited(now)) {
      return _reject(
        request,
        RemoteCommandStatus.rejected,
        'Rate limit reached. Wait before sending another remote command.',
      );
    }

    if (!request.confirmation.explicitlyConfirmed) {
      return _reject(
        request,
        RemoteCommandStatus.rejected,
        'Explicit user confirmation is required.',
      );
    }

    if (!session.isAuthenticated) {
      return _reject(
        request,
        RemoteCommandStatus.rejected,
        'Authentication is required. Account sign-in will be implemented in Phase 2.',
      );
    }

    final VehicleConnectionStatus connection =
        await _integration.getConnectionStatus();
    if (!connection.isConnected) {
      return _reject(
        request,
        RemoteCommandStatus.unavailable,
        'Vehicle ownership and a live connection could not be verified. ${connection.explanation}',
      );
    }

    final VehicleSnapshot snapshot = await _integration.fetchFreshSnapshot();

    if (request.type == RemoteCommandType.powerOff) {
      if (!request.confirmation.confirmedStationaryInPark) {
        return _reject(
          request,
          RemoteCommandStatus.rejected,
          'Remote power-off requires confirmation that the vehicle is stationary and in Park.',
        );
      }
      if (!snapshot.isConfirmedStationaryInPark) {
        return _reject(
          request,
          RemoteCommandStatus.rejected,
          'Remote power-off was blocked because the vehicle did not confirm that it is stationary and in Park.',
        );
      }
    }

    if (request.type == RemoteCommandType.fullVehicleActivation) {
      return _reject(
        request,
        RemoteCommandStatus.unavailable,
        'Full vehicle activation is not verified for this IM6. Manufacturer documentation requires a valid key, driver presence and brake application to enter READY. Safety interlocks will not be bypassed.',
      );
    }

    return null;
  }

  bool _isRateLimited(DateTime now) {
    _recentAttempts.removeWhere(
      (DateTime attempt) =>
          now.difference(attempt) > const Duration(hours: 1),
    );
    if (_recentAttempts.length >= AppConstants.commandHourlyLimit) {
      return true;
    }
    if (_recentAttempts.isEmpty) {
      return false;
    }
    return now.difference(_recentAttempts.last) <
        AppConstants.commandRateLimitWindow;
  }

  RemoteCommandResult _reject(
    RemoteCommandRequest request,
    RemoteCommandStatus status,
    String message,
  ) {
    return RemoteCommandResult(
      requestId: request.id,
      type: request.type,
      status: status,
      message: message,
      completedAt: _clock().toUtc(),
    );
  }

  void _record(AuthSession session, RemoteCommandResult result) {
    _auditLog.record(
      CommandAuditEntry(
        id: result.requestId,
        commandType: result.type,
        status: result.status,
        message: result.message,
        recordedAt: result.completedAt,
        userId: session.userId,
      ),
    );
  }

  static String _defaultId() {
    final Random random = Random.secure();
    final int value = random.nextInt(1 << 32);
    return '${DateTime.now().toUtc().microsecondsSinceEpoch}-$value';
  }
}
