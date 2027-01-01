import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:material_ui/material_ui.dart';

import '../data/secure_charger_credential_store.dart';
import '../domain/auth/auth_gateway.dart';
import '../domain/charger/charger_credential_store.dart';
import '../domain/charger/charger_models.dart';
import '../domain/charger/ohme_charger_service.dart';
import '../domain/commands/command_audit_log.dart';
import '../domain/commands/remote_command_service.dart';
import '../domain/models/audit_entry.dart';
import '../domain/models/auth_session.dart';
import '../domain/models/capability.dart';
import '../domain/models/connection_status.dart';
import '../domain/models/vehicle_identity.dart';
import '../domain/models/vehicle_snapshot.dart';
import '../domain/vehicle/unconfigured_vehicle_integration.dart';
import '../domain/vehicle/vehicle_integration.dart';

final themeModeProvider = NotifierProvider<ThemeModeNotifier, ThemeMode>(
  ThemeModeNotifier.new,
);

class ThemeModeNotifier extends Notifier<ThemeMode> {
  @override
  ThemeMode build() => ThemeMode.dark;

  void setThemeMode(ThemeMode mode) {
    state = mode;
  }
}

final authGatewayProvider = Provider<AuthGateway>((Ref ref) {
  return UnconfiguredAuthGateway();
});

final authSessionProvider = Provider<AuthSession>((Ref ref) {
  return ref.watch(authGatewayProvider).currentSession();
});

final vehicleIdentityProvider = Provider<VehicleIdentity>((Ref ref) {
  return VehicleIdentity.personalIm6();
});

final vehicleIntegrationProvider = Provider<VehicleIntegration>((Ref ref) {
  return UnconfiguredVehicleIntegration();
});

final commandAuditLogProvider = Provider<CommandAuditLog>((Ref ref) {
  return CommandAuditLog();
});

final remoteCommandServiceProvider = Provider<RemoteCommandService>((Ref ref) {
  return RemoteCommandService(
    authGateway: ref.watch(authGatewayProvider),
    integration: ref.watch(vehicleIntegrationProvider),
    auditLog: ref.watch(commandAuditLogProvider),
  );
});

final connectionStatusProvider = FutureProvider<VehicleConnectionStatus>((
  Ref ref,
) {
  return ref.watch(vehicleIntegrationProvider).getConnectionStatus();
});

final vehicleSnapshotProvider = FutureProvider<VehicleSnapshot>((Ref ref) {
  return ref.watch(vehicleIntegrationProvider).fetchFreshSnapshot();
});

final capabilitiesProvider = FutureProvider<List<VehicleCapability>>((Ref ref) {
  return ref.watch(vehicleIntegrationProvider).getCapabilities();
});

final chargerCredentialStoreProvider = Provider<ChargerCredentialStore>((
  Ref ref,
) {
  return SecureChargerCredentialStore();
});

final ohmeChargerServiceProvider = Provider<OhmeChargerService>((Ref ref) {
  return OhmeChargerService(store: ref.watch(chargerCredentialStoreProvider));
});

final chargerSnapshotProvider = FutureProvider<ChargerSnapshot>((Ref ref) {
  return ref.watch(ohmeChargerServiceProvider).currentSnapshot();
});

final auditEntriesProvider =
    NotifierProvider<AuditEntriesNotifier, List<CommandAuditEntry>>(
      AuditEntriesNotifier.new,
    );

class AuditEntriesNotifier extends Notifier<List<CommandAuditEntry>> {
  @override
  List<CommandAuditEntry> build() {
    return ref.watch(commandAuditLogProvider).entries;
  }

  void refresh() {
    state = ref.read(commandAuditLogProvider).entries;
  }
}
