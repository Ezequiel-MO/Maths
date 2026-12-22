// El laboratori de l'estany: the page. The laboratory fills the screen; over it there is a bar, a pin on every table and a dock with one thing
// to do. An experiment is a few rounds (plays.js) and then what it was for: the volcano, the foam, the crystals (fx.js). Each one puts a drop
// of fuel in the rocket, and a full tank is a flight (flight.js). The free workshop is for finding things out.
import { $, sleep, pick, OBERT } from '../../shared/util.js';
import { load, save as store } from '../../shared/progress.js';
import { ownPage, tokens } from '../../shared/shell.js';
import { PROJECTS, PER, TANK, TOTAL, FLIGHTS, STUFF, FINDS, FLAMES, clean, next, isOpen, isDone, offer, done, stepsOf, fuel, canFly, missionIn, flightIn, stuffOpen, findOf, foundIn, blend } from './logic.js';
import { laboratory, WORKSHOP } from './world.js';
import { sound } from './sound.js';
import { start } from './plays.js';
import { flight } from './flight.js';
import { vessel, bubbles, stream } from './glass.js';
import { burner, jarOf, gold, P, bake } from './props.js';
import { flame } from './fx.js';
import { THREE, CYL, V } from '../../shared/diorama.js';

const KEY = 'laboratori-de-l-estany', OPEN = OBERT;
let prog = clean(load(KEY));
await Promise.race([document.fonts ? Promise.all(['800 40px "Baloo 2"', '700 30px "Lexend"'].map(f => document.fonts.load(f).catch(() => {}))) : 0, sleep(2500)]);
const save = () => { store(KEY, prog); purse(); }, S = sound(() => prog.so), fresh = tokens(() => leave()), W = laboratory($('#world'), S), ui = $('#ui'), pins = $('#pins');
const seen = () => OPEN ? { ...prog, m: prog.m.map((x, i) => x || (i % PER === 0 ? 1 : 0)) } : prog, can = (a, n) => OPEN || isOpen(prog, a, n);

/* ---------- the pictures of the page ---------- */
const svg = (d, c = 'ico') => `<svg class="${c}" viewBox="0 0 32 32" aria-hidden="true">${d}</svg>`;
const ICON = [
  '<path d="M7 4H22L21 28H9Z"/><path d="M8.500 15H20.800L20 27H10Z" class="f"/><path d="M22 9H27V18L21.500 20"/>', '<path d="M16 4V27M9 28H23M4 9H28"/><path d="M1.500 18A4.500 4.500 0 0 0 10.500 18L6 9ZM21.500 18A4.500 4.500 0 0 0 30.500 18L26 9Z" class="f"/>',
  '<path d="M4 15H28C28 23 23 27 16 27S4 23 4 15Z" class="f"/><path d="M11 4C9 7 13 8 11 11M17 4C15 7 19 8 17 11M23 4C21 7 25 8 23 11"/>', '<circle cx="9" cy="9" r="4"/><circle cx="23" cy="23" r="4"/><path d="M25 5L7 27"/>',
  '<path d="M16 3C16 3 25 14 25 20A9 9 0 0 1 7 20C7 14 16 3 16 3Z" class="f"/>', '<circle cx="16" cy="16" r="3.500" class="f"/><ellipse cx="16" cy="16" rx="13" ry="5"/><ellipse cx="16" cy="16" rx="13" ry="5" transform="rotate(60 16 16)"/><ellipse cx="16" cy="16" rx="13" ry="5" transform="rotate(120 16 16)"/>',
  '<circle cx="16" cy="12" r="6.500" class="f"/><circle cx="6" cy="23" r="4.500"/><circle cx="26" cy="23" r="4.500"/><path d="M11 16.500L9 19M21 16.500L23 19"/>', '<path d="M12 3H20M13 3V12L5 26A2 2 0 0 0 7 29H25A2 2 0 0 0 27 26L19 12V3"/><path d="M9.500 20H22.500L26 27A1 1 0 0 1 25 28H7A1 1 0 0 1 6 27Z" class="f"/>'
];
const PLAY = '<path d="M9 5L27 16L9 27Z" class="f"/>', STAR = '<path d="M16 3L20 12L30 13L22.500 19.500L25 29L16 24L7 29L9.500 19.500L2 13L12 12Z" class="f"/>', ROCKET = '<path d="M16 2C22 7 23 14 22 21H10C9 14 10 7 16 2Z" class="f"/><path d="M10 15L4 22V27L10 23M22 15L28 22V27L22 23M13 25V30M19 25V30M16 25V28"/>', BOOK = '<path d="M6 4H22A4 4 0 0 1 26 8V28H10A4 4 0 0 1 6 24Z"/><path d="M6 24A4 4 0 0 1 10 20H26M12 10H20M12 14H18"/>', LOCK = '<path d="M7 14H25V28H7Z" class="f"/><path d="M11 14V9A5 5 0 0 1 21 9V14"/>';
const FROG = `<svg class="frog" viewBox="0 0 100 100" aria-hidden="true"><ellipse cx="50" cy="66" rx="39" ry="28" fill="#58C25E"/><circle cx="28" cy="40" r="16" fill="#58C25E"/><circle cx="72" cy="40" r="16" fill="#58C25E"/><g fill="#fff" stroke="#E0A63E" stroke-width="5"><circle cx="28" cy="39" r="13"/><circle cx="72" cy="39" r="13"/></g><path d="M41 39H59M15 37L6 34M85 37L94 34" stroke="#E0A63E" stroke-width="5"/><g fill="#1C1440"><circle cx="30" cy="40" r="6"/><circle cx="70" cy="40" r="6"/></g><g fill="#fff"><circle cx="32" cy="38" r="2"/><circle cx="72" cy="38" r="2"/></g><ellipse cx="17" cy="65" rx="6" ry="4" fill="#FF9E8E"/><ellipse cx="83" cy="65" rx="6" ry="4" fill="#FF9E8E"/><path class="mouth" d="M32 66Q50 80 68 66" fill="none" stroke="#226A35" stroke-width="4.500" stroke-linecap="round"/><path d="M22 96L38 84L50 94L62 84L78 96Z" fill="#fff"/><path d="M42 90L50 94L42 99ZM58 90L50 94L58 99Z" fill="#FF4F6D"/></svg>`;

