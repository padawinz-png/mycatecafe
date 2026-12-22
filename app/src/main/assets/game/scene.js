// Draws the current room on a canvas and handles touches on it.
import { G, on, emit, canPlace, foot, doorOf, serve, careFor, visitor, brewTime, layoutChanged, faceOf, saved, tuckIn, pet } from './game.js';
import { CATS, GUESTS, FURN, BARISTA, WALLPAPERS, FLOORS, START_COLS } from './data.js';
import * as Art from './art.js';
import { sfx } from './audio.js';
import { native } from './native.js';

const cv = document.getElementById('scene'), cx = cv.getContext('2d');
const WALL = 2.1; // wall height in tiles
/** `base` is the size of a tile at normal zoom. `x` and `y` are the top left corner of what is on screen, in pixels of the whole cafe. */
export const view = { base: 50, zoom: 1, tile: 50, x: 0, y: 0, dpr: 1, held: null, w: 0, h: 0 };
const cafe = () => G.save.rooms[G.save.room];
let floats = [];

// ---------------------------------------------------------------- sprites

const sprites = new Map();
/** Returns a canvas once the SVG has been decoded, or null while it loads. Sprites are made for normal zoom and scaled from there. */
function sprite(key, draw, box, px = view.base * view.dpr) {
  const k = `${key}@${Math.round(px)}`;
  let e = sprites.get(k);
  if (!e) {
    if (sprites.size > 260) trim();
    e = { ready: null, used: 0 }; sprites.set(k, e);
    const img = new Image();
    img.onload = () => {
      const c = document.createElement('canvas'), s = px / 100;
      c.width = Math.ceil(box[2] * s); c.height = Math.ceil(box[3] * s); c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); e.ready = c;
    };
    img.onerror = () => { throw new Error(`Art failed to load: ${key}`); };
    img.src = Art.uri(draw());
  }
  e.used = performance.now();
  return e.ready || sprites.get(`${key}@${Math.round(view.base * view.dpr)}`)?.ready;
}
/** Every cat has many faces, so pictures that were not needed for a while are dropped. */
function trim() { const old = performance.now() - 15000; for (const [k, e] of sprites) if (e.used < old) sprites.delete(k); }
export const clearSprites = () => { sprites.clear(); backdrops.clear(); };
export const spriteCount = () => sprites.size;

function blit(ctx, spr, box, x, y, tile, { flip = false, squash = 1, rot = 0, axis = 0 } = {}) {
  if (!spr) return;
  const s = tile / 100;
  ctx.save(); ctx.translate(x + axis, y);
  if (flip) ctx.scale(-1, 1);
  if (rot) ctx.rotate(rot);
  if (squash !== 1) ctx.scale(2 - squash, squash);
  ctx.drawImage(spr, box[0] * s - axis, box[1] * s, box[2] * s, box[3] * s);
  ctx.restore();
}
const furnSprite = (id, px) => sprite(`f:${id}`, () => Art.furniture(id), Art.furnBox(id), px);

// ---------------------------------------------------------------- room backdrop

