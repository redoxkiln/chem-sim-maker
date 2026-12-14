// TITLE: Gas Collected over Water
// A metal reacts with acid in a gas tube filled with water. Measure the hydrogen, correct for water vapor with Dalton's law, and find moles, molar volume or the gas constant.
(function () {
  'use strict';
  var C = SimKit.colors, D = SimKit.draw, R = 62.364; // L mmHg / (mol K)
  var VP = { 15: 12.8, 16: 13.6, 17: 14.5, 18: 15.5, 19: 16.5, 20: 17.5, 21: 18.7, 22: 19.8, 23: 21.1, 24: 22.4, 25: 23.8, 26: 25.2, 27: 26.7, 28: 28.3, 29: 30.0, 30: 31.8 }; // mmHg, measured
  var MET = { Mg: { M: 24.31, h: 1, eq: 'Mg(s) + 2 HCl(aq) → MgCl₂(aq) + H₂(g)' }, Zn: { M: 65.38, h: 1, eq: 'Zn(s) + 2 HCl(aq) → ZnCl₂(aq) + H₂(g)' }, Al: { M: 26.98, h: 1.5, eq: '2 Al(s) + 6 HCl(aq) → 2 AlCl₃(aq) + 3 H₂(g)' } };
  function f(x, n) { return SimKit.fmt(x, n || 3); }
  function calc(sim) { var m = MET[sim.get('metal')], mass = sim.get('mass'), T = sim.get('T'), P = sim.get('P'), n = mass / m.M * m.h, pw = VP[T], ph = P - pw, V = n * R * (T + 273.15) / ph * 1000; return { m: m, mass: mass, T: T, P: P, n: n, pw: pw, ph: ph, V: V, over: V > 100 }; }
  SimKit.create({
    title: 'Gas Collected over Water',
    tagline: 'Collect hydrogen over water, then subtract the water vapor.',
    tryFirst: [{ label: 'React the metal', play: true }],
    dt: 1 / 60, autoplay: false, resetKeepsControls: true, clock: false,
    controls: [
      { id: 'metal', type: 'select', label: 'Metal', value: 'Mg', options: Object.keys(MET).map(function (k) { return { value: k, label: k }; }) },
      { id: 'mass', type: 'slider', label: 'Mass of metal', min: 0.010, max: 0.200, step: 0.002, value: 0.040, format: function (v) { return v.toFixed(3) + ' g'; } },
      { id: 'T', type: 'slider', label: 'Temperature of the water and gas', min: 15, max: 30, step: 1, value: 22, unit: '°C' },
      { more: true, id: 'P', type: 'slider', label: 'Air pressure in the room', min: 735, max: 775, step: 1, value: 760, unit: 'mmHg' },
      { id: 'show', type: 'toggle', label: 'Show the worked steps', value: false }
    ],
    readouts: [{ id: 'V', label: 'Gas volume in the tube', unit: 'mL', fixed: 1 }, { id: 'pw', label: 'Water vapor pressure at this temperature', unit: 'mmHg', fixed: 1 }],
    table: { title: 'Data table', columns: [{ id: 'metal', label: 'Metal' }, { id: 'mass', label: 'Mass', unit: 'g', fixed: 3 }, { id: 'V', label: 'Gas volume', unit: 'mL', fixed: 1 }, { id: 'T', label: 'Temperature', unit: '°C', fixed: 0 }, { id: 'P', label: 'Room pressure', unit: 'mmHg', fixed: 0 }, { id: 'pw', label: 'Water vapor', unit: 'mmHg', fixed: 1 }],
      record: function (sim) { var c = calc(sim); if (sim.state.p < 1) { sim.message('Let the reaction finish first.'); return null; } return { metal: sim.get('metal'), mass: c.mass, V: Math.min(c.V, 100), T: c.T, P: c.P, pw: c.pw }; } },
    about: {
      model: [
        'The metal reacts completely with excess hydrochloric acid and the hydrogen is trapped above water in a gas tube.',
        'Dalton’s law: the trapped gas is a mixture. P(total) = P(hydrogen) + P(water vapor). With the water levels inside and outside the tube made equal, P(total) equals the room pressure.',
        'Water vapor pressure depends only on temperature. The values are measured ones.',
        'Then PV = nRT for the dry hydrogen, with T in kelvin and V in liters. R = 62.36 L·mmHg/(mol·K) = 0.08206 L·atm/(mol·K).',
        'Molar volume at STP uses the combined gas law to bring the dry gas to 273.15 K and 760 mmHg: 22.41 L/mol for an ideal gas.'
      ],
      limits: [
        'Hydrogen is treated as an ideal gas that does not dissolve in the water.',
        'The water levels are taken as already equalized. In a real tube you must raise or lower it, or correct for the height difference.',
        'The tube holds 100 mL. More gas than that is lost.',
        'The speed of the reaction is only for show.'
      ],
      tryThis: [
        'React 0.040 g of magnesium. How many moles of H₂ should form? Does the measured volume agree once you correct for water vapor?',
        'Skip the water vapor correction on purpose. Is your moles of gas too high or too low, and by what percent?',
        'Warm the water to 30 °C. Two things make the gas volume larger. What are they?',
        'Use your data to calculate R, as if you did not know it.',
        'Same mass of Mg, Zn and Al: which gives the most hydrogen? Explain with moles and the equations.'
      ]
    },
    init: function (sim) { sim.state.p = 0; sim.message('Press Play to tip the metal into the acid.'); },
    onControl: function (sim, id) { if (id !== 'show') sim.reset(true); },
    step: function (sim, dt) { var st = sim.state; if (st.p < 1) { st.p = Math.min(1, st.p + dt / 6); if (calc(sim).over && st.p * calc(sim).V > 100 && !st.overLogged) { st.overLogged = true; sim.log('Too much gas: the 100 mL tube filled and hydrogen bubbled out of the bottom into the trough (' + sim.get('mass').toFixed(3) + ' g ' + sim.get('metal') + ').'); } if (st.p >= 1) sim.message(calc(sim).over ? 'Too much gas: the tube overflowed and some hydrogen escaped. The reading stops at 100 mL.' : 'Reaction finished. Read the volume.'); else sim.message(''); } },
    update: function (sim) { var c = calc(sim); sim.readout('V', Math.min(100, c.V * sim.state.p)); sim.readout('pw', c.pw); },
    draw: function (sim, ctx) {
      var st = sim.state, c = calc(sim), V = Math.min(100, c.V * st.p), show = sim.get('show'), i;
      // trough and tube
      ctx.fillStyle = '#d7ecf7'; ctx.fillRect(40, 380, 250, 80); ctx.strokeStyle = '#51606f'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(40, 350); ctx.lineTo(40, 460); ctx.lineTo(290, 460); ctx.lineTo(290, 350); ctx.stroke();
      var tx = 140, tw = 44, top = 50, bot = 430, len = 330, gasH = len * V / 100;
      ctx.fillStyle = '#d7ecf7'; ctx.fillRect(tx, top, tw, bot - top); ctx.fillStyle = '#ffffff'; ctx.fillRect(tx, top, tw, gasH);
      ctx.strokeStyle = '#16202b'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(tx, bot); ctx.lineTo(tx, top); ctx.lineTo(tx + tw, top); ctx.lineTo(tx + tw, bot); ctx.stroke();
      for (i = 0; i <= 100; i += 5) { var yy = top + len * i / 100; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(tx + tw, yy); ctx.lineTo(tx + tw + (i % 10 === 0 ? 10 : 5), yy); ctx.stroke(); if (i % 20 === 0) D.text(ctx, String(i), tx + tw + 14, yy + 4, { size: 11 }); }
      D.text(ctx, 'mL', tx + tw + 14, top - 8, { size: 11, color: '#51606f' });
      if (st.p > 0 && st.p < 1) for (i = 0; i < 8; i++) { var ph = (st.p * 9 + i * 0.13) % 1; ctx.beginPath(); ctx.arc(tx + 8 + (i * 11) % 30, bot - 8 - ph * (bot - top - gasH - 10), 3, 0, 6.3); ctx.strokeStyle = '#51606f'; ctx.stroke(); }
      if (st.p < 1) { ctx.fillStyle = '#9aa3ad'; ctx.fillRect(tx + 14, bot - 8, 16 * (1 - st.p), 5); }
      if (V > 1) { D.text(ctx, 'H₂ + H₂O vapor', tx - 8, top + gasH / 2 + 4, { size: 12, align: 'right', color: '#51606f' }); D.text(ctx, V.toFixed(1) + ' mL', tx - 8, top + gasH / 2 + 22, { size: 14, bold: true, align: 'right' }); }
      D.text(ctx, c.T + ' °C', 250, 420, { size: 13, bold: true, align: 'center' }); D.text(ctx, 'room: ' + c.P + ' mmHg', 165, 482, { size: 12.5, align: 'center', color: '#51606f' });
      // steps
      var x = 330, y = 16; function line(t, o) { o = o || {}; y += o.gap || 24; D.text(ctx, t, x, y, { size: o.size || 14, bold: o.bold, color: o.color || '#16202b' }); }
      line(c.m.eq, { bold: true, size: 15.5 });
      if (st.p < 1) { line('Run the reaction, then read the gas volume.', { color: '#51606f', gap: 32 }); return; }
      if (c.over) line('The tube overflowed: hydrogen escaped, so the 100 mL reading is too small.', { color: C.red, bold: true, gap: 28 });
      if (!show) { line('1. P(H₂) = room pressure − water vapor pressure.', { gap: 34 }); line('2. Convert mL to L and °C to K.'); line('3. n = PV ÷ RT   (R = 62.36 L·mmHg/mol·K).'); line('4. Compare with the moles expected from the mass of metal.'); line('5. Molar volume at STP = V(STP) ÷ n.'); return; }
      var Tk = c.T + 273.15, Vl = Math.min(c.V, 100) / 1000, nexp = Vl * c.ph / (R * Tk), Vstp = Vl * (c.ph / 760) * (273.15 / Tk), nwrong = Vl * c.P / (R * Tk);
      line('Dalton’s law:  P(H₂) = ' + c.P + ' − ' + c.pw.toFixed(1) + ' = ' + c.ph.toFixed(1) + ' mmHg', { bold: true, color: C.blue, gap: 32 });
      line('V = ' + (Vl * 1000).toFixed(1) + ' mL = ' + Vl.toFixed(4) + ' L       T = ' + c.T + ' + 273.15 = ' + Tk.toFixed(2) + ' K');
      line('n = PV ÷ RT = (' + c.ph.toFixed(1) + ' mmHg)(' + Vl.toFixed(4) + ' L) ÷ (62.36 L·mmHg/mol·K)(' + Tk.toFixed(2) + ' K)', { size: 13 });
      line('n(H₂) = ' + f(nexp) + ' mol', { bold: true, size: 16, color: C.red });
      line('Expected from the metal: ' + c.mass.toFixed(3) + ' g ÷ ' + c.m.M.toFixed(2) + ' g/mol' + (c.m.h !== 1 ? ' × 3/2' : '') + ' = ' + f(c.n) + ' mol H₂' + (c.over ? '  ✗ yours is low' : '  ✓'), { size: 13.5, color: c.over ? C.red : undefined });
      line('At STP the dry gas would fill ' + (Vstp * 1000).toFixed(1) + ' mL:', { gap: 32 }); line('molar volume = ' + (Vstp * 1000).toFixed(1) + ' mL ÷ ' + f(nexp) + ' mol = ' + (Vstp / nexp).toFixed(2) + ' L/mol', { bold: true });
      line('If you forget the water vapor: n = ' + f(nwrong) + ' mol, which is ' + ((nwrong / nexp - 1) * 100).toFixed(1) + '% too high.', { size: 13, color: '#51606f', gap: 32 });
    }
  });
})();
