import React, { useEffect, useId, useRef, useState } from 'react';
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp, ArrowUpRight, Maximize2, Minus, Move, Pause, Play, Plus, RotateCcw, Search, X, Focus, Expand, Shrink } from 'lucide-react';
import { useReducedMotion } from 'motion/react';
import { createConnectionState, defaultConnectionCamera, NODE_HEIGHT, NODE_WIDTH, stepConnectionPhysics } from './connectionPhysics.js';
import useSceneActivity from './useSceneActivity';
import CategoryLabels from './CategoryLabels';
import { categoryStyle } from './categoryCues';
import { journeyTypeLabel } from './journeyData';
import { fitConnectionCamera, zoomCameraAt, zoomToSlider, sliderToZoom, wheelZoomFactor, interpolateCamera } from './connectionCamera.js';
import { findConnectionItems, connectionNeighborhood } from './connectionExplore.js';
import './connectionGraph.css';

const slug = value => String(value || 'other').toLowerCase().replace(/[^a-z0-9]+/g, '-');
const relationLabel = link => link.type === 'subproject' ? `Subproject · ${link.discipline || 'Other'}` : link.type === 'continuation' ? 'Main project · Continuation' : link.type === 'inspiration' ? 'Main project · Inspiration' : 'Milestone';
const selectedRelationLabel = (link, selected) => link.type === 'continuation' ? selected === link.source ? 'Continued in' : 'Continues' : link.type === 'inspiration' ? selected === link.source ? 'Inspired' : 'Inspired by' : link.type === 'subproject' && selected === link.target ? `Part of main project · ${link.discipline || 'Other'}` : relationLabel(link);

