import React, { useState } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'motion/react';
import { ArrowUpRight, Plus, List, Network } from 'lucide-react';
import { buildJourney, journeyTypeLabel } from './journeyData';
import CategoryLabels from './CategoryLabels';
import { categoryStyle } from './categoryCues';
import './journey.css';
import ConnectionGraph from './ConnectionGraph';

export default function Journey({ projects, milestones, onOpen }) {
  const reduced=useReducedMotion();
  const [view,setView]=useState('timeline');
  const [expanded,setExpanded]=useState(null);
  const {items,links}=buildJourney(projects,milestones);
  return <div className="journey-browser">
    <div className="journey-views" role="group" aria-label="Project history view"><button aria-pressed={view==='timeline'} onClick={()=>setView('timeline')}><List size={16}/>Timeline</button><button aria-pressed={view==='connections'} onClick={()=>setView('connections')}><Network size={16}/>Connections</button></div>
    {view==='timeline' ? <ol className="journey-list">{items.map(item=><motion.li key={item.id} className="journey-event" initial={reduced?false:{opacity:0,y:10}} whileInView={{opacity:1,y:0}} viewport={{once:true,amount:.15}} transition={{duration:reduced?0:.45}}><div className="journey-date mono">{item.dateLabel}<span aria-hidden="true"/></div><div className="journey-event-body category-surface" style={categoryStyle(item.disciplines)}><div className="journey-type-header"><span className="eyebrow">{journeyTypeLabel(item)}</span><CategoryLabels disciplines={item.disciplines}/></div><button aria-label={item.kind==='project'?`Open timeline project ${item.title}`:undefined} aria-expanded={item.kind==='milestone'?expanded===item.id:undefined} onClick={()=>item.kind==='project'?onOpen(item.source):setExpanded(expanded===item.id?null:item.id)}><strong>{item.title}</strong>{item.kind==='project'?<ArrowUpRight size={20}/>:<Plus size={20}/>}</button>{item.kind==='milestone' && <AnimatePresence initial={false}>{expanded===item.id && <motion.div className="journey-detail" initial={{height:0,opacity:0}} animate={{height:'auto',opacity:1}} exit={{height:0,opacity:0}}><p>{item.description || '[Your milestone, contribution, and documented outcome.]'}</p>{projects.find(p=>p.id===item.source.projectId) && <button className="text-button" onClick={()=>onOpen(projects.find(p=>p.id===item.source.projectId))}>Open linked project <ArrowUpRight size={15}/></button>}</motion.div>}</AnimatePresence>}</div></motion.li>)}</ol> : <ConnectionGraph items={items} links={links} onOpen={onOpen}/>}
  </div>;
}
