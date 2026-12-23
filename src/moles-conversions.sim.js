// TITLE: Moles and Conversions
// The mole map: grams, moles, particles and liters of gas. Plus percent composition and empirical formulas, with every step worked.
(function () {
  'use strict';
  var C = SimKit.colors, D = SimKit.draw, grey = '#51606f', NA = 6.022e23, VM = 22.4;
  var AM = { H: 1.008, He: 4.003, C: 12.01, N: 14.01, O: 16.00, Na: 22.99, Mg: 24.31, Al: 26.98, P: 30.97, S: 32.06, Cl: 35.45, K: 39.10, Ca: 40.08, Fe: 55.85, Cu: 63.55 };
  var ECOL = { H: '#9aa5b1', He: '#c9a0dc', C: '#3b4652', N: '#3f73c9', O: '#d9534f', Na: '#8e7cc3', Mg: '#4aa3a3', Al: '#7f8fa6', P: '#e07b39', S: '#d4a017', Cl: '#2e9e4f', K: '#7a6fb0', Ca: '#6b8e23', Fe: '#a8551c', Cu: '#c9772b' };
  function S(f, name, comp, kind, gas) { var M = 0; comp.forEach(function (c) { M += AM[c[0]] * c[1]; }); return { f: f, name: name, comp: comp, kind: kind, gas: gas, M: M }; }
  var SUBS = [S('H₂O', 'water', [['H', 2], ['O', 1]], 'molecules'), S('CO₂', 'carbon dioxide', [['C', 1], ['O', 2]], 'molecules', 1), S('O₂', 'oxygen gas', [['O', 2]], 'molecules', 1), S('N₂', 'nitrogen gas', [['N', 2]], 'molecules', 1), S('He', 'helium', [['He', 1]], 'atoms', 1),
    S('CH₄', 'methane', [['C', 1], ['H', 4]], 'molecules', 1), S('NH₃', 'ammonia', [['N', 1], ['H', 3]], 'molecules', 1), S('NaCl', 'sodium chloride', [['Na', 1], ['Cl', 1]], 'formula units'), S('CaCO₃', 'calcium carbonate', [['Ca', 1], ['C', 1], ['O', 3]], 'formula units'),
    S('Mg(OH)₂', 'magnesium hydroxide', [['Mg', 1], ['O', 2], ['H', 2]], 'formula units'), S('Al₂(SO₄)₃', 'aluminum sulfate', [['Al', 2], ['S', 3], ['O', 12]], 'formula units'), S('H₂SO₄', 'sulfuric acid', [['H', 2], ['S', 1], ['O', 4]], 'molecules'),
    S('C₆H₁₂O₆', 'glucose', [['C', 6], ['H', 12], ['O', 6]], 'molecules'), S('C₁₂H₂₂O₁₁', 'table sugar', [['C', 12], ['H', 22], ['O', 11]], 'molecules'), S('Fe', 'iron', [['Fe', 1]], 'atoms'), S('Cu', 'copper', [['Cu', 1]], 'atoms')];
  // Mystery compounds for the empirical formula mode: [empirical composition, multiplier to molecular, note]
  var MYST = [[[['C', 1], ['H', 2], ['O', 1]], 6], [[['C', 1], ['H', 1]], 6], [[['C', 2], ['H', 5]], 2], [[['N', 1], ['O', 2]], 2], [[['P', 2], ['O', 5]], 2], [[['Fe', 2], ['O', 3]], 1], [[['C', 1], ['H', 2]], 2], [[['H', 1], ['O', 1]], 2], [[['C', 3], ['H', 4], ['O', 3]], 2], [[['C', 3], ['H', 8], ['O', 1]], 1], [[['K', 2], ['S', 1], ['O', 4]], 1], [[['C', 2], ['H', 6], ['O', 1]], 1], [[['C', 4], ['H', 5], ['N', 2], ['O', 1]], 2], [[['Na', 2], ['C', 1], ['O', 3]], 1], [[['C', 5], ['H', 7], ['N', 1]], 2]];
  function am(e) { return AM[e].toPrecision(4); }
  function sub(n) { return n === 1 ? '' : String(n).replace(/\d/g, function (d) { return '₀₁₂₃₄₅₆₇₈₉'[d]; }); }
  function fOf(comp, k) { return comp.map(function (c) { return c[0] + sub(c[1] * (k || 1)); }).join(''); }
  function ionic(comp) { return comp.some(function (c) { return ['Na', 'Mg', 'Al', 'K', 'Ca', 'Fe', 'Cu'].indexOf(c[0]) >= 0; }); }   // a metal in the formula: ions, not molecules
  function mOf(comp) { var m = 0; comp.forEach(function (c) { m += AM[c[0]] * c[1]; }); return m; }
  var SUPD = { '-': '⁻', 0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷', 8: '⁸', 9: '⁹' };
  function sig(x, n) { n = n || 3; if (x === 0) return '0'; var e = Math.floor(Math.log10(Math.abs(x))); if (e >= -3 && e < 5) return Number(x.toPrecision(n)).toFixed(Math.max(0, n - 1 - e)); var m = (x / Math.pow(10, e)).toFixed(n - 1); if (m.slice(0, 2) === '10') { m = (1).toFixed(n - 1); e += 1; } return m + ' × 10' + String(e).split('').map(function (d) { return SUPD[d]; }).join(''); }
  var UN = { g: 'g', mol: 'mol', n: 'particles', L: 'L' };
  function startVal(sim) { var a = Number(sim.get('amt')), f = sim.get('from'); return f === 'n' ? a * 1e23 : a; }
  function molesOf(sim, s) { var v = startVal(sim), f = sim.get('from'); return f === 'g' ? v / s.M : f === 'mol' ? v : f === 'n' ? v / NA : v / VM; }
  function newMyst(sim) { var st = sim.state, i; do { i = Math.floor(Math.random() * MYST.length); } while (i === st.mi); st.mi = i; sim.set('step', 0); }

  SimKit.create({
    title: 'Moles and Conversions',
    tagline: 'Grams, particles and liters of gas all connect through moles.',
    tryFirst: 'Pick what you start with and what you want to find.',
    transport: false, clock: false,
    controls: [
      { id: 'mode', type: 'select', label: 'Activity', value: 'map', options: [{ value: 'map', label: 'Mole map: convert between units' }, { value: 'pct', label: 'Percent composition' }, { value: 'emp', label: 'Empirical formula from percent' }] },
      { id: 'sub', type: 'select', label: 'Substance', value: '0', options: SUBS.map(function (s, i) { return { value: String(i), label: s.f + '   ' + s.name }; }) },
      { id: 'from', type: 'select', label: 'I am starting with', value: 'g', options: [{ value: 'g', label: 'grams' }, { value: 'mol', label: 'moles' }, { value: 'n', label: 'particles (× 10²³)' }, { value: 'L', label: 'liters of gas at STP' }] },
      { id: 'amt', type: 'slider', label: 'Starting amount', min: 0.1, max: 50, step: 0.1, value: 18, digits: 1 },
      { id: 'to', type: 'select', label: 'I want to find', value: 'n', options: [{ value: 'g', label: 'grams' }, { value: 'mol', label: 'moles' }, { value: 'n', label: 'particles' }, { value: 'L', label: 'liters of gas at STP' }, { value: 'atoms', label: 'atoms of each element' }] },
      { id: 'work', type: 'toggle', label: 'Show the worked setup', value: false },
      { id: 'step', type: 'slider', label: 'Steps revealed', min: 0, max: 5, step: 1, value: 0, digits: 0 },
      { id: 'newm', type: 'button', label: 'New mystery compound', primary: true, onClick: function (sim) { newMyst(sim); sim.message('A new compound. Try each step on paper before you reveal it.'); } }
    ],
    table: { title: 'Conversion log', columns: [{ id: 's', label: 'Substance' }, { id: 'a', label: 'Start' }, { id: 'm', label: 'Moles' }, { id: 'r', label: 'Result' }], emptyText: 'In the mole map, press Record data point to log a conversion.',
      record: function (sim) { if (sim.get('mode') !== 'map') { sim.message('The log is for the mole map activity.'); return null; } var s = SUBS[Number(sim.get('sub'))], n = molesOf(sim, s), to = sim.get('to'), f = sim.get('from');
        if ((to === 'L' || f === 'L') && !s.gas) { sim.message('Liters at STP only works for a gas. Pick a gas or a different unit.'); return null; }
        var r = to === 'g' ? sig(n * s.M) + ' g' : to === 'mol' ? sig(n) + ' mol' : to === 'n' ? sig(n * NA) + ' ' + s.kind : to === 'L' ? sig(n * VM) + ' L' : s.comp.map(function (c) { return sig(n * NA * c[1]) + ' ' + c[0]; }).join(', ');
        return { s: s.f, a: sig(startVal(sim)) + ' ' + (f === 'n' ? s.kind : UN[f]), m: sig(n), r: r }; } },
    about: {
      model: [
        'One mole is 6.022 × 10²³ particles. The molar mass in grams per mole is the formula mass from the periodic table.',
        'Every conversion goes through moles: grams ÷ molar mass, particles ÷ 6.022 × 10²³, or liters of gas at STP ÷ 22.4 L/mol.',
        'STP here means 0 °C and 1 atm, where one mole of an ideal gas takes up 22.4 L. That link only works for gases.',
        'Atoms of an element = particles of the compound × the subscript for that element.',
        'Percent composition by mass = (mass of that element in one mole ÷ molar mass) × 100.',
        'Empirical formula: treat the percents as grams in a 100 g sample, convert each to moles, divide by the smallest, then multiply if needed to reach whole numbers. The molecular formula is a whole-number multiple, found from the molar mass.',
        'Atomic masses are rounded to four significant figures. Answers are shown to three.'
      ],
      limits: [
        'Real gases at STP differ from 22.4 L/mol by a percent or so.',
        'Measured percent compositions carry error, so real mole ratios come out near whole numbers, not exactly on them. The mystery compounds here use exact percents.'
      ],
      tryThis: [
        'How many molecules are in 18.0 g of water? Set it up on paper first, then check.',
        'Which has more atoms: 10 g of iron or 10 g of copper? Predict, then test.',
        'Find the mass of 11.2 L of CO₂ at STP. How many steps does it take?',
        'One mole of table sugar and one mole of water: which has more molecules? Which has more mass?',
        'In percent composition mode, compare water and hydrogen peroxide. Why is the percent of H so small in both?',
        'In the empirical formula mode, stop at step 3. When the ratio is 1 to 1.5, what do you multiply by? What about 1 to 1.33?',
        'Why can two different compounds have the same empirical formula?'
      ]
    },
    init: function (sim) { if (sim.state.mi === undefined) { sim.state.mi = 0; } sim.message('Pick a substance and a starting amount. Follow the arrows through moles.'); },
    onControl: function (sim, id) { if (id === 'mode') sim.message(sim.get('mode') === 'map' ? 'Follow the arrows through moles.' : sim.get('mode') === 'pct' ? 'How much of the mass comes from each element?' : 'Reveal one step at a time. Try each step on paper first.'); },
    update: function (sim) { var m = sim.get('mode'); ['from', 'amt', 'to', 'work'].forEach(function (k) { sim.show(k, m === 'map'); }); sim.show('sub', m !== 'emp'); sim.show('step', m === 'emp'); sim.show('newm', m === 'emp'); },

    draw: function (sim, ctx) {
      var mode = sim.get('mode'), s = SUBS[Number(sim.get('sub'))], y, i;
      function box(x, yy, w, h, title, val, on, bad) { ctx.fillStyle = bad ? '#eef0f2' : on ? '#fff3cd' : '#e8f1fb'; ctx.strokeStyle = on ? '#c98a00' : '#7f95ad'; ctx.lineWidth = on ? 3 : 1.5; D.roundRect(ctx, x, yy, w, h, 10); ctx.fill(); ctx.stroke();
        D.text(ctx, title, x + w / 2, yy + 22, { size: 13, bold: true, align: 'center', color: grey }); D.text(ctx, val, x + w / 2, yy + 50, { size: bad ? 12 : 17, bold: !bad, align: 'center', color: bad ? grey : '#16202b' }); }
      function dbl(x0, y0, x1, y1, top, bot) { ctx.strokeStyle = '#51606f'; ctx.fillStyle = '#51606f'; ctx.lineWidth = 2; D.arrow(ctx, x0, y0, x1, y1, 8); D.arrow(ctx, x1, y1, x0, y0, 8); var mx = (x0 + x1) / 2, my = (y0 + y1) / 2;
        if (y0 === y1) { D.text(ctx, top, mx, my - 9, { size: 11.5, align: 'center' }); D.text(ctx, bot, mx, my + 19, { size: 11.5, align: 'center' }); } else { D.text(ctx, top, mx + 10, my - 3, { size: 11.5 }); D.text(ctx, bot, mx + 10, my + 13, { size: 11.5 }); } }
      if (mode === 'map') {
        var f = sim.get('from'), to = sim.get('to'), n = molesOf(sim, s), v = startVal(sim), noGas = !s.gas;
        D.text(ctx, s.f + '  ' + s.name, 30, 34, { size: 18, bold: true }); D.text(ctx, 'molar mass = ' + s.comp.map(function (c) { return (c[1] > 1 ? c[1] + '(' + am(c[0]) + ')' : am(c[0])); }).join(' + ') + ' = ' + s.M.toFixed(2) + ' g/mol', 30, 56, { size: 13, color: grey });
        var badStart = f === 'L' && noGas;
        box(30, 90, 170, 68, 'MASS', badStart ? '' : sig(n * s.M) + ' g', f === 'g'); box(315, 90, 170, 68, 'MOLES', badStart ? '' : sig(n) + ' mol', f === 'mol'); box(600, 90, 170, 68, 'PARTICLES', badStart ? '' : sig(n * NA), f === 'n');
        if (!badStart) D.text(ctx, s.kind, 685, 174, { size: 11.5, align: 'center', color: grey });
        box(315, 228, 170, 68, 'GAS VOLUME AT STP', noGas ? 'not a gas at STP' : sig(n * VM) + ' L', f === 'L', noGas);
        dbl(204, 124, 311, 124, '÷ molar mass →', '← × molar mass'); dbl(489, 124, 596, 124, '× 6.022 × 10²³ →', '← ÷ 6.022 × 10²³'); dbl(400, 162, 400, 224, '× 22.4 L/mol ↓', '÷ 22.4 L/mol ↑');
        D.text(ctx, 'Yellow = where you start.', 30, 196, { size: 12, color: grey }); D.text(ctx, 'Every path goes through moles.', 30, 213, { size: 12, color: grey });
        y = 330; ctx.strokeStyle = '#d5dbe1'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(30, y - 18); ctx.lineTo(770, y - 18); ctx.stroke();
        if (badStart || (to === 'L' && noGas)) { D.text(ctx, s.name + ' is not a gas at STP, so the 22.4 L/mol link does not apply.', 30, y + 6, { size: 14, bold: true, color: C.red }); D.text(ctx, 'Pick a gas (CO₂, O₂, N₂, He, CH₄ or NH₃) or a different unit.', 30, y + 28, { size: 13, color: grey }); return; }
        var su = f === 'n' ? s.kind : UN[f], start = sig(v) + ' ' + su, toMol = f === 'g' ? ' × (1 mol / ' + s.M.toFixed(2) + ' g)' : f === 'n' ? ' × (1 mol / 6.022 × 10²³ ' + s.kind + ')' : f === 'L' ? ' × (1 mol / 22.4 L)' : '';
        var fromMol = to === 'g' ? ' × (' + s.M.toFixed(2) + ' g / 1 mol)' : to === 'n' || to === 'atoms' ? ' × (6.022 × 10²³ ' + s.kind + ' / 1 mol)' : to === 'L' ? ' × (22.4 L / 1 mol)' : '';
        var res = to === 'g' ? sig(n * s.M) + ' g' : to === 'mol' ? sig(n) + ' mol' : to === 'L' ? sig(n * VM) + ' L' : sig(n * NA) + ' ' + s.kind;
        D.text(ctx, 'Worked setup', 30, y, { size: 14, bold: true });
        if (!sim.get('work')) { D.text(ctx, 'Hidden. Set it up on paper, then switch this on to check.', 30, y + 24, { size: 13, color: grey }); return; }
        if (f === to) { D.text(ctx, 'You already have that unit. Pick something different to find.', 30, y + 24, { size: 13.5 }); return; }
        var steps = (toMol ? 1 : 0) + (fromMol ? 1 : 0);
        D.text(ctx, start + toMol + fromMol + '  =  ' + res, 30, y + 30, { size: 14.5, bold: true, color: C.blue });
        D.text(ctx, steps === 2 ? 'Two steps: first to moles (' + sig(n) + ' mol), then on to the unit you want.' : 'One step, because moles is at one end.', 30, y + 54, { size: 12.5, color: grey });
        D.text(ctx, 'Check the units: each unit on top cancels the same unit on the bottom, leaving only the one you want.', 30, y + 73, { size: 12.5, color: grey });
        if (to === 'atoms') { y += 100; D.text(ctx, 'Atoms: multiply the particles by each subscript.', 30, y, { size: 13, bold: true }); s.comp.forEach(function (c, k) { D.text(ctx, c[0] + ':  ' + sig(n * NA) + ' × ' + c[1] + '  =  ' + sig(n * NA * c[1]) + ' atoms', 30 + (k % 2) * 370, y + 22 + Math.floor(k / 2) * 20, { size: 13.5, color: C.blue, bold: true }); }); }
        return;
      }
      if (mode === 'pct') {
        D.text(ctx, 'Percent composition of ' + s.f + '  (' + s.name + ')', 30, 34, { size: 18, bold: true }); D.text(ctx, 'What share of the mass of one mole comes from each element?', 30, 56, { size: 13, color: grey });
        var x = 30; s.comp.forEach(function (c) { var w = 740 * AM[c[0]] * c[1] / s.M; ctx.fillStyle = ECOL[c[0]]; ctx.fillRect(x, 80, w, 46); if (w > 34) D.text(ctx, c[0], x + w / 2, 108, { size: 15, bold: true, align: 'center', color: '#ffffff' }); x += w; }); ctx.strokeStyle = '#51606f'; ctx.lineWidth = 1.5; ctx.strokeRect(30, 80, 740, 46);
        y = 168; ['Element', 'Atoms', '× atomic mass', '= mass in 1 mol', 'Percent by mass'].forEach(function (h, k) { D.text(ctx, h, 40 + k * 148, y, { size: 13, bold: true, color: grey }); });
        s.comp.forEach(function (c, k) { var yy = y + 30 + k * 30, m = AM[c[0]] * c[1]; ctx.fillStyle = ECOL[c[0]]; ctx.fillRect(40, yy - 13, 14, 14); D.text(ctx, c[0], 62, yy, { size: 15, bold: true }); D.text(ctx, String(c[1]), 188, yy, { size: 15 }); D.text(ctx, am(c[0]) + ' g/mol', 336, yy, { size: 15 }); D.text(ctx, m.toFixed(2) + ' g', 484, yy, { size: 15 }); D.text(ctx, (100 * m / s.M).toFixed(2) + ' %', 632, yy, { size: 15, bold: true, color: C.blue }); });
        y += 30 + s.comp.length * 30 + 4; ctx.strokeStyle = '#51606f'; ctx.beginPath(); ctx.moveTo(40, y - 18); ctx.lineTo(760, y - 18); ctx.stroke(); D.text(ctx, 'Molar mass', 40, y + 2, { size: 14, bold: true }); D.text(ctx, s.M.toFixed(2) + ' g', 484, y + 2, { size: 15, bold: true }); D.text(ctx, '100.00 %', 632, y + 2, { size: 15, bold: true });
        var c0 = s.comp[0], m0 = AM[c0[0]] * c0[1]; y += 44; D.text(ctx, 'Example:  % ' + c0[0] + ' = (' + m0.toFixed(2) + ' g ÷ ' + s.M.toFixed(2) + ' g) × 100 = ' + (100 * m0 / s.M).toFixed(2) + ' %', 40, y, { size: 14.5, color: C.blue, bold: true });
        D.text(ctx, 'The percents do not follow the subscripts. A few heavy atoms can outweigh many light ones.', 40, y + 26, { size: 13, color: grey });
        if (s.comp.length === 1) D.text(ctx, 'This is an element, so it is 100 % itself. Pick a compound.', 40, y + 48, { size: 13, color: grey });
        return;
      }
      // empirical formula
      var my = MYST[sim.state.mi], comp = my[0], k = my[1], Me = mOf(comp), step = Number(sim.get('step')), pct = comp.map(function (c) { return 100 * AM[c[0]] * c[1] / Me; }), mol = comp.map(function (c, j) { return pct[j] / AM[c[0]]; }), small = Math.min.apply(null, mol), ratio = mol.map(function (m) { return m / small; });
      var minSub = Math.min.apply(null, comp.map(function (c) { return c[1]; })), mult = minSub;   // dividing by the smallest gives subscripts ÷ minSub
      D.text(ctx, 'Mystery compound', 30, 34, { size: 18, bold: true }); D.text(ctx, 'Lab analysis:  ' + comp.map(function (c, j) { return pct[j].toFixed(2) + ' % ' + c[0]; }).join(',   ') + '        Molar mass: ' + (Me * k).toFixed(1) + ' g/mol', 30, 60, { size: 14.5 });
      var cols = [150, 290, 430, 570], heads = ['1  Grams in 100 g', '2  Moles', '3  ÷ smallest', '4  Whole numbers']; y = 104; D.text(ctx, 'Element', 40, y, { size: 13, bold: true, color: grey }); heads.forEach(function (h, j) { D.text(ctx, h, cols[j], y, { size: 13, bold: true, color: step > j ? '#16202b' : '#b0b8c1' }); });
      comp.forEach(function (c, j) { var yy = y + 30 + j * 30; ctx.fillStyle = ECOL[c[0]]; ctx.fillRect(40, yy - 13, 14, 14); D.text(ctx, c[0], 62, yy, { size: 15, bold: true });
        if (step > 0) D.text(ctx, pct[j].toFixed(2) + ' g', cols[0], yy, { size: 14.5 }); if (step > 1) D.text(ctx, mol[j].toFixed(3) + ' mol', cols[1], yy, { size: 14.5 }); if (step > 2) D.text(ctx, ratio[j].toFixed(2), cols[2], yy, { size: 14.5 }); if (step > 3) D.text(ctx, String(c[1]), cols[3], yy, { size: 15, bold: true, color: C.blue }); });
      y += 30 + comp.length * 30 + 14; var notes = ['Press the slider to reveal step 1. Try each step on paper first.',
        'Step 1: Pretend you have exactly 100 g. Then each percent is that many grams.',
        'Step 2: Grams ÷ atomic mass gives moles of each element. Example: ' + pct[0].toFixed(2) + ' g ÷ ' + am(comp[0][0]) + ' g/mol = ' + mol[0].toFixed(3) + ' mol ' + comp[0][0] + '.',
        'Step 3: Divide every mole amount by the smallest one (' + small.toFixed(3) + ' mol) to get the simplest ratio.',
        mult === 1 ? 'Step 4: The ratios are already whole numbers, so they are the subscripts.' : 'Step 4: Not all whole numbers yet. Multiply every ratio by ' + mult + ' to clear the fraction.',
        ionic(comp) ? 'Step 5: This compound is ionic, so it has no molecules and no molecular formula. The empirical formula is the formula.' : 'Step 5: Molar mass ÷ empirical formula mass = ' + (Me * k).toFixed(1) + ' ÷ ' + Me.toFixed(1) + ' = ' + k + '. ' + (k === 1 ? 'The molecular formula is the same as the empirical formula.' : 'Multiply every subscript by ' + k + '.')];
      D.text(ctx, notes[step], 40, y, { size: 13.5, color: step ? '#16202b' : grey });
      if (step === 3 && mult > 1) D.text(ctx, 'Watch for ratios ending in .5 (× 2), .33 or .67 (× 3), .25 or .75 (× 4). Do not round them away.', 40, y + 22, { size: 12.5, color: C.red });
      if (step >= 4) D.text(ctx, 'Empirical formula:  ' + fOf(comp) + '     (formula mass ' + Me.toFixed(2) + ' g/mol)', 40, y + 46, { size: 17, bold: true, color: C.blue });
      if (step >= 5) D.text(ctx, ionic(comp) ? 'Formula unit:  ' + fOf(comp) : 'Molecular formula:  ' + fOf(comp, k), 40, y + 78, { size: 17, bold: true, color: C.green || C.blue });
    }
  });
})();
