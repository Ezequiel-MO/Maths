import { $, sleep, pick, OBERT } from '../../shared/util.js';
import { load, save as store } from '../../shared/progress.js';
import { ownPage, tokens } from '../../shared/shell.js';
import { V } from '../../shared/diorama.js';
import { PROJECTS, PER, POSTS, COLORS, FEM, JETS, HORSES, SHOP, DECO_MAX, TURNS, clean, cap, fmt, next, isOpen, isDone, offer, built, builtN, stepsOf, starsOf, toStar, done, missionIn, coinsFor, castleOk, meets, topView, wheelAsk, fr } from './logic.js';
import { park, EXTRA } from './world.js';
import { sound } from './sound.js';

const KEY = 'parc-de-l-estany', OPEN = OBERT;
let prog = clean(load(KEY));
const save = () => { store(KEY, prog); purse(); }, S = sound(() => prog.so), fresh = tokens(() => leave()), W = park($('#world')), ui = $('#ui'), pins = $('#pins');
// ?obert opens every attraction as if it were built, to try the game out (nothing of that is saved)
const seen = () => OPEN ? { ...prog, m: prog.m.map((x, i) => x || (i % PER === 0 ? 1 : 0)) } : prog;
const can = (a, n) => OPEN || isOpen(prog, a, n);

/* ---------- the pictures of the page ---------- */
const svg = (d, c = 'ico') => `<svg class="${c}" viewBox="0 0 32 32" aria-hidden="true">${d}</svg>`;
const ICON = [
  '<path d="M2 26C8 26 8 6 14 6S18 21 22 21S26 13 30 13"/><path d="M8 20V28M14 7V28M22 22V28M28 14V28"/>', '<path d="M16 3L28 11H4Z" class="f"/><path d="M7 11V27M25 11V27M16 11V27M4 28H28"/><circle cx="11.500" cy="19" r="2.500" class="f"/><circle cx="20.500" cy="21" r="2.500" class="f"/>',
  '<circle cx="16" cy="13" r="10"/><path d="M16 3V23M6 13H26M9 6L23 20M23 6L9 20M10 29L16 13L22 29"/>', '<path d="M4 10H28V14A2.500 2.500 0 0 0 28 19V23H4V19A2.500 2.500 0 0 0 4 14Z"/><path d="M12 10V23" stroke-dasharray="2 2.500"/>',
  '<path d="M4 8Q16 1 28 8L16 29Z"/><circle cx="13" cy="12" r="2" class="f"/><circle cx="19" cy="13" r="2" class="f"/><circle cx="16" cy="19" r="2" class="f"/>', '<path d="M13 4V28M19 4V28M9 28H23M13 9H19M13 23H19"/><path d="M7 14H25V19H7Z" class="f"/>',
  '<path d="M4 28V18H12V28ZM12 28V10H20V28ZM20 28V18H28V28Z"/><path d="M16 2V10M16 2L22 4.500L16 7" class="f"/>', '<circle cx="16" cy="18" r="11"/><path d="M16 7V29M5 18H27M8 10L24 26M24 10L8 26"/><path d="M13 1H19L16 7Z" class="f"/>', '<path d="M4 23H28L25 29H7Z" class="f"/><path d="M16 22V7M10 22C10 12 8 11 5 13M22 22C22 12 24 11 27 13M16 7C14 3 11 4 11 7M16 7C18 3 21 4 21 7"/>'
];
const PLAY = '<path d="M9 5L27 16L9 27Z" class="f"/>', COIN = '<i class="coin" aria-hidden="true"></i>', STAR = '<path d="M16 3L20 12L30 13L22.500 19.500L25 29L16 24L7 29L9.500 19.500L2 13L12 12Z" class="f"/>';
const FROG = `<svg class="frog" viewBox="0 0 100 100" aria-hidden="true"><ellipse cx="50" cy="66" rx="39" ry="29" fill="#58C25E"/><circle cx="28" cy="40" r="15" fill="#58C25E"/><circle cx="72" cy="40" r="15" fill="#58C25E"/><circle cx="28" cy="39" r="10.500" fill="#fff"/><circle cx="72" cy="39" r="10.500" fill="#fff"/><g class="eyes"><circle cx="30" cy="40" r="6" fill="#241E3C"/><circle cx="70" cy="40" r="6" fill="#241E3C"/><circle cx="32" cy="37.500" r="2" fill="#fff"/><circle cx="72" cy="37.500" r="2" fill="#fff"/></g><ellipse cx="50" cy="77" rx="25" ry="13" fill="#DDF5BD"/><path class="mouth" d="M28 63Q50 82 72 63" fill="none" stroke="#2C6B34" stroke-width="4" stroke-linecap="round"/><ellipse cx="21" cy="62" rx="6" ry="4" fill="#FF9A8C"/><ellipse cx="79" cy="62" rx="6" ry="4" fill="#FF9A8C"/><rect x="33" y="26" width="34" height="5" rx="2.500" fill="#241E3C"/><path d="M38 6H62L60 27H40Z" fill="#241E3C"/><rect x="39.500" y="20" width="21" height="5" fill="#F0484F"/></svg>`;

