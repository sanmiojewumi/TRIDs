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

## Android installation file

A sideloadable Android APK can be built with:

```bash
flutter build apk --release
```

The file is written to `build/app/outputs/flutter-apk/app-release.apk`.

This Phase 1 package is signed with the local debug key so it can be installed for personal testing. It is not a Play Store release.

iOS installation requires a Mac, Xcode and an Apple signing identity. An IPA cannot be produced on Linux.

## Test

```bash
flutter analyze
flutter test
```

## Documentation

- [Phase 1 notes](docs/PHASE1.md)
- [Vehicle connectivity research](docs/VEHICLE_CONNECTIVITY.md)
- [Architecture](docs/ARCHITECTURE.md)
