import { BaseSystem } from './BaseSystem';
import { SystemId, ControlInputState } from '../../utilities/Types';
import { RocketState } from '../../core/RocketState';
import { MathUtils } from '../../utilities/MathUtils';

export class GimbalSystem extends BaseSystem {
  private maxAngleDeg: number = 15.0;
  private currentPitch: number = 0;
  private currentYaw: number = 0;
  private targetPitch: number = 0;
  private targetYaw: number = 0;

  constructor() {
    super(SystemId.GIMBAL, 'Engine Thrust Vector Gimbal');
  }

  public update(dt: number, stateManager: RocketState, input: ControlInputState): void {
    if (!this.active) return;

    // D-Pad input controls fine gimbal angles
    if (Math.abs(input.finPitch) > 0.05) {
      this.targetPitch = MathUtils.clamp(this.targetPitch + input.finPitch * dt * 15, -this.maxAngleDeg, this.maxAngleDeg);
    }
    if (Math.abs(input.finYaw) > 0.05) {
      this.targetYaw = MathUtils.clamp(this.targetYaw + input.finYaw * dt * 15, -this.maxAngleDeg, this.maxAngleDeg);
    }

    // Actuator speed limits (20 degrees / second limit)
    const actuatorSpeed = 20.0;
    this.currentPitch = MathUtils.lerp(this.currentPitch, this.targetPitch, dt * actuatorSpeed);
    this.currentYaw = MathUtils.lerp(this.currentYaw, this.targetYaw, dt * actuatorSpeed);

    stateManager.updateState({
      gimbalPitchAngle: parseFloat(this.currentPitch.toFixed(2)),
      gimbalYawAngle: parseFloat(this.currentYaw.toFixed(2))
    });

    this.statusMessage = `P: ${this.currentPitch.toFixed(1)}° | Y: ${this.currentYaw.toFixed(1)}°`;
  }

  public reset(): void {
    this.currentPitch = 0;
    this.currentYaw = 0;
    this.targetPitch = 0;
    this.targetYaw = 0;
    this.statusMessage = 'CENTERED (0.0°, 0.0°)';
  }

  protected getDetails(): Record<string, string | number | boolean> {
    return {
      'Max Deflection': `±${this.maxAngleDeg}°`,
      'Pitch Actuator': `${this.currentPitch.toFixed(2)}°`,
      'Yaw Actuator': `${this.currentYaw.toFixed(2)}°`,
      'Hydraulic Servo Pressure': '210 bar'
    };
  }
}
