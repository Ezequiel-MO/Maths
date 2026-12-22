// The picture engine of El parc de l'estany, on Three.js: a round pond at any hour of the day (sky, sun, water, far hills, clouds, stars),
// the camera (it flies round to a view, is dragged by the finger over the map, or rides an attraction), lights that really shine (bloom),
// confetti, sparks and fireworks, and what is under a finger. It looks after the tablet too: it measures its own frames and gives up the
// dearest effects when they come late. world.js puts the island and the attractions in it.
import { THREE, canvasTex, V, ease, easeOut } from '../../shared/diorama.js';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import { RM } from '../../shared/util.js';

const C = h => new THREE.Color(h), RAD = Math.PI / 180;
/* ---------- the hours: day, sunset and night ---------- */
const HOURS = [
  { top: C(0x1F74E0), mid: C(0x5DB8FA), low: C(0xB9E6FB), sun: C(0xFFF1D2), sunI: 2.7, el: 48, az: -38, hemi: C(0xD5E9FF), gnd: C(0x86A860), hemiI: 1.05, deep: C(0x0E7FB8), shal: C(0x46D3C6), hill: C(0x7DB7D8), hill2: C(0x4FA77E), stars: 0, lamp: 0.25, bloom: 0.18, exp: 0.98, env: 0.42 },
  { top: C(0x3A3FA8), mid: C(0xEE8FA6), low: C(0xFFD29A), sun: C(0xFFCB96), sunI: 2.8, el: 21, az: -58, hemi: C(0xD9D2FF), gnd: C(0x8A7A60), hemiI: 1.1, deep: C(0x3A5C9E), shal: C(0xF0A79A), hill: C(0xB37FA8), hill2: C(0x7D5F98), stars: 0.35, lamp: 1.1, bloom: 0.42, exp: 1.02, env: 0.4 },
  { top: C(0x060A2C), mid: C(0x1C2670), low: C(0x4A4FA6), sun: C(0xA9BCFF), sunI: 1.15, el: 42, az: 34, hemi: C(0x6E80E0), gnd: C(0x2C3260), hemiI: 1.0, deep: C(0x0C1B52), shal: C(0x2F6FA0), hill: C(0x2B3278), hill2: C(0x1D2358), stars: 1, lamp: 2.6, bloom: 0.62, exp: 1.12, env: 0.35 }
];
const SKY = `uniform vec3 top, mid, low, sunC; uniform vec3 sunD; uniform float stars;
  vec3 skyAt(vec3 d){ float h = clamp(d.y, 0., 1.); vec3 c = mix(low, mid, smoothstep(0., .22, h)); c = mix(c, top, smoothstep(.16, .75, h));
    float s = max(dot(d, sunD), 0.); return c + sunC * (pow(s, 9.) * .16 + pow(s, 60.) * .22); }`;

