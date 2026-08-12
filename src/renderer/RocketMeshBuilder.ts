import * as THREE from 'three';
import { RocketTelemetryData } from '../utilities/Types';

export interface RocketMeshNodes {
  root: THREE.Group;
  stage01Group: THREE.Group;
  stage02Group: THREE.Group;
  noseCone: THREE.Mesh;
  fairingLeft: THREE.Mesh;
  fairingRight: THREE.Mesh;
  payload: THREE.Mesh;
  engineGimbal: THREE.Group;
  engineNozzle: THREE.Mesh;
  fins: THREE.Mesh[];
  landingLegs: THREE.Group[];
  rcsNozzles: THREE.Mesh[];
  fuelTanks: THREE.Mesh[];
  valves: THREE.Mesh[];
  electronics: THREE.Mesh;
}

/**
 * Procedural 3D Rocket Mesh Builder.
 * Generates a high-detail digital twin rocket model with 15+ individually animatable nodes.
 */
export class RocketMeshBuilder {
  public static buildRocket(): RocketMeshNodes {
    const root = new THREE.Group();
    root.name = 'RocketRoot';

    // Materials
    const bodyMat = new THREE.MeshStandardMaterial({
      color: 0xf5f5f5,
      metalness: 0.8,
      roughness: 0.25
    });

    const darkMat = new THREE.MeshStandardMaterial({
      color: 0x1e1e24,
      metalness: 0.9,
      roughness: 0.3
    });

    const carbonMat = new THREE.MeshStandardMaterial({
      color: 0x111115,
      metalness: 0.5,
      roughness: 0.7
    });

    const goldFoilMat = new THREE.MeshStandardMaterial({
      color: 0xffd700,
      metalness: 1.0,
      roughness: 0.2
    });

    const engineMat = new THREE.MeshStandardMaterial({
      color: 0x4a4e69,
      metalness: 0.95,
      roughness: 0.15
    });

    const copperMat = new THREE.MeshStandardMaterial({
      color: 0xb87333,
      metalness: 0.9,
      roughness: 0.3
    });

    // ----------------------------------------------------
    // STAGE 01 GROUP
    // ----------------------------------------------------
    const stage01Group = new THREE.Group();
    stage01Group.name = 'Stage01';

    // Main Body Cylinder (Stage 1) - Height 12m, Radius 1.2m
    const s1Geo = new THREE.CylinderGeometry(1.2, 1.2, 12, 32);
    const s1Body = new THREE.Mesh(s1Geo, bodyMat);
    s1Body.position.y = -2;
    s1Body.name = 'Body_Stage1';
    stage01Group.add(s1Body);

    // Internal Fuel Tank RP1
    const fuelGeo = new THREE.CylinderGeometry(1.15, 1.15, 5, 24);
    const fuelTank = new THREE.Mesh(fuelGeo, copperMat);
    fuelTank.position.y = -4.5;
    fuelTank.name = 'TankFuel_RP1';
    stage01Group.add(fuelTank);

    // Internal Oxidizer Tank LOX
    const oxGeo = new THREE.CylinderGeometry(1.15, 1.15, 5, 24);
    const oxTank = new THREE.Mesh(oxGeo, darkMat);
    oxTank.position.y = 0.5;
    oxTank.name = 'TankOxidizer_LOX';
    stage01Group.add(oxTank);

    // 4 Grid Fins / Aerodynamic Fins
    const fins: THREE.Mesh[] = [];
    const finGeo = new THREE.BoxGeometry(0.08, 1.2, 1.5);
    for (let i = 0; i < 4; i++) {
      const fin = new THREE.Mesh(finGeo, carbonMat);
      const angle = (i * Math.PI) / 2;
      fin.position.x = Math.cos(angle) * 1.25;
      fin.position.z = Math.sin(angle) * 1.25;
      fin.position.y = 3.5;
      fin.rotation.y = angle;
      fin.name = `Fin0${i + 1}`;
      stage01Group.add(fin);
      fins.push(fin);
    }

    // 4 Landing Legs
    const landingLegs: THREE.Group[] = [];
    for (let i = 0; i < 4; i++) {
      const legGroup = new THREE.Group();
      const angle = (i * Math.PI) / 2 + Math.PI / 4;
      legGroup.position.x = Math.cos(angle) * 1.2;
      legGroup.position.z = Math.sin(angle) * 1.2;
      legGroup.position.y = -7.5;
      legGroup.rotation.y = angle;
      legGroup.name = `LandingLeg0${i + 1}_Pivot`;

      const legMain = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.08, 4.5, 16), carbonMat);
      legMain.position.y = -2.0;
      legMain.name = `LandingLeg0${i + 1}_Strut`;
      legGroup.add(legMain);

