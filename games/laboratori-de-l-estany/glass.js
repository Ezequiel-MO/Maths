// Glass and what is inside it: vessels turned on a lathe, liquids with a real level (they slosh, they hold layers, they swirl and shine), the
// marks of a measuring jug, the stream that falls from a spout and the bubbles that go up.
import { THREE, V, canvasTex, ease } from '../../shared/diorama.js';

const v2 = (a, b) => new THREE.Vector2(a, b);
/* ---------- glass ---------- */
// It adds what it mirrors to what is behind, and thickens at the edges as real glass does
const GL = new Map();
export function glassMat(tint = 0xBFEFFF, o = {}) {
  const key = tint + JSON.stringify(o); if (GL.has(key)) return GL.get(key);
  const m = new THREE.MeshPhysicalMaterial({ color: 0x000000, roughness: o.rough ?? 0.04, metalness: 0, ior: 1.5, specularIntensity: 1, envMapIntensity: o.env ?? 1.5, transparent: true, depthWrite: false, side: o.side ?? THREE.DoubleSide, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor });
  m.onBeforeCompile = s => { s.uniforms.tint = { value: new THREE.Color(tint) }; s.uniforms.body = { value: o.body ?? 0.05 };
    s.fragmentShader = 'uniform vec3 tint; uniform float body;\n' + s.fragmentShader.replace('#include <opaque_fragment>', 'float fr = pow(1. - abs(dot(normalize(normal), normalize(vViewPosition))), 2.4);\n gl_FragColor = vec4(outgoingLight * .9 + tint * (fr * .34 + body * .3), clamp(body + fr * .42, 0., 1.));'); };
  m.customProgramCacheKey = () => 'glass'; GL.set(key, m); return m;
}

/* ---------- liquid ---------- */
const NL = 6;
const NOISE = `float h1(vec3 p){ return fract(sin(dot(p, vec3(127.1, 311.7, 74.7))) * 43758.5453); }
  float ns(vec3 p){ vec3 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(mix(h1(i), h1(i + vec3(1,0,0)), f.x), mix(h1(i + vec3(0,1,0)), h1(i + vec3(1,1,0)), f.x), f.y), mix(mix(h1(i + vec3(0,0,1)), h1(i + vec3(1,0,1)), f.x), mix(h1(i + vec3(0,1,1)), h1(i + vec3(1,1,1)), f.x), f.y), f.z); }
  float fb(vec3 p){ return ns(p) * .55 + ns(p * 2.1 + 3.) * .3 + ns(p * 4.3 + 7.) * .15; }`;
