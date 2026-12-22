// The debug menu: updates plus every tool needed to test the game.
import { G, emit, level, setLevel, addXp, persist, loadGame, newSave, parseSave, offline, spawnGuest, missingCats, adopt, removeCat, capsuleLevel, pullOdds, log, layoutChanged, doorOf, spawnCat, guestSeats, decor, feeling, actorOf, restoreCat, tuckIn, wake, playNow } from './game.js';
import { CATS, RARITIES, TOKENS, MAX_CAPSULE_LEVEL, capsulesFor, FEELINGS, FURN, FURNITURE, RECIPES, UPGRADES, WALLPAPERS, FLOORS, START_COLS, START_ROWS, MAX_COLS, MAX_ROWS, MAX_LEVEL, xpFor } from './data.js';
import { $, act, addSheet, head, title, refresh, toast, ask, num, esc, catUri, meters, img, closeSheet, setUpdateWaiting, welcome, sheetOpen } from './ui.js';
import { clearSprites, spriteCount, resize } from './scene.js';
import { MOODS } from './art.js';
import { native } from './native.js';
import { percent } from './capsules.js';

const APP = native.info();
let tab = 'update', upd = { state: 'idle' };
export const perf = { fps: 0, ms: 0 };
const TABS = [['update', 'Update'], ['money', 'Money'], ['time', 'Time'], ['cats', 'Cats'], ['capsules', 'Capsules'], ['moods', 'Moods'], ['guests', 'Guests'], ['world', 'World'], ['view', 'View'], ['save', 'Save'], ['info', 'Info']];
const btn = (t, a, arg = '', c = 'white', dis = false) => `<button class="btn small ${c}" data-act="${a}" data-arg="${arg}" ${dis ? 'disabled' : ''}>${t}</button>`;
const card = (t, h) => `<div class="card"><h3>${t}</h3>${h}</div>`;
const toggle = (k, t, d = '') => `<button class="toggle ${G.flags[k] ? 'on' : ''}" data-act="flag" data-arg="${k}"><span>${t}${d ? `<small>${d}</small>` : ''}</span><i></i></button>`;
const setter = (id, label, value, a) => `<div class="inline"><input id="${id}" inputmode="numeric" value="${value}" aria-label="${label}">${btn('Set', a, '', 'violet')}</div>`;

