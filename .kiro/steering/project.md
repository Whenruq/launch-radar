# Project steering

- Zero runtime dependencies. Plain Node.js only, so the project runs anywhere with `node src/server.mjs`.
- Deterministic output. No randomness, no timestamps inside computed results.
- Free public data only. DefiLlama API, no keys, no paid services.
- Keep the UI dark and readable on a phone screen first, desktop second.
- Every number shown on the page must be traceable to the scoring model in `.kiro/specs/launch-radar.md`.
