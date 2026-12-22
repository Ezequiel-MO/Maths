// What the workshop shows: a tray with the loose apples on the right (the units) and the boxes of ten on the left (the tens), and the sum written as at school.
//   shop(host, { place, tone }) -> the things that can happen, each one a promise that ends when the eye has seen it
//   compte(el, { op, a, b })    -> the written sum, whose cells are filled while the apples move
import { sleep, RM } from '../../shared/util.js';
import { ease, merge } from '../../shared/diorama.js';
import { pentatonic } from '../../shared/audio.js';

const note = pentatonic(261.63), GREEN = 0x4DBB3C, BLUE = 0x2673EA;
const TOP = 5.1, LOW = -4.9, W = 12, UX = 2.95, TX = -2.95, ROW_T = 4.05, ROW_B = -1, WORK = -2.85, R = 0.37;
const SLOT = i => [UX + (i % 5 - 2) * 0.86, WORK + (i < 5 ? 0.43 : -0.43)];

export function shop(host, { place, tone }) {
  const el = document.createElement('div'); el.className = 'shop'; el.innerHTML = '<span class="zl t">Caixes de 10</span><span class="zl u">Pomes soltes</span><span class="zl g" hidden>Per a la granota</span><span class="cnt"></span><button class="zone" hidden></button>'; host.append(el);
  const [zt, zu, zg, cnt, zone] = el.children, dims = { w: W, top: TOP + 0.1, bottom: LOW - 0.3 }; let k = 40, box = null, onTap = null, hot = null, G = null, api;
  let rows = 1, apples = [], boxes = [], crate = null, carried = 0, given = { u: 0, t: 0 };

  /* ---------- the picture: with 3D, meshes; without it, small pieces of the page. Both answer to put(thing, x, y, scale) ---------- */
  let mk, bg = [];
  if (!place.flat) {
    const { THREE } = place, std = (c, o) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.5, ...o }); G = new THREE.Group();
    const wood = std(0xB5673A, { roughness: 0.4 }), red = std(GREEN, { roughness: 0.28 }), stem = std(0x6B4423), blue = std(BLUE, { roughness: 0.35 }), dark = std(0x123F86), box3 = (w, h, d, x = 0, y = 0, z = 0) => new THREE.BoxGeometry(w, h, d).translate(x, y, z);
    const add = (g, m, x, y, z, cast = false) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.castShadow = cast; o.receiveShadow = true; G.add(o); return o; };
    add(box3(W / 2 - 0.3, TOP - LOW - 0.5, 0.2), std(0xD9E8FF, { roughness: 0.95 }), TX, (TOP + LOW) / 2, -0.6); add(box3(W / 2 - 0.3, TOP - LOW - 0.5, 0.2), std(0xE2F5D6, { roughness: 0.95 }), UX, (TOP + LOW) / 2, -0.6);
    for (const y of [TOP - 0.3, LOW]) add(box3(W, 0.6, 1.3), wood, 0, y, 0, true); for (const x of [-W / 2 + 0.15, W / 2 - 0.15, 0]) add(box3(x ? 0.3 : 0.16, TOP - LOW, x ? 1.3 : 0.5), wood, x, (TOP + LOW) / 2, x ? 0 : -0.3, true);
    const strip = std(0xffffff, { roughness: 0.95, transparent: true, opacity: 0.55 });
    const pts = [[0, -0.3], [0.17, -0.34], [0.3, -0.2], [0.37, 0.05], [0.33, 0.24], [0.18, 0.33], [0.05, 0.26], [0, 0.22]].map(a => new THREE.Vector2(...a)), apple = new THREE.LatheGeometry(pts, 20), st = new THREE.CylinderGeometry(0.03, 0.03, 0.22, 6).translate(0.03, 0.36, 0);
    const low = new THREE.LatheGeometry(pts, 12), ten = merge(Array.from({ length: 10 }, (_, i) => { const [x, y] = SLOT(i); return low.clone().translate(x - UX, y - WORK, 0.1); }));
    const case_ = merge([box3(4.6, 1.95, 0.12, 0, 0, -0.45), box3(4.6, 0.14, 0.9, 0, 0.95), box3(4.6, 0.14, 0.9, 0, -0.95), box3(0.14, 2.04, 0.9, 2.3), box3(0.14, 2.04, 0.9, -2.3)]), inner = merge([box3(4.5, 0.05, 0.4, 0, 0, -0.2), ...[-1.29, -0.43, 0.43, 1.29].map(x => box3(0.05, 1.8, 0.4, x, 0, -0.2))]);
    const mesh = (g, m) => { const o = new THREE.Mesh(g, m); o.castShadow = o.receiveShadow = true; return o; };
    mk = {
      apple() { const g = new THREE.Group(); g.add(mesh(apple, red), mesh(st, stem)); g.rotation.x = 0.35; G.add(g); return g; },
      crate(fullOne) { const g = new THREE.Group(); g.add(mesh(case_, blue), mesh(inner, dark)); const f = mesh(ten, red); f.visible = fullOne; g.add(f); g.fill = v => { f.visible = v; }; G.add(g); return g; },
      strip(x, y, w, h) { const o = add(box3(w, h, 0.05), strip, x, y, -0.47); return o; },
      put(o, x, y, s = 1, z = 0) { o.position.set(x, y, z); o.scale.setScalar(Math.max(0.001, s)); }, drop(o) { G.remove(o); }
    };
    place.show(G, dims);
  } else {
    const piece = (cls, html = '') => { const e = document.createElement('i'); e.className = cls; e.innerHTML = html; el.insertBefore(e, zone); return e; };
    mk = { apple: () => piece('p2 poma'), crate: f => { const e = piece('p2 caixa' + (f ? ' plena' : ''), '<b></b>'.repeat(10)); e.fill = v => e.classList.toggle('plena', v); return e; }, strip: (x, y, w, h) => { const e = piece('p2 tira'); e.w = w; e.h = h; mk.put(e, x, y); return e; }, put(o, x, y, s = 1) { o.at = [x, y, s]; pin(o); }, drop: o => o.remove() };
  }
  const at = (x, y) => { if (!place.flat) { const q = place.project(x, y, 0.4); return [q.x - box.left, q.y - box.top]; } return [box.width / 2 + x * k, box.height / 2 + ((TOP + LOW) / 2 - y) * k]; };
  const pin = (e, [x, y, s = 1] = e.at) => { if (!box?.width) return; const [a, b] = at(x, y); e.style.translate = `calc(${a.toFixed(1)}px - 50%) calc(${b.toFixed(1)}px - 50%)`; if (e.classList.contains('p2')) e.style.scale = s; if (e.w) { e.style.width = e.w * k + 'px'; e.style.height = e.h * k + 'px'; } };
  function lay() { if (!box?.width) return; el.style.setProperty('--k', k.toFixed(2) + 'px'); pin(zt, [TX, TOP - 0.3]); pin(zu, [UX, TOP - 0.3]); pin(zg, [0, LOW + 0.02]); if (cnt.at) pin(cnt); if (hot) { const [x, y, w, h] = hot, [a, b] = at(x - w / 2, y + h / 2), [c, d] = at(x + w / 2, y - h / 2); Object.assign(zone.style, { left: a + 'px', top: b + 'px', width: c - a + 'px', height: d - b + 'px' }); } if (place.flat) el.querySelectorAll('.p2').forEach(e => pin(e)); }
  function fit() { box = host.getBoundingClientRect(); if (!box.width || !box.height) return; k = place.flat ? Math.min(box.height / (dims.top - dims.bottom), box.width / W) : place.fit({ x: box.left, y: box.top, w: box.width, h: box.height }); lay(); }
  const ro = new ResizeObserver(fit); ro.observe(host); addEventListener('resize', fit); zone.onclick = () => onTap?.();

  /* ---------- where things stay ---------- */
  const rowH = () => (ROW_T - ROW_B) / rows, rowY = r => ROW_T - rowH() * (r + 0.5);
  const per = () => rows > 2 ? 7 : 5, spot = (r, j, n) => { const q = per(), lines = Math.ceil(n / q), l = Math.floor(j / q); return [UX - 2.35 + (rows > 2 ? 0.72 : 0.9) * (j % q) + (rows > 2 ? 0 : 0.5), rowY(r) + ((lines - 1) / 2 - l) * (rows > 2 ? 0.74 : 0.86)]; };
  const boxSpot = (r, j, n) => { const lines = Math.ceil(n / 3), l = Math.floor(j / 3); return [TX - 1.72 + 1.72 * (j % 3), rowY(r) + ((lines - 1) / 2 - l) * 0.98]; };
  const S = 0.345;   // a full crate made small
  const glide = (o, x, y, s, ms = 380, hop = 0.8) => { const [x0, y0, s0] = o.pos; o.pos = [x, y, s]; return place.tween(ms, q => { const e = ease(q); mk.put(o.v, x0 + (x - x0) * e, y0 + (y - y0) * e + Math.sin(e * Math.PI) * hop, s0 + (s - s0) * e, 0.2 + Math.sin(e * Math.PI) * 1.6); if (q >= 1) mk.put(o.v, x, y, s); }); };
  const thing = (v, x, y, s) => { const o = { v, pos: [x, y, s] }; mk.put(v, x, y, s); return o; };
  const count = (n, x, y) => { cnt.textContent = n; cnt.at = [x, y]; cnt.classList.add('on'); lay(); if (!RM) cnt.animate([{ scale: 1.5 }, { scale: 1 }], 200); }, hush = () => cnt.classList.remove('on');
  const loose = () => apples.filter(a => !a.gone);
  const flat = p => { const [x, y] = at(p[0], p[1]); return { x: x + box.left, y: y + box.top }; };

  api = {
    el, fit,
    // n rows on the tray; what each one holds is put with row()
    start(n) {
      for (const o of [...apples, ...boxes]) mk.drop(o.v); if (crate) mk.drop(crate.v); bg.forEach(mk.drop); apples = []; boxes = []; crate = null; carried = 0; given = { u: 0, t: 0 }; rows = n; zg.hidden = true; hush(); this.tap(null);
      bg = Array.from({ length: n }, (_, r) => [mk.strip(TX, rowY(r), 5.4, rowH() - 0.16), mk.strip(UX, rowY(r), 5.4, rowH() - 0.16)]).flat(); fit();
    },
    async row(r, t, u) {
      const all = []; for (let j = 0; j < t; j++) { const [x, y] = boxSpot(r, j, t), o = thing(mk.crate(true), x, y, 0); boxes.push(o); all.push([o, S]); }
      for (let j = 0; j < u; j++) { const [x, y] = spot(r, j, u), o = thing(mk.apple(), x, y, 0); apples.push(o); all.push([o, rows > 2 ? 0.88 : 1]); }
      tone(note(r * 2 + 2), 0, 0.2, 0.08, 'triangle'); await Promise.all(all.map(([o, s], i) => place.tween(200 + i * 45, q => mk.put(o.v, o.pos[0], o.pos[1], s * ease(Math.max(0, (q * (200 + i * 45) - i * 45) / 200)))).then(() => { o.pos[2] = s; mk.put(o.v, ...o.pos); })));
    },
    // the part of the tray that waits for a finger, and what it does; label for who cannot see it
    tap(where, label, fn) {
      hot = where === 'u' ? [UX, (ROW_T + ROW_B) / 2, 5.5, ROW_T - ROW_B] : where === 't' ? [TX, (ROW_T + LOW + 0.4) / 2, 5.5, ROW_T - LOW - 0.4] : where === 'crate' ? [UX, WORK, 5, 2.4] : typeof where === 'number' ? [0, rowY(where), W - 0.8, rowH() - 0.1] : null; onTap = fn || null; zone.hidden = !hot; if (hot) { zone.setAttribute('aria-label', label); lay(); }
    },
    // an empty crate comes under the loose apples
    async crate() { crate = thing(mk.crate(false), UX, WORK, 0); crate.n = 0; await glide(crate, UX, WORK, 1, 300, 0); },
    // one more apple goes into it; gives how many there are
    async pack(ms = 330) { const a = loose()[0]; if (!a) return crate.n; const i = crate.n++; a.gone = true; const [x, y] = SLOT(i); count(i + 1, UX, WORK + 1.65); tone(note(i), 0, 0.18, 0.09, 'triangle'); await glide(a, x, y, 0.95, ms, 0.5); return i + 1; },
    async close() { crate.v.fill(true); apples = apples.filter(a => { if (a.gone) mk.drop(a.v); return !a.gone; }); tone(784, 0, 0.3, 0.1); place.spark?.({ x: UX, y: WORK, z: 1.5 }, 0xFFBF1F, 24, 5); await place.tween(260, q => mk.put(crate.v, UX, WORK, 1 + Math.sin(q * Math.PI) * 0.12)); },
    // the full crate goes with the other boxes; gives the point of the window where it lands
    async carry() { hush(); const o = crate; crate = null; boxes.push(o); o.mine = true; const x = TX - 1.72 + 1.72 * carried++, y = WORK; tone(523, 0, 0.3, 0.1); await glide(o, x, y, S, 700, 1.6); tone(1047, 0, 0.3, 0.1); place.spark?.({ x, y, z: 1.5 }, 0xFFBF1F, 16); return flat([x, y]); },
    // a box comes to the loose side and its ten apples come out
    async open() {
      const o = boxes.pop(), from = flat(o.pos); tone(523, 0, 0.3, 0.1); await glide(o, UX, WORK, 1, 700, 1.4); await sleep(RM ? 0 : 250); o.v.fill(false); boxes = boxes.filter(b => b !== o); const was = apples.length, n = was + 10;
      for (let i = 0; i < 10; i++) { const [x, y] = SLOT(i); apples.push(thing(mk.apple(), x, y, 0.95)); }
      place.spark?.({ x: UX, y: WORK, z: 1.5 }, 0xFFBF1F, 24, 5); for (let i = 0; i < 10; i++) tone(note(i), i * 0.06, 0.14, 0.06, 'triangle');
      await Promise.all(apples.map((a, i) => glide(a, ...spot(0, i, n), 1, 420 + (i >= was ? (i - was) * 60 : 0)))); await glide(o, UX, WORK, 0, 200, 0); mk.drop(o.v); return from;
    },
    // an apple or a box for the frog, down on its side of the tray
    async give(what) { if (what === 'u') { const a = loose().pop(), i = given.u++; a.gone = true; count(i + 1, UX, WORK + 1.45); tone(note(8 - i), 0, 0.18, 0.09, 'triangle'); await glide(a, UX - 1.8 + 0.88 * (i % 5), WORK + (i < 5 ? 0.35 : -0.55), 0.85, 330); } else { const b = boxes.filter(x => !x.gone).pop(), i = given.t++; b.gone = true; count(i + 1, TX, WORK + 1.45); tone(note(5 - i), 0, 0.2, 0.09, 'triangle'); await glide(b, TX - 1.72 + 1.72 * (i % 3), WORK - Math.floor(i / 3) * 0.95 + 0.2, S, 480); } return what === 'u' ? given.u : given.t; },
    left: () => 10 - (crate?.n ?? 0), hush, basket() { zg.hidden = false; bg.push(mk.strip(UX, WORK, 5.4, 2.6), mk.strip(TX, WORK, 5.4, 2.6)); fit(); }, spots: () => ({ u: flat([UX, 1.5]), t: flat([TX, 1.5]) }),
    stop() { ro.disconnect(); removeEventListener('resize', fit); if (G) place.show(null); el.remove(); }
  };
  fit(); return api;
}

