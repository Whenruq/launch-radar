// Launch Radar scoring model.
// Implements .kiro/specs/launch-radar.md exactly:
//   Score = TVL x category multiple x growth factor x maturity factor
// - Category multiple is clamped between 0.05 and 4.
// - Growth factor comes from the 7 day TVL change, clamped between
//   minus 50 percent and plus 100 percent, weighted 0.6.
// - Maturity factor comes from protocol age in days, saturating at
//   1460 days, multiplier from 0.55 up to 1.00.
// Pure functions only: no DOM, no network, no randomness. The caller
// passes the current time so results are reproducible in tests.

export const CATEGORY_MULTIPLES = {
  "Launchpad": 1.5,
  "AI Agents": 1.4,
  "Derivatives": 1.3,
  "Dexs": 1.2,
  "Prediction Market": 1.2,
  "Restaking": 1.2,
  "Liquid Restaking": 1.2,
  "Lending": 1.1,
  "Yield Aggregator": 1.1,
  "Options": 1.1,
  "Liquid Staking": 1.0,
  "Yield": 1.0,
  "CDP": 1.0,
  "Synthetics": 1.0,
  "Gaming": 1.0,
  "SoFi": 1.0,
  "DEX Aggregator": 1.0,
  "RWA": 0.9,
  "Risk Curators": 0.9,
  "Onchain Capital Allocator": 0.9,
  "Basis Trading": 0.9,
  "Leveraged Farming": 0.9,
  "Liquidity Manager": 0.9,
  "Privacy": 0.9,
  "Staking Pool": 0.9,
  "Farm": 0.8,
  "Indexes": 0.8,
  "Payments": 0.8,
  "NFT Marketplace": 0.8,
  "NFT Lending": 0.8,
  "Insurance": 0.7,
  "Governance Incentives": 0.5,
  "Oracle": 0.4,
  "CeDeFi": 0.3,
  "Services": 0.3,
  "Interface": 0.3,
  "Bridge": 0.08,
  "Cross Chain Bridge": 0.08,
  "Canonical Bridge": 0.05,
  "CEX": 0.05,
  "Chain": 0.05
};

export const DEFAULT_MULTIPLE = 0.8;

export function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

// A protocol counts as tokenless only when DefiLlama shows no token
// symbol AND no CoinGecko id. The looser reading (either one missing)
// sweeps in projects that clearly already have a token.
export function isTokenless(protocol) {
  const noSymbol = !protocol.symbol || protocol.symbol === "-";
  const noGecko = !protocol.gecko_id;
  return noSymbol && noGecko;
}

export function scoreProtocol(protocol, nowSec) {
  const multiple = clamp(
    CATEGORY_MULTIPLES[protocol.category] ?? DEFAULT_MULTIPLE,
    0.05,
    4
  );

  const rawChange = protocol.change_7d;
  const change7d =
    rawChange === null || rawChange === undefined
      ? 0
      : clamp(rawChange, -50, 100);
  const growth = 1 + 0.6 * (change7d / 100);

  const hasAge = typeof protocol.listedAt === "number" && protocol.listedAt > 0;
  const ageDays = hasAge
    ? Math.max(0, Math.floor((nowSec - protocol.listedAt) / 86400))
    : null;
  const maturity =
    0.55 + 0.45 * (Math.min(ageDays ?? 0, 1460) / 1460);

  const score = protocol.tvl * multiple * growth * maturity;

  return { score, multiple, growth, maturity, ageDays, change7d };
}

// Rank tokenless protocols with TVL above zero. Ties break by TVL,
// then by name, so the same input always produces the same board.
export function rankProtocols(protocols, nowSec, limit = 25) {
  return protocols
    .filter((p) => isTokenless(p) && typeof p.tvl === "number" && p.tvl > 0)
    .map((p) => ({ ...p, ...scoreProtocol(p, nowSec) }))
    .sort(
      (a, b) =>
        b.score - a.score ||
        b.tvl - a.tvl ||
        String(a.name).localeCompare(String(b.name))
    )
    .slice(0, limit);
}
