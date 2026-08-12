import { System } from '../core/ecs/System';
import { Entity } from '../core/ecs/Entity';
import { RCSComponent } from '../components/RCSComponent';
import { ControlComponent } from '../components/ControlComponent';
import { SimulationState } from '../core/SimulationState';
import { EventBus } from '../core/EventBus';

export class RCSSystem extends System {
  public readonly requiredComponents = [RCSComponent.TYPE, ControlComponent.TYPE];
  private simState: SimulationState;
  private eventBus: EventBus;

  constructor() {
    super();
    this.simState = SimulationState.getInstance();
    this.eventBus = EventBus.getInstance();
  }

  public update(dt: number, entities: Entity[]): void {
    const state = this.simState.getState();

    for (const entity of entities) {
      const rcs = entity.getComponent<RCSComponent>(RCSComponent.TYPE)!;
      const control = entity.getComponent<ControlComponent>(ControlComponent.TYPE)!;
      const cmd = control.lastCommand;

      const rotSpeed = 45.0; // deg/sec
      let dPitch = cmd.rotationPitch * rotSpeed * dt;
      let dYaw = cmd.rotationYaw * rotSpeed * dt;
      let dRoll = cmd.rotationRoll * rotSpeed * dt;

      if (dPitch !== 0 || dYaw !== 0 || dRoll !== 0) {
        rcs.pressureBar = Math.max(0, rcs.pressureBar - dt * 0.5);
        this.eventBus.emit('AUDIO_PLAY_SOUND', { type: 'RCS_BURST' });
      }

      let newPitch = (state.pitchDeg + dPitch) % 360;
      let newYaw = (state.yawDeg + dYaw) % 360;
      let newRoll = (state.rollDeg + dRoll) % 360;

      this.simState.update({
        pitchDeg: parseFloat(newPitch.toFixed(2)),
        yawDeg: parseFloat(newYaw.toFixed(2)),
        rollDeg: parseFloat(newRoll.toFixed(2)),
        pneumaticPressureBar: Math.round(rcs.pressureBar)
      });
    }
  }
}
