import React, { useEffect, useRef, useState, lazy, Suspense } from 'react';
import { createRoot } from 'react-dom/client';
import { AnimatePresence, motion, MotionConfig, useReducedMotion } from 'motion/react';
import { ArrowUpRight, ArrowDown, ArrowRight, Plus, X, Image as ImageIcon, FileText, Menu, Maximize2, Layers, BadgeCheck, Languages, BookOpen, Code2, Bot, Rocket, Wind, Waves, Waypoints, Boxes, Thermometer, Cog, Grid2X2, ChevronLeft, ChevronRight, CircuitBoard, Activity, CalendarDays, Building2, CornerDownRight } from 'lucide-react';
import { portfolioContent as content, workDisciplines } from './content';
import { latestProject } from './projectOrder';
import { projectPeriod } from './projectDates';
import { projectDisciplines, primaryDiscipline, projectParent, childrenOf, selectProjects, groupProjectFolders, rankedWorkDisciplines, projectTags } from './projectStructure';
import './style.css';
import Journey from './Journey';
import ProjectSort from './ProjectSort';
import WorkBrowserTools from './WorkBrowserTools';
import { filterProjectSearch, hasProjectTitle } from './projectSearch';
import useProjectNavigation from './useProjectNavigation';
import ProjectNavigation from './ProjectNavigation';
import { neighboringProjects } from './projectLinks';
import ProjectGallery from './ProjectGallery';
import ProjectCover from './ProjectCover';
import ProjectDocumentViewer from './ProjectDocumentViewer';
import { projectDocuments } from './projectMedia';
import { projectImages, gallerySource } from './projectGallery';
import CategoryLabels from './CategoryLabels';
import { categoryStyle } from './categoryCues';
import ProjectFolder from './ProjectFolder';
import IntroGate, { useLandingPage, usePortfolioTheme } from './IntroGate';
import ThemePicker from './ThemePicker';
import BrandMark from './BrandMark';
import PersonalName from './PersonalName';
import OptimizedImage from './OptimizedImage';
import AcademicProfile from './AcademicProfile';
import ForegroundStars from './ForegroundStars';
import usePointerLight from './usePointerLight';
import { sectionTokens, themeClasses, themeTokens, ugaSectionTokens } from './palette';
const ProjectExtras = lazy(()=>import('./ProjectExtras'));
import './effects.css';
import './contrast.css';
import './lowerSections.css';
import './premium.css';
import './sectionDividers.css';
import GradientAtmosphere from './GradientAtmosphere';
import { useHeaderLayout } from './useViewportLayout';
import StateIcon from './StateIcon';
import './responsive.css';
import './ugaTheme.css';
const ModelViewer = lazy(() => import('./ModelViewer'));
const LiveBackdrop = lazy(() => import('./LiveBackdrop'));

