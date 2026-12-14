// TITLE: Collision Orientation
// One collision at a time: turn the two molecules, choose the energy, launch them, and see whether they react. NO2 + CO gives NO + CO2.
(function () {
  'use strict';
  var C = SimKit.colors, D = SimKit.draw;
  var EA = 134; // kJ/mol, measured activation energy for NO2 + CO -> NO + CO2 (one-step path at high temperature)
  var RAD = { N: 16, O: 15, C: 16 }, COL = { N: '#2D5FD0', O: '#D1343B', C: '#3d4650' }, CY = 215;
  function rad(d) { return d * Math.PI / 180; }
  // Atoms of each molecule for a center position and a turn angle.
  function no2(cx, th) { var t = rad(th), nx = cx + 9 * Math.cos(t), ny = CY + 9 * Math.sin(t), a = t + Math.PI, h = rad(67);
    return [{ el: 'N', x: nx, y: ny }, { el: 'O', x: nx + 36 * Math.cos(a + h), y: ny + 36 * Math.sin(a + h) }, { el: 'O', x: nx + 36 * Math.cos(a - h), y: ny + 36 * Math.sin(a - h) }]; }
  function co(cx, th) { var t = rad(th); return [{ el: 'C', x: cx + 17 * Math.cos(t), y: CY + 17 * Math.sin(t) }, { el: 'O', x: cx - 17 * Math.cos(t), y: CY - 17 * Math.sin(t) }]; }
  function touch(A, B) { var best = null, i, j, g; for (i = 0; i < A.length; i++) for (j = 0; j < B.length; j++) { g = Math.hypot(A[i].x - B[j].x, A[i].y - B[j].y) - RAD[A[i].el] - RAD[B[j].el]; if (g <= 0 && (!best || g < best.g)) best = { i: i, j: j, g: g }; } return best; }
  // Which atoms meet first for these two turn angles (used for the batch of random collisions).
  function firstContact(a1, a2) { var sep, t; for (sep = 200; sep > 10; sep -= 1) { t = touch(no2(400 - sep / 2, a1), co(400 + sep / 2, a2)); if (t) return t; } return null; }
  function good(t) { return t && t.i > 0 && t.j === 0; }
  function describe(t) { return (t.j === 0 ? 'C' : 'O') + ' of CO met ' + (t.i === 0 ? 'N' : 'O') + ' of NO₂'; }
  function atom(ctx, a, glow) {
    if (glow) { ctx.beginPath(); ctx.arc(a.x, a.y, RAD[a.el] + 6, 0, 6.3); ctx.fillStyle = 'rgba(230,159,0,0.45)'; ctx.fill(); }
    ctx.beginPath(); ctx.arc(a.x, a.y, RAD[a.el], 0, 6.3); ctx.fillStyle = COL[a.el]; ctx.fill(); ctx.strokeStyle = 'rgba(0,0,0,0.35)'; ctx.lineWidth = 1; ctx.stroke();
    D.text(ctx, a.el, a.x, a.y + 5, { size: 14, bold: true, align: 'center', color: '#ffffff' });
  }
  function bond(ctx, a, b, n) { var dx = b.x - a.x, dy = b.y - a.y, L = Math.hypot(dx, dy) || 1, px = -dy / L, py = dx / L, k, off;
    ctx.strokeStyle = '#16202b'; ctx.lineWidth = 3; for (k = 0; k < n; k++) { off = (k - (n - 1) / 2) * 6; ctx.beginPath(); ctx.moveTo(a.x + px * off, a.y + py * off); ctx.lineTo(b.x + px * off, b.y + py * off); ctx.stroke(); } }
  function setup(sim) { var st = sim.state; st.ph = 'aim'; st.sep = 430; st.t = 0; st.contact = null; st.free = null; }

  SimKit.create({
    title: 'Collision Orientation',
    tagline: 'Turn the molecules and launch. Not every hit makes products.',
    tryFirst: [{ label: 'Launch', press: 'Launch' }],
    dt: 1 / 120, clock: false, transport: false, autoplay: true,
    controls: [
      { id: 'a1', type: 'slider', label: 'Turn NO₂', min: 0, max: 355, step: 5, value: 0, format: function (v) { return v + '°'; }, hint: 'Or drag a molecule on the picture to turn it.' },
      { id: 'a2', type: 'slider', label: 'Turn CO', min: 0, max: 355, step: 5, value: 0, format: function (v) { return v + '°'; } },
      { id: 'E', type: 'slider', label: 'Collision energy', min: 20, max: 250, step: 2, value: 90, format: function (v) { return v + ' kJ/mol'; } },
      { type: 'button', label: 'Launch', primary: true, onClick: function (sim) { if (sim.state.ph === 'aim') { sim.state.ph = 'go'; sim.message(''); } } },
      { type: 'button', label: 'Random turn', onClick: function (sim) { setup(sim); sim.set('a1', 5 * Math.floor(Math.random() * 72)); sim.set('a2', 5 * Math.floor(Math.random() * 72)); } },
      { more: true, type: 'heading', label: 'Many collisions' },
      { more: true, type: 'button', label: '100 random collisions at this energy', onClick: function (sim) {
        var n = 0, k, E = sim.get('E'); for (k = 0; k < 100; k++) if (good(firstContact(Math.random() * 360, Math.random() * 360))) n++;
        sim.state.batch = { n: n, E: E, made: E >= EA ? n : 0 }; } }
    ],
    readouts: [
      { id: 'tries', label: 'Collisions tried', unit: '', fixed: 0 }, { id: 'made', label: 'Made products', unit: '', fixed: 0 }
    ],
    table: {
      title: 'Collision log',
      columns: [{ id: 'E', label: 'Energy', unit: 'kJ/mol', fixed: 0 }, { id: 'c', label: 'What met first' }, { id: 'o', label: 'Orientation' }, { id: 'e', label: 'Enough energy?' }, { id: 'r', label: 'Result' }],
      emptyText: 'Each launch is logged here.'
    },
    about: {
      model: [
        'The reaction is NO₂ + CO → NO + CO₂. An oxygen atom moves from NO₂ to the carbon atom of CO.',
        'Collision theory: to react, particles must (1) collide, (2) collide with the right orientation, and (3) collide with at least the activation energy.',
        'Right orientation here: the carbon end of CO must meet an oxygen atom of NO₂. The new C to O bond can only start to form if those two atoms touch.',
        'The activation energy is 134 kJ/mol (measured). The reaction releases 226 kJ/mol overall.',
        'The batch button turns both molecules to random angles 100 times and counts how many times C meets O first.',
        'If either requirement is missing, the molecules bounce apart unchanged.'
      ],
      limits: [
        'Real molecules move in three dimensions, spin and vibrate. This picture is flat and the molecules do not spin on the way in.',
        'Real collisions are not all head-on, and the energy that counts is the energy along the line of the collision.',
        'In a real gas the collision energies are spread out. Here you choose one energy. See the Collision Theory sim for the spread.',
        'Below about 225 °C this reaction really goes by a different, two-step path. The one-step path shown is the high-temperature one.'
      ],
      tryThis: [
        'Find a pair of turn angles that works. Then find a very different pair that also works.',
        'Use a good orientation with 100 kJ/mol. What happens? What is the smallest energy that works?',
        'Use 250 kJ/mol with the oxygen end of CO leading. Does extra energy make up for a wrong orientation?',
        'Run 100 random collisions a few times. About what fraction have the right orientation?',
        'Why does only a tiny fraction of all collisions in a real gas lead to products?'
      ]
    },

    init: function (sim) { var st = sim.state; st.tries = 0; st.made = 0; st.batch = null; setup(sim); sim.message('Turn the molecules so the reaction can happen, then press Launch.'); },
    onControl: function (sim, id) { if (id !== 'E' && sim.state.ph !== 'go') setup(sim); },
    onPointer: function (sim, kind, pt) {
      var st = sim.state; if (st.ph === 'done') setup(sim); if (st.ph !== 'aim') return;
      if (kind === 'down') { st.grab = Math.hypot(pt.x - 185, pt.y - CY) < 80 ? 'a1' : (Math.hypot(pt.x - 615, pt.y - CY) < 80 ? 'a2' : null); }
      if ((kind === 'down' || kind === 'drag') && st.grab) { var cx = st.grab === 'a1' ? 185 : 615, a = Math.atan2(pt.y - CY, pt.x - cx) * 180 / Math.PI; if (st.grab === 'a2') a += 0; a = ((Math.round(a / 5) * 5) % 360 + 360) % 360; sim.set(st.grab, a); }
      if (kind === 'up') st.grab = null;
    },
    step: function (sim, dt) {
      var st = sim.state, E = sim.get('E'), v = 140 + E * 1.6, A, B, t;
      if (st.ph === 'go') {
        st.sep -= v * dt; A = no2(400 - st.sep / 2, sim.get('a1')); B = co(400 + st.sep / 2, sim.get('a2')); t = touch(A, B);
        if (t) {
          var okO = good(t), okE = E >= EA; st.contact = t; st.t = 0; st.tries++;
          if (okO && okE) {
            st.made++; st.ph = 'react'; var Ot = A[t.i], other = A[t.i === 1 ? 2 : 1];
            st.free = { no: [A[0], other], co: B, o: Ot, v: v * 0.45 };
            sim.message('Products! C met O with enough energy: the O atom moved to carbon.');
          } else { st.ph = 'bounce'; st.v = v * 0.5; sim.message(!okO && !okE ? 'No reaction: wrong orientation and too little energy.' : (!okO ? 'No reaction: wrong orientation. ' + describe(t) + '. Carbon must meet an oxygen of NO₂.' : 'No reaction: right orientation, but ' + E + ' kJ/mol is less than the 134 kJ/mol needed.')); }
          sim.addRow({ E: E, c: describe(t), o: okO ? 'right' : 'wrong', e: okE ? 'yes' : 'no', r: okO && okE ? 'NO + CO₂' : 'bounced' });
        }
      } else if (st.ph === 'bounce') { st.t += dt; st.sep += st.v * dt; if (st.t > 1.3) st.ph = 'done'; }
      else if (st.ph === 'react') {
        st.t += dt; var f = st.free, d = f.v * dt, c = f.co[0], o = f.co[1], tx, ty, k;
        f.no.forEach(function (a) { a.x -= d; }); f.co.forEach(function (a) { a.x += d; });
        tx = c.x + (c.x - o.x) * 1.0; ty = c.y + (c.y - o.y) * 1.0; k = Math.min(1, dt * 9); f.o.x += d + (tx - f.o.x - d) * k; f.o.y += (ty - f.o.y) * k;
        if (st.t > 1.5) st.ph = 'done';
      }
    },
    update: function (sim) { sim.readout('tries', sim.state.tries); sim.readout('made', sim.state.made); },

    draw: function (sim, ctx) {
      var st = sim.state, E = sim.get('E'), A, B, t = st.contact, y;
      if (st.ph === 'aim') { D.text(ctx, 'NO₂', 185, 70, { size: 20, bold: true, align: 'center' }); D.text(ctx, 'CO', 615, 70, { size: 20, bold: true, align: 'center' }); }
      if (st.ph === 'react' || (st.ph === 'done' && st.free)) {
        var f = st.free; bond(ctx, f.no[0], f.no[1], 2); bond(ctx, f.co[0], f.co[1], 2); bond(ctx, f.co[0], f.o, 2);
        f.no.forEach(function (a) { atom(ctx, a); }); atom(ctx, f.o, st.t < 0.5); f.co.forEach(function (a) { atom(ctx, a); });
        if (st.t > 0.6) { D.text(ctx, 'NO', (f.no[0].x + f.no[1].x) / 2, CY + 70, { size: 18, bold: true, align: 'center', color: C.green }); D.text(ctx, 'CO₂', f.co[0].x, CY + 70, { size: 18, bold: true, align: 'center', color: C.green }); }
      } else {
        A = no2(400 - st.sep / 2, sim.get('a1')); B = co(400 + st.sep / 2, sim.get('a2'));
        bond(ctx, A[0], A[1], 2); bond(ctx, A[0], A[2], 1); bond(ctx, B[0], B[1], 3);
        A.forEach(function (a, i) { atom(ctx, a, t && st.ph === 'bounce' && st.t < 0.4 && i === t.i); }); B.forEach(function (a, i) { atom(ctx, a, t && st.ph === 'bounce' && st.t < 0.4 && i === t.j); });
        if (st.ph === 'aim') { D.arrow(ctx, 265, CY, 330, CY, 9); D.arrow(ctx, 535, CY, 470, CY, 9); D.text(ctx, 'drag to turn', 185, CY + 92, { size: 12, align: 'center', color: '#51606f' }); D.text(ctx, 'drag to turn', 615, CY + 92, { size: 12, align: 'center', color: '#51606f' }); }
      }
      // three requirements
      var okO = t ? good(t) : null, okE = E >= EA, done = st.ph !== 'aim' && st.ph !== 'go';
      y = 368; D.text(ctx, 'To react, a collision needs all three:', 30, y, { size: 14, bold: true });
      [['1. The particles collide', done ? true : null], ['2. Right orientation: C of CO meets an O of NO₂', done ? okO : null], ['3. Enough energy: at least 134 kJ/mol', done ? okE : null]].forEach(function (r) {
        y += 26; D.text(ctx, r[1] === null ? '•' : (r[1] ? '✓' : '✗'), 40, y, { size: 16, bold: true, align: 'center', color: r[1] === null ? '#7b8794' : (r[1] ? C.green : C.red) }); D.text(ctx, r[0], 56, y, { size: 14 });
      });
      if (st.batch) { var b = st.batch; D.text(ctx, '100 random collisions at ' + b.E + ' kJ/mol: ' + b.n + ' had the right orientation, ' + b.made + ' made products.', 30, 482, { size: 13.5, bold: true, color: C.blue }); }
      // energy gauge
      var gx = 640, gy = 350, gw = 130, gh = 110, top = 250;
      D.text(ctx, 'Collision energy', gx, gy - 8, { size: 13, bold: true });
      ctx.fillStyle = '#eef1f5'; ctx.fillRect(gx, gy, 34, gh); ctx.fillStyle = okE ? C.green : C.orange; var h = gh * E / top; ctx.fillRect(gx, gy + gh - h, 34, h); ctx.strokeStyle = '#16202b'; ctx.lineWidth = 1; ctx.strokeRect(gx, gy, 34, gh);
      var ey = gy + gh - gh * EA / top; ctx.strokeStyle = C.red; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(gx - 5, ey); ctx.lineTo(gx + 42, ey); ctx.stroke();
      D.text(ctx, 'needed: 134', gx + 46, ey + 4, { size: 12, color: C.red }); D.text(ctx, 'this one: ' + E, gx + 46, gy + gh - h + (Math.abs(gy + gh - h - ey) < 14 ? (E >= EA ? -10 : 18) : 4), { size: 12 }); D.text(ctx, 'kJ/mol', gx + 46, gy + gh, { size: 11, color: '#51606f' });
    }
  });
})();
