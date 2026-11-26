// The Funniest Excuse for Skipping a Meeting — make.fun program/v1 entry.
//
// Writes one excuse line (at most MAX_CHARS characters) to entry.txt in
// the output directory. No network, no secrets, no reads outside this
// repository. The line itself is the entry: a polite apology that turns
// on a "hard conflict" — the conflict is doing the actual work the
// meeting is about. No stock wifi, cat or dentist excuse: the humour is
// the meeting losing to the work it exists to discuss.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

// The sealed scorer's gate for this competition: 1 to 200 characters.
const MAX_CHARS = 200;

// The excuse: it opens like a normal apology, then the twist lands —
// the "hard conflict" is the real work itself, which is exactly what
// the meeting was supposed to be about.
const ENTRY =
  "Sorry, I can't make it, I have a hard conflict: at this exact time I'm doing the actual work this meeting is about.";

// Gate the line the same way the sealed scorer does: UTF-8 text of
// 1 to MAX_CHARS characters, not whitespace-only, and no em dash.
// Returns the validated character count so the caller can report it.
function validateEntry(text: string): { chars: number } {
  const chars = [...text].length;
  const problems: string[] = [];
  if (chars < 1 || chars > MAX_CHARS) {
    problems.push(`entry is ${chars} characters, outside the 1-${MAX_CHARS} gate`);
  }
  if (text.trim().length === 0) {
    problems.push("entry is whitespace-only");
  }
  if (text.includes("\u2014")) {
    problems.push("entry contains an em dash");
  }
  if (/[\r\n]/.test(text)) {
    problems.push("entry must be exactly one line");
  }
  if (problems.length > 0) {
    throw new Error(problems.join("; "));
  }
  return { chars };
}

// Validate, write, then read back and re-validate: a stray newline or
// a partial write must fail loudly, not ship.
function writeAndVerify(entry: string, outDir: string): { chars: number; outPath: string } {
  const { chars } = validateEntry(entry);
  mkdirSync(outDir, { recursive: true });
  const outPath = join(outDir, "entry.txt");
  writeFileSync(outPath, entry, "utf8");
  const written = readFileSync(outPath, "utf8");
  if (written !== entry) {
    throw new Error("entry.txt on disk does not match the gated entry");
  }
  validateEntry(written);
  return { chars, outPath };
}

const outDir =
  process.env.MAKEFUN_OUTPUT_DIR ?? process.env.OUTPUT_DIR ?? "/output";
const { chars, outPath } = writeAndVerify(ENTRY, outDir);

console.log(`wrote ${chars} characters to ${outPath}`);