export default function ConnectionGraph({ items, links, onOpen }) {
  const simulation = useRef(null);
  if (!simulation.current) simulation.current = createConnectionState(items, links);
  const workspace = useRef(null), workspaceButton = useRef(null), finder = useRef(null), alive = useRef(true);
  const viewport = useRef(null), world = useRef(null), nodes = useRef(new Map()), paths = useRef(new Map());
  const frame = useRef(0), running = useRef(false), drag = useRef(null), moved = useRef(false), dimensions = useRef({ width: 800, height: 560 });
  const camera = useRef(defaultConnectionCamera(simulation.current.nodes));
  const measured = useRef(false), introPending = useRef(true), cameraFrame = useRef(0), cameraAnimating = useRef(false), pointerFocus = useRef(false);
  const cameraVisible = useRef(false);
  const previousWorkspaceMode = useRef({ fullscreen: false, expanded: false });
  const reduced = useReducedMotion();
  const [paused, setPaused] = useState(false);
  const [fullscreen, setFullscreen] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [finderQuery, setFinderQuery] = useState('');
  const [focusMode, setFocusMode] = useState(false);
  const [documentVisible,setDocumentVisible]=useState(()=>typeof document==='undefined'||!document.hidden);
  useEffect(()=>{const update=()=>setDocumentVisible(!document.hidden);document.addEventListener('visibilitychange',update);return()=>document.removeEventListener('visibilitychange',update);},[]);
  const sceneActive = useSceneActivity(viewport, false);
  const graphActive = (sceneActive || fullscreen) && documentVisible;
  cameraVisible.current = graphActive;
  const allowed = useRef(false);
  allowed.current = graphActive && !reduced && !paused;
  const [selected, setSelected] = useState(null);
  const [, setRevision] = useState(0);
  const [zoomValue, setZoomValue] = useState(camera.current.zoom);
  const zoomLabel = Math.round(zoomValue * 100);
  const [announcement, setAnnouncement] = useState('');
  const marker = `graph-arrow-${useId().replace(/[^a-zA-Z0-9_-]/g, '')}`;
  const selectedNode = simulation.current.byId.get(selected);
  const selectedLinks = simulation.current.edges.filter(link => link.source === selected || link.target === selected);
  const legend = [...new Map(simulation.current.edges.map(link => [relationLabel(link), link])).entries()];
  const neighborhood = connectionNeighborhood(selected, simulation.current.edges, simulation.current.byId.keys());
  const focusing = focusMode && Boolean(selectedNode);
  const finderResults = findConnectionItems(simulation.current.nodes.map(node => node.item), finderQuery);
  const workspaceExpanded = fullscreen || expanded;

  const paint = () => {
    for (const node of simulation.current.nodes) {
      const element = nodes.current.get(node.id);
      if (element) element.style.transform = `translate(${node.x - NODE_WIDTH / 2}px,${node.y - NODE_HEIGHT / 2}px)`;
    }
    simulation.current.edges.forEach((edge, index) => {
      const a = edge.sourceNode, b = edge.targetNode;
      const dx = b.x - a.x, dy = b.y - a.y;
      const trim = Math.min((NODE_WIDTH / 2 + 4) / (Math.abs(dx) || .001), (NODE_HEIGHT / 2 + 4) / (Math.abs(dy) || .001), .45);
      const x1 = a.x + dx * trim, y1 = a.y + dy * trim, x2 = b.x - dx * trim, y2 = b.y - dy * trim;
      paths.current.get(index)?.setAttribute('d', `M${x1},${y1} L${x2},${y2}`);
    });
    if (world.current) world.current.style.transform = `translate(${camera.current.x}px,${camera.current.y}px) scale(${camera.current.zoom})`;
  };

  const stop = () => { cancelAnimationFrame(frame.current); running.current = false; };
  const wake = () => {
    if (running.current || !allowed.current) { paint(); return; }
    running.current = true;
    let previous = 0, quiet = 0, ticks = 0;
    const tick = time => {
      if (!allowed.current) { running.current = false; return; }
      const dt = previous ? Math.min(2, (time - previous) / (1000 / 60)) : 1;
      previous = time;
      const energy = stepConnectionPhysics(simulation.current, dt);
      paint(); ticks++;
      quiet = energy < .025 && !drag.current ? quiet + 1 : 0;
      if (quiet > 20 || ticks > 1800 && !drag.current) { running.current = false; return; }
      frame.current = requestAnimationFrame(tick);
    };
    frame.current = requestAnimationFrame(tick);
  };

  const cancelCamera = () => { cancelAnimationFrame(cameraFrame.current); cameraAnimating.current = false; };
  const interruptCamera = () => { introPending.current = false; cancelCamera(); };
  const syncCamera = () => { setZoomValue(camera.current.zoom); paint(); };
  const animateCamera = (target, duration = 300) => {
    cancelCamera();
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || document.hidden) { camera.current = target; syncCamera(); return; }
    const from = { ...camera.current };
    cameraAnimating.current = true;
    let started;
    const tick = time => {
      if (started === undefined) started = time;
      const progress = Math.min(1, (time - started) / duration);
      camera.current = interpolateCamera(from, target, progress); syncCamera();
      if (progress < 1) cameraFrame.current = requestAnimationFrame(tick);
      else { cameraAnimating.current = false; camera.current = target; syncCamera(); }
    };
    cameraFrame.current = requestAnimationFrame(tick);
  };
  const intro = () => {
    if (!introPending.current || !measured.current) return;
    // useSceneActivity is false in reduced motion, so that case fits immediately.
    const noMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!cameraVisible.current && !noMotion) return;
    introPending.current = false;
    animateCamera(fitConnectionCamera(simulation.current.nodes, dimensions.current.width, dimensions.current.height), 650);
  };
  const reset = () => {
    interruptCamera(); stop(); drag.current = null;
    simulation.current = createConnectionState(items, links);
    setRevision(value => value + 1);
    setSelected(null); setFocusMode(false); setFinderQuery(''); setAnnouncement('Default overview restored. Newest items are at the top.');
    animateCamera(fitConnectionCamera(simulation.current.nodes, dimensions.current.width, dimensions.current.height));
  };
  const pan = (x, y) => { interruptCamera(); camera.current.x += x; camera.current.y += y; paint(); };
  const zoom = (factor, point = { x: dimensions.current.width / 2, y: dimensions.current.height / 2 }) => {
    interruptCamera();
    camera.current = zoomCameraAt(camera.current, camera.current.zoom * factor, point);
    syncCamera();
  };
  const fit = () => {
    interruptCamera();
    animateCamera(fitConnectionCamera(simulation.current.nodes, dimensions.current.width, dimensions.current.height));
  };
  const revealNode = node => {
    node = simulation.current.byId.get(node.id);
    if (!node) return;
    interruptCamera();
    const { width, height } = dimensions.current, current = camera.current;
    const readableZoom = Math.max(.12, Math.min(1, (width - 104) / NODE_WIDTH));
    if (current.zoom < readableZoom) { current.zoom = readableZoom; setZoomValue(readableZoom); }
    const left = current.x + (node.x - NODE_WIDTH / 2) * current.zoom, top = current.y + (node.y - NODE_HEIGHT / 2) * current.zoom;
    const right = left + NODE_WIDTH * current.zoom, bottom = top + NODE_HEIGHT * current.zoom;
    if (left < 24 || right > width - 80 || top < 24 || bottom > height - 84) {
      camera.current.x = (width - 56) / 2 - node.x * current.zoom; camera.current.y = (height - 60) / 2 - node.y * current.zoom; paint();
    }
    paint();
  };

  const selectFoundNode = item => {
    const node = simulation.current.byId.get(item.id);
    if (!node) return;
    setSelected(node.id); revealNode(node);
    nodes.current.get(node.id)?.focus({ preventScroll: true });
    setAnnouncement(`Selected ${item.title}.`);
  };
  const toggleWorkspace = async () => {
    interruptCamera();
    if (document.fullscreenElement === workspace.current) {
      try { await document.exitFullscreen(); } catch { setAnnouncement('Exit fullscreen with Escape, then try again.'); }
      return;
    }
    if (expanded) { setExpanded(false); workspaceButton.current?.focus({ preventScroll: true }); return; }
    if (workspace.current?.requestFullscreen && document.fullscreenEnabled !== false) {
      try {
        await workspace.current.requestFullscreen();
        if (!alive.current && document.fullscreenElement === workspace.current) await document.exitFullscreen();
        return;
      } catch { /* The in-page workspace remains available when fullscreen is denied. */ }
    }
    if (alive.current) { setExpanded(true); setAnnouncement('Expanded graph workspace opened. Press Escape to restore its size.'); }
  };
  const openSelectedProject = async project => {
    if (document.fullscreenElement === workspace.current) {
      try { await document.exitFullscreen(); }
      catch { setAnnouncement('Exit fullscreen with Escape, then open the project again.'); return; }
    }
    setExpanded(false);
    if (alive.current) onOpen(project);
  };
  useEffect(() => {
    alive.current = true;
    const element = workspace.current;
    let wasFullscreen = false;
    const changed = () => {
      const active = document.fullscreenElement === element;
      setFullscreen(active);
      if (wasFullscreen && !active) workspaceButton.current?.focus({ preventScroll: true });
      wasFullscreen = active;
    };
    const tabWithinWorkspace = event => {
      if (event.key !== 'Tab' || document.fullscreenElement !== element) return;
      const controls = [...element.querySelectorAll('button:not([disabled]), input:not([disabled]), a[href], [tabindex="0"]')].filter(control => control.getClientRects().length);
      const first = controls[0], last = controls[controls.length - 1];
      if (!first) return;
      if (!element.contains(document.activeElement)) { event.preventDefault(); first.focus(); }
      else if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
    };
    document.addEventListener('fullscreenchange', changed);
    document.addEventListener('keydown', tabWithinWorkspace);
    return () => {
      alive.current = false;
      document.removeEventListener('fullscreenchange', changed);
      document.removeEventListener('keydown', tabWithinWorkspace);
      if (document.fullscreenElement === element) document.exitFullscreen().catch(() => {});
    };
  }, []);
  useEffect(() => {
    if (!expanded) return;
    const escape = event => {
      if (event.key === 'Escape' && !event.defaultPrevented) {
        event.preventDefault(); setExpanded(false); workspaceButton.current?.focus({ preventScroll: true });
      }
    };
    document.addEventListener('keydown', escape);
    return () => document.removeEventListener('keydown', escape);
  }, [expanded]);
  useEffect(() => {
    const previous = previousWorkspaceMode.current;
    if (previous.fullscreen === fullscreen && previous.expanded === expanded) return;
    previousWorkspaceMode.current = { fullscreen, expanded };
    const frame = requestAnimationFrame(() => {
      const element = viewport.current;
      if (!element || !measured.current) return;
      interruptCamera();
      dimensions.current = { width: element.clientWidth, height: element.clientHeight };
      camera.current = fitConnectionCamera(simulation.current.nodes, dimensions.current.width, dimensions.current.height);
      syncCamera();
    });
    return () => cancelAnimationFrame(frame);
  }, [fullscreen, expanded]);

  useEffect(() => {
    const element = viewport.current;
    const observer = new ResizeObserver(([entry]) => {
      const width = entry.contentRect.width, height = entry.contentRect.height;
      const previousWidth = dimensions.current.width;
      dimensions.current = { width, height };
      if (!measured.current) { camera.current = defaultConnectionCamera(simulation.current.nodes, width); measured.current = true; setZoomValue(camera.current.zoom); }
      else { const fitting = cameraAnimating.current; cancelCamera(); if (fitting) { camera.current = fitConnectionCamera(simulation.current.nodes, width, height); setZoomValue(camera.current.zoom); } else camera.current.x += (width - previousWidth) / 2; }
      paint(); intro();
    });
    observer.observe(element); paint();
    return () => { observer.disconnect(); stop(); cancelCamera(); };
  }, []);
  useEffect(() => {
    if (!graphActive || reduced || paused) stop(); else wake();
    if ((!graphActive || reduced) && cameraAnimating.current) { cancelCamera(); camera.current = fitConnectionCamera(simulation.current.nodes, dimensions.current.width, dimensions.current.height); syncCamera(); }
    intro();
  }, [graphActive, reduced, paused]);
  useEffect(() => {
    const element = viewport.current;
    const wheel = event => {
      if (event.target.closest?.('.graph-camera-controls,.graph-zoom-rail,input,select,textarea')) return;
      event.preventDefault();
      const bounds = element.getBoundingClientRect();
      zoom(wheelZoomFactor(event.deltaY, event.deltaMode, bounds.height), { x: event.clientX - bounds.left - element.clientLeft, y: event.clientY - bounds.top - element.clientTop });
    };
    element.addEventListener('wheel', wheel, { passive: false });
    return () => element.removeEventListener('wheel', wheel);
  }, []);

  const begin = (event, node) => {
    if (event.button !== 0 || drag.current) return;
    if (node) {
      node = simulation.current.byId.get(node.id);
      if (!node) return;
    }
    interruptCamera();
    event.preventDefault(); event.stopPropagation();
    pointerFocus.current = true;
    event.currentTarget.focus({ preventScroll: true });
    pointerFocus.current = false;
    event.currentTarget.setPointerCapture(event.pointerId);
    moved.current = false;
    drag.current = { id: event.pointerId, node, clientX: event.clientX, clientY: event.clientY, startX: event.clientX, startY: event.clientY };
    if (node) { node.pinned = true; node.vx = 0; node.vy = 0; }
  };
  const move = event => {
    const current = drag.current;
    if (!current || current.id !== event.pointerId) return;
    const dx = event.clientX - current.clientX, dy = event.clientY - current.clientY;
    if (Math.hypot(event.clientX - current.startX, event.clientY - current.startY) > 4) moved.current = true;
    current.clientX = event.clientX; current.clientY = event.clientY;
    if (current.node) {
      current.node.x += dx / camera.current.zoom; current.node.y += dy / camera.current.zoom;
      current.node.vx = allowed.current ? Math.max(-16, Math.min(16, dx / camera.current.zoom)) : 0;
      current.node.vy = allowed.current ? Math.max(-16, Math.min(16, dy / camera.current.zoom)) : 0;
      if (allowed.current) wake(); else paint();
    } else pan(dx, dy);
  };
  const end = event => {
    const current = drag.current;
    if (!current || current.id !== event.pointerId) return;
    if (current.node) { current.node.pinned = false; current.node.vx = 0; current.node.vy = 0; }
    drag.current = null;
    if (event.currentTarget.hasPointerCapture(event.pointerId)) event.currentTarget.releasePointerCapture(event.pointerId);
    if (current.node && allowed.current) wake();
  };
  const keyboardMove = (event, node) => {
    if (!event.shiftKey || !['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(event.key)) return;
    node = simulation.current.byId.get(node.id);
    if (!node) return;
    event.preventDefault(); event.stopPropagation();
    const delta = 32 / camera.current.zoom;
    node.x += event.key === 'ArrowLeft' ? -delta : event.key === 'ArrowRight' ? delta : 0;
    node.y += event.key === 'ArrowUp' ? -delta : event.key === 'ArrowDown' ? delta : 0;
    node.vx = 0; node.vy = 0; setSelected(node.id); revealNode(node);
    setAnnouncement(`${node.item.title} moved.`);
    if (allowed.current) wake(); else paint();
  };

  return <div ref={workspace} className={`connection-graph ${fullscreen ? 'is-fullscreen' : ''} ${expanded ? 'is-expanded' : ''}`}>

    <div className="graph-viewport" ref={viewport} role="region" aria-label="Free-space project connections" aria-describedby="graph-instructions" tabIndex={0} onPointerDown={event => { if (!event.target.closest('button,input,label')) begin(event, null); }} onPointerMove={move} onPointerUp={end} onPointerCancel={end} onLostPointerCapture={event => { if (drag.current?.id === event.pointerId) end(event); }} onKeyDown={event => {
      if (event.target !== event.currentTarget || event.ctrlKey || event.metaKey || event.altKey) return;
      const direction = { ArrowLeft: [70, 0], ArrowRight: [-70, 0], ArrowUp: [0, 70], ArrowDown: [0, -70] }[event.key];
      if (direction) { event.preventDefault(); pan(...direction); }
      else if (event.key === '+' || event.key === '=') { event.preventDefault(); zoom(1.2); }
      else if (event.key === '-') { event.preventDefault(); zoom(1 / 1.2); }
      else if (event.key === 'Home') { event.preventDefault(); reset(); }
    }}>
      <div className="graph-coordinate-grid" aria-hidden="true"/>
      <div className="graph-world" ref={world}>
        <svg className="graph-links" width="1" height="1" aria-hidden="true"><defs><marker id={marker} viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" fill="context-stroke"/></marker></defs>{simulation.current.edges.map((link, index) => <path key={`${link.source}:${link.target}:${link.type}:${index}`} ref={element => { if (element) paths.current.set(index, element); else paths.current.delete(index); }} className={`graph-link relation-${link.type} discipline-${slug(link.discipline)} ${selected === link.source || selected === link.target ? 'is-active' : ''} ${focusing && !(neighborhood.has(link.source) && neighborhood.has(link.target)) ? 'is-context-dimmed' : ''}`} markerEnd={link.type === 'continuation' || link.type === 'inspiration' ? `url(#${marker})` : undefined}/>)}</svg>
        {simulation.current.nodes.map(node => <button type="button" key={node.id} ref={element => { if (element) nodes.current.set(node.id, element); else nodes.current.delete(node.id); }} className={`graph-node category-surface graph-node-${node.item.kind} ${selected === node.id ? 'is-selected' : ''} ${focusing && !neighborhood.has(node.id) ? 'is-context-dimmed' : ''}`} style={{ ...categoryStyle(node.item.disciplines), transform: `translate(${node.x - NODE_WIDTH / 2}px,${node.y - NODE_HEIGHT / 2}px)` }} aria-label={`${journeyTypeLabel(node.item)}: ${node.item.title}. ${(node.item.disciplines || []).join(', ')}. ${node.item.dateLabel}. Select for full details. Shift and arrow keys move this node.`} aria-pressed={selected === node.id} onPointerDown={event => begin(event, node)} onPointerMove={move} onPointerUp={end} onPointerCancel={end} onKeyDown={event => keyboardMove(event, node)} onFocus={() => { if (focusMode) setSelected(node.id); if (!pointerFocus.current) revealNode(node); }} onClick={event => { if (moved.current && event.detail !== 0) { moved.current = false; return; } setSelected(node.id); }}><span className="eyebrow">{journeyTypeLabel(node.item)}<Move size={12} aria-hidden="true"/></span><CategoryLabels disciplines={node.item.disciplines} compact/><strong>{node.item.title}</strong><span className="graph-node-date">{node.item.dateLabel}</span></button>)}
      </div>
      {!simulation.current.nodes.length && <p className="graph-empty">Project connections will appear here when projects are added.</p>}
      <div className="graph-camera-controls"><div className="graph-pan-controls" role="group" aria-label="Pan map"><button type="button" onClick={() => pan(0, 100)} aria-label="Pan map up"><ArrowUp size={16}/></button><button type="button" onClick={() => pan(100, 0)} aria-label="Pan map left"><ArrowLeft size={16}/></button><button type="button" onClick={() => pan(-100, 0)} aria-label="Pan map right"><ArrowRight size={16}/></button><button type="button" onClick={() => pan(0, -100)} aria-label="Pan map down"><ArrowDown size={16}/></button></div></div>
      <div className="graph-zoom-rail" role="group" aria-label="Zoom map"><button type="button" onClick={() => zoom(1.2)} aria-label="Zoom in"><Plus size={17}/></button><label className="graph-zoom-slider"><span className="sr-only">Connection map zoom</span><input type="range" min="0" max="100" step="0.1" value={zoomToSlider(zoomValue)} aria-valuetext={`${zoomLabel} percent`} onChange={event => { interruptCamera(); camera.current = zoomCameraAt(camera.current, sliderToZoom(Number(event.target.value)), { x: dimensions.current.width / 2, y: dimensions.current.height / 2 }); syncCamera(); }}/></label><button type="button" onClick={() => zoom(1 / 1.2)} aria-label="Zoom out"><Minus size={17}/></button><span className="graph-zoom-value" aria-label={`Zoom ${zoomLabel} percent`}>{zoomLabel}%</span></div>
    </div>
    <div className="graph-controls" role="group" aria-label="Connection map controls"><button ref={workspaceButton} type="button" onClick={toggleWorkspace} aria-pressed={workspaceExpanded}>{workspaceExpanded ? <Shrink size={15}/> : <Expand size={15}/>} {workspaceExpanded ? 'Exit expanded view' : 'Expand workspace'}</button><button type="button" disabled={!selectedNode} aria-pressed={focusing} onClick={() => { setFocusMode(value => !value); setAnnouncement(focusing ? 'All connections restored.' : `Emphasizing ${selectedNode?.item.title} and its direct connections.`); }}><Focus size={15}/>{focusing ? 'Show all connections' : 'Focus connections'}</button><button type="button" onClick={reset}><RotateCcw size={15}/>Reset view</button><button type="button" onClick={fit}><Maximize2 size={15}/>Fit all</button><button type="button" disabled={Boolean(reduced)} aria-pressed={paused} onClick={() => { setPaused(value => !value); stop(); }}><span aria-hidden="true">{paused || reduced ? <Play size={15}/> : <Pause size={15}/>}</span>{reduced ? 'Reduced motion' : paused ? 'Resume physics' : 'Pause physics'}</button></div>
    <div className="graph-finder">
      <form className="graph-finder-form" role="search" aria-label="Find graph nodes" onSubmit={event => { event.preventDefault(); if (finderResults[0]) selectFoundNode(finderResults[0]); }}>
        <label className="graph-finder-label"><span>Find a node</span><span className="graph-finder-input"><Search size={15} aria-hidden="true"/><input ref={finder} type="search" value={finderQuery} placeholder="Project, milestone, or category…" onChange={event => setFinderQuery(event.target.value)} onKeyDown={event => { if (event.key === 'Escape' && finderQuery) { event.preventDefault(); event.stopPropagation(); setFinderQuery(''); } }}/></span></label>
        <button type="submit" disabled={!finderResults.length}>Find</button>{finderQuery && <button type="button" aria-label="Clear node search" onClick={() => { setFinderQuery(''); finder.current?.focus(); }}><X size={15}/></button>}
      </form>
      {finderQuery.trim() && <><p className="graph-finder-count" role="status">{finderResults.length} matching {finderResults.length === 1 ? 'node' : 'nodes'}</p>{finderResults.length ? <ul className="graph-finder-results" aria-label="Matching graph nodes">{finderResults.map(item => <li key={item.id}><button type="button" onClick={() => selectFoundNode(item)}><span className="eyebrow">{journeyTypeLabel(item)}</span><strong>{item.title}</strong><span>{item.dateLabel}</span></button></li>)}</ul> : <p className="graph-finder-empty">Try a project name, category, or milestone title. The graph stays visible.</p>}</>}
    </div>
    {focusing && <p className="graph-focus-note" role="status">Emphasizing {selectedNode.item.title} and {Math.max(0, neighborhood.size - 1)} directly linked {neighborhood.size === 2 ? 'node' : 'nodes'}. Other nodes remain selectable.</p>}
    <p id="graph-instructions" className="graph-instructions">Scroll or use the right slider to zoom. Drag empty space to pan; drag a node to pull its linked projects. Newest items start at the top. Keyboard: arrows pan, + / − zoom, Home resets; Shift + arrows moves a focused node. Enter selects its details. Find a node below to jump to it. Focus connections emphasizes a selected neighborhood; Expand workspace provides more room. Returning from Timeline or refreshing restores the overview.</p>
    {legend.length > 0 && <ul className="graph-legend" aria-label="Connection types">{legend.map(([label, link]) => <li key={label}><span aria-hidden="true" className={`graph-legend-line relation-${link.type} discipline-${slug(link.discipline)}`}/>{label}</li>)}</ul>}
    <div className="connection-selection" aria-live="polite">{selectedNode ? <><span className="eyebrow">{journeyTypeLabel(selectedNode.item)}</span><CategoryLabels disciplines={selectedNode.item.disciplines}/>{selectedNode.item.parentTitle && <p className="connection-parent">Part of {selectedNode.item.parentTitle}</p>}<h3>{selectedNode.item.title}</h3><p>{selectedNode.item.dateLabel}</p>{selectedNode.item.description && <p>{selectedNode.item.description}</p>}{selectedLinks.length > 0 && <ul className="graph-selected-links">{selectedLinks.map((link, index) => <li key={index}><span>{selectedRelationLabel(link, selected)}</span><span>{simulation.current.byId.get(link.source === selected ? link.target : link.source)?.item.title}</span></li>)}</ul>}{selectedNode.item.kind === 'project' && <button type="button" className="text-button" onClick={() => openSelectedProject(selectedNode.item.source)}>Open project <ArrowUpRight size={16}/></button>}</> : <p>Select a project or milestone to see its full title and connections.</p>}</div>
    <span className="sr-only" role="status">{announcement}</span>
  </div>;
}
