import { IInputDevice, InputDeviceInfo, ControlCommand } from './IInputDevice';

/**
 * High-performance Keyboard & Mouse Driver with edge-trigger detection,
 * mouse drag camera orbit, and full aerospace key mappings.
 */
export class KeyboardInputDevice implements IInputDevice {
  private keysPressed: Set<string> = new Set();
  private edgeKeys: Set<string> = new Set();

  // Mouse camera tracking
  private mouseDragging: boolean = false;
  private mouseDeltaX: number = 0;
  private mouseDeltaY: number = 0;
  private lastMouseX: number = 0;
  private lastMouseY: number = 0;

  constructor() {
    window.addEventListener('keydown', (e) => {
      // Prevent scrolling on Space, Arrow keys, etc.
      if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Tab'].includes(e.code)) {
        e.preventDefault();
      }

      if (!this.keysPressed.has(e.code)) {
        this.edgeKeys.add(e.code);
      }
      this.keysPressed.add(e.code);
    });

    window.addEventListener('keyup', (e) => {
      this.keysPressed.delete(e.code);
    });

    // Mouse drag listeners for camera control
    window.addEventListener('mousedown', (e) => {
      // Only drag if left click on canvas area
      if (e.button === 0 && (e.target as HTMLElement).tagName === 'CANVAS') {
        this.mouseDragging = true;
        this.lastMouseX = e.clientX;
        this.lastMouseY = e.clientY;
      }
    });

    window.addEventListener('mousemove', (e) => {
      if (this.mouseDragging) {
        this.mouseDeltaX += (e.clientX - this.lastMouseX) * 0.05;
        this.mouseDeltaY += (e.clientY - this.lastMouseY) * 0.05;
        this.lastMouseX = e.clientX;
        this.lastMouseY = e.clientY;
      }
    });

    window.addEventListener('mouseup', () => {
      this.mouseDragging = false;
    });
  }

  public get info(): InputDeviceInfo {
    return {
      id: 'keyboard_mouse',
      name: 'Keyboard & Mouse Driver',
      type: 'KEYBOARD',
      connected: true
    };
  }

  public poll(): ControlCommand {
    const isDown = (code: string) => this.keysPressed.has(code);
    
    // Single-frame edge triggers (returns true only once per key press)
    const isEdge = (code: string) => {
      const edge = this.edgeKeys.has(code);
      this.edgeKeys.delete(code);
      return edge;
    };

    // 1. Pitch & Yaw & Roll
    let pitch = 0;
    let yaw = 0;
    let roll = 0;

    if (isDown('KeyW') || isDown('ArrowUp')) pitch += 1.0;
    if (isDown('KeyS') || isDown('ArrowDown')) pitch -= 1.0;
    if (isDown('KeyA') || isDown('ArrowLeft')) yaw -= 1.0;
    if (isDown('KeyD') || isDown('ArrowRight')) yaw += 1.0;
    if (isDown('KeyQ')) roll -= 1.0;
    if (isDown('KeyE')) roll += 1.0;

    // 2. Camera Controls (Mouse drag + I/K/J/L keys)
    let camAzimuth = this.mouseDeltaX;
    let camElevation = this.mouseDeltaY;
    this.mouseDeltaX = 0;
    this.mouseDeltaY = 0;

    if (isDown('KeyL')) camAzimuth += 0.8;
    if (isDown('KeyJ')) camAzimuth -= 0.8;
    if (isDown('KeyI')) camElevation -= 0.8;
    if (isDown('KeyK')) camElevation += 0.8;

    // 3. Throttle Up / Down
    const throttleUp = (
      isDown('ShiftLeft') || isDown('ShiftRight') || 
      isDown('KeyR') || isDown('Equal') || isDown('NumpadAdd')
    ) ? 1.0 : 0.0;

    const throttleDown = (
      isDown('ControlLeft') || isDown('ControlRight') || 
      isDown('KeyF') || isDown('Minus') || isDown('NumpadSubtract')
    ) ? 1.0 : 0.0;

    // 4. Gimbal Surface Trim
    let finPitch = 0;
    let finYaw = 0;
    if (isDown('Numpad8') || isDown('KeyT')) finPitch += 1.0;
    if (isDown('Numpad2') || isDown('KeyG')) finPitch -= 1.0;
    if (isDown('Numpad4') || isDown('KeyH')) finYaw -= 1.0;
    if (isDown('Numpad6')) finYaw += 1.0;

    // 5. System Cycling (Edge Triggered)
    const prevSys = isEdge('BracketLeft') || isEdge('PageUp');
    const nextSys = isEdge('BracketRight') || isEdge('PageDown');

    // 6. Action Triggers (Edge Triggered)
    const sep = isEdge('Space');
    const eject = isEdge('KeyB');
    const reset = isEdge('KeyX');
    const auto = isEdge('KeyY');

    const start = isEdge('Escape');
    const telemetry = isEdge('Tab');

    return {
      rotationPitch: pitch,
      rotationYaw: yaw,
      rotationRoll: roll,
      cameraAzimuth: camAzimuth,
      cameraElevation: camElevation,

      throttleUp,
      throttleDown,

      prevSystem: prevSys,
      nextSystem: nextSys,

      finPitch,
      finYaw,

      stageSeparate: sep,
      payloadEject: eject,
      resetPosition: reset,
      autoSequence: auto,

      startMenu: start,
      toggleTelemetry: telemetry
    };
  }
}
