// TITLE: Rate Laws
// Find a rate law two ways: from which of three graphs is a straight line (integrated rate laws), and from a table of initial rates.
(function () {
  'use strict';
  var C = SimKit.colors, D = SimKit.draw;
  function f(x, n) { return SimKit.fmt(x, n || 3); }
  function params(sim) { var st = sim.state, o = sim.get('order'); return o === 'm' ? { m: st.m, n: st.n, k: st.k, mystery: true } : { m: +o, n: 0, k: sim.get('k'), mystery: false }; }
  function drawMystery() { var m = Math.floor(Math.random() * 3), n = Math.floor(Math.random() * 3); if (m === 0 && n === 0) m = 1; return { m: m, n: n, k: [0.020, 0.050, 0.12, 0.25][Math.floor(Math.random() * 4)] }; }
  function conc(m, k, A0, t) { return m === 0 ? Math.max(0, A0 - k * t) : (m === 1 ? A0 * Math.exp(-k * t) : 1 / (1 / A0 + k * t)); }
  function half(m, k, A) { return m === 0 ? A / (2 * k) : (m === 1 ? Math.LN2 / k : 1 / (k * A)); }
  function replot(sim) {
    var p = params(sim), A0 = sim.get('A0'), T = p.m === 0 ? 0.85 * A0 / p.k : (p.m === 1 ? Math.log(1 / 0.15) / p.k : (1 / 0.15 - 1) / (p.k * A0)), a = [], l = [], r = [], i;
    for (i = 0; i <= 12; i++) { var t = T * i / 12, c = conc(p.m, p.k, A0, t); a.push([t, c]); l.push([t, Math.log(c)]); r.push([t, 1 / c]); }
    sim.graph('a').set('pts', a); sim.graph('ln').set('pts', l); sim.graph('inv').set('pts', r); sim.state.T = T; sim.show('k', !p.mystery);
  }
  var UNITS = ['M/s', '1/s', '1/(M·s)', '1/(M²·s)', '1/(M³·s)'];
  SimKit.create({
    title: 'Rate Laws',
    tagline: 'The rate law has to come from data.',
    tryFirst: [{ label: 'Measure the initial rate', press: 'Measure the initial rate' }],
    transport: false, clock: false, autoplay: true,
    controls: [
      { id: 'order', type: 'select', label: 'Reaction: A (+ B) → products', value: '1', options: [{ value: '0', label: 'Zero order in A' }, { value: '1', label: 'First order in A' }, { value: '2', label: 'Second order in A' }, { value: 'm', label: 'Mystery reaction (find the orders)' }] },
      { more: true, id: 'k', type: 'slider', label: 'Rate constant k', min: 0.01, max: 0.5, step: 0.01, value: 0.10 },
      { id: 'A0', type: 'slider', label: 'Starting [A]', min: 0.1, max: 2, step: 0.1, value: 1, unit: 'M' },
      { id: 'B0', type: 'slider', label: 'Starting [B]', min: 0.1, max: 2, step: 0.1, value: 1, unit: 'M', hint: 'B matters only in the mystery reaction and only for the initial-rate trials.' },
      { type: 'button', label: 'Measure the initial rate', primary: true, onClick: function (sim) { var p = params(sim), A = sim.get('A0'), B = sim.get('B0'); sim.addRow({ A: A, B: B, rate: f(p.k * Math.pow(A, p.m) * Math.pow(B, p.n), 3) }); } },
      { type: 'button', label: 'New mystery', onClick: function (sim) { SimKit._rateMystery = drawMystery(); sim.log('New mystery reaction drawn.', 'info'); sim.set('order', 'm'); sim.newTrial(); sim.reset(true); sim.clearRows(); sim.message('New mystery reaction. The old trials were cleared.'); } },
      { id: 'reveal', type: 'toggle', label: 'Reveal the rate law', value: true }
    ],
    graphs: [
      { id: 'a', title: '[A] against time', xLabel: 'Time (s)', yLabel: '[A] (M)', height: 180, legend: false, series: [{ id: 'pts', label: '[A]', color: C.blue, style: 'points' }], fit: 'pts' },
      { id: 'ln', title: 'ln[A] against time', xLabel: 'Time (s)', yLabel: 'ln[A]', zeroY: false, height: 180, legend: false, series: [{ id: 'pts', label: 'ln[A]', color: C.green, style: 'points' }], fit: 'pts' },
      { id: 'inv', title: '1/[A] against time', xLabel: 'Time (s)', yLabel: '1/[A] (1/M)', height: 180, legend: false, series: [{ id: 'pts', label: '1/[A]', color: C.red, style: 'points' }], fit: 'pts' }
    ],
    table: { title: 'Initial rate trials', columns: [{ id: 'A', label: '[A]₀', unit: 'M', fixed: 2 }, { id: 'B', label: '[B]₀', unit: 'M', fixed: 2 }, { id: 'rate', label: 'Initial rate (M/s)' }], emptyText: 'Set the starting concentrations and press Measure the initial rate.' },
    about: {
      model: [
        'Rate = k[A]^m[B]^n. The orders m and n are found from experiments. They are not the coefficients of the balanced equation.',
        'Integrated rate laws: zero order gives a straight line for [A] against time (slope −k). First order gives a straight line for ln[A] against time (slope −k). Second order gives a straight line for 1/[A] against time (slope +k).',
        'Turn on the best-fit line on each graph. Only one of the three fits a straight line through every point.',
        'Initial rates: change one concentration while holding the other fixed. If doubling it doubles the rate, the order is 1. If the rate quadruples, the order is 2. If nothing changes, the order is 0.',
        'Half-life: constant for first order (0.693/k). It gets shorter as [A] falls for zero order and longer for second order.',
        'In the mystery reaction the time graphs are run with B in large excess at 1.0 M, so they show the order in A alone.'
      ],
      limits: [
        'The data are exact, with no measurement scatter. Real data need more care to tell the plots apart.',
        'Only whole-number orders 0, 1 and 2 are used.',
        'The reactions are generic. See the Collision Theory and Collision Orientation sims for what sets the size of k.'
      ],
      tryThis: [
        'For a first-order reaction, which graph is straight? Read k from its slope.',
        'Change the starting [A] for each order. For which order does the half-life stay the same?',
        'Mystery: run trials that double [A] with [B] fixed, then double [B] with [A] fixed. What are the orders? Calculate k with its units.',
        'Check your mystery order in A with the three graphs.',
        'Why can you not read the orders from the balanced equation?'
      ]
    },
    init: function (sim) { var st = sim.state; if (!SimKit._rateMystery) SimKit._rateMystery = drawMystery(); st.m = SimKit._rateMystery.m; st.n = SimKit._rateMystery.n; st.k = SimKit._rateMystery.k;   /* kept through Reset; only New mystery draws another */ if (sim.get('order') === 'm') sim.set('reveal', false); replot(sim); },
    onReset: function (sim) { sim.clearRows(); },
    onControl: function (sim, id) { if (id === 'order') { sim.clearRows(); if (sim.get('order') === 'm') sim.set('reveal', false); else sim.set('reveal', true); } replot(sim); },
    draw: function (sim, ctx) {
      var p = params(sim), A0 = sim.get('A0'), rev = sim.get('reveal') || !p.mystery, x = 30, y = 16, tot = p.m + p.n;
      function line(t, o) { o = o || {}; y += o.gap || 25; D.text(ctx, t, x, y, { size: o.size || 14.5, bold: o.bold, color: o.color || '#16202b' }); }
      var pw = function (s, e) { return e === 0 ? '' : '[' + s + ']' + (e === 2 ? '²' : ''); };
      line(rev ? 'Rate = k' + pw('A', p.m) + pw('B', p.n) + (tot === 0 ? '   (zero order: the rate does not depend on concentration)' : '') : 'Rate = k[A]^m[B]^n      m = ?   n = ?   k = ?', { bold: true, size: 19, gap: 26 });
      if (rev) line('k = ' + f(p.k, 2) + ' ' + UNITS[tot] + '       order in A: ' + p.m + (p.mystery ? '       order in B: ' + p.n + '       overall order: ' + tot : ''), { size: 14 });
      else line('Use the trials table for both orders. Use the three graphs to confirm the order in A.', { size: 14, color: '#51606f' });
      // summary table of the three orders
      var tx = 30, ty = 96, cw = [150, 195, 195, 195], rows = [['', 'Zero order', 'First order', 'Second order'], ['Rate law', 'rate = k', 'rate = k[A]', 'rate = k[A]²'], ['Straight-line graph', '[A] against t', 'ln[A] against t', '1/[A] against t'], ['Slope', '−k', '−k', '+k'], ['Integrated law', '[A] = [A]₀ − kt', 'ln[A] = ln[A]₀ − kt', '1/[A] = 1/[A]₀ + kt'], ['Half-life', '[A]₀ ÷ 2k', '0.693 ÷ k', '1 ÷ k[A]₀'], ['Units of k', 'M/s', '1/s', '1/(M·s)']], r, c2;
      for (r = 0; r < rows.length; r++) { var yy = ty + r * 27, xx = tx; for (c2 = 0; c2 < 4; c2++) { var on = rev && c2 === p.m + 1; ctx.fillStyle = r === 0 ? '#eef1f5' : (on ? '#dcebf7' : '#ffffff'); ctx.fillRect(xx, yy, cw[c2] - 2, 25); D.text(ctx, rows[r][c2], xx + (c2 ? cw[c2] / 2 : 8), yy + 18, { size: 13, bold: r === 0 || c2 === 0, align: c2 ? 'center' : 'left', color: c2 === 0 ? '#51606f' : '#16202b' }); xx += cw[c2]; } }
      y = ty + rows.length * 27 + 12;
      if (rev) { var h1 = half(p.m, p.k, A0), h2 = half(p.m, p.k, A0 / 2);
        line('Half-life starting at ' + f(A0, 2) + ' M: ' + f(h1) + ' s.   Next half-life (from ' + f(A0 / 2, 2) + ' M): ' + f(h2) + ' s.', { bold: true });
        line(p.m === 1 ? 'First order: every half-life is the same length.' : (p.m === 0 ? 'Zero order: each half-life is half as long as the one before.' : 'Second order: each half-life is twice as long as the one before.'), { size: 13.5, color: C.blue });
        line('On the graphs below, switch on the best-fit lines. The straight one is the ' + ['[A]', 'ln[A]', '1/[A]'][p.m] + ' graph.', { size: 13, color: '#51606f' }); }
      else { line('Which of the three graphs below is a straight line? Switch on the best-fit lines to check.', { bold: true }); line('Then press Reveal the rate law.', { size: 13, color: '#51606f' }); }
      // how to compare trials
      y = 414; line('Reading the trials table', { bold: true, size: 14, gap: 0 }); line('Pick two trials where only one concentration changed.  rate₂ ÷ rate₁ = (conc₂ ÷ conc₁)^order', { size: 13, gap: 21 }); line('Doubling: rate ×1 → order 0,   rate ×2 → order 1,   rate ×4 → order 2.   Then k = rate ÷ ([A]^m[B]^n).', { size: 13, gap: 20 });
    }
  });
})();
