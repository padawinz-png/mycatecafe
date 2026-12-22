// Game content: cats, guests, furniture, recipes, rooms, upgrades and tuning numbers.

const c = (name, stars, level, loves, look) => ({ name, stars, level, loves, ...look });
const orange = { base: '#f1b877', mark: '#c98548' };
const blue = { base: '#b7c8dd', mark: '#8299bb' };
const pink = { base: '#f5c9c0', mark: '#e2968d' };
const white = { base: '#fffdf8' };
const black = { base: '#6b5f68' };
const cream = { base: '#f8ead2' };
const gray = { base: '#c2bcb9', mark: '#8b8383' };
const brown = { base: '#bd9073', mark: '#8d634b' };

export const CATS = [
  c('Caramel', 1, 1, [], { ...orange, pattern: 'tabby' }),
  c('Domino', 1, 1, [], { ...black, pattern: 'tuxedo', mark: '#fffdf8', acc: 'bow' }),
  c('Patches', 1, 1, ['tableTeal'], { ...white, pattern: 'calico', mark: '#8d7a78', mark2: '#f1b877' }),
  c('Misty', 1, 1, ['cushionPurple'], { ...blue, pattern: 'tabby' }),
  c('Peach', 1, 2, ['sofa'], { ...pink, pattern: 'tabby' }),
  c('Cocoa', 2, 2, ['tower'], { ...cream, pattern: 'siamese', mark: '#9a7a6c' }),
  c('Snow', 1, 2, ['cushionPink'], { ...white }),
  c('Biscuit', 1, 3, ['bowlFood', 'stoolYellow'], { ...cream, pattern: 'spots', mark: '#dcb27c' }),
  c('Pepper', 1, 3, ['plantPurple'], { ...gray, pattern: 'tabby' }),
  c('Mochi', 2, 3, ['bowlMilk', 'cushionPink'], { ...white, pattern: 'cap', mark: '#cfc6d6', acc: 'bow' }),
  c('Toffee', 1, 4, ['beanbag'], { ...brown, pattern: 'tabby' }),
  c('Olive', 1, 4, ['cactus'], { ...black, pattern: 'none', base: '#6f6672' }),
  c('Waffles', 2, 4, ['tableSmall', 'stoolTeal'], { ...orange, pattern: 'cap', mark: '#fff3dd' }),
  c('Bubbles', 2, 5, ['fishTank'], { ...blue, pattern: 'spots', mark: '#fffdf8' }),
  c('Pixel', 2, 5, ['radio', 'stoolPurple'], { ...gray, pattern: 'half', mark: '#6f6672', acc: 'glasses' }),
  c('Rosie', 2, 5, ['flowers', 'armchair'], { ...pink, pattern: 'heart', mark: '#e8857a', acc: 'flower' }),
  c('Marmalade', 2, 6, ['kotatsu'], { ...orange, pattern: 'spots', mark: '#d08f52', acc: 'scarf' }),
  c('Noodle', 1, 6, ['tunnel'], { ...cream, pattern: 'tabby', mark: '#cfa06e' }),
  c('Jellybean', 2, 6, ['yarn', 'beanbag'], { ...white, base: '#cfe5d0', pattern: 'spots', mark: '#94c08a' }),
  c('Tiramisu', 2, 7, ['tablePink', 'bench'], { ...brown, pattern: 'tuxedo', mark: '#fff3dd' }),
  c('Nori', 2, 7, ['scratcher'], { ...black, pattern: 'eyepatch', mark: '#9b8fa0', acc: 'bell' }),
  c('Clover', 2, 7, ['plantPink', 'plantPurple'], { ...white, pattern: 'eyepatch', mark: '#b9c98a', acc: 'leaf' }),
  c('Butterscotch', 2, 8, ['catHouse'], { ...orange, base: '#f6d99a', pattern: 'siamese', mark: '#c1905a' }),
  c('Plum', 2, 8, ['cushionPurple', 'lamp'], { ...gray, base: '#c9bbdc', pattern: 'tabby', mark: '#9f8bbd' }),
  c('Pistachio', 2, 8, ['hammock'], { ...cream, base: '#dbe3b8', pattern: 'cap', mark: '#b0c088' }),
  c('Captain', 3, 9, ['fishTank', 'rugFish'], { ...white, pattern: 'eyepatch', mark: '#6b5f68', acc: 'scarf' }),
  c('Soba', 2, 9, ['kotatsu', 'bowlFood'], { ...gray, pattern: 'siamese', mark: '#7a7078' }),
  c('Melody', 3, 9, ['piano'], { ...white, pattern: 'half', mark: '#6b5f68', acc: 'bow' }),
  c('Tofu', 2, 10, ['cushionPink', 'rugRound'], { ...white, acc: 'bell' }),
  c('Chef Basil', 3, 10, ['tableTeal', 'bookshelf'], { ...gray, pattern: 'tuxedo', mark: '#fffdf8', acc: 'chef' }),
  c('Sherbet', 3, 10, ['tableHeart', 'flowers'], { ...pink, pattern: 'half', mark: '#f7dc9a' }),
  c('Ziggy', 2, 11, ['tunnel', 'yarn'], { ...orange, pattern: 'half', mark: '#6b5f68' }),
  c('Monet', 3, 11, ['picture', 'flowers'], { ...cream, pattern: 'calico', mark: '#a9c3e0', mark2: '#eda89e', acc: 'beret' }),
  c('Pebble', 2, 11, ['fountain'], { ...gray, pattern: 'spots', mark: '#8b8383' }),
  c('Cinnamon', 2, 12, ['armchair', 'lamp'], { ...brown, pattern: 'cap', mark: '#8d634b', acc: 'scarf' }),
  c('Disco', 3, 12, ['jukebox'], { ...black, pattern: 'stars', mark: '#f3c65f', acc: 'glasses' }),
  c('Frost', 3, 12, ['xmasTree'], { ...blue, base: '#dce9f0', pattern: 'cap', mark: '#a9c9dd', acc: 'santa' }),
  c('Mango', 2, 13, ['hammock', 'stoolYellow'], { ...orange, base: '#f5c96b', pattern: 'eyepatch', mark: '#e3a05c' }),
  c('Merlin', 4, 13, ['bookshelf', 'lanterns'], { ...gray, base: '#a596c4', pattern: 'stars', mark: '#f9e1a0', acc: 'wizard' }),
  c('Duchess', 4, 14, ['sofa', 'piano', 'clock'], { ...white, pattern: 'cap', mark: '#e3d2bc', acc: 'crown' }),
  c('Bamboo', 3, 14, ['plantPurple', 'fountain', 'bench'], { ...white, pattern: 'eyepatch', mark: '#8fb98a', acc: 'leaf' }),
  c('Gizmo', 3, 15, ['jukebox', 'radio'], { ...gray, base: '#a3d2c8', pattern: 'half', mark: '#eda89e', acc: 'glasses' }),
  c('Velvet', 4, 15, ['neonHeart', 'tableHeart'], { ...black, base: '#8a5566', pattern: 'heart', mark: '#eda89e', acc: 'bow' }),
  c('Comet', 4, 16, ['towerGrand', 'lanterns'], { ...black, base: '#5b6484', pattern: 'stars', mark: '#fffdf8' }),
  c('Honeydew', 3, 16, ['catHouse', 'hammock', 'flowers'], { ...cream, base: '#d3e2b0', pattern: 'tabby', mark: '#a0bd80', acc: 'flower' }),
  c('Angel', 5, 18, ['towerGrand', 'piano', 'neonHeart'], { ...white, acc: 'halo', pattern: 'heart', mark: '#f3c65f' }),
  c('Prism', 5, 20, ['fishTank', 'jukebox', 'lanterns'], { ...pink, base: '#a9c3e0', pattern: 'stars', mark: '#fffdf8', tail: '#f9e1a0' }),
  c('Golden Maneki', 5, 22, ['goldenPaw', 'towerGrand'], { ...orange, base: '#f3c65f', pattern: 'tabby', mark: '#c98f3a', acc: 'crown' }),
  // Added in 1.2, shown as "New" in the gallery.
  c('Bandit', 2, 2, ['cushionPurple'], { base: '#cfc8c4', pattern: 'mask', mark: '#6f6672' }),
  c('Clementine', 2, 2, ['plantPink'], { ...orange, pattern: 'tabby', acc: 'orange' }),
  c('Pancake', 1, 2, ['tableSmall'], { base: '#f3d49b', pattern: 'dip', mark: '#fff6e0' }),
  c('Smokey', 1, 2, ['bowlFood'], { base: '#8f8a92', pattern: 'blaze', mark: '#fffdf8' }),
  c('Tiger Lily', 2, 3, ['tower'], { base: '#eda864', pattern: 'tiger', mark: '#7a5a4a', acc: 'flower' }),
  c('Maple', 1, 3, ['bookshelf'], { ...brown, pattern: 'tortie', mark: '#6b5048', mark2: '#eab070' }),
  c('Luna', 2, 3, ['lamp'], { ...black, pattern: 'moon', mark: '#f6d98a' }),
  c('Bean', 1, 3, ['beanbag'], { base: '#6f5348', pattern: 'brows', mark: '#d9a273' }),
  c('Cinnabun', 2, 4, ['cushionPink'], { base: '#f6e0c2', pattern: 'swirl', mark: '#b9805a' }),
  c('Daisy', 2, 4, ['flowers'], { base: '#e4ecc9', pattern: 'petals', mark: '#fffdf8', mark2: '#f3c65f' }),
  c('Skipper', 2, 4, ['fishTank'], { ...white, pattern: 'dip', mark: '#a9c3e0', acc: 'sailor' }),
  c('Pudding', 1, 4, ['bowlMilk'], { base: '#f7dfa6', pattern: 'cap', mark: '#a8714c' }),
  c('Strawberry', 2, 5, ['tablePink'], { ...pink, pattern: 'spots', mark: '#fff3dd', acc: 'berry' }),
  c('Buzz', 2, 5, ['plantPurple', 'flowers'], { base: '#f5cf74', pattern: 'tiger', mark: '#5f5058', acc: 'bee' }),
  c('Earl Grey', 2, 5, ['armchair'], { base: '#a5a3ad', pattern: 'tuxedo', mark: '#fffdf8', acc: 'bowtie' }),
  c('Popcorn', 1, 5, ['radio'], { base: '#fff4d2', pattern: 'spots', mark: '#f0cf7e' }),
  c('Truffle', 2, 6, ['kotatsu'], { base: '#77594e', pattern: 'none', acc: 'mushroom' }),
  c('Pip', 1, 6, ['yarn'], { base: '#fbeed3', pattern: 'eyepatch', mark: '#d39c62', acc: 'chick' }),
  c('Beats', 3, 6, ['radio', 'beanbag'], { base: '#b7a5cf', pattern: 'blaze', mark: '#f6effb', acc: 'phones' }),
  c('Lavender', 2, 6, ['plantPurple', 'cushionPurple'], { base: '#ded2ea', pattern: 'petals', mark: '#a78fc4', mark2: '#fae3a4' }),
  c('Rusty', 1, 7, ['scratcher'], { base: '#c9784f', pattern: 'blaze', mark: '#fbe8d6' }),
  c('Pearl', 3, 7, ['tableHeart', 'armchair'], { ...white, pattern: 'cap', mark: '#e8dfe6', acc: 'pearls' }),
  c('Fern', 2, 7, ['plantPink', 'cactus'], { base: '#b9d0a4', pattern: 'tabby', mark: '#7a9f72', acc: 'leaf' }),
  c('Pirate Pete', 3, 7, ['rugFish'], { ...gray, pattern: 'tabby', acc: 'patch' }),
  c('Oreo', 2, 8, ['bowlMilk', 'tableSmall'], { base: '#5f545c', pattern: 'dip', mark: '#fffdf8' }),
  c('Sunny', 2, 8, ['hammock', 'bench'], { base: '#f9dd8e', pattern: 'swirl', mark: '#e0a24e', acc: 'sunhat' }),
  c('Pumpkin', 2, 8, ['lanterns'], { base: '#eba866', pattern: 'tortie', mark: '#fff3dd', mark2: '#c4773f', acc: 'pumpkin' }),
  c('Dottie', 1, 8, ['rugRound'], { ...white, pattern: 'spots', mark: '#6b5f68' }),
  c('Rudy', 3, 9, ['xmasTree'], { ...brown, pattern: 'brows', mark: '#f4dfc6', acc: 'antlers' }),
  c('Confetti', 3, 9, ['bunting'], { ...white, pattern: 'tortie', mark: '#a3d2c8', mark2: '#f4bdb0', acc: 'party' }),
  c('Blueberry', 2, 9, ['tableTeal', 'fountain'], { base: '#8b9ac4', pattern: 'dip', mark: '#c9d3ea' }),
  c('Cookie', 2, 9, ['bookshelf', 'bowlMilk'], { base: '#dcb283', pattern: 'spots', mark: '#77543f' }),
  c('Shadow', 2, 10, ['catHouse'], { base: '#57505c', pattern: 'mask', mark: '#8d8296' }),
  c('Sir Whisker', 3, 10, ['piano', 'clock'], { base: '#c2bcb9', pattern: 'blaze', mark: '#fffdf8', acc: 'tophat' }),
  c('Melon', 2, 10, ['tunnel'], { base: '#b5d6a7', pattern: 'tiger', mark: '#6f9d6b' }),
  c('Bonbon', 2, 11, ['tableHeart'], { base: '#eec0cf', pattern: 'half', mark: '#a97a68', acc: 'clip' }),
  c('Sesame', 1, 11, ['cushionPink', 'bench'], { base: '#ddd6cd', pattern: 'spots', mark: '#6b5f58' }),
  c('Starling', 3, 11, ['neonHeart', 'lamp'], { base: '#5d6a8f', pattern: 'blaze', mark: '#dfe6f4', acc: 'star' }),
  c('Bamboozle', 3, 12, ['plantPurple', 'plantPink'], { ...white, pattern: 'mask', mark: '#5f545c' }),
  c('Apricot', 2, 12, ['hammock'], { base: '#f7c9a0', pattern: 'swirl', mark: '#e29a6a', acc: 'bell' }),
  c('Minty', 2, 13, ['fountain', 'tableTeal'], { base: '#c6e8de', pattern: 'dip', mark: '#8a6a5c' }),
  c('Cherry', 3, 13, ['jukebox', 'flowers'], { base: '#d98880', pattern: 'petals', mark: '#fbe4de', acc: 'bow' }),
  c('Tempura', 2, 14, ['kotatsu', 'bowlFood'], { base: '#f0c98a', pattern: 'tortie', mark: '#d8955a', mark2: '#fff3dd', acc: 'scarf' }),
  c('Midnight', 4, 15, ['lanterns', 'clock'], { base: '#4f4a68', pattern: 'moon', mark: '#f6e7b0', acc: 'pearls' }),
  c('Opal', 4, 16, ['fountain', 'fishTank'], { base: '#e9e4f3', pattern: 'tortie', mark: '#bfe0e6', mark2: '#f5cfd9' }),
  c('Professor', 4, 17, ['bookshelf', 'clock'], { base: '#a88672', pattern: 'brows', mark: '#ecd5bd', acc: 'glasses' }),
  c('Rose Queen', 4, 18, ['tableHeart', 'sofa', 'flowers'], { base: '#f3d3d6', pattern: 'petals', mark: '#d9808a', acc: 'crown' }),
  c('Blizzard', 4, 19, ['xmasTree', 'fountain'], { base: '#f3f8fb', pattern: 'tiger', mark: '#a9c4d8', acc: 'scarf' }),
  c('Nebula', 5, 21, ['towerGrand', 'neonHeart', 'lanterns'], { base: '#6f5f93', pattern: 'swirl', mark: '#f0b8cc', acc: 'star', tail: '#8fb4d8' }),
  c('Moon Empress', 5, 24, ['goldenPaw', 'piano', 'lanterns'], { base: '#fbf4e2', pattern: 'moon', mark: '#e3b04b', acc: 'halo', tail: '#f3dca0' }),
];

