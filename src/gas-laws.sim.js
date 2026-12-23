// TITLE: Gas Laws
// Particles in a container with a piston. Pressure is measured from wall hits, never from PV = nRT.
(function () {
  'use strict';
  var C = SimKit.colors, D = SimKit.draw;

  // ---- scale between the model and real units ----
  var R = 8.314;               // L kPa / (mol K)
  var PX_PER_L = 14;           // container width on screen per liter
  var PER_MOL = 200;           // particles drawn per mole
  var KT_PER_K = 2258;         // model energy per kelvin (sets how fast the dots move on screen)
  var X0 = 40, Y0 = 70, Y1 = 430, BOXH = Y1 - Y0;
  // Converts the model's wall push into kPa. A fixed number: it does not depend on P, V, n or T.
  var P_SCALE = R * PX_PER_L * BOXH / (PER_MOL * KT_PER_K);
  // Converts on-screen speed to m/s so that the model's root-mean-square speed matches sqrt(3RT/M).
  var MS_PER_PX = Math.sqrt(3 * 8314.5 / (2 * KT_PER_K));
  var VMIN = 5, VMAX = 50;

  var GASES = {
    He: { label: 'Helium (4.00 g/mol)', M: 4.003, color: C.orange },
    Ne: { label: 'Neon (20.2 g/mol)', M: 20.18, color: C.red },
    N2: { label: 'Nitrogen (28.0 g/mol)', M: 28.01, color: C.blue },
    Ar: { label: 'Argon (39.9 g/mol)', M: 39.95, color: C.purple },
    CO2: { label: 'Carbon dioxide (44.0 g/mol)', M: 44.01, color: C.green }
  };
  var XOPTS = {
    V: { label: 'Volume (L)', f: function (r) { return r.V; } },
    invV: { label: '1 / Volume (1/L)', f: function (r) { return 1 / r.V; } },
    TK: { label: 'Temperature (K)', f: function (r) { return r.T; } },
    TC: { label: 'Temperature (°C)', f: function (r) { return r.T - 273.15; } },
    n: { label: 'Amount of gas (mol)', f: function (r) { return r.n; } }
  };
  var YOPTS = {
    P: { label: 'Pressure (kPa)', f: function (r) { return r.P; } },
    V: { label: 'Volume (L)', f: function (r) { return r.V; } },
    PV: { label: 'P × V (L·kPa)', f: function (r) { return r.P * r.V; } }
  };

  function kT(sim) { return KT_PER_K * sim.get('T'); }
  function volume(st) { return st.gas.width() / PX_PER_L; }

  function build(sim) {
    var st = sim.state, g = GASES[sim.get('gas')];
    st.gas = new SimKit.Particles({ box: { x0: X0, y0: Y0, x1: X0 + PX_PER_L * sim.get('V'), y1: Y1 }, collide: sim.get('size') });
    st.gas.defineSpecies('gas', { mass: g.M, radius: 2.5, color: g.color });
    st.gas.add('gas', Math.round(sim.get('n') * PER_MOL), kT(sim));
    st.gas.piston.min = VMIN * PX_PER_L; st.gas.piston.max = VMAX * PX_PER_L; st.gas.piston.maxSpeed = 320;
    st.widths = []; st.wAcc = 0; st.wN = 0; st.wT = 0;
    st.lastChange = 0; st.hist = null; st.histT = 0; st.trail = []; st.tracked = null;
    applyMode(sim);
  }
  function applyMode(sim) {
    var st = sim.state, free = sim.get('mode') === 'free', P = st.gas.piston;
    sim.show('V', !free); sim.show('Pext', free);
    if (free) {
      P.mode = 'free'; P.u = 0; P.target = null;
    } else {
      P.mode = 'fixed'; P.target = X0 + PX_PER_L * sim.get('V');
    }
    touched(sim);
  }
  function touched(sim) { sim.state.lastChange = sim.t; }
  function setCount(sim) {
    var st = sim.state, want = Math.round(sim.get('n') * PER_MOL), have = st.gas.count();
    if (want > have) st.gas.add('gas', want - have, kT(sim)); else if (want < have) st.gas.remove('gas', have - want);
  }
  // Average of the measured quantities over the time since the last change (up to 6 s).
  function measure(sim, maxWindow) {
    var st = sim.state, win = Math.min(maxWindow, sim.t - st.lastChange - 0.6);
    var bins = Math.max(1, Math.round(win / 0.1)), s = 0, c = 0;
    for (var i = st.widths.length - 1; i >= 0 && c < bins; i--, c++) s += st.widths[i];
    return { window: win, P: st.gas.pressure(Math.max(0.5, win)) * P_SCALE, V: c ? s / c / PX_PER_L : volume(st) };
  }
  function replot(sim) {
    var gr = sim.graph('data'), xo = XOPTS[sim.get('gx')], yo = YOPTS[sim.get('gy')];
    gr.setLabels({ x: xo.label, y: yo.label, title: yo.label.replace(/ \(.*/, '') + ' against ' + xo.label.replace(/ \(.*/, '').toLowerCase() });
    gr.def.showXIntercept = sim.get('gx') === 'TC';
    gr.set('pts', sim.rows.map(function (r) { return [xo.f(r), yo.f(r)]; }));
  }

  SimKit.create({
    title: 'Gas Laws',
    tagline: 'Squeeze, heat or add gas. What happens to the pressure?',
    tryFirst: [{ label: 'Heat it to 600 K', set: { T: 600 } }, { label: 'Squeeze it to 10 L', set: { mode: 'fixed', V: 10 } }],
    dt: 1 / 240, stepSize: 24,
    controls: [
      { id: 'mode', type: 'select', label: 'Container', value: 'fixed', options: [
        { value: 'fixed', label: 'Fixed volume (you set the volume)' },
        { value: 'free', label: 'Free piston (you set the pressure)' }] },
      { id: 'T', type: 'slider', label: 'Temperature', min: 50, max: 600, step: 10, value: 300,
        format: function (v) { return v + ' K  (' + SimKit.fixed(v - 273.15, 0) + ' °C)'; } },
      { id: 'V', type: 'slider', label: 'Volume', min: VMIN, max: VMAX, step: 0.5, value: 25, format: function (v) { return v.toFixed(1) + ' L'; }, hint: 'You can also drag the piston.' },
      { id: 'Pext', type: 'slider', label: 'Pressure on the piston', min: 40, max: 400, step: 5, value: 100, unit: 'kPa' },
      { id: 'n', type: 'slider', label: 'Amount of gas', min: 0.2, max: 2, step: 0.1, value: 1, format: function (v) { return v.toFixed(1) + ' mol'; } },
      { more: true, id: 'gas', type: 'select', label: 'Gas', value: 'N2', options: Object.keys(GASES).map(function (k) { return { value: k, label: GASES[k].label }; }) },
      { more: true, type: 'heading', label: 'Options' },
      { more: true, id: 'size', type: 'toggle', label: 'Particles have real size and bounce off each other', value: false, hint: 'Off: an ideal gas. On: a real-gas effect appears when the gas is squeezed.' },
      { more: true, id: 'track', type: 'toggle', label: 'Follow one particle', value: false },
      { more: true, type: 'heading', label: 'Graph of recorded data' },
      { more: true, id: 'gy', type: 'select', label: 'Up the side (y)', value: 'P', options: Object.keys(YOPTS).map(function (k) { return { value: k, label: YOPTS[k].label }; }) },
      { more: true, id: 'gx', type: 'select', label: 'Along the bottom (x)', value: 'V', options: Object.keys(XOPTS).map(function (k) { return { value: k, label: XOPTS[k].label }; }) }
    ],
    readouts: [
      { id: 'P', label: 'Pressure (from wall hits)', unit: 'kPa', sig: 3 },
      { id: 'Patm', label: 'Pressure', unit: 'atm', sig: 3 },
      { id: 'V', label: 'Volume', unit: 'L', fixed: 1 },
      { id: 'T', label: 'Temperature', unit: 'K', fixed: 0 },
      { id: 'n', label: 'Amount of gas', unit: 'mol', fixed: 1 },
      { id: 'speed', label: 'Typical particle speed', unit: 'm/s', sig: 3 },
      { id: 'k', label: 'P × V ÷ (n × T)', unit: 'L·kPa/(mol·K)', sig: 3 }
    ],
    graphs: [
      { id: 'data', title: 'Pressure against volume', xLabel: 'Volume (L)', yLabel: 'Pressure (kPa)', fit: 'pts', legend: false,
        series: [{ id: 'pts', label: 'Recorded points', color: C.blue, style: 'points' }] },
      { id: 'speeds', title: 'Particle speeds right now', xLabel: 'Speed (m/s)', yLabel: 'Share of particles', yMin: 0,
        series: [{ id: 'bars', label: 'Counted in the model', color: C.sky, style: 'bars' }, { id: 'theory', label: 'Expected at this temperature', color: C.black, style: 'line' }] }
    ],
    table: {
      title: 'Data table',
      columns: [
        { id: 'T', label: 'T', unit: 'K', fixed: 0, sig: 4 }, { id: 'V', label: 'V', unit: 'L', fixed: 1, sig: 4 },
        { id: 'n', label: 'n', unit: 'mol', fixed: 1, sig: 3 }, { id: 'P', label: 'P', unit: 'kPa', sig: 3 }],
      record: function (sim) {
        var m = measure(sim, 8);
        if (m.window < 2) { sim.message('Let the gas settle for a few seconds, then record.'); return null; }
        sim.message('');
        return { T: sim.get('T'), V: m.V, n: sim.state.gas.count() / PER_MOL, P: m.P };
      },
      onChange: replot
    },
    about: {
      model: [
        'Each dot stands for a share of the gas (200 dots per mole). The dots move in straight lines and bounce off the walls without losing energy.',
        'Pressure is not calculated from PV = nRT. It is measured by adding up the push of every dot that hits a wall, so the gas laws appear on their own.',
        'Temperature sets the average kinetic energy of the dots. The walls are held at the temperature you choose, so the gas warms or cools to match.',
        'With the free piston, the piston is pushed inward by the outside pressure and outward by the dots hitting it. It settles where the two balance.',
        'Changing the gas changes the mass of each dot. Lighter dots move faster at the same temperature, and the pressure stays the same.'
      ],
      limits: [
        'The model is flat (two dimensions) and uses a few hundred dots, not about 10²³ particles. That is why the pressure reading flickers. Recorded points use an average over several seconds.',
        'Speeds are slowed down enormously so they can be seen. The speed readout is scaled to match real gases.',
        'Because the model is flat, the shape of the speed graph is a little different from a real three-dimensional gas, but it shifts with temperature and mass in the same way.',
        'With the ideal setting the dots have no size and pass through each other. Turn on real size to see pressure rise above the ideal value when the gas is squeezed. The size of the dots is hugely exaggerated, so the effect is far bigger than for a real gas at these pressures. The model has no attraction between particles, so it never turns to liquid.'
      ],
      tryThis: [
        'Boyle’s law: keep temperature and amount fixed, record pressure at six volumes, then graph P against 1/V.',
        'Charles’s law: choose the free piston, record volume at six temperatures, then graph V against temperature in °C and turn on the best-fit line. Where does the line reach zero volume?',
        'Pressure and temperature: fixed volume, record pressure at several temperatures.',
        'Avogadro’s law: free piston, change the amount of gas and record the volume.',
        'Switch between helium and carbon dioxide at the same temperature. What changes, and what does not?',
        'Watch the P × V ÷ (n × T) readout while you change things. What is this number?'
      ]
    },
    footer: 'A model, not a measurement. Runs on this computer only. Nothing is sent anywhere.',

    init: function (sim) { build(sim); replot(sim); },

    onControl: function (sim, id, v) {
      var st = sim.state, gas = st.gas;
      if (id === 'mode') {
        if (v === 'free') {            // start from the pressure the gas has now, so nothing jumps
          var p = (gas.count() / PER_MOL) * R * sim.get('T') / volume(st);
          sim.set('Pext', SimKit.clamp(Math.round(p / 5) * 5, 40, 400));
        } else { sim.set('V', SimKit.clamp(Math.round(volume(st) * 2) / 2, VMIN, VMAX)); }
        applyMode(sim);
      } else if (id === 'V') { gas.piston.target = X0 + PX_PER_L * v; touched(sim); }
      else if (id === 'n') { setCount(sim); touched(sim); }
      else if (id === 'T' || id === 'Pext') { touched(sim); }
      else if (id === 'gas') {
        var g = GASES[v], sp = gas.species.gas, f = Math.sqrt(sp.mass / g.M);
        sp.mass = g.M; sp.color = g.color;
        gas.list.forEach(function (p) { p.m = g.M; p.color = g.color; p.vx *= f; p.vy *= f; });   // same energy, new mass
        st.hist = null; touched(sim);
      } else if (id === 'size') { gas.collide = v; touched(sim); }
      else if (id === 'track') { st.trail = []; st.tracked = null; }
      else if (id === 'gx' || id === 'gy') replot(sim);
    },

    onPointer: function (sim, kind, pt) {
      var st = sim.state;
      if (sim.get('mode') !== 'fixed') return;
      if (kind === 'down') st.dragging = Math.abs(pt.x - st.gas.box.x1 - 10) < 40 && pt.y > Y0 - 20 && pt.y < Y1 + 20;
      if (kind === 'up') st.dragging = false;
      if ((kind === 'drag' || kind === 'down') && st.dragging) {
        var v = SimKit.clamp(Math.round((pt.x - 8 - X0) / PX_PER_L * 2) / 2, VMIN, VMAX);
        sim.set('V', v); st.gas.piston.target = X0 + PX_PER_L * v; touched(sim);
      }
    },

    step: function (sim, dt) {
      var st = sim.state, gas = st.gas, P = gas.piston;
      if (P.mode === 'free') {
        P.mass = 60 * gas.species.gas.mass;
        P.force = sim.get('Pext') / P_SCALE * BOXH;
        P.damping = 0.6 * Math.sqrt(P.force / gas.width() * P.mass);
      }
      gas.step(dt);
      gas.thermostat(kT(sim), dt, 0.35);
      st.wAcc += gas.width(); st.wN++; st.wT += dt;
      if (st.wT >= 0.1 - 1e-9) { st.widths.push(st.wAcc / st.wN); if (st.widths.length > 200) st.widths.shift(); st.wAcc = 0; st.wN = 0; st.wT = 0; }
      if (sim.get('track')) {
        if (!st.tracked || st.tracked.dead || gas.list.indexOf(st.tracked) < 0) { st.tracked = gas.list[0] || null; st.trail = []; }
        if (st.tracked) { st.trail.push(st.tracked.x, st.tracked.y); if (st.trail.length > 1400) st.trail.splice(0, 2); }
      }
    },

    update: function (sim) {
      var st = sim.state, gas = st.gas, n = gas.count() / PER_MOL, T = sim.get('T');
      var m = measure(sim, 3), Pk = m.P, V = volume(st);
      sim.readout('P', Pk); sim.readout('Patm', Pk / 101.325); sim.readout('V', V); sim.readout('T', T); sim.readout('n', n);
      var v2 = 0; gas.list.forEach(function (p) { v2 += p.vx * p.vx + p.vy * p.vy; });
      sim.readout('speed', gas.count() ? Math.sqrt(v2 / gas.count()) * MS_PER_PX : 0);
      sim.readout('k', m.window >= 2 ? Pk * V / (n * T) : NaN);
      if (gas.piston.atStop) sim.message(gas.piston.atStop > 0 ? 'The piston is at its outer stop (50 L). The gas cannot expand further.' : 'The piston is at its inner stop (5 L). The gas cannot be squeezed further.');
      else if (st.msgStop) sim.message('');
      st.msgStop = !!gas.piston.atStop;
      // speed histogram, smoothed over about a second
      var M = gas.species.gas.mass, vmax = 3.2 * Math.sqrt(2 * kT(sim) / M), nb = 24, bw = vmax / nb, counts = new Array(nb).fill(0), i;
      if (!st.hist || st.histVmax !== vmax) { st.hist = new Array(nb).fill(0); st.histVmax = vmax; st.histW = 0; }
      gas.list.forEach(function (p) { var b = Math.floor(Math.sqrt(p.vx * p.vx + p.vy * p.vy) / bw); if (b < nb) counts[b]++; });
      var a = sim.running ? 0.04 : 0;
      if (st.histW === 0) a = 1;
      for (i = 0; i < nb; i++) st.hist[i] += a * (counts[i] / Math.max(1, gas.count()) - st.hist[i]);
      st.histW = 1;
      var bars = [], th = [];
      for (i = 0; i < nb; i++) bars.push([(i + 0.5) * bw * MS_PER_PX, st.hist[i]]);
      for (i = 0; i <= 60; i++) { var v = vmax * i / 60; th.push([v * MS_PER_PX, SimKit.speedDist2D(v, M, kT(sim)) * bw]); }
      var gr = sim.graph('speeds'); gr.set('bars', bars); gr.set('theory', th);
    },

    draw: function (sim, ctx) {
      var st = sim.state, gas = st.gas, b = gas.box, T = sim.get('T'), free = sim.get('mode') === 'free', i;
      var heat = D.heat((T - 50) / 550);
      var cyl = { x0: X0, y0: Y0, y1: Y1, x1: b.x1, xMax: X0 + VMAX * PX_PER_L, stageW: sim.W, wallColor: heat,
        ruler: { perUnit: PX_PER_L, max: VMAX, minor: 1, major: 5, labelEvery: 10, unit: 'L' } };
      D.cylinderBack(ctx, cyl);
      // followed particle trail
      if (sim.get('track') && st.trail.length > 3) {
        ctx.strokeStyle = 'rgba(213,94,0,.55)'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(st.trail[0], st.trail[1]);
        for (i = 2; i < st.trail.length; i += 2) ctx.lineTo(st.trail[i], st.trail[i + 1]);
        ctx.stroke();
      }
      ctx.save(); ctx.beginPath(); ctx.rect(X0, Y0, b.x1 - X0, BOXH); ctx.clip();
      gas.draw(ctx);
      if (sim.get('track') && st.tracked) {
        ctx.fillStyle = '#16202b'; ctx.beginPath(); ctx.arc(st.tracked.x, st.tracked.y, 5.5, 0, 6.2832); ctx.fill();
        ctx.strokeStyle = '#F0E442'; ctx.lineWidth = 2; ctx.stroke();
      }
      ctx.restore();
      D.cylinderFront(ctx, cyl);   // walls are colored by the temperature they are held at
      if (free) {
        ctx.strokeStyle = C.red; ctx.fillStyle = C.red; ctx.lineWidth = 3;
        var len = 14 + sim.get('Pext') / 400 * 46;
        [Y0 + 70, Y1 - 70].forEach(function (y) { D.arrow(ctx, b.x1 + 22 + len, y, b.x1 + 22, y, 10); });
        D.text(ctx, 'outside pressure', Math.min(b.x1 + 26, sim.W - 130), Y0 + 50, { size: 14, color: C.red, bold: true });
      }
      // caption
      D.text(ctx, 'Walls held at ' + T + ' K', X0, Y1 + 34, { size: 15, bold: true, color: T > 325 ? C.red : (T < 275 ? C.blue : '#16202b') });
      D.text(ctx, free ? 'Piston free to move' : 'Piston locked in place', X0 + 230, Y1 + 34, { size: 15, color: '#51606f' });
      D.text(ctx, gas.count() + ' dots = ' + (gas.count() / PER_MOL).toFixed(1) + ' mol', sim.W - 20, Y1 + 34, { size: 15, color: '#51606f', align: 'right' });
    }
  });
})();
