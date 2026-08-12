import * as THREE from 'three';
import { RocketTelemetryData } from '../utilities/Types';

export class ParticleEffects {
  private flameParticles: THREE.Points;
  private rcsParticles: THREE.Points;
  private flamePositions: Float32Array;
  private rcsPositions: Float32Array;

  constructor(scene: THREE.Scene) {
    // Engine Flame Exhaust System
    const flameCount = 500;
    const flameGeo = new THREE.BufferGeometry();
    this.flamePositions = new Float32Array(flameCount * 3);

    for (let i = 0; i < flameCount; i++) {
      this.flamePositions[i * 3] = (Math.random() - 0.5) * 0.5;
      this.flamePositions[i * 3 + 1] = -8.0 - Math.random() * 5.0;
      this.flamePositions[i * 3 + 2] = (Math.random() - 0.5) * 0.5;
    }

    flameGeo.setAttribute('position', new THREE.BufferAttribute(this.flamePositions, 3));
    const flameMat = new THREE.PointsMaterial({
      color: 0xff6b00,
      size: 0.4,
      transparent: true,
      opacity: 0.8,
      blending: THREE.AdditiveBlending
    });
    this.flameParticles = new THREE.Points(flameGeo, flameMat);
    scene.add(this.flameParticles);

    // RCS Gas Plumes
    const rcsCount = 200;
    const rcsGeo = new THREE.BufferGeometry();
    this.rcsPositions = new Float32Array(rcsCount * 3);
    for (let i = 0; i < rcsCount; i++) {
      this.rcsPositions[i * 3] = 0;
      this.rcsPositions[i * 3 + 1] = 0;
      this.rcsPositions[i * 3 + 2] = 0;
    }
    rcsGeo.setAttribute('position', new THREE.BufferAttribute(this.rcsPositions, 3));
    const rcsMat = new THREE.PointsMaterial({
      color: 0xffffff,
      size: 0.2,
      transparent: true,
      opacity: 0.6,
      blending: THREE.AdditiveBlending
    });
    this.rcsParticles = new THREE.Points(rcsGeo, rcsMat);
    scene.add(this.rcsParticles);
  }

  public update(state: RocketTelemetryData, _dt: number, engineNozzlePos: THREE.Vector3): void {
    const isFiring = state.throttle > 0;
    this.flameParticles.visible = isFiring;

    if (isFiring) {
      const positions = this.flameParticles.geometry.attributes.position.array as Float32Array;
      const count = positions.length / 3;
      const length = 2.0 + (state.throttle / 100) * 8.0;

      for (let i = 0; i < count; i++) {
        positions[i * 3 + 1] -= 0.5;
        if (positions[i * 3 + 1] < engineNozzlePos.y - length) {
          positions[i * 3] = engineNozzlePos.x + (Math.random() - 0.5) * 0.4;
          positions[i * 3 + 1] = engineNozzlePos.y;
          positions[i * 3 + 2] = engineNozzlePos.z + (Math.random() - 0.5) * 0.4;
        }
      }
      this.flameParticles.geometry.attributes.position.needsUpdate = true;
    }
  }
}
