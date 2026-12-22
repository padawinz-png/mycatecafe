// Tiny synthesised sound effects, so the app ships without audio files.
import { G } from './game.js';
let ctx;
function tone(freq, start, len, type = 'sine', vol = .12, to = freq) {
  const o = ctx.createOscillator(), g = ctx.createGain(), t = ctx.currentTime + start;
  o.type = type; o.frequency.setValueAtTime(freq, t); o.frequency.exponentialRampToValueAtTime(to, t + len);
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .012); g.gain.exponentialRampToValueAtTime(.0001, t + len);
  o.connect(g).connect(ctx.destination); o.start(t); o.stop(t + len + .02);
}
const SOUNDS = {
  tap: () => tone(520, 0, .07, 'triangle', .07, 640),
  pop: () => tone(380, 0, .12, 'sine', .14, 820),
  coin: () => { tone(988, 0, .09, 'square', .035); tone(1319, .07, .2, 'square', .035); },
  heart: () => { tone(660, 0, .12, 'sine', .1); tone(880, .09, .2, 'sine', .1); },
  place: () => { tone(240, 0, .1, 'triangle', .18, 150); tone(520, .06, .1, 'sine', .08); },
  no: () => tone(220, 0, .18, 'triangle', .12, 150),
  meow: () => { tone(560, 0, .14, 'triangle', .1, 860); tone(860, .13, .24, 'triangle', .1, 480); },
  fanfare: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, i * .1, .28, 'triangle', .11)),
};
export function sfx(name) {
  if (!G.save.settings.sound) return;
  try { ctx ||= new AudioContext(); if (ctx.state === 'suspended') ctx.resume(); SOUNDS[name]?.(); } catch { /* no audio device */ }
}
