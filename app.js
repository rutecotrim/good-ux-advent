(() => {
  const W = window.WISHES, ORDER = window.ORDER;
  const $ = (s) => document.querySelector(s);
  const grid = $('#grid'), dlg = $('#gift'), card = $('#giftCard');
  const KEY = 'good-ux-advent:v1', SKEY = 'good-ux-advent:sound';
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const svg = (inner) => `<svg viewBox="0 0 48 48" aria-hidden="true">${inner}</svg>`;

  // ---- state
  const store = {
    get(k, d) { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} }
  };
  let opened = new Set(store.get(KEY, []));
  let soundOn = store.get(SKEY, true);
  let current = null;

  // ---- 3D gift stage (Three.js), loaded in idle time; CSS medal is the fallback
  let stage3d = null;
  const stageCanvas = $('#giftCanvas');
  const load3d = () => import('./gift3d.js')
    .then((m) => { stage3d = m.createGiftStage(stageCanvas, { reduce }); })
    .catch(() => { stage3d = null; });
  const loadHero = () => import('./hero3d.js').then((m) => m.startHero($('#hero3d'), { reduce })).catch(() => {});
  const idle = (fn) => window.requestIdleCallback ? requestIdleCallback(fn, { timeout: 1500 }) : setTimeout(fn, 600);
  idle(load3d); idle(loadHero);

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
  const chimeFor = (n) => n === 24
    ? SCALE.forEach((f, i) => bell(f, i * .11, .11))
    : (bell(SCALE[n % SCALE.length]), bell(SCALE[(n + 2) % SCALE.length] / 2, .14, .07));

  // ---- build the calendar
  ORDER.forEach((n) => {
    const w = W[n - 1], li = document.createElement('li');
    li.className = 'slot' + (n === 24 ? ' grand' : '');
    li.dataset.n = n;
    li.innerHTML = `
      <button class="cavity" type="button" tabindex="-1" aria-label="Re-read wish ${n}">
        ${svg(w.icon)}<span class="cav-n">nº ${n}</span>
      </button>
      <button class="door" type="button" aria-label="Door ${n}: unwrap wish">
        <span class="rb v"></span><span class="rb h"></span>
        <svg class="bow" viewBox="0 0 60 36" aria-hidden="true"><path d="M30 24C20 34 4 34 3 22 2 10 18 6 30 20 42 6 58 10 57 22 56 34 40 34 30 24Z" opacity=".95"/><circle cx="30" cy="22" r="5" fill="currentColor"/></svg>
        <span class="seal"><b>${n}</b></span>
      </button>`;
    grid.appendChild(li);
  });
  const slot = (n) => grid.querySelector(`.slot[data-n="${n}"]`);

  function sync() {
    grid.querySelectorAll('.slot').forEach((li) => {
      const on = opened.has(+li.dataset.n);
      li.classList.toggle('open', on);
      li.classList.remove('wrapping');
      const door = li.querySelector('.door'), cav = li.querySelector('.cavity');
      door.tabIndex = on ? -1 : 0; door.setAttribute('aria-hidden', on);
      cav.tabIndex = on ? 0 : -1;
    });
    const c = opened.size;
    $('#barFill').style.width = (c / 24 * 100) + '%';
    $('#bar').setAttribute('aria-valuenow', c);
    $('#progressTxt').textContent = c === 24 ? 'All 24 wishes unwrapped. Now go and ship them.'
      : `${c} of 24 wishes unwrapped`;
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

  // ---- open flow: untie the ribbon -> door swings -> card unfolds
  function unwrap(n) {
    const li = slot(n);
    if (opened.has(n)) { show(n); return; }
    chimeFor(n);
    li.classList.add('wrapping');
    const r = li.getBoundingClientRect();
    const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
    setTimeout(() => { sparkle(cx, cy, n === 24 ? 34 : 14, n === 24 ? 220 : 110, n === 24); }, reduce ? 0 : 260);
    setTimeout(() => {
      opened.add(n); store.set(KEY, [...opened]); sync();
    }, reduce ? 0 : 380);
    setTimeout(() => show(n), reduce ? 0 : 1050);
  }

  function show(n) {
    const w = W[n - 1]; current = n;
    card.classList.toggle('final', n === 24);
    $('#giftTrack').innerHTML = `♪ Track <span>${String(n).padStart(2, '0')}</span> / 24`;
    $('#giftIcon').innerHTML = svg(w.icon);
    $('#giftWish').innerHTML = n === 24 ? `${w.wish}<em>${w.finally}</em>` : w.wish;
    $('#giftNote').textContent = w.note;
    $('#prev').disabled = n === 1; $('#next').disabled = n === 24;
    // restart the entrance animation
    card.style.animation = 'none'; void card.offsetWidth; card.style.animation = '';
    card.classList.remove('has3d'); void card.offsetWidth;
    if (stage3d) {
      card.classList.add('has3d');
      stage3d.play(n === 24 ? 'gold' : (slot(n).matches(':nth-child(odd)') ? 'burgundy' : 'ivory'));
    }
    if (!dlg.open) dlg.showModal();
    if (n === 24) {
      setTimeout(() => { const r = card.getBoundingClientRect();
        sparkle(r.left + r.width / 2, r.top + 90, 40, 300, true); }, 350);
    }
  }
  const go = (d) => {
    const n = current + d; if (n < 1 || n > 24) return;
    if (opened.has(n)) { chimeFor(n); show(n); }
    else { dlg.close(); setTimeout(() => unwrap(n), 120); }
  };

  grid.addEventListener('click', (e) => {
    const li = e.target.closest('.slot'); if (!li) return;
    if (e.target.closest('.door') || e.target.closest('.cavity')) unwrap(+li.dataset.n);
  });
  $('#close').onclick = () => dlg.close();
  dlg.addEventListener('click', (e) => { if (!card.contains(e.target)) dlg.close(); });
  dlg.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight') go(1); if (e.key === 'ArrowLeft') go(-1);
  });
  dlg.addEventListener('close', () => {
    stage3d && stage3d.stop();
    const li = current && slot(current);
    if (li) (li.classList.contains('open') ? li.querySelector('.cavity') : li.querySelector('.door')).focus({ preventScroll: true });
  });
  $('#prev').onclick = () => go(-1);
  $('#next').onclick = () => go(1);

  // ---- share
  const toast = (m) => { const t = $('#toast'); t.textContent = m; t.classList.add('show'); setTimeout(() => t.classList.remove('show'), 2200); };
  $('#share').onclick = async () => {
    const w = W[current - 1];
    const text = current === 24
      ? 'All I want for Christmas is… GOOD UX. Finally.'
      : `All I want for Christmas is… ${w.wish[0].toLowerCase() + w.wish.slice(1)}`;
    const url = location.href.split('#')[0];
    try {
      if (navigator.share) await navigator.share({ title: 'Good UX advent calendar', text, url });
      else { await navigator.clipboard.writeText(`${text} ${url}`); toast('Wish copied. Spread the joy.'); }
    } catch {}
  };

  // ---- extras
  $('#reset').onclick = () => { opened.clear(); store.set(KEY, []); sync(); toast('All doors rewrapped.'); };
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
