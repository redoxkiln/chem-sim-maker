// TITLE: Molecular Shapes (VSEPR)
// Electron domains around a central atom push each other as far apart as they can. Turn the model, count the domains, name the shape, decide if it is polar.
(function () {
  'use strict';
  var C = SimKit.colors, D = SimKit.draw;
  var S3 = Math.sqrt(3) / 2, T = 1 / Math.sqrt(3);
  // Directions that put 2 to 6 electron domains as far apart as possible. Lone pairs take the LAST places in each list,
  // which is why the lists are ordered so those are the right places (equatorial for 5, opposite each other for 6).
  var DIRS = {
    1: [[0, 1, 0]],
    2: [[0, 1, 0], [0, -1, 0]],
    3: [[0, 1, 0], [S3, -0.5, 0], [-S3, -0.5, 0]],
    4: [[T, T, T], [-T, -T, T], [-T, T, -T], [T, -T, -T]],
    5: [[0, 1, 0], [0, -1, 0], [1, 0, 0], [-0.5, 0, S3], [-0.5, 0, -S3]],
    6: [[1, 0, 0], [-1, 0, 0], [0, 0, 1], [0, 0, -1], [0, 1, 0], [0, -1, 0]]
  };
  var EDG = { 1: 'linear', 2: 'linear', 3: 'trigonal planar', 4: 'tetrahedral', 5: 'trigonal bipyramidal', 6: 'octahedral' };
  // [molecular shape, ideal bond angles] by total domains and lone pairs
  var SHAPE = {
    '1-0': ['linear', 'none (two atoms)'], '2-0': ['linear', '180°'], '2-1': ['linear', 'none (two atoms)'],
    '3-0': ['trigonal planar', '120°'], '3-1': ['bent', 'a little less than 120°'], '3-2': ['linear', 'none (two atoms)'],
    '4-0': ['tetrahedral', '109.5°'], '4-1': ['trigonal pyramidal', 'a little less than 109.5°'], '4-2': ['bent', 'a little less than 109.5°'], '4-3': ['linear', 'none (two atoms)'],
    '5-0': ['trigonal bipyramidal', '90° and 120°'], '5-1': ['seesaw', 'a little less than 90° and 120°'], '5-2': ['T-shaped', 'a little less than 90°'], '5-3': ['linear', '180°'],
    '6-0': ['octahedral', '90°'], '6-1': ['square pyramidal', 'a little less than 90°'], '6-2': ['square planar', '90°']
  };
  var EN = { H: 2.20, B: 2.04, C: 2.55, N: 3.04, O: 3.44, F: 3.98, P: 2.19, S: 2.58, Cl: 3.16, Br: 2.96, I: 2.66, Xe: 2.6, Be: 1.57, X: 3.5, A: 2.5 };
  var COLOR = { H: '#f4f4f4', B: '#f2a7a0', C: '#4a4f57', N: '#3f6fd8', O: '#e0473c', F: '#8fd16a', P: '#f29a3d', S: '#e8d23a', Cl: '#3fb56b', Br: '#a8552f', I: '#7d4bb3', Xe: '#3fb0b8', Be: '#b8d86a', X: '#3fb56b', A: '#8a95a3' };
  var RAD = { H: 0.2, X: 0.3, A: 0.34 };
  // Examples. o: outer atoms as [element, bond order]. lp: lone pairs on the central atom. ang: measured angle. polar: is the molecule polar.
  var EX = {
    co2: { f: 'CO₂', n: 'carbon dioxide', c: 'C', o: [['O', 2], ['O', 2]], lp: 0, ang: '180°', polar: false },
    hcn: { f: 'HCN', n: 'hydrogen cyanide', c: 'C', o: [['H', 1], ['N', 3]], lp: 0, ang: '180°', polar: true },
    bf3: { f: 'BF₃', n: 'boron trifluoride', c: 'B', o: [['F', 1], ['F', 1], ['F', 1]], lp: 0, ang: '120°', polar: false, note: 'Boron has only six electrons here: fewer than an octet.' },
    ch2o: { f: 'CH₂O', n: 'formaldehyde', c: 'C', o: [['O', 2], ['H', 1], ['H', 1]], lp: 0, ang: 'H–C–H 116.5°', polar: true },
    no3: { f: 'NO₃⁻', n: 'nitrate ion', c: 'N', o: [['O', 2], ['O', 1], ['O', 1]], lp: 0, ang: '120°', polar: false, note: 'One of three resonance structures is drawn. All three N–O bonds are really the same.' },
    so2: { f: 'SO₂', n: 'sulfur dioxide', c: 'S', o: [['O', 2], ['O', 1]], lp: 1, ang: '119°', polar: true, note: 'One of two resonance structures is drawn.' },
    ch4: { f: 'CH₄', n: 'methane', c: 'C', o: [['H', 1], ['H', 1], ['H', 1], ['H', 1]], lp: 0, ang: '109.5°', polar: false },
    ch3cl: { f: 'CH₃Cl', n: 'chloromethane', c: 'C', o: [['Cl', 1], ['H', 1], ['H', 1], ['H', 1]], lp: 0, ang: 'close to 109.5°', polar: true },
    ccl4: { f: 'CCl₄', n: 'carbon tetrachloride', c: 'C', o: [['Cl', 1], ['Cl', 1], ['Cl', 1], ['Cl', 1]], lp: 0, ang: '109.5°', polar: false },
    nh4: { f: 'NH₄⁺', n: 'ammonium ion', c: 'N', o: [['H', 1], ['H', 1], ['H', 1], ['H', 1]], lp: 0, ang: '109.5°', polar: false },
    nh3: { f: 'NH₃', n: 'ammonia', c: 'N', o: [['H', 1], ['H', 1], ['H', 1]], lp: 1, ang: '107°', polar: true },
    nf3: { f: 'NF₃', n: 'nitrogen trifluoride', c: 'N', o: [['F', 1], ['F', 1], ['F', 1]], lp: 1, ang: '102°', polar: true },
    h3o: { f: 'H₃O⁺', n: 'hydronium ion', c: 'O', o: [['H', 1], ['H', 1], ['H', 1]], lp: 1, ang: 'about 113°', polar: true },
    h2o: { f: 'H₂O', n: 'water', c: 'O', o: [['H', 1], ['H', 1]], lp: 2, ang: '104.5°', polar: true },
    h2s: { f: 'H₂S', n: 'hydrogen sulfide', c: 'S', o: [['H', 1], ['H', 1]], lp: 2, ang: '92°', polar: true },
    of2: { f: 'OF₂', n: 'oxygen difluoride', c: 'O', o: [['F', 1], ['F', 1]], lp: 2, ang: '103°', polar: true },
    hcl: { f: 'HCl', n: 'hydrogen chloride', c: 'Cl', o: [['H', 1]], lp: 3, ang: 'none (two atoms)', polar: true },
    pcl5: { f: 'PCl₅', n: 'phosphorus pentachloride', c: 'P', o: [['Cl', 1], ['Cl', 1], ['Cl', 1], ['Cl', 1], ['Cl', 1]], lp: 0, ang: '90° and 120°', polar: false, adv: true },
    sf4: { f: 'SF₄', n: 'sulfur tetrafluoride', c: 'S', o: [['F', 1], ['F', 1], ['F', 1], ['F', 1]], lp: 1, ang: '87° and 102°', polar: true, adv: true },
    clf3: { f: 'ClF₃', n: 'chlorine trifluoride', c: 'Cl', o: [['F', 1], ['F', 1], ['F', 1]], lp: 2, ang: '87.5°', polar: true, adv: true },
    xef2: { f: 'XeF₂', n: 'xenon difluoride', c: 'Xe', o: [['F', 1], ['F', 1]], lp: 3, ang: '180°', polar: false, adv: true },
    sf6: { f: 'SF₆', n: 'sulfur hexafluoride', c: 'S', o: [['F', 1], ['F', 1], ['F', 1], ['F', 1], ['F', 1], ['F', 1]], lp: 0, ang: '90°', polar: false, adv: true },
    brf5: { f: 'BrF₅', n: 'bromine pentafluoride', c: 'Br', o: [['F', 1], ['F', 1], ['F', 1], ['F', 1], ['F', 1]], lp: 1, ang: 'about 85°', polar: true, adv: true },
    xef4: { f: 'XeF₄', n: 'xenon tetrafluoride', c: 'Xe', o: [['F', 1], ['F', 1], ['F', 1], ['F', 1]], lp: 2, ang: '90°', polar: false, adv: true }
  };
  var KEYS = Object.keys(EX);

  // The molecule now on show, from an example or from the two sliders.
  function current(sim) {
    var k = sim.get('ex'), e = EX[k], adv = sim.get('level') === 'adv';
    if (e && (!e.adv || adv)) return { f: e.f, n: e.n, c: e.c, o: e.o, lp: e.lp, ang: e.ang, polar: e.polar, note: e.note, example: true };
    var b = sim.get('b'), lp = sim.get('lp'), max = adv ? 6 : 4, o = [], i;
    if (b + lp > max) lp = max - b; if (b + lp === 6 && lp > 2) lp = 2; if (lp < 0) lp = 0;
    for (i = 0; i < b; i++) o.push(['X', 1]);
    var sh = SHAPE[(b + lp) + '-' + lp], dirs = DIRS[b + lp], sx = 0, sy = 0, sz = 0;
    for (i = 0; i < b; i++) { sx += dirs[i][0]; sy += dirs[i][1]; sz += dirs[i][2]; }
    return { f: 'AX' + (b > 1 ? '₀₁₂₃₄₅₆'.charAt(b) : '') + (lp ? 'E' + (lp > 1 ? '₀₁₂₃'.charAt(lp) : '') : ''), n: 'A = central atom, X = bonded atom, E = lone pair', c: 'A', o: o, lp: lp, ang: sh ? sh[1] : '', polar: Math.sqrt(sx * sx + sy * sy + sz * sz) > 0.01, example: false };
  }
  function rot(v, yaw, pitch) {
    var x = v[0] * Math.cos(yaw) + v[2] * Math.sin(yaw), z = -v[0] * Math.sin(yaw) + v[2] * Math.cos(yaw), y = v[1];
    return [x, y * Math.cos(pitch) - z * Math.sin(pitch), y * Math.sin(pitch) + z * Math.cos(pitch)];
  }
  function ball(ctx, x, y, r, color) {
    var g = ctx.createRadialGradient(x - r * 0.35, y - r * 0.35, r * 0.1, x, y, r); g.addColorStop(0, '#ffffff'); g.addColorStop(0.25, color); g.addColorStop(1, shade(color));
    ctx.beginPath(); ctx.arc(x, y, r, 0, 2 * Math.PI); ctx.fillStyle = g; ctx.fill(); ctx.strokeStyle = 'rgba(22,32,43,0.5)'; ctx.lineWidth = 1; ctx.stroke();
  }
  function shade(hex) { var n = parseInt(hex.slice(1), 16), r = (n >> 16) * 0.55, g = ((n >> 8) & 255) * 0.55, b = (n & 255) * 0.55; return 'rgb(' + (r | 0) + ',' + (g | 0) + ',' + (b | 0) + ')'; }

  SimKit.create({
    title: 'Molecular Shapes (VSEPR)',
    tagline: 'Electron domains spread out. Turn the model and name the shape.',
    tryFirst: [{ label: 'CH₄', set: { ex: 'ch4' } }, { label: 'NH₃', set: { ex: 'nh3' } }, { label: 'H₂O', set: { ex: 'h2o' } }],
    dt: 1 / 60, clock: false, transport: false, autoplay: true,
    controls: [
      { id: 'level', type: 'select', label: 'Level', value: 'basic', options: [{ value: 'basic', label: 'Up to 4 electron domains' }, { value: 'adv', label: 'Up to 6 electron domains (expanded octets)' }] },
      { id: 'ex', type: 'select', label: 'Molecule or ion', value: 'h2o', options: [{ value: 'own', label: 'Build my own with the sliders' }].concat(KEYS.map(function (k) { return { value: k, label: EX[k].f + '  ' + EX[k].n + (EX[k].adv ? '  (needs the up-to-6 level)' : '') }; })) },
      { more: true, id: 'b', type: 'slider', label: 'Atoms bonded to the central atom', min: 1, max: 6, step: 1, value: 2 },
      { more: true, id: 'lp', type: 'slider', label: 'Lone pairs on the central atom', min: 0, max: 3, step: 1, value: 2 },
      { type: 'heading', label: 'Show' },
      { id: 'showLp', type: 'toggle', label: 'Lone pairs', value: true },
      { id: 'showAng', type: 'toggle', label: 'Bond angle', value: true },
      { id: 'showDip', type: 'toggle', label: 'Bond dipoles and polarity', value: false },
      { more: true, id: 'spin', type: 'toggle', label: 'Turn slowly', value: true, hint: 'Drag the model to turn it yourself.' },
      { type: 'heading', label: 'Practice' },
      { type: 'button', label: 'Give me one to predict', primary: true, onClick: function (sim) {
        var adv = sim.get('level') === 'adv', pool = KEYS.filter(function (k) { return adv || !EX[k].adv; }), pick;
        do { pick = pool[Math.floor(Math.random() * pool.length)]; } while (pick === sim.get('ex') && pool.length > 1);
        sim.set('ex', pick); sim.setControl('b', { max: 6 }); sim.set('b', EX[pick].o.length); sim.set('lp', EX[pick].lp); sim.state.last = pick; sim.state.hidden = true; sim.message('Draw the Lewis structure, count the domains, and predict the shape and polarity. Then press Show the answer.');
      } },
      { type: 'button', label: 'Show the answer', onClick: function (sim) { sim.state.hidden = false; sim.message(''); } }
    ],
    about: {
      model: [
        'VSEPR: the groups of electrons around a central atom (electron domains) repel each other and move as far apart as possible.',
        'A single, double or triple bond each counts as one domain. A lone pair counts as one domain.',
        'The arrangement of all the domains is the electron-domain geometry. The shape made by the atoms alone is the molecular shape.',
        'Lone pairs push a little harder than bonding pairs, so real bond angles next to a lone pair are a little smaller than the ideal ones. Measured angles are given for the real molecules.',
        'A molecule is polar when its bond dipoles do not cancel. The arrows point toward the more electronegative atom.',
        'With five domains, lone pairs take the positions around the middle. With six, two lone pairs sit opposite each other.'
      ],
      limits: [
        'The model is drawn with ideal angles. The small squeezing by lone pairs is given as a number, not drawn.',
        'Atoms are balls and bonds are sticks. Real atoms are not hard balls, and lone pairs are not solid lobes.',
        'For ions and molecules with resonance, one structure is drawn. The real bonds are all alike.',
        'Only one central atom is shown. Larger molecules have a shape around each of their inner atoms.'
      ],
      tryThis: [
        'Compare CH₄, NH₃ and H₂O. All have four electron domains. Why are the shapes and the angles different?',
        'CO₂ and H₂O both have two bonded atoms. Why is one linear and one bent? Which is polar?',
        'CCl₄ has four polar bonds but is not a polar molecule. Turn on the dipoles and explain.',
        'Use the sliders. Find every shape you can make with four electron domains.',
        'Press “Give me one to predict”. Draw the Lewis structure on paper first.'
      ]
    },

    init: function (sim) { var st = sim.state; st.yaw = 0.6; st.pitch = 0.35; st.hidden = false; st.drag = null; st.last = sim.get('ex'); },
    onControl: function (sim, id) {
      if (id === 'b' || id === 'lp') sim.set('ex', 'own');
      if (id === 'ex' || id === 'level' || id === 'b' || id === 'lp') { sim.state.hidden = false; sim.message(''); }
      var e = EX[sim.get('ex')], st = sim.state;
      if (id === 'ex' && e && e.adv && sim.get('level') !== 'adv') {       // keep the model that was there
        sim.set('ex', st.last || 'h2o'); sim.message(e.f + ' (' + e.n + ') has more than four electron domains. Set Level to “Up to 6 electron domains” to see it.'); return;
      }
      st.last = sim.get('ex');
      if (id === 'ex' && e && (!e.adv || sim.get('level') === 'adv')) { sim.setControl('b', { max: 6 }); sim.set('b', e.o.length); sim.set('lp', e.lp); }
      if (e && e.adv && sim.get('level') !== 'adv') sim.message('That one has more than four electron domains. Change the level to see it.');
    },
    onPointer: function (sim, kind, pt) {
      var st = sim.state;
      if (kind === 'down' && pt.x < 520) st.drag = { x: pt.x, y: pt.y };
      else if (kind === 'drag' && st.drag) { st.yaw += (pt.x - st.drag.x) * 0.012; st.pitch = SimKit.clamp(st.pitch + (pt.y - st.drag.y) * 0.012, -1.5, 1.5); st.drag = { x: pt.x, y: pt.y }; }
      else if (kind === 'up') st.drag = null;
    },
    step: function (sim, dt) { if (sim.get('spin') && !sim.state.drag) sim.state.yaw += dt * 0.5; },
    update: function (sim) {
      var own = sim.get('ex') === 'own' || (EX[sim.get('ex')] && EX[sim.get('ex')].adv && sim.get('level') !== 'adv');
      sim.enable('b', true); sim.enable('lp', true);
      if (own) sim.setControl('b', { max: sim.get('level') === 'adv' ? 6 : 4 });
    },

    draw: function (sim, ctx) {
      var st = sim.state, m = current(sim), b = m.o.length, total = b + m.lp, dirs = DIRS[total] || DIRS[1], cx = 262, cy = 262, L = total > 4 ? 128 : 140, items = [], i;
      var key = total + '-' + m.lp, sh = SHAPE[key] || ['', ''];
      if (st.hidden) {
        D.text(ctx, m.f, cx, 230, { size: 64, bold: true, align: 'center' });
        D.text(ctx, m.n, cx, 266, { size: 18, align: 'center', color: '#51606f' });
        D.text(ctx, 'Predict first. The model is hidden.', cx, 320, { size: 16, align: 'center', color: '#51606f' });
      } else {
        // collect everything to draw, then paint from back to front
        items.push({ z: 0, kind: 'center' });
        for (i = 0; i < total; i++) { var p = rot(dirs[i], st.yaw, st.pitch); items.push({ z: p[2] * (i < b ? 1 : 0.6), kind: i < b ? 'atom' : 'lp', p: p, i: i }); }
        items.sort(function (a, c2) { return a.z - c2.z; });
        var rc = (RAD[m.c] || 0.3) * L * 0.9;
        items.forEach(function (it) {
          if (it.kind === 'center') { ball(ctx, cx, cy, rc, COLOR[m.c] || '#8a95a3'); D.text(ctx, m.c, cx, cy + 6, { size: 17, bold: true, align: 'center', color: m.c === 'H' || m.c === 'S' || m.c === 'F' ? '#16202b' : '#ffffff' }); return; }
          var x = cx + it.p[0] * L, y = cy - it.p[1] * L, len = Math.sqrt(it.p[0] * it.p[0] + it.p[1] * it.p[1]) || 1e-6, ux = it.p[0] / len, uy = -it.p[1] / len;
          if (it.kind === 'atom') {
            var el = m.o[it.i][0], order = m.o[it.i][1], r = (RAD[el] || 0.27) * L * 0.9 * (1 + 0.12 * it.p[2]), k;
            for (k = 0; k < order; k++) { var off = (k - (order - 1) / 2) * 7; ctx.strokeStyle = '#7b8794'; ctx.lineWidth = order > 1 ? 5 : 8; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(cx - uy * off, cy + ux * off); ctx.lineTo(x - uy * off, y + ux * off); ctx.stroke(); }
            ball(ctx, x, y, r, COLOR[el] || '#8a95a3');
            if (el !== 'X') D.text(ctx, el, x, y + 5, { size: 15, bold: true, align: 'center', color: (el === 'H' || el === 'F' || el === 'S') ? '#16202b' : '#ffffff' });
            if (sim.get('showDip') && Math.abs((EN[el] || 0) - (EN[m.c] || 0)) > 0.3) {       // bond dipole arrow toward the more electronegative atom
              var toOuter = EN[el] > EN[m.c], ax0 = cx + ux * len * L * 0.28 + uy * 16, ay0 = cy + uy * len * L * 0.28 - ux * 16, ax1 = cx + ux * len * L * 0.72 + uy * 16, ay1 = cy + uy * len * L * 0.72 - ux * 16;
              ctx.strokeStyle = C.red; ctx.fillStyle = C.red; ctx.lineWidth = 2; if (toOuter) D.arrow(ctx, ax0, ay0, ax1, ay1, 8); else D.arrow(ctx, ax1, ay1, ax0, ay0, 8);
            }
          } else if (sim.get('showLp')) {
            var mx = cx + it.p[0] * L * 0.5, my = cy - it.p[1] * L * 0.5;
            ctx.save(); ctx.translate(mx, my); ctx.rotate(Math.atan2(uy, ux)); ctx.beginPath(); ctx.ellipse(0, 0, L * (0.16 + 0.22 * len), L * 0.2, 0, 0, 2 * Math.PI);
            ctx.fillStyle = 'rgba(230,159,0,0.30)'; ctx.fill(); ctx.strokeStyle = 'rgba(180,120,0,0.8)'; ctx.lineWidth = 1.5; ctx.stroke();
            ctx.fillStyle = '#16202b'; ctx.beginPath(); ctx.arc(L * 0.1 * len, -6, 3.2, 0, 2 * Math.PI); ctx.arc(L * 0.1 * len, 6, 3.2, 0, 2 * Math.PI); ctx.fill(); ctx.restore();
          }
        });
        // bond angle arc between the first two bonded atoms that are neighbors
        if (sim.get('showAng') && b >= 2) {
          var a = dirs[0], bb = dirs[total === 5 ? 2 : 1]; if (total === 6) bb = dirs[2];
          var dot = a[0] * bb[0] + a[1] * bb[1] + a[2] * bb[2], ang = Math.acos(SimKit.clamp(dot, -1, 1)), n;
          if ((total === 5 ? 2 : (total === 6 ? 2 : 1)) < b && ang < 3.1) {
            ctx.strokeStyle = C.blue; ctx.lineWidth = 2; ctx.beginPath();
            for (n = 0; n <= 16; n++) { var t = n / 16, s0 = Math.sin((1 - t) * ang) / Math.sin(ang), s1 = Math.sin(t * ang) / Math.sin(ang), q = rot([a[0] * s0 + bb[0] * s1, a[1] * s0 + bb[1] * s1, a[2] * s0 + bb[2] * s1], st.yaw, st.pitch);
              if (n) ctx.lineTo(cx + q[0] * L * 0.42, cy - q[1] * L * 0.42); else ctx.moveTo(cx + q[0] * L * 0.42, cy - q[1] * L * 0.42);
              if (n === 8) { st.lab = [cx + q[0] * L * 0.42, cy - q[1] * L * 0.42]; } }
            ctx.stroke(); var out = Math.hypot(st.lab[0] - cx, st.lab[1] - cy) || 1, lx = cx + (st.lab[0] - cx) / out * (rc + 62), ly = cy + (st.lab[1] - cy) / out * (rc + 26); D.text(ctx, 'ideal ' + Math.round(ang * 180 / Math.PI * 10) / 10 + '°', lx, ly + 5, { size: 14, bold: true, align: 'center', color: C.blue });
          }
        }
        D.text(ctx, 'Drag to turn the model', cx, 486, { size: 13, align: 'center', color: '#51606f' });
      }
      // ---------- information panel
      var px = 524, y = 44, hid = st.hidden;
      D.text(ctx, m.f, px, y, { size: 34, bold: true }); D.text(ctx, m.n, px, y + 22, { size: 13.5, color: '#51606f' });
      function line(label, value, yy, big) { D.text(ctx, label, px, yy, { size: 13, color: '#51606f' }); D.text(ctx, hid ? '?' : value, px, yy + 21, { size: big ? 19 : 16, bold: true, color: hid ? '#9aa5b1' : '#16202b' }); }
      line('Electron domains on the central atom', total + '  (' + b + ' bonding, ' + m.lp + ' lone pair' + (m.lp === 1 ? '' : 's') + ')', 100);
      line('Electron-domain geometry', EDG[total] || '', 152);
      line('Molecular shape', sh[0], 204, true);
      line('Predicted bond angle', sh[1], 256);
      if (m.example) line('Measured bond angle', m.ang, 308);
      line('Polar molecule?', (m.polar ? 'Yes: dipoles do not cancel' : 'No: the dipoles cancel'), m.example ? 360 : 308);
      if (!hid && m.note) { var words = m.note.split(' '), ln = '', yy = 424; ctx.font = '13px ' + (SimKit._font || 'sans-serif'); words.forEach(function (w) { if (ctx.measureText(ln + w).width > 250) { D.text(ctx, ln, px, yy, { size: 13, color: '#51606f' }); yy += 17; ln = ''; } ln += w + ' '; }); D.text(ctx, ln, px, yy, { size: 13, color: '#51606f' }); }
      if (!hid && sim.get('showLp') && m.lp) { ctx.fillStyle = 'rgba(230,159,0,0.30)'; ctx.strokeStyle = 'rgba(180,120,0,0.8)'; ctx.beginPath(); ctx.ellipse(34, 36, 14, 9, 0, 0, 2 * Math.PI); ctx.fill(); ctx.stroke(); D.text(ctx, 'lone pair', 54, 41, { size: 13, color: '#51606f' }); }
      if (!hid && sim.get('showDip')) { ctx.strokeStyle = C.red; ctx.fillStyle = C.red; ctx.lineWidth = 2; D.arrow(ctx, 22, 62, 48, 62, 7); D.text(ctx, 'bond dipole, toward the more electronegative atom', 54, 67, { size: 13, color: '#51606f' }); }
    }
  });
})();
