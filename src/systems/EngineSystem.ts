import { System } from '../core/ecs/System';
import { Entity } from '../core/ecs/Entity';
import { EngineComponent } from '../components/EngineComponent';
import { ControlComponent } from '../components/ControlComponent';
import { SimulationState } from '../core/SimulationState';
import { MathUtils } from '../utilities/MathUtils';
import { EventBus } from '../core/EventBus';

export class EngineSystem extends System {
  public readonly requiredComponents = [EngineComponent.TYPE, ControlComponent.TYPE];
  private simState: SimulationState;
  private eventBus: EventBus;

  constructor() {
    super();
    this.simState = SimulationState.getInstance();
    this.eventBus = EventBus.getInstance();
  }

  public update(dt: number, entities: Entity[]): void {
    for (const entity of entities) {
      const engine = entity.getComponent<EngineComponent>(EngineComponent.TYPE)!;
      const control = entity.getComponent<ControlComponent>(ControlComponent.TYPE)!;
      const cmd = control.lastCommand;

      if (cmd.throttleUp > 0.05) {
        engine.targetThrottle = MathUtils.clamp(engine.targetThrottle + cmd.throttleUp * dt * 0.8, 0, 1);
      }
      if (cmd.throttleDown > 0.05) {
        engine.targetThrottle = MathUtils.clamp(engine.targetThrottle - cmd.throttleDown * dt * 0.8, 0, 1);
      }

      engine.currentThrottle = MathUtils.lerp(engine.currentThrottle, engine.targetThrottle, dt * 4.0);

      const state = this.simState.getState();
      if (state.fuelTankRP1Percent <= 0) {
        engine.currentThrottle = 0;
        engine.targetThrottle = 0;
      }

      const thrustKN = engine.currentThrottle * engine.maxSeaLevelThrustKN;
      if (engine.currentThrottle > 0) {
        engine.combustionChamberTempK = MathUtils.lerp(engine.combustionChamberTempK, 3500 * (0.3 + 0.7 * engine.currentThrottle), dt * 2.0);
        this.eventBus.emit('AUDIO_ENGINE_THROTTLE', engine.currentThrottle);
      } else {
        engine.combustionChamberTempK = MathUtils.lerp(engine.combustionChamberTempK, 298, dt * 0.5);
      }

      this.simState.update({
        throttlePercent: Math.round(engine.currentThrottle * 100),
        thrustKN: Math.round(thrustKN),
        combustionChamberTempK: Math.round(engine.combustionChamberTempK)
      });
    }
  }
}
