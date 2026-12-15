// TITLE: Building Formulas and Naming Compounds
// Balance ion charges to build ionic formulas, name them, and practice in both directions. Also covers molecular compounds and acids.
(function () {
  'use strict';
  var C = SimKit.colors, D = SimKit.draw, grey = '#51606f';
  var SUP = { 1: '⁺', 2: '²⁺', 3: '³⁺', 4: '⁴⁺' }, SUPN = { 1: '⁻', 2: '²⁻', 3: '³⁻' };
  function sub(n) { return n === 1 ? '' : String(n).replace(/\d/g, function (d) { return '₀₁₂₃₄₅₆₇₈₉'[d]; }); }
  // Cations: f = formula without charge, z = charge, multi = metal with more than one common ion (name carries a Roman numeral).
  var CAT = [
    { id: 'Li', f: 'Li', z: 1, name: 'lithium' }, { id: 'Na', f: 'Na', z: 1, name: 'sodium' }, { id: 'K', f: 'K', z: 1, name: 'potassium' }, { id: 'Ag', f: 'Ag', z: 1, name: 'silver' },
    { id: 'Mg', f: 'Mg', z: 2, name: 'magnesium' }, { id: 'Ca', f: 'Ca', z: 2, name: 'calcium' }, { id: 'Sr', f: 'Sr', z: 2, name: 'strontium' }, { id: 'Ba', f: 'Ba', z: 2, name: 'barium' }, { id: 'Zn', f: 'Zn', z: 2, name: 'zinc' },
    { id: 'Al', f: 'Al', z: 3, name: 'aluminum' },
    { id: 'Cu1', f: 'Cu', z: 1, name: 'copper(I)', multi: 'copper' }, { id: 'Cu2', f: 'Cu', z: 2, name: 'copper(II)', multi: 'copper' },
    { id: 'Fe2', f: 'Fe', z: 2, name: 'iron(II)', multi: 'iron' }, { id: 'Fe3', f: 'Fe', z: 3, name: 'iron(III)', multi: 'iron' },
    { id: 'Co2', f: 'Co', z: 2, name: 'cobalt(II)', multi: 'cobalt' }, { id: 'Co3', f: 'Co', z: 3, name: 'cobalt(III)', multi: 'cobalt' },
    { id: 'Cr2', f: 'Cr', z: 2, name: 'chromium(II)', multi: 'chromium' }, { id: 'Cr3', f: 'Cr', z: 3, name: 'chromium(III)', multi: 'chromium' },
    { id: 'Mn2', f: 'Mn', z: 2, name: 'manganese(II)', multi: 'manganese' }, { id: 'Mn4', f: 'Mn', z: 4, name: 'manganese(IV)', multi: 'manganese' },
    { id: 'Ni2', f: 'Ni', z: 2, name: 'nickel(II)', multi: 'nickel' },
    { id: 'Sn2', f: 'Sn', z: 2, name: 'tin(II)', multi: 'tin' }, { id: 'Sn4', f: 'Sn', z: 4, name: 'tin(IV)', multi: 'tin' },
    { id: 'Pb2', f: 'Pb', z: 2, name: 'lead(II)', multi: 'lead' }, { id: 'Pb4', f: 'Pb', z: 4, name: 'lead(IV)', multi: 'lead' },
    { id: 'NH4', f: 'NH₄', z: 1, name: 'ammonium', poly: true }
  ];
  // Anions: acid = name of the acid made with H+, or null when it is not named as an acid.
  var AN = [
    { id: 'F', f: 'F', z: 1, name: 'fluoride', acid: 'hydrofluoric acid' }, { id: 'Cl', f: 'Cl', z: 1, name: 'chloride', acid: 'hydrochloric acid' }, { id: 'Br', f: 'Br', z: 1, name: 'bromide', acid: 'hydrobromic acid' }, { id: 'I', f: 'I', z: 1, name: 'iodide', acid: 'hydroiodic acid' },
    { id: 'O', f: 'O', z: 2, name: 'oxide', acid: null }, { id: 'S', f: 'S', z: 2, name: 'sulfide', acid: 'hydrosulfuric acid' }, { id: 'N', f: 'N', z: 3, name: 'nitride', acid: null }, { id: 'P', f: 'P', z: 3, name: 'phosphide', acid: null },
    { id: 'OH', f: 'OH', z: 1, name: 'hydroxide', poly: true, acid: null }, { id: 'CN', f: 'CN', z: 1, name: 'cyanide', poly: true, acid: 'hydrocyanic acid' },
    { id: 'NO3', f: 'NO₃', z: 1, name: 'nitrate', poly: true, acid: 'nitric acid' }, { id: 'NO2', f: 'NO₂', z: 1, name: 'nitrite', poly: true, acid: 'nitrous acid' },
    { id: 'SO4', f: 'SO₄', z: 2, name: 'sulfate', poly: true, acid: 'sulfuric acid' }, { id: 'SO3', f: 'SO₃', z: 2, name: 'sulfite', poly: true, acid: 'sulfurous acid' },
    { id: 'PO4', f: 'PO₄', z: 3, name: 'phosphate', poly: true, acid: 'phosphoric acid' }, { id: 'CO3', f: 'CO₃', z: 2, name: 'carbonate', poly: true, acid: 'carbonic acid' }, { id: 'HCO3', f: 'HCO₃', z: 1, name: 'hydrogen carbonate', poly: true, acid: null },
    { id: 'ClO', f: 'ClO', z: 1, name: 'hypochlorite', poly: true, acid: 'hypochlorous acid' }, { id: 'ClO2', f: 'ClO₂', z: 1, name: 'chlorite', poly: true, acid: 'chlorous acid' }, { id: 'ClO3', f: 'ClO₃', z: 1, name: 'chlorate', poly: true, acid: 'chloric acid' }, { id: 'ClO4', f: 'ClO₄', z: 1, name: 'perchlorate', poly: true, acid: 'perchloric acid' },
    { id: 'C2H3O2', f: 'C₂H₃O₂', z: 1, name: 'acetate', poly: true, acid: 'acetic acid' }, { id: 'MnO4', f: 'MnO₄', z: 1, name: 'permanganate', poly: true, acid: 'permanganic acid' },
    { id: 'CrO4', f: 'CrO₄', z: 2, name: 'chromate', poly: true, acid: 'chromic acid' }, { id: 'Cr2O7', f: 'Cr₂O₇', z: 2, name: 'dichromate', poly: true, acid: 'dichromic acid' }
  ];
  // Nonmetals for molecular compounds, with Pauling electronegativity (measured scale) to decide which is written first.
  var EL = { B: { n: 'boron', en: 2.04 }, C: { n: 'carbon', en: 2.55, ide: 'carbide' }, Si: { n: 'silicon', en: 1.90 }, N: { n: 'nitrogen', en: 3.04, ide: 'nitride' }, P: { n: 'phosphorus', en: 2.19, ide: 'phosphide' },
    O: { n: 'oxygen', en: 3.44, ide: 'oxide' }, S: { n: 'sulfur', en: 2.58, ide: 'sulfide' }, Se: { n: 'selenium', en: 2.55, ide: 'selenide' }, F: { n: 'fluorine', en: 3.98, ide: 'fluoride' }, Cl: { n: 'chlorine', en: 3.16, ide: 'chloride' },
    Br: { n: 'bromine', en: 2.96, ide: 'bromide' }, I: { n: 'iodine', en: 2.66, ide: 'iodide' }, Xe: { n: 'xenon', en: 2.60 } };
  var PRE = ['', 'mono', 'di', 'tri', 'tetra', 'penta', 'hexa', 'hepta', 'octa', 'nona', 'deca'];
  var REAL = [['C', 1, 'O', 1], ['C', 1, 'O', 2], ['N', 1, 'O', 1], ['N', 1, 'O', 2], ['N', 2, 'O', 1], ['N', 2, 'O', 3], ['N', 2, 'O', 4], ['N', 2, 'O', 5], ['S', 1, 'O', 2], ['S', 1, 'O', 3], ['P', 1, 'Cl', 3], ['P', 1, 'Cl', 5], ['P', 4, 'O', 10], ['P', 4, 'O', 6],
    ['S', 1, 'F', 6], ['S', 1, 'F', 4], ['C', 1, 'Cl', 4], ['C', 1, 'S', 2], ['Si', 1, 'O', 2], ['B', 1, 'F', 3], ['N', 1, 'F', 3], ['Cl', 1, 'F', 3], ['Xe', 1, 'F', 4], ['Xe', 1, 'F', 2], ['Cl', 2, 'O', 1], ['Cl', 2, 'O', 7], ['Si', 1, 'Cl', 4], ['P', 1, 'Br', 3],
    ['I', 1, 'F', 7], ['Br', 1, 'F', 5], ['P', 1, 'F', 5], ['N', 1, 'Cl', 3], ['S', 1, 'Cl', 2], ['S', 2, 'Cl', 2], ['I', 1, 'Cl', 1], ['C', 1, 'F', 4], ['Se', 1, 'O', 2], ['B', 1, 'Cl', 3], ['Si', 1, 'F', 4], ['Xe', 1, 'O', 3]];
  function byId(list, id) { for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i]; return list[0]; }
  function gcd(a, b) { return b ? gcd(b, a % b) : a; }
  function ionic(c, a, nc, na) { return (c.poly && nc > 1 ? '(' + c.f + ')' : c.f) + sub(nc) + (a.poly && na > 1 ? '(' + a.f + ')' : a.f) + sub(na); }
  function lowest(c, a) { var g = gcd(c.z, a.z); return { nc: a.z / g, na: c.z / g }; }
  function molName(e1, n1, e2, n2) { var second = (PRE[n2] + EL[e2].ide).replace(/[ao](?=(oxide|óxido)$)/, ''); return NAME_MOL.replace('{1}', (n1 > 1 ? PRE[n1] : '') + EL[e1].n).replace('{2}', second); }
  // Word order of compound names lives in these two strings, so a translation can reorder them.
  var NAME_IONIC = '{cation} {anion}', NAME_MOL = '{1} {2}';
  function ionName(c, a) { return NAME_IONIC.replace('{cation}', c.name).replace('{anion}', a.name); }
  function isReal(e1, n1, e2, n2) { return REAL.some(function (r) { return r[0] === e1 && r[1] === n1 && r[2] === e2 && r[3] === n2; }); }
  function pick(list) { return list[Math.floor(Math.random() * list.length)]; }
  function relabel(sim, id, fn) { var el = sim._ctl[id].input, i; for (i = 0; i < el.options.length; i++) el.options[i].textContent = fn(el.options[i].value); }
  function catLabel(c, how) { return how === 'formula' ? c.f + SUP[c.z] : how === 'name' ? c.name : c.f + SUP[c.z] + '   ' + c.name; }
  function anLabel(a, how) { return how === 'formula' ? a.f + SUPN[a.z] : how === 'name' ? a.name : a.f + SUPN[a.z] + '   ' + a.name; }
  function refresh(sim) {
    var mode = sim.get('mode'), quiz = sim.get('quiz'), st = sim.state, ion = mode === 'ionic', mol = mode === 'mol', f2n = ion && quiz === 'f2n', q = quiz !== 'off' && mode !== 'acid';
    if (mode !== 'ionic' && quiz === 'f2n') { sim.set('quiz', 'n2f'); quiz = 'n2f'; }
    var how = !q || !ion ? 'both' : (quiz === 'n2f' ? 'formula' : 'name');
    relabel(sim, 'cat', function (v) { return catLabel(byId(CAT, v), how); }); relabel(sim, 'an', function (v) { return anLabel(byId(AN, v), mode === 'acid' ? 'both' : how); });
    sim.show('cat', ion); sim.show('an', ion || mode === 'acid'); sim.show('nc', ion && !f2n); sim.show('na', ion && !f2n); sim.show('level', ion && q);
    sim.show('e1', mol); sim.show('e2', mol); sim.show('n1', mol); sim.show('n2', mol); sim.show('quiz', mode !== 'acid'); sim.show('newq', q); sim.show('check', q); sim.show('names', !q);
    if (q && !st.q) newQuestion(sim);
  }
  function newQuestion(sim) {
    var st = sim.state, mode = sim.get('mode'), lvl = sim.get('level');
    if (mode === 'ionic') { var cats = CAT.filter(function (c) { return lvl === 'poly' ? true : lvl === 'trans' ? !c.poly : !c.poly && !c.multi; }), ans = AN.filter(function (a) { return lvl === 'poly' ? true : !a.poly; }), c, a;
      do { c = pick(cats); a = pick(ans); } while (lvl === 'poly' && !c.poly && !a.poly && Math.random() < 0.7);
      st.q = { c: c, a: a, n: lowest(c, a), done: false, tries: 0 }; }
    else { var r = pick(REAL); st.q = { e1: r[0], n1: r[1], e2: r[2], n2: r[3], done: false, tries: 0 }; }
    st.fb = null; sim.message('New question. Set your answer with the controls, then press Check my answer.');
  }
  function check(sim) {
    var st = sim.state, q = st.q, mode = sim.get('mode'), quiz = sim.get('quiz'), ok, hint = '', yours, asked; if (!q) return; if (q.done) { sim.message('Already correct. Press New question.'); return; } q.tries++; st.tries++;
    if (mode === 'ionic') { var c = byId(CAT, sim.get('cat')), a = byId(AN, sim.get('an')), nc = sim.get('nc'), na = sim.get('na');
      if (quiz === 'n2f') { asked = ionName(q.c, q.a); yours = ionic(c, a, nc, na); ok = c === q.c && a === q.a && nc === q.n.nc && na === q.n.na;
        if (!ok) hint = c.f !== q.c.f ? 'Check the metal (or ammonium) you chose.' : c !== q.c ? 'Right metal, wrong charge. The Roman numeral in the name is the charge of the metal ion.' : a !== q.a ? 'Check the anion. Endings matter: -ide, -ite and -ate are different ions.' : nc * c.z !== na * a.z ? 'The charges do not cancel yet. Total positive must equal total negative.' : 'The charges cancel, but reduce the numbers to the simplest whole-number ratio.'; }
      else { asked = ionic(q.c, q.a, q.n.nc, q.n.na); yours = ionName(c, a); ok = c === q.c && a === q.a;
        if (!ok) hint = c.f !== q.c.f ? 'Check the cation. It is written first in the formula.' : c !== q.c ? 'Right metal, wrong charge. Work back from the anion: the total negative charge tells you the charge on each metal ion.' : 'Check the anion. Is it one atom (-ide) or a polyatomic ion with its own name?'; } }
    else { var e1 = sim.get('e1'), e2 = sim.get('e2'), n1 = sim.get('n1'), n2 = sim.get('n2'); asked = molName(q.e1, q.n1, q.e2, q.n2); yours = e1 + sub(n1) + e2 + sub(n2); ok = e1 === q.e1 && e2 === q.e2 && n1 === q.n1 && n2 === q.n2;
      if (!ok) hint = e1 !== q.e1 || e2 !== q.e2 ? 'Check the two elements and their order. The first word is the first element.' : 'The prefixes give the numbers of atoms: mono 1, di 2, tri 3, tetra 4, penta 5, hexa 6, hepta 7. No prefix on the first element means one.'; }
    if (ok) { q.done = true; st.right++; }
    st.fb = { ok: ok, hint: hint }; sim.addRow({ asked: asked, yours: yours, res: ok ? 'correct' : 'not yet', tries: String(q.tries) });
    sim.message(ok ? 'Correct. Press New question for another.' : 'Not yet. ' + hint);
  }

  SimKit.create({
    title: 'Building Formulas and Naming Compounds',
    tagline: 'Collect ions until the charges cancel, and the formula writes itself.',
    tryFirst: [{ label: 'Try aluminum oxide', set: { mode: 'ionic', cat: 'Al', an: 'O' } }],
    transport: false, clock: false, resetKeepsControls: true,
    controls: [
      { id: 'mode', type: 'select', label: 'Kind of compound', value: 'ionic', options: [{ value: 'ionic', label: 'Ionic (metal or ammonium + anion)' }, { value: 'mol', label: 'Molecular (two nonmetals, prefixes)' }, { value: 'acid', label: 'Acids (H⁺ + anion)' }] },
      { more: true, id: 'quiz', type: 'select', label: 'Explore or practice', value: 'off', options: [{ value: 'off', label: 'Explore: build anything' }, { value: 'n2f', label: 'Practice: name → formula' }, { value: 'f2n', label: 'Practice: formula → name (ionic)' }] },
      { more: true, id: 'level', type: 'select', label: 'Practice level', value: 'main', options: [{ value: 'main', label: '1: metals with one charge, single-atom anions' }, { value: 'trans', label: '2: add metals that need Roman numerals' }, { value: 'poly', label: '3: add polyatomic ions' }] },
      { id: 'cat', type: 'select', label: 'Cation', value: 'Na', options: CAT.map(function (c) { return { value: c.id, label: catLabel(c, 'both') }; }) },
      { id: 'nc', type: 'slider', label: 'How many cations', min: 1, max: 4, step: 1, value: 1 },
      { id: 'an', type: 'select', label: 'Anion', value: 'Cl', options: AN.map(function (a) { return { value: a.id, label: anLabel(a, 'both') }; }) },
      { id: 'na', type: 'slider', label: 'How many anions', min: 1, max: 4, step: 1, value: 1 },
      { id: 'e1', type: 'select', label: 'First element', value: 'N', options: ['B', 'C', 'Si', 'N', 'P', 'S', 'Se', 'Cl', 'Br', 'I', 'Xe'].map(function (k) { return { value: k, label: k + '   ' + EL[k].n }; }) },
      { id: 'n1', type: 'slider', label: 'Atoms of the first element', min: 1, max: 4, step: 1, value: 2 },
      { id: 'e2', type: 'select', label: 'Second element', value: 'O', options: ['O', 'F', 'Cl', 'Br', 'I', 'S', 'N'].map(function (k) { return { value: k, label: k + '   ' + EL[k].n }; }) },
      { id: 'n2', type: 'slider', label: 'Atoms of the second element', min: 1, max: 10, step: 1, value: 5 },
      { id: 'check', type: 'button', label: 'Check my answer', primary: true, onClick: check },
      { id: 'newq', type: 'button', label: 'New question', onClick: function (sim) { newQuestion(sim); } },
      { id: 'names', type: 'toggle', label: 'Show the name', value: true, hint: 'Turn off to name it yourself first.' }
    ],
    readoutsTitle: 'Practice score',
    readouts: [{ id: 'right', label: 'Correct', unit: '', fixed: 0 }, { id: 'tries', label: 'Checks made', unit: '', fixed: 0 }],
    table: { title: 'Practice log', columns: [{ id: 'asked', label: 'Asked' }, { id: 'yours', label: 'Your answer' }, { id: 'res', label: 'Result' }, { id: 'tries', label: 'Try' }], emptyText: 'Choose a practice mode. Each check is logged here.' },
    about: {
      model: [
        'Ionic compounds: the total positive charge must equal the total negative charge, in the simplest whole-number ratio. The cation is written and named first.',
        'A metal with only one common charge keeps its element name (sodium, calcium, aluminum, zinc, silver). A metal with more than one common charge needs a Roman numeral giving the charge of the ion: iron(II), iron(III).',
        'A single-atom anion ends in -ide. Polyatomic ions have their own names and stay together as a unit. Parentheses go around a polyatomic ion only when there is more than one of it.',
        'Molecular compounds (two nonmetals) use prefixes for the number of atoms. The less electronegative element is written first. Mono is left off the first element, and the a or o of a prefix is dropped before oxide: monoxide, pentoxide.',
        'Acids: an anion ending in -ide gives hydro…ic acid, -ate gives …ic acid, and -ite gives …ous acid. The number of hydrogens equals the charge of the anion.',
        'Charges, ion names and electronegativities are standard reference values.'
      ],
      limits: [
        'Only common ions are included. Mercury(I), peroxide and several others are left out.',
        'In explore mode you can build any pair of ions. A few such combinations are unstable or unknown in real life, although the formula and name still follow the rules.',
        'In the molecular mode, the sim says whether a combination is a well-known compound. Prefix names can be written for combinations that do not exist.',
        'Organic compounds and hydrates have their own naming rules and are not covered here.'
      ],
      tryThis: [
        'Build aluminum oxide. Why does it take two aluminum ions and three oxide ions?',
        'Build calcium hydroxide and ammonium sulfate. When do you need parentheses?',
        'Set two magnesium and two oxide. The charges cancel, so why is Mg₂O₂ not the formula?',
        'Compare iron(II) chloride with iron(III) chloride. Why does sodium chloride need no Roman numeral?',
        'Practice name → formula at each level until you get five in a row.',
        'Practice formula → name at level 2. How do you find the charge of the metal from the formula?',
        'Molecular: build N₂O₅ and CO. Which prefix is left off, and which vowel is dropped?',
        'Acids: compare the acids made from chloride, chlorite, chlorate and perchlorate.'
      ]
    },

    init: function (sim) { var st = sim.state; st.q = null; st.fb = null; st.right = 0; st.tries = 0; refresh(sim); },
    onControl: function (sim, id) { var st = sim.state; if (id === 'mode' || id === 'quiz' || id === 'level') { st.q = null; st.fb = null; refresh(sim); if (sim.get('quiz') === 'off' || sim.get('mode') === 'acid') sim.message(''); } else if (st.q && !st.q.done) st.fb = null; },
    update: function (sim) { var st = sim.state, q = sim.get('quiz') !== 'off' && sim.get('mode') !== 'acid'; sim.showReadout('right', q); sim.showReadout('tries', q); sim.readout('right', st.right); sim.readout('tries', st.tries); },

    draw: function (sim, ctx) {
      var st = sim.state, mode = sim.get('mode'), quiz = sim.get('quiz'), q = quiz !== 'off' && mode !== 'acid' ? st.q : null, i, x, showName = !q && sim.get('names');
      function tile(tx, ty, w, label, col, bg) { ctx.fillStyle = bg; D.roundRect(ctx, tx, ty, w, 58, 9); ctx.fill(); ctx.strokeStyle = col; ctx.lineWidth = 2; D.roundRect(ctx, tx, ty, w, 58, 9); ctx.stroke(); D.text(ctx, label, tx + w / 2, ty + 37, { size: label.length > 6 ? 16 : 21, bold: true, align: 'center', color: col }); }
      function bars(c, a, nc, na, y0) {
        var pos = nc * c.z, neg = na * a.z, u = 26;
        D.text(ctx, 'Total positive: +' + pos, 40, y0 + 19, { size: 14, bold: true, color: C.blue }); for (i = 0; i < pos; i++) { ctx.fillStyle = Math.floor(i / c.z) % 2 ? '#7fb2e5' : C.blue; ctx.fillRect(220 + i * (u + 2), y0, u, u); D.text(ctx, '+', 220 + i * (u + 2) + u / 2, y0 + 19, { size: 16, bold: true, align: 'center', color: '#ffffff' }); }
        D.text(ctx, 'Total negative: −' + neg, 40, y0 + 53, { size: 14, bold: true, color: C.red }); for (i = 0; i < neg; i++) { ctx.fillStyle = Math.floor(i / a.z) % 2 ? '#eda07d' : C.red; ctx.fillRect(220 + i * (u + 2), y0 + 34, u, u); D.text(ctx, '−', 220 + i * (u + 2) + u / 2, y0 + 53, { size: 16, bold: true, align: 'center', color: '#ffffff' }); }
        return pos - neg;
      }
      if (st.fb) D.text(ctx, st.fb.ok ? '✓ Correct' : '✗ Not yet', 770, 40, { size: 18, bold: true, align: 'right', color: st.fb.ok ? C.green : C.red });
      if (mode === 'ionic') {
        var c = byId(CAT, sim.get('cat')), a = byId(AN, sim.get('an')), nc = sim.get('nc'), na = sim.get('na');
        if (quiz === 'f2n' && q) {
          D.text(ctx, 'Name this compound:', 40, 40, { size: 16, color: grey }); D.text(ctx, ionic(q.c, q.a, q.n.nc, q.n.na), 40, 100, { size: 46, bold: true });
          D.text(ctx, 'Your answer:', 40, 160, { size: 14, color: grey }); D.text(ctx, ionName(c, a), 40, 196, { size: 28, bold: true, color: C.blue });
          if (q.done) { D.text(ctx, 'Why: ' + q.n.nc + ' × ' + q.c.f + SUP[q.c.z] + ' and ' + q.n.na + ' × ' + q.a.f + SUPN[q.a.z], 40, 250, { size: 14 }); bars(q.c, q.a, q.n.nc, q.n.na, 270);
            if (q.c.multi) D.text(ctx, 'The anions carry {neg}− in total, shared by {n} {metal} ion{s}: each is {z}+, so the name needs ({r}).'.replace('{neg}', q.n.na * q.a.z).replace('{n}', q.n.nc).replace('{metal}', q.c.multi).replace('{s}', q.n.nc > 1 ? 's' : '').replace('{z}', q.c.z).replace('{r}', ['', 'I', 'II', 'III', 'IV'][q.c.z]), 40, 370, { size: 13.5 }); }
          else { D.text(ctx, 'Find the two ions. Choose the name of each from the lists, then check.', 40, 260, { size: 14, color: grey }); D.text(ctx, 'If the metal can have more than one charge, work back from the anion to find it.', 40, 284, { size: 14, color: grey }); }
          return;
        }
        if (q) { D.text(ctx, 'Write the formula for:', 40, 34, { size: 15, color: grey }); D.text(ctx, ionName(q.c, q.a), 230, 36, { size: 22, bold: true }); }
        else D.text(ctx, 'Collect ions until the charges cancel', 40, 36, { size: 17, bold: true });
        x = 40; for (i = 0; i < nc; i++) { tile(x, 60, 84, c.f + SUP[c.z], C.blue, '#e8f1fb'); x += 92; } x += 14; for (i = 0; i < na; i++) { tile(x, 60, 84, a.f + SUPN[a.z], C.red, '#fdeee6'); x += 92; }
        var net = bars(c, a, nc, na, 150), g = gcd(nc, na), bal = net === 0, simple = bal && g === 1;
        D.text(ctx, !bal ? 'Not neutral yet: net charge ' + (net > 0 ? '+' : '−') + Math.abs(net) : simple ? 'The charges cancel: a neutral compound' : 'The charges cancel, but ' + nc + ' : ' + na + ' is not the simplest ratio. Reduce it.', 40, 256, { size: 16, bold: true, color: simple ? C.green : C.orange });
        D.text(ctx, q ? 'Your formula:' : 'Formula:', 40, 318, { size: 14, color: grey }); D.text(ctx, ionic(c, a, nc, na), 150, 328, { size: 42, bold: true, color: simple || q ? '#16202b' : '#9aa5b1' });
        if (!q) { D.text(ctx, 'Name:', 40, 384, { size: 14, color: grey }); D.text(ctx, !simple ? 'balance the charges first' : showName ? ionName(c, a) : 'name it yourself, then turn on Show the name', 150, 388, { size: simple && showName ? 26 : 15, bold: simple && showName, color: simple && showName ? C.blue : grey });
          var yy = 428; if (c.multi) { D.text(ctx, c.multi.charAt(0).toUpperCase() + c.multi.slice(1) + ' forms more than one ion, so the name needs a Roman numeral: (' + ['', 'I', 'II', 'III', 'IV'][c.z] + ') means ' + c.z + '+.', 40, yy, { size: 13.5 }); yy += 21; }
          else if (!c.poly) { D.text(ctx, c.name.charAt(0).toUpperCase() + c.name.slice(1) + ' forms only ' + c.f + SUP[c.z] + ', so no Roman numeral is needed.', 40, yy, { size: 13.5 }); yy += 21; }
          if (a.poly || c.poly) { D.text(ctx, 'A polyatomic ion stays together as a unit. Use parentheses only when there is more than one of it.', 40, yy, { size: 13.5 }); yy += 21; }
          else D.text(ctx, 'A single-atom anion takes the ending -ide.', 40, yy, { size: 13.5 }); }
        else if (q.done) D.text(ctx, q.n.nc + ' × (' + q.c.z + '+) cancels ' + q.n.na + ' × (' + q.a.z + '−).', 40, 388, { size: 15, color: C.green });
        return;
      }
      if (mode === 'mol') {
        var e1 = sim.get('e1'), e2 = sim.get('e2'), n1 = sim.get('n1'), n2 = sim.get('n2'), wrong = e1 === e2 ? 'Choose two different elements.' : EL[e1].en > EL[e2].en ? EL[e2].n.charAt(0).toUpperCase() + EL[e2].n.slice(1) + ' is less electronegative than ' + EL[e1].n + ', so it should be written first. Swap them.' : '';
        if (q) { D.text(ctx, 'Write the formula for:', 40, 34, { size: 15, color: grey }); D.text(ctx, molName(q.e1, q.n1, q.e2, q.n2), 230, 36, { size: 22, bold: true }); } else D.text(ctx, 'Two nonmetals share electrons: name them with prefixes', 40, 36, { size: 17, bold: true });
        x = 40; for (i = 0; i < n1; i++) { ctx.fillStyle = '#e8f1fb'; ctx.strokeStyle = C.blue; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(x + 26, 100, 26, 0, 6.3); ctx.fill(); ctx.stroke(); D.text(ctx, e1, x + 26, 107, { size: 19, bold: true, align: 'center', color: C.blue }); x += 60; }
        x += 12; for (i = 0; i < n2; i++) { ctx.fillStyle = '#eaf6ee'; ctx.strokeStyle = C.green; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(x + 22, 100, 22, 0, 6.3); ctx.fill(); ctx.stroke(); D.text(ctx, e2, x + 22, 107, { size: 17, bold: true, align: 'center', color: C.green }); x += 50; }
        D.text(ctx, q ? 'Your formula:' : 'Formula:', 40, 200, { size: 14, color: grey }); D.text(ctx, e1 + sub(n1) + e2 + sub(n2), 150, 210, { size: 42, bold: true });
        if (q) { if (q.done) D.text(ctx, 'Prefixes: ' + (q.n1 > 1 ? PRE[q.n1] + ' = ' + q.n1 + ',  ' : 'no prefix on the first element = 1,  ') + PRE[q.n2] + ' = ' + q.n2, 40, 270, { size: 15, color: C.green }); else D.text(ctx, 'mono 1   di 2   tri 3   tetra 4   penta 5   hexa 6   hepta 7   octa 8   nona 9   deca 10', 40, 270, { size: 14, color: grey }); return; }
        if (wrong) { D.text(ctx, wrong, 40, 270, { size: 15, bold: true, color: C.orange }); return; }
        D.text(ctx, 'Name:', 40, 268, { size: 14, color: grey }); D.text(ctx, showName ? molName(e1, n1, e2, n2) : 'name it yourself, then turn on Show the name', 150, 272, { size: showName ? 26 : 15, bold: showName, color: showName ? C.blue : grey });
        if (showName) { D.text(ctx, (n1 > 1 ? PRE[n1] + ' (' + n1 + ') + ' + EL[e1].n : EL[e1].n + ' (one atom: mono is left off the first element)'), 40, 318, { size: 14 }); D.text(ctx, PRE[n2] + ' (' + n2 + ') + ' + EL[e2].ide + (/[ao]$/.test(PRE[n2]) && e2 === 'O' ? '   →   the ' + PRE[n2].slice(-1) + ' is dropped before oxide' : ''), 40, 340, { size: 14 }); }
        D.text(ctx, isReal(e1, n1, e2, n2) ? 'This is a well-known compound.' : 'This name follows the rules, but it is not one of the well-known compounds.', 40, 384, { size: 14, bold: true, color: isReal(e1, n1, e2, n2) ? C.green : grey });
        D.text(ctx, 'mono 1   di 2   tri 3   tetra 4   penta 5   hexa 6   hepta 7   octa 8   nona 9   deca 10', 40, 440, { size: 13.5, color: grey });
        D.text(ctx, 'No charges to balance here: the prefixes simply count the atoms.', 40, 462, { size: 13.5, color: grey }); return;
      }
      // acids
      var an = byId(AN, sim.get('an')), formula = an.id === 'C2H3O2' ? 'HC₂H₃O₂' : 'H' + sub(an.z) + an.f;
      D.text(ctx, 'An acid: enough H⁺ ions to cancel the anion’s charge', 40, 36, { size: 17, bold: true });
      x = 40; for (i = 0; i < an.z; i++) { tile(x, 60, 84, 'H⁺', C.blue, '#e8f1fb'); x += 92; } x += 14; tile(x, 60, 110, an.f + SUPN[an.z], C.red, '#fdeee6');
      D.text(ctx, 'Formula:', 40, 190, { size: 14, color: grey }); D.text(ctx, formula + (an.acid ? '(aq)' : ''), 150, 200, { size: 42, bold: true });
      D.text(ctx, 'Name:', 40, 258, { size: 14, color: grey });
      if (!an.acid) { D.text(ctx, an.id === 'OH' ? 'H⁺ and OH⁻ make water, H₂O, not an acid.' : an.id === 'O' ? 'This is water, H₂O, not an acid.' : an.id === 'N' ? 'This is ammonia, NH₃, usually written that way. It is a base.' : an.id === 'P' ? 'This is phosphine, PH₃. It is not named as an acid.' : 'Adding H⁺ to hydrogen carbonate gives carbonic acid, H₂CO₃.', 150, 262, { size: 16, color: C.orange, bold: true }); }
      else { D.text(ctx, sim.get('names') ? an.acid : 'name it yourself, then turn on Show the name', 150, 262, { size: sim.get('names') ? 26 : 15, bold: sim.get('names'), color: sim.get('names') ? C.blue : grey });
        var rule = /(ide|uro)$/.test(an.name) ? '-ide  →  hydro…ic acid' : /(ate|ato)$/.test(an.name) ? '-ate  →  …ic acid' : '-ite  →  …ous acid';
        if (sim.get('names')) D.text(ctx, 'Anion: ' + an.name + '.   Rule: ' + rule, 40, 312, { size: 15 }); }
      D.text(ctx, 'The three rules', 40, 372, { size: 14, bold: true }); D.text(ctx, 'anion ends in -ide   →   hydro + stem + ic acid      (chloride → hydrochloric acid)', 40, 396, { size: 13.5 });
      D.text(ctx, 'anion ends in -ate   →   stem + ic acid                 (nitrate → nitric acid)', 40, 418, { size: 13.5 }); D.text(ctx, 'anion ends in -ite    →   stem + ous acid              (nitrite → nitrous acid)', 40, 440, { size: 13.5 });
      D.text(ctx, 'These names are for the compound dissolved in water.', 40, 468, { size: 13, color: grey });
    }
  });
})();
