// The people: the barista and the customers. Big round heads, dot eyes, small bodies.
import { INK, C, s, S, path, line, ell, rect, g, limb, shadow, clip, mix, isDark, svg } from './art-base.js';

// Measurements: head half width and height, head centre, shoulders, waist and hem.
const HW = 52, HH = 49, HY = -222, NW = 20, SY = -174, SW = 42, WA = 46, WY = -120, HE = 58, HEM = -42, AW = 20;
/** Scales a path written in head units, where the head reaches from -1 to 1. */
const fit = (d) => d.replace(/(-?[\d.]+),(-?[\d.]+)/g, (_, a, b) => `${(a * HW).toFixed(1)},${(b * HH + HY).toFixed(1)}`);
const FACE = 'M-1,0 C-1.02,-1.1 -.5,-1.02 0,-1.02 C.5,-1.02 1.02,-1.1 1,0 C.98,.75 .6,1 0,1 C-.6,1 -.98,.75 -1,0Z';

// Hair: `front` lies over the face, `back` behind the head.
const HAIR = {
  bun: { front: 'M-1.04,.12 C-1.1,-1.12 -.5,-1.2 0,-1.2 C.5,-1.2 1.1,-1.12 1.04,.12 C.94,-.2 .84,-.42 .78,-.58 C.35,-.5 -.1,-.6 -.35,-.82 C-.5,-.5 -.9,-.3 -1.04,.12Z', knots: [[.06, -1.42, .4]] },
  curly: { front: 'M-1.04,-.05 C-1.3,-.2 -1.2,-.6 -1,-.62 C-1.04,-.95 -.72,-1.12 -.5,-1.05 C-.38,-1.36 0,-1.38 .12,-1.2 C.35,-1.38 .72,-1.24 .74,-.98 C1.02,-.96 1.16,-.64 1.02,-.44 C1.2,-.28 1.1,-.07 1.02,-.05 C.96,-.22 .9,-.34 .78,-.4 C.5,-.36 .42,-.5 .26,-.47 C0,-.4 -.17,-.56 -.34,-.45 C-.6,-.36 -.88,-.4 -1.04,-.05Z' },
  long: { front: 'M-1.05,.1 C-1.1,-1.02 -.6,-1.16 0,-1.16 C.6,-1.16 1.1,-1.02 1.05,.1 C.97,-.1 .92,-.25 .88,-.38 Q0,-.16 -.88,-.38 C-.92,-.25 -.97,-.1 -1.05,.1Z', back: 'M-1.14,-.1 C-1.18,-1.32 1.18,-1.32 1.14,-.1 L1.22,1.05 Q1,1.3 .72,1.12 L-.72,1.12 Q-1,1.3 -1.22,1.05Z' },
  short: { front: 'M-1.04,.02 C-1.14,-1 -.6,-1.22 -.05,-1.2 C.6,-1.24 1.14,-.96 1.04,.02 C.98,-.14 .94,-.28 .9,-.44 C.6,-.42 .3,-.56 .12,-.76 C-.1,-.5 -.5,-.4 -.9,-.42 C-.94,-.28 -.98,-.14 -1.04,.02Z' },
  bald: { front: 'M-1.03,.08 C-1.14,-.1 -1.12,-.42 -.94,-.52 C-.9,-.32 -.94,-.1 -1.03,.08Z M1.03,.08 C1.14,-.1 1.12,-.42 .94,-.52 C.9,-.32 .94,-.1 1.03,.08Z' },
  pony: { front: 'M-1.04,.08 C-1.1,-1.08 -.5,-1.18 0,-1.18 C.5,-1.18 1.1,-1.08 1.04,.08 C.96,-.14 .9,-.3 .84,-.46 C.5,-.34 .1,-.42 -.1,-.7 C-.4,-.4 -.7,-.34 -.86,-.34 C-.92,-.2 -.98,-.06 -1.04,.08Z', back: 'M.6,-1 C1.5,-1.3 1.8,-.4 1.5,.5 C1.4,.8 1.2,.9 1.1,.7 C1.2,.2 1.1,-.2 .7,-.4Z' },
  puffs: { front: 'M-1.04,-.02 C-1.08,-1.06 -.5,-1.14 0,-1.14 C.5,-1.14 1.08,-1.06 1.04,-.02 C.98,-.2 .92,-.36 .84,-.5 Q0,-.92 -.84,-.5 C-.92,-.36 -.98,-.2 -1.04,-.02Z', knots: [[-.86, -1.12, .46], [.86, -1.12, .46]] },
};

