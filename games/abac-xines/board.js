// The abacus you touch. It stands in the scene of place() (scene.js); over it lie buttons of the page, one on each bead, so that a finger, a mouse or the
// keyboard moves them, and the signs that say what to do: what is still to put or take over each column, an arrow on the bead to move, and the exchanges.
//   board(host, { n, place, tone }) -> what is returned at the end; host is the box of the page it fills. Columns: p = 0 is the units, on the right.
//   The state is the rods ({ lo, hi }), never the picture. guard(p, deck, j) may refuse a touch before it moves anything.
import { pentatonic } from '../../shared/audio.js';
import { RM, sleep } from '../../shared/util.js';
import { ease, easeOut } from '../../shared/diorama.js';
import { rodVal, tap } from './logic.js';

export const TINT = [0x17A35B, 0x2673EA, 0xE63B45, 0xEE7B10, 0x8D4BD8], GOLD = 0xFFBF1F;
export const PLACE = ['U', 'D', 'C', 'UM', 'DM'], MANY = ['unitats', 'desenes', 'centenes', 'milers', 'desenes de miler'], ONE = ['unitat', 'desena', 'centena', 'miler', 'desena de miler'];
const noteOf = pentatonic(261.63), P = 2.4, S = 0.86, B = 0.28, TOP = 2.55, LOW = -6.65;
const slotY = (deck, j, on) => deck === 'hi' ? B + S * (on ? 0.5 : 1.5) : -(B + S * ((on ? j : j + 1) + 0.5));
const ARROW = '<svg viewBox="0 0 40 48" aria-hidden="true"><path d="M20 3 37 23H27V45H13V23H3Z"/></svg>';
// what the sign of an exchange says
const SIGN = { join10: '1 ← 10', break10: '1 → 10', join5: '5 = 1 ↑', break5: '1 = 5 ↓' };
const NAME = s => s.kind === 'join10' ? `Canvia 10 ${MANY[s.p]} per 1 ${ONE[s.p + 1]}` : s.kind === 'break10' ? `Canvia 1 ${ONE[s.p]} per 10 ${MANY[s.p - 1]}` : s.kind === 'join5' ? 'Canvia 5 boles de baix per 1 de dalt' : 'Canvia la bola de dalt per 5 de baix';

