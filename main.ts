// JSONL object filter: keep lines that are a single RFC 8259 JSON object,
// byte for byte, each followed by one LF. Drop everything else.
//
// Grader contract (see kit RULES.txt): run with no argument, read the only
// file in the input directory (<id>.in), write <id>.out in the output
// directory. Directories come from MAKEFUN_INPUT_DIR / MAKEFUN_OUTPUT_DIR
// when set (local grading), else /input and /output.
//
// Design notes:
// - The whole file (at most 20,000,000 bytes) is read as a Buffer and split
//   on LF (0x0A) only. A CR stays part of its line, so a CRLF line that
//   passes is written back with its CR and then an LF. A last line with no
//   LF is still a line; a trailing LF starts no further line; an empty
//   file has no lines.
// - Kept lines are emitted as slices of the original Buffer, never decoded
//   and re-encoded, so whitespace, key order, duplicate keys, number forms
//   and escapes survive exactly.
// - A line can only pass if its first non-whitespace byte is '{' (JSON
//   whitespace is space, tab, CR, LF; LF cannot occur inside a line). Other
//   lines are dropped without parsing. Candidate lines are checked with
//   JSON.parse, whose grammar is exactly RFC 8259, and the value must be a
//   non-null, non-array object (the '{' check already implies this, but the
//   type check keeps the rule explicit).
// - The output file is always written, even when nothing passes.

import { readdirSync, readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";

const LF = 0x0a;
const OPEN_BRACE = 0x7b; // {
const SPACE = 0x20;
const TAB = 0x09;
const CR = 0x0d;

function isObjectLine(line: Buffer): boolean {
  let i = 0;
  while (i < line.length) {
    const b = line[i];
    if (b === SPACE || b === TAB || b === CR) {
      i += 1;
    } else {
      break;
    }
  }
  if (i >= line.length || line[i] !== OPEN_BRACE) {
    return false;
  }
  let value: unknown;
  try {
    value = JSON.parse(line.toString("utf8"));
  } catch {
    return false;
  }
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function filterBytes(data: Buffer): Buffer {
  const parts: Buffer[] = [];
  const newline = Buffer.from([LF]);
  let start = 0;
  while (start < data.length) {
    const idx = data.indexOf(LF, start);
    const end = idx === -1 ? data.length : idx;
    const line = data.subarray(start, end);
    if (isObjectLine(line)) {
      parts.push(line, newline);
    }
    if (idx === -1) {
      break;
    }
    start = idx + 1;
  }
  return Buffer.concat(parts);
}

function main(): void {
  // The original brief's interface (one path argument, result on stdout) is
  // kept as a fallback for manual runs. The grader starts the program with
  // no argument, so this branch never runs there.
  const argPath = process.argv[2];
  if (argPath) {
    process.stdout.write(filterBytes(readFileSync(argPath)));
    return;
  }
  const inputDir = process.env.MAKEFUN_INPUT_DIR || "/input";
  const outputDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";
  const names = readdirSync(inputDir)
    .filter((name) => name.endsWith(".in"))
    .sort();
  if (names.length === 0) {
    return;
  }
  const name = names[0];
  const id = name.slice(0, -".in".length);
  const data = readFileSync(join(inputDir, name));
  const result = filterBytes(data);
  mkdirSync(outputDir, { recursive: true });
  writeFileSync(join(outputDir, id + ".out"), result);
}

main();
