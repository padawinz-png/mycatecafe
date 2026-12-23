// Every floor and wallpaper. A style is a small cell that repeats, and the same shapes are painted on the canvas and shown as swatches.
// Units: one floor tile is 100 x 100. Wallpaper is seen from 0 to WALL_H, below that is the panelling (`base` with `slat` lines).
// Shapes are { d: path, f: fill, s: line colour, w: line width, t: [x, y, scale, degrees] }. They may stick out of their cell.
// Players own styles by `id`, so never change or remove one. Add new styles anywhere in the list.
export const WALL_H = 152;

const n = (v) => Math.round(v * 10) / 10;
const F = (f, ...d) => ({ f, d: d.join('') });
const S = (s, w, ...d) => ({ s, w, d: d.join('') });
const oval = (x, y, a, b = a) => `M${n(x - a)},${n(y)}a${a},${b} 0 1 0 ${2 * a},0a${a},${b} 0 1 0 ${-2 * a},0Z`;
const box = (x, y, w, h, r = 0) => r ? `M${n(x + r)},${n(y)}h${n(w - 2 * r)}q${r},0 ${r},${r}v${n(h - 2 * r)}q0,${r} ${-r},${r}h${n(2 * r - w)}q${-r},0 ${-r},${-r}v${n(2 * r - h)}q0,${-r} ${r},${-r}Z` : `M${n(x)},${n(y)}h${n(w)}v${n(h)}h${n(-w)}Z`;
const poly = (...p) => `M${p.map(n).join(' ')}Z`;
const line = (...p) => `M${p.map(n).join(' ')}`;
const ring = (k, r, fn, from = -90) => Array.from({ length: k }, (_, i) => { const a = (from + i * 360 / k) * Math.PI / 180; return fn(r * Math.cos(a), r * Math.sin(a), from + i * 360 / k, i); });
const ngon = (x, y, k, r, from = -90) => poly(...ring(k, r, (a, b) => [x + a, y + b], from).flat());
const range = (k, fn) => Array.from({ length: k }, (_, i) => fn(i));
const put = (x, y, k, deg, ...shapes) => shapes.flat(9).map((s) => ({ ...s, t: [x, y, k, deg] }));
/** Two shapes in a half drop, the most common wallpaper layout. */
const drop = (w, h, a, b = a, k = 1, deg = 0) => [...put(w / 4, h / 4, k, -deg, a), ...put(w * 3 / 4, h * 3 / 4, k, deg, b)];
/** Shapes scattered at random, but the same way every time. Keeps them apart, also across the edges of the cell. */
function scatter(w, h, count, gap, make, seed = 7) {
  const at = [], next = () => (seed = seed * 16807 % 2147483647) / 2147483647, near = (a, b, m) => Math.min(Math.abs(a - b), m - Math.abs(a - b));
  for (let tries = 0; at.length < count && tries < 900; tries++) { const x = next() * w, y = next() * h; if (at.every((p) => Math.hypot(near(p[0], x, w), near(p[1], y, h)) > gap)) at.push([x, y, next(), next()]); }
  return at.flatMap(([x, y, a, b], i) => make(x, y, a, b, i));
}

// ---------------------------------------------------------------- motifs, about 30 wide around (0,0)

