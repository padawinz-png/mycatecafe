// Game state, rules and simulation. No drawing and no DOM in here.
import { CATS, GUESTS, FURN, FURNITURE, RECIPES, RECIPE, UPGRADES, WALLPAPERS, FLOORS, ROOMS, ROOM, COLS, xpFor, MAX_LEVEL, adoptCost, recipeUpCost, upgradeCost, growCost } from './data.js';
import { native } from './native.js';

export const G = { save: null, rooms: {}, flags: { speed: 1, paused: false, free: false, noReq: false, autoServe: false, grid: false, paths: false, boxes: false, fps: false }, editing: false, log: [] };

const bus = {};
export const on = (e, fn) => (bus[e] ||= []).push(fn);
export const emit = (e, d) => (bus[e] || []).forEach((fn) => fn(d));
const rnd = (a, b) => a + Math.random() * (b - a);
const pick = (a) => a[Math.floor(Math.random() * a.length)];
export function log(msg) { console.log(msg); G.log.push(`${new Date().toLocaleTimeString('en-GB')} ${msg}`); if (G.log.length > 200) G.log.shift(); }

// ---------------------------------------------------------------- save data

let uid = 1;
const item = (id, x, y, flip = false) => ({ uid: uid++, id, x, y, flip });

export function newSave() {
  uid = 1;
  return {
    v: 1, coins: 300, hearts: 10, xp: 0, room: 'cafe',
    rooms: { cafe: { rows: 8, wall: 'rose', floor: 'peach', items: [
      item('counter', 0, 0), item('window', 0, 0), item('menuBoard', 2, 0), item('window', 5, 0),
      item('rugCat', 1, 3), item('stoolYellow', 1, 4), item('tableTeal', 2, 4), item('stoolPurple', 4, 4, true),
      item('plantPurple', 0, 2), item('bowlFood', 5, 6),
    ] } },
    stash: {}, cats: { 0: { room: 'cafe', love: 0 } }, recipes: { espresso: 1 }, upgrades: {},
    walls: ['rose'], floors: ['peach'], placed: ['counter', 'stoolYellow', 'stoolPurple', 'tableTeal', 'rugCat', 'plantPurple', 'bowlFood', 'window', 'menuBoard'],
    seenLevel: 1, tips: {}, settings: { sound: true, branch: 'main' }, stats: { served: 0, missed: 0, earned: 0, fed: 0, played: 0 }, time: Date.now(),
  };
}
const roomSave = (r) => ({ rows: r.rows, wall: r.wall, floor: r.floor, items: [] });

/** Validates and upgrades save data. Throws if it is not a save at all, so a bad import never replaces a good save. */
export function parseSave(json) {
  const s = typeof json === 'string' ? JSON.parse(json) : json;
  if (!s || typeof s !== 'object' || !s.rooms?.cafe || !Array.isArray(s.rooms.cafe.items)) throw new Error('This is not a Cat-puccino Club save.');
  const d = newSave();
  const out = { ...d, ...s, settings: { ...d.settings, ...s.settings }, stats: { ...d.stats, ...s.stats } };
  for (const k of ['coins', 'hearts', 'xp']) out[k] = Math.max(0, Number(out[k]) || 0);
  for (const id of Object.keys(out.rooms)) {
    if (!ROOM[id]) { delete out.rooms[id]; continue; }
    out.rooms[id].items = out.rooms[id].items.filter((i) => FURN[i.id]);
  }
  for (const id of Object.keys(out.cats)) { if (!CATS[id]) delete out.cats[id]; else if (out.cats[id].room && !out.rooms[out.cats[id].room]) out.cats[id].room = null; }
  if (!out.rooms[out.room]) out.room = 'cafe';
  uid = 1;
  for (const r of Object.values(out.rooms)) for (const i of r.items) i.uid = uid++;
  return out;
}

export function persist() { G.save.time = Date.now(); native.save(JSON.stringify(G.save)); }

