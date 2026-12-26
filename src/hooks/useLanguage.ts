import { useCallback, useEffect, useMemo, useState } from 'react';
import type { PortfolioData, TranslationPack } from '../types/portfolio';
import {
  applyTranslationPack,
  autoTranslatePortfolio,
  getLanguageOption,
  getUiStrings,
  resolveVisitorDefaultLanguage,
} from '../lib/i18n';

const LANG_STORAGE_KEY = 'portfolio_language';
const AUTO_CACHE_PREFIX = 'portfolio_auto_tr_v1:';

export type TranslationMode = 'original' | 'manual' | 'auto';

/** Reads the visitor's manually chosen portfolio language code from `localStorage`. */
function readSavedLanguage(): string | null {
  try {
    return localStorage.getItem(LANG_STORAGE_KEY);
  } catch {
    return null;
  }
}

/** React hook managing active portfolio language, curated translation tracks, and cached online auto-translation. */
export function useLanguage(portfolio: PortfolioData | null) {
  const defaultLang = portfolio?.i18n?.defaultLanguage || 'en';
  const visitorDefaultPref = portfolio?.i18n?.visitorDefaultLanguage || 'original';
  const autoTranslateEnabled = portfolio?.i18n?.autoTranslateEnabled ?? true;

  const [selectedLang, setSelectedLang] = useState<string>(() => readSavedLanguage() || 'en');
  const [autoPacks, setAutoPacks] = useState<Record<string, TranslationPack>>({});
  const [translating, setTranslating] = useState(false);
  const [translateError, setTranslateError] = useState<string | null>(null);

  // Sync initial display language from site default when visitor has no saved preference
  useEffect(() => {
    if (!portfolio) return;
    if (!readSavedLanguage()) {
      setSelectedLang(resolveVisitorDefaultLanguage(portfolio.i18n));
    }
  }, [portfolio, defaultLang, visitorDefaultPref, autoTranslateEnabled]);

  const manualPack = useMemo(() => {
    if (!portfolio) return null;
    if (selectedLang.toLowerCase() === defaultLang.toLowerCase()) return null;
    const entries = Object.entries(portfolio.i18n?.translations || {});
    const match = entries.find(
      ([code]) => code.toLowerCase() === selectedLang.toLowerCase()
    );
    return match ? match[1] : null;
  }, [portfolio, selectedLang, defaultLang]);

  const mode: TranslationMode = useMemo(() => {
    if (selectedLang.toLowerCase() === defaultLang.toLowerCase()) return 'original';
    if (manualPack) return 'manual';
    if (autoTranslateEnabled) return 'auto';
    return 'original';
  }, [selectedLang, defaultLang, manualPack, autoTranslateEnabled]);

  const activeLang = mode === 'original' ? defaultLang : selectedLang;
  const cacheKey = portfolio ? `${portfolio.updatedAt}:${defaultLang}:${activeLang}` : '';
  const activeAutoPack = mode === 'auto' ? autoPacks[cacheKey] ?? null : null;

  // Trigger on-demand auto-translation when viewing an uncurated language
  useEffect(() => {
    if (!portfolio || mode !== 'auto') {
      setTranslating(false);
      setTranslateError(null);
      return;
    }

    if (autoPacks[cacheKey]) {
      setTranslateError(null);
      return;
    }

    try {
      const cached = sessionStorage.getItem(AUTO_CACHE_PREFIX + cacheKey);
      if (cached) {
        const parsed = JSON.parse(cached) as TranslationPack;
        setAutoPacks((prev) => ({ ...prev, [cacheKey]: parsed }));
        setTranslateError(null);
        return;
      }
    } catch {
      // ignore storage errors
    }

    let cancelled = false;
    setTranslating(true);
    setTranslateError(null);

    autoTranslatePortfolio(portfolio, activeLang, { sourceTag: 'auto' })
      .then(({ pack }) => {
        if (cancelled) return;
        setAutoPacks((prev) => ({ ...prev, [cacheKey]: pack }));
        try {
          sessionStorage.setItem(AUTO_CACHE_PREFIX + cacheKey, JSON.stringify(pack));
        } catch {
          // ignore quota errors
        }
      })
      .catch((err) => {
        if (cancelled) return;
        setTranslateError(err instanceof Error ? err.message : 'Auto-translation failed.');
      })
      .finally(() => {
        if (!cancelled) setTranslating(false);
      });

    return () => {
      cancelled = true;
    };
  }, [portfolio, mode, activeLang, cacheKey, autoPacks]);

  // Update <html lang="..." dir="...">
  useEffect(() => {
    const opt = getLanguageOption(activeLang);
    document.documentElement.lang = opt.code;
    document.documentElement.dir = opt.rtl ? 'rtl' : 'ltr';
  }, [activeLang]);

  const activePack = mode === 'manual' ? manualPack : mode === 'auto' ? activeAutoPack : null;

  const { localizedPortfolio, categoryLabels } = useMemo(() => {
    if (!portfolio) {
      return { localizedPortfolio: null, categoryLabels: {} as Record<string, string> };
    }
    const result = applyTranslationPack(portfolio, activePack);
    return {
      localizedPortfolio: result.portfolio,
      categoryLabels: result.categoryLabels,
    };
  }, [portfolio, activePack]);

  const selectLanguage = useCallback((code: string) => {
    setSelectedLang(code);
    try {
      localStorage.setItem(LANG_STORAGE_KEY, code);
    } catch {
      // ignore
    }
  }, []);

  const clearSavedLanguage = useCallback((fallbackCode?: string) => {
    try {
      localStorage.removeItem(LANG_STORAGE_KEY);
    } catch {
      // ignore
    }
    if (fallbackCode) {
      setSelectedLang(fallbackCode);
    }
  }, []);

  const resetToOriginal = useCallback(() => {
    selectLanguage(defaultLang);
  }, [selectLanguage, defaultLang]);

  const ui = useMemo(() => getUiStrings(activeLang), [activeLang]);

  return {
    activeLang,
    defaultLang,
    mode,
    translating,
    translateError,
    localizedPortfolio,
    categoryLabels,
    ui,
    selectLanguage,
    clearSavedLanguage,
    resetToOriginal,
  };
}
