// The cats: one head with a face for every mood, on four bodies (sit, loaf, walk, curl).
import { INK, C, s, path, line, ell, rect, g, limb, shadow, heart, star, mix, isDark, clip, svg } from './art-base.js';

const PALE = '#fff4e2', TEAR = '#a9d3e8';
/** Every face a cat can make. */
export const MOODS = ['neutral', 'happy', 'content', 'playful', 'love', 'surprised', 'hungry', 'sleepy', 'tired', 'grumpy', 'sad'];

// How far the ears turn outwards in each mood.
const EAR = { neutral: 3, blink: 3, asleep: 10, tired: 34, sleepy: 16, happy: 3, content: 8, grumpy: 22, hungry: 3, surprised: 0, playful: 3, sad: 42, love: 3 };

// ---------------------------------------------------------------- face

/** Colour behind each eye and the mouth, so the lines stay readable on dark fur. */
function lines(def) {
  const on = (c) => isDark(c) ? PALE : INK;
  const right = def.pattern === 'half' || def.pattern === 'eyepatch' ? def.mark : def.base;
  const muzzle = def.pattern === 'siamese' || def.pattern === 'tuxedo' ? def.mark : def.pattern === 'half' && isDark(def.mark) !== isDark(def.base) ? '#999999' : def.base;
  return { l: on(def.base), r: on(right), m: on(muzzle) };
}

/** Drawn around the middle of the eye line. `bx` is how far out the cheeks sit. */
function face(mood, def, bx) {
  const k = lines(def), X = 56, col = (d) => d < 0 ? k.l : k.r, shine = (d) => col(d) === INK ? '#fff' : INK;
  const eyes = (f) => [-1, 1].map((d) => g(d * X, 0, f(d, col(d)))).join('');
  const nose = path('M-9,11 H9 L0,20Z', k.m === INK ? INK : '#e8a79a', `stroke="${k.m === INK ? INK : '#e8a79a'}" stroke-width="3" stroke-linejoin="round"`);
  const smile = line('M-18,29 Q-8,38 0,24 Q8,38 18,29', 5.5, k.m);
  const blush = (o = .75, a = 19, b = 11) => ell(-bx, 24, a, b, C.blush, `opacity="${o}"`) + ell(bx, 24, a, b, C.blush, `opacity="${o}"`);
  const mouth = (d, inside) => path(d, '#8f4a48', '') + clip(d, inside) + path(d, 'none', s(5));
  const tear = (d) => path(d, TEAR, s(4));
  switch (mood) {
    case 'blink': return blush() + eyes((_, c) => line('M-13,2 H13', 6.5, c)) + nose + smile;
    case 'asleep': return blush(.8) + eyes((_, c) => line('M-18,0 Q0,13 18,0', 6.5, c)) + nose + smile;
    case 'happy': return blush(.95, 22, 13) + eyes((_, c) => line('M-19,8 Q0,-19 19,8', 7, c)) + nose + mouth('M-28,28 Q-14,34 0,26 Q14,34 28,28 C30,54 14,64 0,64 C-14,64 -30,54 -28,28Z', ell(0, 62, 18, 14, C.red, ''));
    case 'content': return blush(.95) + eyes((_, c) => line('M-20,-3 Q0,15 20,-3', 6.5, c)) + nose + line('M-23,27 Q-11,41 0,24 Q11,41 23,27', 5.5, k.m);
    case 'sleepy': return blush(.8) + eyes((_, c) => line('M-18,0 Q0,13 18,0', 6.5, c)) + tear('M94,-2 q-12,17 0,20 q12,-3 0,-20Z') + nose + mouth('M0,26 C22,26 27,44 24,58 C21,72 -21,72 -24,58 C-27,44 -22,26 0,26Z', ell(0, 68, 18, 15, C.red, ''));
    case 'tired': return blush(.4) + eyes((d, c) => path('M-13,0 H13 Q12,15 0,15 Q-12,15 -13,0Z', c, '') + line(`M-20,${d < 0 ? 3 : -3} L20,${d < 0 ? -3 : 3}`, 6.5, c) + line('M-12,27 Q0,33 12,27', 4, c)) + nose + line('M-15,36 Q-7,29 0,34 Q8,39 15,33', 5.5, k.m);
    // Bored rather than angry: half shut eyes that look away.
    case 'grumpy': return g(12, 0, blush(.35) + eyes((_, c) => path('M-19,-3 H19 C19,20 -19,20 -19,-3Z', '#fff', s(5)) + path('M1,-3 H18 C18,11 1,11 1,-3Z', INK, '') + line('M-25,-4 H25', 7.5, c)) + nose + line('M-19,35 H5 Q11,35 13,40', 6, k.m));
    case 'hungry': return blush() + eyes((d, c) => ell(0, 0, 17, 19, c, '') + ell(-5, -7, 6.5, 7, shine(d), '') + ell(6, 7, 3.5, 4, shine(d), '')) + nose + mouth('M-22,29 Q-10,35 0,26 Q10,35 22,29 C22,48 10,52 0,52 C-10,52 -22,48 -22,29Z', ell(0, 52, 15, 11, C.red, '')) + tear('M20,44 q-9,20 1,24 q11,-4 -1,-24Z');
    case 'surprised': return blush(.4) + eyes(() => ell(0, -2, 21, 23, '#fff', s(5)) + ell(0, -1, 7, 8, INK, '')) + nose + path('M0,28 C13,28 13,50 0,50 C-13,50 -13,28 0,28Z', '#8f4a48', s(5));
    case 'playful': return blush(.9) + g(-X, 0, ell(0, 0, 11, 12, k.l, '') + ell(-3, -4, 4, 4, shine(-1), '')) + g(X, 0, line('M17,-11 L-14,1 L17,12', 6.5, k.r)) + nose + path('M-1,33 H19 V46 Q19,56 9,56 Q-1,56 -1,46Z', C.red, s(5)) + line('M9,38 V46', 3) + line('M-20,29 Q-9,39 0,25 Q12,40 24,28', 5.5, k.m);
    case 'love': return blush(.95, 22, 13) + heart(-X, 2, 1.15, C.red, s(5)) + heart(X, 2, 1.15, C.red, s(5)) + nose + smile;
    case 'sad': return blush(.45) + eyes((d, c) => ell(0, 3, 14, 16, c, '') + ell(-4, -2, 5.5, 6, shine(d), '') + ell(5, 9, 4, 4, shine(d), '') + `<g transform="scale(${d} 1)">${line('M-17,-34 L17,-22', 5.5, c)}</g>`) + nose + line('M-15,38 Q0,25 15,38', 5.5, k.m) + tear('M-68,24 q-11,19 1,22 q11,-4 -1,-22Z');
    default: return blush() + eyes((_, c) => ell(0, 0, 8.5, 8.5, c, '')) + nose + smile;
  }
}

