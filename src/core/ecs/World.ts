import { Entity } from './Entity';
import { System } from './System';

/**
 * ECS World orchestrator maintaining entities, systems, and update passes.
 */
export class World {
  private entities: Map<string, Entity> = new Map();
  private systems: System[] = [];

  public createEntity(id: string): Entity {
    const entity = new Entity(id);
    this.entities.set(id, entity);
    return entity;
  }

  public addEntity(entity: Entity): void {
    this.entities.set(entity.id, entity);
  }

  public getEntity(id: string): Entity | undefined {
    return this.entities.get(id);
  }

  public removeEntity(id: string): boolean {
    return this.entities.delete(id);
  }

  public registerSystem(system: System): void {
    this.systems.push(system);
  }

  public update(dt: number): void {
    const entityList = Array.from(this.entities.values());

    for (const system of this.systems) {
      // Filter entities possessing all required components
      const matchingEntities = entityList.filter(entity =>
        system.requiredComponents.every(compType => entity.hasComponent(compType))
      );

      system.update(dt, matchingEntities);
    }
  }

  public clear(): void {
    this.entities.clear();
    this.systems = [];
  }
}
