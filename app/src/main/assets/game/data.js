// Game content: cats, guests, furniture, recipes, rooms, upgrades and tuning numbers.
import { MORE_CATS } from './data-cats.js';

/** How hard a cat is to find in a capsule. `color` is used for tags and the light around a new cat. */
export const RARITIES = [
  { id: 'common', name: 'Common', color: '#e6dccb' },
  { id: 'uncommon', name: 'Uncommon', color: '#bfdcae' },
  { id: 'rare', name: 'Rare', color: '#b3cdec' },
  { id: 'epic', name: 'Epic', color: '#cfb9e8' },
  { id: 'legendary', name: 'Legendary', color: '#f7d272' },
];
const [COMMON, UNCOMMON, RARE, EPIC, LEGENDARY] = [0, 1, 2, 3, 4];

const c = (name, rarity, loves, look) => ({ name, rarity, loves, ...look });
const orange = { base: '#f1b877', mark: '#c98548' };
const blue = { base: '#b7c8dd', mark: '#8299bb' };
const pink = { base: '#f5c9c0', mark: '#e2968d' };
const white = { base: '#fffdf8' };
const black = { base: '#6b5f68' };
const cream = { base: '#f8ead2' };
const gray = { base: '#c2bcb9', mark: '#8b8383' };
const brown = { base: '#bd9073', mark: '#8d634b' };

