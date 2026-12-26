import path from 'node:path';
import { existsSync } from 'node:fs';
import {
  copyFile,
  mkdir,
  readdir,
  readFile,
  rename,
  stat,
  writeFile,
} from 'node:fs/promises';
import {
  ALWAYSDATA_QUOTA_BYTES,
  ALWAYSDATA_RAM_LIMIT_BYTES,
  DATA_DIR,
  PORTFOLIO_FILE,
  UPLOADS_DIR,
} from './config';
import { PortfolioDataSchema, type PortfolioData } from './schema';
import { createSeedPortfolio, SEED_SVG_FILES } from './seed';

let writeQueue: Promise<unknown> = Promise.resolve();
let cachedPortfolio: { mtimeMs: number; data: PortfolioData } | null = null;

/** Serializes disk write operations through a promise queue to prevent overlapping writes to `portfolio.json`. */
function enqueueWrite<T>(fn: () => Promise<T>): Promise<T> {
  const next = writeQueue.then(fn, fn);
  writeQueue = next.then(
    () => undefined,
    () => undefined
  );
  return next;
}

/** Ensures `data/` and `uploads/` exist and auto-seeds `portfolio.json` + sample SVGs on first run. */
export async function ensureInitialized(): Promise<void> {
  await mkdir(DATA_DIR, { recursive: true });
  await mkdir(UPLOADS_DIR, { recursive: true });

  if (!existsSync(PORTFOLIO_FILE)) {
    for (const [filename, svgContent] of Object.entries(SEED_SVG_FILES)) {
      const target = path.join(UPLOADS_DIR, filename);
      if (!existsSync(target)) {
        await writeFile(target, svgContent, 'utf-8');
      }
    }
    const seed = createSeedPortfolio();
    await writePortfolio(seed);
    console.log('[storage] Auto-seeded data/portfolio.json and sample artwork in uploads/');
  }
}

/** Reads and validates `data/portfolio.json`, reusing an `mtimeMs`-validated memory cache for low CPU overhead. */
export async function readPortfolio(): Promise<PortfolioData> {
  await ensureInitialized();

  const fileStat = await stat(PORTFOLIO_FILE);
  if (cachedPortfolio && cachedPortfolio.mtimeMs === fileStat.mtimeMs) {
    return structuredClone(cachedPortfolio.data);
  }

  const raw = await readFile(PORTFOLIO_FILE, 'utf-8');
  const parsed = PortfolioDataSchema.parse(JSON.parse(raw));
  cachedPortfolio = { mtimeMs: fileStat.mtimeMs, data: parsed };
  return structuredClone(parsed);
}

/** Validates and atomically writes `data/portfolio.json` via temp file + rename (with optional `.bak` backup). */
export async function writePortfolio(
  input: unknown,
  options?: { createBackup?: boolean }
): Promise<PortfolioData> {
  return enqueueWrite(async () => {
    await mkdir(DATA_DIR, { recursive: true });

    const parsed = PortfolioDataSchema.parse(input);
    const stamped: PortfolioData = {
      ...parsed,
      updatedAt: new Date().toISOString(),
    };

    if (options?.createBackup && existsSync(PORTFOLIO_FILE)) {
      await copyFile(PORTFOLIO_FILE, `${PORTFOLIO_FILE}.bak`);
    }

    const tmpPath = `${PORTFOLIO_FILE}.tmp`;
    await writeFile(tmpPath, JSON.stringify(stamped, null, 2) + '\n', 'utf-8');
    await rename(tmpPath, PORTFOLIO_FILE);

    const fileStat = await stat(PORTFOLIO_FILE);
    cachedPortfolio = { mtimeMs: fileStat.mtimeMs, data: stamped };
    return structuredClone(stamped);
  });
}

/** Strips `hidden: true` draft projects and CV items before sending portfolio data to unauthenticated visitors. */
export function filterPublicPortfolio(data: PortfolioData): PortfolioData {
  return {
    ...data,
    projects: data.projects.filter((project) => !project.hidden),
    cvSections: data.cvSections.map((section) => ({
      ...section,
      items: section.items.filter((item) => !item.hidden),
    })),
  };
}

export interface StorageStats {
  uploadsBytes: number;
  uploadsCount: number;
  dataBytes: number;
  totalBytes: number;
  quotaBytes: number;
  usedPercent: number;
  ramRssBytes: number;
  ramLimitBytes: number;
  ramUsedPercent: number;
}

/** Computes `uploads/` and `portfolio.json` disk usage plus live Bun process RSS memory against AlwaysData limits. */
export async function getStorageStats(): Promise<StorageStats> {
  await ensureInitialized();

  let uploadsBytes = 0;
  let uploadsCount = 0;

  const entries = await readdir(UPLOADS_DIR, { withFileTypes: true });
  for (const entry of entries) {
    if (!entry.isFile() || entry.name === '.gitkeep') continue;
    const info = await stat(path.join(UPLOADS_DIR, entry.name));
    uploadsBytes += info.size;
    uploadsCount += 1;
  }

  let dataBytes = 0;
  if (existsSync(PORTFOLIO_FILE)) {
    const info = await stat(PORTFOLIO_FILE);
    dataBytes = info.size;
  }

  const totalBytes = uploadsBytes + dataBytes;
  const usedPercent = Math.min(100, Number(((totalBytes / ALWAYSDATA_QUOTA_BYTES) * 100).toFixed(2)));

  const ramRssBytes = process.memoryUsage().rss;
  const ramUsedPercent = Math.min(
    100,
    Number(((ramRssBytes / ALWAYSDATA_RAM_LIMIT_BYTES) * 100).toFixed(1))
  );

  return {
    uploadsBytes,
    uploadsCount,
    dataBytes,
    totalBytes,
    quotaBytes: ALWAYSDATA_QUOTA_BYTES,
    usedPercent,
    ramRssBytes,
    ramLimitBytes: ALWAYSDATA_RAM_LIMIT_BYTES,
    ramUsedPercent,
  };
}
