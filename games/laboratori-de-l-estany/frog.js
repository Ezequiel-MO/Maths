// The scientist of the laboratory: a frog in a white coat, with brass goggles. She breathes, blinks, looks at the finger, jumps for joy,
// ducks when something is about to burst and ends up black with soot. Standing on the ground, looking at +z, about 1.75 tall.
import { THREE, part, bake, SPH, CYL, V, ease } from '../../shared/diorama.js';
import { RM } from '../../shared/util.js';

const CAPS = new THREE.CapsuleGeometry(1, 1.6, 6, 14), TOR = new THREE.TorusGeometry(1, 0.17, 12, 40), SMILE = new THREE.TorusGeometry(1, 0.12, 8, 24, Math.PI).rotateZ(Math.PI), CONE = new THREE.ConeGeometry(1, 1, 20), BIG = new THREE.SphereGeometry(1, 36, 26);
for (const g of [CAPS, TOR, SMILE, CONE, BIG]) g.userData.shared = true;
const std = (c, o) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.5, ...o });
export function makeFrog(E) {
  const green = std(0x4FC463, { roughness: 0.38 }), light = std(0xDDF5B4), white = std(0xF7FBFF, { roughness: 0.75 }), shade = std(0xD4DFEE, { roughness: 0.8 }), brass = std(0xE8B04A, { metalness: 0.9, roughness: 0.25 }), ink = std(0x17142E, { roughness: 0.2 }), red = std(0xFF4F6D), blush = std(0xFF9E8E);
  const root = new THREE.Group(), body = new THREE.Group(), head = new THREE.Group(); root.add(body); body.add(head); head.position.y = 0.92;
  // the coat, turned on a lathe, with its front, its collar, its bow tie and a pocket with two pens
  const coat = new THREE.Mesh(new THREE.LatheGeometry([[0.4, 0.16], [0.43, 0.2], [0.39, 0.45], [0.33, 0.68], [0.24, 0.86], [0.14, 0.92]].map(p => new THREE.Vector2(...p)), 40), white); coat.scale.z = 0.86; coat.castShadow = true; body.add(coat);
  const trunk = new THREE.Group(); body.add(trunk);
  trunk.add(part(BIG, light, [0.19, 0.3, 0.12], [0, 0.62, 0.235]), part(CYL, shade, [0.012, 0.42, 0.012], [0, 0.4, 0.365], [-0.1, 0, 0]));
  for (const y of [0.32, 0.46]) trunk.add(part(SPH, brass, [0.022, 0.022, 0.014], [0.05, y, 0.372 - (y - 0.3) * 0.12]));
  for (const s of [-1, 1]) trunk.add(part(CONE, white, [0.12, 0.3, 0.05], [s * 0.13, 0.76, 0.24], [0.35, 0, s * 2.7]), part(CONE, red, [0.075, 0.15, 0.05], [s * 0.075, 0.83, 0.285], [0, 0, s * 1.571]), part(BIG, green, [0.2, 0.09, 0.27], [s * 0.2, 0.07, 0.1]), part(SPH, green, [0.07, 0.05, 0.09], [s * 0.3, 0.05, 0.31]), part(SPH, green, [0.07, 0.05, 0.09], [s * 0.18, 0.05, 0.35]));
  trunk.add(part(SPH, red, [0.04, 0.045, 0.04], [0, 0.83, 0.3]), part(CYL, shade, [0.07, 0.11, 0.012], [0.21, 0.52, 0.295], [-0.14, 0.5, 0]), part(CYL, red, [0.012, 0.1, 0.012], [0.19, 0.58, 0.315]), part(CYL, std(0x2F7DF0), [0.012, 0.1, 0.012], [0.225, 0.58, 0.3]));
  bake(trunk);
  // the head: wide, with the eyes on top
  const skull = new THREE.Group(); head.add(skull); skull.add(part(BIG, green, [0.47, 0.32, 0.38], [0, 0.22, 0.03]), part(BIG, light, [0.37, 0.15, 0.17], [0, 0.11, 0.245]));
  for (const s of [-1, 1]) skull.add(part(BIG, green, [0.185, 0.185, 0.175], [s * 0.235, 0.47, 0.06]), part(BIG, std(0xffffff, { roughness: 0.15 }), [0.145, 0.145, 0.1], [s * 0.235, 0.48, 0.155]), part(SPH, blush, [0.07, 0.042, 0.03], [s * 0.345, 0.16, 0.315]), part(SPH, ink, [0.012, 0.012, 0.01], [s * 0.05, 0.27, 0.402]), part(TOR, brass, [0.172, 0.172, 0.2], [s * 0.235, 0.485, 0.19]), part(CYL, ink, [0.03, 0.2, 0.05], [s * 0.41, 0.47, 0.02], [1.3, 0, s * 0.25]));
  skull.add(part(CYL, brass, [0.024, 0.13, 0.024], [0, 0.485, 0.215], [0, 0, 1.571])); bake(skull);
  const pupils = [-1, 1].map(s => { const g = new THREE.Group(); g.position.set(s * 0.225, 0.48, 0.245); g.add(part(BIG, ink, [0.078, 0.088, 0.03], [0, 0, 0]), part(SPH, std(0xffffff, { emissive: 0xffffff, emissiveIntensity: 0.6 }), [0.027, 0.03, 0.012], [0.028, 0.034, 0.026]), part(SPH, std(0xffffff, { emissive: 0xffffff, emissiveIntensity: 0.4 }), [0.012, 0.012, 0.01], [-0.028, -0.03, 0.028])); head.add(g); return g; });
  const lids = [-1, 1].map(s => { const l = part(BIG, green, [0.152, 0.152, 0.11], [s * 0.235, 0.485, 0.16]); l.visible = false; head.add(l); return l; });
  const lens = new THREE.MeshPhysicalMaterial({ color: 0x9FE8FF, transparent: true, opacity: 0.16, roughness: 0.03, envMapIntensity: 2.4, depthWrite: false }); for (const s of [-1, 1]) { const l = part(BIG, lens, [0.16, 0.16, 0.035], [s * 0.235, 0.485, 0.27]); l.castShadow = false; l.renderOrder = 5; head.add(l); }
  const mouths = { smile: part(SMILE, std(0x226A35), [0.16, 0.085, 0.09], [0, 0.17, 0.385], [0.1, 0, 0]), open: part(BIG, std(0x7A1F38), [0.13, 0.085, 0.035], [0, 0.115, 0.405], [0.25, 0, 0]), oh: part(BIG, std(0x7A1F38), [0.055, 0.065, 0.03], [0, 0.12, 0.412], [0.25, 0, 0]), sad: part(SMILE, std(0x226A35), [0.12, 0.05, 0.09], [0, 0.09, 0.4], [0.1, 0, Math.PI]) };
  for (const k in mouths) { head.add(mouths[k]); mouths[k].castShadow = false; } mouths.open.add(part(BIG, red, [0.6, 0.45, 0.7], [0, -0.55, 0.35]));
  const mouth = k => { for (const j in mouths) mouths[j].visible = j === k; }; mouth('smile');
  const arms = [-1, 1].map(s => { const a = new THREE.Group(); a.position.set(s * 0.27, 0.76, 0.02); a.add(part(CAPS, white, [0.085, 0.1, 0.085], [0, -0.15, 0]), part(CYL, shade, [0.092, 0.05, 0.092], [0, -0.32, 0]), part(BIG, green, [0.075, 0.075, 0.07], [0, -0.4, 0.01]), part(SPH, green, [0.035, 0.05, 0.035], [-0.05, -0.46, 0.02]), part(SPH, green, [0.035, 0.05, 0.035], [0.05, -0.46, 0.02]), part(SPH, green, [0.035, 0.055, 0.035], [0, -0.48, 0.03])); bake(a); a.rotation.z = s * 0.35; body.add(a); return a; });
  root.traverse(o => { if (o.isMesh) { o.castShadow = o.material !== lens; o.receiveShadow = true; } });

  const st = { mood: 'calm', until: 0, look: null, blink: 2, t: Math.random() * 9, soot: 0, hop: 0 }, tmp = V(0, 0, 0), mats = new Set(); root.traverse(o => { if (o.isMesh && o.material !== lens && !pupils.some(p => p.children.includes(o))) mats.add(o.material); }); const base = [...mats].map(x => [x, x.color.clone()]), COAL = new THREE.Color(0x2A2530);
  const want = { armL: 0.35, armR: 0.35, fwdL: 0, fwdR: 0, y: 0, sq: 1, tilt: 0 }, now = { ...want };
  E.every(dt => {
    if (!root.visible) return; st.t += dt; const t = st.t; if (st.until && t > st.until) { st.until = 0; st.mood = 'calm'; mouth('smile'); }
    Object.assign(want, { armL: 0.35, armR: 0.35, fwdL: 0, fwdR: 0, y: 0, sq: 1 + Math.sin(t * 2.1) * 0.012, tilt: 0 });
    if (st.mood === 'glad') { const j = Math.abs(Math.sin(t * 7)); want.y = j * 0.3; want.sq = 0.94 + j * 0.12; want.armL = want.armR = 2.7 + Math.sin(t * 15) * 0.25; } else if (st.mood === 'duck') { want.y = -0.34; want.sq = 0.86; want.armL = want.armR = 2.35; want.fwdL = want.fwdR = -0.5; } else if (st.mood === 'point') { want.armR = 1.45; want.fwdR = -0.35; want.tilt = -0.08; want.sq += Math.sin(t * 5) * 0.012; } else if (st.mood === 'think') { want.armR = 0.75; want.fwdR = -1.9; want.tilt = 0.14; } else if (st.mood === 'oops') { want.armL = want.armR = 0.95; want.fwdL = want.fwdR = -0.5; want.tilt = Math.sin(t * 9) * 0.05; }
    const k = 1 - Math.exp(-dt * (st.mood === 'glad' ? 26 : 11)); for (const n in want) now[n] += (want[n] - now[n]) * k;
    body.position.y = now.y; body.scale.set(2 - now.sq, now.sq, 2 - now.sq); head.rotation.z = now.tilt; arms[0].rotation.z = -now.armL; arms[1].rotation.z = now.armR; arms[0].rotation.x = now.fwdL; arms[1].rotation.x = now.fwdR;
    // the eyes go to what she looks at, and the head follows a little
    let lx = Math.sin(t * 0.6) * 0.25, ly = Math.sin(t * 0.43) * 0.12; if (st.look) { tmp.copy(st.look); root.worldToLocal(tmp); tmp.y -= 1.4; const d = Math.max(0.6, tmp.z + 0.6); lx = Math.max(-1, Math.min(1, tmp.x / d)); ly = Math.max(-1, Math.min(1, tmp.y / d)); }
    pupils.forEach((p, i) => { p.position.x += ((i ? 1 : -1) * 0.225 + lx * 0.055 - p.position.x) * 0.2; p.position.y += (0.48 + ly * 0.05 - p.position.y) * 0.2; }); head.rotation.y += (lx * 0.45 - head.rotation.y) * 0.1; head.rotation.x += (-ly * 0.2 - head.rotation.x) * 0.1;
    st.blink -= dt; if (st.blink < 0) st.blink = 2 + Math.random() * 3.5; const shut = st.blink < 0.12 || st.mood === 'duck'; lids.forEach(l => { l.visible = shut; }); pupils.forEach(p => { p.visible = !shut; });
  });
  function be(mood, s = 1.6) { st.mood = mood; st.until = s ? st.t + s : 0; mouth(mood === 'glad' ? 'open' : mood === 'oops' ? 'sad' : mood === 'duck' || mood === 'wow' ? 'oh' : 'smile'); }
  // black with soot, and clean again after a while
  function soot() { st.soot = 1; const set = k => base.forEach(([m, c]) => m.color.copy(c).lerp(m.metalness ? c : COAL, k * 0.82)); set(1); setTimeout(() => E.tween(1600, k => set(1 - k), ease), RM ? 600 : 1900); }
  return { root, be, soot, look: p => { st.look = p; }, get mood() { return st.mood; } };
}
