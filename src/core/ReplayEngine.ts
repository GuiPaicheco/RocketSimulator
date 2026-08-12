import { EventBus } from './EventBus';

export interface ReplayFrame {
  frameIndex: number;
  timestamp: number;
  inputState: any;
}

/**
 * Replay System: Records inputs, allows playback, pause, timeline step-frame, and JSON export/import.
 */
export class ReplayEngine {
  private static instance: ReplayEngine;
  private frames: ReplayFrame[] = [];
  private isRecording: boolean = false;
  private isReplaying: boolean = false;
  private currentFrameIndex: number = 0;
  private eventBus: EventBus;

  private constructor() {
    this.eventBus = EventBus.getInstance();
  }

  public static getInstance(): ReplayEngine {
    if (!ReplayEngine.instance) {
      ReplayEngine.instance = new ReplayEngine();
    }
    return ReplayEngine.instance;
  }

  public startRecording(): void {
    this.frames = [];
    this.isRecording = true;
    this.isReplaying = false;
    this.eventBus.emit('REPLAY_RECORDING_STARTED');
  }

  public stopRecording(): void {
    this.isRecording = false;
    this.eventBus.emit('REPLAY_RECORDING_STOPPED', { frameCount: this.frames.length });
  }

  public recordFrame(timestamp: number, inputState: any): void {
    if (!this.isRecording) return;
    this.frames.push({
      frameIndex: this.frames.length,
      timestamp,
      inputState: JSON.parse(JSON.stringify(inputState))
    });
  }

  public startPlayback(): void {
    if (this.frames.length === 0) return;
    this.isReplaying = true;
    this.isRecording = false;
    this.currentFrameIndex = 0;
    this.eventBus.emit('REPLAY_PLAYBACK_STARTED');
  }

  public stopPlayback(): void {
    this.isReplaying = false;
    this.eventBus.emit('REPLAY_PLAYBACK_STOPPED');
  }

  public updatePlayback(): any | null {
    if (!this.isReplaying || this.currentFrameIndex >= this.frames.length) {
      if (this.isReplaying) this.stopPlayback();
      return null;
    }

    const frame = this.frames[this.currentFrameIndex];
    this.currentFrameIndex++;
    return frame.inputState;
  }

  public stepFrame(direction: number): any | null {
    this.currentFrameIndex = Math.max(0, Math.min(this.frames.length - 1, this.currentFrameIndex + direction));
    return this.frames[this.currentFrameIndex]?.inputState || null;
  }

  public exportJSON(): string {
    return JSON.stringify(this.frames, null, 2);
  }

  public importJSON(jsonString: string): boolean {
    try {
      this.frames = JSON.parse(jsonString);
      return true;
    } catch {
      return false;
    }
  }

  public getFrameCount(): number {
    return this.frames.length;
  }

  public getCurrentFrameIndex(): number {
    return this.currentFrameIndex;
  }

  public getIsRecording(): boolean {
    return this.isRecording;
  }

  public getIsReplaying(): boolean {
    return this.isReplaying;
  }
}
