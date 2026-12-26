import type {
  CvItemTranslation,
  CvSectionTranslation,
  I18nConfig,
  PortfolioData,
  ProjectTranslation,
  SkillGroupTranslation,
  TranslationPack,
} from '../types/portfolio';
import { translateTexts } from './api';

export interface LanguageOption {
  code: string;
  nativeName: string;
  englishName: string;
  rtl?: boolean;
}

export const SUPPORTED_LANGUAGES: LanguageOption[] = [
  { code: 'en', nativeName: 'English', englishName: 'English' },
  { code: 'es', nativeName: 'Español', englishName: 'Spanish' },
  { code: 'fr', nativeName: 'Français', englishName: 'French' },
  { code: 'de', nativeName: 'Deutsch', englishName: 'German' },
  { code: 'pt', nativeName: 'Português', englishName: 'Portuguese' },
  { code: 'it', nativeName: 'Italiano', englishName: 'Italian' },
  { code: 'nl', nativeName: 'Nederlands', englishName: 'Dutch' },
  { code: 'no', nativeName: 'Norsk', englishName: 'Norwegian' },
  { code: 'sv', nativeName: 'Svenska', englishName: 'Swedish' },
  { code: 'ca', nativeName: 'Català', englishName: 'Catalan' },
  { code: 'pl', nativeName: 'Polski', englishName: 'Polish' },
  { code: 'tr', nativeName: 'Türkçe', englishName: 'Turkish' },
  { code: 'uk', nativeName: 'Українська', englishName: 'Ukrainian' },
  { code: 'ru', nativeName: 'Русский', englishName: 'Russian' },
  { code: 'ja', nativeName: '日本語', englishName: 'Japanese' },
  { code: 'zh-CN', nativeName: '中文 (简体)', englishName: 'Chinese (Simplified)' },
  { code: 'ko', nativeName: '한국어', englishName: 'Korean' },
  { code: 'ar', nativeName: 'العربية', englishName: 'Arabic', rtl: true },
];

/** Looks up display metadata (native name, English name, RTL flag) for an ISO language code. */
export function getLanguageOption(code: string): LanguageOption {
  const lower = code.toLowerCase();
  const exact = SUPPORTED_LANGUAGES.find((l) => l.code.toLowerCase() === lower);
  if (exact) return exact;
  return { code, nativeName: code.toUpperCase(), englishName: code.toUpperCase() };
}

export interface UiStrings {
  navProjects: string;
  navCv: string;
  exportBtn: string;
  themeBtn: string;
  profileLabel: string;
  selectedWorksLabel: string;
  projectsTitle: string;
  cvLabel: string;
  cvTitle: string;
  allCategories: string;
  filterPlaceholder: string;
  inspectWork: string;
  roleLabel: string;
  yearLabel: string;
  categoryLabel: string;
  toolsStackLabel: string;
  updatedLabel: string;
  autoTranslatedNotice: string;
  showOriginal: string;
}

const DEFAULT_UI: UiStrings = {
  navProjects: 'Projects',
  navCv: 'CV & Background',
  exportBtn: 'Export',
  themeBtn: 'Theme',
  profileLabel: '00 // PROFILE',
  selectedWorksLabel: '01 // SELECTED WORKS',
  projectsTitle: 'Projects Showcase',
  cvLabel: '02 // CURRICULUM VITAE',
  cvTitle: 'Background & CV',
  allCategories: 'All',
  filterPlaceholder: 'Filter title, tool, tag…',
  inspectWork: 'Inspect Work →',
  roleLabel: 'Role',
  yearLabel: 'Year',
  categoryLabel: 'Category',
  toolsStackLabel: 'Tools & Stack',
  updatedLabel: 'Updated',
  autoTranslatedNotice: 'Auto-translated',
  showOriginal: 'Show original',
};

