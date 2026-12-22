// El laboratori de l'estany: the frog wants to fly to the Moon, and every experiment the child does gives her rocket a drop of fuel. The rules
// and the data, with no page in it: world.js draws the laboratory, plays.js plays each kind of round and main.js puts them in order.
// It must keep importing from Node.
//
// Seven tables, six short experiments each. An experiment is { title, show, make }: make(rnd) gives its rounds (three or four), drawn again
// every time, and show is what happens at the end, the thing that makes it worth it. The experiments of all the tables are woven into one
// path (PATH) that climbs little by little, so there is always ONE next thing to do. The first of a table never asks anything that has not
// been seen: it is a thing to do.
// A round is { t, say, hint, yes, ... }:
//   pour    a jug filled (or emptied) by holding: ends on want when the finger is lifted there. With cup, one cup at each touch
//   weigh   things put on the other pan until the scale is level
//   put     how much of each thing goes in, then the lever: want by bin, start what is there already, fix the bins that can not move
//   tank    the level of the great tank dragged to want, then the lever
//   num     a number typed on the keypad, taken as soon as it is right (unit: what follows it)
//   pick    one of opts, ans the right one
//   flame   salts put into the flame: free to look, or ans the elements wanted
//   find    an element touched on the wall
//   atom    protons (and neutrons, with n) shot into the nucleus, then the lever
//   mol     the atoms of count molecules of id, then the lever
//   react   how many of each molecule, for the ones given, then the lever
// pic, in num and pick, is what stands on the table; card, in any of them, is the written card beside it.

/* ---------- numbers, words and chance (only through rnd) ---------- */
export const whole = x => typeof x === 'number' && Number.isFinite(x) ? Math.trunc(x) || 0 : 0;
const within = (x, lo, hi) => Math.min(hi, Math.max(lo, whole(x)));
const at = (n, rnd) => Math.min(n - 1, Math.max(0, Math.floor(rnd() * n) || 0));
const one = (a, rnd) => a[at(a.length, rnd)];
export function shuffle(a, rnd = Math.random) { for (let i = a.length - 1; i > 0; i--) { const j = at(i + 1, rnd); [a[i], a[j]] = [a[j], a[i]]; } return a; }
const some = (a, n, rnd) => shuffle(a.slice(), rnd).slice(0, n);
export const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
export const listOf = a => a.join(', ').replace(/, ([^,]*)$/, ' i $1');
const opts = (right, others, rnd, n = 3) => { const out = [right]; for (const o of others) if (out.length < n && !out.includes(o)) out.push(o); return typeof right === 'number' ? out.sort((a, b) => a - b) : shuffle(out, rnd); };

/* ---------- the elements ---------- */
export const GROUPS = { nm: ['no-metall', '#3FD98A'], gn: ['gas noble', '#B98CFF'], al: ['metall alcalí', '#FF5C8A'], at: ['metall alcalinoterri', '#FF9A3C'], sm: ['semimetall', '#35D0BA'], me: ['metall', '#5BA8FF'], ha: ['halogen', '#F2D43C'] };
// number of protons, symbol, name, family, and something a child knows it from
export const ELEMENTS = [
  [1, 'H', 'hidrogen', 'nm', "L'element més lleuger, i el que més abunda a l'univers."], [2, 'He', 'heli', 'gn', 'El gas que fa volar els globus.'],
  [3, 'Li', 'liti', 'al', 'És a les bateries dels mòbils.'], [4, 'Be', 'beril·li', 'at', 'Un metall lleuger i molt dur.'],
  [5, 'B', 'bor', 'sm', 'Fa més resistent el vidre de laboratori.'], [6, 'C', 'carboni', 'nm', 'És al carbó, als diamants i a tots els éssers vius.'],
  [7, 'N', 'nitrogen', 'nm', "Gairebé quatre cinquenes parts de l'aire."], [8, 'O', 'oxigen', 'nm', 'El gas que respirem per viure.'],
  [9, 'F', 'fluor', 'ha', "N'hi ha a la pasta de dents."], [10, 'Ne', 'neó', 'gn', 'Fa brillar els rètols lluminosos.'],
  [11, 'Na', 'sodi', 'al', 'És a la sal de cuina.'], [12, 'Mg', 'magnesi', 'at', 'Crema amb una llum blanca molt forta.'],
  [13, 'Al', 'alumini', 'me', 'El metall de les llaunes de refresc.'], [14, 'Si', 'silici', 'sm', 'És a la sorra i als xips dels ordinadors.'],
  [15, 'P', 'fòsfor', 'nm', 'Ajuda a encendre els llumins.'], [16, 'S', 'sofre', 'nm', 'Un sòlid groc que surt dels volcans.'],
  [17, 'Cl', 'clor', 'ha', "Neteja l'aigua de les piscines."], [18, 'Ar', 'argó', 'gn', 'El gas de dins de moltes bombetes.'],
  [19, 'K', 'potassi', 'al', "N'hi ha molt als plàtans."], [20, 'Ca', 'calci', 'at', 'Fa forts els ossos i les dents.'],
  [26, 'Fe', 'ferro', 'me', 'El metall dels claus i dels imants.'], [29, 'Cu', 'coure', 'me', 'El metall vermellós dels fils elèctrics.'],
  [30, 'Zn', 'zinc', 'me', 'Protegeix el ferro del rovell.'], [47, 'Ag', 'plata', 'me', 'Un metall brillant de joies i coberts.'],
  [50, 'Sn', 'estany', 'me', "Sí: l'estany també és un metall!"], [79, 'Au', 'or', 'me', 'El metall groc de les joies, que no es rovella mai.'],
  [80, 'Hg', 'mercuri', 'me', "L'únic metall que és líquid."], [82, 'Pb', 'plom', 'me', 'Un metall tou i molt pesant.']
].map(([z, sym, name, group, fact]) => ({ z, sym, name, group, fact }));
export const el = sym => ELEMENTS.find(e => e.sym === sym);
export const byZ = z => ELEMENTS.find(e => e.z === z);
// where each one sits: eight columns, as the short table; the famous metals are a row of their own (row 5)
export const placeOf = e => e.z > 20 ? [5, ELEMENTS.indexOf(e) - 19] : e.z === 1 ? [1, 1] : e.z === 2 ? [1, 8] : [Math.floor((e.z - 3) / 8) + 2, (e.z - 3) % 8 + 1];
const HEAVY = { 26: [2, 8, 14, 2], 29: [2, 8, 18, 1], 30: [2, 8, 18, 2], 47: [2, 8, 18, 18, 1], 50: [2, 8, 18, 18, 4], 79: [2, 8, 18, 32, 18, 1], 80: [2, 8, 18, 32, 18, 2], 82: [2, 8, 18, 32, 18, 4] };
export const shells = z => HEAVY[z] || [2, 8, 8, 2].map((c, i) => Math.max(0, Math.min(c, z - [0, 2, 10, 18][i]))).filter(Boolean);
const NEUTRONS = { 1: 0, 2: 2, 3: 4, 4: 5, 5: 6, 6: 6, 7: 7, 8: 8, 9: 10, 10: 10, 11: 12, 12: 12, 13: 14, 14: 14, 15: 16, 16: 16, 17: 18, 18: 22, 19: 20, 20: 20, 26: 30, 29: 34, 30: 35, 47: 60, 50: 70, 79: 118, 80: 122, 82: 126 };
export const neutronsOf = z => NEUTRONS[z];
const vowel = s => /^[aeiouhàèéíòóú]/i.test(s);
export const the = n => vowel(n) ? `l'${n}` : n === 'plata' ? 'la plata' : `el ${n}`;
export const de = n => vowel(n) ? `d'${n}` : `de ${n}`;
// the colour some elements give to a flame, as chemists tell them apart
export const FLAMES = { Li: ['vermella', '#FF2A4A', 'vermell'], Ca: ['taronja', '#FF7A1F', 'taronja'], Na: ['groga', '#FFC21A', 'groc'], Cu: ['verda', '#22F08A', 'verd'], K: ['lila', '#B46BFF', 'lila'] };

