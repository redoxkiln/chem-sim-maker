// TITLE: Lab: Gravimetric Analysis of a Carbonate
// Precipitate all the carbonate in an unknown as barium carbonate, filter, dry and weigh it, then work back to the percent carbonate.
(function () {
  'use strict';
  var C = SimKit.colors, D = SimKit.draw, grey = '#51606f', M_CO3 = 60.009, M_PPT = 197.34;
  var UNK = [{ f: 'Na₂CO₃', name: 'sodium carbonate', M: 105.99 }, { f: 'K₂CO₃', name: 'potassium carbonate', M: 138.21 }, { f: 'Na₂CO₃·H₂O', name: 'sodium carbonate monohydrate', M: 124.00 }];
  function f2(x) { return SimKit.fixed(x, 2); } function sg(x, n) { return SimKit.fmt(x, n); } function r2(x) { return Math.round(x * 100) / 100; }
  function setup(sim) { var st = sim.state; st.stage = 0; st.m = r2(sim.get('m') + (Math.random() - 0.5) * 0.04); st.paper = r2(0.82 + Math.random() * 0.2); st.final = null; st.short = false; st.V = null; st.anim = 0; }
  function next(sim) {
    var st = sim.state, mis = sim.get('mis');
    if (st.stage === 0) { st.V = sim.get('V'); var nC = st.m / st.unk.M, nBa = 0.50 * st.V / 1000; st.nPpt = Math.min(nC, nBa); st.short = nBa < nC * 0.999; st.stage = 1; st.anim = 1; sim.message('A white solid forms at once: barium carbonate. Next, filter it.'); }
    else if (st.stage === 1) { st.stage = 2; st.anim = 1; sim.message(st.short ? 'Filtered. A test drop of BaCl₂ in the clear filtrate turns it cloudy again: some carbonate was never precipitated.' : 'Filtered and rinsed with a little DI water. A test drop of BaCl₂ in the filtrate stays clear. Next, dry and weigh.'); }
    else if (st.stage === 2) { st.mis = mis; if (mis === 'wet') sim.log('Weighed the filter paper before it was fully dry.'); else if (mis === 'lost') sim.log('Some solid was left behind on the beaker wall and the stirring rod.');
      var ppt = st.nPpt * M_PPT * (mis === 'lost' ? 0.9 : 1) - 0.004; st.final = r2(st.paper + ppt + (mis === 'wet' ? 0.06 + Math.random() * 0.05 : 0) + (Math.random() - 0.5) * 0.008); st.stage = 3;
      sim.message(mis === 'wet' ? 'Weighed while the paper was still damp.' : mis === 'lost' ? 'Dried and weighed, but some solid stayed behind on the beaker wall and the stirring rod.' : 'Dried in the oven at low heat and weighed.'); }
    else sim.message('This run is finished. Record it, then press Reset for a new sample of the same unknown.');
  }

  SimKit.create({
    title: 'Lab: Gravimetric Analysis of a Carbonate',
    tagline: 'Trap the carbonate in a solid, weigh it, and let stoichiometry do the rest.',
    tryFirst: [{ label: 'Do the next step', press: 'Do the next step' }],
    transport: false, clock: false, resetKeepsControls: true,
    controls: [
      { id: 'm', type: 'slider', label: 'Unknown carbonate, about', min: 0.25, max: 0.40, step: 0.01, value: 0.30, unit: 'g', hint: 'The balance shows the exact mass.' },
      { id: 'V', type: 'slider', label: '0.50 M BaCl₂ to add', min: 2, max: 20, step: 0.5, value: 6, unit: 'mL', hint: 'Do step 1 at right first: the volume needed if the whole sample were carbonate, plus 5 mL.' },
      { more: true, id: 'mis', type: 'select', label: 'Common mistakes to try', value: 'none', options: [{ value: 'none', label: 'None' }, { value: 'wet', label: 'Weigh before the paper is fully dry' }, { value: 'lost', label: 'Leave some solid behind in the beaker' }] },
      { type: 'button', label: 'Do the next step', primary: true, onClick: next },
      { type: 'heading', label: 'Help' },
      { id: 'steps', type: 'toggle', label: 'Show the worked analysis', value: false, hint: 'Leave off to do the calculations yourself first.' },
      { id: 'reveal', type: 'toggle', label: 'Ask for the identity of the unknown', value: false }
    ],
    readouts: [{ id: 'm', label: 'Unknown', unit: 'g', fixed: 2 }, { id: 'p', label: 'Filter paper', unit: 'g', fixed: 2 }, { id: 'pp', label: 'Paper + dry solid', unit: 'g', fixed: 2 }],
    table: { title: 'Data table', columns: [{ id: 'm', label: 'Unknown', unit: 'g', fixed: 2 }, { id: 'V', label: 'BaCl₂ added', unit: 'mL', fixed: 1 }, { id: 'p', label: 'Filter paper', unit: 'g', fixed: 2 }, { id: 'pp', label: 'Paper + solid', unit: 'g', fixed: 2 }, { id: 'note', label: 'Notes' }],
      emptyText: 'Finish all three steps, then press Record data point.',
      record: function (sim) { var st = sim.state, mis = st.mis;   /* what actually happened in this run, not what the menu says now */ if (st.stage < 3) { sim.message('Finish the run first.'); return null; } return { m: st.m, V: st.V, p: st.paper, pp: st.final, note: (st.short ? 'filtrate test cloudy' : 'filtrate test clear') + (mis === 'wet' ? ', damp' : mis === 'lost' ? ', solid left behind' : '') }; } },
    about: {
      model: [
        'Net ionic equation: Ba²⁺(aq) + CO₃²⁻(aq) → BaCO₃(s). The cation of the unknown and the chloride ions are spectators.',
        'One mole of BaCO₃ (197.34 g) holds one mole of CO₃²⁻ (60.01 g). Mass of carbonate = mass of solid ÷ 197.34 × 60.01. Percent carbonate = mass of carbonate ÷ mass of unknown × 100.',
        'Barium ion must be in excess so that every carbonate ion is precipitated. If there is too little Ba²⁺, carbonate stays in the filtrate, the solid weighs too little and the percent comes out low.',
        'Calculation 1 treats the whole sample as carbonate. No real compound has that much, so the volume it gives, plus 5 mL, is always enough.',
        'The unknown is one of three soluble carbonates and stays the same until the page is reloaded. Molar masses are standard values.',
        'The balance reads to 0.01 g, and a few milligrams of solid are lost in the wash water, as in the real lab.'
      ],
      limits: [
        'This is a simulation. Dissolved barium compounds are poisonous. Do the real lab only in a school lab with a teacher and goggles.',
        'The solid is assumed to be pure BaCO₃ with nothing else trapped in it.',
        'Drying is shown as complete unless you choose the damp-paper mistake.',
        'With a 0.01 g balance and about half a gram of solid, expect a careful result within 2 or 3 percent of the true value.'
      ],
      tryThis: [
        'Do calculation 1 for your sample mass, set the BaCl₂ volume, and run the lab. What percent carbonate do you get?',
        'Ask for the identity, find the theoretical percent, and calculate your percent error.',
        'Run again with only 4 mL of BaCl₂. Which measured mass changes, and which way does the percent carbonate move?',
        'Weigh while the paper is damp. Trace the error: measured value, calculated mass of carbonate, final percent.',
        'Leave solid behind in the beaker. Trace that error the same way.',
        'Would this procedure work for an unknown sulfate? What would the solid be?'
      ]
    },
    init: function (sim) { var st = sim.state; if (!SimKit._gravUnk) SimKit._gravUnk = UNK[Math.floor(Math.random() * UNK.length)]; st.unk = SimKit._gravUnk; setup(sim); sim.message('The unknown is weighed and dissolved in about 20 mL of water. Set the BaCl₂ volume, then do the next step.'); },
    onControl: function (sim, id) { if (id === 'm') setup(sim); },
    update: function (sim) { var st = sim.state; if (st.anim > 0) { st.anim = Math.max(0, st.anim - 0.012); sim._redraw = true; } sim.readout('m', st.m); sim.readout('p', st.stage >= 1 ? st.paper : NaN); sim.readout('pp', st.final === null ? NaN : st.final); },
    draw: function (sim, ctx) {
      var st = sim.state, x = 345, y, cloud = st.stage === 1 ? 1 - st.anim : 0;
      function line(s, o) { y += (o && o.gap) || 22; D.text(ctx, s, x, y, { size: (o && o.size) || 13.5, bold: o && o.bold, color: (o && o.color) || '#16202b' }); }
      // beaker
      var bx = 40, bw = 120, top = 300, bot = 440;
      ctx.fillStyle = '#e3f0f8'; ctx.fillRect(bx + 3, 350, bw - 6, bot - 353); if (st.stage === 1) { ctx.fillStyle = 'rgba(255,255,255,' + (0.9 * cloud).toFixed(2) + ')'; ctx.fillRect(bx + 3, 350, bw - 6, bot - 353); }
      ctx.strokeStyle = '#51606f'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(bx, top); ctx.lineTo(bx, bot); ctx.lineTo(bx + bw, bot); ctx.lineTo(bx + bw, top); ctx.stroke();
      D.text(ctx, st.stage === 0 ? 'unknown dissolved in water' : st.stage === 1 ? 'white BaCO₃(s) forms' : (st.short ? 'filtrate: test drop turns cloudy' : 'filtrate: test drop stays clear'), bx + bw / 2 + 20, bot + 22, { size: 12, align: 'center', color: st.stage >= 2 && st.short ? C.red : grey });
      // funnel and paper
      var fx = 250, fy = 120; ctx.strokeStyle = '#51606f'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(fx - 55, fy); ctx.lineTo(fx, fy + 80); ctx.lineTo(fx + 55, fy); ctx.moveTo(fx, fy + 80); ctx.lineTo(fx, fy + 130); ctx.stroke();
      if (st.stage >= 1) { ctx.fillStyle = '#fffdf2'; ctx.beginPath(); ctx.moveTo(fx - 48, fy + 3); ctx.lineTo(fx, fy + 74); ctx.lineTo(fx + 48, fy + 3); ctx.closePath(); ctx.fill(); ctx.strokeStyle = '#c9c2a3'; ctx.lineWidth = 1; ctx.stroke(); }
      if (st.stage >= 2) { var h = 30 * (st.stage === 2 ? 1 - st.anim : 1) * Math.min(1, st.nPpt / 0.003); ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.moveTo(fx, fy + 72); ctx.lineTo(fx - h * 0.68, fy + 72 - h); ctx.lineTo(fx + h * 0.68, fy + 72 - h); ctx.closePath(); ctx.fill(); ctx.strokeStyle = '#9aa5b1'; ctx.stroke(); }
      D.text(ctx, 'funnel and filter paper', fx, fy - 12, { size: 12, align: 'center', color: grey });
      // balance
      ctx.fillStyle = '#2b3642'; D.roundRect(ctx, 30, 60, 150, 70, 8); ctx.fill(); D.text(ctx, st.stage === 3 ? f2(st.final) + ' g' : st.stage >= 1 ? f2(st.paper) + ' g' : f2(st.m) + ' g', 105, 104, { size: 22, bold: true, align: 'center', color: '#9be7a0' });
      D.text(ctx, st.stage === 3 ? 'paper + dry solid' : st.stage >= 1 ? 'filter paper alone' : 'unknown carbonate', 105, 150, { size: 12, align: 'center', color: grey });
      D.text(ctx, 'Step ' + Math.min(3, st.stage + 1) + ' of 3: ' + ['add BaCl₂', 'filter and rinse', 'dry and weigh', 'done'][st.stage], 30, 36, { size: 14, bold: true });
      if (sim.get('reveal')) D.text(ctx, 'The unknown is ' + st.unk.name + ', ' + st.unk.f + '.', 30, 488, { size: 13, color: C.blue });
      // panel
      var show = sim.get('steps'); D.text(ctx, show ? 'Worked analysis' : 'Your job', x, 34, { size: 16, bold: true }); y = 42;
      if (!show) { line('Ba²⁺(aq) + CO₃²⁻(aq) → BaCO₃(s)', { bold: true }); line('1. Before adding BaCl₂: if the whole sample were CO₃²⁻', { gap: 30 }); line('    (60.01 g/mol), what volume of 0.50 M BaCl₂ would', { gap: 18 }); line('    react with it? Add that volume plus 5 mL.', { gap: 18 });
        line('2. Mass of solid = (paper + solid) − paper.'); line('3. Mass of solid → mol BaCO₃ (197.34 g/mol)'); line('    → mol CO₃²⁻ (1 : 1) → g CO₃²⁻.', { gap: 18 }); line('4. Percent CO₃²⁻ = g CO₃²⁻ ÷ g unknown × 100.'); line('5. Ask for the identity. Theoretical percent, percent error.'); return; }
      var v1 = st.m / M_CO3 / 0.50 * 1000; line('Step 1, excess reagent: ' + f2(st.m) + ' g ÷ 60.01 g/mol = ' + sg(st.m / M_CO3, 3) + ' mol'); line('÷ 0.50 M = ' + v1.toFixed(1) + ' mL.   Add ' + v1.toFixed(1) + ' + 5 = ' + (v1 + 5).toFixed(1) + ' mL.', { gap: 19, bold: true, color: C.blue });
      if (st.stage < 3) { line('Finish the run to see the rest.', { color: grey, gap: 30 }); return; }
      var ppt = st.final - st.paper, mC = ppt / M_PPT * M_CO3, pct = mC / st.m * 100, th = M_CO3 / st.unk.M * 100;
      line('solid = ' + f2(st.final) + ' − ' + f2(st.paper) + ' = ' + f2(ppt) + ' g BaCO₃', { gap: 30 });
      line(f2(ppt) + ' g ÷ 197.34 g/mol = ' + sg(ppt / M_PPT, 3) + ' mol BaCO₃'); line('= ' + sg(ppt / M_PPT, 3) + ' mol CO₃²⁻ × 60.01 g/mol = ' + sg(mC, 3) + ' g CO₃²⁻', { gap: 19 });
      line('percent CO₃²⁻ = ' + sg(mC, 3) + ' ÷ ' + f2(st.m) + ' × 100 = ' + pct.toFixed(1) + '%', { bold: true, color: C.red });
      if (sim.get('reveal')) { line('theoretical: 60.01 ÷ ' + st.unk.M.toFixed(2) + ' × 100 = ' + th.toFixed(1) + '%', { gap: 28 }); line('percent error = ' + Math.abs((pct - th) / th * 100).toFixed(1) + '% ' + (pct < th ? 'low' : 'high')); } else line('Ask for the identity to find the percent error.', { color: grey, gap: 28 });
      if (st.short) { line('Too little Ba²⁺: carbonate stayed in the filtrate, so the', { size: 12.5, color: C.red, gap: 26 }); line('solid weighs too little and the percent is too low.', { size: 12.5, color: C.red, gap: 17 }); }
      if (sim.state.mis === 'wet') { line('Damp paper: the final mass is too high, so the mass of', { size: 12.5, color: C.red, gap: 26 }); line('solid and the percent carbonate are too high.', { size: 12.5, color: C.red, gap: 17 }); }
      if (sim.state.mis === 'lost') { line('Solid left behind: the final mass is too low, so the', { size: 12.5, color: C.red, gap: 26 }); line('percent carbonate is too low.', { size: 12.5, color: C.red, gap: 17 }); }
    }
  });
})();
