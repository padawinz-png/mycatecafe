// HUD, bottom bar, edit tray and the full screen sheets.
import { G, on, emit, level, allows, afford, up, roomCap, catsIn, recipePrice, catStars, nextCats, owns, adopt, setCatRoom, buyRoom, growRoom, buyRecipe, buyUpgrade, setStyle, placeNew, moveItem, storeItem, findSpot, canPlace, layoutChanged, persist, tipBonus, dismissVisitor, visitor, catReady, brewTime, decor, feeling, moodBonus, actorOf, isDeleted, deleteCat, restoreCat, careFor, pet, treat, tuckIn, wake } from './game.js';
import { CATS, NEW_CATS, FEELINGS, FURN, FURNITURE, TABS, RECIPES, UPGRADES, WALLPAPERS, FLOORS, ROOMS, ROOM, COLS, xpFor, adoptCost, recipeUpCost, upgradeCost, growCost } from './data.js';
import { artUri, icon, furnUri, cat, MOODS, catPortrait, catHeadIcon, mysteryCat, tree, cloud, uri } from './art.js';
import { view, thumb, WALL } from './scene.js';
import { sfx } from './audio.js';
import { native } from './native.js';

export const $ = (id) => document.getElementById(id);
export const num = (n) => n >= 1e6 ? `${(n / 1e6).toFixed(1)}M` : n >= 1e4 ? `${(n / 1e3).toFixed(1).replace(/\.0$/, '')}K` : Math.floor(n).toLocaleString('en-US');
export const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const img = (n, c = '') => `<img class="${c}" src="${icon(n)}" alt="">`;
const furn = (id, c = 'f') => `<img class="${c}" src="${furnUri(id)}" alt="">`;
export const catUri = (i, mood = 'neutral') => artUri(`cat:${i}:${mood}`, () => catPortrait(CATS[i], mood));
/** The two bars that every cat has. */
export const meters = (c) => `<div class="meters">${img('smile')}<span>Mood</span><div class="bar mood"><i style="width:${c.mood}%"></i></div>${img('bolt')}<span>Energy</span><div class="bar energy"><i style="width:${c.energy}%"></i></div></div>`;
const price = (n) => `<span class="tag ${afford(n) ? '' : 'r'}">${img('coin')}${num(n)}</span>`;

/** One click handler for the whole app: buttons carry data-act and an optional data-arg. */
const acts = {};
export const act = (name, fn) => { acts[name] = fn; };
document.addEventListener('click', (e) => {
  const b = e.target.closest('[data-act]'); if (!b || b.disabled) return;
  const quiet = acts[b.dataset.act]?.(b.dataset.arg, b); if (quiet !== 'quiet') sfx('tap');
});

let toastT;
export function toast(text) { const t = $('toast'); t.textContent = text; t.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('on'), 2200); }
on('toast', (t) => { toast(t); sfx('no'); });
const poor = () => { toast('Not enough coins yet'); sfx('no'); return 'quiet'; };

let modalQ = [];
export function modal(html) { if (!$('modal').hidden) { modalQ.push(html); return; } $('modal').innerHTML = `<div class="card">${html}</div>`; $('modal').hidden = false; }
export function closeModal() { $('modal').hidden = true; const n = modalQ.shift(); if (n) modal(n); }
act('modal-close', closeModal);
let onYes;
export function ask(title, text, yes, fn) { onYes = fn; modal(`<h2>${title}</h2><p class="muted">${text}</p><div class="acts"><button class="btn white" data-act="modal-close">Cancel</button><button class="btn" data-act="yes">${yes}</button></div>`); }
act('yes', () => { closeModal(); onYes?.(); });

// ---------------------------------------------------------------- HUD and bottom bar

