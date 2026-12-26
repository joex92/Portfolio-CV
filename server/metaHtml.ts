import type { Context } from 'hono';
import type { PortfolioData } from './schema';

/** Escapes HTML special characters so user-provided metadata can never inject markup into <head>. */
function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/** Strips Markdown syntax into plain single-line text suitable for meta descriptions. */
function stripMarkdown(md: string): string {
  return md
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/`([^`]+)`/g, '$1')
    .replace(/!\[[^\]]*\]\([^)]+\)/g, ' ')
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/^#{1,6}\s+/gm, '')
    .replace(/[*_~>-]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/** Resolves the public origin (protocol + host) from canonicalUrl override or reverse-proxy headers. */
function resolveRequestOrigin(c: Context, canonicalOverride?: string): string {
  const cleanOverride = (canonicalOverride || '').trim().replace(/\/+$/, '');
  if (/^https?:\/\/[^/\s]+/i.test(cleanOverride)) {
    try {
      return new URL(cleanOverride).origin;
    } catch {
      // Fall back to request headers when canonicalOverride is malformed
    }
  }

  const forwardedProto = c.req.header('x-forwarded-proto')?.split(',')[0].trim();
  const forwardedHost = c.req.header('x-forwarded-host')?.split(',')[0].trim();
  const host = forwardedHost || c.req.header('host');

  if (host) {
    const proto = forwardedProto || (c.req.url.startsWith('https://') ? 'https' : 'http');
    return `${proto}://${host}`;
  }

  try {
    return new URL(c.req.url).origin;
  } catch {
    return '';
  }
}

/** Converts a relative `/uploads/...` path or absolute HTTP(S) URL into a safe absolute URL for crawlers. */
function toAbsoluteUrl(rawUrl: string, origin: string): string {
  const trimmed = rawUrl.trim();
  if (!trimmed) return '';
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  if (trimmed.startsWith('/') && origin) {
    return `${origin}${trimmed}`;
  }
  return '';
}

/** Builds the complete <title>, Open Graph, Twitter Card, favicon, and theme-color HTML tag block. */
export function buildHeadMetaHtml(data: PortfolioData, c: Context): string {
  const share = data.meta.share;
  const origin = resolveRequestOrigin(c, share.canonicalUrl);

  const pageTitle =
    data.meta.siteTitle?.trim() ||
    `${data.profile.name}${data.profile.tagline ? ` — ${data.profile.tagline}` : ''}`;

  const ogTitle = share.title?.trim() || pageTitle;

  const fallbackDesc =
    data.profile.tagline?.trim() ||
    stripMarkdown(data.profile.bioMarkdown || '').slice(0, 180) ||
    `${data.profile.name} — Art & Technology Portfolio`;
  const description = (share.description?.trim() || fallbackDesc).slice(0, 300);

  const siteName = share.siteName?.trim() || data.profile.name;
  const canonicalUrl =
    share.canonicalUrl?.trim() && /^https?:\/\//i.test(share.canonicalUrl.trim())
      ? share.canonicalUrl.trim()
      : origin
        ? `${origin}/`
        : '';

  // Primary banner image (1200x630), secondary square image (800x800), and favicon/app icon (512x512)
  const fallbackImg =
    data.projects.find((p) => !p.hidden && p.coverImage)?.coverImage ||
    data.profile.avatarUrl ||
    '';
  const bannerImg = toAbsoluteUrl(share.imageUrl?.trim() || fallbackImg, origin);
  const squareImg = toAbsoluteUrl(share.squareImageUrl?.trim() || '', origin);
  const iconImg = toAbsoluteUrl(share.iconUrl?.trim() || '', origin);

  const primaryOgImg = bannerImg || squareImg;
  const twitterImg =
    share.twitterCard === 'summary' && squareImg ? squareImg : primaryOgImg;
  const twitterCard = twitterImg ? share.twitterCard || 'summary_large_image' : 'summary';

  const twitterHandle = share.twitterHandle?.trim()
    ? share.twitterHandle.trim().startsWith('@')
      ? share.twitterHandle.trim()
      : `@${share.twitterHandle.trim()}`
    : '';
  const themeColor = share.themeColor?.trim() || '';

  const tags: string[] = [
    `<title>${escapeHtml(pageTitle)}</title>`,
    `<meta name="description" content="${escapeHtml(description)}" />`,
    `<meta property="og:type" content="website" />`,
    `<meta property="og:title" content="${escapeHtml(ogTitle)}" />`,
    `<meta property="og:description" content="${escapeHtml(description)}" />`,
    `<meta property="og:site_name" content="${escapeHtml(siteName)}" />`,
  ];

  if (canonicalUrl) {
    tags.push(`<link rel="canonical" href="${escapeHtml(canonicalUrl)}" />`);
    tags.push(`<meta property="og:url" content="${escapeHtml(canonicalUrl)}" />`);
  }

  if (iconImg) {
    tags.push(`<link rel="icon" href="${escapeHtml(iconImg)}" />`);
    tags.push(`<link rel="apple-touch-icon" href="${escapeHtml(iconImg)}" />`);
  }

  if (bannerImg) {
    tags.push(`<meta property="og:image" content="${escapeHtml(bannerImg)}" />`);
    tags.push(`<meta property="og:image:width" content="1200" />`);
    tags.push(`<meta property="og:image:height" content="630" />`);
    tags.push(`<meta property="og:image:alt" content="${escapeHtml(ogTitle)}" />`);
  }

  if (squareImg && squareImg !== bannerImg) {
    tags.push(`<meta property="og:image" content="${escapeHtml(squareImg)}" />`);
    tags.push(`<meta property="og:image:width" content="800" />`);
    tags.push(`<meta property="og:image:height" content="800" />`);
    tags.push(`<meta property="og:image:alt" content="${escapeHtml(ogTitle)}" />`);
  }

  tags.push(`<meta name="twitter:card" content="${escapeHtml(twitterCard)}" />`);
  tags.push(`<meta name="twitter:title" content="${escapeHtml(ogTitle)}" />`);
  tags.push(`<meta name="twitter:description" content="${escapeHtml(description)}" />`);

  if (twitterImg) {
    tags.push(`<meta name="twitter:image" content="${escapeHtml(twitterImg)}" />`);
  }

  if (twitterHandle) {
    tags.push(`<meta name="twitter:creator" content="${escapeHtml(twitterHandle)}" />`);
  }

  if (themeColor) {
    tags.push(`<meta name="theme-color" content="${escapeHtml(themeColor)}" />`);
  }

  return tags.join('\n    ');
}

/** Injects server-rendered social metadata and active <html lang> into the compiled index.html template. */
export function injectMetaIntoIndexHtml(
  htmlTemplate: string,
  data: PortfolioData,
  c: Context
): string {
  const metaBlock = buildHeadMetaHtml(data, c);
  const markerRegex = /<!--\s*META_TAGS_START\s*-->[\s\S]*?<!--\s*META_TAGS_END\s*-->/;

  let out = htmlTemplate;
  if (markerRegex.test(out)) {
    out = out.replace(
      markerRegex,
      `<!-- META_TAGS_START -->\n    ${metaBlock}\n    <!-- META_TAGS_END -->`
    );
  } else {
    out = out.replace('</head>', `    ${metaBlock}\n  </head>`);
  }

  const lang = data.i18n?.defaultLanguage || 'en';
  out = out.replace(/<html\s+lang="[^"]*"/, `<html lang="${escapeHtml(lang)}"`);

  return out;
}
