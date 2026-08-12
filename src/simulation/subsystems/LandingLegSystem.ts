import { BaseSystem } from './BaseSystem';
import { SystemId, ControlInputState } from '../../utilities/Types';
import { RocketState } from '../../core/RocketState';
import { MathUtils } from '../../utilities/MathUtils';

export class LandingLegSystem extends BaseSystem {
  private deployedPercent: number = 0;
  private isDeploying: boolean = false;
  private isLocked: boolean = false;

  constructor() {
    super(SystemId.LANDING_LEGS, 'Hydraulic Landing Leg Mechanism');
  }

  public update(dt: number, stateManager: RocketState, _input: ControlInputState): void {
    if (!this.active) return;

    if (this.isDeploying && this.deployedPercent < 100) {
      this.deployedPercent = MathUtils.clamp(this.deployedPercent + dt * 25, 0, 100);
      if (this.deployedPercent >= 100) {
        this.isLocked = true;
        this.isDeploying = false;
        this.eventBus.emit('AUDIO_PLAY_SOUND', { type: 'HYDRAULIC_LOCK' });
        this.statusMessage = 'DEPLOYED & LOCKED (100%)';
      } else {
        this.statusMessage = `DEPLOYING (${Math.round(this.deployedPercent)}%)`;
      }
      
      stateManager.updateState({
        landingLegsDeployedPercent: Math.round(this.deployedPercent),
        landingLegsLocked: this.isLocked
      });
    }
  }

  public toggleDeploy(stateManager: RocketState): void {
    if (this.deployedPercent === 0) {
      this.isDeploying = true;
      this.eventBus.emit('AUDIO_PLAY_SOUND', { type: 'HYDRAULIC_RELEASE' });
    } else if (this.isLocked) {
      this.deployedPercent = 0;
      this.isLocked = false;
      this.isDeploying = false;
      stateManager.updateState({
        landingLegsDeployedPercent: 0,
        landingLegsLocked: false
      });
      this.statusMessage = 'RETRACTED / STOWED';
    }
  }

  public reset(): void {
    this.deployedPercent = 0;
    this.isDeploying = false;
    this.isLocked = false;
    this.statusMessage = 'STOWED (0%)';
  }

  protected getDetails(): Record<string, string | number | boolean> {
    return {
      'Leg Position': `${Math.round(this.deployedPercent)}%`,
      'Mechanical Lock Pin': this.isLocked ? 'ENGAGED' : 'DISENGAGED',
      'Hydraulic Actuators': '4x High Pressure Cylinders',
      'Deploy Speed': '4.0 seconds'
    };
  }
}
