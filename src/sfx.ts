// Tiny synthesized UI sound effects (Web Audio, no files, no music).
// Browsers only allow audio after a user gesture, so the context is created
// on the first pointer/key press. Everything is short, quiet, and mutable.

const KEY = 'sfx';
let muted = localStorage.getItem(KEY) === 'off';
let ctx: AudioContext | null = null;
let master: GainNode | null = null;
let noiseBuf: AudioBuffer | null = null;
const last: Record<string, number> = {};

function ensure() {
  if (ctx) {
    if (ctx.state === 'suspended') void ctx.resume();
    return;
  }
  ctx = new AudioContext();
  master = ctx.createGain();
  master.gain.value = 0.22;
  master.connect(ctx.destination);
  noiseBuf = ctx.createBuffer(1, ctx.sampleRate * 0.5, ctx.sampleRate);
  const d = noiseBuf.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
}
['pointerdown', 'keydown', 'touchstart'].forEach((e) => window.addEventListener(e, ensure, { passive: true }));

/** Throttle per sound so fast scrolling/hovering never turns into noise. */
function ready(name: string, gapMs: number) {
  if (muted || !ctx || !master || ctx.state !== 'running') return false;
  const now = performance.now();
  if (now - (last[name] ?? 0) < gapMs) return false;
  last[name] = now;
  return true;
}

function tone(type: OscillatorType, f0: number, f1: number, dur: number, vol: number, delay = 0) {
  const t = ctx!.currentTime + delay;
  const o = ctx!.createOscillator();
  const g = ctx!.createGain();
  o.type = type;
  o.frequency.setValueAtTime(f0, t);
  o.frequency.exponentialRampToValueAtTime(f1, t + dur);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(vol, t + 0.008);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(master!);
  o.start(t);
  o.stop(t + dur + 0.02);
}

function noise(dur: number, vol: number, f0: number, f1: number, q = 1.2) {
  const t = ctx!.currentTime;
  const src = ctx!.createBufferSource();
  src.buffer = noiseBuf;
  const bp = ctx!.createBiquadFilter();
  bp.type = 'bandpass';
  bp.Q.value = q;
  bp.frequency.setValueAtTime(f0, t);
  bp.frequency.exponentialRampToValueAtTime(f1, t + dur);
  const g = ctx!.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(vol, t + dur * 0.35);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  src.connect(bp).connect(g).connect(master!);
  src.start(t);
  src.stop(t + dur + 0.02);
}

const jitter = (f: number) => f * (0.94 + Math.random() * 0.12);

export const sfx = {
  /** crisp tick for clicks */
  click() {
    if (!ready('click', 40)) return;
    tone('triangle', jitter(1500), 520, 0.05, 0.5);
    noise(0.03, 0.12, 4000, 2500, 0.8);
  },
  /** soft twinkle when hovering something clickable */
  hover() {
    if (!ready('hover', 70)) return;
    tone('sine', jitter(1250), jitter(1900), 0.07, 0.16);
  },
  /** theme switch: rises for dark (lamp on), falls for light */
  toggle(on: boolean) {
    if (!ready('toggle', 120)) return;
    tone('sine', on ? 420 : 900, on ? 900 : 420, 0.16, 0.35);
    tone('triangle', on ? 840 : 1800, on ? 1800 : 840, 0.12, 0.08, 0.03);
  },
  /** language switch: a quick double tick */
  flip() {
    if (!ready('flip', 120)) return;
    tone('triangle', 1100, 700, 0.05, 0.4);
    tone('triangle', 1400, 900, 0.05, 0.3, 0.07);
  },
  /** avatar takes off */
  whoosh() {
    if (!ready('whoosh', 500)) return;
    noise(0.38, 0.35, 350, 1800, 1.4);
  },
  /** avatar lands */
  thud() {
    if (!ready('thud', 400)) return;
    tone('sine', 150, 55, 0.16, 0.6);
    noise(0.06, 0.1, 900, 400, 0.7);
  },
  /**
   * Water drip for the About "loading" counter: a sine that sweeps sharply up
   * (the "bloop") plus a tiny delayed plip. `progress` 0..1 lifts the pitch a
   * little, like a vessel filling; `full` adds a deeper, rounder final drop.
   */
  drip(progress: number, full = false) {
    if (!ready(full ? 'dripFull' : 'drip', full ? 600 : 110)) return;
    const t = ctx!.currentTime;
    const base = jitter(full ? 380 : 520 + progress * 480);
    const o = ctx!.createOscillator();
    const g = ctx!.createGain();
    o.type = 'sine';
    o.frequency.setValueAtTime(base, t);
    o.frequency.exponentialRampToValueAtTime(base * (full ? 3.2 : 2.6), t + (full ? 0.07 : 0.045));
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(full ? 0.55 : 0.38, t + 0.004);
    g.gain.exponentialRampToValueAtTime(0.0001, t + (full ? 0.2 : 0.11));
    o.connect(g).connect(master!);
    o.start(t);
    o.stop(t + 0.25);
    tone('sine', base * 1.9, base * 3, 0.035, full ? 0.14 : 0.09, full ? 0.09 : 0.055);
    if (full) tone('sine', base * 1.5, base * 2.4, 0.05, 0.07, 0.2);
  },
  isMuted: () => muted,
  setMuted(m: boolean) {
    muted = m;
    localStorage.setItem(KEY, m ? 'off' : 'on');
  },
};
