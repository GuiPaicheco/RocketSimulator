import { CameraMode } from '../utilities/Types';
import { CameraController } from '../camera/CameraController';

export class CameraPanel {
  private container: HTMLElement;
  private cameraController: CameraController;

  constructor(container: HTMLElement, cameraController: CameraController) {
    this.container = container;
    this.cameraController = cameraController;
    this.render();
  }

  private render(): void {
    const modes = [
      { id: CameraMode.ORBITAL, label: '📷 Orbit' },
      { id: CameraMode.FREE, label: '🚀 Free' },
      { id: CameraMode.FIRST_PERSON, label: '👁️ 1st Person' },
      { id: CameraMode.THIRD_PERSON, label: '🎥 3rd Person' },
      { id: CameraMode.INTERNAL, label: '🔬 Internal (Engine)' },
      { id: CameraMode.CINEMATIC, label: '🎬 Cinematic' }
    ];

    this.container.innerHTML = `
      <div class="camera-bar">
        ${modes.map(m => `
          <button class="cam-btn ${this.cameraController.getMode() === m.id ? 'active' : ''}" data-mode="${m.id}">
            ${m.label}
          </button>
        `).join('')}
      </div>
    `;

    this.container.querySelectorAll('.cam-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const mode = (e.currentTarget as HTMLElement).getAttribute('data-mode') as CameraMode;
        if (mode) {
          this.cameraController.setMode(mode);
          this.updateActiveBtn(mode);
        }
      });
    });
  }

  private updateActiveBtn(activeMode: CameraMode): void {
    this.container.querySelectorAll('.cam-btn').forEach(btn => {
      if (btn.getAttribute('data-mode') === activeMode) {
        btn.classList.add('active');
      } else {
        btn.classList.remove('active');
      }
    });
  }
}
