import * as THREE from 'three';
import { CameraMode, ControlInputState } from '../utilities/Types';
import { MathUtils } from '../utilities/MathUtils';

export class CameraController {
  private camera: THREE.PerspectiveCamera;
  private currentMode: CameraMode = CameraMode.ORBITAL;
  private targetPosition: THREE.Vector3 = new THREE.Vector3(0, 0, 0);

  // Orbit angles
  private azimuth: number = 0.5; // radians
  private elevation: number = 0.3; // radians
  private distance: number = 25.0; // meters

  private cinematicTimer: number = 0;

  constructor(camera: THREE.PerspectiveCamera) {
    this.camera = camera;
  }

  public update(dt: number, input: ControlInputState, rocketPosition: THREE.Vector3): void {
    // Right stick / Mouse controls camera orbit (Natural orientation)
    if (Math.abs(input.cameraAzimuth) > 0.05) {
      this.azimuth -= input.cameraAzimuth * dt * 2.5;
    }
    if (Math.abs(input.cameraElevation) > 0.05) {
      this.elevation = MathUtils.clamp(this.elevation - input.cameraElevation * dt * 2.0, -Math.PI / 2.4, Math.PI / 2.4);
    }

    this.targetPosition.copy(rocketPosition);

    switch (this.currentMode) {
      case CameraMode.ORBITAL: {
        const x = this.targetPosition.x + this.distance * Math.cos(this.elevation) * Math.sin(this.azimuth);
        const y = this.targetPosition.y + this.distance * Math.sin(this.elevation);
        const z = this.targetPosition.z + this.distance * Math.cos(this.elevation) * Math.cos(this.azimuth);

        this.camera.position.set(x, y, z);
        this.camera.lookAt(this.targetPosition);
        break;
      }

      case CameraMode.FREE: {
        // Free camera stays slightly offset, following with smooth lerp
        const targetCam = new THREE.Vector3(
          this.targetPosition.x + 30 * Math.sin(this.azimuth),
          this.targetPosition.y + 15,
          this.targetPosition.z + 30 * Math.cos(this.azimuth)
        );
        this.camera.position.lerp(targetCam, dt * 3.0);
        this.camera.lookAt(this.targetPosition);
        break;
      }

      case CameraMode.FIRST_PERSON: {
        // Cockpit / Top Nose Cone view
        const cockpitPos = new THREE.Vector3(
          this.targetPosition.x,
          this.targetPosition.y + 8.2,
          this.targetPosition.z + 0.8
        );
        this.camera.position.copy(cockpitPos);
        this.camera.lookAt(this.targetPosition.x, this.targetPosition.y + 15, this.targetPosition.z);
        break;
      }

      case CameraMode.THIRD_PERSON: {
        // Chase view behind rocket
        const chasePos = new THREE.Vector3(
          this.targetPosition.x,
          this.targetPosition.y - 12.0,
          this.targetPosition.z + 18.0
        );
        this.camera.position.lerp(chasePos, dt * 5.0);
        this.camera.lookAt(this.targetPosition.x, this.targetPosition.y + 2, this.targetPosition.z);
        break;
      }

      case CameraMode.INTERNAL: {
        // System & Engine Close-up Inspection View
        const inspectPos = new THREE.Vector3(
          this.targetPosition.x + 3.5 * Math.sin(this.azimuth),
          this.targetPosition.y - 7.5, // Engine height
          this.targetPosition.z + 3.5 * Math.cos(this.azimuth)
        );
        this.camera.position.lerp(inspectPos, dt * 5.0);
        this.camera.lookAt(this.targetPosition.x, this.targetPosition.y - 8.0, this.targetPosition.z);
        break;
      }

      case CameraMode.CINEMATIC: {
        this.cinematicTimer += dt * 0.3;
        const radius = 35.0;
        const cinX = this.targetPosition.x + radius * Math.cos(this.cinematicTimer);
        const cinY = this.targetPosition.y + 8.0 * Math.sin(this.cinematicTimer * 0.5);
        const cinZ = this.targetPosition.z + radius * Math.sin(this.cinematicTimer);

        this.camera.position.set(cinX, cinY, cinZ);
        this.camera.lookAt(this.targetPosition);
        break;
      }
    }
  }

  public setMode(mode: CameraMode): void {
    this.currentMode = mode;
  }

  public getMode(): CameraMode {
    return this.currentMode;
  }
}
