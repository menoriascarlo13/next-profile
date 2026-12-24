import { useEffect, useLayoutEffect } from 'react';

// React warns about layout effects on the server, where nothing can move
const useBrowserLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect;

export default useBrowserLayoutEffect;
