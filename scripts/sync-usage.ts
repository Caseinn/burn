import { put } from '@vercel/blob';
import { buildUsageSnapshot, resolveDatabasePath, writeUsageSnapshot } from './usage-snapshot';

const DEFAULT_PATHNAME = 'usage.json';
const CACHE_MAX_AGE_SECONDS = 60;

async function main(): Promise<void> {
  const token = process.env.BLOB_READ_WRITE_TOKEN;
  if (!token) {
    throw new Error('Missing BLOB_READ_WRITE_TOKEN in environment.');
  }

  const dbPath = resolveDatabasePath(process.argv[2]);
  const snapshot = buildUsageSnapshot(dbPath);
  const output = writeUsageSnapshot(snapshot);
  const pathname = process.env.BLOB_USAGE_PATHNAME || DEFAULT_PATHNAME;

  const blob = await put(pathname, JSON.stringify(snapshot), {
    access: 'private',
    addRandomSuffix: false,
    allowOverwrite: true,
    contentType: 'application/json',
    cacheControlMaxAge: CACHE_MAX_AGE_SECONDS,
    token,
  });

  console.log(`Wrote ${output}`);
  console.log(`Uploaded private blob ${blob.pathname} to store`);
  console.log(
    `${snapshot.daily.length} active days · ${snapshot.meta.totalRequests.toLocaleString()} requests · $${snapshot.meta.totalCost.toFixed(2)} · synced ${snapshot.meta.generatedAt}`,
  );
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : String(error));
  process.exit(1);
});
