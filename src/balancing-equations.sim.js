// TITLE: Balancing Equations
// Change the coefficients until every kind of atom is equal on both sides. The picture and the atom tally update as you go.
(function () {
  'use strict';
  var C = SimKit.colors, D = SimKit.draw;
  var ACOL = { H: '#e9ecef', O: '#D1343B', C: '#3d4650', N: '#2D5FD0', Fe: '#b4622a', Al: '#aab3bd', Cl: '#3aa655', Na: '#8f5fd0', Mg: '#7fb8a4', S: '#e3b505', K: '#b06ad0', Ca: '#8fa3b8', P: '#e07b28', Cu: '#c7773a', Ag: '#cfd6dd' };
  // Each species: display formula and atom counts. sol = smallest whole-number coefficients.
  var EQ = [
    { l: [['H₂', { H: 2 }], ['O₂', { O: 2 }]], r: [['H₂O', { H: 2, O: 1 }]], sol: [2, 1, 2] },
    { l: [['N₂', { N: 2 }], ['H₂', { H: 2 }]], r: [['NH₃', { N: 1, H: 3 }]], sol: [1, 3, 2] },
    { l: [['Mg', { Mg: 1 }], ['O₂', { O: 2 }]], r: [['MgO', { Mg: 1, O: 1 }]], sol: [2, 1, 2] },
    { l: [['Na', { Na: 1 }], ['Cl₂', { Cl: 2 }]], r: [['NaCl', { Na: 1, Cl: 1 }]], sol: [2, 1, 2] },
    { l: [['CH₄', { C: 1, H: 4 }], ['O₂', { O: 2 }]], r: [['CO₂', { C: 1, O: 2 }], ['H₂O', { H: 2, O: 1 }]], sol: [1, 2, 1, 2] },
    { l: [['Al', { Al: 1 }], ['Cl₂', { Cl: 2 }]], r: [['AlCl₃', { Al: 1, Cl: 3 }]], sol: [2, 3, 2] },
    { l: [['Fe', { Fe: 1 }], ['O₂', { O: 2 }]], r: [['Fe₂O₃', { Fe: 2, O: 3 }]], sol: [4, 3, 2] },
    { l: [['KClO₃', { K: 1, Cl: 1, O: 3 }]], r: [['KCl', { K: 1, Cl: 1 }], ['O₂', { O: 2 }]], sol: [2, 2, 3] },
    { l: [['C₃H₈', { C: 3, H: 8 }], ['O₂', { O: 2 }]], r: [['CO₂', { C: 1, O: 2 }], ['H₂O', { H: 2, O: 1 }]], sol: [1, 5, 3, 4] },
    { l: [['Al', { Al: 1 }], ['HCl', { H: 1, Cl: 1 }]], r: [['AlCl₃', { Al: 1, Cl: 3 }], ['H₂', { H: 2 }]], sol: [2, 6, 2, 3] },
    { l: [['Fe₂O₃', { Fe: 2, O: 3 }], ['C', { C: 1 }]], r: [['Fe', { Fe: 1 }], ['CO₂', { C: 1, O: 2 }]], sol: [2, 3, 4, 3] },
    { l: [['C₂H₆', { C: 2, H: 6 }], ['O₂', { O: 2 }]], r: [['CO₂', { C: 1, O: 2 }], ['H₂O', { H: 2, O: 1 }]], sol: [2, 7, 4, 6] },
    { l: [['Cu', { Cu: 1 }], ['AgNO₃', { Ag: 1, N: 1, O: 3 }]], r: [['Cu(NO₃)₂', { Cu: 1, N: 2, O: 6 }], ['Ag', { Ag: 1 }]], sol: [1, 2, 1, 2] },
    { l: [['Ca(OH)₂', { Ca: 1, O: 2, H: 2 }], ['H₃PO₄', { H: 3, P: 1, O: 4 }]], r: [['Ca₃(PO₄)₂', { Ca: 3, P: 2, O: 8 }], ['H₂O', { H: 2, O: 1 }]], sol: [3, 2, 1, 6] }
  ];
  function eqLabel(e) { return e.l.map(function (s) { return s[0]; }).join(' + ') + ' → ' + e.r.map(function (s) { return s[0]; }).join(' + '); }
  function state(sim) { var e = EQ[+sim.get('eq')], sp = e.l.concat(e.r), co = sp.map(function (s, i) { return sim.get('c' + i); }), L = {}, Rr = {}, els = [];
    sp.forEach(function (s, i) { var side = i < e.l.length ? L : Rr, k; for (k in s[1]) { side[k] = (side[k] || 0) + s[1][k] * co[i]; if (els.indexOf(k) < 0) els.push(k); } });
    var bal = els.every(function (k) { return (L[k] || 0) === (Rr[k] || 0); }), g = co.reduce(function (a, b) { while (b) { var t = b; b = a % b; a = t; } return a; }), lowest = bal && g === 1;
    return { e: e, sp: sp, co: co, L: L, R: Rr, els: els, bal: bal, lowest: lowest }; }
  function sync(sim) { var e = EQ[+sim.get('eq')], sp = e.l.concat(e.r), i; for (i = 0; i < 4; i++) { sim.show('c' + i, i < sp.length); if (i < sp.length) sim.setControl('c' + i, { label: 'Coefficient of ' + sp[i][0] }); } }
  SimKit.create({
    title: 'Balancing Equations',
    tagline: 'Change the big numbers in front until every atom balances.',
    tryFirst: 'Change only the coefficients (the big numbers in front), never the small ones.',
    transport: false, clock: false, autoplay: true,
    controls: [
      { id: 'eq', type: 'select', label: 'Equation', value: '0', options: EQ.map(function (e, i) { return { value: String(i), label: eqLabel(e) }; }) },
      { id: 'c0', type: 'slider', label: 'a', min: 1, max: 8, step: 1, value: 1 }, { id: 'c1', type: 'slider', label: 'b', min: 1, max: 8, step: 1, value: 1 }, { id: 'c2', type: 'slider', label: 'c', min: 1, max: 8, step: 1, value: 1 }, { id: 'c3', type: 'slider', label: 'd', min: 1, max: 8, step: 1, value: 1 },
      { type: 'button', label: 'Random equation', primary: true, onClick: function (sim) { sim.set('eq', String(Math.floor(Math.random() * EQ.length))); for (var i = 0; i < 4; i++) sim.set('c' + i, 1); sync(sim); } },
      { type: 'button', label: 'Start over at 1', onClick: function (sim) { for (var i = 0; i < 4; i++) sim.set('c' + i, 1); } }
    ],
    about: {
      model: [
        'A coefficient in front of a formula multiplies every atom in that formula. A subscript is part of the formula and says what the substance is. Changing a subscript changes the substance.',
        'An equation is balanced when each element has the same number of atoms on both sides. Mass is then conserved too.',
        'The picture draws each particle the number of times its coefficient says. Count the atoms of each color on each side.',
        'The final answer uses the smallest whole numbers. 4, 2, 4 is balanced, but 2, 1, 2 is the answer.',
        'Tip: balance elements that appear in only one substance on each side first. Leave an element that stands alone (like O₂) for last.'
      ],
      limits: [
        'Atoms are drawn in a row or cluster, not in their true shapes. See the Molecular Shapes sim for real geometry.',
        'Coefficients go up to 8, which covers every equation in the list.',
        'Ionic solids are drawn as single formula units for counting.'
      ],
      tryThis: [
        'Balance H₂ + O₂ → H₂O. Why can you not just change H₂O to H₂O₂?',
        'For the burning of propane, balance C first, then H, then O. Why is O easiest to leave for last?',
        'Balance C₂H₆ + O₂. What do you do when you need 3½ O₂?',
        'Find a balanced set that is not the smallest whole numbers. What does the sim say?',
        'In the last equation, treat PO₄ as a unit. Does that make it quicker?'
      ]
    },
    init: function (sim) { sync(sim); },
    onControl: function (sim, id) { if (id === 'eq') { for (var i = 0; i < 4; i++) sim.set('c' + i, 1); sync(sim); } },
    draw: function (sim, ctx) {
      var s = state(sim), e = s.e, n = s.sp.length, i, y = 44, xs = [], x = 400, W = 0, parts = [];
      // equation line
      s.sp.forEach(function (sp, k) { parts.push({ t: String(s.co[k]), c: C.blue, b: true }); parts.push({ t: ' ' + sp[0], c: '#16202b', b: true }); if (k === e.l.length - 1) parts.push({ t: '   →   ', c: '#16202b', b: true }); else if (k < n - 1) parts.push({ t: '  +  ', c: '#16202b', b: false }); });
      ctx.font = 'bold 24px ' + (SimKit._font || 'sans-serif'); parts.forEach(function (p) { p.w = ctx.measureText(p.t).width; W += p.w; }); x = 400 - W / 2; parts.forEach(function (p) { D.text(ctx, p.t, x, y, { size: 24, bold: true, color: p.c }); x += p.w; });
      // particle picture
      var boxY = 70, boxH = 190; [['Reactants', 0, e.l.length], ['Products', e.l.length, n]].forEach(function (side, sidx) {
        var bx = 30 + sidx * 385, bw = 355; ctx.fillStyle = '#ffffff'; ctx.strokeStyle = '#7b8794'; ctx.lineWidth = 1.5; ctx.fillRect(bx, boxY, bw, boxH); ctx.strokeRect(bx, boxY, bw, boxH); D.text(ctx, side[0], bx + 8, boxY + 16, { size: 12.5, bold: true, color: '#51606f' });
        var px = bx + 14, py = boxY + 36, k, j;
        for (k = side[1]; k < side[2]; k++) { var atoms = []; for (var el in s.sp[k][1]) for (j = 0; j < s.sp[k][1][el]; j++) atoms.push(el); var r = atoms.length > 6 ? 6 : 8, mw = atoms.length * (r * 1.7) + 12;
          for (j = 0; j < s.co[k]; j++) { if (px + mw > bx + bw - 6) { px = bx + 14; py += 30; } if (py > boxY + boxH - 12) break; atoms.forEach(function (a, q) { ctx.beginPath(); ctx.arc(px + r + q * r * 1.7, py, r, 0, 6.3); ctx.fillStyle = ACOL[a] || '#999'; ctx.fill(); ctx.strokeStyle = 'rgba(0,0,0,0.4)'; ctx.lineWidth = 1; ctx.stroke(); }); px += mw; }
          px += 14; } });
      D.text(ctx, '→', 400, boxY + boxH / 2 + 8, { size: 22, bold: true, align: 'center' });
      // tally
      var ty = 282, cw = Math.min(110, 560 / s.els.length); D.text(ctx, 'Atom count', 30, ty + 18, { size: 13, bold: true }); D.text(ctx, 'Left', 30, ty + 44, { size: 13.5 }); D.text(ctx, 'Right', 30, ty + 70, { size: 13.5 });
      s.els.forEach(function (el, k) { var cx = 170 + cw * k, a = s.L[el] || 0, b = s.R[el] || 0, ok = a === b; ctx.beginPath(); ctx.arc(cx - 16, ty + 13, 7, 0, 6.3); ctx.fillStyle = ACOL[el] || '#999'; ctx.fill(); ctx.strokeStyle = 'rgba(0,0,0,0.4)'; ctx.lineWidth = 1; ctx.stroke();
        D.text(ctx, el, cx, ty + 18, { size: 14, bold: true }); D.text(ctx, String(a), cx, ty + 44, { size: 15, bold: true, color: ok ? C.green : C.red }); D.text(ctx, String(b), cx, ty + 70, { size: 15, bold: true, color: ok ? C.green : C.red }); D.text(ctx, ok ? '✓' : (a > b ? 'right needs ' + (a - b) : 'left needs ' + (b - a)), cx, ty + 92, { size: ok ? 15 : 12, bold: ok, color: ok ? C.green : C.red }); });
      // verdict
      var v = s.lowest ? '✓ Balanced, with the smallest whole numbers.' : (s.bal ? 'Balanced, but not the smallest whole numbers. Divide every coefficient by the same number.' : 'Not balanced yet.');
      D.text(ctx, v, 400, 420, { size: 18, bold: true, align: 'center', color: s.lowest ? C.green : (s.bal ? '#9a6a00' : C.red) });
      D.text(ctx, 'Blue numbers are coefficients: you may change them. The small subscripts are part of each formula: never change those.', 400, 452, { size: 12.5, align: 'center', color: '#51606f' });
      if (s.lowest) D.text(ctx, 'Mole ratio: ' + s.co.join(' : '), 400, 478, { size: 13.5, align: 'center' });
    }
  });
})();
