import React, { useEffect, useRef, useState } from 'react';
import './foregroundStars.css';

const stars = [
  [3,22,8,-2], [96,34,11,-7], [7,79,9,-5], [93,84,13,-9],
  [58,94,10,-4], [78,10,12,-8], [42,6,14,-1]
];

export default function ForegroundStars({ paused = false }) {
  const ref = useRef(null);
  const [visible, setVisible] = useState(false);
  const [hidden, setHidden] = useState(false);
  useEffect(() => {
    const host = ref.current.closest('section') || ref.current;
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting));
    const update = () => setHidden(document.hidden);
    observer.observe(host);
    document.addEventListener('visibilitychange', update);
    update();
    return () => { observer.disconnect(); document.removeEventListener('visibilitychange', update); };
  }, []);
  return <div ref={ref} className="foreground-stars" data-running={!paused && visible && !hidden} aria-hidden="true">
    {stars.map(([x,y,duration,delay],index)=><span className="foreground-star" key={index} style={{left:`${x}%`,top:`${y}%`,'--star-duration':`${duration}s`,'--star-delay':`${delay}s`}}/>)}
    <span className="foreground-meteor meteor-one"/>
    <span className="foreground-meteor meteor-two"/>
  </div>;
}
