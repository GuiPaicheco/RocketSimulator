import { ControlInputState } from '../utilities/Types';
import { MathUtils } from '../utilities/MathUtils';

/**
 * Gamepad API driver with complete Xbox 360 layout mapping.
 *
 * MAPPING:
 * - Axes[0]: Left Stick X (Yaw)
 * - Axes[1]: Left Stick Y (Pitch)
 * - Axes[2]: Right Stick X (Camera Azimuth)
 * - Axes[3]: Right Stick Y (Camera Elevation)
 * - Buttons[0]: Button A (Stage Separation)
 * - Buttons[1]: Button B (Payload Eject)
 * - Buttons[2]: Button X (Reset Position)
 * - Buttons[3]: Button Y (Auto Sequence)
 * - Buttons[4]: LB (Prev System)
 * - Buttons[5]: RB (Next System)
 * - Buttons[6]: LT Trigger (Throttle Down)
 * - Buttons[7]: RT Trigger (Throttle Up)
 * - Buttons[8]: Back (Telemetry Toggle)
 * - Buttons[9]: Start (Menu)
 * - Buttons[12]: D-Pad Up (Fin Pitch Up)
 * - Buttons[13]: D-Pad Down (Fin Pitch Down)
 * - Buttons[14]: D-Pad Left (Fin Yaw Left)
 * - Buttons[15]: D-Pad Right (Fin Yaw Right)
 */
export class GamepadManager {
  private prevButtonStates: boolean[] = [];

  public poll(): Partial<ControlInputState> | null {
    const gamepads = navigator.getGamepads ? navigator.getGamepads() : [];
    let gp: Gamepad | null = null;

    for (let i = 0; i < gamepads.length; i++) {
      if (gamepads[i] && gamepads[i]?.connected) {
        gp = gamepads[i];
        break;
      }
    }

    if (!gp) {
      return null;
    }

    const dead = (val: number) => MathUtils.deadzone(val, 0.15);
    const isPressed = (index: number): boolean => {
      const b = gp!.buttons[index];
      return typeof b === 'object' ? b.pressed : b === 1.0;
    };

    const getTrigger = (index: number): number => {
      const b = gp!.buttons[index];
      return typeof b === 'object' ? b.value : (b ? 1.0 : 0.0);
    };

    // Edge-triggered button presses (single frame trigger)
    const isEdgePressed = (index: number): boolean => {
      const curr = isPressed(index);
      const prev = !!this.prevButtonStates[index];
      this.prevButtonStates[index] = curr;
      return curr && !prev;
    };

    const dpadY = (isPressed(12) ? 1 : 0) - (isPressed(13) ? 1 : 0);
    const dpadX = (isPressed(15) ? 1 : 0) - (isPressed(14) ? 1 : 0);

    return {
      rotationYaw: dead(gp.axes[0]),
      rotationPitch: -dead(gp.axes[1]),
      cameraAzimuth: dead(gp.axes[2]),
      cameraElevation: dead(gp.axes[3]),

      throttleDown: getTrigger(6),
      throttleUp: getTrigger(7),

      prevSystem: isEdgePressed(4),
      nextSystem: isEdgePressed(5),

      finPitch: dpadY,
      finYaw: dpadX,

      stageSeparate: isEdgePressed(0),
      payloadEject: isEdgePressed(1),
      resetPosition: isEdgePressed(2),
      autoSequence: isEdgePressed(3),

      toggleTelemetry: isEdgePressed(8),
      startMenu: isEdgePressed(9),

      gamepadConnected: true,
      gamepadId: gp.id
    };
  }
}
