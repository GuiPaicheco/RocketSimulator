import { Component } from './Component';

/**
 * Entity container holding a unique ID and a map of components.
 */
export class Entity {
  public readonly id: string;
  private components: Map<string, Component> = new Map();

  constructor(id: string) {
    this.id = id;
  }

  public addComponent<T extends Component>(component: T): this {
    this.components.set(component.type, component);
    return this;
  }

  public getComponent<T extends Component>(type: string): T | undefined {
    return this.components.get(type) as T | undefined;
  }

  public hasComponent(type: string): boolean {
    return this.components.has(type);
  }

  public removeComponent(type: string): boolean {
    return this.components.delete(type);
  }

  public getAllComponents(): Component[] {
    return Array.from(this.components.values());
  }
}
