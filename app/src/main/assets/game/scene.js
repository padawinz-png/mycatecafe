// Draws the current room on a canvas and handles touches on it.
import { G, on, emit, canPlace, foot, doorOf, serve, careFor, visitor, brewTime, layoutChanged } from './game.js';
import { CATS, GUESTS, FURN, BARISTA, WALLPAPERS, FLOORS, COLS } from './data.js';
import * as Art from './art.js';
import { sfx } from './audio.js';
import { native } from './native.js';

const cv = document.getElementById('scene'), cx = cv.getContext('2d');
const WALL = 2.1; // wall height in tiles
export const view = { tile: 50, scroll: 0, max: 0, dpr: 1, held: null, w: 0, h: 0 };
let floats = [];

// ---------------------------------------------------------------- sprites

const sprites = new Map();
/** Returns a canvas once the SVG has been decoded, or null while it loads. Sprites are drawn at the exact size they are shown. */
function sprite(key, draw, box, px = view.tile * view.dpr, sticker = false) {
  const k = `${key}@${Math.round(px)}${sticker ? 's' : ''}`;
  let e = sprites.get(k);
  if (!e) {
    e = { ready: null }; sprites.set(k, e);
    const img = new Image();
    img.onload = () => {
      const pad = sticker ? Math.ceil(px * .07) : 0, c = document.createElement('canvas'), s = px / 100, w = Math.ceil(box[2] * s), h = Math.ceil(box[3] * s);
      c.width = w + pad * 2; c.height = h + pad * 2; const x = c.getContext('2d');
      if (sticker) {
        for (let i = 0; i < 20; i++) { const a = i / 20 * Math.PI * 2; x.drawImage(img, pad + Math.cos(a) * pad, pad + Math.sin(a) * pad, w, h); }
        x.globalCompositeOperation = 'source-in'; x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.globalCompositeOperation = 'source-over';
      }
      x.drawImage(img, pad, pad, w, h); c.pad = pad; e.ready = c;
    };
    img.onerror = () => { throw new Error(`Art failed to load: ${key}`); };
    img.src = Art.uri(draw());
  }
  return e.ready;
}
export const clearSprites = () => { sprites.clear(); backdrops.clear(); };
export const spriteCount = () => sprites.size;

function blit(ctx, spr, box, x, y, tile, { flip = false, squash = 1, rot = 0, axis = 0 } = {}) {
  if (!spr) return;
  const s = tile / 100, pad = spr.pad / view.dpr;
  ctx.save(); ctx.translate(x + axis, y);
  if (flip) ctx.scale(-1, 1);
  if (rot) ctx.rotate(rot);
  if (squash !== 1) ctx.scale(2 - squash, squash);
  ctx.drawImage(spr, box[0] * s - axis - pad, box[1] * s - pad, box[2] * s + pad * 2, box[3] * s + pad * 2);
  ctx.restore();
}
const furnSprite = (id, px, st) => sprite(`f:${id}`, () => Art.furniture(id), Art.furnBox(id), px, st);

// ---------------------------------------------------------------- room backdrop

