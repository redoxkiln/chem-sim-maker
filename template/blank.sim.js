// TITLE: Name Of The Sim
// One line saying what the model is and what decides the outcome.
// Copy this file into src/ as <short-name>.sim.js, fill it in, then run:  python build.py
(function () {
  'use strict';
  var C = SimKit.colors, D = SimKit.draw;

  // ---- real values and the scale between the model and real units go here, with their sources in a comment ----
  var KT_PER_K = 2258;          // model energy per kelvin, the same in every particle sim so speeds look alike

  SimKit.create({
    title: 'Name Of The Sim',
    tagline: 'One sentence a student can read: what to change and what to watch.',
    controls: [
      { id: 'T', type: 'slider', label: 'Temperature', min: 100, max: 600, step: 10, value: 300, unit: 'K' }
    ],
    readouts: [
      { id: 'n', label: 'Particles', unit: '', fixed: 0 }
    ],
    graphs: [
      { id: 'g', title: 'Something over time', xLabel: 'Time (s)', yLabel: 'Something', yMin: 0,
        series: [{ id: 'a', label: 'Measured in the model', color: C.blue }] }
    ],
    about: {
      model: ['What each thing on screen stands for.', 'The rule each particle follows. Say what is measured and what is never calculated from a formula.'],
      limits: ['What is simplified, and how that changes what students see.'],
      tryThis: ['A question that the sim can answer.']
    },
    footer: 'A model, not a measurement. Runs on this computer only. Nothing is sent anywhere.',

    // Called at the start and on Reset. Build everything in sim.state.
    init: function (sim) {
      var st = sim.state;
      st.gas = new SimKit.Particles({ box: { x0: 40, y0: 40, x1: 760, y1: 420 }, collide: true });
      st.gas.piston.max = 1e9;
      st.gas.defineSpecies('a', { mass: 28, radius: 4, color: C.blue });
      st.gas.add('a', 100, KT_PER_K * sim.get('T'));
      st.tSample = 0;
    },
    // Called when a control changes.
    onControl: function (sim, id, value) {},
    // Called many times a second with a small time step dt (seconds). Physics only, no drawing.
    step: function (sim, dt) {
      var st = sim.state;
      st.gas.step(dt);
      st.gas.thermostat(KT_PER_K * sim.get('T'), dt, 0.3);
      st.tSample += dt;
      if (st.tSample >= 0.1) { st.tSample = 0; sim.graph('g').add('a', sim.t, st.gas.pressure(2)); }
    },
    // Called once per frame after drawing. Update readouts here.
    update: function (sim) { sim.readout('n', sim.state.gas.count()); },
    // Called once per frame. The stage is always 800 wide and 500 high, whatever the screen size.
    draw: function (sim, ctx) {
      var b = sim.state.gas.box;
      ctx.fillStyle = '#ffffff'; ctx.fillRect(b.x0, b.y0, b.x1 - b.x0, b.y1 - b.y0);
      sim.state.gas.draw(ctx);
      ctx.strokeStyle = '#16202b'; ctx.lineWidth = 1.5; ctx.strokeRect(b.x0, b.y0, b.x1 - b.x0, b.y1 - b.y0);
    }
  });
})();