export const CATS = [
  c('Caramel', COMMON, [], { ...orange, pattern: 'tabby' }),
  c('Domino', COMMON, [], { ...black, pattern: 'tuxedo', mark: '#fffdf8', acc: 'bow' }),
  c('Patches', COMMON, ['tableTeal'], { ...white, pattern: 'calico', mark: '#8d7a78', mark2: '#f1b877' }),
  c('Misty', COMMON, ['cushionPurple'], { ...blue, pattern: 'tabby' }),
  c('Peach', COMMON, ['sofa'], { ...pink, pattern: 'tabby' }),
  c('Cocoa', COMMON, ['tower'], { ...cream, pattern: 'siamese', mark: '#9a7a6c' }),
  c('Snow', COMMON, ['cushionPink'], { ...white }),
  c('Biscuit', COMMON, ['bowlFood', 'stoolYellow'], { ...cream, pattern: 'spots', mark: '#dcb27c' }),
  c('Pepper', COMMON, ['plantPurple'], { ...gray, pattern: 'tabby' }),
  c('Mochi', UNCOMMON, ['bowlMilk', 'cushionPink'], { ...white, pattern: 'cap', mark: '#cfc6d6', acc: 'bow' }),
  c('Toffee', COMMON, ['beanbag'], { ...brown, pattern: 'tabby' }),
  c('Olive', COMMON, ['cactus'], { ...black, pattern: 'none', base: '#6f6672' }),
  c('Waffles', COMMON, ['tableSmall', 'stoolTeal'], { ...orange, pattern: 'cap', mark: '#fff3dd' }),
  c('Bubbles', COMMON, ['fishTank'], { ...blue, pattern: 'spots', mark: '#fffdf8' }),
  c('Pixel', UNCOMMON, ['radio', 'stoolPurple'], { ...gray, pattern: 'half', mark: '#6f6672', acc: 'glasses' }),
  c('Rosie', UNCOMMON, ['flowers', 'armchair'], { ...pink, pattern: 'heart', mark: '#e8857a', acc: 'flower' }),
  c('Marmalade', UNCOMMON, ['kotatsu'], { ...orange, pattern: 'spots', mark: '#d08f52', acc: 'scarf' }),
  c('Noodle', COMMON, ['tunnel'], { ...cream, pattern: 'tabby', mark: '#cfa06e' }),
  c('Jellybean', COMMON, ['yarn', 'beanbag'], { ...white, base: '#cfe5d0', pattern: 'spots', mark: '#94c08a' }),
  c('Tiramisu', COMMON, ['tablePink', 'bench'], { ...brown, pattern: 'tuxedo', mark: '#fff3dd' }),
  c('Nori', UNCOMMON, ['scratcher'], { ...black, pattern: 'eyepatch', mark: '#9b8fa0', acc: 'onigiri' }),
  c('Clover', UNCOMMON, ['plantPink', 'plantPurple'], { ...white, pattern: 'eyepatch', mark: '#b9c98a', acc: 'leaf' }),
  c('Butterscotch', COMMON, ['catHouse'], { ...orange, base: '#f6d99a', pattern: 'siamese', mark: '#c1905a' }),
  c('Plum', COMMON, ['cushionPurple', 'lamp'], { ...gray, base: '#c9bbdc', pattern: 'tabby', mark: '#9f8bbd' }),
  c('Pistachio', COMMON, ['hammock'], { ...cream, base: '#dbe3b8', pattern: 'cap', mark: '#b0c088' }),
  c('Captain', RARE, ['fishTank', 'rugFish'], { ...white, pattern: 'eyepatch', mark: '#6b5f68', acc: 'scarf' }),
  c('Soba', UNCOMMON, ['kotatsu', 'bowlFood'], { ...gray, pattern: 'siamese', mark: '#7a7078' }),
  c('Melody', RARE, ['piano'], { ...white, pattern: 'half', mark: '#6b5f68', acc: 'bow' }),
  c('Tofu', UNCOMMON, ['cushionPink', 'rugRound'], { ...white, acc: 'tofu' }),
  c('Chef Basil', RARE, ['tableTeal', 'bookshelf'], { ...gray, pattern: 'tuxedo', mark: '#fffdf8', acc: 'chef' }),
  c('Sherbet', RARE, ['tableHeart', 'flowers'], { ...pink, pattern: 'half', mark: '#f7dc9a' }),
  c('Ziggy', UNCOMMON, ['tunnel', 'yarn'], { ...orange, pattern: 'half', mark: '#6b5f68' }),
  c('Monet', RARE, ['picture', 'flowers'], { ...cream, pattern: 'calico', mark: '#a9c3e0', mark2: '#eda89e', acc: 'beret' }),
  c('Pebble', UNCOMMON, ['fountain'], { ...gray, pattern: 'spots', mark: '#8b8383' }),
  c('Cinnamon', UNCOMMON, ['armchair', 'lamp'], { ...brown, pattern: 'cap', mark: '#8d634b', acc: 'scarf' }),
  c('Disco', RARE, ['jukebox'], { ...black, pattern: 'stars', mark: '#f3c65f', acc: 'glasses' }),
  c('Frost', RARE, ['xmasTree'], { ...blue, base: '#dce9f0', pattern: 'cap', mark: '#a9c9dd', acc: 'santa' }),
  c('Mango', UNCOMMON, ['hammock', 'stoolYellow'], { ...orange, base: '#f5c96b', pattern: 'eyepatch', mark: '#e3a05c' }),
  c('Merlin', EPIC, ['bookshelf', 'lanterns'], { ...gray, base: '#a596c4', pattern: 'stars', mark: '#f9e1a0', acc: 'wizard' }),
  c('Duchess', EPIC, ['sofa', 'piano', 'clock'], { ...white, pattern: 'cap', mark: '#e3d2bc', acc: 'crown' }),
  c('Bamboo', RARE, ['plantPurple', 'fountain', 'bench'], { ...white, pattern: 'eyepatch', mark: '#8fb98a', acc: 'leaf' }),
  c('Gizmo', RARE, ['jukebox', 'radio'], { ...gray, base: '#a3d2c8', pattern: 'half', mark: '#eda89e', acc: 'glasses' }),
  c('Velvet', EPIC, ['neonHeart', 'tableHeart'], { ...black, base: '#8a5566', pattern: 'heart', mark: '#eda89e', acc: 'bow' }),
  c('Comet', EPIC, ['towerGrand', 'lanterns'], { ...black, base: '#5b6484', pattern: 'stars', mark: '#fffdf8' }),
  c('Honeydew', RARE, ['catHouse', 'hammock', 'flowers'], { ...cream, base: '#d3e2b0', pattern: 'tabby', mark: '#a0bd80', acc: 'flower' }),
  c('Angel', LEGENDARY, ['towerGrand', 'piano', 'neonHeart'], { ...white, acc: 'halo', pattern: 'heart', mark: '#f3c65f' }),
  c('Prism', LEGENDARY, ['fishTank', 'jukebox', 'lanterns'], { ...pink, base: '#a9c3e0', pattern: 'stars', mark: '#fffdf8', tail: '#f9e1a0' }),
  c('Golden Maneki', LEGENDARY, ['goldenPaw', 'towerGrand'], { ...orange, base: '#f3c65f', pattern: 'tabby', mark: '#c98f3a', acc: 'crown' }),
  // Added in 1.2.
  c('Bandit', COMMON, ['cushionPurple'], { base: '#cfc8c4', pattern: 'mask', mark: '#6f6672' }),
  c('Clementine', UNCOMMON, ['plantPink'], { ...orange, pattern: 'tabby', acc: 'orange' }),
  c('Pancake', COMMON, ['tableSmall'], { base: '#f3d49b', pattern: 'dip', mark: '#fff6e0' }),
  c('Smokey', COMMON, ['bowlFood'], { base: '#8f8a92', pattern: 'blaze', mark: '#fffdf8' }),
  c('Tiger Lily', UNCOMMON, ['tower'], { base: '#eda864', pattern: 'tiger', mark: '#7a5a4a', acc: 'flower' }),
  c('Maple', COMMON, ['bookshelf'], { ...brown, pattern: 'tortie', mark: '#6b5048', mark2: '#eab070' }),
  c('Luna', COMMON, ['lamp'], { ...black, pattern: 'moon', mark: '#f6d98a' }),
  c('Bean', COMMON, ['beanbag'], { base: '#6f5348', pattern: 'brows', mark: '#d9a273' }),
  c('Cinnabun', COMMON, ['cushionPink'], { base: '#f6e0c2', pattern: 'swirl', mark: '#b9805a' }),
  c('Daisy', COMMON, ['flowers'], { base: '#e4ecc9', pattern: 'petals', mark: '#fffdf8', mark2: '#f3c65f' }),
  c('Skipper', UNCOMMON, ['fishTank'], { ...white, pattern: 'dip', mark: '#a9c3e0', acc: 'sailor' }),
  c('Pudding', COMMON, ['bowlMilk'], { base: '#f7dfa6', pattern: 'cap', mark: '#a8714c' }),
  c('Strawberry', UNCOMMON, ['tablePink'], { ...pink, pattern: 'spots', mark: '#fff3dd', acc: 'berry' }),
  c('Buzz', UNCOMMON, ['plantPurple', 'flowers'], { base: '#f5cf74', pattern: 'tiger', mark: '#5f5058', acc: 'bee' }),
  c('Earl Grey', UNCOMMON, ['armchair'], { base: '#a5a3ad', pattern: 'tuxedo', mark: '#fffdf8', acc: 'bowtie' }),
  c('Popcorn', COMMON, ['radio'], { base: '#fff4d2', pattern: 'spots', mark: '#f0cf7e' }),
  c('Truffle', UNCOMMON, ['kotatsu'], { base: '#77594e', pattern: 'none', acc: 'mushroom' }),
  c('Pip', COMMON, ['yarn'], { base: '#fbeed3', pattern: 'eyepatch', mark: '#d39c62', acc: 'chick' }),
  c('Beats', RARE, ['radio', 'beanbag'], { base: '#b7a5cf', pattern: 'blaze', mark: '#f6effb', acc: 'phones' }),
  c('Lavender', COMMON, ['plantPurple', 'cushionPurple'], { base: '#ded2ea', pattern: 'petals', mark: '#a78fc4', mark2: '#fae3a4' }),
  c('Rusty', COMMON, ['scratcher'], { base: '#c9784f', pattern: 'blaze', mark: '#fbe8d6' }),
  c('Pearl', RARE, ['tableHeart', 'armchair'], { ...white, pattern: 'cap', mark: '#e8dfe6', acc: 'clam+pearl' }),
  c('Fern', UNCOMMON, ['plantPink', 'cactus'], { base: '#b9d0a4', pattern: 'tabby', mark: '#7a9f72', acc: 'leaf' }),
  c('Pirate Pete', RARE, ['rugFish'], { ...gray, pattern: 'tabby', acc: 'patch' }),
  c('Oreo', COMMON, ['bowlMilk', 'tableSmall'], { base: '#5f545c', pattern: 'dip', mark: '#fffdf8' }),
  c('Sunny', UNCOMMON, ['hammock', 'bench'], { base: '#f9dd8e', pattern: 'swirl', mark: '#e0a24e', acc: 'sunhat' }),
  c('Pumpkin', UNCOMMON, ['lanterns'], { base: '#eba866', pattern: 'tortie', mark: '#fff3dd', mark2: '#c4773f', acc: 'pumpkin' }),
  c('Dottie', COMMON, ['rugRound'], { ...white, pattern: 'spots', mark: '#6b5f68' }),
  c('Rudy', RARE, ['xmasTree'], { ...brown, pattern: 'brows', mark: '#f4dfc6', acc: 'antlers' }),
  c('Confetti', RARE, ['bunting'], { ...white, pattern: 'tortie', mark: '#a3d2c8', mark2: '#f4bdb0', acc: 'party' }),
  c('Blueberry', UNCOMMON, ['tableTeal', 'fountain'], { base: '#8b9ac4', pattern: 'dip', mark: '#c9d3ea' }),
  c('Cookie', UNCOMMON, ['bookshelf', 'bowlMilk'], { base: '#dcb283', pattern: 'spots', mark: '#77543f' }),
  c('Shadow', UNCOMMON, ['catHouse'], { base: '#57505c', pattern: 'mask', mark: '#8d8296' }),
  c('Sir Whisker', RARE, ['piano', 'clock'], { base: '#c2bcb9', pattern: 'blaze', mark: '#fffdf8', acc: 'tophat' }),
  c('Melon', UNCOMMON, ['tunnel'], { base: '#b5d6a7', pattern: 'tiger', mark: '#6f9d6b' }),
  c('Bonbon', UNCOMMON, ['tableHeart'], { base: '#eec0cf', pattern: 'half', mark: '#a97a68', acc: 'clip' }),
  c('Sesame', COMMON, ['cushionPink', 'bench'], { base: '#ddd6cd', pattern: 'spots', mark: '#6b5f58' }),
  c('Starling', RARE, ['neonHeart', 'lamp'], { base: '#5d6a8f', pattern: 'blaze', mark: '#dfe6f4', acc: 'star' }),
  c('Bamboozle', RARE, ['plantPurple', 'plantPink'], { ...white, pattern: 'mask', mark: '#5f545c' }),
  c('Apricot', UNCOMMON, ['hammock'], { base: '#f7c9a0', pattern: 'swirl', mark: '#e29a6a', acc: 'apricot' }),
  c('Minty', UNCOMMON, ['fountain', 'tableTeal'], { base: '#c6e8de', pattern: 'dip', mark: '#8a6a5c' }),
  c('Cherry', RARE, ['jukebox', 'flowers'], { base: '#d98880', pattern: 'petals', mark: '#fbe4de', acc: 'bow' }),
  c('Tempura', UNCOMMON, ['kotatsu', 'bowlFood'], { base: '#f0c98a', pattern: 'tortie', mark: '#d8955a', mark2: '#fff3dd', acc: 'scarf' }),
  c('Midnight', EPIC, ['lanterns', 'clock'], { base: '#4f4a68', pattern: 'moon', mark: '#f6e7b0', acc: 'crescent' }),
  c('Opal', EPIC, ['fountain', 'fishTank'], { base: '#e9e4f3', pattern: 'tortie', mark: '#bfe0e6', mark2: '#f5cfd9' }),
  c('Professor', EPIC, ['bookshelf', 'clock'], { base: '#a88672', pattern: 'brows', mark: '#ecd5bd', acc: 'glasses' }),
  c('Rose Queen', EPIC, ['tableHeart', 'sofa', 'flowers'], { base: '#f3d3d6', pattern: 'petals', mark: '#d9808a', acc: 'crown' }),
  c('Blizzard', EPIC, ['xmasTree', 'fountain'], { base: '#f3f8fb', pattern: 'tiger', mark: '#a9c4d8', acc: 'scarf' }),
  c('Nebula', LEGENDARY, ['towerGrand', 'neonHeart', 'lanterns'], { base: '#6f5f93', pattern: 'swirl', mark: '#f0b8cc', acc: 'star', tail: '#8fb4d8' }),
  c('Moon Empress', LEGENDARY, ['goldenPaw', 'piano', 'lanterns'], { base: '#fbf4e2', pattern: 'moon', mark: '#e3b04b', acc: 'halo', tail: '#f3dca0' }),
  // Added in 1.9 and 1.10, 400 cats.
  ...MORE_CATS,
];

