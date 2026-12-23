# SimKit reference

SimKit is the shared engine in `engine/simkit.js` and `engine/simkit.css`. A sim is one file, `src/<name>.sim.js`, that calls `SimKit.create({...})` once. `python build.py` copies the engine and the sim into one offline file, `sims/<name>.html`.

Read a finished sim alongside this page. `src/half-life.sim.js` is the shortest. `src/gas-laws.sim.js` shows the most features.

## File rules

- First line: `// TITLE: Name of the sim`.
- Wrap everything in `(function () { 'use strict'; ... })();`.
- No web addresses, no outside files, no `</script` text. The build stops if it finds any.
- Plain JavaScript that runs in any current browser. No libraries.

## SimKit.create(def)

| Field | Meaning |
|---|---|
| `title`, `tagline` | Heading and one sentence under it. |
| `dt` | Physics time step in seconds. Default 1/120. Use 1/240 for particle sims. |
| `stepSize` | How many steps the Step button advances. |
| `controls` | List of controls, described below. |
| `readouts` | List of number boxes: `{id, label, unit, sig}` for significant figures, or `fixed` for decimal places. |
| `graphs` | List of graphs, described below. |
| `table` | Optional data table, described below. |
| `about` | `{model: [...], limits: [...], tryThis: [...]}`. Plain sentences. Always fill in all three. |
| `footer` | Line at the bottom of the page. |
| `clock` | `false` to hide the clock, or `function (sim)` returning the text to show. |
| `runAgain` | `true` adds a "New run" button that restarts the run and keeps the settings. "Reset" always puts every setting back. |
| `onReset(sim)` | Runs after a full Reset, for anything outside the controls that must also go back to the start. |
| `copyExtra(sim)` | Text to add near the top of "Copy calculations", such as a best-fit line or a drawn structure. |
| `labLog` | `true` shows the Lab log card from the start (it also appears by itself the first time the sim calls `sim.log`). |
| `copyButton` | `false` hides the Copy calculations button under the stage (only for a sim that has its own). |
| `transport` | `false` hides Play, Step and Speed and leaves only Reset. Use it for sims with no animation over time. |
| `autoplay` | `false` to start paused. |
| `init(sim)` | Runs at the start and on Reset. Put everything in `sim.state` (it is emptied before each reset). |
| `step(sim, dt)` | Runs once per time step. Physics only. |
| `update(sim)` | Runs once per frame. Set readouts and live graphs here. |
| `draw(sim, ctx)` | Runs once per frame. Draw on a stage that is always 800 by 500 units. `ctx` is a normal canvas 2D context. |
| `onControl(sim, id, value)` | Runs when the user changes a control. |
| `onPointer(sim, kind, point)` | Optional. `kind` is `down`, `drag`, `move` or `up`. `point` is `{x, y}` in stage units. |
| `onKey(sim, key, event)` | Optional. Keyboard for the picture (the stage takes focus). Return `true` if the key was used. Without it, a sim with `onPointer` gets a ring the arrow keys move, Enter taps and Space picks up and puts down. |
| `tryFirst` | 1 to 3 one-tap starters under the picture: `[{ label, set: { controlId: value }, press: 'button id or label', play: true, run(sim) }]`, or one short string. Without it, the first "Things to try" item is shown. `false` hides the line. |
| `said` | `false` turns off the "what changed" sentence under the picture. |
| `saidReadouts` | `false` stops that sentence from listing readouts that changed. |

### Controls

```js
{ id: 'T', type: 'slider', label: 'Temperature', min: 100, max: 600, step: 10, value: 300, unit: 'K' }
{ id: 'T', type: 'slider', ..., format: function (v) { return v + ' K'; }, hint: 'Small grey note' }
{ id: 'gas', type: 'select', label: 'Gas', value: 'He', options: [{ value: 'He', label: 'Helium' }] }
{ id: 'cat', type: 'toggle', label: 'Add a catalyst', value: false }
{ type: 'button', label: 'Add NO2', primary: false, onClick: function (sim) { } }
{ type: 'heading', label: 'Options' }
```

Any control can take `more: true` to sit in the "More options (n)" fold at the bottom of the Controls card, and `said: function (sim, value, old) { return 'Plain-words result.'; }` to add a sentence after it changes.

Buttons that follow one another share a row.

### The sim object

