import '../models/capability.dart';
import '../models/connection_status.dart';
import '../models/remote_command.dart';
import '../models/vehicle_snapshot.dart';
import 'capability_catalog.dart';
import 'vehicle_integration.dart';

/// Default integration used until an authorised provider is configured.
class UnconfiguredVehicleIntegration implements VehicleIntegration {
  @override
  String get providerId => 'unconfigured';

  @override
  Future<VehicleConnectionStatus> getConnectionStatus() async {
    return VehicleConnectionStatus.notConfigured();
  }

  @override
  Future<VehicleSnapshot> fetchFreshSnapshot() async {
    return VehicleSnapshot.unavailable();
  }

  @override
  Future<List<VehicleCapability>> getCapabilities() async {
    return CapabilityCatalog.all;
  }

  @override
  Future<RemoteCommandResult> sendCommand(RemoteCommandRequest request) async {
    final VehicleCapability? capability = _capabilityFor(request.type);
    final String reason =
        capability?.summary ??
        'No authorised vehicle interface is configured for this command.';

    return RemoteCommandResult(
      requestId: request.id,
      type: request.type,
      status: RemoteCommandStatus.unavailable,
      message:
          'Command not sent. $reason Vehicle integration has not yet been configured.',
      completedAt: DateTime.now().toUtc(),
    );
  }

  VehicleCapability? _capabilityFor(RemoteCommandType type) {
    try {
      return CapabilityCatalog.byId(type.wireName);
    } on StateError {
      return null;
    }
  }
}