function liquidMat(time) {
  const U = { time, pc: { value: V(0, 0, 0) }, pn: { value: V(0, 1, 0) }, n: { value: 1 }, top: { value: new Float32Array(NL) }, col: { value: Array.from({ length: NL }, () => new THREE.Color(0x20A0FF)) }, col2: { value: new THREE.Color(0xffffff) }, swirl: { value: 0 }, glow: { value: 0.12 }, glit: { value: 0 }, axis: { value: V(0, 0, 0) }, fizz: { value: 0 } };
  const vert = 'varying vec3 w; varying vec3 nw; void main(){ vec4 p = modelMatrix * vec4(position, 1.); w = p.xyz; nw = normalize(mat3(modelMatrix) * normal); gl_Position = projectionMatrix * viewMatrix * p; }';
  const head = `uniform float time, swirl, glow, glit, fizz; uniform vec3 pc, pn, axis, col2; uniform int n; uniform float top[${NL}]; uniform vec3 col[${NL}]; varying vec3 w; varying vec3 nw; ${NOISE}
    vec3 tone(vec3 p){ vec3 c = col[0]; for (int i = 1; i < ${NL}; i++) { if (i >= n) break; c = mix(c, col[i], smoothstep(-.02, .02, p.y - top[i - 1] - sin(p.x * 5. + time) * .006)); }
      if (swirl > .001) { vec3 q = p - axis; float a = time * .7 - length(q.xz) * 1.6, s = sin(a), k = cos(a); q.xz = mat2(k, -s, s, k) * q.xz; float f = fb(q * vec3(2.6, 1.7, 2.6) + vec3(0., time * .16, 0.) + fb(q * 2.2 + time * .2) * 1.6); c = mix(c, col2, smoothstep(.4, .68, f) * swirl); }
      return c; }
    float glitter(vec3 p){ if (glit <= 0.) return 0.; vec3 q = p; float a = time * .5; q.xz = mat2(cos(a), -sin(a), sin(a), cos(a)) * (q.xz - axis.xz); q.y -= time * .06; vec3 g = floor(q * 26.); float r = h1(g); return step(.93, r) * smoothstep(.5, .1, length(fract(q * 26.) - .5)) * (.4 + .6 * sin(time * 3. + r * 400.)) * glit; }`;
  const tail = '\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}';
  const body = new THREE.ShaderMaterial({ uniforms: U, side: THREE.DoubleSide, vertexShader: vert, fragmentShader: head + `
    void main(){ float d = dot(w - pc, pn); if (d > 0.) discard; vec3 e = normalize(cameraPosition - w), N = normalize(nw), c = tone(w); float up = -d;
      if (!gl_FrontFacing) { c = c * 1.05 + .10; gl_FragColor = vec4(c * (1. + glow), 1.); }
      else { float nv = clamp(dot(N, e), 0., 1.), rim = pow(1. - nv, 2.); vec3 L = normalize(vec3(-.55, .55, .75)), R = reflect(-e, N); float sp = pow(max(dot(R, L), 0.), 60.), wide = smoothstep(.72, .98, dot(R, normalize(vec3(-.95, .1, .45))));
        vec3 k = c * (.50 + .42 * nv + .12 * N.y) + c * c * rim * .9 + c * smoothstep(1.4, 0., up) * .14; k += (c * .5 + .5) * (sp * .9 + wide * .16); k = mix(k, k * 1.25 + .06, smoothstep(.055, .0, up));
        k += fizz * step(.74, ns(vec3(w.x * 22., w.y * 22. - time * 9., w.z * 22.))) * (.35 + .5 * c); k *= 1. + glow * (1.4 + 1.2 * nv); k += vec3(1.5, 1.35, 1.1) * glitter(w); gl_FragColor = vec4(k, 1.); }` + tail });
  const surf = new THREE.ShaderMaterial({ uniforms: { ...U, hit: { value: V(0, 0, 0) }, ripple: { value: 0 }, sr: { value: 0.5 } }, vertexShader: vert, fragmentShader: 'uniform vec3 hit; uniform float ripple, sr;\n' + head + `
    void main(){ vec3 e = normalize(cameraPosition - w), c = tone(w - pn * .03); float r = length(w.xz - hit.xz), q = sin(r * 34. - time * 17.) * ripple * exp(-r * 3.2), z = sin(w.x * 9. + time * 1.7) * sin(w.z * 8. - time * 1.3) * .12; vec3 N = normalize(vec3(q * .6 + z * .16, 1., q * .5 - z * .13));
      float fr = pow(1. - max(dot(N, e), 0.), 3.), sp = pow(max(dot(reflect(-e, N), normalize(vec3(-.4, .85, -.45))), 0.), 28.); float edge = smoothstep(sr * .82, sr, length(w.xz - axis.xz));
      vec3 k = c * (.78 + .3 * q) + vec3(.75, .85, 1.) * (fr * .26 + sp * .8) + c * edge * .35; k *= 1. + glow * 1.5; k += vec3(1.5, 1.35, 1.1) * glitter(w); gl_FragColor = vec4(k, 1.);` + tail });
  return { U, body, surf };
}

// how the inside of a vessel fills: prof is its inner outline as [radius, height] from the bottom up; at(k) the height when a part k is full
function filler(prof) {
  const N = 90, y0 = prof[0][1], y1 = prof.at(-1)[1], rAt = y => { for (let i = 1; i < prof.length; i++) if (y <= prof[i][1]) { const [ra, a] = prof[i - 1], [rb, b] = prof[i]; return b === a ? rb : ra + (rb - ra) * (y - a) / (b - a); } return prof.at(-1)[0]; };
  const cum = [0]; for (let i = 0; i < N; i++) { const y = y0 + (i + 0.5) / N * (y1 - y0); cum.push(cum[i] + rAt(y) ** 2); }
  return { y0, y1, rAt, at(k) { const v = Math.min(1, Math.max(0, k)) * cum[N]; let i = 0; while (i < N && cum[i + 1] < v) i++; const d = cum[i + 1] - cum[i]; return y0 + (i + (d ? (v - cum[i]) / d : 0)) / N * (y1 - y0); } };
}
const lathe = (pts, seg = 56) => new THREE.LatheGeometry(pts.map(p => v2(...p)), seg);

