import { ControlInputState } from '../utilities/Types';

export class KeyboardManager {
  private keysPressed: Set<string> = new Set();
  private edgeKeys: Set<string> = new Set();

  constructor() {
    window.addEventListener('keydown', (e) => {
      if (!this.keysPressed.has(e.code)) {
        this.edgeKeys.add(e.code);
      }
      this.keysPressed.add(e.code);
    });

    window.addEventListener('keyup', (e) => {
      this.keysPressed.delete(e.code);
    });
  }

  public poll(): Partial<ControlInputState> {
    const isDown = (code: string) => this.keysPressed.has(code);
    const isEdge = (code: string) => {
      const edge = this.edgeKeys.has(code);
      this.edgeKeys.delete(code);
      return edge;
    };

    let rotPitch = 0;
    let rotYaw = 0;
    let rotRoll = 0;

    if (isDown('KeyW') || isDown('ArrowUp')) rotPitch += 1;
    if (isDown('KeyS') || isDown('ArrowDown')) rotPitch -= 1;
    if (isDown('KeyA') || isDown('ArrowLeft')) rotYaw -= 1;
    if (isDown('KeyD') || isDown('ArrowRight')) rotYaw += 1;
    if (isDown('KeyQ')) rotRoll -= 1;
    if (isDown('KeyE')) rotRoll += 1;

    let throttleUp = isDown('ShiftLeft') || isDown('KeyR') ? 1.0 : 0;
    let throttleDown = isDown('ControlLeft') || isDown('KeyF') ? 1.0 : 0;

    let finPitch = 0;
    let finYaw = 0;
    if (isDown('Numpad8')) finPitch += 1;
    if (isDown('Numpad2')) finPitch -= 1;
    if (isDown('Numpad4')) finYaw -= 1;
    if (isDown('Numpad6')) finYaw += 1;

    return {
      rotationPitch: rotPitch,
      rotationYaw: rotYaw,
      rotationRoll: rotRoll,
      throttleUp,
      throttleDown,

      prevSystem: isEdge('BracketLeft') || isEdge('PageUp'),
      nextSystem: isEdge('BracketRight') || isEdge('PageDown'),

      finPitch,
      finYaw,

      stageSeparate: isEdge('Space'),
      payloadEject: isEdge('KeyB'),
      resetPosition: isEdge('KeyX'),
      autoSequence: isEdge('KeyY'),

      startMenu: isEdge('Escape'),
      toggleTelemetry: isEdge('Tab'),

      gamepadConnected: false,
      gamepadId: 'Keyboard/Mouse Fallback'
    };
  }
}
