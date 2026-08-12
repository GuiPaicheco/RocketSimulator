import { Component } from '../core/ecs/Component';

export class GimbalComponent extends Component {
  public static readonly TYPE = 'GimbalComponent';

  public pitchDeg: number = 0;
  public yawDeg: number = 0;
  public targetPitchDeg: number = 0;
  public targetYawDeg: number = 0;
  public maxAngleDeg: number = 15.0;

  constructor() {
    super(GimbalComponent.TYPE);
  }
}