// ---------------------------------------------------------------- fur and accessories

/** Fur pattern on the head (`h`) or on the round body that is all head. */
function fur(def, h) {
  const m = def.mark, p = (d, f = m) => path(d, f, ''), y = h ? -92 : -152;
  switch (def.pattern) {
    case 'calico': return p(h ? 'M-160,-230 H-8 C-10,-170 -50,-130 -160,-112Z' : 'M-220,-320 H-20 C-22,-230 -70,-176 -230,-150Z') + p(h ? 'M160,-230 H30 C32,-176 66,-146 160,-126Z' : 'M230,-320 H40 C40,-240 80,-192 230,-166Z', def.mark2) + (h ? '' : ell(178, -26, 70, 60, m, ''));
    case 'tabby': return line(h ? 'M-24,-208 V-168 M0,-208 V-160 M24,-208 V-168' : 'M-28,-246 V-204 M0,-246 V-194 M28,-246 V-204', 12, m) + line(h ? 'M-142,-84 h26 M-138,-60 h22 M142,-84 h-26 M138,-60 h-22' : 'M-198,-110 h34 M-198,-82 h30 M198,-110 h-34 M198,-82 h-30', 10, m);
    case 'tuxedo': return p(h ? 'M0,-146 C10,-104 20,-88 38,-74 C86,-52 80,6 0,6 C-80,6 -86,-52 -38,-74 C-20,-88 -10,-104 0,-146Z' : 'M0,-212 C10,-164 20,-148 38,-134 C104,-104 116,10 0,10 C-116,10 -104,-104 -38,-134 C-20,-148 -10,-164 0,-212Z');
    case 'siamese': return ell(0, h ? -60 : -118, 44, 35, m, '');
    case 'cap': return p(h ? 'M-160,-260 H160 V-112 Q66,-142 0,-98 Q-66,-142 -160,-112Z' : 'M-230,-320 H230 V-170 Q84,-204 0,-160 Q-84,-204 -230,-170Z');
    case 'half': return p(h ? 'M0,-260 H160 V20 H0 Q14,-20 0,-50 Q-10,-100 4,-140 Q-6,-180 0,-260Z' : 'M0,-320 H230 V20 H0 Q16,-30 0,-70 Q-12,-140 4,-190 Q-6,-240 0,-320Z');
    case 'eyepatch': return ell(60, y - 2, 47, 46, m, '') + (h ? '' : ell(-176, -30, 56, 48, m, ''));
    case 'spots': return (h ? [[-74, -158, 17], [-22, -182, 13], [38, -168, 18], [96, -138, 12], [-112, -112, 11], [6, -136, 9]] : [[-120, -196, 20], [-52, -222, 15], [30, -210, 20], [104, -204, 14], [-166, -136, 13], [164, -120, 18], [150, -50, 14], [-158, -58, 16]]).map(([a, b, r]) => ell(a, b, r, r * .9, m, '')).join('');
    case 'stars': return (h ? [[-70, -158, 20], [26, -168, 25], [100, -116, 15], [-112, -40, 13]] : [[-112, -198, 22], [24, -212, 26], [128, -190, 17], [-166, -84, 17], [160, -70, 20]]).map(([a, b, r]) => star(a, b, r, m)).join('');
    case 'heart': return heart(0, h ? -160 : -208, 1.5, m);
    default: return '';
  }
}
const earColor = (def, d) => def.pattern === 'siamese' || def.pattern === 'cap' ? def.mark : def.pattern === 'calico' ? (d < 0 ? def.mark : def.mark2) : def.pattern === 'half' && d > 0 ? def.mark : def.base;
const tailColor = (def) => def.tail || (def.pattern === 'siamese' || def.pattern === 'calico' || def.pattern === 'half' ? def.mark : def.base);
const pawColor = (def) => def.pattern === 'siamese' || def.pattern === 'tuxedo' ? def.mark : def.base;

