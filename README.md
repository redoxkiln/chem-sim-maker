For teachers. Personal project. Not affiliated with or endorsed by any school.

# Chem Sim Maker

A way for a science teacher to get an interactive simulation on request, without writing code. You describe the topic to an AI assistant (Claude), it follows the instructions in this folder, and you get back one file that opens in any browser with no internet.

**Runs on your own computer.** Every sim is a single file you download once and open with a double-click. No internet, no account, no install, and no waiting for a web page to load. Each file carries a lock that stops it from sending or loading anything.

Everything here is original work. The examples are illustrations of the method, built from the science up.

## What is in the folder

| Part | What it is |
|---|---|
| `sims/` | Created by the first build. Your finished simulations appear here, each as a single file. |
| `SKILL.md` | The instructions the AI follows to build a new sim. |
| `docs/API.md` | The reference the AI uses while building. |
| `engine/` | The shared engine every sim is built on. |
| `src/` | The source for 52 example sims. Read them, change them, or use them as patterns. |
| `template/` | A blank starting point. |
| `tests/` | Checks that the science comes out right and that every sim opens without errors. |
| `build.py` | Puts the engine and each sim together into one file. |

## Make it yours

Everything is meant to be changed to suit your own classes.

- **Your name on your sims.** Open `credit.txt` and replace the line with your own. It is printed at the bottom of every sim you build.
- **Your preferences.** Tell the AI how you teach the topic: the symbols you use, the level of your students, the mistakes you see every year, the lab it should match. The instructions in `SKILL.md` ask for accurate science, a list of what is simplified, and things for students to try. Add your own house rules to the top of `SKILL.md` and every new sim will follow them.
- **Your own sims.** Ask for a new one, or ask for a change to an example in `src/`.

## The finished sims

The built, ready-to-use sims are in a separate project, `chem-sims`. If you only want sims to use tomorrow, get them there. This project is for making and changing sims.

## Building by hand

You need Python 3. In this folder run `python build.py`. Each file in `src/` becomes one self-contained file in `sims/`. The checks in `tests/` are optional. They need Node.js and a Chrome browser, and you run `npm install puppeteer-core` once in this folder first.

If you make sims that follow your own hands-on labs and want to keep them apart, put their sources in a folder named `labs-src/`. They build into `labs/`.

## How the sims are kept honest

In the particle sims, nothing is plotted from the law being taught. Pressure is counted from wall hits. Reaction happens one collision at a time. The laws appear on their own, with the scatter you expect from a small sample.

Each sim has an "About this model" panel that lists what the model does, what is simplified, and things to try.

## How to ask for a new sim

In a Claude chat that can see this folder, say what you want in ordinary words. For example:

> Make me a sim that shows how a buffer resists a change in pH when acid is added.

Claude reads `SKILL.md`, builds the sim, tests it, and gives you the file with a short note on what was checked and what is simplified.

## Using a sim in class

- Double-click the file. It opens in Chrome, Edge, Safari or Firefox.
- It works with no internet. Nothing is saved and nothing is sent anywhere.
- "Larger text" at the bottom of the page helps on a projector.
- Data tables can be copied into a spreadsheet or saved as a file.

## A note on AI and grading

These sims are teaching aids. They do not collect or mark student work. If you ever use AI with student work, the AI should only write a report. A human teacher audits that report and decides every grade and mark.

## Limits

These are models, not measurements. They are flat, slowed down and use a few hundred particles. Read the "What is simplified" list in each sim before relying on a number.

## License

Software (code and apps) is under the PolyForm Noncommercial License 1.0.0. Written materials (guides, worksheets, prompts, docs) are under CC BY-NC-SA 4.0. See LICENSE, LICENSE-CC-BY-NC-SA-4.0.txt and NOTICE at the top of the repository. Teachers, schools (public or private), districts, nonprofits and students may use, share and adapt all of it for free, with credit to Andrew Irvine. No selling and no paywalls. If you have a use that doesn't fit, open an issue and ask. This covers only Andrew Irvine's own work: bundled third-party libraries keep their own licenses (see NOTICE).
