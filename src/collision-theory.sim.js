// TITLE: Collision Theory and Reaction Rate
// A2 + B2 -> 2 AB. Molecules react only when an A2 hits a B2 hard enough (and, optionally, the right way round).
(function () {
  'use strict';
  var C = SimKit.colors, D = SimKit.draw;
  var KT_PER_K = 2258, R_GAS = 0.008314;          // kJ/(mol K)
  var X0 = 40, Y0 = 30, X1 = 760, Y1 = 410, RAD = 6, MASS = 30;
  var NB = 20, BIN = 1.5;                         // energy graph: 20 bars of 1.5 kJ/mol
  function toKJ(e) { return e / KT_PER_K * R_GAS; }
  function EaNow(sim) { return sim.get('Ea') * (sim.get('cat') ? 0.5 : 1); }

  function onPair(sim) {
    return function (a, b, info) {
      var st = sim.state;
      if (!((a.type === 'A2' && b.type === 'B2') || (a.type === 'B2' && b.type === 'A2'))) return false;
      if (!info.fresh) return false;               // ignore pairs that started out overlapping
      var E = toKJ(info.energy), bin = Math.floor(E / BIN);
      st.hits++; if (bin < NB) st.bins[bin]++;
      if (E >= EaNow(sim) && (!sim.get('orient') || st.gas.rand() < 1 / 3)) {
        st.gas.setType(a, 'AB'); st.gas.setType(b, 'AB'); st.wins++;
        st.flashes.push({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, t: 0 });
      }
      return false;                                // either way the two bounce apart
    };
  }
  function lobes(ctx, L, type, c1, c2) {
    var i, p, ox, oy;
    for (var pass = 0; pass < 2; pass++) {
      ctx.fillStyle = pass ? c2 : c1; ctx.beginPath();
      for (i = 0; i < L.length; i++) {
        p = L[i]; if (p.type !== type) continue;
        ox = Math.cos(p.ang) * 3.4 * (pass ? -1 : 1); oy = Math.sin(p.ang) * 3.4 * (pass ? -1 : 1);
        ctx.moveTo(p.x + ox + 4.2, p.y + oy); ctx.arc(p.x + ox, p.y + oy, 4.2, 0, 6.2832);
      }
      ctx.fill();
    }
  }

  SimKit.create({
    title: 'Collision Theory and Reaction Rate',
    tagline: 'Molecules react only when they hit hard enough.',
    tryFirst: [{ label: 'Start the reaction', play: true }, { label: 'Heat it to 400 K', set: { T: 400 }, play: true }],
    autoplay: false,
    dt: 1 / 240, stepSize: 12, resetKeepsControls: true,
    controls: [
      { id: 'T', type: 'slider', label: 'Temperature', min: 200, max: 600, step: 10, value: 300, unit: 'K' },
      { id: 'Ea', type: 'slider', label: 'Activation energy', min: 0, max: 30, step: 1, value: 8, unit: 'kJ/mol' },
      { id: 'cat', type: 'toggle', label: 'Add a catalyst (halves the activation energy)', value: false },
      { more: true, id: 'orient', type: 'toggle', label: 'Molecules must also be lined up correctly (1 collision in 3)', value: false },
      { more: true, type: 'heading', label: 'Starting amounts' },
      { more: true, id: 'A0', type: 'slider', label: 'A₂ molecules', min: 20, max: 160, step: 10, value: 80 },
      { more: true, id: 'B0', type: 'slider', label: 'B₂ molecules', min: 20, max: 160, step: 10, value: 80, hint: 'Changing any setting starts a new run.' }
    ],
    readouts: [
      { id: 'A', label: 'A₂ left', unit: '', fixed: 0 },
      { id: 'B', label: 'B₂ left', unit: '', fixed: 0 },
      { id: 'AB', label: 'AB formed', unit: '', fixed: 0 },
      { id: 'hits', label: 'A₂–B₂ collisions', unit: '', fixed: 0 },
      { id: 'wins', label: 'Collisions that reacted', unit: '', fixed: 0 },
      { id: 'pct', label: 'Share that reacted', unit: '%', sig: 2 },
      { id: 'half', label: 'Time for half to react', unit: 's', fixed: 1 }
    ],
    graphs: [
      { id: 'amount', title: 'Amounts over time', xLabel: 'Time (s)', yLabel: 'Number of molecules', yMin: 0, xMaxAtLeast: 10,
        series: [{ id: 'A', label: 'A₂', color: C.blue }, { id: 'B', label: 'B₂', color: C.orange, style: 'dashed' }, { id: 'AB', label: 'AB', color: C.green }] },
      { id: 'energy', title: 'How hard the A₂–B₂ collisions were', xLabel: 'Collision energy (kJ/mol)', yLabel: 'Share of collisions', yMin: 0, xMin: 0, xMax: NB * BIN,
        series: [{ id: 'bars', label: 'Collisions in this run', color: C.sky, style: 'bars' }, { id: 'theory', label: 'Expected at this temperature', color: C.black }] }
    ],
    table: {
      title: 'Runs (a row is added when half has reacted)',
      emptyText: 'No runs yet. A row appears when half of the smaller starting amount has reacted.',
      columns: [
        { id: 'T', label: 'T', unit: 'K', fixed: 0 }, { id: 'Ea', label: 'Ea', unit: 'kJ/mol', fixed: 1 },
        { id: 'A0', label: 'A₂ start', fixed: 0 }, { id: 'B0', label: 'B₂ start', fixed: 0 },
        { id: 'pct', label: 'Reacted', unit: '% of collisions', sig: 2 }, { id: 'half', label: 'Half-reacted time', unit: 's', fixed: 1 }]
    },
    about: {
      model: [
        'Each double dot is one molecule. Molecules move in straight lines and bounce off the walls and each other. Temperature sets their average kinetic energy.',
        'When an A₂ hits a B₂, the model works out the energy of the head-on part of the collision. If it is at least the activation energy, the pair reacts to give two AB. Otherwise they bounce apart unchanged.',
        'Nothing else decides the rate. The effects of temperature, concentration, activation energy and a catalyst all come from counting collisions.',
        'The share of collisions with enough energy comes out close to e^(−Ea/RT), the factor in the Arrhenius equation.',
        'The catalyst is modeled as a new pathway with half the activation energy. It does not change the temperature or the number of collisions.'
      ],
      limits: [
        'A₂, B₂ and AB are made up. The reaction only goes forward, and gives out no heat.',
        'The model is flat (two dimensions) and uses a couple of hundred molecules, so repeat runs differ. Run each setting more than once.',
        'Real molecules are far smaller compared with the space between them, and real reactions often happen in several steps.',
        'The alignment rule is a simple 1 in 3 chance. Real molecules have shapes, and the chance depends on the reaction.'
      ],
      tryThis: [
        'Run at 300 K and again at 400 K. Compare the half-reacted time. Does the number of collisions change much, or the share that react?',
        'Double the starting A₂. What happens to the collisions per second and to the rate?',
        'Add the catalyst. Watch the activation-energy marker move on the energy graph. Does the shape of the energy graph change?',
        'Set the activation energy to zero. Every A₂–B₂ collision reacts. Why is the rate still not instant?',
        'Why does the reaction slow down as it goes on?'
      ]
    },
    footer: 'A model, not a measurement. Runs on this computer only. Nothing is sent anywhere.',

    init: function (sim) {
      var st = sim.state, kT = KT_PER_K * sim.get('T');
      st.gas = new SimKit.Particles({ box: { x0: X0, y0: Y0, x1: X1, y1: Y1 }, collide: true });
      st.gas.piston.max = 1e9;
      st.gas.defineSpecies('A2', { mass: MASS, radius: RAD }).defineSpecies('B2', { mass: MASS, radius: RAD }).defineSpecies('AB', { mass: MASS, radius: RAD });
      st.gas.add('A2', sim.get('A0'), kT); st.gas.add('B2', sim.get('B0'), kT);
      st.gas.list.forEach(function (p) { p.ang = st.gas.rand() * 6.2832; p.spin = (st.gas.rand() - 0.5) * 6; });
      st.gas.onPair = onPair(sim);
      st.hits = 0; st.wins = 0; st.bins = new Array(NB).fill(0); st.flashes = []; st.tSample = 0; st.half = null;
      st.A0 = sim.get('A0'); st.B0 = sim.get('B0');
      sim.graph('amount').add('A', 0, st.A0); sim.graph('amount').add('B', 0, st.B0); sim.graph('amount').add('AB', 0, 0);
    },

    onControl: function (sim) { sim.reset(true); },

    step: function (sim, dt) {
      var st = sim.state, g = st.gas, L = g.list, i;
      g.step(dt);
      g.thermostat(KT_PER_K * sim.get('T'), dt, 0.3);
      for (i = 0; i < L.length; i++) L[i].ang += L[i].spin * dt;
      for (i = st.flashes.length - 1; i >= 0; i--) { st.flashes[i].t += dt; if (st.flashes[i].t > 0.45) st.flashes.splice(i, 1); }
      st.tSample += dt;
      var nA = g.count('A2'), nB = g.count('B2');
      if (st.half === null && Math.min(nA, nB) <= Math.min(st.A0, st.B0) / 2) {
        st.half = sim.t + dt;
        sim.addRow({ T: sim.get('T'), Ea: EaNow(sim), A0: st.A0, B0: st.B0, pct: st.hits ? 100 * st.wins / st.hits : 0, half: st.half });
      }
      if (st.tSample >= 0.1 - 1e-9) {
        st.tSample = 0; var gr = sim.graph('amount'), t = sim.t + dt;
        gr.add('A', t, nA); gr.add('B', t, nB); gr.add('AB', t, g.count('AB'));
      }
    },

    update: function (sim) {
      var st = sim.state, g = st.gas, T = sim.get('T'), i;
      sim.readout('A', g.count('A2')); sim.readout('B', g.count('B2')); sim.readout('AB', g.count('AB'));
      sim.readout('hits', st.hits); sim.readout('wins', st.wins);
      sim.readout('pct', st.hits ? 100 * st.wins / st.hits : NaN);
      sim.readout('half', st.half === null ? NaN : st.half);
      var bars = [], th = [], RT = R_GAS * T;
      for (i = 0; i < NB; i++) bars.push([(i + 0.5) * BIN, st.hits ? st.bins[i] / st.hits : 0]);
      for (i = 0; i <= 60; i++) { var e = NB * BIN * i / 60; th.push([e, Math.exp(-e / RT) * (1 - Math.exp(-BIN / RT)) * Math.exp(BIN / (2 * RT))]); }
      var gr = sim.graph('energy'); gr.set('bars', bars); gr.set('theory', th);
      gr.setMarkers([{ x: EaNow(sim), label: 'Activation energy', color: C.red }]);
    },

    draw: function (sim, ctx) {
      var st = sim.state, g = st.gas, L = g.list, T = sim.get('T'), i;
      ctx.fillStyle = '#ffffff'; ctx.fillRect(X0, Y0, X1 - X0, Y1 - Y0);
      ctx.save(); ctx.beginPath(); ctx.rect(X0, Y0, X1 - X0, Y1 - Y0); ctx.clip();
      lobes(ctx, L, 'A2', C.blue, C.blue); lobes(ctx, L, 'B2', C.orange, C.orange); lobes(ctx, L, 'AB', C.blue, C.orange);
      for (i = 0; i < st.flashes.length; i++) {
        var f = st.flashes[i], u = f.t / 0.45;
        ctx.strokeStyle = 'rgba(213,94,0,' + (1 - u).toFixed(2) + ')'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(f.x, f.y, 8 + 22 * u, 0, 6.2832); ctx.stroke();
      }
      ctx.restore();
      ctx.strokeStyle = D.heat((T - 200) / 400); ctx.lineWidth = 9; ctx.strokeRect(X0 - 4.5, Y0 - 4.5, X1 - X0 + 9, Y1 - Y0 + 9);
      ctx.strokeStyle = '#16202b'; ctx.lineWidth = 1.5; ctx.strokeRect(X0, Y0, X1 - X0, Y1 - Y0); ctx.strokeRect(X0 - 9, Y0 - 9, X1 - X0 + 18, Y1 - Y0 + 18);
      // key
      var ky = Y1 + 48, key = [['A₂', C.blue, C.blue, X0], ['B₂', C.orange, C.orange, X0 + 80], ['AB (product)', C.blue, C.orange, X0 + 160]];
      key.forEach(function (k) {
        ctx.fillStyle = k[1]; ctx.beginPath(); ctx.arc(k[3] + 6, ky - 5, 6, 0, 6.2832); ctx.fill();
        ctx.fillStyle = k[2]; ctx.beginPath(); ctx.arc(k[3] + 15, ky - 5, 6, 0, 6.2832); ctx.fill();
        D.text(ctx, k[0], k[3] + 27, ky, { size: 15 });
      });
      ctx.strokeStyle = C.red; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(X0 + 330, ky - 5, 8, 0, 6.2832); ctx.stroke();
      D.text(ctx, 'a collision that reacted', X0 + 345, ky, { size: 15 });
      D.text(ctx, 'Walls held at ' + T + ' K', sim.W - 20, ky, { size: 15, align: 'right', color: '#51606f' });
    }
  });
})();