const money = () => `<div class="pill">${img('coin')}<span>${num(G.save.coins)}</span></div><div class="pill">${img('heart')}<span>${num(G.save.hearts)}</span></div>`;
let updateWaiting = false;
export function setUpdateWaiting(v) { updateWaiting = v; hud(); }
export function hud() {
  const l = level(), a = xpFor(l), b = xpFor(l + 1);
  $('hud').innerHTML = money() + (G.editing ? '<button class="btn green right" data-act="done">Done</button>'
    : `<button class="pill cozy" data-act="cozy">Cozy ${l}<span class="bar"><i style="width:${Math.min(100, (G.save.xp - a) / (b - a) * 100)}%"></i></span></button>`);
  strip();
  document.querySelector('[data-arg=album]')?.classList.toggle('dot', !!visitor.actor || CATS.some((_, i) => catReady(i)));
}
function strip() {
  if (G.editing) { $('strip').hidden = true; return; }
  $('strip').hidden = false;
  const ids = ROOMS.filter((r) => G.save.rooms[r.id]).map((r) => r.id);
  const html = `<div class="rooms">${ids.length > 1 ? ids.map((id) => { const n = id === G.save.room ? 0 : G.rooms[id].actors.filter((a) => a.state === 'order' || a.need || a.visitor).length; return `<button class="chip ${id === G.save.room ? 'on' : ''}" data-act="room" data-arg="${id}">${ROOM[id].name}${n ? `<b>${n}</b>` : ''}</button>`; }).join('') : ''}</div><button class="chip" data-act="open" data-arg="gallery">Gallery</button><button class="round bug ${updateWaiting ? 'new' : ''}" data-act="open" data-arg="debug" aria-label="Debug menu">${img('bug')}</button>`;
  if (html !== strip.last) { const x = $('strip').querySelector('.rooms')?.scrollLeft || 0; $('strip').innerHTML = strip.last = html; $('strip').querySelector('.rooms').scrollLeft = x; }
}
setInterval(() => G.save && strip(), 700);
$('nav').innerHTML = [['cat', 'Cats', 'album'], ['cup', 'Menu', 'menu'], ['sofa', 'Edit', 'edit'], ['bag', 'Shop', 'shop'], ['map', 'Expand', 'map']]
  .map(([i, t, a]) => a === 'edit' ? `<button class="main" data-act="edit"><span>${img(i)}</span>${t}</button>` : `<button data-act="open" data-arg="${a}">${img(i)}${t}</button>`).join('');
act('room', (id) => { G.save.room = id; emit('room'); hud(); });
act('cozy', () => { const l = level(); modal(`<h2>Cozy level ${l}</h2><p class="muted">Serve guests, care for cats and add new furniture to level up.</p>
  <div class="kv"><span>Next level</span><b>${Math.max(0, xpFor(l + 1) - G.save.xp)} points to go</b><span>Decor</span><b>${decor()}</b><span>Guests pay</span><b>+${Math.round((tipBonus() - 1) * 100)}%</b><span>Cat moods here</span><b>${moodBonus(G.save.room) < 0 ? '' : '+'}${Math.round(moodBonus(G.save.room) * 100)}%</b><span>Drinks take</span><b>${brewTime().toFixed(1)} s</b></div>
  <button class="toggle ${G.save.settings.sound ? 'on' : ''}" data-act="sound"><span>Sound</span><i></i></button><button class="btn wide" data-act="modal-close">Back to the cafe</button>`); });
act('sound', (_, b) => { G.save.settings.sound = !G.save.settings.sound; b.classList.toggle('on', G.save.settings.sound); persist(); });

// ---------------------------------------------------------------- edit mode

let tab = 'seats';
act('edit', () => startEdit());
export function startEdit(t) { if (t) tab = t; closeSheet(); G.editing = true; peek(); $('nav').hidden = true; $('tray').hidden = false; hud(); tray(); if (!G.save.tips.edit) { G.save.tips.edit = 1; toast('Tap a piece to add it. Tap furniture to move it.'); } }
act('done', () => { if (view.held && !confirmHeld()) cancelHeld(); G.editing = false; $('nav').hidden = false; $('tray').hidden = true; layoutChanged(G.save.room); persist(); hud(); });
act('tab', (t) => { tab = t; tray(); $('tray').querySelector('.stickers').scrollTop = 0; });

const style = (kind, d) => { const own = G.save[`${kind}s`].includes(d.id), cur = G.save.rooms[G.save.room][kind] === d.id;
  const bg = kind === 'floor' ? d.kind === 'plank' ? `repeating-linear-gradient(${d.a} 0 1.2rem, ${d.b} 1.2rem 1.4rem)` : `repeating-conic-gradient(${d.a} 0 25%, ${d.b} 0 50%) 0 0/2.8rem 2.8rem` : d.kind === 'stripe' ? `repeating-linear-gradient(90deg, ${d.a} 0 .8rem, ${d.b} .8rem 1.6rem)` : `radial-gradient(circle, ${d.b} 30%, transparent 33%) 0 0/1.6rem 1.6rem, ${d.a}`;
  return `<button class="sticker" data-act="style" data-arg="${kind}:${d.id}"><span class="swatch" style="background:${bg}"></span>${cur ? '<span class="tag y">In use</span>' : own ? '<span class="tag g">Owned</span>' : price(d.price)}</button>`; };
act('style', (a) => { const [k, id] = a.split(':'); if (!setStyle(k, id)) return poor(); sfx('place'); refresh(); return 'quiet'; });
const sticker = (d) => { const n = G.save.stash[d.id], h = view.held?.isNew && view.held.id === d.id, ok = allows(d.level) || n;
  return `<button class="sticker ${ok ? '' : 'locked'}" data-act="take" data-arg="${d.id}" aria-label="${d.name}"><img class="art" src="${furnUri(d.id)}" alt="">${h ? '<span class="tag y">Placing</span>' : n ? `<span class="tag g">${n} in box</span>` : ok ? price(d.price) : `<span class="tag">Cozy ${d.level}</span>`}</button>`; };
