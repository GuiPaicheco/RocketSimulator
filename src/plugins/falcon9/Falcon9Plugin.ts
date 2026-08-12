import { IVehiclePlugin, VehicleMetadata } from '../IVehiclePlugin';
import { World } from '../../core/ecs/World';
import { EngineComponent } from '../../components/EngineComponent';
import { FuelComponent } from '../../components/FuelComponent';
import { GimbalComponent } from '../../components/GimbalComponent';
import { RCSComponent } from '../../components/RCSComponent';
import { SeparationComponent } from '../../components/SeparationComponent';
import { LandingLegComponent } from '../../components/LandingLegComponent';
import { MassComponent } from '../../components/MassComponent';
import { ControlComponent } from '../../components/ControlComponent';
import { ConfigurationManager } from '../../core/ConfigurationManager';

export class Falcon9Plugin implements IVehiclePlugin {
  public readonly metadata: VehicleMetadata = {
    id: 'falcon9',
    name: 'Falcon 9 Block 5',
    manufacturer: 'SpaceX',
    stages: 2
  };

  public initialize(world: World): void {
    const config = ConfigurationManager.getInstance().getVehicleConfig('falcon9');

    const rocketEntity = world.createEntity('vehicle_falcon9');

    const engine = new EngineComponent();
    engine.maxSeaLevelThrustKN = config.stage1.maxSeaLevelThrustKN;
    engine.maxVacuumThrustKN = config.stage1.maxVacuumThrustKN;
    engine.ispSec = config.stage1.ispVacuum;

    const fuel = new FuelComponent();
    fuel.fuelMassKg = config.stage1.fuelMassKg;
    fuel.maxFuelMassKg = config.stage1.fuelMassKg;

    const gimbal = new GimbalComponent();
    gimbal.maxAngleDeg = config.stage1.gimbalMaxAngleDeg;

    const mass = new MassComponent();
    mass.dryMassKg = config.stage1.dryMassKg;
    mass.totalMassKg = mass.dryMassKg + fuel.fuelMassKg;

    rocketEntity
      .addComponent(engine)
      .addComponent(fuel)
      .addComponent(gimbal)
      .addComponent(new RCSComponent())
      .addComponent(new SeparationComponent())
      .addComponent(new LandingLegComponent())
      .addComponent(mass)
      .addComponent(new ControlComponent());
  }

  public destroy(world: World): void {
    world.removeEntity('vehicle_falcon9');
  }
}
