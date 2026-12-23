// TITLE: Limiting Reactant and BCA Tables
// Choose a reaction and the amounts of the two reactants. See which runs out first, the Before-Change-After table in moles, the leftover excess and the yield.
(function () {
  'use strict';
  var C = SimKit.colors, D = SimKit.draw, COL = [C.blue, C.red, C.green, C.purple];
  var RX = [
    { sp: ['H₂', 'O₂', 'H₂O'], nu: [-2, -1, 2], M: [2.016, 32.00, 18.02] },
    { sp: ['N₂', 'H₂', 'NH₃'], nu: [-1, -3, 2], M: [28.01, 2.016, 17.03] },
    { sp: ['Mg', 'O₂', 'MgO'], nu: [-2, -1, 2], M: [24.31, 32.00, 40.30] },
    { sp: ['CH₄', 'O₂', 'CO₂', 'H₂O'], nu: [-1, -2, 1, 2], M: [16.04, 32.00, 44.01, 18.02] },
    { sp: ['Al', 'Cl₂', 'AlCl₃'], nu: [-2, -3, 2], M: [26.98, 70.90, 133.33] },
    { sp: ['Fe₂O₃', 'CO', 'Fe', 'CO₂'], nu: [-1, -3, 2, 3], M: [159.69, 28.01, 55.85, 44.01] },
    { sp: ['Fe', 'O₂', 'Fe₂O₃'], nu: [-4, -3, 2], M: [55.85, 32.00, 159.69] }
  ];
  // Unrounded molar masses, in the same order, used only for the mass check so that both sides add up.
  var MX = [[2.016, 32.00, 18.016], [28.014, 2.016, 17.031], [24.305, 32.00, 40.305], [16.043, 32.00, 44.011, 18.016], [26.982, 70.90, 133.332], [159.69, 28.011, 55.845, 44.011], [55.845, 32.00, 159.69]].map(fixM);
  // every product mass is made from the reactant masses, so mass before = mass after
  function fixM(M, k) { var r = RX[k], L = 0, P = 0, i; for (i = 0; i < M.length; i++) { if (r.nu[i] < 0) L -= r.nu[i] * M[i]; else P += r.nu[i] * M[i]; } return M.map(function (m, j) { return r.nu[j] > 0 ? m * L / P : m; }); }
  function eq(r) { var L = [], P = []; r.sp.forEach(function (s, i) { var c = Math.abs(r.nu[i]), t = (c === 1 ? '' : c + ' ') + s; if (r.nu[i] < 0) L.push(t); else P.push(t); }); return L.join(' + ') + ' → ' + P.join(' + '); }
  function f(x, n) { return SimKit.fmt(x, n || 3); }
  function calc(sim) {
    var r = RX[+sim.get('rxn')], g = sim.get('unit') === 'g', a = [sim.get('a1'), sim.get('a2')], mol = a.map(function (v, i) { return g ? v / r.M[i] : v; });
    var per = mol.map(function (m, i) { return m / -r.nu[i]; }), xi = Math.min(per[0], per[1]), lim = Math.abs(per[0] - per[1]) < 1e-9 ? -1 : (per[0] < per[1] ? 0 : 1);
    var B = r.sp.map(function (s, i) { return i < 2 ? mol[i] : 0; }), Ch = r.nu.map(function (n) { return n * xi; }), A = B.map(function (b, i) { return Math.max(0, b + Ch[i]); });
    return { r: r, g: g, a: a, mol: mol, per: per, xi: xi, lim: lim, B: B, Ch: Ch, A: A };
  }
  function units(sim) { var g = sim.get('unit') === 'g', r = RX[+sim.get('rxn')]; [0, 1].forEach(function (i) { sim.setControl('a' + (i + 1), g ? { min: 0, max: 200, step: 1, label: 'Mass of ' + r.sp[i] + ' (g)' } : { min: 0, max: 10, step: 0.25, label: 'Moles of ' + r.sp[i] }); }); }

  SimKit.create({
    title: 'Limiting Reactant and BCA Tables',
    tagline: 'The reactant that runs out first decides how much you can make.',
    tryFirst: [{ label: '3 mol H₂ + 3 mol O₂', set: { rxn: '0', unit: 'mol', a1: 3, a2: 3 } }],
    transport: false, clock: false, autoplay: true,
    controls: [
      { id: 'rxn', type: 'select', label: 'Reaction', value: '0', options: RX.map(function (r, i) { return { value: String(i), label: eq(r) }; }) },
      { more: true, id: 'unit', type: 'select', label: 'Amounts given in', value: 'mol', options: [{ value: 'mol', label: 'moles' }, { value: 'g', label: 'grams' }] },
      { id: 'a1', type: 'slider', label: 'A', min: 0, max: 10, step: 0.25, value: 3 }, { id: 'a2', type: 'slider', label: 'B', min: 0, max: 10, step: 0.25, value: 2 },
      { more: true, id: 'pct', type: 'slider', label: 'Percent yield actually obtained', min: 40, max: 100, step: 1, value: 100, unit: '%' },
      { id: 'show', type: 'toggle', label: 'Show the Change and After rows and the answer', value: false, hint: 'Fill in the table yourself first, then turn on to check.' }
    ],
    table: { title: 'Trials', columns: [{ id: 'rx', label: 'Reaction' }, { id: 'a', label: 'Reactant 1' }, { id: 'b', label: 'Reactant 2' }, { id: 'lim', label: 'Limiting' }, { id: 'y', label: 'Theoretical yield' }],
      record: function (sim) { var c = calc(sim), r = c.r, u = c.g ? ' g ' : ' mol '; return { rx: eq(r), a: c.a[0] + u + r.sp[0], b: c.a[1] + u + r.sp[1], lim: sim.get('show') ? (c.lim < 0 ? 'neither' : r.sp[c.lim]) : '?', y: sim.get('show') ? f(c.A[2] * r.M[2]) + ' g ' + r.sp[2] : '?' }; } },
    about: {
      model: [
        'BCA table: Before, Change, After, always in moles. The Change row follows the coefficients of the balanced equation: reactants go down, products go up.',
        'To find the limiting reactant, divide the moles of each reactant by its coefficient. The smaller result runs out first. Comparing moles (or grams) directly gives the wrong answer whenever the coefficients differ.',
        'Amounts in grams must be turned into moles first, using molar mass. Convert the After row back to grams at the end.',
        'Theoretical yield is the product in the After row. Percent yield = actual ÷ theoretical × 100.',
        'Mass is conserved: total grams before equals total grams after. The sim shows the check.'
      ],
      limits: [
        'The reaction is taken to run until the limiting reactant is completely gone.',
        'The particle picture is scaled down: it shows the ratio, not the real number of particles.',
        'Molar masses are rounded as on a standard periodic table.'
      ],
      tryThis: [
        'For 2 H₂ + O₂, start with 3 mol of each. Which is limiting? Why is it not the one with the smaller coefficient?',
        'Find amounts where neither reactant is left over. What is true about their mole ratio?',
        'Switch to grams. Start with 10 g of H₂ and 10 g of O₂. Which is limiting, and by how much?',
        'Double only the excess reactant. What happens to the yield?',
        'Keep the answer off, fill in the BCA table on paper, then check.'
      ]
    },
    init: function (sim) { units(sim); },
    onControl: function (sim, id) { if (id === 'rxn' || id === 'unit') { var g = sim.get('unit') === 'g', r = RX[+sim.get('rxn')]; units(sim); sim.set('a1', g ? Math.round(3 * r.M[0]) > 200 ? 200 : Math.round(3 * r.M[0]) : 3); sim.set('a2', g ? Math.min(200, Math.round(2 * r.M[1])) : 2); } },
    draw: function (sim, ctx) {
      var c = calc(sim), r = c.r, n = r.sp.length, show = sim.get('show'), i, y;
      D.text(ctx, eq(r), 400, 32, { size: 19, bold: true, align: 'center' });
      var tx = 30, tw = 740, lw = 170, cw = (tw - lw) / n, ty = 46, rh = 27, rows = [];
      if (c.g) rows.push(['Given (g)', c.a.map(function (v) { return f(v, 4); }).concat(['', '']), '#51606f']);
      if (c.g) rows.push(['÷ molar mass (g/mol)', r.M.map(function (m) { return m < 10 ? m.toFixed(3) : m.toFixed(2); }), '#51606f']);
      rows.push(['B  before (mol)', c.B.map(function (v) { return f(v); }), '#16202b', true]);
      rows.push(['C  change (mol)', c.Ch.map(function (v) { return show ? (v > 0 ? '+' : '−') + f(Math.abs(v)) : '?'; }), null, true]);
      rows.push(['A  after (mol)', c.A.map(function (v) { return show ? f(v) : '?'; }), '#16202b', true]);
      if (c.g) rows.push(['After (g)', c.A.map(function (v, k) { return show ? f(v * r.M[k]) : '?'; }), '#51606f']);
      ctx.fillStyle = '#eef1f5'; ctx.fillRect(tx, ty, tw, rh);
      for (i = 0; i < n; i++) D.text(ctx, r.sp[i], tx + lw + cw * (i + 0.5), ty + 19, { size: 15, bold: true, align: 'center', color: COL[i] });
      rows.forEach(function (row, k) { var yy = ty + rh * (k + 1); ctx.strokeStyle = '#d5dae0'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(tx, yy); ctx.lineTo(tx + tw, yy); ctx.stroke();
        D.text(ctx, row[0], tx + 8, yy + 19, { size: 13.5, bold: !!row[3], color: row[2] || '#16202b' });
        for (i = 0; i < n; i++) { var v = row[1][i]; if (v === undefined || v === '') continue; D.text(ctx, v, tx + lw + cw * (i + 0.5), yy + 19, { size: 14, bold: !!row[3], align: 'center', color: row[2] || (v.charAt(0) === '+' ? C.green : (v === '?' ? '#16202b' : C.red)) }); } });
      y = ty + rh * (rows.length + 1) + 24;
      // reasoning
      if (show) {
        D.text(ctx, 'Moles ÷ coefficient:   ' + r.sp[0] + ': ' + f(c.mol[0]) + ' ÷ ' + (-r.nu[0]) + ' = ' + f(c.per[0]) + '        ' + r.sp[1] + ': ' + f(c.mol[1]) + ' ÷ ' + (-r.nu[1]) + ' = ' + f(c.per[1]), tx, y, { size: 14 }); y += 24;
        D.text(ctx, c.xi === 0 ? 'One reactant is missing, so nothing reacts.' : (c.lim < 0 ? 'Neither is limiting: both run out together.' : 'The smaller result wins: ' + r.sp[c.lim] + ' is the limiting reactant.  ' + f(c.A[1 - c.lim]) + ' mol of ' + r.sp[1 - c.lim] + ' is left over.'), tx, y, { size: 15, bold: true, color: C.red }); y += 24;
        var th = c.A[2] * r.M[2], pct = sim.get('pct'); D.text(ctx, 'Theoretical yield: ' + f(c.A[2]) + ' mol = ' + f(th) + ' g of ' + r.sp[2] + (pct < 100 ? '      Actual at ' + pct + '%: ' + f(th * pct / 100) + ' g' : ''), tx, y, { size: 14.5, bold: true, color: C.green }); y += 22;
        var mb = 0, ma = 0; for (i = 0; i < n; i++) { mb += c.B[i] * MX[RX.indexOf(r)][i]; ma += c.A[i] * MX[RX.indexOf(r)][i]; } D.text(ctx, 'Mass check: ' + f(mb, 4) + ' g before, ' + f(ma, 4) + ' g after.', tx, y, { size: 12.5, color: '#51606f' });
      } else { D.text(ctx, 'Which reactant runs out first? Divide each reactant’s moles by its coefficient and compare.', tx, y, { size: 14.5, bold: true }); y += 24; D.text(ctx, 'Then fill in the Change and After rows using the coefficients.', tx, y, { size: 13.5, color: '#51606f' }); y += 46; }
      // particle picture
      var top = Math.max(y + 22, 330), bh = 480 - top - 8, scale = 4 / Math.max(1, Math.max(c.mol[0], c.mol[1], 0.01) / 6);
      [['Before', c.B], ['After', show ? c.A : null]].forEach(function (bx, k) { var x0 = tx + k * 380, w = 360; ctx.fillStyle = '#ffffff'; ctx.strokeStyle = '#7b8794'; ctx.lineWidth = 1.5; ctx.fillRect(x0, top, w, bh); ctx.strokeRect(x0, top, w, bh); D.text(ctx, bx[0], x0 + 8, top - 6, { size: 13, bold: true });
        if (!bx[1]) { D.text(ctx, '?', x0 + w / 2, top + bh / 2 + 8, { size: 28, bold: true, align: 'center', color: '#9aa5b1' }); return; }
        var px = 0, py = 0, per = Math.floor((w - 16) / 15); bx[1].forEach(function (m, s) { var cnt = m > 1e-9 ? SimKit.clamp(Math.round(m * scale), 1, 140) : 0, j; for (j = 0; j < cnt; j++) { var X = x0 + 14 + px * 15, Y = top + 14 + py * 15; if (Y < top + bh - 6) { ctx.beginPath(); ctx.arc(X, Y, 5.5, 0, 6.3); ctx.fillStyle = COL[s]; ctx.fill(); } px++; if (px >= per) { px = 0; py++; } } }); });
      if (bh > 30) { var lx = tx + 100; r.sp.forEach(function (s, k) { ctx.beginPath(); ctx.arc(lx, top - 10, 5.5, 0, 6.3); ctx.fillStyle = COL[k]; ctx.fill(); D.text(ctx, s, lx + 10, top - 5, { size: 12.5 }); lx += 28 + s.length * 8; }); }
    }
  });
})();