/* ---------- the frame: bar, dock, fingers ---------- */
const HOME = ownPage(KEY), back = $('#back'); let goBack = null, H = null, keyFn = null, stopper = null;
back.onclick = () => goBack ? goBack() : (location.href = 'index.html' + (OPEN ? '?obert' : ''));
const bar = (txt, f) => { goBack = f || null; back.textContent = '← ' + txt; back.hidden = !f && !HOME; };
const stars = () => prog.m.reduce((a, b) => a + b, 0), tail = f => `<b>${f}</b><small>/${TANK}</small>`;
function purse(pop) { const f = fuel(prog); $('#fuel').innerHTML = svg(ROCKET) + `<i class="tk"><i style="width:${f / TANK * 100}%"></i></i>` + tail(f); $('#fuel').setAttribute('aria-label', `Combustible: ${f} de ${TANK} gotes`); $('#stars').innerHTML = svg(STAR, 'st on') + `<b>${stars()}</b>`; $('#stars').setAttribute('aria-label', `${stars()} estrelles`); const n = prog.desc.filter(Boolean).length; $('#book').hidden = !n; $('#book').innerHTML = svg(BOOK); if (pop) again($('#fuel'), 'pop'); }
const paintSo = () => { $('#so').innerHTML = svg(prog.so ? '<path d="M4 12H10L17 6V26L10 20H4Z" class="f"/><path d="M21 11Q24 16 21 21M25 8Q30 16 25 24"/>' : '<path d="M4 12H10L17 6V26L10 20H4Z" class="f"/><path d="M21 12L29 20M29 12L21 20"/>'); $('#so').setAttribute('aria-label', prog.so ? 'Treu el so' : 'Posa el so'); };
$('#so').onclick = () => { prog.so = !prog.so; save(); paintSo(); if (prog.so) { S.good(); if (musical) S.music(true); } else { S.wind(0); S.water(null); S.music(false); } }; $('#book').onclick = () => { S.tap(); book(); };
let musical = false; const music = on => { musical = on; S.music(on && prog.so); };
function leave() { H = keyFn = null; const f = stopper; stopper = null; f?.(); S.wind(0); S.water(null); tags.forEach(t => t.el.remove()); tags.clear(); W?.frog.look(null); cardOff(); speechSynthesis?.cancel?.(); document.body.classList.remove('flying'); }
const seeDock = new ResizeObserver(() => dockH()), dockH = () => { const d = ui.querySelector('.dock'); W.E.setDock(d && !document.body.classList.contains('flying') ? innerHeight - d.getBoundingClientRect().top + (d.classList.contains('play') ? 8 : 0) : 0); };
function dock(html, cls = '') { ui.innerHTML = `<section class="dock ${cls}">${html}</section>`; seeDock.disconnect(); seeDock.observe(ui.firstChild); dockH(); return ui.firstChild; }
const again = (e, c) => { if (!e) return; e.classList.remove(c); void e.offsetWidth; e.classList.add(c); };
const world = $('#world'), fingers = new Map(); let grab = false, far = 0, pinch = 0;
const watch = e => { if (!W) return; const now = W.now, q = now < 0 ? V(0, 2, 4) : V(W.AT[now][0], 2, W.AT[now][1] + 1.4); W.frog.look(W.E.onWall(e.clientX, e.clientY, q)); };
world.onpointerdown = e => { try { world.setPointerCapture(e.pointerId); } catch (x) { /* a finger already gone */ } fingers.set(e.pointerId, { x: e.clientX, y: e.clientY }); if (fingers.size === 1) { far = 0; grab = !!H?.down?.(e.clientX, e.clientY); } else { grab = false; H?.up?.(e.clientX, e.clientY, false); const [a, b] = [...fingers.values()]; pinch = Math.hypot(a.x - b.x, a.y - b.y); } };
world.onpointermove = e => { watch(e); const f = fingers.get(e.pointerId); if (!f) return; const dx = e.clientX - f.x, dy = e.clientY - f.y; f.x = e.clientX; f.y = e.clientY; far += Math.hypot(dx, dy); if (fingers.size === 2) { const [a, b] = [...fingers.values()], d = Math.hypot(a.x - b.x, a.y - b.y); if (d > 20) W.E.zoom(pinch / d); pinch = d; return; } if (grab) H?.move?.(f.x, f.y); else if (far > 7) H?.map ? W.E.slide(dx, W.mapLim()) : W.E.drag(dx, dy); };
const lift = e => { const f = fingers.get(e.pointerId); if (!f) return; fingers.delete(e.pointerId); if (!fingers.size) { grab = false; H?.up?.(f.x, f.y, far < 12); } };
world.onpointerup = lift; world.onpointercancel = lift; world.onwheel = e => W?.E.zoom(e.deltaY > 0 ? 1.07 : 0.93);
addEventListener('keydown', e => { if (keyFn && !e.ctrlKey && !e.metaKey && !e.altKey) keyFn(e); }); addEventListener('contextmenu', e => { if (e.target === world) e.preventDefault(); });
const iris = async f => { const x = $('#iris'); x.classList.add('shut'); S.whoosh(); await sleep(430); f(); await sleep(160); x.classList.remove('shut'); };

