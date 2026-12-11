// TITLE: Lab: Iron in a Tablet by Permanganate Titration
// Titrate small measured portions of a dissolved iron tablet with potassium permanganate and work back to the milligrams of iron in the whole tablet.
(function () {
  'use strict';
  var C = SimKit.colors, D = SimKit.draw, grey = '#51606f', FE = 55.845, LABEL_MG = 65;
  function f2(x) { return SimKit.fixed(x, 2); } function sg(x, n) { return SimKit.fmt(x, n); }
  function r2(x) { return Math.round(x * 100) / 100; }
  function veq(sim) { var st = sim.state; return (st.mgFe / 1000 / FE) * (st.tr.aliq / 100) / 5 / st.M * 1000; }   // mL of KMnO4 to the endpoint
  function reading(sim) { var t = sim.state.tr; return r2(t.v0 + t.added - (t.fillStart || 0)); }   // t.added is the total for the trial; fillStart is the total when the buret was last refilled
  function newAliquot(sim, first) {
    var st = sim.state, v0 = first ? r2(0.3 + Math.random() * 1.8) : reading(sim);
    st.tr = { aliq: r2(4.92 + Math.random() * 0.16), v0: v0, v00: v0, added: 0, fillStart: 0, refills: [], flash: 0, tau: 0.4 }; st.trial = (st.trial || 0) + 1;
  }
  function add(sim, v) {
    var st = sim.state, t = st.tr, room = 50.6 - reading(sim);    // a 50 mL buret holds about half a mL below the last mark
    if (room <= 0.001) { sim.message('The buret is empty. Refill it and read the new starting volume.'); if (!t.dry) { t.dry = true; sim.log('The buret ran dry in trial ' + st.trial + ' (past the 50 mL mark, so that reading cannot be trusted).'); } return; }
    v = v < 0.08 ? 0.045 + Math.random() * 0.012 : v + (Math.random() - 0.5) * 0.02;
    if (v > room) { v = room; if (!t.dry) { t.dry = true; sim.log('The buret ran dry partway through an addition in trial ' + st.trial + '.'); } }
    if (reading(sim) + v > 50 && !t.past) { t.past = true; sim.log('The level went below the 50.00 mL mark in trial ' + st.trial + ': there is no scale there to read.'); }
    var before = t.added; t.added += v;
    var e = veq(sim), frac = Math.min(1, t.added / e); t.flash = 1; t.tau = 0.35 + 3.2 * Math.pow(frac, 8);
    if (t.added >= e && before < e) sim.message(t.added - e < 0.07 ? 'A faint pink that stays. That is the endpoint. Read the buret and record the trial.' : 'The pink stays, and it is darker than faint: you went past the endpoint. Record it anyway and be more careful on the next trial.');
    else if (t.added < e) sim.message(frac > 0.9 ? 'The pink takes longer to fade now. Go one drop at a time.' : 'Pink where the drop lands, then it fades as you swirl.');
  }

  SimKit.create({
    title: 'Lab: Iron in a Tablet by Permanganate Titration',
    tagline: 'Purple permanganate turns colorless as it reacts with iron(II). The first faint pink that lasts means all the iron in the flask has reacted.',
    dt: 1 / 60, clock: false, transport: false, resetKeepsControls: true,
    controls: [
      { type: 'heading', label: 'Buret' },
      { type: 'button', label: 'Add 1 mL', onClick: function (sim) { add(sim, 1); } },
      { type: 'button', label: 'Add 0.2 mL', onClick: function (sim) { add(sim, 0.2); } },
      { type: 'button', label: 'Add 1 drop', primary: true, onClick: function (sim) { add(sim, 0.05); } },
      { type: 'heading', label: 'Between trials' },
      { type: 'button', label: 'New aliquot (next trial)', onClick: function (sim) { newAliquot(sim, false); sim.message('Fresh aliquot measured: ' + f2(sim.state.tr.aliq) + ' mL of tablet solution, plus acid and water. Record the starting buret reading.'); } },
      { type: 'button', label: 'Refill the buret', onClick: function (sim) {
        var t = sim.state.tr, mid = t.added - (t.fillStart || 0) > 0 && !t.saved, rd = reading(sim);
        if (mid) t.refills.push({ from: t.v0, to: rd });
        t.fillStart = t.added; t.v0 = r2(0.3 + Math.random() * 1.5); t.dry = false; t.past = false; if (!mid) t.v00 = t.v0;
        sim.log(mid ? 'Buret refilled in the middle of trial ' + sim.state.trial + ': read ' + f2(rd) + ' mL before refilling, new starting reading ' + f2(t.v0) + ' mL. Add the two volumes.' : 'Buret refilled. New starting reading: ' + f2(t.v0) + ' mL.', 'info');
        sim.message('Buret refilled out of the clamp, below eye level. New starting reading: ' + f2(t.v0) + ' mL.' + (mid ? ' Add this run to the volume you already used.' : '')); } },
      { type: 'heading', label: 'Help' },
      { id: 'steps', type: 'toggle', label: 'Show the worked analysis', value: false, hint: 'Uses the trials in your data table. Leave off to calculate first.' },
      { id: 'reveal', type: 'toggle', label: 'Reveal the iron actually in this tablet', value: false }
    ],
    readouts: [
      { id: 'aliq', label: 'Aliquot in the flask', unit: 'mL', fixed: 2 },
      { id: 'v0', label: 'Buret before', unit: 'mL', fixed: 2 },
      { id: 'v', label: 'Buret now', unit: 'mL', fixed: 2 }
    ],
    table: {
      title: 'Data table',
      columns: [{ id: 'n', label: 'Trial' }, { id: 'aliq', label: 'Aliquot', unit: 'mL', fixed: 2 }, { id: 'v0', label: 'Buret before', unit: 'mL', fixed: 2 }, { id: 'v1', label: 'Buret after', unit: 'mL', fixed: 2 }, { id: 'note', label: 'Endpoint and log' }],
      emptyText: 'Reach a pink that lasts, then press Record data point.',
      record: function (sim) { var st = sim.state, t = st.tr, over = t.added - veq(sim); if (over < 0) { sim.message('No lasting pink yet. Keep adding permanganate.'); return null; } if (t.saved) { sim.message('This trial is already recorded. Start a new aliquot.'); return null; } t.saved = true;
        var refl = t.refills.map(function (q) { return f2(q.from) + ' → ' + f2(q.to); }).join(', ');
        return { n: String(st.trial), aliq: t.aliq, v0: t.v0, v1: reading(sim), vx: t.refills.reduce(function (s2, q) { return s2 + q.to - q.from; }, 0), note: (over < 0.07 ? 'faint pink' : over < 0.3 ? 'pink, slightly past' : 'dark, well past') + (refl ? '; refilled mid-trial, earlier run ' + refl + ' mL' : '') + (t.past ? '; read below the 50 mL mark' : '') }; }
    },
    about: {
      model: [
        'In acid, permanganate oxidizes iron(II): MnO₄⁻ + 5 Fe²⁺ + 8 H⁺ → Mn²⁺ + 5 Fe³⁺ + 4 H₂O. One mole of permanganate reacts with five moles of iron(II).',
        'Permanganate is its own indicator. It is deep purple, and the Mn²⁺ it turns into is nearly colorless. While iron(II) remains, each drop is used up and the pink fades. The first drop with nothing left to react with stays pink.',
        'The whole tablet is dissolved and made up to 100.0 mL. Each trial uses a measured aliquot of about 5 mL, so the buret volume describes the iron in that aliquot only. Scale up to 100.0 mL once, at the end.',
        'Moles MnO₄⁻ = molarity × liters used. Moles Fe²⁺ in the aliquot = 5 × moles MnO₄⁻. Moles Fe in the tablet = that × (100.0 mL ÷ aliquot volume). Mass = moles × 55.845 g/mol.',
        'Each time the page is reset, a new tablet is made: the label says 65 mg of iron, and the real content is within several percent of that, as with real tablets. The aliquot volume differs a little each trial and is shown to 0.01 mL.',
        'A drop is about 0.05 mL. The buret reading increases downward and is read to 0.01 mL at the top of the dark liquid.'
      ],
      limits: [
        'This is a simulation. Permanganate and acid are hazardous, and iron tablets are dangerous to small children. Do the real lab only in a school lab with a teacher and goggles.',
        'Other tablet ingredients are assumed not to react with permanganate. In a real tablet some binders and dyes react slightly, which makes a real result a little high.',
        'Adding permanganate too fast in the real lab can form brown MnO₂. That is not modeled.',
        'The fading time is only for show. The endpoint volume is exact for the iron present.',
        'Air slowly oxidizes iron(II) in a real solution left standing. Here the solution does not change with time.'
      ],
      tryThis: [
        'Do a first trial slowly to find roughly where the endpoint is. Then do two more, going quickly until 1 mL short and then drop by drop.',
        'Do your three volumes agree within 0.10 mL? They should differ a little, because the aliquots differ. How do you handle that in the calculation?',
        'Calculate the milligrams of iron in the tablet and the percent error against the label.',
        'Overshoot on purpose by a few drops. Is your calculated iron too high or too low?',
        'Why must the solution be acidic? Look at the balanced equation.',
        'Was manganese oxidized or reduced? How many electrons does each manganese gain or lose?',
        'Suppose you used 5 mL in the calculation instead of your measured aliquot volume. How large an error could that cause?'
      ]
    },

    init: function (sim) {
      // one tablet and one bottle of permanganate for the whole session (kept through Reset)
      var st = sim.state, U = SimKit.once('ironTablet', function () { return { mgFe: LABEL_MG * (0.94 + Math.random() * 0.1), tablet: Math.round((0.365 + Math.random() * 0.05) * 10000) / 10000, M: [0.00198, 0.00200, 0.00201, 0.00203][Math.floor(Math.random() * 4)] }; });
      st.mgFe = U.mgFe; st.tablet = U.tablet; st.M = U.M; st.trial = 0;
      newAliquot(sim, true); sim.message('Trial 1: you do not know where the endpoint is. Add permanganate in small portions.');
    },
    update: function (sim) { var t = sim.state.tr; if (t.flash > 0) { t.flash = Math.max(0, t.flash - (1 / 60) / t.tau); sim._redraw = true; } sim.readout('aliq', t.aliq); sim.readout('v0', t.v0); sim.readout('v', reading(sim)); },

    draw: function (sim, ctx) {
      var st = sim.state, t = st.tr, rd = t.v0 + t.added, i, x = 345, y, purple = '#6a1b7a';
      function line(s, o) { y += (o && o.gap) || 21; D.text(ctx, s, x, y, { size: (o && o.size) || 13, bold: o && o.bold, color: (o && o.color) || '#16202b' }); }
      // buret
      var bx = 66, by0 = 40, by1 = 320, lvl = by0 + rd / 50 * (by1 - by0);
      ctx.fillStyle = purple; ctx.fillRect(bx, lvl, 14, by1 - lvl + 14); ctx.strokeStyle = '#51606f'; ctx.lineWidth = 1.5; ctx.strokeRect(bx, by0 - 14, 14, by1 - by0 + 28);
      ctx.lineWidth = 1; for (i = 0; i <= 50; i += 5) { var yy = by0 + i / 50 * (by1 - by0); ctx.beginPath(); ctx.moveTo(bx - 6, yy); ctx.lineTo(bx, yy); ctx.stroke(); if (i % 10 === 0) D.text(ctx, String(i), bx - 10, yy + 4, { size: 11, align: 'right' }); }
      ctx.fillStyle = '#51606f'; ctx.fillRect(bx - 8, by1 + 16, 30, 6); ctx.fillRect(bx + 5, by1 + 22, 4, 18);
      // magnified reading window
      var wx = 120, wy = 50, ww = 96, wh = 200, lo = rd - 0.5;
      ctx.fillStyle = '#ffffff'; ctx.fillRect(wx, wy, ww, wh); ctx.save(); ctx.beginPath(); ctx.rect(wx, wy, ww, wh); ctx.clip();
      ctx.fillStyle = purple; ctx.fillRect(wx, wy + wh / 2, 40, wh / 2);
      ctx.strokeStyle = '#16202b'; ctx.lineWidth = 1; var first = Math.ceil(lo * 10 - 1e-9);
      for (i = first; i <= first + 11; i++) { var val = i / 10, ty = wy + (val - lo) * wh; if (val < 0) continue; ctx.beginPath(); ctx.moveTo(wx + 40, ty); ctx.lineTo(wx + (i % 10 === 0 ? 62 : 54), ty); ctx.stroke(); D.text(ctx, val.toFixed(1), wx + 66, ty + 4, { size: 11.5 }); }
      ctx.restore(); ctx.strokeStyle = '#51606f'; ctx.lineWidth = 1.5; ctx.strokeRect(wx, wy, ww, wh); ctx.strokeStyle = C.red; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(wx - 6, wy + wh / 2); ctx.lineTo(wx + 40, wy + wh / 2); ctx.stroke();
      ctx.strokeStyle = '#9aa5b1'; ctx.setLineDash([3, 3]); ctx.beginPath(); ctx.moveTo(bx + 14, lvl); ctx.lineTo(wx, wy + wh / 2); ctx.stroke(); ctx.setLineDash([]);
      D.text(ctx, 'close-up of the buret', wx + ww / 2, wy - 8, { size: 11.5, align: 'center', color: grey }); D.text(ctx, 'read the top of the liquid', wx + ww / 2, wy + wh + 16, { size: 11.5, align: 'center', color: grey });
      // flask
      var over = t.added - veq(sim), pink = over >= 0 ? Math.min(0.85, 0.10 + over * 0.9) : 0, fl = t.flash * (over >= 0 ? 0 : 0.5), fx = 73, fy = 372;
      ctx.beginPath(); ctx.moveTo(fx - 10, fy); ctx.lineTo(fx - 10, fy + 26); ctx.lineTo(fx - 52, fy + 100); ctx.lineTo(fx + 52, fy + 100); ctx.lineTo(fx + 10, fy + 26); ctx.lineTo(fx + 10, fy); ctx.strokeStyle = '#51606f'; ctx.lineWidth = 2; ctx.stroke();
      ctx.beginPath(); ctx.moveTo(fx - 31, fy + 62); ctx.lineTo(fx - 51, fy + 98); ctx.lineTo(fx + 51, fy + 98); ctx.lineTo(fx + 31, fy + 62); ctx.closePath(); ctx.fillStyle = '#fbf7e8'; ctx.fill();
      if (pink > 0) { ctx.fillStyle = 'rgba(214,51,132,' + pink.toFixed(3) + ')'; ctx.fill(); }
      if (fl > 0.01) { var g = ctx.createRadialGradient(fx, fy + 70, 2, fx, fy + 70, 30); g.addColorStop(0, 'rgba(214,51,132,' + fl.toFixed(3) + ')'); g.addColorStop(1, 'rgba(214,51,132,0)'); ctx.fillStyle = g; ctx.fill(); }
      D.text(ctx, over >= 0 ? (over < 0.07 ? 'faint pink that lasts' : 'pink, past the endpoint') : (t.flash > 0.02 ? 'pink, fading' : 'colorless'), fx + 62, fy + 84, { size: 12.5, bold: true, color: over >= 0 ? '#b0256b' : grey });
      D.text(ctx, 'Trial ' + st.trial + ': ' + f2(t.aliq) + ' mL aliquot + acid + water', fx + 62, fy + 102, { size: 12, color: grey });
      // labels on the bottles
      D.text(ctx, 'Tablet beaker label: ' + st.tablet.toFixed(4) + ' g', 118, 292, { size: 12.5, bold: true, align: 'left' }); D.text(ctx, 'made up to 100.0 mL', 118, 308, { size: 12, color: grey });
      D.text(ctx, 'KMnO₄ stock label: ' + st.M.toFixed(5) + ' M', 118, 328, { size: 12.5, bold: true }); D.text(ctx, 'Bottle claims ' + LABEL_MG + ' mg iron per tablet', 118, 348, { size: 12.5, bold: true });
      if (sim.get('reveal')) D.text(ctx, 'This tablet really holds ' + st.mgFe.toFixed(1) + ' mg of iron.', 135, 494, { size: 12.5, color: C.blue });
      // right panel
      var show = sim.get('steps'); D.text(ctx, show ? 'Worked analysis' : 'Your job', x, 34, { size: 16, bold: true }); y = 42;
      if (!show) {
        line('1. Titrate three aliquots to the first faint pink that lasts.'); line('2. V used = buret after − buret before, for each trial.');
        line('3. Average the volumes (and the aliquot volumes).'); line('4. mol MnO₄⁻ = M × L used.'); line('5. mol Fe²⁺ in the aliquot = 5 × mol MnO₄⁻.');
        line('6. Scale up once: × (100.0 mL ÷ aliquot volume).'); line('7. Mass of Fe = mol × 55.845 g/mol. Convert to mg.'); line('8. Percent error against the bottle. Percent Fe in the tablet.');
        line('MnO₄⁻ + 5 Fe²⁺ + 8 H⁺ → Mn²⁺ + 5 Fe³⁺ + 4 H₂O', { gap: 30, bold: true, size: 12.5 }); return;
      }
      var rows = sim.rows.filter(function (r) { return typeof r.v1 === 'number'; }); if (!rows.length) { line('Record at least one trial in the data table.', { color: grey }); return; }
      var sumV = 0, sumA = 0; rows.forEach(function (r) { sumV += r.v1 - r.v0 + (r.vx || 0); sumA += r.aliq; }); var V = sumV / rows.length, A = sumA / rows.length, nMn = st.M * V / 1000, nFe = 5 * nMn, scale = 100 / A, nTab = nFe * scale, mg = nTab * FE * 1000, err = (mg - LABEL_MG) / LABEL_MG * 100;
      line('V used: ' + rows.map(function (r) { return r.vx ? '(' + f2(r.vx) + ' + ' + f2(r.v1 - r.v0) + ')' : f2(r.v1 - r.v0); }).join(', ') + ' mL     average ' + f2(V) + ' mL');
      line('average aliquot: ' + f2(A) + ' mL');
      line('mol MnO₄⁻ = ' + st.M.toFixed(5) + ' M × ' + (V / 1000).toFixed(5) + ' L = ' + sg(nMn, 3) + ' mol', { gap: 28 });
      line('mol Fe²⁺ (aliquot) = 5 × ' + sg(nMn, 3) + ' = ' + sg(nFe, 3) + ' mol');
      line('scale factor = 100.0 mL ÷ ' + f2(A) + ' mL = ' + scale.toFixed(2));
      line('mol Fe (tablet) = ' + sg(nFe, 3) + ' × ' + scale.toFixed(2) + ' = ' + sg(nTab, 3) + ' mol');
      line('mass = ' + sg(nTab, 3) + ' mol × 55.845 g/mol = ' + sg(mg / 1000, 3) + ' g = ' + mg.toFixed(1) + ' mg Fe', { bold: true, color: C.red });
      line('percent error vs ' + LABEL_MG + ' mg: ' + Math.abs(err).toFixed(1) + '% ' + (err < 0 ? 'low' : 'high'), { gap: 28 });
      line('percent Fe in the tablet = ' + sg(mg / 1000, 3) + ' g ÷ ' + st.tablet.toFixed(4) + ' g × 100 = ' + (mg / 10 / st.tablet).toFixed(1) + '%');
      if (rows.some(function (r) { return r.note !== 'faint pink'; })) { line('At least one trial went past the endpoint, so its volume is', { size: 12.5, color: C.red, gap: 26 }); line('too large and the iron comes out too high.', { size: 12.5, color: C.red, gap: 17 }); }
      line('Each trial’s aliquot differs slightly. Averaging both is close;', { size: 12.5, color: grey, gap: 26 }); line('working each trial separately and averaging the results is exact.', { size: 12.5, color: grey, gap: 17 });
    }
  });
})();
