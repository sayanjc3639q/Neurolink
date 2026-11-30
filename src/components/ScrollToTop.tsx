import { useLayoutEffect } from 'react';
import { useLocation } from 'react-router-dom';

/**
 * ScrollToTop guarantees every route and topic change resets scroll to the very top.
 * Uses useLayoutEffect to reset synchronously BEFORE browser paint so the user never
 * sees the previous article's scroll position, and disables browser's auto scrollRestoration.
 */
export function ScrollToTop() {
  const { pathname, search, hash } = useLocation();

  useLayoutEffect(() => {
    // Disable browser default scroll restoration if available
    if (typeof window !== 'undefined' && 'scrollRestoration' in window.history) {
      window.history.scrollRestoration = 'manual';
    }

    if (hash) {
      // If navigating to a specific heading anchor, scroll to it after rendering
      const timer = setTimeout(() => {
        const id = decodeURIComponent(hash.replace('#', ''));
        const element = document.getElementById(id);
        if (element) {
          element.scrollIntoView({ behavior: 'smooth' });
        } else {
          window.scrollTo({ top: 0, left: 0, behavior: 'instant' as ScrollBehavior });
          document.documentElement.scrollTop = 0;
          document.body.scrollTop = 0;
        }
      }, 50);
      return () => clearTimeout(timer);
    } else {
      // Force instantaneous jump to topmost coordinate
      window.scrollTo({ top: 0, left: 0, behavior: 'instant' as ScrollBehavior });
      document.documentElement.scrollTop = 0;
      document.body.scrollTop = 0;
    }
  }, [pathname, search, hash]);

  return null;
}

