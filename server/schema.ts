import { z } from 'zod';

export const BuiltInThemeIdSchema = z.enum([
  'studio-dark',
  'gallery-light',
  'synth-amber',
  'blueprint-cyan',
  'brutalist-mono',
]);

export type BuiltInThemeId = z.infer<typeof BuiltInThemeIdSchema>;

export const ThemeIdSchema = z.string().min(1).max(80);
export type ThemeId = z.infer<typeof ThemeIdSchema>;

const HexColorSchema = z
  .string()
  .regex(/^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/, 'Expected hex color like #38bdf8');

export const CustomThemeColorsSchema = z.object({
  bg: HexColorSchema,
  bgElevated: HexColorSchema,
  fg: HexColorSchema,
  fgMuted: HexColorSchema,
  accent: HexColorSchema,
  border: HexColorSchema,
});

export type CustomThemeColors = z.infer<typeof CustomThemeColorsSchema>;

export const BackgroundPatternSchema = z.enum([
  'dots',
  'grid',
  'blueprint',
  'crosshairs',
  'isometric',
  'hex',
  'crosshatch',
  'scanlines',
  'sonar',
  'moire',
  'waves',
  'circuit',
  'topo',
  'chevron',
  'radial-glow',
  'aurora',
  'linear-gradient',
  'conic-rays',
  'noise',
  'perlin',
  'turbulence',
  'noise-topo',
  'noise-flow',
  'noise-cellular',
  'noise-pcb',
  'noise-contour-sharp',
  'noise-shards',
  'noise-maze',
  'noise-glitch',
  'brushed',
  'image',
  'none',
]);

export type BackgroundPattern = z.infer<typeof BackgroundPatternSchema>;

export const BackgroundImageFitSchema = z.enum(['cover', 'contain', 'tile']);
export type BackgroundImageFit = z.infer<typeof BackgroundImageFitSchema>;

export const BackgroundOverlaySchema = z.enum(['none', 'dots', 'grid', 'scanlines', 'noise']);
export type BackgroundOverlay = z.infer<typeof BackgroundOverlaySchema>;

export const BackgroundBlendModeSchema = z.enum([
  'normal',
  'multiply',
  'screen',
  'overlay',
  'soft-light',
  'difference',
  'exclusion',
  'color-dodge',
]);
export type BackgroundBlendMode = z.infer<typeof BackgroundBlendModeSchema>;

export const BackgroundScrollModeSchema = z.enum(['fixed', 'scroll', 'parallax']);
export type BackgroundScrollMode = z.infer<typeof BackgroundScrollModeSchema>;

export const BackgroundAnimationSchema = z.enum(['none', 'drift', 'pulse', 'orbit', 'hue']);
export type BackgroundAnimation = z.infer<typeof BackgroundAnimationSchema>;

export const CustomThemeSchema = z.object({
  id: z.string().min(1).max(80),
  name: z.string().min(1).max(60),
  polarity: z.enum(['dark', 'light']).default('dark'),
  description: z.string().max(120).default('Custom color palette'),
  radius: z.enum(['0px', '3px', '8px']).default('3px'),
  gridPattern: BackgroundPatternSchema.default('dots'),
  bgSecondary: HexColorSchema.optional(),
  bgGradientAngle: z.number().min(0).max(360).optional(),
  bgPatternOpacity: z.number().min(0.04).max(1).optional(),
  bgScale: z.number().min(0.05).max(10).optional(),
  bgLineWidth: z.number().min(0.5).max(4).optional(),
  bgPosX: z.number().min(0).max(100).optional(),
  bgPosY: z.number().min(0).max(100).optional(),
  bgSeed: z.number().int().min(1).max(999).optional(),
  bgImageUrl: z.string().max(500).optional(),
  bgImageFit: BackgroundImageFitSchema.optional(),
  bgOverlay: BackgroundOverlaySchema.optional(),
  bgBlendMode: BackgroundBlendModeSchema.optional(),
  bgBlur: z.number().min(0).max(24).optional(),
  bgBrightness: z.number().min(40).max(180).optional(),
  bgContrast: z.number().min(50).max(200).optional(),
  bgSaturate: z.number().min(0).max(250).optional(),
  bgHueRotate: z.number().min(0).max(360).optional(),
  bgInvert: z.boolean().optional(),
  bgScrollMode: BackgroundScrollModeSchema.optional(),
  bgParallaxSpeed: z.number().min(-0.5).max(1).optional(),
  bgAnimation: BackgroundAnimationSchema.optional(),
  bgAnimationDuration: z.number().min(5).max(60).optional(),
  cardOpacity: z.number().min(0.45).max(1).optional(),
  cardBlur: z.number().min(0).max(24).optional(),
  customCss: z.string().max(12000).optional(),
  colors: CustomThemeColorsSchema,
  /** Explicit color overrides for the opposite polarity (auto-derived via hue-preserving HSL mirroring if omitted). */
  altColors: CustomThemeColorsSchema.optional(),
  /** Optional pattern/glow color override specifically for the opposite polarity. */
  altBgSecondary: HexColorSchema.optional(),
  /** Optional pattern/noise intensity override specifically for the opposite polarity. */
  altBgPatternOpacity: z.number().min(0.04).max(1).optional(),
});

