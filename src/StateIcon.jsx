import React from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';

export default function StateIcon({ stateKey, children, size = 18 }) {
  const reducedMotion = Boolean(useReducedMotion());
  const hidden = reducedMotion ? { opacity: 0 } : { opacity: 0, scale: .25, filter: 'blur(4px)' };
  const visible = reducedMotion ? { opacity: 1 } : { opacity: 1, scale: 1, filter: 'blur(0px)' };
  const transition = reducedMotion ? { duration: .15, ease: 'linear' } : { type: 'spring', duration: .3, bounce: 0 };
  return <span className="state-icon" aria-hidden="true" style={{ display: 'inline-block', position: 'relative', width: size, height: size, minWidth: size, flexShrink: 0, verticalAlign: 'middle', lineHeight: 0 }}>
    <AnimatePresence initial={false} mode="sync">
      <motion.span key={stateKey} initial={hidden} animate={visible} exit={hidden} transition={transition} style={{ position: 'absolute', inset: 0, display: 'grid', placeItems: 'center', transformOrigin: '50% 50%' }}>{children}</motion.span>
    </AnimatePresence>
  </span>;
}