/* ---------- the frame: bar, dock, fingers ---------- */
const HOME = ownPage(KEY), back = $('#back');
let goBack = null, H = null, keyFn = null, stopRide = null;
back.onclick = () => goBack ? goBack() : (location.href = 'index.html' + (OPEN ? '?obert' : ''));
const bar = (txt, f) => { goBack = f || null; back.textContent = '← ' + txt; back.hidden = !f && !HOME; };
function purse(add) { $('#coins').innerHTML = COIN + `<b>${prog.mon}</b>`; const s = starsOf(prog); $('#stars').innerHTML = [0, 1, 2, 3, 4].map(i => svg(STAR, i < s ? 'st on' : 'st')).join(''); $('#stars').setAttribute('aria-label', `Parc de ${s} estrelles de 5`); if (add) { const e = $('#coins'); e.classList.remove('pop'); void e.offsetWidth; e.classList.add('pop'); } }
const paintSo = () => { $('#so').innerHTML = svg(prog.so ? '<path d="M4 12H10L17 6V26L10 20H4Z" class="f"/><path d="M21 11Q24 16 21 21M25 8Q30 16 25 24"/>' : '<path d="M4 12H10L17 6V26L10 20H4Z" class="f"/><path d="M21 12L29 20M29 12L21 20"/>'); $('#so').setAttribute('aria-label', prog.so ? 'Treu el so' : 'Posa el so'); };
$('#so').onclick = () => { prog.so = !prog.so; save(); paintSo(); if (prog.so) S.good(); else { S.wind(0); S.music(false); } };
let hourPick = null; const HOURI = ['<circle cx="16" cy="16" r="6" class="f"/><path d="M16 3V7M16 25V29M3 16H7M25 16H29M7 7L10 10M22 22L25 25M25 7L22 10M10 22L7 25"/>', '<path d="M8 21A8 8 0 0 1 24 21Z" class="f"/><path d="M3 25H29M16 5V9M5 12L8 14M27 12L24 14"/>', '<path d="M21 4A13 13 0 1 0 28 21A11 11 0 0 1 21 4Z" class="f"/>'];
const paintHour = () => { $('#hour').innerHTML = svg(HOURI[W.E.hour]); };
const autoHour = () => hourPick ?? Math.floor(done(prog) / 2) % 3;
$('#hour').onclick = () => { hourPick = (W.E.hour + 1) % 3; W.E.setHour(hourPick); paintHour(); S.tap(); };
// whatever a screen leaves running is stopped when another comes up
function leave() { H = keyFn = null; if (stopRide) { const f = stopRide; stopRide = null; f(); } S.wind(0); S.music(false); W?.mark(null); document.body.classList.remove('riding'); }
const dockH = () => { const d = ui.querySelector('.dock'); W.E.setDock(d ? innerHeight - d.getBoundingClientRect().top : 0); };
const seeDock = new ResizeObserver(dockH);
function dock(html, cls = '') { ui.innerHTML = `<section class="dock ${cls}">${html}</section>`; seeDock.disconnect(); seeDock.observe(ui.firstChild); dockH(); return ui.firstChild; }
const again = (e, c) => { if (!e) return; e.classList.remove(c); void e.offsetWidth; e.classList.add(c); };
// the fingers on the picture: H says what a screen does with them ({ down(x, y), move(x, y), up(x, y, tapped) }); what it leaves turns the picture
const world = $('#world'), fingers = new Map(); let grab = null, far = 0, pinch = 0;
world.onpointerdown = e => { try { world.setPointerCapture(e.pointerId); } catch (x) { /* a finger already gone */ } fingers.set(e.pointerId, { x: e.clientX, y: e.clientY }); if (fingers.size === 1) { far = 0; grab = !!H?.down?.(e.clientX, e.clientY); } else { grab = false; far = 99; const [a, b] = [...fingers.values()]; pinch = Math.hypot(a.x - b.x, a.y - b.y); } };
world.onpointermove = e => {
  const f = fingers.get(e.pointerId); if (!f) return; const dx = e.clientX - f.x, dy = e.clientY - f.y; f.x = e.clientX; f.y = e.clientY; far += Math.hypot(dx, dy);
  if (fingers.size === 2) { const [a, b] = [...fingers.values()], d = Math.hypot(a.x - b.x, a.y - b.y); if (H?.map) { W.E.zoom(pinch / d); W.E.slide(dx / 2, dy / 2); } pinch = d; return; }
  if (grab) H?.move?.(f.x, f.y, dx, dy); else if (far > 7) { if (H?.pull) H.pull(dx, dy); else if (H?.map) { Math.abs(dy) > Math.abs(dx) * 1.2 ? W.E.slide(dx, dy) : W.E.drag(dx, 0, true); } else W.E.drag(dx, dy); }
};
const lift = e => { const f = fingers.get(e.pointerId); if (!f) return; fingers.delete(e.pointerId); if (!fingers.size) { const g = grab; grab = null; H?.up?.(f.x, f.y, far < 12, g); } };
world.onpointerup = lift; world.onpointercancel = lift; world.onwheel = e => { if (H?.map) W.E.zoom(e.deltaY > 0 ? 1.08 : 0.92); };
addEventListener('keydown', e => { if (keyFn && !e.ctrlKey && !e.metaKey && !e.altKey) keyFn(e); });
const iris = async f => { const x = $('#iris'); x.classList.add('shut'); S.whoosh(); await sleep(430); f(); await sleep(140); x.classList.remove('shut'); };
const flyCoins = n => { const c = $('#coins').getBoundingClientRect(); for (let i = 0; i < Math.min(8, n); i++) { const e = document.createElement('i'); e.className = 'coin fly'; e.style.cssText = `left:${innerWidth / 2 + (Math.random() - 0.5) * 120}px;top:${innerHeight * 0.45 + (Math.random() - 0.5) * 60}px;--x:${c.left + 14}px;--y:${c.top + 14}px;animation-delay:${i * 60}ms`; document.body.append(e); e.onanimationend = () => e.remove(); } S.coin(0.15); };
const pay = n => { prog.mon += n; save(); purse(true); flyCoins(n); };

