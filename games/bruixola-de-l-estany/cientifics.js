// «Científics als diferents continents»: the real project the child is doing, in the compass. Everything it says, with no page and no
// chance in it: the continents and the scientists of the world map, the diary of the project (a day of each stage and what the child
// could do), its strip of six steps, the mishaps that could happen, the conversations to play a part in (interviewing a scientist,
// being one in front of the class, deciding with the crew) and one short text for each continent. The situations are made up: they
// are the ones the project could bring. Right answers come FIRST in every options list; logic.js shuffles. Change the scientists
// here if the class works with others.

/* ---------- the continents of the world map; pista is the hint of a question about them ---------- */
export const CONTINENTS = [
  { nom: 'Europa', pic: '🏰', pista: 'A Europa hi ha Espanya, França, Polònia, Anglaterra…' },
  { nom: 'Àsia', pic: '🐼', pista: "A l'Àsia hi ha la Xina, l'Índia, el Japó…" },
  { nom: 'Àfrica', pic: '🦁', pista: "A l'Àfrica hi ha Kenya, Egipte, el Marroc…" },
  { nom: 'Amèrica', pic: '🗽', pista: 'A Amèrica hi ha els Estats Units, Mèxic, el Brasil…' },
  { nom: 'Oceania', pic: '🦘', pista: 'A Oceania hi ha Austràlia i Nova Zelanda.' },
  { nom: 'Antàrtida', pic: '🐧', pista: "L'Antàrtida és el pol sud: tot és gel." }
];

/* ---------- the scientists of the world map: c is the continent, lloc what they did and where (it goes after the name) ---------- */
export const SAVIS = [
  { nom: 'Marie Curie', pic: '🧪', c: 0, lloc: 'va néixer a Polònia i va treballar a França' },
  { nom: 'Ramón y Cajal', pic: '🧠', c: 0, lloc: 'va estudiar les neurones del cervell a Espanya' },
  { nom: 'Tu Youyou', pic: '🌿', c: 1, lloc: 'va fer un medicament contra la malària a la Xina' },
  { nom: 'Ramanujan', pic: '🔢', c: 1, lloc: "era un matemàtic de l'Índia" },
  { nom: 'Wangari Maathai', pic: '🌳', c: 2, lloc: 'feia plantar arbres a Kenya' },
  { nom: 'Hipàtia', pic: '📐', c: 2, lloc: 'ensenyava matemàtiques a Alexandria, a Egipte' },
  { nom: 'Katherine Johnson', pic: '🚀', c: 3, lloc: 'calculava el camí de les naus de la NASA, als Estats Units' },
  { nom: 'Mario Molina', pic: '☀️', c: 3, lloc: "va néixer a Mèxic i va estudiar la capa d'ozó" },
  { nom: 'Howard Florey', pic: '💊', c: 4, lloc: 'va néixer a Austràlia i va convertir la penicil·lina en un medicament' },
  { nom: 'Ernest Rutherford', pic: '⚛️', c: 4, lloc: 'va néixer a Nova Zelanda i va estudiar els àtoms' },
  { nom: 'Els científics de la base', pic: '🐧', c: 5, lloc: 'estudien el gel i els pingüins al pol sud' },
  { nom: 'Els científics del gel', pic: '🧊', c: 5, lloc: "estudien bombolles d'aire molt antigues dins del gel del pol sud" }
];

