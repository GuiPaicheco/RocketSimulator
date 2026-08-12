import { World } from '../core/ecs/World';

export interface VehicleMetadata {
  id: string;
  name: string;
  manufacturer: string;
  stages: number;
}

export interface IVehiclePlugin {
  readonly metadata: VehicleMetadata;
  
  initialize(world: World): void;
  destroy(world: World): void;
}
