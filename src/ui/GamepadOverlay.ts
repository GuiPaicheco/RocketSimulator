import { ControlInputState } from '../utilities/Types';

export class GamepadOverlay {
  private container: HTMLElement;

  constructor(container: HTMLElement) {
    this.container = container;
    this.renderSkeleton();
  }

  private renderSkeleton(): void {
    this.container.innerHTML = `
      <div class="hud-card gamepad-card">
        <div class="hud-header">
          <span class="hud-title">🎮 CONTROLLER (XBOX 360)</span>
          <span id="gp-status" class="status-badge disconnected">KEYBOARD / DISCONNECTED</span>
        </div>

        <div class="gamepad-layout">
          <!-- Left Controls -->
          <div class="gp-column">
            <div class="gp-input-group">
              <span class="gp-label">L-STICK (ROT):</span>
              <div class="stick-preview"><div id="gp-lstick-dot" class="stick-dot"></div></div>
            </div>
            <div class="gp-input-group">
              <span class="gp-label">LT (THROTTLE -):</span>
              <div class="trigger-bar"><div id="gp-lt-fill" class="trigger-fill" style="width: 0%;"></div></div>
            </div>
            <div id="gp-btn-lb" class="btn-badge">LB (PREV SYS)</div>
          </div>

          <!-- D-PAD & Center -->
          <div class="gp-column center-column">
            <div class="dpad-cross">
              <div id="gp-dpad-up" class="dpad-btn dpad-up">▲ GIMBAL P+</div>
              <div id="gp-dpad-down" class="dpad-btn dpad-down">▼ GIMBAL P-</div>
              <div id="gp-dpad-left" class="dpad-btn dpad-left">◀ GIMBAL Y-</div>
              <div id="gp-dpad-right" class="dpad-btn dpad-right">▶ GIMBAL Y+</div>
            </div>
          </div>

          <!-- Right Controls & ABXY -->
          <div class="gp-column">
            <div class="gp-input-group">
              <span class="gp-label">R-STICK (CAM):</span>
              <div class="stick-preview"><div id="gp-rstick-dot" class="stick-dot"></div></div>
            </div>
            <div class="gp-input-group">
              <span class="gp-label">RT (THROTTLE +):</span>
              <div class="trigger-bar"><div id="gp-rt-fill" class="trigger-fill" style="width: 0%;"></div></div>
            </div>
            <div id="gp-btn-rb" class="btn-badge">RB (NEXT SYS)</div>
          </div>
        </div>

        <!-- Action Buttons ABXY -->
        <div class="abxy-row">
          <span id="gp-btn-a" class="abxy-btn btn-a">A (STAGE SEP)</span>
          <span id="gp-btn-b" class="abxy-btn btn-b">B (PAYLOAD)</span>
          <span id="gp-btn-x" class="abxy-btn btn-x">X (RESET)</span>
          <span id="gp-btn-y" class="abxy-btn btn-y">Y (AUTO)</span>
        </div>

        <!-- Keyboard Shortcut Legend -->
        <div class="kb-legend-box">
          <div class="kb-legend-title">⌨️ KEYBOARD SHORTCUTS</div>
          <div class="kb-legend-grid">
            <div><span>WASD / Arrows:</span> <strong>Pitch/Yaw</strong></div>
            <div><span>Q / E:</span> <strong>Roll CCW/CW</strong></div>
            <div><span>Shift / Ctrl:</span> <strong>Throttle +/-</strong></div>
            <div><span>Space:</span> <strong>Stage Separation</strong></div>
            <div><span>B:</span> <strong>Fairing / Payload</strong></div>
            <div><span>X:</span> <strong>Reset</strong></div>
            <div><span>Mouse Drag / IJKL:</span> <strong>Camera Orbit</strong></div>
            <div><span>[ / ]:</span> <strong>Cycle Subsystems</strong></div>
          </div>
        </div>
      </div>
    `;
  }

  public update(input: ControlInputState): void {
    const statusEl = document.getElementById('gp-status');
    const lStickDot = document.getElementById('gp-lstick-dot');
    const rStickDot = document.getElementById('gp-rstick-dot');
    const ltFill = document.getElementById('gp-lt-fill');
    const rtFill = document.getElementById('gp-rt-fill');

    const btnA = document.getElementById('gp-btn-a');
    const btnB = document.getElementById('gp-btn-b');
    const btnX = document.getElementById('gp-btn-x');
    const btnY = document.getElementById('gp-btn-y');
    const btnLb = document.getElementById('gp-btn-lb');
    const btnRb = document.getElementById('gp-btn-rb');

    const dpadUp = document.getElementById('gp-dpad-up');
    const dpadDown = document.getElementById('gp-dpad-down');
    const dpadLeft = document.getElementById('gp-dpad-left');
    const dpadRight = document.getElementById('gp-dpad-right');

    if (statusEl) {
      if (input.gamepadConnected) {
        statusEl.className = 'status-badge connected';
        statusEl.innerText = `CONNECTED (${input.gamepadId.substring(0, 18)}...)`;
      } else {
        statusEl.className = 'status-badge disconnected';
        statusEl.innerText = 'KEYBOARD / MOUSE MODE';
      }
    }

    if (lStickDot) {
      const posX = 15 + input.rotationYaw * 12;
      const posY = 15 + input.rotationPitch * 12;
      lStickDot.style.transform = `translate(${posX}px, ${posY}px)`;
    }

    if (rStickDot) {
      const posX = 15 + input.cameraAzimuth * 12;
      const posY = 15 + input.cameraElevation * 12;
      rStickDot.style.transform = `translate(${posX}px, ${posY}px)`;
    }

    if (ltFill) ltFill.style.width = `${input.throttleDown * 100}%`;
    if (rtFill) rtFill.style.width = `${input.throttleUp * 100}%`;

    const toggleActive = (el: HTMLElement | null, active: boolean) => {
      if (el) {
        if (active) el.classList.add('active');
        else el.classList.remove('active');
      }
    };

    toggleActive(btnA, input.stageSeparate);
    toggleActive(btnB, input.payloadEject);
    toggleActive(btnX, input.resetPosition);
    toggleActive(btnY, input.autoSequence);
    toggleActive(btnLb, input.prevSystem);
    toggleActive(btnRb, input.nextSystem);

    toggleActive(dpadUp, input.finPitch > 0);
    toggleActive(dpadDown, input.finPitch < 0);
    toggleActive(dpadLeft, input.finYaw < 0);
    toggleActive(dpadRight, input.finYaw > 0);
  }
}