/* ---------- the diary of the project: each day a stage, and what the child can do that day ---------- */
export const CIENTIFICS = { nom: 'Científics als diferents continents', icona: '🔬', dies: [
  { e: 0, t: "La mestra ha penjat un mapamundi i ha preguntat: «Coneixeu algun científic? D'on era?»",
    ara: ['Dir el que sé: «Jo sé que Einstein era un científic.»', 'Enganxar fitxes al mapamundi.', 'Esperar callat que ho digui un altre.'] },
  { e: 0, t: 'Fem la llista de preguntes: qui són els científics de cada continent? Què van descobrir? On treballen avui?',
    ara: ["Afegir-hi una pregunta meva: «Hi ha científics a l'Antàrtida?»", 'Assajar la presentació.', 'Dibuixar un científic al marge de la llibreta.'] },
  { e: 1, t: 'Hem de triar un científic per a cada continent i repartir-nos-els entre tots.',
    ara: ["Triar-ne un i dir-ho: «Jo faig la científica de l'Àfrica.»", 'Dir què he après del projecte.', "Esperar que em toqui el que sobri."] },
  { e: 1, t: 'Decidim el producte: un mapamundi gran amb la fitxa de cada científic al seu continent. Cal saber quants dies tenim.',
    ara: ['Preguntar: «Quin dia ho hem de tenir acabat?»', 'Buscar la vida de Marie Curie.', 'Començar a pintar el mar del mapa.'] },
  { e: 2, t: "A casa, amb la tauleta i un llibre de científiques, busco on va néixer Wangari Maathai i què va fer.",
    ara: ['Llegir i apuntar tres dades: Kenya, arbres, premi Nobel.', 'Retallar la fitxa del mapamundi.', 'Mirar vídeos de qualsevol cosa.'] },
  { e: 2, t: 'He llegit que Marie Curie va néixer a Polònia però va treballar a França. Hi ha dos països: on la poso?',
    ara: ['Mirar el mapa: tots dos són a Europa, i ho apunto.', 'Explicar-ho a la classe.', 'Posar-la a l\'atzar en un continent.'] },
  { e: 3, t: 'Avui passem a net les fitxes i les enganxem al mapamundi, cadascuna al seu continent.',
    ara: ['Enganxar la meva fitxa al continent que toca.', 'Fer una llista de què volem saber.', 'Enganxar-la on hi hagi lloc.'] },
  { e: 3, t: 'Repassem el mapamundi i veiem que Oceania encara és buida.',
    ara: ['Dir-ho: «Falta Oceania. Qui la té?»', 'Callar: no és la meva part.', 'Assajar la presentació.'] },
  { e: 4, t: 'Demà presentem el mapamundi. Cadascú farà de científic i explicarà la seva vida com si fos ell.',
    ara: ['Assajar a casa: «Hola, sóc Tu Youyou i vaig trobar un medicament…»', 'Buscar un altre científic.', 'Dir que jo no vull fer de científic.'] },
  { e: 4, t: 'Presentem! Quan acabo, una nena pregunta una cosa que no sé.',
    ara: ['Dir: «No ho sé, però ho buscaré i t\'ho diré.»', "M'invento la resposta.", 'Faig veure que no l\'he sentida.'] },
  { e: 5, t: 'El projecte ha acabat. La mestra pregunta quin científic ens ha sorprès més i què faríem millor.',
    ara: ['Dir-ho: «M\'ha sorprès que Katherine Johnson fes els càlculs per anar a la Lluna.»', 'Enganxar una altra fitxa.', 'Dir que no m\'ha sorprès res.'] }
] };

/* ---------- the whole project in six steps, one per stage, to put in order ---------- */
export const TIRA = { id: 'cientifics', tema: 'Els científics', pic: '🔬', passos: [
  'Mirem el mapamundi i ens preguntem quins científics hi ha a cada continent.',
  'Ens repartim els continents: un científic per a cadascú.',
  'Busquem la vida del nostre científic i apuntem tres dades.',
  'Fem les fitxes i les enganxem al mapamundi.',
  'Presentem el nostre científic com si fóssim ell.',
  'Pensem quin científic ens ha sorprès més i què milloraríem.'] };

