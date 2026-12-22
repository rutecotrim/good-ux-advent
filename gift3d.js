// In-page 3D gift stage (Three.js). A gift box sits closed until a door is chosen, then it opens and
// the wish's icon, built as a real 3D gold sculpture from the icon's SVG paths, rises out of it.
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { SVGLoader } from 'three/addons/loaders/SVGLoader.js';

const TONES = {
  burgundy: { body: 0x5e1429, ribbon: 0xd9b878 },
  ivory:    { body: 0xf3e8d2, ribbon: 0x6b1a31 },
  gold:     { body: 0xd9b878, ribbon: 0x4d0e23 },
};
const ease = (t) => 1 - Math.pow(1 - Math.min(Math.max(t, 0), 1), 3);

function glowTexture() {
  const c = document.createElement('canvas'); c.width = c.height = 128;
  const g = c.getContext('2d'), r = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  r.addColorStop(0, 'rgba(255,250,225,1)'); r.addColorStop(.35, 'rgba(255,225,150,.55)'); r.addColorStop(1, 'rgba(255,210,120,0)');
  g.fillStyle = r; g.fillRect(0, 0, 128, 128);
  return new THREE.CanvasTexture(c);
}

// ---- turn an icon (SVG line drawing) into a 3D gold sculpture: strokes become tubes, fills become extrusions
const loader = new SVGLoader();
function buildIcon(inner, material) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" fill="none" stroke="#fff" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">${inner.replaceAll('currentColor', '#fff')}</svg>`;
  const data = loader.parse(svg), g = new THREE.Group();
  for (const path of data.paths) {
    const st = path.userData.style;
    if (st.fill && st.fill !== 'none') {
      for (const sh of SVGLoader.createShapes(path))
        g.add(new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: 3, bevelEnabled: true, bevelThickness: .8, bevelSize: .7, bevelSegments: 3 }), material));
    }
    if (st.stroke && st.stroke !== 'none') {
      for (const sp of path.subPaths) {
        const len = sp.getLength(); if (len < .5) continue;
        let pts = sp.getSpacedPoints(Math.max(8, Math.ceil(len / .55))).map((p) => new THREE.Vector3(p.x, p.y, 0));
        const closed = pts[0].distanceTo(pts[pts.length - 1]) < .05;
        if (closed) pts.pop();
        const curve = new THREE.CatmullRomCurve3(pts, closed, 'centripetal');
        g.add(new THREE.Mesh(new THREE.TubeGeometry(curve, pts.length * 2, 1.45, 12, closed), material));
      }
    }
  }
  const wrap = new THREE.Group(); wrap.add(g);
  g.scale.y = -1;                                         // SVG y points down
  const box = new THREE.Box3().setFromObject(g), c = box.getCenter(new THREE.Vector3()), s = box.getSize(new THREE.Vector3());
  g.position.set(-c.x, -c.y, -c.z);                         // centre it
  wrap.userData.norm = 1.7 / Math.max(s.x, s.y);
  return wrap;
}
function buildStar(material) {
  const sh = new THREE.Shape(), R = .62, r = .27;
  for (let i = 0; i < 10; i++) { const a = Math.PI / 2 + i * Math.PI / 5, rad = i % 2 ? r : R; i ? sh.lineTo(Math.cos(a) * rad, Math.sin(a) * rad) : sh.moveTo(Math.cos(a) * rad, Math.sin(a) * rad); }
  sh.closePath();
  const geo = new THREE.ExtrudeGeometry(sh, { depth: .16, bevelEnabled: true, bevelThickness: .06, bevelSize: .05, bevelSegments: 4 }); geo.center();
  const w = new THREE.Group(); w.add(new THREE.Mesh(geo, material)); w.userData.norm = 1; return w;
}


