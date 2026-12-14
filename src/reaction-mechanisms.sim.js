// TITLE: Reaction Mechanisms
// Break a reaction into its elementary steps. Find the intermediates and catalysts, the slow step, the rate law it predicts, and the energy profile.
(function () {
  'use strict';
  var C = SimKit.colors, D = SimKit.draw, grey = '#51606f', ORANGE = '#d9730d', GREEN = '#1a8a4a';
  // Each step: reactants, products, speed. law: rate law text. orders: order in each species that can be varied.
  var MECH = [
    { name: 'NO₂ + CO  (low temperature)', steps: [{ r: ['NO₂', 'NO₂'], p: ['NO₃', 'NO'], s: 'slow' }, { r: ['NO₃', 'CO'], p: ['NO₂', 'CO₂'], s: 'fast' }], law: 'rate = k[NO₂]²', orders: { 'NO₂': 2, 'CO': 0 },
      why: ['The slow step is step 1. Its reactants are two NO₂ molecules, so rate = k[NO₂][NO₂] = k[NO₂]².', 'CO only appears after the slow step, so changing [CO] does not change the rate: zero order in CO.'] },
    { name: '2 NO + O₂', steps: [{ r: ['NO', 'NO'], p: ['N₂O₂'], s: 'fast, reversible' }, { r: ['N₂O₂', 'O₂'], p: ['NO₂', 'NO₂'], s: 'slow' }], law: 'rate = k[NO]²[O₂]', orders: { 'NO': 2, 'O₂': 1 },
      why: ['The slow step is step 2: rate = k₂[N₂O₂][O₂]. But N₂O₂ is an intermediate and cannot stay in a rate law.', 'Step 1 is a fast equilibrium, so [N₂O₂] = K[NO]². Substituting gives rate = k[NO]²[O₂].'] },
    { name: 'Ozone destroyed by chlorine atoms', steps: [{ r: ['Cl', 'O₃'], p: ['ClO', 'O₂'], s: 'slow' }, { r: ['ClO', 'O'], p: ['Cl', 'O₂'], s: 'fast' }], law: 'rate = k[Cl][O₃]', orders: { 'O₃': 1, 'Cl': 1 }, cat: 1,
      why: ['The slow step is step 1: rate = k[Cl][O₃]. A catalyst can appear in the rate law, because it is there from the start.', 'Cl is used in step 1 and made again in step 2, so one Cl atom can destroy many ozone molecules.'] },
    { name: 'H₂O₂ breaking down with iodide', steps: [{ r: ['H₂O₂', 'I⁻'], p: ['H₂O', 'IO⁻'], s: 'slow' }, { r: ['H₂O₂', 'IO⁻'], p: ['H₂O', 'O₂', 'I⁻'], s: 'fast' }], law: 'rate = k[H₂O₂][I⁻]', orders: { 'H₂O₂': 1, 'I⁻': 1 }, cat: 1,
      why: ['The slow step is step 1: rate = k[H₂O₂][I⁻]. The overall equation has 2 H₂O₂, but the order is 1, not 2.', 'Orders come from the slow step of the mechanism, never from the coefficients of the overall equation.'] },
    { name: '(CH₃)₃CBr + OH⁻', steps: [{ r: ['(CH₃)₃CBr'], p: ['(CH₃)₃C⁺', 'Br⁻'], s: 'slow' }, { r: ['(CH₃)₃C⁺', 'OH⁻'], p: ['(CH₃)₃COH'], s: 'fast' }], law: 'rate = k[(CH₃)₃CBr]', orders: { '(CH₃)₃CBr': 1, 'OH⁻': 0 },
      why: ['The slow step is step 1, and only one molecule takes part: it falls apart on its own. Rate = k[(CH₃)₃CBr].', 'OH⁻ reacts only after the slow step, so adding more OH⁻ does not speed the reaction up.'] },
    { name: 'H₂ + 2 ICl', steps: [{ r: ['H₂', 'ICl'], p: ['HI', 'HCl'], s: 'slow' }, { r: ['HI', 'ICl'], p: ['HCl', 'I₂'], s: 'fast' }], law: 'rate = k[H₂][ICl]', orders: { 'H₂': 1, 'ICl': 1 },
      why: ['The slow step is step 1: one H₂ meets one ICl, so rate = k[H₂][ICl].', 'The overall equation has 2 ICl, but only one ICl is in the slow step. First order in ICl, not second.'] },
    { name: '2 NO₂Cl', steps: [{ r: ['NO₂Cl'], p: ['NO₂', 'Cl'], s: 'slow' }, { r: ['NO₂Cl', 'Cl'], p: ['NO₂', 'Cl₂'], s: 'fast' }], law: 'rate = k[NO₂Cl]', orders: { 'NO₂Cl': 1 },
      why: ['The slow step is step 1: a single NO₂Cl molecule breaks apart. Rate = k[NO₂Cl].', 'The overall equation has 2 NO₂Cl, but the reaction is first order.'] }
  ];
  function count(list) { var o = {}; list.forEach(function (x) { o[x] = (o[x] || 0) + 1; }); return o; }
  function analyze(m) { var L = {}, R = {}, firstMade = {}, firstUsed = {}, inter = [], cat = [];
    m.steps.forEach(function (st, i) { st.r.forEach(function (x) { L[x] = (L[x] || 0) + 1; if (firstUsed[x] === undefined) firstUsed[x] = i; }); st.p.forEach(function (x) { R[x] = (R[x] || 0) + 1; if (firstMade[x] === undefined) firstMade[x] = i; }); });
    Object.keys(L).forEach(function (x) { if (R[x] && L[x] === R[x]) { if (firstMade[x] < firstUsed[x]) inter.push(x); else cat.push(x); } });
    var oL = [], oR = []; Object.keys(L).forEach(function (x) { var n = L[x] - (R[x] || 0); if (n > 0) oL.push((n > 1 ? n + ' ' : '') + x); }); Object.keys(R).forEach(function (x) { var n = R[x] - (L[x] || 0); if (n > 0) oR.push((n > 1 ? n + ' ' : '') + x); });
    return { inter: inter, cat: cat, overall: oL.join(' + ') + '  →  ' + oR.join(' + ') }; }
  function vary(m) { return Object.keys(m.orders); }

  SimKit.create({
    title: 'Reaction Mechanisms',
    tagline: 'Reactions happen in steps. The slowest step sets the pace.',
    tryFirst: 'Switch on one idea at a time, starting at the top.',
    transport: false, clock: false, resetKeepsControls: true,
    controls: [
      { id: 'mech', type: 'select', label: 'Reaction', value: '0', options: MECH.map(function (m, i) { return { value: String(i), label: m.name }; }) },
      { type: 'heading', label: 'Reveal, one idea at a time' },
      { id: 'sum', type: 'toggle', label: 'Add the steps: overall equation', value: false },
      { id: 'mark', type: 'toggle', label: 'Mark intermediates and catalysts', value: false },
      { id: 'law', type: 'toggle', label: 'Slow step and rate law', value: false },
      { id: 'prof', type: 'toggle', label: 'Energy profile', value: false },
      { type: 'heading', label: 'Test the rate law' },
      { id: 'a', type: 'slider', label: 'Multiply the first concentration by', min: 1, max: 4, step: 1, value: 1, digits: 0 },
      { id: 'b', type: 'slider', label: 'Multiply the second concentration by', min: 1, max: 4, step: 1, value: 1, digits: 0 }
    ],
    table: { title: 'Rate experiments', columns: [{ id: 'm', label: 'Reaction' }, { id: 'c', label: 'Change made' }, { id: 'r', label: 'Rate becomes' }], emptyText: 'Change a concentration, then press Record data point.',
      record: function (sim) { var m = MECH[Number(sim.get('mech'))], v = vary(m), a = Number(sim.get('a')), b = Number(sim.get('b')), f = Math.pow(a, m.orders[v[0]]) * (v[1] ? Math.pow(b, m.orders[v[1]]) : 1);
        return { m: m.name, c: '[' + v[0] + '] × ' + a + (v[1] ? ',  [' + v[1] + '] × ' + b : ''), r: '× ' + f }; } },
    about: {
      model: [
        'A mechanism is a proposed series of elementary steps. Each elementary step is a single collision or a single molecule breaking apart.',
        'The steps must add up to the overall balanced equation.',
        'An intermediate is made in one step and used up in a later one. A catalyst is used in one step and made again later. Neither appears in the overall equation.',
        'The slow step is the rate-determining step. For an elementary step the rate law can be written straight from its reactants.',
        'If the slow step contains an intermediate, replace it using the fast equilibrium step before it.',
        'On the energy profile each step has its own hump. The slow step is the one with the largest climb. The dip between humps is the intermediate.',
        'All seven mechanisms are standard, experimentally supported examples.'
      ],
      limits: [
        'A mechanism can be consistent with the evidence, but it can never be proved. Two mechanisms can give the same rate law.',
        'Energy profiles are sketches: the order of the heights is right, but the scale is not.',
        'The rate test assumes initial rates, with nothing else changed.'
      ],
      tryThis: [
        'For NO₂ + CO, predict what doubling [CO] does to the rate. Test it with the slider.',
        'For each reaction, find the intermediate before you switch on the marking. How did you spot it?',
        'Two of these reactions have a catalyst. How is a catalyst different from an intermediate in the list of steps?',
        'For 2 NO + O₂, the slow step is second. Why can the rate law not contain N₂O₂?',
        'Find a reaction where the overall equation has a coefficient of 2 but the order is 1.',
        'Suppose NO₂ + CO happened in a single step. What rate law would that predict? Experiments show rate = k[NO₂]². What does that rule out?',
        'On the energy profile, which hump matters for the rate, and why?'
      ]
    },
    init: function (sim) { sim.message('Read the steps. Predict before you reveal each idea.'); },
    onControl: function (sim, id) { if (id === 'mech') { sim.set('a', 1); sim.set('b', 1); } },
    update: function (sim) { var m = MECH[Number(sim.get('mech'))]; sim.show('b', vary(m).length > 1); },

    draw: function (sim, ctx) {
      var m = MECH[Number(sim.get('mech'))], A = analyze(m), mark = sim.get('mark'), law = sim.get('law'), x0 = 28, y = 34, slow = 0;
      m.steps.forEach(function (s, i) { if (s.s === 'slow') slow = i; });
      function term(t, x, yy, size, struck) { var col = mark && A.inter.indexOf(t) >= 0 ? ORANGE : mark && A.cat.indexOf(t) >= 0 ? GREEN : '#16202b'; D.text(ctx, t, x, yy, { size: size, bold: col !== '#16202b', color: struck ? '#9aa5b1' : col }); ctx.font = (col !== '#16202b' ? 'bold ' : '') + size + 'px sans-serif'; var w = ctx.measureText(t).width; if (struck) { ctx.strokeStyle = C.red; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(x - 1, yy - size * 0.33); ctx.lineTo(x + w + 1, yy - size * 0.33); ctx.stroke(); } return x + w + 2; }
      function plain(t, x, yy, size) { D.text(ctx, t, x, yy, { size: size, color: grey }); ctx.font = size + 'px sans-serif'; return x + ctx.measureText(t).width; }
      D.text(ctx, 'Proposed mechanism', x0, y, { size: 16, bold: true });
      var cancel = sim.get('sum');
      m.steps.forEach(function (s, i) { var yy = y + 34 + i * 34, x = x0; if (law && i === slow) { ctx.fillStyle = '#fff3cd'; ctx.fillRect(x0 - 6, yy - 21, 470, 30); }
        x = plain('Step ' + (i + 1) + ':   ', x, yy, 13.5); s.r.forEach(function (t, k) { if (k) x = plain(' + ', x, yy, 16); x = term(t, x, yy, 16, cancel && (A.inter.indexOf(t) >= 0 || A.cat.indexOf(t) >= 0)); }); x = plain(s.s.indexOf('reversible') >= 0 ? '  ⇌  ' : '  →  ', x, yy, 16); s.p.forEach(function (t, k) { if (k) x = plain(' + ', x, yy, 16); x = term(t, x, yy, 16, cancel && (A.inter.indexOf(t) >= 0 || A.cat.indexOf(t) >= 0)); });
        D.text(ctx, '(' + s.s + ')', 372, yy, { size: 13, bold: s.s === 'slow', color: s.s === 'slow' ? C.red : grey }); });
      y += 34 + m.steps.length * 34 + 4; ctx.strokeStyle = '#51606f'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(x0, y - 20); ctx.lineTo(470, y - 20); ctx.stroke();
      if (cancel) { D.text(ctx, 'Overall:   ' + A.overall, x0, y + 2, { size: 16, bold: true, color: C.blue }); D.text(ctx, 'Anything on both sides cancels when the steps are added.', x0, y + 22, { size: 12, color: grey }); }
      else D.text(ctx, 'Overall:   add the steps yourself, then reveal.', x0, y + 2, { size: 13.5, color: grey });
      y += 52;
      if (mark) { D.text(ctx, 'Intermediate: ' + (A.inter.join(', ') || 'none'), x0, y, { size: 14, bold: true, color: ORANGE }); D.text(ctx, 'made in one step, used up in a later one', x0 + 190, y, { size: 12.5, color: grey });
        D.text(ctx, 'Catalyst: ' + (A.cat.join(', ') || 'none'), x0, y + 22, { size: 14, bold: true, color: GREEN }); D.text(ctx, A.cat.length ? 'used first, then made again' : 'nothing is used first and made again', x0 + 190, y + 22, { size: 12.5, color: grey }); }
      else D.text(ctx, 'Which species never appear in the overall equation? Why not?', x0, y, { size: 13.5, color: grey });
      // rate law panel
      y = 286; ctx.strokeStyle = '#d5dbe1'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(x0, y - 20); ctx.lineTo(772, y - 20); ctx.stroke();
      D.text(ctx, 'Rate law', x0, y, { size: 16, bold: true });
      if (law) { D.text(ctx, m.law, x0 + 90, y, { size: 17, bold: true, color: C.blue }); m.why.forEach(function (w, k) { D.text(ctx, w, x0, y + 26 + k * 20, { size: 12.8 }); }); }
      else { D.text(ctx, 'Find the slow step. Write the rate law from its reactants. Then reveal.', x0, y + 26, { size: 13.5, color: grey }); }
      // rate test
      y = 372; var v = vary(m), a = Number(sim.get('a')), b = Number(sim.get('b')), f = Math.pow(a, m.orders[v[0]]) * (v[1] ? Math.pow(b, m.orders[v[1]]) : 1);
      ctx.beginPath(); ctx.moveTo(x0, y - 18); ctx.lineTo(772, y - 18); ctx.stroke(); D.text(ctx, 'Test it: change a starting concentration', x0, y + 2, { size: 15, bold: true });
      D.text(ctx, 'First slider:   [' + v[0] + ']  × ' + a, x0, y + 28, { size: 14 }); if (v[1]) D.text(ctx, 'Second slider:   [' + v[1] + ']  × ' + b, x0, y + 50, { size: 14 });
      D.text(ctx, 'Initial rate  × ' + f, 330, y + 40, { size: 19, bold: true, color: C.blue });
      var bw = Math.min(250, 15.6 * f); ctx.fillStyle = '#e8edf2'; ctx.fillRect(520, y + 22, 250, 22); ctx.fillStyle = '#1f6fbe'; ctx.fillRect(520, y + 22, bw, 22); D.text(ctx, 'rate', 520, y + 60, { size: 11.5, color: grey });
      var msg = a === 1 && b === 1 ? 'Move a slider. Predict the new rate first.' : law ? 'Each concentration is raised to its order: ' + v.map(function (s2, k) { return (k ? b : a) + SimKit.fixed(m.orders[s2], 0).replace('0', '⁰').replace('1', '¹').replace('2', '²'); }).join(' × ') + ' = ' + f + '.' : 'What order does that suggest for each species?';
      D.text(ctx, msg, x0, y + 84, { size: 13, color: grey });
      v.forEach(function (s2, k) { if (m.orders[s2] === 0 && (k ? b : a) > 1) D.text(ctx, 'Changing [' + s2 + '] did nothing: it is not in the slow step.', x0, y + 106, { size: 13, bold: true, color: C.red }); });
      // energy profile
      if (!sim.get('prof')) return;
      var gx0 = 500, gx1 = 770, gy0 = 240, gy1 = 44; ctx.strokeStyle = '#51606f'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(gx0, gy1 - 8); ctx.lineTo(gx0, gy0); ctx.lineTo(gx1, gy0); ctx.stroke();
      D.text(ctx, 'Energy', gx0 - 4, gy1 - 14, { size: 12, color: grey }); D.text(ctx, 'Reaction progress →', gx1, gy0 + 16, { size: 12, color: grey, align: 'right' });
      var slowFirst = slow === 0, lev = slowFirst ? [0.42, 0.95, 0.52, 0.74, 0.12] : [0.42, 0.62, 0.36, 0.95, 0.12], xs = [0.04, 0.27, 0.48, 0.70, 0.96];
      function px(u) { return gx0 + u * (gx1 - gx0); } function py(e) { return gy0 - e * (gy0 - gy1 - 10); }
      if (m.cat) { ctx.strokeStyle = '#b6bfc8'; ctx.lineWidth = 1.5; ctx.setLineDash([5, 4]); ctx.beginPath(); for (var u = 0.04; u <= 0.961; u += 0.01) { var tt = (u - 0.04) / 0.92, e0 = tt < 0.5 ? 0.42 + (1.12 - 0.42) * (1 - Math.cos(Math.PI * tt * 2)) / 2 : 1.12 + (0.12 - 1.12) * (1 - Math.cos(Math.PI * (tt - 0.5) * 2)) / 2; if (u === 0.04) ctx.moveTo(px(u), py(e0)); else ctx.lineTo(px(u), py(e0)); } ctx.stroke(); ctx.setLineDash([]); D.text(ctx, 'without catalyst', px(0.5), py(1.12) - 5, { size: 11, align: 'center', color: grey }); }
      ctx.strokeStyle = '#d9534f'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(px(0), py(lev[0])); ctx.lineTo(px(xs[0]), py(lev[0])); for (var k = 0; k < 4; k++) for (var q = 0.05; q <= 1.001; q += 0.05) ctx.lineTo(px(xs[k] + (xs[k + 1] - xs[k]) * q), py(lev[k] + (lev[k + 1] - lev[k]) * (1 - Math.cos(Math.PI * q)) / 2)); ctx.lineTo(px(1), py(lev[4])); ctx.stroke();
      D.text(ctx, 'reactants', px(0.01), py(lev[0]) + 16, { size: 11.5, color: grey }); D.text(ctx, 'products', px(0.99), py(lev[4]) + 15, { size: 11.5, color: grey, align: 'right' });
      D.text(ctx, law && slow === 0 ? 'step 1: slow, biggest climb' : 'step 1', px(xs[1]) + (law && slow === 0 ? 30 : 0), py(lev[1]) - 7, { size: 11.5, align: 'center', bold: law && slow === 0, color: law && slow === 0 ? C.red : grey }); D.text(ctx, law && slow === 1 ? 'step 2: slow, biggest climb' : 'step 2', px(xs[3]) - (law && slow === 1 ? 30 : 0), py(lev[3]) - 7, { size: 11.5, align: 'center', bold: law && slow === 1, color: law && slow === 1 ? C.red : grey });
      if (mark) D.text(ctx, A.inter[0] || 'intermediate', px(xs[2]), py(lev[2]) + 16, { size: 11.5, align: 'center', bold: true, color: ORANGE }); else D.text(ctx, '?', px(xs[2]), py(lev[2]) + 16, { size: 12, align: 'center', color: grey });
      if (law) { var sx = px(xs[slow ? 3 : 1]), base = py(lev[slow ? 2 : 0]), topY = py(lev[slow ? 3 : 1]); ctx.strokeStyle = C.red; ctx.fillStyle = C.red; ctx.lineWidth = 1.5; ctx.setLineDash([3, 3]); ctx.beginPath(); ctx.moveTo(sx - 46, base); ctx.lineTo(sx + 8, base); ctx.stroke(); ctx.setLineDash([]); D.arrow(ctx, sx, base, sx, topY + 3, 6);  }
    }
  });
})();
