// The capsule machine and the capsules.
import { INK, C, s, path, line, rect, ell, g, paw, svg, clip, mix } from './art-base.js';

const L = s(5);
/** One half of a capsule, around (0, 0). */
const half = (color, top) => top
  ? path('M-80,0 A80,80 0 0 1 80,0Z', '#fdf6e6', L) + path('M-54,-24 A60,60 0 0 1 -22,-54', 'none', `stroke="${C.paper}" stroke-width="12" stroke-linecap="round"`)
  : path('M-80,0 A80,80 0 0 0 80,0Z', color, L) + rect(-86, -9, 172, 18, 9, mix(color, C.paper, .45), L) + paw(0, 42, 1.5, INK, 'opacity=".55"');
export const CAPSULE_BOX = [-92, -92, 184, 184];
export const capsule = (color) => svg(CAPSULE_BOX, half(color, true) + half(color, false));
export const capsuleHalf = (color, top) => svg(CAPSULE_BOX, half(color, top));

const DOME = 'M-108,-126 C-122,-262 -74,-300 0,-300 C74,-300 122,-262 108,-126Z';
/** A cat shaped machine. `color` is the capsule rank that is chosen. */
export function machine(color, mixed) {
  const balls = [[-78, -148], [-28, -146], [24, -148], [76, -146], [-54, -186], [-2, -188], [50, -186], [-80, -222], [80, -220], [-28, -226], [26, -228]];
  const ball = ([x, y], k) => { const own = k % 3 === 0 ? color : mixed[k % mixed.length]; return g(x, y, half(own, true) + half(own, false), `rotate(${(k * 47) % 80 - 40}) scale(.33)`); };
  const ear = (d) => g(d * 66, -282, path('M-34,12 L-22,-46 Q-16,-58 -4,-50 L38,-8Z', C.pink, L) + path('M-20,2 L-13,-30 L14,-8Z', C.pink2, ''), `scale(${d < 0 ? 1 : -1} 1)`);
  return svg([-150, -350, 300, 360],
    ell(0, -4, 128, 10, INK, 'opacity=".14"') + ear(-1) + ear(1)
    + path(DOME, '#e6f2f0', L) + clip(DOME, balls.map(ball).join('')) + path(DOME, 'none', L) + path('M-88,-214 C-86,-252 -70,-270 -46,-278', 'none', `stroke="${C.paper}" stroke-width="10" stroke-linecap="round"`)
    + rect(-124, -136, 248, 128, 26, C.pink, L) + rect(-132, -146, 264, 26, 13, C.coral, L)
    + ell(-50, -66, 38, 38, C.paper, L) + g(-50, -66, rect(-28, -8, 56, 16, 8, C.yellow, L), 'rotate(-28)') + ell(-50, -66, 6, 6, INK, '')
    + rect(16, -96, 84, 66, 18, C.dark, L) + g(58, -52, half(color, true) + half(color, false), 'scale(.25)') + path('M16,-62 V-48 Q16,-30 34,-30 H82 Q100,-30 100,-48 V-62', 'none', L)
    + line('M-92,-8 v6 M92,-8 v6', 9));
}