/* ---------- the sum as it is written at school ---------- */
export function compte(el, { op, a, b, n = 2 }) {
  n = Math.max(n, String(a).length, String(b).length); const cols = Array.from({ length: n }, (_, i) => n - 1 - i), dig = (v, p) => String(v).length > p ? String(v).at(-1 - p) : '', SG = { '+': '+', '-': '−', x: '×' };
  el.innerHTML = `<div class="full" style="--n:${n}"><i></i>${cols.map(p => `<i class="sm c${p}" data-c="s${p}"></i>`).join('')}<i></i>${cols.map(p => `<b class="c${p}" data-c="a${p}">${dig(a, p)}</b>`).join('')}<i class="sg">${SG[op]}</i>${cols.map(p => `<b class="c${p}">${dig(b, p)}</b>`).join('')}<hr>${'<i></i>'}${cols.map(p => `<b class="rs c${p}" data-c="r${p}"></b>`).join('')}</div>`;
  el.hidden = false; const cell = c => el.querySelector(`[data-c="${c}"]`);
  const pen = { set(c, v) { const e = cell(c); if (!e || e.textContent === String(v)) return; e.textContent = v; e.classList.toggle('on', v !== ''); if (c[0] === 's' && op === '-') cell('a' + c.slice(1))?.classList.toggle('out', v !== ''); if (v !== '' && !RM) e.animate([{ scale: 2 }, { scale: 1 }], 350); },
    // the same, but the number is seen coming from a point of the window
    async fly(c, v, from) { const e = cell(c); if (!e || v === '') return; if (from && !RM) { const r = e.getBoundingClientRect(), f = document.createElement('span'); f.className = 'vola ' + [...e.classList].find(x => /^c\d/.test(x)); f.textContent = v; document.body.append(f); await f.animate([{ translate: `${from.x}px ${from.y}px`, scale: 1.6 }, { translate: `${from.x}px ${from.y - 40}px`, scale: 1.9, offset: 0.3 }, { translate: `${r.left + r.width / 2}px ${r.top + r.height / 2}px`, scale: 0.8 }], { duration: 900, easing: 'ease-in-out' }).finished; f.remove(); } pen.set(c, v); },
    look(p) { el.querySelectorAll('.ara').forEach(e => e.classList.remove('ara')); if (p >= 0) el.querySelectorAll(`.c${p}`).forEach(e => e.classList.add('ara')); } };
  return pen;
}
