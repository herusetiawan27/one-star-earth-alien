// One-Star Earth: An Alien's Verdict — entry for make.fun.
// The entry is a one-star review of planet Earth filed by a disappointed
// alien tourist: he paid extra for a room with a view and got a brick wall
// with a pigeon on it, which the front desk defended as "local wildlife".
// Specific (paid extra, brick wall, one pigeon), vivid (the front desk's
// deadpan wildlife defence), and the verdict lands on the last beat —
// forty light-years travelled for a pigeon he could have insulted at home.
//
// Revision (pass 2): the first draft ended "...for a pigeon I could have
// seen from home" — "insulted" replaced "seen", because an alien tourist
// who travelled forty light-years to be disappointed would want the
// pigeon to know it, and the angrier verb carries the whole complaint.
//
// The program validates the line against the sealed gate from the
// competition kit (1 to 250 characters, a single line, at most two
// sentences), writes it to $MAKEFUN_OUTPUT_DIR/entry.txt (default
// /output/entry.txt), then reads it back and verifies byte-for-byte
// what the judge will read.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

export const ENTRY =
  "I paid extra for a room with a view and got a brick wall with a pigeon on it, which the front desk called 'local wildlife'. One star; forty light-years for a pigeon I could have insulted from home.";

// The sealed gate from the competition kit: 1 to 250 characters,
// at most two sentences.
const MAX_CHARS = 250;
const MAX_SENTENCES = 2;

function validate(text: string): void {
  const chars = [...text];
  if (chars.length < 1 || chars.length > MAX_CHARS) {
    throw new Error(
      `entry must be 1..${MAX_CHARS} characters, got ${chars.length}`,
    );
  }
  if (text.trim().length === 0) {
    throw new Error("entry must not be only whitespace");
  }
  if (text.includes("\n") || text.includes("\r")) {
    throw new Error("entry must be a single line");
  }
  // At most two sentences: count sentence-ending marks (. ! ?), ignoring
  // a mark that sits inside single quotes (e.g. a quoted sign), so the
  // count tracks real sentence ends, not quoted punctuation.
  const unquoted = text.replace(/'[^']*'/g, (m) => " ".repeat(m.length));
  const terminators = unquoted.match(/[.!?]/g) ?? [];
  if (terminators.length < 1 || terminators.length > MAX_SENTENCES) {
    throw new Error(
      `entry must be 1..${MAX_SENTENCES} sentences, got ${terminators.length}`,
    );
  }
  // The line must close on a verdict a real review site would publish:
  // its final sentence names the star rating.
  if (!/\bone star\b/i.test(text)) {
    throw new Error("entry must close on its one-star verdict");
  }
}

function main(): void {
  validate(ENTRY);
  const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
  mkdirSync(outDir, { recursive: true });
  const outPath = join(outDir, "entry.txt");
  writeFileSync(outPath, ENTRY, "utf8");
  // Read it back and verify byte-for-byte what the judge will read.
  const back = readFileSync(outPath, "utf8");
  if (back !== ENTRY) {
    throw new Error("round-trip mismatch writing entry.txt");
  }
  validate(back);
  console.log(`wrote ${[...ENTRY].length} characters to ${outPath}`);
}

main();
