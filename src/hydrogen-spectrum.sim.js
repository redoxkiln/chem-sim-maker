// TITLE: Hydrogen Spectrum and Photon Energy
// The electron in a hydrogen atom moves between energy levels. The energy difference leaves or arrives as one photon.
(function () {
  'use strict';
  var C = SimKit.colors, D = SimKit.draw;

  // Constants (values used in most general chemistry textbooks)
  var H = 6.626e-34;        // Planck constant, J s
  var CL = 2.998e8;         // speed of light, m/s
  var RH = 2.179e-18;       // energy of the n = 1 level of hydrogen below zero, J  (E_n = -RH / n^2)
  var EV = 1.602e-19, NA = 6.022e23, NMAX = 7;
  var SERIES = { 1: 'Lyman', 2: 'Balmer', 3: 'Paschen', 4: 'Brackett', 5: 'Pfund', 6: 'Humphreys' };

  function E(n) { return -RH / (n * n); }
  function photon(hi, lo) { var dE = E(hi) - E(lo), nu = dE / H; return { dE: dE, nu: nu, wl: CL / nu * 1e9 }; }   // J, Hz, nm
  function wlRGB(wl) {
    var r = 0, g = 0, b = 0, f;
    if (wl >= 380 && wl < 440) { r = (440 - wl) / 60; b = 1; } else if (wl < 490) { g = (wl - 440) / 50; b = 1; }
    else if (wl < 510) { g = 1; b = (510 - wl) / 20; } else if (wl < 580) { r = (wl - 510) / 70; g = 1; }
    else if (wl < 645) { r = 1; g = (645 - wl) / 65; } else if (wl <= 780) { r = 1; }
    f = wl < 380 ? 0 : wl < 420 ? 0.3 + 0.7 * (wl - 380) / 40 : wl <= 700 ? 1 : wl <= 780 ? 0.3 + 0.7 * (780 - wl) / 80 : 0;
    return 'rgb(' + Math.round(255 * Math.pow(r * f, 0.8)) + ',' + Math.round(255 * Math.pow(g * f, 0.8)) + ',' + Math.round(255 * Math.pow(b * f, 0.8)) + ')';
  }
  function region(wl) {
    if (wl < 380) return 'ultraviolet'; if (wl > 750) return 'infrared';
    return 'visible, ' + (wl < 450 ? 'violet' : wl < 495 ? 'blue' : wl < 570 ? 'green' : wl < 590 ? 'yellow' : wl < 620 ? 'orange' : 'red');
  }
  function lineColor(wl) { return wl >= 380 && wl <= 750 ? wlRGB(wl) : (wl < 380 ? '#8d6bd6' : '#a8644a'); }
  function levels(sim) { return { hi: sim.get('hi'), lo: sim.get('lo') }; }

  // vertical position of level n on the energy ladder
  var LT = 62, LB = 385;
  function levelY(sim, n) {
    if (sim.get('scale')) return LB - (E(n) - E(1)) / (0 - E(1)) * (LB - LT);
    return LB - (n - 1) / NMAX * (LB - LT) * (1 + 0.18 * (NMAX - n) / NMAX);   // spread out so every level can be seen
  }
  function note(sim) {
    var st = sim.state, L = levels(sim), key = L.hi + '-' + L.lo;
    if (!st.seen[key]) { st.seen[key] = photon(L.hi, L.lo).wl; }
  }

  SimKit.create({
    title: 'Hydrogen Spectrum and Photon Energy',
    tagline: 'Move the electron between levels and see the light it gives out.',
    tryFirst: [{ label: 'Drop from level 3 to 2', set: { hi: 3, lo: 2 }, play: true }, { label: 'Drop from level 2 to 1', set: { hi: 2, lo: 1 }, play: true }],
    autoplay: false,
    dt: 1 / 60, stepSize: 6, clock: false, resetKeepsControls: false,
    controls: [
      { id: 'mode', type: 'select', label: 'What happens', value: 'emit', options: [
        { value: 'emit', label: 'Emission: the electron falls and gives out light' }, { value: 'absorb', label: 'Absorption: the electron takes in light and rises' }] },
      { id: 'hi', type: 'slider', label: 'Higher energy level', min: 2, max: NMAX, step: 1, value: 3, format: function (v) { return 'n = ' + v; } },
      { id: 'lo', type: 'slider', label: 'Lower energy level', min: 1, max: NMAX - 1, step: 1, value: 2, format: function (v) { return 'n = ' + v; } },
      { more: true, id: 'scale', type: 'toggle', label: 'Draw the energy levels to scale', value: false },
      { more: true, id: 'all', type: 'toggle', label: 'Show every line on the spectrum', value: false, hint: 'Off: the spectrum shows only the jumps you have tried.' }
    ],
    readouts: [
      { id: 'dE', label: 'Energy of the photon', unit: 'J', sig: 4 },
      { id: 'kj', label: 'Energy per mole of photons', unit: 'kJ/mol', sig: 4 },
      { id: 'ev', label: 'Energy of the photon', unit: 'eV', sig: 4 },
      { id: 'nu', label: 'Frequency', unit: 'Hz', sig: 4 },
      { id: 'wl', label: 'Wavelength', unit: 'nm', sig: 4 },
      { id: 'reg', label: 'Kind of light', unit: '' }
    ],
    table: {
      title: 'Data table',
      columns: [
        { id: 'jump', label: 'Jump' }, { id: 'dE', label: 'Photon energy', unit: 'J', sig: 4 }, { id: 'nu', label: 'Frequency', unit: 'Hz', sig: 4 },
        { id: 'wl', label: 'Wavelength', unit: 'nm', sig: 4 }, { id: 'reg', label: 'Kind of light' }],
      record: function (sim) {
        var L = levels(sim), p = photon(L.hi, L.lo), em = sim.get('mode') === 'emit';
        return { jump: em ? L.hi + ' → ' + L.lo : L.lo + ' → ' + L.hi, dE: p.dE, nu: p.nu, wl: p.wl, reg: region(p.wl) };
      }
    },
    about: {
      model: [
        'The electron in a hydrogen atom can only have certain energies: E = −2.179 × 10⁻¹⁸ J ÷ n², where n = 1, 2, 3 and so on.',
        'When the electron falls to a lower level, the energy difference leaves as one photon. To rise, the electron must take in a photon with exactly that energy.',
        'The photon’s frequency and wavelength follow from E = hν and c = λν, with h = 6.626 × 10⁻³⁴ J·s and c = 2.998 × 10⁸ m/s.',
        'The wavelengths match the measured lines of hydrogen, for example 656 nm (red), 486 nm (blue-green), 434 nm and 410 nm (violet) for jumps ending on n = 2.'
      ],
      limits: [
        'The ring picture is the Bohr model. It gives the right energies for hydrogen, but electrons do not really travel in circles. The quantum model replaces the rings with orbitals.',
        'The rings are not drawn to scale. In the Bohr model the radius grows as n², so n = 7 would be 49 times wider than n = 1.',
        'The model shows levels up to n = 7. Real hydrogen has no upper limit, and the levels crowd together just below zero energy.',
        'This works for hydrogen only. Atoms with more than one electron need the quantum model.'
      ],
      tryThis: [
        'Find every jump that gives visible light. What do they have in common?',
        'Which jump gives the photon with the most energy? Is its wavelength long or short?',
        'Record several jumps. Check one by hand: find the energy difference, then the frequency, then the wavelength.',
        'Compare emission 3 → 2 with absorption 2 → 3. What is the same and what is different?',
        'Turn on “to scale”. Why are jumps ending on n = 1 all in the ultraviolet?'
      ]
    },
    footer: 'A model, not a measurement. Runs on this computer only. Nothing is sent anywhere.',

    init: function (sim) { sim.state.seen = {}; sim.state.phase = 0; note(sim); },
    onControl: function (sim, id, v) {
      if (id === 'hi' && v <= sim.get('lo')) sim.set('lo', v - 1);
      if (id === 'lo' && v >= sim.get('hi')) sim.set('hi', v + 1);
      if (id === 'hi' || id === 'lo' || id === 'mode') { sim.state.phase = 0; note(sim); }
    },
    step: function (sim, dt) { sim.state.phase = (sim.state.phase + dt) % 3.2; },

    update: function (sim) {
      var L = levels(sim), p = photon(L.hi, L.lo);
      sim.readout('dE', p.dE); sim.readout('kj', p.dE * NA / 1000); sim.readout('ev', p.dE / EV); sim.readout('nu', p.nu); sim.readout('wl', p.wl); sim.readout('reg', region(p.wl));
    },

    draw: function (sim, ctx) {
      var st = sim.state, L = levels(sim), p = photon(L.hi, L.lo), em = sim.get('mode') === 'emit', ph = st.phase, col = lineColor(p.wl), n, i;
      var from = em ? L.hi : L.lo, to = em ? L.lo : L.hi;
      // timing: absorption shows the photon arriving first; emission shows it leaving after the jump
      var jumpStart = em ? 0.7 : 1.5, u = SimKit.clamp((ph - jumpStart) / 0.45, 0, 1), cur = from + (to - from) * u;

      // ---- Bohr picture (left) ----
      var cx = 185, cy = 222, R = function (k) { return 14 + k * 20; };
      ctx.lineWidth = 1;
      for (n = 1; n <= NMAX; n++) { ctx.strokeStyle = (n === L.hi || n === L.lo) ? '#16202b' : '#c3cbd5'; ctx.beginPath(); ctx.arc(cx, cy, R(n), 0, 6.2832); ctx.stroke(); D.text(ctx, String(n), cx + R(n) * 0.71 + 3, cy - R(n) * 0.71 - 2, { size: 11, color: '#7b8794' }); }
      ctx.fillStyle = C.red; ctx.beginPath(); ctx.arc(cx, cy, 7, 0, 6.2832); ctx.fill(); D.text(ctx, '+', cx, cy + 4.5, { size: 13, bold: true, color: '#fff', align: 'center' });
      var ang = -0.5 - sim.t * 1.3, er = R(cur), ex = cx + er * Math.cos(ang), ey = cy + er * Math.sin(ang);
      ctx.fillStyle = C.blue; ctx.beginPath(); ctx.arc(ex, ey, 6, 0, 6.2832); ctx.fill();
      D.text(ctx, 'Bohr picture (rings not to scale)', cx, 402, { size: 13, align: 'center', color: '#51606f' });

      // ---- energy ladder (right) ----
      var lx0 = 470, lx1 = 640;
      D.text(ctx, 'Energy levels', (lx0 + lx1) / 2, 30, { size: 15, bold: true, align: 'center' });
      ctx.strokeStyle = '#7b8794'; ctx.setLineDash([4, 4]); ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(lx0, LT - 14); ctx.lineTo(lx1, LT - 14); ctx.stroke(); ctx.setLineDash([]);
      D.text(ctx, 'n = ∞   0 J', lx1 + 10, LT - 10, { size: 12, color: '#7b8794' });
      var lastLabel = 1e9;
      for (n = 1; n <= NMAX; n++) {
        var y = levelY(sim, n), on = n === L.hi || n === L.lo;
        ctx.strokeStyle = on ? '#16202b' : '#9aa5b1'; ctx.lineWidth = on ? 2.5 : 1.5; ctx.beginPath(); ctx.moveTo(lx0, y); ctx.lineTo(lx1, y); ctx.stroke();
        if (lastLabel - y >= 13) { D.text(ctx, 'n = ' + n + '   ' + SimKit.fmt(E(n), 4) + ' J', lx1 + 10, y + 4, { size: 12, bold: on, color: on ? '#16202b' : '#7b8794' }); lastLabel = y; }
      }
      var yF = levelY(sim, from), yT = levelY(sim, to), ax = (lx0 + lx1) / 2;
      ctx.strokeStyle = col; ctx.fillStyle = col; ctx.lineWidth = 3; if (Math.abs(yT - yF) > 12) D.arrow(ctx, ax, yF, ax, yT + (yT > yF ? -2 : 2), 10); else { ctx.beginPath(); ctx.moveTo(ax, yF); ctx.lineTo(ax, yT); ctx.stroke(); }
      ctx.fillStyle = C.blue; ctx.beginPath(); ctx.arc(ax - 46, levelY(sim, 1) + (levelY(sim, cur) - levelY(sim, 1)), 6, 0, 6.2832); ctx.fill();
      // electron dot sits on the interpolated level
      // ---- photon (wavy line) between the atom and the edge ----
      var t0 = em ? 1.0 : 0.1, dur = em ? 1.9 : 1.4, w = SimKit.clamp((ph - t0) / dur, 0, 1);
      if (ph >= t0 && w < 1) {
        var xa = em ? ex + 14 + w * 200 : 20 + w * (ex - 110), len = 70, waves = SimKit.clamp(Math.round(2200 / p.wl), 2, 14);
        ctx.strokeStyle = col; ctx.lineWidth = 3; ctx.beginPath();
        for (i = 0; i <= len; i += 2) { var yy = ey - 60 + (em ? -w * 50 : (1 - w) * -50 + 60 * w) + 8 * Math.sin(i / len * waves * 6.2832); if (i) ctx.lineTo(xa + i, yy); else ctx.moveTo(xa + i, yy); }
        ctx.stroke();
        D.text(ctx, 'photon', xa + len / 2, ey - 80 + (em ? -w * 50 : (1 - w) * -50 + 60 * w), { size: 13, align: 'center', color: '#51606f' });
      }
      D.text(ctx, (em ? 'Emission: n = ' + L.hi + ' → ' + L.lo : 'Absorption: n = ' + L.lo + ' → ' + L.hi) + '    ' + (SERIES[L.lo] || '') + ' series', 20, 30, { size: 15, bold: true });
      D.text(ctx, SimKit.fmt(p.wl, 4) + ' nm, ' + region(p.wl), 20, 50, { size: 14, color: '#51606f' });

      // ---- spectrum strip (logarithmic wavelength scale) ----
      var sx = 40, sw = 720, sy = 448, sh = 30, lo = Math.log(80), hi = Math.log(15000);
      var X = function (wl) { return sx + (Math.log(wl) - lo) / (hi - lo) * sw; };
      ctx.fillStyle = em ? '#101418' : '#101418'; ctx.fillRect(sx, sy, sw, sh);
      if (!em) { for (i = Math.floor(X(380)); i < X(750); i++) { var wv = Math.exp(lo + (i - sx) / sw * (hi - lo)); ctx.fillStyle = wlRGB(wv); ctx.fillRect(i, sy, 1.5, sh); } }
      var a, b, key, wlv;
      for (a = 2; a <= NMAX; a++) for (b = 1; b < a; b++) {
        key = a + '-' + b; if (!sim.get('all') && !st.seen[key]) continue;
        wlv = photon(a, b).wl; var cur2 = a === L.hi && b === L.lo, vis = wlv >= 380 && wlv <= 750;
        ctx.strokeStyle = em ? lineColor(wlv) : (vis ? '#000000' : '#d7dde4'); ctx.lineWidth = cur2 ? 3.5 : 1.75;
        ctx.beginPath(); ctx.moveTo(X(wlv), sy - (cur2 ? 7 : 0)); ctx.lineTo(X(wlv), sy + sh); ctx.stroke();
      }
      ctx.strokeStyle = '#16202b'; ctx.lineWidth = 1; ctx.strokeRect(sx + 0.5, sy + 0.5, sw, sh);
      [100, 200, 400, 700, 1000, 2000, 5000, 10000].forEach(function (t) { D.text(ctx, String(t), X(t), sy + sh + 14, { size: 11, align: 'center', color: '#51606f' }); });
      D.text(ctx, 'nm', sx + sw + 4, sy + sh + 14, { size: 11, color: '#51606f' });
      D.text(ctx, 'ultraviolet', X(170), sy - 6, { size: 11, align: 'center', color: '#51606f' }); D.text(ctx, 'visible', X(530), sy - 6, { size: 11, align: 'center', color: '#51606f' }); D.text(ctx, 'infrared', X(3200), sy - 6, { size: 11, align: 'center', color: '#51606f' });
    }
  });
})();
