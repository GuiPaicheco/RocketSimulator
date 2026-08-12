import { BaseSystem } from './BaseSystem';
import { SystemId, ControlInputState } from '../../utilities/Types';
import { RocketState } from '../../core/RocketState';

export class PneumaticSystem extends BaseSystem {
  private heliumPressureBar: number = 310;

  constructor() {
    super(SystemId.PNEUMATIC, 'Helium Pressurization System');
  }

  public update(dt: number, stateManager: RocketState, _input: ControlInputState): void {
    if (!this.active) return;

    const state = stateManager.getState();

    // Slowly consume helium pressurant while burning propellant
    if (state.thrustKN > 0) {
      this.heliumPressureBar = Math.max(50, this.heliumPressureBar - dt * 0.1);
    }

    stateManager.updateState({
      pneumaticPressureBar: Math.round(this.heliumPressureBar)
    });

    this.statusMessage = `HELIUM COPV: ${Math.round(this.heliumPressureBar)} BAR`;
  }

  public reset(): void {
    this.heliumPressureBar = 310;
    this.statusMessage = 'HELIUM COPV: 310 BAR';
  }

  protected getDetails(): Record<string, string | number | boolean> {
    return {
      'COPV Bottle Pressure': `${Math.round(this.heliumPressureBar)} bar`,
      'Pressurant Gas': 'Gaseous Helium (GHe)',
      'Regulator Output': '35 bar',
      'Tank Ullage Pressure': '3.2 bar'
    };
  }
}