/** Cats from this position on are the newest batch. */
export const NEW_CATS = 48;

export const BARISTA = { skin: '#ffe6cf', hair: 'bun', hairColor: '#b87a55', wear: 'apron', top: '#fff9ec', leg: '#8c7d8f', shoe: '#f7efe2' };

export const GUESTS = [
  { skin: '#c68f68', hair: 'curly', hairColor: '#5a4a4c', wear: 'coat', top: '#f3c65f', leg: '#7f93b8', shoe: '#a86b4c', glasses: 1, scarf: '#e8857a' },
  { skin: '#f8d2ae', hair: 'long', hairColor: '#4d4658', wear: 'skirt', top: '#b9c98a', skirt: '#e8a79a', leg: '#8c7d8f', shoe: '#a86b4c' },
  { skin: '#ffe0c8', hair: 'bald', hairColor: '#d8d2cd', wear: 'sweater', top: '#9db8dc', leg: '#8a7a6c', shoe: '#7d5a48', glasses: 1, beard: 'tash' },
  { skin: '#dba880', hijab: '#b7a5cf', wear: 'dress', top: '#8ccbbd', leg: '#7f93b8', shoe: '#f7efe2' },
  { skin: '#ffe6cf', hair: 'short', hairColor: '#dd8f58', wear: 'hoodie', top: '#a9d8cc', leg: '#7f93b8', shoe: '#e8857a', freckles: 1 },
  { skin: '#ffe0c8', hair: 'pony', hairColor: '#efcf86', wear: 'hoodie', top: '#ee9d92', leg: '#8c7d8f', shoe: '#fffdf8' },
  { skin: '#94644c', hair: 'puffs', hairColor: '#4b3d40', wear: 'dress', top: '#f3c65f', leg: '#b7a5cf', shoe: '#e8857a' },
  { skin: '#f3c9a6', hair: 'short', hairColor: '#8a5f48', wear: 'sweater', top: '#94c08a', leg: '#6f6672', shoe: '#a86b4c', beard: 'full', hat: 'beanie', hatColor: '#e3a07c' },
];

