// All game art, drawn as SVG strings in the "sticker" style: thick plum outlines, soft gradients.
// Units: one floor tile is 100 x 100. For furniture, (0,0) is the bottom left of its footprint and up is negative.

export const INK = '#5b2a4c';
const S = `stroke="${INK}" stroke-width="7" stroke-linejoin="round" stroke-linecap="round"`;
const s = (w) => `stroke="${INK}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;

let gid = 0;
function grad(a, b) {
  const id = `g${gid++}`;
  return [`<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`, `url(#${id})`];
}
const shadow = (cx, rx, cy = -4) => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="9" fill="${INK}" opacity=".16"/>`;
const rect = (x, y, w, h, r, fill, extra = S) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}" ${extra}/>`;
const ell = (x, y, rx, ry, fill, extra = S) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${fill}" ${extra}/>`;
const path = (d, fill, extra = S) => `<path d="${d}" fill="${fill}" ${extra}/>`;
const line = (d, color, w) => `<path d="${d}" fill="none" stroke="${color}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const heart = (x, y, k, fill, extra = '') => `<path transform="translate(${x} ${y}) scale(${k})" d="M0,16 C-30,-4 -18,-24 -6,-18 Q-1,-16 0,-10 Q1,-16 6,-18 C18,-24 30,-4 0,16Z" fill="${fill}" ${extra}/>`;
const paw = (x, y, k, fill, extra = '') => `<g transform="translate(${x} ${y}) scale(${k})" fill="${fill}" ${extra}><ellipse cx="0" cy="6" rx="10" ry="8"/><circle cx="-12" cy="-3" r="4.5"/><circle cx="-5" cy="-11" r="4.5"/><circle cx="5" cy="-11" r="4.5"/><circle cx="12" cy="-3" r="4.5"/></g>`;
const face = (x, y, k = 1) => `<g transform="translate(${x} ${y}) scale(${k})"><circle cx="-13" cy="0" r="4" fill="${INK}"/><circle cx="13" cy="0" r="4" fill="${INK}"/><path d="M-6,5 Q0,11 6,5" fill="none" ${s(3.5)}/></g>`;

const svg = (box, body) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${box.join(' ')}" width="${box[2]}" height="${box[3]}">${body}</svg>`;

// ---------------------------------------------------------------- cats

const HEAD = 'M-60,-18 L-55,-76 Q-52,-91 -40,-82 L-19,-63 Q0,-67 19,-63 L40,-82 Q52,-91 55,-76 L60,-18 Q66,18 53,35 Q37,54 0,54 Q-37,54 -53,35 Q-66,18 -60,-18 Z';

function eyes(def, mood, cy = 6) {
  if (mood === 'closed') return line(`M-39,${cy + 4} Q-28,${cy + 14} -17,${cy + 4} M17,${cy + 4} Q28,${cy + 14} 39,${cy + 4}`, INK, 6);
  if (mood === 'happy') return line(`M-39,${cy + 6} Q-28,${cy - 9} -17,${cy + 6} M17,${cy + 6} Q28,${cy - 9} 39,${cy + 6}`, INK, 6);
  const c = def.eye || ['#4a2a6b', '#b57be0'];
  const [g, u] = grad(c[0], c[1]);
  return g + [-28, 28].map((x) => `<ellipse cx="${x}" cy="${cy}" rx="14" ry="16" fill="${u}" ${s(4)}/><ellipse cx="${x}" cy="${cy}" rx="6" ry="9" fill="#2b1436" opacity=".55"/><circle cx="${x + 5}" cy="${cy - 6}" r="5" fill="#fff"/><circle cx="${x - 5}" cy="${cy + 7}" r="2.8" fill="#fff"/>`).join('');
}

function headPattern(def) {
  const m = def.mark;
  switch (def.pattern) {
    case 'tabby': return line('M-13,-66 V-44 M0,-68 V-40 M13,-66 V-44', m, 7) + line('M-64,14 L-46,17 M-64,28 L-46,27 M64,14 L46,17 M64,28 L46,27', m, 5);
    case 'calico': return `<path d="M-80,-100 H-12 Q-18,-20 -80,-12Z" fill="${m}"/><path d="M80,-100 H10 Q14,-22 80,-10Z" fill="${def.mark2}"/>`;
    case 'siamese': return `<path d="M-80,-100 H-28 Q-30,-52 -80,-30Z M80,-100 H28 Q30,-52 80,-30Z" fill="${m}"/><ellipse cx="0" cy="30" rx="30" ry="22" fill="${m}"/>`;
    case 'tuxedo': return `<path d="M0,2 Q10,12 27,20 Q34,58 0,60 Q-34,58 -27,20 Q-10,12 0,2Z" fill="${m}"/>`;
    case 'cap': return `<path d="M-80,-100 H80 V-24 Q30,-34 0,-6 Q-30,-34 -80,-24Z" fill="${m}"/>`;
    case 'spots': return [[-34, -44, 9], [-8, -50, 7], [22, -46, 10], [46, -16, 7], [-50, -12, 7], [6, -28, 6]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${m}"/>`).join('');
    case 'half': return `<path d="M0,-100 H90 V80 H0Z" fill="${m}"/>`;
    case 'eyepatch': return `<ellipse cx="29" cy="2" rx="27" ry="28" fill="${m}"/>`;
    case 'stars': return [[-32, -42, .7], [12, -46, .9], [44, -18, .6], [-48, 26, .5]].map(([x, y, k]) => star(x, y, 11 * k, m)).join('');
    case 'heart': return heart(0, -40, .75, m);
    default: return '';
  }
}
export const star = (x, y, r, fill, extra = '') => {
  let d = '';
  for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r * .5 : r; d += `${i ? 'L' : 'M'}${(x + q * Math.cos(a)).toFixed(1)},${(y + q * Math.sin(a)).toFixed(1)}`; }
  return `<path d="${d}Z" fill="${fill}" ${extra}/>`;
};