/** Cats from this position on are the newest batch. */
export const NEW_CATS = 398;

/** Tokens go into the capsule machine, one for each capsule. `luck` makes every step up in rarity that many times likelier. */
export const TOKENS = [
  { id: 'bronze', name: 'Bronze token', luck: 1, coins: 200, hearts: 100, color: '#e3a583' },
  { id: 'silver', name: 'Silver token', luck: 1.5, coins: 600, hearts: 300, color: '#c9d2e0' },
  { id: 'gold', name: 'Golden token', luck: 2.2, coins: 1800, hearts: 900, color: '#f3c65f' },
];
/** Chances of the five rarities for a bronze token at capsule level 1, in percent. */
export const BASE_ODDS = [60, 27, 10, 2.6, .4];
export const MAX_CAPSULE_LEVEL = 10;
/** Capsules opened in total to reach a capsule level: 5, 15, 30, 50 and so on. */
export const capsulesFor = (level) => 5 * level * (level - 1) / 2;
export const levelLuck = (level) => 1 + (level - 1) * .06;
/** What a cat you already have gives instead, by rarity. */
export const DOUBLES = [{ love: 5, hearts: 3 }, { love: 10, hearts: 6 }, { love: 20, hearts: 12 }, { love: 40, hearts: 30 }, { love: 80, hearts: 80 }];

