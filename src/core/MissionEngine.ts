import { EventBus } from './EventBus';
import { SimulationState } from './SimulationState';

export interface Objective {
  id: string;
  description: string;
  completed: boolean;
  checkCondition: (state: SimulationState) => boolean;
}

export class MissionEngine {
  private static instance: MissionEngine;
  private objectives: Objective[] = [];
  private currentMissionName: string = 'Operational Verification Mission';
  private eventBus: EventBus;

  private constructor() {
    this.eventBus = EventBus.getInstance();
    this.setupDefaultObjectives();
  }

  public static getInstance(): MissionEngine {
    if (!MissionEngine.instance) {
      MissionEngine.instance = new MissionEngine();
    }
    return MissionEngine.instance;
  }

  private setupDefaultObjectives(): void {
    this.objectives = [
      {
        id: 'obj_engine_fire',
        description: 'Spool engine up to 100% throttle',
        completed: false,
        checkCondition: (sim) => sim.getState().throttlePercent >= 99
      },
      {
        id: 'obj_gimbal_test',
        description: 'Deflect Gimbal vector to ±10°',
        completed: false,
        checkCondition: (sim) => Math.abs(sim.getState().gimbalPitchDeg) >= 10 || Math.abs(sim.getState().gimbalYawDeg) >= 10
      },
      {
        id: 'obj_stage_sep',
        description: 'Perform Stage 1 pneumatic separation',
        completed: false,
        checkCondition: (sim) => sim.getState().stageSeparated
      },
      {
        id: 'obj_fairing_payload',
        description: 'Jettison Fairing and deploy Payload',
        completed: false,
        checkCondition: (sim) => sim.getState().fairingJettisoned && sim.getState().payloadReleased
      },
      {
        id: 'obj_legs_deploy',
        description: 'Deploy & Lock Hydraulic Landing Legs',
        completed: false,
        checkCondition: (sim) => sim.getState().landingLegsLocked
      }
    ];
  }

  public update(simState: SimulationState): void {
    for (const obj of this.objectives) {
      if (!obj.completed && obj.checkCondition(simState)) {
        obj.completed = true;
        this.eventBus.emit('MISSION_OBJECTIVE_COMPLETED', obj);
      }
    }
  }

  public getObjectives(): ReadonlyArray<Objective> {
    return this.objectives;
  }

  public getMissionName(): string {
    return this.currentMissionName;
  }

  public reset(): void {
    this.setupDefaultObjectives();
  }
}
