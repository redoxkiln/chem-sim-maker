// TITLE: Paper Chromatography and TLC
// Run a strip of paper (or a TLC plate) in a solvent, watch a mixture separate, then measure distances and work out Rf values.
(function () {
  'use strict';
  var C = SimKit.colors, D = SimKit.draw;
  // Invented dyes. p = how polar the dye is on a 0 to 1 scale (model value, not a measured property).
  var DYES = [
    { id: 'Y', name: 'yellow dye', col: '#E3B505', p: 0.22 },
    { id: 'R', name: 'red dye', col: '#D1345B', p: 0.45 },
    { id: 'B', name: 'blue dye', col: '#1F6FEB', p: 0.66 },
    { id: 'T', name: 'teal dye', col: '#0B8A7A', p: 0.88 }
  ];
  var SAMPLES = {
    black: { label: 'Black ink', mix: 'YRBT' }, green: { label: 'Green ink', mix: 'YB' }, purple: { label: 'Purple ink', mix: 'RB' },
    orange: { label: 'Orange ink', mix: 'YR' }, brown: { label: 'Brown ink', mix: 'YRT' }, mystery: { label: 'Mystery ink (same one until the page is reloaded)', mix: '' }
  };
  // s = how polar the moving solvent is (0 to 1). The paper or silica is the polar, stationary phase.
  var SOLV = { salt: { label: 'Salt water (most polar)', s: 0.86 }, mix: { label: 'Water and rubbing alcohol, 50:50', s: 0.62 }, alc: { label: 'Rubbing alcohol', s: 0.42 }, hex: { label: 'Lighter-fluid type solvent (nonpolar)', s: 0.08 } };
  var PX = 40, PAPER_X = 60, PAPER_W = 330, BOTTOM = 470, BASE = 1.5, LEVEL = 1.0, TOP = 10.5, FRONT_MAX = 8.5, T_FULL = 600;
  function rf(dye, s) { return 1 / (1 + Math.exp(6 * (dye.p - s))); }
  function laneX(i) { return PAPER_X + 45 + i * 60; }
  function yOf(cm) { return BOTTOM - cm * PX; }
  function mixFor(sim) { var k = sim.get('sample'); return k === 'mystery' ? sim.state.mystery : SAMPLES[k].mix; }
  function lanes(sim) { // list of {label, dyes[]}
    var out = [{ label: 'ink', dyes: DYES.filter(function (d) { return mixFor(sim).indexOf(d.id) >= 0; }) }];
    DYES.forEach(function (d) { out.push({ label: d.id, dyes: [d] }); }); return out;
  }
  function front(sim) { return sim.state.front; }
  function spots(sim) {
    var out = [], s = SOLV[sim.get('solvent')].s, f = front(sim);
    lanes(sim).forEach(function (L, i) { L.dyes.forEach(function (d) { out.push({ lane: i, dye: d, dist: rf(d, s) * f, rf: rf(d, s) }); }); });
    return out;
  }

  // Rf from the two distances as they are printed (0.01 cm), so a student who divides them gets the same answer. The tiny nudge rounds an exact half up.
  function rfRead(d, f) { return (Math.round(Math.round(d * 100) / Math.round(f * 100) * 100 + 1e-9) / 100).toFixed(2); }

  SimKit.create({
    title: 'Paper Chromatography and TLC',
    tagline: 'Separate an ink into its dyes. How far did each one move?',
    tryFirst: [{ label: 'Run the black ink', set: { sample: 'black' }, play: true }],
    dt: 1 / 60, autoplay: false, runAgain: true,
    clock: function (sim) { return 'Time: ' + (sim.state.t / 60).toFixed(1) + ' min'; },
    controls: [
      { id: 'sample', type: 'select', label: 'Ink spotted in lane 1', value: 'black', options: Object.keys(SAMPLES).map(function (k) { return { value: k, label: SAMPLES[k].label }; }) },
      { id: 'solvent', type: 'select', label: 'Solvent (the moving phase)', value: 'mix', options: Object.keys(SOLV).map(function (k) { return { value: k, label: SOLV[k].label }; }) },
      { more: true, id: 'low', type: 'toggle', label: 'Mistake: put the spots below the solvent level', value: false },
      { id: 'showrf', type: 'toggle', label: 'Show the Rf value of the spot I click', value: false, hint: 'Leave off to practice: read the two distances and divide.' },
      { type: 'heading', label: 'How to use' },
      { type: 'button', label: 'Take the paper out now', primary: true, onClick: function (sim) { sim.state.out = true; sim.message('Paper removed. The solvent front is marked. Click a spot to measure it.'); } }
    ],
    readouts: [
      { id: 'front', label: 'Solvent front, from start line', unit: 'cm', fixed: 2 },
      { id: 'dist', label: 'Clicked spot, from start line', unit: 'cm', fixed: 2 },
      { id: 'rf', label: 'Rf of clicked spot', unit: '', fixed: 2 }
    ],
    table: {
      title: 'Measurements',
      columns: [{ id: 'lane', label: 'Lane' }, { id: 'spot', label: 'Spot color' }, { id: 'd', label: 'Spot distance', unit: 'cm', fixed: 2 }, { id: 'f', label: 'Solvent distance', unit: 'cm', fixed: 2 }, { id: 'rf', label: 'Rf' }],
      emptyText: 'Click a spot, then press Record data point.',
      record: function (sim) {
        var p = sim.state.pick; if (!p) { sim.message('Click a spot on the paper first.'); return null; }
        var sp = spots(sim).filter(function (q) { return q.lane === p.lane && q.dye.id === p.id; })[0]; if (!sp) return null;
        return { lane: sp.lane === 0 ? '1 (ink)' : String(sp.lane + 1), spot: sp.dye.name.replace(' dye', ''), d: sp.dist, f: front(sim), rf: sim.get('showrf') ? rfRead(sp.dist, front(sim)) : 'you calculate' };
      }
    },
    about: {
      model: [
        'The paper (or the silica on a TLC plate) is the stationary phase. It is polar. The solvent creeping upward is the mobile phase.',
        'Each dye is pulled two ways: it sticks to the stationary phase and it dissolves in the moving solvent. The better it dissolves in the solvent compared with how well it sticks, the farther it travels.',
        'Rf = distance the spot moved divided by distance the solvent front moved, both measured from the start line. Rf is always between 0 and 1 and has no units.',
        'Rf stays the same no matter how long the run lasts, as long as the paper and the solvent are the same. That is why Rf can identify a substance.',
        'Lanes 2 to 5 are the pure dyes. A dye in the ink is identified by matching its Rf (and color) with a pure dye run on the same paper.',
        'The solvent front slows down as it climbs, as it does on real paper.'
      ],
      limits: [
        'The four dyes are invented, and their Rf values come from a simple polarity model, not from measured data. Real Rf values must be measured.',
        'Real spots can streak, tail or overlap, and some real mixtures need a different solvent to separate at all.',
        'Measure real spots from the center of the spot, as this sim does.',
        'Paper and silica plates give different Rf values for the same substance. This sim uses one stationary phase.'
      ],
      tryThis: [
        'Run the black ink. How many dyes is it made of? Which pure dyes match?',
        'Stop one run early and let another run long. Do the Rf values change? Do the distances?',
        'Which solvent separates the dyes best? Which one barely moves them, and which one sweeps them all to the top?',
        'Turn on the mistake. Explain what happened to the spots.',
        'Use the mystery ink. Record every spot, calculate the Rf values and name the dyes in it.',
        'The most polar dye travels the least in the nonpolar solvent. Explain that using attractions between particles.'
      ]
    },

    init: function (sim) {
      var st = sim.state; st.t = 0; st.front = 0; st.out = false; st.pick = null;
      // one mystery ink per page load, kept through every Reset, so a student's data all comes from the same sample
      st.mystery = SimKit.once('chromMystery', function () { var r = Math.random, m = ''; do { m = ''; DYES.forEach(function (d) { if (r() < 0.55) m += d.id; }); } while (m.length < 2); return m; });
      sim.message('Press Play to lower the paper into the solvent.');
    },
    onControl: function (sim, id) { if (id === 'sample' || id === 'solvent' || id === 'low') sim.reset(true); },
    step: function (sim, dt) {
      var st = sim.state; if (st.out) return; if (st.t === 0 && sim.get('low')) sim.log('Paper lowered with the spots below the solvent level: the dyes will wash into the solvent.'); st.t += dt * 20;
      var wet = Math.sqrt(Math.min(1, st.t / T_FULL)) * (FRONT_MAX + BASE - LEVEL); // height of wet paper above the solvent level
      st.front = Math.max(0, LEVEL + wet - BASE);
      if (st.front >= FRONT_MAX) { st.front = FRONT_MAX; st.out = true; sim.message('The solvent is near the top, so the paper was taken out. Click a spot to measure it.'); }
    },
    update: function (sim) {
      var st = sim.state, p = st.pick, sp = null;
      if (p) sp = spots(sim).filter(function (q) { return q.lane === p.lane && q.dye.id === p.id; })[0];
      sim.readout('front', st.front); sim.readout('dist', sp && !sim.get('low') ? sp.dist : NaN); sim.readout('rf', sp && sim.get('showrf') && st.front > 0.3 && !sim.get('low') ? sp.rf : NaN);
    },
    onPointer: function (sim, kind, pt) {
      if (kind !== 'down' || sim.get('low')) return; var best = null, bd = 18;
      spots(sim).forEach(function (sp) { var dx = pt.x - laneX(sp.lane), dy = pt.y - yOf(BASE + sp.dist), d = Math.sqrt(dx * dx + dy * dy); if (d < bd) { bd = d; best = sp; } });
      sim.state.pick = best ? { lane: best.lane, id: best.dye.id } : null;
    },

    draw: function (sim, ctx) {
      var st = sim.state, f = st.front, low = sim.get('low'), L = lanes(sim), i, y;
      // solvent in the jar
      if (!st.out) { ctx.fillStyle = '#d7ecf7'; ctx.fillRect(PAPER_X - 30, yOf(LEVEL), PAPER_W + 60, LEVEL * PX + 8); }
      ctx.strokeStyle = '#7b8794'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(PAPER_X - 30, 40); ctx.lineTo(PAPER_X - 30, BOTTOM + 8); ctx.lineTo(PAPER_X + PAPER_W + 30, BOTTOM + 8); ctx.lineTo(PAPER_X + PAPER_W + 30, 40); ctx.stroke();
      // paper
      ctx.fillStyle = '#fffdf6'; ctx.fillRect(PAPER_X, yOf(TOP), PAPER_W, TOP * PX); ctx.strokeStyle = '#b9c0c8'; ctx.lineWidth = 1; ctx.strokeRect(PAPER_X, yOf(TOP), PAPER_W, TOP * PX);
      // wet region
      var wetTop = st.t > 0 ? yOf(BASE + f) : yOf(LEVEL);
      if (st.t > 0) { ctx.fillStyle = 'rgba(120,170,200,0.18)'; ctx.fillRect(PAPER_X, wetTop, PAPER_W, BOTTOM - wetTop); }
      // start line (pencil)
      var by = yOf(low ? 0.6 : BASE);
      ctx.strokeStyle = '#555'; ctx.lineWidth = 1; ctx.setLineDash([]); ctx.beginPath(); ctx.moveTo(PAPER_X + 8, by); ctx.lineTo(PAPER_X + PAPER_W - 8, by); ctx.stroke();
      D.text(ctx, 'start', PAPER_X + PAPER_W + 34, by + 4, { size: 12, color: '#51606f' });
      // front line
      if (st.t > 0 && f > 0.05) { ctx.strokeStyle = C.blue; ctx.setLineDash([6, 4]); ctx.beginPath(); ctx.moveTo(PAPER_X, wetTop); ctx.lineTo(PAPER_X + PAPER_W, wetTop); ctx.stroke(); ctx.setLineDash([]);
        D.text(ctx, 'front', PAPER_X + PAPER_W + 34, wetTop + 4, { size: 12, color: C.blue }); }
      // lane labels
      for (i = 0; i < L.length; i++) D.text(ctx, i === 0 ? '1 ink' : (i + 1) + ' ' + L[i].label, laneX(i), yOf(TOP) - 8, { size: 12, align: 'center', bold: i === 0 });
      // spots
      if (low) {
        var fade = Math.max(0, 1 - st.t / 150);
        L.forEach(function (ln, k) { ln.dyes.forEach(function (d, j) { ctx.globalAlpha = 0.8 * fade; ctx.fillStyle = d.col; ctx.beginPath(); ctx.arc(laneX(k) + (j - (ln.dyes.length - 1) / 2) * 3, by, 7, 0, 6.3); ctx.fill(); }); });
        ctx.globalAlpha = 1;
        if (st.t > 0) { ctx.fillStyle = 'rgba(90,70,110,' + (0.25 * (1 - fade)).toFixed(3) + ')'; ctx.fillRect(PAPER_X - 30, yOf(LEVEL), PAPER_W + 60, LEVEL * PX + 8); }
        if (fade < 0.5) D.text(ctx, 'The dyes dissolved straight into the solvent in the jar.', PAPER_X + PAPER_W / 2, yOf(5), { size: 13, bold: true, align: 'center', color: C.red });
      } else {
        spots(sim).forEach(function (sp) {
          var x = laneX(sp.lane), yy = yOf(BASE + sp.dist), spread = 1 + sp.dist * 0.09, n = L[sp.lane].dyes.length;
          ctx.globalAlpha = n > 1 && f < 0.3 ? 0.55 : 0.82; ctx.fillStyle = sp.dye.col; ctx.beginPath(); ctx.ellipse(x, yy, 9 * spread, 7 * spread, 0, 0, 6.3); ctx.fill(); ctx.globalAlpha = 1;
        });
        if (f < 0.3) L[0].dyes.length > 1 && (ctx.fillStyle = 'rgba(30,30,30,0.55)', ctx.beginPath(), ctx.arc(laneX(0), yOf(BASE), 8, 0, 6.3), ctx.fill());
      }
      // ruler in cm from the start line
      var rx = PAPER_X + PAPER_W + 6; ctx.strokeStyle = '#16202b'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(rx, yOf(BASE)); ctx.lineTo(rx, yOf(BASE + 9)); ctx.stroke();
      for (i = 0; i <= 90; i++) { y = yOf(BASE + i / 10); var len = i % 10 === 0 ? 12 : (i % 5 === 0 ? 8 : 4); ctx.beginPath(); ctx.moveTo(rx, y); ctx.lineTo(rx + len, y); ctx.stroke(); if (i % 10 === 0) D.text(ctx, String(i / 10), rx + 15, y + 4, { size: 11 }); }
      D.text(ctx, 'cm', rx + 13, yOf(BASE + 9) - 12, { size: 11, color: '#51606f' });
      // picked spot: measuring lines
      var p = st.pick, px = 490;
      if (p && !low) {
        var sp2 = spots(sim).filter(function (q) { return q.lane === p.lane && q.dye.id === p.id; })[0];
        if (sp2) {
          var sx = laneX(sp2.lane), sy = yOf(BASE + sp2.dist);
          ctx.strokeStyle = '#16202b'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.ellipse(sx, sy, 15, 12, 0, 0, 6.3); ctx.stroke();
          ctx.setLineDash([3, 3]); ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(rx + 12, sy); ctx.stroke(); ctx.setLineDash([]);
          D.text(ctx, 'Clicked spot: ' + sp2.dye.name.replace(' dye', '') + ', lane ' + (sp2.lane + 1), px, 250, { size: 14, bold: true });
          D.text(ctx, 'spot moved ' + sp2.dist.toFixed(2) + ' cm', px, 274, { size: 14 });
          D.text(ctx, 'solvent moved ' + f.toFixed(2) + ' cm', px, 296, { size: 14 });
          D.text(ctx, sim.get('showrf') && f > 0.3 ? 'Rf = ' + sp2.dist.toFixed(2) + ' / ' + f.toFixed(2) + ' = ' + rfRead(sp2.dist, f) : 'Rf = spot distance ÷ solvent distance = ?', px, 322, { size: 14, bold: true, color: C.blue });
        }
      } else if (!low) { D.text(ctx, 'Click a spot to measure it.', px, 250, { size: 14, color: '#51606f' }); }
      // side notes
      D.text(ctx, 'Rf = distance moved by spot', px, 60, { size: 15, bold: true }); D.text(ctx, '       distance moved by solvent', px, 82, { size: 15, bold: true });
      ctx.strokeStyle = '#16202b'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(px + 34, 66); ctx.lineTo(px + 232, 66); ctx.stroke();
      D.text(ctx, 'Measure both distances from the pencil start line.', px, 108, { size: 12.5, color: '#51606f' });
      D.text(ctx, 'Stationary phase: the paper (polar)', px, 150, { size: 13 }); D.text(ctx, 'Mobile phase: ' + SOLV[sim.get('solvent')].label.split(' (')[0].toLowerCase(), px, 170, { size: 13 });
      D.text(ctx, 'Lanes 2 to 5 are the pure dyes.', px, 190, { size: 13 });
    }
  });
})();
