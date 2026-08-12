import * as THREE from 'three';

export class Environment {
  constructor(scene: THREE.Scene) {
    scene.background = new THREE.Color(0x020208); // Dark deep space blue

    // Starfield Skybox
    const starsCount = 3000;
    const starsGeo = new THREE.BufferGeometry();
    const starPositions = new Float32Array(starsCount * 3);

    for (let i = 0; i < starsCount; i++) {
      const radius = 300 + Math.random() * 500;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(Math.random() * 2 - 1);

      starPositions[i * 3] = radius * Math.sin(phi) * Math.cos(theta);
      starPositions[i * 3 + 1] = radius * Math.sin(phi) * Math.sin(theta);
      starPositions[i * 3 + 2] = radius * Math.cos(phi);
    }

    starsGeo.setAttribute('position', new THREE.BufferAttribute(starPositions, 3));
    const starsMat = new THREE.PointsMaterial({
      color: 0xffffff,
      size: 1.2,
      transparent: true,
      opacity: 0.85
    });
    const starField = new THREE.Points(starsGeo, starsMat);
    scene.add(starField);

    // Earth Curve Horizon Mesh below
    const earthGeo = new THREE.SphereGeometry(150, 64, 32, 0, Math.PI * 2, 0, Math.PI / 3);
    const earthMat = new THREE.MeshStandardMaterial({
      color: 0x0f4c81,
      roughness: 0.6,
      metalness: 0.1
    });
    const earth = new THREE.Mesh(earthGeo, earthMat);
    earth.position.y = -170;
    scene.add(earth);

    // Lighting Setup
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.4);
    scene.add(ambientLight);

    const sunLight = new THREE.DirectionalLight(0xfffaed, 2.5);
    sunLight.position.set(50, 100, 50);
    sunLight.castShadow = true;
    scene.add(sunLight);

    const fillLight = new THREE.DirectionalLight(0x4361ee, 0.8);
    fillLight.position.set(-50, -20, -50);
    scene.add(fillLight);
  }
}
