// TITLE: Precipitation and Net Ionic Equations
// Mix two salt solutions. See which ions pair up into a solid, which stay behind as spectators, and write the three kinds of equation.
(function () {
  'use strict';
  var C = SimKit.colors, D = SimKit.draw, grey = '#51606f';
  function sub(n) { return n === 1 ? '' : String(n).replace(/\d/g, function (d) { return '₀₁₂₃₄₅₆₇₈₉'[d]; }); }
  var SUP = { 1: '⁺', 2: '²⁺', 3: '³⁺' }, SUPN = { 1: '⁻', 2: '²⁻', 3: '³⁻' };
  var CAT = { Na: { f: 'Na', z: 1, col: '#8e7cc3' }, K: { f: 'K', z: 1, col: '#7a6fb0' }, NH4: { f: 'NH₄', z: 1, poly: 1, col: '#6fa8dc' }, Ag: { f: 'Ag', z: 1, col: '#9aa5b1' }, Pb: { f: 'Pb', z: 2, col: '#5b6570' }, Ba: { f: 'Ba', z: 2, col: '#3d9970' },
    Cu: { f: 'Cu', z: 2, col: '#1f8fdf', tint: 'rgba(60,150,230,0.30)' }, Fe: { f: 'Fe', z: 3, col: '#c77a1a', tint: 'rgba(225,170,60,0.32)' }, Mg: { f: 'Mg', z: 2, col: '#4aa3a3' }, Zn: { f: 'Zn', z: 2, col: '#7f8fa6' } };
  var AN = { Cl: { f: 'Cl', z: 1, col: '#2e9e4f' }, Br: { f: 'Br', z: 1, col: '#a0522d' }, I: { f: 'I', z: 1, col: '#7b3fa0' }, NO3: { f: 'NO₃', z: 1, poly: 1, col: '#d46a6a' }, SO4: { f: 'SO₄', z: 2, poly: 1, col: '#d4a017' }, CO3: { f: 'CO₃', z: 2, poly: 1, col: '#555' },
    OH: { f: 'OH', z: 1, poly: 1, col: '#e0559b' }, S: { f: 'S', z: 2, col: '#b8a000' }, PO4: { f: 'PO₄', z: 3, poly: 1, col: '#e07b39' } };
  var SALTS = [['Ag', 'NO3', 'silver nitrate'], ['Pb', 'NO3', 'lead(II) nitrate'], ['Ba', 'Cl', 'barium chloride'], ['Cu', 'SO4', 'copper(II) sulfate'], ['Fe', 'Cl', 'iron(III) chloride'], ['Mg', 'NO3', 'magnesium nitrate'], ['Zn', 'NO3', 'zinc nitrate'],
    ['Na', 'Cl', 'sodium chloride'], ['K', 'Br', 'potassium bromide'], ['K', 'I', 'potassium iodide'], ['Na', 'SO4', 'sodium sulfate'], ['Na', 'CO3', 'sodium carbonate'], ['Na', 'OH', 'sodium hydroxide'], ['Na', 'S', 'sodium sulfide'], ['K', 'PO4', 'potassium phosphate'], ['NH4', 'Cl', 'ammonium chloride'], ['K', 'NO3', 'potassium nitrate']];
  // Solubility rules. Returns true when the pair forms a solid.
  function insoluble(c, a) {
    if (c === 'Na' || c === 'K' || c === 'NH4' || a === 'NO3') return false;
    if (a === 'Cl' || a === 'Br' || a === 'I') return c === 'Ag' || c === 'Pb';
    if (a === 'SO4') return c === 'Ba' || c === 'Pb';
    if (a === 'OH') return c !== 'Ba';
    return true;   // carbonate, sulfide, phosphate
  }
  var COLOR = { AgCl: ['white', '#f4f4f4'], AgBr: ['cream', '#f1ead0'], AgI: ['pale yellow', '#efe79a'], PbI: ['bright yellow', '#f4d50b'], PbCl: ['white', '#f4f4f4'], PbBr: ['white', '#f4f4f4'], PbSO4: ['white', '#f4f4f4'], BaSO4: ['white', '#f4f4f4'], BaCO3: ['white', '#f4f4f4'],
    CuOH: ['blue', '#5aa9e6'], CuCO3: ['blue-green', '#59b8a8'], CuS: ['black', '#222'], CuPO4: ['blue', '#6bb3e0'], FeOH: ['rust brown', '#a8551c'], FePO4: ['pale tan', '#e6d3ad'], FeCO3: ['brown', '#a8551c'], FeS: ['black', '#222'], AgCO3: ['pale yellow', '#efe9b0'], AgS: ['black', '#222'], AgPO4: ['yellow', '#ecd94a'], AgOH: ['brown', '#7a5230'],
    PbS: ['black', '#222'], PbCO3: ['white', '#f4f4f4'], PbOH: ['white', '#f4f4f4'], PbPO4: ['white', '#f4f4f4'], ZnS: ['white', '#f4f4f4'], ZnOH: ['white', '#f4f4f4'], ZnCO3: ['white', '#f4f4f4'], ZnPO4: ['white', '#f4f4f4'], MgOH: ['white', '#f4f4f4'], MgCO3: ['white', '#f4f4f4'], MgPO4: ['white', '#f4f4f4'], MgS: ['white', '#f4f4f4'], BaPO4: ['white', '#f4f4f4'], BaS: ['white', '#f4f4f4'] };
  var NOTE = { FeCO3: 'In a real beaker this pair gives iron(III) hydroxide and CO₂ gas. The rule-based answer is shown.', FeS: 'In a real beaker iron(III) and sulfide also react by electron transfer. The rule-based answer is shown.', AgOH: 'The solid quickly turns into brown silver oxide, Ag₂O.', MgS: 'In water, sulfide reacts with water and Mg(OH)₂ forms instead. The rule-based answer is shown.', BaS: 'Barium sulfide is in fact fairly soluble. Most rule lists do not cover it.' };
  // Pairs that make no solid by the rules but still react in a real beaker, in another way.
  var REAL = { CuI: ['In a real beaker Cu²⁺ takes electrons from I⁻:', '2 Cu²⁺ + 4 I⁻ → 2 CuI(s) + I₂. A tan solid in a brown solution.'],
    FeI: ['In a real beaker Fe³⁺ takes electrons from I⁻:', '2 Fe³⁺ + 2 I⁻ → 2 Fe²⁺ + I₂. The solution turns brown.'],
    NH4OH: ['In a real beaker ammonia forms, and you can smell it:', 'NH₄⁺ + OH⁻ → NH₃ + H₂O.'] };
  function realNote(r) { return !r.any && !r.same && (REAL[r.c1 + r.a2] || REAL[r.c2 + r.a1]) || null; }
  function gcd(a, b) { return b ? gcd(b, a % b) : a; }
  function unit(c, a) { var g = gcd(CAT[c].z, AN[a].z); return { nc: AN[a].z / g, na: CAT[c].z / g }; }
  function formula(c, a) { var u = unit(c, a), cc = CAT[c], aa = AN[a]; return (cc.poly && u.nc > 1 ? '(' + cc.f + ')' : cc.f) + sub(u.nc) + (aa.poly && u.na > 1 ? '(' + aa.f + ')' : aa.f) + sub(u.na); }
  function ionC(c) { return CAT[c].f + SUP[CAT[c].z]; } function ionA(a) { return AN[a].f + SUPN[AN[a].z]; }
  function co(n) { return n === 1 ? '' : n + ' '; }
  // Work out the reaction for salts [c1,a1] and [c2,a2].
  function solve(s1, s2) {
    var c1 = s1[0], a1 = s1[1], c2 = s2[0], a2 = s2[1], u1 = unit(c1, a1), u2 = unit(c2, a2), r = { c1: c1, a1: a1, c2: c2, a2: a2 };
    r.same = c1 === c2 || a1 === a2; r.p1 = !r.same && insoluble(c1, a2); r.p2 = !r.same && insoluble(c2, a1); r.any = r.p1 || r.p2;
    // coefficients p, q for the two reactants: charge carried by c1 must match charge carried by a2
    var x = u1.nc * CAT[c1].z, yv = u2.na * AN[a2].z, g = gcd(x, yv); r.p = yv / g; r.q = x / g;
    r.n = { c1: r.p * u1.nc, a1: r.p * u1.na, c2: r.q * u2.nc, a2: r.q * u2.na };   // ions of each kind in the balanced equation
    var w1 = unit(c1, a2), w2 = unit(c2, a1); r.k1 = r.n.c1 / w1.nc; r.k2 = r.n.c2 / w2.nc;   // formula units of each product
    return r;
  }
  function saltOf(sim, id) { return SALTS[Number(sim.get(id))]; }
  // Draw a list of terms {t: text, x: struck-out?} joined with separators; returns nothing. Wraps to a second line when needed.
  function drawEq(ctx, parts, x, y, size, maxW) {
    ctx.font = size + 'px ' + (SimKit._font || 'sans-serif'); var cx = x, cy = y;
    parts.forEach(function (p) { var w = ctx.measureText(p.t).width; if (cx + w > x + maxW && p.t.trim() !== '+' && p.t.trim() !== '→') { cx = x + 24; cy += size + 9; }
      D.text(ctx, p.t, cx, cy, { size: size, color: p.x ? '#9aa5b1' : (p.c || '#16202b'), bold: p.b }); if (p.x) { ctx.strokeStyle = C.red; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(cx - 1, cy - size * 0.32); ctx.lineTo(cx + w + 1, cy - size * 0.32); ctx.stroke(); } cx += w; });
    return cy;
  }

  SimKit.create({
    title: 'Precipitation and Net Ionic Equations',
    tagline: 'Mix two solutions. Does a solid form?',
    tryFirst: [{ label: 'Mix them', press: 'Mix them' }, { label: 'Surprise me', press: 'Surprise me' }],
    transport: false, clock: false,
    controls: [
      { id: 'A', type: 'select', label: 'Solution 1', value: '0', options: SALTS.map(function (s, i) { return { value: String(i), label: formula(s[0], s[1]) + '   ' + s[2] }; }) },
      { id: 'B', type: 'select', label: 'Solution 2', value: '7', options: SALTS.map(function (s, i) { return { value: String(i), label: formula(s[0], s[1]) + '   ' + s[2] }; }) },
      { type: 'button', label: 'Mix them', primary: true, onClick: function (sim) { sim.state.mixed = true; sim.state.t = 0; var r = solve(saltOf(sim, 'A'), saltOf(sim, 'B')); sim.message(r.same ? 'These two solutions share an ion. Nothing new can form.' : r.any ? 'A solid forms.' : realNote(r) ? 'No solid by the solubility rules. But these ions react in another way: see the note under the beaker.' : 'The mixture stays clear. No reaction: every ion is still dissolved.'); } },
      { type: 'button', label: 'Surprise me', onClick: function (sim) { var a, b, r; do { a = Math.floor(Math.random() * SALTS.length); b = Math.floor(Math.random() * SALTS.length); r = solve(SALTS[a], SALTS[b]); } while (r.same || (!r.any && Math.random() < 0.75)); sim.set('A', String(a)); sim.set('B', String(b)); sim.state.mixed = false; sim.message('Predict first: will a solid form? Then press Mix them.'); } },
      { type: 'heading', label: 'Show the equations' },
      { more: true, id: 'e1', type: 'toggle', label: 'Balanced molecular equation', value: true },
      { more: true, id: 'e2', type: 'toggle', label: 'Complete ionic equation (spectators crossed out)', value: false },
      { id: 'e3', type: 'toggle', label: 'Net ionic equation', value: false },
      { more: true, id: 'rules', type: 'toggle', label: 'Show the solubility rules used', value: false }
    ],
    table: { title: 'Results log', columns: [{ id: 'a', label: 'Solution 1' }, { id: 'b', label: 'Solution 2' }, { id: 'res', label: 'What you see' }, { id: 'ppt', label: 'Solid' }], emptyText: 'Mix two solutions, then press Record data point.',
      record: function (sim) { var st = sim.state; if (!st.mixed) { sim.message('Mix the solutions first.'); return null; } var s1 = saltOf(sim, 'A'), s2 = saltOf(sim, 'B'), r = solve(s1, s2), names = [];
        if (r.p1) names.push(formula(r.c1, r.a2)); if (r.p2) names.push(formula(r.c2, r.a1)); return { a: formula(s1[0], s1[1]), b: formula(s2[0], s2[1]), res: realNote(r) ? 'no solid, but the ions react (see the note)' : r.any ? names.map(function (n, i) { var k = (i === 0 && r.p1 ? r.c1 + r.a2 : r.c2 + r.a1); return (COLOR[k] || ['white'])[0] + ' solid'; }).join(' and ') : 'stays clear', ppt: names.join(', ') || 'none' }; } },
    about: {
      model: [
        'A soluble ionic compound in water exists as separate ions. That is why the complete ionic equation writes every dissolved (aq) compound as its ions.',
        'Mixing two solutions puts two cations and two anions together. The only new pairings possible are each cation with the other solution’s anion. If one of those pairs is insoluble, it leaves the solution as a solid.',
        'Ions that appear unchanged on both sides are spectator ions. Crossing them out leaves the net ionic equation, which shows only what actually changes.',
        'Solubility rules used: compounds of Na⁺, K⁺ and NH₄⁺ are soluble, and so are all nitrates. Chlorides, bromides and iodides are soluble except with Ag⁺ and Pb²⁺. Sulfates are soluble except with Ba²⁺ and Pb²⁺. Hydroxides, carbonates, sulfides and phosphates are insoluble except with Na⁺, K⁺ and NH₄⁺ (barium hydroxide is soluble).',
        'Equations are balanced automatically from the ion charges. The colors of the solids are the real ones.',
        'The picture shows the ions in the same ratio as the balanced equation. Water molecules are not drawn.'
      ],
      limits: [
        'Rules like these are a summary. “Insoluble” really means very slightly soluble, and a few pairs behave in more complicated ways. The sim adds a note where that happens.',
        'Lead(II) chloride is noticeably soluble in hot water. Here it is treated as insoluble, as in most rule lists.',
        'Acid-base and gas-forming reactions are not included in this sim.'
      ],
      tryThis: [
        'Mix silver nitrate with sodium chloride. Which ions are spectators? Write the net ionic equation before you reveal it.',
        'Mix silver nitrate with potassium bromide, then with potassium iodide. Compare the three net ionic equations. What stays the same?',
        'Find two different pairs of solutions that give the same net ionic equation.',
        'Mix sodium chloride with potassium nitrate. Why is “no reaction” the right answer?',
        'Lead(II) nitrate with potassium iodide: balance the molecular equation yourself first.',
        'Press Surprise me ten times. Predict solid or no solid each time, using the rules.',
        'Why does the net ionic equation for a precipitation never contain Na⁺, K⁺ or NO₃⁻?'
      ]
    },
    init: function (sim) { sim.state.mixed = false; sim.state.t = 0; sim.message('Choose two solutions, predict, then press Mix them.'); },
    onControl: function (sim, id) { if (id === 'A' || id === 'B') { sim.state.mixed = false; sim.message('Predict first: will a solid form? Then press Mix them.'); } },
    update: function (sim) { var st = sim.state; if (st.mixed && st.t < 1) { st.t = Math.min(1, st.t + 0.02); sim._redraw = true; } },

    draw: function (sim, ctx) {
      var st = sim.state, s1 = saltOf(sim, 'A'), s2 = saltOf(sim, 'B'), r = solve(s1, s2), mixed = st.mixed, t = st.t, i, rnd;
      function ion(x, y, key, isCat, rad) { var o = isCat ? CAT[key] : AN[key], lab = isCat ? ionC(key) : ionA(key); ctx.fillStyle = o.col; ctx.beginPath(); ctx.arc(x, y, rad || 15, 0, 6.3); ctx.fill(); D.text(ctx, lab, x, y + 4, { size: lab.length > 4 ? 9.5 : 11, bold: true, align: 'center', color: '#ffffff' }); }
      function beaker(x, w, top, bot, tints, label) { ctx.fillStyle = '#e9f3f9'; ctx.fillRect(x + 3, top + 36, w - 6, bot - top - 39); tints.forEach(function (tt) { if (tt) { ctx.fillStyle = tt; ctx.fillRect(x + 3, top + 36, w - 6, bot - top - 39); } });
        ctx.strokeStyle = '#51606f'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x, top); ctx.lineTo(x, bot); ctx.lineTo(x + w, bot); ctx.lineTo(x + w, top); ctx.stroke(); D.text(ctx, label, x + w / 2, bot + 20, { size: 12.5, align: 'center', bold: true }); }
      function scatter(list, x, w, top, bot, seed) { rnd = SimKit.rng(seed); var used = []; list.forEach(function (it) { for (var k = 0; k < it.n; k++) { var px, py, tries = 0, ok; do { px = x + 22 + rnd() * (w - 44); py = top + 58 + rnd() * (bot - top - 84); ok = used.every(function (u) { return Math.abs(u[0] - px) > 33 || Math.abs(u[1] - py) > 33; }); } while (!ok && ++tries < 60); used.push([px, py]); ion(px, py, it.key, it.cat); } }); }
      if (!mixed) {
        beaker(30, 130, 60, 250, [CAT[s1[0]].tint], formula(s1[0], s1[1]) + '(aq)'); scatter([{ key: s1[0], cat: 1, n: r.n.c1 }, { key: s1[1], cat: 0, n: r.n.a1 }], 30, 130, 60, 250, 3);
        beaker(180, 130, 60, 250, [CAT[s2[0]].tint], formula(s2[0], s2[1]) + '(aq)'); scatter([{ key: s2[0], cat: 1, n: r.n.c2 }, { key: s2[1], cat: 0, n: r.n.a2 }], 180, 130, 60, 250, 5);
        D.text(ctx, 'Each solution: separate ions moving freely in water.', 30, 300, { size: 13, color: grey }); D.text(ctx, 'Predict: which new pairs could form?', 30, 322, { size: 13, color: grey });
        D.text(ctx, ionC(r.c1) + ' with ' + ionA(r.a2) + '?        ' + ionC(r.c2) + ' with ' + ionA(r.a1) + '?', 30, 348, { size: 15, bold: true });
      } else {
        var k1 = (r.c1 + r.a2), k2 = (r.c2 + r.a1), col1 = COLOR[k1] || ['white', '#f4f4f4'], col2 = COLOR[k2] || ['white', '#f4f4f4'];
        beaker(60, 230, 50, 300, [r.p1 || !CAT[r.c1].tint ? null : CAT[r.c1].tint, r.p2 || !CAT[r.c2].tint ? null : CAT[r.c2].tint], 'mixture');
        if (r.any) { ctx.fillStyle = 'rgba(255,255,255,' + (0.55 * (1 - t)).toFixed(2) + ')'; ctx.fillRect(63, 86, 224, 211); }
        var free = []; if (!r.p1) { free.push({ key: r.c1, cat: 1, n: r.n.c1 }); free.push({ key: r.a2, cat: 0, n: r.n.a2 }); } if (!r.p2) { free.push({ key: r.c2, cat: 1, n: r.n.c2 }); free.push({ key: r.a1, cat: 0, n: r.n.a1 }); }
        scatter(free, 60, 230, 50, r.any ? 250 : 300, 9);
        // solids settle on the bottom as touching ions
        var sx = 78; [[r.p1, r.c1, r.a2, r.n.c1, r.n.a2, col1], [r.p2, r.c2, r.a1, r.n.c2, r.n.a1, col2]].forEach(function (p) { if (!p[0]) return; var n = p[3] + p[4], yb = 284 - (1 - t) * 120;
          ctx.fillStyle = p[5][1]; ctx.strokeStyle = '#8894a1'; ctx.lineWidth = 1; D.roundRect(ctx, sx - 12, yb - 15, n * 23 + 4, 30, 8); ctx.fill(); ctx.stroke();
          for (i = 0; i < n; i++) { var isC = i % 2 === 0 ? (i / 2 < p[3]) : !(Math.floor(i / 2) < p[4]); var useC = (i % 2 === 0 && i / 2 < p[3]) || (i % 2 === 1 && Math.floor(i / 2) >= p[4]); ion(sx + i * 23, yb, useC ? p[1] : p[2], useC, 11); } sx += n * 23 + 16; });
        var yy = 346; if (r.same) D.text(ctx, 'The two solutions share an ion, so no new pair is possible.', 30, yy, { size: 13.5, bold: true, color: grey });
        else if (realNote(r)) { D.text(ctx, 'No solid by the solubility rules.', 30, yy, { size: 13.5, bold: true, color: grey }); realNote(r).forEach(function (s, n) { D.text(ctx, s, 30, yy + 20 + 18 * n, { size: 12, bold: n === 1 }); }); D.text(ctx, 'This sim shows only reactions that make a solid.', 30, yy + 58, { size: 12, color: grey }); }
        else if (!r.any) { D.text(ctx, 'No solid: both new pairs are soluble, so all four ions', 30, yy, { size: 13.5, bold: true, color: grey }); D.text(ctx, 'stay dissolved. Every ion is a spectator.', 30, yy + 19, { size: 13.5, bold: true, color: grey }); }
        else { if (r.p1) { D.text(ctx, formula(r.c1, r.a2) + '(s): a ' + col1[0] + ' solid', 30, yy, { size: 14.5, bold: true, color: C.blue }); yy += 21; if (NOTE[k1]) { D.text(ctx, NOTE[k1], 30, yy, { size: 11.5, color: grey }); yy += 18; } }
          if (r.p2) { D.text(ctx, formula(r.c2, r.a1) + '(s): a ' + col2[0] + ' solid', 30, yy, { size: 14.5, bold: true, color: C.blue }); yy += 21; if (NOTE[k2]) { D.text(ctx, NOTE[k2], 30, yy, { size: 11.5, color: grey }); yy += 18; } }
          var sp = []; if (!r.p1) { sp.push(ionC(r.c1)); sp.push(ionA(r.a2)); } if (!r.p2) { sp.push(ionC(r.c2)); sp.push(ionA(r.a1)); } if (sp.length) D.text(ctx, 'Still dissolved (spectators): ' + sp.join(' and '), 30, yy + 4, { size: 13 }); }
      }
      // equations, on the right
      var x = 345, y = 34, W = 430; D.text(ctx, 'Equations', x, y, { size: 16, bold: true });
      if (!mixed) { D.text(ctx, 'Mix the solutions to see the equations you have switched on.', x, y + 26, { size: 13, color: grey }); }
      else if (r.same) D.text(ctx, 'No reaction.', x, y + 28, { size: 15, bold: true });
      else {
        var st1 = r.p1 ? '(s)' : '(aq)', st2 = r.p2 ? '(s)' : '(aq)';
        y += 28; D.text(ctx, 'Molecular', x, y, { size: 12.5, bold: true, color: grey }); y += 24;
        if (!sim.get('e1')) { D.text(ctx, 'hidden: write it yourself first', x, y, { size: 13, color: grey }); }
        else if (!r.any) { y = drawEq(ctx, [{ t: formula(r.c1, r.a1) + '(aq) + ' + formula(r.c2, r.a2) + '(aq)' }, { t: ' → ' }, { t: realNote(r) ? 'no solid' : 'no reaction', b: true }], x, y, 15, W); }
        else y = drawEq(ctx, [{ t: co(r.p) + formula(r.c1, r.a1) + '(aq)' }, { t: ' + ' }, { t: co(r.q) + formula(r.c2, r.a2) + '(aq)' }, { t: ' → ' }, { t: co(r.k1) + formula(r.c1, r.a2) + st1, c: r.p1 ? C.blue : null, b: r.p1 }, { t: ' + ' }, { t: co(r.k2) + formula(r.c2, r.a1) + st2, c: r.p2 ? C.blue : null, b: r.p2 }], x, y, 15, W);
        y += 34; D.text(ctx, 'Complete ionic', x, y, { size: 12.5, bold: true, color: grey }); y += 24;
        if (!sim.get('e2')) D.text(ctx, 'hidden: split every (aq) compound into its ions', x, y, { size: 13, color: grey });
        else { var L = [{ t: co(r.n.c1) + ionC(r.c1), x: !r.p1 }, { t: ' + ' }, { t: co(r.n.a1) + ionA(r.a1), x: !r.p2 }, { t: ' + ' }, { t: co(r.n.c2) + ionC(r.c2), x: !r.p2 }, { t: ' + ' }, { t: co(r.n.a2) + ionA(r.a2), x: !r.p1 }, { t: ' → ' }];
          if (r.p1) L.push({ t: co(r.k1) + formula(r.c1, r.a2) + '(s)', c: C.blue, b: true }); else { L.push({ t: co(r.n.c1) + ionC(r.c1), x: true }); L.push({ t: ' + ' }); L.push({ t: co(r.n.a2) + ionA(r.a2), x: true }); }
          L.push({ t: ' + ' }); if (r.p2) L.push({ t: co(r.k2) + formula(r.c2, r.a1) + '(s)', c: C.blue, b: true }); else { L.push({ t: co(r.n.c2) + ionC(r.c2), x: true }); L.push({ t: ' + ' }); L.push({ t: co(r.n.a1) + ionA(r.a1), x: true }); }
          y = drawEq(ctx, L, x, y, 14.5, W); D.text(ctx, 'Crossed out = spectator ions, the same on both sides.', x, y + 22, { size: 12, color: grey }); y += 22; }
        y += 34; D.text(ctx, 'Net ionic', x, y, { size: 12.5, bold: true, color: grey }); y += 26;
        if (!sim.get('e3')) D.text(ctx, 'hidden: keep only what changes', x, y, { size: 13, color: grey });
        else if (realNote(r)) D.text(ctx, 'No solid forms. See the note under the beaker.', x, y, { size: 14, bold: true });
        else if (!r.any) D.text(ctx, 'None. Nothing changes, so there is no net ionic equation.', x, y, { size: 14, bold: true });
        else { [[r.p1, r.c1, r.a2, r.n.c1, r.n.a2, r.k1], [r.p2, r.c2, r.a1, r.n.c2, r.n.a1, r.k2]].forEach(function (p) { if (!p[0]) return; var g = gcd(gcd(p[3], p[4]), p[5]);
          y = drawEq(ctx, [{ t: co(p[3] / g) + ionC(p[1]) + '(aq)' }, { t: ' + ' }, { t: co(p[4] / g) + ionA(p[2]) + '(aq)' }, { t: ' → ' }, { t: co(p[5] / g) + formula(p[1], p[2]) + '(s)', c: C.blue, b: true }], x, y, 17, W) + 28; }); y -= 28; }
      }
      if (sim.get('rules')) { var ry = 400; D.text(ctx, 'Solubility rules', x, ry, { size: 12.5, bold: true }); ['Always soluble: Na⁺, K⁺, NH₄⁺ compounds and all nitrates.', 'Cl⁻, Br⁻, I⁻: soluble, except with Ag⁺ and Pb²⁺.', 'SO₄²⁻: soluble, except with Ba²⁺ and Pb²⁺.', 'OH⁻, CO₃²⁻, S²⁻, PO₄³⁻: insoluble, except with Na⁺, K⁺, NH₄⁺.', 'OH⁻ is also soluble with Ba²⁺.'].forEach(function (s, n) { D.text(ctx, s, x, ry + 18 + n * 16, { size: 12.5 }); }); }
    }
  });
})();