export function loadGame(save) {
  G.save = save;
  G.rooms = {};
  for (const id of Object.keys(save.rooms)) G.rooms[id] = liveRoom(id);
  for (const [i, c] of Object.entries(save.cats)) if (c.room) spawnCat(c.room, +i);
  visitor.wait = 20;
  emit('change'); emit('room');
}
export function boot() {
  let save;
  const raw = native.load();
  try { save = raw ? parseSave(raw) : newSave(); } catch (e) {
    log(`Save could not be read: ${e.message}`);
    localStorage.setItem('brokenSave', raw);
    save = newSave();
  }
  loadGame(save);
  return raw ? offline((Date.now() - save.time) / 1000) : null;
}

// ---------------------------------------------------------------- numbers

export const level = () => { let l = 1; while (l < MAX_LEVEL && G.save.xp >= xpFor(l + 1)) l++; return l; };
export const allows = (lv) => G.flags.noReq || level() >= lv;
export const afford = (n) => G.flags.free || G.save.coins >= n;
export function pay(n) { if (!afford(n)) return false; if (!G.flags.free) G.save.coins -= n; return true; }
export function addXp(n) {
  const a = level(); G.save.xp += n; const b = level();
  if (b > a) { log(`Reached cozy level ${b}`); emit('level', b); }
}
export function setLevel(l) { G.save.xp = xpFor(Math.max(1, Math.min(MAX_LEVEL, l))); emit('change'); }
export const up = (id) => G.save.upgrades[id] || 0;
export const decor = () => Object.values(G.save.rooms).reduce((n, r) => n + r.items.reduce((m, i) => m + FURN[i.id].cozy, 0), 0);
export const tipBonus = () => 1 + up('tips') * .1 + Math.min(1, decor() / 400);
export const recipePrice = (id) => Math.round(RECIPE[id].price * (1 + .25 * ((G.save.recipes[id] || 1) - 1)));
export const brewTime = () => 3 * .88 ** up('machine');
export const spawnTime = () => 9 * .88 ** up('sign');
export const roomCap = (id) => ROOM[id].cats + Math.floor((G.save.rooms[id].rows - ROOM[id].rows) / 2);
export const catsIn = (id) => Object.entries(G.save.cats).filter(([, c]) => c.room === id).map(([i]) => +i);
export const owns = (id) => Object.values(G.save.rooms).some((r) => r.items.some((i) => i.id === id));

// ---------------------------------------------------------------- layout

export const foot = (i) => ({ w: FURN[i.id].w, h: FURN[i.id].h });
const overlap = (a, b) => { const p = foot(a), q = foot(b); return a.x < b.x + q.w && b.x < a.x + p.w && a.y < b.y + q.h && b.y < a.y + p.h; };
export const doorOf = (id) => ({ x: 3, y: G.save.rooms[id].rows - 1 });

export function canPlace(roomId, it) {
  const r = G.save.rooms[roomId], d = FURN[it.id], { w, h } = foot(it);
  if (it.x < 0 || it.y < 0 || it.x + w > COLS || it.y + h > (d.layer === 'wall' ? 1 : r.rows)) return false;
  const door = doorOf(roomId);
  if (d.layer === 'floor' && it.x <= door.x && door.x < it.x + w && it.y + h - 1 >= door.y) return false;
  return !r.items.some((o) => o.uid !== it.uid && FURN[o.id].layer === d.layer && overlap(it, o));
}
export function findSpot(roomId, id, nearY = 4) {
  const r = G.save.rooms[roomId]; let best = null, bd = 1e9;
  for (let y = 0; y < r.rows; y++) for (let x = 0; x < COLS; x++) {
    const d = Math.abs(y - nearY) + Math.abs(x + FURN[id].w / 2 - 3.5) * .6;
    if (d < bd && canPlace(roomId, { uid: 0, id, x, y })) { bd = d; best = { x, y }; }
  }
  return best;
}
export function placeNew(roomId, id, x, y, flip) {
  const s = G.save, d = FURN[id];
  if (!canPlace(roomId, { uid: 0, id, x, y })) return false;
  if (s.stash[id] > 0) { if (!--s.stash[id]) delete s.stash[id]; } else if (!pay(d.price)) return false;
  const it = item(id, x, y, flip);
  s.rooms[roomId].items.push(it);
  if (!s.placed.includes(id)) { s.placed.push(id); addXp(8 + d.cozy * 2); }
  persist(); emit('change');
  return it;
}
export function moveItem(roomId, it, x, y, flip) {
  if (!canPlace(roomId, { ...it, x, y })) return false;
  Object.assign(it, { x, y, flip }); persist(); emit('change');
  return true;
}
export function storeItem(roomId, it) {
  const r = G.save.rooms[roomId];
  if (FURN[it.id].fixed) return false;
  r.items = r.items.filter((o) => o !== it);
  G.save.stash[it.id] = (G.save.stash[it.id] || 0) + 1;
  persist(); emit('change');
  return true;
}