const backdrops = new Map();
function backdrop(room, tile, dpr) {
  const px = tile * dpr, key = `${room.wall}|${room.floor}|${room.rows}|${px.toFixed(2)}`;
  if (backdrops.has(key)) return backdrops.get(key);
  if (backdrops.size > 12) backdrops.clear();
  const c = document.createElement('canvas'); c.width = Math.ceil(COLS * px); c.height = Math.ceil((room.rows + WALL) * px);
  const x = c.getContext('2d'); x.scale(px / 100, px / 100);
  const w = WALLPAPERS.find((i) => i.id === room.wall), f = FLOORS.find((i) => i.id === room.floor), H = WALL * 100, W = COLS * 100;
  x.fillStyle = w.a; x.fillRect(0, 0, W, H); x.fillStyle = w.b;
  if (w.kind === 'stripe') for (let i = 0; i < W; i += 80) x.fillRect(i, 0, 40, H);
  else if (w.kind === 'dot') for (let j = 0; j < 5; j++) for (let i = 0; i < 16; i++) { x.beginPath(); x.arc(i * 50 + (j % 2) * 25, j * 34 + 16, 7, 0, 7); x.fill(); }
  else if (w.kind === 'cloud') for (const [i, j, k] of [[90, 60, 1], [330, 100, 1.2], [560, 50, 1], [220, 30, .7], [660, 120, .8]]) { x.beginPath(); x.ellipse(i, j, 44 * k, 15 * k, 0, 0, 7); x.ellipse(i - 10 * k, j - 12 * k, 20 * k, 16 * k, 0, 0, 7); x.ellipse(i + 14 * k, j - 9 * k, 16 * k, 13 * k, 0, 0, 7); x.fill(); }
  else if (w.kind === 'heart') for (let j = 0; j < 4; j++) for (let i = 0; i < 12; i++) { x.save(); x.translate(i * 70 + (j % 2) * 35, j * 44 + 24); x.scale(.7, .7); x.fill(new Path2D('M0,16 C-30,-4 -18,-24 -6,-18 Q-1,-16 0,-10 Q1,-16 6,-18 C18,-24 30,-4 0,16Z')); x.restore(); }
  else if (w.kind === 'hedge') for (let j = 0; j < 5; j++) for (let i = 0; i < 15; i++) { x.beginPath(); x.arc(i * 52 + (j % 2) * 26, j * 40 + 26, 20, Math.PI, 0); x.fill(); }
  else if (w.kind === 'star') for (let i = 0; i < 26; i++) x.fill(new Path2D(starPath((i * 137) % W, (i * 61) % 150 + 8, 5 + (i % 3) * 3)));
  x.lineWidth = 7; x.strokeStyle = Art.INK;
  x.fillStyle = w.base; x.fillRect(-10, H - 58, W + 20, 58); x.beginPath(); x.moveTo(0, H - 58); x.lineTo(W, H - 58); x.stroke();
  for (let r = 0; r < room.rows; r++) for (let i = 0; i < COLS; i++) {
    x.fillStyle = (r + i) % 2 ? f.b : f.a; x.fillRect(i * 100, H + r * 100, 101, 101);
    if ((r * 3 + i * 5) % 7 === 0) { x.save(); x.translate(i * 100 + 50, H + r * 100 + 52); x.fillStyle = f.deco; x.globalAlpha = .55; for (const [a, b, q] of [[0, 6, 9], [-11, -3, 4], [-4, -10, 4], [4, -10, 4], [11, -3, 4]]) { x.beginPath(); x.arc(a, b, q, 0, 7); x.fill(); } x.restore(); }
  }
  x.fillStyle = 'rgba(91,42,76,.1)'; x.fillRect(0, H, W, 16);
  x.lineWidth = 5; x.beginPath(); x.moveTo(0, H); x.lineTo(W, H); x.stroke();
  // door mat
  const d = 3 * 100, y = H + (room.rows - 1) * 100; x.lineWidth = 6; x.fillStyle = '#ff9db5'; x.beginPath(); x.roundRect(d + 6, y + 50, 88, 44, 14); x.fill(); x.stroke();
  x.fillStyle = '#fff'; for (const [a, b, q] of [[0, 5, 8], [-11, -3, 4], [-4, -9, 4], [4, -9, 4], [11, -3, 4]]) { x.beginPath(); x.arc(d + 50 + a, y + 73 + b, q, 0, 7); x.fill(); }
  backdrops.set(key, c);
  return c;
}
const starPath = (x, y, r) => { let d = ''; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r * .45 : r; d += `${i ? 'L' : 'M'}${x + q * Math.cos(a)},${y + q * Math.sin(a)}`; } return `${d}Z`; };

// ---------------------------------------------------------------- drawing

