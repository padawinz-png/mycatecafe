// HUD, bottom bar, edit tray and the full screen sheets.
import { G, on, emit, level, allows, afford, up, roomCap, catsIn, recipePrice, catStars, catGift, catGifts, missingCats, owns, setCatRoom, growth, growCafe, tiles, spawnTime, buyRecipe, buyUpgrade, setStyle, placeNew, moveItem, storeItem, findSpot, canPlace, layoutChanged, persist, tipBonus, brewTime, decor, feeling, moodBonus, actorOf, isDeleted, deleteCat, restoreCat, careFor, pet, treat, tuckIn, wake } from './game.js';
import { CATS, NEW_CATS, RARITIES, TOKENS, FEELINGS, FURN, FURNITURE, TABS, RECIPES, UPGRADES, WALLPAPERS, FLOORS, STYLES, STAR_TIPS, MOST_STAR_TIPS, MOST_RARE_GUESTS, starLove, xpFor, recipeUpCost, upgradeCost } from './data.js';
import { artUri, icon, furnUri, cat, MOODS, catPortrait, catHeadIcon, mysteryCat, capsule, CAPSULE_COLORS } from './art.js';
import { swatch } from './styles.js';
import { view, thumb, WALL, clampView, zoomToggle, zoomTo } from './scene.js';
import { sfx } from './audio.js';
import { native } from './native.js';

export const $ = (id) => document.getElementById(id);
export const num = (n) => n >= 1e6 ? `${(n / 1e6).toFixed(1)}M` : n >= 1e4 ? `${(n / 1e3).toFixed(1).replace(/\.0$/, '')}K` : Math.floor(n).toLocaleString('en-US');
export const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
export const img = (n, c = '') => `<img class="${c}" src="${icon(n)}" alt="">`;
const furn = (id, c = 'f') => `<img class="${c}" src="${furnUri(id)}" alt="">`;
export const catUri = (i, mood = 'neutral') => artUri(`cat:${i}:${mood}`, () => catPortrait(CATS[i], mood));
const BLANK = 'data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==';
/** A cat in a long list. It is drawn when it comes near the screen, see `drawCats`. */
export const lateCat = (i, mood = 'neutral', c = '') => `<img class="${c}" data-cat="${i}:${mood}" src="${BLANK}" alt="">`;
const drawCat = (el) => { const [i, mood] = el.dataset.cat.split(':'); el.src = catUri(+i, mood); el.removeAttribute('data-cat'); };
const near = new IntersectionObserver((list) => list.forEach((x) => { if (x.isIntersecting) { near.unobserve(x.target); if (x.target.dataset.cat) drawCat(x.target); } }), { rootMargin: '400px 0px' });
function drawCats(el) {
  near.disconnect();
  const all = [...el.querySelectorAll('[data-cat]')], seen = all.map((x) => { const { top, bottom } = x.getBoundingClientRect(); return bottom > 0 && top < innerHeight; });
  all.forEach((x, k) => seen[k] ? drawCat(x) : near.observe(x));
}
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
let held = false;
/** Keeps pop-ups waiting while a capsule is being opened. */
export function holdModals(v) { held = v; if (!held && $('modal').hidden && modalQ.length) modal(modalQ.shift()); }
export function modal(html) { if (held || !$('modal').hidden) { modalQ.push(html); return; } $('modal').innerHTML = `<div class="card">${html}</div>`; $('modal').hidden = false; }
export function closeModal() { $('modal').hidden = true; const n = modalQ.shift(); if (n) modal(n); }
act('modal-close', closeModal);
let onYes;
export function ask(title, text, yes, fn) { onYes = fn; modal(`<h2>${title}</h2><p class="muted">${text}</p><div class="acts"><button class="btn white" data-act="modal-close">Cancel</button><button class="btn" data-act="yes">${yes}</button></div>`); }
act('yes', () => { closeModal(); onYes?.(); });

// ---------------------------------------------------------------- HUD and bottom bar

