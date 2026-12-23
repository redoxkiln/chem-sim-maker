// TITLE: Radioactive Decay and Half-Life
// A sample of atoms. In every instant each undecayed atom has the same small chance of decaying.
(function () {
  'use strict';
  var C = SimKit.colors, D = SimKit.draw;
  var SECONDS_PER_HALF_LIFE = 4;      // on screen, at 1x speed
  var MAX_HALF_LIVES = 8;

  var ISOTOPES = {
    C14: { label: 'Carbon-14 (half-life 5730 years)', parent: 'C-14', daughter: 'N-14', half: 5730, unit: 'years' },
    I131: { label: 'Iodine-131 (half-life 8.02 days)', parent: 'I-131', daughter: 'Xe-131', half: 8.02, unit: 'days' },
    Tc99m: { label: 'Technetium-99m (half-life 6.01 hours)', parent: 'Tc-99m', daughter: 'Tc-99', half: 6.01, unit: 'hours' },
    Co60: { label: 'Cobalt-60 (half-life 5.27 years)', parent: 'Co-60', daughter: 'Ni-60', half: 5.27, unit: 'years' },
    Rn222: { label: 'Radon-222 (half-life 3.82 days)', parent: 'Rn-222', daughter: 'Po-218', half: 3.82, unit: 'days' },
    U238: { label: 'Uranium-238 (half-life 4.47 billion years)', parent: 'U-238', daughter: 'Th-234', half: 4.47, unit: 'billion years' }
  };
  function iso(sim) { return ISOTOPES[sim.get('iso')]; }
  function halfLives(sim) { return sim.t / SECONDS_PER_HALF_LIFE; }

  SimKit.create({
    title: 'Radioactive Decay and Half-Life',
    tagline: 'One atom is unpredictable. A big sample follows a pattern.',
    tryFirst: [{ label: 'Start the decay', play: true }, { label: 'Only 16 atoms', set: { N: '16' }, play: true }],
    autoplay: false,
    dt: 1 / 120, stepSize: 6, runAgain: true,
    clock: function (sim) { var h = halfLives(sim), i = iso(sim); return SimKit.fixed(h, 2) + ' half-lives  (' + SimKit.fmt(h * i.half, 3) + ' ' + i.unit + ')'; },
    controls: [
      { id: 'iso', type: 'select', label: 'Isotope', value: 'C14', options: Object.keys(ISOTOPES).map(function (k) { return { value: k, label: ISOTOPES[k].label }; }) },
      { id: 'N', type: 'select', label: 'Atoms in the sample', value: '400', options: [
        { value: '16', label: '16 atoms' }, { value: '100', label: '100 atoms' }, { value: '400', label: '400 atoms' }, { value: '1600', label: '1600 atoms' }] },
      { id: 'theory', type: 'toggle', label: 'Show the expected curve', value: true, hint: 'Changing the isotope or sample starts a new run. New run repeats the run with a fresh sample.' }
    ],
    readouts: [
      { id: 'left', label: 'Undecayed atoms', unit: '', fixed: 0 },
      { id: 'gone', label: 'Decayed atoms', unit: '', fixed: 0 },
      { id: 'pct', label: 'Share undecayed', unit: '%', fixed: 1 },
      { id: 'exp', label: 'Expected share', unit: '%', fixed: 1 },
      { id: 'hl', label: 'Half-lives passed', unit: '', fixed: 2 },
      { id: 'time', label: 'Time passed', unit: '', sig: 3 }
    ],
    graphs: [
      { id: 'decay', title: 'Undecayed atoms over time', xLabel: 'Time', yLabel: 'Undecayed atoms', yMin: 0, xMin: 0,
        series: [{ id: 'model', label: 'This sample', color: C.blue }, { id: 'theory', label: 'Expected', color: C.black, style: 'dashed' }] },
      { id: 'activity', title: 'Decays in each quarter half-life', xLabel: 'Time', yLabel: 'Number of decays', yMin: 0, xMin: 0, legend: false,
        series: [{ id: 'bars', label: 'Decays', color: C.orange, style: 'bars' }] }
    ],
    table: {
      title: 'At each half-life',
      emptyText: 'A row is added each time one half-life passes.',
      columns: [
        { id: 'n', label: 'Half-lives', fixed: 0 }, { id: 't', label: 'Time', sig: 3 }, { id: 'left', label: 'Undecayed', fixed: 0 },
        { id: 'exp', label: 'Expected', fixed: 1 }, { id: 'pct', label: 'Share undecayed', unit: '%', fixed: 1 }]
    },
    about: {
      model: [
        'Each square is one atom. In every small step of time, each undecayed atom has the same chance of decaying. The chance does not depend on how old the atom is or on what its neighbors do.',
        'The chance is set so that an atom has exactly a one-in-two chance of lasting one half-life. The smooth curve is never used to decide what happens. It is drawn only for comparison.',
        'Half-lives and decay products are real values for each isotope.'
      ],
      limits: [
        'A real sample has an enormous number of atoms, so its curve is smooth. With 16 or 100 atoms the randomness is easy to see.',
        'Time is compressed: one half-life takes four seconds on screen, whichever isotope is chosen.',
        'Only the first decay is shown. The thorium-234 from uranium-238 keeps decaying through a long chain of steps that ends at lead-206, and the polonium-218 from radon is radioactive too.'
      ],
      tryThis: [
        'Run 16 atoms several times. How close to 8 atoms are left after one half-life? Now try 1600 atoms.',
        'Use the table: by what fraction does the undecayed amount fall in each half-life?',
        'Switch isotope. What changes on the graph, and what stays the same?',
        'Compare the two graphs. Why does the number of decays per time slice fall as time goes on?',
        'Pick one atom and predict when it will decay. Why is that impossible?'
      ]
    },
    footer: 'A model, not a measurement. Runs on this computer only. Nothing is sent anywhere.',

    init: function (sim) {
      var st = sim.state, N = Number(sim.get('N')), i = iso(sim);
      st.N = N; st.alive = new Uint8Array(N).fill(1); st.when = new Float32Array(N).fill(-1); st.left = N;
      st.rand = SimKit.rng(); st.nextRow = 1; st.tSample = 0; st.slice = 0; st.sliceCount = 0; st.done = false;
      var gd = sim.graph('decay'), ga = sim.graph('activity'), xl = 'Time (' + i.unit + ')';
      gd.setLabels({ x: xl }); ga.setLabels({ x: xl });
      gd.setRange({ xMax: MAX_HALF_LIVES * i.half, yMax: N * 1.05 }); ga.setRange({ xMax: MAX_HALF_LIVES * i.half });
      gd.setSeries('model', { label: i.parent + ' in this sample' });
      gd.add('model', 0, N);
      var th = []; for (var k = 0; k <= 160; k++) { var h = MAX_HALF_LIVES * k / 160; th.push([h * i.half, N * Math.pow(0.5, h)]); }
      gd.set('theory', th); gd.setSeries('theory', { hidden: !sim.get('theory') });
      sim.readoutLabel('time', 'Time passed', i.unit);
      sim.clearRows();
    },

    onControl: function (sim, id, v) {
      if (id === 'theory') sim.graph('decay').setSeries('theory', { hidden: !v }); else sim.reset(true);
    },

    step: function (sim, dt) {
      var st = sim.state, i = iso(sim);
      if (st.done) return;
      var p = 1 - Math.pow(0.5, dt / SECONDS_PER_HALF_LIFE), t = sim.t + dt, k;
      for (k = 0; k < st.N; k++) if (st.alive[k] && st.rand() < p) { st.alive[k] = 0; st.when[k] = t; st.left--; st.sliceCount++; }
      var h = t / SECONDS_PER_HALF_LIFE;
      st.tSample += dt;
      if (st.tSample >= 0.05 - 1e-9) { st.tSample = 0; sim.graph('decay').add('model', h * i.half, st.left); }
      if (h >= (st.slice + 1) * 0.25 - 1e-9) {
        sim.graph('activity').add('bars', (st.slice + 0.5) * 0.25 * i.half, st.sliceCount); st.slice++; st.sliceCount = 0;
      }
      if (h >= st.nextRow - 1e-9) {
        sim.addRow({ n: st.nextRow, t: st.nextRow * i.half, left: st.left, exp: st.N * Math.pow(0.5, st.nextRow), pct: 100 * st.left / st.N });
        st.nextRow++;
      }
      if (h >= MAX_HALF_LIVES - 1e-9) { st.done = true; sim.pause(); sim.message('Eight half-lives have passed. Press New run to run again.'); }
    },

    update: function (sim) {
      var st = sim.state, h = halfLives(sim), i = iso(sim);
      sim.readout('left', st.left); sim.readout('gone', st.N - st.left); sim.readout('pct', 100 * st.left / st.N);
      sim.readout('exp', 100 * Math.pow(0.5, h)); sim.readout('hl', h); sim.readout('time', h * i.half);
    },

    draw: function (sim, ctx) {
      var st = sim.state, i = iso(sim), n = Math.round(Math.sqrt(st.N)), size = 440, x0 = 30, y0 = 30, cell = size / n, pad = Math.max(0.5, cell * 0.08), k;
      ctx.fillStyle = '#ffffff'; ctx.fillRect(x0 - 8, y0 - 8, size + 16, size + 16);
      ctx.strokeStyle = '#16202b'; ctx.lineWidth = 1.5; ctx.strokeRect(x0 - 8, y0 - 8, size + 16, size + 16);
      for (var pass = 0; pass < 3; pass++) {
        ctx.fillStyle = pass === 0 ? C.blue : (pass === 1 ? '#f3d9a4' : C.red);
        for (k = 0; k < st.N; k++) {
          var fresh = !st.alive[k] && sim.t - st.when[k] < 0.35;
          var kind = st.alive[k] ? 0 : (fresh ? 2 : 1);
          if (kind !== pass) continue;
          ctx.fillRect(x0 + (k % n) * cell + pad, y0 + Math.floor(k / n) * cell + pad, cell - 2 * pad, cell - 2 * pad);
        }
      }
      // key and summary on the right
      var rx = 510;
      ctx.fillStyle = C.blue; ctx.fillRect(rx, 40, 18, 18); D.text(ctx, i.parent + ' (not yet decayed)', rx + 26, 55, { size: 16 });
      ctx.fillStyle = '#f3d9a4'; ctx.fillRect(rx, 70, 18, 18); ctx.strokeStyle = '#b89a55'; ctx.lineWidth = 1; ctx.strokeRect(rx + 0.5, 70.5, 17, 17);
      D.text(ctx, i.daughter + ' (decay product)', rx + 26, 85, { size: 16 });
      ctx.fillStyle = C.red; ctx.fillRect(rx, 100, 18, 18); D.text(ctx, 'decaying right now', rx + 26, 115, { size: 16 });
      D.text(ctx, String(st.left), rx, 215, { size: 64, bold: true, color: C.blue });
      D.text(ctx, 'of ' + st.N + ' atoms are still ' + i.parent, rx, 245, { size: 16 });
      // share bar
      var bw = 260, frac = st.left / st.N, by = 285;
      ctx.fillStyle = '#f3d9a4'; ctx.fillRect(rx, by, bw, 30); ctx.fillStyle = C.blue; ctx.fillRect(rx, by, bw * frac, 30);
      ctx.strokeStyle = '#16202b'; ctx.lineWidth = 1.5; ctx.strokeRect(rx, by, bw, 30);
      ctx.strokeStyle = '#16202b'; ctx.lineWidth = 1;
      [0.5, 0.25, 0.125].forEach(function (f, j) {
        ctx.beginPath(); ctx.moveTo(rx + bw * f + 0.5, by + 30); ctx.lineTo(rx + bw * f + 0.5, by + 40); ctx.stroke();
        D.text(ctx, ['1/2', '1/4', '1/8'][j], rx + bw * f, by + 56, { size: 13, align: 'center', color: '#51606f' });
      });
      D.text(ctx, 'One half-life = ' + i.half + ' ' + i.unit, rx, 400, { size: 16, bold: true });
      D.text(ctx, i.parent + ' → ' + i.daughter, rx, 426, { size: 16, color: '#51606f' });
    }
  });
})();