const HOP = { flip: false };
function drawActor(ctx, a, T, oy, px) {
  let pose = a.pose, bob = 0, squash = 1, rot = 0;
  if (a.type === 'cat') {
    if (pose === 'walk') pose = Math.floor(a.anim * 7) % 2 ? 'walk1' : 'walk2';
    else if (pose === 'sit') pose = a.happy > 0 ? 'happy' : (a.anim % 4.3) < .14 ? 'blink' : 'sit';
    if (a.happy > 0 && pose === 'happy') bob = Math.abs(Math.sin(a.anim * 9)) * .09;
    if (pose === 'sleep') squash = 1 + Math.sin(a.anim * 1.8) * .012;
  } else {
    pose = a.happy > 0 ? 'happy' : 'sit';
    if (a.path?.length) { bob = Math.abs(Math.sin(a.anim * 9)) * .13; rot = Math.sin(a.anim * 9) * .06; }
  }
  const key = a.type === 'cat' ? `c:${a.cat}:${pose}` : `g:${a.look}:${pose}`;
  const spr = sprite(key, () => a.type === 'cat' ? Art.cat(CATS[a.cat], pose) : Art.guest(GUESTS[a.look], pose), Art.CAT_BOX, px);
  HOP.flip = a.flip;
  blit(ctx, spr, Art.CAT_BOX, a.x * T, oy + (a.y - (a.lift || 0) - bob) * T, T, { flip: a.flip, squash, rot });
}

function drawRoom(ctx, id, T, dpr, { held = null, bubbles = true, actors = true } = {}) {
  const room = G.save.rooms[id], live = G.rooms[id], px = T * dpr, oy = WALL * T;
  ctx.drawImage(backdrop(room, T, dpr), 0, 0, COLS * T, (room.rows + WALL) * T);
  const put = (i) => { const { w, h } = foot(i), box = Art.furnBox(i.id), wall = FURN[i.id].layer === 'wall'; blit(ctx, furnSprite(i.id, px), box, i.x * T, wall ? oy - .56 * T : oy + (i.y + h) * T, T, { flip: i.flip, axis: i.flip ? w * T / 2 : 0 }); };
  const items = room.items.filter((i) => i.uid !== held?.uid);
  for (const i of items) if (FURN[i.id].layer === 'wall') put(i);
  for (const i of items) if (FURN[i.id].layer === 'rug') put(i);
  if (G.editing && held !== null || G.flags.grid) grid(ctx, room, T, oy);
  const list = items.filter((i) => FURN[i.id].layer === 'floor').map((i) => ({ z: i.y + foot(i).h, i }));
  const counter = items.find((i) => i.id === 'counter');
  if (counter) list.push({ z: counter.y + 2 - .001, barista: counter });
  if (actors) for (const a of live.actors) if (!(G.editing && a.type === 'guest')) list.push({ z: a.on ? a.y + .001 : a.y, a });
  list.sort((p, q) => p.z - q.z);
  for (const e of list) {
    if (e.i) put(e.i);
    else if (e.a) drawActor(ctx, e.a, T, oy, px);
    else { const busy = live.actors.some((a) => a.state === 'brew'), t = performance.now() / 1000, pose = busy ? 'happy' : t % 4 < .14 ? 'blink' : 'sit'; blit(ctx, sprite(`b:${pose}`, () => Art.cat(BARISTA, pose), Art.CAT_BOX, px), Art.CAT_BOX, (e.barista.x + 1.95) * T, oy + (e.barista.y + 2 - .98 - (busy ? Math.abs(Math.sin(t * 8)) * .06 : 0)) * T, T); }
  }
  if (G.flags.boxes) for (const i of room.items) { const { w, h } = foot(i); ctx.strokeStyle = { floor: '#e0245e', rug: '#2f8a5b', wall: '#1f6fb5' }[FURN[i.id].layer]; ctx.lineWidth = 2; ctx.strokeRect(i.x * T + 2, FURN[i.id].layer === 'wall' ? oy - 1.6 * T : oy + i.y * T + 2, w * T - 4, h * T - 4); }
  if (G.flags.paths) for (const a of live.actors) if (a.path?.length) { ctx.strokeStyle = a.type === 'cat' ? '#ff4f72' : '#1f6fb5'; ctx.lineWidth = 3; ctx.setLineDash([5, 5]); ctx.beginPath(); ctx.moveTo(a.x * T, oy + a.y * T); for (const p of a.path) ctx.lineTo(p.x * T, oy + p.y * T); ctx.stroke(); ctx.setLineDash([]); }
  if (bubbles && !G.editing) for (const a of live.actors) bubble(ctx, a, T, oy, px);
}

