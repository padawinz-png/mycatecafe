// The capsule machine: a classic gashapon with a big handle, a flap at the bottom and one slot for every token.
// It is drawn in layers, so the page can move them: body, capsules, front, handle and flap. MACHINE holds where they go:
// `box` is the drawing area, `slot` and `knob` are points in it, `window` and `door` are areas (x, y, width, height).
import { INK, C, s, path, line, rect, ell, g, clip } from './art-base.js';
import { catHeadIcon } from './art-cats.js';
import { CATS } from './data.js';

const L = s(6), T = s(4.5);
export const MACHINE = { box: [-206, -614, 448, 634], slot: [116, -196], knob: [0, -184], window: [-164, -542, 328, 262], door: [-88, -104, 176, 72] };

const STEEL = '#cfc9c8', LETTER = '#c9605a';
const head = (cat, x, y, w) => catHeadIcon(CATS[cat]).replace(/<svg [^>]*?viewBox="([^"]*)"[^>]*>/, `<svg x="${x - w / 2}" y="${y - w * .52}" width="${w}" height="${w * .92}" viewBox="$1">`);
const DISC = 'M-40,0 A40,40 0 1 1 40,0 A40,40 0 1 1 -40,0Z';
/** A capsule with a cat in it. */
const ball = (x, y, cat, color, turn) => g(x, y, path(DISC, '#f4fbfb', '') + clip(DISC, head(cat, 0, -6, 62) + path('M-50,12 Q0,22 50,12 V60 H-50Z', color, T)) + path(DISC, 'none', L)
  + path('M-31,-8 Q-30,-17 -25,-23', 'none', `stroke="${C.paper}" stroke-width="4" stroke-linecap="round"`), `rotate(${turn})`);
// cat, colour and turn of every capsule, from the bottom row up
const BALLS = [[17, C.coral, 8], [0, C.leaf, -10], [8, C.lilac, -6], [1, C.red, 9], [1, C.leaf, -14], [5, C.teal, 3], [23, C.coral, -4], [2, C.blue, 14], [6, C.teal, -8], [4, C.lilac, 6], [0, C.red, -5], [8, C.leaf, 10]];

export const machineBody = () => ell(14, 2, 222, 15, INK, 'opacity=".14"') + rect(-164, -18, 50, 24, 6, C.dark, L) + rect(114, -18, 50, 24, 6, C.dark, L)
  + path('M180,-598 L222,-572 V-34 L180,-10Z', '#e2d5c4', L) + rect(-190, -604, 380, 596, 20, C.paper, L)
  + path('M-190,-558 V-584 Q-190,-604 -170,-604 H170 Q190,-604 190,-584 V-558Z', C.red, L) + ell(150, -581, 11, 11, STEEL, T) + line('M150,-586 v9', 4)
  + rect(-164, -542, 328, 262, 12, '#dff1f3', L)
  + rect(-164, -264, 328, 238, 14, C.red, L) + ell(0, -184, 68, 68, C.paper, L)
  + rect(97, -230, 38, 68, 12, STEEL, L) + line('M116,-213 V-179', 7)
  + rect(-152, -232, 76, 72, 10, C.paper, L) + line('M-120,-213 L-113,-218 V-196', 6)
  + line('M-145,-184 h10 M-140,-184 v12 M-122,-172 v-12 M-114,-184 l-7,6 l7,6 M-99,-184 h-8 v12 h8 M-107,-178 h6 M-93,-172 v-12 l9,12 v-12', 3) + ell(-128.5, -178, 3.6, 6, 'none', s(3))
  + rect(-88, -104, 176, 72, 16, C.dark, L);
/** The capsules behind the glass. */
export const machineBalls = () => BALLS.map(([cat, color, turn], k) => ball(-122 + (k % 4) * 81.3, -324 - Math.floor(k / 4) * 81, cat, color, turn)).join('');
/** The glass edge and the sign, in front of the capsules. */
export const machineFront = () => path('M-146,-300 V-420', 'none', `stroke="${C.paper}" stroke-width="12" stroke-linecap="round" opacity=".7"`) + rect(-164, -542, 328, 262, 12, 'none', L)
  + rect(-150, -530, 300, 92, 8, C.yellow2, L) + [0, 2, 1].map((cat, i) => head(cat, -112 + i * 53, -482, 57)).join('')
  + g(84, -484, g(-87, 484, line('M61,-493 Q55,-501 46,-500 Q34,-498 34,-484 Q34,-469 46,-468 Q55,-467 61,-474 M71,-468 L83,-500 L95,-468 M75,-478 H91 M98,-500 H118 M108,-500 V-468 M140,-495 Q134,-501 128,-500 Q121,-498 122,-491 Q123,-486 131,-484 Q140,-481 140,-475 Q139,-467 130,-468 Q124,-468 120,-473', 8.5, LETTER)), 'scale(.88)');
export const KNOB = 120;
export const machineKnob = () => ell(0, 0, 54, 54, STEEL, L) + g(0, 0, rect(-50, -15, 100, 30, 13, C.paper, L) + ell(0, 0, 5, 5, INK, ''), 'rotate(-24)');
/** The clear flap, drawn in the door area. */
export const machineFlap = () => path('M-88,-70 V-88 Q-88,-104 -72,-104 H72 Q88,-104 88,-88 V-70Z', '#dff1f3', `fill-opacity=".55" ${T}`);
/** The whole machine in one drawing. */
export const machineAll = () => machineBody() + clip('M-164,-542 h328 v262 h-328Z', machineBalls()) + machineFront() + g(...MACHINE.knob, machineKnob()) + machineFlap();
