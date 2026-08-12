import { describe, it, expect } from 'vitest';
import { ReplayEngine } from '../src/core/ReplayEngine';

describe('Replay Engine Unit Tests', () => {
  it('should record frames and export valid JSON', () => {
    const replay = ReplayEngine.getInstance();
    replay.startRecording();

    replay.recordFrame(100, { throttleUp: 1.0, rotationPitch: 0.5 });
    replay.recordFrame(200, { throttleUp: 0.8, rotationPitch: 0.0 });
    replay.stopRecording();

    expect(replay.getFrameCount()).toBe(2);

    const json = replay.exportJSON();
    expect(json).toContain('throttleUp');

    const newReplay = ReplayEngine.getInstance();
    const imported = newReplay.importJSON(json);
    expect(imported).toBe(true);
  });
});
