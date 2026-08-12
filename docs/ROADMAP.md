# 🗺️ RocketSimulator Development Roadmap

RocketSimulator is planned across 5 progressive phases to ensure stability, modular expansion, and architectural excellence.

---

## 🟢 Phase 1: Core 3D Digital Twin, Xbox Controls & Telemetry HUD (CURRENT)
- [x] WebGL 3D Rocket Visualizer (Three.js + Vite + TypeScript).
- [x] Complete 3D procedural rocket model with separate animatable components (Stages, Fairing, Payload, Fins, Landing Legs, Engine Gimbal, RCS).
- [x] HTML5 Gamepad API integration with Xbox 360 controller layout mapping.
- [x] Keyboard fallback input mapping.
- [x] 6-Mode Camera System (Orbital, Free, 1st Person, 3rd Person, Internal, Cinematic).
- [x] Real-time aerospace Telemetry HUD UI (Pitch/Roll/Yaw artificial horizon, thrust, fuel gauge, system diagnostics).
- [x] Interactive Xbox 360 Controller overlay HUD.
- [x] Clean Architecture setup and comprehensive documentation.

---

## 🟡 Phase 2: Animated Mechanics, Actuators & Subsystem Operations
- [x] Smooth hydraulic Landing Leg extension/retraction (0° to 90°).
- [x] Dual-axis Engine Gimbal actuation (±15° Pitch & Yaw).
- [x] Aerodynamic Fin trimming and surface control.
- [x] Stage 1 separation sequence with pneumatic pushing effect and particles.
- [x] Fairing jettison & Payload ejection sequence.
- [x] Fuel & Oxidizer consumption dynamics, pressure depletion, and valve actuation.
- [x] Web Audio API procedural sound engine (Engine rumble, RCS gas bursts, leg extension, separation bolts).

---

## 🟠 Phase 3: Mass Dynamics, Thrust Vectoring & Torque (Next Phase)
- [ ] Real-time Center of Mass (CoM) shift calculation during propellant burn.
- [ ] Variable Moment of Inertia Tensor ($I_{xx}, I_{yy}, I_{zz}$).
- [ ] Thrust vectoring torque calculations ($\vec{\tau} = \vec{r}_{engine} \times \vec{F}_{thrust}$).
- [ ] Gyroscopic torque and damping forces.

---

## 🔴 Phase 4: Electrical, Hydraulic & Pneumatic Circuit Simulation
- [ ] Multi-bus electrical distribution model (Main Bus A, Main Bus B, Avionics, Battery SOC).
- [ ] Hydraulic fluid pressure degradation and pump power draw.
- [ ] Pneumatic CO2/Helium tank pressure regulation for valve actuation and RCS pressurization.

---

## 🟣 Phase 5: Autopilot, PID/Kalman/LQR, Missions & Hardware Bridge
- [ ] 3-axis PID attitude hold autopilot.
- [ ] Sensor noise modeling with Kalman Filter state estimation.
- [ ] Auto-landing sequence algorithm for Stage 1.
- [ ] Hardware-in-the-Loop (HIL) serial bridge (Arduino / ESP32 / WebSerial API / WebSockets).
- [ ] ROS2 (Robot Operating System) node integration for autonomous control research.
