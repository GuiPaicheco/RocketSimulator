import { ReplayEngine } from '../core/ReplayEngine';

export class ReplayHUD {
  private container: HTMLElement;
  private replayEngine: ReplayEngine;

  constructor(container: HTMLElement) {
    this.container = container;
    this.replayEngine = ReplayEngine.getInstance();
    this.render();
  }

  private render(): void {
    this.container.innerHTML = `
      <div class="hud-card replay-card">
        <div class="hud-header">
          <span class="hud-title">📼 REPLAY & TIMELINE ENGINE</span>
          <span id="replay-status" class="status-badge disconnected">IDLE</span>
        </div>

        <div class="replay-controls">
          <button id="btn-rec" class="replay-btn">⏺ REC</button>
          <button id="btn-play" class="replay-btn">▶ PLAY</button>
          <button id="btn-pause" class="replay-btn">⏸ PAUSE</button>
          <button id="btn-step-prev" class="replay-btn">⏮ STEP-</button>
          <button id="btn-step-next" class="replay-btn">⏭ STEP+</button>
          <button id="btn-export" class="replay-btn">💾 EXPORT</button>
        </div>
        <div id="replay-info" class="sub-metric" style="margin-top: 4px;">FRAMES RECORDED: 0</div>
      </div>
    `;

    document.getElementById('btn-rec')?.addEventListener('click', () => {
      if (this.replayEngine.getIsRecording()) {
        this.replayEngine.stopRecording();
      } else {
        this.replayEngine.startRecording();
      }
    });

    document.getElementById('btn-play')?.addEventListener('click', () => {
      this.replayEngine.startPlayback();
    });

    document.getElementById('btn-pause')?.addEventListener('click', () => {
      this.replayEngine.stopPlayback();
    });

    document.getElementById('btn-step-prev')?.addEventListener('click', () => {
      this.replayEngine.stepFrame(-1);
    });

    document.getElementById('btn-step-next')?.addEventListener('click', () => {
      this.replayEngine.stepFrame(1);
    });

    document.getElementById('btn-export')?.addEventListener('click', () => {
      const json = this.replayEngine.exportJSON();
      const blob = new Blob([json], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `rocket_replay_${Date.now()}.json`;
      a.click();
    });
  }

  public update(): void {
    const statusEl = document.getElementById('replay-status');
    const infoEl = document.getElementById('replay-info');

    if (statusEl) {
      if (this.replayEngine.getIsRecording()) {
        statusEl.className = 'status-badge connected';
        statusEl.innerText = 'RECORDING';
      } else if (this.replayEngine.getIsReplaying()) {
        statusEl.className = 'status-badge connected';
        statusEl.innerText = `PLAYBACK (${this.replayEngine.getCurrentFrameIndex()}/${this.replayEngine.getFrameCount()})`;
      } else {
        statusEl.className = 'status-badge disconnected';
        statusEl.innerText = 'IDLE';
      }
    }

    if (infoEl) {
      infoEl.innerText = `FRAMES RECORDED: ${this.replayEngine.getFrameCount()}`;
    }
  }
}
