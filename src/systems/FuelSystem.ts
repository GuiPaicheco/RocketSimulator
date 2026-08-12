import { System } from '../core/ecs/System';
import { Entity } from '../core/ecs/Entity';
import { FuelComponent } from '../components/FuelComponent';
import { MassComponent } from '../components/MassComponent';
import { SimulationState } from '../core/SimulationState';

export class FuelSystem extends System {
  public readonly requiredComponents = [FuelComponent.TYPE, MassComponent.TYPE];
  private simState: SimulationState;

  constructor() {
    super();
    this.simState = SimulationState.getInstance();
  }

  public update(dt: number, entities: Entity[]): void {
    const state = this.simState.getState();
    if (state.thrustKN <= 0) return;

    for (const entity of entities) {
      const fuel = entity.getComponent<FuelComponent>(FuelComponent.TYPE)!;
      const mass = entity.getComponent<MassComponent>(MassComponent.TYPE)!;

      if (!fuel.fuelValveOpen || !fuel.oxValveOpen) continue;

      const g0 = 9.80665;
      const massFlowRate = (state.thrustKN * 1000) / (state.ispSec * g0); // kg/s
      const massBurned = massFlowRate * dt;

      fuel.fuelMassKg = Math.max(0, fuel.fuelMassKg - massBurned);
      const fuelPct = (fuel.fuelMassKg / fuel.maxFuelMassKg) * 100;
      fuel.fuelTankRP1Percent = fuelPct;
      fuel.oxTankLOXPercent = fuelPct;

      mass.totalMassKg = mass.dryMassKg + fuel.fuelMassKg;

      this.simState.update({
        fuelMassKg: fuel.fuelMassKg,
        fuelTankRP1Percent: fuelPct,
        oxTankLOXPercent: fuelPct,
        totalMassKg: mass.totalMassKg
      });
    }
  }
}
