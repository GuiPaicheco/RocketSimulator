# ADR 0003: Single Source of Truth Global Simulation State

## Status
Accepted

## Context
Rule 3 of the RocketSimulator Constitution dictates that critical telemetry data must exist in exactly one location to prevent state desynchronization across UI, Physics, Audio, and Graphics.

## Decision
We enforce `SimulationState` as the single global state store. HUD UI, WebGL Renderer, Telemetry Provider, and Audio Engine query or receive snapshots of `SimulationState`.

## Consequences
### Positive
- Zero state duplication bugs.
- Easy serialization for Replay recording and state snapshots.