// the shapes, as inner outlines; full is how much of the height is «full», the rest is free rim
export const SHAPES = {
  gerra: { prof: [[0.01, 0], [0.56, 0], [0.62, 0.05], [0.62, 1.9]], rim: 0.16, foot: 0.66 },
  got: { prof: [[0.01, 0], [0.52, 0], [0.58, 0.05], [0.66, 1.5]], rim: 0.14, foot: 0.56 },
  matras: { prof: [[0.01, 0], [0.8, 0], [0.88, 0.05], [0.9, 0.12], [0.62, 0.78], [0.36, 1.3], [0.27, 1.5]], neck: [[0.25, 1.62], [0.25, 1.95], [0.31, 2.02]], foot: 0.86 },
  rodo: { prof: Array.from({ length: 15 }, (_, i) => { const a = -Math.PI / 2 + i / 14 * (Math.PI - 0.36); return [Math.max(0.01, Math.cos(a) * 0.92), 0.92 + Math.sin(a) * 0.92]; }), neck: [[0.24, 1.9], [0.24, 2.35], [0.32, 2.44]] },
  tanc: { prof: [[0.01, 0], [0.7, 0], [0.74, 0.03], [0.74, 2.2]], rim: 0.08, foot: 0.8 },
  lava: { prof: [[0.01, 0], [0.4, 0], [0.56, 0.5], [0.52, 1.1], [0.3, 1.9]], rim: 0.02 },
  proveta: { prof: [[0.01, 0], [0.27, 0], [0.3, 0.03], [0.3, 2.1]], rim: 0.12, foot: 0.46 },
  tub: { prof: [[0.01, 0], [0.06, 0.01], [0.1, 0.05], [0.11, 0.12], [0.11, 0.6]], rim: 0.1 },
  tassa: { prof: [[0.01, 0], [0.2, 0], [0.27, 0.06], [0.3, 0.42]], rim: 0.04 },
  gotet: { prof: [[0.01, 0], [0.19, 0], [0.21, 0.03], [0.25, 0.52]], rim: 0.07 },
  canti: { prof: [[0.01, 0], [0.36, 0], [0.44, 0.08], [0.46, 0.5], [0.34, 0.95], [0.3, 1.1]], rim: 0.16 },
  pot: { prof: [[0.01, 0], [0.2, 0], [0.22, 0.03], [0.22, 0.4]], neck: [[0.17, 0.46], [0.17, 0.54]] }
};
// A vessel of glass with its liquid. set(k) is how full it is, from 0 to 1 (of its measure). Its group can be moved and tilted: the liquid
// stays level by itself, and sloshes
export function vessel(E, shape, o = {}) {
  const S = SHAPES[shape], F = filler(S.prof), g = new THREE.Group(), s = o.s || 1; g.scale.setScalar(s);
  const outer = S.prof.map(([r, y]) => [r + (r > 0.02 ? 0.028 : 0), y ? y : -0.03]); if (S.rim) { const [r, y] = S.prof.at(-1), [q] = S.prof.at(-2); outer.push([r + 0.028 + (r - q) * 0.2, y + S.rim * 0.8], [r + 0.07, y + S.rim]); } if (S.neck) outer.push(...S.neck.map(([r, y]) => [r + 0.02, y]));
  const glass = new THREE.Mesh(lathe(outer), o.glass || glassMat(o.tint)); glass.renderOrder = 12; g.add(glass);
  const lip = outer.at(-1), rim = new THREE.Mesh(new THREE.TorusGeometry(lip[0], 0.022, 10, 48).rotateX(Math.PI / 2).translate(0, lip[1], 0), glassMat(0xE6FBFF, { body: 0.3 })); rim.renderOrder = 13; g.add(rim);
  if (S.foot) { const f = new THREE.Mesh(new THREE.CylinderGeometry(S.foot, S.foot + 0.03, 0.05, 48).translate(0, -0.055, 0), glassMat(0xD8F6FF, { body: 0.16 })); f.renderOrder = 11; g.add(f); }
  const M = liquidMat(E.time), body = new THREE.Mesh(lathe(S.prof.map(([r, y]) => [Math.max(0.001, r - 0.012), y])), M.body), disc = new THREE.Mesh(new THREE.CircleGeometry(1, 48).rotateX(-Math.PI / 2), M.surf); body.renderOrder = 2; disc.renderOrder = 3; g.add(body, disc); body.visible = disc.visible = false; body.castShadow = !!o.shadow;
  let k = 0; const sl = { x: 0, z: 0, vx: 0, vz: 0 }, was = V(0, 0, 0), up = V(0, 1, 0), pos = V(0, 0, 0), UP = V(0, 1, 0), q = new THREE.Quaternion(), qi = new THREE.Quaternion(); let first = true;
  const lv = []; // layers: { k: how much of the vessel, c }
  function paint() { M.U.n.value = Math.max(1, lv.length); let sum = 0; lv.forEach((l, i) => { sum += l.k; M.U.col.value[i].copy(l.c); M.U.top.value[i] = pos.set(0, F.at(sum), 0).applyMatrix4(g.matrixWorld).y; }); }
  function set(x) { k = Math.max(0, x); if (lv.length < 2) { if (lv[0]) lv[0].k = k; } }
  function color(c, i = 0) { if (!lv[i]) lv[i] = { k, c: new THREE.Color(c) }; else lv[i].c.set(c); if (lv.length === 1) lv[0].k = k; }
  const off = E.every(dt => {
    const on = k > 0.0015; body.visible = on; if (!on) { disc.visible = false; return; }
    g.updateWorldMatrix(true, false); g.getWorldQuaternion(q); up.copy(UP).applyQuaternion(q); g.getWorldPosition(pos); if (first) { was.copy(pos); first = false; }
    const ax = (pos.x - was.x) / Math.max(dt, 0.008), az = (pos.z - was.z) / Math.max(dt, 0.008); was.copy(pos);
    sl.vx += (-sl.x * 90 - ax * 0.5) * dt; sl.vz += (-sl.z * 90 - az * 0.5) * dt; sl.vx *= Math.exp(-dt * 1.9); sl.vz *= Math.exp(-dt * 1.9); sl.x = Math.max(-0.35, Math.min(0.35, sl.x + sl.vx * dt)); sl.z = Math.max(-0.35, Math.min(0.35, sl.z + sl.vz * dt));
    const y = F.at(k), tilt = up.y < 0.995; M.U.pn.value.set(sl.x, 1, sl.z).normalize();
    // tilted, the level is the plane that goes through the middle of what is left, raised a little so it reaches the spout
    M.U.pc.value.set(0, y, 0).applyMatrix4(g.matrixWorld); M.U.axis.value.copy(pos); paint();
    disc.visible = !tilt; if (!tilt) { const r = Math.max(0.01, F.rAt(y) - 0.012); disc.position.set(0, y - 0.0015, 0); disc.scale.set(r, 1, r); disc.quaternion.setFromUnitVectors(UP, M.U.pn.value).premultiply(qi.copy(q).invert()); M.surf.uniforms.sr.value = r * s; }
  });
  return { g, F, S, U: M.U, get k() { return k; }, set, color, layers(a) { lv.length = 0; a.forEach(x => lv.push({ k: x.k, c: new THREE.Color(x.c) })); k = a.reduce((t, x) => t + x.k, 0); }, get lv() { return lv; },
    // pours and empties smoothly
    to(x, ms = 700) { const a = k; return E.tween(ms, q => set(a + (x - a) * q)); }, tint(c, ms = 600) { const a = lv[0]?.c.clone() || new THREE.Color(c), b = new THREE.Color(c); return E.tween(ms, q => { color(a.clone().lerp(b, q)); }); },
    nudge(a = 1) { sl.vx += (Math.random() - 0.5) * 3 * a; sl.vz += (Math.random() - 0.5) * 3 * a; }, ripple(at, a) { if (at) M.surf.uniforms.hit.value.copy(at); M.surf.uniforms.ripple.value = a; }, glow(x) { M.U.glow.value = x; }, swirl(x, c) { M.U.swirl.value = x; if (c) M.U.col2.value.set(c); }, glitter(x) { M.U.glit.value = x; }, fizz(x) { M.U.fizz.value = x; },
    y: x => F.at(x), point: x => V(0, F.at(x), 0).applyMatrix4(g.matrixWorld), mouth: () => V(0, outer.at(-1)[1], 0).applyMatrix4(g.matrixWorld), radius: x => F.rAt(F.at(x)) * s, dispose() { off(); glass.geometry.dispose(); body.geometry.dispose(); disc.geometry.dispose(); M.body.dispose(); M.surf.dispose(); rim.geometry.dispose(); g.removeFromParent(); } };
}

