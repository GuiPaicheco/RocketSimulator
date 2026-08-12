import { Vector3D } from '../utilities/Types';
import { MathUtils } from '../utilities/MathUtils';

export class ThrustCalculator {
  public static calculateThrustVector(
    thrustKN: number,
    gimbalPitchDeg: number,
    gimbalYawDeg: number
  ): Vector3D {
    const pitchRad = MathUtils.degToRad(gimbalPitchDeg);
    const yawRad = MathUtils.degToRad(gimbalYawDeg);

    // Rocket alignment along Y axis (+Y is up)
    const Fy = thrustKN * Math.cos(pitchRad) * Math.cos(yawRad);
    const Fx = thrustKN * Math.sin(yawRad);
    const Fz = thrustKN * Math.sin(pitchRad);

    return { x: Fx, y: Fy, z: Fz };
  }

  public static calculateTorque(thrustVector: Vector3D, engineOffsetFromCoM: Vector3D): Vector3D {
    // Torque Tau = r x F
    return {
      x: engineOffsetFromCoM.y * thrustVector.z - engineOffsetFromCoM.z * thrustVector.y,
      y: engineOffsetFromCoM.z * thrustVector.x - engineOffsetFromCoM.x * thrustVector.z,
      z: engineOffsetFromCoM.x * thrustVector.y - engineOffsetFromCoM.y * thrustVector.x
    };
  }
}