const steps = [
  ['problem', '01', 'The problem', 'Define the objective, constraints, and what success looks like.'],
  ['approach', '02', 'The approach', 'Show your concepts, trade-offs, and the reasons behind your decisions.'],
  ['analysis', '03', 'The analysis', 'Add your calculations, models, assumptions, and iterations.'],
  ['results', '04', 'The results', 'Connect your evidence to the original requirements and explain its limitations.'],
  ['reflection', '05', 'The reflection', 'Share what you learned, what changed, and what you would do next.']
];
const disciplines = rankedWorkDisciplines(content.projects, workDisciplines);
const mainInterests = rankedWorkDisciplines(content.projects).slice(1, 4);
const disciplineIcons = { 'All work': Grid2X2, Robotics: Bot, Propulsion: Rocket, Avionics: CircuitBoard, Vibrations: Activity, Software: Code2, Aerodynamics: Wind, Structures: Boxes, Thermal: Thermometer, Mechanisms: Cog, 'Fluid Systems': Waves, CFD: Waypoints };
function DisciplineIcon({ discipline, ...props }) {
  const Icon = disciplineIcons[discipline] || Layers;
  return <Icon {...props}/>;
}
function WorkFilters({ filter, onSelect }) {
  const railRef = useRef(null);
  const reducedMotion = useReducedMotion();
  const [edges, setEdges] = useState({ overflow: false, start: true, end: false });
  useEffect(() => {
    const rail = railRef.current;
    const update = () => {
      const max = Math.max(0, rail.scrollWidth - rail.clientWidth);
      const next = { overflow: max > 2, start: rail.scrollLeft < 2, end: rail.scrollLeft >= max - 2 };
      setEdges(current => current.overflow===next.overflow && current.start===next.start && current.end===next.end ? current : next);
    };
    const observer = new ResizeObserver(update);
    observer.observe(rail);
    [...rail.children].forEach(child => observer.observe(child));
    rail.addEventListener('scroll', update, { passive: true });
    update();
    return () => { observer.disconnect(); rail.removeEventListener('scroll', update); };
  }, []);
  const scroll = direction => {
    const rail = railRef.current;
    rail.scrollBy({ left: direction * Math.max(180, rail.clientWidth * .72), behavior: reducedMotion ? 'instant' : 'smooth' });
  };
  const focusFilter = event => {
    const rail = railRef.current, button = event.currentTarget;
    const left = button.getBoundingClientRect().left - rail.getBoundingClientRect().left + rail.scrollLeft;
    const right = left + button.offsetWidth;
    if(left < rail.scrollLeft + 8) rail.scrollTo({left: Math.max(0,left-8)});
    else if(right > rail.scrollLeft + rail.clientWidth - 8) rail.scrollTo({left: right-rail.clientWidth+16});
  };
  const navigate = event => {
    const buttons = [...railRef.current.querySelectorAll('button')];
    const index = buttons.indexOf(event.currentTarget);
    let next;
    if(event.key==='ArrowRight') next=Math.min(index+1,buttons.length-1);
    else if(event.key==='ArrowLeft') next=Math.max(index-1,0);
    else if(event.key==='Home') next=0;
    else if(event.key==='End') next=buttons.length-1;
    else return;
    event.preventDefault(); buttons[next].focus();
  };
  return <div className="work-toolbar">
    {edges.overflow && <button className="filter-scroll" aria-label="Scroll work categories left" aria-controls="work-filter-options" disabled={edges.start} onClick={()=>scroll(-1)}><ChevronLeft size={19}/></button>}
    <div ref={railRef} id="work-filter-options" className="filters" role="group" aria-label="Filter projects by discipline" aria-describedby="work-filter-help">
      {disciplines.map(d=><motion.button {...press} key={d} className={filter===d?'chosen':''} aria-pressed={filter===d} aria-controls="work-projects" onFocus={focusFilter} onKeyDown={navigate} onClick={()=>onSelect(d)}><DisciplineIcon discipline={d} size={15} strokeWidth={1.5}/><span>{d}</span>{filter===d&&<span className="filter-underline"/>}</motion.button>)}
    </div>
    {edges.overflow && <button className="filter-scroll" aria-label="Scroll work categories right" aria-controls="work-filter-options" disabled={edges.end} onClick={()=>scroll(1)}><ChevronRight size={19}/></button>}
    <span id="work-filter-help" className="sr-only">Categories are ordered by most to fewest named projects. Swipe or use the scroll buttons to browse categories. Use left and right arrow keys to move between filters, Home and End to jump, and Enter to select.</span>
  </div>;
}

const reveal = { initial: { opacity: 0, y: 18 }, whileInView: { opacity: 1, y: 0 }, viewport: { once: true, amount: 0.12 }, transition: { duration: .65, ease: [.22, 1, .36, 1] } };
const press = { whileTap: { scale: .96 }, transition: { duration: .15, ease: 'easeOut' } };

function ProjectPeriod({ project }) {
  const { start, end, ongoing, legacy } = projectPeriod(project);
  if (project.workInProgress && !start) return null;
  return <span className="project-period"><CalendarDays size={13} aria-hidden="true"/><span>{legacy || <>From {start ? <time dateTime={start.dateTime}>{start.label}</time> : '[Start date]'} to {ongoing ? 'Present' : end ? <time dateTime={end.dateTime}>{end.label}</time> : '[End date]'}</>}</span></span>;
}

function ExperienceGroup({ group }) {
  const [expanded, setExpanded] = useState(null);
  const organization = group.organization || '[Organization]';
  return <motion.article {...reveal} className="experience-group">
    <div className="experience-organization"><div className="organization-icon">{group.logo ? <OptimizedImage src={group.logo} sizes="44px" alt=""/> : <Building2 size={22} strokeWidth={1.2}/>}</div><h3>{group.organizationUrl ? <a href={group.organizationUrl} target="_blank" rel="noreferrer">{organization}<ArrowUpRight size={16}/></a> : organization}</h3></div>
    <ol className="experience-roles">{group.roles.map(role=><li key={role.id} className={`experience-role ${role.ongoing ? 'role-current' : ''} ${expanded===role.id?'role-expanded':''}`}>
      <span className="experience-node" aria-hidden="true"/>
      <h4>{role.description?.trim() ? <button onClick={()=>setExpanded(expanded===role.id?null:role.id)} aria-expanded={expanded===role.id} aria-controls={`${group.id}-${role.id}`}><span>{role.title}</span><Plus size={18} className={expanded===role.id?'role-toggle-open':''}/></button> : <span className="role-title">{role.title}</span>}</h4>
      <ProjectPeriod project={role}/>
      <AnimatePresence initial={false}>{expanded===role.id && role.description?.trim() && <motion.div id={`${group.id}-${role.id}`} className="experience-description" initial={{height:0,opacity:0}} animate={{height:'auto',opacity:1}} exit={{height:0,opacity:0}}><p>{role.description}</p></motion.div>}</AnimatePresence>
    </li>)}</ol>
  </motion.article>;
}

