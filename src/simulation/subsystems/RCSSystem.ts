import { BaseSystem } from './BaseSystem';
import { SystemId, ControlInputState } from '../../utilities/Types';
import { RocketState } from '../../core/RocketState';
import { MathUtils } from '../../utilities/MathUtils';

export class RCSSystem extends BaseSystem {
  private rcsPressureBar: number = 240;
  private firingThrusters: string[] = [];

  constructor() {
    super(SystemId.RCS, 'Reaction Control System (RCS)');
  }

  public update(dt: number, stateManager: RocketState, input: ControlInputState): void {
    if (!this.active) return;

    this.firingThrusters = [];

    const state = stateManager.getState();
    const rotSpeed = 45.0; // deg/sec rotation under RCS torque

    let dPitch = 0;
    let dYaw = 0;
    let dRoll = 0;

    if (Math.abs(input.rotationPitch) > 0.1) {
      dPitch = input.rotationPitch * rotSpeed * dt;
      if (input.rotationPitch > 0) this.firingThrusters.push('PITCH_UP');
      else this.firingThrusters.push('PITCH_DOWN');
    }

    if (Math.abs(input.rotationYaw) > 0.1) {
      dYaw = input.rotationYaw * rotSpeed * dt;
      if (input.rotationYaw > 0) this.firingThrusters.push('YAW_RIGHT');
      else this.firingThrusters.push('YAW_LEFT');
    }

    if (Math.abs(input.rotationRoll) > 0.1) {
      dRoll = input.rotationRoll * rotSpeed * dt;
      if (input.rotationRoll > 0) this.firingThrusters.push('ROLL_CW');
      else this.firingThrusters.push('ROLL_CCW');
    }

    if (this.firingThrusters.length > 0) {
      this.rcsPressureBar = Math.max(0, this.rcsPressureBar - dt * 0.5);
      this.eventBus.emit('RCS_BURST_TRIGGERED', { thrusters: this.firingThrusters });
      this.eventBus.emit('AUDIO_PLAY_SOUND', { type: 'RCS_BURST' });
    }

    // Wrap angles in 0..360 or -180..180 range
    let newPitch = (state.pitch + dPitch) % 360;
    let newYaw = (state.yaw + dYaw) % 360;
    let newRoll = (state.roll + dRoll) % 360;

    stateManager.updateState({
      pitch: parseFloat(newPitch.toFixed(2)),
      yaw: parseFloat(newYaw.toFixed(2)),
      roll: parseFloat(newRoll.toFixed(2)),
      angularVelocity: { x: dPitch / dt, y: dYaw / dt, z: dRoll / dt }
    });

    this.statusMessage = this.firingThrusters.length > 0 
      ? `FIRING [${this.firingThrusters.join(', ')}]`
      : 'ARMED / IDLE';
  }

  public reset(): void {
    this.rcsPressureBar = 240;
    this.firingThrusters = [];
    this.statusMessage = 'ARMED / IDLE';
  }

  protected getDetails(): Record<string, string | number | boolean> {
    return {
      'Thruster Pressure': `${Math.round(this.rcsPressureBar)} bar`,
      'Propellant': 'Gaseous Nitrogen (GN2)',
      'Active Thrusters': this.firingThrusters.length > 0 ? this.firingThrusters.join(', ') : 'NONE'
    };
  }
}