function accessory(a) {
  switch (a) {
    case 'bow': return `<g transform="translate(38 -66) rotate(18)">${path('M0,0 L-22,-14 Q-28,0 -22,14Z M0,0 L22,-14 Q28,0 22,14Z', '#ff7a9e', s(5))}<circle r="7" fill="#ffd0dc" ${s(5)}/></g>`;
    case 'flower': return `<g transform="translate(-40 -62)">${[0, 72, 144, 216, 288].map((r) => `<circle cx="0" cy="-12" r="9" transform="rotate(${r})" fill="#fff" ${s(4)}/>`).join('')}<circle r="8" fill="#ffd34d" ${s(4)}/></g>`;
    case 'glasses': return `<g fill="#fff" fill-opacity=".25" ${s(5)}><circle cx="-28" cy="6" r="22"/><circle cx="28" cy="6" r="22"/><path d="M-6,4 Q0,-1 6,4" fill="none"/></g>`;
    case 'crown': return `<g transform="translate(0 -66)">${path('M-26,8 L-30,-24 L-14,-8 L0,-30 L14,-8 L30,-24 L26,8Z', '#ffd34d', s(6))}<circle cx="0" cy="-3" r="5" fill="#ff7a9e"/></g>`;
    case 'chef': return `<g transform="translate(0 -66)">${path('M-24,8 V-10 Q-46,-16 -38,-34 Q-28,-48 -14,-40 Q0,-58 14,-40 Q28,-48 38,-34 Q46,-16 24,-10 V8Z', '#fff', s(6))}</g>`;
    case 'santa': return `<g transform="translate(0 -62)">${path('M-32,4 Q-22,-52 24,-44 Q48,-38 46,-14 Q34,-26 28,-20 L32,4Z', '#ff5d74', s(6))}${rect(-38, -4, 76, 16, 8, '#fff', s(5))}<circle cx="47" cy="-10" r="10" fill="#fff" ${s(5)}/></g>`;
    case 'wizard': return `<g transform="translate(0 -62)">${path('M-28,4 L6,-66 L28,4Z', '#7a5bd0', s(6))}${star(2, -22, 10, '#ffd34d')}${ell(0, 5, 48, 9, '#7a5bd0', s(6))}</g>`;
    case 'beret': return `<g transform="translate(-8 -62)">${path('M-40,2 Q-44,-30 0,-32 Q46,-32 42,-6 Q38,6 0,6Z', '#ff7a9e', s(6))}<path d="M4,-32 v-9" ${s(6)}/></g>`;
    case 'halo': return `<ellipse cx="0" cy="-98" rx="30" ry="8" fill="none" stroke="${INK}" stroke-width="14"/><ellipse cx="0" cy="-98" rx="30" ry="8" fill="none" stroke="#ffd34d" stroke-width="7"/>`;
    case 'leaf': return `<g transform="translate(2 -64)">${path('M0,0 Q-4,-16 0,-22', 'none', s(5))}${path('M0,-20 Q-30,-22 -30,-42 Q-6,-44 0,-20Z M0,-20 Q26,-20 30,-38 Q8,-44 0,-20Z', '#6fcf8f', s(5))}</g>`;
    default: return '';
  }
}
const collar = (a) => a === 'bell' || a === 'scarf'
  ? (a === 'bell' ? line('M-28,52 Q0,64 28,52', INK, 15) + line('M-28,52 Q0,64 28,52', '#ff6b86', 8) + `<circle cx="0" cy="63" r="9" fill="#ffd34d" ${s(4)}/>`
    : path('M-36,44 Q0,66 36,44 L38,60 Q0,78 -38,60Z M10,64 L26,62 L30,92 L12,92Z', '#ff6b86', s(6))) : '';

let clipN = 0;
export function catHead(def, mood) {
  const [g, u] = grad(def.top || def.base, def.base);
  const clip = `h${clipN++}`;
  const dark = def.dark;
  const muzzle = def.pattern === 'siamese' || def.pattern === 'tuxedo' ? '' : `<ellipse cx="0" cy="30" rx="27" ry="19" fill="${def.belly || '#fff'}" opacity=".85"/>`;
  const smile = def.pattern === 'siamese' ? '#fff' : INK;
  return `${g}<clipPath id="${clip}"><path d="${HEAD}"/></clipPath>
    <path d="${HEAD}" fill="${u}"/>
    <g clip-path="url(#${clip})">${headPattern(def)}
      <path d="M-50,-74 L-23,-55 Q-42,-46 -50,-30Z M50,-74 L23,-55 Q42,-46 50,-30Z" fill="${def.ear || '#ff9db5'}"/>${muzzle}</g>
    <path d="${HEAD}" fill="none" ${s(8)}/>
    <ellipse cx="-46" cy="26" rx="11" ry="7" fill="#ff8fa8" opacity=".75"/><ellipse cx="46" cy="26" rx="11" ry="7" fill="#ff8fa8" opacity=".75"/>
    ${dark && mood !== 'open' ? eyes(def, mood).replaceAll(INK, '#e9dcf5') : eyes(def, mood)}
    <path d="M-6,20 H6 L0,27Z" fill="${INK}" ${s(3)}/>
    ${mood === 'happy' ? `<path d="M-10,31 H10 Q10,46 0,46 Q-10,46 -10,31Z" fill="#ff6b86" ${s(4)}/>` : line('M-11,31 Q-5,39 0,31 Q5,39 11,31', smile, 4)}
    ${accessory(def.acc)}`;
}

const tail = (def, d) => line(d, INK, 25) + line(d, def.tail || def.mark2 || (def.pattern === 'siamese' ? def.mark : def.base), 13);
const pawCol = (def) => def.pattern === 'siamese' ? def.mark : (def.paws || '#fff');

function bodySit(def) {
  const [g, u] = grad(def.base, def.base2 || def.base);
  return `${tail(def, 'M34,98 Q68,96 62,72 Q56,56 66,46')}
    ${g}${path('M-31,42 Q-42,80 -40,100 Q-39,112 -24,112 H24 Q39,112 40,100 Q42,80 31,42Z', u, s(8))}
    <path d="M-17,52 Q-24,104 0,104 Q24,104 17,52Z" fill="${def.belly || '#fff'}" opacity=".85"/>
    ${path('M-31,110 Q-33,91 -18,91 Q-4,91 -4,110Z M31,110 Q33,91 18,91 Q4,91 4,110Z', pawCol(def), s(6))}`;
}