function DisciplineTags({ project }) {
  return <CategoryLabels disciplines={projectDisciplines(project)}/>;
}
function ProjectConnection({ project }) {
  const parent = projectParent(project,content.projects);
  return <span className={`project-connection ${parent?'is-subproject':''}`}>{parent ? <CornerDownRight size={13}/> : <Layers size={13}/>}<span>{parent ? <>Subproject · Part of {parent.title || `[${primaryDiscipline(parent)} project]`}</> : childrenOf(project,content.projects).length ? 'Main project · Has subprojects' : 'Main project'}{project.workInProgress && ' · Work in progress'}</span></span>;
}
function ProjectCard({ project: p, onOpen, layout = 'grid' }) {
  const lighting=usePointerLight();
  const parent=projectParent(p,content.projects);
  return <motion.button {...lighting} whileHover={{y:-3}} whileTap={{scale:.96}} initial={{opacity:0}} animate={{opacity:1}} transition={{type:'spring',stiffness:330,damping:32,opacity:{duration:.15}}} className={`project-card ${parent?'subproject-card':''}`} data-project-id={p.id} onClick={()=>onOpen(p)} aria-label={`Open ${p.title || 'project slot '+p.id}: ${projectDisciplines(p).join(', ')}${p.workInProgress ? ', work in progress' : ''}`}>
    <div className="card-image" data-image-fit={p.imageFit==='contain'?'contain':undefined}><span className="card-sheen" aria-hidden="true"/><ProjectCover project={p} layout={layout}><ProjectArt discipline={primaryDiscipline(p)} showPlaceholder={!p.workInProgress}/></ProjectCover><span className="project-open"><ArrowUpRight size={20}/></span><span className="project-action">View process <ArrowUpRight size={16}/></span></div>
    <div className="card-caption category-surface" style={categoryStyle(projectDisciplines(p))}><div><DisciplineTags project={p}/><h3>{p.title||`[${primaryDiscipline(p)} project]`}</h3><ProjectPeriod project={p}/><ProjectConnection project={p}/><p>{p.summary||'[Project objective and your contribution.]'}</p></div></div>
  </motion.button>;
}
function ConnectedProjects({ project, onOpen }) {
  const parent=projectParent(project,content.projects);
  const children=childrenOf(project,content.projects);
  if(!parent && !children.length) return null;
  return <div className="connected-projects"><h3>Connected projects</h3>{[...(parent?[{item:parent,label:'Parent project'}]:[]),...children.map(item=>({item,label:'Subproject'}))].map(({item,label})=><button key={item.id} onClick={()=>onOpen(item)}><span><span className="eyebrow">{label}</span><strong>{item.title || `[${primaryDiscipline(item)} project]`}</strong><DisciplineTags project={item}/></span><ArrowUpRight size={20}/></button>)}</div>;
}

function FeaturedProject({ project, onOpen }) {
  const lighting=usePointerLight();
  const visual = <><div className="featured-image" data-image-fit={project?.imageFit==='contain'?'contain':undefined}><span className="card-sheen" aria-hidden="true"/><ProjectCover project={project || {}} featured><div className="featured-empty">{project?.workInProgress ? <DisciplineIcon discipline={primaryDiscipline(project)} size={34} strokeWidth={1} aria-hidden="true"/> : <><ImageIcon size={34} strokeWidth={1}/><span>[Latest project image]</span></>}</div></ProjectCover></div><div className="featured-caption category-surface" style={categoryStyle(projectDisciplines(project))}><div><span className="eyebrow">Most recent project</span><h2>{project?.title || '[Your project title]'}</h2>{project && <ProjectPeriod project={project}/>}
{project?.summary && <p>{project.summary}</p>}</div><ArrowUpRight size={22}/></div></>;
  return <motion.div {...lighting} className="featured-composition" initial={{opacity:0,y:28}} animate={{opacity:1,y:0}} transition={{duration:.85,delay:.15,ease:[.22,1,.36,1]}}>{project ? <motion.button {...press} className="featured-project" onClick={()=>onOpen(project)} aria-label={`Open most recent project: ${project.title}`}>{visual}</motion.button> : <a className="featured-project" href="#work" aria-label="Explore project placeholders">{visual}</a>}</motion.div>;
}

function ProjectArt({ small = false, discipline, showPlaceholder = true }) {
  return <div className={`project-art ${small ? 'small' : ''} art-${(discipline || '').toLowerCase()}`} aria-hidden="true"><span className="art-orbit"/><div className="art-symbol"><DisciplineIcon discipline={discipline} size={44} strokeWidth={1}/></div>{showPlaceholder && <span className="art-placeholder">[{discipline || 'Project'} image]</span>}</div>;
}

