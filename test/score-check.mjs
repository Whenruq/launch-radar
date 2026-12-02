// Determinism and sanity check for the scoring model.
// Run: node test/score-check.mjs [path-to-protocols.json]
// With no argument it uses a small fixed sample; with a path it scores
// a real DefiLlama protocols dump and prints the top of the board.

import { readFile } from "node:fs/promises";
import { rankProtocols, scoreProtocol, isTokenless } from "../public/score.mjs";

const FIXED_NOW = 1796000000; // fixed reference time for the sample check

const sample = [
  { name: "Alpha DEX", symbol: "-", gecko_id: null, category: "Dexs", chain: "Ethereum", tvl: 500_000_000, change_7d: 10, listedAt: FIXED_NOW - 730 * 86400 },
  { name: "Beta CEX", symbol: "-", gecko_id: null, category: "CEX", chain: "Multi-Chain", tvl: 10_000_000_000, change_7d: 0, listedAt: FIXED_NOW - 1460 * 86400 },
  { name: "Gamma Lending", symbol: null, gecko_id: null, category: "Lending", chain: "Base", tvl: 200_000_000, change_7d: null, listedAt: null },
  { name: "Delta Has Token", symbol: "DLT", gecko_id: "delta", category: "Dexs", chain: "Ethereum", tvl: 900_000_000, change_7d: 5, listedAt: FIXED_NOW - 100 * 86400 },
  { name: "Epsilon Loose", symbol: "EPS", gecko_id: null, category: "Dexs", chain: "Ethereum", tvl: 800_000_000, change_7d: 5, listedAt: FIXED_NOW - 100 * 86400 }
];

function assert(cond, msg) {
  if (!cond) {
    console.error("FAIL:", msg);
    process.exit(1);
  }
}

// Strict tokenless definition: a symbol alone is enough to exclude.
assert(isTokenless(sample[0]) === true, "Alpha DEX should be tokenless");
assert(isTokenless(sample[3]) === false, "Delta Has Token must be excluded");
assert(isTokenless(sample[4]) === false, "Epsilon Loose has a symbol, must be excluded");

// Determinism: two runs over the same input produce identical output.
const run1 = rankProtocols(sample, FIXED_NOW, 25);
const run2 = rankProtocols(sample, FIXED_NOW, 25);
assert(JSON.stringify(run1) === JSON.stringify(run2), "ranking must be deterministic");
assert(run1.length === 3, "only the three tokenless protocols should rank");

// Hand-computed expectation for Alpha DEX:
// multiple 1.2 (Dexs), growth 1 + 0.6*0.10 = 1.06,
// maturity 0.55 + 0.45*(730/1460) = 0.775
// score = 500,000,000 * 1.2 * 1.06 * 0.775 = 492,900,000
const alpha = scoreProtocol(sample[0], FIXED_NOW);
assert(Math.abs(alpha.score - 492_900_000) < 1, `Alpha score mismatch: ${alpha.score}`);

// Missing change_7d counts as 0 growth; missing listedAt counts as age 0.
const gamma = scoreProtocol(sample[2], FIXED_NOW);
assert(gamma.growth === 1, "missing change_7d should give growth 1");
assert(gamma.maturity === 0.55, "missing listedAt should give maturity 0.55");
assert(gamma.ageDays === null, "missing listedAt should give ageDays null");

console.log("Sample checks passed.");
console.log("Sample board:", run1.map((p) => p.name).join(" > "));

const dumpPath = process.argv[2];
if (dumpPath) {
  const protocols = JSON.parse(await readFile(dumpPath, "utf8"));
  const nowSec = Math.floor(Date.now() / 1000);
  const board = rankProtocols(protocols, nowSec, 25);
  const tokenlessCount = protocols.filter(
    (p) => isTokenless(p) && typeof p.tvl === "number" && p.tvl > 0
  ).length;
  console.log(`\nReal data: ${protocols.length} protocols, ${tokenlessCount} tokenless with TVL > 0.`);
  board.forEach((p, i) => {
    const tvl = p.tvl >= 1e9 ? `$${(p.tvl / 1e9).toFixed(2)}B` : `$${(p.tvl / 1e6).toFixed(1)}M`;
    const chg = p.change_7d === null || p.change_7d === undefined ? "n/a" : `${p.change_7d.toFixed(1)}%`;
    const age = p.ageDays === null ? "unknown" : `${p.ageDays}d`;
    console.log(
      `${String(i + 1).padStart(2)}. ${p.name} [${p.category}] ${p.chain} TVL ${tvl} 7d ${chg} age ${age} score ${(p.score / 1e6).toFixed(1)}M`
    );
  });
}
