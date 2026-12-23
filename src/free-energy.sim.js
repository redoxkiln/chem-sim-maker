// TITLE: Entropy, Free Energy and Spontaneity
// Delta G = Delta H - T Delta S for real reactions. Slide the temperature, watch the three bars, find where the reaction switches, and connect Delta G to K and Q.
(function () {
  'use strict';
  var C = SimKit.colors, D = SimKit.draw, R = 8.314;
  // Standard values: dH in kJ, dS in J/K, for the equation as written (from standard formation enthalpies and standard entropies).
  var RX = [
    { n: 'Ice melting', eq: 'H₂O(s) → H₂O(l)', dH: 6.01, dS: 22.0, why: 'A liquid is more disordered than a solid: ΔS is positive.' },
    { n: 'Water boiling', eq: 'H₂O(l) → H₂O(g)', dH: 40.7, dS: 109.1, why: 'A gas forms from a liquid: ΔS is large and positive.' },
    { n: 'Making ammonia', eq: 'N₂(g) + 3 H₂(g) → 2 NH₃(g)', dH: -91.8, dS: -198.1, why: '4 moles of gas become 2: ΔS is negative.' },
    { n: 'NO₂ pairing up', eq: '2 NO₂(g) → N₂O₄(g)', dH: -57.2, dS: -175.8, why: '2 moles of gas become 1: ΔS is negative.' },
    { n: 'Heating limestone', eq: 'CaCO₃(s) → CaO(s) + CO₂(g)', dH: 178.3, dS: 160.5, why: 'A gas forms from a solid: ΔS is positive.' },
    { n: 'Cold pack', eq: 'NH₄NO₃(s) → NH₄⁺(aq) + NO₃⁻(aq)', dH: 25.7, dS: 108.7, why: 'A crystal breaks up into free ions: ΔS is positive.' },
    { n: 'Hydrogen burning', eq: '2 H₂(g) + O₂(g) → 2 H₂O(l)', dH: -571.6, dS: -326.6, why: '3 moles of gas become a liquid: ΔS is negative.' },
    { n: 'Ozone breaking down', eq: '2 O₃(g) → 3 O₂(g)', dH: -285.4, dS: 137.5, why: '2 moles of gas become 3: ΔS is positive.' },
    { n: 'Making ozone', eq: '3 O₂(g) → 2 O₃(g)', dH: 285.4, dS: -137.5, why: '3 moles of gas become 2: ΔS is negative.' },
    { n: 'Nitrogen + oxygen', eq: 'N₂(g) + O₂(g) → 2 NO(g)', dH: 180.5, dS: 24.8, why: 'Same moles of gas on each side: ΔS is small.' }
  ];
  function sg(x, d) { return (x < 0 ? '−' : '+') + Math.abs(x).toFixed(d === undefined ? 1 : d); }
  function sci(x) { if (!isFinite(x)) return 'huge'; if (x === 0) return '0'; var e = Math.floor(Math.log10(x)), m = x / Math.pow(10, e); if (e >= -2 && e <= 3) return String(+x.toPrecision(3)); return m.toFixed(1) + ' × 10^' + e; }
  function sciLog(l10) { var e = Math.floor(l10), m = Math.pow(10, l10 - e); if (e >= -2 && e <= 3) return String(+Math.pow(10, l10).toPrecision(3)); return m.toFixed(1) + ' × 10^' + e; }
  function replot(sim) { var r = RX[+sim.get('rxn')], g = sim.graph('G'), T = sim.get('T'), a = [], t; for (t = 100; t <= 2000; t += 50) a.push([t, r.dH - t * r.dS / 1000]); g.set('g', a); g.set('h', [[100, r.dH], [2000, r.dH]]);
    var mk = [{ x: T, label: T + ' K', color: '#51606f' }, { y: 0, label: 'ΔG = 0', color: C.green }]; g.setMarkers(mk); sim.show('logQ', sim.get('adv')); }

  SimKit.create({
    title: 'Entropy, Free Energy and Spontaneity',
    tagline: 'ΔG = ΔH − TΔS. Change the temperature and watch the sign of ΔG.',
    tryFirst: 'Slide the temperature until ΔG° crosses zero.',
    transport: false, clock: false, autoplay: true,
    controls: [
      { id: 'rxn', type: 'select', label: 'Process', value: '2', options: RX.map(function (r, i) { return { value: String(i), label: r.n + ':  ' + r.eq }; }) },
      { id: 'T', type: 'slider', label: 'Temperature', min: 100, max: 2000, step: 5, value: 300, unit: 'K' },
      { more: true, id: 'adv', type: 'toggle', label: 'Advanced: not at standard conditions (use Q)', value: false },
      { more: true, id: 'logQ', type: 'slider', label: 'Reaction quotient Q', min: -10, max: 10, step: 0.25, value: 0, format: function (v) { return 'Q = ' + sciLog(v); } }
    ],
    readouts: [{ id: 'dG', label: 'ΔG° at this temperature', unit: 'kJ', fixed: 1 }, { id: 'TdS', label: 'TΔS°', unit: 'kJ', fixed: 1 }, { id: 'Tx', label: 'Switch-over temperature', unit: 'K', fixed: 0 }],
    graphs: [{ id: 'G', title: 'ΔG° against temperature', xLabel: 'Temperature (K)', yLabel: 'kJ', zeroY: true, xMin: 100, xMax: 2000, height: 250, series: [{ id: 'g', label: 'ΔG° = ΔH° − TΔS°', color: C.blue }, { id: 'h', label: 'ΔH°', color: C.red, style: 'dashed' }] }],
    about: {
      model: [
        'ΔG° = ΔH° − TΔS°. Negative ΔG°: the forward process is thermodynamically favorable (spontaneous). Positive: the reverse is favorable. Zero: equilibrium under standard conditions.',
        'Watch the units: ΔH° is in kJ and ΔS° is in J/K. Divide ΔS° by 1000 before multiplying by T.',
        'When ΔH° and ΔS° have the same sign, temperature decides. The switch-over temperature is T = ΔH° ÷ ΔS°.',
        'On the graph, the line starts at ΔH° (at T = 0) and its slope is −ΔS°.',
        'K = e^(−ΔG°/RT). A negative ΔG° means K > 1.',
        'Away from standard conditions, ΔG = ΔG° + RT ln Q. The reaction runs forward when Q < K and ΔG is negative.'
      ],
      limits: [
        'ΔH° and ΔS° are treated as constant with temperature, the usual approximation. Real values drift, so switch-over temperatures are estimates.',
        'Favorable does not mean fast. Hydrogen and oxygen have a very negative ΔG° yet sit unchanged for years without a spark.',
        'Phase changes are shown at 1 atm. The water values are those at the normal melting and boiling points.'
      ],
      tryThis: [
        'Ice melting: find the temperature where ΔG° = 0. What is special about it?',
        'Making ammonia is favorable at 300 K but not at 600 K. Which term changed, ΔH° or TΔS°?',
        'Find a process that is favorable at every temperature, and one that is never favorable. What sign pattern does each have?',
        'The cold pack reaction is endothermic. Why does it happen anyway at room temperature?',
        'Predict the sign of ΔS° from the equation before you choose each process.',
        'Advanced: for making ammonia at 600 K, find the Q at which ΔG = 0. Compare it with K.'
      ]
    },
    init: function (sim) { replot(sim); },
    onControl: function (sim) { replot(sim); },
    update: function (sim) { var r = RX[+sim.get('rxn')], T = sim.get('T'), Tx = r.dH / (r.dS / 1000); sim.readout('dG', r.dH - T * r.dS / 1000); sim.readout('TdS', T * r.dS / 1000); sim.readout('Tx', r.dH * r.dS > 0 ? Tx : NaN); },
    draw: function (sim, ctx) {
      var r = RX[+sim.get('rxn')], T = sim.get('T'), TdS = T * r.dS / 1000, dG = r.dH - TdS, adv = sim.get('adv'), i;
      D.text(ctx, r.eq, 30, 34, { size: 18, bold: true }); D.text(ctx, 'ΔH° = ' + sg(r.dH) + ' kJ      ΔS° = ' + sg(r.dS) + ' J/K      ' + r.why, 30, 58, { size: 13, color: '#51606f' });
      // bars
      var vals = [['ΔH°', r.dH, C.red], ['−TΔS°', -TdS, C.orange], ['ΔG°', dG, C.blue]], mx = Math.max(Math.abs(r.dH), Math.abs(TdS), Math.abs(dG), 5), zy = 220, sc = 120 / mx, bx = 60;
      ctx.strokeStyle = '#16202b'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(bx - 20, zy); ctx.lineTo(bx + 330, zy); ctx.stroke(); D.text(ctx, '0', bx - 30, zy + 4, { size: 12, align: 'right' });
      vals.forEach(function (v, k) { var h = SimKit.clamp(v[1] * sc, -130, 130), x = bx + 20 + k * 105; ctx.fillStyle = v[2]; ctx.fillRect(x, h > 0 ? zy - h : zy, 64, Math.abs(h)); D.text(ctx, v[0], x + 32, zy + (h > 0 ? 18 : -8), { size: 14, bold: true, align: 'center' }); D.text(ctx, sg(v[1]) + ' kJ', x + 32, h > 0 ? zy - h - 6 : zy - h + 16, { size: 13, align: 'center' }); if (k < 2) D.text(ctx, k === 0 ? '+' : '=', x + 84, zy + 5, { size: 18, bold: true, align: 'center' }); });
      // worked line
      var y = 392; D.text(ctx, 'ΔG° = ΔH° − TΔS° = (' + sg(r.dH) + ' kJ) − (' + T + ' K)(' + sg(r.dS / 1000, 4) + ' kJ/K) = ' + sg(dG) + ' kJ', 30, y, { size: 14.5, bold: true });
      var fav = Math.abs(dG) < 0.05 ? 'At equilibrium under standard conditions.' : adv ? (dG < 0 ? 'At standard conditions (Q = 1): favorable at ' + T + ' K.' : 'At standard conditions (Q = 1): not favorable at ' + T + ' K.') : (dG < 0 ? 'Thermodynamically favorable (spontaneous) at ' + T + ' K.' : 'Not favorable at ' + T + ' K. The reverse process is.');
      D.text(ctx, fav, 30, y + 26, { size: 15.5, bold: true, color: dG < 0 ? C.green : C.red });
      var lnK = -dG * 1000 / (R * T), l10 = lnK / Math.LN10;
      if (!adv) { D.text(ctx, 'K = e^(−ΔG°/RT) = ' + sciLog(l10) + (dG < 0 ? '   (K > 1: products favored)' : '   (K < 1: reactants favored)'), 30, y + 52, { size: 14 });
        if (r.dH * r.dS > 0) D.text(ctx, 'Switch-over: T = ΔH° ÷ ΔS° = ' + r.dH + ' kJ ÷ ' + (r.dS / 1000).toFixed(4) + ' kJ/K = ' + Math.round(r.dH / (r.dS / 1000)) + ' K', 30, y + 76, { size: 14 });
        else D.text(ctx, 'No switch-over: ΔH° and ΔS° push the same way at every temperature.', 30, y + 76, { size: 14 }); }
      else { var lq = sim.get('logQ'), dGq = dG + R * T * lq * Math.LN10 / 1000;
        D.text(ctx, 'K = ' + sciLog(l10) + '     Q = ' + sciLog(lq) + '     ' + (Math.abs(lq - l10) < 0.13 ? 'Q ≈ K' : (lq < l10 ? 'Q < K' : 'Q > K')), 30, y + 52, { size: 14 });
        D.text(ctx, 'ΔG = ΔG° + RT ln Q = ' + sg(dG) + ' + ' + sg(R * T * lq * Math.LN10 / 1000).replace('+', '') + ' = ' + sg(dGq) + ' kJ:  ' + (Math.abs(dGq) < 0.5 ? 'at equilibrium' : (dGq < 0 ? 'at this Q it runs forward' : 'at this Q it runs in reverse')), 30, y + 76, { size: 14, bold: true, color: dGq < 0 ? C.green : C.red }); }
      // 2 x 2 sign table
      var tx = 440, ty = 96, cw = 165, ch = 62; D.text(ctx, 'The four sign cases', tx, ty - 10, { size: 14, bold: true });
      var cases = [[-1, 1, 'Always favorable'], [-1, -1, 'Favorable at LOW T'], [1, 1, 'Favorable at HIGH T'], [1, -1, 'Never favorable']];
      cases.forEach(function (c, k) { var x = tx + (k % 2) * (cw + 8), yy = ty + Math.floor(k / 2) * (ch + 8), on = Math.sign(r.dH) === c[0] && Math.sign(r.dS) === c[1];
        ctx.fillStyle = on ? '#dcebf7' : '#ffffff'; ctx.strokeStyle = on ? C.blue : '#c5ccd3'; ctx.lineWidth = on ? 2.5 : 1; D.roundRect(ctx, x, yy, cw, ch, 8); ctx.fill(); ctx.stroke();
        D.text(ctx, 'ΔH ' + (c[0] < 0 ? '−' : '+') + '    ΔS ' + (c[1] < 0 ? '−' : '+'), x + cw / 2, yy + 24, { size: 14, bold: true, align: 'center' }); D.text(ctx, c[2], x + cw / 2, yy + 46, { size: 12.5, align: 'center', color: on ? C.blue : '#51606f' }); });
      D.text(ctx, 'ΔH − means exothermic.  ΔS + means more disorder.', tx, ty + 2 * ch + 34, { size: 12.5, color: '#51606f' });
      D.text(ctx, 'Favorable does not mean fast.', tx, ty + 2 * ch + 54, { size: 12.5, color: '#51606f' });
    }
  });
})();