function tray() {
  const old = $('tray').querySelector('.stickers')?.scrollTop || 0;
  $('tray').innerHTML = `<div class="tabs">${TABS.map(([id, t]) => `<button class="${id === tab ? 'on' : ''}" data-act="tab" data-arg="${id}">${t}</button>`).join('')}</div>
    <div class="stickers">${FURNITURE.filter((d) => d.tab === tab).sort((a, b) => a.level - b.level).map(sticker).join('')}${tab === 'walls' ? WALLPAPERS.map((d) => style('wall', d)).join('') + FLOORS.map((d) => style('floor', d)).join('') : ''}</div>`;
  $('tray').querySelector('.stickers').scrollTop = old;
}
export function take(id) {
  const d = FURN[id];
  if (!G.save.stash[id]) { if (!allows(d.level)) { toast(`Unlocks at cozy level ${d.level}`); return false; } if (!afford(d.price)) { poor(); return false; } }
  if (view.held && !view.held.isNew) confirmHeld() || cancelHeld();
  const y = Math.round((view.scroll + view.h / 2) / view.tile - WALL), s = findSpot(G.save.room, id, y);
  if (!s) { toast('No room for this. Move something or expand the floor.'); sfx('no'); return false; }
  view.held = { uid: 0, id, ...s, flip: false, isNew: true };
  if (d.layer === 'wall') view.scroll = 0;
  showHeld(); tray(); sfx('pop');
  return true;
}
act('take', (id) => { if (!G.editing) { startEdit(FURN[id].tab); } take(id); return 'quiet'; });
on('pick', (it) => { view.held = { ...it, from: it }; showHeld(); sfx('pop'); });
on('held', () => showHeld());
export function showHeld() {
  const h = view.held, el = $('held'); el.hidden = !h; if (!h) return;
  const d = FURN[h.id], ok = canPlace(G.save.room, h), T = view.tile, wall = d.layer === 'wall';
  const x0 = h.x * T, x1 = (h.x + d.w) * T, bottom = (wall ? WALL - .56 : WALL + h.y + d.h) * T - view.scroll;
  const r = 2.3 * parseFloat(getComputedStyle(document.documentElement).fontSize), px = (x) => Math.max(r, Math.min(view.w - r, x)), py = (y) => Math.max(r, Math.min(view.h - r, y));
  let y = py(bottom - T * .55), L = x0 - r * 1.05, R = x1 + r * 1.05; if (L < r) { L = r; R = Math.max(R, L + r * 2.2); } if (R > view.w - r) { R = view.w - r; L = Math.min(L, R - r * 2.2); }
  const up2 = y + r * 1.9 > view.h - r * .5 ? -1 : 1, b = (c, i, X, Y, a, lab) => `<button class="round ${c}" style="left:${px(X)}px;top:${py(Y)}px" data-act="${a}" aria-label="${lab}">${img(i)}</button>`;
  el.style.opacity = view.dragging ? .25 : 1;
  el.innerHTML = b('no', 'closeW', L, y, 'h-no', 'Cancel') + b('flip', 'flip', L, y + up2 * r * 1.9, 'h-flip', 'Flip') + b(ok ? 'ok' : 'bad', 'check', R, y, 'h-ok', 'Place') + (h.isNew || d.fixed ? '' : b('store', 'box', R, y + up2 * r * 1.9, 'h-store', 'Put away'));
}
function drop() { view.held = null; showHeld(); layoutChanged(G.save.room); tray(); hud(); }
export function confirmHeld() {
  const h = view.held; if (!h) return true;
  if (!canPlace(G.save.room, h)) { toast(h.id && FURN[h.id].layer === 'floor' && h.y + FURN[h.id].h === G.save.rooms[G.save.room].rows ? 'Keep the door mat clear' : 'That spot is taken'); sfx('no'); return false; }
  const done = h.isNew ? placeNew(G.save.room, h.id, h.x, h.y, h.flip) : moveItem(G.save.room, h.from, h.x, h.y, h.flip);
  if (!done) { poor(); return false; }
  sfx('place'); drop(); return true;
}
function cancelHeld() { drop(); }
act('h-no', cancelHeld); act('h-ok', () => { confirmHeld(); return 'quiet'; });
act('h-flip', () => { view.held.flip = !view.held.flip; });
act('h-store', () => { storeItem(G.save.room, view.held.from); drop(); toast('Put away in your box'); });

// ---------------------------------------------------------------- sheets

