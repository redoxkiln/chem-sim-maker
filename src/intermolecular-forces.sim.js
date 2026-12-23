// TITLE: Intermolecular Forces
// Compare two real substances: which attractions act between their molecules, and what that does to melting point, boiling point and vapor pressure.
(function () {
  'use strict';
  var C = SimKit.colors, D = SimKit.draw;
  // Measured data. M g/mol, e electrons per molecule, mu dipole moment in debye, hb hydrogen bonding, mp and bp in deg C at 1 atm,
  // vp vapor pressure at 25 deg C in kPa (left out for gases above their critical point or where not needed). fam: family for the graph.
  var S = {
    he: { f: 'He', n: 'helium', M: 4.00, e: 2, mu: 0, mp: -272.2, bp: -268.9, fam: 'noble' },
    ne: { f: 'Ne', n: 'neon', M: 20.18, e: 10, mu: 0, mp: -248.6, bp: -246.0, fam: 'noble' },
    ar: { f: 'Ar', n: 'argon', M: 39.95, e: 18, mu: 0, mp: -189.3, bp: -185.8, fam: 'noble' },
    kr: { f: 'Kr', n: 'krypton', M: 83.80, e: 36, mu: 0, mp: -157.4, bp: -153.4, fam: 'noble' },
    xe: { f: 'Xe', n: 'xenon', M: 131.29, e: 54, mu: 0, mp: -111.8, bp: -108.1, fam: 'noble' },
    f2: { f: 'F₂', n: 'fluorine', M: 38.00, e: 18, mu: 0, mp: -219.7, bp: -188.1, fam: 'halogen' },
    cl2: { f: 'Cl₂', n: 'chlorine', M: 70.90, e: 34, mu: 0, mp: -101.5, bp: -34.0, fam: 'halogen' },
    br2: { f: 'Br₂', n: 'bromine', M: 159.81, e: 70, mu: 0, mp: -7.2, bp: 58.8, vp: 28.7, fam: 'halogen' },
    i2: { f: 'I₂', n: 'iodine', M: 253.81, e: 106, mu: 0, mp: 113.7, bp: 184.3, vp: 0.04, fam: 'halogen' },
    ch4: { f: 'CH₄', n: 'methane', M: 16.04, e: 10, mu: 0, mp: -182.5, bp: -161.5, fam: 'alkane' },
    c2h6: { f: 'C₂H₆', n: 'ethane', M: 30.07, e: 18, mu: 0, mp: -182.8, bp: -88.6, fam: 'alkane' },
    c3h8: { f: 'C₃H₈', n: 'propane', M: 44.10, e: 26, mu: 0.08, mp: -187.7, bp: -42.1, fam: 'alkane' },
    c4h10: { f: 'C₄H₁₀', n: 'butane', M: 58.12, e: 34, mu: 0, mp: -138.3, bp: -0.5, vp: 243, fam: 'alkane' },
    c5h12: { f: 'C₅H₁₂', n: 'pentane', M: 72.15, e: 42, mu: 0, mp: -129.7, bp: 36.1, vp: 68.3, fam: 'alkane' },
    neo: { f: 'C(CH₃)₄', n: 'neopentane (compact isomer of pentane)', M: 72.15, e: 42, mu: 0, mp: -16.6, bp: 9.5, vp: 171 },
    c6h14: { f: 'C₆H₁₄', n: 'hexane', M: 86.18, e: 50, mu: 0, mp: -95.3, bp: 68.7, vp: 20.2, fam: 'alkane' },
    c8h18: { f: 'C₈H₁₈', n: 'octane', M: 114.23, e: 66, mu: 0, mp: -56.8, bp: 125.6, vp: 1.86, fam: 'alkane' },
    hf: { f: 'HF', n: 'hydrogen fluoride', M: 20.01, e: 10, mu: 1.82, hb: true, mp: -83.6, bp: 19.5, fam: 'hx' },
    hcl: { f: 'HCl', n: 'hydrogen chloride', M: 36.46, e: 18, mu: 1.08, mp: -114.2, bp: -85.1, fam: 'hx' },
    hbr: { f: 'HBr', n: 'hydrogen bromide', M: 80.91, e: 36, mu: 0.82, mp: -86.8, bp: -66.8, fam: 'hx' },
    hi: { f: 'HI', n: 'hydrogen iodide', M: 127.91, e: 54, mu: 0.44, mp: -50.8, bp: -35.4, fam: 'hx' },
    h2o: { f: 'H₂O', n: 'water', M: 18.02, e: 10, mu: 1.85, hb: true, mp: 0.0, bp: 100.0, vp: 3.17, fam: 'h2x' },
    h2s: { f: 'H₂S', n: 'hydrogen sulfide', M: 34.08, e: 18, mu: 0.97, mp: -85.5, bp: -60.3, fam: 'h2x' },
    h2se: { f: 'H₂Se', n: 'hydrogen selenide', M: 80.98, e: 36, mu: 0.63, mp: -65.7, bp: -41.3, fam: 'h2x' },
    h2te: { f: 'H₂Te', n: 'hydrogen telluride', M: 129.62, e: 54, mu: 0.2, mp: -49, bp: -2.2, fam: 'h2x' },
    nh3: { f: 'NH₃', n: 'ammonia', M: 17.03, e: 10, mu: 1.47, hb: true, mp: -77.7, bp: -33.3 },
    ch3oh: { f: 'CH₃OH', n: 'methanol', M: 32.04, e: 18, mu: 1.70, hb: true, mp: -97.6, bp: 64.7, vp: 16.9 },
    etoh: { f: 'CH₃CH₂OH', n: 'ethanol', M: 46.07, e: 26, mu: 1.69, hb: true, mp: -114.1, bp: 78.4, vp: 7.87 },
    dme: { f: 'CH₃OCH₃', n: 'dimethyl ether (isomer of ethanol)', M: 46.07, e: 26, mu: 1.30, mp: -141.5, bp: -24.8 },
    acetone: { f: 'CH₃COCH₃', n: 'acetone', M: 58.08, e: 32, mu: 2.88, mp: -94.7, bp: 56.1, vp: 30.8 },
    proh: { f: 'CH₃CH₂CH₂OH', n: '1-propanol', M: 60.10, e: 34, mu: 1.68, hb: true, mp: -126.1, bp: 97.2, vp: 2.8 },
    ch3cl: { f: 'CH₃Cl', n: 'chloromethane', M: 50.49, e: 26, mu: 1.87, mp: -97.4, bp: -24.1 },
    ch2cl2: { f: 'CH₂Cl₂', n: 'dichloromethane', M: 84.93, e: 42, mu: 1.60, mp: -96.7, bp: 39.6, vp: 58 },
    ccl4: { f: 'CCl₄', n: 'carbon tetrachloride', M: 153.82, e: 74, mu: 0, mp: -22.9, bp: 76.7, vp: 15.2 },
    n2: { f: 'N₂', n: 'nitrogen', M: 28.01, e: 14, mu: 0, mp: -210.0, bp: -195.8 },
    o2: { f: 'O₂', n: 'oxygen', M: 32.00, e: 16, mu: 0, mp: -218.8, bp: -183.0 },
    glycol: { f: 'HOCH₂CH₂OH', n: 'ethylene glycol', M: 62.07, e: 34, mu: 2.3, hb: true, mp: -12.9, bp: 197.3, vp: 0.01 }
  };
  var KEYS = Object.keys(S);
  var FAM = { none: null, alkane: 'Straight-chain alkanes', halogen: 'Halogens', noble: 'Noble gases', hx: 'Hydrogen halides (HF to HI)', h2x: 'Group 16 hydrides (H₂O to H₂Te)' };
  function stateAt(s, T) { return T < s.mp ? 'solid' : (T < s.bp ? 'liquid' : 'gas'); }
  function forces(s) { var out = ['London dispersion']; if (s.mu > 0.15) out.push('dipole-dipole'); if (s.hb) out.push('hydrogen bonding'); return out; }

  function makeDots(seed) {
    var r = SimKit.rng(seed), d = [], i;
    for (i = 0; i < 36; i++) d.push({ gx: i % 9, gy: Math.floor(i / 9), ph: r() * 6.28, ph2: r() * 6.28, w: 0.7 + r() * 0.8, x: r(), y: r(), vx: (r() - 0.5), vy: (r() - 0.5), jx: (r() - 0.5), jy: (r() - 0.5) });
    return d;
  }
  function replot(sim) {
    var g = sim.graph('bp'), fam = sim.get('fam'), a = S[sim.get('a')], b = S[sim.get('b')], pts = [], hide = sim.state.hidden;
    KEYS.forEach(function (k) { if (S[k].fam === fam) pts.push([S[k].M, S[k].bp]); }); pts.sort(function (p, q) { return p[0] - q[0]; });
    g.set('fam', pts); g.set('a', hide ? [] : [[a.M, a.bp]]); g.set('b', hide ? [] : [[b.M, b.bp]]);
  }

  SimKit.create({
    title: 'Intermolecular Forces',
    tagline: 'Which attractions hold molecules together? Compare boiling points.',
    tryFirst: 'Pick two substances and compare their boiling points.',
    dt: 1 / 60, clock: false, transport: false, autoplay: true,
    controls: [
      { id: 'a', type: 'select', label: 'Substance A', value: 'etoh', options: KEYS.map(function (k) { return { value: k, label: S[k].f + '  ' + S[k].n }; }) },
      { id: 'b', type: 'select', label: 'Substance B', value: 'dme', options: KEYS.map(function (k) { return { value: k, label: S[k].f + '  ' + S[k].n }; }) },
      { id: 'T', type: 'slider', label: 'Temperature', min: -200, max: 200, step: 5, value: 25, format: function (v) { return v + ' °C'; } },
      { more: true, id: 'fam', type: 'select', label: 'Family shown on the graph', value: 'h2x', options: Object.keys(FAM).map(function (k) { return { value: k, label: FAM[k] || 'None' }; }) },
      { type: 'heading', label: 'Practice' },
      { type: 'button', label: 'Give me a pair to predict', primary: true, onClick: function (sim) {
        var a = KEYS[Math.floor(Math.random() * KEYS.length)], b; do { b = KEYS[Math.floor(Math.random() * KEYS.length)]; } while (b === a || Math.abs(S[a].bp - S[b].bp) < 8);
        sim.set('a', a); sim.set('b', b); sim.state.hidden = true; replot(sim); sim.message('Which has the higher boiling point? Name the forces in each first. Then press Show the answer.'); } },
      { type: 'button', label: 'Show the answer', onClick: function (sim) { sim.state.hidden = false; replot(sim); sim.message(''); } }
    ],
    graphs: [
      { id: 'bp', title: 'Boiling point against molar mass', xLabel: 'Molar mass (g/mol)', yLabel: 'Boiling point (°C)', zeroY: false, xMin: 0, xMaxAtLeast: 140,
        series: [{ id: 'fam', label: 'Family', color: '#7b8794', style: 'points' }, { id: 'a', label: 'Substance A', color: C.blue, style: 'points' }, { id: 'b', label: 'Substance B', color: C.red, style: 'points' }] }
    ],
    table: {
      title: 'Data table',
      columns: [{ id: 'f', label: 'Substance' }, { id: 'M', label: 'Molar mass', unit: 'g/mol', fixed: 2 }, { id: 'e', label: 'Electrons', fixed: 0 }, { id: 'mu', label: 'Dipole moment', unit: 'D', fixed: 2 }, { id: 'imf', label: 'Forces' }, { id: 'mp', label: 'Melting point', unit: '°C', fixed: 1 }, { id: 'bp', label: 'Boiling point', unit: '°C', fixed: 1 }],
      record: function (sim) { var a = S[sim.get('a')]; if (sim.state.hidden) return { f: a.f, M: a.M, e: a.e, mu: '?', imf: 'you predict', mp: '?', bp: '?' }; return { f: a.f, M: a.M, e: a.e, mu: a.mu, imf: forces(a).join(', '), mp: a.mp, bp: a.bp }; }
    },
    about: {
      model: [
        'Every number is measured data: melting and boiling points at 1 atm, dipole moments in debye, vapor pressures at 25 °C.',
        'Intermolecular forces are attractions BETWEEN molecules. They are much weaker than the covalent bonds INSIDE a molecule. Boiling pulls molecules apart from each other. It does not break the molecules.',
        'London dispersion forces act between all molecules. They grow with the number of electrons and with how much surface the molecules can touch.',
        'Dipole-dipole forces act between polar molecules. Hydrogen bonding is an extra-strong attraction when H is bonded to N, O or F.',
        'The stronger the total attraction, the higher the melting and boiling points and the lower the vapor pressure.',
        'The data table records substance A.'
      ],
      limits: [
        'The moving dots are a cartoon of solid, liquid and gas at the chosen temperature. They are not a calculation of the forces.',
        'There is no simple formula that gives a boiling point from the forces. Compare, do not calculate.',
        'Pressure is fixed at 1 atm. Carbon dioxide is left out because it does not melt at 1 atm.',
        'Dispersion forces are often the largest part of the attraction even in polar molecules. Compare HCl with HI.'
      ],
      tryThis: [
        'Ethanol and dimethyl ether have the same formula, C₂H₆O. Why do they boil 103 degrees apart?',
        'Show the group 16 hydrides on the graph. Which one does not fit the trend, and why?',
        'Compare F₂, Cl₂, Br₂ and I₂. None is polar. Why do the boiling points rise?',
        'Pentane and neopentane have the same molar mass and the same number of electrons. Explain the difference.',
        'HCl is more polar than HI, yet HI boils at a higher temperature. Which force wins?',
        'At 25 °C, which has the higher vapor pressure: acetone or water? Connect that to the forces.'
      ]
    },

    init: function (sim) { var st = sim.state; st.dots = [makeDots(3), makeDots(8)]; st.t = 0; st.hidden = false; replot(sim); },
    onControl: function (sim, id) { if (id !== 'T') { sim.state.hidden = false; sim.message(''); } replot(sim); },
    step: function (sim, dt) {
      var st = sim.state, T = sim.get('T'), speed = Math.sqrt((T + 273) / 298); st.t += dt;
      [S[sim.get('a')], S[sim.get('b')]].forEach(function (s, k) {
        if (stateAt(s, T) !== 'gas') return;
        st.dots[k].forEach(function (d) { d.x += d.vx * dt * 0.9 * speed; d.y += d.vy * dt * 0.9 * speed; if (d.x < 0 || d.x > 1) { d.vx = -d.vx; d.x = SimKit.clamp(d.x, 0, 1); } if (d.y < 0 || d.y > 1) { d.vy = -d.vy; d.y = SimKit.clamp(d.y, 0, 1); } });
      });
    },

    draw: function (sim, ctx) {
      var st = sim.state, T = sim.get('T'), hide = st.hidden;
      [S[sim.get('a')], S[sim.get('b')]].forEach(function (s, k) {
        var x0 = 20 + k * 390, w = 370, col = k ? C.red : C.blue, phase = stateAt(s, T), f = forces(s), y, i;
        D.text(ctx, k ? 'B' : 'A', x0, 34, { size: 22, bold: true, color: col });
        D.text(ctx, s.f, x0 + 28, 34, { size: 22, bold: true }); D.text(ctx, s.n, x0, 54, { size: 13, color: '#51606f' });
        // box with the particle cartoon
        var bx = x0, by = 66, bw = 170, bh = 150;
        ctx.fillStyle = '#ffffff'; ctx.fillRect(bx, by, bw, bh); ctx.strokeStyle = '#16202b'; ctx.lineWidth = 1.5; ctx.strokeRect(bx, by, bw, bh);
        st.dots[k].forEach(function (d) {
          var px, py;
          if (phase === 'gas') { px = bx + 8 + d.x * (bw - 16); py = by + 8 + d.y * (bh - 16); }
          else if (phase === 'solid') { px = bx + 21 + d.gx * 16 + Math.sin(st.t * 9 * d.w + d.ph) * 1.2; py = by + bh - 14 - d.gy * 16 + Math.cos(st.t * 9 * d.w + d.ph2) * 1.2; }
          else { px = bx + 14 + d.gx * 17.5 + d.jx * 9 + Math.sin(st.t * 1.6 * d.w + d.ph) * 6; py = by + bh - 13 - d.gy * 15 + d.jy * 7 + Math.cos(st.t * 1.9 * d.w + d.ph2) * 5; }
          ctx.beginPath(); ctx.arc(px, py, 6, 0, 2 * Math.PI); ctx.fillStyle = col; ctx.globalAlpha = 0.85; ctx.fill(); ctx.globalAlpha = 1;
        });
        D.text(ctx, hide ? 'state at ' + T + ' °C: ?' : phase + ' at ' + T + ' °C', bx + bw / 2, by + bh + 18, { size: 14, bold: true, align: 'center' });
        if (hide) { ctx.fillStyle = '#f6f7f9'; ctx.fillRect(bx + 1, by + 1, bw - 2, bh - 2); D.text(ctx, 'hidden', bx + bw / 2, by + bh / 2, { size: 14, align: 'center', color: '#51606f' }); }
        // numbers
        var nx = x0 + 186; y = 82;
        [['Molar mass', s.M.toFixed(2) + ' g/mol', false], ['Electrons', String(s.e), false], ['Dipole moment', s.mu.toFixed(2) + ' D', false], ['Melting point', s.mp.toFixed(1) + ' °C', true], ['Boiling point', s.bp.toFixed(1) + ' °C', true], ['Vapor pressure, 25 °C', s.vp ? s.vp + ' kPa' : (s.bp < 25 ? 'a gas at 25 °C' : '—'), true]].forEach(function (r) {
          D.text(ctx, r[0], nx, y, { size: 12, color: '#51606f' }); D.text(ctx, hide && r[2] ? '?' : r[1], nx, y + 17, { size: 14.5, bold: true }); y += 38;
        });
        // forces between molecules
        y = 318; D.text(ctx, 'Forces between its molecules', x0, y, { size: 14, bold: true }); y += 8;
        [['London dispersion', true, 'every molecule (' + s.e + ' electrons)'], ['Dipole-dipole', s.mu > 0.15, s.mu > 0.15 ? 'polar molecule (' + s.mu.toFixed(2) + ' D)' : 'not polar'], ['Hydrogen bonding', !!s.hb, s.hb ? 'H bonded to N, O or F' : 'no H on N, O or F']].forEach(function (r) {
          y += 30; var on = r[1];
          ctx.fillStyle = hide ? '#eef1f5' : (on ? '#e3f4ec' : '#f1f3f5'); D.roundRect(ctx, x0, y - 18, w, 26, 6); ctx.fill();
          D.text(ctx, hide ? '?' : (on ? '✓' : '✗'), x0 + 14, y, { size: 15, bold: true, align: 'center', color: hide ? '#9aa5b1' : (on ? C.green : '#9aa5b1') });
          D.text(ctx, r[0], x0 + 30, y, { size: 13.5, bold: true, color: hide || on ? '#16202b' : '#7b8794' });
          if (!hide) D.text(ctx, r[2], x0 + w - 8, y, { size: 12, align: 'right', color: '#51606f' });
        });
      });
      // verdict line
      var a = S[sim.get('a')], b = S[sim.get('b')];
      D.text(ctx, hide ? 'Predict: which has the stronger attractions and the higher boiling point?' : (a.bp === b.bp ? 'Same boiling point.' : (a.bp > b.bp ? 'A' : 'B') + ' has the stronger total attraction between molecules: it boils ' + Math.abs(a.bp - b.bp).toFixed(1) + ' degrees higher.'), 400, 472, { size: 15, bold: true, align: 'center' });
      D.text(ctx, 'Boiling separates whole molecules from each other. It does not break the bonds inside them.', 400, 492, { size: 12.5, align: 'center', color: '#51606f' });
    }
  });
})();
