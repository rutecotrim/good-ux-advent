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

  // ---- 3D gift stage (Three.js), loaded in idle time; CSS medal is the fallback
  let stage3d = null;
  const stageCanvas = $('#giftCanvas');
  const load3d = () => import('./gift3d.js')
    .then((m) => { stage3d = m.createGiftStage(stageCanvas, { reduce }); card.classList.add('has3d'); stage3d.idle(); if (current) show(current, true); })
    .catch(() => { stage3d = null; });
  const loadCabinet = () => import('./cabinet3d.js').then((m) => m.startCabinet({ cabinet: $('.cabinet'), grid, icons: W.map((x) => x.icon), reduce })).catch(() => {});
  const loadHero = () => import('./hero3d.js').then((m) => m.startHero($('#hero3d'), { reduce })).catch(() => {});
  const idle = (fn) => window.requestIdleCallback ? requestIdleCallback(fn, { timeout: 1500 }) : setTimeout(fn, 600);
  idle(load3d); idle(loadHero); idle(loadCabinet);

  // ---- tiny bell synth: original pentatonic chimes, no melody borrowed from anywhere
  let ac;
  const SCALE = [523.25, 587.33, 659.25, 783.99, 880, 1046.5, 1174.66, 1318.51];
  function bell(freq, t0 = 0, vol = .12) {
    if (!soundOn) return;
    try {
      ac = ac || new (window.AudioContext || window.webkitAudioContext)();
      if (ac.state === 'suspended') ac.resume();
      const t = ac.currentTime + t0;
      [[1, 1], [2.76, .35], [5.4, .12]].forEach(([m, g]) => {
        const o = ac.createOscillator(), a = ac.createGain();
        o.type = 'sine'; o.frequency.value = freq * m;
        a.gain.setValueAtTime(0, t);
        a.gain.linearRampToValueAtTime(vol * g, t + .01);
        a.gain.exponentialRampToValueAtTime(.0001, t + 1.8 / m ** .4);
        o.connect(a).connect(ac.destination); o.start(t); o.stop(t + 2);
      });
    } catch {}
  }
  const chimeFor = (n) => n === 25
    ? SCALE.forEach((f, i) => bell(f, i * .11, .11))
    : (bell(SCALE[n % SCALE.length]), bell(SCALE[(n + 2) % SCALE.length] / 2, .14, .07));

  // ---- build the calendar
  let rowEl;
  ORDER.forEach((n) => {
    const w = W[n - 1], li = document.createElement('div');
    li.className = 'slot' + (n === 25 ? ' grand' : '');
    li.dataset.n = n;
    const row = (n - 1) / 5 | 0, L = window.LAYOUT[row];
    li.style.setProperty('--w', L.w[(n - 1) % 5]);
    li.innerHTML = `
      <button class="cavity" type="button" tabindex="-1" aria-label="Re-read wish ${n}">
        ${svg(w.icon)}<span class="cav-n">nº ${n}</span>
      </button>
      <button class="door" type="button" aria-label="Door ${n}: unwrap wish">
        <span class="rb v"></span><span class="rb h"></span>
        <svg class="bow" viewBox="0 0 60 36" aria-hidden="true"><path d="M30 24C20 34 4 34 3 22 2 10 18 6 30 20 42 6 58 10 57 22 56 34 40 34 30 24Z" opacity=".95"/><circle cx="30" cy="22" r="5" fill="currentColor"/></svg>
        <span class="seal"><b>${n}</b></span>
      </button>`;
    if ((n - 1) % 5 === 0) { rowEl = document.createElement('div'); rowEl.className = 'row'; rowEl.style.setProperty('--ra', (5 / (1.18 * L.h)).toFixed(3)); grid.appendChild(rowEl); }
    rowEl.appendChild(li);
  });
  const slot = (n) => grid.querySelector(`.slot[data-n="${n}"]`);

  function sync() {
    grid.querySelectorAll('.slot').forEach((li) => {
      const on = opened.has(+li.dataset.n);
      li.classList.toggle('open', on);
      li.classList.remove('wrapping');
      const door = li.querySelector('.door'), cav = li.querySelector('.cavity'), nd = nextDoor(), n = +li.dataset.n;
      li.classList.toggle('locked', !on && n !== nd); li.classList.toggle('next', !on && n === nd);
      door.setAttribute('aria-label', on ? `Door ${n}` : (n === nd ? `Door ${n}: unwrap wish` : `Door ${n}: locked until door ${n - 1} is open`));
      door.setAttribute('aria-disabled', !on && n !== nd);
      door.tabIndex = on ? -1 : 0; door.setAttribute('aria-hidden', on);
      cav.tabIndex = on ? 0 : -1;
    });
    const c = opened.size;
    window.dispatchEvent(new Event('doors:sync'));
    $('#barFill').style.width = (c / 25 * 100) + '%';
    $('#bar').setAttribute('aria-valuenow', c);
    $('#progressTxt').textContent = c === 25 ? 'Every door unwrapped. Now go and build it for everyone.'
      : `${c} of 25 doors unwrapped`;
  }
  sync();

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
      document.body.appendChild(s); setTimeout(() => s.remove(), 2000);
    }
  }

  // ---- open flow: untie the ribbon -> door swings -> the wish unwraps in the page (no overlay)
  let showT;
  function unwrap(n) {
    const li = slot(n);
    clearTimeout(showT);
    if (opened.has(n)) { chimeFor(n); show(n); return; }
    if (n !== nextDoor()) { toast(`Not yet. Open door ${nextDoor()} first.`, 'warn'); return; }
    chimeFor(n);
    li.classList.add('wrapping');
    const r = li.getBoundingClientRect();
    const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
    setTimeout(() => { sparkle(cx, cy, n === 25 ? 34 : 14, n === 25 ? 220 : 110, n === 25); }, reduce ? 0 : 260);
    setTimeout(() => { opened.add(n); store.set(KEY, [...opened]); sync(); }, reduce ? 0 : 380);
    showT = setTimeout(() => show(n), reduce ? 0 : 650);
  }

  const text = { track: $('#giftTrack'), wish: $('#giftWish'), note: $('#giftNote'), box: $('#giftText') };
  function setIdle() {
    current = null;
    card.classList.add('idle'); card.classList.remove('final');
    text.track.innerHTML = '♪ Your wishlist <span>· 25 tracks</span>';
    text.wish.textContent = 'Pick a door.';
    $('#giftLearn').hidden = true;
    text.note.textContent = 'Open them one at a time, in order, as many as you like. Every door hides a wish from the UX community, and the design principle behind it.';
    $('#giftIcon').innerHTML = '';
    $('#share').hidden = true;
  }

  // the panel only sticks while it fits the viewport; otherwise it scrolls with the page so every button stays reachable
  const revealEl = $('#reveal'), cardEl = $('#giftCard');
  const fit = () => revealEl.classList.toggle('tall', cardEl.offsetHeight > innerHeight - 40);
  addEventListener('resize', fit);
  function show(n) {
    const w = W[n - 1]; current = n;
    card.classList.remove('idle');
    card.classList.toggle('final', n === 25);
    text.track.innerHTML = `♪ Track <span>${String(n).padStart(2, '0')}</span> / 25`;
    $('#giftIcon').innerHTML = svg(w.icon);
    text.wish.innerHTML = w.finally ? `${w.wish}<em>${w.finally}</em>` : w.wish;
    text.note.textContent = w.note;
    const L = (window.LEARN || {})[n] || {};
    $('#learnTitle').textContent = L.rule || ''; $('#learnSource').textContent = L.source || ''; $('#learnBody').textContent = L.body || '';
    $('#giftLearn').hidden = !L.rule;
    $('#share').hidden = false;
    $("#prev").disabled = n === 1; $('#next').disabled = n === 25;
    text.box.classList.remove('in'); void text.box.offsetWidth; text.box.classList.add('in');
    if (stage3d) stage3d.play(n === 25 ? 'gold' : (slot(n).matches(':nth-child(odd)') ? 'burgundy' : 'ivory'), w.icon, n === 25);
    // when the panel sits above the doors (small screens) bring it into view
    const r = card.getBoundingClientRect();
    fit();
    if (r.top < 0 || r.bottom > innerHeight) card.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: revealEl.classList.contains('tall') ? 'start' : 'center' });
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
  $('#back').onclick = () => $('.cabinet').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });

  // ---- share
  let toastT;
  const toast = (m, kind) => {
    const t = $('#toast'); t.textContent = '';
    if (kind === 'warn') { const i = document.createElement('span'); i.className = 'toast-ico'; i.setAttribute('aria-hidden', 'true'); i.innerHTML = '<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z"/><path d="M12 9v4M12 17h.01"/></svg>'; t.appendChild(i); }
    t.appendChild(document.createTextNode(m)); t.classList.toggle('warn', kind === 'warn'); t.classList.add('show');
    clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('show'), kind === 'warn' ? 2600 : 2200);
  };
  $('#share').onclick = async () => {
    const w = W[current - 1];
    const text = current === 24 ? 'All I want for Christmas is… GOOD UX. Finally.'
      : current === 25 ? 'A platform built for everyone. Universal Design. (Behind the 25th door of the Good UX advent calendar.)'
      : `All I want for Christmas is… ${w.wish[0].toLowerCase() + w.wish.slice(1)}`;
    const url = location.href.split('#')[0];
    try {
      if (navigator.share) await navigator.share({ title: 'Good UX advent calendar', text, url });
      else { await navigator.clipboard.writeText(`${text} ${url}`); toast('Wish copied. Spread the joy.'); }
    } catch {}
  };

  // ---- extras
  $('#reset').onclick = () => { opened.clear(); store.set(KEY, []); sync(); setIdle(); stage3d && stage3d.idle(); toast('All doors rewrapped.'); };
  const sb = $('#sound');
  const paintSound = () => { sb.setAttribute('aria-pressed', soundOn); sb.querySelector('.sound-txt').textContent = soundOn ? 'Sound on' : 'Sound off'; };
  paintSound();
  sb.onclick = () => { soundOn = !soundOn; store.set(SKEY, soundOn); paintSound(); if (soundOn) bell(SCALE[4]); };

  // ---- drifting gold dust
  const cv = $('#dust'), cx = cv.getContext('2d');
  if (!reduce) {
    let w, h, ps = [];
    const fit = () => { w = cv.width = innerWidth; h = cv.height = innerHeight; };
    fit(); addEventListener('resize', fit);
    for (let i = 0; i < 46; i++) ps.push({ x: Math.random(), y: Math.random(), r: .6 + Math.random() * 1.8, v: .08 + Math.random() * .22, p: Math.random() * 6 });
    (function tick(t) {
      cx.clearRect(0, 0, w, h);
      ps.forEach((p) => {
        p.y += p.v / 400; if (p.y > 1.02) { p.y = -.02; p.x = Math.random(); }
        const x = (p.x + Math.sin(t / 2600 + p.p) * .012) * w, y = p.y * h;
        cx.globalAlpha = .25 + .45 * Math.abs(Math.sin(t / 1200 + p.p));
        cx.fillStyle = '#f1dba4'; cx.beginPath(); cx.arc(x, y, p.r, 0, 6.3); cx.fill();
      });
      requestAnimationFrame(tick);
    })(0);
  }
})();
