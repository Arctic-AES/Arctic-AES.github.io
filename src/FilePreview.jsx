import OptimizedImage from './OptimizedImage';
import React, { useEffect, useRef, useState } from 'react';
import { Download, X } from 'lucide-react';
import { readFilePreview } from './filePreview.js';
import { fileSize } from './projectFiles.js';
import './filePreview.css';

export default function FilePreview({ file, id, onClose, onDownload }) {
  const [state, setState] = useState({status:'loading'});
  const [reduced, setReduced] = useState(() => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  const [allowImageMotion, setAllowImageMotion] = useState(false);
  const heading = useRef(null);
  useEffect(() => { heading.current?.focus({preventScroll:true}); heading.current?.scrollIntoView({block:'nearest',behavior:'instant'}); }, []);
  useEffect(() => {
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => { setReduced(preference.matches); setAllowImageMotion(false); };
    preference.addEventListener('change',update);
    return () => preference.removeEventListener('change',update);
  }, []);
  useEffect(() => {
    let cancelled = false, objectUrl;
    setState({status:'loading'});
    readFilePreview(file).then(result => {
      if (cancelled) return;
      if (result.kind === 'image') objectUrl = URL.createObjectURL(result.blob);
      setState({status:'ready',...result,url:objectUrl});
    }).catch(error => { if (!cancelled) setState({status:'error',message:error.message || 'Preview could not load. Download the original instead.'}); });
    return () => { cancelled = true; if (objectUrl) URL.revokeObjectURL(objectUrl); };
  }, [file.id,file.blob]);

  return <section id={id} className="file-preview" aria-labelledby={`${id}-title`} aria-busy={state.status === 'loading'}>
    <div className="file-preview-heading"><div><span className="eyebrow">LOCAL FILE PREVIEW</span><h5 ref={heading} tabIndex={-1} id={`${id}-title`}>{file.name}</h5><p>{fileSize(file.blob.size)} · Original file unchanged</p></div><button type="button" aria-label={`Close preview of ${file.name}`} onClick={onClose}><X size={17}/></button></div>
    {state.status === 'loading' && <p className="file-preview-message" role="status">Loading preview…</p>}
    {state.status === 'error' && <p className="file-preview-message" role="alert">{state.message}</p>}
    {state.status === 'ready' && (state.kind === 'image' ? <>{reduced && <div className="file-preview-motion"><p>This image may contain animation. Reduced motion is enabled.</p><button type="button" aria-pressed={allowImageMotion} onClick={() => setAllowImageMotion(value=>!value)}>{allowImageMotion ? 'Hide image' : 'Show image (may animate)'}</button></div>}{(!reduced || allowImageMotion) && <div className="file-preview-image"><OptimizedImage src={state.url} loading="eager" alt={`Preview of ${file.name}`} onError={() => setState({status:'error',message:'This image could not be displayed. Download the original or choose another image.'})}/></div>}</> : <><div className="file-preview-format">Plain text · UTF-8{state.truncated && <strong>Preview truncated to the first {fileSize(state.bytesRead)}. Download the original for the complete file.</strong>}</div><pre className="file-preview-text" tabIndex={0} aria-label={`${file.name} text preview`}><code>{state.text || '(Empty file)'}</code></pre></>)}
    <div className="file-preview-footer"><button type="button" onClick={() => onDownload(file)}><Download size={15}/>Download original</button><button type="button" onClick={onClose}>Close preview</button></div>
  </section>;
}
