// TITLE: Lab: Molar Mass of the Gas in a Lighter
// Release gas from a lighter under water, collect it in an upside-down cylinder, and use mass, volume, temperature and pressure to find its molar mass.
(function () {
  'use strict';
  var C = SimKit.colors, D = SimKit.draw, grey = '#51606f', R = 0.08206;
  var VP = { 17: 14.5, 18: 15.5, 19: 16.5, 20: 17.5, 21: 18.7, 22: 19.8, 23: 21.1, 24: 22.4, 25: 23.8, 26: 25.2, 27: 26.7, 28: 28.4, 29: 30.0, 30: 31.8 };   // torr, measured
  var M_BUT = 58.12, M_PRO = 44.10, SURF = 250, PX_ML = 2.3, PX_CM = 2.3 * 100 / 18, TORR_PER_CM = 0.7356, SOLUBLE = 0.015;
  function f1(x) { return SimKit.fixed(x, 1); } function f3(x) { return SimKit.fixed(x, 3); } function sg(x, n) { return SimKit.fmt(x, n); }
  function r3(x) { return Math.round(x * 1000) / 1000; }
  function topY(sim) { return SURF - sim.get('h') * PX_CM; }
  // Gas volume in mL for the moles caught, at the pressure set by the water levels.
  function volume(sim) {
    var st = sim.state, n = st.tr.n, T = sim.get('Tw') + 273.15, V = 0, hcm = 0, i; if (n <= 0) return { V: 0, hcm: sim.get('h') };
    for (i = 0; i < 8; i++) { hcm = (SURF - (topY(sim) + V * PX_ML)) / PX_CM; V = n * R * T / ((sim.get('Pb') - TORR_PER_CM * hcm - VP[sim.get('Tw')]) / 760) * 1000; }
    return { V: V, hcm: (SURF - (topY(sim) + V * PX_ML)) / PX_CM };
  }
  function readV(V) { return Math.round(V * 2) / 2; }
  function newTrial(sim) { sim.state.tr = { before: null, after: null, n: 0, released: 0, bubbles: 0 }; }
  function weigh(sim) {
    var st = sim.state, tr = st.tr;
    if (tr.before === null) { tr.before = r3(st.mass + 0.004 + (Math.random() - 0.5) * 0.002); sim.message('Dried the same way as always, waited 2 minutes: ' + f3(tr.before) + ' g. Now release gas under the cylinder.'); return; }
    if (tr.released === 0) { sim.message('Release some gas before the second weighing.'); return; }
    if (tr.after !== null) { sim.message('This trial already has both masses. Record it, then start a new trial.'); return; }
    st.mass -= tr.released; tr.after = r3(st.mass + 0.004 + (Math.random() - 0.5) * 0.002 + (sim.get('damp') ? 0.035 + Math.random() * 0.03 : 0));
    sim.message((sim.get('damp') ? 'Weighed while still damp: ' : 'Dried, waited 2 minutes: ') + f3(tr.after) + ' g. Match the water levels, read the volume, then record the trial.');
  }
  function squeeze(sim) {
    var st = sim.state, tr = st.tr; if (tr.before === null) { sim.message('Weigh the lighter first. The mass before is half your answer.'); return; } if (tr.after !== null) { sim.message('You already weighed the lighter for this trial.'); return; }
    if (volume(sim).V > 88) { sim.message('Stop: the water level is near the end of the graduations.'); return; }
    var n = 0.00036 + Math.random() * 0.00014; tr.released += n * st.M; tr.n += n * (1 - SOLUBLE) * (sim.get('escape') ? 0.86 : 1); tr.bubbles = 0.7;
    sim.message(sim.get('escape') ? 'Some bubbles slipped past the mouth of the cylinder.' : 'Gas collected. Aim for 70 to 90 mL.');
  }

  SimKit.create({
    title: 'Lab: Molar Mass of the Gas in a Lighter',
    tagline: 'Simulation only: the gas is flammable, so never try this outside a supervised lab. You cannot weigh a gas directly. Weigh the lighter before and after, trap the gas over water, and let PV = nRT count the moles.',
    dt: 1 / 60, clock: false, transport: false, resetKeepsControls: true,
    controls: [
      { id: 'Tw', type: 'slider', label: 'Water temperature', min: 17, max: 30, step: 1, value: 21, unit: '°C' },
      { id: 'Pb', type: 'slider', label: 'Barometric pressure posted', min: 745, max: 770, step: 1, value: 758, unit: 'torr' },
      { type: 'button', label: 'Dry and weigh the lighter', onClick: weigh },
      { type: 'button', label: 'Release gas (one squeeze)', primary: true, onClick: squeeze },
      { id: 'h', type: 'slider', label: 'Raise or lower the cylinder', min: 5, max: 18, step: 0.1, value: 15, format: function (v) { return 'top is ' + Number(v).toFixed(1) + ' cm above the sink water'; }, hint: 'Move it until the water level inside matches the level outside.' },
      { type: 'button', label: 'New trial (refill the cylinder)', onClick: function (sim) { newTrial(sim); sim.set('h', 15); sim.message('Cylinder refilled with water, no air bubble. Weigh the lighter.'); } },
      { type: 'heading', label: 'Mistakes to try' },
      { id: 'damp', type: 'toggle', label: 'Leave the lighter damp for the second weighing', value: false },
      { id: 'escape', type: 'toggle', label: 'Let some bubbles miss the cylinder', value: false },
      { type: 'heading', label: 'Help' },
      { id: 'steps', type: 'toggle', label: 'Show the worked analysis', value: false, hint: 'Leave off to do the calculations yourself first.' },
      { id: 'reveal', type: 'toggle', label: 'Reveal what is in this lighter', value: false }
    ],
    readouts: [
      { id: 'mb', label: 'Lighter before', unit: 'g', fixed: 3 },
      { id: 'ma', label: 'Lighter after', unit: 'g', fixed: 3 },
      { id: 'V', label: 'Gas volume read', unit: 'mL', fixed: 1 },
      { id: 'dh', label: 'Inside level above outside level', unit: 'cm', fixed: 1 }
    ],
    table: {
      title: 'Data table',
      columns: [{ id: 'mb', label: 'Before', unit: 'g', fixed: 3 }, { id: 'ma', label: 'After', unit: 'g', fixed: 3 }, { id: 'V', label: 'Gas volume', unit: 'mL', fixed: 1 }, { id: 'T', label: 'Water', unit: '°C', fixed: 0 }, { id: 'P', label: 'Barometer', unit: 'torr', fixed: 0 }, { id: 'note', label: 'Notes' }],
      emptyText: 'Finish a trial (both masses and a volume), then press Record data point.',
      record: function (sim) { var tr = sim.state.tr, v = volume(sim); if (tr.after === null) { sim.message('Weigh the lighter again after collecting the gas.'); return null; }
        return { mb: tr.before, ma: tr.after, V: readV(v.V), T: sim.get('Tw'), P: sim.get('Pb'), note: (Math.abs(v.hcm) > 0.3 ? 'levels not matched' : 'levels matched') + (sim.get('damp') ? ', damp' : '') + (sim.get('escape') ? ', bubbles lost' : '') }; }
    },
    about: {
      model: [
        'Mass of gas = mass of the lighter before − mass after. Moles of gas come from n = PV/RT. Molar mass = mass ÷ moles.',
        'Gas collected over water is mixed with water vapor. By Dalton’s law, P(gas) = P(barometer) − P(water vapor) at the water temperature. The vapor pressures are measured values.',
        'The gas is at barometric pressure only when the water level inside the cylinder matches the level outside. Each centimeter of extra water height inside lowers the gas pressure by 0.74 torr, so the gas expands and the volume reads too large.',
        'Each time the page is reset the lighter holds either pure butane (58.12 g/mol) or butane blended with 10 to 30 mole percent propane (44.10 g/mol). The blend has a molar mass between the two.',
        'The balance reads to 0.001 g and the cylinder to 0.5 mL. The same thin film of water is on the lighter at every careful weighing, so it cancels.',
        'About 1.5% of the gas dissolves in the water on the way up, as a small real loss.'
      ],
      limits: [
        'This is a simulation. Lighter gas is flammable. The real lab is done only in a school lab with a teacher, goggles, good ventilation and no flames or sparks nearby. Do not try it at home.',
        'The gas is treated as ideal. Real butane near room temperature deviates by about 3%, which makes a real result come out slightly high.',
        'n-Butane and isobutane have the same molar mass, so this experiment cannot tell them apart.',
        'Each squeeze releases a random amount, roughly 9 to 13 mL.',
        'Temperature of the gas is taken as the water temperature.'
      ],
      tryThis: [
        'Run a careful trial: weigh, collect 70 to 90 mL, match the levels, weigh again. Calculate the molar mass. Which hydrocarbon is it closest to?',
        'Run three trials on the same lighter. How well do they agree? Is a result below 58.12 better explained by error or by a blend?',
        'Skip the water vapor correction in your calculation. Does the molar mass come out too high or too low? Why?',
        'Leave the cylinder high so the inside level is well above the outside level. What happens to the volume reading and to the molar mass?',
        'Leave the lighter damp for the second weighing. Which measured value is wrong, and which way does the molar mass move?',
        'Let bubbles escape. The mass was lost but the volume was not collected. Too high or too low?',
        'The balance is ±0.001 g on about 0.2 g. The cylinder is ±0.5 mL on about 80 mL. Which limits your precision?'
      ]
    },

    init: function (sim) { var st = sim.state; st.mass = 15.8 + Math.random() * 1.2; st.x = Math.random() < 0.5 ? 0 : 0.1 + Math.round(Math.random() * 20) / 100; st.M = st.x * M_PRO + (1 - st.x) * M_BUT; newTrial(sim); sim.set('h', 15); sim.message('Start by drying and weighing the lighter.'); },
    update: function (sim) {
      var tr = sim.state.tr, v = volume(sim); if (tr.bubbles > 0) { tr.bubbles -= 1 / 60; sim._redraw = true; }
      sim.readout('mb', tr.before === null ? NaN : tr.before); sim.readout('ma', tr.after === null ? NaN : tr.after); sim.readout('V', tr.n > 0 ? readV(v.V) : NaN); sim.readout('dh', tr.n > 0 ? v.hcm : NaN);
    },

    draw: function (sim, ctx) {
      var st = sim.state, tr = st.tr, v = volume(sim), ty = topY(sim), cx0 = 120, cw = 70, len = 100 * PX_ML + 26, yin = ty + v.V * PX_ML, i, x = 345, y;
      function line(s, o) { y += (o && o.gap) || 21; D.text(ctx, s, x, y, { size: (o && o.size) || 13, bold: o && o.bold, color: (o && o.color) || '#16202b' }); }
      // sink water
      ctx.fillStyle = '#d7ecf7'; ctx.fillRect(30, SURF, 280, 470 - SURF);
      // cylinder contents: water column inside (above the sink level it is held up by air pressure)
      ctx.fillStyle = '#f3f7fa'; ctx.fillRect(cx0, ty, cw, Math.max(0, yin - ty)); ctx.fillStyle = '#d7ecf7'; ctx.fillRect(cx0, yin, cw, ty + len - yin);
      // sink walls
      ctx.strokeStyle = '#7b8794'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(30, SURF - 24); ctx.lineTo(30, 470); ctx.lineTo(310, 470); ctx.lineTo(310, SURF - 24); ctx.stroke();
      ctx.strokeStyle = C.blue; ctx.lineWidth = 1; ctx.setLineDash([5, 4]); ctx.beginPath(); ctx.moveTo(30, SURF); ctx.lineTo(310, SURF); ctx.stroke(); ctx.setLineDash([]); D.text(ctx, 'sink level', 248, SURF - 5, { size: 11, color: C.blue });
      // cylinder glass and marks (closed end at the top)
      ctx.strokeStyle = '#51606f'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(cx0, ty + len); ctx.lineTo(cx0, ty); ctx.lineTo(cx0 + cw, ty); ctx.lineTo(cx0 + cw, ty + len); ctx.stroke();
      ctx.lineWidth = 1; for (i = 2; i <= 100; i += 2) { var yy = ty + i * PX_ML, ln = i % 10 === 0 ? 20 : 9; ctx.beginPath(); ctx.moveTo(cx0 + cw, yy); ctx.lineTo(cx0 + cw - ln, yy); ctx.stroke(); if (i % 10 === 0) D.text(ctx, String(i), cx0 + cw + 6, yy + 4, { size: 11 }); }
      if (tr.n > 0) { ctx.strokeStyle = C.red; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(cx0 - 34, yin); ctx.lineTo(cx0 + cw, yin); ctx.stroke(); D.text(ctx, f1(readV(v.V)) + ' mL', cx0 - 8, yin - 6, { size: 13, bold: true, align: 'right', color: C.red }); D.text(ctx, 'gas', cx0 + cw / 2 - 8, ty + Math.min(v.V * PX_ML / 2 + 5, 40), { size: 12, align: 'center', color: grey }); }
      // lighter and bubbles
      var lx = cx0 + 22, ly = ty + len + 16; if (ly > 440) ly = 440; ctx.fillStyle = '#E4572E'; D.roundRect(ctx, lx, ly, 18, 32, 4); ctx.fill(); ctx.fillStyle = '#9aa5b1'; ctx.fillRect(lx + 2, ly - 7, 14, 8);
      if (tr.bubbles > 0) { ctx.strokeStyle = '#6b7b8c'; ctx.fillStyle = '#ffffff'; for (i = 0; i < 6; i++) { var by = ly - 10 - ((0.7 - tr.bubbles) * 300 + i * 22) % Math.max(20, ly - yin - 10), bxx = lx + 9 + Math.sin(i * 2.1) * 10 + (sim.get('escape') && i % 3 === 0 ? 70 : 0); ctx.beginPath(); ctx.arc(bxx, by, 3.5, 0, 6.3); ctx.fill(); ctx.stroke(); } }
      // thermometer and barometer notes
      D.text(ctx, 'Water: ' + sim.get('Tw') + ' °C', 34, 34, { size: 13, bold: true }); D.text(ctx, 'Barometer: ' + sim.get('Pb') + ' torr', 34, 52, { size: 13, bold: true });
      if (tr.n > 0) D.text(ctx, Math.abs(v.hcm) <= 0.3 ? 'Levels match: gas is at barometric pressure.' : (v.hcm > 0 ? 'Inside level is higher: gas pressure is below barometric.' : 'Inside level is lower: gas pressure is above barometric.'), 34, 490, { size: 12.5, bold: true, color: Math.abs(v.hcm) <= 0.3 ? C.green : C.orange });
      if (sim.get('reveal')) { D.text(ctx, st.x === 0 ? 'This lighter: butane,' : 'This lighter: butane with ' + Math.round(st.x * 100) + ' mol% propane,', 34, 72, { size: 12.5, color: C.blue }); D.text(ctx, st.M.toFixed(2) + ' g/mol', 34, 88, { size: 12.5, color: C.blue }); }
      // right panel
      var show = sim.get('steps'); D.text(ctx, show ? 'Worked steps for this trial' : 'Your job', x, 34, { size: 16, bold: true }); y = 42;
      if (!show) {
        line('1. Mass of gas = mass before − mass after.'); line('2. P(gas) = P(barometer) − P(water vapor). Convert to atm.'); line('3. Volume in liters, temperature in kelvin.');
        line('4. n = PV ÷ RT     (R = 0.08206 L·atm/mol·K)'); line('5. Molar mass = mass ÷ n.');
        line('Vapor pressure of water (torr)', { bold: true, gap: 32 });
        var keys = Object.keys(VP), row = ''; for (i = 0; i < keys.length; i++) { row += keys[i] + ' °C: ' + VP[keys[i]].toFixed(1) + '     '; if (i % 4 === 3 || i === keys.length - 1) { line(row, { size: 12, gap: 18 }); row = ''; } }
        line('Candidates (g/mol)', { bold: true, gap: 30 }); line('propane C₃H₈ 44.10     butane C₄H₁₀ 58.12', { size: 12.5, gap: 18 }); line('isobutane C₄H₁₀ 58.12     pentane C₅H₁₂ 72.15', { size: 12.5, gap: 18 });
        line('Blend: M = X(propane) × 44.10 + (1 − X) × 58.12', { size: 12.5, gap: 26, color: grey }); return;
      }
      if (tr.after === null) { line('Finish the trial: weigh, collect, match levels, weigh again.', { color: grey }); line('The steps will appear here with your numbers.', { color: grey }); return; }
      var mg = tr.before - tr.after, pw = VP[sim.get('Tw')], pg = sim.get('Pb') - pw, V = readV(v.V), T = sim.get('Tw') + 273.15, n = (pg / 760) * (V / 1000) / (R * T), Mexp = mg / n;
      line('mass of gas = ' + f3(tr.before) + ' − ' + f3(tr.after) + ' = ' + f3(mg) + ' g');
      line('P(gas) = ' + sim.get('Pb') + ' − ' + pw.toFixed(1) + ' = ' + pg.toFixed(1) + ' torr = ' + (pg / 760).toFixed(4) + ' atm');
      line('V = ' + (V / 1000).toFixed(4) + ' L          T = ' + T.toFixed(1) + ' K');
      line('n = (' + (pg / 760).toFixed(4) + ')(' + (V / 1000).toFixed(4) + ') ÷ (0.08206 × ' + T.toFixed(1) + ') = ' + sg(n, 3) + ' mol');
      line('M = ' + f3(mg) + ' g ÷ ' + sg(n, 3) + ' mol = ' + Mexp.toFixed(1) + ' g/mol', { bold: true, color: C.red });
      var err = (Mexp - M_BUT) / M_BUT * 100; line('Against butane, 58.12 g/mol: ' + Math.abs(err).toFixed(1) + '% ' + (err < 0 ? 'low' : 'high'), { gap: 26 });
      if (Mexp < M_BUT && Mexp > M_PRO) line('If it is a blend: X(propane) = (58.12 − ' + Mexp.toFixed(1) + ') ÷ 14.02 = ' + ((M_BUT - Mexp) / 14.02).toFixed(2));
      line('One trial cannot separate a blend from error. Compare three.', { size: 12.5, color: grey, gap: 24 });
      if (Math.abs(v.hcm) > 0.3) { line('Levels not matched: the gas is not at barometric pressure,', { size: 12.5, color: C.red, gap: 24 }); line('so the volume is ' + (v.hcm > 0 ? 'too large and M comes out too low.' : 'too small and M comes out too high.'), { size: 12.5, color: C.red, gap: 17 }); }
      if (sim.get('damp')) { line('Damp lighter: the second mass is too high, the mass of gas', { size: 12.5, color: C.red, gap: 24 }); line('is too small, and M comes out too low.', { size: 12.5, color: C.red, gap: 17 }); }
      if (sim.get('escape')) { line('Lost bubbles: mass counted, volume not. Moles are too few,', { size: 12.5, color: C.red, gap: 24 }); line('so M comes out too high.', { size: 12.5, color: C.red, gap: 17 }); }
    }
  });
})();
