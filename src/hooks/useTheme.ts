import { useCallback, useEffect, useMemo, useState } from 'react';
import type { CustomTheme, ThemeId } from '../types/portfolio';
import {
  applyCustomThemeToRoot,
  BUILT_IN_THEMES,
  clearCustomThemeFromRoot,
  customThemeToDefinition,
  isBuiltInThemeId,
  LAST_DARK_THEME_KEY,
  loadLocalCustomTheme,
  LOCAL_CUSTOM_THEME_ID,
  saveLocalCustomTheme,
  THEME_STORAGE_KEY,
  THEME_VARS_STORAGE_KEY,
  type ThemeDefinition,
} from '../lib/themes';

/** Reads the user's saved theme ID from `localStorage`. */
function readSavedThemeId(): ThemeId | null {
  try {
    return localStorage.getItem(THEME_STORAGE_KEY);
  } catch {
    return null;
  }
}

/** React hook managing built-in presets, saved site custom themes, local visitor custom themes, and live preview. */
export function useTheme(
  siteDefaultTheme: ThemeId = 'studio-dark',
  siteCustomThemes: CustomTheme[] = []
) {
  const [localCustomTheme, setLocalCustomThemeState] = useState<CustomTheme | null>(() =>
    loadLocalCustomTheme()
  );

  const [theme, setThemeState] = useState<ThemeId>(
    () => readSavedThemeId() || siteDefaultTheme || 'studio-dark'
  );

  // Live temporary preview while dragging color pickers in Theme Studio
  const [previewTheme, setPreviewTheme] = useState<CustomTheme | null>(null);

  const allThemes: ThemeDefinition[] = useMemo(() => {
    const customDefs = siteCustomThemes.map(customThemeToDefinition);
    const localDef = localCustomTheme ? [customThemeToDefinition(localCustomTheme)] : [];
    return [...BUILT_IN_THEMES, ...customDefs, ...localDef];
  }, [siteCustomThemes, localCustomTheme]);

  // If visitor hasn't picked a theme in localStorage, follow siteDefaultTheme once loaded
  useEffect(() => {
    const saved = readSavedThemeId();
    if (!saved && siteDefaultTheme) {
      setThemeState(siteDefaultTheme);
    }
  }, [siteDefaultTheme]);

  const activeDefinition = useMemo(() => {
    return (
      allThemes.find((t) => t.id === theme) ||
      allThemes.find((t) => t.id === siteDefaultTheme) ||
      BUILT_IN_THEMES[0]
    );
  }, [allThemes, theme, siteDefaultTheme]);

  // Apply either live previewTheme or active theme to <html>
  useEffect(() => {
    if (previewTheme) {
      document.documentElement.dataset.theme = previewTheme.id;
      applyCustomThemeToRoot(previewTheme);
      return;
    }

    document.documentElement.dataset.theme = activeDefinition.id;
    if (activeDefinition.builtIn) {
      clearCustomThemeFromRoot();
      try {
        localStorage.removeItem(THEME_VARS_STORAGE_KEY);
      } catch {
        // ignore
      }
    } else {
      const sourceCustom =
        siteCustomThemes.find((t) => t.id === activeDefinition.id) ||
        (localCustomTheme && localCustomTheme.id === activeDefinition.id
          ? localCustomTheme
          : null);
      if (sourceCustom) {
        const vars = applyCustomThemeToRoot(sourceCustom);
        try {
          localStorage.setItem(THEME_VARS_STORAGE_KEY, JSON.stringify(vars));
        } catch {
          // ignore
        }
      }
    }
  }, [previewTheme, activeDefinition, siteCustomThemes, localCustomTheme]);

  const setTheme = useCallback(
    (next: ThemeId) => {
      setPreviewTheme(null);
      setThemeState(next);
      try {
        localStorage.setItem(THEME_STORAGE_KEY, next);
        const found = allThemes.find((t) => t.id === next);
        if (found?.polarity === 'dark') {
          localStorage.setItem(LAST_DARK_THEME_KEY, next);
        }
      } catch {
        // ignore
      }
    },
    [allThemes]
  );

  const saveVisitorLocalTheme = useCallback((custom: CustomTheme) => {
    const normalized: CustomTheme = { ...custom, id: LOCAL_CUSTOM_THEME_ID };
    saveLocalCustomTheme(normalized);
    setLocalCustomThemeState(normalized);
    setPreviewTheme(null);
    setThemeState(LOCAL_CUSTOM_THEME_ID);
    try {
      localStorage.setItem(THEME_STORAGE_KEY, LOCAL_CUSTOM_THEME_ID);
      if (normalized.polarity === 'dark') {
        localStorage.setItem(LAST_DARK_THEME_KEY, LOCAL_CUSTOM_THEME_ID);
      }
    } catch {
      // ignore
    }
  }, []);

  const clearVisitorLocalTheme = useCallback(() => {
    saveLocalCustomTheme(null);
    setLocalCustomThemeState(null);
    setPreviewTheme(null);
    setTheme('studio-dark');
  }, [setTheme]);

  const toggleLightDark = useCallback(() => {
    if (activeDefinition.polarity === 'dark') {
      const firstLight = allThemes.find((t) => t.polarity === 'light');
      setTheme(firstLight?.id || 'gallery-light');
      return;
    }
    try {
      const lastDark = localStorage.getItem(LAST_DARK_THEME_KEY);
      if (lastDark) {
        const found = allThemes.find((t) => t.id === lastDark && t.polarity === 'dark');
        if (found) {
          setTheme(found.id);
          return;
        }
      }
    } catch {
      // ignore
    }
    setTheme(isBuiltInThemeId(siteDefaultTheme) ? 'studio-dark' : siteDefaultTheme);
  }, [activeDefinition.polarity, allThemes, setTheme, siteDefaultTheme]);

  return {
    theme: activeDefinition.id,
    definition: activeDefinition,
    allThemes,
    localCustomTheme,
    isDark: activeDefinition.polarity === 'dark',
    setTheme,
    toggleLightDark,
    setPreviewTheme,
    saveVisitorLocalTheme,
    clearVisitorLocalTheme,
  };
}
