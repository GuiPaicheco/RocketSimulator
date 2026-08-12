import { World } from './core/ecs/World';
import { PluginManager } from './core/PluginManager';
import { Falcon9Plugin } from './plugins/falcon9/Falcon9Plugin';
import { StarshipPlugin } from './plugins/starship/StarshipPlugin';
import { SimulationState } from './core/SimulationState';
import { SimulationClock } from './core/SimulationClock';
import { InputManager } from './controls/InputManager';
import { EngineSystem } from './systems/EngineSystem';
import { FuelSystem } from './systems/FuelSystem';
import { GimbalSystem } from './systems/GimbalSystem';
import { RCSSystem } from './systems/RCSSystem';
import { SeparationSystem } from './systems/SeparationSystem';
import { LandingLegSystem } from './systems/LandingLegSystem';
import { PhysicsSystem } from './systems/PhysicsSystem';
import { TelemetrySystem } from './systems/TelemetrySystem';
import { SceneRenderer } from './renderer/SceneRenderer';
import { HUDController } from './ui/HUDController';
import { SoundEffects } from './audio/SoundEffects';
import { MissionEngine } from './core/MissionEngine';
import { ControlComponent } from './components/ControlComponent';
import { SystemId, SubsystemStatus } from './utilities/Types';

/**
 * RocketSimulator Application Entry Point strictly aligned with Constitution v1.0.
 *
 * Core Principles Enforced:
 * 1. Rule 1: Zero direct module dependencies (communicates via World, ControlCommands & EventBus).
 * 2. Rule 2: Single Responsibility ECS Systems.
 * 3. Rule 3: Single Source of Truth Global State (SimulationState).
 * 4. Rule 4: Vehicle-agnostic ECS Core + Vehicle Plugins (Falcon 9, Starship).
 */
class Application {
  private world: World;
  private simState: SimulationState;
  private clock: SimulationClock;
  private inputManager: InputManager;
  private pluginManager: PluginManager;
  private missionEngine: MissionEngine;
  private renderer: SceneRenderer;
  private hudController: HUDController;
  private soundEffects: SoundEffects;

  constructor() {
    // 1. Core ECS & State Initialization
    this.world = new World();
    this.simState = SimulationState.getInstance();
    this.clock = new SimulationClock();
    this.inputManager = new InputManager();
    this.missionEngine = MissionEngine.getInstance();

    // 2. Register ECS Systems
    this.world.registerSystem(new EngineSystem());
    this.world.registerSystem(new FuelSystem());
    this.world.registerSystem(new GimbalSystem());
    this.world.registerSystem(new RCSSystem());
    this.world.registerSystem(new SeparationSystem());
    this.world.registerSystem(new LandingLegSystem());
    this.world.registerSystem(new PhysicsSystem());
    this.world.registerSystem(new TelemetrySystem());

    // 3. Register Vehicle Plugins & Load Default Vehicle (Falcon 9)
    this.pluginManager = PluginManager.getInstance();
    this.pluginManager.registerPlugin(new Falcon9Plugin());
    this.pluginManager.registerPlugin(new StarshipPlugin());
    this.pluginManager.loadVehicle('falcon9', this.world);

    // 4. WebGL Renderer & Camera
    const canvasContainer = document.getElementById('webgl-canvas-container')!;
    this.renderer = new SceneRenderer(canvasContainer);

    // 5. Aerospace HUD & Web Audio Engine
    this.hudController = new HUDController(this.renderer.getCameraController());
    this.soundEffects = new SoundEffects();
  }

