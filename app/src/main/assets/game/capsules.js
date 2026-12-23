// The capsule page: buy tokens, put them into the machine, and open the capsules to find cats.
import { G, capsuleLevel, pullOdds, buyTokens, insertTokens, isDeleted } from './game.js';
import { CATS, RARITIES, TOKENS, MAX_CAPSULE_LEVEL, capsulesFor, DOUBLES } from './data.js';
import { $, act, addSheet, refresh, head, title, money, num, img, catUri, rarity, toast, stepBack, holdModals } from './ui.js';
import { artUri, capsule, capsuleHalf, token, CAPSULE_COLORS, MACHINE, KNOB, machineBody, machineBalls, machineFront, machineKnob, machineFlap, icon, svg, INK } from './art.js';
import { sfx } from './audio.js';

// `haul` is what the last tokens gave. `step` is what is on screen: the token going in, the closed capsule, or the cats.
let rank = 'bronze', haul = null, step = '', timers = [];
const rankOf = (id) => TOKENS.find((c) => c.id === id);
export const percent = (p) => `${(p * 100).toFixed(p < .1 ? 2 : 1)}%`;
export const tokenUri = (id) => artUri(`token:${id}`, () => token(rankOf(id).color));
const tokenImg = (id) => `<img src="${tokenUri(id)}" alt="">`;
const capsuleUri = (color) => artUri(`capsule:${color}`, () => capsule(color));
const halfUri = (color, top) => artUri(`half:${color}:${top}`, () => capsuleHalf(color, top));
const rays = (color) => artUri(`rays:${color}`, () => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-100 -100 200 200" width="200" height="200"><circle r="62" fill="${color}"/>${Array.from({ length: 12 }, (_, i) => `<path d="M-9,-58 L-15,-96 H15 L9,-58Z" fill="${color}" transform="rotate(${i * 30})"/>`).join('')}<circle r="62" fill="none" stroke="${INK}" stroke-width="1" stroke-dasharray="3 5" opacity=".5"/></svg>`);

/** The machine, in layers that can move. `door` holds what lies behind the flap, and `more` what is in front of everything. */
const [BX, BY, BW, BH] = MACHINE.box;
const at = ([x, y, w, h]) => `left:${(x - BX) / BW * 100}%;top:${(y - BY) / BH * 100}%${w ? `;width:${w / BW * 100}%` : ''}${h ? `;height:${h / BH * 100}%` : ''}`;
const layer = (name, draw, box = MACHINE.box) => artUri(`machine:${name}`, () => svg(box, draw()));
const machine = (cls = '', door = '', more = '') => `<div class="machine ${cls}"><div style="aspect-ratio:${BW}/${BH}"><img class="all" src="${layer('body', machineBody)}" alt="">
  <div class="window" style="${at(MACHINE.window)}"><img src="${layer('balls', machineBalls, MACHINE.window)}" alt=""></div><img class="all" src="${layer('front', machineFront)}" alt="">
  <img class="knob" style="${at([...MACHINE.knob, KNOB])}" src="${layer('knob', machineKnob, [-KNOB / 2, -KNOB / 2, KNOB, KNOB])}" alt="">
  <div class="door" style="${at(MACHINE.door)}">${door}</div><img class="flap" style="${at(MACHINE.door)}" src="${layer('flap', machineFlap, MACHINE.door)}" alt="">${more}</div></div>`;

addSheet('capsules', (el) => {
  if (haul) { ({ insert: showInsert, ball: showBall, cats: showHaul })[step](el); return; }
  const lv = capsuleLevel(), from = capsulesFor(lv), to = capsulesFor(lv + 1), done = G.save.capsules, r = rankOf(rank), odds = pullOdds(rank), top = lv === MAX_CAPSULE_LEVEL, have = G.save.tokens[rank];
  const buy = (n, currency) => { const cost = r[currency] * n; return `<button class="btn small white" data-act="cap-buy" data-arg="${n}:${currency}" aria-label="Buy ${n} for ${cost} ${currency}" ${G.flags.free || G.save[currency] >= cost ? '' : 'disabled'}>+${n} ${img(currency === 'coins' ? 'coin' : 'heart')}${num(cost)}</button>`; };
  el.innerHTML = head(money()) + `${title('Cat capsules')}${machine('', `<img class="out" style="left:42%" src="${capsuleUri(CAPSULE_COLORS[3])}" alt="">`)}
    <div class="caplevel">Capsule level ${lv}<div class="bar"><i style="width:${top ? 100 : (done - from) / (to - from) * 100}%"></i></div>${top ? 'Max' : `${done - from}/${to - from}`}</div>
    <div class="ranks">${TOKENS.map((c) => `<button class="${c.id === rank ? 'on' : ''}" data-act="cap-rank" data-arg="${c.id}">${tokenImg(c.id)}${c.name.split(' ')[0]}<span class="tag ${G.save.tokens[c.id] ? 'g' : ''}">${num(G.save.tokens[c.id])}</span></button>`).join('')}</div>
    <div class="card odds">${RARITIES.map((q, k) => { const all = CATS.map((_, i) => i).filter((i) => CATS[i].rarity === k && !isDeleted(i)); return `${rarity(k)}<div class="bar" style="--rarity:${q.color}"><i style="width:${odds[k] * 100}%"></i></div><b>${percent(odds[k])}</b><small>${all.filter((i) => G.save.cats[i]).length}/${all.length} cats</small>`; }).join('')}</div>
    <div class="buy three"><span>Buy</span>${buy(1, 'coins')}${buy(10, 'coins')}${buy(1, 'hearts')}</div>
    <div class="buy">${[1, 10].map((n) => `<button class="btn yellow" data-act="cap-insert" data-arg="${n}" ${have >= n ? '' : 'disabled'}>${tokenImg(rank)}Put in ${n}</button>`).join('')}</div>`;
});
// Paying takes a little longer with more tokens. Everything after it is timed from there, here and in style.css (--pay).
const PAY = .95, NEXT = .16, coinsOf = (n) => Math.min(n, 5), payTime = () => PAY + (coinsOf(haul.cats.length) - 1) * NEXT;
function showInsert(el) {
  const n = haul.cats.length, colors = n > 1 ? CAPSULE_COLORS.slice(0, 3) : [haul.color];
  el.innerHTML = `<button class="opening" style="--pay:${payTime()}s" data-act="cap-next" aria-label="Skip">${machine('running',
    colors.map((c, k) => `<img class="out" style="left:${50 + (k - (colors.length - 1) / 2) * 30}%;--k:${k}" src="${capsuleUri(c)}" alt="">`).join(''),
    Array.from({ length: coinsOf(n) }, (_, k) => `<img class="coin" style="${at(MACHINE.slot)};animation-delay:${k * NEXT}s" src="${tokenUri(haul.rank)}" alt="">`).join(''))}</button>`;
}
function showBall(el) {
  el.innerHTML = `<button class="opening" data-act="cap-open"><span class="ball"><img src="${capsuleUri(haul.color)}" alt=""></span><h2>${haul.cats.length > 1 ? `${haul.cats.length} capsules` : 'A capsule!'}</h2><p class="muted">Tap to open</p></button>`;
}
/** Stars that fly out of an opening capsule: the rarer the cat, the more. */
const sparks = (r) => Array.from({ length: 6 + r * 3 }, (_, k, n = 6 + r * 3) => `<img class="spark" style="--a:${k / n * 360 + (k % 2) * 12}deg;--d:${13 + (k % 3) * 3}rem" src="${icon(k % 3 ? 'star' : 'heart')}" alt="">`).join('');
const gain = ({ i, rarity: r, star }) => `You already have ${CATS[i].name}, so you get ${DOUBLES[r].hearts} hearts and ${CATS[i].name} loves you ${DOUBLES[r].love} points more.${star ? ` Now ${star} stars!` : ''}`;
function showHaul(el) {
  const { cats, levelUp } = haul, n = cats.length, one = n === 1 && cats[0], cost = rankOf(rank).coins * n;
  const best = Math.max(...cats.map((c) => c.rarity)), d = one && CATS[one.i];
  const fresh = cats.filter((c) => c.isNew).length, hearts = cats.reduce((a, c) => a + (c.isNew ? 0 : DOUBLES[c.rarity].hearts), 0);
  // Without tokens left, the button buys them and puts them in right away.
  const again = G.save.tokens[rank] >= n ? `Again ${tokenImg(rank)}${n}` : `Again ${img('coin')}${num(cost)}`, can = G.save.tokens[rank] >= n || G.flags.free || G.save.coins >= cost;
  el.innerHTML = head(money()) + `<div class="opening ${one ? '' : 'many'}">${one
    ? `<div class="show"><img class="rays" src="${rays(RARITIES[best].color)}" alt="">${sparks(best)}<img class="new" src="${catUri(one.i, one.isNew ? 'love' : 'happy')}" alt=""><span class="shell"><img class="half" src="${halfUri(haul.color, true)}" alt=""><img class="half low" src="${halfUri(haul.color, false)}" alt=""><img class="whole" src="${capsuleUri(haul.color)}" alt=""></span></div><div class="after"><h2>${d.name}</h2>${rarity(d.rarity)}<p>${one.isNew ? `New cat! ${G.save.cats[one.i]?.room ? `${d.name} moved into your cafe.` : 'Your cafe is full, so this cat rests at home.'}` : gain(one)}</p></div>`
    : `<div class="haul">${cats.map((c, k) => `<div style="--rarity:${RARITIES[c.rarity].color};--k:${k}"><div class="got"><img src="${catUri(c.i, c.isNew ? 'happy' : 'neutral')}" alt="">${CATS[c.i].name}${c.isNew ? '<span class="tag fresh">New</span>' : ''}</div><span class="cover"><img src="${capsuleUri(CAPSULE_COLORS[k % CAPSULE_COLORS.length])}" alt=""></span></div>`).join('')}</div><p class="after">${fresh} new cat${fresh === 1 ? '' : 's'}${hearts ? `, and ${hearts} hearts for cats you already have` : ''}</p>`}
    ${levelUp ? `<span class="tag y after">Capsule level ${levelUp}: better odds!</span>` : ''}</div>
    <div class="buy"><button class="btn white" data-act="close">Done</button><button class="btn yellow" data-act="cap-again" ${can ? '' : 'disabled'}>${again}</button></div>`;
}
const redraw = () => { $('sheet').innerHTML = ''; refresh(); };
const later = (seconds, fn) => timers.push(setTimeout(fn, seconds * 1000));
const stop = () => { timers.forEach(clearTimeout); timers = []; };
function show(name) { stop(); step = name; redraw(); }
function insert(n) {
  holdModals(true);
  const got = insertTokens(rank, n);
  if (!got) { holdModals(false); toast(CATS.every((_, i) => isDeleted(i)) ? 'You deleted every cat' : 'You need more tokens'); sfx('no'); return; }
  haul = { ...got, rank, color: CAPSULE_COLORS[Math.floor(Math.random() * CAPSULE_COLORS.length)] };
  show('insert');
  const pay = payTime();
  for (let k = 0; k < coinsOf(n); k++) later(.72 + k * NEXT, () => sfx('coin'));
  for (const k of [0, 1, 2, 3]) later(pay + .1 + k * .26, () => sfx('crank'));
  later(pay + 1.3, () => sfx('clunk')); later(pay + 2.5, ball);
}
function ball() { show('ball'); sfx('pop'); }
act('cap-rank', (id) => { rank = id; refresh(); });
act('cap-buy', (arg) => { const [n, currency] = arg.split(':'); if (!buyTokens(rank, +n, currency)) { sfx('no'); return 'quiet'; } sfx('coin'); refresh(); return 'quiet'; });
act('cap-insert', (n) => { insert(+n); return 'quiet'; });
act('cap-again', () => { const n = haul.cats.length; if (G.save.tokens[rank] >= n || buyTokens(rank, n)) insert(n); return 'quiet'; });
act('cap-next', () => { ball(); return 'quiet'; });
act('cap-open', () => { show('cats'); const { cats } = haul;
  if (cats.length === 1) { sfx('shake'); later(.62, () => sfx(cats[0].isNew || cats[0].rarity > 2 ? 'fanfare' : 'pop')); } else { cats.forEach((_, k) => later(.3 + k * .16, () => sfx('pop'))); later(2, () => sfx('fanfare')); }
  return 'quiet'; });
/** From the opening scene back to the machine. The cats are already saved at that point. */
stepBack.capsules = () => { if (!haul) return false; stop(); haul = null; redraw(); holdModals(false); return true; };