let open = null, sel = 0, shopTab = 'upgrades', plot = null;
const sheets = {};
export const addSheet = (name, fn, cls = '') => { sheets[name] = { fn, cls }; };
export function openSheet(name) { if (G.editing) return; $('toast').classList.remove('on'); open = name; $('sheet').className = sheets[name].cls; $('sheet').hidden = false; $('sheet').innerHTML = ''; refresh(); }
export function closeSheet() { open = null; review = null; $('sheet').hidden = true; $('sheet').innerHTML = ''; hud(); }
export const sheetOpen = () => open;
export function refresh() {
  hud(); if (G.editing) tray(); if (!open) return;
  const s = $('sheet').querySelector('.scroll')?.scrollTop || 0, tx = $('sheet').querySelector('.tabs')?.scrollLeft || 0;
  sheets[open].fn($('sheet'));
  const n = $('sheet').querySelector('.scroll'), t = $('sheet').querySelector('.tabs'); if (n) n.scrollTop = s; if (t) t.scrollLeft = tx;
}
act('open', openSheet); act('close', () => { if (!endReview()) closeSheet(); });
export const title = (t) => `<h1>${t}</h1>`;
export const head = (left) => `<div class="head">${left}<button class="round" data-act="close" aria-label="Close">${img('close')}</button></div>`;

const needText = (i) => { const d = CATS[i], miss = d.loves.find((id) => !owns(id)); return !allows(d.level) ? `Reach cozy level ${d.level}` : miss ? `Place a ${FURN[miss].name.toLowerCase()}` : 'On the way to your cafe'; };
addSheet('album', (el) => {
  if (isDeleted(sel)) sel = +(Object.keys(G.save.cats)[0] ?? CATS.findIndex((_, i) => !isDeleted(i)));
  if (sel < 0) { el.innerHTML = head('') + `${title('Cat album')}<div class="card"><p style="margin-bottom:.8rem">You deleted every cat. Bring some back in the gallery.</p><button class="btn wide" data-act="open" data-arg="gallery">Gallery</button></div>`; sel = 0; return; }
  const have = Object.keys(G.save.cats).length, d = CATS[sel], own = G.save.cats[sel], next = nextCats().sort((a, b) => CATS[a].level - CATS[b].level)[0];
  const stars = (n) => `<div class="stars">${[1, 2, 3, 4, 5].map((k) => img(k <= n ? 'star' : 'starOff')).join('')}</div>`;
  const loves = `<div class="loves">${d.loves.length ? d.loves.map((id) => `<div>${furn(id)}${owns(id) ? img('check', 'got') : ''}</div>`).join('') : '<span class="muted">Everything about<br>your cafe</span>'}</div>`;
  const where = own ? (own.room ? `<button class="btn small white" data-act="rest" data-arg="${sel}">In the ${ROOM[own.room].name}</button>` : `<button class="btn small green" data-act="invite" data-arg="${sel}">Invite to ${ROOM[G.save.room].name}</button>`) : `<span class="muted">${needText(sel)}</span>`;
  const miss = next !== undefined && CATS[next].loves.find((id) => !owns(id));
  el.innerHTML = head(`<div class="pill">${img('cat')}${have}/${CATS.length - Object.keys(G.save.deleted).length}</div><div class="pill">${img('heart')}${num(G.save.hearts)}</div><button class="btn small violet" data-act="open" data-arg="gallery">${img('gallery')}Gallery</button>`) + `${title('Cat album')}
    <div class="hero"><div class="pic">${own ? `<img class="cat" src="${catUri(sel, own.mood !== undefined ? feeling(sel) : 'neutral')}" alt="">` : `<img style="height:9rem;bottom:3rem" src="${artUri('mystery', mysteryCat)}" alt="">`}</div>
    <div class="card"><h2>${own ? d.name : '???'}</h2>${stars(own ? catStars(sel) : 0)}${own ? `<span class="feel">${FEELINGS[feeling(sel)][0]}</span>${meters(own)}` : ''}${own && !d.loves.length ? '' : `<span class="muted">Loves</span>${loves}`}${where}</div></div>
    <div class="card scroll" style="padding:.9rem"><div class="album">${CATS.map((c, i) => { const o = G.save.cats[i]; if (isDeleted(i)) return ''; return `<button class="${i === sel ? 'on' : ''} ${o ? '' : catReady(i) ? 'q ready' : 'q'}" data-act="cat" data-arg="${i}">${o ? `<img class="c" src="${catUri(i, feeling(i))}" alt="">${o.room ? '' : img('zzz', 'z')}${c.name.split(' ').pop()}` : `<img class="c" src="${artUri('mystery', mysteryCat)}" alt="">???`}</button>`; }).join('')}</div></div>`
    + (next === undefined ? '' : `<div class="card hint">${miss ? furn(miss) : `<img class="f" src="${artUri('mystery', mysteryCat)}" alt="">`}<div>${needText(next)}<small>to attract the next cat</small></div>${miss && allows(FURN[miss].level) ? `<button class="btn" data-act="take-close" data-arg="${miss}">Edit</button>` : ''}</div>`);
});
act('take-close', (id) => { closeSheet(); startEdit(FURN[id].tab); take(id); });
act('cat', (i) => { sel = +i; refresh(); });
act('rest', (i) => { const others = Object.keys(G.save.rooms).filter((id) => id !== G.save.cats[i].room); modal(`<h2>Move ${CATS[i].name}?</h2><p class="muted">Each room has space for a few cats.</p>${others.map((id) => `<button class="btn wide white" data-act="moveto" data-arg="${i}:${id}" ${catsIn(id).length >= roomCap(id) ? 'disabled' : ''}>${ROOM[id].name} ${catsIn(id).length}/${roomCap(id)}</button>`).join('')}<button class="btn wide violet" data-act="moveto" data-arg="${i}:">Rest at home</button><button class="btn wide white" data-act="modal-close">Stay here</button>`); });
act('moveto', (a) => { const [i, id] = a.split(':'); closeModal(); setCatRoom(+i, id || null); refresh(); });
act('invite', (i) => { if (!setCatRoom(+i, G.save.room)) { emit('toast', `The ${ROOM[G.save.room].name} is full (${roomCap(G.save.room)} cats)`); return 'quiet'; } sfx('meow'); refresh(); return 'quiet'; });
export const pickCat = (i) => { sel = i; };

