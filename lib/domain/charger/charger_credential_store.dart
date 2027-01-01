import 'charger_models.dart';

/// Persists the Ohme session outside source code.
abstract class ChargerCredentialStore {
  Future<OhmeSession?> read();

  Future<void> write(OhmeSession session);

  Future<void> clear();
}

/// In-memory store used by tests and as a safe fallback.
class MemoryChargerCredentialStore implements ChargerCredentialStore {
  OhmeSession? _session;

  @override
  Future<OhmeSession?> read() async => _session;

  @override
  Future<void> write(OhmeSession session) async {
    _session = session;
  }

  @override
  Future<void> clear() async {
    _session = null;
  }
}