/* ---------- the molecules ---------- */
// f is the formula, in the order it is written; at where each atom is (symbol, x, y, z) and bonds which ones are joined
export const MOLS = {
  C: { name: 'carboni', f: [['C', 1]], at: [['C', 0, 0, 0]], bonds: [] },
  Na: { name: 'sodi', f: [['Na', 1]], at: [['Na', 0, 0, 0]], bonds: [] },
  H2: { name: 'hidrogen', f: [['H', 2]], at: [['H', -0.36, 0, 0], ['H', 0.36, 0, 0]], bonds: [[0, 1]] },
  O2: { name: 'oxigen', f: [['O', 2]], at: [['O', -0.5, 0, 0], ['O', 0.5, 0, 0]], bonds: [[0, 1]] },
  N2: { name: 'nitrogen', f: [['N', 2]], at: [['N', -0.5, 0, 0], ['N', 0.5, 0, 0]], bonds: [[0, 1]] },
  Cl2: { name: 'clor', f: [['Cl', 2]], at: [['Cl', -0.55, 0, 0], ['Cl', 0.55, 0, 0]], bonds: [[0, 1]] },
  H2O: { name: 'aigua', f: [['H', 2], ['O', 1]], at: [['H', -0.68, -0.4, 0], ['H', 0.68, -0.4, 0], ['O', 0, 0.14, 0]], bonds: [[0, 2], [1, 2]] },
  CO2: { name: 'diòxid de carboni', f: [['C', 1], ['O', 2]], at: [['C', 0, 0, 0], ['O', -0.98, 0, 0], ['O', 0.98, 0, 0]], bonds: [[0, 1], [0, 2]] },
  CH4: { name: 'metà', f: [['C', 1], ['H', 4]], at: [['C', 0, 0, 0], ['H', 0, 0.8, 0], ['H', -0.7, -0.3, 0.32], ['H', 0.7, -0.3, 0.32], ['H', 0, -0.3, -0.76]], bonds: [[0, 1], [0, 2], [0, 3], [0, 4]] },
  NH3: { name: 'amoníac', f: [['N', 1], ['H', 3]], at: [['N', 0, 0.15, 0], ['H', -0.7, -0.25, 0.3], ['H', 0.7, -0.25, 0.3], ['H', 0, -0.25, -0.75]], bonds: [[0, 1], [0, 2], [0, 3]] },
  NaCl: { name: 'sal', f: [['Na', 1], ['Cl', 1]], at: [['Na', -0.55, 0, 0], ['Cl', 0.55, 0, 0]], bonds: [[0, 1]] },
  H2O2: { name: 'aigua oxigenada', f: [['H', 2], ['O', 2]], at: [['H', -1.05, -0.35, 0.2], ['H', 1.05, -0.35, -0.2], ['O', -0.46, 0.1, 0], ['O', 0.46, 0.1, 0]], bonds: [[0, 2], [2, 3], [1, 3]] }
};
export const formula = id => MOLS[id].f.map(([s, n]) => s + (n > 1 ? `<sub>${n}</sub>` : '')).join('');
export const atomsOf = id => MOLS[id].f.reduce((s, [, n]) => s + n, 0);
export const countOf = (id, sym) => MOLS[id].f.reduce((s, [k, n]) => s + (k === sym ? n : 0), 0);
// how many atoms of each kind there are in a list of [molecule, how many]: { H: 4, O: 2 }
export function tally(list) { const t = {}; for (const [id, k] of list) for (const [s, n] of MOLS[id].f) t[s] = (t[s] || 0) + n * k; return t; }

/* ---------- the inks ---------- */
export const INKS = { blau: { one: 'blava', many: 'blaves', hex: '#1E7BFF', hue: 215 }, groc: { one: 'groga', many: 'grogues', hex: '#FFD21A', hue: 50 }, vermell: { one: 'vermella', many: 'vermelles', hex: '#FF2F45', hue: 352 } };
// The colour of a mix of inks as light: [r, g, b] from 0 to 1, or null with none. Blue and yellow give green, as with paint
const PAIR = { 'blau,groc': [140, 0.86, 0.44], 'groc,vermell': [24, 1, 0.52], 'blau,vermell': [278, 0.8, 0.55] };
const hsl = (h, s, l) => { const f = n => { const k = (n + h / 30) % 12; return l - s * Math.min(l, 1 - l) * Math.max(-1, Math.min(k - 3, 9 - k, 1)); }; return [f(0), f(8), f(4)]; };
const rgb = hex => [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16) / 255);
export function blend(counts) {
  const on = Object.keys(INKS).filter(k => counts[k] > 0).sort(), tot = on.reduce((s, k) => s + counts[k], 0);
  if (!on.length) return null;
  if (on.length === 1) return rgb(INKS[on[0]].hex);
  if (on.length === 3) return hsl(24, 0.45, 0.3);
  const [a, b] = on, k = counts[b] / tot, m = hsl(...PAIR[on.join()]), A = rgb(INKS[a].hex), B = rgb(INKS[b].hex);
  // the middle of the two is the new colour, and each side leans to the ink there is more of
  return m.map((v, i) => k < 0.5 ? A[i] + (v - A[i]) * Math.min(1, k * 2.6) : B[i] + (v - B[i]) * Math.min(1, (1 - k) * 2.6));
}

/* ---------- a percentage, said in words ---------- */
// «El 25 % és una quarta part: 80 : 4 = 20 ml.»
export function pctHow(pct, total, unit = 'ml') {
  const u = v => `${v} ${unit}`, t = total / 10;
  if (pct === 50) return `El 50 % és la meitat: ${total} : 2 = ${u(total / 2)}.`;
  if (pct === 25) return `El 25 % és una quarta part: ${total} : 4 = ${u(total / 4)}.`;
  if (pct === 75) return `El 75 % són tres quartes parts: ${total} : 4 = ${total / 4}, i ${total / 4} × 3 = ${u(total * 3 / 4)}.`;
  if (pct === 10) return `El 10 % és una desena part: ${total} : 10 = ${u(t)}.`;
  if (pct === 5) return `El 10 % és ${total} : 10 = ${t}. El 5 % n'és la meitat: ${u(t / 2)}.`;
  return `El 10 % és ${total} : 10 = ${t}. El ${pct} % és ${pct / 10} vegades això: ${t} × ${pct / 10} = ${u(total * pct / 100)}.`;
}

/* ---------- the makers of rounds ---------- */
const Num = (say, ans, hint, yes, o = {}) => ({ t: 'num', say, ans, hint, yes, ...o });
const Pick = (say, ans, os, hint, yes, o = {}) => ({ t: 'pick', say, ans, opts: os, hint, yes, ...o });
const X = (title, show, make) => ({ title, show, make });

// jugs: cap in ml, tick between marks, the labels of each side as [ml, text]
const DL = Array.from({ length: 10 }, (_, i) => [(i + 1) * 100, `${i + 1} dl`]), ML = Array.from({ length: 10 }, (_, i) => [(i + 1) * 100, `${(i + 1) * 100}`]);
const JUG = { ves: 'gerra', cap: 1000, tick: 100, left: DL, right: ML }, BIG = { ves: 'gerra', cap: 1000, tick: 100, left: [[1000, '1 l']], right: [] };
const JML = { ves: 'gerra', cap: 1000, tick: 100, left: [[500, '½ l'], [1000, '1 l']], right: ML };
const Pour = (jug, want, liq, say, hint, yes, o = {}) => ({ t: 'pour', ...jug, start: 0, want, liq, say, hint, yes, ...o });
const GOT = { ml: 100, one: 'got', many: 'gots', tag: '1 dl', as: 'got' }, TUB = { ml: 10, one: 'tub', many: 'tubs', tag: '10 ml', as: 'tub' }, TASSA = { ml: 250, one: 'tassa', many: 'tasses', tag: '250 ml', as: 'tassa' };
const LIQ = ['#17B8FF', '#FF3D7F', '#FFB01F', '#3FE08A', '#A56BFF', '#FF6A2A'];

// what goes on the scale: g grams, the one thing, and what it looks like
const XOCO = { id: 'xoco', g: 100, one: 'rajola', many: 'rajoles' }, FORM = { id: 'formatge', g: 250, one: 'formatge', many: 'formatges', masc: true }, IOG = { id: 'iogurt', g: 125, one: 'iogurt', many: 'iogurts', masc: true };
const P = g => ({ id: 'pesa', g, one: `pesa de ${g} g`, many: `peses de ${g} g` });
const T = { sucre: ['sucre', 'el paquet de sucre', 1000, '1 kg'], xoco: ['xoco', 'la rajola', 100, '100 g'], pasta: ['pasta', 'el paquet de macarrons', 500, '½ kg'], mantega: ['mantega', 'la mantega', 250, '¼ kg'], pesaKg: ['pesaKg', "la pesa d'1 kg", 1000, '1 kg'], pesaMig: ['pesaKg', 'la pesa de mig quilo', 500, '½ kg'] };
const thing = (k, g, tag) => ({ id: T[k][0], the: T[k][1], g: g || T[k][2], tag: tag || T[k][3] });
const Weigh = (th, ws, say, hint, yes, o = {}) => ({ t: 'weigh', thing: th, ws, say, hint, yes, ...o });

// a recipe for people, as rows of [thing, amount for that many, unit, step of each touch, what it is called]
const RECIPES = {
  crepes: { name: 'Crepes', of: 2, rows: [['ou', 1, '', 1, 'ous'], ['llet', 100, 'ml', 100, 'llet'], ['farina', 50, 'g', 50, 'farina']] },
  pasta: { name: 'Macarrons', of: 4, rows: [['pasta', 400, 'g', 100, 'macarrons'], ['tomaquet', 200, 'g', 50, 'tomàquet'], ['formatge', 4, '', 1, 'cullerades de formatge']] },
  batut: { name: 'Batut de plàtan', of: 2, rows: [['platan', 2, '', 1, 'plàtans'], ['llet', 300, 'ml', 100, 'llet'], ['mel', 2, '', 1, 'cullerades de mel']] },
  truita: { name: 'Truita de patates', of: 4, rows: [['ou', 6, '', 1, 'ous'], ['patata', 600, 'g', 100, 'patates'], ['oli', 4, '', 1, "cullerades d'oli"]] },
  limonada: { name: 'Limonada', of: 4, rows: [['llimona', 3, '', 1, 'llimones'], ['sucre', 60, 'g', 20, 'sucre'], ['aigua', 800, 'ml', 200, 'aigua']] },
  pizza: { name: 'Massa de pizza', of: 4, rows: [['farina', 400, 'g', 100, 'farina'], ['aigua', 200, 'ml', 50, 'aigua'], ['sal', 8, 'g', 2, 'sal']] },
  pastis: { name: 'Pastís de iogurt', of: 6, rows: [['iogurt', 1, '', 1, 'iogurts'], ['farina', 3, '', 1, 'gots de farina'], ['sucre', 2, '', 1, 'gots de sucre'], ['ou', 3, '', 1, 'ous']] }
};
const amt = (n, u) => u ? `${n} ${u}` : `${n}`;
const cardOf = k => { const r = RECIPES[k]; return { title: `${r.name} per a ${r.of}`, of: r.of, rows: r.rows.map(([id, n, u, , w]) => [id, amt(n, u), n === 1 ? w.replace(/s$/, '') : w]) }; };
// the recipe k cooked for n people. The touches of each thing are counted in steps
function Cook(k, n, say, hint, yes, o = {}) {
  const r = RECIPES[k], f = n / r.of;
  return { t: 'put', place: 'bol', dish: k, people: n, card: cardOf(k), bins: r.rows.map(([id, , unit, step, name]) => ({ id, unit, step, name })), want: r.rows.map(([, a]) => a * f), start: r.rows.map(() => 0), fix: [], say, hint, yes, ...o };
}
const drops = (parts, k) => listOf(parts.map(([c, n]) => { const x = n * k; return `${x} ${x > 1 ? INKS[c].many : INKS[c].one}`; }));
// drops of ink in a proportion: parts [[ink, parts]...]; given [i, n] leaves n drops of ink i already in, total says how many in all
function Ink(parts, { given, total }, say, hint, yes, o = {}) {
  const sum = parts.reduce((s, [, n]) => s + n, 0), k = given ? given[1] / parts[given[0]][1] : total / sum;
  return { t: 'put', place: 'matras', parts, total: total || 0, times: k, bins: parts.map(([id]) => ({ id, unit: '', step: 1, name: INKS[id].many, ink: true })), want: parts.map(([, n]) => n * k), start: parts.map((_, i) => given && given[0] === i ? given[1] : 0), fix: given ? [given[0]] : [], say, hint, yes, ...o };
}
const ratio = parts => parts.map(([c, n]) => `<b>${n} ${n > 1 ? INKS[c].many : INKS[c].one}</b>`).join(' per cada ');