/* ---------- the marks of a measuring jug ---------- */
// painted on a band of film round the front. J: { cap, tick, left: [[ml, text]...], right }
export function marks(ves, J) {
  const { F } = ves, y0 = F.y0, H = F.y1 - y0, R = F.rAt(F.y1 * 0.6) + 0.036, arc = 2.0, rb = F.rAt(y0 + 0.06) + 0.036, rt = F.rAt(F.y1) + 0.036, w = 1024, pad = 70, h = Math.round(w * H / (R * arc)) + pad * 2;
  const tex = canvasTex(w, h, c => {
    const Y = v => h - pad - v / J.cap * (h - pad * 2); c.lineCap = 'round'; c.textBaseline = 'middle';
    const line = (x0, x1, y, t) => { c.strokeStyle = 'rgba(10,20,52,.85)'; c.lineWidth = t + 7; c.beginPath(); c.moveTo(x0, y); c.lineTo(x1, y); c.stroke(); c.strokeStyle = '#FFFFFF'; c.lineWidth = t; c.beginPath(); c.moveTo(x0, y); c.lineTo(x1, y); c.stroke(); };
    const text = (s, x, y, al, sz) => { c.font = `800 ${sz}px "Baloo 2", system-ui`; c.textAlign = al; c.lineJoin = 'round'; c.lineWidth = 15; c.strokeStyle = 'rgba(10,20,52,.88)'; c.strokeText(s, x, y + sz * 0.07); c.fillStyle = '#fff'; c.fillText(s, x, y + sz * 0.07); };
    const n = Math.round(J.cap / J.tick), at = (l, v) => (l || []).find(q => q[0] === v), fs = J.right?.length ? 112 : 138;
    for (let i = 1; i <= n; i++) { const v = i * J.tick, L = at(J.left, v), Rr = at(J.right, v), y = Y(v); if (J.left?.length || !J.right?.length) line(330, L ? 440 : 400, y, L ? 13 : 9); if (J.right?.length) line(w - 330, w - (Rr ? 440 : 400), y, Rr ? 13 : 9); if (L) text(L[1], 312, y, 'right', fs); if (Rr) text(Rr[1], w - 312, y, 'left', fs); }
  });
  const pp = pad / (h - pad * 2) * H, geo = new THREE.CylinderGeometry(rt, rb, H + pp * 2, 32, 1, true, -arc / 2, arc).translate(0, y0 + H / 2, 0);
  const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, toneMapped: false })); m.renderOrder = 16; ves.g.add(m); return m;
}
// the line to reach: a ring of light round the glass
export function aimRing(ves, k, c = 0xFFD23A) { const y = ves.F.at(k), r = ves.F.rAt(y) + 0.05, m = new THREE.Mesh(new THREE.TorusGeometry(r, 0.02, 10, 64).rotateX(Math.PI / 2).translate(0, y, 0), new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(1.7) })); m.renderOrder = 17; ves.g.add(m); return m; }