const iconSprite = (n, T) => sprite(`i:${n}`, Art.ICON[n], [0, 0, 100, 100], T * view.dpr * .46);
function bubbleOf(a) {
  if (a.visitor) return a.state === 'walk' ? null : 'gift';
  if (a.type === 'cat') return a.state === 'walk' || a.state === 'hop' ? null : a.need === 'fish' ? 'fish' : a.need ? 'heart' : null;
  return a.state === 'order' || a.state === 'brew' || a.state === 'eat' ? a.order : null;
}
const bubblePos = (a) => ({ x: a.x, y: a.y - (a.lift || 0) - (a.pose === 'sleep' ? 1.55 : 2.15) });
function bubble(ctx, a, T, oy) {
  const n = bubbleOf(a); if (!n || (a.state === 'eat')) return;
  const p = bubblePos(a), wob = Math.sin(a.anim * 3) * .03, x = Math.max(.42, Math.min(COLS - .42, p.x)) * T, y = Math.max(oy + (p.y + wob) * T, .45 * T), r = .37 * T;
  ctx.lineWidth = .065 * T; ctx.strokeStyle = Art.INK; ctx.fillStyle = a.visitor ? '#ffe27a' : '#fff'; ctx.lineJoin = 'round';
  ctx.beginPath(); ctx.arc(x, y, r, Math.PI * .62, Math.PI * 2.38); ctx.lineTo(x, y + r * 1.45); ctx.closePath(); ctx.stroke(); ctx.fill();
  if (a.state === 'brew') { ctx.strokeStyle = '#4ecf8f'; ctx.lineWidth = .09 * T; ctx.beginPath(); ctx.arc(x, y, r * .84, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * (1 - a.t / a.brew)); ctx.stroke(); }
  if (a.state === 'order' && a.t < 15) { ctx.strokeStyle = '#ff6b86'; ctx.lineWidth = .06 * T; ctx.beginPath(); ctx.arc(x, y, r * .87, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * a.t / 15); ctx.stroke(); }
  const s = iconSprite(n, T); if (s) ctx.drawImage(s, x - .23 * T, y - .23 * T, .46 * T, .46 * T);
}
function grid(ctx, room, T, oy) {
  ctx.strokeStyle = '#ff9db5'; ctx.lineWidth = 2; ctx.setLineDash([7, 7]); ctx.beginPath();
  for (let i = 1; i < COLS; i++) { ctx.moveTo(i * T, oy); ctx.lineTo(i * T, oy + room.rows * T); }
  for (let r = 1; r < room.rows; r++) { ctx.moveTo(0, oy + r * T); ctx.lineTo(COLS * T, oy + r * T); }
  ctx.stroke(); ctx.setLineDash([]);
}
function drawHeld(ctx, T, oy, px) {
  const h = view.held, d = FURN[h.id], { w, h: fh } = foot(h), ok = canPlace(G.save.room, h), wall = d.layer === 'wall', box = Art.furnBox(h.id);
  for (let y = 0; y < fh; y++) for (let x = 0; x < w; x++) {
    ctx.fillStyle = ok ? 'rgba(100,220,150,.6)' : 'rgba(255,90,120,.6)'; ctx.strokeStyle = ok ? '#3fb877' : '#e0456a'; ctx.lineWidth = 3; ctx.beginPath();
    ctx.roundRect((h.x + x) * T + 3, wall ? oy - 1.62 * T : oy + (h.y + y) * T + 3, T - 6, T - 6, T * .15); ctx.fill(); ctx.stroke();
  }
  const X = (h.dx ?? h.x) * T, Y = wall ? oy - .56 * T : oy + ((h.dy ?? h.y) + fh) * T;
  ctx.save(); ctx.shadowColor = 'rgba(91,42,76,.35)'; ctx.shadowBlur = 10; ctx.shadowOffsetY = 6 * view.dpr;
  blit(ctx, furnSprite(h.id, px, true), box, X, Y - .1 * T, T, { flip: h.flip, axis: w * T / 2, rot: view.dragging ? -.05 : Math.sin(performance.now() / 260) * .015 });
  ctx.restore();
}

