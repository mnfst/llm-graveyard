// npm run scout:import -- --snapshot <file or URL> [--report file.md] [--result file.json]
//                         [--allow-removals] [--dry-run] [--root dir]
// Brings the scout's snapshot into the catalogue without overwriting a
// person's edits (src/scout/merge.ts), then checks the whole catalogue loads.
import { writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { loadCatalog } from "../data/load.js";
import { ImportRefused, importSnapshot } from "./apply.js";
import { countsOf, needsReview, reportOf } from "./report.js";
import { readSnapshot } from "./snapshot.js";

export const DEFAULT_SNAPSHOT_URL = "https://admin.okapi.bot/api/export/snapshot";

interface Args {
  snapshot: string;
  root: string;
  report?: string;
  result?: string;
  allowRemovals: boolean;
  dryRun: boolean;
}

export function parseArgs(argv: string[], env = process.env): Args {
  const value = (flag: string) => {
    const at = argv.indexOf(flag);
    return at >= 0 ? argv[at + 1] : undefined;
  };
  return {
    // an unset variable reaches a workflow as an empty string: "||", not "??"
    snapshot:
      value("--snapshot") ||
      env.OKAPI_SNAPSHOT_FILE ||
      env.OKAPI_SNAPSHOT_URL ||
      DEFAULT_SNAPSHOT_URL,
    root: resolve(value("--root") ?? "."),
    report: value("--report"),
    result: value("--result"),
    allowRemovals: argv.includes("--allow-removals"),
    dryRun: argv.includes("--dry-run"),
  };
}

export async function main(argv: string[]): Promise<number> {
  const args = parseArgs(argv);
  const snapshot = await readSnapshot(args.snapshot);
  const result = importSnapshot(args.root, snapshot, {
    allowRemovals: args.allowRemovals,
    dryRun: args.dryRun,
  });
  const counts = countsOf(result);
  const report = reportOf(result);
  if (args.report) writeFileSync(args.report, report);
  if (args.result)
    writeFileSync(
      args.result,
      `${JSON.stringify({ ...counts, needsReview: needsReview(counts) }, null, 2)}\n`,
    );
  console.log(report.split("\n")[0]);
  if (needsReview(counts))
    console.log(
      `${counts.conflicts} conflicts, ${counts.adopted} kept against the scout, ${counts.rejected} left untouched: read the report.`,
    );
  if (!args.dryRun) loadCatalog(args.root);
  return 0;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  main(process.argv.slice(2)).then(
    (code) => process.exit(code),
    (err) => {
      console.error(err instanceof ImportRefused ? err.message : err);
      process.exit(1);
    },
  );
}
