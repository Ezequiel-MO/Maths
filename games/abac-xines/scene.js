// The place where the abacus stands: a wooden table by the pond, with paper lanterns, a branch of blossom and the mountains behind. One canvas for the
// whole page. What is behind is painted by its own camera; the abacus (board.js) goes in front, and fit() puts it exactly over a box of the page.
import { THREE, canvasTex, glowTex, part, mat, bake, SPH, CYL, CONE, V, hasGL } from '../../shared/diorama.js';
import { RM, rand } from '../../shared/util.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

const C = x => new THREE.Color(x), FOV = 24, TILT = 7 * Math.PI / 180;
// the light of each circle: the jade morning, the golden evening and the violet night
const MOODS = [
  { top: C(0x3FA7C9), low: C(0xFFF0CC), sun: C(0xFFF6DA), hill: C(0x5FAE9B), water: C(0x4FB7B4), glow: 0.35, star: 0 },
  { top: C(0x6E4FA8), low: C(0xFFC07A), sun: C(0xFFE3A6), hill: C(0x9A5E8E), water: C(0xD98A86), glow: 0.8, star: 0.15 },
  { top: C(0x141B4F), low: C(0x7A5FC0), sun: C(0xEAF0FF), hill: C(0x2C2F7A), water: C(0x2E4C94), glow: 1, star: 1 }
];
export function place(canvas) {
  let renderer = null; try { if (hasGL()) renderer = new THREE.WebGLRenderer({ canvas, antialias: true }); } catch (e) { /* no 3D here: board.js paints flat beads */ }
  if (!renderer) return { flat: true, project: null, fit() {}, mood() {}, burst() {}, celebrate() {}, tween: (ms, f) => { f(1); return Promise.resolve(); }, every() {} };
  renderer.toneMapping = THREE.NeutralToneMapping; renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap; renderer.autoClear = false;
  const every = [], tw = []; let W = 1, H = 1, time = 0;
  const tween = (ms, step, e = k => k) => RM || !ms ? (step(1), Promise.resolve()) : new Promise(res => tw.push({ t0: performance.now(), ms, step, e, res }));

  /* ---------- behind ---------- */
  const back = new THREE.Scene(), bcam = new THREE.PerspectiveCamera(40, 1, 0.1, 60); bcam.position.z = 12;
  const U = { t: { value: 0 }, asp: { value: 1 }, star: { value: 0 } }; for (const k of ['top', 'low', 'sun', 'hill', 'water']) U[k] = { value: MOODS[0][k].clone() };
  const sky = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, uniforms: U, vertexShader: 'varying vec2 u; void main(){ u = uv; gl_Position = vec4(position.xy, 0., 1.); }',
    fragmentShader: `varying vec2 u; uniform float t, asp, star; uniform vec3 top, low, sun, hill, water;
      float h1(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      float ridge(float x, float s){ return .5 * sin(x * 2.3 + s) + .3 * sin(x * 5.1 + s * 2.) + .14 * sin(x * 11. + s * 3.) + .05 * sin(x * 27. + s); }
      vec3 view(vec2 p){ vec3 c = mix(low, top, smoothstep(.0, .62, p.y)); vec2 q = vec2((p.x - .62) * asp, p.y - .3); float r = length(q);
        c += sun * (smoothstep(.095, .088, r) * .75 + .3 * exp(-r * 4.5)); vec2 g = floor(vec2(p.x * asp, p.y) * 90.); c += star * step(.9965, h1(g)) * (.5 + .5 * sin(t * 2. + h1(g + 3.) * 40.)) * smoothstep(.12, .4, p.y);
        c = mix(c, vec3(1.), .32 * smoothstep(.1, .5, sin(p.x * 5. + t * .02 + sin(p.y * 40.) * .4)) * smoothstep(.05, 0., abs(p.y - .4 - .02 * sin(p.x * 9.))));
        float x = p.x * asp; for (int i = 0; i < 3; i++) { float f = float(i), y = .2 - f * .062 + ridge(x * (1. + f * .5) + f * 3.7, f * 2.1) * (.085 - f * .02); c = mix(c, mix(low, hill * (1. - f * .18), .45 + f * .27), smoothstep(y + .004, y, p.y)); }
        return c; }
      void main(){ float hz = .4; vec3 c; if (u.y > hz) c = view(vec2(u.x, u.y - hz)); else { float d = hz - u.y; float w = sin(d * 260. / (1. + d * 9.) - t * 1.4 + sin(u.x * asp * 9. + t * .5) * 1.3); c = mix(view(vec2(u.x + w * .004 * (1. + d * 5.), d * .8 + w * .004)), water, .42 + d * .7); c += sun * smoothstep(.75, 1., w) * .1 * smoothstep(.35, .0, abs(u.x - .62)); }
        gl_FragColor = vec4(c, 1.);
        #include <colorspace_fragment>
      }` })); sky.frustumCulled = false; back.add(sky);
  back.add(new THREE.HemisphereLight(0xFFF2DD, 0x7A5A8A, 2.2)); { const l = new THREE.DirectionalLight(0xFFE9C4, 1.8); l.position.set(3, 4, 6); back.add(l); }
  const glowT = glowTex(), glows = [];
  // paper lanterns that sway on their strings
  const paper = canvasTex(256, 128, (g, w, h) => { const r = g.createLinearGradient(0, 0, 0, h); r.addColorStop(0, '#D6231F'); r.addColorStop(0.5, '#FF6A2E'); r.addColorStop(1, '#C41A1F'); g.fillStyle = r; g.fillRect(0, 0, w, h); g.fillStyle = 'rgba(120,10,10,.45)'; for (let i = 0; i < 16; i++) g.fillRect(i * 16, 0, 2, h); });
  const lantern = s => { const g = new THREE.Group(), b = new THREE.Group(), gold = mat(0xF2B233, { metalness: 0.4, roughness: 0.35 }); const ball = new THREE.Mesh(new THREE.SphereGeometry(1, 28, 18), new THREE.MeshStandardMaterial({ map: paper, emissiveMap: paper, emissive: 0xffffff, emissiveIntensity: 0.75, roughness: 0.8 })); ball.scale.set(0.62, 0.5, 0.62); g.add(ball);
    b.add(part(CYL, gold, [0.24, 0.1, 0.24], [0, 0.49, 0]), part(CYL, gold, [0.24, 0.1, 0.24], [0, -0.49, 0]), part(CYL, mat(0xD6231F), [0.03, 0.5, 0.03], [0, -0.8, 0]), part(CONE, mat(0xE8402A), [0.1, 0.4, 0.1], [0, -1.05, 0]), part(CYL, gold, [0.012, 6, 0.012], [0, 3.5, 0])); bake(b); g.add(b);
    const m = new THREE.SpriteMaterial({ map: glowT, color: 0xFF8A3A, transparent: true, opacity: 0.6, blending: THREE.AdditiveBlending, depthWrite: false }), q = new THREE.Sprite(m); q.scale.setScalar(3.4); g.add(q); glows.push(m); g.children.forEach(o => { o.position.y -= 3; }); const top = new THREE.Group(); top.add(g); top.scale.setScalar(s); back.add(top); return top; };
  const lamps = [lantern(1), lantern(0.72), lantern(0.86), lantern(0.6)];
  // a branch in blossom, and its petals
  const branch = new THREE.Group(); { const wood = mat(0x5A3527), pts = [V(3, 1.1, 0), V(1.6, 0.5, 0), V(0.3, 0.45, 0.1), V(-1.2, -0.1, 0), V(-2.4, -0.25, 0)], c = new THREE.CatmullRomCurve3(pts); branch.add(new THREE.Mesh(new THREE.TubeGeometry(c, 30, 0.07, 7), wood)); for (const [a, x, y] of [[0.35, 0.6, 1], [0.55, -0.5, -0.8], [0.75, -0.7, 0.6]]) { const p = c.getPoint(a); branch.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([p, V(p.x + x * 0.5, p.y + y * 0.4, 0.1), V(p.x + x * 1.3, p.y + y * 0.8, 0)]), 10, 0.035, 6), wood)); }
    const N = 90, f = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 1), new THREE.MeshStandardMaterial({ roughness: 0.7 }), N), O = new THREE.Object3D(); for (let i = 0; i < N; i++) { const p = c.getPoint(rand(0.12, 1)); O.position.set(p.x + rand(-0.5, 0.5), p.y + rand(-0.55, 0.55), p.z + rand(-0.2, 0.35)); O.scale.set(rand(0.07, 0.15), rand(0.05, 0.1), rand(0.07, 0.15)); O.rotation.set(rand(0, 3), rand(0, 3), 0); O.updateMatrix(); f.setMatrixAt(i, O.matrix); f.setColorAt(i, C([0xFFD9E8, 0xFFB3CF, 0xFF8FBA, 0xFFFFFF][i % 4])); } branch.add(f); back.add(branch); }
  const NP = 26, petals = new THREE.InstancedMesh(new THREE.CircleGeometry(0.07, 7), new THREE.MeshBasicMaterial({ color: 0xFFC2D8, side: THREE.DoubleSide }), NP), PO = new THREE.Object3D(), ps = Array.from({ length: NP }, () => ({ x: rand(-1, 1), y: rand(-5, 5), v: rand(0.25, 0.6), a: rand(0, 6), z: rand(-3, 2) })); petals.frustumCulled = false; back.add(petals);

  /* ---------- in front ---------- */
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(FOV, 1, 1, 200); { const pm = new THREE.PMREMGenerator(renderer); scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture; scene.environmentIntensity = 0.55; pm.dispose(); }
  const sun = new THREE.DirectionalLight(0xFFF0D6, 2.3); sun.position.set(-7, 11, 15); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -10, right: 10, top: 9, bottom: -11, near: 1, far: 45 }); sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.03; sun.shadow.radius = 4; scene.add(sun, new THREE.HemisphereLight(0xFFF4E2, 0x8A5A48, 0.9));
  const wood = canvasTex(1024, 256, (g, w, h) => { g.fillStyle = '#8A4B2C'; g.fillRect(0, 0, w, h); for (let i = 0; i < 260; i++) { g.strokeStyle = `rgba(${i % 2 ? '60,24,12' : '196,120,74'},${rand(0.05, 0.2)})`; g.lineWidth = rand(0.6, 3); const y = rand(0, h); g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(w * 0.3, y + rand(-9, 9), w * 0.6, y + rand(-9, 9), w, y); g.stroke(); } for (let i = 1; i < 4; i++) { g.fillStyle = 'rgba(40,14,8,.7)'; g.fillRect(0, i * 64, w, 2.5); } }); wood.wrapS = wood.wrapT = THREE.RepeatWrapping; wood.repeat.set(3, 1);
  const table = new THREE.Mesh(new THREE.BoxGeometry(90, 0.7, 18), new THREE.MeshStandardMaterial({ map: wood, roughness: 0.38 })); table.receiveShadow = true; scene.add(table);
  // sparks and paper stars
  const NS = 260, sg = new THREE.BufferGeometry(), sp = Array.from({ length: NS }, () => ({ l: 0 })), pos = new Float32Array(NS * 3), col = new Float32Array(NS * 4); sg.setAttribute('position', new THREE.BufferAttribute(pos, 3)); sg.setAttribute('color', new THREE.BufferAttribute(col, 4)); const sparks = new THREE.Points(sg, new THREE.PointsMaterial({ map: glowT, size: 0.75, vertexColors: true, transparent: true, depthWrite: false, depthTest: false, blending: THREE.AdditiveBlending })); sparks.frustumCulled = false; sparks.renderOrder = 20; scene.add(sparks); let si = 0;
  const NC = 140, conf = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.34, 0.2), new THREE.MeshBasicMaterial({ side: THREE.DoubleSide }), NC), cs = Array.from({ length: NC }, () => ({ l: 0 })); conf.frustumCulled = false; conf.visible = false; scene.add(conf); for (let i = 0; i < NC; i++) conf.setColorAt(i, C([0xFFC629, 0xF0484F, 0x2FB56A, 0x2F7DF0, 0xFF6FB0, 0xFFFFFF][i % 6]));
  const spark = (p, color, n = 10, power = 4) => { if (RM) return; const c = C(color); for (let i = 0; i < n; i++) { const a = rand(0, 6.283), v = rand(0.3, 1) * power; Object.assign(sp[si = (si + 1) % NS], { x: p.x, y: p.y, z: p.z ?? 1.6, vx: Math.cos(a) * v, vy: Math.sin(a) * v + 1, l: 1, k: rand(1.3, 2.2), c }); } };
  const tmp = V(0, 0, 0), at = (x, y, z = 1.2) => { tmp.set(x / W * 2 - 1, 1 - y / H * 2, 0.5).unproject(camera).sub(camera.position); return camera.position.clone().addScaledVector(tmp, (z - camera.position.z) / tmp.z); };

  let mood = 0, now = { glow: MOODS[0].glow }, box = null, dims = { w: 10, top: 3, bottom: -7.6 };
  function size() {
    W = innerWidth; H = innerHeight; renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2)); renderer.setSize(W, H, false); bcam.aspect = W / H; bcam.updateProjectionMatrix(); U.asp.value = W / H;
    const x = 4.37 * W / H, tall = W < H; lamps[0].position.set(-x + (tall ? 0.7 : 1.1), 5.4, 0); lamps[1].position.set(-x + (tall ? 1.7 : 2.6), 6, -1); lamps[2].position.set(x - (tall ? 0.8 : 3.2), 5.9, -1); lamps[3].position.set(x - (tall ? 1.8 : 4.6), 6.2, -2); branch.position.set(x - 1.7, 3.6, 0); branch.scale.setScalar(tall ? 0.7 : 1.1); aim();
  }
  // the camera looks at the middle of the abacus from a distance that makes it as big as the box, and the window of the picture is moved so that it falls on it
  function aim() {
    if (!box) return; const bh = dims.top - dims.bottom + 0.3, k = Math.max(4, Math.min(box.h / bh, box.w / (dims.w + 0.2))), d = H / (2 * k * Math.tan(FOV * Math.PI / 360)), cy = (dims.top + dims.bottom) / 2; camera.aspect = W / H; camera.position.set(0, cy + Math.sin(TILT) * d, Math.cos(TILT) * d + 0.8); camera.lookAt(0, cy, 0.8); camera.far = d + 60; camera.setViewOffset(W, H, W / 2 - (box.x + box.w / 2), H / 2 - (box.y + box.h / 2), W, H); camera.updateMatrixWorld(); table.position.set(0, dims.bottom - 0.35, 2.5); return k;
  }
  addEventListener('resize', size); size();
  let last = performance.now(), on = true;
  function frame(t) {
    if (!on) return; requestAnimationFrame(frame); const dt = Math.min(0.05, Math.max(0, t - last) / 1000); last = t; time += dt; U.t.value = RM ? 0 : time;
    for (const x of tw.slice()) { const k = Math.min(1, Math.max(0, (t - x.t0) / x.ms)); x.step(x.e(k)); if (k >= 1) { tw.splice(tw.indexOf(x), 1); x.res(); } }
    for (const f of every) f(dt, time); const M = MOODS[mood], q = Math.min(1, dt * 2); for (const k of ['top', 'low', 'sun', 'hill', 'water']) U[k].value.lerp(M[k], q); U.star.value += (M.star - U.star.value) * q; now.glow += (M.glow - now.glow) * q; for (const m of glows) m.opacity = now.glow * 0.62;
    if (!RM) { lamps.forEach((l, i) => { l.rotation.z = Math.sin(time * 0.8 + i * 1.7) * 0.045; }); const x = 4.6 * W / H; ps.forEach((p, i) => { p.y -= p.v * dt; p.a += dt * 1.4; if (p.y < -5) { p.y = 5; p.x = rand(-1, 1); } PO.position.set(p.x * x + Math.sin(p.a) * 0.4, p.y, p.z); PO.rotation.set(p.a, p.a * 0.7, 0); PO.updateMatrix(); petals.setMatrixAt(i, PO.matrix); }); petals.instanceMatrix.needsUpdate = true; }
    let any = false; sp.forEach((s, i) => { if (s.l > 0) { any = true; s.l -= dt * s.k; s.vy -= 5 * dt; s.x += s.vx * dt; s.y += s.vy * dt; pos[i * 3] = s.x; pos[i * 3 + 1] = s.y; pos[i * 3 + 2] = s.z; col.set([s.c.r, s.c.g, s.c.b, Math.max(0, s.l)], i * 4); } else col[i * 4 + 3] = 0; }); sparks.visible = any; if (any) { sg.attributes.position.needsUpdate = true; sg.attributes.color.needsUpdate = true; }
    if (conf.visible) { let live = false; cs.forEach((s, i) => { if (s.l > 0) { live = true; s.l -= dt; s.vy -= 9 * dt; s.vx *= 0.985; s.vy = Math.max(-4.5, s.vy); s.x += s.vx * dt; s.y += s.vy * dt; s.a += s.w * dt; PO.position.set(s.x, s.y, s.z); PO.rotation.set(s.a, s.a * 0.6, s.a * 0.3); PO.scale.setScalar(Math.min(1, s.l * 2)); } else PO.scale.setScalar(0); PO.updateMatrix(); conf.setMatrixAt(i, PO.matrix); PO.scale.setScalar(1); }); conf.instanceMatrix.needsUpdate = true; conf.visible = live; }
    renderer.clear(); renderer.toneMapping = THREE.NoToneMapping; renderer.render(back, bcam); if (group) { renderer.clearDepth(); renderer.toneMapping = THREE.NeutralToneMapping; renderer.render(scene, camera); }
  }
  document.addEventListener('visibilitychange', () => { const was = on; on = !document.hidden; if (on && !was) { last = performance.now(); requestAnimationFrame(frame); } }); requestAnimationFrame(frame);
  let group = null; const v = V(0, 0, 0);
  return {
    THREE, scene, tween, spark, every(f) { every.push(f); return () => every.splice(every.indexOf(f), 1); }, mood(c) { mood = c; },
    // the group of the abacus on the table, how much it takes, and the box of the page (in pixels of the window) it has to fill; no group, only the landscape
    show(g, d) { if (group) scene.remove(group); group = g; if (g) { scene.add(g); dims = d; aim(); } }, fit(b) { box = b; return aim(); },
    project(x, y, z = 1) { v.set(x, y, z).project(camera); return { x: (v.x + 1) / 2 * W, y: (1 - v.y) / 2 * H }; },
    burst(x, y, color, n) { spark(at(x, y), color, n); },
    celebrate(n) { if (RM || !group) return; conf.visible = true; for (let i = 0; i < NC; i++) { const s = cs[i]; if (i % 16 < n) Object.assign(s, { x: rand(-dims.w * 0.6, dims.w * 0.6), y: dims.top + rand(-1, 2), z: rand(1.5, 4), vx: rand(-4, 4), vy: rand(2, 9), a: rand(0, 6), w: rand(-9, 9), l: rand(1.2, 2.4) }); } }
  };
}
