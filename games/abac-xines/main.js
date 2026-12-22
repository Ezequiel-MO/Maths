import { $, sleep, OBERT } from '../../shared/util.js';
import { voice } from '../../shared/audio.js';
import { load, save as store } from '../../shared/progress.js';
import { SETTLE, ownPage, xpBar, soundButton, tokens, list } from '../../shared/shell.js';
import { valueOf, tidy, write, plan, legs, way, coach, exchange, offers, rodVal, PROJECTS, CIRCLES, POOL, clean, handIn, exam, examIn, EXAM_PASS, TALLER, round, sheet, sheetIn, BADGES, badges, firstTry, isOpen, examOpen, levelText, VALID } from './logic.js';
import { board, MANY, ONE } from './board.js';
import { shop, compte } from './caixes.js';
import { place as setPlace } from './scene.js';

const KEY = 'abac-xines';
// Facts only: { so, secs, piscina, notes, exams, fulls }. clean() makes a complete progress out of anything the browser holds; it is saved back whole, and
// secs (the old game) as it came.
let prog = clean(load(KEY)), bd = null;
const paintXp = () => xpBar(levelText(prog)), save = () => { store(KEY, prog); paintXp(); };
const { tone, chime } = voice(() => prog.so, false), scene = setPlace($('#world'));
const fresh = tokens(() => { bd?.stop(); bd = null; });
const win = () => chime([523, 659, 784, 1047, 1319]), low = () => tone(170, 0, 0.35, 0.12, 'triangle');

// After a screen or a question comes up, what sits under the finger is ignored for a moment: a second tap must not press what took the place of the first button
let openAt = 0; const settle = () => { openAt = performance.now() + SETTLE; };
$('#joc').addEventListener('click', e => { if (e.timeStamp < openAt) e.stopPropagation(); }, true);

const HUB = ownPage('abac-xines'), OPEN = OBERT, openC = c => OPEN || isOpen(prog, c), openX = c => OPEN || examOpen(prog, c);
function enter(name, inner, mood) {
  const t = fresh(); settle(); $('#joc').className = inner ? 'lvl' : 'mapa'; $('#joc').onclick = null; $('#toG').hidden = inner || !HUB; $('#toM').hidden = !inner; $('#name').textContent = name; scene.mood(mood); return t;
}
const soBtn = soundButton(() => prog, () => save(), () => tone(660, 0, 0.2)); $('#toM').onclick = () => mapa();

const FROG = `<svg class="frog" viewBox="0 0 100 100" aria-hidden="true"><ellipse cx="50" cy="66" rx="39" ry="29" fill="#58C25E"/><circle cx="28" cy="40" r="15" fill="#58C25E"/><circle cx="72" cy="40" r="15" fill="#58C25E"/><circle cx="28" cy="39" r="10.500" fill="#fff"/><circle cx="72" cy="39" r="10.500" fill="#fff"/><g class="eyes"><circle cx="30" cy="40" r="6" fill="#241E3C"/><circle cx="70" cy="40" r="6" fill="#241E3C"/><circle cx="32" cy="37.500" r="2" fill="#fff"/><circle cx="72" cy="37.500" r="2" fill="#fff"/></g><ellipse cx="50" cy="77" rx="25" ry="13" fill="#DDF5BD"/><path class="mouth" d="M28 63Q50 82 72 63" fill="none" stroke="#2C6B34" stroke-width="4" stroke-linecap="round"/><ellipse cx="21" cy="62" rx="6" ry="4" fill="#FF9A8C"/><ellipse cx="79" cy="62" rx="6" ry="4" fill="#FF9A8C"/><rect x="33" y="26" width="34" height="5" rx="2.500" fill="#241E3C"/><path d="M38 6H62L60 27H40Z" fill="#241E3C"/><rect x="39.500" y="20" width="21" height="5" fill="#F0484F"/></svg>`;
const STAR = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m12 2 3 6.500 7 .8-5.200 4.800 1.400 7L12 17.600 5.800 21.100l1.400-7L2 9.300l7-.8Z"/></svg>';
const SIGN = { '+': '+', '-': '−', x: '×', ':': ':' };
// a number with each digit in the colour of its column
const tinted = v => [...String(v)].map((d, i, a) => `<i class="c${a.length - 1 - i}">${d}</i>`).join(''), sumOf = q => String(q).split(/([+\-x:])/).map((x, i) => i % 2 ? ` <s>${SIGN[x]}</s> ` : tinted(x)).join('');
const boles = n => n === 1 ? '1 bola' : `${n} boles`;