const HEART = 'M0,14C-26,-4 -16,-22 -6,-16Q-1,-14 0,-9Q1,-14 6,-16C16,-22 26,-4 0,14Z';
const STAR = poly(...ring(10, 1, (a, b, _, i) => [a * (i % 2 ? 7 : 15), b * (i % 2 ? 7 : 15)]).flat());
const LEAF = 'M0,14C-13,4 -10,-9 0,-16C10,-9 13,4 0,14Z';
const DROP = 'M0,-14C5,-5 9,0 9,6A9,9 0 1 1 -9,6C-9,0 -5,-5 0,-14Z';
const heart = (c) => F(c, HEART);
const star = (c) => F(c, STAR);
const paw = (c) => F(c, 'M0,-1C8,-1 13,6 11,11C9,16 4,13 0,13C-4,13 -9,16 -11,11C-13,6 -8,-1 0,-1Z', oval(-13, -3, 4, 5), oval(-5, -10, 4, 5.5), oval(5, -10, 4, 5.5), oval(13, -3, 4, 5));
const face = (c, d, blush = '#f0a59b') => [F(c, 'M-17,2L-16,-15Q-15,-18 -12,-16L-6,-11H6L12,-16Q15,-18 16,-15L17,2C17,18 -17,18 -17,2Z'), F(d, oval(-7, 1, 1.9), oval(7, 1, 1.9)), S(d, 1.7, 'M-3.5,5Q-1.7,7.5 0,5Q1.7,7.5 3.5,5'), F(blush, oval(-11.5, 5.5, 2.6, 1.8), oval(11.5, 5.5, 2.6, 1.8))];
const fish = (c, d) => [F(c, 'M-17,0C-10,-12 5,-11 11,-1L19,-9Q17,0 19,9L11,1C5,11 -10,12 -17,0Z'), F(d, oval(-9, -2, 1.8)), S(d, 1.8, 'M-3,-5Q1,0 -3,5')];
const bone = (c) => [S(c, 3, 'M-9,0H12M-1,-7V7M5,-5V5M12,-6L18,0L12,6'), F(c, 'M-9,-7Q-20,-6 -20,0Q-20,6 -9,7Z')];
const yarn = (c, d) => [F(c, oval(0, 0, 14)), S(d, 2, 'M-11,-7Q2,-6 10,9M-13,1Q-3,1 3,13M-3,-13Q10,-8 13,3M12,9Q20,14 24,8')];
const cup = (c, d, st) => [S(c, 3.4, 'M12,-4C22,-6 22,8 10,7'), F(c, 'M-14,-8H14C14,8 9,13 0,13C-9,13 -14,8 -14,-8Z'), S(st, 2.2, 'M-5,-13q-3,-4 0,-7M5,-13q-3,-4 0,-7'), F(d, 'M0,7C-9,1 -5,-5 0,-1C5,-5 9,1 0,7Z')];
const bean = (c, d) => [F(c, oval(0, 0, 8, 12)), S(d, 2.2, 'M1,-10Q-4,-3 0,0Q4,4 -1,10')];
const cupcake = (c, d, e) => [F(d, 'M-12,1H12L9,15H-9Z'), S('#fffaf0', 1.6, 'M-5,3L-4,13M0,3V13M5,3L4,13'), F(c, 'M-15,2C-19,-6 -10,-8 -9,-10C-6,-17 6,-17 9,-10C10,-8 19,-6 15,2Z'), F(e, oval(0, -16, 4))];
const berry = (c, d, g) => [F(c, 'M0,16C-14,8 -16,-6 -8,-9Q0,-11 8,-9C16,-6 14,8 0,16Z'), F(d, oval(-6, -2, 1.2, 1.8), oval(0, 1, 1.2, 1.8), oval(6, -2, 1.2, 1.8), oval(-3, 7, 1.2, 1.8), oval(4, 7, 1.2, 1.8)), F(g, 'M0,-7L-10,-7Q-7,-13 -2,-11L0,-16L2,-11Q7,-13 10,-7Z')];
const cherry = (c, g) => [S(g, 2.2, 'M-8,4Q-6,-8 4,-14Q8,-4 8,5'), F(c, oval(-8, 8, 7.5), oval(9, 9, 7.5)), F(g, 'M4,-14Q14,-20 19,-11Q10,-7 4,-14Z'), F('#ffffff99', oval(-11, 5.5, 1.8), oval(6, 6.5, 1.8))];
const lemon = (c, d, g) => [F(c, 'M-18,2Q-14,-1 -13,-4C-8,-13 8,-13 13,-4Q14,-1 18,0Q15,5 13,6C8,14 -8,14 -13,6Q-15,4 -18,2Z'), S(d, 2, 'M-7,-5Q-2,-8 3,-7'), F(g, 'M10,-10Q14,-20 23,-17Q21,-8 10,-10Z')];
const peach = (c, d, g) => [F(c, 'M0,-9C10,-16 18,-6 15,3C13,11 6,14 0,15C-6,14 -13,11 -15,3C-18,-6 -10,-16 0,-9Z'), S(d, 2.2, 'M0,-9Q-5,0 -1,9'), F(g, 'M0,-9Q4,-20 15,-17Q12,-8 0,-9Z')];
const cone = (c, d) => [F('#e9bd84', 'M-10,0H10L0,20Z'), S('#d3a066', 1.6, 'M-5,1L3,13M5,1L-3,13'), F(c, 'M-13,1C-15,-16 15,-16 13,1Q9,5 6,1Q3,5 0,1Q-3,5 -6,1Q-9,5 -13,1Z'), F(d, oval(-5, -6, 1.4), oval(3, -8, 1.4), oval(6, -3, 1.4))];
const donut = (c, bg) => [F('#e3b57f', oval(0, 0, 15)), F(c, 'M-13,0C-14,-17 14,-17 13,0C13,6 8,6 7,11C4,14 0,9 -4,12C-8,13 -8,7 -13,0Z'), F(bg, oval(0, 0, 4.6)), S('#fffaf0', 2.2, 'M-8,-5l3,-2M2,-10l3,1M8,-2l1,3M-7,4l2,2')];
const melon = (c, g) => [F(g, 'M-18,-6H18C18,16 -18,16 -18,-6Z'), F('#fffaf0', 'M-15,-6H15C15,12 -15,12 -15,-6Z'), F(c, 'M-13,-6H13C13,9 -13,9 -13,-6Z'), F('#7a5a52', oval(-6, -2, 1.1, 1.7), oval(0, 0, 1.1, 1.7), oval(6, -2, 1.1, 1.7))];
const shroom = (c, d) => [F('#fffaf0', 'M-5,0H5L7,13Q0,17 -7,13Z'), F(c, 'M-17,2C-17,-20 17,-20 17,2Q0,6 -17,2Z'), F(d, oval(-7, -5, 3), oval(3, -10, 2.6), oval(9, -3, 2.4))];
const tulip = (c, g) => [S(g, 2.6, 'M0,-2V20'), F(g, 'M0,18Q-13,14 -12,2Q-2,6 0,18ZM0,18Q13,14 12,2Q2,6 0,18Z'), F(c, 'M-9,-15Q-4,-13 0,-18Q4,-13 9,-15C12,-2 5,1 0,1C-5,1 -12,-2 -9,-15Z')];
const daisy = (c, d, k = 8, r = 9) => [...ring(k, r, (x, y, a) => put(x, y, 1, a + 90, F(c, oval(0, 0, r * .42, r * .62)))).flat(), F(d, oval(0, 0, r * .5))];
/** Like daisy, but in one shape, so that it can be placed. */
const flower = (c, d, k = 5, r = 7) => [F(c, ...ring(k, r, (x, y) => oval(x, y, n(r * .72)))), F(d, oval(0, 0, n(r * .5)))];
const sprig = (c, d) => [S(d, 2, 'M0,22Q3,0 0,-20'), F(c, ...[[-9, 10, -1], [10, 4, 1], [-8, -4, -1], [9, -10, 1]].map(([x, y, s]) => `M${x - 9 * s},${y + 6}C${x - 6 * s},${y - 8} ${x + 6 * s},${y - 9} ${x + 6 * s},${y - 3}C${x + 5 * s},${y + 5} ${x - 3 * s},${y + 7} ${x - 9 * s},${y + 6}Z`), 'M0,-18Q-6,-25 0,-32Q6,-25 0,-18Z')];
const monstera = (c, d) => [F(c, 'M0,20C-8,17 -14,14 -19,9L-9,6L-22,2Q-23,-3 -21,-7L-9,-3L-18,-13Q-13,-19 -6,-19L-3,-9L0,-22L3,-9L6,-19Q13,-19 18,-13L9,-3L21,-7Q23,-3 22,2L9,6L19,9C14,14 8,17 0,20Z'), S(d, 2, 'M0,28V-12')];
const cactus = (c, d, pot) => [S(c, 8, 'M-13,-6V-1Q-13,4 -6,4M13,-12V-5Q13,0 6,0'), F(c, box(-7, -20, 14, 32, 7)), S(d, 1.6, 'M-2,-12v5M2,-3v5M-2,3v4'), F(pot, 'M-11,9H11L8,23H-8Z'), F('#f3a9a0', oval(0, -21, 3.6))];
const bee = (c, d) => [F('#ffffffcc', oval(-3, -9, 5, 7), oval(5, -9, 5, 7)), F(c, oval(0, 0, 12, 8)), S(d, 2.8, 'M-2,-7V7M4,-7V7'), F(d, oval(-8, -1, 1.4))];
const flake = (c) => S(c, 2.4, ...ring(6, 1, (x, y) => { const p = (r, s) => `${n(x * r - y * s)},${n(y * r + x * s)}`; return `M0,0L${p(15, 0)}M${p(12, 5)}L${p(8, 0)}L${p(12, -5)}`; }));
const moon = (c) => F(c, 'M6,-15A15,15 0 1 0 14,8A12,12 0 0 1 6,-15Z');
const planet = (c, d) => [F(c, oval(0, 0, 11)), S(d, 3, 'M-10,4C-22,10 -20,12 -8,8C2,5 14,-2 19,-8C20,-11 15,-10 10,-7')];
const puff = (c) => F(c, 'M-24,10C-34,10 -32,-4 -21,-4C-20,-17 -3,-19 1,-9C10,-15 22,-8 19,0C30,0 30,10 21,10Z');
const rainbow = (...c) => [...c.map((k, i) => S(k, 5, `M${-21 + i * 5},10V6A${21 - i * 5},${21 - i * 5} 0 0 1 ${21 - i * 5},6V10`)), F('#fffdf8', oval(-14, 11, 11, 6), oval(14, 11, 11, 6))];
const shell = (c, d) => [F(c, 'M0,12L-4,12C-18,4 -14,-13 0,-13C14,-13 18,4 4,12Z'), S(d, 1.8, 'M0,10V-9M-2,10L-9,-5M2,10L9,-5')];
const pine = (c, d) => [F('#b99a80', box(-3, 14, 6, 14)), F(c, poly(0, -46, 15, -20, -15, -20), poly(0, -32, 20, -2, -20, -2), poly(0, -16, 25, 18, -25, 18)), S(d, 2.4, 'M-8,-20Q0,-15 8,-20M-11,-2Q0,4 11,-2')];

// ---------------------------------------------------------------- repeating structures. Each returns { w, h, art }.

/** Boards in rows. `shades` colours them one after another. */
const planks = (gap, { row = 66, len = 350, off = [0, 263, 176, 89], shades, grain, more = [] } = {}) => ({ w: len, h: row * off.length, art: () => [
  ...(shades ? off.flatMap((o, r) => range(2, (i) => F(shades[(r * 2 + i * 3) % shades.length], box((o + i * len / 2) % len, r * row, len / 2, row)))) : []),
  ...(grain ? [S(grain, 2, ...off.map((o, r) => `M${(o + 40) % len},${n(r * row + row * .35)}h70M${(o + 190) % len},${n(r * row + row * .66)}h90M${(o + 130) % len},${n(r * row + row * .3)}h26`))] : []),
  S(gap, 2.8, ...off.map((o, r) => `M0,${r * row}H${len}M${o},${r * row}v${row}${shades ? `M${(o + len / 2) % len},${r * row}v${row}` : ''}`)), ...more] });
const herring = (u, k, a, b, gap) => ({ w: 2 * k * u, h: 2 * k * u, art: () => [
  F(a, ...range(2 * k, (y) => box(y * u, y * u, k * u, u))), F(b, ...range(2 * k, (y) => box(((y + 2 * k - 1) % (2 * k)) * u, y * u, u, k * u))),
  F(a, ...range(2 * k, (y) => box((y - 2 * k) * u, y * u, k * u, u))), F(b, ...range(2 * k, (y) => box(((y + 2 * k - 1) % (2 * k)) * u, (y - 2 * k) * u, u, k * u))),
  S(gap, 2.2, ...range(2 * k, (y) => [0, 1].map((m) => box((y - 2 * k * m) * u, y * u, k * u, u) + box(((y + 2 * k - 1) % (2 * k)) * u, (y - 2 * k * m) * u, u, k * u)).join('')))] });
