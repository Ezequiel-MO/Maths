import { curs, whole, within, slots, at, shuffle, VALID, EXAM_PASS } from '../../shared/curs.js';
// A Chinese abacus. Each rod has five earth beads under the beam, worth 1 each, and one heaven bead over it, worth 5.
// A bead only counts while it touches the beam. A rod is { lo, hi }: how many earth beads are up and whether the heaven bead is down (1 or 0).
// rods[0] is the units. A rod can hold up to 10: a full rod is exchanged for one earth bead on its left.
export const rodVal = r => r.lo + 5 * r.hi;
export const valueOf = rods => rods.reduce((a, r, p) => a + rodVal(r) * 10 ** p, 0);
// the tidy way to show a number: no rod with five earth beads up
export const tidy = rods => rods.every(r => r.lo < 5);
export const write = (v, n) => Array.from({ length: n }, (_, p) => { const d = Math.floor(v / 10 ** p) % 10; return { lo: d % 5, hi: d >= 5 ? 1 : 0 }; });
// touching a bead moves it together with the ones between it and the beam; j counts the beads of a deck from the beam
export function tap(rods, p, deck, j) { const out = rods.map(r => ({ ...r })); out[p][deck] = j < out[p][deck] ? j : j + 1; return out; }

// q is a number to write or an operation read from left to right ('x' times, ':' divided by; these two only come first).
// The abacus starts on the first number when beads are added to it or taken from it, and empty otherwise.
// stages are the values to pass through on the way to the result: they keep the help on the method instead of on the answer.
export function plan(q) {
  const t = String(q).split(/([+\-x:])/), a = +t[0], stages = [];
  if (t.length === 1) return { start: 0, stages: [a], goal: a };
  // the digits of v times k as running totals: from the highest place down, or from the units up (low), as a product is written at school
  const parts = (v, k, low) => { const all = [...String(v)].map((d, i, all) => d * 10 ** (all.length - 1 - i) * k).filter(Boolean); return (low ? all.reverse() : all).map((s => x => s += x)(0)); };
  let acc = a;
  for (let i = 1; i < t.length; i += 2) {
    const op = t[i], b = +t[i + 1];
    if (op === '+') stages.push(acc += b);
    else if (op === '-') stages.push(acc -= b);
    else if (op === ':') stages.push(...parts(acc /= b, 1));
    else {
      // two digits of the tables, on their own: add the bigger one as many times as the smaller says. Otherwise, one product per digit.
      const big = Math.max(acc, b), small = Math.min(acc, b);
      stages.push(...(big < 10 && t.length === 3 ? Array.from({ length: small }, (_, k) => big * (k + 1)) : parts(big, small, true)));
      acc *= b;
    }
  }
  return { start: '+-'.includes(t[1]) ? a : 0, stages, goal: acc };
}

// What each stage of plan(q) asks for, in the same order: { sign, text, open }. open: the amount to put or to take is the one written in the question, so it can be
// shown over the columns; when it is not (3 x 4 of 23 x 4, 84 : 4) the child has to find it first.
export function legs(q) {
  const t = String(q).split(/([+\-x:])/), out = []; let acc = +t[0];
  if (t.length === 1) return [{ sign: 1, text: t[0], open: true }];
  for (let i = 1; i < t.length; i += 2) {
    const op = t[i], b = +t[i + 1], digits = v => [...String(v)].map((d, j, all) => d * 10 ** (all.length - 1 - j)).filter(Boolean);
    if (op === '+') { acc += b; out.push({ sign: 1, text: `+ ${b}`, open: true }); }
    else if (op === '-') { acc -= b; out.push({ sign: -1, text: `− ${b}`, open: true }); }
    else if (op === ':') { const a = acc; acc /= b; for (const _ of digits(acc)) out.push({ sign: 1, text: `${a} : ${b}`, open: false }); }
    else {
      const big = Math.max(acc, b), small = Math.min(acc, b); acc *= b;
      if (big < 10 && t.length === 3) for (let k = 1; k <= small; k++) out.push({ sign: 1, text: `+ ${big}`, open: true, k, of: small });
      else for (const d of digits(big).reverse()) out.push({ sign: 1, text: `${d} × ${small}`, open: false });
    }
  }
  return out;
}