/* ---------- labels that stand on things of the picture, and the written card ---------- */
const tags = new Set(), tagBox = document.createElement('div'); tagBox.id = 'tags'; document.body.insertBefore(tagBox, $('#pins')); const cardBox = document.createElement('aside'); cardBox.id = 'card'; cardBox.hidden = true; document.body.insertBefore(cardBox, $('#pins'));
const cardOff = () => { cardBox.hidden = true; cardBox.innerHTML = ''; };
W?.E.every(() => { for (const t of tags) { const s = W.E.onScreen(t.f()), w = t.w ||= t.el.offsetWidth / 2; t.el.style.transform = `translate(-50%,-50%) translate(${Math.max(w + 4, Math.min(innerWidth - w - 4, s.x)).toFixed(1)}px,${Math.max(80, s.y).toFixed(1)}px)`; } });
const tag = (f, html, cls = '') => { const el = document.createElement('div'); el.className = 'tag ' + cls; el.innerHTML = html; tagBox.append(el); const t = { f, el, w: 0, set(h) { if (el.innerHTML !== h) { el.innerHTML = h; el.hidden = !h; t.w = 0; } }, pop() { again(el, 'pop'); }, remove() { el.remove(); tags.delete(t); } }; if (!html) el.hidden = true; tags.add(t); return t; };
const voice = () => typeof speechSynthesis !== 'undefined' && speechSynthesis.getVoices().find(v => /^ca\b/i.test(v.lang)); if (typeof speechSynthesis !== 'undefined') speechSynthesis.getVoices();
const speak = html => { const v = voice(); if (!v) return; const d = document.createElement('div'); d.innerHTML = html; const u = new SpeechSynthesisUtterance(d.textContent); u.voice = v; u.lang = v.lang; u.rate = 0.92; speechSynthesis.cancel(); speechSynthesis.speak(u); };

/* ---------- the map: the laboratory itself, with one pin on each table ---------- */
let pinned = false; const names = [...PROJECTS.map(p => p.name), 'Taller lliure'];
const shop = () => OPEN || isDone(prog, 0, 0);
function pinsOn(on) { pinned = on; pins.innerHTML = ''; if (!on) return; const nx = canFly(prog) ? null : next(prog); names.forEach((name, a) => { const ws = a === WORKSHOP, open = ws ? shop() : can(a, 0); if (!open) return; const is = nx && nx[0] === a, all = !ws && stepsOf(prog, a) === PER, e = document.createElement('button'); e.className = `pin${is ? ' next' : ''}${all ? ' all' : ''}${ws ? ' free' : ''}`; e.dataset.a = a; e.setAttribute('aria-label', name); e.style.setProperty('--p', ws ? prog.desc.filter(Boolean).length / FINDS.length : stepsOf(prog, a) / PER); e.style.setProperty('--c', ws ? '#8A5CFF' : PROJECTS[a].color); e.innerHTML = `<span>${svg(ICON[a])}</span>${is ? '<em></em>' : ''}<b>${ws ? 'Taller' : PROJECTS[a].short}</b>`; e.onclick = () => { S.tap(); touchTable(a); }; pins.append(e); }); }
W?.E.every(() => { if (!pinned) return; for (const e of pins.children) { const a = +e.dataset.a, s = W.E.onScreen(W.pin(a)); e.style.transform = `translate(${s.x.toFixed(1)}px, ${Math.max(100, s.y).toFixed(1)}px)`; } });
const touchTable = a => { if (a === WORKSHOP) return workshop(); const nx = next(prog); if (!stepsOf(prog, a) && nx && nx[0] === a) mission(a, 0); else card(a); };
let before = null;
async function mapa(o = {}) {
  const t = fresh(); bar('Tots els jocs'); music(true); const from = before; before = null; if (from) { W.state(from.seen, { quiet: true, keepFuel: true }); }
  const going = W.map(from ? { ...o, keepFuel: true } : o); if (!from) W.state(seen(), { quiet: true, jump: o.instant }); W.boosted = prog.vols >= 1; purse(); pinsOn(!from); const d = mapDock();
  H = { map: true, up(x, y, tap) { if (!tap || !t.on) return; const h = W.E.hit(x, y, names.map((_, i) => ({ id: i, r: 1.5, at: () => W.center(i) }))); if (h && (h.id === WORKSHOP ? shop() : can(h.id, 0))) { S.tap(); touchTable(h.id); } } };
  if (!from) return; d.classList.add('wait'); await going; if (!t.on) return; if (from.drop != null) { await W.refuel(from.drop, fuel(prog) / TANK); if (!t.on) return; again($('#fuel'), 'pop'); }
  W.state(seen()); const nw = W.tables.map((q, i) => q.fresh ? i : -1).filter(i => i >= 0); for (const i of nw) { await W.unveil(i); if (!t.on) return; } pinsOn(true); d.classList.remove('wait'); if (canFly(prog)) { W.look('coet', { dur: 1500 }); W.frog.be('glad', 3); S.win(); }
}
function mapDock() {
  const nx = next(prog), P = nx && PROJECTS[nx[0]], fly = canFly(prog), n = done(prog), left = TANK - fuel(prog), F = FLIGHTS[prog.vols];
  const d = dock(n === 0 ? `<div class="say">${FROG}<p>Vull volar a la <b>Lluna</b>! Cada experiment fa <b>una gota de combustible</b>. M'hi ajudes?</p></div><button class="big" id="go">${svg(PLAY)} Primer experiment</button>`
    : fly ? `<div class="say">${FROG}<p>El dipòsit és ple! Avui volem <b>${F.what}</b>.</p></div><button class="big pink" id="go">${svg(ROCKET)} Enlaira't!</button>`
      : `<div class="row"><button class="big" id="go">${nx ? `${svg(ICON[nx[0]])}<span><small>${P.name}</small>${P.levels[nx[1]].title}</span>` : `${svg(ROCKET)}<span>Torna a volar a la Lluna</span>`}</button></div>${F ? `<p class="mini">${left === 1 ? 'Falta 1 gota' : `Falten ${left} gotes`} per volar ${F.what} ${svg(ROCKET)}</p>` : '<p class="mini">Tots els experiments fets. Ets un gran científic de l\'estany!</p>'}`, 'map');
  $('#go', d).onclick = () => { S.tap(); fly ? fly_(prog.vols) : nx ? mission(...nx) : fly_(2); }; return d;
}
// a table seen close: its six experiments, the ones done to play again
function card(a) {
  fresh(); music(true); bar('El laboratori', mapa); pinsOn(false); W.stage(a, { y: 0.75, w: 2.6, h: 1.8, el: 14 }); W.empty(a); const T = W.tables[a]; T.dress.visible = true; const P = PROJECTS[a], of = offer(prog, a), n = of ?? P.levels.findIndex((_, k) => can(a, k));
  const d = dock(`<h2>${P.name}</h2><p class="mini">${P.what}</p><div class="steps">${P.levels.map((M, k) => `<button data-n="${k}"${can(a, k) ? '' : ' disabled'} class="${isDone(prog, a, k) ? 'ok' : ''}${k === of ? ' now' : ''}" aria-label="${M.title}"><b>${can(a, k) ? k + 1 : svg(LOCK)}</b><span>${M.title}</span><i>${'★'.repeat(prog.m[a * PER + k])}</i></button>`).join('')}</div>${of == null && stepsOf(prog, a) < PER ? '<p class="mini">Fes altres experiments i n\'obriràs més aquí.</p>' : ''}`, 'card'); void n;
  d.onclick = e => { const q = e.target.closest('[data-n]'); if (q && !q.disabled) { S.tap(); mission(a, +q.dataset.n); } };
}

