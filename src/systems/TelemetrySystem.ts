import { System } from '../core/ecs/System';
import { Entity } from '../core/ecs/Entity';
import { EventBus } from '../core/EventBus';
import { SimulationState } from '../core/SimulationState';

export class TelemetrySystem extends System {
  public readonly requiredComponents = [];
  private simState: SimulationState;
  private eventBus: EventBus;

  constructor() {
    super();
    this.simState = SimulationState.getInstance();
    this.eventBus = EventBus.getInstance();
  }

  public update(_dt: number, _entities: Entity[]): void {
    const currentState = this.simState.getState();
    // Rule: Telemetry streams state out over EventBus! HUD never accesses rocket directly.
    this.eventBus.emit('TELEMETRY_DATA_UPDATED', currentState);
  }
}
