import { $, RM, sleep, pick, mid, OBERT } from '../../shared/util.js';
import { voice } from '../../shared/audio.js';
import { pond } from '../../shared/fx.js';
import { levelRow, wireLevels, panel } from '../../shared/sections.js';
import { load, save as store } from '../../shared/progress.js';
import { PROJECTS, CIRCLES, POOL, POINTS, VALID, EXAM_PASS, RAPID, ROOM, want, right, kindOf, sumOf, decOpts, cuts, tipFor, explain, starsFor,
  clean, noteOf, reached, validated, levelText, isOpen, examOpen, circleOf, exOf, BADGES, badges, levelIn, streakIn, rapidIn, exam, examIn, sprint, sheet, sheetIn,
  whichOpts, part, piecesOf, el, El } from './logic.js';
import { cursusMap, badgeList } from '../../shared/mapa.js';
import { SETTLE, ownPage, tokens, xpBar, soundButton, list, news, starRow, curtain } from '../../shared/shell.js';
import { lineBoard, roundBoard, loadJsx } from './drag.js';
import { pond3d } from './world.js';

const KEY = 'nenufars-a-trossos';
// ?obert at the end of the address (shared/util.js) opens every circle, every exam and every level, to try the game out; without it a circle opens
// with the exam of the one before, an exam with its projects validated, and a level after the one before
const OPEN = OBERT;

// Facts only: { so, lv, piscina, exams, fulls, rapid, ratxa }. clean() makes a complete progress out of anything the browser holds,
// the save from before the cursus too
let prog = clean(load(KEY));
const save = () => { store(KEY, prog); paintXp(); };
// The bar at the top of every screen: «Nivell 2,27», and the fill is the decimals, the part of the level that is done
const paintXp = () => xpBar(levelText(prog));

// every new screen cancels the running one through this token
const fresh = tokens();

const { tone, chime } = voice(() => prog.so);
// The pond in 3D behind the panel (world.js): the map is its lily pads, and the figures of a question are on its table, its water, its
// stump, its pool and its river. Without WebGL its calls do nothing, and everything is drawn in the page as before
const W = pond3d($('#world'));
document.body.classList.toggle('nogl', !W.ok);
// for the checks in the browser: the pond, to ask it where things are, and what is on screen
window.__estany = W;
const DBG = window.__nenufars = { what: '', q: null, k: 0 };
// the sparks and the confetti: the pond's with WebGL, the canvas of the page without it
const FX = W.ok ? { burst() {}, ring() {}, celebrate: n => W.celebrate(n >= 16 ? 3 : n >= 8 ? 2 : 1), mood() {} } : pond(tone);
W.hear({ tone, chime });
// The pond as the progress has it: a piece on the pad of a project for each level with stars, the flower of each project validated,
// the lantern of each exam passed, and the party lit after the Piscina
function worldState() {
  const open = PROJECTS.map((_, i) => OPEN || isOpen(prog, circleOf(i))), valid = PROJECTS.map((_, i) => noteOf(prog, i) >= VALID);
  W.state({ piscina: prog.piscina || OPEN, lv: prog.lv, valid, open, exams: prog.exams, names: PROJECTS.map(p => p.name), next: PROJECTS.findIndex((_, i) => open[i] && !valid[i]) });
}
const buzz = () => tone(150, 0, 0.45, 0.16, 'triangle');
// right answers in a row at the first try, and the longest run since the page opened
let streak = 0, top = 0;

/* ---------- figures ---------- */
// the colours every figure is painted with, kept once at the top of the page
document.body.insertAdjacentHTML('afterbegin', `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>
  <radialGradient id="gLeaf" gradientUnits="userSpaceOnUse" cx="-16" cy="-20" r="80"><stop offset="0" stop-color="#4DBB78"/><stop offset="1" stop-color="#124E36"/></radialGradient>
  <radialGradient id="gSun" gradientUnits="userSpaceOnUse" cx="-16" cy="-20" r="80"><stop offset="0" stop-color="#FFF3B8"/><stop offset="1" stop-color="#EFA91C"/></radialGradient>
  <radialGradient id="gCrust" gradientUnits="userSpaceOnUse" cx="0" cy="0" r="50"><stop offset="0.82" stop-color="#F0C277"/><stop offset="1" stop-color="#A9651F"/></radialGradient>
  <radialGradient id="gSauce" gradientUnits="userSpaceOnUse" cx="-12" cy="-14" r="64"><stop offset="0" stop-color="#EE6A4A"/><stop offset="1" stop-color="#A92F1B"/></radialGradient>
  <radialGradient id="gCheese" gradientUnits="userSpaceOnUse" cx="-12" cy="-14" r="64"><stop offset="0" stop-color="#FFEDA3"/><stop offset="1" stop-color="#F3B032"/></radialGradient>
  <radialGradient id="gFace" gradientUnits="userSpaceOnUse" cx="-14" cy="-18" r="76"><stop offset="0" stop-color="#1D586E"/><stop offset="1" stop-color="#082230"/></radialGradient>
  <linearGradient id="gWood" x2="0" y2="1"><stop offset="0" stop-color="#C08A55"/><stop offset="1" stop-color="#84552B"/></linearGradient>
  <linearGradient id="gPaint" x2="0" y2="1"><stop offset="0" stop-color="#FFE68F"/><stop offset="1" stop-color="#ECA41A"/></linearGradient>
  <linearGradient id="gChoc" x2="1" y2="1"><stop offset="0" stop-color="#93593A"/><stop offset="1" stop-color="#57301A"/></linearGradient>
  <linearGradient id="gWhite" x2="1" y2="1"><stop offset="0" stop-color="#FFF8E3"/><stop offset="1" stop-color="#E6C286"/></linearGradient>
  <linearGradient id="gJuice"><stop offset="0" stop-color="#FFC25C"/><stop offset="1" stop-color="#EE7F16"/></linearGradient>
  <clipPath id="jugClip"><path d="M30 14H114V174a12 12 0 0 1 -12 12H42a12 12 0 0 1 -12 -12Z"/></clipPath></defs></svg>`);
const FROG = `<ellipse cx="0" cy="7" rx="30" ry="10" fill="#2F7F40"/><ellipse cx="0" cy="-12" rx="22" ry="17" fill="#58C06D" stroke="#2F7F40" stroke-width="2"/><ellipse cx="0" cy="-6" rx="13" ry="8" fill="#C9F2C4" opacity="0.5"/>
  <circle cx="-10" cy="-27" r="8.500" fill="#fff" stroke="#2F7F40" stroke-width="2"/><circle cx="10" cy="-27" r="8.500" fill="#fff" stroke="#2F7F40" stroke-width="2"/><circle cx="-9" cy="-26" r="3.600" fill="#0F3A40"/><circle cx="11" cy="-26" r="3.600" fill="#0F3A40"/>
  <circle cx="-7.800" cy="-27.500" r="1.200" fill="#fff"/><circle cx="12.200" cy="-27.500" r="1.200" fill="#fff"/><circle cx="-15" cy="-11" r="3" fill="#FF8FD0" opacity="0.55"/><circle cx="15" cy="-11" r="3" fill="#FF8FD0" opacity="0.55"/>
  <path d="M-8 -9 Q0 -2 8 -9" fill="none" stroke="#1C5A3C" stroke-width="2.500" stroke-linecap="round"/>`;
