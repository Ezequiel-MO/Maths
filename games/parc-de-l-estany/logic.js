// El parc de l'estany: the child builds a theme park on an island of the pond, one attraction after another, and gets on what they have
// built. The rules and the data, with no page in it: world.js draws the park and main.js plays the missions.
//
// Nine attractions, six short missions each. A mission is { title, make }: make(rnd) gives its rounds (three as a rule), drawn again every
// time. The first mission of an attraction builds it and never asks anything that has not been seen: it is a thing to do. The missions of
// all the attractions are woven into one path (PATH) that climbs little by little, so there is always ONE next thing to do.
// A round is { t, say, hint, yes, ... }:
//   num     a number typed on the keypad, taken as soon as it is right (unit: what follows it)
//   pick    one of opts, ans the right one
//   touch   a thing of the park touched: ans its id
//   marks   several things of the park marked, then ✓: ans their ids
//   via     the pillars of the roller coaster (posts on) raised by dragging; ans the heights wanted by post, or free
//   paint   the horses of the carousel painted; ans the twelve colours, or free
//   tickets the tickets a visitor asks for, made with + and −
//   turn    the big wheel turned by one of the turns of opts, until the cabin on is at the bottom
//   crank   the big wheel turned cabin by cabin until cabin ans is at the bottom
//   slices  slices of the pizza touched; with ✓ unless auto
//   cubes   cubes put on the 3 × 3 floor of the castle until the towers are those of ans, or what need says
//   sectors the eight sectors of the roulette painted, then ✓: goal says what must be true (meets)
//   jets    the jets of the fountain raised to ans
//   parts   the slices of colour c of the roulette touched one by one, while their fraction grows (ans of them)
// free, or show: nothing can be wrong in it. Everything a round needs to be drawn goes in it too (ys, cavs, kids, h, votes...).

/* ---------- numbers, words and chance (only through rnd) ---------- */
export const whole = x => typeof x === 'number' && Number.isFinite(x) ? Math.trunc(x) || 0 : 0;
const within = (x, lo, hi) => Math.min(hi, Math.max(lo, whole(x)));
const at = (n, rnd) => Math.min(n - 1, Math.max(0, Math.floor(rnd() * n) || 0));
const int = (rnd, lo, hi) => lo + at(hi - lo + 1, rnd);
const one = (a, rnd) => a[at(a.length, rnd)];
export function shuffle(a, rnd = Math.random) { for (let i = a.length - 1; i > 0; i--) { const j = at(i + 1, rnd); [a[i], a[j]] = [a[j], a[i]]; } return a; }
const mix = (a, rnd) => shuffle(a.slice(), rnd);
const sum = a => a.reduce((s, x) => s + x, 0);
export const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
export const fmt = n => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
export const fr = (a, b) => `<span class="fr"><i>${a}</i><i>${b}</i></span>`;
const listOf = a => a.join(', ').replace(/, ([^,]*)$/, ' i $1');
// the right option with others that are not it, up to n, in any order
const opts = (right, others, rnd, n = 4) => { const out = [right]; for (const o of others) if (out.length < n && !out.includes(o)) out.push(o); return shuffle(out, rnd); };
// «el 4», «l'1», «l'11»
const el = n => n === 1 || n === 11 ? `l'${n}` : `el ${n}`;
const U = ['zero', 'un', 'dos', 'tres', 'quatre', 'cinc', 'sis', 'set', 'vuit', 'nou', 'deu', 'onze', 'dotze', 'tretze', 'catorze', 'quinze', 'setze', 'disset', 'divuit', 'dinou'];
const TENS = ['', '', 'vint', 'trenta', 'quaranta', 'cinquanta', 'seixanta', 'setanta', 'vuitanta', 'noranta'];
const w99 = n => n < 20 ? U[n] : n % 10 ? TENS[Math.floor(n / 10)] + (n < 30 ? '-i-' : '-') + U[n % 10] : TENS[n / 10];
const w999 = n => { const c = Math.floor(n / 100), r = n % 100; return [c === 0 ? '' : c === 1 ? 'cent' : U[c] + '-cents', r ? w99(r) : ''].filter(Boolean).join(' ') || 'zero'; };
export function words(n) { if (n < 1000) return w999(n); const k = Math.floor(n / 1000), r = n % 1000; return [(k === 1 ? '' : w999(k) + ' ') + 'mil', r ? w999(r) : ''].filter(Boolean).join(' '); }

/* ---------- colours ---------- */
export const COLORS = { vermell: '#F0484F', blau: '#2F7DF0', groc: '#FFC629', verd: '#2FB56A', lila: '#9A5CF0', taronja: '#FF8A1F' };
export const CNAMES = Object.keys(COLORS);
export const FEM = { vermell: 'vermella', blau: 'blava', groc: 'groga', verd: 'verda', lila: 'lila', taronja: 'taronja' };
const KIDS = ['la Laia', 'en Pau', "l'Ona", 'en Marc', 'la Jana', "l'Arnau", 'la Martina', 'en Biel'];

/* ---------- the rounds ---------- */
const Num = (say, ans, hint, yes, o = {}) => ({ t: 'num', say, ans, hint, yes, ...o });
const Pick = (say, ans, os, hint, yes, o = {}) => ({ t: 'pick', say, ans, opts: os, hint, yes, ...o });
const Touch = (say, ans, hint, yes, o = {}) => ({ t: 'touch', say, ans, hint, yes, ...o });
const M = (title, make) => ({ title, make });
const x3 = f => rnd => [f(rnd, 0), f(rnd, 1), f(rnd, 2)];

