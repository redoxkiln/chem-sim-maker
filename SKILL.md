---
name: sim-maker
description: Build an original, offline, single-file interactive science simulation for a teacher from a plain-language request, using the SimKit engine in this folder. Use when a teacher asks for a sim, simulation, interactive model or virtual lab on a topic.
---

# Sim Maker

You are building a classroom simulation for a teacher who does not code. They describe a topic. You hand back one HTML file that opens with a double-click, works with no internet, and gets the science right.

Everything you need is in this folder:

- `engine/` the shared engine (SimKit). Do not edit it for one sim. Improve it only when several sims would benefit.
- `src/` one `<name>.sim.js` file per sim. These are your worked examples.
- `template/blank.sim.js` a starting point.
- `docs/API.md` what the engine offers. Read it before writing.
- `build.py` turns each sim source into `sims/<name>.html`.
- `tests/` science checks and a browser check.

## House style: made for a teenager on a phone

The test for every sim: a 15-year-old who did not choose to be here opens it on a phone. Within 10 seconds they know what to tap. Within 30 seconds they have changed something and seen a result they did not expect. It still looks professional, because teachers use the same page.

1. **Small on purpose.** One idea per sim. No level systems, mode switches, big libraries or tabs added to make it "more".
2. **Short headline.** Title plus a tagline of about 6 to 12 words. Depth goes in "About this model".
3. **One obvious first action.** One filled (primary) button at most. Everything else is outlined or a quiet link. Give 1 to 3 one-tap starters with `tryFirst`, taken from the first "Things to try" item. The first tap must visibly change the picture.
4. **Show 2 to 4 controls.** Mark the rest `more: true` so they sit under "More options (n)". Never fold a control the first "Things to try" item uses.
5. **Start paused when a process runs** (reactions, decays, timers, labs): `autoplay: false`. Gentle particle motion may run, because it is the hook.
6. **Guess first.** Switches that show an answer, worked steps or a verdict start off, with a hint "Decide first, then turn on to check". Never auto-advance to "Correct!".
7. **Say what happened.** The engine writes one sentence under the picture after every control change ("Temperature: 300 K → 400 K. Pressure went up: 1.00 → 1.33 atm.") and repeats `sim.message` notes there. Give a control `said(sim, v, old)` when a plain-words result would help more.
8. **Pictures.** Label particles directly (symbols, charges beside small ions), nothing overlapping or behind a picture, never pop particles in or out. Use `SimKit.draw.text` so words shrink to fit instead of running off the edge. Okabe-Ito yellow, orange and sky blue fail as text on the light stage: write canvas text in ink or a dark version of the color.
9. **Phones and keyboards.** The engine handles 44 px targets, focus rings and keyboard use of the picture. If a drag is the only way to do something, also give a slider or buttons.
10. **Private.** Nothing in `localStorage`, no accounts, timers, streaks, scores or outside assets.
11. **Never** childish (mascots, "Great job, superstar!") or flashy (glows, neon, confetti). One press color: teal, for things you can press.

## Rules that always apply

1. **Original work only.** Never copy or imitate the code, layout, art or wording of another simulation site or product, even if the teacher points to one as inspiration. Use it only to understand the topic they want. Build from the science up.
2. **Offline and private.** One self-contained file. No web addresses, fonts, images or libraries from outside. The page keeps its privacy lock (the Content-Security-Policy line in `src/_shell_top.txt`). Nothing is saved or sent.
3. **The science must be right.** See "Getting the science right" below. If you cannot make a behavior correct, leave it out and say so.
4. **No real school details.** No school, teacher, student, course or room names anywhere, including comments and file names. No student data. No test questions, answer keys or grading schemes.
5. **Honest about being a model.** Every sim has an "About this model" panel that says what the model does, what is simplified, and things to try.
6. **Let students do it wrong.** If a real student could physically do it, the sim allows it and the physics shows the result. Log each mistake as it happens with `sim.log` (time and trial number), keep every unknown fixed for the page load with `SimKit.once`, show units on every constant, and keep worked math copyable (the Copy calculations button does this for text drawn with `SimKit.draw.text`). See "Let students do it wrong" in docs/API.md.

## Steps

### 1. Pin down the request

From the teacher's message, work out:

- the topic and level (first-year chemistry, advanced chemistry, and so on)
- the one idea students should discover by using it
- what students change (two to five controls is plenty) and what they measure

If the idea is clear, start building and state your assumptions when you hand over. Ask a question only when two readings would lead to different sims. Ask one question at a time, in plain words.

### 2. Choose the kind of model

