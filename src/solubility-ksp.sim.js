// TITLE: Solubility, Ksp and the Common Ion Effect
// Molar solubility from Ksp with an ICE table, how a common ion lowers it, and Q against Ksp to predict a precipitate.
(function () {
  'use strict';
  var C = SimKit.colors, D = SimKit.draw;
  // Ksp at 25 C (measured; tables differ slightly). a cations and b anions per formula unit.
  var S = [
    { f: 'AgCl', cat: 'Ag⁺', an: 'Cl⁻', a: 1, b: 1, K: 1.8e-10, M: 143.32, src: 'NaCl' }, { f: 'BaSO₄', cat: 'Ba²⁺', an: 'SO₄²⁻', a: 1, b: 1, K: 1.1e-10, M: 233.39, src: 'Na₂SO₄' },
    { f: 'CaCO₃', cat: 'Ca²⁺', an: 'CO₃²⁻', a: 1, b: 1, K: 3.4e-9, M: 100.09, src: 'Na₂CO₃' }, { f: 'PbCl₂', cat: 'Pb²⁺', an: 'Cl⁻', a: 1, b: 2, K: 1.7e-5, M: 278.1, src: 'NaCl' },
    { f: 'PbI₂', cat: 'Pb²⁺', an: 'I⁻', a: 1, b: 2, K: 9.8e-9, M: 461.0, src: 'KI' }, { f: 'CaF₂', cat: 'Ca²⁺', an: 'F⁻', a: 1, b: 2, K: 3.5e-11, M: 78.07, src: 'NaF' },
    { f: 'Mg(OH)₂', cat: 'Mg²⁺', an: 'OH⁻', a: 1, b: 2, K: 5.6e-12, M: 58.32, src: 'NaOH' }, { f: 'Ca(OH)₂', cat: 'Ca²⁺', an: 'OH⁻', a: 1, b: 2, K: 5.0e-6, M: 74.09, src: 'NaOH' },
    { f: 'Ag₂CrO₄', cat: 'Ag⁺', an: 'CrO₄²⁻', a: 2, b: 1, K: 1.1e-12, M: 331.73, src: 'K₂CrO₄' }
  ];
  var SUP = { 1: '', 2: '²', 3: '³' };
  function sci(x, n) { n = n || 2; if (x === 0) return '0'; var e = Math.floor(Math.log10(x)), m = x / Math.pow(10, e); if (+m.toFixed(n - 1) >= 10) { m /= 10; e++; } if (e >= -2 && e <= 2) return String(+x.toPrecision(n)); return m.toFixed(n - 1) + ' × 10^' + e; }
  function solub(s, cAn) { var lo = 0, hi = 10, k, m; for (k = 0; k < 200; k++) { m = Math.sqrt(lo * hi) || (lo + hi) / 2; if (k < 3) m = (lo + hi) / 2; if (Math.pow(s.a * m, s.a) * Math.pow(cAn + s.b * m, s.b) < s.K) lo = m; else hi = m; if (lo > 0 && hi / lo < 1 + 1e-10) break; } return (lo + hi) / 2; }
  function conc(v) { return v <= -6.01 ? 0 : Math.pow(10, v); }
  function sync(sim) { var q = sim.get('mode') === 'q'; sim.show('common', !q); sim.show('cc', q); sim.show('ca', q); var s = S[+sim.get('salt')]; sim.setControl('common', { label: 'Common ion already present: [' + s.an + '] from ' + s.src }); sim.setControl('cc', { label: '[' + s.cat + '] after mixing' }); sim.setControl('ca', { label: '[' + s.an + '] after mixing' });
    var pts = [], v; for (v = -6; v <= 0.001; v += 0.1) pts.push([v, Math.log10(solub(s, Math.pow(10, v)))]); sim.graph('s').set('s', pts); sim.graph('s').setMarkers([{ y: Math.log10(solub(s, 0)), label: 'pure water', color: C.green }]); }
  var fmtC = function (v) { return v <= -6.01 ? 'none (pure water)' : sci(Math.pow(10, v)) + ' M'; };

  SimKit.create({
    title: 'Solubility, Ksp and the Common Ion Effect',
    tagline: 'A slightly soluble salt dissolves until Q equals Ksp.',
    tryFirst: 'Pick a salt, then add a common ion.',
    transport: false, clock: false, autoplay: true,
    controls: [
      { id: 'mode', type: 'select', label: 'Tool', value: 's', options: [{ value: 's', label: 'Molar solubility and the common ion effect' }, { value: 'q', label: 'Will a precipitate form? (Q against Ksp)' }] },
      { id: 'salt', type: 'select', label: 'Salt', value: '0', options: S.map(function (s, i) { return { value: String(i), label: s.f + '   Ksp = ' + sci(s.K) }; }) },
      { id: 'common', type: 'slider', label: 'Common ion', min: -6.25, max: 0, step: 0.25, value: -6.25, format: fmtC },
      { id: 'cc', type: 'slider', label: 'cation', min: -8, max: 0, step: 0.25, value: -4, format: function (v) { return sci(Math.pow(10, v)) + ' M'; } }, { id: 'ca', type: 'slider', label: 'anion', min: -8, max: 0, step: 0.25, value: -4, format: function (v) { return sci(Math.pow(10, v)) + ' M'; } },
      { id: 'show', type: 'toggle', label: 'Show the worked answer', value: false }
    ],
    graphs: [{ id: 's', title: 'Solubility against common ion concentration (powers of ten)', xLabel: 'log₁₀ of common ion concentration (M)', yLabel: 'log₁₀ of solubility (M)', zeroY: false, zeroX: false, xMin: -6, xMax: 0, height: 210, legend: false, series: [{ id: 's', label: 'solubility', color: C.blue }, { id: 'now', label: 'now', color: C.red, style: 'points' }] }],
    about: {
      model: [
        'For a salt MₐXᵦ dissolving, Ksp = [cation]^a [anion]^b, with the solid left out. If s moles dissolve per liter, the ions are a·s and b·s.',
        'In pure water: 1:1 salts give Ksp = s². 1:2 or 2:1 salts give Ksp = 4s³. Forgetting to double (and then square) the ion that has a coefficient of 2 is the classic mistake.',
        'Common ion effect: if one of the ions is already in the solution, less solid can dissolve. The sim solves the Ksp expression exactly and also shows the usual shortcut.',
        'Q has the same form as Ksp with the concentrations right after mixing. Q > Ksp: a precipitate forms until Q falls to Ksp. Q < Ksp: no precipitate.',
        'You cannot compare Ksp values directly to rank solubility unless the salts have the same ion ratio. Compare molar solubilities.'
      ],
      limits: [
        'Ksp values are for 25 °C and differ slightly between tables.',
        'Side reactions are ignored: carbonate, fluoride and chromate ions react a little with water, and ions pair up in concentrated solutions. Real solubilities are often somewhat higher.',
        'Concentrations are used in place of activities.'
      ],
      tryThis: [
        'AgCl and Ag₂CrO₄: which has the smaller Ksp? Which is less soluble in mol/L? Explain.',
        'Add chloride to the AgCl solution. How does the solubility change for each tenfold increase?',
        'For CaF₂, write the ICE table. Why is [F⁻] equal to 2s, and why is it squared?',
        'In the precipitate tool, find the smallest [Cl⁻] that makes AgCl precipitate when [Ag⁺] is 1.0 × 10⁻⁴ M.',
        'Keep the worked answer off, solve on paper, then check.'
      ]
    },
    init: function (sim) { sync(sim); },
    onControl: function (sim) { sync(sim); },
    update: function (sim) { var s = S[+sim.get('salt')], v = sim.get('common'); sim.graph('s').set('now', sim.get('mode') === 's' && v > -6.01 ? [[v, Math.log10(solub(s, Math.pow(10, v)))]] : []); },
    draw: function (sim, ctx) {
      var s = S[+sim.get('salt')], show = sim.get('show'), x = 30, y = 14, a = s.a, b = s.b;
      function line(t, o) { o = o || {}; y += o.gap || 25; D.text(ctx, t, x, y, { size: o.size || 14.5, bold: o.bold, color: o.color || '#16202b' }); }
      var co = function (n) { return n === 1 ? '' : n + ' '; }, ex = '[' + s.cat + ']' + SUP[a] + '[' + s.an + ']' + SUP[b];
      line(s.f + '(s) ⇌ ' + co(a) + s.cat + '(aq) + ' + co(b) + s.an + '(aq)', { bold: true, size: 18, gap: 22 }); line('Ksp = ' + ex + ' = ' + sci(s.K), { size: 15 });
      if (sim.get('mode') === 'q') {
        var cc = Math.pow(10, sim.get('cc')), ca = Math.pow(10, sim.get('ca')), Q = Math.pow(cc, a) * Math.pow(ca, b);
        line('After mixing:  [' + s.cat + '] = ' + sci(cc) + ' M     [' + s.an + '] = ' + sci(ca) + ' M', { gap: 40 });
        if (!show) { line('Calculate Q = ' + ex + ' and compare it with Ksp.', { bold: true }); line('Remember the exponents.', { color: '#51606f', size: 13 }); return; }
        line('Q = (' + sci(cc) + ')' + SUP[a] + '(' + sci(ca) + ')' + SUP[b] + ' = ' + sci(Q), { bold: true });
        var ratio = Q / s.K; line(ratio > 1.05 ? 'Q > Ksp: a precipitate of ' + s.f + ' forms.' : (ratio < 0.95 ? 'Q < Ksp: no precipitate. The solution could dissolve more.' : 'Q = Ksp: the solution is exactly saturated.'), { bold: true, size: 17, color: ratio > 1.05 ? C.red : C.green, gap: 34 });
        // beaker
        ctx.strokeStyle = '#51606f'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(540, 200); ctx.lineTo(540, 420); ctx.lineTo(740, 420); ctx.lineTo(740, 200); ctx.stroke(); ctx.fillStyle = ratio > 1.05 ? '#e9edf2' : '#dcebf7'; ctx.fillRect(542, 240, 196, 178);
        if (ratio > 1.05) { ctx.fillStyle = '#f7f7f7'; ctx.strokeStyle = '#9aa5b1'; ctx.lineWidth = 1; var hh = Math.min(60, 8 + 6 * Math.log10(ratio)); ctx.beginPath(); ctx.moveTo(545, 418); ctx.quadraticCurveTo(640, 418 - hh * 2, 735, 418); ctx.closePath(); ctx.fill(); ctx.stroke(); D.text(ctx, 'solid ' + s.f, 640, 440, { size: 12.5, align: 'center' }); }
        line('Q is ' + (ratio >= 1 ? sci(ratio) + ' times Ksp.' : sci(1 / ratio) + ' times smaller than Ksp.'), { size: 13, color: '#51606f' });
        return;
      }
      var cv = sim.get('common'), cAn = conc(cv), s0 = solub(s, 0), sc = solub(s, cAn);
      // ICE
      y += 14; var cols = [360, 520, 680]; ctx.fillStyle = '#eef1f5'; ctx.fillRect(x, y, 740, 24); [s.f + '(s)', s.cat, s.an].forEach(function (t, i) { D.text(ctx, t, cols[i], y + 17, { size: 14, bold: true, align: 'center' }); });
      [['I', 'solid', '0', cAn ? sci(cAn) : '0'], ['C', '−s', '+' + co(a).trim() + 's', '+' + co(b).trim() + 's'], ['E', 'solid', co(a).trim() + 's', (cAn ? sci(cAn) + ' + ' : '') + co(b).trim() + 's']].forEach(function (r) { y += 24; D.text(ctx, r[0], x + 60, y + 17, { size: 14, bold: true }); for (var i = 0; i < 3; i++) D.text(ctx, r[i + 1], cols[i], y + 17, { size: 14, align: 'center', color: i === 0 ? '#7b8794' : '#16202b' }); }); y += 28;
      if (!show) { line('Put the E row into the Ksp expression and solve for s.', { bold: true }); line(cAn ? 'Shortcut: s is tiny compared with the common ion, so drop it from that term.' : 'Watch the coefficient: it multiplies s AND becomes the exponent.', { size: 13, color: '#51606f' }); return; }
      var coefK = Math.pow(a, a) * Math.pow(b, b), pw = a + b;
      if (!cAn) { line('Ksp = (' + co(a).trim() + 's)' + SUP[a] + '(' + co(b).trim() + 's)' + SUP[b] + ' = ' + (coefK === 1 ? '' : coefK) + 's' + SUP[pw] + ' = ' + sci(s.K));
        line('s = ' + (pw === 2 ? '√' : '∛') + '(' + sci(s.K) + (coefK === 1 ? '' : ' ÷ ' + coefK) + ') = ' + sci(s0, 3) + ' mol/L', { bold: true, color: C.blue, size: 16 });
        line('That is ' + sci(s0 * s.M, 3) + ' g/L.   [' + s.cat + '] = ' + sci(a * s0, 3) + ' M,  [' + s.an + '] = ' + sci(b * s0, 3) + ' M', { size: 13.5 }); }
      else { var approx = Math.pow(s.K / Math.pow(cAn, b), 1 / a) / a;
        line('Ksp = (' + co(a).trim() + 's)' + SUP[a] + '(' + sci(cAn) + ' + ' + co(b).trim() + 's)' + SUP[b] + ' = ' + sci(s.K));
        line('Shortcut (drop the ' + co(b).trim() + 's beside ' + sci(cAn) + '):  s ≈ ' + sci(approx, 3) + ' mol/L' + (Math.abs(approx - sc) / sc > 0.05 ? '   ✗ not valid here' : '   ✓'), { size: 14 });
        line('Exact: s = ' + sci(sc, 3) + ' mol/L', { bold: true, color: C.blue, size: 16 });
        line('In pure water s = ' + sci(s0, 3) + ' mol/L. The common ion cut the solubility by a factor of ' + sci(s0 / sc, 2) + '.', { bold: true, color: C.red, size: 14 });
        line('Le Châtelier: extra ' + s.an + ' pushes the dissolving equilibrium back toward the solid.', { size: 13, color: '#51606f' }); }
    }
  });
})();
