import { Component } from '../core/ecs/Component';

export class MassComponent extends Component {
  public static readonly TYPE = 'MassComponent';

  public dryMassKg: number = 25200;
  public totalMassKg: number = 436200;

  constructor() {
    super(MassComponent.TYPE);
  }
}