const TAU = 6.2832;
// parts of different sizes, for the figures that are not cut in equal parts
const UNEVEN = [[1.7, 0.6, 1.2, 0.5, 1.5, 0.8, 1.3, 0.6], [0.5, 1.5, 0.7, 1.6, 0.9, 1.4, 0.6, 1.3]];
// Where the D parts of a figure start, as shares of the whole, and the cuts to draw over them. o.w gives parts of different sizes;
// o.was animates the last cut or join (see cuts in logic.js). The chosen area itself never moves.
function layout(D, o) {
  if (!o.w) return { edge: Array.from({ length: D }, (_, i) => i / D), lines: cuts(D, o.was || D) };
  const sum = o.w.reduce((s, x) => s + x, 0), edge = [];
  let t = 0;
  for (const x of o.w) { edge.push(t); t += x / sum; }
  return { edge, lines: edge.map(e => [e, '']) };
}
// A round figure from above, part 0 from twelve o'clock and on clockwise: a lily pad that lights up, a pizza whose chosen parts
// have cheese and pepperoni, or a clock whose chosen parts are the time gone by (o.hand is where its hand points)
function roundSvg(skin, D, on, o = {}) {
  const pizza = skin === 'pizza', clock = skin === 'clock', R = pizza ? 44 : 50, { edge, lines } = layout(D, o);
  const xy = (t, r = R) => [(r * Math.sin(t * TAU)).toFixed(2), (-r * Math.cos(t * TAU)).toFixed(2)], P = (t, r) => xy(t, r).join(' ');
  const paint = l => clock ? (l ? 'rgb(247 198 78 / 0.9)' : 'transparent') : `url(#${pizza ? (l ? 'gCheese' : 'gSauce') : l ? 'gSun' : 'gLeaf'})`;
  let parts = '', deco = '';
  edge.forEach((t, i) => {
    const span = (edge[i + 1] ?? 1) - t, l = on(i), c = `class="pt${l ? ' on' : ''}" data-i="${i}" fill="${paint(l)}"`;
    parts += D === 1 ? `<circle r="${R}" ${c}/>` : `<path ${c} d="M0 0L${P(t)}A${R} ${R} 0 ${span > 0.5 ? 1 : 0} 1 ${P(t + span)}Z"/>`;
    if (pizza && l) for (const [f, at] of span >= 0.2 ? [[0.25, 30], [0.75, 30], [0.5, 15]] : [[0.5, 28]]) deco += `<circle class="pep" r="${Math.min(6.5, 50 * span).toFixed(1)}" transform="translate(${P(t + span * f, at)})"/>`;
    if (skin === 'pad') deco += `<path class="vein" d="M${P(t + span / 2, 11)}L${P(t + span / 2, 43)}"/>`;
  });
  const top = pizza ? '<circle r="44" fill="none" stroke="rgb(90 36 8 / 0.45)" stroke-width="1.500"/>'
    : clock ? `${Array.from({ length: 12 }, (_, i) => `<path class="tick" d="M${P(i / 12, 43)}L${P(i / 12, 48)}"/>`).join('')}${[12, 3, 6, 9].map(h => { const [x, y] = xy(h / 12, 36); return `<text x="${x}" y="${+y + 3.5}">${h}</text>`; }).join('')}
      <circle r="50" fill="none" stroke="#EAF8F4" stroke-width="3"/>${o.hand == null ? '' : `<path class="hand" d="M0 0L${P(o.hand, 27)}"/>`}<circle r="3.500" fill="#EAF8F4"/>`
    : '<circle r="49" fill="none" stroke="#2F7F40" stroke-width="2.500"/><circle r="4.500" fill="#FF8FD0"/><circle r="2" fill="#FFE9A0"/>';
  return `<svg class="fig round ${skin}${o.tap ? ' tap' : ''}" viewBox="-54 -54 108 108" aria-hidden="true">${pizza ? '<circle r="50" fill="url(#gCrust)"/>' : clock ? '<circle r="50" fill="url(#gFace)"/>' : ''}
    ${parts}<g class="deco">${deco}</g>${lines.map(([t, c]) => `<path class="ct ${c}" d="M0 0L${P(t, pizza ? 49 : R)}"/>`).join('')}<g class="deco">${top}</g></svg>`;
}
// A long figure, part 0 on the left: a walkway of planks that get painted, or a tablet of chocolate whose chosen parts are white.
// The tablet can also be cut across, in o.rows rows (o.wasRows before the last cut): the same columns, more squares
function barSvg(skin, D, on, o = {}) {
  const choc = skin === 'choc', rows = o.rows || 1, H = choc ? (o.tall ? 108 : 64) : 46, { edge, lines } = layout(D, o), f = x => x.toFixed(2);
  const cells = edge.map((t, i) => {
    const x = t * 240, w = ((edge[i + 1] ?? 1) - t) * 240, l = on(i), h = H / rows, m = Math.min(w, h) * 0.16;
    return `<g class="pt${l ? ' on' : ''}" data-i="${i}">${choc
      ? Array.from({ length: rows }, (_, r) => `<rect x="${f(x)}" y="${f(r * h)}" width="${f(w + 0.3)}" height="${f(h + 0.3)}" fill="url(#${l ? 'gWhite' : 'gChoc'})"/><rect class="emb" x="${f(x + m)}" y="${f(r * h + m)}" width="${f(w - 2 * m)}" height="${f(h - 2 * m)}" rx="2"/>`).join('')
      : `<rect x="${f(x)}" width="${f(w + 0.3)}" height="${H}" fill="url(#${l ? 'gPaint' : 'gWood'})"/><circle class="nail" cx="${f(x + w / 2)}" cy="6" r="1.400"/><circle class="nail" cx="${f(x + w / 2)}" cy="${H - 6}" r="1.400"/>`}</g>`;
  }).join('');
  return `<svg class="fig plank ${skin}${o.tap ? ' tap' : ''}" viewBox="0 0 240 ${H}" aria-hidden="true">${cells}${lines.filter(c => c[0] > 0).map(([t, c]) => `<path class="ct ${c}" d="M${f(t * 240)} 0V${H}"/>`).join('')}
    ${cuts(rows, o.wasRows || rows).filter(c => c[0] > 0).map(([t, c]) => `<path class="ct ${c}" d="M0 ${f(t * H)}H240"/>`).join('')}</svg>`;
}
// a glass jug with a mark for each part: the chosen parts are the juice, from the bottom up. o.lab writes the fraction at every mark
function jugSvg(D, on, o = {}) {
  const Y = i => 186 - i * 160 / D, n = Array.from({ length: D }, (_, i) => i).filter(on).length, glass = 'M30 14H114V174a12 12 0 0 1 -12 12H42a12 12 0 0 1 -12 -12Z';
  return `<svg class="fig jug${o.tap ? ' tap' : ''}" viewBox="-16 0 170 200" aria-hidden="true"><path class="deco" d="M114 52q34 0 34 38t-34 38" fill="none" stroke="rgb(234 248 244 / 0.7)" stroke-width="7" stroke-linecap="round"/>
    <path d="${glass}" fill="rgb(220 246 255 / 0.1)"/><g clip-path="url(#jugClip)">${Array.from({ length: D }, (_, i) => `<rect class="pt${on(i) ? ' on' : ''}" data-i="${i}" x="30" y="${Y(i + 1).toFixed(2)}" width="84" height="${(160 / D + 0.4).toFixed(2)}" fill="${on(i) ? 'url(#gJuice)' : 'transparent'}"/>`).join('')}
      ${n ? `<ellipse class="deco" cx="72" cy="${Y(n).toFixed(2)}" rx="42" ry="4" fill="#FFE2B0"/>` : ''}</g>
    <g class="deco">${Array.from({ length: D }, (_, i) => `<path class="tick" d="M30 ${Y(i + 1).toFixed(2)}h${i + 1 === D ? 18 : 11}"/>${o.lab ? `<text x="24" y="${(Y(i + 1) + 4).toFixed(2)}">${i + 1}/${D}</text>` : ''}`).join('')}
      <path d="${glass}" fill="none" stroke="rgb(234 248 244 / 0.85)" stroke-width="3.500" stroke-linejoin="round"/><path d="M41 26V158" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity="0.22"/></g></svg>`;
}
// a group of things, some of them chosen: eggs in a carton, or fireflies that light up
function setHtml(skin, D, on, o = {}) {
  const tag = o.tap ? 'button' : 'i';
  return `<div class="bugs ${skin}${o.tap ? ' tap' : ''}" style="--bc:${D > 6 ? Math.ceil(D / 2) : D}">${Array.from({ length: D }, (_, i) => `<${tag} class="bug${on(i) ? ' on' : ''}" data-i="${i}"${o.tap ? ` aria-label="${skin === 'eggs' ? 'Forat' : 'Cuca'} ${i + 1}"` : ''}></${tag}>`).join('')}</div>`;
}
const fig = (shape, D, on, o) => shape === 'jug' ? jugSvg(D, on, o) : shape === 'eggs' || shape === 'bugs' ? setHtml(shape, D, on, o) : shape === 'bar' || shape === 'choc' ? barSvg(shape, D, on, o) : roundSvg(shape, D, on, o);
// The river from 0 to o.max, a lily pad every 1/d and the frog on pad `pos`, with an arc for every jump it has made. o.lab writes
// the fraction under every pad; o.from is the pad the frog comes from
function lineSvg(d, pos, o = {}) {
  const N = d * (o.max || 1), X = i => 26 + i / N * 268, w = 268 / N, r = Math.min(9, w * 0.4);
  let s = `<svg class="fig nl${o.tap ? ' tap' : ''}" viewBox="0 0 320 112" aria-hidden="true"><rect class="river" x="6" y="47" width="308" height="34" rx="17"/>`;
  for (let i = 0; i < pos; i++) s += `<path class="arc" d="M${X(i).toFixed(1)} 58Q${(X(i) + w / 2).toFixed(1)} ${(58 - Math.min(24, w)).toFixed(1)} ${X(i + 1).toFixed(1)} 58"/>`;
  for (let i = 0; i <= N; i++) {
    const big = i % d === 0;
    s += `<ellipse class="lpad${big ? ' big' : ''}${i <= pos ? ' done' : ''}" cx="${X(i).toFixed(1)}" cy="64" rx="${(big ? r + 2.5 : r).toFixed(1)}" ry="${((big ? r + 2.5 : r) * 0.55).toFixed(1)}"/>`;
    if (big) s += `<text x="${X(i).toFixed(1)}" y="101">${i / d}</text>`;
    else if (o.lab) s += `<text class="sm" x="${X(i).toFixed(1)}" y="${N > 6 && i % 2 ? 105 : 94}">${i}/${d}</text>`;
  }
  s += `<g class="nf${o.from != null && o.from !== pos ? ' mv' : ''}" style="--x:${X(pos).toFixed(1)}px;--x0:${X(o.from ?? pos).toFixed(1)}px"><g transform="scale(0.44)">${FROG}</g></g>`;
  if (o.tap) for (let i = 0; i <= N; i++) s += `<rect class="hit" data-i="${i}" x="${(X(i) - w / 2).toFixed(1)}" y="0" width="${w.toFixed(1)}" height="112"/>`;
  return s + '</svg>';
}
// the round figures whose slices are chosen by dragging a handle round (drag.js), and the first n parts as a set
const ROUND = new Set(['pizza', 'pad', 'clock']), upTo = n => new Set(Array.from({ length: n }, (_, j) => j));
const TOOMANY = '<p class="think">Massa parts per dibuixar-les: pensa-hi amb la regla!</p>', HIDDEN = '<p class="think">Sense dibuix! Pensa-hi de cap.</p>';
// two walkways one under the other, each with its fraction; too many planks cannot be drawn
const pair = (a, b, c, d, la, lc) => b > 24 || d > 24 ? TOOMANY
  : `<div class="row"><span class="lbl">${la}</span>${barSvg('bar', b, i => i < a)}</div><div class="row"><span class="lbl">${lc}</span>${barSvg('bar', d, i => i < c)}</div>`;
// w whole figures and one more with n of its d parts
const many = (shape, w, n, d) => `<div class="many${shape === 'choc' || shape === 'bar' ? ' bars' : ''}">${fig(shape, d, () => true, {}).repeat(w)}${n ? fig(shape, d, i => i < n, {}) : ''}</div>`;
// Two fractions to add or to take away, as walkways. At help 2 both are cut to the same parts and the result is drawn under them
function sumHtml(q, lv) {
  const [s, L, A, C] = sumOf(q), deep = lv > 1;
  if (L > 24) return TOOMANY;
  return `<div class="row"><span class="lbl">${q.a}/${q.b}</span>${barSvg('bar', deep ? L : q.b, i => i < (deep ? A : q.a), { was: deep ? q.b : 0 })}</div>
    <div class="row"><span class="lbl">${q.op} ${q.c}/${q.d}</span>${barSvg('bar', deep ? L : q.d, i => i < (deep ? C : q.c), { was: deep ? q.d : 0 })}</div>
    ${deep ? `<div class="row res"><span class="lbl">= ${s}/${L}</span>${barSvg('bar', L * Math.max(1, Math.ceil(s / L)), i => i < s)}</div>` : ''}`;
}
// A fraction of a quantity. An hour is a clock; anything else is a strip split in d equal parts with the quantity over it:
// at help 1 every part says what it holds (as dots while they fit), at help 2 the chosen parts are counted
// an hour is a clock, and what it says under it
const isClock = q => q.unit === 'min' && q.T === 60 && [2, 3, 4, 6, 12].includes(q.d);
const clockCap = (q, lv) => { const each = q.T / q.d; return `<p class="cap${lv > 1 ? ' ok' : ''}">${lv > 1 ? `${q.n} × ${each} = ${each * q.n} minuts` : lv ? `Cada part del rellotge són ${each} minuts` : '1 hora = 60 minuts'}</p>`; };
function ofHtml(q, lv) {
  const each = q.T / q.d;
  if (isClock(q)) return `${roundSvg('clock', q.d, i => i < q.n, { hand: q.n / q.d })}${clockCap(q, lv)}`;
  return `<div class="model"><p class="brace"><b>${q.T} ${q.unit}</b></p><div class="cells">${Array.from({ length: q.d }, (_, i) => `<span class="cell${i < q.n ? ' on' : ''}">${lv ? (q.T <= 24 ? '<i></i>'.repeat(each) : `<b>${each}</b>`) : '<b>?</b>'}</span>`).join('')}</div>
    <p class="cap${lv > 1 ? ' ok' : ''}">${lv > 1 ? `${q.n} ${q.n > 1 ? 'parts' : 'part'}: ${each * q.n} ${q.unit}` : lv ? `Cada part: ${each} ${q.unit}` : `${q.d} parts iguals`}</p></div>`;
}
// a fraction over a hundred squares, which fill as the fraction does once there has been a hint
function hundred(q, lv) {
  const p = q.n * 100 / q.d, show = lv || q.d === 100;
  return `${q.d <= 25 ? barSvg('bar', q.d, i => i < q.n) : ''}<div class="grid100" role="img" aria-label="Cent quadrets">${Array.from({ length: 100 }, (_, i) => `<i${show && i < p ? ' class="on"' : ''}></i>`).join('')}</div>
    <p class="cap${lv > 1 ? ' ok' : ''}">${lv > 1 ? `${p} de cada 100` : 'Cent quadrets: quants se n\'omplen?'}</p>`;
}