const chevron = (w, h, a, b, gap, rise = w * .3) => ({ w, h: h * 2, art: () => [0, 1].flatMap((i) => { const y = i * h, L = poly(0, y, w / 2, y + rise, w / 2, y + rise + h, 0, y + h), R = poly(w, y, w / 2, y + rise, w / 2, y + rise + h, w, y + h); return [F(i ? a : b, L), F(i ? b : a, R), ...(gap ? [S(gap, 2, L, R)] : [])]; }) });
const checks = (u, b, more = () => []) => ({ w: 2 * u, h: 2 * u, art: () => [F(b, box(u, 0, u, u), box(0, u, u, u)), ...more(u)] });
/** Tiles with grey lines between them and a picture in every one. */
const tiles = (u, gap, ...pics) => ({ w: 2 * u, h: 2 * u, art: () => [...range(4, (i) => put((i % 2 + .5) * u, ((i >> 1) + .5) * u, u / 100, 0, pics[(i % 2 + (i >> 1)) % pics.length])).flat(), S(gap, 2.8, `M0,0H${2 * u}M0,${u}H${2 * u}M0,0V${2 * u}M${u},0V${2 * u}`)] });
const hexes = (r, gap, fills, more = () => []) => { const w = Math.sqrt(3) * r; return { w: w * 3, h: r * 3, art: () => [
  ...range(6, (i) => { const x = (i % 3 + (i > 2 ? .5 : 0)) * w, y = (i > 2 ? 1.5 : 0) * r; return [fills.length > 1 && F(fills[(i + (i > 2 ? 2 : 0)) % 3 % fills.length], ngon(x, y, 6, r)), S(gap, 2.8, ngon(x, y, 6, r)), ...more(x, y, i)]; }).flat().filter(Boolean)] }; };
const disc = (x, y, r, fill, s, w, ...rings) => [{ ...F(fill, oval(x, y, r)), s, w }, ...rings.map((k) => S(s, w, oval(x, y, k)))];
/** Overlapping scales. Lower rows cover the ones above. */
const scales = (r, a, b, gap) => ({ w: 4 * r, h: 2 * r, art: () => [0, 1].flatMap((j) => [0, 1].flatMap((i) => disc((2 * i + j) * r, j * r, r, (i + j) % 2 ? a : b, gap, 2.6))) });
const plaid = (u, ...bands) => ({ w: u, h: u, art: () => bands.flatMap(([at, size, c]) => [F(c, box(at, 0, size, u)), F(c, box(0, at, u, size))]) });
const stripes = (...bands) => { let x = 0; const at = bands.map(([w, c]) => { x += w; return [x - w, w, c]; }); return { w: x, h: WALL_H, art: () => at.filter((b) => b[2]).map(([a, w, c]) => F(c, box(a, 0, w, WALL_H))) }; };
const bricks = (w, h, gap, shades) => ({ w: w * 2, h: h * 2, art: () => [...range(4, (i) => F(shades[(i * 5 + (i >> 1)) % shades.length], box((i % 2) * w + (i > 1 ? w / 2 : 0), (i >> 1) * h, w, h))), S(gap, 3, `M0,0H${2 * w}M0,${h}H${2 * w}M0,0V${h}M${w},0V${h}M${w / 2},${h}V${2 * h}M${w * 1.5},${h}V${2 * h}`)] });
const field = (w, h, ...args) => ({ w, h, art: () => scatter(w, h, ...args) });
const cell = (w, h, art) => ({ w, h, art });
const chips = (colors, seed) => field(300, 300, 46, 34, (x, y, a, b, i) => put(x, y, .5 + a * .7, b * 360, F(colors[i % colors.length], ['M-11,-4L-2,-10L10,-6L8,6L-5,9Z', 'M-9,-7L7,-9L11,3L-3,9Z', 'M-8,2L0,-9L9,4Z'][i % 3])), seed);
const tufts = (c) => (x, y) => S(c, 4, `M${n(x)},${n(y)}l4,12l6,-14M${n(x + 4)},${n(y + 12)}l13,-9`);

// ---------------------------------------------------------------- floors

