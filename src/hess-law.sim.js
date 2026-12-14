// TITLE: Enthalpy Diagrams, Heats of Formation and Hess's Law
// Two tools in one: build a reaction's enthalpy change from heats of formation, or flip and scale step equations until they add up to a target equation.
(function () {
  'use strict';
  var C = SimKit.colors, D = SimKit.draw;
  // Standard enthalpies of formation, kJ/mol at 25 C (measured). Elements in their standard states are zero.
  var HF = { 'CH4(g)': -74.8, 'C3H8(g)': -103.8, 'C2H5OH(l)': -277.7, 'C2H2(g)': 226.7, 'CO2(g)': -393.5, 'CO(g)': -110.5, 'H2O(l)': -285.8, 'H2O(g)': -241.8, 'NH3(g)': -45.9, 'NO(g)': 90.25, 'NO2(g)': 33.2,
    'CaCO3(s)': -1206.9, 'CaO(s)': -635.1, 'Fe2O3(s)': -824.2, 'Al2O3(s)': -1675.7, 'C6H12O6(s)': -1273.3, 'SO2(g)': -296.8, 'SO3(g)': -395.7,
    'O2(g)': 0, 'N2(g)': 0, 'H2(g)': 0, 'Al(s)': 0, 'Fe(s)': 0, 'C(s)': 0, 'S(s)': 0 };
  var RX = [
    { n: 'Burning methane', r: { 'CH4(g)': 1, 'O2(g)': 2 }, p: { 'CO2(g)': 1, 'H2O(l)': 2 } },
    { n: 'Burning propane', r: { 'C3H8(g)': 1, 'O2(g)': 5 }, p: { 'CO2(g)': 3, 'H2O(l)': 4 } },
    { n: 'Burning ethanol', r: { 'C2H5OH(l)': 1, 'O2(g)': 3 }, p: { 'CO2(g)': 2, 'H2O(l)': 3 } },
    { n: 'Burning acetylene', r: { 'C2H2(g)': 2, 'O2(g)': 5 }, p: { 'CO2(g)': 4, 'H2O(l)': 2 } },
    { n: 'Making ammonia', r: { 'N2(g)': 1, 'H2(g)': 3 }, p: { 'NH3(g)': 2 } },
    { n: 'Heating limestone', r: { 'CaCO3(s)': 1 }, p: { 'CaO(s)': 1, 'CO2(g)': 1 } },
    { n: 'Thermite', r: { 'Al(s)': 2, 'Fe2O3(s)': 1 }, p: { 'Al2O3(s)': 1, 'Fe(s)': 2 } },
    { n: 'Nitrogen + oxygen in a hot engine', r: { 'N2(g)': 1, 'O2(g)': 1 }, p: { 'NO(g)': 2 } },
    { n: 'Sulfur dioxide to sulfur trioxide', r: { 'SO2(g)': 2, 'O2(g)': 1 }, p: { 'SO3(g)': 2 } },
    { n: 'Photosynthesis', r: { 'CO2(g)': 6, 'H2O(l)': 6 }, p: { 'C6H12O6(s)': 1, 'O2(g)': 6 } }
  ];
  var comb = { CO2: { r: { 'C(s)': 1, 'O2(g)': 1 }, p: { 'CO2(g)': 1 }, dH: -393.5 }, H2O: { r: { 'H2(g)': 1, 'O2(g)': 0.5 }, p: { 'H2O(l)': 1 }, dH: -285.8 } };
  var HESS = [
    { n: 'Carbon to carbon monoxide', t: { r: { 'C(s)': 1, 'O2(g)': 0.5 }, p: { 'CO(g)': 1 } }, s: [comb.CO2, { r: { 'CO(g)': 1, 'O2(g)': 0.5 }, p: { 'CO2(g)': 1 }, dH: -283.0 }] },
    { n: 'Nitrogen to nitrogen dioxide', t: { r: { 'N2(g)': 1, 'O2(g)': 2 }, p: { 'NO2(g)': 2 } }, s: [{ r: { 'N2(g)': 1, 'O2(g)': 1 }, p: { 'NO(g)': 2 }, dH: 180.5 }, { r: { 'NO(g)': 2, 'O2(g)': 1 }, p: { 'NO2(g)': 2 }, dH: -114.1 }] },
    { n: 'Sulfur to sulfur trioxide', t: { r: { 'S(s)': 1, 'O2(g)': 1.5 }, p: { 'SO3(g)': 1 } }, s: [{ r: { 'S(s)': 1, 'O2(g)': 1 }, p: { 'SO2(g)': 1 }, dH: -296.8 }, { r: { 'SO2(g)': 2, 'O2(g)': 1 }, p: { 'SO3(g)': 2 }, dH: -197.8 }] },
    { n: 'Making methane from its elements', t: { r: { 'C(s)': 1, 'H2(g)': 2 }, p: { 'CH4(g)': 1 } }, s: [{ r: { 'CH4(g)': 1, 'O2(g)': 2 }, p: { 'CO2(g)': 1, 'H2O(l)': 2 }, dH: -890.3 }, comb.CO2, comb.H2O] },
    { n: 'Making acetylene from its elements', t: { r: { 'C(s)': 2, 'H2(g)': 1 }, p: { 'C2H2(g)': 1 } }, s: [{ r: { 'C2H2(g)': 1, 'O2(g)': 2.5 }, p: { 'CO2(g)': 2, 'H2O(l)': 1 }, dH: -1299.5 }, comb.CO2, comb.H2O] }
  ];
  var MULT = [{ value: '0', label: 'not used' }, { value: '1', label: 'use as written (×1)' }, { value: '2', label: 'double (×2)' }, { value: '0.5', label: 'halve (×½)' }, { value: '-1', label: 'reverse (×−1)' }, { value: '-2', label: 'reverse and double (×−2)' }, { value: '-0.5', label: 'reverse and halve (×−½)' }];
  var SUB = '₀₁₂₃₄₅₆₇₈₉';
  function pretty(f) { return f.replace(/\d/g, function (d) { return SUB[+d]; }); }
  function coef(c) { c = Math.abs(c); if (Math.abs(c - 1) < 1e-9) return ''; if (Math.abs(c - Math.round(c)) < 1e-9) return Math.round(c) + ' '; if (Math.abs(c * 2 - Math.round(c * 2)) < 1e-9) return (c === 0.5 ? '½' : Math.round(c * 2) + '/2') + ' '; return SimKit.fmt(c, 2) + ' '; }
  function net(eq, m) { var o = {}, k; for (k in eq.r) o[k] = (o[k] || 0) - eq.r[k] * m; for (k in eq.p) o[k] = (o[k] || 0) + eq.p[k] * m; return o; }
  function addInto(a, b) { for (var k in b) a[k] = (a[k] || 0) + b[k]; return a; }
  function eqText(map) { var L = [], Rr = [], k; for (k in map) { if (map[k] < -1e-9) L.push(coef(map[k]) + pretty(k)); else if (map[k] > 1e-9) Rr.push(coef(map[k]) + pretty(k)); } return (L.join(' + ') || 'nothing') + '  →  ' + (Rr.join(' + ') || 'nothing'); }
  function same(a, b) { var k; for (k in a) if (Math.abs(a[k] - (b[k] || 0)) > 1e-9) return false; for (k in b) if (Math.abs(b[k] - (a[k] || 0)) > 1e-9) return false; return true; }
  function sgn(x, d) { return (x < 0 ? '−' : '+') + Math.abs(x).toFixed(d === undefined ? 1 : d); }
  function sumHf(side) { var s = 0, k; for (k in side) s += side[k] * HF[k]; return s; }
  function sync(sim) { var hess = sim.get('mode') === 'hess', P = HESS[+sim.get('prob')]; sim.show('rxn', !hess); sim.show('steps', !hess); sim.show('prob', hess); sim.show('m1', hess); sim.show('m2', hess); sim.show('m3', hess && P.s.length > 2); }

  SimKit.create({
    title: 'Enthalpy Diagrams and Hess’s Law',
    tagline: 'Only the start and the end matter, not the path.',
    tryFirst: 'Pick a reaction and compare where the reactants and products sit.',
    transport: false, clock: false, autoplay: true,
    controls: [
      { id: 'mode', type: 'select', label: 'Tool', value: 'form', options: [{ value: 'form', label: 'Heats of formation and the enthalpy diagram' }, { value: 'hess', label: 'Hess’s law: add up the steps' }] },
      { id: 'rxn', type: 'select', label: 'Reaction', value: '0', options: RX.map(function (r, i) { return { value: String(i), label: r.n }; }) },
      { id: 'steps', type: 'toggle', label: 'Show the sums and the answer', value: false, hint: 'Work it out with the table of values first, then turn on to check.' },
      { id: 'prob', type: 'select', label: 'Target reaction', value: '0', options: HESS.map(function (r, i) { return { value: String(i), label: r.n }; }) },
      { id: 'm1', type: 'select', label: 'Step 1', value: '0', options: MULT }, { id: 'm2', type: 'select', label: 'Step 2', value: '0', options: MULT }, { id: 'm3', type: 'select', label: 'Step 3', value: '0', options: MULT }
    ],
    about: {
      model: [
        'Heats of formation: ΔH = (sum of n × ΔHf of the products) − (sum of n × ΔHf of the reactants). Every ΔHf is multiplied by its coefficient from the balanced equation.',
        'The heat of formation of an element in its standard state is zero. That is the zero line on the diagram.',
        'The diagram shows why the formula works: take the reactants apart into elements (the reverse of forming them), then build the products from those same elements.',
        'Hess’s law: if equations add up to the target equation, their ΔH values add up to the target ΔH.',
        'Reversing an equation changes the sign of its ΔH. Multiplying an equation multiplies its ΔH by the same number.',
        'All values are measured standard values at 25 °C in kJ, per the equation as written.'
      ],
      limits: [
        'Values are for 25 °C and 1 bar with water as a liquid unless (g) is shown. Different tables differ in the last digit.',
        'The diagram shows enthalpy levels only. It says nothing about how fast a reaction goes or its activation energy.',
        'Real reactions do not usually go by way of the separate elements. The path is imaginary, which is fine for a state function.'
      ],
      tryThis: [
        'For burning methane, which contributes more to ΔH: making CO₂ or making the water? Why is O₂ missing from the math?',
        'Find an endothermic reaction in the list. Where do its products sit on the diagram compared with its reactants?',
        'Photosynthesis is the reverse of burning glucose. Predict ΔH for burning one mole of glucose.',
        'In Hess’s law mode, start with the species that appears in only one step. That fixes how to use that step.',
        'Solve the methane problem. Which species have to cancel completely?',
        'Does it matter in which order you add the steps? Use the diagram to explain.'
      ]
    },
    init: function (sim) { sync(sim); },
    onControl: function (sim, id) { if (id === 'prob') { sim.set('m1', '0'); sim.set('m2', '0'); sim.set('m3', '0'); } sync(sim); },

    draw: function (sim, ctx) {
      var y, i, k;
      if (sim.get('mode') === 'form') {
        var rx = RX[+sim.get('rxn')], show = sim.get('steps'), sR = sumHf(rx.r), sP = sumHf(rx.p), dH = sP - sR;
        D.text(ctx, eqText(net(rx, 1)), 400, 30, { size: 17, bold: true, align: 'center' });
        // diagram
        var lo = Math.min(0, sR, sP), hi = Math.max(0, sR, sP), pad = (hi - lo) * 0.12 + 1, top = 86, bot = 440;
        var Y = function (e) { return top + (hi + pad - e) / (hi - lo + 2 * pad) * (bot - top); };
        ctx.strokeStyle = '#16202b'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(46, 60); ctx.lineTo(46, 462); ctx.stroke();
        ctx.save(); ctx.translate(26, 260); ctx.rotate(-Math.PI / 2); D.text(ctx, 'Enthalpy (kJ)', 0, 0, { size: 13, align: 'center' }); ctx.restore();
        function level(e, x0, x1, col, label, val, below) { var yy = Y(e); ctx.strokeStyle = col; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(x0, yy); ctx.lineTo(x1, yy); ctx.stroke(); D.text(ctx, label, (x0 + x1) / 2, yy + (below ? 18 : -9), { size: 13, bold: true, align: 'center', color: col }); if (val !== null) D.text(ctx, val, (x0 + x1) / 2, yy + (below ? 34 : -25), { size: 12, align: 'center', color: '#51606f' }); }
        var zeroBelow = Math.max(sR, sP) > 0 && Math.min(sR, sP) >= 0 ? true : false;
        level(0, 150, 260, '#51606f', 'elements', '0 kJ', zeroBelow);
        level(sR, 60, 170, C.blue, 'reactants', show ? sgn(sR) + ' kJ' : '?', sR < 0 || (sR === 0 && !zeroBelow));
        level(sP, 240, 350, C.green, 'products', show ? sgn(sP) + ' kJ' : '?', sP < 0);
        ctx.strokeStyle = '#9aa5b1'; ctx.lineWidth = 1; ctx.setLineDash([3, 3]); ctx.beginPath(); ctx.moveTo(60, Y(0)); ctx.lineTo(380, Y(0)); ctx.stroke(); ctx.setLineDash([]);
        if (Math.abs(dH) > 0.01) { ctx.strokeStyle = C.red; ctx.fillStyle = C.red; ctx.lineWidth = 2.5; D.arrow(ctx, 372, Y(sR), 372, Y(sP), 9); ctx.setLineDash([3, 3]); ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(170, Y(sR)); ctx.lineTo(372, Y(sR)); ctx.stroke(); ctx.setLineDash([]); }
        D.text(ctx, show ? 'ΔH' : 'ΔH = ?', 380, (Y(sR) + Y(sP)) / 2 + 5, { size: 14, bold: true, color: C.red });
        D.text(ctx, 'Zero line: elements in their standard states', 60, 482, { size: 12, color: '#51606f' });
        // table
        var x = 440; y = 78; D.text(ctx, 'Substance', x, y, { size: 12.5, bold: true }); D.text(ctx, 'n', x + 150, y, { size: 12.5, bold: true, align: 'right' }); D.text(ctx, 'ΔHf (kJ/mol)', x + 250, y, { size: 12.5, bold: true, align: 'right' }); D.text(ctx, 'n × ΔHf', x + 340, y, { size: 12.5, bold: true, align: 'right' });
        function rows(side, title, col, sum) {
          y += 26; D.text(ctx, title, x, y, { size: 13, bold: true, color: col });
          for (k in side) { y += 21; D.text(ctx, pretty(k), x + 10, y, { size: 13.5 }); D.text(ctx, String(side[k]), x + 150, y, { size: 13.5, align: 'right' }); D.text(ctx, HF[k] === 0 ? '0 (element)' : sgn(HF[k], Math.abs(HF[k] % 1) > 0.09 && Math.abs(HF[k]) < 100 && (HF[k] * 100) % 10 !== 0 ? 2 : 1), x + 250, y, { size: 13.5, align: 'right' }); D.text(ctx, show ? (HF[k] === 0 ? '0' : sgn(side[k] * HF[k])) : '?', x + 340, y, { size: 13.5, align: 'right' }); }
          y += 6; ctx.strokeStyle = '#9aa5b1'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(x + 230, y); ctx.lineTo(x + 340, y); ctx.stroke(); y += 18;
          D.text(ctx, 'sum', x + 250, y, { size: 13, align: 'right', color: '#51606f' }); D.text(ctx, show ? sgn(sum) : '?', x + 340, y, { size: 13.5, bold: true, align: 'right', color: col });
        }
        rows(rx.p, 'Products', C.green, sP); rows(rx.r, 'Reactants', C.blue, sR);
        y += 36; D.text(ctx, 'ΔH = sum(products) − sum(reactants)', x, y, { size: 14, bold: true });
        y += 24; D.text(ctx, show ? 'ΔH = (' + sgn(sP) + ') − (' + sgn(sR) + ')' : 'ΔH = ( ? ) − ( ? )', x, y, { size: 14 });
        y += 26; D.text(ctx, show ? 'ΔH = ' + sgn(dH) + ' kJ   ' + (dH < 0 ? 'exothermic' : 'endothermic') : 'ΔH = ?', x, y, { size: 16, bold: true, color: C.red });
        return;
      }
      // ---- Hess's law ----
      var P = HESS[+sim.get('prob')], tgt = net(P.t, 1), total = {}, dHt = 0, used = 0, cum = [0], tH = 0, X0 = 24;
      D.text(ctx, 'Target:', X0, 34, { size: 14, bold: true, color: C.blue }); D.text(ctx, eqText(tgt), X0 + 62, 34, { size: 16, bold: true, color: C.blue }); D.text(ctx, 'ΔH = ?', 560, 34, { size: 15, bold: true, color: C.blue });
      y = 52;
      P.s.forEach(function (s, idx) {
        var m = parseFloat(sim.get('m' + (idx + 1)));
        y += 30; D.text(ctx, 'Step ' + (idx + 1) + ' as given:', X0, y, { size: 12.5, color: '#51606f' }); D.text(ctx, eqText(net(s, 1)), X0 + 104, y, { size: 13.5, color: '#51606f' }); D.text(ctx, 'ΔH = ' + sgn(s.dH) + ' kJ', 560, y, { size: 13, color: '#51606f', align: 'left' });
        y += 24;
        if (m === 0) { D.text(ctx, 'not used yet', X0 + 104, y, { size: 13.5, color: '#9aa5b1' }); }
        else { used++; var nm = net(s, m); addInto(total, nm); dHt += s.dH * m; cum.push(dHt); D.text(ctx, 'you use:', X0 + 40, y, { size: 12.5, bold: true }); D.text(ctx, eqText(nm), X0 + 104, y, { size: 15, bold: true }); D.text(ctx, 'ΔH = ' + sgn(s.dH * m) + ' kJ', 560, y, { size: 14, bold: true }); }
        tH += 0;
      });
      y += 16; ctx.strokeStyle = '#16202b'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(X0, y); ctx.lineTo(700, y); ctx.stroke();
      y += 28; D.text(ctx, 'Sum:', X0, y, { size: 14, bold: true });
      if (!used) { D.text(ctx, 'Choose how to use each step.', X0 + 104, y, { size: 14, color: '#51606f' }); }
      else {
        var ok = same(total, tgt); D.text(ctx, eqText(total), X0 + 104, y, { size: 15.5, bold: true, color: ok ? C.green : '#16202b' }); D.text(ctx, 'ΔH = ' + sgn(dHt) + ' kJ', 560, y, { size: 15, bold: true, color: ok ? C.green : '#16202b' });
        y += 30;
        if (ok) { D.text(ctx, '✓ The steps add up to the target, so ΔH(target) = ' + sgn(dHt) + ' kJ.', X0, y, { size: 15, bold: true, color: C.green }); }
        else {
          var extra = [], wrong = [];
          for (k in total) { if (Math.abs(total[k]) > 1e-9 && !(k in tgt)) extra.push(pretty(k)); }
          for (k in tgt) { if (Math.abs((total[k] || 0) - tgt[k]) > 1e-9) wrong.push(pretty(k)); }
          D.text(ctx, 'Not the target yet.', X0, y, { size: 14.5, bold: true, color: C.red });
          if (extra.length) { y += 22; D.text(ctx, 'Must cancel out completely: ' + extra.join(', '), X0, y, { size: 13.5 }); }
          if (wrong.length) { y += 22; D.text(ctx, 'Wrong amount or wrong side compared with the target: ' + wrong.join(', '), X0, y, { size: 13.5 }); }
        }
      }
      // staircase diagram
      if (used) {
        var gx = 60, gw = 640, gt = Math.max(y + 34, 330), gb = 478, mn = Math.min.apply(null, cum), mx = Math.max.apply(null, cum), span = (mx - mn) || 1;
        if (gb - gt > 60) {
          var YY = function (e) { return gt + 28 + (mx - e) / span * (gb - gt - 44); }, w = gw / cum.length;
          D.text(ctx, 'Enthalpy path of your steps (kJ)', gx, gt, { size: 12.5, bold: true, color: '#51606f' });
          for (i = 0; i < cum.length; i++) { ctx.strokeStyle = i === cum.length - 1 ? C.green : '#16202b'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(gx + i * w, YY(cum[i])); ctx.lineTo(gx + (i + 1) * w - 30, YY(cum[i])); ctx.stroke();
            D.text(ctx, i === 0 ? 'start: 0' : sgn(cum[i]), gx + i * w + 4, YY(cum[i]) + (cum[i] <= (cum[i - 1] || 0) && i ? 16 : -6), { size: 12 });
            if (i) { ctx.strokeStyle = C.red; ctx.fillStyle = C.red; ctx.lineWidth = 1.5; D.arrow(ctx, gx + i * w - 15, YY(cum[i - 1]), gx + i * w - 15, YY(cum[i]), 6); } }
        }
      }
    }
  });
})();
