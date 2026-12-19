'use strict';
// Run with node tests/validate.cjs. All fixtures are invented.
const assert = require('node:assert/strict');
require('../src/validate.js');
const {parse, text} = globalThis.SimonData;

const sample = {
  format: 'simon-1', theme: 'wrapped-2026', title: 'A shelf and a windowsill',
  scope: 'Three weekends', intro: 'A very small garden.',
  cards: [{
    label: 'May', title: 'Pot number one', icon: 'plant',
    story: 'I labelled the pot “basil”.', detail: 'It turned out to be mint.'
  }],
  quiz: [{
    kind: 'fact', question: 'What sprouted?', options: ['Basil', 'Mint'], key: 2, reveal: 'Mint!'
  }]
};

const json = JSON.stringify(sample);
const change = edit => {
  const copy = JSON.parse(json);
  edit(copy);
  return JSON.stringify(copy);
};
let count = 0;
function reject(raw) {
  assert.throws(() => parse(raw), error => {
    assert.ok(error instanceof Error);
    assert.ok(error.message.length > 0 && error.message.length < 250);
    assert.doesNotMatch(error.message, /private-canary/);
    return true;
  });
  count++;
}

assert.ok(Object.isFrozen(globalThis.SimonData));
assert.deepEqual(parse(json), sample);
assert.deepEqual(parse(JSON.stringify(sample, null, 2)), sample);
assert.equal(parse(change(d => { d.title = '  🍁 café ❤️  '; })).title, '🍁 café ❤️');
assert.equal(parse(change(d => { d.title = '“{” " [ ] : \\ }'; })).title, '“{” " [ ] : \\ }');
assert.equal(parse(change(d => { d.theme = 'open'; d.quiz = []; })).quiz.length, 0);
assert.equal(parse(change(d => {
  d.quiz[0].kind = 'poll';
  d.quiz[0].key = null;
})).quiz[0].key, null);
assert.equal(parse(change(d => {
  const q = d.quiz[0];
  q.kind = 'prediction';
  q.options.push('Thyme', 'Sage');
  q.key = 4;
  d.cards = Array(6).fill(d.cards[0]);
  d.quiz = Array(5).fill(q);
})).quiz[4].key, 4);
assert.equal(text('🎵'.repeat(38), 38).length, 76);
assert.throws(() => text('🎵'.repeat(39), 38));
assert.throws(() => text('', 12));

for (const raw of [
  null, 3, {}, '', '{', '[]', 'null', 'true', '"private-canary"', '1',
  'private-canary ' + json, json + ' extra', '```json\n' + json + '\n```',
  json + json, json.replace('{', '{"private-canary":3,'),
  json.replace('{', '{"__proto__":{},'), json.replace('{', '{"constructor":{},'),
  json.replace('{', '{"title":"private-canary",'),
  json.replace('{', '{"\\u0074itle" \r\n : "private-canary",'),
  json.replace('"icon":', '"icon":"private-canary", "ic\\u006fn":'),
  json.replace('"key":2', '"key":1.00000000000000001'),
  json.replace('"key":2', '"key":2e0'),
  json.replace('"key":2', '"key":-1'),
  json.replace('"title"', '"private-canary\\q"'),
  json.replace('"title"', '"private-canary'),
  '['.repeat(8000) + ']'.repeat(8000),
  ' '.repeat(24577), '🎵'.repeat(6200)
]) reject(raw);

const padded = JSON.stringify({...sample, title: '🎵'});
const exact = padded + ' '.repeat(24576 - Buffer.byteLength(padded));
assert.equal(parse(exact).title, '🎵');
reject(exact + ' ');

for (const path of [d => d, d => d.cards[0], d => d.quiz[0]]) {
  for (const field of Object.keys(path(sample))) {
    reject(change(d => { delete path(d)[field]; }));
    reject(change(d => { path(d)[field] = {}; }));
  }
  reject(change(d => { path(d)['private-canary'] = 'extra'; }));
}
for (const bad of [
  '', ' ', 'x'.repeat(65), '🌙'.repeat(65), 'hidden\u202Etext', '\n', 'two\rlines',
  'line\u2028break', 'two\u2066words', 'zero\u200Bwidth', 'soft\u00adhyphen', '\ud800',
  '\u2800', '\uFE0F', '\u034f', 'private-canary\0', '<em>private-canary</em>', '**bold**',
  'https://example.org', 'javascript:private-canary', 'data:text/plain,x', '//example',
  '[label](file)', 'www.example.org', 'example.org', '127.0.0.1', 'ＨＴＴＰＳ：／／example'
]) {
  reject(change(d => { d.title = bad; }));
  assert.throws(() => text(bad, 64));
}
for (const update of [
  d => { d.theme = 'private-canary'; },
  d => { d.cards = []; },
  d => { d.cards = Array(7).fill(d.cards[0]); },
  d => { d.cards[0].icon = 'private-canary'; },
  d => { d.cards[0].story = 'x'.repeat(401); },
  d => { d.quiz = Array(6).fill(d.quiz[0]); },
  d => { d.quiz[0].kind = 'private-canary'; },
  d => { d.quiz[0].key = null; },
  d => { d.quiz[0].key = '2'; },
  d => { d.quiz[0].key = 3; },
  d => { d.quiz[0].key = 0; },
  d => { d.quiz[0].kind = 'poll'; },
  d => { d.quiz[0].options = ['Mint', '  MINT ']; },
  d => { d.quiz[0].options = ['café', 'cafe\u0301']; },
  d => { d.quiz[0].options = ['one']; },
  d => { d.quiz[0].options = ['one', 'two', 'three', 'four', 'five']; }
]) reject(change(update));

console.log(`Simon 1 validation passed, including ${count} rejected inputs.`);