const UI_DICTIONARIES: Record<string, Partial<UiStrings>> = {
  es: {
    navProjects: 'Proyectos',
    navCv: 'CV y Trayectoria',
    exportBtn: 'Exportar',
    themeBtn: 'Tema',
    profileLabel: '00 // PERFIL',
    selectedWorksLabel: '01 // OBRAS SELECTAS',
    projectsTitle: 'Proyectos',
    cvLabel: '02 // CURRÍCULUM',
    cvTitle: 'Trayectoria y CV',
    allCategories: 'Todos',
    filterPlaceholder: 'Filtrar título, herramienta…',
    inspectWork: 'Ver obra →',
    roleLabel: 'Rol',
    yearLabel: 'Año',
    categoryLabel: 'Categoría',
    toolsStackLabel: 'Herramientas y Stack',
    updatedLabel: 'Actualizado',
    autoTranslatedNotice: 'Traducido automáticamente',
    showOriginal: 'Ver original',
  },
  fr: {
    navProjects: 'Projets',
    navCv: 'CV & Parcours',
    exportBtn: 'Exporter',
    themeBtn: 'Thème',
    profileLabel: '00 // PROFIL',
    selectedWorksLabel: '01 // ŒUVRES CHOISIES',
    projectsTitle: 'Projets',
    cvLabel: '02 // CURRICULUM VITAE',
    cvTitle: 'Parcours & CV',
    allCategories: 'Tous',
    filterPlaceholder: 'Filtrer titre, outil, tag…',
    inspectWork: 'Explorer →',
    roleLabel: 'Rôle',
    yearLabel: 'Année',
    categoryLabel: 'Catégorie',
    toolsStackLabel: 'Outils & Stack',
    updatedLabel: 'Mis à jour',
    autoTranslatedNotice: 'Traduit automatiquement',
    showOriginal: 'Voir l’original',
  },
  de: {
    navProjects: 'Projekte',
    navCv: 'Lebenslauf',
    exportBtn: 'Export',
    themeBtn: 'Theme',
    profileLabel: '00 // PROFIL',
    selectedWorksLabel: '01 // AUSGEWÄHLTE WERKE',
    projectsTitle: 'Projekte',
    cvLabel: '02 // LEBENSLAUF',
    cvTitle: 'Werdegang & CV',
    allCategories: 'Alle',
    filterPlaceholder: 'Titel, Tool, Tag filtern…',
    inspectWork: 'Ansehen →',
    roleLabel: 'Rolle',
    yearLabel: 'Jahr',
    categoryLabel: 'Kategorie',
    toolsStackLabel: 'Werkzeuge & Stack',
    updatedLabel: 'Aktualisiert',
    autoTranslatedNotice: 'Automatisch übersetzt',
    showOriginal: 'Original anzeigen',
  },
  pt: {
    navProjects: 'Projetos',
    navCv: 'CV & Trajetória',
    exportBtn: 'Exportar',
    themeBtn: 'Tema',
    profileLabel: '00 // PERFIL',
    selectedWorksLabel: '01 // OBRAS SELECIONADAS',
    projectsTitle: 'Projetos',
    cvLabel: '02 // CURRÍCULO',
    cvTitle: 'Trajetória & CV',
    allCategories: 'Todos',
    filterPlaceholder: 'Filtrar título, ferramenta…',
    inspectWork: 'Explorar →',
    roleLabel: 'Função',
    yearLabel: 'Ano',
    categoryLabel: 'Categoria',
    toolsStackLabel: 'Ferramentas & Stack',
    updatedLabel: 'Atualizado',
    autoTranslatedNotice: 'Traduzido automaticamente',
    showOriginal: 'Ver original',
  },
  it: {
    navProjects: 'Progetti',
    navCv: 'CV e Percorso',
    exportBtn: 'Esporta',
    themeBtn: 'Tema',
    profileLabel: '00 // PROFILO',
    selectedWorksLabel: '01 // OPERE SELEZIONATE',
    projectsTitle: 'Progetti',
    cvLabel: '02 // CURRICULUM VITAE',
    cvTitle: 'Percorso & CV',
    allCategories: 'Tutti',
    filterPlaceholder: 'Filtra titolo, strumento…',
    inspectWork: 'Esplora →',
    roleLabel: 'Ruolo',
    yearLabel: 'Anno',
    categoryLabel: 'Categoria',
    toolsStackLabel: 'Strumenti & Stack',
    updatedLabel: 'Aggiornato',
    autoTranslatedNotice: 'Tradotto automaticamente',
    showOriginal: 'Mostra originale',
  },
  ja: {
    navProjects: 'プロジェクト',
    navCv: '経歴・CV',
    exportBtn: '出力',
    themeBtn: 'テーマ',
    profileLabel: '00 // プロフィール',
    selectedWorksLabel: '01 // 作品',
    projectsTitle: 'プロジェクト一覧',
    cvLabel: '02 // 経歴',
    cvTitle: '経歴・CV',
    allCategories: 'すべて',
    filterPlaceholder: 'タイトル・ツールを検索…',
    inspectWork: '詳細を見る →',
    roleLabel: '役割',
    yearLabel: '年',
    categoryLabel: 'カテゴリー',
    toolsStackLabel: '使用ツール・技術',
    updatedLabel: '更新日',
    autoTranslatedNotice: '自動翻訳',
    showOriginal: '原文を表示',
  },
  'zh-cn': {
    navProjects: '项目作品',
    navCv: '履历背景',
    exportBtn: '导出',
    themeBtn: '主题',
    profileLabel: '00 // 个人简介',
    selectedWorksLabel: '01 // 精选作品',
    projectsTitle: '项目展示',
    cvLabel: '02 // 个人履历',
    cvTitle: '背景与履历',
    allCategories: '全部',
    filterPlaceholder: '筛选标题、工具、标签…',
    inspectWork: '查看作品 →',
    roleLabel: '角色',
    yearLabel: '年份',
    categoryLabel: '分类',
    toolsStackLabel: '工具与技术栈',
    updatedLabel: '更新于',
    autoTranslatedNotice: '自动翻译',
    showOriginal: '查看原文',
  },
  ko: {
    navProjects: '프로젝트',
    navCv: '이력 및 CV',
    exportBtn: '내보내기',
    themeBtn: '테마',
    profileLabel: '00 // 프로필',
    selectedWorksLabel: '01 // 주요 작업',
    projectsTitle: '프로젝트',
    cvLabel: '02 // 이력서',
    cvTitle: '경력 및 CV',
    allCategories: '전체',
    filterPlaceholder: '제목, 도구, 태그 검색…',
    inspectWork: '자세히 보기 →',
    roleLabel: '역할',
    yearLabel: '연도',
    categoryLabel: '카테고리',
    toolsStackLabel: '도구 및 기술 스택',
    updatedLabel: '업데이트',
    autoTranslatedNotice: '자동 번역됨',
    showOriginal: '원본 보기',
  },
  nl: {
    navProjects: 'Projecten',
    navCv: 'CV & Achtergrond',
    exportBtn: 'Export',
    themeBtn: 'Thema',
    profileLabel: '00 // PROFIEL',
    selectedWorksLabel: '01 // GESELECTEERD WERK',
    projectsTitle: 'Projecten',
    cvLabel: '02 // CURRICULUM VITAE',
    cvTitle: 'Achtergrond & CV',
    allCategories: 'Alle',
    filterPlaceholder: 'Filter titel, tool, tag…',
    inspectWork: 'Bekijk werk →',
    roleLabel: 'Rol',
    yearLabel: 'Jaar',
    categoryLabel: 'Categorie',
    toolsStackLabel: 'Tools & Stack',
    updatedLabel: 'Bijgewerkt',
    autoTranslatedNotice: 'Automatisch vertaald',
    showOriginal: 'Origineel tonen',
  },
  no: {
    navProjects: 'Prosjekter',
    navCv: 'CV & Bakgrunn',
    exportBtn: 'Eksporter',
    themeBtn: 'Tema',
    profileLabel: '00 // PROFIL',
    selectedWorksLabel: '01 // UTVALGTE VERK',
    projectsTitle: 'Prosjekter',
    cvLabel: '02 // CURRICULUM VITAE',
    cvTitle: 'Bakgrunn & CV',
    allCategories: 'Alle',
    filterPlaceholder: 'Filtrer tittel, verktøy…',
    inspectWork: 'Utforsk →',
    roleLabel: 'Rolle',
    yearLabel: 'År',
    categoryLabel: 'Kategori',
    toolsStackLabel: 'Verktøy & Stack',
    updatedLabel: 'Oppdatert',
    autoTranslatedNotice: 'Automatisk oversatt',
    showOriginal: 'Vis original',
  },
  sv: {
    navProjects: 'Projekt',
    navCv: 'CV & Bakgrund',
    exportBtn: 'Exportera',
    themeBtn: 'Tema',
    profileLabel: '00 // PROFIL',
    selectedWorksLabel: '01 // UTVALDA VERK',
    projectsTitle: 'Projekt',
    cvLabel: '02 // CURRICULUM VITAE',
    cvTitle: 'Bakgrund & CV',
    allCategories: 'Alla',
    filterPlaceholder: 'Filtrera titel, verktyg…',
    inspectWork: 'Utforska →',
    roleLabel: 'Roll',
    yearLabel: 'År',
    categoryLabel: 'Kategori',
    toolsStackLabel: 'Verktyg & Stack',
    updatedLabel: 'Uppdaterad',
    autoTranslatedNotice: 'Automatiskt översatt',
    showOriginal: 'Visa original',
  },
  ca: {
    navProjects: 'Projectes',
    navCv: 'CV i Trajectòria',
    exportBtn: 'Exporta',
    themeBtn: 'Tema',
    profileLabel: '00 // PERFIL',
    selectedWorksLabel: '01 // OBRES SELECTES',
    projectsTitle: 'Projectes',
    cvLabel: '02 // CURRÍCULUM',
    cvTitle: 'Trajectòria i CV',
    allCategories: 'Tots',
    filterPlaceholder: 'Filtra títol, eina, etiqueta…',
    inspectWork: 'Veure obra →',
    roleLabel: 'Rol',
    yearLabel: 'Any',
    categoryLabel: 'Categoria',
    toolsStackLabel: 'Eines i Stack',
    updatedLabel: 'Actualitzat',
    autoTranslatedNotice: 'Traduït automàticament',
    showOriginal: 'Mostra l’original',
  },
  ar: {
    navProjects: 'المشاريع',
    navCv: 'السيرة الذاتية',
    exportBtn: 'تصدير',
    themeBtn: 'المظهر',
    profileLabel: '00 // الملف الشخصي',
    selectedWorksLabel: '01 // أعمال مختارة',
    projectsTitle: 'معرض المشاريع',
    cvLabel: '02 // السيرة الذاتية',
    cvTitle: 'الخبرة والسيرة الذاتية',
    allCategories: 'الكل',
    filterPlaceholder: 'تصفية حسب العنوان أو الأداة…',
    inspectWork: 'عرض العمل ←',
    roleLabel: 'الدور',
    yearLabel: 'السنة',
    categoryLabel: 'الفئة',
    toolsStackLabel: 'الأدوات والتقنيات',
    updatedLabel: 'آخر تحديث',
    autoTranslatedNotice: 'مترجم تلقائياً',
    showOriginal: 'عرض الأصل',
  },
};

