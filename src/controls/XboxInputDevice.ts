import { IInputDevice, InputDeviceInfo, ControlCommand } from './IInputDevice';
import { MathUtils } from '../utilities/MathUtils';

export class XboxInputDevice implements IInputDevice {
  public get info(): InputDeviceInfo {
    const gamepads = navigator.getGamepads ? navigator.getGamepads() : [];
    const gp = gamepads.find(g => g && g.connected);
    return {
      id: gp ? gp.id : 'xbox_360_gamepad',
      name: gp ? gp.id : 'Xbox 360 Controller',
      type: 'GAMEPAD',
      connected: !!gp
    };
  }

  public poll(): ControlCommand {
    const gamepads = navigator.getGamepads ? navigator.getGamepads() : [];
    const gp = gamepads.find(g => g && g.connected);

    const emptyCmd: ControlCommand = {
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

    if (!gp) return emptyCmd;

    const dead = (val: number) => MathUtils.deadzone(val, 0.15);
    const isBtn = (idx: number) => {
      const b = gp.buttons[idx];
      return typeof b === 'object' ? b.pressed : b === 1.0;
    };
    const getTrig = (idx: number) => {
      const b = gp.buttons[idx];
      return typeof b === 'object' ? b.value : (b ? 1.0 : 0.0);
    };

    return {
      rotationYaw: dead(gp.axes[0]),
      rotationPitch: -dead(gp.axes[1]),
      rotationRoll: 0,
      cameraAzimuth: dead(gp.axes[2]),
      cameraElevation: dead(gp.axes[3]),

      throttleDown: getTrig(6),
      throttleUp: getTrig(7),

      prevSystem: isBtn(4),
      nextSystem: isBtn(5),

      finPitch: (isBtn(12) ? 1 : 0) - (isBtn(13) ? 1 : 0),
      finYaw: (isBtn(15) ? 1 : 0) - (isBtn(14) ? 1 : 0),

      stageSeparate: isBtn(0),
      payloadEject: isBtn(1),
      resetPosition: isBtn(2),
      autoSequence: isBtn(3),

      toggleTelemetry: isBtn(8),
      startMenu: isBtn(9)
    };
  }
}
