import React, { useState } from 'react';
import { Check, ChevronLeft, ChevronRight, Link as LinkIcon } from 'lucide-react';
import { projectUrl, neighboringProjects } from './projectLinks.js';
import { primaryDiscipline } from './projectStructure.js';
import './projectNavigation.css';

export default function ProjectNavigation({ project, projects, onOpen }) {
  const [copied, setCopied] = useState('');
  const [fallback, setFallback] = useState('');
  const { previous, next, position, total } = neighboringProjects(projects, project.id);
  const label = item => item.title || `[${primaryDiscipline(item)} project]`;
  const copy = async () => {
    const url = projectUrl(window.location.href, project.id);
    try { await navigator.clipboard.writeText(url); setCopied(project.id); setFallback(''); }
    catch { setFallback(url); }
  };
  return <div className="case-navigation">
    <div className="case-navigation-row"><div className="case-browse" role="group" aria-label="Browse case studies"><button type="button" disabled={!previous} onClick={() => onOpen(previous)} aria-label={previous ? `Previous project: ${label(previous)}` : 'No previous project'}><ChevronLeft size={16}/><span>Previous</span></button><span className="mono">{position} / {total}</span><button type="button" disabled={!next} onClick={() => onOpen(next)} aria-label={next ? `Next project: ${label(next)}` : 'No next project'}><span>Next</span><ChevronRight size={16}/></button></div><button type="button" onClick={copy} className="case-copy">{copied === project.id ? <Check size={15}/> : <LinkIcon size={15}/>}<span>{copied === project.id ? 'Link copied' : 'Copy project link'}</span></button></div>
    {fallback && <label className="case-link-fallback">Copy this project link<input readOnly value={fallback} onFocus={event=>event.target.select()}/></label>}
    <span role="status" className="sr-only">{copied === project.id ? 'Project link copied.' : fallback ? 'Clipboard unavailable. Select and copy the displayed link.' : ''}</span>
  </div>;
}