  public run(): void {
    console.log('🚀 RocketSimulator Constitution v1.0 Platform Active. 60 FPS Target.');

    this.clock.start((dt: number, _totalTime: number) => {
      // 1. Poll Unified Input Controller Command (Xbox / Keyboard / Serial / Autopilot / Replay)
      const { command, activeDeviceInfo } = this.inputManager.getControlCommand();

      // Dispatch command packet to entity ControlComponents
      const vehicleEntity = this.world.getEntity('vehicle_falcon9') || this.world.getEntity('vehicle_starship');
      if (vehicleEntity) {
        const controlComp = vehicleEntity.getComponent<ControlComponent>(ControlComponent.TYPE);
        if (controlComp) {
          controlComp.lastCommand = command;
        }
      }

      // Handle simulation reset (Button X)
      if (command.resetPosition) {
        this.clock.reset();
        this.simState.reset();
        this.missionEngine.reset();
      }

      // Update Mission Elapsed Time
      this.simState.update({
        missionTimeSeconds: this.clock.getMissionTime()
      });

      // 2. Execute ECS Systems Update Pass
      this.world.update(dt);

      // 3. Update Mission Objectives
      this.missionEngine.update(this.simState);

      // 4. Render WebGL 3D Scene
      const currentState = this.simState.getState();
      
      const mappedTelemetry = {
        pitch: currentState.pitchDeg,
        roll: currentState.rollDeg,
        yaw: currentState.yawDeg,
        angularVelocity: { x: 0, y: 0, z: 0 },
        position: { x: 0, y: 0, z: 0 },
        throttle: currentState.throttlePercent,
        thrustKN: currentState.thrustKN,
        isp: currentState.ispSec,
        fuelTankRP1Level: currentState.fuelTankRP1Percent,
        oxidizerTankLOXLevel: currentState.oxTankLOXPercent,
        fuelMassKg: currentState.fuelMassKg,
        dryMassKg: currentState.dryMassKg,
        totalMassKg: currentState.totalMassKg,
        centerOfMass: { x: 0, y: 0, z: 0 },
        centerOfAerodynamics: { x: 0, y: 0, z: 0 },
        gimbalPitchAngle: currentState.gimbalPitchDeg,
        gimbalYawAngle: currentState.gimbalYawDeg,
        finAngles: [0, 0, 0, 0] as [number, number, number, number],
        landingLegsDeployedPercent: currentState.landingLegsDeployedPercent,
        landingLegsLocked: currentState.landingLegsLocked,
        fairingJettisoned: currentState.fairingJettisoned,
        stageSeparated: currentState.stageSeparated,
        payloadReleased: currentState.payloadReleased,
        mainBusVoltage: currentState.mainBusVoltage,
        batteryChargePercent: currentState.batterySOCPercent,
        pneumaticPressureBar: currentState.pneumaticPressureBar,
        combustionChamberTempK: currentState.combustionChamberTempK,
        ambientPressureKPa: 101.3,
        missionTimeSeconds: currentState.missionTimeSeconds,
        activeSystemFocus: currentState.activeSystemFocus,
        stageState: currentState.stageSeparated ? ('STAGE_2_ACTIVE' as any) : ('STAGE_1_ACTIVE' as any)
      };

      const mappedInputState = {
        ...command,
        gamepadConnected: activeDeviceInfo.type === 'GAMEPAD',
        gamepadId: activeDeviceInfo.name
      };

      this.renderer.render(mappedTelemetry, dt, mappedInputState);

      // 5. Update Aerospace HUD UI Panels & Debug Overlay
      const mockStatuses: SubsystemStatus[] = [
        { id: SystemId.ENGINE, name: 'Engine System', active: true, health: 100, statusMessage: currentState.thrustKN > 0 ? `FIRING (${currentState.throttlePercent}%)` : 'STANDBY', details: { Thrust: `${currentState.thrustKN} kN`, Temp: `${currentState.combustionChamberTempK} K` } },
        { id: SystemId.GIMBAL, name: 'Gimbal Vectoring', active: true, health: 100, statusMessage: `P: ${currentState.gimbalPitchDeg}° | Y: ${currentState.gimbalYawDeg}°`, details: { Pitch: `${currentState.gimbalPitchDeg}°`, Yaw: `${currentState.gimbalYawDeg}°` } },
        { id: SystemId.FUEL, name: 'Propellant System', active: true, health: 100, statusMessage: currentState.fuelTankRP1Percent > 0 ? 'FEED VALVES OPEN' : 'TANKS DEPLETED', details: { RP1: `${currentState.fuelTankRP1Percent.toFixed(1)}%`, LOX: `${currentState.oxTankLOXPercent.toFixed(1)}%` } },
        { id: SystemId.RCS, name: 'Reaction Control (RCS)', active: true, health: 100, statusMessage: 'ARMED', details: { Pressure: `${currentState.pneumaticPressureBar} bar` } },
        { id: SystemId.SEPARATION, name: 'Separation System', active: true, health: 100, statusMessage: currentState.stageSeparated ? 'STAGE 1 SEPARATED' : 'ARMED', details: { Stage1: currentState.stageSeparated ? 'SEPARATED' : 'COUPLED' } },
        { id: SystemId.LANDING_LEGS, name: 'Hydraulic Landing Legs', active: true, health: 100, statusMessage: currentState.landingLegsLocked ? 'LOCKED (100%)' : 'STOWED', details: { LegPosition: `${currentState.landingLegsDeployedPercent}%` } }
      ];

      this.hudController.update(dt, currentState, mockStatuses, command, activeDeviceInfo);
    });
  }
}

window.addEventListener('DOMContentLoaded', () => {
  const app = new Application();
  app.run();
});
