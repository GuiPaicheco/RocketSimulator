import { EventBus } from './EventBus';

export enum CameraMode {
  ORBITAL = 'ORBITAL',
  FREE = 'FREE',
  FIRST_PERSON = 'FIRST_PERSON',
  THIRD_PERSON = 'THIRD_PERSON',
  INTERNAL = 'INTERNAL',
  CINEMATIC = 'CINEMATIC'
}

export enum SystemId {
  ENGINE = 'ENGINE',
  GIMBAL = 'GIMBAL',
  FUEL = 'FUEL',
  RCS = 'RCS',
  SEPARATION = 'SEPARATION',
  LANDING_LEGS = 'LANDING_LEGS',
  ELECTRICAL = 'ELECTRICAL',
  PNEUMATIC = 'PNEUMATIC'
}

export interface SimulationStateData {
  // Mission & Time
  missionTimeSeconds: number;
  isPaused: boolean;
  timeScale: number;
  currentVehicleId: string;
  currentMissionId: string;
  currentCameraMode: CameraMode;
  activeSystemFocus: SystemId;

  // Vehicle Telemetry State (Single Source of Truth)
  pitchDeg: number;
  rollDeg: number;
  yawDeg: number;
  
  throttlePercent: number; // 0 - 100%
  thrustKN: number;
  ispSec: number;
  
  fuelMassKg: number;
  dryMassKg: number;
  totalMassKg: number;
  fuelTankRP1Percent: number;
  oxTankLOXPercent: number;
  
  gimbalPitchDeg: number;
  gimbalYawDeg: number;
  
  landingLegsDeployedPercent: number;
  landingLegsLocked: boolean;
  
  stageSeparated: boolean;
  fairingJettisoned: boolean;
  payloadReleased: boolean;
  
  mainBusVoltage: number;
  batterySOCPercent: number;
  pneumaticPressureBar: number;
  combustionChamberTempK: number;
}

/**
 * Single Source of Truth Global Simulation State Store (Rule 3 compliant).
 * Neither HUD, Renderer, Physics, nor Audio store duplicated state.
 */
export class SimulationState {
  private static instance: SimulationState;
  private state: SimulationStateData;
  private eventBus: EventBus;

  private constructor() {
    this.eventBus = EventBus.getInstance();
    this.state = this.getInitialState();
  }

  public static getInstance(): SimulationState {
    if (!SimulationState.instance) {
      SimulationState.instance = new SimulationState();
    }
    return SimulationState.instance;
  }

  public getInitialState(): SimulationStateData {
    return {
      missionTimeSeconds: 0,
      isPaused: false,
      timeScale: 1.0,
      currentVehicleId: 'falcon9',
      currentMissionId: 'demo_orbital_insertion',
      currentCameraMode: CameraMode.ORBITAL,
      activeSystemFocus: SystemId.ENGINE,

      pitchDeg: 0,
      rollDeg: 0,
      yawDeg: 0,

      throttlePercent: 0,
      thrustKN: 0,
      ispSec: 311,

      fuelMassKg: 411000,
      dryMassKg: 25200,
      totalMassKg: 436200,
      fuelTankRP1Percent: 100.0,
      oxTankLOXPercent: 100.0,

      gimbalPitchDeg: 0,
      gimbalYawDeg: 0,

      landingLegsDeployedPercent: 0,
      landingLegsLocked: false,

      stageSeparated: false,
      fairingJettisoned: false,
      payloadReleased: false,

      mainBusVoltage: 28.5,
      batterySOCPercent: 100.0,
      pneumaticPressureBar: 310,
      combustionChamberTempK: 298
    };
  }

  public getState(): Readonly<SimulationStateData> {
    return this.state;
  }

  public update(partial: Partial<SimulationStateData>): void {
    Object.assign(this.state, partial);
    this.eventBus.emit('SIMULATION_STATE_UPDATED', this.state);
  }

  public reset(): void {
    this.state = this.getInitialState();
    this.eventBus.emit('SIMULATION_STATE_RESET', this.state);
  }
}
