// Places baubles along the garland swag and fairy lights along the cabinet wire.
(() => {
  const NS = 'http://www.w3.org/2000/svg';
  const el = (n, a = {}, p) => { const e = document.createElementNS(NS, n); for (const k in a) e.setAttribute(k, a[k]); p && p.appendChild(e); return e; };

  // --- garland ornaments: baubles, stars, little angels and snowflakes. All hang perfectly still.
  const svg = document.getElementById('garland'), swag = document.getElementById('swag'), bg = document.getElementById('swagBaubles');
  function buildGarland() {
    const W = document.documentElement.clientWidth, H = 190, n = Math.max(2, Math.round(W / 440)), sw = W / n;
    svg.setAttribute('viewBox', `0 0 ${W} ${H}`); svg.setAttribute('width', W); svg.setAttribute('height', H);
    let d = 'M0 10'; for (let k = 0; k < n; k++) d += ` Q${k * sw + sw / 2} 110 ${(k + 1) * sw} 10`;
    ['swag', 'swag2', 'swag3'].forEach((id) => document.getElementById(id).setAttribute('d', d));
    bg.textContent = '';
    // anchors where the 3D baubles hang from (hero3d.js reads these); ornaments keep clear of them
    const half = Math.min(480, W * .36), per = W >= 1000 ? 3 : W >= 700 ? 2 : 1, ax = [];
    for (let k = 0; k < per; k++) {
      const off = W < 700 ? W * .08 : half + 80 + k * 78;
      ax.push(W / 2 - off, W / 2 + off);
    }
    const anchors = ax.filter((x) => x > 24 && x < W - 24).map((x) => {
      let best = { x, y: 10 }, bd = 1e9;
      for (let l = 0; l <= swag.getTotalLength(); l += 3) { const p = swag.getPointAtLength(l); if (Math.abs(p.x - x) < bd) { bd = Math.abs(p.x - x); best = p; } }
      return { x: best.x, y: best.y };
    });
    window.GARLAND_ANCHORS = anchors;
    const L = swag.getTotalLength(), fills = ['bGold', 'bWine', 'bIvory', 'bGold', 'bWine'];
    const KINDS = ['ball', 'ball', 'star', 'ball', 'angel', 'ball', 'flake', 'ball', 'star', 'ball', 'angel'];
    let i = 0;
    for (let d = 60; d < L - 30; d += 118 + (i % 3) * 14, i++) {
      const p = swag.getPointAtLength(d);
      if (anchors.some((q) => Math.abs(q.x - p.x) < 34)) continue;
      const kind = KINDS[i % KINDS.length];
      const len = (kind === 'angel' ? 16 : 10) + (i * 7) % 18, r = 9 + (i * 5) % 6;
      const g = el('g', { class: 'ornament ' + kind, transform: `translate(${p.x} ${p.y})` }, bg);
      el('path', { d: `M0 0V${len}`, stroke: '#a98443', 'stroke-width': 1 }, g);
      const o = el('g', { transform: `translate(0 ${len})` }, g);
      if (kind === 'ball') {
        el('rect', { x: -3, y: -1, width: 6, height: 5, rx: 1.5, fill: '#d9b878' }, o);
        el('circle', { cx: 0, cy: 4 + r, r, fill: `url(#${fills[i % fills.length]})`, stroke: 'rgba(0,0,0,.25)', 'stroke-width': .6 }, o);
        el('ellipse', { cx: -r * .35, cy: 4 + r - r * .4, rx: r * .22, ry: r * .13, fill: '#fff', opacity: .7, transform: `rotate(-30 ${-r * .35} ${4 + r - r * .4})` }, o);
      } else if (kind === 'star') {
        const pts = []; for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + k * Math.PI / 5, rr = k % 2 ? 5 : 12; pts.push((Math.cos(a) * rr).toFixed(2) + ',' + (Math.sin(a) * rr + 13).toFixed(2)); }
        el('polygon', { points: pts.join(' '), fill: 'url(#bGold)', stroke: '#8d6a2c', 'stroke-width': .7, 'stroke-linejoin': 'round' }, o);
      } else if (kind === 'angel') {
        el('ellipse', { cx: 0, cy: 3, rx: 5.5, ry: 1.7, fill: 'none', stroke: '#f1dba4', 'stroke-width': 1.1 }, o);
        el('path', { d: 'M-2 15C-11 9-20 12-18 24-13 20-8 20-3 22Z M2 15C11 9 20 12 18 24 13 20 8 20 3 22Z', fill: 'url(#bGold)', opacity: .95 }, o);
        el('path', { d: 'M0 13C-6 15-8 23-11 36H11C8 23 6 15 0 13Z', fill: 'url(#bIvory)', stroke: 'rgba(0,0,0,.2)', 'stroke-width': .6 }, o);
        el('circle', { cx: 0, cy: 9.500, r: 4.200, fill: 'url(#bIvory)', stroke: 'rgba(0,0,0,.2)', 'stroke-width': .6 }, o);
        el('path', { d: 'M-11 36H11', stroke: '#d9b878', 'stroke-width': 1.4 }, o);
      } else {
        const f = el('g', { stroke: '#f1dba4', 'stroke-width': 1.3, 'stroke-linecap': 'round', fill: 'none', transform: 'translate(0 11)' }, o);
        for (const a of [0, 60, 120]) el('path', { d: 'M0 -10V10M-3 -7 0 -4 3 -7M-3 7 0 4 3 7', transform: `rotate(${a})` }, f);
      }
    }
  }
  let rt;
  if (svg && swag && bg) {
    buildGarland();
    addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(() => { buildGarland(); dispatchEvent(new Event('garland:update')); }, 150); });
  }

  // --- fairy lights
  const wire = document.getElementById('wire'), bulbs = document.getElementById('bulbs');
  if (wire && bulbs) {
    const L = wire.getTotalLength(), cols = ['#f1dba4', '#fff6dc', '#e9a3b4', '#f1dba4', '#d9b878'];
    for (let d = 22, i = 0; d < L - 10; d += 38, i++) {
      const p = wire.getPointAtLength(d), c = cols[i % cols.length];
      const g = el('g', { class: 'bulb', transform: `translate(${p.x} ${p.y})` }, bulbs);
      g.style.setProperty('--c', c); g.style.animationDelay = (i * .37) % 2.6 + 's';
      el('rect', { x: -2.500, y: 0, width: 5, height: 5, rx: 1, fill: '#7a5a22' }, g);
      el('path', { d: 'M0 4C-6 6-6 15 0 17.500 6 15 6 6 0 4Z', fill: c }, g);
    }
  }
})();
