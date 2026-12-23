// TITLE: pH of Acids, Bases and Salts
// Strong and weak acids and bases and their salts in water. pH comes from solving the full charge balance, with no shortcut formulas.
(function () {
  'use strict';
  var C = SimKit.colors, D = SimKit.draw, KW = 1.0e-14, N = 100;

  // kind: sa strong acid, sb strong base, wa weak acid, wb weak base, saltB salt of a weak acid (basic), saltA salt of a weak base (acidic), neutral.
  // acid / base: formulas of the protonated and unprotonated forms. K: Ka of a weak acid or Kb of a weak base (for salts, of the parent).
  var S = {
    hcl: { label: 'Strong acid: hydrochloric acid, HCl', kind: 'sa', ion: 'Cl⁻' },
    hno3: { label: 'Strong acid: nitric acid, HNO₃', kind: 'sa', ion: 'NO₃⁻' },
    hf: { label: 'Weak acid: hydrofluoric acid, HF', kind: 'wa', acid: 'HF', base: 'F⁻', K: 7.2e-4 },
    hno2: { label: 'Weak acid: nitrous acid, HNO₂', kind: 'wa', acid: 'HNO₂', base: 'NO₂⁻', K: 4.0e-4 },
    acetic: { label: 'Weak acid: acetic acid, CH₃COOH', kind: 'wa', acid: 'CH₃COOH', base: 'CH₃COO⁻', K: 1.8e-5 },
    hocl: { label: 'Weak acid: hypochlorous acid, HOCl', kind: 'wa', acid: 'HOCl', base: 'OCl⁻', K: 3.5e-8 },
    hcn: { label: 'Weak acid: hydrocyanic acid, HCN', kind: 'wa', acid: 'HCN', base: 'CN⁻', K: 6.2e-10 },
    custom: { label: 'Weak acid: one you choose (set its pKa)', kind: 'wa', acid: 'HA', base: 'A⁻', K: null },
    naoh: { label: 'Strong base: sodium hydroxide, NaOH', kind: 'sb', ion: 'Na⁺' },
    koh: { label: 'Strong base: potassium hydroxide, KOH', kind: 'sb', ion: 'K⁺' },
    nh3: { label: 'Weak base: ammonia, NH₃', kind: 'wb', acid: 'NH₄⁺', base: 'NH₃', K: 1.8e-5 },
    ch3nh2: { label: 'Weak base: methylamine, CH₃NH₂', kind: 'wb', acid: 'CH₃NH₃⁺', base: 'CH₃NH₂', K: 4.38e-4 },
    nacl: { label: 'Salt: sodium chloride, NaCl', kind: 'neutral', ion: 'Na⁺', ion2: 'Cl⁻' },
    naac: { label: 'Salt: sodium acetate, NaCH₃COO', kind: 'saltB', acid: 'CH₃COOH', base: 'CH₃COO⁻', K: 1.8e-5, ion: 'Na⁺' },
    naf: { label: 'Salt: sodium fluoride, NaF', kind: 'saltB', acid: 'HF', base: 'F⁻', K: 7.2e-4, ion: 'Na⁺' },
    kno2: { label: 'Salt: potassium nitrite, KNO₂', kind: 'saltB', acid: 'HNO₂', base: 'NO₂⁻', K: 4.0e-4, ion: 'K⁺' },
    nacn: { label: 'Salt: sodium cyanide, NaCN', kind: 'saltB', acid: 'HCN', base: 'CN⁻', K: 6.2e-10, ion: 'Na⁺' },
    nh4cl: { label: 'Salt: ammonium chloride, NH₄Cl', kind: 'saltA', acid: 'NH₄⁺', base: 'NH₃', K: 1.8e-5, ion: 'Cl⁻' },
    ch3nh3cl: { label: 'Salt: methylammonium chloride, CH₃NH₃Cl', kind: 'saltA', acid: 'CH₃NH₃⁺', base: 'CH₃NH₂', K: 4.38e-4, ion: 'Cl⁻' }
  };
  var CONC = [0.0001, 0.0002, 0.0005, 0.001, 0.002, 0.005, 0.01, 0.02, 0.05, 0.1, 0.2, 0.5, 1.0];

  function sol(sim) { return S[sim.get('solute')]; }
  function conc(sim) { return CONC[sim.get('c')]; }
  // Ka of the protonated form in this solution's acid family
  function KaOf(sim) { var s = sol(sim); if (!s.acid) return null; var K = s.K === null ? Math.pow(10, -sim.get('pKa')) : s.K; return (s.kind === 'wa' || s.kind === 'saltB') ? K : KW / K; }
  // Everything about the solution at concentration c, from the exact charge balance.
  function solve(sim, c) {
    var s = sol(sim), Ka = KaOf(sim), k = s.kind, strong = k === 'sa' ? -c : k === 'sb' ? c : k === 'saltB' ? c : k === 'saltA' ? -c : 0;
    var z0 = (k === 'wb' || k === 'saltA') ? 1 : 0, r = SimKit.acidBase(strong, Ka ? [{ C: c, Ka: [Ka], z0: z0 }] : []);
    var out = { pH: r.pH, H: r.H, OH: r.OH, acid: Ka ? c * r.weak[0][0] : null, base: Ka ? c * r.weak[0][1] : null, frac: null, approx: null };
    if (k === 'wa' || k === 'saltA') { out.frac = r.weak[0][k === 'wa' ? 1 : 1]; }
    if (k === 'wb' || k === 'saltB') { out.frac = r.weak[0][0]; }
    if (k === 'sa' || k === 'sb') out.frac = 1;
    // the usual classroom shortcut, x = square root of (K times C), for comparison
    if (k === 'wa' || k === 'saltA') out.approx = -Math.log10(Math.sqrt(Ka * c));
    if (k === 'wb' || k === 'saltB') out.approx = 14 + Math.log10(Math.sqrt(KW / Ka * c));
    return out;
  }
  function fracLabel(k) { return k === 'wa' || k === 'sa' || k === 'sb' ? 'Percent ionized' : 'Percent reacted with water'; }   // a strong base comes apart into ions; it does not react with water
  function replot(sim) {
    var pts = [], k = sol(sim).kind, c, g = sim.graph('pct'), i;
    var top = conc(sim) <= 0.01 ? 0.01 : (conc(sim) <= 0.1 ? 0.1 : 1);          // zoom the graph to the range being explored
    if (k !== 'neutral') for (i = 1; i <= 200; i++) { c = i * top / 200; pts.push([c, 100 * solve(sim, c).frac]); }
    g.set('p', pts); g.setLabels({ y: fracLabel(k) + ' (%)', title: fracLabel(k) + ' against concentration' });
    g.setMarkers([{ x: conc(sim), label: SimKit.fmt(conc(sim), 2) + ' M', color: C.black }]);
  }
  function scatter(sim) {
    var st = sim.state, rnd = SimKit.rng(7), i; st.pos = []; st.pos2 = [];
    // a jittered grid keeps picture particles from overlapping
    var cells = []; for (i = 0; i < 260; i++) cells.push(i);
    for (i = cells.length - 1; i > 0; i--) { var j = Math.floor(rnd() * (i + 1)), t = cells[i]; cells[i] = cells[j]; cells[j] = t; }
    function at(n) { var col = n % 20, row = Math.floor(n / 20); return { x: 52 + col * 17.4 + (rnd() - 0.5) * 6, y: 130 + row * 23.5 + (rnd() - 0.5) * 8 }; }
    for (i = 0; i < N; i++) { st.pos.push(at(cells[i])); st.pos2.push(at(cells[N + i])); }
  }

  var COL = { fam: '#E69F00', h: '#D55E00', oh: '#0072B2', ion: '#9aa5b1', ion2: '#c9b6d6' };
  function disc(ctx, x, y, r, fill, mark) {
    ctx.beginPath(); ctx.arc(x, y, r, 0, 2 * Math.PI); ctx.fillStyle = fill; ctx.fill(); ctx.strokeStyle = 'rgba(22,32,43,0.55)'; ctx.lineWidth = 1; ctx.stroke();
    if (mark) D.text(ctx, mark, x, y + 4, { size: 11, bold: true, align: 'center', color: '#ffffff' });
  }
  function protonated(ctx, x, y) { disc(ctx, x, y, 7, COL.fam); disc(ctx, x + 7, y - 5, 3.5, '#ffffff'); }   // family particle carrying its H
  function bare(ctx, x, y) { disc(ctx, x, y, 7, COL.fam); }
  function hydronium(ctx, x, y) { disc(ctx, x, y, 5.5, COL.h, '+'); }
  function hydroxide(ctx, x, y) { disc(ctx, x, y, 5.5, COL.oh, '−'); }
  function spectator(ctx, x, y, c) { disc(ctx, x, y, 4.5, c || COL.ion); }

  SimKit.create({
    title: 'pH of Acids, Bases and Salts',
    tagline: 'Dissolve an acid, base or salt and see what is really in the water.',
    tryFirst: [{ label: 'Strong acid: HCl', set: { solute: 'hcl' } }, { label: 'Strong base: NaOH', set: { solute: 'naoh' } }],
    clock: false, transport: false,
    controls: [
      { id: 'solute', type: 'select', label: 'What is dissolved', value: 'acetic', options: Object.keys(S).map(function (k) { return { value: k, label: S[k].label }; }) },
      { more: true, id: 'pKa', type: 'slider', label: 'pKa of your weak acid', min: 1, max: 12, step: 0.05, value: 5, format: function (v) { return v.toFixed(2); } },
      { id: 'c', type: 'slider', label: 'Concentration', min: 0, max: CONC.length - 1, step: 1, value: 9, format: function (v) { return SimKit.fmt(CONC[v], 2) + ' mol/L'; } },
      { more: true, id: 'short', type: 'toggle', label: 'Also show the pH from the shortcut x = √(K × C)', value: false, hint: 'Compare it with the exact pH. The shortcut assumes very little of the solute reacts.' }
    ],
    readouts: [
      { id: 'pH', label: 'pH', unit: '', fixed: 2 }, { id: 'pOH', label: 'pOH', unit: '', fixed: 2 },
      { id: 'H', label: '[H₃O⁺]', unit: 'mol/L', sig: 3 }, { id: 'OH', label: '[OH⁻]', unit: 'mol/L', sig: 3 },
      { id: 'pct', label: 'Percent ionized', unit: '%' }, { id: 'K', label: 'Ka', unit: '' },
      { id: 'approx', label: 'pH from the shortcut', unit: '', fixed: 2 }
    ],
    graphs: [
      { id: 'pct', title: 'Percent ionized against concentration', xLabel: 'Concentration (mol/L)', yLabel: 'Percent ionized (%)', zeroY: true, yMaxAtLeast: 1, legend: false,
        series: [{ id: 'p', label: 'Percent', color: C.blue }] }
    ],
    table: {
      title: 'Data table',
      columns: [{ id: 's', label: 'Solute' }, { id: 'c', label: 'Concentration', unit: 'mol/L', sig: 2 }, { id: 'pH', label: 'pH', fixed: 2 }, { id: 'H', label: '[H₃O⁺]', unit: 'mol/L', sig: 3 }, { id: 'pct', label: 'Percent ionized or reacted', unit: '%' }],
      record: function (sim) { var r = solve(sim, conc(sim)), s = sol(sim); return { s: s.label.replace(/^[^:]*: /, '').replace(/^.*, /, ''), c: conc(sim), pH: r.pH, H: r.H, pct: r.frac === null ? '—' : SimKit.fmt(100 * r.frac, 3) }; }
    },
    about: {
      model: [
        'The pH is found by solving the charge balance for the solution: total positive charge equals total negative charge, using Ka or Kb and Kw. No shortcut is used, so very dilute and fairly strong cases are handled correctly too.',
        'Strong acids, strong bases and the ions Na⁺, K⁺, Cl⁻ and NO₃⁻ are treated as fully ionized and as not reacting with water.',
        'Values used at 25 °C: Kw = 1.0 × 10⁻¹⁴. Ka: HF 7.2 × 10⁻⁴, HNO₂ 4.0 × 10⁻⁴, CH₃COOH 1.8 × 10⁻⁵, HOCl 3.5 × 10⁻⁸, HCN 6.2 × 10⁻¹⁰. Kb: NH₃ 1.8 × 10⁻⁵, CH₃NH₂ 4.38 × 10⁻⁴. Textbooks differ slightly on some of these.',
        'For a salt, the Ka or Kb of its reacting ion is Kw divided by the Kb or Ka of its parent.',
        'The picture shows 100 solute particles. The number drawn as reacted is the true percentage, rounded to a whole particle.'
      ],
      limits: [
        'Concentrations are used in place of activities, as in most school and first-year calculations. Real pH values differ a little, most of all at 1 mol/L.',
        'Water molecules are not drawn. In a real solution there are hundreds of them for every solute particle.',
        'H₃O⁺ and OH⁻ that come from water alone (10⁻⁷ mol/L) are far too few to appear in a picture of 100 particles.',
        'Particles are drawn as simple discs, not as real shapes, and they do not move.'
      ],
      tryThis: [
        'Compare 0.10 mol/L hydrochloric acid with 0.10 mol/L acetic acid. Same concentration: why is the pH different?',
        'Dilute acetic acid step by step. What happens to the pH? What happens to the percent ionized?',
        'Put the weak acids in order of strength at the same concentration. How does the order compare with their Ka values?',
        'Predict whether each salt gives an acidic, basic or neutral solution, then check.',
        'Turn on the shortcut. For which acids and concentrations does it differ from the exact pH by more than 0.02?',
        'Choose your own weak acid. What pKa gives 50% ionized at 0.0010 mol/L?'
      ]
    },
    footer: 'A model, not a measurement. Runs on this computer only. Nothing is sent anywhere.',

    init: function (sim) { scatter(sim); replot(sim); },
    onControl: function (sim) { replot(sim); },

    update: function (sim) {
      var s = sol(sim), k = s.kind, r = solve(sim, conc(sim)), Ka = KaOf(sim);
      sim.show('pKa', sim.get('solute') === 'custom');
      sim.readout('pH', r.pH); sim.readout('pOH', 14 - r.pH); sim.readout('H', r.H); sim.readout('OH', r.OH);
      sim.readoutLabel('pct', fracLabel(k)); sim.readout('pct', r.frac === null ? '—' : (r.frac > 0.9995 ? '100' : SimKit.fmt(100 * r.frac, 3)));
      var acidic = k === 'wa' || k === 'saltA';
      sim.showReadout('K', !!Ka);
      if (Ka) { sim.readoutLabel('K', acidic ? 'Ka of ' + s.acid : 'Kb of ' + s.base); sim.readout('K', SimKit.fmt(acidic ? Ka : KW / Ka, 2)); }
      sim.show('short', r.approx !== null); sim.showReadout('approx', r.approx !== null && sim.get('short'));
      if (r.approx !== null) sim.readout('approx', r.approx);
    },

    draw: function (sim, ctx) {
      var st = sim.state, s = sol(sim), k = s.kind, c = conc(sim), r = solve(sim, c), i, p, q;
      var nReact = r.frac === null ? 0 : Math.round(N * r.frac);
      // ---- beaker
      var bx = 34, by = 70, bw = 372, bh = 380;
      ctx.fillStyle = 'rgba(160,205,240,0.28)'; ctx.fillRect(bx, by + 40, bw, bh - 40);
      ctx.strokeStyle = '#16202b'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(bx, by); ctx.lineTo(bx, by + bh); ctx.lineTo(bx + bw, by + bh); ctx.lineTo(bx + bw, by); ctx.stroke();
      ctx.strokeStyle = 'rgba(0,114,178,0.5)'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(bx, by + 40); ctx.lineTo(bx + bw, by + 40); ctx.stroke();
      for (i = 0; i < N; i++) {
        p = st.pos[i]; q = st.pos2[i]; var reacted = i < nReact;
        if (k === 'sa') { spectator(ctx, p.x, p.y); hydronium(ctx, q.x, q.y); }
        else if (k === 'sb') { spectator(ctx, p.x, p.y); hydroxide(ctx, q.x, q.y); }
        else if (k === 'neutral') { spectator(ctx, p.x, p.y); spectator(ctx, q.x, q.y, COL.ion2); }
        else if (k === 'wa') { if (reacted) { bare(ctx, p.x, p.y); hydronium(ctx, q.x, q.y); } else protonated(ctx, p.x, p.y); }
        else if (k === 'wb') { if (reacted) { protonated(ctx, p.x, p.y); hydroxide(ctx, q.x, q.y); } else bare(ctx, p.x, p.y); }
        else if (k === 'saltB') { if (reacted) { protonated(ctx, p.x, p.y); hydroxide(ctx, q.x, q.y); } else { bare(ctx, p.x, p.y); } spectator(ctx, q.x + (reacted ? 12 : 0), q.y + (reacted ? 9 : 0)); }
        else if (k === 'saltA') { if (reacted) { bare(ctx, p.x, p.y); hydronium(ctx, q.x, q.y); } else { protonated(ctx, p.x, p.y); } spectator(ctx, q.x + (reacted ? 12 : 0), q.y + (reacted ? 9 : 0)); }
      }
      // caption and key
      var cap = k === 'neutral' ? 'Neither ion reacts with water.' : (k === 'sa' || k === 'sb') ? 'All 100 of 100 solute particles are ionized.' :
        (nReact === 0 ? 'Fewer than 1 in 200 has reacted: too few to show here.' : nReact + ' of 100 solute particles ' + (nReact === 1 ? 'has' : 'have') + ' reacted with water.');
      D.text(ctx, cap, bx, 28, { size: 15, bold: true });
      D.text(ctx, 'Water molecules are not drawn.', bx, 48, { size: 13, color: '#51606f' });
      var kx = bx, ky = 476;
      function key(fn, label) { fn(ctx, kx + 8, ky - 4); D.text(ctx, label, kx + 22, ky, { size: 12.5 }); ctx.font = '12.5px ' + (SimKit._font || 'sans-serif'); kx += 34 + ctx.measureText(label).width; }
      if (s.acid) { key(protonated, s.acid); key(bare, s.base); }
      if (k === 'sa' || k === 'wa' || k === 'saltA') key(hydronium, 'H₃O⁺');
      if (k === 'sb' || k === 'wb' || k === 'saltB') key(hydroxide, 'OH⁻');
      if (s.ion) key(spectator, s.ion);
      if (s.ion2) key(function (cx, x, y) { spectator(cx, x, y, COL.ion2); }, s.ion2);

      // ---- pH scale
      var sx = 440, sw = 330, sy = 78;
      D.text(ctx, 'pH scale', sx, 28, { size: 15, bold: true });
      var grad = ctx.createLinearGradient(sx, 0, sx + sw, 0); grad.addColorStop(0, '#d9534a'); grad.addColorStop(0.5, '#e9edf1'); grad.addColorStop(1, '#3f79c9');
      ctx.fillStyle = grad; ctx.fillRect(sx, sy, sw, 20); ctx.strokeStyle = '#16202b'; ctx.lineWidth = 1; ctx.strokeRect(sx + 0.5, sy + 0.5, sw - 1, 19);
      for (i = 0; i <= 14; i++) { var tx = sx + sw * i / 14; ctx.beginPath(); ctx.moveTo(tx, sy + 20); ctx.lineTo(tx, sy + 25); ctx.stroke(); if (i % 2 === 0) D.text(ctx, String(i), tx, sy + 38, { size: 12, align: 'center', color: '#51606f' }); }
      var mxp = sx + sw * SimKit.clamp(r.pH, 0, 14) / 14;
      ctx.fillStyle = '#16202b'; ctx.beginPath(); ctx.moveTo(mxp, sy - 2); ctx.lineTo(mxp - 7, sy - 14); ctx.lineTo(mxp + 7, sy - 14); ctx.closePath(); ctx.fill();
      D.text(ctx, 'pH ' + SimKit.fixed(r.pH, 2), SimKit.clamp(mxp, sx + 30, sx + sw - 30), sy - 18, { size: 14, bold: true, align: 'center' });
      D.text(ctx, r.pH < 6.95 ? 'acidic' : (r.pH > 7.05 ? 'basic' : 'neutral'), sx + sw, 28, { size: 14, align: 'right', color: '#51606f' });

      // ---- concentrations on a powers-of-ten scale
      var gx = 440, gw = 330, gy = 172;
      D.text(ctx, 'Concentrations in the solution (mol/L)', gx, gy - 12, { size: 15, bold: true });
      var rows = [['H₃O⁺', r.H, COL.h], ['OH⁻', r.OH, COL.oh]];
      if (s.acid) { rows.push([s.acid, r.acid, COL.fam]); rows.push([s.base, r.base, '#f3cf80']); }
      if (s.ion) rows.push([s.ion, c, COL.ion]); if (s.ion2) rows.push([s.ion2, c, COL.ion2]);
      var rh = 46, bx0 = gx, x14 = function (v) { return bx0 + gw * SimKit.clamp((Math.log10(v) + 14) / 14, 0, 1); };
      for (i = 0; i <= 14; i += 2) { var lx = bx0 + gw * i / 14; ctx.strokeStyle = '#e3e7ec'; ctx.beginPath(); ctx.moveTo(lx, gy); ctx.lineTo(lx, gy + rows.length * rh); ctx.stroke();
        D.text(ctx, i === 14 ? '1' : '10' + String(i - 14).replace('-', '⁻').replace(/\d/g, function (d) { return '⁰¹²³⁴⁵⁶⁷⁸⁹'.charAt(+d); }), lx, gy + rows.length * rh + 15, { size: 11, align: 'center', color: '#51606f' }); }
      rows.forEach(function (row, n) {
        var yy = gy + n * rh;
        D.text(ctx, row[0], gx, yy + 15, { size: 13, bold: true }); D.text(ctx, SimKit.fmt(row[1], 3), gx + gw, yy + 15, { size: 13, align: 'right' });
        ctx.fillStyle = row[2]; ctx.fillRect(bx0, yy + 21, Math.max(1, x14(row[1]) - bx0), 14);
      });
    }
  });
})();