// The floor and wall are painted in blocks, because one picture of the largest cafe would be too big for some phones.
const backdrops = new Map(), BLOCK_W = 7, BLOCK_H = 5;
function drawBackdrop(ctx, room, T, px, seen) {
  const W = room.cols, H = room.rows + WALL;
  for (let j = 0; j * BLOCK_H < H; j++) for (let i = 0; i * BLOCK_W < W; i++) {
    const x = i * BLOCK_W, y = j * BLOCK_H, w = Math.min(BLOCK_W, W - x), h = Math.min(BLOCK_H, H - y);
    if (x > seen.x1 || x + w < seen.x0 || y > seen.y1 + WALL || y + h < seen.y0 + WALL) continue;
    const key = `${room.wall}|${room.floor}|${W}|${room.rows}|${i}|${j}|${px.toFixed(2)}`; let c = backdrops.get(key);
    if (!c) {
      if (backdrops.size > 40) backdrops.clear();
      c = document.createElement('canvas'); c.width = Math.ceil(w * px); c.height = Math.ceil(h * px);
      const q = c.getContext('2d'); q.scale(px / 100, px / 100); q.translate(-x * 100, -y * 100); paint(q, room); backdrops.set(key, c);
    }
    ctx.drawImage(c, x * T, y * T, c.width / px * T, c.height / px * T);
  }
}
function paint(x, room) {
  const COLS = room.cols, w = WALLPAPERS.find((i) => i.id === room.wall), f = FLOORS.find((i) => i.id === room.floor), H = WALL * 100, W = COLS * 100;
  x.lineCap = x.lineJoin = 'round';
  x.fillStyle = w.a; x.fillRect(0, 0, W, H); x.fillStyle = w.b;
  if (w.kind === 'stripe') for (let i = 0; i < W; i += 80) x.fillRect(i, 0, 40, H);
  else if (w.kind === 'dot') for (let j = 0; j < 5; j++) for (let i = 0; i <= W / 50; i++) { x.beginPath(); x.arc(i * 50 + (j % 2) * 25, j * 34 + 16, 6, 0, 7); x.fill(); }
  else if (w.kind === 'cloud') for (let o = 0; o < W; o += 700) for (const [a, j, k] of [[90, 60, 1], [330, 100, 1.2], [560, 50, 1], [220, 30, .7], [660, 120, .8]]) { const i = a + o; x.beginPath(); x.ellipse(i, j, 44 * k, 15 * k, 0, 0, 7); x.ellipse(i - 10 * k, j - 12 * k, 20 * k, 16 * k, 0, 0, 7); x.ellipse(i + 14 * k, j - 9 * k, 16 * k, 13 * k, 0, 0, 7); x.fill(); }
  else if (w.kind === 'heart') for (let j = 0; j < 4; j++) for (let i = 0; i <= W / 70; i++) { x.save(); x.translate(i * 70 + (j % 2) * 35, j * 44 + 24); x.scale(.6, .6); x.fill(new Path2D('M0,16 C-30,-4 -18,-24 -6,-18 Q-1,-16 0,-10 Q1,-16 6,-18 C18,-24 30,-4 0,16Z')); x.restore(); }
  else if (w.kind === 'hedge') for (let j = 0; j < 5; j++) for (let i = 0; i <= W / 52; i++) { x.beginPath(); x.arc(i * 52 + (j % 2) * 26, j * 40 + 26, 20, Math.PI, 0); x.fill(); }
  else if (w.kind === 'star') for (let i = 0; i < W / 27; i++) x.fill(new Path2D(starPath((i * 137) % W, (i * 61) % 150 + 8, 4 + (i % 3) * 3)));
  const stroke = (color, width, draw) => { x.strokeStyle = color; x.lineWidth = width; x.beginPath(); draw(); x.stroke(); };
  const lines = (color, width, list) => stroke(color, width, () => { for (const [a, b, d, e] of list) { x.moveTo(a, b); x.lineTo(d, e); } });
  // Panelling along the bottom of the wall.
  x.fillStyle = w.base; x.fillRect(0, H - 58, W, 58);
  lines('#dfd2bf', 2.4, Array.from({ length: W / 50 }, (_, i) => [25 + i * 50, H - 48, 25 + i * 50, H - 6]));
  lines(Art.INK, 3.6, [[0, H - 58, W, H - 58]]);
  const F = room.rows * 100;
  x.fillStyle = f.a; x.fillRect(0, H, W, F);
  if (f.kind === 'plank') {
    const list = []; for (let r = 0; r * 66 < F; r++) { const y = H + r * 66; list.push([0, y, W, y]); for (let o = 0; o < W; o += 350) { const s = ((r * 263) % 350) + o; list.push([s, y, s, Math.min(H + F, y + 66)]); } }
    lines(f.b, 2.8, list);
  } else if (f.kind === 'tile') { x.fillStyle = f.b; for (let r = 0; r < room.rows; r++) for (let i = r % 2; i < COLS; i += 2) x.fillRect(i * 100, H + r * 100, 100, 100); }
  else stroke(f.b, 4, () => { for (let i = 0; i < room.rows * COLS * 1.3; i++) { const a = (i * 211) % (W - 40) + 14, b = H + 24 + (i * 89) % (F - 40); x.moveTo(a, b); x.lineTo(a + 4, b + 12); x.lineTo(a + 10, b - 2); x.moveTo(a + 4, b + 12); x.lineTo(a + 17, b + 3); } });
  lines(Art.INK, 3.6, [[0, H, W, H]]);
  // door mat
  const d = 3 * 100, y = H + F - 100; x.fillStyle = '#ee9d92'; x.beginPath(); x.roundRect(d + 6, y + 50, 88, 44, 10); x.fill(); x.strokeStyle = Art.INK; x.lineWidth = 3.8; x.stroke();
  x.fillStyle = '#fff6e8'; for (const [a, b, q] of [[0, 5, 8], [-11, -3, 4], [-4, -9, 4], [4, -9, 4], [11, -3, 4]]) { x.beginPath(); x.arc(d + 50 + a, y + 73 + b, q, 0, 7); x.fill(); }
}
const starPath = (x, y, r) => { let d = ''; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r * .45 : r; d += `${i ? 'L' : 'M'}${x + q * Math.cos(a)},${y + q * Math.sin(a)}`; } return `${d}Z`; };

