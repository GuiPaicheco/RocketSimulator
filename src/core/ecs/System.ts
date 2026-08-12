import { Entity } from './Entity';

/**
 * Base Abstract System for ECS Architecture.
 * Systems hold ALL logic and iterate over entities with required component types.
 */
export abstract class System {
  public abstract readonly requiredComponents: string[];

  public abstract update(dt: number, entities: Entity[]): void;
}
