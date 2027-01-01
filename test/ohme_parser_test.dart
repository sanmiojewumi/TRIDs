import 'package:flutter_test/flutter_test.dart';
import 'package:im6_smartdrive/domain/charger/ohme_parser.dart';

void main() {
  test('missing Ohme fields stay unavailable', () {
    final snapshot = parseOhmeSession(
      session: <String, dynamic>{'mode': 'DISCONNECTED'},
      chargerName: 'Ohme Home Pro',
    );

    expect(snapshot.connected, isTrue);
    expect(snapshot.status, 'Unplugged');
    expect(snapshot.powerKw, isNull);
    expect(snapshot.currentA, isNull);
    expect(snapshot.voltageV, isNull);
    expect(snapshot.batteryPercent, isNull);
    expect(snapshot.targetPercent, isNull);
  });

  test('reported Ohme values are kept', () {
    final snapshot = parseOhmeSession(
      session: <String, dynamic>{
        'mode': 'SMART_CHARGE',
        'power': <String, dynamic>{'watt': 7200, 'amp': 30, 'volt': 240},
        'appliedRule': <String, dynamic>{
          'targetPercent': 80,
          'targetTime': 25200,
        },
        'car': <String, dynamic>{
          'batterySoc': <String, dynamic>{'percent': 54},
        },
      },
      chargerName: 'Ohme Home Pro',
    );

    expect(snapshot.status, 'Charging');
    expect(snapshot.mode, 'Smart charge');
    expect(snapshot.powerKw, 7.2);
    expect(snapshot.currentA, 30);
    expect(snapshot.voltageV, 240);
    expect(snapshot.targetPercent, 80);
    expect(snapshot.targetTime, '07:00');
    expect(snapshot.batteryPercent, 54);
  });
}
