// Game content: cats, guests, furniture, recipes, rooms, upgrades and tuning numbers.

const EYE = { violet: ['#4a2a6b', '#b57be0'], amber: ['#d98c1f', '#ffe27a'], blue: ['#1f6fb5', '#8fdcf7'], green: ['#2f8a5b', '#b8f09a'], rose: ['#b53a6b', '#ffb3d0'] };
const c = (name, stars, level, loves, look) => ({ name, stars, level, loves, eye: EYE[look.e || 'violet'], ...look });
const orange = { base: '#ffbe73', top: '#ffd08f', base2: '#ffc982', belly: '#fff1d6', mark: '#ef8f3c' };
const blue = { base: '#a9c8f0', top: '#bcd6f7', belly: '#eef6ff', mark: '#6b93cf' };
const pink = { base: '#ffb9c9', top: '#ffcdd8', belly: '#fff0f3', mark: '#ff8fab' };
const white = { base: '#fbf7ff', top: '#ffffff', belly: '#ffffff' };
const black = { base: '#4a4060', top: '#544a6c', dark: true, belly: '#fff' };
const cream = { base: '#fdeccc', top: '#fff3dc', belly: '#fff8ea' };
const gray = { base: '#b9b4c9', top: '#cbc7d8', belly: '#f3f1f8', mark: '#8a84a3' };
const brown = { base: '#b98463', top: '#c99577', belly: '#fbe8d6', mark: '#8a5a40' };

