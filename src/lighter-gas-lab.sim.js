// TITLE: Lab: Molar Mass of the Gas in a Lighter
// Release gas from a lighter under water, collect it in an upside-down cylinder, and use mass, volume, temperature and pressure to find its molar mass.
(function () {
  'use strict';
  var C = SimKit.colors, D = SimKit.draw, grey = '#51606f', R_ATM = 0.08206;
  var VP = { 17: 14.5, 18: 15.5, 19: 16.5, 20: 17.5, 21: 18.7, 22: 19.8, 23: 21.1, 24: 22.4, 25: 23.8, 26: 25.2, 27: 26.7, 28: 28.4, 29: 30.0, 30: 31.8 };   // torr, measured
  var M_BUT = 58.12, M_PRO = 44.10, SURF = 290, FLOOR = 470, PX_ML = 1.9, PX_CM = 1.9 * 100 / 18, TORR_PER_CM = 0.7356, SOLUBLE = 0.015;
  var LEN = 100 * PX_ML + 26, VCAP = LEN / PX_ML, CX = 190, CW = 64;   // cylinder: 100 mL of marks plus an unmarked part near the mouth
  // R in three pressure units. Same constant: 1 atm = 760 torr = 101.325 kPa.
  var RU = {
    atm: { R: 0.08206, unit: 'atm', Rtext: '0.08206 L·atm/(mol·K)', conv: function (t) { return t / 760; }, how: function (t) { return t.toFixed(1) + ' torr × (1 atm ÷ 760 torr) = ' + (t / 760).toFixed(4) + ' atm'; }, dp: 4 },
    kPa: { R: 8.314, unit: 'kPa', Rtext: '8.314 L·kPa/(mol·K)', conv: function (t) { return t * 101.325 / 760; }, how: function (t) { return t.toFixed(1) + ' torr × (101.325 kPa ÷ 760 torr) = ' + (t * 101.325 / 760).toFixed(2) + ' kPa'; }, dp: 2 },
    torr: { R: 62.36, unit: 'torr', Rtext: '62.36 L·torr/(mol·K)', conv: function (t) { return t; }, how: function (t) { return t.toFixed(1) + ' torr (no conversion needed: R is already in torr)'; }, dp: 1 }
  };
  function f1(x) { return SimKit.fixed(x, 1); } function f3(x) { return SimKit.fixed(x, 3); } function sg(x, n) { return SimKit.fmt(x, n); }
  function r3(x) { return Math.round(x * 1000) / 1000; }
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function clockNow() { var d = new Date(); return pad(d.getHours()) + ':' + pad(d.getMinutes()) + ':' + pad(d.getSeconds()); }

  // One lighter for the whole session. It is chosen when the page opens and kept through every trial and every Reset.
  var SESSION = null;
  function session() {
    if (!SESSION) {
      var x = Math.random() < 0.5 ? 0 : 0.1 + Math.round(Math.random() * 20) / 100;
      SESSION = { x: x, M: x * M_PRO + (1 - x) * M_BUT, mass: 15.8 + Math.random() * 1.2, trialNo: 0, log: [] };
    }
    return SESSION;
  }

  function topY(sim) { return SURF - sim.get('h') * PX_CM; }
  function mouthY(sim) { return topY(sim) + LEN; }
  function isOut(sim) { return mouthY(sim) <= SURF; }
  function TK(sim) { return sim.get('Tw') + 273.15; }
  // Gas volume in mL for everything trapped (lighter gas + any air), at the pressure set by the water levels.
  function solve(sim, ntot) {
    var V = 0, hcm = 0, i, ty = topY(sim);
    for (i = 0; i < 12; i++) { hcm = (SURF - (ty + V * PX_ML)) / PX_CM; V = ntot * R_ATM * TK(sim) / ((sim.get('Pb') - TORR_PER_CM * hcm - VP[sim.get('Tw')]) / 760) * 1000; }
    return { V: V, hcm: (SURF - (ty + V * PX_ML)) / PX_CM };
  }
  function volume(sim) {
    var tr = sim.state.tr, ntot = tr.n + tr.air;
    if (isOut(sim)) return { V: tr.vout || 0, hcm: 0, out: true };
    if (ntot <= 0) return { V: 0, hcm: 0 };
    var v = solve(sim, ntot); if (v.V > VCAP) v = { V: VCAP, hcm: (SURF - mouthY(sim)) / PX_CM };
    return v;
  }
  function readV(V) { return Math.round(V * 2) / 2; }
  function readable(v) { return !v.out && v.V > 0 && v.V <= 100; }

  // Every mistake is logged the moment it happens, with the clock time and the trial number.
  function logEvent(sim, kind, text) {
    var st = sim.state, e = { time: clockNow(), trial: st.trialNo, kind: kind, text: text };
    session().log.push(e); if (st.tr) st.tr.events.push(e);
    renderLog(sim); renderCalc(sim);
  }
  function newTrial(sim) {
    var s = session(); s.trialNo += 1; sim.state.trialNo = s.trialNo;
    sim.state.tr = { before: null, after: null, n: 0, air: 0, released: 0, bubbles: 0, events: [], out: false, vout: 0, spilling: false, recorded: false };
  }
  // Physics that runs whenever the cylinder moves or gas is added: air getting in, gas spilling out of the mouth.
  function physics(sim, tick) {
    var tr = sim.state.tr; if (!tr) return;
    if (isOut(sim)) {
      if (!tr.out) {
        tr.out = true; tr.spilling = false; tr.vout = tr.n + tr.air > 0 ? Math.min(VCAP, solve(sim, tr.n + tr.air).V) : 0;
        logEvent(sim, 'air', 'Cylinder mouth lifted out of the water. Water started draining out and room air got in' + (tr.n > 0 ? ', and collected gas started spilling out.' : '.'));
      }
      // While the mouth is out, the water column falls out (about a second) and room air takes its place.
      // Lighter gas is about twice as dense as air, so it slowly pours out of the open mouth.
      if (!tick) return;
      var dt = 1 / 60; tr.vout += (VCAP - tr.vout) * (1 - Math.exp(-dt / 0.5)); tr.n *= Math.exp(-dt / 3);
      var nfull = ((sim.get('Pb') - VP[sim.get('Tw')]) / 760) * (tr.vout / 1000) / (R_ATM * TK(sim));
      tr.n = Math.min(tr.n, nfull); tr.air = Math.max(0, nfull - tr.n);
      return;
    } else if (tr.out) {
      tr.out = false;
      logEvent(sim, 'air', 'Cylinder put back in the water with air trapped inside. The volume now includes air.');
    }
    if (!tr.out && tr.n + tr.air > 0) {
      var v = solve(sim, tr.n + tr.air);
      if (v.V > VCAP) {
        var hm = (SURF - mouthY(sim)) / PX_CM, P = (sim.get('Pb') - TORR_PER_CM * hm - VP[sim.get('Tw')]) / 760, nmax = P * (VCAP / 1000) / (R_ATM * TK(sim)), k = nmax / (tr.n + tr.air);
        tr.n *= k; tr.air *= k; tr.bubbles = Math.max(tr.bubbles, 0.4);
        if (!tr.spilling) { tr.spilling = true; logEvent(sim, 'spill', 'Gas bubbled out from under the cylinder (the water level inside reached the mouth).'); }
      } else if (v.V < VCAP - 2) tr.spilling = false;
    }
  }

  function weigh(sim) {
    var st = sim.state, tr = st.tr, s = session();
    if (tr.before === null) { tr.before = r3(s.mass + 0.004 + (Math.random() - 0.5) * 0.002); sim.message('Dried the same way as always, waited 2 minutes: ' + f3(tr.before) + ' g. Now release gas under the cylinder.'); return; }
    if (tr.released === 0) { sim.message('Release some gas before the second weighing.'); return; }
    if (tr.after !== null) { sim.message('This trial already has both masses. Record it, then start a new trial.'); return; }
    var damp = sim.get('damp'); s.mass -= tr.released; tr.after = r3(s.mass + 0.004 + (Math.random() - 0.5) * 0.002 + (damp ? 0.035 + Math.random() * 0.03 : 0));
    if (damp) logEvent(sim, 'damp', 'Second weighing done with the lighter still damp.');
    sim.message((damp ? 'Weighed while still damp: ' : 'Dried, waited 2 minutes: ') + f3(tr.after) + ' g. Match the water levels, read the volume, then record the trial.');
    renderCalc(sim);
  }
  function squeeze(sim) {
    var st = sim.state, tr = st.tr; if (tr.before === null) { sim.message('Weigh the lighter first. The mass before is half your answer.'); return; } if (tr.after !== null) { sim.message('You already weighed the lighter for this trial.'); return; }
    var n = 0.00036 + Math.random() * 0.00014; tr.released += n * session().M; tr.bubbles = 0.7;
    if (isOut(sim)) { logEvent(sim, 'lost', 'Gas released while the cylinder was out of the water. All of it escaped into the room.'); sim.message('The cylinder is out of the water, so that gas went into the room. The lighter still lost the mass.'); return; }
    var esc = sim.get('escape'); tr.n += n * (1 - SOLUBLE) * (esc ? 0.86 : 1);
    if (esc) logEvent(sim, 'lost', 'Some bubbles missed the mouth of the cylinder.');
    physics(sim);
    var v = volume(sim);
    sim.message(esc ? 'Some bubbles slipped past the mouth of the cylinder.' : (v.V > 100 ? 'The water level is past the last mark. You cannot read this volume.' : 'Gas collected. Aim for 70 to 90 mL.'));
  }

  // ---------- copyable panels (plain page text, not drawn on the picture) ----------
  var ui = null;
  function copyText(text, btn, label) {
    var done = function () { btn.textContent = 'Copied'; setTimeout(function () { btn.textContent = label; }, 1200); };
    var fallback = function () { var ta = document.createElement('textarea'); ta.value = text; document.body.appendChild(ta); ta.select(); try { document.execCommand('copy'); done(); } catch (e) {} document.body.removeChild(ta); };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(done, fallback); else fallback();
  }
  function card(title, btnLabel, getText) {
    var c = document.createElement('div'); c.className = 'sk-card';
    var h = document.createElement('h2'); h.textContent = title; c.appendChild(h);
    var row = document.createElement('div'); row.className = 'sk-btnrow'; row.style.marginBottom = '8px';
    var b = document.createElement('button'); b.className = 'sk-btn'; b.type = 'button'; b.textContent = btnLabel; row.appendChild(b); c.appendChild(row);
    b.addEventListener('click', function () { copyText(getText(), b, btnLabel); });
    var body = document.createElement('div'); body.style.whiteSpace = 'pre-wrap'; body.style.userSelect = 'text'; body.style.fontVariantNumeric = 'tabular-nums'; body.style.lineHeight = '1.5';
    body.style.maxHeight = '380px'; body.style.overflow = 'auto'; body.style.border = '1px solid #d5dbe2'; body.style.borderRadius = '8px'; body.style.padding = '8px 10px';
    c.appendChild(body); return { card: c, body: body };
  }
  function buildUI(sim) {
    if (ui || !sim._tableCard || !sim._tableCard.parentNode) return;
    var calc = card('Calculations', 'Copy calculations', function () { return calcText(sim) + '\n\nError log\n' + logText(); });
    var log = card('Error log', 'Copy log', function () { return logText(); });
    var parent = sim._tableCard.parentNode, next = sim._tableCard.nextSibling;
    parent.insertBefore(log.card, next); parent.insertBefore(calc.card, next);
    ui = { log: log.body, calc: calc.body };
  }
  function logText() {
    var L = session().log; if (!L.length) return 'No mistakes logged yet. Every mistake shows up here the moment it happens.';
    return L.map(function (e) { return e.time + '   Trial ' + e.trial + '   ' + e.text; }).join('\n');
  }
  function renderLog(sim) { buildUI(sim); if (ui) ui.log.textContent = logText(); }

  // Worked analysis for one trial, written with the R the student picked.
  function trialCalc(d, ru, own) {
    var u = RU[ru], mg = d.mb - d.ma, pw = VP[d.T], pg = d.P - pw, Pu = u.conv(pg), V = d.V, T = d.T + 273.15, n = Pu * (V / 1000) / (u.R * T), M = mg / n, out = [];
    out.push('Trial ' + d.trial + (d.recorded ? '' : ' (not recorded yet)'));
    out.push('  mass of gas = ' + f3(d.mb) + ' g − ' + f3(d.ma) + ' g = ' + f3(mg) + ' g');
    out.push('  P(gas) = P(barometer) − P(water vapor) = ' + d.P + ' torr − ' + pw.toFixed(1) + ' torr = ' + pg.toFixed(1) + ' torr');
    out.push('         = ' + u.how(pg));
    out.push('  V = ' + f1(V) + ' mL = ' + (V / 1000).toFixed(4) + ' L      T = ' + d.T + ' °C + 273.15 = ' + T.toFixed(2) + ' K');
    out.push('  n = PV ÷ RT = (' + Pu.toFixed(u.dp) + ' ' + u.unit + ')(' + (V / 1000).toFixed(4) + ' L) ÷ (' + u.Rtext + ' × ' + T.toFixed(2) + ' K) = ' + sg(n, 3) + ' mol');
    out.push('  M = mass ÷ n = ' + f3(mg) + ' g ÷ ' + sg(n, 3) + ' mol = ' + M.toFixed(1) + ' g/mol');
    if (own) { var err = (M - own) / own * 100; out.push('  Against this lighter, ' + own.toFixed(2) + ' g/mol: ' + Math.abs(err).toFixed(1) + '% ' + (err < 0 ? 'low' : 'high')); }
    else out.push('  Compare with butane, 58.12 g/mol, and propane, 44.10 g/mol. Turn on “Reveal what is in this lighter” to get the percent error.');
    if (M < M_BUT && M > M_PRO) out.push('  If it is a blend: X(propane) = (58.12 − ' + M.toFixed(1) + ') ÷ 14.02 = ' + ((M_BUT - M) / 14.02).toFixed(2));
    var k = d.kinds;
    if (Math.abs(d.dh) > 0.3) out.push('  ! Levels not matched (inside ' + f1(Math.abs(d.dh)) + ' cm ' + (d.dh > 0 ? 'higher' : 'lower') + '): the gas was not at barometric pressure, so the volume is ' + (d.dh > 0 ? 'too large and M comes out too low.' : 'too small and M comes out too high.'));
    if (k.damp) out.push('  ! Damp lighter: the second mass is too high, the mass of gas is too small, and M comes out too low.');
    if (k.lost) out.push('  ! Lost gas: the mass left the lighter but the volume was not collected. Moles are too few, so M comes out too high.');
    if (k.spill) out.push('  ! Gas bubbled out from under the cylinder: mass counted, volume not, so M comes out too high.');
    if (k.air) out.push('  ! Air got into the cylinder: the volume includes air that never came from the lighter, which pushes M too low. Gas that spilled out pushes it too high. Which won?');
    if (!k.damp && !k.lost && !k.spill && !k.air && Math.abs(d.dh) <= 0.3) out.push('  No mistakes logged for this trial.');
    return out.join('\n');
  }
  function kindsOf(events) { var k = {}; events.forEach(function (e) { k[e.kind] = true; }); return k; }
  function calcText(sim) {
    var ru = sim.get('Ru'), parts = [], own = sim.get('reveal') ? session().M : 0;
    parts.push('R = ' + RU[ru].Rtext + '. It is the same constant as 0.08206 L·atm/(mol·K) = 8.314 L·kPa/(mol·K) = 62.36 L·torr/(mol·K), because 1 atm = 760 torr = 101.325 kPa. Use the R whose pressure unit matches your P.');
    sim.rows.forEach(function (r) { if (r.calc) parts.push(trialCalc(r.calc, ru, own)); });
    var cur = currentData(sim); if (cur && !sim.state.tr.recorded) parts.push(trialCalc(cur, ru, own));
    if (parts.length === 1) parts.push('Finish a trial (weigh, collect, match the levels, weigh again) and the steps appear here with your numbers.');
    return parts.join('\n\n');
  }
  function renderCalc(sim) {
    buildUI(sim); if (!ui || !sim.state.tr) return;
    var t = sim.get('steps') ? calcText(sim) : 'Turn on “Show the worked analysis” to see the steps for every trial with your numbers. Leave it off to do the calculations yourself first.';
    if (ui.calc.textContent !== t) ui.calc.textContent = t;
  }
  function currentData(sim) {
    var tr = sim.state.tr; if (!tr || tr.after === null) return null; var v = volume(sim); if (!readable(v)) return null;
    return { trial: sim.state.trialNo, mb: tr.before, ma: tr.after, V: readV(v.V), T: sim.get('Tw'), P: sim.get('Pb'), dh: v.hcm, kinds: kindsOf(tr.events), recorded: false };
  }

  SimKit.create({
    title: 'Lab: Molar Mass of the Gas in a Lighter', copyButton: false,   // this lab has its own Calculations and Error log cards
    tagline: 'Simulation only: never try this outside a supervised lab. Weigh a lighter, trap its gas, find the molar mass.',
    tryFirst: [{ label: 'Dry and weigh the lighter', press: 'Dry and weigh the lighter' }],
    dt: 1 / 60, clock: false, transport: false,
    controls: [
      { id: 'Tw', type: 'slider', label: 'Water temperature', min: 17, max: 30, step: 1, value: 21, unit: '°C' },
      { id: 'Pb', type: 'slider', label: 'Barometric pressure posted', min: 745, max: 770, step: 1, value: 758, unit: 'torr' },
      { type: 'button', label: 'Dry and weigh the lighter', onClick: weigh },
      { type: 'button', label: 'Release gas (one squeeze)', primary: true, onClick: squeeze },
      { id: 'h', type: 'slider', label: 'Raise or lower the cylinder', min: 3.5, max: 24, step: 0.1, value: 15, format: function (v) { return 'top is ' + Number(v).toFixed(1) + ' cm above the sink water'; }, hint: 'Move it until the water level inside matches the level outside. Nothing stops you from lifting it right out of the water.' },
      { type: 'button', label: 'New trial (refill the cylinder)', onClick: function (sim) { newTrial(sim); sim.set('h', 15); physics(sim); renderCalc(sim); sim.message('Trial ' + sim.state.trialNo + ': cylinder refilled with water, no air bubble. Same lighter. Weigh it.'); } },
      { more: true, id: 'Ru', type: 'select', label: 'Gas constant R for the worked analysis', value: 'atm', options: [{ value: 'atm', label: 'R = 0.08206 L·atm/(mol·K)' }, { value: 'kPa', label: 'R = 8.314 L·kPa/(mol·K)' }, { value: 'torr', label: 'R = 62.36 L·torr/(mol·K)' }], hint: 'One constant, three pressure units (1 atm = 760 torr = 101.325 kPa). Pick the one that matches the pressure unit you use.' },
      { more: true, type: 'heading', label: 'Mistakes to try' },
      { more: true, id: 'damp', type: 'toggle', label: 'Leave the lighter damp for the second weighing', value: false },
      { more: true, id: 'escape', type: 'toggle', label: 'Let some bubbles miss the cylinder', value: false, hint: 'Every mistake is logged the moment it happens, even if you switch this off again.' },
      { type: 'heading', label: 'Help' },
      { id: 'steps', type: 'toggle', label: 'Show the worked analysis', value: false, hint: 'Leave off to do the calculations yourself first.' },
      { more: true, id: 'reveal', type: 'toggle', label: 'Reveal what is in this lighter', value: false }
    ],
    readouts: [
      { id: 'tn', label: 'Trial', unit: '', fixed: 0 },
      { id: 'mb', label: 'Lighter before', unit: 'g', fixed: 3 },
      { id: 'ma', label: 'Lighter after', unit: 'g', fixed: 3 },
      { id: 'V', label: 'Gas volume read', unit: 'mL', fixed: 1 },
      { id: 'dh', label: 'Inside level above outside level', unit: 'cm', fixed: 1 }
    ],
    table: {
      title: 'Data table',
      columns: [{ id: 'trial', label: 'Trial', fixed: 0 }, { id: 'mb', label: 'Before', unit: 'g', fixed: 3 }, { id: 'ma', label: 'After', unit: 'g', fixed: 3 }, { id: 'V', label: 'Gas volume', unit: 'mL', fixed: 1 }, { id: 'T', label: 'Water', unit: '°C', fixed: 0 }, { id: 'P', label: 'Barometer', unit: 'torr', fixed: 0 }, { id: 'note', label: 'Notes (from the error log)' }],
      emptyText: 'Finish a trial (both masses and a volume), then press Record data point.',
      record: function (sim) {
        var tr = sim.state.tr, v = volume(sim);
        if (tr.after === null) { sim.message('Weigh the lighter again after collecting the gas.'); return null; }
        if (v.out) { sim.message('The cylinder is out of the water. There is no volume to read.'); return null; }
        if (!readable(v)) { sim.message('The water level is not on the scale, so there is no volume to read.'); return null; }
        if (Math.abs(v.hcm) > 0.3) logEvent(sim, 'levels', 'Volume read with the inside level ' + f1(Math.abs(v.hcm)) + ' cm ' + (v.hcm > 0 ? 'above' : 'below') + ' the outside level.');
        var d = currentData(sim); d.recorded = true; tr.recorded = true;
        var k = d.kinds, notes = [Math.abs(v.hcm) > 0.3 ? 'levels not matched' : 'levels matched'];
        if (k.damp) notes.push('damp'); if (k.lost) notes.push('gas lost'); if (k.spill) notes.push('gas spilled from mouth'); if (k.air) notes.push('air in cylinder');
        return { trial: d.trial, mb: d.mb, ma: d.ma, V: d.V, T: d.T, P: d.P, note: notes.join(', '), calc: d };
      },
      onChange: function (sim) { renderCalc(sim); }
    },
    about: {
      model: [
        'Mass of gas = mass of the lighter before − mass after. Moles of gas come from n = PV/RT. Molar mass = mass ÷ moles.',
        'R is one constant written in three pressure units: 0.08206 L·atm/(mol·K) = 8.314 L·kPa/(mol·K) = 62.36 L·torr/(mol·K), since 1 atm = 760 torr = 101.325 kPa. The worked analysis uses the one picked in the controls.',
        'Gas collected over water is mixed with water vapor. By Dalton’s law, P(gas) = P(barometer) − P(water vapor) at the water temperature. The vapor pressures are measured values.',
        'The gas is at barometric pressure only when the water level inside the cylinder matches the level outside. Each centimeter of extra water height inside lowers the gas pressure by 0.74 torr, so the gas expands and the volume reads too large.',
        'The lighter holds either pure butane (58.12 g/mol) or butane blended with 10 to 30 mole percent propane (44.10 g/mol). It is chosen once when the page opens and stays the same for every trial and every Reset, like one real lighter. Reload the page for a different lighter.',
        'Nothing stops the cylinder. Lift its mouth out of the water and the water starts draining out as room air takes its place. Put it back and the trapped air is counted in the volume. Raise it far enough, or add too much gas, and gas bubbles out from under the mouth.',
        'Every mistake (damp weighing, bubbles missing the cylinder, gas released into the room, air let in, gas spilled from the mouth, levels not matched at the reading) is logged the moment it happens, with the clock time and the trial number. The notes in the data table and the warnings in the worked analysis come from that log, not from where the switches are at the end.',
        'The balance reads to 0.001 g and the cylinder to 0.5 mL. The same thin film of water is on the lighter at every careful weighing, so it cancels.',
        'About 1.5% of the gas dissolves in the water on the way up, as a small real loss.'
      ],
      limits: [
        'This is a simulation. Lighter gas is flammable. The real lab is done only in a school lab with a teacher, goggles, good ventilation and no flames or sparks nearby. Do not try it at home.',
        'The gas is treated as ideal. Real butane near room temperature deviates by about 3%, which makes a real result come out slightly high.',
        'n-Butane and isobutane have the same molar mass, so this experiment cannot tell them apart.',
        'Each squeeze releases a random amount, roughly 9 to 13 mL.',
        'Temperature of the gas is taken as the water temperature.',
        'When the mouth leaves the water, the water column drains out in about a second and room air takes its place, so a quick lift lets in a little air and a long one fills the cylinder. Lighter gas is about twice as dense as air, so the model lets it pour out of the open mouth at a steady rate. Real flow and mixing are messier.'
      ],
      tryThis: [
        'Run a careful trial: weigh, collect 70 to 90 mL, match the levels, weigh again. Calculate the molar mass. Which hydrocarbon is it closest to?',
        'Run three trials on the same lighter. How well do they agree? Is a result below 58.12 better explained by error or by a blend?',
        'Do the calculation with R in atm, then in torr, then in kPa. Do you get the same molar mass? Why?',
        'Skip the water vapor correction in your calculation. Does the molar mass come out too high or too low? Why?',
        'Leave the cylinder high so the inside level is well above the outside level. What happens to the volume reading and to the molar mass?',
        'Lift the cylinder right out of the water after collecting gas, then put it back. What is in it now, and which way does the molar mass move?',
        'Leave the lighter damp for the second weighing. Which measured value is wrong, and which way does the molar mass move?',
        'Let bubbles escape. The mass was lost but the volume was not collected. Too high or too low?',
        'The balance is ±0.001 g on about 0.2 g. The cylinder is ±0.5 mL on about 80 mL. Which limits your precision?'
      ]
    },

    init: function (sim) {
      var s = session(); sim.state.x = s.x; sim.state.M = s.M; newTrial(sim); sim.set('h', 15);
      renderLog(sim); renderCalc(sim);
      sim.message(s.trialNo === 1 ? 'Start by drying and weighing the lighter.' : 'Trial ' + s.trialNo + ', same lighter as before. Dry and weigh it.');
    },
    onControl: function (sim, id) { if (id === 'h' || id === 'Tw' || id === 'Pb') physics(sim); renderCalc(sim); },
    update: function (sim) {
      var tr = sim.state.tr; physics(sim, true); var v = volume(sim); if (tr.bubbles > 0) { tr.bubbles -= 1 / 60; sim._redraw = true; }
      if (!ui) { renderLog(sim); renderCalc(sim); }
      sim.readout('tn', sim.state.trialNo);
      sim.readout('mb', tr.before === null ? NaN : tr.before); sim.readout('ma', tr.after === null ? NaN : tr.after);
      sim.readout('V', readable(v) ? readV(v.V) : NaN); sim.readout('dh', !v.out && tr.n + tr.air > 0 ? v.hcm : NaN);
    },

    draw: function (sim, ctx) {
      var st = sim.state, tr = st.tr, v = volume(sim), ty = topY(sim), my = ty + LEN, cx0 = CX, cw = CW, yin = ty + v.V * PX_ML, i, x = 345, y, has = tr.n + tr.air > 0;
      function line(s, o) { y += (o && o.gap) || 21; D.text(ctx, s, x, y, { size: (o && o.size) || 13, bold: o && o.bold, color: (o && o.color) || '#16202b' }); }
      // sink water
      ctx.fillStyle = '#d7ecf7'; ctx.fillRect(30, SURF, 280, FLOOR - SURF);
      // cylinder contents: gas (or air) above, water below. Above the sink level the water is held up by air pressure.
      ctx.fillStyle = tr.air > 0 ? '#fbf3e6' : '#f3f7fa'; ctx.fillRect(cx0, ty, cw, Math.max(0, Math.min(yin, my) - ty));
      ctx.fillStyle = '#d7ecf7'; ctx.fillRect(cx0, yin, cw, Math.max(0, my - yin));
      // sink walls
      ctx.strokeStyle = '#7b8794'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(30, SURF - 24); ctx.lineTo(30, FLOOR); ctx.lineTo(310, FLOOR); ctx.lineTo(310, SURF - 24); ctx.stroke();
      ctx.strokeStyle = C.blue; ctx.lineWidth = 1; ctx.setLineDash([5, 4]); ctx.beginPath(); ctx.moveTo(30, SURF); ctx.lineTo(310, SURF); ctx.stroke(); ctx.setLineDash([]); D.text(ctx, 'sink level', 36, SURF - 5, { size: 11, color: C.blue });
      // cylinder glass and marks (closed end at the top)
      ctx.strokeStyle = '#51606f'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(cx0, my); ctx.lineTo(cx0, ty); ctx.lineTo(cx0 + cw, ty); ctx.lineTo(cx0 + cw, my); ctx.stroke();
      ctx.lineWidth = 1; for (i = 2; i <= 100; i += 2) { var yy = ty + i * PX_ML, ln = i % 10 === 0 ? 18 : 8; ctx.beginPath(); ctx.moveTo(cx0 + cw, yy); ctx.lineTo(cx0 + cw - ln, yy); ctx.stroke(); if (i % 10 === 0) D.text(ctx, String(i), cx0 + cw + 6, yy + 4, { size: 11 }); }
      if (has && !v.out) {
        ctx.strokeStyle = C.red; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(cx0 - 34, yin); ctx.lineTo(cx0 + cw, yin); ctx.stroke();
        D.text(ctx, readable(v) ? f1(readV(v.V)) + ' mL' : 'off scale', cx0 - 8, yin - 6, { size: 13, bold: true, align: 'right', color: C.red });
        D.text(ctx, tr.air > 0 ? 'gas + air' : 'gas', cx0 + cw / 2 - 6, ty + Math.min(v.V * PX_ML / 2 + 5, 40), { size: 12, align: 'center', color: tr.air > 0 ? C.orange : grey });
      }
      if (v.out && v.V > 8) D.text(ctx, tr.n > 0 ? 'gas + air' : 'air', cx0 + cw / 2 - 6, ty + Math.min(v.V * PX_ML / 2 + 5, 40), { size: 12, align: 'center', color: C.orange });
      // lighter (held under the mouth, or near the bottom of the sink when the cylinder is out) and bubbles
      var lx = cx0 + 20, ly = v.out ? 430 : Math.min(my + 16, 432); ctx.fillStyle = '#E4572E'; D.roundRect(ctx, lx, ly, 18, 32, 4); ctx.fill(); ctx.fillStyle = '#9aa5b1'; ctx.fillRect(lx + 2, ly - 7, 14, 8);
      if (tr.bubbles > 0) {
        var stop = v.out ? SURF : yin; ctx.strokeStyle = '#6b7b8c'; ctx.fillStyle = '#ffffff';
        for (i = 0; i < 6; i++) { var by = ly - 10 - ((0.7 - tr.bubbles) * 300 + i * 22) % Math.max(20, ly - stop - 10), bxx = lx + 9 + Math.sin(i * 2.1) * 10 + (sim.get('escape') && !v.out && i % 3 === 0 ? 70 : 0); ctx.beginPath(); ctx.arc(bxx, by, 3.5, 0, 6.3); ctx.fill(); ctx.stroke(); }
        if (tr.spilling && !v.out) for (i = 0; i < 3; i++) { ctx.beginPath(); ctx.arc(cx0 + cw + 8 + i * 6, my - 8 - ((0.4 - tr.bubbles) * 200 + i * 30) % Math.max(20, my - SURF), 3, 0, 6.3); ctx.fill(); ctx.stroke(); }
      }
      // thermometer and barometer notes
      D.text(ctx, 'Water: ' + sim.get('Tw') + ' °C', 34, 26, { size: 13, bold: true }); D.text(ctx, 'Barometer: ' + sim.get('Pb') + ' torr', 34, 44, { size: 13, bold: true });
      if (v.out) D.text(ctx, 'Cylinder is out of the water: air is getting in.', 34, 490, { size: 12.5, bold: true, color: C.red });
      else if (has) D.text(ctx, Math.abs(v.hcm) <= 0.3 ? 'Levels match: gas is at barometric pressure.' : (v.hcm > 0 ? 'Inside level is higher: gas pressure is below barometric.' : 'Inside level is lower: gas pressure is above barometric.'), 34, 490, { size: 12.5, bold: true, color: Math.abs(v.hcm) <= 0.3 ? C.green : C.orange });
      // right panel: the job and reference data. The worked steps live in the Calculations box below, where they can be copied.
      var u = RU[sim.get('Ru')];
      D.text(ctx, 'Your job', x, 30, { size: 16, bold: true }); y = 36;
      line('1. Mass of gas = mass before − mass after.'); line('2. P(gas) = P(barometer) − P(water vapor), in ' + u.unit + '.'); line('3. Volume in liters, temperature in kelvin.');
      line('4. n = PV ÷ RT     R = ' + u.Rtext); line('5. Molar mass = mass ÷ n.');
      line('R = 0.08206 L·atm/(mol·K) = 8.314 L·kPa/(mol·K) = 62.36 L·torr/(mol·K)', { size: 11.5, color: grey, gap: 22 });
      line('because 1 atm = 760 torr = 101.325 kPa. Match R to your pressure unit.', { size: 11.5, color: grey, gap: 15 });
      line('Vapor pressure of water (torr)', { bold: true, gap: 28 });
      var keys = Object.keys(VP), row = ''; for (i = 0; i < keys.length; i++) { row += keys[i] + ' °C: ' + VP[keys[i]].toFixed(1) + '     '; if (i % 4 === 3 || i === keys.length - 1) { line(row, { size: 12, gap: 18 }); row = ''; } }
      line('Candidates (g/mol)', { bold: true, gap: 28 }); line('propane C₃H₈ 44.10     butane C₄H₁₀ 58.12', { size: 12.5, gap: 18 }); line('isobutane C₄H₁₀ 58.12     pentane C₅H₁₂ 72.15', { size: 12.5, gap: 18 });
      line('Blend: M = X(propane) × 44.10 + (1 − X) × 58.12', { size: 12.5, gap: 24, color: grey });
      line(sim.get('steps') ? 'Worked steps: see the Calculations box below the data table.' : 'The error log and calculations are below the data table.', { size: 12, gap: 24, color: grey });
      if (sim.get('reveal')) line(st.x === 0 ? 'This lighter: butane, ' + st.M.toFixed(2) + ' g/mol' : 'This lighter: butane with ' + Math.round(st.x * 100) + ' mol% propane, ' + st.M.toFixed(2) + ' g/mol', { size: 12.5, gap: 24, color: C.blue, bold: true });
    }
  });
})();
