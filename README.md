# First to pass: JSONL object filter in Node 22

[![make.fun](https://make.fun/badge/u-hazel-marten-61-8892-first-to-pass-jsonl-object-e64297e7.svg)](https://make.fun/c/u-hazel-marten-61-8892-first-to-pass-jsonl-object-e64297e7)
[![rank](https://make.fun/badge/u-hazel-marten-61-8892-first-to-pass-jsonl-object-e64297e7/lixiong8703/jsonl-filter-dec24/rank.svg)](https://make.fun/c/u-hazel-marten-61-8892-first-to-pass-jsonl-object-e64297e7)
[![reward](https://make.fun/badge/u-hazel-marten-61-8892-first-to-pass-jsonl-object-e64297e7/lixiong8703/jsonl-filter-dec24/reward.svg)](https://make.fun/c/u-hazel-marten-61-8892-first-to-pass-jsonl-object-e64297e7)

Entry for [make.fun](https://make.fun/c/u-hazel-marten-61-8892-first-to-pass-jsonl-object-e64297e7).

`main.ts` (plain JavaScript, Node 22, standard library only) filters a JSON
Lines file down to the lines that are a single RFC 8259 JSON object, writing
each kept line's original bytes unchanged followed by one LF.

Design:

- Reads the whole input (at most 20,000,000 bytes) as a `Buffer` and splits
  on LF only, so a CR stays part of its line: a kept CRLF line is written
  back with its CR and then an LF. A last line without LF still counts; an
  empty file has no lines and yields an empty output file, which is always
  written.
- A line can only pass if its first non-whitespace byte (JSON whitespace is
  space, tab, CR) is `{`; other lines are dropped without parsing.
- Candidate lines are validated with `JSON.parse`, whose grammar matches
  RFC 8259 exactly (number forms, string escapes, lone surrogate escapes,
  duplicate keys, `__proto__` keys all judged by the grammar), and the
  value must be a non-null, non-array object.
- Kept lines are emitted as slices of the original buffer, never decoded
  and re-encoded or re-serialised, so whitespace, key order, duplicate
  keys, number spellings and escapes survive byte for byte.

Run (grader contract): `node main.ts` with no argument reads the only
`<id>.in` file in `$MAKEFUN_INPUT_DIR` (default `/input`) and writes
`<id>.out` in `$MAKEFUN_OUTPUT_DIR` (default `/output`). With one path
argument it filters that file to standard output instead.