// layer: floor blocks the tile, rug lies under things, wall hangs on the back wall.
// perch: where a cat can sit, in art units from the bottom left. seat: a guest can sit here. table: guests eat here.
// bed: cats sleep better here. toy: cats play next to it.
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
  f('yarn', 'Yarn basket', 'cats', 1, 1, 210, 4, { toy: 1 }),
  f('scratcher', 'Scratching post', 'cats', 1, 1, 260, 5, { toy: 1 }),
  f('tunnel', 'Play tunnel', 'cats', 2, 1, 420, 6, { toy: 1 }),
  f('catHouse', 'Cat house', 'cats', 2, 1, 640, 7, { perch: [[92, -136]] }),
  f('hammock', 'Hammock', 'cats', 2, 1, 700, 8, { perch: [[92, -40]], bed: 1 }),
  f('fountain', 'Water fountain', 'cats', 1, 1, 820, 10, { toy: 1 }),
  f('towerGrand', 'Grand cat tower', 'cats', 2, 1, 2200, 14, { perch: [[50, -310], [150, -200]], bed: 1 }),
  f('plantPurple', 'Lilac plant', 'decor', 1, 1, 70, 1),
  f('plantPink', 'Rose plant', 'decor', 1, 1, 70, 1),
  f('rugCat', 'Kitty rug', 'decor', 4, 2, 200, 1, { layer: 'rug' }),
  f('cactus', 'Happy cactus', 'decor', 1, 1, 130, 3),
  f('lamp', 'Kitty lamp', 'decor', 1, 1, 190, 3),
  f('bookshelf', 'Bookshelf', 'decor', 2, 1, 340, 3),
  f('flowers', 'Flower vase', 'decor', 1, 1, 160, 4),
  f('radio', 'Retro radio', 'decor', 1, 1, 300, 4),
  f('fishTank', 'Fish tank', 'decor', 2, 1, 560, 5, { toy: 1 }),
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
/** How a cat can feel, with the words shown to the player. */
export const FEELINGS = {
  neutral: ['Doing fine', 'Pet or feed this cat to cheer it up'], happy: ['Happy', 'Gives extra hearts and better tips'], content: ['Content', 'Likes it here'], playful: ['Playful', 'Having fun with a toy'],
  love: ['In love', 'Feels very loved'], surprised: ['Surprised', 'Did not expect that'], hungry: ['Hungry', 'Wants a fish'], sleepy: ['Sleepy', 'Needs a nap soon'], tired: ['Worn out', 'Send this cat to bed'],
  grumpy: ['Grumpy', 'Bored. Some attention would help'], sad: ['Sad', 'Needs care and rest'], asleep: ['Asleep', 'Resting. Beds make naps quicker'],
};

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
  { id: 'helper', name: 'Barista helper', text: 'Serves waiting guests by itself', icon: 'helper', max: 3, cost: 900 },
];

