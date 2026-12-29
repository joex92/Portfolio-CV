import type { ReactNode } from 'react';

export type SocialCategory =
  | 'Social'
  | 'Video & Live'
  | 'Music & Audio'
  | 'Art & Design'
  | 'Code & Tech'
  | 'Messaging & Contact'
  | 'Writing & Support';

export interface SocialIconMeta {
  id: string;
  label: string;
  category: SocialCategory;
  urlPatterns?: RegExp[];
  placeholder?: string;
}

export const SOCIAL_ICON_CATEGORIES: SocialCategory[] = [
  'Social',
  'Video & Live',
  'Music & Audio',
  'Art & Design',
  'Code & Tech',
  'Messaging & Contact',
  'Writing & Support',
];

export const SOCIAL_ICONS: SocialIconMeta[] = [
  // Social
  {
    id: 'instagram',
    label: 'Instagram',
    category: 'Social',
    urlPatterns: [/instagram\.com/i, /instagr\.am/i],
    placeholder: 'https://instagram.com/username',
  },
  {
    id: 'tiktok',
    label: 'TikTok',
    category: 'Social',
    urlPatterns: [/tiktok\.com/i],
    placeholder: 'https://tiktok.com/@username',
  },
  {
    id: 'x',
    label: 'X / Twitter',
    category: 'Social',
    urlPatterns: [/(?:^|\/\/|\.)x\.com(?:\/|$)/i, /twitter\.com/i],
    placeholder: 'https://x.com/username',
  },
  {
    id: 'threads',
    label: 'Threads',
    category: 'Social',
    urlPatterns: [/threads\.net/i, /threads\.com/i],
    placeholder: 'https://threads.net/@username',
  },
  {
    id: 'bluesky',
    label: 'Bluesky',
    category: 'Social',
    urlPatterns: [/bsky\.app/i, /bsky\.social/i],
    placeholder: 'https://bsky.app/profile/handle',
  },
  {
    id: 'mastodon',
    label: 'Mastodon',
    category: 'Social',
    urlPatterns: [/mastodon\./i, /mstdn\./i, /fosstodon\./i, /merveilles\.town/i, /post\.lurk\.org/i],
    placeholder: 'https://mastodon.social/@username',
  },
  {
    id: 'facebook',
    label: 'Facebook',
    category: 'Social',
    urlPatterns: [/facebook\.com/i, /fb\.com/i],
    placeholder: 'https://facebook.com/username',
  },
  {
    id: 'linkedin',
    label: 'LinkedIn',
    category: 'Social',
    urlPatterns: [/linkedin\.com/i],
    placeholder: 'https://linkedin.com/in/username',
  },
  {
    id: 'discord',
    label: 'Discord',
    category: 'Social',
    urlPatterns: [/discord\.gg/i, /discord\.com/i],
    placeholder: 'https://discord.gg/invite',
  },
  {
    id: 'reddit',
    label: 'Reddit',
    category: 'Social',
    urlPatterns: [/reddit\.com/i],
    placeholder: 'https://reddit.com/u/username',
  },
  {
    id: 'pinterest',
    label: 'Pinterest',
    category: 'Social',
    urlPatterns: [/pinterest\./i, /pin\.it/i],
    placeholder: 'https://pinterest.com/username',
  },
  {
    id: 'snapchat',
    label: 'Snapchat',
    category: 'Social',
    urlPatterns: [/snapchat\.com/i],
    placeholder: 'https://snapchat.com/add/username',
  },

  // Video & Live
  {
    id: 'youtube',
    label: 'YouTube',
    category: 'Video & Live',
    urlPatterns: [/youtube\.com/i, /youtu\.be/i],
    placeholder: 'https://youtube.com/@channel',
  },
  {
    id: 'vimeo',
    label: 'Vimeo',
    category: 'Video & Live',
    urlPatterns: [/vimeo\.com/i],
    placeholder: 'https://vimeo.com/username',
  },
  {
    id: 'twitch',
    label: 'Twitch',
    category: 'Video & Live',
    urlPatterns: [/twitch\.tv/i],
    placeholder: 'https://twitch.tv/channel',
  },
  {
    id: 'video',
    label: 'Video / Reel',
    category: 'Video & Live',
    placeholder: 'https://...',
  },

  // Music & Audio
  {
    id: 'spotify',
    label: 'Spotify',
    category: 'Music & Audio',
    urlPatterns: [/spotify\.com/i],
    placeholder: 'https://open.spotify.com/artist/...',
  },
  {
    id: 'soundcloud',
    label: 'SoundCloud',
    category: 'Music & Audio',
    urlPatterns: [/soundcloud\.com/i],
    placeholder: 'https://soundcloud.com/username',
  },
  {
    id: 'bandcamp',
    label: 'Bandcamp',
    category: 'Music & Audio',
    urlPatterns: [/bandcamp\.com/i],
    placeholder: 'https://artist.bandcamp.com',
  },
  {
    id: 'apple-music',
    label: 'Apple Music',
    category: 'Music & Audio',
    urlPatterns: [/music\.apple\.com/i],
    placeholder: 'https://music.apple.com/artist/...',
  },
  {
    id: 'audio',
    label: 'Audio / Podcast',
    category: 'Music & Audio',
    placeholder: 'https://...',
  },

  // Art & Design
  {
    id: 'behance',
    label: 'Behance',
    category: 'Art & Design',
    urlPatterns: [/behance\.net/i],
    placeholder: 'https://behance.net/username',
  },
  {
    id: 'dribbble',
    label: 'Dribbble',
    category: 'Art & Design',
    urlPatterns: [/dribbble\.com/i],
    placeholder: 'https://dribbble.com/username',
  },
  {
    id: 'artstation',
    label: 'ArtStation',
    category: 'Art & Design',
    urlPatterns: [/artstation\.com/i],
    placeholder: 'https://artstation.com/username',
  },
  {
    id: 'arena',
    label: 'Are.na',
    category: 'Art & Design',
    urlPatterns: [/are\.na/i],
    placeholder: 'https://are.na/username',
  },
  {
    id: 'figma',
    label: 'Figma',
    category: 'Art & Design',
    urlPatterns: [/figma\.com/i],
    placeholder: 'https://figma.com/@username',
  },
  {
    id: 'flickr',
    label: 'Flickr',
    category: 'Art & Design',
    urlPatterns: [/flickr\.com/i],
    placeholder: 'https://flickr.com/photos/username',
  },

  // Code & Tech
  {
    id: 'github',
    label: 'GitHub',
    category: 'Code & Tech',
    urlPatterns: [/github\.com/i],
    placeholder: 'https://github.com/username',
  },
  {
    id: 'gitlab',
    label: 'GitLab',
    category: 'Code & Tech',
    urlPatterns: [/gitlab\.com/i],
    placeholder: 'https://gitlab.com/username',
  },
  {
    id: 'codepen',
    label: 'CodePen',
    category: 'Code & Tech',
    urlPatterns: [/codepen\.io/i],
    placeholder: 'https://codepen.io/username',
  },
  {
    id: 'itchio',
    label: 'itch.io',
    category: 'Code & Tech',
    urlPatterns: [/itch\.io/i],
    placeholder: 'https://username.itch.io',
  },

  // Messaging & Contact
  {
    id: 'whatsapp',
    label: 'WhatsApp',
    category: 'Messaging & Contact',
    urlPatterns: [/wa\.me/i, /whatsapp\.com/i],
    placeholder: 'https://wa.me/1234567890',
  },
  {
    id: 'telegram',
    label: 'Telegram',
    category: 'Messaging & Contact',
    urlPatterns: [/t\.me/i, /telegram\.me/i],
    placeholder: 'https://t.me/username',
  },
  {
    id: 'signal',
    label: 'Signal',
    category: 'Messaging & Contact',
    urlPatterns: [/signal\.me/i, /signal\.group/i],
    placeholder: 'https://signal.me/#eu/...',
  },
  {
    id: 'email',
    label: 'Email',
    category: 'Messaging & Contact',
    urlPatterns: [/^mailto:/i],
    placeholder: 'mailto:studio@example.com',
  },
  {
    id: 'calendar',
    label: 'Booking / Calendar',
    category: 'Messaging & Contact',
    urlPatterns: [/cal\.com/i, /calendly\.com/i],
    placeholder: 'https://cal.com/username',
  },

  // Writing & Support
  {
    id: 'substack',
    label: 'Substack',
    category: 'Writing & Support',
    urlPatterns: [/substack\.com/i],
    placeholder: 'https://username.substack.com',
  },
  {
    id: 'medium',
    label: 'Medium',
    category: 'Writing & Support',
    urlPatterns: [/medium\.com/i],
    placeholder: 'https://medium.com/@username',
  },
  {
    id: 'patreon',
    label: 'Patreon',
    category: 'Writing & Support',
    urlPatterns: [/patreon\.com/i],
    placeholder: 'https://patreon.com/username',
  },
  {
    id: 'kofi',
    label: 'Ko-fi / Support',
    category: 'Writing & Support',
    urlPatterns: [/ko-fi\.com/i, /buymeacoffee\.com/i],
    placeholder: 'https://ko-fi.com/username',
  },
  {
    id: 'shop',
    label: 'Shop / Store',
    category: 'Writing & Support',
    urlPatterns: [/etsy\.com/i, /gumroad\.com/i, /bigcartel\.com/i, /shopify\.com/i],
    placeholder: 'https://shop.example.com',
  },
  {
    id: 'linktree',
    label: 'Linktree',
    category: 'Writing & Support',
    urlPatterns: [/linktr\.ee/i],
    placeholder: 'https://linktr.ee/username',
  },
  {
    id: 'demo',
    label: 'Live Demo / External',
    category: 'Writing & Support',
    placeholder: 'https://...',
  },
  {
    id: 'press',
    label: 'Press / Paper',
    category: 'Writing & Support',
    placeholder: 'https://...',
  },
  {
    id: 'globe',
    label: 'Website / Other',
    category: 'Writing & Support',
    placeholder: 'https://example.com',
  },
];