/** What a cat in the cafe gives: more tips for every star, and more guests the rarer it is. Both add up over all cats, up to the most. */
export const STAR_TIPS = .01, MOST_STAR_TIPS = 1, RARE_GUESTS = [.01, .02, .03, .05, .08], MOST_RARE_GUESTS = .5;
/** Love a cat needs for this many stars. */
export const starLove = (stars) => 12 * (stars - 1) ** 2;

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
  f('plantPurple', 'Lilac plant', 'plants', 1, 1, 70, 1),
  f('plantPink', 'Rose plant', 'plants', 1, 1, 70, 1),
  f('rugCat', 'Kitty rug', 'rugs', 4, 2, 200, 1, { layer: 'rug' }),
  f('cactus', 'Happy cactus', 'plants', 1, 1, 130, 3),
  f('lamp', 'Kitty lamp', 'decor', 1, 1, 190, 3),
  f('bookshelf', 'Bookshelf', 'decor', 2, 1, 340, 3),
  f('flowers', 'Flower vase', 'plants', 1, 1, 160, 4),
  f('radio', 'Retro radio', 'decor', 1, 1, 300, 4),
  f('fishTank', 'Fish tank', 'decor', 2, 1, 560, 5, { toy: 1 }),
  f('rugRound', 'Paw rug', 'rugs', 3, 2, 380, 6, { layer: 'rug' }),
  f('rugFish', 'Fish rug', 'rugs', 3, 1, 420, 8, { layer: 'rug' }),
  f('piano', 'Pink piano', 'decor', 2, 1, 1200, 9),
  f('xmasTree', 'Holiday tree', 'plants', 1, 1, 900, 10),
  f('jukebox', 'Jukebox', 'decor', 1, 1, 1500, 12),
  f('goldenPaw', 'Golden paw', 'decor', 1, 1, 5000, 18),
  f('window', 'Awning window', 'hang', 2, 1, 120, 1, { layer: 'wall' }),
  f('menuBoard', 'Menu board', 'hang', 2, 1, 100, 1, { layer: 'wall' }),
  f('picture', 'Cat portrait', 'hang', 1, 1, 140, 2, { layer: 'wall' }),
  f('clock', 'Cat clock', 'hang', 1, 1, 180, 3, { layer: 'wall' }),
  f('wallShelf', 'Wall shelf', 'hang', 2, 1, 240, 4, { layer: 'wall' }),
  f('bunting', 'Bunting', 'hang', 3, 1, 260, 5, { layer: 'wall' }),
  f('neonHeart', 'Neon heart', 'hang', 1, 1, 750, 9, { layer: 'wall' }),
  f('lanterns', 'Paw lanterns', 'hang', 2, 1, 880, 11, { layer: 'wall' }),
  // added in version 1.8, drawn in art-items.js
  f('chairWood', 'Wooden chair', 'seats', 1, 1, 80, 1, { seat: 1, perch: [[50, -52]] }),
  f('stoolLog', 'Tree stump stool', 'seats', 1, 1, 90, 2, { seat: 1, perch: [[50, -52]] }),
  f('crateSeat', 'Milk crate seat', 'seats', 1, 1, 100, 2, { seat: 1, perch: [[50, -52]] }),
  f('stoolPaw', 'Paw stool', 'seats', 1, 1, 120, 3, { seat: 1, perch: [[50, -52]] }),
  f('chairPlaid', 'Plaid chair', 'seats', 1, 1, 170, 4, { seat: 1, perch: [[50, -52]] }),
  f('poufKnit', 'Knitted pouf', 'seats', 1, 1, 190, 5, { seat: 1, perch: [[50, -52]] }),
  f('chairRattan', 'Rattan chair', 'seats', 1, 1, 240, 6, { seat: 1, perch: [[50, -52]] }),
  f('stoolDiner', 'Diner stool', 'seats', 1, 1, 260, 7, { seat: 1, perch: [[50, -52]] }),
  f('stoolShroom', 'Mushroom stool', 'seats', 1, 1, 300, 8, { seat: 1, perch: [[50, -54]] }),
  f('chairBistro', 'Garden bistro chair', 'seats', 1, 1, 340, 9, { seat: 1, perch: [[50, -52]] }),
  f('chairCat', 'Kitty chair', 'seats', 1, 1, 420, 10, { seat: 1, perch: [[50, -52]] }),
  f('stoolDonut', 'Donut pouf', 'seats', 1, 1, 480, 12, { seat: 1, perch: [[50, -52]] }),
  f('chairHeart', 'Sweetheart chair', 'seats', 1, 1, 560, 13, { seat: 1, perch: [[50, -52]] }),
  f('rocker', 'Rocking chair', 'seats', 1, 1, 450, 7, { perch: [[50, -48]] }),
  f('loveseat', 'Rose loveseat', 'seats', 2, 1, 780, 11, { perch: [[58, -44], [142, -44]] }),
  f('sofaCloud', 'Cloud sofa', 'seats', 2, 1, 1600, 16, { perch: [[95, -44]] }),
  f('tableStump', 'Tree stump table', 'tables', 1, 1, 130, 2, { table: 1 }),
  f('tableWood', 'Farmhouse table', 'tables', 2, 1, 200, 3, { table: 1 }),
  f('tableBarrel', 'Barrel table', 'tables', 1, 1, 210, 4, { table: 1 }),
  f('tableGingham', 'Picnic table', 'tables', 2, 1, 340, 5, { table: 1 }),
  f('tableLace', 'Lace table', 'tables', 1, 1, 320, 6, { table: 1 }),
  f('tableLong', 'Long table', 'tables', 3, 1, 560, 7, { table: 1 }),
  f('tableMosaic', 'Mosaic table', 'tables', 1, 1, 480, 8, { table: 1 }),
  f('tableDiner', 'Diner table', 'tables', 2, 1, 620, 8, { table: 1 }),
  f('tableMarble', 'Marble table', 'tables', 1, 1, 700, 10, { table: 1 }),
  f('tableFlower', 'Flower table', 'tables', 2, 1, 820, 11, { table: 1 }),
  f('tableShroom', 'Mushroom table', 'tables', 2, 1, 900, 12, { table: 1 }),
  f('tableHoney', 'Honeycomb table', 'tables', 2, 1, 1050, 13, { table: 1 }),
  f('tableCat', 'Kitty face table', 'tables', 2, 1, 1300, 15, { table: 1 }),
  f('tableNight', 'Midnight table', 'tables', 2, 1, 1700, 17, { table: 1 }),
  f('rugMat', 'Paw mat', 'rugs', 1, 1, 60, 1, { layer: 'rug' }),
  f('rugStripe', 'Striped rug', 'rugs', 2, 1, 130, 2, { layer: 'rug' }),
  f('rugBraid', 'Braided rug', 'rugs', 2, 1, 180, 3, { layer: 'rug' }),
  f('rugLeaf', 'Leaf rug', 'rugs', 2, 1, 220, 4, { layer: 'rug' }),
  f('rugMelon', 'Watermelon rug', 'rugs', 2, 1, 280, 5, { layer: 'rug' }),
  f('rugRunner', 'Hallway runner', 'rugs', 1, 3, 340, 6, { layer: 'rug' }),
  f('rugHeart', 'Heart rug', 'rugs', 2, 2, 420, 7, { layer: 'rug' }),
  f('rugEgg', 'Fried egg rug', 'rugs', 2, 2, 480, 8, { layer: 'rug' }),
  f('rugPatch', 'Patchwork rug', 'rugs', 3, 2, 640, 9, { layer: 'rug' }),
  f('rugSunflower', 'Sunflower rug', 'rugs', 2, 2, 700, 10, { layer: 'rug' }),
  f('rugCloud', 'Cloud rug', 'rugs', 3, 2, 860, 12, { layer: 'rug' }),
  f('rugRainbow', 'Rainbow rug', 'rugs', 3, 2, 1100, 13, { layer: 'rug' }),
  f('rugMoon', 'Moonlight rug', 'rugs', 2, 2, 1250, 15, { layer: 'rug' }),
  f('rugRoyal', 'Royal rug', 'rugs', 4, 2, 2400, 18, { layer: 'rug' }),
  f('catGrass', 'Cat grass', 'plants', 1, 1, 80, 1),
  f('fern', 'Fluffy fern', 'plants', 1, 1, 110, 2),
  f('snakePlant', 'Snake plant', 'plants', 1, 1, 140, 3),
  f('succulents', 'Succulents', 'plants', 1, 1, 170, 4),
  f('tulipBox', 'Tulip box', 'plants', 2, 1, 280, 5),
  f('lavender', 'Lavender', 'plants', 1, 1, 260, 6),
  f('sunflower', 'Happy sunflower', 'plants', 1, 1, 340, 7),
  f('monstera', 'Monstera', 'plants', 1, 1, 420, 8),
  f('topiary', 'Topiary', 'plants', 1, 1, 520, 9),
  f('bamboo', 'Bamboo', 'plants', 1, 1, 600, 10),
  f('palm', 'Palm tree', 'plants', 1, 1, 760, 11),
  f('bonsai', 'Bonsai', 'plants', 1, 1, 980, 13),
  f('lemonTree', 'Lemon tree', 'plants', 1, 1, 1200, 14),
  f('sakura', 'Cherry blossom tree', 'plants', 2, 1, 2600, 17),
  f('boxCard', 'Cardboard box', 'cats', 1, 1, 60, 1, { perch: [[50, -34]], bed: 1 }),
  f('toyMouse', 'Wind-up mouse', 'cats', 1, 1, 140, 3, { toy: 1 }),
  f('bedDonut', 'Fluffy cat bed', 'cats', 1, 1, 220, 4, { perch: [[45, -26]], bed: 1 }),
  f('toyTrack', 'Ball tower', 'cats', 1, 1, 280, 5, { toy: 1 }),
  f('bedBasket', 'Cat basket', 'cats', 1, 1, 320, 6, { perch: [[45, -38]], bed: 1 }),
  f('feeder', 'Snack machine', 'cats', 1, 1, 460, 8),
  f('postCactus', 'Cactus post', 'cats', 1, 1, 540, 9, { toy: 1 }),
  f('boxTrain', 'Cardboard train', 'cats', 2, 1, 760, 10, { perch: [[148, -66]] }),
  f('bedShark', 'Shark bed', 'cats', 2, 1, 1100, 12, { perch: [[54, -24]], bed: 1 }),
  f('catWheel', 'Cat wheel', 'cats', 2, 1, 1400, 14, { toy: 1 }),
  f('boxCastle', 'Cardboard castle', 'cats', 2, 1, 1800, 16, { perch: [[98, -116]] }),
  f('towerTree', 'Treetop cat tower', 'cats', 2, 1, 3200, 19, { perch: [[44, -208], [154, -170]], bed: 1 }),
  f('candles', 'Candles', 'decor', 1, 1, 90, 2),
  f('suitcases', 'Stacked suitcases', 'decor', 1, 1, 180, 4),
  f('pumpkin', 'Pumpkin lantern', 'decor', 1, 1, 240, 5),
  f('teddy', 'Teddy bear', 'decor', 1, 1, 320, 6),
  f('easel', 'Easel', 'decor', 1, 1, 380, 7),
  f('snowman', 'Snowman', 'decor', 1, 1, 420, 7),
  f('globe', 'Globe', 'decor', 1, 1, 460, 8),
  f('fishBowl', 'Goldfish bowl', 'decor', 1, 1, 540, 9, { toy: 1 }),
  f('cakeTower', 'Cake tower', 'decor', 1, 1, 620, 10),
  f('teaCart', 'Tea cart', 'decor', 2, 1, 880, 11),
  f('gumball', 'Gumball machine', 'decor', 1, 1, 960, 12),
  f('gramophone', 'Gramophone', 'decor', 1, 1, 1150, 13),
  f('telescope', 'Telescope', 'decor', 1, 1, 1350, 14),
  f('moonLamp', 'Moon lamp', 'decor', 1, 1, 1600, 15),
  f('fireplace', 'Fireplace', 'decor', 2, 1, 2200, 16),
  f('arcade', 'Cat arcade', 'decor', 1, 1, 2800, 18),
  f('signOpen', 'Open sign', 'hang', 1, 1, 90, 1, { layer: 'wall' }),
  f('frameFish', 'Fish picture', 'hang', 1, 1, 120, 2, { layer: 'wall' }),
  f('windowRound', 'Round window', 'hang', 1, 1, 190, 3, { layer: 'wall' }),
  f('wreath', 'Leaf wreath', 'hang', 1, 1, 210, 4, { layer: 'wall' }),
  f('mugRack', 'Mug rack', 'hang', 2, 1, 280, 5, { layer: 'wall' }),
  f('frameTrio', 'Picture wall', 'hang', 2, 1, 360, 6, { layer: 'wall' }),
  f('garland', 'Flower garland', 'hang', 3, 1, 420, 7, { layer: 'wall' }),
  f('windowArch', 'Curtain window', 'hang', 2, 1, 520, 8, { layer: 'wall' }),
  f('shelfPlants', 'Plant shelf', 'hang', 2, 1, 600, 9, { layer: 'wall' }),
  f('mirror', 'Golden mirror', 'hang', 1, 1, 740, 10, { layer: 'wall' }),
  f('stringLights', 'String lights', 'hang', 3, 1, 860, 11, { layer: 'wall' }),
  f('cuckoo', 'Cuckoo clock', 'hang', 1, 1, 1100, 13, { layer: 'wall' }),
  f('shelfSteps', 'Cat steps', 'hang', 2, 1, 1300, 15, { layer: 'wall' }),
  f('moonPhase', 'Moon garland', 'hang', 2, 1, 1900, 17, { layer: 'wall' }),
];
export const FURN = Object.fromEntries(FURNITURE.map((x) => [x.id, x]));
/** How a cat can feel, with the words shown to the player. */
export const FEELINGS = {
  neutral: ['Doing fine', 'Pet or feed this cat to cheer it up'], happy: ['Happy', 'Gives extra hearts and better tips'], content: ['Content', 'Likes it here'], playful: ['Playful', 'Having fun with a toy'],
  love: ['In love', 'Feels very loved'], surprised: ['Surprised', 'Did not expect that'], hungry: ['Hungry', 'Wants a fish'], sleepy: ['Sleepy', 'Needs a nap soon'], tired: ['Worn out', 'Send this cat to bed'],
  grumpy: ['Grumpy', 'Bored. Some attention would help'], sad: ['Sad', 'Needs care and rest'], asleep: ['Asleep', 'Resting. Beds make naps quicker'],
};

