import { Component } from '../core/ecs/Component';
import { ControlCommand } from '../controls/IInputDevice';

export class ControlComponent extends Component {
  public static readonly TYPE = 'ControlComponent';

  public lastCommand: ControlCommand = {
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

  constructor() {
    super(ControlComponent.TYPE);
  }
}