export const CATS = [
  c('Caramel', 1, 1, [], { ...orange, pattern: 'tabby' }),
  c('Domino', 1, 1, [], { ...black, pattern: 'tuxedo', mark: '#fff', e: 'green', acc: 'bow' }),
  c('Patches', 1, 1, ['tableTeal'], { ...white, pattern: 'calico', mark: '#7a5a6b', mark2: '#ffb060' }),
  c('Misty', 1, 1, ['cushionPurple'], { ...blue, pattern: 'tabby' }),
  c('Peach', 1, 2, ['sofa'], { ...pink, pattern: 'tabby' }),
  c('Cocoa', 2, 2, ['tower'], { ...cream, pattern: 'siamese', mark: '#8a5d66', e: 'blue' }),
  c('Snow', 1, 2, ['cushionPink'], { ...white, e: 'blue' }),
  c('Biscuit', 1, 3, ['bowlFood', 'stoolYellow'], { ...cream, pattern: 'spots', mark: '#e6b26b' }),
  c('Pepper', 1, 3, ['plantPurple'], { ...gray, pattern: 'tabby', e: 'green' }),
  c('Mochi', 2, 3, ['bowlMilk', 'cushionPink'], { ...white, pattern: 'cap', mark: '#d8d0e6', acc: 'bow' }),
  c('Toffee', 1, 4, ['beanbag'], { ...brown, pattern: 'tabby', e: 'green' }),
  c('Olive', 1, 4, ['cactus'], { ...black, pattern: 'none', base: '#5b5470', e: 'green' }),
  c('Waffles', 2, 4, ['tableSmall', 'stoolTeal'], { ...orange, pattern: 'cap', mark: '#fff1d6' }),
  c('Bubbles', 2, 5, ['fishTank'], { ...blue, pattern: 'spots', mark: '#fff', e: 'blue' }),
  c('Pixel', 2, 5, ['radio', 'stoolPurple'], { ...gray, pattern: 'half', mark: '#5b5470', e: 'amber', acc: 'glasses' }),
  c('Rosie', 2, 5, ['flowers', 'armchair'], { ...pink, pattern: 'heart', mark: '#ff6b86', acc: 'flower' }),
  c('Marmalade', 2, 6, ['kotatsu'], { ...orange, pattern: 'spots', mark: '#ef8f3c', acc: 'scarf' }),
  c('Noodle', 1, 6, ['tunnel'], { ...cream, pattern: 'tabby', mark: '#dca46a' }),
  c('Jellybean', 2, 6, ['yarn', 'beanbag'], { ...white, base: '#c9f0d2', top: '#dcf7e2', pattern: 'spots', mark: '#8fd6a5', e: 'green' }),
  c('Tiramisu', 2, 7, ['tablePink', 'bench'], { ...brown, pattern: 'tuxedo', mark: '#fff1d6', e: 'amber' }),
  c('Nori', 2, 7, ['scratcher'], { ...black, pattern: 'eyepatch', mark: '#7d7396', e: 'green', acc: 'bell' }),
  c('Clover', 2, 7, ['plantPink', 'plantPurple'], { ...white, pattern: 'eyepatch', mark: '#a9d99a', e: 'green', acc: 'leaf' }),
  c('Butterscotch', 2, 8, ['catHouse'], { ...orange, base: '#ffd98a', top: '#ffe6a8', pattern: 'siamese', mark: '#d9944a', e: 'blue' }),
  c('Plum', 2, 8, ['cushionPurple', 'lamp'], { ...gray, base: '#c7aef0', top: '#d8c5f7', pattern: 'tabby', mark: '#9a78d6' }),
  c('Pistachio', 2, 8, ['hammock'], { ...cream, base: '#d5e8b0', top: '#e3f0c6', pattern: 'cap', mark: '#a8c97a', e: 'green' }),
  c('Captain', 3, 9, ['fishTank', 'rugFish'], { ...white, pattern: 'eyepatch', mark: '#4a4060', acc: 'scarf', e: 'blue' }),
  c('Soba', 2, 9, ['kotatsu', 'bowlFood'], { ...gray, pattern: 'siamese', mark: '#6b6480', e: 'amber' }),
  c('Melody', 3, 9, ['piano'], { ...white, pattern: 'half', mark: '#4a4060', acc: 'bow', e: 'rose' }),
  c('Tofu', 2, 10, ['cushionPink', 'rugRound'], { ...white, belly: '#fff', acc: 'bell', e: 'amber' }),
  c('Chef Basil', 3, 10, ['tableTeal', 'bookshelf'], { ...gray, pattern: 'tuxedo', mark: '#fff', acc: 'chef', e: 'green' }),
  c('Sherbet', 3, 10, ['tableHeart', 'flowers'], { ...pink, pattern: 'half', mark: '#ffe08a', e: 'rose' }),
  c('Ziggy', 2, 11, ['tunnel', 'yarn'], { ...orange, pattern: 'half', mark: '#4a4060', e: 'amber' }),
  c('Monet', 3, 11, ['picture', 'flowers'], { ...cream, pattern: 'calico', mark: '#8fc4f5', mark2: '#ff9db5', acc: 'beret' }),
  c('Pebble', 2, 11, ['fountain'], { ...gray, pattern: 'spots', mark: '#8a84a3', e: 'blue' }),
  c('Cinnamon', 2, 12, ['armchair', 'lamp'], { ...brown, pattern: 'cap', mark: '#8a5a40', acc: 'scarf' }),
  c('Disco', 3, 12, ['jukebox'], { ...black, pattern: 'stars', mark: '#ffd34d', e: 'rose', acc: 'glasses' }),
  c('Frost', 3, 12, ['xmasTree'], { ...blue, base: '#d6ecff', top: '#eaf6ff', pattern: 'cap', mark: '#a5d2f5', e: 'blue', acc: 'santa' }),
  c('Mango', 2, 13, ['hammock', 'stoolYellow'], { ...orange, base: '#ffc94d', top: '#ffdb7a', pattern: 'eyepatch', mark: '#ff9d42' }),
  c('Merlin', 4, 13, ['bookshelf', 'lanterns'], { ...gray, base: '#8f7bd0', top: '#a795e0', pattern: 'stars', mark: '#ffe27a', acc: 'wizard', e: 'amber' }),
  c('Duchess', 4, 14, ['sofa', 'piano', 'clock'], { ...white, pattern: 'cap', mark: '#e6d6c2', acc: 'crown', e: 'blue' }),
  c('Bamboo', 3, 14, ['plantPurple', 'fountain', 'bench'], { ...white, pattern: 'eyepatch', mark: '#6fbf87', acc: 'leaf', e: 'green' }),
  c('Gizmo', 3, 15, ['jukebox', 'radio'], { ...gray, base: '#8fdcd8', top: '#abe8e4', pattern: 'half', mark: '#ff9db5', acc: 'glasses' }),
  c('Velvet', 4, 15, ['neonHeart', 'tableHeart'], { ...black, base: '#7a2f55', top: '#8f3c66', pattern: 'heart', mark: '#ff8fab', e: 'rose', acc: 'bow' }),
  c('Comet', 4, 16, ['towerGrand', 'lanterns'], { ...black, base: '#33406e', top: '#46568c', pattern: 'stars', mark: '#fff', e: 'blue' }),
  c('Honeydew', 3, 16, ['catHouse', 'hammock', 'flowers'], { ...cream, base: '#c9f0a8', top: '#e3f8cd', pattern: 'tabby', mark: '#8fd67c', acc: 'flower', e: 'green' }),
  c('Angel', 5, 18, ['towerGrand', 'piano', 'neonHeart'], { ...white, acc: 'halo', e: 'rose', pattern: 'heart', mark: '#ffd34d' }),
  c('Prism', 5, 20, ['fishTank', 'jukebox', 'lanterns'], { ...pink, base: '#8fc4f5', top: '#ffb3d6', base2: '#cda5f5', pattern: 'stars', mark: '#fff', e: 'rose', tail: '#ffe27a' }),
  c('Golden Maneki', 5, 22, ['goldenPaw', 'towerGrand'], { ...orange, base: '#ffd34d', top: '#ffe88a', pattern: 'tabby', mark: '#d98c1f', acc: 'crown', e: 'amber' }),
];