export function render(dt) {
  const T = view.tile, room = G.save.rooms[G.save.room];
  view.max = Math.max(0, (room.rows + WALL) * T - view.h);
  view.scroll = Math.max(0, Math.min(view.max, view.scroll));
  cx.setTransform(view.dpr, 0, 0, view.dpr, 0, Math.round(-view.scroll * view.dpr));
  drawRoom(cx, G.save.room, T, view.dpr, { held: view.held || (G.editing ? {} : null) });
  const oy = WALL * T;
  if (view.held) drawHeld(cx, T, oy, T * view.dpr);
  floats = floats.filter((f) => (f.t += dt) < 1.3);
  for (const f of floats) if (f.room === G.save.room) {
    const y = oy + (f.y - f.t * .7) * T; cx.globalAlpha = Math.min(1, (1.3 - f.t) * 2.5);
    cx.font = `800 ${T * .42}px "Baloo 2"`; cx.textBaseline = 'middle'; cx.lineWidth = T * .13; cx.strokeStyle = Art.INK; cx.lineJoin = 'round'; cx.fillStyle = '#fff';
    const s = iconSprite(f.icon, T); if (s) cx.drawImage(s, f.x * T - .5 * T, y - .23 * T, .46 * T, .46 * T);
    cx.strokeText(f.text, f.x * T, y); cx.fillText(f.text, f.x * T, y); cx.globalAlpha = 1;
  }
}
on('float', (f) => floats.push({ ...f, t: 0 }));

/** Small picture of a room for the map. Resolves once every sprite has loaded. */
export async function thumb(id, width) {
  const T = width / COLS, room = G.save.rooms[id], c = document.createElement('canvas'), d = view.dpr;
  c.width = width * d; c.height = Math.min(room.rows + WALL, 11) * T * d;
  const x = c.getContext('2d');
  for (let i = 0; i < 40; i++) {
    x.setTransform(d, 0, 0, d, 0, 0); drawRoom(x, id, T, d, { bubbles: false });
    const suffix = `@${Math.round(T * d)}`; if ([...sprites].every(([k, e]) => e.ready || !k.endsWith(suffix))) break;
    await new Promise((r) => setTimeout(r, 25));
  }
  return c;
}

// ---------------------------------------------------------------- layout

const stage = document.getElementById('stage'), frame = document.getElementById('frame');
export function resize() {
  const room = G.save.rooms[G.save.room], b = parseFloat(getComputedStyle(frame).getPropertyValue('--b')) * parseFloat(getComputedStyle(document.documentElement).fontSize) * 2;
  const W = stage.clientWidth - b, H = stage.clientHeight - b; if (W < 50 || H < 50) return;
  view.dpr = Math.min(2.5, window.devicePixelRatio || 1); view.tile = W / COLS; view.w = W; view.h = Math.min(H, (room.rows + WALL) * view.tile);
  cv.style.width = `${view.w}px`; cv.style.height = `${view.h}px`; cv.width = Math.round(view.w * view.dpr); cv.height = Math.round(view.h * view.dpr);
}
new ResizeObserver(() => G.save && resize()).observe(stage);
on('room', () => { view.scroll = 0; resize(); });
on('change', () => { const room = G.save.rooms[G.save.room], want = (room.rows + WALL) * view.tile; if (Math.abs(want - view.shown) > 1) resize(); view.shown = want; });

// ---------------------------------------------------------------- touch

