// Furniture in the Soft doodle style.
// Units: one floor tile is 100 x 100, (0,0) is the bottom left of the footprint and up is negative.
import { INK, C, s, S, path, line, ell, rect, g, limb, shadow, heart, paw, star, clip, mix, svg } from './art-base.js';
import { catPortrait } from './art-cats.js';

const T = s(3); // thin line for small details
const deep = (c) => mix(c, INK, .18);

// ---------------------------------------------------------------- parts

const books = (x, y, seed, n = 7) => {
  const cols = [C.red, C.blue, C.yellow, C.teal, C.cream, '#b9c98a'];
  let o = '', at = x;
  for (let i = 0; i < n; i++) { const w = 12 + ((i * 7 + seed * 5) % 3) * 3, h = 27 + ((i * 5 + seed * 3) % 4) * 4; if ((i + seed) % 6 === 4) { at += 14; continue; } o += rect(at, y - h, w, h, 1.5, cols[(i * 2 + seed) % 6], T); at += w + 1; }
  return o;
};
const cup = (x, y) => ell(x, y, 19, 6, C.paper, T) + path(`M${x - 13},${y - 21} H${x + 13} L${x + 9},${y - 2} Q${x},${y + 1} ${x - 9},${y - 2}Z`, C.paper, T) + line(`M${x + 12},${y - 17} q11,1 1,11`, 3) + ell(x, y - 21, 13, 4, C.coffee, T);
const cake = (x, y, c = C.pink) => ell(x, y, 24, 7, C.paper, T) + path(`M${x - 17},${y - 2} Q${x - 17},${y - 26} ${x},${y - 26} Q${x + 17},${y - 26} ${x + 17},${y - 2}Z`, c, T) + ell(x, y - 29, 5, 5, C.red, T);
const bun = (x, y, c) => path(`M${x - 13},${y} Q${x - 13},${y - 18} ${x},${y - 18} Q${x + 13},${y - 18} ${x + 13},${y}Z`, c, T) + ell(x, y - 20, 3.4, 3.4, C.red, '');
const cushionX = (x, y, r, c, t = '') => g(x, y, rect(-r, -r, r * 2, r * 2, r * .4, c, s(3.4)) + line(`M${-r * .4},${-r * .4} L${r * .4},${r * .4} M${r * .4},${-r * .4} L${-r * .4},${r * .4}`, 3), t);
const stool = (seat) => shadow(50, 38) + limb('M31,-46 L24,-9', C.wood, 6, 3.6) + limb('M69,-46 L76,-9', C.wood, 6, 3.6) + limb('M50,-44 V-6', C.wood, 6, 3.6) + path('M10,-55 A40,15 0 0 0 90,-55 V-48 A40,15 0 0 1 10,-48Z', deep(seat)) + ell(50, -56, 40, 15, seat);
const cushion = (a, b) => shadow(50, 46) + ell(50, -24, 45, 21, a) + ell(50, -30, 32, 12, b, T);
const leafs = (k = 1) => [[-48, 0], [48, 0], [-25, 1], [25, 1], [0, 0]].map(([r, d]) => `<g transform="translate(50 -66) rotate(${r}) scale(${k})">${path('M0,8 C-24,-22 -19,-66 0,-90 C19,-66 24,-22 0,8Z', d ? C.leaf2 : C.leaf)}${line('M0,0 V-58', 2.6)}</g>`).join('');
const plant = (pot, k = 1) => shadow(50, 36) + leafs(k) + path('M20,-62 H80 L73,-7 H27Z', pot) + rect(15, -74, 70, 17, 5, pot);
const table = (w, top, extra) => { const m = w * 50, r = m - 5; return shadow(m, m * .6) + rect(m - 8, -72, 16, 60, 3, C.wood) + ell(m, -13, 34, 9, C.wood) + path(`M${m - r},-78 A${r},27 0 0 0 ${m + r},-78 V-69 A${r},27 0 0 1 ${m - r},-69Z`, deep(top)) + ell(m, -78, r, 27, top) + extra; };
const bowl = (c, food) => shadow(50, 40) + path('M14,-34 L24,-8 Q50,-3 76,-8 L86,-34Z', c) + ell(50, -34, 36, 11, C.cream) + food;
const post = (x, y, h, w = 24) => rect(x - w / 2, y - h, w, h, 3, C.rope) + line(Array.from({ length: Math.floor((h - 8) / 14) }, (_, i) => `M${x - w / 2 + 3},${y - 9 - i * 14} l${w - 6},-4`).join(' '), 2.4, mix(C.rope, INK, .38));
const pad = (x, y, w, c) => rect(x, y - 24, w, 24, 12, c);
const ball = (x, y, y0, c) => line(`M${x},${y0} V${y}`, 3.4) + ell(x, y + 11, 11, 11, c);
const fish = (x, y, k, c) => g(x, y, path('M-22,0 Q-4,-18 14,0 L28,-12 Q24,0 28,12 L14,0 Q-4,18 -22,0Z', c, s(3.6)) + ell(-10, -2, 2.6, 2.6, INK, ''), `scale(${k})`);
const wood = (x, y, w, h, r = 6, c = C.wood) => rect(x, y, w, h, r, c);
const blossom = (x, y, c, r = 8) => [0, 72, 144, 216, 288].map((a) => `<circle cx="${x}" cy="${y - r * 1.2}" r="${r}" transform="rotate(${a} ${x} ${y})" fill="${c}" ${T}/>`).join('') + ell(x, y, r * .7, r * .7, C.yellow2, '');

