import { useSyncExternalStore } from 'react';

import { DEFAULT_THEME } from '@/configs/theme';
import { getTheme, subscribeToTheme } from '@/tools/theme';

/** The visitor's choice. The server and the first client render don't know it yet, so style by `data-theme` instead. */
const useTheme = () => useSyncExternalStore(subscribeToTheme, getTheme, () => DEFAULT_THEME);

export default useTheme;
