# Cat-puccino Club

A cozy cat cafe game for Android. Serve guests, care for cats, arrange the furniture on a grid, find 498 different cats in capsules and expand the cafe.

## Install

Open [the dist folder](dist) on your phone, tap the APK file and download it. Android asks once to allow installs from your browser.
After that, update inside the game: tap the bug button at the top right, then **Update**.

## How it is built

- `app/src/main/assets/game` is the game itself: plain JavaScript on a canvas, with all art drawn as SVG in the `art-*.js` files (cats, people, furniture, icons). The first 98 cats are in `data.js` and the 400 after them are in `data-cats.js`, one line each. Their fur patterns and clothes are in `art-cats.js`, `art-cats-extra.js` and `art-cats-back.js`, which has the big things behind a cat such as wings. The pieces of the newest 100 cats are in `art-cats-themes.js`. Furniture is in `art-furniture.js` and `art-items.js`, with shared pieces in `art-parts.js`.
  - `data.js` holds the cats, furniture, prices and levels. `game.js` holds the rules, `scene.js` draws and handles touch, `ui.js` has the screens and `debug.js` has the debug menu.
- `app/src/main/java` is the Android shell: saving, vibration and the updater.

To try it in a desktop browser: `python3 -m http.server -d app/src/main/assets/game`, then open http://localhost:8000.

## Publish an update

The app reads `dist/latest.json` on `main` and downloads the APK next to it, so an update is live once it is merged into `main`.

    scripts/release.sh 1.0.1 "What changed"

This needs the Android SDK and the signing key. The key is **not** in this repository. Point `CATPUCCINO_KEYSTORE_PROPERTIES` at a file with `storeFile`, `storePassword`, `keyAlias` and `keyPassword`. Every update must use the same key, or Android refuses to install it over the old version.

## Expanding the cafe

There is one cafe. It starts at 7 x 8 tiles, and the Expand page makes it two columns wider or two rows deeper at a time, up to 21 x 24. Prices, levels, space for cats and the number of guests follow from the size (`growCost`, `sizeLevel`, `catSpace` and `crowd` in `data.js`). Drag to look around, and pinch or use the button in the corner to zoom.

Saves from before 1.3 can have several rooms. `joinRooms` in `game.js` puts them side by side in the one cafe.

## Cat capsules

New cats come from the capsule machine. The player buys bronze, silver or golden tokens (`TOKENS`), and one token gives one capsule. Every cat in `CATS` has a rarity. The odds of a pull are `BASE_ODDS`, with every step up in rarity multiplied by the luck of the token times the luck of the capsule level (`levelLuck`). Every opened capsule is one point towards the next level (`capsulesFor`). A cat the player already has gives love and hearts instead (`DOUBLES`). `pullOdds` in `game.js` is used both to draw and to show the odds, so they always match.

Stars and rarity matter while a cat is in the cafe: every star adds to tips (`STAR_TIPS`) and rarer cats bring more guests (`RARE_GUESTS`), both up to a limit. `starLove` is the love needed for a star, and `catGifts` in `game.js` adds it all up.

The machine is drawn in layers in `art-machine.js`, so `capsules.js` and `style.css` can animate it: paying, turning the handle, and the capsule falling behind the flap. The comment at the top of the file says which layers and points the page needs.

## Floors and wallpapers

`styles.js` holds every floor and wallpaper: a small cell of shapes that repeats, painted on the canvas by `paintStyle` and shown in the lists by `swatch`. To add one, add a line to `FLOORS` or `WALLPAPERS` with a new `id`. Never change or remove an `id`, because saves use it. In the editor, a style that is not owned yet is only a preview (`view.look`) until the player buys it.

## Cat gallery

The **Gallery** button in the debug menu, under Cats, opens every cat on one page. Cats from position `NEW_CATS` in `data.js` count as new. Deleting a cat only hides it in that player's save (`save.deleted`) and keeps it out of capsules, and it can be brought back.
To remove a cat for everyone, do not take it out of `CATS`, because saves refer to positions in that list.

## Mood and energy

Each cat keeps `mood` and `energy` from 0 to 100 in the save. The rules are in `live()`, `feeling()` and `faceOf()` in `game.js`.

- Energy drops while a cat is awake, fastest when it plays or walks. Sleep restores it, almost twice as fast on a bed.
- Mood drifts to a level set by loved furniture, tiredness and how long a wish has been ignored. Petting, fish and toys raise it. Waking a tired cat lowers it.
- The average mood of the cats changes the tips by -10% to +20%, and happy cats give an extra heart.
- Cats recover while the game is closed.
