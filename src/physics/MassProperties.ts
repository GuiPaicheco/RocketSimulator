import { Vector3D } from '../utilities/Types';

export interface MassPoint {
  name: string;
  massKg: number;
  position: Vector3D;
}

/**
 * Dynamics calculation for Center of Mass (CoM) and Moment of Inertia tensor.
 */
export class MassProperties {
  public static calculateCenterOfMass(points: MassPoint[]): { com: Vector3D; totalMass: number } {
    let totalMass = 0;
    let sumX = 0;
    let sumY = 0;
    let sumZ = 0;

    for (const p of points) {
      totalMass += p.massKg;
      sumX += p.massKg * p.position.x;
      sumY += p.massKg * p.position.y;
      sumZ += p.massKg * p.position.z;
    }

    if (totalMass <= 0) {
      return { com: { x: 0, y: 0, z: 0 }, totalMass: 0 };
    }

    return {
      com: {
        x: sumX / totalMass,
        y: sumY / totalMass,
        z: sumZ / totalMass
      },
      totalMass
    };
  }

  public static calculateCylinderInertia(massKg: number, radiusM: number, heightM: number): { Ixx: number; Iyy: number; Izz: number } {
    const Ixx = (1 / 12) * massKg * (3 * radiusM * radiusM + heightM * heightM);
    const Iyy = (1 / 2) * massKg * radiusM * radiusM; // Axis along length of cylinder
    const Izz = Ixx;
    return { Ixx, Iyy, Izz };
  }
}
