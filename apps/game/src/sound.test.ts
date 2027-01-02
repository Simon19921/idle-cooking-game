import { expect, test, vi } from 'vitest';
import { type Sound, soundOf, Sounds } from './sound.ts';

/** An audio context that only counts what it is asked to play. */
function fake() {
  let started = 0;
  const node = (): object => ({ connect: (to: unknown) => to, start: () => started++, stop: () => undefined, frequency: {}, gain: { setValueAtTime: () => undefined, exponentialRampToValueAtTime: () => undefined } });
  const context = { state: 'running', currentTime: 0, sampleRate: 8000, destination: {}, createOscillator: node, createGain: node, createBiquadFilter: node, createBufferSource: node, createBuffer: (_: number, n: number) => ({ getChannelData: () => new Float32Array(n) }) };
  return { open: vi.fn(() => context as unknown as AudioContext), get started() { return started; } };
}

test('off, nothing plays and no audio is even opened; on, every sound plays', () => {
  const f = fake();
  const s = new Sounds(false, f.open);
  s.play('coin');
  expect(f.open).not.toHaveBeenCalled();
  s.on = true;
  for (const sound of ['coin', 'paper', 'stamp'] satisfies Sound[]) {
    const before = f.started;
    s.play(sound);
    expect(f.started, sound).toBeGreaterThan(before);
  }
  expect(f.open).toHaveBeenCalledTimes(1);
});

test('a phone without audio plays on in silence', () => {
  const s = new Sounds(true, () => {
    throw new Error('no audio');
  });
  expect(() => s.play('coin')).not.toThrow();
});

test('each action has its sound', () => {
  expect([soundOf({ type: 'tap' }), soundOf({ type: 'buy step', id: 'prep' }), soundOf({ type: 'clean out' })]).toEqual(['coin', 'paper', 'stamp']);
});
