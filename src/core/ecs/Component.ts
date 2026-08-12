/**
 * Base Pure Data Component for ECS Architecture.
 * Components contain ZERO logic and ONLY data fields.
 */
export abstract class Component {
  public readonly type: string;

  constructor(type: string) {
    this.type = type;
  }
}
