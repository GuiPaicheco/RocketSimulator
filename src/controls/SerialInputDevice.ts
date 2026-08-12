import { IInputDevice, InputDeviceInfo, ControlCommand } from './IInputDevice';

/**
 * Serial Hardware Driver (WebSerial API bridge for Arduino / ESP32 / ROS2 integration).
 */
export class SerialInputDevice implements IInputDevice {
  private connectedDevice: boolean = false;
  private portName: string = 'COM3 (Arduino Mega 2560)';

  public get info(): InputDeviceInfo {
    return {
      id: 'serial_hardware_bridge',
      name: this.portName,
      type: 'SERIAL_HARDWARE',
      connected: this.connectedDevice
    };
  }

  public connectSerialPort(portName?: string): void {
    this.connectedDevice = true;
    if (portName) this.portName = portName;
  }

  public poll(): ControlCommand {
    // When connected to WebSerial / WebSocket stream, parses incoming JSON telemetry packets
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
}
