// TITLE: Galvanic Cells
// Build a cell from two metal half-cells. See which is the anode, where electrons and ions move, and work out the cell voltage (with the Nernst equation at the advanced level).
(function () {
  'use strict';
  var C = SimKit.colors, D = SimKit.draw, F = 96485;
  // Standard reduction potentials in volts at 25 C (measured), for M^z+ + z e- -> M.
  var M = {
    Mg: { z: 2, E: -2.37, col: '#c9cfd6', sol: [225, 232, 240] }, Al: { z: 3, E: -1.66, col: '#d3d8de', sol: [225, 232, 240] }, Zn: { z: 2, E: -0.76, col: '#9aa3ad', sol: [225, 232, 240] },
    Fe: { z: 2, E: -0.44, col: '#777e86', sol: [205, 228, 200] }, Ni: { z: 2, E: -0.26, col: '#a8a9a0', sol: [150, 210, 160] }, Sn: { z: 2, E: -0.14, col: '#c2c5c9', sol: [225, 232, 240] },
    Pb: { z: 2, E: -0.13, col: '#5f666e', sol: [225, 232, 240] }, Cu: { z: 2, E: 0.34, col: '#c7773a', sol: [120, 175, 235] }, Ag: { z: 1, E: 0.80, col: '#e3e6e9', sol: [225, 232, 240] }
  };
  var KEYS = Object.keys(M), CONC = [2.0, 1.0, 0.10, 0.010, 0.0010];
  var SUPS = { 1: '⁺', 2: '²⁺', 3: '³⁺' };
  function ion(k) { return k + SUPS[M[k].z]; }
  function gcd(a, b) { return b ? gcd(b, a % b) : a; }
  function co(n) { return n === 1 ? '' : n + ' '; }
  function v2(x) { return (x < 0 ? '−' : '+') + Math.abs(x).toFixed(2); }
  function cell(sim) {
    var L = { k: sim.get('left'), c: CONC[+sim.get('cl')] }, Rr = { k: sim.get('right'), c: CONC[+sim.get('cr')] };
    [L, Rr].forEach(function (h) { h.m = M[h.k]; h.Eh = h.m.E + 0.0592 / h.m.z * Math.log10(h.c); });
    var leftAnode = L.Eh < Rr.Eh || (L.Eh === Rr.Eh), an = leftAnode ? L : Rr, ca = leftAnode ? Rr : L, n = an.m.z * ca.m.z / gcd(an.m.z, ca.m.z), a = n / an.m.z, b = n / ca.m.z;
    var E0 = ca.m.E - an.m.E, Q = Math.pow(an.c, a) / Math.pow(ca.c, b), E = E0 - 0.0592 / n * Math.log10(Q);
    return { L: L, R: Rr, leftAnode: leftAnode, an: an, ca: ca, n: n, a: a, b: b, E0: E0, Q: Q, E: E, dead: Math.abs(E) < 0.0005 };
  }
  function sci(x) { if (x === 0) return '0'; var e = Math.floor(Math.log10(x)), m = x / Math.pow(10, e); if (e >= -3 && e <= 3) return String(+x.toPrecision(3)); return m.toFixed(1) + ' × 10^' + e; }

  function made(c) { return c.L.k + ' (' + c.L.c + ' M) and ' + c.R.k + ' (' + c.R.c + ' M)'; }

  SimKit.create({
    title: 'Galvanic Cells',
    tagline: 'Two metals and a wire. Which way do the electrons flow?',
    tryFirst: [{ label: 'Magnesium and silver', set: { left: 'Mg', right: 'Ag' } }, { label: 'Copper left, zinc right', set: { left: 'Cu', right: 'Zn' } }],
    dt: 1 / 60, transport: false, clock: false, autoplay: true,
    controls: [
      { id: 'level', type: 'select', label: 'Level', value: 'basic', options: [{ value: 'basic', label: 'First-year: standard cells (1.0 M)' }, { value: 'adv', label: 'Advanced: concentrations, Nernst, ΔG and K' }] },
      { id: 'left', type: 'select', label: 'Left electrode', value: 'Zn', options: KEYS.map(function (k) { return { value: k, label: k + ' in ' + ion(k) + '   E° = ' + v2(M[k].E) + ' V' }; }) },
      { more: true, id: 'cl', type: 'select', label: 'Left ion concentration', value: '1', options: CONC.map(function (c, i) { return { value: String(i), label: c + ' M' }; }) },
      { id: 'right', type: 'select', label: 'Right electrode', value: 'Cu', options: KEYS.map(function (k) { return { value: k, label: k + ' in ' + ion(k) + '   E° = ' + v2(M[k].E) + ' V' }; }) },
      { more: true, id: 'cr', type: 'select', label: 'Right ion concentration', value: '1', options: CONC.map(function (c, i) { return { value: String(i), label: c + ' M' }; }) },
      { id: 'labels', type: 'toggle', label: 'Show labels and the worked answer', value: false, hint: 'Predict the anode, cathode, electron direction and voltage first, then turn on to check.' }
    ],
    readouts: [{ id: 'E', label: 'Voltmeter', unit: 'V', fixed: 2 }],
    table: { title: 'Cells tried', columns: [{ id: 'cells', label: 'Left and right' }, { id: 'an', label: 'Anode' }, { id: 'ca', label: 'Cathode' }, { id: 'E0', label: 'E°cell', unit: 'V', fixed: 2 }, { id: 'E', label: 'Ecell', unit: 'V', fixed: 3 }],
      record: function (sim) { var c = cell(sim), w = 'you predict'; if (!sim.get('labels')) return { an: w, ca: w, E0: 'you calculate', E: 'you calculate', cells: made(c) }; return { cells: made(c), an: c.an.k + ' | ' + ion(c.an.k) + ' (' + c.an.c + ' M)', ca: ion(c.ca.k) + ' (' + c.ca.c + ' M) | ' + c.ca.k, E0: c.E0, E: c.E }; } },
    about: {
      model: [
        'Each half-cell is a metal in a solution of its own ions. Standard reduction potentials are measured values at 25 °C.',
        'The half-cell with the lower (more negative) reduction potential is the anode: its metal is oxidized and the electrode loses mass. The other is the cathode: its ions are reduced and metal plates on. Away from 1 M, compare E at the actual concentrations, not E°: when two E° values are close, the concentrations can swap the anode and the cathode.',
        'Electrons leave the anode through the wire. In the salt bridge, anions move toward the anode and cations toward the cathode, keeping both solutions neutral.',
        'E°cell = E°cathode − E°anode. Potentials are never multiplied by the coefficients used to balance the electrons.',
        'Advanced: Ecell = E°cell − (0.0592 V ÷ n) log Q at 25 °C, ΔG° = −nFE°cell, and log K = nE°cell ÷ 0.0592.',
        'Two half-cells of the same metal at different concentrations make a concentration cell: E° is zero, but the dilute side acts as the anode.'
      ],
      limits: [
        'The voltmeter reads the ideal voltage with no current drawn. A real cell under load reads lower.',
        'Reactive metals such as magnesium and aluminum give lower voltages in practice because of oxide coatings and side reactions with water.',
        'Concentrations are used in place of activities. The cell does not run down while you watch.',
        'The moving dots show directions only, not real speeds or numbers.'
      ],
      tryThis: [
        'Build the zinc and copper cell. Which electrode loses mass? Which way do electrons move?',
        'Swap left and right. What changes and what stays the same?',
        'Which pair of metals gives the largest voltage? Predict it from the table of E° values first.',
        'In the silver cells, the silver half-reaction is doubled to balance electrons. Is its E° doubled?',
        'Advanced: lower the cathode ion concentration. Does the voltage rise or fall? Explain with Q.',
        'Advanced: put copper on both sides with 1.0 M and 0.0010 M. Why is there a voltage at all?'
      ]
    },
    init: function (sim) { sim.state.t = 0; var adv = sim.get('level') === 'adv'; sim.show('cl', adv); sim.show('cr', adv); },
    onControl: function (sim, id) { if (id === 'level') { var adv = sim.get('level') === 'adv'; if (!adv) { sim.set('cl', '1'); sim.set('cr', '1'); } sim.show('cl', adv); sim.show('cr', adv); } },
    step: function (sim, dt) { sim.state.t += dt; },
    update: function (sim) { var c = cell(sim); sim.readout('E', sim.get('labels') ? c.E : NaN); },
    draw: function (sim, ctx) {
      var st = sim.state, c = cell(sim), show = sim.get('labels'), adv = sim.get('level') === 'adv', t = st.t, i;
      var bx = [110, 490], bw = 200, bt = 150, bb = 300, ex = [bx[0] + 60, bx[1] + bw - 60 - 34];
      [c.L, c.R].forEach(function (h, k) {
        var isAn = (k === 0) === c.leftAnode, u = Math.min(1, 0.35 + 0.65 * Math.sqrt(h.c / 2)), s = h.m.sol;
        ctx.fillStyle = 'rgb(' + s.map(function (v) { return Math.round(255 - (255 - v) * u); }).join(',') + ')'; ctx.fillRect(bx[k] + 2, bt + 30, bw - 4, bb - bt - 32);
        ctx.strokeStyle = '#51606f'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(bx[k], bt); ctx.lineTo(bx[k], bb); ctx.lineTo(bx[k] + bw, bb); ctx.lineTo(bx[k] + bw, bt); ctx.stroke();
        var grow = c.dead || !show ? 0 : (isAn ? -3 : 3) * (0.5 + 0.5 * Math.sin(t * 1.5)); ctx.fillStyle = h.m.col; ctx.fillRect(ex[k] - grow / 2, 96, 34 + grow, 180); ctx.strokeStyle = '#3d4650'; ctx.lineWidth = 1; ctx.strokeRect(ex[k] - grow / 2, 96, 34 + grow, 180);
        D.text(ctx, h.k, ex[k] + 17, 200, { size: 16, bold: true, align: 'center' });
        D.text(ctx, h.c + ' M ' + ion(h.k), bx[k] + bw / 2, bb + 20, { size: 13.5, align: 'center' });
        if (show && !c.dead) { D.text(ctx, isAn ? 'ANODE (−)' : 'CATHODE (+)', bx[k] + bw / 2, bb + 42, { size: 15, bold: true, align: 'center', color: isAn ? C.red : C.blue }); D.text(ctx, isAn ? 'oxidation: metal dissolves' : 'reduction: metal plates on', bx[k] + bw / 2, bb + 60, { size: 12.5, align: 'center', color: '#51606f' }); }
      });
      // wire and voltmeter
      var wy = 50, x1 = ex[0] + 17, x2 = ex[1] + 17; ctx.strokeStyle = '#16202b'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(x1, 96); ctx.lineTo(x1, wy); ctx.lineTo(x2, wy); ctx.lineTo(x2, 96); ctx.stroke();
      ctx.fillStyle = '#ffffff'; ctx.strokeStyle = '#16202b'; ctx.lineWidth = 2; D.roundRect(ctx, 345, 26, 110, 48, 8); ctx.fill(); ctx.stroke(); D.text(ctx, show ? c.E.toFixed(adv ? 3 : 2) + ' V' : '? V', 400, 58, { size: 20, bold: true, align: 'center' });
      // salt bridge
      ctx.strokeStyle = '#b9a47a'; ctx.lineWidth = 18; ctx.lineJoin = 'round'; ctx.beginPath(); ctx.moveTo(bx[0] + bw - 40, 250); ctx.lineTo(bx[0] + bw - 40, 118); ctx.lineTo(bx[1] + 40, 118); ctx.lineTo(bx[1] + 40, 250); ctx.stroke(); D.text(ctx, 'salt bridge (KNO₃)', 400, 104, { size: 12, align: 'center', color: '#51606f' });
      if (show && !c.dead) {
        var dir = c.leftAnode ? 1 : -1, len = x2 - x1;
        for (i = 0; i < 6; i++) { var u2 = ((t * 0.25 + i / 6) % 1), px = c.leftAnode ? x1 + len * u2 : x2 - len * u2; if (px > 340 && px < 460) continue; ctx.beginPath(); ctx.arc(px, wy, 5, 0, 6.3); ctx.fillStyle = '#E69F00'; ctx.fill(); }
        D.text(ctx, c.leftAnode ? 'e⁻ →' : '← e⁻', c.leftAnode ? 250 : 550, wy - 10, { size: 14, bold: true, align: 'center', color: '#9a6a00' }); D.text(ctx, c.leftAnode ? 'e⁻ →' : '← e⁻', c.leftAnode ? 550 : 250, wy - 10, { size: 14, bold: true, align: 'center', color: '#9a6a00' });
        var sx0 = bx[0] + bw - 40, sx1 = bx[1] + 40; for (i = 0; i < 3; i++) { var u3 = ((t * 0.2 + i / 3) % 1), ax = dir > 0 ? sx1 - (sx1 - sx0) * u3 : sx0 + (sx1 - sx0) * u3, cx2 = dir > 0 ? sx0 + (sx1 - sx0) * u3 : sx1 - (sx1 - sx0) * u3;
          D.text(ctx, 'NO₃⁻', ax, 114, { size: 10.5, bold: true, align: 'center', color: C.red }); D.text(ctx, 'K⁺', cx2, 128, { size: 10.5, bold: true, align: 'center', color: C.blue }); }
      }
      // worked answer
      var y = 384, x = 30; function line(s, o) { o = o || {}; D.text(ctx, s, x + (o.dx || 0), y, { size: o.size || 13.5, bold: o.bold, color: o.color || '#16202b' }); if (!o.stay) y += o.gap || 21; }
      if (!show) { line('Predict: Which metal is the anode? Which way do electrons flow? Which electrode gains mass? What is the voltage?', { bold: true }); line(adv ? 'Work out E for each half-cell at its own concentration: E = E° + (0.0592 ÷ z) log [ion], where z is the charge of the ion. The lower one is oxidized.' : 'Compare the two E° values. The lower one is oxidized.', { color: '#51606f' }); return; }
      if (c.dead) { line('Same metal, same concentration: both sides are identical, so there is no voltage and nothing happens.', { bold: true, color: C.red }); return; }
      line('Anode (oxidation):    ' + co(c.a) + c.an.k + '(s) → ' + co(c.a) + ion(c.an.k) + '(aq) + ' + c.n + ' e⁻', { color: C.red, stay: true }); line('E°red = ' + v2(c.an.m.E) + ' V', { dx: 520, color: '#51606f' });
      line('Cathode (reduction):  ' + co(c.b) + ion(c.ca.k) + '(aq) + ' + c.n + ' e⁻ → ' + co(c.b) + c.ca.k + '(s)', { color: C.blue, stay: true }); line('E°red = ' + v2(c.ca.m.E) + ' V', { dx: 520, color: '#51606f' });
      line('Overall:  ' + co(c.a) + c.an.k + '(s) + ' + co(c.b) + ion(c.ca.k) + '(aq) → ' + co(c.a) + ion(c.an.k) + '(aq) + ' + co(c.b) + c.ca.k + '(s)', { bold: true });
      line('E°cell = E°cathode − E°anode = (' + v2(c.ca.m.E) + ') − (' + v2(c.an.m.E) + ') = ' + v2(c.E0) + ' V', { bold: true });
      if (adv) {
        line('Q = [' + ion(c.an.k) + ']' + (c.a > 1 ? '^' + c.a : '') + ' ÷ [' + ion(c.ca.k) + ']' + (c.b > 1 ? '^' + c.b : '') + ' = ' + sci(c.Q) + '     E = E° − (0.0592 ÷ ' + c.n + ') log Q = ' + c.E.toFixed(3) + ' V', { bold: true, color: C.green });
        var lk = c.n * c.E0 / 0.0592, e = Math.floor(lk); line('ΔG° = −nFE° = −(' + c.n + ')(96,485)(' + c.E0.toFixed(2) + ') = ' + (-(c.n * F * c.E0) / 1000).toFixed(0).replace('-', '−') + ' kJ      K = 10^(nE°/0.0592) = ' + (lk < 4 ? sci(Math.pow(10, lk)) : Math.pow(10, lk - e).toFixed(1) + ' × 10^' + e), { size: 13 });
      } else line('Electrons flow through the wire from ' + c.an.k + ' to ' + c.ca.k + '. The ' + c.an.k + ' electrode loses mass and the ' + c.ca.k + ' electrode gains mass.', { size: 13, color: '#51606f' });
    }
  });
})();
