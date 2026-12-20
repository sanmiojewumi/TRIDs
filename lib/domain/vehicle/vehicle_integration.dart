import '../models/capability.dart';
import '../models/connection_status.dart';
import '../models/remote_command.dart';
import '../models/vehicle_snapshot.dart';

/// Provider-independent vehicle integration boundary.
///
/// Diagnostic connectivity and remote-control connectivity remain separate.
/// Implementations must never report success without a vehicle acknowledgement.
abstract class VehicleIntegration {
  String get providerId;

  Future<VehicleConnectionStatus> getConnectionStatus();

  Future<VehicleSnapshot> fetchFreshSnapshot();

  Future<List<VehicleCapability>> getCapabilities();

  Future<RemoteCommandResult> sendCommand(RemoteCommandRequest request);
}
