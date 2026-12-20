import '../../core/constants/app_constants.dart';

/// Static identity of the owner's vehicle.
///
/// These fields describe the configured vehicle. They are not live readings.
class VehicleIdentity {
  const VehicleIdentity({
    required this.make,
    required this.model,
    required this.year,
    required this.variant,
    required this.market,
  });

  factory VehicleIdentity.personalIm6() {
    return const VehicleIdentity(
      make: AppConstants.vehicleMake,
      model: AppConstants.vehicleModel,
      year: AppConstants.vehicleYear,
      variant: AppConstants.vehicleVariant,
      market: AppConstants.vehicleMarket,
    );
  }

  final String make;
  final String model;
  final int year;
  final String variant;
  final String market;

  String get displayName => '$make $model';

  String get subtitle => '$year · $variant · $market';
}
