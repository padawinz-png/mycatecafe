// The capsule page: buy tokens, put them into the machine, and open the capsules to find cats.
import { G, capsuleLevel, pullOdds, buyTokens, insertTokens, isDeleted } from './game.js';
import { CATS, RARITIES, TOKENS, MAX_CAPSULE_LEVEL, capsulesFor, DOUBLES } from './data.js';
import { $, act, addSheet, refresh, head, title, money, num, img, catUri, rarity, toast, stepBack, holdModals } from './ui.js';
import { artUri, capsule, capsuleHalf, token, CAPSULE_COLORS, MACHINE, machineBody, machineKnob, svg, INK } from './art.js';
import { sfx } from './audio.js';

// `haul` is what the last tokens gave. `step` is what is on screen: the token going in, the closed capsule, or the cats.
let rank = 'bronze', haul = null, step = '', timer = 0;
const rankOf = (id) => TOKENS.find((c) => c.id === id);
export const percent = (p) => `${(p * 100).toFixed(p < .1 ? 2 : 1)}%`;
export const tokenUri = (id) => artUri(`token:${id}`, () => token(rankOf(id).color));
const tokenImg = (id) => `<img src="${tokenUri(id)}" alt="">`;
const capsuleUri = (color) => artUri(`capsule:${color}`, () => capsule(color));
const halfUri = (color, top) => artUri(`half:${color}:${top}`, () => capsuleHalf(color, top));
const rays = (color) => artUri(`rays:${color}`, () => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-100 -100 200 200" width="200" height="200"><circle r="62" fill="${color}"/>${Array.from({ length: 12 }, (_, i) => `<path d="M-9,-58 L-15,-96 H15 L9,-58Z" fill="${color}" transform="rotate(${i * 30})"/>`).join('')}<circle r="62" fill="none" stroke="${INK}" stroke-width="1" stroke-dasharray="3 5" opacity=".5"/></svg>`);

/** The machine with its turning knob. `more` holds pieces that are placed on it with `at`. */
const [BX, BY, BW, BH] = MACHINE.box, KNOB = 80;
const at = ([x, y]) => `left:${(x - BX) / BW * 100}%;top:${(y - BY) / BH * 100}%`;
const machine = (cls = '', more = '') => `<div class="machine ${cls}"><div style="aspect-ratio:${BW}/${BH}"><img class="body" src="${artUri('machine:body', () => svg(MACHINE.box, machineBody()))}" alt="">
  <img class="knob" style="${at(MACHINE.knob)};width:${KNOB / BW * 100}%" src="${artUri('machine:knob', () => svg([-KNOB / 2, -KNOB / 2, KNOB, KNOB], machineKnob()))}" alt="">${more}</div></div>`;

addSheet('capsules', (el) => {
  if (haul) { ({ insert: showInsert, ball: showBall, cats: showHaul })[step](el); return; }
  const lv = capsuleLevel(), from = capsulesFor(lv), to = capsulesFor(lv + 1), done = G.save.capsules, r = rankOf(rank), odds = pullOdds(rank), top = lv === MAX_CAPSULE_LEVEL, have = G.save.tokens[rank];
  const buy = (n, currency) => { const cost = r[currency] * n; return `<button class="btn small white" data-act="cap-buy" data-arg="${n}:${currency}" aria-label="Buy ${n} for ${cost} ${currency}" ${G.flags.free || G.save[currency] >= cost ? '' : 'disabled'}>+${n} ${img(currency === 'coins' ? 'coin' : 'heart')}${num(cost)}</button>`; };
  el.innerHTML = head(money()) + `${title('Cat capsules')}${machine()}
    <div class="caplevel">Capsule level ${lv}<div class="bar"><i style="width:${top ? 100 : (done - from) / (to - from) * 100}%"></i></div>${top ? 'Max' : `${done - from}/${to - from}`}</div>
    <div class="ranks">${TOKENS.map((c) => `<button class="${c.id === rank ? 'on' : ''}" data-act="cap-rank" data-arg="${c.id}">${tokenImg(c.id)}${c.name.split(' ')[0]}<span class="tag ${G.save.tokens[c.id] ? 'g' : ''}">${num(G.save.tokens[c.id])}</span></button>`).join('')}</div>
    <div class="card odds">${RARITIES.map((q, k) => { const all = CATS.map((_, i) => i).filter((i) => CATS[i].rarity === k && !isDeleted(i)); return `${rarity(k)}<div class="bar" style="--rarity:${q.color}"><i style="width:${odds[k] * 100}%"></i></div><b>${percent(odds[k])}</b><small>${all.filter((i) => G.save.cats[i]).length}/${all.length} cats</small>`; }).join('')}</div>
    <div class="buy three"><span>Buy</span>${buy(1, 'coins')}${buy(10, 'coins')}${buy(1, 'hearts')}</div>
    <div class="buy">${[1, 10].map((n) => `<button class="btn yellow" data-act="cap-insert" data-arg="${n}" ${have >= n ? '' : 'disabled'}>${tokenImg(rank)}Put in ${n}</button>`).join('')}</div>`;
});
function showInsert(el) {
  el.innerHTML = `<button class="opening" data-act="cap-next">${machine('running', `<img class="coin" style="${at(MACHINE.slot)}" src="${tokenUri(haul.rank)}" alt=""><img class="out" style="${at(MACHINE.door)}" src="${capsuleUri(haul.color)}" alt="">`)}</button>`;
}
function showBall(el) {
  el.innerHTML = `<button class="opening" data-act="cap-open"><span class="ball"><img src="${capsuleUri(haul.color)}" alt=""></span><h2>${haul.cats.length > 1 ? `${haul.cats.length} capsules` : 'A capsule!'}</h2><p class="muted">Tap to open</p></button>`;
}
const gain = ({ i, rarity: r }) => `You already have ${CATS[i].name}, so you get ${DOUBLES[r].hearts} hearts and ${CATS[i].name} loves you ${DOUBLES[r].love} points more.`;
function showHaul(el) {
  const { cats, levelUp } = haul, n = cats.length, one = n === 1 && cats[0], cost = rankOf(rank).coins * n;
  const best = Math.max(...cats.map((c) => c.rarity)), d = one && CATS[one.i];
  const fresh = cats.filter((c) => c.isNew).length, hearts = cats.reduce((a, c) => a + (c.isNew ? 0 : DOUBLES[c.rarity].hearts), 0);
  // Without tokens left, the button buys them and puts them in right away.
  const again = G.save.tokens[rank] >= n ? `Again ${tokenImg(rank)}${n}` : `Again ${img('coin')}${num(cost)}`, can = G.save.tokens[rank] >= n || G.flags.free || G.save.coins >= cost;
  el.innerHTML = head(money()) + `<div class="opening">${one
    ? `<div class="show"><img class="rays" src="${rays(RARITIES[best].color)}" alt=""><img class="new" src="${catUri(one.i, one.isNew ? 'love' : 'happy')}" alt=""><img class="half" src="${halfUri(haul.color, true)}" alt=""><img class="half low" src="${halfUri(haul.color, false)}" alt=""></div><h2>${d.name}</h2>${rarity(d.rarity)}<p>${one.isNew ? `New cat! ${G.save.cats[one.i]?.room ? `${d.name} moved into your cafe.` : 'Your cafe is full, so this cat rests at home.'}` : gain(one)}</p>`
    : `<div class="haul">${cats.map((c, k) => `<div style="--rarity:${RARITIES[c.rarity].color};animation-delay:${k * 60}ms"><img src="${catUri(c.i, c.isNew ? 'happy' : 'neutral')}" alt="">${CATS[c.i].name}${c.isNew ? '<span class="tag fresh">New</span>' : ''}</div>`).join('')}</div><p>${fresh} new cat${fresh === 1 ? '' : 's'}${hearts ? `, and ${hearts} hearts for cats you already have` : ''}</p>`}
    ${levelUp ? `<span class="tag y">Capsule level ${levelUp}: better odds!</span>` : ''}</div>
    <div class="buy"><button class="btn white" data-act="close">Done</button><button class="btn yellow" data-act="cap-again" ${can ? '' : 'disabled'}>${again}</button></div>`;
}
const redraw = () => { $('sheet').innerHTML = ''; refresh(); };
function show(name) { clearTimeout(timer); step = name; redraw(); }
function insert(n) {
  holdModals(true);
  const got = insertTokens(rank, n);
  if (!got) { holdModals(false); toast(CATS.every((_, i) => isDeleted(i)) ? 'You deleted every cat' : 'You need more tokens'); sfx('no'); return; }
  haul = { ...got, rank, color: CAPSULE_COLORS[Math.floor(Math.random() * CAPSULE_COLORS.length)] };
  show('insert'); sfx('coin'); timer = setTimeout(ball, 1900);
}
function ball() { show('ball'); sfx('place'); }
act('cap-rank', (id) => { rank = id; refresh(); });
act('cap-buy', (arg) => { const [n, currency] = arg.split(':'); if (!buyTokens(rank, +n, currency)) { sfx('no'); return 'quiet'; } sfx('coin'); refresh(); return 'quiet'; });
act('cap-insert', (n) => { insert(+n); return 'quiet'; });
act('cap-again', () => { const n = haul.cats.length; if (G.save.tokens[rank] >= n || buyTokens(rank, n)) insert(n); return 'quiet'; });
act('cap-next', () => { ball(); return 'quiet'; });
act('cap-open', () => { show('cats'); sfx(haul.cats.some((c) => c.isNew || c.rarity > 2) ? 'fanfare' : 'pop'); return 'quiet'; });
/** From the opening scene back to the machine. The cats are already saved at that point. */
stepBack.capsules = () => { if (!haul) return false; clearTimeout(timer); haul = null; redraw(); holdModals(false); return true; };