// ---- How a child is led from one number to another, column by column from the units, as the sum is written at school.
// Nothing is a trick: a column that fills up (10) is exchanged for one bead on its left, and a column that runs out asks for one of the left, which comes as
// ten. Inside a column it is the same with five: five earth beads for the heaven bead, or the other way round.
// way(from, to): the columns to work, units first, as { p, d, s, v }: d beads to put (s = 1) or to take (s = -1) in column p, and v, what the abacus is worth then
export function way(from, to) {
  const s = Math.sign(to - from); let v = from;
  return [...String(Math.abs(to - from))].reverse().map((c, p) => ({ p, d: +c, s, v: v += s * c * 10 ** p })).filter(w => w.d);
}
// the exchanges a column asks for because it is too full: ten beads (join10) or the five earth beads (join5)
const full = (r, p) => rodVal(r) === 10 ? { kind: 'join10', p } : r.lo === 5 && !r.hi ? { kind: 'join5', p } : null;
// What to do next on the way W, being at its step i: { i, kind, p, ... }, or null when it is done and tidy.
//   put, take   the beads that go up or down: { deck, to } is the touch, left how many are still to go in all
//   join5, join10, break5, break10   an exchange (exchange() makes it); break10 breaks one bead of column p into ten of column p - 1
//   back        beads that should not have been moved: left of them, more says whether there are too many or too few
export function coach(rods, W, i = 0) {
  const val = valueOf(rods);
  for (; i < W.length; i++) {
    const { p, s, v } = W[i], left = s * (v - val) / 10 ** p, r = rods[p], has = rodVal(r);
    if (left < 0 || left % 1) return { i, kind: 'back', p, left: Math.abs(left), more: s * left < 0 };
    if (!left) { const f = full(r, p); if (f) return { i, ...f }; continue; }
    if (s > 0) {
      const f = full(r, p); if (f) return { i, left, ...f };
      const m = Math.min(left, 10 - has);
      return { i, kind: 'put', p, left, ...(m >= 5 && !r.hi ? { deck: 'hi', to: 1 } : { deck: 'lo', to: Math.min(5, r.lo + m) }) };
    }
    if (!has) { let q = p + 1; while (q < rods.length && !rodVal(rods[q])) q++; return { i, kind: 'break10', p: q, left }; }
    if (left >= 5 && r.hi && !(left === 5 && r.lo === 5)) return { i, kind: 'take', p, left, deck: 'hi', to: 0 };
    return r.lo ? { i, kind: 'take', p, left, deck: 'lo', to: Math.max(0, r.lo - left) } : { i, kind: 'break5', p, left };
  }
  for (let p = 0; p < rods.length; p++) { const f = full(rods[p], p); if (f) return { i, ...f }; }
  return null;
}
// the rods after an exchange: what the abacus is worth never changes
export function exchange(rods, { kind, p }) {
  const out = rods.map(r => ({ ...r })), r = out[p], up = out[p + 1], down = out[p - 1];
  if (kind === 'join5') { r.lo = 0; r.hi = 1; } else if (kind === 'break5') { r.lo = 5; r.hi = 0; }
  else if (kind === 'join10') { r.lo = r.hi = 0; if (up.lo < 5) up.lo++; else { up.lo = 1; up.hi = 1; } }
  else { if (r.lo) r.lo--; else { r.hi = 0; r.lo = 4; } down.lo = 5; down.hi = 1; }
  return out;
}
// every exchange the abacus allows as it is now, for who works alone; minus: also the ones that break a bead, which only a subtraction needs
export function offers(rods, minus) {
  const out = [];
  rods.forEach((r, p) => {
    const f = full(r, p); if (f && (f.kind === 'join5' || (p + 1 < rods.length && rodVal(rods[p + 1]) < 10))) out.push(f);
    if (minus && r.hi && !r.lo) out.push({ kind: 'break5', p });
    if (minus && p && rodVal(r) && !rodVal(rods[p - 1])) out.push({ kind: 'break10', p });
  });
  return out;
}
// The course: 9 projects of 3 exercises of 5 questions, in three circles. A question is { q: '25+17-8' } to work out on the abacus, or
// { read: 74, opts: [47, 24, 74, 79] } to read it (only the first two projects). Difficulty grows from ex00 to ex02. The questions carry no text.
const ask = (...a) => a.map(q => ({ q }));
const rd = (read, ...opts) => ({ read, opts });
export const PROJECTS = [
  { name: "Les boles", sub: "Una columna: de l'1 al 9, amb la bola de dalt", circle: 0, ex: [
    [...ask('3', '1', '4', '2'), rd(5, 5, 3, 2, 7)],
    [...ask('5', '6', '7'), rd(8, 3, 8, 4, 9), rd(3, 3, 8, 2, 5)],
    [...ask('9', '8'), rd(6, 6, 9, 1, 7), rd(9, 6, 9, 4, 5), rd(7, 2, 9, 5, 7)]
  ] },
  { name: "Les columnes", sub: "Desenes i centenes; llegir i escriure fins a 999", circle: 0, ex: [
    [...ask('20', '36'), rd(74, 47, 24, 74, 79), ...ask('12'), rd(45, 54, 45, 15, 46)],
    [...ask('58', '81'), rd(136, 163, 316, 136, 138), ...ask('250', '104')],
    [...ask('407', '615', '908'), rd(692, 642, 296, 962, 692), rd(380, 308, 830, 381, 380)]
  ] },
  { name: "Sumes", sub: "Sumar sense cap canvi", circle: 1, ex: [
    ask('2+2', '1+3', '2+6', '3+5', '1+7'),
    ask('21+7', '32+15', '12+25', '41+8', '20+17'),
    ask('211+36', '312+125', '121+206', '1201+3105', '1123+3111')
  ] },
  { name: "El canvi de 5", sub: "Cinc boles de baix són una de dalt", circle: 1, ex: [
    ask('4+1', '3+4', '2+3', '1+4', '3+3'),
    ask('13+4', '24+31', '32+23', '41+34', '33+24'),
    ask('142+36', '253+324', '234+251', '3214+4321', '4132+3243')
  ] },
  { name: "Me'n porto una", sub: "Deu boles són una de la columna del costat", circle: 1, ex: [
    ask('5+5', '8+2', '7+8', '9+9', '6+7'),
    ask('28+14', '36+47', '65+38', '19+25', '57+16'),
    ask('157+68', '486+237', '999+1', '3768+2475', '4856+5379')
  ] },
  { name: "Restes", sub: "Treure boles i, si no n'hi ha prou, trencar-ne una", circle: 1, ex: [
    ask('4-2', '9-5', '7-4', '48-16', '56-23'),
    ask('10-3', '15-8', '32-5', '54-28', '81-46'),
    ask('100-1', '423-167', '305-48', '6034-2578', '9875-4321')
  ] },
  { name: "Multiplica", sub: "Multiplicar com a sumes repetides", circle: 2, ex: [
    ask('2x3', '3x4', '4x5', '6x2', '2x5'),
    ask('3x7', '5x8', '6x9', '12x3', '23x4'),
    ask('45x6', '124x3', '86x7', '231x4', '99x9')
  ] },
  { name: "Reparteix", sub: "Dividir com a restes repetides", circle: 2, ex: [
    ask('6:2', '12:3', '10:5', '8:2', '20:4'),
    ask('35:5', '48:6', '27:3', '63:7', '56:8'),
    ask('84:4', '96:8', '144:6', '432:9', '810:9')
  ] },
  { name: "Barreja", sub: "Operacions encadenades", circle: 2, ex: [
    ask('12+9-5', '25+17-8', '60-25+9', '3x4+8', '20-6+9'),
    ask('1250+375', '2000-750', '7x8-6', '1500+480', '3000-1250'),
    ask('125x4+500', '5200-1875', '9x7+38-15', '2500+3750-4000', '36:4+1250')
  ] }
];
export const CIRCLES = [
  { name: "Llegir i escriure", projects: [0, 1] },
  { name: "Sumar i restar", projects: [2, 3, 4, 5] },
  { name: "Multiplicar i repartir", projects: [6, 7, 8] }
];
// the progress of the cursus, the same in every game (shared/curs.js): the stars of each level are kept in notes
const C = curs({ PROJECTS, CIRCLES, field: 'notes', marks: true, lists: ['secs'], badges: p => badges(p), BADGES: () => BADGES });
export const { xpOf, levelText, isOpen, examOpen, examIn, sheetIn } = C;
export { VALID, EXAM_PASS };
// the three numbers of the Piscina, the first challenges
export const POOL = ['3', '5', '7'];