/* ---------- the map ---------- */
const ICON = ['●●', '36', '+', '5 → 1', '10 → 1', '−', '×', ':', '+ −'];
const stars = n => `<span class="sts" aria-label="${n ? `Nota ${n}` : 'Per fer'}">${[1, VALID, 100].map(m => `<i class="${n >= m ? 'on' : ''}">${STAR}</i>`).join('')}</span>`;
// what to do now: the first project of an open circle that is not validated, or its exam
const learnt = l => prog.caixes?.[l] === 1;
function next() {
  // what a sum with carrying is comes before doing any
  const l = [0, 1, 2].find(l => !learnt(l) && isOpen(prog, PROJECTS[TALLER[l].p].circle)); if (l !== undefined) return { l };
  for (let c = 0; c < CIRCLES.length && isOpen(prog, c); c++) { const p = CIRCLES[c].projects.find(i => prog.notes[i] < VALID); if (p !== undefined) return { p }; if (!prog.exams[c]) return { x: c }; }
  return null;
}
let here = -1;   // the project just left: the map puts the focus back on it
function mapa() {
  const now = next(), at = now ? now.l !== undefined ? PROJECTS[TALLER[now.l].p].circle : now.p !== undefined ? PROJECTS[now.p].circle : now.x : 1, got = badges(prog); enter("L'àbac xinès", false, at);
  const why = c => c ? `Supera l'examen del cercle ${c - 1}` : 'Acaba la Piscina';
  $('#joc').innerHTML = `${now ? `<button class="go" data-${now.l !== undefined ? 'l' : now.p !== undefined ? 'p' : 'x'}="${now.l ?? now.p ?? now.x}">${FROG}<span><small>Ara toca</small>${now.l !== undefined ? `Taller: ${TALLER[now.l].name}` : now.p !== undefined ? PROJECTS[now.p].name : `L'examen del cercle ${now.x}`}</span></button>` : ''}
    <section class="taller"><h2>El taller de les caixes<small>Com funciona?</small></h2>${TALLER.map((T, l) => `<button class="proj${now?.l === l ? ' now' : ''}" data-l="${l}"><em>${SIGN[T.op]}</em><span>${T.name}<small>${T.sub}</small></span><span class="sts"><i class="${learnt(l) ? 'on' : ''}">${STAR}</i></span></button>`).join('')}</section>
    <div class="rings">${CIRCLES.map((C, c) => `<section class="ring r${c}${openC(c) ? '' : ' shut'}"><h2><b>${c}</b>${C.name}</h2>${openC(c) ? '' : `<p class="why">${why(c)} per obrir-lo.</p>`}
      ${C.projects.map(i => `<button class="proj${now?.p === i ? ' now' : ''}" data-p="${i}"${openC(c) ? '' : ' disabled'}><em>${ICON[i]}</em><span>${PROJECTS[i].name}<small>${PROJECTS[i].sub}</small></span>${stars(prog.notes[i])}</button>`).join('')}
      <button class="proj exam${now?.x === c ? ' now' : ''}" data-x="${c}"${openX(c) ? '' : ' disabled'}><em>${prog.exams[c] ? '✓' : '?'}</em><span>Examen<small>${prog.exams[c] ? 'Superat!' : openX(c) ? 'Sis preguntes' : 'Primer, dues estrelles a cada projecte'}</small></span></button></section>`).join('')}</div>
    <div class="extra"><button class="btn soft" id="full"${OPEN || prog.notes.some(n => n >= VALID) ? '' : ' disabled'}>Caça l'errada</button><ul class="badges" aria-label="Insígnies">${BADGES.map((b, j) => `<li class="${got[j] ? 'on' : ''}" title="${b.what}">${STAR}${b.name}</li>`).join('')}</ul></div>`;
  $('#joc').scrollTop = 0;
  $('#joc').onclick = e => { const b = e.target.closest('button'); if (!b || b.disabled) return; if (b.id === 'full') full(); else if (b.dataset.l) taller(+b.dataset.l); else if (b.dataset.p) projecte(+b.dataset.p); else if (b.dataset.x) examen(+b.dataset.x); };
  ($(`#joc .proj[data-p="${here}"]:not(:disabled)`) || $('#joc button:not(:disabled)'))?.focus({ preventScroll: true }); here = -1;
}

/* ---------- the table: what the four screens with an abacus share ---------- */
// the dots of the questions and the operation above, the abacus in the middle, and the frog with the buttons below
function table(name, dots, mood) {
  const t = enter(name, true, mood), root = $('#joc');
  root.innerHTML = `<div class="head"><span class="dots" aria-hidden="true">${Array.from({ length: dots }, (_, j) => `<i${j && dots > 9 && j % 5 === 0 ? ' class="gap"' : ''}></i>`).join('')}</span><p class="task" id="task"></p></div>
    <div class="stage" id="stage"><div class="compte" id="compte" hidden></div><div class="bench" id="bench"></div></div>
    <div class="dock"><div class="say" id="say">${FROG}<p id="tip" role="status" aria-live="polite"></p></div><div class="ctl" id="ctl"></div></div>`;
  const D = [...root.querySelectorAll('.dots i')], say = $('#say'); let N = 0;
  return {
    t, root, ctl: $('#ctl'), stage: $('#stage'),
    say(txt, cls = '') { const e = $('#tip'); if (e.innerHTML !== txt) e.innerHTML = txt; say.className = 'say ' + cls; },
    task(html) { $('#task').innerHTML = html; $('#task').hidden = !html; },
    dot(k) { D.forEach((d, j) => d.classList.toggle('cur', j === k)); }, mark(k, ok) { D[k].classList.add(ok ? 'ok' : 'late'); },
    // the abacus with n columns: the same one while the number of columns does not change
    abacus(n) { if (!bd || N !== n) { bd?.stop(); bd = board($('#bench'), { n, place: scene, tone }); N = n; } bd.tokens(); bd.offers(); bd.point(null); bd.light(); bd.guard(null); return bd; },
    // the last word of a screen, over the abacus
    end(html, keys = '<button class="btn" id="bk">Torna al mapa</button><button class="btn soft" id="rp">Una altra vegada</button>') { settle(); if (bd.lock) { bd.lock(true); bd.offers(); bd.tokens(); bd.point(null); } $('.dock').hidden = $('#compte').hidden = true; this.task(''); $('#stage').insertAdjacentHTML('beforeend', `<div class="card">${html}<div class="row">${keys}</div></div>`); $('.card .btn').focus({ preventScroll: true }); }
  };
}
const gained = r => r.news.length ? `<p class="gold">${r.news.length > 1 ? 'Insígnies noves' : 'Insígnia nova'}: ${list(r.news)}</p>` : '';
const buttons = (b, again) => { if (b.id === 'bk') mapa(); else if (b.id === 'rp') again(); };

