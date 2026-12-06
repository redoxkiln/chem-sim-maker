# Student red-team review

Done before anything was made public. A fresh reviewer, with no part in building the project, read both projects (the sim maker and the finished sims) from two points of view: a motivated student looking for an unfair edge, and a privacy and policy check.

## What was looked at

Every source file for the sims, the engine, the build script, the instructions for the AI, the tests, the READMEs and license files. All 46 built pages were rebuilt from source and compared: each is identical to its source build, so the pages hold nothing extra.

## Findings

| # | What a student might try | Result | Action |
|---|---|---|---|
| 1 | Look for answer keys, test questions or grading schemes | None exist. Practice questions are made at random inside each sim with instant feedback. "Things to try" prompts are open questions with no answers given. | None needed |
| 2 | Find the value of an "unknown" or "mystery" sample | Chosen at random each time. A student who opens the browser's developer tools can read it from the running page. | Treat unknown modes as practice, not as graded tasks. |
| 3 | Use reveal switches to skip the work | They are plain controls anyone can use. | By design. Not suitable as the only evidence for a grade. |
| 4 | Learn something about a real school, class or teacher | Nothing names a school, course, class, teacher, student, room or date. One course name in the AI instructions was found and removed. | Fixed |
| 5 | Get a page to send or save data | Every page blocks all network use and saves nothing. No page contains a web address. | None needed |
| 6 | Match a sim to a graded lab | Several sims model classic labs in a general way, with random unknowns. A teacher who grades the same lab should check that the starting numbers differ from their own handout. | Owner to confirm |

Smaller fixes made after the review: a leftover development path in a test file, unclear setup steps for the optional checks, project names in the license files, three sim names in the README, and a fuller list of data sources.

## Grading

No part of this project grades student work. If a teacher uses AI alongside student work from a sim, the AI only writes a report. The teacher audits the report and decides every grade and mark.

## Second review: six lab sims added

Six sims that each follow one common hands-on lab were added later and reviewed the same way by a fresh reviewer. No school details, handout wording, scoring language or web addresses were found. Unknowns are chosen at random, and worked steps are off until a student switches them on. Fixes made: a safety note in every lab sim (the lighter gas sim says plainly not to try it at home), three accuracy claims in the README corrected, and a few wording changes for accuracy.