const floor = (id, name, price, bg, c) => ({ id, name, price, bg, ...c });
export const FLOORS = [
  floor('peach', 'Oak planks', 0, '#f1dcb8', planks('#e6cba0')),
  floor('mint', 'Mint tiles', 250, '#e3f0e8', checks(100, '#d3e7dc')),
  floor('lilac', 'Lilac planks', 350, '#e9e0ee', planks('#d6c8e0')),
  floor('rose', 'Rose tiles', 500, '#fae6df', checks(100, '#f5d6cc')),
  floor('grass', 'Soft grass', 800, '#cfe0b8', field(400, 300, 24, 44, tufts('#b4cd9b'))),
  floor('sky', 'Pool tiles', 900, '#dcecf2', checks(100, '#c9e1ea')),
  floor('choco', 'Walnut planks', 1200, '#d3ac8a', planks('#b98a67')),
  // wood
  floor('birch', 'Birch strips', 150, '#f8ecd6', planks('#ead9ba', { row: 40, len: 280, off: [0, 190, 90, 240, 140] })),
  floor('cherry', 'Cherry boards', 300, '#e9b89c', planks('#d39a7c', { row: 100, len: 420, off: [0, 210], grain: '#dea78a' })),
  floor('drift', 'Driftwood', 350, '#e3ddd3', planks('#cbc2b4', { shades: ['#e3ddd3', '#d9d2c6', '#ece7de'], grain: '#d0c8bb', more: [F('#c3b9aa', oval(110, 30, 9, 5), oval(262, 170, 8, 5)), S('#cbc2b4', 2, oval(110, 30, 17, 10), oval(262, 170, 15, 10))] })),
  floor('herring', 'Honey herringbone', 450, '#f2d7a4', herring(26, 3, '#f4dcae', '#ecca8e', '#d9b271')),
  floor('cocoaherring', 'Cocoa herringbone', 700, '#b98c70', herring(26, 3, '#c0957a', '#ad8066', '#96694f')),
  floor('chevron', 'Caramel chevron', 550, '#ebc79a', chevron(120, 36, '#efd0a6', '#e3b984', '#cfa06a')),
  floor('parquet', 'Square parquet', 500, '#efd3a8', cell(100, 100, () => [F('#e6c390', box(50, 0, 50, 50), box(0, 50, 50, 50)), S('#d3ab75', 2, ...range(5, (i) => `M0,${n(i * 12.5)}H50M50,${n(50 + i * 12.5)}H100M${n(50 + i * 12.5)},0V50M${n(i * 12.5)},50V100`), 'M0,0V100M50,0V100')])),
  floor('inlay', 'Star inlay', 1100, '#eacb9e', cell(100, 100, () => [S('#d6b07c', 2.4, 'M0,0H100M0,0V100'), F('#c99b72', poly(50, 10, 61, 39, 90, 50, 61, 61, 50, 90, 39, 61, 10, 50, 39, 39)), F('#f6e3c4', poly(50, 10, 50, 50, 39, 39), poly(90, 50, 50, 50, 61, 39), poly(50, 90, 50, 50, 61, 61), poly(10, 50, 50, 50, 39, 61)), F('#c99b72', ngon(0, 0, 4, 13))])),
  floor('candy', 'Candy planks', 650, '#fbe3dd', planks('#fffaf2', { shades: ['#f8d5cf', '#fbe9bd', '#d3e9dc', '#cfe3ee', '#e2d7ec'], row: 60 })),
  floor('logs', 'Log slices', 900, '#b9a284', field(300, 300, 17, 62, (x, y, a) => put(x, y, 1 + a * .22, a * 360, { ...F('#ecd3ab', oval(0, 0, 28)), s: '#a37f5e', w: 4 }, S('#d5b487', 2.2, oval(1, 0, 19), oval(2, 1, 11), oval(2, 1, 4))))),
  // tiles
  floor('diner', 'Diner checks', 400, '#fbf6ec', checks(50, '#8b8290')),
  floor('butter', 'Butter checks', 200, '#fdf5dc', checks(50, '#f8e3a6')),
  floor('honeycomb', 'Honeycomb', 450, '#f7dc97', hexes(34, '#e8bd62', ['#f7dc97', '#fae6b1', '#f3cf7d'])),
  floor('hexflower', 'Flower hexagons', 600, '#fdf7ee', hexes(30, '#e6dccd', ['#fdf7ee'], (x, y, i) => i === 1 || i === 5 ? put(x, y, 1.25, 0, flower('#f2b3ae', '#f7d27c')) : [])),
  floor('penny', 'Blue penny tiles', 500, '#f3f1ea', cell(72, 62.4, () => [F('#a9cbdc', oval(0, 0, 16), oval(36, 0, 16), oval(18, 31.2, 16)), F('#c4dde8', oval(54, 31.2, 16))])),
  floor('octagon', 'Octagon and dot', 450, '#fbf5e9', cell(80, 80, () => [S('#ddd1be', 2.4, 'M16,0H64L80,16V64L64,80H16L0,64V16Z'), F('#8fbfb0', ngon(0, 0, 4, 15))])),
  floor('terracotta', 'Terracotta', 300, '#eab597', tiles(100, '#f7e4d2', F('#e5aa8a', box(-50, -50, 100, 100)), [F('#efbfa3', box(-50, -50, 100, 100)), F('#e9b394', oval(-15, 12, 16, 9), oval(22, -20, 11, 7))])),
  floor('moroccan', 'Moroccan stars', 1000, '#f8efdf', cell(100, 100, () => [F('#7fb8b2', poly(...ring(16, 1, (a, b, _, i) => [50 + a * (i % 2 ? 30 : 42), 50 + b * (i % 2 ? 30 : 42)]).flat())), F('#f8efdf', ngon(50, 50, 8, 21)), F('#e8a06f', poly(...ring(16, 1, (a, b, _, i) => [50 + a * (i % 2 ? 9 : 16), 50 + b * (i % 2 ? 9 : 16)]).flat())), F('#e8a06f', poly(0, -24, 24, 0, 0, 24, -24, 0)), F('#f8efdf', ngon(0, 0, 4, 11))])),
  floor('mermaid', 'Mermaid scales', 700, '#a8d5cb', scales(36, '#a8d5cb', '#bfe2d8', '#8dc2b6')),
  floor('harlequin', 'Lilac harlequin', 450, '#f2ebf6', cell(80, 120, () => [F('#d5c5e3', poly(40, 0, 80, 60, 40, 120, 0, 60)), F('#fffaf2', ...[[40, 0], [0, 60], [80, 60], [40, 120]].map(([x, y]) => ngon(x, y, 4, 6)))])),
  floor('cobble', 'Cobblestones', 550, '#c5bfb8', field(300, 300, 34, 44, (x, y, a, b, i) => put(x, y, .95 + a * .2, b * 50 - 25, F(['#ddd8d0', '#d3cdc6', '#e6e1d9'][i % 3], 'M-23,-6C-22,-18 -8,-19 4,-18C18,-18 24,-8 22,4C20,17 6,18 -6,17C-20,17 -24,8 -23,-6Z')), 11)),
  floor('terrazzo', 'Peach terrazzo', 600, '#fbf1e6', chips(['#f0b39e', '#f3d08c', '#a9cfc0', '#c9b6da', '#d9c3ab'], 7)),
  floor('marble', 'White marble', 1300, '#f7f4f0', cell(200, 200, () => [F('#f0ece6', box(100, 0, 100, 100), box(0, 100, 100, 100)), S('#dcd5cd', 2.4, 'M12,70Q38,52 48,30T92,12M48,30Q62,48 82,56M110,18Q134,34 140,60T186,88M20,186Q30,150 58,142T90,112M58,142Q70,160 88,170M112,130Q142,128 160,150T190,186M160,150Q168,130 186,122'), S('#e4ded6', 2, 'M0,0H200M0,100H200M0,0V200M100,0V200')])),
  floor('pinwheel', 'Pinwheels', 550, '#fdf3e2', cell(100, 100, () => [F('#f3b8a6', ...range(4, (i) => [[0, 0], [100, 0], [100, 100], [0, 100]][i]).map(([x, y], i) => poly(50, 50, x, y, ...[[50, 0], [100, 50], [50, 100], [0, 50]][i]))), S('#e9d9c0', 2, 'M0,0H100M0,0V100')])),
  floor('azulejo', 'Blue Lisbon tiles', 1400, '#f6f4ec', cell(100, 100, () => [F('#8fb0d3', ...[[0, 0], [100, 0], [0, 100], [100, 100]].map(([x, y]) => oval(x, y, 24))), F('#f6f4ec', ...[[0, 0], [100, 0], [0, 100], [100, 100]].map(([x, y]) => oval(x, y, 15))), ...range(4, (i) => put(50, 50, 1, i * 90, F('#7197c2', 'M0,-4C-13,-14 -9,-28 0,-36C9,-28 13,-14 0,-4Z'))).flat(), ...range(4, (i) => put(50, 50, 1, 45 + i * 90, F('#a9c4df', 'M0,-6C-6,-14 -5,-22 0,-27C5,-22 6,-14 0,-6Z'))).flat(), F('#f3cd7c', oval(50, 50, 6)), S('#dcdcd8', 2, 'M0,0H100M0,0V100')])),
  floor('mosaic', 'Tea room mosaic', 950, '#f7eedd', cell(100, 100, () => [F('#d98f84', poly(50, 0, 100, 50, 50, 100, 0, 50)), F('#f7eedd', poly(50, 14, 86, 50, 50, 86, 14, 50)), F('#86b3a3', box(33, 33, 34, 34)), F('#f7eedd', ngon(50, 50, 4, 15)), F('#6f8f9b', ngon(0, 0, 4, 18))])),
  floor('pawtile', 'Paw tiles', 500, '#fdf3e6', tiles(100, '#eddcc5', [F('#f9e4d2', box(-50, -50, 100, 100)), ...put(0, 0, 1, 0, paw('#eebfa8')).map((s) => ({ d: s.d, f: s.f }))], [])),
  floor('hearttile', 'Heart tiles', 500, '#fdf0ee', tiles(50, '#f3d5d1', [F('#f1aaa5', HEART.replace(/-?[\d.]+/g, (v) => n(v * 1.7)))], [])),
  floor('fishtile', 'Fish tiles', 600, '#eaf4f5', cell(100, 100, () => [...put(25, 25, .95, 0, fish('#9ccbd6', '#5d8f9e')), ...put(75, 75, .95, 180, fish('#f3b79f', '#b87a66')), S('#cfe3e6', 2.4, 'M0,0H100M0,50H100M0,0V100M50,0V100')])),
  floor('cattile', 'Cat face tiles', 900, '#f6efe4', cell(200, 200, () => [F('#e9dff0', box(100, 0, 100, 100), box(0, 100, 100, 100)), ...put(50, 50, 1.7, 0, face('#f0c08c', '#6a5147')), ...put(150, 150, 1.7, 0, face('#b9b3bd', '#5a5160')), ...put(150, 50, 1.7, 0, face('#fffaf2', '#6a5147')), ...put(50, 150, 1.7, 0, face('#8f8296', '#fdf3e6')), S('#e0d3c0', 2.6, 'M0,0H200M0,100H200M0,0V200M100,0V200')])),
  floor('startile', 'Starlight tiles', 1100, '#6f7196', tiles(100, '#5f6186', [star('#f3d489')], [F('#787aa0', box(-50, -50, 100, 100)), F('#a5a7c6', ngon(0, 0, 4, 9), oval(-28, -28, 3), oval(28, 28, 3))])),
  // carpet and mats
  floor('gingham', 'Picnic gingham', 350, '#fdf6ec', plaid(80, [0, 40, '#ea8c8455'])),
  floor('tartan', 'Forest tartan', 750, '#a8c3a6', plaid(120, [0, 44, '#7fa38a88'], [58, 6, '#f6e7b8aa'], [80, 24, '#6f957e66'], [106, 4, '#e59a8faa'])),
  floor('dotty', 'Dotty carpet', 300, '#f6cfc8', cell(80, 80, () => [F('#fdf3ea', oval(20, 20, 10), oval(60, 60, 10))])),
  floor('deck', 'Beach stripes', 350, '#fbf6ea', cell(100, 100, () => [F('#a8cfe0', box(0, 0, 50, 100)), F('#f3d28c', box(72, 0, 6, 100))])),
  floor('zigzag', 'Zigzag rug', 550, '#fbefdc', cell(80, 120, () => ['#e99e86', '#f3cb7f', '#8dbfb3'].map((c, i) => S(c, 15, line(-20, 40 + i * 40, 0, 20 + i * 40, 40, 60 + i * 40, 80, 20 + i * 40, 100, 40 + i * 40))))),
  floor('sprinkles', 'Sprinkles', 450, '#fdeef0', field(260, 260, 46, 30, (x, y, a, b, i) => put(x, y, 1, a * 360, S(['#ef9a93', '#f4c869', '#8ec7b6', '#9dbfe0', '#c3a7dc'][i % 5], 7, 'M-6,0H6')))),
  floor('tatami', 'Tatami mats', 850, '#dfe0b0', cell(200, 200, () => [S('#d1d29c', 2, ...range(12, (i) => `M0,${8 + i * 8}H200M${8 + i * 8},100V200M${108 + i * 8},100V200`)), F('#8a9a6b', box(0, -5, 200, 10), box(0, 95, 200, 10), box(-5, 100, 10, 100), box(95, 100, 10, 100))])),
  // outdoors
  floor('meadow', 'Flower meadow', 700, '#cde1b4', field(300, 300, 22, 50, (x, y, a, b, i) => i % 2 ? tufts('#b3cf98')(x, y) : put(x, y, .8 + a * .25, b * 60, flower(['#fffdf6', '#f7b9b4', '#f9dc8c', '#cdb8e4'][(i >> 1) % 4], i % 8 === 4 ? '#e8a35e' : '#f3c65f')))),
  floor('clover', 'Lucky clover', 600, '#b9d8a6', field(260, 260, 20, 48, (x, y, a, b, i) => put(x, y, .6 + a * .2, b * 360, ...range(i % 6 ? 3 : 4, (k) => k).map(() => []), [F(i % 6 ? '#98c288' : '#7fb072', ...ring(i % 6 ? 3 : 4, 11, (p, q) => oval(p, q, 9.5))), S('#7fa96f', 3, 'M0,0Q4,14 12,22')]))),
  floor('autumn', 'Autumn leaves', 800, '#e9d3ae', field(300, 300, 26, 46, (x, y, a, b, i) => put(x, y, .95 + a * .4, b * 360, F(['#e59a62', '#d9776a', '#edbf66', '#b98a5e'][i % 4], LEAF), S('#fff3dd', 1.8, 'M0,20V-8M0,4L5,-2M0,8L-5,2')))),
  floor('beach', 'Sandy beach', 650, '#f8e7c1', field(360, 300, 20, 56, (x, y, a, b, i) => i % 3 ? [S('#ecd6a6', 3, `M${n(x)},${n(y)}q9,-6 18,0t18,0`)] : put(x, y, .9, b * 60 - 30, i % 2 ? shell('#f6bfae', '#e39c89') : star('#f0a98c')))),
  floor('snow', 'Snowy paws', 850, '#f0f5f8', field(300, 300, 18, 58, (x, y, a, b, i) => i % 2 ? [F('#e2ebf1', oval(x, y, n(14 + a * 16), n(5 + a * 4)))] : put(x, y, .85, b * 50 - 25, paw('#cbdbe6')))),
  floor('pond', 'Lily pond', 1200, '#b5dcdf', field(320, 320, 18, 66, (x, y, a, b, i) => i % 3 ? put(x, y, .9 + a * .5, b * 360, F(i % 2 ? '#93c394' : '#a6d0a0', 'M0,0L22,-9A24,24 0 1 0 22,9Z'), ...(i % 4 === 1 ? flower('#fbd3d3', '#f7d27c', 6, 6) : [])) : [S('#d3edee', 3, `M${n(x - 16)},${n(y)}q8,-6 16,0t16,0`)])),
  floor('stepping', 'Garden path', 750, '#c3d9a8', field(300, 300, 21, 58, (x, y, a, b) => put(x, y, 1.05 + a * .2, b * 60 - 30, F('#ddd6ca', 'M-25,-4C-23,-19 -8,-20 6,-19C20,-18 27,-8 24,5C21,18 6,20 -7,19C-21,18 -26,9 -25,-4Z'), S('#cbc3b5', 2.4, 'M-12,-6q6,-5 12,-4M4,9q6,1 9,-4')), 5)),
  // sweets and dreams
  floor('waffle', 'Waffle', 800, '#f0c987', cell(50, 50, () => [F('#dfae66', box(6, 6, 38, 38, 8)), F('#e8bb75', box(10, 13, 31, 28, 6))])),
  floor('chocobar', 'Chocolate bar', 1000, '#a87b62', cell(100, 66, () => [F('#b98c72', box(5, 5, 90, 56, 8)), F('#a27359', box(15, 14, 70, 38, 6)), S('#cda58c', 2.6, 'M12,12H60')])),
  floor('strawmilk', 'Strawberry cream', 900, '#fde6e6', cell(120, 120, () => drop(120, 120, berry('#ee9a98', '#fff3e4', '#a4c78f'), flower('#fffdf8', '#f7d27c'), 1.15, 14))),
  floor('clouds', 'Walk on clouds', 1500, '#cfe4f1', cell(200, 160, () => [...put(52, 44, 1.5, 0, puff('#fffdfa')), ...put(152, 122, 1.7, 0, puff('#f3f9fc')), ...put(160, 36, .8, 0, puff('#e3f0f7')), ...put(46, 128, .7, 0, puff('#e3f0f7'))])),
  floor('galaxy', 'Milky way', 2500, '#5d5a86', field(340, 340, 34, 44, (x, y, a, b, i) => i % 9 === 0 ? put(x, y, 1.2, b * 40 - 20, planet(['#f0a9a0', '#a5cfc9', '#f3d489'][i % 27 / 9], '#e9e1f3')) : i % 4 === 1 ? put(x, y, .55 + a * .3, b * 60, star('#f6df9f')) : [F(i % 2 ? '#8b87b3' : '#c9c4e2', oval(x, y, n(2 + a * 2.5)))])),
];