/* ---------- the words of the frog ---------- */
// what to do in a step of coach(): short, and always with the reason when the beads do not fit or do not reach
function words(s, rods, sum) {
  const p = s.p, U = MANY[p], r = rods[p];
  if (s.kind === 'join10') return `<b>10 ${U}!</b> La columna és plena. Canvia-les per <b>1 ${ONE[p + 1]}</b>.`;
  if (s.kind === 'join5') return 'Les 5 boles de baix són a dalt. Canvia-les per <b>la bola del 5</b>.';
  if (s.kind === 'break10') return `${s.i === p - 1 ? `${s.left === 1 ? `Falta 1 ${ONE[p - 1]}` : `Falten ${s.left} ${MANY[p - 1]}`} per treure i no n'hi ha cap.` : `De ${MANY[p - 1]} tampoc no n'hi ha.`} Trenca <b>1 ${ONE[p]}</b>: en surten <b>10 ${MANY[p - 1]}</b>.`;
  if (s.kind === 'break5') return 'A baix no hi ha boles per treure. Canvia <b>la del 5</b> per 5 de baix.';
  if (s.kind === 'back') return s.more ? `N'has posat ${s.left} de més a les ${U}. Treu-${s.left > 1 ? 'les' : 'la'}.` : `N'has tret ${s.left} de més a les ${U}. Torna-${s.left > 1 ? 'les' : 'la'} a posar.`;
  const m = Math.abs(s.to - r[s.deck]), room = 10 - rodVal(r), has = rodVal(r);
  if (s.kind === 'put') {
    if (s.deck === 'hi') return `${s.left > 5 ? `Has de posar ${s.left} ${U}. ` : ''}Baixa <b>la bola de dalt</b>: val 5.`;
    if (sum && s.left > room) return `Has de posar ${s.left} ${U}, però només n'hi ${room === 1 ? 'cap 1' : `caben ${room}`}. <b>Omple la columna!</b>`;
    return `Puja <b>${boles(m)}</b> a les ${U}.`;
  }
  if (s.deck === 'hi') return `${s.left > 5 ? `Has de treure ${s.left} ${U}. ` : ''}Puja <b>la bola del 5</b>: en treus 5.`;
  if (sum && s.left > has) return `Has de treure ${s.left} ${U} i només n'hi ha ${has}. <b>Treu les que hi ha!</b>`;
  return `Treu <b>${boles(m)}</b> de les ${U}.`;
}

/* ---------- to see it first: the exchange, before any question asks for it ---------- */
const one = (p, r) => { const o = write(0, 3); o[p] = r; return o; }, two = (o, p, r) => { o[p] = r; return o; }, T = { lo: 5, hi: 1 };
const WARM = {
  3: [[one(0, { lo: 5, hi: 0 }), 'join5', 0, "5 boles de baix són el mateix que la bola de dalt. <b>Toca el canvi!</b>"], [one(1, { lo: 5, hi: 0 }), 'join5', 1, 'A les desenes passa igual. <b>Fes el canvi!</b>'], [two(one(0, { lo: 5, hi: 0 }), 1, { lo: 2, hi: 0 }), 'join5', 0, 'I ara? 25 continuarà sent 25. <b>Prova-ho!</b>']],
  4: [[one(0, T), 'join10', 0, "A l'àbac, una columna plena és com una caixa de 10. <b>Toca el canvi!</b>"], [two(one(0, T), 1, { lo: 2, hi: 0 }), 'join10', 0, '20 i 10 més. Canvia les 10 unitats: quantes desenes hi haurà?'], [one(1, T), 'join10', 1, '10 desenes també són massa. <b>Canvia-les per 1 centena!</b>']],
  5: [[one(1, { lo: 1, hi: 0 }), 'break10', 1, "Obrir una caixa, a l'àbac, és trencar 1 desena. <b>Fes-ho!</b>"], [one(1, { lo: 3, hi: 0 }), 'break10', 1, 'Aquí hi ha 3 desenes. <b>Trenca’n una!</b>']]
};
const SAME = { join10: p => `Me n'emporto 1! 10 ${MANY[p]} són 1 ${ONE[p + 1]}: val el mateix.`, break10: p => `Ara tens 10 ${MANY[p - 1]} per treure. L'àbac val el mateix!`, join5: () => 'El nombre és el mateix, amb menys boles!', break5: () => 'El nombre és el mateix, i ara pots treure boles una a una.' };
async function warm(S, i, start) {
  const { t } = S, R = WARM[i]; let k = -1, step, rods, busy;
  const arm = () => { k++; const [r, kind, p, txt] = R[k]; settle(); busy = false; step = { kind, p }; rods = r.map(x => ({ ...x })); const b = S.abacus(3); b.feet('full'); b.set(rods); b.lock(false); b.light(p); b.offers([step], true); b.onSwap(go); b.onMove(null); b.guard((q) => { if (q === p) go(); else bd.shake(); return false; }); S.task(`<span class="eq">${tinted(valueOf(rods))}</span>`); S.say(txt); S.ctl.innerHTML = '<button class="btn soft" id="skip">Salta</button>'; };
  async function go() {
    if (busy) return; busy = true; bd.lock(true); bd.offers(); const v = valueOf(rods); rods = exchange(rods, step); await bd.swap(step, rods); if (!t.on) return;
    bd.light(); win(); S.task(`<span class="eq">${tinted(v)} <s>=</s> ${tinted(v)}</span>`); S.say(SAME[step.kind](step.p), 'good'); settle(); S.ctl.innerHTML = `<button class="btn" id="more">${k === R.length - 1 ? 'Ara, a calcular!' : 'Un altre'}</button>`; $('#more').focus({ preventScroll: true });
  }
  S.root.onclick = e => { const b = e.target.closest('button'); if (!b) return; if (b.id === 'skip') { if (!busy) { busy = true; start(); } } else if (b.id === 'more') k === R.length - 1 ? start() : arm(); };
  arm();
}

