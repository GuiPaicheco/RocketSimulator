# 📜 Changelog

All notable changes to the RocketSimulator project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/), and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

---

## [1.0.0] - 2026-08-05

### Added
- **Core Engine & Architecture**:
  - Strongly-typed `EventBus` pub/sub for event-driven system communication.
  - `SimulationClock` tick engine supporting variable/fixed delta time, scaling, and mission elapsed time (MET).
  - Centralized `RocketState` telemetry state holder.
  - Modular `SystemManager` managing 8 rocket subsystems (`FuelSystem`, `ElectricalSystem`, `EngineSystem`, `GimbalSystem`, `RCSSystem`, `SeparationSystem`, `LandingLegSystem`, `PneumaticSystem`).
- **3D Graphics & Renderer**:
  - Procedural 3D rocket mesh builder with 15+ independently animatable sub-components (`Stage01`, `Stage02`, `NoseCone`, `FairingLeft`, `FairingRight`, `Payload`, `Engine`, `Gimbal`, 4 `Fins`, 4 `LandingLegs`, `RCS` nozzles).
  - High-performance Three.js WebGL scene with PBR metallic/glass materials, launchpad lighting, space skybox, and particle systems.
  - Particle systems for Engine Flame exhaust, RCS cold gas plumes, and Stage separation sparks.
- **Controls & Input**:
  - HTML5 Gamepad API controller driver with full Xbox 360 mapping (Sticks, Triggers, D-Pad, Buttons A/B/X/Y, Start/Back, Bumpers LB/RB).
  - Keyboard fallback controls for desktop users without a gamepad.
  - Real-time Xbox 360 controller HUD visualizer showing live analog vectors and button states.
- **Camera Suite**:
  - 6 dynamic camera modes: Orbital, Free, First Person, Third Person, Internal (X-Ray), Cinematic.
- **UI & Telemetry**:
  - Dark aerospace glassmorphism HUD interface.
  - Artificial Horizon attitude ball (Pitch, Roll, Yaw).
  - Live propellant level bars, thrust gauges, electrical bus status, valve indicators.
- **Audio Engine**:
  - Web Audio API procedural sound synthesizer (Engine thrust rumble, RCS thruster gas bursts, leg extension clicks, stage separation explosive bolts).
- **Documentation & Unit Tests**:
  - Comprehensive `README.md`, `ARCHITECTURE.md`, `ROADMAP.md`, `CONTRIBUTING.md`, `CHANGELOG.md`.
  - Vitest unit tests verifying subsystem mechanics and state machine transitions.
