// Parts that several pieces of furniture share. Units: one floor tile is 100 x 100, up is negative.
import { INK, C, s, path, line, ell, rect, g, limb, shadow, mix } from './art-base.js';

export const T = s(3); // thin line for small details
export const deep = (c) => mix(c, INK, .18);

export const books = (x, y, seed, n = 7) => {
  const cols = [C.red, C.blue, C.yellow, C.teal, C.cream, '#b9c98a'];
  let o = '', at = x;
  for (let i = 0; i < n; i++) { const w = 12 + ((i * 7 + seed * 5) % 3) * 3, h = 27 + ((i * 5 + seed * 3) % 4) * 4; if ((i + seed) % 6 === 4) { at += 14; continue; } o += rect(at, y - h, w, h, 1.5, cols[(i * 2 + seed) % 6], T); at += w + 1; }
  return o;
};
export const cup = (x, y) => ell(x, y, 19, 6, C.paper, T) + path(`M${x - 13},${y - 21} H${x + 13} L${x + 9},${y - 2} Q${x},${y + 1} ${x - 9},${y - 2}Z`, C.paper, T) + line(`M${x + 12},${y - 17} q11,1 1,11`, 3) + ell(x, y - 21, 13, 4, C.coffee, T);
export const cake = (x, y, c = C.pink) => ell(x, y, 24, 7, C.paper, T) + path(`M${x - 17},${y - 2} Q${x - 17},${y - 26} ${x},${y - 26} Q${x + 17},${y - 26} ${x + 17},${y - 2}Z`, c, T) + ell(x, y - 29, 5, 5, C.red, T);
export const bun = (x, y, c) => path(`M${x - 13},${y} Q${x - 13},${y - 18} ${x},${y - 18} Q${x + 13},${y - 18} ${x + 13},${y}Z`, c, T) + ell(x, y - 20, 3.4, 3.4, C.red, '');
export const cushionX = (x, y, r, c, t = '') => g(x, y, rect(-r, -r, r * 2, r * 2, r * .4, c, s(3.4)) + line(`M${-r * .4},${-r * .4} L${r * .4},${r * .4} M${r * .4},${-r * .4} L${-r * .4},${r * .4}`, 3), t);
export const stool = (seat) => shadow(50, 38) + limb('M31,-46 L24,-9', C.wood, 6, 3.6) + limb('M69,-46 L76,-9', C.wood, 6, 3.6) + limb('M50,-44 V-6', C.wood, 6, 3.6) + path('M10,-55 A40,15 0 0 0 90,-55 V-48 A40,15 0 0 1 10,-48Z', deep(seat)) + ell(50, -56, 40, 15, seat);
export const cushion = (a, b) => shadow(50, 46) + ell(50, -24, 45, 21, a) + ell(50, -30, 32, 12, b, T);
const leafs = (k = 1) => [[-48, 0], [48, 0], [-25, 1], [25, 1], [0, 0]].map(([r, d]) => `<g transform="translate(50 -66) rotate(${r}) scale(${k})">${path('M0,8 C-24,-22 -19,-66 0,-90 C19,-66 24,-22 0,8Z', d ? C.leaf2 : C.leaf)}${line('M0,0 V-58', 2.6)}</g>`).join('');
export const plant = (pot, k = 1) => shadow(50, 36) + leafs(k) + path('M20,-62 H80 L73,-7 H27Z', pot) + rect(15, -74, 70, 17, 5, pot);
export const table = (w, top, extra) => { const m = w * 50, r = m - 5; return shadow(m, m * .6) + rect(m - 8, -72, 16, 60, 3, C.wood) + ell(m, -13, 34, 9, C.wood) + path(`M${m - r},-78 A${r},27 0 0 0 ${m + r},-78 V-69 A${r},27 0 0 1 ${m - r},-69Z`, deep(top)) + ell(m, -78, r, 27, top) + extra; };
export const bowl = (c, food) => shadow(50, 40) + path('M14,-34 L24,-8 Q50,-3 76,-8 L86,-34Z', c) + ell(50, -34, 36, 11, C.cream) + food;
export const post = (x, y, h, w = 24) => rect(x - w / 2, y - h, w, h, 3, C.rope) + line(Array.from({ length: Math.floor((h - 8) / 14) }, (_, i) => `M${x - w / 2 + 3},${y - 9 - i * 14} l${w - 6},-4`).join(' '), 2.4, mix(C.rope, INK, .38));
export const pad = (x, y, w, c) => rect(x, y - 24, w, 24, 12, c);
export const ball = (x, y, y0, c) => line(`M${x},${y0} V${y}`, 3.4) + ell(x, y + 11, 11, 11, c);
export const fish = (x, y, k, c) => g(x, y, path('M-22,0 Q-4,-18 14,0 L28,-12 Q24,0 28,12 L14,0 Q-4,18 -22,0Z', c, s(3.6)) + ell(-10, -2, 2.6, 2.6, INK, ''), `scale(${k})`);
export const wood = (x, y, w, h, r = 6, c = C.wood) => rect(x, y, w, h, r, c);
export const blossom = (x, y, c, r = 8) => [0, 72, 144, 216, 288].map((a) => `<circle cx="${x}" cy="${y - r * 1.2}" r="${r}" transform="rotate(${a} ${x} ${y})" fill="${c}" ${T}/>`).join('') + ell(x, y, r * .7, r * .7, C.yellow2, '');