// ---------------------------------------------------------------- drawing

function drawActor(ctx, a, T, oy, px) {
  let pose = a.pose, bob = 0, squash = 1, rot = 0, key, draw, box;
  if (a.type === 'cat') {
    let mood = faceOf(a);
    if (pose === 'walk') pose = Math.floor(a.anim * 7) % 2 ? 'walk1' : 'walk2';
    if (mood === 'neutral' && (a.anim % 4.3) < .14) mood = 'blink';
    if (a.happy > 0 || (a.reactT > 0 && a.react === 'love')) bob = Math.abs(Math.sin(a.anim * 9)) * .09;
    else if (a.state === 'play') { bob = Math.abs(Math.sin(a.anim * 6)) * .16; rot = Math.sin(a.anim * 6) * .07; }
    else if (a.reactT > 0 && a.react === 'surprised') bob = Math.max(0, a.reactT - 1) * .5;
    if (pose === 'sleep') { mood = 'asleep'; squash = 1 + Math.sin(a.anim * 1.8) * .014; } else if (mood === 'tired' || mood === 'content') squash = 1 + Math.sin(a.anim * 2.2) * .01;
    const mirrored = a.flip && (mood === 'asleep' || mood === 'sleepy');
    key = `c:${a.cat}:${pose}:${mood}${mirrored ? ':m' : ''}`; draw = () => Art.cat(CATS[a.cat], pose, mood, mirrored); box = Art.CAT_BOX;
  } else {
    const moving = a.path?.length, mood = a.happy > 0 ? 'happy' : !moving && (a.anim % 4.1) < .14 ? 'blink' : 'neutral';
    pose = moving || !a.on ? (Math.floor(a.anim * 6) % 2 ? 'walk1' : 'walk2') : a.state === 'eat' ? 'drink' : 'seat';
    if (moving) { bob = Math.abs(Math.sin(a.anim * 6 * Math.PI)) * .05; rot = Math.sin(a.anim * 6 * Math.PI) * .025; }
    key = `g:${a.look}:${pose}:${mood}`; draw = () => Art.guest(GUESTS[a.look], pose, mood); box = Art.PERSON_BOX;
  }
  // Keep showing the last picture until the new one is ready, so nobody blinks out of view.
  const spr = sprite(key, draw, box, px); if (spr) a.shown = spr;
  blit(ctx, spr || a.shown, box, a.x * T, oy + (a.y - (a.lift || 0) - bob) * T, T, { flip: a.flip, squash, rot });
}