/** Hats and bows. `top` is the top of the head and `side` how far out the ears are. */
function wear(acc, top, side, eye, fs) {
  const w = s(5), at = (x, y, body, k = 2) => g(x, y, body, `scale(${k})`);
  switch (acc) {
    case 'bow': return at(side * .98, top + 26, `<g transform="rotate(18)">${path('M0,0 L-22,-14 Q-28,0 -22,14Z M0,0 L22,-14 Q28,0 22,14Z', C.red, w)}${ell(0, 0, 7, 7, C.pink, w)}</g>`, 1.8);
    case 'flower': return at(-side * 1.02, top + 26, [0, 72, 144, 216, 288].map((r) => `<circle cx="0" cy="-12" r="9" transform="rotate(${r})" fill="${C.paper}" ${w}/>`).join('') + ell(0, 0, 8, 8, C.yellow, w), 1.8);
    case 'glasses': return `<g fill="#fff" fill-opacity=".35" ${s(8)}><circle cx="${-56 * fs}" cy="${eye}" r="40"/><circle cx="${56 * fs}" cy="${eye}" r="40"/><path d="M${-56 * fs + 40},${eye - 4} q${56 * fs - 40},-12 ${112 * fs - 80},0" fill="none"/></g>`;
    case 'crown': return at(0, top + 4, path('M-26,8 L-30,-22 L-14,-7 L0,-28 L14,-7 L30,-22 L26,8Z', C.yellow, w) + ell(0, -2, 4.5, 4.5, C.red, ''));
    case 'chef': return at(0, top + 2, path('M-24,8 V-10 Q-46,-16 -38,-34 Q-28,-48 -14,-40 Q0,-56 14,-40 Q28,-48 38,-34 Q46,-16 24,-10 V8Z', C.paper, w) + line('M-24,-4 H24', 3.5));
    case 'santa': return at(0, top + 6, path('M-32,2 Q-22,-50 24,-42 Q48,-36 46,-14 Q34,-26 28,-20 L32,2Z', C.red, w) + rect(-38, -6, 76, 15, 7.5, C.paper, w) + ell(47, -10, 9, 9, C.paper, w));
    case 'wizard': return at(0, top + 4, path('M-26,2 Q-8,-24 2,-58 Q20,-26 26,2Z', C.lilac, w) + star(1, -18, 9, C.yellow) + ell(0, 4, 46, 8, C.lilac, w));
    case 'beret': return at(-10, top + 8, path('M-40,2 Q-44,-28 0,-30 Q46,-30 42,-6 Q38,6 0,6Z', C.red, w) + line('M4,-30 v-8', 5));
    case 'halo': return ell(0, top - 44, 62, 17, 'none', `stroke="${INK}" stroke-width="26"`) + ell(0, top - 44, 62, 17, 'none', `stroke="${C.yellow}" stroke-width="10"`);
    case 'leaf': return at(4, top + 4, line('M0,2 Q-4,-12 0,-20', 5) + path('M0,-18 Q-30,-20 -30,-40 Q-6,-42 0,-18Z M0,-18 Q26,-18 30,-36 Q8,-42 0,-18Z', C.leaf, w));
    default: return '';
  }
}
const collar = (acc, w, flat) => acc === 'bell' ? line(`M${-w},-6 Q0,8 ${w},-6`, 13) + line(`M${-w},-6 Q0,8 ${w},-6`, 6, C.red) + ell(0, 7, 7, 7, C.yellow, s(3.4))
  : acc === 'scarf' ? (flat ? '' : path('M8,2 L23,-1 L27,25 L10,27Z', C.red, s(3.6))) + path(`M${-w - 3},-13 Q0,7 ${w + 3},-13 L${w + 4},1 Q0,21 ${-w - 4},1Z`, C.red, s(3.6)) : '';

