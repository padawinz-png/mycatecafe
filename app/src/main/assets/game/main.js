import { G, boot, step, persist, on, log, offline } from './game.js';
import { native } from './native.js';
import { view, render, edgeScroll } from './scene.js';
import './capsules.js';
import { $, hud, toast, welcome, showHeld, openSheet, goBack, closeModal, sheetOpen, refresh, act } from './ui.js';
import { perf, checkUpdate, setSimulator } from './debug.js';

addEventListener('error', (e) => log(`ERROR ${e.message} (${(e.filename || '').split('/').pop()}:${e.lineno})`));
addEventListener('unhandledrejection', (e) => log(`ERROR ${e.reason?.message || e.reason}`));

const STEP = 1 / 30;
setSimulator((seconds) => { for (let t = 0; t < seconds; t += STEP) step(STEP); });

const insets = (i) => { document.documentElement.style.setProperty('--top', `${i.top}px`); document.documentElement.style.setProperty('--bottom', `${i.bottom}px`); };
native.on('insets', insets);
insets(native.info().insets || { top: 0, bottom: 0 });

const away = boot();
log(`Started ${native.info().versionName}`);
hud();
if (away) welcome(away);
if (!G.save.tips.start) { G.save.tips.start = 1; setTimeout(() => toast('Tap the bubbles to help guests and cats'), 1200); }
checkUpdate(true);

let last = performance.now(), acc = 0, frames = 0, since = last, saveT = 0;
function frame(now) {
  const dt = Math.min(.1, (now - last) / 1000); last = now;
  const t0 = performance.now();
  if (!G.editing && !G.flags.paused) { acc += dt * G.flags.speed; while (acc >= STEP) { step(STEP); acc -= STEP; } }
  if (!sheetOpen()) { edgeScroll(dt); render(dt); }
  perf.ms = perf.ms * .9 + (performance.now() - t0) * .1; frames++;
  if (now - since > 500) { perf.fps = Math.round(frames * 1000 / (now - since)); frames = 0; since = now; if (G.flags.fps) $('fps').textContent = `${perf.fps} fps  ${perf.ms.toFixed(1)} ms\n${G.rooms[G.save.room].actors.length} actors  ${view.tile.toFixed(0)}px tiles`; }
  if ((saveT += dt) > 10) { saveT = 0; persist(); }
  requestAnimationFrame(frame);
}
document.fonts.load('800 20px "Baloo 2"').finally(() => requestAnimationFrame(frame));

let hiddenAt = 0;
document.addEventListener('visibilitychange', () => {
  if (document.hidden) { hiddenAt = Date.now(); persist(); } else if (hiddenAt) { const o = offline((Date.now() - hiddenAt) / 1000); hiddenAt = 0; last = performance.now(); if (o) welcome(o); }
});
on('room', () => { if (view.held) { view.held = null; showHeld(); } });

/** Android back button. Returns false when there is nothing left to close. */
window.onBack = () => {
  if (!$('modal').hidden) closeModal(); else if (sheetOpen()) goBack(); else if (view.look) { view.look = null; refresh(); } else if (G.editing) document.querySelector('[data-act=done]').click(); else return false;
  return true;
};
act('debug', () => openSheet('debug'));
window.game = { G, view, step };
