import path from 'node:path';
import crypto from 'node:crypto';
import { existsSync } from 'node:fs';
import { readdir, stat, unlink, writeFile } from 'node:fs/promises';
import { Hono } from 'hono';
import { MAX_UPLOAD_BYTES, UPLOADS_DIR } from '../config';
import { requireAdmin, type AppEnv } from '../middleware/auth';
import { ensureInitialized, getStorageStats } from '../storage';

const uploadRoutes = new Hono<AppEnv>();

const LISTABLE_MEDIA_EXTS = new Set(['.webp', '.png', '.jpg', '.jpeg', '.gif', '.avif', '.svg']);

/** Inspects binary magic headers to verify genuine WebP, PNG, JPEG, GIF, or AVIF raster images (blocks SVG XSS). */
function detectImageType(bytes: Uint8Array): { ext: string; mime: string } | null {
  if (bytes.length < 12) return null;

  // WebP: RIFF....WEBP
  if (
    bytes[0] === 0x52 &&
    bytes[1] === 0x49 &&
    bytes[2] === 0x46 &&
    bytes[3] === 0x46 &&
    bytes[8] === 0x57 &&
    bytes[9] === 0x45 &&
    bytes[10] === 0x42 &&
    bytes[11] === 0x50
  ) {
    return { ext: 'webp', mime: 'image/webp' };
  }

  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    bytes[0] === 0x89 &&
    bytes[1] === 0x50 &&
    bytes[2] === 0x4e &&
    bytes[3] === 0x47
  ) {
    return { ext: 'png', mime: 'image/png' };
  }

  // JPEG: FF D8 FF
  if (bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) {
    return { ext: 'jpg', mime: 'image/jpeg' };
  }

  // GIF: GIF87a / GIF89a
  if (
    bytes[0] === 0x47 &&
    bytes[1] === 0x49 &&
    bytes[2] === 0x46 &&
    bytes[3] === 0x38
  ) {
    return { ext: 'gif', mime: 'image/gif' };
  }

  // AVIF: ....ftypavif
  if (
    bytes[4] === 0x66 &&
    bytes[5] === 0x74 &&
    bytes[6] === 0x79 &&
    bytes[7] === 0x70 &&
    bytes[8] === 0x61 &&
    bytes[9] === 0x76 &&
    bytes[10] === 0x69 &&
    bytes[11] === 0x66
  ) {
    return { ext: 'avif', mime: 'image/avif' };
  }

  return null;
}

/** Accepts a multipart image upload, validates size & magic bytes, and writes it with a safe unique filename. */
uploadRoutes.post('/upload', requireAdmin, async (c) => {
  await ensureInitialized();

  const body = await c.req.parseBody();
  const file = body['file'];

  if (!(file instanceof File)) {
    return c.json({ error: 'Missing image file in form field "file".' }, 400);
  }

  if (file.size === 0) {
    return c.json({ error: 'Uploaded file is empty.' }, 400);
  }

  if (file.size > MAX_UPLOAD_BYTES) {
    return c.json(
      { error: `Image exceeds ${Math.round(MAX_UPLOAD_BYTES / (1024 * 1024))} MB upload limit.` },
      413
    );
  }

  const buffer = new Uint8Array(await file.arrayBuffer());
  const detected = detectImageType(buffer);
  if (!detected) {
    return c.json(
      { error: 'Unsupported image format. Allowed formats: WebP, PNG, JPEG, GIF, AVIF.' },
      415
    );
  }

  const slug = crypto.randomBytes(6).toString('hex');
  const filename = `img-${Date.now()}-${slug}.${detected.ext}`;
  const destPath = path.join(UPLOADS_DIR, filename);

  await writeFile(destPath, buffer);

  return c.json(
    {
      url: `/uploads/${filename}`,
      filename,
      bytes: buffer.byteLength,
      mimeType: detected.mime,
    },
    201
  );
});

/** Safely deletes a previously uploaded file from `uploads/` after strict filename sanitization. */
uploadRoutes.delete('/upload/:filename', requireAdmin, async (c) => {
  const filename = c.req.param('filename');
  if (!/^[a-zA-Z0-9._-]+$/.test(filename) || filename.includes('..') || filename === '.gitkeep') {
    return c.json({ error: 'Invalid filename.' }, 400);
  }

  const target = path.join(UPLOADS_DIR, filename);
  if (!existsSync(target)) {
    return c.json({ error: 'File not found.' }, 404);
  }

  await unlink(target);
  return c.json({ deleted: filename });
});

/** Lists all image files currently stored in `uploads/` (newest user uploads first, followed by seeded defaults). */
uploadRoutes.get('/uploads', requireAdmin, async (c) => {
  await ensureInitialized();

  const entries = await readdir(UPLOADS_DIR, { withFileTypes: true });
  const files: Array<{
    filename: string;
    url: string;
    bytes: number;
    updatedAt: string;
    ext: string;
    isSeed: boolean;
    mtimeMs: number;
  }> = [];

  for (const entry of entries) {
    if (!entry.isFile() || entry.name.startsWith('.')) continue;
    const ext = path.extname(entry.name).toLowerCase();
    if (!LISTABLE_MEDIA_EXTS.has(ext)) continue;

    const info = await stat(path.join(UPLOADS_DIR, entry.name));
    files.push({
      filename: entry.name,
      url: `/uploads/${entry.name}`,
      bytes: info.size,
      updatedAt: info.mtime.toISOString(),
      ext: ext.slice(1).toUpperCase(),
      isSeed: entry.name.startsWith('seed-'),
      mtimeMs: info.mtimeMs,
    });
  }

  files.sort((a, b) => {
    if (a.isSeed !== b.isSeed) return a.isSeed ? 1 : -1;
    if (!a.isSeed) return b.mtimeMs - a.mtimeMs;
    return a.filename.localeCompare(b.filename);
  });

  return c.json({
    files: files.map(({ mtimeMs: _mtimeMs, ...rest }) => rest),
  });
});

/** Returns AlwaysData disk usage (`uploads/` + `portfolio.json`) and live Bun process memory telemetry. */
uploadRoutes.get('/storage', requireAdmin, async (c) => {
  const stats = await getStorageStats();
  return c.json(stats);
});

export default uploadRoutes;