// ---------------------------------------------------------------- head and bodies

const HEAD = 'M-132,-88 C-142,-172 -92,-206 0,-206 C92,-206 142,-172 132,-88 C126,-20 76,0 0,0 C-76,0 -126,-20 -132,-88Z';
const LOAF = 'M-195,-70 C-200,-150 -160,-205 -112,-228 C-76,-245 76,-245 112,-228 C160,-205 196,-140 194,-70 C194,-14 150,0 0,0 C-150,0 -195,-14 -195,-70Z';
const EAR_SHAPE = 'M-46,14 L30,-88 Q42,-100 49,-85 L56,22Z';
const HK = .379, LK = .34;

/** Ears, outline, fur and face. (0,0) is the bottom of the head, or the ground for the loaf. */
function skull(def, mood, h, line2 = '') {
  const shape = h ? HEAD : LOAF, a = EAR[mood] ?? 3, top = h ? -156 : -196, side = h ? 75 : 86, eye = h ? -92 : -150, fs = h ? 1.2 : 1.16, o = `stroke="${INK}" stroke-width="21" stroke-linejoin="round"`;
  const ears = (f) => [-1, 1].map((d) => `<g transform="translate(${d * side} ${top}) rotate(${d * a}) scale(${d} 1)">${f(d)}</g>`).join('');
  const q = a > 25 ? 8 : 0, wx = h ? 114 : 166, wy = h ? -82 : -130;
  return ears(() => path(EAR_SHAPE, INK, o)) + path(shape, INK, o)
    + ears((d) => path(EAR_SHAPE, earColor(def, d), '') + path('M4,-12 L32,-64 L40,-6Z', C.blush, 'opacity=".85"'))
    + path(shape, def.base, '') + clip(shape, fur(def, h)) + line2
    + line(`M${-wx},${wy} l-44,${q - 6} M${-wx},${wy + 18} l-42,${q + 8} M${wx},${wy} l44,${q - 6} M${wx},${wy + 18} l42,${q + 8}`, 5)
    + g(0, eye, face(mood, def, h ? 78 : 92), `scale(${fs})`) + wear(def.acc, h ? -204 : -240, side, eye, fs);
}
const headAt = (def, mood, x, y, t = '') => g(x, y, skull(def, mood, true), `${t} scale(${HK})`);

