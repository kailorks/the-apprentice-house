// Cold window-shapes on the floor along the outside walls. They light nothing; they only show how dark the rest is.
import * as THREE from '../../vendor/three.module.min.js';

let pane;
function paneLight() {
  if (pane) return pane;
  const cv = document.createElement('canvas'), g = cv.getContext('2d');
  cv.width = 128;
  cv.height = 192;
  const fade = g.createLinearGradient(0, 0, 0, 192);
  fade.addColorStop(0, 'rgba(150,185,210,.85)');
  fade.addColorStop(1, 'rgba(150,185,210,0)');
  g.fillStyle = fade;
  for (let i = 0; i < 2; i++) for (let j = 0; j < 3; j++) g.fillRect(8 + i * 58, 6 + j * 62, 52, 55);
  return (pane = new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(cv), transparent: true, opacity: 0.4, blending: THREE.AdditiveBlending, depthWrite: false }));
}

export function moonlight(house, chance) {
  const all = new THREE.Group();
  for (const r of house.rooms) {
    const north = r.z0 < 0.1, south = r.z1 > house.depth - 0.1;
    if (!(north || south) || r.passage) continue;
    const n = r.x1 - r.x0 > 5.4 ? 2 : 1;
    for (let i = 0; i < n; i++) {
      const g = new THREE.PlaneGeometry(1.15, 2.3), lean = 0.5;
      g.rotateX(-Math.PI / 2);
      const p = g.attributes.position;
      for (let k = 0; k < p.count; k++) p.setX(k, p.getX(k) + p.getZ(k) * lean);
      const m = new THREE.Mesh(g, paneLight());
      if (south) m.scale.z = -1;
      m.position.set(r.x0 + ((i + 1) * (r.x1 - r.x0)) / (n + 1) + chance.between(-0.4, 0.4), 0.02, north ? r.z0 + 1.45 : r.z1 - 1.45);
      all.add(m);
    }
  }
  return all;
}
