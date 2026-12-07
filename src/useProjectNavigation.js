import { useEffect, useRef, useState } from 'react';
import { projectFromHash, projectHash } from './projectLinks.js';

export default function useProjectNavigation(projects) {
  const currentProjects = useRef(projects);
  currentProjects.current = projects;
  const [selected, setSelected] = useState(() => typeof window === 'undefined' ? null : projectFromHash(projects, window.location.hash));
  const selectedRef = useRef(selected);
  const returnFocusRef = useRef(null);
  const closing = useRef(false);
  const [linkError, setLinkError] = useState(false);
  const select = project => { selectedRef.current = project; setSelected(project); };

  useEffect(() => {
    const restore = () => {
      closing.current = false;
      const hash = window.location.hash;
      const project = projectFromHash(currentProjects.current, hash);
      if (project && !selectedRef.current) returnFocusRef.current = document.activeElement;
      select(project);
      const invalid = hash.startsWith('#project/') && !project;
      setLinkError(invalid);
      if (invalid) requestAnimationFrame(() => document.getElementById('work')?.scrollIntoView({ block: 'start' }));
    };
    restore();
    window.addEventListener('popstate', restore);
    window.addEventListener('hashchange', restore);
    return () => { window.removeEventListener('popstate', restore); window.removeEventListener('hashchange', restore); };
  }, []);

  const openProject = project => {
    if (!project) return;
    const existing = selectedRef.current;
    if (!existing) returnFocusRef.current = document.activeElement;
    const state = { ...window.history.state };
    if (!existing) {
      if (window.location.hash.startsWith('#project/')) window.history.replaceState(window.history.state, '', '#work');
      state.portfolioProjectOverlay = true;
      window.history.pushState(state, '', projectHash(project.id));
    } else window.history.replaceState(state, '', projectHash(project.id));
    setLinkError(false); select(project);
  };

  const closeProject = () => {
    if (closing.current) return;
    if (window.history.state?.portfolioProjectOverlay && window.history.length > 1) {
      closing.current = true;
      window.history.back();
      return;
    }
    const state = { ...window.history.state };
    delete state.portfolioProjectOverlay;
    window.history.replaceState(state, '', '#work');
    select(null);
    if (!returnFocusRef.current || returnFocusRef.current === document.body) requestAnimationFrame(() => {
      document.getElementById('work')?.scrollIntoView({ block: 'start' });
      document.getElementById('work-heading')?.focus({ preventScroll: true });
    });
  };

  const clearLinkError = () => { window.history.replaceState(window.history.state, '', '#work'); setLinkError(false); };
  return { selected, openProject, closeProject, returnFocusRef, linkError, clearLinkError };
}