const ALL = { x0: -9, x1: 99, y0: -9, y1: 99 };
/** `px` is the sprite size and `seen` the part that is on screen, in tiles. */
function drawRoom(ctx, id, T, { px = view.base * view.dpr, seen = ALL, held = null, bubbles = true, actors = true } = {}) {
  const room = G.save.rooms[id], live = G.rooms[id], oy = WALL * T, shown = (x, y, w, up) => x < seen.x1 + 1 && x + w > seen.x0 - 1 && y > seen.y0 - .3 && y - up < seen.y1;
  drawBackdrop(ctx, room, T, px, seen);
  const put = (i) => { const { w, h } = foot(i), box = Art.furnBox(i.id), wall = FURN[i.id].layer === 'wall'; blit(ctx, furnSprite(i.id, px), box, i.x * T, wall ? oy - .56 * T : oy + (i.y + h) * T, T, { flip: i.flip, axis: i.flip ? w * T / 2 : 0 }); };
  const items = room.items.filter((i) => i.uid !== held?.uid && (FURN[i.id].layer === 'wall' ? shown(i.x, 0, foot(i).w, 2) : shown(i.x, i.y + foot(i).h, foot(i).w, 4)));
  for (const i of items) if (FURN[i.id].layer === 'wall') put(i);
  for (const i of items) if (FURN[i.id].layer === 'rug') put(i);
  if (G.editing && held !== null || G.flags.grid) grid(ctx, room, T, oy);
  const list = items.filter((i) => FURN[i.id].layer === 'floor').map((i) => ({ z: i.y + foot(i).h, i }));
  const counter = items.find((i) => i.id === 'counter');
  if (counter) list.push({ z: counter.y + 2 - .001, barista: counter });
  if (actors) for (const a of live.actors) if (!(G.editing && a.type === 'guest') && shown(a.x - 1, a.y - (a.lift || 0), 2, 2.6)) list.push({ z: a.on ? a.y + .001 : a.y, a });
  list.sort((p, q) => p.z - q.z);
  for (const e of list) {
    if (e.i) put(e.i);
    else if (e.a) drawActor(ctx, e.a, T, oy, px);
    else { const busy = live.actors.some((a) => a.state === 'brew'), t = performance.now() / 1000, mood = busy ? 'happy' : t % 4 < .14 ? 'blink' : 'neutral', pose = busy ? 'serve' : 'stand'; blit(ctx, sprite(`b:${pose}:${mood}`, () => Art.guest(BARISTA, pose, mood), Art.PERSON_BOX, px), Art.PERSON_BOX, (e.barista.x + 1.95) * T, oy + (e.barista.y + 2 - .98 - (busy ? Math.abs(Math.sin(t * 8)) * .06 : 0)) * T, T); }
  }
  if (G.flags.boxes) for (const i of room.items) { const { w, h } = foot(i); ctx.strokeStyle = { floor: '#d2493c', rug: '#4f8a5b', wall: '#3f6fa5' }[FURN[i.id].layer]; ctx.lineWidth = 2; ctx.strokeRect(i.x * T + 2, FURN[i.id].layer === 'wall' ? oy - 1.6 * T : oy + i.y * T + 2, w * T - 4, h * T - 4); }
  if (G.flags.paths) for (const a of live.actors) if (a.path?.length) { ctx.strokeStyle = a.type === 'cat' ? '#d2493c' : '#3f6fa5'; ctx.lineWidth = 3; ctx.setLineDash([5, 5]); ctx.beginPath(); ctx.moveTo(a.x * T, oy + a.y * T); for (const p of a.path) ctx.lineTo(p.x * T, oy + p.y * T); ctx.stroke(); ctx.setLineDash([]); }
  if (G.flags.moods && bubbles) for (const a of live.actors) meters(ctx, a, T, oy);
  if (bubbles && !G.editing) for (const a of live.actors) bubble(ctx, a, T, oy, seen);
}

