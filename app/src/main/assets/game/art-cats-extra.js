// More fur patterns, hats and collars for cats. art-cats.js uses these when it does not know the name itself.
import { INK, C, s, path, line, ell, rect, g, heart, star, paw, mix } from './art-base.js';

const w = s(5), t = s(3.5), GOLD = '#eec05f', GREEN = '#8dbb84', ORANGE = '#eba65c', NAVY = '#5f6b95';
const many = (list, fn) => list.map((a, i) => fn(...a, i)).join('');
const round = (n, r, fn) => Array.from({ length: n }, (_, i) => { const a = i / n * Math.PI * 2 - Math.PI / 2; return fn(+(r * Math.cos(a)).toFixed(1), +(r * Math.sin(a)).toFixed(1), i * 360 / n, i); }).join('');
const pair = (fn) => [-1, 1].map((d) => `<g transform="scale(${d} 1)">${fn(d)}</g>`).join('');

/** Fur on the head. It is stretched to fit the round body. The eyes are at (67, -92) and (-67, -92), so nothing is drawn there. */
const SPOTS = [[-84, -164, 1], [-22, -184, .8], [42, -168, 1], [104, -142, .8], [-122, -112, .7], [8, -140, .7], [124, -44, .8], [-118, -34, .9]];
export const FUR = {
  badger: (m) => path('M-16,-215 H16 L10,-60 Q0,-52 -10,-60Z M-104,-200 Q-84,-215 -66,-212 L-94,-124 L-120,-128Z M104,-200 Q84,-215 66,-212 L94,-124 L120,-128Z', m, ''),
  leopard: (m, n) => many(SPOTS, (x, y, k) => g(x, y, ell(0, 0, 9, 8, n || mix(m, C.paper, .45), '') + line('M-14,4 Q-18,-12 -4,-15 M6,-14 Q18,-10 15,4 M8,13 Q-2,17 -9,11', 7, m), `scale(${k})`)),
  bolt: (m) => path('M12,-206 L-30,-150 H-4 L-16,-112 L32,-166 H4 L28,-206Z', m, ''),
  clouds: (m) => many([[-78, -160, 1], [46, -174, 1.15], [112, -44, .8], [-116, -36, .8]], (x, y, k) => g(x, y, ell(0, 0, 32, 13, m, '') + ell(-8, -10, 15, 13, m, '') + ell(12, -8, 12, 10, m, ''), `scale(${k})`)),
  drip: (m) => path('M-150,-260 H150 V-128 Q138,-112 126,-132 Q112,-158 98,-138 V-126 Q84,-112 72,-134 Q56,-164 40,-140 V-112 Q22,-92 8,-116 Q0,-150 -22,-138 Q-34,-112 -50,-134 Q-66,-160 -82,-138 V-122 Q-96,-106 -110,-128 Q-126,-150 -150,-120Z', m, ''),
  checker: (m) => many([[-3, 0], [-1, 0], [1, 0], [-2, 1], [0, 1], [2, 1], [-3, 2], [-1, 2], [1, 2], [3, 1], [3, -1], [-4, 1]], (a, b) => rect(a * 32 - 16, -214 + b * 28, 32, 28, 0, m, '')),
  rainbow: () => many([[74, '#ee9d92'], [58, '#f3cf74'], [42, '#94cbb0'], [26, '#a3bfe4']], (r, c) => path(`M${-r},-140 A${r},${r} 0 0 1 ${r},-140 H${r - 16} A${r - 16},${r - 16} 0 0 0 ${16 - r},-140Z`, c, '')),
  flame: (m, n) => path('M0,-118 C-44,-126 -40,-168 -14,-186 C-14,-172 -4,-168 2,-206 C36,-184 46,-130 0,-118Z', m, '') + path('M0,-124 C-20,-130 -16,-150 0,-164 C18,-148 20,-130 0,-124Z', n || C.yellow2, '') + many([[-128, -52], [128, -52]], (x, y) => path(`M${x},${y} l${x < 0 ? 40 : -40},8 l${x < 0 ? -40 : 40},10Z`, m, '')),
  flake: (m) => many([[0, -160, 1.3], [-92, -152, .7], [94, -146, .7], [120, -40, .6], [-118, -38, .6]], (x, y, k) => g(x, y, round(6, 24, (a, b) => line(`M0,0 L${a},${b}`, 5.5, m) + ell(a, b, 4.6, 4.6, m, '')), `scale(${k})`)),
  leaves: (m, n) => many([[-78, -160, -40, 1], [22, -172, 20, 1.2], [104, -140, 60, .9], [-118, -40, -70, .9], [120, -36, 50, .8]], (x, y, a, k, i) => g(x, y, path('M0,20 C-20,6 -16,-16 0,-26 C16,-16 20,6 0,20Z', i % 2 ? n || m : m, '') + line('M0,18 V-10', 3, mix(m, C.paper, .5)), `rotate(${a}) scale(${k})`)),
  sprinkles: () => many([[-96, -150, 30], [-54, -176, -40], [-10, -154, 70], [30, -186, 10], [66, -160, -30], [106, -132, 50], [-124, -56, 20], [122, -50, -20], [-20, -188, 40], [-96, -30, 60], [92, -28, 10]], (x, y, a, i) => `<rect x="-11" y="-4" width="22" height="8" rx="4" transform="translate(${x} ${y}) rotate(${a})" fill="${['#e8857a', '#f0bf55', '#79bda9', '#8facd8', '#b397d1'][i % 5]}"/>`),
  waves: (m, n) => path('M-150,-52 q18,-18 37,0 t37,0 t38,0 t38,0 t38,0 t38,0 t38,0 t38,0 V20 H-160Z', m, '') + line('M-150,-26 q18,-16 37,0 t37,0 M76,-26 q18,-16 37,0 t37,0', 6, n || mix(m, C.paper, .5)),
  cheeks: (m) => ell(-134, -52, 54, 48, m, '') + ell(134, -52, 54, 48, m, ''),
  tips: () => '',
  splash: (m, n) => many([[-88, -158, 1, 0], [48, -176, 1.2, 1], [122, -60, .8, 0], [-118, -34, .8, 1]], (x, y, k, q) => g(x, y, ell(0, 0, 22, 18, q ? n || C.yellow : m, '') + many([[-28, -10, 7], [22, -20, 6], [28, 8, 8], [-14, 24, 6], [6, 28, 4]], (a, b, r) => ell(a, b, r, r, q ? n || C.yellow : m, '')), `scale(${k})`)),
  diamonds: (m, n) => many([[-88, -156, 1, 0], [-44, -172, 1, 1], [0, -156, 1.2, 0], [44, -172, 1, 1], [88, -156, 1, 0], [-124, -44, .9, 1], [124, -44, .9, 1]], (x, y, k, q) => path(`M${x},${y - 24 * k} l${16 * k},${24 * k} l${-16 * k},${24 * k} l${-16 * k},${-24 * k}Z`, q ? n || m : m, '')),
  pawmark: (m) => paw(0, -152, 1.9, m) + paw(-112, -40, .9, m, '') + paw(114, -40, .9, m, ''),
  note: (m) => many([[-4, -150, 1.2], [94, -140, .7], [-104, -142, .7]], (x, y, k) => g(x, y, ell(-14, 14, 11, 9, m, '') + ell(18, 8, 11, 9, m, '') + path('M-8,14 V-28 L30,-36 V8 H23 V-20 L-1,-15 V14Z', m, ''), `scale(${k})`)),
  seeds: (m) => many([[-90, -152, 20], [-46, -178, 10], [0, -152, 0], [46, -178, -10], [90, -152, -20], [-126, -62, 30], [126, -62, -30], [-92, -26, 20], [92, -26, -20]], (x, y, a) => `<path transform="translate(${x} ${y}) rotate(${a})" d="M0,-11 Q9,4 0,9 Q-9,4 0,-11Z" fill="${m}"/>`),
  fishmark: (m) => g(0, -156, path('M-34,0 Q-6,-26 20,-2 L40,-18 Q34,0 40,18 L20,2 Q-6,26 -34,0Z', m, '') + ell(-17, -4, 4, 4, C.paper, '')) + many([[-116, -44, .5], [116, -44, .5]], (x, y, k) => g(x, y, path('M-34,0 Q-6,-26 20,-2 L40,-18 Q34,0 40,18 L20,2 Q-6,26 -34,0Z', m, ''), `scale(${k})`)),
  cosmos: (m, n) => ell(-70, -170, 70, 34, m, 'opacity=".7" transform="rotate(-14 -70 -170)"') + ell(110, -46, 56, 44, m, 'opacity=".7"') + many([[-92, -160, 11], [-30, -182, 8], [36, -168, 14], [92, -146, 8], [120, -50, 11], [-120, -40, 9], [4, -146, 6]], (x, y, r) => star(x, y, r, n || '#fbeec2')),
  crown: (m) => path('M-150,-260 H150 V-128 L112,-164 L76,-128 L38,-164 L0,-128 L-38,-164 L-76,-128 L-112,-164 L-150,-128Z', m, ''),
  rings: (m) => many([[-74, -166, 20], [16, -170, 26], [100, -136, 16], [-124, -44, 18], [124, -40, 16]], (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="${m}" stroke-width="9"/>`),
  patchwork: (m, n) => path('M-160,-260 H-40 V-132 H-160Z M40,-180 H160 V-116 H40Z', m, '') + path('M-40,-260 H40 V-150 H-40Z M-160,-58 H-84 V20 H-160Z M88,-54 H160 V20 H88Z', n || C.yellow2, '') + line('M-40,-206 V-132 H-146 M40,-206 V-150 H-40 M40,-180 V-116 H150 M-84,-6 V-58 H-140 M88,-6 V-54 H140', 4, mix(m, INK, .35)),
};
/** Patterns whose ears and tail have the colour of the mark. */
export const DIPPED = ['tips', 'drip', 'crown', 'cheeks'];

const mini = (x, y, body, k = 1) => g(x, y, body, `scale(${k})`);
const cap = (c) => path('M-32,2 Q-34,-32 0,-32 Q34,-32 32,2Z', c, w);
/** Hats, drawn around the middle of the top of the head and shown twice as large. `c` is the colour that was asked for, if any. */
export const HATS = {
  ballcap: (c = C.blue) => cap(c) + path('M-34,-2 H36 Q60,0 62,9 Q20,12 -34,4Z', mix(c, INK, .15), w) + ell(0, -33, 4, 4, c, t) + paw(0, -15, .7, C.paper),
  cowboy: (c = C.wood) => path('M-56,-6 Q-40,10 0,8 Q40,10 56,-6 Q40,-8 30,-6 L26,-34 Q12,-40 0,-32 Q-12,-40 -26,-34 L-30,-6 Q-40,-8 -56,-6Z', c, w) + path('M-30,-14 H30 L30,-5 Q0,0 -30,-5Z', C.red, t),
  beanie: (c = C.teal) => path('M-34,-2 Q-34,-38 0,-38 Q34,-38 34,-2Z', c, w) + line('M-16,-34 V-8 M0,-36 V-8 M16,-34 V-8', 3, mix(c, INK, .25)) + rect(-38, -9, 76, 14, 6, mix(c, C.paper, .4), w) + ell(0, -42, 10, 10, C.paper, w),
  icecream: (c = C.pink) => path('M-20,-22 L-3,-62 Q0,-66 3,-62 L20,-22Z', '#e6bd85', w) + line('M-12,-38 L8,-26 M12,-38 L-8,-26 M-6,-52 L4,-46', 3) + path('M-32,2 Q-36,-26 0,-28 Q36,-26 32,2 Q24,10 16,3 Q8,12 0,3 Q-8,12 -16,3 Q-24,10 -32,2Z', c, w),
  donut: (c = C.pink) => ell(0, -10, 38, 17, '#e3b57f', w) + path('M-37,-12 Q-34,-30 0,-30 Q34,-30 37,-12 Q30,-2 22,-8 Q12,2 2,-6 Q-10,2 -18,-7 Q-30,0 -37,-12Z', c, t) + ell(0, -17, 11, 4, '#c99763', t) + line('M-24,-17 l5,-3 M-12,-25 l5,1 M14,-25 l5,2 M22,-15 l5,-3', 3.4, C.paper),
  cupcake: (c = C.pink) => path('M-24,-14 H24 L19,8 H-19Z', C.teal2, w) + line('M-10,-10 L-8,5 M0,-10 V5 M10,-10 L8,5', 3) + path('M-30,-12 Q-32,-28 -18,-28 Q-16,-42 0,-42 Q16,-42 18,-28 Q32,-28 30,-12Z', c, w) + ell(0, -46, 6, 6, C.red, t),
  tiara: (c = C.blue2) => path('M-36,4 Q-34,-10 -22,-10 Q-14,-26 0,-32 Q14,-26 22,-10 Q34,-10 36,4 Q0,-10 -36,4Z', GOLD, w) + ell(0, -16, 6, 7, c, t) + ell(-20, -5, 3, 3, C.pink, '') + ell(20, -5, 3, 3, C.pink, ''),
  laurel: (c = GREEN) => pair(() => many([[14, -8, 70], [28, -12, 50], [40, -4, 24], [46, 10, 4]], (x, y, a) => `<path transform="translate(${x} ${y}) rotate(${a})" d="M0,8 Q-9,-2 0,-14 Q9,-2 0,8Z" fill="${c}" ${t}/>`)) + ell(0, -8, 5, 5, GOLD, t),
  bunny: (c = C.paper) => pair(() => `<g transform="translate(17 0) rotate(10)">${path('M-11,4 Q-16,-58 0,-62 Q16,-58 11,4Z', c, w)}${path('M-5,0 Q-7,-44 0,-48 Q7,-44 5,0Z', C.pink, '')}</g>`) + rect(-32, -4, 64, 9, 4, C.pink, t),
  unicorn: (c = C.yellow2) => path('M-13,4 L2,-58 L15,4 Q0,10 -13,4Z', c, w) + line('M-10,-8 L12,-14 M-6,-24 L9,-30 M-2,-40 L5,-43', 3.4, GOLD) + many([[-26, 0, C.pink], [26, 0, C.lilac]], (x, y, k) => round(5, 6, (a, b) => ell(x + a, y + b, 5, 5, k, s(2.6))) + ell(x, y, 4, 4, C.yellow, '')),
  horns: (c = C.red) => pair(() => path('M18,4 Q16,-18 32,-34 Q38,-36 38,-30 Q36,-14 40,2 Q28,8 18,4Z', c, w)),
  propeller: (c = C.yellow) => cap(c) + path('M-12,-31 Q-14,-14 -14,2 H14 Q14,-14 12,-31Z', C.red, t) + line('M0,-32 V-42', 5) + path('M0,-42 Q-30,-54 -32,-42 Q-30,-32 0,-42Z M0,-42 Q30,-54 32,-42 Q30,-32 0,-42Z', C.blue, t),
  pirate: (c = C.dark) => path('M-48,0 Q-46,-30 0,-40 Q46,-30 48,0 Q0,-16 -48,0Z', c, w) + ell(0, -23, 7, 6, C.paper, '') + rect(-4, -20, 8, 7, 2, C.paper, '') + ell(-3, -23, 1.6, 2, c, '') + ell(3, -23, 1.6, 2, c, '') + line('M-13,-13 L13,-20 M13,-13 L-13,-20', 2.6, C.paper),
  viking: (c = C.steel) => pair(() => path('M30,-8 Q50,-10 50,-40 Q68,-12 40,6 Z', C.cream, w)) + cap(c) + rect(-35, -6, 70, 11, 4, GOLD, t) + rect(-5, -32, 10, 34, 3, GOLD, t),
  graduate: (c = NAVY) => path('M-24,-14 V0 Q0,12 24,0 V-14Z', c, w) + path('M0,-34 L46,-18 L0,-2 L-46,-18Z', c, w) + line('M0,-18 L34,-12 V6', 4, GOLD) + ell(34, 9, 4, 6, GOLD, t),
  frog: (c = '#a9cf95') => path('M-40,4 Q-42,-24 0,-26 Q42,-24 40,4 Q0,12 -40,4Z', c, w) + pair(() => ell(20, -28, 13, 12, c, w) + ell(20, -29, 6, 6, INK, '') + ell(18, -31, 2, 2, C.paper, '')) + line('M-14,-9 Q0,2 14,-9', 4) + ell(-25, -8, 5, 3, C.blush, '') + ell(25, -8, 5, 3, C.blush, ''),
  egg: () => path('M-40,0 Q-44,-14 -26,-16 Q-16,-30 6,-22 Q34,-26 38,-8 Q46,6 22,8 Q0,14 -18,8 Q-36,10 -40,0Z', C.paper, w) + ell(0, -10, 15, 11, C.yellow, t) + line('M-7,-14 q4,-4 9,-3', 3, C.paper),
  toast: (c = C.yellow2) => path('M-26,6 V-20 Q-40,-28 -28,-40 Q0,-50 28,-40 Q40,-28 26,-20 V6Z', '#dcae76', w) + path('M-18,-1 V-22 Q-28,-28 -19,-34 Q0,-41 19,-34 Q28,-28 18,-22 V-1Z', '#f7e3bd', '') + rect(-9, -26, 18, 15, 3, c, t),
  sushi: (c = '#f0a184') => rect(-30, -14, 60, 20, 9, C.paper, w) + path('M-36,-12 Q-32,-32 0,-32 Q32,-32 36,-12 Q0,-4 -36,-12Z', c, w) + line('M-18,-27 L-24,-14 M0,-30 L-5,-12 M18,-28 L14,-13', 3.4, C.paper) + rect(-7, -33, 14, 38, 2, '#5c6b5c', t),
  pizza: () => path('M-32,-34 Q0,-48 32,-34 L2,8 Q0,10 -2,8Z', '#f5cd74', w) + path('M-36,-32 Q0,-50 36,-32 L32,-24 Q0,-40 -32,-24Z', '#d49a5f', t) + many([[-9, -22], [11, -24], [1, -7]], (x, y) => ell(x, y, 5.5, 5, C.red, t)),
  cherries: (c = C.red) => line('M-14,-10 Q-8,-34 10,-42 Q12,-24 15,-10', 5) + path('M10,-42 Q26,-54 34,-40 Q22,-32 10,-42Z', GREEN, t) + ell(-15, -5, 13, 12, c, w) + ell(16, -4, 13, 12, c, w) + ell(-19, -9, 3, 3, C.paper, '') + ell(12, -8, 3, 3, C.paper, ''),
  lemon: (c = '#f5d865') => path('M-36,2 Q-34,-36 0,-36 Q34,-36 36,2 Q0,10 -36,2Z', c, w) + path('M-28,0 Q-26,-28 0,-28 Q26,-28 28,0Z', mix(c, C.paper, .6), '') + line('M0,-1 V-26 M0,-1 L-20,-17 M0,-1 L20,-17', 3, c),
  pineapple: (c = '#f0c25e') => many([[-26, -40], [26, 40], [-14, -18], [14, 18], [0, 0]], (x, a) => `<path transform="translate(${x * .4} -34) rotate(${a})" d="M-7,4 Q-7,-20 0,-30 Q7,-20 7,4Z" fill="${GREEN}" ${t}/>`) + path('M-26,4 Q-30,-34 0,-36 Q30,-34 26,4 Q0,12 -26,4Z', c, w) + line('M-24,-14 L8,6 M-16,-29 L24,-4 M24,-14 L-8,6 M16,-29 L-24,-4', 3, '#c98f3a'),
  acorn: (c = '#a8785a') => path('M-38,2 Q-38,-28 0,-30 Q38,-28 38,2 Q0,10 -38,2Z', c, w) + line('M-26,-12 q5,6 10,0 q5,6 10,0 q5,6 10,0 q5,6 10,0 q5,6 10,0 M-16,-21 q5,5 10,0 q6,5 12,0 q5,5 10,0', 3, mix(c, INK, .35)) + line('M0,-31 q0,-9 7,-12', 6),
  butterfly: (c = C.blue) => `<g transform="translate(0 -14) rotate(-8)">${pair(() => path('M2,0 Q10,-30 32,-24 Q42,-8 2,2Z', c, w) + path('M2,2 Q30,4 24,18 Q12,24 2,4Z', mix(c, C.paper, .4), w) + ell(22, -14, 4, 4, C.paper, ''))}${line('M0,-8 V12', 7)}${line('M0,-8 Q-4,-20 -10,-22 M0,-8 Q4,-20 10,-22', 3)}</g>`,
  nightcap: (c = C.blue2) => path('M-34,2 Q-26,-46 20,-44 Q50,-40 52,-6 Q44,-24 26,-22 L34,2Z', c, w) + star(-6, -16, 7, C.yellow2) + star(12, -30, 5, C.yellow2) + rect(-38, -5, 76, 12, 6, C.paper, w) + ell(52, -2, 8, 8, C.yellow, w),
  bird: (c = C.blue2) => path('M-34,4 Q-26,-6 0,-6 Q26,-6 34,4 Q0,14 -34,4Z', C.wood2, w) + line('M-26,2 l12,3 M0,-1 l10,5 M14,0 l12,3', 3) + path('M-20,-4 Q-22,-34 4,-34 Q22,-34 22,-14 L34,-20 Q34,-4 18,-3Z', c, w) + ell(-6, -22, 2.6, 3, INK, '') + path('M-19,-22 L-29,-18 L-18,-14Z', ORANGE, s(2.6)),
  mouse: (c = C.steel) => path('M-26,4 Q-24,-26 2,-26 Q26,-26 28,4Z', c, w) + ell(-14, -26, 9, 9, C.pink, t) + ell(14, -27, 9, 9, C.pink, t) + ell(-8, -10, 2.6, 3, INK, '') + ell(10, -10, 2.6, 3, INK, '') + ell(1, -4, 3, 2.4, C.red, '') + line('M27,0 Q46,0 44,-18', 4),
  gift: (c = C.red) => rect(-26, -30, 52, 34, 3, c, w) + rect(-5, -30, 10, 34, 0, C.yellow2, t) + path('M0,-31 Q-26,-52 -24,-34 Q-22,-28 0,-31Z M0,-31 Q26,-52 24,-34 Q22,-28 0,-31Z', C.yellow2, t),
  candle: (c = C.pink) => rect(-34, -18, 68, 23, 5, C.paper, w) + path('M-34,-14 Q-26,-22 0,-20 Q26,-22 34,-14 Q26,-4 18,-11 Q8,0 0,-10 Q-10,0 -18,-11 Q-28,-4 -34,-14Z', c, t) + rect(-4, -40, 8, 22, 2, C.blue, t) + path('M0,-42 Q-8,-48 0,-58 Q8,-48 0,-42Z', C.yellow, t),
  raincloud: (c = C.blue3) => path('M-34,-14 Q-46,-16 -42,-30 Q-38,-40 -26,-38 Q-20,-54 0,-52 Q18,-52 22,-40 Q40,-42 42,-27 Q42,-14 30,-14Z', c, w) + line('M-22,-7 l-3,8 M0,-7 l-3,8 M22,-7 l-3,8', 4.6, C.blue),
  sunflower: (c = C.yellow) => g(0, -14, round(10, 19, (x, y, a) => `<ellipse cx="${x}" cy="${y}" rx="7.5" ry="11" transform="rotate(${a} ${x} ${y})" fill="${c}" ${t}/>`) + ell(0, 0, 13, 13, '#8f6a50', w)),
  rose: (c = C.red) => path('M-28,4 Q-34,-10 -16,-12 M28,4 Q34,-10 16,-12', GREEN, t) + ell(0, -14, 21, 19, c, w) + line('M-3,-14 q3,-6 8,-1 q3,8 -6,10 q-13,1 -13,-10 q2,-14 17,-12 q13,4 12,16', 3.6),
  feather: (c = C.teal) => path('M-36,2 Q0,-12 36,2 V-7 Q0,-20 -36,-7Z', C.red, w) + `<g transform="translate(14 -10) rotate(16)">${path('M0,2 Q-16,-20 0,-50 Q16,-20 0,2Z', c, w)}${line('M0,0 V-36', 3)}</g><g transform="translate(-2 -13) rotate(-8)">${path('M0,2 Q-13,-16 0,-38 Q13,-16 0,2Z', C.yellow, w)}${line('M0,0 V-26', 3)}</g>`,
  bucket: (c = C.lilac2) => path('M-26,-8 L-20,-34 H20 L26,-8Z', c, w) + path('M-28,-10 H28 L46,8 Q0,16 -46,8Z', c, w) + round(5, 4.6, (x, y) => ell(x - 6, y - 20, 3.6, 3.6, C.paper, '')) + ell(-6, -20, 2.6, 2.6, C.yellow, ''),
  fez: (c = C.red) => path('M-20,4 L-15,-32 H15 L20,4 Q0,10 -20,4Z', c, w) + line('M0,-32 Q20,-34 24,-14', 4, GOLD) + ell(24, -10, 4, 7, GOLD, t),
  bamboohat: (c = '#e6c98c') => path('M-52,6 L-4,-36 Q0,-39 4,-36 L52,6 Q0,18 -52,6Z', c, w) + line('M-30,-4 Q0,6 30,-4 M-16,-18 Q0,-12 16,-18 M0,-34 V8', 3, C.wood2),
  jester: (c = C.lilac) => path('M-32,2 Q-34,-26 -58,-24 Q-44,-52 -4,-26Z', c, w) + path('M32,2 Q34,-26 58,-24 Q44,-52 4,-26Z', C.yellow, w) + path('M-32,2 Q-14,-22 0,-54 Q14,-22 32,2 Q0,10 -32,2Z', C.red, w) + many([[-58, -20], [58, -20], [0, -56]], (x, y) => ell(x, y, 6, 6, GOLD, t)),
  firehat: (c = C.red) => path('M-30,0 Q-32,-34 0,-38 Q32,-34 30,0Z', c, w) + path('M-46,6 Q-40,-8 0,-6 Q40,-8 46,6 Q0,16 -46,6Z', c, w) + path('M-10,-28 H10 V-14 Q0,-4 -10,-14Z', GOLD, t),
  nurse: (c = C.red) => path('M-34,4 L-28,-26 Q0,-36 28,-26 L34,4 Q0,-6 -34,4Z', C.paper, w) + heart(0, -14, .85, c),
  octopus: (c = '#eaa5b8') => path('M-30,-4 Q-34,-44 0,-44 Q34,-44 30,-4 Q40,8 28,8 Q20,8 18,-2 Q14,12 6,10 Q0,8 0,0 Q0,12 -8,11 Q-16,10 -16,-2 Q-22,10 -30,8 Q-40,4 -30,-4Z', c, w) + ell(-10, -20, 3, 4, INK, '') + ell(10, -20, 3, 4, INK, '') + ell(0, -12, 4, 3, INK, ''),
  shark: (c = C.blue) => path('M-40,4 Q-34,-20 -8,-22 Q-2,-46 22,-50 Q14,-34 18,-20 Q38,-14 40,4 Q0,12 -40,4Z', c, w) + path('M-32,2 l7,-9 l7,8 l7,-9 l7,9 l7,-9 l7,9 l7,-8 l7,8Z', C.paper, t),
  dragon: (c = GREEN) => pair(() => path('M22,2 Q22,-20 40,-34 Q44,-16 40,2Z', C.yellow2, w)) + many([[-14, 22], [0, 32], [14, 22]], (x, h) => path(`M${x - 9},4 L${x},${-h} L${x + 9},4Z`, c, w)),
  planet: (c = '#e8a88c') => ell(0, -26, 19, 19, c, w) + path('M-18,-20 Q-40,-6 -30,-4 Q-6,-6 20,-26 Q42,-44 28,-42 Q24,-42 18,-38', 'none', s(9)) + path('M-18,-20 Q-40,-6 -30,-4 Q-6,-6 20,-26 Q42,-44 28,-42 Q24,-42 18,-38', 'none', `stroke="${C.yellow2}" stroke-width="3.6" stroke-linecap="round"`) + line('M0,-6 V2', 5),
  shell: (c = '#f4bdb0') => path('M-9,6 Q-40,-2 -32,-24 Q-22,-42 0,-42 Q22,-42 32,-24 Q40,-2 9,6Z', c, w) + line('M0,3 V-36 M-5,3 L-20,-30 M5,3 L20,-30', 3.4),
  snowmanhat: () => ell(0, -8, 20, 15, C.paper, w) + ell(0, -32, 14, 13, C.paper, w) + ell(-5, -34, 1.8, 2, INK, '') + ell(5, -34, 1.8, 2, INK, '') + path('M0,-31 l9,3 l-9,2Z', ORANGE, '') + path('M-14,-23 Q0,-17 14,-23 V-18 Q0,-12 -14,-18Z', C.red, s(2.6)),
};
/** Things on the face. (0,0) is the middle of the eye line, the eyes are 67 out and `wide` is half the width of the head there. */
export const FACE = {
  shades: (c = C.dark) => path('M-112,-26 H-26 Q-18,-14 -28,8 Q-40,30 -68,30 Q-100,30 -110,4Z M112,-26 H26 Q18,-14 28,8 Q40,30 68,30 Q100,30 110,4Z', c, s(8)) + line('M-26,-18 H26', 9) + line('M-90,-10 L-70,12 M46,-10 L66,12', 7, mix(c, C.paper, .45)),
  hearteyes: (c = C.red) => pair(() => heart(67, 8, 2.5, c, 'fill-opacity=".5" ' + s(3.6))) + line('M-26,-10 Q0,-22 26,-10', 8),
  goggles: (c = C.yellow, wide) => line(`M${-wide},-6 H-112 M${wide},-6 H112`, 16) + pair(() => ell(67, 0, 48, 42, c, s(8)) + ell(67, 0, 34, 29, '#d9eef2', s(5)) + line('M50,-10 L62,-20', 6, C.paper) + ell(67, 0, 8.5, 9, INK, '')) + line('M-18,0 H18', 12),
  monocle: (c = GOLD) => `<circle cx="67" cy="0" r="42" fill="#ffffff" fill-opacity=".35" stroke="${INK}" stroke-width="15"/><circle cx="67" cy="0" r="42" fill="none" stroke="${c}" stroke-width="6"/>` + line('M104,20 Q124,50 112,84', 5, c),
  ninja: (c = C.dark, wide) => path(`M${-wide},-66 Q0,-34 ${wide},-66 V-34 Q0,-8 ${-wide},-34Z`, c, s(7)) + rect(-30, -58, 60, 28, 6, C.steel, s(6)) + star(0, -43, 10, C.paper),
  freckles: () => many([[-82, 34], [-68, 42], [-56, 34], [82, 34], [68, 42], [56, 34]], (x, y) => ell(x, y, 4, 4, '#b97a5c', '')),
  stache: (c = '#7a5a4a') => path('M0,26 Q-22,10 -52,24 Q-70,32 -78,20 Q-74,50 -44,48 Q-14,46 0,34 Q14,46 44,48 Q74,50 78,20 Q70,32 52,24 Q22,10 0,26Z', c, s(5)),
};
/** A pair of things beside the head: (0,0) is the head's middle, `side` the distance to the ears. */
export const SIDES = {
  pigtails: (c = C.red) => (side, top) => pair(() => g(side * 1.62, top + 40, path('M0,0 L-20,-15 Q-26,0 -20,15Z M0,0 L20,-15 Q26,0 20,15Z', c, w) + ell(0, 0, 6, 6, C.paper, w), 'rotate(70) scale(1.7)')),
  earrings: (c = GOLD) => (side, top) => pair(() => ell(side * 1.55, top + 60, 13, 13, c, s(8)) + ell(side * 1.55, top + 86, 9, 12, C.pink, s(7))),
};
/** Things around the neck, at the size of a small cat. `wd` is half the width of the neck. */
export const NECKWEAR = {
  tie: (c = C.blue) => path('M-6,-6 H6 L5,2 L10,20 L0,28 L-10,20 L-5,2Z', c, s(3.4)) + line('M-7,14 L4,24 M-5,6 L8,16', 2.6, C.paper),
  lei: (c = C.pink) => (wd) => Array.from({ length: 7 }, (_, i) => { const q = (i - 3) / 3; return g(q * wd, 3 - q * q * 9, round(5, 3.8, (x, y) => ell(x, y, 3.4, 3.4, [c, C.yellow, C.paper][i % 3], s(1.8))) + ell(0, 0, 2, 2, ORANGE, '')); }).join(''),
  medal: (c = GOLD) => path('M-12,-8 L-2,10 H2 L12,-8 L6,-10 L0,2 L-6,-10Z', C.blue, s(3)) + ell(0, 14, 9.5, 9.5, c, s(3.4)) + star(0, 14, 6, C.paper),
  cape: (c = C.red) => (wd) => path(`M${-wd - 2},-8 Q0,6 ${wd + 2},-8 L${wd + 9},5 Q0,24 ${-wd - 9},5Z`, c, s(3.6)) + ell(0, 2, 5.5, 5.5, C.yellow, s(3)),
  bib: (c = C.paper) => path('M-20,-6 Q0,5 20,-6 Q24,22 0,24 Q-24,22 -20,-6Z', c, s(3.4)) + heart(0, 12, .4, C.red),
  leafcollar: (c = GREEN) => (wd) => Array.from({ length: 7 }, (_, i) => { const q = (i - 3) / 3; return `<path transform="translate(${(q * wd).toFixed(1)} ${(3 - q * q * 9).toFixed(1)}) rotate(${q * -50})" d="M0,-7 Q8,1 0,10 Q-8,1 0,-7Z" fill="${i % 2 ? c : mix(c, C.paper, .35)}" ${s(2.4)}/>`; }).join(''),
  camera: (c = C.dark) => line('M-24,-7 Q0,8 24,-7', 3.6) + rect(-14, 1, 28, 19, 4, c, s(3.2)) + ell(0, 11, 6.4, 6.4, C.blue3, s(2.8)) + rect(6, -2, 6, 4, 1, C.red, s(2)),
};