function blocked(roomId) {
  const r = G.save.rooms[roomId], b = Array.from({ length: r.rows }, () => Array(COLS).fill(false));
  for (const i of r.items) if (FURN[i.id].layer === 'floor') { const { w, h } = foot(i); for (let y = i.y; y < i.y + h; y++) for (let x = i.x; x < i.x + w; x++) if (b[y]) b[y][x] = true; }
  return b;
}
function bfs(roomId, from, goal) {
  const b = G.rooms[roomId].blocked, rows = b.length;
  const start = { x: Math.max(0, Math.min(COLS - 1, Math.floor(from.x))), y: Math.max(0, Math.min(rows - 1, Math.floor(from.y))) };
  const prev = new Map([[start.y * COLS + start.x, null]]), q = [start];
  while (q.length) {
    const c = q.shift();
    if (goal(c)) { const p = []; for (let n = c; n; n = prev.get(n.y * COLS + n.x)) p.unshift(n); return p.map((n) => ({ x: n.x + .5, y: n.y + .82 })); }
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const n = { x: c.x + dx, y: c.y + dy }, k = n.y * COLS + n.x;
      if (n.x < 0 || n.y < 0 || n.x >= COLS || n.y >= rows || prev.has(k) || b[n.y][n.x]) continue;
      prev.set(k, c); q.push(n);
    }
  }
  return null;
}
const beside = (i) => { const { w, h } = foot(i); return (c) => (c.y >= i.y && c.y < i.y + h && (c.x === i.x - 1 || c.x === i.x + w)) || (c.x >= i.x && c.x < i.x + w && (c.y === i.y - 1 || c.y === i.y + h)); };

// ---------------------------------------------------------------- live rooms

function liveRoom(id) { const r = { id, actors: [], guestWait: 2, brewing: 0 }; G.rooms[id] = r; r.blocked = blocked(id); return r; }
function freeTile(roomId) {
  const b = G.rooms[roomId].blocked, free = [];
  b.forEach((row, y) => row.forEach((v, x) => { if (!v && y > 1) free.push({ x: x + .5, y: y + .82 }); }));
  // Prefer tiles nobody stands on or walks to, so cats do not pile up.
  const busy = G.rooms[roomId].actors.map((a) => a.path?.at(-1) || a), open = free.filter((p) => !busy.some((q) => Math.abs(p.x - q.x) < .8 && Math.abs(p.y - q.y) < .8));
  return open.length ? pick(open) : free.length ? pick(free) : { x: 3.5, y: b.length - .2 };
}
export function spawnCat(roomId, i) {
  const p = freeTile(roomId);
  const a = { type: 'cat', cat: i, room: roomId, ...p, state: 'idle', t: rnd(.5, 3), pose: 'sit', flip: Math.random() < .5, need: null, needT: rnd(6, 18), happy: 0, anim: Math.random() * 9, blink: rnd(1, 5) };
  G.rooms[roomId].actors.push(a);
  return a;
}
const seatTaken = (room, it) => room.actors.some((a) => a.seat === it.uid);

