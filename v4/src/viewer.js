/* Simon Cards. All UI behaviour is defined here. Imported data has no actions. */
(() => {
  'use strict';
  const view = document.getElementById('view');
  const foot = document.querySelector('footer');
  const frame = document.querySelector('main');
  const colours = ['mint', 'lilac', 'amber'];
  const {prompts, examples} = SimonContent;
  let deck, source, activeJob, reelURL;
  let marked = new Set();
  let edit = null;
  let ready = false;

  function element(tag, text, css = '', parent = view) {
    const el = document.createElement(tag);
    if (text != null) el.textContent = text;
    if (css) el.className = css;
    parent.appendChild(el);
    return el;
  }
  const info = (s, css) => element('p', s, css);
  function button(text, fn, css = '', parent = view) {
    const b = element('button', text, css, parent);
    b.type = 'button';
    b.addEventListener('click', fn);
    return b;
  }
  function art(icon, parent = view, css = 'spot') {
    const c = element('canvas', null, css, parent);
    c.width = c.height = 320;
    c.setAttribute('aria-hidden', 'true');
    paintIcon(c.getContext('2d'), icon, 160, 160, 302);
  }
  function tile(c, action, i, selected) {
    const b = button(null, action, 'cell ' + colours[i % 3]);
    art(c.icon, b, '');
    const block = element('span', null, '', b);
    element('small', c.label, '', block);
    element('b', c.title, '', block);
    if (selected !== undefined) b.setAttribute('aria-pressed', String(selected));
    element('i', selected === undefined ? '›' : selected ? '✓' : '+', '', b);
    return b;
  }
  function cleanup() {
    if (activeJob) activeJob.abort();
    activeJob = null;
    if (reelURL) URL.revokeObjectURL(reelURL);
    reelURL = null;
    for (const input of view.querySelectorAll('textarea,input')) input.value = '';
  }
  function page(tag, heading, back, index, total) {
    cleanup();
    view.replaceChildren();
    foot.replaceChildren();
    view.className = total ? colours[index % 3] : '';
    frame.classList.toggle('compact', Boolean(back || deck));
    if (total) {
      const meter = element('div', null, 'meter');
      for (let k = 0; k < total; k++) element('span', null, k <= index ? 'on' : '', meter);
      tag = (index + 1) + ' / ' + total + ' · ' + tag;
    }
    element('div', tag, 'tag');
    element('h1', heading);
    if (back) button('‹ Back', back, '', foot);
    if (deck) {
      if (back) button('All cards', overview, '', foot);
      button('Clear & start over', clear, '', foot);
    }
    view.focus({preventScroll: true});
    window.scrollTo(0, 0);
    view.classList.add('arrive');
  }
  function clear() {
    deck = source = edit = null;
    marked.clear();
    start();
  }
  function start() {
    page('Community collection  /  01', 'Simon Cards');
    info('See your year month by month, play a quiz with your AI’s guesses, and turn your highlights into pictures, a post, and a reel.');
    button('Play a fictional Wrapped  →', () => load(examples.stitches, 'demo'), 'go');
    button('Make my own cards', choose);
    button('I have my card text', paste, 'quiet');
    element('h2', 'Beyond Wrapped');
    tile({label:'A second demo', title:'The Museum of Small Fixes', icon:'seat'}, () => load(examples.kitchen, 'demo'), 0);
    info('Try either demo without opening a chat. This viewer works offline and sends nothing to an AI.', 'safe');
    const notes = element('details');
    element('summary', 'What stays on my device?', '', notes);
    element('p', 'Your pasted cards and taps stay in this open page. Clear resets the viewer. It cannot erase your chat, clipboard, downloads, or keyboard history.', '', notes);
    element('p', 'Only copy the plain prompt into chat. Anything you send there is handled by your chat provider. The viewer never needs a login, a chat archive, or access to your accounts.', '', notes);
  }
  function choose() {
    page('Make your own  /  01', 'Choose a prompt', start);
    info('Wrapped starts with the year your AI can recall. For a different collection, choose a topic below.');
    const list = [
      ['wrapped','2026','My year in cards','star'],
      ['kitchen','Everyday inventions','The Museum of Small Fixes','seat'],
      ['open','Any topic','Try my own idea','door']
    ];
    list.forEach(([key,label,title,icon], i) => tile({label,title,icon}, () => promptPage(key), i));
    button('I already have the card text', paste, 'quiet');
  }
  function field(type, label, value, parent = view) {
    const wrap = element('label', label, '', parent);
    const input = element(type === 'text' ? 'input' : 'textarea', null, '', wrap);
    if (type === 'text') input.type = type;
    input.autocomplete = 'off';
    input.autocapitalize = 'off';
    input.setAttribute('autocorrect', 'off');
    input.spellcheck = false;
    input.value = value;
    return input;
  }
  function promptPage(key) {
    const reflect = key === 'reflect';
    page(reflect ? 'Beyond the portrait' : 'Make your own  /  02',
      reflect ? 'Take it back to chat' : 'Read before you copy', reflect ? finish : choose);
    info(reflect ? 'Use this prompt in your original conversation. Keep any reflection and report there.' :
      key === 'wrapped' ? 'The long prompt asks for a monthly calendar and a private portrait from available 2026 chats and memories, including personal topics. No list of highlights needed.' :
      'Copy this text into chat and add the examples you want to use.');
    const box = field('textarea', 'Plain text for your AI', prompts[key]);
    box.readOnly = true;
    const select = button('Select prompt text', () => {
      box.focus();
      box.select();
      select.textContent = 'Use Copy on your device';
    });
    if (!reflect) {
      info(key === 'wrapped'
        ? 'Keep the portrait in chat. Copy only the JSON after it. Ask “Make my Simon Cards” if the block didn’t fit. It contains the quiz answers.'
        : 'Your AI will give you an overview and a private block of card text called JSON. Copy just the block. It includes the answers, so avoid reading ahead if you want a surprise.', 'small');
      button('Paste my card text  →', paste, 'go');
    } else button('Return to my cards', overview, 'go');
    info('This page cannot contact your AI. Your chat provider handles anything you send there.', 'safe');
  }
  function alertBox() {
    const el = element('div', '', 'alert');
    el.setAttribute('role','alert');
    return el;
  }
  function paste() {
    page('Make your own  /  03', 'Bring your cards here', choose);
    info('Paste only the JSON from your AI, from the first { to the last }. Leave out the chat, private report, and any surrounding words.');
    const box = field('textarea','Card text · 24 KiB maximum','');
    box.placeholder = 'Paste your card text here';
    const msg = alertBox();
    button('Check & open cards  →', () => {
      try { load(box.value, 'own'); }
      catch (error) { msg.textContent = error.message; }
    }, 'go');
    button('Clear text', () => { box.value = ''; msg.textContent = ''; box.focus(); }, 'quiet');
    info('If a field fails a check, ask your AI to correct the block in the original chat. The viewer checks the format. It cannot verify facts or recognise every private detail.', 'small');
  }
  function load(raw, kind) {
    const safe = SimonData.parse(raw);
    deck = safe;
    source = kind;
    edit = null;
    marked.clear();
    overview();
  }
  function calendar() {
    if (deck.theme !== 'wrapped-2026') return;
    const months = 'January February March April May June July August September October November December'.split(' ');
    const positions = new Map();
    for (const [i,c] of deck.cards.entries()) {
      const label = c.label.toLowerCase().replace(/(?:[ ·,]+2026)?(?:[ ·,]+so far)?$/, '').replace(/\.$/, '');
      const n = months.findIndex(name => [name, name.slice(0,3)].some(v => v.toLowerCase() === label));
      if (n < 0 || positions.has(n)) return;
      positions.set(n,i);
    }
    element('h2', 'Jump to a month');
    if (positions.size < 12) info('Dimmed months have no card in this collection.', 'small');
    const grid = element('nav',null,'months');
    grid.setAttribute('aria-label','Monthly cards');
    months.forEach((name,n) => {
      const i = positions.get(n);
      const b = button(name.slice(0,3), () => { if (i !== undefined) card(i); }, '', grid);
      b.disabled = i === undefined;
      b.setAttribute('aria-label',name + (b.disabled ? ' · No card' : ' · ' + deck.cards[i].title));
    });
  }
  function overview() {
    const topic = deck.theme === 'wrapped-2026' ? 'Wrapped 2026' : 'Simon Cards';
    page((source === 'demo' ? 'Fictional demo  /  ' : 'Your cards  /  ') + topic, deck.title);
    info(deck.scope, 'small');
    info(deck.intro);
    calendar();
    deck.cards.forEach((c,i) => tile(c, () => card(i), i));
    button('Explore the cards  →', () => card(0), 'go');
    if (deck.quiz.length) button('Play the quiz', () => quiz(0), 'quiet');
    button('Choose highlights', selectHighlights, 'quiet');
    info('Your choice of highlights starts empty. Nothing posts automatically.', 'small');
  }
  function card(i) {
    const item = deck.cards[i];
    page(item.label, item.title, i ? () => card(i-1) : overview, i, deck.cards.length);
    art(item.icon);
    info(item.story);
    info(item.detail, 'note');
    if (i + 1 < deck.cards.length) button('Next card  →', () => card(i+1), 'go');
    else if (deck.quiz.length) button('Play the quiz  →', () => quiz(0), 'go');
    else button('One last look  →', finish, 'go');
    if (deck.quiz.length) button('Skip to reflection', finish, 'quiet');
  }
  function quiz(i, pick = null) {
    const q = deck.quiz[i];
    const next = () => i + 1 < deck.quiz.length ? quiz(i+1) : finish();
    const back = () => pick !== null ? quiz(i) : i ? quiz(i-1) : overview();
    const prediction = q.kind === 'prediction';
    const poll = q.kind === 'poll';
    if (pick === null) {
      page(prediction ? 'Your AI takes a turn' : poll ? 'Your vote' : 'A detail to remember', q.question, back, i, deck.quiz.length);
      if (prediction) info('The guess is already in the cards. Choose yours to reveal it.', 'small');
      q.options.forEach((option,n) => {
        const b = button(null, () => quiz(i,n), 'choice');
        element('b', String.fromCharCode(65+n), '', b);
        element('span', option, '', b);
      });
      button('Skip this round', next, 'quiet');
      button('Finish the quiz', finish, 'quiet');
    } else {
      const match = pick + 1 === q.key;
      const headline = poll ? 'Your pick' : prediction ? (match ? 'I called it!' : 'You surprised me.') :
        (match ? 'You got it!' : 'Here’s the detail');
      page('The reveal', headline, back, i, deck.quiz.length);
      info('You chose “' + q.options[pick] + '”.');
      if (!poll) element('h2', (prediction ? 'My guess · ' : 'Answer · ') + q.options[q.key-1]);
      info(q.reveal, 'note');
      button(i + 1 < deck.quiz.length ? 'Next question  →' : 'One last look  →', next, 'go');
    }
  }
  function finish() {
    page('Beyond the portrait', 'What would you keep?', overview);
    info('Continue the conversation in your original chat, or take just the highlights with you.');
    if (deck.cards.length <= 6) deck.cards.forEach(c => info(c.detail, 'note'));
    else {
      const notes = element('details');
      element('summary', 'Look back through the months', '', notes);
      deck.cards.forEach(c => element('p', c.label + ' · ' + c.detail, 'note', notes));
    }
    button('Talk it through in chat', () => promptPage('reflect'));
    button('Choose highlights', selectHighlights, 'go');
    button('Keep it private', privateEnd, 'quiet');
  }
  function privateEnd() {
    page('Private view', 'That’s your collection.', overview);
    art('door');
    info('You can revisit your cards here. Clearing the viewer won’t erase your clipboard, chat, or anything you saved.');
    button('Back to my cards', overview, 'go');
  }
  // Only selected labels, headlines, icons and separately proposed public
  // captions reach the editor. The private deck is never sent to a painter.
  function selectHighlights() {
    page('Share card  /  01', 'Choose your moments', overview);
    info('Each highlight gets a headline and a short story. You can edit every line. Changing the selection resets your edits.');
    if (deck.cards.length > 6) info('Choose all for the full collection, or pick a few months for a shorter reel.', 'small');
    const tiles = deck.cards.map((c,i) => tile(c, () => {
      if (marked.has(i)) marked.delete(i);
      else marked.add(i);
      edit = null;
      sync();
    }, i, marked.has(i)));
    const next = button('Edit wording  →', captions, 'go');
    const all = button('Choose all', () => {
      if (marked.size === deck.cards.length) marked.clear();
      else deck.cards.forEach((_,i) => marked.add(i));
      edit = null;
      sync();
    }, 'quiet');
    function sync() {
      next.disabled = !marked.size;
      next.textContent = marked.size ? 'Edit wording · ' + marked.size + ' selected  →' : 'Select a highlight first';
      all.textContent = marked.size === deck.cards.length ? 'Deselect all' : 'Choose all';
      tiles.forEach((b,i) => {
        const chosen = marked.has(i);
        b.setAttribute('aria-pressed', String(chosen));
        b.querySelector('i').textContent = chosen ? '✓' : '+';
      });
    }
    sync();
    button('Keep it private', privateEnd, 'quiet');
  }
  function captions() {
    page('Share card  /  02', 'Make the words yours', selectHighlights);
    const wrapped = deck.theme === 'wrapped-2026';
    const full = marked.size === deck.cards.length;
    // A deck-wide title or conclusion can give away a deselected event.
    const suggested = full ? deck.share : null;
    const chosen = deck.cards.filter((_,i) => marked.has(i));
    info('Read each suggested line and remove anything personal. Erase a caption for a headline-only highlight.');
    if (chosen.some(c => !c.caption)) {
      info(wrapped
        ? 'Some cards have no public caption. Add one here, or send the new Wrapped prompt in your original chat with “Update my Simon Cards”.'
        : 'Some cards have no public caption. You can add a short story below each headline.', 'note');
    }
    const beginning = field('text','Title · up to 52 characters',edit?.title ?? suggested?.title ?? (wrapped ? 'My year in moments' : 'My collection'));
    const rows = chosen.map((c,i) => {
      const r = edit?.rows[i];
      element('h2', 'Highlight ' + (i + 1));
      const date = field('text','Label · up to 18 characters',r?.date ?? c.label);
      const text = field('text','Headline · up to 52 characters',r?.text ?? c.title);
      const caption = field('textarea','The story · optional, up to 140 characters',r?.caption ?? c.caption ?? '');
      caption.className = 'story';
      caption.placeholder = 'What happened? Which detail would you tell a friend?';
      return {date,text,caption,icon:c.icon};
    });
    const end = field('text','Closing line · optional, up to 88 characters',edit?.end ?? suggested?.closing ?? '');
    const msg = alertBox();
    function checked(input,limit,name) {
      try { return SimonData.text(input.value,limit); }
      catch (error) {
        msg.textContent = name + ' — ' + error.message;
        input.focus();
        return null;
      }
    }
    button('Preview my card  →', () => {
      const data = {wrapped, title:checked(beginning,52,'Title'),rows:[],end:''};
      if (!data.title) return;
      for (const [index,row] of rows.entries()) {
        const date = checked(row.date,18,'Label ' + (index + 1));
        if (!date) return;
        const text = checked(row.text,52,'Headline ' + (index + 1));
        if (!text) return;
        const caption = row.caption.value.trim() ? checked(row.caption,140,'Story ' + (index + 1)) : '';
        if (caption === null) return;
        data.rows.push({date,text,icon:row.icon,caption});
      }
      if (end.value.trim()) {
        data.end = checked(end,88,'Closing line');
        if (!data.end) return;
      }
      edit = data;
      preview(data);
    }, 'go');
    button('Change highlights', selectHighlights, 'quiet');
  }
  function postText(data) {
    const lines = data.rows.map(r => r.date + ' · ' + r.text + (r.caption ? '\n' + r.caption : ''));
    return [data.title, ...lines, data.end, (data.wrapped ? 'This Is Me · 2026' : 'Simon Cards') +
      ' · r/howChatGPTseesme'].filter(Boolean).join('\n\n');
  }
  function preview(data) {
    page('Share card  /  03', 'Check every line', captions);
    const pages = sharePages(data);
    const duration = reelSeconds(data);
    const format = pages.length === 1 ? 'One share card' : pages.length + ' pictures for a carousel';
    info(format + ', a ready-to-copy post, and a silent ' + duration + '-second reel. All three use these words.', 'small');
    const canvases = pages.map((rows,i) => {
      if (pages.length>1) element('h2','Picture ' + (i+1) + ' of ' + pages.length);
      const canvas = element('canvas',null,'poster');
      canvas.width = 1080;
      canvas.height = 1350;
      canvas.setAttribute('role','img');
      canvas.setAttribute('aria-label',[data.title,...rows.flatMap(r => [r.date,r.text,r.caption]),
        i === pages.length-1 ? data.end : ''].filter(Boolean).join('. '));
      paint(canvas.getContext('2d'),data,null,i);
      return canvas;
    });
    button('Edit the wording', captions, 'quiet');
    const consent = element('label',null,'confirm');
    const tick = element('input',null,'',consent);
    tick.type = 'checkbox';
    tick.autocomplete = 'off';
    element('span','I’ve checked the wording and want to enable saving.','',consent);
    const actions = element('div',null,'saveSet');
    const saves = canvases.map((canvas,i) => button(canvases.length === 1 ? 'Save PNG' : 'Save PNG ' + (i+1), () => {
      if (!tick.checked) return;
      const a = document.createElement('a');
      a.download = canvases.length === 1 ? 'Simon-Card.png' : 'Simon-Card-' + (i+1) + '.png';
      a.href = canvas.toDataURL('image/png');
      document.body.appendChild(a);
      a.click();
      a.remove();
    }, 'go', actions));
    const reel = button('Make reel', render, 'go', actions);
    const status = element('p','','small');
    status.setAttribute('role','status');
    const player = element('div');
    const post = field('textarea','Post text · use Copy on your device',postText(data));
    post.readOnly = true;
    const selectPost = button('Select post text', () => {
      if (!tick.checked) return;
      post.focus();
      post.select();
    });
    const enable = () => {
      for (const b of [...saves,reel,selectPost,post]) b.disabled = !tick.checked;
    };
    tick.addEventListener('change', () => {
      enable();
      if (!tick.checked) cancel();
    });
    enable();
    info('The viewer saves files only when you choose. It never publishes them. Check any downloaded file before sharing.', 'safe');
    button('Keep it private', privateEnd, 'quiet');

    function cancel() {
      if (activeJob) activeJob.abort();
      activeJob = null;
      if (reelURL) URL.revokeObjectURL(reelURL);
      reelURL = null;
      player.replaceChildren();
      status.textContent = '';
      enable();
    }
    async function render() {
      if (!tick.checked || activeJob) return;
      cancel();
      const job = activeJob = new AbortController();
      reel.disabled = true;
      status.textContent = 'Keep this page visible while making the reel.';
      button('Cancel reel',cancel,'',player);
      const film = document.createElement('canvas');
      film.width = 1080;
      film.height = 1920;
      const ctx = film.getContext('2d',{alpha:false});
      try {
        const blob = await ReelEncoder.export({
          canvas:film, duration, draw:t => paint(ctx,data,t), signal:job.signal,
          onProgress:(p,label) => {
            if (!job.signal.aborted) status.textContent = label + ' · ' + Math.round(p*100) + '%';
          }
        });
        if (job.signal.aborted || !tick.checked) return;
        reelURL = URL.createObjectURL(blob);
        const ext = blob.type === 'video/mp4' ? 'mp4' : 'webm';
        player.replaceChildren();
        const video = element('video',null,'',player);
        video.controls = true;
        video.muted = true;
        video.playsInline = true;
        video.src = reelURL;
        const link = element('a','Save ' + ext.toUpperCase(),'download',player);
        link.download = 'Simon-Reel.' + ext;
        link.href = reelURL;
        status.textContent = 'Your ' + duration + '-second reel is ready. Watch it before you save.';
      } catch {
        if (job.signal.aborted) return;
        player.replaceChildren();
        status.textContent = 'Video export didn’t finish in this browser. You can still save a PNG.';
      } finally {
        if (activeJob === job) {
          activeJob = null;
          enable();
        }
      }
    }
  }

  // Clear the temporary viewer when leaving, including back/forward navigation.
  window.addEventListener('pagehide', () => { if (ready) clear(); });
  window.addEventListener('pageshow', event => { if (event.persisted && ready) clear(); });
  for (const type of ['dragover','drop']) {
    window.addEventListener(type, event => event.preventDefault());
  }
  Promise.all(['mascot','sky'].map(id => document.getElementById(id).decode()))
    .then(() => { ready = true; start(); })
    .catch(() => {
      view.replaceChildren();
      info('The viewer could not start here. Open the original downloaded HTML in a recent browser or use the plain-text chat prompt.');
    });
})();
