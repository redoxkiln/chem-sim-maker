// TITLE: Buffers
// Make a buffer from a weak acid and its conjugate base, add strong acid or base, and compare with pure water. pH from the full charge balance.
(function () {
  'use strict';
  var C = SimKit.colors, D = SimKit.draw, V = 0.100;      // liters of solution in each beaker

  // Ka: every acid constant of the family. z0: charge of the fully protonated form. at: which form (0 = fully protonated) is the buffer's acid.
  var PAIRS = {
    acetic: { label: 'Acetic acid and acetate', acid: 'CH₃COOH', base: 'CH₃COO⁻', Ka: [1.8e-5], z0: 0, at: 0 },
    hf: { label: 'Hydrofluoric acid and fluoride', acid: 'HF', base: 'F⁻', Ka: [7.2e-4], z0: 0, at: 0 },
    phosphate: { label: 'Dihydrogen phosphate and hydrogen phosphate', acid: 'H₂PO₄⁻', base: 'HPO₄²⁻', Ka: [7.5e-3, 6.2e-8, 4.8e-13], z0: 0, at: 1 },
    hocl: { label: 'Hypochlorous acid and hypochlorite', acid: 'HOCl', base: 'OCl⁻', Ka: [3.5e-8], z0: 0, at: 0 },
    ammonium: { label: 'Ammonium and ammonia', acid: 'NH₄⁺', base: 'NH₃', Ka: [1.0e-14 / 1.8e-5], z0: 1, at: 0 },
    carbonate: { label: 'Hydrogen carbonate and carbonate', acid: 'HCO₃⁻', base: 'CO₃²⁻', Ka: [4.3e-7, 5.6e-11], z0: 0, at: 1 }
  };
  function pair(sim) { return PAIRS[sim.get('pair')]; }
  function pKa(p) { return -Math.log10(p.Ka[p.at]); }
  // x = moles of strong base added (negative for strong acid). Returns exact pH and the moles of each form.
  function buffer(sim, x) {
    var p = pair(sim), nHA = sim.get('ha') * V, nA = sim.get('a') * V, zHA = p.z0 - p.at;
    // counter-ions that came with the starting chemicals (Na+ or Cl-) balance their charge; NaOH adds Na+, HCl adds Cl-
    var strong = (-(zHA * nHA + (zHA - 1) * nA) + x) / V, total = (nHA + nA) / V;
    var r = SimKit.acidBase(strong, total > 0 ? [{ C: total, Ka: p.Ka, z0: p.z0 }] : []);
    return { pH: r.pH, nHA: total > 0 ? r.weak[0][p.at] * total * V : 0, nA: total > 0 ? r.weak[0][p.at + 1] * total * V : 0 };
  }
  function water(x) { return SimKit.acidBase(x / V, []).pH; }
  // Henderson-Hasselbalch after the strong acid or base has reacted completely. null when one partner is used up.
  function hh(sim, x) { var p = pair(sim), nHA = sim.get('ha') * V - x, nA = sim.get('a') * V + x; return (nHA > 1e-9 && nA > 1e-9) ? pKa(p) + Math.log10(nA / nHA) : null; }
  function added(sim) { return sim.get('x') / 1000; }
  function addedText(v) { return v === 0 ? 'nothing yet' : (v < 0 ? SimKit.fmt(-v, 3) + ' mmol HCl' : SimKit.fmt(v, 3) + ' mmol NaOH'); }
  function replot(sim) {
    var b = [], w = [], x, g = sim.graph('curve');
    for (x = -60; x <= 60.001; x += 0.5) { b.push([x, buffer(sim, x / 1000).pH]); w.push([x, water(x / 1000)]); }
    g.set('buf', b); g.set('wat', w); g.setMarkers([{ x: sim.get('x'), label: '', color: C.black }]);
  }
  var UI = [[0, 200, 30, 30], [2, 228, 87, 46], [4, 242, 158, 46], [6, 233, 212, 42], [7, 92, 184, 92], [8, 42, 157, 143], [10, 42, 111, 219], [12, 91, 63, 184], [14, 74, 42, 138]];
  function shade(pH) {
    pH = SimKit.clamp(pH, 0, 14); for (var i = 1; i < UI.length; i++) if (pH <= UI[i][0]) { var a = UI[i - 1], b = UI[i], u = (pH - a[0]) / (b[0] - a[0]);
      return 'rgba(' + [1, 2, 3].map(function (k) { return Math.round(a[k] + (b[k] - a[k]) * u); }).join(',') + ',0.62)'; }
  }

  SimKit.create({
    title: 'Buffers',
    tagline: 'Add strong acid or base. Which holds its pH: the buffer or plain water?',
    tryFirst: 'Slide the amount of strong acid or base and compare the two beakers.',
    clock: false, transport: false,
    controls: [
      { id: 'pair', type: 'select', label: 'Buffer pair', value: 'acetic', options: Object.keys(PAIRS).map(function (k) { return { value: k, label: PAIRS[k].label }; }) },
      { id: 'ha', type: 'slider', label: 'Weak acid at the start', min: 0, max: 1, step: 0.05, value: 0.5, format: function (v) { return v.toFixed(2) + ' mol/L'; } },
      { id: 'a', type: 'slider', label: 'Conjugate base at the start', min: 0, max: 1, step: 0.05, value: 0.5, format: function (v) { return v.toFixed(2) + ' mol/L'; } },
      { type: 'heading', label: 'Add to both beakers' },
      { id: 'x', type: 'slider', label: 'Strong acid or base added', min: -60, max: 60, step: 0.5, value: 0, format: addedText, hint: 'Slide left to add hydrochloric acid, right to add sodium hydroxide.' },
      { type: 'button', label: 'Back to nothing added', onClick: function (sim) { sim.set('x', 0); replot(sim); } }
    ],
    readouts: [
      { id: 'pH', label: 'pH of the buffer', unit: '', fixed: 2 }, { id: 'dpH', label: 'Change from its starting pH', unit: '' },
      { id: 'wat', label: 'pH of the water', unit: '', fixed: 2 }, { id: 'hh', label: 'Henderson-Hasselbalch pH', unit: '' },
      { id: 'ratio', label: 'Ratio base : acid', unit: '' }, { id: 'pKa', label: 'pKa of the weak acid', unit: '', fixed: 2 }
    ],
    graphs: [
      { id: 'curve', title: 'pH against amount added', xLabel: 'Added (mmol): strong acid to the left of 0, strong base to the right', yLabel: 'pH', xMin: -60, xMax: 60, yMin: 0, yMax: 14, height: 280, zeroX: false,
        series: [{ id: 'buf', label: 'Buffer', color: C.blue }, { id: 'wat', label: 'Pure water', color: C.red, style: 'dashed' }] }
    ],
    table: {
      title: 'Data table',
      columns: [{ id: 'add', label: 'Added' }, { id: 'pH', label: 'pH of buffer', fixed: 2 }, { id: 'hh', label: 'Henderson-Hasselbalch pH' }, { id: 'acid', label: 'Weak acid', unit: 'mmol', fixed: 2 }, { id: 'base', label: 'Conjugate base', unit: 'mmol', fixed: 2 }, { id: 'wat', label: 'pH of water', fixed: 2 }],
      record: function (sim) { var x = added(sim), b = buffer(sim, x), h = hh(sim, x); return { add: addedText(sim.get('x')), pH: b.pH, hh: h === null ? 'does not apply' : SimKit.fixed(h, 2), acid: b.nHA * 1000, base: b.nA * 1000, wat: water(x) }; }
    },
    about: {
      model: [
        'Each beaker holds 100.0 mL. One holds the buffer you make, the other pure water. The same amount of strong acid or strong base goes into both.',
        'The pH is found by solving the charge balance for the whole mixture with Ka and Kw. No shortcut is used, so the answer stays right even after the buffer is used up.',
        'The Henderson-Hasselbalch box shows pH = pKa + log(base / acid), using the moles left after the strong acid or base has reacted completely. Compare it with the exact pH.',
        'Values used at 25 °C: Kw = 1.0 × 10⁻¹⁴. Ka: acetic acid 1.8 × 10⁻⁵, HF 7.2 × 10⁻⁴, HOCl 3.5 × 10⁻⁸, phosphoric acid 7.5 × 10⁻³, 6.2 × 10⁻⁸, 4.8 × 10⁻¹³, carbonic acid 4.3 × 10⁻⁷, 5.6 × 10⁻¹¹. Kb of ammonia 1.8 × 10⁻⁵.',
        'The beaker colors are those of universal indicator at that pH.'
      ],
      limits: [
        'The strong acid and base are added as tiny volumes of concentrated solution, so the change in volume is ignored.',
        'Concentrations are used in place of activities. Real buffers at these concentrations read a little differently on a pH meter.',
        'Temperature is fixed at 25 °C.',
        'Carbonate buffers in open air slowly lose or gain carbon dioxide. That is not modeled.'
      ],
      tryThis: [
        'Add 5 mmol of strong acid. How much does the pH of the buffer change? How much does the water change?',
        'Keep adding acid. At what amount does the buffer stop working? Compare that with the moles of conjugate base you started with.',
        'Make two buffers with the same ratio but different concentrations (0.10 and 0.10, then 1.00 and 1.00). Which resists change better? This is buffer capacity.',
        'Set acid and base equal. Compare the pH with pKa. Then make the base ten times the acid.',
        'Which pair would you choose for a buffer at pH 7.4? At pH 9?',
        'Set the conjugate base to zero. Is a weak acid alone a buffer? Now add strong base and watch one form.'
      ]
    },
    footer: 'A model, not a measurement. Runs on this computer only. Nothing is sent anywhere.',

    init: function (sim) { replot(sim); },
    onControl: function (sim) { replot(sim); },

    update: function (sim) {
      var x = added(sim), b = buffer(sim, x), b0 = buffer(sim, 0), h = hh(sim, x), d = b.pH - b0.pH;
      sim.readout('pH', b.pH); sim.readout('wat', water(x)); sim.readout('pKa', pKa(pair(sim)));
      sim.readout('dpH', (d >= 0 ? '+' : '−') + Math.abs(d).toFixed(2));
      sim.readout('hh', h === null ? 'does not apply' : SimKit.fixed(h, 2));
      sim.readout('ratio', b.nHA > 1e-12 ? SimKit.fmt(b.nA / b.nHA, 3) : '—');
    },

    draw: function (sim, ctx) {
      var p = pair(sim), x = added(sim), b = buffer(sim, x), pw = water(x), i;
      function beaker(bx, title, sub, pH) {
        var by = 96, bw = 170, bh = 210;
        ctx.fillStyle = '#ffffff'; ctx.fillRect(bx, by + 50, bw, bh - 50); ctx.fillStyle = shade(pH); ctx.fillRect(bx, by + 50, bw, bh - 50);
        ctx.strokeStyle = '#16202b'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(bx - 4, by); ctx.lineTo(bx, by + 6); ctx.lineTo(bx, by + bh); ctx.lineTo(bx + bw, by + bh); ctx.lineTo(bx + bw, by + 6); ctx.lineTo(bx + bw + 4, by); ctx.stroke();
        D.text(ctx, title, bx + bw / 2, 44, { size: 17, bold: true, align: 'center' });
        D.text(ctx, sub, bx + bw / 2, 64, { size: 13, align: 'center', color: '#51606f' });
        ctx.fillStyle = '#16202b'; D.roundRect(ctx, bx + 25, by + 100, 120, 56, 8); ctx.fill();
        D.text(ctx, 'pH ' + SimKit.fixed(pH, 2), bx + 85, by + 138, { size: 26, bold: true, align: 'center', color: '#9fe870' });
        D.text(ctx, '100.0 mL', bx + bw / 2, by + bh + 20, { size: 13, align: 'center', color: '#51606f' });
      }
      beaker(36, 'Buffer', p.acid + ' and ' + p.base, b.pH);
      beaker(246, 'Pure water', 'no buffer', pw);
      // what was added
      var v = sim.get('x');
      D.text(ctx, 'Added to each beaker: ' + addedText(v), 36, 372, { size: 15, bold: true });
      var eq = v === 0 ? 'Slide the control to add strong acid or strong base.' : (v < 0 ? 'In the buffer: H₃O⁺ + ' + p.base + ' → ' + p.acid + ' + H₂O' : 'In the buffer: OH⁻ + ' + p.acid + ' → ' + p.base + ' + H₂O');
      D.text(ctx, eq, 36, 396, { size: 14 });
      var nHA0 = sim.get('ha') * V * 1000, nA0 = sim.get('a') * V * 1000, cap = v < 0 ? nA0 : nHA0, used = Math.abs(v) >= cap - 1e-9, nearly = !used && Math.abs(v) >= 0.8 * cap;
      if (v !== 0) D.text(ctx, used ? 'The buffer is used up: nothing is left to react with more ' + (v < 0 ? 'acid.' : 'base.') : nearly ? 'The buffer is nearly used up, so the pH is starting to move quickly.' : 'The strong ' + (v < 0 ? 'acid' : 'base') + ' is turned into a weak one, so the pH barely moves.', 36, 418, { size: 14, color: used || nearly ? C.red : '#51606f' });
      D.text(ctx, 'This buffer can absorb up to ' + SimKit.fmt(nA0, 3) + ' mmol of strong acid or ' + SimKit.fmt(nHA0, 3) + ' mmol of strong base.', 36, 452, { size: 13, color: '#51606f' });
      D.text(ctx, 'Colors: universal indicator.', 36, 472, { size: 13, color: '#51606f' });

      // amounts of the two partners
      var gx = 500, gy0 = 306, gtop = 96, max = Math.max(20, 1.15 * (nHA0 + nA0)), bwid = 84;
      D.text(ctx, 'In the buffer (mmol)', gx - 30, 44, { size: 17, bold: true });
      D.text(ctx, 'weak acid and its conjugate base', gx - 30, 64, { size: 13, color: '#51606f' });
      ctx.strokeStyle = '#51606f'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(gx, gtop - 8); ctx.lineTo(gx, gy0); ctx.lineTo(gx + 270, gy0); ctx.stroke();
      SimKit.niceTicks(0, max, 5).ticks.forEach(function (t) { var ty = gy0 - (gy0 - gtop) * t / max; if (ty < gtop - 8) return;
        ctx.strokeStyle = '#e3e7ec'; ctx.beginPath(); ctx.moveTo(gx, ty); ctx.lineTo(gx + 270, ty); ctx.stroke(); D.text(ctx, String(t), gx - 6, ty + 4, { size: 12, align: 'right', color: '#51606f' }); });
      [[p.acid, b.nHA * 1000, nHA0, C.orange, 30], [p.base, b.nA * 1000, nA0, C.blue, 156]].forEach(function (r) {
        var h = (gy0 - gtop) * r[1] / max, h0 = (gy0 - gtop) * r[2] / max, xx = gx + r[4];
        ctx.fillStyle = r[3]; ctx.fillRect(xx, gy0 - h, bwid, h);
        ctx.setLineDash([5, 4]); ctx.strokeStyle = '#16202b'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(xx - 8, gy0 - h0); ctx.lineTo(xx + bwid + 8, gy0 - h0); ctx.stroke(); ctx.setLineDash([]);
        D.text(ctx, SimKit.fmt(r[1], 3), xx + bwid / 2, gy0 - Math.max(h, 0) - 6, { size: 14, bold: true, align: 'center' });
        D.text(ctx, r[0], xx + bwid / 2, gy0 + 20, { size: 14, bold: true, align: 'center' });
      });
      ctx.setLineDash([5, 4]); ctx.strokeStyle = '#16202b'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(gx - 30, gy0 + 44); ctx.lineTo(gx - 4, gy0 + 44); ctx.stroke(); ctx.setLineDash([]);
      D.text(ctx, 'amount at the start', gx + 4, gy0 + 48, { size: 12.5, color: '#51606f' });
    }
  });
})();
