// The 300 cats added in 1.9, one on each line: name | fur, pattern, colour and second colour of the pattern | what it wears and its colour | furniture it loves
// `tail:` gives the tail another colour. Saves know cats by their position, so new cats go in a new list at the end, never in between.
const HUES = {
  white: '#fffdf8', cream: '#fbeed6', butter: '#fae6b0', lemon: '#f7df84', honey: '#f0c878', ginger: '#f1b877', rust: '#cc8054', peach: '#f7cdab', coral: '#f2ab8e',
  pink: '#f5c9c0', rose: '#e9a9a6', berry: '#cf7f7a', wine: '#94606c', lilac: '#d9cbe6', violet: '#a08fc0', plum: '#7d6384', sky: '#cfe2ee', blue: '#b0c4dd', denim: '#8299c2', navy: '#626d96',
  mint: '#cbe6d8', teal: '#8fc2b8', sage: '#c9d8b2', leaf: '#93b585', moss: '#74906c', sand: '#e8d5b5', tan: '#ddb78d', brown: '#b98a68', choco: '#8a6350', espresso: '#69504a',
  ash: '#d6cfcb', gray: '#b9b2b0', smoke: '#8f8a92', coal: '#5f5660', ink: '#504b63', gold: '#eec05f', red: '#e0786e', orange: '#eba65c',
};

