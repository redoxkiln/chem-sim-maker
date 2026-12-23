// TITLE: Types of Solids
// Ionic, metallic, molecular and covalent network solids. Heat them, test conductivity, add water, hit them with a hammer, and see why at the particle level.
(function () {
  'use strict';
  var C = SimKit.colors, D = SimKit.draw, grey = '#51606f';
  var TYPES = { ionic: 'Ionic', metallic: 'Metallic', molecular: 'Molecular', network: 'Covalent network' };
  var SOL = [
    { f: 'NaCl', name: 'sodium chloride', type: 'ionic', mp: 801, water: 'dissolves', wc: true },
    { f: 'MgO', name: 'magnesium oxide', type: 'ionic', mp: 2852, water: 'does not dissolve', wc: false, wnote: 'The 2+ and 2− ions attract so strongly that water cannot pull them apart.' },
    { f: 'KBr', name: 'potassium bromide', type: 'ionic', mp: 734, water: 'dissolves', wc: true },
    { f: 'Cu', name: 'copper', type: 'metallic', mp: 1085, water: 'does not dissolve', wc: false },
    { f: 'Fe', name: 'iron', type: 'metallic', mp: 1538, water: 'does not dissolve', wc: false },
    { f: 'Al', name: 'aluminum', type: 'metallic', mp: 660, water: 'does not dissolve', wc: false },
    { f: 'C₁₂H₂₂O₁₁', name: 'table sugar', type: 'molecular', mp: 186, water: 'dissolves', wc: false, wnote: 'Whole neutral molecules spread out in the water. No ions, so no current.' },
    { f: 'I₂', name: 'iodine', type: 'molecular', mp: 114, water: 'barely dissolves', wc: false, wnote: 'Nonpolar molecules are not attracted well by polar water.' },
    { f: 'C₂₅H₅₂', name: 'candle wax', type: 'molecular', mp: 54, water: 'does not dissolve', wc: false, wnote: 'Nonpolar molecules are not attracted well by polar water.' },
    { f: 'H₂O', name: 'ice', type: 'molecular', mp: 0, water: 'melts into it', wc: false },
    { f: 'C', name: 'diamond', type: 'network', mp: 9999, water: 'does not dissolve', wc: false },
    { f: 'SiO₂', name: 'quartz', type: 'network', mp: 1710, water: 'does not dissolve', wc: false },
    { f: 'C', name: 'graphite', type: 'network', mp: 9999, water: 'does not dissolve', wc: false, layered: true }
  ];
  function cur(sim) { return SOL[sim.get('mode') === 'mystery' ? sim.state.mi : Number(sim.get('sol'))]; }
  function molten(sim) { var s = cur(sim); return Number(sim.get('T')) >= s.mp; }
  function conducts(sim) { var s = cur(sim), m = molten(sim); return s.type === 'metallic' || (s.type === 'ionic' && m) || (s.layered && !m); }
  function newMyst(sim) { var st = sim.state, U = SimKit._session.once, i; st.mi = U.solid ? U.solid.mi : undefined; do { i = Math.floor(Math.random() * SOL.length); } while (i === st.mi || SOL[i].name === 'ice'); st.mi = i; st.result = ''; st.hit = 0; st.letter = 'ABCDEFGH'[Math.floor(Math.random() * 8)]; U.solid = { mi: st.mi, letter: st.letter }; }
  // the unknown stays the same through Reset and through a change of activity; only New unknown draws another
  function keepMyst(sim) { var st = sim.state, U = SimKit._session.once; if (U.solid) { st.mi = U.solid.mi; st.letter = U.solid.letter; st.result = ''; } else newMyst(sim); }
  function why(s, test, m) {
    var t = s.type;
    if (test === 'cond') return t === 'metallic' ? 'The outer electrons are not tied to any one atom. They drift through the whole piece, solid or liquid, and carry the current.'
      : t === 'ionic' ? (m ? 'Melted, the ions are free to move, and moving charges are a current.' : 'The ions are charged but locked in place, so no charge can flow. Melt it or dissolve it and that changes.')
      : s.layered ? 'An exception. Each carbon uses three bonds within its sheet. The fourth electron is free to move along the sheet.'
      : t === 'molecular' ? 'The molecules are neutral and every electron is held inside a molecule. There is nothing free to carry charge.' : 'Every outer electron is locked into a covalent bond between two atoms. Nothing is free to move.';
    if (test === 'heat') return t === 'ionic' ? 'Melting means pulling apart strong attractions between opposite charges in every direction. That takes a lot of energy.'
      : t === 'metallic' ? 'The positive metal ions are held together by the shared sea of electrons. The strength of that hold varies a lot from metal to metal.'
      : t === 'molecular' ? 'Melting only separates whole molecules from each other. The forces between molecules are weak, so little energy is needed. The bonds inside each molecule do not break.'
      : 'To melt it, covalent bonds themselves must break, throughout the whole crystal. That takes an enormous amount of energy.';
    if (test === 'hammer') return t === 'ionic' ? 'The blow slides one layer over. Now like charges sit next to each other, they repel, and the crystal splits: brittle.'
      : t === 'metallic' ? 'The layers slide, but the electron sea still holds every ion. The shape changes without breaking: malleable.'
      : s.layered ? 'Strong bonds inside each sheet, weak forces between sheets. The sheets slide off: soft and flaky (this is why pencils write).'
      : t === 'molecular' ? 'Only weak forces between the molecules give way. It is soft, and it crumbles or smears.' : 'The bonds point in fixed directions. It is extremely hard, but when bonds finally give, they snap: it shatters and cannot bend.';
    return '';
  }

  // Dissolved: the crystal has come apart, and each ion (or sugar molecule) sits in its own ring of water.
  function water(ctx, x, y, ang) {   // ang: the direction the two H atoms point
    ctx.fillStyle = '#d9534f'; ctx.strokeStyle = '#8a3b38'; ctx.lineWidth = 0.8; ctx.beginPath(); ctx.arc(x, y, 5, 0, 6.3); ctx.fill(); ctx.stroke();
    [-0.91, 0.91].forEach(function (d) { ctx.fillStyle = '#ffffff'; ctx.strokeStyle = '#8894a1'; ctx.beginPath(); ctx.arc(x + Math.cos(ang + d) * 6.5, y + Math.sin(ang + d) * 6.5, 3, 0, 6.3); ctx.fill(); ctx.stroke(); });
  }
  function drawDissolved(ctx, t, PX, PY, PW, PH, ph) {
    ctx.fillStyle = 'rgba(160,205,240,0.35)'; D.roundRect(ctx, PX + 6, PY + 6, PW - 12, PH - 30, 8); ctx.fill();
    var at = t === 'ionic' ? [[0.17, 0.25], [0.5, 0.25], [0.83, 0.25], [0.17, 0.72], [0.5, 0.72], [0.83, 0.72]] : [[0.2, 0.27], [0.76, 0.3], [0.48, 0.72]];
    at.forEach(function (p, i) {
      var x = PX + PW * p[0] + Math.sin(ph * 0.7 + i * 2) * 5, y = PY + 6 + (PH - 30) * p[1] + Math.cos(ph * 0.6 + i * 3) * 5, plus = i % 2 === 0, n = t === 'ionic' ? 6 : 9, R = t === 'ionic' ? (plus ? 25 : 31) : 40, k, a;
      for (k = 0; k < n; k++) { a = k / n * 6.283 + i + Math.sin(ph * 0.5 + k) * 0.08; water(ctx, x + Math.cos(a) * R, y + Math.sin(a) * R * (t === 'ionic' ? 1 : 0.9), t === 'ionic' && plus ? a : a + Math.PI); }   // O faces a + ion, H faces a − ion
      if (t === 'ionic') { ctx.fillStyle = plus ? '#8e7cc3' : '#2e9e4f'; ctx.beginPath(); ctx.arc(x, y, plus ? 10 : 15, 0, 6.3); ctx.fill(); D.text(ctx, plus ? '+' : '−', x, y + 5, { size: 14, bold: true, align: 'center', color: '#ffffff' }); }
      else { ctx.strokeStyle = '#51606f'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x - 11, y); ctx.lineTo(x + 11, y); ctx.stroke(); ctx.fillStyle = '#7b3fa0'; ctx.beginPath(); ctx.arc(x - 12, y, 11, 0, 6.3); ctx.fill(); ctx.fillStyle = '#b07cc6'; ctx.beginPath(); ctx.arc(x + 12, y, 11, 0, 6.3); ctx.fill(); }
    });
  }

  SimKit.create({
    title: 'Types of Solids',
    tagline: 'What holds a solid together decides how it behaves.',
    tryFirst: 'Pick a solid and a test, then change the temperature.',
    transport: false, clock: false,
    controls: [
      { id: 'mode', type: 'select', label: 'Activity', value: 'explore', options: [{ value: 'explore', label: 'Explore known solids' }, { value: 'mystery', label: 'Identify an unknown solid' }] },
      { id: 'sol', type: 'select', label: 'Solid', value: '0', options: SOL.map(function (s, i) { return { value: String(i), label: s.name + '   ' + s.f }; }) },
      { id: 'test', type: 'select', label: 'Test', value: 'heat', options: [{ value: 'heat', label: 'Heat it' }, { value: 'cond', label: 'Conductivity tester' }, { value: 'water', label: 'Put it in water' }, { value: 'hammer', label: 'Hit it with a hammer' }] },
      { id: 'T', type: 'slider', label: 'Temperature (°C)', min: -20, max: 3600, step: 2, value: 20, digits: 0 },
      { id: 'hit', type: 'button', label: 'Strike', primary: true, onClick: function (sim) { if (molten(sim)) { sim.message('It is a liquid at this temperature. Cool it down first.'); return; } sim.state.hit = 0.001; } },
      { id: 'part', type: 'toggle', label: 'Show the particles', value: true },
      { more: true, id: 'why', type: 'toggle', label: 'Explain what I see', value: true },
      { id: 'guess', type: 'select', label: 'My answer: this solid is', value: 'ionic', options: Object.keys(TYPES).map(function (k) { return { value: k, label: TYPES[k] }; }) },
      { id: 'check', type: 'button', label: 'Check my answer', onClick: function (sim) { var st = sim.state, s = SOL[st.mi]; if (sim.get('guess') === s.type) { st.result = 'right'; sim.message('Correct. It is ' + s.name + ', a ' + TYPES[s.type].toLowerCase() + ' solid.'); } else { st.result = 'wrong'; sim.message('Not yet. Which tests would tell those two types apart?'); } } },
      { id: 'newm', type: 'button', label: 'New unknown', onClick: function (sim) { newMyst(sim); sim.set('T', 20); sim.message('A new unknown. Run the tests and decide what type of solid it is.'); } }
    ],
    table: { title: 'Test results', columns: [{ id: 's', label: 'Solid' }, { id: 't', label: 'Test' }, { id: 'r', label: 'Result' }], emptyText: 'Run a test, then press Record data point.',
      record: function (sim) { var s = cur(sim), test = sim.get('test'), T = Number(sim.get('T')), m = molten(sim), name = sim.get('mode') === 'mystery' && sim.state.result !== 'right' ? 'Unknown ' + sim.state.letter : s.name, r;
        if (test === 'heat') r = T + ' °C: ' + (m ? 'liquid' : 'solid'); else if (test === 'cond') r = (m ? 'liquid' : 'solid') + ' at ' + T + ' °C: ' + (conducts(sim) ? 'conducts' : 'does not conduct'); else if (test === 'water') r = s.water + (s.water === 'dissolves' ? (s.wc ? ', solution conducts' : ', solution does not conduct') : '');
        else { if (!(sim.state.hit >= 1)) { sim.message('Strike it first.'); return null; } r = s.type === 'metallic' ? 'bends and flattens' : s.type === 'ionic' ? 'splits cleanly (brittle)' : s.layered ? 'flakes into sheets' : s.type === 'molecular' ? 'crumbles or smears (soft)' : 'very hard, then shatters'; }
        return { s: name, t: { heat: 'Heat', cond: 'Conductivity', water: 'Water', hammer: 'Hammer' }[test], r: r }; } },
    about: {
      model: [
        'Ionic solids: positive and negative ions held by attraction in all directions. High melting points, brittle, conduct only when melted or dissolved.',
        'Metallic solids: positive metal ions in a shared sea of mobile electrons. Conduct as solid and liquid, and can be hammered into shape. Melting points vary widely.',
        'Molecular solids: separate neutral molecules held to each other by weak intermolecular forces. Low melting points, soft, do not conduct.',
        'Covalent network solids: atoms joined by covalent bonds throughout the whole crystal. Very high melting points, very hard, do not conduct. Graphite is the exception, because of its sheet structure.',
        'Melting points are real values. Diamond and graphite do not melt at normal pressure below 3600 °C.',
        'The particle pictures are flat sketches of three-dimensional structures. Particles jiggle more as the temperature rises.'
      ],
      limits: [
        'Table sugar really breaks down (caramelizes) near its melting point, and iodine turns to vapor easily. Here they simply melt.',
        'Conductivity is shown as yes or no. Real materials cover a huge range.',
        'The water test is at room temperature and shows only clear cases.'
      ],
      tryThis: [
        'Find the melting point of each solid with the temperature slider. Sort the solids by type. What pattern do you see?',
        'Test sodium chloride with the conductivity tester at 20 °C, then at 900 °C. Explain the difference using the particle view.',
        'Sugar and salt both dissolve in water. Only one solution conducts. Why?',
        'Strike copper, then strike sodium chloride. Use the particle view to explain why one bends and one splits.',
        'Diamond and graphite are both pure carbon. Which tests tell them apart?',
        'Candle wax melts at 54 °C and quartz at 1710 °C. What exactly has to be pulled apart in each?',
        'Unknown mode: what is the smallest number of tests that always identifies the type?'
      ]
    },
    init: function (sim) { var st = sim.state; keepMyst(sim); st.hit = 0; st.result = ''; st.ph = 0; sim.message('Pick a solid and a test.'); },
    onControl: function (sim, id) { var st = sim.state; if (id === 'sol' || id === 'test' || id === 'mode') st.hit = 0; if (id === 'T' && molten(sim)) st.hit = 0; if (id === 'mode' && sim.get('mode') === 'mystery') { keepMyst(sim); sim.set('T', 20); sim.set('why', false); sim.message('Run the tests and decide what type of solid this is.'); } },
    update: function (sim) { var st = sim.state, m = sim.get('mode') === 'mystery'; st.ph = (st.ph || 0) + 0.016; if (st.hit > 0 && st.hit < 1) st.hit = Math.min(1, st.hit + 0.018); sim._redraw = true;
      sim.show('sol', !m); sim.show('part', !m); sim.show('guess', m); sim.show('check', m); sim.show('newm', m); sim.show('hit', sim.get('test') === 'hammer'); sim.show('T', sim.get('test') === 'heat' || sim.get('test') === 'cond'); },

    draw: function (sim, ctx) {
      var st = sim.state, s = cur(sim), test = sim.get('test'), T = Number(sim.get('T')), m = molten(sim), unknown = sim.get('mode') === 'mystery' && st.result !== 'right', showP = sim.get('part') && !unknown, t = s.type, ph = st.ph, hit = st.hit || 0;
      D.text(ctx, unknown ? 'Unknown solid ' + st.letter : s.name.charAt(0).toUpperCase() + s.name.slice(1) + '  (' + s.f + ')' + (sim.get('mode') === 'mystery' ? '' : ''), 30, 34, { size: 18, bold: true });
      if (!unknown) D.text(ctx, TYPES[t] + ' solid', 30, 56, { size: 13.5, color: C.blue, bold: true });
      // particle or bulk view
      var PX = 30, PY = 72, PW = 330, PH = 250; ctx.fillStyle = '#f3f6f9'; ctx.strokeStyle = '#c9d2db'; ctx.lineWidth = 1; D.roundRect(ctx, PX, PY, PW, PH, 10); ctx.fill(); ctx.stroke();
      var amp = Math.min(5, 0.6 + (T + 20) / 500), rnd = SimKit.rng(11);
      if (!showP) {
        var colB = t === 'metallic' ? '#b9a48c' : t === 'ionic' ? '#f1f1ee' : s.layered ? '#3a3f45' : t === 'network' ? '#e8f4fa' : s.name === 'iodine' ? '#4b2a63' : '#f7f0d8';
        if (m) { ctx.fillStyle = colB; ctx.globalAlpha = 0.85; ctx.beginPath(); ctx.ellipse(PX + PW / 2, PY + PH - 50, 120, 26, 0, 0, 6.3); ctx.fill(); ctx.globalAlpha = 1; ctx.strokeStyle = '#8894a1'; ctx.stroke(); D.text(ctx, 'a puddle of liquid', PX + PW / 2, PY + PH - 12, { size: 12.5, align: 'center', color: grey }); }
        else if (hit >= 1 && test === 'hammer') { if (t === 'metallic') { ctx.fillStyle = colB; D.roundRect(ctx, PX + 70, PY + 160, 190, 26, 6); ctx.fill(); ctx.strokeStyle = '#6d7782'; ctx.stroke(); } else for (var q = 0; q < 9; q++) { ctx.fillStyle = colB; ctx.strokeStyle = '#6d7782'; var qx = PX + 50 + rnd() * 220, qy = PY + 130 + rnd() * 80, qs = 14 + rnd() * 26; ctx.fillRect(qx, qy, qs, qs * 0.8); ctx.strokeRect(qx, qy, qs, qs * 0.8); } }
        else { ctx.fillStyle = colB; ctx.strokeStyle = '#6d7782'; ctx.lineWidth = 1.5; D.roundRect(ctx, PX + 105, PY + 95, 120, 100, 6); ctx.fill(); ctx.stroke(); }
        D.text(ctx, unknown ? 'Particles are hidden for an unknown.' : 'Switch on Show the particles to look inside.', PX + PW / 2, PY + 22, { size: 12, align: 'center', color: grey });
      } else {
        var qz = s.name === 'quartz', dissolved = test === 'water' && s.water === 'dissolves';
        if (dissolved) drawDissolved(ctx, t, PX, PY, PW, PH, ph);
        var cols = 7, rows = 6, gx = 36, gy = 34, ox = PX + 40, oy = PY + 44, r, c, pts = [];
        for (r = 0; r < rows; r++) for (c = 0; c < cols; c++) { var x = ox + c * gx, y = oy + r * gy, top = r < 3, jx = Math.sin(ph * 9 + r * 3.1 + c * 1.7) * amp * 0.5, jy = Math.cos(ph * 8 + r * 2.3 + c * 2.9) * amp * 0.5;
          if (m) { x += Math.sin(ph * 0.9 + r * 1.3 + c) * 9 + (rnd() - 0.5) * 16; y += Math.cos(ph * 0.8 + c * 1.9 + r) * 8 + (rnd() - 0.5) * 12 + 14; }
          else if (test === 'hammer' && hit > 0 && top) { var sh = Math.min(1, hit * 2), ap = Math.max(0, hit * 2 - 1); if (t === 'metallic') x += sh * gx; else if (t === 'ionic') { x += sh * gx; y -= ap * 26; } else if (s.layered) { x += hit * gx * 1.2 * (3 - r) / 3; } else if (t === 'molecular') { x += (c - 3) * ap * 6 + sh * 8; y -= ap * 20 + (c % 2) * ap * 8; } else { x += (c < 4 ? -1 : 1) * ap * 22; y -= ap * 18; } }
          pts.push({ x: x + jx, y: y + jy, r: r, c: c, top: top }); }
        if (dissolved) pts = [];
        function gone(p) { return qz && ((p.r % 2 && p.c % 2) || p.r > 4); }   // quartz: silicon at every other corner, one oxygen between each pair
        function P(rr, cc) { return pts[rr * cols + cc]; }
        if (t === 'metallic') { ctx.fillStyle = 'rgba(120,150,200,0.22)'; D.roundRect(ctx, PX + 14, PY + 22, PW - 28, PH - 44, 12); ctx.fill(); }
        if (t === 'network' && !m) { ctx.lineWidth = 3; for (r = 0; r < rows; r++) for (c = 0; c < cols; c++) { var a = P(r, c); if (gone(a)) continue; if (c < cols - 1 && !gone(P(r, c + 1))) { var b = P(r, c + 1), brokeH = test === 'hammer' && !s.layered && a.top && hit > 0.5 && c === 3; if (!brokeH) { ctx.strokeStyle = '#51606f'; ctx.setLineDash([]); ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke(); } }
          if (r < rows - 1 && !gone(P(r + 1, c))) { var d = P(r + 1, c), brokeV = test === 'hammer' && hit > 0.5 && r === 2 && !s.layered; if (s.layered) { ctx.strokeStyle = '#b6bfc8'; ctx.lineWidth = 1; ctx.setLineDash([3, 4]); } else { ctx.strokeStyle = '#51606f'; ctx.lineWidth = 3; ctx.setLineDash([]); } if (!brokeV) { ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(d.x, d.y); ctx.stroke(); } ctx.lineWidth = 3; } } ctx.setLineDash([]); }
        pts.forEach(function (p) { if (gone(p)) return; var alt = (p.r + p.c) % 2 === 0;
          if (t === 'ionic') { ctx.fillStyle = alt ? '#8e7cc3' : '#2e9e4f'; ctx.beginPath(); ctx.arc(p.x, p.y, alt ? 10 : 15, 0, 6.3); ctx.fill(); D.text(ctx, alt ? '+' : '−', p.x, p.y + 5, { size: 14, bold: true, align: 'center', color: '#ffffff' }); }
          else if (t === 'metallic') { ctx.fillStyle = '#c9772b'; ctx.beginPath(); ctx.arc(p.x, p.y, 12, 0, 6.3); ctx.fill(); D.text(ctx, '+', p.x, p.y + 5, { size: 13, bold: true, align: 'center', color: '#ffffff' }); }
          else if (t === 'molecular') { if (p.c % 2 === 0) { var ang = m ? ph * 2 + p.r + p.c : 0.5 + (p.r % 2) * 0.6, dx = Math.cos(ang) * 8, dy = Math.sin(ang) * 8, cx = p.x + gx / 2; ctx.strokeStyle = '#51606f'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(cx - dx, p.y - dy); ctx.lineTo(cx + dx, p.y + dy); ctx.stroke(); ctx.fillStyle = '#7b3fa0'; ctx.beginPath(); ctx.arc(cx - dx, p.y - dy, 8, 0, 6.3); ctx.fill(); ctx.fillStyle = '#b07cc6'; ctx.beginPath(); ctx.arc(cx + dx, p.y + dy, 8, 0, 6.3); ctx.fill(); } }
          else if (qz) { ctx.fillStyle = alt ? '#d4a017' : '#d9534f'; ctx.beginPath(); ctx.arc(p.x, p.y, alt ? 13 : 9, 0, 6.3); ctx.fill(); D.text(ctx, alt ? 'Si' : 'O', p.x, p.y + 4, { size: alt ? 12 : 11, bold: true, align: 'center', color: alt ? '#16202b' : '#ffffff' }); }
          else { ctx.fillStyle = '#3b4652'; ctx.beginPath(); ctx.arc(p.x, p.y, 8, 0, 6.3); ctx.fill(); } });
        if (t === 'metallic' || (s.layered && !m)) for (var e = 0; e < 26; e++) { var ex = PX + 22 + ((rnd() * (PW - 44) + ph * (20 + rnd() * 30) * (test === 'cond' ? 3 : 1)) % (PW - 44)), ey = s.layered ? oy + Math.floor(rnd() * rows) * gy + 13 : PY + 30 + rnd() * (PH - 60) + Math.sin(ph * 3 + e) * 5; ctx.fillStyle = '#1f6fbe'; ctx.beginPath(); ctx.arc(ex, ey, 3, 0, 6.3); ctx.fill(); }
        D.text(ctx, dissolved ? (t === 'ionic' ? 'separate ions, each surrounded by water molecules' : 'whole sugar molecules, each surrounded by water molecules') : qz ? 'each Si bonded to 4 O, each O bonded to 2 Si' : t === 'ionic' ? 'ions: + and −' : t === 'metallic' ? 'metal ions in a sea of electrons (blue dots)' : t === 'molecular' ? 'separate molecules, weak forces between them' : s.layered ? 'sheets of bonded atoms, weak forces between sheets' : 'every atom covalently bonded to its neighbors', PX + PW / 2, PY + PH - 8, { size: 11.5, align: 'center', color: grey });
      }
      // right: test result
      var x0 = 390, y0 = 96; D.text(ctx, { heat: 'Heating', cond: 'Conductivity tester', water: 'In water (room temperature)', hammer: 'Hammer' }[test], x0, y0, { size: 16, bold: true });
      function bulb(on, bx, by) { ctx.fillStyle = on ? '#ffd84a' : '#e3e7eb'; ctx.strokeStyle = on ? '#c98a00' : '#8894a1'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(bx, by, 20, 0, 6.3); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#6d7782'; ctx.fillRect(bx - 8, by + 19, 16, 10); if (on) { ctx.strokeStyle = '#f0b400'; for (var k = 0; k < 8; k++) { var an = k * Math.PI / 4; ctx.beginPath(); ctx.moveTo(bx + Math.cos(an) * 26, by + Math.sin(an) * 26); ctx.lineTo(bx + Math.cos(an) * 34, by + Math.sin(an) * 34); ctx.stroke(); } } }
      var res = '', res2 = '';
      if (test === 'heat') { res = T + ' °C:  ' + (m ? 'LIQUID' : 'SOLID'); res2 = unknown ? 'Slide the temperature to find where it melts.' : s.mp > 5000 ? 'It does not melt below 3600 °C.' : 'Melting point: ' + s.mp + ' °C'; var bw = 370, fx = x0 + bw * (T + 20) / 3620; ctx.fillStyle = '#e8edf2'; ctx.fillRect(x0, y0 + 60, bw, 12); ctx.fillStyle = m ? '#e0683a' : '#6fa8dc'; ctx.fillRect(x0, y0 + 60, fx - x0, 12); if (!unknown && s.mp < 3600) { var mx = x0 + bw * (s.mp + 20) / 3620; ctx.strokeStyle = '#16202b'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(mx, y0 + 54); ctx.lineTo(mx, y0 + 78); ctx.stroke(); D.text(ctx, 'melts', mx, y0 + 92, { size: 11, align: 'center', color: grey }); } }
      else if (test === 'cond') { var on = conducts(sim); bulb(on, x0 + 330, y0 + 30); res = (m ? 'Liquid' : 'Solid') + ' at ' + T + ' °C:  ' + (on ? 'CONDUCTS' : 'does NOT conduct'); res2 = 'Change the temperature to test it melted.'; }
      else if (test === 'water') { var dis = s.water === 'dissolves'; bulb(dis && s.wc, x0 + 330, y0 + 30); res = s.water.charAt(0).toUpperCase() + s.water.slice(1); res2 = dis ? 'The solution ' + (s.wc ? 'CONDUCTS.' : 'does NOT conduct.') : s.water === 'melts into it' ? 'Pure water barely conducts.' : 'Nothing gets into the water to carry a current.'; }
      else { res = m ? 'It is a liquid. Cool it first.' : hit >= 1 ? (t === 'metallic' ? 'It BENDS and flattens. No break.' : t === 'ionic' ? 'It SPLITS along a flat face.' : s.layered ? 'Sheets FLAKE off. Soft.' : t === 'molecular' ? 'It CRUMBLES or smears. Soft.' : 'Very hard. Then it SHATTERS.') : 'Press Strike.'; }
      D.text(ctx, res, x0, y0 + 32, { size: 15.5, bold: true, color: C.blue }); if (res2) D.text(ctx, res2, x0, y0 + (test === 'heat' ? 116 : 56), { size: 13, color: grey });
      // explanation
      var ey0 = 356; ctx.strokeStyle = '#d5dbe1'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(30, ey0 - 16); ctx.lineTo(770, ey0 - 16); ctx.stroke();
      if (unknown) { D.text(ctx, 'Clues to use', 30, ey0 + 4, { size: 14, bold: true }); ['Conducts as a solid: metallic (or graphite).', 'Conducts only when melted or dissolved: ionic.', 'Low melting point, never conducts: molecular.', 'Extremely high melting point, never conducts, does not dissolve: covalent network.'].forEach(function (l, k) { D.text(ctx, l, 30, ey0 + 28 + k * 21, { size: 13 }); }); if (st.result === 'wrong') D.text(ctx, 'Not yet. Try another test.', 560, ey0 + 4, { size: 14, bold: true, color: C.red }); return; }
      if (sim.get('mode') === 'mystery') D.text(ctx, 'Correct: ' + s.name + ', ' + TYPES[t].toLowerCase() + '.', 560, ey0 + 4, { size: 13.5, bold: true, color: C.green || C.blue });
      D.text(ctx, 'Why?', 30, ey0 + 4, { size: 14, bold: true });
      if (!sim.get('why')) { D.text(ctx, 'Hidden. Explain it yourself from the particle picture, then switch on Explain what I see.', 30, ey0 + 28, { size: 13, color: grey }); return; }
      var txt = test === 'water' ? (s.wnote || (t === 'ionic' ? 'Water molecules pull the ions apart and surround them. The freed ions carry the current.' : t === 'metallic' ? 'Water cannot pull metal ions out of the electron sea.' : t === 'network' ? 'Dissolving would mean breaking covalent bonds. Water cannot do that.' : 'Ice is made of water molecules, so it simply joins the liquid.')) : why(s, test, m);
      // wrap text
      var words = txt.split(' '), line = '', ly = ey0 + 28; ctx.font = '13.5px sans-serif'; words.forEach(function (w) { if (ctx.measureText(line + w).width > 700) { D.text(ctx, line, 30, ly, { size: 13.5 }); line = ''; ly += 20; } line += w + ' '; }); D.text(ctx, line, 30, ly, { size: 13.5 });
      var sum = { ionic: 'Ionic: high melting point, brittle, conducts only when the ions can move.', metallic: 'Metallic: conducts always, bends without breaking, melting point varies.', molecular: 'Molecular: low melting point, soft, never conducts.', network: s.layered ? 'Graphite: a network solid in sheets. Very high melting point, yet soft and conducting.' : 'Covalent network: extremely high melting point, very hard, does not conduct.' }[t];
      D.text(ctx, sum, 30, ly + 34, { size: 13, bold: true, color: grey });
    }
  });
})();
