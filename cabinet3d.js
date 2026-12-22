// The calendar itself, in real 3D: wood-grain doors wrapped in satin ribbon, hinged on the left,
// opening onto lit compartments with a gold sculpture inside. The DOM buttons stay on top as
// transparent hit areas (keyboard, screen readers, touch); this module only draws what they are.
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { buildIcon } from './icon3d.js';

const GOLD = 0xd9b878;

function woodTexture(base, dark, seed) {                 // procedural wood grain on a canvas
  const c = document.createElement('canvas'); c.width = 256; c.height = 320; const g = c.getContext('2d');
  g.fillStyle = base; g.fillRect(0, 0, 256, 320);
  let s = seed; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 70; i++) {
    const x = rnd() * 256, w = .5 + rnd() * 2.2; g.globalAlpha = .05 + rnd() * .14; g.strokeStyle = dark; g.lineWidth = w;
    g.beginPath(); g.moveTo(x, 0);
    for (let y = 0; y <= 320; y += 20) g.lineTo(x + Math.sin(y * .02 + i) * 4 + Math.sin(y * .07 + seed) * 1.5, y);
    g.stroke();
  }
  g.globalAlpha = 1;
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}
// draw text with its ink (not its advance box) centred on a point, so old-style and italic numerals sit dead centre in the disc
function inkCentered(g, str, cx, cy) {
  g.textAlign = 'left'; g.textBaseline = 'alphabetic';
  const m = g.measureText(str);
  g.fillText(str, cx - (m.actualBoundingBoxRight - m.actualBoundingBoxLeft) / 2, cy - (m.actualBoundingBoxDescent - m.actualBoundingBoxAscent) / 2);
}
function medallion(n, wine, hc) {
  const c = document.createElement('canvas'); c.width = c.height = 160; const g = c.getContext('2d');
  if (hc) { g.fillStyle = '#ffd400'; g.beginPath(); g.arc(80, 80, 78, 0, 7); g.fill(); g.strokeStyle = '#000'; g.lineWidth = 6; g.beginPath(); g.arc(80, 80, 66, 0, 7); g.stroke(); g.fillStyle = '#000'; g.font = '700 70px Roboto, Arial, sans-serif'; inkCentered(g, String(n), 80, 80); const t0 = new THREE.CanvasTexture(c); t0.colorSpace = THREE.SRGBColorSpace; return t0; }
  const r = g.createRadialGradient(64, 56, 8, 80, 80, 80);
  r.addColorStop(0, wine ? '#8a2a4a' : '#fffaf0'); r.addColorStop(1, wine ? '#4d0e23' : '#eadbbd');
  g.fillStyle = r; g.beginPath(); g.arc(80, 80, 78, 0, 7); g.fill();
  g.strokeStyle = 'rgba(217,184,120,.8)'; g.lineWidth = 3; g.beginPath(); g.arc(80, 80, 66, 0, 7); g.stroke();
  g.fillStyle = wine ? '#f8f1e4' : '#5e1429'; g.font = 'italic 600 60px "Bodoni Moda", Georgia, serif'; inkCentered(g, String(n), 80, 80);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}
function merge(geos) {                                    // several still parts drawn as one
  const out = new THREE.BufferGeometry(), list = geos.map((g) => g.index ? g.toNonIndexed() : g);
  for (const [k, n] of [['position', 3], ['normal', 3], ['uv', 2]]) {
    const a = new Float32Array(list.reduce((s, g) => s + g.attributes[k].array.length, 0)); let o = 0;
    for (const g of list) { a.set(g.attributes[k].array, o); o += g.attributes[k].array.length; }
    out.setAttribute(k, new THREE.BufferAttribute(a, n));
  }
  geos.forEach((g) => g.dispose()); return out;
}
function dustTexture() {
  const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d');
  const r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, 'rgba(255,255,255,.9)'); r.addColorStop(.5, 'rgba(255,255,255,.35)'); r.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = r; g.fillRect(0, 0, 64, 64); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
function glowTexture() {
  const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d');
  const r = g.createRadialGradient(64, 64, 0, 64, 64, 64); r.addColorStop(0, 'rgba(255,236,170,.95)'); r.addColorStop(.5, 'rgba(255,200,110,.35)'); r.addColorStop(1, 'rgba(255,190,90,0)');
  g.fillStyle = r; g.fillRect(0, 0, 128, 128); return new THREE.CanvasTexture(c);
}

