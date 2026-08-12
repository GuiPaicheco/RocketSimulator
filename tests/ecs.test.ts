import { describe, it, expect } from 'vitest';
import { World } from '../src/core/ecs/World';
import { EngineComponent } from '../src/components/EngineComponent';
import { FuelComponent } from '../src/components/FuelComponent';
import { EngineSystem } from '../src/systems/EngineSystem';

describe('ECS Core Unit Tests', () => {
  it('should attach components to entities and execute system iteration', () => {
    const world = new World();
    const entity = world.createEntity('test_vehicle');

    const engine = new EngineComponent();
    const fuel = new FuelComponent();

    entity.addComponent(engine).addComponent(fuel);

    expect(entity.hasComponent(EngineComponent.TYPE)).toBe(true);
    expect(entity.getComponent<EngineComponent>(EngineComponent.TYPE)?.maxSeaLevelThrustKN).toBe(7607);

    const system = new EngineSystem();
    world.registerSystem(system);

    expect(() => world.update(0.016)).not.toThrow();
  });
});