/* ---------- an experiment ---------- */
const HURRAY = ['Molt bé!', 'Perfecte!', 'Genial!', 'Bravo!', 'Fantàstic!'];
async function mission(a, n) {
  const t = fresh(), P = PROJECTS[a], X = P.levels[n], rounds = X.make(Math.random); let slips = 0, cols = null, last = null; music(false); bar('El laboratori', mapa); pinsOn(false); W.stage(a); W.fx.clear(); W.empty(a);
  stopper = () => { last?.kill(); W.fx.clear(); W.empty(a); };
  for (let k = 0; k < rounds.length; k++) {
    const r = rounds[k]; if (r.ans?.length && r.t === 'flame' && !r.free) cols = r.ans.map(s => FLAMES[s][1]);
    last?.kill(); W.fx.clear(); const u = panel(r, k, rounds.length, X.title), g = last = start(W, u.api, a, r, n); u.play = g; H = { down: (x, y) => g.down?.(x, y), move: (x, y) => g.move?.(x, y), up: () => g.up?.() }; window.__play = { r, g, u };
    const s = await g.done; if (!t.on) return; slips += r.free ? 0 : s; H = null; keyFn = null; const fin = k === rounds.length - 1;
    await u.yes(r.yes, fin && !r.end ? 'Fes l\'experiment!' : r.end ? 'Som-hi!' : 'Continua', fin || !!r.end); if (!t.on) return;
    if (r.end && !fin) { g.kill(); last = null; await show(t, a, r.end.show, { size: r.end.size }); if (!t.on) return; }
    if (fin) { const food = rounds.findLast(q => q.dish); g.kill(); last = null; await show(t, a, r.end?.show || X.show, { size: r.end?.size, cols, dish: food?.dish, people: food?.people }); if (!t.on) return; }
  }
  const was = seen(), R = missionIn(prog, a, n, slips); prog = R.prog; store(KEY, prog); won(a, n, R, was);
}
// what the experiment was for
async function show(t, a, name, o) { H = { down: (x, y) => W.fx.tap(x, y), move: (x, y) => W.fx.tap(x, y) }; dock('', 'none'); cardOff(); W.look(name === 'focs' ? 'finestra' : { y: 1.42, w: 2.5, h: 2.05, el: 10 }, { dur: 800 }); if (o.dish == null && name === 'plat') o.dish = 'limonada'; if (name === 'plat' && o.people > 8) o.people = Math.min(12, o.people); if (name === 'pastis') o.dish = null; await sleep(500); if (!t.on) return; await W.fx.play(name, { at: W.top(a), root: W.tables[a].stage, fire: W.FIRE, ...o }); }
function won(a, n, R, was) {
  const t = fresh(), nx = next(prog); bar('El laboratori', mapa); purse(); S.win(); W.frog.be('glad', 2.4); W.look({ y: 1.3, w: 2.5, h: 1.8, el: 10 }); W.E.confetti(W.top(a).add(V(0, 2, 0)), 90); before = { seen: was, drop: R.first && prog.vols < FLIGHTS.length ? a : null }; stopper = () => { W.fx.clear(); W.empty(a); };
  const d = dock(`<h2>${pick(HURRAY)}</h2><p class="score" role="img" aria-label="${R.n} de 3 estrelles">${[0, 1, 2].map(i => svg(STAR, `st${i < R.n ? ' on' : ''}`)).join('')}${before.drop != null ? `<span class="gota">${svg(ICON[4])}+1 gota</span>` : ''}</p>${R.stuff && shop() ? `<p class="gift"><i class="dt" style="--c:${R.stuff.color}"></i> Nou al taller: <b>${R.stuff.name}</b></p>` : ''}<div class="row"><button class="big soft" id="re">${svg('<path d="M26 16A10 10 0 1 1 22 8M22 3V9H16"/>')}Una altra vegada</button><button class="big" id="nx">${svg(R.fly ? ROCKET : PLAY)}${R.fly ? 'Al coet!' : nx ? 'Segueix' : 'El laboratori'}</button></div>`, 'win');
  $('#re', d).onclick = () => { S.tap(); mission(a, n); }; $('#nx', d).onclick = () => { S.tap(); if (t.on) mapa(); };
}

