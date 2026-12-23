// TITLE: Beer's Law and the Spectrophotometer
// Light of one wavelength passes through a colored solution. The detector compares light out with light in.
(function () {
  'use strict';
  var C = SimKit.colors, D = SimKit.draw;

  // Molar absorptivity at the peak (L/(mol cm)) and peak wavelength are published values (food dyes: FDA-certified
  // dye data widely used in teaching labs; permanganate and copper(II) are approximate textbook values).
  // Band shapes are smooth approximations built from bell curves: {center nm, width nm, relative height}.
  var SOLUTES = {
    blue: { label: 'Blue food dye (Blue 1)', short: 'Blue 1', eps: 130000, peak: 630, unit: 'µmol/L', per: 1e-6, max: 12, step: 0.5, dec: 1,
      bands: [[630, 20, 1], [585, 24, 0.28], [410, 22, 0.08]] },
    red: { label: 'Red food dye (Red 40)', short: 'Red 40', eps: 25900, peak: 504, unit: 'µmol/L', per: 1e-6, max: 60, step: 2, dec: 0,
      bands: [[504, 36, 1], [420, 30, 0.12]] },
    yellow: { label: 'Yellow food dye (Yellow 5)', short: 'Yellow 5', eps: 27300, peak: 427, unit: 'µmol/L', per: 1e-6, max: 60, step: 2, dec: 0,
      bands: [[427, 38, 1]] },
    kmno4: { label: 'Potassium permanganate, KMnO₄', short: 'KMnO₄', eps: 2400, peak: 525, unit: 'mmol/L', per: 1e-3, max: 0.6, step: 0.02, dec: 2,
      bands: [[525, 9, 1], [545, 9, 0.93], [507, 9, 0.72], [490, 10, 0.42], [566, 10, 0.4], [530, 45, 0.25]] },
    cuso4: { label: 'Copper(II) sulfate, CuSO₄', short: 'CuSO₄', eps: 12, peak: 810, unit: 'mol/L', per: 1, max: 0.12, step: 0.005, dec: 3,
      bands: [[810, 95, 1]] }
  };
  function shape(s, wl) { var t = 0; for (var i = 0; i < s.bands.length; i++) { var b = s.bands[i], z = (wl - b[0]) / b[1]; t += b[2] * Math.exp(-0.5 * z * z); } return t; }
  function epsAt(s, wl) { if (!s.norm) s.norm = shape(s, s.peak); return s.eps * shape(s, wl) / s.norm; }

  // Approximate screen color for a wavelength of visible light.
  function wlRGB(wl) {
    var r = 0, g = 0, b = 0, f;
    if (wl >= 380 && wl < 440) { r = (440 - wl) / 60; b = 1; } else if (wl < 490) { g = (wl - 440) / 50; b = 1; }
    else if (wl < 510) { g = 1; b = (510 - wl) / 20; } else if (wl < 580) { r = (wl - 510) / 70; g = 1; }
    else if (wl < 645) { r = 1; g = (645 - wl) / 65; } else if (wl <= 780) { r = 1; }
    f = wl < 380 ? 0 : wl < 420 ? 0.3 + 0.7 * (wl - 380) / 40 : wl <= 700 ? 1 : wl <= 780 ? 0.3 + 0.7 * (780 - wl) / 80 : 0;
    return [r * f, g * f, b * f];
  }
  function css(c, a) { return 'rgba(' + Math.round(255 * Math.pow(c[0], 0.8)) + ',' + Math.round(255 * Math.pow(c[1], 0.8)) + ',' + Math.round(255 * Math.pow(c[2], 0.8)) + ',' + (a === undefined ? 1 : a) + ')'; }
  function colorName(wl) { return wl < 380 ? 'ultraviolet' : wl < 450 ? 'violet' : wl < 495 ? 'blue' : wl < 570 ? 'green' : wl < 590 ? 'yellow' : wl < 620 ? 'orange' : wl <= 750 ? 'red' : 'infrared (invisible)'; }
  // Color the eye sees when white light passes through the sample: add up what gets through.
  function solutionColor(s, conc, b) {
    var sum = [0, 0, 0], white = [0, 0, 0];
    for (var wl = 400; wl <= 700; wl += 10) { var c = wlRGB(wl), T = Math.pow(10, -epsAt(s, wl) * conc * b); for (var k = 0; k < 3; k++) { sum[k] += c[k] * T; white[k] += c[k]; } }
    return [sum[0] / white[0], sum[1] / white[1], sum[2] / white[2]];
  }

  function sol(sim) { return SOLUTES[sim.get('solute')]; }
  function concM(sim) { var st = sim.state; return (st.mystery !== null ? st.mystery : sim.get('c')) * sol(sim).per; }   // mol/L
  function path(sim) { return Number(sim.get('b')); }
  function absorbance(sim) { return epsAt(sol(sim), sim.get('wl')) * concM(sim) * path(sim); }

  // one unknown concentration per solute per page load, so switching solutes and back does not draw a new one
  function mysteryFor(sim) { var s = sol(sim); return SimKit.once('beer:' + sim.get('solute'), function () { return Math.round((0.2 + 0.7 * Math.random()) * s.max / s.step) * s.step; }); }
  function setup(sim) {
    var s = sol(sim), st = sim.state;
    sim.setControl('c', { min: 0, max: s.max, step: s.step, value: Math.round(s.max * 0.5 / s.step) * s.step });
    sim.set('wl', Math.min(850, s.peak));
    st.mystery = sim.get('mystery') ? mysteryFor(sim) : null;
    sim.show('c', st.mystery === null); sim.show('reveal', st.mystery !== null); st.revealed = false;
    sim.graph('cal').setLabels({ x: 'Concentration (' + s.unit + ')' });
    sim.clearRows();
  }
  function replot(sim) { sim.graph('cal').set('pts', sim.rows.filter(function (r) { return typeof r.c === 'number'; }).map(function (r) { return [r.c, r.A]; })); }

  SimKit.create({
    title: 'Beer’s Law and the Spectrophotometer',
    tagline: 'Shine colored light through a solution. How much gets through?',
    tryFirst: 'Drag the wavelength slider across the colors and watch the absorbance.',
    clock: false, transport: false,
    controls: [
      { id: 'solute', type: 'select', label: 'Solution', value: 'blue', options: Object.keys(SOLUTES).map(function (k) { return { value: k, label: SOLUTES[k].label }; }) },
      { id: 'c', type: 'slider', label: 'Concentration', min: 0, max: 12, step: 0.5, value: 6, format: function (v, sim) { var s = SOLUTES[sim.values.solute || 'blue']; return v.toFixed(s.dec) + ' ' + s.unit; } },
      { more: true, id: 'mystery', type: 'toggle', label: 'Unknown sample (hide the concentration)', value: false, hint: 'Switch it off to go back to your own concentration and make standards.' },
      { more: true, id: 'reveal', type: 'button', label: 'Reveal the unknown', onClick: function (sim) { var st = sim.state, s = sol(sim); if (st.mystery === null) return; if (!st.revealed) sim.log('Unknown concentration revealed.', 'info'); st.revealed = true; sim.message('The unknown is ' + st.mystery.toFixed(s.dec) + ' ' + s.unit + '.'); } },
      { id: 'wl', type: 'slider', label: 'Wavelength of the light', min: 380, max: 850, step: 5, value: 630, format: function (v) { return v + ' nm  (' + colorName(v) + ')'; } },
      { more: true, id: 'b', type: 'select', label: 'Width of the cuvette (path length)', value: '1', options: [{ value: '0.5', label: '0.50 cm' }, { value: '1', label: '1.00 cm' }, { value: '2', label: '2.00 cm' }] },
      { type: 'button', label: 'Go to the wavelength absorbed most', onClick: function (sim) { sim.set('wl', Math.min(850, sol(sim).peak)); } }
    ],
    readouts: [
      { id: 'A', label: 'Absorbance', unit: '', fixed: 3 },
      { id: 'T', label: 'Light transmitted', unit: '%', fixed: 1 },
      { id: 'wl', label: 'Wavelength', unit: 'nm', fixed: 0 },
      { id: 'c', label: 'Concentration', unit: '', sig: 3 }
    ],
    graphs: [
      { id: 'spec', title: 'Absorbance spectrum of this sample', xLabel: 'Wavelength (nm)', yLabel: 'Absorbance', xMin: 380, xMax: 850, yMin: 0, yMaxAtLeast: 1, legend: false,
        series: [{ id: 's', label: 'Absorbance', color: C.black }] },
      { id: 'cal', title: 'Absorbance against concentration', xLabel: 'Concentration', yLabel: 'Absorbance', fit: 'pts', legend: false,
        series: [{ id: 'pts', label: 'Recorded', color: C.blue, style: 'points' }] }
    ],
    table: {
      title: 'Data table',
      columns: [
        { id: 'c', label: 'Concentration', sig: 3 }, { id: 'unit', label: 'Unit' }, { id: 'wl', label: 'Wavelength', unit: 'nm', fixed: 0 },
        { id: 'b', label: 'Path', unit: 'cm', fixed: 2 }, { id: 'T', label: 'Transmitted', unit: '%', fixed: 1 }, { id: 'A', label: 'Absorbance', fixed: 3, sig: 4 }],
      record: function (sim) {
        var A = absorbance(sim), st = sim.state;
        return { c: st.mystery !== null ? 'unknown' : sim.get('c'), unit: sol(sim).unit, wl: sim.get('wl'), b: path(sim), T: 100 * Math.pow(10, -A), A: A };
      },
      onChange: replot
    },
    about: {
      model: [
        'A lamp gives white light. The instrument selects one wavelength and sends it through the sample. The detector reports the share of light that gets through (percent transmitted).',
        'Absorbance is worked out from that share: A = −log(fraction transmitted). The model then follows Beer’s law, A = ε × b × c, where ε depends on the substance and the wavelength, b is the path length and c is the concentration.',
        'The peak wavelength and the absorbing strength (ε) of each substance are real values: Blue 1 at 630 nm (130 000), Red 40 at 504 nm (25 900), Yellow 5 at 427 nm (27 300), permanganate at 525 nm (about 2400) and copper(II) at about 810 nm (about 12), all in L/(mol·cm).',
        'The color of the liquid in the cuvette is calculated from the wavelengths that pass through it.'
      ],
      limits: [
        'The shapes of the absorbance curves are smooth approximations of the real spectra.',
        'This instrument is perfect. A real one becomes unreliable above an absorbance of about 1.5 to 2, because too little light reaches the detector, and Beer’s law itself bends at high concentrations.',
        'There is no blank to run, no fingerprints on the cuvette and no drift. In the real lab those matter.',
        'Copper(II) absorbs most strongly just beyond the red end of the visible spectrum, which is why its solutions look pale blue.'
      ],
      tryThis: [
        'Pick a dye. Sweep the wavelength slider. Which color of light is absorbed most, and how does that relate to the color you see?',
        'At the most-absorbed wavelength, record absorbance for five or six concentrations. Graph them and turn on the best-fit line. What does the slope stand for?',
        'Double the path length. What happens to the absorbance? To the percent transmitted?',
        'Repeat the concentration series at a wavelength away from the peak. Is the graph still a straight line? Why is the peak the better choice?',
        'Turn on the unknown sample, measure its absorbance, and use your line to find its concentration.'
      ]
    },
    footer: 'A model, not a measurement. Runs on this computer only. Nothing is sent anywhere.',

    init: function (sim) { setup(sim); },
    onControl: function (sim, id, v) {
      if (id === 'solute') { setup(sim); replot(sim); }
      else if (id === 'mystery') {
        var st = sim.state;
        st.mystery = v ? mysteryFor(sim) : null;   // the same unknown for this solute all session; switching it off never gives the answer away
        st.revealed = false; sim.message(''); sim.show('c', !v); sim.show('reveal', !!v);
      }
    },

    update: function (sim) {
      var s = sol(sim), A = absorbance(sim), st = sim.state, pts = [];
      sim.readout('A', A); sim.readout('T', 100 * Math.pow(10, -A)); sim.readout('wl', sim.get('wl'));
      sim.readoutLabel('c', 'Concentration', st.mystery !== null && !st.revealed ? '' : s.unit); sim.readout('c', st.mystery !== null ? (st.revealed ? st.mystery : 'unknown') : sim.get('c'));
      for (var wl = 380; wl <= 850; wl += 2) pts.push([wl, epsAt(s, wl) * concM(sim) * path(sim)]);
      var g = sim.graph('spec'); g.set('s', pts); g.setMarkers([{ x: sim.get('wl'), label: sim.get('wl') + ' nm', color: C.red }]);
    },

    draw: function (sim, ctx) {
      var s = sol(sim), wl = sim.get('wl'), b = path(sim), A = absorbance(sim), T = Math.pow(10, -A), i;
      var beam = wlRGB(wl), visible = beam[0] + beam[1] + beam[2] > 0.02, bc = visible ? beam : [0.45, 0.45, 0.45];
      var y = 215, lampX = 70, monoX = 190, cuvX = 430, cw = 44 * b + 16, detX = 640;
      // lamp
      ctx.fillStyle = '#fff6c8'; ctx.strokeStyle = '#16202b'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(lampX, y, 26, 0, 6.2832); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = '#e0b100'; ctx.lineWidth = 2; for (i = 0; i < 8; i++) { var a = i * Math.PI / 4; ctx.beginPath(); ctx.moveTo(lampX + 31 * Math.cos(a), y + 31 * Math.sin(a)); ctx.lineTo(lampX + 40 * Math.cos(a), y + 40 * Math.sin(a)); ctx.stroke(); }
      D.text(ctx, 'Lamp', lampX, y + 68, { size: 15, align: 'center' }); D.text(ctx, 'white light', lampX, y + 86, { size: 13, align: 'center', color: '#51606f' });
      // white beam to the wavelength selector (drawn as stacked colors)
      var bands = ['#7b3fe4', '#2f6fe0', '#22a95a', '#e6c21a', '#e8842a', '#d83a2e'];
      for (i = 0; i < 6; i++) { ctx.fillStyle = bands[i]; ctx.globalAlpha = 0.55; ctx.fillRect(lampX + 28, y - 15 + i * 5, monoX - lampX - 28, 5); } ctx.globalAlpha = 1;
      // wavelength selector
      ctx.fillStyle = '#eef1f5'; ctx.strokeStyle = '#16202b'; ctx.lineWidth = 1.5; D.roundRect(ctx, monoX, y - 55, 120, 110, 10); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#c9d6e6'; ctx.beginPath(); ctx.moveTo(monoX + 60, y - 34); ctx.lineTo(monoX + 92, y + 30); ctx.lineTo(monoX + 28, y + 30); ctx.closePath(); ctx.fill(); ctx.stroke();
      D.text(ctx, 'Wavelength selector', monoX + 60, y + 78, { size: 15, align: 'center' }); D.text(ctx, wl + ' nm, ' + colorName(wl), monoX + 60, y + 96, { size: 13, align: 'center', color: '#51606f' });
      // single-color beam into the cuvette
      ctx.fillStyle = css(bc, visible ? 0.95 : 0.5); ctx.fillRect(monoX + 120, y - 7, cuvX - monoX - 120, 14);
      // cuvette
      var sc = solutionColor(s, concM(sim), b);
      ctx.fillStyle = '#ffffff'; ctx.fillRect(cuvX, y - 70, cw, 130);
      ctx.fillStyle = 'rgb(' + Math.round(255 * sc[0]) + ',' + Math.round(255 * sc[1]) + ',' + Math.round(255 * sc[2]) + ')'; ctx.fillRect(cuvX, y - 52, cw, 112);
      // the beam fades as it crosses the liquid
      for (i = 0; i < cw; i++) { ctx.fillStyle = css(bc, (visible ? 0.9 : 0.45) * Math.pow(T, i / cw)); ctx.fillRect(cuvX + i, y - 7, 1.2, 14); }
      ctx.strokeStyle = '#16202b'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(cuvX, y - 74); ctx.lineTo(cuvX, y + 60); ctx.lineTo(cuvX + cw, y + 60); ctx.lineTo(cuvX + cw, y - 74); ctx.stroke();
      D.text(ctx, 'Sample: ' + s.short, cuvX + cw / 2, y + 86, { size: 15, align: 'center' });
      ctx.strokeStyle = '#51606f'; ctx.fillStyle = '#51606f'; ctx.lineWidth = 1.5; D.arrow(ctx, cuvX + cw / 2, y - 92, cuvX, y - 92, 7); D.arrow(ctx, cuvX + cw / 2, y - 92, cuvX + cw, y - 92, 7);
      D.text(ctx, b.toFixed(2) + ' cm', cuvX + cw / 2, y - 100, { size: 13, align: 'center', color: '#51606f' });
      // beam out
      ctx.fillStyle = css(bc, (visible ? 0.95 : 0.5) * T); ctx.fillRect(cuvX + cw, y - 7, detX - cuvX - cw, 14);
      ctx.strokeStyle = '#c9d1da'; ctx.lineWidth = 1; ctx.strokeRect(cuvX + cw, y - 7.5, detX - cuvX - cw, 15);
      // detector
      ctx.fillStyle = '#16202b'; D.roundRect(ctx, detX, y - 55, 130, 110, 10); ctx.fill();
      D.text(ctx, SimKit.fixed(100 * T, 1) + ' %', detX + 65, y - 8, { size: 26, bold: true, color: '#9fe870', align: 'center' });
      D.text(ctx, 'A = ' + SimKit.fixed(A, 3), detX + 65, y + 28, { size: 20, bold: true, color: '#9fe870', align: 'center' });
      D.text(ctx, 'Detector', detX + 65, y + 78, { size: 15, align: 'center' }); D.text(ctx, 'light out ÷ light in', detX + 65, y + 96, { size: 13, align: 'center', color: '#51606f' });
      // spectrum strip with a pointer at the chosen wavelength
      var sx = 60, sw = 680, sy = 400;
      for (i = 0; i < sw; i++) { var w = 380 + (850 - 380) * i / sw, c = wlRGB(w); ctx.fillStyle = c[0] + c[1] + c[2] > 0.02 ? css(c) : '#2a2f36'; ctx.fillRect(sx + i, sy, 1.5, 26); }
      ctx.strokeStyle = '#16202b'; ctx.lineWidth = 1; ctx.strokeRect(sx + 0.5, sy + 0.5, sw, 26);
      var px = sx + (wl - 380) / 470 * sw; ctx.fillStyle = '#16202b'; ctx.beginPath(); ctx.moveTo(px, sy - 2); ctx.lineTo(px - 8, sy - 14); ctx.lineTo(px + 8, sy - 14); ctx.closePath(); ctx.fill();
      for (i = 400; i <= 850; i += 50) D.text(ctx, String(i), sx + (i - 380) / 470 * sw, sy + 44, { size: 13, align: 'center', color: '#51606f' });
      D.text(ctx, 'nm', sx + sw + 22, sy + 44, { size: 13, color: '#51606f' });
      if (!visible) D.text(ctx, 'This light is invisible to the eye. The beam is drawn in gray.', 400, 40, { size: 14, align: 'center', color: '#51606f' });
    }
  });
})();
