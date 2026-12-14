// TITLE: Effusion and Graham's Law
// Two gases in one container with a small hole. A particle leaves only if its own motion carries it to the hole.
(function () {
  'use strict';
  var C = SimKit.colors, D = SimKit.draw;
  var KT_PER_K = 2258;                         // model energy per kelvin, as in the other particle sims
  var X0 = 40, Y0 = 40, X1 = 380, Y1 = 420, MID = (Y0 + Y1) / 2, START = 400;

  var GASES = {
    H2: { label: 'Hydrogen, H₂ (2.02 g/mol)', name: 'H₂', M: 2.016 },
    He: { label: 'Helium, He (4.00 g/mol)', name: 'He', M: 4.003 },
    CH4: { label: 'Methane, CH₄ (16.0 g/mol)', name: 'CH₄', M: 16.04 },
    N2: { label: 'Nitrogen, N₂ (28.0 g/mol)', name: 'N₂', M: 28.01 },
    O2: { label: 'Oxygen, O₂ (32.0 g/mol)', name: 'O₂', M: 32.00 },
    Ar: { label: 'Argon, Ar (39.9 g/mol)', name: 'Ar', M: 39.95 },
    CO2: { label: 'Carbon dioxide, CO₂ (44.0 g/mol)', name: 'CO₂', M: 44.01 },
    Kr: { label: 'Krypton, Kr (83.8 g/mol)', name: 'Kr', M: 83.80 }
  };
  var opts = Object.keys(GASES).map(function (k) { return { value: k, label: GASES[k].label }; });

  SimKit.create({
    title: 'Effusion and Graham’s Law',
    tagline: 'Two gases leak through a tiny hole. Which escapes faster?',
    tryFirst: [{ label: 'Open the hole', play: true }, { label: 'Helium vs methane', set: { a: 'He', b: 'CH4' }, play: true }],
    autoplay: false,
    dt: 1 / 240, stepSize: 24, resetKeepsControls: true,
    controls: [
      { id: 'a', type: 'select', label: 'Gas A (blue)', value: 'He', options: opts },
      { id: 'b', type: 'select', label: 'Gas B (orange)', value: 'CH4', options: opts },
      { id: 'T', type: 'slider', label: 'Temperature', min: 100, max: 600, step: 10, value: 300, unit: 'K' },
      { more: true, id: 'hole', type: 'slider', label: 'Size of the hole', min: 20, max: 120, step: 10, value: 60, format: function (v) { return (v / 10).toFixed(0) + ' units'; },
        hint: 'Each run starts with 400 particles of each gas. Changing a setting starts a new run.' }
    ],
    readouts: [
      { id: 'nA', label: 'Gas A left inside', unit: '', fixed: 0 },
      { id: 'nB', label: 'Gas B left inside', unit: '', fixed: 0 },
      { id: 'hA', label: 'Half of A escaped after', unit: 's', fixed: 1 },
      { id: 'hB', label: 'Half of B escaped after', unit: 's', fixed: 1 },
      { id: 'ratio', label: 'Time for B ÷ time for A', unit: '', sig: 3 }
    ],
    graphs: [
      { id: 'left', title: 'Particles left inside', xLabel: 'Time (s)', yLabel: 'Number inside', yMin: 0, yMax: START * 1.05, xMaxAtLeast: 10,
        series: [{ id: 'A', label: 'Gas A', color: C.blue }, { id: 'B', label: 'Gas B', color: C.orange }] }
    ],
    table: {
      title: 'Runs (a row is added when half of both gases has escaped)',
      emptyText: 'No runs yet.',
      columns: [
        { id: 'a', label: 'Gas A' }, { id: 'tA', label: 'Half-escape time A', unit: 's', fixed: 1 },
        { id: 'b', label: 'Gas B' }, { id: 'tB', label: 'Half-escape time B', unit: 's', fixed: 1 },
        { id: 'ratio', label: 'tB ÷ tA', sig: 3 }]
    },
    about: {
      model: [
        'Each dot is a share of a gas. Both gases are at the same temperature, so they have the same average kinetic energy. The lighter gas therefore moves faster.',
        'A particle escapes only when its own straight-line motion carries it into the hole. Nothing in the model mentions Graham’s law.',
        'The time for half of a gas to escape is recorded for each gas. Graham’s law predicts that the ratio of these times equals the square root of the ratio of the molar masses.',
        'Molar masses are real values.'
      ],
      limits: [
        'The model is flat (two dimensions), slowed down, and uses 400 dots of each gas, so repeat runs differ by several percent. Run each pair more than once and average.',
        'The dots bounce off the walls in random directions, as particles do from a real, rough wall. They do not collide with each other. That matches true effusion, where the hole is small compared with the distance particles travel between collisions.',
        'Outside the hole is a vacuum, so nothing comes back in.'
      ],
      tryThis: [
        'Helium and methane have molar masses in a ratio of 1 to 4. Predict the ratio of escape times, then test it.',
        'Choose a pair with a mass ratio of 1 to 16 (close to hydrogen and oxygen). What ratio of times do you get?',
        'Change the temperature. Both gases speed up. Does the ratio change?',
        'Make the hole bigger. What changes, and what does not?',
        'Why does the gas left behind become richer in the heavier gas?'
      ]
    },
    footer: 'A model, not a measurement. Runs on this computer only. Nothing is sent anywhere.',

    init: function (sim) {
      var st = sim.state, a = GASES[sim.get('a')], b = GASES[sim.get('b')], kT = KT_PER_K * sim.get('T'), h = sim.get('hole');
      st.gas = new SimKit.Particles({ box: { x0: X0, y0: Y0, x1: X1, y1: Y1 }, collide: false, roughWalls: true });
      st.gas.piston.max = 1e9;
      st.gas.defineSpecies('A', { mass: a.M, radius: 3, color: C.blue }).defineSpecies('B', { mass: b.M, radius: 3, color: C.orange });
      st.gas.add('A', START, kT); st.gas.add('B', START, kT);
      st.gas.hole = { y0: MID - h / 2, y1: MID + h / 2 };
      st.out = [];
      st.gas.onEscape = function (p) { st.out.push(p); };
      st.halfA = null; st.halfB = null; st.tSample = 0; st.rowDone = false;
      sim.graph('left').setSeries('A', { label: a.name }); sim.graph('left').setSeries('B', { label: b.name });
      sim.graph('left').add('A', 0, START); sim.graph('left').add('B', 0, START);
      sim.readoutLabel('nA', a.name + ' left inside'); sim.readoutLabel('nB', b.name + ' left inside');
      sim.readoutLabel('hA', 'Half of ' + a.name + ' escaped after'); sim.readoutLabel('hB', 'Half of ' + b.name + ' escaped after');
    },
    onControl: function (sim) { sim.reset(true); },

    step: function (sim, dt) {
      var st = sim.state, g = st.gas, i, t = sim.t + dt;
      g.step(dt);                                  // no thermostat: the particles inside never change speed
      for (i = st.out.length - 1; i >= 0; i--) { var p = st.out[i]; p.x += p.vx * dt; p.y += p.vy * dt; if (p.x > sim.W + 10 || p.y < -10 || p.y > sim.H + 10) st.out.splice(i, 1); }
      var nA = g.count('A'), nB = g.count('B');
      if (st.halfA === null && nA <= START / 2) st.halfA = t;
      if (st.halfB === null && nB <= START / 2) st.halfB = t;
      if (!st.rowDone && st.halfA !== null && st.halfB !== null) {
        st.rowDone = true; var a = GASES[sim.get('a')], b = GASES[sim.get('b')];
        sim.addRow({ a: a.name, MA: a.M, tA: st.halfA, b: b.name, MB: b.M, tB: st.halfB, ratio: st.halfB / st.halfA });
      }
      st.tSample += dt;
      if (st.tSample >= 0.1 - 1e-9) { st.tSample = 0; sim.graph('left').add('A', t, nA); sim.graph('left').add('B', t, nB); }
    },

    update: function (sim) {
      var st = sim.state;
      sim.readout('nA', st.gas.count('A')); sim.readout('nB', st.gas.count('B'));
      sim.readout('hA', st.halfA === null ? NaN : st.halfA); sim.readout('hB', st.halfB === null ? NaN : st.halfB);
      sim.readout('ratio', st.halfA !== null && st.halfB !== null ? st.halfB / st.halfA : NaN);
    },

    draw: function (sim, ctx) {
      var st = sim.state, g = st.gas, h = g.hole, a = GASES[sim.get('a')], b = GASES[sim.get('b')], i;
      ctx.fillStyle = '#ffffff'; ctx.fillRect(X0, Y0, X1 - X0, Y1 - Y0);
      ctx.fillStyle = '#eef1f5'; ctx.fillRect(X1 + 10, Y0 - 8, sim.W - X1 - 30, Y1 - Y0 + 16);
      D.text(ctx, 'vacuum', (X1 + sim.W) / 2, Y0 + 22, { size: 15, color: '#7b8794', align: 'center' });
      g.draw(ctx);
      ctx.save(); ctx.beginPath(); ctx.rect(X1, Y0 - 8, sim.W - X1 - 20, Y1 - Y0 + 16); ctx.clip();
      for (i = 0; i < st.out.length; i++) { var p = st.out[i]; ctx.fillStyle = p.color; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 6.2832); ctx.fill(); }
      ctx.restore();
      // walls: thick, with a gap in the right-hand wall
      ctx.strokeStyle = '#16202b'; ctx.lineWidth = 8; ctx.lineCap = 'butt';
      ctx.beginPath(); ctx.moveTo(X1 + 4, h.y0); ctx.lineTo(X1 + 4, Y0 - 4); ctx.lineTo(X0 - 4, Y0 - 4); ctx.lineTo(X0 - 4, Y1 + 4); ctx.lineTo(X1 + 4, Y1 + 4); ctx.lineTo(X1 + 4, h.y1); ctx.stroke();
      // key
      var ky = Y1 + 52;
      ctx.fillStyle = C.blue; ctx.beginPath(); ctx.arc(X0 + 6, ky - 5, 6, 0, 6.2832); ctx.fill(); D.text(ctx, a.name + '  (' + SimKit.fmt(a.M, 3) + ' g/mol)', X0 + 20, ky, { size: 15 });
      ctx.fillStyle = C.orange; ctx.beginPath(); ctx.arc(X0 + 226, ky - 5, 6, 0, 6.2832); ctx.fill(); D.text(ctx, b.name + '  (' + SimKit.fmt(b.M, 3) + ' g/mol)', X0 + 240, ky, { size: 15 });
      D.text(ctx, 'Both gases at ' + sim.get('T') + ' K', sim.W - 20, ky, { size: 15, align: 'right', color: '#51606f' });
    }
  });
})();
