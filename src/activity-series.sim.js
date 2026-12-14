// TITLE: Activity Series and Single Replacement
// Dip a metal strip into a solution of another metal's ions or into acid. See whether it reacts, fill in a results grid, and build the activity series from your own tests.
(function () {
  'use strict';
  var C = SimKit.colors, D = SimKit.draw;
  // Standard reduction potentials (V, 25 C). A metal reacts with an ion that has a higher potential than its own.
  var M = {
    Mg: { z: 2, E: -2.37, col: '#c9cfd6', sol: [228, 234, 240] }, Al: { z: 3, E: -1.66, col: '#d3d8de', sol: [228, 234, 240] }, Zn: { z: 2, E: -0.76, col: '#9aa3ad', sol: [228, 234, 240] },
    Fe: { z: 2, E: -0.44, col: '#777e86', sol: [205, 228, 200] }, Ni: { z: 2, E: -0.26, col: '#a8a9a0', sol: [150, 210, 160] }, Sn: { z: 2, E: -0.14, col: '#c2c5c9', sol: [228, 234, 240] },
    Pb: { z: 2, E: -0.13, col: '#5f666e', sol: [228, 234, 240] }, H: { z: 1, E: 0.00, col: '#ffffff', sol: [235, 238, 242] }, Cu: { z: 2, E: 0.34, col: '#c7773a', sol: [120, 175, 235] }, Ag: { z: 1, E: 0.80, col: '#e9ecef', sol: [228, 234, 240] }
  };
  var METALS = ['Mg', 'Al', 'Zn', 'Fe', 'Ni', 'Sn', 'Pb', 'Cu', 'Ag'], IONS = ['Mg', 'Al', 'Zn', 'Fe', 'Ni', 'Sn', 'Pb', 'H', 'Cu', 'Ag'], SUPS = { 1: '⁺', 2: '²⁺', 3: '³⁺' };
  function ion(k) { return k + SUPS[M[k].z]; } function co(n) { return n === 1 ? '' : n + ' '; } function gcd(a, b) { return b ? gcd(b, a % b) : a; }
  function reacts(m, i) { return m !== i && M[m].E < M[i].E; }
  SimKit.create({
    title: 'Activity Series and Single Replacement',
    tagline: "Dip a metal into a solution of another metal's ions. Does it react?",
    tryFirst: [{ label: 'Zinc into copper ions', set: { metal: 'Zn', ion: 'Cu' }, press: 'Dip the metal in' }, { label: 'Copper into zinc ions', set: { metal: 'Cu', ion: 'Zn' }, press: 'Dip the metal in' }],
    dt: 1 / 60, transport: false, clock: false, autoplay: true,
    controls: [
      { id: 'metal', type: 'select', label: 'Metal strip', value: 'Zn', options: METALS.map(function (k) { return { value: k, label: k }; }) },
      { id: 'ion', type: 'select', label: 'Solution', value: 'Cu', options: IONS.map(function (k) { return { value: k, label: k === 'H' ? 'HCl (hydrochloric acid, H⁺ ions)' : k + '(NO₃)' + (M[k].z > 1 ? '₀₁₂₃'.charAt(M[k].z) : '') + '   (' + ion(k) + ' ions)' }; }) },
      { type: 'button', label: 'Dip the metal in', primary: true, onClick: function (sim) { var st = sim.state; st.dip = true; st.t = 0; st.grid[sim.get('metal') + '|' + sim.get('ion')] = reacts(sim.get('metal'), sim.get('ion')) ? 1 : -1; } },
      { more: true, type: 'button', label: 'Test every combination', onClick: function (sim) { METALS.forEach(function (m) { IONS.forEach(function (i) { if (m !== i) sim.state.grid[m + '|' + i] = reacts(m, i) ? 1 : -1; }); }); } },
      { id: 'eq', type: 'toggle', label: 'Show the equation and who lost electrons', value: true },
      { more: true, id: 'series', type: 'toggle', label: 'Show the activity series', value: false, hint: 'Leave off and work it out from your grid first.' }
    ],
    about: {
      model: [
        'In a single replacement reaction a metal atom gives electrons to the ions of another metal (or to H⁺). The first metal is oxidized and goes into solution. The ions are reduced and come out as metal (or as hydrogen gas).',
        'It only happens one way: the metal must be more active (more easily oxidized) than the element whose ions are in the solution.',
        'Whether each pair reacts is decided from measured standard reduction potentials. The activity series is those potentials in order.',
        'Nitrate and chloride are spectator ions and are left out of the net ionic equations.',
        'Charges must balance: electrons lost equal electrons gained. That sets the coefficients.'
      ],
      limits: [
        'Reactions are shown as they are predicted for clean metal and 1 M solutions. Real aluminum and magnesium are slowed by an oxide coating, and nickel, tin and lead react with acid only very slowly.',
        'Very active metals such as sodium and potassium are left out because they react with the water itself.',
        'The speed of the coating and the bubbles is only for show.'
      ],
      tryThis: [
        'Put zinc in copper nitrate, then copper in zinc nitrate. Explain the difference using electrons.',
        'Test each metal in acid. Which metals do not react? Where does hydrogen belong in the series?',
        'Fill in a whole row and a whole column of the grid. Which metal reacts with the most solutions?',
        'Rank all nine metals from most to least active using only your grid, then show the series to check.',
        'Write the two half-reactions for aluminum in silver nitrate. How many silver ions does one aluminum atom reduce?'
      ]
    },
    init: function (sim) { sim.state.grid = {}; sim.state.dip = false; sim.state.t = 0; },
    onControl: function (sim, id) { if (id === 'metal' || id === 'ion') { sim.state.dip = false; sim.state.t = 0; } },
    step: function (sim, dt) { if (sim.state.dip) sim.state.t += dt; },
    draw: function (sim, ctx) {
      var st = sim.state, m = sim.get('metal'), i = sim.get('ion'), R = reacts(m, i), t = st.t, p = st.dip && R ? Math.min(1, t / 6) : 0, k;
      // beaker
      var bx = 40, bw = 190, bt = 150, bb = 330, s = M[i].sol, s2 = M[m].sol, mix = s.map(function (v, q) { return Math.round(v + (s2[q] - v) * p); });
      ctx.fillStyle = 'rgb(' + mix.join(',') + ')'; ctx.fillRect(bx + 2, bt + 30, bw - 4, bb - bt - 32); ctx.strokeStyle = '#51606f'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(bx, bt); ctx.lineTo(bx, bb); ctx.lineTo(bx + bw, bb); ctx.lineTo(bx + bw, bt); ctx.stroke();
      var sy = st.dip ? Math.min(110, 30 + t * 240) : 30; ctx.fillStyle = M[m].col; ctx.fillRect(bx + 80, sy, 30, 200); ctx.strokeStyle = '#3d4650'; ctx.lineWidth = 1; ctx.strokeRect(bx + 80, sy, 30, 200); D.text(ctx, m, bx + 95, sy + 30, { size: 15, bold: true, align: 'center' });
      if (p > 0 && i !== 'H') { ctx.fillStyle = i === 'Ag' ? '#8d9299' : (i === 'Cu' ? '#b4622a' : '#4a4f55'); ctx.globalAlpha = 0.85; var h = bb - 6 - (bt + 34), cw = 4 + 8 * p; ctx.fillRect(bx + 80 - cw / 2, bt + 34, 30 + cw, Math.min(h, sy + 200 - bt - 34)); ctx.globalAlpha = 1; }
      if (p > 0 && i === 'H') { for (k = 0; k < 16; k++) { var ph = (t * 0.5 + k * 0.23) % 1; ctx.beginPath(); ctx.arc(bx + 72 + (k % 6) * 9, bb - 20 - ph * 130, 3 + (k % 3), 0, 6.3); ctx.strokeStyle = '#51606f'; ctx.lineWidth = 1; ctx.stroke(); } }
      D.text(ctx, i === 'H' ? 'HCl solution' : ion(i) + ' solution', bx + bw / 2, bb + 20, { size: 13.5, align: 'center' });
      var obs = !st.dip ? 'Press Dip the metal in.' : (R ? (i === 'H' ? 'Bubbles of hydrogen gas. The ' + m + ' slowly dissolves.' : 'A coating of ' + i + ' forms on the ' + m + '.') : 'No change. No reaction.');
      D.text(ctx, obs, bx - 10, bb + 46, { size: 13.5, bold: true, color: !st.dip ? '#51606f' : (R ? C.green : C.red) });
      // equation
      var x = 30, y = 404;
      if (st.dip && sim.get('eq')) {
        if (R) { var n = M[m].z * M[i].z / gcd(M[m].z, M[i].z), a = n / M[m].z, b = n / M[i].z, prod = i === 'H' ? co(b / 2) + 'H₂(g)' : co(b) + i + '(s)';
          D.text(ctx, co(a) + m + '(s) + ' + co(b) + ion(i) + '(aq) → ' + co(a) + ion(m) + '(aq) + ' + prod, x, y, { size: 15.5, bold: true }); y += 23;
          D.text(ctx, m + ' is oxidized: each atom loses ' + M[m].z + ' e⁻.   ' + ion(i) + ' is reduced: each ion gains ' + M[i].z + ' e⁻.   ' + n + ' electrons move in the equation as written.', x, y, { size: 12.5, color: '#51606f' }); y += 20;
          D.text(ctx, m + ' is more active than ' + (i === 'H' ? 'hydrogen' : i) + '.', x, y, { size: 13.5, bold: true, color: C.green }); }
        else { D.text(ctx, m + '(s) + ' + ion(i) + '(aq) → no reaction', x, y, { size: 15.5, bold: true }); y += 23; D.text(ctx, m === i ? 'The metal and the ions are the same element.' : m + ' is less active than ' + (i === 'H' ? 'hydrogen' : i) + ', so it cannot give its electrons to ' + ion(i) + '.', x, y, { size: 13.5, color: C.red }); }
      }
      // grid
      var gx = 330, gy = 60, cw2 = 40, ch = 27; D.text(ctx, 'Results grid: metal strip (rows) in solution (columns)', gx - 40, 30, { size: 14, bold: true });
      IONS.forEach(function (q, c) { D.text(ctx, q === 'H' ? 'H⁺' : ion(q), gx + cw2 * (c + 0.5), gy - 6, { size: 11.5, bold: true, align: 'center', color: q === i ? C.blue : '#16202b' }); });
      METALS.forEach(function (mm, r) { D.text(ctx, mm, gx - 8, gy + ch * r + 18, { size: 13, bold: true, align: 'right', color: mm === m ? C.blue : '#16202b' });
        IONS.forEach(function (q, c) { var X = gx + cw2 * c, Y = gy + ch * r, v = st.grid[mm + '|' + q], cur = mm === m && q === i; ctx.fillStyle = mm === q ? '#eef1f5' : (v === 1 ? '#dff3e8' : (v === -1 ? '#fbe6e1' : '#ffffff')); ctx.fillRect(X, Y, cw2 - 2, ch - 2); ctx.strokeStyle = cur ? C.blue : '#d5dae0'; ctx.lineWidth = cur ? 2 : 1; ctx.strokeRect(X, Y, cw2 - 2, ch - 2);
          if (v) D.text(ctx, v === 1 ? '✓' : '✗', X + cw2 / 2 - 1, Y + 18, { size: 14, bold: true, align: 'center', color: v === 1 ? C.green : C.red }); }); });
      D.text(ctx, '✓ reacts     ✗ no reaction     blank: not tested yet', gx, gy + ch * 9 + 16, { size: 12, color: '#51606f' });
      if (sim.get('series')) { D.text(ctx, 'Most active   Mg > Al > Zn > Fe > Ni > Sn > Pb > (H) > Cu > Ag   least active', gx - 40, gy + ch * 9 + 40, { size: 13.5, bold: true, color: C.blue }); D.text(ctx, 'A metal replaces anything to its right.', gx - 40, gy + ch * 9 + 58, { size: 12.5, color: '#51606f' }); }
    }
  });
})();
