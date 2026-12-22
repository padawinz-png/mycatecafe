// Plays the game in a browser: rules, touch, screens and the debug menu. Run: npm i playwright && node tests/play.js
const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '../app/src/main/assets/game');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.woff2': 'font/woff2' };

(async () => {
  const server = http.createServer((q, r) => {
    const file = path.join(ROOT, path.normalize(q.url === '/' ? '/index.html' : q.url));
    if (!fs.existsSync(file)) { r.writeHead(404); r.end(); return; }
    r.writeHead(200, { 'Content-Type': TYPES[path.extname(file)] || 'text/plain' }); fs.createReadStream(file).pipe(r);
  });
  await new Promise((done) => server.listen(0, done));
  const url = `http://localhost:${server.address().port}/`;
  const browser = await chromium.launch(process.env.CHANNEL ? { channel: process.env.CHANNEL } : {});
  const page = await browser.newPage({ viewport: { width: 360, height: 740 }, hasTouch: true });
  let bad = 0;
  const ok = (name, pass) => { console.log(pass ? 'ok  ' : 'FAIL', name); if (!pass) bad++; };
  page.on('pageerror', (e) => ok(`script error: ${e.message}`, false));
  const act = (a, arg) => page.locator(`[data-act="${a}"]${arg !== undefined ? `[data-arg="${arg}"]` : ''}`).first().click({ timeout: 4000 });
  const read = (code) => page.evaluate(`(() => { const G = game.G; return ${code}; })()`);

  await page.goto(url); await page.waitForTimeout(600);
  const rules = await page.evaluate(async () => {
    const g = await import('./game.js'), D = await import('./data.js'), S = () => g.G.save, o = {};
    o['98 cats, all different and with real furniture'] = D.CATS.length === 98 && new Set(D.CATS.map((c) => c.name)).size === 98 && D.CATS.every((c) => c.loves.every((l) => D.FURN[l]));
    o['overlap refused'] = !g.canPlace('cafe', { uid: 0, id: 'sofa', x: 0, y: 1 });
    o['door mat kept clear'] = !g.canPlace('cafe', { uid: 0, id: 'stoolTeal', x: 3, y: 7 });
    o['out of bounds refused'] = !g.canPlace('cafe', { uid: 0, id: 'sofa', x: 6, y: 5 });
    o['rug may lie under things'] = g.canPlace('cafe', { uid: 0, id: 'rugFish', x: 0, y: 6 });
    const c = S().coins, it = g.placeNew('cafe', 'stoolTeal', 5, 2, false);
    o['buying charges the price'] = !!it && S().coins === c - D.FURN.stoolTeal.price;
    g.storeItem('cafe', it); g.placeNew('cafe', 'stoolTeal', 5, 2, false);
    o['placing from the box is free'] = S().coins === c - D.FURN.stoolTeal.price && !S().stash.stoolTeal;
    S().coins = 149; o['cannot overspend'] = !g.placeNew('cafe', 'tableTeal', 0, 6, false) && S().coins === 149;
    o['locked room refused'] = !g.buyRoom('garden');
    try { g.parseSave('{"a":1}'); o['bad save refused'] = false; } catch { o['bad save refused'] = true; }
    const json = JSON.stringify(S()); g.loadGame(g.parseSave(json));
    o['save round trip'] = S().coins === 149 && S().rooms.cafe.items.length === JSON.parse(json).rooms.cafe.items.length;
    g.G.flags.autoServe = true; for (let t = 0; t < 120; t += 1 / 30) g.step(1 / 30); g.G.flags.autoServe = false;
    o['guests come, get served and pay'] = S().stats.served > 3 && S().coins > 149;
    // Mood and energy
    const near = (a, b) => Math.abs(a - b) < .01, run = (s) => { for (let t = 0; t < s; t += 1 / 30) g.step(1 / 30); }, A = await import('./art.js');
    g.loadGame(g.newSave()); S().coins = 1000;
    const old = JSON.parse(JSON.stringify(S())); old.cats = { 0: { room: 'cafe', love: 30 }, 5: { room: null, love: 2, mood: 'x', energy: 900 } };
    const q = g.parseSave(JSON.stringify(old)).cats;
    o['1.0 saves get mood and energy'] = q[0].love === 30 && q[0].mood === 70 && q[0].energy === 80 && q[5].mood === 70 && q[5].energy === 100;
    const a = g.actorOf(0), kitty = S().cats[0];
    kitty.mood = 50; kitty.energy = 80; a.need = 'fish'; const purse = S().coins; o['a hungry cat asks for fish'] = g.feeling(0) === 'hungry';
    g.careFor(a); o['fish costs coins and lifts the mood'] = S().coins === purse - 5 && near(kitty.mood, 64) && g.faceOf(a) === 'happy';
    kitty.mood = 50; a.happy = a.reactT = 0; g.pet(a); g.pet(a); o['petting cheers up, but not without end'] = near(kitty.mood, 55);
    a.happy = a.reactT = 0; kitty.mood = 30; o['low mood looks grumpy'] = g.feeling(0) === 'grumpy' && g.faceOf(a) === 'grumpy';
    kitty.energy = 25; o['low energy looks sleepy'] = g.feeling(0) === 'sleepy'; kitty.energy = 5; o['very low energy looks worn out'] = g.feeling(0) === 'tired';
    g.placeNew('cafe', 'cushionPurple', 5, 3); g.layoutChanged('cafe'); g.tuckIn(a); run(12);
    o['a nap is taken on the bed'] = a.pose === 'sleep' && D.FURN[S().rooms.cafe.items.find((i) => i.uid === a.on)?.id]?.bed === 1 && kitty.energy > 5;
    const m = kitty.mood; g.wake(a); o['waking a tired cat upsets it'] = a.pose !== 'sleep' && kitty.mood < m && g.faceOf(a) === 'surprised';
    g.tuckIn(a); run(60); o['sleep restores energy'] = kitty.energy > 70;
    kitty.energy = 90; kitty.mood = 100; a.need = null; const hi = g.moodBonus('cafe'); kitty.mood = 0; o['moods change the tips'] = hi > .19 && near(g.moodBonus('cafe'), -.1);
    kitty.energy = 10; kitty.mood = 10; g.offline(3600); o['cats recover while you are away'] = kitty.energy > 95 && kitty.mood >= 60;
    S().cats[0].room = null; kitty.energy = 20; g.loadGame(S()); run(20); o['cats at home rest'] = kitty.energy > 30; g.adopt(1, true);
    o['toys can be played with'] = !g.playNow(g.actorOf(1)) && (g.placeNew('cafe', 'yarn', 5, 2), g.layoutChanged('cafe'), g.playNow(g.actorOf(1)));
    g.loadGame(g.newSave()); g.adopt(50, true); S().cats[50].love = 33; g.sendVisitor(60);
    o['deleting takes a cat out of the game'] = g.deleteCat(50) && g.deleteCat(60) && !S().cats[50] && !g.actorOf(50) && !g.visitor.actor && !g.adopt(60, true) && !g.nextCats().includes(60);
    g.loadGame(g.parseSave(JSON.stringify(S()))); o['deleted cats stay deleted after a restart'] = g.isDeleted(50) && g.isDeleted(60) && !g.catReady(60);
    g.restoreCat(50); g.restoreCat(60); o['a deleted cat comes back as it was'] = S().cats[50].love === 33 && !!g.actorOf(50) && !S().cats[60] && g.nextCats().includes(60);
    const before = JSON.parse(JSON.stringify(S())); delete before.deleted; delete before.reviewAt; g.loadGame(g.parseSave(before)); o['1.1 saves load'] = !g.isDeleted(0) && S().reviewAt === 0;
    // Every drawing must be valid
    const pics = D.CATS.flatMap((d) => [A.catPortrait(d), A.cat(d, 'sleep')]).concat(A.MOODS.flatMap((f) => ['sit', 'loaf', 'walk1', 'walk2'].map((k) => A.cat(D.CATS[5], k, f))), D.GUESTS.flatMap((d) => ['stand', 'walk1', 'seat', 'drink'].map((k) => A.guest(d, k))), Object.keys(A.FURN_ART).map(A.furniture), Object.values(A.ICON).map((f) => f()));
    const xml = new DOMParser(); o[`${pics.length} drawings are valid`] = pics.every((s) => !/undefined|NaN/.test(s) && !xml.parseFromString(s, 'image/svg+xml').querySelector('parsererror')) && D.FURNITURE.every((d) => A.FURN_ART[d.id]) && D.RECIPES.concat(D.UPGRADES.map((u) => ({ id: u.icon }))).every((r) => A.ICON[r.id]);
    g.loadGame(g.newSave());
    return o;
  });
  for (const k in rules) ok(k, rules[k]);

  const at = async (x, y) => { const r = await page.locator('#scene').boundingBox(), [t, s] = await read('[game.view.tile, game.view.scroll]'); return [r.x + x * t, r.y + (y + 2.1) * t - s]; };
  const tap = async (x, y) => page.mouse.click(...await at(x, y));
  await act('open', 'debug');
  for (const t of ['update', 'money', 'time', 'cats', 'moods', 'guests', 'world', 'view', 'save', 'info']) await act('dtab', t);
  await act('dtab', 'money'); await act('coins', '100000'); await act('hearts', '1000'); await act('lvl', '10');
  ok('debug money', await read('G.save.coins') > 100000);
  await act('dtab', 'moods'); await act('flag', 'freeze'); await act('mood-all', 'mood:0'); await act('flag', 'moods');
  ok('debug sets every mood', await read('Object.values(G.save.cats).every((c) => c.mood === 0)'));
  await act('face', 'love'); ok('debug forces a face', await read('G.flags.face') === 'love'); await act('face', ''); await act('flag', 'freeze'); await act('flag', 'moods');
  await act('close'); while (await page.locator('#modal:not([hidden])').count()) await act('modal-close');
  await read('G.rooms.cafe.actors.forEach((a) => { a.state = "idle"; a.t = 60; a.need = null; a.needT = 99; a.path = null; a.goal = null; a.x = 3.5; a.y = 5.82; })');
  await page.evaluate(() => { const c = game.G.save.cats[0]; c.energy = 90; c.mood = 50; }); { const p = await at(3.5, 5.2); await page.mouse.click(...p); }
  ok('tapping a cat shows its mood card', await page.locator('#peek:not([hidden]) .meters').count() === 1 && await read('G.save.cats[0].mood') > 54);
  await act('c-nap'); await page.waitForTimeout(300); ok('nap button works', await read('G.rooms.cafe.actors.some((a) => a.cat === 0 && (a.pose === "sleep" || a.goal))'));
  await act('open', 'debug'); await act('dtab', 'world'); await act('room-get', 'all'); await act('stash', '1');
  await act('dtab', 'cats'); await act('cats-all'); await act('needs'); await act('dtab', 'guests'); await act('guest', '40'); await act('close');
  ok('debug unlocks rooms and cats', await read('Object.keys(G.save.rooms).length') === 6 && await read('Object.keys(G.save.cats).length') === 98);
  await page.waitForTimeout(500);
  while (await page.locator('#modal:not([hidden])').count()) await act('modal-close');
  await act('edit'); await act('tab', 'cats'); await act('take', 'tower');
  const from = await read('({ x: game.view.held.x, y: game.view.held.y })'), tile = await read('game.view.tile'), [x, y] = await at(from.x + 1, from.y + .5);
  await page.mouse.move(x, y); await page.mouse.down(); await page.mouse.move(x + tile, y + tile, { steps: 5 }); await page.mouse.up();
  const to = await read('({ x: game.view.held.x, y: game.view.held.y })'); ok('furniture drags', to.x !== from.x || to.y !== from.y);
  await act('h-flip'); ok('furniture flips', await read('game.view.held.flip'));
  const n = await read('G.save.rooms.cafe.items.length');
  if (!await page.locator('[data-act="h-ok"].bad').count()) { await act('h-ok'); ok('furniture places', await read('G.save.rooms.cafe.items.length') === n + 1); } else await act('h-no');
  await tap(1.5, .8); ok('tap picks furniture up', await read('game.view.held?.id') === 'counter'); await act('h-no'); await act('done');
  await act('open', 'gallery'); ok('gallery shows the 50 new cats', await page.locator('.gallery button').count() === 50);
  await act('gal-start', '48'); await act('gal-mood'); await act('gal-skip'); await act('gal-delete'); await act('gal-delete');
  ok('skip keeps and delete removes', await read('!!G.save.cats[48] && !G.save.cats[49] && !G.save.cats[50] && Object.keys(G.save.deleted).length === 2'));
  await act('gal-undo'); ok('undo brings the last cat back', await read('!!G.save.cats[50]'));
  await page.evaluate(() => onBack()); await act('gal-tab', 'deleted'); await act('gal-back', '49'); ok('deleted cats can be brought back', await read('!!G.save.cats[49] && !Object.keys(G.save.deleted).length'));
  await act('gal-tab', 'new'); ok('review continues where it stopped', (await page.locator('[data-act="gal-start"]').first().textContent()).includes('Continue at Pancake')); await act('close');
  for (const s of ['album', 'menu', 'shop', 'map']) { await act('open', s); await page.waitForTimeout(300); await act('close'); }
  await browser.close(); server.close();
  console.log(bad ? `${bad} failed` : 'ALL GOOD'); process.exit(bad ? 1 : 0);
})();
