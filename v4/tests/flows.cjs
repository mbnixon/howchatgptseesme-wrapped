// Run with node tests/flows.cjs. This exercises the bundled viewer with
// simulated controls and spies on its export inputs. No browser or packages.
'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const read = name => fs.readFileSync(path.join(__dirname, '..', name), 'utf8');
const downloads = [], painted = [], revoked = [], events = {};

class Element {
  constructor(tag) {
    this.tag = tag;
    this.children = [];
    this.events = {};
    this.classList = {add() {}, toggle() {}};
    this.value = this.text = '';
  }
  get textContent() { return this.text + this.children.map(n => n.textContent).join(''); }
  set textContent(value) { this.replaceChildren(); this.text = value; }
  appendChild(node) {
    node.remove();
    node.parent = this;
    this.children.push(node);
    return node;
  }
  remove() {
    if (this.parent) this.parent.children = this.parent.children.filter(n => n !== this);
    this.parent = null;
  }
  replaceChildren() { this.children = []; this.text = ''; }
  querySelectorAll(tags) {
    return this.children.flatMap(n => [
      ...(tags.split(',').includes(n.tag) ? [n] : []), ...n.querySelectorAll(tags)
    ]);
  }
  querySelector(tags) { return this.querySelectorAll(tags)[0]; }
  setAttribute(name, value) { this[name] = value; }
  addEventListener(type, fn) { this.events[type] = fn; }
  click() {
    if (this.disabled) return;
    if (this.tag === 'a') return downloads.push(this.download);
    if (this.type === 'checkbox') {
      this.checked = !this.checked;
      return this.events.change();
    }
    return this.events.click();
  }
  getContext() { return {canvas:this}; }
  toDataURL() { return 'data:image/png;base64,AA=='; }
  async decode() {}
  select() { this.selected = true; }
  focus() {}
}

const body = new Element('body');
const main = body.appendChild(new Element('main'));
const view = main.appendChild(new Element('section'));
main.appendChild(new Element('footer'));
const document = {
  body, createElement: tag => new Element(tag),
  getElementById: id => id === 'view' ? view : new Element('img'),
  querySelector: tag => body.querySelector(tag)
};
const ctx = vm.createContext({
  document, TextEncoder, AbortController, scrollTo() {},
  addEventListener(type, fn) { events[type] = fn; },
  URL: {createObjectURL: () => 'blob:preview', revokeObjectURL: url => revoked.push(url)}
});
ctx.window = ctx;

// Only the repository's own fixed bundle is loaded here. All synthetic inputs
// are passed through the visible paste box after the viewer has started.
const scripts = [...read('Simon-Cards-v4.html').matchAll(/<script>([\s\S]*?)<\/script>/g)];
assert.equal(scripts.length, 1);
vm.runInContext(scripts[0][1], ctx, {timeout:3000, filename:'Simon-Cards-v4.html'});
ctx.paintIcon = () => {};
ctx.paint = ({canvas}, data) => painted.push([canvas.height, structuredClone(data)]);
ctx.ReelEncoder = {async export({draw}) { draw(0); draw(17); return {type:'video/mp4'}; }};

function button(label) {
  const found = body.querySelectorAll('button').filter(b =>
    typeof label === 'string' ? b.textContent === label : label.test(b.textContent));
  assert.equal(found.length, 1, 'Expected one button matching ' + label);
  return found[0];
}
function tap(label) {
  const b = button(label);
  assert.ok(!b.disabled, 'Disabled button ' + label);
  return b.click();
}
const field = () => view.querySelector('textarea');
const has = text => assert.ok(view.textContent.includes(text), 'Missing ' + text);
const reset = () => tap('Clear & start over');

function demos() {
  tap(/^Play a fictional Wrapped/);
  has('I stopped hiding the stitches');
  tap(/^Explore the cards/);
  has('A hole in my jeans');
  tap(/^Next card/);
  has('A tiny yellow moon');
  tap(/^Next card/);
  has('A jacket full of stars');
  tap(/^Play the quiz/);
  assert.ok(!view.textContent.includes('The hole was in March.'));
  tap(/A coffee stain/);
  has('You got it!');
  has('The hole was in March.');
  tap(/^Next question/);
  tap(/The patch/);
  has('My guess · The constellation');
  tap(/^One last look/);
  tap('Talk it through in chat');
  assert.equal(field().value, read('prompts/reflect.txt'));
  tap('Return to my cards');
  reset();

  tap(/The Museum of Small Fixes/);
  tap('Play the quiz');
  tap('Skip this round');
  tap(/Spoon Parking/);
  has('Your pick');
  tap(/^One last look/);
  tap('Keep it private');
  assert.equal(downloads.length, 0);
  assert.equal(painted.length, 0);
  reset();
}

