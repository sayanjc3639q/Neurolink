import React, { useState, useEffect, lazy, Suspense } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useAuth } from './hooks/useAuth';

import { AppearanceProvider } from './context/AppearanceContext';
import { Layout } from './components/Layout';
import { SearchPalette } from './components/SearchPalette';
import { ScrollToTop } from './components/ScrollToTop';
import { ClassicPopupNotice } from './components/ClassicPopupNotice';
import Home from './pages/Home';
import TopicPage from './pages/TopicPage';
import AllTopics from './pages/AllTopics';
import RecentChanges from './pages/RecentChanges';
import TagPage from './pages/TagPage';
import Login from './pages/Login';
import StudentAccessPage from './pages/StudentAccessPage';
import Profile from './pages/Profile';
import SeminarsPage from './pages/SeminarsPage';
import PapersPage from './pages/PapersPage';
import ContributePage from './pages/ContributePage';
import DonatePage from './pages/DonatePage';
import NotFound from './pages/NotFound';
import { getOrInitSearchIndex } from './lib/searchIndex';

// Code-splitting lazy-loaded editor routes so readers don't download Tiptap bundle
const NewTopicPage = lazy(() => import('./pages/NewTopicPage'));
const EditTopicPage = lazy(() => import('./pages/EditTopicPage'));

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      staleTime: 5 * 60 * 1000,
      retry: 1,
    },
  },
});

function RequireAuthorizedReader({ children }: { children: React.ReactNode }) {
  const { user, isAuthorizedReader, loading } = useAuth();
  if (loading) {
    return <div className="p-8 text-pencil text-xs font-sans">Checking authorization...</div>;
  }
  if (!user || !isAuthorizedReader) {
    return <Navigate to="/login" replace />;
  }
  return <>{children}</>;
}

export default function App() {
  const [rightMargin, setRightMargin] = useState<React.ReactNode>(null);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isNoticeOpen, setIsNoticeOpen] = useState(false);

  const handleCloseNotice = (dontShowAgain: boolean) => {
    setIsNoticeOpen(false);
    if (dontShowAgain) {
      try {
        sessionStorage.setItem('neurolink_hide_notice_v1', 'true');
      } catch {}
    }
  };

  // Initialize search index in background
  useEffect(() => {
    getOrInitSearchIndex();
  }, []);

  // Global keyboard shortcut for search (Ctrl+K, Cmd+K, "/")
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setIsSearchOpen((prev) => !prev);
      } else if (
        e.key === '/' &&
        document.activeElement?.tagName !== 'INPUT' &&
        document.activeElement?.tagName !== 'TEXTAREA' &&
        !document.activeElement?.classList.contains('ProseMirror')
      ) {
        e.preventDefault();
        setIsSearchOpen(true);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  return (
    <QueryClientProvider client={queryClient}>
      <AppearanceProvider>
        <ScrollToTop />
        <Layout
          rightMargin={rightMargin}
          onOpenSearch={() => setIsSearchOpen(true)}
          onOpenNotice={() => setIsNoticeOpen(true)}
        >
          <Routes>
            <Route
              path="/"
              element={
                <RequireAuthorizedReader>
                  <Home onOpenSearch={() => setIsSearchOpen(true)} setRightMargin={setRightMargin} />
                </RequireAuthorizedReader>
              }
            />
            <Route
              path="/t/:slug"
              element={
                <RequireAuthorizedReader>
                  <TopicPage setRightMargin={setRightMargin} />
                </RequireAuthorizedReader>
              }
            />
            <Route
              path="/t/:parentSlug/:childSlug"
              element={
                <RequireAuthorizedReader>
                  <TopicPage setRightMargin={setRightMargin} />
                </RequireAuthorizedReader>
              }
            />
            <Route
              path="/new"
              element={
                <Suspense fallback={<div className="p-8 text-pencil text-sm">Loading editor...</div>}>
                  <NewTopicPage setRightMargin={setRightMargin} />
                </Suspense>
              }
            />
            <Route
              path="/t/:slug/edit"
              element={
                <Suspense fallback={<div className="p-8 text-pencil text-sm">Loading editor...</div>}>
                  <EditTopicPage setRightMargin={setRightMargin} />
                </Suspense>
              }
            />
            <Route
              path="/t/:parentSlug/:childSlug/edit"
              element={
                <Suspense fallback={<div className="p-8 text-pencil text-sm">Loading editor...</div>}>
                  <EditTopicPage setRightMargin={setRightMargin} />
                </Suspense>
              }
            />
            <Route path="/topics" element={<RequireAuthorizedReader><AllTopics /></RequireAuthorizedReader>} />
            <Route path="/all" element={<RequireAuthorizedReader><AllTopics /></RequireAuthorizedReader>} />
            <Route path="/seminars" element={<RequireAuthorizedReader><SeminarsPage /></RequireAuthorizedReader>} />
            <Route path="/papers" element={<RequireAuthorizedReader><PapersPage /></RequireAuthorizedReader>} />
            <Route path="/contribute" element={<ContributePage />} />
            <Route path="/donate" element={<DonatePage />} />
            <Route path="/recent" element={<RequireAuthorizedReader><RecentChanges /></RequireAuthorizedReader>} />
            <Route path="/tag/:tag" element={<RequireAuthorizedReader><TagPage /></RequireAuthorizedReader>} />
            <Route path="/login" element={<Login />} />
            <Route path="/student-access" element={<StudentAccessPage />} />
            <Route path="/profile" element={<Profile />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </Layout>

        <SearchPalette isOpen={isSearchOpen} onClose={() => setIsSearchOpen(false)} />
        <ClassicPopupNotice isOpen={isNoticeOpen} onClose={handleCloseNotice} />
      </AppearanceProvider>
    </QueryClientProvider>
  );
}