/** Maps legacy or alias social icon names (e.g. `twitter`, `music`, `other`) onto canonical catalog IDs. */
export function normalizeSocialIconId(raw: string): string {
  const key = (raw || 'globe').toLowerCase().trim();
  if (key === 'twitter') return 'x';
  if (key === 'music') return 'audio';
  if (key === 'mail') return 'email';
  if (key === 'etsy' || key === 'store') return 'shop';
  if (key === 'buymeacoffee') return 'kofi';
  if (key === 'other') return 'globe';
  return SOCIAL_ICONS.some((item) => item.id === key) ? key : 'globe';
}

/** Matches a pasted social profile URL against platform URL patterns to auto-select its icon. */
export function detectSocialIconFromUrl(url: string): SocialIconMeta | null {
  const trimmed = url.trim();
  if (!trimmed) return null;
  for (const item of SOCIAL_ICONS) {
    if (item.urlPatterns?.some((re) => re.test(trimmed))) {
      return item;
    }
  }
  return null;
}

/** Looks up platform metadata (label, category, URL placeholder) for a social icon ID. */
export function getSocialIconMeta(id: string): SocialIconMeta {
  const norm = normalizeSocialIconId(id);
  return SOCIAL_ICONS.find((i) => i.id === norm) ?? SOCIAL_ICONS[SOCIAL_ICONS.length - 1];
}