/* ---------- the map: the park itself, with one pin on each attraction ---------- */
let pinned = false;
function pinsOn(on) { pinned = on; pins.innerHTML = ''; if (!on) return; const nx = next(prog); PROJECTS.forEach((P, a) => { const b = OPEN || built(prog, a), of = offer(prog, a); if (!b && !can(a, 0)) return; const is = nx && nx[0] === a, e = document.createElement('button'); e.className = `pin${is ? ' next' : ''}${of == null && !OPEN ? ' all' : ''}`; e.dataset.a = a; e.setAttribute('aria-label', P.name); e.style.setProperty('--p', stepsOf(prog, a) / PER); e.innerHTML = `<span>${svg(ICON[a])}</span>${is ? '<em></em>' : ''}`; e.onclick = () => { S.tap(); touchRide(a); }; pins.append(e); }); }
W?.E.every(() => { if (!pinned) return; for (const e of pins.children) { const s = W.E.onScreen(W.pin(+e.dataset.a)); e.style.transform = `translate(${Math.min(innerWidth - 34, Math.max(34, s.x))}px, ${Math.max(92, s.y)}px)`; } });
const touchRide = a => { const nx = next(prog); if (!built(prog, a) && !OPEN && nx && nx[0] === a) mission(a, 0); else card(a); };
function mapa(o) {
  const t = fresh(); bar('Tots els jocs'); W.state(seen()); W.map(o); const h = autoHour(); if (W.E.hour !== h) W.E.setHour(h, o?.instant); paintHour(); pinsOn(true); purse();
  const nx = next(prog), P = nx && PROJECTS[nx[0]], left = toStar(prog);
  const d = dock(done(prog) === 0 ? `<div class="say">${FROG}<p>Hola! Aquesta illa és <b>teva</b>. Hi farem un parc d'atraccions!</p></div><button class="big" id="go">${svg(PLAY)} Comencem!</button>`
    : `<div class="row"><button class="big" id="go">${nx ? `${svg(ICON[nx[0]])}<span><small>${built(prog, nx[0]) ? P.name : 'Construeix'}</small>${built(prog, nx[0]) ? P.missions[nx[1]].title : P.name}</span>` : `${svg(STAR)}<span>El parc és complet!</span>`}</button><button class="round" id="shop" aria-label="Decora el parc">${svg('<path d="M16 3C9 3 6 9 9 14C5 17 8 23 14 21V29H18V21C24 23 27 17 23 14C26 9 23 3 16 3Z" class="f"/>')}<small>Decora</small></button></div>${left ? `<p class="mini">${left === 1 ? 'Falta 1 missió' : `Falten ${left} missions`} per a la pròxima estrella ${svg(STAR, 'st on')}</p>` : ''}`, 'map');
  $('#go', d).onclick = () => { S.tap(); nx ? mission(...nx) : W.E.fireworks(9); }; const sh = $('#shop', d); if (sh) sh.onclick = () => { S.tap(); shop(); };
  H = { map: true, up(x, y, tap) { if (!tap || !t.on) return; const h = W.E.hit(x, y, W.AT.map((a, i) => ({ id: i, r: i ? a.r : 4, at: () => V(i ? a.x : 7, 1.6, i ? a.z : -6) }))); if (h && (OPEN || built(prog, h.id) || can(h.id, 0))) { S.tap(); touchRide(h.id); } } };
}
// an attraction seen close: get on it, its next mission, and the ones already done to play again
function card(a) {
  fresh(); bar('El parc', mapa); pinsOn(false); W.near(a); const P = PROJECTS[a], b = OPEN || built(prog, a), of = offer(prog, a);
  const d = dock(`<h2>${P.name}</h2><div class="steps">${P.missions.map((M, n) => `<button data-n="${n}"${can(a, n) ? '' : ' disabled'} class="${isDone(prog, a, n) ? 'ok' : ''}${n === of ? ' now' : ''}" aria-label="${M.title}">${isDone(prog, a, n) ? `<i>${'★'.repeat(prog.m[a * PER + n])}</i>` : ''}${n + 1}</button>`).join('')}</div>
    <div class="row">${b && P.ride ? `<button class="big pink" id="ride">${svg(ICON[a])}${P.ride}</button>` : ''}${of != null ? `<button class="big" id="go">${svg(PLAY)}<span>${b ? '<small>Millora-la</small>' : ''}${P.missions[of].title}</span></button>` : ''}</div>${of == null && b && stepsOf(prog, a) < PER ? '<p class="mini">Fes altres missions del parc i podràs millorar-la més.</p>' : ''}`, 'card');
  d.onclick = e => { const q = e.target.closest('button'); if (!q) return; S.tap(); if (q.id === 'ride') ride(a, () => card(a)); else if (q.id === 'go') mission(a, of); else if (q.dataset.n) mission(a, +q.dataset.n); };
}

/* ---------- to get on an attraction ---------- */
async function ride(a, then) {
  const t = fresh(), A = W.A[a]; pinsOn(false); bar('Baixa', then);
  if (a === 7) return roulette(t); if (a === 8) return waters(t, then);
  let up = false, lx = 0, ly = 0, got = 0, clack = 0, shout = false;
  await iris(() => { if (!t.on) return; W.state(seen()); W.A[2].names(a === 2); document.body.classList.add('riding'); const arms = a === 0 || a === 5;
    dock(`${arms ? `<button class="arms" id="arms">${svg('<path d="M10 29V17L5 8M22 29V17L27 8M10 17H22" /><circle cx="16" cy="10" r="4.500" class="f"/>')}<span>Braços amunt!</span></button>` : `<p class="mini big">Mou el dit per mirar al voltant</p>`}${a === 0 ? `<p class="mini">Aixeca els braços i agafa les monedes! ${COIN} <b id="got">0</b></p>` : ''}`, 'ridedock');
    const b = $('#arms'); if (b) { b.onpointerdown = e => { e.preventDefault(); up = true; b.classList.add('on'); }; for (const n of ['onpointerup', 'onpointerleave', 'onpointercancel']) b[n] = () => { up = false; b.classList.remove('on'); }; keyFn = e => { if (e.key === ' ') { e.preventDefault(); up = true; setTimeout(() => { up = false; }, 700); } }; }
    H = { down: () => { if (arms) up = true; return true; }, move: (x, y, dx, dy) => { lx = Math.max(-1.6, Math.min(1.6, lx + dx * 0.004)); ly = Math.max(-0.5, Math.min(0.5, ly + dy * 0.003)); }, up: () => { if (arms) up = false; } };
    if (a === 1 || a === 2) S.music(true);
    const r = A.ride({ arms: () => up, look: () => ({ x: lx, y: ly }), coin: n => { got = n; prog.mon++; S.coin(); purse(true); const g = $('#got'); if (g) g.textContent = n; },
      feel: ({ v, up: lifting, drop }) => { if (a === 0 || a === 5) { S.wind(Math.min(1, v / 15)); if (lifting) { clack++; if (clack % 9 === 0) S.clack(); } if (drop && !shout) { shout = true; S.cheer(); } else if (!drop) shout = false; } } });
    stopRide = r.stop; r.done.then(async () => { stopRide = null; if (!t.on) return; save(); await iris(() => { if (!t.on) return; document.body.classList.remove('riding'); then(); if (got) flyCoins(got); }); }); });
}
// the roulette spins as a prize: only after a right answer about its fractions. wheelAt: the question the child has got to
let wheelAt = 0;
async function roulette(t) {
  W.stage(7);
  for (let k = 1; ; k++) {
    const R = wheelAsk(Math.random, wheelAt); if (k === 1) R.say += '<small>Encerta-ho i la ruleta girarà!</small>';
    const r = await round(t, 7, R, k, 1); if (!t.on) return; if (!r.slips) wheelAt++; pay(coinsFor(r.slips));
    await rest(r); if (!t.on) return;
  }
}
function waters(t, then) { const A = W.A[8]; W.stage(8); A.off(); A.dance(true); W.go(A.close); S.music(true); W.E.fireworks(6); dock(`<div class="say">${FROG}<p>Quin espectacle! Els rajos ballen.</p></div>`); sleep(15000).then(() => { if (t.on) then(); }); }

