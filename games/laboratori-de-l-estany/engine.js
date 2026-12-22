// The picture engine of El laboratori de l'estany, on Three.js: the camera (it flies to a table and frames it in the part of the screen the
// panel leaves free), the light, the pass that makes flames and glowing liquids shine, sparks, smoke and confetti, and what is under a finger.
// It looks after the tablet too: it measures its own frames and gives up the dearest effects when they come late.
import { THREE, V, ease } from '../../shared/diorama.js';
import { EffectComposer, RenderPass, EffectPass, BloomEffect, VignetteEffect, ToneMappingEffect, ToneMappingMode } from 'postprocessing';
import { N8AOPostPass } from 'n8ao';
import { RM } from '../../shared/util.js';

const RAD = Math.PI / 180, FOV = 32;
export function engine(canvas) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, stencil: false, powerPreference: 'high-performance' });
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap; renderer.shadowMap.autoUpdate = false; renderer.setClearColor(0x070B24, 1);
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(FOV, 1, 0.1, 320);
  const time = { value: 0 };

  /* ---------- the light ---------- */
  // what shiny things mirror: a dark room with a big warm lamp above, a cold window behind and a strip of colour at each side
  {
    const env = new THREE.Scene(), box = (w, h, c, k, p) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(k), side: THREE.DoubleSide })); m.position.set(...p); m.lookAt(0, 0, 0); env.add(m); };
    env.add(new THREE.Mesh(new THREE.SphereGeometry(40, 24, 12), new THREE.MeshBasicMaterial({ side: THREE.BackSide, color: 0x2A2F5C })), new THREE.Mesh(new THREE.CircleGeometry(38, 24).rotateX(-Math.PI / 2).translate(0, -8, 0), new THREE.MeshBasicMaterial({ color: 0x4A3226 })));
    box(16, 7, 0xFFE2B4, 7, [0, 18, 7]); box(3, 15, 0xFFF4E0, 7, [-17, 5, 9]); box(1.2, 15, 0xFFFFFF, 6, [13, 6, 13]); box(22, 9, 0x5B86FF, 2.6, [0, 7, -20]); box(6, 12, 0x20D8D0, 2.2, [20, 4, -4]); box(6, 12, 0xFF4FA0, 1.6, [-20, 3, -6]);
    const pm = new THREE.PMREMGenerator(renderer); scene.environment = pm.fromScene(env, 0.012).texture; pm.dispose();
  }
  scene.environmentIntensity = 0.62;
  const hemi = new THREE.HemisphereLight(0xB9C4FF, 0x6A4A38, 0.85), sun = new THREE.DirectionalLight(0xFFE0B4, 2.5), moon = new THREE.DirectionalLight(0x6E93FF, 1.5); scene.add(hemi, sun, sun.target, moon, moon.target);
  sun.castShadow = true; sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.028; sun.shadow.radius = 4; const sunDir = V(-0.5, 1, 0.72).normalize();
  // two lamps of colour that go with the table on stage, and one that flashes with whatever burns or bursts
  const lamps = [new THREE.PointLight(0x36E0D8, 0, 9, 1.6), new THREE.PointLight(0xFF5AA8, 0, 9, 1.6), new THREE.PointLight(0xFFFFFF, 0, 14, 1.5)]; scene.add(...lamps); let blaze = 0, blazeFall = 3;
  function light(at, a, b, k = 1) { lamps[0].position.copy(at).add(V(-2.6, 1.7, -0.9)); lamps[1].position.copy(at).add(V(2.8, 1.5, -0.7)); lamps[0].color.set(a); lamps[1].color.set(b); lamps[0].intensity = lamps[1].intensity = 13 * k; }
  function flash(at, c = 0xFFFFFF, k = 60, fall = 3) { if (at) lamps[2].position.copy(at); lamps[2].color.set(c); blaze = RM ? k * 0.3 : k; blazeFall = fall; }

  /* ---------- the camera ---------- */
  // A view is { t: what it looks at, az, el: from where, in degrees (0 the front, + the right), w, h: half the width and half the height that must fit }
  const cam = { t: V(0, 1, 0), az: 0, el: 20, d: 30, dock: 0 }, off = { az: 0, el: 0, x: 0, zoom: 1 };
  let W = 1, H = 1, dock = 0, view = null, ride = null, flight = null, shakeT = 0, shakeA = 0, seen = 14, topBar = 62;
  const tanF = Math.tan(FOV * RAD / 2);
  function place(v) { const hh = Math.max(0.3, (H - dock - topBar) / H), d = Math.max(v.h / (tanF * hh), v.w / (tanF * W / H * 0.95)); return { t: V(...v.t), az: v.az || 0, el: v.el || 0, d, dock }; }
  function aimSun() { const r = Math.min(19, Math.max(3.4, seen)), s = sun.shadow.camera; sun.target.position.copy(cam.t); sun.position.copy(cam.t).addScaledVector(sunDir, 40); moon.target.position.copy(cam.t); moon.position.copy(cam.t).add(V(9, 14, -20)); if (s.right !== r) { Object.assign(s, { left: -r, right: r, top: r, bottom: -r, near: 8, far: 80 }); s.updateProjectionMatrix(); } renderer.shadowMap.needsUpdate = true; }
  function go(v, o = {}) {
    view = v; if (!o.keep) Object.assign(off, { az: 0, el: 0, x: 0, zoom: 1 }); const to = place(v); seen = Math.max(v.w, v.h) * 1.6;
    const from = { t: cam.t.clone(), az: cam.az, el: cam.el, d: cam.d, dock: cam.dock }, da = ((to.az - from.az + 540) % 360) - 180; if (flight) flight.on = false;
    const f = flight = { on: true }, set = k => { if (!f.on) return; cam.t.lerpVectors(from.t, to.t, k); cam.az = from.az + da * k; cam.el = from.el + (to.el - from.el) * k; cam.d = Math.exp(Math.log(from.d) + (Math.log(to.d) - Math.log(from.d)) * k); cam.dock = from.dock + (to.dock - from.dock) * k; };
    if (o.instant || RM) { set(1); aimSun(); return Promise.resolve(); }
    return tween(o.dur || 1200, set).then(() => { if (f.on) { flight = null; aimSun(); } });
  }
  function setDock(px) { if (Math.abs(px - dock) < 4) return; dock = px; if (view) go(view, { dur: 420, keep: true }); }
  const eye = V(0, 0, 0), look = V(0, 0, 0);
  function aim(dt, t) {
    if (ride) { ride(camera, dt); if (camera.view?.enabled) camera.clearViewOffset(); return; }
    const sway = RM ? 0 : 1, az = (cam.az + off.az + Math.sin(t * 0.35) * 0.7 * sway) * RAD, el = Math.min(80, Math.max(2, cam.el + off.el + Math.sin(t * 0.27) * 0.35 * sway)) * RAD, d = cam.d * off.zoom;
    look.set(cam.t.x + off.x, cam.t.y, cam.t.z); eye.set(Math.sin(az) * Math.cos(el), Math.sin(el), Math.cos(az) * Math.cos(el)).multiplyScalar(d).add(look);
    if (shakeT > 0) { shakeT -= dt; const q = shakeA * shakeT * 2 * cam.d * 0.03; eye.x += (Math.random() - 0.5) * q; eye.y += (Math.random() - 0.5) * q; look.y += (Math.random() - 0.5) * q; }
    camera.position.copy(eye); camera.lookAt(look); camera.setViewOffset(W, H, 0, (cam.dock - topBar) / 2, W, H);
  }
  // the finger turns the picture a little; on the map it slides along the room
  function drag(dx, dy) { off.az = Math.max(-38, Math.min(38, off.az - dx * 0.22)); off.el = Math.max(-12, Math.min(24, off.el + dy * 0.14)); }
  function slide(dx, lim) { off.x = Math.max(-lim, Math.min(lim, off.x - dx * cam.d * tanF * 2 / H)); }
  function zoom(k) { off.zoom = Math.min(1.15, Math.max(0.45, off.zoom * k)); }

  /* ---------- what is under the finger ---------- */
  const P = V(0, 0, 0), ndc = new THREE.Vector2(), ray = new THREE.Raycaster();
  function onScreen(p) { P.copy(p).project(camera); return { x: (P.x + 1) / 2 * W, y: (1 - P.y) / 2 * H, back: P.z > 1 }; }
  // hots: [{ id, at: () => a point of the world, r }]. The nearest to the finger, with room for a child's one (never less than 28 pixels)
  function hit(x, y, hots) { let best = null, bs = 1.05; for (const h of hots) { const q = h.at(), s = onScreen(q); if (s.back) continue; const r = Math.max(28, h.r * H / (2 * camera.position.distanceTo(q) * tanF)), k = Math.hypot(s.x - x, s.y - y) / r; if (k < bs) { bs = k; best = h; } } return best; }
  // the point a finger touches on the upright plane that goes through q, facing the camera
  const plane = new THREE.Plane(), nrm = V(0, 0, 0);
  function onWall(x, y, q) { ndc.set(x / W * 2 - 1, 1 - y / H * 2); ray.setFromCamera(ndc, camera); camera.getWorldDirection(nrm); nrm.y = 0; nrm.normalize(); plane.setFromNormalAndCoplanarPoint(nrm, q); return ray.ray.intersectPlane(plane, V(0, 0, 0)); }

  /* ---------- sparks (they shine) and puffs (smoke, steam, fog) ---------- */
  function cloud(N, blending, frag, order) {
    const p = new Float32Array(N * 3), c = new Float32Array(N * 4), s = new Float32Array(N), g = new THREE.BufferGeometry(), list = [];
    g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('col', new THREE.BufferAttribute(c, 4)); g.setAttribute('size', new THREE.BufferAttribute(s, 1));
    const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending, uniforms: { h: { value: 800 } },
      vertexShader: 'attribute vec4 col; attribute float size; varying vec4 c; varying float id; uniform float h; void main(){ c = col; id = float(gl_VertexID); vec4 q = modelViewMatrix * vec4(position, 1.); gl_PointSize = min(900., size * h / max(.2, -q.z)); gl_Position = projectionMatrix * q; }',
      fragmentShader: `varying vec4 c; varying float id; void main(){ vec2 q = gl_PointCoord - .5; float r = length(q) * 2.; ${frag}\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}` });
    const pts = new THREE.Points(g, m); pts.frustumCulled = false; pts.renderOrder = order; scene.add(pts);
    return { list, m, add: x => { if (list.length < N) list.push(x); }, step(dt, f) {
      for (let i = list.length - 1; i >= 0; i--) { const q = list[i]; q.life -= dt; if (q.life <= 0) { list[i] = list.at(-1); list.pop(); continue; } q.v.y -= q.g * dt; q.v.multiplyScalar(1 - (1 - q.drag) * dt * 60); q.p.addScaledVector(q.v, dt); if (q.floor != null && q.p.y < q.floor) { q.p.y = q.floor; q.v.y *= -0.35; } }
      list.forEach((q, i) => { p[i * 3] = q.p.x; p[i * 3 + 1] = q.p.y; p[i * 3 + 2] = q.p.z; f(q, i, c, s); });
      g.setDrawRange(0, list.length); pts.visible = list.length > 0; if (list.length) for (const n of ['position', 'col', 'size']) g.attributes[n].needsUpdate = true;
    } };
  }
  const C = c => c.isColor ? c : new THREE.Color(c);
  const sparks = cloud(2600, THREE.AdditiveBlending, 'float a = pow(max(0., 1. - r), 1.8); gl_FragColor = vec4(c.rgb * a * 3.2, a);', 30);
  const puffs = cloud(420, THREE.NormalBlending, 'float a = smoothstep(1., .1, r + .16 * sin(atan(q.y, q.x) * 3. + id * 2.1) * r); gl_FragColor = vec4(c.rgb * (1.05 - q.y * .5), a * c.a);', 28);
  function spark(p, v, c, o = {}) { sparks.add({ p: p.clone(), v, c: C(c), s: o.s || 0.1, life: o.life || 0.9, max: o.life || 0.9, g: o.g ?? 3, drag: o.drag ?? 0.98, floor: o.floor }); }
  function sparkle(at, n = 14, c = 0xFFD86B, o = {}) { const pw = o.power || 1.6; for (let i = 0; i < (RM ? n / 4 : n); i++) { const a = Math.random() * 6.283, r = Math.random(); spark(at, V(Math.cos(a) * pw * r, pw * (0.35 + Math.random() * 0.9), Math.sin(a) * pw * r), c, { life: 0.5 + Math.random() * 0.6, ...o }); } }
  // a ball of sparks that opens: a firework
  function boom(p, cs, big = 1) { const n = Math.round(150 * big); for (let i = 0; i < n; i++) { const y = Math.random() * 2 - 1, a = Math.random() * 6.283, r = Math.sqrt(1 - y * y), v = (4.6 + Math.random() * 0.9) * big; spark(p, V(Math.cos(a) * r * v, y * v, Math.sin(a) * r * v), cs[i % cs.length], { s: big > 0.6 ? 0.3 + big * 0.16 : 0.2, life: (big > 0.6 ? 1.6 : 1.1) + Math.random() * 0.8, g: 1.8, drag: 0.955 }); } }
  // a puff: o { s size, grow, life, a how thick, g (negative: it goes up), drag }
  function puff(p, v, c, o = {}) { puffs.add({ p: p.clone(), v, c: C(c), s: o.s || 0.3, grow: o.grow ?? 1, life: o.life || 1.6, max: o.life || 1.6, a: o.a ?? 0.5, g: o.g ?? -0.3, drag: o.drag ?? 0.98, floor: o.floor }); }
  const NC = 200, conf = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.075, 0.12), new THREE.MeshBasicMaterial({ side: THREE.DoubleSide }), NC), bits = [], O = new THREE.Object3D(); conf.frustumCulled = false; conf.count = 0; scene.add(conf);
  const CP = [0xFF4F9A, 0xFFC629, 0x3FD98A, 0x4FC3FF, 0xFFFFFF, 0xA062F5].map(C);
  function confetti(at, n = 90, k = 1) { if (RM) return; for (let i = 0; i < n && bits.length < NC; i++) { const a = Math.random() * 6.283; bits.push({ p: at.clone(), v: V(Math.cos(a) * 2 * Math.random() * k, (2.6 + Math.random() * 2.6) * k, Math.sin(a) * 2 * Math.random() * k), r: V(Math.random() * 6, Math.random() * 6, 0), w: V(Math.random() * 9 - 4, Math.random() * 9 - 4, 0), life: 2.6 + Math.random(), c: CP[i % 6], s: k }); } }
  function party(dt) {
    sparks.step(dt, (q, i, c, s) => { const k = Math.min(1, q.life / q.max * 1.6); c[i * 4] = q.c.r * k; c[i * 4 + 1] = q.c.g * k; c[i * 4 + 2] = q.c.b * k; c[i * 4 + 3] = 1; s[i] = q.s * (0.4 + 0.6 * k); });
    puffs.step(dt, (q, i, c, s) => { const t = 1 - q.life / q.max; c[i * 4] = q.c.r; c[i * 4 + 1] = q.c.g; c[i * 4 + 2] = q.c.b; c[i * 4 + 3] = q.a * Math.min(1, t * 7) * Math.min(1, (1 - t) * 1.8); s[i] = q.s * (1 + q.grow * t); });
    for (let i = bits.length - 1; i >= 0; i--) { const b = bits[i]; b.life -= dt; if (b.life <= 0) { bits.splice(i, 1); continue; } b.v.y -= 4 * dt; b.v.multiplyScalar(0.982); b.p.addScaledVector(b.v, dt); b.r.addScaledVector(b.w, dt); }
    bits.forEach((b, i) => { O.position.copy(b.p); O.rotation.set(b.r.x, b.r.y, 0); O.scale.setScalar(Math.min(1, b.life) * b.s); O.updateMatrix(); conf.setMatrixAt(i, O.matrix); conf.setColorAt(i, b.c); });
    conf.count = bits.length; if (bits.length) { conf.instanceMatrix.needsUpdate = true; conf.instanceColor.needsUpdate = true; }
  }

  /* ---------- quality: from 3 (everything) to 0 ---------- */
  // a tablet starts in the middle, and goes up if it has power to spare; what it could not do is remembered for the visit
  let Q = matchMedia('(pointer: coarse)').matches ? 1 : 3, roof = 3, composer = null, bloom = null, glare = 0.9; const onQ = [];
  try { const s = sessionStorage.getItem('lab-q'); if (s !== null) Q = Math.min(3, Math.max(0, +s || 0)); } catch (e) { /* no storage: the best */ }
  function quality(q) {
    Q = q; try { sessionStorage.setItem('lab-q', q); } catch (e) { /* only a memory */ }
    renderer.setPixelRatio(Math.min(devicePixelRatio || 1, [1, 1.25, 1.5, 1.9][q])); const s = q > 1 ? 2048 : 1024; if (sun.shadow.mapSize.x !== s) { sun.shadow.mapSize.set(s, s); sun.shadow.map?.dispose(); sun.shadow.map = null; }
    composer?.dispose(); composer = bloom = null; renderer.toneMapping = THREE.NeutralToneMapping; renderer.toneMappingExposure = 1;
    if (q >= 1) {
      renderer.toneMapping = THREE.NoToneMapping; composer = new EffectComposer(renderer, { frameBufferType: THREE.HalfFloatType, multisampling: q >= 2 ? 4 : 0 }); composer.addPass(new RenderPass(scene, camera));
      if (q === 3) { const ao = new N8AOPostPass(scene, camera, 1, 1); Object.assign(ao.configuration, { aoRadius: 0.9, distanceFalloff: 0.6, intensity: 2.6, halfRes: true, depthAwareUpsampling: true, gammaCorrection: false }); ao.configuration.color = new THREE.Color(0x0A0620); ao.setQualityMode('Performance'); composer.addPass(ao); }
      bloom = new BloomEffect({ intensity: glare, luminanceThreshold: 1.0, luminanceSmoothing: 0.25, mipmapBlur: true, radius: 0.72, levels: q > 1 ? 7 : 5 });
      composer.addPass(new EffectPass(camera, bloom, new VignetteEffect({ offset: 0.28, darkness: 0.55 }), new ToneMappingEffect({ mode: ToneMappingMode.NEUTRAL })));
    }
    for (const f of onQ) f(q); resize(); renderer.shadowMap.needsUpdate = true;
  }
  function resize() {
    W = innerWidth; H = innerHeight; topBar = H < 520 ? 44 : 62; renderer.setSize(W, H, false); camera.aspect = W / H; if (composer) composer.setSize(W, H, false);
    for (const c of [sparks, puffs]) c.m.uniforms.h.value = H * renderer.getPixelRatio() / (2 * tanF); camera.updateProjectionMatrix(); if (view) go(view, { instant: true });
  }
  addEventListener('resize', resize);

  /* ---------- the loop ---------- */
  const tw = [], every = new Set(); let last = performance.now(), n = 0, slow = 0, count = 0, good = 0, raf = 0;
  // tween(ms, step(k), how it eases): resolves at the end; with reduced motion it goes straight there
  function tween(ms, step, e = ease) { if (!ms || RM) { step(1); return Promise.resolve(); } return new Promise(res => tw.push({ t0: performance.now(), ms, step, e, res })); }
  const stats = { ms: 0 };
  function frame(t) {
    raf = requestAnimationFrame(frame);
    const raw = (t - last) / 1000; last = t; const dt = Math.min(0.05, Math.max(0, raw)); time.value += dt; n++;
    for (const x of tw.slice()) { const k = Math.min(1, Math.max(0, (t - x.t0) / x.ms)); x.step(x.e(k)); if (k >= 1) { tw.splice(tw.indexOf(x), 1); x.res(); } }
    for (const f of [...every]) f(dt, time.value);
    if (blaze > 0.02 || lamps[2].intensity) { blaze *= Math.exp(-dt * blazeFall); lamps[2].intensity = blaze > 0.02 ? blaze : 0; }
    party(dt); aim(dt, time.value); if (n % (Q > 1 ? 2 : 4) === 0) renderer.shadowMap.needsUpdate = true;
    composer ? composer.render(dt) : renderer.render(scene, camera);
    // fifty frames in a row that come late: one step down (never up again in this visit)
    if (n > 100 && raw < 0.4) { slow += raw; if (++count === 50) { stats.ms = slow / count * 1000; if (!lock && stats.ms > 27 && Q > 0) { roof = Q - 1; quality(Q - 1); n = 0; } else if (!lock && stats.ms < 18.5 && Q < roof) { if (++good === 3) { good = 0; quality(Q + 1); n = 0; } } else good = 0; slow = count = 0; } }
  }
  let lock = false;
  // a graphics card that gives up: the page comes back by itself with a simpler picture (three times at most)
  canvas.addEventListener('webglcontextlost', () => { let k = 0; try { k = +sessionStorage.getItem('lab-lost') || 0; sessionStorage.setItem('lab-lost', k + 1); sessionStorage.setItem('lab-q', Math.max(0, Q - 2)); } catch (e) { return; } if (k < 3) setTimeout(() => location.reload(), 400); });
  document.addEventListener('visibilitychange', () => { cancelAnimationFrame(raf); if (!document.hidden) { last = performance.now(); raf = requestAnimationFrame(frame); } });
  function start() { quality(Q); aimSun(); last = performance.now(); raf = requestAnimationFrame(frame); }

  return { THREE, scene, camera, renderer, time, sun, hemi, start, tween, stats, light, flash, get Q() { return Q; }, quality, onQuality: f => onQ.push(f), lock: v => { lock = v; },
    every(f) { every.add(f); return () => every.delete(f); }, go, setDock, drag, slide, zoom, get view() { return view; }, get ride() { return ride; }, setRide(f) { ride = f; if (!f) { camera.up.set(0, 1, 0); camera.fov = FOV; camera.updateProjectionMatrix(); } },
    seen(r, t) { seen = r; if (t) cam.t.copy(t); aimSun(); }, shake(a = 0.5, s = 0.45) { if (!RM) { shakeT = s; shakeA = a; } }, glare(k) { if (bloom) bloom.intensity = k; glare = k; },
    onScreen, hit, onWall, spark, sparkle, boom, puff, confetti, get size() { return { w: W, h: H, dock }; } };
}