interface SocialIconProps {
  name: string;
  className?: string;
}

/** Renders a crisp monochrome `currentColor` SVG brand icon from the 42-platform Linktree-style catalog. */
export function SocialIcon({ name, className = 'h-3.5 w-3.5' }: SocialIconProps) {
  const id = normalizeSocialIconId(name);

  const svg = (children: ReactNode, mode: 'fill' | 'stroke' = 'fill') => (
    <svg
      viewBox="0 0 24 24"
      className={className}
      fill={mode === 'fill' ? 'currentColor' : 'none'}
      stroke={mode === 'stroke' ? 'currentColor' : 'none'}
      strokeWidth={mode === 'stroke' ? 1.9 : undefined}
      strokeLinecap={mode === 'stroke' ? 'round' : undefined}
      strokeLinejoin={mode === 'stroke' ? 'round' : undefined}
      aria-hidden="true"
    >
      {children}
    </svg>
  );

  switch (id) {
    case 'instagram':
      return svg(
        <>
          <rect x="3" y="3" width="18" height="18" rx="5" />
          <circle cx="12" cy="12" r="4.2" />
          <circle cx="17.5" cy="6.5" r="0.9" fill="currentColor" stroke="none" />
        </>,
        'stroke'
      );

    case 'tiktok':
      return svg(
        <path d="M16.6 5.82A4.28 4.28 0 0 1 15.54 3h-3.09v12.4a2.59 2.59 0 0 1-2.59 2.5 2.59 2.59 0 0 1-2.59-2.59 2.59 2.59 0 0 1 2.59-2.59c.28 0 .54.05.79.13V9.68a5.68 5.68 0 0 0-.79-.05A5.7 5.7 0 0 0 4.18 15.3 5.7 5.7 0 0 0 9.86 21a5.7 5.7 0 0 0 5.68-5.7V9.01a7.35 7.35 0 0 0 4.28 1.37V7.3a4.28 4.28 0 0 1-3.22-1.48Z" />
      );

    case 'x':
      return svg(
        <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231 5.45-6.231Zm-1.161 17.52h1.833L7.084 4.126H5.117L17.083 19.77Z" />
      );

    case 'threads':
      return svg(
        <>
          <path d="M19.2 12.2c0 4.4-3.1 7.8-7.2 7.8-4.4 0-7.5-3.2-7.5-8s3.2-8 7.6-8c3.6 0 6.3 2 7 5.1" />
          <path d="M15.4 11.6c-.2-2.2-1.6-3.4-3.7-3.4-1.5 0-2.7.6-3.3 1.7" />
          <path d="M15.4 11.6c0 2.5-1.3 4.2-3.4 4.2-1.6 0-2.8-.9-2.8-2.2 0-1.4 1.2-2.2 3-2.2 1.1 0 2.2.2 3.2.6 2.1.8 3.8 2 3.8 4" />
        </>,
        'stroke'
      );

    case 'bluesky':
      return svg(
        <path d="M12 10.8c-1.09-2.11-4.05-6.05-6.8-8C2.56.94 1.56 1.26.9 1.55.14 1.9 0 3.07 0 3.76c0 .69.38 5.65.63 6.47.82 2.73 3.74 3.65 6.42 3.34-4.1.6-7.72 2.09-2.96 7.36 5.24 5.42 7.18-1.16 7.91-4.5.73 3.34 1.88 9.68 7.82 4.5 4.46-4.5 1.23-6.76-2.87-7.36 2.68.31 5.6-.61 6.42-3.34.25-.82.63-5.78.63-6.47 0-.69-.14-1.86-.9-2.21-.66-.29-1.66-.61-4.3 1.25-2.75 1.95-5.71 5.89-6.8 8Z" />
      );

    case 'mastodon':
      return svg(
        <path d="M21.33 8.57c0-4.56-2.99-5.9-2.99-5.9C16.83 1.97 14.23 1.7 11.98 1.68h-.06c-2.25.02-4.85.29-6.36.99 0 0-2.99 1.34-2.99 5.9 0 1.04-.02 2.29.01 3.62.11 4.42.8 8.77 4.86 9.85 1.87.49 3.47.6 4.77.52 2.34-.13 3.65-.83 3.65-.83l-.08-1.7s-1.67.53-3.55.46c-1.86-.06-3.83-.2-4.13-2.49a4.4 4.4 0 0 1-.05-.67s1.83.45 4.14.55c1.42.07 2.75-.08 4.1-.24 2.59-.31 4.84-1.91 5.13-3.37.45-2.3.41-5.61.41-5.61ZM17.9 14.34h-2.16v-5.3c0-1.11-.47-1.68-1.41-1.68-1.04 0-1.56.67-1.56 2v2.9h-2.15v-2.9c0-1.33-.52-2-1.56-2-.94 0-1.41.57-1.41 1.68v5.3H5.5V8.88c0-1.11.29-2 .86-2.66.59-.66 1.37-1 2.34-1 1.12 0 1.97.43 2.53 1.29l.54.91.55-.91c.56-.86 1.4-1.29 2.52-1.29.97 0 1.75.34 2.35 1 .57.66.86 1.55.86 2.66v5.46Z" />
      );

    case 'facebook':
      return svg(
        <path d="M13.5 21v-8.2h2.75l.42-3.2H13.5V7.55c0-.93.26-1.56 1.59-1.56h1.7V3.13A22.7 22.7 0 0 0 14.32 3c-2.45 0-4.13 1.5-4.13 4.24v2.36H7.4v3.2h2.79V21h3.31Z" />
      );

    case 'linkedin':
      return svg(
        <path d="M6.94 8.5H3.56V19.5h3.38V8.5Zm.22-3.19A1.96 1.96 0 0 0 5.24 3.4a1.96 1.96 0 0 0-1.96 1.91 1.95 1.95 0 0 0 1.94 1.92h.02a1.95 1.95 0 0 0 1.92-1.92ZM20.5 13.09c0-3.43-1.83-5.02-4.27-5.02-1.97 0-2.85 1.08-3.35 1.84V8.5H9.5c.05.98 0 11 0 11h3.38v-6.14c0-.33.02-.66.12-.89.26-.66.86-1.34 1.86-1.34 1.31 0 1.84 1 1.84 2.47v5.9h3.38l.42-6.41Z" />
      );

    case 'discord':
      return svg(
        <path d="M19.27 5.33C17.94 4.71 16.5 4.26 15 4a.09.09 0 0 0-.07.03c-.18.33-.39.76-.53 1.09a16.09 16.09 0 0 0-4.8 0c-.14-.34-.35-.76-.54-1.09-.01-.02-.04-.03-.07-.03-1.5.26-2.93.71-4.27 1.33-.01 0-.02.01-.03.02-2.72 4.07-3.47 8.03-3.1 11.95 0 .02.01.04.03.05 1.8 1.32 3.53 2.12 5.24 2.65.03.01.06 0 .07-.02.4-.55.76-1.13 1.07-1.74.02-.04 0-.08-.04-.09-.57-.22-1.11-.48-1.64-.78-.04-.02-.04-.08-.01-.11.11-.08.22-.17.33-.25.02-.02.05-.02.07-.01 3.44 1.57 7.15 1.57 10.55 0 .02-.01.05-.01.07.01.11.09.22.17.33.26.04.03.04.09-.01.11-.52.31-1.07.56-1.64.78-.04.01-.05.06-.04.09.32.61.68 1.19 1.07 1.74.03.02.06.03.09.02 1.72-.53 3.45-1.33 5.25-2.65.02-.01.03-.03.03-.05.44-4.53-.73-8.46-3.1-11.95-.01-.01-.02-.02-.04-.02ZM8.52 14.91c-1.03 0-1.89-.95-1.89-2.12s.84-2.12 1.89-2.12c1.06 0 1.9.96 1.89 2.12 0 1.17-.84 2.12-1.89 2.12Zm6.97 0c-1.03 0-1.89-.95-1.89-2.12s.84-2.12 1.89-2.12c1.06 0 1.9.96 1.89 2.12 0 1.17-.83 2.12-1.89 2.12Z" />
      );

    case 'reddit':
      return svg(
        <>
          <circle cx="12" cy="14" r="6.5" />
          <circle cx="9.5" cy="13.5" r="0.9" fill="currentColor" stroke="none" />
          <circle cx="14.5" cy="13.5" r="0.9" fill="currentColor" stroke="none" />
          <path d="M9.6 16.8c.7.6 1.5.9 2.4.9s1.7-.3 2.4-.9" />
          <path d="M12 7.5 13.5 3.5l3.5.8" />
          <circle cx="18" cy="4.6" r="1.2" />
          <circle cx="5.2" cy="12" r="1.4" />
          <circle cx="18.8" cy="12" r="1.4" />
        </>,
        'stroke'
      );

    case 'pinterest':
      return svg(
        <path d="M12 2.2A9.8 9.8 0 0 0 8.43 21.1c-.05-.77-.09-1.95.02-2.79l.84-3.57s-.21-.43-.21-1.06c0-.99.57-1.73 1.29-1.73.61 0 .9.46.9 1 0 .61-.39 1.52-.59 2.37-.17.71.36 1.29 1.06 1.29 1.27 0 2.25-1.34 2.25-3.27 0-1.71-1.23-2.91-2.99-2.91-2.04 0-3.23 1.53-3.23 3.1 0 .61.24 1.27.53 1.63.06.07.07.14.05.21l-.2.8c-.03.13-.1.16-.24.1-.88-.41-1.43-1.7-1.43-2.74 0-2.23 1.62-4.28 4.68-4.28 2.46 0 4.37 1.75 4.37 4.09 0 2.44-1.54 4.41-3.68 4.41-.72 0-1.39-.37-1.62-.81l-.44 1.68c-.16.62-.6 1.4-.89 1.87A9.8 9.8 0 1 0 12 2.2Z" />
      );

    case 'snapchat':
      return svg(
        <path d="M12 3.5c-2.9 0-4.7 1.8-4.7 4.9 0 .9.1 1.7.1 2.1-.4.2-1.1-.1-1.6.1-.4.2-.6.7-.3 1.1.3.4 1.1.7 1.5 1.1-.3 1.3-1.6 2.8-3.4 3.3-.4.1-.5.6-.2.9.8.6 1.9.9 2.7 1.1.2.5.4 1.1.9 1.2.6.1 1.3-.3 2.3-.3.9 0 1.6.7 2.7.7s1.8-.7 2.7-.7c1 0 1.7.4 2.3.3.5-.1.7-.7.9-1.2.8-.2 1.9-.5 2.7-1.1.3-.3.2-.8-.2-.9-1.8-.5-3.1-2-3.4-3.3.4-.4 1.2-.7 1.5-1.1.3-.4.1-.9-.3-1.1-.5-.2-1.2.1-1.6-.1 0-.4.1-1.2.1-2.1 0-3.1-1.8-4.9-4.7-4.9Z" />,
        'stroke'
      );

    case 'youtube':
      return svg(
        <path d="M21.58 7.19a2.75 2.75 0 0 0-1.94-1.95C17.93 4.75 12 4.75 12 4.75s-5.93 0-7.64.49A2.75 2.75 0 0 0 2.42 7.19C1.93 8.9 1.93 12.25 1.93 12.25s0 3.35.49 5.06a2.75 2.75 0 0 0 1.94 1.95c1.71.49 7.64.49 7.64.49s5.93 0 7.64-.49a2.75 2.75 0 0 0 1.94-1.95c.49-1.71.49-5.06.49-5.06s0-3.35-.49-5.06ZM9.98 15.46V9.04l5.24 3.21-5.24 3.21Z" />
      );

    case 'vimeo':
      return svg(
        <path d="M21.9 7.15c-.09 1.97-1.47 4.66-4.13 8.08-2.75 3.57-5.08 5.36-6.98 5.36-1.18 0-2.17-1.09-2.99-3.27l-1.63-5.98c-.6-2.18-1.25-3.27-1.94-3.27-.15 0-.68.32-1.59.95L1.7 7.8c1-.88 1.98-1.76 2.95-2.64 1.33-1.15 2.33-1.75 2.99-1.81 1.57-.15 2.54.92 2.9 3.22.39 2.48.66 4.02.82 4.62.45 2.06.95 3.09 1.5 3.09.42 0 1.06-.67 1.9-2 .84-1.33 1.29-2.34 1.36-3.04.12-1.15-.33-1.73-1.36-1.73-.48 0-.98.11-1.49.33.99-3.24 2.88-4.81 5.66-4.72 2.07.06 3.05 1.4 2.97 4.03Z" />
      );

    case 'twitch':
      return svg(
        <>
          <path d="M4 3h17v11l-4 4h-4l-3 3v-3H6l-2-2V3Z" />
          <path d="M11 8v4" />
          <path d="M16 8v4" />
        </>,
        'stroke'
      );

    case 'spotify':
      return svg(
        <>
          <circle cx="12" cy="12" r="9.5" />
          <path d="M7.5 9.8c2.9-.8 6.4-.5 9.1 1" />
          <path d="M8.3 13c2.3-.6 5.1-.4 7.3.8" />
          <path d="M9.1 16c1.8-.4 3.9-.2 5.6.7" />
        </>,
        'stroke'
      );

    case 'soundcloud':
      return svg(
        <path d="M11.6 17.5h7.6a3.3 3.3 0 0 0 .4-6.58A5.2 5.2 0 0 0 9.8 8.3c-.22.07-.35.25-.35.48v8.24c0 .27.21.48.48.48h1.67ZM7.2 9.9a.75.75 0 0 0-.75.75v6.1a.75.75 0 0 0 1.5 0v-6.1a.75.75 0 0 0-.75-.75Zm-2.5 1.9a.75.75 0 0 0-.75.75v4.2a.75.75 0 0 0 1.5 0v-4.2a.75.75 0 0 0-.75-.75Zm-2.4 1.6a.75.75 0 0 0-.75.75v2.6a.75.75 0 0 0 1.5 0v-2.6a.75.75 0 0 0-.75-.75Z" />
      );

    case 'bandcamp':
      return svg(<path d="M1.5 18.2 8.2 5.8H22.5L15.8 18.2H1.5Z" />);

    case 'apple-music':
    case 'audio':
      return svg(
        <>
          <path d="M9 18V6.2l11-2V16" />
          <circle cx="6.5" cy="18" r="2.5" />
          <circle cx="17.5" cy="16" r="2.5" />
        </>,
        'stroke'
      );

    case 'behance':
      return svg(
        <>
          <path d="M2 7h4.6c1.9 0 3.2.9 3.2 2.5 0 1.1-.6 1.9-1.6 2.2 1.3.3 2.1 1.2 2.1 2.6 0 1.9-1.4 3.1-3.6 3.1H2V7Zm2.4 4h2c.8 0 1.3-.4 1.3-1.1 0-.7-.5-1.1-1.3-1.1h-2V11Zm0 4.4h2.2c.9 0 1.5-.4 1.5-1.2 0-.8-.6-1.3-1.5-1.3H4.4v2.5Z" />
          <path d="M14.2 7.2h5.5v1.6h-5.5V7.2Zm2.9 2.6c2.6 0 4.4 1.7 4.4 4.5v.7h-6.4c.2 1.2 1 1.9 2.3 1.9.9 0 1.6-.3 2-.9h2c-.6 1.6-2 2.6-4.1 2.6-2.7 0-4.6-1.8-4.6-4.4 0-2.6 1.8-4.4 4.4-4.4Zm-2 3.5h4c-.2-1.1-.9-1.8-2-1.8-1 0-1.8.7-2 1.8Z" />
        </>
      );

    case 'dribbble':
      return svg(
        <>
          <circle cx="12" cy="12" r="9.5" />
          <path d="M8.5 3.2c3.7 4.6 5.9 9.2 7.2 17.3" />
          <path d="M19.3 6.2c-3.1 3.7-7.7 5.5-16.6 5.3" />
          <path d="M21.4 13.4c-5.8-1.1-11.2.4-14.9 6.3" />
        </>,
        'stroke'
      );

    case 'artstation':
      return svg(
        <path d="M2 16.9 3.6 19.7c.34.6.97.96 1.66.96h10.82l-2.16-3.76H2Zm19.72-.06L15.17 5.47a1.9 1.9 0 0 0-1.66-.97h-3.3l9.32 16.14 2.19-3.8Zm-9.95-2.06L7.9 8.08 4.02 14.78h7.75Z" />
      );

    case 'arena':
      return svg(
        <>
          <circle cx="8" cy="7.5" r="2.1" />
          <circle cx="16" cy="7.5" r="2.1" />
          <circle cx="5.2" cy="12" r="2.1" />
          <circle cx="18.8" cy="12" r="2.1" />
          <circle cx="8" cy="16.5" r="2.1" />
          <circle cx="16" cy="16.5" r="2.1" />
        </>
      );

    case 'figma':
      return svg(
        <>
          <path d="M9 3h3v6H9a3 3 0 0 1 0-6Z" />
          <path d="M12 3h3a3 3 0 0 1 0 6h-3V3Z" />
          <path d="M9 9h3v6H9a3 3 0 0 1 0-6Z" />
          <circle cx="15" cy="12" r="3" />
          <path d="M9 15h3v3a3 3 0 1 1-3-3Z" />
        </>,
        'stroke'
      );

    case 'flickr':
      return svg(
        <>
          <circle cx="7.5" cy="12" r="4.2" />
          <circle cx="16.5" cy="12" r="4.2" opacity="0.65" />
        </>
      );

    case 'github':
      return svg(
        <path d="M12 2.2A9.8 9.8 0 0 0 8.9 21.3c.49.09.67-.21.67-.47v-1.7c-2.73.59-3.3-1.31-3.3-1.31-.45-1.13-1.09-1.43-1.09-1.43-.89-.61.07-.6.07-.6.98.07 1.5 1.01 1.5 1.01.87 1.5 2.29 1.07 2.85.82.09-.63.34-1.07.62-1.31-2.18-.25-4.47-1.09-4.47-4.85 0-1.07.38-1.95 1.01-2.63-.1-.25-.44-1.25.1-2.6 0 0 .83-.26 2.7 1.01a9.4 9.4 0 0 1 4.92 0c1.87-1.27 2.7-1.01 2.7-1.01.54 1.35.2 2.35.1 2.6.63.68 1.01 1.56 1.01 2.63 0 3.77-2.3 4.6-4.49 4.84.35.3.67.9.67 1.82v2.7c0 .26.18.57.68.47A9.8 9.8 0 0 0 12 2.2Z" />
      );

    case 'gitlab':
      return svg(
        <path d="m21.5 13.4-1.1-3.4-2.2-6.7a.5.5 0 0 0-.95 0L15.1 10H8.9L6.75 3.3a.5.5 0 0 0-.95 0L3.6 10l-1.1 3.4a1 1 0 0 0 .36 1.12L12 21.2l9.14-6.68a1 1 0 0 0 .36-1.12Z" />,
        'stroke'
      );

    case 'codepen':
      return svg(
        <>
          <polygon points="12 2.5 21.5 8.8 21.5 15.2 12 21.5 2.5 15.2 2.5 8.8 12 2.5" />
          <line x1="12" y1="21.5" x2="12" y2="15.2" />
          <polyline points="21.5 8.8 12 15.2 2.5 8.8" />
          <polyline points="2.5 15.2 12 8.8 21.5 15.2" />
          <line x1="12" y1="2.5" x2="12" y2="8.8" />
        </>,
        'stroke'
      );

    case 'itchio':
      return svg(
        <>
          <rect x="3" y="8" width="18" height="11" rx="3" />
          <path d="M7.5 13.5h3" />
          <path d="M9 12v3" />
          <circle cx="15.5" cy="12.5" r="0.8" fill="currentColor" stroke="none" />
          <circle cx="17.5" cy="14.5" r="0.8" fill="currentColor" stroke="none" />
          <path d="M5 8 6.5 4.5h11L19 8" />
        </>,
        'stroke'
      );

    case 'whatsapp':
      return svg(
        <>
          <path d="M20.5 11.7a8.5 8.5 0 0 1-12.6 7.5L3.5 20.5l1.3-4.2A8.5 8.5 0 1 1 20.5 11.7Z" />
          <path d="M9.3 8.8c.3-.3.7-.3.9.1l.9 1.5c.2.3.1.7-.1.9l-.5.5c.6 1.1 1.5 2 2.6 2.6l.5-.5c.2-.2.6-.3.9-.1l1.5.9c.4.2.4.6.1.9-.6.6-1.6.9-2.5.6-2.2-.7-4.5-3-5.2-5.2-.3-.9 0-1.9.6-2.5Z" />
        </>,
        'stroke'
      );

    case 'telegram':
      return svg(
        <path d="M21.4 3.7 2.8 10.9c-.8.3-.8 1.4 0 1.7l4.6 1.6 1.7 5.3c.2.7 1.1.9 1.6.4l2.5-2.5 4.6 3.4c.7.5 1.6.1 1.8-.7l2.9-15.2c.2-.9-.6-1.6-1.1-1.2Z" />,
        'stroke'
      );

    case 'signal':
      return svg(
        <>
          <path d="M19 11.8a7 7 0 0 1-10.3 6.2L5 19l1-3.6A7 7 0 1 1 19 11.8Z" />
          <circle cx="12" cy="12" r="9.6" strokeDasharray="3 3" />
        </>,
        'stroke'
      );

    case 'email':
      return svg(
        <>
          <rect x="3" y="5" width="18" height="14" rx="2" />
          <path d="m3.5 6.5 8.5 6 8.5-6" />
        </>,
        'stroke'
      );

    case 'calendar':
      return svg(
        <>
          <rect x="3" y="4.5" width="18" height="16.5" rx="2" />
          <path d="M8 2.5v4M16 2.5v4M3 9.5h18" />
        </>,
        'stroke'
      );

    case 'substack':
      return svg(
        <path d="M4 3h16v2.4H4V3Zm0 4.6h16V10H4V7.6Zm0 4.6h16V21l-8-4.5L4 21v-8.8Z" />
      );

    case 'medium':
      return svg(
        <>
          <circle cx="6.8" cy="12" r="4.8" />
          <ellipse cx="15.3" cy="12" rx="2.5" ry="4.5" />
          <ellipse cx="20.4" cy="12" rx="1.1" ry="4" />
        </>
      );

    case 'patreon':
      return svg(
        <>
          <rect x="3.5" y="4" width="3.5" height="16" rx="0.8" />
          <circle cx="14.7" cy="10.2" r="6" />
        </>
      );

    case 'kofi':
      return svg(
        <>
          <path d="M3.5 7h12v7.5a4.5 4.5 0 0 1-4.5 4.5H8a4.5 4.5 0 0 1-4.5-4.5V7Z" />
          <path d="M15.5 8.5h2.3a2.5 2.5 0 0 1 0 5h-2.3" />
          <path d="M9.5 14.5s-2.5-1.5-2.5-3.2a1.4 1.4 0 0 1 2.5-.9 1.4 1.4 0 0 1 2.5.9c0 1.7-2.5 3.2-2.5 3.2Z" />
        </>,
        'stroke'
      );

    case 'shop':
      return svg(
        <>
          <path d="M5 8h14l-1 12H6L5 8Z" />
          <path d="M8.5 8V6.5a3.5 3.5 0 0 1 7 0V8" />
        </>,
        'stroke'
      );

    case 'linktree':
      return svg(
        <>
          <path d="M12 3.5v8.2" />
          <path d="m7.2 6.8 9.6 6.4" />
          <path d="m16.8 6.8-9.6 6.4" />
          <path d="M5.5 10h13" />
          <path d="M12 15v5.5" />
        </>,
        'stroke'
      );

    case 'video':
      return svg(<polygon points="7 4.8 20 12 7 19.2 7 4.8" />, 'stroke');

    case 'demo':
      return svg(
        <>
          <path d="M7 17 17 7" />
          <path d="M8.5 7H17v8.5" />
        </>,
        'stroke'
      );

    case 'press':
      return svg(
        <>
          <path d="M4 5.5A1.5 1.5 0 0 1 5.5 4h11A1.5 1.5 0 0 1 18 5.5V18a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V5.5Z" />
          <path d="M18 9h1.5A1.5 1.5 0 0 1 21 10.5V18a2 2 0 0 1-2 2h-3" />
          <path d="M7.5 8.5h7M7.5 12h7M7.5 15.5h4.5" />
        </>,
        'stroke'
      );

    default:
      return svg(
        <>
          <circle cx="12" cy="12" r="9.2" />
          <path d="M3 12h18" />
          <path d="M12 2.8a14 14 0 0 1 0 18.4 14 14 0 0 1 0-18.4Z" />
        </>,
        'stroke'
      );
  }
}