const Tank = (size, step, pct, say, o = {}) => ({ t: 'tank', size, step, pct, want: size * pct / 100, unit: 'ml', say, hint: pctHow(pct, size), yes: `El ${pct} % de ${size} ml són ${size * pct / 100} ml.`, ...o });
const Find = (sym, say, hint) => ({ t: 'find', ans: sym, say, hint: hint || `El seu número és el ${el(sym).z}: busca'l a la cantonada de cada casella.`, yes: `${cap(the(el(sym).name))}! ${el(sym).fact}` });
const Atom = (sym, n, say, o = {}) => { const e = el(sym); return { t: 'atom', sym, n: n ?? null, say, hint: n == null ? `${cap(the(e.name))} és el número ${e.z}: li calen ${e.z} protons.` : `${e.z} protons, i fins a massa ${e.z + n} en falten ${n}: aquests són els neutrons.`, yes: `Un àtom ${de(e.name)}! ${e.fact}`, ...o }; };
const need = (id, k) => listOf(MOLS[id].f.map(([s, n]) => `${n * k} ${de(el(s).name)}`));
const Mol = (id, count, tray, say, o = {}) => ({ t: 'mol', id, count, tray, say, hint: count > 1 ? `Cada molècula vol ${need(id, 1)}. Per fer-ne ${count}, multiplica per ${count}: ${need(id, count)}.` : `El número petit va amb la lletra del seu davant: ${need(id, 1)}.`, yes: `${count > 1 ? count + ' molècules' : 'Una molècula'} ${de(MOLS[id].name)}: ${need(id, count)}.`, ...o });
// a reaction: left and right are [molecule, how many the recipe takes]; given [i, n] fixes one of them, counted along left and then right
function React(left, right, given, say, o = {}) {
  const all = [...left, ...right], k = given[1] / all[given[0]][1], g = all[given[0]];
  return { t: 'react', left, right, given, times: k, want: all.map(([, n]) => n * k), say, hint: k === 1 ? 'Copia els números de la recepta: es fa una sola vegada.' : `La recepta vol ${g[1]} ${de(MOLS[g[0]].name)} i n'hi ha ${given[1]}: es fa ${k} vegades. Multiplica per ${k} tots els números.`,
    yes: k === 1 ? 'Els àtoms són els mateixos: només han canviat de parella.' : `La recepta s'ha fet ${k} vegades, i no s'ha perdut cap àtom.`, ...o };
}
const WATER = [[['H2', 2], ['O2', 1]], [['H2O', 2]]], AMMO = [[['N2', 1], ['H2', 3]], [['NH3', 2]]], BURN = [[['CH4', 1], ['O2', 2]], [['CO2', 1], ['H2O', 2]]], SALT = [[['Na', 2], ['Cl2', 1]], [['NaCl', 2]]];

/* ---------- 0 · Gerres i litres ---------- */
const VOLCA = { ves: 'gerra', cap: 1000, tick: 100, left: [[500, '½ l'], [1000, '1 l']], right: [] };
const A0 = [
  X('El volcà', 'volca', () => [
    Pour(VOLCA, 500, '#FF5A2A', 'Fem un volcà! <b>Mantén premut</b> per abocar vinagre fins a la ratlla groga.', 'Mantén el dit damunt del botó i deixa anar quan el líquid arribi a la ratlla.', 'Mig litre de vinagre. I ara, al volcà!', { mark: true, read: false, end: { show: 'volca', size: 0.6 } }),
    Pour(VOLCA, 1000, '#FF2A5A', 'Ara <b>1 litre</b> sencer: omple la gerra fins a dalt.', "Un litre és la gerra plena: la ratlla d'1 l.", 'Un litre: el doble que abans. Aparta\'t!', { mark: true, read: false, end: { show: 'volca', size: 1.25 } })
  ]),
  X('Deu gots fan un litre', 'gueiser', () => [
    Pour(BIG, 1000, LIQ[0], 'Un got fa <b>1 decilitre</b>. Aboca gots fins a fer <b>1 litre</b> i compta\'ls.', 'Cada got puja una ratlla. Continua fins a dalt.', '10 gots d\'1 dl omplen 1 l: 1 l = 10 dl.', { cup: GOT, unit: 'dl' }),
    Pour({ ves: 'got', cap: 100, tick: 10, left: [[100, '1 dl']], right: [] }, 100, LIQ[2], 'Ara, molt més petit: cada tub porta <b>10 mil·lilitres</b>. Omple el got d\'<b>1 decilitre</b>.', 'Cada tub puja una ratlla del got.', '10 tubs de 10 ml omplen 1 dl: 1 dl = 100 ml.', { cup: TUB, unit: 'ml' }),
    Num('Quants gots d\'<b>1 decilitre</b> omplen <b>1 litre</b>?', 10, 'Recorda la gerra: quants gots hi has abocat?', '1 l = 10 dl.', { pic: { k: 'jug', ...JUG, v: 1000, liq: LIQ[0] } })
  ]),
  X('Llegeix la gerra', 'galaxia', rnd => { const [a, b] = some([2, 3, 4, 6, 7, 8], 2, rnd); return [
    Pour(JUG, a * 100, LIQ[4], `Posa-hi <b>${a} decilitres</b>. Ara no hi ha ratlla groga: mira els números.`, "A l'esquerra hi ha els decilitres (dl). Busca-hi el número.", `${a} dl són ${a * 100} ml: mira els dos costats de la gerra.`),
    Pour(JUG, b * 100, LIQ[1], `Ara <b>${b * 100} mil·lilitres</b>.`, 'A la dreta hi ha els mil·lilitres (ml).', `${b * 100} ml són ${b} dl.`),
    Pour(JUG, 500, LIQ[3], 'I ara <b>mig litre</b>.', 'Mig litre és la meitat de la gerra.', 'Mig litre = 5 dl = 500 ml.')]; }),
  X('Tasses de 250', 'bombolles', () => [
    Pour({ ves: 'gerra', cap: 1000, tick: 250, left: [[500, '½ l'], [1000, '1 l']], right: [[250, '250'], [500, '500'], [750, '750'], [1000, '1000']] }, 1000, LIQ[5], 'Omple <b>1 litre</b> amb tasses de <b>250 ml</b>.', 'Cada tassa puja una ratlla.', '4 tasses de 250 ml fan 1 litre.', { cup: TASSA, unit: 'ml' }),
    Num('Hi ha <b>3 tasses</b> de 250 ml a la gerra. Quants ml són?', 750, '250 + 250 = 500. Hi falta una altra tassa.', '3 × 250 = 750 ml.', { unit: 'ml', pic: { k: 'jug', ves: 'gerra', cap: 1000, tick: 250, left: [], right: [], v: 750, liq: LIQ[5], hide: true } }),
    Pour(JML, 250, LIQ[0], 'Posa-hi <b>un quart de litre</b>.', 'Un quart de litre és una tassa: 250 ml. És entre el 200 i el 300.', 'Un quart de litre = 250 ml.')
  ]),
  X('Què queda?', 'gueiser', rnd => { const a = one([200, 300, 400], rnd), b = one([250, 350, 450], rnd); return [
    Pour(JML, 1000 - a, LIQ[2], `La gerra és plena: 1 litre de suc. Treu-ne <b>${a} ml</b>.`, `1 litre són 1000 ml. 1000 − ${a} = ${1000 - a}.`, `1000 − ${a} = ${1000 - a} ml.`, { start: 1000 }),
    Num(`Tenies 1 litre de llet i n'has begut <b>${b} ml</b>. Quants ml queden?`, 1000 - b, `1 litre són 1000 ml. Fes 1000 − ${b}.`, `1000 − ${b} = ${1000 - b} ml.`, { unit: 'ml', pic: { k: 'jug', ves: 'gerra', cap: 1000, tick: 100, left: [[1000, '1 l']], right: [], v: 1000, liq: '#F4F0E6' } }),
    Pour(JML, 750, LIQ[1], 'Hi ha 250 ml. Fes que n\'hi hagi <b>mig litre més</b>.', 'Mig litre són 500 ml. 250 + 500 = 750.', '250 + 500 = 750 ml.', { start: 250 })]; }),
  X('Litres i mil·lilitres', 'gueiser', rnd => { const n = one([2, 3, 4], rnd); return [
    Num(`Una ampolla gran fa <b>${n} litres</b>. Quants mil·lilitres són?`, n * 1000, `Cada litre són 1000 ml. ${n} × 1000.`, `${n} l = ${n * 1000} ml.`, { unit: 'ml', pic: { k: 'jugs', n, liq: LIQ[0] } }),
    Num('I <b>un litre i mig</b>, quants mil·lilitres són?', 1500, '1 litre són 1000 ml, i mig litre, 500 ml. Suma-ho.', '1000 + 500 = 1500 ml.', { unit: 'ml', pic: { k: 'jugs', n: 1.5, liq: LIQ[4] } }),
    Num('Amb <b>2 litres</b>, quantes ampolletes de <b>200 ml</b> omples?', 10, '2 litres són 2000 ml. Quantes vegades hi cap 200?', '2000 : 200 = 10 ampolletes.', { pic: { k: 'jugs', n: 2, liq: LIQ[3] } }),
    Num('A casa gasteu <b>750 ml</b> de llet cada dia. Quants ml són en <b>2 dies</b>?', 1500, 'El doble de 750: 700 + 700 i 50 + 50.', '750 × 2 = 1500 ml: un litre i mig.', { unit: 'ml', pic: { k: 'jugs', n: 0.75, liq: '#F4F0E6' } })]; })
];