/* ---------- one operation on the abacus, with the help that is wanted ---------- */
// help 0: the amount over each column, the arrow on the bead and the frog at every step. 1: the amounts, and the frog when an exchange is needed.
// 2: only the exchanges that the abacus allows. ask() raises it for this question. done() is called when the abacus shows the result, tidy.
function work(S, q, help, { done, feet, intro, card = false, calm = false }) {
  const pl = plan(q), L = legs(q), n = Math.max(3, String(Math.max(pl.start, ...pl.stages)).length), op = /\D/.test(q), minus = /[-:]/.test(q), b = S.abacus(n);
  let rods, leg, rest, sign, busy, over = false, asked = false, pre = '', pen = null, now = [], idle = 0;
  const C = card && /^(\d+)([+\-x])(\d+)$/.exec(q), groups = C && C[2] === 'x' && +C[1] < 10 && +C[3] < 10, big = C && C[2] === 'x' ? [Math.max(C[1], C[3]), Math.min(C[1], C[3])] : C && [+C[1], +C[3]], digit = (v, p) => Math.floor(v / 10 ** p) % 10;
  // the sum written beside the abacus, or the groups of a product of the tables; it is filled while the beads move, except when the child works alone
  function paper() {
    const e = $('#compte'); e.hidden = !C; pen = null; if (!C) return;
    if (groups) e.innerHTML = `<div class="grups"><p>${C[1]} grups de ${C[3]}</p>${Array.from({ length: +C[1] }, () => `<span>${'<i></i>'.repeat(+C[3])}</span>`).join('')}</div>`;
    else { pen = compte(e, { op: C[2], a: big[0], b: big[1], n: String(pl.goal).length }); now = [...String(big[0])].reverse().map(Number); }
  }
  function ink(st) {
    if (groups) { const many = +C[1] <= +C[3] ? leg : -1; $('#compte').querySelectorAll('.grups span').forEach((e, j) => { e.className = v() >= pl.goal ? 'on' : j < many ? 'on' : j === many ? 'ara' : ''; }); }
    if (!pen || !shown() || C[2] === 'x') return; pen.look(st ? st.i < n ? st.i : st.p : -1); let ok = true;
    for (let p = 0; p < n; p++) { ok &&= rest[p] === 0 && rodVal(rods[p]) < 10; pen.set('r' + p, ok && (p === 0 || rods.slice(p).some(rodVal)) ? rodVal(rods[p]) : ''); }
  }
  const v = () => valueOf(rods), all = () => { if (pen) [...String(pl.goal)].reverse().forEach((d, p) => pen.set('r' + p, d)); pen?.look(-1); if (groups) $('#compte').querySelectorAll('.grups span').forEach(e => { e.className = 'on'; }); };
  // a digit of a product is done: what it leaves in its column, and what is carried
  function product(j) { if (!pen || C[2] !== 'x' || (help > 1 && !asked)) return; const p = String(parseInt(L[j].text)).length - 1, x = pl.stages[j], up = Math.floor(x / 10 ** (p + 1)); pen.set('r' + p, digit(x, p)); if (up && j < L.length - 1) pen.set('s' + (p + 1), up); }
  const shown = () => asked || (L[leg].open && (help === 0 || (help === 1 && op))), led = () => asked || (help === 0 && L[leg].open), from = () => leg ? pl.stages[leg - 1] : pl.start;
  // what is still to put or to take in each column, on the way from what the abacus shows to the end of the stage
  function count() { rest = Array(n).fill(0); const d = pl.stages[leg] - valueOf(rods); sign = Math.sign(d) || 1; for (const w of way(valueOf(rods), pl.stages[leg])) rest[w.p] = w.d; }
  const steps = () => { let v = valueOf(rods); return rest.map((d, p) => ({ p, d, s: sign, v: v += sign * d * 10 ** p })); };
  function begin() {
    const l = L[leg]; if (!op) return help === 0 ? '' : "Posa el número a l'àbac.";
    if (l.of) return `<b>${l.k} de ${l.of}</b>: ${l.k > 1 ? 'un altre grup' : 'el primer grup'} de ${l.text.slice(2)}. `;
    if (!l.open) return /:/.test(l.text) ? `Reparteix: quant fa <b>${l.text}</b>? Posa-ho a l'àbac.` : `Quant fa <b>${l.text}</b>? ${leg ? 'Suma-ho' : 'Posa-ho'} a l'àbac.`;
    return `${l.sign > 0 ? 'Posa' : 'Treu'} <b>${l.text.slice(2)}</b>${help < 2 ? ', columna a columna. Comença per les unitats.' : l.sign > 0 ? ". Si una columna s'omple, fes el canvi." : '. Si no hi ha prou boles, trenca’n una.'}`;
  }
  // the beads to move back, when they are plain ones
  const undo = ({ p, left, more }) => { const { lo, hi } = rods[p]; return more ? lo >= left ? { p, deck: 'lo', to: lo - left } : left >= 5 && hi ? { p, deck: 'hi', to: 0 } : null : lo + left <= 5 ? { p, deck: 'lo', to: lo + left } : null; };
  function refresh(first) {
    const v = valueOf(rods), neat = tidy(rods); if (over) return; clearTimeout(idle);
    if (v === pl.goal && neat && (leg === pl.stages.length - 1 || !led())) { over = true; b.lock(true); b.tokens(); b.offers(); b.point(null); b.light(); all(); return done(pl.goal); }
    let st = shown() ? coach(rods, steps()) : null;
    if (shown() ? !st : neat && v !== from() && pl.stages.indexOf(v, leg) >= 0) { const was = leg; leg = shown() ? Math.min(leg + 1, L.length - 1) : Math.min(Math.max(leg, pl.stages.indexOf(v, leg) + 1), L.length - 1); for (let j = was; j < leg; j++) product(j); count(); chime([659, 880]); st = shown() ? coach(rods, steps()) : null; first = true; }
    if (calm && st && st.kind.endsWith('5')) { ink(st); return doSwap(st); }   // the exchange of five is known: it happens by itself, and only the ten is left to think about
    ink(st); if (!shown()) { b.tokens(); b.point(null); b.light(); b.offers(offers(rods, minus)); S.say(v === pl.goal ? 'El nombre ja és correcte! Només falta fer el canvi.' : first ? (intro || '') + begin() : keep(), v === pl.goal ? 'good' : ''); return; }
    const swap = st && !('to' in st) && st.kind !== 'back', col = st ? st.p : -1;
    b.tokens(rest.map((d, p) => d ? { text: `${(d > 0) === (sign > 0) ? '+' : '−'}${Math.abs(d)}`, cls: (d < 0 ? 'bad ' : '') + (st && (st.kind === 'break10' ? st.i : st.p) === p ? 'cur' : '') } : op && did[p] ? { text: '✓', cls: 'ok' } : null));
    b.offers(swap ? led() ? [st] : [st, ...offers(rods, false).filter(o => o.p !== st.p)] : [], true); b.light(led() || swap ? col : -1); const arrow = led() ? st.kind === 'back' ? undo(st) : st : null; b.point(null); if (arrow) { if (calm && !asked) idle = setTimeout(() => { if (S.t.on && !busy && !over) b.point(arrow); }, 4500); else b.point(arrow); }
    const many = !op && pl.goal > 9; S.say(pre + (led() ? (first && op && (L[leg].of || !leg) ? L[leg].of ? begin() : '' : '') + words(st, rods, op) : swap || st.kind === 'back' ? words(st, rods, op) : first || many ? begin() : `Encara ${sign > 0 ? 'has de posar' : 'has de treure'} ${rest.map((d, p) => d ? `${d} ${d === 1 ? ONE[p] : MANY[p]}` : '').filter(Boolean).reverse().join(' i ')}.`), st.kind === 'back' ? 'oops' : ''); pre = '';
  }
  let last = '', did = []; const keep = () => last || (last = begin());
  async function doSwap(s) {
    if (busy || over) return; busy = true; clearTimeout(idle); const foot = b.el.querySelector(`.foot[data-p="${s.p}"]`).getBoundingClientRect(), from = { x: foot.left + foot.width / 2, y: foot.top }; b.lock(true); b.offers(); b.point(null); b.light(-1); rods = exchange(rods, s);
    if (pen && s.kind === 'join10' && C[2] === '+') pen.fly('s' + (s.p + 1), 1, from);
    if (pen && s.kind === 'break10' && C[2] === '-') { now[s.p]--; now[s.p - 1] += 10; pen.fly('s' + s.p, now[s.p], from); pen.fly('s' + (s.p - 1), now[s.p - 1], from); } await b.swap(s, rods, true); if (!S.t.on || over) return;
    busy = false; b.lock(false); if (s.kind === 'join10') pre = "<b>Me n'emporto 1!</b> "; refresh();
  }
  b.onSwap(doSwap);
  b.guard((p, deck) => {
    if (busy || over) return false; if (!shown()) return true; const st = coach(rods, steps()); if (!st) return true;
    const swap = !('to' in st) && st.kind !== 'back'; if (swap && (p === st.p || led())) { p === st.p ? doSwap(st) : (low(), b.shake()); return false; }
    if (led() && p !== st.p) { low(); S.say(`Encara no. Ara toquen les <b>${MANY[st.p]}</b>.`, 'oops'); return false; }
    return true;
  });
  b.onMove((r, m) => { rods = r; rest[m.p] -= sign * m.by; did[m.p] = rest[m.p] === 0; if (Math.abs(rest[m.p]) > 9) count(); if (!shown()) count(); refresh(); });
  function start() { over = busy = false; clearTimeout(idle); paper(); leg = 0; did = []; last = ''; pre = ''; rods = write(pl.start, n); b.set(rods); b.lock(false); b.feet(feet); count(); refresh(true); }
  start();
  return {
    pl, op, start, busy: () => busy || over, value: () => valueOf(rods), stop() { over = true; clearTimeout(idle); b.lock(true); b.offers(); b.point(null); b.tokens(); b.light(); },
    ask() { if (busy || over) return; asked = true; b.feet('full'); if (leg < L.length - 1 && valueOf(rods) === pl.stages[leg] && tidy(rods)) leg++; count(); refresh(true); },
    // the abacus does the rest by itself, step by step, saying what it does
    async play() {
      over = busy = true; asked = true; clearTimeout(idle); b.lock(true); b.offers(); b.feet('full'); let m = 0;
      for (; leg < L.length; leg++) { count(); for (let st; (st = coach(rods, steps())) && m++ < 60;) { S.say(words(st, rods, op)); b.light(st.p); b.tokens(rest.map(d => d ? { text: `${sign > 0 ? '+' : '−'}${d}` } : null)); if ('to' in st) { b.point(st); await sleep(1000); if (!S.t.on) return; const by = rods[st.p][st.deck] - st.to; rest[st.p] -= Math.abs(by) * (st.deck === 'hi' ? 5 : 1); rods = rods.map((r, p) => p === st.p ? { ...r, [st.deck]: st.to } : r); b.point(null); b.set(rods); tone(440 + 40 * m, 0, 0.16, 0.08, 'triangle'); await sleep(450); } else { b.point(null); await sleep(700); if (!S.t.on) return; rods = exchange(rods, st); await b.swap(st, rods, true); } if (!S.t.on) return; } }
      b.tokens(); b.light(); all();
    }
  };
}
const cheer = (S, txt, big) => { S.say(txt, 'good'); bd.cheer(); win(); scene.celebrate(big ? 16 : 7); };
// a number to read from the abacus: pick() is told whether each answer is right
function read(S, q, feet, pick) {
  const b = S.abacus(Math.max(3, String(q.read).length)); b.feet(feet); b.set(write(q.read, Math.max(3, String(q.read).length))); b.lock(true); b.onMove(null); b.onSwap(null); S.task("Quin nombre marca l'àbac?"); S.say('Compta les boles que toquen la barra del mig.');
  S.ctl.innerHTML = `${q.opts.map(v => `<button class="btn opt" data-v="${v}">${v}</button>`).join('')}`; S.pick = b => pick(+b.dataset.v === q.read, b);
}