/* ---------- a stream that falls ---------- */
export function stream(E) {
  const seg = 26, rad = 9, geo = new THREE.CylinderGeometry(1, 1, 1, rad, seg, true).translate(0, 0.5, 0), U = { time: E.time, p0: { value: V(0, 0, 0) }, v0: { value: V(0, 0, 0) }, tA: { value: 0 }, tB: { value: 0 }, rr: { value: 0.05 }, c: { value: new THREE.Color(0x30A0FF) } };
  const m = new THREE.ShaderMaterial({ uniforms: U, side: THREE.DoubleSide, vertexShader: `uniform float time, tA, tB, rr; uniform vec3 p0, v0; varying vec3 nw; varying vec3 w; varying float s; void main(){ s = position.y; float t = mix(tA, tB, s); vec3 q = p0 + v0 * t + vec3(0., -4.9 * t * t, 0.); float sp = length(v0 + vec3(0., -9.8 * t, 0.)); float r = rr * inversesqrt(.55 + sp * .42) * (1. + .16 * sin(t * 60. - time * 26.) + .08 * sin(t * 113. - time * 41.)); vec3 n = vec3(position.x, 0., position.z); q += n * r; w = q; nw = n; gl_Position = projectionMatrix * viewMatrix * vec4(q, 1.); }`,
    fragmentShader: `uniform vec3 c; varying vec3 nw; varying vec3 w; void main(){ vec3 e = normalize(cameraPosition - w); float nv = abs(dot(normalize(nw), e)); vec3 k = c * (.62 + .5 * nv) + (c * .4 + .6) * pow(1. - abs(nv - .55) * 1.8 > 0. ? 1. - abs(nv - .55) * 1.8 : 0., 6.) * .5; gl_FragColor = vec4(k * 1.12, 1.);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}` });
  const mesh = new THREE.Mesh(geo, m); mesh.frustumCulled = false; mesh.visible = false; mesh.renderOrder = 4; E.scene.add(mesh);
  // from the spout (a point) with speed v down to the height floor: on opens it, off lets the tail fall
  let on = false, tail = 0, head = 0, floor = 0; const G = 9.8;
  const fall = () => { const b = U.v0.value.y, d = U.p0.value.y - floor; return (b + Math.sqrt(Math.max(0, b * b + 2 * G * d))) / G; };
  const off = E.every(dt => { if (!mesh.visible) return; const T = fall(); head = Math.min(T, head + dt * 1.15); if (on) tail = 0; else { tail += dt * 1.15; if (tail >= T) { mesh.visible = false; return; } } U.tA.value = Math.min(tail, head); U.tB.value = head; });
  return { open(p, v, c, r = 0.085) { U.p0.value.copy(p); U.v0.value.copy(v); U.c.value.set(c); U.rr.value = r; if (!on) { on = true; if (!mesh.visible) { head = tail = 0; mesh.visible = true; } } }, floor(y) { floor = y; }, close() { on = false; }, get on() { return on; }, get landed() { return mesh.visible && head >= fall() - 0.02; },
    end() { const t = fall(), p = U.p0.value, v = U.v0.value; return V(p.x + v.x * t, floor, p.z + v.z * t); }, dispose() { off(); mesh.removeFromParent(); geo.dispose(); m.dispose(); } };
}