// ---------------------------------------------------------------- wallpapers

const paper = (id, name, price, bg, c, base = '#fff6e8', slat = '#dfd2bf') => ({ id, name, price, bg, base, slat, ...c });
export const WALLPAPERS = [
  paper('rose', 'Peach stripes', 0, '#f9e3d3', stripes([40, '#f6dac7'], [40])),
  paper('mint', 'Mint stripes', 250, '#dcefe6', stripes([40, '#cde6db'], [40])),
  paper('lilac', 'Lilac dots', 350, '#e6ddee', cell(50, 76, () => [F('#d6cae5', oval(12, 19, 6), oval(37, 57, 6))])),
  paper('sky', 'Sky clouds', 500, '#d3e8ef', cell(350, WALL_H, () => [...put(70, 50, 1.3, 0, puff('#fffdf8')), ...put(250, 96, 1.5, 0, puff('#fffdf8')), ...put(180, 34, .8, 0, puff('#e9f4f7')), ...put(330, 38, .7, 0, puff('#e9f4f7')), ...put(135, 118, .8, 0, puff('#e9f4f7'))])),
  paper('honey', 'Honey hearts', 650, '#fbeac0', cell(70, 76, () => drop(70, 76, heart('#f5d896'), undefined, .9))),
  paper('hedge', 'Garden hedge', 800, '#b9d3a8', cell(52, 76, () => [F('#a4c496', 'M6,34A20,20 0 0 1 46,34Z', 'M-20,72A20,20 0 0 1 20,72Z', 'M32,72A20,20 0 0 1 72,72Z')])),
  paper('night', 'Starry night', 1200, '#7d7698', field(320, WALL_H, 18, 40, (x, y, a, b, i) => i % 3 ? put(x, y, .3 + a * .4, b * 40, star('#f3c65f')) : [F('#a59fbe', oval(x, y, 3))]), '#d6cae5', '#bdaed1'),
  // stripes and shapes
  paper('candycane', 'Candy stripes', 200, '#fffaf2', stripes([30, '#f3b1aa'], [30])),
  paper('pastel', 'Sherbet stripes', 300, '#fbf3e4', stripes([32, '#f8d3cb'], [32, '#fbe7b6'], [32, '#cfe7da'], [32, '#cde1ee'], [32, '#e0d4ec'])),
  paper('ribbon', 'Ribbons and hearts', 450, '#fdf3ec', cell(80, WALL_H / 3, () => [F('#f6d3cd', box(0, -1, 26, 53)), S('#fdf3ec', 2, 'M5,-2V54M21,-2V54'), ...put(53, 26, .62, 0, heart('#ec9d97'))])),
  paper('ginghamwall', 'Lemon gingham', 250, '#fffaea', plaid(38, [0, 19, '#f6cf6a66'])),
  paper('tartanwall', 'Highland tartan', 700, '#e3a59c', plaid(76, [0, 28, '#c97f7a77'], [36, 4, '#fdeecb'], [50, 14, '#8fa89a88'], [68, 3, '#fdeecb'])),
  paper('argyle', 'Argyle', 500, '#dfe9dc', cell(76, WALL_H, () => [F('#b5cfb6', poly(38, 0, 76, 76, 38, 152, 0, 76)), F('#f3dcae', poly(0, -38, 19, 0, 0, 38, -19, 0), poly(0, 114, 19, 152, 0, 190, -19, 152)), S('#fffaf0', 1.8, 'M0,0L76,152M76,0L0,152')])),
  paper('zigwall', 'Zigzags', 350, '#fdf1e0', cell(50, 38, () => [S('#f0b59b', 9, 'M-10,29L0,9L25,29L50,9L60,17')].map((s) => ({ ...s, d: line(-25, 29, 0, 9, 25, 29, 50, 9, 75, 29) })))),
  paper('scallop', 'Peach scallops', 450, '#fbdccb', scales(25.33, '#fbdccb', '#fde8dc', '#f1bfa7')),
  paper('triangles', 'Bunting triangles', 400, '#fbf5e8', cell(150, 76, () => ['#f1b0a5', '#f6d48b', '#a7d0c1', '#a9c7e0', '#cbb6de', '#f3c2a0'].map((c, i) => F(c, i < 3 ? poly(i * 50 + 6, 6, i * 50 + 44, 6, i * 50 + 25, 34) : poly((i - 3) * 50 - 19, 44, (i - 3) * 50 + 19, 44, (i - 3) * 50, 72))))),
  paper('bees', 'Busy bees', 750, '#fbe5a6', hexes(25.33, '#f2cd76', ['#fbe5a6'], (x, y, i) => i === 1 ? put(x, y, .95, -12, bee('#f0b04c', '#6a5147')) : i === 4 ? [F('#f6d584', ngon(x, y, 6, 21))] : [])),
  paper('trellis', 'Rose trellis', 850, '#eef4e4', cell(76, 76, () => [S('#c4d9b2', 5, 'M0,0L76,76M76,0L0,76'), ...put(0, 0, 1.1, 0, flower('#f2a9a5', '#fbe0a0')), ...put(38, 38, 1.1, 20, flower('#f8cbc4', '#fbe0a0')), F('#9fc08c', ...[[18, 24, 1], [58, 52, 1]].map(([x, y]) => oval(x, y, 7, 4)))])),
  paper('deco', 'Golden fans', 1300, '#7fa8a3', cell(76, 76, () => [[0, 0], [38, 38]].flatMap(([x, y]) => [...disc(x, y, 38, '#7fa8a3', '#f0d59a', 2.2, 27, 16), F('#f0d59a', oval(x, y, 6))])), '#eadfc6', '#cdbb96'),
  paper('retro', 'Seventies circles', 800, '#f7e3bd', cell(76, 76, () => [F('#e69a6b', box(3, 3, 70, 70, 30)), F('#f3c877', box(12, 12, 52, 52, 24)), F('#c97863', oval(38, 38, 15)), F('#f7e3bd', oval(38, 38, 7))])),
  paper('waves', 'Blue waves', 700, '#d8eaf1', cell(76, 38, () => [[0, 0], [38, 19]].flatMap(([x, y]) => disc(x, y, 38, '#d8eaf1', '#8db9cf', 2.4, 28, 18)))),
  // cats
  paper('paws', 'Paw prints', 300, '#fbeadf', cell(90, 76, () => drop(90, 76, paw('#efc2ab'), undefined, .85, 16))),
  paper('faces', 'Cat faces', 900, '#e3eff0', cell(200, WALL_H, () => [['#f0c08c', '#6a5147'], ['#fffaf2', '#6a5147'], ['#a9a3b0', '#4f4757'], ['#8f8296', '#fdf3e6']].flatMap(([a, b], i) => put([32, 82, 132, 182][i], i % 2 ? 114 : 38, 1.15, i % 2 ? 6 : -6, face(a, b)).concat(put([132, 182, 32, 82][i], i % 2 ? 114 : 38, 0, 0, []))).concat(put(82, 38, .5, 14, paw('#c3dcde')), put(182, 38, .5, -14, paw('#c3dcde')), put(32, 114, .5, 14, paw('#c3dcde')), put(132, 114, .5, -14, paw('#c3dcde'))))),
  paper('fishies', 'Little fish', 450, '#dcedf1', cell(110, 76, () => drop(110, 76, fish('#f3b49c', '#a96c58'), fish('#8fc1d0', '#527f8f'), .95, 8))),
  paper('bones', 'Fish bones', 400, '#e7e3ee', cell(100, 76, () => drop(100, 76, bone('#b9aeca'), undefined, .9, 18))),
  paper('yarns', 'Balls of yarn', 600, '#fbf0e0', cell(156, 76, () => [...put(24, 20, 1, 0, yarn('#f0a59c', '#d9827a')), ...put(76, 56, 1, 30, yarn('#9ccabd', '#74aa9b')), ...put(128, 20, 1, -20, yarn('#c4b0dc', '#a08abf'))])),
  // cafe
  paper('cups', 'Coffee time', 550, '#f6e6d2', cell(110, 76, () => drop(110, 76, cup('#c99a7b', '#f9ead8', '#d9bea2'), cup('#fffaf0', '#ee9f98', '#d9bea2'), .85, 5))),
  paper('beans', 'Coffee beans', 500, '#eedbc3', field(240, WALL_H, 24, 33, (x, y, a, b) => put(x, y, .85, a * 360, bean('#bf9476', '#eedbc3')))),
  paper('cupcakes', 'Cupcakes', 700, '#e4f1ea', cell(110, 76, () => drop(110, 76, cupcake('#f6b7b6', '#d9a679', '#e2766f'), cupcake('#fff6dd', '#b9a3d2', '#f0b04c'), .85, 4))),
  paper('berries', 'Strawberries', 600, '#fdeceb', cell(90, 76, () => drop(90, 76, berry('#ee8f8b', '#fff0d8', '#97bf85'), undefined, .85, 14))),
  paper('cherries', 'Cherries', 550, '#fdf7e8', cell(96, 76, () => drop(96, 76, cherry('#e17d79', '#94ba80'), undefined, .85, 10))),
  paper('lemons', 'Lemon grove', 650, '#e2f0f0', cell(110, 76, () => drop(110, 76, lemon('#f8d873', '#fdeeb5', '#94c08a'), undefined, .9, 16))),
  paper('peaches', 'Peaches', 600, '#fdf1da', cell(100, 76, () => drop(100, 76, peach('#f8b598', '#ea957c', '#a3c58c'), undefined, .9, 10))),
  paper('icecream', 'Ice cream parlour', 750, '#e9f1f7', cell(144, 76, () => [...put(22, 18, .9, -8, cone('#f6b4b8', '#fff6e8')), ...put(70, 56, .9, 8, cone('#bfe0cd', '#8a6a58')), ...put(118, 18, .9, -4, cone('#fbe9b8', '#e2857c'))])),
  paper('donuts', 'Donuts', 700, '#fff3dd', cell(150, 76, () => [['#f4aeb4', 24, 20], ['#a97f69', 74, 57], ['#b5d8cd', 124, 20]].flatMap(([c, x, y]) => put(x, y, .95, x, donut(c, '#fff3dd'))))),
  paper('melons', 'Watermelon', 600, '#e9f5e6', cell(100, 76, () => drop(100, 76, melon('#f0918d', '#93c391'), undefined, .9, 18))),
  // plants
  paper('shrooms', 'Mushrooms', 650, '#e8efdc', cell(110, 76, () => drop(110, 76, shroom('#e58a80', '#fff6e8'), shroom('#e3b27c', '#fff6e8'), .9, 6))),
  paper('tulips', 'Tulips', 550, '#fdf4e4', cell(132, 76, () => [...put(20, 20, .85, 0, tulip('#f0a29b', '#a3c795')), ...put(64, 56, .85, 0, tulip('#f7cf7c', '#a3c795')), ...put(108, 20, .85, 0, tulip('#c5addd', '#a3c795'))])),
  paper('daisies', 'Daisies', 450, '#cfe3ee', cell(90, 76, () => [[22, 19, 1.1], [67, 57, 1.1]].flatMap(([x, y, k]) => put(x, y, k, 0, F('#fffdf8', ...ring(8, 9, (a, b) => oval(a, b, 5))), F('#f5c869', oval(0, 0, 5.5)))))),
  paper('blossom', 'Cherry blossom', 1100, '#fdf0ee', cell(230, WALL_H, () => [S('#b99485', 5, 'M-10,112Q50,96 92,60T200,24M92,60Q120,70 146,66M40,99Q58,118 86,122'), S('#b99485', 3.4, 'M200,24Q214,18 222,6M120,46Q124,32 118,20'), ...[[92, 58, 1.3], [146, 66, 1.1], [200, 24, 1.3], [40, 98, 1.1], [86, 122, 1.2], [118, 20, 1], [160, 36, .9], [18, 106, .8]].flatMap(([x, y, k], i) => put(x, y, k, i * 31, flower(i % 2 ? '#f9cfd0' : '#f4b3b8', '#fbe3a8', 5, 7))), F('#f7c9cb', oval(170, 104, 5, 3), oval(206, 128, 5, 3), oval(130, 118, 5, 3), oval(30, 40, 5, 3), oval(60, 22, 4, 3))])),
  paper('eucalyptus', 'Eucalyptus', 600, '#f6f3e6', cell(100, WALL_H, () => [...put(25, 44, 1.2, 8, sprig('#a9c8b0', '#8bb096')), ...put(75, 118, 1.2, -8, sprig('#bcd6bf', '#8bb096'))])),
  paper('jungle', 'Jungle leaves', 950, '#dcebd5', cell(130, WALL_H, () => [...put(32, 40, 1.35, -24, monstera('#92bf97', '#78a980')), ...put(97, 112, 1.35, 26, monstera('#a9cfa5', '#86b48a')), ...put(98, 32, 1, 40, F('#bfdcb6', LEAF)), ...put(32, 116, 1, -40, F('#bfdcb6', LEAF))]), '#f6efdc', '#d8cbae'),
  paper('cacti', 'Cactus corner', 700, '#fbe8d6', cell(110, 76, () => drop(110, 76, cactus('#93bf9b', '#dcefd8', '#e0936f'), cactus('#a9cd9d', '#e9f5dc', '#8fb4c6'), .72))),
  paper('birchwood', 'Birch forest', 1200, '#dde9dd', cell(240, WALL_H, () => [F('#cfdfd0', box(28, 0, 16, 152), box(150, 0, 14, 152)), F('#fbf8f0', box(70, 0, 26, 152), box(188, 0, 30, 152), box(118, 0, 18, 152)), S('#8b8078', 3.4, 'M70,24h12M96,58h-10M70,96h9M96,128h-13M188,40h14M218,76h-11M188,112h10M218,18h-9M118,34h8M136,82h-7M118,120h9'), F('#f0c987', oval(56, 30, 6, 4), oval(106, 70, 6, 4), oval(172, 58, 6, 4), oval(12, 92, 6, 4), oval(230, 120, 6, 4), oval(150, 110, 6, 4))]), '#ece4d6', '#cfc3b0'),
  paper('pines', 'Pine woods', 1000, '#e5eef0', cell(190, WALL_H, () => [F('#d3e2e2', 'M0,152V96Q40,60 90,92T190,96V152Z'), ...put(40, 112, 1.5, 0, pine('#8db5a2', '#b9d3c5')), ...put(98, 124, 1.05, 0, pine('#a6c8b4', '#cfe2d7')), ...put(150, 108, 1.6, 0, pine('#7ba792', '#a9c9b9'))]), '#efe7da', '#d1c4b0'),
  paper('mountains', 'Misty mountains', 1100, '#fbe9dc', cell(300, WALL_H, () => [F('#f8d3a6', oval(210, 42, 20)), F('#d9cfe0', poly(-40, 152, 60, 34, 160, 152), poly(140, 152, 232, 58, 340, 152), poly(-160, 152, -68, 58, 40, 152), poly(260, 152, 360, 34, 460, 152)), F('#fffaf4', poly(60, 34, 80, 58, 68, 54, 60, 64, 50, 54, 40, 58), poly(232, 58, 249, 73, 238, 73, 232, 80, 224, 72, 217, 73)), F('#b9b6d3', 'M0,152V124Q50,92 110,118T220,112T300,124V152Z'), F('#9fb7b8', 'M0,152V142Q70,118 150,138T300,142V152Z')])),
  // sky
  paper('rainbows', 'Rainbows', 850, '#e6f1f7', cell(130, 76, () => [...put(32, 22, .95, 0, rainbow('#f2a59e', '#f8d488', '#a5d2bf', '#a9c5e4')), ...put(97, 58, .95, 0, rainbow('#f2a59e', '#f8d488', '#a5d2bf', '#a9c5e4')), F('#fffdf8', oval(97, 18, 3), oval(32, 58, 3), oval(76, 30, 2), oval(12, 68, 2))])),
  paper('moonlit', 'Moon and stars', 950, '#65719a', cell(150, 76, () => [...put(28, 22, .95, 0, moon('#f7dd9a')), ...put(103, 58, .95, 12, moon('#f7dd9a')), ...[[66, 16, .5], [126, 22, .65], [62, 58, .65], [24, 60, .4], [140, 62, .45], [94, 30, .35]].flatMap(([x, y, k]) => put(x, y, k, k * 40, star('#d9def0')))]), '#cdd3e6', '#aab3d1'),
  paper('planets', 'Outer space', 1500, '#58557f', cell(260, WALL_H, () => [...put(40, 40, 1.3, 0, planet('#f0a9a0', '#f7dfc0')), ...put(124, 106, 1.6, 0, planet('#9ccbc6', '#e6def2')), ...put(212, 44, 1.4, 10, planet('#f1cf82', '#f0b7a6')), F('#f6efff', ...[[90, 30], [160, 28], [20, 100], [70, 124], [180, 90], [236, 118], [82, 78], [150, 60], [250, 16]].map(([x, y], i) => oval(x, y, 1.8 + i % 3))), ...put(200, 122, .6, 10, star('#f6df9f')), ...put(110, 24, .5, 10, star('#f6df9f'))]), '#c9c3df', '#a8a1c6'),
  paper('snowflakes', 'Snowflakes', 600, '#d5e5f0', cell(100, 76, () => [...drop(100, 76, flake('#fffdfb'), undefined, .95, 10), F('#fffdfb', oval(75, 17, 2.6), oval(25, 59, 2.6), oval(50, 38, 2))])),
  // rooms
  paper('redbrick', 'Red bricks', 500, '#e2a48f', bricks(66, 25.33, '#f4ddcb', ['#e2a48f', '#d99681', '#e9b19c', '#dd9f8b'])),
  paper('whitebrick', 'White bricks', 450, '#fbf8f2', bricks(60, 25.33, '#e6ded2', ['#fbf8f2', '#f5f0e7', '#fdfbf7'])),
  paper('cabin', 'Log cabin', 850, '#ddb68e', cell(300, 38, () => [F('#e6c39c', box(0, 6, 300, 13)), F('#c99b70', box(0, 34, 300, 4)), S('#cfa479', 2.2, 'M20,24h70M150,12h60M220,27h50M110,20h20'), S('#c99b70', 2.2, oval(132, 20, 8, 5))]), '#f1dfc4', '#cfb48e'),
  paper('shoji', 'Paper screens', 900, '#fdf9ee', cell(150, WALL_H, () => [S('#d9bf9a', 3, 'M37,0V152M75,0V152M113,0V152M0,38H150M0,76H150M0,114H150'), S('#b08d6a', 8, 'M0,0V152M0,2H150M0,150H150')]), '#ead7b8', '#cbb089'),
  paper('library', 'Library', 1600, '#c79f7c', cell(224, WALL_H / 2, () => { let x = 6; const c = ['#e2958a', '#f2cf87', '#93bfb0', '#a3bedb', '#c0a9d6', '#f6e6cb', '#d9a27c'], out = []; for (const [i, [w, h]] of [[16, 48], [12, 40], [20, 52], [14, 44], [14, 50], [18, 38], [12, 52], [16, 46], [22, 42], [13, 52], [15, 40], [18, 48], [14, 44]].entries()) { out.push(F(c[(i * 3) % 7], box(x, 66 - h, w - 1.5, h, 2)), S('#ffffff88', 2.4, `M${x + 3},${66 - h + 10}h${w - 7}M${x + 3},${54}h${w - 7}`)); x += w; } return [F('#b58b69', box(0, 0, 224, 66)), ...out, F('#d9b48f', box(-1, 66, 226, 10))]; }), '#e3c6a4', '#c39f7a'),
  paper('skyline', 'City at dusk', 1400, '#f8d6c6', cell(320, WALL_H, () => [F('#fdeec9', oval(250, 44, 22)), F('#e3b9c1', box(0, 74, 50, 80), box(66, 50, 40, 104), box(120, 84, 60, 70), box(196, 60, 38, 94), box(250, 80, 56, 74), poly(66, 50, 86, 32, 106, 50)), F('#a893b8', box(26, 96, 54, 58), box(92, 76, 38, 78), box(146, 104, 60, 50), box(218, 90, 44, 64), box(276, 108, 44, 46), box(108, 62, 5, 16)), F('#fbe2a0', ...[[34, 104], [50, 104], [34, 120], [66, 120], [100, 86], [114, 100], [100, 114], [156, 114], [172, 128], [188, 114], [226, 100], [242, 114], [226, 128], [284, 118], [302, 118]].map(([x, y]) => box(x, y, 8, 9, 1)))]), '#eadcea', '#cbb7d0'),
  paper('undersea', 'Under the sea', 1500, '#bfe0e6', cell(280, WALL_H, () => [F('#afd6de', 'M0,152V120Q70,92 140,118T280,120V152Z'), S('#86b9a4', 7, 'M34,152Q22,130 36,112T32,74M52,152Q62,136 52,120M214,152Q202,128 216,108T212,82M232,152Q240,140 232,126'), S('#eb9f94', 7, 'M128,152V118M128,134Q112,132 112,114M128,128Q144,126 144,108'), ...put(92, 42, 1.05, 0, fish('#f6b48f', '#a96c58')), ...put(176, 62, 1.05, 180, fish('#f6d783', '#a98a4c')), ...put(252, 36, .85, 0, fish('#c4b0dc', '#7d6a99')), S('#fffdfb', 2.4, oval(60, 24, 5), oval(70, 40, 3), oval(150, 28, 6), oval(140, 80, 4), oval(250, 84, 5), oval(16, 46, 4))]), '#f3e3c2', '#d9c59b'),
];

