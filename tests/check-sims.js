// Opens every built sim in a real browser (headless Chrome), lets it run, and reports any error.
// Also saves a picture of each sim to tests/shots/ so you can look at it.
// Needs Node, Chrome, and puppeteer-core:   npm install puppeteer-core   (in any folder; set NODE_PATH if needed)
// Run:  node tests/check-sims.js            or one sim:  node tests/check-sims.js gas-laws
const fs = require('fs'), path = require('path');
let puppeteer;
try { puppeteer = require('puppeteer-core'); } catch (e) { console.log('puppeteer-core is not installed. Run: npm install puppeteer-core'); process.exit(2); }
const chrome = process.env.CHROME || ['/usr/bin/google-chrome', '/usr/bin/chromium', '/usr/bin/chromium-browser', 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe', '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'].find(p => fs.existsSync(p));
const simsDir = path.join(__dirname, '..', 'sims'), shots = path.join(__dirname, 'shots');
fs.mkdirSync(shots, { recursive: true });
const only = process.argv[2];
(async () => {
  const browser = await puppeteer.launch({ executablePath: chrome, args: ['--no-sandbox', '--disable-gpu'] });
  let bad = 0;
  for (const file of fs.readdirSync(simsDir).filter(f => f.endsWith('.html') && f !== 'index.html' && (!only || f === only + '.html'))) {
    const page = await browser.newPage(), errs = [];
    await page.setViewport({ width: 1280, height: 900 });
    page.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
    page.on('pageerror', e => errs.push(e.message));
    page.on('request', r => { if (!r.url().startsWith('file:') && !r.url().startsWith('data:') && !r.url().startsWith('blob:')) errs.push('tried to use the network: ' + r.url()); });
    await page.goto('file://' + path.join(simsDir, file));
    await new Promise(r => setTimeout(r, 1500));
    // run 30 simulated seconds quickly, move every slider to both ends, flip every switch, press every control button
    const report = await page.evaluate(() => {
      const sim = SimKit.last, out = { title: document.title };
      sim.advance(Math.round(30 / sim.dt));
      for (const id in sim._ctl) {
        const c = sim._ctl[id], e = c.input; if (!e) continue;
        if (e.type === 'range') { for (const v of [e.min, e.max, c.def.value]) { e.value = v; e.dispatchEvent(new Event('input')); sim.advance(Math.round(2 / sim.dt)); } }
        else if (e.type === 'checkbox') { e.click(); sim.advance(Math.round(2 / sim.dt)); e.click(); }
        else if (e.tagName === 'SELECT') { for (const o of [...e.options].map(o => o.value).concat([c.def.value])) { e.value = o; e.dispatchEvent(new Event('change')); sim.advance(Math.round(2 / sim.dt)); } }
      }
      document.querySelectorAll('.sk-btnrow button').forEach(b => { if (!/Save as file|Copy/.test(b.textContent)) { b.click(); sim.advance(Math.round(1 / sim.dt)); } });
      document.querySelectorAll('.sk-transport button').forEach(b => b.click());
      sim.reset(false); sim.play(); sim.advance(Math.round(5 / sim.dt)); sim.render();
      out.readouts = [...document.querySelectorAll('.sk-ro')].map(r => r.querySelector('.sk-rl').textContent + ' = ' + r.querySelector('.sk-rv').textContent);
      out.badNumbers = out.readouts.filter(t => /NaN|Infinity|undefined/.test(t));
      return out;
    });
    if (report.badNumbers.length) errs.push('bad readouts: ' + report.badNumbers.join('; '));
    await new Promise(r => setTimeout(r, 400));
    await page.screenshot({ path: path.join(shots, file.replace('.html', '.png')), fullPage: true });
    console.log((errs.length ? 'FAIL  ' : 'PASS  ') + file + '  (' + report.title + ')' + (errs.length ? '\n   ' + errs.join('\n   ') : ''));
    if (errs.length) bad++;
    await page.close();
  }
  await browser.close();
  console.log(bad ? `\n${bad} sim(s) FAILED` : '\nAll sims opened and ran without errors');
  process.exit(bad ? 1 : 0);
})();
