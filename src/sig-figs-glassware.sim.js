// TITLE: Significant Figures and Reading Glassware
// Read a meniscus, a buret, a ruler, a thermometer and a balance to the right number of digits. Then count significant figures and round calculated answers.
(function () {
  'use strict';
  var C = SimKit.colors, D = SimKit.draw, grey = '#51606f', GREEN = '#1a8a4a';
  var INST = {
    cyl10: { name: '10 mL graduated cylinder', unit: 'mL', minor: 0.1, major: 1, span: 1.6, dec: 2, lo: 2, hi: 9, men: 0.05, kind: 'tube' },
    cyl100: { name: '100 mL graduated cylinder', unit: 'mL', minor: 1, major: 10, span: 16, dec: 1, lo: 20, hi: 90, men: 0.5, kind: 'tube' },
    buret: { name: '50 mL buret', unit: 'mL', minor: 0.1, major: 1, span: 1.6, dec: 2, lo: 2, hi: 48, men: 0.05, kind: 'tube', inv: true },
    thermo: { name: 'Thermometer', unit: '°C', minor: 1, major: 10, span: 16, dec: 1, lo: 5, hi: 95, kind: 'thermo' },
    ruler: { name: 'Ruler', unit: 'cm', minor: 0.1, major: 1, span: 3.2, dec: 2, lo: 1.2, hi: 2.9, kind: 'ruler' },
    bal2: { name: 'Balance (centigram)', unit: 'g', dec: 2, lo: 5, hi: 150, kind: 'balance' },
    bal3: { name: 'Balance (milligram)', unit: 'g', dec: 3, lo: 0.5, hi: 60, kind: 'balance' }
  };
  var IKEYS = Object.keys(INST);
  function rint(a, b) { return a + Math.floor(Math.random() * (b - a + 1)); }
  function decimals(s) { var i = s.indexOf('.'); return i < 0 ? 0 : s.length - i - 1; }
  // Significant figure analysis of a number written as text. Returns count and a true/false mask per character.
  function sfInfo(str) { var main = str.split(' ×')[0], hasDot = main.indexOf('.') >= 0, digits = [], i; for (i = 0; i < main.length; i++) if (main[i] >= '0' && main[i] <= '9') digits.push(i);
    var first = -1, last = -1; digits.forEach(function (p) { if (main[p] !== '0') { if (first < 0) first = p; last = p; } }); var mask = [], n = 0, lead = false, trailNo = false, trailYes = false, mid = false;
    for (i = 0; i < main.length; i++) { var isD = main[i] >= '0' && main[i] <= '9', sig = false; if (isD) { if (first < 0) sig = false; else if (i < first) { sig = false; lead = true; } else if (i <= last) { sig = true; if (main[i] === '0') mid = true; } else { sig = hasDot; if (hasDot) trailYes = true; else trailNo = true; } if (sig) n++; } mask.push(sig); }
    return { n: n, mask: mask, main: main, lead: lead, trailNo: trailNo, trailYes: trailYes, mid: mid }; }
  function genCount() { var t = rint(0, 9), d = function () { return String(rint(1, 9)); }, s;
    if (t === 0) s = '0.00' + d() + d() + '0'; else if (t === 1) s = d() + d() + '00'; else if (t === 2) s = d() + d() + '00.'; else if (t === 3) s = d() + '00.0'; else if (t === 4) s = '0.0' + d() + '0' + d(); else if (t === 5) s = d() + '.' + d() + '0 × 10' + ['³', '⁴', '⁵', '⁻²', '⁻³'][rint(0, 4)]; else if (t === 6) s = d() + '00' + d(); else if (t === 7) s = '0.' + d() + '0'; else if (t === 8) s = d() + '.0' + d() + '00'; else s = d() + d() + '0'; return s; }
  function genCalc() { var tries = 0, q; do { tries++; if (Math.random() < 0.5) { var sa = rint(2, 4), sb = rint(2, 4); if (sa === sb) sb = sa === 2 ? 3 : sa - 1; var a = (Math.random() * 90 + 1.5).toPrecision(sa), b = (Math.random() * 9 + 1.1).toPrecision(sb), div = Math.random() < 0.5, raw = div ? Number(a) / Number(b) : Number(a) * Number(b), sf = Math.min(sfInfo(a).n, sfInfo(b).n);
        q = { type: 'mult', text: a + (div ? '  ÷  ' : '  ×  ') + b, raw: raw, ans: raw.toPrecision(sf), rule: 'Multiplying or dividing: the answer keeps as many significant figures as the measurement with the fewest. ' + a + ' has ' + sfInfo(a).n + ', ' + b + ' has ' + sfInfo(b).n + ', so keep ' + sf + '.' }; }
      else { var da = rint(1, 3), db = rint(0, 3); if (da === db) db = da - 1; var x = (Math.random() * 80 + 12).toFixed(da), yv = (Math.random() * 9 + 1).toFixed(db), subt = Math.random() < 0.5, r2 = subt ? Number(x) - Number(yv) : Number(x) + Number(yv), dd = Math.min(da, db);
        q = { type: 'add', text: x + (subt ? '  −  ' : '  +  ') + yv, raw: r2, ans: r2.toFixed(dd), rule: 'Adding or subtracting: the answer keeps as many decimal places as the measurement with the fewest. ' + x + ' has ' + da + ', ' + yv + ' has ' + db + ', so keep ' + dd + '.' }; }
    } while (tries < 50 && (q.ans.indexOf('e') >= 0 || (q.ans.indexOf('.') < 0 && q.ans.slice(-1) === '0'))); q.rawText = String(Number(q.raw.toPrecision(9))); return q; }
  function newQ(sim) { var st = sim.state, mode = sim.get('mode'); st.entry = ''; st.fb = []; st.result = ''; st.tries = 0;
    if (mode === 'read') { var k = sim.get('inst'); if (k === 'any') { do { k = IKEYS[rint(0, IKEYS.length - 1)]; } while (k === st.ik); } st.ik = k; var I = INST[k], p = Math.pow(10, I.dec); st.val = Math.round((I.lo + Math.random() * (I.hi - I.lo)) * p) / p; if (I.kind === 'balance' && Math.random() < 0.6) st.val = Math.round(st.val * p / 10) * 10 / p; }
    else if (mode === 'count') st.num = genCount(); else st.calc = genCalc(); }
  function check(sim) { var st = sim.state, mode = sim.get('mode'), e = st.entry, fb = [], ok = false; if (!e || e === '.') { sim.message('Type your answer on the keypad first.'); return; } st.tries++;
    var num = Number(e), log;
    if (mode === 'read') { var I = INST[st.ik], d = decimals(e), step = Math.pow(10, -I.dec), tol = I.kind === 'balance' ? step * 0.01 : 2.01 * step, diff = Math.abs(num - st.val), frac = st.val - Math.floor(st.val);
      if (I.kind === 'balance') { if (diff < tol && d === I.dec) ok = true; else if (diff < tol) fb.push('Right value, but write every digit the balance shows, including zeros at the end. Those zeros were measured.'); else fb.push('Copy the display exactly.'); }
      else if (diff <= tol && d === I.dec) ok = true;
      else if (d < I.dec && Math.abs(num - st.val) <= Math.pow(10, -d) * 0.6 + step) fb.push('Close, but you stopped at the printed marks. Always estimate ONE more digit between the marks: record to ' + step.toFixed(I.dec) + ' ' + I.unit + '.' + (Math.abs(st.val * Math.pow(10, I.dec) % 10) < 0.5 ? ' If it sits right on a mark, that digit is 0, and you still write it.' : ''));
      else if (d > I.dec && diff <= tol) fb.push('Too many digits. You can estimate only one digit past the smallest marks: record to ' + step.toFixed(I.dec) + ' ' + I.unit + '.');
      else if (I.inv && Math.abs(num - (Math.floor(st.val) + 1 - frac)) <= tol) fb.push('A buret is numbered downward. Start at the number ABOVE the liquid level and count marks down.');
      else if (I.inv && Math.abs(num - (st.val - I.men * 1.2)) <= tol && I.men) fb.push('Read the BOTTOM of the curved surface, at eye level, not its edges.');
      else if (!I.inv && I.men && Math.abs(num - (st.val + I.men * 1.2)) <= tol) fb.push('Read the BOTTOM of the curved surface, at eye level, not where it climbs the glass.');
      else if (Math.abs(num - st.val) <= I.minor * 10 && Math.abs(num - st.val) > tol && I.minor) fb.push('Not quite. Check what each small mark is worth: the numbered marks are ' + I.major + ' ' + I.unit + ' apart, with 10 spaces between them.');
      else fb.push('Not yet. Look again at the numbers on the scale.');
      if (ok) fb = ['Correct: ' + e + ' ' + I.unit + '.', I.kind === 'balance' ? 'A digital display does the estimating for you. Record all of it.' : 'The last digit is your estimate. Readings within 0.0' + (I.dec === 2 ? '2' : '') + (I.dec === 1 ? '' : '') + ' are fine: anyone would agree on the other digits.', 'That reading has ' + sfInfo(e).n + ' significant figures.'];
      if (ok && I.kind !== 'balance') fb[1] = 'The last digit is your estimate, so a reading ' + (2 * step).toFixed(I.dec) + ' ' + I.unit + ' either way is fine. The other digits are certain.';
      if (!ok && st.tries >= 3) fb.push('Answer: ' + st.val.toFixed(I.dec) + ' ' + I.unit + '.'); log = { q: I.name, a: e + ' ' + I.unit }; }
    else if (mode === 'count') { var inf = sfInfo(st.num); ok = num === inf.n && e.indexOf('.') < 0; var why = []; if (inf.lead) why.push('Zeros in front only place the decimal point: not significant.'); if (inf.mid) why.push('Zeros between other digits are significant.'); if (inf.trailYes) why.push('Zeros at the end WITH a decimal point are significant: they were measured.'); if (inf.trailNo) why.push('Zeros at the end with NO decimal point are just place holders: not significant.'); if (st.num.indexOf('×') >= 0) why.push('The “× 10” part never counts.');
      fb = ok ? ['Correct: ' + inf.n + ' significant figure' + (inf.n > 1 ? 's' : '') + '.'].concat(why) : st.tries >= 2 ? ['Not yet. Rules that apply here:'].concat(why) : ['Not yet. Which zeros are only place holders?']; if (!ok && st.tries >= 3) fb.push('Answer: ' + inf.n + '.'); log = { q: st.num, a: e }; }
    else { var q = st.calc, norm = e.charAt(0) === '.' ? '0' + e : e; if (norm.slice(-1) === '.') norm = norm.slice(0, -1); ok = norm === q.ans;
      if (ok) fb = ['Correct: ' + q.ans + '.', q.rule]; else if (Math.abs(num - Number(q.ans)) < 1e-9) fb = ['Right value, wrong number of digits. Zeros at the end matter here.', st.tries >= 2 ? q.rule : 'Which rule applies: significant figures or decimal places?']; else if (Math.abs(num - q.raw) < Math.abs(q.raw) * 1e-6 || decimals(norm) > decimals(q.ans) && Math.abs(num - q.raw) < Math.abs(q.raw) * 0.002) fb = ['That is the calculator answer. It claims more precision than the measurements had. Round it.', st.tries >= 2 ? q.rule : '']; else fb = ['Not yet. Check the rounding.', st.tries >= 2 ? q.rule : ''];
      if (!ok && st.tries >= 3) fb.push('Answer: ' + q.ans + '.'); log = { q: q.text.replace(/\s+/g, ' '), a: e }; }
    st.fb = fb.filter(function (x) { return x; }); st.result = ok ? 'right' : 'wrong'; if (ok) st.score = (st.score || 0) + 1; st.total = (st.total || 0) + (st.tries === 1 || ok ? (st.tries === 1 ? 1 : 0) : 0);
    log.r = ok ? 'correct' : 'not yet'; sim.addRow(log); sim.message(ok ? 'Correct. Press New question.' : 'Not yet. Read the feedback and try again.'); }
  var KEYS = ['7', '8', '9', '4', '5', '6', '1', '2', '3', '.', '0', '⌫'], KX = 566, KY = 196, KW = 62, KH = 46, KG = 8;

  SimKit.create({
    title: 'Significant Figures and Reading Glassware',
    tagline: 'Read the glassware: every sure digit plus one estimate.',
    tryFirst: 'Read the instrument, type your reading on the keypad, then check it.',
    transport: false, clock: false, resetKeepsControls: true,
    controls: [
      { id: 'mode', type: 'select', label: 'Activity', value: 'read', options: [{ value: 'read', label: 'Read the instrument' }, { value: 'count', label: 'Count the significant figures' }, { value: 'calc', label: 'Round a calculated answer' }] },
      { id: 'inst', type: 'select', label: 'Instrument', value: 'any', options: [{ value: 'any', label: 'Surprise me' }].concat(IKEYS.map(function (k) { return { value: k, label: INST[k].name }; })) },
      { id: 'check', type: 'button', label: 'Check my answer', primary: true, onClick: check },
      { id: 'newq', type: 'button', label: 'New question', onClick: function (sim) { newQ(sim); sim.message('Type your answer on the keypad, then press Check my answer.'); } },
      { id: 'hint', type: 'toggle', label: 'Show the reading tips', value: false }
    ],
    table: { title: 'Practice log', columns: [{ id: 'q', label: 'Question' }, { id: 'a', label: 'My answer' }, { id: 'r', label: 'Result' }], emptyText: 'Each answer you check is logged here.' },
    about: {
      model: [
        'Reading a scale: write down every digit the marks give you for certain, then estimate one more digit between the marks. If the smallest marks are 0.1 mL apart, record to 0.01 mL.',
        'If the level sits exactly on a mark, the estimated digit is 0, and it must still be written (for example 6.50 mL).',
        'Liquids in glass form a curved surface, the meniscus. Read the bottom of the curve at eye level.',
        'A buret is numbered from the top down, because it measures how much has been delivered.',
        'A digital balance does the estimating for you. Record every digit shown, including zeros at the end.',
        'Counting: all nonzero digits count. Zeros between them count. Zeros in front never count. Zeros at the end count only when a decimal point is written.',
        'Calculating: for × and ÷, keep the fewest significant figures. For + and −, keep the fewest decimal places.',
        'Readings within two units of the estimated digit are accepted, because that digit is a judgment.'
      ],
      limits: [
        'Rounding uses the common “5 or more rounds up” rule.',
        'Real glassware also has a stated tolerance, and looking from above or below (parallax) shifts a reading. Here you are always at eye level.',
        'Counted numbers and defined conversion factors are exact and do not limit significant figures. Those are not practiced here.'
      ],
      tryThis: [
        'Read five different instruments in a row without a mistake.',
        'For the 10 mL and the 100 mL cylinder: how many decimal places do you record for each? Why are they different?',
        'A buret reads 12.40 mL. Why would writing 12.4 mL be marked wrong?',
        'Which has more significant figures: 0.0050 or 500? Explain.',
        'How would you write 1200 so that it clearly has three significant figures?',
        'Round a calculated answer: predict whether the rule is about significant figures or decimal places before you start.',
        'A student reports 2.3478 g from a balance that reads to 0.01 g. What is wrong?'
      ]
    },
    init: function (sim) { var st = sim.state; newQ(sim); st.score = 0; sim.message('Type your answer on the keypad, then press Check my answer.'); },
    onControl: function (sim, id) { if (id === 'mode' || id === 'inst') { newQ(sim); sim.message('Type your answer on the keypad, then press Check my answer.'); } },
    update: function (sim) { sim.show('inst', sim.get('mode') === 'read'); sim.show('hint', sim.get('mode') === 'read'); },
    onPointer: function (sim, kind, pt) { if (kind !== 'down') return; var st = sim.state; KEYS.forEach(function (k, i) { var x = KX + (i % 3) * (KW + KG), y = KY + Math.floor(i / 3) * (KH + KG); if (pt.x >= x && pt.x <= x + KW && pt.y >= y && pt.y <= y + KH) { if (st.result === 'right') return; if (k === '⌫') st.entry = st.entry.slice(0, -1); else if (k === '.') { if (st.entry.indexOf('.') < 0) st.entry += '.'; } else if (st.entry.length < 9) st.entry += k; } });
      if (pt.x >= KX && pt.x <= KX + 3 * KW + 2 * KG && pt.y >= KY + 4 * (KH + KG) && pt.y <= KY + 4 * (KH + KG) + 40) { if (st.result === 'right') { newQ(sim); sim.message('Type your answer on the keypad, then press Check my answer.'); } else check(sim); } },

    draw: function (sim, ctx) {
      var st = sim.state, mode = sim.get('mode'), solved = st.result === 'right', fx = 280, fy = 70, fw = 250;
      function wrap(text, x, y, maxW, size, opt) { var words = text.split(' '), line = ''; ctx.font = (opt && opt.bold ? 'bold ' : '') + size + 'px sans-serif'; words.forEach(function (w) { if (line && ctx.measureText(line + w).width > maxW) { D.text(ctx, line, x, y, SimKit.assign ? SimKit.assign({ size: size }, opt) : { size: size, bold: opt && opt.bold, color: opt && opt.color }); line = ''; y += size + 6; } line += w + ' '; }); D.text(ctx, line, x, y, { size: size, bold: opt && opt.bold, color: opt && opt.color }); return y + size + 10; }
      // answer panel and keypad
      D.text(ctx, 'My answer', KX, 96, { size: 13, bold: true, color: grey }); ctx.fillStyle = '#ffffff'; ctx.strokeStyle = solved ? GREEN : st.result === 'wrong' ? C.red : '#51606f'; ctx.lineWidth = 2; D.roundRect(ctx, KX, 106, 3 * KW + 2 * KG, 52, 8); ctx.fill(); ctx.stroke();
      var unit = mode === 'read' ? INST[st.ik].unit : mode === 'count' ? 'sig figs' : ''; D.text(ctx, st.entry || ' ', KX + 12, 141, { size: 26, bold: true }); D.text(ctx, unit, KX + 3 * KW + 2 * KG - 10, 140, { size: 14, color: grey, align: 'right' });
      D.text(ctx, 'Score: ' + (st.score || 0), KX + 3 * KW + 2 * KG, 96, { size: 13, color: grey, align: 'right' });
      KEYS.forEach(function (k, i) { var x = KX + (i % 3) * (KW + KG), y = KY + Math.floor(i / 3) * (KH + KG); ctx.fillStyle = '#eef2f6'; ctx.strokeStyle = '#9aa5b1'; ctx.lineWidth = 1.5; D.roundRect(ctx, x, y, KW, KH, 8); ctx.fill(); ctx.stroke(); D.text(ctx, k, x + KW / 2, y + 31, { size: 21, bold: true, align: 'center' }); });
      var by = KY + 4 * (KH + KG); ctx.fillStyle = solved ? GREEN : '#0b5cad'; D.roundRect(ctx, KX, by, 3 * KW + 2 * KG, 40, 8); ctx.fill(); D.text(ctx, solved ? 'New question' : 'Check', KX + (3 * KW + 2 * KG) / 2, by + 26, { size: 16, bold: true, align: 'center', color: '#ffffff' });
      // feedback
      function feedback(x, y, w) { (st.fb || []).forEach(function (line, k) { y = wrap(line, x, y, w, 13.5, { bold: k === 0, color: k === 0 ? (solved ? GREEN : C.red) : '#16202b' }); }); return y; }
      if (mode === 'count') { var inf = sfInfo(st.num), show = solved || st.tries >= 3; D.text(ctx, 'How many significant figures?', 30, 60, { size: 17, bold: true });
        var x = 60, size = 64; ctx.font = 'bold ' + size + 'px sans-serif'; for (var i = 0; i < st.num.length; i++) { var ch = st.num[i], sig = i < inf.mask.length && inf.mask[i], isD = ch >= '0' && ch <= '9' && i < inf.main.length; D.text(ctx, ch, x, 170, { size: i >= inf.main.length ? 40 : size, bold: true, color: show && isD ? (sig ? GREEN : '#b6bfc8') : '#16202b' }); ctx.font = 'bold ' + (i >= inf.main.length ? 40 : size) + 'px sans-serif'; var w = ctx.measureText(ch).width; if (show && sig) { ctx.fillStyle = GREEN; ctx.fillRect(x + 2, 180, w - 4, 4); } x += w; }
        if (show) D.text(ctx, 'green = significant,  grey = place holder', 60, 208, { size: 12.5, color: grey }); feedback(30, 250, 500); return; }
      if (mode === 'calc') { var q = st.calc; D.text(ctx, 'Give the answer with the correct number of digits', 30, 60, { size: 17, bold: true }); D.text(ctx, q.text + '  =  ?', 60, 150, { size: 44, bold: true }); D.text(ctx, 'Calculator shows:  ' + q.rawText, 60, 200, { size: 16, color: grey }); D.text(ctx, 'Both numbers are measurements.', 60, 224, { size: 13, color: grey }); feedback(30, 270, 500); return; }
      // instrument
      var I = INST[st.ik], v = st.val; D.text(ctx, I.name, 30, 40, { size: 17, bold: true }); D.text(ctx, 'Record the reading with the right number of digits.', 30, 60, { size: 12.5, color: grey });
      if (I.kind === 'balance') { ctx.fillStyle = '#d8dee5'; ctx.strokeStyle = '#51606f'; ctx.lineWidth = 2; D.roundRect(ctx, 40, 250, 220, 90, 10); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#b9c2cc'; ctx.fillRect(60, 232, 180, 18); ctx.strokeRect(60, 232, 180, 18); ctx.fillStyle = '#c9772b'; ctx.beginPath(); ctx.ellipse(150, 222, 46, 14, 0, 0, 6.3); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#16302a'; D.roundRect(ctx, 66, 270, 168, 50, 6); ctx.fill(); D.text(ctx, v.toFixed(I.dec) + ' g', 222, 306, { size: 30, bold: true, align: 'right', color: '#7dffb0' }); }
      else if (I.kind === 'ruler') { var rx0 = 40, rx1 = 520, ppu = (rx1 - rx0) / I.span, ry = 250; ctx.fillStyle = '#c98a4a'; ctx.fillRect(rx0, ry - 46, v * ppu, 40); ctx.strokeStyle = '#7a4a1e'; ctx.lineWidth = 1.5; ctx.strokeRect(rx0, ry - 46, v * ppu, 40); D.text(ctx, 'object', rx0 + 8, ry - 20, { size: 12, color: '#ffffff', bold: true });
        ctx.fillStyle = '#f7e9b0'; ctx.strokeStyle = '#51606f'; ctx.fillRect(rx0 - 10, ry, rx1 - rx0 + 20, 70); ctx.strokeRect(rx0 - 10, ry, rx1 - rx0 + 20, 70); for (var m = 0; m <= Math.round(I.span * 10); m++) { var mx = rx0 + m * 0.1 * ppu, big = m % 10 === 0, half = m % 5 === 0; ctx.strokeStyle = '#16202b'; ctx.lineWidth = big ? 2 : 1; ctx.beginPath(); ctx.moveTo(mx, ry); ctx.lineTo(mx, ry + (big ? 30 : half ? 22 : 15)); ctx.stroke(); if (big) D.text(ctx, String(m / 10), mx, ry + 48, { size: 15, bold: true, align: 'center' }); } D.text(ctx, 'cm', rx1 + 2, ry + 64, { size: 11, color: grey, align: 'right' });
        ctx.strokeStyle = C.red; ctx.setLineDash([4, 3]); ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(rx0 + v * ppu, ry - 60); ctx.lineTo(rx0 + v * ppu, ry + 18); ctx.stroke(); ctx.setLineDash([]); fy = 350; fx = 40; fw = 480; }
      else { var tx = 110, tw = I.kind === 'thermo' ? 26 : 96, top = 80, bot = 450, mid = Math.round((v) / I.major) * I.major, lo = v - I.span / 2 + (Math.random() * 0), vis0 = Math.max(0, Math.floor((v - I.span * 0.5) / I.minor) * I.minor), ppuV = (bot - top) / I.span;
        var yOf = function (val) { return I.inv ? top + (val - vis0) * ppuV : bot - (val - vis0) * ppuV; };
        ctx.save(); ctx.beginPath(); ctx.rect(20, top - 2, 250, bot - top + 4); ctx.clip();
        ctx.fillStyle = '#f4f8fb'; ctx.fillRect(tx, top, tw, bot - top); var ly = yOf(v);
        if (I.kind === 'thermo') { ctx.fillStyle = '#d9534f'; ctx.fillRect(tx + 8, ly, tw - 16, bot - ly); }
        else { ctx.fillStyle = 'rgba(70,150,220,0.45)'; var dip = I.men * ppuV * 1.2; ctx.beginPath(); if (I.inv) { ctx.moveTo(tx, bot); ctx.lineTo(tx, ly - dip); ctx.quadraticCurveTo(tx + tw / 2, ly + dip, tx + tw, ly - dip); ctx.lineTo(tx + tw, bot); } else { ctx.moveTo(tx, bot); ctx.lineTo(tx, ly - dip); ctx.quadraticCurveTo(tx + tw / 2, ly + dip, tx + tw, ly - dip); ctx.lineTo(tx + tw, bot); } ctx.closePath(); ctx.fill(); ctx.strokeStyle = '#2f6fa8'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(tx, ly - dip); ctx.quadraticCurveTo(tx + tw / 2, ly + dip, tx + tw, ly - dip); ctx.stroke(); }
        ctx.strokeStyle = '#51606f'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(tx, top - 4); ctx.lineTo(tx, bot + 4); ctx.moveTo(tx + tw, top - 4); ctx.lineTo(tx + tw, bot + 4); ctx.stroke();
        var n0 = Math.round(vis0 / I.minor), cnt = Math.round(I.span / I.minor); for (var k = 0; k <= cnt; k++) { var val = (n0 + k) * I.minor, yy = yOf(val), idx = n0 + k, big2 = idx % 10 === 0, half2 = idx % 5 === 0; ctx.strokeStyle = '#16202b'; ctx.lineWidth = big2 ? 2 : 1; ctx.beginPath(); ctx.moveTo(tx + tw, yy); ctx.lineTo(tx + tw + (big2 ? 30 : half2 ? 22 : 14), yy); ctx.stroke(); if (big2) D.text(ctx, String(Math.round(val * 10) / 10), tx + tw + 38, yy + 5, { size: 15, bold: true }); }
        ctx.restore(); D.text(ctx, I.unit, tx + tw + 84, (top + bot) / 2 + 5, { size: 13, color: grey }); D.text(ctx, 'close-up view', tx - 10, 474, { size: 11.5, color: grey });
        if (I.inv) D.text(ctx, 'numbers increase downward', tx - 10, 490, { size: 11.5, color: grey });
        if (solved || st.tries >= 3) { ctx.strokeStyle = C.red; ctx.setLineDash([4, 3]); ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(tx - 24, ly); ctx.lineTo(tx + tw + 60, ly); ctx.stroke(); ctx.setLineDash([]); D.text(ctx, v.toFixed(I.dec), tx - 28, ly + 5, { size: 13, bold: true, color: C.red, align: 'right' }); } }
      if (I.kind === 'balance') { fx = 40; fy = 380; fw = 480; }
      var yEnd = feedback(fx, fy + 20, fw);
      if (sim.get('hint') && !(st.fb || []).length) { var tips = I.kind === 'balance' ? ['Write every digit on the display.', 'Zeros at the end count: they were measured.'] : ['1. Find what one small mark is worth.', '2. Write the digits you are sure of.', '3. Estimate ONE more digit between the marks.', I.kind === 'tube' ? '4. Read the bottom of the curve.' : '', I.inv ? '5. A buret counts downward.' : '']; D.text(ctx, 'Reading tips', fx, fy + 20, { size: 13.5, bold: true }); tips.filter(function (t) { return t; }).forEach(function (t, k) { D.text(ctx, t, fx, fy + 44 + k * 21, { size: 13 }); }); }
    }
  });
})();