const pages = {
  update() {
    const s = upd, busy = s.state === 'checking' || s.state === 'downloading';
    const status = { idle: 'Tap the button to look for a newer version.', checking: 'Looking for a newer version…', current: 'You have the newest version.', available: `Version ${esc(s.versionName)} is ready (${(s.size / 1048576).toFixed(1)} MB).`, downloading: `Downloading… ${s.percent || 0}%`, ready: 'Downloaded. Android will ask you to confirm the install.', permission: 'Allow this app to install updates on the settings page that opened, then come back and tap Install.', error: esc(s.message || 'Something went wrong.') }[s.state];
    const main = s.state === 'available' ? ['Update now', 'upd-get', 'green'] : s.state === 'ready' || s.state === 'permission' ? ['Install', 'upd-install', 'green'] : ['Check for update', 'upd-check', ''];
    return card('App update', `<div class="kv"><span>Installed</span><b>${esc(APP.versionName)} (${APP.versionCode})</b></div><p style="margin:.8rem 0">${status}</p>
      ${s.state === 'downloading' ? `<div class="bar" style="margin-bottom:.8rem"><i style="width:${s.percent || 0}%"></i></div>` : ''}
      ${s.notes?.length && s.state !== 'current' ? `<ul class="muted" style="padding-left:1.8rem;margin-bottom:.8rem">${s.notes.map((n) => `<li>${esc(n)}</li>`).join('')}</ul>` : ''}
      <button class="btn wide ${main[2]}" data-act="${main[1]}" ${busy ? 'disabled' : ''}>${main[0]}</button><p class="muted" style="margin-top:.8rem">Your save is kept when you update.</p>`)
      + card('Update source', `<p class="muted">Git branch to update from. Keep "main" unless you want to try an unfinished version.</p><div class="inline"><input id="d-branch" value="${esc(G.save.settings.branch)}" autocapitalize="off" aria-label="Branch">${btn('Set', 'branch', '', 'violet')}</div>`);
  },
  money: () => card(`Coins: ${num(G.save.coins)}`, `<div class="tools">${[100, 1000, 10000, 100000].map((n) => btn(`+${num(n)}`, 'coins', n)).join('')}${btn('Zero', 'coins', 'zero')}</div>${setter('d-coins', 'Coins', Math.floor(G.save.coins), 'coins-set')}`)
    + card(`Hearts: ${num(G.save.hearts)}`, `<div class="tools">${[10, 100, 1000].map((n) => btn(`+${num(n)}`, 'hearts', n)).join('')}${btn('Zero', 'hearts', 'zero')}</div>${setter('d-hearts', 'Hearts', G.save.hearts, 'hearts-set')}`)
    + card(`Cozy level: ${level()} of ${MAX_LEVEL}`, `<div class="tools">${btn('-1', 'lvl', level() - 1)}${btn('+1', 'lvl-up')}${btn('10', 'lvl', 10)}${btn('Max', 'lvl', MAX_LEVEL)}</div><p class="muted" style="margin-top:.6rem">${G.save.xp} points, next level at ${xpFor(level() + 1)}</p>`)
    + card('Rules', toggle('free', 'Everything is free', 'Coins and hearts are not spent') + toggle('noReq', 'Ignore level locks', 'Buy anything at any level')),
  time: () => card(`Speed: ${G.flags.paused ? 'paused' : `${G.flags.speed}x`}`, `<div class="tools">${[.25, 1, 2, 5, 20].map((n) => btn(`${n}x`, 'speed', n, !G.flags.paused && G.flags.speed === n ? 'green' : 'white')).join('')}</div>` + toggle('paused', 'Pause the game'))
    + card('Step', `<p class="muted" style="margin-bottom:.6rem">Runs the real simulation at once.</p><div class="tools">${[[1, '1 s'], [10, '10 s'], [60, '1 min'], [600, '10 min']].map(([n, t]) => btn(t, 'sim', n)).join('')}</div>`)
    + card('Time away', `<p class="muted" style="margin-bottom:.6rem">Pays what you would earn with the app closed.</p><div class="tools">${[[600, '10 min'], [3600, '1 hour'], [14400, '4 hours'], [86400, '1 day']].map(([n, t]) => btn(t, 'away', n)).join('')}</div>`),
  cats: () => card('Cat gallery', `<p class="muted" style="margin-bottom:.6rem">See every cat, and skip or delete them one by one.</p><button class="btn wide violet" data-act="open" data-arg="gallery">${img('gallery')}Gallery</button>`)
    + card('All cats', `<div class="tools">${btn('Bubbles on all', 'needs')}${btn('Max stars', 'love')}${btn('Unlock all', 'cats-all', '', 'green')}${btn('Remove all', 'cats-none')}${btn('Bring back deleted', 'cats-back', '', 'white', !Object.keys(G.save.deleted).length)}</div>`)
    + card(`Tap to add or remove (${Object.keys(G.save.cats).length}/${CATS.length - Object.keys(G.save.deleted).length})`, `<div class="minis">${CATS.map((c, i) => i in G.save.deleted ? '' : `<button class="${G.save.cats[i] ? 'on' : ''}" data-act="cat-flip" data-arg="${i}" aria-label="${c.name}"><img src="${catUri(i)}" alt=""></button>`).join('')}</div>`),
  capsules: () => card(`Capsule level ${capsuleLevel()} (${G.save.capsules} opened)`, `<div class="tools">${[1, 3, 5, 8, MAX_CAPSULE_LEVEL].map((n) => btn(`Level ${n}`, 'cap-lvl', n, capsuleLevel() === n ? 'green' : 'white')).join('')}${btn('+1 opened', 'cap-add', 1)}</div>`)
    + card('Tokens', `${TOKENS.map((c) => `<div class="inline" style="margin-top:.4rem"><span>${c.name}: ${num(G.save.tokens[c.id])}</span><span class="tools">${btn('+1', 'tok-add', `${c.id}:1`)}${btn('+10', 'tok-add', `${c.id}:10`)}${btn('+100', 'tok-add', `${c.id}:100`)}${btn('0', 'tok-add', `${c.id}:0`)}</span></div>`).join('')}<button class="btn wide yellow" style="margin-top:.8rem" data-act="open" data-arg="capsules">To the machine</button>`)
    + card('Always find this rarity', `<div class="tools">${[['', 'Normal odds'], ...RARITIES.map((r, k) => [k, r.name])].map(([k, t]) => btn(t, 'cap-force', k, `${G.flags.rarity}` === `${k}` ? 'green' : 'white')).join('')}</div>`)
    + card('Odds at this level', `<div class="oddtable"><span></span>${TOKENS.map((c) => `<b>${c.name.split(' ')[0]}</b>`).join('')}${RARITIES.map((r, k) => `<span>${r.name}</span>${TOKENS.map((c) => `<span>${percent(pullOdds(c.id)[k])}</span>`).join('')}`).join('')}</div>`),
  moods: () => {
    const own = Object.keys(G.save.cats).map(Number); if (!own.includes(moodCat)) moodCat = own[0];
    const one = moodCat === undefined ? '<p class="muted">You have no cats.</p>' : `<div style="display:grid;grid-template-columns:3.6rem 1fr 3.6rem;align-items:center;justify-items:center;margin-bottom:.6rem"><button class="round" data-act="mood-cat" data-arg="-1" aria-label="Previous cat">‹</button><div style="text-align:center"><img style="height:7rem;margin:auto" src="${catUri(moodCat, G.flags.face || feeling(moodCat))}" alt=""><b>${CATS[moodCat].name}</b>: ${FEELINGS[feeling(moodCat)][0]}</div><button class="round" data-act="mood-cat" data-arg="1" aria-label="Next cat">›</button></div>
      ${['mood', 'energy'].map((k) => `<div class="inline"><input type="range" id="d-${k}" min="0" max="100" value="${Math.round(G.save.cats[moodCat][k])}" aria-label="${k}"><b>${k === 'mood' ? 'Mood' : 'Energy'} ${Math.round(G.save.cats[moodCat][k])}</b></div>`).join('')}
      <div class="tools" style="margin-top:.7rem">${btn('Make hungry', 'mood-do', 'fish')}${btn('Nap now', 'mood-do', 'nap')}${btn('Wake up', 'mood-do', 'wake')}${btn('Play', 'mood-do', 'play')}</div>`;
    return card('One cat', one)
      + card('Every cat', `<div class="tools">${[['Mood 0', 'mood:0'], ['Mood 50', 'mood:50'], ['Mood 100', 'mood:100'], ['Energy 0', 'energy:0'], ['Energy 25', 'energy:25'], ['Energy 100', 'energy:100']].map(([t, a]) => btn(t, 'mood-all', a)).join('')}</div>` + toggle('freeze', 'Freeze mood and energy', 'The bars stop changing by themselves') + toggle('moods', 'Show bars in the cafe', 'Coral is mood, yellow is energy'))
      + card('Force a face', `<p class="muted" style="margin-bottom:.6rem">Every awake cat shows this face, so you can check the drawings.</p><div class="minis faces">${['', ...MOODS].map((m) => `<button class="${G.flags.face === m ? 'on' : ''}" data-act="face" data-arg="${m}"><img src="${catUri(moodCat ?? 0, m || 'neutral')}" alt="">${m ? FEELINGS[m][0] : 'Automatic'}</button>`).join('')}</div>`);
  },
  guests: () => card('Guests', `<p class="muted" style="margin-bottom:.6rem">Now: ${G.rooms[G.save.room].actors.filter((a) => a.type === 'guest').length} guests, ${guestSeats(G.save.room).length} usable seats. A seat counts when it touches a table.</p><div class="tools">${btn('Send one', 'guest', 1, 'green')}${btn('Fill all seats', 'guest', 40)}${btn('Send home', 'guest-clear')}</div>`)
    + card('Orders', toggle('autoServe', 'Serve orders by itself')) + card('Menu', `<div class="tools">${btn('Unlock all recipes', 'recipes')}${btn('Max upgrades', 'ups')}${btn('Reset both', 'ups-reset')}</div>`),
  world: () => { const r = G.save.rooms.cafe; return card(`Cafe size: ${r.cols} x ${r.rows}`, `<p class="muted" style="margin-bottom:.6rem">Free, at any level. Furniture that no longer fits goes to your box.</p><div class="tools">${btn('Wider', 'size', '2:0', 'green', r.cols >= MAX_COLS)}${btn('Narrower', 'size', '-2:0', 'white', r.cols <= START_COLS)}${btn('Deeper', 'size', '0:2', 'green', r.rows >= MAX_ROWS)}${btn('Shallower', 'size', '0:-2', 'white', r.rows <= START_ROWS)}${btn('Largest', 'size', '99:99', 'violet')}${btn('Starting size', 'size', '-99:-99')}</div>`)
    + card('Furniture', `<div class="tools">${btn('One of each in box', 'stash', 1, 'green')}${btn('Empty the box', 'stash', 0)}${btn('Unlock all styles', 'styles')}${btn('Empty the cafe', 'clear-room')}</div>`); },
  view: () => card('Overlays', toggle('fps', 'Performance', 'Frame rate, draw time, actors') + toggle('grid', 'Floor grid') + toggle('boxes', 'Furniture tiles', 'Red floor, green rug, blue wall') + toggle('paths', 'Walking paths'))
    + card('Tools', `<div class="tools">${btn('Hide buttons 10 s', 'clean')}${btn('Redraw all art', 'redraw')}${btn('Stress test: 40 cats', 'stress')}${btn('End stress test', 'unstress')}</div>`),
  save: () => card('Save slots', `<p class="muted" style="margin-bottom:.4rem">Keep a copy before you test something risky.</p>${[1, 2, 3].map((n) => { const s = slot(n); return `<div class="row"><div><b>Slot ${n}</b><small>${s ? `${new Date(s.at).toLocaleString()} · ${num(s.save.coins)} coins` : 'Empty'}</small></div>${btn('Save', 'slot-save', n, 'violet')}${btn('Load', 'slot-load', n, 'green', !s)}</div>`; }).join('')}`)
    + card('Move a save', `<div class="tools" style="margin-bottom:.7rem">${btn('Copy save to clipboard', 'export')}</div><textarea id="d-import" placeholder="Paste a save here"></textarea><div class="tools" style="margin-top:.6rem">${btn('Load pasted save', 'import', '', 'violet')}</div>`)
    + card('Start over', `<div class="tools">${btn('Reset the game', 'reset', '', '')}${btn('Restart the app', 'restart')}</div>`),
  info: () => { const t = G.save.stats; return card('State', `<div class="kv">${[['Version', `${esc(APP.versionName)} (${APP.versionCode})`], ['Device', esc(APP.device)], ['Screen', `${innerWidth} x ${innerHeight} @${devicePixelRatio}`], ['Frame rate', `${perf.fps} fps, ${perf.ms.toFixed(1)} ms`], ['Drawn art in memory', spriteCount()], ['Decor', decor()], ['Guests served', t.served], ['Guests missed', t.missed], ['Coins earned', num(t.earned)], ['Fish given', t.fed], ['Time played', `${Math.round(t.played / 60)} min`]].map(([k, v]) => `<span>${k}</span><b>${v}</b>`).join('')}</div>`)
    + card('Log', `<div class="tools" style="margin-bottom:.7rem">${btn('Copy report', 'report', '', 'violet')}${btn('Clear', 'log-clear')}</div><div class="logbox">${esc(G.log.slice().reverse().join('\n')) || 'Nothing logged yet.'}</div>`); },
};
addSheet('debug', (el) => {
  const keep = $('d-import')?.value;
  el.innerHTML = head(title('Debug menu')) + `<div class="tabs">${TABS.map(([id, t]) => `<button class="${id === tab ? 'on' : ''}" data-act="dtab" data-arg="${id}">${t}</button>`).join('')}</div><div class="scroll">${pages[tab]()}</div>`;
  if (keep && $('d-import')) $('d-import').value = keep;
}, 'debug');