/* ---------- 1 · La balança ---------- */
const DUELS = [[['sucre', 'el sucre', 1000, '1 kg'], ['pernil', 'el pernil', 750, '750 g']], [['formatge', 'el formatge', 600, '600 g'], ['pasta', 'els macarrons', 500, '½ kg']], [['poma', 'les pomes', 2000, '2 kg'], ['pinya', 'la pinya', 1500, '1500 g']], [['mantega', 'la mantega', 250, '¼ kg'], ['xoco', 'la xocolata', 300, '300 g']]];
const A1 = [
  X('El quilo', 'catapulta', () => [
    Weigh(thing('sucre'), [XOCO], 'El sucre pesa <b>1 quilo</b>. Posa rajoles de <b>100 grams</b> fins que la balança quedi recta.', 'Mentre baixi el costat del sucre, hi falten rajoles.', '10 rajoles de 100 g pesen 1 kg: 1 kg = 1000 g.'),
    Weigh(thing('xoco'), [P(10)], 'I una sola rajola? Equilibra-la amb peses de <b>10 grams</b>.', 'Mentre baixi el costat de la rajola, hi falten peses.', '10 peses de 10 g = 100 g.'),
    Num('Quants grams té <b>1 quilo</b>?', 1000, '10 rajoles de 100 g: 100, 200, 300... fins a 10 rajoles.', '1 kg = 1000 g.', { unit: 'g', pic: { k: 'scale', a: thing('sucre'), b: [[XOCO, 10]] } })
  ]),
  X('Mig quilo i quart', 'llamps', () => [
    Weigh(thing('pasta'), [XOCO], 'Els macarrons fan <b>mig quilo</b>. Quantes rajoles de 100 g pesen?', 'Mig quilo és la meitat de les 10 rajoles del quilo.', 'Mig quilo = 500 g.'),
    Weigh(thing('mantega'), [P(100), P(50)], 'La mantega fa <b>un quart de quilo</b>. Ara tens peses de dues mides.', 'Posa primer les de 100 g. Quan sobri pes, acaba amb la petita.', 'Un quart de quilo = 250 g.'),
    Weigh(thing('pesaKg'), [FORM], 'Quants formatges de <b>250 g</b> pesen com <b>1 quilo</b>?', '250 + 250 = 500, que és mig quilo.', '4 formatges de 250 g fan 1 kg.')
  ]),
  X('Pesa la fruita', 'catapulta', rnd => { const [a, b] = some([[160, 'poma', 'la poma'], [230, 'pera', 'la pera'], [340, 'taronja', 'la taronja'], [270, 'llimona', 'la llimona']], 2, rnd), c = one([650, 750, 850], rnd); return [
    ...[a, b].map(([g, id, the], i) => Weigh({ id, the, g, tag: '?' }, [P(100), P(50), P(10)], i ? `Ara, <b>${the}</b>. Quant pesa?` : `Quant pesa <b>${the}</b>? Troba-ho amb les peses.`, 'Comença per les peses grosses. Si la balança cau, treu-ne una i posa\'n de més petites.', `${cap(the)} pesa ${g} g.`)),
    Weigh({ id: 'pinya', the: 'la pinya', g: c, tag: '?' }, [P(500), P(100), P(50)], 'I la <b>pinya</b>?', 'Hi cap una pesa de 500 g? Prova-ho.', `La pinya pesa ${c} g.`)]; }),
  X('Quin pesa més?', 'llamps', rnd => some(DUELS, 3, rnd).map(([a, b]) => { const [x, y] = a[2] > b[2] ? [a, b] : [b, a]; return Pick('Què pesa més?', x[1], [a[1], b[1]], 'Passa-ho tot a grams: 1 kg són 1000 g, mig quilo són 500 g i un quart, 250 g.', `${cap(x[1])}: ${x[2]} g contra ${y[2]} g.`, { pic: { k: 'duel', a: { id: a[0], g: a[2], tag: a[3] }, b: { id: b[0], g: b[2], tag: b[3] } } }); })),
  X('Quants en calen?', 'catapulta', () => [
    Weigh(thing('pesaMig'), [IOG], 'Un iogurt pesa <b>125 g</b>. Quants iogurts pesen com <b>mig quilo</b>?', '125 + 125 = 250. I mig quilo són 500.', '4 iogurts de 125 g fan 500 g.'),
    Num('Quants iogurts de <b>125 g</b> fan <b>1 quilo</b>?', 8, '4 iogurts fan mig quilo. I un quilo són dos mitjos.', '8 iogurts fan 1 kg.', { pic: { k: 'scale', a: thing('pesaMig'), b: [[IOG, 4]] } }),
    Num('Les pomes pesen <b>1 kg</b> i el pernil, <b>750 g</b>. Quants grams més pesen les pomes?', 250, 'Passa el quilo a grams: 1000 − 750.', '1000 − 750 = 250 g.', { unit: 'g', pic: { k: 'scale', a: { id: 'poma', g: 1000, tag: '1 kg' }, b: [[{ id: 'pernil', g: 750, tag: '750 g' }, 1]] } })
  ]),
  X('El cistell', 'llamps', rnd => { const k = one([2, 3], rnd), g = one([500, 250], rnd), h = one([750, 250], rnd), tot = k * 1000 + g + h; return [
    Num(`Les pomes pesen <b>${k} kg</b>. Quants grams són?`, k * 1000, 'Cada quilo són 1000 g.', `${k} kg = ${k * 1000} g.`, { unit: 'g', pic: { k: 'scale', a: { id: 'poma', g: k * 1000, tag: `${k} kg` }, b: [] } }),
    Num(`Pomes, <b>${k} kg</b>. Peres, <b>${g} g</b>. Pinya, <b>${h} g</b>. Quants grams pesa tot?`, tot, `Primer tot en grams: ${k * 1000} + ${g} + ${h}.`, `${k * 1000} + ${g} + ${h} = ${tot} g.`, { unit: 'g', pic: { k: 'basket', things: ['poma', 'pera', 'pinya'], tags: [`${k} kg`, `${g} g`, `${h} g`] } }),
    Num(`La cistella aguanta <b>${k + 2} kg</b>. Quants grams hi pots posar encara?`, (k + 2) * 1000 - tot, `${k + 2} kg són ${(k + 2) * 1000} g. Resta-hi els ${tot} que ja hi ha.`, `${(k + 2) * 1000} − ${tot} = ${(k + 2) * 1000 - tot} g.`, { unit: 'g', pic: { k: 'basket', things: ['poma', 'pera', 'pinya'], tags: [`${tot} g`] } })]; })
];