export const money = () => `<div class="pill">${img('coin')}<span>${num(G.save.coins)}</span></div><div class="pill">${img('heart')}<span>${num(G.save.hearts)}</span></div>`;
let updateWaiting = false;
export function setUpdateWaiting(v) { updateWaiting = v; hud(); }
export function hud() {
  const l = level(), a = xpFor(l), b = xpFor(l + 1);
  $('hud').innerHTML = money() + (G.editing ? '<button class="btn green right" data-act="done">Done</button>'
    : `<button class="pill cozy" data-act="cozy">Cozy ${l}<span class="bar"><i style="width:${Math.min(100, (G.save.xp - a) / (b - a) * 100)}%"></i></span></button>`);
  $('bug').hidden = G.editing; $('bug').classList.toggle('new', updateWaiting);
  $('capsules').hidden = G.editing; $('capsules').classList.toggle('dot', (afford(TOKENS[0].coins) || Object.values(G.save.tokens).some((n) => n > 0)) && missingCats().length > 0);
}
$('bug').innerHTML = img('bug');
$('capsules').innerHTML = `<img src="${artUri('capsuleIcon', () => capsule(CAPSULE_COLORS[2]))}" alt="">Capsules`;
act('zoom', zoomToggle);
$('nav').innerHTML = [['cat', 'Cats', 'album'], ['cup', 'Menu', 'menu'], ['sofa', 'Edit', 'edit'], ['bag', 'Shop', 'shop'], ['map', 'Expand', 'expand']]
  .map(([i, t, a]) => a === 'edit' ? `<button class="main" data-act="edit"><span>${img(i)}</span>${t}</button>` : `<button data-act="open" data-arg="${a}">${img(i)}${t}</button>`).join('');
const percent = (v, most) => `+${Math.round(v * 100)}%${most && v >= most ? ' (most)' : ''}`;
/** What this cat gives while it is in the cafe. */
const gifts = (i) => { const f = catGift(i); return `<div class="gifts">${G.save.cats[i] ? `<span>${img('coin')}${percent(f.tips)} tips</span>` : ''}<span>${img('smile')}${percent(f.guests)} guests</span></div>`; };
act('cozy', () => { const l = level(); modal(`<h2>Cozy level ${l}</h2><p class="muted">Serve guests, care for cats and add new furniture to level up. Every star of a cat in your cafe adds ${STAR_TIPS * 100}% to tips, and rarer cats bring more guests.</p>
  <div class="kv"><span>Next level</span><b>${Math.max(0, xpFor(l + 1) - G.save.xp)} points to go</b><span>Decor</span><b>${decor()}</b><span>Guests pay</span><b>+${Math.round((tipBonus() - 1) * 100)}%</b><span>From cat stars</span><b>${percent(catGifts().tips, MOST_STAR_TIPS)}</b><span>Cat moods here</span><b>${moodBonus(G.save.room) < 0 ? '' : '+'}${Math.round(moodBonus(G.save.room) * 100)}%</b><span>Guests from rare cats</span><b>${percent(catGifts().guests, MOST_RARE_GUESTS)}</b><span>A guest every</span><b>${spawnTime().toFixed(1)} s</b><span>Drinks take</span><b>${brewTime().toFixed(1)} s</b></div>
  <button class="toggle ${G.save.settings.sound ? 'on' : ''}" data-act="sound"><span>Sound</span><i></i></button><button class="btn wide" data-act="modal-close">Back to the cafe</button>`); });
act('sound', (_, b) => { G.save.settings.sound = !G.save.settings.sound; b.classList.toggle('on', G.save.settings.sound); persist(); });

// ---------------------------------------------------------------- edit mode

let tab = 'seats';
act('edit', () => startEdit());
export function startEdit(t) { if (t) tab = t; closeSheet(); G.editing = true; peek(); $('nav').hidden = true; $('tray').hidden = false; hud(); tray(); if (!G.save.tips.edit) { G.save.tips.edit = 1; toast('Tap a piece to add it. Tap furniture to move it.'); } }
act('done', () => { if (view.held && !confirmHeld()) cancelHeld(); G.editing = false; view.look = null; $('nav').hidden = false; $('tray').hidden = true; layoutChanged(G.save.room); persist(); hud(); });
act('tab', (t) => { tab = t; view.look = null; tray(); $('tray').querySelector('.stickers').scrollTop = 0; });