/* ---------- what could go wrong in this project: what to do, and the stage you go back to ---------- */
export const ENSURTS = [
  { t: "Fem el mapamundi i veiem que no tenim cap científic de l'Àfrica.", e: 2,
    o: ["Tornem a Recerca a buscar-ne un, com Wangari Maathai.", "Deixem l'Àfrica buida: ningú no ho notarà.", "Hi posem un científic d'Europa."], per: 'El projecte diu «diferents continents»: si en falta un, es torna a buscar.' },
  { t: 'El llibre diu que Marie Curie era polonesa i la tauleta diu que era francesa. Qui té raó?', e: 2,
    o: ['Llegim més: va néixer a Polònia i va treballar a França.', 'Ens quedem amb el primer que hem llegit.', "Ho deixem en blanc."], per: 'Quan dues fonts diuen coses diferents, es llegeix més fins a entendre-ho.' },
  { t: "Tres de l'equip volen fer Marie Curie i ningú no vol fer Oceania.", e: 1,
    o: ['Tornem al pla: un científic per a cadascú i un per continent.', 'Que la facin tots tres.', "Ens oblidem d'Oceania."], per: 'Quan el repartiment no funciona, es torna a Planificació.' },
  { t: 'Hem trobat tantes coses de Katherine Johnson que no hi caben a la fitxa.', e: 3,
    o: ['Triem les tres dades que responen les nostres preguntes.', 'Escrivim amb lletra petitíssima.', 'Enganxem tres fitxes al mapa.'], per: 'Una fitxa no és tot el que saps: són les dades que responen les preguntes.' },
  { t: "Ningú no troba cap científic que hagi nascut a l'Antàrtida!", e: 2,
    o: ["Busquem per què: allà no hi viu ningú, però hi van científics de molts països.", "Ens n'inventem un.", "Esborrem l'Antàrtida del mapa."], per: 'Descobrir per què una cosa no hi és també és una troballa.' },
  { t: "Havíem de presentar amb una bata de científic i la bata s'ha quedat a casa.", e: 4,
    o: ['Presentem igualment: el que importa és el que expliquem.', 'No presentem fins que tinguem la bata.', "Ens enfadem amb qui se l'ha descuidat."], per: 'Una presentació és el que expliques, no la disfressa.' },
  { t: 'A la presentació et pregunten quants anys va viure Marie Curie i no ho saps.', e: 4,
    o: ['Dic: «No ho sé, però ho buscaré i us ho diré.»', "M'invento un número.", 'Faig veure que no ho he sentit.'], per: 'Dir «no ho sé, ho buscaré» és el que fan els científics de debò.' },
  { t: "El grup diu que tot ha anat perfecte, però el mapamundi es va acabar l'últim dia, corrents.", e: 5,
    o: ['Dic: «La pròxima vegada començaríem el mapa abans.»', 'No dic res, que no s\'enfadin.', 'Dic que la culpa és de qui dibuixava.'], per: 'Mirar enrere amb sinceritat fa millor el pròxim projecte.' }
];

