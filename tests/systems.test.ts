import { describe, it, expect, beforeEach } from 'vitest';
import { RocketState } from '../src/core/RocketState';
import { FuelSystem } from '../src/simulation/subsystems/FuelSystem';
import { EngineSystem } from '../src/simulation/subsystems/EngineSystem';
import { GimbalSystem } from '../src/simulation/subsystems/GimbalSystem';
import { SeparationSystem } from '../src/simulation/subsystems/SeparationSystem';
import { LandingLegSystem } from '../src/simulation/subsystems/LandingLegSystem';
import { ControlInputState, RocketStageState } from '../src/utilities/Types';
import { MassProperties } from '../src/physics/MassProperties';
import { ThrustCalculator } from '../src/physics/ThrustCalculator';

describe('RocketSimulator Subsystems Unit Tests', () => {
  let stateManager: RocketState;

  const mockInput: ControlInputState = {
    rotationPitch: 0,
    rotationYaw: 0,
    rotationRoll: 0,
    cameraAzimuth: 0,
    cameraElevation: 0,
    throttleUp: 0,
    throttleDown: 0,
    prevSystem: false,
    nextSystem: false,
    finPitch: 0,
    finYaw: 0,
    stageSeparate: false,
    payloadEject: false,
    resetPosition: false,
    autoSequence: false,
    startMenu: false,
    toggleTelemetry: false,
    gamepadConnected: false,
    gamepadId: 'Test'
  };

  beforeEach(() => {
    stateManager = new RocketState();
  });

  it('EngineSystem should increase throttle and thrust when throttleUp is active', () => {
    const engine = new EngineSystem();
    const input = { ...mockInput, throttleUp: 1.0 };

    engine.update(0.5, stateManager, input);

    const state = stateManager.getState();
    expect(state.throttle).toBeGreaterThan(0);
    expect(state.thrustKN).toBeGreaterThan(0);
  });

  it('FuelSystem should consume fuel when engines are firing', () => {
    const fuel = new FuelSystem();
    stateManager.updateState({ thrustKN: 7000, isp: 311, fuelMassKg: 400000 });

    fuel.update(1.0, stateManager, mockInput);

    const state = stateManager.getState();
    expect(state.fuelMassKg).toBeLessThan(400000);
    expect(state.fuelTankRP1Level).toBeLessThan(100);
  });

  it('GimbalSystem should limit gimbal angles within ±15 degrees', () => {
    const gimbal = new GimbalSystem();
    const input = { ...mockInput, finPitch: 1.0, finYaw: 1.0 };

    // Update for 5 seconds to exceed max angle
    for (let i = 0; i < 50; i++) {
      gimbal.update(0.1, stateManager, input);
    }

    const state = stateManager.getState();
    expect(state.gimbalPitchAngle).toBeLessThanOrEqual(15);
    expect(state.gimbalYawAngle).toBeLessThanOrEqual(15);
  });

  it('SeparationSystem should transition to Stage 2 active state', () => {
    const sep = new SeparationSystem();
    const input = { ...mockInput, stageSeparate: true };

    sep.update(0.1, stateManager, input);

    const state = stateManager.getState();
    expect(state.stageSeparated).toBe(true);
    expect(state.stageState).toBe(RocketStageState.STAGE_02_ACTIVE);
  });

  it('LandingLegSystem should deploy legs smoothly up to 100%', () => {
    const legs = new LandingLegSystem();
    legs.toggleDeploy(stateManager);

    // Update for 5 seconds to fully deploy
    for (let i = 0; i < 20; i++) {
      legs.update(0.25, stateManager, mockInput);
    }

    const state = stateManager.getState();
    expect(state.landingLegsDeployedPercent).toBe(100);
    expect(state.landingLegsLocked).toBe(true);
  });

  it('MassProperties should compute exact Center of Mass for multiple mass points', () => {
    const points = [
      { name: 'Stage1', massKg: 1000, position: { x: 0, y: 0, z: 0 } },
      { name: 'Stage2', massKg: 1000, position: { x: 0, y: 10, z: 0 } }
    ];

    const result = MassProperties.calculateCenterOfMass(points);
    expect(result.totalMass).toBe(2000);
    expect(result.com.y).toBe(5);
  });

  it('ThrustCalculator should resolve 3D vectoring components', () => {
    const thrustVector = ThrustCalculator.calculateThrustVector(1000, 0, 0);
    expect(thrustVector.y).toBe(1000);
    expect(thrustVector.x).toBe(0);
    expect(thrustVector.z).toBe(0);
  });
});