/** Recomputes blocked tiles after furniture moved, and rescues anyone whose spot is gone. */
export function layoutChanged(roomId) {
  const room = G.rooms[roomId], items = G.save.rooms[roomId].items;
  room.blocked = blocked(roomId);
  room.actors = room.actors.filter((a) => a.type !== 'guest' || a.state === 'leave' || items.some((i) => i.uid === a.seat && seatOk(roomId, i)));
  for (const a of room.actors) {
    if (a.type === 'guest') { const i = items.find((o) => o.uid === a.seat); if (i && a.state !== 'walk' && a.state !== 'leave') sit(a, i, 0); else if (i && a.state === 'walk') { a.path = bfs(roomId, a, beside(i)) || []; } continue; }
    Object.assign(a, { seat: null, perch: null, path: null, lift: 0, on: null, state: 'idle', t: rnd(.3, 2), pose: 'sit' });
    const tx = Math.floor(a.x), ty = Math.floor(a.y);
    if (!room.blocked[ty] || room.blocked[ty][tx] !== false) Object.assign(a, freeTile(roomId));
  }
}

function sit(a, it, n = 0) {
  const p = FURN[it.id].perch[n], w = foot(it).w * 100, bottom = it.y + foot(it).h;
  a.x = it.x + (it.flip ? w - p[0] : p[0]) / 100; a.y = bottom; a.lift = -p[1] / 100; a.on = it.uid; a.seat = it.uid; a.perch = n;
}
function walk(a, dt, speed) {
  if (!a.path?.length) return true;
  const n = a.path[0], dx = n.x - a.x, dy = n.y - a.y, d = Math.hypot(dx, dy), st = speed * dt;
  if (Math.abs(dx) > .05) a.flip = dx > 0;
  if (d <= st) { a.x = n.x; a.y = n.y; a.path.shift(); } else { a.x += dx / d * st; a.y += dy / d * st; }
  return !a.path.length;
}

const loved = (a) => CATS[a.cat].loves.filter((id) => G.save.rooms[a.room].items.some((i) => i.id === id)).length;

function stepCat(a, room, dt) {
  a.anim += dt; a.t -= dt; a.happy = Math.max(0, a.happy - dt);
  if (!a.visitor && !a.need && (a.needT -= dt) <= 0) { a.need = Math.random() < .35 ? 'fish' : 'heart'; }
  if (a.state === 'walk') {
    a.pose = 'walk';
    if (!walk(a, dt, 1.25)) return;
    if (a.goal) { const it = G.save.rooms[room.id].items.find((i) => i.uid === a.goal.uid); if (it) { a.state = 'hop'; a.hop = 0; a.from = { x: a.x, y: a.y }; const g = {}; sit(g, it, a.goal.n); a.to = g; return; } a.goal = null; a.seat = null; }
    a.state = 'idle'; a.pose = 'sit'; a.t = rnd(3, 9);
  } else if (a.state === 'hop') {
    a.hop = Math.min(1, a.hop + dt * 2.6); const k = a.hop;
    a.x = a.from.x + (a.to.x - a.from.x) * k; a.y = a.from.y + (a.to.y - a.from.y) * k;
    a.lift = a.to.lift * k + Math.sin(k * Math.PI) * .6; a.on = a.to.on; a.pose = 'sit';
    if (k === 1) { a.lift = a.to.lift; a.state = 'perch'; a.t = rnd(12, 30); const d = FURN[G.save.rooms[room.id].items.find((i) => i.uid === a.on)?.id]; a.pose = d?.bed || (d?.id === 'sofa') || Math.random() < .3 ? 'sleep' : 'sit'; a.goal = null; }
  } else if (a.t <= 0) {
    if (a.visitor) { a.t = 3; return; }
    if (a.state === 'perch') { Object.assign(a, { seat: null, perch: null, on: null, lift: 0, pose: 'sit' }); const c = bfsExit(room.id, a); a.x = c.x; a.y = c.y; }
    const r = Math.random(), items = G.save.rooms[room.id].items;
    if (r < .5) {
      const spots = [];
      for (const it of items) { const d = FURN[it.id]; if (!d.perch || d.seat) continue; d.perch.forEach((_, n) => { if (!room.actors.some((o) => o !== a && o.seat === it.uid && o.perch === n)) { spots.push({ uid: it.uid, n, it }); if (CATS[a.cat].loves.includes(it.id)) spots.push({ uid: it.uid, n, it }, { uid: it.uid, n, it }); } }); }
      if (spots.length) { const g = pick(spots), p = bfs(room.id, a, beside(g.it)); if (p) { a.goal = g; a.seat = g.uid; a.perch = g.n; a.path = p; a.state = 'walk'; return; } }
    }
    if (r < .85) { const p = freeTile(room.id), path = bfs(room.id, a, (c) => c.x === Math.floor(p.x) && c.y === Math.floor(p.y)); if (path) { a.path = path; a.state = 'walk'; return; } }
    a.state = 'idle'; a.pose = Math.random() < .25 ? 'sleep' : 'sit'; a.t = rnd(4, 10);
  }
}
function bfsExit(roomId, a) {
  const b = G.rooms[roomId].blocked, cx = Math.floor(a.x), cy = Math.floor(a.y) - 1; let best = null, bd = 1e9;
  b.forEach((row, y) => row.forEach((v, x) => { const d = Math.abs(x - cx) + Math.abs(y - cy); if (!v && d < bd) { bd = d; best = { x: x + .5, y: y + .82 }; } }));
  return best || { x: a.x, y: a.y };
}