/* ---------- 2 · La cuina ---------- */
const by = (k, n) => { const r = RECIPES[k], f = n / r.of; return r.rows.map(([, a, u, , w]) => u ? `${a * f} ${u} ${de(w)}` : `${a * f} ${w}`); };
const A2 = [
  X('Crepes', 'plat', () => [
    Cook('crepes', 2, 'Crepes per a <b>2 persones</b>. Posa al bol el que diu la recepta i tira de la palanca.', 'Copia la targeta: 1 ou, 100 ml de llet i 50 g de farina.', 'Crepes per a 2!'),
    Cook('crepes', 4, 'Ara sou <b>4</b>: el doble de persones. Quant cal de cada cosa?', `El doble de tot: ${listOf(by('crepes', 4))}.`, 'El doble de persones, el doble de tot.'),
    Cook('crepes', 6, 'I per a <b>6</b>?', `6 són 3 grups de 2. Fes la recepta 3 vegades: ${listOf(by('crepes', 6))}.`, '3 vegades la recepta.')
  ]),
  X('La meitat', 'plat', () => [
    Num('La recepta de macarrons és per a <b>4</b>, i avui sou <b>2</b>. Quants grams de macarrons calen?', 200, 'Per a la meitat de persones, la meitat: 400 : 2.', '400 : 2 = 200 g.', { unit: 'g', card: cardOf('pasta'), pic: { k: 'plates', dish: 'pasta', of: 4, n: 2 } }),
    Cook('pasta', 2, 'Doncs vinga: macarrons per a <b>2</b>.', `La meitat de tot: ${listOf(by('pasta', 2))}.`, 'La meitat de persones, la meitat de tot.'),
    Cook('pasta', 6, 'I si sou <b>6</b>? Són 4 i 2 més.', `Per a 4 i per a 2, sumats: ${listOf(by('pasta', 6))}.`, 'La recepta sencera i mitja recepta més.')
  ]),
  X('Quantes vegades?', 'plat', () => [
    Num('El batut és per a <b>2</b>, i sou <b>6</b>. Quantes vegades has de fer la recepta?', 3, 'Quants grups de 2 hi ha en 6?', '6 : 2 = 3 vegades.', { card: cardOf('batut'), pic: { k: 'plates', dish: 'batut', of: 2, n: 6 } }),
    Cook('batut', 6, 'Fes el batut per a <b>6</b>.', `Tot per 3: ${listOf(by('batut', 6))}.`, 'Tot multiplicat per 3.'),
    Num('Has fet servir <b>900 ml</b> de llet. Quants ml falten per a <b>1 litre</b>?', 100, '1 litre són 1000 ml.', '1000 − 900 = 100 ml.', { unit: 'ml', pic: { k: 'jug', ...JUG, v: 900, liq: '#F4F0E6' } })
  ]),
  X('De quatre a sis', 'plat', () => [
    Num('Truita per a <b>4</b>: 6 ous. I per a <b>2</b>?', 3, 'La meitat de 6.', 'La meitat de 6 són 3 ous.', { card: cardOf('truita'), pic: { k: 'plates', dish: 'truita', of: 4, n: 2 } }),
    Num('I quants grams de <b>patates</b>, per a <b>2</b>?', 300, 'La meitat de 600.', '600 : 2 = 300 g.', { unit: 'g', card: cardOf('truita'), pic: { k: 'plates', dish: 'truita', of: 4, n: 2 } }),
    Cook('truita', 6, 'Ara per a <b>6</b>: la de 4 i la de 2, juntes.', `Per a 4 i, a més, la meitat: ${listOf(by('truita', 6))}.`, '4 + 2 = 6: la recepta i mitja recepta més.')
  ]),
  X('La gran limonada', 'plat', () => [
    Num('La limonada és per a <b>4 gots</b> i en vols <b>12</b>. Quantes vegades fas la recepta?', 3, 'Quantes vegades hi cap 4 en 12?', '12 : 4 = 3 vegades.', { card: cardOf('limonada'), pic: { k: 'plates', dish: 'limonada', of: 4, n: 12 } }),
    Cook('limonada', 12, 'Fes limonada per a <b>12 gots</b>.', `Tot per 3: ${listOf(by('limonada', 12))}.`, 'Limonada per a tothom!'),
    Num('Hi ha <b>2400 ml</b> d\'aigua. Quants ml passen de <b>2 litres</b>?', 400, '2 litres són 2000 ml.', '2400 − 2000 = 400 ml.', { unit: 'ml', pic: { k: 'jugs', n: 2.4, liq: '#FFE45A' } })
  ]),
  X('El gran pastís', 'pastis', () => [
    Cook('pizza', 6, 'Primer, pizza per a <b>6</b>. La recepta és per a 4.', `La recepta de 4 i la meitat: ${listOf(by('pizza', 6))}.`, 'Pizza per a 6!'),
    Num('Un pastís porta <b>3 gots</b> de farina i <b>2</b> de sucre. Quants gots en fan <b>2 pastissos</b>, en total?', 10, 'Un pastís: 3 + 2 = 5 gots. I dos pastissos?', '(3 + 2) × 2 = 10 gots.', { card: cardOf('pastis'), pic: { k: 'plates', dish: 'pastis', of: 1, n: 2 } }),
    Cook('pastis', 12, 'La recepta és per a 6 i sou <b>12</b>. Fes el gran pastís!', `El doble de tot: ${listOf(by('pastis', 12))}.`, 'El pastís més gros de l\'estany!')
  ])
];

/* ---------- 3 · Tant per cent ---------- */
const layers = (...a) => a.map(([name, pct, color]) => ({ name, pct, color }));
const AIR = layers(['nitrogen', 78, '#3F8CFF'], ['oxigen', 21, '#FF5A6A'], ['altres gasos', null, '#B98CFF']);
const A3 = [
  X('La màquina d\'escuma', 'escuma', () => [
    Tank(100, 10, 50, '«Per cent» vol dir <b>de cada 100</b>. El dipòsit fa 100 ml: omple\'n el <b>50 %</b> i tira de la palanca.', { size3: 0.7 }),
    Tank(100, 25, 25, 'Ara el <b>25 %</b>: una quarta part.', { quarters: true }),
    Tank(100, 25, 75, 'I ara el <b>75 %</b>: tres quartes parts.', { quarters: true })
  ]),
  X('El 10 %', 'boira', rnd => { const [a, b] = some([50, 80, 200, 300], 2, rnd); return [
    Num(`El dipòsit fa <b>${a} ml</b> i té 10 parts iguals. Quant fa <b>una part</b>?`, a / 10, `Reparteix ${a} en 10 parts: ${a} : 10.`, `${a} : 10 = ${a / 10} ml. Això és el 10 %.`, { unit: 'ml', pic: { k: 'tank', size: a, v: 0, parts: 10 } }),
    Tank(a, a / 10, 10, `Omple el <b>10 %</b> de ${a} ml.`),
    Tank(b, b / 10, 20, `Ara el <b>20 %</b> de <b>${b} ml</b>.`),
    Tank(b, b / 10, 60, `I el <b>60 %</b> de ${b} ml.`)]; }),
  X('Dipòsits de tota mida', 'escuma', rnd => { const a = one([200, 300, 60], rnd), b = one([80, 40, 200], rnd), c = one([40, 80, 200], rnd); return [
    Tank(a, a / 10, 50, `Ara el dipòsit fa <b>${a} ml</b>. Posa-hi el <b>50 %</b>.`), Tank(b, b / 8, 25, `Aquest fa <b>${b} ml</b>. El <b>25 %</b>, si us plau.`), Tank(c, c / 8, 75, `L'últim fa <b>${c} ml</b>. El <b>75 %</b>!`)]; }),
  X('Quin tant per cent?', 'llamps', rnd => { const [a, b] = some([[200, 50, 25], [80, 40, 50], [300, 30, 10], [40, 30, 75], [50, 10, 20]], 2, rnd); return [
    ...[a, b].map(([size, v, p]) => Pick(`El dipòsit fa <b>${size} ml</b> i n'hi ha <b>${v}</b>. Quin tant per cent és ple?`, p, opts(p, [25, 50, 10, 75].filter(x => x !== p), rnd), p % 25 ? `El dipòsit té 10 parts de ${size / 10} ml, i cada una és el 10 %. Quantes n'hi ha de plenes?` : `El dipòsit té 4 parts de ${size / 4} ml, i cada una és el 25 %. Quantes n'hi ha de plenes?`, `${v} de ${size} és el ${p} %.`, { unit: '%', pic: { k: 'tank', size, v, parts: p % 25 ? 10 : 4 } })),
    Num('Hi ha <b>100 boles</b> i 30 són vermelles. Quin tant per cent són vermelles?', 30, '«Per cent» vol dir «de cada 100».', '30 de cada 100 = 30 %.', { unit: '%', pic: { k: 'hundred', n: 30 } })]; }),
  X('Fins a cent', 'boira', rnd => { const l = one([[72, 20], [65, 30], [80, 12]], rnd); return [
    Num(`Limonada: <b>${l[0]} %</b> d'aigua i <b>${l[1]} %</b> de suc. La resta és sucre. Quin tant per cent?`, 100 - l[0] - l[1], `Tot junt ha de fer 100. Suma ${l[0]} + ${l[1]} i mira què hi falta.`, `${l[0]} + ${l[1]} = ${l[0] + l[1]}, i fins a 100 en falten ${100 - l[0] - l[1]}.`, { unit: '%', pic: { k: 'tank', size: 100, layers: layers(['aigua', l[0], '#2FA8FF'], ['suc', l[1], '#FFE03A'], ['sucre', null, '#FF9AC8']) } }),
    Num('L\'aire és un <b>78 %</b> de nitrogen i un <b>21 %</b> d\'oxigen. Quin tant per cent queda per als altres gasos?', 1, '78 + 21 = 99.', '78 + 21 = 99, i fins a 100 en falta 1.', { unit: '%', pic: { k: 'tank', size: 100, layers: AIR } }),
    Num('Un nen pesa <b>30 kg</b> i el <b>60 %</b> és aigua. Quants quilos d\'aigua són?', 18, 'El 10 % de 30 són 3 kg. El 60 % és 6 vegades això.', '3 × 6 = 18 kg d\'aigua!', { unit: 'kg', pic: { k: 'tank', size: 30, v: 18, parts: 10, unit: 'kg', hide: true } })]; }),
  X('Pasta de dents d\'elefant', 'elefant', rnd => { const s = one([200, 400], rnd); return [
    Tank(s, s / 20, 5, `Sabó: el <b>5 %</b> de <b>${s} ml</b>. És la meitat del 10 %.`),
    Num(`El <b>10 %</b> de <b>250 ml</b>, quants ml són?`, 25, '250 : 10.', '250 : 10 = 25 ml.', { unit: 'ml', pic: { k: 'tank', size: 250, v: 25, parts: 10, hide: true } }),
    Num('La tassa fa <b>250 ml</b> i 25 són de cacau. Quants ml són de llet?', 225, 'Tot el que no és cacau és llet: 250 − 25.', '250 − 25 = 225 ml.', { unit: 'ml', pic: { k: 'tank', size: 250, layers: layers(['llet', 90, '#FFF4E2'], ['cacau', 10, '#8A4B2A']) } }),
    Tank(300, 15, 45, 'Aigua oxigenada: el <b>45 %</b> de <b>300 ml</b>. Va, que és l\'última!', { hint: 'El 10 % de 300 són 30. El 40 % són 4 × 30 = 120, i el 5 %, la meitat de 30: 15. Suma-ho.' })]; })
];

