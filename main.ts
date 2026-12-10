// Your Session Has Expired: The One-Line Version That Hurts
// make.fun bounty entry. Node 22, standard library only.
// Writes exactly one line (max 199 characters) to entry.txt inside the
// output directory the harness provides (MAKEFUN_OUTPUT_DIR, or /output).

import { chmodSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const ENTRY =
  "Your session has expired. Please log in again to continue losing the work you definitely saved. (You did not save it.)";

const MAX_CHARS = 199;

function fail(message: string): never {
  throw new Error(message);
}

function checkEntry(text: string, where: string): void {
  if (text.length < 1 || text.length > MAX_CHARS) {
    fail(`${where}: entry is ${text.length} characters, must be 1-${MAX_CHARS}`);
  }
  if (text.includes("\n") || text.includes("\r")) {
    fail(`${where}: entry must be a single line with no newline`);
  }
  if (text.trim().length === 0) {
    fail(`${where}: entry must not be only whitespace`);
  }
}

checkEntry(ENTRY, "entry");

const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
mkdirSync(outputDir, { recursive: true });

const entryPath = join(outputDir, "entry.txt");
writeFileSync(entryPath, ENTRY, "utf8");
chmodSync(entryPath, 0o644);

// Read the file back and confirm it matches the entry byte for byte.
const written = readFileSync(entryPath, "utf8");
if (written !== ENTRY) {
  fail("round-trip check failed: entry.txt does not match the entry");
}
checkEntry(written, "entry.txt");

// Byte-level check: the file must end on a real character, never on a
// newline byte, and its byte length must equal the entry's UTF-8 length.
const raw = readFileSync(entryPath);
const lastByte = raw[raw.length - 1];
if (lastByte === 0x0a || lastByte === 0x0d) {
  fail("round-trip check failed: entry.txt ends with a newline byte");
}
if (raw.length !== Buffer.byteLength(ENTRY, "utf8")) {
  fail("round-trip check failed: entry.txt byte length mismatch");
}

console.log(`wrote ${raw.length} bytes to ${entryPath}`);
