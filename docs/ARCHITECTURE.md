# 🏛️ RocketSimulator Architecture & Design Specification

## Overview & Design Philosophy

RocketSimulator is designed as an extensible, modular **Digital Twin** platform for operational rocket systems.

The core design principle is **Clean Architecture** combined with **SOLID** principles and **Event-Driven Communication**.

Key tenets:
1. **Decoupled Graphics & Domain**: Domain models (`RocketState`, `Subsystems`, `Physics`) have ZERO dependencies on WebGL, Three.js, or DOM interfaces.
2. **Event-Driven Pub/Sub Bus**: All state updates, button events, and system triggers travel through a strongly-typed `EventBus`.
3. **Pluggable Systems**: Subsystems implement a uniform `IBaseSystem` interface managed by a centralized `SystemManager`.
4. **Deterministic Ticker**: A `SimulationClock` drives all physics calculations and system state mutations with variable or fixed delta times ($\Delta t$).
5. **Hardware/Software Bridge Readiness**: Built so telemetry and commands can be interfaced with physical microcontrollers (ESP32, Arduino), ROS2 nodes, or UDP/WebSocket telemetry streams.

---

## 🏗️ Layered System Diagram

```mermaid
graph TD
    InputLayer["Controls Layer (Gamepad API / Keyboard)"] -->|Input Events| EventBus
    EventBus <--> SystemManager["System Manager / Core State"]
    SystemManager --> SubFuel["Fuel & Oxidizer System"]
    SystemManager --> SubEng["Engine & Gimbal System"]
    SystemManager --> SubRCS["RCS Thruster System"]
    SystemManager --> SubSep["Separation System"]
    SystemManager --> SubLegs["Hydraulic Landing Leg System"]
    SystemManager --> SubElec["Electrical Power Bus"]
    SystemManager --> Physics["Physics Engine (CoM, Thrust, Torque)"]
    
    SystemManager -->|State Snapshots| TelemetryProvider["Telemetry Provider"]
    TelemetryProvider -->|Telemetry Stream| HUDUI["Aerospace HUD UI (DOM/CSS)"]
    
    SystemManager -->|Transform & State Updates| MeshRenderer["3D Mesh & Particle Renderer (Three.js)"]
    EventBus --> CameraController["6-Mode Camera Controller"]
```

---

## 🧩 Component Hierarchy (3D Digital Twin)

The 3D Rocket Model is constructed as an acyclic graph of scene objects:

- `RocketRoot`
  - `Stage01_Group`
    - `Stage01_Body`
    - `Tank_RP1_Stage1`
    - `Tank_LOX_Stage1`
    - `Fin01` .. `Fin04` (Rotatable surfaces)
    - `LandingLeg01` .. `LandingLeg04` (Rotatable hydraulic joints)
    - `Engine_Gimbal_Assembly`
      - `Rocket_Engine_Nozzle` (2-axis gimbal rotation)
      - `Flame_Particle_Emitter`
  - `SeparationRing` (Explosive pneumatic coupling)
  - `Stage02_Group`
    - `Stage02_Body`
    - `Tank_RP1_Stage2`
    - `Tank_LOX_Stage2`
    - `Stage02_Engine`
    - `RCS_Nozzle_Cluster` (8 RCS thruster nodes)
    - `PayloadAdapter`
      - `Payload` (Ejectable satellite/capsule)
    - `Fairing_Left` (Jettisonable shroud)
    - `Fairing_Right` (Jettisonable shroud)
  - `Electronics_Bay` & `Sensors`

---

## 🕹️ Xbox 360 Gamepad Control Specification

| Control Input | Action / Mapping | System Affected |
| :--- | :--- | :--- |
| **Left Analog Stick** | Pitch & Yaw angular rotation | RCS / Gyro / Rotational Dynamics |
| **Right Analog Stick**| Camera Orbit (Azimuth & Elevation) | `CameraController` |
| **Right Trigger (RT)**| Engine Thrust Increase | `EngineSystem` |
| **Left Trigger (LT)** | Engine Throttle Decrease | `EngineSystem` |
| **Left Bumper (LB)**  | Select Previous Subsystem Focus | `HUDController` |
| **Right Bumper (RB)** | Select Next Subsystem Focus | `HUDController` |
| **D-Pad Up/Down**     | Gimbal Pitch Adjustment / Surface Trim | `GimbalSystem` |
| **D-Pad Left/Right**  | Gimbal Yaw Adjustment / Fin Actuation | `GimbalSystem` |
| **Button A**          | Initiate Stage Separation | `SeparationSystem` |
| **Button B**          | Jettison Fairing & Payload | `SeparationSystem` |
| **Button X**          | Reset Rocket Position & State | `SimulationClock` / `RocketState` |
| **Button Y**          | Trigger Automated Launch Sequence | `AutopilotSequence` |
| **Start Button**      | Toggle Pause / Main Menu | `SimulationClock` |
| **Back Button**       | Toggle Full Telemetry HUD View | `HUDController` |

---

## 📈 Future Physics Expansion Hooks (Phases 3-5)

1. **Mass & Center of Mass (CoM)**: Calculated dynamically as propellant mass depletes:
   $$\vec{r}_{CoM}(t) = \frac{\sum m_i \vec{r}_i(t)}{M_{total}(t)}$$
2. **Moment of Inertia Tensor ($I$)**: Updated per frame as fuel empties and stages detach.
3. **6DOF Flight Dynamics**: Rigid body translation and rotation under gravity, aerodynamic drag, atmospheric density models, and thrust vectoring.
4. **Control Loop Integration**: PID & LQR controllers for auto-stabilization and trajectory holding.
