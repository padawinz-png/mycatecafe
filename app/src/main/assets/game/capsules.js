// The capsule page: choose a rank, see the odds, and open capsules to find cats.
import { G, capsuleLevel, pullOdds, openCapsules, isDeleted } from './game.js';
import { CATS, RARITIES, CAPSULES, MAX_CAPSULE_LEVEL, capsulesFor, DOUBLES } from './data.js';
import { $, act, addSheet, openSheet, refresh, head, title, money, num, img, catUri, rarity, machineUri, toast, stepBack, holdModals } from './ui.js';
import { artUri, capsule, capsuleHalf, INK } from './art.js';
import { sfx } from './audio.js';

let rank = 'bronze', haul = null, shown = false;
const rankOf = (id) => CAPSULES.find((c) => c.id === id);
export const percent = (p) => `${(p * 100).toFixed(p < .1 ? 2 : 1)}%`;
const capsuleUri = (id) => artUri(`capsule:${id}`, () => capsule(rankOf(id).color));
const halfUri = (id, top) => artUri(`half:${id}:${top}`, () => capsuleHalf(rankOf(id).color, top));
const rays = (color) => artUri(`rays:${color}`, () => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-100 -100 200 200" width="200" height="200"><circle r="62" fill="${color}"/>${Array.from({ length: 12 }, (_, i) => `<path d="M-9,-58 L-15,-96 H15 L9,-58Z" fill="${color}" transform="rotate(${i * 30})"/>`).join('')}<circle r="62" fill="none" stroke="${INK}" stroke-width="1" stroke-dasharray="3 5" opacity=".5"/></svg>`);

addSheet('capsules', (el) => {
  if (haul) { shown ? showHaul(el) : showBall(el); return; }
  const lv = capsuleLevel(), from = capsulesFor(lv), to = capsulesFor(lv + 1), done = G.save.capsules, r = rankOf(rank), odds = pullOdds(rank), top = lv === MAX_CAPSULE_LEVEL;
  const buy = (n, currency, cls) => { const cost = r[currency] * n; return `<button class="btn ${cls}" data-act="cap-buy" data-arg="${n}:${currency}" ${G.flags.free || G.save[currency] >= cost ? '' : 'disabled'}>Open ${n} ${img(currency === 'coins' ? 'coin' : 'heart')}${num(cost)}</button>`; };
  el.innerHTML = head(money()) + `${title('Cat capsules')}<div class="machine"><img src="${machineUri(rank)}" alt=""></div>
    <div class="caplevel">Capsule level ${lv}<div class="bar"><i style="width:${top ? 100 : (done - from) / (to - from) * 100}%"></i></div>${top ? 'Max' : `${done - from}/${to - from}`}</div>
    <div class="ranks">${CAPSULES.map((c) => `<button class="${c.id === rank ? 'on' : ''}" data-act="cap-rank" data-arg="${c.id}"><img src="${capsuleUri(c.id)}" alt="">${c.name}</button>`).join('')}</div>
    <div class="card odds">${RARITIES.map((q, k) => { const all = CATS.map((_, i) => i).filter((i) => CATS[i].rarity === k && !isDeleted(i)); return `${rarity(k)}<div class="bar" style="--rarity:${q.color}"><i style="width:${odds[k] * 100}%"></i></div><b>${percent(odds[k])}</b><small>${all.filter((i) => G.save.cats[i]).length}/${all.length} cats</small>`; }).join('')}</div>
    <div class="buy">${buy(1, 'coins', 'yellow')}${buy(10, 'coins', 'yellow')}${buy(1, 'hearts', 'wide')}</div>`;
});
function showBall(el) {
  el.innerHTML = `<button class="opening" data-act="cap-open"><span class="ball"><img src="${capsuleUri(haul.rank)}" alt=""></span><h2>${haul.cats.length > 1 ? `${haul.cats.length} capsules` : `${rankOf(haul.rank).name} capsule`}</h2><p class="muted">Tap to open</p></button>`;
}
const gain = ({ i, rarity: r }) => `You already have ${CATS[i].name}, so you get ${DOUBLES[r].hearts} hearts and ${CATS[i].name} loves you ${DOUBLES[r].love} points more.`;
function showHaul(el) {
  const { cats, levelUp, n, currency } = haul, cost = rankOf(haul.rank)[currency] * n, can = G.flags.free || G.save[currency] >= cost, one = cats.length === 1 && cats[0];
  const best = Math.max(...cats.map((c) => c.rarity)), d = one && CATS[one.i];
  const fresh = cats.filter((c) => c.isNew).length, hearts = cats.reduce((a, c) => a + (c.isNew ? 0 : DOUBLES[c.rarity].hearts), 0);
  el.innerHTML = head(money()) + `<div class="opening">${one
    ? `<div class="show"><img class="rays" src="${rays(RARITIES[best].color)}" alt=""><img class="new" src="${catUri(one.i, one.isNew ? 'love' : 'happy')}" alt=""><img class="half" src="${halfUri(haul.rank, true)}" alt=""><img class="half low" src="${halfUri(haul.rank, false)}" alt=""></div><h2>${d.name}</h2>${rarity(d.rarity)}<p>${one.isNew ? `New cat! ${G.save.cats[one.i]?.room ? `${d.name} moved into your cafe.` : 'Your cafe is full, so this cat rests at home.'}` : gain(one)}</p>`
    : `<div class="haul">${cats.map((c, k) => `<div style="--rarity:${RARITIES[c.rarity].color};animation-delay:${k * 60}ms"><img src="${catUri(c.i, c.isNew ? 'happy' : 'neutral')}" alt="">${CATS[c.i].name}${c.isNew ? '<span class="tag fresh">New</span>' : ''}</div>`).join('')}</div><p>${fresh} new cat${fresh === 1 ? '' : 's'}${hearts ? `, and ${hearts} hearts for cats you already have` : ''}</p>`}
    ${levelUp ? `<span class="tag y">Capsule level ${levelUp}: better odds!</span>` : ''}</div>
    <div class="buy"><button class="btn white" data-act="close">Done</button><button class="btn yellow" data-act="cap-buy" data-arg="${n}:${currency}" ${can ? '' : 'disabled'}>Again ${img(currency === 'coins' ? 'coin' : 'heart')}${num(cost)}</button></div>`;
}
const redraw = () => { $('sheet').innerHTML = ''; refresh(); };
act('cap-rank', (id) => { rank = id; refresh(); });
act('cap-buy', (arg) => {
  const [n, currency] = arg.split(':'); holdModals(true);
  const got = openCapsules(rank, +n, currency);
  if (!got) { holdModals(false); toast(CATS.every((_, i) => isDeleted(i)) ? 'You deleted every cat' : 'Not enough to buy this'); sfx('no'); return 'quiet'; }
  haul = { ...got, rank, n: +n, currency }; shown = false; redraw(); sfx('place'); return 'quiet';
});
act('cap-open', () => { shown = true; redraw(); sfx(haul.cats.some((c) => c.isNew || c.rarity > 2) ? 'fanfare' : 'pop'); return 'quiet'; });
/** From the opening scene back to the machine. The capsules are already paid for and saved at that point. */
stepBack.capsules = () => { if (!haul) return false; haul = null; redraw(); holdModals(false); return true; };
/** Opens a capsule from the debug menu without paying. */
export function freeCapsule(id) {
  const free = G.flags.free; G.flags.free = true; rank = id; holdModals(true); const got = openCapsules(id); G.flags.free = free;
  if (!got) { holdModals(false); toast('You deleted every cat'); return; }
  haul = { ...got, rank: id, n: 1, currency: 'coins' }; shown = false; openSheet('capsules');
}
