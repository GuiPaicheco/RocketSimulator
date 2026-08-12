/**
 * Mathematical utilities for physics, rotational dynamics, and PID control.
 */

export class MathUtils {
  public static clamp(value: number, min: number, max: number): number {
    return Math.max(min, Math.min(max, value));
  }

  public static lerp(start: number, end: number, t: number): number {
    return start + (end - start) * MathUtils.clamp(t, 0, 1);
  }

  public static radToDeg(radians: number): number {
    return radians * (180 / Math.PI);
  }

  public static degToRad(degrees: number): number {
    return degrees * (Math.PI / 180);
  }

  public static deadzone(value: number, threshold: number = 0.1): number {
    if (Math.abs(value) < threshold) return 0;
    const sign = Math.sign(value);
    return sign * ((Math.abs(value) - threshold) / (1 - threshold));
  }

  public static formatTime(seconds: number): string {
    const hrs = Math.floor(seconds / 3600);
    const mins = Math.floor((seconds % 3600) / 60);
    const secs = Math.floor(seconds % 60);
    const ms = Math.floor((seconds % 1) * 10);

    const pad = (n: number) => n.toString().padStart(2, '0');
    return `${pad(hrs)}:${pad(mins)}:${pad(secs)}.${ms}`;
  }
}

export class PIDController {
  private kp: number;
  private ki: number;
  private kd: number;

  private integral: number = 0;
  private previousError: number = 0;

  constructor(kp: number, ki: number, kd: number) {
    this.kp = kp;
    this.ki = ki;
    this.kd = kd;
  }

  public update(setpoint: number, processValue: number, dt: number): number {
    if (dt <= 0) return 0;

    const error = setpoint - processValue;
    this.integral += error * dt;
    const derivative = (error - this.previousError) / dt;

    this.previousError = error;

    return this.kp * error + this.ki * this.integral + this.kd * derivative;
  }

  public reset(): void {
    this.integral = 0;
    this.previousError = 0;
  }
}