// ---------------------------------------------------------------- floor pieces: [w, h, pixel height, draw]

const F = {
  counter: [4, 2, 262, () => shadow(200, 194) + rect(12, -124, 376, 118, 8, C.teal2) + [0, 1, 2, 3].map((i) => rect(28 + i * 88, -98, 80, 78, 7, C.teal3, T) + heart(68 + i * 88, -56, .72, C.cream)).join('') + rect(2, -146, 396, 26, 9, C.cream)
    // coffee machine
    + rect(26, -232, 100, 88, 10, C.coral) + rect(38, -192, 76, 46, 5, '#8d6a66', T) + rect(32, -244, 88, 16, 6, C.steel, T) + ell(46, -210, 5, 5, C.yellow, '') + ell(61, -210, 5, 5, C.cream, '') + line('M78,-210 h28', 3) + path('M66,-192 h20 v9 h-20Z', C.steel, T) + path('M64,-170 H88 L85,-150 Q76,-147 67,-150Z', C.paper, T) + [44, 66, 88].map((x) => path(`M${x},-244 v-14 h17 v14Z`, C.paper, T)).join('')
    // cakes under glass
    + rect(262, -222, 118, 78, 10, '#e3f2f2') + line('M264,-184 H378', 3) + [[286, -185, C.red], [321, -185, C.yellow], [356, -185, '#bfe6da'], [286, -147, C.cream], [321, -147, C.coral], [356, -147, C.coffee]].map((a) => bun(...a)).join('') + path('M272,-214 h20 l-17,29Z', '#ffffff', 'opacity=".55"')],
  sofa: [2, 1, 150, () => shadow(100, 100) + rect(16, -136, 168, 90, 24, C.blue2) + line('M100,-134 V-74', 3) + rect(18, -68, 164, 50, 10, C.blue3) + line('M100,-66 V-20', 3) + line('M26,-14 v7 M174,-14 v7', 7) + rect(-4, -94, 38, 84, 17, C.blue2) + rect(166, -94, 38, 84, 17, C.blue2) + cushionX(142, -78, 20, C.yellow, 'rotate(12)')],
  armchair: [1, 1, 136, () => shadow(50, 48) + rect(12, -124, 76, 86, 24, C.coral) + rect(16, -58, 68, 40, 8, C.pink) + line('M20,-12 v6 M80,-12 v6', 7) + rect(-3, -76, 27, 66, 13, C.coral) + rect(76, -76, 27, 66, 13, C.coral) + heart(50, -88, .7, C.cream)],
  stoolTeal: [1, 1, 84, () => stool(C.teal)],
  stoolPurple: [1, 1, 84, () => stool(C.lilac)],
  stoolYellow: [1, 1, 84, () => stool(C.yellow)],
  bench: [2, 1, 128, () => shadow(100, 92) + wood(20, -114, 11, 106, 4, C.wood2) + wood(169, -114, 11, 106, 4, C.wood2) + wood(12, -116, 176, 21, 7) + wood(12, -87, 176, 19, 7) + wood(6, -56, 188, 20, 8) + wood(24, -36, 11, 30, 3, C.wood2) + wood(165, -36, 11, 30, 3, C.wood2) + heart(100, -104, .42, C.cream)],
  beanbag: [1, 1, 104, () => shadow(50, 46) + path('M50,-80 Q72,-80 86,-46 Q108,-8 72,-8 H28 Q-8,-8 14,-46 Q28,-80 50,-80Z', '#b9c98a') + line('M50,-78 Q42,-54 22,-38 M50,-78 Q58,-54 78,-38', 3) + path('M42,-79 Q50,-92 58,-79Z', '#b9c98a', T)],
  cushionPurple: [1, 1, 60, () => cushion(C.lilac, C.lilac2)],
  cushionPink: [1, 1, 60, () => cushion(C.pink, C.pink2)],
  kotatsu: [2, 1, 118, () => shadow(100, 100) + path('M22,-68 L-2,-14 Q-2,-6 8,-6 H192 Q202,-6 202,-14 L178,-68Z', C.coral) + clip('M22,-68 L-2,-14 Q-2,-6 8,-6 H192 Q202,-6 202,-14 L178,-68Z', line('M44,-66 L30,-6 M82,-66 L76,-6 M118,-66 L124,-6 M156,-66 L170,-6', 6, C.pink2) + line('M0,-32 H200', 6, C.pink2)) + path('M22,-68 L-2,-14 Q-2,-6 8,-6 H192 Q202,-6 202,-14 L178,-68Z', 'none') + wood(12, -84, 176, 19, 8) + ell(74, -85, 24, 6, C.paper, T) + [[-10, 0], [10, 0], [0, -12]].map(([x, y]) => ell(74 + x, -94 + y, 9, 8.5, '#eba65c', T)).join('') + cup(130, -84)],
  tableTeal: [2, 1, 136, () => table(2, C.teal3, cup(66, -76) + cake(130, -74))],
  tablePink: [2, 1, 136, () => table(2, C.pink2, cake(72, -76, C.yellow2) + cup(132, -74))],
  tableSmall: [1, 1, 126, () => table(1, C.paper, cup(50, -74))],
  tableHeart: [2, 1, 130, () => { const d = 'M100,-46 Q6,-62 14,-86 Q26,-114 78,-106 Q96,-103 100,-94 Q104,-103 122,-106 Q174,-114 186,-86 Q194,-62 100,-46Z'; return shadow(100, 66) + rect(92, -56, 16, 44, 3, C.wood) + ell(100, -13, 34, 9, C.wood) + g(0, 9, path(d, deep(C.coral))) + path(d, C.coral) + cup(64, -76) + cake(134, -76, C.lilac2); }],
  rugCat: [4, 2, 226, () => path('M14,-96 Q4,-190 50,-206 Q86,-200 116,-172 Q200,-182 286,-172 Q316,-200 350,-206 Q396,-190 386,-96 Q376,-6 200,-6 Q24,-6 14,-96Z', C.pink) + path('M36,-94 Q28,-172 54,-186 Q80,-176 104,-150 Q200,-160 296,-150 Q320,-176 346,-186 Q372,-172 364,-94 Q352,-26 200,-26 Q48,-26 36,-94Z', C.pink2, T)],
  rugRound: [3, 2, 200, () => ell(150, -98, 144, 90, C.lilac) + ell(150, -98, 122, 73, C.lilac2, T) + paw(150, -98, 2.4, C.lilac)],
  rugFish: [3, 1, 100, () => path('M10,-50 Q70,-104 160,-88 Q210,-78 232,-54 L286,-90 Q278,-50 286,-10 L232,-46 Q200,-14 140,-10 Q60,-8 10,-50Z', C.blue2) + line('M96,-78 Q116,-50 96,-22 M140,-74 Q156,-50 140,-24 M182,-66 Q194,-50 182,-34', 5, C.blue3) + ell(52, -56, 5, 5, INK, '')],
  tower: [2, 1, 292, () => shadow(100, 94) + post(58, -26, 192, 26) + post(144, -26, 86, 24) + wood(8, -30, 184, 24, 10) + pad(2, -214, 112, C.lilac) + pad(92, -118, 104, C.teal) + ball(178, -96, -118, C.red)],
  towerGrand: [2, 1, 366, () => shadow(100, 96) + post(52, -26, 276, 26) + post(150, -26, 164, 26) + rect(84, -108, 104, 80, 14, C.pink) + ell(136, -64, 25, 28, C.dark, T) + wood(2, -30, 196, 24, 10) + pad(0, -298, 108, C.coral) + pad(96, -188, 104, C.yellow) + pad(2, -176, 78, C.teal) + ball(18, -154, -176, C.lilac)],
  scratcher: [1, 1, 162, () => shadow(50, 40) + post(50, -24, 104, 26) + wood(10, -28, 80, 22, 10) + ell(50, -138, 14, 14, C.red)],
  catHouse: [2, 1, 176, () => shadow(100, 94) + rect(20, -106, 160, 98, 6, C.cream) + path('M6,-98 L44,-160 H156 L194,-98 Q194,-92 186,-92 H14 Q6,-92 6,-98Z', C.coral) + line('M30,-112 H170 M42,-130 H158', 2.8, deep(C.coral)) + path('M68,-8 V-44 Q68,-76 100,-76 Q132,-76 132,-44 V-8Z', C.dark, T) + heart(156, -60, .6, C.red)],
  hammock: [2, 1, 136, () => shadow(100, 92) + limb('M20,-112 L28,-9', C.wood, 8) + limb('M180,-112 L172,-9', C.wood, 8) + path('M20,-106 Q100,-14 180,-106 Q176,-94 170,-76 Q100,-6 30,-76Z', C.teal) + line('M44,-76 Q100,-32 156,-76', 4, C.teal3)],
  tunnel: [2, 1, 96, () => { const d = 'M40,-84 H160 Q194,-84 194,-45 Q194,-6 160,-6 H40Z'; return shadow(100, 98) + path(d, C.yellow) + clip(d, line('M84,-88 Q106,-45 84,-2 M126,-88 Q148,-45 126,-2', 11, C.yellow2)) + path(d, 'none') + ell(40, -45, 34, 39, C.yellow2) + ell(40, -43, 21, 26, C.dark, T); }],
  yarn: [1, 1, 100, () => { const y = (x, yy, r, c) => ell(x, yy, r, r, c) + line(`M${x - r * .6},${yy - r * .4} Q${x},${yy - r * .1} ${x + r * .5},${yy - r * .6} M${x - r * .7},${yy + r * .2} Q${x},${yy + r * .5} ${x + r * .7},${yy}`, 2.4); return shadow(50, 44) + y(32, -56, 21, C.red) + y(67, -58, 23, C.blue) + path('M8,-48 L18,-8 H82 L92,-48Z', C.wood) + line('M15,-34 H85 M18,-21 H82', 2.8, C.wood2); }],
  bowlFood: [1, 1, 62, () => bowl(C.blue, ell(50, -35, 25, 7, '#dfa46c', T) + fish(50, -44, .7, C.coral))],
  bowlMilk: [1, 1, 58, () => bowl(C.coral, ell(50, -34, 27, 7, C.paper, T))],
  fountain: [1, 1, 114, () => shadow(50, 42) + path('M10,-38 L18,-8 Q50,-3 82,-8 L90,-38Z', C.steel) + ell(50, -38, 40, 12, C.water) + rect(42, -84, 16, 44, 7, C.steel) + line('M50,-90 Q28,-104 25,-50 M50,-90 Q72,-104 75,-50', 9) + line('M50,-90 Q28,-104 25,-50 M50,-90 Q72,-104 75,-50', 3.6, C.water)],
  fishTank: [2, 1, 172, () => shadow(100, 94) + wood(16, -60, 168, 53, 6) + line('M100,-56 V-10', 3) + ell(90, -34, 3, 3, INK, '') + ell(110, -34, 3, 3, INK, '') + rect(10, -158, 180, 100, 10, '#e3f2f2') + path('M13,-134 Q56,-142 100,-134 T187,-134 V-68 Q187,-61 180,-61 H20 Q13,-61 13,-68Z', C.water, '') + path('M13,-72 Q60,-82 110,-72 T187,-74 V-68 Q187,-61 180,-61 H20 Q13,-61 13,-68Z', C.rope, '') + line('M164,-70 Q156,-88 166,-104 M150,-70 Q146,-80 152,-88', 5, C.leaf2) + fish(66, -106, 1, '#eba65c') + fish(128, -90, .8, C.coral) + ell(38, -120, 3.4, 3.4, C.paper, '') + ell(46, -132, 2.4, 2.4, C.paper, '') + rect(10, -158, 180, 100, 10, 'none') + rect(6, -166, 188, 14, 6, C.lilac)],
  plantPurple: [1, 1, 166, () => plant(C.lilac)],
  plantPink: [1, 1, 166, () => plant(C.pot, .94)],
  cactus: [1, 1, 150, () => shadow(50, 32) + limb('M66,-78 Q87,-76 86,-98', C.leaf, 12) + limb('M34,-68 Q13,-66 14,-90', C.leaf, 12) + path('M32,-54 V-104 Q32,-128 50,-128 Q68,-128 68,-104 V-54Z', C.leaf) + line('M50,-112 v9 M42,-86 v9 M58,-84 v9', 3) + blossom(50, -130, C.pink, 6) + path('M22,-56 L30,-8 H70 L78,-56Z', C.yellow) + rect(18, -64, 64, 14, 5, C.yellow)],
  lamp: [1, 1, 222, () => shadow(50, 32) + rect(46, -136, 8, 124, 2, C.steel) + ell(50, -12, 30, 8, C.steel) + path('M26,-206 H74 L96,-134 Q50,-124 4,-134Z', '#f5cf74')],
  bookshelf: [2, 1, 252, () => shadow(100, 96) + wood(10, -244, 180, 237, 7) + [0, 1, 2].map((i) => rect(24, -230 + i * 74, 152, 62, 4, C.wood2, T)).join('') + books(31, -168, 2, 8) + books(31, -94, 5, 5) + g(136, -94, path('M-14,0 L-18,-30 H18 L14,0Z', C.paper, T) + ell(-6, -40, 8, 12, C.leaf, T) + ell(8, -42, 8, 13, C.leaf2, T)) + books(31, -20, 3, 4) + rect(116, -52, 42, 31, 4, C.red, T) + line('M137,-52 v31 M116,-40 h42', 2.8)],
  piano: [2, 1, 176, () => shadow(100, 96) + rect(12, -166, 176, 158, 8, C.coral) + rect(26, -152, 148, 48, 5, C.pink, T) + path('M76,-108 V-142 L100,-136 L124,-142 V-108 L100,-102Z', C.paper, T) + line('M100,-136 V-104', 2.8) + rect(4, -90, 192, 28, 5, C.paper) + line([28, 52, 76, 100, 124, 148, 172].map((x) => `M${x},-88 v24`).join(' '), 2.6) + line([40, 64, 112, 136, 160].map((x) => `M${x},-86 v10`).join(' '), 8) + rect(20, -60, 11, 52, 3, C.coral) + rect(169, -60, 11, 52, 3, C.coral) + line('M90,-14 q10,8 20,0', 4)],
  radio: [1, 1, 132, () => shadow(50, 42) + wood(14, -50, 72, 42, 5) + ell(50, -28, 4, 4, INK, '') + rect(8, -110, 84, 60, 10, C.teal) + ell(34, -79, 17, 17, C.cream, T) + ell(34, -79, 6, 6, INK, '') + rect(60, -96, 22, 12, 3, C.yellow2, T) + ell(71, -67, 6, 6, C.red, T) + line('M76,-110 L88,-126', 3.6)],
  flowers: [1, 1, 134, () => shadow(50, 28) + line('M50,-50 V-100 M50,-54 L26,-86 M50,-54 L76,-84', 4.6, C.leaf2) + blossom(50, -106, C.pink, 9) + blossom(24, -88, C.paper, 8) + blossom(78, -86, C.lilac, 8) + path('M32,-58 Q20,-8 38,-8 H62 Q80,-8 68,-58Z', C.blue2) + line('M29,-34 H71', 3)],
  xmasTree: [1, 1, 224, () => shadow(50, 38) + wood(41, -34, 18, 27, 3, C.wood2) + path('M50,-196 L80,-140 H69 L90,-88 H77 L97,-32 Q50,-22 3,-32 L23,-88 H10 L31,-140 H20Z', C.leaf) + line('M34,-138 Q54,-128 70,-138 M22,-86 Q52,-72 78,-86', 3.4, C.yellow2) + [[42, -150, C.red], [60, -112, C.yellow], [34, -104, C.blue], [68, -60, C.red], [32, -50, C.yellow], [50, -72, C.lilac]].map(([x, y, c]) => ell(x, y, 6.5, 6.5, c, T)).join('') + star(50, -198, 16, C.yellow, s(3.6))],
  jukebox: [1, 1, 190, () => shadow(50, 44) + path('M8,-7 V-126 Q8,-180 50,-180 Q92,-180 92,-126 V-7Z', C.lilac) + path('M22,-100 V-126 Q22,-164 50,-164 Q78,-164 78,-126 V-100Z', C.yellow2, T) + ell(50, -122, 17, 17, C.dark, T) + ell(50, -122, 6, 6, C.red, '') + rect(22, -88, 56, 14, 5, C.cream, T) + rect(24, -62, 52, 42, 6, C.coral, T) + line('M34,-56 v30 M45,-56 v30 M55,-56 v30 M66,-56 v30', 2.8)],
  goldenPaw: [1, 1, 160, () => shadow(50, 38) + rect(16, -46, 68, 39, 5, C.cream) + heart(50, -25, .62, C.red) + paw(50, -92, 2.5, C.yellow, s(1.7))],
};

