import React, { useEffect, useRef } from 'react';
import { Grid2X2, List, Search, X } from 'lucide-react';
import { projectResultSummary } from './projectSearch.js';
import './workBrowserTools.css';

const levels = { main: 'Main projects', sub: 'Subprojects' };

export default function WorkBrowserTools({
  query = '', onQueryChange, view = 'grid', onViewChange,
  projects = [], results = [], discipline = 'All work', scope = 'all', onReset
}) {
  const root = useRef(null), input = useRef(null);
  const active = Boolean(query.trim() || discipline !== 'All work' || scope !== 'all');

  useEffect(() => {
    const shortcut = event => {
      if (event.key !== '/' || event.defaultPrevented || event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return;
      const target = event.target;
      if (target?.closest?.('input,textarea,select,[contenteditable]:not([contenteditable="false"]),[role="textbox"]')) return;
      if (!root.current?.getClientRects().length || root.current.closest('[inert],[aria-hidden="true"]')) return;
      if (document.fullscreenElement || document.querySelector('[role="dialog"][aria-modal="true"],dialog[open]')) return;
      event.preventDefault();
      input.current?.focus();
    };
    document.addEventListener('keydown', shortcut);
    return () => document.removeEventListener('keydown', shortcut);
  }, []);

  return <div ref={root} className="work-browser-tools">
    <div className="work-search-row">
      <div className="work-search"><Search size={17} aria-hidden="true"/><input ref={input} aria-label="Search projects by title, skill, tool, or discipline" type="search" value={query} placeholder="Search projects, skills, tools…" aria-keyshortcuts="/" onChange={event => onQueryChange(event.target.value)} onKeyDown={event => { if (event.key === 'Escape' && query) { event.preventDefault(); event.stopPropagation(); onQueryChange(''); } }}/>{query ? <button type="button" onClick={() => { onQueryChange(''); input.current?.focus(); }} aria-label="Clear project search"><X size={16}/></button> : <kbd aria-hidden="true">/</kbd>}</div>
      <div className="work-layout-control" role="group" aria-label="Project display"><button type="button" aria-pressed={view === 'grid'} aria-label="Show project grid" onClick={() => onViewChange('grid')}><Grid2X2 size={17}/><span>Grid</span></button><button type="button" aria-pressed={view === 'list'} aria-label="Show project list" onClick={() => onViewChange('list')}><List size={18}/><span>List</span></button></div>
    </div>
    <div className="work-result-row"><span className="work-result-count" role="status" aria-live="polite" aria-atomic="true">{projectResultSummary(projects, results)}</span>{active && <div className="work-active-filters" aria-label="Active project filters">{query.trim() && <span className="work-filter-summary">Search: <strong>{query.trim()}</strong></span>}{discipline !== 'All work' && <span className="work-filter-summary">{discipline}</span>}{scope !== 'all' && <span className="work-filter-summary">{levels[scope] || scope}</span>}<button type="button" onClick={onReset}><X size={13} aria-hidden="true"/>Clear filters</button></div>}</div>
  </div>;
}