export const WALLPAPERS = [
  { id: 'rose', name: 'Peach wall', price: 0, a: '#f9e3d3', b: '#f6dac7', base: '#fff6e8', kind: 'stripe' },
  { id: 'mint', name: 'Mint stripes', price: 250, a: '#dcefe6', b: '#cde6db', base: '#fff6e8', kind: 'stripe' },
  { id: 'lilac', name: 'Lilac dots', price: 350, a: '#e6ddee', b: '#d6cae5', base: '#fff6e8', kind: 'dot' },
  { id: 'sky', name: 'Sky clouds', price: 500, a: '#d3e8ef', b: '#fffdf8', base: '#fff6e8', kind: 'cloud' },
  { id: 'honey', name: 'Honey hearts', price: 650, a: '#fbeac0', b: '#f5d896', base: '#fff6e8', kind: 'heart' },
  { id: 'hedge', name: 'Garden hedge', price: 800, a: '#b9d3a8', b: '#a4c496', base: '#fff6e8', kind: 'hedge' },
  { id: 'night', name: 'Starry night', price: 1200, a: '#7d7698', b: '#f3c65f', base: '#d6cae5', kind: 'star' },
];
export const FLOORS = [
  { id: 'peach', name: 'Oak planks', price: 0, a: '#f1dcb8', b: '#e6cba0', kind: 'plank' },
  { id: 'mint', name: 'Mint tiles', price: 250, a: '#e3f0e8', b: '#d3e7dc', kind: 'tile' },
  { id: 'lilac', name: 'Lilac planks', price: 350, a: '#e9e0ee', b: '#d6c8e0', kind: 'plank' },
  { id: 'rose', name: 'Rose tiles', price: 500, a: '#fae6df', b: '#f5d6cc', kind: 'tile' },
  { id: 'grass', name: 'Soft grass', price: 800, a: '#cfe0b8', b: '#b4cd9b', kind: 'grass' },
  { id: 'sky', name: 'Pool tiles', price: 900, a: '#dcecf2', b: '#c9e1ea', kind: 'tile' },
  { id: 'choco', name: 'Walnut planks', price: 1200, a: '#d3ac8a', b: '#b98a67', kind: 'plank' },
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