export async function startCabinet({ cabinet, grid, icons, reduce = false }) {
  const canvas = document.createElement('canvas'); canvas.className = 'cab3d'; canvas.setAttribute('aria-hidden', 'true'); cabinet.insertBefore(canvas, cabinet.firstChild);
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, preserveDrawingBuffer: true });   // the picture is kept, so only the door that moves is redrawn
  renderer.debug.checkShaderErrors = false;                 // checking forces the browser to wait for every shader
  const DPR = Math.min(devicePixelRatio || 1, 2); renderer.setPixelRatio(DPR);
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = .9; renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  const scene = new THREE.Scene();
  scene.environment = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(), .04).texture; scene.environmentIntensity = .5;
  const key = new THREE.DirectionalLight(0xfff0d8, 1.35); key.castShadow = true; key.shadow.mapSize.set(2048, 2048); key.shadow.bias = -.0004; scene.add(key, key.target);
  const cam = new THREE.PerspectiveCamera(17, 1, 100, 16000);

  const woodWine = woodTexture('#5a1327', '#240510', 7), woodIvory = woodTexture('#f1e6cf', '#a98a55', 11);
  const glow = glowTexture(), goldMat = new THREE.MeshStandardMaterial({ color: 0xc99a3e, metalness: 1, roughness: .26 });
  const satinGold = new THREE.MeshStandardMaterial({ color: GOLD, metalness: 1, roughness: .28 });
  const satinWine = new THREE.MeshStandardMaterial({ color: 0x7a2039, roughness: .38 });
  const innerMat = (n) => new THREE.MeshStandardMaterial(document.documentElement.dataset.theme === 'hc' ? { color: 0x000000, emissive: 0x1c1c1c, emissiveIntensity: 1,  roughness: .9, side: THREE.BackSide } : { color: 0x4a2412, emissive: n === 25 ? 0xd9a040 : 0xb07a30, emissiveIntensity: .3, roughness: .8, side: THREE.BackSide });

  const hc = () => document.documentElement.dataset.theme === 'hc';
  const hcBlack = new THREE.MeshStandardMaterial({ color: 0x000000, roughness: .5 });
  const hcYellow = new THREE.MeshStandardMaterial({ color: 0xffd400, roughness: .5 });
  const pedMat = new THREE.MeshStandardMaterial({ color: 0x1f0610, metalness: .4, roughness: .25 });
  const wineMat = new THREE.MeshStandardMaterial({ map: woodWine, roughness: .85 }), ivoryMat = new THREE.MeshStandardMaterial({ map: woodIvory, roughness: .85 });
  let discs = {};                                            // medallion faces are painted once and reused when the layout is rebuilt
  const disc3d = (n, wine) => discs[n + (hc() ? 'h' : '')] ||= new THREE.MeshStandardMaterial({ map: medallion(n, wine, hc()), roughness: .4 });
  let all = true, coarse = false, slow = 0;                    // all: redraw everything; coarse: a slow machine is moving many doors
  let items = [], W = 0, H = 0, raf = 0, hover = 0;
  const dispose = () => { items.forEach((it) => { scene.remove(it.root); it.root.traverse((o) => o.geometry && o.geometry.dispose()); }); items = []; };

  function build() {
    dispose();
    goldMat.color.set(hc() ? 0xffd400 : 0xc99a3e); goldMat.metalness = hc() ? 0 : 1; goldMat.roughness = hc() ? .5 : .28;
    const cr = cabinet.getBoundingClientRect(); W = Math.round(cr.width); H = Math.round(cr.height);
    canvas.style.width = W + 'px'; canvas.style.height = H + 'px'; renderer.setSize(W, H, false);
    const dist = (H / 2) / Math.tan(cam.fov * Math.PI / 360);
    cam.aspect = W / H; cam.position.set(W / 2, -H / 2, dist); cam.lookAt(W / 2, -H / 2, 0); cam.updateProjectionMatrix();
    key.position.set(W * .1, H * .35, dist * .9); key.target.position.set(W / 2, -H / 2, 0);
    const sc = key.shadow.camera; sc.left = -W; sc.right = W; sc.top = H; sc.bottom = -H; sc.near = 10; sc.far = dist * 2; sc.updateProjectionMatrix();

    const gr = grid.getBoundingClientRect(), back = new THREE.Group(); scene.add(back); items.push({ root: back, li: document.createElement('i'), hinge: { rotation: {} }, lamp: { material: {} }, holder: {}, dummy: true });
    const bk = new THREE.Mesh(new THREE.PlaneGeometry(gr.width, gr.height), new THREE.MeshStandardMaterial({ color: hc() ? 0x000000 : 0x2a0612, roughness: .9 }));
    bk.position.set(gr.left - cr.left + gr.width / 2, -(gr.top - cr.top + gr.height / 2), -90); bk.receiveShadow = true; back.add(bk);
    grid.querySelectorAll('.slot').forEach((li, idx) => {
      const n = +li.dataset.n, r = li.getBoundingClientRect(), w = r.width, h = r.height, x0 = r.left - cr.left, y0 = r.top - cr.top;
      const u = Math.min(w, h * .8), odd = (idx % 2) === 0, wine = odd && n !== 25, grand = n === 25, D = Math.min(w, h) * .42;
      const root = new THREE.Group(); root.position.set(x0, -y0, 0);

      // compartment: a recessed, lit box behind the door
      const cav = root.userData.cav = new THREE.Mesh(new THREE.BoxGeometry(w, h, D), innerMat(n)); cav.position.set(w / 2, -h / 2, -D / 2); cav.receiveShadow = true; root.add(cav);
      const lamp = new THREE.Sprite(new THREE.SpriteMaterial({ map: glow, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false }));
      lamp.scale.set(w * 1.4, h * 1.4, 1); lamp.position.set(w / 2, -h * .55, -D * .35); root.add(lamp);
      const holder = new THREE.Group(); holder.position.set(w / 2, -h * .46, -D * .5); holder.visible = false; root.add(holder);
      const ped = new THREE.Mesh(new THREE.CylinderGeometry(u * .2, u * .26, h * .05, 40), pedMat);
      ped.position.y = -h * .2; holder.add(ped);
// the sculpture is only made when its door is open or next in line
      const sculpt = (it) => { if (it.ico) return; const ico = it.ico = buildIcon(icons[n - 1], goldMat); ico.scale.setScalar(ico.userData.norm * h * .2); ico.position.y = h * .02; ico.rotation.y = .25; holder.add(ico); };

      // door: wood-grain panel, satin ribbon cross, bow, medallion; hinged on the left edge
      const hinge = new THREE.Group(); hinge.position.set(0, 0, 0); root.add(hinge);
      const door = new THREE.Group(); door.position.set(w / 2, -h / 2, 0); hinge.add(door);
      const face = (grand && !hc())
        ? new THREE.MeshStandardMaterial({ color: 0xe6c987, metalness: .55, roughness: .3 })
        : hc() ? new THREE.MeshStandardMaterial({ color: (odd && !grand) ? 0x000000 : 0xffffff, roughness: .6 })
        : (wine ? wineMat : ivoryMat);
      const panel = new THREE.Mesh(new RoundedBoxGeometry(w - 2, h - 2, 12, 2, 3), face); panel.position.z = 6; panel.castShadow = panel.receiveShadow = true; door.add(panel);
      const rib = hc() ? (grand ? hcBlack : hcYellow) : (grand ? satinWine : (wine ? satinGold : satinWine)), rw = u * .12;
      // four ribbon arms that stop under the medallion rim (running them beneath the disc let their edges bleed through as hairlines)
      const cut = u * .208;
      const arms = new THREE.Mesh(merge([[h / 2 - 1 - cut, 0, 1, 1], [h / 2 - 1 - cut, 0, -1, 1], [w / 2 - 1 - cut, 1, 0, 0], [w / 2 - 1 - cut, -1, 0, 0]].map(([len, x, y, up]) =>
        new RoundedBoxGeometry(up ? rw : len, up ? len : rw, 14, 2, 2).translate(x * (cut + len / 2), y * (cut + len / 2), 6.4))), rib);
      arms.castShadow = true; door.add(arms);
      const med = new THREE.Mesh(new THREE.CylinderGeometry(u * .22, u * .22, 7, 48), hc() ? hcYellow : satinGold); med.rotation.x = Math.PI / 2; med.position.z = 15; med.castShadow = true; door.add(med);
      const disc = new THREE.Mesh(new THREE.CircleGeometry(u * .2, 48), disc3d(n, wine || grand)); disc.position.z = 19.4; door.add(disc);
      Object.assign(root.userData, { hinge, lamp, holder });
      scene.add(root); items.push({ n, li, root, hinge, lamp, holder, face, door, sculpt, angle: 0, target: 0, w: 0, x0, y0, bw: w, bh: h });
    });
    all = true; sync(true);
  }

  // resting angle: open doors stand square to the calendar so they never hide a neighbour; the door whose turn it is waits ajar, light spilling out
  const rest = (it) => it.open ? -1.64 : it.hover ? -.5 : (it.ready ? -.28 : 0);

  function sync(snap) {
    items.filter((it) => !it.dummy).forEach((it) => {
      const open = it.li.classList.contains('open');
      it.locked = it.li.classList.contains('locked'); it.ready = it.li.classList.contains('next'); it.current = it.li.classList.contains('current'); if (it.locked) it.hover = false;
      it.open = open; it.target = rest(it); if (open || it.ready) it.sculpt(it);
      const state = [open, it.ready, it.current].join(); if (state !== it.state) { it.state = state; it.dirty = true; }
      if (snap || reduce) { if (it.angle !== it.target) it.dirty = true; it.angle = it.target; }
    });
    kick();
  }
  function frame() {
    raf = 0; let any = false;
    const nowT = performance.now() / 1000, dt = Math.min(.05, nowT - (frame.t || nowT)); frame.t = nowT;
    for (const it of items) {
      if (it.dummy) continue;
      let moving = false; const was = it.angle;
      const tgt = rest(it);
      it.target = tgt; const d = tgt - it.angle;
      if (Math.abs(d) > .002) { it.angle += d * (reduce ? 1 : 1 - Math.exp(-6.6 * dt)); moving = true; } else it.angle = tgt;
      // contact: the door reaches its frame -> a small rebound (damped spring) and a puff of dust
      if (it.angle < -.5) it.closing = true;
      if (it.closing && !it.open && it.angle > it.target - .05) { it.closing = false; if (!reduce) { it.ov = -1.5; impact(it); } }
      if (it.ov || it.off) {
        it.ov = (it.ov || 0) + (-190 * (it.off || 0) - 15 * (it.ov || 0)) * dt; it.off = (it.off || 0) + it.ov * dt;
        if (Math.abs(it.off) < .0008 && Math.abs(it.ov) < .01) it.off = it.ov = 0; else moving = true;
      }
      it.hinge.rotation.y = it.angle + (it.off || 0);
      const k = THREE.MathUtils.clamp(-it.angle / 1.2, 0, 1);
      it.root.userData.cav.visible = it.angle < -.03; it.lamp.material.opacity = k * (it.current ? .8 : .45); it.holder.visible = k > .02; it.holder.scale.setScalar(.6 + .4 * k);
      // hovering an open door spins the sculpture; it eases to a stop when the pointer leaves
      it.w = (it.w || 0) + (((it.spin && !reduce) ? 2.4 : 0) - (it.w || 0)) * .08;
      if (it.ico && Math.abs(it.w) > .02) { it.ico.rotation.y += it.w / 60; moving = true; }
      if (moving || was !== it.angle) it.dirty = true; any = any || moving;
    }
    for (let i = puffs.length - 1; i >= 0; i--) {
      const p = puffs[i]; p.t += dt; const u = p.t / p.life;
      if (u >= 1) { scene.remove(p.s); p.s.material.dispose(); p.it.dirty = p.it.dusty = true; puffs.splice(i, 1); continue; }
      p.s.position.x += p.vx * dt; p.s.position.y += p.vy * dt; p.vx *= .97; p.vy *= .97;
      p.s.scale.setScalar(p.r0 + (p.r1 - p.r0) * (1 - Math.pow(1 - u, 2))); p.s.material.opacity = p.a * (1 - u) * (1 - u); any = true; p.it.dirty = p.it.dusty = true;
    }
    paint(any, dt);
    if (any) raf = requestAnimationFrame(frame);
  }
  // draw only the part of the calendar that changed: the moving doors plus room for their swing, shadow and dust
  function paint(any, dt) {
    let x1 = 1e9, y1 = 1e9, x2 = -1e9, y2 = -1e9;
    for (const it of items) {
      if (!it.dirty) continue;
      const m = it.bw * (it.dusty ? .8 : .45); it.dirty = it.dusty = false;
      x1 = Math.min(x1, it.x0 - m); y1 = Math.min(y1, it.y0 - m); x2 = Math.max(x2, it.x0 + it.bw + m); y2 = Math.max(y2, it.y0 + it.bh + m);
    }
    if (!all && x1 > x2) return;
    x1 = Math.max(0, Math.floor(x1)); y1 = Math.max(0, Math.floor(y1)); x2 = Math.min(W, Math.ceil(x2)); y2 = Math.min(H, Math.ceil(y2));
    const big = all || (x2 - x1) * (y2 - y1) > W * H * .6;
    // many doors at once on a slow machine: fewer pixels while they move, full sharpness as soon as they rest
    slow = big && any && dt > .034 ? slow + 1 : 0;
    const want = any && (coarse || slow > 2);
    if (want !== coarse) { coarse = want; renderer.setPixelRatio(coarse ? .75 : DPR); all = true; }
    if (all || big) { all = false; renderer.setScissorTest(false); renderer.render(scene, cam); return; }
    const hidden = [];
    for (const it of items) {
      if (it.dummy) continue; const m = it.bw * .45;
      if (it.x0 + it.bw + m < x1 || it.x0 - m > x2 || it.y0 + it.bh + m < y1 || it.y0 - m > y2) { it.root.visible = false; hidden.push(it); }
    }
    renderer.setScissorTest(true); renderer.setScissor(x1, H - y2, x2 - x1, y2 - y1); renderer.render(scene, cam);
    hidden.forEach((it) => { it.root.visible = true; });
  }
  const puffs = [], dustTex = dustTexture();
  function impact(it) {                                       // dust kicked up along the free edge of the door as it meets the frame
    const r = it.li.getBoundingClientRect(), cr = cabinet.getBoundingClientRect(), w = r.width, h = r.height, x0 = r.left - cr.left, y0 = r.top - cr.top;
    if (puffs.length > 90) return;                            // closing many doors at once: a few puffs are enough
    for (let i = 0; i < 12; i++) {
      const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: dustTex, color: hc() ? 0xffffff : 0xe8d9bd, transparent: true, opacity: 0, depthWrite: false }));
      s.position.set(x0 + w - 3, -(y0 + h * (.08 + Math.random() * .84)), 24); scene.add(s);
      puffs.push({ s, it, t: 0, life: .55 + Math.random() * .4, vx: 18 + Math.random() * 45, vy: 8 + Math.random() * 26, r0: 8 + Math.random() * 6, r1: 30 + Math.random() * 26, a: .5 + Math.random() * .2 });
    }
    kick();
  }
  let paused = false;
  const kick = () => { if (!raf && !paused) raf = requestAnimationFrame(frame); };

  grid.addEventListener('pointerover', (e) => { const li = e.target.closest('.slot'); items.filter((it) => !it.dummy).forEach((it) => { const me = !!li && it.li === li; it.hover = me && !it.open && !it.locked; it.spin = me && it.open; }); kick(); });
  grid.addEventListener('pointerleave', () => { items.filter((it) => !it.dummy).forEach((it) => { it.hover = false; it.spin = false; }); kick(); });
  grid.addEventListener('focusin', (e) => { const li = e.target.closest('.slot'); items.filter((it) => !it.dummy).forEach((it) => { const me = !!li && it.li === li; it.hover = me && !it.open && !it.locked; it.spin = me && it.open; }); kick(); });
  grid.addEventListener('focusout', () => { items.filter((it) => !it.dummy).forEach((it) => { it.hover = false; it.spin = false; }); kick(); });
  window.addEventListener('doors:sync', () => sync(false));
  window.addEventListener('theme:change', () => build());
  // rebuild only when the layout really changed size
  let rt; const rebuild = () => { clearTimeout(rt); rt = setTimeout(() => { const r = cabinet.getBoundingClientRect(); if (Math.round(r.width) !== W || Math.round(r.height) !== H) build(); }, 140); };
  const font = document.fonts ? document.fonts.load('italic 600 60px "Bodoni Moda"', '0123456789').catch(() => {}) : Promise.resolve();
  let fontIn = false; font.then(() => { fontIn = true; });
  // build once, with the right numerals; a slow font does not hold the calendar back, the numbers are repainted when it lands
  await Promise.race([font, new Promise((r) => setTimeout(r, 500))]);
  const late = !fontIn;
  paused = true; build();
  await renderer.compileAsync(scene, cam);                    // shaders compile in the background, the page stays responsive
  paused = false; frame();
  grid.classList.add('gl');
  new ResizeObserver(rebuild).observe(cabinet);
  if (late) font.then(() => { discs = {}; build(); });
}
