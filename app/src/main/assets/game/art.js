// Everything the game draws, as SVG strings, plus the cache that turns them into image addresses.
export { INK, svg } from './art-base.js';
export { MOODS, CAT_BOX, cat, catPortrait, catHeadIcon, mysteryCat } from './art-cats.js';
export { PERSON_BOX, guest } from './art-people.js';
export { FURN_ART, furniture, furnBox } from './art-furniture.js';
export { capsule, capsuleHalf, token, CAPSULE_COLORS } from './art-capsule.js';
export { MACHINE, KNOB, machineAll, machineBody, machineBalls, machineFront, machineKnob, machineFlap } from './art-machine.js';
export { ICON, tree, cloud } from './art-icons.js';
import { furniture } from './art-furniture.js';
import { ICON } from './art-icons.js';

export const uri = (markup) => `data:image/svg+xml,${encodeURIComponent(markup)}`;
const cache = new Map();
/** Data URI for a lazily drawn piece of art, cached by key. */
export function artUri(key, draw) { if (!cache.has(key)) cache.set(key, uri(draw())); return cache.get(key); }
export const icon = (n) => artUri(`i:${n}`, ICON[n]);
export const furnUri = (id) => artUri(`f:${id}`, () => furniture(id));
