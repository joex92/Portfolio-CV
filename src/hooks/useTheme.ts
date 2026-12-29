import { useCallback, useEffect, useMemo, useState } from 'react';
import type {
  BackgroundAnimation,
  BackgroundScrollMode,
  CustomTheme,
  ThemeId,
} from '../types/portfolio';
import {
  applyCustomThemeToRoot,
  BUILT_IN_THEMES,
  clearCustomThemeFromRoot,
  customThemeToDefinition,
  isProceduralNoisePattern,
  isTilingBackground,
  loadLocalCustomTheme,
  LOCAL_CUSTOM_THEME_ID,
  resolveCustomThemeForMode,
  sanitizeCustomCss,
  saveLocalCustomTheme,
  THEME_CUSTOM_CSS_STORAGE_KEY,
  THEME_MODE_STORAGE_KEY,
  THEME_STORAGE_KEY,
  THEME_VARS_STORAGE_KEY,
  type ColorMode,
  type ProceduralNoisePattern,
  type ThemeDefinition,
} from '../lib/themes';

export interface ProceduralNoiseConfig {
  pattern: ProceduralNoisePattern;
  colorHex: string;
  bgHex: string;
  scale: number;
  stroke: number;
  intensity: number;
  posX: number;
  posY: number;
  angle: number;
  seed: number;
}

/** Reads the user's saved theme ID from `localStorage`. */
function readSavedThemeId(): ThemeId | null {
  try {
    return localStorage.getItem(THEME_STORAGE_KEY);
  } catch {
    return null;
  }
}

/** Reads the user's saved Dark/Light mode override from `localStorage`. */
function readSavedColorMode(): ColorMode | null {
  try {
    const raw = localStorage.getItem(THEME_MODE_STORAGE_KEY);
    return raw === 'dark' || raw === 'light' ? raw : null;
  } catch {
    return null;
  }
}

/** Resolves the default polarity (`dark` or `light`) for a theme ID from built-in, site, or local definitions. */
function resolveDefaultPolarity(
  id: ThemeId,
  siteCustomThemes: CustomTheme[],
  localCustomTheme: CustomTheme | null
): ColorMode {
  const fromSite = siteCustomThemes.find((t) => t.id === id);
  if (fromSite) return fromSite.polarity;
  if (localCustomTheme && localCustomTheme.id === id) return localCustomTheme.polarity;
  const builtIn = BUILT_IN_THEMES.find((t) => t.id === id);
  return builtIn?.polarity ?? 'dark';
}