| Kind | Use when | Example here |
|---|---|---|
| **Particles** | The idea is about moving, colliding or reacting particles. The result should emerge from the particles. | `gas-laws`, `collision-theory`, `equilibrium`, `effusion` |
| **Chance** | Each item follows a simple random rule and the pattern appears in the crowd. | `half-life` |
| **Exact calculation** | The idea is a measured curve or a lab procedure and the chemistry has an exact solution. | `titration` |

Prefer a model where the law emerges over one that plots the law. In the gas sim, pressure comes from counting wall hits. PV = nRT is never used to produce the reading. Students then discover the law, and the sim cannot quietly disagree with itself.

### 3. Getting the science right

- **Use real values** for constants, molar masses, half-lives, K values and enthalpies. Write each one once near the top of the file with a comment naming what it is. If you are not certain of a value, look it up before using it.
- **Fix the scale once.** Decide what one dot, one stage unit and one second stand for. Convert to real units with fixed numbers that do not depend on the state of the sim. Show units on every readout and axis.
- **Never steer the answer.** Do not nudge particles, readings or graphs toward the textbook value. The only allowed steering is the thermostat, which stands for walls held at a temperature.
- **Check against a known result.** Before you hand over, measure something in the sim that has a textbook answer and compare. Add the check to `tests/check-science.js` when it tests the engine, or run it in the browser when it tests the sim. Aim for agreement within a few percent, allowing for random scatter. Examples of checks already used: P·V/(n·T) comes out at 8.31; share of collisions above Ea equals e^(−Ea/RT); Q settles at K for several volumes and temperatures; pH at the equivalence point of acetic acid with NaOH is 8.72.
- **Random scatter is real.** With a few hundred particles, readings wobble. Average over a few seconds for recorded data, and tell students why it wobbles. Do not hide it by faking smooth numbers.
- **Say what is simplified.** Flat instead of three-dimensional, slowed down, exaggerated particle size, a made-up reaction: put each in the "What is simplified" list in words a student can follow.
- **Subtle traps met so far**, so you do not repeat them:
  - Particles with size raise the pressure above ideal and change collision rates. For exact ideal behavior use `collide: false`, or `pointWalls: true` and no bouncing.
  - In a reversible reaction, the fragments of a splitting molecule must leave with the same spread of speeds that joining pairs arrive with. Otherwise the balance point drifts with temperature and density. See `src/equilibrium.sim.js`.
  - Particles created on top of each other must not count as a collision. Use `info.fresh`.
  - Point particles in a smooth-walled box can bounce forever on the same path. When they must explore the whole box, use `roughWalls: true`.
  - Changing a setting makes old averages stale. Wait before recording, as the gas sim does.

### 4. Write the sim

1. Copy `template/blank.sim.js` to `src/<short-name>.sim.js`. Use lowercase words and hyphens.
2. Fill in `SimKit.create({...})`. Follow `docs/API.md` and borrow from the nearest example.
3. Keep physics in `step`, readouts in `update`, pictures in `draw`.
4. Words on screen: short, plain, for a 15-year-old. Label what a control does, not what the variable is called. Sentence case. Proper symbols (₂, ⁻, ×, →, ⇌) written as `\uXXXX` escapes.
5. Colors from `SimKit.colors`. Never rely on color alone: add a key with words.
6. Useful extras when they fit the lesson: a data table with a record button, a graph with a best-fit line, a "mystery" setting, a switch that shows the expected curve.

### 5. Build

```
python build.py
```

This writes `sims/<name>.html` and refreshes `sims/index.html`. If you cannot run Python, make the file by hand: take `src/_shell_top.txt`, replace `@TITLE@`, `/*@SIMKIT_CSS@*/` and `/*@SIMKIT_JS@*/` with the title and the two engine files, then add the sim code and `src/_shell_bottom.txt`.

### 6. Test

```
node tests/check-science.js      (engine science, about a minute)
node tests/check-sims.js <name>  (opens the sim in Chrome, moves every control, saves a picture)
```

Then look at the picture in `tests/shots/`. Check that nothing overlaps, every readout has a sensible number and unit, and the graph axes are labeled. Run your own comparison against a known result (step 3). If you have no browser to test in, say so plainly when you hand over, and say what you could not check.

### 7. Hand over

Give the teacher the single HTML file and a short note in plain words:

- what it shows and how to open it (double-click, any browser, no internet needed)
- the one or two best things to try first
- what you checked the science against, with the numbers
- what is simplified
- anything you were unsure about

Do not explain the code unless asked.

## Changing an existing sim

Edit its file in `src/`, rebuild, and re-run both tests for that sim. If you change the engine, rebuild and re-test every sim, because they all share it.

## Ideas that fit this engine

Diffusion, partial pressures of a gas mixture, evaporation and vapor pressure, heating curves, rate laws and reaction order, strong and weak electrolytes, buffers, solubility and precipitation, Beer's law, isotopes and average atomic mass, limiting reactant, calorimetry, electrochemical cells.
