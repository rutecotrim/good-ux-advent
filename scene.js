// Everything that moves: the doors, the gold objects behind them and the gift on the card.
// All of it was modelled and lit in 3D beforehand (see /tools) and is shown as pictures, so there is no 3D engine to
// download or start up; the browser only slides, turns and fades them, which it does smoothly on any computer.
window.SCENE = (() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const ease = (t) => 1 - Math.pow(1 - Math.min(Math.max(t, 0), 1), 3), rnd = (a, b) => a + Math.random() * (b - a);
  const FR = 48, sheets = {};
  // 48 views around one object; fetched for the next door ahead of time, for the others when they are needed
  const sheet = (n) => sheets[n] ||= new Promise((res) => { const i = new Image(); i.src = `img/spin-${n}.webp`; i.decode().then(() => res(i.src), () => { delete sheets[n]; res(null); }); });
  const view = (el, turn) => { const f = ((Math.round(turn * FR) % FR) + FR) % FR; el.style.backgroundPosition = `${(f % 8) / 7 * 100}% ${(f / 8 | 0) / 5 * 100}%`; };
  const useSheet = (el, src) => { el.style.backgroundImage = `url(${src})`; el.style.backgroundSize = '800% 600%'; };

  // ---- hovering an open door turns its object; it eases to a stop when the pointer leaves
  function spinner(li) {
    const el = li.querySelector('.sculpt'), n = +li.dataset.n; let v = 0, a = 0, on = false, raf = 0, last = 0, ready = false;
    const tick = (t) => {
      const dt = Math.min(.05, (t - last) / 1000); last = t; v += ((on ? .42 : 0) - v) * (1 - Math.exp(-5 * dt)); a += v * dt; view(el, a);
      raf = on || v > .01 ? requestAnimationFrame(tick) : 0;
    };
    return (want) => {
      on = want && !reduce && li.classList.contains('open'); if (!on || raf) return;
      sheet(n).then((src) => { if (!src || raf || !on) return; if (!ready) { ready = true; useSheet(el, src); view(el, a); } last = performance.now(); raf = requestAnimationFrame(tick); });
    };
  }

  // ---- a closing door swings shut, touches the frame, rebounds a little and lifts some dust
  function slam(li, to) {
    if (reduce) return;
    const r = (d) => `rotateY(${d}deg)`;
    li.querySelector('.door').animate([
      { transform: r(-91), easing: 'cubic-bezier(.5,0,.9,.6)' }, { transform: r(0), offset: .6, easing: 'ease-out' }, { transform: r(-5), offset: .73, easing: 'ease-in' },
      { transform: r(0), offset: .85, easing: 'ease-out' }, { transform: r(-1.2), offset: .92, easing: 'ease-in' }, { transform: r(to) }], { duration: 850 });
    const w = li.offsetWidth, h = li.offsetHeight;
    for (let i = 0; i < 5; i++) {
      const p = document.createElement('i'), s = rnd(26, 46); p.className = 'puff'; p.style.cssText = `width:${s}px;height:${s}px;left:${w - s / 2}px;top:${h * rnd(.06, .94) - s / 2}px`; li.appendChild(p);
      p.animate([{ transform: 'translateZ(20px) scale(.2)', opacity: 0 }, { opacity: rnd(.4, .65), offset: .12 }, { transform: `translate3d(${rnd(8, 30)}px,${rnd(-22, 4)}px,20px) scale(1.3)`, opacity: 0 }], { duration: rnd(520, 850), delay: 500, fill: 'both', easing: 'ease-out' }).onfinish = () => p.remove();
    }
  }

  // ---- the gift on the card: the lid flies off, the object rises, ornaments burst out and drift down
  function gift(stage) {
    stage.innerHTML = '<div class="g"><img class="g-box" alt="" width="240" height="250"><i class="g-beam"></i><div class="g-back"></div><i class="g-halo"></i><i class="g-mouth"></i><div class="g-icon"></div><img class="g-front" alt="" width="240" height="250"><img class="g-lid" alt="" width="240" height="250"><div class="g-fx"></div></div>';
    const q = (s) => stage.querySelector(s), box = q('.g-box'), front = q('.g-front'), lid = q('.g-lid'), icon = q('.g-icon'), fx = q('.g-fx'), U = 62; let live = [], run = 0;
    const paint = (tone) => { box.src = `img/gift-${tone}-open.webp`; front.src = `img/gift-${tone}-front.webp`; lid.src = `img/gift-${tone}-lid.webp`; };
    const stop = () => { run++; live.forEach((a) => a.cancel()); live = []; fx.textContent = q('.g-back').textContent = ''; };
    const go = (el, frames, opt) => { const a = el.animate(frames, { fill: 'both', ...opt }); live.push(a); return a; };
    // a thrown object as keyframes: up fast, then a slow drift down
    const thrown = (vx, vy, turn, life, size) => {
      let x = rnd(-.3, .3), y = 0, r = rnd(-20, 20); const f = [], dt = 1 / 60, n = life * 60;
      for (let i = 0; i <= n; i++) { if (i % 5 === 0) { const u = i / 60, k = Math.min(u / .15, 1) * (1 - ease((u - life + 1) / 1)); f.push({ transform: `translate(${(x * U).toFixed(1)}px,${(-y * U).toFixed(1)}px) rotate(${r.toFixed(1)}deg) scale(${Math.max(.001, k * size).toFixed(3)})` }); } vy += (vy > 0 ? -9.2 : vy < -.55 ? .25 : -.35) * dt; vx *= 1 - dt * .35; x += vx * dt; y += vy * dt; r += turn * dt; }
      return f;
    };
    function play(tone, n, isFinal) {
      stop(); paint(tone); const me = run; stage.classList.add('open');
      icon.style.backgroundImage = `url(img/icon-${n}.webp)`; icon.style.backgroundSize = '100% 100%'; icon.style.backgroundPosition = '0 0';
      if (reduce) return;
      const shake = Array.from({ length: 9 }, (_, i) => ({ transform: `translateX(${i % 8 ? (i % 2 ? 1 : -1) * i * .35 : 0}px)` }));
      go(box, shake, { duration: 450 }); go(front, shake, { duration: 450 });
      go(lid, [{ transform: 'none', opacity: 1 }, { transform: 'translate(2px,-7px) rotate(-3deg)', offset: .22, easing: 'cubic-bezier(.15,.7,.4,1)' }, { transform: 'translate(98px,-84px) rotate(48deg) scale(.86)', opacity: 1, offset: .66 }, { transform: 'translate(118px,-70px) rotate(74deg) scale(.2)', opacity: 0 }], { duration: 1500 });
      go(q('.g-mouth'), [{ opacity: 0 }, { opacity: 1, offset: .5 }, { opacity: .85 }], { duration: 900, delay: 300 });
      go(q('.g-beam'), [{ opacity: 0 }, { opacity: .8, offset: .4 }, { opacity: .25 }], { duration: 2200, delay: 350 });
      go(q('.g-halo'), [{ opacity: 0 }, { opacity: 1 }], { duration: 1200, delay: 800 });
      go(icon, [{ transform: 'translateY(112px) scale(.3)', opacity: 0 }, { opacity: 1, offset: .08 }, { transform: 'none', opacity: 1 }], { duration: 1300, delay: 620, easing: 'cubic-bezier(.16,.84,.3,1)' });
      // one full turn while it rises, slowing to a stop facing you
      sheet(n).then((src) => {
        if (!src || me !== run) return; const T = 2300, t0 = performance.now(); useSheet(icon, src); view(icon, 0);
        (function turn(t) { if (me !== run) return; const u = Math.min(1, Math.max(0, (t - t0 - 500) / T)); view(icon, -Math.pow(1 - u, 2)); if (u < 1) requestAnimationFrame(turn); })(t0);
      });
      const items = [[0, -1.5, 6.6], [1, -.9, 7.2], [2, 1, 6.2], [3, 1.6, 7], [4, -1.2, 6.4], [5, .85, 6], [6, -.75, 7.4], [2, 1.3, 6.8], [7, -1.7, 5.8]];
      items.forEach(([k, vx, vy], i) => {
        const o = document.createElement('i'), life = rnd(4.6, 5.6); o.className = 'g-orn'; o.style.backgroundPosition = `${k / 7 * 100}% 0`; (i % 3 === 1 ? q('.g-back') : fx).appendChild(o);
        go(o, thrown(vx + rnd(-.2, .2), vy * rnd(.92, 1.08), rnd(-70, 70), life, 1), { duration: life * 1000, delay: 560 + i * 75 }).onfinish = () => o.remove();
      });
      for (let i = 0; i < 12; i++) {
        const p = document.createElement('i'); p.className = 'g-spark'; fx.appendChild(p); const x = rnd(-46, 46);
        go(p, [{ transform: `translate(${x * .6}px,0) scale(.4)`, opacity: 0 }, { opacity: 1, offset: .2 }, { transform: `translate(${x * 1.7}px,${rnd(-150, -80)}px) scale(1)`, opacity: 0 }], { duration: rnd(1000, 1800), delay: 600 + i * 130, easing: 'ease-out' }).onfinish = () => p.remove();
      }
      if (isFinal) for (let i = 0; i < 54; i++) {
        const c = document.createElement('i'); c.className = 'g-conf'; c.style.background = ['#d9b878', '#f1dba4', '#f8f1e4', '#a03a5c', '#a98443'][i % 5]; fx.appendChild(c); const x = rnd(-170, 170), up = rnd(-190, -60), ax = `${rnd(-1, 1).toFixed(2)},${rnd(-1, 1).toFixed(2)},.4`;
        go(c, [{ transform: `translate(0,-40px) rotate3d(${ax},0deg)`, opacity: 1, easing: 'cubic-bezier(.1,.7,.5,1)' }, { transform: `translate(${x * .8}px,${up}px) rotate3d(${ax},500deg)`, opacity: 1, offset: .3, easing: 'cubic-bezier(.4,0,.8,.7)' }, { transform: `translate(${x}px,${rnd(90, 190)}px) rotate3d(${ax},1500deg)`, opacity: 0 }], { duration: rnd(2600, 4200), delay: 1300 + Math.random() * 400 }).onfinish = () => c.remove();
      }
    }
    paint('burgundy');
    return { play, idle() { stop(); stage.classList.remove('open'); paint('burgundy'); } };
  }
  return { gift, spinner, slam, sheet, reduce };
})();