| Call | Does |
|---|---|
| `sim.get(id)` | Current value of a control. |
| `sim.set(id, value)` | Sets a control. Does not call `onControl`. |
| `sim.show(id, bool)`, `sim.enable(id, bool)` | Show, hide or grey out a control. |
| `sim.setControl(id, {min, max, step, label, value})` | Change a slider after the page is built. |
| `sim.change(id, value)` | Set a control as if the student moved it (runs `onControl` and the "what changed" sentence). |
| `sim.said(text)` | Write the sentence under the picture yourself. |
| `sim.readout(id, number)` | Show a number. `NaN` shows a dash. |
| `sim.readoutLabel(id, label, unit)`, `sim.showReadout(id, bool)` | Change or hide a readout. |
| `sim.message(text)` | Short notice under the readouts. Empty text clears it. |
| `sim.graph(id)` | The graph object. |
| `sim.addRow({...})`, `sim.clearRows()`, `sim.rows` | Data table rows. |
| `sim.t` | Simulated time in seconds. |
| `sim.state` | Your own data. |
| `sim.pause()`, `sim.play()`, `sim.reset(keepControls)` | Transport. |
| `sim.log(text, kind)` | Write a line in the Lab log with the clock time and trial number, the moment it happens. `kind` is `'slip'` (a mistake, the default) or `'info'` (a step). The log lasts for the whole page load, through Reset. |
| `sim.trial()`, `sim.newTrial()`, `sim.trialLog(kind)` | The current trial number; start the next trial; this trial's log lines. Recording a data row and pressing Reset start the next trial on their own. |
| `sim.stageText()` | The text drawn on the stage, in reading order. The Copy calculations button uses it. |
| `sim.W`, `sim.H` | Stage size (800, 500). |

### Graphs

```js
{ id: 'g', title: 'Pressure against volume', xLabel: 'Volume (L)', yLabel: 'Pressure (kPa)',
  series: [{ id: 'pts', label: 'Recorded', color: SimKit.colors.blue, style: 'points' }],
  fit: 'pts',            // adds a best-fit line switch for that series
  showXIntercept: true,  // the fit text also says where the line reaches y = 0
  yMin: 0, yMax: 14, xMin: 0, xMax: 50,   // fixed limits (leave out to fit the data)
  xMaxAtLeast: 10, yMaxAtLeast: 1,        // the axis never shrinks below this
  zeroX: false, zeroY: false,             // by default axes include zero; false lets them float
  window: 90,            // keep only the last 90 x-units (for scrolling time graphs)
  height: 230, legend: true }
```

Series styles: `line`, `dashed`, `points`, `bars`.

| Call | Does |
|---|---|
| `g.add(seriesId, x, y)` | Add one point. |
| `g.set(seriesId, [[x, y], ...])` | Replace all points. |
| `g.clear()` or `g.clear(seriesId)` | Remove points. |
| `g.setLabels({x, y, title})` | Change labels. |
| `g.setSeries(seriesId, {label, color, hidden})` | Change or hide a series. |
| `g.setRange({xMax: ...})` | Change the limits. |
| `g.setMarkers([{x: 8, label: 'Activation energy', color: '#D55E00'}])` | Dashed marker lines. Use `y` for a level line. |

### Table

```js
table: { title: 'Data table',
  columns: [{ id: 'V', label: 'V', unit: 'L', fixed: 1 }, { id: 'P', label: 'P', unit: 'kPa', sig: 3 }],
  record: function (sim) { return { V: 25, P: 99.8 }; },   // adds a "Record data point" button. Return null to refuse.
  onChange: function (sim) { },                            // runs when rows are added or cleared
  emptyText: 'Shown when there are no rows.' }
```

Without `record`, add rows yourself with `sim.addRow`. Copy, Save as file and Clear are built in.

## SimKit.Particles

A flat box of moving discs. Everything in a particle sim should come from these particles.

```js
var gas = new SimKit.Particles({ box: { x0: 40, y0: 70, x1: 390, y1: 430 }, collide: false });
gas.defineSpecies('N2', { mass: 28, radius: 2.5, color: SimKit.colors.blue });
gas.add('N2', 200, kT);            // thermal speeds for energy kT
gas.step(dt);                      // move, bounce, collide
gas.thermostat(kT, dt, 0.3);       // walls held at a temperature; 0.3 s response
```

Units: position in stage units, time in seconds, mass in g/mol if you like. `kT` is the average kinetic energy per particle. All the sims here use `kT = 2258 × T(K)` with mass in g/mol, which makes nitrogen at 300 K cross the stage in a few seconds.

| Option or call | Meaning |
|---|---|
| `collide: false` | Ideal gas: point particles that pass through each other. Pressure matches PV = nRT. |
| `collide: true` | Discs bounce off each other without losing energy. |
| `pointWalls: true` | With `collide`, particle centers still reach the walls, so the usable area is exact. |
| `roughWalls: true` | Particles leave a wall in a random direction with the same speed. Use it with `collide: false` when particles must wander everywhere (for example to find a hole). Pressure is still correct. |
| `seed` | Give a number to make a run repeatable. |
| `add(type, count, kT, region)` | Returns the new particles. |
| `addAt(type, x, y, vx, vy)` | One particle, exact. |
| `remove(type, count)` | Removes at random. |
| `setType(p, type)` | Turn a particle into another species. |
| `count(type)` | How many. |
| `kineticKT(type)` | Measured average kinetic energy. |
| `pressure(seconds)` | Push per unit length on the three fixed walls, averaged over the last so many seconds. For an ideal gas it equals `N kT / area`. |
| `speeds(type)` | List of speeds. |
| `width()`, `height()`, `area()` | Box size. |
| `rethermalize(kT)` | Give every particle a fresh random velocity. |
| `list` | The particles: `{x, y, vx, vy, m, r, type, color, age}`. You may add your own fields. |
| `draw(ctx)` | Draw all particles as dots. Or loop over `list` and draw your own shapes. |

