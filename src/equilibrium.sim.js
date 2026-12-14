// TITLE: Equilibrium and Le Chatelier
// N2O4 (colorless) <=> 2 NO2 (brown). Molecules split and join one by one; the balance point appears on its own.
(function () {
  'use strict';
  var C = SimKit.colors, D = SimKit.draw;

  // ---- real chemistry used to set the model ----
  var KC_298 = 4.63e-3;        // mol/L at 25 C for N2O4 <=> 2 NO2
  var DH = 57200;              // J/mol, the forward (splitting) reaction takes in heat
  function Kc(T) { return KC_298 * (298 / T) * Math.exp(-DH / 8.314 * (1 / T - 1 / 298)); }   // mol/L

  // ---- scale between the model and real units ----
  var KT_PER_K = 2258, PX_PER_L = 180, X0 = 40, Y0 = 70, Y1 = 410, BOXH = Y1 - Y0;
  var AREA_PER_L = PX_PER_L * BOXH;
  var DOTS_PER_MMOL = 4;       // each dot is 0.25 mmol
  var R_NO2 = 3.5, R_N2O4 = 5, M_NO2 = 46.0, M_N2O4 = 92.0;
  var VMIN = 1, VMAX = 4, MAX_UNITS = 960;   // most NO2-equivalents allowed, to keep things smooth

  // Chance per second that one N2O4 dot splits. Two NO2 dots always join when they meet, so the splitting rate
  // is set to (real Kc) x (rate at which NO2 dots meet). That makes the model settle at the real Kc.
  function kSplit(T) { return Kc(T) * 1000 * DOTS_PER_MMOL * 2 * R_NO2 * Math.sqrt(Math.PI * KT_PER_K * T / M_NO2) / AREA_PER_L; }

  function conc(count, st) { return count / DOTS_PER_MMOL / 1000 / (st.gas.width() / PX_PER_L); }   // mol/L
  function units(st) { return st.gas.count('NO2') + 2 * st.gas.count('N2O4'); }

  function onPair(a, b, info) {
    if (a.type === 'NO2' && b.type === 'NO2' && info.fresh) {          // two NO2 meet: they join
      var g = info.engine;
      a.x = (a.x + b.x) / 2; a.y = (a.y + b.y) / 2; a.vx = (a.vx + b.vx) / 2; a.vy = (a.vy + b.vy) / 2;
      g.setType(a, 'N2O4'); a.ang = Math.atan2(info.ny, info.nx); b.dead = true;
    }
    return true;      // nothing bounces: apart from joining, the dots behave as an ideal gas
  }
  function splitSome(sim, dt) {
    var st = sim.state, g = st.gas, T = sim.get('T'), p = 1 - Math.exp(-kSplit(T) * dt), L = g.list, n = L.length;
    var sd = Math.sqrt(KT_PER_K * T / M_N2O4);
    for (var i = 0; i < n; i++) {
      var a = L[i];
      if (a.type !== 'N2O4' || g.rand() >= p) continue;
      // the two halves fly apart with the same spread of speeds that joining pairs arrive with
      var k = sd * Math.hypot(SimKit.gauss(g.rand), SimKit.gauss(g.rand), SimKit.gauss(g.rand)), ang = g.rand() * 6.2832;
      var cx = Math.cos(ang), cy = Math.sin(ang), vx = a.vx, vy = a.vy, off = R_NO2 + 0.3;
      g.setType(a, 'NO2');
      g.addAt('NO2', a.x + cx * off, a.y + cy * off, vx + k * cx, vy + k * cy);
      a.x -= cx * off; a.y -= cy * off; a.vx = vx - k * cx; a.vy = vy - k * cy;
    }
  }
  function addDots(sim, type, count) {
    var st = sim.state, room = MAX_UNITS - units(st), per = type === 'N2O4' ? 2 : 1;
    count = Math.min(count, Math.floor(room / per));
    if (count <= 0) { sim.message('The container is full. Remove some gas or press Reset.'); return; }
    st.gas.add(type, count, KT_PER_K * sim.get('T')).forEach(function (p) { p.ang = st.gas.rand() * 6.2832; });
    sim.message('');
  }

  SimKit.create({
    title: 'Equilibrium and Le Chatelier',
    tagline: 'Colorless N₂O₄ ⇌ brown NO₂. Push it and watch it push back.',
    tryFirst: [{ label: 'Start the reaction', play: true }, { label: 'Add NO₂', press: 'Add NO₂', play: true }],
    autoplay: false,
    dt: 1 / 240, stepSize: 24,
    controls: [
      { id: 'T', type: 'slider', label: 'Temperature', min: 273, max: 373, step: 5, value: 298,
        format: function (v) { return v + ' K  (' + SimKit.fixed(v - 273.15, 0) + ' °C)'; } },
      { id: 'V', type: 'slider', label: 'Volume', min: VMIN, max: VMAX, step: 0.25, value: 2, format: function (v) { return v.toFixed(2) + ' L'; }, hint: 'You can also drag the piston.' },
      { type: 'heading', label: 'Add or remove gas' },
      { type: 'button', label: 'Add N₂O₄', onClick: function (sim) { addDots(sim, 'N2O4', 40); } },
      { type: 'button', label: 'Add NO₂', onClick: function (sim) { addDots(sim, 'NO2', 80); } },
      { type: 'button', label: 'Remove half the NO₂', onClick: function (sim) { var g = sim.state.gas; g.remove('NO2', Math.floor(g.count('NO2') / 2)); } },
      { type: 'heading', label: 'Start again with' },
      { type: 'button', label: 'Only N₂O₄', onClick: function (sim) { sim.state.startWith = 'N2O4'; restart(sim); } },
      { type: 'button', label: 'Only NO₂', onClick: function (sim) { sim.state.startWith = 'NO2'; restart(sim); } }
    ],
    readouts: [
      { id: 'cD', label: '[N₂O₄]', unit: 'mol/L', sig: 3 },
      { id: 'cM', label: '[NO₂]', unit: 'mol/L', sig: 3 },
      { id: 'Q', label: 'Q = [NO₂]² ÷ [N₂O₄]', unit: '', sig: 2 },
      { id: 'K', label: 'Kᴄ at this temperature', unit: '', sig: 3 },
      { id: 'nD', label: 'N₂O₄ dots', unit: '', fixed: 0 },
      { id: 'nM', label: 'NO₂ dots', unit: '', fixed: 0 }
    ],
    graphs: [
      { id: 'conc', title: 'Concentrations', xLabel: 'Time (s)', yLabel: 'Concentration (mol/L)', yMin: 0, window: 90,
        series: [{ id: 'D', label: 'N₂O₄', color: C.blue }, { id: 'M', label: 'NO₂', color: C.brown }] },
      { id: 'q', title: 'Q compared with K', xLabel: 'Time (s)', yLabel: 'Q and K', yMin: 0, window: 90,
        series: [{ id: 'Q', label: 'Q (from the dots, smoothed)', color: C.green }, { id: 'K', label: 'K at the set temperature', color: C.black, style: 'dashed' }] }
    ],
    about: {
      model: [
        'Each dot is a share of the gas (0.25 mmol). A pale double dot is N₂O₄ and a brown dot is NO₂. The brown tint of the container follows the NO₂ concentration, as the color of the real gas does.',
        'Two things happen one molecule at a time. Any N₂O₄ can split, and it is more likely to split when it is hot. Any two NO₂ that meet join together. Nothing tells the system where the balance point is.',
        'K at 25 °C (4.63 × 10⁻³) and the heat of reaction (+57.2 kJ/mol to split N₂O₄) are real values. The splitting rate is set so that the model balances at the real K for each temperature.',
        'Q is worked out from the dots on screen. At equilibrium Q hovers around K. After a disturbance Q moves away from K and then drifts back.'
      ],
      limits: [
        'The real reaction reaches equilibrium in a tiny fraction of a second. Here it is slowed down so the approach can be watched.',
        'The graphs show the last 90 seconds. With a few hundred dots the numbers always wobble. That wobble is real behavior for a small sample: equilibrium is a balance of two reactions that never stop.',
        'The dots pass through one another unless two NO₂ join. This keeps the gas ideal so that Q settles at K for every volume.',
        'The model is flat (two dimensions). K is assumed to follow the van ’t Hoff equation with a constant heat of reaction.'
      ],
      tryThis: [
        'Start with only N₂O₄, then with only NO₂. Compare the final concentrations and the final Q.',
        'At equilibrium, add NO₂. Which way does the reaction shift? What happens to Q, and to K?',
        'Halve the volume. Both concentrations jump at once. What happens next, and why does the side with fewer molecules gain?',
        'Raise the temperature. This is the only change here that moves K itself. Which direction takes in heat?',
        'Pause at equilibrium and step forward slowly. Are molecules still reacting?'
      ]
    },
    footer: 'A model, not a measurement. Runs on this computer only. Nothing is sent anywhere.',

    init: function (sim) {
      var st = sim.state, keep = sim._startWith || 'N2O4';
      st.startWith = keep;
      st.gas = new SimKit.Particles({ box: { x0: X0, y0: Y0, x1: X0 + PX_PER_L * sim.get('V'), y1: Y1 }, collide: true, pointWalls: true });
      st.gas.defineSpecies('NO2', { mass: M_NO2, radius: R_NO2, color: C.brown });
      st.gas.defineSpecies('N2O4', { mass: M_N2O4, radius: R_N2O4, color: '#9fb4c9' });
      st.gas.onPair = onPair;
      st.gas.piston.min = VMIN * PX_PER_L; st.gas.piston.max = VMAX * PX_PER_L; st.gas.piston.maxSpeed = 500;
      st.gas.piston.target = X0 + PX_PER_L * sim.get('V');
      // 0.030 mol/L of N2O4 in 2 L, or the same atoms as NO2
      if (keep === 'N2O4') addDots(sim, 'N2O4', 240); else addDots(sim, 'NO2', 480);
      st.sD = null; st.sM = null; st.tSample = 0;
    },

    onControl: function (sim, id, v) {
      if (id === 'V') sim.state.gas.piston.target = X0 + PX_PER_L * v;
    },

    onPointer: function (sim, kind, pt) {
      var st = sim.state;
      if (kind === 'down') st.dragging = Math.abs(pt.x - st.gas.box.x1 - 10) < 40 && pt.y > Y0 - 20 && pt.y < Y1 + 20;
      if (kind === 'up') st.dragging = false;
      if ((kind === 'drag' || kind === 'down') && st.dragging) {
        var v = SimKit.clamp(Math.round((pt.x - 8 - X0) / PX_PER_L * 4) / 4, VMIN, VMAX);
        sim.set('V', v); st.gas.piston.target = X0 + PX_PER_L * v;
      }
    },

    step: function (sim, dt) {
      var st = sim.state, g = st.gas, T = sim.get('T');
      g.step(dt);
      splitSome(sim, dt);
      g.thermostat(KT_PER_K * T, dt, 0.3);
      // smoothed counts for Q (about 2 seconds of averaging)
      var nD = g.count('N2O4'), nM = g.count('NO2'), a = dt / 2;
      if (st.sD === null) { st.sD = nD; st.sM = nM; } else { st.sD += a * (nD - st.sD); st.sM += a * (nM - st.sM); }
      st.tSample += dt;
      if (st.tSample >= 0.1 - 1e-9) {
        st.tSample = 0;
        var cD = conc(nD, st), cM = conc(nM, st), gc = sim.graph('conc'), gq = sim.graph('q');
        gc.add('D', sim.t, cD); gc.add('M', sim.t, cM);
        var sD = conc(st.sD, st), sM = conc(st.sM, st);
        if (sD > 0) gq.add('Q', sim.t, sM * sM / sD);
        gq.add('K', sim.t, Kc(T));
      }
    },

    update: function (sim) {
      var st = sim.state, g = st.gas, nD = g.count('N2O4'), nM = g.count('NO2');
      sim.readout('cD', conc(nD, st)); sim.readout('cM', conc(nM, st));
      var sD = conc(st.sD, st), sM = conc(st.sM, st);
      sim.readout('Q', sD > 0 ? sM * sM / sD : NaN);
      sim.readout('K', Kc(sim.get('T')));
      sim.readout('nD', nD); sim.readout('nM', nM);
    },

    draw: function (sim, ctx) {
      var st = sim.state, g = st.gas, b = g.box, T = sim.get('T'), L = g.list, i, p;
      var tint = SimKit.clamp(conc(g.count('NO2'), st) / 0.06, 0, 1);
      var cyl = { x0: X0, y0: Y0, y1: Y1, x1: b.x1, xMax: X0 + VMAX * PX_PER_L, stageW: sim.W, wallColor: D.heat((T - 273) / 100),
        ruler: { perUnit: PX_PER_L, max: VMAX, minor: 0.25, major: 1, labelEvery: 1, unit: 'L' }, fill: '#ffffff' };
      D.cylinderBack(ctx, cyl);
      ctx.fillStyle = 'rgba(150,75,10,' + (0.06 + 0.5 * tint).toFixed(3) + ')'; ctx.fillRect(X0, Y0, b.x1 - X0, BOXH);
      ctx.save(); ctx.beginPath(); ctx.rect(X0, Y0, b.x1 - X0, BOXH); ctx.clip();
      // N2O4: two pale joined discs
      ctx.fillStyle = '#e9eef4'; ctx.strokeStyle = '#51606f'; ctx.lineWidth = 1; ctx.beginPath();
      for (i = 0; i < L.length; i++) {
        p = L[i]; if (p.type !== 'N2O4') continue;
        var a = p.ang || 0, ox = Math.cos(a) * 3, oy = Math.sin(a) * 3;
        ctx.moveTo(p.x + ox + 3.6, p.y + oy); ctx.arc(p.x + ox, p.y + oy, 3.6, 0, 6.2832);
        ctx.moveTo(p.x - ox + 3.6, p.y - oy); ctx.arc(p.x - ox, p.y - oy, 3.6, 0, 6.2832);
      }
      ctx.fill(); ctx.stroke();
      // NO2: one brown disc
      ctx.fillStyle = C.brown; ctx.beginPath();
      for (i = 0; i < L.length; i++) { p = L[i]; if (p.type !== 'NO2') continue; ctx.moveTo(p.x + R_NO2, p.y); ctx.arc(p.x, p.y, R_NO2, 0, 6.2832); }
      ctx.fill();
      ctx.restore();
      D.cylinderFront(ctx, cyl);
      // key and caption
      var ky = Y1 + 44;
      ctx.fillStyle = '#e9eef4'; ctx.strokeStyle = '#51606f'; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.arc(X0 + 6, ky - 5, 5, 0, 6.2832); ctx.moveTo(X0 + 19, ky - 5); ctx.arc(X0 + 14, ky - 5, 5, 0, 6.2832); ctx.fill(); ctx.stroke();
      D.text(ctx, 'N₂O₄ (colorless)', X0 + 26, ky, { size: 15 });
      ctx.fillStyle = C.brown; ctx.beginPath(); ctx.arc(X0 + 196, ky - 5, 5, 0, 6.2832); ctx.fill();
      D.text(ctx, 'NO₂ (brown)', X0 + 208, ky, { size: 15 });
      D.text(ctx, 'N₂O₄ + heat ⇌ 2 NO₂', X0 + 340, ky, { size: 15, bold: true });
      D.text(ctx, 'Walls held at ' + T + ' K', sim.W - 20, ky, { size: 15, align: 'right', color: '#51606f' });
    }
  });

  function restart(sim) {
    var keepT = sim.get('T'), keepV = sim.get('V'), sw = sim.state.startWith;
    sim._startWith = sw; sim.reset(true); sim.set('T', keepT); sim.set('V', keepV);
  }
})();
