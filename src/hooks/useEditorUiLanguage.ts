import { useCallback, useMemo, useState } from 'react';
import { getEditorUiStrings, type EditorUiStrings } from '../lib/editorUi';

const EDITOR_UI_LANG_KEY = 'portfolio_editor_ui_lang';

/** Reads the admin's preferred editor interface language (`follow` or ISO code) from `localStorage`. */
function readSavedPref(): string {
  try {
    return localStorage.getItem(EDITOR_UI_LANG_KEY) || 'follow';
  } catch {
    return 'follow';
  }
}

/** React hook managing the Edit Mode UI language preference and returning localized `EditorUiStrings`. */
export function useEditorUiLanguage(siteActiveLang: string): {
  uiLangPref: string;
  resolvedUiLang: string;
  ed: EditorUiStrings;
  setUiLangPref: (pref: string) => void;
} {
  const [uiLangPref, setUiLangPrefState] = useState<string>(() => readSavedPref());

  const setUiLangPref = useCallback((next: string) => {
    setUiLangPrefState(next);
    try {
      localStorage.setItem(EDITOR_UI_LANG_KEY, next);
    } catch {
      // ignore storage quota errors
    }
  }, []);

  const resolvedUiLang = uiLangPref === 'follow' ? siteActiveLang : uiLangPref;
  const ed = useMemo(() => getEditorUiStrings(resolvedUiLang), [resolvedUiLang]);

  return {
    uiLangPref,
    resolvedUiLang,
    ed,
    setUiLangPref,
  };
}
