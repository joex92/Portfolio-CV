import { Hono } from 'hono';
import { ZodError } from 'zod';
import { requireAdmin, type AppEnv } from '../middleware/auth';
import { filterPublicPortfolio, readPortfolio, writePortfolio } from '../storage';

const portfolioRoutes = new Hono<AppEnv>();

/** Returns full portfolio JSON for authenticated admins or draft-filtered JSON for public visitors. */
portfolioRoutes.get('/portfolio', async (c) => {
  const data = await readPortfolio();
  if (c.get('isAdmin')) {
    return c.json(data);
  }
  return c.json(filterPublicPortfolio(data));
});

/** Validates and saves updated portfolio JSON atomically to disk (admin only). */
portfolioRoutes.put('/portfolio', requireAdmin, async (c) => {
  try {
    const body = await c.req.json();
    const saved = await writePortfolio(body);
    return c.json(saved);
  } catch (err) {
    if (err instanceof ZodError) {
      return c.json(
        {
          error: 'Portfolio validation failed.',
          details: err.issues.map((issue) => `${issue.path.join('.')}: ${issue.message}`),
        },
        400
      );
    }
    return c.json({ error: 'Failed to save portfolio data.' }, 500);
  }
});

/** Downloads a formatted timestamped JSON backup of `data/portfolio.json` (admin only). */
portfolioRoutes.get('/export/json', requireAdmin, async (c) => {
  const data = await readPortfolio();
  const dateStamp = new Date().toISOString().slice(0, 10);
  const payload = JSON.stringify(data, null, 2) + '\n';

  return new Response(payload, {
    status: 200,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Content-Disposition': `attachment; filename="portfolio-backup-${dateStamp}.json"`,
    },
  });
});

/** Validates an uploaded portfolio JSON snapshot via Zod, backs up the prior file, and restores it (admin only). */
portfolioRoutes.post('/import/json', requireAdmin, async (c) => {
  try {
    const body = await c.req.json();
    const restored = await writePortfolio(body, { createBackup: true });
    return c.json(restored);
  } catch (err) {
    if (err instanceof ZodError) {
      return c.json(
        {
          error: 'Imported JSON does not match the portfolio schema.',
          details: err.issues.slice(0, 10).map((issue) => `${issue.path.join('.')}: ${issue.message}`),
        },
        400
      );
    }
    return c.json({ error: 'Invalid JSON file.' }, 400);
  }
});

export default portfolioRoutes;