export const BARISTA = { base: '#4a4060', top: '#544a6c', dark: true, belly: '#fff', pattern: 'tuxedo', mark: '#fff', eye: EYE.amber, acc: 'chef' };

export const GUESTS = [
  { kind: 'bunny', base: '#fff3f6', ear: '#ffb3c6', shirt: '#8fc4f5' },
  { kind: 'bear', base: '#d9a273', ear: '#ffe0c2', shirt: '#ff9db5' },
  { kind: 'chick', base: '#ffe27a', shirt: '#8fdcd8' },
  { kind: 'frog', base: '#a5e08f', shirt: '#ffd95c' },
  { kind: 'panda', base: '#ffffff', mark: '#5b5470', ear: '#8a84a3', shirt: '#cda5f5' },
  { kind: 'bunny', base: '#d9c8b8', ear: '#ffc9d6', shirt: '#ffd95c' },
];

// layer: floor blocks the tile, rug lies under things, wall hangs on the back wall.
// perch: where a cat can sit, in art units from the bottom left. seat: a guest can sit here. table: guests eat here.
const f = (id, name, tab, w, h, price, level, extra = {}) => ({ id, name, tab, w, h, price, level, layer: 'floor', cozy: Math.max(1, Math.round(price / 60)), ...extra });
export const FURNITURE = [
  f('counter', 'Coffee counter', 'fixed', 4, 2, 0, 1, { fixed: true }),
  f('stoolTeal', 'Mint stool', 'seats', 1, 1, 60, 1, { seat: 1, perch: [[50, -52]] }),
  f('stoolYellow', 'Honey stool', 'seats', 1, 1, 40, 1, { seat: 1, perch: [[50, -52]] }),
  f('stoolPurple', 'Lilac stool', 'seats', 1, 1, 60, 1, { seat: 1, perch: [[50, -52]] }),
  f('sofa', 'Kitty sofa', 'seats', 2, 1, 260, 2, { perch: [[95, -40]] }),
  f('beanbag', 'Bean bag', 'seats', 1, 1, 180, 3, { perch: [[44, -40]] }),
  f('bench', 'Park bench', 'seats', 2, 1, 320, 5, { perch: [[60, -44], [145, -44]] }),
  f('armchair', 'Cozy armchair', 'seats', 1, 1, 380, 5, { perch: [[50, -38]] }),
  f('tableTeal', 'Mint table', 'tables', 2, 1, 150, 1, { table: 1 }),
  f('tableSmall', 'Bistro table', 'tables', 1, 1, 110, 2, { table: 1 }),
  f('tablePink', 'Sakura table', 'tables', 2, 1, 280, 4, { table: 1 }),
  f('kotatsu', 'Kotatsu', 'tables', 2, 1, 520, 6, { table: 1 }),
  f('tableHeart', 'Heart table', 'tables', 2, 1, 900, 9, { table: 1 }),
  f('cushionPurple', 'Lilac cushion', 'cats', 1, 1, 90, 1, { perch: [[42, -20]], bed: 1 }),
  f('bowlFood', 'Fish bowl', 'cats', 1, 1, 50, 1),
  f('cushionPink', 'Rose cushion', 'cats', 1, 1, 120, 2, { perch: [[42, -20]], bed: 1 }),
  f('bowlMilk', 'Milk bowl', 'cats', 1, 1, 80, 2),
  f('tower', 'Cat tower', 'cats', 2, 1, 240, 2, { perch: [[52, -226], [148, -130]], bed: 1 }),
  f('yarn', 'Yarn basket', 'cats', 1, 1, 210, 4),
  f('scratcher', 'Scratching post', 'cats', 1, 1, 260, 5),
  f('tunnel', 'Play tunnel', 'cats', 2, 1, 420, 6),
  f('catHouse', 'Cat house', 'cats', 2, 1, 640, 7, { perch: [[92, -136]] }),
  f('hammock', 'Hammock', 'cats', 2, 1, 700, 8, { perch: [[92, -40]], bed: 1 }),
  f('fountain', 'Water fountain', 'cats', 1, 1, 820, 10),
  f('towerGrand', 'Grand cat tower', 'cats', 2, 1, 2200, 14, { perch: [[50, -310], [150, -200]], bed: 1 }),
  f('plantPurple', 'Lilac plant', 'decor', 1, 1, 70, 1),
  f('plantPink', 'Rose plant', 'decor', 1, 1, 70, 1),
  f('rugCat', 'Kitty rug', 'decor', 4, 2, 200, 1, { layer: 'rug' }),
  f('cactus', 'Happy cactus', 'decor', 1, 1, 130, 3),
  f('lamp', 'Kitty lamp', 'decor', 1, 1, 190, 3),
  f('bookshelf', 'Bookshelf', 'decor', 2, 1, 340, 3),
  f('flowers', 'Flower vase', 'decor', 1, 1, 160, 4),
  f('radio', 'Retro radio', 'decor', 1, 1, 300, 4),
  f('fishTank', 'Fish tank', 'decor', 2, 1, 560, 5),
  f('rugRound', 'Paw rug', 'decor', 3, 2, 380, 6, { layer: 'rug' }),
  f('rugFish', 'Fish rug', 'decor', 3, 1, 420, 8, { layer: 'rug' }),
  f('piano', 'Pink piano', 'decor', 2, 1, 1200, 9),
  f('xmasTree', 'Holiday tree', 'decor', 1, 1, 900, 10),
  f('jukebox', 'Jukebox', 'decor', 1, 1, 1500, 12),
  f('goldenPaw', 'Golden paw', 'decor', 1, 1, 5000, 18),
  f('window', 'Awning window', 'walls', 2, 1, 120, 1, { layer: 'wall' }),
  f('menuBoard', 'Menu board', 'walls', 2, 1, 100, 1, { layer: 'wall' }),
  f('picture', 'Cat portrait', 'walls', 1, 1, 140, 2, { layer: 'wall' }),
  f('clock', 'Cat clock', 'walls', 1, 1, 180, 3, { layer: 'wall' }),
  f('wallShelf', 'Wall shelf', 'walls', 2, 1, 240, 4, { layer: 'wall' }),
  f('bunting', 'Bunting', 'walls', 3, 1, 260, 5, { layer: 'wall' }),
  f('neonHeart', 'Neon heart', 'walls', 1, 1, 750, 9, { layer: 'wall' }),
  f('lanterns', 'Paw lanterns', 'walls', 2, 1, 880, 11, { layer: 'wall' }),
];
export const FURN = Object.fromEntries(FURNITURE.map((x) => [x.id, x]));
export const TABS = [['seats', 'Seats'], ['tables', 'Tables'], ['cats', 'Cats'], ['decor', 'Decor'], ['walls', 'Walls']];

