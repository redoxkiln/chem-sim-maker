// TITLE: Electrolysis and Electroplating
// A power supply forces a reaction to run. Choose the metal ion, the current and the time, and follow charge to moles of electrons to mass (Faraday's law).
(function () {
  'use strict';
  var C = SimKit.colors, D = SimKit.draw, F = 96485;
  var SUPS = { 1: '⁺', 2: '²⁺', 3: '³⁺' };
  var ION = {
    Cu: { z: 2, M: 63.55, col: '#c7773a', sol: 'rgb(150,195,240)', n: 'copper' }, Ag: { z: 1, M: 107.87, col: '#e3e6e9', sol: 'rgb(228,234,240)', n: 'silver' }, Ni: { z: 2, M: 58.69, col: '#a8a9a0', sol: 'rgb(170,220,180)', n: 'nickel' },
    Zn: { z: 2, M: 65.38, col: '#9aa3ad', sol: 'rgb(228,234,240)', n: 'zinc' }, Cr: { z: 3, M: 52.00, col: '#cfd6dd', sol: 'rgb(150,190,170)', n: 'chromium' }, Au: { z: 3, M: 196.97, col: '#d9a520', sol: 'rgb(240,228,170)', n: 'gold' },
    H2O: { water: true, n: 'water' }
  };
  function sg(x, n) { return SimKit.fmt(x, n || 3); }
  SimKit.create({
    title: 'Electrolysis and Electroplating',
    tagline: 'Push a current through a solution and plate out metal.',
    tryFirst: [{ label: 'Plate copper', set: { ion: 'Cu' }, play: true }],
    dt: 1 / 60, runAgain: true, autoplay: false,
    clock: function (sim) { var t = sim.state.t; return 'Time: ' + Math.floor(t / 60) + ' min ' + Math.floor(t % 60) + ' s'; },
    controls: [
      { id: 'ion', type: 'select', label: 'Solution', value: 'Cu', options: Object.keys(ION).map(function (k) { return { value: k, label: ION[k].water ? 'Water with a little acid (makes H₂ and O₂)' : k + SUPS[ION[k].z] + ' solution (' + ION[k].n + ' plating)' }; }) },
      { id: 'I', type: 'slider', label: 'Current', min: 0.1, max: 10, step: 0.1, value: 2, unit: 'A' },
      { id: 'steps', type: 'toggle', label: 'Show the worked steps', value: true, hint: 'Turn off to practice with the current and the time.' }
    ],
    readouts: [{ id: 'q', label: 'Charge passed', unit: 'C', sig: 3 }, { id: 'ne', label: 'Electrons', unit: 'mol', sig: 3 }, { id: 'm', label: 'Metal plated', unit: 'g', sig: 3 }],
    graphs: [{ id: 'm', title: 'Product against time', xLabel: 'Time (min)', yLabel: 'Mass plated (g)', yMin: 0, xMaxAtLeast: 10, height: 200, series: [{ id: 'm', label: 'Product', color: C.blue }] }],
    table: { title: 'Data table', columns: [{ id: 'what', label: 'Solution' }, { id: 'I', label: 'Current', unit: 'A', fixed: 1 }, { id: 't', label: 'Time', unit: 's', fixed: 0 }, { id: 'p', label: 'Product' }],
      record: function (sim) { var k = sim.get('ion'), io = ION[k], t = sim.state.t, ne = sim.get('I') * t / F; return { what: k === 'H2O' ? 'water' : k + SUPS[io.z], I: sim.get('I'), t: t, p: sim.get('steps') ? (io.water ? sg(ne / 2 * 24.47 * 1000) + ' mL H₂, ' + sg(ne / 4 * 24.47 * 1000) + ' mL O₂' : sg(ne / io.z * io.M) + ' g ' + k) : 'you calculate' }; } },
    about: {
      model: [
        'In an electrolytic cell a power supply pushes electrons onto the cathode. Reduction still happens at the cathode and oxidation at the anode, but now the cathode is the negative electrode.',
        'Charge = current × time (1 A = 1 C/s). Moles of electrons = charge ÷ 96,485 C/mol (the Faraday constant).',
        'Moles of metal = moles of electrons ÷ the charge on the ion. Mass = moles × molar mass.',
        'In plating, the anode is the same metal. It dissolves as fast as the cathode gains, so the solution stays the same.',
        'Water: 2 H₂O → 2 H₂ + O₂. Hydrogen forms at the cathode (2 electrons each) and oxygen at the anode (4 electrons each), so the volume of H₂ is twice that of O₂. Gas volumes are at 25 °C and 1 atm (24.47 L/mol).'
      ],
      limits: [
        'Every electron is assumed to do the intended reaction. Real plating loses some current to side reactions such as making hydrogen.',
        'Real plating quality depends on voltage, additives and stirring. None of that is modeled.',
        'The clock runs 60 times faster than real time so that a ten-minute run takes ten seconds.'
      ],
      tryThis: [
        'Plate copper at 2.0 A for 10 minutes. How many grams? Check with the worked steps.',
        'Same current, same time: silver, copper and gold. Why are the moles of metal different?',
        'Double the current. What happens to the mass plated in the same time?',
        'How long must 5.0 A run to plate 1.00 g of chromium?',
        'For water, compare the gas volumes at the two electrodes. Where does the 2 to 1 ratio come from?',
        'Compare with the Galvanic Cells sim: which electrode is negative in each kind of cell, and why?'
      ]
    },
    init: function (sim) { var st = sim.state, w = sim.get('ion') === 'H2O'; st.t = 0; st.acc = 0; st.pts = [[0, 0]]; sim.graph('m').set('m', [[0, 0]]); sim.graph('m').setLabels({ y: w ? 'H₂ gas (mL)' : 'Mass plated (g)' }); sim.readoutLabel('m', w ? 'H₂ gas made' : 'Metal plated', w ? 'mL' : 'g'); sim.message('Press Play to switch on the power supply.'); },
    onControl: function (sim, id) { if (id === 'ion') sim.reset(true); if (id === 'steps') sim.graph('m').set('m', sim.get('steps') ? sim.state.pts : []); },
    step: function (sim, dt) { var st = sim.state; st.t += dt * 60; st.acc += dt; if (st.t > 1) sim.message('');
      if (st.acc > 0.2) { st.acc = 0; var io = ION[sim.get('ion')], ne = sim.get('I') * st.t / F; st.pts.push([st.t / 60, io.water ? ne / 2 * 24470 : ne / io.z * io.M]); if (sim.get('steps')) sim.graph('m').set('m', st.pts); } },
    update: function (sim) { var st = sim.state, io = ION[sim.get('ion')], q = sim.get('I') * st.t, ne = q / F, show = sim.get('steps'); sim.readout('q', show ? q : NaN); sim.readout('ne', show ? ne : NaN); sim.readout('m', show ? (io.water ? ne / 2 * 24470 : ne / io.z * io.M) : NaN); },
    draw: function (sim, ctx) {
      var st = sim.state, k = sim.get('ion'), io = ION[k], I = sim.get('I'), t = st.t, q = I * t, ne = q / F, show = sim.get('steps'), on = t > 0, i;
      // tank
      var bx = 40, bw = 300, bt = 170, bb = 360; ctx.fillStyle = io.water ? 'rgb(225,236,245)' : io.sol; ctx.fillRect(bx + 2, bt + 26, bw - 4, bb - bt - 28);
      ctx.strokeStyle = '#51606f'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(bx, bt); ctx.lineTo(bx, bb); ctx.lineTo(bx + bw, bb); ctx.lineTo(bx + bw, bt); ctx.stroke();
      var m = io.water ? 0 : ne / io.z * io.M, grow = Math.min(22, m * 4), ax = bx + 60, cx = bx + bw - 60 - 30;
      // anode (left, +) and cathode (right, -)
      ctx.fillStyle = io.water ? '#5a6068' : io.col; ctx.fillRect(ax + Math.min(10, grow / 2), 120, 30 - Math.min(20, grow), 210); ctx.strokeStyle = '#3d4650'; ctx.lineWidth = 1; ctx.strokeRect(ax + Math.min(10, grow / 2), 120, 30 - Math.min(20, grow), 210);
      ctx.fillStyle = io.water ? '#5a6068' : '#8a9099'; ctx.fillRect(cx, 120, 30, 210); if (!io.water && grow > 0) { ctx.fillStyle = io.col; ctx.fillRect(cx - grow / 2, 200, 30 + grow, 130); } ctx.strokeRect(cx, 120, 30, 210);
      if (io.water && on) { for (i = 0; i < 14; i++) { var ph = (t / 40 + i * 0.37) % 1; ctx.beginPath(); ctx.arc(cx + 15 + Math.sin(i * 7) * 16, 330 - ph * 130, 3 + (i % 3), 0, 6.3); ctx.strokeStyle = '#7b8794'; ctx.stroke(); if (i % 2 === 0) { ctx.beginPath(); ctx.arc(ax + 15 + Math.sin(i * 5) * 14, 330 - ph * 130, 3 + (i % 3), 0, 6.3); ctx.stroke(); } } }
      // power supply and wires
      ctx.strokeStyle = '#16202b'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(ax + 15, 120); ctx.lineTo(ax + 15, 50); ctx.lineTo(cx + 15, 50); ctx.lineTo(cx + 15, 120); ctx.stroke();
      ctx.fillStyle = '#ffffff'; D.roundRect(ctx, 140, 26, 100, 48, 8); ctx.fill(); ctx.stroke(); D.text(ctx, 'power supply', 190, 44, { size: 11.5, align: 'center', color: '#51606f' }); D.text(ctx, I.toFixed(1) + ' A', 190, 64, { size: 16, bold: true, align: 'center' });
      D.text(ctx, '+', 132, 44, { size: 16, bold: true, align: 'right', color: C.red }); D.text(ctx, '−', 250, 44, { size: 16, bold: true, color: C.blue });
      if (on) { for (i = 0; i < 4; i++) { var u = ((t / 60 * 0.6 + i / 4) % 1), px = ax + 15 + (cx - ax) * u; if (px > 135 && px < 245) continue; ctx.beginPath(); ctx.arc(px, 50, 5, 0, 6.3); ctx.fillStyle = '#E69F00'; ctx.fill(); } D.text(ctx, 'e⁻ →', 290, 40, { size: 13, bold: true, color: '#9a6a00' }); }
      D.text(ctx, 'ANODE (+)', ax + 15, bb + 22, { size: 14, bold: true, align: 'center', color: C.red }); D.text(ctx, 'oxidation', ax + 15, bb + 40, { size: 12, align: 'center', color: '#51606f' });
      D.text(ctx, 'CATHODE (−)', cx + 15, bb + 22, { size: 14, bold: true, align: 'center', color: C.blue }); D.text(ctx, 'reduction', cx + 15, bb + 40, { size: 12, align: 'center', color: '#51606f' });
      var ionS = io.water ? '' : k + SUPS[io.z];
      D.text(ctx, io.water ? '2 H₂O → O₂ + 4 H⁺ + 4 e⁻' : k + ' → ' + ionS + ' + ' + io.z + ' e⁻', ax + 15, bb + 62, { size: 12.5, align: 'center' }); D.text(ctx, io.water ? '2 H⁺ + 2 e⁻ → H₂' : ionS + ' + ' + io.z + ' e⁻ → ' + k, cx + 15, bb + 62, { size: 12.5, align: 'center' });
      D.text(ctx, io.water ? 'O₂ bubbles here, H₂ bubbles at the cathode.' : 'The anode slowly dissolves. The cathode gains a ' + io.n + ' coating.', bx, 470, { size: 12.5, color: '#51606f' });
      // worked steps
      var x = 390, y = 40; function line(s, o) { o = o || {}; D.text(ctx, s, x, y, { size: o.size || 14, bold: o.bold, color: o.color || '#16202b' }); y += o.gap || 25; }
      line(show ? 'Worked steps' : 'Your job', { bold: true, size: 16, gap: 30 });
      if (!show) { line('Current: ' + I.toFixed(1) + ' A      Time: ' + Math.round(t) + ' s'); line('1. Charge = current × time (in seconds).'); line('2. Moles of electrons = charge ÷ 96,485.'); line(io.water ? '3. Moles of H₂ = moles of electrons ÷ 2.' : '3. Moles of metal = moles of electrons ÷ ' + io.z + '.'); line(io.water ? '4. Volume = moles × 24.47 L/mol.' : '4. Mass = moles × ' + io.M.toFixed(2) + ' g/mol.'); return; }
      line('charge = current × time'); line('   = ' + I.toFixed(1) + ' A × ' + Math.round(t) + ' s = ' + sg(q) + ' C', { bold: true });
      line('moles of e⁻ = charge ÷ 96,485 C/mol', { gap: 25 }); line('   = ' + sg(ne) + ' mol e⁻', { bold: true });
      if (io.water) { line('H₂: 2 e⁻ each   →   ' + sg(ne / 2) + ' mol = ' + sg(ne / 2 * 24470) + ' mL', { bold: true, color: C.blue }); line('O₂: 4 e⁻ each   →   ' + sg(ne / 4) + ' mol = ' + sg(ne / 4 * 24470) + ' mL', { bold: true, color: C.red }); line('Twice as much H₂ as O₂, as in H₂O.', { size: 13, color: '#51606f' }); }
      else { line(ionS + ' + ' + io.z + ' e⁻ → ' + k + ':   ' + io.z + ' mol e⁻ per mol ' + k); line('moles of ' + k + ' = ' + sg(ne) + ' ÷ ' + io.z + ' = ' + sg(ne / io.z) + ' mol', { bold: true });
        line('mass = ' + sg(ne / io.z) + ' mol × ' + io.M.toFixed(2) + ' g/mol'); line('   = ' + sg(m) + ' g of ' + io.n, { bold: true, size: 16, color: C.blue }); }
      y += 10; line('amps × seconds → coulombs → mol e⁻ → mol product → grams', { size: 12.5, color: '#51606f' });
    }
  });
})();
