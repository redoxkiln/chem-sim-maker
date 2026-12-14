// TITLE: Molarity and Dilution
// Make a solution in a volumetric flask from a weighed solid, then dilute it. Particles in the picture show why moles stay the same while concentration falls.
(function () {
  'use strict';
  var C = SimKit.colors, D = SimKit.draw;
  var SOL = { cuso4: { f: 'CuSO₄·5H₂O', n: 'copper(II) sulfate pentahydrate', M: 249.68, rgb: [40, 110, 220] }, kmno4: { f: 'KMnO₄', n: 'potassium permanganate', M: 158.03, rgb: [150, 30, 150] }, nicl2: { f: 'NiCl₂·6H₂O', n: 'nickel(II) chloride hexahydrate', M: 237.69, rgb: [40, 160, 80] }, nacl: { f: 'NaCl', n: 'sodium chloride', M: 58.44, rgb: [150, 170, 190] }, k2cr2o7: { f: 'K₂Cr₂O₇', n: 'potassium dichromate', M: 294.18, rgb: [235, 130, 20] } };
  var FLASK = [100, 250, 500, 1000], FLASK2 = [50, 100, 250, 500, 1000], PIP = [1, 5, 10, 25, 50];
  function f(x, n) { return SimKit.fmt(x, n || 3); }
  function calc(sim) { var s = SOL[sim.get('sol')], m = sim.get('mass'), V1 = FLASK[+sim.get('v1')], n = m / s.M, M1 = n / (V1 / 1000), Vp = PIP[+sim.get('pip')], V2 = FLASK2[+sim.get('v2')], n2 = M1 * Vp / 1000, M2 = n2 / (V2 / 1000); return { s: s, m: m, V1: V1, n: n, M1: M1, Vp: Vp, V2: V2, n2: n2, M2: M2, bad: Vp > V2 }; }
  function flask(ctx, cx, top, sc, rgb, conc, label, vol, npart, seed) {
    var nw = 16 * sc, nh = 90 * sc, bw = 120 * sc, bh = 110 * sc, y0 = top + nh, a = SimKit.clamp(0.12 + 0.88 * Math.pow(Math.min(1, conc / 0.5), 0.5), 0, 1), k;
    ctx.beginPath(); ctx.moveTo(cx - nw / 2, top); ctx.lineTo(cx - nw / 2, y0); ctx.bezierCurveTo(cx - bw / 2, y0 + 10 * sc, cx - bw / 2, y0 + bh, cx - bw / 4, y0 + bh); ctx.lineTo(cx + bw / 4, y0 + bh); ctx.bezierCurveTo(cx + bw / 2, y0 + bh, cx + bw / 2, y0 + 10 * sc, cx + nw / 2, y0); ctx.lineTo(cx + nw / 2, top); ctx.closePath();
    ctx.save(); ctx.clip(); ctx.fillStyle = '#ffffff'; ctx.fillRect(cx - bw, top, 2 * bw, nh + bh + 4); ctx.fillStyle = 'rgba(' + rgb.join(',') + ',' + a.toFixed(3) + ')'; ctx.fillRect(cx - bw, top + nh * 0.45, 2 * bw, nh + bh);
    var r = SimKit.rng(seed); for (k = 0; k < npart; k++) { var px = cx + (r() - 0.5) * bw * 0.8, py = y0 + 14 * sc + r() * (bh - 22 * sc); ctx.beginPath(); ctx.arc(px, py, 3.2, 0, 6.3); ctx.fillStyle = 'rgba(20,30,50,0.75)'; ctx.fill(); } ctx.restore();
    ctx.strokeStyle = '#16202b'; ctx.lineWidth = 2; ctx.stroke(); ctx.strokeStyle = '#51606f'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(cx - nw / 2 - 4, top + nh * 0.45); ctx.lineTo(cx + nw / 2 + 4, top + nh * 0.45); ctx.stroke();
    D.text(ctx, vol + ' mL flask', cx, y0 + bh + 20, { size: 12.5, align: 'center', color: '#51606f' }); D.text(ctx, label, cx, y0 + bh + 40, { size: 15, bold: true, align: 'center' });
  }
  SimKit.create({
    title: 'Molarity and Dilution',
    tagline: 'Make a solution, then dilute it. Count the particles.',
    tryFirst: 'Weigh out the solute, then move some into a bigger flask.',
    transport: false, clock: false, autoplay: true,
    controls: [
      { type: 'heading', label: 'Step 1: make the stock solution' },
      { id: 'sol', type: 'select', label: 'Solute', value: 'cuso4', options: Object.keys(SOL).map(function (k) { return { value: k, label: SOL[k].f + '  ' + SOL[k].n }; }) },
      { id: 'mass', type: 'slider', label: 'Mass of solute weighed out', min: 0.5, max: 60, step: 0.5, value: 25, unit: 'g' },
      { id: 'v1', type: 'select', label: 'Volumetric flask for the stock', value: '1', options: FLASK.map(function (v, i) { return { value: String(i), label: v + ' mL' }; }) },
      { type: 'heading', label: 'Step 2: dilute it' },
      { id: 'pip', type: 'select', label: 'Pipet: volume of stock moved', value: '2', options: PIP.map(function (v, i) { return { value: String(i), label: v + ' mL' }; }) },
      { id: 'v2', type: 'select', label: 'Volumetric flask for the dilute solution', value: '1', options: FLASK2.map(function (v, i) { return { value: String(i), label: v + ' mL' }; }) },
      { id: 'show', type: 'toggle', label: 'Show the worked steps', value: false }
    ],
    table: { title: 'Solutions made', columns: [{ id: 's', label: 'Solute' }, { id: 'm', label: 'Mass', unit: 'g', fixed: 1 }, { id: 'v1', label: 'Stock volume', unit: 'mL', fixed: 0 }, { id: 'vp', label: 'Pipet', unit: 'mL', fixed: 0 }, { id: 'v2', label: 'Final volume', unit: 'mL', fixed: 0 }, { id: 'M2', label: 'Final molarity' }],
      record: function (sim) { var c = calc(sim); return { s: c.s.f, m: c.m, v1: c.V1, vp: c.Vp, v2: c.V2, M2: sim.get('show') ? f(c.M2) + ' M' : 'you calculate' }; } },
    about: {
      model: [
        'Molarity M = moles of solute ÷ liters of solution. Moles = mass ÷ molar mass. The volume is the total volume of the solution, read at the mark on the flask, not the water added.',
        'For a hydrate, the molar mass includes the water in the formula.',
        'Dilution: the moles of solute moved by the pipet are all still there after water is added, so M₁V₁ = M₂V₂.',
        'The dots show concentration: how many solute particles are in the same small volume of each solution. Fewer dots means more dilute and a paler color.',
        'Dilution factor = final volume ÷ volume moved.'
      ],
      limits: [
        'Colors are approximate, and the color depth is only a rough guide to concentration. Use the Beer’s Law sim for the real relationship.',
        'Volumes are treated as exact. Real glassware has a tolerance.',
        'All of these amounts are taken to dissolve. Very large masses in a small flask would pass the real solubility limit.'
      ],
      tryThis: [
        'Make 250 mL of 0.400 M copper(II) sulfate. What mass of the pentahydrate do you need?',
        'Move 10 mL of stock into a 100 mL flask. By what factor did the concentration fall? Count the dots.',
        'Find two different pipet-and-flask pairs that give the same dilution factor.',
        'A student adds the solid to 250 mL of water instead of filling to the 250 mL mark. Is the solution more or less concentrated than intended?',
        'Turn the worked steps off, calculate the final molarity, then check.'
      ]
    },
    draw: function (sim, ctx) {
      var c = calc(sim), show = sim.get('show'), x = 400, y = 20;
      var p1 = Math.round(SimKit.clamp(c.M1 * 110, 0, 70)), p2 = Math.round(p1 * c.M2 / c.M1);
      flask(ctx, 110, 30, 1.25, c.s.rgb, c.M1, show ? f(c.M1) + ' M' : 'M₁ = ?', c.V1, p1, 7);
      if (!c.bad) flask(ctx, 290, 30, 1.25, c.s.rgb, c.M2, show ? f(c.M2) + ' M' : 'M₂ = ?', c.V2, p2, 19);
      ctx.strokeStyle = '#51606f'; ctx.fillStyle = '#51606f'; ctx.lineWidth = 2; D.arrow(ctx, 165, 90, 235, 90, 8); D.text(ctx, c.Vp + ' mL', 200, 80, { size: 12.5, bold: true, align: 'center' }); D.text(ctx, 'then fill to the mark', 200, 108, { size: 11, align: 'center', color: '#51606f' });
      D.text(ctx, 'STOCK', 110, 22, { size: 12, bold: true, align: 'center', color: '#51606f' }); D.text(ctx, 'DILUTE', 290, 22, { size: 12, bold: true, align: 'center', color: '#51606f' });
      D.text(ctx, 'Dots show concentration: solute particles in the same small volume of each solution.', 20, 380, { size: 12, color: '#51606f' });
      function line(t, o) { o = o || {}; y += o.gap || 24; D.text(ctx, t, x, y, { size: o.size || 14, bold: o.bold, color: o.color || '#16202b' }); }
      line('Step 1: the stock', { bold: true, size: 15.5 });
      if (!show) { line(f(c.m) + ' g of ' + c.s.f + ' (' + c.s.M.toFixed(2) + ' g/mol)'); line('made up to ' + c.V1 + ' mL of solution.'); line('a. moles = mass ÷ molar mass', { color: '#51606f' }); line('b. M₁ = moles ÷ liters', { color: '#51606f' }); }
      else { line('moles = ' + f(c.m) + ' g ÷ ' + c.s.M.toFixed(2) + ' g/mol = ' + f(c.n) + ' mol'); line('M₁ = ' + f(c.n) + ' mol ÷ ' + (c.V1 / 1000).toFixed(3) + ' L'); line('M₁ = ' + f(c.M1) + ' M', { bold: true, color: C.blue, size: 16 }); }
      line('Step 2: the dilution', { bold: true, size: 15.5, gap: 40 });
      if (c.bad) { line('The pipet volume is larger than the flask.', { color: C.red, bold: true }); line('Choose a bigger flask or a smaller pipet.', { color: C.red }); return; }
      if (!show) { line(c.Vp + ' mL of stock moved to a ' + c.V2 + ' mL flask,'); line('then filled to the mark with water.'); line('M₁V₁ = M₂V₂', { color: '#51606f' }); return; }
      line('moles moved = ' + f(c.M1) + ' M × ' + (c.Vp / 1000).toFixed(3) + ' L = ' + f(c.n2) + ' mol'); line('M₁V₁ = M₂V₂'); line('M₂ = (' + f(c.M1) + ' M)(' + c.Vp + ' mL) ÷ ' + c.V2 + ' mL'); line('M₂ = ' + f(c.M2) + ' M', { bold: true, color: C.blue, size: 16 });
      line('Dilution factor = ' + c.V2 + ' ÷ ' + c.Vp + ' = ' + f(c.V2 / c.Vp) + '.  Same moles, more water.', { size: 13, color: '#51606f', gap: 30 });
    }
  });
})();