export const RECIPES = [
  { id: 'espresso', name: 'Pawspresso', level: 1, cost: 0, price: 12 },
  { id: 'milk', name: 'Warm milk', level: 1, cost: 120, price: 18 },
  { id: 'latte', name: 'Cat-puccino', level: 2, cost: 300, price: 27 },
  { id: 'cupcake', name: 'Kitty cupcake', level: 3, cost: 700, price: 40 },
  { id: 'matcha', name: 'Meowtcha', level: 5, cost: 1500, price: 58 },
  { id: 'taiyaki', name: 'Fishy taiyaki', level: 7, cost: 3200, price: 82 },
  { id: 'soda', name: 'Melon soda', level: 9, cost: 6500, price: 115 },
  { id: 'parfait', name: 'Purrfait', level: 12, cost: 13000, price: 165 },
];
export const RECIPE = Object.fromEntries(RECIPES.map((r) => [r.id, r]));

export const UPGRADES = [
  { id: 'machine', name: 'Faster machine', text: 'Drinks brew 12% quicker', icon: 'espresso', max: 6, cost: 180 },
  { id: 'sign', name: 'Street sign', text: 'Guests arrive 12% sooner', icon: 'gift', max: 6, cost: 220 },
  { id: 'tips', name: 'Tip jar', text: 'Guests pay 10% more', icon: 'coin', max: 10, cost: 260 },
  { id: 'treats', name: 'Treat jar', text: 'Cats give 1 more heart', icon: 'smile', max: 5, cost: 400 },
  { id: 'helper', name: 'Barista helper', text: 'Serves waiting guests by itself', icon: 'cat', max: 3, cost: 900 },
];

