import { useEffect } from 'react';

import Consoler from '@/services/consoler';
import isInEditor from '@/tools/isInEditor';

/** Lets the A11y tab in the Storyblok editor check the page. Visitors never download the checker. */
const useAccessibilityChecker = () => {
  useEffect(() => {
    if (!isInEditor()) return undefined;

    let isClosed = false;
    let stop: (() => void) | undefined;

    import('@storyblok/accessibility-checker')
      .then(({ createAccessibilityChecker }) => {
        // The page can close while the file loads
        if (isClosed) return;

        const checker = createAccessibilityChecker();
        checker.enable();
        stop = checker.disable;
      })
      .catch((err) => Consoler({ err, message: 'Unable to load the accessibility checker: ', type: 'error' }));

    return () => {
      isClosed = true;
      stop?.();
    };
  }, []);
};

export default useAccessibilityChecker;
