// TITLE: Electron Configuration Builder
// Orbital diagrams for hydrogen to krypton and their common ions, filled by the Aufbau principle, Hund's rule and the Pauli principle.
(function () {
  'use strict';
  var C = SimKit.colors, D = SimKit.draw;

  var SYM = ['H', 'He', 'Li', 'Be', 'B', 'C', 'N', 'O', 'F', 'Ne', 'Na', 'Mg', 'Al', 'Si', 'P', 'S', 'Cl', 'Ar', 'K', 'Ca', 'Sc', 'Ti', 'V', 'Cr', 'Mn', 'Fe', 'Co', 'Ni', 'Cu', 'Zn', 'Ga', 'Ge', 'As', 'Se', 'Br', 'Kr'];
  var NAME = ['Hydrogen', 'Helium', 'Lithium', 'Beryllium', 'Boron', 'Carbon', 'Nitrogen', 'Oxygen', 'Fluorine', 'Neon', 'Sodium', 'Magnesium', 'Aluminum', 'Silicon', 'Phosphorus', 'Sulfur', 'Chlorine', 'Argon', 'Potassium', 'Calcium', 'Scandium', 'Titanium', 'Vanadium', 'Chromium', 'Manganese', 'Iron', 'Cobalt', 'Nickel', 'Copper', 'Zinc', 'Gallium', 'Germanium', 'Arsenic', 'Selenium', 'Bromine', 'Krypton'];
  // Sublevels in the order they fill, with how many orbitals each has.
  var SUB = [{ id: '1s', n: 1, l: 0, boxes: 1 }, { id: '2s', n: 2, l: 0, boxes: 1 }, { id: '2p', n: 2, l: 1, boxes: 3 }, { id: '3s', n: 3, l: 0, boxes: 1 }, { id: '3p', n: 3, l: 1, boxes: 3 },
    { id: '4s', n: 4, l: 0, boxes: 1 }, { id: '3d', n: 3, l: 2, boxes: 5 }, { id: '4p', n: 4, l: 1, boxes: 3 }];
  var SUP = ['⁰', '¹', '²', '³', '⁴', '⁵', '⁶', '⁷', '⁸', '⁹', '¹⁰'];
  var NOBLE = [[18, 'Ar', 5], [10, 'Ne', 3], [2, 'He', 1]];        // electrons, symbol, number of sublevels it covers

  // position of an element in the periodic table (period, group)
  function place(Z) {
    if (Z === 1) return [1, 1]; if (Z === 2) return [1, 18];
    if (Z <= 10) return [2, Z <= 4 ? Z - 2 : Z + 8]; if (Z <= 18) return [3, Z <= 12 ? Z - 10 : Z];
    return [4, Z - 18];
  }
  function chargeRange(Z) {
    var g = place(Z)[1];
    if (Z === 1) return [-1, 1]; if (g === 18) return [0, 0]; if (g === 1) return [0, 1]; if (g === 2) return [0, 2];
    if (g >= 3 && g <= 11) return [0, Z === 21 ? 3 : (Z === 29 ? 2 : 3)]; if (g === 12) return [0, 2];
    if (g === 13) return [0, 3]; if (g === 14) return [-4, 4]; if (g === 15) return [-3, 0]; if (g === 16) return [-2, 0]; return [-1, 0];
  }
  // Ground-state electrons in each sublevel (list in SUB order) for an atom or ion.
  function groundState(Z, charge) {
    var occ = SUB.map(function () { return 0; }), left = Z, i;
    for (i = 0; i < SUB.length && left > 0; i++) { var put = Math.min(left, SUB[i].boxes * 2); occ[i] = put; left -= put; }
    if (Z === 24) { occ[5] = 1; occ[6] = 5; }      // chromium: 4s1 3d5
    if (Z === 29) { occ[5] = 1; occ[6] = 10; }     // copper: 4s1 3d10
    if (charge > 0) {                               // cations lose electrons from the highest shell first (4p, then 4s, then 3d)
      var order = SUB.map(function (s, k) { return k; }).sort(function (a, b) { return SUB[b].n - SUB[a].n || SUB[b].l - SUB[a].l; }), rem = charge;
      for (i = 0; i < order.length && rem > 0; i++) { var take = Math.min(rem, occ[order[i]]); occ[order[i]] -= take; rem -= take; }
    } else if (charge < 0) {                        // anions gain electrons in the next free places
      var add = -charge;
      for (i = 0; i < SUB.length && add > 0; i++) { var room = SUB[i].boxes * 2 - occ[i], p2 = Math.min(room, add); occ[i] += p2; add -= p2; }
    }
    return occ;
  }
  // Spread a sublevel's electrons over its boxes by Hund's rule. Each box holds 0, 1 or 2.
  function hund(count, boxes) { var out = []; for (var b = 0; b < boxes; b++) out.push(count > boxes + b ? 2 : (count > b ? 1 : 0)); return out; }
  function configText(occ, shorthand) {
    var parts = [], start = 0, total = occ.reduce(function (a, b) { return a + b; }, 0), i;
    if (shorthand) for (i = 0; i < NOBLE.length; i++) {
      var full = true; for (var k = 0; k < NOBLE[i][2]; k++) if (occ[k] !== SUB[k].boxes * 2) full = false;
      if (full && total > NOBLE[i][0]) { parts.push('[' + NOBLE[i][1] + ']'); start = NOBLE[i][2]; break; }
    }
    for (i = start; i < SUB.length; i++) if (occ[i] > 0) parts.push(SUB[i].id + SUP[occ[i]]);
    return parts.length ? parts.join(' ') : '(no electrons)';
  }
  function species(sim) { var Z = sim.get('Z'), q = sim.get('q'); return SYM[Z - 1] + (q === 0 ? '' : (Math.abs(q) === 1 ? '' : SUP[Math.abs(q)]) + (q > 0 ? '⁺' : '⁻')); }

  // layout of the orbital diagram
  var ROWY = { '1s': 430, '2s': 362, '2p': 330, '3s': 262, '3p': 230, '4s': 172, '3d': 146, '4p': 108 }, COLX = [70, 150, 290], BOX = 30;
  function boxRect(si, b) { var s = SUB[si]; return { x: COLX[s.l] + b * (BOX + 3), y: ROWY[s.id] - BOX / 2 }; }
  var PT = { x: 492, y: 300, cell: 16 };
  function ptRect(Z) { var p = place(Z); return { x: PT.x + (p[1] - 1) * PT.cell, y: PT.y + (p[0] - 1) * PT.cell }; }

  function target(sim) { return groundState(sim.get('Z'), sim.get('q')); }
  function fresh(sim) {
    var st = sim.state, r = chargeRange(sim.get('Z'));
    sim.setControl('q', { min: r[0], max: r[1], value: SimKit.clamp(sim.get('q'), r[0], r[1]) });
    sim.enable('q', r[0] !== r[1]);
    st.mine = SUB.map(function (s) { return hund(0, s.boxes); }); st.verdict = null;
    sim.message('');
  }
  function check(sim) {
    var st = sim.state, want = target(sim), need = want.reduce(function (a, b) { return a + b; }, 0), have = 0, i, b;
    var mine = st.mine.map(function (row) { return row.reduce(function (a, x) { return a + x; }, 0); });
    for (i = 0; i < mine.length; i++) have += mine[i];
    if (have !== need) return [false, 'You have placed ' + have + ' electron' + (have === 1 ? '' : 's') + '. ' + species(sim) + ' has ' + need + '.'];
    for (i = 0; i < SUB.length; i++) {                              // Hund's rule inside each sublevel
      var singles = 0, pairs = 0, empty = 0; for (b = 0; b < SUB[i].boxes; b++) { if (st.mine[i][b] === 0) empty++; else if (st.mine[i][b] === 1) singles++; else pairs++; }
      if (pairs > 0 && empty > 0) return [false, 'Look at ' + SUB[i].id + '. Put one electron in each box before pairing any (Hund’s rule).'];
    }
    for (i = 0; i < SUB.length; i++) if (mine[i] !== want[i]) {
      var Z = sim.get('Z'), q = sim.get('q');
      if ((Z === 24 || Z === 29) && q === 0) return [false, 'Close. ' + NAME[Z - 1] + ' is one of the two exceptions in this row: one electron moves from 4s to 3d to give a half-filled or filled 3d.'];
      if (q > 0 && Z > 20) return [false, 'For a positive ion, start from the neutral atom and remove electrons from the highest shell first: 4s goes before 3d.'];
      return [false, 'Check ' + SUB[i].id + '. Lower-energy sublevels fill completely before higher ones get any electrons (Aufbau principle).'];
    }
    return [true, 'Correct. ' + species(sim) + ': ' + configText(want, true)];
  }

  SimKit.create({
    title: 'Electron Configuration Builder',
    tagline: 'Pick an atom and fill in its orbital diagram.',
    tryFirst: [{ label: 'Build oxygen yourself', set: { Z: 8, mode: 'build' } }],
    clock: false, transport: false,
    controls: [
      { id: 'Z', type: 'slider', label: 'Element (atomic number)', min: 1, max: 36, step: 1, value: 8, format: function (v) { return v + '  ' + NAME[v - 1]; }, hint: 'You can also click the small periodic table.' },
      { id: 'q', type: 'slider', label: 'Charge', min: -2, max: 0, step: 1, value: 0, format: function (v) { return v === 0 ? '0 (neutral atom)' : (v > 0 ? v + '+' : -v + '−'); } },
      { id: 'mode', type: 'select', label: 'Mode', value: 'show', options: [{ value: 'show', label: 'Show me the diagram' }, { value: 'build', label: 'Let me build it' }] },
      { id: 'check', type: 'button', label: 'Check my diagram', primary: true, onClick: function (sim) { if (sim.get('mode') !== 'build') { sim.message('Choose “Let me build it” first.'); return; } sim.state.verdict = check(sim); sim.message(sim.state.verdict[1]); } },
      { id: 'clear', type: 'button', label: 'Clear my diagram', onClick: function (sim) { fresh(sim); } }
    ],
    readoutsTitle: 'About this atom or ion',
    readouts: [
      { id: 'p', label: 'Protons', unit: '', fixed: 0 }, { id: 'e', label: 'Electrons', unit: '', fixed: 0 },
      { id: 'un', label: 'Unpaired electrons', unit: '', fixed: 0 }, { id: 'val', label: 'Valence electrons', unit: '' }
    ],
    about: {
      model: [
        'Each box is one orbital and each arrow is one electron. Boxes are stacked in order of energy, lowest at the bottom.',
        'Three rules fill the diagram. Aufbau principle: lowest energy first. Pauli principle: at most two electrons in a box, with opposite spins. Hund’s rule: within a sublevel, one electron goes in each box before any are paired.',
        'Chromium (4s¹ 3d⁵) and copper (4s¹ 3d¹⁰) are shown with their real, measured configurations.',
        'Positive ions of the transition metals lose their 4s electrons before their 3d electrons, as real ions do.',
        'In build mode, click a box to add an electron, click again to pair it, and once more to empty it.'
      ],
      limits: [
        'The diagram shows ground states only, the lowest-energy arrangement.',
        'The spacing between energy levels is not to scale, and the order of 4s and 3d really changes once 3d starts to fill.',
        'Only the first 36 elements and a limited set of charges are included. Not every charge offered is common for that element.',
        'Valence electrons are counted for neutral main-group atoms only. For transition metals the count depends on the convention used.'
      ],
      tryThis: [
        'Build oxygen, then check it. How many unpaired electrons does it have?',
        'Compare Na⁺, Ne and F⁻. What do you notice?',
        'Step from potassium to zinc. Which sublevel fills after 4s? Where are the two surprises?',
        'Build Fe²⁺ and Fe³⁺. Which electrons leave first?',
        'Find three atoms or ions with exactly three unpaired electrons.'
      ]
    },
    footer: 'Runs on this computer only. Nothing is sent anywhere.',

    init: function (sim) { fresh(sim); },
    onControl: function (sim, id) { if (id === 'Z' || id === 'q' || id === 'mode') fresh(sim); },

    onPointer: function (sim, kind, pt) {
      if (kind !== 'down') return;
      var st = sim.state, i, b, Z;
      for (Z = 1; Z <= 36; Z++) { var r = ptRect(Z); if (pt.x >= r.x && pt.x < r.x + PT.cell && pt.y >= r.y && pt.y < r.y + PT.cell) { sim.set('Z', Z); fresh(sim); return; } }
      if (sim.get('mode') !== 'build') return;
      for (i = 0; i < SUB.length; i++) for (b = 0; b < SUB[i].boxes; b++) {
        var q = boxRect(i, b);
        if (pt.x >= q.x && pt.x <= q.x + BOX && pt.y >= q.y && pt.y <= q.y + BOX) { st.mine[i][b] = (st.mine[i][b] + 1) % 3; st.verdict = null; sim.message(''); return; }
      }
    },

    update: function (sim) {
      var Z = sim.get('Z'), q = sim.get('q'), occ = target(sim), un = 0, i, b, g = place(Z)[1], build = sim.get('mode') === 'build';
      for (i = 0; i < SUB.length; i++) { var h = hund(occ[i], SUB[i].boxes); for (b = 0; b < h.length; b++) if (h[b] === 1) un++; }
      sim.readout('p', Z); sim.readout('e', Z - q);
      sim.readout('un', build ? '?' : un);
      var val = '—';
      if (q === 0 && (g <= 2 || g >= 13)) { var nmax = 0, v = 0; for (i = 0; i < SUB.length; i++) if (occ[i] > 0 && SUB[i].l < 2) nmax = Math.max(nmax, SUB[i].n); for (i = 0; i < SUB.length; i++) if (SUB[i].n === nmax && SUB[i].l < 2) v += occ[i]; val = String(v); }
      sim.readout('val', build ? '?' : val);
      sim.show('check', build); sim.show('clear', build);
    },

    draw: function (sim, ctx) {
      var st = sim.state, Z = sim.get('Z'), q = sim.get('q'), build = sim.get('mode') === 'build', occ = target(sim), i, b;
      // energy arrow
      ctx.strokeStyle = '#51606f'; ctx.fillStyle = '#51606f'; ctx.lineWidth = 2; D.arrow(ctx, 30, 450, 30, 80, 9);
      ctx.save(); ctx.translate(20, 270); ctx.rotate(-Math.PI / 2); D.text(ctx, 'Energy', 0, 0, { size: 14, align: 'center', color: '#51606f' }); ctx.restore();
      // boxes
      for (i = 0; i < SUB.length; i++) {
        var row = build ? st.mine[i] : hund(occ[i], SUB[i].boxes), blockCol = [C.red, C.blue, C.green][SUB[i].l];
        D.text(ctx, SUB[i].id, COLX[SUB[i].l] - 8, ROWY[SUB[i].id] + 5, { size: 15, bold: true, align: 'right', color: blockCol });
        for (b = 0; b < SUB[i].boxes; b++) {
          var r = boxRect(i, b);
          ctx.fillStyle = '#ffffff'; ctx.fillRect(r.x, r.y, BOX, BOX); ctx.strokeStyle = '#16202b'; ctx.lineWidth = 1.5; ctx.strokeRect(r.x, r.y, BOX, BOX);
          ctx.strokeStyle = '#16202b'; ctx.fillStyle = '#16202b'; ctx.lineWidth = 2;
          if (row[b] >= 1) D.arrow(ctx, r.x + 10, r.y + BOX - 5, r.x + 10, r.y + 5, 6);
          if (row[b] === 2) D.arrow(ctx, r.x + 20, r.y + 5, r.x + 20, r.y + BOX - 5, 6);
        }
      }
      if (build) D.text(ctx, 'Click a box: one electron, a pair, then empty.', 60, 478, { size: 14, color: '#51606f' });
      // element card
      var name = NAME[Z - 1] + (q === 0 ? ' atom' : ' ion');
      D.text(ctx, species(sim), 492, 70, { size: 52, bold: true });
      D.text(ctx, name, 492, 98, { size: 16, color: '#51606f' });
      D.text(ctx, 'Atomic number ' + Z + '    Electrons ' + (Z - q), 492, 122, { size: 15 });
      var showOcc = build ? st.mine.map(function (rw) { return rw.reduce(function (a, x) { return a + x; }, 0); }) : occ;
      D.text(ctx, build ? 'Your configuration so far' : 'Electron configuration', 492, 162, { size: 13, color: '#51606f' });
      D.text(ctx, configText(showOcc, false), 492, 186, { size: 17, bold: true });
      if (!build) { D.text(ctx, 'Noble-gas shorthand', 492, 216, { size: 13, color: '#51606f' }); D.text(ctx, configText(occ, true), 492, 240, { size: 17, bold: true }); }
      else if (st.verdict) D.text(ctx, st.verdict[0] ? '✓ Correct' : '✗ Not yet. See the note at the right.', 492, 226, { size: 16, bold: true, color: st.verdict[0] ? C.green : C.red });
      // small periodic table, colored by block
      D.text(ctx, 'Periodic table, rows 1 to 4', PT.x, PT.y - 10, { size: 13, color: '#51606f' });
      for (var z = 1; z <= 36; z++) {
        var c = ptRect(z), g = place(z)[1], blk = (g <= 2 || z === 2) ? 0 : (g >= 13 ? 1 : 2);
        ctx.fillStyle = z === Z ? '#16202b' : ['#f6cdb9', '#bcd9ee', '#bfe5d6'][blk]; ctx.fillRect(c.x, c.y, PT.cell - 1, PT.cell - 1);
        D.text(ctx, SYM[z - 1], c.x + (PT.cell - 1) / 2, c.y + 11.5, { size: 9, align: 'center', color: z === Z ? '#ffffff' : '#16202b' });
      }
      var ky = PT.y + 4 * PT.cell + 22;
      [['s block', '#f6cdb9', 0], ['p block', '#bcd9ee', 80], ['d block', '#bfe5d6', 160]].forEach(function (k) { ctx.fillStyle = k[1]; ctx.fillRect(PT.x + k[2], ky - 11, 13, 13); D.text(ctx, k[0], PT.x + k[2] + 18, ky, { size: 13 }); });
    }
  });
})();
