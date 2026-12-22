// Shared 3D parts.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

export function bow(s, mat) {                                   // two flat satin loops, a knot and two tails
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

