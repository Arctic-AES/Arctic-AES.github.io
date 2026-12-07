import OptimizedImage from './OptimizedImage';
import React, { useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { ArrowUpRight, ChevronDown, CornerDownRight, FolderOpen, Layers } from 'lucide-react';
import { primaryDiscipline, projectDisciplines } from './projectStructure';
import './projectFolder.css';
import { categoryStyle } from './categoryCues';
import './categoryCues.css';

const labelFor = project => project.title || `[${primaryDiscipline(project)} project]`;

export default function ProjectFolder({ project, childrenProjects = [], onOpen, cover, layout = 'grid' }) {
  const [hovered, setHovered] = useState(false);
  const [pinned, setPinned] = useState(false);
  const [focusHeld, setFocusHeld] = useState(false);
  const [activeChild, setActiveChild] = useState(null);
  const [coverHeight, setCoverHeight] = useState(0);
  const coverRef = useRef(null);
  const folderRef = useRef(null);
  const toggleRef = useRef(null);
  const reduceMotion = useReducedMotion();
  const open = Boolean(childrenProjects.length && (hovered || pinned || focusHeld));
  const rows = Math.ceil(childrenProjects.length / 3);
  const panelId = `project-folder-${project.id}`;

  useEffect(() => { setHovered(false); setPinned(false); setFocusHeld(false); setActiveChild(null); }, [layout]);

  useEffect(() => {
    if (layout === 'list') return;
    const element = coverRef.current;
    const measure = () => setCoverHeight(element.getBoundingClientRect().height);
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    measure();
    return () => observer.disconnect();
  }, [layout]);

  const close = () => { setPinned(false); setHovered(false); setFocusHeld(false); };
  const toggle = () => open ? close() : setPinned(true);
  const transition = reduceMotion ? { duration: 0 } : { type: 'spring', stiffness: 235, damping: 29, mass: .85 };

  if (layout === 'list') return <div className="project-folder project-folder-list" data-parent-id={project.id}>
    <div className="folder-list-parent">{cover}</div>
    <div className="folder-list-children" aria-label={`Subprojects of ${labelFor(project)}`}>
      <div className="folder-list-heading"><CornerDownRight size={16} aria-hidden="true"/><span>{childrenProjects.length} {childrenProjects.length === 1 ? 'subproject' : 'subprojects'}</span></div>
      {childrenProjects.map(child => <button type="button" key={child.id} className="folder-list-child category-surface" style={categoryStyle(projectDisciplines(child))} data-subproject-id={child.id} onClick={() => onOpen(child)} aria-label={`Open subproject ${labelFor(child)}: ${projectDisciplines(child).join(', ')}`}>
        {child.image ? <OptimizedImage src={child.image} sizes="160px" alt="" loading="lazy"/> : <Layers size={22} aria-hidden="true"/>}
        <span className="folder-list-child-copy"><span className="folder-child-kind">Subproject · {projectDisciplines(child).join(' / ')}</span><strong>{labelFor(child)}</strong>{child.summary && <span className="folder-list-summary">{child.summary}</span>}</span>
        <ArrowUpRight size={17} aria-hidden="true"/>
      </button>)}
    </div>
  </div>;

  return <motion.div ref={folderRef} className={`project-folder ${open ? 'folder-open' : ''}`} data-parent-id={project.id}
    animate={{ paddingBottom: open ? rows * 150 + 18 : 0 }} transition={transition}
    onPointerEnter={event => { if (event.pointerType === 'mouse') setHovered(true); }}
    onPointerLeave={() => setHovered(false)}
    onBlurCapture={event => { if (!(event.relatedTarget instanceof Node) || !event.currentTarget.contains(event.relatedTarget)) { setFocusHeld(false); setActiveChild(null); } }}
    onKeyDown={event => { if (event.key === 'Escape' && open) { event.preventDefault(); event.stopPropagation(); close(); toggleRef.current?.focus(); } }}>
    <motion.div ref={coverRef} className="folder-cover" animate={{ rotateY: open && !reduceMotion ? -3 : 0, y: open && !reduceMotion ? -4 : 0, z: open ? 18 : 0 }} transition={transition}>
      {cover}
    </motion.div>
    <button ref={toggleRef} className="folder-toggle" aria-expanded={open} aria-controls={panelId} onClick={toggle}
      aria-label={`${open ? 'Hide' : 'Show'} subprojects for ${labelFor(project)}`}>
      {open ? <FolderOpen size={15}/> : <Layers size={15}/>}<span>{open ? 'Close subprojects' : 'Explore subprojects'}</span><ChevronDown size={15}/>
    </button>
    <div id={panelId} className="folder-subprojects" aria-hidden={!open}>
      {childrenProjects.map((child, index) => {
        const column = index % 3;
        const row = Math.floor(index / 3);
        const single = childrenProjects.length === 1;
        const left = single ? '14%' : `${4 + column * 24}%`;
        const angle = single ? -3 : [-5, 0, 5][column];
        return <motion.button key={child.id} className="folder-child category-surface" data-subproject-id={child.id}
          tabIndex={open ? 0 : -1} aria-label={`Open subproject ${labelFor(child)}: ${projectDisciplines(child).join(', ')}`}
          onClick={() => { setPinned(true); onOpen(child); }}
          onFocus={() => { setFocusHeld(true); setActiveChild(child.id); }}
          onPointerEnter={() => setActiveChild(child.id)} onPointerLeave={() => setActiveChild(null)}
          style={{ ...categoryStyle(projectDisciplines(child)), pointerEvents: open ? 'auto' : 'none', zIndex: open ? activeChild === child.id ? 50 : 20 + index : 0 }}
          animate={{ left: open ? left : '4%', width: open ? single ? '72%' : '44%' : '92%', y: open ? coverHeight + 49 + row * 150 : -12 - Math.min(index, 3) * 7, z: open ? activeChild === child.id ? 60 : 32 : -35 - index * 8, rotateZ: reduceMotion ? 0 : open ? activeChild === child.id ? 0 : angle : -4 + Math.min(index, 3) * 2, rotateY: !open && !reduceMotion ? -6 : 0, scale: open ? activeChild === child.id ? 1.025 : 1 : .96 }}
          transition={transition}>
          {child.image ? <OptimizedImage src={child.image} sizes="240px" alt="" loading={open ? 'eager' : 'lazy'}/> : <span className="folder-child-mark" aria-hidden="true"><Layers size={21} strokeWidth={1.2}/></span>}
          <span className="folder-child-copy"><span className="folder-child-kind">Subproject · {projectDisciplines(child).join(' / ')}</span><strong>{labelFor(child)}</strong></span><ArrowUpRight size={15} aria-hidden="true"/>
        </motion.button>;
      })}
    </div>
  </motion.div>;
}