/** Returns public-facing UI chrome strings (nav links, section labels, filters) for a language code. */
export function getUiStrings(langCode: string): UiStrings {
  const lower = langCode.toLowerCase();
  const dict = UI_DICTIONARIES[lower] || UI_DICTIONARIES[lower.split('-')[0]] || {};
  return { ...DEFAULT_UI, ...dict };
}

/** Resolves which language a first-time visitor should see based on `original`, `browser`, or a fixed language setting. */
export function resolveVisitorDefaultLanguage(i18n?: I18nConfig | null): string {
  const original = i18n?.defaultLanguage || 'en';
  const pref = i18n?.visitorDefaultLanguage || 'original';

  if (pref === 'original') return original;

  const manualCodes = Object.keys(i18n?.translations || {});
  const findManualMatch = (candidate: string) => {
    const lower = candidate.toLowerCase();
    const base = lower.split('-')[0];
    return (
      manualCodes.find((c) => c.toLowerCase() === lower) ||
      manualCodes.find((c) => c.toLowerCase().split('-')[0] === base)
    );
  };

  if (pref === 'browser') {
    const browserLangs =
      typeof navigator !== 'undefined'
        ? Array.from(navigator.languages?.length ? navigator.languages : [navigator.language])
        : [];

    for (const raw of browserLangs) {
      if (!raw) continue;
      const lower = raw.toLowerCase();
      const base = lower.split('-')[0];
      if (lower === original.toLowerCase() || base === original.toLowerCase().split('-')[0]) {
        return original;
      }
      const manualMatch = findManualMatch(raw);
      if (manualMatch) return manualMatch;

      if (i18n?.autoTranslateEnabled) {
        const supported =
          SUPPORTED_LANGUAGES.find((l) => l.code.toLowerCase() === lower) ||
          SUPPORTED_LANGUAGES.find((l) => l.code.toLowerCase().split('-')[0] === base);
        if (supported) return supported.code;
      }
    }
    return original;
  }

  // Specific default language configured by admin
  if (pref.toLowerCase() === original.toLowerCase()) return original;
  const manual = findManualMatch(pref);
  if (manual) return manual;
  if (i18n?.autoTranslateEnabled) return pref;
  return original;
}