// Floors and wallpapers. Tapping one shows it in the cafe right away. One that is not owned yet stays a preview until it is bought.
const isStyle = (t) => t === 'wall' || t === 'floor';
const styleNow = (kind) => G.save.rooms[G.save.room][kind];
const style = (kind, d) => { const own = G.save[`${kind}s`].includes(d.id), cur = styleNow(kind) === d.id, trying = view.look?.[kind] === d.id;
  return `<button class="sticker ${trying || (cur && !view.look) ? 'sel' : ''}" data-act="style" data-arg="${kind}:${d.id}" aria-label="${d.name}"><img class="swatch" src="${artUri(`style:${kind}:${d.id}`, () => swatch(kind, d))}" alt="">${trying ? '<span class="tag y">Trying</span>' : cur ? '<span class="tag y">In use</span>' : own ? '<span class="tag g">Owned</span>' : price(d.price)}</button>`; };
const styles = (kind) => (kind === 'wall' ? WALLPAPERS : FLOORS).slice().sort((a, b) => a.price - b.price).map((d) => style(kind, d)).join('');
function styleBar(kind) {
  const id = view.look?.[kind], d = STYLES[kind][id || styleNow(kind)];
  return `<div class="stylebar"><b>${d.name}</b>${id ? `<button class="btn small white" data-act="style-no">Cancel</button><button class="btn small ${afford(d.price) ? 'yellow' : 'poor'}" data-act="style-buy">Buy ${img('coin')}${num(d.price)}</button>` : `<small>${G.save[`${kind}s`].length} of ${Object.keys(STYLES[kind]).length} owned</small>`}</div>`;
}
act('style', (a) => {
  const [kind, id] = a.split(':');
  if (!G.editing) { startEdit(kind); $('tray').querySelector(`[data-arg="${a}"]`)?.scrollIntoView({ block: 'center' }); }
  if (view.held && !confirmHeld()) cancelHeld();
  if (kind === 'wall') view.y = 0;
  if (G.save[`${kind}s`].includes(id)) { view.look = null; setStyle(kind, id); sfx('place'); } else { view.look = { [kind]: id }; sfx('pop'); }
  refresh(); return 'quiet';
});
act('style-no', () => { view.look = null; refresh(); });
act('style-buy', () => { const [kind, id] = Object.entries(view.look)[0]; if (!setStyle(kind, id)) return poor(); view.look = null; toast(`${STYLES[kind][id].name} is yours`); sfx('coin'); refresh(); return 'quiet'; });
const sticker = (d) => { const n = G.save.stash[d.id], h = view.held?.isNew && view.held.id === d.id, ok = allows(d.level) || n;
  return `<button class="sticker ${ok ? '' : 'locked'}" data-act="take" data-arg="${d.id}" aria-label="${d.name}"><img class="art" src="${furnUri(d.id)}" alt="">${h ? '<span class="tag y">Placing</span>' : n ? `<span class="tag g">${n} in box</span>` : ok ? price(d.price) : `<span class="tag">Cozy ${d.level}</span>`}</button>`; };
