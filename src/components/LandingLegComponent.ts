import { Component } from '../core/ecs/Component';

export class LandingLegComponent extends Component {
  public static readonly TYPE = 'LandingLegComponent';

  public deployedPercent: number = 0;
  public isDeploying: boolean = false;
  public isLocked: boolean = false;

  constructor() {
    super(LandingLegComponent.TYPE);
  }
}