### The piston

The right-hand wall is a piston: `gas.piston`.

- Locked: `piston.mode = 'fixed'`, set `piston.target` to the wall position you want. It moves there at `piston.maxSpeed` and squeezes the gas properly on the way.
- Free: `piston.mode = 'free'`, set `piston.force` (outside push), `piston.mass` and `piston.damping`. The piston is then moved by the particles hitting it. See `src/gas-laws.sim.js` for values that settle well.
- `piston.min`, `piston.max` limit the box width. `piston.atStop` is -1, 0 or 1.
- For a plain box with no piston, set `piston.max = 1e9` and leave the rest alone.

### A hole in the wall

`gas.hole = { y0: 200, y1: 260 }` opens a gap in the right-hand wall. A particle that reaches the gap leaves the box. `gas.onEscape = function (p) { }` is called for each one. See `src/effusion.sim.js`.

### Reactions

```js
gas.onPair = function (a, b, info) {
  // info.energy: kinetic energy of the head-on part of the collision, same units as kT
  // info.fresh: true for a real new collision (false if the two were created overlapping)
  // info.nx, info.ny: direction from a to b at the moment of contact
  if (/* this pair reacts */) { gas.setType(a, 'AB'); gas.setType(b, 'AB'); }
  return false;   // false: bounce apart as usual.  true: the sim handled it, do not bounce.
};
```

To remove a particle inside `onPair`, set `p.dead = true`. To add one, call `gas.addAt`.

The share of collisions with `info.energy` above E is `exp(-E / kT)`. So a rule "react if energy is at least Ea" gives Arrhenius behavior without any formula. Convert with `E (kJ/mol) = info.energy / 2258 × 0.008314`.

For a reversible reaction that must settle at a known K, copy the approach in `src/equilibrium.sim.js`: the joining step happens on every meeting, and the splitting rate is set from K. Read the comments there about the speeds of the fragments. Getting those wrong shifts the balance point.

## Helpers

`SimKit.once(key, make)` returns `make()` the first time and the same value for the rest of the page load. Use it for every unknown (mystery sample, rate constant, tablet), so it stays fixed through Reset and a student's trials all measure the same thing.

### Let students do it wrong

If a real student could physically do it, the sim allows it and the physics decides what happens: a buret runs dry and is refilled with a new initial reading, a tube can leave the water, a funnel can overflow. Do not refuse the action with a message. Log each mistake with `sim.log` when it happens, and have data-table notes and worked analyses read what happened in the run (saved in `sim.state`), never the current position of a switch.

| Helper | Does |
|---|---|
| `SimKit.fmt(x, sig)` | Number to significant figures, with ×10ⁿ for very large or small. |
| `SimKit.fixed(x, dec)` | Fixed decimals with a proper minus sign. |
| `SimKit.clamp`, `SimKit.lerp` | Usual meaning. |
| `SimKit.rng(seed)` | Random number function. `SimKit.gauss(rand)` gives a bell-curve number. |
| `SimKit.linearFit(points)` | `{slope, intercept, r2}`. |
| `SimKit.acidBase(strong, weak)` | Exact pH of any acid, base, salt or buffer mixture from the charge balance. `strong` is the net charge concentration of ions that never react with water (Na+ counts +1 per mole, Cl- counts -1). `weak` is a list of `{C, Ka:[...], z0}` where `z0` is the charge of the fully protonated form. Returns `{pH, H, OH, weak:[fractions of each form]}`. |
| `SimKit.speedDist2D(v, m, kT)` | Expected speed distribution for the flat model. |
| `SimKit.colors` | Color-blind-safe set: blue, orange, green, red, purple, sky, yellow, black, grey, brown. |
| `SimKit.draw.text(ctx, str, x, y, {size, bold, color, align})` | Text in the page font. |
| `SimKit.draw.roundRect`, `SimKit.draw.arrow` | Shapes. |
| `SimKit.draw.heat(t)` | Cold-to-hot color for t from 0 to 1. |
| `SimKit.draw.cylinderBack(ctx, o)`, `cylinderFront(ctx, o)` | Container with piston and volume ruler. Draw particles between the two calls. |
| `SimKit.last` | The sim object, for tests. |
