import React, { useEffect, useId, useRef } from 'react';
import { useIsPresent } from 'motion/react';
import { pointerLight } from './pointerLight';
import useSceneActivity from './useSceneActivity';
import './orbitalDrawing.css';

export default function OrbitalDrawing({ paused = false }) {
  const ref = useRef(null);
  const running = useSceneActivity(ref, paused);
  const present = useIsPresent();
  const id = useId().replace(/:/g, '');
  useEffect(() => {
    if (!running) return;
    const host = ref.current, section = host.closest('section');
    let frame = 0, x = 0, y = 0, targetX = 0, targetY = 0, last = 0;
    const draw = time => {
      frame = 0;
      const dt = last ? Math.min((time-last)/1000, .05) : .016;
      last = time;
      const ease = 1-Math.exp(-dt*4);
      x += (targetX-x)*ease; y += (targetY-y)*ease;
      host.style.setProperty('--orbit-x', `${x.toFixed(2)}px`);
      host.style.setProperty('--orbit-y', `${y.toFixed(2)}px`);
      if (Math.abs(targetX-x)+Math.abs(targetY-y)>.02) frame=requestAnimationFrame(draw);
      else last=0;
    };
    const wake = () => { if(!frame) frame=requestAnimationFrame(draw); };
    const pointer = event => {
      if(event.pointerType!=='mouse') return;
      const p=pointerLight(section.getBoundingClientRect(),event.clientX,event.clientY);
      targetX=(p.x-50)*.15; targetY=(p.y-50)*.09; wake();
    };
    const leave=()=>{targetX=targetY=0;wake();};
    section.addEventListener('pointermove',pointer,{passive:true}); section.addEventListener('pointerleave',leave);
    return()=>{cancelAnimationFrame(frame);section.removeEventListener('pointermove',pointer);section.removeEventListener('pointerleave',leave);};
  }, [running]);
  return <div ref={ref} className={`orbital-drawing ${present?'':'orbit-departing'}`} data-running={running} aria-hidden="true">
    <svg className="orbit-field" viewBox="0 0 1200 800" preserveAspectRatio="xMidYMid slice">
      <defs>
        <linearGradient id={`${id}-silver`} x1="0" y1="0" x2="1" y2="1"><stop stopColor="currentColor" stopOpacity=".12"/><stop offset=".45" stopColor="currentColor" stopOpacity=".7"/><stop offset="1" stopColor="currentColor" stopOpacity=".16"/></linearGradient>
        <linearGradient id={`${id}-reading`}><stop stopColor="white" stopOpacity=".08"/><stop offset=".45" stopColor="white" stopOpacity=".2"/><stop offset=".78" stopColor="white"/><stop offset="1" stopColor="white" stopOpacity=".4"/></linearGradient>
        <mask id={`${id}-mask`}><rect width="1200" height="800" fill={`url(#${id}-reading)`}/></mask>
      </defs>
      <g mask={`url(#${id}-mask)`} fill="none" stroke={`url(#${id}-silver)`}>
        <g className="orbit-plane" transform="rotate(-24 770 365)"><g className="orbit-turn orbit-turn-one"><ellipse cx="770" cy="365" rx="410" ry="190" strokeWidth="1.15" strokeDasharray="590 75 270 85"/><ellipse cx="770" cy="365" rx="422" ry="198" strokeWidth=".6" strokeDasharray="2 16"/><circle cx="1180" cy="365" r="3" fill="currentColor" stroke="none"/><circle cx="360" cy="365" r="5" strokeWidth="1"/></g></g>
        <g className="orbit-plane" transform="rotate(37 770 365)"><g className="orbit-turn orbit-turn-two"><ellipse cx="770" cy="365" rx="285" ry="330" strokeWidth=".8" strokeDasharray="750 100 330 80"/><circle cx="770" cy="35" r="3" fill="currentColor" stroke="none"/></g></g>
        <path d="M1020 580h42m-21-21v42M500 170h22m-11-11v22" strokeWidth=".8"/>
      </g>
    </svg>
    <svg className="glass-crescent" viewBox="0 0 440 300" fill="none">
      <defs><linearGradient id={`${id}-glass`} x1="20" y1="270" x2="420" y2="50" gradientUnits="userSpaceOnUse"><stop stopColor="currentColor" stopOpacity="0"/><stop offset=".28" stopColor="currentColor" stopOpacity=".08"/><stop offset=".54" stopColor="currentColor" stopOpacity=".5"/><stop offset=".7" stopColor="currentColor" stopOpacity=".12"/><stop offset="1" stopColor="currentColor" stopOpacity="0"/></linearGradient></defs>
      <path d="M40 280C130 100 360 28 470 95" stroke={`url(#${id}-glass)`} strokeWidth="18"/>
      <path className="glass-rim" d="M40 271C130 91 360 19 470 86" stroke={`url(#${id}-glass)`} strokeWidth="1.2"/>
      <path d="M40 289C130 109 360 37 470 104" stroke={`url(#${id}-glass)`} strokeWidth=".7"/>
    </svg>
  </div>;
}
