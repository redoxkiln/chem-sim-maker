// TITLE: Periodic Trends Explorer
// Atomic radius, first ionization energy, electronegativity, ion sizes and successive ionization energies for hydrogen to xenon, from published data.
(function () {
  'use strict';
  var C = SimKit.colors, D = SimKit.draw;

  var SYM = 'H He Li Be B C N O F Ne Na Mg Al Si P S Cl Ar K Ca Sc Ti V Cr Mn Fe Co Ni Cu Zn Ga Ge As Se Br Kr Rb Sr Y Zr Nb Mo Tc Ru Rh Pd Ag Cd In Sn Sb Te I Xe'.split(' ');
  var NAME = 'Hydrogen Helium Lithium Beryllium Boron Carbon Nitrogen Oxygen Fluorine Neon Sodium Magnesium Aluminum Silicon Phosphorus Sulfur Chlorine Argon Potassium Calcium Scandium Titanium Vanadium Chromium Manganese Iron Cobalt Nickel Copper Zinc Gallium Germanium Arsenic Selenium Bromine Krypton Rubidium Strontium Yttrium Zirconium Niobium Molybdenum Technetium Ruthenium Rhodium Palladium Silver Cadmium Indium Tin Antimony Tellurium Iodine Xenon'.split(' ');
  // Calculated atomic radii in picometers (Clementi, Raimondi and Reinhardt, 1967).
  var RAD = [53, 31, 167, 112, 87, 67, 56, 48, 42, 38, 190, 145, 118, 111, 98, 88, 79, 71, 243, 194, 184, 176, 171, 166, 161, 156, 152, 149, 145, 142, 136, 125, 114, 103, 94, 88, 265, 219, 212, 206, 198, 190, 183, 178, 173, 169, 165, 161, 156, 145, 133, 123, 115, 108];
  // First ionization energies in kJ/mol (measured).
  var IE1 = [1312.0, 2372.3, 520.2, 899.5, 800.6, 1086.5, 1402.3, 1313.9, 1681.0, 2080.7, 495.8, 737.7, 577.5, 786.5, 1011.8, 999.6, 1251.2, 1520.6, 418.8, 589.8, 633.1, 658.8, 650.9, 652.9, 717.3, 762.5, 760.4, 737.1, 745.5, 906.4, 578.8, 762, 947.0, 941.0, 1139.9, 1350.8, 403.0, 549.5, 600, 640.1, 652.1, 684.3, 686.9, 710.2, 719.7, 804.4, 731.0, 867.8, 558.3, 708.6, 834, 869.3, 1008.4, 1170.4];
  // Pauling electronegativities. Noble gases are left out because they form few or no compounds.
  var EN = [2.20, null, 0.98, 1.57, 2.04, 2.55, 3.04, 3.44, 3.98, null, 0.93, 1.31, 1.61, 1.90, 2.19, 2.58, 3.16, null, 0.82, 1.00, 1.36, 1.54, 1.63, 1.66, 1.55, 1.83, 1.88, 1.91, 1.90, 1.65, 1.81, 2.01, 2.18, 2.55, 2.96, null, 0.82, 0.95, 1.22, 1.33, 1.6, 2.16, 1.9, 2.2, 2.28, 2.20, 1.93, 1.69, 1.78, 1.96, 2.05, 2.1, 2.66, null];
  // Radii of the most common ion in picometers (Shannon, six neighbors): atomic number -> [charge, radius].
  var ION = { 3: [1, 76], 11: [1, 102], 19: [1, 138], 37: [1, 152], 4: [2, 45], 12: [2, 72], 20: [2, 100], 38: [2, 118], 13: [3, 53.5], 31: [3, 62], 49: [3, 80], 8: [-2, 140], 16: [-2, 184], 34: [-2, 198], 52: [-2, 221], 9: [-1, 133], 17: [-1, 181], 35: [-1, 196], 53: [-1, 220] };
  // Successive ionization energies in kJ/mol for hydrogen to calcium (first ten at most).
  var SIE = [[1312.0], [2372.3, 5250.5], [520.2, 7298.1, 11815.0], [899.5, 1757.1, 14848.7, 21006.6], [800.6, 2427.1, 3659.7, 25025.8, 32826.7], [1086.5, 2352.6, 4620.5, 6222.7, 37831, 47277],
    [1402.3, 2856, 4578.1, 7475.0, 9444.9, 53266.6, 64360], [1313.9, 3388.3, 5300.5, 7469.2, 10989.5, 13326.5, 71330, 84078], [1681.0, 3374.2, 6050.4, 8407.7, 11022.7, 15164.1, 17868, 92038.1, 106434.3],
    [2080.7, 3952.3, 6122, 9371, 12177, 15238.9, 19999, 23069.5, 115379.5, 131432], [495.8, 4562, 6910.3, 9543, 13354, 16613, 20117, 25496, 28932, 141362], [737.7, 1450.7, 7732.7, 10542.5, 13630, 18020, 21711, 25661, 31653, 35458],
    [577.5, 1816.7, 2744.8, 11577, 14842, 18379, 23326, 27465, 31853, 38473], [786.5, 1577.1, 3231.6, 4355.5, 16091, 19805, 23780, 29287, 33878, 38726], [1011.8, 1907, 2914.1, 4963.6, 6273.9, 21267, 25431, 29872, 35905, 40950],
    [999.6, 2252, 3357, 4556, 7004.3, 8495.8, 27107, 31719, 36621, 43177], [1251.2, 2298, 3822, 5158.6, 6542, 9362, 11018, 33604, 38600, 43961], [1520.6, 2665.8, 3931, 5771, 7238, 8781, 11995, 13842, 40760, 46186],
    [418.8, 3052, 4420, 5877, 7975, 9590, 11343, 14944, 16963.7, 48610], [589.8, 1145.4, 4912.4, 6491, 8153, 10496, 12270, 14206, 18191, 20385]];
  var SUPS = { 1: '⁺', 2: '²⁺', 3: '³⁺', '-1': '⁻', '-2': '²⁻' };

  var PROP = {
    rad: { label: 'Atomic radius', unit: 'pm', data: RAD, dp: 0, color: C.blue },
    ie: { label: 'First ionization energy', unit: 'kJ/mol', data: IE1, dp: 0, color: C.red },
    en: { label: 'Electronegativity', unit: '', data: EN, dp: 2, color: C.green }
  };
  function place(Z) {
    if (Z === 1) return [1, 1]; if (Z === 2) return [1, 18];
    if (Z <= 10) return [2, Z <= 4 ? Z - 2 : Z + 8]; if (Z <= 18) return [3, Z <= 12 ? Z - 10 : Z];
    if (Z <= 36) return [4, Z - 18]; return [5, Z - 36];
  }
  // Which shell (n) each successive electron leaves from, for hydrogen to calcium.
  function shells(Z) { var cap = [2, 8, 8, 2], occ = [], left = Z, i, out = []; for (i = 0; i < 4; i++) { occ.push(Math.min(cap[i], left)); left -= occ[i]; }
    for (i = 3; i >= 0; i--) while (occ[i] > 0) { out.push(i + 1); occ[i]--; } return out; }
  function inSet(Z, hl) { if (hl === 'none') return false; var p = place(Z); return hl.charAt(0) === 'g' ? p[1] === +hl.slice(1) : p[0] === +hl.slice(1); }
  function val(prop, Z) { return PROP[prop].data[Z - 1]; }
  function show(prop, Z) { var v = val(prop, Z); return v === null ? '—' : v.toFixed(PROP[prop].dp); }

  var TB = { x: 22, y: 34, w: 42, h: 40 };
  function cell(Z) { var p = place(Z); return { x: TB.x + (p[1] - 1) * TB.w, y: TB.y + (p[0] - 1) * TB.h }; }
  var SHELLCOL = [null, C.purple || '#7a4f9a', C.orange, C.blue, C.green];

  function replot(sim) {
    var prop = sim.get('prop'), P = PROP[prop], hl = sim.get('hl'), all = [], pts = [], Z, g = sim.graph('trend');
    for (Z = 1; Z <= 54; Z++) { var v = val(prop, Z); if (v === null) continue; all.push([Z, v]); if (inSet(Z, hl)) pts.push([Z, v]); }
    g.set('all', all); g.set('hl', pts);
    g.setLabels({ y: P.label + (P.unit ? ' (' + P.unit + ')' : ''), title: P.label + ' against atomic number' });
    g.setMarkers([{ x: sim.get('Z'), label: SYM[sim.get('Z') - 1], color: C.black }]);
  }

  SimKit.create({
    title: 'Periodic Trends Explorer',
    tagline: 'How size, ionization energy and electronegativity change across the table.',
    tryFirst: [{ label: 'Highlight period 3', set: { hl: 'p3' } }, { label: 'Highlight group 1', set: { hl: 'g1' } }],
    clock: false, transport: false,
    controls: [
      { id: 'prop', type: 'select', label: 'Property shown on the table', value: 'rad', options: [{ value: 'rad', label: 'Atomic radius' }, { value: 'ie', label: 'First ionization energy' }, { value: 'en', label: 'Electronegativity' }] },
      { id: 'Z', type: 'slider', label: 'Element', min: 1, max: 54, step: 1, value: 11, format: function (v) { return v + '  ' + NAME[v - 1]; }, hint: 'You can also click an element on the table.' },
      { id: 'hl', type: 'select', label: 'Highlight', value: 'none', options: [{ value: 'none', label: 'Nothing' }, { value: 'g1', label: 'Group 1' }, { value: 'g2', label: 'Group 2' }, { value: 'g13', label: 'Group 13' }, { value: 'g14', label: 'Group 14' },
        { value: 'g15', label: 'Group 15' }, { value: 'g16', label: 'Group 16' }, { value: 'g17', label: 'Group 17' }, { value: 'g18', label: 'Group 18' }, { value: 'p2', label: 'Period 2' }, { value: 'p3', label: 'Period 3' }, { value: 'p4', label: 'Period 4' }, { value: 'p5', label: 'Period 5' }] },
      { more: true, id: 'log', type: 'toggle', label: 'Stretch the scale for successive ionization energies', value: true, hint: 'On: each step up the scale is ten times bigger, so small and large values both show.' }
    ],
    readoutsTitle: 'Selected element',
    readouts: [
      { id: 'rad', label: 'Atomic radius', unit: 'pm' }, { id: 'ie', label: 'First ionization energy', unit: 'kJ/mol' },
      { id: 'en', label: 'Electronegativity', unit: '' }, { id: 'ion', label: 'Radius of common ion', unit: 'pm' }
    ],
    graphs: [
      { id: 'trend', title: 'Atomic radius against atomic number', xLabel: 'Atomic number', yLabel: 'Atomic radius (pm)', xMin: 0, xMax: 55, zeroY: true,
        series: [{ id: 'all', label: 'All elements', color: C.blue }, { id: 'hl', label: 'Highlighted', color: C.red, style: 'points' }] }
    ],
    table: {
      title: 'Data table',
      columns: [{ id: 'el', label: 'Element' }, { id: 'Z', label: 'Atomic number', fixed: 0 }, { id: 'rad', label: 'Atomic radius', unit: 'pm', fixed: 0 }, { id: 'ie', label: 'First ionization energy', unit: 'kJ/mol', fixed: 1 }, { id: 'en', label: 'Electronegativity' }, { id: 'ion', label: 'Common ion radius', unit: 'pm' }],
      record: function (sim) { var Z = sim.get('Z'), io = ION[Z]; return { el: SYM[Z - 1], Z: Z, rad: RAD[Z - 1], ie: IE1[Z - 1], en: show('en', Z), ion: io ? SYM[Z - 1] + SUPS[io[0]] + '  ' + io[1] : '—' }; }
    },
    about: {
      model: [
        'Every number here is published data, not a calculation made by this page.',
        'Atomic radii are the calculated radii of Clementi, Raimondi and Reinhardt (1967). Ionization energies are measured values. Electronegativities are on the Pauling scale. Ion radii are Shannon radii for an ion with six neighbors.',
        'On the table, the circles (radius) or the depth of color (other properties) show the size of the value.',
        'The bar chart shows the energy to remove each electron in turn. Bars are colored by the shell the electron comes from.'
      ],
      limits: [
        'There are several ways to define the size of an atom, so radii in your textbook may differ by a few picometers. The trends are the same.',
        'Atom radii and ion radii come from different methods, so compare their sizes for the direction of change, not exact ratios.',
        'Noble gases have no Pauling electronegativity here.',
        'Successive ionization energies are included for hydrogen to calcium only, and at most the first ten.'
      ],
      tryThis: [
        'Highlight period 3. What happens to atomic radius from sodium to argon? Why?',
        'Highlight group 1. What happens to first ionization energy going down the group?',
        'In period 2 and period 3, find the two places where first ionization energy dips. Which sublevels are involved?',
        'Look at the successive ionization energies of magnesium and of aluminum. Where is the big jump, and what does it tell you about the number of valence electrons?',
        'Compare the size of a sodium atom with its ion, and a chlorine atom with its ion. Explain the difference.',
        'Which element has the highest electronegativity? Which has the lowest?'
      ]
    },
    footer: 'Published data. Runs on this computer only. Nothing is sent anywhere.',

    init: function (sim) { replot(sim); },
    onControl: function (sim) { replot(sim); },
    onPointer: function (sim, kind, pt) {
      if (kind !== 'down') return;
      for (var Z = 1; Z <= 54; Z++) { var c = cell(Z); if (pt.x >= c.x && pt.x < c.x + TB.w && pt.y >= c.y && pt.y < c.y + TB.h) { sim.set('Z', Z); replot(sim); return; } }
    },
    update: function (sim) {
      var Z = sim.get('Z'), io = ION[Z];
      sim.readout('rad', show('rad', Z)); sim.readout('ie', show('ie', Z)); sim.readout('en', show('en', Z));
      sim.readoutLabel('ion', io ? 'Radius of ' + SYM[Z - 1] + SUPS[io[0]] + ' ion' : 'Radius of common ion');
      sim.readout('ion', io ? String(io[1]) : '—');
    },

    draw: function (sim, ctx) {
      var prop = sim.get('prop'), P = PROP[prop], Zs = sim.get('Z'), hl = sim.get('hl'), Z, i, lo = Infinity, hi = -Infinity;
      for (Z = 1; Z <= 54; Z++) { var v0 = val(prop, Z); if (v0 !== null) { lo = Math.min(lo, v0); hi = Math.max(hi, v0); } }
      D.text(ctx, P.label + (P.unit ? ' (' + P.unit + ')' : '') + ', hydrogen to xenon', TB.x + 60, 20, { size: 15, bold: true });
      for (i = 1; i <= 18; i++) if (i <= 2 || i >= 13) D.text(ctx, String(i), TB.x + (i - 0.5) * TB.w, TB.y + (i === 1 || i === 18 ? -3 : TB.h - 3), { size: 11, align: 'center', color: '#51606f' });
      for (Z = 1; Z <= 54; Z++) {
        var c = cell(Z), v = val(prop, Z), f = v === null ? 0 : (v - lo) / (hi - lo), on = inSet(Z, hl);
        ctx.fillStyle = '#ffffff';
        if (prop !== 'rad' && v !== null) { ctx.globalAlpha = 0.12 + 0.6 * f; ctx.fillStyle = P.color; }
        ctx.fillRect(c.x + 1, c.y + 1, TB.w - 2, TB.h - 2); ctx.globalAlpha = 1;
        if (prop === 'rad') { ctx.beginPath(); ctx.arc(c.x + TB.w / 2, c.y + TB.h / 2, v * 18 / 265, 0, 2 * Math.PI); ctx.fillStyle = '#bcd9ee'; ctx.fill(); }
        ctx.lineWidth = Z === Zs ? 3 : (on ? 2.5 : 1); ctx.strokeStyle = Z === Zs ? '#16202b' : (on ? C.red : '#b9c2cc');
        ctx.strokeRect(c.x + 1.5, c.y + 1.5, TB.w - 3, TB.h - 3);
        D.text(ctx, SYM[Z - 1], c.x + TB.w / 2, c.y + 19, { size: 14, bold: true, align: 'center' });
        D.text(ctx, show(prop, Z), c.x + TB.w / 2, c.y + 33, { size: 10.5, align: 'center' });
      }
      // ---- selected element: atom and ion drawn to the same scale
      var top = 252, io = ION[Zs], sc = 0.3;                         // pixels per picometer
      ctx.strokeStyle = '#d5dbe2'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(22, top - 6); ctx.lineTo(778, top - 6); ctx.stroke();
      D.text(ctx, NAME[Zs - 1] + ' (' + SYM[Zs - 1] + '), atomic number ' + Zs, 22, top + 16, { size: 16, bold: true });
      D.text(ctx, 'Atom and its common ion, same scale', 22, top + 36, { size: 13, color: '#51606f' });
      var cy = top + 135, ax = 100, ix = 270;
      ctx.beginPath(); ctx.arc(ax, cy, RAD[Zs - 1] * sc, 0, 2 * Math.PI); ctx.fillStyle = '#bcd9ee'; ctx.fill(); ctx.strokeStyle = C.blue; ctx.lineWidth = 1.5; ctx.stroke();
      D.text(ctx, SYM[Zs - 1], ax, cy + 5, { size: 15, bold: true, align: 'center' });
      D.text(ctx, RAD[Zs - 1] + ' pm', ax, top + 232, { size: 13, align: 'center' });
      if (io) {
        ctx.beginPath(); ctx.arc(ix, cy, io[1] * sc, 0, 2 * Math.PI); ctx.fillStyle = io[0] > 0 ? '#f6cdb9' : '#bfe5d6'; ctx.fill(); ctx.strokeStyle = io[0] > 0 ? C.red : C.green; ctx.lineWidth = 1.5; ctx.stroke();
        D.text(ctx, SYM[Zs - 1] + SUPS[io[0]], ix, cy + 5, { size: 15, bold: true, align: 'center' });
        D.text(ctx, io[1] + ' pm', ix, top + 232, { size: 13, align: 'center' });
        ctx.strokeStyle = '#51606f'; ctx.fillStyle = '#51606f'; ctx.lineWidth = 1.5; D.arrow(ctx, 172, cy, 200, cy, 7);
        D.text(ctx, io[0] > 0 ? 'loses ' + io[0] + ' e⁻' : 'gains ' + (-io[0]) + ' e⁻', 186, cy - 12, { size: 12, align: 'center', color: '#51606f' });
      } else D.text(ctx, 'No common ion in this data set', 190, cy + 5, { size: 13, color: '#51606f' });
      // ---- successive ionization energies
      var gx = 440, gy0 = top + 215, gy1 = top + 48, gw = 330;
      D.text(ctx, 'Successive ionization energies (kJ/mol)', gx - 40, top + 16, { size: 15, bold: true });
      if (Zs > 20) { D.text(ctx, 'Shown for hydrogen to calcium only.', gx - 40, top + 60, { size: 13, color: '#51606f' }); return; }
      var s = SIE[Zs - 1], sh = shells(Zs), log = sim.get('log'), max = Math.max.apply(null, s), n = s.length, bw = Math.min(26, gw / n - 6);
      function y(v) { return log ? gy0 - (gy0 - gy1) * (Math.log(v / 300) / Math.log(200000 / 300)) : gy0 - (gy0 - gy1) * v / (max * 1.08); }
      ctx.strokeStyle = '#51606f'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(gx, gy1 - 6); ctx.lineTo(gx, gy0); ctx.lineTo(gx + gw, gy0); ctx.stroke();
      (log ? [1000, 10000, 100000] : SimKit.niceTicks(0, max * 1.08, 4).ticks).forEach(function (t) {
        if (!log && t === 0) return; var ty = y(t); if (ty < gy1 - 6) return;
        ctx.strokeStyle = '#e3e7ec'; ctx.beginPath(); ctx.moveTo(gx, ty); ctx.lineTo(gx + gw, ty); ctx.stroke();
        D.text(ctx, t >= 1000 ? (t / 1000) + 'k' : String(t), gx - 5, ty + 4, { size: 11, align: 'right', color: '#51606f' });
      });
      var seen = {};
      for (i = 0; i < n; i++) {
        var bx = gx + (i + 0.5) * gw / n - bw / 2, by = y(s[i]);
        ctx.fillStyle = SHELLCOL[sh[i]]; ctx.fillRect(bx, by, bw, gy0 - by); seen[sh[i]] = true;
        D.text(ctx, String(i + 1), bx + bw / 2, gy0 + 14, { size: 11, align: 'center' });
        D.text(ctx, s[i] >= 10000 ? Math.round(s[i] / 1000) + 'k' : String(Math.round(s[i])), bx + bw / 2, by - 4, { size: 10, align: 'center' });
      }
      D.text(ctx, 'Electron removed (1st, 2nd, 3rd ...)' + (n < Zs ? '  first ' + n + ' shown' : ''), gx, gy0 + 30, { size: 12, color: '#51606f' });
      var lx = gx + 30; D.text(ctx, 'From shell', lx, top + 36, { size: 12, color: '#51606f' }); lx += 66;
      for (i = 4; i >= 1; i--) if (seen[i]) { ctx.fillStyle = SHELLCOL[i]; ctx.fillRect(lx, top + 26, 11, 11); D.text(ctx, 'n = ' + i, lx + 15, top + 36, { size: 12 }); lx += 58; }
    }
  });
})();
