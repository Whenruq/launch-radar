# Spec: Launch Radar dashboard

## Goal

One page that ranks tokenless crypto protocols by how close they look to a token launch, using only free public data.

## Data source

DefiLlama public API (protocols list). No API key, no paid tier.

## Scoring model

For each protocol without a token:

- Base value from TVL, scaled by a category multiple clamped between 0.05 and 4.
- Growth factor from 7 day TVL change, clamped between minus 50 percent and plus 100 percent, weighted 0.6.
- Maturity factor from protocol age in days, saturating at 1460 days, multiplier from 0.55 up to 1.00.

Score = TVL x multiple x growth x maturity. The model must be deterministic: same input data, same output ranking, byte for byte.

## Tokenless definition

A protocol counts as tokenless only when DefiLlama shows no token symbol AND no CoinGecko id. The looser reading (either field missing) sweeps in projects that already have a token, so the strict reading is the one the board uses.

## Category multiples

The multiple expresses how plausible a token launch is as the next move for that category. Infrastructure that does not launch tokens in this sense sits at the floor.

- 1.5: Launchpad
- 1.4: AI Agents
- 1.3: Derivatives
- 1.2: Dexs, Prediction Market, Restaking, Liquid Restaking
- 1.1: Lending, Yield Aggregator, Options
- 1.0: Liquid Staking, Yield, CDP, Synthetics, Gaming, SoFi, DEX Aggregator
- 0.9: RWA, Risk Curators, Onchain Capital Allocator, Basis Trading, Leveraged Farming, Liquidity Manager, Privacy, Staking Pool
- 0.8: Farm, Indexes, Payments, NFT Marketplace, NFT Lending, and any category not listed here
- 0.7: Insurance
- 0.5: Governance Incentives
- 0.4: Oracle
- 0.3: CeDeFi, Services, Interface
- 0.08: Bridge, Cross Chain Bridge
- 0.05: Canonical Bridge, CEX, Chain

## Missing data

- Missing 7 day change counts as flat growth.
- Missing listing date counts as age zero, so maturity sits at the 0.55 floor, and the page shows the age as unknown.

## Page

- Dark theme with a haunted Halloween feel (Costume Contest category).
- Ranked table: protocol name, chain, TVL, 7 day change, age, score.
- One short line under the table explaining the model in plain words.

## Out of scope

No wallet connection. No trading. No user accounts. No paid data sources.