/* ---------- 0 · La muntanya russa: heights in metres, a line graph you can ride ---------- */
export const POSTS = 'ABCDEFG', VIA0 = [10, 30, 10, 25, 5, 20, 5], VMAX = 40;
// a track of seven posts, every 5 m, that goes up and down: the odd ones are hills
const hills = rnd => { const ys = POSTS.split('').map((_, i) => i % 2 ? 5 * int(rnd, 4, 8) : 5 * int(rnd, 0, 3)); if (ys[1] === ys[3]) ys[3] = ys[3] === 40 ? 30 : ys[3] + 5; return ys; };
const letter = i => `<b class="post">${POSTS[i]}</b>`;
const raise = (rnd, k) => {
  const ys = POSTS.split('').map(() => 10), on = [[1, 3], [1, 3, 5], [1, 2, 3, 5]][k], ans = {};
  on.forEach((i, j) => { ans[i] = i % 2 ? 10 * int(rnd, 2, 4) - (k === 2 && j === 0 ? 5 : 0) : 5; });
  return { t: 'via', ys, on, ans, tags: true, say: `Puja cada pilar fins als metres del seu cartell.`, hint: 'Les línies blaves van de 10 en 10 metres.', yes: `Via muntada: ${listOf(on.map(i => `${POSTS[i]}, ${ans[i]} m`))}.` };
};
const readVia = (rnd, k) => {
  const ys = hills(rnd), i = int(rnd, 1, 5);
  if (k === 0) { const top = Math.max(...ys), w = ys.indexOf(top); if (ys.filter(y => y === top).length > 1) ys.forEach((y, j) => { if (j !== w && y === top) ys[j] = y - 10; }); return Touch('Toca el punt <b>més alt</b> de la via.', 'p' + w, 'Busca el cim que arriba més amunt.', `El punt ${POSTS[w]}, a ${top} m!`, { ys }); }
  return Num(`Quants metres d'alçada té el punt ${letter(i)}?`, ys[i], 'Segueix la línia blava fins al número. Entre dues línies hi ha 10 metres.', `El punt ${POSTS[i]} és a ${ys[i]} m.`, { ys, hl: [i], unit: 'm' });
};
const dropVia = (rnd, k) => {
  const ys = hills(rnd), i = one([1, 3, 5], rnd), up = k === 1, a = up ? i - 1 : i, b = a + 1, d = Math.abs(ys[a] - ys[b]);
  return Num(`Quants metres ${up ? 'puja' : 'baixa'} el tren de ${letter(a)} a ${letter(b)}?`, d, `Un punt és a ${ys[a]} m i l'altre a ${ys[b]} m. Quina diferència hi ha?`, `${Math.max(ys[a], ys[b])} − ${Math.min(ys[a], ys[b])} = ${d} m!`, { ys, hl: [a, b], unit: 'm' });
};
const ruleVia = (rnd, k) => {
  const ys = [10, 0, 5, 10, 5, 10, 5], b = [[10, 15, 20], [30, 40, 20], [30, 25, 20]][k], h = one(b, rnd), v = [h * 2, h / 2, h + 10][k];
  ys[1] = h; const what = ['el doble', 'la meitat', '10 metres més'][k];
  return { t: 'via', check: true, ys, on: [3], ans: { 3: v }, hl: [1], say: `El cim ${letter(1)} fa ${h} m. Fes que ${letter(3)} faci <b>${what}</b>.`, hint: [`El doble de ${h} és ${h} + ${h}.`, `La meitat de ${h}: reparteix-ho en dues parts iguals.`, `Compta ${h} + 10.`][k], yes: `${cap(what)}: ${v} m!` };
};
const climbVia = (rnd, k) => {
  if (k === 2) { const v = int(rnd, 3, 6), s = one([4, 6], rnd); return Num(`El tren té ${v} vagons, i a cada vagó hi caben ${s} persones. Quantes hi pugen?`, v * s, `${v} vegades ${s}.`, `${v} × ${s} = ${v * s} persones!`, { ys: VIA0 }); }
  const ys = [5, 5 * int(rnd, 4, 6), 5 * int(rnd, 1, 3), 5 * int(rnd, 5, 8), 5, 20, 5], a = ys[1] - ys[0], b = ys[3] - ys[2];
  return Num(`Suma només les pujades. Quants metres puja el tren entre ${letter(0)} i ${letter(3)}?`, a + b, `De A a B puja ${a} m. De C a D puja ${b} m.`, `${a} + ${b} = ${a + b} m de pujada!`, { ys, hl: [0, 1, 2, 3], unit: 'm' });
};

/* ---------- 1 · Els cavallets: patterns and series ---------- */
export const HORSES = 12;
const unitOf = (rnd, shapes) => { const s = one(shapes, rnd), cs = mix(CNAMES, rnd), m = {}; let j = 0; for (const c of s) if (!(c in m)) m[c] = cs[j++]; return [...s].map(c => m[c]); };
const rep = (u, n = HORSES) => Array.from({ length: n }, (_, i) => u[i % u.length]);
const potsOf = (u, rnd, extra = 1) => shuffle([...new Set(u), ...mix(CNAMES.filter(c => !u.includes(c)), rnd).slice(0, extra)], rnd);
const pattern = (shapes, holes) => (rnd, k) => {
  const u = unitOf(rnd, shapes[k]), full = rep(u), cavs = full.map((c, i) => holes[k].includes(i) ? null : c);
  return { t: 'paint', cavs, ans: full, pal: potsOf(u, rnd), say: 'Pinta els cavalls blancs seguint el patró.', hint: `El tros que es repeteix és: ${u.join(', ')}.`, yes: 'Patró complet!' };
};
const nthHorse = (rnd, k) => {
  const u = unitOf(rnd, [['AB'], ['ABC'], ['AAB', 'ABB']][k]), L = u.length;
  if (k === 0) { const w = unitOf(rnd, ['ABC', 'AABB']); return Num('Quants cavalls té el tros que es repeteix?', w.length, 'Comença pel primer. Quan torna a començar igual?', `${w.length}: ${w.join(', ')}. I torna a començar!`, { cavs: rep(w), nums: true }); }
  const N = int(rnd, 13, 20), ans = u[(N - 1) % L], pal = potsOf(u, rnd);
  return Pick(`Si el patró continua, de quin color seria el cavall número <b>${N}</b>?`, ans, pal, `El patró es repeteix cada ${L}. El cavall 12 és ${u[(12 - 1) % L]}: segueix comptant des del 12.`, `El ${N} seria ${ans}!`, { cavs: rep(u), nums: true, color: true });
};
const series = steps => (rnd, k) => {
  const s = steps[k], a = s > 0 ? int(rnd, 1, 12) : int(rnd, 12, 20) * -s, nums = Array.from({ length: 7 }, (_, i) => a + i * s), g = k === 0 ? 6 : int(rnd, 3, 5);
  return Num('Quin número falta?', nums[g], `De cada cavall al següent ${s > 0 ? 'en suma' : 'en resta'} ${Math.abs(s)}.`, `Va de ${Math.abs(s)} en ${Math.abs(s)}: ${nums.join(', ')}.`, { flags: nums.map((n, i) => i === g ? '?' : fmt(n)) });
};
const RULES = [['+2', x => x + 2], ['+3', x => x + 3], ['+5', x => x + 5], ['−2', x => x - 2], ['−4', x => x - 4], ['×2', x => x * 2]];
const ruleOf = (rnd, k) => {
  const r = [one([0, 1, 2], rnd), one([3, 4], rnd), 5][k], [name, f] = RULES[r], n = [k === 2 ? int(rnd, 1, 3) : k === 1 ? int(rnd, 40, 60) : int(rnd, 3, 20)];
  while (n.length < (k === 2 ? 5 : 7)) n.push(f(n.at(-1)));
  return Pick("Quina regla fa passar d'un cavall al següent?", name, opts(name, mix(RULES.map(x => x[0]), rnd), rnd), "Prova la regla amb els dos primers i comprova-la amb els altres.", `${name}: ${n.join(', ')}.`, { flags: n.map(fmt) });
};

