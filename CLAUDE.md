# Working on Cat-puccino Club

- The owner asked that every game update is merged automatically. After the checks pass, open a pull request to `main` and merge it without asking.
- An update only reaches the app when `scripts/release.sh <version> "<note>"` has been run and `dist/` is merged into `main`. Do that for every change to the game.
- The signing key is in the project's shared files: `export CATPUCCINO_KEYSTORE_PROPERTIES=/mnt/project-files/android-signing/keystore.properties`. Never commit it and never replace it.
- Saves live on the player's phone. When save data changes shape, handle old saves in `parseSave` in `game.js`. Cats are saved by their position in the `CATS` list, so only add new cats at the end.
- Look at the game in a browser at 360 x 740 before releasing.
