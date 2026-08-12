import { RocketState } from '../core/RocketState';
import { SystemManager } from '../core/SystemManager';
import { RocketTelemetryData, SubsystemStatus } from '../utilities/Types';

export class TelemetryProvider {
  private stateManager: RocketState;
  private systemManager: SystemManager;

  constructor(stateManager: RocketState, systemManager: SystemManager) {
    this.stateManager = stateManager;
    this.systemManager = systemManager;
  }

  public getTelemetry(): RocketTelemetryData {
    return this.stateManager.getState();
  }

  public getSubsystemsStatus(): SubsystemStatus[] {
    return this.systemManager.getAllStatuses();
  }
}
