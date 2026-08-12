import * as THREE from 'three';

/**
 * Visual-only White Hole ("Buraco Negro Branco") with accretion disk,
 * photon ring glow halo, and radiant energy particle vortex effects.
 */
export class WhiteHole {
  public readonly group: THREE.Group;
  private coreMesh: THREE.Mesh;
  private accretionDisk: THREE.Mesh;
  private photonRing: THREE.Mesh;
  private particles: THREE.Points;
  private particlePositions: Float32Array;
  private particleSpeeds: Float32Array;

  constructor() {
    this.group = new THREE.Group();
    this.group.name = 'WhiteHoleAssembly';

    // Position white hole in distant space background
    this.group.position.set(-120, 45, -160);

    // 1. Central Singularity Core (Intense Glowing White Sphere)
    const coreGeo = new THREE.SphereGeometry(6.0, 64, 64);
    const coreMat = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      transparent: false
    });
    this.coreMesh = new THREE.Mesh(coreGeo, coreMat);
    this.group.add(this.coreMesh);

    // Point Light emitting intense white radiance
    const coreLight = new THREE.PointLight(0xd8f3dc, 3.5, 400);
    this.group.add(coreLight);

    // 2. Inner Event Horizon Halo (Fresnel Glow Ring)
    const haloGeo = new THREE.SphereGeometry(8.5, 32, 32);
    const haloMat = new THREE.MeshBasicMaterial({
      color: 0x4cc9f0,
      transparent: true,
      opacity: 0.35,
      blending: THREE.AdditiveBlending,
      side: THREE.BackSide
    });
    const haloMesh = new THREE.Mesh(haloGeo, haloMat);
    this.group.add(haloMesh);

    // 3. Photon Ring (Gravitational Lensing Ring Effect)
    const ringGeo = new THREE.RingGeometry(9.0, 12.5, 64);
    const ringMat = new THREE.MeshBasicMaterial({
      color: 0xffb703,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.7,
      blending: THREE.AdditiveBlending
    });
    this.photonRing = new THREE.Mesh(ringGeo, ringMat);
    this.photonRing.rotation.x = Math.PI / 3;
    this.group.add(this.photonRing);

    // 4. Luminous Accretion Disk
    const diskGeo = new THREE.RingGeometry(13.0, 32.0, 64);
    const diskMat = new THREE.MeshBasicMaterial({
      color: 0x7209b7,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.5,
      blending: THREE.AdditiveBlending
    });
    this.accretionDisk = new THREE.Mesh(diskGeo, diskMat);
    this.accretionDisk.rotation.x = Math.PI / 3;
    this.group.add(this.accretionDisk);

    // 5. Energy Particle Ejection Vortex (White Hole Radiation)
    const particleCount = 800;
    const particleGeo = new THREE.BufferGeometry();
    this.particlePositions = new Float32Array(particleCount * 3);
    this.particleSpeeds = new Float32Array(particleCount);

    for (let i = 0; i < particleCount; i++) {
      const radius = 10 + Math.random() * 25;
      const theta = Math.random() * Math.PI * 2;
      this.particlePositions[i * 3] = radius * Math.cos(theta);
      this.particlePositions[i * 3 + 1] = (Math.random() - 0.5) * 4.0;
      this.particlePositions[i * 3 + 2] = radius * Math.sin(theta);
      this.particleSpeeds[i] = 0.05 + Math.random() * 0.15;
    }

    particleGeo.setAttribute('position', new THREE.BufferAttribute(this.particlePositions, 3));
    const particleMat = new THREE.PointsMaterial({
      color: 0x4cc9f0,
      size: 0.6,
      transparent: true,
      opacity: 0.8,
      blending: THREE.AdditiveBlending
    });
    this.particles = new THREE.Points(particleGeo, particleMat);
    this.particles.rotation.x = Math.PI / 3;
    this.group.add(this.particles);
  }

  public update(dt: number): void {
    // Rotation of Accretion Disk & Photon Ring
    this.accretionDisk.rotation.z += dt * 0.3;
    this.photonRing.rotation.z -= dt * 0.5;

    // Pulse singularity core scale
    const pulse = 1.0 + Math.sin(performance.now() * 0.003) * 0.05;
    this.coreMesh.scale.set(pulse, pulse, pulse);

    // Update particle spiral vortex
    const positions = this.particles.geometry.attributes.position.array as Float32Array;
    const count = positions.length / 3;

    for (let i = 0; i < count; i++) {
      let x = positions[i * 3];
      let z = positions[i * 3 + 2];
      const r = Math.sqrt(x * x + z * z);
      let theta = Math.atan2(z, x) + dt * 0.8;

      // Eject particles outward (White hole radiant expulsion)
      let newR = r + this.particleSpeeds[i];
      if (newR > 35) {
        newR = 8 + Math.random() * 3;
      }

      positions[i * 3] = newR * Math.cos(theta);
      positions[i * 3 + 2] = newR * Math.sin(theta);
    }
    this.particles.geometry.attributes.position.needsUpdate = true;
  }
}
