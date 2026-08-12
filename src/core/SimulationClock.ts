import { EventBus } from './EventBus';

/**
 * Deterministic Simulation Clock and Ticker.
 * Handles mission elapsed time (MET), pause, and simulation speed scaling.
 */
export class SimulationClock {
  private lastTime: number = 0;
  private isPaused: boolean = false;
  private timeScale: number = 1.0;
  private missionTime: number = 0;
  private animFrameId: number | null = null;
  private eventBus: EventBus;

  constructor() {
    this.eventBus = EventBus.getInstance();
  }

  public start(onTick: (dt: number, totalTime: number) => void): void {
    this.lastTime = performance.now();

    const loop = (currentTime: number) => {
      const deltaMs = currentTime - this.lastTime;
      this.lastTime = currentTime;

      if (!this.isPaused) {
        const dt = (deltaMs / 1000) * this.timeScale;
        // Cap dt to prevent physics explosion on lag spikes (max 0.1s)
        const cappedDt = Math.min(dt, 0.1);
        
        this.missionTime += cappedDt;
        onTick(cappedDt, this.missionTime);
      }

      this.animFrameId = requestAnimationFrame(loop);
    };

    this.animFrameId = requestAnimationFrame(loop);
  }

  public stop(): void {
    if (this.animFrameId !== null) {
      cancelAnimationFrame(this.animFrameId);
      this.animFrameId = null;
    }
  }

  public togglePause(): boolean {
    this.isPaused = !this.isPaused;
    this.eventBus.emit('CLOCK_PAUSE_TOGGLED', this.isPaused);
    return this.isPaused;
  }

  public reset(): void {
    this.missionTime = 0;
    this.eventBus.emit('CLOCK_RESET', 0);
  }

  public setTimeScale(scale: number): void {
    this.timeScale = Math.max(0.1, Math.min(10, scale));
  }

  public getMissionTime(): number {
    return this.missionTime;
  }

  public getIsPaused(): boolean {
    return this.isPaused;
  }
}
