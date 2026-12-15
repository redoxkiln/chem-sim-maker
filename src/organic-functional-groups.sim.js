// TITLE: Organic Functional Groups and Naming
// Build a carbon chain, add a functional group, and see the full structure, the name and the formula. Then practice spotting the groups.
(function () {
  'use strict';
  var C = SimKit.colors, D = SimKit.draw, grey = '#51606f', RED = '#c0392b';
  var PRE = ['', 'meth', 'eth', 'prop', 'but', 'pent', 'hex', 'hept', 'oct'];
  // Word order of two-part names lives in one string, so a translation can reorder it.
  function nameFrom(t, a, b) { return t.replace('{a}', a).replace('{b}', b || ''); }
  var FAM = {
    alkane: { label: 'Alkane (single bonds only)', min: 1, group: 'C–C single bonds only', gen: 'CₙH₂ₙ₊₂', note: 'Saturated: every carbon holds as many hydrogens as it can. Nonpolar, so only London dispersion forces. Boiling point rises with chain length.' },
    alkene: { label: 'Alkene (C=C double bond)', min: 2, pos: 1, group: 'C=C double bond', gen: 'CₙH₂ₙ', note: 'Unsaturated: the double bond means two fewer hydrogens. The carbons of the double bond are flat (trigonal planar, 120°).' },
    alkyne: { label: 'Alkyne (C≡C triple bond)', min: 2, pos: 1, group: 'C≡C triple bond', gen: 'CₙH₂ₙ₋₂', note: 'Unsaturated: the triple bond means four fewer hydrogens. The carbons of the triple bond are linear (180°).' },
    halo: { label: 'Haloalkane (–Cl)', min: 1, pos: 1, group: '–Cl (a halogen)', gen: 'R–Cl', note: 'The C–Cl bond is polar, so there are dipole forces as well as dispersion forces.' },
    alcohol: { label: 'Alcohol (–OH)', min: 1, pos: 1, group: '–OH (hydroxyl)', gen: 'R–OH', note: 'The O–H group can hydrogen bond. Alcohols boil much higher than alkanes of similar size, and small ones mix with water.' },
    ether: { label: 'Ether (C–O–C)', min: 1, two: 1, group: 'C–O–C', gen: 'R–O–R′', note: 'Polar, but there is no O–H, so ether molecules cannot hydrogen bond with each other. Lower boiling than the alcohol with the same formula.' },
    aldehyde: { label: 'Aldehyde (–CHO)', min: 1, group: 'C=O at the END of the chain', gen: 'R–CHO', note: 'A carbonyl group (C=O) on an end carbon, which also holds an H. Polar: dipole forces.' },
    ketone: { label: 'Ketone (C=O inside chain)', min: 3, pos: 2, group: 'C=O INSIDE the chain', gen: 'R–CO–R′', note: 'A carbonyl group (C=O) with carbon on both sides. Polar: dipole forces, but no hydrogen bonding between ketone molecules.' },
    acid: { label: 'Carboxylic acid (–COOH)', min: 1, group: '–COOH (carboxyl)', gen: 'R–COOH', note: 'A C=O and an O–H on the same carbon. A weak acid: the O–H hydrogen can be donated. Strong hydrogen bonding, so high boiling points.' },
    ester: { label: 'Ester (–COO–)', min: 1, two: 1, group: '–COO– (C=O next to a chain O)', gen: 'R–COO–R′', note: 'Made from a carboxylic acid and an alcohol. Often fruity smelling. Polar, but no O–H, so no hydrogen bonding between ester molecules.' },
    amine: { label: 'Amine (–NH₂)', min: 1, pos: 1, group: '–NH₂ (amino)', gen: 'R–NH₂', note: 'The nitrogen has a lone pair, so amines are weak bases. N–H allows hydrogen bonding.' },
    amide: { label: 'Amide (–CONH₂)', min: 1, group: '–CONH₂ (C=O next to N)', gen: 'R–CONH₂', note: 'A C=O bonded to nitrogen. The link between amino acids in a protein is an amide.' }
  };
  var KEYS = Object.keys(FAM);
  var COMMON = { 'ethanoic acid': 'acetic acid (vinegar)', 'propanone': 'acetone', 'methanal': 'formaldehyde', 'ethyne': 'acetylene', '2-propanol': 'isopropyl alcohol (rubbing alcohol)', 'ethyl ethanoate': 'ethyl acetate', 'ethene': 'ethylene', 'methanoic acid': 'formic acid', 'ethanol': 'grain alcohol', 'methanol': 'wood alcohol', 'diethyl ether': 'the old anesthetic "ether"', 'methane': 'natural gas', 'propane': 'grill fuel', 'butane': 'lighter fuel', 'octane': 'a part of gasoline', 'trichloromethane': 'chloroform' };
  // Build a molecule: nodes along the chain, bond orders between them, attached groups on each node.
  function build(fam, n, pos, n2) {
    var F = FAM[fam], i, nodes = [], bonds = [], name, p; n = Math.max(n, F.min);
    function chain(k) { for (var j = 0; j < k; j++) { if (nodes.length) bonds.push(1); nodes.push({ el: 'C', subs: [] }); } }
    if (fam === 'ether') { n = Math.min(n, 4); n2 = Math.min(n2, 4); chain(n); bonds.push(1); nodes.push({ el: 'O', subs: [], fg: 1 }); chain(n2); var a = PRE[n] + 'yl', b = PRE[n2] + 'yl'; name = n === n2 ? 'di' + a + ' ether' : [a, b].sort().join(' ') + ' ether'; return { nodes: nodes, bonds: bonds, name: name, n: n }; }
    if (fam === 'ester') { n = Math.min(n, 6); n2 = Math.min(n2, 4); chain(n); nodes[n - 1].subs.push({ t: 'O', o: 2, fg: 1 }); nodes[n - 1].fgc = 1; bonds.push(1); nodes.push({ el: 'O', subs: [], fg: 1 }); chain(n2); return { nodes: nodes, bonds: bonds, name: nameFrom('{b}yl {a}anoate', PRE[n], PRE[n2]), n: n }; }
    chain(n); var pmax = fam === 'ketone' ? Math.max(2, Math.ceil(n / 2)) : fam === 'alkene' || fam === 'alkyne' ? Math.max(1, Math.floor(n / 2)) : Math.ceil(n / 2); p = SimKit.clamp(pos, F.pos || 1, pmax);
    if (fam === 'alkane') name = PRE[n] + 'ane';
    else if (fam === 'alkene' || fam === 'alkyne') { bonds[p - 1] = fam === 'alkene' ? 2 : 3; name = (n > 3 ? p + '-' : '') + PRE[n] + (fam === 'alkene' ? 'ene' : 'yne'); }
    else if (fam === 'halo') { nodes[p - 1].subs.push({ t: 'Cl', o: 1, fg: 1 }); name = (n > 2 ? p + '-' : '') + 'chloro' + PRE[n] + 'ane'; }
    else if (fam === 'alcohol') { nodes[p - 1].subs.push({ t: 'OH', o: 1, fg: 1 }); name = (n > 2 ? p + '-' : '') + PRE[n] + 'anol'; }
    else if (fam === 'amine') { nodes[p - 1].subs.push({ t: 'NH₂', o: 1, fg: 1 }); name = (n > 2 ? p + '-' : '') + PRE[n] + 'anamine'; }
    else if (fam === 'aldehyde') { nodes[0].subs.push({ t: 'O', o: 2, fg: 1 }); nodes[0].fgc = 1; name = PRE[n] + 'anal'; p = 1; }
    else if (fam === 'ketone') { nodes[p - 1].subs.push({ t: 'O', o: 2, fg: 1 }); nodes[p - 1].fgc = 1; name = (n > 4 ? p + '-' : '') + PRE[n] + 'anone'; }
    else if (fam === 'acid') { nodes[0].subs.push({ t: 'O', o: 2, fg: 1 }); nodes[0].subs.push({ t: 'OH', o: 1, fg: 1 }); nodes[0].fgc = 1; name = nameFrom('{a}anoic acid', PRE[n]); p = 1; }
    else if (fam === 'amide') { nodes[0].subs.push({ t: 'O', o: 2, fg: 1 }); nodes[0].subs.push({ t: 'NH₂', o: 1, fg: 1 }); nodes[0].fgc = 1; name = PRE[n] + 'anamide'; p = 1; }
    return { nodes: nodes, bonds: bonds, name: name, n: n, p: p, pmax: pmax };
  }
  function hCount(mol, i) { var nd = mol.nodes[i]; if (nd.el !== 'C') return 0; var used = (i > 0 ? mol.bonds[i - 1] : 0) + (i < mol.nodes.length - 1 ? mol.bonds[i] : 0); nd.subs.forEach(function (s) { used += s.o; }); return 4 - used; }
  function sub(n) { return n === 1 ? '' : String(n).replace(/\d/g, function (d) { return '₀₁₂₃₄₅₆₇₈₉'[d]; }); }
  function formula(mol) { var c = { C: 0, H: 0 }; mol.nodes.forEach(function (nd, i) { c[nd.el] = (c[nd.el] || 0) + 1; c.H += hCount(mol, i); nd.subs.forEach(function (s) { if (s.t === 'OH') { c.O = (c.O || 0) + 1; c.H++; } else if (s.t === 'NH₂') { c.N = (c.N || 0) + 1; c.H += 2; } else c[s.t] = (c[s.t] || 0) + 1; }); });
    var out = 'C' + sub(c.C) + 'H' + sub(c.H); Object.keys(c).sort().forEach(function (k) { if (k !== 'C' && k !== 'H') out += k + sub(c[k]); }); return out; }
  function newQ(sim) { var st = sim.state, f; do { f = KEYS[Math.floor(Math.random() * KEYS.length)]; } while (f === st.qf); st.qf = f; st.qn = FAM[f].min + Math.floor(Math.random() * 3) + (f === 'alkane' ? 1 : 0); st.qp = 1 + Math.floor(Math.random() * 2); st.q2 = 1 + Math.floor(Math.random() * 3); st.result = ''; }

  SimKit.create({
    title: 'Organic Functional Groups and Naming',
    tagline: 'Build a carbon chain, add a group, and name it.',
    tryFirst: 'Change the number of carbons and watch the name change.',
    transport: false, clock: false, resetKeepsControls: true,
    controls: [
      { id: 'mode', type: 'select', label: 'Activity', value: 'build', options: [{ value: 'build', label: 'Build and name' }, { value: 'quiz', label: 'Practice: spot the functional group' }] },
      { id: 'fam', type: 'select', label: 'Family', value: 'alkane', options: KEYS.map(function (k) { return { value: k, label: FAM[k].label }; }) },
      { id: 'n', type: 'slider', label: 'Carbons in the chain', min: 1, max: 8, step: 1, value: 3, digits: 0 },
      { id: 'pos', type: 'slider', label: 'Position of the group', min: 1, max: 4, step: 1, value: 1, digits: 0 },
      { more: true, id: 'n2', type: 'slider', label: 'Carbons in the second chain', min: 1, max: 4, step: 1, value: 2, digits: 0 },
      { id: 'name', type: 'toggle', label: 'Show the name', value: true },
      { more: true, id: 'hl', type: 'toggle', label: 'Highlight the functional group', value: true },
      { more: true, id: 'num', type: 'toggle', label: 'Number the carbons', value: false },
      { id: 'guess', type: 'select', label: 'My answer: this is', value: 'alkane', options: KEYS.map(function (k) { return { value: k, label: FAM[k].label }; }) },
      { id: 'check', type: 'button', label: 'Check my answer', primary: true, onClick: function (sim) { var st = sim.state; st.tries = (st.tries || 0) + 1; if (sim.get('guess') === st.qf) { st.result = 'right'; st.score = (st.score || 0) + 1; sim.message('Correct.'); } else { st.result = 'wrong'; sim.message('Not yet. Look at which atoms are not C or H, and what they are bonded to.'); } } },
      { id: 'newq', type: 'button', label: 'Next molecule', onClick: function (sim) { newQ(sim); sim.message('Which family does this molecule belong to?'); } }
    ],
    about: {
      model: [
        'The stem of the name counts the carbons in the chain: meth 1, eth 2, prop 3, but 4, pent 5, hex 6, hept 7, oct 8.',
        'The ending names the family: -ane, -ene, -yne, -anol, -anal, -anone, -anoic acid, -anamine, -anamide. Esters take two words: the alcohol part, then the acid part ending in -anoate.',
        'A number in front tells which carbon carries the group. Carbons are numbered from the end that gives the smallest number.',
        'Every carbon makes four bonds. Hydrogens are filled in automatically to make that true.',
        'Names follow the systematic style most US textbooks use (for example 2-propanol). The newer style writes propan-2-ol. Both mean the same molecule.',
        'Ethers are named here by their two carbon groups in alphabetical order, the common way.'
      ],
      limits: [
        'Only straight chains with one functional group are built. Branches, rings and molecules with several groups are not included.',
        'Structures are drawn flat with 90° angles. Real molecules are three-dimensional, with angles near 109.5°, 120° or 180°.',
        'Amines and amides here have the nitrogen at the simplest position only.'
      ],
      tryThis: [
        'Build the alkanes from 1 to 8 carbons. Write a rule for the number of hydrogens.',
        'Build 1-butene and 2-butene. Same formula, different structures. What is the word for that?',
        'Why is there no “3-butene” or “4-pentanol”? Try the position slider and watch the name.',
        'Build ethanol and dimethyl ether. Compare the formulas. Which one can hydrogen bond with itself?',
        'An aldehyde and a ketone both have C=O. What is the one difference in where it sits?',
        'Build ethyl ethanoate. Which part of the name comes from the alcohol and which from the acid?',
        'Practice mode: get ten in a row. Which two families are easiest to mix up?'
      ]
    },
    init: function (sim) { if (!sim.state.qf) newQ(sim); sim.message('Pick a family and a chain length.'); },
    onControl: function (sim, id) { if (id === 'mode') { if (sim.get('mode') === 'quiz') { newQ(sim); sim.message('Which family does this molecule belong to?'); } else sim.message('Pick a family and a chain length.'); } },
    update: function (sim) { var q = sim.get('mode') === 'quiz', F = FAM[sim.get('fam')]; ['fam', 'n', 'name', 'hl'].forEach(function (k) { sim.show(k, !q); }); sim.show('pos', !q && !!F.pos); sim.show('n2', !q && !!F.two); ['guess', 'check', 'newq'].forEach(function (k) { sim.show(k, q); }); },

    draw: function (sim, ctx) {
      var st = sim.state, quiz = sim.get('mode') === 'quiz', solved = !quiz || st.result === 'right', fam = quiz ? st.qf : sim.get('fam'), F = FAM[fam];
      var mol = quiz ? build(fam, st.qn, st.qp, st.q2) : build(fam, Number(sim.get('n')), Number(sim.get('pos')), Number(sim.get('n2'))), hl = solved && (quiz || sim.get('hl')), N = mol.nodes.length;
      D.text(ctx, quiz ? 'Which family is this?' : F.label.replace(/ \(.*/, ''), 28, 36, { size: 18, bold: true });
      if (quiz) D.text(ctx, 'Score: ' + (st.score || 0) + ' right in ' + (st.tries || 0) + ' checks', 772, 36, { size: 13, align: 'right', color: grey });
      var gap = N > 9 ? 56 : 62, x0 = 400 - (N - 1) * gap / 2, yc = 170, V = 50;
      function atom(t, x, y, col, bold) { ctx.font = (bold ? 'bold ' : '') + '19px sans-serif'; var w = ctx.measureText(t).width + 6; ctx.fillStyle = '#fbfcfd'; ctx.fillRect(x - w / 2, y - 12, w, 24); D.text(ctx, t, x, y + 7, { size: 19, align: 'center', color: col || '#16202b', bold: bold }); }
      function bond(xa, ya, xb, yb, order, col) { var dx = xb - xa, dy = yb - ya, L = Math.sqrt(dx * dx + dy * dy), nx = -dy / L, ny = dx / L, offs = order === 1 ? [0] : order === 2 ? [-3.5, 3.5] : [-6, 0, 6]; ctx.strokeStyle = col || '#16202b'; ctx.lineWidth = 2; offs.forEach(function (o) { ctx.beginPath(); ctx.moveTo(xa + nx * o, ya + ny * o); ctx.lineTo(xb + nx * o, yb + ny * o); ctx.stroke(); }); }
      var i, items = [];
      for (i = 0; i < N - 1; i++) { var fgB = hl && (mol.bonds[i] > 1 || mol.nodes[i].fg || mol.nodes[i + 1].fg); bond(x0 + i * gap, yc, x0 + (i + 1) * gap, yc, mol.bonds[i], fgB ? RED : null); }
      mol.nodes.forEach(function (nd, k) { var x = x0 + k * gap, slots = [], h = hCount(mol, k), list = nd.subs.map(function (s) { return s; });
        if (k === 0) slots.push([-1, 0]); if (k === N - 1) slots.push([1, 0]); var vert = [[0, -1], [0, 1]];
        // attached groups take the up and down places first; hydrogens take what is left, ends first
        var places = [], subsPlaced = []; list.forEach(function (s, j) { var pl = vert.shift() || slots.shift(); if (s.t === 'OH' && fam === 'acid' && k === 0) { pl = slots.shift() || pl; if (vert.length === 0) vert.push([0, 1]); } subsPlaced.push([s, pl]); });
        var free = slots.concat(vert); for (var j = 0; j < h; j++) { var pl2 = free.shift(); if (pl2) places.push(pl2); }
        subsPlaced.forEach(function (sp) { var s = sp[0], pl = sp[1], ax = x + pl[0] * gap * 0.9, ay = yc + pl[1] * V; bond(x, yc, ax, ay, s.o, hl ? RED : null); items.push([s.t === 'OH' && pl[0] < 0 ? 'HO' : s.t === 'NH₂' && pl[0] < 0 ? 'H₂N' : s.t, ax, ay, hl ? RED : null, hl]); });
        places.forEach(function (pl) { var ax = x + pl[0] * gap * 0.8, ay = yc + pl[1] * V; bond(x, yc, ax, ay, 1); items.push(['H', ax, ay, '#6d7782', false]); });
        var isFg = hl && (nd.fg || nd.fgc || (k < N - 1 && mol.bonds[k] > 1) || (k > 0 && mol.bonds[k - 1] > 1)); items.push([nd.el, x, yc, isFg ? RED : null, true]);
        if (sim.get('num') && nd.el === 'C' && !FAM[fam].two) D.text(ctx, String(k + 1), x + 13, yc - 13, { size: 11.5, color: C.blue, bold: true }); });
      items.forEach(function (it) { atom(it[0], it[1], it[2], it[3], it[4]); });
      // text panel
      var y = 268; ctx.strokeStyle = '#d5dbe1'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(28, y - 18); ctx.lineTo(772, y - 18); ctx.stroke();
      if (!solved) { D.text(ctx, 'How to decide', 28, y + 4, { size: 14, bold: true }); ['1. Only C and H? Look at the bonds: all single (alkane), a double (alkene) or a triple (alkyne).', '2. Find any O, N or Cl. What is it bonded to?', '3. C=O at the end of the chain is an aldehyde. Inside the chain it is a ketone.', '4. C=O with an –OH on the same carbon is a carboxylic acid. With an O in the chain next to it: ester. With N: amide.', '5. –OH with no C=O nearby is an alcohol. An O between two carbons is an ether. –NH₂ alone is an amine.'].forEach(function (l, k) { D.text(ctx, l, 28, y + 28 + k * 21, { size: 13 }); });
        if (st.result === 'wrong') D.text(ctx, 'Not yet. Try again.', 772, y + 4, { size: 14, bold: true, color: C.red, align: 'right' }); return; }
      if (quiz || sim.get('name')) { D.text(ctx, mol.name, 28, y + 8, { size: 22, bold: true, color: C.blue }); if (COMMON[mol.name]) D.text(ctx, 'also known as ' + COMMON[mol.name], 772, y + 6, { size: 13, color: grey, align: 'right' }); }
      else D.text(ctx, 'Name hidden. Work it out, then switch on Show the name.', 28, y + 6, { size: 14, color: grey });
      D.text(ctx, 'Formula:  ' + formula(mol) + '        Family: ' + F.label.replace(/ \(.*/, '').toLowerCase() + ',  ' + F.gen + '        Group:  ' + F.group, 28, y + 38, { size: 13.5 });
      var stem = fam === 'ester' ? PRE[Math.min(Number(quiz ? st.q2 : sim.get('n2')), 4)] + 'yl = ' + Math.min(Number(quiz ? st.q2 : sim.get('n2')), 4) + ' C on the O side;  ' + PRE[mol.n] + ' = ' + mol.n + ' C on the C=O side (count the C=O carbon)' : fam === 'ether' ? 'each carbon group is named by its length, then listed in alphabetical order' : PRE[mol.n] + ' = ' + mol.n + ' carbon' + (mol.n > 1 ? 's' : '') + (fam !== 'alkane' && F.pos && mol.name.match(/^\d/) ? ';   the number ' + mol.p + ' = the group is on carbon ' + mol.p + ', counted from the nearer end' : F.pos && mol.n > 2 ? ';   no number needed: only one place gives a different molecule' : '');
      D.text(ctx, 'Name parts:  ' + stem, 28, y + 62, { size: 13 });
      var words = F.note.split(' '), line = '', ly = y + 92; ctx.font = '13.5px sans-serif'; words.forEach(function (w) { if (ctx.measureText(line + w).width > 730) { D.text(ctx, line, 28, ly, { size: 13.5, color: '#16202b' }); line = ''; ly += 20; } line += w + ' '; }); D.text(ctx, line, 28, ly, { size: 13.5 });
      if (!quiz && mol.n > Number(sim.get('n'))) D.text(ctx, 'This family needs at least ' + F.min + ' carbons, so ' + F.min + ' are shown.', 28, ly + 28, { size: 12.5, color: C.red });
      else if (!quiz && F.pos && Number(sim.get('pos')) !== mol.p) D.text(ctx, 'Position ' + sim.get('pos') + ' is not used here: ' + (Number(sim.get('pos')) > mol.p ? 'counting from the other end gives a smaller number (or the chain is too short).' : 'this group cannot go on an end carbon.'), 28, ly + 28, { size: 12.5, color: C.red });
      if (quiz) D.text(ctx, 'Correct. Press Next molecule.', 772, y + 38, { size: 13.5, bold: true, color: C.green || C.blue, align: 'right' });
    }
  });
})();