function paste() {
  tap('Make my own cards');
  tap(/My year in cards/);
  has('No list of highlights needed');
  assert.equal(field().value, read('prompts/wrapped.txt'));
  assert.match(field().value, /Look across all of 2026/);
  assert.doesNotMatch(field().value, /Use only moments I choose|My 2026 moments|ask for one and wait/);
  tap('‹ Back');
  tap(/Try my own idea/);
  tap('Select prompt text');
  assert.ok(field().selected);
  assert.equal(field().value, read('prompts/open.txt'));
  tap(/^Paste my card text/);
  const box = field();
  const data = JSON.parse(read('examples/kitchen.json'));
  box.value = JSON.stringify({...data, title:'<private-canary>'});
  tap(/^Check & open cards/);
  assert.ok(view.querySelectorAll('div').find(n => n.role === 'alert')?.textContent);
  assert.doesNotMatch(view.textContent, /private-canary/);
  tap('Clear text');
  assert.equal(box.value, '');
  data.title = 'Unshared collection';
  data.cards[0].story = 'Unshared story';
  data.cards[1].title = 'Unshared card';
  data.quiz[0].reveal = 'Unshared answer';
  box.value = JSON.stringify(data);
  tap(/^Check & open cards/);
  has(data.title);
  assert.equal(box.value, '');
  tap('Play the quiz');
  tap('Finish the quiz');
  tap('Talk it through in chat');
  assert.equal(field().value, read('prompts/reflect.txt'));
  tap('Return to my cards');
}

async function exportsTest() {
  tap('Choose highlights');
  assert.ok(button('Select a highlight first').disabled);
  tap(/Unshared card/);
  tap(/The flying recipe/);
  tap(/Unshared card/); // Explicitly remove the second highlight.
  tap(/^Edit wording/);
  const entries = view.querySelectorAll('input');
  assert.deepEqual(entries.slice(1,3).map(n => n.value), ['Exhibit 01','The flying recipe']);
  ['My favourite fix','One','A recipe on a hanger','Try it!'].forEach((s,i) => entries[i].value = s);
  tap(/^Preview my card/);
  const visible = {wrapped:false, title:'My favourite fix', rows:[
    {date:'One', text:'A recipe on a hanger', icon:'book'}
  ], end:'Try it!'};
  assert.deepEqual(painted, [[1350, visible]]);
  assert.doesNotMatch(view.querySelector('canvas')['aria-label'], /Unshared/);
  for (const name of ['Save PNG', 'Make reel']) {
    assert.ok(button(name).disabled);
    button(name).click();
  }
  assert.equal(downloads.length, 0);
  assert.equal(painted.length, 1);
  view.querySelector('input').click();
  tap('Save PNG');
  await tap('Make reel');
  assert.deepEqual(painted.slice(1), [[1920,visible],[1920,visible]]);
  assert.deepEqual(downloads, ['Simon-Card.png']); // The video remains a preview.
  assert.equal(view.querySelector('a').download, 'Simon-Reel.mp4');
  view.querySelector('input').click();
  assert.equal(view.querySelector('a'), undefined);
  assert.deepEqual(revoked, ['blob:preview']);
  assert.ok(button('Save PNG').disabled);
  tap('Edit the wording');
  tap(/^Preview my card/);
  assert.ok(button('Make reel').disabled);
  reset();
  assert.doesNotMatch(body.textContent, /Unshared|My favourite fix/);
  tap('I have my card text');
  assert.equal(field().value, '');
  const draft = field();
  draft.value = 'Unshared draft';
  events.pagehide();
  assert.equal(draft.value, '');
  has('Simon Cards');
  tap(/^Play a fictional Wrapped/);
  tap('Choose highlights');
  assert.ok(button('Select a highlight first').disabled);
}

async function julyOnly() {
  // Follow the visible two-minute test. Preview, edit, and check both export paths.
  tap(/A tiny yellow moon/);
  tap(/^Edit wording/);
  const inputs = view.querySelectorAll('input');
  inputs[2].value = 'Moon pocket';
  tap(/^Preview my card/);
  const selected = {wrapped:true, title:'My year in moments', rows:[
    {date:'July', text:'Moon pocket', icon:'sun'}
  ], end:''};
  assert.deepEqual(painted.at(-1), [1350,selected]);
  view.querySelector('input').click();
  await tap('Make reel');
  assert.deepEqual(painted.slice(-2), [[1920,selected],[1920,selected]]);
  reset();
}

setImmediate(async () => {
  demos();
  paste();
  await exportsTest();
  await julyOnly();
  console.log('Passed demos, quizzes, reflection, paste, selection, export consent, and reset.');
});