const iconSprite = (n) => sprite(`i:${n}`, Art.ICON[n], [0, 0, 100, 100], view.base * view.dpr * .46);
/** Bubbles and numbers stay readable when the cafe is zoomed out. */
const big = (T) => Math.max(T, view.base * .62);
function bubbleOf(a) {
  if (a.visitor) return a.state === 'walk' ? null : 'gift';
  if (a.type === 'cat') return a.pose === 'sleep' || a.state === 'walk' || a.state === 'hop' ? null : a.need === 'fish' ? 'fish' : a.need ? 'heart' : saved(a)?.energy < 28 && !(a.reactT > 0) ? 'zzz' : null;
  return a.state === 'order' || a.state === 'brew' || a.state === 'eat' ? a.order : null;
}
const bubblePos = (a) => ({ x: a.x, y: a.y - (a.lift || 0) - (a.type === 'guest' ? 2.35 : a.pose === 'sleep' || a.pose === 'loaf' ? 1.6 : 1.95) });
/** Where the bubble is drawn, in tiles. Guests and visitors who are out of view get theirs at the edge of the screen. */
function bubbleAt(a, T, seen) {
  const p = bubblePos(a), k = big(T) / T, b = seen !== ALL && (a.type === 'guest' || a.visitor) ? seen : { x0: 0, x1: cafe().cols, y0: -WALL, y1: 99 };
  return { x: Math.max(b.x0 + .45 * k, Math.min(b.x1 - .45 * k, p.x)), y: Math.max(b.y0 + .45 * k, Math.min(b.y1 - .6 * k, p.y)) };
}
function bubble(ctx, a, t, oy, seen) {
  const n = bubbleOf(a); if (!n || (a.state === 'eat')) return;
  const p = bubbleAt(a, t, seen), T = big(t), x = p.x * t, y = oy + p.y * t + Math.sin(a.anim * 3) * .03 * T, r = .37 * T;
  if (x < (seen.x0 - 1) * t || x > (seen.x1 + 1) * t) return;
  ctx.lineWidth = .07 * T; ctx.strokeStyle = Art.INK; ctx.fillStyle = a.visitor ? '#fae3a4' : '#fffdf8'; ctx.lineJoin = 'round';
  ctx.beginPath(); ctx.arc(x, y, r, Math.PI * .62, Math.PI * 2.38); ctx.lineTo(x, y + r * 1.45); ctx.closePath(); ctx.stroke(); ctx.fill();
  if (a.state === 'brew') { ctx.strokeStyle = '#8ccbbd'; ctx.lineWidth = .09 * T; ctx.beginPath(); ctx.arc(x, y, r * .84, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * (1 - a.t / a.brew)); ctx.stroke(); }
  if (a.state === 'order' && a.t < 15) { ctx.strokeStyle = '#e8857a'; ctx.lineWidth = .06 * T; ctx.beginPath(); ctx.arc(x, y, r * .87, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * a.t / 15); ctx.stroke(); }
  const s = iconSprite(n); if (s) ctx.drawImage(s, x - .23 * T, y - .23 * T, .46 * T, .46 * T);
}
/** Debug overlay: mood (coral) and energy (yellow) above every cat. */
function meters(ctx, a, T, oy) {
  const c = a.type === 'cat' && saved(a); if (!c) return;
  const w = .9 * T, x = a.x * T - w / 2, y = oy + (a.y - (a.lift || 0) + .06) * T;
  [[c.mood, '#e8857a'], [c.energy, '#f3c65f']].forEach(([n, color], i) => { const q = y + i * T * .17; ctx.fillStyle = '#fffdf8'; ctx.fillRect(x, q, w, T * .13); ctx.fillStyle = color; ctx.fillRect(x, q, w * n / 100, T * .13); ctx.strokeStyle = Art.INK; ctx.lineWidth = 1; ctx.strokeRect(x, q, w, T * .13); });
}
function grid(ctx, room, T, oy) {
  ctx.strokeStyle = '#6a514766'; ctx.lineWidth = 1.5; ctx.setLineDash([6, 6]); ctx.beginPath();
  for (let i = 1; i < room.cols; i++) { ctx.moveTo(i * T, oy); ctx.lineTo(i * T, oy + room.rows * T); }
  for (let r = 1; r < room.rows; r++) { ctx.moveTo(0, oy + r * T); ctx.lineTo(room.cols * T, oy + r * T); }
  ctx.stroke(); ctx.setLineDash([]);
}
function drawHeld(ctx, T, oy, px) {
  const h = view.held, d = FURN[h.id], { w, h: fh } = foot(h), ok = canPlace(G.save.room, h), wall = d.layer === 'wall', box = Art.furnBox(h.id);
  for (let y = 0; y < fh; y++) for (let x = 0; x < w; x++) {
    ctx.fillStyle = ok ? 'rgba(140,203,189,.65)' : 'rgba(232,133,122,.65)'; ctx.strokeStyle = ok ? '#4f9c8b' : '#c4544a'; ctx.lineWidth = 2; ctx.beginPath();
    ctx.roundRect((h.x + x) * T + 3, wall ? oy - 1.62 * T : oy + (h.y + y) * T + 3, T - 6, T - 6, T * .15); ctx.fill(); ctx.stroke();
  }
  const X = (h.dx ?? h.x) * T, Y = wall ? oy - .56 * T : oy + ((h.dy ?? h.y) + fh) * T;
  ctx.save(); ctx.shadowColor = 'rgba(106,81,71,.35)'; ctx.shadowBlur = 8; ctx.shadowOffsetY = 5 * view.dpr;
  blit(ctx, furnSprite(h.id, px), box, X, Y - .1 * T, T, { flip: h.flip, axis: w * T / 2, rot: view.dragging ? -.05 : Math.sin(performance.now() / 260) * .015 });
  ctx.restore();
}