/* ---------- the shop: things to put on the grass ---------- */
function shop() {
  const t = fresh(); bar('El parc', mapa); pinsOn(false); W.map(); let sel = 0; const ghostly = (x, y) => { const p = W.E.onGround(x, y); return p && [Math.round(p.x * 4) / 4, Math.round(p.z * 4) / 4]; };
  const d = dock(`<div class="say slim">${FROG}<p id="tip">Tria una cosa i toca la gespa.</p></div><div class="shelf">${SHOP.map((s, i) => `<button data-i="${i}" aria-pressed="false"><canvas width="132" height="112" data-pic="${s.id}"></canvas><b>${s.name}</b><span>${COIN}${s.cost}</span></button>`).join('')}<button data-i="-1" class="bin" aria-pressed="false">${svg('<path d="M7 9H25L23 29H9ZM4 9H28M12 9V5H20V9M13 14V24M19 14V24"/>')}<b>Treu</b><span>et torna<br>les monedes</span></button></div>`, 'shop');
  const tip = x => { $('#tip', d).innerHTML = x; }, paint = () => d.querySelectorAll('.shelf button').forEach(b => { const i = +b.dataset.i; b.setAttribute('aria-pressed', i === sel); b.classList.toggle('dear', i >= 0 && SHOP[i].cost > prog.mon); }); paint(); W.portraits(d.querySelectorAll('canvas[data-pic]'));
  d.onclick = e => { const b = e.target.closest('[data-i]'); if (!b) return; sel = +b.dataset.i; S.tap(); paint(); tip(sel < 0 ? 'Toca el que vulguis treure.' : SHOP[sel].cost > prog.mon ? `Et falten ${SHOP[sel].cost - prog.mon} monedes. Fes una missió!` : 'Toca la gespa on ho vulguis.'); };
  const see = (x, y) => { const p = ghostly(x, y); if (!p || sel < 0) { W.mark(null); return null; } const ok = W.canPut(p[0], p[1], SHOP[sel].tall); W.mark(p[0], p[1], ok); return ok ? p : null; };
  H = { map: true, up(x, y, tap) {
    if (!tap || !t.on) return; if (sel < 0) { const h = W.E.hit(x, y, W.things.map((g, i) => ({ id: i, r: 0.7, at: () => V(g.x, 0.7, g.z) }))); if (h) { const [id] = prog.deco.splice(h.id, 1)[0]; W.take(h.id); prog.mon += SHOP.find(s => s.id === id).cost; save(); purse(true); S.pop(); } return; }
    const s = SHOP[sel]; if (prog.mon < s.cost) { tip(`Et falten ${s.cost - prog.mon} monedes. Fes una missió!`); again($('#tip', d), 'shake'); return S.oops(); } if (prog.deco.length >= DECO_MAX) return tip('El parc ja és ple! Treu alguna cosa.');
    const p = see(x, y); setTimeout(() => W.mark(null), 700); if (!p) { tip('Aquí no hi cap. Busca un tros de gespa lliure.'); return S.oops(); } prog.mon -= s.cost; const it = [s.id, ...p]; prog.deco.push(it); W.put(it, true); save(); purse(true); S.pop(3); S.coin(); paint();
  } };
}

/* ---------- a mission ---------- */
const HURRAY = ['Molt bé!', 'Perfecte!', 'Genial!', 'Bravo!', 'Fantàstic!'];
// the pause after a round: its time or, for the roulette, until it has stopped and been read. A tap skips it
const rest = r => Promise.race([r.wait?.then ? r.wait : sleep(r.wait ?? 1700), r.skip]);
async function mission(a, n) {
  const t = fresh(), P = PROJECTS[a], rounds = P.missions[n].make(Math.random); let slips = 0; bar('El parc', mapa); pinsOn(false); W.stage(a); if (hourPick == null && (W.E.hour === 2 || [1, 7, 8].includes(a))) W.E.setHour(0); /* the colours are seen best by day */ paintHour();
  for (let k = 0; k < rounds.length; k++) {
    const r = await round(t, a, rounds[k], k, rounds.length, P.missions[n].title); if (!t.on) return; slips += r.slips; if (rounds[k].own) { if (a === 0) prog.via = W.A[0].ys; else prog.cavs = r.made; }
    prog.mon += coinsFor(r.slips); save(); purse(true); flyCoins(coinsFor(r.slips));
    await rest(r); if (!t.on) return;
  }
  const was = built(prog, a), r = missionIn(prog, a, n, slips); prog = r.prog; save();
  // the first one of all goes straight to the ride: the child sees at once what the game is about
  if (a === 0 && n === 0 && r.first) { S.win(); return ride(0, () => won(a, n, r, was)); }
  won(a, n, r, was);
}
async function won(a, n, r, was) {
  const t = fresh(), P = PROJECTS[a], nx = next(prog); bar('El parc', mapa); document.body.classList.remove('riding'); W.state(seen()); W.near(a); dock('', 'none');
  if (!was) { S.build(); if (a) await W.reveal(a); else W.reveal(0); if (!t.on) return; } else if (r.first) { await sleep(700); if (!t.on) return; W.upgrade(a, n); S.build(); } S.win(); W.E.confetti(V(...W.AT[a].pin).add(V(0, -2, 0)), 90); if (r.star) { W.E.fireworks(8, W.AT[a].x, W.AT[a].z - 9); }
  const d = dock(`<h2>${!was ? `${P.name} ja és oberta!`.replace(/^(Els .*) ja és oberta!/, '$1 ja són oberts!').replace(/^(El .*) ja és oberta!/, '$1 ja és obert!') : r.first && EXTRA[n] ? `Millora: ${EXTRA[n]}!` : pick(HURRAY)}</h2><p class="score" role="img" aria-label="${r.n} de 3 estrelles">${[0, 1, 2].map(i => svg(STAR, `st${i < r.n ? ' on' : ''}`)).join('')}${r.coins ? `<span>+${r.coins}${COIN}</span>` : ''}</p>${r.star ? `<p class="mini gold">El parc guanya una estrella: ja en té ${starsOf(prog)}!</p>` : ''}
    <div class="row">${P.ride && (a || n) ? `<button class="big pink" id="ride">${svg(ICON[a])}${P.ride}</button>` : ''}<button class="big" id="nx">${svg(PLAY)}${nx ? 'Segueix' : 'El parc'}</button></div>`, 'win');
  if (r.coins) flyCoins(r.coins); const rd = $('#ride', d); if (rd) rd.onclick = () => { S.tap(); ride(a, () => mapa()); }; $('#nx', d).onclick = () => { S.tap(); mapa(); };
}

