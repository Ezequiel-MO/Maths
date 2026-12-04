import { at, shuffle } from '../../shared/curs.js';
import { W, an, plural, numWord, PEOPLE, YESNO } from './content.js';
// Circle 4 of «L'estany parla anglès», «El robot aprèn anglès»: the robot of «El robot dels pronoms febles» comes to Ràdio Granota and,
// as in its workshop, it only understands sentences that are well built. Not words but how English puts them together: «it» and
// «them» (no masculine or feminine), «a» and «an», orders («Give me the apple!», «Give it to me!»), the colour in front of the
// thing, the one who does it always said («It is sunny.»), am, is and are, has got, and questions that put the verb in front
// («Is it a cat? Yes, it is.»). Each project climbs as the robot's do: drawers first (watch and sort), then choose the sentence,
// touch what it means, build it out of words and write the word that is missing. Every level has a rule (say) and every wrong
// answer says why, in Catalan. The rounds are items for ask() in main.js: 'sort', 'pick', 'build' and 'gap'. Chance enters only
// through r; it must keep importing from Node.

const pick = (r, a) => a[at(a.length, r)];
const mix = (r, a) => shuffle(a.slice(), r);
const draw = (r, pool, n, not = []) => mix(r, pool.filter(x => !not.includes(x))).slice(0, n);
const cap = s => s[0].toUpperCase() + s.slice(1);
const low = s => s[0].toLowerCase() + s.slice(1);

/* ---------- what each kind of item says to do: in English, and in Catalan underneath ---------- */
export const RSAYS = {
  sort: ['Put each card in its drawer.', 'Posa cada targeta al seu calaix.'],
  pick: ['Choose the sentence the robot understands.', 'Tria la frase que el robot entén.'],
  touch: ['Read and choose the picture.', 'Llegeix i toca el dibuix.'],
  build: ['Put the words in order.', 'Posa les paraules en ordre.'],
  gap: ['Write the missing word.', 'Escriu la paraula que falta.'],
  answer: ['Read and choose the answer.', 'Llegeix i tria la resposta.']
};
const ask = (kind, o = {}) => ({ en: RSAYS[kind][0], ca: RSAYS[kind][1], robot: true, ...o });

