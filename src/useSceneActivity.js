import { useEffect, useState } from 'react';

export default function useSceneActivity(ref, paused) {
  const [active, setActive] = useState(false);
  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    let visible = false;
    const update = () => setActive(visible && !document.hidden && !media.matches);
    const observer = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; update(); });
    observer.observe(ref.current.closest('section') || ref.current);
    document.addEventListener('visibilitychange', update);
    media.addEventListener('change', update);
    return () => { observer.disconnect(); document.removeEventListener('visibilitychange', update); media.removeEventListener('change', update); };
  }, [ref]);
  return active && !paused;
}
