# ADR 0001: Entity-Component-System (ECS) Core Architecture

## Status
Accepted

## Context
RocketSimulator is designed as a vehicle-agnostic operational simulation platform for rockets, supporting future vehicle additions (Falcon 9, Starship, Saturn V, Ariane) without modifying core engine logic.

## Decision
We adopt an Entity-Component-System (ECS) pattern for the Simulation Core:
- **Entities**: Pure numerical/string identifiers (`vehicle_falcon9`, `vehicle_starship`).
- **Components**: Pure data containers with ZERO behavior or methods (`EngineComponent`, `FuelComponent`, `GimbalComponent`, `MassComponent`).
- **Systems**: Pure logic processors processing entities matching component signatures (`EngineSystem`, `FuelSystem`, `GimbalSystem`, `PhysicsSystem`).

## Consequences
### Positive
- Strict adherence to SOLID Single Responsibility Principle.
- Vehicles are assembled dynamically via components; zero class inheritance explosion.
- New systems and components can be added without mutating existing code.
### Negative
- Requires query iteration over entity arrays per frame (mitigated by component signature filtering).
