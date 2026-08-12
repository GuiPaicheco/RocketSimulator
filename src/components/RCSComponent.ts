import { Component } from '../core/ecs/Component';

export class RCSComponent extends Component {
  public static readonly TYPE = 'RCSComponent';

  public pressureBar: number = 240;
  public firingThrusters: string[] = [];

  constructor() {
    super(RCSComponent.TYPE);
  }
}
