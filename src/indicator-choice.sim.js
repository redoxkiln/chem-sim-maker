// TITLE: Choosing an Indicator
// Pick a titration and an indicator. See where the indicator changes color on the curve and how far its endpoint lands from the true equivalence point.
(function () {
  'use strict';
  var C = SimKit.colors, D = SimKit.draw, V0 = 25, CA = 0.100, VEQ = 25;
  var SYS = {
    sa: { label: 'Strong acid (HCl) titrated with strong base (NaOH)', pH: function (v) { return SimKit.acidBase((CA * v - CA * V0) / (V0 + v), []).pH; }, tit: 'NaOH' },
    wa: { label: 'Weak acid (CH₃COOH) titrated with strong base (NaOH)', pH: function (v) { return SimKit.acidBase(CA * v / (V0 + v), [{ C: CA * V0 / (V0 + v), Ka: [1.8e-5], z0: 0 }]).pH; }, tit: 'NaOH' },
    sb: { label: 'Strong base (NaOH) titrated with strong acid (HCl)', pH: function (v) { return SimKit.acidBase((CA * V0 - CA * v) / (V0 + v), []).pH; }, tit: 'HCl' },
    wb: { label: 'Weak base (NH₃) titrated with strong acid (HCl)', pH: function (v) { return SimKit.acidBase(-CA * v / (V0 + v), [{ C: CA * V0 / (V0 + v), Ka: [5.6e-10], z0: 1 }]).pH; }, tit: 'HCl' }
  };
  // Color-change ranges (standard published values) with the acid-side and base-side colors.
  var IND = {
    mo: { n: 'Methyl orange', lo: 3.1, hi: 4.4, a: [226, 60, 50], b: [245, 200, 40] }, bcg: { n: 'Bromocresol green', lo: 3.8, hi: 5.4, a: [240, 210, 50], b: [40, 110, 200] },
    mr: { n: 'Methyl red', lo: 4.4, hi: 6.2, a: [220, 50, 70], b: [245, 215, 60] }, btb: { n: 'Bromothymol blue', lo: 6.0, hi: 7.6, a: [240, 215, 50], b: [40, 90, 200] },
    pr: { n: 'Phenol red', lo: 6.8, hi: 8.4, a: [245, 215, 60], b: [215, 40, 60] }, phph: { n: 'Phenolphthalein', lo: 8.2, hi: 10.0, a: [250, 250, 250], b: [226, 50, 150] },
    tph: { n: 'Thymolphthalein', lo: 9.3, hi: 10.5, a: [250, 250, 250], b: [50, 90, 210] }, ay: { n: 'Alizarin yellow', lo: 10.1, hi: 12.0, a: [245, 220, 70], b: [200, 60, 40] }
  };
  function color(ind, pH) { var u = SimKit.clamp((pH - ind.lo) / (ind.hi - ind.lo), 0, 1); return 'rgb(' + [0, 1, 2].map(function (k) { return Math.round(ind.a[k] + (ind.b[k] - ind.a[k]) * u); }).join(',') + ')'; }
  function volAt(sys, target) { // volume where the curve crosses a pH, or null
    var f0 = sys.pH(0) - target, f1 = sys.pH(50) - target, lo = 0, hi = 50, k, m; if (f0 * f1 > 0) return null;
    for (k = 0; k < 60; k++) { m = (lo + hi) / 2; if ((sys.pH(m) - target) * f0 > 0) lo = m; else hi = m; } return (lo + hi) / 2;
  }
  function analyze(sim) {
    var sys = SYS[sim.get('sys')], ind = IND[sim.get('ind')], st = sim.state, a = volAt(sys, ind.lo), b = volAt(sys, ind.hi), mid = volAt(sys, (ind.lo + ind.hi) / 2);
    st.pHeq = sys.pH(VEQ); st.vLo = a; st.vHi = b; st.vMid = mid; st.span = a !== null && b !== null ? Math.abs(b - a) : null; st.err = mid === null ? null : mid - VEQ;
    st.good = st.err !== null && st.span !== null && Math.abs(st.err) <= 0.05 && st.span <= 0.10; st.ok = st.err !== null && st.span !== null && Math.abs(st.err) <= 0.25 && st.span <= 0.5;
    var pts = [], v, zoom = sim.get('zoom'), x0 = zoom ? 24 : 0, x1 = zoom ? 26 : 50, n = 400; for (v = 0; v <= n; v++) { var x = x0 + (x1 - x0) * v / n; pts.push([x, sys.pH(x)]); }
    var g = sim.graph('curve'); g.set('c', pts); g.setRange({ xMin: x0, xMax: x1 }); g.setMarkers([{ y: ind.lo, label: ind.n + ' starts to change', color: '#9a6a00' }, { y: ind.hi, label: 'change complete', color: '#9a6a00' }, { x: VEQ, label: 'equivalence', color: C.blue }]);
  }

  SimKit.create({
    title: 'Choosing an Indicator',
    tagline: 'Pick the indicator that changes color right at the equivalence point.',
    tryFirst: [{ label: 'Try phenolphthalein', set: { ind: 'phph' } }],
    transport: false, clock: false, autoplay: true,
    controls: [
      { id: 'sys', type: 'select', label: 'Titration (25.00 mL of 0.100 M, titrant 0.100 M)', value: 'wa', options: Object.keys(SYS).map(function (k) { return { value: k, label: SYS[k].label }; }) },
      { id: 'ind', type: 'select', label: 'Indicator', value: 'mo', options: Object.keys(IND).map(function (k) { return { value: k, label: IND[k].n + ' (pH ' + IND[k].lo + ' to ' + IND[k].hi + ')' }; }) },
      { id: 'V', type: 'slider', label: 'Titrant added', min: 0, max: 50, step: 0.05, value: 10, format: function (v) { return v.toFixed(2) + ' mL'; } },
      { type: 'button', label: '− 1 drop', onClick: function (sim) { sim.set('V', Math.max(0, sim.get('V') - 0.05)); } }, { type: 'button', label: '+ 1 drop (0.05 mL)', primary: true, onClick: function (sim) { sim.set('V', Math.min(50, sim.get('V') + 0.05)); } },
      { more: true, id: 'zoom', type: 'toggle', label: 'Zoom the graph in on 24 to 26 mL', value: false },
      { id: 'verdict', type: 'toggle', label: 'Show the verdict', value: false, hint: 'Decide for yourself first, then turn on to check.' }
    ],
    readouts: [{ id: 'pH', label: 'pH in the flask', unit: '', fixed: 2 }, { id: 'eq', label: 'pH at equivalence (25.00 mL)', unit: '', fixed: 2 }, { id: 'end', label: 'Indicator is mid-change at', unit: 'mL', fixed: 2 }, { id: 'err', label: 'Endpoint minus equivalence', unit: 'mL', fixed: 2 }],
    graphs: [{ id: 'curve', title: 'Titration curve with the indicator’s range', xLabel: 'Titrant added (mL)', yLabel: 'pH', yMin: 0, yMax: 14, xMin: 0, xMax: 50, height: 300, legend: false, series: [{ id: 'c', label: 'pH', color: '#16202b' }, { id: 'now', label: 'now', color: C.red, style: 'points' }] }],
    about: {
      model: [
        'An indicator is itself a weak acid whose acid form and base form have different colors. It changes color over a pH range of about two units, centered on its own pKa.',
        'The equivalence point is where moles of titrant equal moles of analyte. The endpoint is where the indicator changes color. A good indicator makes the two the same.',
        'Near equivalence the curve is nearly vertical, so one drop sweeps the pH through several units. An indicator whose range lies on that vertical part changes sharply and at the right volume.',
        'Weak acid with strong base: the equivalence pH is above 7 and the steep part is short, so the choice matters. Weak base with strong acid: the equivalence pH is below 7.',
        'The curve is the exact charge-balance pH. Indicator ranges are standard published values. One drop is taken as 0.05 mL.',
        'Verdict rule used here: good if the color change is finished within 0.10 mL (two drops) and centered within 0.05 mL of equivalence.'
      ],
      limits: [
        'Real color judgment varies from person to person, and some color changes are easier to see than others.',
        'The small amount of titrant the indicator itself uses up is ignored.',
        'All solutions are 0.100 M. More dilute solutions have a shorter vertical part, so fewer indicators work.'
      ],
      tryThis: [
        'Titrate the weak acid with methyl orange. At what volume does the color start to change? When is it finished? Why is that a problem?',
        'Find every indicator that works for the strong acid with strong base. Why are there so many?',
        'Which indicators work for the weak base with strong acid? Compare the equivalence pH with the indicator ranges.',
        'Zoom in. How many pH units does one drop cover right at equivalence?',
        'Turn the verdict off, choose an indicator from the curve alone, then check.'
      ]
    },
    init: function (sim) { analyze(sim); },
    onControl: function (sim, id) { if (id !== 'V' && id !== 'verdict') analyze(sim); },
    update: function (sim) { var st = sim.state, sys = SYS[sim.get('sys')], V = sim.get('V'), pH = sys.pH(V); st.pH = pH; sim.readout('pH', pH); sim.readout('eq', st.pHeq); var vd = sim.get('verdict'); sim.readout('end', !vd || st.vMid === null ? NaN : st.vMid); sim.readout('err', !vd || st.err === null ? NaN : st.err); sim.graph('curve').set('now', [[V, pH]]); },
    draw: function (sim, ctx) {
      var st = sim.state, sys = SYS[sim.get('sys')], ind = IND[sim.get('ind')], V = sim.get('V'), pH = st.pH === undefined ? sys.pH(V) : st.pH, col = color(ind, pH), i;
      // burette
      ctx.strokeStyle = '#51606f'; ctx.lineWidth = 1.5; ctx.fillStyle = '#ffffff'; ctx.fillRect(132, 20, 16, 200); ctx.strokeRect(132, 20, 16, 200); ctx.fillStyle = '#dfe9f2'; var lv = 20 + 190 * V / 50; ctx.fillRect(133, lv, 14, 220 - lv - 1);
      ctx.beginPath(); ctx.moveTo(140, 220); ctx.lineTo(140, 246); ctx.stroke(); D.text(ctx, sys.tit, 156, 40, { size: 13, bold: true }); D.text(ctx, V.toFixed(2) + ' mL added', 156, 58, { size: 12.5 });
      // flask
      ctx.beginPath(); ctx.moveTo(122, 250); ctx.lineTo(158, 250); ctx.lineTo(158, 300); ctx.lineTo(232, 420); ctx.quadraticCurveTo(240, 440, 218, 440); ctx.lineTo(62, 440); ctx.quadraticCurveTo(40, 440, 48, 420); ctx.lineTo(122, 300); ctx.closePath();
      ctx.save(); ctx.clip(); ctx.fillStyle = '#ffffff'; ctx.fillRect(30, 240, 220, 210); ctx.fillStyle = col; ctx.fillRect(30, 350 - V * 0.6, 220, 120); ctx.restore(); ctx.strokeStyle = '#16202b'; ctx.lineWidth = 2; ctx.stroke();
      D.text(ctx, 'pH ' + pH.toFixed(2), 140, 470, { size: 15, bold: true, align: 'center' });
      // indicator strip
      var sx = 300, sw = 460, sy = 60; D.text(ctx, ind.n + ': color at each pH', sx, sy - 14, { size: 14, bold: true });
      for (i = 0; i < sw; i++) { ctx.fillStyle = color(ind, 14 * i / sw); ctx.fillRect(sx + i, sy, 1.5, 34); } ctx.strokeStyle = '#51606f'; ctx.lineWidth = 1; ctx.strokeRect(sx, sy, sw, 34);
      for (i = 0; i <= 14; i++) { var tx = sx + sw * i / 14; ctx.beginPath(); ctx.moveTo(tx, sy + 34); ctx.lineTo(tx, sy + 40); ctx.stroke(); D.text(ctx, String(i), tx, sy + 54, { size: 11.5, align: 'center' }); }
      function mark(p, label, c2, up) { var mx = sx + sw * p / 14; ctx.strokeStyle = c2; ctx.fillStyle = c2; ctx.lineWidth = 2; if (up) { ctx.beginPath(); ctx.moveTo(mx, sy + 58); ctx.lineTo(mx, sy + 76); ctx.stroke(); D.text(ctx, label, mx, sy + 92, { size: 12.5, bold: true, align: 'center', color: c2 }); } else { ctx.beginPath(); ctx.moveTo(mx, sy - 2); ctx.lineTo(mx - 7, sy - 12); ctx.lineTo(mx + 7, sy - 12); ctx.closePath(); ctx.fill(); } }
      mark(pH, '', C.red, false); mark(st.pHeq, 'equivalence pH ' + st.pHeq.toFixed(2), C.blue, true);
      D.text(ctx, '▼ flask now', sx + sw, sy - 14, { size: 12, align: 'right', color: C.red });
      // facts
      var y = 196, x = 300; function line(s, o) { o = o || {}; D.text(ctx, s, x, y, { size: o.size || 14, bold: o.bold, color: o.color || '#16202b' }); y += o.gap || 24; }
      line('Equivalence point: 25.00 mL, pH ' + st.pHeq.toFixed(2), { bold: true });
      if (!sim.get('verdict')) { line('Does this indicator change color on the steep part of the curve?', { color: '#51606f' }); line('Add titrant drop by drop near 25 mL and watch the flask.', { color: '#51606f' }); return; }
      if (st.vLo === null && st.vHi === null) { line('This indicator never changes color during this titration.', { color: C.red, bold: true }); }
      else {
        var a = st.vLo === null ? (sys.pH(0) > IND[sim.get('ind')].lo && sys.pH(0) < IND[sim.get('ind')].hi ? 0 : null) : st.vLo, b = st.vHi;
        var v1 = Math.min(a === null ? 99 : a, b === null ? 99 : b), v2 = Math.max(a === null ? -1 : a, b === null ? -1 : b);
        if (a === null || b === null) line('The color is already part-way changed at the start or never finishes.', { color: C.red });
        else { line('Color starts to change at ' + v1.toFixed(2) + ' mL and is finished at ' + v2.toFixed(2) + ' mL.'); line('The change takes ' + (st.span < 0.05 ? 'less than one drop' : st.span.toFixed(2) + ' mL (' + Math.round(st.span / 0.05) + ' drops)') + '.'); }
        if (st.err !== null) line('Mid-change at ' + st.vMid.toFixed(2) + ' mL: ' + (Math.abs(st.err) < 0.005 ? 'right on the equivalence point.' : Math.abs(st.err).toFixed(2) + ' mL ' + (st.err < 0 ? 'early' : 'late') + ' (' + (Math.abs(st.err) / VEQ * 100).toFixed(1) + '% error).'));
      }
      y += 8; var inRange = st.pHeq >= ind.lo && st.pHeq <= ind.hi;
      line(st.good ? '✓ Good choice: a sharp change at the equivalence point.' : (st.ok ? '△ Usable, not the best: a little off or a little slow.' : '✗ Poor choice: a slow color change at the wrong volume.'), { bold: true, size: 15.5, color: st.good ? C.green : (st.ok ? '#9a6a00' : C.red), gap: 26 });
      line(inRange ? 'The equivalence pH is inside the indicator’s range.' : 'The equivalence pH (' + st.pHeq.toFixed(2) + ') is outside the range ' + ind.lo + ' to ' + ind.hi + (st.good ? ', but the curve is so steep here that it still works.' : '.'), { size: 13, color: '#51606f' });
    }
  });
})();