/** Registers a debug action: run it, save, then redraw the menu. */
const tool = (name, fn) => act(name, (arg, b) => { fn(arg, b); persist(); emit('change'); refresh(); });
act('dtab', (t) => { tab = t; $('sheet').innerHTML = ''; refresh(); });
tool('flag', (k) => { G.flags[k] = !G.flags[k]; $('fps').hidden = !G.flags.fps; });

// money
const setNum = (key, id) => { const n = Number($(id).value); if (!Number.isFinite(n) || n < 0) toast('Enter a number, 0 or higher'); else G.save[key] = Math.floor(n); };
tool('coins', (n) => { G.save.coins = n === 'zero' ? 0 : G.save.coins + +n; }); tool('coins-set', () => setNum('coins', 'd-coins'));
tool('hearts', (n) => { G.save.hearts = n === 'zero' ? 0 : G.save.hearts + +n; }); tool('hearts-set', () => setNum('hearts', 'd-hearts'));
tool('lvl', (n) => setLevel(+n)); tool('lvl-up', () => { if (level() < MAX_LEVEL) addXp(xpFor(level() + 1) - G.save.xp); });

// time
tool('speed', (n) => { G.flags.speed = +n; G.flags.paused = false; });
let simulate; export const setSimulator = (fn) => { simulate = fn; };
tool('sim', (n) => { const c = G.save.coins; simulate(+n); toast(`Simulated ${n} s: ${num(G.save.coins - c)} coins earned`); });
tool('away', (n) => { const o = offline(+n); if (o) welcome(o); else toast('Nothing earned'); });

