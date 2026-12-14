// TITLE: Formula of a Hydrate
// Heat a hydrate in a crucible, weigh it until the mass stops changing, and work out how many waters are in the formula.
(function () {
  'use strict';
  var C = SimKit.colors, D = SimKit.draw, MW = 18.015;
  var H = {
    cuso4: { f: 'CuSO₄', M: 159.61, x: 5, c0: [40, 110, 220], c1: [236, 238, 240] }, mgso4: { f: 'MgSO₄', M: 120.37, x: 7, c0: [240, 242, 244], c1: [250, 250, 250] },
    bacl2: { f: 'BaCl₂', M: 208.23, x: 2, c0: [240, 242, 244], c1: [250, 250, 250] }, cocl2: { f: 'CoCl₂', M: 129.84, x: 6, c0: [200, 50, 110], c1: [60, 110, 210] },
    caso4: { f: 'CaSO₄', M: 136.14, x: 2, c0: [240, 242, 244], c1: [250, 250, 250] }, na2co3: { f: 'Na₂CO₃', M: 105.99, x: 10, c0: [240, 242, 244], c1: [250, 250, 250] }
  };
  var CRUC = 18.42;
  function f2(x) { return x.toFixed(2); } function f(x, n) { return SimKit.fmt(x, n || 3); }
  function hyd(sim) { var k = sim.get('salt'); return H[k === 'unk' ? sim.state.unk : k]; }
  function masses(sim) { var h = hyd(sim), m = sim.get('mass'), n = m / (h.M + h.x * MW), mw = n * h.x * MW, left = Math.exp(-sim.state.t / 110); return { h: h, n: n, anh: n * h.M, water: mw, now: n * h.M + mw * left - sim.state.lost, left: left }; }
  SimKit.create({
    title: 'Formula of a Hydrate',
    tagline: 'Heat the crystal. The mass that leaves is the water.',
    tryFirst: [{ label: 'Start heating', play: true }],
    dt: 1 / 60, autoplay: false, resetKeepsControls: true,
    clock: function (sim) { return 'Heated for ' + (sim.state.t / 60).toFixed(1) + ' min'; },
    controls: [
      { id: 'salt', type: 'select', label: 'Hydrate', value: 'cuso4', options: Object.keys(H).map(function (k) { return { value: k, label: H[k].f + ' · x H₂O' }; }).concat([{ value: 'unk', label: 'Unknown hydrate (one of the above)' }]) },
      { id: 'mass', type: 'slider', label: 'Mass of hydrate put in the crucible', min: 1, max: 6, step: 0.05, value: 3, unit: 'g' },
      { more: true, id: 'spatter', type: 'toggle', label: 'Mistake: heat too hard so that solid spatters out', value: false },
      { type: 'button', label: 'Weigh now', primary: true, onClick: function (sim) { var st = sim.state, m = masses(sim), w = CRUC + m.now; st.last = w; st.weighed = true; sim.addRow({ t: st.t / 60, m: w, note: st.t === 0 ? 'crucible + hydrate, before heating' : (st.prev !== undefined && Math.abs(st.prev - w) < 0.005 ? 'same as last time: constant mass' : 'still losing mass') }); st.prev = w; } },
      { id: 'show', type: 'toggle', label: 'Show the worked steps for my last weighing', value: true }
    ],
    readouts: [{ id: 'cr', label: 'Empty crucible', unit: 'g', fixed: 2 }, { id: 'bal', label: 'Balance now (crucible + contents)', unit: 'g', fixed: 2 }],
    graphs: [{ id: 'm', title: 'Mass of crucible and contents while heating', xLabel: 'Heating time (min)', yLabel: 'Mass (g)', zeroY: false, xMaxAtLeast: 10, height: 190, legend: false, series: [{ id: 'm', label: 'mass', color: C.blue }] }],
    table: { title: 'Weighings', columns: [{ id: 't', label: 'Heated for', unit: 'min', fixed: 1 }, { id: 'm', label: 'Crucible + contents', unit: 'g', fixed: 2 }, { id: 'note', label: 'Note' }], emptyText: 'Press Weigh now before heating, then again after heating.' },
    about: {
      model: [
        'A hydrate holds a fixed number of water molecules per formula unit. Heating drives the water off as steam and leaves the anhydrous salt.',
        'Mass of water = mass before heating − mass after heating. Convert the water and the anhydrous salt each to moles. The ratio moles water ÷ moles salt is x in the formula.',
        'Heat to constant mass: heat, cool, weigh, and repeat until two weighings agree. Only then is all the water gone.',
        'Stopping too early leaves water behind, so x comes out too small. Losing solid by spattering looks like extra water lost, so x comes out too large.',
        'Molar masses are real values. The empty crucible is 18.42 g.'
      ],
      limits: [
        'The rate at which water leaves is only for show. Real hydrates lose water in stages and at different temperatures.',
        'Some real anhydrous salts break down further if overheated, and some pull water back from the air while cooling. Neither is modeled.',
        'The balance reads to 0.01 g with no random error.'
      ],
      tryThis: [
        'Weigh, heat for 2 minutes, weigh again, and calculate x. Then heat to constant mass. How did x change?',
        'How do you know when all the water is gone without knowing the answer?',
        'Turn on the spatter mistake. Is your x too high or too low? Explain.',
        'Does starting with more hydrate change x? Does it change the percent water?',
        'Identify the unknown hydrate from its percent water or from the color change.'
      ]
    },
    init: function (sim) { var st = sim.state, ks = Object.keys(H); st.t = 0; st.lost = 0; st.acc = 0; st.unk = SimKit.once('hydrateUnk', function () { return ks[Math.floor(Math.random() * ks.length)]; });   /* one unknown per page load */ st.spat = false; st.weighed = false; st.prev = undefined; st.first = undefined; sim.clearRows(); sim.graph('m').set('m', [[0, CRUC + sim.get('mass')]]); sim.message('Weigh the crucible and hydrate first, then press Play to heat.'); },
    onControl: function (sim, id) { if (id === 'salt' || id === 'mass') { sim.newTrial(); sim.reset(true); } },
    step: function (sim, dt) { var st = sim.state; st.t += dt * 20; st.acc += dt; var sp = sim.get('spatter') && st.t < 240; if (sp) st.lost += dt * 0.012 * sim.get('mass');
      if (sp && !st.spat) { st.spat = true; sim.log('Heated too hard at ' + (st.t / 60).toFixed(1) + ' min: solid is spattering out of the crucible.'); } else if (!sp && st.spat && st.t < 240) { st.spat = false; sim.log('Heat turned down at ' + (st.t / 60).toFixed(1) + ' min: spattering stopped (' + (st.lost * 1000).toFixed(0) + ' mg lost so far).', 'info'); } if (st.t > 2) sim.message('');
      if (st.acc > 0.25) { st.acc = 0; sim.graph('m').add('m', st.t / 60, CRUC + masses(sim).now); } },
    update: function (sim) { sim.readout('cr', CRUC); sim.readout('bal', CRUC + masses(sim).now); },
    draw: function (sim, ctx) {
      var st = sim.state, m = masses(sim), h = m.h, playing = st.t > 0, u = 1 - m.left, col = h.c0.map(function (v, i) { return Math.round(v + (h.c1[i] - v) * u); }), i, unk = sim.get('salt') === 'unk';
      // stand, crucible, burner
      ctx.strokeStyle = '#51606f'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(60, 300); ctx.lineTo(260, 300); ctx.moveTo(80, 300); ctx.lineTo(60, 440); ctx.moveTo(240, 300); ctx.lineTo(260, 440); ctx.stroke();
      ctx.fillStyle = '#f4f1ea'; ctx.strokeStyle = '#7b8794'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(115, 230); ctx.lineTo(130, 298); ctx.lineTo(190, 298); ctx.lineTo(205, 230); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = 'rgb(' + col.join(',') + ')'; ctx.beginPath(); ctx.moveTo(124, 268); ctx.lineTo(131, 296); ctx.lineTo(189, 296); ctx.lineTo(196, 268); ctx.closePath(); ctx.fill(); ctx.strokeStyle = '#9aa5b1'; ctx.lineWidth = 1; ctx.stroke();
      ctx.fillStyle = '#8a9099'; ctx.fillRect(150, 400, 20, 50); ctx.fillStyle = '#5f666e'; ctx.fillRect(130, 450, 60, 10);
      if (playing) { var fl = 70 + Math.sin(st.t * 0.8) * 5; ctx.beginPath(); ctx.moveTo(146, 400); ctx.quadraticCurveTo(160, 400 - fl * 2, 174, 400); ctx.closePath(); ctx.fillStyle = 'rgba(70,120,235,0.8)'; ctx.fill();
        if (m.left > 0.03) for (i = 0; i < 5; i++) { var ph = (st.t * 0.02 + i * 0.2) % 1; ctx.beginPath(); ctx.arc(140 + i * 10 + Math.sin(ph * 6 + i) * 6, 225 - ph * 120, 6 + ph * 8, 0, 6.3); ctx.fillStyle = 'rgba(180,190,200,' + (0.5 * (1 - ph) * m.left + 0.05).toFixed(2) + ')'; ctx.fill(); }
        if (sim.get('spatter') && st.t < 240) for (i = 0; i < 4; i++) { ctx.beginPath(); ctx.arc(110 + ((st.t * 7 + i * 37) % 100), 250 - ((st.t * 5 + i * 23) % 40), 2.5, 0, 6.3); ctx.fillStyle = 'rgb(' + col.join(',') + ')'; ctx.fill(); } }
      D.text(ctx, m.left > 0.03 && playing ? 'steam leaving' : (playing ? 'no more steam' : ''), 160, 84, { size: 12.5, align: 'center', color: '#51606f' });
      D.text(ctx, 'balance: ' + f2(CRUC + m.now) + ' g', 160, 484, { size: 14, bold: true, align: 'center' });
      // steps
      var x = 320, y = 16; function line(t, o) { o = o || {}; y += o.gap || 24; D.text(ctx, t, x, y, { size: o.size || 14, bold: o.bold, color: o.color || '#16202b' }); }
      line((unk ? 'Unknown salt' : h.f) + ' · x H₂O(s)  →  ' + (unk ? 'anhydrous salt' : h.f) + '(s) + x H₂O(g)', { bold: true, size: 16 });
      var before = CRUC + sim.get('mass'), after = st.last;
      if (!st.weighed || after === undefined || st.t === 0) { line('1. Weigh the crucible with the hydrate.', { gap: 34 }); line('2. Heat. Weigh again. Repeat until the mass stops changing.'); line('3. Mass of water lost = before − after.'); line('4. Convert water and anhydrous salt to moles.'); line('5. x = moles of water ÷ moles of anhydrous salt.'); return; }
      var water = before - after, anh = after - CRUC, nw = water / MW;
      line('Hydrate: ' + f2(before) + ' − ' + f2(CRUC) + ' = ' + f2(before - CRUC) + ' g', { gap: 32 }); line('After heating: ' + f2(after) + ' − ' + f2(CRUC) + ' = ' + f2(anh) + ' g anhydrous salt');
      line('Water lost: ' + f2(before) + ' − ' + f2(after) + ' = ' + f2(water) + ' g', { bold: true, color: C.blue });
      if (!sim.get('show')) { line('Now find the moles of each and the ratio.', { color: '#51606f' }); if (!unk) line('Molar mass of ' + h.f + ': ' + h.M.toFixed(2) + ' g/mol.   Water: 18.02 g/mol.', { size: 13, color: '#51606f' }); return; }
      line('Percent water = ' + f2(water) + ' ÷ ' + f2(before - CRUC) + ' × 100 = ' + (water / (before - CRUC) * 100).toFixed(1) + '%');
      line('moles H₂O = ' + f2(water) + ' g ÷ 18.02 g/mol = ' + f(nw) + ' mol');
      if (unk) { line('For an unknown you cannot get moles of salt without its molar mass.', { size: 13, color: '#51606f' }); line('Compare the percent water with each candidate:', { size: 13, color: '#51606f' }); Object.keys(H).forEach(function (k) { var q = H[k]; line(q.f + '·' + q.x + 'H₂O: ' + (q.x * MW / (q.M + q.x * MW) * 100).toFixed(1) + '%', { size: 12.5, gap: 17 }); }); return; }
      var ns = anh / h.M, ratio = nw / ns;
      line('moles ' + h.f + ' = ' + f2(anh) + ' g ÷ ' + h.M.toFixed(2) + ' g/mol = ' + f(ns) + ' mol');
      line('x = ' + f(nw) + ' ÷ ' + f(ns) + ' = ' + ratio.toFixed(2), { bold: true, size: 16, color: C.red });
      var done = Math.abs(ratio - h.x) < 0.12; line(done ? 'Formula: ' + h.f + ' · ' + h.x + ' H₂O' : (ratio < h.x ? 'Not a whole number yet. Is all the water gone? Keep heating to constant mass.' : 'Too high. Did solid leave the crucible?'), { bold: true, color: done ? C.green : C.red });
    }
  });
})();