const toRoom = (e) => { const r = cv.getBoundingClientRect(); return { x: (e.clientX - r.left) / view.tile, y: (e.clientY - r.top + view.scroll) / view.tile - WALL }; };
const itemAt = (p) => {
  const items = G.save.rooms[G.save.room].items; let best = null;
  for (const i of items) {
    const { w, h } = foot(i), L = FURN[i.id].layer, tall = -Art.furnBox(i.id)[1] / 100;
    const bottom = L === 'wall' ? -.56 : i.y + h, top = L === 'rug' ? i.y : bottom - Math.max(h, tall - .1);
    if (p.x < i.x || p.x > i.x + w || p.y > bottom || p.y < top) continue;
    const inFoot = L === 'floor' && p.y >= i.y, z = (L === 'floor' ? 100 : L === 'rug' ? 0 : 50) + (inFoot ? 200 : 0) + bottom;
    if (!best || z > best.z) best = { z, i };
  }
  return best?.i;
};
function tap(p) {
  const live = G.rooms[G.save.room];
  if (G.editing) { const it = itemAt(p); if (it && !view.held) emit('pick', it); return; }
  let hit = null, bd = .62;
  for (const a of live.actors) if (bubbleOf(a)) { const b = bubblePos(a), d = Math.hypot(b.x - p.x, Math.max(b.y, .45 - WALL) - p.y); if (d < bd) { bd = d; hit = a; } }
  if (!hit) { bd = .8; for (const a of live.actors) { const h = a.pose === 'sleep' ? .5 : .85, d = Math.hypot(a.x - p.x, (a.y - (a.lift || 0) - h - p.y) * .8); if (d < bd) { bd = d; hit = a; } } }
  if (!hit) return;
  native.buzz();
  if (hit.visitor) { sfx('meow'); emit('meet', hit.cat); }
  else if (hit.type === 'guest') { if (serve(hit)) sfx('pop'); }
  else if (hit.need && bubbleOf(hit)) { if (careFor(hit)) sfx('heart'); }
  else { hit.happy = 2.2; if (hit.pose === 'sleep' && !hit.on) hit.pose = 'sit'; sfx('meow'); }
}

let ptr = null;
export function snapHeld(p) {
  const h = view.held, { w, h: fh } = foot(h), rows = G.save.rooms[G.save.room].rows, wall = FURN[h.id].layer === 'wall';
  h.dx = Math.max(0, Math.min(COLS - w, p.x - h.gx)); h.dy = wall ? 0 : Math.max(0, Math.min(rows - fh, p.y - h.gy));
  h.x = Math.round(h.dx); h.y = Math.round(h.dy); emit('held');
}
export function endDrag() { const h = view.held; view.dragging = false; if (h) { delete h.dx; delete h.dy; emit('held'); } }
export const pointIn = toRoom;
cv.addEventListener('pointerdown', (e) => {
  if (ptr) return;
  const p = toRoom(e), h = view.held; ptr = { id: e.pointerId, y: e.clientY, x: e.clientX, s: view.scroll, moved: false, p };
  try { cv.setPointerCapture(e.pointerId); } catch { /* synthetic event */ }
  if (h) {
    const { w, h: fh } = foot(h), wall = FURN[h.id].layer === 'wall', tall = -Art.furnBox(h.id)[1] / 100, bottom = wall ? -.5 : h.y + fh;
    if (p.x > h.x - .3 && p.x < h.x + w + .3 && p.y < bottom + .3 && p.y > bottom - Math.max(tall, fh) - .2) { ptr.drag = true; h.gx = p.x - h.x; h.gy = p.y - h.y; }
  }
});
cv.addEventListener('pointermove', (e) => {
  if (!ptr || e.pointerId !== ptr.id) return;
  if (!ptr.moved && Math.hypot(e.clientX - ptr.x, e.clientY - ptr.y) < 8) return;
  ptr.moved = true;
  if (ptr.drag && view.held) { view.dragging = true; ptr.e = e; snapHeld(toRoom(e)); } else view.scroll = ptr.s - (e.clientY - ptr.y);
  if (view.held) emit('held');
});
const release = (e) => { if (!ptr || e.pointerId !== ptr.id) return; const q = ptr; ptr = null; if (q.drag) endDrag(); else if (!q.moved && e.type === 'pointerup') tap(q.p); };
cv.addEventListener('pointerup', release); cv.addEventListener('pointercancel', release);
/** Scrolls the room when a held piece is dragged to the edge. */
export function edgeScroll(dt) {
  if (!view.dragging || !ptr?.e) return; const r = cv.getBoundingClientRect(), y = ptr.e.clientY;
  const v = y > r.bottom - 40 ? 1 : y < r.top + 40 ? -1 : 0; if (v) { view.scroll = Math.max(0, Math.min(view.max, view.scroll + v * dt * 260)); snapHeld(toRoom(ptr.e)); }
}
export { WALL, layoutChanged, doorOf, visitor, brewTime };
