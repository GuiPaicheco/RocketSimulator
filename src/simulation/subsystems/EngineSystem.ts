import { BaseSystem } from './BaseSystem';
import { SystemId, ControlInputState } from '../../utilities/Types';
import { RocketState } from '../../core/RocketState';
import { MathUtils } from '../../utilities/MathUtils';

export class EngineSystem extends BaseSystem {
  private maxSeaLevelThrustKN: number = 7607; // Falcon 9 Merlin 1D x 9 equivalence (7,607 kN)
  private maxVacuumThrustKN: number = 8227;
  private currentThrottle: number = 0; // 0 to 1
  private targetThrottle: number = 0;
  private chamberTempK: number = 298;

  constructor() {
    super(SystemId.ENGINE, 'Merlin 1D Engine Cluster');
  }

  public update(dt: number, stateManager: RocketState, input: ControlInputState): void {
    if (!this.active) return;

    const state = stateManager.getState();

    // Adjust target throttle using RT (increase) and LT (decrease)
    if (input.throttleUp > 0.05) {
      this.targetThrottle = MathUtils.clamp(this.targetThrottle + input.throttleUp * dt * 0.8, 0, 1);
    }
    if (input.throttleDown > 0.05) {
      this.targetThrottle = MathUtils.clamp(this.targetThrottle - input.throttleDown * dt * 0.8, 0, 1);
    }

    // Smooth engine spool up / spool down (turbopump inertia)
    this.currentThrottle = MathUtils.lerp(this.currentThrottle, this.targetThrottle, dt * 4.0);

    // Prevent engine burn if fuel is depleted
    if (state.fuelTankRP1Level <= 0) {
      this.currentThrottle = 0;
      this.targetThrottle = 0;
    }

    const thrustKN = this.currentThrottle * this.maxSeaLevelThrustKN;
    
    // Combustion chamber heat simulation
    if (this.currentThrottle > 0) {
      this.chamberTempK = MathUtils.lerp(this.chamberTempK, 3500 * (0.3 + 0.7 * this.currentThrottle), dt * 2.0);
    } else {
      this.chamberTempK = MathUtils.lerp(this.chamberTempK, 298, dt * 0.5);
    }

    stateManager.updateState({
      throttle: Math.round(this.currentThrottle * 100),
      thrustKN: Math.round(thrustKN),
      combustionChamberTempK: Math.round(this.chamberTempK)
    });

    if (this.currentThrottle > 0) {
      this.eventBus.emit('AUDIO_ENGINE_THROTTLE', this.currentThrottle);
      this.statusMessage = `FIRING (${Math.round(this.currentThrottle * 100)}% THRUST)`;
    } else {
      this.statusMessage = 'STANDBY / ARMED';
    }
  }

  public reset(): void {
    this.currentThrottle = 0;
    this.targetThrottle = 0;
    this.chamberTempK = 298;
    this.statusMessage = 'STANDBY / ARMED';
  }

  protected getDetails(): Record<string, string | number | boolean> {
    return {
      'Max Sea Level Thrust': `${this.maxSeaLevelThrustKN} kN`,
      'Max Vacuum Thrust': `${this.maxVacuumThrustKN} kN`,
      'Chamber Temp': `${Math.round(this.chamberTempK)} K`,
      'Turbopump Speed': `${Math.round(this.currentThrottle * 36000)} RPM`
    };
  }
}