/** Creates an empty `TranslationPack` scaffold for a target language code. */
export function createEmptyTranslationPack(
  languageCode: string,
  label?: string,
  source: TranslationPack['source'] = 'manual'
): TranslationPack {
  const opt = getLanguageOption(languageCode);
  return {
    languageCode,
    label: label || opt.nativeName,
    source,
    updatedAt: new Date().toISOString(),
    profile: {},
    categories: {},
    projects: {},
    cvSections: {},
  };
}

/** Merges a `TranslationPack` over the canonical portfolio while preserving canonical category keys for filtering. */
export function applyTranslationPack(
  portfolio: PortfolioData,
  pack: TranslationPack | null
): { portfolio: PortfolioData; categoryLabels: Record<string, string> } {
  const categoryLabels: Record<string, string> = {};
  for (const cat of portfolio.categories) {
    categoryLabels[cat] = pack?.categories[cat]?.trim() || cat;
  }

  if (!pack) {
    return { portfolio, categoryLabels };
  }

  const pTr = pack.profile || {};

  const localized: PortfolioData = {
    ...portfolio,
    profile: {
      ...portfolio.profile,
      tagline: pTr.tagline?.trim() || portfolio.profile.tagline,
      roles:
        pTr.roles && pTr.roles.length > 0
          ? portfolio.profile.roles.map((r, i) => pTr.roles?.[i]?.trim() || r)
          : portfolio.profile.roles,
      bioMarkdown: pTr.bioMarkdown?.trim() || portfolio.profile.bioMarkdown,
      location: pTr.location?.trim() || portfolio.profile.location,
      availability: {
        ...portfolio.profile.availability,
        label: pTr.availabilityLabel?.trim() || portfolio.profile.availability.label,
      },
    },
    projects: portfolio.projects.map((proj) => {
      const tr = pack.projects[proj.id];
      if (!tr) return proj;
      return {
        ...proj,
        title: tr.title?.trim() || proj.title,
        role: tr.role?.trim() || proj.role,
        summary: tr.summary?.trim() || proj.summary,
        descriptionMarkdown: tr.descriptionMarkdown?.trim() || proj.descriptionMarkdown,
        gallery: proj.gallery.map((g) => ({
          ...g,
          caption: tr.galleryCaptions?.[g.id]?.trim() || g.caption,
        })),
        links: proj.links.map((l) => ({
          ...l,
          label: tr.linkLabels?.[l.id]?.trim() || l.label,
        })),
      };
    }),
    cvSections: portfolio.cvSections.map((sec) => {
      const sTr = pack.cvSections[sec.id];
      if (!sTr) return sec;
      return {
        ...sec,
        title: sTr.title?.trim() || sec.title,
        items: sec.items.map((item) => {
          const iTr = sTr.items?.[item.id];
          if (!iTr) return item;
          return {
            ...item,
            title: iTr.title?.trim() || item.title,
            organization: iTr.organization?.trim() || item.organization,
            location: iTr.location?.trim() || item.location,
            period: iTr.period?.trim() || item.period,
            descriptionMarkdown: iTr.descriptionMarkdown?.trim() || item.descriptionMarkdown,
          };
        }),
        skillGroups: sec.skillGroups.map((grp) => {
          const gTr = sTr.skillGroups?.[grp.id];
          if (!gTr) return grp;
          return {
            ...grp,
            label: gTr.label?.trim() || grp.label,
            skills:
              gTr.skills && gTr.skills.length > 0
                ? grp.skills.map((s, i) => gTr.skills?.[i]?.trim() || s)
                : grp.skills,
          };
        }),
      };
    }),
  };

  return { portfolio: localized, categoryLabels };
}