/* ---------- 2 · La sínia: turns, degrees and angles ---------- */
// eight cabins; turning like the clock brings 2, 3, 4... down. With the wheel turned r eighths like the clock, cabin c is at place
// r − (c − 1): 0 the bottom, 2 the left, 4 the top, 6 the right
export const mod8 = x => ((x % 8) + 8) % 8;
export const bottomOf = r => mod8(r) + 1;
export const TURNS = { 2: 'un quart de volta', 4: 'mitja volta', 6: 'tres quarts de volta', 8: 'una volta sencera' };
const PLACE = { 0: 'a baix', 2: "a l'esquerra", 4: 'a dalt', 6: 'a la dreta' };
const crank = (rnd, k) => { const c = [int(rnd, 2, 3), int(rnd, 6, 8), int(rnd, 4, 5)][k], who = KIDS[(at(8, rnd) + k) % 8]; return { t: 'crank', r: 0, ans: c, free: true, say: `${cap(who)} vol la cabina <b>${c}</b>. Porta-la a baix!`, hint: 'Gira la sínia amb les fletxes, o arrossega-la amb el dit.', yes: `${cap(who)} puja a la cabina ${c}!` }; };
const turnTo = deg => (rnd, k) => {
  const p = [6, 4, 2][k], c = int(rnd, 1, 8), need = mod8(-p), show = n => deg ? `${n * 45}°` : cap(TURNS[n]);
  // the cabin at place p must travel, like the clock, the eighths that are left to the bottom
  return { t: 'turn', r: mod8(p + c - 1), on: c, ans: need, opts: [2, 4, 6].map(n => ({ n, txt: show(n) })), say: `La cabina ${c} és ${PLACE[p]}. Quant ha de girar ↻ per baixar?`, hint: deg ? 'Un quart de volta són 90°. Mitja volta, 180°.' : 'Fes el camí amb el dit, com les agulles del rellotge.', yes: `${show(need)}: la cabina ${c} ja és a baix!` };
};
const whereTo = (rnd, k) => {
  const c = int(rnd, 1, 8), p = 2 * at(4, rnd), n = [4, 2, 6][k], cw = k !== 1, q = mod8(p + (cw ? n : -n));
  return Touch(`La sínia farà <b>${TURNS[n]}</b> ${cw ? '↻' : '↺'}. Toca on quedarà la cabina ${c}.`, 'w' + q, `${cw ? 'Gira com el rellotge' : 'Gira al revés del rellotge'}: cada quart de volta passa d'un cercle al següent.`, `La cabina ${c} queda ${PLACE[q]}!`, { r: mod8(p + c - 1), on: c, rings: true, then: cw ? n : -n });
};
const angle = (rnd, k) => {
  const e = [2, one([1, 3], rnd), one([1, 3], rnd)][k], a = int(rnd, 0, 7), kind = e === 2 ? 'Recte' : e < 2 ? 'Agut' : 'Obtús';
  if (k === 2) return Num('Quants graus fa aquest angle?', e * 45, "D'una cabina a la següent hi ha 45°.", `${Array(e).fill('45').join(' + ')} = ${e * 45}°.`, { r: 0, sector: [a, e], unit: '°' });
  return Pick('Quina mena d\'angle fan els dos radis?', kind, ['Agut', 'Recte', 'Obtús'], "El recte és com la cantonada d'un full. L'agut és més tancat; l'obtús, més obert.", `${kind}: ${e * 45}°.`, { r: 0, sector: [a, e] });
};
const spinTime = (rnd, k) => {
  const T = one([8, 12, 20], rnd), n = [4, 2, 16][k], w = n === 16 ? 'dues voltes senceres' : TURNS[n];
  return Num(`Una volta sencera dura ${T} minuts. Quants minuts dura <b>${w}</b>?`, T * n / 8, n === 4 ? `La meitat de ${T}.` : n === 2 ? `Reparteix ${T} en 4 parts iguals.` : `${T} + ${T}.`, `${cap(w)}: ${T * n / 8} minuts!`, { r: 0, unit: 'min' });
};

/* ---------- 3 · La taquilla: place value and big numbers ---------- */
const sell = (lo, hi, kinds, zero) => (rnd, k) => {
  let n = int(rnd, lo[k], hi[k]); if (zero && k === 1) n = Math.floor(n / 100) * 100 + n % 10 || 105;
  const names = { 1000: 'milers', 100: 'centenes', 10: 'desenes', 1: 'unitats' };
  return { t: 'tickets', ans: n, kinds, say: `Vull <b>${fmt(n)}</b> entrades, si us plau!`, hint: kinds.filter(v => Math.floor(n / v) % 10).map(v => `${Math.floor(n / v) % 10} ${names[v]}`).join(', ') + '.', yes: `${fmt(n)} entrades. Gràcies!` };
};
const dictate = (rnd, k) => {
  const n = [int(rnd, 2, 9) * 1000 + int(rnd, 2, 9) * 100 + int(rnd, 11, 99), int(rnd, 2, 9) * 1000 + int(rnd, 11, 99), int(rnd, 11, 29) * 1000 + int(rnd, 1, 9) * 100 + int(rnd, 1, 9)][k];
  return Num(`Escriu al comptador: <b>${words(n)}</b>.`, n, 'Primer els milers. Si una posició queda buida, hi va un 0.', `${fmt(n)} visitants!`, { count: 0, live: true });
};
const step = (rnd, k) => {
  const s = [100, 1000, 10][k], up = k !== 1, d = int(rnd, 2, 7); let n = int(rnd, 2, 8) * 1000 + int(rnd, 1, 8) * 100 + int(rnd, 1, 8) * 10 + d; if (k === 2) n = n - Math.floor(n / 10) % 10 * 10 + 90;
  const m = up ? n + s : n - s;
  return Num(`Hi ha ${fmt(n)} visitants i ${up ? "n'entren" : "se'n van"} <b>${fmt(s)}</b>. Quants n'hi ha ara?`, m, k === 2 ? 'Una desena més: 9 desenes i una fan 10. Passa una centena.' : `Només canvia la xifra ${s === 100 ? 'de les centenes' : 'dels milers'}.`, `${fmt(n)} ${up ? '+' : '−'} ${fmt(s)} = ${fmt(m)}.`, { count: n, live: true });
};
const nearK = (rnd, k) => {
  const s = k === 2 ? 100 : 1000, lo = k === 2 ? int(rnd, 21, 88) * 100 : int(rnd, 3, 19) * 1000, r = one(k === 2 ? [10, 20, 30, 70, 80, 90] : [100, 200, 300, 700, 800, 900], rnd), n = lo + r, near = r < s / 2 ? lo : lo + s;
  return Pick(`Avui hi ha ${fmt(n)} visitants. Són <b>uns</b>...`, fmt(near), [fmt(lo), fmt(lo + s)], `Al mig hi ha ${fmt(lo + s / 2)}. ${fmt(n)} és abans o després?`, `Uns ${fmt(near)}!`, { count: n });
};
const days = (rnd, k) => {
  const a = int(rnd, 12, 48) * 100 + int(rnd, 1, 9) * 10, b = a + int(rnd, 3, 19) * 100 + int(rnd, 1, 4) * 10;
  const table = [['', 'Dissabte', 'Diumenge'], ['Visitants', fmt(a), fmt(b)]];
  return k === 1 ? Num('Quants visitants <b>més</b> van venir el diumenge?', b - a, `Compta des de ${fmt(a)} fins a ${fmt(b)}, o resta.`, `${fmt(b)} − ${fmt(a)} = ${fmt(b - a)}.`, { table, count: b })
    : Num('Quants visitants van venir <b>en total</b>?', a + b, `Suma ${fmt(a)} + ${fmt(b)}, columna per columna.`, `${fmt(a)} + ${fmt(b)} = ${fmt(a + b)}.`, { table, count: 0 });
};

