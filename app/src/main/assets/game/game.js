// Game state, rules and simulation. No drawing and no DOM in here.
import { CATS, GUESTS, FURN, FURNITURE, RECIPES, RECIPE, UPGRADES, STYLES, START_COLS, START_ROWS, MAX_COLS, MAX_ROWS, GROW, catSpace, crowd, sizeLevel, xpFor, MAX_LEVEL, TOKENS, BASE_ODDS, MAX_CAPSULE_LEVEL, capsulesFor, levelLuck, DOUBLES, STAR_TIPS, MOST_STAR_TIPS, RARE_GUESTS, MOST_RARE_GUESTS, starLove, recipeUpCost, upgradeCost, growCost } from './data.js';
import { native } from './native.js';

export const G = { save: null, rooms: {}, flags: { speed: 1, paused: false, free: false, noReq: false, autoServe: false, grid: false, paths: false, boxes: false, fps: false, moods: false, freeze: false, face: '', rarity: '' }, editing: false, log: [] };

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
    rooms: { cafe: { cols: START_COLS, rows: START_ROWS, wall: 'rose', floor: 'peach', items: [
      item('counter', 0, 0), item('window', 0, 0), item('menuBoard', 2, 0), item('window', 5, 0),
      item('rugCat', 1, 3), item('stoolYellow', 1, 4), item('tableTeal', 2, 4), item('stoolPurple', 4, 4, true),
      item('plantPurple', 0, 2), item('bowlFood', 5, 6),
    ] } },
    stash: {}, deleted: {}, reviewAt: 0, capsules: 0, tokens: { bronze: 0, silver: 0, gold: 0 }, cats: { 0: { room: 'cafe', love: 0, mood: 75, energy: 85 } }, recipes: { espresso: 1 }, upgrades: {},
    walls: ['rose'], floors: ['peach'], placed: ['counter', 'stoolYellow', 'stoolPurple', 'tableTeal', 'rugCat', 'plantPurple', 'bowlFood', 'window', 'menuBoard'],
    seenLevel: 1, tips: {}, settings: { sound: true, branch: 'main' }, stats: { served: 0, missed: 0, earned: 0, fed: 0, played: 0 }, time: Date.now(),
  };
}
const percent = (n, fallback) => Number.isFinite(n) ? Math.max(0, Math.min(100, n)) : fallback;

/** Before 1.3 there were up to six rooms of 7 columns. They become parts of one big cafe: three side by side, then a second line below. */
const OLD_ROOMS = ['garden', 'nap', 'bakery', 'salon', 'pond'];
function joinRooms(s) {
  const cafe = s.rooms.cafe, extra = OLD_ROOMS.filter((id) => Array.isArray(s.rooms[id]?.items)), parts = [cafe, ...extra.map((id) => s.rooms[id])], tall = (l) => Math.max(0, ...l.map((r) => r.rows));
  const line = parts.slice(0, 3), top = tall(line);
  const items = parts.flatMap((r, k) => r.items.flatMap((i) => {
    const below = k > 2, wall = FURN[i.id].layer === 'wall';
    if ((below && wall) || (k && FURN[i.id].fixed)) { if (wall) s.stash[i.id] = (s.stash[i.id] || 0) + 1; return []; } // only the back wall is left
    return [{ ...i, x: i.x + (k % 3) * START_COLS, y: i.y + (below ? top : 0) }];
  }));
  s.rooms = { cafe: { ...cafe, cols: Math.max(cafe.cols || START_COLS, line.length * START_COLS), rows: top + tall(parts.slice(3)), items } };
  s.room = 'cafe';
  for (const c of Object.values(s.cats)) if (OLD_ROOMS.includes(c.room)) c.room = 'cafe';
}

