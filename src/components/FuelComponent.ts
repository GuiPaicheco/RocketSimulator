import { Component } from '../core/ecs/Component';

export class FuelComponent extends Component {
  public static readonly TYPE = 'FuelComponent';

  public fuelMassKg: number = 411000;
  public maxFuelMassKg: number = 411000;
  public fuelTankRP1Percent: number = 100.0;
  public oxTankLOXPercent: number = 100.0;
  public fuelValveOpen: boolean = true;
  public oxValveOpen: boolean = true;

  constructor() {
    super(FuelComponent.TYPE);
  }
}