function meet(i) {
  const d = CATS[i], c = adoptCost(d), ok = G.flags.free || G.save.hearts >= c;
  modal(`<img class="big" src="${catUri(i, 'happy')}" alt=""><h2>${d.name} wants to move in!</h2><div class="stars">${[1, 2, 3, 4, 5].map((k) => img(k <= d.stars ? 'star' : 'starOff')).join('')}</div>
    <p class="muted">${ok ? 'Welcome this cat to your cafe?' : `You need ${c - G.save.hearts} more hearts. Tap heart bubbles above your cats.`}</p>
    <div class="acts"><button class="btn white" data-act="modal-close">Later</button><button class="btn green" data-act="adopt" data-arg="${i}" ${ok ? '' : 'disabled'}>${img('heart')}${c}</button></div>`);
}
on('meet', meet);
act('adopt', (i) => { closeModal(); if (!adopt(+i)) return; sfx('fanfare'); sel = +i; const r = G.save.cats[i].room; toast(r ? `${CATS[i].name} joined the ${ROOM[r].name}` : `${CATS[i].name} joined! Your rooms are full, so they rest at home.`); hud(); return 'quiet'; });
on('visitor', (a) => { toast(`A new cat is at the door of the ${ROOM[a.room].name}`); sfx('meow'); });

// ---------------------------------------------------------------- gallery: every cat on one page, or one at a time to keep or delete

