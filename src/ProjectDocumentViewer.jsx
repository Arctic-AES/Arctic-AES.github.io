import OptimizedImage from './OptimizedImage';
import React, { useEffect, useRef, useState } from 'react';
import { ArrowUpRight, ChevronLeft, ChevronRight, FileText, Maximize2, Minimize2, Minus, Plus } from 'lucide-react';
import './projectDocumentViewer.css';

export default function ProjectDocumentViewer({ document: entry }) {
  const [page, setPage] = useState(0);
  const [zoom, setZoom] = useState(100);
  const [expanded, setExpanded] = useState(false);
  const [textMode, setTextMode] = useState(false);
  const [textPages, setTextPages] = useState(null);
  const [textError, setTextError] = useState(false);
  const [imageFailed, setImageFailed] = useState(false);
  const [retry, setRetry] = useState(0);
  const stage = useRef(null);
  const pageName = entry.kind === 'slides' ? 'Slide' : 'Page';
  useEffect(() => { if (stage.current) { stage.current.scrollTop = 0; stage.current.scrollLeft = 0; } }, [page, textMode]);
  useEffect(() => {
    if (!textMode || !entry.textUrl || textPages) return;
    const controller = new AbortController();
    setTextError(false);
    fetch(entry.textUrl, { signal: controller.signal }).then(response => {
      if (!response.ok) throw new Error('Text unavailable');
      return response.json();
    }).then(pages => {
      if (!Array.isArray(pages) || !pages.every(text => typeof text === 'string')) throw new Error('Text unavailable');
      setTextPages(pages);
    }).catch(error => { if (error.name !== 'AbortError') setTextError(true); });
    return () => controller.abort();
  }, [textMode, entry.textUrl, retry]);
  const select = index => { setPage(Math.max(0, Math.min(entry.pages.length - 1, index))); setImageFailed(false); };
  return <section className={`project-document ${expanded ? 'document-expanded' : ''}`} aria-label={entry.title} data-own-arrow-keys>
    <div className="document-toolbar">
      <div className="document-pagination" role="group" aria-label={`Browse ${entry.title}`}>
        <button type="button" disabled={page === 0} onClick={() => select(page - 1)} aria-label={`Previous ${pageName.toLowerCase()}`}><ChevronLeft size={18}/></button>
        <label>{pageName}<input aria-label={`Go to ${pageName.toLowerCase()}`} type="number" min="1" max={entry.pages.length} value={page + 1} onChange={event => { const value = Number(event.target.value); if (Number.isInteger(value) && value > 0) select(value - 1); }}/><span>of {entry.pages.length}</span></label>
        <button type="button" disabled={page === entry.pages.length - 1} onClick={() => select(page + 1)} aria-label={`Next ${pageName.toLowerCase()}`}><ChevronRight size={18}/></button>
      </div>
      <div className="document-zoom" role="group" aria-label="Document zoom">
        <button type="button" disabled={textMode || zoom <= 100} aria-label="Zoom document out" onClick={() => setZoom(value => value - 25)}><Minus size={16}/></button><span>{zoom}%</span>
        <button type="button" disabled={textMode || zoom >= 250} aria-label="Zoom document in" onClick={() => setZoom(value => value + 25)}><Plus size={16}/></button>
      </div>
      <button type="button" aria-pressed={expanded} onClick={() => setExpanded(value => !value)}>{expanded ? <Minimize2 size={16}/> : <Maximize2 size={16}/>}<span>{expanded ? 'Compact' : 'Expand'}</span></button>
      {entry.textUrl && <button type="button" aria-pressed={textMode} onClick={() => setTextMode(value => !value)}><FileText size={16}/><span>{textMode ? 'Page view' : 'Read text'}</span></button>}
      <a href={entry.url} target="_blank" rel="noreferrer">Open PDF<ArrowUpRight size={15}/></a>
    </div>
    <p className="sr-only" role="status">{pageName} {page + 1} of {entry.pages.length}</p>
    <div ref={stage} className="document-stage" tabIndex={0} aria-label={`${entry.title}, ${pageName.toLowerCase()} ${page + 1}. Use left and right arrow keys to change pages.`} onKeyDown={event => {
      if (event.target !== event.currentTarget) return;
      if (event.key === 'ArrowLeft') { event.preventDefault(); select(page - 1); }
      else if (event.key === 'ArrowRight') { event.preventDefault(); select(page + 1); }
      else if (event.key === 'Home') { event.preventDefault(); select(0); }
      else if (event.key === 'End') { event.preventDefault(); select(entry.pages.length - 1); }
    }}>
      {textMode ? textError ? <div className="document-error"><p>Page text could not load.</p><button type="button" onClick={() => setRetry(value => value + 1)}>Try again</button><a href={entry.url} target="_blank" rel="noreferrer">Read the original PDF</a></div> : !textPages ? <p className="document-loading" role="status">Loading page text…</p> : <div className="document-page-text">{textPages[page] || 'This page contains figures without extractable text. Open the PDF to view the original.'}</div> : imageFailed ? <div className="document-error"><p>This page preview could not load.</p><button type="button" onClick={() => setImageFailed(false)}>Try again</button><a href={entry.url} target="_blank" rel="noreferrer">Open the original PDF</a></div> : <OptimizedImage key={page} loading="eager" sizes={`(max-width: 960px) ${zoom}vw, ${Math.round(960 * zoom / 100)}px`} src={entry.pages[page]} alt={`${entry.title}, ${pageName.toLowerCase()} ${page + 1}. Choose Read text for the extracted page text, or Open PDF for the original document.`} style={{ width: `${zoom}%` }} onError={() => setImageFailed(true)}/>}
    </div>
    <div className="document-page-rail" role="group" aria-label={`Choose a ${pageName.toLowerCase()}`}>
      {entry.pages.map((src, index) => <button type="button" key={src} aria-label={`${pageName} ${index + 1}`} aria-pressed={page === index} onClick={() => select(index)}>{index + 1}</button>)}
    </div>
  </section>;
}