function ProjectDialog({ project, close, onOpen, returnFocus, projects }) {
  const [step, setStep] = useState(0);
  const [visual, setVisual] = useState(project.modelUrl ? 'model' : 'image');
  const ref = useRef(null);
  useEffect(() => {
    const prior = returnFocus || document.activeElement;
    document.body.style.overflow = 'hidden'; ref.current?.focus({preventScroll:true});
    const key = e => {
      if (e.defaultPrevented) return;
      if(e.key === 'Escape') close();
      if(e.key === 'Tab') {
        const nodes = [...ref.current.querySelectorAll('button:not([disabled]):not([tabindex="-1"]), a[href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex="0"]')].filter(node=>node.getClientRects().length);
        const first=nodes[0], last=nodes[nodes.length-1];
        if(!first) {e.preventDefault();ref.current.focus({preventScroll:true});}
        else if(!nodes.includes(document.activeElement)){e.preventDefault();(e.shiftKey?last:first).focus();}
        else if(e.shiftKey && document.activeElement === first){e.preventDefault();last.focus();}
        else if(!e.shiftKey && document.activeElement === last){e.preventDefault();first.focus();}
      }
    };
    document.addEventListener('keydown', key);
    return () => {document.body.style.overflow = '';document.removeEventListener('keydown',key);prior?.focus({preventScroll:true});if(prior?.closest?.('.project-card'))prior.scrollIntoView({block:'nearest',behavior:'instant'});};
  }, []);
  useEffect(()=>{setStep(0);setVisual(project.modelUrl?'model':'image');if(ref.current){ref.current.scrollTop=0;ref.current.focus({preventScroll:true});}},[project.id]);
  const current=steps[step];
  const images=projectImages(project);
  const canShowModel=Boolean(project.modelUrl) || (!project.workInProgress && images.length===0);
  const hasProcess = !project.workInProgress || steps.some(([key]) => project[key] || (key === 'results' && project.resultMetrics?.length));
  const documents=projectDocuments(project);
  const selectedDocument=documents.find(entry=>visual===`document:${entry.id}`);
  const links = [
    { label: 'Read published paper', url: project.publicationUrl },
    ...(project.links ?? [])
  ].map(link => ({ ...link, url: gallerySource(link.url) })).filter(link => link.url);
  return <motion.div className="dialog-backdrop" initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}} onClick={close}>
    <motion.section ref={ref} tabIndex={-1} role="dialog" aria-modal="true" aria-labelledby="project-dialog-title" className="project-dialog" initial={{y:26,scale:.975,opacity:0}} animate={{y:0,scale:1,opacity:1}} exit={{y:16,scale:.985,opacity:0}} transition={{type:'spring',stiffness:320,damping:32}} onClick={e=>e.stopPropagation()} onKeyDown={event=>{if(event.target!==event.currentTarget||event.ctrlKey||event.metaKey||event.altKey)return;const neighbors=neighboringProjects(projects,project.id);if(event.key==='ArrowLeft'&&neighbors.previous){event.preventDefault();onOpen(neighbors.previous);}else if(event.key==='ArrowRight'&&neighbors.next){event.preventDefault();onOpen(neighbors.next);}}}>
      <div className="dialog-top"><span className="dialog-discipline"><DisciplineIcon discipline={primaryDiscipline(project)} size={17} strokeWidth={1.4}/>{projectDisciplines(project).join(' · ')}</span><button className="icon-button" onClick={close} aria-label="Close project"><X size={22}/></button></div>
      <ProjectNavigation key={project.id} project={project} projects={projects} onOpen={onOpen}/>
      <div className="dialog-heading category-surface" style={categoryStyle(projectDisciplines(project))}><ProjectConnection project={project}/><h2 id="project-dialog-title">{project.title || `[${primaryDiscipline(project)} project]`}</h2><p>{project.summary || '[Project objective, scope, and a concise summary of your contribution.]'}</p><dl className="project-facts"><div><dt>MY CONTRIBUTION</dt><dd>{project.contribution || '[Your role and responsibilities]'}</dd></div><div><dt>TOOLS & METHODS</dt><dd>{project.tools || (projectDisciplines(project).includes('Software')?'[Languages, frameworks, algorithms, or tests]':'[Software, calculations, or testing methods]')}</dd></div>{(!project.workInProgress || project.startDate) && <div><dt>TIMEFRAME</dt><dd><ProjectPeriod project={project}/></dd></div>}</dl>{links.length > 0 && (
        <div className="project-links">
          {links.map(link => (
            <a key={link.url} className="button outline project-publication" href={link.url} target="_blank" rel="noreferrer">
              {link.label} <ArrowUpRight size={17} aria-hidden="true"/>
            </a>
          ))}
        </div>
      )}</div>
      {projectTags(project).length>0 && <div className="project-method-tags" aria-label="Project skills and methods">{projectTags(project).map(tag=><span key={tag}>{tag}</span>)}</div>}
      {(canShowModel || documents.length > 0) && (
        <div className="project-visual-switch" role="group" aria-label="Project media">
          {canShowModel && <button aria-pressed={visual==='model'} onClick={()=>setVisual('model')}>3D model <Maximize2 size={13}/></button>}
          <button aria-pressed={visual==='image'} onClick={()=>setVisual('image')}>Images{images.length > 0 ? ` (${images.length})` : ''}</button>
          {documents.map(entry=><button key={entry.id} aria-pressed={visual===`document:${entry.id}`} onClick={()=>setVisual(`document:${entry.id}`)}><FileText size={14} aria-hidden="true"/>{entry.title}</button>)}
        </div>
      )}
      {canShowModel && visual==='model' ? <Suspense fallback={<div className="model-loading">Loading viewer…</div>}><ModelViewer modelUrl={project.modelUrl} modelFormat={project.modelFormat} modelPreviewUrl={project.modelPreviewUrl} title={project.title}/></Suspense> : selectedDocument ? <ProjectDocumentViewer key={`${project.id}:${selectedDocument.id}`} document={selectedDocument}/> : images.length ? <ProjectGallery key={project.id} project={project}/> : !project.workInProgress && <ProjectArt discipline={primaryDiscipline(project)} small/>}
      {hasProcess && <>
      <div className="process-tabs" role="tablist" aria-label="Engineering process">{steps.map(([key,num,label],i)=><button key={key} role="tab" id={`tab-${key}`} aria-controls="process-panel" aria-selected={step===i} tabIndex={step===i?0:-1} onKeyDown={e=>{let next=i;if(e.key==='ArrowRight')next=(i+1)%steps.length;else if(e.key==='ArrowLeft')next=(i+steps.length-1)%steps.length;else if(e.key==='Home')next=0;else if(e.key==='End')next=steps.length-1;else return;e.preventDefault();setStep(next);e.currentTarget.parentElement.querySelectorAll('button')[next].focus();}} onClick={()=>setStep(i)}><span className="mono">{num}</span>{label.replace('The ','')}</button>)}</div>
      <div id="process-panel" role="tabpanel" aria-labelledby={`tab-${current[0]}`} className="process-panel">
        <div key={step}>
          <span className="eyebrow">THE ENGINEERING PROCESS</span>
          <h3>{current[2]}</h3>
          {current[0]==='results' && project.resultMetrics?.length > 0 && (
            <dl className="result-metrics" aria-label="Key results">
              {project.resultMetrics.map(({label, value}) => (
                <div key={label}><dt>{label}</dt><dd>{value}</dd></div>
              ))}
            </dl>
          )}
          {(project[current[0]] || current[3]).split(/\n\s*\n/).map((paragraph,index)=><p key={index}>{paragraph}</p>)}
          {!project[current[0]] && <div className="empty-line">[Your project notes]</div>}
        </div>
        <div className="process-controls"><span className="mono">{current[1]} / 05</span><button className="text-button" onClick={()=>setStep((step+1)%steps.length)}>{step===4?'Back to start':'Next chapter'} <ArrowRight size={17}/></button></div>
      </div>
      </>}
      <Suspense fallback={<div className="extras-loading">Loading project details…</div>}><ProjectExtras project={project}/></Suspense>
      <ConnectedProjects project={project} onOpen={onOpen}/>
    </motion.section>
  </motion.div>;
}

