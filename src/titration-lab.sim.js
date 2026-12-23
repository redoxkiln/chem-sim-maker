// TITLE: Titration Curve Lab
// One page for any acid-base titration: strong or weak, one to three protons. Shows the curve, what controls the pH at each point,
// the BCA table for the reaction and the ICE table for what is left. The curve itself comes from the exact charge balance.
(function () {
  'use strict';
  var C = SimKit.colors, D = SimKit.draw, KW = 1.0e-14, VA = 25.0;

  // What can go in the flask. forms: every form from most protonated to least. Ka: one constant per step down that ladder.
  // z0: charge of the most protonated form. start: which form is put in the flask. No Ka means a strong acid or base.
  var AN = {
    hcl: { label: 'Strong acid: HCl', type: 'acid', name: 'HCl' },
    acetic: { label: 'Weak acid: acetic acid, CH₃COOH', type: 'acid', forms: ['CH₃COOH', 'CH₃COO⁻'], Ka: [1.8e-5], z0: 0, start: 0 },
    hf: { label: 'Weak acid: hydrofluoric acid, HF', type: 'acid', forms: ['HF', 'F⁻'], Ka: [7.2e-4], z0: 0, start: 0 },
    hocl: { label: 'Weak acid: hypochlorous acid, HOCl', type: 'acid', forms: ['HOCl', 'OCl⁻'], Ka: [3.5e-8], z0: 0, start: 0 },
    c1: { label: 'Weak acid: your own HA (set pKa)', type: 'acid', forms: ['HA', 'A⁻'], Ka: null, z0: 0, start: 0, custom: 1 },
    h2so3: { label: 'Diprotic acid: sulfurous acid, H₂SO₃', type: 'acid', forms: ['H₂SO₃', 'HSO₃⁻', 'SO₃²⁻'], Ka: [1.5e-2, 1.0e-7], z0: 0, start: 0 },
    h2co3: { label: 'Diprotic acid: carbonic acid, H₂CO₃', type: 'acid', forms: ['H₂CO₃', 'HCO₃⁻', 'CO₃²⁻'], Ka: [4.3e-7, 5.6e-11], z0: 0, start: 0 },
    c2: { label: 'Diprotic acid: your own H₂A (set both pKa)', type: 'acid', forms: ['H₂A', 'HA⁻', 'A²⁻'], Ka: null, z0: 0, start: 0, custom: 2 },
    h3po4: { label: 'Triprotic acid: phosphoric acid, H₃PO₄', type: 'acid', forms: ['H₃PO₄', 'H₂PO₄⁻', 'HPO₄²⁻', 'PO₄³⁻'], Ka: [7.5e-3, 6.2e-8, 4.8e-13], z0: 0, start: 0 },
    naoh: { label: 'Strong base: NaOH', type: 'base', name: 'NaOH' },
    nh3: { label: 'Weak base: ammonia, NH₃', type: 'base', forms: ['NH₄⁺', 'NH₃'], Ka: [KW / 1.8e-5], z0: 1, start: 1 },
    ch3nh2: { label: 'Weak base: methylamine, CH₃NH₂', type: 'base', forms: ['CH₃NH₃⁺', 'CH₃NH₂'], Ka: [KW / 4.38e-4], z0: 1, start: 1 },
    na2co3: { label: 'Diprotic base: sodium carbonate, Na₂CO₃', type: 'base', forms: ['H₂CO₃', 'HCO₃⁻', 'CO₃²⁻'], Ka: [4.3e-7, 5.6e-11], z0: 0, start: 2 },
    na3po4: { label: 'Triprotic base: sodium phosphate, Na₃PO₄', type: 'base', forms: ['H₃PO₄', 'H₂PO₄⁻', 'HPO₄²⁻', 'PO₄³⁻'], Ka: [7.5e-3, 6.2e-8, 4.8e-13], z0: 0, start: 3 }
  };
  // What can go in the burette. dir +1 removes H+ from the flask (a base), -1 adds H+ (an acid).
  var TI = {
    naoh: { name: 'NaOH', strong: true, dir: 1, ion: 'OH⁻' },
    hcl: { name: 'HCl', strong: true, dir: -1, ion: 'H₃O⁺' },
    nh3: { name: 'NH₃', strong: false, dir: 1, pair: ['NH₄⁺', 'NH₃'], Ka: KW / 1.8e-5, z0: 1 },
    hac: { name: 'CH₃COOH', strong: false, dir: -1, pair: ['CH₃COOH', 'CH₃COO⁻'], Ka: 1.8e-5, z0: 0 }
  };
  var TYPE_WORD = { acid: 'acid', base: 'base' };   // display words for A.type (A.type itself is an id)
  var IND = [['methyl orange', 3.1, 4.4], ['bromocresol green', 3.8, 5.4], ['methyl red', 4.4, 6.2], ['bromothymol blue', 6.0, 7.6], ['phenolphthalein', 8.2, 10.0], ['thymolphthalein', 9.3, 10.5]];

  function analyte(sim) {
    var A = AN[sim.get('an')]; if (!A.custom) return A;
    var k1 = sim.get('pK1'), k2 = Math.max(sim.get('pK2'), k1 + 0.5), B = {}; for (var k in A) B[k] = A[k];
    B.Ka = A.custom === 1 ? [Math.pow(10, -k1)] : [Math.pow(10, -k1), Math.pow(10, -k2)]; return B;
  }
  function weakAllowed(A) { return !A.Ka || A.Ka.length === 1; }
  function titrant(sim, A) { var weak = sim.get('tit') === 'weak' && weakAllowed(A); return A.type === 'acid' ? (weak ? TI.nh3 : TI.naoh) : (weak ? TI.hac : TI.hcl); }
  function pK(K) { return -Math.log10(K); }
  function f3(v) { return Math.abs(v) < 1e-12 ? '0' : SimKit.fmt(v, 3); }
  function sgn(v) { return Math.abs(v) < 1e-12 ? '0' : (v > 0 ? '+' : '−') + SimKit.fmt(Math.abs(v), 3); }

  // ICE table for one weak pair. kind 'acid': acid + H2O <-> H3O+ + base.  kind 'base': base + H2O <-> acid + OH-.
  function ice(kind, acidName, baseName, ca, cb, K) {
    var x, o;
    if (kind === 'acid') {
      x = (-(cb + K) + Math.sqrt((cb + K) * (cb + K) + 4 * K * ca)) / 2;
      o = { eq: acidName + ' + H₂O ⇌ H₃O⁺ + ' + baseName, Kline: 'Ka = ' + SimKit.fmt(K, 2) + '   (pKa = ' + pK(K).toFixed(2) + ')', cols: [acidName, 'H₃O⁺', baseName],
        I: [f3(ca), '≈ 0', f3(cb)], Cc: ['−x', '+x', '+x'], E: [f3(ca - x), f3(x), f3(cb + x)], x: x, pH: -Math.log10(x), result: 'x = [H₃O⁺] = ' + SimKit.fmt(x, 3) + ' mol/L' };
    } else {
      x = (-(ca + K) + Math.sqrt((ca + K) * (ca + K) + 4 * K * cb)) / 2;
      o = { eq: baseName + ' + H₂O ⇌ ' + acidName + ' + OH⁻', Kline: 'Kb = Kw ÷ Ka = ' + SimKit.fmt(K, 2), cols: [baseName, acidName, 'OH⁻'],
        I: [f3(cb), f3(ca), '≈ 0'], Cc: ['−x', '+x', '+x'], E: [f3(cb - x), f3(ca + x), f3(x)], x: x, pH: 14 + Math.log10(x), result: 'x = [OH⁻] = ' + SimKit.fmt(x, 3) + ' mol/L, so pOH = ' + (-Math.log10(x)).toFixed(2) };
    }
    return o;
  }
  // A buffer is written the way that keeps x small: acid ionization below pH 7, base reaction above it.
  function bufferIce(acidName, baseName, ca, cb, Ka) { return pK(Ka) < 7 ? ice('acid', acidName, baseName, ca, cb, Ka) : ice('base', acidName, baseName, ca, cb, KW / Ka); }
  function hhLine(Ka, ca, cb) { return 'pH = pKa + log(base ÷ acid) = ' + pK(Ka).toFixed(2) + ' + log(' + f3(cb / ca) + ') = ' + (pK(Ka) + Math.log10(cb / ca)).toFixed(2); }

  // Everything about the mixture after V mL has been added.
  function analyze(sim, V) {
    var A = analyte(sim), T = titrant(sim, A), Ca = sim.get('Ca'), Ct = sim.get('Ct');
    var nA = Ca * VA, nT = Ct * V, Vt = VA + V, a = nA / Vt, t = nT / Vt, weak = [], strong = 0, i;       // mmol, mL, mol/L
    var ionA = A.Ka ? -(A.z0 - A.start) * a : (A.type === 'acid' ? -a : a);
    strong += ionA; if (A.Ka) weak.push({ C: a, Ka: A.Ka, z0: A.z0 });
    if (T.strong) strong += T.dir * t; else weak.push({ C: t, Ka: [T.Ka], z0: T.z0 });
    var r = SimKit.acidBase(strong, weak), out = { pH: r.pH, H: r.H, V: V, Vt: Vt, T: T, A: A, species: [], control: [], why: [], bca: null, ice: null, route: null, warn: null };
    out.species.push({ name: 'H₃O⁺', c: r.H }); out.species.push({ name: 'OH⁻', c: r.OH });
    if (A.Ka) for (i = 0; i < A.forms.length; i++) out.species.push({ name: A.forms[i], c: a * r.weak[0][i] });
    if (!T.strong) { var tw = r.weak[A.Ka ? 1 : 0]; out.species.push({ name: T.pair[0], c: t * tw[0] }); out.species.push({ name: T.pair[1], c: t * tw[1] }); }
    var na = Math.max(0, ionA) + (T.strong && T.dir > 0 ? t : 0), cl = Math.max(0, -ionA) + (T.strong && T.dir < 0 ? t : 0);
    if (na > 0) out.species.push({ name: 'Na⁺', c: na, spectator: true }); if (cl > 0) out.species.push({ name: 'Cl⁻', c: cl, spectator: true });

    var tol = 1e-7 * Math.max(1, nA), same = function (x, y) { return Math.abs(x - y) < tol; };
    var flaskIon = A.type === 'acid' ? 'H₃O⁺' : 'OH⁻';
    function excessStrong(n) { out.route = T.dir > 0 ? 14 + Math.log10(n / Vt) : -Math.log10(n / Vt); out.iceNone = ['No ICE table is needed.', 'Extra ' + T.ion + ': ' + f3(n) + ' mmol ÷ ' + Vt.toFixed(2) + ' mL = ' + f3(n / Vt) + ' mol/L', (T.dir > 0 ? 'pOH = ' + (-Math.log10(n / Vt)).toFixed(2) + ', so pH = ' : 'pH = ') + out.route.toFixed(2)]; }
    function titrantBuffer(extra) {          // weak titrant past equivalence: its own conjugate pair is a buffer
      var ca = T.dir > 0 ? nA / Vt : extra / Vt, cb = T.dir > 0 ? extra / Vt : nA / Vt;
      out.title = 'Past the equivalence point: a new buffer'; out.control = T.pair.slice();
      out.why = ['Extra ' + T.name + ' and its partner ' + (T.dir > 0 ? T.pair[0] : T.pair[1]) + ' are both present.', 'They form a buffer, so the curve levels off near pKa ' + pK(T.Ka).toFixed(2) + '.', hhLine(T.Ka, ca, cb)];
      out.ice = bufferIce(T.pair[0], T.pair[1], ca, cb, T.Ka); out.route = out.ice.pH;
    }

    if (!A.Ka) {
      // ---------- strong acid or strong base in the flask
      var left = nA - nT, done = Math.min(nA, nT);
      if (T.strong) out.bca = { eq: 'H₃O⁺ + OH⁻ → 2 H₂O', cols: [flaskIon, T.ion], B: [nA, nT], Cc: [-done, -done], A: [nA - done, nT - done] };
      else { var prod = T.dir > 0 ? T.pair[0] : T.pair[1]; out.bca = { eq: flaskIon + ' + ' + T.name + ' → ' + prod + ' + H₂O', cols: [flaskIon, T.name, prod], B: [nA, nT, 0], Cc: [-done, -done, done], A: [nA - done, nT - done, done] }; }
      if (same(nT, 0) || left > tol) {
        out.title = same(nT, 0) ? 'Start: strong ' + TYPE_WORD[A.type] + ' alone' : 'Before the equivalence point'; out.control = [flaskIon];
        out.why = [same(nT, 0) ? A.name + ' is completely ionized.' : flaskIon + ' left over from the strong ' + TYPE_WORD[A.type] + ' sets the pH.', 'Just divide the moles left by the total volume.'];
        out.route = A.type === 'acid' ? -Math.log10(left / Vt) : 14 + Math.log10(left / Vt);
        out.iceNone = ['No ICE table is needed.', flaskIon + ' left: ' + f3(left) + ' mmol ÷ ' + Vt.toFixed(2) + ' mL = ' + f3(left / Vt) + ' mol/L', (A.type === 'acid' ? 'pH = ' : 'pOH = ' + (-Math.log10(left / Vt)).toFixed(2) + ', so pH = ') + out.route.toFixed(2)];
        if (same(nT, 0)) out.bca = null;
      } else if (same(left, 0)) {
        if (T.strong) { out.title = 'Equivalence point'; out.why = ['All the acid and base have reacted.', 'Only water and spectator ions are left, so the pH is 7.00.']; out.control = []; out.route = 7; out.iceNone = ['No ICE table is needed.', 'Neither Na⁺ nor Cl⁻ reacts with water.', 'pH = 7.00']; }
        else { var only = T.dir > 0 ? T.pair[0] : T.pair[1]; out.title = 'Equivalence point: only ' + only + ' is left'; out.control = [only];
          out.why = T.dir > 0 ? [only + ' is a weak acid.', 'It gives a little H⁺ to water, so the pH is below 7.'] : [only + ' is a weak base.', 'It takes a little H⁺ from water, so the pH is above 7.'];
          out.ice = T.dir > 0 ? ice('acid', T.pair[0], T.pair[1], a, 0, T.Ka) : ice('base', T.pair[0], T.pair[1], 0, a, KW / T.Ka); out.route = out.ice.pH; }
      } else if (T.strong) { out.title = 'Past the equivalence point'; out.control = [T.ion]; out.why = ['Extra ' + T.ion + ' from the burette sets the pH.', 'Divide the extra moles by the total volume.']; excessStrong(-left); }
      else titrantBuffer(-left);
      return out;
    }

    var n = A.Ka.length, dir = T.dir, rr = nT / nA, k, F = A.forms;
    if (!T.strong) {
      // ---------- weak acid with weak base (one proton only)
      var mine = dir > 0 ? F[0] : F[1], made = dir > 0 ? F[1] : F[0], tMade = dir > 0 ? T.pair[0] : T.pair[1], Kr = dir > 0 ? A.Ka[0] / T.Ka : T.Ka / A.Ka[0], dn = Math.min(nA, nT);
      if (!same(nT, 0)) out.bca = { eq: mine + ' + ' + T.name + ' → ' + made + ' + ' + tMade, cols: [mine, T.name, made, tMade], B: [nA, nT, 0, 0], Cc: [-dn, -dn, dn, dn], A: [nA - dn, nT - dn, dn, dn],
        note: 'K for this reaction = ' + SimKit.fmt(Kr, 2) + (Kr < 1000 ? '. Not large!' : ', large enough to treat as complete.') };
      if (Kr < 1000) out.warn = 'This reaction does not go to completion (K = ' + SimKit.fmt(Kr, 2) + '), so the table method is only rough here.';
      if (same(nT, 0)) start();
      else if (nT < nA - tol) { var ca1 = dir > 0 ? (nA - nT) / Vt : nT / Vt, cb1 = dir > 0 ? nT / Vt : (nA - nT) / Vt; bufferCase(F[0], F[1], ca1, cb1, A.Ka[0], 1, same(nT, nA / 2)); }
      else if (same(nT, nA)) { out.title = 'Equivalence point: ' + made + ' and ' + tMade; out.control = [made, tMade];
        out.route = (pK(A.Ka[0]) + pK(T.Ka)) / 2; out.why = ['A weak acid and a weak base are both present, in equal amounts.', 'pH ≈ ½ (pKa of ' + F[0] + ' + pKa of ' + T.pair[0] + ')', '= ½ (' + pK(A.Ka[0]).toFixed(2) + ' + ' + pK(T.Ka).toFixed(2) + ') = ' + out.route.toFixed(2)];
        out.iceNone = ['One ICE table is not enough here:', made + ' and ' + tMade + ' both react with water.', 'Use pH ≈ ½ (pKa + pKa) = ' + out.route.toFixed(2)]; }
      else titrantBuffer(nT - nA);
      return out;
    }

    // ---------- weak acid or base (one to three protons) with a strong titrant
    var atInt = -1; for (k = 0; k <= n; k++) if (same(nT, k * nA)) atInt = k;
    var c = atInt > 0 ? atInt : Math.min(n, Math.floor(rr + 1e-9) + 1), from = A.start + dir * (c - 1), to = A.start + dir * c, avail = nT - (c - 1) * nA, rx = Math.min(nA, avail);
    if (!same(nT, 0)) out.bca = { eq: F[from] + ' + ' + T.ion + ' → ' + F[to] + ' + ' + (dir > 0 ? 'H₂O' : 'H₂O'), cols: [F[from], T.ion, F[to]], B: [nA, avail, 0], Cc: [-rx, -rx, rx], A: [nA - rx, avail - rx, rx],
      note: c > 1 ? 'Step ' + c + ' of ' + n + '. Earlier steps are complete and used ' + f3((c - 1) * nA) + ' mmol of ' + T.ion + '.' : (n > 1 ? 'Step 1 of ' + n + '.' : '') };
    if (nT > n * nA + tol) {
      out.title = 'Past the last equivalence point'; out.control = [T.ion];
      out.why = ['Extra ' + T.ion + ' from the burette sets the pH.', F[A.start + dir * n] + ' is so much weaker that it adds almost nothing.']; excessStrong(nT - n * nA);
    } else if (atInt >= 0) {
      var m = A.start + dir * atInt;
      if (atInt === 0) start();
      else if (m === 0) alone('acid', 'Equivalence point' + (n > 1 ? ' ' + atInt : '') + ': only ' + F[0] + ' is left');
      else if (m === n) alone('base', 'Equivalence point' + (n > 1 ? ' ' + atInt : '') + ': only ' + F[n] + ' is left');
      else { out.title = 'Equivalence point ' + atInt + ': only ' + F[m] + ' is left'; out.control = [F[m]]; out.route = (pK(A.Ka[m - 1]) + pK(A.Ka[m])) / 2;
        out.why = [F[m] + ' can both give and take H⁺ (it is amphiprotic).', 'pH ≈ ½ (pKa' + m + ' + pKa' + (m + 1) + ') = ½ (' + pK(A.Ka[m - 1]).toFixed(2) + ' + ' + pK(A.Ka[m]).toFixed(2) + ') = ' + out.route.toFixed(2)];
        out.iceNone = ['One ICE table is not enough here:', F[m] + ' reacts with water in two ways at once.', 'Use pH ≈ ½ (pKa' + m + ' + pKa' + (m + 1) + ') = ' + out.route.toFixed(2)]; }
    } else {
      var p = A.start + dir * rr, lo = Math.floor(p), hi = lo + 1, half = same(Math.abs(p - lo), 0.5) || Math.abs(p - lo - 0.5) < 1e-7;
      bufferCase(F[lo], F[hi], (hi - p) * a, (p - lo) * a, A.Ka[lo], n > 1 ? Math.floor(rr) + 1 : 0, half);
    }
    return out;

    function start() {
      if (A.start === 0) alone('acid', 'Start: weak acid alone'); else if (A.start === n) alone('base', 'Start: weak base alone');
    }
    function alone(kind, title) {
      out.title = title;
      if (kind === 'acid') { out.control = [F[0]]; out.why = [F[0] + ' is a weak acid. A small part of it ionizes.', 'Its Ka and its concentration set the pH.']; out.ice = ice('acid', F[0], F[1], a, 0, A.Ka[0]); }
      else { out.control = [F[n]]; out.why = [F[n] + ' is a weak base. It takes a little H⁺ from water.', 'Its Kb (= Kw ÷ Ka of ' + F[n - 1] + ') and its concentration set the pH.']; out.ice = ice('base', F[n - 1], F[n], 0, a, KW / A.Ka[n - 1]); }
      out.route = out.ice.pH;
    }
    function bufferCase(acidName, baseName, ca, cb, Ka, region, half) {
      out.title = (half ? 'Half-equivalence point' : 'Buffer region') + (region ? ' ' + region : ''); out.control = [acidName, baseName];
      out.why = half ? [acidName + ' and ' + baseName + ' are present in equal amounts.', 'So pH ≈ pKa = ' + pK(Ka).toFixed(2) + '.'] : ['Both ' + acidName + ' and ' + baseName + ' are present: a buffer.', hhLine(Ka, ca, cb)];
      out.ice = bufferIce(acidName, baseName, ca, cb, Ka); out.route = out.ice.pH;
    }
  }

  function veq(sim) { return sim.get('Ca') * VA / sim.get('Ct'); }
  function steps(sim) { var A = analyte(sim); return A.Ka ? A.Ka.length : 1; }
  // Rebuild the stored curve, the list of key points and the data table.
  function rebuild(sim) {
    var st = sim.state, A = analyte(sim), T = titrant(sim, A), n = steps(sim), ve = veq(sim), i, k;
    st.xMax = SimKit.clamp(Math.ceil((n * ve * 1.25 + 4) / 5) * 5, 30, 100);
    if (!T.strong) st.xMax = SimKit.clamp(Math.ceil((2.4 * ve) / 5) * 5, 30, 100);
    sim.setControl('V', { max: st.xMax }); st.V = Math.min(st.V || 0, st.xMax); sim.set('V', st.V);
    st.curve = []; for (i = 0; i <= 800; i++) { var v = st.xMax * i / 800; st.curve.push([v, analyze(sim, v).pH]); }
    st.keys = [{ V: 0, name: 'Start', mark: 'S' }];
    for (k = 1; k <= n; k++) {
      if ((A.Ka || !T.strong) && (k - 0.5) * ve <= st.xMax && A.Ka) st.keys.push({ V: (k - 0.5) * ve, name: 'Half-equivalence' + (n > 1 ? ' ' + k : ''), mark: '½' });
      if (k * ve <= st.xMax) st.keys.push({ V: k * ve, name: 'Equivalence' + (n > 1 ? ' ' + k : ''), mark: 'E' + (n > 1 ? k : ''), eq: true });
    }
    if (!T.strong && 2 * ve <= st.xMax) st.keys.push({ V: 2 * ve, name: 'Twice the equivalence volume', mark: '2E' });
    sim.clearRows();
    st.keys.forEach(function (kp) {
      var an = analyze(sim, kp.V), note = '', fits = '';
      if (kp.eq) {
        var p1 = analyze(sim, Math.max(0, kp.V - 0.1)).pH, p2 = analyze(sim, kp.V + 0.1).pH, lo = Math.min(p1, p2), hi = Math.max(p1, p2);
        var good = IND.filter(function (d) { return d[1] >= lo && d[2] <= hi; }).map(function (d) { return d[0]; });
        note = p1.toFixed(1) + ' to ' + p2.toFixed(1); fits = good.length ? good.join(', ') : 'none';
      } else if (kp.mark === '½') fits = 'pH ≈ pKa';
      addPoint(sim, { pt: kp.name, V: kp.V, real: an.pH, jump: note, fits: fits });
    });
    sim.show('pK1', !!AN[sim.get('an')].custom); sim.show('pK2', AN[sim.get('an')].custom === 2);
    sim.message(sim.get('tit') === 'weak' && !weakAllowed(A) ? 'A weak titrant is offered only for one-proton acids and bases. Using the strong one here.' : '');
  }
  // Practice mode keeps the pH out of the data table until the answers are switched on.
  function addPoint(sim, r) { var hide = sim.get('tables') === 'blank'; r.pH = hide ? 'you calculate' : r.real; r.note = hide && r.jump ? '?' : r.jump; sim.addRow(r); }
  function setV(sim, v) { var st = sim.state; st.V = SimKit.clamp(v, 0, st.xMax); sim.set('V', st.V); }
  function jump(sim, way) {
    var st = sim.state, ks = st.keys.map(function (k) { return k.V; }).sort(function (a, b) { return a - b; }), i;
    if (way > 0) { for (i = 0; i < ks.length; i++) if (ks[i] > st.V + 1e-6) { setV(sim, ks[i]); return; } setV(sim, st.xMax); }
    else { for (i = ks.length - 1; i >= 0; i--) if (ks[i] < st.V - 1e-6) { setV(sim, ks[i]); return; } setV(sim, 0); }
  }

  // layout of the curve on the stage
  var PX0 = 56, PX1 = 392, PY0 = 250, PY1 = 34;
  function X(sim, v) { return PX0 + (PX1 - PX0) * v / sim.state.xMax; }
  function Y(pH) { return PY0 - (PY0 - PY1) * pH / 14; }

  function table(ctx, x, y, w, cols, rows, labels, hideFrom) {
    var lw = 26, cw = (w - lw) / cols.length, rh = 24, i, j;
    ctx.fillStyle = '#eef1f5'; ctx.fillRect(x, y, w, rh);
    ctx.strokeStyle = '#b9c2cc'; ctx.lineWidth = 1; ctx.strokeRect(x + 0.5, y + 0.5, w - 1, rh * (rows.length + 1) - 1);
    for (i = 1; i <= rows.length; i++) { ctx.beginPath(); ctx.moveTo(x, y + rh * i + 0.5); ctx.lineTo(x + w, y + rh * i + 0.5); ctx.stroke(); }
    for (j = 0; j < cols.length; j++) D.text(ctx, cols[j], x + lw + cw * (j + 0.5), y + 17, { size: 13, bold: true, align: 'center' });
    for (i = 0; i < rows.length; i++) {
      D.text(ctx, labels[i], x + lw / 2, y + rh * (i + 1) + 17, { size: 14, bold: true, align: 'center', color: C.blue });
      for (j = 0; j < cols.length; j++) D.text(ctx, i >= hideFrom ? '?' : rows[i][j], x + lw + cw * (j + 0.5), y + rh * (i + 1) + 17, { size: 13, align: 'center', color: i >= hideFrom ? '#9aa5b1' : '#16202b' });
    }
    return y + rh * (rows.length + 1);
  }

  SimKit.create({
    title: 'Titration Curve Lab',
    tagline: 'Any acid with any base: the curve and what controls the pH.',
    tryFirst: [{ label: 'Key point ▶', press: 'Key point ▶' }],
    clock: false, transport: false,
    controls: [
      { id: 'an', type: 'select', label: 'In the flask (25.00 mL)', value: 'acetic', options: Object.keys(AN).map(function (k) { return { value: k, label: AN[k].label }; }) },
      { more: true, id: 'pK1', type: 'slider', label: 'pKa₁ of your acid', min: 1, max: 11, step: 0.05, value: 4, format: function (v) { return v.toFixed(2); } },
      { more: true, id: 'pK2', type: 'slider', label: 'pKa₂ of your acid', min: 2, max: 13, step: 0.05, value: 8, format: function (v) { return v.toFixed(2); } },
      { id: 'tit', type: 'select', label: 'In the burette', value: 'strong', options: [{ value: 'strong', label: 'Strong: NaOH for an acid, HCl for a base' }, { value: 'weak', label: 'Weak: NH₃ for an acid, CH₃COOH for a base' }] },
      { more: true, id: 'Ca', type: 'slider', label: 'Concentration in the flask', min: 0.02, max: 0.2, step: 0.005, value: 0.1, format: function (v) { return v.toFixed(3) + ' mol/L'; } },
      { more: true, id: 'Ct', type: 'slider', label: 'Concentration in the burette', min: 0.02, max: 0.2, step: 0.005, value: 0.1, format: function (v) { return v.toFixed(3) + ' mol/L'; } },
      { type: 'heading', label: 'Move along the curve' },
      { id: 'V', type: 'slider', label: 'Volume added', min: 0, max: 60, step: 0.05, value: 0, format: function (v) { return v.toFixed(2) + ' mL'; }, hint: 'You can also click or drag on the curve.' },
      { type: 'button', label: '− 0.05 mL', onClick: function (sim) { setV(sim, Math.round((sim.state.V - 0.05) * 20) / 20); } },
      { type: 'button', label: '+ 0.05 mL', onClick: function (sim) { setV(sim, Math.round((sim.state.V + 0.05) * 20) / 20); } },
      { type: 'button', label: '◀ Key point', onClick: function (sim) { jump(sim, -1); } },
      { type: 'button', label: 'Key point ▶', primary: true, onClick: function (sim) { jump(sim, 1); } },
      { type: 'heading', label: 'Tables' },
      { id: 'tables', type: 'select', label: 'BCA and ICE tables', value: 'full', options: [{ value: 'full', label: 'Show the worked tables' }, { value: 'blank', label: 'Practice: hide the answers' }] },
      { type: 'button', label: 'Add this point to the data table', onClick: function (sim) { var an = analyze(sim, sim.state.V); addPoint(sim, { pt: 'My point', V: an.V, real: an.pH, jump: '', fits: '' }); } }
    ],
    readouts: [
      { id: 'V', label: 'Volume added', unit: 'mL', fixed: 2 }, { id: 'pH', label: 'pH (exact)', unit: '', fixed: 2 },
      { id: 'route', label: 'pH from the tables', unit: '' }, { id: 'Vt', label: 'Total volume', unit: 'mL', fixed: 2 },
      { id: 'veq', label: 'First equivalence volume', unit: 'mL', fixed: 2 }
    ],
    table: {
      title: 'Key points on this curve',
      emptyText: 'Key points appear here.',
      columns: [{ id: 'pt', label: 'Point' }, { id: 'V', label: 'Volume', unit: 'mL', fixed: 2 }, { id: 'pH', label: 'pH', fixed: 2 }, { id: 'note', label: 'pH jump' }, { id: 'fits', label: 'Indicators that fit' }]
    },
    about: {
      model: [
        'The flask holds 25.00 mL. The curve and the "pH (exact)" box come from solving the full charge balance for the mixture with every Ka and Kw. No shortcut is used for them.',
        'The panels show the usual two-step classroom method beside that exact answer. Step 1, the BCA table: the acid-base reaction is treated as going to completion, in moles. Step 2, the ICE table: the equilibrium of what is left, in mol/L. "pH from the tables" is the answer that method gives.',
        'Where the two answers differ, the table method has reached its limits. That is worth discussing, not hiding.',
        'For acids with more than one proton, the protons are removed one step at a time and each step gets its own BCA table.',
        'Values used at 25 °C: Kw 1.0 × 10⁻¹⁴. Ka: CH₃COOH 1.8 × 10⁻⁵, HF 7.2 × 10⁻⁴, HOCl 3.5 × 10⁻⁸, H₂SO₃ 1.5 × 10⁻² and 1.0 × 10⁻⁷, H₂CO₃ 4.3 × 10⁻⁷ and 5.6 × 10⁻¹¹, H₃PO₄ 7.5 × 10⁻³, 6.2 × 10⁻⁸ and 4.8 × 10⁻¹³. Kb: NH₃ 1.8 × 10⁻⁵, CH₃NH₂ 4.38 × 10⁻⁴. Textbooks differ slightly.',
        'The bars show every species on a powers-of-ten scale. The species that control the pH are marked.',
        'In the key points table, the pH jump is the change from 0.10 mL before an equivalence point to 0.10 mL after it. An indicator fits when its whole color change lies inside that jump.'
      ],
      limits: [
        'Concentrations are used in place of activities, as in school and first-year work.',
        'The table method is weakest very near an equivalence point, for fairly strong weak acids (such as the first proton of sulfurous or phosphoric acid), in very dilute solutions, and for a weak acid with a weak base when K for the reaction is small.',
        'At a middle equivalence point of a multi-proton acid, and at the equivalence point of weak with weak, a single ICE table does not work. The page gives the standard estimate, pH ≈ half the sum of two pKa values.',
        'Carbonic acid is treated as a simple diprotic acid. Loss of carbon dioxide gas is not modeled.',
        'The third equivalence point of phosphoric acid is real but almost invisible on the curve, because HPO₄²⁻ is such a weak acid.'
      ],
      tryThis: [
        'Step through the key points for acetic acid with NaOH. At each one, name the species that controls the pH before you look.',
        'Switch the tables to practice mode. Fill in the C and A rows on paper, then switch back to check.',
        'Compare HCl and acetic acid with NaOH: starting pH, shape, and pH at equivalence. Why is one equivalence point above 7?',
        'Titrate acetic acid with ammonia (weak with weak). What happens to the jump at the equivalence point? Could you find it with an indicator?',
        'For phosphoric acid, compare the pH at each half-equivalence point with the three pKa values. Why can you not see the third equivalence point?',
        'Find a place where "pH from the tables" and "pH (exact)" differ by more than 0.05. Which assumption broke down?',
        'Use your own acid. How large must pKa be before the first jump is too small for any indicator?'
      ]
    },
    footer: 'A model, not a measurement. Runs on this computer only. Nothing is sent anywhere.',

    init: function (sim) { sim.state.V = 0; rebuild(sim); },
    onControl: function (sim, id, v) { if (id === 'V') { sim.state.V = v; return; } if (id === 'tables') { var rows = sim.rows.slice(); sim.clearRows(); rows.forEach(function (r) { addPoint(sim, r); }); return; } rebuild(sim); },
    onPointer: function (sim, kind, pt) {
      if ((kind === 'down' || kind === 'drag') && pt.x > PX0 - 12 && pt.x < PX1 + 12 && pt.y > PY1 - 12 && pt.y < PY0 + 22) {
        var v = (pt.x - PX0) / (PX1 - PX0) * sim.state.xMax, st = sim.state, best = null;
        st.keys.forEach(function (k) { if (Math.abs(X(sim, k.V) - pt.x) < 5) best = k.V; });      // snap to a key point when close
        setV(sim, best !== null ? best : Math.round(v * 20) / 20);
      }
    },

    update: function (sim) {
      var an = analyze(sim, sim.state.V), blank = sim.get('tables') === 'blank';
      sim.readout('V', an.V); sim.readout('pH', blank ? '?' : an.pH); sim.readout('Vt', an.Vt); sim.readout('veq', veq(sim));
      sim.readout('route', blank ? '?' : (an.route === null ? '—' : SimKit.fixed(an.route, 2)));
    },

    draw: function (sim, ctx) {
      var st = sim.state, an = analyze(sim, st.V), blank = sim.get('tables') === 'blank', i, y;
      // ================= curve
      D.text(ctx, 'Titration curve: ' + (an.A.Ka ? an.A.forms[an.A.start] : an.A.name) + ' with ' + an.T.name, 20, 20, { size: 15, bold: true });
      ctx.lineWidth = 1;
      for (i = 0; i <= 14; i += 2) { ctx.strokeStyle = '#e3e7ec'; ctx.beginPath(); ctx.moveTo(PX0, Y(i)); ctx.lineTo(PX1, Y(i)); ctx.stroke(); D.text(ctx, String(i), PX0 - 6, Y(i) + 4, { size: 12, align: 'right', color: '#51606f' }); }
      var tk = SimKit.niceTicks(0, st.xMax, 6).ticks;
      tk.forEach(function (t) { ctx.strokeStyle = '#e3e7ec'; ctx.beginPath(); ctx.moveTo(X(sim, t), PY0); ctx.lineTo(X(sim, t), PY1); ctx.stroke(); D.text(ctx, String(t), X(sim, t), PY0 + 15, { size: 12, align: 'center', color: '#51606f' }); });
      ctx.strokeStyle = '#51606f'; ctx.beginPath(); ctx.moveTo(PX0, PY1); ctx.lineTo(PX0, PY0); ctx.lineTo(PX1, PY0); ctx.stroke();
      D.text(ctx, 'Volume added (mL)', (PX0 + PX1) / 2, PY0 + 30, { size: 12, align: 'center', color: '#51606f' });
      ctx.save(); ctx.translate(22, (PY0 + PY1) / 2); ctx.rotate(-Math.PI / 2); D.text(ctx, 'pH', 0, 0, { size: 12, align: 'center', color: '#51606f' }); ctx.restore();
      ctx.strokeStyle = C.blue; ctx.lineWidth = 2.5; ctx.beginPath(); st.curve.forEach(function (p, j) { if (j) ctx.lineTo(X(sim, p[0]), Y(p[1])); else ctx.moveTo(X(sim, p[0]), Y(p[1])); }); ctx.stroke();
      st.keys.forEach(function (k) {
        if (k.V === 0) return; var kx = X(sim, k.V), ky = Y(analyze(sim, k.V).pH);
        ctx.beginPath(); ctx.arc(kx, ky, 4.5, 0, 2 * Math.PI); ctx.fillStyle = k.eq ? C.red : '#ffffff'; ctx.fill(); ctx.strokeStyle = C.red; ctx.lineWidth = 1.5; ctx.stroke();
        D.text(ctx, k.mark, kx + (k.eq ? -8 : 7), ky + (k.eq ? -7 : 15), { size: 12, bold: true, color: C.red, align: k.eq ? 'right' : 'left' });
      });
      var cx = X(sim, st.V), cy = Y(an.pH);
      ctx.setLineDash([4, 4]); ctx.strokeStyle = '#16202b'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(cx, PY0); ctx.lineTo(cx, cy); ctx.lineTo(PX0, cy); ctx.stroke(); ctx.setLineDash([]);
      ctx.beginPath(); ctx.arc(cx, cy, 6, 0, 2 * Math.PI); ctx.fillStyle = '#16202b'; ctx.fill();
      D.text(ctx, 'E equivalence   \u00BD half-equivalence', PX1 - 6, an.A.type === 'acid' ? PY0 - 8 : PY1 + 12, { size: 11.5, align: 'right', color: C.red });

      // ================= what controls the pH
      var rx = 416, rw = 368;
      D.text(ctx, st.V.toFixed(2) + ' mL added     pH ' + (blank ? '?' : SimKit.fixed(an.pH, 2)), rx, 20, { size: 15, bold: true });
      ctx.fillStyle = '#eaf3fb'; D.roundRect(ctx, rx, 30, rw, 24 + 18 * Math.max(2, an.why.length) + 6, 8); ctx.fill();
      if (blank) { D.text(ctx, 'Practice', rx + 10, 48, { size: 14.5, bold: true, color: C.blue }); D.text(ctx, 'Which species control the pH at this point? Why?', rx + 10, 67, { size: 12.5 }); D.text(ctx, 'Fill in the tables on paper, then switch the answers back on.', rx + 10, 85, { size: 12.5 }); }
      else { D.text(ctx, an.title || '', rx + 10, 48, { size: 14.5, bold: true, color: C.blue }); an.why.forEach(function (line, j) { D.text(ctx, line, rx + 10, 67 + 18 * j, { size: 12.5 }); }); }
      y = 30 + 24 + 18 * Math.max(2, an.why.length) + 6 + 20;
      D.text(ctx, 'What is in the flask (mol/L)', rx, y, { size: 13, bold: true }); if (!blank) D.text(ctx, '● controls the pH', rx + rw, y, { size: 12, align: 'right', color: C.red });
      y += 6; var sp = an.species, rh = Math.min(19, (262 - y) / sp.length), bx = rx + 96, bw = rw - 96 - 70;
      sp.forEach(function (s, j) {
        var yy = y + j * rh, on = !blank && an.control.indexOf(s.name) >= 0, frac = SimKit.clamp((Math.log10(Math.max(s.c, 1e-14)) + 14) / 14, 0, 1);
        if (on) { ctx.fillStyle = C.red; ctx.beginPath(); ctx.arc(rx + 5, yy + rh / 2 + 1, 3.5, 0, 2 * Math.PI); ctx.fill(); }
        D.text(ctx, s.name, rx + 14, yy + rh / 2 + 5, { size: 12.5, bold: on, color: s.spectator ? '#7b8794' : '#16202b' });
        ctx.fillStyle = '#eef1f5'; ctx.fillRect(bx, yy + 3, bw, rh - 6);
        ctx.fillStyle = s.spectator ? '#b9c2cc' : (on ? C.red : C.blue); if (!blank) ctx.fillRect(bx, yy + 3, Math.max(1, bw * frac), rh - 6);
        D.text(ctx, blank ? '?' : SimKit.fmt(s.c, 2), rx + rw, yy + rh / 2 + 5, { size: 12, align: 'right' });
      });

      // ================= BCA table
      ctx.strokeStyle = '#d5dbe2'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(16, 286); ctx.lineTo(784, 286); ctx.stroke();
      D.text(ctx, 'Step 1  BCA table: the reaction goes to completion (mmol)', 20, 306, { size: 13.5, bold: true });
      if (!an.bca) { D.text(ctx, 'Nothing has been added yet, so nothing has reacted.', 20, 334, { size: 13 }); D.text(ctx, 'Go straight to the ICE table for what is in the flask.', 20, 354, { size: 13 }); }
      else {
        D.text(ctx, an.bca.eq, 20, 328, { size: 14 });
        var b = an.bca, end = table(ctx, 20, 338, 372, b.cols, [b.B.map(f3), b.Cc.map(sgn), b.A.map(f3)], ['B', 'C', 'A'], blank ? 1 : 9);
        if (b.note && !(blank && /^K for/.test(b.note))) D.text(ctx, b.note, 20, end + 18, { size: 12, color: '#51606f' });
        D.text(ctx, 'B before   C change   A after', 20, end + (b.note ? 36 : 18), { size: 12, color: '#51606f' });
        if (an.warn && !blank) D.text(ctx, '⚠ The table method is only rough here (see About this model).', 20, end + 54, { size: 12, color: C.red });
      }
      // ================= ICE table
      D.text(ctx, 'Step 2  ICE table: equilibrium of what is left (mol/L)', rx, 306, { size: 13.5, bold: true });
      if (an.ice) {
        var e = an.ice; D.text(ctx, e.eq, rx, 328, { size: 14 });
        var end2 = table(ctx, rx, 338, rw, e.cols, [e.I, e.Cc, e.E], ['I', 'C', 'E'], blank ? 1 : 9);
        D.text(ctx, e.Kline, rx, end2 + 18, { size: 12.5 });
        if (!blank) { D.text(ctx, e.result, rx, end2 + 36, { size: 12.5 }); D.text(ctx, 'pH from the tables = ' + SimKit.fixed(e.pH, 2) + '     exact pH = ' + SimKit.fixed(an.pH, 2), rx, end2 + 56, { size: 13.5, bold: true }); }
        else D.text(ctx, 'Solve for x, then find the pH. Switch the tables back on to check.', rx, end2 + 36, { size: 12.5, color: '#51606f' });
      } else if (an.iceNone) {
        if (blank) { D.text(ctx, 'Is an ICE table needed here? Decide, then find the pH.', rx, 332, { size: 13 }); D.text(ctx, 'Switch the tables back on to check.', rx, 352, { size: 13, color: '#51606f' }); }
        else { an.iceNone.forEach(function (line, j) { D.text(ctx, line, rx, 332 + 20 * j, { size: 13, bold: j === an.iceNone.length - 1 }); });
          D.text(ctx, 'exact pH = ' + SimKit.fixed(an.pH, 2), rx, 332 + 20 * an.iceNone.length + 6, { size: 13.5, bold: true }); }
      }
    }
  });
})();