/* ---------- the parts to play: three turns each, what the other says and what you could answer, each with how they take it ---------- */
// id says what kind: pla (deciding with the crew), entrevista (you ask a scientist), rol (you are the scientist and the class asks you),
// mapa (where a scientist goes) and enrere (looking back)
export const PAPERS = [
  { id: 'pla', titol: 'Un científic per continent', who: { nom: "L'Esquirol", pic: '🐿️' }, e: 1, torns: [
    { diu: "Hem de triar un científic per a cada continent. Jo en vull posar tres d'Europa!", o: [["El projecte diu «diferents continents»: millor un de cada.", 'Ah, és veritat. Un per continent!'], ["D'acord, tots d'Europa.", "Però llavors l'Àfrica i l'Àsia quedaran buides…"], ['Fes el que vulguis.', 'Però tu què en penses? No ho has dit.']] },
    { diu: 'I tu quin vols fer?', o: [["Jo faig Wangari Maathai, la de l'Àfrica.", "Perfecte! Ja sabem qui fa l'Àfrica."], ["El que sobri, m'és igual.", 'Així no sé què et toca. Digues-ne un!'], ['Jo no en faig cap.', 'Llavors en faltarà un al mapa.']] },
    { diu: 'I com ho ensenyarem a la classe?', o: [['Amb un mapamundi gran i una fitxa a cada continent.', "Que bé! Així es veu d'on és cadascú."], ["Ja ho pensarem l'últim dia.", 'Llavors anirem amb presses!'], ['Que ho decideixi la mestra.', 'Ella vol que ho decidim nosaltres.']] }
  ] },
  { id: 'entrevista', titol: 'Entrevista a Marie Curie', who: { nom: 'Marie Curie', pic: '👩‍🔬' }, e: 2, torns: [
    { diu: "Bon dia! Sóc Marie Curie. Diuen que em vols entrevistar per al teu projecte.", o: [['Sí! On va néixer, i on va treballar?', 'Vaig néixer a Varsòvia, a Polònia, i vaig treballar a París, a França.'], ['Quin és el seu color preferit?', "Ha, ha! Això no t'ajudarà gaire amb el projecte, oi?"], ['No, res.', 'Llavors, com ompliràs la fitxa?']] },
    { diu: 'Polònia i França… Saps a quin continent són?', o: [['Totes dues són a Europa!', "Exacte. Sóc la científica d'Europa del teu mapa."], ["A l'Àsia.", 'No, no… Mira el mapamundi: són a Europa.'], ['No ho sé i no ho miro.', 'Ho pots mirar al mapamundi en un moment.']] },
    { diu: 'Vaig descobrir dos elements nous, el poloni i el radi, i vaig guanyar dos premis Nobel.', o: [['Ho apunto: dos elements nous i dos premis Nobel.', 'Molt bé: poques paraules i les dades exactes.'], ['Copio tot el que diu, paraula per paraula.', 'Massa llarg! Apunta només les dades.'], ['No ho apunto, ja me\'n recordaré.', 'Demà potser ja no te\'n recordaràs!']] }
  ] },
  { id: 'entrevista', titol: 'Entrevista a Tu Youyou', who: { nom: 'Tu Youyou', pic: '👩‍⚕️' }, e: 2, torns: [
    { diu: 'Hola! Sóc Tu Youyou, de la Xina. Vaig buscar un medicament contra la malària. Què vols saber?', o: [['Què és la malària?', 'Una malaltia que encomanen alguns mosquits. Fa molta febre.'], ['Vostè és rica?', 'Això no té res a veure amb la ciència, oi?'], ['Res, ja ho buscaré a la tauleta.', 'Però ara em tens aquí: pregunta!']] },
    { diu: 'Per trobar el medicament, vaig llegir llibres de medicina xinesa de fa més de mil anys.', o: [['Llibres tan antics! I què hi va trobar?', "Una planta, l'artemísia. D'aquesta planta vaig treure el medicament."], ['Els llibres antics no serveixen per a res.', 'A mi em van servir per salvar milions de vides!'], ['Quin avorriment…', 'Doncs gràcies a aquests llibres vam trobar la cura!']] },
    { diu: "Quina dada posaràs a la fitxa de l'Àsia?", o: [['Tu Youyou, Xina: un medicament contra la malària fet amb una planta.', 'Perfecte: qui, on i què va fer.'], ['Que li agraden els llibres.', 'Això no és el més important de la meva feina.'], ['Que és una científica.', 'Sí, però què vaig fer? Hi falta la dada!']] }
  ] },
  { id: 'entrevista', titol: "Una trucada a l'Antàrtida", who: { nom: 'La científica de la base', pic: '🧑‍🔬' }, e: 2, torns: [
    { diu: "Hola! Et parlo des d'una base científica de l'Antàrtida. Fa molt de fred! Què vols saber?", o: [['Què hi estudieu, allà?', 'El gel, el clima i animals com els pingüins i les foques.'], ['Hi ha botigues?', "Ha, ha! No, aquí no n'hi ha cap."], ['Res, adéu.', "Ui! I la fitxa de l'Antàrtida, què?"]] },
    { diu: 'Saps que aquí no hi viu ningú per sempre?', o: [["Per això no hi ha científics nascuts a l'Antàrtida!", 'Exacte! Venim de molts països i hi passem uns mesos.'], ["Doncs tu ets de l'Antàrtida.", 'No, jo hi he vingut a treballar uns mesos.'], ['Això és mentida.', 'És veritat: fa massa fred per viure-hi sempre.']] },
    { diu: "Què posaràs a l'Antàrtida del teu mapamundi?", o: [['Una base científica amb gent de molts països.', "M'encanta! Així s'entén com treballem."], ['Un científic inventat.', "Si te l'inventes, el mapa no dirà la veritat."], ['Res, la deixo en blanc.', 'Llàstima: aquí també es fa molta ciència!']] }
  ] },
  { id: 'rol', titol: 'Ara ets Wangari Maathai', who: { nom: 'La Guineu, des del públic', pic: '🦊' }, e: 4, torns: [
    { diu: "Hola, Wangari! D'on ets?", o: [["Sóc de Kenya, a l'Àfrica.", 'Kenya! I què hi feies?'], ['Sóc de Kenya, a Europa.', 'De Kenya… a Europa? Mira bé el mapa.'], ['No ho sé.', 'Però avui ets Wangari: ho has de saber!']] },
    { diu: 'Per què feies plantar tants arbres?', o: [['Perquè es tallaven els boscos i la terra s\'assecava.', 'Ara entenc per què els arbres són tan importants!'], ["Perquè m'agradava el color verd.", 'Només per això? Segur que hi havia una raó més important.'], ['Perquè sí.', 'Això no és una resposta…']] },
    { diu: 'I quants arbres vau plantar?', o: [['Més de trenta milions, amb moltes dones del meu país.', 'Trenta milions! Quin bosc!'], ['Un o dos.', 'Només? Em pensava que eren molts més.'], ['Un milió de bilions.', 'Això són massa! Segur?']] }
  ] },
  { id: 'rol', titol: 'Ara ets Katherine Johnson', who: { nom: "L'Esquirol, des del públic", pic: '🐿️' }, e: 4, torns: [
    { diu: 'Katherine, on treballaves?', o: [['A la NASA, als Estats Units. Calculava el camí de les naus espacials.', "Uau! Amb números arribaves a l'espai."], ['En una botiga de caramels.', 'Ha, ha! No era això, oi?'], ["Ehh… no me'n recordo.", 'Mira la fitxa: ho tens apuntat.']] },
    { diu: 'És veritat que un astronauta no volia sortir sense tu?', o: [['Sí: John Glenn volia que jo comprovés els números.', 'Quina confiança que tenia en tu!'], ['No, això és mentida.', 'Però ho diu el text que vas llegir!'], ['No en tinc ni idea.', 'Si ets Katherine, ho has de saber!']] },
    { diu: 'I quina és la cosa més important que vas ajudar a fer?', o: [["Portar astronautes a la Lluna, l'any 1969.", 'A la Lluna! Increïble.'], ['Arreglar ordinadors.', 'Hmm, no és el que diu la fitxa.'], ["Res d'important.", 'Però si vas ajudar a anar a la Lluna!']] }
  ] },
  { id: 'mapa', titol: 'On posem Jane Goodall?', who: { nom: 'La Tortuga', pic: '🐢' }, e: 3, torns: [
    { diu: "Jane Goodall va néixer a Anglaterra, però va estudiar els ximpanzés a l'Àfrica. On la posem?", o: [['Fem una regla per a tots: el lloc on van fer la seva feina.', 'Bona idea: la mateixa regla per a tothom.'], ['On jo digui, i prou.', 'Així els altres no hi estaran d\'acord.'], ['La deixem fora, que és un embolic.', 'Però és una científica molt important!']] },
    { diu: 'Doncs amb aquesta regla, on va Jane Goodall?', o: [["A l'Àfrica, on va estudiar els ximpanzés.", "Molt bé: la posem a l'Àfrica."], ['A Europa.', 'Però la regla diu on va fer la feina…'], ["A l'Antàrtida.", 'Allà no hi ha ximpanzés!']] },
    { diu: "I com ho fem perquè la classe no s'emboliqui?", o: [['Ho escrivim a la fitxa: «Va néixer a Anglaterra i va treballar a Tanzània.»', "Perfecte: així ho entén tothom."], ['No ho diem a ningú.', "I si algú pregunta per què és a l'Àfrica?"], ['La canviem de lloc cada dia.', 'Llavors ningú no sabrà on és!']] }
  ] },
  { id: 'enrere', titol: 'Mirem enrere', who: { nom: 'El Conill', pic: '🐰' }, e: 5, torns: [
    { diu: "Ja hem acabat el mapamundi! Quin científic t'ha sorprès més?", o: [['Tu Youyou: va trobar un medicament en llibres de fa més de mil anys!', "Sí! Jo tampoc no m'ho esperava."], ['Cap.', 'Segur que alguna cosa et va sorprendre.'], ["No ho sé, ja no me'n recordo.", "Mira el mapamundi: t'ajudarà."]] },
    { diu: 'Què ens ha costat més?', o: [['Trobar un científic per a cada continent.', 'És veritat: Oceania va ser difícil.'], ['Res, tot ha estat fàcil.', "De debò? I el dia de l'Antàrtida?"], ["La culpa és de l'Esquirol.", 'Això no ajuda a fer-ho millor.']] },
    { diu: 'I què faries diferent la pròxima vegada?', o: [['Repartiria els continents el primer dia.', 'Molt bona idea!'], ['Res.', 'Sempre es pot fer alguna cosa millor.'], ['No faria cap més projecte.', "Però si n'has après un munt!"]] }
  ] }
];