function App() {
  const returnToLanding = useLandingPage();
  const [filter,setFilter]=useState('All work');
  const [scope,setScope]=useState('all');
  const [sort,setSort]=useState('newest');
  const [query,setQuery]=useState('');
  const [workView,setWorkView]=useState(()=>{try{return localStorage.getItem('portfolio-work-view')==='list'?'list':'grid';}catch{return 'grid';}});
  const {selected,openProject,closeProject,returnFocusRef:projectTrigger,linkError,clearLinkError}=useProjectNavigation(content.projects);
  useEffect(()=>{try{localStorage.setItem('portfolio-work-view',workView);}catch{}},[workView]);
  const [menu,setMenu]=useState(false);
  const [active,setActive]=useState('home');
  const featured = latestProject(content.projects);
  const reducedMotion=useReducedMotion();
  const scenePaused=reducedMotion || Boolean(selected);
  const { theme, setTheme } = usePortfolioTheme();
  const sections = theme === 'uga' ? ugaSectionTokens : sectionTokens;
  const contactEmails = [content.email, content.schoolEmail].filter(Boolean);
  const headerRef=useRef(null);
  useHeaderLayout(headerRef);
  useEffect(()=>{
    const desktop=window.matchMedia('(min-width:1101px)');
    const closeMobileMenu=()=>{if(desktop.matches)setMenu(false);};
    desktop.addEventListener('change',closeMobileMenu);
    return()=>desktop.removeEventListener('change',closeMobileMenu);
  },[]);
  useEffect(()=>{
    const observer=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting)setActive(e.target.id)}),{rootMargin:'-15% 0px -60% 0px'});
    document.querySelectorAll('main > section[id]').forEach(n=>observer.observe(n)); return ()=>observer.disconnect();
  },[]);
  const visible = filterProjectSearch(selectProjects(content.projects,{discipline:filter,scope,sort}),query);
  const dialogCandidates=selected&&visible.some(project=>project.id===selected.id)?visible:selectProjects(content.projects,{sort});
  const dialogProjects=hasProjectTitle(selected)?dialogCandidates.filter(hasProjectTitle):dialogCandidates;
  const folders = groupProjectFolders(visible,content.projects);
  return <MotionConfig reducedMotion="user">
    <div className={`portfolio-shell ${themeClasses[theme]}`} style={themeTokens[theme]}>
    <div className="portfolio-content" inert={selected?true:undefined}>
    <a href="#main" className="skip-link">Skip to content</a>
    <header ref={headerRef} className={active==='home'?'scene-header':''} onKeyDown={event=>{if(event.key==='Escape' && menu){event.preventDefault();setMenu(false);event.currentTarget.querySelector('.menu-button')?.focus();}}}><a className="brand" href="#home" aria-label={`${content.name} / Portfolio home`}><BrandMark/><span className="brand-word brand-identity"><span>{content.name}</span><span className="brand-portfolio"> / Portfolio</span></span></a><div className="header-tools"><nav id="portfolio-navigation" className={menu?'open':''} aria-label="Main navigation"><a href="#landing" onClick={event=>{if(!event.defaultPrevented && event.button===0 && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey && returnToLanding){event.preventDefault();setMenu(false);returnToLanding();}}}>Main page <ArrowUpRight size={13} aria-hidden="true"/></a>{[['about','About'],['work','Work'],['journey','Journey']].map(([id,label])=><a key={id} className={active===id?'active':''} href={`#${id}`} onClick={()=>setMenu(false)}>{label}<span className="nav-dot"/></a>)}<a href="#resume" className="nav-resume" onClick={()=>setMenu(false)}>Résumé <ArrowUpRight size={15}/></a></nav><ThemePicker theme={theme} onSelect={setTheme}/><button className="menu-button icon-button" aria-label="Toggle navigation" aria-controls="portfolio-navigation" aria-expanded={menu} onClick={()=>setMenu(!menu)}><StateIcon stateKey={menu} size={22}>{menu?<X size={22}/>:<Menu size={22}/>}</StateIcon></button></div></header>
    <main id="main" tabIndex={-1}>
      <section id="home" className="hero hero-live"><GradientAtmosphere theme={theme} paused={scenePaused}/>
        <Suspense fallback={null}><LiveBackdrop paused={scenePaused} theme={theme}/></Suspense><ForegroundStars paused={scenePaused}/><div className="hero-inner wrap"><div className="hero-grid"><div className="hero-copy"><motion.div {...reveal}><div className="intro-label mono">{content.role || '[YOUR DISCIPLINE]'}</div><PersonalName name={content.name}/><div className="hero-intro"><AcademicProfile institution={content.institution} degree={content.degree} standing={content.standing} gpa={content.gpa} citizenship={content.citizenship}/>{content.introduction && <p className="hero-introduction">{content.introduction}</p>}<div className="hero-actions"><motion.a {...press} href="#work" className="button primary">Explore work <ArrowDown size={17} aria-hidden="true"/></motion.a><motion.a {...press} href="#about" className="button hero-about-button">About me <ArrowUpRight size={17} aria-hidden="true"/></motion.a></div></div></motion.div></div><FeaturedProject project={featured} onOpen={openProject}/></div></div>
      </section>
      <section id="about" className="about-section gradient-section" aria-labelledby="about-heading"><GradientAtmosphere theme={theme} paused={scenePaused} variant="silver"/><div className="wrap about-grid"><motion.div {...reveal} className="portrait-panel">{!content.portrait&&<GradientAtmosphere theme={theme} paused={scenePaused} variant="feature"/>}{content.portrait?<OptimizedImage src={content.portrait} sizes="(max-width: 760px) 420px, (max-width: 1200px) 40vw, 500px" alt={`Portrait of ${content.name || 'the portfolio owner'}`} loading="lazy"/>:<><div className="portrait-outline"><ImageIcon size={32} strokeWidth={1}/><span className="mono">YOUR PHOTO GOES HERE</span></div></>}</motion.div><motion.div {...reveal} className="about-copy"><div className="eyebrow"><span className="section-no">01 /</span> ABOUT</div><h2 id="about-heading">About <em>me.</em></h2><div className="about-bio">{content.about ? <p>{content.about}</p> : <p className="about-bio-placeholder">[Your introduction goes here]</p>}</div><div className="profile-fields"><div><span className="mono">UNIVERSITY</span><span>{content.institution}</span></div><div><span className="mono">CURRENTLY</span><span>{content.currently || '[Your role or education]'}</span></div>{content.currentWork && <div><span className="mono">CURRENT WORK</span><span>{content.currentWork}</span></div>}<div><span className="mono">GPA</span><span>{content.gpa}</span></div><div><span className="mono">CITIZENSHIP</span><span>{content.citizenship}</span></div></div><div className="skills-placeholder"><span className="eyebrow">SKILLS & TOOLS</span><p>{content.skills?.length ? content.skills.join(' · ') : '[Your technical skills, software, fabrication, and testing experience]'}</p></div><a href="#experience" className="text-button">View experience <ArrowDown size={17}/></a></motion.div></div></section>
      <section id="work" className="work section-pad gradient-section"><GradientAtmosphere theme={theme} paused={scenePaused} variant="cool"/><div className="wrap"><motion.div {...reveal} className="section-heading"><div><div className="eyebrow"><span className="section-no">02 /</span> SELECTED WORK</div><h2 id="work-heading" tabIndex={-1}>Projects &<br/><em>engineering process.</em></h2></div><p>How I design mechanical systems, what I test, and what I’d change on the next pass.</p></motion.div>
