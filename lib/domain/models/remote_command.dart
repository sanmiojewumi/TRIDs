/// Remote command types supported by the integration interface.
enum RemoteCommandType {
  electricalWake,
  fullVehicleActivation,
  powerOff,
  lock,
  unlock,
  climateOn,
  climateOff,
  locate,
}

extension RemoteCommandTypeX on RemoteCommandType {
  String get wireName {
    switch (this) {
      case RemoteCommandType.electricalWake:
        return 'electrical_wake';
      case RemoteCommandType.fullVehicleActivation:
        return 'full_vehicle_activation';
      case RemoteCommandType.powerOff:
        return 'power_off';
      case RemoteCommandType.lock:
        return 'lock';
      case RemoteCommandType.unlock:
        return 'unlock';
      case RemoteCommandType.climateOn:
        return 'climate_on';
      case RemoteCommandType.climateOff:
        return 'climate_off';
      case RemoteCommandType.locate:
        return 'locate';
    }
  }

  String get title {
    switch (this) {
      case RemoteCommandType.electricalWake:
        return 'Electrical wake-up';
      case RemoteCommandType.fullVehicleActivation:
        return 'Full vehicle activation';
      case RemoteCommandType.powerOff:
        return 'Remote power-off';
      case RemoteCommandType.lock:
        return 'Lock vehicle';
      case RemoteCommandType.unlock:
        return 'Unlock vehicle';
      case RemoteCommandType.climateOn:
        return 'Activate climate control';
      case RemoteCommandType.climateOff:
        return 'Stop climate control';
      case RemoteCommandType.locate:
        return 'Locate vehicle';
    }
  }

  String? get requirementId {
    switch (this) {
      case RemoteCommandType.electricalWake:
        return 'RVP-001';
      case RemoteCommandType.fullVehicleActivation:
        return 'RVP-002';
      case RemoteCommandType.powerOff:
        return 'RVP-003';
      default:
        return null;
    }
  }
}

/// Outcome of a remote command. Submission is not completion.
enum RemoteCommandStatus {
  rejected,
  unavailable,
  submitted,
  awaitingAcknowledgement,
  acknowledged,
  failed,
  expired,
}

/// User confirmation captured before a command is submitted.
class RemoteCommandConfirmation {
  const RemoteCommandConfirmation({
    required this.explicitlyConfirmed,
    this.confirmedStationaryInPark = false,
    this.requestedCabinTemperatureC,
  });

  final bool explicitlyConfirmed;
  final bool confirmedStationaryInPark;
  final double? requestedCabinTemperatureC;
}

/// A remote command request created by the client and evaluated by the service.
class RemoteCommandRequest {
  const RemoteCommandRequest({
    required this.id,
    required this.type,
    required this.nonce,
    required this.issuedAt,
    required this.expiresAt,
    required this.confirmation,
  });

  final String id;
  final RemoteCommandType type;
  final String nonce;
  final DateTime issuedAt;
  final DateTime expiresAt;
  final RemoteCommandConfirmation confirmation;
}

/// Verified result of a remote command attempt.
class RemoteCommandResult {
  const RemoteCommandResult({
    required this.requestId,
    required this.type,
    required this.status,
    required this.message,
    required this.completedAt,
    this.vehicleStateSummary,
  });

  final String requestId;
  final RemoteCommandType type;
  final RemoteCommandStatus status;
  final String message;
  final DateTime completedAt;
  final String? vehicleStateSummary;

  bool get isSuccess =>
      status == RemoteCommandStatus.acknowledged &&
      vehicleStateSummary != null;
}
