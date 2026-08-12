import { System } from '../core/ecs/System';
import { Entity } from '../core/ecs/Entity';
import { LandingLegComponent } from '../components/LandingLegComponent';
import { ControlComponent } from '../components/ControlComponent';
import { SimulationState } from '../core/SimulationState';
import { MathUtils } from '../utilities/MathUtils';
import { EventBus } from '../core/EventBus';

export class LandingLegSystem extends System {
  public readonly requiredComponents = [LandingLegComponent.TYPE, ControlComponent.TYPE];
  private simState: SimulationState;
  private eventBus: EventBus;

  constructor() {
    super();
    this.simState = SimulationState.getInstance();
    this.eventBus = EventBus.getInstance();
  }

  public update(dt: number, entities: Entity[]): void {
    for (const entity of entities) {
      const leg = entity.getComponent<LandingLegComponent>(LandingLegComponent.TYPE)!;
      const control = entity.getComponent<ControlComponent>(ControlComponent.TYPE)!;

      // Handle leg deployment toggle when system focus is landing legs
      if (control.lastCommand.stageSeparate && leg.deployedPercent === 0 && !leg.isDeploying) {
        leg.isDeploying = true;
        this.eventBus.emit('AUDIO_PLAY_SOUND', { type: 'HYDRAULIC_RELEASE' });
      }

      if (leg.isDeploying && leg.deployedPercent < 100) {
        leg.deployedPercent = MathUtils.clamp(leg.deployedPercent + dt * 25, 0, 100);
        if (leg.deployedPercent >= 100) {
          leg.isLocked = true;
          leg.isDeploying = false;
          this.eventBus.emit('AUDIO_PLAY_SOUND', { type: 'HYDRAULIC_LOCK' });
        }
        this.simState.update({
          landingLegsDeployedPercent: Math.round(leg.deployedPercent),
          landingLegsLocked: leg.isLocked
        });
      }
    }
  }
}
