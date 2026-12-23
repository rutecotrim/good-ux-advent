(() => {
  const W = window.WISHES, ORDER = window.ORDER;
  const $ = (s) => document.querySelector(s);
  const grid = $('#grid'), card = $('#giftCard');
  const KEY = 'good-ux-advent:v1', SKEY = 'good-ux-advent:sound';
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const svg = (inner) => `<svg viewBox="0 0 48 48" aria-hidden="true">${inner}</svg>`;

  // ---- state
  const store = {
    get(k, d) { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} }
  };
  // doors unlock strictly in order: keep only the unbroken run 1..k from earlier visits
  let opened = new Set(); { const saved = new Set(store.get(KEY, [])); for (let n = 1; saved.has(n); n++) opened.add(n); }
  const nextDoor = () => { let n = 1; while (opened.has(n)) n++; return n; };
  let soundOn = store.get(SKEY, true);
  let current = null;

  // ---- the moving parts live in scene.js; the sound engine is fetched last, when the page is quiet
  const stage3d = SCENE.gift($('#giftStage')); SCENE.lights($('#garland'));
  const idle = (fn) => window.requestIdleCallback ? requestIdleCallback(fn, { timeout: 4000 }) : setTimeout(fn, 1200);
  addEventListener('load', () => setTimeout(() => idle(() => loadTone().then(() => setTimeout(prep, 300))), 800));

  // ---- sound: Tone.js (vendored, MIT), loaded lazily. Original pentatonic phrases, no melody borrowed from anywhere.
  // Glass: bright FM "crystal" notes with a long reverb tail. Choir: a slow-swelling pad of stacked open fifths.
  const GLASS = ['C6', 'D6', 'E6', 'G6', 'A6', 'C7', 'D7', 'E7'];
  const CHOIR = ['C4', 'D4', 'E4', 'G4', 'A4'];
  let toneP, fx, fxP;
  const loadTone = () => toneP || (toneP = new Promise((res) => {
    const s = document.createElement('script'); s.src = 'vendor/Tone.js'; s.onload = () => res(window.Tone); s.onerror = () => res(null); document.head.appendChild(s);
  }));
  // Build the whole audio graph while the page is idle (the context stays suspended until the first click),
  // so opening a door never has to generate the reverb or create synths at the same moment as the 3D animation.
  const prep = () => fx ? Promise.resolve(fx) : (fxP || (fxP = (async () => {
    const T = await loadTone(); if (!T) return null;
    const rev = new T.Reverb({ decay: 3.2, preDelay: .02, wet: .5 }); await rev.generate();
    const echo = new T.FeedbackDelay({ delayTime: .26, feedback: .28, wet: .18 });
    const chorus = new T.Chorus(2.2, 3.5, .6).start();
    const out = new T.Volume(-2).toDestination();
    // the doors shutting: a heavy wooden door meeting its frame, built like the real thing and not from a musical note
    const thud = new T.Player(T.ToneAudioBuffer.fromArray(doorShut(T.getContext().sampleRate))).connect(out); thud.volume.value = 1.5;
    const glass = new T.PolySynth(T.FMSynth, {
      harmonicity: 3.01, modulationIndex: 1.8, oscillator: { type: 'sine' }, modulation: { type: 'sine' },
      envelope: { attack: .004, decay: 1.2, sustain: 0, release: 1.4 }, modulationEnvelope: { attack: .002, decay: .5, sustain: 0, release: .7 },
    }); glass.maxPolyphony = 16; glass.volume.value = -7; glass.chain(echo, rev, out);
    const choir = new T.PolySynth(T.Synth, {
      oscillator: { type: 'fatsine', count: 2, spread: 22 }, envelope: { attack: 1.1, decay: .6, sustain: .75, release: 2.2 },
    }); choir.maxPolyphony = 8; choir.volume.value = -17; choir.chain(chorus, rev, out);
    // wake every voice once, silently, so the first real note does not compile anything
    glass.triggerAttackRelease('C6', .01, T.now(), 0); choir.triggerAttackRelease('C4', .01, T.now(), 0);
    nap(); return (fx = { T, glass, choir, thud });
  })()));
  // the sound engine sleeps between sounds: left running, it keeps the processor busy even in silence
  let napT; const nap = () => { clearTimeout(napT); napT = setTimeout(() => fx && fx.T.getContext().rawContext.suspend(), 9000); };
  async function sound() {
    const s = await prep(); if (!s) return null;
    if (s.T.context.state !== 'running') s.T.start();          // resumes on the user's click; does not block the note
    nap(); return s;
  }
  async function glassNote(note, delay = 0, vel = .7) {
    if (!soundOn) return; const s = await sound(); if (!s) return;
    s.glass.triggerAttackRelease(note, '4n', s.T.now() + delay + .02, vel);
  }
  async function swell(root, big = false) {                   // open fifths + octave, rising softly
    if (!soundOn) return; const s = await sound(); if (!s) return;
    const f = s.T.Frequency(root), chord = [f.transpose(0), f.transpose(7), f.transpose(12), f.transpose(19), ...(big ? [f.transpose(24), f.transpose(28)] : [])].map((x) => x.toNote());
    s.choir.triggerAttackRelease(chord, big ? 4.5 : 2.6, s.T.now() + .03, big ? .6 : .45);
  }
  // all the little doors shutting: ONE soft, low "bup" however many were open (no run of knocks, no extra notes)
  // one door shutting, as samples: the panel booms at several unrelated low tones that die out at different speeds,
  // with a muffled bump on contact and a faint latch straight after. No bright noise and no long echo, so never a bang
  function doorShut(rate) {
    const n = Math.round(rate * .7), d = new Float32Array(n), TAU = Math.PI * 2;
    const modes = [[52, 1, .15], [74, .85, .12], [109, .55, .085], [163, .3, .055], [241, .16, .035], [347, .07, .022]];   // pitch, strength, fade
    const ph = modes.map(() => 0), soft = 1 - Math.exp(-TAU * 260 / rate), tick = 1 - Math.exp(-TAU * 1500 / rate);
    let a = 0, b = 0, c = 0, e = 0, peak = 0;
    for (let i = 0; i < n; i++) {
      const t = i / rate, up = 1 - Math.exp(-t / .004), noise = Math.random() * 2 - 1; let v = 0;
      modes.forEach(([f, g, k], m) => { ph[m] += TAU * f * (1 + .14 * Math.exp(-t / .03)) / rate; v += Math.sin(ph[m]) * g * Math.exp(-t / k); });
      a += (noise - a) * soft; b += (a - b) * soft; v += b * 5 * Math.exp(-t / .045);
      const l = t - .055; c += (noise - c) * tick; e += (c - e) * soft; if (l > 0) v += (c - e) * .16 * (1 - Math.exp(-l / .001)) * Math.exp(-l / .009);
      d[i] = Math.tanh(v * up * 2) * Math.min(1, (n - i) / (rate * .05)); peak = Math.max(peak, Math.abs(d[i]));
    }
    return d.map((x) => x / peak * .95);
  }
  async function closeSound() {
    if (!soundOn) return; const s = await sound(); if (!s) return;
    s.thud.start(s.T.now() + .01);
  }
  const chimeFor = (n) => {
    if (!soundOn) return;
    if (n === 25) { GLASS.forEach((g, i) => glassNote(g, i * .13, .75)); swell('C3', true); return; }
    const k = n % GLASS.length;
    glassNote(GLASS[k], 0, .8); glassNote(GLASS[(k + 2) % GLASS.length], .16, .55); glassNote(GLASS[(k + 4) % GLASS.length], .32, .45);
    swell(CHOIR[n % CHOIR.length]);
  };

  // ---- build the calendar
  const wide = matchMedia('(min-width:1181px)'), pop = $('#pop');
  let rowEl;
  ORDER.forEach((n) => {
    const w = W[n - 1], li = document.createElement('div');
    li.className = 'slot' + (n === 25 ? ' grand' : n % 2 ? '' : ' alt');
    li.dataset.n = n;
    const row = (n - 1) / 5 | 0, L = window.LAYOUT[row];
    li.style.setProperty('--w', L.w[(n - 1) % 5]);
    li.innerHTML = `
      <button class="cavity" type="button" tabindex="-1" aria-label="Re-read wish ${n}">
<span class="sculpt" aria-hidden="true"></span>
      </button>
      <button class="door" type="button" aria-label="Door ${n}: unwrap wish">
        <span class="face"><i class="rb v"></i><i class="rb h"></i><span class="seal"><b>${n}</b></span></span><span class="back"></span><span class="edge"></span>
      </button>`;
    if ((n - 1) % 5 === 0) { rowEl = document.createElement('div'); rowEl.className = 'row'; rowEl.style.setProperty('--ra', (5 / (1.18 * L.h)).toFixed(3)); grid.appendChild(rowEl); }
    rowEl.appendChild(li);
  });
  const slot = (n) => grid.querySelector(`.slot[data-n="${n}"]`);

  function sync() {
    grid.querySelectorAll('.slot').forEach((li) => {
      const on = opened.has(+li.dataset.n);
      const was = li.classList.contains('open');
      li.classList.toggle('open', on);
      li.classList.remove('wrapping');
      const door = li.querySelector('.door'), cav = li.querySelector('.cavity'), nd = nextDoor(), n = +li.dataset.n;
      li.classList.toggle('locked', !on && n !== nd); li.classList.toggle('next', !on && n === nd);
      if (was && !on) SCENE.slam(li, n === nd ? -16 : 0);
      if (on || n === nd) li.querySelector('.sculpt').style.setProperty('--i', `url(img/icon-${n}.webp)`);
      door.setAttribute('aria-label', on ? `Door ${n}` : (n === nd ? `Door ${n}: unwrap wish` : `Door ${n}: locked until door ${n - 1} is open`));
      door.setAttribute('aria-disabled', !on && n !== nd);
      door.tabIndex = (!on && n === nd) ? 0 : -1; door.setAttribute('aria-hidden', on);   // one closed tab stop: the door whose turn it is
      cav.tabIndex = on ? 0 : -1;
    });
    const c = opened.size; $('#reset').hidden = !c;
    if (c < 25) idle(() => SCENE.sheet(nextDoor()));           // the next object is ready before its door opens
    $('#barFill').style.width = (c / 25 * 100) + '%';
    $('#bar').setAttribute('aria-valuenow', c); $('#bar').setAttribute('aria-valuetext', `${c} of 25 doors unwrapped`);
    $('#progressTxt').textContent = c === 25 ? 'Every door unwrapped. Merry Christmas and good UX to all.'
      : `${c} of 25 doors unwrapped. Next up: door ${nextDoor()}.`;
  }
  sync();
  // hover or focus on an open door turns its object
  const spin = new Map([...grid.querySelectorAll('.slot')].map((li) => [li, SCENE.spinner(li)])); let turning = null;
  const turn = (li) => { if (li === turning) return; if (turning) spin.get(turning)(false); turning = li; if (li) spin.get(li)(true); };
  grid.addEventListener('pointerover', (e) => turn(e.target.closest('.slot'))); grid.addEventListener('pointerleave', () => turn(null));
  grid.addEventListener('focusin', (e) => e.target.matches(':focus-visible') && turn(e.target.closest('.slot'))); grid.addEventListener('focusout', () => turn(null));

  // ---- sparkles
  function sparkle(x, y, count = 16, spread = 110, big = false) {
    if (reduce) return;
    for (let i = 0; i < count; i++) {
      const s = document.createElement('i'), a = Math.random() * Math.PI * 2, d = spread * (.4 + Math.random());
      s.className = 'spark'; s.style.left = x + 'px'; s.style.top = y + 'px';
      s.style.setProperty('--dx', Math.cos(a) * d + 'px');
      s.style.setProperty('--dy', Math.sin(a) * d - 20 + 'px');
      s.style.setProperty('--s', (big ? 14 + Math.random() * 22 : 8 + Math.random() * 12) + 'px');
      s.style.setProperty('--t', 700 + Math.random() * (big ? 1200 : 500) + 'ms');
      (pop.open ? pop : document.body).appendChild(s); setTimeout(() => s.remove(), 2000);
    }
  }

  // ---- open flow: untie the ribbon -> door swings -> the wish unwraps beside the doors, or over them on small screens
  let showT;
  function unwrap(n) {
    const li = slot(n);
    clearTimeout(showT);
    if (opened.has(n)) { chimeFor(n); show(n, true); return; }
    if (n !== nextDoor()) { toast("You can't open this door yet!", 'warn', `You must open doors in order. Open door ${nextDoor()} first.`); return; }
    chimeFor(n);
    li.classList.add('wrapping');
    const r = li.getBoundingClientRect();
    const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
    setTimeout(() => { sparkle(cx, cy, n === 25 ? 34 : 14, n === 25 ? 220 : 110, n === 25); }, reduce ? 0 : 160);
    setTimeout(() => {
      const hadFocus = document.activeElement === li.querySelector('.door');
      opened.add(n); store.set(KEY, [...opened]); sync();
      // keep keyboard users in the flow: the door they pressed is now open, so move focus to the next one
      if (hadFocus) { const nx = nextDoor() <= 25 ? slot(nextDoor()).querySelector('.door') : li.querySelector('.cavity'); nx && nx.focus({ preventScroll: true }); }
    }, reduce ? 0 : 240);
    showT = setTimeout(() => show(n), reduce ? 0 : wide.matches || pop.open ? 420 : 800);   // small screens: let the door swing before the card covers it
  }

  const text = { track: $('#giftTrack'), wish: $('#giftWish'), note: $('#giftNote'), box: $('#giftText') };
  function setIdle() {
    current = null; mark();
    card.classList.add('idle'); card.classList.remove('final');
    text.track.innerHTML = '✦ Your wishlist <span>· 25 doors</span>';
    text.wish.textContent = 'Pick a door.';
    $('#giftLearn').hidden = true;
    text.note.textContent = 'Open them one at a time, in order, as many as you like. Every door hides a wish from the UX community, and the design principle behind it.';
  }

  // the panel only sticks while it fits the viewport; otherwise it scrolls with the page so every button stays reachable
  const revealEl = $('#reveal'), cardEl = $('#giftCard');
  // small screens: the card lives in a dialog over the calendar
  const place = () => { if (pop.open) pop.close(); (wide.matches ? revealEl : pop).appendChild(cardEl); };
  place(); wide.addEventListener('change', place);
  $('#cardClose').onclick = $('#back').onclick = () => pop.close();
  pop.onclick = (e) => { if (e.target === pop) pop.close(); };
  const fit = () => { revealEl.style.top = Math.min(24, innerHeight - cardEl.offsetHeight - 24) + 'px'; };
  addEventListener('resize', fit);
  // the toggles stay on screen on desktop; where they would sit on top of the card they fold into two small round buttons once you scroll
  const tg = $('.toggles'); let tgW = 0;
  const fold = () => {
    if (!tg.classList.contains('mini')) tgW = tg.offsetWidth;
    tg.classList.toggle('mini', matchMedia('(min-width:1181px)').matches && scrollY > 120 && cardEl.getBoundingClientRect().right > innerWidth - tgW - 28);
  };
  addEventListener('scroll', fold, { passive: true }); addEventListener('resize', fold); fold();
  // never leave a single word alone on a line: shrink the block a little (down to 88%) until it fits
  function noWidows(el) {
    if (!el || !el.textContent.trim().includes(' ')) return;
    el.style.fontSize = '';
    const base = parseFloat(getComputedStyle(el).fontSize);
    const lone = () => {
      const r = document.createRange(), tn = el.firstChild && el.firstChild.nodeType === 3 ? el.firstChild : null; if (!tn) return false;
      const lines = []; let word = null;
      const txt = tn.textContent, re = /\S+/g; let m;
      while ((m = re.exec(txt))) { r.setStart(tn, m.index); r.setEnd(tn, m.index + m[0].length); const y = Math.round(r.getBoundingClientRect().top); if (!lines.length || lines[lines.length - 1].y !== y) lines.push({ y, words: 0 }); lines[lines.length - 1].words++; }
      return lines.length > 1 && lines.some((l) => l.words === 1);
    };
    el.style.textWrap = '';
    if (!lone()) return;
    // tie the last two words together, then try plain wrapping, then shrink a little (never under 16px)
    const last = el.firstChild; if (last.data.trim().split(/\s+/).length > 3) last.data = last.data.replace(/\s+(\S+)\s*$/, '\u00a0$1');
    if (lone()) el.style.textWrap = 'wrap';
    for (let k = 1; k <= 6 && lone(); k++) el.style.fontSize = Math.max(16, base * (1 - k * .02)).toFixed(2) + 'px';
  }
  const fitText = () => ['#giftWish', '#giftNote', '#learnTitle', '#learnSource', '#learnBody', '#learnTry'].forEach((s) => noWidows($(s)));
  addEventListener('resize', () => { clearTimeout(fitT); fitT = setTimeout(fitText, 120); });
  let fitT;
  // mark the open door whose wish is on the card
  const mark = () => grid.querySelectorAll('.slot').forEach((li) => { const me = +li.dataset.n === current; li.classList.toggle('current', me); const c = li.querySelector('.cavity'); if (me) c.setAttribute('aria-current', 'true'); else c.removeAttribute('aria-current'); });
  function show(n, again = false) {
    const w = W[n - 1]; current = n; mark();
    card.classList.toggle('again', again);
    card.classList.remove('idle');
    card.classList.toggle('final', n === 25);
    if (!wide.matches) { if (!pop.open) pop.showModal(); pop.scrollTop = 0; }
    const [cat, tip] = window.PRACTICE[n];
    text.track.innerHTML = `✦ Door <span>${n}</span> · <span>${cat}</span>`;
    text.wish.innerHTML = w.finally ? `${w.wish}<em>${w.finally}</em>` : w.wish;
    text.note.textContent = w.note;
    const L = (window.LEARN || {})[n] || {};
    $('#learnTitle').textContent = L.rule || ''; $('#learnSource').textContent = L.source || ''; $('#learnBody').textContent = L.body || ''; $('#learnTry').textContent = tip;
    $('#giftLearn').hidden = !L.rule;
    $("#prev").disabled = n === 1; $('#next').disabled = n === 25;
    text.box.classList.remove('in'); void text.box.offsetWidth; text.box.classList.add('in');
    stage3d.play(n === 25 ? 'gold' : (n % 2 ? 'burgundy' : 'ivory'), n, n === 25);
    const r = card.getBoundingClientRect();
    fit(); fitText();
    const go2 = (el) => scrollTo({ top: el.getBoundingClientRect().top + scrollY - 24, behavior: reduce ? 'auto' : 'smooth' });
    if (wide.matches) { if (r.top < -60) go2(document.querySelector('.layout')); }
    if (n === 25) setTimeout(() => { const b = card.getBoundingClientRect();
      sparkle(b.left + b.width / 2, b.top + 150, 40, 300, true); }, 600);
  }
  setIdle();

  // doors unlock in order; prev/next browse opened wishes and open the next door when it is its turn
  const go = (d) => { const n = current + d; if (n >= 1 && n <= 25) unwrap(n); };
  grid.addEventListener('click', (e) => {
    const li = e.target.closest('.slot'); if (!li) return;
    if (e.target.closest('.door') || e.target.closest('.cavity')) unwrap(+li.dataset.n);
  });
  $('#prev').onclick = () => go(-1);
  $('#next').onclick = () => go(1);

  // ---- share
  let toastT;
  const toast = (m, kind, more) => {
    const t = $('#toast'); t.textContent = '';
    if (kind === 'warn') { const i = document.createElement('span'); i.className = 'toast-ico'; i.setAttribute('aria-hidden', 'true'); i.innerHTML = '<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z"/><path d="M12 9v4M12 17h.01"/></svg>'; t.appendChild(i); }
    if (more) { const d = document.createElement('span'); d.append(Object.assign(document.createElement('b'), { textContent: m }), ' ', Object.assign(document.createElement('small'), { textContent: more })); t.appendChild(d); } else t.appendChild(document.createTextNode(m)); t.classList.toggle('warn', kind === 'warn'); t.classList.add('show');
    clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('show'), more ? 4200 : 2200);
  };
  // the whole calendar is shared, always with its public address (so the preview image shows up)
  const box = $('#shareBox'), URL_ = 'https://rutecotrim.github.io/good-ux-advent/', LINE = 'All I want for Christmas is… Good UX. An interactive advent calendar with 25 doors and 25 little lessons.';
  $('#toEmail').href = `mailto:?subject=${encodeURIComponent('All I want for Christmas is… Good UX')}&body=${encodeURIComponent(LINE + '\n\n' + URL_)}`;
  $('#toLinkedin').href = `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(URL_)}`;
  $('#toWhatsapp').href = `https://wa.me/?text=${encodeURIComponent(LINE + ' ' + URL_)}`;
  let post = null;                                            // fetched when the popup opens, so the phone's share sheet can open straight from the tap
  $('#share').onclick = () => {
    $('#shareMsg').textContent = ''; box.showModal();
    post ||= fetch('share-post.jpg').then((r) => r.blob()).then((b) => (post = new File([b], 'good-ux-advent-calendar.jpg', { type: 'image/jpeg' }))).catch(() => (post = null));
  };
  $('#shareClose').onclick = () => box.close();
  box.onclick = (e) => { if (e.target === box) box.close(); };
  // Instagram has no web link for posting: on phones hand the picture to the share sheet, elsewhere save it and copy the link
  $('#toInstagram').onclick = async () => {
    const msg = $('#shareMsg'), touch = matchMedia('(pointer:coarse)').matches;
    if (touch && post instanceof File && navigator.canShare && navigator.canShare({ files: [post] })) {
      try { await navigator.share({ files: [post] }); return; } catch (e) { if (e.name === 'AbortError') return; }
    }
    const l = document.createElement('a'); l.href = 'share-post.jpg'; l.download = 'good-ux-advent-calendar.jpg'; l.click();
    let copied = true; try { await navigator.clipboard.writeText(URL_); } catch { copied = false; }
    msg.textContent = 'Picture saved' + (copied ? ' and link copied' : '') + '. Add it to a post or story on Instagram.';
  };

  // ---- extras
  $('#reset').onclick = () => { setTimeout(closeSound, reduce ? 0 : 480); opened.clear(); store.set(KEY, []); sync(); setIdle(); stage3d.idle(); toast('All the little doors are closed.'); };
  const sb = $('#sound');
  // ---- theme: default or high contrast (also follows the OS "more contrast" setting on first visit)
  const THEME_KEY = 'goodux-theme';
  const savedTheme = store.get(THEME_KEY, null);
  let theme = savedTheme || (matchMedia('(prefers-contrast: more)').matches ? 'hc' : 'default');
  const tb = $('#theme');
  const paintTheme = () => {
    document.documentElement.dataset.theme = theme;
    tb.setAttribute('aria-pressed', theme === 'hc'); tb.querySelector('.sound-st').textContent = theme === 'hc' ? 'On' : 'Off'; tb.title = 'High contrast: ' + (theme === 'hc' ? 'on' : 'off');
  };
  tb.onclick = () => { theme = theme === 'hc' ? 'default' : 'hc'; store.set(THEME_KEY, theme); paintTheme(); toast(theme === 'hc' ? 'High contrast theme on.' : 'Default theme on.'); };
  const paintSound = () => { sb.setAttribute('aria-pressed', soundOn); sb.querySelector('.sound-st').textContent = soundOn ? 'On' : 'Off'; sb.title = 'Sound: ' + (soundOn ? 'on' : 'off'); };
  paintSound(); paintTheme();
  sb.onclick = () => { soundOn = !soundOn; store.set(SKEY, soundOn); paintSound(); if (soundOn) { glassNote('G6'); swell('C3'); } };

  // ---- gold dust in the background: painted once, so a page at rest costs nothing
  const cv = $('#dust'), cx = cv.getContext('2d'), specks = Array.from({ length: 46 }, () => [Math.random(), Math.random(), .6 + Math.random() * 1.8, .25 + Math.random() * .45]);
  const paintDust = () => {
    const w = cv.width = innerWidth, h = cv.height = innerHeight; cx.fillStyle = '#f1dba4';
    // fewer on small screens, and none behind the middle column where they would look like stray marks in the text
    specks.slice(0, w < 700 ? 14 : 46).forEach(([x, y, r, o]) => {
      if (w < 700) x = x < .5 ? x * .1 : 1 - (1 - x) * .1; else if (Math.abs(x - .5) < .3) x = x < .5 ? x * .4 : 1 - (1 - x) * .4;
      cx.globalAlpha = o; cx.beginPath(); cx.arc(x * w, y * h, r, 0, 6.3); cx.fill(); });
  };
  paintDust(); addEventListener('resize', paintDust);
})();