const pieces = (tab) => FURNITURE.filter((d) => d.tab === tab).sort((a, b) => a.level - b.level || a.price - b.price).map(sticker).join('');
function tray() {
  const old = $('tray').querySelector('.stickers')?.scrollTop || 0;
  $('tray').innerHTML = `<div class="tabs">${TABS.map(([id, t]) => `<button class="${id === tab ? 'on' : ''}" data-act="tab" data-arg="${id}">${t}</button>`).join('')}</div>${isStyle(tab) ? styleBar(tab) : ''}
    <div class="stickers">${isStyle(tab) ? styles(tab) : pieces(tab)}</div>`;
  $('tray').querySelector('.stickers').scrollTop = old;
}
export function take(id) {
  const d = FURN[id];
  if (!G.save.stash[id]) { if (!allows(d.level)) { toast(`Unlocks at cozy level ${d.level}`); return false; } if (!afford(d.price)) { poor(); return false; } }
  if (view.held && !view.held.isNew) confirmHeld() || cancelHeld();
  const y = Math.round((view.y + view.h / 2) / view.tile - WALL), s = findSpot(G.save.room, id, y, (view.x + view.w / 2) / view.tile);
  if (!s) { toast('No space for this. Move something or expand the cafe.'); sfx('no'); return false; }
  view.held = { uid: 0, id, ...s, flip: false, isNew: true };
  if (d.layer === 'wall') view.y = 0;
  bringIntoView(s.x, d.layer === 'wall' ? -1 : s.y, d);
  showHeld(); tray(); sfx('pop');
  return true;
}
/** Scrolls until a piece at this tile can be seen. */
function bringIntoView(x, y, d) {
  const T = view.tile, x0 = x * T, y1 = (y + WALL + d.h) * T;
  if (x0 < view.x) view.x = x0 - T / 2; else if (x0 + d.w * T > view.x + view.w) view.x = x0 + d.w * T - view.w + T / 2;
  if (y1 - d.h * T < view.y) view.y = y1 - (d.h + 1) * T; else if (y1 > view.y + view.h) view.y = y1 - view.h + T / 2;
  clampView();
}
act('take', (id) => { if (!G.editing) { startEdit(FURN[id].tab); } take(id); return 'quiet'; });
on('pick', (it) => { view.held = { ...it, from: it }; showHeld(); sfx('pop'); });
on('held', () => showHeld());
export function showHeld() {
  const h = view.held, el = $('held'); el.hidden = !h; if (!h) return;
  const d = FURN[h.id], ok = canPlace(G.save.room, h), T = view.tile, wall = d.layer === 'wall';
  const x0 = h.x * T - view.x, x1 = (h.x + d.w) * T - view.x, bottom = (wall ? WALL - .56 : WALL + h.y + d.h) * T - view.y;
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

let open = null, sel = 0, albumTab = 'mine', shopTab = 'upgrades';
const sheets = {};
export const addSheet = (name, fn, cls = '') => { sheets[name] = { fn, cls }; };
export function openSheet(name) { if (G.editing) return; $('toast').classList.remove('on'); open = name; $('sheet').className = sheets[name].cls; $('sheet').hidden = false; $('sheet').innerHTML = ''; refresh(); }
/** What the close and back buttons do on a page with more than one step. Returns false to close the page. */
export const stepBack = {};
export const goBack = () => { if (!stepBack[open]?.()) closeSheet(); };
export function closeSheet() { open = null; review = null; $('sheet').hidden = true; $('sheet').innerHTML = ''; hud(); }
export const sheetOpen = () => open;
export function refresh() {
  hud(); if (G.editing) tray(); if (!open) return;
  const s = $('sheet').querySelector('.scroll')?.scrollTop || 0, tx = $('sheet').querySelector('.tabs')?.scrollLeft || 0;
  sheets[open].fn($('sheet'));
  const n = $('sheet').querySelector('.scroll'), t = $('sheet').querySelector('.tabs'); if (n) n.scrollTop = s; if (t) t.scrollLeft = tx; drawCats($('sheet'));
}
act('open', openSheet); act('close', goBack);
export const title = (t) => `<h1>${t}</h1>`;
export const head = (left) => `<div class="head">${left}<button class="round" data-act="close" aria-label="Close">${img('close')}</button></div>`;

/** Tag with the rarity of a cat. */
export const rarity = (r) => `<span class="rarity" style="--rarity:${RARITIES[r].color}">${RARITIES[r].name}</span>`;
const stars = (n) => `<div class="stars">${[1, 2, 3, 4, 5].map((k) => img(k <= n ? 'star' : 'starOff')).join('')}</div>`;
const byRarity = CATS.map((_, i) => i).sort((a, b) => CATS[a].rarity - CATS[b].rarity || a - b);
addSheet('album', (el) => {
  if (isDeleted(sel)) sel = +(Object.keys(G.save.cats)[0] ?? CATS.findIndex((_, i) => !isDeleted(i)));
  if (sel < 0) { el.innerHTML = head('') + `${title('Cat album')}<div class="card"><p style="margin-bottom:.8rem">You deleted every cat. Bring some back in the gallery, under Cats in the debug menu.</p></div>`; sel = 0; return; }
  const have = Object.keys(G.save.cats).length, d = CATS[sel], own = G.save.cats[sel];
  const loves = `<div class="loves">${d.loves.length ? d.loves.map((id) => `<div>${furn(id)}${owns(id) ? img('check', 'got') : ''}</div>`).join('') : '<span class="muted">Everything about<br>your cafe</span>'}</div>`;
  const where = own ? (own.room ? `<button class="btn small white" data-act="rest" data-arg="${sel}">Send home</button>` : `<button class="btn small green" data-act="invite" data-arg="${sel}">Invite to the cafe</button>`) : '<span class="muted">Found in capsules</span>';
  el.innerHTML = head(`<div class="pill">${img('cat')}${have}/${CATS.length - Object.keys(G.save.deleted).length}</div><div class="pill">${img('heart')}${num(G.save.hearts)}</div>`) + `${title('Cat album')}
    <div class="hero"><div class="pic">${own ? `<img class="cat" src="${catUri(sel, own.mood !== undefined ? feeling(sel) : 'neutral')}" alt="">` : `<img style="height:9rem;bottom:3rem" src="${artUri('mystery', mysteryCat)}" alt="">`}</div>
    <div class="card"><h2>${own ? d.name : '???'}</h2>${rarity(d.rarity)}${own ? `${stars(catStars(sel))}<span class="muted">${catStars(sel) < 5 ? `${starLove(catStars(sel) + 1) - own.love} love to the next star` : 'Loves you fully'}</span>` : ''}${gifts(sel)}${own && !own.room ? '<span class="muted">Only while in the cafe</span>' : ''}${own ? `<span class="feel">${FEELINGS[feeling(sel)][0]}</span>${meters(own)}` : ''}${own && !d.loves.length ? '' : `<span class="muted">Loves</span>${loves}`}${where}</div></div>
    <div class="tabs">${[['mine', `Your cats (${have})`], ['all', `All cats (${CATS.length - Object.keys(G.save.deleted).length})`]].map(([id, t]) => `<button class="${id === albumTab ? 'on' : ''}" data-act="album-tab" data-arg="${id}">${t}</button>`).join('')}</div>
    <div class="card scroll" style="padding:.9rem"><div class="album">${byRarity.filter((i) => albumTab === 'all' || G.save.cats[i]).map((i) => { const c = CATS[i], o = G.save.cats[i]; if (isDeleted(i)) return ''; return `<button class="${i === sel ? 'on' : ''} ${o ? '' : 'q'}" style="--rarity:${RARITIES[c.rarity].color}" data-act="cat" data-arg="${i}">${o ? `${lateCat(i, feeling(i), 'c')}${o.room ? '' : img('zzz', 'z')}${c.name.length > 10 ? c.name.split(' ').pop() : c.name}` : `<img class="c" src="${artUri('mystery', mysteryCat)}" alt="">???`}</button>`; }).join('')}</div></div>`
    + (missingCats().length ? '<button class="btn wide yellow" style="margin-top:.8rem;flex:none" data-act="open" data-arg="capsules">To the capsule machine</button>' : '');
});
act('cat', (i) => { sel = +i; refresh(); });
act('album-tab', (t) => { albumTab = t; $('sheet').innerHTML = ''; refresh(); });
act('rest', (i) => ask(`Send ${CATS[i].name} home?`, 'This makes space for another cat. You can invite this cat back at any time.', 'Rest at home', () => { setCatRoom(+i, null); refresh(); }));
act('invite', (i) => { if (!setCatRoom(+i, 'cafe')) { emit('toast', `Your cafe is full (${roomCap('cafe')} cats). Expand it for more space.`); return 'quiet'; } sfx('meow'); refresh(); return 'quiet'; });
export const pickCat = (i) => { sel = i; };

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
    <div class="card scroll" style="padding:.9rem">${list.length ? `<div class="gallery">${list.map((i) => `<button data-act="${galTab === 'deleted' ? 'gal-back' : 'gal-start'}" data-arg="${i}">${lateCat(i)}<b>${CATS[i].name}</b>${galTab === 'deleted' ? '<span class="tag g">Bring back</span>' : ''}</button>`).join('')}</div>` : `<p class="muted" style="text-align:center;padding:2rem 0">${galTab === 'deleted' ? 'No deleted cats. Cats you delete can be brought back here.' : 'No cats left here.'}</p>`}</div>
    ${galTab === 'deleted' && gone ? '<button class="btn wide white" style="margin-top:.8rem;flex:none" data-act="gal-copy">Copy the list of names</button>' : ''}`;
});
function reviewOne(el, i) {
  const d = CATS[i];
  el.innerHTML = head(`<div class="pill" style="padding-left:1.1rem">${review.at + 1} of ${review.list.length}</div>${lastAct ? `<button class="btn small white" data-act="gal-undo">${img('undo')}Undo</button>` : ''}`) + `<div class="card review"><h2>${d.name}</h2>${rarity(d.rarity)}
    <button class="big" data-act="gal-mood" aria-label="Show another mood"><img src="${catUri(i, MOODS[posing])}" alt=""></button><span class="feel">${posing ? FEELINGS[MOODS[posing]][0] : 'Tap the cat to see its moods'}</span>
    <div class="poses">${['sit', 'walk1', 'sleep'].map((p) => `<img src="${poseUri(i, p)}" alt="">`).join('')}</div>
    <span class="muted">${G.save.cats[i] ? 'Lives with you' : 'Found in capsules'}</span>${d.loves.length ? `<span class="muted">Loves</span><div class="loves">${d.loves.map((id) => `<div>${furn(id)}</div>`).join('')}</div>` : ''}</div>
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
stepBack.gallery = () => {
  if (!review) { openSheet('debug'); return true; } // the gallery is opened from the debug menu
  review = null; $('sheet').innerHTML = ''; refresh(); return true;
};

addSheet('menu', (el) => {
  el.innerHTML = head(money()) + `${title('Menu')}<div class="card scroll">${RECIPES.map((r) => { const lv = G.save.recipes[r.id], ok = allows(r.level), cost = lv ? recipeUpCost(r, lv) : r.cost;
    return `<div class="row ${lv || ok ? '' : 'locked'}">${img(r.id)}<div><b>${r.name}</b><small>${lv ? `Level ${lv} · sells for ${recipePrice(r.id)}` : `Sells for ${r.price}`}</small></div>${lv >= 10 ? '<span class="tag y">Max</span>' : lv || ok ? `<button class="btn small ${lv ? 'yellow' : 'green'}" data-act="recipe" data-arg="${r.id}">${img('coin')}${num(cost)}</button>` : `<span class="tag">Cozy ${r.level}</span>`}</div>`; }).join('')}</div>`;
});
act('recipe', (id) => { const had = G.save.recipes[id]; if (!buyRecipe(id)) return poor(); sfx(had ? 'coin' : 'fanfare'); if (!had) toast(`${RECIPES.find((r) => r.id === id).name} is on the menu`); refresh(); return 'quiet'; });

addSheet('shop', (el) => {
  const body = shopTab === 'upgrades' ? `<div class="card scroll">${UPGRADES.map((u) => { const lv = up(u.id), c = upgradeCost(u, lv); return `<div class="row">${img(u.icon)}<div><b>${u.name}</b><small>${u.text}<br>${lv} of ${u.max}</small></div>${lv >= u.max ? '<span class="tag y">Max</span>' : `<button class="btn small yellow" data-act="upgrade" data-arg="${u.id}">${img('coin')}${num(c)}</button>`}</div>`; }).join('')}</div>`
    : `<div class="card scroll" style="padding:.6rem;display:flex"><div class="stickers" style="overflow:visible;height:max-content;border-radius:1.4rem">${shopTab === 'furniture' ? TABS.filter(([id]) => !isStyle(id)).map(([id, name]) => `<h3>${name}</h3>${pieces(id)}`).join('') : styles(shopTab)}</div></div>`;
  el.innerHTML = head(money()) + `${title('Shop')}<div class="tabs">${[['upgrades', 'Upgrades'], ['furniture', 'Furniture'], ['wall', 'Wallpaper'], ['floor', 'Floors']].map(([id, t]) => `<button class="${shopTab === id ? 'on' : ''}" data-act="shoptab" data-arg="${id}">${t}</button>`).join('')}</div>${body}`;
});
act('shoptab', (t) => { shopTab = t; $('sheet').innerHTML = ''; refresh(); });
act('upgrade', (id) => { if (!buyUpgrade(id)) return poor(); sfx('coin'); refresh(); return 'quiet'; });

// ---------------------------------------------------------------- expanding the cafe

let planRun = 0;
const SIDES = [['cols', 'Wider', '2 more columns on the right'], ['rows', 'Deeper', '2 more rows at the front']];
addSheet('expand', (el) => {
  const r = G.save.rooms.cafe, run = ++planRun, gains = SIDES.map(([id]) => growth(id));
  el.innerHTML = head(money()) + `${title('Expand')}<div class="plan"><canvas></canvas></div>
    <div class="card"><div class="facts"><span>${r.cols} x ${r.rows} tiles</span><span>${img('cat')}${catsIn('cafe').length}/${roomCap('cafe')} cats</span><span class="muted">A guest every ${spawnTime().toFixed(1)} s</span></div>
    ${SIDES.map(([id, name, text], n) => { const g = gains[n], ok = g && allows(g.level);
      return `<div class="row"><div><b>${name}</b><small>${g ? `${text}<br>+${g.added} tiles, ${g.cats ? `+${g.cats} cat${g.cats > 1 ? 's' : ''}, ` : ''}${g.guests}% more guests` : 'This is as far as it goes'}</small></div>${!g ? '<span class="tag y">Max</span>' : ok ? `<button class="btn yellow" data-act="grow" data-arg="${id}" aria-label="${name}">${img('coin')}${num(g.cost)}</button>` : `<span class="tag">Cozy ${g.level}</span>`}</div>`; }).join('')}</div>`;
  drawPlan(el.querySelector('canvas'), r, gains, () => run === planRun);
}, 'expand');
/** The cafe as it is now, with the two possible extensions around it. */
async function drawPlan(cv, r, gains, current) {
  const box = cv.parentElement, cols = r.cols + (gains[0] ? 2 : 0), rows = r.rows + WALL + (gains[1] ? 2 : 0), T = Math.min((box.clientWidth - 8) / cols, (box.clientHeight - 8) / rows), d = view.dpr;
  const pic = await thumb(T); if (!current()) return;
  cv.width = (cols * T + 8) * d; cv.height = (rows * T + 8) * d; cv.style.width = `${cols * T + 8}px`;
  const x = cv.getContext('2d'), w = r.cols * T, h = (r.rows + WALL) * T; x.scale(d, d); x.translate(4, 4); x.strokeStyle = '#6a5147'; x.lineJoin = 'round';
  x.font = `800 ${Math.max(11, Math.min(17, T * .8))}px "Baloo 2"`; x.textAlign = 'center'; x.textBaseline = 'middle';
  const ghost = (a, b, c, e, open) => { x.fillStyle = open ? '#fae3a4' : '#f4e3c6'; x.fillRect(a, b, c, e); x.lineWidth = 1.6; x.setLineDash([5, 5]); x.strokeRect(a, b, c, e); x.setLineDash([]); x.fillStyle = '#58423a'; x.fillText('+2', a + c / 2, b + e / 2); };
  if (gains[0]) ghost(w, 0, 2 * T, h, allows(gains[0].level)); if (gains[1]) ghost(0, h, w, 2 * T, allows(gains[1].level));
  x.drawImage(pic, 0, 0, w, h); x.lineWidth = 2; x.strokeRect(0, 0, w, h);
}
act('grow', (side) => {
  if (!growCafe(side)) return poor();
  sfx('fanfare'); closeSheet(); zoomTo(0); toast(side === 'cols' ? 'Your cafe is wider now' : 'Your cafe is deeper now'); return 'quiet';
});

on('star', (i) => { toast(`${CATS[i].name} has ${catStars(i)} stars now: ${percent(catGift(i).tips)} tips`); sfx('fanfare'); });
on('level', (l) => {
  if (open === 'debug') { toast(`Cozy level ${l}`); return; }
  const f = FURNITURE.filter((d) => d.level === l), r = RECIPES.filter((d) => d.level === l), p = ['cols', 'rows'].some((s) => growth(s)?.level === l);
  sfx('fanfare');
  modal(`<h2>Cozy level ${l}!</h2>${f.length + r.length || p ? `<p class="muted">New in your cafe</p><div class="unlocks">${f.map((d) => furn(d.id)).join('')}${r.map((d) => img(d.id)).join('')}</div>${p ? '<b>Your cafe can grow bigger</b>' : ''}` : '<p class="muted">Your cafe feels cozier than ever.</p>'}<button class="btn green wide" data-act="modal-close">Yay!</button>`);
});
// ---------------------------------------------------------------- the tapped cat

let peeked = null, peekT = 0;
on('peek', (a) => { peeked = a; peekT = 7; peek(); });
on('room', () => { peeked = null; peek(); });
function peek() {
  const el = $('peek'), a = peeked && G.save.cats[peeked.cat] && actorOf(peeked.cat);
  if (!a || G.editing || peekT <= 0) { peeked = null; if (!el.hidden) { el.hidden = true; el.innerHTML = peek.last = ''; } return; }
  const c = G.save.cats[a.cat], f = feeling(a.cat), asleep = a.pose === 'sleep';
  const html = `<img class="face" src="${catUri(a.cat, f)}" alt=""><div><div class="who"><b>${CATS[a.cat].name}</b>${stars(catStars(a.cat))}${gifts(a.cat)}</div><span class="say">${FEELINGS[f][0]}. ${FEELINGS[f][1]}</span>${meters({ mood: Math.round(c.mood), energy: Math.round(c.energy) })}</div>
    <div class="acts"><button class="btn small" data-act="c-pet" ${asleep ? 'disabled' : ''}>Pet</button><button class="btn small yellow" data-act="c-treat" ${asleep ? 'disabled' : ''}>${img('coin')}5 Fish</button>${asleep ? '<button class="btn small violet" data-act="c-wake">Wake up</button>' : '<button class="btn small violet" data-act="c-nap">Nap</button>'}</div>`;
  el.hidden = false; el.classList.toggle('high', (a.y - (a.lift || 0) + WALL) * view.tile - view.y > view.h * .62); if (html !== peek.last) el.innerHTML = peek.last = html;
}
setInterval(() => { if (peeked) { peekT -= .5; peek(); } }, 500);
const care = (name, fn, sound) => act(name, () => { const a = peeked && actorOf(peeked.cat); if (!a) return; peekT = 7; if (fn(a) !== false) sfx(sound); peek(); return 'quiet'; });
care('c-pet', (a) => a.need === 'heart' ? careFor(a) : pet(a), 'meow'); care('c-treat', treat, 'heart'); care('c-nap', tuckIn, 'pop'); care('c-wake', wake, 'meow');

let hudQ = false;
on('change', () => { if (hudQ) return; hudQ = true; requestAnimationFrame(() => { hudQ = false; hud(); }); });
export function welcome(o) { modal(`<h2>Welcome back!</h2><p class="muted">Your cats kept the cafe running.</p><div class="facts" style="font-size:2rem"><span>${img('coin')}+${num(o.coins)}</span><span>${img('heart')}+${num(o.hearts)}</span></div><button class="btn green wide" data-act="modal-close">Thank you!</button>`); }
export { catHeadIcon };