export function board(host, { n, place, tone }) {
  let st = Array.from({ length: n }, () => ({ lo: 0, hi: 0 })), mode = 'none', locked = false, onMove = null, onSwap = null, guard = null, k = 40, box = null, lit = -1, glow = 0;
  const X = p => ((n - 1) / 2 - p) * P, W = n * P + 1.5, dims = { w: W, top: TOP + 1.4, bottom: LOW };
  const el = document.createElement('div'); el.className = 'abacus' + (place.flat ? ' flat' : ''); el.setAttribute('role', 'group'); el.setAttribute('aria-label', 'Àbac');
  const cols = Array.from({ length: n }, (_, i) => n - 1 - i), hex = c => '#' + c.toString(16).padStart(6, '0');
  const btn = (p, deck, j) => `<button class="bead ${deck}" data-p="${p}" data-deck="${deck}" data-j="${j}">${deck === 'hi' ? '5' : ''}</button>`;
  el.innerHTML = `<div class="frame"></div>${cols.map(p => btn(p, 'hi', 0) + [0, 1, 2, 3, 4].map(j => btn(p, 'lo', j)).join('') + `<span class="tok" data-p="${p}"></span><span class="foot" data-p="${p}"></span>`).join('')}<i class="arr">${ARROW}</i><div class="swaps"></div><p class="cap"></p>`;
  host.append(el);
  const all = s => [...el.querySelectorAll(s)], beads = all('.bead'), toks = all('.tok'), feet = all('.foot'), arr = el.querySelector('.arr'), swapsEl = el.querySelector('.swaps'), cap = el.querySelector('.cap');
  for (const e of [...beads, ...toks, ...feet]) e.style.setProperty('--c', hex(TINT[+e.dataset.p]));
  const isOn = b => +b.dataset.j < st[+b.dataset.p][b.dataset.deck];

  /* ---------- the picture ---------- */
  let G = null, balls = [], big = null, column = null, off = null;
  if (!place.flat) {
    const { THREE } = place, std = (c, o) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.4, ...o }); G = new THREE.Group();
    const wood = std(0x9C2F1F, { roughness: 0.26 }), gold = std(0xF4B63A, { metalness: 0.75, roughness: 0.28 }), paper = std(0xFFF6E2, { roughness: 0.95 });
    const add = (g, m, x, y, z, cast = true) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.castShadow = cast; o.receiveShadow = true; G.add(o); return o; }, box3 = (w, h, d) => new THREE.BoxGeometry(w, h, d);
    add(box3(W - 0.4, TOP - LOW - 0.3, 0.12), paper, 0, (TOP + LOW) / 2, -0.75, false);
    add(box3(W, 0.5, 1.9), wood, 0, TOP - 0.25, 0); add(box3(W, 1.16, 2.1), wood, 0, LOW + 0.58, 0); add(box3(W - 0.5, 0.44, 1.2), wood, 0, 0, 0);
    for (const s of [-1, 1]) { add(box3(0.5, TOP - LOW, 1.9), wood, s * (W / 2 - 0.25), (TOP + LOW) / 2, 0); for (const y of [TOP - 0.25, LOW + 0.58]) { const c = add(new THREE.SphereGeometry(0.2, 18, 12), gold, s * (W / 2 - 0.25), y, 0.98); c.scale.z = 0.5; } }
    add(box3(W - 1, 0.07, 0.05), gold, 0, 0.17, 0.61, false); add(box3(W - 1, 0.07, 0.05), gold, 0, -0.17, 0.61, false);
    // the beads: two cones of lacquer with a soft edge
    const R = 1.04, H = S * 0.485, shape = [[0.12, -H], [0.42, -H], [0.62, -H * 0.86], [R - 0.07, -H * 0.2], [R, 0], [R - 0.07, H * 0.2], [0.62, H * 0.86], [0.42, H], [0.12, H]].map(a => new THREE.Vector2(...a)), lathe = new THREE.LatheGeometry(shape, 36), rod = new THREE.CylinderGeometry(0.1, 0.1, TOP - LOW - 1, 14);
    for (const p of cols) { add(rod, gold, X(p), (TOP + LOW) / 2 + 0.3, 0, false); const s = add(new THREE.SphereGeometry(0.11, 14, 10), paper, X(p), 0, 0.6, false); s.scale.z = 0.5; }
    for (const b of beads) {
      const c = new THREE.Color(b.dataset.deck === 'hi' ? GOLD : TINT[+b.dataset.p]), m = add(lathe, std(c, { roughness: 0.22, emissive: c, emissiveIntensity: 0 }), X(+b.dataset.p), slotY(b.dataset.deck, +b.dataset.j, false), 0);
      b.view = { m, c, pale: c.clone().lerp(new THREE.Color(0xE8D3B4), 0.62), q: 0 };
    }
    column = add(new THREE.PlaneGeometry(P - 0.1, TOP - LOW - 1.7), new THREE.MeshBasicMaterial({ color: 0xFFD54A, transparent: true, opacity: 0, depthWrite: false }), 0, -1.72, -0.66, false); column.receiveShadow = false;
    const ball = new THREE.SphereGeometry(1, 24, 16); balls = Array.from({ length: 10 }, () => { const b = add(ball, std(0xffffff, { roughness: 0.25 }), 0, 0, 3); b.visible = false; b.receiveShadow = false; return b; }); big = add(ball, std(0xffffff, { roughness: 0.2 }), 0, 0, 3); big.visible = false;
    place.show(G, dims);
    off = place.every((dt, t) => {
      for (const b of beads) { const v = b.view, on = isOn(b), y = slotY(b.dataset.deck, +b.dataset.j, on), f = RM ? 1 : Math.min(1, dt * 17); v.m.position.y += (y - v.m.position.y) * f; v.q += (on - v.q) * f; v.m.material.color.copy(v.pale).lerp(v.c, v.q); const aim = b.classList.contains('aim') ? 0.35 + 0.3 * Math.sin(t * 6) : 0; v.m.material.emissiveIntensity = v.q * 0.14 + aim; }
      glow += ((lit >= 0 ? 1 : 0) - glow) * Math.min(1, dt * 7); if (lit >= 0) column.position.x = X(lit); column.material.opacity = glow * (0.36 + 0.1 * Math.sin(t * 4));
    });
  }

  /* ---------- the signs and the buttons, laid over the picture ---------- */
  const at = (x, y) => { if (!place.flat) { const q = place.project(x, y, 1); return [q.x - box.left, q.y - box.top]; } return [box.width / 2 + x * k, box.height / 2 + ((dims.top + LOW) / 2 - y) * k]; };
  const put = (e, x, y) => { const [a, b] = at(x, y); e.style.translate = `calc(${a.toFixed(1)}px - 50%) calc(${b.toFixed(1)}px - 50%)`; };
  function lay() {
    if (!box?.width) return; el.style.setProperty('--k', k.toFixed(2) + 'px');
    for (const b of beads) put(b, X(+b.dataset.p), slotY(b.dataset.deck, +b.dataset.j, isOn(b)));
    for (const e of toks) put(e, X(+e.dataset.p), TOP + 0.78); for (const e of feet) put(e, X(+e.dataset.p), LOW + 0.6);
    for (const e of swapsEl.children) put(e, X(+e.dataset.p), LOW + 0.6 + (e.previousElementSibling?.dataset.p === e.dataset.p ? 1.25 : 0));   // two for the same column: one over the other
    if (place.flat) { const [a, b] = at(0, (TOP + LOW) / 2), f = el.firstElementChild; f.style.translate = `calc(${a}px - 50%) calc(${b}px - 50%)`; f.style.width = W * k + 'px'; f.style.height = (TOP - LOW) * k + 'px'; }
    if (arr.at) put(arr, ...arr.at); if (cap.at) put(cap, ...cap.at);
  }
  function draw() {
    for (const b of beads) {
      const p = +b.dataset.p, on = isOn(b); b.classList.toggle('on', on); b.tabIndex = locked ? -1 : 0;
      b.setAttribute('aria-label', `Bola ${b.dataset.deck === 'hi' ? 'de dalt' : `de baix ${+b.dataset.j + 1}`}, columna de ${MANY[p]}${on ? ', toca la barra' : ''}`);
    }
    el.classList.toggle('locked', locked);
    for (const e of feet) { const p = +e.dataset.p; e.innerHTML = mode === 'full' ? `<b>${rodVal(st[p])}</b><small>${PLACE[p]}</small>` : mode === 'letter' ? `<small class="lone">${PLACE[p]}</small>` : ''; e.classList.toggle('over', mode === 'full' && rodVal(st[p]) > 9); }
    lay();
  }
  function fit() { box = host.getBoundingClientRect(); if (!box.width || !box.height) return; k = place.flat ? Math.min(box.height / (dims.top - LOW + 0.3), box.width / (W + 0.2)) : place.fit({ x: box.left, y: box.top, w: box.width, h: box.height }); lay(); }
  const ro = new ResizeObserver(fit); ro.observe(host); addEventListener('resize', fit);

  /* ---------- the hand ---------- */
  function move(b) {
    if (locked) return; const p = +b.dataset.p, deck = b.dataset.deck, j = +b.dataset.j; if (guard && !guard(p, deck, j)) return;
    const was = rodVal(st[p]); st = tap(st, p, deck, j); draw(); tone(noteOf(p * 2 + (deck === 'hi' ? 4 : 0) + st[p][deck]), 0, 0.16, 0.09, 'triangle');
    if (rodVal(st[p]) > was) { const [x, y] = at(X(p), slotY(deck, j, true)); place.burst(x + box.left, y + box.top, deck === 'hi' ? GOLD : TINT[p], 8); }
    onMove?.(st, { p, by: rodVal(st[p]) - was });
  }
  // a child also pushes a bead with the finger: up or down does the same as a tap, when the bead can go that way
  let held = null, slid = 0;
  el.addEventListener('pointerdown', e => { const b = e.target.closest('.bead'); held = b && { b, y: e.clientY }; });
  const lift = e => { if (!held) return; const { b, y } = held, d = e.clientY - y; held = null; if (Math.abs(d) < 12) return; slid = e.timeStamp; if ((d < 0) === (b.dataset.deck === 'hi' ? isOn(b) : !isOn(b))) move(b); };
  addEventListener('pointerup', lift);
  el.addEventListener('click', e => { const s = e.target.closest('.swap'); if (s) { if (!locked) onSwap?.({ kind: s.dataset.kind, p: +s.dataset.p }); return; } const b = e.target.closest('.bead'); if (b && !(slid && e.timeStamp - slid < 60)) move(b); });

  /* ---------- an exchange, seen: the beads leave the column as little balls, make a row of five or two, and turn into the one of the column beside ---------- */
  async function swap(step, rods, fast) {
    const { kind, p } = step, ten = kind.endsWith('10'), join = kind.startsWith('join'), N = ten ? 10 : 5, T = fast ? 0.6 : 1, lo = ten && !join ? p - 1 : p, hi = ten ? lo + 1 : p, cx = ten ? (X(lo) + X(hi)) / 2 : X(p) + (p ? 1.6 : -1.6), cy = -2.3;
    cap.textContent = ten ? `10 ${MANY[lo]} = 1 ${ONE[hi]}` : '5 boles de baix = 1 de dalt'; cap.at = [cx, cy + 2.05]; el.classList.add('swapping'); lay(); const done = () => { st = rods; draw(); };
    const w = cap.offsetWidth / 2 + 6, [px] = at(cx, 0), over = Math.max(w - (px + box.left), 0) - Math.max(px + box.left + w - innerWidth, 0); if (over) { cap.at[0] += over / k; lay(); }
    if (place.flat || RM) { done(); await sleep(900 * T); } else {
      const V = place.THREE.Vector3, tint = c => c, small = (i) => new V(cx + (i % 5 - 2) * 0.82, cy + (ten ? (i < 5 ? 0.42 : -0.42) : 0), 3), one = ten ? tint(TINT[hi]) : GOLD;
      // where each little ball comes from (or goes to): a bead of below is one, the bead of above is five
      const home = i => ten && i >= 5 ? new V(X(lo), slotY('hi', 0, true), 0.9) : new V(X(lo), slotY('lo', i % 5, true), 0.9), r1 = join ? rods[hi] : st[hi], oneAt = ten ? r1.lo ? new V(X(hi), slotY('lo', r1.lo - 1, true), 0.9) : new V(X(hi), slotY('hi', 0, true), 0.9) : new V(X(p), slotY('hi', 0, true), 0.9), mid = new V(cx, cy, 3.2);
      balls.forEach((b, i) => { b.visible = false; b.material.color.set(TINT[lo]); if (ten && i >= 5) b.material.color.lerp(new place.THREE.Color(GOLD), 0.45); }); big.material.color.set(one);
      const flyAll = (back) => place.tween(520 * T, q => balls.forEach((b, i) => { if (i >= N) return; const e = ease(Math.min(1, Math.max(0, q * 1.5 - i * 0.05))); b.visible = true; b.position.lerpVectors(home(i), small(i), back ? 1 - e : e); b.scale.setScalar(0.36); }));
      const melt = (back) => place.tween(300 * T, q => { const e = back ? 1 - ease(q) : ease(q); balls.forEach((b, i) => { if (i >= N) return; b.visible = e < 0.98; b.position.lerpVectors(small(i), mid, e); b.scale.setScalar(0.36 * (1 - e * 0.4)); }); big.visible = e > 0.5; big.position.copy(mid); big.scale.setScalar(0.95 * easeOut(Math.max(0, e * 2 - 1))); });
      const flyOne = (back) => place.tween(430 * T, q => { const e = back ? 1 - ease(q) : ease(q); big.visible = true; big.position.lerpVectors(mid, oneAt, e); big.position.y += Math.sin(e * Math.PI) * 0.9; big.scale.setScalar(0.95 - 0.35 * e); });
      const empty = rods.map((r, q) => ({ ...(join ? st[q] : r) }));
      if (join) {
        empty[lo].lo = 0; if (ten) empty[lo].hi = 0; st = empty; draw(); balls.slice(0, N).forEach((_, i) => tone(noteOf(i), i * 0.05 * T, 0.14, 0.05, 'triangle'));
        await flyAll(); await sleep(380 * T); await melt(); place.spark(mid, one, 22, 5); tone(784, 0, 0.4, 0.1); await sleep(160 * T); await flyOne(); big.visible = false; done(); place.spark(oneAt, one, 12); tone(1047, 0, 0.3, 0.1);
      } else {
        empty[lo].lo = 0; if (ten) empty[lo].hi = 0; st = empty; draw(); tone(523, 0, 0.3, 0.1);
        await flyOne(true); await sleep(160 * T); place.spark(mid, one, 22, 5); await melt(true); balls.slice(0, N).forEach((_, i) => tone(noteOf(N - i), i * 0.05 * T, 0.14, 0.05, 'triangle')); await sleep(380 * T); await flyAll(true); balls.forEach(b => { b.visible = false; }); done();
      }
      await sleep(260 * T);
    }
    el.classList.remove('swapping'); cap.at = null;
  }

  fit(); draw();
  return {
    el, fit, swap, rods: () => st, set(r) { st = r; draw(); }, lock(on) { locked = !!on; draw(); }, feet(m) { mode = m; draw(); }, onMove(f) { onMove = f; }, onSwap(f) { onSwap = f; }, guard(f) { guard = f; },
    // over each column, what is still to put (+) or to take (−); list[p] is { text, cls } or nothing
    tokens(list = []) { for (const e of toks) { const x = list[+e.dataset.p], was = e.textContent; e.className = 'tok' + (x ? ' on ' + (x.cls || '') : ''); e.innerHTML = x ? x.text : ''; if (x && was && was !== e.textContent) { e.getAnimations().forEach(a => a.cancel()); if (!RM) e.animate([{ scale: 1.45 }, { scale: 1 }], 260); } } },
    // the exchanges that can be made now; hot: one of them is what to do next
    offers(list = [], hot = false) { swapsEl.innerHTML = list.map(s => `<button class="swap${hot ? ' hot' : ''}" data-kind="${s.kind}" data-p="${s.p}" aria-label="${NAME(s)}">${SIGN[s.kind]}</button>`).join(''); for (const e of feet) e.classList.toggle('hid', list.some(s => s.p === +e.dataset.p)); lay(); },
    light(p = -1) { lit = p; },
    // the arrow and the shine on the beads a step moves; nothing without a step
    point(s) {
      for (const b of beads) { const j = +b.dataset.j, r = s && st[s.p]; b.classList.toggle('aim', !!s && 'to' in s && +b.dataset.p === s.p && b.dataset.deck === s.deck && j >= Math.min(s.to, r[s.deck]) && j < Math.max(s.to, r[s.deck])); }
      arr.at = null; arr.className = 'arr'; if (!s || !('to' in s)) return; const up = s.to > st[s.p][s.deck], j = s.deck === 'hi' ? 0 : up ? s.to - 1 : s.to; arr.classList.add('on'); if (up !== (s.deck === 'lo')) arr.classList.add('down');
      arr.at = [X(s.p) + 0.95, slotY(s.deck, j, !up) - (s.deck === 'hi' ? 0 : up ? 0.35 : -0.1)]; lay();
    },
    shake() { el.classList.remove('shake'); void el.offsetWidth; el.classList.add('shake'); },
    cheer() { st.forEach((r, p) => { if (rodVal(r)) { const [x, y] = at(X(p), r.lo ? slotY('lo', 0, true) : slotY('hi', 0, true)); place.burst(x + box.left, y + box.top, TINT[p], 16); } }); },
    stop() { ro.disconnect(); removeEventListener('resize', fit); removeEventListener('pointerup', lift); off?.(); if (G) place.show(null); el.remove(); }
  };
}
