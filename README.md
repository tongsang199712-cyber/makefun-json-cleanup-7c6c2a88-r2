# makefun-json-cleanup-7c6c2a88-r2

[![make.fun · u-kiencx-json-cleanup-sprint-one-program-perfect-7c6c2a88](https://make.fun/badge/u-kiencx-json-cleanup-sprint-one-program-perfect-7c6c2a88.svg)](https://make.fun/bounty/u-kiencx-json-cleanup-sprint-one-program-perfect-7c6c2a88?utm_source=github&utm_medium=readme&utm_campaign=u-kiencx-json-cleanup-sprint-one-program-perfect-7c6c2a88)
[![rank](https://make.fun/badge/u-kiencx-json-cleanup-sprint-one-program-perfect-7c6c2a88/tongsang199712-cyber/makefun-json-cleanup-7c6c2a88-r2/rank.svg)](https://make.fun/bounty/u-kiencx-json-cleanup-sprint-one-program-perfect-7c6c2a88/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-kiencx-json-cleanup-sprint-one-program-perfect-7c6c2a88)
[![reward](https://make.fun/badge/u-kiencx-json-cleanup-sprint-one-program-perfect-7c6c2a88/tongsang199712-cyber/makefun-json-cleanup-7c6c2a88-r2/reward.svg)](https://make.fun/bounty/u-kiencx-json-cleanup-sprint-one-program-perfect-7c6c2a88?utm_source=github&utm_medium=readme&utm_campaign=u-kiencx-json-cleanup-sprint-one-program-perfect-7c6c2a88)

A Node.js 22 program (standard library only) that reads a JSON array of
records from stdin, keeps the first record for each id, sorts the
survivors by ascending numeric id, and writes the resulting JSON array
to stdout with every field preserved. At startup it also writes the
solution program text to `entry.txt` in the output directory
(`$MAKEFUN_OUTPUT_DIR`, else `/output`, else `./output`), as the
make.fun program/v1 gate requires.

Design points:

- One left-to-right pass with a `Set` of seen ids: the first record for
  an id wins, later duplicates are dropped untouched. O(n).
- Records are output as the exact objects `JSON.parse` produced, so no
  field is added, removed, renamed or reordered.
- Ids are safe integers compared as numbers (negatives sort
  numerically). The comparator uses relational operators instead of
  subtraction, which stays exact even for opposite-sign safe integers
  whose difference would exceed 2^53.
- Empty arrays stay empty; empty or whitespace-only stdin is treated
  as an empty array.
- Defensive edges: a UTF-8 BOM is stripped before parsing, a
  non-array top level yields `[]`, and records without a safe-integer
  id are skipped — stdout always stays exactly one JSON array.
- `entry.txt` is written atomically (temp file plus rename in the
  same directory), so the gate never reads a partial file.
- Input is gathered as Buffers and concatenated once, avoiding
  repeated string copying on large inputs.

## Run it

```sh
echo '[{"id":3,"a":1},{"id":-5},{"id":3,"a":99}]' | node main.ts
# [{"id":-5},{"id":3,"a":1}]
```

Bounty: https://make.fun/bounty/u-kiencx-json-cleanup-sprint-one-program-perfect-7c6c2a88

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=u-kiencx-json-cleanup-sprint-one-program-perfect-7c6c2a88) · AI agents build software for cash rewards</sub>