export function engine(canvas) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  renderer.toneMapping = THREE.NeutralToneMapping; renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap; renderer.shadowMap.autoUpdate = false;
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(34, 1, 0.1, 420);
  scene.fog = new THREE.Fog(0xffffff, 105, 300);
  const time = { value: 0 };

  /* ---------- sky, sun and hills ---------- */
  const U = { top: { value: C(0) }, mid: { value: C(0) }, low: { value: C(0) }, sunC: { value: C(0) }, sunD: { value: V(0, 1, 0) }, stars: { value: 0 }, time };
  const sky = new THREE.Mesh(new THREE.SphereGeometry(300, 40, 20), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, uniforms: U,
    vertexShader: 'varying vec3 d; void main(){ d = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: `varying vec3 d; uniform float time; ${SKY}
      float h3(vec3 p){ return fract(sin(dot(p, vec3(127.1, 311.7, 74.7))) * 43758.5453); }
      void main(){ vec3 n = normalize(d), c = skyAt(n); float s = dot(n, sunD); c += sunC * smoothstep(.9992, .9996, s) * 1.6;
        vec3 g = floor(n * 95.), f = fract(n * 95.) - .5; float r = h3(g); c += vec3(1., .96, .85) * step(.9972, r) * smoothstep(.32, .0, length(f)) * stars * (.7 + .5 * sin(time * 2. + r * 900.)) * smoothstep(.04, .3, n.y);
        gl_FragColor = vec4(c, 1.); #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`.replace('1.); #include', '1.);\n#include') }));
  sky.renderOrder = -10; sky.frustumCulled = false; scene.add(sky);
  const hemi = new THREE.HemisphereLight(0xffffff, 0xffffff, 1), sun = new THREE.DirectionalLight(0xffffff, 1); scene.add(hemi, sun, sun.target);
  sun.castShadow = true; sun.shadow.bias = -0.0005; sun.shadow.normalBias = 0.035; sun.shadow.radius = 3;
  const hillM = [0, 1].map(() => new THREE.MeshBasicMaterial({ fog: false }));
  [[190, 26, 7], [150, 13, 11]].forEach(([R, H, f], k) => {
    const pos = [], idx = [], n = 160;
    for (let i = 0; i <= n; i++) { const a = i / n * Math.PI * 2, h = H * (0.45 + 0.28 * Math.sin(a * f + k) + 0.2 * Math.sin(a * f * 2.3 + 2 * k + 1) + 0.12 * Math.sin(a * 31)); pos.push(Math.cos(a) * R, -4, Math.sin(a) * R, Math.cos(a) * R, Math.max(0.6, h), Math.sin(a) * R); if (i < n) idx.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); hillM[k].side = THREE.DoubleSide; const m = new THREE.Mesh(g, hillM[k]); m.renderOrder = -9 + k; scene.add(m);
  });
  // clouds: heaps of soft balls that drift
  const cloudM = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 1, emissive: 0xffffff, emissiveIntensity: 0.25, fog: false }), puffs = [];
  for (let c = 0; c < 9; c++) { const a = c / 9 * Math.PI * 2 + 0.3, R = 95 + (c * 37) % 40; for (let i = 0; i < 6; i++) puffs.push([a, R, (i - 2.5) * 5 + Math.sin(c * 9 + i) * 2, 26 + (c * 13) % 16 + Math.sin(i * 2.1 + c) * 1.6, 3.4 + 2.6 * Math.sin((i + 0.5) / 6 * Math.PI)]); }
  const clouds = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 3), cloudM, puffs.length), O = new THREE.Object3D(); clouds.frustumCulled = false; scene.add(clouds);
  puffs.forEach(([a, R, s, y, r], i) => { O.position.set(Math.cos(a) * R - Math.sin(a) * s, y, Math.sin(a) * R + Math.cos(a) * s); O.scale.set(r * 1.25, r * 0.75, r * 1.1); O.updateMatrix(); clouds.setMatrixAt(i, O.matrix); });

  /* ---------- the water ---------- */
  // two layers of ripples that cross; it takes the colour of the sky it mirrors, the sun glitters on it, and foam laps on the shore
  const waves = (() => {
    const n = 128, d = new Uint8Array(n * n * 4), W = Array.from({ length: 22 }, (_, i) => ({ x: Math.round(Math.sin(i * 12.9) * (2 + i * 0.6)), y: Math.round(Math.cos(i * 7.3) * (2 + i * 0.6)), p: i * 2.4, a: 1 / (1.5 + i * 0.35) }));
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { let gx = 0, gy = 0; for (const w of W) { const c = Math.cos((x * w.x + y * w.y) / n * Math.PI * 2 + w.p) * w.a; gx += c * w.x; gy += c * w.y; } const i = (y * n + x) * 4; d[i] = 128 + gx * 9; d[i + 1] = 128 + gy * 9; d[i + 2] = 255; d[i + 3] = 255; }
    const t = new THREE.DataTexture(d, n, n); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.needsUpdate = true; return t;
  })();
  const WU = { ...U, deep: { value: C(0) }, shal: { value: C(0) }, waves: { value: waves }, isle: { value: new THREE.Vector2(22, 16) } };
  const water = new THREE.Mesh(new THREE.CircleGeometry(260, 64).rotateX(-Math.PI / 2), new THREE.ShaderMaterial({ uniforms: WU, fog: false,
    vertexShader: 'varying vec3 w; void main(){ vec4 p = modelMatrix * vec4(position, 1.); w = p.xyz; gl_Position = projectionMatrix * viewMatrix * p; }',
    fragmentShader: `varying vec3 w; uniform float time; uniform vec3 deep, shal; uniform sampler2D waves; uniform vec2 isle; ${SKY}
      float shore(vec2 p){ vec2 q = p / isle; float a = atan(q.y, q.x); return length(q) / (1. + .045 * sin(3. * a + 1.) + .03 * sin(5. * a + 2.3) + .02 * sin(8. * a)); }
      void main(){ vec3 e = normalize(cameraPosition - w); float dist = length(cameraPosition - w);
        vec2 r = texture2D(waves, w.xz * .045 + time * vec2(.012, .009)).xy + texture2D(waves, w.zx * .11 - time * vec2(.017, .013)).xy - 1.; float soft = 1. / (1. + dist * .012);
        vec3 n = normalize(vec3(r.x * .34 * soft, 1., r.y * .34 * soft)); float fr = .04 + .96 * pow(1. - max(dot(n, e), 0.), 4.);
        vec3 rf = reflect(-e, n); rf.y = abs(rf.y); float s = shore(w.xz); vec3 body = mix(shal, deep, smoothstep(1., 1.42, s + r.x * .05));
        vec3 c = mix(body, skyAt(rf), clamp(fr, 0., .9)); float g = max(dot(rf, sunD), 0.); c += sunC * (pow(g, 420.) * 1.6 + pow(g, 60.) * .07);
        float f = sin((s - 1.) * 62. - time * 1.1 + r.y * 3.) * .5 + .5; c = mix(c, vec3(1.) * (.45 + .55 * dot(sunC, vec3(.33))), smoothstep(.78, .95, f) * smoothstep(1.17, 1.03, s) * .55);
        c = mix(c, low, smoothstep(70., 240., dist) * .85); gl_FragColor = vec4(c, 1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }` }));
  water.position.y = -0.42; scene.add(water);

  /* ---------- the hour of the day ---------- */
  const now = Object.fromEntries(Object.entries(HOURS[0]).map(([k, v]) => [k, v.isColor ? v.clone() : v]));
  const lampers = [], envs = [];
  const pm = new THREE.PMREMGenerator(renderer), envScene = new THREE.Scene(), envSky = sky.clone(); envScene.add(envSky);
  function applyHour() {
    U.top.value.copy(now.top); U.mid.value.copy(now.mid); U.low.value.copy(now.low); U.sunC.value.copy(now.sun); U.stars.value = now.stars;
    U.sunD.value.set(Math.sin(now.az * RAD) * Math.cos(now.el * RAD), Math.sin(now.el * RAD), Math.cos(now.az * RAD) * Math.cos(now.el * RAD) * -1).normalize();
    // the sun that lights the park comes from the front, so what faces the child is never in the dark
    sunDir.set(Math.sin(now.az * RAD) * Math.cos(now.el * RAD), Math.sin(now.el * RAD), Math.cos(now.az * RAD) * Math.cos(now.el * RAD)).normalize();
    WU.deep.value.copy(now.deep); WU.shal.value.copy(now.shal); hillM[0].color.copy(now.hill).lerp(now.low, 0.45); hillM[1].color.copy(now.hill2).lerp(now.low, 0.18);
    hemi.color.copy(now.hemi); hemi.groundColor.copy(now.gnd); hemi.intensity = now.hemiI; sun.color.copy(now.sun); sun.intensity = now.sunI;
    scene.fog.color.copy(now.low); cloudM.color.copy(now.low).lerp(C(0xffffff), 0.4); cloudM.emissive.copy(now.mid); cloudM.emissiveIntensity = 0.12 + now.stars * 0.05;
    renderer.toneMappingExposure = now.exp; scene.environmentIntensity = now.env; if (bloom) bloom.strength = now.bloom; for (const f of lampers) f(now.lamp); aimSun();
  }
  let hour = 0;
  function env(h) { if (!envs[h]) envs[h] = pm.fromScene(envScene, 0.03, 1, 500).texture; scene.environment = envs[h]; }
  function setHour(h, instant) {
    hour = h; const from = Object.fromEntries(Object.entries(now).map(([k, v]) => [k, v.isColor ? v.clone() : v])), to = HOURS[h];
    const mix = k => { for (const n in to) if (to[n].isColor) now[n].copy(from[n]).lerp(to[n], k); else now[n] = from[n] + (to[n] - from[n]) * k; applyHour(); };
    if (instant || RM) { mix(1); env(h); return Promise.resolve(); }
    return tween(2600, mix).then(() => env(h));
  }

  /* ---------- the camera ---------- */
  // A view is { t: what it looks at, az, el: from where, in degrees (0 the front, + the right), w, h: half the width and half the height that must fit }
  const cam = { t: V(0, 0, 0), az: 0, el: 40, d: 60, dock: 0, side: 0 }, off = { az: 0, el: 0, x: 0, z: 0, zoom: 1 }, camUp = V(0, 1, 0), sunDir = V(0, 1, 0);
  let W = 1, H = 1, dock = 0, view = null, ride = null, flight = null, shakeT = 0, shakeA = 0, fov = 34, seen = 20;
  const tanF = () => Math.tan(34 * RAD / 2);
  function place(v) { const f = tanF(), hh = Math.max(0.3, (H - dock - 56) / H), d = Math.max(v.h / (f * hh), v.w / (f * W / H * 0.94)); return { t: V(...v.t), az: v.az || 0, el: v.el || 0, d: d * (v.k || 1), dock }; }
  function aimSun() { const r = Math.min(27, Math.max(7, seen)); const s = sun.shadow.camera; sun.target.position.copy(cam.t); sun.position.copy(cam.t).addScaledVector(sunDir, 60); if (s.right !== r) { Object.assign(s, { left: -r, right: r, top: r, bottom: -r, near: 10, far: 130 }); s.updateProjectionMatrix(); } }
  function go(v, o = {}) {
    view = v; Object.assign(off, { az: 0, el: 0, x: 0, z: 0, zoom: 1 }); const to = place(v); seen = Math.max(v.w, v.h) * 1.7;
    const from = { t: cam.t.clone(), az: cam.az, el: cam.el, d: cam.d, dock: cam.dock }; let da = ((to.az - from.az + 540) % 360) - 180;
    if (flight) flight.on = false;
    const f = flight = { on: true }, set = k => { if (!f.on) return; cam.t.lerpVectors(from.t, to.t, k); cam.az = from.az + da * k; cam.el = from.el + (to.el - from.el) * k; cam.d = Math.exp(Math.log(from.d) + (Math.log(to.d) - Math.log(from.d)) * k); cam.dock = from.dock + (to.dock - from.dock) * k; };
    if (o.instant || RM) { set(1); aimSun(); return Promise.resolve(); }
    return tween(o.dur || 1300, set).then(() => { if (f.on) { flight = null; aimSun(); } });
  }
  function setDock(px) { if (Math.abs(px - dock) < 3) return; dock = px; if (view) go(view, { dur: 420 }); }
  const eye = V(0, 0, 0), look = V(0, 0, 0);
  function aim(dt) {
    if (ride) { ride(camera, dt); if (camera.view?.enabled) camera.clearViewOffset(); return; }
    const az = (cam.az + off.az) * RAD, el = Math.min(86, Math.max(3, cam.el + off.el)) * RAD, d = cam.d * off.zoom;
    look.set(cam.t.x + off.x, cam.t.y, cam.t.z + off.z); eye.set(Math.sin(az) * Math.cos(el), Math.sin(el), Math.cos(az) * Math.cos(el)).multiplyScalar(d).add(look);
    if (shakeT > 0) { shakeT -= dt; eye.x += (Math.random() - 0.5) * shakeA * shakeT * 3; eye.y += (Math.random() - 0.5) * shakeA * shakeT * 3; }
    camera.up.copy(camUp); camera.position.copy(eye); camera.lookAt(look);
    if (camera.fov !== 34) { camera.fov = 34; }
    camera.setViewOffset(W, H, 0, (cam.dock - 56) / 2, W, H);
  }
  // the finger moves the picture: turns it (o.turn) and, on the map, slides it (two fingers or the wheel bring it closer)
  function drag(dx, dy, map) { off.az -= dx * 0.28; off.el = Math.min(map ? 38 : 45, Math.max(map ? -22 : -14, off.el + dy * 0.18)); }
  function zoom(k) { off.zoom = Math.min(1.25, Math.max(0.35, off.zoom * k)); }
  function slide(dx, dy) { const a = (cam.az + off.az) * RAD, s = cam.d * off.zoom * tanF() * 2 / H; off.x = Math.max(-18, Math.min(18, off.x - (dx * Math.cos(a) + dy * Math.sin(a) * 1.3) * s)); off.z = Math.max(-13, Math.min(13, off.z - (-dx * Math.sin(a) + dy * Math.cos(a) * 1.3) * s)); }

  /* ---------- what is under the finger ---------- */
  const P = V(0, 0, 0), ndc = new THREE.Vector2(), ray = new THREE.Raycaster();
  function onScreen(p) { P.copy(p).project(camera); return { x: (P.x + 1) / 2 * W, y: (1 - P.y) / 2 * H, back: P.z > 1 }; }
  // hots: [{ id, at: () => Vector3 in the world, r }]. The nearest to the finger, with room for a child's one (never less than 30 pixels)
  function hit(x, y, hots) {
    let best = null, bs = 1.1;
    for (const h of hots) { const q = h.at(), s = onScreen(q); if (s.back) continue; const r = Math.max(30, h.r * H / (2 * camera.position.distanceTo(q) * Math.tan(camera.fov * RAD / 2))), k = Math.hypot(s.x - x, s.y - y) / r + camera.position.distanceTo(q) * 0.01 - cam.d * 0.01; if (k < bs) { bs = k; best = h; } }
    return best;
  }
  function onGround(x, y, h = 0) { ndc.set(x / W * 2 - 1, 1 - y / H * 2); ray.setFromCamera(ndc, camera); return ray.ray.intersectPlane(new THREE.Plane(V(0, 1, 0), -h), V(0, 0, 0)); }
  // the height a finger points at on the upright plane that goes through z, facing the front
  function onWall(x, y, z) { ndc.set(x / W * 2 - 1, 1 - y / H * 2); ray.setFromCamera(ndc, camera); return ray.ray.intersectPlane(new THREE.Plane(V(0, 0, 1), -z), V(0, 0, 0)); }

  /* ---------- sparks, fireworks and confetti ---------- */
  const NP = 1500, pp = new Float32Array(NP * 3), pc = new Float32Array(NP * 3), ps = new Float32Array(NP), live = [];
  const pg = new THREE.BufferGeometry(); pg.setAttribute('position', new THREE.BufferAttribute(pp, 3)); pg.setAttribute('color', new THREE.BufferAttribute(pc, 3)); pg.setAttribute('size', new THREE.BufferAttribute(ps, 1));
  const pts = new THREE.Points(pg, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { h: { value: 800 } },
    vertexShader: 'attribute vec3 color; attribute float size; varying vec3 c; uniform float h; void main(){ c = color; vec4 p = modelViewMatrix * vec4(position, 1.); gl_PointSize = size * h / -p.z; gl_Position = projectionMatrix * p; }',
    fragmentShader: 'varying vec3 c; void main(){ float r = length(gl_PointCoord - .5) * 2.; float a = pow(max(0., 1. - r), 1.7); gl_FragColor = vec4(c * a * 1.8, a);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}' }));
  pts.frustumCulled = false; pts.renderOrder = 20; scene.add(pts);
  function spark(p, v, c, o = {}) { if (live.length >= NP) return; live.push({ p: p.clone(), v, c: c.isColor ? c : C(c), s: o.s || 0.16, life: o.life || 1, max: o.life || 1, g: o.g ?? 3, drag: o.drag ?? 0.98, trail: o.trail }); }
  function sparkle(at, n = 12, c = 0xFFD86B, o = {}) { if (RM) return; const pw = o.power || 2; for (let i = 0; i < n; i++) { const a = Math.random() * 6.28; spark(at, V(Math.cos(a) * pw * Math.random(), pw * (0.5 + Math.random()), Math.sin(a) * pw * Math.random()), c, { life: 0.5 + Math.random() * 0.6, ...o }); } }
  function boomAt(p, c, big = 1) {
    const col = C(c), two = C(0xffffff).lerp(col, 0.35);
    for (let i = 0; i < 110 * big; i++) { const y = Math.random() * 2 - 1, a = Math.random() * 6.28, r = Math.sqrt(1 - y * y), v = (5.2 + Math.random() * 0.9) * big; spark(p, V(Math.cos(a) * r * v, y * v, Math.sin(a) * r * v), i % 4 ? col : two, { s: 0.3, life: 1.2 + Math.random() * 0.7, g: 2.2, drag: 0.955 }); }
  }
  const FW = [0xFF4F9A, 0xFFC629, 0x5CF0A0, 0x58D8FF, 0xFF7A4A, 0xB98CFF];
  let booms = () => {};
  function fireworks(n = 5, x = 0, z = -14) {
    if (RM) return;
    for (let i = 0; i < n; i++) setTimeout(() => { if (stopped) return; const p = V(x + (Math.random() - 0.5) * 24, 0, z + (Math.random() - 0.5) * 6), y = 11 + Math.random() * 6; tween(700, k => { p.y = y * k; if (Math.random() < 0.8) spark(p, V((Math.random() - 0.5) * 0.4, -1, 0), 0xFFE0A0, { s: 0.2, life: 0.45, g: 0 }); }, easeOut).then(() => { boomAt(p, FW[(i + Math.floor(Math.random() * 6)) % 6], 0.9 + Math.random() * 0.4); booms(); }); }, i * 340);
  }
  const NC = 220, conf = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.16, 0.26), new THREE.MeshBasicMaterial({ side: THREE.DoubleSide }), NC), bits = []; conf.frustumCulled = false; conf.count = 0; scene.add(conf);
  const CP = [0xFF4F9A, 0xFFC629, 0x3FD98A, 0x4FC3FF, 0xFFFFFF, 0xF0484F].map(C);
  function confetti(at, n = 90, k = 1) { if (RM) return; for (let i = 0; i < n && bits.length < NC; i++) { const a = Math.random() * 6.28; bits.push({ p: at.clone(), v: V(Math.cos(a) * 3.4 * Math.random() * k, (4 + Math.random() * 4) * k, Math.sin(a) * 3.4 * Math.random() * k), r: V(Math.random() * 6, Math.random() * 6, 0), w: V(Math.random() * 9 - 4, Math.random() * 9 - 4, 0), life: 2.4 + Math.random(), c: CP[i % 6], s: k }); } }
  function party(dt) {
    for (let i = live.length - 1; i >= 0; i--) { const s = live[i]; s.life -= dt; if (s.life <= 0) { live[i] = live.at(-1); live.pop(); continue; } s.v.y -= s.g * dt; s.v.multiplyScalar(s.drag); s.p.addScaledVector(s.v, dt); }
    for (let i = 0; i < live.length; i++) { const s = live[i], k = Math.min(1, s.life / s.max * 1.6); pp[i * 3] = s.p.x; pp[i * 3 + 1] = s.p.y; pp[i * 3 + 2] = s.p.z; pc[i * 3] = s.c.r * k; pc[i * 3 + 1] = s.c.g * k; pc[i * 3 + 2] = s.c.b * k; ps[i] = s.s * (0.4 + 0.6 * k); }
    pg.setDrawRange(0, live.length); pts.visible = live.length > 0; if (live.length) for (const n of ['position', 'color', 'size']) pg.attributes[n].needsUpdate = true;
    for (let i = bits.length - 1; i >= 0; i--) { const b = bits[i]; b.life -= dt; if (b.life <= 0) { bits.splice(i, 1); continue; } b.v.y -= 6 * dt; b.v.multiplyScalar(0.985); b.p.addScaledVector(b.v, dt); b.r.addScaledVector(b.w, dt); }
    bits.forEach((b, i) => { O.position.copy(b.p); O.rotation.set(b.r.x, b.r.y, 0); O.scale.setScalar(Math.min(1, b.life) * b.s); O.updateMatrix(); conf.setMatrixAt(i, O.matrix); conf.setColorAt(i, b.c); });
    conf.count = bits.length; if (bits.length) { conf.instanceMatrix.needsUpdate = true; conf.instanceColor.needsUpdate = true; } O.rotation.set(0, 0, 0);
  }

  /* ---------- quality: from 3 (everything) to 0 ---------- */
  let Q = 3, composer = null, bloom = null;
  try { const s = sessionStorage.getItem('parc-q'); if (s !== null) Q = Math.min(3, Math.max(0, +s || 0)); } catch (e) { /* no storage: the best */ }
  const onQ = [];
  function quality(q) {
    Q = q; try { sessionStorage.setItem('parc-q', q); } catch (e) { /* only a memory */ }
    const dpr = Math.min(devicePixelRatio || 1, [1, 1.2, 1.4, 1.9][q]); renderer.setPixelRatio(dpr);
    const s = q > 1 ? 2048 : 1024; if (sun.shadow.mapSize.x !== s) { sun.shadow.mapSize.set(s, s); sun.shadow.map?.dispose(); sun.shadow.map = null; }
    composer?.dispose(); composer = bloom = null;
    if (q >= 2) { const rt = new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType, samples: 4 }); composer = new EffectComposer(renderer, rt); composer.addPass(new RenderPass(scene, camera)); bloom = new UnrealBloomPass(new THREE.Vector2(256, 256), now.bloom, 0.6, 1.15); composer.addPass(bloom); composer.addPass(new OutputPass()); }
    for (const f of onQ) f(q); resize(); renderer.shadowMap.needsUpdate = true;
  }
  function resize() {
    W = innerWidth; H = innerHeight; renderer.setSize(W, H, false); camera.aspect = W / H; pts.material.uniforms.h.value = H * renderer.getPixelRatio() / (2 * tanF());
    if (composer) { composer.setPixelRatio(renderer.getPixelRatio()); composer.setSize(W, H); bloom.setSize(W * 0.5, H * 0.5); }
    camera.updateProjectionMatrix(); if (view) go(view, { instant: true });
  }
  addEventListener('resize', resize);

  /* ---------- the loop ---------- */
  const tw = [], every = []; let last = performance.now(), n = 0, slow = 0, count = 0, raf = 0, stopped = false;
  // tween(ms, step(k), how it eases): resolves at the end; with reduced motion it goes straight there
  function tween(ms, step, e = ease) { if (!ms || RM) { step(1); return Promise.resolve(); } return new Promise(res => tw.push({ t0: performance.now(), ms, step, e, res })); }
  function frame(t) {
    raf = requestAnimationFrame(frame);
    const raw = (t - last) / 1000; last = t; const dt = Math.min(0.05, Math.max(0, raw)); time.value += dt; n++;
    for (const x of tw.slice()) { const k = Math.min(1, Math.max(0, (t - x.t0) / x.ms)); x.step(x.e(k)); if (k >= 1) { tw.splice(tw.indexOf(x), 1); x.res(); } }
    for (const f of every) f(dt, time.value);
    party(dt); clouds.rotation.y += dt * 0.004; aim(dt); sky.position.copy(camera.position); 
    if (n % (Q > 1 ? 2 : 5) === 0) renderer.shadowMap.needsUpdate = true;
    composer ? composer.render() : renderer.render(scene, camera);
    // forty frames in a row that come late: one step down (never up again in this visit)
    if (n > 90 && raw < 0.4) { slow += raw; if (++count === 50) { const ms = slow / count * 1000; if (ms > 27 && Q > 0) { quality(Q - 1); n = 0; } stats.ms = ms; slow = count = 0; } }
  }
  const stats = { ms: 0 };
  document.addEventListener('visibilitychange', () => { stopped = document.hidden; cancelAnimationFrame(raf); if (!stopped) { last = performance.now(); raf = requestAnimationFrame(frame); } });
  function start() { quality(Q); applyHour(); renderer.shadowMap.needsUpdate = true; last = performance.now(); raf = requestAnimationFrame(frame); }

  return { THREE, scene, camera, renderer, time, water, start, tween, every: f => every.push(f), onQuality: f => onQ.push(f), lamps: f => lampers.push(f), setHour, get hour() { return hour; }, get lamp() { return now.lamp; }, get Q() { return Q; }, quality, stats,
    go, setDock, drag, zoom, slide, get view() { return view; }, get ride() { return ride; }, setRide(f) { ride = f; if (!f) camera.up.set(0, 1, 0); }, seen(r, t) { seen = r; if (t) cam.t.copy(t); aimSun(); }, shake(a = 0.4) { if (!RM) { shakeT = 0.4; shakeA = a; } },
    onScreen, hit, onGround, onWall, sparkle, spark, confetti, fireworks, onBoom(f) { booms = f; }, get size() { return { w: W, h: H, dock }; } };
}
