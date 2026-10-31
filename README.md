# 🚀 RocketSimulator - 3D Digital Twin Rocket Operational Platform (v1.0)

![Version](https://img.shields.io/badge/version-1.0.0-blue.svg)
![License](https://img.shields.io/badge/license-MIT-green.svg)
![TypeScript](https://img.shields.io/badge/TypeScript-5.7-blue)
![Architecture](https://img.shields.io/badge/Architecture-ECS%20%2F%20Clean-emerald)

**RocketSimulator** is an interactive, high-fidelity 3D Digital Twin rocket operational simulation platform built in strict compliance with the **Constituição de Desenvolvimento do RocketSimulator v1.0**.

Designed for operational system visualization, manual control training, algorithm prototyping (PID/Kalman/LQR), educational demonstrations, and hardware integration (Arduino, ESP32, ROS2).

Built using **Three.js**, **TypeScript**, **Vite**, and the **HTML5 Gamepad API** (with native Xbox 360 controller driver).

---

## 🏛️ Constitutional Architecture & Principles

1. **Rule 1 - Zero Direct Module Dependencies**: Systems, Graphics, Audio, UI, and Inputs communicate exclusively via contracts and a strongly-typed `EventBus`.
2. **Rule 2 - Single Responsibility (SRP)**: Each system performs one task (Renderer renders, Physics computes, Gamepad reads, Telemetry broadcasts).
3. **Rule 3 - Single Source of Truth (`SimulationState`)**: Zero duplicated state across UI, Renderer, Physics, or Audio.
4. **Rule 4 - Vehicle-Agnostic ECS Core & Plugin Engine**: Vehicle definitions (Falcon 9, Starship) are assembled dynamically as plugins using pure data components (`EngineComponent`, `FuelComponent`, `GimbalComponent`, `MassComponent`, `SeparationComponent`, `LandingLegComponent`).
5. **Zero Hardcoded Numbers (JSON Configs)**: Engine thrust, ISP, gimbal angles, key bindings, and physics parameters are loaded from `config/` (`falcon9.json`, `starship.json`, `controls.json`, `physics.json`).
6. **Unified Input Abstraction (`IInputDevice`)**: Xbox Gamepads, Keyboards, Serial Hardware (Arduino/ESP32 WebSerial bridge), Autopilot AI, and Replay System produce identical `ControlCommand` data packets.
7. **Replay & Timeline Engine**: Frame-by-frame input recording, playback, pause, timeline step-frame, and JSON export/import.
8. **Mission Engine**: Objectives, condition checks, and triggers.
9. **Debug Overlay**: Real-time FPS, frame time, draw calls, memory usage, physics ticks, and active devices.
10. **Architecture Decision Records (ADR)**: Mandatory architectural decision documentation in `docs/adr/`.

---

## 🎮 Controls (Xbox 360 & Keyboard Drivers)

| Input | Action / System |
| :--- | :--- |
| **Left Analog Stick / WASD** | 3D Rocket Rotation (Pitch & Yaw) |
| **Right Analog Stick** | Camera Orbit / Elevation |
| **RT / Shift / LT / Ctrl** | Throttle Increase / Decrease (0 - 100%) |
| **LB / RB / [ ]** | Cycle Active Subsystem Focus |
| **D-Pad / Numpad** | Gimbal Pitch & Yaw Vector Trimming (±15°) |
| **Button A / Space** | Stage 1 Separation Sequence |
| **Button B / Key B** | Fairing Jettison & Payload Release |
| **Button X / Key X** | Simulation Reset |
| **Button Y / Key Y** | Activate Autopilot AI Sequence |
| **Start / Escape** | Pause Simulation |
| **Back / Tab** | Toggle Telemetry Panel |

---

## 🛠️ Project Structure

```
RocketSimulator/
├── config/             # External JSON configs (falcon9.json, starship.json, controls.json, physics.json)
├── src/
│   ├── core/           # Simulation Core (ECS World, EventBus, SimulationState, AssetManager, PluginManager, ReplayEngine, MissionEngine)
│   ├── components/     # Pure Data ECS Components (Engine, Fuel, Gimbal, RCS, Mass, Separation, Legs, Control)
│   ├── systems/        # ECS Systems (Engine, Fuel, Gimbal, RCS, Separation, Legs, Physics, Telemetry)
│   ├── controls/       # Unified IInputDevice (Xbox, Keyboard, Serial/Arduino bridge, Autopilot AI)
│   ├── rendering/      # Three.js Scene, Procedural Mesh Builder, Particle Engine
│   ├── plugins/        # Vehicle Plugins (Falcon9Plugin, StarshipPlugin)
│   ├── ui/             # Glassmorphic HUD, Telemetry, Gamepad Overlay, Debug Overlay, Replay Bar
│   └── audio/          # Web Audio API Sound Synthesizer
├── docs/               # ARCHITECTURE, ROADMAP, CHANGELOG, CONTRIBUTING, ADRs
└── tests/              # Vitest test suite
```

---

## 🚀 Quick Start

```bash
# Clone repository
git clone https://github.com/GuiPaicheco/RocketSimulator.git

# Install dependencies
npm install

# Start local dev server
npm run dev

# Run unit tests
npm test

# Build production bundle
npm run build
```

---

## 📄 Architecture Decision Records (ADRs)
- [ADR 0001: Entity-Component-System (ECS) Core](docs/adr/0001-ecs-architecture.md)
- [ADR 0002: Decoupled Pub/Sub EventBus](docs/adr/0002-decoupled-event-bus.md)
- [ADR 0003: Single Source of Truth Global State](docs/adr/0003-single-source-of-truth-state.md)
- [ADR 0004: Unified Input Device Abstraction](docs/adr/0004-unified-input-abstraction.md)

---

## Guia rápido do repositório

Simulador 3D de foguetes em TypeScript e Three.js com controle por teclado e gamepad.

**Contexto:** Simulação experimental.

### Ambiente de desenvolvimento

Requer Node.js e npm. Instale as dependências e inicie o ambiente de desenvolvimento:

```bash
git clone https://github.com/GuiPaicheco/RocketSimulator.git
cd RocketSimulator
npm install
npm run dev
```

Consulte o endereço informado pelo servidor no terminal.

| Script | Comando configurado |
| --- | --- |
| `npm run dev` | `vite` |
| `npm run build` | `tsc && vite build` |
| `npm run preview` | `vite preview` |
| `npm run test` | `vitest run` |

Se o projeto usar serviços externos, configure suas próprias variáveis de ambiente antes de executar os fluxos integrados. A instalação das dependências não configura banco, autenticação ou serviços remotos.

Consulte os requisitos e as limitações nas seções acima antes de usar o sistema. Esta atualização revisa a documentação; não representa uma nova validação de execução ou de segurança.
