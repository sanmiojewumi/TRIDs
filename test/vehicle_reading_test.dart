import 'package:flutter_test/flutter_test.dart';
import 'package:im6_smartdrive/domain/models/vehicle_reading.dart';
import 'package:im6_smartdrive/domain/models/vehicle_snapshot.dart';

void main() {
  test('unavailable readings never carry a value or timestamp', () {
    const VehicleReading<num> reading = VehicleReading.unavailable(
      id: 'battery_soc',
      label: 'Battery state of charge',
      unit: '%',
    );

    expect(reading.value, isNull);
    expect(reading.timestamp, isNull);
    expect(reading.hasValue, isFalse);
    expect(reading.displayValue, 'DATA UNAVAILABLE');
    expect(reading.validity, ReadingValidity.unavailable);
  });

  test('unavailable snapshot does not invent park or speed', () {
    final VehicleSnapshot snapshot = VehicleSnapshot.unavailable();

    expect(snapshot.batterySoc.hasValue, isFalse);
    expect(snapshot.estimatedRange.hasValue, isFalse);
    expect(snapshot.isConfirmedStationaryInPark, isFalse);
    expect(
      snapshot.dashboardReadings.every(
        (VehicleReading<dynamic> reading) => !reading.hasValue,
      ),
      isTrue,
    );
  });
}
