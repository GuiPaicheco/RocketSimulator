import { BaseSystem } from './BaseSystem';
import { SystemId, ControlInputState, RocketStageState } from '../../utilities/Types';
import { RocketState } from '../../core/RocketState';

export class SeparationSystem extends BaseSystem {
  private stage1Separated: boolean = false;
  private fairingJettisoned: boolean = false;
  private payloadReleased: boolean = false;

  constructor() {
    super(SystemId.SEPARATION, 'Stage & Payload Separation System');
  }

  public update(_dt: number, stateManager: RocketState, input: ControlInputState): void {
    if (!this.active) return;

    // Button A triggers Stage 1 separation
    if (input.stageSeparate && !this.stage1Separated) {
      this.triggerStageSeparation(stateManager);
    }

    // Button B triggers Fairing jettison & Payload release
    if (input.payloadEject && (!this.fairingJettisoned || !this.payloadReleased)) {
      this.triggerFairingAndPayloadEject(stateManager);
    }
  }

  public triggerStageSeparation(stateManager: RocketState): void {
    if (this.stage1Separated) return;
    
    this.stage1Separated = true;
    stateManager.updateState({
      stageSeparated: true,
      stageState: RocketStageState.STAGE_02_ACTIVE,
      dryMassKg: 5000 // Stage 2 dry mass only
    });

    this.eventBus.emit('STAGE_SEPARATED', { stage: 1 });
    this.eventBus.emit('AUDIO_PLAY_SOUND', { type: 'EXPLOSIVE_BOLT' });
    this.statusMessage = 'STAGE 1 SEPARATED';
  }

  public triggerFairingAndPayloadEject(stateManager: RocketState): void {
    if (!this.fairingJettisoned) {
      this.fairingJettisoned = true;
      stateManager.updateState({ fairingJettisoned: true });
      this.eventBus.emit('FAIRING_JETTISONED');
      this.eventBus.emit('AUDIO_PLAY_SOUND', { type: 'PNEUMATIC_RELEASE' });
      this.statusMessage = 'FAIRING JETTISONED';
      return;
    }

    if (!this.payloadReleased) {
      this.payloadReleased = true;
      stateManager.updateState({ 
        payloadReleased: true,
        stageState: RocketStageState.PAYLOAD_RELEASED
      });
      this.eventBus.emit('PAYLOAD_RELEASED');
      this.eventBus.emit('AUDIO_PLAY_SOUND', { type: 'PAYLOAD_DEPLOY' });
      this.statusMessage = 'PAYLOAD DEPLOYED';
    }
  }

  public reset(): void {
    this.stage1Separated = false;
    this.fairingJettisoned = false;
    this.payloadReleased = false;
    this.statusMessage = 'READY FOR SEPARATION';
  }

  protected getDetails(): Record<string, string | number | boolean> {
    return {
      'Stage 1 Pusher Bolts': this.stage1Separated ? 'FIRED' : 'ARMED',
      'Payload Fairing': this.fairingJettisoned ? 'JETTISONED' : 'LOCKED',
      'Payload Clamp Band': this.payloadReleased ? 'RELEASED' : 'SECURED'
    };
  }
}
