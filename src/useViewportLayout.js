import { useLayoutEffect } from 'react';
import { applyViewportTheme, observeHeaderSize } from './viewportLayout.js';

export function useViewportTheme(theme) {
  useLayoutEffect(() => {
    try { localStorage.setItem('portfolio-theme-choice', theme); } catch {}
    applyViewportTheme(theme, document);
  }, [theme]);
}

export function useHeaderLayout(ref) {
  useLayoutEffect(() => observeHeaderSize(ref.current, window), [ref]);
}
