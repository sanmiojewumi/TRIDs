import '../models/capability.dart';

/// Evidence-based capability register for the 2026 UK MG IM6.
///
/// Nothing in this catalogue is marked verified. Manufacturer marketing and
/// third-party listings are recorded separately from on-vehicle tests.
class CapabilityCatalog {
  CapabilityCatalog._();

  static const List<VehicleCapability> all = <VehicleCapability>[
    VehicleCapability(
      id: 'lock',
      title: 'Lock vehicle',
      channel: ConnectivityChannel.manufacturerTelematics,
      verification: CapabilityVerification.documentedAwaitingVehicleTest,
      summary:
          'MG UK documents iSMART lock for connected MG vehicles. This has not been tested on this IM6, and no authorised third-party API is configured.',
    ),
    VehicleCapability(
      id: 'unlock',
      title: 'Unlock vehicle',
      channel: ConnectivityChannel.manufacturerTelematics,
      verification: CapabilityVerification.documentedAwaitingVehicleTest,
      summary:
          'MG UK documents iSMART unlock for connected MG vehicles. This has not been tested on this IM6, and no authorised third-party API is configured.',
    ),
    VehicleCapability(
      id: 'climate_on',
      title: 'Activate climate control',
      channel: ConnectivityChannel.manufacturerTelematics,
      verification: CapabilityVerification.documentedAwaitingVehicleTest,
      summary:
          'MG UK documents remote climate pre-conditioning. Cabin temperature control for this IM6 remains unverified until an authorised connection is tested.',
    ),
    VehicleCapability(
      id: 'climate_off',
      title: 'Stop climate control',
      channel: ConnectivityChannel.manufacturerTelematics,
      verification: CapabilityVerification.awaitingConfirmation,
      summary:
          'Stopping a remote climate session is not independently confirmed for this vehicle.',
    ),
    VehicleCapability(
      id: 'locate',
      title: 'Locate vehicle',
      channel: ConnectivityChannel.manufacturerTelematics,
      verification: CapabilityVerification.documentedAwaitingVehicleTest,
      summary:
          'MG UK documents Find my car. Location will be shown only after authorisation and a genuine connection.',
    ),
    VehicleCapability(
      id: 'electrical_wake',
      title: 'Remote electrical wake-up',
      requirementId: 'RVP-001',
      channel: ConnectivityChannel.manufacturerTelematics,
      verification: CapabilityVerification.awaitingConfirmation,
      summary:
          'No authorised MG or telematics interface has been confirmed to wake permitted electronics without entering READY.',
    ),
    VehicleCapability(
      id: 'full_vehicle_activation',
      title: 'Remote full vehicle activation',
      requirementId: 'RVP-002',
      channel: ConnectivityChannel.none,
      verification: CapabilityVerification.awaitingConfirmation,
      summary:
          'The IM6 owner documentation requires a valid key, driver presence and brake application to enter READY. No authorised remote READY API has been verified. Safety interlocks will not be bypassed.',
    ),
    VehicleCapability(
      id: 'power_off',
      title: 'Remote power-off',
      requirementId: 'RVP-003',
      channel: ConnectivityChannel.none,
      verification: CapabilityVerification.awaitingConfirmation,
      summary:
          'Owner documentation describes in-cabin power-off, NFC and the remote key. Phone-based remote power-off is not confirmed. The command will never be issued while the vehicle is moving.',
    ),
    VehicleCapability(
      id: 'obd_diagnostics',
      title: 'OBD-II diagnostics',
      channel: ConnectivityChannel.diagnosticAdapter,
      verification: CapabilityVerification.awaitingConfirmation,
      summary:
          'Diagnostic adapters are a separate channel from remote control. Compatibility with this 2026 UK IM6 has not been verified. A generic adapter cannot provide remote control.',
    ),
  ];

  static VehicleCapability byId(String id) {
    return all.firstWhere((VehicleCapability capability) => capability.id == id);
  }
}
