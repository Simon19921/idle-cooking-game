// The game's few sounds, made here from scratch, so that there is no file to load and nobody's recording to license.
// Off until the player turns it on. Cut paper sounds like it is made of: soft wood, paper, a stamp (docs/LOOKS.md).
import type { Action } from '@leftover-lane/rules';

export type Sound = 'coin' | 'paper' | 'stamp';

/** What an action sounds like once the rules accepted it. */
export const soundOf = (action: Action): Sound => (action.type === 'tap' ? 'coin' : action.type === 'clean out' ? 'stamp' : 'paper');

/** One note of soft wood: a tone that dies away at once. */
type Note = { at: number; hz: number; ms: number; loud: number };
const NOTES: Record<Exclude<Sound, 'paper'>, readonly Note[]> = {
  coin: [{ at: 0, hz: 880, ms: 70, loud: 0.12 }, { at: 0.06, hz: 1320, ms: 130, loud: 0.1 }],
  stamp: [{ at: 0, hz: 110, ms: 160, loud: 0.4 }, { at: 0.02, hz: 70, ms: 220, loud: 0.3 }],
};

export class Sounds {
  on: boolean;
  private context: AudioContext | null = null;
  private readonly open: () => AudioContext;

  /** `open` makes the page's audio, only at the first sound: a browser refuses it before a tap. */
  constructor(on: boolean, open: () => AudioContext = () => new AudioContext()) {
    this.on = on;
    this.open = open;
  }

  /** Never throws: a phone without audio plays in silence. */
  play(sound: Sound): void {
    if (!this.on) return;
    try {
      const c = (this.context ??= this.open());
      if (c.state === 'suspended') void c.resume().catch(() => undefined);
      if (sound === 'paper') this.paper(c);
      else for (const n of NOTES[sound]) this.note(c, n);
    } catch {
      this.on = false;
    }
  }

  private note(c: AudioContext, n: Note) {
    const tone = c.createOscillator();
    tone.type = 'triangle';
    tone.frequency.value = n.hz;
    tone.connect(this.fade(c, n.at, n.ms, n.loud));
    tone.start(c.currentTime + n.at);
    tone.stop(c.currentTime + n.at + n.ms / 1000);
  }

  /** A short rustle. */
  private paper(c: AudioContext) {
    const ms = 90;
    const buffer = c.createBuffer(1, Math.ceil((c.sampleRate * ms) / 1000), c.sampleRate);
    const samples = buffer.getChannelData(0);
    for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1;
    const rustle = c.createBufferSource();
    rustle.buffer = buffer;
    const high = c.createBiquadFilter();
    high.type = 'highpass';
    high.frequency.value = 2500;
    rustle.connect(high).connect(this.fade(c, 0, ms, 0.12));
    rustle.start();
  }

  private fade(c: AudioContext, at: number, ms: number, loud: number): GainNode {
    const g = c.createGain();
    g.gain.setValueAtTime(loud, c.currentTime + at);
    g.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + at + ms / 1000);
    g.connect(c.destination);
    return g;
  }
}
