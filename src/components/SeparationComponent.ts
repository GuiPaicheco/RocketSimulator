import { Component } from '../core/ecs/Component';

export class SeparationComponent extends Component {
  public static readonly TYPE = 'SeparationComponent';

  public stageSeparated: boolean = false;
  public fairingJettisoned: boolean = false;
  public payloadReleased: boolean = false;

  constructor() {
    super(SeparationComponent.TYPE);
  }
}