/* ---------- bubbles that go up inside ---------- */
const BUB = new THREE.SphereGeometry(1, 10, 8); BUB.userData.shared = true;
export function bubbles(E, ves, n = 26, c = 0xffffff) {
  const m = new THREE.InstancedMesh(BUB, glassMat(c, { body: 0.35, env: 2 }), n), O = new THREE.Object3D(), b = Array.from({ length: n }, () => ({ y: Math.random(), a: (Math.random() - 0.5) * 2.6, r: 0.012 + Math.random() * 0.026, v: 0.35 + Math.random() * 0.5 })); m.frustumCulled = false; m.renderOrder = 14; ves.g.add(m); let rate = 0;
  const off = E.every((dt, t) => { m.visible = ves.k > 0.03 && rate > 0; if (!m.visible) return; const y1 = ves.F.at(ves.k), y0 = ves.F.y0; b.forEach((q, i) => { q.y += q.v * dt * rate / Math.max(0.4, y1 - y0); if (q.y > 1) { q.y = 0; q.a = (Math.random() - 0.5) * 2.6; } const y = y0 + 0.03 + (y1 - y0 - 0.05) * q.y, r = ves.F.rAt(y) - 0.02, a = q.a + Math.sin(t * 3 + i) * 0.05; O.position.set(Math.sin(a) * r, y, Math.cos(a) * r); O.scale.setScalar(q.r * (0.6 + q.y * 0.6) * (i / n < rate ? 1 : 0.001)); O.updateMatrix(); m.setMatrixAt(i, O.matrix); }); m.instanceMatrix.needsUpdate = true; });
  return { set(x) { rate = x; }, dispose() { off(); m.removeFromParent(); m.dispose(); } };
}
