'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');

const html = fs.readFileSync('dist/index.html', 'utf8');
assert.deepEqual(fs.readdirSync('dist'), ['index.html'], 'Only the game belongs in the Pages artifact');
for (const path of ['NOTICE.md', 'LICENSE', 'vendor/Phaser-LICENSE.md', 'vendor/Scorecade-LICENSE.md']) {
  assert.ok(html.includes(fs.readFileSync(path, 'utf8')), 'Missing notice: ' + path);
}
assert.doesNotMatch(html, /\/\*(?:LIB|SCORES|GAME|MEDIA)\*\/|<script\s+src=|<link\s+rel="stylesheet"/i);

const scripts = Array.from(html.matchAll(/<script>([\s\S]*?)<\/script>/gi), m => m[1]);
assert.equal(scripts.length, 4);
for (const source of scripts) new vm.Script(source);
assert.ok(scripts[2].includes(fs.readFileSync('vendor/scorecade.js', 'utf8')));
assert.ok(scripts[3].includes(fs.readFileSync('src/visitors.js', 'utf8')));
assert.ok(scripts[3].includes(fs.readFileSync('src/game.js', 'utf8')));
const files = JSON.parse(scripts[1].slice('const files='.length, -1));
assert.equal(Object.keys(files).length, 10);
for (const [name, data] of Object.entries(files)) {
  const audio = name === 'music';
  const mime = audio ? 'audio/wav' : 'image/png';
  assert.ok(data.startsWith('data:' + mime + ';base64,'));
  const bytes = Buffer.from(data.slice(data.indexOf(',') + 1), 'base64');
  const original = fs.readFileSync(audio ? 'audio/score.wav' : 'art/' + name + '.png');
  assert.ok(original.length > 0 && bytes.equals(original), 'Bad embedded asset: ' + name);
}
console.log('Checked license notices, Phaser, Scorecade, game scripts and all ten media assets in dist/index.html.');
