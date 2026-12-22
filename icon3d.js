// Shared 3D helpers: turn the line icons into solid 3D gold sculptures.
import * as THREE from 'three';
import { SVGLoader } from 'three/addons/loaders/SVGLoader.js';

// ---- turn an icon (SVG line drawing) into a 3D gold sculpture: strokes become tubes, fills become extrusions
const loader = new SVGLoader();
export function buildIcon(inner, material) {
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
export function buildStar(material) {
  const sh = new THREE.Shape(), R = .62, r = .27;
  for (let i = 0; i < 10; i++) { const a = Math.PI / 2 + i * Math.PI / 5, rad = i % 2 ? r : R; i ? sh.lineTo(Math.cos(a) * rad, Math.sin(a) * rad) : sh.moveTo(Math.cos(a) * rad, Math.sin(a) * rad); }
  sh.closePath();
  const geo = new THREE.ExtrudeGeometry(sh, { depth: .16, bevelEnabled: true, bevelThickness: .06, bevelSize: .05, bevelSegments: 4 }); geo.center();
  const w = new THREE.Group(); w.add(new THREE.Mesh(geo, material)); w.userData.norm = 1; return w;
}

