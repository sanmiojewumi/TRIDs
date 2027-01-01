/// Live charger values. Missing fields stay null and must be shown as unavailable.
class ChargerSnapshot {
  const ChargerSnapshot({
    required this.connected,
    this.chargerName,
    this.status,
    this.mode,
    this.powerKw,
    this.currentA,
    this.voltageV,
    this.targetPercent,
    this.targetTime,
    this.batteryPercent,
    this.updatedAt,
    this.message,
  });

  const ChargerSnapshot.disconnected({this.message})
    : connected = false,
      chargerName = null,
      status = null,
      mode = null,
      powerKw = null,
      currentA = null,
      voltageV = null,
      targetPercent = null,
      targetTime = null,
      batteryPercent = null,
      updatedAt = null;

  final bool connected;
  final String? chargerName;
  final String? status;
  final String? mode;
  final double? powerKw;
  final double? currentA;
  final double? voltageV;
  final int? targetPercent;
  final String? targetTime;
  final int? batteryPercent;
  final DateTime? updatedAt;
  final String? message;

  String display(num? value, {String unit = '', int fractionDigits = 1}) {
    if (value == null) {
      return '—';
    }
    final String number = value is int || value == value.roundToDouble()
        ? value.round().toString()
        : value.toStringAsFixed(fractionDigits);
    return unit.isEmpty ? number : '$number $unit';
  }
}

/// Result of a charger command. Success requires a fresh charger acknowledgement.
class ChargerCommandResult {
  const ChargerCommandResult({
    required this.acknowledged,
    required this.message,
  });

  final bool acknowledged;
  final String message;
}

/// Stored Ohme session. The password is not kept after sign-in.
class OhmeSession {
  const OhmeSession({
    required this.email,
    required this.idToken,
    required this.refreshToken,
    required this.serial,
    required this.chargerName,
  });

  final String email;
  final String idToken;
  final String refreshToken;
  final String serial;
  final String chargerName;
}