/* ---------- the Piscina: three numbers, the first thing a new player meets ---------- */
function piscina() {
  const goals = POOL.map(Number), S = table('La Piscina', goals.length, 0), { t } = S; $('#toM').hidden = true; $('#toG').hidden = !HUB; let k = -1;
  const arm = () => {
    k++; settle(); S.dot(k); S.task(`Posa el <b>${goals[k]}</b>`); S.ctl.innerHTML = '';
    work(S, String(goals[k]), 0, { feet: 'full', done: async goal => {
      S.mark(k, true); const end = k === goals.length - 1; if (end) { prog = { ...prog, piscina: true }; save(); }
      cheer(S, `Sí! L'àbac marca ${goal}.`, end); await sleep(1500); if (!t.on) return; end ? mapa() : arm();
    } });
  };
  arm();
}

/* ---------- the workshop: carrying, borrowing and multiplying with apples and boxes of ten, and the sum written beside them ---------- */
const LEARNT = ["L'1 petit que t'emportes és una <b>caixa plena</b>: 10 pomes soltes que ara van amb les desenes.", "Quan no hi ha prou soltes, <b>obres una caixa</b>: tens 1 caixa menys i 10 soltes més.", "Multiplicar és posar <b>grups iguals</b>. Primer comptes les soltes, omples caixes, i després les caixes."];
async function taller(l) {
  const T = TALLER[l], S = table(T.name, T.rounds.length, l), { t, ctl } = S, wait = ms => sleep(ms).then(() => t.on), names = ['r0', 'r1'];
  bd = shop($('#bench'), { place: scene, tone }); const sh = bd; let press = null; S.root.onclick = e => { const b = e.target.closest('.ctl button, .card button'); if (b && !b.disabled) press?.(b); };
  const key = txt => new Promise(res => { settle(); ctl.innerHTML = `<button class="btn">${txt}</button>`; ctl.firstChild.focus({ preventScroll: true }); press = () => { press = null; ctl.innerHTML = ''; res(); }; });
  const touch = (where, label) => new Promise(res => sh.tap(where, label, () => { sh.tap(null); res(); }));
  for (let r = 0; r < T.rounds.length; r++) {
    const [a, b, solo] = T.rounds[r], x = T.op === 'x', D = n => Math.floor(n / 10); S.dot(r); S.task(sumOf(`${a}${T.op}${b}`) + ' <s>=</s> <b id="res">?</b>'); ctl.innerHTML = '';
    const pen = compte($('#compte'), { op: T.op, a: x ? b : a, b: x ? a : b }), write = async (w, from) => { for (const [c, v] of w || []) { const i = names.indexOf(c); pen.look(+c[1]); await pen.fly(c, v, from || (i < 0 ? null : sh.spots()['ut'[i]])); } };
    sh.start(x ? a : T.op === '+' ? 2 : 1); if (T.op === '-') sh.basket(); S.say(solo ? "Ara fes tu el compte. Després ho comprovarem amb les pomes!" : '');
    if (!x) { sh.row(0, D(a), a % 10); if (T.op === '+') { await wait(350); if (!t.on) return; sh.row(1, D(b), b % 10); } } if (!await wait(solo ? 1700 : 600)) return;
    for (const st of round(T.op, a, b, !!solo)) {
      if (st.say) S.say(st.auto ? 'Ho comprovem amb les pomes!' : st.say);
      if (st.do === 'ask') {
        S.say(st.q); settle(); ctl.innerHTML = st.opts.map((o, i) => `<button class="btn opt${typeof o === 'string' && o.length > 3 ? ' long' : ''}" data-i="${i}">${o}</button>`).join('');
        const at = await new Promise(res => { press = b => { const o = st.opts[b.dataset.i]; if (o === st.ok) { press = null; const q = b.getBoundingClientRect(); return res({ x: q.left + q.width / 2, y: q.top }); } b.disabled = true; low(); S.say(typeof st.no === 'string' ? st.no : st.no[o] ?? st.no['*'] ?? 'Torna-ho a mirar.', 'oops'); }; });
        ctl.innerHTML = ''; chime([659, 880]); S.say(typeof st.ok === 'number' ? `Sí, ${st.ok}!` : 'Molt bé!', 'good'); await write(st.write, solo ? at : null);
      } else if (st.do === 'lay') {
        for (let g = 0; g < a; g++) { if (solo) await wait(250); else await touch(g, `Omple la safata ${g + 1}`); if (!t.on) return; await sh.row(g, D(b), b % 10); if (!t.on) return; S.say(`<b>${g + 1} ${g ? 'grups' : 'grup'} de ${b}</b>${g < a - 1 ? '. Toca la següent!' : `: ${a} × ${b}.`}`); }
      } else if (st.do === 'fill') {
        await sh.crate(); if (!t.on) return;
        if (st.one) await new Promise(res => sh.tap('u', 'Posa una poma a la caixa', async () => { if (sh.full) return; const p = sh.pack(); if ((sh.full = sh.left() === 0)) { sh.tap(null); await p; res(); } }));
        else { if (st.auto) await wait(300); else await touch('u', 'Omple la caixa'); for (let i = 0; i < 10; i++) { if (!t.on) return; await sh.pack(150); } }
        sh.full = false; if (!t.on) return; await sh.close();
      } else if (st.do === 'carry') { if (!st.auto) await touch('crate', 'Porta la caixa amb les altres'); if (!t.on) return; await write(st.write, await sh.carry()); }
      else if (st.do === 'open') { if (!st.auto) await touch('t', 'Obre una caixa'); if (!t.on) return; await write(st.write, await sh.open()); }
      else if (st.do === 'give') { for (let g = 0; g < st.n; g++) { if (!st.auto) await touch(st.what, st.what === 'u' ? 'Dona una poma' : 'Dona una caixa'); if (!t.on) return; await sh.give(st.what); } sh.hush(); }
      if (!t.on) return; if (st.then && !st.auto) { S.say(st.then, 'good'); await key('Segueix'); } else if (!await wait(st.do === 'ask' ? 500 : 250)) return;
    }
    const goal = x ? a * b : T.op === '+' ? a + b : a - b; $('#res').innerHTML = tinted(goal); pen.look(-1); S.mark(r, true); S.say(`Molt bé! ${a} ${SIGN[T.op]} ${b} = ${goal}`, 'good'); win(); scene.celebrate(7); const end = r === T.rounds.length - 1;
    if (end) { const c = [0, 0, 0].map((_, i) => prog.caixes?.[i] || 0); c[l] = 1; prog = { ...prog, caixes: c }; save(); }
    await key(end ? 'He acabat!' : 'Una altra'); if (!t.on) return;
  }
  const go = openC(PROJECTS[T.p].circle); S.end(`<h2>Ja saps com funciona!</h2><p>${LEARNT[l]}</p>`, `${go ? '<button class="btn" id="ab">Ara, amb l’àbac</button>' : ''}<button class="btn soft" id="bk">Torna al mapa</button>`); scene.celebrate(16); press = b => b.id === 'ab' ? projecte(T.p) : mapa();
}

