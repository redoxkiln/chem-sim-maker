// TITLE: Heating Curves and Phase Changes
// Heat or cool a sample at a steady rate. Watch the temperature climb, stall at each phase change, and add up the energy for every stage.
(function () {
  'use strict';
  var C = SimKit.colors, D = SimKit.draw, grey = '#51606f', FAST = 20;
  // Specific heats in J/(g °C), heats of fusion and vaporization in J/g.
  var SUB = { water: { name: 'Water', mp: 0, bp: 100, cs: 2.09, cl: 4.18, cg: 2.01, fus: 334, vap: 2260, lo: -50, hi: 150 },
    ethanol: { name: 'Ethanol', mp: -114, bp: 78, cs: 2.0, cl: 2.44, cg: 1.70, fus: 109, vap: 841, lo: -150, hi: 120 },
    benzene: { name: 'Benzene', mp: 5.5, bp: 80.1, cs: 1.51, cl: 1.74, cg: 1.06, fus: 127, vap: 394, lo: -40, hi: 130 } };
  function segs(s) { return [{ k: 'solid', dT: s.mp - s.lo, c: s.cs, q: s.cs * (s.mp - s.lo) }, { k: 'melt', q: s.fus }, { k: 'liquid', dT: s.bp - s.mp, c: s.cl, q: s.cl * (s.bp - s.mp) }, { k: 'boil', q: s.vap }, { k: 'gas', dT: s.hi - s.bp, c: s.cg, q: s.cg * (s.hi - s.bp) }]; }
  function hmax(s) { var t = 0; segs(s).forEach(function (g) { t += g.q; }); return t; }
  // State from enthalpy per gram h (J/g above the cold solid): temperature, stage index, fraction through the stage.
  function stateOf(s, h) { var sg = segs(s), T0 = [s.lo, s.mp, s.mp, s.bp, s.bp], i, acc = 0; for (i = 0; i < 5; i++) { if (h <= acc + sg[i].q || i === 4) { var f = SimKit.clamp((h - acc) / sg[i].q, 0, 1); return { i: i, f: f, T: sg[i].dT ? T0[i] + f * sg[i].dT : T0[i] }; } acc += sg[i].q; } }
  var NAMES_H = ['Warm the solid', 'Melt', 'Warm the liquid', 'Boil', 'Warm the gas'], NAMES_C = ['Cool the solid', 'Freeze', 'Cool the liquid', 'Condense', 'Cool the gas'];
  var PHASE = ['solid', 'solid + liquid (melting)', 'liquid', 'liquid + gas (boiling)', 'gas'], PHASE_C = ['solid', 'liquid + solid (freezing)', 'liquid', 'gas + liquid (condensing)', 'gas'];

  SimKit.create({
    title: 'Heating Curves and Phase Changes',
    tagline: 'Energy goes in steadily. Why does the temperature stall?',
    tryFirst: [{ label: 'Start heating', play: true }],
    autoplay: false, runAgain: true,
    clock: function (sim) { return 'Heater time: ' + Math.round(sim.state.time || 0) + ' s'; },
    controls: [
      { id: 'sub', type: 'select', label: 'Substance', value: 'water', options: [{ value: 'water', label: 'Water' }, { value: 'ethanol', label: 'Ethanol' }, { value: 'benzene', label: 'Benzene' }] },
      { id: 'dir', type: 'select', label: 'Direction', value: 'heat', options: [{ value: 'heat', label: 'Heat a cold solid' }, { value: 'cool', label: 'Cool a hot gas' }] },
      { more: true, id: 'm', type: 'slider', label: 'Mass of sample', min: 10, max: 200, step: 10, value: 100, unit: 'g' },
      { more: true, id: 'P', type: 'slider', label: 'Heating or cooling rate', min: 100, max: 1000, step: 50, value: 500, unit: 'J/s' },
      { id: 'lab', type: 'toggle', label: 'Label the stages on the graph', value: true },
      { more: true, id: 'work', type: 'toggle', label: 'Show the energy for each stage', value: false },
      { more: true, id: 'pe', type: 'toggle', label: 'Show kinetic and potential energy', value: false }
    ],
    readouts: [{ id: 'T', label: 'Temperature', unit: '°C', fixed: 1 }, { id: 'q', label: 'Energy added', unit: 'kJ', fixed: 1 }],
    table: { title: 'Data', columns: [{ id: 't', label: 'Time (s)' }, { id: 'q', label: 'Energy (kJ)' }, { id: 'T', label: 'Temp (°C)' }, { id: 'p', label: 'Phase' }], emptyText: 'Press Record data point at any moment.',
      record: function (sim) { var st = sim.state, s = SUB[sim.get('sub')], cur = stateOf(s, st.h), cool = sim.get('dir') === 'cool'; return { t: Math.round(st.time), q: (st.q / 1000).toFixed(1), T: cur.T.toFixed(1), p: (cool ? PHASE_C : PHASE)[cur.i] }; } },
    about: {
      model: [
        'Within one phase, added energy speeds the particles up, so the temperature rises: q = m c ΔT, with a different specific heat c for solid, liquid and gas.',
        'During melting and boiling the temperature stays constant. The energy goes into pulling particles apart (potential energy), not into speeding them up: q = m ΔH.',
        'Boiling takes far more energy than melting, because boiling separates the particles completely while melting only loosens them.',
        'Cooling is the same curve run backward. Condensing and freezing release exactly the energy that boiling and melting absorbed.',
        'Specific heats and heats of fusion and vaporization are real values (water: 2.09, 4.18 and 2.01 J/g°C; 334 and 2260 J/g).',
        'The heater clock runs 20 times faster than real time. All the energy is assumed to go into the sample, at 1 atm.'
      ],
      limits: [
        'Specific heats really change a little with temperature. Each phase uses one constant value here.',
        'There is no heat loss to the room, no evaporation below the boiling point, and no superheating or supercooling.',
        'The particle picture is a sketch. Real gas particles are much farther apart than can be drawn.'
      ],
      tryThis: [
        'Before you press Play: sketch what you think the graph of temperature against energy will look like.',
        'Which flat section is longer for water, melting or boiling? What does that say about the two changes?',
        'Which sloped section is steepest? Which phase has the smallest specific heat?',
        'Double the mass. What happens to the temperatures of the flat sections? What happens to their lengths?',
        'Double the heating rate. Does the graph against energy change? Does the time change?',
        'Calculate the total energy to take 50 g of ice at −50 °C to steam at 150 °C, then check it with the sim.',
        'Run it as cooling. Why does steam at 100 °C cause a worse burn than water at 100 °C?',
        'Compare water with benzene. Which needs more energy to boil 100 g? Link this to the forces between the molecules.'
      ]
    },
    init: function (sim) { var st = sim.state, s = SUB[sim.get('sub')]; st.h = sim.get('dir') === 'cool' ? hmax(s) : 0; st.q = 0; st.time = 0; st.ph = 0; st.done = false; sim.message('Press Play to switch the ' + (sim.get('dir') === 'cool' ? 'cooling' : 'heater') + ' on.'); sim.readoutLabel('q', sim.get('dir') === 'cool' ? 'Energy removed' : 'Energy added', 'kJ'); },
    onControl: function (sim, id) { if (id === 'sub' || id === 'dir' || id === 'm') sim.reset(true); },
    step: function (sim, dt) { var st = sim.state, s = SUB[sim.get('sub')], m = Number(sim.get('m')), P = Number(sim.get('P')), cool = sim.get('dir') === 'cool', H = hmax(s); if (st.done) return;
      var dq = P * dt * FAST, dh = dq / m; if (cool) { if (st.h - dh <= 0) { dq = st.h * m; st.h = 0; st.done = true; } else st.h -= dh; } else { if (st.h + dh >= H) { dq = (H - st.h) * m; st.h = H; st.done = true; } else st.h += dh; }
      if (!st.q) sim.message('');
      st.q += dq; st.time += dq / P; if (st.done) { sim.pause(); sim.message('Done. Press New run to run again.'); } },
    update: function (sim) { var st = sim.state, s = SUB[sim.get('sub')]; st.ph += 0.016; sim.readout('T', stateOf(s, st.h).T); sim.readout('q', st.q / 1000); sim._redraw = true; },

    draw: function (sim, ctx) {
      var st = sim.state, s = SUB[sim.get('sub')], m = Number(sim.get('m')), cool = sim.get('dir') === 'cool', sg = segs(s), H = hmax(s), cur = stateOf(s, st.h), ph = st.ph, i;
      // particle view
      var PX = 24, PY = 44, PW = 236, PH = 250; ctx.fillStyle = '#f3f6f9'; ctx.strokeStyle = '#51606f'; ctx.lineWidth = 2; D.roundRect(ctx, PX, PY, PW, PH, 8); ctx.fill(); ctx.stroke();
      var N = 48, cols = 8, fracL = cur.i < 1 ? 0 : cur.i === 1 ? cur.f : 1, fracG = cur.i < 3 ? 0 : cur.i === 3 ? cur.f : 1, hot = (cur.T - s.lo) / (s.hi - s.lo), rnd = SimKit.rng(5);
      for (i = 0; i < N; i++) { var r = Math.floor(i / cols), c = i % cols, order = (i * 29) % N, a1 = rnd(), a2 = rnd(), a3 = rnd(), x, y, jig = 1 + hot * 3;
        if (order < fracG * N) { var vx = 40 + a1 * 70 + hot * 40, vy = 30 + a2 * 70 + hot * 40, tx = (a3 * 400 + ph * vx) % (2 * (PW - 24)), ty = (a1 * 400 + ph * vy) % (2 * (PH - 24)); x = PX + 12 + (tx > PW - 24 ? 2 * (PW - 24) - tx : tx); y = PY + 12 + (ty > PH - 24 ? 2 * (PH - 24) - ty : ty); }
        else if (order < fracL * N) { x = PX + 22 + a1 * (PW - 44) + Math.sin(ph * (0.8 + a2) + i) * 12; y = PY + PH - 20 - a2 * 78 + Math.cos(ph * (0.7 + a3) + i * 2) * 7; }
        else { x = PX + 34 + c * 24 + Math.sin(ph * 14 + i * 2.1) * jig * 0.5; y = PY + PH - 20 - r * 22 + Math.cos(ph * 13 + i * 1.3) * jig * 0.5; }
        ctx.fillStyle = order < fracG * N ? '#e0683a' : order < fracL * N ? '#1f8fdf' : '#6d8fb3'; ctx.beginPath(); ctx.arc(x, y, 8, 0, 6.3); ctx.fill(); }
      D.text(ctx, s.name + ':  ' + (cool ? PHASE_C : PHASE)[cur.i], PX, PY - 22, { size: 14, bold: true });
      D.text(ctx, cur.T.toFixed(1) + ' °C', PX + PW - 8, PY + 20, { size: 15, bold: true, align: 'right', color: C.blue });
      // curve
      var X0 = 322, X1 = 772, Y0 = 290, Y1 = 52; function gx(h) { return X0 + h / H * (X1 - X0); } function gy(T) { return Y0 - (T - s.lo) / (s.hi - s.lo) * (Y0 - Y1); }
      ctx.strokeStyle = '#e3e8ed'; ctx.lineWidth = 1; [s.mp, s.bp].forEach(function (T) { ctx.beginPath(); ctx.moveTo(X0, gy(T)); ctx.lineTo(X1, gy(T)); ctx.stroke(); D.text(ctx, T + ' °C', X0 - 6, gy(T) + 4, { size: 11.5, align: 'right', color: grey }); });
      D.text(ctx, s.lo + '', X0 - 6, Y0 + 4, { size: 11.5, align: 'right', color: grey }); D.text(ctx, s.hi + '', X0 - 6, Y1 + 4, { size: 11.5, align: 'right', color: grey });
      ctx.strokeStyle = '#51606f'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(X0, Y1 - 6); ctx.lineTo(X0, Y0); ctx.lineTo(X1, Y0); ctx.stroke();
      var totKJ = H * m / 1000, tick = totKJ > 400 ? 100 : totKJ > 150 ? 50 : totKJ > 60 ? 20 : totKJ > 25 ? 10 : 5; for (var q = 0; q <= totKJ; q += tick) { var tx2 = cool ? X1 - q / totKJ * (X1 - X0) : X0 + q / totKJ * (X1 - X0); ctx.beginPath(); ctx.moveTo(tx2, Y0); ctx.lineTo(tx2, Y0 + 5); ctx.stroke(); D.text(ctx, String(q), tx2, Y0 + 18, { size: 11, align: 'center', color: grey }); }
      D.text(ctx, cool ? '← Energy removed (kJ)' : 'Energy added (kJ) →', (X0 + X1) / 2, Y0 + 36, { size: 12.5, align: 'center' }); D.text(ctx, 'Temperature (°C)', X0 - 40, Y1 - 16, { size: 12.5 });
      // traced part of the curve
      var pts = [[0, s.lo]], acc = 0, T0 = [s.lo, s.mp, s.mp, s.bp, s.bp]; sg.forEach(function (g, k) { acc += g.q; pts.push([acc, g.dT ? T0[k] + g.dT : T0[k]]); });
      function path(h0, h1) { ctx.beginPath(); var started = false; function pt(h) { var t = stateOf(s, h).T; if (!started) { ctx.moveTo(gx(h), gy(t)); started = true; } else ctx.lineTo(gx(h), gy(t)); } pt(h0); pts.forEach(function (p) { if (p[0] > h0 && p[0] < h1) pt(p[0]); }); pt(h1); ctx.stroke(); }
      
      ctx.strokeStyle = cool ? '#1f6fbe' : '#d9534f'; ctx.lineWidth = 3.5; if (cool) path(st.h, H); else path(0, st.h);
      ctx.fillStyle = '#16202b'; ctx.beginPath(); ctx.arc(gx(st.h), gy(cur.T), 6, 0, 6.3); ctx.fill();
      if (sim.get('lab')) { var mids = [], a0 = 0; sg.forEach(function (g) { mids.push(a0 + g.q / 2); a0 += g.q; }); ['solid', 'melting', 'liquid', 'boiling', 'gas'].forEach(function (l, k) { var reached = cool ? st.h <= mids[k] + sg[k].q / 2 : st.h >= mids[k] - sg[k].q / 2; if (!reached) return; var lx = gx(mids[k]), ly = gy(stateOf(s, mids[k]).T); if (cool && (k === 1 || k === 3)) l = k === 1 ? 'freezing' : 'condensing';
        D.text(ctx, l, k === 0 || k === 2 ? lx + 14 : k === 4 ? lx - 16 : lx, k === 1 || k === 3 ? ly - 9 : ly + 4, { size: 12, bold: true, align: k === 0 || k === 2 ? 'left' : k === 4 ? 'right' : 'center', color: k === cur.i ? '#16202b' : grey }); }); }
      // bottom panel
      var y = 348; ctx.strokeStyle = '#d5dbe1'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(24, y - 18); ctx.lineTo(776, y - 18); ctx.stroke();
      var flat = cur.i === 1 || cur.i === 3, running = st.q > 0 && !st.done;
      var now = !st.q ? 'Ready. Predict the shape of the graph, then press Play.' : st.done ? 'Finished: ' + (st.q / 1000).toFixed(1) + ' kJ ' + (cool ? 'removed' : 'added') + ' in total.' : flat ? 'Temperature is NOT changing. The energy is ' + (cool ? 'released as particles come together.' : 'going into pulling particles apart.') : 'Temperature is ' + (cool ? 'falling: particles are slowing down.' : 'rising: particles are speeding up.');
      D.text(ctx, now, 24, y, { size: 14, bold: true, color: flat && running ? C.red : '#16202b' });
      if (sim.get('pe')) { var bx = PX + 8, by = PY + 32; ctx.fillStyle = 'rgba(255,255,255,0.85)'; ctx.fillRect(bx - 4, by - 6, 226, 42); D.text(ctx, 'Kinetic energy', bx, by + 10, { size: 11.5, color: grey }); D.text(ctx, 'Potential energy', bx, by + 28, { size: 11.5, color: grey }); var ke = hot, pe = (fracL * s.fus + fracG * s.vap) / (s.fus + s.vap); ctx.fillStyle = '#e8edf2'; ctx.fillRect(bx + 96, by, 120, 11); ctx.fillRect(bx + 96, by + 18, 120, 11); ctx.fillStyle = '#d9534f'; ctx.fillRect(bx + 96, by, 120 * ke, 11); ctx.fillStyle = '#7b3fa0'; ctx.fillRect(bx + 96, by + 18, 120 * pe, 11); }
      if (!sim.get('work')) { D.text(ctx, 'Energy sums are hidden. Work out each stage on paper, then switch them on to check.', 24, y + 28, { size: 13, color: grey }); return; }
      var names = cool ? NAMES_C : NAMES_H, tot = 0, order = cool ? [4, 3, 2, 1, 0] : [0, 1, 2, 3, 4];
      order.forEach(function (k, n) { var g = sg[k], yy = y + 30 + n * 21, qk = g.q * m / 1000, on = k === cur.i && st.q > 0 && !st.done; tot += qk; if (on) { ctx.fillStyle = '#fff3cd'; ctx.fillRect(20, yy - 15, 756, 21); }
        D.text(ctx, (n + 1) + '  ' + names[k], 24, yy, { size: 13, bold: on }); var lo = k === 0 ? s.lo : k === 2 ? s.mp : s.bp, hi2 = k === 0 ? s.mp : k === 2 ? s.bp : s.hi;
        D.text(ctx, g.dT ? 'q = m c ΔT = ' + m + ' g × ' + g.c + ' J/g°C × ' + (cool ? '(−' : '') + SimKit.fixed(g.dT, g.dT % 1 ? 1 : 0) + (cool ? ' °C)' : ' °C') : 'q = ' + (cool ? '−' : '') + 'm ΔH' + (k === 1 ? 'fus' : 'vap') + ' = ' + (cool ? '−' : '') + m + ' g × ' + (k === 1 ? s.fus : s.vap) + ' J/g', 170, yy, { size: 13 });
        D.text(ctx, g.dT ? '(' + (cool ? hi2 + ' to ' + lo : lo + ' to ' + hi2) + ' °C)' : '(stays at ' + (k === 1 ? s.mp : s.bp) + ' °C)', 500, yy, { size: 12, color: grey }); D.text(ctx, (cool ? '−' : '') + qk.toFixed(1) + ' kJ', 772, yy, { size: 13.5, bold: true, align: 'right', color: C.blue }); });
      D.text(ctx, 'Total', 24, y + 30 + 5 * 21 + 2, { size: 13.5, bold: true }); D.text(ctx, (cool ? '−' : '') + tot.toFixed(1) + ' kJ', 772, y + 30 + 5 * 21 + 2, { size: 14, bold: true, align: 'right' });
    }
  });
})();
