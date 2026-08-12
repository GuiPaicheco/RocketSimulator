import { RocketTelemetryData } from '../utilities/Types';
import { MathUtils } from '../utilities/MathUtils';

export class TelemetryPanel {
  private container: HTMLElement;

  constructor(container: HTMLElement) {
    this.container = container;
    this.renderSkeleton();
  }

  private renderSkeleton(): void {
    this.container.innerHTML = `
      <div class="hud-card telemetry-card">
        <div class="hud-header">
          <span class="hud-title">🚀 FLIGHT TELEMETRY</span>
          <span id="hud-met" class="hud-met-badge">MET 00:00:00.0</span>
        </div>

        <div class="telemetry-grid">
          <!-- Attitude Horizon Box -->
          <div class="telemetry-box attitude-box">
            <div class="box-label">ATTITUDE (P / R / Y)</div>
            <div class="attitude-indicator">
              <div id="attitude-pitch" class="attitude-val">P: 0.0°</div>
              <div id="attitude-roll" class="attitude-val">R: 0.0°</div>
              <div id="attitude-yaw" class="attitude-val">Y: 0.0°</div>
            </div>
          </div>

          <!-- Thrust & Throttle Box -->
          <div class="telemetry-box">
            <div class="box-label">THRUST OUTPUT</div>
            <div id="hud-thrust-val" class="metric-large">0 kN</div>
            <div class="meter-bar">
              <div id="hud-throttle-bar" class="meter-fill thrust-fill" style="width: 0%;"></div>
            </div>
            <div id="hud-throttle-pct" class="sub-metric">THROTTLE: 0%</div>
          </div>

          <!-- Propellant RP1 / LOX -->
          <div class="telemetry-box">
            <div class="box-label">PROPELLANT (RP-1 / LOX)</div>
            <div class="meter-group">
              <span class="meter-lbl">RP-1:</span>
              <div class="meter-bar"><div id="hud-fuel-bar" class="meter-fill fuel-fill" style="width: 100%;"></div></div>
            </div>
            <div class="meter-group">
              <span class="meter-lbl">LOX:</span>
              <div class="meter-bar"><div id="hud-lox-bar" class="meter-fill lox-fill" style="width: 100%;"></div></div>
            </div>
            <div id="hud-mass-val" class="sub-metric">MASS: 425,000 kg</div>
          </div>

          <!-- Gimbal & Actuators -->
          <div class="telemetry-box">
            <div class="box-label">GIMBAL VECTOR</div>
            <div id="hud-gimbal-val" class="metric-med">P: 0.0° | Y: 0.0°</div>
            <div id="hud-legs-val" class="sub-metric">LEGS: STOWED (0%)</div>
          </div>

          <!-- Electrical & COPV Bus -->
          <div class="telemetry-box">
            <div class="box-label">AVIONICS & PRESSURIZATION</div>
            <div id="hud-power-val" class="metric-med">28.5V | 100% SOC</div>
            <div id="hud-copv-val" class="sub-metric">HELIUM COPV: 310 BAR</div>
          </div>
        </div>
      </div>
    `;
  }

  public update(state: RocketTelemetryData): void {
    const metEl = document.getElementById('hud-met');
    const pitchEl = document.getElementById('attitude-pitch');
    const rollEl = document.getElementById('attitude-roll');
    const yawEl = document.getElementById('attitude-yaw');
    const thrustEl = document.getElementById('hud-thrust-val');
    const throttleBar = document.getElementById('hud-throttle-bar');
    const throttlePct = document.getElementById('hud-throttle-pct');
    const fuelBar = document.getElementById('hud-fuel-bar');
    const loxBar = document.getElementById('hud-lox-bar');
    const massEl = document.getElementById('hud-mass-val');
    const gimbalEl = document.getElementById('hud-gimbal-val');
    const legsEl = document.getElementById('hud-legs-val');
    const powerEl = document.getElementById('hud-power-val');
    const copvEl = document.getElementById('hud-copv-val');

    if (metEl) metEl.innerText = `MET ${MathUtils.formatTime(state.missionTimeSeconds)}`;
    if (pitchEl) pitchEl.innerText = `P: ${state.pitch.toFixed(1)}°`;
    if (rollEl) rollEl.innerText = `R: ${state.roll.toFixed(1)}°`;
    if (yawEl) yawEl.innerText = `Y: ${state.yaw.toFixed(1)}°`;

    if (thrustEl) thrustEl.innerText = `${state.thrustKN.toLocaleString()} kN`;
    if (throttleBar) throttleBar.style.width = `${state.throttle}%`;
    if (throttlePct) throttlePct.innerText = `THROTTLE: ${state.throttle}%`;

    if (fuelBar) fuelBar.style.width = `${state.fuelTankRP1Level}%`;
    if (loxBar) loxBar.style.width = `${state.oxidizerTankLOXLevel}%`;
    if (massEl) massEl.innerText = `MASS: ${Math.round(state.totalMassKg).toLocaleString()} kg`;

    if (gimbalEl) gimbalEl.innerText = `P: ${state.gimbalPitchAngle}° | Y: ${state.gimbalYawAngle}°`;
    if (legsEl) legsEl.innerText = `LEGS: ${state.landingLegsLocked ? 'LOCKED' : state.landingLegsDeployedPercent > 0 ? `DEPLOYING (${state.landingLegsDeployedPercent}%)` : 'STOWED'}`;

    if (powerEl) powerEl.innerText = `${state.mainBusVoltage}V | ${state.batteryChargePercent}% SOC`;
    if (copvEl) copvEl.innerText = `HELIUM COPV: ${state.pneumaticPressureBar} BAR`;
  }
}