// ---- realistic little objects that burst out of the box (all real 3D, physically shaded)
const PALETTE = [0xd9b878, 0x7a1f3d, 0xf3e8d2, 0xb04a68, 0xa98443];
function stripedTexture() {
  const c = document.createElement('canvas'); c.width = 64; c.height = 8; const g = c.getContext('2d');
  g.fillStyle = '#f6efe2'; g.fillRect(0, 0, 64, 8); g.fillStyle = '#b3122f'; g.fillRect(0, 0, 32, 8);
  const t = new THREE.CanvasTexture(c); t.wrapS = THREE.RepeatWrapping; t.repeat.set(16, 1); t.colorSpace = THREE.SRGBColorSpace; return t;
}
function makeBauble(i) {
  const g = new THREE.Group(), col = PALETTE[i % PALETTE.length];
  g.add(new THREE.Mesh(new THREE.SphereGeometry(.24, 40, 28), new THREE.MeshPhysicalMaterial({ color: col, metalness: col === 0xd9b878 || col === 0xa98443 ? 1 : .15, roughness: .16, clearcoat: 1, clearcoatRoughness: .05 })));
  const cap = new THREE.Mesh(new THREE.CylinderGeometry(.07, .085, .09, 16), new THREE.MeshStandardMaterial({ color: 0xd9b878, metalness: 1, roughness: .25 })); cap.position.y = .27; g.add(cap);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(.035, .008, 8, 16), cap.material); ring.position.y = .34; g.add(ring);
  return g;
}
function makeStarObj() {
  const sh = new THREE.Shape(), R = .3, r = .13;
  for (let i = 0; i < 10; i++) { const a = Math.PI / 2 + i * Math.PI / 5, rad = i % 2 ? r : R; i ? sh.lineTo(Math.cos(a) * rad, Math.sin(a) * rad) : sh.moveTo(Math.cos(a) * rad, Math.sin(a) * rad); }
  sh.closePath();
  const geo = new THREE.ExtrudeGeometry(sh, { depth: .07, bevelEnabled: true, bevelThickness: .03, bevelSize: .025, bevelSegments: 3 }); geo.center();
  const g = new THREE.Group(); g.add(new THREE.Mesh(geo, new THREE.MeshPhysicalMaterial({ color: 0xe0b455, metalness: 1, roughness: .2, clearcoat: .8 }))); return g;
}
function makeCurl(i) {                                   // a curling satin ribbon: a real strip with two sides
  const pts = []; for (let k = 0; k <= 44; k++) { const a = k * .42, r = .11 + k * .004; pts.push(new THREE.Vector3(Math.sin(a) * r, k * .027, Math.cos(a) * r)); }
  const curve = new THREE.CatmullRomCurve3(pts), N = 120, pos = [], idx = [], W = .075;
  for (let k = 0; k <= N; k++) {
    const t = k / N, p = curve.getPoint(t), tan = curve.getTangent(t), side = new THREE.Vector3(Math.cos(t * 9), 0, Math.sin(t * 9)).cross(tan).normalize().multiplyScalar(W);
    pos.push(p.x - side.x, p.y - side.y, p.z - side.z, p.x + side.x, p.y + side.y, p.z + side.z);
    if (k < N) { const a = k * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
  }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setIndex(idx); geo.computeVertexNormals();
  const g = new THREE.Group(); g.add(new THREE.Mesh(geo, new THREE.MeshPhysicalMaterial({ color: i % 2 ? 0xa3294f : 0xd9b878, metalness: i % 2 ? .1 : .9, roughness: .3, side: THREE.DoubleSide, sheen: 1, sheenColor: new THREE.Color(0xffe0b0) })));
  g.scale.setScalar(1.25); return g;
}
function makeCane() {
  const path = new THREE.CurvePath();
  path.add(new THREE.LineCurve3(new THREE.Vector3(0, -.5, 0), new THREE.Vector3(0, .35, 0)));
  path.add(new THREE.CubicBezierCurve3(new THREE.Vector3(0, .35, 0), new THREE.Vector3(0, .62, 0), new THREE.Vector3(.36, .62, 0), new THREE.Vector3(.36, .38, 0)));
  const g = new THREE.Group(); g.add(new THREE.Mesh(new THREE.TubeGeometry(path, 90, .075, 14, false), new THREE.MeshPhysicalMaterial({ map: stripedTexture(), roughness: .25, clearcoat: 1, clearcoatRoughness: .08 })));
  g.scale.setScalar(.85); return g;
}
const EXTRAS = [
  { f: () => makeBauble(0), vy: 6.6, vx: -1.5 }, { f: () => makeCurl(0), vy: 7.2, vx: -0.9 }, { f: () => makeStarObj(), vy: 6.2, vx: 1.0 },
  { f: () => makeBauble(1), vy: 7.0, vx: 1.6 }, { f: () => makeCane(), vy: 6.4, vx: -1.2 }, { f: () => makeCurl(1), vy: 6.0, vx: 0.85 },
  { f: () => makeBauble(2), vy: 7.4, vx: -0.75 }, { f: () => makeStarObj(), vy: 6.8, vx: 1.3 }, { f: () => makeBauble(3), vy: 5.8, vx: -1.7 },
];

export function createGiftStage(canvas, { reduce = false } = {}) {
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
  const scene = new THREE.Scene();
  scene.environment = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(), .04).texture;
  const camera = new THREE.PerspectiveCamera(32, 1, .1, 60);
  camera.position.set(0, 3.1, 7.4); camera.lookAt(0, 1.75, 0);
  const key = new THREE.DirectionalLight(0xfff0d0, 2.2); key.position.set(3, 6, 4); scene.add(key);

  const glowTex = glowTexture();
  const shadowTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'), r = g.createRadialGradient(64, 64, 6, 64, 64, 62); r.addColorStop(0, 'rgba(20,0,8,.55)'); r.addColorStop(1, 'rgba(20,0,8,0)'); g.fillStyle = r; g.fillRect(0, 0, 128, 128); return new THREE.CanvasTexture(c); })();
  const goldMat = new THREE.MeshPhysicalMaterial({ color: 0xc99a3e, metalness: 1, roughness: .3, clearcoat: .6, side: THREE.DoubleSide });
  let root, lid, glow, beam, pts, icon, iconGlow, confetti, cdata, final = false, burst = [];
  let mode = 'idle', t0 = 0, last = 0, raf = 0, visible = true;
  const dummy = new THREE.Object3D();

  // The canvas is larger than the stage square (EXT_* px on each side) so objects can fly out of the card;
  // the camera is set so the box and the main icon stay exactly where they were inside the square.
  const EXT_TOP = 90, EXT_BOT = 20, HALF = Math.tan(16 * Math.PI / 180);
  function size() {
    const w = canvas.clientWidth || 560, h = canvas.clientHeight || 410, stageH = canvas.parentElement.clientHeight || 300;
    renderer.setSize(w, h, false);
    camera.aspect = w / h; camera.fov = 2 * Math.atan(HALF * h / stageH) * 180 / Math.PI;
    const shift = ((EXT_TOP - EXT_BOT) / 2) * (2 * 7.52 * HALF / stageH);
    camera.position.set(0, 3.1 + shift, 7.4); camera.lookAt(0, 1.75 + shift, 0);
    camera.updateProjectionMatrix();
  }
  new ResizeObserver(() => { size(); if (!raf) draw(performance.now()); }).observe(canvas);

  function disposeObj(o) { o && scene.remove(o); o && o.traverse((m) => m.geometry && m.geometry.dispose()); o && o.userData && o.userData.shadow && scene.remove(o.userData.shadow); }

  function build(tone, withBurst = false) {
    disposeObj(root); disposeObj(pts); disposeObj(icon); disposeObj(confetti);
    burst.forEach((b) => disposeObj(b.o)); burst = [];
    if (iconGlow) scene.remove(iconGlow);
    icon = iconGlow = confetti = null;
    const T = TONES[tone] || TONES.burgundy;
    const mBody = new THREE.MeshPhysicalMaterial({ color: T.body, roughness: .42, clearcoat: .7, clearcoatRoughness: .3, metalness: tone === 'gold' ? .9 : 0 });
    const mRib = new THREE.MeshPhysicalMaterial({ color: T.ribbon, metalness: tone === 'ivory' ? .1 : 1, roughness: tone === 'ivory' ? .4 : .26, clearcoat: .4 });
    root = new THREE.Group(); scene.add(root);
    const shadow = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 3.4), new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false }));
    shadow.rotation.x = -Math.PI / 2; shadow.position.y = .004; scene.add(shadow); root.userData.shadow = shadow;
    const box = (w, h, d, m, y) => { const o = new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 4, .04), m); o.position.y = y; return o; };
    const body = new THREE.Group(); root.add(body);
    body.add(box(1.5, 1, 1.5, mBody, .5), box(.28, 1.02, 1.54, mRib, .5), box(1.54, 1.02, .28, mRib, .5));
    if (withBurst) EXTRAS.forEach((e, i) => {
      const o = e.f(); o.visible = false; scene.add(o);
      burst.push({ o, vy: e.vy * (.92 + Math.random() * .16), vx: e.vx + (Math.random() - .5) * .4, vz: (Math.random() - .5) * 1.2, at: .95 + i * .075, sp: new THREE.Vector3((Math.random() - .5) * 3, (Math.random() - .5) * 3, (Math.random() - .5) * 3) });
    });
    glow = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 1.4), new THREE.MeshBasicMaterial({ map: glowTex, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false }));
    glow.rotation.x = -Math.PI / 2; glow.position.y = 1.02; root.add(glow);
    beam = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false }));
    beam.scale.set(2.6, 3.4, 1); beam.position.y = 1.7; root.add(beam);
    lid = new THREE.Group(); lid.position.y = 1;
    lid.add(box(1.66, .3, 1.66, mBody, .15), box(.28, .32, 1.7, mRib, .15), box(1.7, .32, .28, mRib, .15));
    const bow = new THREE.Group(); bow.position.y = .36;
    for (const s of [-1, 1]) {
      const loop = new THREE.Mesh(new THREE.TorusGeometry(.26, .065, 14, 36), mRib);
      loop.scale.set(1.15, 1.45, .6); loop.rotation.set(0, s * .5, s * .85); loop.position.set(s * .27, .1, 0); bow.add(loop);
      const tail = new THREE.Mesh(new RoundedBoxGeometry(.13, .5, .03, 3, .01), mRib);
      tail.position.set(s * .2, -.04, .1); tail.rotation.z = s * .5; bow.add(tail);
    }
    bow.add(new THREE.Mesh(new THREE.SphereGeometry(.13, 20, 16), mRib));
    lid.add(bow); root.add(lid);
    const N = 90, pos = new Float32Array(N * 3);
    pts = new THREE.Points(new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(pos, 3)),
      new THREE.PointsMaterial({ map: glowTex, size: .34, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, color: 0xffe9b0 }));
    pts.userData = { v: new Float32Array(N * 3), life: new Float32Array(N).fill(-1), N }; scene.add(pts);
  }

  function setIcon(inner, isFinal) {
    final = isFinal;
    icon = buildIcon(inner, goldMat);
    icon.userData.base = icon.userData.norm;
    icon.visible = false; scene.add(icon);
    iconGlow = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false }));
    iconGlow.scale.set(2.6, 2.6, 1); scene.add(iconGlow);
    if (isFinal) {
      const N = 90; confetti = new THREE.InstancedMesh(new THREE.BoxGeometry(.09, .16, .012), new THREE.MeshStandardMaterial({ metalness: .6, roughness: .35 }), N);
      const cols = [0xd9b878, 0xf1dba4, 0xf8f1e4, 0x8a2a4a, 0xa98443].map((c) => new THREE.Color(c)); cdata = [];
      for (let i = 0; i < N; i++) {
        confetti.setColorAt(i, cols[i % cols.length]);
        cdata.push({ vx: (Math.random() - .5) * 4.2, vy: 1.2 + Math.random() * 3.2, vz: (Math.random() - .5) * 2, rx: Math.random() * 6, ry: Math.random() * 6, sp: 3 + Math.random() * 6, d: Math.random() * .45 });
      }
      confetti.visible = false; scene.add(confetti);
    }
  }

  function emit(dt, on) {
    const { v, life, N } = pts.userData, p = pts.geometry.attributes.position.array;
    for (let i = 0; i < N; i++) {
      if (life[i] <= 0) {
        if (on && Math.random() < dt * 18) {
          p[i * 3] = (Math.random() - .5) * 1.1; p[i * 3 + 1] = 1.1; p[i * 3 + 2] = (Math.random() - .5) * 1.1;
          v[i * 3] = (Math.random() - .5) * .8; v[i * 3 + 1] = 1.3 + Math.random() * 1.6; v[i * 3 + 2] = (Math.random() - .5) * .8;
          life[i] = 1 + Math.random() * 1.2;
        } else p[i * 3 + 1] = -50;
      } else {
        life[i] -= dt; p[i * 3] += v[i * 3] * dt; p[i * 3 + 1] += v[i * 3 + 1] * dt; p[i * 3 + 2] += v[i * 3 + 2] * dt; v[i * 3 + 1] -= dt * .7;
      }
    }
    pts.geometry.attributes.position.needsUpdate = true;
  }

  function draw(now) {
    if (!root) return;
    const dt = Math.min((now - (last || now)) / 1000, .05); last = now;
    if (mode === 'idle') {                 // closed gift, a slow turn
      root.rotation.set(0, -.35 + Math.sin(now / 1800) * .25, 0);
      lid.position.set(0, 1, 0); lid.rotation.set(0, 0, 0); lid.scale.setScalar(1); lid.visible = true;
      glow.material.opacity = beam.material.opacity = 0; emit(dt, false);
    } else {
      const t = (now - t0) / 1000;
      const shake = t < .55 ? Math.sin(t * 60) * .03 * (t / .55) : 0;
      root.rotation.set(0, -.35 + Math.sin(t * .9) * .12 + shake, shake * .6);
      const k = ease((t - .55) / .9);
      lid.position.set(k * 1.7, 1 + k * 1.5, k * .3); lid.rotation.set(k * .5, k * .6, -k * .9);
      lid.scale.setScalar(1 - ease((t - 1.2) / .8) * .9); lid.visible = lid.scale.x > .12;
      const g = ease((t - .6) / .5);
      glow.material.opacity = g * (.8 + Math.sin(t * 4) * .1); beam.material.opacity = g * .12;
      emit(dt, t > .6 && t < 3.2);
      for (const b of burst) {                          // launched from inside the box, bottom-up
        const u = t - b.at;
        if (u < 0) { b.o.visible = false; continue; }
        if (!b.init) { b.init = true; b.p = new THREE.Vector3((Math.random() - .5) * .6, 1.0, (Math.random() - .5) * .6); b.v = new THREE.Vector3(b.vx, b.vy, b.vz); }
        const step = Math.min(dt, .05);
        b.v.y += (b.v.y > 0 ? -9.2 : (b.v.y < -.55 ? .25 : -.35)) * step * (b.v.y > 0 ? 1 : 1);   // up fast, then drift down slowly
        b.v.x *= 1 - step * .35; b.v.z *= 1 - step * .35;
        b.p.addScaledVector(b.v, step);
        b.o.visible = true; b.o.position.copy(b.p);
        b.o.rotation.x += b.sp.x * step; b.o.rotation.y += b.sp.y * step; b.o.rotation.z += b.sp.z * step * .5;
        const fadeIn = Math.min(u / .15, 1), fadeOut = 1 - ease((u - 5.2) / .9);
        b.o.scale.setScalar(Math.max(.001, fadeIn * fadeOut));
      }
      if (icon) {
        const k2 = ease((t - 1) / 1.3);
        icon.visible = t > 1;
        icon.position.set(0, 1.1 + k2 * 1.55, 0);
        icon.scale.setScalar(icon.userData.base * (.15 + k2 * .85));
        icon.rotation.set(Math.sin(t * .9) * .08, Math.sin(t * .8) * .75, 0);   // sways to show it is solid
        iconGlow.position.copy(icon.position); iconGlow.material.opacity = k2 * .22;
        if (confetti) {
          confetti.visible = t > 1.9 && t < 8;
          if (confetti.visible) {
            for (let i = 0; i < cdata.length; i++) {
              const c = cdata[i], u = Math.max(t - 1.9 - c.d, 0);
              dummy.position.set(c.vx * u, 2.4 + c.vy * u - 1.7 * u * u, c.vz * u);
              dummy.rotation.set(c.rx + u * c.sp, c.ry + u * c.sp * .7, 0); dummy.scale.setScalar(u > 0 ? 1 : 0);
              dummy.updateMatrix(); confetti.setMatrixAt(i, dummy.matrix);
            }
            confetti.instanceMatrix.needsUpdate = true;
          }
        }
      }
    }
    renderer.render(scene, camera);
  }

  function loop(now) { raf = 0; if (reduce || !visible || document.hidden) return; draw(now); raf = requestAnimationFrame(loop); }
  const start = () => { if (!raf && !reduce) raf = requestAnimationFrame(loop); };
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) start(); }).observe(canvas);
  document.addEventListener('visibilitychange', start);

  size();
  return {
    idle(tone = 'burgundy') { mode = 'idle'; build(tone, false); draw(performance.now()); start(); },
    play(tone, inner, isFinal) {
      build(tone, true); setIcon(inner, isFinal); mode = 'open'; t0 = performance.now(); last = 0;
      if (reduce) { t0 = performance.now() - 3200; draw(performance.now()); return; }
      start();
    },
  };
}
