// 3D gift reveal (Three.js). Loaded lazily by app.js; if WebGL is missing it throws and the CSS fallback is used.
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

const TONES = {
  burgundy: { body: 0x5e1429, ribbon: 0xd9b878, inner: 0xd9b878 },
  ivory:    { body: 0xf3e8d2, ribbon: 0x6b1a31, inner: 0xd9b878 },
  gold:     { body: 0xd9b878, ribbon: 0x4d0e23, inner: 0xfff0c4 },
};

function glowTexture() {
  const c = document.createElement('canvas'); c.width = c.height = 128;
  const g = c.getContext('2d'), r = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  r.addColorStop(0, 'rgba(255,250,225,1)'); r.addColorStop(.35, 'rgba(255,225,150,.55)'); r.addColorStop(1, 'rgba(255,210,120,0)');
  g.fillStyle = r; g.fillRect(0, 0, 128, 128);
  return new THREE.CanvasTexture(c);
}
const ease = (t) => 1 - Math.pow(1 - Math.min(Math.max(t, 0), 1), 3);

export function createGiftStage(canvas, { reduce = false } = {}) {
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  const scene = new THREE.Scene();
  const pm = new THREE.PMREMGenerator(renderer);
  scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture;
  const camera = new THREE.PerspectiveCamera(32, 1, .1, 50);
  camera.position.set(0, 3.1, 6.6); camera.lookAt(0, 1.55, 0);
  const key = new THREE.DirectionalLight(0xfff0d0, 2.2); key.position.set(3, 6, 4); scene.add(key);

  const glowTex = glowTexture();
  let root, lid, glow, beam, pts, star, starGlow, confetti, cdata, final = false, raf = 0, t0 = 0, state = null;
  const dummy = new THREE.Object3D();

  function size() {
    const w = canvas.clientWidth || 320, h = canvas.clientHeight || 230;
    renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix();
  }
  new ResizeObserver(size).observe(canvas);

  function build(tone) {
    if (root) { scene.remove(root); root.traverse((o) => { o.geometry?.dispose?.(); }); }
    const T = TONES[tone] || TONES.burgundy;
    const mBody = new THREE.MeshPhysicalMaterial({ color: T.body, roughness: .42, clearcoat: .7, clearcoatRoughness: .3, metalness: tone === 'gold' ? .9 : 0 });
    const mRib = new THREE.MeshPhysicalMaterial({ color: T.ribbon, metalness: tone === 'ivory' ? .1 : 1, roughness: tone === 'ivory' ? .4 : .26, clearcoat: .4 });
    root = new THREE.Group(); scene.add(root);
    const box = (w, h, d, m, y) => { const o = new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 4, .04), m); o.position.y = y; return o; };
    const body = new THREE.Group(); root.add(body);
    body.add(box(1.5, 1, 1.5, mBody, .5), box(.28, 1.02, 1.54, mRib, .5), box(1.54, 1.02, .28, mRib, .5));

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

    // door 24: a gold star rises out of the box, then confetti
    final = tone === 'gold';
    star = confetti = starGlow = null;
    if (final) {
      const sh = new THREE.Shape(), R = .62, r = .27;
      for (let i = 0; i < 10; i++) {
        const a = Math.PI / 2 + i * Math.PI / 5, rad = i % 2 ? r : R;
        i ? sh.lineTo(Math.cos(a) * rad, Math.sin(a) * rad) : sh.moveTo(Math.cos(a) * rad, Math.sin(a) * rad);
      }
      sh.closePath();
      const geo = new THREE.ExtrudeGeometry(sh, { depth: .16, bevelEnabled: true, bevelThickness: .06, bevelSize: .05, bevelSegments: 4 });
      geo.center();
      star = new THREE.Mesh(geo, new THREE.MeshPhysicalMaterial({ color: 0xf1dba4, metalness: 1, roughness: .18, clearcoat: 1, emissive: 0x6a4a10, emissiveIntensity: .45 }));
      star.visible = false; scene.add(star);
      starGlow = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false }));
      starGlow.scale.set(2.4, 2.4, 1); scene.add(starGlow);
      const N = 90; confetti = new THREE.InstancedMesh(new THREE.BoxGeometry(.09, .16, .012), new THREE.MeshStandardMaterial({ metalness: .6, roughness: .35 }), N);
      const cols = [0xd9b878, 0xf1dba4, 0xf8f1e4, 0x8a2a4a, 0xa98443].map((c) => new THREE.Color(c));
      cdata = [];
      for (let i = 0; i < N; i++) {
        confetti.setColorAt(i, cols[i % cols.length]);
        cdata.push({ x: 0, y: 2.6, z: 0, vx: (Math.random() - .5) * 4.2, vy: 1.2 + Math.random() * 3.2, vz: (Math.random() - .5) * 2, rx: Math.random() * 6, ry: Math.random() * 6, sp: 3 + Math.random() * 6, d: Math.random() * .45 });
      }
      confetti.visible = false; scene.add(confetti);
    }

    // sparkles
    if (pts) { scene.remove(pts); pts.geometry.dispose(); }
    const N = 90, pos = new Float32Array(N * 3);
    pts = new THREE.Points(new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(pos, 3)),
      new THREE.PointsMaterial({ map: glowTex, size: .34, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, color: 0xffe9b0 }));
    pts.userData = { v: new Float32Array(N * 3), life: new Float32Array(N).fill(-1), N };
    scene.add(pts);
  }

  function emit(dt, on) {
    const { v, life, N } = pts.userData, p = pts.geometry.attributes.position.array;
    for (let i = 0; i < N; i++) {
      if (life[i] <= 0) {
        if (on && Math.random() < dt * 18) {
          p[i * 3] = (Math.random() - .5) * 1.1; p[i * 3 + 1] = 1.1; p[i * 3 + 2] = (Math.random() - .5) * 1.1;
          v[i * 3] = (Math.random() - .5) * .8; v[i * 3 + 1] = 1.3 + Math.random() * 1.6; v[i * 3 + 2] = (Math.random() - .5) * .8;
          life[i] = 1 + Math.random() * 1.2;
        } else { p[i * 3 + 1] = -50; }
      } else {
        life[i] -= dt; p[i * 3] += v[i * 3] * dt; p[i * 3 + 1] += v[i * 3 + 1] * dt; p[i * 3 + 2] += v[i * 3 + 2] * dt; v[i * 3 + 1] -= dt * .7;
      }
    }
    pts.geometry.attributes.position.needsUpdate = true;
  }

  function frame(t, dt) {
    const shake = t < .55 ? Math.sin(t * 60) * .03 * (t / .55) : 0;
    root.rotation.y = -.35 + Math.sin(t * .9) * .12 + shake;
    root.rotation.z = shake * .6;
    const k = ease((t - .55) / .9);        // lid flight
    lid.position.set(k * 1.7, 1 + k * 1.5, k * .3);
    lid.rotation.set(k * .5, k * .6, -k * .9);
    lid.scale.setScalar(1 - ease((t - 1.2) / .8) * .9);
    lid.visible = lid.scale.x > .12;
    const g = ease((t - .6) / .5);
    glow.material.opacity = g * (.8 + Math.sin(t * 4) * .1);
    beam.material.opacity = g * .28;
    emit(dt, t > .6 && t < 3.2);
    if (final) {
      const k2 = ease((t - 1) / 1.3);
      star.visible = t > 1;
      star.position.set(0, 1.1 + k2 * 1.3 + Math.sin(t * 2) * .04, 0);
      star.scale.setScalar(.15 + k2 * .85);
      star.rotation.set(0, t * 1.5, Math.sin(t * 1.2) * .08);
      starGlow.position.copy(star.position); starGlow.material.opacity = k2 * (.55 + Math.sin(t * 3) * .12);
      confetti.visible = t > 1.9;
      if (confetti.visible) for (let i = 0; i < cdata.length; i++) {
        const c = cdata[i], u = Math.max(t - 1.9 - c.d, 0);
        dummy.position.set(c.vx * u, 2.4 + c.vy * u - 1.7 * u * u, c.vz * u);
        dummy.rotation.set(c.rx + u * c.sp, c.ry + u * c.sp * .7, 0);
        dummy.scale.setScalar(u > 0 ? 1 : 0);
        dummy.updateMatrix(); confetti.setMatrixAt(i, dummy.matrix);
      }
      if (confetti.visible) confetti.instanceMatrix.needsUpdate = true;
    }
    renderer.render(scene, camera);
  }

  function loop(now) {
    const t = (now - t0) / 1000, dt = Math.min((now - (loop.last || now)) / 1000, .05); loop.last = now;
    frame(t, dt);
    if (state) raf = requestAnimationFrame(loop);
  }

  return {
    play(tone = 'burgundy') {
      cancelAnimationFrame(raf); size(); build(tone); state = true; loop.last = 0;
      if (reduce) { frame(final ? 2.4 : 3, .016); state = false; return; }
      t0 = performance.now(); raf = requestAnimationFrame(loop);
    },
    stop() { state = null; cancelAnimationFrame(raf); },
  };
}
