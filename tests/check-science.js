// Checks that the engine reproduces known science. Needs only Node:  node tests/check-science.js
// Each check prints PASS or FAIL. Add a check like these for every new sim that has a known law behind it.
const SK = require('../engine/simkit.js');
const KT = 2258;
let failed = 0;
function check(name, got, want, tolPct) {
  const off = 100 * Math.abs(got - want) / Math.abs(want), ok = off <= tolPct;
  if (!ok) failed++;
  console.log((ok ? 'PASS  ' : 'FAIL  ') + name + ': got ' + got.toPrecision(4) + ', expected ' + want.toPrecision(4) + ' (' + off.toFixed(1) + '% off, limit ' + tolPct + '%)');
}

// 1. Ideal gas: pressure from wall hits equals N kT / area.
for (const [N, W, T] of [[200, 350, 300], [400, 140, 600], [50, 700, 100]]) {
  const e = new SK.Particles({ box: { x0: 0, y0: 0, x1: W, y1: 360 }, seed: 11 });
  e.defineSpecies('g', { mass: 28, radius: 3 }); e.add('g', N, KT * T);
  for (let i = 0; i < 240 * 40; i++) { e.step(1 / 240); e.thermostat(KT * T, 1 / 240, 0.3); }
  check(`ideal gas pressure, N=${N} W=${W} T=${T}`, e.pressure(20), N * KT * T / e.area(), 4);
}

// 2. Free piston: the volume settles where inside pressure balances the outside push (Charles's law).
for (const T of [200, 400]) {
  const N = 200, target = 350 * T / 300, F = N * KT * 300 / 350;      // outside push fixed; volume should scale with T
  const e = new SK.Particles({ box: { x0: 0, y0: 0, x1: 300, y1: 360 }, seed: 5 });
  e.defineSpecies('g', { mass: 28, radius: 3 }); e.add('g', N, KT * T);
  Object.assign(e.piston, { mode: 'free', mass: 60 * 28, force: F, min: 50, max: 2000 });
  let s = 0, n = 0;
  for (let i = 0; i < 240 * 40; i++) { e.piston.damping = 0.6 * Math.sqrt(F / e.width() * e.piston.mass); e.step(1 / 240); e.thermostat(KT * T, 1 / 240, 0.3); if (i > 240 * 15) { s += e.width(); n++; } }
  check(`free piston volume at T=${T}`, s / n, target, 4);
}

// 3. Collision energies: share of collisions with head-on energy above E is exp(-E/kT) (the Arrhenius factor).
{
  const T = 300; let n = 0, above = 0;
  for (const seed of [1, 2]) {
    const e = new SK.Particles({ box: { x0: 0, y0: 0, x1: 720, y1: 380 }, seed, collide: true });
    e.defineSpecies('a', { mass: 30, radius: 6 }); e.add('a', 160, KT * T);
    e.onPair = (a, b, info) => { if (info.fresh) { n++; if (info.energy >= 2 * KT * T) above++; } return false; };
    for (let i = 0; i < 240 * 60; i++) { e.step(1 / 240); e.thermostat(KT * T, 1 / 240, 0.3); }
  }
  check('share of collisions above 2 kT', above / n, Math.exp(-2), 6);
}

// 4. Equilibrium: N2O4 <=> 2 NO2 settles at the Kc the model is given, at two volumes and two temperatures.
{
  const AREA_PER_L = 180 * 340, DOTS = 4, RM = 3.5;
  const Kc = T => 4.63e-3 * (298 / T) * Math.exp(-57200 / 8.314 * (1 / T - 1 / 298));
  const kSplit = T => Kc(T) * 1000 * DOTS * 2 * RM * Math.sqrt(Math.PI * KT * T / 46) / AREA_PER_L;
  for (const [T, V] of [[298, 2], [298, 1], [340, 2]]) {
    const e = new SK.Particles({ box: { x0: 0, y0: 0, x1: V * 180, y1: 340 }, seed: 5, collide: true, pointWalls: true });
    e.defineSpecies('D', { mass: 92, radius: 5 }); e.defineSpecies('M', { mass: 46, radius: RM });
    e.add('D', Math.round(0.030 * 1000 * V * DOTS), KT * T);
    e.onPair = (a, b, info) => { if (a.type === 'M' && b.type === 'M' && info.fresh) { a.x = (a.x + b.x) / 2; a.y = (a.y + b.y) / 2; a.vx = (a.vx + b.vx) / 2; a.vy = (a.vy + b.vy) / 2; e.setType(a, 'D'); b.dead = true; } return true; };
    const dt = 1 / 240, secs = 120, sd = Math.sqrt(KT * T / 92); let sm = 0, sdd = 0, n = 0;
    for (let i = 0; i < 240 * secs; i++) {
      e.step(dt); e.thermostat(KT * T, dt, 0.3);
      const p = 1 - Math.exp(-kSplit(T) * dt), L = e.list, len = L.length;
      for (let j = 0; j < len; j++) { const a = L[j]; if (a.type !== 'D' || e.rand() >= p) continue;
        const k = sd * Math.hypot(SK.gauss(e.rand), SK.gauss(e.rand), SK.gauss(e.rand)), ang = e.rand() * 6.2832, cx = Math.cos(ang), cy = Math.sin(ang), vx = a.vx, vy = a.vy;
        e.setType(a, 'M'); e.addAt('M', a.x + cx * (RM + 0.3), a.y + cy * (RM + 0.3), vx + k * cx, vy + k * cy); a.x -= cx * (RM + 0.3); a.y -= cy * (RM + 0.3); a.vx = vx - k * cx; a.vy = vy - k * cy; }
      if (i > 240 * secs / 3) { sm += e.count('M'); sdd += e.count('D'); n++; }
    }
    const cM = sm / n / DOTS / 1000 / V, cD = sdd / n / DOTS / 1000 / V;
    check(`equilibrium Q at T=${T} V=${V}`, cM * cM / cD, Kc(T), 8);
  }
}

