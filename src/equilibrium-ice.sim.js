// TITLE: Equilibrium, Q and ICE Tables
// Choose a reaction and starting concentrations. Compare Q with K, watch the concentrations and the two rates settle, read the ICE table, then stress the system.
(function () {
  'use strict';
  var C = SimKit.colors, D = SimKit.draw, COL = [C.blue, C.orange, C.green, C.purple];
  // Kc values at the stated temperature and reaction enthalpies in kJ (measured, rounded as in common data tables).
  var RX = [
    { n: 'N₂O₄ ⇌ 2 NO₂', sp: ['N₂O₄', 'NO₂'], nu: [-1, 2], K: 0.500, T: 100, dH: 57.2, init: [1.0, 0] },
    { n: 'H₂ + I₂ ⇌ 2 HI', sp: ['H₂', 'I₂', 'HI'], nu: [-1, -1, 2], K: 50.5, T: 448, dH: -9.4, init: [1.0, 1.0, 0] },
    { n: 'PCl₅ ⇌ PCl₃ + Cl₂', sp: ['PCl₅', 'PCl₃', 'Cl₂'], nu: [-1, 1, 1], K: 0.0245, T: 250, dH: 87.9, init: [1.0, 0, 0] },
    { n: 'CO + H₂O ⇌ CO₂ + H₂', sp: ['CO', 'H₂O', 'CO₂', 'H₂'], nu: [-1, -1, 1, 1], K: 5.10, T: 527, dH: -41.2, init: [1.0, 1.0, 0, 0] },
    { n: 'N₂ + 3 H₂ ⇌ 2 NH₃', sp: ['N₂', 'H₂', 'NH₃'], nu: [-1, -3, 2], K: 0.105, T: 472, dH: -92.2, init: [1.0, 2.0, 0] },
    { n: '2 SO₂ + O₂ ⇌ 2 SO₃', sp: ['SO₂', 'O₂', 'SO₃'], nu: [-2, -1, 2], K: 280, T: 727, dH: -197.8, init: [1.0, 0.5, 0] }
  ];
  var SUP = { 2: '²', 3: '³' };
  function rx(sim) { return RX[+sim.get('rxn')]; }
  // Kc from the van 't Hoff equation for Kp, with (T1/T2)^(change in moles of gas) to turn Kp back into Kc
  function Kat(sim) { var r = rx(sim), T1 = r.T + 273.15, T2 = T1 + sim.get('dT'), dn = r.nu.reduce(function (a, b) { return a + b; }, 0); return r.K * Math.pow(T1 / T2, dn) * Math.exp(-r.dH * 1000 / 8.314 * (1 / T2 - 1 / T1)); }
  function parts(r, c) { var F = 1, B = 1, i; for (i = 0; i < c.length; i++) { if (r.nu[i] < 0) F *= Math.pow(c[i], -r.nu[i]); else B *= Math.pow(c[i], r.nu[i]); } return { F: F, B: B }; }
  function Qof(r, c) { var p = parts(r, c); return p.F > 0 ? p.B / p.F : (p.B > 0 ? Infinity : NaN); }
  function solve(r, c, K) { // signed extent that takes c to equilibrium
    var lo = -Infinity, hi = Infinity, i, k, mid;
    for (i = 0; i < c.length; i++) { if (r.nu[i] > 0) lo = Math.max(lo, -c[i] / r.nu[i]); else hi = Math.min(hi, c[i] / -r.nu[i]); }
    if (hi - lo < 1e-12) return 0;
    for (k = 0; k < 200; k++) { mid = (lo + hi) / 2; var q = Qof(r, c.map(function (v, j) { return v + r.nu[j] * mid; })); if (q < K) lo = mid; else hi = mid; }
    return (lo + hi) / 2;
  }
  function newICE(sim, why) {
    var st = sim.state, r = rx(sim), K = Kat(sim); st.K = K; st.I = st.c.slice(); st.Q0 = Qof(r, st.I); st.xi = solve(r, st.I, K);
    st.E = st.I.map(function (v, j) { return Math.max(0, v + r.nu[j] * st.xi); }); st.why = why || 'Start';
    if (why) { st.marks.push({ x: st.t, label: why, color: '#51606f' }); if (st.marks.length > 6) st.marks.shift(); sim.graph('conc').setMarkers(st.marks); sim.graph('rate').setMarkers(st.marks.map(function (m) { return { x: m.x, label: '', color: m.color }; })); }
  }
  function stress(sim, fn, why) { fn(sim.state.c); newICE(sim, why); }
  function f3(v) { return v.toFixed(3); }
  function sciK(v) { return v >= 1000 || v < 0.001 ? v.toExponential(2).replace('e', ' × 10^').replace('+', '') : SimKit.fmt(v, 3); }

  SimKit.create({
    title: 'Equilibrium, Q and ICE Tables',
    tagline: 'Compare Q with K, predict the shift, then watch it happen.',
    tryFirst: [{ label: 'Start the reaction', play: true }],
    autoplay: false,
    dt: 1 / 60, runAgain: true,
    controls: [
      { id: 'rxn', type: 'select', label: 'Reaction (all gases)', value: '0', options: RX.map(function (r, i) { return { value: String(i), label: r.n }; }) },
      { type: 'heading', label: 'Starting concentrations' },
      { id: 'c0', type: 'slider', label: 'A', min: 0, max: 2, step: 0.05, value: 1, unit: 'M' }, { id: 'c1', type: 'slider', label: 'B', min: 0, max: 2, step: 0.05, value: 0, unit: 'M' },
      { id: 'c2', type: 'slider', label: 'C', min: 0, max: 2, step: 0.05, value: 0, unit: 'M' }, { id: 'c3', type: 'slider', label: 'D', min: 0, max: 2, step: 0.05, value: 0, unit: 'M' },
      { id: 'solved', type: 'toggle', label: 'Show x and the equilibrium values', value: false, hint: 'Solve the ICE table yourself first, then turn on to check.' },
      { more: true, type: 'heading', label: 'Stress the system (Le Châtelier)' },
      { more: true, id: 'which', type: 'select', label: 'Substance', value: '0', options: [{ value: '0', label: 'A' }, { value: '1', label: 'B' }, { value: '2', label: 'C' }, { value: '3', label: 'D' }] },
      { more: true, type: 'button', label: 'Add 0.50 M of it', onClick: function (sim) { var i = +sim.get('which'); stress(sim, function (c) { c[i] += 0.5; }, 'added ' + rx(sim).sp[i]); } },
      { more: true, type: 'button', label: 'Remove half of it', onClick: function (sim) { var i = +sim.get('which'); stress(sim, function (c) { c[i] /= 2; }, 'removed ' + rx(sim).sp[i]); } },
      { more: true, type: 'button', label: 'Halve the volume', onClick: function (sim) { stress(sim, function (c) { for (var i = 0; i < c.length; i++) c[i] *= 2; }, 'volume halved'); } },
      { more: true, type: 'button', label: 'Double the volume', onClick: function (sim) { stress(sim, function (c) { for (var i = 0; i < c.length; i++) c[i] /= 2; }, 'volume doubled'); } },
      { more: true, id: 'dT', type: 'slider', label: 'Temperature change', min: -100, max: 100, step: 25, value: 0, format: function (v) { return (v > 0 ? '+' : '') + v + ' °C'; }, hint: 'Changing temperature changes K itself.' }
    ],
    readouts: [{ id: 'Q', label: 'Q right now', unit: '', sig: 3 }, { id: 'K', label: 'K at this temperature', unit: '', sig: 3 }, { id: 'rf', label: 'Forward rate', unit: 'M/s', sig: 3 }, { id: 'rr', label: 'Reverse rate', unit: 'M/s', sig: 3 }],
    graphs: [
      { id: 'conc', title: 'Concentrations against time', xLabel: 'Time (s)', yLabel: 'Concentration (M)', yMin: 0, yMaxAtLeast: 1, xMaxAtLeast: 30, height: 210, series: [{ id: 's0', label: 'A', color: COL[0] }, { id: 's1', label: 'B', color: COL[1] }, { id: 's2', label: 'C', color: COL[2] }, { id: 's3', label: 'D', color: COL[3] }] },
      { id: 'rate', title: 'Forward and reverse rates', xLabel: 'Time (s)', yLabel: 'Rate (M/s)', yMin: 0, xMaxAtLeast: 30, height: 210, series: [{ id: 'f', label: 'Forward', color: C.blue }, { id: 'r', label: 'Reverse', color: C.red }] }
    ],
    about: {
      model: [
        'Q has the same form as K but uses the concentrations right now. Q < K: too few products, the reaction runs forward. Q > K: it runs in reverse. Q = K: equilibrium.',
        'ICE table: Initial, Change, Equilibrium. The Change row follows the coefficients of the balanced equation. x is taken as positive in the direction the reaction actually shifts.',
        'The sim finds x exactly by solving the K expression numerically, so no small-x approximation is used.',
        'Concentrations move in time using simple forward and reverse rate laws whose ratio gives the right K. Equilibrium is reached when the forward and reverse rates are equal, not when they stop.',
        'Adding or removing a substance, or changing the volume, changes Q. K stays the same. Changing the temperature changes K: K rises with temperature for an endothermic reaction and falls for an exothermic one.',
        'After every stress the ICE table restarts from the concentrations just after the stress.'
      ],
      limits: [
        'The rate laws are chosen for simplicity. Real rate laws must be measured and the real reactions differ greatly in speed. The time axis is only for show.',
        'The K values are for the temperature listed. The temperature slider adjusts K with the reaction enthalpy treated as constant.',
        'Gases are treated as ideal and K is the concentration-based constant, Kc.'
      ],
      tryThis: [
        'Start N₂O₄ ⇌ 2 NO₂ with only NO₂. Which way does it shift? Is the final Q the same as when you start with only N₂O₄?',
        'Keep the solved values off. Fill in the ICE table on paper, solve for x, then check.',
        'On the rate graph, what is true at equilibrium? Are the rates zero?',
        'Halve the volume for N₂ + 3 H₂ ⇌ 2 NH₃ and for H₂ + I₂ ⇌ 2 HI. Why does only one of them shift?',
        'Add a reactant. The graph shows a spike and then a partial recovery. Does the added substance return to its old concentration?',
        'Raise the temperature of an exothermic reaction. What happens to K, and which way does the reaction shift?'
      ]
    },

    init: function (sim) {
      var st = sim.state, r = rx(sim), i; st.t = 0; st.marks = []; st.c = []; st.acc = 0;
      for (i = 0; i < 4; i++) { sim.show('c' + i, i < r.sp.length); if (i < r.sp.length) { sim.setControl('c' + i, { label: '[' + r.sp[i] + ']' }); st.c.push(sim.get('c' + i)); sim.graph('conc').setSeries('s' + i, { label: r.sp[i], hidden: false }); sim.graph('conc').set('s' + i, [[0, st.c[i]]]); } else { sim.graph('conc').setSeries('s' + i, { hidden: true }); sim.graph('conc').set('s' + i, []); } }
      var sel = sim._ctl.which.input; while (sel.options.length) sel.remove(0); r.sp.forEach(function (s, j) { var o = document.createElement('option'); o.value = String(j); o.textContent = s; sel.appendChild(o); }); sim.set('which', '0');
      sim.graph('conc').setMarkers([]); sim.graph('rate').setMarkers([]); sim.graph('rate').set('f', []); sim.graph('rate').set('r', []);
      newICE(sim); var p0 = parts(r, st.I), pe = parts(r, st.E); st.kf = 0.3 * 0.5 / Math.max(p0.F + p0.B / st.K, pe.F, 1e-6);
    },
    onControl: function (sim, id) {
      if (id === 'rxn') { var r = rx(sim), i; for (i = 0; i < 4; i++) sim.set('c' + i, r.init[i] || 0); sim.set('dT', 0); sim.reset(true); }
      else if (/^c\d$/.test(id)) sim.reset(true);
      else if (id === 'dT') newICE(sim, 'temperature ' + (sim.get('dT') > 0 ? '+' : '') + sim.get('dT') + ' °C');
    },
    step: function (sim, dt) {
      var st = sim.state, r = rx(sim), n, i, h = dt / 8, p, rate;
      for (n = 0; n < 8; n++) { p = parts(r, st.c); rate = st.kf * (p.F - p.B / st.K);
        for (i = 0; i < st.c.length; i++) { if (r.nu[i] * rate < 0) rate = Math.sign(rate) * Math.min(Math.abs(rate), 0.5 * st.c[i] / (Math.abs(r.nu[i]) * h)); }
        for (i = 0; i < st.c.length; i++) st.c[i] = Math.max(0, st.c[i] + r.nu[i] * rate * h); }
      st.t += dt; st.acc += dt;
      if (st.acc >= 0.1) { st.acc = 0; p = parts(r, st.c); for (i = 0; i < st.c.length; i++) sim.graph('conc').add('s' + i, st.t, st.c[i]); sim.graph('rate').add('f', st.t, st.kf * p.F); sim.graph('rate').add('r', st.t, st.kf * p.B / st.K); }
    },
    update: function (sim) { var st = sim.state, r = rx(sim), p = parts(r, st.c), q = Qof(r, st.c); sim.readout('Q', isFinite(q) ? q : NaN); sim.readout('K', st.K); sim.readout('rf', st.kf * p.F); sim.readout('rr', st.kf * p.B / st.K); },

    draw: function (sim, ctx) {
      var st = sim.state, r = rx(sim), n = r.sp.length, show = sim.get('solved'), dir = st.xi >= 0 ? 1 : -1, x = Math.abs(st.xi), i, y;
      var T = r.T + sim.get('dT');
      D.text(ctx, r.n, 30, 34, { size: 20, bold: true }); D.text(ctx, 'K = ' + sciK(st.K) + ' at ' + T + ' °C     ΔH = ' + (r.dH > 0 ? '+' : '−') + Math.abs(r.dH) + ' kJ (' + (r.dH > 0 ? 'endothermic' : 'exothermic') + ')', 30, 58, { size: 13.5, color: '#51606f' });
      // K expression
      var num = [], den = []; r.sp.forEach(function (s, j) { var e = Math.abs(r.nu[j]), t = '[' + s + ']' + (SUP[e] || ''); if (r.nu[j] > 0) num.push(t); else den.push(t); });
      var kx = 560; D.text(ctx, 'K =', kx - 38, 44, { size: 15, bold: true }); D.text(ctx, num.join(''), kx + 90, 34, { size: 15, bold: true, align: 'center' }); D.text(ctx, den.join(''), kx + 90, 56, { size: 15, bold: true, align: 'center' });
      ctx.strokeStyle = '#16202b'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(kx, 40); ctx.lineTo(kx + 180, 40); ctx.stroke();
      // ICE table
      var tx = 30, tw = 740, lw = 150, cwid = (tw - lw) / n, ty = 80, rh = 30;
      ctx.fillStyle = '#eef1f5'; ctx.fillRect(tx, ty, tw, rh); ctx.strokeStyle = '#c5ccd3'; ctx.lineWidth = 1;
      var nrows = show ? 5 : 4; for (i = 0; i <= nrows; i++) { ctx.beginPath(); ctx.moveTo(tx, ty + i * rh); ctx.lineTo(tx + tw, ty + i * rh); ctx.stroke(); }
      D.text(ctx, st.why === 'Start' ? 'From the start' : 'After: ' + st.why, tx + 8, ty + 20, { size: 12.5, color: '#51606f' });
      ['I  initial (M)', 'C  change', 'E  equilibrium', 'E  solved (M)'].forEach(function (s, k) { if (k === 3 && !show) return; D.text(ctx, s, tx + 8, ty + rh * (k + 1) + 20, { size: 14, bold: true }); });
      for (i = 0; i < n; i++) { var cx = tx + lw + cwid * (i + 0.5), s = r.nu[i] * dir, a = Math.abs(r.nu[i]), xs = (a === 1 ? '' : a) + 'x';
        D.text(ctx, r.sp[i], cx, ty + 21, { size: 15, bold: true, align: 'center', color: COL[i] });
        D.text(ctx, f3(st.I[i]), cx, ty + rh + 20, { size: 14.5, align: 'center' });
        D.text(ctx, x < 1e-9 ? '0' : (s > 0 ? '+' : '−') + xs, cx, ty + 2 * rh + 20, { size: 14.5, align: 'center', color: s > 0 ? C.green : C.red });
        D.text(ctx, x < 1e-9 ? f3(st.I[i]) : f3(st.I[i]) + (s > 0 ? ' + ' : ' − ') + xs, cx, ty + 3 * rh + 20, { size: 14.5, align: 'center' });
        if (show) D.text(ctx, f3(st.E[i]), cx, ty + 4 * rh + 20, { size: 14.5, bold: true, align: 'center' }); }
      y = ty + (nrows + 1) * rh + 26;
      // direction from Q vs K
      var q0 = st.Q0, qtxt = isNaN(q0) ? 'not defined (nothing present)' : (isFinite(q0) ? sciK(q0) : 'very large (no reactant present)');
      D.text(ctx, 'Q at the start of this table = ' + qtxt, tx, y, { size: 14 }); y += 24;
      var msg = x < 1e-7 ? 'Q = K: already at equilibrium. No shift.' : (dir > 0 ? 'Q < K: too few products. The reaction shifts right (forward).' : 'Q > K: too many products. The reaction shifts left (reverse).');
      D.text(ctx, msg, tx, y, { size: 15, bold: true, color: x < 1e-7 ? '#16202b' : (dir > 0 ? C.green : C.red) }); y += 26;
      if (show) { D.text(ctx, 'x = ' + (x < 0.001 && x > 0 ? x.toExponential(2) : f3(x)) + ' M     Check: put the solved E values into the K expression and you get ' + sciK(Qof(r, st.E)) + '.', tx, y, { size: 13.5 }); }
      else D.text(ctx, 'Write the K expression with the E row, solve for x, then turn the solved values back on.', tx, y, { size: 13.5, color: '#51606f' });
      // Q versus K number line (log scale)
      var bx = 60, bw = 680, by = 420; D.text(ctx, 'Q now compared with K (each tick is a factor of 10)', tx, by - 34, { size: 13, bold: true });
      ctx.strokeStyle = '#16202b'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(bx, by); ctx.lineTo(bx + bw, by); ctx.stroke();
      for (i = -4; i <= 4; i++) { var xx = bx + bw / 2 + i * bw / 8; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(xx, by - 5); ctx.lineTo(xx, by + 5); ctx.stroke(); }
      ctx.strokeStyle = C.blue; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(bx + bw / 2, by - 16); ctx.lineTo(bx + bw / 2, by + 16); ctx.stroke(); D.text(ctx, 'K', bx + bw / 2, by + 34, { size: 14, bold: true, align: 'center', color: C.blue });
      D.text(ctx, 'Q < K  shifts right →', bx, by + 34, { size: 12.5, color: C.green }); D.text(ctx, '← shifts left  Q > K', bx + bw, by + 34, { size: 12.5, color: C.red, align: 'right' });
      var qn = Qof(r, st.c), lg = isNaN(qn) ? 0 : (qn === 0 ? -4 : (isFinite(qn) ? SimKit.clamp(Math.log10(qn / st.K), -4, 4) : 4)), qx = bx + bw / 2 + lg * bw / 8;
      ctx.fillStyle = C.orange; ctx.beginPath(); ctx.moveTo(qx, by - 4); ctx.lineTo(qx - 9, by - 20); ctx.lineTo(qx + 9, by - 20); ctx.closePath(); ctx.fill(); D.text(ctx, 'Q', qx + 12, by - 12, { size: 14, bold: true, color: '#9a6a00' });
      D.text(ctx, 'Equilibrium is reached when the orange Q marker sits on K.', tx, 484, { size: 12.5, color: '#51606f' });
    }
  });
})();