export const TABS = [['seats', 'Seats'], ['tables', 'Tables'], ['rugs', 'Carpets'], ['plants', 'Plants'], ['cats', 'Cats'], ['decor', 'Decor'], ['hang', 'Wall decor'], ['wall', 'Wallpaper'], ['floor', 'Floors']];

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

export { WALLPAPERS, FLOORS, STYLES } from './styles.js';

/** The cafe starts as 7 by 8 tiles. Every expansion adds two columns or two rows. */
export const START_COLS = 7, START_ROWS = 8, MAX_COLS = 21, MAX_ROWS = 24, GROW = 2;
const START_TILES = START_COLS * START_ROWS;
/** Bigger cafes have space for more cats and draw more guests. */
export const catSpace = (tiles) => 5 + Math.floor((tiles - START_TILES) / 11);
export const crowd = (tiles) => 1 + (tiles / START_TILES - 1) * .6;
/** Cozy level needed for a cafe of this many tiles. */
export const sizeLevel = (tiles) => 1 + Math.floor((tiles - START_TILES) / 24);
/** The price per tile goes up as the cafe grows. */
export const growCost = (tiles, added) => Math.round(added * 21 * (tiles / START_TILES) ** 1.65 / 10) * 10;

/** Total cozy points needed to reach a level. */
export const xpFor = (level) => Math.round(45 * (level - 1) + 30 * (level - 1) ** 2);
export const MAX_LEVEL = 30;
export const recipeUpCost = (r, lv) => Math.round((60 + r.cost * .35) * 1.55 ** (lv - 1));
export const upgradeCost = (u, lv) => Math.round(u.cost * 1.9 ** lv);