export type CustomTheme = z.infer<typeof CustomThemeSchema>;

export const LinkItemSchema = z.object({
  id: z.string().min(1),
  label: z.string().min(1),
  url: z.string().min(1),
  icon: z.string().default('globe'),
});

export type LinkItem = z.infer<typeof LinkItemSchema>;

export const AvailabilitySchema = z.object({
  show: z.boolean().default(true),
  status: z.enum(['available', 'limited', 'unavailable']).default('available'),
  label: z.string().default('Available for commissions & collaborations'),
});

export type Availability = z.infer<typeof AvailabilitySchema>;

export const ProfileSchema = z.object({
  name: z.string().min(1),
  tagline: z.string().default(''),
  roles: z.array(z.string()).default([]),
  bioMarkdown: z.string().default(''),
  avatarUrl: z.string().default(''),
  location: z.string().default(''),
  availability: AvailabilitySchema.default({
    show: true,
    status: 'available',
    label: 'Available for commissions & collaborations',
  }),
  email: z.string().default(''),
  website: z.string().default(''),
  links: z.array(LinkItemSchema).default([]),
});

export type Profile = z.infer<typeof ProfileSchema>;

export const GalleryImageSchema = z.object({
  id: z.string().min(1),
  url: z.string().min(1),
  caption: z.string().default(''),
});

export type GalleryImage = z.infer<typeof GalleryImageSchema>;

export const ProjectLinkTypeSchema = z.string().min(1).max(40);

export type ProjectLinkType = z.infer<typeof ProjectLinkTypeSchema>;

export const ProjectLinkSchema = z.object({
  id: z.string().min(1),
  label: z.string().min(1),
  url: z.string().min(1),
  type: ProjectLinkTypeSchema.default('globe'),
});

export type ProjectLink = z.infer<typeof ProjectLinkSchema>;

export const ProjectSchema = z.object({
  id: z.string().min(1),
  title: z.string().min(1),
  year: z.string().default(''),
  role: z.string().default(''),
  category: z.string().default('Interactive Systems'),
  tags: z.array(z.string()).default([]),
  summary: z.string().default(''),
  descriptionMarkdown: z.string().default(''),
  coverImage: z.string().default(''),
  gallery: z.array(GalleryImageSchema).default([]),
  links: z.array(ProjectLinkSchema).default([]),
  featured: z.boolean().default(false),
  hidden: z.boolean().default(false),
  includeInExport: z.boolean().default(true),
});

export type Project = z.infer<typeof ProjectSchema>;

export const CvItemSchema = z.object({
  id: z.string().min(1),
  title: z.string().min(1),
  organization: z.string().default(''),
  location: z.string().default(''),
  period: z.string().default(''),
  descriptionMarkdown: z.string().default(''),
  url: z.string().default(''),
  urlIcon: z.string().max(40).optional(),
  tags: z.array(z.string()).default([]),
  hidden: z.boolean().default(false),
});

export type CvItem = z.infer<typeof CvItemSchema>;

export const SkillGroupSchema = z.object({
  id: z.string().min(1),
  label: z.string().min(1),
  skills: z.array(z.string()).default([]),
});

export type SkillGroup = z.infer<typeof SkillGroupSchema>;

export const CvSectionTypeSchema = z.enum([
  'experience',
  'exhibitions',
  'education',
  'skills',
  'custom',
]);

export type CvSectionType = z.infer<typeof CvSectionTypeSchema>;

export const CvSectionSchema = z.object({
  id: z.string().min(1),
  type: CvSectionTypeSchema.default('custom'),
  title: z.string().min(1),
  showOnWeb: z.boolean().default(true),
  includeInExport: z.boolean().default(true),
  items: z.array(CvItemSchema).default([]),
  skillGroups: z.array(SkillGroupSchema).default([]),
});

export type CvSection = z.infer<typeof CvSectionSchema>;

// Multilingual translation pack (YouTube-subtitles model: manual tracks + auto-translate)
export const ProfileTranslationSchema = z.object({
  tagline: z.string().optional(),
  roles: z.array(z.string()).optional(),
  bioMarkdown: z.string().optional(),
  location: z.string().optional(),
  availabilityLabel: z.string().optional(),
});

export type ProfileTranslation = z.infer<typeof ProfileTranslationSchema>;