export const WALLPAPERS = [
  { id: 'rose', name: 'Rose stripes', price: 0, a: '#ffe0ea', b: '#ffcfdd', base: '#fff9ee', kind: 'stripe' },
  { id: 'mint', name: 'Mint stripes', price: 250, a: '#d6f5ee', b: '#bdeae0', base: '#ffffff', kind: 'stripe' },
  { id: 'lilac', name: 'Lilac dots', price: 350, a: '#e6d9fc', b: '#d3bff7', base: '#fff9ee', kind: 'dot' },
  { id: 'sky', name: 'Sky clouds', price: 500, a: '#cbeafc', b: '#ffffff', base: '#fff4d6', kind: 'cloud' },
  { id: 'honey', name: 'Honey hearts', price: 650, a: '#ffeebd', b: '#ffd98a', base: '#ffffff', kind: 'heart' },
  { id: 'hedge', name: 'Garden hedge', price: 800, a: '#a5e0a8', b: '#86cf92', base: '#ffffff', kind: 'hedge' },
  { id: 'night', name: 'Starry night', price: 1200, a: '#5b4a8f', b: '#ffe27a', base: '#d3bff7', kind: 'star' },
];
export const FLOORS = [
  { id: 'peach', name: 'Peach tiles', price: 0, a: '#ffe8c2', b: '#ffdbaa', deco: '#f5c78c' },
  { id: 'mint', name: 'Mint tiles', price: 250, a: '#dcf5ec', b: '#c3ebdd', deco: '#9ed9c5' },
  { id: 'lilac', name: 'Lilac tiles', price: 350, a: '#efe6fd', b: '#e0d1fa', deco: '#c6aef2' },
  { id: 'rose', name: 'Rose tiles', price: 500, a: '#ffe9ef', b: '#ffd5e0', deco: '#ffb3c6' },
  { id: 'grass', name: 'Soft grass', price: 800, a: '#c5efb4', b: '#b3e6a4', deco: '#8fd187' },
  { id: 'sky', name: 'Pool tiles', price: 900, a: '#d3effc', b: '#b9e4f8', deco: '#8fcdee' },
  { id: 'choco', name: 'Choco check', price: 1200, a: '#f3dcc6', b: '#c99577', deco: '#b98463' },
];

export const COLS = 7;
export const ROOMS = [
  { id: 'cafe', name: 'Cafe', level: 1, price: 0, rows: 8, maxRows: 12, cats: 5, wall: 'rose', floor: 'peach', guests: true },
  { id: 'garden', name: 'Garden terrace', level: 4, price: 1500, rows: 8, maxRows: 12, cats: 3, wall: 'hedge', floor: 'grass', guests: true, art: 'plantPink' },
  { id: 'nap', name: 'Nap room', level: 8, price: 4500, rows: 8, maxRows: 12, cats: 6, wall: 'lilac', floor: 'lilac', art: 'cushionPurple' },
  { id: 'bakery', name: 'Bakery', level: 9, price: 9000, rows: 8, maxRows: 12, cats: 3, wall: 'honey', floor: 'choco', guests: true, art: 'tablePink' },
  { id: 'salon', name: 'Salon', level: 10, price: 14000, rows: 8, maxRows: 12, cats: 6, wall: 'mint', floor: 'rose', art: 'armchair' },
  { id: 'pond', name: 'Fish pond', level: 12, price: 22000, rows: 8, maxRows: 12, cats: 6, wall: 'sky', floor: 'sky', art: 'fishTank' },
];
export const ROOM = Object.fromEntries(ROOMS.map((r) => [r.id, r]));

/** Total cozy points needed to reach a level. */
export const xpFor = (level) => Math.round(45 * (level - 1) + 30 * (level - 1) ** 2);
export const MAX_LEVEL = 30;
export const adoptCost = (cat) => 5 + cat.level * 6 + cat.stars * cat.stars * 6;
export const recipeUpCost = (r, lv) => Math.round((60 + r.cost * .35) * 1.55 ** (lv - 1));
export const upgradeCost = (u, lv) => Math.round(u.cost * 1.9 ** lv);
export const growCost = (room, rows) => Math.round((300 + room.price * .25) * (1 + (rows - room.rows) * .75));
