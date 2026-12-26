import path from 'node:path';
import { existsSync } from 'node:fs';
import { readFile, stat } from 'node:fs/promises';
import { Hono, type Context } from 'hono';
import { serveStatic } from 'hono/bun';
import { DIST_DIR, initConfig, UPLOADS_DIR } from './config';
import { ensureInitialized, readPortfolio } from './storage';
import { injectMetaIntoIndexHtml } from './metaHtml';
import { optionalAuth, type AppEnv } from './middleware/auth';
import authRoutes from './routes/auth';
import portfolioRoutes from './routes/portfolio';
import uploadRoutes from './routes/uploads';
import translateRoutes from './routes/translate';

const config = await initConfig();
await ensureInitialized();

const app = new Hono<AppEnv>();

// Security headers for all responses
app.use('*', async (c, next) => {
  await next();
  c.header('X-Content-Type-Options', 'nosniff');
  c.header('X-Frame-Options', 'SAMEORIGIN');
  c.header('Referrer-Policy', 'strict-origin-when-cross-origin');
});

// Attach optional admin state to all API routes
app.use('/api/*', optionalAuth);

app.get('/api/health', (c) =>
  c.json({
    ok: true,
    uptime: Math.floor(process.uptime()),
  })
);

app.route('/api/auth', authRoutes);
app.route('/api', portfolioRoutes);
app.route('/api', uploadRoutes);
app.route('/api', translateRoutes);

// Serve uploaded artwork & seeded SVGs directly from uploads/
app.get('/uploads/:filename', async (c) => {
  const filename = c.req.param('filename');
  if (!/^[a-zA-Z0-9._-]+$/.test(filename) || filename.includes('..') || filename === '.gitkeep') {
    return c.text('Not Found', 404);
  }

  const filePath = path.join(UPLOADS_DIR, filename);
  if (!existsSync(filePath)) {
    return c.text('Not Found', 404);
  }

  const file = Bun.file(filePath);
  const cacheControl = filename.startsWith('seed-')
    ? 'public, max-age=3600'
    : 'public, max-age=31536000, immutable';

  return new Response(file, {
    headers: {
      'Content-Type': file.type || 'application/octet-stream',
      'Cache-Control': cacheControl,
      'X-Content-Type-Options': 'nosniff',
    },
  });
});

// Serve compiled Vite static frontend in production with live server-side Open Graph / Twitter metadata
if (existsSync(DIST_DIR)) {
  const indexPath = path.join(DIST_DIR, 'index.html');
  let cachedIndexHtml: { mtimeMs: number; content: string } | null = null;

  /** Reads and caches the compiled `dist/index.html` template by `mtimeMs` to avoid redundant disk I/O. */
  const getIndexTemplate = async (): Promise<string | null> => {
    if (!existsSync(indexPath)) return null;
    const info = await stat(indexPath);
    if (cachedIndexHtml && cachedIndexHtml.mtimeMs === info.mtimeMs) {
      return cachedIndexHtml.content;
    }
    const content = await readFile(indexPath, 'utf-8');
    cachedIndexHtml = { mtimeMs: info.mtimeMs, content };
    return content;
  };

  /** Serves `dist/index.html` with live server-injected Open Graph, Twitter Card, and favicon tags. */
  const serveHtmlWithMeta = async (c: Context<AppEnv>) => {
    const [template, portfolio] = await Promise.all([
      getIndexTemplate(),
      readPortfolio(),
    ]);
    if (!template) {
      return c.text('Frontend build missing. Run `bun run build`.', 503);
    }
    const html = injectMetaIntoIndexHtml(template, portfolio, c);
    return new Response(html, {
      status: 200,
      headers: {
        'Content-Type': 'text/html; charset=utf-8',
        'Cache-Control': 'no-cache',
      },
    });
  };

  app.use(
    '/assets/*',
    serveStatic({
      root: DIST_DIR,
      onFound: (_path, c) => {
        c.header('Cache-Control', 'public, max-age=31536000, immutable');
      },
    })
  );

  // Intercept root & index.html BEFORE serveStatic so social crawlers get dynamic OG / Twitter tags
  app.get('/', serveHtmlWithMeta);
  app.get('/index.html', serveHtmlWithMeta);

  app.use('*', serveStatic({ root: DIST_DIR }));

  // SPA fallback for client-side routes (including stealth ADMIN_PATH)
  app.get('*', async (c) => {
    if (c.req.path.startsWith('/api/') || c.req.path.startsWith('/uploads/')) {
      return c.json({ error: 'Not Found' }, 404);
    }
    return serveHtmlWithMeta(c);
  });
} else {
  app.get('/', (c) =>
    c.text(
      'API server is running. Start the Vite dev server (`bun run dev`) or build the frontend (`bun run build`).',
      200
    )
  );
}

const server = Bun.serve({
  hostname: config.ip,
  port: config.port,
  fetch: app.fetch,
});

console.log(`[server] Art & Tech Portfolio listening on http://${server.hostname}:${server.port}`);