/* ---------- the workshop of the boxes ---------- */
// Where carrying, borrowing and multiplying are understood before any abacus: loose apples (the units) and boxes of ten (the tens), next to the sum as it is
// written at school. A round is [a, b] or [a, b, 'solo'] (the sum is written first and the apples prove it); of a product, a is how many groups there are.
export const TALLER = [
  { name: 'Sumar portant-ne', sub: 'Omple una caixa de 10', op: '+', p: 4, rounds: [[8, 5], [28, 14], [23, 14], [36, 47], [57, 38, 'solo']] },
  { name: 'Restar portant-ne', sub: 'Obre una caixa de 10', op: '-', p: 5, rounds: [[12, 5], [43, 18], [47, 23], [60, 24], [52, 27, 'solo']] },
  { name: 'Multiplicar', sub: 'Grups iguals de pomes', op: 'x', p: 6, rounds: [[3, 4], [2, 13], [3, 14], [4, 16], [3, 27, 'solo']] }
];
const caixes = n => !n ? 'cap caixa' : n === 1 ? '1 caixa' : `${n} caixes`, soltes = n => n === 1 ? '1 solta' : `${n} soltes`;
// the choices of a question: the right one with two mistakes a child makes, from the lowest up, none repeated
const pickOf = (ok, ...bad) => { const o = [ok]; for (const b of [...bad, ok + 1, ok + 2, ok - 1]) if (o.length < 3 && b >= 0 && !o.includes(b)) o.push(b); return o.sort((x, y) => x - y); };
// The steps of a round, in order. do: 'ask' { q, opts, ok, no } where no says why a wrong choice is wrong (a text, or one for each choice), or a touch: 'lay' the groups,
// 'fill' a box with ten loose apples, 'carry' it to the boxes, 'open' a box, 'give' n loose apples (what 'u') or n boxes ('t'). say is what the frog tells, then what it
// adds once done, and write what is written in the sum: [[cell, text]], cells s (small, above), r (result), 0 the units and 1 the tens. auto: it happens by itself.
export function round(op, a, b, solo = false) {
  const out = [], ask = (q, opts, ok, no, write) => out.push({ do: 'ask', q, opts, ok, no, write }), U = n => n % 10, D = n => Math.floor(n / 10), first = (op === 'x' ? b : Math.max(a, b)) < 20 && !solo && (op !== 'x' || b < 10);
  const auto = solo ? { auto: true } : {}, SI = ['Sí', 'No'];
  const pack = (k, from = 0) => { for (let j = 1; j <= k; j++) out.push({ do: 'fill', say: j > 1 ? "Encara n'hi ha prou per a una altra caixa. Omple-la!" : first ? 'Una caixa vol <b>10 pomes</b>. Toca les pomes, una a una, i omple-la!' : 'Omple una caixa de 10: <b>toca les pomes</b>.', one: first, ...auto },
    { do: 'carry', say: 'Caixa plena! <b>Toca-la</b> i porta-la amb les altres caixes.', then: j === k ? `Aquest <b>${j} petit</b> ${j > 1 ? `són les ${j} caixes` : 'és la caixa'} que t'emportes.` : '', write: solo ? null : [['s1', j]], ...auto }); };
  if (op === '+') {
    const u = U(a) + U(b), c = D(u), t = D(a) + D(b);
    if (solo) {
      ask(`Primer el compte. Unitats: ${U(a)} + ${U(b)} = ${u}. Què escrius a sota?`, pickOf(U(u), u, 1), U(u), { [u]: `${u} són ${caixes(c)} i ${soltes(U(u))}. A les unitats només hi van les soltes.`, 1: "L'1 és la caixa: no va a les unitats." }, [['r0', U(u)]]);
      ask(`I les altres 10 pomes?`, ["En faig 1 caixa i la porto a les desenes", 'No cal apuntar-les'], "En faig 1 caixa i la porto a les desenes", 'Si no les apuntes, perds 10 pomes!', [['s1', c]]);
      ask(`Desenes: ${D(a)} + ${D(b)}, i la que portes. Quantes?`, pickOf(t + c, t), t + c, "T'has deixat la caixa que portaves: mira l'1 petit.", [['r1', t + c]]); pack(c);
    } else {
      if (!first) ask(`Hi ha ${U(a)} i ${U(b)} pomes soltes. N'hi ha prou per omplir una caixa de 10?`, SI, c ? 'Sí' : 'No', `${U(a)} + ${U(b)} = ${u}. ${c ? 'Passa de 10: sí que se’n pot omplir una!' : 'No arriba a 10: es queden soltes.'}`);
      pack(c); ask(c ? 'Quantes pomes han quedat <b>soltes</b>?' : 'Quantes pomes <b>soltes</b> hi ha en total?', pickOf(U(u), c ? u : Math.abs(U(a) - U(b))), U(u), 'Compta només les que no són dins de cap caixa.', [['r0', U(u)]]);
      ask('I quantes <b>caixes</b> hi ha en total?', pickOf(t + c, t), t + c, c ? 'Compta-les totes, també la que has omplert tu.' : 'Torna-les a comptar.', [['r1', t + c]]);
    }
    return out;
  }
  if (op === '-') {
    const need = U(b) > U(a), u = U(a) + (need ? 10 : 0), t = D(a) - (need ? 1 : 0), small = [['s1', t], ['s0', u]], end = t - D(b);
    const open = { do: 'open', say: 'Et falten pomes soltes. <b>Toca una caixa</b> per obrir-la!', then: `Ara tens ${caixes(t)} i <b>${soltes(u)}</b>. Són les mateixes pomes: ${a}.`, write: solo ? null : small, ...auto };
    const gives = () => { out.push({ do: 'give', what: 'u', n: U(b), say: `Dona-li <b>${soltes(U(b))}</b>: toca les pomes.`, ...auto }); }, box = () => { if (D(b)) out.push({ do: 'give', what: 't', n: D(b), say: `Ara dona-li <b>${caixes(D(b))}</b>.`, ...auto }); };
    if (solo) {
      ask(`Primer el compte. Unitats: ${U(a)} − ${U(b)}. Què fas?`, [`Obro una caixa: ${u} − ${U(b)}`, `Ho giro: ${U(b)} − ${U(a)}`], `Obro una caixa: ${u} − ${U(b)}`, `Tens ${U(a)} soltes i te'n demanen ${U(b)}. Girar-ho no et dona més pomes!`, small);
      ask(`${u} − ${U(b)}: quantes en queden?`, pickOf(u - U(b), U(b) - U(a)), u - U(b), `Tenies ${u} soltes i en treus ${U(b)}.`, [['r0', u - U(b)]]);
      ask(`Desenes: tenies ${D(a)} caixes i n'has obert una. Si en treus ${D(b)}, quantes en queden?`, pickOf(end, D(a) - D(b)), end, `Mira el ${t} petit: ja no en tens ${D(a)}.`, [['r1', end]]); out.push(open); gives(); box();
    } else {
      ask(`La granota en vol <b>${b}</b>${D(b) ? `: ${caixes(D(b))} i ${soltes(U(b))}` : ''}. Tu tens ${soltes(U(a))}. En tens prou, de soltes?`, SI, need ? 'No' : 'Sí', need ? `Et demanen ${soltes(U(b))} i només en tens ${U(a)}.` : `Et demanen ${soltes(U(b))} i en tens ${U(a)}: sí que n'hi ha prou.`);
      if (need) out.push(open); gives(); ask('Quantes pomes <b>soltes</b> et queden?', pickOf(u - U(b), U(b) - U(a)), u - U(b), 'Compta les que encara són al teu costat.', [['r0', u - U(b)]]);
      box(); ask('I quantes <b>caixes</b> et queden?', pickOf(end, D(a) - D(b)), end, 'Compta les caixes que encara tens.', [['r1', end || '']]);
    }
    return out;
  }
  const n = U(b) * a, c = D(n), t = D(b) * a;
  out.push({ do: 'lay', say: `<b>${a} × ${b}</b> vol dir <b>${a} grups de ${b}</b>. Toca cada safata per omplir-la.`, then: `${Array(a).fill(b).join(' + ')} és el mateix que ${a} × ${b}.` });
  const count = write => ask(`Comencem per les soltes: ${a} grups de ${U(b)}. Quantes en són?`, pickOf(n, a + U(b), n - U(b)), n, { [a + U(b)]: `Això és ${a} + ${U(b)}. Però són ${a} grups: ${Array(a).fill(U(b)).join(' + ')}.` , '*': `Suma-les: ${Array(a).fill(U(b)).join(' + ')}.` }, write);
  if (solo) {
    ask(`Ara el compte. Unitats: ${a} × ${U(b)} = ${n}. Què escrius a sota?`, pickOf(U(n), n, c), U(n), { [n]: `${n} són ${caixes(c)} i ${soltes(U(n))}. A sota només hi van les soltes.`, '*': 'A les unitats hi van les pomes soltes.' }, [['r0', U(n)]]);
    ask(`${n} pomes: quantes caixes t'emportes?`, pickOf(c, 1, U(b)), c, `Cada caixa vol 10 pomes. Amb ${n}, quantes n'omples?`, [['s1', c]]);
    ask(`Desenes: ${a} × ${D(b)}, i les ${c} que portes. Quantes?`, pickOf(t + c, t), t + c, `${a} × ${D(b)} = ${t}. Afegeix-hi les que portes: mira el ${c} petit.`, [['r1', t + c]]); pack(c);
  } else {
    count(c ? null : [['r0', n]]); pack(c); if (c) ask('Quantes pomes han quedat <b>soltes</b>?', pickOf(U(n), n), U(n), 'Compta només les que no són dins de cap caixa.', [['r0', U(n)]]);
    ask(D(b) ? `I les caixes? ${a} grups ${D(b) === 1 ? "d'1" : `de ${D(b)}`}${c ? `, i ${c} que portaves` : ''}.` : 'I quantes <b>caixes</b> hi ha?', pickOf(t + c, D(b) ? t : 0), t + c, c && D(b) ? 'No et deixis les que has omplert tu.' : 'Torna-les a comptar.', [['r1', t + c]]);
  }
  return out;
}