/* ---------- 4 · Colors i barreges ---------- */
const B = 'blau', G = 'groc', R = 'vermell';
const A4 = [
  X('Colors nous', 'galaxia', () => [
    Ink([[B, 1], [G, 1]], { given: [0, 3] }, `Hi ha 3 gotes blaves. Posa <b>1 groga per cada blava</b> i mira quin color surt.`, '3 blaves volen 3 grogues.', 'Blau i groc fan verd!'),
    Ink([[R, 1], [G, 1]], { given: [0, 4] }, `Ara 4 de vermelles. <b>1 groga per cada vermella</b>.`, '4 vermelles volen 4 grogues.', 'Vermell i groc fan taronja!'),
    Ink([[B, 1], [R, 1]], { given: [0, 5] }, 'I amb 5 de blaves, <b>1 vermella per cada blava</b>.', '5 blaves volen 5 vermelles.', 'Blau i vermell fan lila!')
  ]),
  X('Per cada una, dues', 'lava', rnd => { const a = one([2, 3], rnd), b = one([3, 4], rnd); return [
    Ink([[B, 1], [G, 2]], { given: [0, a] }, `La recepta: ${ratio([[B, 1], [G, 2]])}. Ja hi ha <b>${a} blaves</b>. Quantes grogues calen?`, `Cada blava vol 2 grogues: ${a} × 2 = ${a * 2}.`, `${a} × 2 = ${a * 2} grogues. Verd clar!`),
    Ink([[R, 1], [G, 3]], { given: [0, b] }, `Ara: ${ratio([[R, 1], [G, 3]])}. Hi ha <b>${b} vermelles</b>.`, `Cada vermella vol 3 grogues: ${b} × 3 = ${b * 3}.`, `${b} × 3 = ${b * 3} grogues.`),
    Ink([[R, 1], [B, 2]], { given: [1, 6] }, `Al revés: ${ratio([[R, 1], [B, 2]])}. Hi ha <b>6 blaves</b>. Quantes vermelles?`, 'Cada 2 blaves volen 1 vermella: quants grups de 2 hi ha en 6?', '6 : 2 = 3 vermelles.')]; }),
  X('Gotes en total', 'bombolles', rnd => { const a = one([6, 9, 12], rnd), b = one([10, 15], rnd); return [
    Ink([[B, 1], [G, 2]], { total: a }, `${cap(ratio([[B, 1], [G, 2]]))}. En vols <b>${a} gotes en total</b>.`, `Un grup són 1 + 2 = 3 gotes. En ${a} hi ha ${a / 3} grups.`, `${drops([[B, 1], [G, 2]], a / 3)}: ${a} gotes.`),
    Ink([[R, 1], [G, 3]], { total: 12 }, `${cap(ratio([[R, 1], [G, 3]]))}. <b>12 en total</b>.`, 'Un grup són 1 + 3 = 4 gotes. En 12 hi ha 3 grups.', `${drops([[R, 1], [G, 3]], 3)}: 12 gotes.`),
    Ink([[B, 2], [R, 3]], { total: b }, `${cap(ratio([[B, 2], [R, 3]]))}. <b>${b} en total</b>.`, `Un grup són 2 + 3 = 5 gotes. En ${b} hi ha ${b / 5} grups.`, `${drops([[B, 2], [R, 3]], b / 5)}: ${b} gotes.`)]; }),
  X('El suc concentrat', 'galaxia', rnd => { const a = one([50, 100, 200], rnd); return [
    Num(`L'ampolla diu: «<b>1 part</b> de suc i <b>4 parts</b> d'aigua». Amb <b>${a} ml</b> de suc, quants ml d'aigua hi poses?`, a * 4, `4 vegades ${a} ml.`, `${a} × 4 = ${a * 4} ml d'aigua.`, { unit: 'ml', pic: { k: 'parts', parts: [['suc', 1, '#FF7A1F'], ['aigua', 4, '#2FA8FF']], each: a } }),
    Num('Quants ml de beguda surten <b>en total</b>?', a * 5, `Suma el suc i l'aigua: ${a} + ${a * 4}.`, `${a} + ${a * 4} = ${a * 5} ml.`, { unit: 'ml', pic: { k: 'parts', parts: [['suc', 1, '#FF7A1F'], ['aigua', 4, '#2FA8FF']], each: a, sum: true } }),
    Num('Una trompeta de llautó: <b>2 parts</b> de coure i <b>1</b> de zinc. Pesa <b>900 g</b>. Quant pesa cada part?', 300, 'Hi ha 2 + 1 = 3 parts iguals. 900 : 3.', '900 : 3 = 300 g cada part.', { unit: 'g', pic: { k: 'parts', parts: [['coure', 2, '#E0743A'], ['zinc', 1, '#B8C8D8']] } })]; }),
  X('La torre de colors', 'torre', () => [
    Num('Poció: <b>3 parts</b> de blau i <b>2</b> de groc. En vols <b>50 ml</b>. Quants ml fa <b>cada part</b>?', 10, 'Hi ha 3 + 2 = 5 parts. 50 : 5.', '50 : 5 = 10 ml cada part.', { unit: 'ml', pic: { k: 'parts', parts: [['blau', 3, '#1E7BFF'], ['groc', 2, '#FFD21A']] } }),
    Num('Doncs quants ml de <b>blau</b> hi poses?', 30, '3 parts de 10 ml.', '3 × 10 = 30 ml de blau.', { unit: 'ml', pic: { k: 'parts', parts: [['blau', 3, '#1E7BFF'], ['groc', 2, '#FFD21A']], each: 10 } }),
    Num('I de <b>groc</b>?', 20, '2 parts de 10 ml.', '2 × 10 = 20 ml de groc.', { unit: 'ml', pic: { k: 'parts', parts: [['blau', 3, '#1E7BFF'], ['groc', 2, '#FFD21A']], each: 10 } })
  ]),
  X('La gran poció', 'lava', () => [
    Ink([[B, 1], [R, 3]], { total: 16 }, `${cap(ratio([[B, 1], [R, 3]]))}. <b>16 en total</b>.`, 'Un grup són 4 gotes. En 16 hi ha 4 grups.', `${drops([[B, 1], [R, 3]], 4)}: 16 gotes.`),
    Num('Mentre bull, de 20 gotes se n\'evapora el <b>20 %</b>. Quantes gotes se\'n van?', 4, 'El 10 % de 20 són 2. El 20 % és el doble.', 'El 20 % de 20 són 4 gotes.', { pic: { k: 'drops', n: 20, col: '#B46BFF' } }),
    Num('La poció fa <b>50 ml</b> i hi afegeixes un <b>10 %</b> de purpurina. Quants ml fa ara?', 55, 'El 10 % de 50 són 5. Suma-ho als 50.', '50 + 5 = 55 ml.', { unit: 'ml', pic: { k: 'jug', ves: 'got', cap: 100, tick: 10, left: [], right: [[50, '50'], [100, '100']], v: 50, liq: '#B46BFF' } })
  ])
];

/* ---------- 5 · Els elements ---------- */
const CLUES = [['Mg', 'Té <b>el doble de protons</b> que el carboni, que en té 6.', '6 × 2 = 12.'], ['Cu', 'És un metall amb <b>3 protons més</b> que el ferro, que en té 26.', '26 + 3 = 29.'], ['Si', 'Té <b>la meitat de 28</b> protons.', '28 : 2 = 14.'], ['Ca', 'Té <b>el doble de protons</b> que el neó, que en té 10.', '10 × 2 = 20.'], ['Sn', 'Té <b>50 protons</b>, i es diu com casa nostra!', 'Busca el número 50 a la fila de baix.'], ['P', 'Té <b>5 × 3</b> protons.', '5 × 3 = 15.'], ['O', 'Té <b>3 protons menys</b> que el sodi, que en té 11.', '11 − 3 = 8.']];
const A5 = [
  X('Flames de colors', 'focs', rnd => { const [a, b, c] = some(Object.keys(FLAMES), 3, rnd); return [
    { t: 'flame', free: true, ans: [], need: 4, say: 'Cada pot té la sal d\'un element. <b>Toca\'ls</b> i mira de quin color fan la flama!', hint: 'Prova\'n uns quants: cada un fa un color.', yes: 'Així saben els científics de què són fetes les estrelles: per la seva llum.' },
    { t: 'flame', ans: [a], say: `Quin element fa la flama <b>${FLAMES[a][0]}</b>?`, hint: `És ${the(el(a).name)}.`, yes: `${cap(the(el(a).name))} fa la flama ${FLAMES[a][0]}.` },
    { t: 'flame', ans: [b, c], fire: true, say: `Prepara un foc artificial <b>${FLAMES[b][2]}</b> i <b>${FLAMES[c][2]}</b>: tria els dos elements.`, hint: `Són ${the(el(b).name)} i ${the(el(c).name)}.`, yes: 'Els focs artificials porten aquests mateixos elements!' }]; }),
  X('La taula dels elements', 'llamps', rnd => { const [a, b] = some(['C', 'N', 'S', 'Fe', 'Al', 'K'], 2, rnd); return [
    Find('O', 'Tot és fet d\'elements. Troba l\'<b>oxigen</b>: el seu símbol és <b>O</b>.'),
    Find(a, `Troba ${the(el(a).name).replace(el(a).name, `<b>${el(a).name}</b>`)}. Símbol: <b>${a}</b>.`),
    Find(b, `Troba l'element <b>número ${el(b).z}</b>.`, 'El número és a la cantonada de cada casella, i van en ordre.')]; }),
  X('Fes un àtom', 'llamps', rnd => { const a = one(['C', 'B', 'N'], rnd); return [
    Atom('He', null, 'Un àtom té <b>protons</b> al mig. Dispara-hi <b>2 protons</b> i tindràs heli.'),
    Atom('Li', null, 'El número de protons decideix quin element és. Fes <b>liti</b>, el número <b>3</b>.'),
    Atom(a, null, `Ara fes <b>${el(a).name}</b>. Quin número és? Mira la taula.`, { wall: true })]; }),
  X('Detectiu d\'elements', 'focs', rnd => some(CLUES, 3, rnd).map(([s, say, h]) => Find(s, say, h))),
  X('Protons i neutrons', 'llamps', rnd => { const b = one([['C', 6], ['Be', 5], ['B', 6]], rnd); return [
    Atom('Li', 4, 'Al mig també hi ha <b>neutrons</b>. La massa és <b>protons + neutrons</b>. Fes liti (3 protons) de <b>massa 7</b>.'),
    Atom(b[0], b[1], `Fes <b>${el(b[0]).name}</b> (${el(b[0]).z} protons) de <b>massa ${el(b[0]).z + b[1]}</b>.`),
    Atom('O', 8, 'I l\'<b>oxigen</b> que respires: <b>massa 16</b>. És el número 8.')]; }),
  X('El fabricant d\'estrelles', 'focs', rnd => { const e = one([el('Na'), el('Al'), el('F')], rnd), n = neutronsOf(e.z); return [
    Num(`Un àtom ${de(e.name)} té <b>${e.z} protons</b> i <b>${n} neutrons</b>. Quina massa té?`, e.z + n, 'La massa és protons + neutrons.', `${e.z} + ${n} = ${e.z + n}.`, { pic: { k: 'atom', z: e.z, n } }),
    Num('El neó té <b>massa 20</b> i <b>10 protons</b>. Quants neutrons té?', 10, '20 − 10.', '20 − 10 = 10 neutrons.', { pic: { k: 'atom', z: 10, n: 10, hide: true } }),
    Num('Dos àtoms d\'hidrogen (<b>1 protó</b> cada un) i un d\'oxigen (<b>8 protons</b>). Quants protons hi ha en total?', 10, '1 + 1 + 8.', '1 + 1 + 8 = 10: una molècula d\'aigua!', { pic: { k: 'mols', id: 'H2O', n: 1 } })]; })
];

