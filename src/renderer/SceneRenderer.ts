import * as THREE from 'three';
import { RocketMeshBuilder, RocketMeshNodes } from './RocketMeshBuilder';
import { ParticleEffects } from './ParticleEffects';
import { Environment } from './Environment';
import { WhiteHole } from './WhiteHole';
import { CameraController } from '../camera/CameraController';
import { RocketTelemetryData, ControlInputState } from '../utilities/Types';

export class SceneRenderer {
  private scene: THREE.Scene;
  private camera: THREE.PerspectiveCamera;
  private renderer: THREE.WebGLRenderer;
  private meshNodes: RocketMeshNodes;
  private particleEffects: ParticleEffects;
  private environment: Environment;
  private whiteHole: WhiteHole;
  private cameraController: CameraController;

  constructor(container: HTMLElement) {
    this.scene = new THREE.Scene();

    // Camera setup
    this.camera = new THREE.PerspectiveCamera(
      55,
      window.innerWidth / window.innerHeight,
      0.1,
      2000
    );

    // WebGL Renderer
    this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false, powerPreference: 'high-performance' });
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFShadowMap;

    container.appendChild(this.renderer.domElement);

    // Build Environment, Procedural Rocket & White Hole
    this.environment = new Environment(this.scene);
    this.meshNodes = RocketMeshBuilder.buildRocket();
    this.scene.add(this.meshNodes.root);

    this.whiteHole = new WhiteHole();
    this.scene.add(this.whiteHole.group);

    this.particleEffects = new ParticleEffects(this.scene);
    this.cameraController = new CameraController(this.camera);

    // Handle Window Resize
    window.addEventListener('resize', () => this.onWindowResize());
  }

  public render(state: RocketTelemetryData, dt: number, input: ControlInputState): void {
    // Update mesh animations based on telemetry state
    RocketMeshBuilder.updateMeshAnimations(this.meshNodes, state, dt);

    // Update White Hole visual effects
    this.whiteHole.update(dt);

    // Update particle systems
    const nozzleWorldPos = new THREE.Vector3();
    this.meshNodes.engineNozzle.getWorldPosition(nozzleWorldPos);
    this.particleEffects.update(state, dt, nozzleWorldPos);

    // Update Camera
    const rocketWorldPos = new THREE.Vector3();
    this.meshNodes.root.getWorldPosition(rocketWorldPos);
    this.cameraController.update(dt, input, rocketWorldPos);

    // Render WebGL Scene
    this.renderer.render(this.scene, this.camera);
  }

  public getCameraController(): CameraController {
    return this.cameraController;
  }

  private onWindowResize(): void {
    this.camera.aspect = window.innerWidth / window.innerHeight;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(window.innerWidth, window.innerHeight);
  }
}
