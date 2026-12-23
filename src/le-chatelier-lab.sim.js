// TITLE: Lab: Le Châtelier’s Principle with Two Equilibria
// Stress an iron thiocyanate equilibrium and a magnesium hydroxide equilibrium in test tubes, and connect each color change to Q and K.
(function () {
  'use strict';
  var C = SimKit.colors, D = SimKit.draw, grey = '#51606f', R = 8.314;
  // Part A: Fe3+ + SCN- <=> FeSCN2+.  K about 140 at 25 °C, forward reaction exothermic (about -6 kJ/mol; reported values vary).
  var K25 = 140, DH = -6000, ROOM = 22, FE0 = 0.0020, SCN0 = 0.0020;
  // Part B: Mg(OH)2(s) <=> Mg2+ + 2 OH-.  Ksp = 5.6e-12 at 25 °C (measured value).
  var KSP = 5.6e-12, SOLID0 = 3.0e-5, DROP = 0.05e-3;
  function sg(x, n) { return SimKit.fmt(x, n); }
  function KA(T) { return K25 * Math.exp(-(DH / R) * (1 / (T + 273.15) - 1 / 298.15)); }
  function xeqA(t) { var K = KA(t.T), S = Math.max(0, t.SCN - t.Ag), b = K * (t.Fe + S) + 1; return (b - Math.sqrt(b * b - 4 * K * K * t.Fe * S)) / (2 * K); }
  function QA(t) { var free = Math.max(0, t.SCN - t.Ag) - t.x; return free <= 1e-9 ? Infinity : t.x / ((t.Fe - t.x) * free); }
  function ohB(t) { return Math.max(1e-9, (2 * t.d - t.nH) / t.V); }
  function QB(t) { var oh = ohB(t); return (t.nMg + t.d) / t.V * oh * oh; }
  function deqB(t) { var lo = Math.max(0, t.nH / 2), hi = t.n0, f = function (d) { var oh = Math.max(0, (2 * d - t.nH) / t.V); return (t.nMg + d) / t.V * oh * oh - KSP; };
    if (f(hi) < 0) return hi; for (var i = 0; i < 60; i++) { var m = (lo + hi) / 2; if (f(m) > 0) hi = m; else lo = m; } return (lo + hi) / 2; }
  function pinkB(t) { return SimKit.clamp((Math.log10(ohB(t)) + 5.3) / 1.1, 0, 1); }
  function freshA() { var t = { Fe: FE0, SCN: SCN0, Ag: 0, T: ROOM, last: null }; t.x = xeqA(t); return t; }
  function freshB() { var s = Math.pow(KSP / 4, 1 / 3), V = 0.002, t = { nMg: 0, nH: 0, V: V, n0: SOLID0 + s * V, drops: 0, last: null }; t.d = deqB(t); return t; }
  function need(sim, part) { if (sim.get('part') !== part) { sim.message('That belongs to Part ' + (part === 'A' ? 'A' : 'B') + '. Switch parts first.'); return false; } return true; }
  var ACT = {
    kscn: function (sim) { var t = sim.state.A[1]; if (t.last) { sim.message('Tube 2 already has extra KSCN. Press New run for fresh tubes.'); return; } t.SCN += 0.020; t.last = 'kscn'; sim.state.focus = 1; sim.message('KSCN crystals dissolved in tube 2. Compare it with tube 1.'); },
    ag: function (sim) { var t = sim.state.A[2]; if (t.last) { sim.message('Tube 3 already has AgNO₃. Press New run for fresh tubes.'); return; } t.Ag += 0.0048; t.last = 'ag'; sim.state.focus = 2; sim.message('A white solid, AgSCN, forms in tube 3. Compare the liquid with tube 1.'); },
    hot: function (sim) { var t = sim.state.A[3]; t.T = 90; t.last = 'hot'; sim.state.focus = 3; sim.message('Tube 4 is in the hot bath. Compare it with tube 1.'); },
    ice: function (sim) { var t = sim.state.A[3]; t.T = 2; t.last = 'ice'; sim.state.focus = 3; sim.message('Tube 4 is in the ice bath. Compare it with tube 1.'); },
    water: function (sim) { var t = sim.state.B[0]; if (t.last) { sim.message('Tube 1 already has its 20 drops of water.'); return; } t.V += 0.001; t.last = 'water'; sim.state.focus = 0; sim.message('20 drops of water added to tube 1, the control.'); },
    mg: function (sim) { var t = sim.state.B[1]; if (t.last) { sim.message('Tube 2 already has MgCl₂. Press New run for fresh tubes.'); return; } t.V += 0.001; t.nMg += 0.001; t.last = 'mg'; sim.state.focus = 1; sim.message('20 drops of 1.0 M MgCl₂ added to tube 2. Wait, then compare with tube 1.'); },
    hcl: function (sim) { var t = sim.state.B[2]; t.V += DROP; t.nH += DROP * 0.10; t.drops++; t.last = 'hcl'; sim.state.focus = 2; sim.message('Drop ' + t.drops + ' of 0.10 M HCl added to tube 3. Watch for 10 seconds.'); }
  };
  function btn(id, label, part, primary) { return { id: id, type: 'button', label: label, primary: primary, onClick: function (sim) { if (need(sim, part)) ACT[id](sim); } }; }

  SimKit.create({
    title: 'Lab: Le Châtelier’s Principle with Two Equilibria',
    tagline: 'Stress the equilibrium. Predict the color change, then test it.',
    tryFirst: 'Predict what you will see, then press a tube button.',
    clock: false, transport: false, runAgain: true,
    controls: [
      { id: 'part', type: 'select', label: 'Part of the lab', value: 'A', options: [{ value: 'A', label: 'Part A: Fe³⁺ + SCN⁻ ⇌ FeSCN²⁺' }, { value: 'B', label: 'Part B: Mg(OH)₂(s) ⇌ Mg²⁺ + 2 OH⁻' }] },
      btn('kscn', 'Tube 2: add KSCN crystals', 'A'), btn('ag', 'Tube 3: add 5 drops AgNO₃', 'A'), btn('hot', 'Tube 4: hot bath', 'A'), btn('ice', 'Tube 4: ice bath', 'A'),
      btn('water', 'Tube 1: add 20 drops water', 'B'), btn('mg', 'Tube 2: add 20 drops MgCl₂', 'B'), btn('hcl', 'Tube 3: add 1 drop HCl', 'B', true),
      { type: 'heading', label: 'Help' },
      { id: 'why', type: 'toggle', label: 'Show Q, K and the four links', value: false, hint: 'Leave off while you predict and observe. Turn on to check your reasoning.' }
    ],
    readouts: [
      { id: 'Q', label: 'Q in the tube you last changed', unit: '', sig: 3 },
      { id: 'K', label: 'K at that tube’s temperature', unit: '', sig: 3 }
    ],
    about: {
      model: [
        'Part A: Fe³⁺(aq) + SCN⁻(aq) ⇌ FeSCN²⁺(aq). Fe³⁺ is pale yellow, SCN⁻ is colorless and FeSCN²⁺ is deep red, so a deeper red means more product. K is about 140 at 25 °C and the forward reaction is exothermic.',
        'Ag⁺ removes SCN⁻ as white solid AgSCN, a reaction that goes to completion. Removing a reactant makes Q larger than K, so the equilibrium shifts left.',
        'Changing a concentration changes Q, not K. Changing the temperature changes K itself. For an exothermic reaction, heating makes K smaller.',
        'Part B: Mg(OH)₂(s) ⇌ Mg²⁺(aq) + 2 OH⁻(aq), with Ksp = 5.6 × 10⁻¹². The solid is the white haze. Phenolphthalein shows the dissolved OH⁻: pink near 10⁻⁴ M, colorless near 10⁻⁶ M.',
        'Extra Mg²⁺ (a common ion) makes Q larger than Ksp, so some Mg(OH)₂ comes out of solution and [OH⁻] falls about fifty-fold: the pink disappears.',
        'H⁺ removes dissolved OH⁻, so Q falls below Ksp and more solid dissolves, which brings the pink back. Each drop repeats this until no solid is left.',
        'Every concentration in the tubes is calculated from the equilibrium expressions, and the colors follow those concentrations.'
      ],
      limits: [
        'This is a simulation. The real chemicals include acid and silver nitrate, and the hot bath can burn. Do the real lab only in a school lab with a teacher and goggles.',
        'The enthalpy change used for Part A is about −6 kJ/mol. Reported values differ, and a real tube may change color more or less than this one on heating.',
        'Real solutions of Fe³⁺ contain other species, and K depends on the ionic strength. One K is used here.',
        'The amount of solid Mg(OH)₂ in each tube is fixed so that the haze clears after about a dozen drops of acid. Your real count depends on how well the bottle was shaken.',
        'How fast each tube settles is only for show.'
      ],
      tryThis: [
        'Before each button: predict the shift and what you will see, then test it.',
        'Part A: for each stress, say what changed, whether Q is now above or below K, which way the reaction runs, and what you see.',
        'Which stress in Part A changed K itself? Is the forward reaction exothermic or endothermic? Where does heat belong in the equation?',
        'Part B, tube 2: the pink disappears but the haze stays. Explain both.',
        'Part B, tube 3: why does the pink come back after the first drops? What is your evidence that the solid itself was used up?',
        'Count the drops of HCl until the haze is gone and the pink stays gone.',
        'Why was water added to tube 1 in Part B?'
      ]
    },

    init: function (sim) { var st = sim.state; st.A = [freshA(), freshA(), freshA(), freshA()]; st.B = [freshB(), freshB(), freshB()]; st.focus = null; sim.message(sim.get('part') === 'B' ? 'Part B: three tubes of shaken Mg(OH)₂ with phenolphthalein. All start as a pale pink haze.' : 'Four tubes of the red stock solution are ready. Tube 1 is the control.'); },
    onControl: function (sim, id) { if (id === 'part') { sim.state.focus = null; sim.message(sim.get('part') === 'A' ? 'Part A: tube 1 is the control. Compare every tube with it.' : 'Part B: three tubes of shaken Mg(OH)₂ with phenolphthalein. All start as a pale pink haze.'); } },
    update: function (sim) {
      var st = sim.state, now = Date.now(), dt = Math.min(0.1, st.clock ? (now - st.clock) / 1000 : 1 / 60), A = sim.get('part') === 'A', why = sim.get('why'), f = st.focus;
      st.A.forEach(function (t) { var e = xeqA(t); t.x += (e - t.x) * Math.min(1, dt / 1.3); if (Math.abs(e - t.x) < 1e-8) t.x = e; else sim._redraw = true; });
      st.B.forEach(function (t) { var e = deqB(t); t.d += (e - t.d) * Math.min(1, dt / 2.2); if (Math.abs(e - t.d) < 2e-10) t.d = e; else sim._redraw = true; });
      st.clock = now; ['kscn', 'ag', 'hot', 'ice'].forEach(function (k) { sim.show(k, A); }); ['water', 'mg', 'hcl'].forEach(function (k) { sim.show(k, !A); });
      sim.showReadout('Q', why); sim.showReadout('K', why);
      if (f === null) { sim.readout('Q', NaN); sim.readout('K', NaN); } else if (A) { sim.readout('Q', QA(st.A[f])); sim.readout('K', KA(st.A[f].T)); } else { sim.readout('Q', st.B[f].nH > 2 * st.B[f].n0 ? NaN : QB(st.B[f])); sim.readout('K', KSP); }
      sim.readoutLabel('K', A ? 'K at that tube’s temperature' : 'Ksp', '');
    },

    draw: function (sim, ctx) {
      var st = sim.state, A = sim.get('part') === 'A', why = sim.get('why'), f = st.focus, x = 352, y, i;
      function line(s, o) { y += (o && o.gap) || 22; D.text(ctx, s, x, y, { size: (o && o.size) || 13.5, bold: o && o.bold, color: (o && o.color) || '#16202b' }); }
      function tube(cx, top, w, h, fill, haze, solid) {
        var ly = top + h * 0.36; ctx.save(); ctx.beginPath(); ctx.moveTo(cx - w / 2, top); ctx.lineTo(cx - w / 2, top + h - w / 2); ctx.arc(cx, top + h - w / 2, w / 2, Math.PI, 0, true); ctx.lineTo(cx + w / 2, top); ctx.closePath(); ctx.clip();
        ctx.fillStyle = fill; ctx.fillRect(cx - w / 2, ly, w, h); if (haze > 0) { ctx.fillStyle = 'rgba(255,255,255,' + (0.75 * haze).toFixed(3) + ')'; ctx.fillRect(cx - w / 2, ly, w, h); }
        if (solid) { ctx.fillStyle = '#ffffff'; ctx.fillRect(cx - w / 2, top + h - 20, w, 20); ctx.strokeStyle = '#b9c0c8'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(cx - w / 2, top + h - 20); ctx.lineTo(cx + w / 2, top + h - 20); ctx.stroke(); }
        ctx.restore(); ctx.strokeStyle = '#51606f'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(cx - w / 2, top); ctx.lineTo(cx - w / 2, top + h - w / 2); ctx.arc(cx, top + h - w / 2, w / 2, Math.PI, 0, true); ctx.lineTo(cx + w / 2, top); ctx.stroke();
      }
      function redOf(xc) { var a = 1 - Math.exp(-xc / 3.4e-4); return 'rgba(' + Math.round(250 - 70 * a) + ',' + Math.round(238 - 215 * a) + ',' + Math.round(175 - 150 * a) + ',1)'; }
      ctx.fillStyle = '#ffffff'; ctx.fillRect(24, 96, 310, 300); ctx.strokeStyle = '#e3e7ec'; ctx.strokeRect(24, 96, 310, 300); D.text(ctx, 'white paper behind the tubes', 179, 412, { size: 11.5, align: 'center', color: grey });
      if (A) {
        var names = ['1', '2', '3', '4'], subs = ['control', st.A[1].last ? '+ KSCN' : '', st.A[2].last ? '+ AgNO₃' : '', st.A[3].T > 50 ? 'hot bath' : st.A[3].T < 10 ? 'ice bath' : ''];
        for (i = 0; i < 4; i++) { var cx = 66 + i * 76, t = st.A[i];
          if (i === 3 && t.T !== ROOM) { ctx.fillStyle = t.T > 50 ? 'rgba(230,90,60,0.18)' : 'rgba(80,150,230,0.2)'; ctx.fillRect(cx - 34, 250, 68, 130); ctx.strokeStyle = t.T > 50 ? C.red : C.blue; ctx.lineWidth = 1.5; ctx.strokeRect(cx - 34, 250, 68, 130); }
          tube(cx, 130, 42, 230, redOf(t.x), 0, i === 2 && t.Ag > 0);
          if (f === i) { ctx.strokeStyle = C.blue; ctx.lineWidth = 2; ctx.setLineDash([4, 3]); ctx.strokeRect(cx - 30, 118, 60, 262); ctx.setLineDash([]); }
          D.text(ctx, names[i], cx, 116, { size: 14, bold: true, align: 'center' }); D.text(ctx, subs[i], cx, 440, { size: 12.5, align: 'center', color: i === 0 ? grey : '#16202b' }); if (i === 3) D.text(ctx, t.T + ' °C', cx, 458, { size: 12, align: 'center', color: grey }); }
        D.text(ctx, 'Fe³⁺(aq) + SCN⁻(aq) ⇌ FeSCN²⁺(aq)', 30, 40, { size: 15, bold: true }); D.text(ctx, 'pale yellow     colorless          deep red', 30, 60, { size: 12, color: grey });
        D.text(ctx, 'Ag⁺(aq) + SCN⁻(aq) → AgSCN(s), white solid', 30, 82, { size: 12.5 });
      } else {
        var sub2 = [st.B[0].last ? '+ water' : '', st.B[1].last ? '+ MgCl₂' : '', st.B[2].drops ? '+ ' + st.B[2].drops + (st.B[2].drops === 1 ? ' drop HCl' : ' drops HCl') : ''];
        for (i = 0; i < 3; i++) { var cx2 = 80 + i * 99, tb = st.B[i], pk = pinkB(tb), hz = SimKit.clamp((tb.n0 - tb.d) / SOLID0, 0, 1);
          tube(cx2, 150, 38, 200, 'rgba(' + Math.round(244 - 10 * pk) + ',' + Math.round(246 - 130 * pk) + ',' + Math.round(248 - 60 * pk) + ',1)', hz ? 0.25 + 0.6 * hz : 0, false);
          if (f === i) { ctx.strokeStyle = C.blue; ctx.lineWidth = 2; ctx.setLineDash([4, 3]); ctx.strokeRect(cx2 - 28, 138, 56, 232); ctx.setLineDash([]); }
          D.text(ctx, String(i + 1) + (i === 0 ? ' control' : ''), cx2, 134, { size: 14, bold: true, align: 'center' }); D.text(ctx, sub2[i], cx2, 440, { size: 12.5, align: 'center' });
          D.text(ctx, (pk > 0.5 ? 'pink' : pk > 0.08 ? 'faint pink' : 'colorless') + (hz > 0.02 ? ', hazy' : ', clear'), cx2, 458, { size: 12, align: 'center', color: grey }); }
        D.text(ctx, 'Mg(OH)₂(s) ⇌ Mg²⁺(aq) + 2 OH⁻(aq)', 30, 40, { size: 15, bold: true }); D.text(ctx, 'white haze                         turns phenolphthalein pink', 30, 60, { size: 12, color: grey });
        D.text(ctx, 'H⁺(aq) + OH⁻(aq) → H₂O(l)', 30, 82, { size: 12.5 });
      }
      // right panel
      D.text(ctx, why ? 'The four links' : 'Predict, then test', x, 34, { size: 16, bold: true }); y = 44;
      if (!why) {
        line('For every stress, write down first:'); line('   which way the reaction will shift, and', { gap: 19 }); line('   what you expect to see.', { gap: 19 });
        line('Then press the button and compare the tube', { gap: 30 }); line('with tube 1, the control.', { gap: 19 });
        line('The four links of a full explanation', { bold: true, gap: 34 });
        line('① What changed (which concentration, or T)?'); line('② Is Q now greater or less than K?'); line('③ Which way does the reaction run?'); line('④ What do you see as a result?');
        line('Then decide: did K itself change?', { gap: 30 }); line('Turn on “Show Q, K and the four links” to check.', { size: 12.5, color: grey, gap: 30 }); return;
      }
      if (f === null) { line('Press one of the tube buttons.', { color: grey }); line('The reasoning for that tube will appear here.', { color: grey }); return; }
      function QK(q, k) { var settled = q !== Infinity && Math.abs(q - k) / k < 0.02; return { text: 'Now: Q = ' + (q === Infinity ? 'very large' : sg(q, 3)) + '     K = ' + sg(k, 3) + (settled ? '     Q = K again' : q === Infinity ? '     almost no SCN⁻ left: the red product has come apart' : (q > k ? '     Q > K' : '     Q < K')), settled: settled }; }
      var qk;
      if (A) { var t2 = st.A[f], K = KA(t2.T), ctrl = st.A[0].x; qk = QK(QA(t2), K);
        line('Tube ' + (f + 1) + (t2.last === 'kscn' ? ': KSCN added' : t2.last === 'ag' ? ': AgNO₃ added' : t2.last === 'hot' ? ': heated to 90 °C' : ': cooled to 2 °C'), { bold: true, color: C.blue });
        if (t2.last === 'kscn') { line('① [SCN⁻] went up.'); line('② The denominator of Q grew, so Q < K.'); line('③ The reaction runs to the right, making FeSCN²⁺.'); line('④ Tube 2 is darker red than tube 1.'); line('K did not change. Only Q moved, then returned to K.', { gap: 30 }); }
        else if (t2.last === 'ag') { line('① Ag⁺ removed SCN⁻ as solid AgSCN: [SCN⁻] went down.'); line('② The denominator of Q shrank, so Q > K.'); line('③ The reaction runs to the left, using up FeSCN²⁺.'); line('④ The liquid is paler than tube 1, with a white solid.'); line('K did not change.', { gap: 30 }); }
        else if (t2.last === 'hot') { line('① Temperature went up. K itself changed.'); line('② K fell from ' + sg(KA(ROOM), 3) + ' to ' + sg(K, 3) + ', so Q > K.'); line('③ The reaction runs to the left.'); line('④ Tube 4 is paler than tube 1.'); line('Heating favors the reverse reaction, so the forward', { gap: 30 }); line('reaction is exothermic: heat is a product.', { gap: 19 }); line('Fe³⁺ + SCN⁻ ⇌ FeSCN²⁺ + heat', { bold: true }); }
        else { line('① Temperature went down. K itself changed.'); line('② K rose from ' + sg(KA(ROOM), 3) + ' to ' + sg(K, 3) + ', so Q < K.'); line('③ The reaction runs to the right.'); line('④ Tube 4 is darker than tube 1.'); line('Cooling favors the forward reaction, so the forward', { gap: 30 }); line('reaction is exothermic: heat is a product.', { gap: 19 }); line('Fe³⁺ + SCN⁻ ⇌ FeSCN²⁺ + heat', { bold: true }); }
        line(qk.text, { gap: 34, bold: true, color: qk.settled ? C.green : C.orange });
        line('[FeSCN²⁺]: this tube ' + sg(t2.x * 1000, 2) + ' mM     control ' + sg(ctrl * 1000, 2) + ' mM', { size: 12.5, color: grey });
      } else { var t3 = st.B[f]; qk = QK(QB(t3), KSP);
        line('Tube ' + (f + 1) + (t3.last === 'water' ? ': water added (control)' : t3.last === 'mg' ? ': MgCl₂ added' : ': HCl added, ' + t3.drops + (t3.drops === 1 ? ' drop' : ' drops')), { bold: true, color: C.blue });
        if (t3.last === 'water') { line('Water dilutes the ions, so Q < Ksp for a moment.'); line('A little more solid dissolves and Q returns to Ksp.'); line('The tube stays pink and hazy.'); line('It got 20 drops of water so that the only difference', { gap: 30 }); line('between tubes 1 and 2 is the Mg²⁺.', { gap: 19 }); }
        else if (t3.last === 'mg') { line('① [Mg²⁺] went up (a common ion).'); line('② Q = [Mg²⁺][OH⁻]² is now greater than Ksp.'); line('③ The reaction runs to the left: solid forms.'); line('④ [OH⁻] falls, so the pink disappears. The haze stays.'); line('Ksp did not change.', { gap: 30 }); }
        else { var gone = t3.n0 - t3.d < 1e-9; line('① H⁺ reacts with dissolved OH⁻: [OH⁻] went down.'); line('② Q is now less than Ksp.'); line('③ The reaction runs to the right: solid dissolves.');
          line(gone ? '④ No solid is left to replace the OH⁻: clear, colorless.' : '④ New OH⁻ brings the pink back, and the haze thins.'); line(gone ? 'Proof the solid itself reacted: the haze is gone.' : 'Keep adding drops until the haze is gone.', { gap: 30 }); line('Ksp did not change.'); }
        if (t3.nH > 2 * t3.n0) { line('Acid is now in excess. Q is far below Ksp,', { gap: 34, bold: true, color: C.orange }); line('but no solid is left to dissolve.', { gap: 19, bold: true, color: C.orange }); return; }
        line(qk.text.replace('K =', 'Ksp =').replace('Q = K again', 'Q = Ksp again').replace('Q > K', 'Q > Ksp').replace('Q < K', 'Q < Ksp'), { gap: 34, bold: true, color: qk.settled ? C.green : C.orange });
        line('[OH⁻] = ' + sg(ohB(t3), 2) + ' M     [Mg²⁺] = ' + sg((t3.nMg + t3.d) / t3.V, 2) + ' M', { size: 12.5, color: grey });
      }
    }
  });
})();