/* ---------- a short text for each continent, like TEXTOS of contingut.js (obre: how a talk about it begins; nodiu: what it does not say) ---------- */
export const LECTURES = [
  { id: 'curie', titol: 'Marie Curie', icona: '🧪', hue: 300, obre: "Hola! Us parlaré de Marie Curie, una científica d'Europa.",
    sents: ["Marie Curie va néixer a Varsòvia, a Polònia, l'any 1867.", 'Va anar a estudiar a París, a França, perquè al seu país les dones no podien anar a la universitat.', 'Va descobrir dos elements nous: el poloni i el radi.', 'Va ser la primera dona que va guanyar un premi Nobel.', 'En total en va guanyar dos: un de física i un de química.'],
    dis: ['estudiar', 'país', 'nous', 'primera', 'total', 'elements'],
    nodiu: ['Marie Curie tenia dues filles.', 'Li agradava anar en bicicleta.', 'El seu marit es deia Pierre.'],
    qs: [
      { q: 'On va néixer Marie Curie?', s: 0, kw: ['Varsòvia', 'Polònia'], nota: ['Va néixer a Varsòvia, a Polònia.', 'Va néixer a París.'] },
      { q: 'Per què Marie Curie va anar a estudiar a París?', s: 1, kw: ['dones', 'no podien', 'universitat'], nota: ['Al seu país les dones no podien anar a la universitat.', 'Va anar a París perquè hi feia més bon temps.'] },
      { q: 'Què va descobrir Marie Curie?', s: 2, kw: ['poloni', 'radi'], nota: ['Dos elements nous: el poloni i el radi.', 'Va descobrir la penicil·lina.'] },
      { q: 'Quants premis Nobel va guanyar Marie Curie?', s: 4, kw: ['dos', 'física', 'química'], nota: ['Dos premis Nobel: física i química.', 'Va guanyar un sol premi Nobel.'] }
    ] },
  { id: 'tuyouyou', titol: 'Tu Youyou', icona: '🌿', hue: 120, obre: "Hola! Us parlaré de Tu Youyou, una científica de l'Àsia.",
    sents: ["Tu Youyou és una científica de la Xina, a l'Àsia.", 'Va buscar un medicament contra la malària, una malaltia que encomanen alguns mosquits.', "Va llegir llibres antics de medicina xinesa i hi va trobar una planta, l'artemísia.", 'Amb aquesta planta va fer un medicament que ha salvat milions de vides.', "L'any 2015 va guanyar el premi Nobel de medicina."],
    dis: ['científica', 'buscar', 'aquesta', 'salvat', 'vides', 'xinesa'],
    nodiu: ['Tu Youyou va estudiar a Pequín.', 'La malària fa molta febre.', "L'artemísia fa una olor molt forta."],
    qs: [
      { q: 'De quin país és Tu Youyou?', s: 0, kw: ['Xina', 'Àsia'], nota: ["És de la Xina, a l'Àsia.", 'És del Japó.'] },
      { q: 'Contra quina malaltia buscava un medicament Tu Youyou?', s: 1, kw: ['malària', 'mosquits'], nota: ['Contra la malària, que encomanen alguns mosquits.', 'Buscava un medicament contra el refredat.'] },
      { q: 'On va trobar la planta Tu Youyou?', s: 2, kw: ['llibres antics', 'artemísia'], nota: ["En llibres antics: l'artemísia.", 'La va trobar passejant per un bosc.'] },
      { q: 'Quin premi va guanyar Tu Youyou?', s: 4, kw: ['2015', 'Nobel de medicina'], nota: ['El 2015, el Nobel de medicina.', 'Va guanyar una medalla de natació.'] }
    ] },
  { id: 'maathai', titol: 'Wangari Maathai', icona: '🌳', hue: 150, obre: "Hola! Us parlaré de Wangari Maathai, una científica de l'Àfrica.",
    sents: ["Wangari Maathai va néixer a Kenya, a l'Àfrica, l'any 1940.", 'Va estudiar biologia, la ciència dels éssers vius.', "Va veure que a Kenya es tallaven molts arbres i la terra s'assecava.", "Va començar un moviment de dones que han plantat més de trenta milions d'arbres.", "L'any 2004 va guanyar el premi Nobel de la pau."],
    dis: ['estudiar', 'ciència', 'éssers vius', 'veure', 'començar', 'moviment'],
    nodiu: ['Wangari Maathai tenia tres fills.', 'A Kenya hi viuen elefants.', 'Els arbres fan ombra a l\'estiu.'],
    qs: [
      { q: 'On va néixer Wangari Maathai?', s: 0, kw: ['Kenya', 'Àfrica'], nota: ["A Kenya, a l'Àfrica.", 'Va néixer al Brasil.'] },
      { q: 'Què va veure Wangari Maathai que passava a Kenya?', s: 2, kw: ['tallaven', 'arbres', 'assecava'], nota: ["Es tallaven arbres i la terra s'assecava.", 'Hi havia massa arbres.'] },
      { q: 'Què ha fet el moviment de Wangari Maathai?', s: 3, kw: ['dones', 'trenta milions', 'arbres'], nota: ["Dones que han plantat més de trenta milions d'arbres.", 'Han tallat molts arbres.'] },
      { q: 'Quin premi va guanyar Wangari Maathai?', s: 4, kw: ['2004', 'Nobel de la pau'], nota: ['El 2004, el Nobel de la pau.', 'Va guanyar un premi de cuina.'] }
    ] },
  { id: 'johnson', titol: 'Katherine Johnson', icona: '🚀', hue: 215, obre: "Hola! Us parlaré de Katherine Johnson, una científica d'Amèrica.",
    sents: ["Katherine Johnson va néixer als Estats Units, a Amèrica, l'any 1918.", "Era tan bona en matemàtiques que als deu anys ja anava a l'institut.", 'Va treballar a la NASA calculant el camí que havien de fer les naus espacials.', "L'astronauta John Glenn no va voler sortir fins que ella no va comprovar els números.", "Els seus càlculs van ajudar a portar astronautes a la Lluna l'any 1969."],
    dis: ['bona', 'anys', 'treballar', 'sortir', 'seus', 'ajudar'],
    nodiu: ['Katherine Johnson tenia tres filles.', 'A la NASA hi treballava molta gent.', 'Les naus espacials són molt cares.'],
    qs: [
      { q: 'On va néixer Katherine Johnson?', s: 0, kw: ['Estats Units', 'Amèrica'], nota: ['Als Estats Units, a Amèrica.', 'Va néixer a Austràlia.'] },
      { q: 'Què feia Katherine Johnson a la NASA?', s: 2, kw: ['NASA', 'calculant', 'naus espacials'], nota: ['A la NASA calculava el camí de les naus espacials.', 'A la NASA pilotava els coets.'] },
      { q: 'Què va demanar John Glenn?', s: 3, kw: ['John Glenn', 'comprovar', 'números'], nota: ['John Glenn volia que ella comprovés els números.', 'John Glenn no la coneixia.'] },
      { q: 'Què van ajudar a fer els càlculs de Katherine Johnson?', s: 4, kw: ['Lluna', '1969'], nota: ['Portar astronautes a la Lluna, el 1969.', 'Portar astronautes a Mart.'] }
    ] },
  { id: 'florey', titol: 'Howard Florey', icona: '💊', hue: 30, obre: "Hola! Us parlaré de Howard Florey, un científic d'Oceania.",
    sents: ["Howard Florey va néixer a Austràlia, a Oceania, l'any 1898.", 'Abans, Alexander Fleming havia descobert la penicil·lina, una substància que mata bacteris.', 'Però ningú no sabia com fer-ne prou per curar els malalts.', 'Florey i el seu equip van aconseguir fabricar-ne molta i convertir-la en un medicament.', "L'any 1945, Florey i Fleming van guanyar el premi Nobel de medicina."],
    dis: ['Abans', 'substància', 'equip', 'malalts', 'convertir', 'aconseguir'],
    nodiu: ["La penicil·lina surt d'un fong.", 'Florey va viure molts anys a Anglaterra.', 'A Austràlia hi ha cangurs.'],
    qs: [
      { q: 'On va néixer Howard Florey?', s: 0, kw: ['Austràlia', 'Oceania'], nota: ['A Austràlia, a Oceania.', 'Va néixer a Anglaterra.'] },
      { q: 'Què havia descobert Alexander Fleming?', s: 1, kw: ['penicil·lina', 'bacteris'], nota: ['La penicil·lina, que mata bacteris.', 'Una vacuna contra els mosquits.'] },
      { q: 'Quin problema tenia la penicil·lina?', s: 2, kw: ['ningú', 'prou', 'curar'], nota: ['Ningú no sabia fer-ne prou per curar.', 'La penicil·lina era massa dolça.'] },
      { q: 'Què va fer Howard Florey amb el seu equip?', s: 3, kw: ['fabricar', 'medicament'], nota: ['Van fabricar molta penicil·lina i en van fer un medicament.', 'Florey va descobrir la penicil·lina tot sol.'] }
    ] },
  { id: 'antartida', titol: "La ciència a l'Antàrtida", icona: '🐧', hue: 195, obre: "Hola! Us parlaré de la ciència a l'Antàrtida.",
    sents: ["L'Antàrtida és el continent més fred del món i està cobert de gel.", 'Allà no hi viu ningú per sempre: els científics només hi passen uns mesos.', 'Treballen en bases científiques de molts països, i Espanya en té dues.', 'Estudien el gel, el clima i animals com els pingüins i les foques.', "Dins del gel hi ha bombolles d'aire molt antigues que expliquen com era el clima."],
    dis: ['món', 'sempre', 'molts', 'països', 'animals', 'antigues'],
    nodiu: ["A l'estiu, a l'Antàrtida el sol no es pon.", 'Els pingüins no poden volar.', 'Hi ha bases de més de vint països.'],
    qs: [
      { q: "Com és l'Antàrtida?", s: 0, kw: ['més fred', 'gel'], nota: ['El continent més fred, cobert de gel.', 'Un continent calorós, ple de selva.'] },
      { q: "Qui viu a l'Antàrtida?", s: 1, kw: ['ningú', 'científics', 'uns mesos'], nota: ['Ningú per sempre: els científics hi passen uns mesos.', 'Hi viuen moltes famílies.'] },
      { q: "Quantes bases té Espanya a l'Antàrtida?", s: 2, kw: ['Espanya', 'dues'], nota: ['Espanya hi té dues bases.', 'Espanya no hi té cap base.'] },
      { q: "Què estudien a l'Antàrtida?", s: 3, kw: ['gel', 'clima', 'pingüins'], nota: ['Estudien el gel, el clima i els pingüins.', 'Estudien els volcans de la Lluna.'] }
    ] }
];