export const ProjectTranslationSchema = z.object({
  title: z.string().optional(),
  role: z.string().optional(),
  summary: z.string().optional(),
  descriptionMarkdown: z.string().optional(),
  galleryCaptions: z.record(z.string(), z.string()).optional(),
  linkLabels: z.record(z.string(), z.string()).optional(),
});

export type ProjectTranslation = z.infer<typeof ProjectTranslationSchema>;

export const CvItemTranslationSchema = z.object({
  title: z.string().optional(),
  organization: z.string().optional(),
  location: z.string().optional(),
  period: z.string().optional(),
  descriptionMarkdown: z.string().optional(),
});

export type CvItemTranslation = z.infer<typeof CvItemTranslationSchema>;

export const SkillGroupTranslationSchema = z.object({
  label: z.string().optional(),
  skills: z.array(z.string()).optional(),
});

export type SkillGroupTranslation = z.infer<typeof SkillGroupTranslationSchema>;

export const CvSectionTranslationSchema = z.object({
  title: z.string().optional(),
  items: z.record(z.string(), CvItemTranslationSchema).optional(),
  skillGroups: z.record(z.string(), SkillGroupTranslationSchema).optional(),
});

export type CvSectionTranslation = z.infer<typeof CvSectionTranslationSchema>;

export const TranslationPackSchema = z.object({
  languageCode: z.string().min(2).max(16),
  label: z.string().min(1).max(60),
  source: z.enum(['manual', 'auto-edited', 'auto']).default('manual'),
  updatedAt: z.string().default(() => new Date().toISOString()),
  profile: ProfileTranslationSchema.default({}),
  categories: z.record(z.string(), z.string()).default({}),
  projects: z.record(z.string(), ProjectTranslationSchema).default({}),
  cvSections: z.record(z.string(), CvSectionTranslationSchema).default({}),
});

export type TranslationPack = z.infer<typeof TranslationPackSchema>;

export const I18nConfigSchema = z.object({
  defaultLanguage: z.string().min(2).max(16).default('en'),
  visitorDefaultLanguage: z.string().min(2).max(16).default('original'),
  autoTranslateEnabled: z.boolean().default(true),
  translations: z.record(z.string(), TranslationPackSchema).default({}),
});

export type I18nConfig = z.infer<typeof I18nConfigSchema>;

/** Schema for social sharing / Open Graph / Twitter Card thumbnail metadata. */
export const ShareMetaSchema = z.object({
  title: z.string().max(160).default(''),
  description: z.string().max(320).default(''),
  imageUrl: z.string().max(500).default(''),
  squareImageUrl: z.string().max(500).default(''),
  iconUrl: z.string().max(500).default(''),
  siteName: z.string().max(100).default(''),
  canonicalUrl: z.string().max(300).default(''),
  twitterCard: z.enum(['summary_large_image', 'summary']).default('summary_large_image'),
  twitterHandle: z.string().max(60).default(''),
  themeColor: z
    .string()
    .regex(/^$|^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/, 'Expected hex color or empty')
    .default(''),
});

export type ShareMeta = z.infer<typeof ShareMetaSchema>;

/** Schema for top-level site metadata including tab title, default theme, and share card settings. */
export const PortfolioMetaSchema = z.object({
  siteTitle: z.string().default('Art & Tech Portfolio'),
  defaultTheme: ThemeIdSchema.default('studio-dark'),
  share: ShareMetaSchema.default({
    title: '',
    description: '',
    imageUrl: '',
    squareImageUrl: '',
    iconUrl: '',
    siteName: '',
    canonicalUrl: '',
    twitterCard: 'summary_large_image',
    twitterHandle: '',
    themeColor: '',
  }),
});

export const PortfolioDataSchema = z.object({
  version: z.number().int().positive().default(1),
  updatedAt: z.string().default(() => new Date().toISOString()),
  meta: PortfolioMetaSchema.default({
    siteTitle: 'Art & Tech Portfolio',
    defaultTheme: 'studio-dark',
    share: {
      title: '',
      description: '',
      imageUrl: '',
      squareImageUrl: '',
      iconUrl: '',
      siteName: '',
      canonicalUrl: '',
      twitterCard: 'summary_large_image',
      twitterHandle: '',
      themeColor: '',
    },
  }),
  customThemes: z.array(CustomThemeSchema).default([]),
  i18n: I18nConfigSchema.default({
    defaultLanguage: 'en',
    visitorDefaultLanguage: 'original',
    autoTranslateEnabled: true,
    translations: {},
  }),
  profile: ProfileSchema,
  categories: z.array(z.string()).default([
    'Interactive Systems',
    'Audio/Visual',
    'Hardware',
    'Web/Code',
  ]),
  projects: z.array(ProjectSchema).default([]),
  cvSections: z.array(CvSectionSchema).default([]),
});

export type PortfolioData = z.infer<typeof PortfolioDataSchema>;
