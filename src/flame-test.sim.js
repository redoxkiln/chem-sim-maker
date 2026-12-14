// TITLE: Flame Tests
// Put a metal salt in a burner flame. See the flame color and the line spectrum behind it, look through cobalt glass, and identify unknowns.
(function () {
  'use strict';
  var C = SimKit.colors, D = SimKit.draw;
  // Flame color (screen approximation) and the main visible emission lines or bands in nm with rough relative brightness.
  var MET = {
    Li: { n: 'lithium', salt: 'LiCl', name: 'crimson red', rgb: [222, 28, 60], lines: [[670.8, 1], [610.4, 0.3]] },
    Na: { n: 'sodium', salt: 'NaCl', name: 'bright yellow-orange', rgb: [255, 186, 30], lines: [[589.3, 1]] },
    K: { n: 'potassium', salt: 'KCl', name: 'pale lilac (violet)', rgb: [190, 140, 230], lines: [[766.5, 1], [769.9, 0.8], [404.4, 0.5]] },
    Ca: { n: 'calcium', salt: 'CaCl₂', name: 'orange-red', rgb: [240, 112, 40], lines: [[622, 1], [554, 0.5], [422.7, 0.4]] },
    Sr: { n: 'strontium', salt: 'SrCl₂', name: 'bright red', rgb: [235, 30, 40], lines: [[606, 0.8], [650, 0.6], [680, 0.7], [460.7, 0.4]] },
    Ba: { n: 'barium', salt: 'BaCl₂', name: 'pale yellow-green', rgb: [165, 222, 90], lines: [[553.5, 1], [524.2, 0.8], [513.7, 0.7]] },
    Cu: { n: 'copper', salt: 'CuCl₂', name: 'blue-green', rgb: [40, 200, 150], lines: [[521.8, 0.8], [515.3, 0.6], [510.6, 0.6], [435, 0.3]] },
    Rb: { n: 'rubidium', salt: 'RbCl', name: 'red-violet', rgb: [200, 70, 130], lines: [[780.0, 1], [794.8, 0.8], [420.2, 0.4]] },
    Cs: { n: 'cesium', salt: 'CsCl', name: 'blue-violet', rgb: [125, 115, 232], lines: [[455.5, 0.8], [459.3, 0.5], [697.3, 0.3]] }
  };
  var KEYS = Object.keys(MET);
  function wl2rgb(w) { var r = 0, g = 0, b = 0, f; if (w < 380 || w > 800) return [0, 0, 0];
    if (w < 440) { r = (440 - w) / 60; b = 1; } else if (w < 490) { g = (w - 440) / 50; b = 1; } else if (w < 510) { g = 1; b = (510 - w) / 20; } else if (w < 580) { r = (w - 510) / 70; g = 1; } else if (w < 645) { r = 1; g = (645 - w) / 65; } else { r = 1; }
    f = w < 420 ? 0.35 + 0.65 * (w - 380) / 40 : (w > 700 ? Math.max(0.25, 0.35 + 0.65 * (800 - w) / 100) : 1); return [r, g, b].map(function (v) { return Math.round(255 * Math.pow(v * f, 0.8)); }); }
  function glassT(w) { return w < 480 ? 0.85 : (w > 700 ? 0.8 : (w < 500 ? 0.3 : 0.02)); } // cobalt glass passes violet/blue and deep red
  function current(sim) { var k = sim.get('salt'), st = sim.state; if (k === 'unk') return [st.unk]; if (k === 'mix') return ['Na', 'K']; if (k === 'none') return []; return [k]; }
  function flameRGB(sim) { var ks = current(sim), glass = sim.get('glass'), r = 0, g = 0, b = 0, wsum = 0;
    if (!ks.length) return null;
    if (!glass) { if (ks.length === 2) return MET.Na.rgb; return MET[ks[0]].rgb; }
    ks.forEach(function (k) { MET[k].lines.forEach(function (L) { var c = wl2rgb(L[0]), wt = L[1] * glassT(L[0]) * (k === 'Na' ? 3 : 1); r += c[0] * wt; g += c[1] * wt; b += c[2] * wt; wsum += wt; }); });
    if (wsum < 0.08) return [40, 40, 70]; var s = Math.min(1, wsum * 1.2); return [r / wsum * s + 30 * (1 - s), g / wsum * s + 30 * (1 - s), b / wsum * s + 60 * (1 - s)].map(Math.round); }

  SimKit.create({
    title: 'Flame Tests',
    tagline: 'Each metal glows its own colors. Read its spectrum.',
    tryFirst: [{ label: 'Strontium', set: { salt: 'Sr' } }, { label: 'Sodium', set: { salt: 'Na' } }, { label: 'Copper', set: { salt: 'Cu' } }],
    dt: 1 / 60, transport: false, clock: false, autoplay: true,
    controls: [
      { id: 'salt', type: 'select', label: 'Sample on the wire loop', value: 'Li', options: [{ value: 'none', label: 'Clean wire (no sample)' }].concat(KEYS.map(function (k) { return { value: k, label: MET[k].salt + '  (' + MET[k].n + ' chloride)' }; })).concat([{ value: 'mix', label: 'Mixture of NaCl and KCl' }, { value: 'unk', label: 'Unknown salt' }]) },
      { id: 'glass', type: 'toggle', label: 'Look through cobalt-blue glass', value: false },
      { id: 'names', type: 'toggle', label: 'Show wavelengths on the spectrum', value: true },
      { type: 'button', label: 'New unknown', primary: true, onClick: function (sim) { sim.state.unk = KEYS[Math.floor(Math.random() * KEYS.length)]; sim.state.reveal = false; sim.set('salt', 'unk'); } },
      { type: 'button', label: 'Reveal the unknown', onClick: function (sim) { sim.state.reveal = true; } }
    ],
    table: { title: 'Observations', columns: [{ id: 's', label: 'Sample' }, { id: 'c', label: 'Flame color' }, { id: 'l', label: 'Brightest line', unit: 'nm' }, { id: 'g', label: 'Through cobalt glass' }],
      record: function (sim) { var ks = current(sim), k = sim.get('salt'); if (!ks.length) return { s: 'clean wire', c: 'pale blue burner flame', l: '', g: '' }; var m = MET[ks[0]];
        var vis = ks.some(function (q) { return MET[q].lines.some(function (L) { return L[1] * glassT(L[0]) > 0.25; }); });
        return { s: k === 'unk' ? 'unknown' : (k === 'mix' ? 'NaCl + KCl' : m.salt), c: k === 'mix' ? 'yellow-orange (sodium hides the rest)' : m.name, l: k === 'mix' ? '589.3' : String(m.lines[0][0]), g: vis ? 'violet or deep red still shows' : 'almost nothing' }; } },
    about: {
      model: [
        'Heat from the flame lifts electrons in the metal atoms to higher energy levels. When they fall back, each drop releases a photon whose energy equals the gap: E = hν = hc/λ.',
        'Because each element has its own energy levels, each gives its own set of wavelengths: a line spectrum. The flame color is what your eye makes of all those lines together.',
        'It is the metal that sets the color. The chloride part is the same in every sample.',
        'Sodium’s yellow line is so bright that a trace of sodium hides other elements. Cobalt-blue glass absorbs the yellow, so potassium’s violet and deep-red light can be seen.',
        'Wavelengths are measured values for the main visible lines and bands of each flame.'
      ],
      limits: [
        'Colors on a screen only approximate real flame colors, and relative brightness is rough.',
        'Several of these flames get much of their color from short-lived molecules such as CaOH, SrOH and CuCl, which give bands, not sharp atomic lines. They are drawn as lines here.',
        'Only the main lines between 380 and 800 nm are shown. Real spectra contain many more.',
        'Light beyond about 700 nm is barely visible to the eye, so potassium’s strongest lines add little to what you see without the glass.'
      ],
      tryThis: [
        'Rank lithium, sodium and cesium by the energy of their brightest photon. Which color has the most energy?',
        'Strontium and lithium both look red. How does the spectrum tell them apart?',
        'Burn the mixture of NaCl and KCl. Can you tell potassium is there? Now use the cobalt glass.',
        'Press New unknown and identify it from the flame and the spectrum. Then reveal it.',
        'For the sodium line, calculate the frequency and the energy of one photon. Check with the numbers shown.',
        'Why do fireworks makers use strontium, barium and copper compounds?'
      ]
    },
    init: function (sim) { var st = sim.state; st.t = 0; st.unk = KEYS[Math.floor(Math.random() * KEYS.length)]; st.reveal = false; },
    step: function (sim, dt) { sim.state.t += dt; },
    draw: function (sim, ctx) {
      var st = sim.state, ks = current(sim), k = sim.get('salt'), glass = sim.get('glass'), col = flameRGB(sim), t = st.t, i;
      // dark lab background behind the flame
      ctx.fillStyle = glass ? '#0c1030' : '#1b1f27'; D.roundRect(ctx, 20, 20, 300, 460, 10); ctx.fill();
      // burner
      ctx.fillStyle = '#8a9099'; ctx.fillRect(155, 330, 30, 120); ctx.fillStyle = '#5f666e'; ctx.fillRect(125, 450, 90, 14);
      // flame
      var fx = 170, fy = 330, h = 190 + Math.sin(t * 9) * 6 + Math.sin(t * 23) * 3, w = 44 + Math.sin(t * 7) * 3, base = glass ? [30, 40, 120] : [70, 110, 230], fc = col || base;
      function tear(hh, ww, rgb, a) { ctx.beginPath(); ctx.moveTo(fx - ww / 2, fy); ctx.bezierCurveTo(fx - ww, fy - hh * 0.45, fx - ww * 0.2, fy - hh * 0.8, fx + Math.sin(t * 5) * 4, fy - hh); ctx.bezierCurveTo(fx + ww * 0.2, fy - hh * 0.8, fx + ww, fy - hh * 0.45, fx + ww / 2, fy); ctx.closePath(); ctx.fillStyle = 'rgba(' + rgb.join(',') + ',' + a + ')'; ctx.fill(); }
      tear(h * 1.12, w * 1.5, fc, 0.25); tear(h, w, fc, 0.85); tear(h * 0.45, w * 0.5, glass ? [20, 30, 90] : [120, 170, 255], 0.9);
      // wire loop
      ctx.strokeStyle = '#c9ced4'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(310, 250); ctx.lineTo(190, 250); ctx.stroke(); ctx.beginPath(); ctx.arc(183, 250, 7, 0, 6.3); ctx.stroke();
      D.text(ctx, glass ? 'seen through cobalt-blue glass' : 'burner flame', 170, 44, { size: 12.5, align: 'center', color: '#c9ced4' });
      // text
      var x = 350, known = k !== 'unk' || st.reveal, m = ks.length ? MET[ks[0]] : null;
      D.text(ctx, !ks.length ? 'Clean wire: the plain burner flame' : (k === 'mix' ? 'NaCl + KCl mixture' : (known ? m.salt + ': ' + m.n : 'Unknown salt')), x, 44, { size: 18, bold: true });
      D.text(ctx, !ks.length ? 'Always clean the wire until the flame shows no color.' : (glass ? 'Through the glass the yellow and green light is absorbed.' : 'Flame color: ' + (k === 'mix' ? 'yellow-orange. Sodium’s light hides the potassium.' : m.name)), x, 68, { size: 14 });
      // spectrum
      var sx = x, sw = 420, sy = 110, sh = 70, w0 = 380, w1 = 800; D.text(ctx, 'Spectrum of the light' + (glass ? ' that gets through the glass' : ''), sx, sy - 10, { size: 13.5, bold: true });
      ctx.fillStyle = '#05070a'; ctx.fillRect(sx, sy, sw, sh);
      ks.forEach(function (q) { MET[q].lines.forEach(function (L) { var c = wl2rgb(L[0]), a = L[1] * (glass ? glassT(L[0]) : 1), px = sx + (L[0] - w0) / (w1 - w0) * sw; if (a < 0.03) return;
        ctx.fillStyle = 'rgba(' + c.join(',') + ',' + Math.min(1, 0.35 + a).toFixed(2) + ')'; ctx.fillRect(px - 1.5 - a, sy, 3 + 2 * a, sh);
        if (sim.get('names')) { ctx.save(); ctx.translate(px + 4, sy + sh + 8); ctx.rotate(Math.PI / 4); D.text(ctx, L[0] + '', 0, 8, { size: 11 }); ctx.restore(); } }); });
      for (i = 400; i <= 800; i += 50) { var tx = sx + (i - w0) / (w1 - w0) * sw; ctx.strokeStyle = '#7b8794'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(tx, sy - 4); ctx.lineTo(tx, sy); ctx.stroke(); D.text(ctx, String(i), tx, sy + sh + 50, { size: 11, align: 'center', color: '#51606f' }); }
      for (i = 0; i < sw; i += 2) { var cc = wl2rgb(w0 + (w1 - w0) * i / sw); ctx.fillStyle = 'rgb(' + cc.join(',') + ')'; ctx.fillRect(sx + i, sy + sh + 56, 2, 8); }
      D.text(ctx, 'wavelength (nm)      violet ← higher energy            lower energy → red', sx, sy + sh + 82, { size: 11.5, color: '#51606f' });
      // photon math for the brightest line
      var y = 300; function line(s, o) { o = o || {}; D.text(ctx, s, x, y, { size: o.size || 14, bold: o.bold, color: o.color || '#16202b' }); y += o.gap || 24; }
      if (m) { var L0 = (k === 'mix' ? MET.Na : m).lines[0][0], f = 2.998e8 / (L0 * 1e-9), E = 6.626e-34 * f;
        line('Brightest line: ' + L0 + ' nm', { bold: true });
        line('ν = c ÷ λ = 2.998 × 10^8 m/s ÷ ' + L0 + ' × 10^−9 m = ' + (f / 1e14).toFixed(2) + ' × 10^14 Hz');
        line('E = hν = 6.626 × 10^−34 J·s × ν = ' + (E / 1e-19).toFixed(2) + ' × 10^−19 J per photon');
        line('That is ' + (E * 6.022e23 / 1000).toFixed(0) + ' kJ per mole of photons.', { size: 13, color: '#51606f', gap: 19 }); line('It equals the energy gap the electron fell through.', { size: 13, color: '#51606f' });
        if (k === 'unk' && !st.reveal) line('Which element is it? Compare the flame and the lines with the known salts.', { bold: true, color: C.blue, gap: 30 });
        else if (L0 > 700) line('This line is at the edge of what the eye can see, so the fainter violet line colors the flame.', { size: 13, color: '#51606f' }); }
      else line('No metal ions, no colored lines.', { color: '#51606f' });
    }
  });
})();
