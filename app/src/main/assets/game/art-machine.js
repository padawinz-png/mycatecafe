// The capsule machine. To change its design, replace this file and keep what it exports:
// MACHINE.box is the drawing area, and `slot` (where tokens go in), `knob` (its centre) and `door` (where capsules come out)
// are points in it. The knob is a separate drawing around (0, 0), because it turns.
import { INK, C, s, path, line, rect, ell, g, clip } from './art-base.js';
import { half, CAPSULE_COLORS } from './art-capsule.js';

const L = s(5);
export const MACHINE = { box: [-150, -350, 300, 360], slot: [-56, -108], knob: [-56, -58], door: [58, -56] };

const DOME = 'M-108,-126 C-122,-262 -74,-300 0,-300 C74,-300 122,-262 108,-126Z';
const BALLS = [[-78, -148], [-28, -146], [24, -148], [76, -146], [-54, -186], [-2, -188], [50, -186], [-80, -222], [80, -220], [-28, -226], [26, -228]];
export function machineBody() {
  const ball = ([x, y], k) => { const c = CAPSULE_COLORS[k % CAPSULE_COLORS.length]; return g(x, y, half(c, true) + half(c, false), `rotate(${(k * 47) % 80 - 40}) scale(.33)`); };
  const ear = (d) => g(d * 66, -282, path('M-34,12 L-22,-46 Q-16,-58 -4,-50 L38,-8Z', C.pink, L) + path('M-20,2 L-13,-30 L14,-8Z', C.pink2, ''), `scale(${d < 0 ? 1 : -1} 1)`);
  return ell(0, -4, 128, 10, INK, 'opacity=".14"') + ear(-1) + ear(1)
    + path(DOME, '#e6f2f0', L) + clip(DOME, BALLS.map(ball).join('')) + path(DOME, 'none', L) + path('M-88,-214 C-86,-252 -70,-270 -46,-278', 'none', `stroke="${C.paper}" stroke-width="10" stroke-linecap="round"`)
    + rect(-124, -136, 248, 128, 26, C.pink, L) + rect(-132, -150, 264, 26, 13, C.coral, L)
    + rect(-84, -117, 56, 18, 9, C.yellow2, s(4)) + line('M-70,-108 H-42', 5)
    + rect(16, -100, 84, 70, 18, C.dark, L) + path('M16,-60 V-48 Q16,-30 34,-30 H82 Q100,-30 100,-48 V-60', C.pink2, L)
    + line('M-92,-8 v6 M92,-8 v6', 9);
}
export const machineKnob = () => ell(0, 0, 32, 32, C.paper, L) + g(0, 0, rect(-24, -7, 48, 14, 7, C.yellow, L), 'rotate(-28)') + ell(0, 0, 5, 5, INK, '');
