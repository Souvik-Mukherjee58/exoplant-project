import { useEffect } from 'react';

/** Ctrl+K, Cmd+K and the slash key open the quick search, except while typing in a text field. */
export const useQuickSearchShortcuts = (setQuickSearchOpen) => {
  useEffect(() => {
    const handleKeyDown = (e) => {
      const activeTag = document.activeElement?.tagName?.toLowerCase();
      if (activeTag === 'input' || activeTag === 'textarea') return;

      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setQuickSearchOpen(true);
      } else if (e.key === '/') {
        e.preventDefault();
        setQuickSearchOpen(true);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [setQuickSearchOpen]);
};