const world = () => { const r = cafe(); return { w: r.cols * view.tile, h: (r.rows + WALL) * view.tile }; };
/** Keeps the view inside the cafe, or centres the cafe when it is smaller than the screen. */
export function clampView() {
  const s = world(), fit = (at, size, room) => size <= room ? (size - room) / 2 : Math.max(0, Math.min(size - room, at));
  view.x = fit(view.x, s.w, view.w); view.y = fit(view.y, s.h, view.h);
}
const fitZoom = () => { const r = cafe(); return Math.min(1, view.w / (r.cols * view.base), view.h / ((r.rows + WALL) * view.base)); };
/** Zooms around a point on the canvas. */
export function zoomTo(z, x = view.w / 2, y = view.h / 2) {
  const q = Math.max(Math.min(fitZoom(), .8), Math.min(1.5, z)), k = q / view.zoom;
  view.x = (view.x + x) * k - x; view.y = (view.y + y) * k - y; view.zoom = q; view.tile = view.base * q; clampView(); zoomButton(); emit('held');
}
const zoomer = document.getElementById('zoom');
function zoomButton() { const f = fitZoom(); zoomer.hidden = f > .97 && Math.abs(view.zoom - 1) < .02; zoomer.textContent = view.zoom > f + .02 ? 'See all' : 'Zoom in'; }
export const zoomToggle = () => zoomTo(view.zoom > fitZoom() + .02 ? fitZoom() : 1);

export function render(dt) {
  const T = view.tile, oy = WALL * T, d = view.dpr, s = world();
  clampView();
  cx.setTransform(d, 0, 0, d, 0, 0); if (s.w < view.w || s.h < view.h) { cx.fillStyle = '#fbf1de'; cx.fillRect(0, 0, view.w, view.h); }
  cx.setTransform(d, 0, 0, d, Math.round(-view.x * d), Math.round(-view.y * d));
  const seen = { x0: Math.max(0, view.x / T), x1: Math.min(cafe().cols, (view.x + view.w) / T), y0: Math.max(0, view.y / T) - WALL, y1: Math.min(cafe().rows + WALL, (view.y + view.h) / T) - WALL };
  cx.save(); cx.beginPath(); cx.rect(0, 0, s.w, s.h); cx.clip();
  const px = view.base * d * (view.zoom < .6 ? .5 : 1); // smaller pictures are faster and look better when zoomed out
  drawRoom(cx, G.save.room, T, { px, seen, held: view.held || (G.editing ? {} : null) });
  if (view.held) drawHeld(cx, T, oy, px);
  cx.restore();
  cx.strokeStyle = Art.INK; cx.lineWidth = 2; cx.strokeRect(0, 0, s.w, s.h);
  floats = floats.filter((f) => (f.t += dt) < 1.3);
  for (const f of floats) {
    const B = big(T), x = f.x * T, y = oy + f.y * T - f.t * .7 * B; cx.globalAlpha = Math.min(1, (1.3 - f.t) * 2.5);
    cx.font = `800 ${B * .42}px "Baloo 2"`; cx.textBaseline = 'middle'; cx.lineWidth = B * .14; cx.strokeStyle = '#fffdf8'; cx.lineJoin = 'round'; cx.fillStyle = Art.INK;
    const i = iconSprite(f.icon); if (i) cx.drawImage(i, x - .5 * B, y - .23 * B, .46 * B, .46 * B);
    cx.strokeText(f.text, x, y); cx.fillText(f.text, x, y); cx.globalAlpha = 1;
  }
}
on('float', (f) => floats.push({ ...f, t: 0 }));

