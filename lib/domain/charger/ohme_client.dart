import 'dart:convert';
import 'dart:io';

import 'charger_models.dart';
import 'ohme_parser.dart';

/// HTTP transport so Ohme calls can be tested without the network.
abstract class OhmeTransport {
  Future<OhmeHttpResponse> send({
    required String method,
    required Uri uri,
    Map<String, String>? headers,
    String? body,
  });
}

class OhmeHttpResponse {
  const OhmeHttpResponse({required this.statusCode, required this.body});

  final int statusCode;
  final String body;
}

/// Real HTTPS transport for the Ohme account API.
class IoOhmeTransport implements OhmeTransport {
  @override
  Future<OhmeHttpResponse> send({
    required String method,
    required Uri uri,
    Map<String, String>? headers,
    String? body,
  }) async {
    final HttpClient client = HttpClient();
    try {
      final HttpClientRequest request = await client.openUrl(method, uri);
      headers?.forEach(request.headers.set);
      if (body != null) {
        request.add(utf8.encode(body));
      }
      final HttpClientResponse response = await request.close();
      final String text = await response.transform(utf8.decoder).join();
      return OhmeHttpResponse(statusCode: response.statusCode, body: text);
    } finally {
      client.close(force: true);
    }
  }
}

class OhmeAuthException implements Exception {
  OhmeAuthException(this.message);
  final String message;

  @override
  String toString() => message;
}

class OhmeApiException implements Exception {
  OhmeApiException(this.message);
  final String message;

  @override
  String toString() => message;
}

/// Client for the owner's Ohme account.
///
/// Ohme does not publish a developer API. This client signs in with the
/// owner's Ohme email and password, then reads the charger session.
class OhmeClient {
  OhmeClient({OhmeTransport? transport})
    : _transport = transport ?? IoOhmeTransport();

  final OhmeTransport _transport;

  // Public Firebase client identifier used by the Ohme account sign-in.
  static const String _firebaseKey = 'AIzaSyC8ZeZngm33tpOXLpbXeKfwtyZ1WrkbdBY';

  Future<OhmeSession> signIn({
    required String email,
    required String password,
  }) async {
    final OhmeHttpResponse response = await _transport.send(
      method: 'POST',
      uri: Uri.parse(
        'https://www.googleapis.com/identitytoolkit/v3/relyingparty/verifyPassword?key=$_firebaseKey',
      ),
      headers: <String, String>{
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body:
          'email=${Uri.encodeQueryComponent(email)}&password=${Uri.encodeQueryComponent(password)}&returnSecureToken=true',
    );
    if (response.statusCode != 200) {
      throw OhmeAuthException(
        'Ohme sign-in failed. Check the email and password. If the Ohme account uses Google sign-in, set an Ohme password first.',
      );
    }
    final Map<String, dynamic> json = _jsonMap(response.body);
    final String? idToken = json['idToken'] as String?;
    final String? refresh = json['refreshToken'] as String?;
    if (idToken == null || refresh == null) {
      throw OhmeAuthException('Ohme sign-in did not return a session.');
    }

    final Map<String, dynamic> account = await _getJson(
      '/v1/users/me/account',
      idToken,
    );
    final List<dynamic> devices =
        account['chargeDevices'] as List<dynamic>? ?? <dynamic>[];
    if (devices.isEmpty) {
      throw OhmeApiException('No Ohme charger is linked to this account.');
    }
    final Map<String, dynamic> device = _asMap(devices.first);
    final String? serial = device['id'] as String?;
    final String name =
        device['modelTypeDisplayName'] as String? ?? 'Ohme charger';
    if (serial == null || serial.isEmpty) {
      throw OhmeApiException('The Ohme charger did not return an identifier.');
    }
    return OhmeSession(
      email: email,
      idToken: idToken,
      refreshToken: refresh,
      serial: serial,
      chargerName: name,
    );
  }

  Future<OhmeSession> refresh(OhmeSession session) async {
    final OhmeHttpResponse response = await _transport.send(
      method: 'POST',
      uri: Uri.parse(
        'https://securetoken.googleapis.com/v1/token?key=$_firebaseKey',
      ),
      headers: <String, String>{
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body:
          'grant_type=refresh_token&refresh_token=${Uri.encodeQueryComponent(session.refreshToken)}',
    );
    if (response.statusCode != 200) {
      throw OhmeAuthException('The Ohme session expired. Sign in again.');
    }
    final Map<String, dynamic> json = _jsonMap(response.body);
    final String? idToken = json['id_token'] as String?;
    final String? refreshToken = json['refresh_token'] as String?;
    if (idToken == null || refreshToken == null) {
      throw OhmeAuthException('The Ohme session could not be refreshed.');
    }
    return OhmeSession(
      email: session.email,
      idToken: idToken,
      refreshToken: refreshToken,
      serial: session.serial,
      chargerName: session.chargerName,
    );
  }

  Future<ChargerSnapshot> fetchSnapshot(OhmeSession session) async {
    final Object decoded = await _getDecoded(
      '/v1/chargeSessions',
      session.idToken,
    );
    final Map<String, dynamic> chargeSession = _firstSession(decoded);
    return parseOhmeSession(
      session: chargeSession,
      chargerName: session.chargerName,
    );
  }

  Future<void> pause(OhmeSession session) async {
    await _post('/v1/chargeSessions/${session.serial}/stop', session.idToken);
  }

  Future<void> resume(OhmeSession session) async {
    await _post('/v1/chargeSessions/${session.serial}/resume', session.idToken);
  }

  Future<Map<String, dynamic>> _getJson(String path, String token) async {
    return _asMap(await _getDecoded(path, token));
  }

  Future<Object> _getDecoded(String path, String token) async {
    final OhmeHttpResponse response = await _transport.send(
      method: 'GET',
      uri: Uri.parse('https://api.ohme.io$path'),
      headers: <String, String>{
        'Authorization': 'Firebase $token',
        'Content-Type': 'application/json',
      },
    );
    if (response.statusCode == 401) {
      throw OhmeAuthException('The Ohme session expired. Sign in again.');
    }
    if (response.statusCode != 200) {
      throw OhmeApiException('Ohme did not return charger data.');
    }
    return jsonDecode(response.body) as Object;
  }

  Future<void> _post(String path, String token) async {
    final OhmeHttpResponse response = await _transport.send(
      method: 'POST',
      uri: Uri.parse('https://api.ohme.io$path'),
      headers: <String, String>{
        'Authorization': 'Firebase $token',
        'Content-Type': 'application/json',
      },
    );
    if (response.statusCode != 200) {
      throw OhmeApiException('Ohme did not accept the charger command.');
    }
  }

  Map<String, dynamic> _firstSession(Object decoded) {
    if (decoded is List && decoded.isNotEmpty) {
      return _asMap(decoded.first);
    }
    if (decoded is Map) {
      return _asMap(decoded);
    }
    throw OhmeApiException('Ohme returned no charge session.');
  }

  Map<String, dynamic> _jsonMap(String body) => _asMap(jsonDecode(body));

  Map<String, dynamic> _asMap(Object? value) {
    if (value is Map<String, dynamic>) {
      return value;
    }
    if (value is Map) {
      return value.map(
        (Object? key, Object? item) => MapEntry(key.toString(), item),
      );
    }
    throw OhmeApiException('Ohme returned an unexpected response.');
  }
}
