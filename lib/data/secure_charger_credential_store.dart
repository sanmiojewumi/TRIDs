import 'package:flutter_secure_storage/flutter_secure_storage.dart';

import '../domain/charger/charger_credential_store.dart';
import '../domain/charger/charger_models.dart';

/// Stores the Ohme session in platform secure storage.
class SecureChargerCredentialStore implements ChargerCredentialStore {
  SecureChargerCredentialStore({FlutterSecureStorage? storage})
    : _storage = storage ?? const FlutterSecureStorage();

  final FlutterSecureStorage _storage;

  static const String _email = 'ohme_email';
  static const String _idToken = 'ohme_id_token';
  static const String _refresh = 'ohme_refresh_token';
  static const String _serial = 'ohme_serial';
  static const String _name = 'ohme_charger_name';

  @override
  Future<OhmeSession?> read() async {
    final String? email = await _storage.read(key: _email);
    final String? idToken = await _storage.read(key: _idToken);
    final String? refresh = await _storage.read(key: _refresh);
    final String? serial = await _storage.read(key: _serial);
    final String? name = await _storage.read(key: _name);
    if (email == null ||
        idToken == null ||
        refresh == null ||
        serial == null ||
        name == null) {
      return null;
    }
    return OhmeSession(
      email: email,
      idToken: idToken,
      refreshToken: refresh,
      serial: serial,
      chargerName: name,
    );
  }

  @override
  Future<void> write(OhmeSession session) async {
    await _storage.write(key: _email, value: session.email);
    await _storage.write(key: _idToken, value: session.idToken);
    await _storage.write(key: _refresh, value: session.refreshToken);
    await _storage.write(key: _serial, value: session.serial);
    await _storage.write(key: _name, value: session.chargerName);
  }

  @override
  Future<void> clear() async {
    await _storage.delete(key: _email);
    await _storage.delete(key: _idToken);
    await _storage.delete(key: _refresh);
    await _storage.delete(key: _serial);
    await _storage.delete(key: _name);
  }
}
