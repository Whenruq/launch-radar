# How Kiro was used

This is the honest account of how Kiro shaped this project, including the parts that did not happen.

## Spec first, code second

Before any code was written, the project was set up the Kiro way, with three folders under `.kiro/`:

- **Specs** (`.kiro/specs/launch-radar.md`): the goal, the data source, the exact scoring model, and the page layout. The formula, the clamps and the maturity curve were all fixed here first.
- **Steering** (`.kiro/steering/project.md`): the standing rules for the build. Zero runtime dependencies, deterministic output, free public data only, phone first UI, and every number on the page traceable to the spec.
- **Hooks** (`.kiro/hooks/`): the checks to run while building, a syntax check on save and a determinism check on the scoring model before commit.

The implementation then followed those files. `public/score.mjs` is a direct translation of the spec's formula, kept as pure functions so the same code runs in the browser and in the Node test. `test/score-check.mjs` is the determinism check from the hooks folder: it runs the model twice over a fixed sample and fails if the output moves, and it verifies one hand computed score.

## Where the spec changed during the build

Two refinements came from checking real DefiLlama data against the spec, and both were written back into the spec so the page stays traceable to it:

1. **The tokenless definition got stricter.** The first reading, no symbol or no CoinGecko id, swept in projects that clearly already have a token. The spec now requires both fields to be missing.
2. **The category multiples got a table.** The spec said "a category multiple clamped between 0.05 and 4" without naming values. After scoring the live data, exchanges and bridges with huge TVL crowded the top of the board, so the multiples were set per category, with exchanges, bridges and chains at the floor, and the full table was added to the spec.

## What was not used

The 4,000 credit Kiro request for this project was declined by the organisers because the project description on the request form was too short, and the request window had closed by the time the reply was sent. So no Kiro IDE, CLI or Web session with credits was used to generate this code. The build followed the spec first workflow documented in `.kiro/`, with the spec, steering and hook checks doing the steering, and the code written to match them. That is the whole story; nothing here claims a tool ran that did not.

## What was written by hand

Everything in this repository: the spec, the steering rules, the scoring module, the page, the local server, the test, and the video script. The demo video is rendered from live DefiLlama data by `video/make-video.py`, which calls the project's own scoring module so the numbers in the video always match the page.