// The papers of the percentages. A hundred squares in columns of ten, the first n painted: with o.tap each square is a place to touch
// (the squares fill up to it); o.left marks the ones that are not painted; o.small leaves room for a walkway over them
const grid100 = (n, o = {}) => `<div class="grid100${o.small ? '' : ' big'}${o.tap ? ' tap' : ''}" role="img" aria-label="Cent quadrets, ${n} de pintats">${Array.from({ length: 100 }, (_, i) =>
  `<i${o.tap ? ` data-i="${i}"` : ''}${i < n ? ' class="on"' : o.left ? ' class="left"' : ''}></i>`).join('')}</div>`;
// one more and one less, for a finger that does not land on the square it wants
const stepper = list => `<div class="tools">${list.map(([n, txt]) => `<button class="tool" data-n="${n}">${txt}</button>`).join('')}</div>`;
// the hundred squares the child paints: n are painted now. The counter says how many, unless it is hidden (count: false)
function paintGrid(q, n, o) {
  return `${q.d ? barSvg('bar', q.d, i => i < q.n) : ''}${grid100(n, { tap: o.tap })}
    <p class="cap${o.count && n === q.pc ? ' ok' : ''}">${o.count ? `${n} de 100 · <b>${n} %</b>` : 'Sense comptador: compta les columnes!'}</p>${o.tap ? stepper([[-10, '− 10'], [-1, '− 1'], [1, '+ 1'], [10, '+ 10']]) : ''}`;
}
// the hundred squares with p % painted, to read: what is painted, what is left, the fraction or the decimal it is
function readGrid(q, lv) {
  const p = q.pc, m = q.mode;
  const cap = m === 'rest' ? (lv > 1 ? `100 − ${p} = ${100 - p}` : lv ? `Hi ha pintat ${el(p)}` : 'Tot el quadre és el 100 %')
    : lv > 1 || m !== 'seen' ? `${p} de cada 100` : 'Cent quadrets: cada columna en té 10';
  return `${m === 'asfr' && q.d <= 20 ? barSvg('bar', q.d, i => lv > 0 && i < p * q.d / 100) : ''}${grid100(p, { left: m === 'rest' && lv > 1, small: m === 'asfr' })}<p class="cap${lv > 1 ? ' ok' : ''}">${cap}</p>`;
}
// The bar that is the 100 % of a quantity, in d pieces: pos of them are filled. It says how much that is; a bar of sales says what is
// taken off and what is paid, and a bar read the other way round has the amounts on its pieces and says the per cent
function slideHtml(q, pos, tap) {
  const { d, T, unit } = q, each = T / d, step = 100 / d, pc = pos * step, v = pos * each;
  const mark = i => d > 10 && i % 2 === 0 ? '' : q.val ? (i + 1) * each : `${(i + 1) * step}${d > 10 ? '' : ' %'}`;
  const cap = !pos ? "Toca la barra: fins on ha d'arribar?" : q.val ? `${v} ${unit} de ${T} ${unit}: <b>${el(pc)}</b>`
    : q.sale ? `Es descompten <b>${v} ${unit}</b> · es paguen <b>${T - v} ${unit}</b>` : `${El(pc)} de ${T} ${unit}: <b>${v} ${unit}</b>`;
  return `<div class="model"><p class="brace"><b>100 % = ${T} ${unit}</b></p>
    <div class="cells${tap ? ' tap' : ''}${d > 10 ? ' fine' : ''}">${Array.from({ length: d }, (_, i) => `<button class="cell${i < pos ? (q.sale ? ' off' : ' on') : ''}" data-i="${i}"${tap ? '' : ' disabled'} aria-label="${q.val ? `${(i + 1) * each} ${unit}` : `${(i + 1) * step} %`}"><b>${mark(i)}</b></button>`).join('')}</div>
    <p class="cap${pc === q.pc ? ' ok' : ''}">${cap}</p>${tap ? stepper([[-1, q.val ? `− ${each} ${unit}` : `− ${step} %`], [1, q.val ? `+ ${each} ${unit}` : `+ ${step} %`]]) : ''}</div>`;
}
// p % of a quantity as a strip in halves, quarters, tenths or twentieths: at help 1 every part says what it holds, at help 2 the sum is
// written. A discount crosses out its parts and what is paid stays lit; a rise adds its parts after the strip. The 1 % is a hundred squares
function amountHtml(q, lv) {
  const d = piecesOf(q), x = part(q), { T, unit, pc } = q, plus = q.mode === 'chg' && q.op === '+', minus = q.mode === 'chg' && !plus;
  if (!d) return `${grid100(lv ? pc : 0)}<p class="cap${lv > 1 ? ' ok' : ''}">${lv > 1 ? `${pc} × ${T / 100} = ${x} ${unit}` : lv ? `Cada quadret és l'1 %: ${T / 100} ${unit}` : `${T} ${unit} repartits en cent quadrets`}</p>`;
  const n = pc * d / 100, each = T / d, step = 100 / d, parts = k => k === 1 ? '1 part' : `${k} parts`;
  const cell = cls => `<span class="cell${cls}">${lv ? (T <= 24 ? '<i></i>'.repeat(each) : `<b>${each}</b>`) : '<b>?</b>'}</span>`;
  const cells = Array.from({ length: d }, (_, i) => cell(minus ? (i >= d - n ? ' off' : ' on') : plus ? '' : i < n ? ' on' : '')).join('') + (plus ? cell(' more').repeat(n) : '');
  const cap = lv === 1 ? `Cada part és ${el(step)}: ${each} ${unit}`
    : minus ? (lv ? `${T} − ${x} = ${T - x} ${unit}` : `Es descompta ${el(pc)}: ${parts(n)} de ${d}`)
    : plus ? (lv ? `${T} + ${x} = ${T + x} ${unit}` : `Puja ${el(pc)}: ${parts(n)} més`)
    : lv ? `${parts(n)}: ${x} ${unit}` : d === 1 ? 'El 100 % és tot sencer' : `${d} parts iguals: cada una és ${el(step)}`;
  // the brace of a rise is over the quantity only, not over the parts added after it
  return `<div class="model"><p class="brace"${plus ? ` style="width:${(d / (d + n) * 100).toFixed(2)}%;align-self:flex-start"` : ''}><b>100 % = ${T} ${unit}</b></p><div class="cells${d + (plus ? n : 0) > 10 ? ' fine' : ''}">${cells}</div><p class="cap${lv > 1 ? ' ok' : ''}">${cap}</p></div>`;
}
// the modes of the percentages: all of them are drawn on paper, in the panel
const PAPER = new Set(['grid', 'seen', 'rest', 'which', 'asfr', 'slide', 'pof', 'chg']);

/* ---------- words ---------- */
const KEYS = `<div class="keys">${[1, 2, 3, 4, 5, 'del', 6, 7, 8, 9, 0, 'ok'].map(k =>
  `<button class="key${k > -1 ? '' : ' ' + k}" data-k="${k}"${k === 'del' ? ' aria-label="Esborra"' : k === 'ok' ? ' aria-label="Comprova"' : ''}>${k === 'del' ? '⌫' : k === 'ok' ? '✓' : k}</button>`).join('')}</div>`;