/** -1 while drawing a sprite that will be shown mirrored, so that its letters still read the right way. */
let facing = 1;
const zed = (x, y, k) => g(x, y, line('M-14,-16 H14 L-14,16 H14', 8), `scale(${k * facing} ${k})`);
const spark = (x, y, k) => g(x, y, path('M0,-24 Q4,-4 24,0 Q4,4 0,24 Q-4,4 -24,0 Q-4,-4 0,-24Z', C.yellow, s(5.5)), `scale(${k})`);
/** Small signs that float around the cat. */
const FX = {
  happy: () => spark(-196, -292, 1) + spark(-236, -236, .6) + spark(178, -306, .8),
  content: () => heart(-178, -286, .95, C.red, s(6)) + heart(-214, -240, .6, C.red, s(6)) + line('M182,-272 q14,-16 28,0 q14,16 28,0 M196,-244 q10,-12 20,0 q10,12 20,0', 6),
  love: () => heart(-184, -290, 1.1, C.red, s(6)) + heart(182, -304, .8, C.red, s(6)) + heart(222, -250, .6, C.red, s(6)),
  sleepy: () => zed(176, -300, .8) + zed(218, -338, 1.05) + zed(264, -376, 1.3),
  tired: () => line('M-212,-222 q-22,-14 -10,-32 q14,-16 28,-4 q8,-18 28,-8 q18,12 4,28', 6) + path('M172,-262 q-19,28 0,33 q19,-5 0,-33Z', TEAR, s(5.5)),
  grumpy: () => [0, 1, 2].map((i) => ell(176 + i * 32, -296, 9, 9, INK, '')).join(''),
  surprised: () => line('M182,-262 L200,-296 M210,-240 L244,-258 M-182,-262 L-200,-296 M-210,-240 L-244,-258', 7),
};
FX.asleep = FX.sleepy;
const fx = (mood, x, y, k) => FX[mood] ? g(x, y, FX[mood](), `scale(${k})`) : '';

const TAIL = { happy: 'M178,-50 C250,-60 262,-150 226,-206', playful: 'M178,-50 C250,-60 262,-150 226,-206', love: 'M178,-50 C250,-60 262,-150 226,-206', hungry: 'M178,-40 C250,-40 250,-110 214,-130', surprised: 'M176,-60 L250,-180', tired: 'M165,-22 C200,-4 226,-8 246,-16', sad: 'M165,-22 C200,-4 226,-8 246,-16', sleepy: 'M170,-16 C230,8 262,-20 240,-46', grumpy: 'M172,-30 C230,-10 236,-70 272,-60' };
const SQUASH = { tired: 'scale(1.06 .86)', happy: 'scale(.97 1.05)', sleepy: 'rotate(-3)' };

/** The cat lying down as one round shape. */
function loaf(def, mood) {
  const d = TAIL[mood] || 'M176,-36 C236,-24 252,-70 226,-98';
  const feet = def.acc === 'bell' || def.acc === 'scarf' ? '' : line('M-66,-3 Q-68,-34 -44,-34 Q-20,-34 -20,-3 M20,-3 Q20,-34 44,-34 Q68,-34 66,-3', 8);
  return shadow(4, 74, -1) + g(0, 0, `<g transform="${SQUASH[mood] || ''}">${limb(d, tailColor(def), 28, 10)}${skull(def, mood, false, feet)}${def.acc === 'bell' || def.acc === 'scarf' ? g(0, -20, collar(def.acc, 44, true), 'scale(2.6)') : ''}</g>`, `scale(${LK})`) + fx(mood, 0, 0, LK);
}

