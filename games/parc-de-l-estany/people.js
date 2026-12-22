// Who lives in El parc de l'estany: the children and the grown-ups who visit it, and the frog who runs it. All of them drawn with the same
// few round shapes, about one unit tall, looking at +z, and baked into as few pieces as they need to walk and wave.
import { THREE, part as whole, mat, bake, SPH, CYL, CONE } from '../../shared/diorama.js';
// a small ball or stick needs few sides: a bed of flowers with full spheres costs more triangles than a roller coaster
const BALL = [new THREE.SphereGeometry(1, 7, 5), new THREE.SphereGeometry(1, 14, 9)], STICK = new THREE.CylinderGeometry(1, 1, 1, 7); for (const g of [...BALL, STICK]) g.userData.shared = true;
export const part = (g, mt, s, ...o) => { const r = Array.isArray(s) ? Math.max(...s) : 1, w = Array.isArray(s) ? Math.max(s[0], s[2]) : 1; return whole(g === SPH ? r < 0.11 ? BALL[0] : r < 0.36 ? BALL[1] : g : g === CYL && w < 0.08 ? STICK : g, mt, s, ...o); };

const SKIN = [0xFFDCC2, 0xF0BC95, 0xCB9066, 0x9C6644, 0x6E472E], HAIR = [0x2B1D16, 0x5A3A22, 0x94592B, 0xE3B062, 0xBF4C2A, 0x141414], TOPS = [0xF0484F, 0x2F7DF0, 0xFFC629, 0x2FB56A, 0x9A5CF0, 0xFF8A1F, 0xFF6FB0, 0x25B8C4], LEGS = [0x2B3A67, 0x3B4A5A, 0x6B4A8A, 0x7A5A3A, 0x275E5E];
const CAPS = new THREE.CapsuleGeometry(1, 1.4, 4, 10), DOME = new THREE.SphereGeometry(1, 20, 10, 0, 6.2832, 0, 1.75), SMILE = new THREE.TorusGeometry(1, 0.2, 6, 14, Math.PI).rotateZ(Math.PI), RING = new THREE.TorusGeometry(1, 0.22, 8, 20);
const m = c => mat(c, { roughness: 0.62 }), any = a => a[Math.floor(Math.random() * a.length)];
export { CAPS, RING };

// o: { girl, old, arms: true gives arms that can wave (one more pair of pieces), skin, top, hair }
export function makePerson(o = {}) {
  const g = new THREE.Group(), body = new THREE.Group(), skin = m(o.skin ?? any(SKIN)), top = m(o.top ?? any(TOPS)), hair = m(o.old ? 0xEDEAE2 : o.hair ?? any(HAIR)), leg = m(any(LEGS)), shoe = m(any([0xFFFFFF, 0xF0484F, 0x2A2540]));
  g.add(body);
  const legs = [-1, 1].map(s => { const L = new THREE.Group(); L.position.set(s * 0.075, 0.27, 0); L.add(part(CYL, leg, [0.062, 0.2, 0.062], [0, -0.1, 0]), part(SPH, shoe, [0.07, 0.052, 0.1], [0, -0.22, 0.025])); bake(L); L.userData.keep = true; body.add(L); return L; });
  body.add(part(CAPS, top, [0.15, 0.105, 0.125], [0, 0.4, 0]), part(CYL, leg, [0.135, 0.07, 0.115], [0, 0.275, 0]));
  if (o.girl && Math.random() < 0.6) body.add(part(CONE, top, [0.21, 0.24, 0.2], [0, 0.31, 0]));
  const arms = [-1, 1].map(s => { const A = new THREE.Group(); A.position.set(s * 0.155, 0.5, 0); A.add(part(CAPS, top, [0.044, 0.042, 0.044], [0, -0.06, 0]), part(CYL, skin, [0.034, 0.08, 0.034], [0, -0.145, 0]), part(SPH, skin, [0.045, 0.045, 0.045], [0, -0.195, 0])); A.rotation.z = s * 0.24; if (o.arms) { bake(A); A.userData.keep = true; } body.add(A); return A; });
  const hy = 0.755; // the middle of the head
  body.add(part(SPH, skin, [0.205, 0.195, 0.19], [0, hy, 0]), part(SPH, skin, [0.03, 0.026, 0.03], [0, hy - 0.025, 0.19]));
  for (const s of [-1, 1]) body.add(part(SPH, skin, [0.035, 0.045, 0.03], [s * 0.2, hy - 0.01, 0]), part(SPH, m(0x1B1420), [0.028, 0.038, 0.018], [s * 0.072, hy + 0.02, 0.178]), part(SPH, m(0xFFFFFF), [0.01, 0.012, 0.008], [s * 0.072 + 0.01, hy + 0.036, 0.194]), part(SPH, m(0xFF9A8C), [0.034, 0.02, 0.012], [s * 0.118, hy - 0.045, 0.155]));
  body.add(part(SMILE, m(0x8A2F2A), [0.042, 0.036, 0.04], [0, hy - 0.06, 0.18]));
  body.add(part(DOME, hair, [0.218, 0.2, 0.205], [0, hy + 0.035, -0.02], [-0.32, 0, 0]));
  if (o.girl) { const k = Math.floor(Math.random() * 3); if (k === 0) for (const s of [-1, 1]) body.add(part(SPH, hair, [0.07, 0.13, 0.07], [s * 0.225, hy - 0.07, -0.06], [0, 0, s * 0.3])); else if (k === 1) body.add(part(SPH, hair, [0.18, 0.24, 0.09], [0, hy - 0.12, -0.13])); else body.add(part(SPH, hair, [0.09, 0.09, 0.09], [0, hy + 0.2, -0.09])); }
  else if (!o.old) for (const [x, z, r] of [[-0.08, 0.13, 0.3], [0.03, 0.15, -0.1], [0.11, 0.12, -0.4]]) body.add(part(SPH, hair, [0.06, 0.038, 0.04], [x, hy + 0.15, z], [0, 0, r]));
  if (!o.girl && Math.random() < 0.3) { const c = m(any(TOPS)); body.add(part(DOME, c, [0.225, 0.19, 0.215], [0, hy + 0.07, -0.01]), part(CYL, c, [0.12, 0.016, 0.1], [0, hy + 0.085, 0.2])); }
  if (Math.random() < 0.35) body.add(part(SPH, m(any(TOPS)), [0.11, 0.13, 0.07], [0, 0.44, -0.15]));
  bake(body);
  g.userData = { body, legs, arms: o.arms ? arms : null, t: Math.random() * 9, path: [], speed: 1.4, res: null };
  return g;
}
// the frog who runs the park, in a top hat; gold: her statue
export function makeFrog(gold) {
  const g = new THREE.Group(), body = new THREE.Group(), M = c => gold ? mat(0xFFC93C, { metalness: 0.85, roughness: 0.28 }) : m(c), green = M(0x58C25E), belly = M(0xE6F7C8), red = M(0xF0484F), ink = M(0x241E3C); g.add(body);
  body.add(part(SPH, green, [0.3, 0.26, 0.26], [0, 0.29, 0]), part(SPH, belly, [0.23, 0.2, 0.12], [0, 0.26, 0.17]), part(SPH, green, [0.33, 0.21, 0.26], [0, 0.6, 0.02]), part(SPH, belly, [0.27, 0.1, 0.12], [0, 0.53, 0.18]));
  for (const s of [-1, 1]) { body.add(part(SPH, green, [0.2, 0.11, 0.24], [s * 0.26, 0.12, 0.02]), part(SPH, green, [0.12, 0.035, 0.16], [s * 0.3, 0.035, 0.2]), part(CAPS, green, [0.05, 0.075, 0.05], [s * 0.3, 0.33, 0.1], [0.5, 0, s * 0.4]), part(SPH, green, [0.105, 0.105, 0.1], [s * 0.18, 0.79, 0.05]), part(SPH, M(0xFFFFFF), [0.08, 0.08, 0.05], [s * 0.18, 0.8, 0.115]), part(SPH, ink, [0.042, 0.052, 0.03], [s * 0.17, 0.8, 0.152]), part(CONE, red, [0.07, 0.13, 0.04], [s * 0.075, 0.42, 0.265], [0, 0, s * 1.57]), part(SPH, M(0xFF9A8C), [0.05, 0.03, 0.02], [s * 0.24, 0.58, 0.22])); }
  body.add(part(SMILE, M(0x2C6B34), [0.16, 0.09, 0.08], [0, 0.6, 0.235]), part(CYL, ink, [0.21, 0.025, 0.21], [0, 0.85, -0.03]), part(CYL, ink, [0.135, 0.22, 0.135], [0, 0.96, -0.03]), part(CYL, red, [0.139, 0.05, 0.139], [0, 0.885, -0.03]));
  bake(body); g.userData = { body, t: 0 }; return g;
}