/* ---------- a project: 15 questions; the help goes away from ex00 to ex02 ---------- */
function projecte(i) {
  const l = TALLER.findIndex(T => T.p === i); if (l >= 0 && !learnt(l)) return taller(l);   // first, what it means
  const P = PROJECTS[i], qs = P.ex.flat(), S = table(P.name, qs.length, P.circle), { t } = S, run = []; here = i;
  let k = -1, q, w, tries, helped, busy, done = null;
  function arm() {
    k++; q = qs[k]; tries = 0; helped = busy = false; w = null; settle(); S.dot(k); const e = Math.floor(k / 5), feet = ['full', 'full', 'letter'][e];
    $('#compte').hidden = true; if (q.read != null) { read(S, q, 'letter', pick); S.ctl.insertAdjacentHTML('beforeend', '<button class="btn soft" id="hint">Ajuda</button>'); return; }
    S.task(/\D/.test(q.q) ? `${sumOf(q.q)} <s>=</s> <b id="res">?</b>` : `Posa el <b>${tinted(q.q)}</b>`);
    S.ctl.innerHTML = `${e || /[x:]/.test(q.q) ? '<button class="btn soft" id="hint">Ajuda</button>' : ''}<button class="btn soft" id="rst">Torna a començar</button>${e ? '<button class="btn" id="chk">✓ Ja està</button>' : ''}`;
    w = work(S, q.q, e, { feet, done: right, card: P.circle > 0, calm: i > 3 });
  }
  // The answer is kept once; the last one hands the project in at once, before any wait: leaving in the pause keeps the mark, leaving earlier keeps nothing
  function record() { run[k] = { tries, helped }; S.mark(k, firstTry(run[k])); if (k === qs.length - 1) { done = handIn(prog, i, run); prog = done.prog; save(); } }
  const go = () => k === qs.length - 1 ? finish() : arm();
  async function right(goal = q.read) {
    busy = true; record(); if ($('#res')) $('#res').innerHTML = tinted(goal); for (const b of S.ctl.children) b.disabled = true;
    cheer(S, q.read != null ? `Sí! L'àbac marca ${goal}.` : /\D/.test(q.q) ? `Molt bé! ${q.q.replace(/\D/g, o => ` ${SIGN[o]} `)} = ${goal}` : `Molt bé! L'àbac marca ${goal}.`, k === qs.length - 1); await sleep(1500); if (t.on) go();
  }
  function pick(ok, b) { if (busy) return; if (ok) return right(); tries++; b.disabled = true; low(); bd.shake(); S.say('No és aquest. La bola de dalt val 5 i les de baix, 1.', 'oops'); }
  async function check() {
    const v = w.value(); if (v === w.pl.goal) return;   // right but not tidy: the frog already says what is left
    tries++; low(); bd.shake(); settle(); if (tries < 2) return S.say(`Encara no: ara l'àbac marca ${v}. Continua, o demana ajuda.`, 'oops');
    busy = true; w.stop(); record(); for (const b of S.ctl.children) b.disabled = true; S.say('Mira com es fa, pas a pas.'); await sleep(1100); if (!t.on) return; await w.play(); if (!t.on) return;
    if ($('#res')) $('#res').innerHTML = tinted(w.pl.goal); S.say(`I ja hi som: ${w.pl.goal}.`); await sleep(1500); if (t.on) go();
  }
  function finish() {
    const r = done, ok = r.n >= VALID; ok ? win() : tone(196, 0, 0.5, 0.12, 'triangle');
    S.end(`<h2>${ok ? 'Projecte superat!' : 'Projecte acabat'}</h2>${stars(r.n)}<p>Nota ${r.n}${r.gain ? ` · <b>+${r.gain} XP</b>` : ''}</p>${ok ? '' : `<p>${r.best >= VALID ? 'Ja el tens superat: la teva millor nota no canvia.' : `Amb un ${VALID} el tindràs superat.`}</p>`}${gained(r)}`); if (ok) scene.celebrate(16);
  }
  S.root.onclick = e => {
    const b = e.target.closest('button'); if (!b || b.disabled) return; buttons(b, () => projecte(i)); if (busy) return;
    if (b.dataset.v) S.pick(b);
    else if (b.id === 'hint') { helped = true; b.disabled = true; if (w) w.ask(); else { bd.feet('full'); S.say('Mira què val cada columna i llegeix-ho tot junt.'); } }
    else if (b.id === 'rst') { if (!w.busy()) w.start(); }
    else if (b.id === 'chk') { if (!w.busy()) check(); }
  };
  const main = S.root.onclick, begin = () => { S.root.onclick = main; arm(); };
  WARM[i] ? warm(S, i, begin) : arm();
}

