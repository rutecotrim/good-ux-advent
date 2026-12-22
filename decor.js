// Places baubles along the garland swag and fairy lights along the cabinet wire.
(() => {
  const NS = 'http://www.w3.org/2000/svg';
  const el = (n, a = {}, p) => { const e = document.createElementNS(NS, n); for (const k in a) e.setAttribute(k, a[k]); p && p.appendChild(e); return e; };

  // --- garland baubles
  const swag = document.getElementById('swag'), bg = document.getElementById('swagBaubles');
  if (swag && bg) {
    const L = swag.getTotalLength(), fills = ['bGold', 'bWine', 'bIvory', 'bGold', 'bWine'];
    let i = 0;
    for (let d = 60; d < L - 30; d += 118 + (i % 3) * 14, i++) {
      const p = swag.getPointAtLength(d), len = 10 + (i * 7) % 20, r = 9 + (i * 5) % 6;
      const g = el('g', { class: 'bauble', transform: `translate(${p.x} ${p.y})` }, bg);
      g.style.setProperty('--d', (i * .45) % 3 + 's');
      el('path', { d: `M0 0V${len}`, stroke: '#a98443', 'stroke-width': 1 }, g);
      el('rect', { x: -3, y: len - 1, width: 6, height: 5, rx: 1.500, fill: '#d9b878' }, g);
      el('circle', { cx: 0, cy: len + 4 + r, r, fill: `url(#${fills[i % fills.length]})`, stroke: 'rgba(0,0,0,.25)', 'stroke-width': .6 }, g);
      el('ellipse', { cx: -r * .35, cy: len + 4 + r - r * .4, rx: r * .22, ry: r * .13, fill: '#fff', opacity: .7, transform: `rotate(-30 ${-r * .35} ${len + 4 + r - r * .4})` }, g);
    }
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