interface Slot {
  original: string;
  apply: (pack: TranslationPack, translated: string) => void;
  existing?: string;
}

/** Extracts every translatable text slot across Profile, Categories, Projects, and CV Sections for coverage or translation. */
function collectTranslatableSlots(
  portfolio: PortfolioData,
  existingPack?: TranslationPack | null
): Slot[] {
  const slots: Slot[] = [];
  const p = portfolio.profile;
  const pEx = existingPack?.profile;

  const push = (
    original: string,
    existing: string | undefined,
    apply: (pack: TranslationPack, val: string) => void
  ) => {
    if (!original.trim()) return;
    slots.push({ original, existing, apply });
  };

  push(p.tagline, pEx?.tagline, (pk, v) => {
    pk.profile.tagline = v;
  });
  push(p.bioMarkdown, pEx?.bioMarkdown, (pk, v) => {
    pk.profile.bioMarkdown = v;
  });
  push(p.location, pEx?.location, (pk, v) => {
    pk.profile.location = v;
  });
  push(p.availability.label, pEx?.availabilityLabel, (pk, v) => {
    pk.profile.availabilityLabel = v;
  });

  p.roles.forEach((role, idx) => {
    push(role, pEx?.roles?.[idx], (pk, v) => {
      const arr = pk.profile.roles ? [...pk.profile.roles] : p.roles.map(() => '');
      arr[idx] = v;
      pk.profile.roles = arr;
    });
  });

  const allCategories = Array.from(
    new Set([...portfolio.categories, ...portfolio.projects.map((pr) => pr.category).filter(Boolean)])
  );
  for (const cat of allCategories) {
    push(cat, existingPack?.categories?.[cat], (pk, v) => {
      pk.categories[cat] = v;
    });
  }

  for (const proj of portfolio.projects) {
    const prEx: ProjectTranslation | undefined = existingPack?.projects?.[proj.id];
    const ensureProj = (pk: TranslationPack) => {
      if (!pk.projects[proj.id]) pk.projects[proj.id] = {};
      return pk.projects[proj.id];
    };

    push(proj.title, prEx?.title, (pk, v) => {
      ensureProj(pk).title = v;
    });
    push(proj.role, prEx?.role, (pk, v) => {
      ensureProj(pk).role = v;
    });
    push(proj.summary, prEx?.summary, (pk, v) => {
      ensureProj(pk).summary = v;
    });
    push(proj.descriptionMarkdown, prEx?.descriptionMarkdown, (pk, v) => {
      ensureProj(pk).descriptionMarkdown = v;
    });

    for (const gal of proj.gallery) {
      push(gal.caption, prEx?.galleryCaptions?.[gal.id], (pk, v) => {
        const entry = ensureProj(pk);
        entry.galleryCaptions = { ...(entry.galleryCaptions || {}), [gal.id]: v };
      });
    }

    for (const lnk of proj.links) {
      push(lnk.label, prEx?.linkLabels?.[lnk.id], (pk, v) => {
        const entry = ensureProj(pk);
        entry.linkLabels = { ...(entry.linkLabels || {}), [lnk.id]: v };
      });
    }
  }

  for (const sec of portfolio.cvSections) {
    const sEx: CvSectionTranslation | undefined = existingPack?.cvSections?.[sec.id];
    const ensureSec = (pk: TranslationPack) => {
      if (!pk.cvSections[sec.id]) pk.cvSections[sec.id] = {};
      return pk.cvSections[sec.id];
    };

    push(sec.title, sEx?.title, (pk, v) => {
      ensureSec(pk).title = v;
    });

    for (const item of sec.items) {
      const iEx: CvItemTranslation | undefined = sEx?.items?.[item.id];
      const ensureItem = (pk: TranslationPack) => {
        const s = ensureSec(pk);
        if (!s.items) s.items = {};
        if (!s.items[item.id]) s.items[item.id] = {};
        return s.items[item.id];
      };

      push(item.title, iEx?.title, (pk, v) => {
        ensureItem(pk).title = v;
      });
      push(item.organization, iEx?.organization, (pk, v) => {
        ensureItem(pk).organization = v;
      });
      push(item.location, iEx?.location, (pk, v) => {
        ensureItem(pk).location = v;
      });
      push(item.period, iEx?.period, (pk, v) => {
        ensureItem(pk).period = v;
      });
      push(item.descriptionMarkdown, iEx?.descriptionMarkdown, (pk, v) => {
        ensureItem(pk).descriptionMarkdown = v;
      });
    }

    for (const grp of sec.skillGroups) {
      const gEx: SkillGroupTranslation | undefined = sEx?.skillGroups?.[grp.id];
      const ensureGroup = (pk: TranslationPack) => {
        const s = ensureSec(pk);
        if (!s.skillGroups) s.skillGroups = {};
        if (!s.skillGroups[grp.id]) s.skillGroups[grp.id] = {};
        return s.skillGroups[grp.id];
      };

      push(grp.label, gEx?.label, (pk, v) => {
        ensureGroup(pk).label = v;
      });
    }
  }

  return slots;
}

