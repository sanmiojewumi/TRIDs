# Architecture

IM6 SmartDrive uses a feature-based Flutter layout.

```
lib/
  core/          theme, routing, shared widgets
  domain/        models, auth boundary, vehicle integration, command pipeline
  features/      screens for each product area
  providers/     Riverpod wiring
```

## Vehicle data

`VehicleReading` always includes value, unit, source, timestamp and validity. Unavailable readings have a null value.

`VehicleIntegration` is the only path to vehicle state or remote commands. Phase 1 uses `UnconfiguredVehicleIntegration`.

## Remote commands

`RemoteCommandService` evaluates:

1. Expiry
2. Replay nonce
3. Rate limit
4. Explicit confirmation
5. Authentication
6. Connection and ownership
7. Fresh snapshot and safety rules
8. Provider submission
9. Audit log

A command result is successful only after vehicle acknowledgement and a confirmed resulting state.

## Secrets

API keys, Supabase service roles and vehicle credentials must stay out of the mobile source. Phase 2 will introduce environment-based configuration.
