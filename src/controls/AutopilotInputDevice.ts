import { IInputDevice, InputDeviceInfo, ControlCommand } from './IInputDevice';

export class AutopilotInputDevice implements IInputDevice {
  private active: boolean = false;
  private autoTimer: number = 0;

  public get info(): InputDeviceInfo {
    return {
      id: 'autopilot_ai',
      name: 'Autopilot AI Flight Computer',
      type: 'AUTOPILOT_AI',
      connected: this.active
    };
  }

  public setActive(active: boolean): void {
    this.active = active;
    this.autoTimer = 0;
  }

  public poll(): ControlCommand {
    if (!this.active) {
      return {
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
        toggleTelemetry: false
      };
    }

    this.autoTimer += 0.016;

    return {
      rotationPitch: 0,
      rotationYaw: 0,
      rotationRoll: 0,
      cameraAzimuth: 0,
      cameraElevation: 0,
      throttleUp: this.autoTimer < 5 ? 1.0 : 0,
      throttleDown: 0,
      prevSystem: false,
      nextSystem: false,
      finPitch: 0,
      finYaw: 0,
      stageSeparate: this.autoTimer > 6 && this.autoTimer < 6.1,
      payloadEject: this.autoTimer > 8 && this.autoTimer < 8.1,
      resetPosition: false,
      autoSequence: true,
      startMenu: false,
      toggleTelemetry: false
    };
  }
}
