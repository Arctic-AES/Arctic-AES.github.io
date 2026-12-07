import OptimizedImage from './OptimizedImage';
import React, { useMemo, useState } from 'react';
import { Users, Code2, Copy, Check, ArrowUpRight } from 'lucide-react';
import { projectDisciplines } from './projectStructure.js';
import { tokenizeCode, codeLanguage } from './codeTokens.js';
import './projectExtras.css';
import StateIcon from './StateIcon';
import ProjectFiles from './ProjectFiles.jsx';

const clean = value => typeof value === 'string' ? value.trim() : '';
const initials = name => clean(name).split(/\s+/).filter(Boolean).slice(0, 2).map(word => Array.from(word)[0]).join('').toUpperCase();
function profileLink(value) {
  try {
    const url = new URL(value);
    return ['http:', 'https:'].includes(url.protocol) ? url.href : undefined;
  } catch { return undefined; }
}
function ContributorAvatar({ person }) {
  const [failed, setFailed] = useState(false);
  return <span className="contributor-avatar" aria-hidden="true">{person.avatarUrl && !failed ? <OptimizedImage src={person.avatarUrl} sizes="48px" alt="" loading="lazy" onError={()=>setFailed(true)}/> : initials(person.name) || <Users size={19} strokeWidth={1.3}/>}</span>;
}
function TokenContent({ token }) {
  if (typeof token === 'string') return token;
  if (Array.isArray(token)) return token.map((part,index)=><TokenContent token={part} key={index}/>);
  return <span className={['token', token.type, ...token.aliases].join(' ')}><TokenContent token={token.content}/></span>;
}
function CodePreview({ snippets }) {
  const [activeId, setActiveId] = useState(null);
  const [copyState, setCopyState] = useState({ key: '', value: 'idle' });
  const entries = snippets.map((snippet,index)=>({ ...snippet, key: `${snippet.id || index}:${index}` }));
  const active = entries.find(snippet=>snippet.key===activeId) || entries[0];
  const source = typeof active?.code === 'string' ? active.code : '';
  const language = codeLanguage(active?.language);
  const tokens = useMemo(()=>tokenizeCode(source,language),[source,language]);
  const fileLabel = clean(active?.filename) || clean(active?.title) || '[Source file]';
  const stateKey = `${active?.key || ''}:${source}`;
  const currentCopy = copyState.key===stateKey ? copyState.value : 'idle';
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(source);
      setCopyState({key:stateKey,value:'copied'});
    } catch { setCopyState({key:stateKey,value:'failed'}); }
  };
  return <section className="project-code" aria-label="Source code">
    <div className="extras-heading"><Code2 size={19} strokeWidth={1.4}/><h3>Source code</h3></div>
    {entries.length ? <>
      {entries.length>1 && <div className="code-file-tabs" role="group" aria-label="Source files">{entries.map(snippet=><button key={snippet.key} aria-pressed={snippet.key===active.key} onClick={()=>setActiveId(snippet.key)}>{clean(snippet.filename) || clean(snippet.title) || '[Source file]'}</button>)}</div>}
      <div className="code-preview">
        <div className="code-preview-toolbar"><div><span className="code-filename">{fileLabel}</span><span className="code-language">{language==='text'?'Plain text':language}</span></div><button disabled={!source} onClick={copy} aria-label={`Copy ${fileLabel}`}><StateIcon stateKey={currentCopy==='copied'?'copied':'copy'} size={15}>{currentCopy==='copied'?<Check size={15}/>:<Copy size={15}/>}</StateIcon><span>{currentCopy==='copied'?'Copied':'Copy'}</span></button></div>
        {source ? <pre className="source-code" tabIndex={0} aria-label={`${fileLabel} source code`}><code><TokenContent token={tokens}/></code></pre> : <div className="code-empty"><Code2 size={25} strokeWidth={1}/><p>[Add source code]</p></div>}
      </div>
      {clean(active.description) && <p className="code-description">{active.description}</p>}
      <p className={`copy-feedback ${currentCopy==='failed'?'copy-failed':''}`} aria-live="polite">{currentCopy==='copied'?'Source copied.':currentCopy==='failed'?'Copy unavailable. Select the code and copy it manually.':''}</p>
    </> : <div className="code-empty"><Code2 size={26} strokeWidth={1}/><p>[Add source code]</p><span>Python, MATLAB, JavaScript / TypeScript, C / C++, JSON, or Bash.</span></div>}
  </section>;
}
export default function ProjectExtras({ project, showProjectFiles = false }) {
  const collaborators = Array.isArray(project.collaborators) ? project.collaborators : [];
  const snippets = Array.isArray(project.codeSnippets) ? project.codeSnippets : [];
  const showCode = snippets.length>0 || projectDisciplines(project).includes('Software');
  if (!showProjectFiles && !collaborators.length && !showCode) return null;
  return <div className="project-extras">
    {showProjectFiles && <ProjectFiles key={project.id} project={project}/>}
    {collaborators.length > 0 && <section className="project-contributors" aria-label="Project collaborators"><div className="extras-heading"><Users size={19} strokeWidth={1.4}/><h3>Collaborators</h3></div>
      <div className="contributor-grid">{collaborators.map((person,index)=>{
        const name=clean(person.name)||'[Contributor name]';
        const link=profileLink(person.profileUrl);
        return <article className="contributor-card" key={`${person.name}:${person.avatarUrl}:${index}`}><ContributorAvatar person={person}/><div><h4>{link?<a href={link} target="_blank" rel="noreferrer">{name}<ArrowUpRight size={13}/></a>:name}</h4><p className="contributor-role">{clean(person.role)||'[Role]'}</p>{clean(person.contribution) && <p>{clean(person.contribution)}</p>}</div></article>;
      })}</div>
    </section>}
    {showCode && <CodePreview key={project.id} snippets={snippets}/>}
  </div>;
}