function seatOk(roomId, i) {
  if (!FURN[i.id].seat) return false;
  const near = beside(i);
  return G.save.rooms[roomId].items.some((t) => { if (!FURN[t.id].table) return false; const { w, h } = foot(t); for (let y = t.y; y < t.y + h; y++) for (let x = t.x; x < t.x + w; x++) if (near({ x, y })) return true; return false; });
}
export const guestSeats = (roomId) => G.save.rooms[roomId].items.filter((i) => seatOk(roomId, i));

export function spawnGuest(roomId) {
  const room = G.rooms[roomId], seats = guestSeats(roomId).filter((i) => !seatTaken(room, i));
  if (!seats.length) return false;
  const seat = pick(seats), door = doorOf(roomId), start = { x: door.x + .5, y: door.y + 1.3 };
  const path = bfs(roomId, { x: door.x + .5, y: door.y }, beside(seat)) || [{ x: door.x + .5, y: door.y + .8 }];
  room.actors.push({ type: 'guest', look: Math.floor(Math.random() * GUESTS.length), room: roomId, ...start, path, seat: seat.uid, state: 'walk', pose: 'sit', anim: 0, t: 0, flip: false, happy: 0, lift: 0 });
  return true;
}
function stepGuest(a, room, dt) {
  a.anim += dt; a.t -= dt; a.happy = Math.max(0, a.happy - dt);
  const it = G.save.rooms[room.id].items.find((i) => i.uid === a.seat);
  switch (a.state) {
    case 'walk': if (walk(a, dt, 1.5)) { if (!it) { a.state = 'leave'; break; } sit(a, it); a.state = 'think'; a.t = rnd(.6, 1.6); } break;
    case 'think': if (a.t <= 0) { a.order = pick(Object.keys(G.save.recipes)); a.state = 'order'; a.t = 45; } break;
    case 'order':
      if (G.flags.autoServe || (up('helper') && a.t < 45 - (12 - up('helper') * 3))) serve(a);
      else if (a.t <= 0) { G.save.stats.missed++; leave(a, room); }
      break;
    case 'brew': if (a.t <= 0) { a.state = 'eat'; a.t = 5; a.happy = 5; } break;
    case 'eat': if (a.t <= 0) {
      const n = Math.round(recipePrice(a.order) * tipBonus());
      G.save.coins += n; G.save.stats.earned += n; G.save.stats.served++; addXp(2);
      emit('float', { room: room.id, x: a.x, y: a.y - a.lift - 1.5, text: `+${n}`, icon: 'coin' }); emit('change'); leave(a, room);
    } break;
    case 'leave': if (!a.path?.length) { a.gone = true; } else walk(a, dt, 1.7); break;
  }
}
function leave(a, room) {
  const door = doorOf(room.id), c = bfsExit(room.id, a);
  Object.assign(a, { x: c.x, y: c.y, lift: 0, on: null, seat: null, state: 'leave' });
  a.path = [...(bfs(room.id, a, (n) => n.x === door.x && n.y === door.y) || []), { x: door.x + .5, y: door.y + 1.4 }];
}
export function serve(a) { if (a.state !== 'order') return false; a.state = 'brew'; a.brew = a.t = brewTime(); return true; }

