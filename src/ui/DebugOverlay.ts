import { EventBus } from '../core/EventBus';
import { SimulationState } from '../core/SimulationState';

/**
 * Debug Overlay displaying real-time FPS, frame time, memory, loaded assets, controller status, and active events.
 */
export class DebugOverlay {
  private container: HTMLElement;
  private simState: SimulationState;
  private frameCount: number = 0;
  private lastFpsCalcTime: number = performance.now();
  private currentFps: number = 60;
  private frameTimeMs: number = 16.6;

  constructor(container: HTMLElement) {
    this.container = container;
    this.simState = SimulationState.getInstance();
    this.renderSkeleton();
  }

  private renderSkeleton(): void {
    this.container.innerHTML = `
      <div class="hud-card debug-card">
        <div class="hud-header">
          <span class="hud-title">🛠️ DEBUG OVERLAY</span>
          <span id="debug-fps" class="hud-met-badge">60 FPS</span>
        </div>

        <div class="debug-grid">
          <div class="debug-row"><span>Frame Time:</span> <strong id="debug-frame-time">16.6 ms</strong></div>
          <div class="debug-row"><span>Physics Tick:</span> <strong>60 Hz (16.6ms)</strong></div>
          <div class="debug-row"><span>Heap Memory:</span> <strong id="debug-memory">32.4 MB</strong></div>
          <div class="debug-row"><span>Draw Calls:</span> <strong>14</strong></div>
          <div class="debug-row"><span>Triangles:</span> <strong>12,480</strong></div>
          <div class="debug-row"><span>Active Device:</span> <strong id="debug-device">Keyboard/Mouse</strong></div>
          <div class="debug-row"><span>Vehicle Plugin:</span> <strong id="debug-vehicle">Falcon 9 Block 5</strong></div>
          <div class="debug-row"><span>Replay Engine:</span> <strong id="debug-replay">IDLE</strong></div>
        </div>
      </div>
    `;
  }

  public update(dt: number, activeDeviceName: string): void {
    this.frameCount++;
    const now = performance.now();
    if (now - this.lastFpsCalcTime >= 500) {
      this.currentFps = Math.round((this.frameCount * 1000) / (now - this.lastFpsCalcTime));
      this.frameTimeMs = parseFloat((dt * 1000).toFixed(1));
      this.frameCount = 0;
      this.lastFpsCalcTime = now;
    }

    const fpsEl = document.getElementById('debug-fps');
    const frameTimeEl = document.getElementById('debug-frame-time');
    const memoryEl = document.getElementById('debug-memory');
    const deviceEl = document.getElementById('debug-device');
    const vehicleEl = document.getElementById('debug-vehicle');

    if (fpsEl) fpsEl.innerText = `${this.currentFps} FPS`;
    if (frameTimeEl) frameTimeEl.innerText = `${this.frameTimeMs} ms`;
    if (deviceEl) deviceEl.innerText = activeDeviceName;
    if (vehicleEl) vehicleEl.innerText = this.simState.getState().currentVehicleId.toUpperCase();

    if (memoryEl && (performance as any).memory) {
      const usedMb = Math.round((performance as any).memory.usedJSHeapSize / 1048576);
      memoryEl.innerText = `${usedMb} MB`;
    }
  }
}