/* ---------- 6 · Molècules i reaccions ---------- */
const A6 = [
  X('L\'aigua', 'globus', () => [
    Mol('H2', 1, ['H', 'O'], 'Els àtoms s\'agafen i fan <b>molècules</b>. H<sub>2</sub> vol dir <b>2 d\'hidrogen</b> junts.'),
    Mol('H2O', 1, ['H', 'O'], 'L\'<b>aigua</b> és H<sub>2</sub>O. El 2 petit és de la H; la O no porta número: n\'hi ha 1.'),
    Mol('CO2', 1, ['C', 'O', 'H'], 'El gas que treus quan respires: <b>CO<sub>2</sub></b>.')
  ]),
  X('Fes-ne dues', 'boira', () => [
    Mol('CH4', 1, ['C', 'H', 'O'], 'El gas de la cuina és <b>CH<sub>4</sub></b>.'),
    Mol('H2O', 2, ['H', 'O'], 'Ara <b>dues</b> molècules d\'aigua, H<sub>2</sub>O.'),
    Mol('CO2', 3, ['C', 'O'], 'I <b>tres</b> de CO<sub>2</sub>. Pensa abans quants àtoms calen.')
  ]),
  X('Compta àtoms', 'bombolles', rnd => { const n = one([3, 4, 5], rnd), m = one([3, 4, 5, 6], rnd); return [
    Num(`En <b>${n} molècules</b> de CO<sub>2</sub>, quants àtoms d'<b>oxigen</b> hi ha?`, n * 2, 'Cada molècula té 2 boles vermelles.', `${n} × 2 = ${n * 2} d'oxigen.`, { pic: { k: 'mols', id: 'CO2', n } }),
    Num(`En <b>${m} molècules</b> d'aigua, quants àtoms hi ha <b>en total</b>?`, m * 3, 'Cada molècula d\'aigua té 3 àtoms.', `${m} × 3 = ${m * 3} àtoms.`, { pic: { k: 'mols', id: 'H2O', n: m } }),
    Num('El sucre de la fruita és <b>C<sub>6</sub>H<sub>12</sub>O<sub>6</sub></b>. Quants àtoms té la molècula?', 24, 'Suma els tres números petits.', '6 + 12 + 6 = 24 àtoms.', { pic: { k: 'glucose' } })]; }),
  X('Reaccions', 'globus', () => [
    React([['C', 1], ['O2', 1]], [['CO2', 1]], [0, 1], 'En una <b>reacció</b>, els àtoms canvien de parella. Posa el que diu la recepta i tira de la palanca.'),
    React(...WATER, [1, 1], 'Així es fa aigua: <b>2 d\'hidrogen per cada 1 d\'oxigen</b>. A la dreta, quanta aigua surt?'),
    React(...WATER, [1, 2], 'Ara hi ha <b>2 d\'oxigen</b>. Quant hidrogen cal, i quanta aigua surt?')
  ]),
  X('Més quantitat', 'cristalls', () => [
    React(...SALT, [0, 4], 'Un metall i un gas verd fan... <b>sal de cuina</b>! Hi ha <b>4 de sodi</b>.'),
    React(...AMMO, [0, 2], 'Amoníac: <b>1</b> de nitrogen i <b>3</b> d\'hidrogen. Hi ha <b>2 de nitrogen</b>.'),
    React(...BURN, [0, 2], 'El gas de la cuina crema. Hi ha <b>2 de metà</b>: què cal i què en surt?')
  ]),
  X('Res no es perd', 'motor', rnd => { const k = one([10, 8, 6], rnd); return [
    Num(`El combustible del coet: <b>2 d'hidrogen per cada 1 d'oxigen</b>. Amb <b>${k} d'oxigen</b>, quantes molècules d'hidrogen calen?`, k * 2, `El doble de ${k}.`, `${k} × 2 = ${k * 2} d'hidrogen.`, { pic: { k: 'eq', left: WATER[0], right: WATER[1] } }),
    Num('Hi ha <b>20 d\'hidrogen</b> i <b>20 d\'oxigen</b>. Quantes molècules d\'oxigen <b>sobren</b>?', 10, '20 d\'hidrogen volen 10 d\'oxigen, i en tens 20.', '20 − 10 = 10 que sobren.', { pic: { k: 'eq', left: WATER[0], right: WATER[1] } }),
    React(...WATER, [0, 6], 'Prova de motor! Hi ha <b>6 d\'hidrogen</b>.')]; })
];

/* ---------- the tables, the path and the flights ---------- */
export const PROJECTS = [
  { name: 'Gerres i litres', short: 'Gerres', what: 'Litres, decilitres i mil·lilitres.', color: '#18B4F0', levels: A0 },
  { name: 'La balança', short: 'Balança', what: 'Quilos i grams.', color: '#F0A92A', levels: A1 },
  { name: 'La cuina', short: 'Cuina', what: 'Receptes per a més o menys persones.', color: '#FF6A4D', levels: A2 },
  { name: 'Tant per cent', short: 'Tant per cent', what: 'La meitat, una quarta part, una desena part.', color: '#19C79A', levels: A3 },
  { name: 'Colors i barreges', short: 'Barreges', what: 'Una gota blava per cada dues grogues.', color: '#A062F5', levels: A4 },
  { name: 'Els elements', short: 'Elements', what: 'De què és fet tot.', color: '#F0468C', levels: A5 },
  { name: 'Molècules', short: 'Molècules', what: 'Àtoms que s\'agafen i canvien de parella.', color: '#4F7BFF', levels: A6 }
];
export const PER = 6, TOTAL = PROJECTS.length * PER;
// the order of all the experiments: table and number
export const PATH = ['00', '10', '40', '20', '01', '50', '30', '11', '02', '41', '60', '21', '12', '31', '51', '03', '32', '42', '22', '61', '13', '04', '52', '33', '23', '43', '14', '53', '62', '34', '05', '24', '44', '63', '54', '15', '35', '25', '64', '45', '55', '65'].map(s => [+s[0], +s[1]]);
const posOf = (a, n) => PATH.findIndex(([x, y]) => x === a && y === n), AHEAD = 5;
// Every experiment is a drop of fuel; fourteen fill the tank of the rocket, and it goes farther each time
export const TANK = 14;
export const FLIGHTS = [{ name: 'Els núvols', what: 'per sobre dels núvols', stars: 20 }, { name: "L'espai", what: 'fins a l\'espai', stars: 25 }, { name: 'La Lluna', what: 'fins a la Lluna', stars: 30 }];

