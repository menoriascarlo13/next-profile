import { useEffect, useState } from 'react';

import { DEFAULT_VIEW, VIEW_STORAGE_KEY, VIEWS, ViewType } from '@/configs/certificates';

// Browsers can block localStorage, and then even reading it throws. The switch still works, only without a memory.
const useStoredView = () => {
  const [view, setView] = useState<ViewType>(DEFAULT_VIEW);

  useEffect(() => {
    try {
      const stored = Number(window.localStorage.getItem(VIEW_STORAGE_KEY));
      const match = VIEWS.find((item) => item === stored);
      if (match) setView(match);
    } catch {
      // Keep the default
    }
  }, []);

  const storeView = (next: ViewType) => {
    try {
      window.localStorage.setItem(VIEW_STORAGE_KEY, String(next));
    } catch {
      // Not remembered
    }
  };

  return [view, setView, storeView] as const;
};

export default useStoredView;