const HURRAY = ['Molt bé!', 'Perfecte!', 'Genial!', 'Quin salt!', 'Així es fa!'];
const HUES = [140, 28, 195, 262, 318, 165, 210, 48, 285, 350, 120, 20, 230, 300, 48, 12, 175, 250, 335, 95];
const RING = [140, 195, 262, 28, 318, 48];   // the colour of each circle
const F = (n, d) => `<span class="fr"><span>${n}</span><span>${d}</span></span>`;
const fr = s => F(...String(s).split('/'));
// after a new question comes up, touches are ignored for this long: a second tap on the button that was there must not answer it
// what to say after a right answer
function said(q) {
  const { n, d } = q, w = want(q);
  switch (q.mode) {
    case 'equal': return `Sí! ${d} parts igual de grans.`;
    case 'paint': return `${n}/${d}: ${n} de ${d}. ${pick(HURRAY)}`;
    case 'name': return `${n}/${d}. ${pick(HURRAY)}`;
    case 'line': return n === d ? `${n}/${d} és 1: tot el camí!` : n === 0 ? `0/${d} és 0: encara no ha saltat.` : `${n}/${d}. ${pick(HURRAY)}`;
    case 'cmp': return `${q.a}/${q.b} ${w} ${q.c}/${d}. ${pick(HURRAY)}`;
    case 'same': return w ? `Sí: ${q.a}/${q.b} = ${q.c}/${d}.` : `Exacte: ${q.a}/${q.b} i ${q.c}/${d} no valen el mateix.`;
    case 'cut': return `${n}/${d} = ${n * q.k}/${d * q.k}: la mateixa part, amb parts més petites.`;
    case 'fill': return `${n}/${d} = ${q.N}/${q.D}. ${pick(HURRAY)}`;
    case 'join': return `${n}/${d} = ${w[0]}/${w[1]}: la mateixa part, amb menys parts.`;
    case 'imp': return `${q.w}${n ? ` i ${n}/${d}` : ''} = ${w}/${d}. ${pick(HURRAY)}`;
    case 'mix': return `${q.a}/${d} = ${w[0]} i ${w[1]}/${d}. ${pick(HURRAY)}`;
    case 'add': { const [s, L] = sumOf(q); return `${q.a}/${q.b} ${q.op} ${q.c}/${d} = ${q.D ? `${w}/${q.D}` : `${s}/${L}`}. ${pick(HURRAY)}`; }
    case 'times': return `${q.k} × ${n}/${d} = ${w}/${d}. ${pick(HURRAY)}`;
    case 'of': return `${n}/${d} de ${q.T} ${q.unit} són ${w} ${q.unit}. ${pick(HURRAY)}`;
    case 'pct': return `${n}/${d} = ${w} %. ${pick(HURRAY)}`;
    case 'grid': return d ? `${n}/${d} del quadre són ${q.pc} quadrets: ${el(q.pc)}!` : `${q.pc} de cada 100: ${el(q.pc)}. ${pick(HURRAY)}`;
    case 'seen': return `${q.pc} de cada 100: ${el(q.pc)}. ${pick(HURRAY)}`;
    case 'rest': return `100 − ${q.pc} = ${w}: ${el(w)}. ${pick(HURRAY)}`;
    case 'which': return `${q.pc} % = ${w}. ${pick(HURRAY)}`;
    case 'asfr': return `${q.pc} % = ${q.pc * d / 100}/${d}. ${pick(HURRAY)}`;
    case 'slide': return q.val ? `${part(q)} ${q.unit} de ${q.T} ${q.unit} són ${el(q.pc)}!` : q.sale ? `Es descompten ${part(q)} ${q.unit} i es paguen ${q.T - part(q)} ${q.unit}.` : `${El(q.pc)} de ${q.T} ${q.unit} són ${part(q)} ${q.unit}!`;
    case 'pof': return `${El(q.pc)} de ${q.T} ${q.unit} ${w === 1 ? 'és' : 'són'} ${w} ${q.unit}. ${pick(HURRAY)}`;
    case 'chg': return `${q.T} ${q.op} ${part(q)} = ${w} ${q.unit}. ${pick(HURRAY)}`;
    default: return `${n}/${d} = ${w}. ${pick(HURRAY)}`;
  }
}

// the link to the page of all games only exists where this page is served under its own file name, next to the others
const HUB = ownPage('nenufars-a-trossos');
const root = $('#game');
const WIDE = matchMedia('(min-width: 900px) and (min-aspect-ratio: 5/4)');
// the pond is framed in the part of the screen the panel leaves free: on the left of it when the screen is wide, above it otherwise
function frame3d() {
  if (WIDE.matches) W.layout('right', $('#app').getBoundingClientRect().width + 24);
  else { const v = $('.view'); W.layout('bottom', v ? Math.max(0.3, 1 - v.getBoundingClientRect().bottom / innerHeight) : 0.55); }
}
WIDE.addEventListener?.('change', () => frame3d());
{ let t = 0; addEventListener('resize', () => { clearTimeout(t); t = setTimeout(frame3d, 150); }); }
// a screen: the room the pond is seen through (h tall on a narrow screen) and the panel of glass under it
function panel3d(h, html) { root.innerHTML = `<div class="view" style="height:${h}" aria-hidden="true"></div><div class="pane" id="pane">${html}</div>`; frame3d(); }
// On a narrow screen the pond takes all the room the panel leaves: the view grows down to the panel when the panel is short, and is
// never less than 30 % of the screen
function fitView() {
  const v = $('.view'), sh = $('#pane'); if (!v || !sh || !W.ok || WIDE.matches) return;
  const top = v.getBoundingClientRect().top + scrollY, free = innerHeight - sh.getBoundingClientRect().height - top - 30;
  // a figure drawn on paper in the panel leaves the pond only the frog to show: then the panel may take more room
  const least = $('#field:not(.in3d):not(:empty)') ? 0.14 : 0.3;
  v.style.height = Math.round(Math.max(innerHeight * least, Math.min(innerHeight * 0.6, free))) + 'px'; frame3d();
}
const MAP_VIEW = '42vh', LEVEL_VIEW = '36vh';
// the end of a board: with the pond, the panel takes the place of the field and the keys, and the pond gets the room that is left
const endPanel = html => { curtain(html); fitView(); };
function show(kicker, playing, hue) {
  document.body.classList.toggle('playing', playing); $('#app').classList.toggle('wide', playing);
  $('#toG').hidden = playing || !HUB; $('#toM').hidden = !playing; $('#kick').textContent = kicker;
  root.onclick = null; keyFn = null; FX.mood(hue); W.onPick = null; W.highlight(null); W.rest();
}
$('#toM').onclick = () => mapa();
const soBtn = soundButton(() => prog, () => save(), () => tone(660, 0, 0.2));

// The keys on the screen and a real keyboard both end up here. Enter on a button that is not a key of the pad is left alone:
// it presses that button, as Space does.
let keyFn = null;
addEventListener('keydown', e => {
  if (!keyFn || e.ctrlKey || e.metaKey || e.altKey) return;
  if (e.key === 'Enter' && e.target.closest?.('button:not([data-k]), a')) return;
  // the arrows move the frog or the handle of a figure that is dragged; elsewhere they scroll the page as ever (keyFn gives false)
  const k = e.key === 'Enter' ? 'ok' : e.key === 'Backspace' ? 'del' : /^\d$/.test(e.key) ? e.key
    : e.key === 'ArrowRight' || e.key === 'ArrowUp' ? 'up' : e.key === 'ArrowLeft' || e.key === 'ArrowDown' ? 'down' : null;
  if (k && keyFn(k) !== false) e.preventDefault();
});

/* ---------- the map: a band for each circle, a button for each project and the exam of the circle at the end ---------- */
const rings = c => `<svg viewBox="-15 -15 30 30" aria-hidden="true">${[14, 9, 4].map((r, i) => `<circle r="${r}" fill="none" stroke="hsl(${RING[c]} 60% 60%)" stroke-width="2.400" opacity="${2 - i <= c ? 1 : 0.25}"/>`).join('')}</svg>`;
// the map of the cursus (shared/mapa.js): what it says of each project and exam, and the next thing to do
const M = cursusMap({ prog: () => prog, L: { PROJECTS, CIRCLES, VALID, noteOf, isOpen, examOpen, reached, badges }, OPEN, skipShut: true });
// the circle of the percentages, the free one: it is open from the Piscina on, and the map says so
const FREE = CIRCLES.findIndex(C => C.free), fresh100 = () => CIRCLES[FREE].projects.every(i => prog.lv.slice(i * 10, i * 10 + 10).every(n => !n));
const toFree = smooth => $(`#rh${FREE}`)?.scrollIntoView({ behavior: smooth && !RM ? 'smooth' : 'auto', block: 'start' });
let here = -1;   // the project just left: the map puts the focus back on its button
function mapa() {
  fresh(); show('El mapa', false, 165); DBG.what = 'mapa';
  worldState(); W.go('map');
  panel3d(MAP_VIEW, '');
  const any = OPEN || validated(prog).length > 0, pane = $('#pane');
  M.screen({ root: pane, here, rings, ringAttr: c => ` style="--rh:${RING[c]}"`, pp: true,
    before: W.ok ? `<p class="grow">${growLine()}</p>` : '',
    // the circle of the percentages is the last on the map and open from the start: a way straight down to it, until its exam is passed
    top: prog.exams[FREE] ? '' : `<button class="link" id="to100">${fresh100() ? 'Nou: c' : 'C'}ercle ${FREE} · ${CIRCLES[FREE].name} ↓</button>`,
    why: c => c === FREE ? '<p class="why free">Obert des del principi: no cal cap examen abans.</p>' : '',
    foot: got => `\n    <div class="extra"><button class="btn soft" id="full"${any ? '' : ' disabled title="Valida un projecte per obrir-lo"'}>Caça l'errada</button>
      <button class="btn soft" id="rapid"${any ? '' : ' disabled title="Valida un projecte per obrir-lo"'}>Repte llampec${prog.rapid ? ` · rècord ${prog.rapid}` : ''}</button>
      ${badgeList(BADGES, got)}</div>`,
    open: i => level(i, M.nextLevel(i)), exam: examen, on: [['#full:not(:disabled)', full], ['#rapid:not(:disabled)', llampec],
      ['#to100', () => toFree(true)]] });
  // a project under the finger, or with the focus, lights its lily pad and says its name there; a pad of the pond opens its project
  const lit = e => { const b = e.target.closest?.('.proj[data-p]'); W.highlight(b ? +b.dataset.p : null); };
  pane.onpointerover = lit; pane.onfocusin = lit; pane.onpointerleave = () => W.highlight(null);
  W.onPick = (kind, key) => { if (kind === 'proj' && (OPEN || isOpen(prog, circleOf(+key)))) level(+key, M.nextLevel(+key)); };
  fitView();
  // back from a project of the percentages, the map opens at their circle, which is at its very end
  if (here >= 0 && circleOf(here) === FREE) toFree(false);
  here = -1;
}
// what the pond says over the map: how many pieces of the pads are in their place, as a fraction of all of them
function growLine() {
  const got = prog.lv.filter(s => s > 0).length, all = prog.lv.length;
  return got === all ? 'Tots els nenúfars són sencers i florits!' : got ? `Peces dels nenúfars: <b>${got} de ${all}</b>. Cada nivell que acabes hi posa la seva peça.`
    : 'Cada nenúfar està a trossos: cada nivell que acabes hi posa una peça.';
}