const COMMON = `
Acorn | brown cap choco | | tableStump
Almond | sand swirl brown | | chairWood
Anchovy | blue fishmark navy | | fishBowl
Ash | ash drip smoke | | fireplace
Autumn | ginger leaves rust berry | | rugLeaf
Bagel | tan seeds cream | | tableWood
Barley | honey brows cream | | crateSeat
Basil | leaf seeds moss | | plantPink
Beansprout | sage tips leaf | | catGrass
Bibi | pink diamonds rose | | poufKnit
Birch | white tabby smoke | | stoolLog
Biscotti | tan rings choco | | mugRack
Bobbin | lilac checker violet | | yarn
Boots | smoke tuxedo white | | rugMat
Bramble | plum spots lilac | | fern
Brie | cream half butter | | tableSmall
Brioche | honey cheeks brown | | bowlFood
Brownie | choco splash espresso tan | | tableWood
Button | sky spots denim | | cushionPurple
Cashew | sand dip tan | | chairWood
Cedar | rust tiger espresso | | stoolLog
Chai | tan swirl cream | | teaCart
Chalk | coal note white | | menuBoard
Checkers | white checker coal | | rugStripe
Chestnut | choco blaze cream | | tableStump
Chickpea | butter tips honey | | poufKnit
Chip | cream seeds choco | | bowlFood
Cinder | coal flame orange lemon | | fireplace
Cloudy | sky clouds white | | cushionPurple
Clove | brown petals cream orange | | candles
Cobble | gray patchwork smoke ash | | rugPatch
Coconut | espresso mask cream | | palm
Cotton | white cheeks pink | | cushionPink
Cricket | sage tiger moss | | catGrass
Crumble | tan tortie cream brown | | tableWood
Crumpet | butter rings tan | | teaCart
Custard | lemon drip tan | | bowlMilk
Dandelion | lemon petals white orange | | flowers
Dice | white seeds coal | | crateSeat
Digby | brown patchwork tan choco | | boxCard
Dingo | ginger tips cream | | bench
Doodle | white swirl denim | | picture
Dumpling | cream siamese tan | | bowlFood
Dusty | sand cheeks gray | | suitcases
Echo | smoke rings ash | | radio
Eclair | cream drip choco | | tableSmall
Fable | sand crown brown | | bookshelf
Fig | plum cheeks wine | | plantPurple
Finch | honey diamonds rust | | windowRound
Flint | gray bolt coal | | rugMat
Frankie | peach eyepatch rust | | toyMouse
Freckles | ginger none - | freckles | bench
Fudge | choco dip cream | | stoolLog
Ginger Snap | orange bolt cream | | scratcher
Gingham | white checker rose | | tableGingham
Gnocchi | cream brows honey | | bowlFood
Granola | tan spots choco | | rugBraid
Gravel | ash leopard smoke | | rugMat
Grits | white tips gray | | bowlMilk
Hazel | brown tabby espresso | | bookshelf
Hopscotch | sky diamonds rose lemon | | rugStripe
Inky | ink splash navy violet | | picture
Jasper | rust tortie coal honey | | tower
Jinx | coal bolt lemon | | tunnel
Juniper | teal seeds navy | | plantPurple
Kiwi | leaf brows butter | | catGrass
Latte | tan drip cream | | mugRack
Lentil | rust seeds cream | | crateSeat
Linen | cream patchwork sky pink | | rugPatch
Macaroni | lemon swirl orange | | bowlFood
Marble | ash swirl smoke | | rugRound
Marshmallow | white dip pink | | cushionPink
Mittens | gray tips white | | rugBraid
Moss | leaf spots moss | | fern
Mustard | gold cap brown | | tableWood
Nacho | gold leopard rust | | bowlFood
Nettle | sage leaves moss leaf | | catGrass
Nibbles | gray cheeks pink | | toyMouse
Nutmeg | brown rings espresso | | candles
Oats | sand tabby tan | | chairWood
Otter | choco mask tan | | fishBowl
Paddy | peach pawmark berry | | rugMat
Parsnip | cream tips rust | | tableStump
Pebbles | gray rings white | | rugRound
Pickle | leaf tabby moss | | crateSeat
Pogo | coral spots cream | | toyMouse
Polka | pink spots berry | | rugStripe
Porridge | sand clouds cream | | bowlMilk
Pretzel | rust swirl butter | | stoolLog
Puddle | blue waves denim sky | | fishBowl
Quill | smoke badger white | | bookshelf
Radish | white cap rose | | tableSmall
Ripple | mint waves teal white | | rugRound
Rocky | gray tiger coal | | boxCard
Scone | butter cap tan | | teaCart
Scout | tan badger choco | | tunnel
Smudge | white splash gray coal | | picture
Socks | ginger tuxedo cream | | poufKnit
Splotch | cream splash teal rose | | picture
Tango | orange badger cream | | scratcher
`;
const UNCOMMON = `
Agatha | gray tabby coal | glasses | bookshelf cuckoo
Amber | honey flame rust | gem orange | candles
Archie | tan cheeks brown | tie red | chairPlaid
Banjo | rust blaze butter | cowboy | rocker
Barista Bo | espresso drip tan | bib | teaCart mugRack
Bento | white half coal | sushi | kotatsu
Bernard | brown dip cream | beanie red | fireplace
Bess | white calico rust coal | bow blue | chairRattan
Biggles | tan mask brown | goggles | suitcases globe
Birdie | cream tips sky | bird | windowArch
Blossom | pink petals white rose | flower | sakura
Bluebell | denim petals sky white | bellflower denim | tulipBox
Bruno | choco cap espresso | ballcap red | stoolDiner
Bumble | lemon badger coal | bee | sunflower lavender
Cactus Jack | leaf seeds cream | cowboy brown | cactus postCactus
Camper | sage patchwork moss tan | bucket moss | lanterns suitcases
Candy | pink swirl berry | bow violet | gumball
Celery | sage tabby leaf | celery | monstera
Charlie | white patchwork smoke tan | bowtie red | chairCat
Chilli | berry dip butter | horns | tableBarrel
Chowder | cream patchwork coral sky | shell | fishTank
Cinderpuff | ash cap coal | scarf orange | fireplace
Citrus | lemon cheeks orange | lemon | lemonTree
Colette | white tuxedo coal | beret red+baguette | mirror
Coral | coral dip white | shell white | fishTank
Cosmo | navy spots sky | planet | globe
Cranberry | berry swirl pink | beret wine | wreath
Cupcake | pink drip white | cupcake | cakeTower
Dash | ginger bolt white | ballcap leaf | catWheel
Deckhand Dan | blue tabby navy | sailor | rugRunner
Dewey | brown brows sand | graduate | bookshelf
Doc | white tips teal | nurse | clock
Donut | tan drip pink | donut | stoolDonut bedDonut
Dreamy | lilac clouds white | nightcap violet | bedBasket
Dune | honey waves tan butter | fez | rugSunflower
Elf | sage cheeks berry | santa leaf | xmasTree
Fawn | tan spots white | flower pink | catGrass
Fisher | smoke fishmark sky | bucket butter | fishBowl
Fizz | mint rings white | propeller | gumball
Flick | white cheeks orange | shades | stoolDiner
Fondue | butter drip orange | bowtie wine | tableDiner
Forest | moss tiger espresso | acorn | bonsai
Frida | rust brows espresso | rose | cactus
Froggy | leaf cheeks sage | frog | rugLeaf
Garnet | wine diamonds pink | crystals red | tableFlower
Gatsby | cream half smoke | tophat brown | gramophone
Gelato | mint half pink | icecream | stoolDiner
Gumdrop | violet spots pink | party pink | gumball
Hattie | peach tabby rust | sunhat | garland
Hazelnut | choco swirl tan | acorn tan | tableStump
Heidi | white half ginger | pigtails blue | flowers rocker
Hero | denim bolt lemon | herocape red+heromask red | towerTree
Holly | white leaves leaf berry | berry | wreath
Honeycomb | gold rings butter | bee butter | tableHoney
Huckle | navy blaze sky | beanie orange | sofa
Iggy | teal tiger moss | dragon | snakePlant
Indigo | navy diamonds lilac | scarf violet | lavender
Ivy | sage leaves leaf moss | laurel | shelfPlants
Jam | berry splash wine pink | bib white | tableGingham
Jester Jo | white diamonds violet red | jester | rugPatch
Jolly | red cheeks cream | santa | xmasTree
Kelp | teal leaves moss leaf | octopus | fishTank
Koala | gray cheeks white | leaf | bamboo
Laguna | teal waves sky white | surfboard coral | palm
Lemonade | butter seeds lemon | bucket lemon | lemonTree
Lola | peach petals berry lemon | fruitbasket | palm
Lottie | rose checker white | bow white | tableGingham
Mackerel | denim tiger navy | shark | bedShark
Maisie | sand calico brown choco | sunflower | sunflower
Marigold | orange petals lemon rust | sunhat | flowers
Matcha | leaf drip cream | bamboohat | kotatsu
Miso | tan half cream | bamboohat | bonsai
Mocha | espresso cheeks tan | bowtie tan | mugRack
Mouser | ash tabby gray | mouse | toyMouse boxCard
Mulberry | plum drip violet | berry violet | plantPurple
Nurse Nell | pink tips white | nurse | feeder
Olaf | sky flake white | beanie sky | snowman
Omelette | butter splash orange white | egg | tableDiner
Paprika | rust diamonds gold | scarf gold | rugRunner
Parker | smoke patchwork ash coal | ballcap navy | arcade
Patty | tan crown leaf | bib | stoolDiner
Peanut | tan leopard brown | clip berry | boxTrain
Pepperoni | gold spots berry | pizza | tableDiner
Pistil | mint petals pink gold | flower lemon | tableFlower
Plaid Pat | berry checker wine | scarf leaf | chairPlaid
Poppy | red seeds coal | flower red | tulipBox
Primrose | butter petals pink gold | bow pink | garland
Quackers | lemon none - | chick | fishBowl
Raisin | plum brows lilac | beret violet | easel
Twilight | violet crown navy | clip lemon | moonLamp
`;
const RARE = `
Aloha | coral leaves leaf teal | palmfan+shades | palm hammock
Astro | white rings denim | planet blue+goggles sky | globe telescope
Aurora | navy waves teal violet | butterfly teal | moonLamp lanterns
Baker Benny | cream cap honey | chef+bib | cakeTower tableWood
Barnaby | choco badger tan | tophat+monocle | gramophone clock
Beatrix | sky petals white pink | bunny | tulipBox bedBasket
Birthday Bo | sky sprinkles - | candle | cakeTower bunting
Bluebeard | denim cheeks navy | pirate+patch | tableBarrel boxCastle
Bonnie | pink half white | bunny pink+bow lilac | teddy loveseat
Bubblegum | rose clouds white | pigtails teal | gumball jukebox
Buccaneer | ginger tiger espresso | pirate wine | tableBarrel suitcases
Captain Finn | gray fishmark navy | shark+scarf navy | bedShark fishTank
Casanova | wine tuxedo pink | rose+bowtie red | loveseat tableHeart
Chef Miso | sand tips brown | chef+stache | tableLong teaCart
Feathers | rust badger cream | feather | towerTree windowArch
Clown | white cheeks red | party lemon+bowtie red | boxTrain bunting
Cosmonaut | ash cosmos navy lemon | goggles white | telescope globe
Cuckoo | tan patchwork berry moss | bird red | cuckoo clock
Cupid | white pawmark rose | hearteyes+bow red | tableHeart rugHeart
Detective Drew | brown checker sand | tophat brown+monocle | bookshelf armchair
Diva | plum stars pink | boa pink+shades pink | mirror piano
DJ Whisk | ink note mint | phones teal | jukebox radio
Dragonfruit | rose seeds coal | dragon pink | cactus plantPink
Flamenco | red petals coal gold | ruffles berry+rose berry | gramophone rugSunflower
Flapjack | tan tiger brown | toast | tableDiner
Freya | cream tabby honey | viking | tableBarrel fireplace
Gift | mint sprinkles - | gift | xmasTree wreath
Gladiator | honey bolt berry | shield+galea | boxCastle towerTree
Grandpa Gus | ash brows white | glasses+stache white | rocker cuckoo
Granny Smith | leaf blaze sage | glasses+scarf berry | rocker poufKnit
Hibiscus | peach petals red gold | hibiscus red | palm chairRattan
Iceberg | sky dip white | beanie navy+scarf sky | snowman fishTank
Imp | wine tips coal | batwings coal+horns | fireplace candles
Inspector | smoke diamonds ash | tie+monocle | menuBoard clock
Jellyfish | lilac waves pink white | octopus violet | fishTank stringLights
Karate Kit | white tips coal | ninja red | tableNight bamboo
Kimono | red flake white | fanback pink+flower | sakura kotatsu
Kraken | navy rings teal | octopus teal+patch | fishTank tableBarrel
Ladybug | red spots coal | bee red | rugLeaf tulipBox
Lumi | sky flake denim | tiara sky | snowman stringLights
Mad Hatter | violet checker lemon | tophat+bowtie lemon | teaCart tableLace
Mariachi | espresso diamonds red | bamboohat gold+stache | radio cactus
Mermaid | teal rings mint | fins leaf+shell | fishTank mirror
Monarch | orange crown coal | butterfly orange | tableFlower garland
Mr Beans | cream seeds espresso | bowtie choco+stache | teaCart mugRack
Mummy | sand patchwork white cream | nightcap white | boxCastle candles
Ninja | smoke dip coal | ninja | tableNight snakePlant
Oolong | tan waves moss cream | teapot | teaCart bonsai
Orchid | lilac petals violet lemon | orchid violet | mirror tableFlower
Paparazzo | gray half coal | camera+shades | frameTrio signOpen
Pharaoh | gold badger navy | nemes navy | rugRoyal boxCastle
Pierrot | white half ink | jester ink | piano moonLamp
Pina Colada | butter tips leaf | pineapple | palm stoolDiner
Rainy | blue clouds navy | raincloud | windowRound moonLamp
Ranger | moss leopard espresso | bucket tan+camera | bamboo topiary
Reindeer Rae | brown cheeks white | antlers+scarf red | wreath fireplace
Robin | brown dip berry | arrows+robinhat leaf | towerTree topiary
Rocket | white bolt red | jetpack red+goggles red | telescope arcade
Sakura | white petals rose gold | flower rose+bow rose | sakura kotatsu
Salmon | coral waves white pink | sushi | kotatsu fishBowl
Scholar | tan half espresso | graduate+glasses | bookshelf frameTrio
Shiverpaw | white tiger denim | snowmanhat+scarf leaf | snowman xmasTree
Sparky | smoke flame red lemon | firehat | fireplace arcade
Speedy | red bolt white | raceflags+goggles | catWheel toyTrack
Sundae | cream drip choco | cherries | stoolDiner gumball
`;
const EPIC = `
Abracadabra | ink stars gold | cards+magichat coal | tableNight moonLamp towerTree
Baroness | violet diamonds lilac | wig | rugRoyal chairHeart mirror
Black Pearl | coal waves navy violet | sails berry+pirate | tableBarrel fishTank
Buttercup | lemon rainbow - | meadow+bunny lemon | rugRainbow tulipBox
Carousel | pink checker white | canopy berry | rugRainbow gumball
Cleocatra | ink badger gold | sunwings teal+cobra | rugRoyal sofaCloud
Cotton Candy | pink clouds sky tail:sky | unicorn pink | sofaCloud rugCloud
Count Clawdio | coal crown wine | vampcollar red+bat | piano candles tableNight
Daydream | sky rainbow - | nightcap sky | rugCloud bedBasket
Dragon Lord | moss leopard gold | dragonwings berry+dragon berry | boxCastle fireplace
Duke | navy tuxedo white | throne red+crown | rugRoyal armchair
Ember | espresso flame orange lemon | flames red+horns orange | fireplace candles
Enchantress | plum cosmos violet pink | mothwings lilac+wizard plum | moonLamp candles
Fairy | mint petals white gold | butterfly pink+laurel | tableFlower sakura
Firework | ink sprinkles - | party red | stringLights arcade
Galileo | denim cosmos ink lemon | orbits+glasses | telescope globe
Glacier | white flake blue | tiara blue+scarf blue | snowman fountain
Harlequin | white diamonds coal red | ruff+jester coal | piano boxTrain
Jade | leaf rings mint | bamboostalks moss+bamboohat | bonsai bamboo
Lady Lotus | pink petals white gold | lotus rose | sakura fountain
Lionheart | honey cheeks rust | mane rust+crown | boxCastle rugRoyal
Maestro | coal note gold | phones gold+bowtie wine | piano gramophone
Mirage | sand waves coral violet | turban violet | rugRoyal lanterns
Moonbeam | lilac moon butter | nightcap lilac | moonLamp moonPhase
Neon | ink bolt mint | shades teal+phones pink | neonHeart arcade
Pixie | mint sprinkles - | butterfly violet | tableShroom stoolShroom
Queen Bee | gold badger espresso | bee+crown | tableHoney rugSunflower
Samurai | wine crown coal | banners red+kabuto wine | tableNight bonsai
Stardust | violet cosmos plum butter | star | moonPhase telescope
Tidal | denim waves sky white | bigwave denim | bedShark fishTank
`;
const LEGENDARY = `
Celestia | sky cosmos violet white tail:lilac | starwings lilac+halo | telescope moonPhase moonLamp
Dragon Emperor | red flame gold butter tail:gold | dragonwings gold+crown+dragonwhiskers | rugRoyal boxCastle lanterns
Eclipse | ink moon orange tail:orange | corona orange | moonPhase telescope tableNight
Frost Queen | white flake sky tail:sky | ice sky+crown sky | snowman fountain mirror
Galaxy | ink cosmos violet butter tail:rose | spiral violet+planet pink | telescope globe arcade
Gilded Lily | white petals gold rose tail:gold | lily gold | goldenPaw fountain
King Midas | gold diamonds butter tail:butter | coins+crown | goldenPaw rugRoyal
Lucky Seven | leaf rainbow - tail:gold | clover moss+tophat leaf | goldenPaw arcade gumball
Ocean Spirit | teal waves navy sky tail:navy | coral coral+shell sky | fishTank fountain bedShark
Phoenix | orange flame red lemon tail:red | firewings red+feather gold | fireplace towerTree lanterns
Rainbow Dream | white rainbow - tail:pink | rainbowback+unicorn | rugRainbow sofaCloud rugCloud
Spirit of Spring | sage leaves leaf rose tail:rose | fairywings rose+laurel | sakura topiary fountain
Sugar Star | pink sprinkles - tail:lemon | unicorn lemon+bow lilac | cakeTower gumball sofaCloud
Thunder | navy bolt gold tail:gold | bolts+raincloud smoke | towerGrand arcade
Time Keeper | brown rings gold tail:gold | gear+tophat+monocle | clock cuckoo gramophone
`;

const read = (text, rarity) => text.trim().split('\n').map((row) => {
  const [name, fur, wears, loves] = row.split('|').map((part) => part.trim());
  const words = fur.split(' '), tail = words.find((x) => x.startsWith('tail:'));
  const [base, pattern, mark, mark2] = words.filter((x) => x !== tail);
  // "crown+herocape red": every piece can be followed by its colour.
  const pieces = wears ? wears.split('+').map((piece) => piece.split(' ')) : [];
  const look = { base: HUES[base], pattern, acc: pieces.map(([what, hue]) => hue ? `${what}:${HUES[hue]}` : what).join('+') };
  if (mark && mark !== '-') look.mark = HUES[mark];
  if (mark2) look.mark2 = HUES[mark2];
  if (tail) look.tail = HUES[tail.slice(5)];
  return { name, rarity, loves: loves.split(' '), ...look };
});

export const MORE_CATS = [COMMON, UNCOMMON, RARE, EPIC, LEGENDARY].flatMap(read);