// 5. Effusion: time for half of a gas to leave through a hole scales with the square root of its molar mass (Graham's law).
{
  const N = 3000, T = 300, e = new SK.Particles({ box: { x0: 0, y0: 0, x1: 340, y1: 380 }, seed: 3, roughWalls: true });
  e.defineSpecies('A', { mass: 4.003, radius: 3 }); e.defineSpecies('B', { mass: 16.04, radius: 3 });
  e.add('A', N, KT * T); e.add('B', N, KT * T); e.hole = { y0: 160, y1: 220 };
  let hA = null, hB = null, t = 0;
  while ((hA === null || hB === null) && t < 400) { e.step(1 / 240); t += 1 / 240; if (hA === null && e.count('A') <= N / 2) hA = t; if (hB === null && e.count('B') <= N / 2) hB = t; }
  check('effusion half-time ratio, methane to helium', hB / hA, Math.sqrt(16.04 / 4.003), 8);
}

// 7. Acid-base solver against standard worked answers (25 degrees C).
{
  const A = SK.acidBase, Kb = 1.8e-5, KaNH4 = 1e-14 / Kb, P = [7.5e-3, 6.2e-8, 4.8e-13];
  check('pH of 0.10 M acetic acid', A(0, [{ C: 0.1, Ka: [1.8e-5], z0: 0 }]).pH, 2.875, 0.3);
  check('pH of 0.10 M ammonia', A(0, [{ C: 0.1, Ka: [KaNH4], z0: 1 }]).pH, 11.125, 0.3);
  check('pH of 0.10 M sodium acetate', A(0.1, [{ C: 0.1, Ka: [1.8e-5], z0: 0 }]).pH, 8.87, 0.3);
  check('pH of 0.10 M ammonium chloride', A(-0.1, [{ C: 0.1, Ka: [KaNH4], z0: 1 }]).pH, 5.13, 0.3);
  check('pH of 0.010 M hydrochloric acid', A(-0.01, []).pH, 2.0, 0.1);
  check('pH of pure water', A(0, []).pH, 7.0, 0.01);
  check('pH of 1.0e-8 M hydrochloric acid (water matters)', A(-1e-8, []).pH, 6.978, 0.1);
  check('buffer, equal acetic acid and acetate', A(0.1, [{ C: 0.2, Ka: [1.8e-5], z0: 0 }]).pH, 4.745, 0.2);
  check('pH of 0.10 M phosphoric acid', A(0, [{ C: 0.1, Ka: P, z0: 0 }]).pH, 1.62, 0.5);
  check('pH of 0.10 M sodium dihydrogen phosphate', A(0.1, [{ C: 0.1, Ka: P, z0: 0 }]).pH, 4.68, 0.5);
}

// 8. Hydrogen spectrum: Balmer and Lyman lines from the Rydberg energy.
{
  const h = 6.626e-34, c = 2.998e8, RH = 2.179e-18, nm = (hi, lo) => 1e9 * h * c / (RH * (1 / (lo * lo) - 1 / (hi * hi)));
  check('hydrogen 3 to 2 line (nm)', nm(3, 2), 656.3, 0.1); check('hydrogen 4 to 2 line (nm)', nm(4, 2), 486.1, 0.1); check('hydrogen 2 to 1 line (nm)', nm(2, 1), 121.6, 0.1);
}

// 6. Number formatting.
{
  const cases = [[SK.fmt(99.83, 3), '99.8'], [SK.fmt(100, 3), '100'], [SK.fmt(0.004631, 3), '0.00463'], [SK.fmt(1234567, 3), '1.23\u00D710\u2076'], [SK.fixed(-0.004, 2), '0.00']];
  for (const [got, want] of cases) { const ok = got === want; if (!ok) failed++; console.log((ok ? 'PASS  ' : 'FAIL  ') + 'format ' + want + (ok ? '' : ' (got ' + got + ')')); }
}
console.log(failed ? `\n${failed} check(s) FAILED` : '\nAll science checks passed');
process.exit(failed ? 1 : 0);
