import { useCallback, useEffect, useState } from 'react';
import type { AuthState, PortfolioData } from '../types/portfolio';
import {
  fetchAuthState,
  fetchPortfolio,
  importPortfolioJson,
  loginAdmin,
  logoutAdmin,
  savePortfolio,
} from '../lib/api';

/** Returns a shallow copy of `list` with the element at `fromIndex` moved to `toIndex`. */
export function arrayMove<T>(list: T[], fromIndex: number, toIndex: number): T[] {
  const next = list.slice();
  const [moved] = next.splice(fromIndex, 1);
  if (moved === undefined) return list;
  next.splice(toIndex, 0, moved);
  return next;
}

/** React hook coordinating portfolio loading, optimistic saves, auth login/logout, JSON import, and toast feedback. */
export function usePortfolio() {
  const [portfolio, setPortfolio] = useState<PortfolioData | null>(null);
  const [auth, setAuth] = useState<AuthState>({
    authenticated: false,
    authConfigured: true,
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [toast, setToast] = useState<{ message: string; type: 'ok' | 'err' } | null>(null);
  const [previewAsVisitor, setPreviewAsVisitor] = useState(false);

  const showToast = useCallback((message: string, type: 'ok' | 'err' = 'ok') => {
    setToast({ message, type });
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 3600);
    return () => clearTimeout(timer);
  }, [toast]);

  const reloadAll = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [authData, portfolioData] = await Promise.all([
        fetchAuthState(),
        fetchPortfolio(),
      ]);
      setAuth(authData);
      setPortfolio(portfolioData);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load portfolio.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void reloadAll();
  }, [reloadAll]);

  useEffect(() => {
    if (portfolio?.meta.siteTitle) {
      document.title = portfolio.meta.siteTitle;
    } else if (portfolio?.profile.name) {
      document.title = `${portfolio.profile.name} — Art & Tech Portfolio`;
    }
  }, [portfolio?.meta.siteTitle, portfolio?.profile.name]);

  const persist = useCallback(
    async (updater: (current: PortfolioData) => PortfolioData, successMessage?: string) => {
      if (!portfolio) return;
      const previous = portfolio;
      const next = updater(portfolio);
      setPortfolio(next);
      setSaving(true);
      try {
        const saved = await savePortfolio(next);
        setPortfolio(saved);
        if (successMessage) showToast(successMessage, 'ok');
      } catch (err) {
        setPortfolio(previous);
        const msg = err instanceof Error ? err.message : 'Failed to save changes.';
        showToast(msg, 'err');
        throw err;
      } finally {
        setSaving(false);
      }
    },
    [portfolio, showToast]
  );

  const login = useCallback(
    async (password: string) => {
      await loginAdmin(password);
      setPreviewAsVisitor(false);
      await reloadAll();
      showToast('Editor unlocked.', 'ok');
    },
    [reloadAll, showToast]
  );

  const logout = useCallback(async () => {
    await logoutAdmin();
    setPreviewAsVisitor(false);
    await reloadAll();
    showToast('Signed out.', 'ok');
  }, [reloadAll, showToast]);

  const importJson = useCallback(
    async (json: unknown) => {
      setSaving(true);
      try {
        const restored = await importPortfolioJson(json);
        setPortfolio(restored);
        showToast('Portfolio JSON imported successfully.', 'ok');
      } catch (err) {
        const msg = err instanceof Error ? err.message : 'JSON import failed.';
        showToast(msg, 'err');
        throw err;
      } finally {
        setSaving(false);
      }
    },
    [showToast]
  );

  const isEditMode = auth.authenticated && !previewAsVisitor;

  return {
    portfolio,
    auth,
    loading,
    saving,
    error,
    toast,
    isEditMode,
    previewAsVisitor,
    setPreviewAsVisitor,
    showToast,
    reloadAll,
    persist,
    login,
    logout,
    importJson,
  };
}