export function careFor(a) {
  if (!a.need) return false;
  if (a.need === 'fish') { if (!pay(5)) { emit('toast', 'You need 5 coins for fish'); return false; } G.save.stats.fed++; }
  const n = (a.need === 'fish' ? 2 : 1) + up('treats') + loved(a);
  G.save.hearts += n; G.save.cats[a.cat].love += n; addXp(2);
  a.need = null; a.needT = rnd(14, 28) / (1 + loved(a) * .3); a.happy = 3;
  if (a.pose === 'sleep' && a.state === 'idle') a.pose = 'sit';
  emit('float', { room: a.room, x: a.x, y: a.y - (a.lift || 0) - 1.5, text: `+${n}`, icon: 'heart' }); emit('change');
  return true;
}
export const catStars = (i) => Math.min(5, 1 + Math.floor(Math.sqrt((G.save.cats[i]?.love || 0) / 12)));

// ---------------------------------------------------------------- new cats

export const visitor = { wait: 20, actor: null };
export function catReady(i) { const d = CATS[i]; return !G.save.cats[i] && allows(d.level) && d.loves.every(owns); }
export const nextCats = () => CATS.map((_, i) => i).filter((i) => !G.save.cats[i]);
export function sendVisitor(i) {
  if (visitor.actor) dismissVisitor();
  const roomId = G.save.room, a = spawnCat(roomId, i), door = doorOf(roomId);
  Object.assign(a, { visitor: true, x: door.x + .5, y: door.y + 1.3, path: [{ x: door.x + .5, y: door.y + .8 }], state: 'walk', stay: 150 });
  visitor.actor = a; log(`${CATS[i].name} is visiting`); emit('visitor', a);
  return a;
}
export function dismissVisitor() { const a = visitor.actor; if (a) G.rooms[a.room].actors = G.rooms[a.room].actors.filter((o) => o !== a); visitor.actor = null; visitor.wait = 40; }
export function adopt(i, freebie = false) {
  const cost = freebie || G.flags.free ? 0 : adoptCost(CATS[i]);
  if (G.save.cats[i] || G.save.hearts < cost) return false;
  G.save.hearts -= cost;
  const roomId = [G.save.room, ...Object.keys(G.save.rooms)].find((id) => catsIn(id).length < roomCap(id)) || null;
  G.save.cats[i] = { room: roomId, love: 0 };
  if (visitor.actor?.cat === i) {
    const a = visitor.actor; visitor.actor = null; visitor.wait = 25;
    if (roomId === a.room) Object.assign(a, { visitor: false, happy: 4, t: 3 }); else { G.rooms[a.room].actors = G.rooms[a.room].actors.filter((o) => o !== a); if (roomId) spawnCat(roomId, i); }
  } else if (roomId) spawnCat(roomId, i);
  addXp(20); persist(); emit('change'); log(`Adopted ${CATS[i].name}`);
  return true;
}
export function setCatRoom(i, roomId) {
  const c = G.save.cats[i];
  if (!c || (roomId && (c.room === roomId || catsIn(roomId).length >= roomCap(roomId)))) return false;
  if (c.room) G.rooms[c.room].actors = G.rooms[c.room].actors.filter((a) => a.cat !== i || a.type !== 'cat');
  c.room = roomId; if (roomId) spawnCat(roomId, i);
  persist(); emit('change');
  return true;
}
export function removeCat(i) { setCatRoom(i, null); delete G.save.cats[i]; persist(); emit('change'); }

