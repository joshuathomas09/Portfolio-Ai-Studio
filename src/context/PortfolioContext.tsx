import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import type { PageRoute, PortfolioPayload, ProjectItem } from '../types/portfolio.ts';

interface PortfolioContextValue {
  data: PortfolioPayload | null;
  loading: boolean;
  syncing: boolean;
  error: string | null;
  activeRoute: PageRoute;
  selectedProject: ProjectItem | null;
  toastMessage: string | null;
  quickSyncRevealed: boolean;
  passcodeModalOpen: boolean;
  adminToken: string | null;
  navigate: (route: PageRoute) => void;
  openProject: (project: ProjectItem) => void;
  closeProject: () => void;
  refreshFromGitHub: () => Promise<void>;
  setPortfolioData: (payload: PortfolioPayload) => void;
  showToast: (msg: string) => void;
  openPasscodeModal: () => void;
  closePasscodeModal: () => void;
  setAdminSession: (token: string) => void;
  logoutAdmin: (message?: string) => void;
}

const PortfolioContext = createContext<PortfolioContextValue | null>(null);

const ROUTE_TO_PATH: Record<PageRoute, string> = {
  home: '/',
  projects: '/projects',
  experience: '/experience',
  credentials: '/credentials',
  contact: '/contact',
  admin: '/studio',
};

function parseRouteFromLocation(): PageRoute {
  if (typeof window === 'undefined') return 'home';
  const path = window.location.pathname.toLowerCase().replace(/\/+$/, '') || '/';
  if (path === '/projects') return 'projects';
  if (path === '/experience') return 'experience';
  if (path === '/credentials') return 'credentials';
  if (path === '/contact') return 'contact';
  if (path === '/studio') return 'admin';
  return 'home';
}

export function PortfolioProvider({ children }: { children: React.ReactNode }) {
  const [data, setData] = useState<PortfolioPayload | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [syncing, setSyncing] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [activeRoute, setActiveRoute] = useState<PageRoute>(parseRouteFromLocation);
  const [selectedProject, setSelectedProject] = useState<ProjectItem | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Quick Sync hidden state & in-memory Bearer token (never stored in localStorage)
  const [quickSyncRevealed, setQuickSyncRevealed] = useState<boolean>(false);
  const [passcodeModalOpen, setPasscodeModalOpen] = useState<boolean>(false);
  const [adminToken, setAdminToken] = useState<string | null>(null);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
  }, []);

  useEffect(() => {
    if (!toastMessage) return;
    const timer = window.setTimeout(() => setToastMessage(null), 3200);
    return () => window.clearTimeout(timer);
  }, [toastMessage]);

  const fetchPortfolio = useCallback(
    async (forceRefresh = false) => {
      try {
        if (forceRefresh) {
          setSyncing(true);
        } else {
          setLoading(true);
        }
        setError(null);
        const url = forceRefresh ? '/api/portfolio?refresh=true' : '/api/portfolio';
        const response = await fetch(url);
        if (!response.ok) {
          throw new Error(`HTTP ${response.status}`);
        }
        const payload: PortfolioPayload = await response.json();
        setData(payload);
        if (forceRefresh) {
          showToast(
            `Synced ${payload.projects.length} projects from ${payload.syncMeta.repoFullName}`
          );
        }
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : 'Unable to load portfolio data right now.'
        );
      } finally {
        setLoading(false);
        setSyncing(false);
      }
    },
    [showToast]
  );

  useEffect(() => {
    fetchPortfolio(false);
  }, [fetchPortfolio]);

  useEffect(() => {
    const handlePopState = () => {
      const nextRoute = parseRouteFromLocation();
      if (nextRoute !== 'admin') {
        setAdminToken(null);
        setQuickSyncRevealed(false);
      }
      setActiveRoute(nextRoute);
      setSelectedProject(null);
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const navigate = useCallback(
    (route: PageRoute) => {
      if (activeRoute === 'admin' && route !== 'admin') {
        setAdminToken(null);
        setQuickSyncRevealed(false);
      }
      const targetPath = ROUTE_TO_PATH[route];
      if (window.location.pathname !== targetPath) {
        window.history.pushState({ route }, '', targetPath);
      }
      setActiveRoute(route);
      setSelectedProject(null);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [activeRoute]
  );

  const openProject = useCallback((project: ProjectItem) => {
    setSelectedProject(project);
  }, []);

  const closeProject = useCallback(() => {
    setSelectedProject(null);
  }, []);

  const refreshFromGitHub = useCallback(async () => {
    await fetchPortfolio(true);
  }, [fetchPortfolio]);

  const setPortfolioData = useCallback((payload: PortfolioPayload) => {
    setData(payload);
  }, []);

  const openPasscodeModal = useCallback(() => {
    setPasscodeModalOpen(true);
  }, []);

  const closePasscodeModal = useCallback(() => {
    setPasscodeModalOpen(false);
  }, []);

  const setAdminSession = useCallback(
    (token: string) => {
      setAdminToken(token);
      setQuickSyncRevealed(true);
      setPasscodeModalOpen(false);
      if (activeRoute !== 'admin') {
        showToast('Quick Sync unlocked — click Quick Sync to open the editor');
      }
    },
    [activeRoute, showToast]
  );

  const logoutAdmin = useCallback(
    (message?: string) => {
      setAdminToken(null);
      setQuickSyncRevealed(false);
      const targetPath = ROUTE_TO_PATH.home;
      if (window.location.pathname !== targetPath) {
        window.history.pushState({ route: 'home' }, '', targetPath);
      }
      setActiveRoute('home');
      setSelectedProject(null);
      window.scrollTo({ top: 0, behavior: 'smooth' });
      showToast(message || 'Exited Quick Sync');
    },
    [showToast]
  );

  return (
    <PortfolioContext.Provider
      value={{
        data,
        loading,
        syncing,
        error,
        activeRoute,
        selectedProject,
        toastMessage,
        quickSyncRevealed,
        passcodeModalOpen,
        adminToken,
        navigate,
        openProject,
        closeProject,
        refreshFromGitHub,
        setPortfolioData,
        showToast,
        openPasscodeModal,
        closePasscodeModal,
        setAdminSession,
        logoutAdmin,
      }}
    >
      {children}
    </PortfolioContext.Provider>
  );
}

export function usePortfolio(): PortfolioContextValue {
  const ctx = useContext(PortfolioContext);
  if (!ctx) {
    throw new Error('usePortfolio must be used inside PortfolioProvider');
  }
  return ctx;
}
