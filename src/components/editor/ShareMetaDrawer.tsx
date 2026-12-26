import { useEffect, useState } from 'react';
import { AlertTriangle, Code2, Image as ImageIcon, Images, Share2, Trash2 } from 'lucide-react';
import type { PortfolioData, ShareMeta } from '../../types/portfolio';
import type { EditorUiStrings } from '../../lib/editorUi';
import { SlideOverDrawer } from './SlideOverDrawer';
import { ImageUploader } from './ImageUploader';
import type { ShareThumbnailBundle } from './ImageEditorModal';
import { UploadedMediaPicker } from './UploadedMediaPicker';

interface ShareMetaDrawerProps {
  open: boolean;
  portfolio: PortfolioData;
  ed: EditorUiStrings;
  onClose: () => void;
  onSave: (share: ShareMeta) => Promise<void>;
}

/** Strips Markdown syntax so bio text can serve as a clean fallback og:description. */
function stripMarkdownPreview(md: string): string {
  return md
    .replace(/!\[[^\]]*\]\([^)]+\)/g, ' ')
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/^#{1,6}\s+/gm, '')
    .replace(/[*_`~>-]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/** Slide-over editor for social share preview metadata (Open Graph, Twitter Cards, favicon, and multi-size thumbnails). */
export function ShareMetaDrawer({
  open,
  portfolio,
  ed,
  onClose,
  onSave,
}: ShareMetaDrawerProps) {
  const [draft, setDraft] = useState<ShareMeta>(() => structuredClone(portfolio.meta.share));
  const [pickingSlot, setPickingSlot] = useState<'banner' | 'square' | 'icon' | null>(null);
  const [showTags, setShowTags] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!open) return;
    setDraft(structuredClone(portfolio.meta.share));
    setPickingSlot(null);
    setShowTags(false);
  }, [open, portfolio.meta.share]);

  const fallbackTitle =
    portfolio.meta.siteTitle?.trim() ||
    `${portfolio.profile.name}${portfolio.profile.tagline ? ` — ${portfolio.profile.tagline}` : ''}`;

  const fallbackDesc =
    portfolio.profile.tagline?.trim() ||
    stripMarkdownPreview(portfolio.profile.bioMarkdown || '').slice(0, 160) ||
    `${portfolio.profile.name} — Art & Technology Portfolio`;

  const fallbackImage =
    portfolio.projects.find((p) => !p.hidden && p.coverImage)?.coverImage ||
    portfolio.profile.avatarUrl ||
    '';

  const resolvedTitle = draft.title.trim() || fallbackTitle;
  const resolvedDesc = draft.description.trim() || fallbackDesc;
  const resolvedBanner = draft.imageUrl.trim() || fallbackImage;
  const resolvedSquare = draft.squareImageUrl.trim() || resolvedBanner;
  const resolvedIcon = draft.iconUrl.trim();
  const resolvedSiteName = draft.siteName.trim() || portfolio.profile.name;

  const displayOrigin = (() => {
    const custom = draft.canonicalUrl.trim();
    if (/^https?:\/\//i.test(custom)) {
      try {
        return new URL(custom).origin;
      } catch {
        // Fall back to current origin when URL is malformed
      }
    }
    return typeof window !== 'undefined' ? window.location.origin : 'https://yourdomain.com';
  })();

  const displayHost = displayOrigin.replace(/^https?:\/\//i, '');

  /** Converts a relative `/uploads/...` path to an absolute URL for the generated <meta> preview block. */
  const toAbs = (raw: string) =>
    raw
      ? /^https?:\/\//i.test(raw)
        ? raw
        : `${displayOrigin}${raw.startsWith('/') ? '' : '/'}${raw}`
      : '';

  const absBanner = toAbs(resolvedBanner);
  const absSquare = toAbs(draft.squareImageUrl.trim());
  const absIcon = toAbs(resolvedIcon);
  const isSvgImage = /\.svg(\?|$)/i.test(resolvedBanner);

  /** Populates Banner (1200×630), Square (800×800), and Site Icon (512×512) URLs without touching the profile avatar. */
  const handleSaveAllBundle = (bundle: ShareThumbnailBundle) => {
    setDraft((prev) => ({
      ...prev,
      imageUrl: bundle.banner.url,
      squareImageUrl: bundle.square.url,
      iconUrl: bundle.icon.url,
    }));
  };

  /** Assigns an already-uploaded media URL to the selected share thumbnail slot (`banner`, `square`, or `icon`). */
  const handlePickSlotMedia = (slot: 'banner' | 'square' | 'icon', url: string) => {
    setDraft((prev) => ({
      ...prev,
      ...(slot === 'banner'
        ? { imageUrl: url }
        : slot === 'square'
          ? { squareImageUrl: url }
          : { iconUrl: url }),
    }));
    setPickingSlot(null);
  };

  /** Normalizes fields and persists only the social share preview metadata to the server. */
  const handleSave = async () => {
    setSaving(true);
    try {
      const cleanedHandle = draft.twitterHandle.trim();
      await onSave({
        ...draft,
        title: draft.title.trim(),
        description: draft.description.trim(),
        imageUrl: draft.imageUrl.trim(),
        squareImageUrl: draft.squareImageUrl.trim(),
        iconUrl: draft.iconUrl.trim(),
        siteName: draft.siteName.trim(),
        canonicalUrl: draft.canonicalUrl.trim(),
        twitterHandle: cleanedHandle
          ? cleanedHandle.startsWith('@')
            ? cleanedHandle
            : `@${cleanedHandle}`
          : '',
        themeColor: draft.themeColor.trim(),
      });
      onClose();
    } finally {
      setSaving(false);
    }
  };

  const generatedTagsPreview = [
    `<meta property="og:type" content="website" />`,
    `<meta property="og:title" content="${resolvedTitle}" />`,
    `<meta property="og:description" content="${resolvedDesc}" />`,
    `<meta property="og:site_name" content="${resolvedSiteName}" />`,
    `<meta property="og:url" content="${draft.canonicalUrl.trim() || `${displayOrigin}/`}" />`,
    ...(absIcon
      ? [
          `<link rel="icon" href="${absIcon}" />`,
          `<link rel="apple-touch-icon" href="${absIcon}" />`,
        ]
      : []),
    ...(absBanner
      ? [
          `<meta property="og:image" content="${absBanner}" />`,
          `<meta property="og:image:width" content="1200" />`,
          `<meta property="og:image:height" content="630" />`,
        ]
      : []),
    ...(absSquare && absSquare !== absBanner
      ? [
          `<meta property="og:image" content="${absSquare}" />`,
          `<meta property="og:image:width" content="800" />`,
          `<meta property="og:image:height" content="800" />`,
        ]
      : []),
    `<meta name="twitter:card" content="${draft.twitterCard}" />`,
    `<meta name="twitter:title" content="${resolvedTitle}" />`,
    `<meta name="twitter:description" content="${resolvedDesc}" />`,
    ...(draft.twitterCard === 'summary' && absSquare
      ? [`<meta name="twitter:image" content="${absSquare}" />`]
      : absBanner
        ? [`<meta name="twitter:image" content="${absBanner}" />`]
        : []),
    ...(draft.twitterHandle.trim()
      ? [`<meta name="twitter:creator" content="${draft.twitterHandle.trim()}" />`]
      : []),
    ...(draft.themeColor.trim()
      ? [`<meta name="theme-color" content="${draft.themeColor.trim()}" />`]
      : []),
  ].join('\n');

  return (
    <SlideOverDrawer
      open={open}
      title={ed.shareMetaTitle}
      subtitle={ed.shareMetaSubtitle}
      onClose={onClose}
      footer={
        <>
          <button type="button" onClick={onClose} className="studio-btn">
            {ed.cancel}
          </button>
          <button
            type="button"
            disabled={saving}
            onClick={() => void handleSave()}
            className="studio-btn studio-btn-accent"
          >
            <Share2 className="h-3.5 w-3.5" />
            <span>{saving ? ed.saving : ed.saveShareMeta}</span>
          </button>
        </>
      }
    >
      <div className="space-y-6">
        {/* Live Social Link Preview Card */}
        <section className="space-y-2.5">
          <div className="flex items-center justify-between">
            <span className="font-mono text-xs uppercase tracking-wider text-[var(--accent)]">
              Live Share Thumbnail Preview
            </span>
            <span className="font-mono text-[10px] uppercase text-[var(--fg-faint)]">
              WhatsApp · X · LinkedIn · Discord · iMessage
            </span>
          </div>

          <div
            className="overflow-hidden rounded-[var(--radius)] border border-[var(--border-strong)] bg-[var(--bg)]"
            style={
              draft.themeColor
                ? { borderLeftWidth: '4px', borderLeftColor: draft.themeColor }
                : undefined
            }
          >
            {draft.twitterCard === 'summary_large_image' ? (
              <div>
                <div className="relative aspect-[1.91/1] w-full overflow-hidden border-b border-[var(--border)] bg-[var(--bg-subtle)]">
                  {resolvedBanner ? (
                    <img
                      src={resolvedBanner}
                      alt={resolvedTitle}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center gap-2 font-mono text-xs text-[var(--fg-faint)]">
                      <ImageIcon className="h-4 w-4" />
                      <span>1200 × 630 Share Thumbnail</span>
                    </div>
                  )}
                </div>
                <div className="space-y-1 p-3.5">
                  <div className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-wider text-[var(--fg-faint)]">
                    {resolvedIcon && (
                      <img
                        src={resolvedIcon}
                        alt=""
                        className="h-3.5 w-3.5 rounded-xs object-contain"
                      />
                    )}
                    <span>
                      {displayHost} · {resolvedSiteName}
                    </span>
                  </div>
                  <div className="line-clamp-1 text-sm font-bold text-[var(--fg)]">
                    {resolvedTitle}
                  </div>
                  <p className="line-clamp-2 text-xs leading-relaxed text-[var(--fg-muted)]">
                    {resolvedDesc}
                  </p>
                </div>
              </div>
            ) : (
              <div className="flex items-stretch">
                <div className="h-28 w-28 shrink-0 border-r border-[var(--border)] bg-[var(--bg-subtle)]">
                  {resolvedSquare ? (
                    <img
                      src={resolvedSquare}
                      alt={resolvedTitle}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center text-[var(--fg-faint)]">
                      <ImageIcon className="h-5 w-5" />
                    </div>
                  )}
                </div>
                <div className="flex min-w-0 flex-1 flex-col justify-center space-y-1 p-3.5">
                  <div className="flex items-center gap-1.5 truncate font-mono text-[10px] uppercase tracking-wider text-[var(--fg-faint)]">
                    {resolvedIcon && (
                      <img
                        src={resolvedIcon}
                        alt=""
                        className="h-3.5 w-3.5 rounded-xs object-contain"
                      />
                    )}
                    <span className="truncate">{displayHost}</span>
                  </div>
                  <div className="line-clamp-1 text-sm font-bold text-[var(--fg)]">
                    {resolvedTitle}
                  </div>
                  <p className="line-clamp-2 text-xs leading-relaxed text-[var(--fg-muted)]">
                    {resolvedDesc}
                  </p>
                </div>
              </div>
            )}
          </div>

          {isSvgImage && (
            <div className="flex items-start gap-2 rounded-[var(--radius)] border border-[var(--warning)]/50 bg-[var(--bg)] p-2.5 text-[11px] text-[var(--fg-muted)]">
              <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--warning)]" />
              <span>
                The current thumbnail is an <code>.svg</code>. Social crawlers (WhatsApp, X,
                LinkedIn, iMessage) require a <strong>JPG or PNG</strong> image — click{' '}
                <strong>Edit / Crop</strong> below and choose <strong>Save All Needed Files</strong>{' '}
                to generate all 3 optimized sizes at once.
              </span>
            </div>
          )}
        </section>

        {/* Share Thumbnail Uploader with "Save All" multi-size support */}
        <section className="space-y-3 border-t border-[var(--border)] pt-4">
          <ImageUploader
            label="Primary Share Thumbnail (Edit once → Save All 3 sizes)"
            value={draft.imageUrl}
            onChange={(url) => setDraft((prev) => ({ ...prev, imageUrl: url }))}
            onUploadedAll={handleSaveAllBundle}
            preset="share"
            initialShape={draft.twitterCard === 'summary' ? 'share-square' : 'share-banner'}
            maxSizeMB={0.32}
          />

          {/* Compact overview of all 3 share assets (Banner, Square, Favicon/App Icon) with per-slot media picking */}
          <div className="space-y-2 rounded-[var(--radius)] border border-[var(--border)] bg-[var(--bg)] p-2.5">
            <div className="grid grid-cols-3 gap-2">
              {[
                {
                  key: 'banner' as const,
                  label: 'Banner 1200×630',
                  url: draft.imageUrl,
                  clear: () => setDraft((p) => ({ ...p, imageUrl: '' })),
                },
                {
                  key: 'square' as const,
                  label: 'Square 800×800',
                  url: draft.squareImageUrl,
                  clear: () => setDraft((p) => ({ ...p, squareImageUrl: '' })),
                },
                {
                  key: 'icon' as const,
                  label: 'Icon 512×512',
                  url: draft.iconUrl,
                  clear: () => setDraft((p) => ({ ...p, iconUrl: '' })),
                },
              ].map((slot) => {
                const isPicking = pickingSlot === slot.key;
                return (
                  <div key={slot.key} className="space-y-1">
                    <div className="flex items-center justify-between gap-1 font-mono text-[10px] text-[var(--fg-faint)]">
                      <span className="truncate">{slot.label}</span>
                      <div className="flex shrink-0 items-center gap-1">
                        <button
                          type="button"
                          onClick={() => setPickingSlot(isPicking ? null : slot.key)}
                          className="hover:opacity-80"
                          style={{ color: isPicking ? 'var(--accent)' : 'var(--fg-muted)' }}
                          title={`Choose uploaded file for ${slot.label}`}
                          aria-label={`Choose uploaded file for ${slot.label}`}
                        >
                          <Images className="h-3 w-3" />
                        </button>
                        {slot.url && (
                          <button
                            type="button"
                            onClick={slot.clear}
                            className="text-[var(--danger)] hover:opacity-80"
                            title={`Clear ${slot.label}`}
                            aria-label={`Clear ${slot.label}`}
                          >
                            <Trash2 className="h-3 w-3" />
                          </button>
                        )}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => setPickingSlot(isPicking ? null : slot.key)}
                      title={`Click to pick uploaded file for ${slot.label}`}
                      className="flex h-14 w-full items-center justify-center overflow-hidden rounded-[var(--radius)] border transition-colors hover:border-[var(--accent)]"
                      style={{
                        borderColor: isPicking ? 'var(--accent)' : 'var(--border)',
                        backgroundImage:
                          'linear-gradient(45deg, #252830 25%, transparent 25%), linear-gradient(-45deg, #252830 25%, transparent 25%), linear-gradient(45deg, transparent 75%, #252830 75%), linear-gradient(-45deg, transparent 75%, #252830 75%)',
                        backgroundSize: '10px 10px',
                        backgroundPosition: '0 0, 0 5px, 5px -5px, -5px 0',
                        backgroundColor: '#16181f',
                      }}
                    >
                      {slot.url ? (
                        <img
                          src={slot.url}
                          alt={slot.label}
                          className="h-full w-full object-contain"
                        />
                      ) : (
                        <span className="font-mono text-[10px] text-[var(--fg-faint)]">
                          Pick…
                        </span>
                      )}
                    </button>
                  </div>
                );
              })}
            </div>

            {pickingSlot && (
              <div className="border-t border-[var(--border)] pt-2">
                <UploadedMediaPicker
                  mode="single"
                  defaultExpanded
                  selectedUrl={
                    pickingSlot === 'banner'
                      ? draft.imageUrl
                      : pickingSlot === 'square'
                        ? draft.squareImageUrl
                        : draft.iconUrl
                  }
                  onSelect={(url) => handlePickSlotMedia(pickingSlot, url)}
                  label={`Pick uploaded file for ${
                    pickingSlot === 'banner'
                      ? 'Banner (1200×630)'
                      : pickingSlot === 'square'
                        ? 'Square (800×800)'
                        : 'Icon (512×512)'
                  }`}
                />
              </div>
            )}
          </div>
        </section>

        {/* Title & Description */}
        <section className="space-y-4 border-t border-[var(--border)] pt-4">
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label className="font-mono text-xs uppercase tracking-wider text-[var(--fg-muted)]">
                Share Title (og:title)
              </label>
              <span className="font-mono text-[10px] text-[var(--fg-faint)]">
                {resolvedTitle.length} / 60 recommended
              </span>
            </div>
            <input
              type="text"
              value={draft.title}
              onChange={(e) => setDraft((prev) => ({ ...prev, title: e.target.value }))}
              placeholder={fallbackTitle}
              maxLength={160}
              className="studio-input"
            />
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label className="font-mono text-xs uppercase tracking-wider text-[var(--fg-muted)]">
                Share Description (og:description)
              </label>
              <span className="font-mono text-[10px] text-[var(--fg-faint)]">
                {resolvedDesc.length} / 160 recommended
              </span>
            </div>
            <textarea
              value={draft.description}
              onChange={(e) => setDraft((prev) => ({ ...prev, description: e.target.value }))}
              placeholder={fallbackDesc}
              rows={3}
              maxLength={320}
              className="studio-textarea min-h-[84px]"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label className="block font-mono text-xs uppercase tracking-wider text-[var(--fg-muted)]">
                Preview Card Style
              </label>
              <select
                value={draft.twitterCard}
                onChange={(e) =>
                  setDraft((prev) => ({
                    ...prev,
                    twitterCard: e.target.value as ShareMeta['twitterCard'],
                  }))
                }
                className="studio-select"
              >
                <option value="summary_large_image">Large Banner Thumbnail (1200×630)</option>
                <option value="summary">Compact Square Thumbnail (800×800)</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="block font-mono text-xs uppercase tracking-wider text-[var(--fg-muted)]">
                Site Name (og:site_name)
              </label>
              <input
                type="text"
                value={draft.siteName}
                onChange={(e) => setDraft((prev) => ({ ...prev, siteName: e.target.value }))}
                placeholder={portfolio.profile.name}
                maxLength={100}
                className="studio-input"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label className="block font-mono text-xs uppercase tracking-wider text-[var(--fg-muted)]">
                Canonical URL (optional)
              </label>
              <input
                type="url"
                value={draft.canonicalUrl}
                onChange={(e) => setDraft((prev) => ({ ...prev, canonicalUrl: e.target.value }))}
                placeholder="Auto-detected from domain (https://...)"
                className="studio-input font-mono text-xs"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block font-mono text-xs uppercase tracking-wider text-[var(--fg-muted)]">
                Creator Handle (optional)
              </label>
              <input
                type="text"
                value={draft.twitterHandle}
                onChange={(e) => setDraft((prev) => ({ ...prev, twitterHandle: e.target.value }))}
                placeholder="@yourhandle"
                maxLength={60}
                className="studio-input font-mono text-xs"
              />
            </div>
          </div>

          {/* Optional Embed Accent Color */}
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-[var(--radius)] border border-[var(--border)] bg-[var(--bg)] p-3">
            <div>
              <div className="font-mono text-xs uppercase tracking-wider text-[var(--fg-muted)]">
                Embed Accent Color (theme-color)
              </div>
              <div className="text-[11px] text-[var(--fg-faint)]">
                Colors Discord embed sidebar &amp; mobile browser address bar
              </div>
            </div>
            <div className="flex items-center gap-2">
              <input
                type="color"
                value={draft.themeColor || '#38bdf8'}
                onChange={(e) => setDraft((prev) => ({ ...prev, themeColor: e.target.value }))}
                className="h-9 w-10 cursor-pointer rounded-[var(--radius)] border border-[var(--border)] bg-transparent p-0.5"
              />
              <input
                type="text"
                value={draft.themeColor}
                onChange={(e) => {
                  const val = e.target.value;
                  if (val === '' || /^#[0-9a-fA-F]{0,6}$/.test(val)) {
                    setDraft((prev) => ({ ...prev, themeColor: val }));
                  }
                }}
                placeholder="#38bdf8"
                className="studio-input min-h-[34px] w-24 px-2 font-mono text-xs"
              />
              {draft.themeColor && (
                <button
                  type="button"
                  onClick={() => setDraft((prev) => ({ ...prev, themeColor: '' }))}
                  className="studio-btn min-h-[34px] px-2 text-xs"
                >
                  Clear
                </button>
              )}
            </div>
          </div>
        </section>

        {/* Inspect Generated Server HTML Meta Tags */}
        <section className="border-t border-[var(--border)] pt-3">
          <button
            type="button"
            onClick={() => setShowTags((v) => !v)}
            className="inline-flex items-center gap-1.5 font-mono text-xs text-[var(--accent)] hover:underline"
          >
            <Code2 className="h-3.5 w-3.5" />
            <span>{showTags ? 'Hide rendered <meta> tags' : 'Inspect rendered <meta> tags'}</span>
          </button>

          {showTags && (
            <pre className="mt-2.5 overflow-x-auto rounded-[var(--radius)] border border-[var(--border)] bg-[var(--bg)] p-3 font-mono text-[11px] leading-relaxed text-[var(--fg-muted)]">
              {generatedTagsPreview}
            </pre>
          )}
        </section>
      </div>
    </SlideOverDrawer>
  );
}
