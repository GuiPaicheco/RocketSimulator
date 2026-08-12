import { SystemId, SubsystemStatus, ControlInputState } from '../../utilities/Types';
import { RocketState } from '../../core/RocketState';
import { EventBus } from '../../core/EventBus';

/**
 * Base Abstract Subsystem following SOLID Single Responsibility & Interface Segregation principles.
 */
export abstract class BaseSystem {
  public readonly id: SystemId;
  public readonly name: string;
  protected active: boolean = true;
  protected health: number = 100.0;
  protected statusMessage: string = 'NOMINAL';
  protected eventBus: EventBus;

  constructor(id: SystemId, name: string) {
    this.id = id;
    this.name = name;
    this.eventBus = EventBus.getInstance();
  }

  public abstract update(dt: number, state: RocketState, input: ControlInputState): void;
  public abstract reset(): void;

  public getStatus(): SubsystemStatus {
    return {
      id: this.id,
      name: this.name,
      active: this.active,
      health: this.health,
      statusMessage: this.statusMessage,
      details: this.getDetails()
    };
  }

  protected abstract getDetails(): Record<string, string | number | boolean>;

  public setActive(active: boolean): void {
    this.active = active;
  }
}