/* ---------- 4 · La pizzeria: fractions ---------- */
const eat = (rnd, k) => { const n = [4, 6, 8][k], a = [1, 2, 3][k], who = KIDS[(at(8, rnd) + k) % 8]; return { t: 'slices', auto: true, free: true, n, ans: a, take: true, say: `${cap(who)} vol ${a === 1 ? '<b>1 tros</b> de pizza. Toca\'l!' : `<b>${a} trossos</b> de pizza. Toca\'ls!`}`, hint: 'Toca els trossos de la pizza.', yes: `${a} de ${n} trossos: ${fr(a, n)} de la pizza!` }; };
const FNAME = { 2: ['la meitat', 1], 4: ['un quart', 1], 3: ['un terç', 1], 34: ['tres quarts', 3] };
const olives = (rnd, k) => {
  const [n, key] = [[8, 2], [8, 4], [6, 3]][k], ans = n / key;
  return { t: 'slices', n, ans, say: `Posa olives a <b>${FNAME[key][0]}</b> de la pizza.`, hint: `Reparteix els ${n} trossos en ${key} parts iguals i agafa'n una.`, yes: `${cap(FNAME[key][0])} de ${n} trossos són ${ans}!` };
};
const makeFr = (rnd, k) => { const [n, a] = [[4, 3], [6, 5], [8, 5]][k]; return { t: 'slices', n, ans: a, say: `Posa olives a ${fr(a, n)} de la pizza.`, hint: `A baix, els trossos que hi ha: ${n}. A dalt, els que porten olives: ${a}.`, yes: `${a} de ${n}!` }; };
const nameFr = (rnd, k) => {
  const n = [4, 6, 8][k], a = int(rnd, 1, n - 1), F = (x, y) => fr(x, y);
  return Pick('Quina part de la pizza <b>té olives</b>?', F(a, n), opts(F(a, n), [F(n - a, n), F(a, n - a || 1), F(n, a)].filter((_, i) => i !== 0 || n !== 2 * a), rnd, 3), `Compta tots els trossos (a baix) i els que tenen olives (a dalt).`, `${a} de ${n} trossos.`, { n, olives: a });
};
const groupFr = (rnd, k) => {
  const [b, m, key] = [[2, int(rnd, 3, 6), 2], [4, int(rnd, 2, 5), 4], [3, int(rnd, 3, 5), 3]][k], n = b * m;
  return Num(`Hi ha ${n} nens, i <b>${FNAME[key][0]}</b> vol gelat. Quants gelats fan falta?`, m, `Reparteix ${n} en ${b} grups iguals.`, `${n} : ${b} = ${m} gelats!`, { cones: [n, b] });
};
const manyFr = (rnd, k) => {
  if (k === 2) return Pick('Tens gana! Què és <b>més</b> pizza?', fr(1, 2), shuffle([fr(1, 2), fr(1, 4), fr(1, 8)], rnd), 'Com més trossos fas, més petit és cada tros.', `${fr(1, 2)} és la meitat de la pizza!`, { n: 8, olives: 0 });
  const b = [4, 3][k], a = b - 1, m = int(rnd, 2, 5), n = b * m;
  return Num(`Hi ha ${n} nens, i ${fr(a, b)} volen gelat. Quants gelats fan falta?`, a * m, `Primer ${fr(1, b)} de ${n}, que són ${m}. Després, ${a} vegades ${m}.`, `${a} × ${m} = ${a * m} gelats!`, { cones: [n, b, a] });
};

/* ---------- 5 · La caiguda lliure: metres and centimetres ---------- */
const crew = (rnd, min) => { const hs = mix([min - 15, min - 5, min, min + 10, min + 20], rnd); return hs.map((h, i) => ({ h, girl: i % 2 === 0 })); };
const canGo = (rnd, k) => { const min = [120, 110, 130][k], kids = crew(rnd, min); return { t: 'marks', kids, min, free: k === 0, ans: kids.flatMap((x, i) => x.h >= min ? ['k' + i] : []), say: `Per pujar-hi cal fer <b>${min} cm</b>. Toca qui hi pot pujar.`, hint: 'Hi puja qui arriba a la ratlla vermella. Si la toca just, també!', yes: 'Cap a la torre!' }; };
const measure = (rnd, k) => { const h = k === 0 ? 10 * int(rnd, 10, 14) : 10 * int(rnd, 10, 14) + 5; return Num('Quants centímetres fa?', h, 'Mira on arriba el cap. La ratlla curta del mig és el 5.', `Fa ${h} cm.`, { h, unit: 'cm' }); };
const lacks = (rnd, k) => { const min = [120, 130, 140][k], d = [int(rnd, 3, 9), int(rnd, 5, 18), int(rnd, 5, 18)][k], h = min - d; return Num(`Fa ${h} cm i la ratlla és a ${min} cm. Quants centímetres <b>li falten</b>?`, d, `Compta des de ${h} fins a ${min}.`, `${h} + ${d} = ${min} cm. Aviat!`, { h, min, unit: 'cm' }); };
const toCm = (rnd, k) => { const c = [5 * int(rnd, 5, 9), 5 * int(rnd, 3, 9), int(rnd, 1, 1) * 5][k]; return k === 1 ? Num(`Fa ${100 + c} cm. És <b>1 metre</b> i quants centímetres?`, c, '1 metre són 100 cm. Què queda?', `${100 + c} cm = 1 m i ${c} cm.`, { h: 100 + c, unit: 'cm' }) : Num(`Fa <b>1 m i ${c} cm</b>. Quants centímetres són?`, 100 + c, '1 metre són 100 cm. Suma-hi la resta.', `100 + ${c} = ${100 + c} cm.`, { h: 100 + c, unit: 'cm' }); };
const signs = (rnd, k) => { const c = [20, 35, 5][k] + (k === 1 ? 5 * at(4, rnd) : 0), t = x => `${Math.floor(x / 100)},${String(x % 100).padStart(2, '0')} m`, v = 100 + c; return Pick(`Fa ${v} cm. Com s'escriu <b>en metres</b>?`, t(v), opts(t(v), k === 2 ? ['1,5 m', '1,50 m', '10,5 m'] : [`${v},00 m`, `1,0${String(c)[0]} m`, `${Math.floor(v / 10)},${v % 10} m`], rnd, 3), 'Abans de la coma, els metres. Després, els centímetres, amb dues xifres.', `${v} cm = ${t(v)}.`, { h: v }); };
const tall = (rnd, k) => {
  if (k === 0) { const h = one([20, 30, 40], rnd), n = int(rnd, 3, 5); return Num(`La torre puja ${h} m. Quants metres puja en <b>${n} viatges</b>?`, h * n, `${n} vegades ${h}.`, `${n} × ${h} = ${h * n} m!`, { unit: 'm' }); }
  if (k === 1) { const m = 100 * int(rnd, 3, 8); return Num(`Avui la torre ha pujat ${m} m. Quants en falten per fer <b>1 km</b>?`, 1000 - m, '1 quilòmetre són 1.000 metres.', `${m} + ${1000 - m} = 1.000 m = 1 km!`, { unit: 'm' }); }
  const [w, n, u] = one([['la torre', 30, 'm'], ['un nen de 4t', 135, 'cm'], ['una entrada', 10, 'cm'], ['el camí de casa al parc', 12, 'km']], rnd);
  return Pick(`Quant pot mesurar <b>${w}</b>?`, `${n} ${u}`, ['cm', 'm', 'km'].map(x => `${n} ${x}`), 'Una porta fa uns 2 m. Caminar 1 km és un quart d\'hora.', `Uns ${n} ${u}!`);
};

/* ---------- 6 · El castell de cubs: solids and views ---------- */
// the floor is three rows (the last one is the front) of three cells
const castle = (rnd, hi = 3, fill = 5) => { const c = Array(9).fill(0); for (const i of mix([0, 1, 2, 3, 4, 5, 6, 7, 8], rnd).slice(0, fill)) c[i] = int(rnd, 1, hi); return c; };
export const topView = c => c.map(h => h > 0 ? 1 : 0);
export const frontView = c => [0, 1, 2].map(x => Math.max(c[x], c[x + 3], c[x + 6]));
const ghosts = (rnd, k) => ({ t: 'cubes', free: true, ghost: true, cubs: Array(9).fill(0), ans: castle(rnd, k === 0 ? 1 : 2, 3 + k), say: 'Toca els cubs transparents per posar-los.', hint: 'Toca on hi ha un cub transparent.', yes: 'Quin castell!' });
const plan = (rnd, k) => ({ t: 'cubes', cubs: Array(9).fill(0), ans: castle(rnd, 2 + (k > 0), 3 + k), plan: true, say: 'Cada número diu quants cubs té la torre.', hint: 'Torna a tocar una torre per fer-la més alta. Si et passes, torna a començar de zero.', yes: 'Torres acabades!' });
const countCubes = (rnd, k) => { const c = castle(rnd, 3, 3 + k * 2); return Num('Quants cubs té el castell? <small>(Gira\'l amb el dit)</small>', sum(c), 'Compta cada torre fins a terra, amb els cubs de sota.', `${c.filter(Boolean).join(' + ')} = ${sum(c)} cubs!`, { cubs: c }); };
export const SOLIDS = { con: { name: 'el con' }, cilindre: { name: 'el cilindre' }, esfera: { name: "l'esfera" }, cub: { name: 'el cub', f: 6, v: 8 }, piramide: { name: 'la piràmide', f: 5, v: 5 }, prisma: { name: 'el prisma', f: 5, v: 6 } };
const solids = (rnd, k) => {
  if (k < 2) { const s = one([['con', 'cilindre', 'esfera'], ['cub', 'piramide', 'prisma']][k], rnd); return Touch(`Toca <b>${SOLIDS[s].name}</b>.`, 's' + s, { con: 'Té una punxa i una base rodona.', cilindre: 'Té dues bases rodones, com una llauna.', esfera: 'És rodona com una pilota.', cub: 'Té sis cares quadrades, com un dau.', piramide: 'Té una base quadrada i acaba en punxa.', prisma: 'Té dues bases de triangle, com una tenda.' }[s], `És ${SOLIDS[s].name}!`, { solids: true }); }
  const s = one(['cub', 'piramide', 'prisma'], rnd); return Num(`Quantes <b>cares</b> planes té ${SOLIDS[s].name}?`, SOLIDS[s].f, { cub: 'Pensa en un dau.', piramide: 'Quatre triangles i la base.', prisma: 'Dos triangles i tres rectangles.' }[s], `${SOLIDS[s].f} cares!`, { solids: true, big: s });
};
const views = (rnd, k) => {
  const front = k === 1, f = front ? frontView : topView; let c = castle(rnd, 3, 5);
  const key = JSON.stringify, right = f(c), bad = [];
  for (let i = 0; bad.length < 2 && i < 200; i++) { const v = f(castle(rnd, 3, int(rnd, 4, 6))); if (key(v) !== key(right) && !bad.some(b => key(b) === key(v))) bad.push(v); }
  return Pick(`Quina foto fa el dron des <b>${front ? 'del davant' : 'de dalt'}</b>?`, key(right), shuffle([right, ...bad].map(key), rnd), front ? 'De davant, de cada fila només es veu la torre més alta.' : 'Des de dalt es veu on hi ha torres, però no com són d\'altes.', 'Clic! Quina foto!', { cubs: c, photo: front ? 'front' : 'top' });
};
const openCastle = (rnd, k) => {
  const c = castle(rnd, 1, 3 + k), n = 3 + k + int(rnd, 2, 4);
  return { t: 'cubes', cubs: Array(9).fill(0), need: { top: c, n }, say: `Fes torres només a les rajoles grogues, amb <b>${n} cubs</b> en total.`, hint: `Omple totes les rajoles grogues i reparteix-hi els cubs fins a ${n}.`, yes: `${n} cubs! Ho has fet a la teva manera.` };
};
// whether the towers c are what the round wants
export function castleOk(R, c) { return R.need ? sum(c) === R.need.n && topView(c).every((v, i) => v === R.need.top[i]) : c.every((h, i) => h === R.ans[i]); }

/* ---------- 7 · La ruleta: chance ---------- */
const wheelOf = (parts, rnd) => shuffle(Object.entries(parts).flatMap(([c, n]) => Array(n).fill(c)), rnd);
const eighths = n => `${n} ${n === 1 ? 'tros' : 'trossos'} de 8`, B = c => `<b>${c}</b>`;
// the questions of the roulette, one harder than the other: it only spins when the fraction is right. show: the colours it counts, slice by
// slice, after a slip and before it spins; with color, those of the colour chosen
const ask = (say, ans, os, hint, yes, o) => Pick(say, ans, os, hint, yes, { roll: true, ...o });
const deal = (counts, rnd) => { const n = one(counts, rnd), cs = mix(CNAMES, rnd).slice(0, n.length); return { n, cs, secs: wheelOf(Object.fromEntries(cs.map((c, i) => [c, n[i]])), rnd) }; };
const partOf = say => rnd => { const { n: [n], cs: [a], secs } = deal([[3, 5], [2, 6], [5, 2, 1], [3, 4, 1], [1, 5, 2], [2, 3, 3]], rnd); return ask(say(B(a)), fr(n, 8), opts(fr(n, 8), [fr(n, 8 - n), fr(8 - n, 8), fr(n + 1, 8)], rnd, 3), `A baix, tots els trossos: 8. A dalt, els de color ${a}: compta'ls!`, `${eighths(n)}: ${fr(n, 8)}.`, { secs, show: [a] }); };
const whoHas = rnd => { const { n: [n], cs, secs } = deal([[3, 4, 1], [2, 5, 1], [1, 2, 5], [4, 1, 3], [5, 1, 2]], rnd); return ask(`Quin color ocupa ${fr(n, 8)} de la ruleta?`, cs[0], mix(cs, rnd), `Busca el color que té ${eighths(n)}.`, `${cap(cs[0])}: ${eighths(n)}.`, { secs, color: true }); };
const likely = rnd => { const { n, cs, secs } = deal([[4, 3, 1], [3, 2, 2, 1], [5, 2, 1], [4, 2, 2]], rnd); return ask('Quin color té <b>més probabilitat</b> de sortir?', cs[0], mix(cs, rnd), 'El que ocupa la part més gran de la ruleta.', `El color ${cs[0]} té ${fr(n[0], 8)}: és la part més gran.`, { secs, color: true }); };
const restOf = rnd => { const { n: [n], cs: [a, ...more], secs } = deal([[3, 4, 1], [2, 5, 1], [1, 4, 3], [5, 2, 1], [2, 3, 3]], rnd); return ask(`Quina part de la ruleta <b>no</b> és de color ${B(a)}?`, fr(8 - n, 8), opts(fr(8 - n, 8), [fr(n, 8), fr(n, 8 - n), fr(7 - n, 8)], rnd, 3), `Compta tots els trossos que no són de color ${a}.`, `Tota la ruleta és ${fr(8, 8)}. Si en treus ${fr(n, 8)}, queden ${fr(8 - n, 8)}.`, { secs, show: more }); };
const both = rnd => { const { n: [x, y], cs: [a, b], secs } = deal([[3, 2, 3], [1, 4, 3], [2, 1, 5], [1, 5, 2], [4, 2, 2]], rnd), n = x + y; return ask(`Guanyes si surt ${B(a)} o ${B(b)}. Quina part de la ruleta et fa guanyar?`, fr(n, 8), opts(fr(n, 8), [fr(n, 16), fr(x, 8), fr(y, 8)], rnd, 3), 'Compta junts els trossos dels dos colors. La ruleta continua tenint 8 trossos.', `${fr(x, 8)} + ${fr(y, 8)} = ${fr(n, 8)}.`, { secs, show: [a, b] }); };
const same = rnd => { const n = one([2, 4, 6], rnd), [a, b] = mix(CNAMES, rnd), r = at(4, rnd) * 2, F = { 2: fr(1, 4), 4: fr(1, 2), 6: fr(3, 4) }, secs = Array.from({ length: 8 }, (_, i) => (i + r) % 8 < n ? a : b); return ask(`El color ${B(a)} ocupa ${fr(n, 8)} de la ruleta. Quina fracció és <b>igual</b>?`, F[n], mix(Object.values(F), rnd), 'La meitat de la ruleta són 4 trossos. Un quart són 2 trossos.', `${fr(n, 8)} i ${F[n]} són la mateixa part.`, { secs, show: [a] }); };
const ASKS = [partOf(c => `Quina part de la ruleta és de color ${c}?`), whoHas, partOf(c => `Quina <b>probabilitat</b> hi ha que surti ${c}?`), likely, restOf, both, same];
// the question number i of the roulette (from 0): one of each kind, and then any of them
export const wheelAsk = (rnd, i) => (ASKS[i] || one(ASKS, rnd))(rnd);
const touchPart = rnd => { const { n: [n], cs: [a], secs } = deal([[3, 5], [3, 4, 1], [4, 2, 2]], rnd); return { t: 'parts', free: true, secs, c: a, ans: n, say: `Toca tots els trossos de color ${B(a)} i mira com creix la fracció.`, hint: `Toca els trossos de color ${a} de la ruleta.`, yes: `${eighths(n)}: ${fr(n, 8)} de la ruleta.` }; };
const firstSpin = rnd => [touchPart(rnd), wheelAsk(rnd, 0), wheelAsk(rnd, 1)];
// what a painted roulette must be: goal { c, is: 'segur' | 'impossible' }, { more, less } or { same: [a, b] }
export function meets(goal, secs) {
  const n = c => secs.filter(x => x === c).length;
  if (secs.some(x => !x)) return false;
  return goal.is === 'segur' ? n(goal.c) === 8 : goal.is === 'impossible' ? n(goal.c) === 0 : goal.same ? n(goal.same[0]) === n(goal.same[1]) && n(goal.same[0]) > 0 : n(goal.more) > n(goal.less) && n(goal.less) > 0;
}
const paintR = (rnd, k) => {
  const [a, b, c] = mix(CNAMES, rnd), A = `<b>${a}</b>`, B = `<b>${b}</b>`;
  const g = [[{ c: a, is: 'segur' }, `Pinta-la perquè sigui <b>segur</b> que surti ${A}.`, `Ha de sortir ${a} sempre, caigui on caigui.`], [{ c: a, is: 'impossible' }, `Pinta-la perquè sigui <b>impossible</b> que surti ${A}.`, `No hi pot haver cap tros ${a}.`], [{ more: a, less: b }, `Pinta-la perquè ${A} surti <b>més fàcilment</b> que ${B}. Fes-hi tots dos!`, `Fes més trossos de color ${a} que de color ${b}.`]][k];
  return { t: 'sectors', secs: Array(8).fill(null), pal: [a, b, c], goal: g[0], say: g[1], hint: g[2], yes: 'Ruleta a punt!' };
};
const easier = (rnd, k) => { const [a, b, c] = mix(CNAMES, rnd), p = [{ [a]: 5, [b]: 3 }, { [a]: 4, [b]: 3, [c]: 1 }, { [a]: 3, [b]: 1, [c]: 4 }][k], es = Object.entries(p).sort((x, y) => x[1] - y[1]), low = k === 2, ans = low ? es[0][0] : es.at(-1)[0]; return Pick(`Quin color és <b>més ${low ? 'difícil' : 'fàcil'}</b> que surti?`, ans, shuffle(Object.keys(p), rnd), 'Compta quants trossos té cada color.', `${cap(ans)}: ${eighths(p[ans])}, ${fr(p[ans], 8)}.`, { secs: wheelOf(p, rnd), color: true, roll: true }); };
const fair = (rnd, k) => { const [a, b, c] = mix(CNAMES, rnd); if (k !== 1) return { t: 'sectors', secs: Array(8).fill(null), pal: [a, b, c], goal: { same: [a, b] }, say: `Fes-la justa: ${`<b>${a}</b>`} i ${`<b>${b}</b>`} han de ser <b>igual de fàcils</b>.`, hint: `Tants trossos de color ${a} com de color ${b}.`, yes: 'Una ruleta ben justa!' }; const s = at(2, rnd), p = s ? { [a]: 4, [b]: 4 } : { [a]: 5, [b]: 3 }; return Pick(`Guanyes amb ${`<b>${a}</b>`} i perds amb ${`<b>${b}</b>`}. És un joc <b>just</b>?`, s ? 'Sí' : 'No', ['Sí', 'No'], 'És just quan guanyar i perdre són igual de fàcils.', s ? '4 i 4: és just!' : `5 i 3: guanyar és més fàcil. No és just!`, { secs: wheelOf(p, rnd) }); };
const sure = (rnd, k) => { const [a, b, c] = mix(CNAMES, rnd), kind = mix(['Segur', 'Possible', 'Impossible'], rnd)[k], p = kind === 'Segur' ? { [a]: 8 } : kind === 'Possible' ? { [a]: int(rnd, 1, 4), [b]: 0 } : { [b]: 5, [c]: 3 }; if (kind === 'Possible') p[b] = 8 - p[a]; return Pick(`Que surti ${`<b>${a}</b>`} és...`, kind, ['Segur', 'Possible', 'Impossible'], 'Mira si hi ha algun tros d\'aquest color, i si ho són tots.', `És ${kind.toLowerCase()}!`, { secs: wheelOf(p, rnd) }); };
const chances = (rnd, k) => {
  const [a, b] = mix(CNAMES, rnd), n = [int(rnd, 1, 3), int(rnd, 5, 7), 4][k], secs = wheelOf({ [a]: n, [b]: 8 - n }, rnd);
  return k === 2 ? Num(`La ruleta té 8 trossos i n'hi ha 4 de color ${`<b>${a}</b>`}. Si gira 8 vegades, quantes esperes que surti ${a}?`, 4, 'La meitat dels trossos: més o menys, la meitat de les vegades.', 'Unes 4 vegades, més o menys!', { secs })
    : Pick(`Quina part de la ruleta és de color ${`<b>${a}</b>`}?`, fr(n, 8), opts(fr(n, 8), [fr(8 - n, 8), fr(n, 8 - n), fr(1, n + 1)], rnd, 3), `Hi ha 8 trossos. Quants són de color ${a}?`, `${n} de 8.`, { secs });
};

/* ---------- 8 · La font musical: the graph of water ---------- */
export const JETS = ['vermell', 'blau', 'groc', 'verd', 'lila'];
const ball = c => `<i class="dot" style="--c:${COLORS[c]}"></i>`;
const countJets = (rnd, k) => { const cs = JETS.slice(0, 2 + (k > 0)), ans = JETS.map((_, i) => i < cs.length ? int(rnd, 1 + k, 4 + k) : 0); return { t: 'jets', on: cs.map((_, i) => i), max: 10, ans, crowd: ans, free: k === 0, say: 'Compta els globus de cada color i puja el raig fins a aquell número.', hint: 'Compta un color cada vegada.', yes: 'Quin gràfic d\'aigua!' }; };
const jetVals = (rnd, u, n = 5) => mix([1, 2, 3, 4, 5, 6, 7, 8, 9, 10], rnd).slice(0, n).map(x => x * u);
const q = i => `${ball(JETS[i])}${JETS[i]}`;
const readJet = u => (rnd, k) => { const v = jetVals(rnd, u), i = at(5, rnd), hi = k === 0; return hi ? Touch(`Cada raig són vots. Toca el color <b>més votat</b>.`, 'j' + v.indexOf(Math.max(...v)), 'Busca el raig que puja més.', `${Math.max(...v)} vots!`, { jets: v, max: 10 * u }) : Num(`Quants vots té el ${q(i)}?`, v[i], `Mira a quina línia arriba. Van de ${u} en ${u}.`, `${v[i]} vots.`, { jets: v, max: 10 * u, hl: i }); };
const compare = u => (rnd, k) => { const v = jetVals(rnd, u), [i, j] = mix([0, 1, 2, 3, 4], rnd), [a, b] = v[i] > v[j] ? [i, j] : [j, i]; return k === 1 ? Num(`Quants vots tenen <b>junts</b> el ${q(a)} i el ${q(b)}?`, v[a] + v[b], `${v[a]} i ${v[b]}.`, `${v[a]} + ${v[b]} = ${v[a] + v[b]} vots.`, { jets: v, max: 10 * u }) : Num(`Quants vots <b>més</b> té el ${q(a)} que el ${q(b)}?`, v[a] - v[b], `L'un en té ${v[a]} i l'altre ${v[b]}.`, `${v[a]} − ${v[b]} = ${v[a] - v[b]} vots més.`, { jets: v, max: 10 * u }); };
const RIDES = ['Sínia', 'Cavallets', 'Torre'];
const crossing = (rnd, k) => {
  const c = RIDES.map(() => [int(rnd, 11, 39), int(rnd, 11, 39)]), i = at(3, rnd), j = at(2, rnd), D = ['Dissabte', 'Diumenge'], day = D[j].toLowerCase(), cells = c.map(r => r.map(String)), nm = `${RIDES[i] === 'Cavallets' ? 'als cavallets' : RIDES[i] === 'Sínia' ? 'a la sínia' : 'a la torre'}`;
  const table = r => [['', ...D, ...(k === 2 ? ['Total'] : [])], ...RIDES.map((n, x) => [n, ...r[x], ...(k === 2 ? [String(sum(c[x]))] : [])])];
  if (k === 0) return Num(`Quants nens van pujar ${nm} el <b>${day}</b>?`, c[i][j], 'Busca la fila i la columna, i mira on es creuen.', `${c[i][j]} nens.`, { table: table(cells) });
  if (k === 1) return Num(`Quants nens van pujar ${nm} <b>en tots dos dies</b>?`, sum(c[i]), 'Suma els dos números de la fila.', `${c[i].join(' + ')} = ${sum(c[i])}.`, { table: table(cells) });
  cells[i][j] = '?'; return Num('Quin número falta a la taula?', c[i][j], `El total de la fila és ${sum(c[i])}. Treu-ne ${c[i][1 - j]}.`, `${sum(c[i])} − ${c[i][1 - j]} = ${c[i][j]}.`, { table: table(cells) });
};
const HOURS = ['10 h', '11 h', '12 h', '13 h', '14 h'];
const queue = (rnd, k) => { const v = jetVals(rnd, 5), i = at(5, rnd), lo = v.indexOf(Math.min(...v)), o = { jets: v, max: 50, tags: HOURS }; return k === 0 ? Touch("El gràfic diu els minuts de cua. Toca l'hora amb <b>menys cua</b>.", 'j' + lo, 'Busca el raig més baix.', `A les ${HOURS[lo]}: només ${v[lo]} minuts!`, o) : k === 1 ? Num(`Quants minuts de cua hi ha a les <b>${HOURS[i]}</b>?`, v[i], 'Les línies van de 10 en 10. Al mig, el 5.', `${v[i]} minuts.`, { ...o, hl: i, unit: 'min' }) : Num(`Quants minuts de cua et <b>estalvies</b> si hi vas a les ${HOURS[lo]} i no a les ${HOURS[v.indexOf(Math.max(...v))]}?`, Math.max(...v) - v[lo], `${Math.max(...v)} minuts o ${v[lo]} minuts.`, `${Math.max(...v)} − ${v[lo]} = ${Math.max(...v) - v[lo]} minuts!`, { ...o, unit: 'min' }); };

/* ---------- the attractions and their missions ---------- */
// ride: what the child can do with it once it is built (world.js knows how)
export const PROJECTS = [
  { id: 'via', name: 'La muntanya russa', ride: 'Puja-hi!', missions: [
    M('Munta la teva muntanya', () => [{ t: 'via', free: true, own: true, ys: [10, 15, 10, 15, 10, 15, 10], on: [1, 2, 3, 4, 5], say: 'Estira els cercles amunt i avall. Fes la muntanya que vulguis!', hint: 'Estira un cercle amb el dit.', yes: 'Quina muntanya russa!' }]),
    M('Pilars a mida', x3(raise)), M('Quina alçada té?', x3(readVia)), M('Pujades i baixades', x3(dropVia)), M('El doble i la meitat', x3(ruleVia)), M('Tot el que puja', x3(climbVia))] },
  { id: 'cav', name: 'Els cavallets', ride: 'Puja-hi!', missions: [
    M('Pinta els cavalls', () => [{ t: 'paint', free: true, own: true, cavs: Array(HORSES).fill(null), pal: CNAMES.slice(), say: 'Tria un color i toca els cavalls. Pinta\'ls com vulguis!', hint: 'Toca un pot de pintura i després un cavall.', yes: 'Que bonics!' }]),
    M('Segueix el patró', x3(pattern([['AB'], ['ABC'], ['ABC']], [[8, 9, 10], [9, 10, 11], [7, 8, 9, 10]]))), M('Patrons amb truc', x3(pattern([['AAB'], ['AABB'], ['ABAC']], [[7, 8, 9], [4, 5, 6, 7], [5, 6, 7, 8]]))),
    M('El cavall 20', x3(nthHorse)), M('Números que salten', x3(series([5, 3, -10]))), M('Descobreix la regla', x3(ruleOf))] },
  { id: 'sin', name: 'La sínia', ride: 'Puja-hi!', missions: [M('Fes pujar els nens', x3(crank)), M('Quarts de volta', x3(turnTo(false))), M('On quedarà?', x3(whereTo)), M('Els graus', x3(turnTo(true))), M('Els angles', x3(angle)), M('Voltes i minuts', x3(spinTime))] },
  { id: 'taq', name: 'La taquilla', ride: null, missions: [M('Ven entrades', x3(sell([12, 23, 34], [19, 39, 58], [10, 1]))), M('Grups grans', x3(sell([111, 200, 1111], [345, 900, 2456], [1000, 100, 10, 1], true))), M('El comptador', x3(dictate)), M('Entren i surten', x3(step)), M('Més o menys', x3(nearK)), M('Dissabte i diumenge', x3(days))] },
  { id: 'piz', name: 'La pizzeria', ride: null, missions: [M('Trossos de pizza', x3(eat)), M('Meitats i quarts', x3(olives)), M('Pizza amb fracció', x3(makeFr)), M('Quina part és?', x3(nameFr)), M('Gelats per a tots', x3(groupFr)), M('Tres quarts', x3(manyFr))] },
  { id: 'tor', name: 'La caiguda lliure', ride: 'Puja-hi!', missions: [M('Qui hi pot pujar?', x3(canGo)), M('El mesurador', x3(measure)), M('Quant li falta?', x3(lacks)), M('Metres i centímetres', x3(toCm)), M('La coma dels metres', x3(signs)), M('Fins a 1 quilòmetre', x3(tall))] },
  { id: 'cub', name: 'El castell de cubs', ride: null, missions: [M('Posa els cubs', x3(ghosts)), M('El plànol', x3(plan)), M('Quants cubs?', x3(countCubes)), M('Les formes', x3(solids)), M('La foto del dron', x3(views)), M('A la teva manera', x3(openCastle))] },
  { id: 'rul', name: 'La ruleta', ride: 'Fes-la girar', missions: [M('Gira i guanya', firstSpin), M('Segur o impossible', x3(paintR)), M('Quin és més fàcil?', x3(easier)), M('Segur, possible...', x3(sure)), M('És just?', x3(fair)), M('Quina part té?', x3(chances))] },
  { id: 'fon', name: 'La font musical', ride: 'Engega-la', missions: [M('Globus i rajos', x3(countJets)), M('Llegeix el gràfic', x3(readJet(1))), M('Quants més?', x3(compare(2))), M('La taula', x3(crossing)), M('De 10 en 10', x3(compare(10))), M('Les cues', x3(queue))] }
];
export const PER = 6, TOTAL = PROJECTS.length * PER;
// the path: attraction and mission, one after another. Every attraction comes in with its first mission, which is only doing, and comes
// back harder when a few others have gone by
export const PATH = ['00', '10', '11', '20', '01', '30', '40', '21', '12', '50', '31', '02', '70', '41', '60', '22', '51', '71', '80', '03', '13', '32', '61', '42', '81', '52', '72', '23',
  '04', '62', '14', '33', '82', '43', '53', '73', '24', '63', '05', '15', '34', '83', '44', '54', '74', '25', '64', '35', '84', '45', '55', '75', '65', '85'].map(s => [+s[0], +s[1]]);
const posOf = (a, n) => PATH.findIndex(p => p[0] === a && p[1] === n);
// how many missions ahead of the path a child may go in an attraction they like
const AHEAD = 9;

/* ---------- the shop ---------- */
// what can be put on the grass: its price in coins, and tall when it may hide what is behind it
export const SHOP = [
  { id: 'flors', name: 'Flors', cost: 5 }, { id: 'arbust', name: 'Arbust', cost: 5 }, { id: 'arbre', name: 'Arbre', cost: 10, tall: true }, { id: 'cirerer', name: 'Cirerer', cost: 15, tall: true },
  { id: 'fanal', name: 'Fanal', cost: 15 }, { id: 'banc', name: 'Banc', cost: 10 }, { id: 'bandera', name: 'Bandera', cost: 15, tall: true }, { id: 'globus', name: 'Globus', cost: 20, tall: true },
  { id: 'bolet', name: 'Bolet gegant', cost: 25 }, { id: 'inflable', name: 'Inflable', cost: 50, tall: true }, { id: 'granota', name: 'Granota d\'or', cost: 60 }, { id: 'coet', name: 'Coet', cost: 80, tall: true }
];
export const DECO_MAX = 80;
// a round right at the first go gives 5 coins, and 2 when it took more; a mission done for the first time, 10 more
export const coinsFor = slips => slips ? 2 : 5;
export const BONUS = 10;

/* ---------- the progress ---------- */
// What is saved: { so, m[54] stars of each mission, mon coins, deco [[thing, x, z]...], visitants, via[7] and cavs[12] what the child made }.
// The game before this one kept ninety levels in lv: a save with no m takes from it as many missions of each attraction as it had levels
// done, in proportion. lv is carried along untouched
const OLD = [4, 2, 3, 0, 5, 1, 6, 8, 7];
export function clean(d) {
  const o = d && typeof d === 'object' && !Array.isArray(d) ? d : {}, A = (a, n, f) => Array.from({ length: n }, (_, i) => f(Array.isArray(a) ? a[i] : undefined, i));
  let m = A(o.m, TOTAL, x => within(x, 0, 3));
  const lv = Array.isArray(o.lv) ? A(o.lv, 90, x => within(x, 0, 3)) : null;
  if (!Array.isArray(o.m) && lv) m = PROJECTS.flatMap((_, a) => { const k = Math.floor(lv.slice(OLD[a] * 10, OLD[a] * 10 + 10).filter(Boolean).length * PER / 10); return A(null, PER, (_, n) => n < k ? 2 : 0); });
  const deco = (Array.isArray(o.deco) ? o.deco : []).filter(x => Array.isArray(x) && SHOP.some(s => s.id === x[0]) && Number.isFinite(x[1]) && Number.isFinite(x[2])).slice(0, DECO_MAX).map(x => [x[0], x[1], x[2]]);
  const out = { so: o.so !== false, m, mon: within(o.mon, 0, 99999), deco, visitants: within(o.visitants, 0, 9999999), via: A(o.via, 7, (x, i) => Number.isFinite(x) ? 5 * Math.round(within(x, 0, VMAX) / 5) : VIA0[i]), cavs: A(o.cavs, HORSES, (x, i) => COLORS[x] ? x : CNAMES[i % 6]) };
  if (lv) out.lv = lv;
  return out;
}
export const done = p => p.m.filter(Boolean).length;
export const isDone = (p, a, n) => p.m[a * PER + n] > 0;
export const stepsOf = (p, a) => p.m.slice(a * PER, a * PER + PER).filter(Boolean).length;
export const built = (p, a) => isDone(p, a, 0);
export const builtN = p => PROJECTS.filter((_, a) => built(p, a)).length;
export const next = p => PATH.find(([a, n]) => !isDone(p, a, n)) || null;
const front = p => { const i = PATH.findIndex(([a, n]) => !isDone(p, a, n)); return i < 0 ? PATH.length : i; };
export const isOpen = (p, a, n) => isDone(p, a, n) || (n === 0 ? posOf(a, 0) <= front(p) : isDone(p, a, n - 1) && posOf(a, n) <= front(p) + AHEAD);
// the mission an attraction offers: its first one not done, or null when it is all done or still shut
export const offer = (p, a) => { const n = p.m.slice(a * PER, a * PER + PER).findIndex(x => !x); return n >= 0 && isOpen(p, a, n) ? n : null; };
export const starsFor = slips => slips === 0 ? 3 : slips <= 2 ? 2 : 1;
// the stars of the park, up to five, by the missions done; and how many are left to the next one
const STEPS = [6, 16, 28, 40, 54];
export const starsOf = p => STEPS.filter(s => done(p) >= s).length;
export const toStar = p => { const s = STEPS.find(x => x > done(p)); return s ? s - done(p) : 0; };
// A mission done with its slips: a new progress, { prog, n stars, coins (the bonus), first, star: whether the park earns one }
export function missionIn(p, a, n, slips) {
  const i = a * PER + n, s = starsFor(slips), first = !p.m[i], m = p.m.slice(); m[i] = Math.max(m[i], s);
  const prog = { ...p, m, mon: p.mon + (first ? BONUS : 0), visitants: p.visitants + (first ? 25 + 15 * builtN(p) : 5) };
  return { prog, n: s, coins: first ? BONUS : 0, first, star: starsOf(prog) > starsOf(p) };
}
