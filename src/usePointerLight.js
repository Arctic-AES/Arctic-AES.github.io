import { useEffect, useRef } from 'react';
import { useReducedMotion } from 'motion/react';
import { pointerLight } from './pointerLight';

export default function usePointerLight() {
  const ref = useRef(null);
  const frame = useRef(0);
  const latest = useRef(null);
  const reduced = useReducedMotion();
  useEffect(() => () => cancelAnimationFrame(frame.current), []);
  const onPointerMove = event => {
    if (reduced || event.pointerType !== 'mouse') return;
    latest.current = [event.clientX, event.clientY];
    if (frame.current) return;
    frame.current = requestAnimationFrame(() => {
      frame.current = 0;
      const card = ref.current;
      if (!card || !latest.current) return;
      const media = card.querySelector('.card-image,.featured-image') || card;
      const value = pointerLight(media.getBoundingClientRect(), ...latest.current);
      card.style.setProperty('--light-x', `${value.x}%`);
      card.style.setProperty('--light-y', `${value.y}%`);
      card.style.setProperty('--light-angle', `${value.angle}deg`);
      card.dataset.lit = 'true';
    });
  };
  const onPointerLeave = () => {
    cancelAnimationFrame(frame.current); frame.current = 0; latest.current = null;
    if (ref.current) ref.current.dataset.lit = 'false';
  };
  return { ref, onPointerMove, onPointerLeave };
}
