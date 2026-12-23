// TITLE: Bronsted-Lowry Acids and Bases
// Pick an acid and a base. Watch the proton move, label the conjugate pairs, and use the strength chart to decide which side is favored.
(function () {
  'use strict';
  var C = SimKit.colors, D = SimKit.draw;
  // Conjugate pairs, strongest acid first. pKa values at 25 C (measured; strong acids are approximate).
  var P = [
    { a: 'HCl', b: 'Cl⁻', pKa: -7, strong: true }, { a: 'H₂SO₄', b: 'HSO₄⁻', pKa: -3, strong: true }, { a: 'HNO₃', b: 'NO₃⁻', pKa: -1.4, strong: true },
    { a: 'H₃O⁺', b: 'H₂O', pKa: 0 }, { a: 'HSO₄⁻', b: 'SO₄²⁻', pKa: 1.99 }, { a: 'H₃PO₄', b: 'H₂PO₄⁻', pKa: 2.15 }, { a: 'HF', b: 'F⁻', pKa: 3.17 },
    { a: 'CH₃COOH', b: 'CH₃COO⁻', pKa: 4.76 }, { a: 'H₂CO₃', b: 'HCO₃⁻', pKa: 6.35 }, { a: 'H₂PO₄⁻', b: 'HPO₄²⁻', pKa: 7.20 }, { a: 'HCN', b: 'CN⁻', pKa: 9.21 },
    { a: 'NH₄⁺', b: 'NH₃', pKa: 9.25 }, { a: 'HCO₃⁻', b: 'CO₃²⁻', pKa: 10.33 }, { a: 'HPO₄²⁻', b: 'PO₄³⁻', pKa: 12.32 }, { a: 'H₂O', b: 'OH⁻', pKa: 14.00 }
  ];
  function pick(sim) { var i = +sim.get('acid'), j = +sim.get('base'); return { i: i, j: j, A: P[i], B: P[j], logK: P[j].pKa - P[i].pKa }; }
  function kText(lg) { var e = Math.floor(lg), m = Math.pow(10, lg - e); if (Math.abs(lg) < 3) return SimKit.fmt(Math.pow(10, lg), 2); return m.toFixed(1) + ' × 10^' + e; }

  SimKit.create({
    title: 'Brønsted-Lowry Acids and Bases',
    tagline: 'An acid gives away H⁺. A base takes it.',
    tryFirst: 'Pick an acid and a base, then follow the H⁺.',
    dt: 1 / 60, transport: false, clock: false, autoplay: true,
    controls: [
      { id: 'acid', type: 'select', label: 'First reactant', value: '7', options: P.map(function (p, i) { return { value: String(i), label: p.a }; }) },
      { id: 'base', type: 'select', label: 'Second reactant', value: '3', options: P.map(function (p, i) { return { value: String(i), label: p.b }; }) },
      { id: 'labels', type: 'toggle', label: 'Show the labels and the answer', value: false, hint: 'Decide for yourself first, then turn on to check.' },
      { type: 'button', label: 'Random pair', primary: true, onClick: function (sim) { var i, j; do { i = Math.floor(Math.random() * P.length); j = Math.floor(Math.random() * P.length); } while (i === j); sim.set('acid', String(i)); sim.set('base', String(j)); sim.set('labels', false); } }
    ],
    about: {
      model: [
        'Brønsted-Lowry: an acid is a proton (H⁺) donor and a base is a proton acceptor. The reaction moves one H⁺ from the acid to the base.',
        'A conjugate pair is two species that differ by exactly one H⁺. The acid’s conjugate base has one fewer H and a charge one lower. The base’s conjugate acid has one more H and a charge one higher.',
        'The stronger an acid, the weaker its conjugate base. The chart lists acids from strongest (top) to weakest and, beside each, its conjugate base.',
        'Equilibrium favors the side with the weaker acid and the weaker base. The proton ends up mostly on the species that holds it more tightly.',
        'K for the reaction = Ka of the acid on the left divided by Ka of the acid on the right. pKa values are measured values at 25 °C.',
        'Species such as H₂O, HCO₃⁻ and H₂PO₄⁻ are amphoteric: they appear in both lists.'
      ],
      limits: [
        'Only one proton moves per reaction. Acids with several protons give them up one at a time.',
        'pKa values for the strong acids are rough estimates. In water they all act as fully ionized.',
        'H₃O⁺ and H₂O are given pKa 0 and 14, the values that go with Kw = 1.0 × 10⁻¹⁴.',
        'The moving dot is a cartoon of the proton transfer.'
      ],
      tryThis: [
        'React CH₃COOH with H₂O, then HCl with H₂O. Why is one drawn with a double arrow and one with a single arrow?',
        'Use H₂O as the acid with NH₃ as the base. What is water’s conjugate base?',
        'Find a reaction where HCO₃⁻ is the acid and one where it is the base.',
        'Pick any pair with the labels off. Label acid, base, conjugate acid and conjugate base, then check.',
        'Find a pattern: when the acid is above the base’s row on the chart, which side is favored?',
        'Which is the stronger base, F⁻ or CN⁻? How does the chart tell you without any calculation?'
      ]
    },
    init: function (sim) { sim.state.t = 0; },
    update: function (sim) {       // the menus only say which one is the acid once the labels are on
      var show = sim.get('labels'); if (sim.state.lab === show) return; sim.state.lab = show;
      sim.setControl('acid', { label: show ? 'Acid (the H⁺ donor)' : 'First reactant' }); sim.setControl('base', { label: show ? 'Base (the H⁺ acceptor)' : 'Second reactant' });
    },
    step: function (sim, dt) { sim.state.t += dt; },
    draw: function (sim, ctx) {
      var st = sim.state, s = pick(sim), show = sim.get('labels'), xs = [110, 300, 500, 690], y0 = 62, i;
      if (s.i === s.j) { D.text(ctx, 'That base is this acid’s own conjugate base. Pick a different base.', 400, 90, { size: 15, bold: true, align: 'center', color: C.red }); }
      else {
        var sp = [s.A.a, s.B.b, s.A.b, s.B.a], strongFwd = s.logK > 6, cols = [C.red, C.blue, C.red, C.blue];
        for (i = 0; i < 4; i++) { ctx.fillStyle = '#ffffff'; ctx.strokeStyle = show ? cols[i] : '#7b8794'; ctx.lineWidth = 2; D.roundRect(ctx, xs[i] - 70, y0 - 26, 140, 42, 8); ctx.fill(); ctx.stroke(); D.text(ctx, sp[i], xs[i], y0 + 3, { size: 19, bold: true, align: 'center' }); }
        D.text(ctx, '+', (xs[0] + xs[1]) / 2, y0 + 2, { size: 20, bold: true, align: 'center' }); D.text(ctx, '+', (xs[2] + xs[3]) / 2, y0 + 2, { size: 20, bold: true, align: 'center' });
        D.text(ctx, show ? (strongFwd ? '→' : '⇌') : '?', 400, y0 + 4, { size: 26, bold: true, align: 'center' });
        if (show) {
          ['acid', 'base', 'conjugate base', 'conjugate acid'].forEach(function (t, k) { D.text(ctx, t, xs[k], y0 + 34, { size: 13, bold: true, align: 'center', color: cols[k] }); });
          D.text(ctx, 'gives H⁺', xs[0], y0 + 50, { size: 12, align: 'center', color: '#51606f' }); D.text(ctx, 'takes H⁺', xs[1], y0 + 50, { size: 12, align: 'center', color: '#51606f' });
          // brackets for the conjugate pairs
          ctx.strokeStyle = C.red; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(xs[0], y0 - 28); ctx.lineTo(xs[0], y0 - 44); ctx.lineTo(xs[2], y0 - 44); ctx.lineTo(xs[2], y0 - 28); ctx.stroke();
          D.text(ctx, 'conjugate pair', (xs[0] + xs[2]) / 2 - 95, y0 - 48, { size: 11.5, color: C.red, align: 'center' });
          ctx.strokeStyle = C.blue; ctx.beginPath(); ctx.moveTo(xs[1], y0 + 58); ctx.lineTo(xs[1], y0 + 70); ctx.lineTo(xs[3], y0 + 70); ctx.lineTo(xs[3], y0 + 58); ctx.stroke();
          D.text(ctx, 'conjugate pair', (xs[1] + xs[3]) / 2 + 95, y0 + 84, { size: 11.5, color: C.blue, align: 'center' });
          // moving proton
          var u = (st.t % 2.4) / 1.6; if (u <= 1) { var px = xs[0] + 40 + (xs[1] - 40 - xs[0] - 40) * u, py = y0 - 30 - Math.sin(u * Math.PI) * 10; ctx.beginPath(); ctx.arc(px, py, 9, 0, 6.3); ctx.fillStyle = C.orange; ctx.fill(); D.text(ctx, 'H⁺', px, py + 4, { size: 10, bold: true, align: 'center' }); }
          // verdict
          var fav = Math.abs(s.logK) < 0.05 ? 'Neither side is favored (K ≈ 1).' : (s.logK > 0 ? 'Products are favored' + (strongFwd ? ': it goes essentially to completion.' : '.') : 'Reactants are favored' + (s.logK < -6 ? ': almost nothing happens.' : '.'));
          D.text(ctx, 'K = ' + kText(s.logK) + '     ' + fav, 30, 176, { size: 15, bold: true, color: s.logK > 0 ? C.green : C.red });
          var wa = s.logK > 0 ? s.B.a : s.A.a, wb = s.logK > 0 ? s.A.b : s.B.b; D.text(ctx, 'Weaker acid: ' + wa + '   Weaker base: ' + wb + '.   Equilibrium favors the side with the weaker acid and weaker base.', 30, 196, { size: 12.5, color: '#51606f' });
        } else { D.text(ctx, 'Which is the acid? The base? The conjugates? Which side is favored?', 30, 180, { size: 14.5, bold: true }); }
      }
      // strength chart
      var cy = 226, rh = 17.2, ax = 150, bx = 470;
      D.text(ctx, 'ACIDS', ax, cy, { size: 12.5, bold: true, align: 'center', color: C.red }); D.text(ctx, 'pKa', 330, cy, { size: 12.5, bold: true, align: 'center' }); D.text(ctx, 'CONJUGATE BASES', bx, cy, { size: 12.5, bold: true, align: 'center', color: C.blue });
      D.text(ctx, 'strongest acid', 30, cy + rh, { size: 11, color: '#51606f' }); D.text(ctx, 'weakest acid', 30, cy + rh * P.length, { size: 11, color: '#51606f' });
      D.text(ctx, 'weakest base', 560, cy + rh, { size: 11, color: '#51606f' }); D.text(ctx, 'strongest base', 560, cy + rh * P.length, { size: 11, color: '#51606f' });
      P.forEach(function (p, k) { var yy = cy + rh * (k + 1), isA = show && k === s.i, isB = show && k === s.j;
        if (isA) { ctx.fillStyle = '#fde8df'; D.roundRect(ctx, ax - 70, yy - 13, 140, 17, 4); ctx.fill(); } if (isB) { ctx.fillStyle = '#dcebf7'; D.roundRect(ctx, bx - 70, yy - 13, 140, 17, 4); ctx.fill(); }
        D.text(ctx, p.a, ax, yy, { size: 13, align: 'center', bold: isA }); D.text(ctx, p.pKa.toFixed(p.strong ? 0 : 2).replace('-', '−') + (p.strong ? ' (strong)' : ''), 330, yy, { size: 12, align: 'center', color: '#51606f' }); D.text(ctx, p.b, bx, yy, { size: 13, align: 'center', bold: isB }); });
      if (!show) return;
      if (s.i !== s.j) { var ya = cy + rh * (s.i + 1) - 4, yb = cy + rh * (s.j + 1) - 4; ctx.strokeStyle = C.orange; ctx.fillStyle = C.orange; ctx.lineWidth = 2; D.arrow(ctx, ax + 74, ya, bx - 74, yb, 8); }
      D.text(ctx, 'Rule of thumb:', 650, 300, { size: 12.5, bold: true }); D.text(ctx, 'arrow slopes DOWN', 650, 320, { size: 12.5 }); D.text(ctx, '→ products favored', 650, 337, { size: 12.5, color: C.green });
      D.text(ctx, 'arrow slopes UP', 650, 362, { size: 12.5 }); D.text(ctx, '→ reactants favored', 650, 379, { size: 12.5, color: C.red });
    }
  });
})();
