/* SimKit 1.0: a small shared engine for classroom science simulations.
   Original work. Runs fully offline: no libraries, no fonts, no network.
   Parts: helpers, Particles (2-D moving-particle model), Graph, and create() which builds the page. */
(function (root) {
  'use strict';
  var SimKit = { version: '1.0' };

  /* ------------------------------------------------------------------ helpers */
  SimKit.clamp = function (x, a, b) { return x < a ? a : (x > b ? b : x); };
  SimKit.lerp = function (a, b, t) { return a + (b - a) * t; };

  // Repeatable random numbers (so a sim can be re-run the same way when a seed is given).
  SimKit.rng = function (seed) {
    var s = (seed === undefined || seed === null) ? (Math.random() * 4294967296) >>> 0 : seed >>> 0;
    return function () {
      s = (s + 0x6D2B79F5) >>> 0;
      var t = s;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  };
  // Normal (bell-curve) random number, mean 0, standard deviation 1.
  SimKit.gauss = function (rand) {
    var u = 0, v = 0;
    while (u === 0) u = rand();
    v = rand();
    return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
  };

  var SUP = { '-': '⁻', '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴', '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹' };
  // Format a number to a given count of significant figures, the way a chemist would write it.
  SimKit.fmt = function (x, sig) {
    if (x === null || x === undefined || !isFinite(x)) return '—';
    sig = sig || 3;
    if (x === 0) return '0';
    var ax = Math.abs(x);
    if (ax >= 1e6 || ax < 1e-3) {
      var parts = x.toExponential(sig - 1).split('e');
      var ex = String(parseInt(parts[1], 10)).split('').map(function (c) { return SUP[c] || c; }).join('');
      return parts[0].replace('-', '−') + '×10' + ex;
    }
    var rounded = Number(x.toPrecision(sig));
    var dec = Math.max(0, sig - 1 - Math.floor(Math.log10(Math.abs(rounded))));
    return rounded.toFixed(dec).replace('-', '−');
  };
  // Fixed number of decimal places with a proper minus sign.
  SimKit.fixed = function (x, dec) {
    if (x === null || x === undefined || !isFinite(x)) return '—';
    var s = x.toFixed(dec);
    if (Number(s) === 0) s = (0).toFixed(dec);
    return s.replace('-', '−');
  };

  // Pleasant axis tick values between lo and hi.
  SimKit.niceTicks = function (lo, hi, n) {
    n = n || 5;
    if (!(hi > lo)) { hi = lo + 1; }
    var span = hi - lo, raw = span / n, mag = Math.pow(10, Math.floor(Math.log10(raw))), f = raw / mag;
    var step = (f < 1.5 ? 1 : f < 3 ? 2 : f < 7 ? 5 : 10) * mag;
    var t0 = Math.ceil(lo / step - 1e-9) * step, out = [];
    for (var t = t0; t <= hi + step * 1e-9; t += step) out.push(Math.abs(t) < step * 1e-9 ? 0 : t);
    return { ticks: out, step: step };
  };
  function tickLabel(t, step) {
    var at = Math.abs(t);
    if (at !== 0 && (at >= 1e6 || at < 1e-3)) return SimKit.fmt(t, 2);
    var dec = Math.max(0, -Math.floor(Math.log10(step) + 1e-9));
    return SimKit.fixed(t, Math.min(dec, 6));
  }

  // Least-squares straight line through [x,y] points.
  // Exact pH of any mixture of acids, bases and salts in water, from the charge balance. No shortcut formulas.
  //   strong: net concentration of charge from ions that never react with water (mol/L).
  //           For example Na+ counts +1 per mole and Cl- counts -1 per mole.
  //   weak:   list of acid families, each {C: total mol/L, Ka: [Ka1, Ka2, ...], z0: charge of the fully protonated form}.
  //           Acetic acid: {C, Ka:[1.8e-5], z0:0}.  Ammonia/ammonium: {C, Ka:[5.6e-10], z0:1}.
  //   Returns {pH, H, OH, weak: [fractions of each form, most protonated first]}.
  SimKit.acidBase = function (strong, weak, Kw) {
    Kw = Kw || 1.0e-14; weak = weak || [];
    function forms(w, H) {
      var n = w.Ka.length, t = [1], sum = 1, j;
      for (j = 1; j <= n; j++) { t.push(t[j - 1] * w.Ka[j - 1] / H); sum += t[j]; }
      return t.map(function (x) { return x / sum; });
    }
    function net(H) {
      var q = H - Kw / H + strong, i, j;
      for (i = 0; i < weak.length; i++) { var a = forms(weak[i], H); for (j = 0; j < a.length; j++) q += weak[i].C * a[j] * ((weak[i].z0 || 0) - j); }
      return q;
    }
    var lo = -16, hi = 2;                             // log10 of [H+]; net charge rises steadily with [H+]
    for (var k = 0; k < 70; k++) { var mid = (lo + hi) / 2; if (net(Math.pow(10, mid)) > 0) hi = mid; else lo = mid; }
    var H = Math.pow(10, (lo + hi) / 2);
    return { pH: -(lo + hi) / 2, H: H, OH: Kw / H, weak: weak.map(function (w) { return forms(w, H); }) };
  };

  SimKit.linearFit = function (pts) {
    var n = pts.length; if (n < 2) return null;
    var sx = 0, sy = 0, sxx = 0, sxy = 0, syy = 0, i;
    for (i = 0; i < n; i++) { sx += pts[i][0]; sy += pts[i][1]; sxx += pts[i][0] * pts[i][0]; sxy += pts[i][0] * pts[i][1]; syy += pts[i][1] * pts[i][1]; }
    var d = n * sxx - sx * sx; if (Math.abs(d) < 1e-12) return null;
    var m = (n * sxy - sx * sy) / d, b = (sy - m * sx) / n;
    var sst = syy - sy * sy / n, sse = 0;
    for (i = 0; i < n; i++) { var e = pts[i][1] - (m * pts[i][0] + b); sse += e * e; }
    return { slope: m, intercept: b, r2: sst > 0 ? 1 - sse / sst : 1 };
  };

  // Color-blind-safe palette (Okabe and Ito), plus neutrals.
  SimKit.colors = {
    blue: '#0072B2', orange: '#E69F00', green: '#009E73', red: '#D55E00', purple: '#CC79A7',
    sky: '#56B4E9', yellow: '#F0E442', black: '#16202b', grey: '#7b8794', brown: '#8a4b14'
  };

  /* ------------------------------------------------------------------ Particles
     A 2-D box of moving discs. Everything that happens (pressure, mixing, reactions) comes from
     the particles themselves, not from a formula.
     Units inside the engine: position in stage units, time in seconds, mass in any unit you like.
     "kT" is the average kinetic energy per particle (in 2-D, mean of 1/2 m v^2 equals kT). */
  function Particles(opts) {
    opts = opts || {};
    this.box = { x0: 0, y0: 0, x1: 100, y1: 100 };
    if (opts.box) { for (var k in opts.box) this.box[k] = opts.box[k]; }
    this.rand = opts.rand || SimKit.rng(opts.seed);
    this.collide = !!opts.collide;      // true: particles bounce off each other. false: ideal point particles.
    this.pointWalls = !!opts.pointWalls; // true: particle centers reach the walls (keeps the usable area exact)
    this.species = {};
    this.list = [];
    this.onPair = null;                 // function(a, b, info) -> true if the sim handled the collision itself
    this.piston = { mode: 'fixed', u: 0, target: null, maxSpeed: 400, mass: 1, force: 0, damping: 0, min: 10, max: 1e9, atStop: 0 };
    this._bins = []; this._binImp = 0; this._binLdt = 0; this._binT = 0; this.binDur = 0.1; this.maxBins = 200;
    this.pairHits = 0;                  // running count of particle-particle collisions
    this.roughWalls = !!opts.roughWalls; // true: particles leave a wall in a random direction (same speed), like a real rough wall
    this.hole = null;                   // {y0, y1}: a gap in the right-hand wall. Particles that reach it leave the box.
    this.onEscape = null;               // function(p) called for each particle that leaves through the hole
    this.time = 0;
    this._nextId = 1;
  }
  Particles.prototype.defineSpecies = function (name, def) {
    this.species[name] = { name: name, mass: def.mass || 1, radius: def.radius || 3, color: def.color || SimKit.colors.blue, label: def.label || name };
    return this;
  };
  Particles.prototype.width = function () { return this.box.x1 - this.box.x0; };
  Particles.prototype.height = function () { return this.box.y1 - this.box.y0; };
  Particles.prototype.area = function () { return this.width() * this.height(); };
  Particles.prototype.count = function (type) {
    if (!type) return this.list.length;
    var c = 0; for (var i = 0; i < this.list.length; i++) if (this.list[i].type === type) c++;
    return c;
  };
  // Add particles with thermal (Maxwell-Boltzmann) velocities for energy kT. region is optional {x0,y0,x1,y1}.
  Particles.prototype.add = function (type, count, kT, region) {
    var sp = this.species[type]; if (!sp) throw new Error('Unknown species: ' + type);
    var b = region || this.box, out = [];
    for (var i = 0; i < count; i++) {
      var r = (this.collide && !this.pointWalls) ? sp.radius : 0, s = Math.sqrt(kT / sp.mass);
      var w = Math.max(0, b.x1 - b.x0 - 2 * r), h = Math.max(0, b.y1 - b.y0 - 2 * r);
      var p = {
        id: this._nextId++, type: type, m: sp.mass, r: sp.radius, color: sp.color,
        x: b.x0 + r + this.rand() * w, y: b.y0 + r + this.rand() * h,
        vx: s * SimKit.gauss(this.rand), vy: s * SimKit.gauss(this.rand), dead: false, age: 0
      };
      this.list.push(p); out.push(p);
    }
    return out;
  };
  // Add one particle with an exact position and velocity.
  Particles.prototype.addAt = function (type, x, y, vx, vy) {
    var sp = this.species[type]; if (!sp) throw new Error('Unknown species: ' + type);
    var p = { id: this._nextId++, type: type, m: sp.mass, r: sp.radius, color: sp.color, x: x, y: y, vx: vx, vy: vy, dead: false, age: 0 };
    this.list.push(p); return p;
  };
  // Remove up to count particles of a type (chosen at random). Returns how many were removed.
  Particles.prototype.remove = function (type, count) {
    var idx = [], i;
    for (i = 0; i < this.list.length; i++) if (!type || this.list[i].type === type) idx.push(i);
    var n = Math.min(count, idx.length);
    for (i = 0; i < n; i++) {
      var j = i + Math.floor(this.rand() * (idx.length - i)), t = idx[i]; idx[i] = idx[j]; idx[j] = t;
      this.list[idx[i]].dead = true;
    }
    this._sweep(); return n;
  };
  Particles.prototype.clear = function () { this.list.length = 0; };
  // Change a particle into another species (keeps position; keeps velocity).
  Particles.prototype.setType = function (p, type) {
    var sp = this.species[type]; p.type = type; p.m = sp.mass; p.r = sp.radius; p.color = sp.color; p.age = 0;
  };
  Particles.prototype._sweep = function () {
    var L = this.list, w = 0;
    for (var i = 0; i < L.length; i++) if (!L[i].dead) L[w++] = L[i];
    L.length = w;
  };
  // Average kinetic energy per particle (this is kT for the 2-D model). Optional species filter.
  Particles.prototype.kineticKT = function (type) {
    var s = 0, n = 0, L = this.list;
    for (var i = 0; i < L.length; i++) { var p = L[i]; if (type && p.type !== type) continue; s += 0.5 * p.m * (p.vx * p.vx + p.vy * p.vy); n++; }
    return n ? s / n : 0;
  };
  // Gently steer the particle energies toward kT (like walls held at a set temperature).
  // tau is how many seconds the steering takes. tau = 0 sets it at once.
  Particles.prototype.thermostat = function (kT, dt, tau) {
    var L = this.list, n = L.length, sx = 0, sy = 0, i;
    if (!n) return;
    for (i = 0; i < n; i++) { sx += L[i].m * L[i].vx * L[i].vx; sy += L[i].m * L[i].vy * L[i].vy; }
    sx /= n; sy /= n;                      // each equals kT at equilibrium
    var f = tau > 0 ? Math.min(1, dt / tau) : 1;
    var lx = sx > 0 ? Math.sqrt(Math.max(0, 1 + f * (kT / sx - 1))) : 1;
    var ly = sy > 0 ? Math.sqrt(Math.max(0, 1 + f * (kT / sy - 1))) : 1;
    for (i = 0; i < n; i++) { L[i].vx *= lx; L[i].vy *= ly; }
  };
  // Give every particle a fresh thermal velocity for energy kT.
  Particles.prototype.rethermalize = function (kT) {
    for (var i = 0; i < this.list.length; i++) {
      var p = this.list[i], s = Math.sqrt(kT / p.m);
      p.vx = s * SimKit.gauss(this.rand); p.vy = s * SimKit.gauss(this.rand);
    }
  };
  // Pressure on the three fixed walls, averaged over the last `window` seconds.
  // (2-D pressure: push per unit length of wall. For an ideal gas this equals N kT / area.)
  Particles.prototype.pressure = function (window) {
    var need = Math.max(1, Math.round((window || 2) / this.binDur)), imp = 0, ldt = 0;
    for (var i = this._bins.length - 1, c = 0; i >= 0 && c < need; i--, c++) { imp += this._bins[i][0]; ldt += this._bins[i][1]; }
    return ldt > 0 ? imp / ldt : 0;
  };
  Particles.prototype.resetPressure = function () { this._bins.length = 0; this._binImp = 0; this._binLdt = 0; this._binT = 0; };
  Particles.prototype.speeds = function (type) {
    var out = [], L = this.list;
    for (var i = 0; i < L.length; i++) if (!type || L[i].type === type) out.push(Math.sqrt(L[i].vx * L[i].vx + L[i].vy * L[i].vy));
    return out;
  };

  Particles.prototype.step = function (dt) {
    var b = this.box, P = this.piston, L = this.list, n = L.length, i, p, wr, lim, imp = 0, holeUsed = false;
    this.time += dt; this._dt = dt;
    // --- piston (the right-hand wall) ---
    P.atStop = 0;
    if (P.mode === 'free') {
      P.u += (-P.force - P.damping * P.u) / P.mass * dt;
      b.x1 += P.u * dt;
      if (b.x1 > b.x0 + P.max) { b.x1 = b.x0 + P.max; if (P.u > 0) P.u = 0; P.atStop = 1; }
      if (b.x1 < b.x0 + P.min) { b.x1 = b.x0 + P.min; if (P.u < 0) P.u = 0; P.atStop = -1; }
    } else if (P.target !== null && P.target !== undefined) {
      var want = SimKit.clamp(P.target, b.x0 + P.min, b.x0 + P.max), dx = want - b.x1, mx = P.maxSpeed * dt;
      if (Math.abs(dx) <= mx) { P.u = dx / dt; b.x1 = want; } else { P.u = (dx > 0 ? 1 : -1) * P.maxSpeed; b.x1 += P.u * dt; }
    } else { P.u = 0; }
    // --- move particles and bounce them off the walls ---
    for (i = 0; i < n; i++) {
      p = L[i]; p.age += dt;
      p.x += p.vx * dt; p.y += p.vy * dt;
      wr = (this.collide && !this.pointWalls) ? p.r : 0;
      if (this.roughWalls) {
        var sp = Math.sqrt(p.vx * p.vx + p.vy * p.vy), sn, cs2, vin;
        lim = b.y0 + wr; if (p.y < lim && p.vy < 0) { vin = -p.vy; sn = 2 * this.rand() - 1; cs2 = Math.sqrt(1 - sn * sn); p.vy = sp * cs2; p.vx = sp * sn; p.y = lim; imp += p.m * (vin + p.vy); }
        lim = b.y1 - wr; if (p.y > lim && p.vy > 0) { vin = p.vy; sn = 2 * this.rand() - 1; cs2 = Math.sqrt(1 - sn * sn); p.vy = -sp * cs2; p.vx = sp * sn; p.y = lim; imp += p.m * (vin - p.vy); }
        lim = b.x0 + wr; if (p.x < lim && p.vx < 0) { vin = -p.vx; sn = 2 * this.rand() - 1; cs2 = Math.sqrt(1 - sn * sn); p.vx = sp * cs2; p.vy = sp * sn; p.x = lim; imp += p.m * (vin + p.vx); }
        lim = b.x1 - wr;
        if (p.x > lim && p.vx > 0 && !(this.hole && p.y >= this.hole.y0 && p.y <= this.hole.y1) && P.mode !== 'free' && P.u === 0) { sn = 2 * this.rand() - 1; cs2 = Math.sqrt(1 - sn * sn); p.vx = -sp * cs2; p.vy = sp * sn; p.x = lim; }
      } else {
        lim = b.y0 + wr; if (p.y < lim) { p.y = 2 * lim - p.y; if (p.vy < 0) { imp += 2 * p.m * -p.vy; p.vy = -p.vy; } }
        lim = b.y1 - wr; if (p.y > lim) { p.y = 2 * lim - p.y; if (p.vy > 0) { imp += 2 * p.m * p.vy; p.vy = -p.vy; } }
        lim = b.x0 + wr; if (p.x < lim) { p.x = 2 * lim - p.x; if (p.vx < 0) { imp += 2 * p.m * -p.vx; p.vx = -p.vx; } }
      }
      lim = b.x1 - wr;
      if (p.x > lim && this.hole && p.y >= this.hole.y0 && p.y <= this.hole.y1) { p.dead = true; holeUsed = true; if (this.onEscape) this.onEscape(p); continue; }
      if (p.x > lim) {
        if (p.vx > P.u) {
          if (P.mode === 'free') {            // elastic bounce off a piston that can itself move
            var M = P.mass, v = p.vx, u = P.u;
            p.vx = ((p.m - M) * v + 2 * M * u) / (p.m + M);
            P.u = ((M - p.m) * u + 2 * p.m * v) / (p.m + M);
          } else { p.vx = 2 * P.u - p.vx; }   // bounce off a wall moving at speed u
        }
        p.x = Math.min(lim, 2 * lim - p.x);
      }
      // keep inside even if the box is very small
      if (p.y < b.y0 + wr) p.y = b.y0 + wr; if (p.y > b.y1 - wr) p.y = b.y1 - wr;
      if (p.x < b.x0 + wr) p.x = Math.min(b.x0 + wr, b.x1 - wr);
    }
    if (holeUsed) { this._sweep(); n = L.length; }
    // --- particle-particle collisions ---
    if (this.collide && n > 1) this._pairs();
    // --- pressure bookkeeping ---
    this._binImp += imp; this._binLdt += (2 * (b.x1 - b.x0) + (b.y1 - b.y0)) * dt; this._binT += dt;
    if (this._binT >= this.binDur - 1e-9) {
      this._bins.push([this._binImp, this._binLdt]); if (this._bins.length > this.maxBins) this._bins.shift();
      this._binImp = 0; this._binLdt = 0; this._binT = 0;
    }
  };

  Particles.prototype._pairs = function () {
    var L = this.list, n = L.length, b = this.box, i, j, rmax = 0;
    for (i = 0; i < n; i++) if (L[i].r > rmax) rmax = L[i].r;
    var cs = Math.max(2 * rmax, 8), cols = Math.max(1, Math.ceil((b.x1 - b.x0) / cs)), rows = Math.max(1, Math.ceil((b.y1 - b.y0) / cs));
    var grid = this._grid || (this._grid = {}), key, keys = [];
    for (key in grid) grid[key].length = 0;
    for (i = 0; i < n; i++) {
      var p = L[i];
      var cx = SimKit.clamp(Math.floor((p.x - b.x0) / cs), 0, cols - 1), cy = SimKit.clamp(Math.floor((p.y - b.y0) / cs), 0, rows - 1);
      p._cx = cx; p._cy = cy; key = cx + cy * 4096;
      (grid[key] || (grid[key] = [])).push(i);
    }
    var added = null;
    for (i = 0; i < n; i++) {
      var a = L[i]; if (a.dead) continue;
      for (var oy = -1; oy <= 1; oy++) for (var ox = -1; ox <= 1; ox++) {
        var cell = grid[(a._cx + ox) + (a._cy + oy) * 4096]; if (!cell) continue;
        for (var c = 0; c < cell.length; c++) {
          j = cell[c]; if (j <= i) continue;
          var q = L[j]; if (q.dead || a.dead) continue;
          var dx = q.x - a.x, dy = q.y - a.y, rs = a.r + q.r, d2 = dx * dx + dy * dy;
          if (d2 >= rs * rs) continue;
          var d = Math.sqrt(d2), nx, ny;
          if (d > 1e-9) { nx = dx / d; ny = dy / d; } else { nx = 1; ny = 0; d = 0; }
          var rvx = q.vx - a.vx, rvy = q.vy - a.vy;
          var vn = rvx * nx + rvy * ny;                        // negative when approaching
          if (vn >= 0) continue;
          // Wind back to the moment the two first touched, so the direction and energy of the hit are exact.
          var v2 = rvx * rvx + rvy * rvy, dv = dx * rvx + dy * rvy, disc = dv * dv - v2 * (d2 - rs * rs);
          var tau = v2 > 0 && disc > 0 ? (dv + Math.sqrt(disc)) / v2 : 0, fresh = tau <= this._dt * 1.0001;
          if (fresh && tau > 0) {
            var cxn = dx - rvx * tau, cyn = dy - rvy * tau, cl = Math.sqrt(cxn * cxn + cyn * cyn);
            if (cl > 1e-9) { nx = cxn / cl; ny = cyn / cl; vn = rvx * nx + rvy * ny; if (vn >= 0) continue; }
          }
          var mu = a.m * q.m / (a.m + q.m);
          this.pairHits++;
          var handled = false;
          if (this.onPair) {
            // energy: kinetic energy of the head-on part of the collision (the part that can break bonds)
            // fresh: true when the two were apart one step ago (a real new collision, not two particles created on top of each other)
            handled = this.onPair(a, q, { nx: nx, ny: ny, energy: 0.5 * mu * vn * vn, fresh: fresh, engine: this }) === true;
          }
          if (!handled && !a.dead && !q.dead) {
            var J = -2 * mu * vn;
            a.vx -= J / a.m * nx; a.vy -= J / a.m * ny; q.vx += J / q.m * nx; q.vy += J / q.m * ny;
            var over = rs - d, fa = q.m / (a.m + q.m);
            a.x -= nx * over * fa; a.y -= ny * over * fa; q.x += nx * over * (1 - fa); q.y += ny * over * (1 - fa);
          }
        }
      }
    }
    this._sweep();
  };

  // Draw every particle. opts.highlight is a particle to ring; opts.scale enlarges the dots.
  Particles.prototype.draw = function (ctx, opts) {
    opts = opts || {};
    var L = this.list, byColor = {}, i, p;
    for (i = 0; i < L.length; i++) { p = L[i]; (byColor[p.color] || (byColor[p.color] = [])).push(p); }
    for (var col in byColor) {
      ctx.fillStyle = col; ctx.beginPath();
      var arr = byColor[col];
      for (i = 0; i < arr.length; i++) { p = arr[i]; ctx.moveTo(p.x + p.r, p.y); ctx.arc(p.x, p.y, p.r * (opts.scale || 1), 0, 6.2832); }
      ctx.fill();
    }
    if (opts.outline) {
      ctx.strokeStyle = 'rgba(0,0,0,.35)'; ctx.lineWidth = 0.75; ctx.beginPath();
      for (i = 0; i < L.length; i++) { p = L[i]; ctx.moveTo(p.x + p.r, p.y); ctx.arc(p.x, p.y, p.r, 0, 6.2832); }
      ctx.stroke();
    }
  };
  SimKit.Particles = Particles;

  // Theoretical speed distribution for the 2-D model: fraction of particles per unit speed at speed v.
  SimKit.speedDist2D = function (v, m, kT) { return (m * v / kT) * Math.exp(-m * v * v / (2 * kT)); };

  /* ------------------------------------------------------------------ Graph */
  function Graph(def, mount) {
    var self = this;
    this.def = def; this.series = {}; this.order = [];
    this.xLabel = def.xLabel || ''; this.yLabel = def.yLabel || ''; this.dirty = true;
    this.fitOn = !!def.fitOn; this.fitInfo = null;
    (def.series || []).forEach(function (s) {
      self.series[s.id] = { id: s.id, label: s.label || s.id, color: s.color || SimKit.colors.blue, style: s.style || 'line', pts: [], max: s.max || 4000, hidden: false };
      self.order.push(s.id);
    });
    if (!mount) return;                      // headless use (tests)
    var card = document.createElement('div'); card.className = 'sk-card sk-graph';
    this.card = card;
    this.titleEl = document.createElement('h2'); this.titleEl.textContent = def.title || ''; card.appendChild(this.titleEl);
    this.legendEl = document.createElement('div'); this.legendEl.className = 'sk-legend'; card.appendChild(this.legendEl);
    this.canvas = document.createElement('canvas'); this.canvas.setAttribute('role', 'img');
    this.canvas.setAttribute('aria-label', (def.title || 'Graph'));
    this.cssH = def.height || 230; this.canvas.style.height = this.cssH + 'px'; card.appendChild(this.canvas);
    var tools = document.createElement('div'); tools.className = 'sk-gtools'; card.appendChild(tools);
    if (def.fit) {
      var lab = document.createElement('label'), cb = document.createElement('input'); cb.type = 'checkbox'; cb.checked = this.fitOn;
      cb.addEventListener('change', function () { self.fitOn = cb.checked; self.dirty = true; });
      lab.appendChild(cb); lab.appendChild(document.createTextNode(' Best-fit line')); tools.appendChild(lab);
      this.fitEl = document.createElement('span'); this.fitEl.className = 'sk-fit'; tools.appendChild(this.fitEl);
    }
    this._legend();
    mount.appendChild(card);
  }
  Graph.prototype._legend = function () {
    if (!this.legendEl) return;
    var self = this; this.legendEl.textContent = '';
    if (this.def.legend === false) return;
    this.order.forEach(function (id) {
      var s = self.series[id]; if (s.hidden) return;
      var sp = document.createElement('span'), sw = document.createElement('i'); sw.style.background = s.color;
      if (s.style === 'points') { sw.style.width = '9px'; sw.style.height = '9px'; sw.style.borderRadius = '50%'; }
      sp.appendChild(sw); sp.appendChild(document.createTextNode(s.label)); self.legendEl.appendChild(sp);
    });
  };
  Graph.prototype.add = function (id, x, y) {
    var s = this.series[id]; if (!s || !isFinite(x) || !isFinite(y)) return;
    s.pts.push([x, y]);
    if (this.def.window) { var cut = x - this.def.window, d = 0; while (d < s.pts.length && s.pts[d][0] < cut) d++; if (d > 20) s.pts.splice(0, d); }
    if (s.pts.length > s.max) { var keep = []; for (var i = 0; i < s.pts.length; i += 2) keep.push(s.pts[i]); s.pts = keep; }
    this.dirty = true;
  };
  Graph.prototype.set = function (id, pts) { var s = this.series[id]; if (s) { s.pts = pts; this.dirty = true; } };
  Graph.prototype.clear = function (id) {
    if (id) { if (this.series[id]) this.series[id].pts = []; } else { for (var k in this.series) this.series[k].pts = []; }
    this.dirty = true;
  };
  Graph.prototype.setLabels = function (o) {
    if (o.x !== undefined) this.xLabel = o.x; if (o.y !== undefined) this.yLabel = o.y;
    if (o.title !== undefined && this.titleEl) this.titleEl.textContent = o.title;
    this.dirty = true;
  };
  Graph.prototype.setSeries = function (id, o) {
    var s = this.series[id]; if (!s) return;
    if (o.label !== undefined) s.label = o.label; if (o.color !== undefined) s.color = o.color; if (o.hidden !== undefined) s.hidden = o.hidden;
    this._legend(); this.dirty = true;
  };
  // Vertical or horizontal marker lines: [{x: 5, label: 'Ea', color: '#D55E00'}] or [{y: 2}].
  Graph.prototype.setMarkers = function (list) { this.markers = list || []; this.dirty = true; };
  Graph.prototype.setRange = function (o) { for (var k in o) this.def[k] = o[k]; this.dirty = true; };
  Graph.prototype.range = function () {
    var d = this.def, x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity, any = false;
    for (var k in this.series) {
      var s = this.series[k]; if (s.hidden) continue;
      for (var i = 0; i < s.pts.length; i++) { var p = s.pts[i]; any = true; if (p[0] < x0) x0 = p[0]; if (p[0] > x1) x1 = p[0]; if (p[1] < y0) y0 = p[1]; if (p[1] > y1) y1 = p[1]; }
    }
    if (!any) { x0 = 0; x1 = 1; y0 = 0; y1 = 1; }
    if (d.zeroX !== false && x0 > 0) x0 = 0; if (d.zeroY !== false && y0 > 0) y0 = 0;
    if (d.zeroX !== false && x1 < 0) x1 = 0; if (d.zeroY !== false && y1 < 0) y1 = 0;
    if (x1 - x0 < 1e-12) { x1 = x0 + (Math.abs(x0) || 1) * 0.5; if (d.zeroX === false) x0 -= (Math.abs(x0) || 1) * 0.5; }
    if (y1 - y0 < 1e-12) { y1 = y0 + (Math.abs(y0) || 1) * 0.5; if (d.zeroY === false) y0 -= (Math.abs(y0) || 1) * 0.5; }
    var py = (y1 - y0) * 0.08, px = (x1 - x0) * 0.04;
    var r = { x0: d.zeroX !== false && x0 === 0 ? 0 : x0 - px, x1: x1 + px, y0: d.zeroY !== false && y0 === 0 ? 0 : y0 - py, y1: y1 + py };
    if (typeof d.xMin === 'number') r.x0 = d.xMin; if (typeof d.xMax === 'number') r.x1 = d.xMax;
    if (typeof d.yMin === 'number') r.y0 = d.yMin; if (typeof d.yMax === 'number') r.y1 = d.yMax;
    if (typeof d.yMaxAtLeast === 'number' && r.y1 < d.yMaxAtLeast) r.y1 = d.yMaxAtLeast;
    if (typeof d.xMaxAtLeast === 'number' && r.x1 < d.xMaxAtLeast) r.x1 = d.xMaxAtLeast;
    return r;
  };
  Graph.prototype.draw = function () {
    if (!this.canvas) return;
    var cv = this.canvas, dpr = root.devicePixelRatio || 1, W = cv.clientWidth || 300, H = this.cssH;
    if (cv.width !== Math.round(W * dpr) || cv.height !== Math.round(H * dpr)) { cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); }
    var ctx = cv.getContext('2d'); ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, W, H);
    var fs = Math.max(11, Math.round(parseFloat(getComputedStyle(document.body).fontSize) * 0.78));
    ctx.font = fs + 'px ' + (SimKit._font || getComputedStyle(document.body).fontFamily);
    var r = this.range(), tx = SimKit.niceTicks(r.x0, r.x1, Math.max(3, Math.floor(W / 90))), ty = SimKit.niceTicks(r.y0, r.y1, 5), i;
    var wl = 0; for (i = 0; i < ty.ticks.length; i++) wl = Math.max(wl, ctx.measureText(tickLabel(ty.ticks[i], ty.step)).width);
    var L = wl + fs + 16, R = 14, T = 8, B = fs * 2 + 16, pw = W - L - R, ph = H - T - B;
    function X(x) { return L + (x - r.x0) / (r.x1 - r.x0) * pw; }
    function Y(y) { return T + ph - (y - r.y0) / (r.y1 - r.y0) * ph; }
    ctx.lineWidth = 1; ctx.strokeStyle = '#e3e7ec'; ctx.fillStyle = '#51606f'; ctx.textBaseline = 'middle'; ctx.textAlign = 'right';
    for (i = 0; i < ty.ticks.length; i++) { var yy = Math.round(Y(ty.ticks[i])) + 0.5; ctx.beginPath(); ctx.moveTo(L, yy); ctx.lineTo(L + pw, yy); ctx.stroke(); ctx.fillText(tickLabel(ty.ticks[i], ty.step), L - 6, yy); }
    ctx.textAlign = 'center'; ctx.textBaseline = 'top';
    for (i = 0; i < tx.ticks.length; i++) { var xx = Math.round(X(tx.ticks[i])) + 0.5; ctx.beginPath(); ctx.moveTo(xx, T); ctx.lineTo(xx, T + ph); ctx.stroke(); ctx.fillText(tickLabel(tx.ticks[i], tx.step), xx, T + ph + 5); }
    ctx.strokeStyle = '#16202b'; ctx.lineWidth = 1.25; ctx.beginPath(); ctx.moveTo(L + 0.5, T); ctx.lineTo(L + 0.5, T + ph + 0.5); ctx.lineTo(L + pw, T + ph + 0.5); ctx.stroke();
    ctx.fillStyle = '#16202b'; ctx.fillText(this.xLabel, L + pw / 2, T + ph + fs + 10);
    ctx.save(); ctx.translate(fs * 0.6 + 2, T + ph / 2); ctx.rotate(-Math.PI / 2); ctx.textBaseline = 'middle'; ctx.fillText(this.yLabel, 0, 0); ctx.restore();
    ctx.save(); ctx.beginPath(); ctx.rect(L, T - 4, pw + 6, ph + 5); ctx.clip();
    for (var oi = 0; oi < this.order.length; oi++) {
      var s = this.series[this.order[oi]], pts = s.pts; if (s.hidden || !pts.length) continue;
      ctx.strokeStyle = s.color; ctx.fillStyle = s.color;
      if (s.style === 'points') {
        for (i = 0; i < pts.length; i++) { ctx.beginPath(); ctx.arc(X(pts[i][0]), Y(pts[i][1]), 4.5, 0, 6.2832); ctx.fill(); }
      } else if (s.style === 'bars') {
        var bw = pts.length > 1 ? Math.abs(X(pts[1][0]) - X(pts[0][0])) : 10; ctx.globalAlpha = 0.55;
        for (i = 0; i < pts.length; i++) { var y0 = Y(Math.max(0, r.y0)), y1 = Y(pts[i][1]); ctx.fillRect(X(pts[i][0]) - bw / 2 + 0.5, y1, Math.max(1, bw - 1), y0 - y1); }
        ctx.globalAlpha = 1;
      } else {
        ctx.lineWidth = 2.25; ctx.setLineDash(s.style === 'dashed' ? [6, 5] : []); ctx.beginPath();
        for (i = 0; i < pts.length; i++) { if (i) ctx.lineTo(X(pts[i][0]), Y(pts[i][1])); else ctx.moveTo(X(pts[i][0]), Y(pts[i][1])); }
        ctx.stroke(); ctx.setLineDash([]);
      }
    }
    var mk = this.markers || [];
    for (i = 0; i < mk.length; i++) {
      ctx.strokeStyle = mk[i].color || '#D55E00'; ctx.fillStyle = ctx.strokeStyle; ctx.lineWidth = 2; ctx.setLineDash([7, 4]); ctx.beginPath();
      if (mk[i].x !== undefined) { ctx.moveTo(X(mk[i].x), T); ctx.lineTo(X(mk[i].x), T + ph); } else { ctx.moveTo(L, Y(mk[i].y)); ctx.lineTo(L + pw, Y(mk[i].y)); }
      ctx.stroke(); ctx.setLineDash([]);
      if (mk[i].label) {
        ctx.textBaseline = 'top';
        if (mk[i].x !== undefined) { var right = X(mk[i].x) < L + pw * 0.7; ctx.textAlign = right ? 'left' : 'right'; ctx.fillText(mk[i].label, X(mk[i].x) + (right ? 5 : -5), T + 2); }
        else { ctx.textAlign = 'right'; ctx.textBaseline = 'bottom'; ctx.fillText(mk[i].label, L + pw - 4, Y(mk[i].y) - 3); }
      }
    }
    this.fitInfo = null;
    if (this.def.fit && this.fitOn) {
      var fsr = this.series[this.def.fit], fit = fsr ? SimKit.linearFit(fsr.pts) : null;
      if (fit) {
        this.fitInfo = fit; ctx.strokeStyle = '#16202b'; ctx.lineWidth = 1.5; ctx.setLineDash([5, 4]); ctx.beginPath();
        ctx.moveTo(X(r.x0), Y(fit.slope * r.x0 + fit.intercept)); ctx.lineTo(X(r.x1), Y(fit.slope * r.x1 + fit.intercept)); ctx.stroke(); ctx.setLineDash([]);
      }
    }
    ctx.restore();
    if (this.fitEl) {
      var f = this.fitInfo;
      if (!this.fitOn) this.fitEl.textContent = '';
      else if (!f) this.fitEl.textContent = 'Record at least 2 points.';
      else {
        var txt = 'y = ' + SimKit.fmt(f.slope, 3) + ' x ' + (f.intercept < 0 ? '− ' : '+ ') + SimKit.fmt(Math.abs(f.intercept), 3) + '   R² = ' + SimKit.fixed(f.r2, 4);
        if (this.def.showXIntercept && f.slope !== 0) txt += '   Line reaches y = 0 at x = ' + SimKit.fmt(-f.intercept / f.slope, 3);
        this.fitEl.textContent = txt;
      }
    }
    this.dirty = false;
  };
  SimKit.Graph = Graph;

  /* ------------------------------------------------------------------ small drawing helpers */
  SimKit.draw = {
    roundRect: function (ctx, x, y, w, h, r) {
      r = Math.min(r, Math.abs(w) / 2, Math.abs(h) / 2);
      ctx.beginPath(); ctx.moveTo(x + r, y); ctx.lineTo(x + w - r, y); ctx.quadraticCurveTo(x + w, y, x + w, y + r);
      ctx.lineTo(x + w, y + h - r); ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h); ctx.lineTo(x + r, y + h);
      ctx.quadraticCurveTo(x, y + h, x, y + h - r); ctx.lineTo(x, y + r); ctx.quadraticCurveTo(x, y, x + r, y); ctx.closePath();
    },
    arrow: function (ctx, x0, y0, x1, y1, head) {
      head = head || 8; var a = Math.atan2(y1 - y0, x1 - x0);
      ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x1 - head * Math.cos(a - 0.4), y1 - head * Math.sin(a - 0.4));
      ctx.lineTo(x1 - head * Math.cos(a + 0.4), y1 - head * Math.sin(a + 0.4)); ctx.closePath(); ctx.fill();
    },
    text: function (ctx, str, x, y, o) {
      o = o || {};
      var size = o.size || 14, font = function (z) { ctx.font = (o.bold ? '600 ' : '') + z + 'px ' + (SimKit._font || 'sans-serif'); };
      font(size);
      ctx.fillStyle = o.color || '#16202b'; ctx.textAlign = o.align || 'left'; ctx.textBaseline = o.baseline || 'alphabetic';
      // never let words run off the edge of the picture: shrink a little, then squeeze
      var W = SimKit._W || 800, al = o.align || 'left', room = al === 'center' ? 2 * Math.min(x, W - x) - 8 : al === 'right' || al === 'end' ? x - 4 : W - x - 4;
      var wd = ctx.measureText(String(str)).width;
      if (room > 30 && wd > room && x >= 0 && x <= W) { var z2 = Math.max(size * 0.75, size * room / wd); font(z2); ctx.fillText(str, x, y, room); }
      else ctx.fillText(str, x, y);
      if (SimKit._cap && ctx === SimKit._capCtx) SimKit._cap.push({ s: String(str), x: x, y: y, a: o.align || 'left' });
    },
    // A container lying on its side with a piston as the right-hand wall, plus a volume ruler along the top.
    // o: {x0, y0, y1, x1 (piston position), xMax (furthest piston position), stageW, wallColor,
    //     ruler: {perUnit (stage units per ruler unit), max, minor, major, labelEvery, unit}, fill}
    // Call it twice: cylinderBack() before drawing particles, cylinderFront() after.
    cylinderBack: function (ctx, o) {
      var i, r = o.ruler;
      if (r) {
        ctx.strokeStyle = '#51606f'; ctx.lineWidth = 1;
        var nt = Math.round(r.max / r.minor);
        for (i = 0; i <= nt; i++) {
          var val = i * r.minor, x = o.x0 + val * r.perUnit, big = Math.abs(val / r.major - Math.round(val / r.major)) < 1e-6;
          ctx.beginPath(); ctx.moveTo(x + 0.5, o.y0 - 8); ctx.lineTo(x + 0.5, o.y0 - (big ? 20 : 13)); ctx.stroke();
          if (Math.abs(val / r.labelEvery - Math.round(val / r.labelEvery)) < 1e-6) SimKit.draw.text(ctx, Number(val.toFixed(6)) + (i === nt ? ' ' + r.unit : ''), x, o.y0 - 26, { size: 14, align: 'center', color: '#51606f' });
        }
      }
      ctx.fillStyle = o.fill || '#ffffff'; ctx.fillRect(o.x0, o.y0, o.x1 - o.x0, o.y1 - o.y0);
    },
    cylinderFront: function (ctx, o) {
      var xe = o.xMax + 26, h = o.y1 - o.y0, mid = (o.y0 + o.y1) / 2, i;
      ctx.strokeStyle = o.wallColor || '#c9d1da'; ctx.lineWidth = 9; ctx.lineJoin = 'round';
      ctx.beginPath(); ctx.moveTo(xe, o.y0 - 4.5); ctx.lineTo(o.x0 - 4.5, o.y0 - 4.5); ctx.lineTo(o.x0 - 4.5, o.y1 + 4.5); ctx.lineTo(xe, o.y1 + 4.5); ctx.stroke();
      ctx.strokeStyle = '#16202b'; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.moveTo(xe, o.y0 - 9); ctx.lineTo(o.x0 - 9, o.y0 - 9); ctx.lineTo(o.x0 - 9, o.y1 + 9); ctx.lineTo(xe, o.y1 + 9); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(xe, o.y0); ctx.lineTo(o.x0, o.y0); ctx.lineTo(o.x0, o.y1); ctx.lineTo(xe, o.y1); ctx.stroke();
      ctx.fillStyle = '#8a95a3'; ctx.fillRect(o.x1 + 16, mid - 7, Math.max(0, (o.stageW || 800) - o.x1 - 16), 14);
      ctx.fillStyle = '#5f6b7a'; ctx.strokeStyle = '#16202b'; SimKit.draw.roundRect(ctx, o.x1, o.y0 + 1, 16, h - 2, 3); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#16202b'; for (i = 0; i < 3; i++) ctx.fillRect(o.x1 + 5, mid - 22 + i * 19, 6, 6);
    },
    // Color for a temperature from cold (blue) to hot (red). t is 0..1.
    heat: function (t) {
      t = SimKit.clamp(t, 0, 1);
      var c0 = [38, 110, 190], c1 = [235, 235, 235], c2 = [205, 70, 30], a = t < 0.5 ? c0 : c1, b = t < 0.5 ? c1 : c2, u = t < 0.5 ? t * 2 : (t - 0.5) * 2;
      return 'rgb(' + Math.round(a[0] + (b[0] - a[0]) * u) + ',' + Math.round(a[1] + (b[1] - a[1]) * u) + ',' + Math.round(a[2] + (b[2] - a[2]) * u) + ')';
    }
  };

  /* ------------------------------------------------------------------ create(): build the page and run the loop */
  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; return e; }

  SimKit.create = function (def) {
    var sim = { def: def, t: 0, running: def.autoplay !== false, speed: 1, state: {}, values: {}, _ctl: {}, _ro: {}, _graphs: {}, rows: [] };
    var W = (def.stage && def.stage.width) || 800, H = (def.stage && def.stage.height) || 500;
    sim.W = W; sim.H = H; SimKit._W = W;
    var dt = def.dt || 1 / 120;
    sim.dt = dt;
    document.title = def.title || 'Simulation';
    // Words drawn on the picture keep the font the pictures were laid out with (the page itself uses Verdana).
    SimKit._font = 'system-ui,-apple-system,"Segoe UI",Roboto,Helvetica,Arial,sans-serif';

    var wrap = el('div', 'sk-wrap'); document.body.appendChild(wrap);
    var head = el('header', 'sk-head'); head.appendChild(el('h1', '', def.title || 'Simulation'));
    if (def.tagline) head.appendChild(el('p', '', def.tagline)); wrap.appendChild(head);
    var main = el('div', 'sk-main'); wrap.appendChild(main);
    var left = el('div', 'sk-col'), right = el('div', 'sk-col sk-right'); main.appendChild(left); main.appendChild(right);

    // stage
    var stageCard = el('div', 'sk-card sk-stagecard'), canvas = el('canvas', 'sk-stage');
    canvas.setAttribute('role', 'img'); canvas.setAttribute('aria-label', def.stageLabel || ((def.title || 'Simulation') + ' animation'));
    stageCard.appendChild(canvas); left.appendChild(stageCard);
    var bar = el('div', 'sk-transport'); stageCard.appendChild(bar);
    var TIME_WORD = 'Time ';
    var bPlay = el('button', 'sk-btn sk-primary', 'Pause'), bStep = el('button', 'sk-btn', 'Step'), bReset = el('button', 'sk-btn', 'Reset'), bAgain = el('button', 'sk-btn', 'New run');
    bPlay.type = bStep.type = bReset.type = bAgain.type = 'button';
    bAgain.title = 'Starts the experiment again with the same settings'; bReset.title = 'Puts every setting back to the way the page opened and hides the answers. Your data table and lab log stay.';
    var spLab = el('label', '', 'Speed '), spSel = el('select');
    (def.speeds || [0.25, 0.5, 1, 2, 4]).forEach(function (s) { var o = el('option', '', s + '×'); o.value = s; if (s === 1) o.selected = true; spSel.appendChild(o); });
    spSel.className = 'sk-sel';
    spLab.appendChild(spSel);
    var clock = el('span', 'sk-clock', '');
    bar.appendChild(bPlay); bar.appendChild(bStep); if (def.runAgain) bar.appendChild(bAgain); bar.appendChild(bReset); bar.appendChild(spLab); bar.appendChild(clock);
    var bCopyCalc = el('button', 'sk-btn sk-copycalc', 'Copy calculations'); bCopyCalc.type = 'button';
    bCopyCalc.title = 'Copies the worked steps and labels on the picture, the settings, the measurements, the data table and the lab log as plain text';
    if (def.copyButton !== false) bar.appendChild(bCopyCalc);
    if (def.transport === false) { bPlay.className += ' sk-hide'; bStep.className += ' sk-hide'; spLab.className += ' sk-hide'; }
    sim.canvas = canvas;
    // "What changed": one plain sentence under the stage after each control change (def.said === false turns it off)
    var saidEl = el('div', 'sk-said'); saidEl.setAttribute('role', 'status'); saidEl.setAttribute('aria-live', 'polite');
    if (def.said !== false) stageCard.appendChild(saidEl);
    // "Try this first": def.tryFirst = [{label, run(sim)}] one-tap starters (1 to 3), or a string; otherwise the first "Things to try" item
    var tryRow = el('div', 'sk-try');
    (function () {
      var tf = def.tryFirst, first = def.about && def.about.tryThis && def.about.tryThis[0];
      if (tf === false) return;
      tryRow.appendChild(el('b', '', 'Try this first'));
      if (tf && typeof tf === 'object' && tf.length) {
        tf.slice(0, 3).forEach(function (t) {
          var b = el('button', 'sk-btn', t.label); b.type = 'button';
          b.addEventListener('click', function () {
            var ro = roSnap(), heads = [];
            if (t.set) Object.keys(t.set).forEach(function (k) { var h = sim.change(k, t.set[k], true); if (h) heads.push(h); });
            if (t.press) { var P = sim._ctl[t.press], B = P && P.input ? P.input : btnByLabel[t.press] || btnByLabel[Object.keys(btnByLabel).filter(function (L) { return L.indexOf(t.press) === 0; })[0]]; if (B) B.click(); }
            if (t.run) t.run(sim);
            if (t.play) sim.play();
            sim._redraw = true; sim._saidPending = { head: heads.join(' '), text: t.said || '', ro: ro, now: true };
          });
          tryRow.appendChild(b);
        });
      } else if (typeof tf === 'string' || first) tryRow.appendChild(el('span', '', typeof tf === 'string' ? tf : first));
      else return;
      stageCard.appendChild(tryRow);
    })();
    var turn = el('div', 'sk-turn', 'Tip: turn your phone sideways for a bigger picture.'); stageCard.appendChild(turn);

    // controls
    var ctlCard = el('div', 'sk-card'); ctlCard.appendChild(el('h2', '', 'Controls')); right.appendChild(ctlCard);
    var btnRow = null, btnRowIn = null, btnByLabel = {};
    // Controls marked  more: true  go in one "More options (n)" fold at the bottom of the card.
    var moreBox = null, moreSum = null, moreBody = null;
    if ((def.controls || []).some(function (c) { return c.more; })) {
      moreBox = el('details', 'sk-more'); moreSum = el('summary', '', 'More options'); moreBox.appendChild(moreSum);
      moreBody = el('div'); moreBox.appendChild(moreBody);
    }
    function moreCount() {
      if (!moreBox) return; var n = 0;
      (def.controls || []).forEach(function (c) { if (!c.more || c.type === 'heading') return; var C = c.id && sim._ctl[c.id]; if (C && C.box.classList.contains('sk-hide')) return; n++; });
      var t = 'More options (' + n + ')'; if (moreSum.textContent !== t) moreSum.textContent = t;
      moreBox.classList.toggle('sk-hide', n === 0);
    }
    function fmtCtl(c, v) { return c.format ? c.format(v, sim) : (v + (c.unit ? ' ' + c.unit : '')); }
    (def.controls || []).forEach(function (c) {
      var box = el('div', 'sk-ctl'), id = 'sk-' + (c.id || Math.random().toString(36).slice(2));
      var holder = c.more ? moreBody : ctlCard;
      if (c.type !== 'button' || btnRowIn !== holder) btnRow = null;
      if (c.type === 'slider') {
        var lab = el('label'); lab.htmlFor = id; lab.appendChild(el('span', '', c.label));
        var out = el('output'); lab.appendChild(out); box.appendChild(lab);
        var inp = el('input'); inp.type = 'range'; inp.id = id; inp.min = c.min; inp.max = c.max; inp.step = c.step || 1; inp.value = c.value;
        box.appendChild(inp);
        var upd = function (fire) { var v = Number(inp.value); sim.values[c.id] = v; out.textContent = fmtCtl(c, v); inp.setAttribute('aria-valuetext', out.textContent); if (fire) changed(c.id, v); };
        inp.addEventListener('input', function () { beginChange(c.id); upd(true); });
        inp.addEventListener('change', function () { endChange(c.id); });
        sim._ctl[c.id] = { def: c, box: box, set: function (v) { inp.value = v; upd(false); }, input: inp, refresh: function () { upd(false); } };
        sim.values[c.id] = Number(c.value); out.textContent = fmtCtl(c, Number(c.value));
      } else if (c.type === 'select') {
        var lab2 = el('label'); lab2.htmlFor = id; lab2.appendChild(el('span', '', c.label)); box.appendChild(lab2);
        var sel = el('select'); sel.id = id;
        c.options.forEach(function (o) { var op = el('option', '', o.label); op.value = o.value; sel.appendChild(op); });
        sel.value = c.value; box.appendChild(sel);
        sel.addEventListener('change', function () { beginChange(c.id); sim.values[c.id] = sel.value; changed(c.id, sel.value); endChange(c.id); });
        sim._ctl[c.id] = { def: c, box: box, set: function (v) { sel.value = v; sim.values[c.id] = sel.value; }, input: sel, refresh: function () {} };
        sim.values[c.id] = c.value;
      } else if (c.type === 'toggle') {
        box.className += ' sk-check';
        var lab3 = el('label'), cb = el('input'); cb.type = 'checkbox'; cb.id = id; cb.checked = !!c.value; lab3.htmlFor = id;
        lab3.appendChild(cb); lab3.appendChild(el('span', '', ' ' + c.label)); box.appendChild(lab3);
        cb.addEventListener('change', function () { beginChange(c.id); sim.values[c.id] = cb.checked; changed(c.id, cb.checked); endChange(c.id); });
        sim._ctl[c.id] = { def: c, box: box, set: function (v) { cb.checked = !!v; sim.values[c.id] = !!v; }, input: cb, refresh: function () {} };
        sim.values[c.id] = !!c.value;
      } else if (c.type === 'button') {
        if (!btnRow) { btnRow = el('div', 'sk-ctl sk-btnrow'); holder.appendChild(btnRow); btnRowIn = holder; }
        var b = el('button', 'sk-btn' + (c.primary ? ' sk-primary' : ''), c.label); b.type = 'button';
        b.addEventListener('click', function () { var ro = roSnap(); if (c.onClick) c.onClick(sim); sim._redraw = true; sim._saidPending = { text: c.said ? c.said(sim) : '', ro: ro, now: true, btn: c.label }; });
        btnRow.appendChild(b); btnByLabel[c.label] = b;
        if (c.id) sim._ctl[c.id] = { def: c, box: b, set: function () {}, input: b, refresh: function () {} };
        return;
      } else if (c.type === 'heading') {
        box.className += ' sk-heading'; box.textContent = c.label;
        if (c.id) sim._ctl[c.id] = { def: c, box: box, set: function () {}, refresh: function () {} };
      }
      if (c.hint) box.appendChild(el('div', 'sk-hint', c.hint));
      holder.appendChild(box);
    });
    if (moreBox) ctlCard.appendChild(moreBox);
    function changed(id, v) { if (def.onControl) def.onControl(sim, id, v); sim._redraw = true; }

    /* ---- "what changed" sentence ---- */
    var base = {};
    function roSnap() { var o = { _msg: sim._msgText || '', _rows: sim.rows.length, _st: (sim._stageText || []).map(function (t) { return t.s; }) }; for (var k in sim._ro) { var r = sim._ro[k]; if (!r.box.classList.contains('sk-hide')) o[k] = r.num.textContent; } return o; }
    function ctlLabel(c) { var C = c.id && sim._ctl[c.id], s = C && C.box.querySelector && C.box.querySelector('label span'); return s && s.textContent.trim() ? s.textContent.trim() : c.label; }
    function ctlWords(c, v) {
      if (c.type === 'select') { var o = (c.options || []).filter(function (x) { return String(x.value) === String(v); })[0]; return o ? o.label : String(v); }
      if (c.type === 'toggle') return v ? 'on' : 'off';
      return fmtCtl(c, v);
    }
    function beginChange(id) { if (!base[id]) { sim._cut = false; } if (!base[id]) base[id] = { v: sim.values[id], ro: roSnap() }; }
    function endChange(id) {
      var b = base[id]; if (!b) return; delete base[id];
      var c = sim._ctl[id] && sim._ctl[id].def; if (!c) return;
      var oldW = ctlWords(c, b.v), newW = ctlWords(c, sim.values[id]);
      var head = c.type === 'toggle' ? ctlLabel(c) + ': ' + newW + '.' : (oldW === newW ? '' : ctlLabel(c) + ': ' + oldW + ' → ' + newW + '.');
      sim._saidPending = { head: head, text: c.said ? c.said(sim, sim.values[id], b.v) : '', ro: b.ro, now: true, skip: ctlLabel(c), fresh: def.runAgain && sim._cut };
    }
    function num(t) {
      if (typeof t !== 'string') return NaN;
      var sup = { '⁰': 0, '¹': 1, '²': 2, '³': 3, '⁴': 4, '⁵': 5, '⁶': 6, '⁷': 7, '⁸': 8, '⁹': 9 };
      var m = t.replace(/−/g, '-').replace(/,/g, '').match(/^\s*(-?[0-9]*\.?[0-9]+)\s*(?:×\s*10([⁻-]?)([⁰¹²³⁴⁵⁶⁷⁸⁹]+))?\s*$/);
      if (!m) return NaN; var v = Number(m[1]);
      if (m[3]) { var e = 0; m[3].split('').forEach(function (d) { e = e * 10 + sup[d]; }); v *= Math.pow(10, m[2] ? -e : e); }
      return v;
    }
    function composeSaid(p) {
      var parts = []; if (p.head) parts.push(p.head); if (p.text) parts.push(p.text);
      // a new note from the sim comes first after the control sentence
      var newMsg = sim._msgText && sim._msgText !== p.ro._msg; if (newMsg && !p.text && !(p.fresh && sim.running)) parts.push(sim._msgText);
      // Readouts that changed, worded plainly. Skipped while a process is running (the numbers move on their own then).
      var live = sim.running && def.transport !== false;
      if (p.fresh && !p.text) parts.push('A new run started with this setting.');       // never compare a finished run with one that has just begun
      if (live && !p.fresh && !p.later && !p.text && def.saidReadouts !== false) sim._saidLater = { at: Date.now() + 2000, p: { head: p.head, text: '', ro: p.ro, later: true } };
      if (!p.text && !newMsg && !p.fresh && (!live || p.later) && def.saidReadouts !== false) {
        var now = roSnap(), said = 0, more = 0;
        (def.readouts || []).forEach(function (rd) {
          var k = rd.id, a = p.ro[k], z = now[k]; if (a === undefined || z === undefined || a === z || z === '—' || /^\s*\?/.test(z)) return;   // a hidden answer ("?") is never read out
          if (/^\s*\?/.test(a)) a = '—';
          // while a process runs, only report clear changes (numbers wobble a little on their own)
          if (p.later) { var xa = num(a), xz = num(z); if (!(isFinite(xa) && isFinite(xz)) || Math.abs(xz - xa) <= 0.08 * Math.max(Math.abs(xa), Math.abs(xz))) return; }
          if (said >= 2) { more++; return; }
          var r = sim._ro[k], u = r.unit.textContent ? ' ' + r.unit.textContent : '', x = num(a), y = num(z), lab = r.label.textContent;
          if (p.skip && lab.trim().toLowerCase() === p.skip.toLowerCase()) return;   // same thing as the control just moved
          if (a === '—' || a === '') parts.push(lab + ': ' + z + u + '.');
          else if (isFinite(x) && isFinite(y)) parts.push(lab + (y > x ? ' went up: ' : y < x ? ' went down: ' : ': ') + a + ' → ' + z + u + '.');
          else parts.push(lab + ': ' + a + ' → ' + z + u + '.');
          said++;
        });
      }
      if (sim.rows.length > p.ro._rows) parts.push('Added row ' + sim.rows.length + ' to the data table.');
      // still nothing but the control sentence: quote the new words that appeared on the picture
      if (parts.length <= (p.head ? 1 : 0) && p.ro._st && !p.later && !p.fresh) {
        var old = {}; p.ro._st.forEach(function (x) { old[x] = 1; });
        var fresh = (sim._stageText || []).map(function (t) { return t.s.trim(); }).filter(function (x) { return !old[x] && x.length >= 12 && /[a-z].* /i.test(x); });
        var said2 = fresh.slice(0, 2).join(' · '); if (said2.length > 170) said2 = said2.slice(0, 168) + '…';
        if (said2) parts.push(said2);
      }
      var t = parts.join(' ');
      if (t) { saidEl.textContent = t; saidAt = Date.now(); }
    }
    var saidAt = 0;
    sim.said = function (text) { saidEl.textContent = text || ''; };
    // Set a control as if the student moved it (runs onControl). Used by the Try-this-first starters.
    sim.change = function (id, v, quiet) {
      var C = sim._ctl[id]; if (!C) return '';
      var c = C.def, old = sim.values[id]; C.set(v);
      if (c.type === 'select') sim.values[id] = C.input.value; else if (c.type === 'toggle') sim.values[id] = !!v; else sim.values[id] = Number(C.input.value);
      changed(id, sim.values[id]);
      var oldW = ctlWords(c, old), newW = ctlWords(c, sim.values[id]);
      var head = oldW === newW ? '' : (c.type === 'toggle' ? ctlLabel(c) + ': ' + newW + '.' : ctlLabel(c) + ': ' + oldW + ' → ' + newW + '.');
      if (!quiet) sim._saidPending = { head: head, text: '', ro: roSnap(), now: true };
      return head;
    };

    // readouts
    var msg = null;
    if (def.readouts && def.readouts.length) {
      var roCard = el('div', 'sk-card'); roCard.appendChild(el('h2', '', def.readoutsTitle || 'Measurements'));
      var grid = el('div', 'sk-readouts'); roCard.appendChild(grid);
      def.readouts.forEach(function (r) {
        var b = el('div', 'sk-ro'), l = el('div', 'sk-rl', r.label), v = el('div', 'sk-rv'), num = el('span', '', '—'), u = el('span', 'sk-ru', r.unit || '');
        v.appendChild(num); v.appendChild(u); b.appendChild(l); b.appendChild(v); grid.appendChild(b);
        sim._ro[r.id] = { def: r, num: num, unit: u, label: l, box: b, last: '' };
      });
      msg = el('div', 'sk-msg'); msg.setAttribute('role', 'status'); roCard.appendChild(msg);
      right.appendChild(roCard);
    }

    // graphs
    if (def.graphs && def.graphs.length) {
      var gwrap = el('div', 'sk-graphs'); left.appendChild(gwrap);
      def.graphs.forEach(function (g) { sim._graphs[g.id] = new Graph(g, gwrap); });
    }

    // data table
    var tbody = null, tableEmpty = null;
    if (def.table) {
      var tCard = el('div', 'sk-card'); tCard.appendChild(el('h2', '', def.table.title || 'Data table'));
      var tools = el('div', 'sk-btnrow'); tools.style.marginBottom = '8px';
      var bRec = el('button', 'sk-btn', def.table.recordLabel || 'Record data point'), bCopy = el('button', 'sk-btn', 'Copy'), bCsv = el('button', 'sk-btn', 'Save as file'), bClr = el('button', 'sk-btn', 'Clear');
      [bRec, bCopy, bCsv, bClr].forEach(function (b) { b.type = 'button'; tools.appendChild(b); });
      if (!def.table.record) bRec.className += ' sk-hide';
      tCard.appendChild(tools);
      var tw = el('div', 'sk-tablewrap'), table = el('table', 'sk-table'), thead = el('thead'), hr = el('tr');
      hr.appendChild(el('th', '', '#'));
      def.table.columns.forEach(function (c) { hr.appendChild(el('th', '', c.label + (c.unit ? ' (' + c.unit + ')' : ''))); });
      thead.appendChild(hr); table.appendChild(thead); tbody = el('tbody'); table.appendChild(tbody); tw.appendChild(table);
      tableEmpty = el('div', 'sk-empty', def.table.emptyText || 'No data yet. Press “Record data point”.'); tw.appendChild(tableEmpty);
      tCard.appendChild(tw); sim._tableCard = tCard;
      bRec.addEventListener('click', function () { if (!def.table.record) return; sim._saidPending = { text: '', ro: roSnap(), now: true }; var row = def.table.record(sim); if (row) { sim.addRow(row); sim._trial++; sim._logStart = SimKit._session.log.length; } });
      bClr.addEventListener('click', function () { sim.clearRows(); });
      var toText = function (sep) {
        var lines = [def.table.columns.map(function (c) { return c.label + (c.unit ? ' (' + c.unit + ')' : ''); }).join(sep)];
        sim.rows.forEach(function (r) { lines.push(def.table.columns.map(function (c) { var v = r[c.id]; return typeof v === 'number' ? String(Number(v.toPrecision(c.sig || 4))) : (v === undefined ? '' : String(v)); }).join(sep)); });
        return lines.join('\r\n');
      };
      sim._tableText = toText;
      bCopy.addEventListener('click', function () {
        var text = toText('\t'), done = function () { bCopy.textContent = 'Copied'; setTimeout(function () { bCopy.textContent = 'Copy'; }, 1200); };
        var fallback = function () { var ta = el('textarea'); ta.value = text; document.body.appendChild(ta); ta.select(); try { document.execCommand('copy'); done(); } catch (e) {} document.body.removeChild(ta); };
        if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(done, fallback); else fallback();
      });
      bCsv.addEventListener('click', function () {
        var blob = new Blob(['﻿' + toText(',')], { type: 'text/csv' }), a = el('a'); a.href = URL.createObjectURL(blob);
        a.download = (def.title || 'sim').toLowerCase().replace(/[^a-z0-9]+/g, '-') + '-data.csv'; document.body.appendChild(a); a.click();
        setTimeout(function () { URL.revokeObjectURL(a.href); document.body.removeChild(a); }, 500);
      });
    }

    if (sim._tableCard) left.appendChild(sim._tableCard);
    // about
    if (def.about) {
      var ab = el('details', 'sk-card sk-about'); ab.appendChild(el('summary', '', def.about.summary || 'About this model (for teachers)'));
      var sections = [['What the model does', def.about.model], ['What is simplified', def.about.limits], ['Things to try', def.about.tryThis]];
      (def.about.sections || []).forEach(function (s) { sections.push([s.title, s.items]); });
      sections.forEach(function (s) {
        if (!s[1] || !s[1].length) return; ab.appendChild(el('h3', '', s[0])); var ul = el('ul'); s[1].forEach(function (t) { ul.appendChild(el('li', '', t)); }); ab.appendChild(ul);
      });
      left.appendChild(ab);
    }
    var foot = el('div', 'sk-foot'); foot.appendChild(el('span', '', def.footer || 'Runs on this computer only. Nothing is sent anywhere.'));
    var bBig = el('button', '', 'Larger text'); bBig.type = 'button';
    bBig.addEventListener('click', function () { var on = document.body.classList.toggle('sk-big'); bBig.textContent = on ? 'Normal text' : 'Larger text'; for (var k in sim._graphs) sim._graphs[k].dirty = true; });
    foot.appendChild(bBig);
    // Language switch. build.py sets SimKit.altLang for sims that also come in another language.
    // It is shown only on the website, because a saved copy of one sim has no other-language file beside it.
    if (SimKit.altLang && /^https?:$/.test(location.protocol)) {
      var aLang = el('a', 'sk-lang', SimKit.altLang.label); aLang.href = SimKit.altLang.href; aLang.lang = SimKit.altLang.lang || ''; aLang.hreflang = SimKit.altLang.lang || '';
      foot.appendChild(aLang);
    }
    // Report or fix: a plain link to the author's private form, filled in with this sim's name.
    // The sim never goes online by itself; the form opens in a new tab only when the person taps the link.
    var REPORT_FORM = 'https://docs.google.com/forms/d/e/1FAIpQLSf9Pk2d0bp2u9gBeHOFCuAM-cdHEJsuQ-UM4BMmCMJnjIrF5g/viewform';
    var aRep = el('a', 'sk-lang sk-report', 'Report or fix');
    aRep.href = REPORT_FORM + '?usp=pp_url&entry.1661402189=' + encodeURIComponent('Sim: ' + (def.title || document.title || '')) +
      '&entry.998049596=' + encodeURIComponent((location.pathname.split('/').pop() || '') + ' · ' + (document.documentElement.lang || 'en'));
    aRep.target = '_blank'; aRep.rel = 'noopener noreferrer'; aRep.title = 'Something wrong, or a better wording? Tell the author. Opens a short form in a new tab.';
    foot.appendChild(aRep);
    wrap.appendChild(foot);
    // Credit and license line. The words come from credit.txt, which build.py copies in as SimKit.credit.
    if (SimKit.credit) wrap.appendChild(el('div', 'sk-credit', SimKit.credit));

    /* ---- lab log: every slip is written down the moment it happens, with the clock time and the trial number ---- */
    var logCard = null, logBody = null, logCount = null;
    sim._trial = 1; sim._logStart = 0;
    function logLine(e) { return e.time + '   Trial ' + e.trial + '   ' + (e.kind === 'slip' ? 'SLIP: ' : '') + e.text; }
    function logText() { var L = SimKit._session.log; return L.length ? L.map(logLine).join('\n') : 'Nothing logged yet.'; }
    function buildLogCard() {
      if (logCard) return;
      logCard = el('div', 'sk-card sk-logcard'); var h2 = el('h2', '', 'Lab log'); logCount = el('span', 'sk-logcount', ''); h2.appendChild(logCount); logCard.appendChild(h2);
      var row = el('div', 'sk-btnrow'); row.style.marginBottom = '8px'; var bL = el('button', 'sk-btn', 'Copy log'); bL.type = 'button'; row.appendChild(bL); logCard.appendChild(row);
      bL.addEventListener('click', function () { copyText((def.title || 'Simulation') + ': lab log\n' + logText(), bL); });
      logBody = el('div', 'sk-log'); logCard.appendChild(logBody);
      var after = sim._tableCard && sim._tableCard.parentNode ? sim._tableCard : stageCard; after.parentNode.insertBefore(logCard, after.nextSibling);
    }
    function renderLogCard() {
      if (!logCard) return; var L = SimKit._session.log;
      logBody.textContent = L.length ? L.slice().reverse().map(logLine).join('\n') : 'Nothing logged yet. Every slip shows up here the moment it happens, with the time and the trial number.';
      var n = L.filter(function (e) { return e.kind === 'slip'; }).length; logCount.textContent = n ? '  (' + n + ' slip' + (n > 1 ? 's' : '') + ')' : '';
    }
    sim.log = function (text, kind) {        // kind: 'slip' (a mistake, the default) or 'info' (a step)
      var e = { time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }), trial: sim._trial, kind: kind || 'slip', text: String(text) };
      SimKit._session.log.push(e); buildLogCard(); renderLogCard(); return e;
    };
    sim.trial = function () { return sim._trial; };
    sim.newTrial = function () { if (SimKit._session.log.length > sim._logStart || sim.t > 0) { sim._trial++; sim._logStart = SimKit._session.log.length; } return sim._trial; };
    sim.trialLog = function (kind) { return SimKit._session.log.filter(function (e) { return e.trial === sim._trial && (!kind || e.kind === kind); }); };
    function copyText(text, btn) {
      var label = btn.textContent, done = function () { btn.textContent = 'Copied'; setTimeout(function () { btn.textContent = label; }, 1200); };
      var fallback = function () { var ta = el('textarea'); ta.value = text; document.body.appendChild(ta); ta.select(); try { document.execCommand('copy'); done(); } catch (e) {} document.body.removeChild(ta); };
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(done, fallback); else fallback();
    }
    sim._copyText = copyText;
    // Text drawn on the picture, in reading order. Lines that share a left edge (a worked-analysis column) stay together.
    function stageText() {
      var T = (sim._stageText || []).filter(function (t) { return t.s.trim(); }), groups = {}, blocks = [], rest = [];
      T.forEach(function (t) { var k = t.a + ':' + Math.round(t.x / 3); (groups[k] = groups[k] || []).push(t); });
      Object.keys(groups).forEach(function (k) { var g = groups[k]; if (g.length >= 3) blocks.push(g); else rest = rest.concat(g); });
      var top = function (g) { return Math.min.apply(null, g.map(function (t) { return t.y; })); };
      blocks.sort(function (a, b) { return top(a) - top(b); });
      function lines(g) { g.sort(function (a, b) { return Math.abs(a.y - b.y) < 4 ? a.x - b.x : a.y - b.y; }); var L = [], cur = null; g.forEach(function (t) { if (cur && Math.abs(t.y - cur.y) < 4) cur.s += '   ' + t.s; else { cur = { y: t.y, s: t.s }; L.push(cur); } }); return L.map(function (l) { return l.s; }); }
      var out = blocks.map(function (g) { return lines(g).join('\n'); });
      rest = rest.filter(function (t) { return !/^[\s\d.,+\-−×⁰¹²³⁴⁵⁶⁷⁸⁹⁻]+$/.test(t.s); });   // bare numbers beside an axis or a scale mean nothing in a pasted copy
      if (rest.length) out.push(lines(rest).join('\n'));
      return out.join('\n\n');
    }
    sim.stageText = stageText;
    function readoutText() { var L = []; for (var k in sim._ro) { var r = sim._ro[k]; if (r.box.classList.contains('sk-hide')) continue; L.push(r.label.textContent + ': ' + r.num.textContent + (r.unit.textContent ? ' ' + r.unit.textContent : '')); } return L.join('\n'); }
    function controlText() { var L = []; (def.controls || []).forEach(function (c) { var C = sim._ctl[c.id]; if (!c.id || !C || C.box.classList.contains('sk-hide') || c.type === 'toggle' || c.type === 'button' || c.type === 'heading') return; var v = sim.values[c.id]; if (c.type === 'select') { var so = C.input.options[C.input.selectedIndex]; v = so ? so.textContent : v; } else if (c.format) v = c.format(v, sim); else v = v + (c.unit ? ' ' + c.unit : ''); if (v !== undefined) L.push(ctlLabel(c) + ': ' + v); });
      var on = (def.controls || []).filter(function (c) { return c.type === 'toggle' && c.id && sim.values[c.id] && !sim._ctl[c.id].box.classList.contains('sk-hide'); }).map(ctlLabel);
      if (on.length) L.push('Switched on: ' + on.join('; '));   // a grader can see that worked steps or answers were showing
      return L.join('\n'); }
    bCopyCalc.addEventListener('click', function () {
      sim.render();
      var parts = [(def.title || 'Simulation') + '   (' + new Date().toLocaleString() + ')', 'Name:\nMy answer:'];
      if (def.copyExtra) { var cx = def.copyExtra(sim); if (cx) parts.push(cx); }
      var ct = controlText(); if (ct) parts.push('Settings\n' + ct);
      var rt = readoutText(); if (rt) parts.push('Measurements\n' + rt);
      var st = stageText(); if (st) parts.push('On the picture (worked steps and labels)\n' + st);
      if (def.table && sim.rows.length) parts.push('Data table\n' + sim._tableText('\t'));
      if (SimKit._session.log.length) parts.push('Lab log\n' + logText());
      copyText(parts.join('\n\n'), bCopyCalc);
    });

    /* ---- sim API ---- */
    sim.get = function (id) { return sim.values[id]; };
    sim.set = function (id, v) { var c = sim._ctl[id]; if (c) c.set(v); };
    sim.show = function (id, on) { var c = sim._ctl[id]; if (c) c.box.classList.toggle('sk-hide', !on); };
    sim.enable = function (id, on) { var c = sim._ctl[id]; if (c && c.input) c.input.disabled = !on; };
    sim.setControl = function (id, o) {       // change a slider's limits or label after the page is built
      var c = sim._ctl[id]; if (!c) return;
      if (o.min !== undefined) c.input.min = o.min; if (o.max !== undefined) c.input.max = o.max; if (o.step !== undefined) c.input.step = o.step;
      if (o.label !== undefined) { var s = c.box.querySelector('label span'); if (s) s.textContent = o.label; }
      if (o.value !== undefined) c.set(o.value); else c.refresh();
    };
    sim.readout = function (id, value, digits) {
      var r = sim._ro[id]; if (!r) return;
      var s = typeof value === 'string' ? value : (r.def.fixed !== undefined ? SimKit.fixed(value, r.def.fixed) : SimKit.fmt(value, digits || r.def.sig || 3));
      if (s !== r.last) { r.num.textContent = s; r.last = s; r.num.classList.toggle('sk-long', s.length > 8 && s.indexOf('×') > 0); }
    };
    sim.readoutLabel = function (id, label, unit) { var r = sim._ro[id]; if (!r) return; if (label !== undefined) r.label.textContent = label; if (unit !== undefined) r.unit.textContent = unit; };
    sim.showReadout = function (id, on) { var r = sim._ro[id]; if (r) r.box.classList.toggle('sk-hide', !on); };
    sim.message = function (text) {
      text = text || ''; if (msg && msg.textContent !== text) msg.textContent = text;
      // notes also appear in the "what changed" line under the picture, where a student on a phone can see them
      if (text !== (sim._msgText || '')) { sim._msgText = text; if (text && !sim._saidPending) { saidEl.textContent = text; saidAt = Date.now(); } }
    };
    sim.graph = function (id) { return sim._graphs[id]; };
    sim.addRow = function (row) {
      sim.rows.push(row); if (!tbody) return;
      var tr = el('tr'); tr.appendChild(el('td', '', String(sim.rows.length)));
      def.table.columns.forEach(function (c) { var v = row[c.id]; tr.appendChild(el('td', '', typeof v === 'number' ? (c.fixed !== undefined ? SimKit.fixed(v, c.fixed) : SimKit.fmt(v, c.sig || 3)) : (v === undefined ? '' : String(v)))); });
      tbody.appendChild(tr); tableEmpty.classList.add('sk-hide'); tr.scrollIntoView && tw_scroll(tr);
      if (def.table.onChange) def.table.onChange(sim);
    };
    function tw_scroll(tr) { var p = tr.parentNode.parentNode.parentNode; p.scrollTop = p.scrollHeight; }
    sim.clearRows = function () { sim.rows.length = 0; if (tbody) { tbody.textContent = ''; tableEmpty.classList.remove('sk-hide'); } if (def.table && def.table.onChange) def.table.onChange(sim); };
    function transportLook() {
      bPlay.textContent = sim.running ? 'Pause' : 'Play';
      // Play is the one filled button while paused, unless the sim has its own filled start button
      var own = ctlCard.querySelector('.sk-btn.sk-primary:not(.sk-hide)');
      bPlay.classList.toggle('sk-primary', !sim.running && !own);
      if (def.transport !== false) bStep.classList.toggle('sk-hide', sim.running);   // Step shows only while paused
    }
    sim.pause = function () { sim.running = false; transportLook(); };
    sim.play = function () { sim.running = true; transportLook(); };
    sim.reset = function (keepControls) {
      if (!keepControls) (def.controls || []).forEach(function (c) { if (c.id && c.value !== undefined) sim.set(c.id, c.value); });
      if (sim.t > 0) sim._cut = true;       // a run was under way
      sim.t = 0; sim.state = {}; sim.message('');
      for (var k in sim._graphs) sim._graphs[k].clear();
      if (def.init) def.init(sim);
      sim._redraw = true;
    };

    bPlay.addEventListener('click', function () { if (sim.running) { sim.pause(); saidEl.textContent = 'Paused' + (clock.textContent ? ' at ' + clock.textContent.replace(TIME_WORD, '') : '') + '. Step moves on a little at a time.'; } else { sim.play(); saidEl.textContent = 'Running.'; } saidAt = Date.now(); });
    bStep.addEventListener('click', function () { sim.pause(); advance(def.stepSize || 10); sim._redraw = true; sim._afterStep = true; });
    function startOver(keep) {
      sim.newTrial(); sim.reset(keep);
      if (!keep && def.onReset) def.onReset(sim);
      if (def.autoplay !== false) sim.play(); else if (def.transport !== false) sim.pause();
      sim._saidPending = null;
      saidEl.textContent = keep ? 'New run, same settings.' : 'Reset: every setting is back to the way the page opened.' + (sim.rows.length ? ' Your data table is still here. Press Clear to empty it.' : '');
      saidAt = Date.now();
    }
    bReset.addEventListener('click', function () { startOver(false); });
    bAgain.addEventListener('click', function () { startOver(true); });
    spSel.addEventListener('change', function () { sim.speed = Number(spSel.value); });

    // pointer input on the stage, in stage units
    function stagePoint(e) { var r = canvas.getBoundingClientRect(); return { x: (e.clientX - r.left) / r.width * W, y: (e.clientY - r.top) / r.height * H }; }
    if (def.onPointer) {
      var down = false;
      canvas.addEventListener('pointerdown', function (e) { down = true; sim._downSnap = roSnap(); canvas.setPointerCapture(e.pointerId); def.onPointer(sim, 'down', stagePoint(e)); sim._redraw = true; });
      canvas.addEventListener('pointermove', function (e) { def.onPointer(sim, down ? 'drag' : 'move', stagePoint(e)); if (down) sim._redraw = true; });
      canvas.addEventListener('pointerup', function (e) { down = false; def.onPointer(sim, 'up', stagePoint(e)); sim._redraw = true; if (sim._downSnap) sim._saidPending = { text: '', ro: sim._downSnap, now: true }; sim._downSnap = null; });
      canvas.addEventListener('pointercancel', function () { down = false; });
    }
    // Keyboard for the picture: def.onKey(sim, key) gets Arrow keys, +, -, Enter, Space; return true if it used the key.
    if (def.onKey) {
      canvas.tabIndex = 0;
      canvas.addEventListener('keydown', function (e) { var ro = roSnap(); if (def.onKey(sim, e.key, e)) { e.preventDefault(); sim._redraw = true; sim._saidPending = { text: '', ro: ro, now: true }; } });
    } else if (def.onPointer) {
      // Keyboard stand-in for the mouse or finger: arrow keys move a ring on the picture (Shift = bigger steps),
      // Enter taps at the ring, Space picks up / puts down (then arrows drag). Escape lets go.
      canvas.tabIndex = 0;
      canvas.setAttribute('aria-label', canvas.getAttribute('aria-label') + '. Keyboard: arrow keys move a ring, Enter taps, Space picks up and puts down.');
      var kc = { x: W / 2, y: H / 2, held: false };
      sim._kbd = kc;
      canvas.addEventListener('keydown', function (e) {
        var d = e.shiftKey ? 40 : 10, k = e.key, used = true, ro = roSnap();
        if (k === 'ArrowLeft') kc.x -= d; else if (k === 'ArrowRight') kc.x += d; else if (k === 'ArrowUp') kc.y -= d; else if (k === 'ArrowDown') kc.y += d;
        else if (k === 'Enter') { def.onPointer(sim, 'down', { x: kc.x, y: kc.y }); def.onPointer(sim, 'up', { x: kc.x, y: kc.y }); kc.held = false; }
        else if (k === ' ') { kc.held = !kc.held; def.onPointer(sim, kc.held ? 'down' : 'up', { x: kc.x, y: kc.y }); }
        else if (k === 'Escape' && kc.held) { kc.held = false; def.onPointer(sim, 'up', { x: kc.x, y: kc.y }); }
        else used = false;
        if (!used) return;
        kc.x = Math.max(0, Math.min(W, kc.x)); kc.y = Math.max(0, Math.min(H, kc.y));
        if (/Arrow/.test(k)) def.onPointer(sim, kc.held ? 'drag' : 'move', { x: kc.x, y: kc.y });
        e.preventDefault(); sim._redraw = true; sim._saidPending = { text: '', ro: ro, now: true };
      });
      canvas.addEventListener('focus', function () { sim._redraw = true; });
      canvas.addEventListener('blur', function () { if (kc.held) { kc.held = false; def.onPointer(sim, 'up', { x: kc.x, y: kc.y }); } sim._redraw = true; });
    }

    function advance(steps) { for (var i = 0; i < steps; i++) { if (def.step) def.step(sim, dt); sim.t += dt; } }
    function sizeCanvas() {
      var dpr = root.devicePixelRatio || 1, cw = canvas.clientWidth || W, pxw = Math.round(cw * dpr), pxh = Math.round(cw * H / W * dpr);
      if (canvas.width !== pxw || canvas.height !== pxh) { canvas.width = pxw; canvas.height = pxh; }
      return pxw / W;
    }
    var ctx = canvas.getContext('2d'), last = null, acc = 0, lastClock = '';
    function render() {
      var k = sizeCanvas(); ctx.setTransform(k, 0, 0, k, 0, 0); ctx.clearRect(0, 0, W, H);
      SimKit._cap = []; SimKit._capCtx = ctx;
      if (def.draw) def.draw(sim, ctx);
      sim._stageText = SimKit._cap; SimKit._cap = null;
      if (sim._kbd && document.activeElement === canvas) {      // the keyboard ring
        var kb = sim._kbd; ctx.save(); ctx.lineWidth = 3; ctx.strokeStyle = '#ffffff'; ctx.beginPath(); ctx.arc(kb.x, kb.y, 13, 0, 2 * Math.PI); ctx.stroke();
        ctx.lineWidth = 2; ctx.strokeStyle = '#16202b'; ctx.setLineDash(kb.held ? [] : [4, 3]); ctx.beginPath(); ctx.arc(kb.x, kb.y, 13, 0, 2 * Math.PI); ctx.stroke(); ctx.restore();
      }
      if (def.update) def.update(sim);
      for (var g in sim._graphs) if (sim._graphs[g].dirty) sim._graphs[g].draw();
      if (sim._afterStep) { sim._afterStep = false; saidEl.textContent = 'Stepped forward' + (clock.textContent ? ' to ' + clock.textContent.replace(TIME_WORD, '') : '') + '.'; saidAt = Date.now(); }
      if (sim._saidPending) { var sp = sim._saidPending; sim._saidPending = null; sim._saidLater = null; composeSaid(sp); }
      else if (sim.running && def.transport !== false && !sim._saidLater && saidAt && Date.now() - saidAt > 8000 && saidEl.textContent && saidEl.textContent !== 'Running.') { saidEl.textContent = ''; }
      else if (sim._saidLater && Date.now() >= sim._saidLater.at) { var sl = sim._saidLater.p; sim._saidLater = null; if (sim.running) composeSaid(sl); }
      moreCount();
      var cs = def.clock === false ? '' : (def.clock ? def.clock(sim) : TIME_WORD + sim.t.toFixed(1) + ' s');
      if (cs !== lastClock) { clock.textContent = cs; lastClock = cs; }
    }
    function frame(now) {
      if (last === null) last = now;
      var real = Math.min(0.1, (now - last) / 1000); last = now;
      if (sim.running) {
        acc += real * sim.speed; var steps = Math.floor(acc / dt); acc -= steps * dt;
        if (steps > (def.maxStepsPerFrame || 60)) steps = def.maxStepsPerFrame || 60;
        advance(steps); render();
      } else if (sim._redraw) { render(); }
      sim._redraw = false;
      root.requestAnimationFrame(frame);
    }
    root.addEventListener('resize', function () { for (var g in sim._graphs) sim._graphs[g].dirty = true; sim._redraw = true; });
    sim.advance = advance; sim.render = render; SimKit.last = sim;     // exposed for testing

    if (def.labLog) { buildLogCard(); renderLogCard(); }
    if (def.init) def.init(sim);
    render();
    transportLook();
    root.requestAnimationFrame(frame);
    return sim;
  };

  // One page load = one lab session. The log lives here so it survives Reset, and SimKit.once keeps an unknown fixed for the session.
  SimKit._session = { log: [], once: {} };
  SimKit.once = function (key, make) { var o = SimKit._session.once; if (!(key in o)) o[key] = make(); return o[key]; };
  root.SimKit = SimKit;
  if (typeof module !== 'undefined' && module.exports) module.exports = SimKit;
})(typeof window !== 'undefined' ? window : globalThis);
