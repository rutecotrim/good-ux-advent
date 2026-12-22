// Real 3D decoration for the top of the page (Three.js, physically shaded, all static):
// a twisted gold-and-burgundy rope garland, glossy baubles, gold stars and little angels hanging from it,
// fairy lights and a satin bow on the calendar, and bauble clusters in its corners.
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

const GOLD = 0xd9b878, WINE = 0x6b1a31, IVORY = 0xf3e8d2, ROSE = 0xa3294f;

export function startHero(canvas, { reduce = false } = {}) {
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.0;
  const scene = new THREE.Scene();
  scene.environment = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(), .04).texture;
  const sun = new THREE.DirectionalLight(0xfff0d0, 1.5); sun.position.set(-300, 400, 600); scene.add(sun);
  const cam = new THREE.OrthographicCamera(0, 1, 0, -1, -2000, 2000); cam.position.z = 800;

  const M = {
    gold: new THREE.MeshPhysicalMaterial({ color: GOLD, metalness: 1, roughness: .22, clearcoat: .5 }),
    deepGold: new THREE.MeshPhysicalMaterial({ color: 0xa98443, metalness: 1, roughness: .3 }),
    wine: new THREE.MeshPhysicalMaterial({ color: WINE, metalness: .2, roughness: .3, clearcoat: 1, clearcoatRoughness: .08 }),
    rope: new THREE.MeshPhysicalMaterial({ color: 0x7a1f3d, metalness: .25, roughness: .35, sheen: 1, sheenColor: new THREE.Color(0xffc9a0), clearcoat: .6 }),
    ivory: new THREE.MeshPhysicalMaterial({ color: IVORY, metalness: 0, roughness: .35, clearcoat: .8, sheen: 1, sheenColor: new THREE.Color(0xffffff) }),
    string: new THREE.MeshStandardMaterial({ color: 0xa98443, metalness: 1, roughness: .35 }),
  };
  const baubleMat = (c) => new THREE.MeshPhysicalMaterial({ color: c, metalness: c === GOLD ? 1 : .15, roughness: .14, clearcoat: 1, clearcoatRoughness: .05 });
  const glowTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, 'rgba(255,245,210,1)'); r.addColorStop(.4, 'rgba(255,225,150,.45)'); r.addColorStop(1, 'rgba(255,210,120,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c); })();

  let built = null;
  const dispose = () => { if (!built) return; scene.remove(built); built.traverse((o) => o.geometry && o.geometry.dispose()); built = null; };

  // ---- ornaments (units are CSS pixels; each returns a group whose origin is its hanging point)
  function bauble(r, mat) {
    const g = new THREE.Group();
    const ball = new THREE.Mesh(new THREE.SphereGeometry(r, 48, 32), mat); ball.position.y = -r - r * .32; g.add(ball);
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(r * .26, r * .32, r * .34, 20), M.gold); cap.position.y = -r * .17; g.add(cap);
    return { g, h: r * 2.4 };
  }
  function star(R) {
    const sh = new THREE.Shape(), r = R * .45;
    for (let i = 0; i < 10; i++) { const a = Math.PI / 2 + i * Math.PI / 5, rad = i % 2 ? r : R; i ? sh.lineTo(Math.cos(a) * rad, Math.sin(a) * rad) : sh.moveTo(Math.cos(a) * rad, Math.sin(a) * rad); }
    sh.closePath();
    const geo = new THREE.ExtrudeGeometry(sh, { depth: R * .28, bevelEnabled: true, bevelThickness: R * .12, bevelSize: R * .09, bevelSegments: 3 }); geo.center();
    const m = new THREE.Mesh(geo, new THREE.MeshPhysicalMaterial({ color: 0xe0b455, metalness: 1, roughness: .2, clearcoat: .8 }));
    m.position.y = -R * 1.05; m.rotation.y = .35; const g = new THREE.Group(); g.add(m); return { g, h: R * 2.1 };
  }
  function angel(s) {
    const g = new THREE.Group(), prof = [];
    for (let i = 0; i <= 12; i++) { const t = i / 12; prof.push(new THREE.Vector2(.5 + Math.pow(t, 1.5) * 8.5, -(t * 22))); }
    prof.unshift(new THREE.Vector2(.01, 0));
    const gown = new THREE.Mesh(new THREE.LatheGeometry(prof, 40), M.ivory); gown.scale.setScalar(s); gown.position.y = -7 * s - 4 * s; g.add(gown);
    const head = new THREE.Mesh(new THREE.SphereGeometry(3.6 * s, 28, 20), M.ivory); head.position.y = -4.6 * s; g.add(head);
    const halo = new THREE.Mesh(new THREE.TorusGeometry(4.4 * s, .45 * s, 10, 36), M.gold); halo.rotation.x = Math.PI / 2.3; halo.position.y = -.2 * s; g.add(halo);
    const wing = new THREE.Shape(); wing.moveTo(0, 0); wing.bezierCurveTo(9, 7, 17, -2, 15, -15); wing.bezierCurveTo(11, -9, 6, -9, 1, -11); wing.closePath();
    const wg = new THREE.ExtrudeGeometry(wing, { depth: .9, bevelEnabled: true, bevelThickness: .5, bevelSize: .5, bevelSegments: 2 });
    for (const sx of [-1, 1]) { const w = new THREE.Mesh(wg, M.gold); w.scale.set(sx * s, s, s); w.position.set(sx * 2.4 * s, -10 * s, -2.4 * s); w.rotation.y = sx * -.35; g.add(w); }
    return { g, h: 28 * s };
  }
  function hang(parent, x, y, orn, len) {                // string + ornament hanging from (x, y)
    const grp = new THREE.Group(); grp.position.set(x, -y, 0);
    const line = new THREE.Mesh(new THREE.CylinderGeometry(.55, .55, len, 6), M.string); line.position.y = -len / 2; grp.add(line);
    orn.g.position.y = -len; grp.add(orn.g); parent.add(grp);
  }
  function bow(s, mat) {                                   // two flat satin loops, a knot and two tails
    const g = new THREE.Group();
    const ring = new THREE.Shape(); ring.absellipse(0, 0, .36 * s, .25 * s, 0, Math.PI * 2, false, 0);
    const hole = new THREE.Path(); hole.absellipse(0, 0, .22 * s, .13 * s, 0, Math.PI * 2, true, 0); ring.holes.push(hole);
    const lg = new THREE.ExtrudeGeometry(ring, { depth: .05 * s, bevelEnabled: true, bevelThickness: .025 * s, bevelSize: .02 * s, bevelSegments: 3, curveSegments: 40 });
    for (const k of [-1, 1]) {
      const loop = new THREE.Mesh(lg, mat); loop.position.set(k * .36 * s, .06 * s, 0); loop.rotation.set(0, k * -.25, k * .32); g.add(loop);
      const tail = new THREE.Mesh(new RoundedBoxGeometry(.15 * s, .66 * s, .04 * s, 3, .012 * s), mat);
      tail.position.set(k * .17 * s, -.36 * s, .02 * s); tail.rotation.z = k * .34; g.add(tail);
    }
    const knot = new THREE.Mesh(new RoundedBoxGeometry(.2 * s, .24 * s, .1 * s, 4, .04 * s), mat); knot.position.z = .03 * s; g.add(knot);
    return g;
  }

  function build() {
    dispose();
    const W = document.documentElement.clientWidth, cab = document.querySelector('.cabinet');
    const cr = cab.getBoundingClientRect(), cTop = cr.top + scrollY, cLeft = cr.left, cW = cr.width, cBottom = cTop + cr.height;
    const H = Math.ceil(cTop + 160);
    canvas.style.height = H + 'px'; renderer.setSize(W, H, false);
    cam.right = W; cam.top = 0; cam.bottom = -H; cam.updateProjectionMatrix();
    const root = new THREE.Group(); built = root; scene.add(root);

    // --- garland: a twisted two-strand rope along gentle swags
    const n = Math.max(2, Math.round(W / 440)), sw = W / n, pts = [];
    for (let k = 0; k < n; k++) for (let i = 0; i < 40; i++) { const t = i / 40, a = k * sw, b = (k + 1) * sw; const x = (1 - t) * (1 - t) * a + 2 * (1 - t) * t * (a + b) / 2 + t * t * b; const y = (1 - t) * (1 - t) * 10 + 2 * (1 - t) * t * 110 + t * t * 10; pts.push(new THREE.Vector3(x, -y, 0)); }
    pts.push(new THREE.Vector3(W, -10, 0));
    const centre = new THREE.CatmullRomCurve3(pts), total = centre.getLength(), steps = Math.floor(total / 2.2);
    for (const [ph, mat] of [[0, M.rope], [Math.PI, M.gold]]) {
      const hp = [];
      for (let i = 0; i <= steps; i++) { const u = i / steps, p = centre.getPointAt(u), tn = centre.getTangentAt(u), nrm = new THREE.Vector3(-tn.y, tn.x, 0), th = u * total / 9 + ph; hp.push(p.clone().addScaledVector(nrm, Math.cos(th) * 4.2).add(new THREE.Vector3(0, 0, Math.sin(th) * 4.2))); }
      root.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(hp), steps * 2, 3.1, 8, false), mat));
    }
    const at = (x) => { let best = 0, bd = 1e9; for (let u = 0; u <= 1; u += .0008) { const p = centre.getPointAt(u), d = Math.abs(p.x - x); if (d < bd) { bd = d; best = u; } } const p = centre.getPointAt(best); return { x: p.x, y: -p.y }; };

    // --- big baubles hang from fixed points near the sides; smaller ornaments fill the rest of the swag
    const half = Math.min(480, W * .36), per = W >= 1000 ? 3 : W >= 700 ? 2 : 1, anchors = [];
    for (let k = 0; k < per; k++) { if (W < 700) anchors.push(W * .1, W * .9); else { const off = half + 80 + k * 78; anchors.push(W / 2 - off, W / 2 + off); } }
    const bigSpec = [[28, GOLD, 120], [22, ROSE, 170], [17, IVORY, 90], [28, WINE, 120], [22, GOLD, 170], [17, ROSE, 90]];
    anchors.filter((x) => x > 30 && x < W - 30).forEach((x, i) => { const p = at(x), [r, c, len] = bigSpec[i % bigSpec.length]; hang(root, p.x, p.y, bauble(r, baubleMat(c)), len * (W < 700 ? .7 : 1)); });
    const kinds = ['ball', 'ball', 'star', 'ball', 'angel', 'ball', 'star', 'ball', 'angel'], cols = [GOLD, WINE, IVORY, ROSE];
    for (let d = 70, i = 0; d < total - 30; d += 150 + (i % 3) * 16, i++) {
      const p = centre.getPointAt(d / total), x = p.x, y = -p.y;
      if (anchors.some((a) => Math.abs(a - x) < 40)) continue;
      const kind = kinds[i % kinds.length], len = 12 + (i * 7) % 16;
      if (kind === 'ball') hang(root, x, y, bauble(13 + (i * 5) % 6, baubleMat(cols[i % cols.length])), len);
      else if (kind === 'star') hang(root, x, y, star(17 + (i % 3)), len);
      else hang(root, x, y, angel(1.5), len + 8);
    }

    // --- fairy lights across the top of the calendar (glass bulbs, warm glow)
    const lw = [], seg = 4;
    for (let k = 0; k < seg; k++) for (let i = 0; i < 24; i++) { const t = i / 24, a = cLeft + k * cW / seg, b = cLeft + (k + 1) * cW / seg; lw.push(new THREE.Vector3((1 - t) * a + t * b, -((1 - t) * (1 - t) * (cTop - 18) + 2 * (1 - t) * t * (cTop + 16) + t * t * (cTop - 18)), 6)); }
    lw.push(new THREE.Vector3(cLeft + cW, -(cTop - 18), 6));
    const wire = new THREE.CatmullRomCurve3(lw); root.add(new THREE.Mesh(new THREE.TubeGeometry(wire, 200, .9, 6, false), M.deepGold));
    const lc = [0xffe9b0, 0xfff6dc, 0xf3b4c4, 0xffe9b0, 0xf1c970];
    for (let d = 26, i = 0; d < wire.getLength() - 12; d += 40, i++) {
      const p = wire.getPointAt(d / wire.getLength()), col = lc[i % lc.length];
      const bulb = new THREE.Mesh(new THREE.SphereGeometry(4.6, 20, 14), new THREE.MeshStandardMaterial({ color: col, emissive: col, emissiveIntensity: 1.1, roughness: .2 }));
      bulb.scale.y = 1.3; bulb.position.set(p.x, p.y - 7, 8); root.add(bulb);
      const cap = new THREE.Mesh(new THREE.CylinderGeometry(1.7, 2.1, 3, 10), M.deepGold); cap.position.set(p.x, p.y - 1.8, 8); root.add(cap);
      const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color: col, transparent: true, opacity: .55, blending: THREE.AdditiveBlending, depthWrite: false }));
      sp.scale.set(30, 30, 1); sp.position.set(p.x, p.y - 7, 9); root.add(sp);
    }

    // --- satin bow on top of the calendar and bauble clusters in its corners
    const b = bow(Math.min(120, cW * .12), M.gold); b.position.set(cLeft + cW / 2, -(cTop - 6), 16); root.add(b);
    const cluster = (x, y, flip) => {
      const g = new THREE.Group(); g.position.set(x, -y, 20);
      [[0, 0, 24, GOLD], [flip * 33, 12, 17, WINE], [flip * 12, 34, 14, IVORY]].forEach(([dx, dy, r, c]) => { const m = new THREE.Mesh(new THREE.SphereGeometry(r, 40, 28), baubleMat(c)); m.position.set(dx, -dy, 0); g.add(m); });
      const t = new THREE.Mesh(new RoundedBoxGeometry(11, 52, 3, 2, 1), M.gold); t.position.set(flip * -16, -42, -2); t.rotation.z = flip * .45; g.add(t);
      const t2 = t.clone(); t2.position.set(flip * 10, -48, -2); t2.rotation.z = flip * -.2; g.add(t2);
      root.add(g);
    };
    cluster(cLeft + 8, cTop + 10, 1); cluster(cLeft + cW - 8, cTop + 10, -1);
    cluster(cLeft + 8, cBottom - 20, 1); cluster(cLeft + cW - 8, cBottom - 20, -1);

    renderer.render(scene, cam);
  }

  let rt;
  const rebuild = () => { clearTimeout(rt); rt = setTimeout(build, 120); };
  addEventListener('resize', rebuild);
  new ResizeObserver(rebuild).observe(document.querySelector('.cabinet'));
  (document.fonts ? document.fonts.ready : Promise.resolve()).then(build);
  build();
  return () => { dispose(); };
}
