# ADR 0004: Unified Input Device Abstraction (IInputDevice)

## Status
Accepted

## Context
RocketSimulator must support Xbox Gamepads, Keyboards, Serial Hardware (Arduino, ESP32, ROS2), Autopilot AI, and Replay Engine playback seamlessly.

## Decision
We implement a unified `IInputDevice` driver interface emitting standardized `ControlCommand` data structures.

## Consequences
### Positive
- Subsystems consume `ControlCommand` irrespective of the physical driver source.
- Hardware microcontrollers (ESP32/Arduino) or Autopilot AI can drive the vehicle identically to a physical Xbox controller.
