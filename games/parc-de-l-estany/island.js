// The island of El parc de l'estany: a green meadow with a beach, in the middle of the pond. The ground is painted (paths, square, clearings),
// the grass and the trees move with the wind, and the far edge has the wood. Here too are the things of the shop the child puts on the grass.
import { THREE, canvasTex, mesh, mat, bake, boxG, SPH, CYL, CONE, V } from '../../shared/diorama.js';
import { RING, makeFrog, part } from './people.js';

export const RX = 22, RZ = 16;
export const shore = (x, z) => { const u = x / RX, v = z / RZ, a = Math.atan2(v, u); return Math.hypot(u, v) / (1 + 0.045 * Math.sin(3 * a + 1) + 0.03 * Math.sin(5 * a + 2.3) + 0.02 * Math.sin(8 * a)); };
// where each attraction stands: x, z, the radius of its clearing (the roller coaster has a long one), where people come to it, and the
// height of its pin over the ground
export const AT = [
  { x: 6.5, z: -7.7, box: [-6.4, 18.4, -12, -3.7], door: [-1.8, -2.9], pin: [6.8, 7.8, -6] }, { x: -9.2, z: 6, r: 3.6, door: [-5.6, 7], pin: [-9.2, 5.4, 6] }, { x: -14.6, z: -2.2, r: 3.4, door: [-11.6, 0.4], pin: [-14.6, 11, -2.2] },
  { x: -4.4, z: 11, r: 2, door: [-2, 11.6], pin: [-4.4, 4, 11] }, { x: 9.6, z: 8, r: 2.9, door: [6.6, 8.2], pin: [9.6, 4.8, 8] }, { x: -8.4, z: -8.8, r: 2.5, door: [-7, -5.8], pin: [-8.4, 11.6, -8.8] },
  { x: 14.8, z: 1.8, r: 2.7, door: [11.8, 2.6], pin: [14.8, 5, 1.8] }, { x: -4.8, z: -2.4, r: 2, door: [-3.6, -0.3], pin: [-4.8, 5.4, -2.4] }, { x: 0, z: 3.6, r: 3.1, door: [0, 7.2], pin: [0, 4.6, 3.6] }
];
export const GATE = [0, 13.3], HUB = [0, 3.6, 3.9]; // the square: its middle and the radius of the walk round it
const inPlot = (x, z, m = 0) => AT.some(a => a.box ? x > a.box[0] - m && x < a.box[1] + m && z > a.box[2] - m && z < a.box[3] + m : Math.hypot(x - a.x, z - a.z) < a.r + m);

const PX = 44, TW = 2112, TH = 1584, uv = (x, z) => [TW / 2 + x * PX, TH / 2 + z * PX];
function paths(g, w) {
  g.lineCap = g.lineJoin = 'round'; g.lineWidth = w * PX;
  const line = p => { g.beginPath(); p.forEach(([x, z], i) => { const [u, v] = uv(x, z); i ? g.lineTo(u, v) : g.moveTo(u, v); }); g.stroke(); }, curve = (a, c, b) => { g.beginPath(); g.moveTo(...uv(...a)); g.quadraticCurveTo(...uv(...c), ...uv(...b)); g.stroke(); };
  line([[0, 15.4], [0, 7]]); curve([-3, 6], [-5, 7.6], [-6.4, 7.2]); curve([-3.4, 2], [-8, 1.4], [-11.6, 0.2]); line([[-1.8, 0.2], [-3.4, -0.6]]); curve([-3.2, 0.6], [-6.2, -2.6], [-7.2, -6.4]);
  curve([0, 0.4], [-0.6, -1.6], [-1.6, -3.4]); curve([3.4, 5], [5, 7.6], [7.4, 8]); curve([3.6, 3], [8, 1.6], [12, 2.4]); line([[0, 11.6], [-2.8, 11.6]]); curve([2, 0.6], [5, -1.6], [8, -2.4]);
  g.beginPath(); g.arc(...uv(HUB[0], HUB[1]), HUB[2] * PX, 0, 7); g.stroke();
}
// a dark picture of where the grass must not grow
function mask() { const c = document.createElement('canvas'); c.width = TW / 4; c.height = TH / 4; const g = c.getContext('2d', { willReadFrequently: true }); g.scale(0.25, 0.25); g.fillStyle = '#fff'; g.fillRect(0, 0, TW, TH); g.strokeStyle = '#000'; paths(g, 1.8); const d = g.getImageData(0, 0, c.width, c.height).data; return (x, z) => { const [u, v] = uv(x, z), i = (Math.floor(v / 4) * c.width + Math.floor(u / 4)) * 4; return d[i] < 128; }; }

