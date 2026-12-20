/// Application-wide constants for IM6 SmartDrive.
class AppConstants {
  AppConstants._();

  static const String appName = 'IM6 SmartDrive';
  static const String vehicleMake = 'MG';
  static const String vehicleModel = 'IM6';
  static const int vehicleYear = 2026;
  static const String vehicleVariant = '100 Long Range';
  static const String vehicleMarket = 'United Kingdom';

  static const String notConnectedLabel = 'NOT CONNECTED';
  static const String dataUnavailableLabel = 'DATA UNAVAILABLE';
  static const String integrationNotConfiguredMessage =
      'Vehicle integration has not yet been configured. Live readings will appear only after a genuine authorised connection is established.';

  static const Duration commandExpiry = Duration(seconds: 30);
  static const Duration commandRateLimitWindow = Duration(seconds: 5);
  static const int commandHourlyLimit = 10;
}
