/** Shared frontend TypeScript definitions re-exported from the server Zod schemas. */
export type {
  BuiltInThemeId,
  ThemeId,
  BackgroundPattern,
  BackgroundImageFit,
  BackgroundOverlay,
  BackgroundBlendMode,
  BackgroundScrollMode,
  BackgroundAnimation,
  CustomThemeColors,
  CustomTheme,
  LinkItem,
  Availability,
  Profile,
  GalleryImage,
  ProjectLinkType,
  ProjectLink,
  Project,
  CvItem,
  SkillGroup,
  CvSectionType,
  CvSection,
  ProfileTranslation,
  ProjectTranslation,
  CvItemTranslation,
  SkillGroupTranslation,
  CvSectionTranslation,
  TranslationPack,
  I18nConfig,
  ShareMeta,
  PortfolioData,
} from '../../server/schema';

export interface AuthState {
  authenticated: boolean;
  authConfigured: boolean;
  shortcutEnabled?: boolean;
  adminPath?: string;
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

export interface UploadedFileItem {
  filename: string;
  url: string;
  bytes: number;
  updatedAt: string;
  ext: string;
  isSeed: boolean;
}

export type ExportMode = 'full' | 'compact';
export type PdfThemeMode = 'themed' | 'paper';
export type PdfBackgroundMode = 'continuous' | 'repeat-page';