/* ---------- the wind ---------- */
export function windy(material, time, k = 0.06) {
  material.onBeforeCompile = s => { s.uniforms.wt = time; s.vertexShader = 'uniform float wt;\n' + s.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
    #ifdef USE_INSTANCING
      vec2 wp = instanceMatrix[3].xz;
    #else
      vec2 wp = modelMatrix[3].xz;
    #endif
    float wk = sin(wt * 1.7 + wp.x * .55 + wp.y * .4) + .5 * sin(wt * 3.3 + wp.x * 1.7); transformed.x += wk * position.y * position.y * ${k.toFixed(3)}; transformed.z += wk * position.y * position.y * ${(k * 0.5).toFixed(3)};`); };
  return material;
}
/* ---------- plants and the things of the shop: each one a single baked shape ---------- */
const m = (c, o) => mat(c, { roughness: 0.62, ...o }), ICO = new THREE.IcosahedronGeometry(1, 2);
{ const p = ICO.attributes.position; for (let i = 0; i < p.count; i++) { const v = V(p.getX(i), p.getY(i), p.getZ(i)), k = 1 + 0.09 * Math.sin(v.x * 7 + 1) * Math.sin(v.y * 6) * Math.cos(v.z * 7); p.setXYZ(i, v.x * k, v.y * k, v.z * k); } ICO.computeVertexNormals(); }
const G = f => { const g = new THREE.Group(); f(g); bake(g); return g; }, geoOf = g => { let x; g.traverse(o => { if (o.isMesh && !x) x = o.geometry; }); return x; };
const PLANT = {
  arbre: (a, b, c) => G(g => { g.add(part(CYL, m(0x8A5A38), [0.1, 0.9, 0.1], [0, 0.45, 0])); for (const [x, y, z, r, k] of [[0, 1.45, 0, 0.72, b], [-0.42, 1.2, 0.12, 0.5, a], [0.44, 1.25, 0.05, 0.52, a], [0.05, 1.9, -0.02, 0.5, c], [0.1, 1.15, 0.4, 0.42, c]]) g.add(part(ICO, m(k), [r, r * 0.92, r], [x, y, z])); }),
  pi: () => G(g => { g.add(part(CYL, m(0x7A4E30), [0.09, 0.6, 0.09], [0, 0.3, 0])); [[0.72, 0.9, 0.85], [0.58, 0.8, 1.35], [0.42, 0.75, 1.85]].forEach(([r, h, y], i) => g.add(part(CONE, m([0x2F8A5B, 0x379A66, 0x48AE74][i]), [r, h, r], [0, y, 0]))); }),
  arbust: () => G(g => { for (const [x, y, z, r, k] of [[0, 0.25, 0, 0.36, 0x3FA65A], [-0.3, 0.18, 0.05, 0.26, 0x56BC66], [0.3, 0.19, 0.03, 0.27, 0x56BC66], [0.05, 0.2, 0.24, 0.24, 0x6CCB70]]) g.add(part(ICO, m(k), [r, r * 0.85, r], [x, y, z])); for (let i = 0; i < 7; i++) g.add(part(SPH, m(0xFF5F7E), [0.045, 0.045, 0.045], [Math.sin(i * 2.4) * 0.3, 0.32 + (i % 3) * 0.07, 0.12 + Math.cos(i * 1.7) * 0.2])); }),
  flors: () => G(g => { for (let i = 0; i < 9; i++) { const a = i * 2.4, r = 0.09 + i * 0.045, x = Math.cos(a) * r, z = Math.sin(a) * r, h = 0.24 + (i % 3) * 0.07, c = [0xFF5F9E, 0xFFC629, 0xFFFFFF, 0xA06BFF, 0xFF7A4A][i % 5]; g.add(part(CYL, m(0x3E9A50), [0.012, h, 0.012], [x, h / 2, z])); for (let k = 0; k < 5; k++) g.add(part(SPH, m(c), [0.045, 0.02, 0.045], [x + Math.cos(k * 1.257) * 0.05, h, z + Math.sin(k * 1.257) * 0.05])); g.add(part(SPH, m(i % 5 === 1 ? 0xFF8A1F : 0xFFD84A), [0.032, 0.03, 0.032], [x, h + 0.015, z])); } })
};
export function shopThing(id, lamps) {
  const g = new THREE.Group();
  if (id === 'arbre') g.add(PLANT.arbre(0x4DB35E, 0x3FA052, 0x74CC6C)); else if (id === 'cirerer') g.add(PLANT.arbre(0xFF9EC4, 0xFF86B4, 0xFFC2DB)); else if (PLANT[id]) g.add(PLANT[id]());
  else if (id === 'fanal') { g.add(G(b => { b.add(part(CYL, m(0x2E3558), [0.14, 0.12, 0.14], [0, 0.06, 0]), part(CYL, m(0x2E3558), [0.035, 1.7, 0.035], [0, 0.85, 0]), part(CONE, m(0x2E3558), [0.2, 0.16, 0.2], [0, 1.98, 0])); })); lamps(g, 0, 1.8, 0, 0.13, 0xFFD890); }
  else if (id === 'banc') g.add(G(b => { for (const y of [0.3, 0.34]) b.add(mesh(boxG(1, 0.05, 0.14, 0, 0.3, (y - 0.32) * 5), m(0xC98548))); b.add(mesh(boxG(1, 0.14, 0.05, 0, 0.52, -0.19), m(0xC98548)), mesh(boxG(1, 0.14, 0.05, 0, 0.7, -0.21), m(0xC98548))); for (const x of [-0.42, 0.42]) b.add(mesh(boxG(0.06, 0.3, 0.36, x, 0.15, 0), m(0x2E3558)), mesh(boxG(0.06, 0.5, 0.05, x, 0.5, -0.23), m(0x2E3558))); }));
  else if (id === 'bandera') g.add(G(b => { b.add(part(CYL, m(0xFFFFFF), [0.03, 2.2, 0.03], [0, 1.1, 0]), part(SPH, m(0xFFC629), [0.07, 0.07, 0.07], [0, 2.24, 0])); for (let i = 0; i < 5; i++) b.add(mesh(boxG(0.17, 0.5 - i * 0.085, 0.03, 0.12 + i * 0.165, 1.9, Math.sin(i) * 0.05), m(i % 2 ? 0xFFFFFF : 0xF0484F))); }));
  else if (id === 'globus') g.add(G(b => { b.add(mesh(boxG(0.3, 0.2, 0.3, 0, 0.1, 0), m(0x9A5CF0))); [[0, 2, 0, 0xF0484F], [-0.32, 1.75, 0.05, 0x2F7DF0], [0.32, 1.78, 0, 0xFFC629], [-0.15, 1.55, 0.25, 0x2FB56A], [0.18, 1.5, 0.22, 0xFF6FB0]].forEach(([x, y, z, c]) => { b.add(part(SPH, m(c, { roughness: 0.62 }), [0.21, 0.25, 0.21], [x, y, z])); const s = part(CYL, m(0xEFEFEF), [0.006, Math.hypot(x, y - 0.4, z), 0.006], [x / 2, (y - 0.05) / 2 + 0.05, z / 2]); s.quaternion.setFromUnitVectors(V(0, 1, 0), V(x, y - 0.2, z).normalize()); b.add(s); }); }));
  else if (id === 'bolet') g.add(G(b => { b.add(part(CYL, m(0xFFF3DE), [0.24, 0.7, 0.24], [0, 0.35, 0]), part(SPH, m(0xF0484F), [0.7, 0.45, 0.7], [0, 0.78, 0]), part(CYL, m(0xFFE6C8), [0.62, 0.05, 0.62], [0, 0.62, 0])); for (let i = 0; i < 7; i++) { const a = i * 0.9; b.add(part(SPH, m(0xFFFFFF), [0.12, 0.07, 0.12], [Math.cos(a) * 0.47, 0.98 - (i % 2) * 0.06, Math.sin(a) * 0.47])); } b.add(part(SPH, m(0xFFFFFF), [0.15, 0.06, 0.15], [0, 1.2, 0])); }));
  else if (id === 'inflable') g.add(G(b => { b.add(mesh(boxG(1.7, 0.35, 1.5, 0, 0.17, 0), m(0x2F7DF0))); for (const [x, z] of [[-0.7, -0.6], [0.7, -0.6], [-0.7, 0.6], [0.7, 0.6]]) b.add(part(CYL, m(0xFFC629), [0.17, 1.2, 0.17], [x, 0.9, z]), part(CONE, m(0xF0484F), [0.27, 0.5, 0.27], [x, 1.72, z])); for (const x of [-0.7, 0.7]) b.add(part(CYL, m(0xFF8A1F), [0.13, 1.2, 0.13], [x, 0.62, 0], [1.571, 0, 0])); b.add(part(CYL, m(0xFF8A1F), [0.13, 1.4, 0.13], [0, 0.62, -0.6], [0, 0, 1.571]), part(CYL, m(0x2FB56A), [0.13, 1.4, 0.13], [0, 0.9, -0.6], [0, 0, 1.571])); }));
  else if (id === 'granota') { g.add(G(b => { b.add(part(CYL, m(0xE9E2D2), [0.42, 0.3, 0.42], [0, 0.15, 0]), part(CYL, m(0xFFFFFF), [0.47, 0.06, 0.47], [0, 0.32, 0])); })); const f = makeFrog(true); f.position.y = 0.35; f.scale.setScalar(1.1); g.add(f); }
  else if (id === 'coet') g.add(G(b => { b.add(part(CYL, m(0xFFFFFF), [0.3, 1.3, 0.3], [0, 1, 0]), part(CONE, m(0xF0484F), [0.3, 0.6, 0.3], [0, 1.95, 0]), part(RING, m(0xFFC629), [0.15, 0.15, 0.15], [0, 1.25, 0.29]), part(SPH, m(0x58D8FF), [0.13, 0.13, 0.05], [0, 1.25, 0.28])); for (let i = 0; i < 3; i++) { const a = i * 2.094 + 1.571, f = mesh(boxG(0.4, 0.55, 0.06, 0.42, 0.42, 0), m(0xF0484F)); f.rotation.y = a; b.add(f); } }));
  g.traverse(o => { if (o.isMesh) o.castShadow = true; }); return g;
}

/* ---------- the island ---------- */
export function island(E, lamps) {
  const { scene, time } = E, noGrass = mask();
  const tex = canvasTex(TW, TH, g => {
    const gr = g.createLinearGradient(0, 0, 0, TH); gr.addColorStop(0, '#5DB765'); gr.addColorStop(1, '#86D26C'); g.fillStyle = gr; g.fillRect(0, 0, TW, TH);
    for (let i = 0; i < 260; i++) { const x = Math.random() * TW, y = Math.random() * TH, r = 40 + Math.random() * 130, q = g.createRadialGradient(x, y, 0, x, y, r), c = i % 2 ? '165,225,110' : '58,150,84'; q.addColorStop(0, `rgba(${c},0.28)`); q.addColorStop(1, `rgba(${c},0)`); g.fillStyle = q; g.fillRect(x - r, y - r, r * 2, r * 2); }
    // the sand of the beach follows the shore
    g.beginPath(); g.rect(0, 0, TW, TH); for (let i = 0; i <= 200; i++) { const a = i / 200 * 6.2832, k = 0.9 * (1 + 0.045 * Math.sin(3 * a + 1) + 0.03 * Math.sin(5 * a + 2.3) + 0.02 * Math.sin(8 * a)) + 0.008 * Math.sin(a * 23); const [u, v] = uv(Math.cos(a) * RX * k, Math.sin(a) * RZ * k); i ? g.lineTo(u, v) : g.moveTo(u, v); } g.fillStyle = '#F6DFAE'; g.shadowColor = '#A9D47A'; g.shadowBlur = 24; g.fill('evenodd'); g.shadowBlur = 0;
    for (const a of AT) { g.fillStyle = 'rgba(232,205,150,0.55)'; if (a.box) { const [u, v] = uv(a.box[0], a.box[2]); g.beginPath(); g.roundRect(u, v, (a.box[1] - a.box[0]) * PX, (a.box[3] - a.box[2]) * PX, 110); g.globalAlpha = 0.4; g.fill(); g.globalAlpha = 1; } else { g.beginPath(); g.arc(...uv(a.x, a.z), a.r * PX, 0, 7); g.fill(); } }
    g.strokeStyle = '#D9B47E'; paths(g, 1.5); g.strokeStyle = '#F7E3BC'; paths(g, 1.26);
    g.save(); g.globalCompositeOperation = 'source-atop'; for (let i = 0; i < 4200; i++) { const x = (Math.random() - 0.5) * 40, z = (Math.random() - 0.5) * 30; if (!noGrass(x, z)) continue; const [u, v] = uv(x, z); g.fillStyle = i % 2 ? 'rgba(190,150,100,0.35)' : 'rgba(255,250,232,0.55)'; g.beginPath(); g.ellipse(u, v, 3 + Math.random() * 5, 2 + Math.random() * 3, Math.random() * 3, 0, 7); g.fill(); } g.restore();
    // the paving of the square
    const [cu, cv] = uv(HUB[0], HUB[1]); for (let r = 3; r >= 0; r--) for (let i = 0, n = 10 + r * 7; i < n; i++) { g.fillStyle = ['#FFE9C6', '#F9D7A6', '#FFD9B8', '#F3E2C6'][(i + r) % 4]; g.beginPath(); g.arc(cu, cv, (r + 1) * 0.78 * PX - 2, (i + 0.04) / n * 6.2832, (i + 0.96) / n * 6.2832); g.arc(cu, cv, r * 0.78 * PX + 2, (i + 0.96) / n * 6.2832, (i + 0.04) / n * 6.2832, true); g.fill(); }
  });
  tex.anisotropy = 8;
  // the ground: rings from the middle to under the water
  const rs = [0, 0.3, 0.6, 0.8, 0.88, 0.93, 0.97, 1.01, 1.06, 1.14, 1.3], ys = [0, 0, 0, 0, 0, -0.04, -0.16, -0.36, -0.7, -1.3, -2.6], NA = 128, pos = [], tuv = [], idx = [];
  rs.forEach((r, j) => { for (let i = 0; i <= NA; i++) { const a = i / NA * 6.2832, k = r * (1 + 0.045 * Math.sin(3 * a + 1) + 0.03 * Math.sin(5 * a + 2.3) + 0.02 * Math.sin(8 * a)), x = Math.cos(a) * RX * k, z = Math.sin(a) * RZ * k; pos.push(x, ys[j], z); const [u, v] = uv(x, z); tuv.push(u / TW, 1 - v / TH); if (j && i < NA) { const p = (j - 1) * (NA + 1) + i, q = p + NA + 1; idx.push(p, p + 1, q, p + 1, q + 1, q); } } });
  const gg = new THREE.BufferGeometry(); gg.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); gg.setAttribute('uv', new THREE.Float32BufferAttribute(tuv, 2)); gg.setIndex(idx); gg.computeVertexNormals();
  const ground = new THREE.Mesh(gg, new THREE.MeshStandardMaterial({ map: tex, roughness: 0.95 })); ground.receiveShadow = true; scene.add(ground);

  /* grass and flowers */
  const blade = (() => { const p = [], c = [], nn = []; for (let i = 0; i < 5; i++) { const a = i * 1.26, x = Math.cos(a) * 0.07, z = Math.sin(a) * 0.07, h = 0.17 + (i % 3) * 0.05, w = 0.028, dx = Math.sin(a) * w, dz = -Math.cos(a) * w; p.push(x - dx, 0, z - dz, x + dx, 0, z + dz, x * 1.9, h, z * 1.9); c.push(0.11, 0.42, 0.13, 0.11, 0.42, 0.13, 0.3, 0.66, 0.16); for (let k = 0; k < 3; k++) nn.push(0, 1, 0); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nn, 3)); return g; })();
  const O = new THREE.Object3D(), NG = 3400, tufts = new THREE.InstancedMesh(blade, windy(new THREE.MeshStandardMaterial({ vertexColors: true, side: THREE.DoubleSide, roughness: 0.9 }), time, 1.1), NG); let n = 0;
  for (let i = 0; i < 26000 && n < NG; i++) { const x = (Math.random() - 0.5) * 2 * RX, z = (Math.random() - 0.5) * 2 * RZ; if (shore(x, z) > 0.88 || noGrass(x, z) || AT.some(a => !a.box && Math.hypot(x - a.x, z - a.z) < a.r)) continue; O.position.set(x, 0, z); O.rotation.y = Math.random() * 6; O.scale.setScalar(0.6 + Math.random() * 0.75); O.updateMatrix(); tufts.setMatrixAt(n++, O.matrix); }
  tufts.count = n; tufts.receiveShadow = true; scene.add(tufts); E.onQuality(q => { tufts.count = [Math.floor(n * 0.3), Math.floor(n * 0.6), n, n][q]; });
  /* the wood round the edge, with room at the front to see */
  const kinds = [[PLANT.arbre(0x4DB35E, 0x3FA052, 0x74CC6C), 0.07], [PLANT.pi(), 0.04], [PLANT.arbre(0xFF9EC4, 0xFF86B4, 0xFFC2DB), 0.07], [PLANT.arbust(), 0.03], [PLANT.flors(), 0.3]].map(([g, k]) => ({ geo: geoOf(g), mat: windy(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.75 }), time, k * 0.35), at: [] }));
  const rnd = (() => { let s = 7; return () => (s = (s * 16807) % 2147483647) / 2147483647; })();
  for (let i = 0; i < 900; i++) { const a = rnd() * 6.2832, k = 0.7 + rnd() * 0.17, x = Math.cos(a) * RX * k, z = Math.sin(a) * RZ * k; if (noGrass(x, z) || inPlot(x, z, 1.1)) continue; const back = z < 2, kd = back ? (rnd() < 0.42 ? 0 : rnd() < 0.55 ? 1 : rnd() < 0.5 ? 2 : 3) : rnd() < 0.5 ? 3 : 4, gap = kd < 3 ? 1.5 : 0.9; if (kinds.some(q => q.at.some(p => Math.hypot(p[0] - x, p[1] - z) < gap))) continue; if (kinds[kd].at.length < 26) kinds[kd].at.push([x, z, (kd < 3 ? 0.95 : 0.8) + rnd() * 0.6, rnd() * 6]); }
  for (const K of kinds) { const im = new THREE.InstancedMesh(K.geo, K.mat, K.at.length); K.at.forEach(([x, z, s, r], i) => { O.position.set(x, 0, z); O.rotation.y = r; O.scale.setScalar(s); O.updateMatrix(); im.setMatrixAt(i, O.matrix); }); im.castShadow = im.receiveShadow = true; scene.add(im); }
  /* rocks and lily pads in the water */
  const pads = [], rocks = new THREE.Group();
  for (let i = 0; i < 46; i++) { const a = i * 2.39, k = 1.18 + (i % 7) * 0.09, x = Math.cos(a) * RX * k, z = Math.sin(a) * RZ * k; pads.push([x, z, 0.45 + (i % 4) * 0.22, i]); if (i % 4 === 0) rocks.add(part(ICO, m(0xA9A39A), [0.5 + (i % 3) * 0.2, 0.4, 0.45], [Math.cos(a + 0.4) * RX * 1.03, -0.4, Math.sin(a + 0.4) * RZ * 1.04])); }
  bake(rocks); scene.add(rocks);
  const padG = new THREE.CylinderGeometry(1, 1, 0.06, 26, 1, false, 0.25, 5.85), padI = new THREE.InstancedMesh(padG, new THREE.MeshStandardMaterial({ color: 0x4DB862, roughness: 0.55, side: THREE.DoubleSide }), pads.length); padI.receiveShadow = true; scene.add(padI);
  const lily = new THREE.Group(); for (let r = 0; r < 2; r++) for (let i = 0; i < 7; i++) { const a = (i + r / 2) / 7 * 6.2832; lily.add(part(SPH, m(r ? 0xFFE3F0 : 0xFF9CC8), [0.06, 0.2 - r * 0.05, 0.03], [Math.cos(a) * (0.16 - r * 0.07), 0.13 + r * 0.05, Math.sin(a) * (0.16 - r * 0.07)], [Math.sin(a) * 0.7, -a, -Math.cos(a) * 0.7])); } lily.add(part(SPH, m(0xFFD84A), [0.06, 0.06, 0.06], [0, 0.17, 0])); bake(lily);
  const lilies = pads.filter(p => p[3] % 3 === 0), lilyI = new THREE.InstancedMesh(geoOf(lily), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.6 }), lilies.length); scene.add(lilyI);
  const float = t => { const y = i => -0.4 + Math.sin(t * 1.1 + i) * 0.025; pads.forEach(([x, z, r, i], j) => { O.position.set(x, y(i), z); O.rotation.set(Math.sin(t + i) * 0.02, i, 0); O.scale.set(r, 1, r); O.updateMatrix(); padI.setMatrixAt(j, O.matrix); }); lilies.forEach(([x, z, r, i], j) => { O.position.set(x, y(i) + 0.03, z); O.rotation.set(0, i, 0); O.scale.setScalar(1.3 + r * 0.6); O.updateMatrix(); lilyI.setMatrixAt(j, O.matrix); }); padI.instanceMatrix.needsUpdate = lilyI.instanceMatrix.needsUpdate = true; };
  float(0); let ft = 0; E.every((dt, t) => { if ((ft += dt) > 0.05) { ft = 0; float(t); } });

  /* the gate, with its sign; and the jetty the visitors come by */
  const gate = new THREE.Group(); gate.position.set(GATE[0], 0, GATE[1]); scene.add(gate);
  for (const s of [-1, 1]) { for (let i = 0; i < 6; i++) gate.add(part(CYL, m(i % 2 ? 0xFFF6E6 : 0xF0484F), [0.2, 0.45, 0.2], [s * 1.7, 0.22 + i * 0.45, 0])); gate.add(part(SPH, m(0xFFC629), [0.28, 0.28, 0.28], [s * 1.7, 2.92, 0]), part(CYL, m(0xFFC629), [0.27, 0.12, 0.27], [s * 1.7, 0.06, 0])); }
  for (let i = 0; i < 9; i++) gate.add(mesh(boxG(1.7, 0.07, 0.4, 0, -0.06, 1.5 + i * 0.48), m(i % 2 ? 0xC98F58 : 0xB97F4B)));
  for (const s of [-1, 1]) for (const z of [2.2, 5.2]) gate.add(part(CYL, m(0x8A5A38), [0.08, 1, 0.08], [s * 0.85, -0.2, z]));
  bake(gate);
  const signT = canvasTex(1024, 256, (g, w, h) => { g.fillStyle = '#3A2A8C'; g.beginPath(); g.roundRect(10, 10, w - 20, h - 20, 90); g.fill(); g.lineWidth = 14; g.strokeStyle = '#FFC629'; g.stroke(); g.font = '800 112px "Baloo 2", system-ui, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = 18; g.strokeStyle = '#F0484F'; g.lineJoin = 'round'; g.strokeText("Parc de l'estany", w / 2, h / 2 + 12, w - 110); g.fillStyle = '#FFF8E8'; g.fillText("Parc de l'estany", w / 2, h / 2 + 12, w - 110); });
  const sign = new THREE.Mesh(new THREE.BoxGeometry(3.7, 0.92, 0.14), [0, 1, 2, 3, 4, 5].map(i => i === 4 || i === 5 ? new THREE.MeshStandardMaterial({ map: signT, emissiveMap: signT, emissive: 0xffffff, emissiveIntensity: 0.25, roughness: 0.5, transparent: true }) : m(0x3A2A8C))); sign.material.forEach((x, i) => { if (i < 4) { sign.material[i] = new THREE.MeshStandardMaterial({ visible: false }); } }); sign.position.set(GATE[0], 3.05, GATE[1]); sign.castShadow = true; scene.add(sign);
  for (const [x, z] of [[-1.5, 9.4], [1.5, 9.4], [-4.6, 3.6], [4.6, 3.6], [-3, -0.9], [2.6, -1.2]]) { const L = shopThing('fanal', lamps); L.position.set(x, 0, z); scene.add(L); }
  // whether the child may put a thing at x, z
  const free = (x, z) => shore(x, z) < 0.87 && !noGrass(x, z) && !inPlot(x, z, 0.45) && Math.hypot(x, z - 13.3) > 2.4;
  return { free, ground };
}