function face(def, mood) {
  const X = HW * .33, Y = HH * .12, ink = isDark(def.skin) ? '#3f2e2e' : INK, line2 = (d, w) => line(d, w, ink);
  const eyes = mood === 'happy' ? line2(`M${-X - 6},${Y + 3} q6,-9 12,0 M${X - 6},${Y + 3} q6,-9 12,0`, 3.4) : mood === 'blink' ? line2(`M${-X - 5},${Y} h10 M${X - 5},${Y} h10`, 3.2) : ell(-X, Y, 4.4, 4.8, ink, '') + ell(X, Y, 4.4, 4.8, ink, '');
  const mouth = mood === 'happy' ? path('M-9,17 H9 Q9,30 0,30 Q-9,30 -9,17Z', '#a4544f', s(3)) : line2('M-7,18 q7,6 14,0', 3);
  const blush = ell(-HW * .62, HH * .37, 8.5, 5.4, C.blush, 'opacity=".75"') + ell(HW * .62, HH * .37, 8.5, 5.4, C.blush, 'opacity=".75"');
  const glasses = def.glasses ? `<g fill="none" ${s(3)}><circle cx="${-X}" cy="${Y}" r="13"/><circle cx="${X}" cy="${Y}" r="13"/><path d="M${-X + 13},${Y - 1} q${X - 13},-4 ${2 * (X - 13)},0"/></g>` : '';
  const freckles = def.freckles ? [[-26, 13], [-20, 17], [20, 13], [26, 17]].map(([x, y]) => ell(x, y, 1.4, 1.4, '#b9704f', '')).join('') : '';
  const tash = def.beard === 'tash' ? path('M0,13 Q-7,8 -17,17 Q-8,23 0,17 Q8,23 17,17 Q7,8 0,13Z', def.hairColor, s(2.6)) : '';
  return g(0, HY, blush + eyes + (def.beard === 'tash' ? '' : mouth) + tash + freckles + glasses);
}
const cup = () => path('M-15,-20 H15 L11,4 Q0,7 -11,4Z', C.paper, s(3.4)) + line('M14,-15 q13,1 1,13', 3.4) + ell(0, -20, 15, 4, C.coffee, s(3)) + line('M-5,-33 q-5,-7 0,-14 M6,-33 q-5,-7 0,-14', 2.8);
const trunk = (b, h) => `M${-NW},${SY} C${-SW * .8},${SY + 2} ${-SW},${SY + 8} ${-SW},${SY + 26} L${-WA},${WY} L${-b},${h} Q0,${h + 7} ${b},${h} L${WA},${WY} L${SW},${SY + 26} C${SW},${SY + 8} ${SW * .8},${SY + 2} ${NW},${SY} Q0,${SY + 9} ${-NW},${SY}Z`;

function clothes(def) {
  const top = def.top, wide = HE;
  const neck = (c) => path(`M${-NW + 1},${SY + 1} L0,${WY - 8} L${NW - 1},${SY + 1} Q0,${SY + 9} ${-NW + 1},${SY + 1}Z`, c, s(3.2));
  switch (def.wear) {
    case 'apron': return path(trunk(wide, HEM), top) + path(`M${-SW * .55},${SY + 30} Q0,${SY + 35} ${SW * .55},${SY + 30} L${WA * .98},${WY + 4} L${HE * .86},${HEM - 6} Q0,${HEM + 1} ${-HE * .86},${HEM - 6} L${-WA * .98},${WY + 4}Z`, C.teal) + line(`M${-SW * .55},${SY + 30} L${-NW - 3},${SY + 3} M${SW * .55},${SY + 30} L${NW + 3},${SY + 3}`, 5) + rect(-19, WY + 25, 38, 25, 6, '#bfe6da', s(3.2));
    case 'coat': { const d = trunk(54, HEM); return path(d, top, '') + clip(d, rect(-90, HEM - 11, 180, 24, 0, mix(top, INK, .18), '')) + path(d, 'none') + line(`M-54,${HEM - 11} Q0,${HEM - 4} 54,${HEM - 11}`, 3.2); }
    case 'skirt': return path(`M${-WA},${WY - 4} L${-HE - 2},${HEM} Q0,${HEM + 7} ${HE + 2},${HEM} L${WA},${WY - 4}Z`, def.skirt) + path(trunk(WA + 8, WY + 14), top) + neck(C.cream) + line(`M0,${WY - 8} V${WY + 16}`, 3.2);
    case 'dress': return path(trunk(HE + 2, HEM), top) + line(`M${-WA},${WY + 2} Q0,${WY + 9} ${WA},${WY + 2}`, 3.4) + [-20, 6, 30].map((x, i) => ell(x, WY + 34 + (i % 2) * 16, 3.6, 3.6, C.cream, '')).join('');
    case 'hoodie': return path(trunk(50, HEM - 8), top) + line(`M-8,${SY + 10} v20 M8,${SY + 10} v20`, 3) + path(`M-22,${WY + 48} L-14,${WY + 22} H14 L22,${WY + 48}Z`, mix(top, '#ffffff', .3), s(3.2));
    default: return path(trunk(50, HEM - 8), top) + neck(C.cream) + line(`M-48,${HEM - 17} Q0,${HEM - 10} 48,${HEM - 17}`, 3.2);
  }
}