// Marks on the smaller bodies.
const BODY = {
  sit: { d: 'M-32,-56 C-46,-34 -48,-8 -38,-1 Q0,3 38,-1 C48,-8 46,-34 32,-56Z', stripes: 'M30,-34 l20,-3 M34,-22 l18,-1', patch: 'M10,-60 H60 V-24 Q20,-24 10,-60Z', half: 'M0,-70 H60 V10 H0Z', dots: [[28, -34, 6], [-30, -20, 7], [30, -12, 5]], bib: [0, -24, 17, 28] },
  walk: { d: 'M-54,-50 C-50,-76 40,-80 56,-54 C64,-32 56,-14 34,-13 H-32 C-54,-14 -58,-34 -54,-50Z', stripes: 'M14,-80 v20 M28,-78 v20 M42,-74 v18', patch: 'M10,-90 H70 V-40 Q24,-40 10,-90Z', half: 'M14,-90 H70 V0 H14Z', dots: [[24, -56, 7], [42, -40, 6], [18, -32, 5]] },
  curl: { d: 'M-60,-24 C-60,-62 60,-70 64,-24 C64,-4 44,0 0,0 C-44,0 -60,-4 -60,-24Z', stripes: 'M28,-60 v18 M41,-56 v18 M53,-46 v15', patch: 'M20,-70 H80 V-20 Q34,-22 20,-70Z', half: 'M22,-70 H80 V10 H22Z', dots: [[40, -44, 7], [52, -24, 6], [32, -22, 5]] },
};
function body(def, pose) {
  const b = BODY[pose], m = def.mark;
  const marks = { tabby: () => line(b.stripes, 4.2, m), calico: () => path(b.patch, def.mark2, ''), half: () => path(b.half, m, ''), eyepatch: () => ell(b.dots[0][0] + 6, b.dots[0][1], 17, 14, m, ''),
    spots: () => b.dots.map(([x, y, r]) => ell(x, y, r, r * .9, m, '')).join(''), stars: () => b.dots.map(([x, y, r]) => star(x, y, r + 2, m)).join(''), tuxedo: () => b.bib ? ell(...b.bib, m, '') : '' }[def.pattern];
  return path(b.d, def.base, '') + (marks ? clip(b.d, marks()) : '') + path(b.d, 'none', s(4));
}
function sit(def, mood) {
  const low = mood === 'tired' || mood === 'sad', up = mood === 'happy' || mood === 'playful' || mood === 'love', y = low ? -38 : -44;
  return shadow(4, 50, -1) + limb(up ? 'M34,-10 C62,-8 66,-40 54,-60' : low ? 'M34,-7 C52,-2 62,-4 70,-7' : 'M36,-8 C62,-4 70,-22 60,-38', tailColor(def), 11) + body(def, 'sit')
    + line('M-17,-1 Q-17,-13 -8,-13 Q0,-13 0,-1 Q0,-13 8,-13 Q17,-13 17,-1', 3.4) + g(0, y + 3, collar(def.acc, 26)) + headAt(def, mood, 0, y, mood === 'sleepy' ? 'rotate(-4)' : '') + fx(mood, 0, y + 6, .335);
}
function walk(def, mood, step) {
  const leg = (x, d) => path(`M${x - 9},-26 L${x - 9 + d},-3 Q${x - 9 + d},0 ${x - 5 + d},0 H${x + 6 + d} Q${x + 10 + d},0 ${x + 10 + d},-3 L${x + 10},-26Z`, pawColor(def));
  const low = mood === 'tired' || mood === 'sad' || mood === 'grumpy';
  return shadow(4, 62, -1) + limb(low ? 'M50,-36 C70,-34 74,-22 84,-20' : `M50,-46 C72,-54 62,-84 ${74 + step},-94`, tailColor(def), 12) + leg(-20, -step) + leg(40, step) + body(def, 'walk') + leg(-36, step) + leg(22, -step)
    + g(-32, -27, collar(def.acc, 28)) + headAt(def, mood, -32, low ? -24 : -30) + fx(mood, -32, -24, .335);
}
const curl = (def) => shadow(0, 66, -1) + limb('M54,-12 C76,-8 80,-24 70,-32', tailColor(def), 11) + body(def, 'curl') + headAt(def, 'asleep', -16, -5, 'rotate(-5)') + fx('asleep', -14, 4, .335);

const SCALE = .98;
/** Sprites are drawn with (0,0) at the ground below the cat. Poses: sit, loaf, walk1, walk2, sleep. */
export const CAT_BOX = [-105, -190, 210, 205];
export function cat(def, pose = 'sit', mood = 'neutral', mirrored = false) {
  facing = mirrored ? -1 : 1;
  const b = pose === 'sleep' ? curl(def) : pose === 'walk1' ? walk(def, mood, 6) : pose === 'walk2' ? walk(def, mood, -6) : pose === 'loaf' ? loaf(def, mood) : sit(def, mood);
  return svg(CAT_BOX, `<g transform="scale(${SCALE})">${b}</g>`);
}
/** The picture used in menus: the round cat, cropped close. */
export const catPortrait = (def, mood = 'neutral') => { facing = 1; return svg([-102, -142, 204, 150], loaf(def, mood)); };
export const catHeadIcon = (def, mood = 'neutral') => svg([-190, -330, 380, 350], skull(def, mood, true));
export const mysteryCat = () => { const o = `stroke="#cdb9a0" stroke-width="14" stroke-linejoin="round"`, ear = [-1, 1].map((d) => `<g transform="translate(${d * 75} -156) rotate(${d * 3}) scale(${d} 1)">${path(EAR_SHAPE, '#ecdcc0', o)}</g>`).join('');
  return svg([-190, -270, 380, 290], `${ear}${path(HEAD, '#ecdcc0', o)}${ear.replaceAll(o, '')}${line('M-30,-124 Q-28,-154 2,-154 Q32,-152 32,-124 Q32,-104 2,-94 V-78', 19, C.paper)}${ell(2, -46, 12, 12, C.paper, '')}`); };
