import 'charger_credential_store.dart';
import 'charger_models.dart';
import 'ohme_client.dart';

/// Connects the owner's Ohme charger and never invents a reading or a success.
class OhmeChargerService {
  OhmeChargerService({required this._store, OhmeClient? client})
    : _client = client ?? OhmeClient();

  final ChargerCredentialStore _store;
  final OhmeClient _client;

  Future<ChargerSnapshot> currentSnapshot() async {
    final OhmeSession? stored = await _store.read();
    if (stored == null) {
      return const ChargerSnapshot.disconnected(
        message: 'Connect your Ohme charger to see live charging data.',
      );
    }
    try {
      return await _client.fetchSnapshot(stored);
    } on OhmeAuthException {
      final OhmeSession refreshed = await _client.refresh(stored);
      await _store.write(refreshed);
      return _client.fetchSnapshot(refreshed);
    }
  }

  Future<ChargerSnapshot> connect({
    required String email,
    required String password,
  }) async {
    final OhmeSession session = await _client.signIn(
      email: email.trim(),
      password: password,
    );
    await _store.write(session);
    return _client.fetchSnapshot(session);
  }

  Future<void> disconnect() => _store.clear();

  Future<ChargerCommandResult> pause() {
    return _command(
      send: _client.pause,
      acknowledgedWhen: (ChargerSnapshot snapshot) =>
          snapshot.status == 'Paused',
      successMessage: 'Ohme acknowledged the pause.',
    );
  }

  Future<ChargerCommandResult> resume() {
    return _command(
      send: _client.resume,
      acknowledgedWhen: (ChargerSnapshot snapshot) =>
          snapshot.status == 'Charging' ||
          snapshot.mode == 'Smart charge' ||
          snapshot.mode == 'Max charge',
      successMessage: 'Ohme acknowledged the resume.',
    );
  }

  Future<ChargerCommandResult> _command({
    required Future<void> Function(OhmeSession session) send,
    required bool Function(ChargerSnapshot snapshot) acknowledgedWhen,
    required String successMessage,
  }) async {
    final OhmeSession? session = await _store.read();
    if (session == null) {
      return const ChargerCommandResult(
        acknowledged: false,
        message: 'Connect the Ohme charger before sending a command.',
      );
    }
    try {
      final ChargerSnapshot before = await _client.fetchSnapshot(session);
      if (before.status == 'Unplugged') {
        return const ChargerCommandResult(
          acknowledged: false,
          message: 'The charger reports that no vehicle is plugged in.',
        );
      }
      await send(session);
      final ChargerSnapshot after = await _client.fetchSnapshot(session);
      if (!acknowledgedWhen(after)) {
        return const ChargerCommandResult(
          acknowledged: false,
          message: 'Ohme did not confirm the new charger state.',
        );
      }
      return ChargerCommandResult(acknowledged: true, message: successMessage);
    } on OhmeAuthException catch (error) {
      return ChargerCommandResult(acknowledged: false, message: error.message);
    } on OhmeApiException catch (error) {
      return ChargerCommandResult(acknowledged: false, message: error.message);
    }
  }
}