/** React hook managing built-in presets, saved site custom themes, local visitor themes, paired Dark/Light mode, and live preview. */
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

  const [colorMode, setColorModeState] = useState<ColorMode>(() => {
    const savedMode = readSavedColorMode();
    if (savedMode) return savedMode;
    const initialId = readSavedThemeId() || siteDefaultTheme || 'studio-dark';
    return resolveDefaultPolarity(initialId, siteCustomThemes, loadLocalCustomTheme());
  });

  // Live temporary preview while editing in Theme Studio (supports flipping Dark/Light live)
  const [previewState, setPreviewState] = useState<{
    theme: CustomTheme;
    mode: ColorMode;
  } | null>(null);

  const allThemes: ThemeDefinition[] = useMemo(() => {
    const customDefs = siteCustomThemes.map(customThemeToDefinition);
    const localDef = localCustomTheme ? [customThemeToDefinition(localCustomTheme)] : [];
    return [...BUILT_IN_THEMES, ...customDefs, ...localDef];
  }, [siteCustomThemes, localCustomTheme]);

  // If visitor hasn't picked a theme/mode in localStorage, follow siteDefaultTheme & its polarity once loaded
  useEffect(() => {
    const savedTheme = readSavedThemeId();
    const savedMode = readSavedColorMode();
    if (!savedTheme && siteDefaultTheme) {
      setThemeState(siteDefaultTheme);
      if (!savedMode) {
        setColorModeState(
          resolveDefaultPolarity(siteDefaultTheme, siteCustomThemes, localCustomTheme)
        );
      }
    } else if (!savedMode && savedTheme) {
      // Sync default polarity for a saved custom theme once siteCustomThemes loads from API
      const found = siteCustomThemes.find((t) => t.id === savedTheme);
      if (found) {
        setColorModeState(found.polarity);
      }
    }
  }, [siteDefaultTheme, siteCustomThemes, localCustomTheme]);

  const activeDefinition = useMemo(() => {
    return (
      allThemes.find((t) => t.id === theme) ||
      allThemes.find((t) => t.id === siteDefaultTheme) ||
      BUILT_IN_THEMES[0]
    );
  }, [allThemes, theme, siteDefaultTheme]);

  const effectiveMode: ColorMode = previewState ? previewState.mode : colorMode;

  // Apply either live preview or active theme + paired Dark/Light mode to <html>
  useEffect(() => {
    if (previewState) {
      document.documentElement.dataset.theme = previewState.theme.id;
      applyCustomThemeToRoot(previewState.theme, previewState.mode);
      return;
    }

    document.documentElement.dataset.theme = activeDefinition.id;
    document.documentElement.dataset.mode = colorMode;

    if (activeDefinition.builtIn) {
      clearCustomThemeFromRoot();
      try {
        localStorage.removeItem(THEME_VARS_STORAGE_KEY);
        localStorage.removeItem(THEME_CUSTOM_CSS_STORAGE_KEY);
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
        const vars = applyCustomThemeToRoot(sourceCustom, colorMode);
        try {
          localStorage.setItem(THEME_VARS_STORAGE_KEY, JSON.stringify(vars));
          const cleanCss = sanitizeCustomCss(sourceCustom.customCss);
          if (cleanCss) {
            localStorage.setItem(THEME_CUSTOM_CSS_STORAGE_KEY, cleanCss);
          } else {
            localStorage.removeItem(THEME_CUSTOM_CSS_STORAGE_KEY);
          }
        } catch {
          // ignore
        }
      }
    }
  }, [previewState, activeDefinition, colorMode, siteCustomThemes, localCustomTheme]);

  const backgroundBehavior = useMemo<{
    scrollMode: BackgroundScrollMode;
    parallaxSpeed: number;
    animation: BackgroundAnimation;
    isTiling: boolean;
    proceduralNoise: ProceduralNoiseConfig | null;
  }>(() => {
    const rawCustom =
      previewState?.theme ||
      (!activeDefinition.builtIn
        ? siteCustomThemes.find((t) => t.id === activeDefinition.id) ||
          (localCustomTheme && localCustomTheme.id === activeDefinition.id
            ? localCustomTheme
            : null)
        : null);

    if (!rawCustom) {
      return {
        scrollMode: 'fixed',
        parallaxSpeed: 0.25,
        animation: 'none',
        isTiling: true,
        proceduralNoise: null,
      };
    }

    const activeCustom = resolveCustomThemeForMode(rawCustom, effectiveMode);

    const proceduralNoise: ProceduralNoiseConfig | null = isProceduralNoisePattern(
      activeCustom.gridPattern
    )
      ? {
          pattern: activeCustom.gridPattern,
          colorHex: activeCustom.bgSecondary || activeCustom.colors.accent,
          bgHex: activeCustom.colors.bg,
          scale:
            typeof activeCustom.bgScale === 'number'
              ? Math.max(0.05, Math.min(10, activeCustom.bgScale))
              : 1,
          stroke:
            typeof activeCustom.bgLineWidth === 'number'
              ? Math.max(0.5, Math.min(4, activeCustom.bgLineWidth))
              : 1,
          intensity:
            typeof activeCustom.bgPatternOpacity === 'number'
              ? Math.max(0.04, Math.min(1, activeCustom.bgPatternOpacity))
              : activeCustom.polarity === 'dark'
                ? 0.22
                : 0.18,
          posX:
            typeof activeCustom.bgPosX === 'number'
              ? Math.max(0, Math.min(100, activeCustom.bgPosX))
              : 50,
          posY:
            typeof activeCustom.bgPosY === 'number'
              ? Math.max(0, Math.min(100, activeCustom.bgPosY))
              : 50,
          angle:
            typeof activeCustom.bgGradientAngle === 'number' ? activeCustom.bgGradientAngle : 135,
          seed:
            typeof activeCustom.bgSeed === 'number'
              ? Math.max(1, Math.min(999, Math.round(activeCustom.bgSeed)))
              : 7,
        }
      : null;

    return {
      scrollMode: activeCustom.bgScrollMode || 'fixed',
      parallaxSpeed:
        typeof activeCustom.bgParallaxSpeed === 'number' ? activeCustom.bgParallaxSpeed : 0.25,
      animation: activeCustom.bgAnimation || 'none',
      isTiling: isTilingBackground(activeCustom.gridPattern, activeCustom.bgImageFit),
      proceduralNoise,
    };
  }, [previewState, effectiveMode, activeDefinition, siteCustomThemes, localCustomTheme]);

  /** Activates or clears a live temporary Theme Studio preview for a given color mode. */
  const setPreviewTheme = useCallback((next: CustomTheme | null, mode?: ColorMode) => {
    if (!next) {
      setPreviewState(null);
      return;
    }
    setPreviewState({ theme: next, mode: mode ?? next.polarity });
  }, []);

  /** Selects a theme by ID, adopting its default polarity unless an explicit `mode` is supplied. */
  const setTheme = useCallback(
    (next: ThemeId, explicitMode?: ColorMode) => {
      setPreviewState(null);
      setThemeState(next);
      const found = allThemes.find((t) => t.id === next);
      const nextMode: ColorMode = explicitMode ?? found?.polarity ?? 'dark';
      setColorModeState(nextMode);
      try {
        localStorage.setItem(THEME_STORAGE_KEY, next);
        localStorage.setItem(THEME_MODE_STORAGE_KEY, nextMode);
      } catch {
        // ignore
      }
    },
    [allThemes]
  );

  /** Switches the active theme directly to Dark or Light mode while preserving its background & layout settings. */
  const setColorMode = useCallback((nextMode: ColorMode) => {
    setColorModeState(nextMode);
    try {
      localStorage.setItem(THEME_MODE_STORAGE_KEY, nextMode);
    } catch {
      // ignore
    }
  }, []);

  /** Flips the currently active theme between its Dark and Light variants without changing themes. */
  const toggleLightDark = useCallback(() => {
    setColorModeState((prev) => {
      const nextMode: ColorMode = prev === 'dark' ? 'light' : 'dark';
      try {
        localStorage.setItem(THEME_MODE_STORAGE_KEY, nextMode);
      } catch {
        // ignore
      }
      return nextMode;
    });
  }, []);

  /** Saves a visitor's browser-local custom theme and activates it in the chosen color mode. */
  const saveVisitorLocalTheme = useCallback((custom: CustomTheme, mode?: ColorMode) => {
    const normalized: CustomTheme = { ...custom, id: LOCAL_CUSTOM_THEME_ID };
    const nextMode: ColorMode = mode ?? normalized.polarity;
    saveLocalCustomTheme(normalized);
    setLocalCustomThemeState(normalized);
    setPreviewState(null);
    setThemeState(LOCAL_CUSTOM_THEME_ID);
    setColorModeState(nextMode);
    try {
      localStorage.setItem(THEME_STORAGE_KEY, LOCAL_CUSTOM_THEME_ID);
      localStorage.setItem(THEME_MODE_STORAGE_KEY, nextMode);
    } catch {
      // ignore
    }
  }, []);

  /** Clears a visitor's local custom theme and returns to the Studio Dark default. */
  const clearVisitorLocalTheme = useCallback(() => {
    saveLocalCustomTheme(null);
    setLocalCustomThemeState(null);
    setPreviewState(null);
    setTheme('studio-dark', 'dark');
  }, [setTheme]);

  return {
    theme: activeDefinition.id,
    definition: activeDefinition,
    allThemes,
    localCustomTheme,
    colorMode: effectiveMode,
    isDark: effectiveMode === 'dark',
    backgroundBehavior,
    setTheme,
    setColorMode,
    toggleLightDark,
    setPreviewTheme,
    saveVisitorLocalTheme,
    clearVisitorLocalTheme,
  };
}
