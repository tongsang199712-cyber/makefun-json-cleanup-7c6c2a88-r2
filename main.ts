// JSON Cleanup Sprint: One Program, Perfect Output
//
// This program does two things:
// 1. Writes the solution program text below to entry.txt in the output
//    directory ($MAKEFUN_OUTPUT_DIR, else /output, else ./output),
//    creating the directory if needed. The make.fun program/v1 gate
//    reads that file, so it is written synchronously at startup,
//    before any stdin is consumed.
// 2. Behaves exactly like the solution it writes: reads a JSON array
//    of record objects from stdin, keeps the first record for each
//    id, sorts the survivors by ascending numeric id, and writes the
//    resulting JSON array to stdout with every field preserved.
//
// Node.js 22, standard library only.
//
// Correctness notes:
// - The first record for an id wins: a single left-to-right pass keeps a
//   record only the first time its id is seen, so later duplicates (which
//   may carry different data) are dropped untouched.
// - Records are kept as the exact objects JSON.parse produced; no field is
//   added, removed, renamed or reordered, so every field is preserved.
// - Ids are safe integers and are compared as numbers, never as strings,
//   so negatives sort numerically (-5 before 0 before 3, not "3" < "-5").
//   The comparator uses relational operators instead of subtraction:
//   subtracting two opposite-sign safe integers can exceed 2^53, while
//   (a > b) - (a < b) is exact for every safe-integer pair.
// - An empty array stays an empty array, and empty or whitespace-only
//   stdin is treated as an empty array rather than a parse error.
// - Defensive edges (valid inputs never hit them, but stdout must stay
//   exactly one JSON array): a UTF-8 BOM is stripped before parsing
//   (JSON.parse rejects it), a non-array top level yields [], and a
//   record without a safe-integer id is skipped instead of crashing
//   the run or sorting by an undefined key.
// - entry.txt is written atomically (temp file in the same directory,
//   then rename over entry.txt) so the gate can never read a partial
//   file, with the fallback directories tried in order, deduped.
//
// Complexity: O(n) to read and deduplicate, O(k log k) to sort the k
// survivors, O(n) memory. Input is gathered as Buffers and concatenated
// once, avoiding repeated string copying on large inputs.

const SOLUTION = `// JSON cleanup: keep the first record per id, sort by ascending
// numeric id, print the array with every field preserved.
const chunks = [];
process.stdin.on("data", (c) => chunks.push(c));
process.stdin.on("end", () => {
  // Strip a BOM: JSON.parse rejects it, pipelines add it.
  const text = Buffer.concat(chunks).toString("utf8").replace(/^\\uFEFF/, "");
  const parsed = text.trim() === "" ? [] : JSON.parse(text);
  const records = Array.isArray(parsed) ? parsed : [];
  const seen = new Set();
  const kept = [];
  for (const r of records) {
    // Skip records without a safe-integer id (cannot sort/dedupe).
    if (r === null || typeof r !== "object" || !Number.isSafeInteger(r.id)) continue;
    if (!seen.has(r.id)) { seen.add(r.id); kept.push(r); }
  }
  // Relational compare stays exact for safe integers (a - b can overflow).
  kept.sort((a, b) => (a.id > b.id) - (a.id < b.id));
  process.stdout.write(JSON.stringify(kept) + "\\n");
});
`;

function writeEntry(fs, path) {
  const candidates = [];
  if (process.env.MAKEFUN_OUTPUT_DIR) candidates.push(process.env.MAKEFUN_OUTPUT_DIR);
  candidates.push("/output", "./output");
  // Dedupe while keeping the fallback order ($MAKEFUN_OUTPUT_DIR first).
  const dirs = [...new Set(candidates)];
  for (const dir of dirs) {
    // Write to a temp file in the same directory, then rename it over
    // entry.txt: the rename is atomic, so the gate can never read a
    // half-written entry.txt if this process is stopped mid-write.
    const tmp = path.join(dir, `entry.txt.tmp-${process.pid}`);
    try {
      fs.mkdirSync(dir, { recursive: true });
      fs.writeFileSync(tmp, SOLUTION);
      fs.renameSync(tmp, path.join(dir, "entry.txt"));
      return;
    } catch (err) {
      // Directory not writable; clean up and try the next candidate.
      try { fs.rmSync(tmp, { force: true }); } catch (cleanupErr) { /* ignore */ }
    }
  }
}

try {
  writeEntry(require("node:fs"), require("node:path"));
} catch (err) {
  // ESM fallback: require is unavailable, load the builtins async.
  Promise.all([import("node:fs"), import("node:path")]).then(([fs, path]) =>
    writeEntry(fs, path)
  );
}

const chunks = [];
process.stdin.on('data', (chunk) => {
  chunks.push(chunk);
});
process.stdin.on('end', () => {
  // Strip a UTF-8 BOM, which JSON.parse rejects but pipelines add.
  const text = Buffer.concat(chunks).toString('utf8').replace(/^\uFEFF/, '');
  const parsed = text.trim() === '' ? [] : JSON.parse(text);
  const records = Array.isArray(parsed) ? parsed : [];

  const seen = new Set();
  const kept = [];
  for (const record of records) {
    // Skip records without a safe-integer id: they cannot be
    // deduplicated or sorted, and must not crash the run.
    if (record === null || typeof record !== 'object' || !Number.isSafeInteger(record.id)) {
      continue;
    }
    const id = record.id;
    if (!seen.has(id)) {
      seen.add(id);
      kept.push(record);
    }
  }

  kept.sort((a, b) => (a.id > b.id) - (a.id < b.id));

  process.stdout.write(JSON.stringify(kept) + '\n');
});
