import { Hono } from 'hono';
import { z } from 'zod';
import { getConfig } from '../config';
import type { AppEnv } from '../middleware/auth';
import { createRateLimiter } from '../middleware/rateLimit';
import { readPortfolio } from '../storage';

const translateRoutes = new Hono<AppEnv>();

const translateLimiter = createRateLimiter({
  maxAttempts: 30,
  windowMs: 5 * 60 * 1000,
  message: 'Translation rate limit reached. Please wait a moment and try again.',
});

const LANG_REGEX = /^[a-zA-Z]{2,3}(-[a-zA-Z]{2,4})?$/;

const TranslateRequestSchema = z.object({
  sourceLang: z.string().regex(LANG_REGEX).default('en'),
  targetLang: z.string().regex(LANG_REGEX),
  texts: z.array(z.string().max(6000)).min(1).max(160),
});

// Strict memory-bounded LRU cache tuned for 256 MB RAM hosts (max 800 entries / 2 MB)
const MAX_CACHE_ENTRIES = 800;
const MAX_CACHE_BYTES = 2 * 1024 * 1024;
const translationCache = new Map<string, { value: string; bytes: number }>();
let cachedBytesTotal = 0;

/** Retrieves a cached translation and refreshes its LRU recency order. */
function cacheGet(key: string): string | undefined {
  const entry = translationCache.get(key);
  if (entry !== undefined) {
    translationCache.delete(key);
    translationCache.set(key, entry);
    return entry.value;
  }
  return undefined;
}

/** Stores a translated string in the memory-bounded LRU cache, evicting oldest entries above 2 MB / 800 items. */
function cacheSet(key: string, value: string): void {
  const existing = translationCache.get(key);
  if (existing) {
    cachedBytesTotal -= existing.bytes;
    translationCache.delete(key);
  }

  const bytes = (key.length + value.length) * 2;
  if (bytes > MAX_CACHE_BYTES / 4) return;

  while (
    translationCache.size >= MAX_CACHE_ENTRIES ||
    cachedBytesTotal + bytes > MAX_CACHE_BYTES
  ) {
    const oldest = translationCache.entries().next().value as
      | [string, { value: string; bytes: number }]
      | undefined;
    if (!oldest) break;
    translationCache.delete(oldest[0]);
    cachedBytesTotal -= oldest[1].bytes;
  }

  translationCache.set(key, { value, bytes });
  cachedBytesTotal += bytes;
}