// Cat sprites are drawn with (0,0) at the ground below the cat.
export const CAT_BOX = [-88, -222, 200, 238];
export function cat(def, pose = 'sit') {
  const k = .86;
  let b;
  if (pose === 'sleep') {
    b = `<g transform="scale(${k})">${shadow(24, 86, -2)}<g>
      ${path('M-30,-6 Q-30,-84 40,-84 Q108,-80 108,-24 Q108,-4 86,-4 H-20Z', def.pattern === 'half' ? def.mark : def.base, s(8))}
      ${def.pattern === 'tabby' ? line('M44,-78 Q40,-62 46,-54 M66,-74 Q62,-58 68,-50 M88,-60 Q80,-48 88,-40', def.mark, 7) : ''}
      ${def.pattern === 'calico' ? `<path d="M52,-80 Q100,-76 102,-40 Q70,-34 52,-80Z" fill="${def.mark2}"/>` : ''}
      ${def.pattern === 'spots' ? [[50, -62, 8], [74, -58, 9], [90, -38, 7]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${def.mark}"/>`).join('') : ''}
      ${tail(def, 'M98,-14 Q70,-10 36,-14')}</g>
      <g transform="translate(-22 -60)">${catHead(def, 'closed')}</g></g>`;
  } else if (pose === 'walk1' || pose === 'walk2') {
    const a = pose === 'walk1' ? 7 : -7;
    const leg = (x, d) => path(`M${x - 9},-34 L${x - 9 + d},-4 H${x + 11 + d} L${x + 11},-34Z`, pawCol(def), s(7));
    b = `<g transform="scale(${k})">${shadow(18, 74, -2)}${tail(def, `M74,-52 Q100,-64 ${92 + a},-104`)}${leg(-14, a)}${leg(62, -a)}
      ${path('M-34,-60 Q-34,-88 10,-86 H56 Q88,-84 86,-50 Q84,-24 60,-24 H-10 Q-34,-26 -34,-60Z', def.pattern === 'half' ? def.mark : def.base, s(8))}
      ${def.pattern === 'tabby' ? line('M40,-80 V-64 M56,-80 V-62 M71,-74 V-60', def.mark, 7) : ''}
      ${def.pattern === 'calico' ? `<path d="M34,-82 Q84,-86 82,-50 Q50,-46 34,-82Z" fill="${def.mark2}"/>` : ''}
      ${leg(6, -a)}${leg(44, a)}
      <g transform="translate(-20 -96)">${collar(def.acc)}${catHead(def, 'open')}</g></g>`;
  } else {
    const mood = pose === 'happy' ? 'happy' : pose === 'blink' ? 'closed' : 'open';
    b = `<g transform="translate(0 -4) scale(${k})">${shadow(6, 56, 2)}<g transform="translate(0 -112)">${bodySit(def)}${collar(def.acc)}${catHead(def, mood)}</g></g>`;
  }
  return svg(CAT_BOX, b);
}
export const catHeadIcon = (def, mood = 'open') => svg([-74, -116, 148, 178], catHead(def, mood));
export const mysteryCat = () => svg([-74, -100, 148, 164], `<path d="${HEAD}" fill="#dccbf2"/>${line('M-15,-8 Q-15,-24 0,-24 Q16,-24 16,-9 Q16,2 0,8 V14', '#fff', 11)}<circle cx="0" cy="31" r="6.5" fill="#fff"/>`);

// ---------------------------------------------------------------- guests

const ROUND = 'M-58,2 Q-58,-58 0,-58 Q58,-58 58,2 Q58,54 0,54 Q-58,54 -58,2Z';
export function guest(def, pose = 'sit') {
  const mood = pose === 'happy' ? 'happy' : 'open';
  const c = def.base, k = .86;
  let ears = '', extra = '', nose = `<ellipse cx="0" cy="20" rx="8" ry="6" fill="${INK}"/>${mood === 'happy' ? `<path d="M-10,31 H10 Q10,46 0,46 Q-10,46 -10,31Z" fill="#ff6b86" ${s(4)}/>` : line('M-9,32 Q0,40 9,32', INK, 4)}`;
  if (def.kind === 'bear' || def.kind === 'panda') {
    const e = def.kind === 'panda' ? def.mark : c;
    ears = `<circle cx="-42" cy="-48" r="20" fill="${e}" ${s(8)}/><circle cx="42" cy="-48" r="20" fill="${e}" ${s(8)}/><circle cx="-42" cy="-48" r="8" fill="${def.ear}"/><circle cx="42" cy="-48" r="8" fill="${def.ear}"/>`;
    extra = def.kind === 'panda' ? `<ellipse cx="-29" cy="6" rx="21" ry="23" fill="${def.mark}"/><ellipse cx="29" cy="6" rx="21" ry="23" fill="${def.mark}"/>` : `<ellipse cx="0" cy="29" rx="26" ry="19" fill="#fff" opacity=".75"/>`;
  } else if (def.kind === 'bunny') {
    ears = ell(-26, -82, 16, 42, c, `${s(8)} transform="rotate(-8 -26 -82)"`) + ell(26, -82, 16, 42, c, `${s(8)} transform="rotate(8 26 -82)"`) + ell(-26, -80, 6, 26, def.ear, 'transform="rotate(-8 -26 -82)"') + ell(26, -80, 6, 26, def.ear, 'transform="rotate(8 26 -82)"');
  } else if (def.kind === 'chick') {
    ears = path('M-8,-56 Q-14,-80 2,-78 Q0,-66 10,-74 Q18,-66 8,-54Z', '#ffb35c', s(6));
    nose = path('M-13,22 Q0,12 13,22 Q0,38 -13,22Z', '#ff9d42', s(5));
  } else if (def.kind === 'frog') {
    ears = `<circle cx="-32" cy="-48" r="22" fill="${c}" ${s(8)}/><circle cx="32" cy="-48" r="22" fill="${c}" ${s(8)}/>`;
    nose = line('M-22,24 Q0,42 22,24', INK, 5);
  }
  const e = def.kind === 'frog' ? `<g transform="translate(0 -52) scale(1.1 .95)">${eyes({ eye: ['#2b1436', '#6b4a8a'] }, mood, 4)}</g>` : eyes({ eye: ['#2b1436', '#6b4a8a'] }, mood);
  const body = path('M-31,42 Q-42,80 -40,100 Q-39,112 -24,112 H24 Q39,112 40,100 Q42,80 31,42Z', def.shirt, s(8))
    + `<path d="M-14,56 V104 M14,56 V104" stroke="#fff" stroke-width="6" opacity=".45"/>`
    + path('M-31,110 Q-33,95 -18,95 Q-4,95 -4,110Z M31,110 Q33,95 18,95 Q4,95 4,110Z', c, s(6));
  const headd = `${def.kind === 'frog' ? '' : ears}<path d="${ROUND}" fill="${c}" ${s(8)}/>${def.kind === 'frog' ? ears + `<path d="M-52,-14 Q0,-34 52,-14 V10 H-52Z" fill="${c}"/>` : ''}${extra}${e}
    <ellipse cx="-44" cy="26" rx="11" ry="7" fill="#ff8fa8" opacity=".75"/><ellipse cx="44" cy="26" rx="11" ry="7" fill="#ff8fa8" opacity=".75"/>${nose}`;
  return svg(CAT_BOX, `<g transform="translate(0 -4) scale(${k})">${shadow(0, 52, 2)}<g transform="translate(0 -112)">${body}${headd}</g></g>`);
}

// ---------------------------------------------------------------- furniture

const books = (x, y, seed) => {
  const cols = ['#ff7a9e', '#ffd95c', '#6fd0d4', '#b38cf0', '#fff'];
  let o = '';
  for (let i = 0; i < 6; i++) { const r = (seed * 7 + i * 3) % 6; if (r === 4) continue; const h = 26 + ((seed + i * 5) % 3) * 4; o += rect(x + i * 20, y - h, 15, h, 2, cols[(seed + i * 2) % 5], s(4)); }
  return o;
};
const stool = (a, b, seat) => {
  const [g, u] = grad(a, b);
  return shadow(50, 40) + path('M24,-44 L16,-8 H27 L36,-40Z M76,-44 L84,-8 H73 L64,-40Z', '#b5733f', s(6)) + g + ell(50, -48, 40, 17, seat || '#8a4b2f', s(7)) + ell(50, -56, 40, 17, u, s(7)) + `<ellipse cx="38" cy="-61" rx="15" ry="5" fill="#fff" opacity=".5"/>`;
};
const cushion = (a, b, w = 1) => { const m = w * 50, [g, u] = grad(a, b); return shadow(m, m - 6) + g + ell(m, -26, m - 4, 22, u) + ell(m, -33, m - 24, 12, '#fff', s(5)); };
const plant = (a, b) => { const [g, u] = grad(a, b); return shadow(50, 36)
  + path('M48,-70 Q0,-96 4,-142 Q44,-136 50,-84Z M52,-70 Q100,-96 96,-142 Q56,-136 50,-84Z', '#8edb9d')
  + path('M42,-72 Q14,-126 32,-168 Q62,-142 56,-76Z M58,-72 Q86,-126 68,-168 Q42,-142 44,-76Z', '#79cf8f') + path('M50,-66 Q22,-108 50,-146 Q78,-108 50,-66Z', '#6bc284')
  + line('M50,-124 V-84 M22,-126 Q30,-106 38,-94 M78,-126 Q70,-106 62,-94', '#c9f5cf', 4)
  + g + path('M18,-70 L27,-8 H73 L82,-70Z', u) + rect(10, -82, 80, 18, 8, a) + face(50, -40, .95); };
const table = (a, b, w) => { const m = w * 50, [g, u] = grad(a, b); return shadow(m, m - 24) + rect(m - 11, -62, 22, 48, 3, '#d99a5b') + ell(m, -15, 32, 11, '#e6a968') + ell(m, -72, m - 8, 30, b) + g + ell(m, -80, m - 8, 30, u) + `<ellipse cx="${m - m * .35}" cy="-90" rx="${m * .3}" ry="8" fill="#fff" opacity=".35"/>`; };
const cupOn = (x, y) => ell(x, y, 21, 8, '#fff', s(5)) + path(`M${x - 14},${y - 24} L${x - 10},${y - 3} H${x + 10} L${x + 14},${y - 24}Z`, '#fff', s(5)) + ell(x, y - 24, 14, 5, '#a8683a', s(4));
const cakeOn = (x, y, c = '#ffb3c6') => ell(x, y, 25, 9, '#fff', s(5)) + path(`M${x - 18},${y - 3} Q${x - 18},${y - 28} ${x},${y - 28} Q${x + 18},${y - 28} ${x + 18},${y - 3}Z`, c, s(5)) + `<circle cx="${x}" cy="${y - 32}" r="6" fill="#ff4f72" ${s(4)}/>`;
const bowl = (a, food) => shadow(50, 40) + path('M14,-38 L24,-8 H76 L86,-38Z', a) + ell(50, -38, 36, 12, '#fff') + ell(50, -37, 23, 6, food, '');
const post = (x, y, h, w = 28) => rect(x - w / 2, y - h, w, h, 3, '#fdeccc', s(6)) + line(Array.from({ length: Math.floor(h / 18) }, (_, i) => `M${x - w / 2 + 5},${y - 12 - i * 18} h${w - 10}`).join(' '), '#dca46a', 4);
const pad = (x, y, w, a, b) => { const [g, u] = grad(a, b); return g + rect(x, y - 26, w, 26, 12, u); };

// name: [w, h, pixelHeight, draw(), overrides]
const F = {
  counter: [4, 2, 262, () => { const [g, u] = grad('#9be8e0', '#6fcbd0'), [g2, u2] = grad('#ff9db8', '#ff7093'); return shadow(200, 192) + g + g2
    + rect(12, -110, 376, 102, 14, u) + [0, 1, 2, 3].map((i) => rect(34 + i * 85, -82, 73, 54, 12, '#c9f5f0', s(6)) + heart(70 + i * 85, -53, .9, '#ff8fab')).join('')
    + rect(4, -146, 392, 46, 18, '#fff9ee')
    + path('M24,-134 V-226 L32,-240 L52,-224 H96 L116,-240 L124,-226 V-134Z', u2) + face(74, -200, 1) + rect(40, -178, 68, 38, 9, INK, '') + rect(50, -162, 20, 20, 5, '#fff', '') + rect(78, -162, 20, 20, 5, '#fff', '')
    + rect(262, -208, 122, 70, 13, '#dff3ff') + line('M264,-173 H382', INK, 5) + [0, 1, 2].map((i) => cakeMini(285 + i * 38, -178, ['#ffb3c6', '#ffe27a', '#cda5f5'][i]) + cakeMini(285 + i * 38, -144, ['#fff', '#ffb3c6', '#b5794a'][i])).join(''); }],
  sofa: [2, 1, 160, () => { const [g, u] = grad('#ff9db8', '#ff7093'); return shadow(100, 100) + g + path('M12,-40 L18,-128 Q22,-146 36,-138 L54,-124 H146 L164,-138 Q178,-146 182,-128 L188,-40Z', u) + heart(56, -88, 1.05, '#fff')
    + rect(24, -66, 152, 34, 8, '#ffb9cb', s(6)) + line('M100,-64 V-38', INK, 6) + rect(118, -100, 42, 42, 9, '#ffd95c', s(6)) + paw(139, -78, .85, '#fff') + rect(14, -42, 172, 36, 9, u) + rect(-6, -78, 38, 74, 17, u) + rect(168, -78, 38, 74, 17, u) + line('M6,-62 V-44 M180,-62 V-44', '#ffd3de', 6); }],
  armchair: [1, 1, 142, () => { const [g, u] = grad('#a9c8ff', '#7ea6ef'); return shadow(50, 48) + g + path('M8,-30 L12,-108 Q15,-126 27,-118 L38,-108 H62 L73,-118 Q85,-126 88,-108 L92,-30Z', u) + rect(16, -58, 68, 30, 8, '#cfe0ff', s(6)) + rect(12, -34, 76, 28, 8, u) + rect(-3, -62, 25, 58, 12, u) + rect(78, -62, 25, 58, 12, u) + heart(50, -80, .7, '#fff'); }],
  stoolTeal: [1, 1, 90, () => stool('#9be8e0', '#5fc4ca')],
  stoolPurple: [1, 1, 90, () => stool('#cdb2fa', '#a583ea')],
  stoolYellow: [1, 1, 90, () => stool('#ffe88a', '#ffcf45')],
  bench: [2, 1, 130, () => shadow(100, 92) + rect(14, -118, 172, 24, 8, '#eeb878') + rect(14, -86, 172, 22, 8, '#eeb878') + rect(20, -120, 14, 112, 5, '#d08f50') + rect(166, -120, 14, 112, 5, '#d08f50') + rect(6, -58, 188, 24, 10, '#f6c98d') + paw(100, -105, .7, '#fff') + rect(24, -34, 14, 28, 4, '#d08f50') + rect(162, -34, 14, 28, 4, '#d08f50')],
  beanbag: [1, 1, 104, () => { const [g, u] = grad('#c7f0a8', '#8fd67c'); return shadow(50, 46) + g + path('M50,-94 Q66,-94 76,-60 Q104,-8 72,-8 H28 Q-4,-8 24,-60 Q34,-94 50,-94Z', u) + line('M50,-90 Q44,-60 28,-44 M50,-90 Q56,-60 72,-44', '#6fb95f', 4) + `<ellipse cx="50" cy="-36" rx="26" ry="10" fill="#fff" opacity=".35"/>`; }],
  cushionPurple: [1, 1, 64, () => cushion('#cdb2fa', '#a583ea')],
  cushionPink: [1, 1, 64, () => cushion('#ffb3c6', '#ff7a9e')],
  kotatsu: [2, 1, 110, () => { const [g, u] = grad('#ff9db8', '#ff7093'); return shadow(100, 100) + g + path('M22,-70 L-2,-14 Q-2,-6 8,-6 H192 Q202,-6 202,-14 L178,-70Z', u) + line('M40,-62 L28,-14 M80,-62 L74,-14 M120,-62 L126,-14 M160,-62 L172,-14', '#ffd3de', 6) + rect(14, -86, 172, 22, 9, '#eeb878') + ell(76, -88, 22, 7, '#fff', s(5)) + [[-9, 0], [9, 0], [0, -11]].map(([x, y]) => `<circle cx="${76 + x}" cy="${-95 + y}" r="9" fill="#ffae4d" ${s(4)}/>`).join('') + cupOn(130, -84); }],
  tableTeal: [2, 1, 136, () => table('#9be8e0', '#5fc4ca', 2) + cupOn(72, -76) + cakeOn(124, -74)],
  tablePink: [2, 1, 136, () => table('#ffd0dc', '#ff9db5', 2) + cakeOn(74, -76, '#ffe27a') + cupOn(128, -74)],
  tableSmall: [1, 1, 126, () => table('#fff3d6', '#f3cf94', 1) + cupOn(50, -76)],
  tableHeart: [2, 1, 126, () => { const [g, u] = grad('#ffb3c6', '#ff7a9e'); return shadow(100, 74) + rect(89, -56, 22, 42, 3, '#d99a5b') + ell(100, -15, 32, 11, '#e6a968') + g + path('M100,-44 Q6,-62 14,-88 Q26,-118 78,-110 Q96,-107 100,-98 Q104,-107 122,-110 Q174,-118 186,-88 Q194,-62 100,-44Z', u) + cupOn(66, -76) + cakeOn(130, -76, '#cda5f5'); }],
  rugCat: [4, 2, 226, () => rect(0, 0, 0, 0, 0, 'none', '') + path('M14,-96 Q4,-190 50,-206 Q86,-200 116,-172 Q200,-182 286,-172 Q316,-200 350,-206 Q396,-190 386,-96 Q376,-6 200,-6 Q24,-6 14,-96Z', '#fff') + `<path d="M36,-94 Q28,-172 54,-186 Q80,-176 104,-150 Q200,-160 296,-150 Q320,-176 346,-186 Q372,-172 364,-94 Q352,-26 200,-26 Q48,-26 36,-94Z" fill="#ffd0dc"/>`],
  rugRound: [3, 2, 200, () => ell(150, -98, 144, 90, '#fff') + ell(150, -98, 122, 72, '#d9c6fb', '') + ell(150, -98, 80, 46, '#fff', '') + ell(150, -98, 58, 32, '#d9c6fb', '') + paw(150, -96, 1.5, '#fff')],
  rugFish: [3, 1, 100, () => path('M10,-50 Q70,-104 160,-88 Q210,-78 232,-54 L286,-90 Q278,-50 286,-10 L232,-46 Q200,-14 140,-10 Q60,-8 10,-50Z', '#a9d9f7') + line('M96,-78 Q116,-50 96,-22 M140,-74 Q156,-50 140,-24 M182,-66 Q194,-50 182,-34', '#fff', 7) + `<circle cx="52" cy="-56" r="7" fill="${INK}"/>`],
  tower: [2, 1, 292, () => shadow(100, 96) + rect(6, -34, 188, 28, 12, '#eeb878') + post(56, -34, 190, 34) + post(138, -34, 88, 30) + pad(2, -216, 112, '#cdb2fa', '#a583ea') + pad(92, -120, 104, '#9be8e0', '#5fc4ca') + line('M176,-118 V-86', INK, 4) + `<circle cx="176" cy="-72" r="14" fill="#ff7a9e" ${s(6)}/>`],
  towerGrand: [2, 1, 372, () => shadow(100, 96) + rect(2, -34, 196, 28, 12, '#eeb878') + post(52, -34, 288, 32) + post(150, -34, 160, 32) + rect(84, -112, 100, 78, 14, '#ffd0dc') + `<ellipse cx="134" cy="-66" rx="26" ry="28" fill="${INK}"/>` + pad(0, -300, 108, '#ffb3c6', '#ff7a9e') + pad(96, -190, 104, '#ffe88a', '#ffcf45') + pad(2, -196, 76, '#9be8e0', '#5fc4ca') + line('M20,-194 V-160', INK, 4) + `<circle cx="20" cy="-148" r="13" fill="#b38cf0" ${s(6)}/>`],
  scratcher: [1, 1, 160, () => shadow(50, 40) + rect(10, -30, 80, 24, 11, '#eeb878') + post(50, -30, 106, 32) + `<circle cx="50" cy="-140" r="15" fill="#ff7a9e" ${S}/>`],
  catHouse: [2, 1, 190, () => { const [g, u] = grad('#ffe7b8', '#ffd084'); return shadow(100, 96) + g + rect(18, -110, 164, 104, 10, u) + path('M4,-104 L40,-168 L62,-150 H138 L160,-168 L196,-104Z', '#ff7a9e') + `<path d="M66,-8 V-50 Q66,-88 100,-88 Q134,-88 134,-50 V-8Z" fill="${INK}"/>` + heart(100, -126, .9, '#fff'); }],
  hammock: [2, 1, 140, () => shadow(100, 92) + path('M22,-6 L14,-116 H28 L36,-6Z M178,-6 L186,-116 H172 L164,-6Z', '#d99a5b') + path('M20,-108 Q100,-10 180,-108 Q176,-96 172,-78 Q100,-6 28,-78Z', '#8fdcd8') + line('M48,-78 Q100,-26 152,-78', '#fff', 6)],
  tunnel: [2, 1, 96, () => { const [g, u] = grad('#ffcf6b', '#ffb03d'); return shadow(100, 98) + g + path('M40,-84 H160 Q194,-84 194,-45 Q194,-6 160,-6 H40Z', u) + line('M84,-80 Q104,-45 84,-10 M124,-80 Q144,-45 124,-10', '#fff', 9) + ell(40, -45, 34, 39, '#ffe7b8') + ell(40, -43, 21, 26, INK, ''); }],
  yarn: [1, 1, 96, () => { const y = (x, yy, r, c) => `<circle cx="${x}" cy="${yy}" r="${r}" fill="${c}" ${s(6)}/>` + line(`M${x - r * .6},${yy - r * .4} Q${x},${yy - r * .1} ${x + r * .5},${yy - r * .6} M${x - r * .7},${yy + r * .2} Q${x},${yy + r * .5} ${x + r * .7},${yy}`, '#fff', 3.5); return shadow(50, 44) + y(32, -56, 22, '#ff7a9e') + y(66, -58, 24, '#8fc4f5') + path('M8,-48 L18,-8 H82 L92,-48Z', '#e6a968') + line('M16,-32 H84 M20,-18 H80', '#c98744', 5); }],
  bowlFood: [1, 1, 66, () => bowl('#6fd0d4', '#ffae5c')],
  bowlMilk: [1, 1, 66, () => bowl('#ff9db5', '#fff7e0')],
  fountain: [1, 1, 118, () => shadow(50, 42) + path('M10,-40 L18,-8 H82 L90,-40Z', '#fff') + ell(50, -40, 40, 13, '#9edcf7') + rect(40, -86, 20, 44, 8, '#fff', s(6)) + line('M50,-94 Q28,-108 24,-56 M50,-94 Q72,-108 76,-56', '#6cc3f0', 8)],
  fishTank: [2, 1, 176, () => shadow(100, 94) + rect(16, -60, 168, 54, 9, '#eeb878') + line('M100,-54 V-12', INK, 5) + rect(10, -160, 180, 104, 14, '#bfe8fb') + `<path d="M15,-132 Q56,-144 100,-132 T185,-132 V-70 Q185,-61 176,-61 H24 Q15,-61 15,-70Z" fill="#7fd0f2"/>` + fish(66, -100, 1, '#ffae4d') + fish(134, -86, .8, '#ff7a9e') + line('M164,-62 Q156,-82 166,-98 M150,-62 Q146,-74 152,-82', '#5fbf82', 7) + rect(6, -168, 188, 18, 8, '#b38cf0')],
  plantPurple: [1, 1, 180, () => plant('#cdb2fa', '#a583ea')],
  plantPink: [1, 1, 180, () => plant('#ffa9bf', '#ff7a9e')],
  cactus: [1, 1, 146, () => shadow(50, 32) + path('M32,-54 V-104 Q32,-128 50,-128 Q68,-128 68,-104 V-54Z', '#7fd397') + path('M68,-78 Q88,-76 86,-98 M32,-70 Q12,-68 14,-92', 'none', s(20)) + line('M68,-78 Q88,-76 86,-98 M32,-70 Q12,-68 14,-92', '#7fd397', 9) + line('M50,-112 V-96 M42,-86 v10 M58,-86 v10', '#fff', 4) + `<circle cx="50" cy="-130" r="10" fill="#ff7a9e" ${s(5)}/>` + path('M20,-58 L28,-8 H72 L80,-58Z', '#ffd95c') + face(50, -34, .85)],
  lamp: [1, 1, 226, () => `<circle cx="50" cy="-150" r="72" fill="#ffe88a" opacity=".22"/>` + shadow(50, 32) + rect(44, -124, 12, 108, 3, '#fff', s(5)) + ell(50, -14, 34, 9, '#ffd95c', s(6)) + path('M20,-186 L18,-206 Q20,-214 28,-207 L36,-198 H64 L72,-207 Q80,-214 82,-206 L80,-186 L100,-122 Q50,-112 0,-122Z', '#ffd95c')],
  bookshelf: [2, 1, 252, () => { const [g, u] = grad('#eeb878', '#dd9c58'); return shadow(100, 96) + g + path('M14,-6 V-214 L12,-232 Q16,-242 26,-234 L42,-218 H158 L174,-234 Q184,-242 188,-232 L186,-214 V-6Z', u) + [0, 1, 2].map((i) => rect(28, -200 + i * 64, 144, 50, 8, '#96543f') + books(41, -153 + i * 64, i + 2)).join(''); }],
  piano: [2, 1, 190, () => shadow(100, 96) + rect(12, -168, 176, 162, 10, '#ff9db5') + rect(26, -152, 148, 50, 7, '#ffd0dc', s(5)) + heart(100, -127, .9, '#fff') + rect(4, -90, 192, 32, 7, '#fff') + line([26, 50, 74, 98, 122, 146, 170].map((x) => `M${x},-88 v26`).join(' '), INK, 4) + line([38, 62, 110, 134, 158].map((x) => `M${x},-87 v13`).join(' '), INK, 10) + rect(20, -58, 14, 52, 3, '#ff7a9e') + rect(166, -58, 14, 52, 3, '#ff7a9e')],
  radio: [1, 1, 128, () => shadow(50, 42) + rect(12, -50, 76, 44, 7, '#eeb878') + rect(8, -112, 84, 62, 12, '#8fdcd8') + `<circle cx="34" cy="-80" r="17" fill="#fff" ${s(5)}/><circle cx="34" cy="-80" r="6" fill="${INK}"/>` + rect(60, -96, 22, 12, 4, '#ffd95c', s(4)) + `<circle cx="71" cy="-68" r="6" fill="#ff7a9e" ${s(4)}/>` + line('M76,-112 L90,-126', INK, 5)],
  flowers: [1, 1, 132, () => shadow(50, 28) + line('M50,-50 V-100 M50,-54 L26,-86 M50,-54 L76,-84', '#5fbf82', 6) + [[50, -108, '#ff9db5'], [24, -90, '#ffd95c'], [78, -88, '#cda5f5']].map(([x, y, c]) => [0, 72, 144, 216, 288].map((r) => `<circle cx="${x}" cy="${y - 10}" r="8" transform="rotate(${r} ${x} ${y})" fill="${c}" ${s(3)}/>`).join('') + `<circle cx="${x}" cy="${y}" r="6" fill="#fff"/>`).join('') + path('M32,-58 Q22,-8 38,-8 H62 Q78,-8 68,-58Z', '#a9d9f7')],
  xmasTree: [1, 1, 224, () => shadow(50, 38) + rect(40, -34, 20, 28, 3, '#b5733f') + path('M50,-196 L82,-140 H70 L92,-90 H76 L98,-32 H2 L24,-90 H8 L30,-140 H18Z', '#79cf8f') + [[40, -140, '#ff7a9e'], [62, -110, '#ffd95c'], [32, -84, '#8fc4f5'], [68, -58, '#ff7a9e'], [36, -46, '#ffd95c']].map(([x, y, c]) => `<circle cx="${x}" cy="${y}" r="7" fill="${c}" ${s(3.5)}/>`).join('') + star(50, -200, 17, '#ffd34d', s(5))],
  jukebox: [1, 1, 194, () => { const [g, u] = grad('#ffb3c6', '#b38cf0'); return shadow(50, 44) + g + path('M8,-6 V-126 Q8,-180 50,-180 Q92,-180 92,-126 V-6Z', u) + path('M22,-100 V-126 Q22,-164 50,-164 Q78,-164 78,-126 V-100Z', '#ffe88a', s(5)) + `<circle cx="50" cy="-126" r="17" fill="${INK}"/><circle cx="50" cy="-126" r="6" fill="#ff7a9e"/>` + rect(22, -86, 56, 14, 6, '#fff', s(4)) + line('M30,-58 V-22 M43,-58 V-22 M57,-58 V-22 M70,-58 V-22', '#fff', 6); }],
  goldenPaw: [1, 1, 172, () => shadow(50, 38) + rect(14, -50, 72, 44, 7, '#fff') + heart(50, -26, .7, '#ff7a9e') + paw(50, -100, 2.7, '#ffd34d', `${s(3.2)}`) ],
};
function cakeMini(x, y, c) { return path(`M${x - 14},${y} Q${x - 14},${y - 19} ${x},${y - 19} Q${x + 14},${y - 19} ${x + 14},${y}Z`, c, s(4)) + `<circle cx="${x}" cy="${y - 20}" r="4" fill="#ff4f72"/>`; }
function fish(x, y, k, c, w = 4) { return `<g transform="translate(${x} ${y}) scale(${k})">${path('M-22,0 Q-4,-18 14,0 L28,-12 Q24,0 28,12 L14,0 Q-4,18 -22,0Z', c, w ? s(w) : '')}<circle cx="-10" cy="-2" r="2.6" fill="${w ? INK : '#fff'}"/></g>`; }

// Wall pieces: (0,0) is the bottom left of a slot one tile high.
const W = {
  window: [2, 1, 150, () => rect(18, -118, 164, 112, 18, '#fff') + rect(36, -100, 128, 78, 8, '#a9e0fa', s(6)) + `<ellipse cx="70" cy="-36" rx="28" ry="12" fill="#fff"/><ellipse cx="128" cy="-70" rx="22" ry="9" fill="#fff"/>` + line('M100,-98 V-24', INK, 6) + [0, 1, 2, 3, 4].map((i) => path(`M${8 + i * 36.8},-140 h36.8 v24 q-18.4,22 -36.8,0Z`, i % 2 ? '#fff' : '#ff8fab', s(6))).join('')],
  menuBoard: [2, 1, 130, () => rect(10, -118, 180, 108, 18, '#eeb060') + rect(24, -104, 152, 80, 12, '#6b4a78', s(6)) + `<path d="M42,-72 h30 q0,24 -15,24 q-15,0 -15,-24Z" fill="#fff"/>` + line('M72,-68 q11,0 9,8 q-2,6 -12,6', '#fff', 4) + line('M50,-80 q-4,-6 0,-12 M61,-80 q-4,-6 0,-12', '#fff', 4) + line('M98,-82 H158 M98,-64 H140 M98,-46 H152', '#ffc4d3', 6)],
  picture: [1, 1, 120, () => rect(10, -108, 80, 92, 9, '#ffd95c') + rect(22, -96, 56, 68, 5, '#fff', s(5)) + `<g transform="translate(50 -56) scale(.4)"><path d="${HEAD}" fill="#ffb867" ${s(9)}/>${eyes({}, 'happy')}</g>`],
  clock: [1, 1, 124, () => path('M20,-94 L22,-116 L42,-104Z M80,-94 L78,-116 L58,-104Z', '#cdb2fa') + `<circle cx="50" cy="-62" r="42" fill="#cdb2fa" ${S}/><circle cx="50" cy="-62" r="28" fill="#fff" ${s(5)}/>` + line('M50,-62 V-78 M50,-62 L61,-56', INK, 5)],
  wallShelf: [2, 1, 110, () => rect(12, -34, 176, 16, 6, '#eeb878') + `<g transform="translate(30 -34) scale(.5)">${plant('#ffa9bf', '#ff7a9e')}</g>` + cupOn(110, -38) + books(134, -37, 1).replace(/<rect x="(1[7-9]\d|2\d\d)"[^>]*>/g, '')],
  bunting: [3, 1, 90, () => line('M4,-82 Q150,-40 296,-82', INK, 6) + [0, 1, 2, 3, 4, 5].map((i) => { const x = 14 + i * 47, y = -80 + 24 * Math.sin((i + .5) / 6 * Math.PI) * .9; return path(`M${x},${y} h36 l-18,38Z`, ['#ff8fab', '#ffd95c', '#8fdcd8'][i % 3], s(5)); }).join('')],
  neonHeart: [1, 1, 116, () => `<circle cx="50" cy="-60" r="50" fill="#ff8fab" opacity=".25"/>` + heart(50, -60, 2, 'none', `stroke="${INK}" stroke-width="7"`) + heart(50, -60, 2, 'none', 'stroke="#ff7a9e" stroke-width="4"')],
  lanterns: [2, 1, 120, () => line('M4,-112 Q100,-88 196,-112', INK, 5) + [36, 100, 164].map((x, i) => rect(x - 9, -100 + (i === 1 ? 6 : 0), 18, 8, 3, INK, '') + ell(x, -66 + (i === 1 ? 6 : 0), 25, 28, ['#ff8fab', '#ffd95c', '#ff8fab'][i], s(6)) + paw(x, -64 + (i === 1 ? 6 : 0), .8, '#fff')).join('')],
};

const boxOf = ([w, , H]) => [-14, -H - 8, w * 100 + 28, H + 22];
export const FURN_ART = { ...F, ...W };
export function furniture(id) { const a = FURN_ART[id]; return svg(boxOf(a), a[3]()); }
/** The same piece with a white sticker edge baked in, which is much cheaper on a phone than CSS filters. */
export function furnitureSticker(id) {
  const [x, y, w, h] = boxOf(FURN_ART[id]), e = 8;
  const edge = '<filter id="edge" x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur in="SourceAlpha" stdDeviation="4"/><feComponentTransfer><feFuncR type="linear" slope="0" intercept="1"/><feFuncG type="linear" slope="0" intercept="1"/><feFuncB type="linear" slope="0" intercept="1"/><feFuncA type="linear" slope="40" intercept="-6"/></feComponentTransfer><feMerge><feMergeNode/><feMergeNode in="SourceGraphic"/></feMerge></filter>';
  return svg([x - e, y - e, w + e * 2, h + e * 2], `${edge}<g filter="url(#edge)">${FURN_ART[id][3]()}</g>`);
}
export const furnBox = (id) => boxOf(FURN_ART[id]);

// ---------------------------------------------------------------- icons (100 x 100)

const ic = (body) => svg([0, 0, 100, 100], body);
export const ICON = {
  coin: () => ic(`<circle cx="50" cy="50" r="44" fill="#d98c1f"/><circle cx="50" cy="47" r="43" fill="#ffd34d"/><circle cx="50" cy="47" r="34" fill="#ffc22e"/>${paw(50, 49, 1.6, '#d98c1f')}`),
  heart: () => ic(heart(50, 54, 2.5, '#ff6b86')),
  cat: () => ic(`<g transform="translate(50 62) scale(.68)"><path d="${HEAD}" fill="#ffb060"/><circle cx="-24" cy="4" r="8" fill="#fff"/><circle cx="24" cy="4" r="8" fill="#fff"/>${line('M-10,22 Q-5,30 0,22 Q5,30 10,22', '#fff', 6)}</g>`),
  cup: () => ic(`<path d="M16,42 h54 v14 q0,28 -27,28 q-27,0 -27,-28Z" fill="#b5794a"/>${line('M70,48 q18,-2 16,12 q-2,12 -20,12', '#b5794a', 8)}${line('M32,32 q-6,-8 0,-18 M50,32 q-6,-8 0,-18', '#b5794a', 6)}`),
  sofa: () => ic(`<path d="M26,46 V30 Q26,18 38,18 H62 Q74,18 74,30 V46 H26Z M10,50 Q10,42 18,42 Q26,42 26,50 V56 H74 V50 Q74,42 82,42 Q90,42 90,50 V74 H80 V82 H72 V74 H28 V82 H20 V74 H10Z" fill="#fff"/>`),
  bag: () => ic(`<path d="M22,38 H78 L84,86 H16Z" fill="#5fc4ca"/>${line('M34,44 V32 Q34,16 50,16 Q66,16 66,32 V44', '#5fc4ca', 8)}`),
  map: () => ic(`<path d="M12,24 L36,16 L64,26 L88,18 V76 L64,84 L36,74 L12,82Z" fill="#a583ea"/>`),
  lock: () => ic(`${line('M34,46 V34 Q34,18 50,18 Q66,18 66,34 V46', '#fff', 9)}<rect x="24" y="44" width="52" height="40" rx="9" fill="#fff"/>`),
  fish: () => ic(fish(46, 50, 1.6, '#4fb4e8', 0)),
  close: () => ic(line('M26,26 L74,74 M74,26 L26,74', INK, 13)),
  closeW: () => ic(line('M28,28 L72,72 M72,28 L28,72', '#fff', 14)),
  check: () => ic(line('M22,52 L42,72 L78,30', '#fff', 14)),
  flip: () => ic(line('M50,16 V84', '#fff', 7) + `<path d="M40,30 V72 L12,72Z M60,30 V72 L88,72Z" fill="#fff"/>`),
  box: () => ic(`<path d="M14,36 L24,20 H76 L86,36 V82 H14Z" fill="#fff"/>${line('M16,38 H84 M50,22 V38 M40,54 H60', '#a583ea', 6)}`),
  plus: () => ic(line('M50,22 V78 M22,50 H78', '#fff', 15)),
  bug: () => ic(`<ellipse cx="50" cy="56" rx="22" ry="28" fill="#fff"/><circle cx="50" cy="26" r="13" fill="#fff"/>${line('M28,46 L12,36 M28,60 H10 M30,74 L14,86 M72,46 L88,36 M72,60 H90 M70,74 L86,86', '#fff', 7)}${line('M50,34 V82', '#8a75c9', 6)}`),
  smile: () => ic(heart(50, 54, 2.5, '#ff6b86') + line('M40,46 v4 M60,46 v4 M43,58 q7,7 14,0', '#fff', 5)),
  up: () => ic(line('M50,80 V24 M26,46 L50,22 L74,46', '#fff', 13)),
  star: () => ic(star(50, 53, 44, '#ffcf45')),
  starOff: () => ic(star(50, 53, 44, '#e3cdea')),
  zzz: () => ic(line('M16,46 H48 L16,84 H48', '#a583ea', 11) + line('M62,16 H84 L62,42 H84', '#a583ea', 9)),
  gift: () => ic(`<rect x="16" y="44" width="68" height="42" rx="6" fill="#ff7a9e"/><rect x="10" y="30" width="80" height="20" rx="6" fill="#ff9db5"/><rect x="43" y="30" width="14" height="56" fill="#ffe27a"/>${line('M50,30 Q26,26 32,14 Q42,8 50,30 Q58,8 68,14 Q74,26 50,30', '#ffcf45', 7)}`),
  // recipes
  espresso: () => ic(ell(50, 80, 36, 10, '#fff') + path('M24,42 L30,76 H70 L76,42Z', '#fff') + line('M77,48 q14,0 12,12 q-2,10 -16,10', INK, 7) + ell(50, 42, 26, 9, '#8a4b2f') + line('M42,26 q-5,-7 0,-14 M58,26 q-5,-7 0,-14', '#d9b8a5', 6)),
  latte: () => ic(ell(50, 82, 36, 10, '#ffb3c6') + path('M20,36 Q22,78 50,78 Q78,78 80,36Z', '#ffd0dc') + ell(50, 36, 30, 13, '#c98a5a') + heart(50, 38, .7, '#fff')),
  milk: () => ic(path('M34,34 V22 H66 V34 Q76,44 76,54 V84 Q76,90 70,90 H30 Q24,90 24,84 V54 Q24,44 34,34Z', '#fff') + rect(30, 12, 40, 14, 5, '#8fc4f5') + paw(50, 66, 1.1, '#8fc4f5')),
  cupcake: () => ic(path('M22,54 L32,88 H68 L78,54Z', '#8fdcd8') + path('M14,54 Q12,38 28,36 Q32,18 50,18 Q68,18 72,36 Q88,38 86,54 Q68,64 50,56 Q32,64 14,54Z', '#ffb3c6') + `<circle cx="50" cy="16" r="8" fill="#ff4f72" ${s(5)}/>`),
  matcha: () => ic(path('M16,40 Q18,84 50,84 Q82,84 84,40Z', '#fff') + ell(50, 40, 34, 14, '#9ad67c') + line('M36,40 q8,-7 15,0 q7,6 14,-1', '#dff5cf', 5) + path('M34,82 h32 v8 h-32Z', '#eeb878')),
  taiyaki: () => ic(path('M8,50 Q26,20 62,34 L90,22 Q84,50 90,78 L62,66 Q26,80 8,50Z', '#eeb060') + line('M42,38 q9,12 0,24 M58,40 q7,10 0,20', INK, 5) + `<circle cx="25" cy="46" r="5" fill="${INK}"/>`),
  parfait: () => ic(path('M26,34 L42,76 H58 L74,34Z', '#ffe7f0') + `<path d="M33,48 L37,60 H63 L67,48Z" fill="#ff7a9e"/>` + ell(50, 88, 22, 6, '#fff') + line('M50,76 V84', INK, 9) + `<circle cx="38" cy="28" r="13" fill="#fff" ${s(6)}/><circle cx="62" cy="28" r="13" fill="#cda5f5" ${s(6)}/><circle cx="50" cy="14" r="8" fill="#ff4f72" ${s(5)}/>`),
  soda: () => ic(path('M28,34 L34,90 H66 L72,34Z', '#8be0b0') + line('M58,34 L68,8', INK, 7) + path('M26,34 Q28,16 50,16 Q72,16 74,34Z', '#fff') + `<circle cx="44" cy="58" r="4" fill="#fff"/><circle cx="56" cy="70" r="4" fill="#fff"/><circle cx="36" cy="18" r="7" fill="#ff4f72" ${s(4)}/>`),
};
export const tree = (c, c2) => svg([-60, -150, 120, 165], `<ellipse cx="0" cy="0" rx="50" ry="10" fill="${INK}" opacity=".2"/>${rect(-11, -44, 22, 40, 5, '#eeb878')}<circle cx="0" cy="-88" r="50" fill="${c}" ${S}/><ellipse cx="-16" cy="-106" rx="14" ry="9" fill="${c2}"/>`);
export const cloud = () => svg([0, 0, 200, 110], path('M30,100 Q4,96 10,72 Q16,54 40,56 Q44,18 84,18 Q112,18 122,42 Q156,30 166,58 Q196,62 188,86 Q184,100 166,100Z', '#fff'));
export const pawCursor = () => ic(path('M50,40 Q80,44 80,70 Q80,94 50,94 Q20,94 20,70 Q20,44 50,40Z', '#fff6e8', s(6)) + [[20, 38], [40, 20], [62, 20], [82, 38]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="12" fill="#fff6e8" ${s(6)}/>`).join('') + ell(50, 70, 17, 13, '#ff9db5', ''));

export const uri = (markup) => `data:image/svg+xml,${encodeURIComponent(markup)}`;
const cache = new Map();
/** Data URI for a lazily drawn piece of art, cached by key. */
export function artUri(key, draw) { if (!cache.has(key)) cache.set(key, uri(draw())); return cache.get(key); }
export const icon = (n) => artUri(`i:${n}`, ICON[n]);
export const furnUri = (id) => artUri(`f:${id}`, () => furniture(id));
export const stickerUri = (id) => artUri(`s:${id}`, () => furnitureSticker(id));
