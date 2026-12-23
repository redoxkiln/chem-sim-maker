// TITLE: Calorimetry
// Coffee-cup calorimeter: hot metal into water, a salt dissolving, or an acid neutralizing a base. Follow the heat with q = m c delta T.
(function () {
  'use strict';
  var C = SimKit.colors, D = SimKit.draw, CW = 4.184;
  // Specific heats in J/(g C), measured near room temperature.
  var METALS = { al: { n: 'aluminum', c: 0.897, col: '#c9ced4' }, fe: { n: 'iron', c: 0.449, col: '#8a8f96' }, cu: { n: 'copper', c: 0.385, col: '#c7773a' }, zn: { n: 'zinc', c: 0.388, col: '#a9b4bd' }, ag: { n: 'silver', c: 0.235, col: '#dfe3e6' }, pb: { n: 'lead', c: 0.129, col: '#6f7780' }, x: { n: 'unknown metal', c: 0, col: '#b3a27a' } };
  // Molar enthalpies of solution in kJ/mol at 25 C (measured), molar masses in g/mol.
  var SALTS = { nh4no3: { f: 'NH₄NO₃', M: 80.04, dH: 25.7 }, kcl: { f: 'KCl', M: 74.55, dH: 17.2 }, nacl: { f: 'NaCl', M: 58.44, dH: 3.9 }, licl: { f: 'LiCl', M: 42.39, dH: -37.0 }, naoh: { f: 'NaOH', M: 40.00, dH: -44.5 }, cacl2: { f: 'CaCl₂', M: 110.98, dH: -81.3 } };
  // Molar enthalpies of combustion in kJ/mol at 25 C (measured), liquid water as product.
  var FUELS = { meoh: { n: 'methanol', f: 'CH₃OH', M: 32.04, dH: -726 }, etoh: { n: 'ethanol', f: 'C₂H₅OH', M: 46.07, dH: -1367 }, proh: { n: '1-propanol', f: 'C₃H₇OH', M: 60.10, dH: -2021 }, wax: { n: 'candle wax', f: 'C₂₅H₅₂', M: 352.7, dH: -14800 } };
  var DHN = -55.8; // kJ per mol of water formed, strong acid + strong base
  // Unknown metals. Zinc is left out: its specific heat (0.388) is too close to copper's (0.385) to tell apart.
  var POOL = ['al', 'fe', 'cu', 'ag', 'pb'];
  function unknownKey() { return SimKit.once('calMetal', function () { return POOL[Math.floor(Math.random() * POOL.length)]; }); }   // one unknown, kept through Reset until New unknown metal
  function check(sim) {
    var a = sim.get('ans'), k = unknownKey();
    if (!a) { sim.message('Choose a metal first.'); return; }
    if (!sim.state.done && !sim.rows.length) { sim.message('Run the experiment first, then decide.'); return; }
    var right = a === k; sim.log('Answer checked: ' + METALS[a].n + ', ' + (right ? 'correct' : 'not correct') + '.', 'info');
    sim.message(right ? 'Correct. It is ' + METALS[k].n + ', ' + METALS[k].c.toFixed(3) + ' J/g·°C.' : 'Not yet. Check your ΔT for the metal and for the water, then divide again.');
  }
  function f1(x) { return x.toFixed(1); } function f2(x) { return x.toFixed(2); } function sg(x, n) { return SimKit.fmt(x, n || 3); }
  function setup(sim) {
    var st = sim.state, mode = sim.get('mode'), r = {};
    if (mode === 'metal') { var k = sim.get('metal'), c = METALS[k === 'x' ? unknownKey() : k].c, mm = sim.get('mm'), Tm = sim.get('Tm'), mw = sim.get('mw'), Tw = sim.get('Tw');
      r = { c: c, mm: mm, Tm: Tm, mw: mw, Ti: Tw, Tf: (mm * c * Tm + mw * CW * Tw) / (mm * c + mw * CW), msol: mw }; }
    else if (mode === 'salt') { var s = SALTS[sim.get('salt')], ms = sim.get('ms'), mw2 = sim.get('mw'), n = ms / s.M, Ti = sim.get('Tw');
      r = { s: s, ms: ms, mw: mw2, n: n, Ti: Ti, msol: mw2 + ms, Tf: Ti - n * s.dH * 1000 / ((mw2 + ms) * CW) }; }
    else if (mode === 'mix') { var mh = sim.get('mh'), Th = sim.get('Th'), mc = sim.get('mw'), Tc = sim.get('Tw');
      r = { mh: mh, Tm: Th, mw: mc, Ti: Tc, msol: mc, Tf: (mh * Th + mc * Tc) / (mh + mc) }; }
    else if (mode === 'comb') { var fu = FUELS[sim.get('fuel')], mf = sim.get('mf'), nf = mf / fu.M, mw3 = sim.get('mw'), Ti3 = sim.get('Tw'), Tf3 = Ti3 + sim.get('eff') / 100 * nf * -fu.dH * 1000 / (mw3 * CW);
      r = { fu: fu, mf: mf, n: nf, mw: mw3, Ti: Ti3, msol: mw3, Tf: Math.min(Tf3, 99), boil: Tf3 > 99 }; }
    else { var V = sim.get('V'), M = sim.get('M'), n2 = V * M / 1000, Ti2 = sim.get('Tw');
      r = { V: V, M: M, n: n2, Ti: Ti2, msol: 2 * V, Tf: Ti2 - n2 * DHN * 1000 / (2 * V * CW) }; }
    r.Tf = Math.round(r.Tf * 100) / 100;   // the probe reads to 0.01 °C, and every worked step below starts from that reading
    st.r = r; st.T = r.Ti; st.Tm = r.Tm; st.t = 0; st.run = false; st.done = false;
    var g = sim.graph('T'); g.set('w', [[0, r.Ti]]); g.set('m', r.Tm !== undefined ? [[0, r.Tm]] : []); g.setSeries('m', { label: mode === 'mix' ? 'Hot water' : 'Metal' }); g.setSeries('w', { label: mode === 'mix' ? 'Cold water' : (mode === 'metal' || mode === 'comb' ? 'Water' : 'Solution') });
    ['metal', 'mm', 'Tm'].forEach(function (id) { sim.show(id, mode === 'metal'); }); ['mh', 'Th'].forEach(function (id) { sim.show(id, mode === 'mix'); }); ['fuel', 'mf', 'eff'].forEach(function (id) { sim.show(id, mode === 'comb'); }); ['salt', 'ms'].forEach(function (id) { sim.show(id, mode === 'salt'); }); ['V', 'M'].forEach(function (id) { sim.show(id, mode === 'neut'); }); sim.show('mw', mode !== 'neut'); ['ans', 'check'].forEach(function (id) { sim.show(id, mode === 'metal' && sim.get('metal') === 'x'); });
    sim.message(r.boil ? 'That much fuel would boil the water. Burn less fuel or use more water.' : mode === 'mix' ? 'Press Start to pour the hot water into the cold water.' : mode === 'comb' ? 'Press Start to light the burner under the can of water.' : mode === 'metal' ? 'Press Start to drop the hot metal into the water.' : (mode === 'salt' ? 'Press Start to add the solid and stir.' : 'Press Start to pour the acid and base together.'));
  }

  SimKit.create({
    title: 'Calorimetry',
    tagline: 'Heat lost by one thing is gained by another.',
    tryFirst: [{ label: 'Drop the hot metal in', press: 'Start' }],
    dt: 1 / 60, transport: false, clock: false, autoplay: true, runAgain: true,
    controls: [
      { id: 'mode', type: 'select', label: 'Experiment', value: 'metal', options: [{ value: 'metal', label: 'Specific heat of a metal (hot metal into water)' }, { value: 'salt', label: 'Heat of solution (a solid dissolving)' }, { value: 'neut', label: 'Heat of neutralization (HCl + NaOH)' }, { value: 'comb', label: 'Heat of combustion (burner under a can of water)' }, { value: 'mix', label: 'Mixing hot and cold water' }] },
      { id: 'metal', type: 'select', label: 'Metal', value: 'cu', options: Object.keys(METALS).map(function (k) { return { value: k, label: METALS[k].n }; }) },
      { more: true, id: 'mm', type: 'slider', label: 'Mass of metal', min: 10, max: 200, step: 5, value: 100, unit: 'g' },
      { more: true, id: 'Tm', type: 'slider', label: 'Starting temperature of metal', min: 50, max: 100, step: 1, value: 100, unit: '°C' },
      { more: true, id: 'mh', type: 'slider', label: 'Mass of hot water', min: 10, max: 200, step: 5, value: 60, unit: 'g' },
      { more: true, id: 'Th', type: 'slider', label: 'Temperature of hot water', min: 40, max: 95, step: 1, value: 80, unit: '°C' },
      { id: 'fuel', type: 'select', label: 'Fuel', value: 'etoh', options: Object.keys(FUELS).map(function (k) { return { value: k, label: FUELS[k].n + '  ' + FUELS[k].f }; }) },
      { more: true, id: 'mf', type: 'slider', label: 'Mass of fuel burned', min: 0.1, max: 1.5, step: 0.05, value: 0.5, unit: 'g' },
      { more: true, id: 'eff', type: 'slider', label: 'Share of the heat that reaches the water', min: 20, max: 100, step: 5, value: 100, unit: '%', hint: 'A real can-and-burner setup often catches less than half.' },
      { id: 'salt', type: 'select', label: 'Solid', value: 'nh4no3', options: Object.keys(SALTS).map(function (k) { return { value: k, label: SALTS[k].f }; }) },
      { more: true, id: 'ms', type: 'slider', label: 'Mass of solid', min: 1, max: 20, step: 0.5, value: 8, unit: 'g' },
      { more: true, id: 'V', type: 'slider', label: 'Volume of each solution', min: 25, max: 100, step: 5, value: 50, unit: 'mL' },
      { more: true, id: 'M', type: 'slider', label: 'Concentration of each solution', min: 0.5, max: 2, step: 0.1, value: 1, unit: 'M' },
      { more: true, id: 'mw', type: 'slider', label: 'Mass of water (the cold water when mixing)', min: 50, max: 250, step: 5, value: 100, unit: 'g' },
      { more: true, id: 'Tw', type: 'slider', label: 'Starting temperature of water or solutions', min: 10, max: 30, step: 0.5, value: 22, unit: '°C' },
      { id: 'steps', type: 'toggle', label: 'Show the worked steps', value: true, hint: 'Turn off to practice. Record the data and do the math yourself.' },
      { type: 'button', label: 'Start', primary: true, onClick: function (sim) { if (!sim.state.run && !sim.state.done) { sim.state.run = true; sim.message(''); } } },
      { type: 'button', label: 'New unknown metal', onClick: function (sim) { var U = SimKit._session.once, old = U.calMetal; do { U.calMetal = POOL[Math.floor(Math.random() * POOL.length)]; } while (U.calMetal === old); sim.set('mode', 'metal'); sim.set('metal', 'x'); sim.set('steps', false); sim.set('ans', ''); setup(sim); } },
      { id: 'ans', type: 'select', label: 'My answer: the unknown is', value: '', options: [{ value: '', label: 'Choose a metal' }].concat(POOL.map(function (k) { return { value: k, label: METALS[k].n + '   ' + METALS[k].c.toFixed(3) + ' J/g·°C' }; })) },
      { id: 'check', type: 'button', label: 'Check my answer', onClick: check }
    ],
    readouts: [
      { id: 'Ti', label: 'Water or solution, start', unit: '°C', fixed: 2 }, { id: 'T', label: 'Thermometer now', unit: '°C', fixed: 2 }, { id: 'dT', label: 'ΔT so far (now − start)', unit: '°C', fixed: 2 }
    ],
    graphs: [{ id: 'T', title: 'Temperature against time', xLabel: 'Time (s)', yLabel: 'Temperature (°C)', zeroY: false, xMaxAtLeast: 30, height: 200,
      series: [{ id: 'w', label: 'Water or solution', color: C.blue }, { id: 'm', label: 'Metal', color: C.red }] }],
    table: {
      title: 'Data table',
      columns: [{ id: 'what', label: 'Experiment' }, { id: 'm', label: 'Mass of water or solution', unit: 'g', fixed: 1 }, { id: 'Ti', label: 'Start', unit: '°C', fixed: 2, sig: 4 }, { id: 'Tf', label: 'Final', unit: '°C', fixed: 2, sig: 4 }],
      record: function (sim) { var st = sim.state, r = st.r, mode = sim.get('mode'); if (!st.done) { sim.message('Let the temperature level off first.'); return null; }
        return { what: mode === 'mix' ? r.mh + ' g water at ' + r.Tm + ' °C added' : mode === 'comb' ? f2(r.mf) + ' g ' + r.fu.n + ' burned' : mode === 'metal' ? sg(r.mm, 3) + ' g ' + METALS[sim.get('metal')].n + ' at ' + r.Tm + ' °C' : (mode === 'salt' ? f1(r.ms) + ' g ' + r.s.f : r.V + ' mL + ' + r.V + ' mL of ' + f1(r.M) + ' M'), m: r.msol, Ti: r.Ti, Tf: r.Tf }; }
    },
    about: {
      model: [
        'q = m c ΔT, with ΔT = final temperature − starting temperature. A positive q means that object gained heat.',
        'The cup is treated as perfectly insulated, so heat lost by one part equals heat gained by the other: q(metal) = −q(water), or q(reaction) = −q(solution).',
        'Specific heat of water and of the dilute solutions: 4.184 J/(g·°C). Metal specific heats and the enthalpies of solution are measured values.',
        'Heat of combustion: the burning fuel is the system and the water in the can is the surroundings. Accepted values are measured molar enthalpies of combustion. Heat that misses the water makes the measured value too small.',
        'For a dissolving solid or a neutralization, the reaction is the system and the solution is the surroundings. If the solution warms up, the reaction released heat, and ΔH is negative.',
        'For a solution, the mass that changes temperature is the whole solution: water plus solid, or both liquids together.',
        'ΔH per mole = q(reaction) divided by moles reacted. Neutralization: −55.8 kJ per mole of water formed.'
      ],
      limits: [
        'A real cup loses a little heat to the air and the cup itself warms up, so real temperature changes are slightly smaller.',
        'The solutions are given the specific heat of water and a density of 1.00 g/mL. Real solutions differ by a few percent.',
        'Enthalpies of solution change a little with concentration. One value per solid is used.',
        'The time the temperature takes to level off is only for show.'
      ],
      tryThis: [
        'Drop 100 g of copper at 100 °C into 100 g of water. Why does the water warm only a few degrees while the copper cools by more than 70?',
        'Same mass, same starting temperature: which metal warms the water most? Connect that to specific heat.',
        'Press New unknown metal. Use your data to find its specific heat, then decide which metal it is.',
        'Dissolve NH₄NO₃, then CaCl₂. Which is endothermic? Which would you put in a cold pack?',
        'Double the mass of solid. What happens to ΔT? What happens to ΔH per mole?',
        'For the neutralization, double both volumes. Why does ΔT stay the same?',
        'Burn 0.50 g of ethanol with 100% of the heat reaching the water, then with 40%. What happens to your measured heat of combustion and your percent error?',
        'Mix equal masses of hot and cold water. Then mix unequal masses. Predict the final temperature before you press Start.'
      ]
    },

    init: function (sim) { setup(sim); },
    onControl: function (sim, id) { if (id === 'metal') sim.set('ans', ''); if (id !== 'steps' && id !== 'ans') setup(sim); },
    step: function (sim, dt) {
      var st = sim.state, r = st.r; if (!st.run) return; st.t += dt;
      var k = 1 - Math.exp(-st.t / 4.5); st.T = r.Ti + (r.Tf - r.Ti) * k; if (r.Tm !== undefined) st.Tm = r.Tm + (r.Tf - r.Tm) * (1 - Math.exp(-st.t / 3.2));
      if (Math.floor(st.t * 5) !== Math.floor((st.t - dt) * 5)) { sim.graph('T').add('w', st.t, st.T); if (r.Tm !== undefined) sim.graph('T').add('m', st.t, st.Tm); }
      if (st.t > 30) { st.run = false; st.done = true; st.T = r.Tf; st.Tm = r.Tf; sim.message('The temperature has leveled off at ' + f2(r.Tf) + ' °C.'); }
    },
    update: function (sim) { var st = sim.state; sim.readout('Ti', st.r.Ti); sim.readout('T', st.T); sim.readout('dT', st.T - st.r.Ti); },

    draw: function (sim, ctx) {
      var st = sim.state, r = st.r, mode = sim.get('mode'), show = sim.get('steps'), started = st.run || st.done, y, x = 330;
      // cup
      var cx = 60, cw = 220, top = 150, bot = 440, lvl = bot - 60 - Math.min(190, r.msol * 0.75);
      var warm = SimKit.clamp((st.T - 10) / 50, 0, 1); ctx.fillStyle = 'rgb(' + Math.round(170 + 70 * warm) + ',' + Math.round(215 - 40 * warm) + ',' + Math.round(240 - 70 * warm) + ')';
      ctx.fillRect(cx + 8, lvl, cw - 16, bot - lvl - 8);
      ctx.strokeStyle = '#16202b'; ctx.lineWidth = 8; ctx.lineJoin = 'round'; ctx.strokeStyle = '#d9dde2'; ctx.beginPath(); ctx.moveTo(cx, top); ctx.lineTo(cx + 4, bot); ctx.lineTo(cx + cw - 4, bot); ctx.lineTo(cx + cw, top); ctx.stroke();
      ctx.strokeStyle = '#7b8794'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(cx - 4, top); ctx.lineTo(cx, bot + 4); ctx.lineTo(cx + cw, bot + 4); ctx.lineTo(cx + cw + 4, top); ctx.stroke();
      D.text(ctx, mode === 'comb' ? 'metal can of water over the burner' : 'insulated cup', cx + cw / 2, bot + 24, { size: 12, align: 'center', color: '#51606f' });
      // metal block or solid
      if (mode === 'metal') { var side = 26 + Math.sqrt(r.mm) * 3.2, my = started ? bot - 10 - side : top - side - 40 + Math.min(0, 0), mk = METALS[sim.get('metal')];
        if (started && st.t < 0.5) my = (top - side - 40) + (bot - 10 - side - (top - side - 40)) * (st.t / 0.5);
        ctx.fillStyle = mk.col; ctx.fillRect(cx + 40, my, side, side); ctx.strokeStyle = '#51606f'; ctx.lineWidth = 1; ctx.strokeRect(cx + 40, my, side, side);
        D.text(ctx, f2(st.Tm) + ' °C', cx + 40 + side / 2, my + side / 2 + 5, { size: 12.5, bold: true, align: 'center' }); if (!started) D.text(ctx, mk.n, cx + 40 + side / 2, my - 8, { size: 12.5, align: 'center' }); }
      else if (mode === 'salt' && !started) { ctx.fillStyle = '#f4f4f4'; ctx.strokeStyle = '#7b8794'; ctx.beginPath(); ctx.moveTo(cx + 40, top - 40); ctx.lineTo(cx + 70, top - 70 - r.ms); ctx.lineTo(cx + 100, top - 40); ctx.closePath(); ctx.fill(); ctx.stroke(); D.text(ctx, f1(r.ms) + ' g ' + r.s.f, cx + 70, top - 24, { size: 12.5, align: 'center' }); }
      else if (mode === 'mix' && !started) { D.text(ctx, r.mh + ' g of hot water at ' + r.Tm + ' °C', cx + cw / 2, top - 24, { size: 12.5, align: 'center', color: C.red }); }
      else if (mode === 'comb') { D.text(ctx, started ? f2(r.mf) + ' g of ' + r.fu.n + ' burned' : 'burner with ' + r.fu.n, cx + 78, top - 24, { size: 12.5, align: 'center' }); if (st.run && st.t < 20) { ctx.fillStyle = C.orange; ctx.beginPath(); ctx.moveTo(cx + cw / 2 - 12, 492); ctx.quadraticCurveTo(cx + cw / 2 + (Math.sin(st.t * 20) * 4), 440, cx + cw / 2 + 12, 492); ctx.closePath(); ctx.fill(); } }
      else if (mode === 'neut' && !started) { D.text(ctx, r.V + ' mL HCl + ' + r.V + ' mL NaOH', cx + cw / 2, top - 24, { size: 12.5, align: 'center' }); }
      // thermometer
      var tx = cx + 170, t0 = 80, t1 = bot - 30; ctx.fillStyle = '#ffffff'; ctx.strokeStyle = '#51606f'; ctx.lineWidth = 1.5; D.roundRect(ctx, tx - 6, t0, 12, t1 - t0, 6); ctx.fill(); ctx.stroke();
      var ty = t1 - 14 - (st.T - 0) / 110 * (t1 - t0 - 30); ctx.fillStyle = C.red; ctx.fillRect(tx - 2.5, ty, 5, t1 - 8 - ty); ctx.beginPath(); ctx.arc(tx, t1 - 6, 8, 0, 6.3); ctx.fill();
      D.text(ctx, f2(st.T) + ' °C', tx + 14, Math.min(ty + 4, lvl - 8), { size: 15, bold: true });
      // heat arrow and labels
      if (started && Math.abs(r.Tf - r.Ti) > 0.05) { var up = r.Tf > r.Ti; D.text(ctx, mode === 'metal' ? 'heat: metal → water' : mode === 'mix' ? 'heat: hot water → cold water' : mode === 'comb' ? 'heat: burning fuel → water' : (up ? 'heat: reaction → solution' : 'heat: solution → reaction'), cx + cw / 2, 40, { size: 13.5, bold: true, align: 'center', color: up ? C.red : C.blue });
        if (mode === 'salt' || mode === 'neut') D.text(ctx, up ? 'exothermic: the solution warms' : 'endothermic: the solution cools', cx + cw / 2, 58, { size: 12.5, align: 'center', color: '#51606f' }); }
      // worked steps
      D.text(ctx, show ? 'Worked steps' : 'Your job', x, 34, { size: 16, bold: true }); y = 40;
      function line(s, o) { y += (o && o.gap) || 24; D.text(ctx, s, x, y, { size: (o && o.size) || 14, bold: o && o.bold, color: (o && o.color) || '#16202b' }); }
      if (!show) {
        line('1. Record the mass and the start and final temperatures.'); line('2. Find ΔT = final − start for the water or solution.'); line('3. q = m c ΔT for the water or solution  (c = 4.184 J/g·°C).');
        if (mode === 'mix') { line('4. Do the same for the hot water. Compare the two q values.'); line('5. Predict: T final = (m₁T₁ + m₂T₂) ÷ (m₁ + m₂).'); }
        else if (mode === 'comb') { line('4. q(combustion) = −q(water).'); line('5. Moles of fuel = mass burned ÷ molar mass (' + f2(r.fu.M) + ' g/mol).'); line('6. ΔH = q(combustion) ÷ moles, in kJ/mol.'); line('7. Percent error against the accepted ' + r.fu.dH + ' kJ/mol.'); }
        else if (mode === 'metal') { line('4. q(metal) = −q(water).'); line('5. c(metal) = q(metal) ÷ (mass × ΔT of the metal).');
          if (sim.get('metal') === 'x') { line('Specific heats to compare with (J/g·°C)', { gap: 34, bold: true, size: 13.5 }); POOL.forEach(function (k) { line(METALS[k].n + '   ' + METALS[k].c.toFixed(3), { gap: 19, size: 13 }); }); line('Then choose your answer and press Check my answer.', { gap: 28, size: 13 }); } }
        else { line('4. q(reaction) = −q(solution).'); line('5. Moles reacted' + (mode === 'salt' ? ' = mass ÷ molar mass (' + f2(r.s.M) + ' g/mol).' : ' = M × L of the acid.')); line('6. ΔH = q(reaction) ÷ moles, in kJ/mol.'); }
        line('Use the mass of everything that changed temperature.', { gap: 34, size: 13, color: '#51606f' });
        return;
      }
      if (!st.done) { line('Start the run and wait for the temperature to level off.', { color: '#51606f' }); line('The steps will appear here with your numbers.', { color: '#51606f' }); return; }
      var dT = r.Tf - r.Ti, q = r.msol * CW * dT, wn = mode === 'metal' || mode === 'comb' ? 'water' : (mode === 'mix' ? 'cold water' : 'solution');
      line((mode === 'mix' ? 'The ' : 'Surroundings: the ') + wn + '   (the thing the thermometer is in)', { bold: true, size: 13.5 });
      line('ΔT = ' + f2(r.Tf) + ' − ' + f2(r.Ti) + ' = ' + (dT >= 0 ? '+' : '−') + f2(Math.abs(dT)) + ' °C');
      line('q = m c ΔT = (' + f1(r.msol) + ' g)(4.184 J/g·°C)(' + (dT < 0 ? '−' : '') + f2(Math.abs(dT)) + ' °C)');
      line('q(' + wn + ') = ' + (q < 0 ? '−' : '+') + sg(Math.abs(q), 3) + ' J', { bold: true, color: C.blue });
      if (mode === 'salt' || mode === 'neut') line('mass used: ' + (mode === 'salt' ? f1(r.mw) + ' g water + ' + f1(r.ms) + ' g solid' : r.V + ' mL + ' + r.V + ' mL at 1.00 g/mL'), { size: 12.5, color: '#51606f', gap: 20 });
      if (mode === 'mix') {
        var qh = r.mh * CW * (r.Tf - r.Tm);
        line('The hot water', { bold: true, size: 13.5, gap: 36 }); line('\u0394T = ' + f2(r.Tf) + ' \u2212 ' + f2(r.Tm) + ' = \u2212' + f2(r.Tm - r.Tf) + ' \u00B0C');
        line('q = (' + f1(r.mh) + ' g)(4.184 J/g\u00B7\u00B0C)(\u2212' + f2(r.Tm - r.Tf) + ' \u00B0C)'); line('q(hot water) = \u2212' + sg(-qh, 3) + ' J', { bold: true, color: C.red });
        line('Heat lost by the hot water = heat gained by the cold water.', { size: 12.5, color: '#51606f', gap: 34 });
        line('T final = (' + r.mh + ' \u00D7 ' + r.Tm + ' + ' + r.mw + ' \u00D7 ' + f1(r.Ti) + ') \u00F7 (' + r.mh + ' + ' + r.mw + ') = ' + f2(r.Tf) + ' \u00B0C', { size: 13, gap: 22 });
      } else if (mode === 'comb') {
        var qc = -q, dHc = qc / 1000 / r.n, err = (dHc - r.fu.dH) / r.fu.dH * 100;
        line('System: the burning ' + r.fu.n, { bold: true, size: 13.5, gap: 36 }); line('q(combustion) = \u2212q(water) = \u2212' + sg(q, 3) + ' J', { bold: true, color: C.red });
        line('moles = ' + f2(r.mf) + ' g \u00F7 ' + f2(r.fu.M) + ' g/mol = ' + sg(r.n, 3) + ' mol');
        line('\u0394H = \u2212' + sg(q / 1000, 3) + ' kJ \u00F7 ' + sg(r.n, 3) + ' mol = \u2212' + sg(-dHc, 3) + ' kJ/mol', { bold: true, color: C.red });
        line('Accepted: ' + String(r.fu.dH).replace('-', '\u2212') + ' kJ/mol.   Percent error: ' + Math.abs(err).toFixed(1) + '%');
        line(Math.abs(err) > 1 ? 'The measured value is too small because heat escaped' : 'All of the heat reached the water in this run.', { size: 12.5, color: '#51606f', gap: 30 }); if (Math.abs(err) > 1) line('to the air and the can instead of warming the water.', { size: 12.5, color: '#51606f', gap: 18 });
      } else if (mode === 'metal') {
        line('System: the metal', { bold: true, size: 13.5, gap: 36 }); line('q(metal) = −q(water) = −' + sg(q, 3) + ' J', { bold: true, color: C.red });
        line('ΔT(metal) = ' + f2(r.Tf) + ' − ' + f2(r.Tm) + ' = −' + f2(r.Tm - r.Tf) + ' °C');
        line('c = q ÷ (m ΔT) = −' + sg(q, 3) + ' J ÷ (' + sg(r.mm, 3) + ' g × −' + f2(r.Tm - r.Tf) + ' °C)');
        line('c(metal) = ' + sg(q / (r.mm * (r.Tm - r.Tf)), 3) + ' J/g·°C', { bold: true, color: C.red });
        line('The metal’s temperature fell much more than the water’s rose,', { size: 12.5, color: '#51606f', gap: 34 }); line('because water has a much larger specific heat.', { size: 12.5, color: '#51606f', gap: 18 });
      } else {
        var qr = -q, dH = qr / 1000 / r.n;
        line('System: the ' + (mode === 'salt' ? 'dissolving solid' : 'reaction H⁺ + OH⁻ → H₂O'), { bold: true, size: 13.5, gap: 36 });
        line('q(reaction) = −q(solution) = ' + (qr < 0 ? '−' : '+') + sg(Math.abs(qr), 3) + ' J', { bold: true, color: C.red });
        line(mode === 'salt' ? 'moles = ' + f1(r.ms) + ' g ÷ ' + f2(r.s.M) + ' g/mol = ' + sg(r.n, 3) + ' mol' : 'moles = ' + f1(r.M) + ' M × ' + (r.V / 1000).toFixed(3) + ' L = ' + sg(r.n, 3) + ' mol');
        line('ΔH = ' + (qr < 0 ? '−' : '') + sg(Math.abs(qr) / 1000, 3) + ' kJ ÷ ' + sg(r.n, 3) + ' mol');
        line('ΔH = ' + (dH < 0 ? '−' : '+') + sg(Math.abs(dH), 3) + ' kJ/mol   (' + (dH < 0 ? 'exothermic' : 'endothermic') + ')', { bold: true, color: C.red });
        line('The sign flips: what the solution gains, the reaction lost.', { size: 12.5, color: '#51606f', gap: 34 });
      }
    }
  });
})();
