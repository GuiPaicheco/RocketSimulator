import { BaseSystem } from '../simulation/subsystems/BaseSystem';
import { FuelSystem } from '../simulation/subsystems/FuelSystem';
import { ElectricalSystem } from '../simulation/subsystems/ElectricalSystem';
import { EngineSystem } from '../simulation/subsystems/EngineSystem';
import { GimbalSystem } from '../simulation/subsystems/GimbalSystem';
import { RCSSystem } from '../simulation/subsystems/RCSSystem';
import { SeparationSystem } from '../simulation/subsystems/SeparationSystem';
import { LandingLegSystem } from '../simulation/subsystems/LandingLegSystem';
import { PneumaticSystem } from '../simulation/subsystems/PneumaticSystem';
import { SystemId, ControlInputState, SubsystemStatus } from '../utilities/Types';
import { RocketState } from './RocketState';
import { EventBus } from './EventBus';

export class SystemManager {
  private systems: Map<SystemId, BaseSystem> = new Map();
  private systemOrder: SystemId[] = [
    SystemId.ENGINE,
    SystemId.GIMBAL,
    SystemId.FUEL,
    SystemId.RCS,
    SystemId.SEPARATION,
    SystemId.LANDING_LEGS,
    SystemId.ELECTRICAL,
    SystemId.PNEUMATIC
  ];
  private activeFocusIndex: number = 0;
  private eventBus: EventBus;

  constructor() {
    this.eventBus = EventBus.getInstance();

    // Register all 8 subsystems
    this.registerSystem(new EngineSystem());
    this.registerSystem(new GimbalSystem());
    this.registerSystem(new FuelSystem());
    this.registerSystem(new RCSSystem());
    this.registerSystem(new SeparationSystem());
    this.registerSystem(new LandingLegSystem());
    this.registerSystem(new ElectricalSystem());
    this.registerSystem(new PneumaticSystem());
  }

  private registerSystem(system: BaseSystem): void {
    this.systems.set(system.id, system);
  }

  public update(dt: number, stateManager: RocketState, input: ControlInputState): void {
    // Handle subsystem cycling (LB / RB)
    if (input.prevSystem) {
      this.cycleFocus(-1, stateManager);
    } else if (input.nextSystem) {
      this.cycleFocus(1, stateManager);
    }

    // Update all registered systems
    this.systems.forEach(system => {
      system.update(dt, stateManager, input);
    });

    // Special trigger actions (e.g. landing legs toggle via focused action)
    const focusedSystemId = this.systemOrder[this.activeFocusIndex];
    if (focusedSystemId === SystemId.LANDING_LEGS && input.stageSeparate) {
      const legsSystem = this.systems.get(SystemId.LANDING_LEGS) as LandingLegSystem;
      legsSystem?.toggleDeploy(stateManager);
    }
  }

  public cycleFocus(direction: number, stateManager: RocketState): void {
    this.activeFocusIndex = (this.activeFocusIndex + direction + this.systemOrder.length) % this.systemOrder.length;
    const newFocus = this.systemOrder[this.activeFocusIndex];
    stateManager.updateState({ activeSystemFocus: newFocus });
    this.eventBus.emit('SYSTEM_FOCUS_CHANGED', newFocus);
    this.eventBus.emit('AUDIO_PLAY_SOUND', { type: 'UI_CLICK' });
  }

  public getSystem(id: SystemId): BaseSystem | undefined {
    return this.systems.get(id);
  }

  public getAllStatuses(): SubsystemStatus[] {
    return Array.from(this.systems.values()).map(sys => sys.getStatus());
  }

  public resetAll(): void {
    this.systems.forEach(sys => sys.reset());
    this.activeFocusIndex = 0;
  }
}
