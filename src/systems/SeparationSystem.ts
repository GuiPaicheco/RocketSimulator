import { System } from '../core/ecs/System';
import { Entity } from '../core/ecs/Entity';
import { SeparationComponent } from '../components/SeparationComponent';
import { ControlComponent } from '../components/ControlComponent';
import { SimulationState } from '../core/SimulationState';
import { EventBus } from '../core/EventBus';

export class SeparationSystem extends System {
  public readonly requiredComponents = [SeparationComponent.TYPE, ControlComponent.TYPE];
  private simState: SimulationState;
  private eventBus: EventBus;

  constructor() {
    super();
    this.simState = SimulationState.getInstance();
    this.eventBus = EventBus.getInstance();
  }

  public update(_dt: number, entities: Entity[]): void {
    for (const entity of entities) {
      const sep = entity.getComponent<SeparationComponent>(SeparationComponent.TYPE)!;
      const control = entity.getComponent<ControlComponent>(ControlComponent.TYPE)!;
      const cmd = control.lastCommand;

      if (cmd.stageSeparate && !sep.stageSeparated) {
        sep.stageSeparated = true;
        this.simState.update({ stageSeparated: true, dryMassKg: 4000 });
        this.eventBus.emit('STAGE_SEPARATED', { stage: 1 });
        this.eventBus.emit('AUDIO_PLAY_SOUND', { type: 'EXPLOSIVE_BOLT' });
      }

      if (cmd.payloadEject) {
        if (!sep.fairingJettisoned) {
          sep.fairingJettisoned = true;
          this.simState.update({ fairingJettisoned: true });
          this.eventBus.emit('FAIRING_JETTISONED');
          this.eventBus.emit('AUDIO_PLAY_SOUND', { type: 'HYDRAULIC_RELEASE' });
        } else if (!sep.payloadReleased) {
          sep.payloadReleased = true;
          this.simState.update({ payloadReleased: true });
          this.eventBus.emit('PAYLOAD_RELEASED');
          this.eventBus.emit('AUDIO_PLAY_SOUND', { type: 'HYDRAULIC_LOCK' });
        }
      }
    }
  }
}
