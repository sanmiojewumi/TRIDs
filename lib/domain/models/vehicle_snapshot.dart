import 'vehicle_reading.dart';

/// Latest known vehicle state.
///
/// Phase 1 always returns an unavailable snapshot until a genuine connection
/// exists. Numeric placeholders are never substituted for missing data.
class VehicleSnapshot {
  const VehicleSnapshot({
    required this.capturedAt,
    required this.batterySoc,
    required this.estimatedRange,
    required this.chargingStatus,
    required this.batteryTemperature,
    required this.motorTemperature,
    required this.healthStatus,
    required this.tyrePressures,
    required this.location,
    required this.lockState,
    required this.powerState,
    required this.gear,
    required this.speed,
    required this.cabinTemperature,
  });

  factory VehicleSnapshot.unavailable({DateTime? capturedAt}) {
    return VehicleSnapshot(
      capturedAt: capturedAt ?? DateTime.now().toUtc(),
      batterySoc: const VehicleReading<num>.unavailable(
        id: 'battery_soc',
        label: 'Battery state of charge',
        unit: '%',
      ),
      estimatedRange: const VehicleReading<num>.unavailable(
        id: 'estimated_range',
        label: 'Estimated remaining range',
        unit: 'mi',
      ),
      chargingStatus: const VehicleReading<String>.unavailable(
        id: 'charging_status',
        label: 'Charging status',
      ),
      batteryTemperature: const VehicleReading<num>.unavailable(
        id: 'battery_temperature',
        label: 'Battery temperature',
        unit: '°C',
      ),
      motorTemperature: const VehicleReading<num>.unavailable(
        id: 'motor_temperature',
        label: 'Motor temperature',
        unit: '°C',
      ),
      healthStatus: const VehicleReading<String>.unavailable(
        id: 'health_status',
        label: 'Vehicle health',
      ),
      tyrePressures: const VehicleReading<String>.unavailable(
        id: 'tyre_pressures',
        label: 'Tyre pressures',
      ),
      location: const VehicleReading<String>.unavailable(
        id: 'location',
        label: 'Vehicle location',
      ),
      lockState: const VehicleReading<String>.unavailable(
        id: 'lock_state',
        label: 'Lock state',
      ),
      powerState: const VehicleReading<String>.unavailable(
        id: 'power_state',
        label: 'Power state',
      ),
      gear: const VehicleReading<String>.unavailable(id: 'gear', label: 'Gear'),
      speed: const VehicleReading<num>.unavailable(
        id: 'speed',
        label: 'Speed',
        unit: 'mph',
      ),
      cabinTemperature: const VehicleReading<num>.unavailable(
        id: 'cabin_temperature',
        label: 'Cabin temperature',
        unit: '°C',
      ),
    );
  }

  final DateTime capturedAt;
  final VehicleReading<num> batterySoc;
  final VehicleReading<num> estimatedRange;
  final VehicleReading<String> chargingStatus;
  final VehicleReading<num> batteryTemperature;
  final VehicleReading<num> motorTemperature;
  final VehicleReading<String> healthStatus;
  final VehicleReading<String> tyrePressures;
  final VehicleReading<String> location;
  final VehicleReading<String> lockState;
  final VehicleReading<String> powerState;
  final VehicleReading<String> gear;
  final VehicleReading<num> speed;
  final VehicleReading<num> cabinTemperature;

  List<VehicleReading<dynamic>> get dashboardReadings =>
      <VehicleReading<dynamic>>[
        batterySoc,
        estimatedRange,
        chargingStatus,
        batteryTemperature,
        motorTemperature,
        healthStatus,
        tyrePressures,
        location,
      ];

  /// Remote power-off is allowed only when the vehicle reports Park and zero speed.
  bool get isConfirmedStationaryInPark {
    if (!gear.hasValue || !speed.hasValue) {
      return false;
    }
    final String gearValue = gear.value!.toUpperCase();
    return gearValue == 'P' && speed.value == 0;
  }
}