      stage01Group.add(legGroup);
      landingLegs.push(legGroup);
    }

    // Engine Gimbal & Nozzle
    const engineGimbal = new THREE.Group();
    engineGimbal.position.y = -8.0;
    engineGimbal.name = 'EngineGimbal';

    const nozzleGeo = new THREE.ConeGeometry(0.9, 2.0, 32, 1, true);
    const engineNozzle = new THREE.Mesh(nozzleGeo, engineMat);
    engineNozzle.rotation.x = Math.PI; // Cone pointing down
    engineNozzle.position.y = -1.0;
    engineNozzle.name = 'EngineNozzle';
    engineGimbal.add(engineNozzle);

    stage01Group.add(engineGimbal);
    root.add(stage01Group);

    // ----------------------------------------------------
    // STAGE 02 GROUP
    // ----------------------------------------------------
    const stage02Group = new THREE.Group();
    stage02Group.position.y = 4.0;
    stage02Group.name = 'Stage02';

    // Stage 2 Cylinder - Height 5m, Radius 1.2m
    const s2Geo = new THREE.CylinderGeometry(1.2, 1.2, 5, 32);
    const s2Body = new THREE.Mesh(s2Geo, bodyMat);
    s2Body.position.y = 2.5;
    s2Body.name = 'Body_Stage2';
    stage02Group.add(s2Body);

    // RCS Thruster Nozzle Cluster
    const rcsNozzles: THREE.Mesh[] = [];
    const rcsGeo = new THREE.ConeGeometry(0.12, 0.25, 12);
    for (let i = 0; i < 4; i++) {
      const rcs = new THREE.Mesh(rcsGeo, darkMat);
      const angle = (i * Math.PI) / 2;
      rcs.position.x = Math.cos(angle) * 1.22;
      rcs.position.z = Math.sin(angle) * 1.22;
      rcs.position.y = 4.5;
      rcs.rotation.z = Math.cos(angle) * (Math.PI / 2);
      rcs.rotation.x = Math.sin(angle) * (Math.PI / 2);
      rcs.name = `RCS_Nozzle_0${i + 1}`;
      stage02Group.add(rcs);
      rcsNozzles.push(rcs);
    }

    // Electronics & Avionics Ring
    const elecGeo = new THREE.TorusGeometry(1.1, 0.08, 16, 32);
    const electronics = new THREE.Mesh(elecGeo, copperMat);
    electronics.position.y = 4.8;
    electronics.name = 'Electronics_Avionics';
    stage02Group.add(electronics);

    // Payload (Satellite) inside Fairing
    const payloadGeo = new THREE.OctahedronGeometry(0.8, 2);
    const payload = new THREE.Mesh(payloadGeo, goldFoilMat);
    payload.position.y = 6.2;
    payload.name = 'Payload';
    stage02Group.add(payload);

    // Fairing Left & Right
    const fairingShape = new THREE.CylinderGeometry(0.01, 1.22, 3.5, 32, 1, false, 0, Math.PI);
    const fairingLeft = new THREE.Mesh(fairingShape, bodyMat);
    fairingLeft.position.y = 6.75;
    fairingLeft.name = 'Fairing_Left';
    stage02Group.add(fairingLeft);

    const fairingRight = new THREE.Mesh(fairingShape, bodyMat);
    fairingRight.position.y = 6.75;
    fairingRight.rotation.y = Math.PI;
    fairingRight.name = 'Fairing_Right';
    stage02Group.add(fairingRight);

    // Nose Cone Tip
    const noseGeo = new THREE.ConeGeometry(1.22, 1.5, 32);
    const noseCone = new THREE.Mesh(noseGeo, bodyMat);
    noseCone.position.y = 8.5;
    noseCone.name = 'NoseCone';
    stage02Group.add(noseCone);

    root.add(stage02Group);

    // Valves and Pipe visuals
    const valves: THREE.Mesh[] = [];
    const fuelTanks: THREE.Mesh[] = [fuelTank, oxTank];

    return {
      root,
      stage01Group,
      stage02Group,
      noseCone,
      fairingLeft,
      fairingRight,
      payload,
      engineGimbal,
      engineNozzle,
      fins,
      landingLegs,
      rcsNozzles,
      fuelTanks,
      valves,
      electronics
    };
  }

  public static updateMeshAnimations(nodes: RocketMeshNodes, state: RocketTelemetryData, dt: number): void {
    // 1. Rocket Orientation
    nodes.root.rotation.x = THREE.MathUtils.degToRad(state.pitch);
    nodes.root.rotation.y = THREE.MathUtils.degToRad(state.yaw);
    nodes.root.rotation.z = THREE.MathUtils.degToRad(state.roll);

    // 2. Engine Gimbal Actuation
    nodes.engineGimbal.rotation.z = THREE.MathUtils.degToRad(state.gimbalYawAngle);
    nodes.engineGimbal.rotation.x = THREE.MathUtils.degToRad(-state.gimbalPitchAngle);

    // 3. Landing Legs Deployment (0 to 90 degrees rotation)
    const legAngle = THREE.MathUtils.degToRad((state.landingLegsDeployedPercent / 100) * 85);
    nodes.landingLegs.forEach((legGroup) => {
      legGroup.rotation.z = -legAngle;
    });

    // 4. Stage 1 Separation Animation
    if (state.stageSeparated) {
      nodes.stage01Group.position.y = THREE.MathUtils.lerp(nodes.stage01Group.position.y, -15.0, dt * 1.5);
    }

    // 5. Fairing Jettison Animation
    if (state.fairingJettisoned) {
      nodes.fairingLeft.position.x = THREE.MathUtils.lerp(nodes.fairingLeft.position.x, -6.0, dt * 2.0);
      nodes.fairingLeft.rotation.z = THREE.MathUtils.lerp(nodes.fairingLeft.rotation.z, 0.8, dt * 2.0);

      nodes.fairingRight.position.x = THREE.MathUtils.lerp(nodes.fairingRight.position.x, 6.0, dt * 2.0);
      nodes.fairingRight.rotation.z = THREE.MathUtils.lerp(nodes.fairingRight.rotation.z, -0.8, dt * 2.0);

      nodes.noseCone.position.y = THREE.MathUtils.lerp(nodes.noseCone.position.y, 14.0, dt * 2.0);
    }

    // 6. Payload Ejection
    if (state.payloadReleased) {
      nodes.payload.position.y = THREE.MathUtils.lerp(nodes.payload.position.y, 12.0, dt * 1.0);
    }
  }
}
