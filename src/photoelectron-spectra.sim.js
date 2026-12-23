// TITLE: Photoelectron Spectra
// Read a photoelectron spectrum: each peak is a subshell, its height counts the electrons, its position shows how tightly they are held.
(function () {
  'use strict';
  var C = SimKit.colors, D = SimKit.draw, grey = '#51606f';
  var ORDER = ['1s', '2s', '2p', '3s', '3p', '4s'], CAP = { s: 2, p: 6 };
  // Binding energies in MJ/mol for each occupied subshell (standard tabulated values).
  var EL = [['H', 'hydrogen', [1.31]], ['He', 'helium', [2.37]], ['Li', 'lithium', [6.26, 0.52]], ['Be', 'beryllium', [11.5, 0.90]], ['B', 'boron', [19.3, 1.36, 0.80]], ['C', 'carbon', [28.6, 1.72, 1.09]], ['N', 'nitrogen', [39.6, 2.45, 1.40]], ['O', 'oxygen', [52.6, 3.12, 1.31]], ['F', 'fluorine', [67.2, 3.88, 1.68]], ['Ne', 'neon', [84.0, 4.68, 2.08]],
    ['Na', 'sodium', [104, 6.84, 3.67, 0.50]], ['Mg', 'magnesium', [126, 9.07, 5.31, 0.74]], ['Al', 'aluminum', [151, 12.1, 7.79, 1.09, 0.58]], ['Si', 'silicon', [178, 15.1, 10.3, 1.46, 0.79]], ['P', 'phosphorus', [208, 18.7, 13.5, 1.95, 1.01]], ['S', 'sulfur', [239, 22.7, 16.5, 2.05, 1.00]], ['Cl', 'chlorine', [273, 26.8, 20.2, 2.44, 1.25]], ['Ar', 'argon', [309, 31.5, 24.1, 2.82, 1.52]], ['K', 'potassium', [347, 37.1, 29.1, 3.93, 2.38, 0.42]], ['Ca', 'calcium', [390, 42.7, 34.0, 4.65, 2.90, 0.59]]];
  var SUPD = '⁰¹²³⁴⁵⁶';
  function peaks(i) { var Z = i + 1, left = Z, out = []; EL[i][2].forEach(function (e, k) { var cap = CAP[ORDER[k][1]], n = Math.min(cap, left); left -= n; out.push({ sub: ORDER[k], n: n, e: e }); }); return out; }
  function config(i) { return peaks(i).map(function (p) { return p.sub + SUPD[p.n]; }).join(' '); }
  var X0 = 70, X1 = 760, YB = 330, YT = 80, LMIN = Math.log10(0.3), LMAX = Math.log10(600);
  function xOf(e) { return X0 + (LMAX - Math.log10(e)) / (LMAX - LMIN) * (X1 - X0); }
  function yOf(n) { return YB - n / 6.6 * (YB - YT); }
  function newMyst(sim) { var st = sim.state, i; do { i = 2 + Math.floor(Math.random() * 18); } while (i === st.mi); st.mi = i; st.result = ''; st.tries = 0; }

  SimKit.create({
    title: 'Photoelectron Spectra',
    tagline: 'Knock electrons out of atoms. The peaks show the subshells.',
    tryFirst: 'Look at neon. Which peak is the 1s?',
    transport: false, clock: false,
    controls: [
      { id: 'mode', type: 'select', label: 'Activity', value: 'explore', options: [{ value: 'explore', label: 'Explore an element' }, { value: 'compare', label: 'Compare two elements' }, { value: 'mystery', label: 'Mystery element' }] },
      { id: 'el', type: 'select', label: 'Element', value: '10', options: EL.map(function (e, i) { return { value: String(i), label: (i + 1) + '  ' + e[0] + '  ' + e[1] }; }) },
      { id: 'el2', type: 'select', label: 'Compare with', value: '11', options: EL.map(function (e, i) { return { value: String(i), label: (i + 1) + '  ' + e[0] + '  ' + e[1] }; }) },
      { id: 'lab', type: 'toggle', label: 'Label the subshells', value: false },
      { more: true, id: 'en', type: 'toggle', label: 'Show the energy of each peak', value: true },
      { more: true, id: 'cfg', type: 'toggle', label: 'Show the electron configuration', value: false },
      { id: 'guess', type: 'select', label: 'My answer', value: '0', options: EL.map(function (e, i) { return { value: String(i), label: (i + 1) + '  ' + e[0] + '  ' + e[1] }; }) },
      { id: 'check', type: 'button', label: 'Check my answer', primary: true, onClick: function (sim) { var st = sim.state, g = Number(sim.get('guess')); st.tries++;
        if (g === st.mi) { st.result = 'right'; sim.message('Correct. It is ' + EL[g][1] + ': ' + config(g) + '.'); } else { st.result = 'wrong'; var tot = g + 1, real = st.mi + 1; sim.message('Not yet. ' + EL[g][1] + ' has ' + tot + ' electrons. Add up the peak heights: ' + (st.tries > 1 ? 'this atom has ' + real + ' electrons.' : 'does the total match?')); } } },
      { id: 'newm', type: 'button', label: 'New mystery element', onClick: function (sim) { newMyst(sim); sim.message('A new spectrum. Count the electrons in each peak.'); } }
    ],
    about: {
      model: [
        'In photoelectron spectroscopy, light of known energy removes an electron. The energy left over as motion tells how much energy it took to remove it: the binding energy.',
        'Each peak is one subshell. The height of a peak is proportional to the number of electrons in that subshell.',
        'Peaks far to the left are electrons held tightly, close to the nucleus. The peak farthest right is the outermost subshell. Its energy is the first ionization energy.',
        'The energy axis runs backward (high on the left) and is a log scale, so that 1s electrons at hundreds of MJ/mol and valence electrons below 1 MJ/mol fit on one graph.',
        'Binding energies are tabulated experimental values in MJ/mol for elements 1 to 20.',
        'Moving across a period, the peaks shift left: more protons pull harder on every subshell. Oxygen and sulfur are the exceptions: their outermost peak sits a little to the right of the one for nitrogen or phosphorus, because two electrons share one p orbital and repel.'
      ],
      limits: [
        'Real spectra have peak widths, splitting and background that are not shown. Real peak heights also depend on how easily each subshell absorbs the light, so they are only roughly proportional to electron count.',
        'Only elements 1 to 20 are included, so there are no d subshells.'
      ],
      tryThis: [
        'Look at neon. Which peak is the 1s? How do you know from the height and position?',
        'Compare sodium with magnesium. Why is every magnesium peak farther left?',
        'Compare neon with sodium. A new peak appears far to the right. What does that say about the 3s electron?',
        'Find the first ionization energy of nitrogen and of oxygen from their spectra. Which is larger? Does that surprise you?',
        'In aluminum, the 3p peak is to the right of the 3s peak. What does that tell you about 3p compared with 3s?',
        'Mystery mode: switch off the subshell labels and identify five elements in a row.',
        'Sketch the spectrum of phosphorus before you select it.'
      ]
    },
    init: function (sim) { if (sim.state.mi === undefined) newMyst(sim); sim.state.result = ''; sim.message('Each peak is a subshell. Height = number of electrons.'); },
    onControl: function (sim, id) { if (id === 'mode') { var m = sim.get('mode'); if (m === 'mystery') { sim.set('lab', false); sim.set('cfg', false); newMyst(sim); sim.message('Which element is this? Count the electrons in each peak.'); } else sim.message(m === 'compare' ? 'Blue is the first element, orange the second. Watch which way the peaks shift.' : 'Each peak is a subshell. Height = number of electrons.'); } },
    update: function (sim) { var m = sim.get('mode'); sim.show('el', m !== 'mystery'); sim.show('el2', m === 'compare'); sim.show('guess', m === 'mystery'); sim.show('check', m === 'mystery'); sim.show('newm', m === 'mystery'); sim.show('cfg', m !== 'mystery'); },

    draw: function (sim, ctx) {
      var st = sim.state, mode = sim.get('mode'), i = mode === 'mystery' ? st.mi : Number(sim.get('el')), pk = peaks(i), solved = mode !== 'mystery' || st.result === 'right', k;
      D.text(ctx, mode === 'mystery' && !solved ? 'Mystery element' : EL[i][1].charAt(0).toUpperCase() + EL[i][1].slice(1) + '  (' + EL[i][0] + ',  ' + (i + 1) + ' electrons)', X0, 36, { size: 18, bold: true, color: mode === 'compare' ? C.blue : '#16202b' });
      if (mode === 'compare') { var j0 = Number(sim.get('el2')); D.text(ctx, 'and  ' + EL[j0][1] + '  (' + EL[j0][0] + ',  ' + (j0 + 1) + ' electrons)', X0 + 300, 36, { size: 18, bold: true, color: '#d9730d' }); }
      // axes
      ctx.strokeStyle = '#e3e8ed'; ctx.lineWidth = 1; for (k = 1; k <= 6; k++) { ctx.beginPath(); ctx.moveTo(X0, yOf(k)); ctx.lineTo(X1, yOf(k)); ctx.stroke(); D.text(ctx, String(k), X0 - 10, yOf(k) + 4, { size: 12, align: 'right', color: grey }); }
      ctx.strokeStyle = '#51606f'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(X0, YT - 10); ctx.lineTo(X0, YB); ctx.lineTo(X1, YB); ctx.stroke();
      [500, 200, 100, 50, 20, 10, 5, 2, 1, 0.5].forEach(function (e) { var x = xOf(e); ctx.beginPath(); ctx.moveTo(x, YB); ctx.lineTo(x, YB + 6); ctx.stroke(); D.text(ctx, String(e), x, YB + 21, { size: 12, align: 'center', color: grey }); });
      D.text(ctx, 'Binding energy (MJ/mol)', (X0 + X1) / 2, YB + 42, { size: 13, align: 'center' }); D.text(ctx, '← held more tightly, closer to the nucleus', X0, YB + 42, { size: 11.5, color: grey }); D.text(ctx, 'easier to remove →', X1, YB + 42, { size: 11.5, color: grey, align: 'right' });
      ctx.save(); ctx.translate(26, (YB + YT) / 2); ctx.rotate(-Math.PI / 2); D.text(ctx, 'Relative number of electrons', 0, 0, { size: 13, align: 'center' }); ctx.restore();
      function drawSet(list, fill, stroke) { list.forEach(function (p) { var x = xOf(p.e), top = yOf(p.n), w = 7; ctx.beginPath(); ctx.moveTo(x - w * 2.2, YB); for (var a = -2.2; a <= 2.2; a += 0.1) ctx.lineTo(x + a * w, YB - (YB - top) * Math.exp(-a * a * 1.6)); ctx.lineTo(x + w * 2.2, YB); ctx.closePath(); ctx.fillStyle = fill; ctx.fill(); ctx.strokeStyle = stroke; ctx.lineWidth = 2; ctx.stroke(); }); }
      if (mode === 'compare') drawSet(peaks(Number(sim.get('el2'))), 'rgba(217,115,13,0.30)', '#d9730d');
      drawSet(pk, 'rgba(31,111,190,0.38)', '#1f6fbe');
      pk.forEach(function (p) { var x = xOf(p.e), top = yOf(p.n) - 8; if (sim.get('en')) { D.text(ctx, String(p.e), x, top, { size: 11.5, align: 'center', color: grey }); top -= 15; } if (sim.get('lab') && (mode !== 'mystery' || solved)) D.text(ctx, p.sub + SUPD[p.n], x, top, { size: 14, bold: true, align: 'center', color: C.blue }); else if (sim.get('lab')) D.text(ctx, p.n + ' e⁻', x, top, { size: 13, bold: true, align: 'center', color: C.blue }); });
      // notes
      var y = 402, last = pk[pk.length - 1];
      if (mode === 'explore') { if (sim.get('cfg')) D.text(ctx, 'Electron configuration:  ' + config(i), X0, y, { size: 15, bold: true, color: C.blue }); else D.text(ctx, 'Read the configuration from the peaks, left to right. Then switch it on to check.', X0, y, { size: 13.5, color: grey });
        D.text(ctx, 'The peak farthest right (' + last.sub + ', ' + last.e + ' MJ/mol) is the outermost subshell. That energy is the first ionization energy.', X0, y + 26, { size: 13 });
        D.text(ctx, 'The 1s peak is farthest left: those electrons feel almost the full pull of all ' + (i + 1) + ' proton' + (i ? 's' : '') + '.', X0, y + 48, { size: 13 }); }
      else if (mode === 'compare') { var j = Number(sim.get('el2')), a = EL[i], b = EL[j], pj = peaks(j); if (i === j) D.text(ctx, 'Pick two different elements.', X0, y, { size: 14 }); else { var hi = j > i ? b : a, lo = j > i ? a : b, zh = Math.max(i, j) + 1, zl = Math.min(i, j) + 1;
          D.text(ctx, '1s:  ' + a[0] + ' ' + pk[0].e + '   and   ' + b[0] + ' ' + pj[0].e + ' MJ/mol', X0, y, { size: 14.5, bold: true });
          // the exception: a p⁴ atom (O, S) beside a p³ atom (N, P). The paired p electrons repel, so that one peak sits to the right.
          var ph = j > i ? pj : pk, pl = j > i ? pk : pj, odd = ph.filter(function (p) { return pl.some(function (q) { return q.sub === p.sub && q.e > p.e; }); })[0], oddL = odd && pl.filter(function (q) { return q.sub === odd.sub; })[0];
          if (odd) { D.text(ctx, 'The shared peaks of ' + hi[1] + ' sit farther left (' + zh + ' protons against ' + zl + '), except ' + odd.sub + ': ' + odd.e + ' against ' + oddL.e + ' MJ/mol.', X0, y + 26, { size: 13 });
            D.text(ctx, 'In ' + hi[1] + ' two electrons share one ' + odd.sub + ' orbital and repel each other, so one of them is easier to remove.', X0, y + 48, { size: 13 }); }
          else D.text(ctx, 'Every shared peak of ' + hi[1] + ' sits farther left: ' + zh + ' protons, against ' + zl + ' in ' + lo[1] + ', pull harder on each subshell.', X0, y + 26, { size: 13 });
          if (odd) { /* the two lines above say it */ } else if (pj.length !== pk.length) D.text(ctx, 'One atom has an extra peak far to the right: a new, higher subshell whose electrons are much easier to remove.', X0, y + 48, { size: 13 });
          else D.text(ctx, 'Same subshells in both. Compare the heights of the last peak to see where the extra electrons went.', X0, y + 48, { size: 13 });
          if (sim.get('cfg')) D.text(ctx, a[0] + ':  ' + config(i) + '          ' + b[0] + ':  ' + config(j), X0, y + 74, { size: 14, bold: true, color: C.blue }); } }
      else { if (solved) { D.text(ctx, 'Correct: ' + EL[i][1] + ',  ' + config(i), X0, y, { size: 16, bold: true, color: C.green || C.blue }); D.text(ctx, 'Press New mystery element for another.', X0, y + 26, { size: 13, color: grey }); }
        else { D.text(ctx, 'How to solve it', X0, y, { size: 14, bold: true }); D.text(ctx, '1. Read the height of each peak: that many electrons.   2. Add them up: the total is the atomic number.', X0, y + 24, { size: 13 }); D.text(ctx, '3. Check: peaks from left to right should fill as 1s, 2s, 2p, 3s, 3p, 4s.', X0, y + 46, { size: 13 }); if (st.result === 'wrong') D.text(ctx, 'Not yet. Try again.', X0, y + 72, { size: 14, bold: true, color: C.red }); } }
    }
  });
})();
