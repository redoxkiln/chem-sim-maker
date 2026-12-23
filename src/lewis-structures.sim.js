// TITLE: Lewis Structure Builder
// Build a Lewis structure by clicking bonds and atoms. The page counts electrons, checks octets, works out formal charges and finds resonance structures.
(function () {
  'use strict';
  var C = SimKit.colors, D = SimKit.draw;
  var VAL = { H: 1, B: 3, C: 4, N: 5, O: 6, F: 7, P: 5, S: 6, Cl: 7, Br: 7, I: 7, Xe: 8 };
  var EN = { H: 2.20, B: 2.04, C: 2.55, N: 3.04, O: 3.44, F: 3.98, P: 2.19, S: 2.58, Cl: 3.16, Br: 2.96, I: 2.66, Xe: 2.6 };
  var BIG = { P: 1, S: 1, Cl: 1, Br: 1, I: 1, Xe: 1 };             // period 3 and below: can hold more than eight
  var SUP = { '-3': '3−', '-2': '2−', '-1': '−', '1': '+', '2': '2+', '3': '3+' };

  function star(c, outs, a0) {                                      // one central atom with the others spread evenly around it
    var n = outs.length, atoms = [[c, 0, 0]], bonds = [], i;
    for (i = 0; i < n; i++) { var a = (a0 === undefined ? (n === 2 ? 180 : (n === 3 ? 90 : (n === 4 ? 90 : 90))) : a0) + i * 360 / n; atoms.push([outs[i], Math.cos(a * Math.PI / 180), -Math.sin(a * Math.PI / 180)]); bonds.push([0, i + 1]); }
    return { atoms: atoms, bonds: bonds };
  }
  function bent(c, a, b) { return { atoms: [[c, 0, -0.25], [a, -0.9, 0.4], [b, 0.9, 0.4]], bonds: [[0, 1], [0, 2]] }; }
  function chain(els) { var atoms = els.map(function (e, i) { return [e, i - (els.length - 1) / 2, 0]; }), bonds = []; for (var i = 1; i < els.length; i++) bonds.push([i - 1, i]); return { atoms: atoms, bonds: bonds }; }
  function mol(f, name, q, shape, adv) { shape.f = f; shape.name = name; shape.q = q; shape.adv = !!adv; return shape; }
  var LIB = {
    h2o: mol('H₂O', 'water', 0, bent('O', 'H', 'H')),
    nh3: mol('NH₃', 'ammonia', 0, star('N', ['H', 'H', 'H'])),
    ch4: mol('CH₄', 'methane', 0, star('C', ['H', 'H', 'H', 'H'])),
    co2: mol('CO₂', 'carbon dioxide', 0, chain(['O', 'C', 'O'])),
    n2: mol('N₂', 'nitrogen', 0, chain(['N', 'N'])),
    o2: mol('O₂', 'oxygen', 0, chain(['O', 'O'])),
    co: mol('CO', 'carbon monoxide', 0, chain(['C', 'O'])),
    hcn: mol('HCN', 'hydrogen cyanide', 0, chain(['H', 'C', 'N'])),
    ch2o: mol('CH₂O', 'formaldehyde', 0, { atoms: [['C', 0, 0], ['O', 0, -1], ['H', -0.85, 0.6], ['H', 0.85, 0.6]], bonds: [[0, 1], [0, 2], [0, 3]] }),
    c2h4: mol('C₂H₄', 'ethene', 0, { atoms: [['C', -0.5, 0], ['C', 0.5, 0], ['H', -1.1, -0.8], ['H', -1.1, 0.8], ['H', 1.1, -0.8], ['H', 1.1, 0.8]], bonds: [[0, 1], [0, 2], [0, 3], [1, 4], [1, 5]] }),
    c2h2: mol('C₂H₂', 'ethyne', 0, chain(['H', 'C', 'C', 'H'])),
    bh3: mol('BH₃', 'borane', 0, star('B', ['H', 'H', 'H'])),
    bf3: mol('BF₃', 'boron trifluoride', 0, star('B', ['F', 'F', 'F'])),
    nh4: mol('NH₄⁺', 'ammonium ion', 1, star('N', ['H', 'H', 'H', 'H'])),
    h3o: mol('H₃O⁺', 'hydronium ion', 1, star('O', ['H', 'H', 'H'])),
    oh: mol('OH⁻', 'hydroxide ion', -1, chain(['O', 'H'])),
    cn: mol('CN⁻', 'cyanide ion', -1, chain(['C', 'N'])),
    o3: mol('O₃', 'ozone', 0, bent('O', 'O', 'O')),
    so2: mol('SO₂', 'sulfur dioxide', 0, bent('S', 'O', 'O')),
    no2: mol('NO₂⁻', 'nitrite ion', -1, bent('N', 'O', 'O')),
    no3: mol('NO₃⁻', 'nitrate ion', -1, star('N', ['O', 'O', 'O'])),
    co3: mol('CO₃²⁻', 'carbonate ion', -2, star('C', ['O', 'O', 'O'])),
    hcoo: mol('HCOO⁻', 'formate ion', -1, { atoms: [['C', 0, 0], ['H', -1, 0], ['O', 0.7, -0.75], ['O', 0.7, 0.75]], bonds: [[0, 1], [0, 2], [0, 3]] }),
    ocn: mol('OCN⁻', 'cyanate ion', -1, chain(['O', 'C', 'N'])),
    n2o: mol('N₂O', 'dinitrogen monoxide', 0, chain(['N', 'N', 'O'])),
    so3: mol('SO₃', 'sulfur trioxide', 0, star('S', ['O', 'O', 'O'])),
    so4: mol('SO₄²⁻', 'sulfate ion', -2, star('S', ['O', 'O', 'O', 'O'])),
    po4: mol('PO₄³⁻', 'phosphate ion', -3, star('P', ['O', 'O', 'O', 'O'])),
    pcl5: mol('PCl₅', 'phosphorus pentachloride', 0, star('P', ['Cl', 'Cl', 'Cl', 'Cl', 'Cl']), true),
    sf4: mol('SF₄', 'sulfur tetrafluoride', 0, star('S', ['F', 'F', 'F', 'F']), true),
    sf6: mol('SF₆', 'sulfur hexafluoride', 0, star('S', ['F', 'F', 'F', 'F', 'F', 'F'], 90), true),
    clf3: mol('ClF₃', 'chlorine trifluoride', 0, star('Cl', ['F', 'F', 'F']), true),
    xef2: mol('XeF₂', 'xenon difluoride', 0, chain(['F', 'Xe', 'F']), true),
    xef4: mol('XeF₄', 'xenon tetrafluoride', 0, star('Xe', ['F', 'F', 'F', 'F']), true),
    i3: mol('I₃⁻', 'triiodide ion', -1, chain(['I', 'I', 'I']), true)
  };
  var KEYS = Object.keys(LIB);

  function total(m) { return m.atoms.reduce(function (s, a) { return s + VAL[a[0]]; }, 0) - m.q; }
  function orderSum(m, orders, i) { var s = 0; m.bonds.forEach(function (b, k) { if (b[0] === i || b[1] === i) s += orders[k]; }); return s; }
  function fc(m, orders, lps, i) { return VAL[m.atoms[i][0]] - 2 * lps[i] - orderSum(m, orders, i); }
  // How many electrons an atom may hold in a finished structure.
  function allowed(el, expanded) { if (el === 'H') return [2]; if (el === 'B') return [6, 8]; if (BIG[el] && expanded) return [8, 10, 12]; return [8]; }
  // Every complete, legal structure for this skeleton, each with its formal charges and a score (smaller is better).
  function solve(m, expanded) {
    var nb = m.bonds.length, na = m.atoms.length, out = [], orders = [], need = total(m);
    (function rec(k) {
      if (k < nb) { for (var o = 1; o <= 3; o++) { orders[k] = o; rec(k + 1); } return; }
      var opts = m.atoms.map(function (a, i) { var bs = 2 * orderSum(m, orders, i); return allowed(a[0], expanded).filter(function (t) { return t >= bs; }).map(function (t) { return (t - bs) / 2; }); });
      if (opts.some(function (o2) { return !o2.length; })) return;
      (function pick(i, lps, used) {
        if (i === na) { if (used === need) { var f = lps.map(function (_, j) { return fc(m, orders, lps, j); });
          out.push({ orders: orders.slice(), lps: lps.slice(), fc: f, score: f.reduce(function (s, x) { return s + Math.abs(x); }, 0), tie: f.reduce(function (s, x, j) { return s + x * EN[m.atoms[j][0]]; }, 0),
            extra: lps.reduce(function (s, lp, j) { return s + Math.max(0, 2 * lp + 2 * orderSum(m, orders, j) - 8); }, 0) }); } return; }
        opts[i].forEach(function (lp) { pick(i + 1, lps.concat([lp]), used + 2 * lp); });
      })(0, [], 2 * orders.reduce(function (s, x) { return s + x; }, 0));
    })(0);
    return out;
  }
  function best(list) {
    if (!list.length) return []; var s = Math.min.apply(null, list.map(function (x) { return x.score; })), a = list.filter(function (x) { return x.score === s; });
    var t = Math.min.apply(null, a.map(function (x) { return x.tie; })); a = a.filter(function (x) { return x.tie < t + 1e-6; });
    var e = Math.min.apply(null, a.map(function (x) { return x.extra; })); return a.filter(function (x) { return x.extra === e; });      // least expansion beyond an octet
  }
  function same(a, orders, lps) { return a.orders.join() === orders.join() && a.lps.join() === lps.join(); }

  var CX = 262, CY = 255, U = 100;
  function pos(m, i) { return { x: CX + m.atoms[i][1] * U, y: CY + m.atoms[i][2] * U }; }
  function load(sim) {
    var st = sim.state, k = sim.get('mol'), adv = sim.get('level') === 'adv', m = LIB[k];
    if (m.adv && !adv) {       // keep the drawing that was there and say what to change
      var keep = st.key && !LIB[st.key].adv ? st.key : 'h2o', stay = keep === st.key && st.lastAdv === adv;
      sim.message(m.f + ' (' + m.name + ') puts more than 8 electrons on its central atom. Set Level to “Expanded octets allowed” to build it. ' + LIB[keep].f + ' is still on the screen.');
      sim.set('mol', keep); if (stay) return; m = LIB[keep]; k = keep;
    }
    st.key = k; st.lastAdv = adv; st.peek = false; st.m = m; st.orders = m.bonds.map(function () { return 1; }); st.lps = m.atoms.map(function () { return 0; });
    st.octet = best(solve(m, false)); st.all = adv ? best(solve(m, true)) : st.octet; if (!st.octet.length) st.octet = st.all;
    st.answers = st.octet.concat(st.all.filter(function (a) { return !st.octet.some(function (b) { return same(b, a.orders, a.lps); }); }));
    st.verdict = null; st.shown = -1;
  }
  // Rules as they stand for the structure on screen.
  function status(sim) {
    var st = sim.state, m = st.m, adv = sim.get('level') === 'adv', used = 2 * st.orders.reduce(function (s, x) { return s + x; }, 0) + 2 * st.lps.reduce(function (s, x) { return s + x; }, 0), need = total(m);
    var per = m.atoms.map(function (a, i) { var e = 2 * orderSum(m, st.orders, i) + 2 * st.lps[i], ok = allowed(a[0], adv).indexOf(e) >= 0; return { e: e, ok: ok, el: a[0] }; });
    var f = m.atoms.map(function (_, i) { return fc(m, st.orders, st.lps, i); });
    return { used: used, need: need, per: per, fc: f, countOK: used === need, atomsOK: per.every(function (p) { return p.ok; }), isBest: st.answers.some(function (a) { return same(a, st.orders, st.lps); }) };
  }
  function check(sim) {
    var st = sim.state, s = status(sim), m = st.m, i;
    for (i = 0; i < s.per.length; i++) if (s.per[i].el === 'H' && s.per[i].e !== 2) return [false, 'Hydrogen holds exactly two electrons: one single bond and no lone pairs.'];
    if (s.used > s.need) return [false, 'You have placed ' + s.used + ' electrons but only ' + s.need + ' are available. Try sharing more: turn lone pairs into double or triple bonds.'];
    if (s.used < s.need) return [false, 'You have placed ' + s.used + ' of the ' + s.need + ' valence electrons. Add the rest as lone pairs' + (st.m.adv ? ', on the central atom if the outer atoms are full.' : '.')];
    for (i = 0; i < s.per.length; i++) if (!s.per[i].ok) return [false, s.per[i].el + ' has ' + s.per[i].e + ' electrons around it. ' + (s.per[i].e < 8 ? 'It needs more: share another pair with a neighbor.' : 'That is too many for this atom.')];
    if (!s.isBest) return [false, 'Every rule is met, but this is not the best structure. Look at the formal charges: a better arrangement makes them smaller, or puts the negative charge on the more electronegative atom.'];
    var n = st.octet.some(function (a) { return same(a, st.orders, st.lps); }) ? st.octet.length : st.all.length;
    return [true, 'Correct.' + (n > 1 ? ' This is one of ' + n + ' equivalent resonance structures. The real particle is an average of them.' : '') + (st.octet.length && st.all.length && !same(st.octet[0], st.all[0].orders, st.all[0].lps) ? ' Note: both the octet structure and the expanded structure with smaller formal charges are accepted here.' : '')];
  }
  // free directions around an atom for drawing lone pairs
  function lpSlots(m, i, n) {
    var p = pos(m, i), taken = [], k, slots = [];
    m.bonds.forEach(function (b) { if (b[0] === i || b[1] === i) { var q = pos(m, b[0] === i ? b[1] : b[0]); taken.push(Math.atan2(q.y - p.y, q.x - p.x)); } });
    for (k = 0; k < 8; k++) { var a = k * Math.PI / 4, d = 9; taken.forEach(function (t) { var x = Math.abs(Math.atan2(Math.sin(a - t), Math.cos(a - t))); if (x < d) d = x; }); slots.push({ a: a, d: d + (k % 2 ? 0 : 0.05) }); }
    var chosen = [];
    for (k = 0; k < n; k++) { slots.sort(function (x, y) { return y.d - x.d; }); var s = slots.shift(); chosen.push(s.a); slots.forEach(function (o) { var x = Math.abs(Math.atan2(Math.sin(o.a - s.a), Math.cos(o.a - s.a))); if (x < o.d) o.d = x; }); }
    return chosen;
  }

  SimKit.create({
    title: 'Lewis Structure Builder',
    tagline: 'Tap bonds and atoms to build a structure, then check it.',
    tryFirst: [{ label: 'Build nitrate, NO₃⁻', set: { mol: 'no3' } }],
    clock: false, transport: false,
    controls: [
      { id: 'level', type: 'select', label: 'Level', value: 'basic', options: [{ value: 'basic', label: 'Octet rule (only B and H hold fewer)' }, { value: 'adv', label: 'Expanded octets allowed' }] },
      { id: 'mol', type: 'select', label: 'Molecule or ion', value: 'co2', options: KEYS.map(function (k) { return { value: k, label: LIB[k].f + '  ' + LIB[k].name + (LIB[k].adv ? '  (expanded octet)' : '') }; }) },
      { type: 'button', label: 'Check my structure', primary: true, onClick: function (sim) { sim.state.verdict = check(sim); sim.message(sim.state.verdict[1]); } },
      { type: 'button', label: 'Start over', onClick: function (sim) { load(sim); sim.message(''); } },
      { type: 'heading', label: 'Help while building' },
      { id: 'coach', type: 'toggle', label: 'Show the electron count and rule checklist', value: true },
      { more: true, id: 'showE', type: 'toggle', label: 'Show electrons around each atom', value: true },
      { more: true, id: 'showFC', type: 'toggle', label: 'Show formal charges', value: false },
      { more: true, type: 'heading', label: 'Answers' },
      { more: true, type: 'button', label: 'Show a best structure', onClick: function (sim) { var st = sim.state; st.shown = (st.shown + 1) % st.answers.length; var a = st.answers[st.shown]; st.orders = a.orders.slice(); st.lps = a.lps.slice(); st.verdict = null; st.peek = true;
        sim.message(st.answers.length > 1 ? 'Structure ' + (st.shown + 1) + ' of ' + st.answers.length + '. Press again for the next one.' : 'This species has one best structure.'); } }
    ],
    about: {
      model: [
        'Valence electrons are counted from the group of each atom, then adjusted for the charge of an ion: add one for each negative charge, remove one for each positive charge.',
        'Every line is a shared pair (two electrons). Every pair of dots is a lone pair.',
        'Electrons around an atom = its lone-pair electrons plus both electrons of every bond it makes. Hydrogen needs 2, boron is happy with 6, and other atoms need 8.',
        'Formal charge = valence electrons − lone-pair electrons − number of bonds. The formal charges always add up to the charge of the particle.',
        'The page finds every legal structure for the skeleton and calls the best ones those with the smallest formal charges, with any negative formal charge on the more electronegative atom.',
        'When several best structures differ only in where the double bond sits, they are resonance structures.',
        'With expanded octets allowed, both the octet structure and the structure with smaller formal charges are accepted for atoms in period 3 and below.'
      ],
      limits: [
        'The skeleton (which atom is joined to which) is given. Choosing a skeleton is a separate skill.',
        'The drawing is flat. It does not show the real shape or bond angles.',
        'Particles with an odd number of electrons are not included.',
        'A Lewis structure is a bookkeeping model. Real electrons are spread out, which is what resonance is trying to say.'
      ],
      tryThis: [
        'Build CO₂. Why does giving every oxygen three lone pairs and single bonds not work?',
        'Build nitrate, then press “Show a best structure” several times. What changes and what stays the same?',
        'Turn on formal charges and build cyanate, OCN⁻, three different ways. Which is best, and why?',
        'Build BF₃. How many electrons does boron have? Check the formal charges if you give it a double bond instead.',
        'Turn off all the help, build ozone, then check.'
      ]
    },

    copyExtra: function (sim) {       // the drawing in words, and whether the answer was opened first
      var st = sim.state, m = st.m, out = [m.f + ' (' + m.name + ')'], kinds = ['', 'single', 'double', 'triple'];
      m.bonds.forEach(function (b, i) { out.push(m.atoms[b[0]][0] + '–' + m.atoms[b[1]][0] + ' bond: ' + kinds[st.orders[i]]); });
      m.atoms.forEach(function (a, i) { var f = fc(m, st.orders, st.lps, i); out.push(a[0] + ': ' + st.lps[i] + (st.lps[i] === 1 ? ' lone pair' : ' lone pairs') + ', formal charge ' + (f > 0 ? '+' + f : String(f).replace('-', '−'))); });
      if (st.peek) out.push('“Show a best structure” was pressed for this one.');
      return out.join('\n');
    },
    init: function (sim) { load(sim); },
    onControl: function (sim, id) { if (id === 'mol' || id === 'level') { sim.message(''); load(sim); } },
    onPointer: function (sim, kind, pt) {
      if (kind !== 'down') return; var st = sim.state, m = st.m, i, best2 = -1, bd = 22;
      for (i = 0; i < m.atoms.length; i++) { var p = pos(m, i), d = Math.hypot(pt.x - p.x, pt.y - p.y); if (d < bd) { bd = d; best2 = i; } }
      if (best2 >= 0) { if (m.atoms[best2][0] === 'H') { sim.message('Hydrogen never has lone pairs.'); return; } st.lps[best2] = (st.lps[best2] + 1) % 5; st.verdict = null; sim.message(''); return; }
      for (i = 0; i < m.bonds.length; i++) { var a = pos(m, m.bonds[i][0]), b = pos(m, m.bonds[i][1]); if (Math.hypot(pt.x - (a.x + b.x) / 2, pt.y - (a.y + b.y) / 2) < 24) { st.orders[i] = st.orders[i] % 3 + 1; st.verdict = null; sim.message(''); return; } }
    },

    draw: function (sim, ctx) {
      var st = sim.state, m = st.m, s = status(sim), i, k;
      // bonds
      m.bonds.forEach(function (b, n) {
        var a = pos(m, b[0]), c = pos(m, b[1]), dx = c.x - a.x, dy = c.y - a.y, len = Math.hypot(dx, dy), ux = dx / len, uy = dy / len, o = st.orders[n];
        for (k = 0; k < o; k++) { var off = (k - (o - 1) / 2) * 9; ctx.strokeStyle = '#16202b'; ctx.lineWidth = 3; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(a.x + ux * 22 - uy * off, a.y + uy * 22 + ux * off); ctx.lineTo(c.x - ux * 22 - uy * off, c.y - uy * 22 + ux * off); ctx.stroke(); }
      });
      // atoms, lone pairs, counts, formal charges
      m.atoms.forEach(function (a, n) {
        var p = pos(m, n);
        D.text(ctx, a[0], p.x, p.y + 10, { size: 30, bold: true, align: 'center' });
        lpSlots(m, n, st.lps[n]).forEach(function (ang) {
          var cx = p.x + Math.cos(ang) * 26, cy = p.y + Math.sin(ang) * 26, tx = -Math.sin(ang) * 5.5, ty = Math.cos(ang) * 5.5;
          ctx.fillStyle = C.blue; ctx.beginPath(); ctx.arc(cx + tx, cy + ty, 3.6, 0, 2 * Math.PI); ctx.arc(cx - tx, cy - ty, 3.6, 0, 2 * Math.PI); ctx.fill();
        });
        if (sim.get('showE')) D.text(ctx, s.per[n].e + ' e⁻', p.x + 14, p.y + 40, { size: 12.5, bold: true, color: s.per[n].ok ? C.green : C.red });
        if (sim.get('showFC') && s.fc[n] !== 0) { ctx.beginPath(); ctx.arc(p.x + 22, p.y - 26, 11, 0, 2 * Math.PI); ctx.fillStyle = '#fff'; ctx.fill(); ctx.strokeStyle = C.red; ctx.lineWidth = 1.5; ctx.stroke(); D.text(ctx, (s.fc[n] > 0 ? '+' : '−') + Math.abs(s.fc[n]), p.x + 22, p.y - 21, { size: 13, bold: true, align: 'center', color: C.red }); }
      });
      if (m.q !== 0) {                                               // brackets and charge for an ion
        var xs = m.atoms.map(function (_, n) { return pos(m, n).x; }), ys = m.atoms.map(function (_, n) { return pos(m, n).y; }), x0 = Math.min.apply(null, xs) - 52, x1 = Math.max.apply(null, xs) + 52, y0 = Math.min.apply(null, ys) - 52, y1 = Math.max.apply(null, ys) + 56;
        ctx.strokeStyle = '#51606f'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x0 + 12, y0); ctx.lineTo(x0, y0); ctx.lineTo(x0, y1); ctx.lineTo(x0 + 12, y1); ctx.moveTo(x1 - 12, y0); ctx.lineTo(x1, y0); ctx.lineTo(x1, y1); ctx.lineTo(x1 - 12, y1); ctx.stroke();
        D.text(ctx, SUP[String(-(-m.q))], x1 + 6, y0 + 6, { size: 18, bold: true });
      }
      D.text(ctx, 'Click a bond: single, double, triple.   Click an atom: add a lone pair (a fifth click clears them).', 20, 486, { size: 12.5, color: '#51606f' });
      if (st.verdict) D.text(ctx, st.verdict[0] ? '✓ Correct' : '✗ Not yet', 20, 30, { size: 18, bold: true, color: st.verdict[0] ? C.green : C.red });
      // ---------- right-hand panel
      var px = 536, y = 40;
      D.text(ctx, m.f, px, y, { size: 30, bold: true }); D.text(ctx, m.name, px, y + 20, { size: 13.5, color: '#51606f' });
      if (!sim.get('coach')) { D.text(ctx, 'Help is off.', px, 110, { size: 14, color: '#51606f' }); D.text(ctx, 'Count the valence electrons yourself,', px, 130, { size: 14, color: '#51606f' }); D.text(ctx, 'build the structure, then check it.', px, 150, { size: 14, color: '#51606f' }); return; }
      y = 96; D.text(ctx, 'Valence electrons to place', px, y, { size: 13, bold: true }); y += 20;
      var counts = {}; m.atoms.forEach(function (a) { counts[a[0]] = (counts[a[0]] || 0) + 1; });
      Object.keys(counts).forEach(function (el) { D.text(ctx, el + ':  ' + counts[el] + ' × ' + VAL[el] + ' = ' + counts[el] * VAL[el], px + 8, y, { size: 13.5 }); y += 18; });
      if (m.q) { D.text(ctx, 'charge ' + SUP[String(m.q)] + ':  ' + (m.q < 0 ? 'add ' + (-m.q) : 'remove ' + m.q), px + 8, y, { size: 13.5 }); y += 18; }
      D.text(ctx, 'Total: ' + s.need + ' electrons  (' + s.need / 2 + ' pairs)', px + 8, y + 2, { size: 14, bold: true }); y += 34;
      D.text(ctx, 'Placed so far: ' + s.used + ' of ' + s.need, px, y, { size: 15, bold: true, color: s.countOK ? C.green : (s.used > s.need ? C.red : '#16202b') }); y += 10;
      ctx.fillStyle = '#e3e7ec'; ctx.fillRect(px, y, 240, 10); ctx.fillStyle = s.used > s.need ? C.red : (s.countOK ? C.green : C.blue); ctx.fillRect(px, y, 240 * Math.min(1, s.used / s.need), 10); y += 38;
      D.text(ctx, 'Checklist', px, y, { size: 13, bold: true }); y += 22;
      var hOK = s.per.every(function (p) { return p.el !== 'H' || p.e === 2; }), hasH = s.per.some(function (p) { return p.el === 'H'; });
      [[s.countOK, 'Exactly ' + s.need + ' electrons placed'], hasH ? [hOK, 'Each H has 2 electrons'] : null, [s.per.every(function (p) { return p.el === 'H' || p.ok; }), 'Other atoms have a full set'], [s.countOK && s.atomsOK ? s.isBest : null, s.countOK && s.atomsOK && s.isBest && !st.all.some(function (a) { return same(a, st.orders, st.lps); }) ? 'Octet structure: accepted' : 'Formal charges as small as possible']].forEach(function (r) {
        if (!r) return; D.text(ctx, r[0] === null ? '○' : (r[0] ? '✓' : '✗'), px + 6, y, { size: 15, bold: true, align: 'center', color: r[0] === null ? '#9aa5b1' : (r[0] ? C.green : C.red) }); D.text(ctx, r[1], px + 20, y, { size: 13.5 }); y += 21;
      });
      if (sim.get('showFC')) { y += 12; D.text(ctx, 'Formal charge =', px, y, { size: 12.5, color: '#51606f' }); D.text(ctx, 'valence e⁻ − lone-pair e⁻ − bonds', px, y + 16, { size: 12.5, color: '#51606f' }); D.text(ctx, 'Atoms with no circle have 0.', px, y + 32, { size: 12.5, color: '#51606f' }); }
    }
  });
})();