/* ---------- the exam of a circle: six questions, one answer each, no help ---------- */
function examen(c) {
  const qs = exam(c, Math.random), S = table(`Examen del cercle ${c}`, qs.length, c), { t } = S, run = []; let k = -1, q, w, busy, res;
  function arm() {
    k++; q = qs[k]; busy = false; w = null; settle(); S.dot(k); if (q.read != null) return read(S, q, 'none', ok => { if (!busy) answer(ok, q.read); });
    S.task(/\D/.test(q.q) ? `${sumOf(q.q)} <s>=</s> <b id="res">?</b>` : `Posa el <b>${tinted(q.q)}</b>`); S.ctl.innerHTML = '<button class="btn soft" id="rst">Torna a començar</button><button class="btn" id="chk">✓ Ja està</button>';
    w = work(S, q.q, 2, { feet: 'none', done: goal => answer(true, goal) });
  }
  // the sixth answer is handed in here; nothing is saved before it
  async function answer(ok, goal) {
    busy = true; const v = w?.value(); w?.stop(); run[k] = ok; S.mark(k, ok); if (k === qs.length - 1) { res = examIn(prog, c, qs, run); res.first = res.good && !prog.exams[c]; prog = res.prog; save(); }
    if ($('#res')) $('#res').innerHTML = tinted(goal); for (const b of S.ctl.children) b.disabled = true;
    if (ok) { cheer(S, `Correcte: ${goal}!`, k === qs.length - 1); await sleep(1400); if (t.on) go(); return; }
    low(); S.say(w ? `L'àbac marcava ${v} i havia de marcar ${goal}.` : `No era aquest: l'àbac marca ${goal}.`, 'oops'); settle(); S.ctl.innerHTML = '<button class="btn" id="nx">Segueix</button>'; $('#nx').focus({ preventScroll: true });
  }
  const go = () => k === qs.length - 1 ? finish() : arm();
  function finish() {
    const r = res; r.good ? win() : tone(196, 0, 0.5, 0.12, 'triangle'); if (r.good) scene.celebrate(16);
    S.end(`<h2>${r.good ? 'Examen superat!' : `${r.score} de ${qs.length}`}</h2><p>${r.good ? `${r.score} de ${qs.length}${r.gain ? ` · <b>+${r.gain} XP</b>` : ''}` : `Per superar l'examen calen ${EXAM_PASS} de ${qs.length}.`}</p>${r.first && c < CIRCLES.length - 1 ? `<p class="gold">S'ha obert el cercle ${c + 1}!</p>` : ''}${r.redo.length ? `<p>Per repassar: ${list(r.redo.map(i => PROJECTS[i].name))}.</p>` : ''}${gained(r)}`);
  }
  S.root.onclick = e => { const b = e.target.closest('button'); if (!b || b.disabled) return; buttons(b, () => examen(c)); if (b.id === 'nx') go(); else if (busy) return; else if (b.dataset.v) S.pick(b); else if (b.id === 'rst') { if (!w.busy()) w.start(); } else if (b.id === 'chk' && !w.busy() && w.value() !== w.pl.goal) answer(false, w.pl.goal); };
  arm();
}