/* ---------- progress ---------- */
// What is saved is facts only: { so, secs[6], piscina, notes[9], exams[3], fulls } and, once a lesson of the workshop is done, caixes[3]. XP, level and badges are worked out from it, never stored, so they cannot drift apart.
// secs is the progress of the old game (levels done in each of its six sections): kept, never written by the new game, and read once to give the projects their marks.
// the old section of each project: ten levels done in it give the project a validated 80
export const OLD = [0, 0, 1, 1, 2, 3, 4, 5, 5];
// a mark out of 100 from the questions right at the first try, of the 15 of a project
export const mark = firsts => Math.round(100 * firsts / 15);
// a whole number from any JSON value: truncated (never rounded up, so damaged data cannot climb), 0 when it is not a finite number
// n items of a saved list, a missing or wrong list giving undefined items
// A complete progress inside its limits from any value at all; a new object, sharing no list with d. It only ever raises: a number is cut into its limits and
// never lowered otherwise, a boolean only turns true. The cloud keeps the larger number, so a value lowered here would be lost or come back from another device.
export function clean(d) {
  const o = d && typeof d === 'object' && !Array.isArray(d) ? d : {};
  const secs = slots(o.secs, 6).map(s => within(s, 10));
  return {
    so: o.so !== false,
    secs,
    piscina: o.piscina === true || secs.some(s => s > 0),
    // the translation of the old game: a section of ten levels done gives its projects 80, unless they already hold more
    notes: slots(o.notes, 9).map((n, i) => Math.max(within(n, 100), secs[OLD[i]] === 10 ? VALID : 0)),
    exams: slots(o.exams, 3).map(e => e === true),
    fulls: Math.max(0, whole(o.fulls)),
    // the lessons of the workshop done, one mark each; a save from before the workshop does not have it, and it is not added to it
    ...(slots(o.caixes, 3).some(x => within(x, 1)) && { caixes: slots(o.caixes, 3).map(x => within(x, 1)) })
  };
}
// in the order of the spec; fulls here is the raw count, not the one that XP caps
export const BADGES = [
  { name: 'Piscina acabada', what: 'Acaba la Piscina.' },
  { name: 'Primer full', what: 'Troba bé les errades d\'un full.' },
  { name: 'Nota 100', what: 'Treu un 100 en un projecte.' },
  { name: 'Deu fulls', what: 'Corregeix bé deu fulls d\'errades.' },
  { name: 'Cursus complet', what: 'Supera els tres exàmens.' }
];
export const badges = p => [p.piscina === true, p.fulls >= 1, p.notes.some(n => n === 100), p.fulls >= 10, p.exams.every(e => e === true)];
// The hand-in of a finished project, the only place where a mark is worked out. run has one { tries, helped } per question (15 of them, five to an exercise):
// the wrong answers before the right one, and whether the hint was asked. A question counts when it was right at the first try without the hint.
// Returns { prog, n, best, gain, redo, news }: prog is a NEW progress (p is never touched) holding the mark if it beats the stored one; n is the mark of
// this run; best the stored mark before it; gain the XP the run adds (the difference of xpOf, so 0 for a lower replay and the whole mark on validating);
// redo the exercises with a question that did not count ('ex00' ...); news the names of the badges this run earns.
export const firstTry = r => !!r && r.tries === 0 && !r.helped;
export function handIn(p, i, run) {
  run = run.slice(0, 15);   // only the 15 questions of a project count, so a result recorded twice can never push a mark over 100
  const n = mark(run.filter(firstTry).length), best = p.notes[i], next = { ...p, secs: p.secs.slice(), notes: p.notes.slice(), exams: p.exams.slice() };
  if (n > best) next.notes[i] = n;
  const had = badges(p), now = badges(next);
  return { prog: next, n, best, gain: xpOf(next) - xpOf(p), redo: [0, 1, 2].filter(e => run.slice(e * 5, e * 5 + 5).some(r => !firstTry(r)) || run.length < e * 5 + 5).map(e => 'ex0' + e),
    news: BADGES.filter((_, j) => now[j] && !had[j]).map(b => b.name) };
}