// cats
tool('cap-lvl', (n) => { G.save.capsules = capsulesFor(+n); }); tool('cap-add', () => { G.save.capsules++; }); tool('cap-force', (k) => { G.flags.rarity = k; });
tool('tok-add', (a) => { const [id, n] = a.split(':'); G.save.tokens[id] = +n ? G.save.tokens[id] + +n : 0; });
tool('needs', () => { for (const r of Object.values(G.rooms)) for (const a of r.actors) if (a.type === 'cat') a.need = Math.random() < .4 ? 'fish' : 'heart'; toast('Every cat wants something'); });
tool('love', () => { for (const c of Object.values(G.save.cats)) c.love = Math.max(c.love, 200); });
tool('cats-all', () => { for (const i of missingCats()) adopt(i); });
tool('cats-none', () => ask('Remove all cats?', 'Only Caramel stays.', 'Remove', () => { for (const i of Object.keys(G.save.cats)) if (+i) removeCat(+i); refresh(); }));
tool('cats-back', () => { for (const i of Object.keys(G.save.deleted)) restoreCat(i); });
tool('cat-flip', (i) => { if (G.save.cats[i]) removeCat(+i); else adopt(+i); });

// moods
let moodCat = 0;
tool('mood-cat', (d) => { const own = Object.keys(G.save.cats).map(Number); moodCat = own[(own.indexOf(moodCat) + +d + own.length) % own.length]; });
document.addEventListener('change', (e) => { const k = { 'd-mood': 'mood', 'd-energy': 'energy' }[e.target.id]; if (!k) return; G.save.cats[moodCat][k] = +e.target.value; persist(); refresh(); });
tool('mood-all', (a) => { const [k, n] = a.split(':'); for (const c of Object.values(G.save.cats)) c[k] = +n; toast(`Every cat now has ${k} ${n}`); });
tool('face', (m) => { G.flags.face = m; });
tool('mood-do', (what) => {
  const a = actorOf(moodCat); if (!a) { toast('This cat rests at home. Invite it to the cafe first.'); return; }
  if (what === 'fish') { wake(a); a.need = 'fish'; a.needAge = 0; }
  else if (what === 'nap') { G.save.cats[moodCat].energy = Math.min(G.save.cats[moodCat].energy, 60); tuckIn(a); }
  else if (what === 'wake') { if (!wake(a)) toast('This cat is awake'); }
  else if (!playNow(a)) toast('Place a toy in the cafe, such as a yarn basket');
});

