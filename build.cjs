'use strict';

const fs = require('node:fs');
const read = path => fs.readFileSync(path, 'utf8');
const embed = (path, mime) => 'data:' + mime + ';base64,' + fs.readFileSync(path).toString('base64');

// Keep the bundle self-contained for Pages and for direct file:// play.
const files = {};
for (const name of ['cover', 'parlor', 'kitchen', 'den', 'port', 'fish', 'handle', 'visitor', 'guests']) {
  files[name] = embed('art/' + name + '.png', 'image/png');
}
files.music = embed('audio/score.wav', 'audio/wav');

const phaser = '/*' + read('vendor/Phaser-LICENSE.md') + '*/\n' + read('vendor/phaser.min.js');
const html = read('src/index.html')
  .replace('<!-- NOTICES -->', () => '<!--\n' + read('NOTICE.md') + '\n' + read('LICENSE') + '-->')
  .replace('/*LIB*/', () => phaser.replace(/<\/script/ig, '<\\/script'))
  .replace('/*MEDIA*/', () => JSON.stringify(files))
  .replace('/*SCORES*/', () => '/*' + read('vendor/Scorecade-LICENSE.md') + '*/\n' + read('vendor/scorecade.js'))
  .replace('/*GAME*/', () => read('src/visitors.js') + '\n' + read('src/game.js'));

fs.mkdirSync('dist', { recursive: true });
fs.writeFileSync('dist/index.html', html);
