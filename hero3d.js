// Hanging 3D baubles at the sides of the hero. They hang still.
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
// string length and radius per bauble; they hang from anchor points on the garland (see decor.js)
const SPEC = [[0, 120, 26], [0, 170, 20], [0, 90, 17], [0, 120, 26], [0, 170, 20], [0, 90, 17]];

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
    scale = W < 700 ? .7 : 1;
    balls.forEach((b, i) => {
      const L = b.len * scale, R = b.r * scale;
      b.L = L; b.R = R; b.ball.scale.setScalar(R); b.cap.scale.setScalar(R * .45);
      b.line.scale.set(1, L, 1);
      const a = (window.GARLAND_ANCHORS || [])[i];
      b.g.position.set(a ? a.x : 0, a ? -a.y : 0, 0);
      b.ball.position.y = -L - R * .95; b.cap.position.y = -L - R * .08;
      b.g.visible = !!a;
    });
  }
  new ResizeObserver(() => { layout(); draw(); }).observe(canvas);
  addEventListener('garland:update', () => { layout(); draw(); });

  // Baubles simply hang: a tiny fixed tilt each, rendered on load and on resize only.
  const TILT = [-.03, .025, -.015, .03, -.025, .02];
  const draw = () => { balls.forEach((b, i) => { b.g.rotation.z = TILT[i % TILT.length]; }); renderer.render(scene, cam); };
  layout(); draw();
  return () => {};
}
