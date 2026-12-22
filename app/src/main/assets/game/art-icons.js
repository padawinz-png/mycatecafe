// Icons, 100 x 100, plus the small scenery on the map.
import { INK, C, s, path, line, ell, rect, g, heart, paw, star, svg } from './art-base.js';
import { catHeadIcon } from './art-cats.js';
import { guest } from './art-people.js';
import { BARISTA } from './data.js';

const L = s(6), LT = s(4.5);
const ic = (body) => svg([0, 0, 100, 100], body);
const sub = (markup, x, y, w, h) => markup.replace(/ width="[^"]*" height="[^"]*">/, ` x="${x}" y="${y}" width="${w}" height="${h}">`);
const white = (d, w) => line(d, w, C.paper);
const CARAMEL = { base: '#f1b877', mark: '#c98548', pattern: 'none' };

export const ICON = {
  coin: () => ic(ell(50, 50, 42, 42, C.yellow, L) + paw(50, 53, 1.7, INK)),
  heart: () => ic(heart(50, 55, 2.35, C.red, s(2.7))),
  cat: () => ic(sub(catHeadIcon(CARAMEL), -4, 0, 108, 100)),
  helper: () => ic(`<svg x="4" y="0" width="92" height="100" viewBox="-46 -232 92 118">${guest(BARISTA).replace(/^<svg[^>]*>|<\/svg>$/g, '')}</svg>`),
  cup: () => ic(path('M16,38 H72 L64,82 Q44,90 24,82Z', C.paper, L) + line('M71,46 q22,2 -3,26', 6) + ell(44, 38, 28, 8, C.coffee, L) + line('M36,20 q-6,-7 0,-14 M52,20 q-6,-7 0,-14', 5)),
  sofa: () => ic(rect(20, 22, 60, 44, 13, C.paper, L) + rect(24, 50, 52, 24, 6, C.paper, L) + rect(8, 42, 20, 36, 9, C.paper, L) + rect(72, 42, 20, 36, 9, C.paper, L)),
  bag: () => ic(line('M34,40 V30 Q34,12 50,12 Q66,12 66,30 V40', 6) + path('M20,36 H80 L87,84 Q50,94 13,84Z', C.teal, L)),
  map: () => ic(path('M10,26 L36,14 L64,26 L90,14 V74 L64,86 L36,74 L10,86Z', C.lilac, L) + line('M36,14 V74 M64,26 V86', 6)),
  lock: () => ic(line('M34,46 V34 Q34,18 50,18 Q66,18 66,34 V46', 7) + rect(24, 44, 52, 40, 9, C.yellow, L) + ell(50, 62, 5, 5, INK, '')),
  fish: () => ic(g(47, 50, path('M-22,0 Q-4,-18 14,0 L28,-12 Q24,0 28,12 L14,0 Q-4,18 -22,0Z', C.blue, s(3.6)) + ell(-10, -2, 2.6, 2.6, INK, ''), 'scale(1.6)')),
  close: () => ic(line('M28,28 L72,72 M72,28 L28,72', 11)),
  closeW: () => ic(white('M28,28 L72,72 M72,28 L28,72', 12)),
  check: () => ic(white('M22,52 L42,72 L78,30', 12)),
  flip: () => ic(white('M50,16 V84', 6) + `<path d="M40,30 V72 L12,72Z M60,30 V72 L88,72Z" fill="${C.paper}"/>`),
  box: () => ic(path('M14,36 L24,20 H76 L86,36 V82 H14Z', C.paper, L) + line('M16,38 H84 M50,22 V38 M40,54 H60', 5)),
  plus: () => ic(white('M50,22 V78 M22,50 H78', 13)),
  bug: () => ic(line('M30,46 L14,36 M28,60 H10 M32,74 L16,86 M70,46 L86,36 M72,60 H90 M68,74 L84,86', 6) + ell(50, 30, 14, 13, C.red, L) + ell(50, 60, 23, 27, C.red, L) + line('M50,36 V86', 5) + ell(40, 56, 4, 4, INK, '') + ell(60, 56, 4, 4, INK, '') + ell(41, 72, 3.5, 3.5, INK, '') + ell(59, 72, 3.5, 3.5, INK, '')),
  smile: () => ic(ell(50, 52, 40, 38, C.yellow2, L) + ell(36, 46, 4.6, 5.4, INK, '') + ell(64, 46, 4.6, 5.4, INK, '') + line('M36,60 q14,13 28,0', 5.5) + ell(25, 58, 6, 4, C.blush, '') + ell(75, 58, 6, 4, C.blush, '')),
  gallery: () => ic(rect(8, 12, 84, 76, 9, C.paper, L) + sub(catHeadIcon({ ...CARAMEL }), 16, 16, 68, 66)),
  undo: () => ic(line('M30,22 L14,40 L32,54 M16,40 H60 Q84,42 84,62 Q84,82 58,82 H40', 9)),
  bolt: () => ic(path('M56,8 L20,56 H46 L40,92 L80,40 H53Z', C.yellow, L)),
  star: () => ic(star(50, 53, 42, C.yellow, L)),
  starOff: () => ic(star(50, 53, 42, '#f4e9d6', s(5).replace(INK, '#cdb9a0'))),
  zzz: () => ic(line('M14,46 H46 L14,84 H46 M62,14 H86 L62,42 H86', 9)),
  gift: () => ic(rect(16, 44, 68, 42, 5, C.coral, L) + rect(9, 30, 82, 18, 5, C.pink, L) + rect(42, 30, 16, 56, 0, C.yellow, LT) + line('M50,29 Q24,26 32,13 Q42,7 50,29 Q58,7 68,13 Q76,26 50,29', 5)),
  ball: () => ic(ell(50, 52, 36, 36, C.red, L) + line('M24,34 Q54,42 74,28 M16,58 Q50,72 84,54 M44,18 Q30,54 48,86', 4.5)),
  // recipes
  espresso: () => ic(ell(48, 82, 36, 9, C.paper, LT) + path('M24,42 L31,76 Q48,81 65,76 L72,42Z', C.paper, L) + line('M71,48 q20,2 -3,20', 5.5) + ell(48, 42, 24, 8, C.coffee, LT) + line('M40,26 q-5,-7 0,-14 M56,26 q-5,-7 0,-14', 4.5)),
  latte: () => ic(ell(50, 84, 36, 8, C.coral, LT) + path('M18,38 Q21,80 50,80 Q79,80 82,38Z', C.pink2, L) + ell(50, 38, 32, 13, '#cf9c70', LT) + heart(50, 40, .6, C.cream)),
  milk: () => ic(path('M34,34 V22 H66 V34 Q76,44 76,54 V84 Q76,90 70,90 H30 Q24,90 24,84 V54 Q24,44 34,34Z', C.paper, L) + rect(30, 10, 40, 14, 4, C.blue, LT) + paw(50, 66, 1.05, C.blue)),
  cupcake: () => ic(path('M22,54 L32,88 H68 L78,54Z', C.teal, L) + line('M42,62 l3,22 M58,62 l-3,22', 4) + path('M14,54 Q12,38 28,36 Q32,18 50,18 Q68,18 72,36 Q88,38 86,54 Q68,64 50,56 Q32,64 14,54Z', C.pink, L) + ell(50, 15, 8, 8, C.red, LT)),
  matcha: () => ic(path('M34,80 h32 v9 h-32Z', C.wood, LT) + path('M16,40 Q18,82 50,82 Q82,82 84,40Z', C.paper, L) + ell(50, 40, 34, 13, '#a9c388', LT) + line('M36,40 q8,-6 15,0 q7,5 14,-1', 4, '#dfe8c4')),
  taiyaki: () => ic(path('M8,50 Q26,20 62,34 L90,22 Q84,50 90,78 L62,66 Q26,80 8,50Z', '#dfa96c', L) + line('M42,38 q9,12 0,24 M57,40 q7,10 0,20', 4.5) + ell(25, 46, 4.6, 4.6, INK, '')),
  parfait: () => ic(ell(38, 28, 13, 13, C.cream, L) + ell(62, 28, 13, 13, C.lilac2, L) + path('M24,34 L42,76 H58 L76,34Z', '#e3f2f2', L) + path('M32,48 L37,60 H63 L68,48Z', C.red, LT) + ell(50, 88, 22, 5, C.paper, LT) + line('M50,76 V84', 7) + ell(50, 13, 7, 7, C.red, LT)),
  soda: () => ic(line('M58,34 L68,6', 6) + path('M28,34 L34,90 H66 L72,34Z', '#a9d6ae', L) + path('M26,34 Q28,16 50,16 Q72,16 74,34Z', C.cream, L) + ell(44, 58, 4, 4, C.paper, '') + ell(56, 70, 4, 4, C.paper, '') + ell(36, 17, 7, 7, C.red, LT)),
};
export const tree = (c, c2) => svg([-60, -150, 120, 165], ell(0, 0, 46, 8, INK, 'opacity=".16"') + rect(-9, -46, 18, 44, 4, C.wood, s(4)) + ell(0, -90, 48, 50, c, s(4)) + ell(-16, -106, 14, 9, c2, ''));
export const cloud = () => svg([0, 0, 200, 110], path('M30,100 Q4,96 10,72 Q16,54 40,56 Q44,18 84,18 Q112,18 122,42 Q156,30 166,58 Q196,62 188,86 Q184,100 166,100Z', C.paper, s(4)));