let galTab = 'new', review = null, posing = 0, lastAct = null;
const galList = () => CATS.map((_, i) => i).filter((i) => galTab === 'deleted' ? isDeleted(i) : !isDeleted(i) && (galTab === 'all' || i >= NEW_CATS));
const poseUri = (i, pose) => artUri(`pose:${i}:${pose}`, () => cat(CATS[i], pose, 'neutral'));
addSheet('gallery', (el) => {
  const gone = Object.keys(G.save.deleted).length;
  if (review) { const i = review.list[review.at]; i === undefined ? reviewEnd(el) : reviewOne(el, i); return; }
  const list = galList(), tabs = [['new', `New (${CATS.map((_, i) => i).filter((i) => i >= NEW_CATS && !isDeleted(i)).length})`], ['all', `All (${CATS.length - gone})`], ['deleted', `Deleted (${gone})`]];
  const from = galTab === 'new' ? list.findIndex((i) => i >= G.save.reviewAt) : 0, resume = galTab === 'new' && G.save.reviewAt > NEW_CATS && from > 0;
  el.innerHTML = head(`<div class="pill">${img('cat')}${CATS.length - gone} cats</div>`) + `${title('Cat gallery')}<div class="tabs">${tabs.map(([id, t]) => `<button class="${id === galTab ? 'on' : ''}" data-act="gal-tab" data-arg="${id}">${t}</button>`).join('')}</div>
    ${galTab === 'deleted' || !list.length ? '' : `<button class="btn wide" style="margin-bottom:.8rem;flex:none" data-act="gal-start" data-arg="${resume ? list[from] : list[0]}">${resume ? `Continue at ${CATS[list[from]].name}` : 'Look one by one'}</button>`}
    <div class="card scroll" style="padding:.9rem">${list.length ? `<div class="gallery">${list.map((i) => `<button data-act="${galTab === 'deleted' ? 'gal-back' : 'gal-start'}" data-arg="${i}"><img loading="lazy" src="${catUri(i)}" alt=""><b>${CATS[i].name}</b>${galTab === 'deleted' ? '<span class="tag g">Bring back</span>' : ''}</button>`).join('')}</div>` : `<p class="muted" style="text-align:center;padding:2rem 0">${galTab === 'deleted' ? 'No deleted cats. Cats you delete can be brought back here.' : 'No cats left here.'}</p>`}</div>
    ${galTab === 'deleted' && gone ? '<button class="btn wide white" style="margin-top:.8rem;flex:none" data-act="gal-copy">Copy the list of names</button>' : ''}`;
});
function reviewOne(el, i) {
  const d = CATS[i];
  el.innerHTML = head(`<div class="pill" style="padding-left:1.1rem">${review.at + 1} of ${review.list.length}</div>${lastAct ? `<button class="btn small white" data-act="gal-undo">${img('undo')}Undo</button>` : ''}`) + `<div class="card review"><h2>${d.name}</h2><div class="stars">${[1, 2, 3, 4, 5].map((k) => img(k <= d.stars ? 'star' : 'starOff')).join('')}</div>
    <button class="big" data-act="gal-mood" aria-label="Show another mood"><img src="${catUri(i, MOODS[posing])}" alt=""></button><span class="feel">${posing ? FEELINGS[MOODS[posing]][0] : 'Tap the cat to see its moods'}</span>
    <div class="poses">${['sit', 'walk1', 'sleep'].map((p) => `<img src="${poseUri(i, p)}" alt="">`).join('')}</div>
    <span class="muted">${G.save.cats[i] ? 'Lives with you' : `Comes at cozy level ${d.level}`}</span>${d.loves.length ? `<span class="muted">Loves</span><div class="loves">${d.loves.map((id) => `<div>${furn(id)}</div>`).join('')}</div>` : ''}</div>
    <div class="choose"><button class="btn red" data-act="gal-delete">Delete</button><button class="btn green" data-act="gal-skip">Skip</button></div><p class="muted" style="text-align:center;flex:none;margin-top:.6rem">Skip keeps the cat. Deleted cats can be brought back.</p>`;
}
function reviewEnd(el) {
  el.innerHTML = head(lastAct ? `<button class="btn small white" data-act="gal-undo">${img('undo')}Undo</button>` : '') + `<div class="card review"><h2>That was the last cat</h2><p class="muted">You kept ${review.list.filter((i) => !isDeleted(i)).length} and deleted ${review.list.filter(isDeleted).length}.</p><button class="btn wide green" data-act="close">Back to the gallery</button></div>`;
}
const turn = (by) => { review.at += by; posing = 0; const i = review.list[review.at]; if (galTab === 'new') G.save.reviewAt = i ?? 0; persist(); refresh(); };
act('gal-tab', (t) => { galTab = t; $('sheet').innerHTML = ''; refresh(); });
act('gal-start', (i) => { const list = galList(); review = { list, at: list.indexOf(+i) }; lastAct = null; turn(0); });
act('gal-mood', () => { posing = (posing + 1) % MOODS.length; refresh(); });
act('gal-skip', () => { lastAct = { i: null }; turn(1); });
act('gal-delete', () => { const i = review.list[review.at]; deleteCat(i); lastAct = { i }; turn(1); toast(`${CATS[i].name} is deleted`); });
act('gal-undo', () => { if (lastAct.i !== null) restoreCat(lastAct.i); lastAct = null; turn(-1); });
act('gal-back', (i) => { restoreCat(i); toast(`${CATS[i].name} is back`); refresh(); });
act('gal-copy', () => { native.copy(`Deleted cats: ${Object.keys(G.save.deleted).map((i) => CATS[i].name).join(', ')}`); toast('Copied. Paste it in the chat to remove them for good.'); });
/** Leaves the one by one view. Returns false when it was not open. */
export function endReview() { if (open !== 'gallery' || !review) return false; review = null; $('sheet').innerHTML = ''; refresh(); return true; }

addSheet('menu', (el) => {
  el.innerHTML = head(money()) + `${title('Menu')}<div class="card scroll">${RECIPES.map((r) => { const lv = G.save.recipes[r.id], ok = allows(r.level), cost = lv ? recipeUpCost(r, lv) : r.cost;
    return `<div class="row ${lv || ok ? '' : 'locked'}">${img(r.id)}<div><b>${r.name}</b><small>${lv ? `Level ${lv} · sells for ${recipePrice(r.id)}` : `Sells for ${r.price}`}</small></div>${lv >= 10 ? '<span class="tag y">Max</span>' : lv || ok ? `<button class="btn small ${lv ? 'yellow' : 'green'}" data-act="recipe" data-arg="${r.id}">${img('coin')}${num(cost)}</button>` : `<span class="tag">Cozy ${r.level}</span>`}</div>`; }).join('')}</div>`;
});
act('recipe', (id) => { const had = G.save.recipes[id]; if (!buyRecipe(id)) return poor(); sfx(had ? 'coin' : 'fanfare'); if (!had) toast(`${RECIPES.find((r) => r.id === id).name} is on the menu`); refresh(); return 'quiet'; });

