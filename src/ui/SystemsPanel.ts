import { SubsystemStatus, SystemId } from '../utilities/Types';
import { EventBus } from '../core/EventBus';

export class SystemsPanel {
  private container: HTMLElement;
  private eventBus: EventBus;

  constructor(container: HTMLElement) {
    this.container = container;
    this.eventBus = EventBus.getInstance();
    this.renderSkeleton();
  }

  private renderSkeleton(): void {
    this.container.innerHTML = `
      <div class="hud-card systems-card">
        <div class="hud-header">
          <span class="hud-title">⚙️ SUBSYSTEMS DIAGNOSTICS</span>
          <span class="hud-sub">LB/RB to Cycle Focus</span>
        </div>
        <div id="systems-list" class="systems-list">
          <!-- Dynamically filled -->
        </div>
      </div>
    `;
  }

  public update(statuses: SubsystemStatus[], activeFocus: SystemId): void {
    const listEl = document.getElementById('systems-list');
    if (!listEl) return;

    listEl.innerHTML = statuses.map(sys => {
      const isFocused = sys.id === activeFocus;
      const focusedClass = isFocused ? 'focused-system' : '';
      const healthColor = sys.health > 80 ? 'health-good' : sys.health > 40 ? 'health-warn' : 'health-bad';

      const detailsHtml = Object.entries(sys.details)
        .map(([k, v]) => `<div class="sys-detail-row"><span>${k}:</span> <strong>${v}</strong></div>`)
        .join('');

      return `
        <div class="system-item ${focusedClass}" data-sysid="${sys.id}">
          <div class="system-main-row">
            <span class="sys-name">${sys.name}</span>
            <span class="sys-health ${healthColor}">${sys.health}%</span>
          </div>
          <div class="sys-status-msg">${sys.statusMessage}</div>
          ${isFocused ? `<div class="sys-details-box">${detailsHtml}</div>` : ''}
        </div>
      `;
    }).join('');
  }
}
