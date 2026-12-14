// TITLE: Catalyst
// The same reaction with and without a catalyst: NO2 + CO gives NO + CO2. Compare the energy hills, the fraction of collisions that can react, and what the catalyst is doing.
(function () {
  'use strict';
  var C = SimKit.colors, D = SimKit.draw;
  var EA = 134, DH = -226, R = 0.008314; // kJ/mol, kJ/mol, kJ/(mol K)
  var COLS = { NO2: '#9A5B13', CO: '#3d4650', NO: '#2D5FD0', CO2: '#009E73' };
  var BOX = [{ x: 418, y: 60, w: 180, h: 230, cat: false }, { x: 610, y: 60, w: 180, h: 230, cat: true }], RM = 8, SITES = 7;
  function sm(u) { u = SimKit.clamp(u, 0, 1); return u * u * (3 - 2 * u); }
  // Energy along the reaction path, s from 0 to 1, for a hill of height ea above the reactants.
  function profile(ea) {
    function raw(s, A) { var u = SimKit.clamp((s - 0.2) / 0.6, 0, 1), b = Math.sin(Math.PI * u); return DH * sm(u) + A * b * b; }
    function peak(A) { var m = -1e9, i; for (i = 0; i <= 200; i++) m = Math.max(m, raw(i / 200, A)); return m; }
    var lo = 0, hi = 800, k, mid; for (k = 0; k < 40; k++) { mid = (lo + hi) / 2; if (peak(mid) < ea) lo = mid; else hi = mid; }
    return function (s) { return raw(s, lo); };
  }
  function frac(ea, T) { return Math.exp(-ea / (R * T)); }
  function sci(x) { if (x >= 1e6) { var e2 = Math.floor(Math.log10(x)), m2 = x / Math.pow(10, e2); return m2.toFixed(1) + ' × 10^' + e2; } if (x >= 100) return String(Math.round(Number(x.toPrecision(2)))).replace(/\B(?=(\d{3})+$)/g, ','); if (x >= 0.01) return x.toPrecision(2); var e = Math.floor(Math.log10(x)), m = x / Math.pow(10, e); if (m.toFixed(1) === '10.0') { m = 1; e++; } return m.toFixed(1) + ' × 10^' + e; }
  function newBox(seed) { var r = SimKit.rng(seed), m = [], i; for (i = 0; i < 16; i++) { var a = r() * 6.28; m.push({ k: i < 8 ? 'NO2' : 'CO', x: 0.1 + 0.8 * r(), y: 0.08 + 0.7 * r(), vx: Math.cos(a), vy: Math.sin(a), site: -1, t: 0 }); } return { m: m, made: 0, sites: [], flash: 0 }; }
  function replot(sim) {
    var g = sim.graph('frac'), a = [], b = [], T, eac = sim.get('eac');
    for (T = 300; T <= 1500; T += 25) { a.push([T, Math.log10(frac(EA, T))]); b.push([T, Math.log10(frac(eac, T))]); }
    g.set('un', a); g.set('cat', b); g.setMarkers([{ x: sim.get('T'), label: sim.get('T') + ' K', color: '#51606f' }]);
  }

  SimKit.create({
    title: 'Catalyst',
    tagline: 'The same reaction with and without a catalyst. Which finishes first?',
    tryFirst: [{ label: 'Start both boxes', play: true }],
    autoplay: false,
    dt: 1 / 60, resetKeepsControls: true,
    controls: [
      { id: 'T', type: 'slider', label: 'Temperature', min: 300, max: 1500, step: 25, value: 600, unit: 'K' },
      { id: 'eac', type: 'slider', label: 'Activation energy with the catalyst', min: 40, max: 130, step: 5, value: 80, format: function (v) { return v + ' kJ/mol'; }, hint: 'Example value. The real number depends on the metal and its surface.' },
      { id: 'path', type: 'select', label: 'Path traced on the energy diagram', value: 'both', options: [{ value: 'both', label: 'Both' }, { value: 'un', label: 'No catalyst' }, { value: 'cat', label: 'With catalyst' }] }
    ],
    readoutsTitle: 'Compare',
    readouts: [
      { id: 'ea', label: 'Activation energy, no catalyst', unit: 'kJ/mol', fixed: 0 }, { id: 'eac', label: 'Activation energy, catalyst', unit: 'kJ/mol', fixed: 0 },
      { id: 'dh', label: 'ΔH, both paths', unit: 'kJ/mol', fixed: 0 }, { id: 'speed', label: 'Speed-up from the catalyst', unit: 'times', sig: 2 },
      { id: 'na', label: 'CO₂ made, no catalyst', unit: '', fixed: 0 }, { id: 'nb', label: 'CO₂ made, catalyst', unit: '', fixed: 0 }
    ],
    graphs: [
      { id: 'made', title: 'Product made over time', xLabel: 'Time (s)', yLabel: 'CO₂ molecules', yMin: 0, yMaxAtLeast: 8, xMaxAtLeast: 20, height: 190,
        series: [{ id: 'a', label: 'No catalyst', color: C.red }, { id: 'b', label: 'With catalyst', color: C.blue }] },
      { id: 'frac', title: 'Fraction of collisions with enough energy (powers of ten)', xLabel: 'Temperature (K)', yLabel: 'log₁₀ of fraction', zeroY: false, xMin: 300, xMax: 1500, height: 190,
        series: [{ id: 'un', label: 'No catalyst', color: C.red }, { id: 'cat', label: 'With catalyst', color: C.blue }] }
    ],
    about: {
      model: [
        'Reaction: NO₂ + CO → NO + CO₂. Activation energy without a catalyst: 134 kJ/mol. Energy released overall: 226 kJ/mol. Both are measured values.',
        'A catalyst gives the reaction a different path with a lower activation energy. Here the catalyst is a metal surface, like the platinum in a car’s catalytic converter. Molecules stick to the surface, which holds them close together and loosens their bonds.',
        'The catalyst does not change the reactants, the products or ΔH. It is not used up: count the metal atoms before and after.',
        'Fraction of collisions with at least the activation energy = e^(−Ea/RT). Lowering Ea raises this fraction enormously. Speed-up = e^((Ea − Ea,cat)/RT).',
        'A catalyst lowers the hill in both directions, so it speeds up the forward and the reverse reaction. It does not change where equilibrium lies.',
        'The second graph plots the power of ten of the fraction: −12 means one collision in a trillion.'
      ],
      limits: [
        'The activation energy with the catalyst is an example value you can change. Real values depend on the metal, its surface and the conditions.',
        'A real surface path has several small steps (stick, react, let go), so its energy curve has several small bumps. One lower hill is the usual simplified picture.',
        'The two boxes are cartoons with only 16 molecules each. Reaction chances in the boxes are scaled up greatly so that something happens while you watch. Trust the readouts for the real comparison.',
        'The speed-up shown compares only the energy requirement. Real catalyzed rates also depend on how much surface there is.'
      ],
      tryThis: [
        'Which box finishes first? Which one ends with more CO₂? What does that tell you about what a catalyst changes?',
        'Count the gray metal atoms at the start and at the end. Is the catalyst a reactant?',
        'Compare the two curves on the energy diagram. What is the same? What is different?',
        'At 600 K, how many times faster is the catalyzed path? What about at 1200 K? Why does a catalyst matter most at low temperature?',
        'Slide the catalyzed activation energy from 130 down to 40. How does the speed-up respond to equal steps?',
        'Does the catalyst change ΔH? Explain using the energy diagram.'
      ]
    },

    init: function (sim) { var st = sim.state; st.t = 0; st.bx = [newBox(5), newBox(11)]; st.dots = []; st.next = 0; sim.graph('made').set('a', [[0, 0]]); sim.graph('made').set('b', [[0, 0]]); replot(sim); st.un = profile(EA); st.ca = profile(sim.get('eac')); },
    onControl: function (sim, id) { if (id === 'eac') sim.state.ca = profile(sim.get('eac')); replot(sim); },
    step: function (sim, dt) {
      var st = sim.state, T = sim.get('T'), eac = sim.get('eac'), sp = 0.33 * Math.sqrt(T / 600);
      var pUn = Math.exp(-0.18 * EA / (R * T)), rCat = 20 * Math.exp(-0.18 * eac / (R * T));
      st.t += dt;
      st.bx.forEach(function (b, bi) {
        var B = BOX[bi], m = b.m, i, j, a, c, floor = B.cat ? (B.h - 22) / B.h : 1;
        b.flash = Math.max(0, b.flash - dt);
        for (i = 0; i < m.length; i++) { a = m[i];
          if (a.site >= 0) { a.t += dt; if (a.t > 4 && (a.k === 'NO' || a.k === 'CO2' || Math.random() < dt * 0.3)) { b.sites[a.site] = null; a.site = -1; a.vy = -Math.abs(a.vy) - 0.3; a.y = floor - 0.06; } continue; }
          a.x += a.vx * sp * dt * (B.h / B.w); a.y += a.vy * sp * dt;
          if (a.x < 0.05) { a.x = 0.05; a.vx = Math.abs(a.vx); } if (a.x > 0.95) { a.x = 0.95; a.vx = -Math.abs(a.vx); } if (a.y < 0.04) { a.y = 0.04; a.vy = Math.abs(a.vy); }
          if (a.y > floor - 0.04) {
            a.y = floor - 0.04; a.vy = -Math.abs(a.vy);
            if (B.cat && (a.k === 'NO2' || a.k === 'CO')) { var s = Math.min(SITES - 1, Math.floor(a.x * SITES)); if (!b.sites[s]) { b.sites[s] = a; a.site = s; a.t = 0; a.x = (s + 0.5) / SITES; a.y = floor - 0.035; } }
          }
        }
        // gas-phase collisions between NO2 and CO
        for (i = 0; i < m.length; i++) for (j = i + 1; j < m.length; j++) { a = m[i]; c = m[j];
          if (a.site >= 0 || c.site >= 0) continue; if (!((a.k === 'NO2' && c.k === 'CO') || (a.k === 'CO' && c.k === 'NO2'))) continue;
          var dx = (a.x - c.x) * B.w, dy = (a.y - c.y) * B.h; if (dx * dx + dy * dy > 4 * RM * RM) continue;
          if ((a.vx - c.vx) * dx + (a.vy - c.vy) * dy >= 0) continue; // moving apart already
          if (Math.random() < pUn) { a.k = a.k === 'NO2' ? 'NO' : 'CO2'; c.k = c.k === 'NO2' ? 'NO' : 'CO2'; b.made++; b.flash = 0.5; st.dots.push({ p: 'un', s: 0 }); }
          var tx = a.vx, ty = a.vy; a.vx = c.vx; a.vy = c.vy; c.vx = tx; c.vy = ty;
        }
        // surface reaction between a stuck NO2 and a stuck CO
        if (B.cat) { var n = null, o = null; b.sites.forEach(function (q) { if (q && q.k === 'NO2' && q.t > 0.4 && !n) n = q; if (q && q.k === 'CO' && q.t > 0.4 && !o) o = q; });
          if (n && o && Math.random() < rCat * dt) { n.k = 'NO'; o.k = 'CO2'; n.t = 3.6; o.t = 3.6; b.made++; b.flash = 0.5; st.dots.push({ p: 'cat', s: 0 }); } }
      });
      st.dots.forEach(function (d) { d.s += dt * 0.6; }); st.dots = st.dots.filter(function (d) { return d.s < 1; });
      if (st.t >= st.next) { st.next += 0.25; sim.graph('made').add('a', st.t, st.bx[0].made); sim.graph('made').add('b', st.t, st.bx[1].made); }
    },
    update: function (sim) {
      var T = sim.get('T'), eac = sim.get('eac'), st = sim.state;
      sim.readout('ea', EA); sim.readout('eac', eac); sim.readout('dh', DH); sim.readout('speed', Math.exp((EA - eac) / (R * T))); sim.readout('na', st.bx[0].made); sim.readout('nb', st.bx[1].made);
    },

    draw: function (sim, ctx) {
      var st = sim.state, T = sim.get('T'), eac = sim.get('eac'), path = sim.get('path');
      // ---- energy diagram ----
      var x0 = 52, x1 = 392, yZero = 190, sc = 0.72; function X(s) { return x0 + s * (x1 - x0); } function Y(e) { return yZero - e * sc; }
      D.text(ctx, 'Energy diagram', 20, 26, { size: 15, bold: true });
      ctx.strokeStyle = '#16202b'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(x0 - 14, 48); ctx.lineTo(x0 - 14, 400); ctx.lineTo(x1 + 6, 400); ctx.stroke();
      ctx.save(); ctx.translate(22, 230); ctx.rotate(-Math.PI / 2); D.text(ctx, 'Energy', 0, 0, { size: 13, align: 'center' }); ctx.restore(); D.text(ctx, 'Progress of the reaction', (x0 + x1) / 2, 420, { size: 13, align: 'center' });
      function curve(fn, col, dash) { var i; ctx.strokeStyle = col; ctx.lineWidth = 3; ctx.setLineDash(dash || []); ctx.beginPath(); for (i = 0; i <= 120; i++) { var s = i / 120; if (i) ctx.lineTo(X(s), Y(fn(s))); else ctx.moveTo(X(s), Y(fn(s))); } ctx.stroke(); ctx.setLineDash([]); }
      if (path !== 'cat') curve(st.un, C.red); if (path !== 'un') curve(st.ca, C.blue, path === 'both' ? [7, 4] : null);
      D.text(ctx, 'NO₂ + CO', X(0.0), Y(0) + 20, { size: 13, bold: true }); D.text(ctx, 'NO + CO₂', X(1) - 4, Y(DH) + 20, { size: 13, bold: true, align: 'right' });
      // Ea arrows
      ctx.strokeStyle = '#9aa5b1'; ctx.lineWidth = 1; ctx.setLineDash([3, 3]); ctx.beginPath(); ctx.moveTo(X(0.18), Y(0)); ctx.lineTo(X(1), Y(0)); ctx.stroke(); ctx.setLineDash([]);
      if (path !== 'cat') { ctx.strokeStyle = C.red; ctx.fillStyle = C.red; D.arrow(ctx, X(0.36), Y(0), X(0.36), Y(EA) + 2, 7); D.text(ctx, 'Ea = 134', X(0.36) - 6, Y(EA) - 8, { size: 12.5, bold: true, color: C.red, align: 'center' }); }
      if (path !== 'un') { ctx.strokeStyle = C.blue; ctx.fillStyle = C.blue; D.arrow(ctx, X(0.56), Y(0), X(0.56), Y(eac) + 2, 7); D.text(ctx, 'Ea = ' + eac, X(0.56) + 8, Y(eac * 0.45), { size: 12.5, bold: true, color: C.blue }); }
      ctx.strokeStyle = '#16202b'; ctx.fillStyle = '#16202b'; D.arrow(ctx, X(0.9), Y(0), X(0.9), Y(DH) - 2, 7); D.text(ctx, 'ΔH = −226', X(0.9) - 8, Y(DH * 0.5), { size: 12.5, bold: true, align: 'right' });
      st.dots.forEach(function (d) { if ((d.p === 'un' && path === 'cat') || (d.p === 'cat' && path === 'un')) return; var fn = d.p === 'un' ? st.un : st.ca; ctx.beginPath(); ctx.arc(X(d.s), Y(fn(d.s)) - 7, 6, 0, 6.3); ctx.fillStyle = d.p === 'un' ? C.red : C.blue; ctx.fill(); });
      D.text(ctx, 'Energies in kJ/mol. Red: no catalyst. Blue: with catalyst.', 20, 446, { size: 12, color: '#51606f' });
      D.text(ctx, 'At ' + T + ' K, collisions with enough energy:', 20, 468, { size: 13, bold: true });
      D.text(ctx, 'no catalyst ' + sci(frac(EA, T)) + '      with catalyst ' + sci(frac(eac, T)), 20, 488, { size: 13 });
      // ---- two boxes ----
      BOX.forEach(function (B, bi) {
        var b = st.bx[bi], i;
        D.text(ctx, B.cat ? 'With catalyst' : 'No catalyst', B.x + B.w / 2, B.y - 30, { size: 14, bold: true, align: 'center', color: B.cat ? C.blue : C.red });
        D.text(ctx, 'CO₂ made: ' + b.made + ' of 8', B.x + B.w / 2, B.y - 10, { size: 13, align: 'center' });
        ctx.fillStyle = b.flash > 0 ? '#fff6dd' : '#ffffff'; ctx.fillRect(B.x, B.y, B.w, B.h); ctx.strokeStyle = '#16202b'; ctx.lineWidth = 1.5; ctx.strokeRect(B.x, B.y, B.w, B.h);
        if (B.cat) { for (i = 0; i < 12; i++) { ctx.beginPath(); ctx.arc(B.x + 7.5 + i * 15, B.y + B.h - 9, 7.5, 0, 6.3); ctx.fillStyle = '#aab3bd'; ctx.fill(); ctx.strokeStyle = '#7b8794'; ctx.lineWidth = 1; ctx.stroke(); } }
        b.m.forEach(function (a) { var px = B.x + a.x * B.w, py = B.y + a.y * B.h; ctx.beginPath(); ctx.arc(px, py, RM, 0, 6.3); ctx.fillStyle = COLS[a.k]; ctx.fill(); if (a.site >= 0) { ctx.strokeStyle = '#E69F00'; ctx.lineWidth = 2; ctx.stroke(); } });
        if (B.cat) D.text(ctx, 'metal atoms: 12 at the start, 12 now', B.x + B.w / 2, B.y + B.h + 16, { size: 11.5, align: 'center', color: '#51606f' });
      });
      // legend
      var lx = 424, ly = 336; ['NO2', 'CO', 'NO', 'CO2'].forEach(function (k, i) { var xx = lx + (i % 2) * 90, yy = ly + 20 + Math.floor(i / 2) * 22; ctx.beginPath(); ctx.arc(xx, yy, RM, 0, 6.3); ctx.fillStyle = COLS[k]; ctx.fill(); D.text(ctx, k.replace('2', '₂'), xx + 14, yy + 5, { size: 13 }); });
      D.text(ctx, 'Orange ring: stuck to the metal surface.', 420, 410, { size: 12, color: '#51606f' });
      D.text(ctx, 'Speed-up from the catalyst at ' + T + ' K:', 420, 446, { size: 13, bold: true });
      D.text(ctx, sci(Math.exp((EA - eac) / (R * T))) + ' times faster', 420, 468, { size: 15, bold: true, color: C.blue });
    }
  });
})();