/** Computes how many translatable fields are populated in a manual translation track. */
export function computeTranslationCoverage(
  portfolio: PortfolioData,
  pack: TranslationPack
): { translated: number; total: number; percent: number } {
  const slots = collectTranslatableSlots(portfolio, pack);
  const total = slots.length;
  if (total === 0) return { translated: 0, total: 0, percent: 100 };
  const translated = slots.filter((s) => Boolean(s.existing && s.existing.trim())).length;
  return {
    translated,
    total,
    percent: Math.round((translated / total) * 100),
  };
}

/** Auto-translates all or only missing portfolio fields into `targetLang` via `/api/translate` and returns a `TranslationPack`. */
export async function autoTranslatePortfolio(
  portfolio: PortfolioData,
  targetLang: string,
  options?: {
    existingPack?: TranslationPack | null;
    onlyMissing?: boolean;
    sourceTag?: TranslationPack['source'];
  }
): Promise<{ pack: TranslationPack; provider: string }> {
  const sourceLang = portfolio.i18n?.defaultLanguage || 'en';
  const basePack: TranslationPack = options?.existingPack
    ? structuredClone(options.existingPack)
    : createEmptyTranslationPack(targetLang, undefined, options?.sourceTag || 'auto');

  const slots = collectTranslatableSlots(portfolio, options?.onlyMissing ? basePack : null);
  const toTranslate = options?.onlyMissing
    ? slots.filter((s) => !s.existing || !s.existing.trim())
    : slots;

  if (toTranslate.length === 0) {
    return { pack: basePack, provider: 'none' };
  }

  // Send in chunks of up to 120 strings to stay well within server request limits
  const CHUNK_SIZE = 120;
  let lastProvider = 'online';

  for (let i = 0; i < toTranslate.length; i += CHUNK_SIZE) {
    const slice = toTranslate.slice(i, i + CHUNK_SIZE);
    const texts = slice.map((s) => s.original);
    const res = await translateTexts(texts, sourceLang, targetLang);
    lastProvider = res.provider;
    slice.forEach((slot, idx) => {
      const translated = res.translations[idx];
      if (typeof translated === 'string' && translated.trim()) {
        slot.apply(basePack, translated);
      }
    });
  }

  basePack.updatedAt = new Date().toISOString();
  if (options?.sourceTag) {
    basePack.source = options.sourceTag;
  }

  return { pack: basePack, provider: lastProvider };
}