<WorkBrowserTools query={query} onQueryChange={setQuery} view={workView} onViewChange={setWorkView} projects={content.projects} results={visible} discipline={filter} scope={scope} onReset={()=>{setQuery('');setFilter('All work');setScope('all');}}/>
        {linkError&&<div className="project-link-error" role="status"><span>This project link could not be found. Browse the available work below.</span><button type="button" className="text-button" onClick={clearLinkError}>Dismiss<X size={14}/></button></div>}
        <WorkFilters filter={filter} onSelect={setFilter}/>
        <div className="work-browsebar"><div className="project-scope" role="group" aria-label="Project level">{[['all','All projects'],['main','Main projects'],['sub','Subprojects']].map(([value,label])=><button key={value} aria-pressed={scope===value} onClick={()=>setScope(value)}>{label}</button>)}</div><ProjectSort value={sort} onChange={setSort}/></div>
        <div className={`project-grid ${workView==='list'?'is-list':''}`} id="work-projects">{scope==='all'?folders.map(({project,childrenProjects})=>childrenProjects.length?<ProjectFolder key={project.id} project={project} childrenProjects={childrenProjects} layout={workView} onOpen={openProject} cover={<ProjectCard project={project} onOpen={openProject} layout={workView}/>}/>:<ProjectCard key={project.id} project={project} onOpen={openProject} layout={workView}/>):visible.map(p=><ProjectCard key={p.id} project={p} onOpen={openProject} layout={workView}/>)}</div>
        {!visible.length && <div className="work-empty"><p>No projects match these filters.</p><button className="text-button" onClick={()=>{setFilter('All work');setScope('all');setQuery('');}}>Show all projects <ArrowRight size={15}/></button></div>}
        </div>
      </section>
      <section id="journey" className="section-pad gradient-section"><GradientAtmosphere theme={theme} paused={scenePaused} variant="cut"/><div className="wrap"><motion.div {...reveal} className="section-heading"><div><div className="eyebrow"><span className="section-no">03 /</span> THE JOURNEY</div><h2>Experience &<br/><em>milestones.</em></h2></div>{mainInterests.length > 0 && <p><strong>Main interests</strong><br/>{mainInterests.join(' · ')}</p>}</motion.div><Journey projects={content.projects} milestones={content.milestones} onOpen={openProject}/></div></section>
      <section id="experience" className="experience-section section-pad gradient-section"><GradientAtmosphere theme={theme} paused={scenePaused} variant="cool"/><div className="wrap"><motion.div {...reveal} className="section-heading"><div><div className="eyebrow"><span className="section-no">04 /</span> EXPERIENCE</div><h2>Experience.</h2></div><p>Engineering roles in collegiate<br/>motorsports and rocketry.</p></motion.div><div className="experience-groups">{content.experience.map(group=><ExperienceGroup key={group.id} group={group}/>)}</div></div></section>
      <section id="resume" className="resume-section gradient-section" style={sections.paper}><GradientAtmosphere theme={theme} paused={scenePaused} variant="silver"/><div className="wrap resume-inner"><motion.div {...reveal} className="resume-icon"><FileText size={34} strokeWidth={1.3}/></motion.div><div><span className="eyebrow">DOCUMENTS</span><h3>Résumé</h3><p>{content.resumeUrl?'Education, engineering experience, and selected projects.':'A place for your résumé. Add your PDF when you’re ready.'}</p></div>{content.resumeUrl?<a className="button outline" href={content.resumeUrl} target="_blank" rel="noreferrer">View résumé <ArrowUpRight size={18}/></a>:<span className="resume-empty">[Résumé PDF]</span>}</div></section>
      <section id="certifications" className="certifications gradient-section" style={sections.paper}>
        <GradientAtmosphere theme={theme} paused={scenePaused} variant="silver"/>
        <div className="wrap">
          <div className="certification-heading">
            <div className="eyebrow"><span className="section-no">05 /</span> CERTIFICATIONS</div>
            <h2>Credentials</h2>
          </div>
          <div className="certification-list">
            {content.certifications.map(c => (
              <motion.div {...reveal} className="certification-row" key={c.name}>
                <BadgeCheck size={24} strokeWidth={1.2} aria-hidden="true"/>
                <div>
                  <h3>{c.name}</h3>
                  <p>{c.issuer}</p>
                  {c.credentialId && <p>Credential ID {c.credentialId}</p>}
                </div>
                <span className="mono">{c.date}</span>
                {c.verificationUrl && (
                  <a href={c.verificationUrl} target="_blank" rel="noreferrer" className="text-button" aria-label={`Verify credential for ${c.name}`}>
                    Verify credential <ArrowUpRight size={15} aria-hidden="true"/>
                  </a>
                )}
              </motion.div>
            ))}
          </div>
        </div>
      </section>
      <section id="learning" className="learning-section gradient-section">
        <GradientAtmosphere theme={theme} paused={scenePaused} variant="cut"/>
        <div className="wrap">
          <div className="section-heading">
            <div>
              <div className="eyebrow"><span className="section-no">06 /</span> LANGUAGES & EDUCATION</div>
              <h2>Languages &<br/><em>coursework.</em></h2>
            </div>
          </div>
          <div className="learning-grid">
            <motion.div {...reveal} className="learning-panel">
              <h3><Languages size={19}/> Languages</h3>
              <div className="learning-labels mono"><span>LANGUAGE</span><span>PROFICIENCY / USAGE</span></div>
              {content.languages.map((language, index) => (
                <div className="language-entry" key={index}>
                  <span>{language.name || '[Language]'}</span>
                  <span>{language.proficiency || '[Your proficiency or usage]'}</span>
                </div>
              ))}
            </motion.div>
            <motion.div {...reveal} className="learning-panel">
              <h3><BookOpen size={19}/> Relevant coursework</h3>
              <div className="course-list">
                {content.coursework.map((course, index) => {
                  const CourseEntry = course.url ? 'a' : 'div';
                  const linkProps = course.url ? {
                    href: course.url,
                    target: '_blank',
                    rel: 'noreferrer',
                    'aria-label': `${course.code} ${course.title} in the UGA Bulletin`
                  } : {};
                  return (
                    <CourseEntry className="course-entry" key={index} {...linkProps}>
                      <span className="course-code mono">{course.code || '[CODE]'}</span>
                      <span className="course-title">{course.title || '[Course title]'}</span>
                      {course.status && <span className="course-status">{course.status}</span>}
                      {course.url && <ArrowUpRight size={15} aria-hidden="true"/>}
                    </CourseEntry>
                  );
                })}
              </div>
            </motion.div>
          </div>
        </div>
      </section>
      <section id="contact" className="contact gradient-section" style={sections.contact}>
        <GradientAtmosphere theme={theme} paused={scenePaused} variant="contact"/>
        <div className="wrap">
          <motion.div {...reveal} className="contact-content">
            <div className="eyebrow"><span className="section-no">07 /</span> CONTACT</div>
            <div className="contact-heading"><h2><em>Contact.</em></h2></div>
            <div className="contact-bottom">
              <div className="contact-email-list">
                {contactEmails.length ? contactEmails.map(email => (
                  <a className="contact-email" href={`mailto:${email}`} key={email}>
                    {email}<ArrowUpRight aria-hidden="true"/>
                  </a>
                )) : <span className="contact-placeholder">[Your email address] <ArrowUpRight size={21}/></span>}
              </div>
              <div className="socials">
                {content.linkedinUrl
                  ? <a href={content.linkedinUrl} target="_blank" rel="noreferrer">LinkedIn<ArrowUpRight size={15}/></a>
                  : <span aria-label="LinkedIn link placeholder">LinkedIn<Plus size={13}/></span>}
                {content.githubUrl && <a href={content.githubUrl} target="_blank" rel="noreferrer">GitHub<ArrowUpRight size={15}/></a>}
              </div>
            </div>
          </motion.div>
        </div>
      </section>
    </main><footer><div className="wrap footer-inner"><span className="footer-brand">{content.name} / Portfolio</span><a href="#home" className="mono">BACK TO TOP ↑</a></div></footer>
    </div>
    <AnimatePresence>{selected&&<ProjectDialog project={selected} close={closeProject} onOpen={openProject} returnFocus={projectTrigger.current} projects={dialogProjects}/>}</AnimatePresence>
    </div>
  </MotionConfig>;
}

createRoot(document.getElementById('root')).render(<IntroGate><App/></IntroGate>);