/* ---------- «Caça l'errada»: three abacuses; from none to two of them show another number ---------- */
function full() {
  const bs = sheet(Math.random), S = table("Caça l'errada", bs.length, 2), { t } = S, run = []; let k = -1, B, rods, busy, fixing, res;
  function arm() { k++; B = bs[k]; busy = fixing = false; rods = B.rods.map(r => ({ ...r })); settle(); S.dot(k); const b = S.abacus(3); b.feet('letter'); b.set(rods); b.lock(true); b.onSwap(null); b.onMove(moved); S.task(`Aquí diu <b>${tinted(B.says)}</b>`); S.say("Mira bé l'àbac: és veritat?"); S.ctl.innerHTML = '<button class="btn" id="yes">Sí, és correcte</button><button class="btn red" id="no">No, hi ha una errada</button>'; }
  function moved(r) { rods = r; if (fixing && !busy && valueOf(rods) === B.says && tidy(rods)) answer(true, `Arreglat! Ara marca ${B.says}.`); }
  async function answer(ok, said) {
    const end = k === bs.length - 1; busy = true; bd.lock(true); run[k] = ok; S.mark(k, ok); if (end) { res = sheetIn(prog, run); prog = res.prog; save(); } for (const b of S.ctl.children) b.disabled = true;
    if (ok) cheer(S, said, end); else { low(); bd.shake(); S.say(said, 'oops'); } await sleep(ok ? 1500 : 2400); if (!t.on) return; end ? finish() : arm();
  }
  function finish() {
    const r = res, bad = bs.flatMap((b, i) => b.bad ? [`el ${i + 1} marcava ${valueOf(b.rods)}, no ${b.says}`] : []); r.good ? win() : tone(196, 0, 0.5, 0.12, 'triangle');
    S.end(`<h2>${r.good ? 'Tots tres!' : `${3 - r.missed.length} de 3`}</h2><p>${bad.length ? `Hi havia errades: ${list(bad)}.` : 'Tots tres àbacs eren correctes.'}</p>${r.good ? r.gain ? `<p><b>+${r.gain} XP</b></p>` : '' : '<p>Per guanyar XP has d’encertar els tres.</p>'}${gained(r)}`);
  }
  S.root.onclick = e => {
    const b = e.target.closest('button'); if (!b || b.disabled) return; buttons(b, full); if (busy) return;
    if (b.id === 'yes') answer(!B.bad, B.bad ? `Hi havia una errada: marcava ${valueOf(B.rods)}.` : 'Sí, era correcte!');
    else if (b.id === 'no') { if (!B.bad) return answer(false, `Era correcte: marcava ${B.says}.`); fixing = true; settle(); bd.lock(false); S.say(`Ben vist! Mou les boles perquè marqui <b>${B.says}</b>.`, 'good'); S.ctl.innerHTML = '<button class="btn" id="chk">✓ Ja està</button>'; }
    else if (b.id === 'chk') answer(false, `Ara marca ${valueOf(rods)} i havia de marcar ${B.says}.`);
  };
  arm();
}

soBtn(); paintXp(); prog.piscina || OPEN ? mapa() : piscina();