addSheet('shop', (el) => {
  const body = shopTab === 'upgrades' ? `<div class="card scroll">${UPGRADES.map((u) => { const lv = up(u.id), c = upgradeCost(u, lv); return `<div class="row">${img(u.icon)}<div><b>${u.name}</b><small>${u.text}<br>${lv} of ${u.max}</small></div>${lv >= u.max ? '<span class="tag y">Max</span>' : `<button class="btn small yellow" data-act="upgrade" data-arg="${u.id}">${img('coin')}${num(c)}</button>`}</div>`; }).join('')}</div>`
    : `<div class="card scroll" style="padding:.6rem;display:flex"><div class="stickers" style="overflow:visible;height:max-content;border-radius:1.4rem">${shopTab === 'furniture' ? FURNITURE.filter((d) => !d.fixed).sort((a, b) => a.level - b.level || a.price - b.price).map(sticker).join('') : WALLPAPERS.map((d) => style('wall', d)).join('') + FLOORS.map((d) => style('floor', d)).join('')}</div></div>`;
  el.innerHTML = head(money()) + `${title('Shop')}<div class="tabs">${[['upgrades', 'Upgrades'], ['furniture', 'Furniture'], ['styles', 'Walls & floors']].map(([id, t]) => `<button class="${shopTab === id ? 'on' : ''}" data-act="shoptab" data-arg="${id}">${t}</button>`).join('')}</div>${body}`;
});
act('shoptab', (t) => { shopTab = t; $('sheet').innerHTML = ''; refresh(); });
act('upgrade', (id) => { if (!buyUpgrade(id)) return poor(); sfx('coin'); refresh(); return 'quiet'; });

// ---------------------------------------------------------------- map

const SPOTS = { bakery: [1, 1, 45, 24], pond: [54, 1, 45, 24], nap: [0, 32, 21, 30], cafe: [26, 29, 48, 45], salon: [79, 32, 21, 30], garden: [21, 79, 58, 21] };
const PLOT_BG = { bakery: '#fbeac0', pond: '#d3e8ef', nap: '#e6ddee', salon: '#fbdcd0', garden: '#e4edd6' };
let mapRun = 0;
addSheet('map', (el) => {
  plot ||= ROOMS.find((r) => !G.save.rooms[r.id])?.id || 'cafe';
  const r = ROOM[plot], s = G.save.rooms[plot], ok = allows(r.level), run = ++mapRun;
  const grow = s && s.rows < r.maxRows ? growCost(r, s.rows) : 0;
  const deco = [[4, 66, 'p'], [84, 65, 'g'], [3, 84, 'g'], [86, 83, 'p']].map(([x, y, c]) => `<img class="deco" style="left:${x}%;top:${y}%;height:12%" src="${artUri(`tree${c}`, () => c === 'p' ? tree('#f4bdb0', '#fbdcd0') : tree('#94c08a', '#b5d3a8'))}" alt="">`).join('');
  el.innerHTML = head(money()) + `<div class="town">${deco}${ROOMS.map((p) => { const [x, y, w, h] = SPOTS[p.id], own = G.save.rooms[p.id], can = allows(p.level);
    return `<button class="plot ${p.id === plot ? 'sel' : ''}" style="left:${x}%;top:${y}%;width:${w}%;height:${h}%;background-color:${PLOT_BG[p.id] || '#fff'}" data-act="plot" data-arg="${p.id}">${own ? `<canvas data-room="${p.id}"></canvas>` : `<span class="in"><span class="badge ${can ? 'go' : ''}">${img(can ? 'plus' : 'lock')}</span><span class="lab">${p.name}${can ? '' : `<small>Level ${p.level}</small>`}</span></span>`}</button>`; }).join('')}
    <img class="deco" style="left:-4%;top:24%;height:9%" src="${artUri('cloud', cloud)}" alt=""><img class="deco" style="right:-6%;top:24%;height:9%" src="${artUri('cloud', cloud)}" alt=""></div>
    <div class="card plan" style="margin-top:1.2rem"><div class="pic">${furn(r.art || 'counter')}</div><div><h2>${r.name}</h2>${s ? `<div class="facts"><span>${img('cat')}${catsIn(plot).length}/${roomCap(plot)} cats</span><span class="muted">${s.rows * COLS} tiles</span></div>${grow ? `<span class="muted">Next: +14 tiles, +1 cat</span>` : '<span class="muted">Fully grown</span>'}` : `<div class="facts"><span>${img('cat')}+${r.cats} cats</span><span class="muted">+${r.rows * COLS} tiles</span></div>${ok ? `<div class="bar"><i style="width:${Math.min(100, G.save.coins / r.price * 100)}%"></i></div>` : `<span class="muted">Opens at cozy level ${r.level}</span>`}`}</div>
    ${s ? `<div class="wide" style="display:flex;gap:.8rem"><button class="btn green" style="flex:1" data-act="visit" data-arg="${plot}">Visit</button>${grow ? `<button class="btn yellow" style="flex:1.4" data-act="grow" data-arg="${plot}">${img('coin')}${num(grow)} Expand</button>` : ''}</div>` : `<button class="btn yellow wide" data-act="build" data-arg="${plot}" ${ok ? '' : 'disabled'}>${img('coin')}${num(r.price)} Build</button>`}</div>`;
  el.querySelectorAll('canvas[data-room]').forEach(async (c) => { const t = await thumb(c.dataset.room, c.clientWidth); if (run !== mapRun) return; c.width = t.width; c.height = t.height; c.getContext('2d').drawImage(t, 0, 0); });
}, 'map');
act('plot', (id) => { plot = id; refresh(); });
act('visit', (id) => { G.save.room = id; closeSheet(); emit('room'); hud(); });
act('build', (id) => { if (!buyRoom(id)) return poor(); sfx('fanfare'); toast(`${ROOM[id].name} is open. Visit it and decorate!`); refresh(); return 'quiet'; });
act('grow', (id) => { if (!growRoom(id)) return poor(); sfx('fanfare'); toast('Your floor just got bigger'); refresh(); emit('room'); return 'quiet'; });