const flat = (list) => Object.fromEntries(list.map((d) => [d.id, d]));
/** All styles by kind and id: STYLES.wall.mint */
export const STYLES = { wall: flat(WALLPAPERS), floor: flat(FLOORS) };

// ---------------------------------------------------------------- painting

const art = (d) => d.made ||= d.art();
// Shapes are painted shape by shape along a row, and rows from top to bottom, so overlapping cells always stack the same way.
// A picture as high as the wall is not repeated above itself.
const firstRow = (d) => d.h >= WALL_H && d.base ? 0 : -1;
/** Fills a rectangle with a style. The pattern starts at (0, y). Only cells between x0 and x1 and between y0 and y1 are painted. */
export function paintStyle(x, d, { x0, x1, y, y0, y1, h }) {
  const top = Math.max(y, y0), end = Math.min(y + h, y1); if (end <= top) return;
  x.save(); x.beginPath(); x.rect(x0, top, x1 - x0, end - top); x.clip(); x.fillStyle = d.bg; x.fillRect(x0, top, x1 - x0, end - top); x.lineCap = x.lineJoin = 'round';
  for (let j = Math.floor((top - y) / d.h) + firstRow(d); y + j * d.h < end + d.h * (firstRow(d) ? 1 : 0); j++) for (const s of art(d)) {
    s.path ||= new Path2D(s.d); if (s.f) x.fillStyle = s.f; if (s.s) { x.strokeStyle = s.s; x.lineWidth = s.w; }
    for (let i = Math.floor(x0 / d.w) - 1; i * d.w < x1 + d.w; i++) {
      x.save(); x.translate(i * d.w, y + j * d.h);
      if (s.t) { x.translate(s.t[0], s.t[1]); x.rotate(s.t[3] * Math.PI / 180); x.scale(s.t[2], s.t[2]); }
      if (s.f) x.fill(s.path); if (s.s) x.stroke(s.path);
      x.restore();
    }
  }
  x.restore();
}
/** A piece of the style, two and a half tiles wide, as an SVG picture. */
export function swatch(kind, d) {
  const W = 250, H = 210, h = kind === 'wall' ? WALL_H : H, cols = Math.ceil(W / d.w) + 2, rows = [];
  const row = art(d).map((s) => { const p = `<path d="${s.d}"${s.t ? ` transform="translate(${n(s.t[0])} ${n(s.t[1])}) rotate(${n(s.t[3])}) scale(${n(s.t[2] * 100) / 100})"` : ''}/>`;
    return `<g fill="${s.f || 'none'}"${s.s ? ` stroke="${s.s}" stroke-width="${s.w}"` : ''}>${range(cols, (i) => `<g transform="translate(${n((i - 1) * d.w)})">${p}</g>`).join('')}</g>`; }).join('');
  for (let j = firstRow(d); j * d.h < h + (firstRow(d) ? d.h : 0); j++) rows.push(`<use href="#r" y="${n(j * d.h)}"/>`);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" stroke-linecap="round" stroke-linejoin="round"><defs><g id="r">${row}</g></defs><rect width="${W}" height="${H}" fill="${d.bg}"/>${rows.join('')}`
    + (kind === 'wall' ? `<rect y="${h}" width="${W}" height="58" fill="${d.base}"/><path d="${range(5, (i) => `M${25 + i * 50},${h + 10}v42`).join('')}" stroke="${d.slat}" stroke-width="2.4"/><path d="M0,${h}H${W}" stroke="#6a5147" stroke-width="4"/>` : '') + '</svg>';
}