// guests
tool('guest', (n) => { let k = 0; while (k < +n && spawnGuest(G.save.room)) k++; toast(k ? `${k} guest${k > 1 ? 's' : ''} on the way` : 'No free seat next to a table'); });
tool('guest-clear', () => { for (const r of Object.values(G.rooms)) r.actors = r.actors.filter((a) => a.type !== 'guest'); });
tool('recipes', () => { for (const r of RECIPES) G.save.recipes[r.id] ||= 1; });
tool('ups', () => { for (const u of UPGRADES) G.save.upgrades[u.id] = u.max; });
tool('ups-reset', () => { G.save.upgrades = {}; G.save.recipes = { espresso: 1 }; for (const r of Object.values(G.rooms)) r.actors = r.actors.filter((a) => a.type !== 'guest'); });

// world
tool('size', (a) => {
  const r = G.save.rooms.cafe, [w, h] = a.split(':').map(Number), fit = (n, lo, hi) => Math.max(lo, Math.min(hi, n));
  r.cols = fit(r.cols + w, START_COLS, MAX_COLS); r.rows = fit(r.rows + h, START_ROWS, MAX_ROWS);
  const door = doorOf('cafe'), keep = (i) => { const d = FURN[i.id]; return i.x + d.w <= r.cols && (d.layer === 'wall' || i.y + d.h <= r.rows) && !(d.layer === 'floor' && i.x <= door.x && door.x < i.x + d.w && i.y + d.h - 1 >= door.y); };
  const out = r.items.filter((i) => !keep(i)); for (const i of out) G.save.stash[i.id] = (G.save.stash[i.id] || 0) + 1;
  r.items = r.items.filter(keep); layoutChanged('cafe'); emit('room'); if (out.length) toast(`${out.length} pieces went to your box`);
});
tool('stash', (n) => { G.save.stash = {}; if (+n) for (const d of FURNITURE) if (!d.fixed) G.save.stash[d.id] = 1; toast(+n ? 'One of each is in your box. Open Edit to place them.' : 'The box is empty'); });
tool('styles', () => { G.save.walls = WALLPAPERS.map((w) => w.id); G.save.floors = FLOORS.map((w) => w.id); });
tool('clear-room', () => ask('Empty the cafe?', 'Everything except the counter goes to your box.', 'Clear', () => { const r = G.save.rooms[G.save.room]; for (const i of r.items) if (i.id !== 'counter') G.save.stash[i.id] = (G.save.stash[i.id] || 0) + 1; r.items = r.items.filter((i) => i.id === 'counter'); layoutChanged(G.save.room); persist(); refresh(); }));

