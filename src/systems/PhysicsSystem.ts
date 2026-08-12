import { System } from '../core/ecs/System';
import { Entity } from '../core/ecs/Entity';
import { MassComponent } from '../components/MassComponent';
import { SimulationState } from '../core/SimulationState';

export class PhysicsSystem extends System {
  public readonly requiredComponents = [MassComponent.TYPE];
  private simState: SimulationState;

  constructor() {
    super();
    this.simState = SimulationState.getInstance();
  }

  public update(_dt: number, entities: Entity[]): void {
    for (const entity of entities) {
      const mass = entity.getComponent<MassComponent>(MassComponent.TYPE)!;
      this.simState.update({
        totalMassKg: mass.totalMassKg
      });
    }
  }
}