// ---------------------------------------------------------------- wall pieces: (0,0) is the bottom left of a slot

const flag = (x, y, c, w = 30) => path(`M${x},${y} h${w} l${-w / 2},${w * .95}Z`, c, T);
const W = {
  window: [2, 1, 150, () => rect(22, -130, 156, 118, 7, C.paper) + rect(34, -118, 132, 94, 4, C.sky, T) + clip('M34,-118 H166 V-24 H34Z', ell(72, -38, 30, 11, '#fff', '') + ell(94, -46, 20, 12, '#fff', '') + ell(136, -84, 20, 7, '#fff', '')) + line('M100,-118 V-24 M34,-74 H166', 4) + rect(12, -16, 176, 13, 5, C.paper) + [0, 1, 2, 3, 4, 5].map((i) => path(`M${14 + i * 29 + (i < 3 ? 4 : 0)},-146 H${43 + i * 29 + (i < 2 ? 4 : i === 2 ? 0 : -2)} L${43 + i * 29},-118 q-14.5,15 -29,0Z`, i % 2 ? C.paper : C.coral, T)).join('')],
  menuBoard: [2, 1, 130, () => rect(16, -122, 168, 112, 8, C.wood) + rect(28, -110, 144, 88, 4, C.board, T) + line('M56,-46 q-9,-16 -7,-30 h32 q2,14 -7,30Z M82,-72 q12,2 0,16 M58,-86 q-4,-5 0,-10 M70,-86 q-4,-5 0,-10 M104,-88 H156 M104,-68 H142 M104,-48 H152', 3.2, C.cream) + line('M104,-34 h28', 3.2, C.yellow)],
  picture: [1, 1, 118, () => rect(10, -110, 80, 92, 5, C.wood) + rect(20, -100, 60, 72, 3, C.blue3, T) + g(50, -36, catPortrait({ base: '#f1b877', mark: '#c98548', pattern: 'tabby' }, 'content').replace(/^<svg[^>]*>|<\/svg>$/g, ''), 'scale(.34)') + rect(20, -100, 60, 72, 3, 'none', T)],
  clock: [1, 1, 124, () => path('M20,-90 L22,-114 Q24,-118 28,-114 L44,-100Z M80,-90 L78,-114 Q76,-118 72,-114 L56,-100Z', C.lilac) + ell(50, -62, 41, 41, C.lilac) + ell(50, -62, 29, 29, C.paper, T) + line('M50,-62 V-79 M50,-62 L61,-55', 4) + ell(50, -62, 3, 3, C.red, '')],
  wallShelf: [2, 1, 112, () => line('M34,-18 v10 M166,-18 v10', 5) + wood(12, -34, 176, 15, 4) + g(8, -34, plant(C.pot, .9).replace(/^<ellipse[^>]*>/, ''), 'scale(.46)') + cup(82, -39) + books(112, -35, 1, 4)],
  bunting: [3, 1, 96, () => line('M2,-88 Q150,-46 298,-88', 3.4) + [0, 1, 2, 3, 4, 5, 6].map((i) => { const x = 12 + i * 41, q = (x + 14) / 300; return flag(x, -88 + 84 * q * (1 - q), [C.red, C.yellow, C.teal, C.blue][i % 4]); }).join('')],
  neonHeart: [1, 1, 112, () => ell(50, -58, 46, 44, C.pink, 'opacity=".45"') + heart(50, -58, 1.9, 'none', `stroke="${INK}" stroke-width="7.6"`) + heart(50, -58, 1.9, 'none', `stroke="${C.red}" stroke-width="4"`)],
  lanterns: [2, 1, 120, () => line('M2,-114 Q100,-92 198,-114', 3.4) + [36, 100, 164].map((x, i) => { const y = i === 1 ? 7 : 0; return ell(x, -66 + y, 25, 27, [C.coral, C.yellow, C.coral][i]) + line(`M${x - 12},${-88 + y} q-9,22 0,45 M${x + 12},${-88 + y} q9,22 0,45`, 2.6) + rect(x - 11, -100 + y, 22, 9, 3, C.wood2, T) + rect(x - 9, -42 + y, 18, 7, 3, C.wood2, T) + paw(x, -64 + y, .62, C.cream); }).join('')],
};

const boxOf = ([w, , H]) => [-26, -H - 10, w * 100 + 52, H + 24];
export const FURN_ART = { ...F, ...W };
export const furniture = (id) => svg(boxOf(FURN_ART[id]), FURN_ART[id][3]());
export const furnBox = (id) => boxOf(FURN_ART[id]);