/* ---------- the board: a run of questions, one at a time. A level, the Piscina, an exam and a lightning round all play on it ---------- */
// o is { t, qs, how, secs, chip(st), onLast(st), onEnd(st) }. how 'level' and 'pool' let the child try again, with what went wrong said
// and drawn; 'exam' and 'rapid' give one try. st is { slips, hits, marks, missed }: slips are wrong answers and hints, marks 'ok' or 'bad'
// per question. onLast is called the moment the last question is decided, so what was won is saved before any wait; onEnd when the
// board is over (with secs, when the time is). It is drawn inside #board and gives back hint(), for the button that asks for one.
function board(o) {
  const { t, qs, how } = o, once = how === 'exam' || how === 'rapid', host = $('#board'), st = { slips: 0, hits: 0, marks: [], missed: [] };
  // the state of the question being asked: what is typed (buf, and the slot being typed in), what is chosen, where the frog is and where it
  // comes from, the fraction a cut or joined figure shows now (and how many parts it had just before), and what the hints have uncovered
  let live = null, k = 0, q, help = 0, busy = false, over = false, openAt = 0, buf, slot, lit, pos, from, cur, was, shown, lab;
  // the figure being dragged (drag.js) while a question waits for its answer: live.set(v) moves it; null with the drawing of before
  host.style.setProperty('--n', qs.length); host.style.setProperty('--k', 0);
  // JSXGraph starts loading as soon as a board has a figure to drag, so it is there when that question comes up
  if (!W.ok && qs.some(q => q.mode === 'line' && q.ask === 'put' || q.mode === 'paint' && ROUND.has(q.shape))) loadJsx();
  host.innerHTML = `${o.secs ? '<div class="fuse" role="img" aria-label="El temps que queda"><i id="fuse"></i></div>'
    : `<div class="lane" id="lane" aria-hidden="true">${qs.map(() => '<i class="lp"></i>').join('')}<span class="fg" id="fg"><svg viewBox="-34 -40 68 58">${FROG}</svg></span></div>`}
    <p class="status tip${o.secs ? ' flat' : ''}" id="tip" role="status" aria-live="polite"></p>
    <div class="split" id="split"><div class="field" id="field"></div><div class="desk"><p class="ask" id="ask"></p><div id="ctl"></div></div><span class="combo" id="cb" hidden></span></div>`;
  const field = $('#field'), ctl = $('#ctl');
  const tip = (txt, cls) => { const e = $('#tip'); e.className = `status tip${o.secs ? ' flat' : ''}${cls ? ' ' + cls : ''}`; e.textContent = txt; };
  const shake = e => { e.classList.remove('shake'); void e.offsetWidth; e.classList.add('shake'); };
  const typed = () => kindOf(q) === 'frac' || kindOf(q) === 'num';

  // What the pond shows for the question on screen, and what stays in the field of the panel under it (the caption, the scissors):
  // [scene, html], or null when the page draws it (the papers: a quantity in parts, a hundred squares; no figure; too many parts)
  const set = (D, f) => Array.from({ length: D }, (_, i) => !!f(i));
  const row = (n, D, lab, o) => ({ D, on: set(D, i => i < n), lab, ...o });
  const manyFigs = (w, n, d) => [...Array.from({ length: w }, () => ({ D: d, on: set(d, () => true) })), ...(n ? [{ D: d, on: set(d, i => i < n) }] : [])];
  function field3d(lv) {
    if (PAPER.has(q.mode)) return null;
    switch (q.mode) {
      case 'equal': return [{ s: 'fig', shape: q.shape, figs: [0, 1, 2].map(i => ({ D: q.d, on: set(q.d, () => false), w: i === q.at ? null : UNEVEN[i < q.at ? i : i - 1].slice(0, q.d) })), tap: busy ? null : 'pick', good: lab ? q.at : null }, ''];
      case 'paint': return [{ s: 'fig', shape: q.shape, figs: [{ D: q.d, on: set(q.d, i => lit.has(i)), hand: lit.size / q.d }], tap: busy ? null : 'part', lab }, ''];
      case 'name': return [{ s: 'fig', shape: q.shape, figs: [{ D: q.d, on: set(q.d, i => i < q.n), hand: q.n / q.d }], lab }, ''];
      case 'line': return [{ s: 'line', d: q.d, max: q.max, pos: q.ask === 'put' ? pos : q.n, from, tap: q.ask === 'put' && !busy, lab }, ''];
    }
    if (!shown) return null;
    switch (q.mode) {
      case 'cmp': case 'same': return q.b > 24 || q.d > 24 ? null : [{ s: 'bars', rows: [row(q.a, q.b, `${q.a}/${q.b}`), row(q.c, q.d, `${q.c}/${q.d}`)] }, ''];
      case 'fill': return q.d > 24 || q.D > 24 ? null : [{ s: 'bars', rows: [row(q.n, q.d, `${q.n}/${q.d}`), row(q.N, q.D, q.miss === 'N' ? `?/${q.D}` : `${q.N}/?`)] }, ''];
      case 'imp': return [{ s: 'fig', shape: q.shape, figs: manyFigs(q.w, q.n, q.d) }, ''];
      case 'mix': return [{ s: 'fig', shape: q.shape, figs: manyFigs(Math.floor(q.a / q.d), q.a % q.d, q.d) }, ''];
      case 'add': {
        const [s, L, A, C] = sumOf(q), deep = lv > 1; if (L > 24) return null;
        const rows = [row(deep ? A : q.a, deep ? L : q.b, `${q.a}/${q.b}`), row(deep ? C : q.c, deep ? L : q.d, `${q.op} ${q.c}/${q.d}`)];
        if (deep) rows.push(row(s, L * Math.max(1, Math.ceil(s / L)), `= ${s}/${L}`, { res: true }));
        return [{ s: 'bars', rows }, ''];
      }
      case 'times': return [{ s: 'bars', rows: Array.from({ length: q.k }, () => row(q.n, q.d)) }, ''];
      case 'of': return isClock(q) ? [{ s: 'fig', shape: 'clock', figs: [{ D: q.d, on: set(q.d, i => i < q.n), hand: q.n / q.d }] }, clockCap(q, lv)] : null;
      case 'pct': case 'dec': return null;
    }
    // cutting and joining: the figure is in the pond, the count of its parts and the scissors in the panel
    if (q.d > ROOM[q.shape]) return null;
    const cut = q.mode === 'cut', goal = cut ? q.d * q.k : 0;
    const f = cut && q.shape === 'choc' ? { D: q.d, on: set(q.d, i => i < q.n), rows: cur.d / q.d, tall: true } : { D: cur.d, on: set(cur.d, i => i < cur.n) };
    return [{ s: 'fig', shape: q.shape, figs: [f], was }, `<p class="cap${cur.d === goal ? ' ok' : ''}">${cur.d === 1 ? 'Una sola part' : `${cur.d} parts`}${cut && cur.d > goal ? ': massa! Prem ↺' : ''}</p>` + toolsHtml(cut)];
  }
  const toolsHtml = cut => busy ? '' : `<div class="tools">${[2, 3, 5].map(x => `<button class="tool" data-t="${x}">${cut ? `✂ en ${x}` : `De ${x} en ${x}`}</button>`).join('')}<button class="tool" data-t="0" aria-label="Torna a començar">↺</button></div>`;
  function drawField() {
    const lv = lab ? 2 : help ? 1 : 0;
    let h;
    const w3 = W.ok ? field3d(lv) : null;
    field.classList.toggle('in3d', !!w3);
    if (W.ok) W.show(w3 && w3[0], { dur: how === 'rapid' ? 600 : 1000 });
    if (w3) { field.innerHTML = w3[1]; live = null; fitView(); return; }
    switch (q.mode) {
      // once the answer has been told (lab), the right figure is marked
      case 'equal': h = `<div class="trio${q.shape === 'bar' || q.shape === 'choc' ? ' tall' : ''}">${[0, 1, 2].map(i => `<button class="opt${lab && i === q.at ? ' good' : ''}" data-pick="${i}" aria-label="Figura ${i + 1}">${fig(q.shape, q.d, () => false, { w: i === q.at ? null : UNEVEN[i < q.at ? i : i - 1].slice(0, q.d) })}</button>`).join('')}</div>`; break;
      case 'paint': h = fig(q.shape, q.d, i => lit.has(i), { tap: !busy, lab, hand: lit.size / q.d }); break;
      case 'name': h = fig(q.shape, q.d, i => i < q.n, { hand: q.n / q.d, lab }); break;
      case 'line': h = lineSvg(q.d, q.ask === 'put' ? pos : q.n, { max: q.max, tap: q.ask === 'put' && !busy, lab, from }); break;
      case 'cmp': case 'same': h = shown ? pair(q.a, q.b, q.c, q.d, `${q.a}/${q.b}`, `${q.c}/${q.d}`) : HIDDEN; break;
      case 'fill': h = shown ? pair(q.n, q.d, q.N, q.D, `${q.n}/${q.d}`, q.miss === 'N' ? `?/${q.D}` : `${q.N}/?`) : HIDDEN; break;
      case 'imp': h = shown ? many(q.shape, q.w, q.n, q.d) : HIDDEN; break;
      case 'mix': h = shown ? many(q.shape, Math.floor(q.a / q.d), q.a % q.d, q.d) : HIDDEN; break;
      case 'add': h = shown ? sumHtml(q, lv) : HIDDEN; break;
      case 'times': h = shown ? `<div class="many bars">${barSvg('bar', q.d, i => i < q.n).repeat(q.k)}</div>` : HIDDEN; break;
      case 'of': h = shown ? ofHtml(q, lv) : HIDDEN; break;
      case 'pct': case 'dec': h = shown ? hundred(q, lv) : HIDDEN; break;
      // the squares and the bar are always there to be touched; the counter of the squares is what a question can hide
      case 'grid': h = paintGrid(q, pos, { tap: !busy, count: shown }); break;
      case 'slide': h = slideHtml(q, pos, !busy); break;
      case 'seen': case 'rest': case 'which': case 'asfr': h = shown ? readGrid(q, lv) : HIDDEN; break;
      case 'pof': case 'chg': h = shown ? amountHtml(q, lv) : HIDDEN; break;
      default: {
        if (!shown) { h = HIDDEN; break; }
        if (q.d > ROOM[q.shape]) { h = TOOMANY; break; }
        const cut = q.mode === 'cut', goal = cut ? q.d * q.k : 0;
        // the tablet is cut across, in rows: its columns stay as they were
        h = (cut && q.shape === 'choc' ? barSvg('choc', q.d, i => i < q.n, { rows: cur.d / q.d, wasRows: was ? was / q.d : 0, tall: true }) : fig(q.shape, cur.d, i => i < cur.n, { was }))
          + `<p class="cap${cur.d === goal ? ' ok' : ''}">${cur.d === 1 ? 'Una sola part' : `${cur.d} parts`}${cut && cur.d > goal ? ': massa! Prem ↺' : ''}</p>`
          + toolsHtml(cut);
      }
    }
    field.innerHTML = h; live = null; fitView();
    // where the answer is dragged, the drawing above gives its place to a board a finger moves (drag.js) once JSXGraph is there
    if (busy) return;
    if (q.mode === 'line' && q.ask === 'put') upgrade(lineBoard, 'jline', { d: q.d, max: q.max, pos, lab }, i => { from = pos; pos = i; tone(500 + 40 * i, 0, 0.1, 0.06); });
    else if (q.mode === 'paint' && ROUND.has(q.shape)) upgrade(roundBoard, 'jround ' + q.shape, { shape: q.shape, d: q.d, k: lit.size }, n => { const up = n > lit.size; lit = upTo(n); tone(up ? 740 : 440, 0, 0.1, 0.06); });
  }
  // The board takes the place of the drawing; if JSXGraph cannot be loaded the drawing comes back and is tapped as before. A board for
  // a question that is no longer on screen (answered, or redrawn meanwhile) is left out
  async function upgrade(make, cls, opts, onMove) {
    const old = field.firstElementChild, me = q, el = document.createElement('div');
    el.className = 'jx ' + cls;
    if (q.mode === 'paint') lit = upTo(lit.size);   // dragged, the slices chosen are always the first ones
    old.replaceWith(el);
    const got = await make(t, el, opts, onMove);
    if (!el.isConnected || q !== me || busy) return;
    if (got) live = got; else el.replaceWith(old);
  }
  // The hundred squares and the bar fill up to the place touched. What is only done and looked at is taken the moment it is right
  function fillTo(n) {
    const max = q.mode === 'grid' ? 100 : q.d;
    n = Math.max(0, Math.min(max, n)); if (n === pos) return;
    tone(n > pos ? 740 : 440, 0, 0.1, 0.06); pos = n; drawField();
    if (kindOf(q) === 'do' && pos * 100 / max === q.pc) submit(q.pc);
  }
  // one more or one less: the frog one pad on, or one slice more chosen
  function nudge(s) {
    if (q.mode === 'grid' || q.mode === 'slide') return fillTo(pos + s);
    // in the pond the frog's hop has its own sound
    if (q.mode === 'line') { from = pos; pos = Math.max(0, Math.min(q.d * q.max, pos + s)); if (!W.ok) tone(500 + 40 * pos, 0, 0.1, 0.06); if (live) return live.set(pos); }
    else { lit = upTo(Math.max(0, Math.min(q.d, lit.size + s))); tone(s > 0 ? 740 : 440, 0, 0.1, 0.06); if (live) return live.set(lit.size); }
    drawField();
  }
  function drawAsk() {
    const box = i => `<output class="in${slot === i && !busy ? ' cur' : ''}" data-slot="${i}" aria-label="${kindOf(q) === 'num' ? 'Resposta' : q.mode === 'mix' ? (i ? 'Parts' : 'Sencers') : i ? 'Denominador' : 'Numerador'}">${buf[i]}</output>`;
    const m = q.mode;
    $('#ask').innerHTML = m === 'equal' ? `${q.d} parts iguals?` : m === 'paint' ? F(q.n, q.d) : m === 'name' ? F(box(0), box(1))
      : m === 'line' ? (q.ask === 'put' ? `Granota a ${F(q.n, q.d)}` : F(box(0), box(1)))
      : m === 'cmp' ? `${F(q.a, q.b)} <i>?</i> ${F(q.c, q.d)}` : m === 'same' ? `${F(q.a, q.b)} = ${F(q.c, q.d)} <i>?</i>`
      : m === 'cut' ? `${F(q.n, q.d)} = ${F(box(0), q.d * q.k)}` : m === 'fill' ? `${F(q.n, q.d)} = ${F(q.miss === 'N' ? box(0) : q.N, q.miss === 'D' ? box(0) : q.D)}`
      : m === 'join' ? `${F(q.n, q.d)} = ${F(box(0), box(1))}` : m === 'imp' ? `${q.w}${q.n ? ' ' + F(q.n, q.d) : ''} = ${F(box(0), q.d)}`
      : m === 'mix' ? `${F(q.a, q.d)} = ${box(0)} ${F(box(1), q.d)}` : m === 'add' ? `${F(q.a, q.b)} ${q.op} ${F(q.c, q.d)} = ${q.D ? F(box(0), q.D) : F(box(0), box(1))}`
      : m === 'times' ? `${q.k} × ${F(q.n, q.d)} = ${F(box(0), q.d)}` : m === 'of' ? `${F(q.n, q.d)} de ${q.T} = ${box(0)} <small>${q.unit}</small>`
      : m === 'grid' ? (q.d ? `${F(q.n, q.d)} del quadre` : `${q.pc} % del quadre`)
      : m === 'seen' ? `Pintat: ${box(0)} %` : m === 'rest' ? `${q.story || q.hide ? 'La resta' : 'Sense pintar'}: ${box(0)} %` : m === 'which' ? `${q.pc} % = <i>?</i>`
      : m === 'asfr' ? `${q.pc} % = ${F(q.miss === 'N' ? box(0) : q.pc * q.d / 100, q.miss === 'D' ? box(0) : q.d)}`
      : m === 'slide' ? (q.val ? `${part(q)} <small>${q.unit}</small> de ${q.T}` : `${q.pc} % de ${q.T} <small>${q.unit}</small>`)
      : m === 'pof' ? `${q.pc} % de ${q.T} = ${box(0)} <small>${q.unit}</small>` : m === 'chg' ? `${q.T} ${q.op} ${q.pc} % = ${box(0)} <small>${q.unit}</small>`
      : m === 'pct' ? `${F(q.n, q.d)} = ${box(0)} %` : `${F(q.n, q.d)} = <i>?</i>`;
  }
  function drawCtl() {
    const row = (list, c) => `<div class="choices" style="--c:${c}">${list.map(([v, txt, label]) => `<button class="key" data-pick="${v}"${label ? ` aria-label="${label}"` : ''}>${txt}</button>`).join('')}</div>`;
    ctl.innerHTML = typed() ? KEYS : kindOf(q) === 'check' ? '<button class="btn" id="chk">Comprova ✓</button>'
      : q.mode === 'cmp' ? row([['&lt;', '&lt;', 'Més petita'], ['=', '=', 'Iguals'], ['>', '>', 'Més gran']], 3)
      : q.mode === 'same' ? row([['true', 'Sí'], ['false', 'No']], 2) : q.mode === 'dec' ? row(decOpts(q).map(v => [v, v]), 3)
      : q.mode === 'which' ? row(whichOpts(q).map(v => [v, v.includes('/') ? fr(v) : v]), 3) : '';
  }
  // the lily pads of the lane, one per question, and the frog on the one being asked
  function drawLane() {
    host.style.setProperty('--k', Math.min(k, qs.length - 1));
    host.querySelectorAll('.lp').forEach((e, i) => { e.className = 'lp ' + (st.marks[i] || ''); });
  }
  function drawCombo() {
    const e = $('#cb'); e.hidden = streak < 3; e.textContent = `Ratxa ×${streak}`;
    if (streak >= 3) { e.classList.remove('pop'); void e.offsetWidth; e.classList.add('pop'); }
  }

  // gets the next question ready
  function arm() {
    q = qs[k]; buf = ['', '']; slot = 0; lit = new Set(); pos = 0; from = undefined; cur = { n: q.n, d: q.d }; was = 0; shown = !q.hide; lab = false; help = 0; busy = false;
    openAt = k ? performance.now() + SETTLE : 0;
    DBG.q = q; DBG.k = k; DBG.what = how;
    drawLane(); drawField(); drawAsk(); drawCtl(); tip(tipFor(q)); o.chip?.(st); fitView();
    // on a phone the figure can be off screen after the last answer: bring the tip and the field back
    if ($('#tip').getBoundingClientRect().top < 0) $('#tip').scrollIntoView({ behavior: RM ? 'auto' : 'smooth' });
  }
  // a hint or a wrong answer uncovers the figures; the second one also shows the answer on them
  function uncover(deep) {
    shown = true;
    if (deep) { lab = true; if (q.mode === 'cut' || q.mode === 'join') { const [a, b] = q.mode === 'cut' ? [q.n * q.k, q.d * q.k] : want(q); if (b !== cur.d) { was = cur.d; cur = { n: a, d: b }; } } }
    drawField(); was = 0;
  }
  // cutting every part in x, joining them x by x (x = 0 starts again): the figure changes, the answer is still typed
  function tool(x) {
    if (!x) { cur = { n: q.n, d: q.d }; tip(tipFor(q)); }
    else if (q.mode === 'cut') {
      if (cur.d * x > ROOM[q.shape]) { tip('Sortirien massa parts! Prem ↺ per tornar a començar.', 'oops'); return shake(field); }
      was = cur.d; cur = { n: cur.n * x, d: cur.d * x }; tone(880, 0, 0.12, 0.07);
      tip(cur.d === q.d * q.k ? `Ara hi ha ${cur.d} parts. Quantes n'hi ha de triades?` : tipFor(q));
    } else {
      if (cur.n % x || cur.d % x) { tip(`De ${x} en ${x} no surt just: ${cur.n % x ? cur.n : cur.d} no es pot repartir en grups de ${x}.`, 'oops'); return shake(field); }
      was = cur.d; cur = { n: cur.n / x, d: cur.d / x }; tone(523, 0, 0.16, 0.07);
      tip([2, 3, 5].some(y => cur.n % y === 0 && cur.d % y === 0) ? 'Encara es poden ajuntar més!' : `Ja no es pot ajuntar més: ${cur.d === 1 ? 'una sola part' : `${cur.d} parts`}. Escriu la fracció.`);
    }
    drawField(); was = 0;
  }

  async function submit(ans) {
    if (busy || over || !t.on || performance.now() < openAt) return;
    const ok = right(q, ans), last = k === qs.length - 1;
    if (!ok && !once) {   // try again, with what went wrong said and drawn
      buzz(); shake(typed() ? $('#ask') : field); W.oops();
      st.slips++; help++; streak = 0; drawCombo(); o.chip?.(st); tip('Ui! ' + explain(q, help > 1, ans), 'oops'); uncover(help > 1);
      buf = ['', '']; slot = 0; drawAsk();
      return;
    }
    busy = true; st.marks[k] = ok ? 'ok' : 'bad';
    if (ok) { st.hits++; streak = help ? 0 : streak + 1; top = Math.max(top, streak); } else { st.missed.push(q); streak = 0; }
    if (last) o.onLast?.(st);
    drawLane(); drawCombo(); o.chip?.(st); uncover(true); drawAsk();
    if (!ok) {   // one try only: show the right answer, and in an exam wait for the child to go on
      buzz(); shake(typed() ? $('#ask') : field); W.oops(); tip('No. ' + explain(q, true), 'oops');
      if (how === 'rapid') { await sleep(1900); if (t.on && !over) next(); return; }
      ctl.innerHTML = '<button class="btn" id="go">Segueix</button>'; $('#go').focus({ preventScroll: true });
      return;
    }
    // the notes climb with the run
    { const f = 784 * 2 ** (Math.min(streak, 8) / 12); tone(f, 0, 0.14, 0.08); tone(f * 4 / 3, 0.1, 0.2, 0.08); }
    tip(streak && streak % 5 === 0 ? `${streak} seguides! ${said(q)}` : said(q), 'go');
    if (W.ok) W.cheer(); else { const p = mid(field); FX.burst(p.x, p.y, 48, 22 + 4 * Math.min(streak, 8), 190); FX.ring(p.x, p.y, 48, 10, 90); }
    if (streak && streak % 5 === 0) FX.celebrate(4);
    await sleep(how === 'rapid' ? 700 : once ? 1100 : 1500); if (t.on && !over) next();
  }
  async function next() {
    k++;
    if (k < qs.length) { arm(); const f = $('#fg'); if (f) { f.classList.remove('hop'); void f.offsetWidth; f.classList.add('hop'); } return; }
    // the panel comes up where the last button was: wait until a second tap on that button has passed
    over = true; keyFn = null; ctl.innerHTML = ''; await sleep(SETTLE); if (t.on) o.onEnd(st);
  }

  keyFn = key => {
    if (over) return;
    if (busy) { if (key === 'ok') $('#go')?.click(); return key === 'up' || key === 'down' ? false : undefined; }
    const kind = kindOf(q);
    if (key === 'up' || key === 'down') { if (kind !== 'check' && kind !== 'do' || performance.now() < openAt) return false; return nudge(key === 'up' ? 1 : -1); }
    if (kind === 'check') { if (key === 'ok') $('#chk').click(); return; }
    if (kind === 'pick' || kind === 'do') return;
    if (key === 'ok') {
      if (!buf[slot]) return;
      if (kind === 'frac' && !(buf[0] && buf[1])) { slot = buf[0] ? 1 : 0; return drawAsk(); }
      return submit(kind === 'frac' ? [+buf[0], +buf[1]] : +buf[0]);
    }
    buf[slot] = key === 'del' ? buf[slot].slice(0, -1) : (buf[slot] + key).slice(0, 4);
    tone(key === 'del' ? 392 : 660, 0, 0.08, 0.05);
    // a number written right is taken at once, without ✓, and so is a sum written right; a wrong one waits for ✓, for it may still grow
    // into the right one («1» can end as «12»)
    if (key !== 'del' && kind === 'num' && right(q, +buf[0])) { drawAsk(); return submit(+buf[0]); }
    if (key !== 'del' && q.mode === 'add' && kind === 'frac' && buf[0] && buf[1] && right(q, [+buf[0], +buf[1]])) { drawAsk(); return submit([+buf[0], +buf[1]]); }
    // a box of a fraction is full when it has as many digits as its answer: the typing moves on to the other box, and with both full
    // the fraction is checked without ✓. A sum can be written in more than one way, so it always waits for ✓
    if (kind === 'frac' && key !== 'del' && q.mode !== 'add') {
      const w = want(q), full = i => buf[i].length >= String(w[i]).length;
      if (full(slot)) { if (full(1 - slot)) { drawAsk(); return submit([+buf[0], +buf[1]]); } slot = 1 - slot; }
    }
    drawAsk();
  };
  ctl.onclick = e => {
    if (e.target.closest('#go')) return next();
    if (busy || over) return;
    const key = e.target.closest('[data-k]'), opt = e.target.closest('[data-pick]');
    if (key) keyFn(key.dataset.k);
    else if (opt) submit(opt.dataset.pick);
    else if (e.target.closest('#chk')) submit(q.mode === 'paint' ? lit.size : pos);
  };
  field.onclick = e => {
    if (busy || over) return;
    const tl = e.target.closest('[data-t]'), opt = e.target.closest('[data-pick]'), part = e.target.closest('[data-i]'), nb = e.target.closest('[data-n]');
    if (tl) return tool(+tl.dataset.t);
    if (opt) return submit(opt.dataset.pick);
    // the squares and the bar wait like an answer does: the tap that answered the question before must not move them
    if (nb) { if (performance.now() >= openAt) nudge(+nb.dataset.n); return; }
    if (!part) return;
    const i = +part.dataset.i;
    if (q.mode === 'grid' || q.mode === 'slide') { if (performance.now() >= openAt) fillTo(pos === i + 1 ? i : i + 1); }
    else if (q.mode === 'paint') tapPart(i);
    else if (q.mode === 'line' && q.ask === 'put') { from = pos; pos = i; tone(500 + 40 * i, 0, 0.1, 0.06); drawField(); }
  };
  // a part of the figure touched: a jug fills from the bottom up to the mark touched; anything else is chosen part by part
  function tapPart(i) {
    if (q.shape === 'jug') lit = new Set(Array.from({ length: lit.size === i + 1 ? i : i + 1 }, (_, j) => j));
    else lit.has(i) ? lit.delete(i) : lit.add(i);
    tone(lit.has(i) ? 740 : 440, 0, 0.1, 0.06); drawField();
  }
  // the same touches on the pond: a part, a figure to choose, a lily pad of the river
  W.onPick = (kind, key) => {
    if (busy || over || !t.on || performance.now() < openAt) return;
    if (kind === 'pick' && q.mode === 'equal') return submit(key);
    if (kind === 'part' && q.mode === 'paint') return tapPart(+key);
    if (kind === 'pad' && q.mode === 'line' && q.ask === 'put') { from = pos; pos = +key; drawField(); }
  };
  $('#ask').onclick = e => { const b = e.target.closest('[data-slot]'); if (b && !busy) { slot = +b.dataset.slot; drawAsk(); } };
  // the fuse of a lightning round: when it burns out the board is over, whatever was going on
  if (o.secs) {
    const t0 = performance.now(), iv = setInterval(() => {
      const left = o.secs - (performance.now() - t0) / 1000;
      if (!t.on || over) return clearInterval(iv);
      $('#fuse').style.width = Math.max(0, left / o.secs * 100) + '%';
      if (left <= 0) { clearInterval(iv); over = true; keyFn = null; ctl.innerHTML = ''; field.inert = true; o.onEnd(st); }
    }, 100);
  }
  arm();
  return { hint() { if (busy || over) return; st.slips++; help++; streak = 0; drawCombo(); o.chip?.(st); tip(explain(q, help > 1)); uncover(help > 1); } };
}
// the end of a board comes up over its two halves
// the longest run goes in with whatever is being handed in: gives back the badges it earns
function run() { const r = streakIn(prog, top); prog = r.prog; return r.news; }

