// Shared drawing helpers and the palette of the "Soft doodle" style:
// one thin warm brown line, flat muted colours, no gradients and no white edges.

export const INK = '#6a5147';
export const C = {
  paper: '#fffdf8', cream: '#fff6e8', rope: '#f2e2c4', wood: '#d7ab7c', wood2: '#b98a5e', coffee: '#b98058',
  red: '#e8857a', coral: '#ee9d92', pink: '#f4bdb0', pink2: '#fbdcd0', yellow: '#f3c65f', yellow2: '#fae3a4',
  teal: '#8ccbbd', teal2: '#a9d8cc', teal3: '#c6e8de', lilac: '#b7a5cf', lilac2: '#d6cae5', blue: '#9db8dc', blue2: '#b9cde6', blue3: '#d0def0',
  leaf: '#94c08a', leaf2: '#7aac78', pot: '#e3a07c', sky: '#cfe8ee', water: '#a9d3e8', steel: '#cfc9c8', board: '#6d7a72', blush: '#f3a493', dark: '#5a4a4c',
};

/** Stroke attributes for a line of the given width. */
export const s = (w = 4) => `stroke="${INK}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
export const S = s(4);
export const path = (d, fill, extra = S) => `<path d="${d}" fill="${fill}" ${extra}/>`;
export const line = (d, w = 4, color = INK) => `<path d="${d}" fill="none" stroke="${color}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
export const rect = (x, y, w, h, r, fill, extra = S) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}" ${extra}/>`;
export const ell = (x, y, rx, ry, fill, extra = S) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${fill}" ${extra}/>`;
export const g = (x, y, body, t = '') => `<g transform="translate(${x} ${y}) ${t}">${body}</g>`;
/** A thick coloured stroke with an outline, for tails, arms and legs. */
export const limb = (d, fill, w, o = 4) => line(d, w + o * 2) + line(d, w, fill);
export const shadow = (cx, rx, cy = -3, ry = 7) => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="${INK}" opacity=".16"/>`;

const HEART = 'M0,16 C-30,-4 -18,-24 -6,-18 Q-1,-16 0,-9 Q1,-16 6,-18 C18,-24 30,-4 0,16Z';
export const heart = (x, y, k, fill, extra = '') => `<path transform="translate(${x} ${y}) scale(${k})" d="${HEART}" fill="${fill}" ${extra}/>`;
export const paw = (x, y, k, fill, extra = '') => `<g transform="translate(${x} ${y}) scale(${k})" fill="${fill}" ${extra}><ellipse cx="0" cy="6" rx="10" ry="8"/><circle cx="-12" cy="-3" r="4.5"/><circle cx="-5" cy="-11" r="4.5"/><circle cx="5" cy="-11" r="4.5"/><circle cx="12" cy="-3" r="4.5"/></g>`;
export const star = (x, y, r, fill, extra = '') => {
  let d = '';
  for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r * .5 : r; d += `${i ? 'L' : 'M'}${(x + q * Math.cos(a)).toFixed(1)},${(y + q * Math.sin(a)).toFixed(1)}`; }
  return `<path d="${d}Z" fill="${fill}" ${extra}/>`;
};

const rgb = (c) => { const h = c.length === 4 ? [...c.slice(1)].map((x) => x + x).join('') : c.slice(1); return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16)); };
export const mix = (a, b, t) => { const q = rgb(b); return `#${rgb(a).map((v, i) => Math.round(v + (q[i] - v) * t).toString(16).padStart(2, '0')).join('')}`; };
export const isDark = (c) => { const [r, gr, b] = rgb(c); return r * .3 + gr * .59 + b * .11 < 140; };

let clips = 0;
export const clip = (d, body) => { const id = `c${clips++}`; return `<clipPath id="${id}"><path d="${d}"/></clipPath><g clip-path="url(#${id})">${body}</g>`; };
export const svg = (box, body) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${box.join(' ')}" width="${box[2]}" height="${box[3]}">${body}</svg>`;