/* ---------- the free workshop ---------- */
// what can go in the great flask, in the order it is won: k things are open with k = 6 + one for every three experiments
export const STUFF = [
  { id: 'aigua', name: 'Aigua', color: '#5CC8FF' }, { id: 'blau', name: 'Tint blau', color: '#1E6BFF' }, { id: 'groc', name: 'Tint groc', color: '#FFCF1A' }, { id: 'vermell', name: 'Tint vermell', color: '#FF2F45' },
  { id: 'vinagre', name: 'Vinagre', color: '#E8C98A' }, { id: 'bicarbonat', name: 'Bicarbonat', color: '#FFFFFF' }, { id: 'sabo', name: 'Sabó', color: '#8AF0D0' }, { id: 'oli', name: 'Oli', color: '#F2B21A' },
  { id: 'purpurina', name: 'Purpurina', color: '#FF8AE0' }, { id: 'gel', name: 'Gel sec', color: '#D8F0FF' }, { id: 'coure', name: 'Sal de coure', color: '#1FC8A0' }, { id: 'oxigenada', name: 'Aigua oxigenada', color: '#C8E8FF' },
  { id: 'llevat', name: 'Llevat', color: '#C89A5A' }, { id: 'col', name: 'Suc de col lila', color: '#7A3AC8' }, { id: 'sal', name: 'Sal', color: '#F2F6FF' }, { id: 'tonica', name: 'Tònica', color: '#E6F8FF' }
];
export const stuffOpen = p => Math.min(STUFF.length, 6 + Math.floor(done(p) / 3));
// What can be found out there: has(c) looks at how much of each thing there is (c), f whether it is on the fire, u the violet lamp. The
// first that is true and new is the one that happens
export const FINDS = [
  { id: 'verd', name: 'Verd', clue: 'Dos tints que fan el color de les granotes.', why: 'Blau i groc fan verd.', show: 'color', has: c => c.blau && c.groc && !c.vermell },
  { id: 'taronja', name: 'Taronja', clue: 'Dos tints que fan un color de fruita.', why: 'Vermell i groc fan taronja.', show: 'color', has: c => c.vermell && c.groc && !c.blau },
  { id: 'lila', name: 'Lila', clue: 'Dos tints que fan el color de la nit.', why: 'Blau i vermell fan lila.', show: 'color', has: c => c.vermell && c.blau && !c.groc },
  { id: 'dentifrici', name: "Pasta de dents d'elefant", clue: 'Aigua oxigenada, llevat i una cosa que fa escuma.', why: "El llevat fa que l'aigua oxigenada deixi anar oxigen de cop, i el sabó l'atrapa en bombolles.", show: 'elefant', has: c => c.oxigenada && c.llevat && c.sabo },
  { id: 'volcaSabo', name: 'Volcà escumós', clue: 'El volcà, però amb sabó.', why: 'El sabó atrapa el gas i fa molta més escuma.', show: 'escuma', has: c => c.vinagre && c.bicarbonat && c.sabo },
  { id: 'volca', name: 'Volcà', clue: 'Vinagre i una pols blanca.', why: 'El vinagre i el bicarbonat fan un gas, el CO₂, que surt disparat.', show: 'volca', has: c => c.vinagre && c.bicarbonat },
  { id: 'bombolles', name: 'Bombolles de boira', clue: 'Gel sec, aigua i sabó.', why: 'La boira queda tancada dins de les bombolles.', show: 'bombolles', has: c => c.gel && c.aigua && c.sabo },
  { id: 'lava', name: 'Làmpada de lava', clue: 'Aigua, oli i alguna cosa que faci bombolles.', why: "L'aigua i l'oli no es barregen, i el gas fa pujar boles de color.", show: 'lava', has: c => c.aigua && c.oli && (c.gel || c.bicarbonat && c.vinagre) },
  { id: 'boira', name: 'Boira', clue: 'Una cosa molt freda dins l\'aigua.', why: 'El gel sec és CO₂ congelat a 78 graus sota zero. No es fon: es torna gas directament.', show: 'boira', has: c => c.gel && c.aigua },
  { id: 'torre', name: 'Torre de capes', clue: 'Dos líquids que no es volen barrejar.', why: "L'oli sura perquè pesa menys que l'aigua.", show: 'torre', has: c => c.aigua && c.oli },
  { id: 'flama', name: 'Foc verd', clue: 'Una sal verda i el foc encès.', why: 'El coure fa la flama verda, com als focs artificials.', show: 'focs', has: (c, f) => c.coure && f },
  { id: 'colRosa', name: 'Poció rosa', clue: 'Suc de col lila i una cosa àcida.', why: 'El suc de col canvia de color amb els àcids, com el vinagre.', show: 'color', has: c => c.col && c.vinagre && !c.bicarbonat },
  { id: 'colVerda', name: 'Poció verd blau', clue: 'Suc de col lila i pols blanca.', why: 'Amb una base, com el bicarbonat, el suc de col es torna verd blau.', show: 'color', has: c => c.col && c.bicarbonat && !c.vinagre },
  { id: 'cristalls', name: 'Cristalls', clue: "Molta sal (3 vegades), aigua i foc.", why: "L'aigua calenta desfà més sal. Quan es refreda, la sal que sobra fa cristalls.", show: 'cristalls', has: (c, f) => c.sal >= 3 && c.aigua && f },
  { id: 'galaxia', name: 'Galàxia', clue: 'Aigua, tint blau i una cosa que brilla.', why: 'La purpurina fa visibles els remolins de l\'aigua.', show: 'galaxia', has: c => c.aigua && c.blau && c.purpurina },
  { id: 'fantasma', name: 'Llum fantasma', clue: 'Una beguda i la llum negra.', why: 'La quinina de la tònica torna la llum ultraviolada en llum blava.', show: 'neo', has: (c, f, u) => c.tonica && u }
];

/* ---------- the progress ---------- */
// What is saved: { so, m[42] stars of each experiment, vols flights done, estels the most stars caught in each flight, desc[16] things found
// out in the workshop }. The game before this one kept ninety levels in lv, and the first of all seventy in stars, in another order (OLD): a
// save with no m takes from them as many experiments of each table as it had levels done, in proportion. All that is carried along untouched
const OLD = [4, 5, 1, 2, 3, 6, 7], FROM = [[8, 0], [8, 0], [1], [2], [3], [4], [5, 6]], KEEP = ['lv', 'stars', 'piscina', 'exams', 'fulls'];
export function clean(d) {
  const o = d && typeof d === 'object' && !Array.isArray(d) ? d : {}, A = (a, n, f) => Array.from({ length: n }, (_, i) => f(Array.isArray(a) ? a[i] : undefined, i));
  let m = A(o.m, TOTAL, x => within(x, 0, 3));
  if (!Array.isArray(o.m) && (Array.isArray(o.lv) || Array.isArray(o.stars))) {
    const lv = A(o.lv, 90, x => within(x, 0, 3)), st = A(o.stars, 70, x => within(x, 0, 3));
    OLD.forEach((p, i) => { for (let k = 0; k < 10; k++) lv[p * 10 + k] = Math.max(lv[p * 10 + k], st[i * 10 + k]); });
    m = FROM.flatMap(ps => { const got = ps.reduce((s, p) => s + lv.slice(p * 10, p * 10 + 10).filter(Boolean).length, 0), k = Math.floor(got * PER / (ps.length * 10)); return A(null, PER, (_, n) => n < k ? 2 : 0); });
  }
  const out = { so: o.so !== false, m, vols: within(o.vols, 0, FLIGHTS.length), estels: A(o.estels, FLIGHTS.length, (x, i) => within(x, 0, FLIGHTS[i].stars)), desc: A(o.desc, FINDS.length, x => x === true) };
  // a flight that has flown was full: a copy merged with an older one never flies again by itself
  for (const k of KEEP) if (o[k] !== undefined && o[k] !== null) out[k] = o[k];
  return out;
}
export const done = p => p.m.filter(Boolean).length;
export const isDone = (p, a, n) => p.m[a * PER + n] > 0;
export const stepsOf = (p, a) => p.m.slice(a * PER, a * PER + PER).filter(Boolean).length;
export const opened = p => PROJECTS.filter((_, a) => isOpen(p, a, 0)).length;
export const next = p => PATH.find(([a, n]) => !isDone(p, a, n)) || null;
const front = p => { const i = PATH.findIndex(([a, n]) => !isDone(p, a, n)); return i < 0 ? PATH.length : i; };
export const isOpen = (p, a, n) => isDone(p, a, n) || (n === 0 ? posOf(a, 0) <= front(p) : isDone(p, a, n - 1) && posOf(a, n) <= front(p) + AHEAD);
// the experiment a table offers: its first one not done, or null when it is all done or still shut
export const offer = (p, a) => { const n = p.m.slice(a * PER, a * PER + PER).findIndex(x => !x); return n >= 0 && isOpen(p, a, n) ? n : null; };
export const starsFor = slips => slips === 0 ? 3 : slips <= 2 ? 2 : 1;
// the fuel in the tank, from 0 to TANK, and the flight it is for: the one after the last flown
export const fuel = p => p.vols >= FLIGHTS.length ? TANK : Math.min(TANK, Math.max(0, done(p) - p.vols * TANK));
export const canFly = p => p.vols < FLIGHTS.length && fuel(p) >= TANK;
// An experiment done with its slips: a new progress, { prog, n stars, first, stuff: the thing it opens in the workshop, fly: the tank is full now }
export function missionIn(p, a, n, slips) {
  const i = a * PER + n, s = starsFor(slips), first = !p.m[i], m = p.m.slice(); m[i] = Math.max(m[i], s);
  const prog = { ...p, m }, k = stuffOpen(p);
  return { prog, n: s, first, stuff: stuffOpen(prog) > k ? STUFF[k] : null, fly: canFly(prog) && !canFly(p) };
}
// a flight done with the stars caught
export function flightIn(p, i, stars) { const estels = p.estels.slice(); estels[i] = Math.max(estels[i], within(stars, 0, FLIGHTS[i].stars)); return { ...p, vols: Math.max(p.vols, i + 1), estels }; }
// what the flask of the workshop does now: the first thing of FINDS that is true, and has not happened yet with this flask (did, a set of ids)
export const findOf = (c, f, u, did) => FINDS.findIndex(x => !did.has(x.id) && !!x.has(c, f, u));
export function foundIn(p, i) { const desc = p.desc.slice(), first = !desc[i]; desc[i] = true; return { prog: { ...p, desc }, first }; }
