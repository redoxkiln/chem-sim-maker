// TITLE: Lab: Entropy Change When Urea Dissolves
// Two bench measurements (a temperature change and a saturated solution) lead to ΔH, K, ΔG and finally ΔS for urea dissolving in water.
(function () {
  'use strict';
  var C = SimKit.colors, D = SimKit.draw;
  // Measured values for urea, CO(NH2)2, dissolving in water near 25 °C.
  var M = 60.06;          // g/mol
  var DH = 15.3;          // kJ/mol, enthalpy of solution (endothermic)
  var CSAT25 = 10.5;      // mol/L in a saturated solution at 25 °C
  var CP = 4.18;          // J/(g °C), the solution is treated as water
  var C_UREA = 1.55;      // J/(g °C), solid urea
  var VAPP = 0.760;       // mL of volume each gram of urea adds to the liquid
  var R = 8.314, DS_REF = 69.5;
  function f1(x) { return SimKit.fixed(x, 1); } function f2(x) { return SimKit.fixed(x, 2); } function sg(x, n) { return SimKit.fmt(x, n); }
  function r2(x) { return Math.round(x * 100) / 100; }
  function csat(Tc) { var T = Tc + 273.15; return CSAT25 * Math.exp(-(DH * 1000 / R) * (1 / T - 1 / 298.15)); }
  // grams of urea that 1 g of water can hold at saturation
  function gPerG(Tc) { var c = csat(Tc), g = c * M, vw = 1000 - g * VAPP; return g / (vw * 0.997); }

  function setup1(sim) {
    var st = sim.state, p = {}; p.cup = r2(4.1 + Math.random() * 0.6);
    p.mw = r2(sim.get('Vw') * 0.9975 + (Math.random() - 0.5) * 0.8);
    p.mu = r2(sim.get('mu') + (Math.random() - 0.5) * 0.08);
    p.Ti = sim.get('Ti'); p.cold = sim.get('cold'); p.n = p.mu / M; p.msol = p.mw + p.mu;
    var q = p.n * DH * 1000 + (p.cold ? p.mu * C_UREA * (p.Ti - 5) : 0);   // J taken from the water
    p.dT = -q / (p.msol * CP); p.t = 0; p.run = false; p.done = false; p.T = p.Ti; p.Tmin = p.Ti;
    st.p1 = p; sim.graph('T').clear(); sim.graph('T').add('T', 0, p.Ti);
  }
  function setup2(sim) {
    var st = sim.state; st.p2 = { mu: r2(sim.get('m2') + (Math.random() - 0.5) * 0.06), w: 0, diss: 0, added: 0 };
  }
  function shown(T) { return Math.round(T * 10) / 10; }
  function p2calc(sim) {
    var p = sim.state.p2, cap = gPerG(sim.get('Ti')) * p.w * 0.997, target = Math.min(p.mu, cap), V = p.w + VAPP * p.mu;
    return { target: target, V: V, left: Math.max(0, p.mu - p.diss), Vshown: Math.round(V * 10) / 10 };
  }
  function crystalWord(left, w) { return w === 0 ? 'dry crystals, no water yet' : left > 0.3 ? 'many crystals left' : left > 0.06 ? 'some crystals left' : left > 0.004 ? 'a few tiny crystals left: saturated, stop here' : 'no crystals: all dissolved'; }
  function addWater(sim, v) { if (sim.get('part') !== 'p2') { sim.message('Switch to Part 2 to use the graduated cylinder.'); return; } var p = sim.state.p2; if (p.w + VAPP * p.mu + v > 9.8) { sim.message('The cylinder is nearly full.'); return; } p.w = Math.round((p.w + v) * 100) / 100; sim.play(); sim.message(''); }

  SimKit.create({
    title: 'Lab: Entropy Change When Urea Dissolves',
    tagline: 'Measure a temperature change and a saturated solution, then find ΔS.',
    tryFirst: [{ label: 'Add the urea and swirl', press: 'Add the urea and swirl' }],
    autoplay: false,
    dt: 1 / 60, runAgain: true,
    clock: function (sim) { return sim.get('part') === 'p1' ? 'Time since mixing: ' + Math.round(sim.state.p1.t) + ' s' : 'Part 2'; },
    controls: [
      { id: 'part', type: 'select', label: 'Part of the lab', value: 'p1', options: [{ value: 'p1', label: 'Part 1: heat of solution (calorimeter)' }, { value: 'p2', label: 'Part 2: saturated solution (find K)' }] },
      { id: 'Ti', type: 'slider', label: 'Room and water temperature', min: 20, max: 25, step: 0.5, value: 22, unit: '°C' },
      { type: 'heading', label: 'Part 1' },
      { id: 'Vw', type: 'slider', label: 'Water measured into the cup', min: 40, max: 60, step: 1, value: 50, unit: 'mL', hint: 'The balance gives the exact mass.' },
      { id: 'mu', type: 'slider', label: 'Urea, about', min: 1, max: 4, step: 0.1, value: 2, unit: 'g' },
      { more: true, id: 'cold', type: 'toggle', label: 'What if: the urea came from a refrigerator at 5 °C', value: false },
      { type: 'button', label: 'Add the urea and swirl', primary: true, onClick: function (sim) { var p = sim.state.p1; if (sim.get('part') !== 'p1') { sim.message('Switch to Part 1 to use the calorimeter.'); return; } if (p.run || p.done) { sim.message('Press New run for a fresh cup of water.'); return; } p.run = true; sim.play(); sim.message('Swirl the cup gently. Watch for the lowest temperature.'); } },
      { type: 'heading', label: 'Part 2' },
      { id: 'm2', type: 'slider', label: 'Urea in the 10 mL cylinder, about', min: 1, max: 2.5, step: 0.1, value: 1.5, unit: 'g' },
      { type: 'button', label: 'Add 1 mL water', onClick: function (sim) { addWater(sim, 1); } },
      { type: 'button', label: 'Add 2 drops (0.1 mL)', onClick: function (sim) { addWater(sim, 0.1); } },
      { type: 'button', label: 'Add 1 drop', onClick: function (sim) { addWater(sim, 0.05); } },
      { type: 'button', label: 'Add 0.10 g more urea', onClick: function (sim) { if (sim.get('part') !== 'p2') return; var p = sim.state.p2, extra = r2(0.10 + (Math.random() - 0.5) * 0.02); p.mu = r2(p.mu + extra); p.added = r2(p.added + extra); sim.message('Added ' + f2(extra) + ' g more urea. Total is now ' + f2(p.mu) + ' g.'); } },
      { type: 'heading', label: 'Help' },
      { id: 'steps', type: 'toggle', label: 'Show the worked analysis', value: false, hint: 'Leave off to do the calculations yourself first.' }
    ],
    readouts: [
      { id: 'T', label: 'Thermometer', unit: '°C', fixed: 1 },
      { id: 'Tmin', label: 'Lowest reading so far', unit: '°C', fixed: 1 },
      { id: 'mu2', label: 'Total urea in the cylinder', unit: 'g', fixed: 2 },
      { id: 'V', label: 'Volume read on the cylinder', unit: 'mL', fixed: 1 }
    ],
    graphs: [{ id: 'T', title: 'Part 1: temperature in the calorimeter', xLabel: 'Time since mixing (s)', yLabel: 'Temperature (°C)', zeroY: false, xMaxAtLeast: 60, height: 220, legend: false,
      series: [{ id: 'T', label: 'Solution', color: C.blue }] }],
    table: {
      title: 'Data table',
      columns: [{ id: 'part', label: 'Part' }, { id: 'mw', label: 'Water', unit: 'g' }, { id: 'mu', label: 'Urea', unit: 'g' }, { id: 'Ti', label: 'Start', unit: '°C' }, { id: 'Tf', label: 'Lowest', unit: '°C' }, { id: 'V', label: 'Solution', unit: 'mL' }],
      emptyText: 'Finish a part, then press Record data point.',
      record: function (sim) {
        var st = sim.state, p;
        if (sim.get('part') === 'p1') { p = st.p1; if (!p.done) { sim.message('Add the urea and wait for the temperature to stop falling.'); return null; }
          return { part: p.cold ? '1 (cold urea)' : '1', mw: f2(p.mw), mu: f2(p.mu), Ti: f1(p.Ti), Tf: f1(p.Tmin), V: '' }; }
        p = st.p2; var c = p2calc(sim); if (p.w === 0) { sim.message('Add water first.'); return null; }
        return { part: '2: ' + crystalWord(c.left, p.w).split(':')[0], mw: '', mu: f2(p.mu), Ti: '', Tf: '', V: f1(c.Vshown) };
      }
    },
    about: {
      model: [
        'The process studied is CO(NH₂)₂(s) ⇌ CO(NH₂)₂(aq). Urea is a molecular solid, so it dissolves as whole molecules.',
        'Part 1: the dissolving urea takes heat from the water, so the temperature falls. q(solution) = m c ΔT, q(dissolving) = −q(solution), and ΔH = q(dissolving) ÷ moles of urea. The solution is given the specific heat of water, 4.18 J/(g·°C), and its mass is water plus urea.',
        'Part 2: a saturated solution with a little solid left is at equilibrium. The solid does not appear in the equilibrium expression, so K = [urea] in the saturated solution.',
        'ΔG° = −RT ln K, with R = 8.314 J/(mol·K) and T in kelvin. Then ΔG° = ΔH° − TΔS° is rearranged to ΔS° = (ΔH° − ΔG°) ÷ T.',
        'Values built in: enthalpy of solution +15.3 kJ/mol and a saturated solution of 10.5 mol/L at 25 °C (both measured values). The saturated concentration changes with temperature as the van’t Hoff equation predicts.',
        'The thermometer shows tenths of a degree and the balance shows hundredths of a gram, with small random differences from the amounts you asked for, as at a real bench.'
      ],
      limits: [
        'This is a simulation. Do the real lab only in a school lab with a teacher and goggles.',
        'The cup leaks a little heat, so the lowest temperature is about 2% short of the ideal value. A real foam cup is similar or a little worse.',
        'Using molarity for K treats the concentrated solution as ideal. That is the usual classroom approximation, and it is one reason a careful result still differs from the reference ΔS° by a few percent.',
        'The cylinder is read to 0.1 mL. With only about 2 mL of solution, that reading is the largest source of error in K.',
        'Real urea dissolves slowly near saturation and the mixture gets cold. Here it dissolves in a few seconds and stays at room temperature.'
      ],
      tryThis: [
        'Run Part 1. Is dissolving urea endothermic or exothermic? What is your evidence?',
        'Double the mass of urea in Part 1. What happens to ΔT? What happens to ΔH per mole?',
        'In Part 2, add water a little at a time until only a few tiny crystals remain. Why must some solid still be present?',
        'Overshoot on purpose so every crystal dissolves. Is your calculated K too high or too low? Then stop early with many crystals. Which way is K off now?',
        'ΔH is positive, yet urea dissolves readily. Which term makes ΔG negative? Is this process driven by enthalpy or by entropy?',
        'Turn on the refrigerator switch. Does your calculated ΔH go up, go down or stay the same? Explain where the extra heat went.',
        'Compare your ΔS° with the reference value, 69.5 J/(mol·K). Which measurement would you improve first?'
      ]
    },

    init: function (sim) { setup1(sim); setup2(sim); sim.message(sim.get('part') === 'p2' ? 'Part 2: add water a little at a time until only a few tiny crystals are left.' : 'Part 1: press Add the urea and swirl.'); },
    onControl: function (sim, id) {
      if (id === 'Vw' || id === 'mu' || id === 'cold') setup1(sim); else if (id === 'm2') setup2(sim); else if (id === 'Ti') { setup1(sim); }
      if (id === 'part') sim.message(sim.get('part') === 'p1' ? 'Part 1: press Add the urea and swirl.' : 'Part 2: add water a little at a time until only a few tiny crystals are left.');
    },
    step: function (sim, dt) {
      var st = sim.state, p = st.p1, q = st.p2;
      if (p.run) { var t0 = p.t; p.t += dt * 3;
        p.T = p.Ti + p.dT * (1 - Math.exp(-p.t / 5)) * Math.exp(-p.t / 1500);
        if (shown(p.T) < p.Tmin) p.Tmin = shown(p.T);
        if (Math.floor(p.t) !== Math.floor(t0)) sim.graph('T').add('T', Math.floor(p.t), shown(p.T));
        if (p.t >= 90) { p.run = false; p.done = true; sim.message('The lowest reading was ' + f1(p.Tmin) + ' °C. The solution is now slowly warming back toward room temperature.'); } }
      var c = p2calc(sim); q.diss += (c.target - q.diss) * Math.min(1, dt * 1.6); if (Math.abs(c.target - q.diss) < 0.002) q.diss = c.target;
    },
    update: function (sim) {
      var st = sim.state, p1 = sim.get('part') === 'p1', c = p2calc(sim);
      sim.showReadout('T', p1); sim.showReadout('Tmin', p1); sim.showReadout('mu2', !p1); sim.showReadout('V', !p1);
      sim.readout('T', shown(st.p1.T)); sim.readout('Tmin', st.p1.run || st.p1.done ? st.p1.Tmin : NaN); sim.readout('mu2', st.p2.mu); sim.readout('V', st.p2.w > 0 ? c.Vshown : NaN);
    },

    draw: function (sim, ctx) {
      var st = sim.state, p = st.p1, q = st.p2, part = sim.get('part'), show = sim.get('steps'), x = 345, y, i;
      function line(s, o) { y += (o && o.gap) || 23; D.text(ctx, s, x, y, { size: (o && o.size) || 13.5, bold: o && o.bold, color: (o && o.color) || '#16202b' }); }
      var grey = '#51606f';
      if (part === 'p1') {
        // foam cup
        var cx = 50, cw = 210, top = 190, bot = 450, lvl = bot - 40 - p.mw * 2.2;
        ctx.fillStyle = '#cfe6f5'; ctx.fillRect(cx + 8, lvl, cw - 16, bot - lvl - 8);
        ctx.lineJoin = 'round'; ctx.strokeStyle = '#e3e6ea'; ctx.lineWidth = 10; ctx.beginPath(); ctx.moveTo(cx, top); ctx.lineTo(cx + 4, bot); ctx.lineTo(cx + cw - 4, bot); ctx.lineTo(cx + cw, top); ctx.stroke();
        ctx.strokeStyle = '#7b8794'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(cx - 5, top); ctx.lineTo(cx - 1, bot + 5); ctx.lineTo(cx + cw + 1, bot + 5); ctx.lineTo(cx + cw + 5, top); ctx.stroke();
        D.text(ctx, 'foam-cup calorimeter', cx + cw / 2, bot + 21, { size: 12, align: 'center', color: grey });
        // urea: boat before, dissolving specks after
        if (!p.run && !p.done) { ctx.fillStyle = '#fafafa'; ctx.strokeStyle = '#7b8794'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(cx + 20, 150); ctx.lineTo(cx + 36, 172); ctx.lineTo(cx + 104, 172); ctx.lineTo(cx + 120, 150); ctx.closePath(); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.moveTo(cx + 40, 168); ctx.quadraticCurveTo(cx + 70, 168 - 10 - p.mu * 5, cx + 100, 168); ctx.closePath(); ctx.fill(); ctx.stroke();
          D.text(ctx, f2(p.mu) + ' g urea' + (p.cold ? ' at 5 °C' : ''), cx + 70, 140, { size: 12.5, align: 'center' }); }
        else { var left = Math.exp(-p.t / 6), rnd = SimKit.rng(7); ctx.fillStyle = '#ffffff'; ctx.strokeStyle = '#9aa5b1'; ctx.lineWidth = 0.8;
          for (i = 0; i < Math.round(40 * left); i++) { var gx = cx + 20 + rnd() * (cw - 40), gy = bot - 14 - rnd() * 14; ctx.fillRect(gx, gy, 4, 4); ctx.strokeRect(gx, gy, 4, 4); } }
        // digital thermometer
        var tx = cx + 165; ctx.strokeStyle = '#51606f'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(tx, 96); ctx.lineTo(tx, bot - 40); ctx.stroke();
        ctx.fillStyle = '#16202b'; D.roundRect(ctx, tx - 48, 50, 96, 46, 6); ctx.fill(); D.text(ctx, f1(shown(p.T)) + ' °C', tx, 81, { size: 20, bold: true, align: 'center', color: '#9be7a0' });
        D.text(ctx, 'Balance:', cx - 30, 40, { size: 12.5, bold: true }); D.text(ctx, 'cup ' + f2(p.cup) + ' g', cx - 30, 58, { size: 12.5 }); D.text(ctx, 'cup + water', cx - 30, 76, { size: 12.5 }); D.text(ctx, f2(p.cup + p.mw) + ' g', cx - 30, 94, { size: 12.5 });
        if ((p.run || p.done) && p.t > 4) D.text(ctx, 'heat flows from the water into the dissolving urea', cx + cw / 2 + 10, 493, { size: 12.5, bold: true, align: 'center', color: C.blue });
        // analysis
        D.text(ctx, show ? 'Part 1 worked steps' : 'Part 1: your job', x, 34, { size: 16, bold: true }); y = 42;
        if (!show) {
          line('1. Mass of water = (cup + water) − cup.'); line('2. Record the start temperature, add the urea, and record'); line('    the lowest temperature reached.', { gap: 18 });
          line('3. ΔT = lowest − start.'); line('4. q(solution) = m c ΔT, with c = 4.18 J/(g·°C)'); line('    and m = mass of water + mass of urea.', { gap: 18 });
          line('5. q(dissolving) = −q(solution).'); line('6. Moles of urea = mass ÷ 60.06 g/mol.'); line('7. ΔH = q(dissolving) ÷ moles, in kJ/mol.');
          line('The sign of ΔH tells you endothermic or exothermic.', { gap: 34, size: 12.5, color: grey }); return;
        }
        if (!p.done) { line('Add the urea and wait for the temperature to stop falling.', { color: grey }); line('The steps will appear here with your numbers.', { color: grey }); return; }
        var dT = p.Tmin - p.Ti, qs = p.msol * CP * dT, dH = -qs / 1000 / p.n;
        line('mass of water = ' + f2(p.cup + p.mw) + ' − ' + f2(p.cup) + ' = ' + f2(p.mw) + ' g');
        line('ΔT = ' + f1(p.Tmin) + ' − ' + f1(p.Ti) + ' = −' + f1(-dT) + ' °C');
        line('m = ' + f2(p.mw) + ' g + ' + f2(p.mu) + ' g = ' + f2(p.msol) + ' g');
        line('q(solution) = (' + f2(p.msol) + ' g)(4.18 J/g·°C)(−' + f1(-dT) + ' °C)'); line('q(solution) = −' + sg(-qs, 3) + ' J', { bold: true, color: C.blue });
        line('q(dissolving) = +' + sg(-qs, 3) + ' J', { bold: true, color: C.red, gap: 32 });
        line('moles = ' + f2(p.mu) + ' g ÷ 60.06 g/mol = ' + sg(p.n, 3) + ' mol');
        line('ΔH = +' + sg(-qs / 1000, 3) + ' kJ ÷ ' + sg(p.n, 3) + ' mol');
        line('ΔH = +' + sg(dH, 3) + ' kJ/mol   (endothermic)', { bold: true, color: C.red });
        line('Reference value: +' + DH + ' kJ/mol.', { size: 12.5, color: grey, gap: 30 });
        if (p.cold) { line('The cold urea also took heat just to warm up, so ΔT is', { size: 12.5, color: grey, gap: 20 }); line('larger and the calculated ΔH comes out too high.', { size: 12.5, color: grey, gap: 17 }); }
        else line('With a 0.1 °C thermometer, expect to be within about 5%.', { size: 12.5, color: grey, gap: 18 });
        return;
      }
      // ---- Part 2: graduated cylinder ----
      var c = p2calc(sim), gx0 = 120, gw = 74, y0 = 440, px = 36, liqTop = y0 - c.V * px;
      if (q.w > 0) { ctx.fillStyle = '#d7ecf7'; ctx.fillRect(gx0, liqTop, gw, y0 - liqTop); }
      // crystals
      var rn = SimKit.rng(11), nC = q.w === 0 ? 140 : Math.min(140, Math.ceil(c.left * 110)); ctx.fillStyle = '#ffffff'; ctx.strokeStyle = '#8894a1'; ctx.lineWidth = 0.8;
      for (i = 0; i < nC; i++) { var row = Math.floor(i / 12), kx = gx0 + 4 + (i % 12) * 5.6 + rn() * 2, ky = y0 - 6 - row * 5.5 - rn() * 2; ctx.fillRect(kx, ky, 4.5, 4.5); ctx.strokeRect(kx, ky, 4.5, 4.5); }
      // glass and marks
      ctx.strokeStyle = '#51606f'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(gx0, 60); ctx.lineTo(gx0, y0); ctx.lineTo(gx0 + gw, y0); ctx.lineTo(gx0 + gw, 60); ctx.stroke();
      ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(gx0 - 26, y0 + 3); ctx.lineTo(gx0 + gw + 26, y0 + 3); ctx.stroke();
      ctx.lineWidth = 1; for (i = 1; i <= 50; i++) { var yy = y0 - i * 0.2 * px, len = i % 5 === 0 ? 22 : 11; ctx.beginPath(); ctx.moveTo(gx0 + gw, yy); ctx.lineTo(gx0 + gw - len, yy); ctx.stroke(); if (i % 5 === 0) D.text(ctx, String(i / 5), gx0 + gw + 8, yy + 4, { size: 12 }); }
      D.text(ctx, 'mL', gx0 + gw + 8, 52, { size: 12, color: grey });
      if (q.w > 0) { ctx.strokeStyle = C.blue; ctx.setLineDash([4, 3]); ctx.beginPath(); ctx.moveTo(gx0 - 42, liqTop); ctx.lineTo(gx0, liqTop); ctx.stroke(); ctx.setLineDash([]); D.text(ctx, f1(c.Vshown) + ' mL', gx0 - 44, liqTop + 4, { size: 13, bold: true, align: 'right', color: C.blue }); }
      D.text(ctx, '10 mL graduated cylinder', gx0 + gw / 2, y0 + 24, { size: 12, align: 'center', color: grey });
      D.text(ctx, crystalWord(c.left, q.w), gx0 + gw / 2, y0 + 44, { size: 13, bold: true, align: 'center', color: c.left > 0.004 && c.left <= 0.06 && q.w > 0 ? C.green : '#16202b' });
      D.text(ctx, 'Balance: ' + f2(q.mu) + ' g urea', 30, 34, { size: 12.5, bold: true }); if (q.added > 0) D.text(ctx, '(includes ' + f2(q.added) + ' g added later)', 30, 52, { size: 12, color: grey });
      // analysis
      D.text(ctx, show ? 'Part 2 worked steps' : 'Part 2: your job', x, 34, { size: 16, bold: true }); y = 42;
      if (!show) {
        line('1. Add water a little at a time. Stop when only a few'); line('    tiny crystals are left. The solution is then saturated.', { gap: 18 });
        line('2. Record the total mass of urea and the solution volume.');
        line('3. [urea] = moles of urea ÷ liters of solution.'); line('4. K = [urea]. The solid is left out of K.');
        line('5. ΔG° = −RT ln K   (R = 8.314 J/mol·K, T in kelvin).');
        line('6. ΔS° = (ΔH° − ΔG°) ÷ T, using your ΔH from Part 1.'); line('7. Percent error against 69.5 J/(mol·K).');
        line('If every crystal dissolves, you cannot know the solution', { gap: 34, size: 12.5, color: grey }); line('is saturated. Add a little more urea and keep going.', { gap: 17, size: 12.5, color: grey }); return;
      }
      if (q.w === 0) { line('Add water until only a few tiny crystals are left.', { color: grey }); line('The steps will appear here with your numbers.', { color: grey }); return; }
      var n2 = q.mu / M, conc = n2 / (c.Vshown / 1000), T = sim.get('Ti') + 273.15, dG = -R * T * Math.log(conc) / 1000;
      line('moles = ' + f2(q.mu) + ' g ÷ 60.06 g/mol = ' + sg(n2, 3) + ' mol');
      line('[urea] = ' + sg(n2, 3) + ' mol ÷ ' + (c.Vshown / 1000).toFixed(4) + ' L = ' + sg(conc, 3) + ' M');
      line('K = [urea] = ' + sg(conc, 3), { bold: true, color: C.blue });
      line('ΔG° = −(8.314 J/mol·K)(' + T.toFixed(1) + ' K) ln(' + sg(conc, 3) + ')', { gap: 30 });
      line('ΔG° = ' + (dG < 0 ? '−' : '+') + sg(Math.abs(dG), 3) + ' kJ/mol   (' + (dG < 0 ? 'K > 1, product-favored' : 'K < 1, reactant-favored') + ')', { bold: true, color: C.blue });
      if (!p.done) { line('Finish Part 1 to get ΔH, then come back for ΔS.', { color: grey, gap: 30 }); }
      else { var dH1 = -(p.msol * CP * (p.Tmin - p.Ti)) / 1000 / p.n, dS = (dH1 - dG) / T * 1000, err = (dS - DS_REF) / DS_REF * 100;
        line('ΔS° = (ΔH° − ΔG°) ÷ T', { gap: 30 });
        line('     = (' + sg(dH1, 3) + ' − (' + (dG < 0 ? '−' : '') + sg(Math.abs(dG), 3) + ')) kJ/mol ÷ ' + T.toFixed(1) + ' K', { gap: 20 });
        line('ΔS° = ' + (dS < 0 ? '−' : '+') + sg(Math.abs(dS), 3) + ' J/(mol·K)', { bold: true, color: C.red });
        line('Percent error vs 69.5 J/(mol·K): ' + Math.abs(err).toFixed(1) + '%', { gap: 22 });
        line('ΔH is positive, so it works against dissolving. The large', { size: 12.5, color: grey, gap: 30 }); line('positive ΔS makes ΔG negative: entropy drives this process.', { size: 12.5, color: grey, gap: 17 }); }
      if (c.left > 0.06) { line('Many crystals are still undissolved, so the urea counted', { size: 12.5, color: C.red, gap: 26 }); line('is more than is in solution: K comes out too high.', { size: 12.5, color: C.red, gap: 17 }); }
      else if (c.left <= 0.004 && q.diss >= q.mu - 0.004 && gPerG(sim.get('Ti')) * q.w * 0.997 > q.mu * 1.04) { line('All the urea dissolved with water to spare, so this is', { size: 12.5, color: C.red, gap: 26 }); line('not saturated: K comes out too low.', { size: 12.5, color: C.red, gap: 17 }); }
    }
  });
})();
