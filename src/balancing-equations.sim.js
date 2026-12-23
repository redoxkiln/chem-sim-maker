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
  // Where each atom sits, in units of the atom radius: [element, x, y]. The right atoms touch; bond angles are flattened to fit the page.
  function tri(el, x, y) { return [[el, x, y - 1.6], [el, x - 1.45, y + 0.85], [el, x + 1.45, y + 0.85]]; }
  function po4(x) { return [['P', x, 0], ['O', x - 1.15, -1.15], ['O', x + 1.15, -1.15], ['O', x - 1.15, 1.15], ['O', x + 1.15, 1.15]]; }
  var SHAPE = {
    'H₂O': [['H', -1.25, 0.85], ['H', 1.25, 0.85], ['O', 0, 0]],
    'NH₃': tri('H', 0, 0).concat([['N', 0, 0]]),
    'CH₄': [['H', -1.1, -1.1], ['H', 1.1, -1.1], ['H', -1.1, 1.1], ['H', 1.1, 1.1], ['C', 0, 0]],
    'CO₂': [['O', -1.65, 0], ['O', 1.65, 0], ['C', 0, 0]],
    'AlCl₃': tri('Cl', 0, 0).concat([['Al', 0, 0]]),
    'Fe₂O₃': [['O', -3.2, 0.5], ['Fe', -1.6, -0.3], ['O', 0, 0.5], ['Fe', 1.6, -0.3], ['O', 3.2, 0.5]],
    'KClO₃': [['K', -3.4, 0]].concat(tri('O', 0, 0), [['Cl', 0, 0]]),
    'C₂H₆': [['H', -2.3, 0], ['H', -0.9, -1.5], ['H', -0.9, 1.5], ['H', 0.9, -1.5], ['H', 0.9, 1.5], ['H', 2.3, 0], ['C', -0.85, 0], ['C', 0.85, 0]],
    'C₃H₈': [['H', -3.1, 0], ['H', -1.7, -1.5], ['H', -1.7, 1.5], ['H', 0, -1.5], ['H', 0, 1.5], ['H', 1.7, -1.5], ['H', 1.7, 1.5], ['H', 3.1, 0], ['C', -1.7, 0], ['C', 0, 0], ['C', 1.7, 0]],
    'AgNO₃': [['Ag', -3.4, 0]].concat(tri('O', 0, 0), [['N', 0, 0]]),
    'Cu(NO₃)₂': tri('O', -3.4, 0).concat([['N', -3.4, 0], ['Cu', 0, 0]], tri('O', 3.4, 0), [['N', 3.4, 0]]),
    'Ca(OH)₂': [['H', -3.5, 0], ['O', -2, 0], ['Ca', 0, 0], ['O', 2, 0], ['H', 3.5, 0]],
    'H₃PO₄': [['H', -2.5, 1.15], ['H', 2.5, -1.15], ['H', 2.5, 1.15]].concat(po4(0)),
    'Ca₃(PO₄)₂': [['Ca', -6.6, 0]].concat(po4(-3.3), [['Ca', 0, 0]], po4(3.3), [['Ca', 6.6, 0]])
  };
  function shape(sp) { if (SHAPE[sp[0]]) return SHAPE[sp[0]]; var L = [], k, j; for (k in sp[1]) for (j = 0; j < sp[1][k]; j++) L.push(k); return L.map(function (el, i) { return [el, (i - (L.length - 1) / 2) * 1.7, 0]; }); }
  function box(sh) { var x0 = 9, x1 = -9, y0 = 9, y1 = -9; sh.forEach(function (a) { x0 = Math.min(x0, a[1] - 1); x1 = Math.max(x1, a[1] + 1); y0 = Math.min(y0, a[2] - 1); y1 = Math.max(y1, a[2] + 1); }); return { x0: x0, x1: x1, y0: y0, y1: y1 }; }
  // Lay every particle of one side out in rows; returns null if they do not fit at this atom size.
  function layout(list, r, w, h) {
    var out = [], x = 0, y = 0, rowH = 0, ok = true;
    list.forEach(function (it) { var sh = shape(it.sp), b = box(sh), bw = (b.x1 - b.x0) * r + 9, bh = (b.y1 - b.y0) * r + 7, j;
      for (j = 0; j < it.n; j++) { if (x + bw > w) { x = 0; y += rowH; rowH = 0; } if (y + bh > h) ok = false; out.push({ sh: sh, x: x - b.x0 * r, y: y - b.y0 * r }); x += bw; rowH = Math.max(rowH, bh); }
      x += 10; });
    return ok ? out : null;
  }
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
        'Atoms are joined in the right order, but the drawings are flat and the angles are not exact. See the Molecular Shapes sim for real geometry.',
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
        var list = [], k, r = 9, got = null; for (k = side[1]; k < side[2]; k++) list.push({ sp: s.sp[k], n: s.co[k] });
        while (!got && r > 2) { got = layout(list, r, bw - 20, boxH - 30); if (!got) r -= 0.5; }
        (got || []).forEach(function (m) { m.sh.forEach(function (at) { ctx.beginPath(); ctx.arc(bx + 12 + m.x + at[1] * r, boxY + 25 + m.y + at[2] * r, at[0] === 'H' ? r * 0.72 : r, 0, 6.3); ctx.fillStyle = ACOL[at[0]] || '#999'; ctx.fill(); ctx.strokeStyle = 'rgba(0,0,0,0.4)'; ctx.lineWidth = 1; ctx.stroke(); }); }); });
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
