# ADR 0002: Decoupled Pub/Sub EventBus Communication

## Status
Accepted

## Context
Rule 1 of the RocketSimulator Constitution prohibits direct module-to-module dependencies. Systems, WebGL Renderer, HUD UI, Sound Engine, and Telemetry must not call each other directly.

## Decision
All inter-module notifications travel through a central, strongly-typed `EventBus`.

## Consequences
### Positive
- Modules can be attached, detached, or unit-tested in total isolation.
- UI and Audio react passively to events without touching domain models.
### Negative
- Event payload typing must be strictly maintained.
