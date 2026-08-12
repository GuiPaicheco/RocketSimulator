import { System } from '../core/ecs/System';
import { Entity } from '../core/ecs/Entity';
import { GimbalComponent } from '../components/GimbalComponent';
import { ControlComponent } from '../components/ControlComponent';
import { SimulationState } from '../core/SimulationState';
import { MathUtils } from '../utilities/MathUtils';

export class GimbalSystem extends System {
  public readonly requiredComponents = [GimbalComponent.TYPE, ControlComponent.TYPE];
  private simState: SimulationState;

  constructor() {
    super();
    this.simState = SimulationState.getInstance();
  }

  public update(dt: number, entities: Entity[]): void {
    for (const entity of entities) {
      const gimbal = entity.getComponent<GimbalComponent>(GimbalComponent.TYPE)!;
      const control = entity.getComponent<ControlComponent>(ControlComponent.TYPE)!;
      const cmd = control.lastCommand;

      if (Math.abs(cmd.finPitch) > 0.05) {
        gimbal.targetPitchDeg = MathUtils.clamp(gimbal.targetPitchDeg + cmd.finPitch * dt * 15, -gimbal.maxAngleDeg, gimbal.maxAngleDeg);
      }
      if (Math.abs(cmd.finYaw) > 0.05) {
        gimbal.targetYawDeg = MathUtils.clamp(gimbal.targetYawDeg + cmd.finYaw * dt * 15, -gimbal.maxAngleDeg, gimbal.maxAngleDeg);
      }

      gimbal.pitchDeg = MathUtils.lerp(gimbal.pitchDeg, gimbal.targetPitchDeg, dt * 20.0);
      gimbal.yawDeg = MathUtils.lerp(gimbal.yawDeg, gimbal.targetYawDeg, dt * 20.0);

      this.simState.update({
        gimbalPitchDeg: parseFloat(gimbal.pitchDeg.toFixed(2)),
        gimbalYawDeg: parseFloat(gimbal.yawDeg.toFixed(2))
      });
    }
  }
}
