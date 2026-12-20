/// Verification state of a vehicle feature.
enum CapabilityVerification {
  verified,
  documentedAwaitingVehicleTest,
  awaitingConfirmation,
  unsupported,
  notConfigured,
}

/// Connectivity channel used by a feature.
enum ConnectivityChannel {
  manufacturerTelematics,
  diagnosticAdapter,
  none,
}

/// A vehicle capability and the evidence behind it.
class VehicleCapability {
  const VehicleCapability({
    required this.id,
    required this.title,
    required this.channel,
    required this.verification,
    required this.summary,
    this.requirementId,
  });

  final String id;
  final String title;
  final String? requirementId;
  final ConnectivityChannel channel;
  final CapabilityVerification verification;
  final String summary;

  bool get isAvailableForUse =>
      verification == CapabilityVerification.verified;

  String get verificationLabel {
    switch (verification) {
      case CapabilityVerification.verified:
        return 'Verified';
      case CapabilityVerification.documentedAwaitingVehicleTest:
        return 'Documented, not yet tested on this vehicle';
      case CapabilityVerification.awaitingConfirmation:
        return 'Awaiting confirmation';
      case CapabilityVerification.unsupported:
        return 'Unsupported';
      case CapabilityVerification.notConfigured:
        return 'Not configured';
    }
  }
}
