// TITLE: Lab: Kinetics of a Blue Dye Fading in Bleach
// Follow absorbance against time as bleach destroys a blue food dye, find the order in each reactant, and write the rate law.
(function () {
  'use strict';
  var C = SimKit.colors, D = SimKit.draw, grey = '#51606f';
  // Model: rate = k [OCl-][dye], first order in each. k is a typical value near room temperature; it shifts a little each session, like the room.
  var K_TYP = 0.185;                       // L/(mol s)
  var BLEACH = { '0.60': 0.0806, '0.30': 0.0403 };   // mol/L of NaOCl (6.0 g/L divided by 74.44 g/mol, and half of it)
  var A_PER_DROP = 0.125, T_MAX = 300, STEP = 2, EPS = 1.3e5;
  function f3(x) { return SimKit.fixed(x, 3); } function sg(x, n) { return SimKit.fmt(x, n); }
  function gauss() { var u = 0; for (var i = 0; i < 6; i++) u += Math.random(); return (u - 3) / 0.707; }
  function sel(sim) { return sim.state.runs[Number(sim.get('which')) - 1] || null; }
  function timeAt(run, frac) { var a0 = run.pts[0][1], target = a0 * frac, p = run.pts; for (var i = 1; i < p.length; i++) if (p[i][1] <= target) { var a = p[i - 1], b = p[i]; return a[0] + (a[1] - target) / (a[1] - b[1]) * (b[0] - a[0]); } return NaN; }
  function windowEnd(run) { var t = timeAt(run, 0.25); return isNaN(t) ? run.pts[run.pts.length - 1][0] : t; }
  function inWindow(sim, run) { var end = sim.get('window') ? windowEnd(run) : 1e9; return run.pts.filter(function (p) { return p[0] <= end + 0.01 && p[1] > 0.004; }); }
  function kPseudo(run) { var end = windowEnd(run), pts = run.pts.filter(function (p) { return p[0] <= end + 0.01 && p[1] > 0.004; }).map(function (p) { return [p[0], Math.log(p[1])]; }); if (pts.length < 3) return NaN; return -SimKit.linearFit(pts).slope; }
  // Slope of the curve at the first point: a parabola is fitted to the first 15 readings and its slope at t = 0 is reported.
  function tangent(run) {
    var p = run.pts.slice(0, 15), n = p.length; if (n < 3) return NaN; if (n < 6) return SimKit.linearFit(p).slope;
    var s0 = n, s1 = 0, s2 = 0, s3 = 0, s4 = 0, y0 = 0, y1 = 0, y2 = 0, i, t, v;
    for (i = 0; i < n; i++) { t = p[i][0]; v = p[i][1]; s1 += t; s2 += t * t; s3 += t * t * t; s4 += t * t * t * t; y0 += v; y1 += t * v; y2 += t * t * v; }
    var det = s0 * (s2 * s4 - s3 * s3) - s1 * (s1 * s4 - s3 * s2) + s2 * (s1 * s3 - s2 * s2);
    return (s0 * (y1 * s4 - s3 * y2) - y0 * (s1 * s4 - s3 * s2) + s2 * (s1 * y2 - y1 * s2)) / det;
  }
  function start(sim) {
    var st = sim.state; if (st.live) { sim.message('A run is already collecting.'); return; } if (st.runs.length >= 4) { sim.message('Four runs are stored. Press Clear all runs to start again.'); return; }
    var pct = sim.get('bleach'), run = { pct: pct, M: BLEACH[pct], drops: sim.get('drops'), delay: sim.get('delay'), finger: sim.get('finger') ? 0.045 : 0, t: 0, pts: [], done: false };
    run.kps = st.k * (1 + 0.012 * gauss()) * run.M; run.A0 = A_PER_DROP * run.drops * (1 + 0.025 * gauss());
    if (run.finger) sim.log('Run ' + (st.runs.length + 1) + ' started with fingerprints on the cuvette.'); if (run.delay > 12) sim.log('Run ' + (st.runs.length + 1) + ' started ' + run.delay + ' s after mixing: the first part of the fade was missed.');
    st.runs.push(run); st.live = run; sim.set('which', String(st.runs.length)); sample(run); st.dirty = true; sim.play();
    sim.message('Run ' + st.runs.length + ' is collecting at 630 nm. Collect for 200 to 300 s, until the curve flattens.');
  }
  function absNow(run, t) { return run.A0 * Math.exp(-run.kps * (t + run.delay)) + run.finger; }
  function sample(run) { run.pts.push([Math.round(run.t), Math.max(0.001, absNow(run, run.t) + 0.0022 * gauss())]); }
  function stop(sim) { var st = sim.state; if (!st.live) return; st.live.done = true; st.live = null; st.dirty = true; sim.message('Run stored. Choose which run to analyze, then look at the three graphs. Which one is straight?'); }

  SimKit.create({
    title: 'Lab: Kinetics of a Blue Dye Fading in Bleach',
    tagline: 'Bleach fades a blue dye. Time the fading to find the rate law.',
    tryFirst: [{ label: 'Add dye and collect', press: 'Add dye and Collect' }],
    autoplay: false,
    dt: 1 / 60, resetKeepsControls: true,
    clock: function (sim) { var st = sim.state; return st.live ? 'Collecting: ' + Math.round(st.live.t) + ' s' : 'Not collecting'; },
    controls: [
      { id: 'bleach', type: 'select', label: 'Bleach in the beaker (50.0 mL)', value: '0.60', options: [{ value: '0.60', label: '0.60% bleach (0.081 M NaOCl)' }, { value: '0.30', label: '0.30% bleach (0.040 M): 25.0 mL diluted to 50.0 mL' }] },
      { more: true, id: 'drops', type: 'slider', label: 'Drops of blue dye', min: 4, max: 8, step: 1, value: 6 },
      { more: true, id: 'delay', type: 'slider', label: 'Seconds between adding dye and pressing Collect', min: 5, max: 30, step: 1, value: 8, unit: 's' },
      { more: true, id: 'finger', type: 'toggle', label: 'Mistake: fingerprints on the cuvette', value: false },
      { type: 'button', label: 'Add dye and Collect', primary: true, onClick: start },
      { type: 'button', label: 'Stop', onClick: stop },
      { more: true, type: 'button', label: 'Clear all runs', onClick: function (sim) { var st = sim.state; st.runs = []; st.live = null; st.dirty = true; sim.set('which', '1'); sim.message('All runs cleared.'); } },
      { type: 'heading', label: 'Analyze' },
      { id: 'which', type: 'select', label: 'Run shown on the graphs', value: '1', options: [1, 2, 3, 4].map(function (n) { return { value: String(n), label: 'Run ' + n }; }) },
      { more: true, id: 'window', type: 'toggle', label: 'Graphs show only the fit window (0 s to the time at A₀/4)', value: true, hint: 'Two half-lives is enough to see which graph bows. Later points are mostly noise.' },
      { id: 'steps', type: 'toggle', label: 'Show the worked analysis', value: false, hint: 'Leave off to do the calculations yourself first.' }
    ],
    readouts: [
      { id: 'A', label: 'Absorbance at 630 nm, now', unit: '', fixed: 3 },
      { id: 'A0', label: 'A₀ of the run shown (first point)', unit: '', fixed: 3 },
      { id: 'tan', label: 'Tangent slope at the first point', unit: 'abs/s', sig: 3 }
    ],
    graphs: [
      { id: 'a', title: 'Absorbance against time', xLabel: 'Time (s)', yLabel: 'Absorbance', height: 190, legend: false, series: [{ id: 'pts', label: 'A', color: C.blue, style: 'points' }], fit: 'pts' },
      { id: 'ln', title: 'ln(Abs) against time', xLabel: 'Time (s)', yLabel: 'ln(Abs)', zeroY: false, height: 190, legend: false, series: [{ id: 'pts', label: 'ln A', color: C.green, style: 'points' }], fit: 'pts' },
      { id: 'inv', title: '1/Abs against time', xLabel: 'Time (s)', yLabel: '1/Abs', height: 190, legend: false, series: [{ id: 'pts', label: '1/A', color: C.red, style: 'points' }], fit: 'pts' }
    ],
    table: {
      title: 'Half-life table (one row per run)',
      columns: [{ id: 'run', label: 'Run' }, { id: 'pct', label: 'Bleach' }, { id: 'A0', label: 'A₀', fixed: 3 }, { id: 't2', label: 't at A₀/2', unit: 's' }, { id: 't4', label: 't at A₀/4', unit: 's' }, { id: 't8', label: 't at A₀/8', unit: 's' }],
      emptyText: 'Finish a run, choose it under Analyze, then press Record data point.',
      record: function (sim) { var r = sel(sim); if (!r || !r.done) { sim.message('Choose a finished run first.'); return null; } function t(f) { var v = timeAt(r, f); return isNaN(v) ? 'not reached' : v.toFixed(0); }
        return { run: sim.get('which'), pct: r.pct + '%', A0: r.pts[0][1], t2: t(0.5), t4: t(0.25), t8: t(0.125) }; }
    },
    about: {
      model: [
        'Hypochlorite ion, OCl⁻, from bleach destroys the part of the blue dye molecule that absorbs light at 630 nm, so the solution fades. By Beer’s law absorbance is proportional to dye concentration, so absorbance stands in for [dye].',
        'The rate law built in is rate = k[OCl⁻][dye], with k near 0.19 L/(mol·s). It is first order in each reactant. The value of k shifts by a few percent each time the page is reloaded or reset, as it would with room temperature.',
        'Bleach is in a several-thousand to one excess, so [OCl⁻] stays constant during a run and the dye fades as a first-order process with k(pseudo) = k[OCl⁻].',
        'First order means ln(Abs) against time is a straight line with slope −k(pseudo), and every half-life is the same length.',
        'Halving the bleach concentration halves k(pseudo). The ratio of the two k(pseudo) values equals 2 to the power m, where m is the order in OCl⁻.',
        'Each reading carries a small random error of about ±0.002 absorbance, like the real instrument. That is why ln(Abs) and 1/Abs become ragged once the absorbance is small.'
      ],
      limits: [
        'This is a simulation. Bleach harms eyes and skin. Do the real lab only in a school lab with a teacher and goggles.',
        'One drop of dye is given a fixed absorbance of about 0.125 in 50 mL. Real drops vary more.',
        'The second run in the same beaker treats the bleach concentration as unchanged, which is true to within a hundredth of a percent.',
        'The tangent slope comes from a smooth curve through the first 15 readings.',
        'A real mechanism for this reaction is more complicated than one step. This sim only reproduces the measured orders.'
      ],
      tryThis: [
        'Collect one run at 0.60% bleach. Turn on the best-fit line for each graph. Which graph is straight? What is the order in dye?',
        'Record the half-life table. Are the three half-lives equal? What does that tell you?',
        'Collect a second run at 0.60% and compare. Why do the two runs fade in about the same time?',
        'Collect a run at 0.30% with the same drops. Find k(pseudo) for both. What is their ratio, and what is the order in OCl⁻?',
        'Use the two tangent slopes to find the order in OCl⁻ a second way. Do the methods agree?',
        'Wait 25 s before pressing Collect. Which changes: k(pseudo) from the ln graph, or the initial rate from the tangent? Why?',
        'Turn on the fingerprints. The extra absorbance never fades. What does that do to the ln(Abs) graph?',
        'Turn off the fit window. Why do the late points ruin the 1/Abs and ln(Abs) fits?'
      ]
    },

    init: function (sim) { var st = sim.state; st.runs = []; st.live = null; st.k = SimKit.once('dyeK', function () { return K_TYP * (1 + 0.035 * gauss()); });   /* same bleach and dye all session */ st.dirty = true; sim.set('which', '1'); sim.message('Choose the bleach, then press Add dye and Collect.'); },
    onControl: function (sim, id) { if (id === 'which' || id === 'window') sim.state.dirty = true; },
    step: function (sim, dt) {
      var st = sim.state, r = st.live; if (!r) return; var t0 = r.t; r.t += dt * 12;
      if (Math.floor(r.t / STEP) !== Math.floor(t0 / STEP)) { r.t = Math.floor(r.t / STEP) * STEP + (r.t % STEP); var keep = r.t; r.t = Math.floor(keep / STEP) * STEP; sample(r); r.t = keep; st.dirty = true; }
      if (r.t >= T_MAX) stop(sim);
    },
    update: function (sim) {
      var st = sim.state, r = sel(sim), live = st.live;
      sim.readout('A', live ? live.pts[live.pts.length - 1][1] : NaN); sim.readout('A0', r ? r.pts[0][1] : NaN); sim.readout('tan', r && r.done ? tangent(r) : NaN);
      if (!st.dirty) return; st.dirty = false;
      var pts = r ? inWindow(sim, r) : [];
      sim.graph('a').set('pts', pts.map(function (p) { return [p[0], p[1]]; })); sim.graph('ln').set('pts', pts.map(function (p) { return [p[0], Math.log(p[1])]; })); sim.graph('inv').set('pts', pts.map(function (p) { return [p[0], 1 / p[1]]; }));
    },

    draw: function (sim, ctx) {
      var st = sim.state, r = sel(sim), live = st.live, x = 300, y, i;
      function line(s, o) { y += (o && o.gap) || 21; D.text(ctx, s, x, y, { size: (o && o.size) || 13, bold: o && o.bold, color: (o && o.color) || '#16202b' }); }
      // beaker
      var A = live ? live.pts[live.pts.length - 1][1] : 0, bx = 40, bw = 150, top = 250, bot = 440, lvl = 300;
      ctx.fillStyle = '#eef4f8'; ctx.fillRect(bx + 3, lvl, bw - 6, bot - lvl - 3); ctx.fillStyle = 'rgba(25,95,220,' + Math.min(0.85, A * 0.95).toFixed(3) + ')'; ctx.fillRect(bx + 3, lvl, bw - 6, bot - lvl - 3);
      ctx.strokeStyle = '#51606f'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(bx, top); ctx.lineTo(bx, bot); ctx.lineTo(bx + bw, bot); ctx.lineTo(bx + bw, top); ctx.stroke();
      D.text(ctx, '50.0 mL of ' + sim.get('bleach') + '% bleach', bx + bw / 2, bot + 22, { size: 12, align: 'center', color: grey }); D.text(ctx, live ? 'dye fading' : 'colorless until dye is added', bx + bw / 2, bot + 39, { size: 12, align: 'center', color: grey });
      // spectrometer
      ctx.fillStyle = '#2b3642'; D.roundRect(ctx, 40, 60, 190, 120, 8); ctx.fill(); ctx.fillStyle = '#0f151b'; ctx.fillRect(62, 82, 30, 44);
      ctx.fillStyle = 'rgba(25,95,220,' + Math.min(0.9, A + 0.05).toFixed(3) + ')'; ctx.fillRect(66, 92, 22, 32); ctx.strokeStyle = '#cfd6de'; ctx.lineWidth = 1; ctx.strokeRect(66, 86, 22, 38);
      D.text(ctx, '630 nm', 108, 100, { size: 13, color: '#ffb59a' }); D.text(ctx, live ? 'A = ' + f3(A) : 'A = ----', 108, 124, { size: 17, bold: true, color: '#9be7a0' }); D.text(ctx, 'spectrometer, kinetics mode', 135, 166, { size: 11.5, align: 'center', color: '#cfd6de' });
      D.text(ctx, 'Blank: DI water reads 0.000', 40, 208, { size: 12, color: grey });
      // runs list
      D.text(ctx, 'Stored runs', x, 34, { size: 16, bold: true }); y = 40;
      if (!st.runs.length) line('None yet.', { color: grey });
      st.runs.forEach(function (q, n) { line('Run ' + (n + 1) + ': ' + q.pct + '% bleach, ' + q.drops + ' drops' + (q.finger ? ', fingerprints' : '') + (q.delay > 12 ? ', ' + q.delay + ' s late' : '') + (q.done ? '' : '  (collecting)'), { bold: q === r, color: q === r ? C.blue : '#16202b' }); });
      y += 14; D.text(ctx, sim.get('steps') ? 'Worked analysis' : 'Your job', x, y + 10, { size: 16, bold: true }); y += 14;
      if (!sim.get('steps')) {
        line('1. Fit all three graphs over the same window. The straight one'); line('    gives n, the order in dye. Check with the half-lives.', { gap: 17 });
        line('2. For first order, k(pseudo) = −slope of ln(Abs) against time.');
        line('3. Repeat at 0.30% bleach with the same drops of dye.');
        line('4. k(pseudo, 0.60%) ÷ k(pseudo, 0.30%) = 2 to the power m.'); line('    m = log(ratio) ÷ log 2. Check with the two tangent slopes.', { gap: 17 });
        line('5. Rate law: rate = k[OCl⁻]ᵐ[dye]ⁿ.'); line('6. k = k(pseudo) ÷ [OCl⁻]ᵐ, with units.');
        line('k(pseudo) is not the rate constant. It has the bleach', { gap: 30, size: 12.5, color: grey }); line('concentration hidden inside it.', { gap: 16, size: 12.5, color: grey }); return;
      }
      if (!r || !r.done) { line('Finish a run and choose it under Analyze.', { color: grey }); return; }
      var kp = kPseudo(r), t2 = timeAt(r, 0.5), t4 = timeAt(r, 0.25), t8 = timeAt(r, 0.125);
      line('Run ' + sim.get('which') + ': ln(Abs) against time is the straight graph, so n = 1.', { bold: true });
      line('slope = −' + sg(kp, 3) + ' s⁻¹, so k(pseudo) = ' + sg(kp, 3) + ' s⁻¹', { color: C.blue, bold: true });
      line('half-lives: ' + (isNaN(t2) ? '?' : t2.toFixed(0)) + ' s, ' + (isNaN(t4) ? '?' : (t4 - t2).toFixed(0)) + ' s, ' + (isNaN(t8) ? '?' : (t8 - t4).toFixed(0)) + ' s     0.693 ÷ k(pseudo) = ' + (0.693 / kp).toFixed(0) + ' s');
      var hi = null, lo = null; st.runs.forEach(function (q) { if (!q.done) return; if (q.pct === '0.60' && !hi) hi = q; if (q.pct === '0.30' && !lo) lo = q; }); if (r.pct === '0.60') hi = r; else lo = r;
      if (!hi || !lo) { line('Collect a run at the other bleach concentration to find m.', { color: grey, gap: 28 }); }
      else { var k1 = kPseudo(hi), k2 = kPseudo(lo), ratio = k1 / k2, m = Math.log(ratio) / Math.log(2), rt = tangent(hi) / tangent(lo);
        line('k(pseudo): 0.60% → ' + sg(k1, 3) + ' s⁻¹     0.30% → ' + sg(k2, 3) + ' s⁻¹', { gap: 28 });
        line('ratio = ' + ratio.toFixed(2) + '     m = log(' + ratio.toFixed(2) + ') ÷ log 2 = ' + m.toFixed(2) + '  →  m = ' + Math.round(m), { bold: true, color: C.blue });
        line('tangent slopes: ' + sg(tangent(hi), 3) + ' and ' + sg(tangent(lo), 3) + ' abs/s, ratio ' + rt.toFixed(2));
        if (Math.abs(hi.pts[0][1] - lo.pts[0][1]) > 0.06) line('The two A₀ values differ, so the tangent ratio is off. Trust the k ratio.', { size: 12.5, color: C.red, gap: 18 });
        line('rate = k[OCl⁻][dye]     overall order 2', { bold: true, gap: 28 });
        line('k = ' + sg(k1, 3) + ' s⁻¹ ÷ 0.0806 M = ' + sg(k1 / 0.0806, 3) + ' L/(mol·s)'); line('k = ' + sg(k2, 3) + ' s⁻¹ ÷ 0.0403 M = ' + sg(k2 / 0.0403, 3) + ' L/(mol·s)', { gap: 18 });
        line('[dye]₀ = A₀ ÷ εb = ' + f3(hi.pts[0][1]) + ' ÷ (1.3 × 10⁵ × 1.00) = ' + sg(hi.pts[0][1] / EPS, 2) + ' M: far less than the bleach.', { size: 12.5, color: grey, gap: 26 }); }
      if (r.finger) line('Fingerprints add absorbance that never fades, so ln(Abs) curves.', { size: 12.5, color: C.red, gap: 22 });
    }
  });
})();