/** Poses: stand, walk1, walk2, seat (waiting) and drink. (0,0) is the ground, or the seat when sitting. */
function person(def, pose, mood) {
  const seated = pose === 'seat' || pose === 'drink', hair = HAIR[def.hair] || {}, dy = seated ? 34 : 0;
  const foot = (x, y) => { const d = Math.sign(x); return path(`M${x - d * 11},${y} H${x + d * 17} Q${x + d * 20},${y - 14} ${x + d * 3},${y - 15} H${x - d * 11}Z`, def.shoe); };
  const legs = seated ? [-17, 17].map((x) => limb(`M${x},-8 V30`, def.leg, 18) + foot(x, 44)).join('')
    : [-17, 17].map((x) => { const up = pose === (x < 0 ? 'walk1' : 'walk2') ? 10 : 0; return limb(`M${x},${HEM - 8} V${-12 - up}`, def.leg, 18) + foot(x, -up); }).join('');
  const back = (hair.back ? path(fit(hair.back), def.hairColor) : '') + (hair.knots || []).map(([x, y, r]) => ell(x * HW, y * HH + HY, r * HW, r * HH * .95, def.hairColor)).join('')
    + (def.hijab ? path(fit('M-1.16,-.1 C-1.2,-1.4 1.2,-1.4 1.16,-.1 C1.16,.6 1.04,1.1 .9,1.3 L-.9,1.3 C-1.04,1.1 -1.16,.6 -1.16,-.1Z'), def.hijab) : '');
  const beard = def.beard === 'full' ? path(fit('M-1,0 C-.98,.75 -.6,1.06 0,1.06 C.6,1.06 .98,.75 1,0 C.86,.3 .6,.3 .4,.2 Q0,.12 -.4,.2 C-.6,.3 -.86,.3 -1,0Z'), def.hairColor) : '';
  const veil = def.hijab ? path(`${fit('M-1.1,.3 C-1.2,-1.22 -.5,-1.24 0,-1.24 C.5,-1.24 1.2,-1.22 1.1,.3 C1,.9 .5,1.16 0,1.2 C-.5,1.16 -1,.9 -1.1,.3Z')} ${fit('M-.8,.1 C-.8,.7 -.4,.86 0,.88 C.4,.86 .8,.7 .8,.1 C.8,-.6 .4,-.74 0,-.74 C-.4,-.74 -.8,-.6 -.8,.1Z')}`, def.hijab, `${S} fill-rule="evenodd"`) : '';
  const hat = def.hat === 'beanie' ? path(fit('M-1.04,-.36 C-1.06,-1.3 -.4,-1.46 0,-1.46 C.4,-1.46 1.06,-1.3 1.04,-.36Z'), def.hatColor) + path(fit('M-1.1,-.3 Q0,-.62 1.1,-.3 L1.08,-.66 Q0,-.98 -1.08,-.66Z'), mix(def.hatColor, '#ffffff', .35)) + ell(0, HY - HH * 1.5, 11, 10, C.cream) : '';
  const scarf = def.scarf ? path(`M-30,${SY - 9} Q0,${SY + 9} 30,${SY - 9} L33,${SY + 9} Q0,${SY + 28} -33,${SY + 9}Z`, def.scarf) + path(`M-24,${SY + 16} L-8,${SY + 21} L-11,${SY + 66} H-28Z`, def.scarf) : '';
  const ay = SY + 15, ax = SW - 7, hand = (x, y) => ell(x, y, 10.5, 10.5, def.skin, s(3.6)), arm = (d) => limb(d, def.sleeve || def.top, AW - 2, 4);
  let arms;
  if (pose === 'drink' || pose === 'serve') arms = arm(`M${-ax},${ay} L${-ax - 17},${ay + 27} L${-WA + 4},${WY + 4}`) + hand(-WA + 6, WY + 6) + arm(`M${ax},${ay} L${ax + 18},${ay + 36} L${ax + 30},${ay + 22}`) + g(ax + 36, ay + 10, cup()) + hand(ax + 33, ay + 19);
  else if (seated) arms = arm(`M${-ax},${ay} L${-ax - 11},${ay + 42} L-20,${ay + 56}`) + arm(`M${ax},${ay} L${ax + 11},${ay + 42} L20,${ay + 56}`) + hand(-11, ay + 57) + hand(11, ay + 57);
  else { const k = pose === 'walk1' ? 8 : pose === 'walk2' ? -8 : 0; arms = arm(`M${-ax},${ay} L${-ax - 13},${ay + 34} L${-ax - 12},${ay + 58 - k}`) + hand(-ax - 12, ay + 62 - k) + arm(`M${ax},${ay} L${ax + 13},${ay + 34} L${ax + 12},${ay + 58 + k}`) + hand(ax + 12, ay + 62 + k); }
  const upper = back + clothes(def) + path(fit(FACE), def.skin) + beard + face(def, mood) + (hair.front && !def.hijab ? path(fit(hair.front), def.hairColor) : '') + veil + hat + scarf + arms;
  return seated ? g(0, dy, upper) + legs : shadow(0, 52, 0, 8) + legs + upper;
}

const K = .72;
export const PERSON_BOX = [-80, -232, 160, 272];
export const guest = (def, pose = 'stand', mood = 'neutral') => svg(PERSON_BOX, `<g transform="scale(${K})">${person(def, pose, mood)}</g>`);
