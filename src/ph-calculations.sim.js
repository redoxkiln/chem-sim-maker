// TITLE: pH, Ka, Kb and Kw Calculations
// Four tools: the pH square, pH of a weak acid from Ka, pH of a weak base from Kb (including conjugate bases through Kw), and Ka from a measured pH.
(function () {
  'use strict';
  var C = SimKit.colors, D = SimKit.draw;
  var KW = { 0: 1.14e-15, 10: 2.93e-15, 25: 1.00e-14, 37: 2.4e-14, 50: 5.48e-14, 100: 5.13e-13 }; // measured Kw of water
  var ACIDS = [{ f: 'HF', b: 'F⁻', Ka: 6.8e-4 }, { f: 'HNO₂', b: 'NO₂⁻', Ka: 5.6e-4 }, { f: 'HCOOH', b: 'HCOO⁻', Ka: 1.8e-4 }, { f: 'C₆H₅COOH', b: 'C₆H₅COO⁻', Ka: 6.3e-5 }, { f: 'CH₃COOH', b: 'CH₃COO⁻', Ka: 1.8e-5 }, { f: 'HOCl', b: 'OCl⁻', Ka: 3.5e-8 }, { f: 'HCN', b: 'CN⁻', Ka: 6.2e-10 }];
  var BASES = [{ f: 'NH₃', a: 'NH₄⁺', Kb: 1.8e-5 }, { f: 'CH₃NH₂', a: 'CH₃NH₃⁺', Kb: 4.4e-4 }, { f: 'C₅H₅N', a: 'C₅H₅NH⁺', Kb: 1.7e-9 },
    { f: 'F⁻', a: 'HF', Ka: 6.8e-4 }, { f: 'CH₃COO⁻', a: 'CH₃COOH', Ka: 1.8e-5 }, { f: 'OCl⁻', a: 'HOCl', Ka: 3.5e-8 }, { f: 'CN⁻', a: 'HCN', Ka: 6.2e-10 }];
  var CONC = [1.0, 0.50, 0.25, 0.10, 0.050, 0.010, 0.0010];
  function sup(e) { return String(e).replace('-', '⁻').replace(/\d/g, function (d) { return '⁰¹²³⁴⁵⁶⁷⁸⁹'.charAt(+d); }); }
  function sci(x, n) { n = n || 2; if (x === 0) return '0'; var e = Math.floor(Math.log10(Math.abs(x))), m = x / Math.pow(10, e); if (+m.toFixed(n - 1) >= 10) { m /= 10; e++; } if (e >= -2 && e <= 2) return Number(x.toPrecision(n)).toFixed(Math.max(0, n - 1 - e)); return m.toFixed(n - 1) + ' × 10' + sup(e); }
  function acidLabel(a) { return a.f + '   Ka = ' + sci(a.Ka); }
  function quad(K, c) { return (-K + Math.sqrt(K * K + 4 * K * c)) / 2; }
  function sync(sim) { var m = sim.get('mode'); sim.show('pH', m === 'sq'); sim.show('temp', m === 'sq'); sim.show('acid', m === 'wa' || m === 'ka'); sim.show('base', m === 'wb'); sim.show('conc', m !== 'sq'); sim.show('show', m !== 'sq');
    // when the job is to find Ka, the menu must not print it
    var op = sim._ctl.acid.input.options, i; for (i = 0; i < op.length; i++) op[i].textContent = m === 'ka' ? 'Acid ' + 'ABCDEFGH'.charAt(i) : acidLabel(ACIDS[i]); }

  SimKit.create({
    title: 'pH, Ka, Kb and Kw Calculations',
    tagline: 'Every step of the pH calculations, with real constants.',
    tryFirst: 'In the pH square, raise the pH by exactly 1.',
    transport: false, clock: false, autoplay: true,
    controls: [
      { id: 'mode', type: 'select', label: 'Tool', value: 'sq', options: [{ value: 'sq', label: 'The pH square: pH, pOH, [H₃O⁺], [OH⁻]' }, { value: 'wa', label: 'Weak acid: pH from Ka' }, { value: 'wb', label: 'Weak base: pH from Kb' }, { value: 'ka', label: 'Find Ka from a measured pH' }] },
      { id: 'pH', type: 'slider', label: 'pH', min: 0, max: 14, step: 0.05, value: 3, format: function (v) { return v.toFixed(2); } },
      { more: true, id: 'temp', type: 'select', label: 'Temperature (changes Kw)', value: '25', options: Object.keys(KW).map(function (t) { return { value: t, label: t + ' °C   Kw = ' + sci(KW[t], 3) }; }) },
      { id: 'acid', type: 'select', label: 'Weak acid', value: '4', options: ACIDS.map(function (a, i) { return { value: String(i), label: acidLabel(a) }; }) },
      { id: 'base', type: 'select', label: 'Weak base', value: '0', options: BASES.map(function (b, i) { return { value: String(i), label: b.f + (b.Kb ? '   Kb = ' + sci(b.Kb) : '   (conjugate base of ' + b.a + ')') }; }) },
      { id: 'conc', type: 'select', label: 'Starting concentration', value: '3', options: CONC.map(function (c, i) { return { value: String(i), label: c + ' M' }; }) },
      { id: 'show', type: 'toggle', label: 'Show the worked solution', value: false },
      { type: 'button', label: 'New random problem', primary: true, onClick: function (sim) { var m = ['wa', 'wb', 'ka'][Math.floor(Math.random() * 3)]; sim.set('mode', m); sim.set('acid', String(Math.floor(Math.random() * ACIDS.length))); sim.set('base', String(Math.floor(Math.random() * BASES.length))); sim.set('conc', String(Math.floor(Math.random() * CONC.length))); sim.set('show', false); sync(sim); } }
    ],
    about: {
      model: [
        'pH = −log[H₃O⁺], pOH = −log[OH⁻], and [H₃O⁺][OH⁻] = Kw. At 25 °C, Kw = 1.0 × 10⁻¹⁴, so pH + pOH = 14.00.',
        'Kw grows with temperature, so the pH of neutral water falls below 7 when it is hot. Neutral always means [H₃O⁺] = [OH⁻].',
        'Weak acid: HA + H₂O ⇌ H₃O⁺ + A⁻ with Ka = x²/(C − x). If x is under 5% of C, C − x ≈ C and x ≈ √(Ka·C).',
        'The sim shows the shortcut and the exact quadratic answer side by side, and says when the shortcut fails the 5% test.',
        'For a conjugate pair, Ka × Kb = Kw. That gives the Kb of an anion such as F⁻ from the Ka of HF.',
        'Ka and Kb values are measured values at 25 °C.'
      ],
      limits: [
        'The weak acid and weak base tools ignore the H₃O⁺ and OH⁻ that come from water itself. That matters only for extremely dilute or extremely weak solutions.',
        'Concentrations are used in place of activities, as in every introductory course.',
        'The weak acid and base tools work at 25 °C only.'
      ],
      tryThis: [
        'In the pH square, raise the pH by exactly 1. By what factor does [H₃O⁺] change?',
        'Set the temperature to 50 °C. What is the pH of neutral water? Is it acidic?',
        'For acetic acid, compare 1.0 M with 0.0010 M. What happens to percent ionization as the acid is diluted? When does the 5% shortcut fail?',
        'Which gives the more basic solution at 0.10 M: F⁻ or CN⁻? Connect that to the strengths of HF and HCN.',
        'Press New random problem, solve it on paper, then show the worked solution.'
      ]
    },
    init: function (sim) { sync(sim); },
    onControl: function (sim) { sync(sim); },
    draw: function (sim, ctx) {
      var mode = sim.get('mode'), x0 = 30, y = 20, show = sim.get('show');
      function line(s, o) { o = o || {}; y += o.gap || 25; D.text(ctx, s, x0 + (o.indent || 0), y, { size: o.size || 14.5, bold: o.bold, color: o.color || '#16202b' }); }
      if (mode === 'sq') {
        var Kw = KW[sim.get('temp')], pKw = -Math.log10(Kw), pH = sim.get('pH'), pOH = pKw - pH, H = Math.pow(10, -pH), OH = Kw / H;
        var bx = [150, 610], by = [110, 330];
        var cells = [['[H₃O⁺]', sci(H, 2) + ' M', bx[0], by[0], C.red], ['[OH⁻]', sci(OH, 2) + ' M', bx[1], by[0], C.blue], ['pH', pH.toFixed(2), bx[0], by[1], C.red], ['pOH', pOH.toFixed(2), bx[1], by[1], C.blue]];
        cells.forEach(function (c) { ctx.fillStyle = '#ffffff'; ctx.strokeStyle = c[4]; ctx.lineWidth = 2.5; D.roundRect(ctx, c[2] - 105, c[3] - 42, 210, 84, 10); ctx.fill(); ctx.stroke(); D.text(ctx, c[0], c[2], c[3] - 10, { size: 17, bold: true, align: 'center', color: c[4] }); D.text(ctx, c[1], c[2], c[3] + 22, { size: 20, bold: true, align: 'center' }); });
        ctx.strokeStyle = '#51606f'; ctx.fillStyle = '#51606f'; ctx.lineWidth = 1.5;
        D.arrow(ctx, 262, by[0] - 8, 498, by[0] - 8, 7); D.arrow(ctx, 498, by[0] + 8, 262, by[0] + 8, 7); D.text(ctx, '[H₃O⁺][OH⁻] = Kw = ' + sci(Kw, 3), 380, by[0] - 20, { size: 13.5, bold: true, align: 'center' });
        D.arrow(ctx, 262, by[1] - 8, 498, by[1] - 8, 7); D.arrow(ctx, 498, by[1] + 8, 262, by[1] + 8, 7); D.text(ctx, 'pH + pOH = pKw = ' + pKw.toFixed(2), 380, by[1] - 20, { size: 13.5, bold: true, align: 'center' });
        D.arrow(ctx, bx[0] - 30, by[0] + 46, bx[0] - 30, by[1] - 46, 7); D.arrow(ctx, bx[0] + 30, by[1] - 46, bx[0] + 30, by[0] + 46, 7); D.text(ctx, 'pH = −log[H₃O⁺]', bx[0] - 40, 222, { size: 12.5, align: 'right' }); D.text(ctx, '[H₃O⁺] = 10^(−pH)', bx[0] + 40, 222, { size: 12.5 });
        D.arrow(ctx, bx[1] - 30, by[0] + 46, bx[1] - 30, by[1] - 46, 7); D.arrow(ctx, bx[1] + 30, by[1] - 46, bx[1] + 30, by[0] + 46, 7); D.text(ctx, 'pOH = −log[OH⁻]', bx[1] - 40, 222, { size: 12.5, align: 'right' }); D.text(ctx, '[OH⁻] = 10^(−pOH)', bx[1] + 40, 222, { size: 12.5 });
        var neutral = pKw / 2, kind = Math.abs(pH - neutral) < 0.03 ? 'neutral: [H₃O⁺] = [OH⁻]' : (pH < neutral ? 'acidic: [H₃O⁺] > [OH⁻]' : 'basic: [H₃O⁺] < [OH⁻]');
        D.text(ctx, 'This solution is ' + kind, 400, 420, { size: 17, bold: true, align: 'center', color: pH < neutral - 0.03 ? C.red : (pH > neutral + 0.03 ? C.blue : C.green) });
        D.text(ctx, 'Neutral water at ' + sim.get('temp') + ' °C has pH ' + neutral.toFixed(2) + '.  [H₃O⁺] is ' + sci(H / OH, 2) + ' times [OH⁻].', 400, 448, { size: 13.5, align: 'center', color: '#51606f' });
        D.text(ctx, 'Decimal places in pH = significant figures in the concentration.', 400, 474, { size: 12.5, align: 'center', color: '#51606f' });
        return;
      }
      var c = CONC[+sim.get('conc')];
      function ice(sp, lab) { var cols = [330, 500, 660], rows = [['I', String(c), '0', '0'], ['C', '−x', '+x', '+x'], ['E', c + ' − x', 'x', 'x']]; y += 14; ctx.fillStyle = '#eef1f5'; ctx.fillRect(x0, y, 740, 24);
        sp.forEach(function (s, i) { D.text(ctx, s, cols[i], y + 17, { size: 14, bold: true, align: 'center' }); }); D.text(ctx, lab, x0 + 8, y + 17, { size: 12.5, color: '#51606f' });
        rows.forEach(function (r) { y += 24; D.text(ctx, r[0], x0 + 60, y + 17, { size: 14, bold: true }); for (var i = 0; i < 3; i++) D.text(ctx, r[i + 1], cols[i], y + 17, { size: 14, align: 'center' }); }); y += 26; }
      if (mode === 'wa' || mode === 'wb') {
        var acid = mode === 'wa', a = ACIDS[+sim.get('acid')], b = BASES[+sim.get('base')], K = acid ? a.Ka : (b.Kb || 1.0e-14 / b.Ka), kn = acid ? 'Ka' : 'Kb', ion = acid ? 'H₃O⁺' : 'OH⁻';
        line('Find the pH of ' + c + ' M ' + (acid ? a.f : b.f) + '.   ' + (acid ? 'Ka = ' + sci(a.Ka) : (b.Kb ? 'Kb = ' + sci(b.Kb) : 'Ka of ' + b.a + ' = ' + sci(b.Ka))), { bold: true, size: 16, gap: 22 });
        line(acid ? a.f + ' + H₂O ⇌ H₃O⁺ + ' + a.b : b.f + ' + H₂O ⇌ ' + b.a + ' + OH⁻', { size: 15 });
        if (!show) { line('1. ' + (!acid && !b.Kb ? 'This is a base. Get Kb from Kw ÷ Ka.' : 'Write the ' + kn + ' expression.'), { gap: 34 }); line('2. Fill in an ICE table with x.'); line('3. Solve for x. Try the shortcut, then check the 5% rule.'); line(acid ? '4. pH = −log x.' : '4. x is [OH⁻]. Find pOH, then pH = 14.00 − pOH.'); line('5. Percent ionized = x ÷ starting concentration × 100.'); return; }
        if (!acid && !b.Kb) line('Kb = Kw ÷ Ka = 1.0 × 10⁻¹⁴ ÷ ' + sci(b.Ka) + ' = ' + sci(K), { color: C.blue, bold: true });
        ice(acid ? [a.f, 'H₃O⁺', a.b] : [b.f, b.a, 'OH⁻'], 'ICE (M)');
        var xa = Math.sqrt(K * c), xe = quad(K, c), pct = xa / c * 100, okA = pct < 5, x = okA ? xa : xe;
        line(kn + ' = x² ÷ (' + c + ' − x) = ' + sci(K));
        line('Shortcut (drop the −x):  x = √(' + sci(K) + ' × ' + c + ') = ' + sci(xa, 3) + ' M');
        line('5% check:  ' + sci(xa, 3) + ' ÷ ' + c + ' × 100 = ' + (pct < 0.1 ? pct.toFixed(2) : pct.toFixed(1)) + '%   ' + (okA ? '✓ under 5%, the shortcut is fine' : '✗ over 5%, solve the quadratic instead'), { color: okA ? C.green : C.red, bold: true });
        if (!okA) line('Quadratic:  x = [−K + √(K² + 4KC)] ÷ 2 = ' + sci(xe, 3) + ' M');
        var pX = -Math.log10(x);
        if (acid) line('[H₃O⁺] = ' + sci(x, 3) + ' M     pH = ' + pX.toFixed(2), { bold: true, size: 16, color: C.red });
        else { line('[OH⁻] = ' + sci(x, 3) + ' M     pOH = ' + pX.toFixed(2)); line('pH = 14.00 − ' + pX.toFixed(2) + ' = ' + (14 - pX).toFixed(2), { bold: true, size: 16, color: C.blue }); }
        line('Percent ionized = ' + (x / c * 100 < 0.1 ? (x / c * 100).toFixed(3) : (x / c * 100).toFixed(1)) + '%' + (okA ? '     (exact quadratic answer: ' + ion + ' = ' + sci(xe, 3) + ' M)' : ''), { size: 13.5, color: '#51606f' });
        if (x < 1e-6) line('Careful: x is close to the 1.0 × 10⁻⁷ M that water makes by itself, so the real pH is a little farther from 7.', { size: 13, color: C.red });
        return;
      }
      // Ka from measured pH
      var ac = ACIDS[+sim.get('acid')], xk = quad(ac.Ka, c), pHm = -Math.log10(xk), xr = Math.pow(10, -(+pHm.toFixed(2))), Kc = xr * xr / (c - xr);
      line('A ' + c + ' M solution of a weak acid HA has pH ' + pHm.toFixed(2) + '. Find Ka.', { bold: true, size: 16, gap: 22 });
      line('HA + H₂O ⇌ H₃O⁺ + A⁻', { size: 15 });
      if (!show) { line('1. Turn the pH into [H₃O⁺]. That is x.', { gap: 34 }); line('2. Fill in an ICE table. Every x is now a known number.'); line('3. Put the E row into Ka = [H₃O⁺][A⁻] ÷ [HA].'); line('Do not drop the −x here: you know x, so use it.', { size: 13, color: '#51606f' }); return; }
      line('x = [H₃O⁺] = 10^(−' + pHm.toFixed(2) + ') = ' + sci(xr, 2) + ' M', { color: C.red, bold: true });
      ice(['HA', 'H₃O⁺', 'A⁻'], 'ICE (M)');
      line('[HA] at equilibrium = ' + c + ' − ' + sci(xr, 2) + ' = ' + sci(c - xr, 3) + ' M');
      line('Ka = x² ÷ (C − x) = (' + sci(xr, 2) + ')² ÷ ' + sci(c - xr, 3));
      line('Ka = ' + sci(Kc, 2), { bold: true, size: 16, color: C.red });
      line('The acid was ' + ac.f + ' (table value ' + sci(ac.Ka) + '). Small differences come from rounding the pH to two decimals.', { size: 13, color: '#51606f', gap: 30 });
    }
  });
})();
