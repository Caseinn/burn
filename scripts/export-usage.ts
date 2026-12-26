import { buildUsageSnapshot, resolveDatabasePath, writeUsageSnapshot } from './usage-snapshot';

function main(): void {
  const dbPath = resolveDatabasePath(process.argv[2]);
  const snapshot = buildUsageSnapshot(dbPath);
  const output = writeUsageSnapshot(snapshot);
  const modelPairs = new Set(snapshot.daily.flatMap((day) => Object.keys(day.models))).size;

  console.log(`Wrote ${output}`);
  console.log(
    `${snapshot.daily.length} active days · ${snapshot.meta.totalRequests.toLocaleString()} requests · $${snapshot.meta.totalCost.toFixed(2)} · ${modelPairs} provider/model pairs`,
  );
}

main();