// ---------------------------------------------------------------- buying

export function buyRoom(id) {
  const r = ROOM[id];
  if (G.save.rooms[id] || !allows(r.level) || !pay(r.price)) return false;
  G.save.rooms[id] = roomSave(r);
  if (!G.save.walls.includes(r.wall)) G.save.walls.push(r.wall);
  if (!G.save.floors.includes(r.floor)) G.save.floors.push(r.floor);
  liveRoom(id); addXp(40); persist(); emit('change'); log(`Built ${r.name}`);
  return true;
}
export function growRoom(id) {
  const r = G.save.rooms[id], d = ROOM[id];
  if (!r || r.rows >= d.maxRows || !pay(growCost(d, r.rows))) return false;
  r.rows += 2; layoutChanged(id); addXp(15); persist(); emit('change');
  return true;
}
export function buyRecipe(id) {
  const r = RECIPE[id], lv = G.save.recipes[id];
  if (lv >= 10 || (!lv && !allows(r.level)) || !pay(lv ? recipeUpCost(r, lv) : r.cost)) return false;
  G.save.recipes[id] = (lv || 0) + 1; addXp(lv ? 4 : 15); persist(); emit('change');
  return true;
}
export function buyUpgrade(id) {
  const u = UPGRADES.find((x) => x.id === id), lv = up(id);
  if (lv >= u.max || !pay(upgradeCost(u, lv))) return false;
  G.save.upgrades[id] = lv + 1; addXp(8); persist(); emit('change');
  return true;
}
export function setStyle(kind, id) {
  const list = kind === 'wall' ? WALLPAPERS : FLOORS, own = G.save[kind === 'wall' ? 'walls' : 'floors'], d = list.find((x) => x.id === id);
  if (!own.includes(id)) { if (!pay(d.price)) return false; own.push(id); addXp(6); }
  G.save.rooms[G.save.room][kind] = id; persist(); emit('change');
  return true;
}

// ---------------------------------------------------------------- time

/** Earnings while away: a quarter of a normal pace, for up to 4 hours. */
export function offline(seconds) {
  if (seconds < 120) return null;
  const t = Math.min(seconds, 4 * 3600);
  const seats = Object.keys(G.save.rooms).filter((id) => ROOM[id].guests).reduce((n, id) => n + guestSeats(id).length, 0);
  const ids = Object.keys(G.save.recipes), avg = ids.reduce((n, id) => n + recipePrice(id), 0) / ids.length;
  const coins = Math.round(Math.min(seats / 20, 1 / spawnTime()) * avg * tipBonus() * t * .25);
  const hearts = Math.round(Object.values(G.save.cats).filter((c) => c.room).length * t / 1200);
  if (!coins && !hearts) return null;
  G.save.coins += coins; G.save.hearts += hearts; persist(); emit('change'); log(`Away for ${Math.round(seconds / 60)} min: +${coins} coins, +${hearts} hearts`);
  return { seconds, coins, hearts };
}

export function step(dt) {
  G.save.stats.played += dt;
  for (const room of Object.values(G.rooms)) {
    if (ROOM[room.id].guests && (room.guestWait -= dt) <= 0) { room.guestWait = spawnTime() * rnd(.7, 1.3); spawnGuest(room.id); }
    for (const a of room.actors) a.type === 'cat' ? stepCat(a, room, dt) : stepGuest(a, room, dt);
    room.actors = room.actors.filter((a) => !a.gone);
  }
  if (visitor.actor) { if ((visitor.actor.stay -= dt) <= 0) dismissVisitor(); }
  else if ((visitor.wait -= dt) <= 0) { const r = CATS.map((_, i) => i).filter(catReady); if (r.length) sendVisitor(pick(r)); else visitor.wait = 8; }
}
export { FURNITURE, RECIPES, rnd, pick };
