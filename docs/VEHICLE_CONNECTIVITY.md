# Vehicle connectivity research

Vehicle: 2026 MG IM6 100 Long Range, United Kingdom.

This note records public findings only. Nothing below is treated as verified on the owner's vehicle.

## Official MG channels

- MG UK publishes the **MG iSMART** app for connected MG vehicles.
- MG UK iSMART marketing documents Find my car, vehicle status, remote climate, lock/unlock, scheduled charging and driving stats. Functions depend on model.
- The MG IM6 UK product page states that owners can check charge status and control cabin conditions from a smartphone.
- The June 2025 IM6 UK brochure lists **iSmart** for 100 Long Range.
- No official public MG developer API was found.

## Remote READY / full activation

The IM6 owner documentation describes READY as an in-cabin procedure: valid key, driver seat, doors closed, then brake pedal. Power-off is described through the cabin settings, NFC card or remote key.

No authorised public interface was found that places this IM6 into READY from outside the vehicle. IM6 SmartDrive will not bypass immobiliser, smart-key, driver-presence, brake or gear-selection protections.

## Telematics providers

Enode lists MG IM6 2025–2026 in Europe with charge state, information, location, odometer, start charging and stop charging. Activation is required and reliability is listed as 1/3. Lock, unlock, climate, electrical wake, READY and power-off are not listed for the IM6 on that page.

## Unofficial APIs

Community projects reverse-engineer the iSMART cloud API. Those interfaces are not manufacturer-authorised and are not used by this application.

## Diagnostics

OBD-II adapters may later support diagnostics. Compatibility with this exact 2026 UK IM6 is unverified. Diagnostic connectivity is kept separate from remote control. A generic OBD adapter is not treated as a remote-control interface. Undocumented CAN messages will not be transmitted.

## Capability status used by the app

| Feature | Status |
| --- | --- |
| Lock / unlock | Documented by MG iSMART marketing, not tested on this vehicle, no authorised API configured |
| Remote climate | Documented by MG UK, not tested on this vehicle |
| Locate | Documented by MG UK, not tested on this vehicle |
| Electrical wake-up (RVP-001) | Awaiting confirmation |
| Full vehicle activation (RVP-002) | Awaiting confirmation; in-cabin READY requirements documented |
| Remote power-off (RVP-003) | Awaiting confirmation |
| OBD diagnostics | Awaiting confirmation |
