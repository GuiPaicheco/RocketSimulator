export interface ControlCommand {
  // Analog axes (-1.0 to 1.0)
  rotationPitch: number;
  rotationYaw: number;
  rotationRoll: number;
  cameraAzimuth: number;
  cameraElevation: number;

  // Triggers (0.0 to 1.0)
  throttleUp: number;
  throttleDown: number;

  // Buttons
  prevSystem: boolean;
  nextSystem: boolean;
  finPitch: number;
  finYaw: number;
  stageSeparate: boolean;
  payloadEject: boolean;
  resetPosition: boolean;
  autoSequence: boolean;
  startMenu: boolean;
  toggleTelemetry: boolean;
}

export interface InputDeviceInfo {
  id: string;
  name: string;
  type: 'GAMEPAD' | 'KEYBOARD' | 'SERIAL_HARDWARE' | 'AUTOPILOT_AI';
  connected: boolean;
}

/**
 * Unified Controller Interface: Xbox, PlayStation, Keyboard, Serial/Arduino/ESP32, and Autopilot AI
 * all produce identical ControlCommand packets (Unified Controller Rule).
 */
export interface IInputDevice {
  readonly info: InputDeviceInfo;
  
  poll(): ControlCommand;
}
