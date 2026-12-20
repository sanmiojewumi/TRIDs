# Phase 1 — Foundation and dashboard

## Platforms

IM6 SmartDrive is an Android and iOS application. Phone layouts use portrait orientation.

## Implemented

- Flutter project structure with feature-based layout
- IM6 SmartDrive branding, light theme, dark theme and system default
- Luxury IM6 SmartDrive dashboard with compact header, vehicle image placeholder, battery and range panels, disabled remote controls and power-management placeholders
- Five primary sections: Home, Health, Drive, Service, AI Assistant
- Settings, vehicle profile, notifications, account and connection screens
- Home dashboard with unavailable-data states
- Remote-control centre covering lock, unlock, climate, locate, electrical wake-up (RVP-001), full vehicle activation (RVP-002) and power-off (RVP-003)
- Provider-independent `VehicleIntegration` interface
- Command pipeline with confirmation, expiry, replay protection, rate limiting and an audit log
- Unit and widget tests

## Data rule

No fictitious battery, range, temperature, location or diagnostic values are shown. Identity fields such as make, model, year, variant and market are configuration, not live readings.

## What Phase 1 does not do

- No Supabase authentication or database
- No live MG connection
- No OBD or Bluetooth diagnostics
- No AI assistant
- No claim that any remote command works on the vehicle