/* ---------- the exam and «Caça l'errada» ---------- */
// Chance enters only through rnd (a function like Math.random).
// the same question asked twice would be a waste of an exam: one key per question
const askedKey = q => q.read !== undefined ? 'llegir ' + q.read : q.q;
// Six different questions of the 15 fixed ones of the projects of circle c, at least one of each project, in a random order. Each is a copy of the fixed question with p,
// its project, added: PROJECTS is never touched. A circle that does not exist gives the first.
export function exam(c, rnd) {
  const ps = (CIRCLES[c] || CIRCLES[0]).projects, used = new Set();
  const draw = p => {
    const pool = PROJECTS[p].ex.flat();
    let i = at(pool.length, rnd);
    for (let n = 0; n < pool.length && used.has(askedKey(pool[i])); n++) i = (i + 1) % pool.length;   // walk on from a random place, so it ends even if rnd never varies
    used.add(askedKey(pool[i]));
    return { ...pool[i], ...(pool[i].opts && { opts: pool[i].opts.slice() }), p };
  };
  const list = ps.map(draw);
  while (list.length < 6) list.push(draw(ps[at(ps.length, rnd)]));
  return shuffle(list, rnd);
}

// The three mistakes of a sheet, the ones that teach. Each one builds, from the number the board is supposed to show (says), a tidy board of three columns that
// shows something else, or null when says has no such mistake (the sheet then draws another number).
export const KINDS = ['veïna', 'dalt', 'girat'];
const MISTAKE = {
  // a bead one column to the side: the board of says with one bead moved to the column beside it, where it still fits
  veïna(says, rnd) {
    const rods = write(says, 3), moves = [];
    for (let p = 0; p < 3; p++) for (const deck of ['lo', 'hi']) for (const q of [p - 1, p + 1])
      if (q >= 0 && q < 3 && rods[p][deck] > 0 && rods[q][deck] < (deck === 'lo' ? 4 : 1)) moves.push([p, deck, q]);
    if (!moves.length) return null;
    const [p, deck, q] = moves[at(moves.length, rnd)];
    rods[p][deck]--; rods[q][deck]++;
    return rods;
  },
  // the heaven bead counted as 1 instead of 5: the board shows 4 x 10^p more than says, with the heaven bead down in column p (the digit of says there, from 1 to 5, becomes 5 to 9)
  dalt(says, rnd) {
    const cols = [0, 1, 2].filter(p => { const d = Math.floor(says / 10 ** p) % 10; return d >= 1 && d <= 5; });
    return cols.length ? write(says + 4 * 10 ** cols[at(cols.length, rnd)], 3) : null;
  },
  // two digits swapped (47 for 74), never a zero ending up on the left
  girat(says, rnd) {
    const s = String(says), swaps = [];
    for (let i = 0; i < s.length; i++) for (let j = i + 1; j < s.length; j++) {
      const a = [...s]; [a[i], a[j]] = [a[j], a[i]];
      if (s[i] !== s[j] && a[0] !== '0') swaps.push(+a.join(''));
    }
    return swaps.length ? write(swaps[at(swaps.length, rnd)], 3) : null;
  }
};
// Three boards, each { rods, says, bad }: rods are three columns (the units first), says the number the board is said to show, bad null for a board that shows it or the
// kind of its mistake. From 0 to 2 are bad (never all three), in any place, and the three numbers differ.
export function sheet(rnd) {
  const bads = new Set(shuffle([0, 1, 2], rnd).slice(0, [0, 1, 1, 2, 2][at(5, rnd)])), used = new Set();
  return [0, 1, 2].map(i => {
    const kind = bads.has(i) ? KINDS[at(3, rnd)] : null;
    // numbers of two or of three digits; a number already used, or with no mistake of this kind, is dropped and another one drawn
    const make = says => { const rods = kind ? MISTAKE[kind](says, rnd) : write(says, 3); return rods && { rods, says, bad: kind }; };
    for (let n = 0; n < 60; n++) {
      const lo = [10, 100][at(2, rnd)], says = lo + at(lo === 10 ? 90 : 900, rnd);
      const board = !used.has(says) && make(says);
      if (board) { used.add(says); return board; }
    }
    // the last resort, for a rnd that never varies: 47 (which has all three mistakes) and then the numbers upwards, the first one not used that has the mistake
    for (const says of [47, ...Array.from({ length: 990 }, (_, i) => 10 + i)]) {
      const board = !used.has(says) && make(says);
      if (board) { used.add(says); return board; }
    }
  });
}