/* ---------- the Piscina: three first questions, the first thing a profile with nothing saved meets ---------- */
// The third one saves piscina and opens the map. There is no «← Mapa» here: the map would have every circle shut, so the way
// out is the page of all games.
function piscina() {
  const t = fresh(); show('La Piscina', true, 165); $('#toM').hidden = true; $('#toG').hidden = !HUB;
  let got = [];
  worldState();
  panel3d(LEVEL_VIEW, '<div class="hud mid"><span class="chip">Tres reptes per entrar a l\'estany</span></div><div id="board"></div>');
  board({ t, qs: POOL, how: 'pool',
    onLast: () => { const was = badges(prog); prog = { ...prog, piscina: true }; got = BADGES.filter((_, j) => badges(prog)[j] && !was[j]).map(b => b.name); save(); },
    onEnd: () => {
      chime([523, 659, 784, 1047, 1319]); FX.celebrate(16);
      // the party of the pond lights up
      if (W.ok) { W.rest(); worldState(); W.go('map'); W.festa(); }
      endPanel(`<h2>Piscina acabada!</h2><p class="lead go">+50 XP · ja ets dins del cursus de les fraccions</p>${news(got)}
        <p class="lead">Al mapa hi ha cinc cercles de fraccions: valida els projectes d'un cercle i supera'n l'examen per obrir el següent. El cercle dels tants per cent ja és obert.</p><button class="btn" id="nx">Obre el mapa</button>`);
      $('#nx').onclick = () => mapa();
    } });
}