/** A small picture of the whole cafe. Resolves once every drawing in it has loaded. */
export async function thumb(tile) {
  const room = cafe(), c = document.createElement('canvas'), d = view.dpr, x = c.getContext('2d');
  c.width = room.cols * tile * d; c.height = (room.rows + WALL) * tile * d;
  for (let i = 0; i < 40; i++) {
    x.setTransform(d, 0, 0, d, 0, 0); x.imageSmoothingQuality = 'high'; drawRoom(x, G.save.room, tile, { bubbles: false });
    if ([...sprites.values()].every((e) => e.ready)) break;
    await new Promise((r) => setTimeout(r, 25));
  }
  return c;
}

// ---------------------------------------------------------------- layout

const stage = document.getElementById('stage');
export function resize() {
  const w = stage.clientWidth, h = stage.clientHeight; if (w < 50 || h < 50) return;
  view.dpr = Math.min(2.5, window.devicePixelRatio || 1); view.base = w / START_COLS; view.tile = view.base * view.zoom; view.w = w; view.h = h;
  cv.style.width = `${w}px`; cv.style.height = `${h}px`; cv.width = Math.round(w * view.dpr); cv.height = Math.round(h * view.dpr);
  clampView(); zoomButton(); emit('held');
}
new ResizeObserver(() => G.save && resize()).observe(stage);
on('room', resize);

// ---------------------------------------------------------------- touch

const toRoom = (e) => { const r = cv.getBoundingClientRect(); return { x: (e.clientX - r.left + view.x) / view.tile, y: (e.clientY - r.top + view.y) / view.tile - WALL }; };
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
  const T = view.tile, seen = { x0: Math.max(0, view.x / T), x1: Math.min(cafe().cols, (view.x + view.w) / T), y0: Math.max(0, view.y / T) - WALL, y1: Math.min(cafe().rows + WALL, (view.y + view.h) / T) - WALL };
  let hit = null, bd = .62 * big(T) / T;
  for (const a of live.actors) if (bubbleOf(a) && a.state !== 'eat') { const b = bubbleAt(a, T, seen), d = Math.hypot(b.x - p.x, b.y - p.y); if (d < bd) { bd = d; hit = a; } }
  if (!hit) { bd = .8; for (const a of live.actors) { const h = a.pose === 'sleep' || a.pose === 'loaf' ? .5 : a.type === 'guest' ? 1.1 : .75, d = Math.hypot(a.x - p.x, (a.y - (a.lift || 0) - h - p.y) * .8); if (d < bd) { bd = d; hit = a; } } }
  emit('peek', hit?.type === 'cat' && !hit.visitor ? hit : null);
  if (!hit) return;
  native.buzz();
  if (hit.visitor) { sfx('meow'); emit('meet', hit.cat); }
  else if (hit.type === 'guest') { if (serve(hit)) sfx('pop'); }
  else if (hit.need && bubbleOf(hit)) { if (careFor(hit)) sfx('heart'); }
  else if (bubbleOf(hit) === 'zzz') { if (tuckIn(hit)) sfx('heart'); }
  else if (hit.pose !== 'sleep') { pet(hit); sfx('meow'); }
}

