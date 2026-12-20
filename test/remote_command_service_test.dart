import 'package:flutter_test/flutter_test.dart';
import 'package:im6_smartdrive/domain/auth/auth_gateway.dart';
import 'package:im6_smartdrive/domain/commands/command_audit_log.dart';
import 'package:im6_smartdrive/domain/commands/remote_command_service.dart';
import 'package:im6_smartdrive/domain/models/auth_session.dart';
import 'package:im6_smartdrive/domain/models/remote_command.dart';
import 'package:im6_smartdrive/domain/vehicle/unconfigured_vehicle_integration.dart';

class _SignedInAuthGateway implements AuthGateway {
  @override
  AuthSession currentSession() {
    return const AuthSession(
      isAuthenticated: true,
      userId: 'owner-1',
      displayName: 'Owner',
    );
  }
}

void main() {
  late CommandAuditLog auditLog;
  late UnconfiguredVehicleIntegration integration;

  setUp(() {
    auditLog = CommandAuditLog();
    integration = UnconfiguredVehicleIntegration();
  });

  test('unconfigured integration never reports command success', () async {
    final RemoteCommandRequest request = RemoteCommandRequest(
      id: 'cmd-1',
      type: RemoteCommandType.lock,
      nonce: 'nonce-1',
      issuedAt: DateTime.utc(2026, 1, 1),
      expiresAt: DateTime.utc(2026, 1, 1, 0, 1),
      confirmation: const RemoteCommandConfirmation(explicitlyConfirmed: true),
    );

    final RemoteCommandResult result = await integration.sendCommand(request);

    expect(result.isSuccess, isFalse);
    expect(result.status, RemoteCommandStatus.unavailable);
    expect(result.vehicleStateSummary, isNull);
  });

  test('commands are rejected when the user is not authenticated', () async {
    final RemoteCommandService service = RemoteCommandService(
      authGateway: UnconfiguredAuthGateway(),
      integration: integration,
      auditLog: auditLog,
    );

    final RemoteCommandRequest request = service.createRequest(
      type: RemoteCommandType.lock,
      confirmation: const RemoteCommandConfirmation(explicitlyConfirmed: true),
    );
    final RemoteCommandResult result = await service.execute(request);

    expect(result.isSuccess, isFalse);
    expect(result.status, RemoteCommandStatus.rejected);
    expect(result.message, contains('Authentication is required'));
    expect(auditLog.entries, hasLength(1));
  });

  test(
    'full vehicle activation stays unavailable without a verified API',
    () async {
      final RemoteCommandService service = RemoteCommandService(
        authGateway: _SignedInAuthGateway(),
        integration: integration,
        auditLog: auditLog,
      );

      final RemoteCommandRequest request = service.createRequest(
        type: RemoteCommandType.fullVehicleActivation,
        confirmation: const RemoteCommandConfirmation(
          explicitlyConfirmed: true,
        ),
      );
      final RemoteCommandResult result = await service.execute(request);

      expect(result.isSuccess, isFalse);
      expect(result.status, RemoteCommandStatus.unavailable);
      expect(result.message.toLowerCase(), contains('not yet been configured'));
    },
  );

  test(
    'power-off is blocked without a confirmed stationary Park state',
    () async {
      final RemoteCommandService service = RemoteCommandService(
        authGateway: _SignedInAuthGateway(),
        integration: integration,
        auditLog: auditLog,
      );

      final RemoteCommandRequest request = service.createRequest(
        type: RemoteCommandType.powerOff,
        confirmation: const RemoteCommandConfirmation(
          explicitlyConfirmed: true,
          confirmedStationaryInPark: true,
        ),
      );
      final RemoteCommandResult result = await service.execute(request);

      expect(result.isSuccess, isFalse);
      expect(
        result.status,
        anyOf(RemoteCommandStatus.unavailable, RemoteCommandStatus.rejected),
      );
    },
  );

  test('replayed nonces are rejected', () async {
    final RemoteCommandService service = RemoteCommandService(
      authGateway: UnconfiguredAuthGateway(),
      integration: integration,
      auditLog: auditLog,
    );

    final RemoteCommandRequest first = service.createRequest(
      type: RemoteCommandType.unlock,
      confirmation: const RemoteCommandConfirmation(explicitlyConfirmed: true),
    );
    await service.execute(first);

    final RemoteCommandResult replay = await service.execute(first);
    expect(replay.status, RemoteCommandStatus.rejected);
    expect(replay.message, contains('Replay protection'));
  });
}