/* ---------- one level of a project: five questions, with hints ---------- */
function level(sec, idx) {
  const c = circleOf(sec), P = PROJECTS[sec], L = P.levels[idx], t = fresh(); show(`Cercle ${c} · ${P.name}`, true, HUES[sec]); here = sec;
  let r;
  worldState();
  panel3d(LEVEL_VIEW, `${levelRow(P.levels, OPEN ? 10 : reached(prog, sec), idx)}
    <div class="hud"><span class="chip">ex0${exOf(idx)} · ${L.name}</span><span class="chip" id="st"></span><button class="link" id="hintb">Dona'm una pista</button></div><div id="board"></div>`);
  // a level is marked done when it has a star
  root.querySelectorAll('.levels button').forEach((b, i) => b.classList.toggle('done', prog.lv[sec * 10 + i] > 0));
  wireLevels(root, i => level(sec, i));
  const B = board({ t, qs: L.qs, how: 'level', chip: st => { $('#st').textContent = starRow(starsFor(st.slips)); },
    // the level is handed in with its last answer: its stars go to the mark of the project, and the mark to the XP once the project is validated
    onLast: st => { const got = run(), had = prog.lv[sec * 10 + idx]; r = levelIn(prog, sec, idx, st.slips); r.news = [...got, ...r.news]; prog = r.prog; save(); r.fresh = !had && prog.lv[sec * 10 + idx] > 0; },
    onEnd: () => {
      const n = r.n, end = idx === 9;
      chime([523, 659, 784, 1047, 1319]); FX.celebrate(end || r.valid ? 16 : 8);
      // the camera flies to the lily pad of the project: the piece of this level falls into place, and a project just validated flowers
      if (W.ok) { worldState(); W.piece(sec, idx, { fresh: r.fresh, bloom: r.valid }); }
      endPanel(`<h2>${r.valid ? 'Projecte validat!' : end ? 'Projecte acabat!' : pick(HURRAY)}</h2><p class="won" role="img" aria-label="${n} de 3 estrelles">${starRow(n)}</p>
        <p class="lead${r.valid ? ' go' : ''}">Nota del projecte: ${r.note} de 100${r.valid ? ' · validat ✓' : ''}${r.gain ? ` · +${r.gain} XP` : ''}</p>
        ${r.exam ? `<p class="lead go">S'ha obert l'examen del cercle ${c}.</p>` : ''}${news(r.news)}
        ${r.exam || r.news.length ? '' : `<p class="lead">${n === 3 ? 'Ni un sol error: 10 punts!' : `Aquest nivell dona ${POINTS[n]} punts. Sense errors ni pistes en dona 10.`}</p>`}
        <button class="btn" id="nx">${end ? 'Torna al mapa' : 'Nivell següent'}</button>${n < 3 ? '<button class="link" id="ag">Torna-hi</button>' : ''}`);
      $('#nx').onclick = () => end ? mapa() : level(sec, idx + 1);
      if (n < 3) $('#ag').onclick = () => level(sec, idx);
    } });
  $('#hintb').onclick = B.hint;
}

