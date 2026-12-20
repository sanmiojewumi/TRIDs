# IM6 SmartDrive

Android and iOS vehicle management application for a 2026 MG IM6 100 Long Range in the United Kingdom.

## Current status

Phase 1 is in place: application foundation, themes, navigation, dashboard, vehicle profile, connection status, and remote-control command flow.

The app does **not** display sample vehicle readings. Until a genuine authorised connection exists, the dashboard shows **NOT CONNECTED** and **DATA UNAVAILABLE**.

Remote commands never report success without a verified vehicle acknowledgement. No manufacturer API or telematics provider is configured yet.

## Platforms

- Android
- iOS

This is a native mobile Flutter application. It is not a web app.

## Stack

- Flutter and Dart
- Riverpod
- GoRouter
- Material 3 (`package:material_ui`)

Later phases add Supabase, maps, notifications, Sentry, FL Chart and secure storage.

## Run

```bash
flutter pub get
flutter run
```

Use a connected Android device, Android emulator, iPhone, or iOS Simulator.

iOS builds require macOS and Xcode.

## Test

```bash
flutter analyze
flutter test
```

## Documentation

- [Phase 1 notes](docs/PHASE1.md)
- [Vehicle connectivity research](docs/VEHICLE_CONNECTIVITY.md)
- [Architecture](docs/ARCHITECTURE.md)
