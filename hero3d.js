// Hanging 3D baubles at the sides of the hero. They sway like pendulums and get nudged by the cursor.
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

const COLORS = [
  { c: 0xd9b878, m: 1,  r: .2 },   // champagne gold
  { c: 0x6b1a31, m: .2, r: .25 },  // burgundy
  { c: 0xf3e8d2, m: .1, r: .3 },   // ivory
  { c: 0xf1dba4, m: 1,  r: .16 },  // bright gold
  { c: 0x8a2a4a, m: .3, r: .22 },  // rosewood
];
// [x as fraction of width, string length px, radius px]
const SPEC = [[.04, 250, 30], [.09, 380, 24], [.135, 170, 18], [.945, 270, 30], [.905, 400, 24], [.865, 160, 18]];

export function startHero(canvas, { reduce = false } = {}) {
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  const scene = new THREE.Scene();
  scene.environment = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(), .04).texture;
  const sun = new THREE.DirectionalLight(0xfff0d0, 1.6); sun.position.set(-200, 300, 500); scene.add(sun);
  const cam = new THREE.OrthographicCamera(0, 1, 0, -1, -1000, 1000); cam.position.z = 500;

  const stringMat = new THREE.LineBasicMaterial({ color: 0xa98443 });
  const capMat = new THREE.MeshStandardMaterial({ color: 0xd9b878, metalness: 1, roughness: .25 });
  const balls = SPEC.map(([fx, len, r], i) => {
    const o = COLORS[i % COLORS.length], g = new THREE.Group();
    const ball = new THREE.Mesh(new THREE.SphereGeometry(1, 48, 32), new THREE.MeshPhysicalMaterial({ color: o.c, metalness: o.m, roughness: o.r, clearcoat: 1, clearcoatRoughness: .1 }));
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(.28, .34, .3, 20), capMat);
    const line = new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(), new THREE.Vector3(0, -1, 0)]), stringMat);
    g.add(ball, cap, line); scene.add(g);
    return { g, ball, cap, line, fx, len, r, th: (Math.random() - .5) * .5, w: 0, ph: i };
  });

  let W = 1, H = 1, scale = 1, mx = -1e4, my = 0, vx = 0, last = performance.now(), raf = 0;
  function layout() {
    W = canvas.clientWidth; H = canvas.clientHeight;
    renderer.setSize(W, H, false);
    cam.right = W; cam.top = 0; cam.bottom = -H; cam.updateProjectionMatrix();
    scale = W < 760 ? .6 : 1;
    balls.forEach((b) => {
      const L = b.len * scale, R = b.r * scale;
      b.L = L; b.R = R; b.ball.scale.setScalar(R); b.cap.scale.setScalar(R * .45);
      b.line.scale.set(1, L, 1);
      b.g.position.set(b.fx * W, 0, 0);
      b.ball.position.y = -L - R * .95; b.cap.position.y = -L - R * .08;
      b.line.visible = true; b.hid = W < 560 && b.fx > .1 && b.fx < .9;
      b.g.visible = !b.hid;
    });
  }
  new ResizeObserver(() => { layout(); if (reduce) renderer.render(scene, cam); }).observe(canvas);

  addEventListener('pointermove', (e) => {
    const x = e.clientX, y = e.clientY + scrollY;
    vx = x - mx; mx = x; my = y;
  }, { passive: true });

  function tick(now) {
    const dt = Math.min((now - last) / 1000, .05); last = now;
    if (scrollY < H + 40) {
      balls.forEach((b) => {
        // pendulum + gentle idle breeze + cursor nudge
        const wn = Math.sqrt(900 / (b.L + b.R));
        const breeze = Math.sin(now / 1900 + b.ph * 1.7) * .18 * wn;
        const bx = b.g.position.x, by = -(b.L + b.R);
        if (Math.abs(mx - bx) < 90 + b.R && my < H) b.w += Math.max(-1, Math.min(1, vx / 60)) * .5 * dt * 60 * .05 * (b.L > 250 ? .8 : 1);
        b.w += (-wn * wn * Math.sin(b.th) - 0.35 * b.w + breeze) * dt;
        b.th = Math.max(-.45, Math.min(.45, b.th + b.w * dt));
        b.g.rotation.z = b.th;
        b.ball.rotation.y += dt * .3;
      });
      vx *= .9;
      renderer.render(scene, cam);
    }
    raf = requestAnimationFrame(tick);
  }
  layout();
  if (reduce) { balls.forEach((b, i) => { b.g.rotation.z = (i % 2 ? .05 : -.05); }); renderer.render(scene, cam); return () => {}; }
  raf = requestAnimationFrame(tick);
  return () => cancelAnimationFrame(raf);
}
