import { IInputDevice, ControlCommand, InputDeviceInfo } from './IInputDevice';
import { XboxInputDevice } from './XboxInputDevice';
import { KeyboardInputDevice } from './KeyboardInputDevice';
import { SerialInputDevice } from './SerialInputDevice';
import { AutopilotInputDevice } from './AutopilotInputDevice';
import { ReplayEngine } from '../core/ReplayEngine';

export class InputManager {
  private devices: IInputDevice[] = [];
  private xboxDevice: XboxInputDevice;
  private keyboardDevice: KeyboardInputDevice;
  private serialDevice: SerialInputDevice;
  private autopilotDevice: AutopilotInputDevice;
  private replayEngine: ReplayEngine;

  constructor() {
    this.xboxDevice = new XboxInputDevice();
    this.keyboardDevice = new KeyboardInputDevice();
    this.serialDevice = new SerialInputDevice();
    this.autopilotDevice = new AutopilotInputDevice();
    this.replayEngine = ReplayEngine.getInstance();

    this.devices = [this.xboxDevice, this.keyboardDevice, this.serialDevice, this.autopilotDevice];
  }

  public getControlCommand(): { command: ControlCommand; activeDeviceInfo: InputDeviceInfo } {
    // 1. If Replay Engine is playing back, use replay frame!
    if (this.replayEngine.getIsReplaying()) {
      const replayCmd = this.replayEngine.updatePlayback();
      if (replayCmd) {
        return {
          command: replayCmd,
          activeDeviceInfo: {
            id: 'replay_engine',
            name: 'Replay System Playback',
            type: 'AUTOPILOT_AI',
            connected: true
          }
        };
      }
    }

    const xboxCmd = this.xboxDevice.poll();
    const kbCmd = this.keyboardDevice.poll();
    const autoCmd = this.autopilotDevice.poll();

    // Check if auto sequence trigger was pressed
    if (xboxCmd.autoSequence || kbCmd.autoSequence) {
      this.autopilotDevice.setActive(true);
    }

    if (this.autopilotDevice.info.connected) {
      return { command: autoCmd, activeDeviceInfo: this.autopilotDevice.info };
    }

    // Combine Xbox and Keyboard inputs so BOTH can be used interchangeably!
    const merged: ControlCommand = {
      rotationPitch: kbCmd.rotationPitch !== 0 ? kbCmd.rotationPitch : xboxCmd.rotationPitch,
      rotationYaw: kbCmd.rotationYaw !== 0 ? kbCmd.rotationYaw : xboxCmd.rotationYaw,
      rotationRoll: kbCmd.rotationRoll !== 0 ? kbCmd.rotationRoll : xboxCmd.rotationRoll,
      cameraAzimuth: kbCmd.cameraAzimuth !== 0 ? kbCmd.cameraAzimuth : xboxCmd.cameraAzimuth,
      cameraElevation: kbCmd.cameraElevation !== 0 ? kbCmd.cameraElevation : xboxCmd.cameraElevation,

      throttleUp: Math.max(xboxCmd.throttleUp, kbCmd.throttleUp),
      throttleDown: Math.max(xboxCmd.throttleDown, kbCmd.throttleDown),

      prevSystem: xboxCmd.prevSystem || kbCmd.prevSystem,
      nextSystem: xboxCmd.nextSystem || kbCmd.nextSystem,

      finPitch: kbCmd.finPitch !== 0 ? kbCmd.finPitch : xboxCmd.finPitch,
      finYaw: kbCmd.finYaw !== 0 ? kbCmd.finYaw : xboxCmd.finYaw,

      stageSeparate: xboxCmd.stageSeparate || kbCmd.stageSeparate,
      payloadEject: xboxCmd.payloadEject || kbCmd.payloadEject,
      resetPosition: xboxCmd.resetPosition || kbCmd.resetPosition,
      autoSequence: xboxCmd.autoSequence || kbCmd.autoSequence,

      startMenu: xboxCmd.startMenu || kbCmd.startMenu,
      toggleTelemetry: xboxCmd.toggleTelemetry || kbCmd.toggleTelemetry
    };

    // Determine active device info for UI HUD display
    const isKbActive = Object.values(kbCmd).some(val => val === true || (typeof val === 'number' && val !== 0));
    const activeDeviceInfo = (isKbActive || !this.xboxDevice.info.connected)
      ? this.keyboardDevice.info
      : this.xboxDevice.info;

    // Record to replay engine if recording
    this.replayEngine.recordFrame(performance.now(), merged);

    return { command: merged, activeDeviceInfo };
  }

  public getDevicesInfo(): InputDeviceInfo[] {
    return this.devices.map(d => d.info);
  }
}
