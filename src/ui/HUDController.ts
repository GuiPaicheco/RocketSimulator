import { TelemetryPanel } from './TelemetryPanel';
import { GamepadOverlay } from './GamepadOverlay';
import { SystemsPanel } from './SystemsPanel';
import { CameraPanel } from './CameraPanel';
import { DebugOverlay } from './DebugOverlay';
import { ReplayHUD } from './ReplayHUD';
import { CameraController } from '../camera/CameraController';
import { SimulationState } from '../core/SimulationState';
import { ControlCommand, InputDeviceInfo } from '../controls/IInputDevice';
import { SubsystemStatus } from '../utilities/Types';

export class HUDController {
  private telemetryPanel: TelemetryPanel;
  private gamepadOverlay: GamepadOverlay;
  private systemsPanel: SystemsPanel;
  private cameraPanel: CameraPanel;
  private debugOverlay: DebugOverlay;
  private replayHUD: ReplayHUD;

  constructor(cameraController: CameraController) {
    const telemetryContainer = document.getElementById('hud-telemetry-container')!;
    const gamepadContainer = document.getElementById('hud-gamepad-container')!;
    const systemsContainer = document.getElementById('hud-systems-container')!;
    const cameraContainer = document.getElementById('hud-camera-container')!;
    const debugContainer = document.getElementById('hud-debug-container')!;
    const replayContainer = document.getElementById('hud-replay-container')!;

    this.telemetryPanel = new TelemetryPanel(telemetryContainer);
    this.gamepadOverlay = new GamepadOverlay(gamepadContainer);
    this.systemsPanel = new SystemsPanel(systemsContainer);
    this.cameraPanel = new CameraPanel(cameraContainer, cameraController);
    this.debugOverlay = new DebugOverlay(debugContainer);
    this.replayHUD = new ReplayHUD(replayContainer);
  }

  public update(
    dt: number,
    state: any,
    statuses: SubsystemStatus[],
    cmd: ControlCommand,
    deviceInfo: InputDeviceInfo
  ): void {
    // Map state properties for telemetry panel UI
    const mappedState = {
      pitch: state.pitchDeg,
      roll: state.rollDeg,
      yaw: state.yawDeg,
      angularVelocity: { x: 0, y: 0, z: 0 },
      position: { x: 0, y: 0, z: 0 },
      throttle: state.throttlePercent,
      thrustKN: state.thrustKN,
      isp: state.ispSec,
      fuelTankRP1Level: state.fuelTankRP1Percent,
      oxidizerTankLOXLevel: state.oxTankLOXPercent,
      fuelMassKg: state.fuelMassKg,
      dryMassKg: state.dryMassKg,
      totalMassKg: state.totalMassKg,
      centerOfMass: { x: 0, y: 0, z: 0 },
      centerOfAerodynamics: { x: 0, y: 0, z: 0 },
      gimbalPitchAngle: state.gimbalPitchDeg,
      gimbalYawAngle: state.gimbalYawDeg,
      finAngles: [0, 0, 0, 0] as [number, number, number, number],
      landingLegsDeployedPercent: state.landingLegsDeployedPercent,
      landingLegsLocked: state.landingLegsLocked,
      fairingJettisoned: state.fairingJettisoned,
      stageSeparated: state.stageSeparated,
      payloadReleased: state.payloadReleased,
      mainBusVoltage: state.mainBusVoltage,
      batteryChargePercent: state.batterySOCPercent,
      pneumaticPressureBar: state.pneumaticPressureBar,
      combustionChamberTempK: state.combustionChamberTempK,
      ambientPressureKPa: 101.3,
      missionTimeSeconds: state.missionTimeSeconds,
      activeSystemFocus: state.activeSystemFocus,
      stageState: state.stageSeparated ? ('STAGE_2_ACTIVE' as any) : ('STAGE_1_ACTIVE' as any)
    };

    this.telemetryPanel.update(mappedState);
    
    // Map cmd to ControlInputState interface for Gamepad overlay
    const mappedInput = {
      ...cmd,
      gamepadConnected: deviceInfo.type === 'GAMEPAD',
      gamepadId: deviceInfo.name
    };
    this.gamepadOverlay.update(mappedInput);

    this.systemsPanel.update(statuses, state.activeSystemFocus);
    this.debugOverlay.update(dt, deviceInfo.name);
    this.replayHUD.update();
  }
}