/* ---------- the exam of a circle: six new questions of its projects, one try each, no hints, saved by the sixth ---------- */
function examen(c) {
  const t = fresh(); show(`Examen del cercle ${c}`, true, RING[c]);
  const qs = exam(c, Math.random);
  let r;
  worldState();
  panel3d(LEVEL_VIEW, '<div class="hud"><span class="chip">Sis preguntes · un sol intent</span><span class="chip" id="st"></span></div><div id="board"></div>');
  board({ t, qs, how: 'exam', chip: st => { $('#st').textContent = `${st.hits} de ${qs.length}`; },
    onLast: st => { const got = run(), first = !prog.exams[c]; r = examIn(prog, c, qs, qs.map((_, i) => st.marks[i] === 'ok')); r.news = [...got, ...r.news]; r.first = r.good && first; prog = r.prog; save(); },
    onEnd: () => {
      r.good ? (chime([523, 659, 784, 1047, 1319]), FX.celebrate(16)) : tone(196, 0, 0.5, 0.12, 'triangle');
      // an exam passed for the first time lights its lantern on the far shore of the pond
      if (W.ok) { if (r.first) W.lantern(c); else { W.rest(); worldState(); W.go('map'); } }
      endPanel(`<h2>${r.good ? 'Examen superat!' : 'Encara no!'}</h2><p class="score">${r.score} de ${qs.length}</p>
        <p class="lead${r.good ? ' go' : ''}">${r.good ? `Superat ✓${r.gain ? ` · +${r.gain} XP` : ' · 0 XP: ja el tenies superat.'}` : r.score >= EXAM_PASS ? "Molt bé! Però l'examen només compta amb tots els projectes del cercle validats." : `Per superar l'examen calen ${EXAM_PASS} de ${qs.length}.`}</p>
        ${r.first ? `<p class="lead go">${c === FREE ? 'Ja domines els tants per cent!' : c + 1 < FREE ? `S'ha obert el cercle ${c + 1}: ${CIRCLES[c + 1].name}.` : 'Has acabat el cursus de les fraccions!'}</p>` : ''}
        ${r.redo.length ? `<p class="lead">Per repassar: ${list(r.redo.map(i => PROJECTS[i].name))}.</p>` : ''}${news(r.news)}
        <button class="btn" id="bk">Torna al mapa</button><button class="link" id="rp">Un altre examen</button>`);
      $('#bk').onclick = () => mapa(); $('#rp').onclick = () => examen(c);
    } });
}

/* ---------- the lightning round: as many right answers as fit in a minute, one try each; only the record is kept ---------- */
function llampec() {
  const t = fresh(); show('Repte llampec', true, 48); DBG.what = 'llampec';
  worldState(); W.home();
  panel3d(LEVEL_VIEW, `<div class="intro"><h2>Repte llampec</h2><p class="lead">${RAPID} segons. Preguntes dels projectes que ja has validat, un sol intent per a cada una. Quantes n'encertaràs?</p>
    ${prog.rapid ? `<p class="lead sun">El teu rècord: ${prog.rapid}</p>` : ''}<button class="btn" id="go">Comença!</button></div>`);
  fitView();
  $('#go').focus({ preventScroll: true });
  $('#go').onclick = () => {
    if (!t.on) return;
    panel3d(LEVEL_VIEW, '<div class="hud"><span class="chip">Repte llampec</span><span class="chip" id="st"></span></div><div id="board"></div>');
    board({ t, qs: sprint(prog, Math.random), how: 'rapid', secs: RAPID, chip: st => { $('#st').textContent = `${st.hits} ${st.hits === 1 ? 'encert' : 'encerts'}`; },
      onEnd: st => {
        const got = run(), r = rapidIn(prog, st.hits); prog = r.prog; save();
        chime([523, 659, 784, 1047, 1319]); if (r.best) FX.celebrate(16);
        W.home();
        endPanel(`<h2>Temps!</h2><p class="score">${st.hits} ${st.hits === 1 ? 'encert' : 'encerts'}</p><p class="lead${r.best ? ' go' : ''}">${r.best ? 'Rècord nou!' : `El teu rècord: ${prog.rapid}`}</p>${news([...got, ...r.news])}
          <button class="btn" id="rp">Torna-hi</button><button class="link" id="bk">Torna al mapa</button>`);
        $('#bk').onclick = () => mapa(); $('#rp').onclick = () => llampec();
      } });
  };
}

/* ---------- «Caça l'errada»: three things a sheet says, one after the other; from none to two of them are wrong ---------- */
// What each kind of claim draws, what it says, how one of its values is written and what was true
const CLAIMS = {
  name: C => ({ pic: fig(C.shape, C.d, i => i < C.n, {}), txt: `La part ${C.shape === 'pizza' ? 'amb pepperoni' : 'de xocolata blanca'} és <b>${fr(C.says)}</b>`, val: fr, truth: `és ${C.real}` }),
  equiv: C => ({ pic: '', txt: `${F(C.a, C.b)} val el mateix que <b>${fr(C.says)}</b>`, val: fr, truth: `${C.a}/${C.b} = ${C.real}` }),
  cmp: C => ({ pic: '', txt: `${F(C.a, C.b)} <b>és més ${C.says === '<' ? 'petita' : 'gran'} que</b> ${F(C.c, C.d)}`, val: v => v === '<' ? 'És més petita' : v === '>' ? 'És més gran' : 'Són iguals', truth: `${C.a}/${C.b} ${C.real} ${C.c}/${C.d}` }),
  add: C => ({ pic: '', txt: `${F(C.a, C.d)} + ${F(C.c, C.d)} = <b>${fr(C.says)}</b>`, val: fr, truth: `${C.a}/${C.d} + ${C.c}/${C.d} = ${C.real}` }),
  of: C => ({ pic: ofHtml({ ...C, unit: '€' }, 0), txt: `${F(C.n, C.d)} de ${C.T} € són <b>${C.says} €</b>.`, val: v => `${v} €`, truth: `són ${C.real} €` })
};
// «És correcte» of a wrong one, or «No és correcte» of a right one, is a miss; «No és correcte» of a wrong one asks for the value that makes it true,
// with one choice. The third is handed in at once (sheetIn), before any wait; leaving earlier keeps nothing.
function full() {
  const t = fresh(); show("Caça l'errada", true, 40); DBG.what = 'full';
  const cs = sheet(Math.random), marks = [];
  worldState(); W.home();
  panel3d(LEVEL_VIEW, `<div class="hud mid"><span class="steps" id="dots" role="img" aria-label="Tres fulls">${'<i></i>'.repeat(cs.length)}</span></div>
    <div class="coach" id="coach"><svg class="frog" viewBox="-34 -40 68 58" aria-hidden="true">${FROG}</svg><p class="status tip" id="tip" role="status" aria-live="polite"></p></div>
    <div class="stage" id="stage"></div><div class="tail" id="tail"></div>`);
  const stage = $('#stage'), tail = $('#tail'), dots = [...$('#dots').children];
  const say = (txt, cls = '') => { $('#tip').className = 'status tip ' + cls; $('#tip').textContent = txt; const c = $('#coach'); c.className = 'coach'; void c.offsetWidth; c.className = 'coach ' + cls; W.frogSay(cls); };
  let k = -1, C, D, busy, openAt = 0, res = null;
  function arm() {
    k++; C = cs[k]; D = CLAIMS[C.kind](C); busy = false; openAt = performance.now() + SETTLE;
    dots.forEach((d, j) => d.classList.toggle('cur', j === k));
    stage.innerHTML = `<div class="sheet">${D.pic}<p class="ask claim">${D.txt}</p></div>`;
    tail.innerHTML = '<div class="opts"><button class="btn" id="yes">És correcte</button><button class="btn soft" id="no">No és correcte</button></div>';
    say('Mira-ho bé: és veritat, el que diu el full?');
  }
  async function answer(ok, txt) {
    const last = k === cs.length - 1;
    busy = true; marks[k] = ok; dots[k].classList.add(ok ? 'ok' : 'late');
    if (last) { res = sheetIn(prog, marks); prog = res.prog; save(); }
    for (const b of tail.querySelectorAll('button')) b.disabled = true;
    if (ok) { say(txt, 'go'); chime([523, 659, 784]); FX.celebrate(6); } else { say(txt, 'oops'); buzz(); }
    await sleep(ok ? 1200 : 2600); if (!t.on) return;
    last ? finish() : arm();
  }
  function finish() {
    const r = res, bad = cs.flatMap((c, i) => c.says !== c.real ? [`el ${i + 1} (${CLAIMS[c.kind](c).truth})`] : []);
    stage.innerHTML = tail.innerHTML = '';
    r.good ? chime([523, 659, 784, 1047, 1319]) : tone(196, 0, 0.5, 0.12, 'triangle');
    say(r.good ? 'Full perfecte!' : 'Full acabat.', r.good ? 'go' : '');
    panel(stage, `<h2>${cs.length - r.missed.length} de ${cs.length}</h2>
      <p class="lead${r.good ? ' go' : ''}">${r.good ? (r.gain ? `Full perfecte ✓ · +${r.gain} XP` : 'Full perfecte ✓ · 0 XP: valida més projectes per sumar-ne.') : 'Per sumar XP cal encertar els tres.'}</p>
      <p class="lead">${bad.length ? `Tenien una errada: ${list(bad)}.` : 'Tots tres eren correctes.'}</p>${news(r.news)}
      <button class="btn" id="bk">Torna al mapa</button><button class="link" id="rp">Un altre full</button>`);
    $('#bk').onclick = () => mapa(); $('#rp').onclick = () => full();
  }
  tail.onclick = e => {
    const b = e.target.closest('button'); if (!b || b.disabled || busy || e.timeStamp < openAt) return;
    const bad = C.says !== C.real;
    if (b.id === 'yes') answer(!bad, bad ? `No ho era: ${D.truth}.` : 'Sí, era correcte!');
    else if (b.id === 'no') {
      if (!bad) return answer(false, `Sí que ho era: ${D.truth}.`);
      openAt = performance.now() + SETTLE;
      tail.innerHTML = `<div class="opts">${C.opts.map(v => `<button class="btn soft" data-v="${v}">${D.val(v)}</button>`).join('')}</div>`;
      say('Ben vist! Ara tria el valor bo.', 'go');
    }
    else if ('v' in b.dataset) { const ok = b.dataset.v === C.real; answer(ok, ok ? `Arreglat: ${D.truth}.` : `No era aquest: ${D.truth}.`); }
  };
  arm(); fitView();
}

soBtn(); paintXp();
prog.piscina || OPEN ? mapa() : piscina();