// view
act('clean', () => { closeSheet(); document.body.classList.add('clean'); setTimeout(() => document.body.classList.remove('clean'), 10000); });
tool('redraw', () => { clearSprites(); resize(); });
tool('stress', () => { for (let i = 0; i < 40; i++) spawnCat(G.save.room, i % CATS.length).stress = true; G.flags.fps = true; $('fps').hidden = false; closeSheet(); });
tool('unstress', () => { for (const r of Object.values(G.rooms)) r.actors = r.actors.filter((a) => !a.stress); });

// saves
const slot = (n) => { try { return JSON.parse(localStorage.getItem(`slot${n}`)); } catch { return null; } };
tool('slot-save', (n) => { localStorage.setItem(`slot${n}`, JSON.stringify({ at: Date.now(), save: G.save })); toast(`Saved to slot ${n}`); });
tool('slot-load', (n) => { try { loadGame(parseSave(slot(n).save)); toast(`Loaded slot ${n}`); } catch (e) { toast(e.message); } });
act('export', () => { native.copy(JSON.stringify(G.save)); toast('Save copied'); });
tool('import', () => { try { loadGame(parseSave($('d-import').value)); $('d-import').value = ''; toast('Save loaded'); } catch (e) { toast(e instanceof SyntaxError ? 'That text is not a save' : e.message); } });
tool('reset', () => ask('Reset the game?', 'Your cafe, cats and coins are deleted. Save slots are kept.', 'Reset', () => { const s = G.save.settings; loadGame({ ...newSave(), settings: s }); persist(); closeSheet(); }));
act('restart', () => { persist(); native.restart(); });
act('report', () => { native.copy(JSON.stringify({ app: APP, screen: `${innerWidth}x${innerHeight}@${devicePixelRatio}`, fps: perf.fps, log: G.log, save: G.save })); toast('Report copied. Paste it in the chat.'); });
tool('log-clear', () => { G.log.length = 0; });

// updates
native.on('update', (d) => {
  const known = upd.versionName ? { versionName: upd.versionName, size: upd.size, notes: upd.notes } : {};
  upd = { ...known, ...d }; if (d.state !== 'downloading') log(`Update: ${d.state}${d.message ? ` (${d.message})` : ''}`);
  setUpdateWaiting(['available', 'ready', 'permission'].includes(d.state)); if (sheetOpen() === 'debug' && tab === 'update') refresh();
});
export const checkUpdate = (quiet) => { if (quiet && !native.isApp) return; upd = { state: 'checking' }; native.checkUpdate(G.save.settings.branch); if (!quiet) refresh(); };
act('upd-check', () => checkUpdate()); act('upd-get', () => { upd = { ...upd, state: 'downloading', percent: 0 }; persist(); native.downloadUpdate(); refresh(); }); act('upd-install', () => { persist(); native.installUpdate(); });
tool('branch', () => { const b = $('d-branch').value.trim(); if (!/^[\w./-]+$/.test(b) || b.includes('..')) { toast('That is not a branch name'); return; } G.save.settings.branch = b; upd = { state: 'idle' }; toast(`Updates now come from ${b}`); });
export { img };
