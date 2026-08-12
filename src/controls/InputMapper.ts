import { ControlInputState } from '../utilities/Types';
import { GamepadManager } from './GamepadManager';
import { KeyboardManager } from './KeyboardManager';

export class InputMapper {
  private gamepadManager: GamepadManager;
  private keyboardManager: KeyboardManager;

  constructor() {
    this.gamepadManager = new GamepadManager();
    this.keyboardManager = new KeyboardManager();
  }

  public getInputState(): ControlInputState {
    const gpState = this.gamepadManager.poll();
    const kbState = this.keyboardManager.poll();

    const isConnected = !!(gpState && gpState.gamepadConnected);

    const rotPitch = (isConnected && gpState?.rotationPitch !== undefined && gpState.rotationPitch !== 0)
      ? gpState.rotationPitch
      : (kbState.rotationPitch ?? 0);

    const rotYaw = (isConnected && gpState?.rotationYaw !== undefined && gpState.rotationYaw !== 0)
      ? gpState.rotationYaw
      : (kbState.rotationYaw ?? 0);

    return {
      rotationPitch: rotPitch,
      rotationYaw: rotYaw,
      rotationRoll: kbState.rotationRoll ?? 0,

      cameraAzimuth: isConnected ? (gpState?.cameraAzimuth ?? 0) : (kbState.cameraAzimuth ?? 0),
      cameraElevation: isConnected ? (gpState?.cameraElevation ?? 0) : (kbState.cameraElevation ?? 0),

      throttleUp: Math.max(gpState?.throttleUp ?? 0, kbState.throttleUp ?? 0),
      throttleDown: Math.max(gpState?.throttleDown ?? 0, kbState.throttleDown ?? 0),

      prevSystem: !!(gpState?.prevSystem || kbState.prevSystem),
      nextSystem: !!(gpState?.nextSystem || kbState.nextSystem),

      finPitch: gpState?.finPitch ?? kbState.finPitch ?? 0,
      finYaw: gpState?.finYaw ?? kbState.finYaw ?? 0,

      stageSeparate: !!(gpState?.stageSeparate || kbState.stageSeparate),
      payloadEject: !!(gpState?.payloadEject || kbState.payloadEject),
      resetPosition: !!(gpState?.resetPosition || kbState.resetPosition),
      autoSequence: !!(gpState?.autoSequence || kbState.autoSequence),

      startMenu: !!(gpState?.startMenu || kbState.startMenu),
      toggleTelemetry: !!(gpState?.toggleTelemetry || kbState.toggleTelemetry),

      gamepadConnected: isConnected,
      gamepadId: isConnected ? (gpState?.gamepadId ?? 'Xbox 360 Controller') : 'Keyboard/Mouse Fallback'
    };
  }
}