/** Translates an array of texts in a single batch via the official DeepL REST API. */
async function translateBatchDeepL(
  texts: string[],
  sourceLang: string,
  targetLang: string,
  apiKey: string
): Promise<string[]> {
  const isFree = apiKey.endsWith(':fx');
  const endpoint = isFree
    ? 'https://api-free.deepl.com/v2/translate'
    : 'https://api.deepl.com/v2/translate';

  const toDeepLCode = (code: string, isTarget: boolean) => {
    const upper = code.toUpperCase();
    if (upper === 'ZH-CN' || upper === 'ZH') return 'ZH';
    if (isTarget && upper === 'PT') return 'PT-PT';
    if (isTarget && upper === 'EN') return 'EN-US';
    return upper.split('-')[0];
  };

  const res = await fetch(endpoint, {
    method: 'POST',
    headers: {
      Authorization: `DeepL-Auth-Key ${apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      text: texts,
      source_lang: toDeepLCode(sourceLang, false),
      target_lang: toDeepLCode(targetLang, true),
    }),
    signal: AbortSignal.timeout(15000),
  });

  if (!res.ok) {
    throw new Error(`DeepL returned HTTP ${res.status}`);
  }
  const data = (await res.json()) as { translations?: { text: string }[] };
  if (!Array.isArray(data.translations) || data.translations.length !== texts.length) {
    throw new Error('Unexpected DeepL response shape');
  }
  return data.translations.map((t) => t.text);
}

/** Translates a single string using a configured self-hosted or hosted LibreTranslate instance. */
async function translateSingleLibre(
  text: string,
  sourceLang: string,
  targetLang: string,
  baseUrl: string,
  apiKey: string | null
): Promise<string> {
  const res = await fetch(`${baseUrl}/translate`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      q: text,
      source: sourceLang.split('-')[0].toLowerCase(),
      target: targetLang.split('-')[0].toLowerCase(),
      format: 'text',
      ...(apiKey ? { api_key: apiKey } : {}),
    }),
    signal: AbortSignal.timeout(12000),
  });

  if (!res.ok) {
    throw new Error(`LibreTranslate returned HTTP ${res.status}`);
  }
  const data = (await res.json()) as { translatedText?: string };
  if (typeof data.translatedText !== 'string') {
    throw new Error('Unexpected LibreTranslate response');
  }
  return data.translatedText;
}

/** Translates a single string via the zero-config Google Translate public `gtx` endpoint. */
async function translateSingleGoogleGtx(
  text: string,
  sourceLang: string,
  targetLang: string
): Promise<string> {
  const params = new URLSearchParams({
    client: 'gtx',
    sl: sourceLang,
    tl: targetLang,
    dt: 't',
    q: text,
  });

  const res = await fetch(`https://translate.googleapis.com/translate_a/single?${params.toString()}`, {
    headers: {
      'User-Agent': 'Mozilla/5.0 (compatible; PortfolioTranslator/1.0)',
    },
    signal: AbortSignal.timeout(10000),
  });

  if (!res.ok) {
    throw new Error(`Google translate returned HTTP ${res.status}`);
  }

  const data = (await res.json()) as unknown;
  if (!Array.isArray(data) || !Array.isArray(data[0])) {
    throw new Error('Unexpected Google translate response');
  }

  return (data[0] as unknown[])
    .map((segment) => (Array.isArray(segment) && typeof segment[0] === 'string' ? segment[0] : ''))
    .join('');
}

/** Fallback single-string translator using MyMemory REST API (splitting long multi-line fields cleanly). */
async function translateSingleMyMemory(
  text: string,
  sourceLang: string,
  targetLang: string
): Promise<string> {
  // MyMemory supports up to 500 chars per query; split long paragraphs by line if needed
  const lines = text.split('\n');
  const translatedLines: string[] = [];

  for (const line of lines) {
    if (!line.trim()) {
      translatedLines.push(line);
      continue;
    }
    const params = new URLSearchParams({
      q: line.slice(0, 490),
      langpair: `${sourceLang.split('-')[0]}|${targetLang.split('-')[0]}`,
    });
    const res = await fetch(`https://api.mymemory.translated.net/get?${params.toString()}`, {
      signal: AbortSignal.timeout(10000),
    });
    if (!res.ok) {
      throw new Error(`MyMemory returned HTTP ${res.status}`);
    }
    const data = (await res.json()) as {
      responseStatus?: number;
      responseData?: { translatedText?: string };
    };
    if (data.responseStatus !== 200 || typeof data.responseData?.translatedText !== 'string') {
      throw new Error('MyMemory translation unavailable');
    }
    translatedLines.push(data.responseData.translatedText);
  }

  return translatedLines.join('\n');
}

/** Runs an async worker across an array with a fixed concurrency ceiling to protect 0.25 CPU / network quotas. */
async function mapWithConcurrency<T, R>(
  items: T[],
  limit: number,
  worker: (item: T, idx: number) => Promise<R>
): Promise<R[]> {
  const results = new Array<R>(items.length);
  let cursor = 0;

  async function runWorker() {
    while (cursor < items.length) {
      const idx = cursor++;
      results[idx] = await worker(items[idx], idx);
    }
  }

  const workers = Array.from({ length: Math.min(limit, items.length) }, () => runWorker());
  await Promise.all(workers);
  return results;
}

/** Translates a batch of portfolio strings via cache + DeepL/LibreTranslate/Google/MyMemory cascade. */
translateRoutes.post('/translate', translateLimiter, async (c) => {
  const portfolio = await readPortfolio();
  const isAdmin = c.get('isAdmin');

  if (!isAdmin && !portfolio.i18n.autoTranslateEnabled) {
    return c.json({ error: 'Automatic online translation is currently disabled.' }, 403);
  }

  let parsed;
  try {
    const body = await c.req.json();
    parsed = TranslateRequestSchema.parse(body);
  } catch {
    return c.json({ error: 'Invalid translation request payload.' }, 400);
  }

  const totalChars = parsed.texts.reduce((sum, t) => sum + t.length, 0);
  if (totalChars > 45000) {
    return c.json({ error: 'Translation payload too large.' }, 413);
  }

  const { sourceLang, targetLang, texts } = parsed;
  if (sourceLang.toLowerCase() === targetLang.toLowerCase()) {
    return c.json({ translations: texts, provider: 'identity' });
  }

  // Deduplicate & resolve cached strings first
  const uniqueMissing: string[] = [];
  const missingSet = new Set<string>();
  const resolved = new Map<string, string>();

  for (const text of texts) {
    if (!text.trim()) {
      resolved.set(text, text);
      continue;
    }
    const cacheKey = `${sourceLang.toLowerCase()}->${targetLang.toLowerCase()}:${text}`;
    const cached = cacheGet(cacheKey);
    if (cached !== undefined) {
      resolved.set(text, cached);
    } else if (!missingSet.has(text)) {
      missingSet.add(text);
      uniqueMissing.push(text);
    }
  }

  let provider = 'cache';

  if (uniqueMissing.length > 0) {
    const config = getConfig();
    try {
      let translatedMissing: string[];

      if (config.deeplApiKey) {
        provider = 'deepl';
        translatedMissing = await translateBatchDeepL(
          uniqueMissing,
          sourceLang,
          targetLang,
          config.deeplApiKey
        );
      } else if (config.libreTranslateUrl) {
        provider = 'libretranslate';
        translatedMissing = await mapWithConcurrency(uniqueMissing, 4, (text) =>
          translateSingleLibre(
            text,
            sourceLang,
            targetLang,
            config.libreTranslateUrl!,
            config.libreTranslateApiKey
          )
        );
      } else {
        provider = 'google-gtx';
        translatedMissing = await mapWithConcurrency(uniqueMissing, 6, async (text) => {
          try {
            return await translateSingleGoogleGtx(text, sourceLang, targetLang);
          } catch {
            provider = 'mymemory-fallback';
            return await translateSingleMyMemory(text, sourceLang, targetLang);
          }
        });
      }

      uniqueMissing.forEach((orig, idx) => {
        const out = translatedMissing[idx] ?? orig;
        const cacheKey = `${sourceLang.toLowerCase()}->${targetLang.toLowerCase()}:${orig}`;
        cacheSet(cacheKey, out);
        resolved.set(orig, out);
      });
    } catch (err) {
      console.error('[translate] Online translation failed:', err);
      return c.json(
        {
          error:
            'Online translation service is currently unreachable. You can still use manual translations or configure DEEPL_API_KEY / LIBRETRANSLATE_URL in .env.',
        },
        502
      );
    }
  }

  return c.json({
    translations: texts.map((t) => resolved.get(t) ?? t),
    provider,
  });
});

export default translateRoutes;
