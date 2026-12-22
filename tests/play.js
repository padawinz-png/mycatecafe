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
    o['48 cats, all with real furniture'] = D.CATS.length === 48 && D.CATS.every((c) => c.loves.every((l) => D.FURN[l]));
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
    return o;
  });
  for (const k in rules) ok(k, rules[k]);

  const at = async (x, y) => { const r = await page.locator('#scene').boundingBox(), [t, s] = await read('[game.view.tile, game.view.scroll]'); return [r.x + x * t, r.y + (y + 2.1) * t - s]; };
  const tap = async (x, y) => page.mouse.click(...await at(x, y));
  await act('open', 'debug');
  for (const t of ['update', 'money', 'time', 'cats', 'guests', 'world', 'view', 'save', 'info']) await act('dtab', t);
  await act('dtab', 'money'); await act('coins', '100000'); await act('hearts', '1000'); await act('lvl', '10');
  ok('debug money', await read('G.save.coins') > 100000);
  await act('dtab', 'world'); await act('room-get', 'all'); await act('stash', '1');
  await act('dtab', 'cats'); await act('cats-all'); await act('needs'); await act('dtab', 'guests'); await act('guest', '40'); await act('close');
  ok('debug unlocks rooms and cats', await read('Object.keys(G.save.rooms).length') === 6 && await read('Object.keys(G.save.cats).length') === 48);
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
  for (const s of ['album', 'menu', 'shop', 'map']) { await act('open', s); await page.waitForTimeout(300); await act('close'); }
  await browser.close(); server.close();
  console.log(bad ? `${bad} failed` : 'ALL GOOD'); process.exit(bad ? 1 : 0);
})();
