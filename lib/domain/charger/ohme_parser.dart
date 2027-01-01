import 'charger_models.dart';

/// Maps an Ohme charge-session payload to a snapshot.
///
/// Absent fields stay null. Zero is kept only when Ohme actually returned zero.
ChargerSnapshot parseOhmeSession({
  required Map<String, dynamic> session,
  required String chargerName,
  DateTime? updatedAt,
}) {
  final String? mode = session['mode'] as String?;
  final Map<String, dynamic>? power = _map(session['power']);
  final Map<String, dynamic>? rule = _map(session['appliedRule']);
  final Map<String, dynamic>? car = _map(session['car']);
  final Map<String, dynamic>? carSoc = _map(car?['batterySoc']);
  final Map<String, dynamic>? sessionSoc = _map(session['batterySoc']);

  return ChargerSnapshot(
    connected: true,
    chargerName: chargerName,
    status: _statusLabel(mode, _num(power?['watt'])),
    mode: _modeLabel(mode),
    powerKw: _num(power?['watt']) == null ? null : _num(power?['watt'])! / 1000,
    currentA: _num(power?['amp']),
    voltageV: _num(power?['volt']),
    targetPercent: _int(rule?['targetPercent']),
    targetTime: _targetTime(rule?['targetTime']),
    batteryPercent: _int(carSoc?['percent']) ?? _int(sessionSoc?['percent']),
    updatedAt: updatedAt ?? DateTime.now().toUtc(),
  );
}

String? _statusLabel(String? mode, double? watts) {
  switch (mode) {
    case 'PENDING_APPROVAL':
      return 'Pending approval';
    case 'DISCONNECTED':
      return 'Unplugged';
    case 'STOPPED':
      return 'Paused';
    case 'FINISHED_CHARGE':
      return 'Finished charging';
    case 'SMART_CHARGE':
    case 'MAX_CHARGE':
      if (watts != null && watts > 0) {
        return 'Charging';
      }
      return 'Plugged in';
    case null:
      return null;
    default:
      return mode;
  }
}

String? _modeLabel(String? mode) {
  switch (mode) {
    case 'SMART_CHARGE':
      return 'Smart charge';
    case 'MAX_CHARGE':
      return 'Max charge';
    case 'STOPPED':
      return 'Paused';
    default:
      return null;
  }
}

String? _targetTime(Object? raw) {
  final int? seconds = _int(raw);
  if (seconds == null) {
    return null;
  }
  final int hours = seconds ~/ 3600;
  final int minutes = (seconds % 3600) ~/ 60;
  return '${hours.toString().padLeft(2, '0')}:${minutes.toString().padLeft(2, '0')}';
}

Map<String, dynamic>? _map(Object? value) {
  if (value is Map<String, dynamic>) {
    return value;
  }
  if (value is Map) {
    return value.map(
      (Object? key, Object? item) => MapEntry(key.toString(), item),
    );
  }
  return null;
}

double? _num(Object? value) {
  if (value is num) {
    return value.toDouble();
  }
  return null;
}

int? _int(Object? value) {
  if (value is int) {
    return value;
  }
  if (value is num) {
    return value.round();
  }
  return null;
}
