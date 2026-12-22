// The little objects that burst out of the gift, as 3D models.
import * as THREE from 'three';

// ---- realistic little objects that burst out of the box (all real 3D, physically shaded)
const PALETTE = [0xd9b878, 0x7a1f3d, 0xf3e8d2, 0xb04a68, 0xa98443];
function stripedTexture() {
  const c = document.createElement('canvas'); c.width = 64; c.height = 8; const g = c.getContext('2d');
  g.fillStyle = '#f6efe2'; g.fillRect(0, 0, 64, 8); g.fillStyle = '#b3122f'; g.fillRect(0, 0, 32, 8);
  const t = new THREE.CanvasTexture(c); t.wrapS = THREE.RepeatWrapping; t.repeat.set(16, 1); t.colorSpace = THREE.SRGBColorSpace; return t;
}
export function makeBauble(i) {
  const g = new THREE.Group(), col = PALETTE[i % PALETTE.length];
  g.add(new THREE.Mesh(new THREE.SphereGeometry(.24, 40, 28), new THREE.MeshPhysicalMaterial({ color: col, metalness: col === 0xd9b878 || col === 0xa98443 ? 1 : .15, roughness: .16, clearcoat: 1, clearcoatRoughness: .05 })));
  const cap = new THREE.Mesh(new THREE.CylinderGeometry(.07, .085, .09, 16), new THREE.MeshStandardMaterial({ color: 0xd9b878, metalness: 1, roughness: .25 })); cap.position.y = .27; g.add(cap);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(.035, .008, 8, 16), cap.material); ring.position.y = .34; g.add(ring);
  return g;
}
export function makeStarObj() {
  const sh = new THREE.Shape(), R = .3, r = .13;
  for (let i = 0; i < 10; i++) { const a = Math.PI / 2 + i * Math.PI / 5, rad = i % 2 ? r : R; i ? sh.lineTo(Math.cos(a) * rad, Math.sin(a) * rad) : sh.moveTo(Math.cos(a) * rad, Math.sin(a) * rad); }
  sh.closePath();
  const geo = new THREE.ExtrudeGeometry(sh, { depth: .07, bevelEnabled: true, bevelThickness: .03, bevelSize: .025, bevelSegments: 3 }); geo.center();
  const g = new THREE.Group(); g.add(new THREE.Mesh(geo, new THREE.MeshPhysicalMaterial({ color: 0xe0b455, metalness: 1, roughness: .2, clearcoat: .8 }))); return g;
}
export function makeCurl(i) {                                   // a curling satin ribbon: a real strip with two sides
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
export function makeCane() {
  const path = new THREE.CurvePath();
  path.add(new THREE.LineCurve3(new THREE.Vector3(0, -.5, 0), new THREE.Vector3(0, .35, 0)));
  path.add(new THREE.CubicBezierCurve3(new THREE.Vector3(0, .35, 0), new THREE.Vector3(0, .62, 0), new THREE.Vector3(.36, .62, 0), new THREE.Vector3(.36, .38, 0)));
  const g = new THREE.Group(); g.add(new THREE.Mesh(new THREE.TubeGeometry(path, 90, .075, 14, false), new THREE.MeshPhysicalMaterial({ map: stripedTexture(), roughness: .25, clearcoat: 1, clearcoatRoughness: .08 })));
  g.scale.setScalar(.85); return g;
}
export const TONES = {
  burgundy: { body: 0x43101f, ribbon: 0xd9b878 },
  ivory:    { body: 0xf3e8d2, ribbon: 0x6b1a31 },
  gold:     { body: 0xd9b878, ribbon: 0x4d0e23 },
};
