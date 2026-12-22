// Capsules, and the tokens that go into the capsule machine.
import { INK, C, s, path, line, rect, ell, g, paw, svg, mix } from './art-base.js';

const L = s(5);
const CAT_HEAD = 'M-36,-6 L-35,-38 Q-33,-45 -27,-40 L-12,-28 Q0,-31 12,-28 L27,-40 Q33,-45 35,-38 L36,-6 Q40,34 0,35 Q-40,34 -36,-6Z';
/** One half of a capsule, around (0, 0) with a radius of 80. The top is clear, the bottom has the colour. */
const half = (color, top, inside = '') => top
  ? path('M-80,0 A80,80 0 0 1 80,0Z', '#eef8f8', L) + inside + path('M-60,-20 A62,62 0 0 1 -26,-56', 'none', `stroke="${C.paper}" stroke-width="11" stroke-linecap="round"`)
  : path('M-80,0 A80,80 0 0 0 80,0Z', color, L) + rect(-86, -9, 172, 18, 9, mix(color, C.paper, .45), L) + paw(0, 42, 1.5, INK, 'opacity=".55"');
const BOX = [-92, -92, 184, 184];
/** A closed capsule. Only the shape of a cat shows through the top. */
export const capsule = (color) => svg(BOX, half(color, true, g(0, -10, path(CAT_HEAD, '#d5ccc6', '')
  + line('M-9,-13 Q-9,-23 0,-23 Q10,-23 10,-14 Q10,-8 0,-4', 6, C.paper), 'scale(1.3)')) + half(color, false));
export const capsuleHalf = (color, top) => svg(BOX, half(color, top));
/** Colours of the capsules in the machine. */
export const CAPSULE_COLORS = [C.teal, '#cdbfdf', C.coral, C.blue, C.yellow];

/** A coin with a cat head on it. */
export function token(color) {
  const edge = Array.from({ length: 24 }, (_, i) => g(0, 0, line('M0,-78 V-68', 3.5), `rotate(${i * 15})`)).join(''), pale = mix(color, C.paper, .5);
  return svg(BOX, ell(0, 0, 82, 82, color, L) + edge + ell(0, 0, 61, 61, pale, s(4))
    + path(CAT_HEAD, color, s(4))
    + ell(-14, 2, 4, 5, INK, '') + ell(14, 2, 4, 5, INK, '') + line('M-7,13 Q-3.5,18 0,13 Q3.5,18 7,13', 3.5));
}