// one step of whoever walks: along path (points on the ground), swinging the legs; true while it moves
export function stepPerson(a, dt) {
  const u = a.userData; u.t += dt;
  const p = u.path[0];
  if (p) {
    const dx = p.x - a.position.x, dz = p.z - a.position.z, d = Math.hypot(dx, dz), s = u.speed * dt;
    if (d <= s) { a.position.x = p.x; a.position.z = p.z; u.path.shift(); if (!u.path.length) { const r = u.res; u.res = null; r?.(); } }
    else { a.position.x += dx / d * s; a.position.z += dz / d * s; turnTo(a, Math.atan2(dx, dz), dt * 9); }
    const w = Math.sin(u.t * 11) * 0.65; u.legs[0].rotation.x = w; u.legs[1].rotation.x = -w; u.body.position.y = Math.abs(Math.cos(u.t * 11)) * 0.035; if (u.arms) { u.arms[0].rotation.x = -w; u.arms[1].rotation.x = w; }
    return true;
  }
  for (const l of u.legs) l.rotation.x *= 0.8;
  // glad: it hops and throws its arms up; otherwise it breathes
  if (u.glad > 0) { u.glad -= dt; u.body.position.y = Math.abs(Math.sin(u.t * 7)) * 0.22; if (u.arms) u.arms.forEach((A, i) => { A.rotation.x = 0; A.rotation.z = (i ? 1 : -1) * (2.5 + Math.sin(u.t * 14) * 0.25); }); }
  else { u.body.position.y *= 0.8; u.body.scale.y = 1 + Math.sin(u.t * 2.2) * 0.012; if (u.arms) u.arms.forEach((A, i) => { A.rotation.x *= 0.85; A.rotation.z += ((i ? 1 : -1) * 0.24 - A.rotation.z) * 0.15; }); if (u.face != null) turnTo(a, u.face, dt * 7); }
  return false;
}
export function turnTo(a, want, k) { const d = Math.atan2(Math.sin(want - a.rotation.y), Math.cos(want - a.rotation.y)); a.rotation.y += d * Math.min(1, k); }
export function walk(a, pts, speed = 1.4) { a.userData.path = pts.map(([x, z]) => ({ x, z })); a.userData.speed = speed; a.userData.face = null; a.userData.res?.(); return new Promise(r => { a.userData.res = r; }); }
