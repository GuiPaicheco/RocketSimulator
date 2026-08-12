import { BaseSystem } from './BaseSystem';
import { SystemId, ControlInputState } from '../../utilities/Types';
import { RocketState } from '../../core/RocketState';

export class ElectricalSystem extends BaseSystem {
  private mainBusVoltage: number = 28.5;
  private batterySOC: number = 100.0; // State of Charge

  constructor() {
    super(SystemId.ELECTRICAL, 'Electrical Power Distribution Bus');
  }

  public update(dt: number, stateManager: RocketState, _input: ControlInputState): void {
    if (!this.active) return;

    // Small background drain (0.01% per minute)
    this.batterySOC = Math.max(0, this.batterySOC - (dt / 3600) * 0.5);
    this.mainBusVoltage = 24.0 + (this.batterySOC / 100) * 4.5;

    stateManager.updateState({
      mainBusVoltage: parseFloat(this.mainBusVoltage.toFixed(2)),
      batteryChargePercent: parseFloat(this.batterySOC.toFixed(1))
    });

    this.statusMessage = `MAIN BUS: ${this.mainBusVoltage.toFixed(1)}V | SOC: ${this.batterySOC.toFixed(1)}%`;
  }

  public reset(): void {
    this.mainBusVoltage = 28.5;
    this.batterySOC = 100.0;
    this.statusMessage = 'MAIN BUS: 28.5V | SOC: 100%';
  }

  protected getDetails(): Record<string, string | number | boolean> {
    return {
      'Bus Voltage': `${this.mainBusVoltage.toFixed(2)} VDC`,
      'Li-Ion Battery SOC': `${this.batterySOC.toFixed(1)}%`,
      'Avionics Power Draw': '420 W',
      'Inverter Status': 'NOMINAL'
    };
  }
}
