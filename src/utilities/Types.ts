/**
 * Core type definitions for RocketSimulator.
 * Follows Clean Architecture: pure data structures and enums without framework dependencies.
 */

export enum CameraMode {
  ORBITAL = 'ORBITAL',
  FREE = 'FREE',
  FIRST_PERSON = 'FIRST_PERSON',
  THIRD_PERSON = 'THIRD_PERSON',
  INTERNAL = 'INTERNAL',
  CINEMATIC = 'CINEMATIC'
}

export enum SystemId {
  FUEL = 'FUEL',
  ELECTRICAL = 'ELECTRICAL',
  ENGINE = 'ENGINE',
  GIMBAL = 'GIMBAL',
  RCS = 'RCS',
  SEPARATION = 'SEPARATION',
  LANDING_LEGS = 'LANDING_LEGS',
  PNEUMATIC = 'PNEUMATIC'
}

export enum RocketStageState {
  STAGED_01 = 'STAGE_1_ACTIVE',
  SEPARATING = 'SEPARATING',
  STAGE_02_ACTIVE = 'STAGE_2_ACTIVE',
  PAYLOAD_RELEASED = 'PAYLOAD_RELEASED'
}

export interface Vector3D {
  x: number;
  y: number;
  z: number;
}

export interface QuaternionD {
  x: number;
  y: number;
  z: number;
  w: number;
}

export interface ControlInputState {
  // Analog axes (-1.0 to 1.0)
  rotationPitch: number; // Left Stick Y
  rotationYaw: number;   // Left Stick X
  rotationRoll: number;  // D-Pad / Bumper roll
  
  cameraAzimuth: number;   // Right Stick X
  cameraElevation: number; // Right Stick Y
  
  // Triggers (0.0 to 1.0)
  throttleUp: number;   // RT
  throttleDown: number; // LT
  
  // Digital Buttons (Pressed boolean)
  prevSystem: boolean;  // LB
  nextSystem: boolean;  // RB
  
  finPitch: number;     // D-Pad Up/Down
  finYaw: number;       // D-Pad Left/Right
  
  stageSeparate: boolean; // Button A
  payloadEject: boolean;  // Button B
  resetPosition: boolean; // Button X
  autoSequence: boolean;  // Button Y
  
  startMenu: boolean;     // Start
  toggleTelemetry: boolean;// Back
  
  // Controller state metadata
  gamepadConnected: boolean;
  gamepadId: string;
}

export interface SubsystemStatus {
  id: SystemId;
  name: string;
  active: boolean;
  health: number; // 0-100%
  statusMessage: string;
  details: Record<string, string | number | boolean>;
}

export interface RocketTelemetryData {
  // Orientation & Motion
  pitch: number; // degrees
  roll: number;  // degrees
  yaw: number;   // degrees
  
  angularVelocity: Vector3D;
  position: Vector3D;
  
  // Systems State
  throttle: number; // 0 - 100%
  thrustKN: number;
  isp: number; // seconds
  
  fuelTankRP1Level: number;    // 0 - 100%
  oxidizerTankLOXLevel: number;// 0 - 100%
  fuelMassKg: number;
  dryMassKg: number;
  totalMassKg: number;
  
  centerOfMass: Vector3D;
  centerOfAerodynamics: Vector3D;
  
  gimbalPitchAngle: number; // -15 to +15 deg
  gimbalYawAngle: number;   // -15 to +15 deg
  
  finAngles: [number, number, number, number]; // 4 fins
  landingLegsDeployedPercent: number; // 0 to 100%
  landingLegsLocked: boolean;
  
  fairingJettisoned: boolean;
  stageSeparated: boolean;
  payloadReleased: boolean;
  
  // Diagnostics
  mainBusVoltage: number; // Volts
  batteryChargePercent: number;
  pneumaticPressureBar: number;
  combustionChamberTempK: number;
  ambientPressureKPa: number;
  
  missionTimeSeconds: number;
  activeSystemFocus: SystemId;
  stageState: RocketStageState;
}

export type EventCallback<T = any> = (data: T) => void;