// One round: the question in the dock, the thing in the park. Resolves when it is right: { slips, made, wait, skip }
function round(t, a, R, k, n, title) {
  return new Promise(res => {
    const A = W.A[a], [via, cav, sin, taq, piz, tor, cub, rul, fon] = W.A; let slips = 0, busy = false, open = performance.now() + 250, made = null;
    const d = dock(`<div class="say">${FROG}<p id="q">${R.say}</p>${R.hint ? `<button class="hint" id="hint" aria-label="Pista">?</button>` : ''}</div>${R.table ? `<table class="tab">${R.table.map((r, i) => `<tr>${r.map((c, j) => i && j ? `<td>${c}</td>` : `<th>${c}</th>`).join('')}</tr>`).join('')}</table>` : ''}<div class="ctl" id="ctl"></div>${n > 1 ? `<p class="dots" role="img" aria-label="${k + 1} de ${n}">${Array.from({ length: n }, (_, i) => `<i class="${i < k ? 'ok' : i === k ? 'cur' : ''}"></i>`).join('')}</p>` : ''}`, 'play'), ctl = $('#ctl', d), say = (x, c = '') => { const q = $('.say', d); q.className = 'say ' + c; $('#q', d).innerHTML = x; again(q, 'pop'); };
    const live = () => t.on && !busy && performance.now() > open;
    let hinted = false;
    const hint = () => { say(`${R.hint}<small>${R.say}</small>`, 'tip'); if (R.cones && R.cones[1]) piz.hint(R.cones[2] || 1); if (R.show) rul.count(R.show, S.note); };
    const hb = $('#hint', d); if (hb) hb.onclick = () => { if (busy) return; if (!hinted && !R.free) slips++; hinted = true; S.tap(); hint(); };
    const wrong = (el, x) => { slips++; S.oops(); W.E.shake(0.25); if (el) again(el, 'shake'); say(`${x ? x + ' ' : ''}${R.hint}<small>${R.say}</small>`, 'oops'); };
    // o.wait: how long the picture stays before the next one, or a promise of when it is over
    const right = (o = {}) => { if (busy) return; busy = true; H = keyFn = null; S.good(); W.glad(); say(`<b>${pick(HURRAY)}</b> ${o.say ?? R.yes}`, 'go'); ctl.classList.add('off'); let skip; const sk = new Promise(r => { skip = r; }); setTimeout(() => { H = { up: (x, y, tap) => tap && skip() }; d.addEventListener('click', skip, { once: true }); }, 500); res({ slips: R.free ? 0 : slips, made, wait: o.wait, skip: sk }); };
    const btn = (id, txt, c = 'big') => `<button class="${c}" id="${id}">${txt}</button>`, pots = pal => `<div class="opts">${pal.map((c, i) => `<button class="pot${i ? '' : ' sel'}" data-c="${c}" style="--c:${COLORS[c]}" aria-label="${cap(c)}"></button>`).join('')}</div>`;
    // the roulette counts the slices of the colours cs, spins, and says what part the colour that came out has
    const whirl = async cs => { const here = () => t.on && d.isConnected; if (cs && !await rul.count(cs, S.note)) return; await sleep(1500); if (!here()) return; rul.plain(); const c = await rul.spin(S.tick); if (!c || !here()) return; say(`Ha sortit <b>${c}</b>! Ocupa ${fr(R.secs.filter(x => x === c).length, 8)} de la ruleta.`, 'go'); await sleep(2600); };
    let sel = R.pal?.[0]; const potClick = e => { const b = e.target.closest('[data-c]'); if (!b) return false; sel = b.dataset.c; ctl.querySelectorAll('.pot').forEach(x => x.classList.toggle('sel', x === b)); S.tap(); return true; };
    // the one touched among hots
    const touch = (hots, f, o = {}) => { H = { ...o, up: (x, y, tap) => { if (!tap || !live()) return; const h = W.E.hit(x, y, hots()); if (h) f(h.id); } }; };

    /* the thing in the park */
    let v = A.view;
    if (a === 0) { const ys = R.own && built(prog, 0) ? prog.via : R.ys || prog.via; via.run(false); via.set(ys); via.mode({ on: R.on, hl: R.hl, tags: R.tags ? R.ans : null, grid: true }); }
    else if (a === 1) { cav.roof(false); made = R.cavs ? R.cavs.slice() : prog.cavs.slice(); if (R.own && built(prog, 1)) made = prog.cavs.slice(); cav.paint(made); cav.flags(R.nums ? Array.from({ length: HORSES }, (_, i) => i + 1) : R.flags || null); const holes = made.flatMap((c, i) => c ? [] : [i]); let f = R.flags ? (R.flags.length - 1) / 2 : R.t === 'paint' && !R.free ? holes[0] - 0.5 : 2; cav.hold(f); H = { pull: dx => cav.hold(f -= dx * 0.012) }; R.hold = x => { f = x; cav.hold(f); }; }
    else if (a === 2) { sin.empty(); sin.turn(R.r, k === 0); sin.mark(R.on || (R.t === 'crank' ? R.ans : 0)); sin.rings(!!R.rings); R.sector ? sin.sector(...R.sector) : sin.sector(); if (R.t === 'crank' || R.t === 'turn') W.come([-10.6, 4.6], [-12.4, 0.2], 1.35); else W.bye(); }
    else if (a === 3) { taq.stock({}); taq.led(R.count != null ? fmt(R.count) : '0', R.count != null ? 'VISITANTS' : 'ENTRADES'); if (R.t === 'tickets') W.come([-0.4, 13], [-2.45, 12.3], 1.45); else W.bye(); }
    else if (a === 4) { piz.cones(...(R.cones || [0])); if (!R.cones) { if (piz.n !== (R.n || 8)) piz.build(R.n || 8); piz.reset(); for (let i = 0; i < (R.olives || 0); i++) piz.olives(i, true); } if (R.take) W.come([4.6, 9.8], [7.75, 9.7], 1.3); else W.bye(); }
    else if (a === 5) { tor.run(!R.kids && !R.h); tor.mes(true); if (R.kids) { tor.crew(R.kids, R.min); v = tor.viewRow; } else if (R.h) tor.crew([{ h: R.h, girl: k % 2 === 0 }], R.min); else { tor.mes(false); v = tor.viewTall; } }
    else if (a === 6) { cub.solids(!!R.solids, R.big); cub.roofs(false); cub.ghost(null); cub.yellow(R.need ? R.need.top : null); cub.set(R.cubs || Array(9).fill(0)); cub.plan(R.plan ? R.ans : null); if (R.ghost) cub.ghost(R.ans); v = R.solids ? cub.sview : R.photo || R.t === 'num' ? cub.count : cub.view; }
    else if (a === 7) rul.set(R.secs, true);
    else { fon.off(); if (R.crowd) { fon.crowd(R.crowd); v = fon.viewCrowd; } R.table ? fon.run() : fon.jets(R.jets || [0, 0, 0, 0, 0], R.max, R.tags); if (R.hl != null) fon.hl(R.hl); if (R.t === 'jets') JETS.forEach((_, i) => R.on.includes(i) && fon.one(i, 0)); }
    if (k === 0 || v !== W.E.view) W.go(v, { dur: k ? 900 : 1400 });

    /* the ways to answer */
    if (R.t === 'num') {
      let buf = ''; const goal = String(R.ans), show = () => { $('#buf', d).textContent = buf ? fmt(+buf) : ''; if (R.live) taq.led(buf ? fmt(+buf) : R.count ? fmt(R.count) : '·', 'VISITANTS'); };
      ctl.innerHTML = `<div class="num"><output id="buf" aria-live="polite"></output>${R.unit ? `<span>${R.unit}</span>` : ''}</div><div class="keys">${[1, 2, 3, 4, 5, 'del', 6, 7, 8, 9, 0, 'ok'].map(x => `<button data-d="${x}" class="${x === 'ok' ? 'ok' : x === 'del' ? 'del' : ''}" aria-label="${x === 'ok' ? 'Comprova' : x === 'del' ? 'Esborra' : x}">${x === 'ok' ? '✓' : x === 'del' ? '⌫' : x}</button>`).join('')}</div>`;
      const press = x => { if (!live()) return; if (x === 'ok') { if (!buf) return; if (buf === goal) return right(); buf = ''; show(); return wrong($('.num', d)); } buf = x === 'del' ? buf.slice(0, -1) : buf.length < 6 ? (buf + x).replace(/^0+(?=\d)/, '') : buf; S.key(); show(); if (buf === goal) right(); };
      ctl.onclick = e => { const b = e.target.closest('[data-d]'); if (b) press(b.dataset.d); }; keyFn = e => { const x = e.key === 'Enter' ? 'ok' : e.key === 'Backspace' ? 'del' : /^\d$/.test(e.key) ? e.key : null; if (x) { e.preventDefault(); press(x); } };
    } else if (R.t === 'pick') {
      const photo = o => { const c = JSON.parse(o); return `<svg viewBox="0 0 66 66" class="photo">${R.photo === 'top' ? c.map((x, i) => `<rect x="${3 + i % 3 * 20}" y="${3 + Math.floor(i / 3) * 20}" width="19" height="19" rx="3" class="${x ? 'on' : ''}"/>`).join('') : c.flatMap((h, x) => [0, 1, 2].map(y => `<rect x="${3 + x * 20}" y="${43 - y * 20}" width="19" height="19" rx="3" class="${y < h ? 'on' : ''}"/>`)).join('')}</svg>`; };
      ctl.innerHTML = `<div class="opts">${R.opts.map((o, i) => R.photo ? `<button class="ph" data-i="${i}" aria-label="Foto ${i + 1}">${photo(o)}</button>` : R.color ? `<button class="big soft" data-i="${i}"><i class="dot" style="--c:${COLORS[o]}"></i>${cap(o)}</button>` : `<button class="big soft" data-i="${i}">${o}</button>`).join('')}</div>`;
      ctl.onclick = async e => { const b = e.target.closest('[data-i]'); if (!b || !live()) return; const o = R.opts[+b.dataset.i], look = R.roll && (R.color ? [o] : R.show); if (o !== R.ans) { b.disabled = true; if (look) rul.count(look, S.note); return wrong(b, look && R.color ? `El color ${o} té ${fr(R.secs.filter(x => x === o).length, 8)}.` : ''); } b.classList.add('yes'); if (R.photo) { right({ wait: 2700 }); W.go(R.photo === 'top' ? cub.top : cub.front, { dur: 900 }); } else if (R.roll) right({ wait: whirl(look) }); else right(); };
    } else if (R.t === 'touch') {
      ctl.innerHTML = '<p class="mini">Toca-ho al parc</p>'; const hots = a === 0 ? via.points : a === 2 ? sin.hots : a === 6 ? cub.hotsS : fon.hots;
      touch(hots, id => { if (id !== R.ans) { const i = +id.slice(1); return wrong(null, a === 0 ? `El punt ${POSTS[i]} és a ${R.ys[i]} m.` : a === 8 ? `Aquest en té ${R.jets[i]}.` : ''); } if (a === 0) { via.mode({ hl: [+id.slice(1)], grid: true }); via.say(+id.slice(1), R.ys[+id.slice(1)] + ' m'); } if (a === 6) cub.jump(id); if (a === 8) { fon.hl(+id.slice(1)); fon.one(+id.slice(1), R.jets[+id.slice(1)]); } if (a === 2) { sin.turn(R.r + R.then, false, true); right({ wait: 2600 }); } else right(); });
    } else if (R.t === 'marks') {
      const on = new Set(); ctl.innerHTML = btn('ok', '✓ Ja està'); touch(tor.hots, id => { const x = on.has(id) ? (on.delete(id), false) : (on.add(id), true); tor.mark(+id.slice(1), x); S.pop(on.size); });
      $('#ok', d).onclick = () => { if (!live()) return; const no = [...on].find(x => !R.ans.includes(x)), miss = R.ans.find(x => !on.has(x)); if (!no && !miss) { tor.glad(); return right(); } wrong(null, !on.size ? 'Toca els nens.' : no ? 'Algú encara no hi arriba.' : 'Encara hi pot pujar algú més.'); };
    } else if (R.t === 'via') {
      let held = null; const test = () => R.free ? false : Object.entries(R.ans).every(([i, y]) => via.ys[i] === y);
      ctl.innerHTML = R.free ? btn('ok', `${svg(PLAY)} Prova-la!`, 'big pink') : R.check ? btn('ok', '✓ Ja està') : '<p class="mini">Estira els cercles blaus amunt o avall</p>';
      const mark = i => { if (R.tags) via.tagOk(i, via.ys[i] === R.ans[i], R.ans[i] + ' m'); else via.say(i, via.ys[i] + ' m'); }; if (!R.tags) R.on.forEach(mark);
      H = { down: (x, y) => { if (!live()) return false; const h = W.E.hit(x, y, via.knobs(R.on)); held = h ? h.id : null; return !!h; }, move: (x, y) => { if (held == null || !live()) return; const m = via.metres(x, y); if (m != null && m !== via.ys[held]) { via.one(held, m); S.step(m); mark(held); } }, up: () => { const h = held; held = null; if (h != null && !R.free && !R.check && test()) right(); } };
      const ok = $('#ok', d); if (ok) ok.onclick = () => { if (!live()) return; if (R.free) return right({ wait: 500 }); test() ? right() : wrong(ok, `Ara ${POSTS[R.on[0]]} fa ${via.ys[R.on[0]]} m.`); };
    } else if (R.t === 'paint') {
      ctl.innerHTML = pots(R.pal) + (R.free ? btn('ok', '✓ Ja estan!', 'big') : ''); const ok = $('#ok', d), full = () => made.every(Boolean); if (ok) ok.disabled = !full();
      ctl.onclick = e => { if (potClick(e)) return; if (e.target.closest('#ok') && live() && full()) right({ wait: 700 }); }; const pull = H.pull;
      touch(cav.hots, i => { if (!R.free && R.cavs[i]) return; if (!R.free && sel !== R.ans[i]) { return wrong(null); } if (!R.free && made[i]) return; made[i] = sel; cav.one(i, sel); S.note(i % 12); if (R.free) { ok.disabled = !full(); const w = made.map((c, j) => c ? 99 : Math.min((j - i + HORSES) % HORSES, 99)), j = w.indexOf(Math.min(...w)); if (w[j] < 99 && w[j] > 1) R.hold(j); else if (w[j] === 1) R.hold(i + 0.7); } else if (full()) { right(); } }, { pull });
    } else if (R.t === 'tickets') {
      const c = Object.fromEntries(R.kinds.map(x => [x, 0])), tot = () => R.kinds.reduce((s, x) => s + x * c[x], 0); ctl.innerHTML = `<div class="tick">${R.kinds.map(x => `<div style="--c:${{ 1000: '#F0484F', 100: '#FF8A1F', 10: '#FFC629', 1: '#3FC6E0' }[x]}"><button class="plus" data-p="${x}">+${fmt(x)}</button><button class="less" data-l="${x}" aria-label="Treu ${x}">−</button></div>`).join('')}</div>`;
      ctl.onclick = e => { const b = e.target.closest('button'); if (!b || !live()) return; const x = b.dataset.p || b.dataset.l, add = !!b.dataset.p; if (add && c[x] === 9) { again(b, 'shake'); return say(`Amb 10 de ${fmt(x)} ja fas un grup de ${fmt(x * 10)}!`, 'tip'); } if (!add && !c[x]) return; c[x] += add ? 1 : -1; S.pop(c[x]); taq.stock({ ...c }); taq.led(fmt(tot()), 'ENTRADES'); if (tot() === R.ans) right(); else if (tot() > R.ans && add) { say(`T'has passat! Treu-ne amb el −.<small>${R.say}</small>`, 'tip'); } };
    } else if (R.t === 'crank' || R.t === 'turn') {
      const seat = c => { const p = W.give(); if (p) { p.scale.setScalar(0.86); sin.board(c, p); p.userData.glad = 2; } };
      if (R.t === 'crank') { let r = R.r, pt = null; const test = () => ((Math.round(r) % 8) + 8) % 8 + 1 === R.ans; ctl.innerHTML = `<div class="opts"><button class="arrow" data-t="1" aria-label="Gira com el rellotge">↻</button><button class="arrow" data-t="-1" aria-label="Gira al revés">↺</button></div>`;
        const settle = () => { if (test()) { const w = Math.round(r); setTimeout(() => { if (t.on && !busy && Math.round(r) === w) { seat(R.ans); right({ wait: 2000 }); } }, 520); } }; ctl.onclick = e => { const b = e.target.closest('[data-t]'); if (!b || !live()) return; r = Math.round(r) + +b.dataset.t; sin.turn(r); S.clack(); settle(); };
        const ang = (x, y) => { const c = W.E.onScreen(V(W.AT[2].x, sin.HY, W.AT[2].z)); return Math.atan2(y - c.y, x - c.x); }; H = { down: (x, y) => { if (!live()) return false; pt = ang(x, y); return true; }, move: (x, y) => { if (pt == null || !live()) return; const q = ang(x, y), dd = Math.atan2(Math.sin(q - pt), Math.cos(q - pt)); pt = q; const w = Math.round(r); r += dd / (Math.PI / 4); sin.free(-dd); if (Math.round(r) !== w) S.clack(); }, up: () => { if (pt == null || busy) return; pt = null; r = Math.round(r); sin.turn(r); settle(); } };
      } else { ctl.innerHTML = `<div class="opts">${R.opts.map(o => `<button class="big soft" data-n="${o.n}">${o.txt}</button>`).join('')}</div>`; ctl.onclick = async e => { const b = e.target.closest('[data-n]'); if (!b || !live()) return; const m = +b.dataset.n; open = performance.now() + 2600; sin.turn(R.r + m, false, true); S.whoosh(); await sleep(1900); if (!t.on || busy) return; if (m === R.ans) { b.classList.add('yes'); seat(R.on); return right({ wait: 1900 }); } wrong(b, `Amb ${TURNS[m]} no arriba a baix.`); b.disabled = true; sin.turn(R.r); open = performance.now() + 500; }; }
    } else if (R.t === 'slices') {
      const on = new Set(); ctl.innerHTML = R.auto ? '<p class="mini">Toca els trossos</p>' : btn('ok', '✓ Ja està');
      touch(piz.hots, i => { if (R.take) { if (on.size >= R.ans) return; on.add(i); S.pop(on.size); const g = W.guest, p = g ? g.position.clone().add(V(0, 1, 0.2)) : V(7.7, 1, 9.8); piz.take(i, p).then(() => { if (t.on && g) g.userData.glad = 0.8; }); if (on.size === R.ans) setTimeout(() => t.on && right(), 750); return; } const x = !on.has(i); x ? on.add(i) : on.delete(i); piz.olives(i, x); S.pop(on.size); });
      const ok = $('#ok', d); if (ok) ok.onclick = () => { if (!live()) return; on.size === R.ans ? right() : wrong(ok, `Ara tens olives en ${on.size} ${on.size === 1 ? 'tros' : 'trossos'} de ${R.n}.`); };
    } else if (R.t === 'cubes') {
      const c = R.cubs.slice(), sum = () => c.reduce((s, x) => s + x, 0), count = () => { const e = $('#cnt', d); if (e) e.textContent = `${sum()} de ${R.need.n} cubs`; }; ctl.innerHTML = R.need ? `<p class="mini"><b id="cnt"></b></p>${btn('zero', 'Torna a començar', 'link')}` : '<p class="mini">Toca les rajoles</p>'; count(); const z = $('#zero', d); if (z) z.onclick = () => { if (!live()) return; c.fill(0); cub.set(c); count(); };
      touch(cub.hots, i => { const top = R.ghost ? R.ans[i] : R.need ? 3 : 4; if (R.ghost && c[i] >= top) return; if (R.need && !R.need.top[i]) { S.oops(); return say(`Aquí no: només a les rajoles grogues.<small>${R.say}</small>`, 'tip'); } c[i] = c[i] >= top ? 0 : c[i] + 1; cub.set(c, true); if (R.ghost) cub.ghost(R.ans); if (R.plan) cub.plan(R.ans); count(); S.note(c[i] * 2 + 2); if (castleOk(R, c)) { if (R.plan) cub.plan(null); setTimeout(() => cub.roofs(true), 420); right({ wait: 2100 }); } });
    } else if (R.t === 'sectors') {
      const secs = R.secs.slice(); ctl.innerHTML = pots(R.pal) + btn('ok', '✓ Gira!'); ctl.onclick = e => { if (potClick(e)) return; if (!e.target.closest('#ok') || !live()) return; if (secs.includes(null)) { again($('#ok', d), 'shake'); return say(`Encara hi ha trossos blancs.<small>${R.say}</small>`, 'tip'); } if (!meets(R.goal, secs)) return wrong($('#ok', d)); right({ wait: 4400 }); rul.spin(S.tick); };
      const put = i => { if (secs[i] === sel) return; secs[i] = sel; rul.one(i, sel); S.note(i); }; const at = (x, y) => { const h = W.E.hit(x, y, rul.hots()); if (h) put(h.id); return !!h; }; H = { down: (x, y) => live() && at(x, y), move: (x, y) => live() && at(x, y) };
    } else if (R.t === 'parts') {
      const on = new Set(); ctl.innerHTML = `<p class="grow"><span class="fr"><i id="cnt">0</i><i>8</i></span><span>${cap(R.c)}</span></p>`; ctl.style.setProperty('--c', COLORS[R.c]);
      touch(rul.hots, i => { if (on.has(i)) return; if (R.secs[i] !== R.c) { S.oops(); return say(`Aquest és de color ${R.secs[i]}.<small>${R.say}</small>`, 'tip'); } on.add(i); rul.num(i, on.size); S.note(on.size * 2); $('#cnt', d).textContent = on.size; again($('.grow', d), 'pop'); if (on.size === R.ans) right({ wait: whirl() }); });
    } else if (R.t === 'jets') {
      const v = [0, 0, 0, 0, 0]; let held = null; ctl.innerHTML = btn('ok', '✓ Ja està'); const mv = (x, y) => { const q = fon.value(x, y); if (q != null && q !== v[held]) { v[held] = q; fon.one(held, q); S.step(q * 3); } };
      H = { down: (x, y) => { if (!live()) return false; const h = W.E.hit(x, y, fon.knobs(R.on)) || W.E.hit(x, y, R.on.flatMap(i => [1, 3, 5, 7, 9].map(q => ({ id: i, r: 0.45, at: () => V(W.AT[8].x + fon.JX(i), 0.78 + q * 0.31, W.AT[8].z) })))); held = h ? h.id : null; if (h) mv(x, y); return !!h; }, move: (x, y) => { if (held != null) mv(x, y); }, up: () => { held = null; } };
      $('#ok', d).onclick = () => { if (!live()) return; const i = R.on.find(j => v[j] !== R.ans[j]); i == null ? right() : wrong(null, `Torna a comptar els globus de color ${JETS[i]}.`); };
    }
    window.__parc = { W, S, R, a, k, get prog() { return prog; }, get busy() { return busy; }, d };
  });
}

/* ---------- start ---------- */
if (!W) { document.body.classList.add('no3d'); ui.innerHTML = `<section class="dock"><div class="say">${FROG}<p>Aquest joc necessita gràfics 3D, i aquest navegador no en té.</p></div><a class="big" href="index.html">Tots els jocs</a></section>`; $('#hour').hidden = true; }
else { W.E.onBoom(() => S.boom()); W.setThings(prog.deco); paintSo(); W.E.setHour(autoHour(), true); window.__parc = { W, S, get prog() { return prog; }, mission, ride, card, won, mapa }; window.__park = window.__parc; mapa({ instant: true }); if (document.fonts?.ready) document.fonts.ready.then(() => { if (done(prog) === 0) W.state(seen()); }); }
paintSo(); purse();
