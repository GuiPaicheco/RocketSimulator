import { Component } from '../core/ecs/Component';

export class EngineComponent extends Component {
  public static readonly TYPE = 'EngineComponent';

  public currentThrottle: number = 0; // 0.0 - 1.0
  public targetThrottle: number = 0;
  public maxSeaLevelThrustKN: number = 7607;
  public maxVacuumThrustKN: number = 8227;
  public ispSec: number = 311;
  public combustionChamberTempK: number = 298;

  constructor() {
    super(EngineComponent.TYPE);
  }
}
