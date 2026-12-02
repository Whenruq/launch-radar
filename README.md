# Launch Radar

A small dark dashboard that watches crypto protocols which have not launched a token yet, and ranks them by how close they look to a launch.

It reads free public data from DefiLlama, runs one transparent scoring model, and shows the ranked board on a single page with a haunted Halloween look. No wallet connection, no trading, no accounts, no paid data.

## What it does

Launch Radar scans the full DefiLlama protocols list (over 9,000 protocols), keeps the ones that show no token symbol and no CoinGecko id, and scores each one with a simple formula:

`score = TVL × category multiple × growth factor × maturity factor`

- **Category multiple** (0.05 to 4): categories that commonly launch tokens, like launchpads, derivatives and DEXs, weigh most. Centralised exchanges, bridges and chains sit at the floor, because a token launch is not their next move.
- **Growth factor**: the 7 day TVL change, clamped between −50% and +100%, weighted 0.6. Missing data counts as flat.
- **Maturity factor**: protocol age in days, saturating at 1,460 days, lifting the score from 0.55 up to 1.00. Unknown age counts as brand new.

The board shows the top 25 with name, category, chain, TVL, 7 day change, age and score. The model is deterministic: same input data, same board, every time.

## Why I built it

Token launches are usually announced after the fact. The signals that a launch is coming, growing TVL, a young but established protocol, rising usage, are public but scattered across thousands of listings. I wanted one page that lines those signals up so anyone can see which projects look closest to launching, and why.

## Running it

```
node src/server.mjs
```

Then open http://localhost:3000. There are no dependencies beyond Node itself. The page fetches DefiLlama data in the browser, so the same files in `public/` can also be hosted as a static site, for example on GitHub Pages.

To check the scoring model against a fixed sample and a real data dump:

```
node test/score-check.mjs
```

## How Kiro was used

The project was built spec first. The `.kiro` folder in this repository holds the spec for the scoring model and the page (`.kiro/specs/launch-radar.md`), the project steering rules (`.kiro/steering/project.md`), and the development checks (`.kiro/hooks/`). The spec was written before the code, the implementation follows it, and where the build refined the model, the spec was updated to match. The full account, including what was not used, is in `docs/kiro-writeup.md`.

## Status

Built fresh in this repository during the Kiroween 2026 submission period (30 October to 4 December 2026). Category: Costume Contest.

## Submission checklist

- Public GitHub repository with the MIT license visible.
- `.kiro` folder at the repository root with specs, steering and hooks. It is tracked by git and not gitignored.
- Working app URL (static hosting of `public/`).
- Text description of the project (this file).
- Demo video under 3 minutes, public on YouTube. The rendered file is `demo-video.mp4` in this repository; `video/make-video.py` rebuilds it from live data.
- Kiro write-up in `docs/kiro-writeup.md`.
- New project, built during the submission period. No pre-existing code was reused; the scoring model was written for this project from the spec in `.kiro/specs/launch-radar.md`.

Deadline: Saturday 5 December 2026, 05:00 WIB.
