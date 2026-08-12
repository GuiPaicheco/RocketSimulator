import { RocketTelemetryData, SystemId, RocketStageState } from '../utilities/Types';
import { EventBus } from './EventBus';

/**
 * Single Source of Truth state store for the rocket's current telemetric data.
 */
export class RocketState {
  private data: RocketTelemetryData;
  private eventBus: EventBus;

  constructor() {
    this.eventBus = EventBus.getInstance();
    this.data = this.getInitialState();
  }

  public getInitialState(): RocketTelemetryData {
    return {
      pitch: 0,
      roll: 0,
      yaw: 0,
      angularVelocity: { x: 0, y: 0, z: 0 },
      position: { x: 0, y: 0, z: 0 },
      throttle: 0,
      thrustKN: 0,
      isp: 311, // Standard Merlin 1D / Sea Level ISP
      fuelTankRP1Level: 100.0,
      oxidizerTankLOXLevel: 100.0,
      fuelMassKg: 400000,
      dryMassKg: 25000,
      totalMassKg: 425000,
      centerOfMass: { x: 0, y: -2.5, z: 0 },
      centerOfAerodynamics: { x: 0, y: 5.0, z: 0 },
      gimbalPitchAngle: 0,
      gimbalYawAngle: 0,
      finAngles: [0, 0, 0, 0],
      landingLegsDeployedPercent: 0,
      landingLegsLocked: false,
      fairingJettisoned: false,
      stageSeparated: false,
      payloadReleased: false,
      mainBusVoltage: 28.4,
      batteryChargePercent: 99.8,
      pneumaticPressureBar: 300,
      combustionChamberTempK: 298,
      ambientPressureKPa: 101.3,
      missionTimeSeconds: 0,
      activeSystemFocus: SystemId.ENGINE,
      stageState: RocketStageState.STAGED_01
    };
  }

  public getState(): Readonly<RocketTelemetryData> {
    return this.data;
  }

  public updateState(partial: Partial<RocketTelemetryData>): void {
    Object.assign(this.data, partial);
    this.eventBus.emit('ROCKET_STATE_UPDATED', this.data);
  }

  public reset(): void {
    this.data = this.getInitialState();
    this.eventBus.emit('ROCKET_STATE_UPDATED', this.data);
  }
}
