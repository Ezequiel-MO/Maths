// The park as a whole: the island, its nine attractions, the plots still to build, the visitors who stroll, the frog who shows the way and
// what the child has put on the grass. main.js says what the progress is and what happens; everything seen is here.
import { THREE, hasGL, mesh, mat, bake, boxG, canvasTex, SPH, CYL, CONE, V, easeOut } from '../../shared/diorama.js';
import { RM } from '../../shared/util.js';
import { engine } from './engine.js';
import { island, shopThing, AT, HUB, GATE } from './island.js';
import { kit, rides } from './rides.js';
import { makePerson, makeFrog, stepPerson, walk, turnTo, RING, part } from './people.js';
import { SHOP, stepsOf, built, done, next } from './logic.js';

const m = (c, o) => mat(c, { roughness: 0.6, ...o }), pickA = a => a[Math.floor(Math.random() * a.length)];
// what each new step puts round an attraction
export const EXTRA = ['', 'banderes de colors', 'flors', 'fanals', 'globus', "una estrella d'or"];

export function park(canvas) {
  if (!hasGL()) return null;
  try { return build(canvas); } catch (e) { console.error('parc 3D:', e); return null; }
}
function build(canvas) {
  const E = engine(canvas), { scene, tween } = E, K = kit(E);
  const L = island(E, (g, ...a) => K.lamps(g, ...a)), lampsFixed = scene.children.filter(o => o.isGroup && o.children.some(c => c.isSprite)), front = scene.children.filter(o => Math.abs(o.position.z - GATE[1]) < 0.01), A = rides(E, K);
  const MAP = () => { const tall = E.size.w < E.size.h; return { t: [tall ? 0 : 0.4, 1.4, tall ? 0.6 : 0.2], az: 0, el: tall ? 42 : 34, w: tall ? 15.8 : 20.5, h: tall ? 13 : 11.2 }; };
  // what stands in the way of an attraction seen from the front is taken away while it is on
  const BLOCK = { 0: [3, 4, 6, 8], 2: [1], 5: [0, 1, 3, 7], 7: [1, 3], 8: [3, 7] };

  // trees, flags, flowers, lamps... stand by the dozen: what the park holds is an empty group for each one, and all those of a kind are drawn at once
  const bulk = new Map();
  function thing(id) {
    if (!bulk.has(id)) { const q = shopThing(id, () => {}), ms = []; q.updateMatrixWorld(true); q.traverse(o => { if (!o.isMesh) return; const x = new THREE.InstancedMesh(o.geometry.clone().applyMatrix4(o.matrixWorld), o.material, 130); x.castShadow = x.receiveShadow = true; x.frustumCulled = false; x.count = 0; scene.add(x); ms.push(x); }); bulk.set(id, { ms, list: [], key: '' }); }
    const g = new THREE.Group(); g.userData.id = id; scene.add(g); bulk.get(id).list.push(g); if (id === 'fanal') K.lamps(g, 0, 1.8, 0, 0.13, 0xFFD890); return g;
  }
  function drop(g) { const l = bulk.get(g.userData.id).list; l.splice(l.indexOf(g), 1); scene.remove(g); }
  function lay() { for (const b of bulk.values()) { const on = b.list.filter(g => g.visible), key = on.map(g => `${g.position.x},${g.position.y.toFixed(3)},${g.position.z},${g.scale.x.toFixed(3)}`).join(); if (key === b.key) continue; b.key = key; on.forEach((g, i) => { g.updateMatrix(); for (const x of b.ms) x.setMatrixAt(i, g.matrix); }); for (const x of b.ms) { x.count = on.length; x.instanceMatrix.needsUpdate = true; } } }

  /* ---------- the plots still to build ---------- */
  const sites = AT.map((a, i) => {
    const g = new THREE.Group(), b = new THREE.Group(), x = i ? a.x : 6.6, z = i ? a.z : -6; g.position.set(x, 0, z); scene.add(g); g.add(b); const r = i ? a.r * 0.72 : 3;
    for (let k = 0; k < 10; k++) { const t = k / 10 * 6.283 + 0.31; b.add(mesh(boxG(0.09, 0.62, 0.09).rotateY(-t).translate(Math.cos(t) * r, 0.31, Math.sin(t) * r), m(0xFFFFFF)), mesh(boxG(r * 0.55, 0.12, 0.05).rotateY(-t + Math.PI / 2 - 0.314).translate(Math.cos(t + 0.314) * r * 0.96, 0.46, Math.sin(t + 0.314) * r * 0.96), m(k % 2 ? 0xFF8A1F : 0xFFFFFF))); }
    b.add(mesh(boxG(0.7, 0.55, 0.7, -r * 0.35, 0.27, -0.3).rotateY(0.3), m(0xD9A05F)), mesh(boxG(0.5, 0.42, 0.5, -r * 0.35 + 0.1, 0.76, -0.2), m(0xC98B4B)), part(CONE, m(0xFF8A1F), [0.2, 0.55, 0.2], [r * 0.42, 0.28, r * 0.35]), part(CYL, m(0xFFFFFF), [0.13, 0.1, 0.13], [r * 0.42, 0.3, r * 0.35]), part(CYL, m(0x8A5A38), [0.07, 1.3, 0.07], [0.35, 0.65, 0]), mesh(boxG(1.5, 0.95, 0.09, 0.35, 1.5, 0.05), m(0xE8B878)));
    bake(b); const q = canvasTex(256, 160, c => { c.fillStyle = '#FFF3DA'; c.beginPath(); c.roundRect(8, 8, 240, 144, 26); c.fill(); c.font = '800 118px "Baloo 2", system-ui'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#F0484F'; c.fillText('?', 128, 90); }); const s = new THREE.Mesh(new THREE.PlaneGeometry(1.36, 0.82), new THREE.MeshStandardMaterial({ map: q, transparent: true, roughness: 0.8 })); s.position.set(0.35, 1.5, 0.11); g.add(s); return g;
  });
  /* ---------- what the steps add round an attraction ---------- */
  const spots = AT.map((a, i) => i ? [0, 1, 2, 3, 4, 5].map(k => { const t = [2.5, 0.64, 3.4, -0.26, 4.1, -0.96][k]; return [a.x + Math.cos(t) * a.r * 1.02, a.z + Math.sin(t) * a.r * 1.02]; }) : [[3.3, -3.4], [1.2, -3.5], [15.6, -3.6], [5.4, -3.5], [9.6, -3.5], [12.8, -3.5]]);
  const TOPS = [[-2.7, 3.7, -4.7], [-9.2, 5.6, 6], [-14.6, 5.3, -1], [-4.4, 5, 10.55], [9.6, 3.2, 7.2], [-8.4, 11.4, -8.8], [14.8, 0, 1.8], [-4.8, 5.4, -2.4], [0, 0, 3.6]];
  const extras = AT.map((a, i) => { const at = (id, k) => { const g = thing(id); g.position.set(spots[i][k][0], 0, spots[i][k][1]); return g; }; const G = [[], [at('bandera', 0), at('bandera', 1)], [at('flors', 2), at('flors', 3), at('flors', 4), at('flors', 5)], [at('fanal', 4), at('fanal', 5)], [at('globus', 2), at('globus', 3)], []]; const st = new THREE.Shape(); for (let k = 0; k < 10; k++) { const r = k % 2 ? 0.24 : 0.55, t = Math.PI / 2 + k * Math.PI / 5; k ? st.lineTo(Math.cos(t) * r, Math.sin(t) * r) : st.moveTo(Math.cos(t) * r, Math.sin(t) * r); } const s = new THREE.Mesh(new THREE.ExtrudeGeometry(st, { depth: 0.14, bevelEnabled: true, bevelSize: 0.05, bevelThickness: 0.05, bevelSegments: 2 }), new THREE.MeshStandardMaterial({ color: 0xFFC629, metalness: 0.55, roughness: 0.25, emissive: 0xFF9A00, emissiveIntensity: 0.5 })); const p = TOPS[i]; s.position.set(p[0], p[1] || 4.6, p[2]); s.castShadow = true; scene.add(s); G[5].push(s); G.flat().forEach(x => { x.visible = false; }); return G; });

  /* ---------- who is about ---------- */
  const frog = makeFrog(); frog.scale.setScalar(1.15); scene.add(frog); let frogHop = 1, frogAt = V(0, 0, 9), frogGlad = 0;
  const VIA = { 5: [[-7.3, -2.2]], 2: [], 6: [] }, crowd = []; let who = [], playing = -1;
  const door = i => i < 0 ? [GATE[0], 14.6] : AT[i].door;
  function route(from, to) {
    const p = [], a = door(from), b = door(to), ang = q => Math.atan2(q[1] - HUB[1], q[0] - HUB[0]), v1 = VIA[from] || [], v2 = VIA[to] || []; p.push(...v1); const s = ang(v1[0] || a), e = ang(v2[0] || b); let d = Math.atan2(Math.sin(e - s), Math.cos(e - s)); const n = Math.max(1, Math.ceil(Math.abs(d) / 0.5)); for (let k = 0; k <= n; k++) { const t = s + d * k / n; p.push([HUB[0] + Math.cos(t) * HUB[2], HUB[1] + Math.sin(t) * HUB[2]]); } p.push(...v2, [b[0] + (Math.random() - 0.5) * 1.6, b[1] + (Math.random() - 0.5) * 0.9]); return p;
  }
  function stroll(c) { if (c.off) return; const to = who.length ? pickA(who.concat(-1)) : -1; walk(c.p, route(c.at, to), 1.1 + Math.random() * 0.6).then(() => { if (c.off) return; c.at = to; if (to >= 0) c.p.userData.face = Math.atan2(AT[to].x - c.p.position.x, AT[to].z - c.p.position.z); if (Math.random() < 0.5) c.p.userData.glad = 1 + Math.random(); c.wait = 2 + Math.random() * 6; }); }
  function people(n) { while (crowd.length > n) { const c = crowd.pop(); c.off = true; scene.remove(c.p); } while (crowd.length < n) { const kid = Math.random() < 0.6, p = makePerson({ girl: Math.random() < 0.5, old: !kid && Math.random() < 0.3 }); p.scale.setScalar(kid ? 0.82 : 1.12); const at = who.length ? pickA(who.concat(-1)) : -1, d = door(at); p.position.set(d[0] + (Math.random() - 0.5) * 2, 0, d[1] + (Math.random() - 0.5) * 1.4); scene.add(p); const c = { p, at, wait: Math.random() * 5 }; crowd.push(c); } }
  // the visitor of a round: comes from from to at (points of the ground), looking at the child
  let guest = null;
  function come(from, at, s = 1.15, o = {}) { bye(); const p = makePerson({ girl: Math.random() < 0.5, arms: true, ...o }); p.scale.setScalar(s); p.position.set(from[0], 0, from[1]); scene.add(p); guest = p; return walk(p, [at], 2.6).then(() => { p.userData.face = 0; }); }
  function bye(to) { const p = guest; guest = null; if (!p) return; if (!to) { scene.remove(p); return; } walk(p, [to], 2.6).then(() => scene.remove(p)); }

  /* ---------- the things of the child ---------- */
  const things = []; const markM = new THREE.MeshBasicMaterial({ color: 0x3CF08A, transparent: true, opacity: 0.85, depthTest: false }), mark = part(RING, markM, [0.6, 0.6, 0.3], [0, 0.08, 0], [1.571, 0, 0]); mark.castShadow = false; mark.renderOrder = 9; mark.visible = false; scene.add(mark);
  function put([id, x, z], anim) { const g = thing(id); g.position.set(x, 0, z); g.rotation.y = id === 'inflable' || id === 'banc' ? Math.atan2(-x, 4 - z) * 0.5 : (x * 7 + z * 3) % 6 * (id === 'bandera' ? 0 : 0.3); things.push({ g, x, z }); if (anim) { tween(480, k => { g.scale.setScalar(Math.max(0.01, k)); g.position.y = (1 - k) * 1.6; }, k => k < 0.7 ? k / 0.7 * 1.14 : 1.14 - 0.14 * (k - 0.7) / 0.3); E.sparkle(V(x, 0.4, z), 16, 0xFFE08A, { power: 2.4 }); } }
  const canPut = (x, z, big) => L.free(x, z) && !things.some(t => Math.hypot(t.x - x, t.z - z) < (big ? 1.3 : 0.75));

  /* ---------- the state of the park ---------- */
  let P = null;
  function state(p) {
    P = p; who = []; A.forEach((a, i) => { const b = built(p, i); if (i !== playing) a.root.visible = b; sites[i].visible = !b && i !== playing; if (b) who.push(i); const n = stepsOf(p, i); extras[i].forEach((g, k) => g.forEach(x => { x.visible = x.userData.want = k > 0 && n > k; })); });
    if (built(p, 0) && playing !== 0) { A[0].set(p.via, true); A[0].mode(); } if (playing !== 1) { A[1].paint(p.cavs); A[1].flags(null); A[1].roof(built(p, 1)); } rest(-1);
    people(Math.min(E.Q > 1 ? 20 : 12, 2 + Math.round(done(p) * 0.8))); const nx = next(p); frogTo(nx ? nx[0] : -1);
  }
  function frogTo(i) { const d = i < 0 ? [1.6, 9.5] : i === 0 ? [2.6, -3] : [AT[i].x + (AT[i].r + 0.3) * 0.55, AT[i].z + (AT[i].r + 0.3) * 0.84]; frogAt = V(d[0], 0, d[1]); }
  // every attraction but on goes back to what it does by itself
  function rest(on) {
    A.forEach((a, i) => { if (i === on) return; const [via, cav, sin, taq, piz, tor, cub, rul, fon] = A;
      if (i === 0) { via.mode(); via.run(P ? built(P, 0) : false); if (P) via.set(P.via); } else if (i === 1) { cav.flags(null); cav.run(true); if (P) cav.paint(P.cavs); cav.roof(true); } else if (i === 2) { sin.rings(false); sin.sector(); sin.mark(0); sin.run(true); } else if (i === 3) { taq.stock({}); taq.led(P ? String(P.visitants).replace(/\B(?=(\d{3})+(?!\d))/g, '.') : '0', 'VISITANTS'); }
      else if (i === 4) { piz.cones(0); piz.build(8); } else if (i === 5) { tor.mes(false); tor.run(true); } else if (i === 6) { cub.solids(false); cub.ghost(null); cub.plan(null); cub.yellow(null); cub.set([3, 1, 3, 1, 0, 1, 2, 1, 2]); cub.roofs(true); } else if (i === 7) { rul.set(['vermell', 'groc', 'blau', 'verd', 'vermell', 'lila', 'blau', 'taronja']); rul.run(true); } else fon.off(); });
  }
  // an attraction on stage: alone in the picture, with nothing before it
  function stage(i) {
    playing = i; rest(i); A[i].root.visible = true; sites[i].visible = false; for (const g of front) g.visible = i !== 8 && i !== 3; A[2].names(i === 2); for (let k = 0; k < 9; k++) if (k !== i && P && built(P, k)) A[k].root.visible = !(BLOCK[i] || []).includes(k);
    extras.forEach((g, j) => g.flat().forEach(x => { if (j === i || (BLOCK[i] || []).includes(j)) x.visible = x.userData.want = false; }));
  }
  function clearWay() {
    const v = E.view, on = playing >= 0 && v && v !== mapView; const inWay = o => { if (!on) return false; const az = (v.az || 0) * Math.PI / 180, dx = o.x - v.t[0], dz = o.z - v.t[2], al = dx * Math.sin(az) + dz * Math.cos(az), ac = Math.abs(dx * Math.cos(az) - dz * Math.sin(az)); return al > -1.2 && ac < Math.max(1.6, v.w * 1.05); };
    for (const t of things) t.g.visible = !inWay(t); for (const g of lampsFixed) g.visible = !inWay(g.position); if (P) sites.forEach((g, i) => { g.visible = !built(P, i) && i !== playing && !inWay(g.position); }); for (const c of crowd) c.p.visible = !inWay(c.p.position); for (const g of extras.flat(2)) if (g.userData.want) g.visible = !inWay(g.position); frog.visible = !on;
  }
  let mapView = null;
  function map(o) { playing = -1; for (const g of front) g.visible = true; A[2].names(true); bye(); mapView = MAP(); if (P) state(P); return E.go(mapView, o); }
  const near = i => { A[2].names(true); return E.go(A[i].close); };
  // the attraction just built comes down from the sky, piece by piece
  function reveal(i) {
    const r = A[i].root, c = V(i ? AT[i].x : 6.6, 1.4, i ? AT[i].z : -5); E.confetti(c.clone().add(V(0, 2.2, 0)), 130, 1.15); E.sparkle(c, 50, 0xFFE08A, { power: 5, s: 0.26 }); E.shake(0.5);
    if (i === 0) return tween(900, k => { r.scale.y = Math.max(0.02, k); }, k => k < 0.7 ? k / 0.7 * 1.12 : 1.12 - 0.12 * (k - 0.7) / 0.3);
    return Promise.all(r.children.slice(0, 14).map((x, n) => { const y = x.position.y; return tween(620 + n * 45, k => { const q = Math.max(0, (k * (620 + n * 45) - n * 45) / 620); x.position.y = y + (1 - Math.min(1, q * 1.35)) * 5 + (q > 0.74 ? Math.sin((q - 0.74) / 0.26 * Math.PI) * 0.14 : 0); }, k => k).then(() => { x.position.y = y; }); }));
  }
  function upgrade(i, k) { const g = extras[i][k] || []; g.forEach((x, n) => { x.visible = x.userData.want = true; const s = x.scale.x; tween(560 + n * 130, q => x.scale.setScalar(Math.max(0.01, s * q)), q => q < 0.7 ? q / 0.7 * 1.2 : 1.2 - 0.2 * (q - 0.7) / 0.3); E.sparkle(V(x.position.x, 1, x.position.z), 20, 0xFFE08A, { power: 3 }); }); }

  /* ---------- the loop ---------- */
  E.every((dt, t) => {
    for (const c of crowd) { if (!stepPerson(c.p, dt) && c.wait > 0) { c.wait -= dt; if (c.wait <= 0) stroll(c); } }
    if (guest) stepPerson(guest, dt); for (const p of A[5].people) stepPerson(p, dt);
    // the frog hops to where the next thing to do is, and there she jumps for attention
    { const f = frog.userData, dx = frogAt.x - frog.position.x, dz = frogAt.z - frog.position.z, d = Math.hypot(dx, dz); f.t += dt; if (d > 0.15) { const s = Math.min(d, dt * (d > 8 ? 9 : 5)); frog.position.x += dx / d * s; frog.position.z += dz / d * s; turnTo(frog, Math.atan2(dx, dz), dt * 10); f.body.position.y = Math.abs(Math.sin(f.t * 7)) * 0.7; } else { turnTo(frog, 0, dt * 6); const q = Math.sin(f.t * 4.2), up = frogGlad > 0 || Math.sin(f.t * 0.9) > 0 ? Math.max(0, q) : 0; f.body.position.y = up * 0.42; f.body.scale.set(1 - up * 0.05, 1 + up * 0.08, 1 - up * 0.05); if (frogGlad > 0) frogGlad -= dt; } }
    for (const g of extras) if (g[5][0].visible) g[5][0].rotation.y = t * 1.4;
    if (mark.visible) { const k = 0.6 + Math.sin(t * 6) * 0.05; mark.scale.set(k, k, 0.3); } clearWay(); lay();
  });
  // a portrait of each thing of the shop, on its button
  function portraits(cs) { const r = new THREE.WebGLRenderer({ alpha: true, antialias: true, preserveDrawingBuffer: true }), sc = new THREE.Scene(), cam = new THREE.PerspectiveCamera(28, 132 / 112, 0.1, 50), sun = new THREE.DirectionalLight(0xffffff, 2.6); r.setSize(132, 112, false); r.toneMapping = THREE.ACESFilmicToneMapping; sun.position.set(-3, 5, 6); sc.add(sun, new THREE.HemisphereLight(0xE8F0FF, 0x9A8A6A, 1.7)); for (const c of cs) { const g = shopThing(c.dataset.pic, (par, x, y, z, q, col) => { par.add(new THREE.Mesh(SPH, new THREE.MeshBasicMaterial({ color: col })).translateX(x).translateY(y).translateZ(z)); par.children.at(-1).scale.setScalar(q); }); sc.add(g); const b = new THREE.Box3().setFromObject(g), h = Math.max(b.max.y, (b.max.x - b.min.x) * 0.9); cam.position.set(h * 0.7, h * 0.95, h * 2.35); cam.lookAt(0, h * 0.48, 0); r.render(sc, cam); c.getContext('2d').drawImage(r.domElement, 0, 0); sc.remove(g); } r.dispose(); r.forceContextLoss(); }
  mapView = MAP(); E.start(); E.go(mapView, { instant: true });
  addEventListener('resize', () => { if (playing < 0 && !E.ride) { mapView = MAP(); E.go(mapView, { instant: true }); } });
  return { E, A, AT, portraits, state, map, near, stage, reveal, upgrade, rest, come, bye, glad() { if (guest) guest.userData.glad = 1.4; frogGlad = 2; }, get guest() { return guest; }, give() { const g = guest; guest = null; if (g) scene.remove(g); return g; }, go: (v, o) => E.go(v, o), get playing() { return playing; },
    pin: i => V(AT[i].pin[0], P && built(P, i) ? AT[i].pin[1] : 3, AT[i].pin[2]), site: i => sites[i], things, put, canPut, mark(x, z, ok) { mark.visible = x != null; if (x != null) { mark.position.set(x, 0.08, z); markM.color.set(ok ? 0x3CF08A : 0xFF4F5E); } }, setThings(l) { while (things.length) drop(things.pop().g); l.forEach(d => put(d)); }, take(i) { const [t] = things.splice(i, 1); tween(260, k => t.g.scale.setScalar(Math.max(0.01, 1 - k))).then(() => drop(t.g)); } };
}
