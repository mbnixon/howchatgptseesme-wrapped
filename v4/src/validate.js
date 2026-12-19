/* Simon 1 accepts data only. Display all strings as literal text, never markup. */
(() => {
  'use strict';

  const limit = 24 * 1024;
  const icons = ['seat', 'record', 'door', 'plant', 'book', 'sun', 'star'];
  const fail = message => { throw new Error(message); };
  const invalid = () => fail('Paste just the JSON object, including its outer braces. Remove any extra words or code fences.');

  // JSON.parse normally keeps only the last occurrence of a key. Check each
  // object before parsing, decoding escapes in its keys. Skip string contents
  // so punctuation inside a story cannot change the measured nesting depth.
  function checkStructure(raw) {
    const stack = [];
    for (let i = 0; i < raw.length; i++) {
      const c = raw[i];
      if (c === '"') {
        const start = i++;
        while (i < raw.length && raw[i] !== '"') {
          if (raw[i] === '\\') i++;
          i++;
        }
        if (i >= raw.length) invalid();
        let j = i + 1;
        while (j < raw.length && /[ \n\r\t]/.test(raw[j])) j++;
        if (raw[j] !== ':') continue;
        const keys = stack[stack.length - 1];
        if (!keys) invalid();
        let key;
        try { key = JSON.parse(raw.slice(start, i + 1)); } catch { invalid(); }
        if (keys.has(key)) fail('A field appears twice in the same object. Keep just one copy.');
        keys.add(key);
      } else if (c === '{' || c === '[') {
        // The longest valid path is the root, quiz, one round, and its options.
        if (stack.length >= 4) fail('There are too many nested groups. Use the Simon 1 example as a guide.');
        stack.push(c === '{' ? new Set() : null);
      } else if (c === '}' || c === ']') {
        if (!stack.length || (stack.pop() !== null) !== (c === '}')) invalid();
      } else if (/[0-9]/.test(c)) {
        // Option numbers are the only numeric values. Avoid precision loss.
        if (!/[1-4]/.test(c) || /[.eE0-9]/.test(raw[i + 1] || '')) {
          fail('Use a whole answer number from 1 to 4, or null for a poll.');
        }
      }
    }
    if (stack.length) invalid();
  }

  const has = (obj, key) => Object.prototype.hasOwnProperty.call(obj, key);
  function fields(obj, names, where, optional = []) {
    if (obj === null || typeof obj !== 'object' || Array.isArray(obj) ||
        !names.every(key => has(obj, key)) ||
        Object.keys(obj).some(key => !names.includes(key) && !optional.includes(key))) {
      const extra = optional.length ? ` Optional — ${optional.join(', ')}.` : '';
      fail(`${where} needs these fields — ${names.join(', ')}.${extra} Remove other fields.`);
    }
  }

  function list(items, min, max, where) {
    if (!Array.isArray(items) || items.length < min || items.length > max) {
      fail(`${where} must be a list with ${min} to ${max} entries.`);
    }
  }

  // These checks keep common link and formatting syntax out of captions.
  // Safety still depends on literal rendering and never following pasted URLs.
  const invisible = /[\p{Cc}\p{Cf}\p{Cs}\p{Zl}\p{Zp}\p{Default_Ignorable_Code_Point}\u2800]/u;
  const markup = /[<>]|```|\*\*|__|\]\s*[(\[]|&(?:lt|gt|#\d+|#x[0-9a-f]+);/i;
  const link = /\/\/|\b(?:https?|file|ftp|data|blob|javascript|mailto|tel|vbscript)\s*:|www\.|[\p{L}\p{N}][.。｡](?:\p{L}{2,}|xn--)|\b(?:\d{1,3}\.){3}\d{1,3}\b/iu;

  function line(value, max, where) {
    if (typeof value !== 'string' || value.length > max * 2 || [...value].length > max ||
        !value.trim() || !/[^\s\p{M}]/u.test(value)) {
      fail(`${where} needs one line of 1 to ${max} characters.`);
    }
    // A normal emoji presentation selector may follow a pictograph.
    const visible = value.replace(/(\p{Extended_Pictographic})\uFE0F/gu, '$1');
    if (invisible.test(visible)) fail(`${where} contains a line break, control, or invisible character.`);
    const plain = visible.normalize('NFKC');
    if (markup.test(plain) || link.test(plain)) fail(`${where} needs plain text without links or markup.`);
    return value.trim();
  }

  function text(value, max) {
    if (!Number.isSafeInteger(max) || max < 1 || max > limit) fail('Choose a valid text limit.');
    return line(value, max, 'Caption');
  }

  function card(c, index) {
    const name = `Card ${index + 1}`;
    fields(c, ['label', 'title', 'icon', 'story', 'detail'], name, ['caption']);
    if (!icons.includes(c.icon)) fail(`${name} needs a supported icon — ${icons.join(', ')}.`);
    c.label = line(c.label, 18, name + ' label');
    c.title = line(c.title, 52, name + ' title');
    c.story = line(c.story, 400, name + ' story');
    c.detail = line(c.detail, 180, name + ' detail');
    // Older decks have no suggested caption. Never substitute the private story.
    if (has(c, 'caption')) c.caption = line(c.caption, 140, name + ' caption');
  }

  function round(q, index) {
    const name = `Question ${index + 1}`;
    fields(q, ['kind', 'question', 'options', 'key', 'reveal'], name);
    if (!['fact', 'prediction', 'poll'].includes(q.kind)) fail(`${name} must be a fact, prediction, or poll.`);
    q.question = line(q.question, 180, name);
    q.reveal = line(q.reveal, 260, name + ' reveal');
    list(q.options, 2, 4, name + ' options');
    q.options = q.options.map((v, i) => line(v, 78, name + ' option ' + (i + 1)));
    const choices = q.options.map(v => v.normalize('NFKC').toLowerCase().replace(/\uFE0F/g, '').replace(/\s+/gu, ' '));
    if (new Set(choices).size !== choices.length) fail(`${name} needs distinct answer choices.`);
    if (q.kind === 'poll') {
      if (q.key !== null) fail(`${name} is a poll. Set its key to null.`);
    } else if (!Number.isInteger(q.key) || q.key < 1 || q.key > q.options.length) {
      fail(`${name} needs an answer number from 1 to ${q.options.length}.`);
    }
  }

  function parse(raw) {
    if (typeof raw !== 'string') invalid();
    if (raw.length > limit || new TextEncoder().encode(raw).length > limit) {
      fail('The text is larger than 24 KiB. Try fewer or shorter cards.');
    }
    checkStructure(raw);
    let data;
    try { data = JSON.parse(raw); } catch { invalid(); }
    fields(data, ['format', 'theme', 'title', 'scope', 'intro', 'cards', 'quiz'], 'The deck', ['share']);
    if (data.format !== 'simon-1') fail('Use the simon-1 format.');
    if (!['wrapped-2026', 'open'].includes(data.theme)) fail('Use the wrapped-2026 or open theme.');
    data.title = line(data.title, 64, 'Title');
    data.scope = line(data.scope, 80, 'Scope');
    data.intro = line(data.intro, 260, 'Introduction');
    list(data.cards, 1, data.theme === 'wrapped-2026' ? 12 : 6, 'Cards');
    list(data.quiz, 0, 5, 'Quiz');
    data.cards.forEach(card);
    data.quiz.forEach(round);
    if (has(data, 'share')) {
      fields(data.share, ['title', 'closing'], 'The suggested cover');
      data.share.title = line(data.share.title, 52, 'Cover title');
      data.share.closing = line(data.share.closing, 88, 'Closing line');
    }
    return data;
  }

  globalThis.SimonData = Object.freeze({parse, text});
})();
