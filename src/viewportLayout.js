import { normalizeTheme, resolveToken, themeTokens } from './palette.js';

export function applyViewportTheme(theme, document) {
  const appearance = normalizeTheme(theme);
  const color = resolveToken(themeTokens[appearance], '--surface-header');
  const root = document.documentElement;
  root.dataset.portfolioTheme = appearance;
  root.style.setProperty('--viewport-paper', color);
  root.style.backgroundColor = color;
  root.style.colorScheme = appearance === 'day' ? 'light' : 'dark';
  if (document.body) document.body.style.backgroundColor = color;
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', color);
}

// Measure the actual border box, including safe-area padding and wrapped text.
// The header itself uses --header-row-height, so this cannot resize its own input.
export function observeHeaderSize(header, window) {
  const shell = header?.closest('.portfolio-shell');
  if (!shell) return () => {};
  const previous = shell.style.getPropertyValue('--header-height');
  let last = 0;
  const measure = () => {
    const height = Math.ceil(header.getBoundingClientRect().height);
    if (Number.isFinite(height) && height > 0 && height !== last) {
      last = height;
      shell.style.setProperty('--header-height', `${height}px`);
    }
  };
  const observer = window.ResizeObserver ? new window.ResizeObserver(measure) : null;
  observer?.observe(header);
  window.addEventListener('resize', measure);
  measure();
  return () => {
    observer?.disconnect();
    window.removeEventListener('resize', measure);
    if (previous) shell.style.setProperty('--header-height', previous);
    else shell.style.removeProperty('--header-height');
  };
}

export function resetPageScroll(window) {
  window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
}

export function scrollToPortfolioSection(window, document) {
  let id;
  try { id = decodeURIComponent(window.location.hash.slice(1)); } catch { id = ''; }
  if (!id || id === 'home' || id === 'main' || id.startsWith('project/')) {
    resetPageScroll(window);
    return;
  }
  const target = document.getElementById(id);
  if (target) target.scrollIntoView({ block: 'start', behavior: 'instant' });
  else resetPageScroll(window);
}

// Page containers fade only: transforming them also moves sticky headers and
// changes the containing block of fixed project dialogs on mobile browsers.
export const introPageVariants = {
  visible: { opacity: 1 },
  exit: ({ skip, reduced }) => ({ opacity: 0, transition: { duration: skip || reduced ? 0 : .35 } })
};
export function portfolioPageMotion(immediate) {
  return {
    initial: immediate ? false : { opacity: 0 },
    animate: { opacity: 1 },
    exit: { opacity: 0, transition: { duration: immediate ? 0 : .2 } },
    transition: { duration: immediate ? 0 : .4, ease: [.22, 1, .36, 1] }
  };
}