// the panel of a round: the question, what the hand needs, and what is said when it goes wrong or right
function panel(r, k, n, title) {
  const d = dock(`<div class="say">${FROG}<div><p id="q">${r.say}</p><p class="fb" id="fb" aria-live="polite" hidden></p></div>${voice() ? `<button class="hint" id="spk" aria-label="Escolta-ho">${svg('<path d="M4 12H10L17 6V26L10 20H4Z" class="f"/><path d="M21 11Q24 16 21 21"/>')}</button>` : ''}<button class="hint" id="hint" aria-label="Ajuda">?</button></div><div class="ctl" id="ctl"></div><div class="calc" id="calc" hidden></div><p class="dots" role="img" aria-label="${title}: ${k + 1} de ${n}"><b>${title}</b>${Array.from({ length: n }, (_, i) => `<i class="${i < k ? 'ok' : i === k ? 'cur' : ''}"></i>`).join('')}</p>`, 'play'), ctl = $('#ctl', d), fb = $('#fb', d), calc = $('#calc', d), u = { play: null }; cardOff(); d.style.setProperty('--liq', r.liq || '#17B8FF');
  const say = (x, c) => { fb.hidden = !x; fb.innerHTML = x; fb.className = 'fb ' + c; $('.say', d).className = 'say ' + c; if (x) again(fb, 'pop'); };
  $('#hint', d).onclick = () => { S.tap(); say(r.hint, 'tip'); u.play?.help?.(); }; const sp = $('#spk', d); if (sp) sp.onclick = () => speak(r.say);
  u.api = { tag, put(e) { ctl.innerHTML = ''; if (e) ctl.append(e); ctl.hidden = !e; }, calc(h) { calc.hidden = !h; if (calc.innerHTML !== h) { calc.innerHTML = h; again(calc, 'pop'); } }, card(h) { cardBox.hidden = !h; if (cardBox.innerHTML !== h) cardBox.innerHTML = h; }, note(h) { say(h, h ? 'tip' : ''); }, bad(h) { say(h, 'oops'); again(d, 'shake'); W.E.shake(0.2); }, calm() { if (fb.classList.contains('oops') || !fb.hidden) say('', ''); }, lock() { d.classList.add('off'); },
    pad(r, f) {
      let buf = ''; ctl.hidden = false; ctl.innerHTML = `<div class="num"><output id="buf" aria-live="polite"></output>${r.unit ? `<span>${r.unit}</span>` : ''}</div><div class="keys">${[1, 2, 3, 4, 5, 'del', 6, 7, 8, 9, 0, 'ok'].map(x => `<button data-d="${x}" class="${x === 'ok' ? 'ok' : x === 'del' ? 'del' : ''}" aria-label="${x === 'ok' ? 'Comprova' : x === 'del' ? 'Esborra' : x}">${x === 'ok' ? '✓' : x === 'del' ? '⌫' : x}</button>`).join('')}</div>`; const out = $('#buf', d), goal = String(r.ans);
      const press = x => { if (u.play?.over) return; if (x === 'ok') { if (!buf) return; const v = +buf; if (v !== r.ans) { again($('.num', d), 'shake'); buf = ''; out.textContent = ''; } return f(v); } buf = x === 'del' ? buf.slice(0, -1) : buf.length < 5 ? (buf + x).replace(/^0+(?=\d)/, '') : buf; S.key(); out.textContent = buf; if (x !== 'del') u.api.calm(); if (buf === goal) { $('.num', d).classList.add('yes'); f(+buf); } };
      ctl.onclick = e => { const b = e.target.closest('[data-d]'); if (b) press(b.dataset.d); }; keyFn = e => { const x = e.key === 'Enter' ? 'ok' : e.key === 'Backspace' ? 'del' : /^\d$/.test(e.key) ? e.key : null; if (x) { e.preventDefault(); press(x); } };
    } };
  // right: what it means, and a button to go on when it has been read
  u.yes = (txt, label, end) => new Promise(res => { d.classList.remove('off'); d.classList.add('yes'); say(txt, 'go'); $('#hint', d).hidden = true; if (sp) sp.onclick = () => speak(txt); ctl.hidden = false; ctl.innerHTML = `<button class="big${end ? ' pink' : ''}" id="on">${svg(end ? ICON[7] : PLAY)}${label}</button>`; $('#on', d).onclick = () => { S.tap(); keyFn = null; res(); }; keyFn = e => { if (e.key === 'Enter') { e.preventDefault(); $('#on', d)?.click(); } }; });
  return u;
}