/* ---------- the things the robot can give ---------- */
// The album word and its name in Catalan, singular and plural: in English they all are «it» or «them», whatever their article
const CA = {
  apple: ['la poma', 'les pomes'], banana: ['el plàtan', 'els plàtans'], orangef: ['la taronja', 'les taronges'], egg: ["l'ou", 'els ous'],
  cake: ['el pastís', 'els pastissos'], biscuit: ['la galeta', 'les galetes'], carrot: ['la pastanaga', 'les pastanagues'], book: ['el llibre', 'els llibres'],
  pencil: ['el llapis', 'els llapis'], ruler: ['el regle', 'els regles'], schoolbag: ['la motxilla', 'les motxilles'], clock: ['el rellotge', 'els rellotges'],
  camera: ['la càmera', 'les càmeres'], teddy: ["l'ós de peluix", 'els óssos de peluix'], car: ['el cotxe', 'els cotxes'], boat: ['el vaixell', 'els vaixells'],
  bike: ['la bicicleta', 'les bicicletes'], rocket: ['el coet', 'els coets'], star: ["l'estrella", 'les estrelles'], hat: ['el barret', 'els barrets'],
  cap: ['la gorra', 'les gorres'], sandwich: ["l'entrepà", 'els entrepans'], tomato: ['el tomàquet', 'els tomàquets'], icecream: ['el gelat', 'els gelats'],
  // one thing (or a pair) with a plural name, like «les tisores»
  scissors: [null, 'les tisores'], trousers: [null, 'els pantalons'], glasses: [null, 'les ulleres'], socks: [null, 'els mitjons'],
  gloves: [null, 'els guants'], trainers: [null, 'les bambes']
};
const ONE = Object.keys(CA).filter(k => CA[k][0]), PAIRS = Object.keys(CA).filter(k => !CA[k][0]);
// A thing: k its album word, many when there are several, pair when it is one thing with a plural name. pic shows how many (three
// for a plural); w is the English word as it is said, ca the Catalan with its article; it is «it» or «them»
export function thing(k, many = false) {
  const pair = !CA[k][0], m = many || pair;
  return { k, pair, many: m, pic: m && !pair ? W[k].pic.repeat(3) : W[k].pic, w: m && !pair ? plural(W[k].word) : W[k].word, ca: CA[k][m ? 1 : 0], it: m ? 'them' : 'it' };
}
const the = T => 'the ' + T.w;
const fem = T => /^(la|les) /.test(T.ca) || T.k === 'star';
// «un ou», «una poma»: the thing in Catalan with no article in particular
const una = k => (/^la /.test(CA[k][0]) || k === 'star' ? 'una ' : 'un ') + CA[k][0].replace(/^(el|la) |^l'/, '');
// why a thing is «it» or «them»
const whyIt = T => T.pair ? `«${cap(the(T))}» és una sola cosa, però el nom és plural, com «${T.ca}»: «them».` : T.many ? `«${cap(the(T))}» són moltes coses: «them».` : `«${cap(the(T))}» és una sola cosa: «it». Tant és que en català sigui «${T.ca.split(' ')[0]}».`;

/* ---------- the orders ---------- */
const VERBS = ['Give', 'Pass', 'Bring', 'Show'];
const naming = (V, T) => `${V} me ${the(T)}!`;
const asking = (V, T) => `${V} ${T.it} to me!`;
// what the frog asks for, in Catalan: with the name of the thing or without it
const taskOf = (T, named) => named ? `Demana ${T.ca} al robot dient-ne el nom.` : `Demana ${T.ca} al robot sense dir-ne el nom.`;
// The order and two wrong ones, each wrong one with why it is wrong. named: the order says the name of the thing
function orders(r, V, T, named) {
  const right = named ? naming(V, T) : asking(V, T), other = T.it === 'it' ? 'them' : 'it';
  const wrong = named ? [
    [`${V} ${the(T)} me!`, `Primer va a qui (me) i després què (${the(T)}): «${right}»`],
    [`Me ${low(V)} ${the(T)}!`, `Una ordre comença pel verb: «${right}»`],
    [`${V} to me ${the(T)}!`, `Dient el nom de la cosa no hi va «to»: «${right}»`],
    [asking(V, T), `Aquí has de dir el nom de la cosa: «${right}»`]
  ] : [
    [`${V} ${other} to me!`, whyIt(T)],
    [`${V} to me ${T.it}!`, `«${cap(T.it)}» va just darrere del verb, i després «to me»: «${right}»`],
    [naming(V, T), `Aquí no has de dir el nom: al seu lloc hi va «${T.it}». «${right}»`]
  ];
  return { right, wrong: draw(r, wrong, 2) };
}
// a sentence to choose among three, each wrong one with its why
function choose(r, kind, right, wrong, o = {}) {
  const opts = mix(r, [[right, ''], ...wrong]);
  return ask(kind, { k: 'pick', opts: opts.map(([t]) => ({ t })), ok: opts.findIndex(([t]) => t === right), whys: opts.map(([, w]) => w), learn: right, word: null, voice: true, ...o });
}
// a sentence to build out of its words and a few more that do not go; whys says why each of those does not go, early what to say
// when a word that goes later is touched first
function build(r, s, bad = [], o = {}) {
  const mark = s.slice(-1), words = s.slice(0, -1).split(' ');
  const extra = bad.filter(([b]) => !words.includes(b));
  return ask('build', { k: 'build', words, tiles: mix(r, [...words, ...extra.map(([b]) => b)]), mark, whys: Object.fromEntries(extra), learn: s, word: null, voice: true, ...o });
}
// A word to write in a gap: before and after are the sentence around it; whys says why some wrong words are wrong, no why any other is.
// The keys are the letters of the answer and of the words it can be confused with
function gap(r, before, answer, after, whys = {}, no = '', o = {}) {
  const letters = [...new Set([...answer.toLowerCase(), ...Object.keys(whys).join('').toLowerCase()])].filter(c => c !== ' ').sort();
  return ask('gap', { k: 'gap', before, answer, after, keys: letters, whys, no, learn: `${before ? before + ' ' : ''}${before ? answer : cap(answer)}${/^[!?.]/.test(after) ? '' : ' '}${after}`.trim(), word: null, voice: true, ...o });
}
// a sort: cards { pic, t, ca, bin, no } to put in the drawers bins [{ key, label }]
const sort = (bins, cards, o = {}) => ask('sort', { k: 'sort', bins, cards, learn: null, word: null, ...o });

/* ---------- project 8 · «Give it to me!»: it and them, a and an, orders, the colour in front ---------- */
const VOWEL = ['apple', 'egg', 'orangef', 'icecream'];
const COL = { red: ['vermell', 'vermella'], blue: ['blau', 'blava'], green: ['verd', 'verda'], yellow: ['groc', 'groga'], black: ['negre', 'negra'], white: ['blanc', 'blanca'], pink: ['rosa', 'rosa'] };
const COLOURED = ['car', 'bike', 'hat', 'cap', 'book', 'schoolbag', 'boat', 'rocket'];
const itCard = T => ({ pic: T.pic, t: the(T), ca: T.ca, bin: T.it, no: whyIt(T) });
const IT = [{ key: 'it', label: 'it' }, { key: 'them', label: 'them' }];
// n things, about half of them many; pairs: how many of them have a plural name
function things(r, n, pairs = 0) {
  const one = draw(r, ONE, n - pairs).map((k, i) => thing(k, i % 2 === 1));
  return mix(r, [...one, ...draw(r, PAIRS, pairs).map(k => thing(k))]);
}
function aCard(k) {
  const w = W[k].word, a = an(w).split(' ')[0];
  return { pic: W[k].pic, t: `… ${w}`, ca: CA[k] ? CA[k][0] : '', bin: a, no: a === 'an' ? `«${cap(w)}» comença amb so de vocal: «an ${w}».` : `«${cap(w)}» no comença amb vocal: «a ${w}».` };
}
// read an order and touch what the robot will give: only one of the three pictures fits it
function touchOrder(r, V) {
  const named = r() < 0.5, T = thing(pick(r, ONE), r() < 0.5);
  if (named) {
    const twin = thing(T.k, !T.many), other = thing(pick(r, ONE.filter(k => k !== T.k)), T.many);
    const opts = mix(r, [T, twin, other]), right = naming(V, T);
    return ask('touch', { k: 'pick', bare: true, show: right, opts: opts.map(x => ({ pic: x.pic, word: the(x) })), ok: opts.indexOf(T), learn: right, word: T.k, voice: true,
      whys: opts.map(x => x === T ? '' : x === twin ? `Mira el final: «${T.w}» ${T.many ? 'amb -s són moltes' : 'sense -s és una'}.` : `L'ordre demana «${the(T)}».`) });
  }
  const others = draw(r, ONE, 2, [T.k]).map(k => thing(k, !T.many)), opts = mix(r, [T, ...others]), right = asking(V, T);
  return ask('touch', { k: 'pick', bare: true, show: right, opts: opts.map(x => ({ pic: x.pic, word: the(x) })), ok: opts.indexOf(T), learn: `${right} (${the(T)})`, word: T.k, voice: true,
    whys: opts.map(x => x === T ? '' : `«${cap(T.it)}» vol dir ${T.it === 'it' ? 'una sola cosa' : 'moltes coses'}.`) });
}
function pickOrder(r, V, named, T = thing(pick(r, ONE), r() < 0.5)) {
  const { right, wrong } = orders(r, V, T, named);
  return choose(r, 'pick', right, wrong, { task: taskOf(T, named), big: T.pic, word: T.k });
}
function buildOrder(r, V, named, T = thing(pick(r, ONE), r() < 0.5)) {
  const s = named ? naming(V, T) : asking(V, T), other = T.it === 'it' ? 'them' : 'it';
  const bad = named ? [['to', `Dient el nom de la cosa no hi va «to»: «${s}»`]] : [[other, whyIt(T)]];
  return build(r, s, bad, { task: taskOf(T, named), big: T.pic, word: T.k });
}
function colourOrder(r, V, asPick = false) {
  const k = pick(r, COLOURED), c = pick(r, Object.keys(COL)), T = thing(k), ca = `${T.ca} ${COL[c][fem(T) ? 1 : 0]}`, s = `${V} me the ${c} ${T.w}!`;
  const o = { task: `Demana ${ca} al robot.`, big: T.pic, word: c };
  const early = `En anglès el color va davant de la cosa: «the ${c} ${T.w}». Al revés que en català, «${ca}»!`;
  if (asPick) return choose(r, 'pick', s, [[`${V} me the ${T.w} ${c}!`, early], [`${V} me ${c} the ${T.w}!`, `«The» va al davant de tot: «the ${c} ${T.w}».`]], o);
  return build(r, s, [], { ...o, early });
}
function gapIt(r, V) {
  const T = thing(pick(r, [...ONE, ...PAIRS]), r() < 0.5), other = T.it === 'it' ? 'them' : 'it';
  return gap(r, V, T.it, 'to me!', { [other]: whyIt(T) }, whyIt(T), { task: taskOf(T, false), big: T.pic, word: T.k });
}
function gapA(r, V) {
  const k = pick(r, r() < 0.5 ? VOWEL : ONE.filter(x => !VOWEL.includes(x))), w = W[k].word, a = an(w).split(' ')[0], o = a === 'an' ? 'a' : 'an';
  const why = aCard(k).no;
  return gap(r, `${V} me`, a, `${w}!`, { [o]: why, the: `Aquí el robot pot donar-ne qualsevol: «${a} ${w}», no «the ${w}».` }, why, { task: `Demana ${una(k)} al robot, qualsevol.`, big: W[k].pic, word: k });
}
const P8 = [
  (r) => ({ say: "El robot de l'estany ha vingut a Ràdio Granota a aprendre anglès! Primer, endreça: una sola cosa és «it» i moltes són «them». En anglès tant és que en català sigui «el» o «la».",
    items: [sort(IT, things(r, 4).map(itCard)), sort(IT, things(r, 4).map(itCard))] }),
  (r) => ({ say: "Abans de demanar coses: «a» o «an»? Davant d'una paraula que comença amb so de vocal, «an»: an apple, an egg. Si no, «a»: a book.",
    items: [0, 1].map(() => sort([{ key: 'a', label: 'a' }, { key: 'an', label: 'an' }], mix(r, [...draw(r, VOWEL, 2), ...draw(r, ONE.filter(k => !VOWEL.includes(k)), 2)]).map(aCard))) }),
  (r) => ({ say: "Compte! Unes tisores són una sola cosa, però «scissors» és plural, com «les tisores»: «them». Passa el mateix amb trousers i glasses.",
    items: [sort(IT, things(r, 4, 2).map(itCard)), sort(IT, things(r, 4, 2).map(itCard))] }),
  (r) => ({ say: "Ara demanes coses al robot. Dient el nom, l'ordre és: el verb, «me» i la cosa. «Give me the apple!»",
    items: Array.from({ length: 5 }, (_, i) => pickOrder(r, i < 3 ? 'Give' : pick(r, VERBS), true)) }),
  (r) => ({ say: "Sense dir el nom: «it» o «them» just darrere del verb, i després «to me». «Give it to me!», «Give them to me!»",
    items: Array.from({ length: 5 }, (_, i) => pickOrder(r, i < 3 ? 'Give' : pick(r, VERBS), false, i === 4 ? thing(pick(r, PAIRS)) : undefined)) }),
  (r) => ({ say: "Al revés: llegeix l'ordre i toca què donarà el robot.", items: Array.from({ length: 6 }, () => touchOrder(r, pick(r, VERBS))) }),
  (r) => ({ say: "Munta l'ordre paraula per paraula. Compte, que hi ha una paraula que sobra!", items: Array.from({ length: 5 }, (_, i) => buildOrder(r, pick(r, VERBS), i % 2 === 0)) }),
  (r) => ({ say: "En anglès el color va davant de la cosa: «the red car», el cotxe vermell. Al revés que en català!",
    items: mix(r, [...Array.from({ length: 3 }, () => colourOrder(r, pick(r, VERBS))), colourOrder(r, 'Give', true), colourOrder(r, 'Pass', true)]) }),
  (r) => ({ say: "Ara escrius tu la paraula que falta: «it» o «them», «a» o «an».", items: mix(r, [gapIt(r, 'Give'), gapIt(r, pick(r, VERBS)), gapIt(r, pick(r, VERBS)), gapA(r, 'Give'), gapA(r, pick(r, VERBS))]) }),
  (r) => ({ say: "L'última missió: el robot prepara un pícnic. Totes les ordres ben fetes!", items: [
    pickOrder(r, 'Bring', true, thing(pick(r, ['sandwich', 'cake', 'apple', 'banana']), true)), buildOrder(r, 'Pass', false, thing(pick(r, ['tomato', 'carrot', 'biscuit']), true)),
    touchOrder(r, 'Give'), colourOrder(r, 'Bring'), gapIt(r, 'Pass'), gapA(r, 'Give')] })
];

/* ---------- project 9 · «She is happy»: he, she, it, they, always said, and am, is, are, has got ---------- */
const BOYS = PEOPLE.filter(p => p[1] === 'he').map(p => p[0]), GIRLS = PEOPLE.filter(p => p[1] === 'she').map(p => p[0]);
const PETS = ['dog', 'cat', 'rabbit', 'horse', 'duck', 'bird'];
const FEEL = ['happy', 'sad', 'tired', 'hungry', 'angry', 'scared'];
// how Catalan says it with nobody in front
const CAFEEL = { happy: 'Està content', sad: 'Està trist', tired: 'Està cansat', hungry: 'Té gana', angry: 'Està enfadat', scared: 'Té por' };
const PRO = { he: '👦', she: '👧', it: '🐶', they: '👦👧' };
const WHO = { he: 'un nen o un home: «he»', she: 'una nena o una dona: «she»', it: 'un animal o una cosa (com el robot!): «it»', they: 'més d\'un: «they»' };
const BE = { I: 'am', he: 'is', she: 'is', it: 'is', you: 'are', we: 'are', they: 'are' };
// Somebody or something: t how it is named, p its pronoun, pic its drawing
function someone(r, p) {
  if (p === 'he') return pick(r, [{ t: pick(r, BOYS), pic: '👦' }, { t: 'my dad', pic: '👨' }, { t: 'my grandad', pic: '👴' }, { t: 'my brother', pic: '👦' }]);
  if (p === 'she') return pick(r, [{ t: pick(r, GIRLS), pic: '👧' }, { t: 'my mum', pic: '👩' }, { t: 'my grandma', pic: '👵' }, { t: 'my sister', pic: '👧' }]);
  if (p === 'it') return pick(r, [...PETS.map(k => ({ t: 'the ' + W[k].word, pic: W[k].pic })), { t: 'the robot', pic: '🤖' }]);
  const [a, b] = [pick(r, BOYS), pick(r, GIRLS)], k = pick(r, PETS);
  return pick(r, [{ t: `${a} and ${b}`, pic: '👦👧' }, { t: 'the ' + plural(W[k].word), pic: W[k].pic.repeat(3) }, { t: 'my mum and dad', pic: '👩👨' }]);
}
const who = (r, p) => ({ ...someone(r, p), p });
const proCard = r => p => { const s = who(r, p); return { pic: s.pic, t: s.t, bin: p, no: `«${cap(s.t)}»: ${WHO[p]}.` }; };
const beCard = s => ({ pic: s.pic || '', t: s.t, bin: s.be, no: s.why });
const BEWHY = { am: 'Amb «I», sempre «am»: I am.', is: 'Amb he, she, it (o una sola persona o cosa), «is».', are: 'Amb you, we, they (o més d\'un), «are».' };
function beSubjects(r, n) {
  const fixed = ['I', 'you', 'he', 'she', 'it', 'we', 'they'].map(t => ({ t, be: BE[t] }));
  const named = ['he', 'she', 'it', 'they'].map(p => { const s = who(r, p); return { t: cap(s.t), pic: s.pic, be: BE[p] }; });
  return draw(r, [...fixed, ...named], n).map(s => ({ ...s, why: BEWHY[s.be] }));
}
// «Emma is happy.» said without the name
function pronounPick(r, p = pick(r, ['he', 'she', 'it', 'they'])) {
  const s = who(r, p), f = pick(r, FEEL), be = BE[p], P = cap(p), right = `${P} ${be} ${f}.`;
  const wrong = [[`${cap(be)} ${f}.`, `En català diem «${CAFEEL[f]}» sense dir qui. En anglès sempre cal dir qui: «${right}»`]];
  if (p === 'they') wrong.push([`They is ${f}.`, BEWHY.are]);
  else { const q = p === 'he' ? 'she' : p === 'she' ? 'he' : 'they'; wrong.push([`${cap(q)} ${BE[q]} ${f}.`, `«${cap(s.t)}»: ${WHO[p]}.`]); }
  return choose(r, 'pick', right, wrong, { show: `${cap(s.t)} ${be} ${f}.`, task: 'Digues-ho sense el nom:', big: `${s.pic}${W[f].pic}`, word: f });
}
function pronounTouch(r) {
  const p = pick(r, ['he', 'she', 'it', 'they']), f = pick(r, FEEL), s = `${cap(p)} ${BE[p]} ${f}.`, opts = ['he', 'she', 'it', 'they'];
  return ask('touch', { k: 'pick', bare: true, show: s, opts: opts.map(x => ({ pic: PRO[x], word: x })), ok: opts.indexOf(p), learn: s, word: f, voice: true, whys: opts.map(x => x === p ? '' : `«${cap(p)}» vol dir ${WHO[p].replace(/: «.*»$/, '')}.`) });
}
function bePick(r) {
  const s = pick(r, beSubjects(r, 7)), f = pick(r, FEEL), S = cap(s.t), right = `${S} ${s.be} ${f}.`;
  const wrong = ['am', 'is', 'are'].filter(b => b !== s.be).map(b => [`${S} ${b} ${f}.`, BEWHY[s.be]]);
  return choose(r, 'pick', right, wrong, { big: (s.pic || '') + W[f].pic, word: f });
}
function ageBuild(r) {
  const p = pick(r, ['I', 'he', 'she']), n = pick(r, [8, 9, 10, 11]), s = p === 'I' ? 'I' : p === 'he' ? pick(r, BOYS) : pick(r, GIRLS);
  return build(r, `${s} ${BE[p]} ${numWord(n)} years old.`, [[p === 'I' ? 'have' : 'has', `En anglès els anys no es «tenen»: s'«és» de ${n} anys. «${s} ${BE[p]} ${numWord(n)} years old.»`]], { task: p === 'I' ? `Digues que tens ${n} anys.` : `Digues que ${s} té ${n} anys.`, big: '=' + n, word: 'n' + n });
}
const WEATHER = ['sunny', 'rainy', 'cloudy', 'windy', 'snowy', 'hot', 'cold'];
function itPick(r) {
  const k = pick(r, WEATHER), right = `It is ${W[k].word}.`;
  return choose(r, 'pick', right, [[`Is ${W[k].word}.`, `En català «Fa sol» no diu qui. En anglès sempre hi ha algú davant del verb, encara que sigui «it»: «${right}»`], [`It ${W[k].word}.`, `Hi falta el verb «is»: «${right}»`]], { big: W[k].pic, word: k });
}
function itThing(r) {
  const k = pick(r, [...PETS, 'robot', 'rocket', 'star', 'clock']), right = `It is ${an(W[k].word)}.`;
  return choose(r, 'pick', right, [[`Is ${an(W[k].word)}.`, `En anglès cal dir qui: «${right}»`], [`It is ${W[k].word}.`, `Hi falta «${an(W[k].word).split(' ')[0]}»: «${right}»`]], { big: W[k].pic, word: k });
}
function beGap(r) {
  const s = pick(r, beSubjects(r, 7)), f = pick(r, FEEL);
  return gap(r, cap(s.t), s.be, `${f}.`, Object.fromEntries(['am', 'is', 'are'].filter(b => b !== s.be).map(b => [b, BEWHY[s.be]])), BEWHY[s.be], { big: (s.pic || '') + W[f].pic, word: f });
}
function proGap(r) {
  const p = pick(r, ['he', 'she', 'it', 'they']), f = pick(r, FEEL), whys = Object.fromEntries(['he', 'she', 'it', 'they'].filter(x => x !== p).map(x => [x, `Mira el dibuix: ${WHO[p]}.`]));
  return gap(r, '', p, `${BE[p]} ${f}.`, whys, `Mira el dibuix: ${WHO[p]}.`, { big: PRO[p] + W[f].pic, word: f });
}
const GOT = ['dog', 'cat', 'rabbit', 'bike', 'camera', 'robot', 'computer', 'kite'].filter(k => W[k]);
function gotPick(r) {
  const p = pick(r, ['he', 'she', 'they', 'I']), s = p === 'I' ? { t: 'I', pic: '' } : someone(r, p), k = pick(r, GOT), h = p === 'he' || p === 'she' ? 'has' : 'have';
  const right = `${cap(s.t)} ${h} got ${an(W[k].word)}.`, why = h === 'has' ? 'Amb he, she, it (o una sola persona): «has got».' : 'Amb I, you, we, they (o més d\'un): «have got».';
  return choose(r, 'pick', right, [[`${cap(s.t)} ${h === 'has' ? 'have' : 'has'} got ${an(W[k].word)}.`, why], [`${cap(s.t)} ${p === 'I' ? 'am' : p === 'they' ? 'are' : 'is'} got ${an(W[k].word)}.`, `«Tenir» és «have got» o «has got», no «${p === 'I' ? 'am' : p === 'they' ? 'are' : 'is'} got».`]], { big: s.pic + W[k].pic, word: k });
}
function gotBuild(r) {
  const p = pick(r, ['he', 'she']), s = p === 'he' ? pick(r, BOYS) : pick(r, GIRLS), k = pick(r, GOT);
  return build(r, `${s} has got ${an(W[k].word)}.`, [['have', 'Amb una sola persona, «has got».']], { big: PRO[p] + W[k].pic, word: k });
}
const P9 = [
  (r) => ({ say: "El robot vol saber dir «ell», «ella» i «ells». Un nen o un home: he. Una nena o una dona: she. Un animal o una cosa (com el robot!): it. Més d'un: they.",
    items: [0, 1].map(() => sort(['he', 'she', 'it', 'they'].map(key => ({ key, label: key })), mix(r, ['he', 'she', 'it', 'they']).map(proCard(r)))) }),
  (r) => ({ say: "El verb «be» (ser i estar) canvia segons qui: I am · you are · he, she, it is · we, they are.",
    items: [0, 1].map(() => sort(['am', 'is', 'are'].map(key => ({ key, label: key })), beSubjects(r, 5).map(beCard))) }),
  (r) => ({ say: "En català diem «Està content» sense dir qui. En anglès sempre cal dir qui: «He is happy.» Canvia el nom per he, she, it o they.",
    items: ['he', 'she', 'it', 'they', pick(r, ['he', 'she'])].map(p => pronounPick(r, p)) }),
  (r) => ({ say: "Llegeix la frase i toca de qui parla.", items: Array.from({ length: 6 }, () => pronounTouch(r)) }),
  (r) => ({ say: "Am, is o are? Mira qui ho fa: I am · he, she, it is · you, we, they are.", items: Array.from({ length: 6 }, () => bePick(r)) }),
  (r) => ({ say: "En anglès els anys no es «tenen»: «I am nine years old», sóc de nou anys. Munta la frase.", items: Array.from({ length: 5 }, () => ageBuild(r)) }),
  (r) => ({ say: "«Fa sol»: en anglès hi ha d'haver algú davant del verb, encara que sigui «it». «It is sunny.»", items: mix(r, [...Array.from({ length: 4 }, () => itPick(r)), itThing(r), itThing(r)]) }),
  (r) => ({ say: "Ara escrius tu la paraula que falta: qui és, o am, is, are.", items: mix(r, [beGap(r), beGap(r), beGap(r), proGap(r), proGap(r)]) }),
  (r) => ({ say: "«Tenir» és «have got». Amb he, she, it (o una sola persona): «has got». Amb I, you, we, they: «have got».", items: mix(r, [gotPick(r), gotPick(r), gotPick(r), gotBuild(r), gotBuild(r)]) }),
  (r) => ({ say: "Repàs: qui és, am, is, are, has got. Endavant!", items: mix(r, [pronounPick(r), pronounTouch(r), bePick(r), ageBuild(r), itPick(r), beGap(r), gotPick(r)]) })
];

/* ---------- project 10 · «Is it a cat?»: questions with the verb in front, short answers, not ---------- */
const ABLE = { fish: { swim: 1, fly: 0, run: 0 }, bird: { fly: 1 }, dog: { run: 1, swim: 1, fly: 0 }, penguin: { swim: 1, fly: 0 }, duck: { fly: 1, swim: 1 },
  monkey: { climb: 1, fly: 0 }, elephant: { fly: 0, jump: 0 }, frog: { jump: 1, swim: 1, fly: 0 }, horse: { run: 1, fly: 0 }, cat: { climb: 1, fly: 0 },
  snake: { fly: 0, run: 0 }, owl: { fly: 1 }, bee: { fly: 1, swim: 0 }, rabbit: { jump: 1, fly: 0 }, turtle: { swim: 1, fly: 0 } };
const ANIMALS = Object.keys(ABLE);
const SUBJ = [['It', 'is', 'it'], ['He', 'is', 'he'], ['She', 'is', 'she'], ['They', 'are', 'they']];
// a sentence and its question: «It is a dog.» and «Is it a dog?»; also with «can»
function pair(r) {
  if (r() < 0.35) { const k = pick(r, ANIMALS), v = pick(r, Object.keys(ABLE[k]).filter(x => ABLE[k][x])); if (v) return { pic: W[k].pic, s: `It can ${v}`, q: `Can it ${v}`, word: k }; }
  const [S, be, p] = pick(r, SUBJ), f = pick(r, FEEL);
  if (p === 'it') { const k = pick(r, ANIMALS); return { pic: W[k].pic, s: `It is ${an(W[k].word)}`, q: `Is it ${an(W[k].word)}`, word: k }; }
  return { pic: PRO[p] + W[f].pic, s: `${S} ${be} ${f}`, q: `${cap(be)} ${p} ${f}`, word: f };
}
const QBINS = [{ key: '.', label: '. frase' }, { key: '?', label: '? pregunta' }];
const qCard = (P, q) => ({ pic: P.pic, t: q ? P.q : P.s, bin: q ? '?' : '.', no: q ? `El verb (${P.q.split(' ')[0].toLowerCase()}) va al davant: és una pregunta.` : `Primer qui i després el verb: és una frase.` });
// four cards: a sentence and its question, and two more of other sentences
function qSort(r) {
  const a = pair(r), cards = [qCard(a, true), qCard(a, false)];
  for (let n = 0; cards.length < 4 && n < 40; n++) { const c = qCard(pair(r), r() < 0.5); if (!cards.some(x => x.t === c.t || x.pic === c.pic)) cards.push(c); }
  return sort(QBINS, mix(r, cards));
}
function qBuild(r) {
  const P = pair(r), verb = P.q.split(' ')[0];
  return build(r, P.q + '?', [], { show: P.s + '.', task: 'Fes-ne una pregunta:', big: P.pic, word: P.word, early: `En una pregunta el verb («${verb.toLowerCase()}») passa al davant: «${P.q}?»` });
}
function yesNo(r) {
  const k = pick(r, ANIMALS), yes = r() < 0.5, asked = yes ? k : pick(r, ANIMALS.filter(x => x !== k)), q = `Is it ${an(W[asked].word)}?`;
  const right = yes ? 'Yes, it is.' : "No, it isn't.", look = `Mira el dibuix: és ${an(W[k].word)}.`;
  const wrong = yes ? [["No, it isn't.", look], ["Yes, it's.", 'A la resposta curta no es pot escurçar: «Yes, it is.»'], ['Yes, is.', 'Hi falta «it»: «Yes, it is.»']]
    : [['Yes, it is.', look], ['No, it is.', 'Si diu que no, hi va «not»: «No, it isn\'t.»'], ["No, isn't.", "Hi falta «it»: «No, it isn't.»"]];
  return choose(r, 'answer', right, draw(r, wrong, 2), { show: q, big: W[k].pic, word: k, learn: `${q} ${right}` });
}
function notPick(r) {
  const k = pick(r, ANIMALS), said = pick(r, ANIMALS.filter(x => x !== k)), a = an(W[said].word), right = pick(r, [`It is not ${a}.`, `It isn't ${a}.`]);
  return choose(r, 'pick', right, draw(r, [[`It not is ${a}.`, `El «not» va darrere de «is»: «It is not ${a}.»`], [`It no is ${a}.`, `El «no» del verb en anglès és «not»: «It is not ${a}.»`], [`Is not it ${a}.`, `Primer «it», després «is not»: «It is not ${a}.»`]], 2),
    { task: `El robot diu «It is ${a}.», però s'equivoca. Digues-li que no:`, big: W[k].pic, word: said });
}
function notTouch(r) {
  const [x, y] = draw(r, ONE, 2), many = r() < 0.5, X = thing(x, many), Y = thing(y, many), Z = thing(y, !many);
  const s = many ? `They aren't ${X.w}. They are ${Y.w}.` : `It isn't ${an(X.w)}. It is ${an(Y.w)}.`, opts = mix(r, [X, Y, Z]);
  return ask('touch', { k: 'pick', bare: true, show: s, opts: opts.map(o => ({ pic: o.pic, word: o.w })), ok: opts.indexOf(Y), learn: s, word: y, voice: true,
    whys: opts.map(o => o === Y ? '' : o === X ? `«Aren't», «isn't»: vol dir que no ho és.` : `Mira si és ${many ? 'una' : 'més d\'una'}: «${many ? 'they are' : 'it is'}».`) });
}
function canPick(r) {
  // the verb first, so that «fly» does not come up every time
  const v = pick(r, ['fly', 'swim', 'run', 'jump', 'climb']), k = pick(r, ANIMALS.filter(a => v in ABLE[a])), yes = !!ABLE[k][v], q = `Can it ${v}?`, right = yes ? 'Yes, it can.' : "No, it can't.";
  const wrong = yes ? [["No, it can't.", `Mira: ${an(W[k].word)} sí que en sap.`], [`Yes, it ${v}s.`, 'A «Can…?» es respon amb «can»: «Yes, it can.»'], ['Yes, it knows.', '«Saber fer» és «can», no «know»: «Yes, it can.»']]
    : [['Yes, it can.', `Mira: ${an(W[k].word)} no en sap.`], ["No, it isn't.", "A «Can…?» es respon amb «can»: «No, it can't.»"], ["No, it don't.", "A «Can…?» es respon amb «can»: «No, it can't.»"]];
  return choose(r, 'answer', right, draw(r, wrong, 2), { show: q, big: W[k].pic, word: k, learn: `${q} ${right}` });
}
function qGap(r) {
  const n = at(4, r);
  if (n === 0) {
    const P = pair(r), [verb, ...rest] = P.q.split(' '), v = verb.toLowerCase(), front = `En una pregunta el verb va al davant: «${P.q}?»`;
    const whys = { it: front, ...(v === 'is' ? { are: 'Una sola persona o cosa: «is».' } : v === 'are' ? { is: "Més d'un: «are»." } : { is: `Aquí el verb és «can»: «${P.q}?»` }) };
    return gap(r, '', v, rest.join(' ') + '?', whys, front, { show: P.s + '.', task: 'Fes-ne una pregunta:', big: P.pic, word: P.word });
  }
  const k = pick(r, ANIMALS), yes = r() < 0.5;
  if (n === 1) { const v = pick(r, Object.keys(ABLE[k])), ok = !!ABLE[k][v]; return gap(r, `Can it ${v}? ${ok ? 'Yes' : 'No'}, it`, ok ? 'can' : "can't", '.', { is: 'A «Can…?» es respon amb «can».', [ok ? "can't" : 'can']: 'Mira el dibuix.' }, 'A «Can…?» es respon amb «can».', { big: W[k].pic, word: k }); }
  const asked = yes ? k : pick(r, ANIMALS.filter(x => x !== k)), q = `Is it ${an(W[asked].word)}?`;
  if (n === 2) return gap(r, `${q} ${yes ? 'Yes' : 'No'}, it`, yes ? 'is' : "isn't", '.', { "it's": 'A la resposta curta no es pot escurçar.', [yes ? "isn't" : 'is']: 'Mira el dibuix.', not: "Amb «not» enganxat: «isn't»." }, 'Mira el dibuix.', { big: W[k].pic, word: k });
  return gap(r, '', 'is', `it ${an(W[k].word)}? Yes, it is.`, { it: 'En una pregunta el verb va al davant.', are: 'Una sola cosa: «is».' }, 'En una pregunta el verb va al davant: «Is it…?»', { big: W[k].pic, word: k });
}
function shortPick(r) {
  const kind = pick(r, ['got', 'like', 'can']), Y = YESNO[kind], [k, w] = pick(r, Y.things), yes = r() < 0.5, q = Y.ask(w), right = yes ? Y.yes : Y.no;
  const SL = { got: [['Yes, I have got.', 'A la resposta curta no hi va «got»: «Yes, I have.»'], ['Yes, I got.', '«Have you got…?» es respon amb «have»: «Yes, I have.»']],
    like: [['Yes, I like.', '«Do you…?» es respon amb «do»: «Yes, I do.»'], ['Yes, I am.', '«Do you…?» es respon amb «do»: «Yes, I do.»']],
    can: [['Yes, I know.', '«Saber fer» és «can»: «Yes, I can.»'], ['Yes, I do.', '«Can you…?» es respon amb «can»: «Yes, I can.»']] };
  const wrong = yes ? SL[kind] : [[Y.yes, 'Mira el dibuix: ✗ vol dir que no.'], [kind === 'can' ? "No, I don't." : "No, I can't.", `«${q.split(' ')[0]} you…?» es respon amb «${q.split(' ')[0].toLowerCase()}»: «${Y.no}»`]];
  return choose(r, 'answer', right, wrong, { show: q, big: { marks: [[W[k].pic, yes]] }, word: k, learn: `${q} ${right}` });
}
const P10 = [
  (r) => ({ say: "Per fer una pregunta, l'anglès canvia l'ordre: el verb passa al davant. «It is a cat.» → «Is it a cat?» Mira on és el verb!", items: [qSort(r), qSort(r)] }),
  (r) => ({ say: "Converteix la frase en pregunta: el verb (is, are, can) passa al davant.", items: Array.from({ length: 5 }, () => qBuild(r)) }),
  (r) => ({ say: "A «Is it…?» es respon curt: «Yes, it is.» o «No, it isn't.» Mira el dibuix!", items: Array.from({ length: 6 }, () => yesNo(r)) }),
  (r) => ({ say: "Per dir que no, «not» va darrere de «is»: «It is not a cat.» Junts fan «isn't».", items: Array.from({ length: 5 }, () => notPick(r)) }),
  (r) => ({ say: "Llegeix i toca el dibuix. «Isn't» i «aren't» volen dir que no ho és.", items: Array.from({ length: 6 }, () => notTouch(r)) }),
  (r) => ({ say: "«Can it fly?» Sap volar? Es respon amb «can»: «Yes, it can.» o «No, it can't.»", items: Array.from({ length: 6 }, () => canPick(r)) }),
  (r) => ({ say: "Munta la pregunta: el verb va al davant.", items: Array.from({ length: 5 }, () => qBuild(r)) }),
  (r) => ({ say: "Ara escrius tu la paraula que falta. L'apòstrof de «isn't» té la seva tecla.", items: Array.from({ length: 5 }, () => qGap(r)) }),
  (r) => ({ say: "Respostes curtes: a «Have you got…?», «have»; a «Do you like…?», «do»; a «Can you…?», «can».", items: Array.from({ length: 6 }, () => shortPick(r)) }),
  (r) => ({ say: "L'última: preguntes i respostes, totes barrejades. Si surten bé, el robot ja parla anglès!", items: mix(r, [qSort(r), qBuild(r), yesNo(r), notPick(r), canPick(r), qGap(r), shortPick(r)]) })
];

// the rounds of the three projects of the robot, as R[p](idx, r) in logic.js: { items, say }
// (drawn again, a few times at most, while two items of the round would be the same sentence)
const twice = R => { const seen = R.items.map(it => `${it.learn || it.cards?.map(c => c.t).join()}|${it.word}|${it.task}`); return new Set(seen).size < seen.length; };
export const ROBOT_ROUNDS = [P8, P9, P10].map(P => (idx, r) => { let R = P[idx](r); for (let n = 0; n < 8 && twice(R); n++) R = P[idx](r); return R; });
export const ROBOT_PROJECTS = [
  { name: 'Give it to me!', sub: 'Ordres al robot: it, them, a, an', icon: '🤖', levels: ['It or them?', 'A or an?', 'Scissors are them', 'Give me the…!', 'Give it to me!', 'What will it give?', 'Build the order', 'The red car', 'Write it', 'A picnic'] },
  { name: 'She is happy', sub: 'He, she, it, they · am, is, are', icon: '👫', levels: ['He, she, it, they', 'Am, is, are', 'Say who', 'Who is it?', 'Is or are?', 'I am nine', 'It is sunny', 'Write it', 'Has got', 'Review'] },
  { name: 'Is it a cat?', sub: 'Preguntes, respostes i «not»', icon: '❓', levels: ['Sentence or question?', 'Make a question', 'Yes, it is!', 'It is not', "They aren't", 'Can it fly?', 'Build the question', 'Write it', 'Short answers', 'The robot speaks'] }
];