/** Validates and upgrades save data. Throws if it is not a save at all, so a bad import never replaces a good save. */
export function parseSave(json) {
  const s = typeof json === 'string' ? JSON.parse(json) : json;
  if (!s || typeof s !== 'object' || !s.rooms?.cafe || !Array.isArray(s.rooms.cafe.items)) throw new Error('This is not a Cat-puccino Club save.');
  const d = newSave();
  const out = { ...d, ...s, settings: { ...d.settings, ...s.settings }, stats: { ...d.stats, ...s.stats } };
  for (const k of ['coins', 'hearts', 'xp']) out[k] = Math.max(0, Number(out[k]) || 0);
  out.stash = { ...out.stash }; out.rooms = { ...out.rooms };
  for (const [id, r] of Object.entries(out.rooms)) {
    if (!r || !Array.isArray(r.items)) { delete out.rooms[id]; continue; }
    out.rooms[id] = { ...r, rows: Math.max(START_ROWS, Math.min(MAX_ROWS, Math.floor(r.rows) || START_ROWS)), items: r.items.filter((i) => FURN[i.id]) };
  }
  for (const id of Object.keys(out.cats)) if (!CATS[id]) delete out.cats[id]; else out.cats[id] = { ...out.cats[id] };
  joinRooms(out);
  const cafe = out.rooms.cafe; cafe.cols = Math.max(START_COLS, Math.min(MAX_COLS, Math.floor(cafe.cols))); cafe.rows = Math.min(MAX_ROWS, cafe.rows);
  for (const [kind, first] of [['wall', 'rose'], ['floor', 'peach']]) { // a style this version does not know cannot be painted
    const known = (id) => Object.hasOwn(STYLES[kind], id), own = out[`${kind}s`];
    out[`${kind}s`] = [...new Set([first, ...(Array.isArray(own) ? own : [])])].filter(known); if (!known(cafe[kind])) cafe[kind] = first;
  }
  let space = catSpace(cafe.cols * cafe.rows);
  for (const c of Object.values(out.cats)) c.room = c.room === 'cafe' && space-- > 0 ? 'cafe' : null;
  // Saves from before 1.1 have no mood or energy.
  for (const c of Object.values(out.cats)) { c.mood = percent(c.mood, 70); c.energy = percent(c.energy, 80); }
  // `deleted` maps a cat the player does not want to its saved record, or to null when it was never adopted.
  out.deleted = Object.fromEntries(Object.entries(out.deleted || {}).filter(([id]) => CATS[id] && !out.cats[id]));
  out.reviewAt = Math.max(0, Math.min(CATS.length, Math.floor(Number(out.reviewAt)) || 0));
  out.capsules = Math.max(0, Math.floor(Number(out.capsules)) || 0); // capsules opened, since 1.4
  out.tokens = Object.fromEntries(TOKENS.map(({ id }) => [id, Math.max(0, Math.floor(Number(out.tokens?.[id])) || 0)])); // since 1.5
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
/** What the cats in the cafe add: `tips` from their stars and `guests` from their rarity. Cats that rest at home give nothing. */
export const catGift = (i) => ({ tips: catStars(i) * STAR_TIPS, guests: RARE_GUESTS[CATS[i].rarity] });
export const catGifts = () => { const l = catsIn('cafe').map(catGift), sum = (k) => l.reduce((n, c) => n + c[k], 0); return { tips: Math.min(MOST_STAR_TIPS, sum('tips')), guests: Math.min(MOST_RARE_GUESTS, sum('guests')) }; };
export const tipBonus = () => 1 + up('tips') * .1 + Math.min(1, decor() / 400) + catGifts().tips;
export const recipePrice = (id) => Math.round(RECIPE[id].price * (1 + .25 * ((G.save.recipes[id] || 1) - 1)));
export const brewTime = () => 3 * .88 ** up('machine');
export const tiles = (id = 'cafe') => G.save.rooms[id].cols * G.save.rooms[id].rows;
export const spawnTime = () => 9 * .88 ** up('sign') / crowd(tiles()) / (1 + catGifts().guests);
export const roomCap = (id) => catSpace(tiles(id));
export const catsIn = (id) => Object.entries(G.save.cats).filter(([, c]) => c.room === id).map(([i]) => +i);
export const owns = (id) => Object.values(G.save.rooms).some((r) => r.items.some((i) => i.id === id));

// ---------------------------------------------------------------- layout

export const foot = (i) => ({ w: FURN[i.id].w, h: FURN[i.id].h });
const overlap = (a, b) => { const p = foot(a), q = foot(b); return a.x < b.x + q.w && b.x < a.x + p.w && a.y < b.y + q.h && b.y < a.y + p.h; };
export const doorOf = (id) => ({ x: 3, y: G.save.rooms[id].rows - 1 });

export function canPlace(roomId, it) {
  const r = G.save.rooms[roomId], d = FURN[it.id], { w, h } = foot(it);
  if (it.x < 0 || it.y < 0 || it.x + w > r.cols || it.y + h > (d.layer === 'wall' ? 1 : r.rows)) return false;
  const door = doorOf(roomId);
  if (d.layer === 'floor' && it.x <= door.x && door.x < it.x + w && it.y + h - 1 >= door.y) return false;
  return !r.items.some((o) => o.uid !== it.uid && FURN[o.id].layer === d.layer && overlap(it, o));
}
export function findSpot(roomId, id, nearY = 4, nearX = 3.5) {
  const r = G.save.rooms[roomId]; let best = null, bd = 1e9;
  for (let y = 0; y < r.rows; y++) for (let x = 0; x < r.cols; x++) {
    const d = Math.abs(y - nearY) + Math.abs(x + FURN[id].w / 2 - nearX) * .6;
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
  const r = G.save.rooms[roomId], b = Array.from({ length: r.rows }, () => Array(r.cols).fill(false));
  for (const i of r.items) if (FURN[i.id].layer === 'floor') { const { w, h } = foot(i); for (let y = i.y; y < i.y + h; y++) for (let x = i.x; x < i.x + w; x++) if (b[y]) b[y][x] = true; }
  return b;
}
function bfs(roomId, from, goal) {
  const b = G.rooms[roomId].blocked, rows = b.length, COLS = b[0].length;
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
    Object.assign(a, { seat: null, perch: null, path: null, lift: 0, on: null, goal: null, nap: false, state: 'idle', t: rnd(.3, 2), pose: 'sit' });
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

// ---------------------------------------------------------------- mood and energy

/** The saved cat behind an actor. Stress test copies have none. */
export const saved = (a) => a.stress ? null : G.save.cats[a.cat];
const SLEEPY = 32, TIRED = 15, RESTED = 94;
const isBed = (a) => !!FURN[G.save.rooms[a.room].items.find((i) => i.uid === a.on)?.id]?.bed;
const cheer = (c, n) => { if (c && !G.flags.freeze) c.mood = percent(c.mood + n, 60); };

/** Energy goes down with activity and up with sleep. Mood drifts to what the cat's life is like right now. */
function live(a, c, dt) {
  const asleep = a.pose === 'sleep';
  a.needAge = !a.need ? 0 : (a.needAge || 0) + (asleep ? 0 : dt);
  const rate = asleep ? (isBed(a) ? 3.2 : 1.8) : a.state === 'walk' ? -.45 : a.state === 'play' ? -1.4 : a.state === 'perch' ? -.04 : -.14;
  c.energy = percent(c.energy + rate * dt, 80);
  const target = 58 + Math.min(3, loved(a)) * 8 - (c.energy < TIRED ? 32 : c.energy < SLEEPY ? 10 : 0) - Math.min(42, Math.max(0, a.needAge - 25) * .7);
  c.mood = percent(c.mood + (target - c.mood) * (1 - Math.exp(-dt / 120)), 60);
}
/** How a cat feels overall, for menus. */
export function feeling(i) {
  const c = G.save.cats[i], a = c.room && G.rooms[c.room].actors.find((o) => o.type === 'cat' && o.cat === +i && !o.stress);
  if (a?.pose === 'sleep') return 'asleep';
  if (c.energy < TIRED) return 'tired';
  if (a?.need === 'fish') return 'hungry';
  if (c.energy < SLEEPY) return 'sleepy';
  if (a?.state === 'play') return 'playful';
  return c.mood < 18 ? 'sad' : c.mood < 40 ? 'grumpy' : c.mood >= 82 ? 'happy' : c.mood >= 62 ? 'content' : 'neutral';
}
/** The face to draw right now: short reactions first, then the overall feeling with some variety. */
export function faceOf(a) {
  if (G.flags.face) return G.flags.face;
  if (a.pose === 'sleep') return 'asleep';
  if (a.reactT > 0) return a.react;
  if (a.happy > 0) return 'happy';
  if (!saved(a)) return 'neutral';
  const f = feeling(a.cat), turn = Math.floor(a.anim / 7 + a.cat) % 3;
  if (f === 'happy') return ['happy', 'neutral', 'playful'][turn];
  return f === 'content' && turn ? 'neutral' : f;
}
const react = (a, face, t) => { a.react = face; a.reactT = t; };
/** Better moods in a room mean better tips: from 10% less to 20% more. */
export function moodBonus(roomId) {
  const l = catsIn(roomId); if (!l.length) return 0;
  return Math.max(-.1, (l.reduce((n, i) => n + G.save.cats[i].mood, 0) / l.length - 50) / 250);
}

function sleep(a) { a.pose = 'sleep'; a.nap = true; }
const freePerches = (a, ok) => G.save.rooms[a.room].items.flatMap((it) => { const d = FURN[it.id]; return !d.perch || d.seat || !ok(d) ? [] : d.perch.map((_, n) => ({ uid: it.uid, n, it })).filter((s) => !G.rooms[a.room].actors.some((o) => o !== a && o.seat === it.uid && o.perch === s.n)); });
function goTo(a, g) {
  const p = bfs(a.room, a, beside(g.it)); if (!p) return false;
  a.goal = g; if (!g.toy) { a.seat = g.uid; a.perch = g.n; } a.path = p; a.state = 'walk';
  return true;
}
function getDown(a) { if (!a.on) return; Object.assign(a, { seat: null, perch: null, on: null, lift: 0, pose: 'sit' }); const c = bfsExit(a.room, a); a.x = c.x; a.y = c.y; }
/** Sends a cat to the nearest free bed, or lets it sleep where it is. */
export function napTime(a) {
  if (a.pose === 'sleep' || a.state === 'hop') return false;
  const here = a.state === 'perch' && isBed(a);
  if (!here) {
    const beds = freePerches(a, (d) => d.bed).sort((p, q) => Math.hypot(p.it.x - a.x, p.it.y - a.y) - Math.hypot(q.it.x - a.x, q.it.y - a.y));
    if (beds.length) { getDown(a); Object.assign(a, { goal: null, seat: null, perch: null, state: 'idle' }); if (goTo(a, beds[0])) { a.goal.nap = true; return true; } }
  }
  if (a.state !== 'perch') { a.path = null; a.goal = null; a.seat = null; a.state = 'idle'; }
  sleep(a);
  return true;
}
/** Walks to a toy in the room and plays with it. */
export function playNow(a) {
  const toys = G.save.rooms[a.room].items.filter((i) => FURN[i.id].toy); if (!toys.length || a.state === 'hop') return false;
  if (a.pose === 'sleep') wake(a);
  getDown(a); Object.assign(a, { goal: null, seat: null, perch: null });
  const it = pick(toys); return goTo(a, { uid: it.uid, it, toy: true });
}
/** The player tucks a sleepy cat in. */
export function tuckIn(a) { if (!napTime(a)) return false; cheer(saved(a), 5); emit('change'); return true; }
export function wake(a) {
  if (a.pose !== 'sleep') return false;
  const c = saved(a), early = c && c.energy < 70;
  a.pose = 'sit'; a.nap = false; a.t = rnd(4, 8); a.needT = rnd(8, 16);
  if (early) cheer(c, -8);
  react(a, 'surprised', 1.3); if (early) a.after = 'grumpy';
  emit('change');
  return true;
}
export function pet(a) {
  const c = saved(a);
  if (!(a.petT > 0)) { cheer(c, 5); a.petT = 5; }
  if (c?.mood >= 85) react(a, 'love', 2.4); else a.happy = 2.2;
  emit('change');
}
export function treat(a) {
  if (a.need === 'fish') return careFor(a);
  if (a.fullT > 0) { emit('toast', `${CATS[a.cat].name} is full`); return false; }
  if (!pay(5)) { emit('toast', 'You need 5 coins for fish'); return false; }
  const c = saved(a); a.fullT = 30; G.save.stats.fed++; cheer(c, 9); if (c && !G.flags.freeze) c.energy = percent(c.energy + 5, 80);
  a.happy = 2.6; emit('change');
  return true;
}
export const actorOf = (i) => { const r = G.save.cats[i]?.room; return r ? G.rooms[r].actors.find((o) => o.type === 'cat' && o.cat === +i && !o.stress) : null; };

function stepCat(a, room, dt) {
  a.anim += dt; a.t -= dt; a.happy = Math.max(0, a.happy - dt); a.petT = Math.max(0, (a.petT || 0) - dt); a.fullT = Math.max(0, (a.fullT || 0) - dt);
  if (a.reactT > 0 && (a.reactT -= dt) <= 0 && a.after) { react(a, a.after, 4); a.after = null; }
  const c = saved(a), energy = c ? c.energy : 80;
  if (c && !G.flags.freeze) live(a, c, dt);
  if (a.pose === 'sleep' && c) { if (G.flags.freeze ? a.t > 0 : c.energy < RESTED) return; a.pose = 'sit'; a.nap = false; a.happy = 1.6; a.t = rnd(2, 5); }
  if (!a.need && (a.needT -= dt) <= 0) a.need = Math.random() < .35 ? 'fish' : 'heart';
  if (a.state === 'walk') {
    a.pose = 'walk';
    if (!walk(a, dt, energy < TIRED ? .65 : energy < SLEEPY ? .9 : 1.25)) return;
    if (a.goal) { const it = G.save.rooms[room.id].items.find((i) => i.uid === a.goal.uid); if (it && a.goal.toy) { a.goal = null; a.state = 'play'; a.pose = 'sit'; a.t = rnd(5, 8); a.flip = it.x + foot(it).w / 2 > a.x; return; } if (it) { a.nap = a.goal.nap; a.state = 'hop'; a.hop = 0; a.from = { x: a.x, y: a.y }; const g = {}; sit(g, it, a.goal.n); a.to = g; return; } a.goal = null; a.seat = null; }
    a.state = 'idle'; a.pose = rest(c); a.t = rnd(3, 9);
  } else if (a.state === 'hop') {
    a.hop = Math.min(1, a.hop + dt * 2.6); const k = a.hop;
    a.x = a.from.x + (a.to.x - a.from.x) * k; a.y = a.from.y + (a.to.y - a.from.y) * k;
    a.lift = a.to.lift * k + Math.sin(k * Math.PI) * .6; a.on = a.to.on; a.pose = 'sit';
    if (k === 1) { a.lift = a.to.lift; a.state = 'perch'; a.t = rnd(12, 30); a.goal = null; if (a.nap || (energy < 65 && isBed(a))) sleep(a); else a.pose = Math.random() < .5 ? 'loaf' : 'sit'; }
  } else if (a.t <= 0) {
    if (a.state === 'play') cheer(c, 7);
    if (energy < 10 || (energy < SLEEPY && Math.random() < .3)) { napTime(a); return; }
    if (a.state === 'perch') getDown(a);
    const r = Math.random();
    if (energy > 45 && Math.random() < .22 && playNow(a)) return;
    if (r < .5) {
      // Loved furniture is three times as likely.
      const spots = freePerches(a, () => true).flatMap((s) => CATS[a.cat].loves.includes(s.it.id) ? [s, s, s] : [s]);
      if (spots.length && goTo(a, pick(spots))) return;
    }
    if (r < .85) { const p = freeTile(room.id), path = bfs(room.id, a, (c) => c.x === Math.floor(p.x) && c.y === Math.floor(p.y)); if (path) { a.path = path; a.state = 'walk'; return; } }
    a.state = 'idle'; a.pose = rest(c); a.t = rnd(4, 10);
  }
}
/** Cats that are content, weary or sad lie down more often. */
const rest = (c) => Math.random() < (!c ? 0 : c.energy < SLEEPY || c.mood < 40 ? .75 : c.mood >= 62 ? .45 : .2) ? 'loaf' : 'sit';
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

/** A customer who is not in the room yet, when there is one. */
function newFace(room) { const all = GUESTS.map((_, i) => i), free = all.filter((i) => !room.actors.some((a) => a.look === i)); return pick(free.length ? free : all); }
export function spawnGuest(roomId) {
  const room = G.rooms[roomId], seats = guestSeats(roomId).filter((i) => !seatTaken(room, i));
  if (!seats.length) return false;
  const seat = pick(seats), door = doorOf(roomId), start = { x: door.x + .5, y: door.y + 1.3 };
  const path = bfs(roomId, { x: door.x + .5, y: door.y }, beside(seat)) || [{ x: door.x + .5, y: door.y + .8 }];
  room.actors.push({ type: 'guest', look: newFace(room), room: roomId, ...start, path, seat: seat.uid, state: 'walk', pose: 'sit', anim: 0, t: 0, flip: false, happy: 0, lift: 0 });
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
      const n = Math.round(recipePrice(a.order) * (tipBonus() + moodBonus(room.id)));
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
  const n = (a.need === 'fish' ? 2 : 1) + up('treats') + loved(a) + (G.save.cats[a.cat].mood >= 82 ? 1 : 0);
  G.save.hearts += n; const star = addLove(a.cat, n); addXp(2);
  cheer(G.save.cats[a.cat], a.need === 'fish' ? 14 : 10); if (a.need === 'fish') a.fullT = 30;
  a.need = null; a.needT = rnd(14, 28) / (1 + loved(a) * .3) * (1.35 - G.save.cats[a.cat].mood / 200); a.happy = 3;
  if (G.save.cats[a.cat].mood >= 85) react(a, 'love', 3);
  emit('float', { room: a.room, x: a.x, y: a.y - (a.lift || 0) - 1.5, text: `+${n}`, icon: 'heart' }); emit('change'); if (star) emit('star', a.cat);
  return true;
}
export const catStars = (i) => { let n = 5; while (n > 1 && (G.save.cats[i]?.love || 0) < starLove(n)) n--; return n; };
/** Returns the number of stars if this love earned the cat a new one. */
function addLove(i, n) { const was = catStars(i); G.save.cats[i].love += n; return catStars(i) > was ? catStars(i) : 0; }

// ---------------------------------------------------------------- new cats

export const missingCats = () => CATS.map((_, i) => i).filter((i) => !G.save.cats[i] && !isDeleted(i));
/** Adds a cat to the player's cats. It comes to the cafe if there is space, and rests at home otherwise. */
export function adopt(i) {
  if (G.save.cats[i] || isDeleted(i)) return false;
  const room = catsIn('cafe').length < roomCap('cafe') ? 'cafe' : null;
  G.save.cats[i] = { room, love: 0, mood: 80, energy: 90 };
  if (room) spawnCat(room, i).happy = 4;
  addXp(20); persist(); emit('change'); log(`${CATS[i].name} moved in`);
  return true;
}

// ---------------------------------------------------------------- capsules

/** Every opened capsule is one point of capsule level experience. */
export function capsuleLevel(opened = G.save.capsules) { let l = 1; while (l < MAX_CAPSULE_LEVEL && opened >= capsulesFor(l + 1)) l++; return l; }
const catsOf = (rarity) => CATS.map((_, i) => i).filter((i) => CATS[i].rarity === rarity && !isDeleted(i));
/** The chance of each rarity, adding up to 1. A rarity without cats, because the player deleted them all, has no chance. */
export function pullOdds(rank, lv = capsuleLevel()) {
  const luck = TOKENS.find((c) => c.id === rank).luck * levelLuck(lv);
  const w = BASE_ODDS.map((n, r) => catsOf(r).length ? n * luck ** r : 0), all = w.reduce((a, b) => a + b, 0);
  return w.map((n) => all ? n / all : 0);
}
function drawRarity(odds) {
  let x = Math.random(), r = odds.findLastIndex((n) => n > 0);
  for (let k = 0; k < odds.length; k++) { if (x < odds[k]) { r = k; break; } x -= odds[k]; }
  return r;
}
/** Adds tokens to the player's purse. */
export function buyTokens(rank, n = 1, currency = 'coins') {
  const cost = TOKENS.find((c) => c.id === rank)[currency] * n;
  if (!G.flags.free) { if (G.save[currency] < cost) return false; G.save[currency] -= cost; }
  G.save.tokens[rank] += n; persist(); emit('change');
  return true;
}
/** Puts tokens into the machine. Returns the cats in the capsules, or null without enough tokens or when the player deleted every cat. */
export function insertTokens(rank, n = 1) {
  if (G.save.tokens[rank] < n || !pullOdds(rank).some((p) => p > 0)) return null;
  G.save.tokens[rank] -= n;
  const was = capsuleLevel(), cats = [];
  for (let k = 0; k < n; k++) {
    const forced = G.flags.rarity, r = forced !== '' && catsOf(+forced).length ? +forced : drawRarity(pullOdds(rank)), i = pick(catsOf(r)), isNew = !G.save.cats[i]; let star = 0;
    if (isNew) adopt(i);
    else { const d = DOUBLES[r]; star = addLove(i, d.love); G.save.hearts += d.hearts; cheer(G.save.cats[i], 10); addXp(4); }
    G.save.capsules++; cats.push({ i, rarity: r, isNew, star });
  }
  persist(); emit('change'); log(`Put in ${n} ${rank}: ${cats.map((c) => CATS[c.i].name + (c.isNew ? ' (new)' : '')).join(', ')}`);
  return { cats, levelUp: capsuleLevel() > was ? capsuleLevel() : 0 };
}
export function setCatRoom(i, roomId) {
  const c = G.save.cats[i];
  if (!c || (roomId && (c.room === roomId || catsIn(roomId).length >= roomCap(roomId)))) return false;
  if (c.room) G.rooms[c.room].actors = G.rooms[c.room].actors.filter((a) => a.cat !== i || a.type !== 'cat');
  c.room = roomId; if (roomId) spawnCat(roomId, i);
  persist(); emit('change');
  return true;
}
export const isDeleted = (i) => i in G.save.deleted;
/** Takes a cat out of the game for this player. Its hearts and mood are kept in case it is brought back. */
export function deleteCat(i) {
  if (isDeleted(i)) return false;
  const c = G.save.cats[i] ? { ...G.save.cats[i] } : null;
  if (c) removeCat(i);
  G.save.deleted[i] = c; persist(); emit('change'); log(`Deleted ${CATS[i].name}`);
  return true;
}
export function restoreCat(i) {
  if (!isDeleted(i)) return false;
  const c = G.save.deleted[i]; delete G.save.deleted[i];
  if (c) { G.save.cats[i] = { ...c, room: null }; if (c.room && G.save.rooms[c.room]) setCatRoom(i, c.room); }
  persist(); emit('change'); log(`Brought back ${CATS[i].name}`);
  return true;
}
export function removeCat(i) { setCatRoom(i, null); delete G.save.cats[i]; persist(); emit('change'); }

// ---------------------------------------------------------------- buying

/** What the next expansion in a direction ('cols' or 'rows') brings, or null at the largest size. */
export function growth(side) {
  const r = G.save.rooms.cafe, now = tiles(), size = r[side] + GROW;
  if (size > (side === 'cols' ? MAX_COLS : MAX_ROWS)) return null;
  const added = GROW * (side === 'cols' ? r.rows : r.cols);
  return { added, cats: catSpace(now + added) - catSpace(now), guests: Math.round((crowd(now + added) / crowd(now) - 1) * 100), level: sizeLevel(now + added), cost: growCost(now, added) };
}
export function growCafe(side) {
  const g = growth(side);
  if (!g || !allows(g.level) || !pay(g.cost)) return false;
  G.save.rooms.cafe[side] += GROW; layoutChanged('cafe'); addXp(g.added); persist(); emit('change'); emit('room'); log(`Cafe is now ${G.save.rooms.cafe.cols} by ${G.save.rooms.cafe.rows}`);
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
  const own = G.save[`${kind}s`], d = STYLES[kind][id];
  if (!own.includes(id)) { if (!pay(d.price)) return false; own.push(id); addXp(6); }
  G.save.rooms[G.save.room][kind] = id; persist(); emit('change');
  return true;
}

// ---------------------------------------------------------------- time

/** Earnings while away: a quarter of a normal pace, for up to 4 hours. */
export function offline(seconds) {
  // Cats nap while the game is closed and end up rested and calm, never worse than before a break.
  const k = Math.min(1, seconds / 3600);
  for (const c of Object.values(G.save.cats)) { c.energy += (100 - c.energy) * k; c.mood += (Math.max(65, c.mood * .9) - c.mood) * k; }
  if (seconds < 120) return null;
  const t = Math.min(seconds, 4 * 3600);
  const seats = guestSeats('cafe').length;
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
    if ((room.guestWait -= dt) <= 0) { room.guestWait = spawnTime() * rnd(.7, 1.3); spawnGuest(room.id); }
    for (const a of room.actors) a.type === 'cat' ? stepCat(a, room, dt) : stepGuest(a, room, dt);
    room.actors = room.actors.filter((a) => !a.gone);
  }
  if (!G.flags.freeze) for (const c of Object.values(G.save.cats)) if (!c.room) { c.energy = percent(c.energy + dt * .8, 80); c.mood += (65 - c.mood) * (1 - Math.exp(-dt / 180)); }
}
export { FURNITURE, RECIPES, rnd, pick };