/* ---------- a flight ---------- */
async function fly_(i) {
  const t = fresh(), F = FLIGHTS[i]; pinsOn(false); music(false); bar('El laboratori', mapa); W.boosted = i >= 1; W.R.stage(Math.max(prog.vols, i)); dock('', 'none'); W.frog.be('glad', 2); await W.look('coet', { dur: 1300 }); if (!t.on) return;
  let moon = null; const f = flight(W, i, F.stars, { iris: async g => { if (!t.on) return; await iris(() => t.on && g()); }, star: n => { const e = $('#got'); if (e) { e.textContent = n; again(e.parentNode, 'pop'); } }, bump: () => W.frog.be('oops', 1), end: n => { $('.flydock')?.classList.add('end'); const h = $('#flyh'); if (h) h.textContent = i === 2 ? 'Preparats per allunar!' : `Hem volat ${F.what}!`; }, moon: q => { moon = q; onMoon(); } }); stopper = () => { f.stop(); W.E.setRide(null); };
  const c = document.createElement('div'); c.className = 'count'; document.body.append(c); const st = stopper; stopper = () => { c.remove(); st(); };
  for (const n of [3, 2, 1]) { c.innerHTML = `<b>${n}</b>`; S.count(n); f.warm(0.25 + (3 - n) * 0.2); W.E.shake(0.12 * (4 - n), 0.5); await sleep(820); if (!t.on) return; } c.innerHTML = '<b class="go">Enlaira\'t!</b>'; S.count(0); setTimeout(() => c.remove(), 900);
  document.body.classList.add('flying'); dock(`<p class="tally">${svg(STAR, 'st on')}<b id="got">0</b><small>/${F.stars}</small></p><p id="flyh">Mou el dit a banda i banda i agafa les estrelles</p>`, 'flydock'); f.go(); window.__fly = f;
  const steer = x => f.steer((x / innerWidth - 0.5) * 2.1); world.addEventListener('pointermove', mv); function mv(e) { steer(e.clientX); } H = { down: x => { steer(x); return true; }, move: x => steer(x) }; keyFn = e => { if (e.key === 'ArrowLeft') f.nudge(-1); else if (e.key === 'ArrowRight') f.nudge(1); }; const s2 = stopper; stopper = () => { world.removeEventListener('pointermove', mv); s2(); };
  function onMoon() { document.body.classList.remove('flying'); dock(`<div class="say">${FROG}<p>Som a la <b>Lluna</b>! Aquí tot pesa 6 vegades menys: toca i <b>salta</b>!</p></div><div class="row"><button class="big pink" id="hop">Salta!</button><button class="big soft" id="home">${svg(ROCKET)}Tornem</button></div>`, 'map'); const first = prog.vols < 3; $('#hop').onclick = () => moon.jump(); $('#home').onclick = () => { S.tap(); moon.back(); }; H = { down: () => true, up: x => moon.jump((x / innerWidth - 0.5) * 8) }; keyFn = null; if (first) { S.win(); prog = flightIn(prog, i, f.got); save(); } }
  const got = await f.done; if (!t.on) return; stopper = null; const first = prog.vols <= i || i === 2; world.removeEventListener('pointermove', mv); prog = flightIn(prog, i, got); save(); landed(i, got, first);
}
function landed(i, got, first) {
  const t = fresh(), F = FLIGHTS[i], N = FLIGHTS[i + 1]; void first; bar('El laboratori', mapa); W.map({ instant: true }); W.state(seen(), { quiet: true, jump: true }); W.look('coet', { instant: true }); S.win(); W.E.confetti(V(0, 9, -17), 130, 2.6); W.boosted = prog.vols >= 1;
  const d = dock(`<h2>${['Hem passat els núvols!', 'Hem arribat a l\'espai!', 'Hem anat a la Lluna!'][i]}</h2><p class="score">${svg(STAR, 'st on')}<span>${got} de ${F.stars} estrelles</span></p>${N ? `<p class="gift">El coet ja és més potent. Omple'l altra vegada i volarem <b>${N.what}</b>.</p>` : '<p class="gift">Ho has aconseguit! Pots tornar-hi sempre que vulguis.</p>'}<div class="row"><button class="big soft" id="re">${svg(ROCKET)}Torna a volar</button><button class="big" id="nx">${svg(PLAY)}El laboratori</button></div>`, 'win'); $('#re', d).onclick = () => { S.tap(); fly_(i); }; $('#nx', d).onclick = () => { S.tap(); if (t.on) mapa(); };
}

/* ---------- the free workshop ---------- */
function workshop() {
  const t = fresh(), E = W.E, i = WORKSHOP; music(false); bar('El laboratori', mapa); pinsOn(false); W.stage(i, { y: 1.62, w: 2.0, h: 1.95, el: 9 }); W.empty(i); W.fx.clear(); const T = W.tables[i], at = W.top(i), root = T.stage, bin = [];
  const stand = new THREE.Group(), g = gold(); for (let k = 0; k < 3; k++) { const a = k * 2.094 + 0.52; stand.add(P(CYL, g, [0.035, 0.98, 0.035], [Math.cos(a) * 0.72, 0.47, Math.sin(a) * 0.72], [Math.sin(a) * -0.18, 0, Math.cos(a) * 0.18])); } const ring = new THREE.Mesh(new THREE.TorusGeometry(0.62, 0.04, 10, 48).rotateX(Math.PI / 2).translate(0, 0.94, 0), g); stand.add(ring); bake(stand); root.add(stand); const bn = burner(); bn.scale.setScalar(0.62); root.add(bn); const fl = flame(E, 0.95, 0.95); fl.mesh.position.set(0, 0.44, 0.02); fl.color(0xFF9A3A); fl.power(0); root.add(fl.mesh); const fl2 = flame(E, 1.5, 1.6); fl2.mesh.position.set(0, 0.55, -0.3); fl2.power(0); root.add(fl2.mesh);
  const v = vessel(E, 'rodo', { s: 1.02 }); v.g.position.y = 0.86; v.color('#9FDCFF'); v.set(0); root.add(v.g); const bb = bubbles(E, v, 28), st = stream(E); bin.push(bb, st);
  let c = {}, n = 0, fire = false, uv = false, did = new Set(), busy = false, kept = E.sun.intensity, hem = E.hemi.intensity; const lampU = new THREE.PointLight(0x7A3AFF, 0, 12, 1.4); lampU.position.copy(at).add(V(0, 3.4, 1.8)); E.scene.add(lampU);
  const MAX = 10, open = OPEN ? STUFF.length : stuffOpen(prog), d = dock(`<div class="say slim">${FROG}<div><p id="q">Tria ingredients i mira què passa!</p></div><button class="hint" id="hint" aria-label="Pista">?</button></div><div class="shelf">${STUFF.map((s, k) => k < open ? `<button data-s="${k}"><img src="" alt="" data-pic="${k}"><b>${s.name}</b><i hidden></i></button>` : k === open ? `<button disabled class="shut">${svg(LOCK)}<b>Fes més experiments</b></button>` : '').join('')}</div><div class="row tools"><button id="tf" aria-pressed="false">${svg('<path d="M16 3C18 9 24 11 24 19A8 8 0 0 1 8 19C8 15 11 14 11 10C14 11 16 8 16 3Z" class="f"/>')}Foc</button><button id="tu" aria-pressed="false">${svg('<path d="M11 13A6 6 0 1 1 21 13C19 15 19 17 19 19H13C13 17 13 15 11 13Z" class="f"/><path d="M13 23H19M14 27H18"/>')}Llum negra</button><button id="tm">${svg('<path d="M26 16A10 10 0 1 1 22 8M22 3V9H16"/>')}Remena</button><button id="tb">${svg('<path d="M7 9H25L23 29H9ZM4 9H28M12 9V5H20V9"/>')}Buida</button><button id="ll">${svg(BOOK)}<span><b id="nd">${prog.desc.filter(Boolean).length}</b>/${FINDS.length}</span></button></div><p class="mini">Al laboratori de veritat, sempre amb un adult.</p>`, 'shop');
  const say = (x, k = '') => { const q = $('#q', d); if (!q) return; q.innerHTML = x; $('.say', d).className = 'say slim ' + k; again(q, 'pop'); };
  import('./plays.js').then(({ thumb }) => { if (t.on) d.querySelectorAll('[data-pic]').forEach(m => { const s = STUFF[+m.dataset.pic]; m.src = thumb(E, 'stuff' + s.id, () => jarOf(s.color)); }); });
  const colour = () => { if (c.col && c.vinagre && !c.bicarbonat) return '#FF4FA0'; if (c.col && c.bicarbonat && !c.vinagre) return '#1FC8A8'; const q = blend(c); if (q) return '#' + new THREE.Color().setRGB(...q, THREE.SRGBColorSpace).getHexString(); if (c.col) return '#7A3AC8'; if (c.coure) return '#1FC8A0'; if (c.oli && !c.aigua) return '#F2B21A'; if (c.llevat) return '#C8A26A'; if (c.vinagre) return '#E8D0A0'; if (c.sabo) return '#8AF0D0'; return '#8AD4FF'; };
  const paint = () => { const oil = c.oli && c.aigua, k = Math.min(0.78, n * 0.078); if (oil) { const o = Math.min(0.6, c.oli / n) * k; v.layers([{ k: k - o, c: colour() }, { k: o, c: '#F2B21A' }]); } else { v.layers([{ k: v.k, c: v.lv[0]?.c || colour() }]); v.tint(colour(), 400); v.to(k, 400); } v.glitter(c.purpurina ? 1 : 0); v.glow(uv && c.tonica ? 2.2 : uv ? 0.05 : 0.45); if (uv && c.tonica) v.color('#3A7BFF'); bb.set(fire ? 1 : c.gel ? 0.9 : c.bicarbonat && c.vinagre ? 0.8 : c.tonica ? 0.5 : 0.15); d.querySelectorAll('[data-s]').forEach(b => { const q = c[STUFF[+b.dataset.s].id], x = b.querySelector('i'); x.hidden = !q; x.textContent = q || ''; }); };
  bin.push({ dispose: E.every(dt => { if (c.gel && c.aigua && !busy && Math.random() < 0.5) { const a = Math.random() * 6.283; E.puff(v.mouth(), V(Math.cos(a) * 0.4, 0.35, Math.sin(a) * 0.4), 0xE6FBFF, { s: 0.28, grow: 2, life: 1.8, a: 0.25, g: 0.9 }); } if (fire && n && Math.random() < 0.12) E.puff(v.mouth(), V((Math.random() - 0.5) * 0.2, 0.7, 0), 0xffffff, { s: 0.2, grow: 2.4, life: 1.5, a: 0.18 }); }) });
  const lights = on => { E.sun.intensity = on ? 0.25 : kept; E.hemi.intensity = on ? 0.22 : hem; lampU.intensity = on ? 46 : 0; };
  async function check() {
    const k = findOf(c, fire, uv, did); if (k < 0) return; const F = FINDS[k]; FINDS.forEach(x => { if (x.has(c, fire, uv)) did.add(x.id); }); busy = true; d.classList.add('off'); await sleep(650); if (!t.on) return; const r = foundIn(prog, k); prog = r.prog; store(KEY, prog); S.shimmer(); const stay = F.show === 'color' || F.show === 'neo', col = colour(), fl_ = F.id === 'flama';
    if (stay) await W.fx.play(F.show, { at: at.clone().add(V(0, 0.7, 0)), root, color: col }); else if (fl_) { fl2.color(0x22F08A); fl.color(0x22F08A); S.flame(); await E.tween(300, q => fl2.power(q)); E.flash(at.clone().add(V(0, 2, 1)), 0x22F08A, 60, 0.7); W.frog.be('wow', 2); await sleep(1700); E.tween(600, q => fl2.power(1 - q)); } else { [stand, bn, v.g, fl.mesh].forEach(x => { x.visible = false; }); W.look({ y: 1.42, w: 2.5, h: 2.05, el: 10 }, { dur: 600 }); await W.fx.play(F.show, { at, root, fire: W.FIRE, size: 1, color: c.gel && F.show === 'boira' ? undefined : F.show === 'galaxia' ? '#1E3AE0' : undefined, fog: F.id === 'bombolles', colors: F.show === 'torre' ? ['#2FA8FF', '#F2B21A'] : undefined }); }
    if (!t.on) return; const nd = $('#nd', d); if (nd) nd.textContent = prog.desc.filter(Boolean).length; purse(); d.classList.remove('off'); d.classList.add('found'); const m = document.createElement('div'); m.className = 'found-card'; m.innerHTML = `<small>${r.first ? 'Descoberta nova!' : 'Ja ho sabies fer!'}</small><h2>${F.name}</h2><p>${F.why}</p><button class="big">${svg(PLAY)}Continua</button>`; d.append(m); if (r.first) { S.win(); E.confetti(at.clone().add(V(0, 2.4, 0.4)), 80); } m.querySelector('button').onclick = () => { S.tap(); m.remove(); d.classList.remove('found'); W.fx.clear(); [stand, bn, v.g, fl.mesh].forEach(x => { x.visible = true; }); fl.color(0xFF9A3A); W.stage(i, { y: 1.62, w: 2.0, h: 1.95, el: 9 }); busy = false; paint(); say(prog.desc.every(Boolean) ? 'Ho has descobert tot!' : pick(['I si hi poses una altra cosa?', 'Què més pots barrejar?', 'Buida\'l i prova una altra barreja.']), 'go'); };
  }
  function add(k) { const s = STUFF[k]; if (busy) return; if (n >= MAX) { S.oops(); return say('El matràs és ple. Buida\'l per tornar a començar.', 'oops'); } c[s.id] = (c[s.id] || 0) + 1; n++; S.drop(n); st.floor(at.y + 0.86 + v.y(Math.max(0.02, v.k)) * 1.02); if (['bicarbonat', 'purpurina', 'sal', 'llevat', 'coure', 'gel'].includes(s.id)) { for (let q = 0; q < 26; q++) E.spark(at.clone().add(V((Math.random() - 0.5) * 0.2, 3.9 + Math.random() * 0.5, 0)), V(0, -2, 0), s.color, { s: s.id === 'gel' ? 0.16 : 0.07, life: 0.75, g: 5, drag: 1 }); } else { st.open(at.clone().add(V(0.22, 4.1, 0)), V(-0.4, 0, 0), s.color, 0.09); S.water(n / MAX); setTimeout(() => { st.close(); S.water(null); }, 380); } setTimeout(() => { if (!t.on) return; v.nudge(1); paint(); check(); }, 430); say(`${s.name}${c[s.id] > 1 ? ` × ${c[s.id]}` : ''}!`); }
  function empty() { c = {}; n = 0; did = new Set(); v.layers([{ k: v.k, c: v.lv[0]?.c || '#8AD4FF' }]); v.to(0, 450); v.glitter(0); v.swirl(0); bb.set(0); S.water(0.2); setTimeout(() => S.water(null), 400); paint(); say('Net i a punt. Què hi posem?'); }
  d.addEventListener('click', e => { const b = e.target.closest('button'); if (!b || b.closest('.found-card')) return; if (b.id === 'll') { S.tap(); return book(workshop); } if (busy) return; if (b.dataset.s) return add(+b.dataset.s); if (b.id === 'hint') { const k = FINDS.findIndex((F, j) => !prog.desc[j] && canMake(F)); return say(k < 0 ? 'Fes més experiments i tindràs més ingredients.' : `<b>Pista:</b> ${FINDS[k].clue}`, 'tip'); }
    if (b.id === 'tf') { fire = !fire; b.setAttribute('aria-pressed', fire); fire ? S.flame() : S.tap(); E.tween(300, q => fl.power(fire ? q : 1 - q)); paint(); check(); } if (b.id === 'tu') { uv = !uv; b.setAttribute('aria-pressed', uv); S.tap(); lights(uv); paint(); check(); } if (b.id === 'tm') { S.bubble(); v.swirl(0.01, '#FFFFFF'); v.nudge(4); E.tween(1500, q => { v.swirl(Math.sin(q * Math.PI) * 0.9); v.g.rotation.z = Math.sin(q * 26) * 0.06 * (1 - q); }); } if (b.id === 'tb') { S.whoosh(); empty(); } });
  const canMake = F => { const have = new Set(STUFF.slice(0, open).map(s => s.id)); return F.has(new Proxy({}, { get: (_, k) => have.has(k) && !AVOID[F.id]?.includes(k) ? 3 : 0 }), true, true); };
  H = { up() {} }; paint(); stopper = () => { lights(false); lampU.removeFromParent(); bin.forEach(x => x.dispose()); v.dispose(); W.fx.clear(); W.empty(i); }; window.__shop = { add: id => add(STUFF.findIndex(s => s.id === id)), get busy() { return busy; } };
}
const AVOID = { verd: ['vermell'], taronja: ['blau'], lila: ['groc'], colRosa: ['bicarbonat'], colVerda: ['vinagre'] };
// the notebook: what has been found out, and a clue for the rest
function book(then) { const was = then || mapa; fresh(); bar('Torna', was); pinsOn(false); const d = dock(`<h2>Llibreta de descobertes</h2><div class="finds">${FINDS.map((F, k) => prog.desc[k] ? `<div class="on"><b>${F.name}</b><p>${F.why}</p></div>` : `<div><b>?</b><p>${F.clue}</p></div>`).join('')}</div><button class="big" id="ok">${svg(PLAY)}${then ? 'Al taller' : 'Torna'}</button>`, 'book'); $('#ok', d).onclick = () => { S.tap(); was(); }; }

if (!W) {
  // no 3D at all, or a graphics card that gave up a moment ago (it comes back with a simpler picture)
  let lost = false; try { lost = sessionStorage.getItem('lab-lost') > 0; } catch (e) { /* not known */ } document.body.classList.add('no3d');
  ui.innerHTML = `<section class="dock"><p>${lost ? "El laboratori s'ha quedat sense llum. Espera una mica i torna-hi: no has perdut res." : 'Aquest joc necessita gràfics en 3D, i aquest navegador no els pot mostrar.'}</p>${lost ? '<button class="big" id="re3">Torna-ho a provar</button>' : ''}<a class="big${lost ? ' soft' : ''}" href="index.html">Tots els jocs</a></section>`;
  if (lost) $('#re3').onclick = () => { try { sessionStorage.setItem('lab-lost', 0); } catch (e) { /* nothing to forget */ } location.reload(); };
}
else { paintSo(); purse(); W.map({ instant: true }); W.state(seen(), { jump: true, quiet: true }); mapa({ instant: true }); addEventListener('pointerdown', () => music(musical), { once: true }); }
// for the tests: one round by itself
const peek = (a, n, k) => { fresh(); music(false); bar('El laboratori', mapa); pinsOn(false); W.stage(a); W.fx.clear(); W.empty(a); let g = null; stopper = () => { g?.kill(); W.empty(a); }; const X = PROJECTS[a].levels[n], rs = X.make(Math.random), r = rs[k]; if (!r) return 0; const u = panel(r, k, rs.length, X.title); g = start(W, u.api, a, r, n); u.play = g; window.__play = { r, g, u }; return rs.length; };
window.__lab = { W, S, peek, get prog() { return prog; }, mission, card, workshop, fly: fly_, mapa, show: (n, o = {}) => { fresh(); W.stage(0); W.empty(0); dock('', 'none'); W.look(n === 'focs' ? 'finestra' : { y: 1.42, w: 2.5, h: 2.05, el: 10 }); return W.fx.play(n, { at: W.top(0), root: W.tables[0].stage, fire: W.FIRE, ...o }); }, TOTAL };
