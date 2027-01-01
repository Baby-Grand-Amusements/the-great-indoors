# The Great Indoors

**[Play in your browser](https://baby-grand-amusements.github.io/the-great-indoors/)** · [Download for offline play](https://github.com/dills122/the-great-indoors/releases/latest/download/the-great-indoors.html) · [Pages deployment](https://github.com/dills122/the-great-indoors/actions/workflows/pages.yml)

Granddad hands you a fishing rod and points at the wallpaper. He’s been fishing in the house for 37 years. He’s still waiting for somebody to explain the television.

[![A flower-patterned goldfish pulls at the wallpaper while a many-footed sock walks past Granddad’s chair](docs/parlor.jpg)](https://baby-grand-amusements.github.io/the-great-indoors/)

Follow a lighthouse through three rooms in this illustrated fishing mystery. Catch six species, find unusual bait and meet nine visitors who may or may not live here. You can follow the main story first and come back for the hidden catches later.

## Your first cast

1. Choose **Go fishing**. Tap the moving rings in the parlor wallpaper to cast.
2. Leave the float alone until it goes under. Press and hold anywhere on the scene to hook the fish.
3. Hold to reel while the line is loose. When the rod bends, release and let the strain drop. Fill the catch gauge to land the fish.
4. Between casts, investigate gold glints. The journal has clues for both fish and visitors.

On a phone, turn the screen sideways. The game runs in your browser and the first load includes all of the art and music, about 41 MB.

## Controls and saves

| Control | What it does |
| --- | --- |
| Click or tap | Cast, investigate an object or choose a menu item |
| Hold and release | Reel and give slack |
| Space | Cast or reel during fishing |
| Room name | Travel between unlocked rooms |
| Bait label | Choose bait for the current room |
| Book icon or J | Open the journal between casts |
| Sound icon or Escape | Adjust music and effects or turn on gentle fishing |

**Gentle fishing** gives you more time to react and keeps hooked fish on the line. If your browser allows local storage, it remembers your progress and settings on that device. A local copy may have a separate save from the hosted game.

**Longest fish** is a page in the journal, also one tap from every catch. It’s a public scoreboard for today, this week and all time. Starting a new game doesn’t clear it.

- **A name is optional.** Choose **Skip** and your catch stays off the board.
- **Everyone can see your name and your longest fish**, so don’t use your full name. **Change name** also lets you remove all your scores.
- **One name works in every game** on this site that shares these scoreboards.
- **The game plays the same without a connection.** A catch that started online and couldn’t be posted is sent the next time you open the game, if that is within a day.

The game contacts `scores.shwimp.dev` when it shows a scoreboard, starts a cast or posts a score. If you choose a name, the service stores that name, your longest fish, and your catches from the last 7 days. It also keeps a scrambled fingerprint of your network and browser type for 30 days, to limit spam and to recognize you if you clear your browser. It never stores your network address.

## Play offline

Download [the-great-indoors.html](https://github.com/dills122/the-great-indoors/releases/latest/download/the-great-indoors.html) and open it in your browser. The file includes the entire game, artwork and music. No installation or internet connection is needed after downloading.

## Build from source

Use Node.js 22 and npm. Phaser and Scorecade are bundled with the project, so the game needs no API keys or package downloads. Only the public scoreboard needs a connection.

```sh
npm ci --ignore-scripts
npm run check
```

Open `dist/index.html` directly in a modern browser. You can copy that file to another device for offline play. Run `npm run build` to rebuild after changes.

## Project guide

- [src/index.html](src/index.html) contains the page template, controls and styles.
- [src/game.js](src/game.js) handles fishing, room interactions, audio and saved progress.
- [src/visitors.js](src/visitors.js) brings the house guests and other oddities to life.
- [build.cjs](build.cjs) embeds the scripts, artwork and soundtrack in one HTML file. [check.cjs](check.cjs) checks the assembled scripts, media and license notices.

[GitHub Actions](.github/workflows/pages.yml) checks pull requests to `main`. Pushes to `main` and manual runs on that branch also deploy the contents of `dist/` to GitHub Pages.

## License and credits

The [MIT license](LICENSE) covers the original game code and build tools. The artwork, character designs, screenshots, music, story and dialogue are excluded. See [NOTICE.md](NOTICE.md) for details. The same terms apply to the standalone HTML.

Built with [Phaser 3.90.0](https://phaser.io/). The [Phaser MIT license](vendor/Phaser-LICENSE.md) applies to the bundled engine. The board of longest fish uses [Scorecade](https://www.npmjs.com/package/scorecade), under its [own MIT license](vendor/Scorecade-LICENSE.md).

The illustrations were made with OpenAI image generation. The original instrumental score was made with OpenAI Sound. The game creates sound effects with the Web Audio API.
