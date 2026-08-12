import { BaseSystem } from './BaseSystem';
import { SystemId, ControlInputState } from '../../utilities/Types';
import { RocketState } from '../../core/RocketState';

export class FuelSystem extends BaseSystem {
  private mainFuelValveOpen: boolean = true;
  private mainOxidizerValveOpen: boolean = true;
  private fuelDensityRP1: number = 810; // kg/m3
  private oxDensityLOX: number = 1141; // kg/m3

  constructor() {
    super(SystemId.FUEL, 'Propellant & Valve System');
  }

  public update(dt: number, stateManager: RocketState, _input: ControlInputState): void {
    if (!this.active) return;

    const state = stateManager.getState();
    
    // Calculate fuel consumption based on thrust and ISP
    if (state.thrustKN > 0 && this.mainFuelValveOpen && this.mainOxidizerValveOpen) {
      // Mass flow rate m_dot = F / (Isp * g0)
      const g0 = 9.80665;
      const massFlowRate = (state.thrustKN * 1000) / (state.isp * g0); // kg/s
      
      const massBurned = massFlowRate * dt;
      const newFuelMass = Math.max(0, state.fuelMassKg - massBurned);
      
      // Calculate tank percentage (max 400,000 kg fuel)
      const fuelPercent = (newFuelMass / 400000) * 100;
      
      stateManager.updateState({
        fuelMassKg: newFuelMass,
        fuelTankRP1Level: fuelPercent,
        oxidizerTankLOXLevel: fuelPercent,
        totalMassKg: state.dryMassKg + newFuelMass
      });

      if (fuelPercent <= 0) {
        this.statusMessage = 'TANKS DEPLETED';
        stateManager.updateState({ throttle: 0, thrustKN: 0 });
      } else if (fuelPercent < 15) {
        this.statusMessage = 'PROPELLANT LOW (LOX/RP1 < 15%)';
      } else {
        this.statusMessage = 'FEED VALVES OPEN / NOMINAL';
      }
    }
  }

  public toggleValves(): void {
    this.mainFuelValveOpen = !this.mainFuelValveOpen;
    this.mainOxidizerValveOpen = !this.mainOxidizerValveOpen;
    this.eventBus.emit('AUDIO_PLAY_SOUND', { type: 'VALVE_CLICK' });
  }

  public reset(): void {
    this.mainFuelValveOpen = true;
    this.mainOxidizerValveOpen = true;
    this.statusMessage = 'NOMINAL';
  }

  protected getDetails(): Record<string, string | number | boolean> {
    return {
      'Fuel Feed Valve': this.mainFuelValveOpen ? 'OPEN' : 'CLOSED',
      'Oxidizer Feed Valve': this.mainOxidizerValveOpen ? 'OPEN' : 'CLOSED',
      'Propellant Type': 'RP-1 / LOX (Kerolox)',
      'Mixture Ratio': '2.56:1 (O/F)'
    };
  }
}
