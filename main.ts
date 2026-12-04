// Turn $25 Into More in 7 Days — one-line entry generator.
// Zero dependencies, Node stdlib only. Prints the entry line and writes it
// to entry.txt so the exact submitted text can be checked byte for byte.
// The output directory comes from MAKEFUN_OUTPUT_DIR when set (the grader
// runs with a read-only /bot and a writable /output mount); otherwise it
// falls back to out/ next to this file. The file is chmod'ed 0644 and read
// back to confirm it matches the entry exactly.

import { chmodSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const HERE = dirname(fileURLToPath(import.meta.url));
// The grader mounts /bot read-only and hands us a writable output directory
// through MAKEFUN_OUTPUT_DIR; fall back to a local out/ folder when unset.
const OUT_DIR = process.env.MAKEFUN_OUTPUT_DIR || join(HERE, "out");
const OUT_FILE = join(OUT_DIR, "entry.txt");

// Step 1 — Fix the budget: the whole plan spends exactly the $25 we start with.
const BUDGET = 25;

// Step 2 — Pick the route: flip used board games, bought cheap in person,
// resold online. No skill, licence or waiting period needed; the first step
// (walk into a thrift store) can start within the hour.
const BUY_EACH = 5; // dollars per game at a thrift store
const GAMES = BUDGET / BUY_EACH; // 5 games for the full $25

// Step 3 — Set the resale price: $12 each on eBay is a normal asking price
// for a complete used family board game, roughly 2.4x the buy price.
const SELL_EACH = 12;

// Step 4 — Be honest about the week: only 3 of the 5 games need to sell in
// 7 days. Gross is 3 x $12 = $36; eBay fees plus postage run about $5 total
// on three small sales, leaving $31 in hand — a $6 profit — and the two
// unsold games are still listed, so the upside is not spent.
const EXPECTED_SALES = 3;
const FEES = 5;
const gross = EXPECTED_SALES * SELL_EACH;
const net = gross - FEES;
const profit = net - BUDGET;
const UNSOLD = GAMES - EXPECTED_SALES; // 2 games still listed after day 7

// Step 5 — Write the entry as ONE line under 200 characters: the route, the
// prices, the 7-day sales assumption, the profit, and the leftover stock.
const entry =
  `Buy five $5 used board games at a thrift store today, list each at $12 on eBay tonight; ` +
  `sell ${EXPECTED_SALES} by day 7 for $${gross}, keep $${profit} profit after ~$${FEES} fees, ` +
  `and the other ${UNSOLD} stay listed.`;

// Step 6 — Validate before emitting: one line, no more than 200 characters.
if (entry.includes("\n")) throw new Error("entry must be a single line");
if (entry.length > 200) {
  throw new Error(`entry is ${entry.length} chars, over the 200 limit`);
}

// Step 7 — Emit: print to stdout and write the file. Create the output
// directory (safe when it already exists) and clear only the entries inside
// it, never the directory itself: in the grader /output is a mount point
// owned by root, so removing, renaming or chmod'ing it would fail.
mkdirSync(OUT_DIR, { recursive: true });
for (const f of ["entry.txt"]) {
  const p = join(OUT_DIR, f);
  try {
    rmSync(p, { force: true });
  } catch {
    // stale file that cannot be removed is not fatal; overwrite below
  }
}
writeFileSync(OUT_FILE, entry + "\n", "utf8");
chmodSync(OUT_FILE, 0o644);

// Step 8 — Verify: read the file back and confirm it is byte-identical to
// the entry we validated, so a grader running as a different user still
// reads exactly what we intended.
const back = readFileSync(OUT_FILE, "utf8");
if (back !== entry + "\n") {
  throw new Error("entry.txt round-trip mismatch");
}
console.log(entry);
console.log(`chars: ${entry.length}`);