on('level', (l) => {
  if (open === 'debug') { toast(`Cozy level ${l}`); return; }
  const f = FURNITURE.filter((d) => d.level === l), r = RECIPES.filter((d) => d.level === l), p = ROOMS.filter((d) => d.level === l);
  sfx('fanfare');
  modal(`<h2>Cozy level ${l}!</h2>${f.length + r.length + p.length ? `<p class="muted">New in your cafe</p><div class="unlocks">${f.map((d) => furn(d.id)).join('')}${r.map((d) => img(d.id)).join('')}</div>${p.map((d) => `<b>${d.name} can be built</b>`).join('')}` : '<p class="muted">Your cafe feels cozier than ever.</p>'}<button class="btn green wide" data-act="modal-close">Yay!</button>`);
});
// ---------------------------------------------------------------- the tapped cat

let peeked = null, peekT = 0;
on('peek', (a) => { peeked = a; peekT = 7; peek(); });
on('room', () => { peeked = null; peek(); });
function peek() {
  const el = $('peek'), a = peeked && G.save.cats[peeked.cat] && actorOf(peeked.cat);
  if (!a || G.editing || peekT <= 0) { peeked = null; if (!el.hidden) { el.hidden = true; el.innerHTML = peek.last = ''; } return; }
  const c = G.save.cats[a.cat], f = feeling(a.cat), asleep = a.pose === 'sleep';
  const html = `<img class="face" src="${catUri(a.cat, f)}" alt=""><div><b>${CATS[a.cat].name}</b> <span class="say">${FEELINGS[f][0]}. ${FEELINGS[f][1]}</span>${meters({ mood: Math.round(c.mood), energy: Math.round(c.energy) })}</div>
    <div class="acts"><button class="btn small" data-act="c-pet" ${asleep ? 'disabled' : ''}>Pet</button><button class="btn small yellow" data-act="c-treat" ${asleep ? 'disabled' : ''}>${img('coin')}5 Fish</button>${asleep ? '<button class="btn small violet" data-act="c-wake">Wake up</button>' : '<button class="btn small violet" data-act="c-nap">Nap</button>'}</div>`;
  el.hidden = false; el.classList.toggle('high', (a.y - (a.lift || 0) + WALL) * view.tile - view.scroll > view.h * .62); if (html !== peek.last) el.innerHTML = peek.last = html;
}
setInterval(() => { if (peeked) { peekT -= .5; peek(); } }, 500);
const care = (name, fn, sound) => act(name, () => { const a = peeked && actorOf(peeked.cat); if (!a) return; peekT = 7; if (fn(a) !== false) sfx(sound); peek(); return 'quiet'; });
care('c-pet', (a) => a.need === 'heart' ? careFor(a) : pet(a), 'meow'); care('c-treat', treat, 'heart'); care('c-nap', tuckIn, 'pop'); care('c-wake', wake, 'meow');

let hudQ = false;
on('change', () => { if (hudQ) return; hudQ = true; requestAnimationFrame(() => { hudQ = false; hud(); }); });
export function welcome(o) { modal(`<h2>Welcome back!</h2><p class="muted">Your cats kept the cafe running.</p><div class="facts" style="font-size:2rem"><span>${img('coin')}+${num(o.coins)}</span><span>${img('heart')}+${num(o.hearts)}</span></div><button class="btn green wide" data-act="modal-close">Thank you!</button>`); }
export { catHeadIcon, uri, img, dismissVisitor };
