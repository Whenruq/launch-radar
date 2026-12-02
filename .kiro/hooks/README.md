# Hooks

The development checks for this project. Both were run during the build, and both can be run again at any time from the repository root.

## On save of `src/` or `public/` files: syntax check

```
node --check src/server.mjs
node --check public/score.mjs
```

Catches a broken file before it reaches the browser or the server.

## Before commit: scoring model determinism check

```
node test/score-check.mjs
```

Runs the scoring model twice over a fixed sample and fails if the output differs, verifies one hand computed score, and checks the strict tokenless definition. Pass a DefiLlama protocols dump as an argument to also print the live board:

```
node test/score-check.mjs protocols.json
```
