// TITLE: Acid-Base Titration
// A burette, a flask and a pH meter. pH is found by solving the full charge balance at every point of the titration.
(function () {
  'use strict';
  var C = SimKit.colors, D = SimKit.draw;
  var KW = 1.0e-14, VA = 25.0, BURETTE = 50.0;

  // Each titration: what is in the flask, what is in the burette, and the chemistry needed for the charge balance.
  //   Ka: acid constants of the weak acid family in the flask (none for a strong acid or base)
  //   z0: charge of the fully protonated form;  ions: charge per mole of flask ions that never react (Na+ = +1, Cl- = -1)
  //   titrant: +1 for sodium hydroxide (adds Na+), -1 for hydrochloric acid (adds Cl-)
  var SYSTEMS = {
    strong: { label: 'Hydrochloric acid with sodium hydroxide', analyte: 'HCl', titrant: 'NaOH', ions: -1, sign: 1, kind: 'strong acid, strong base' },
    weakAcid: { label: 'Acetic acid with sodium hydroxide', analyte: 'CH₃COOH', titrant: 'NaOH', Ka: [1.8e-5], z0: 0, ions: 0, sign: 1 },
    hf: { label: 'Hydrofluoric acid with sodium hydroxide', analyte: 'HF', titrant: 'NaOH', Ka: [7.2e-4], z0: 0, ions: 0, sign: 1 },
    hocl: { label: 'Hypochlorous acid with sodium hydroxide', analyte: 'HOCl', titrant: 'NaOH', Ka: [3.5e-8], z0: 0, ions: 0, sign: 1 },
    custom: { label: 'A weak acid you choose (set its pKa) with sodium hydroxide', analyte: 'HA', titrant: 'NaOH', Ka: null, z0: 0, ions: 0, sign: 1 },
    h3po4: { label: 'Phosphoric acid (three protons) with sodium hydroxide', analyte: 'H₃PO₄', titrant: 'NaOH', Ka: [7.5e-3, 6.2e-8, 4.8e-13], z0: 0, ions: 0, sign: 1 },
    strongBase: { label: 'Sodium hydroxide with hydrochloric acid', analyte: 'NaOH', titrant: 'HCl', ions: 1, sign: -1 },
    weakBase: { label: 'Ammonia with hydrochloric acid', analyte: 'NH₃', titrant: 'HCl', Ka: [1.0e-14 / 1.8e-5], z0: 1, ions: 0, sign: -1 },
    carbonate: { label: 'Sodium carbonate with hydrochloric acid', analyte: 'Na₂CO₃', titrant: 'HCl', Ka: [4.3e-7, 5.6e-11], z0: 0, ions: 2, sign: -1 }
  };
  var INDICATORS = {
    none: { label: 'No indicator' },
    phph: { label: 'Phenolphthalein (changes pH 8.2 to 10.0)', lo: 8.2, hi: 10.0, stops: [[255, 255, 255, 0.0], [240, 120, 190, 0.45], [226, 50, 150, 0.8]] },
    btb: { label: 'Bromothymol blue (changes pH 6.0 to 7.6)', lo: 6.0, hi: 7.6, stops: [[236, 204, 40, 0.75], [70, 170, 90, 0.75], [35, 95, 200, 0.75]] },
    tph: { label: 'Thymolphthalein (changes pH 9.3 to 10.5)', lo: 9.3, hi: 10.5, stops: [[255, 255, 255, 0.0], [120, 160, 230, 0.45], [40, 90, 210, 0.8]] },
    mr: { label: 'Methyl red (changes pH 4.4 to 6.2)', lo: 4.4, hi: 6.2, stops: [[214, 50, 60, 0.75], [236, 140, 50, 0.75], [242, 204, 50, 0.75]] },
    bcg: { label: 'Bromocresol green (changes pH 3.8 to 5.4)', lo: 3.8, hi: 5.4, stops: [[236, 204, 40, 0.75], [90, 175, 110, 0.75], [35, 105, 200, 0.75]] },
    mo: { label: 'Methyl orange (changes pH 3.1 to 4.4)', lo: 3.1, hi: 4.4, stops: [[214, 60, 45, 0.75], [236, 140, 45, 0.75], [242, 196, 50, 0.75]] }
  };

  // pH of the mixture: solve (positive charges) = (negative charges) for [H+]. No shortcuts or approximations.
  function pHof(sysKey, Ca, Ct, Vt, pKa) {
    var sys = SYSTEMS[sysKey], V = VA + Vt, a = Ca * VA / V, t = Ct * Vt / V;
    var Ka = sysKey === 'custom' ? [Math.pow(10, -pKa)] : sys.Ka;
    return SimKit.acidBase(sys.ions * a + sys.sign * t, Ka ? [{ C: a, Ka: Ka, z0: sys.z0 }] : []).pH;
  }
  function colorAt(indKey, pH) {
    var ind = INDICATORS[indKey]; if (!ind.stops) return [220, 235, 250, 0.35];
    var u = SimKit.clamp((pH - ind.lo) / (ind.hi - ind.lo), 0, 1) * 2, i = u < 1 ? 0 : 1, s = ind.stops, w = u - i;
    return [0, 1, 2, 3].map(function (k) { return s[i][k] + (s[i + 1][k] - s[i][k]) * w; });
  }
  function rgba(c) { return 'rgba(' + Math.round(c[0]) + ',' + Math.round(c[1]) + ',' + Math.round(c[2]) + ',' + c[3].toFixed(2) + ')'; }
  function Ca(sim) { return sim.state.mystery !== null ? sim.state.mystery : sim.get('Ca'); }
  function pHnow(sim) { return pHof(sim.get('sys'), Ca(sim), sim.get('Ct'), sim.state.added, sim.get('pKa')); }

  function add(sim, mL) {
    var st = sim.state, room = st.left;
    if (room <= 1e-9) { sim.message('The burette is empty. Refill it and read the new starting volume.'); if (!st.dryLogged) { st.dryLogged = true; sim.log('The burette ran dry at ' + st.added.toFixed(2) + ' mL added. Refill it and record a new initial reading.'); } return; }
    var take = Math.min(mL, room); if (mL > room + 1e-9 && !st.dryLogged) { st.dryLogged = true; sim.log('The burette ran out partway through an addition: only ' + take.toFixed(2) + ' of ' + mL.toFixed(2) + ' mL went in.'); }
    st.added = Math.round((st.added + take) * 1000) / 1000; st.left = Math.round((st.left - take) * 1000) / 1000;
    st.dropT = 0.35;
    plotPoint(sim);
  }
  function plotPoint(sim) {
    var st = sim.state, pH = pHnow(sim), ind = INDICATORS[sim.get('ind')];
    if (ind && ind.stops && st.added > 0 && !st.colourLogged) { var mid = (ind.lo + ind.hi) / 2; if ((st.pH0 - mid) * (pH - mid) <= 0) { st.colourLogged = true; sim.log('Indicator (' + ind.label + ') changed colour at ' + st.added.toFixed(2) + ' mL added, burette reading ' + reading(st).toFixed(2) + ' mL.', 'info'); } }
    if (st.pH0 === undefined) st.pH0 = pH;
    sim.graph('curve').add('pts', st.added, pH);
    if (st.added - st.lastRow >= 0.0499 || st.lastRow < 0) { sim.addRow({ V: st.added, pH: pH }); st.lastRow = st.added; }
  }
  function reading(st) { return st.v0 + (st.added - st.refillAt); }
  function refill(sim) {
    var st = sim.state;
    if (st.left > BURETTE - st.v0 - 0.3) { sim.message('The burette is still full.'); return; }
    var before = reading(st); st.v0 = Math.round((0.10 + Math.random() * 1.4) * 100) / 100; st.refillAt = st.added; st.left = BURETTE - st.v0; st.dryLogged = false;
    sim.log('Burette refilled. Reading before refilling: ' + before.toFixed(2) + ' mL. New initial reading: ' + st.v0.toFixed(2) + ' mL. Total added so far: ' + st.added.toFixed(2) + ' mL.', 'info');
    sim.message('Refilled. Read the new starting volume: ' + st.v0.toFixed(2) + ' mL. Add the two volumes when you work out the total.');
  }
  function wholeCurve(sim) {
    var pts = [], show = sim.get('whole');
    if (show) for (var v = 0; v <= 2 * BURETTE + 1e-9; v += 0.05) pts.push([v, pHof(sim.get('sys'), Ca(sim), sim.get('Ct'), v, sim.get('pKa'))]);
    sim.graph('curve').set('whole', pts);
  }

  SimKit.create({
    title: 'Acid-Base Titration',
    tagline: 'Add base from the burette and catch the color change.',
    tryFirst: [{ label: 'Add 5.00 mL', press: '+ 5.00 mL' }, { label: 'Add 1 drop', press: '+ 1 drop' }],
    dt: 1 / 60, stepSize: 6, clock: false, runAgain: true,
    controls: [
      { id: 'sys', type: 'select', label: 'Titration', value: 'strong', options: Object.keys(SYSTEMS).map(function (k) { return { value: k, label: SYSTEMS[k].label }; }) },
      { more: true, id: 'pKa', type: 'slider', label: 'pKa of your weak acid', min: 2, max: 11, step: 0.05, value: 6, format: function (v) { return v.toFixed(2); } },
      { more: true, id: 'Ca', type: 'slider', label: 'Concentration in the flask', min: 0.05, max: 0.2, step: 0.005, value: 0.1, format: function (v) { return v.toFixed(3) + ' mol/L'; } },
      { more: true, id: 'mystery', type: 'toggle', label: 'Mystery sample (hide the flask concentration)', value: false, hint: 'Switching this on or off starts the titration over.' },
      { more: true, id: 'reveal', type: 'button', label: 'Reveal the concentration', onClick: function (sim) { var st = sim.state; if (st.mystery === null) return; if (!st.revealed) sim.log('Mystery concentration revealed.', 'info'); st.revealed = true; sim.message('The flask held ' + st.mystery.toFixed(3) + ' mol/L. Your readings are still here.'); } },
      { more: true, id: 'Ct', type: 'slider', label: 'Concentration in the burette', min: 0.05, max: 0.2, step: 0.005, value: 0.1, format: function (v) { return v.toFixed(3) + ' mol/L'; } },
      { id: 'ind', type: 'select', label: 'Indicator', value: 'phph', options: Object.keys(INDICATORS).map(function (k) { return { value: k, label: INDICATORS[k].label }; }) },
      { type: 'heading', label: 'Add from the burette' },
      { type: 'button', label: '+ 5.00 mL', onClick: function (sim) { add(sim, 5); } },
      { type: 'button', label: '+ 1.00 mL', primary: true, onClick: function (sim) { add(sim, 1); } },
      { type: 'button', label: '+ 0.10 mL', onClick: function (sim) { add(sim, 0.1); } },
      { type: 'button', label: '+ 1 drop (0.05 mL)', onClick: function (sim) { add(sim, 0.05); } },
      { more: true, type: 'button', label: 'Refill the burette', onClick: function (sim) { sim.set('tap', '0'); refill(sim); } },
      { id: 'tap', type: 'select', label: 'Or open the tap', value: '0', options: [
        { value: '0', label: 'Tap closed' }, { value: '0.1', label: 'Slow drip (0.1 mL each second)' }, { value: '0.5', label: 'Steady flow (0.5 mL each second)' }] },
      { more: true, type: 'heading', label: 'Teacher' },
      { more: true, id: 'whole', type: 'toggle', label: 'Show the whole titration curve', value: false }
    ],
    readouts: [
      { id: 'rd', label: 'Burette reading', unit: 'mL', fixed: 2 },
      { id: 'V', label: 'Volume added', unit: 'mL', fixed: 2 },
      { id: 'pH', label: 'pH meter', unit: '', fixed: 2 },
      { id: 'flask', label: 'Volume in the flask', unit: 'mL', fixed: 2 }
    ],
    graphs: [
      { id: 'curve', title: 'Titration curve', xLabel: 'Volume added (mL)', yLabel: 'pH', xMin: 0, xMaxAtLeast: 30, yMin: 0, yMax: 14, height: 300,
        series: [{ id: 'whole', label: 'Whole curve', color: '#b9c2cc' }, { id: 'pts', label: 'Your titration', color: C.blue, style: 'points' }] }
    ],
    table: {
      title: 'Readings',
      emptyText: 'A row is added each time you add solution.',
      columns: [{ id: 'V', label: 'Volume added', unit: 'mL', fixed: 2, sig: 5 }, { id: 'pH', label: 'pH', fixed: 2, sig: 4 }]
    },
    about: {
      model: [
        'The flask starts with 25.00 mL of the chosen solution. The burette holds 50.00 mL.',
        'After every addition the pH is found by solving the charge balance for the mixture, using Ka or Kb and Kw. No shortcut formulas are used, so the start, the buffer region, the equivalence point and the excess region are all handled the same way.',
        'Values used at 25 °C: Kw = 1.0 × 10⁻¹⁴. Ka: acetic acid 1.8 × 10⁻⁵, hydrofluoric acid 7.2 × 10⁻⁴, hypochlorous acid 3.5 × 10⁻⁸, phosphoric acid 7.5 × 10⁻³, 6.2 × 10⁻⁸ and 4.8 × 10⁻¹³, carbonic acid 4.3 × 10⁻⁷ and 5.6 × 10⁻¹¹. Kb of ammonia 1.8 × 10⁻⁵. Textbooks differ slightly on some of these.',
        'Each indicator changes color gradually across its real pH range.'
      ],
      limits: [
        'Concentrations are used in place of activities, as in most school and first-year calculations. Real pH readings differ slightly.',
        'Mixing is instant and the pH meter is perfect. A real meter drifts and needs calibrating.',
        'The temperature is fixed at 25 °C. Hydrochloric acid and sodium hydroxide are treated as fully ionized.',
        'A drop is taken as 0.05 mL.'
      ],
      tryThis: [
        'Titrate the strong acid, slowing down near the end point. What is the pH at the equivalence point?',
        'Repeat with acetic acid. Compare the starting pH, the shape before the equivalence point, and the pH at equivalence.',
        'For acetic acid, read the pH when half the equivalence volume has been added. Compare it with pKa.',
        'Which indicator suits each titration? Try methyl orange with acetic acid and see how early it changes.',
        'Titrate phosphoric acid. How many equivalence points can you see, and why not three? Compare the pH halfway to each one with the pKa values.',
        'Titrate sodium carbonate with acid. Which indicator finds the first equivalence point, and which finds the second?',
        'Choose your own weak acid and change its pKa. How weak can the acid be before the jump at the equivalence point is too small to use?',
        'Turn on the mystery sample and work out the concentration in the flask from your equivalence volume.'
      ]
    },
    footer: 'A model, not a measurement. Runs on this computer only. Nothing is sent anywhere.',

    init: function (sim) {
      var st = sim.state;
      st.added = 0; st.lastRow = -1; st.dropT = 0; st.flowAcc = 0;
      st.v0 = Math.round((0.10 + Math.random() * 1.4) * 100) / 100; st.refillAt = 0; st.left = BURETTE - st.v0;   // a real burette is filled to just below 0 and read
      st.mystery = sim.get('mystery') ? SimKit.once('titrMystery', function () { return 0.05 + 0.005 * Math.floor(Math.random() * 31); }) : null;
      sim.show('Ca', st.mystery === null); sim.show('reveal', st.mystery !== null); st.revealed = false;
      sim.show('pKa', sim.get('sys') === 'custom');
      sim.set('tap', '0');
      sim.clearRows(); plotPoint(sim); wholeCurve(sim);
    },

    onControl: function (sim, id, v) {
      if (id === 'ind' || id === 'tap') return;
      if (id === 'whole') { wholeCurve(sim); return; }
      if (id === 'sys') sim.set('Ct', v === 'h3po4' || v === 'carbonate' ? 0.2 : 0.1);   // room in the burette for every equivalence point
      if (id === 'mystery') {
        sim.log(v ? 'Mystery sample put in the flask.' : 'Mystery sample put away. A known sample is in the flask.', 'info');   // the answer shows only when Reveal is pressed; switching back brings the same mystery sample
      }
      sim.reset(true);
    },

    step: function (sim, dt) {
      var st = sim.state, rate = Number(sim.get('tap'));
      if (st.dropT > 0) st.dropT -= dt;
      if (rate > 0) {
        st.flowAcc += rate * dt;
        if (st.flowAcc >= 0.05 - 1e-9) { var n = Math.floor(st.flowAcc / 0.05 + 1e-9); st.flowAcc -= n * 0.05; add(sim, n * 0.05); }
        if (st.left <= 1e-9) { sim.set('tap', '0'); sim.message('The burette ran dry with the tap open. Refill it and read the new starting volume.'); }
      }
    },

    update: function (sim) {
      var st = sim.state;
      sim.readout('rd', reading(st)); sim.readout('V', st.added); sim.readout('pH', pHnow(sim)); sim.readout('flask', VA + st.added);
    },

    draw: function (sim, ctx) {
      var st = sim.state, sys = SYSTEMS[sim.get('sys')], pH = pHnow(sim), col = colorAt(sim.get('ind'), pH), i;
      var bx = 250, bTop = 30, bBot = 290, bw = 26;                 // burette tube
      var yOf = function (mL) { return bTop + (bBot - bTop) * mL / BURETTE; };
      // stand
      ctx.fillStyle = '#8a95a3'; ctx.fillRect(120, 20, 8, 450); ctx.fillRect(80, 466, 262, 10); ctx.fillRect(124, 120, 126, 6);
      // burette liquid and glass
      var rd = reading(st); ctx.fillStyle = 'rgba(120,170,225,0.55)'; if (st.left > 1e-9) ctx.fillRect(bx, yOf(rd), bw, bBot - yOf(rd) + 24);
      ctx.strokeStyle = '#16202b'; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.moveTo(bx, bTop - 12); ctx.lineTo(bx, bBot + 24); ctx.lineTo(bx + 9, bBot + 40); ctx.lineTo(bx + 9, bBot + 66);
      ctx.moveTo(bx + bw, bTop - 12); ctx.lineTo(bx + bw, bBot + 24); ctx.lineTo(bx + bw - 9, bBot + 40); ctx.lineTo(bx + bw - 9, bBot + 66); ctx.stroke();
      ctx.lineWidth = 1;
      for (i = 0; i <= BURETTE; i++) {
        var y = Math.round(yOf(i)) + 0.5, big = i % 5 === 0;
        ctx.beginPath(); ctx.moveTo(bx + bw, y); ctx.lineTo(bx + bw - (big ? 14 : 7), y); ctx.stroke();
        if (i % 10 === 0) D.text(ctx, String(i), bx + bw + 8, y + 5, { size: 13, color: '#51606f' });
      }
      D.text(ctx, 'mL', bx + bw + 8, bTop - 12, { size: 13, color: '#51606f' });
      // tap
      var open = Number(sim.get('tap')) > 0 || st.dropT > 0;
      ctx.fillStyle = '#16202b'; ctx.save(); ctx.translate(bx + bw / 2, bBot + 48); ctx.rotate(open ? Math.PI / 2 : 0); ctx.fillRect(-20, -4, 40, 8); ctx.restore();
      // falling drop
      if (st.dropT > 0) { var u = 1 - st.dropT / 0.35; ctx.fillStyle = 'rgba(90,150,215,0.9)'; ctx.beginPath(); ctx.arc(bx + bw / 2, bBot + 72 + u * 36, 4, 0, 6.2832); ctx.fill(); }
      D.text(ctx, sys.titrant, bx - 12, 150, { size: 16, bold: true, align: 'right' });
      D.text(ctx, sim.get('Ct').toFixed(3) + ' mol/L', bx - 12, 170, { size: 14, align: 'right', color: '#51606f' });
      // flask (conical)
      var fx = bx + bw / 2, neckTop = 365, neckBot = 395, base = 462, half = 78;
      var level = SimKit.clamp(446 - (VA + st.added) * 0.7, neckBot + 4, 446), wAt = function (yy) { return 14 + (half - 14) * (yy - neckBot) / (base - neckBot); };
      ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.moveTo(fx - wAt(level), level); ctx.lineTo(fx + wAt(level), level); ctx.lineTo(fx + half, base); ctx.lineTo(fx - half, base); ctx.closePath(); ctx.fill();
      ctx.fillStyle = rgba(col); ctx.fill();
      ctx.strokeStyle = '#16202b'; ctx.lineWidth = 1.5; ctx.beginPath();
      ctx.moveTo(fx - 14, neckTop); ctx.lineTo(fx - 14, neckBot); ctx.lineTo(fx - half, base); ctx.lineTo(fx + half, base); ctx.lineTo(fx + 14, neckBot); ctx.lineTo(fx + 14, neckTop); ctx.stroke();
      D.text(ctx, sys.analyte, fx + half + 14, 430, { size: 16, bold: true });
      D.text(ctx, st.mystery !== null ? (st.revealed ? 'it was ' + st.mystery.toFixed(3) + ' mol/L' : 'concentration unknown') : sim.get('Ca').toFixed(3) + ' mol/L', fx + half + 14, 450, { size: 14, color: '#51606f' });
      D.text(ctx, '25.00 mL at the start', fx + half + 14, 468, { size: 14, color: '#51606f' });
      // pH meter
      var mx = 520, my = 60;
      ctx.fillStyle = '#eef1f5'; ctx.strokeStyle = '#16202b'; ctx.lineWidth = 1.5; D.roundRect(ctx, mx, my, 230, 130, 12); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#16202b'; D.roundRect(ctx, mx + 18, my + 38, 194, 70, 8); ctx.fill();
      D.text(ctx, 'pH meter', mx + 18, my + 26, { size: 15, bold: true });
      D.text(ctx, SimKit.fixed(pH, 2), mx + 198, my + 92, { size: 52, bold: true, color: '#9fe870', align: 'right' });
      // probe lead
      ctx.strokeStyle = '#51606f'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(mx + 30, my + 130); ctx.bezierCurveTo(mx - 40, 330, fx + 120, 300, fx + 8, neckTop + 4); ctx.lineTo(fx + 8, Math.min(base - 10, level + 22)); ctx.stroke();
      // color swatch and notes
      D.text(ctx, 'Color in the flask', mx, 240, { size: 15, bold: true });
      ctx.fillStyle = '#ffffff'; ctx.fillRect(mx, 250, 230, 34); ctx.fillStyle = rgba(col); ctx.fillRect(mx, 250, 230, 34); ctx.strokeStyle = '#16202b'; ctx.lineWidth = 1; ctx.strokeRect(mx + 0.5, 250.5, 229, 33);
      D.text(ctx, INDICATORS[sim.get('ind')].label.replace(/ \(.*/, ''), mx, 304, { size: 14, color: '#51606f' });
    }
  });
})();
