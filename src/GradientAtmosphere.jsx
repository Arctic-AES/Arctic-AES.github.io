import React, { useRef } from 'react';
import useSceneActivity from './useSceneActivity';
import { gradientProfiles } from './palette';
import './gradientAtmosphere.css';

export default function GradientAtmosphere({ paused = false, variant = 'cool', theme = 'night' }) {
  const ref=useRef(null);
  const running=useSceneActivity(ref,paused);
  const alpha=gradientProfiles[theme]?.[variant] || gradientProfiles.night.cool;
  return <div ref={ref} className={`gradient-atmosphere atmosphere-${variant}`} style={{'--orb-alpha-one':alpha[0],'--orb-alpha-two':alpha[1]}} data-running={running} aria-hidden="true"><span className="atmosphere-orb orb-one"/><span className="atmosphere-orb orb-two"/></div>;
}