let ptr = null, pinch = null; const fingers = new Map();
export function snapHeld(p) {
  const h = view.held, { w, h: fh } = foot(h), { rows, cols } = cafe(), wall = FURN[h.id].layer === 'wall';
  h.dx = Math.max(0, Math.min(cols - w, p.x - h.gx)); h.dy = wall ? 0 : Math.max(0, Math.min(rows - fh, p.y - h.gy));
  h.x = Math.round(h.dx); h.y = Math.round(h.dy); emit('held');
}
export function endDrag() { const h = view.held; view.dragging = false; if (h) { delete h.dx; delete h.dy; emit('held'); } }
export const pointIn = toRoom;
cv.addEventListener('pointerdown', (e) => {
  fingers.set(e.pointerId, e);
  if (ptr) { if (fingers.size === 2 && !view.dragging) { const [a, b] = [...fingers.values()]; pinch = { d: Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY), z: view.zoom }; ptr.moved = true; ptr.drag = false; } return; }
  const p = toRoom(e), h = view.held; ptr = { id: e.pointerId, y: e.clientY, x: e.clientX, vx: view.x, vy: view.y, moved: false, p };
  try { cv.setPointerCapture(e.pointerId); } catch { /* synthetic event */ }
  if (h) {
    const { w, h: fh } = foot(h), wall = FURN[h.id].layer === 'wall', tall = -Art.furnBox(h.id)[1] / 100, bottom = wall ? -.5 : h.y + fh;
    if (p.x > h.x - .3 && p.x < h.x + w + .3 && p.y < bottom + .3 && p.y > bottom - Math.max(tall, fh) - .2) { ptr.drag = true; h.gx = p.x - h.x; h.gy = p.y - h.y; }
  }
});
cv.addEventListener('pointermove', (e) => {
  if (fingers.has(e.pointerId)) fingers.set(e.pointerId, e);
  if (pinch) {
    if (fingers.size < 2) return;
    const [a, b] = [...fingers.values()], r = cv.getBoundingClientRect(), x = (a.clientX + b.clientX) / 2 - r.left, y = (a.clientY + b.clientY) / 2 - r.top;
    if (pinch.x !== undefined) { view.x -= x - pinch.x; view.y -= y - pinch.y; }
    pinch.x = x; pinch.y = y; zoomTo(pinch.z * Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY) / pinch.d, x, y);
    return;
  }
  if (!ptr || e.pointerId !== ptr.id) return;
  if (!ptr.moved && Math.hypot(e.clientX - ptr.x, e.clientY - ptr.y) < 8) return;
  ptr.moved = true;
  if (ptr.drag && view.held) { view.dragging = true; ptr.e = e; snapHeld(toRoom(e)); } else { view.x = ptr.vx - (e.clientX - ptr.x); view.y = ptr.vy - (e.clientY - ptr.y); clampView(); }
  if (view.held) emit('held');
});
const release = (e) => { fingers.delete(e.pointerId); if (pinch) { if (!fingers.size) pinch = ptr = null; return; } if (!ptr || e.pointerId !== ptr.id) return; const q = ptr; ptr = null; if (q.drag) endDrag(); else if (!q.moved && e.type === 'pointerup') tap(q.p); };
cv.addEventListener('pointerup', release); cv.addEventListener('pointercancel', release);
/** Scrolls the room when a held piece is dragged to the edge. */
export function edgeScroll(dt) {
  if (!view.dragging || !ptr?.e) return; const r = cv.getBoundingClientRect(), side = (at, a, b) => at > b - 34 ? 1 : at < a + 34 ? -1 : 0;
  const h = side(ptr.e.clientX, r.left, r.right), v = side(ptr.e.clientY, r.top, r.bottom); if (h || v) { view.x += h * dt * 260; view.y += v * dt * 260; clampView(); snapHeld(toRoom(ptr.e)); }
}
export { WALL, layoutChanged, doorOf, visitor, brewTime };
