import React, { useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { Check, ChevronDown } from 'lucide-react';
import './projectSort.css';

const options = [
  { value: 'groups', label: 'Project groups' },
  { value: 'newest', label: 'Newest first' },
  { value: 'oldest', label: 'Oldest first' }
];

export default function ProjectSort({ value, onChange }) {
  const selectedIndex = Math.max(0, options.findIndex(option => option.value === value));
  const selected = options[selectedIndex];
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(selectedIndex);
  const [placement, setPlacement] = useState({ side: 'below', height: 224 });
  const root = useRef(null);
  const trigger = useRef(null);
  const list = useRef(null);
  const typeahead = useRef({ text: '', time: 0 });
  const reduced = useReducedMotion();
  const id = useId();
  const listId = `project-sort-${id}`;
  const labelId = `project-sort-label-${id}`;

  const close = (restoreFocus = false) => {
    setOpen(false);
    if (restoreFocus) trigger.current?.focus();
  };
  const show = index => {
    setActive(index);
    setOpen(true);
  };
  const choose = index => {
    onChange(options[index].value);
    close(true);
  };

  useLayoutEffect(() => {
    if (!open) return;
    const position = () => {
      const bounds = trigger.current?.getBoundingClientRect();
      if (!bounds) return;
      const below = window.innerHeight - bounds.bottom;
      const above = bounds.top;
      const side = below < 180 && above > below ? 'above' : 'below';
      setPlacement({ side, height: Math.min(224, Math.max(44, (side === 'above' ? above : below) - 16)) });
    };
    position();
    list.current?.focus({ preventScroll: true });
    window.addEventListener('resize', position);
    window.addEventListener('scroll', position, true);
    return () => {
      window.removeEventListener('resize', position);
      window.removeEventListener('scroll', position, true);
    };
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const outside = event => { if (!root.current?.contains(event.target)) close(); };
    document.addEventListener('pointerdown', outside, true);
    return () => document.removeEventListener('pointerdown', outside, true);
  }, [open]);

  useEffect(() => {
    if (open) list.current?.children[active]?.scrollIntoView({ block: 'nearest', behavior: 'instant' });
  }, [active, open]);

  const listKeys = event => {
    if (event.key === 'Tab') { close(); return; }
    if (event.key === 'Escape') { event.preventDefault(); event.stopPropagation(); close(true); return; }
    if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); choose(active); return; }
    if (event.key === 'ArrowDown') { event.preventDefault(); setActive(index => Math.min(options.length - 1, index + 1)); return; }
    if (event.key === 'ArrowUp') { event.preventDefault(); setActive(index => Math.max(0, index - 1)); return; }
    if (event.key === 'Home' || event.key === 'End') { event.preventDefault(); setActive(event.key === 'Home' ? 0 : options.length - 1); return; }
    if (event.key.length === 1 && !event.ctrlKey && !event.metaKey && !event.altKey) {
      const now = Date.now();
      const text = now - typeahead.current.time > 650 ? event.key : typeahead.current.text + event.key;
      typeahead.current = { text: text.toLowerCase(), time: now };
      const index = options.findIndex(option => option.label.toLowerCase().startsWith(typeahead.current.text));
      if (index >= 0) { event.preventDefault(); setActive(index); }
    }
  };

  return <div ref={root} className={`project-sort custom-project-sort ${open ? 'is-open' : ''}`} onBlur={event => { if (!event.currentTarget.contains(event.relatedTarget)) close(); }}>
    <span id={labelId} className="custom-sort-label">Sort by</span>
    <div className="custom-sort-control">
      <button ref={trigger} type="button" className="custom-sort-trigger" aria-label={`Sort projects: ${selected.label}`} aria-haspopup="listbox" aria-controls={open ? listId : undefined} aria-expanded={open} onClick={() => open ? close() : show(selectedIndex)} onKeyDown={event => {
        if (event.key === 'ArrowDown' || event.key === 'ArrowUp' || event.key === 'Home' || event.key === 'End') {
          event.preventDefault();
          show(event.key === 'Home' ? 0 : event.key === 'End' ? options.length - 1 : selectedIndex);
        } else if (event.key === 'Escape' && open) { event.preventDefault(); close(true); }
      }}><span>{selected.label}</span><ChevronDown size={16} aria-hidden="true" className={open ? 'is-open' : ''}/></button>
      <AnimatePresence initial={false}>
        {open && <motion.ul ref={list} id={listId} className={`custom-sort-menu opens-${placement.side}`} role="listbox" aria-labelledby={labelId} aria-activedescendant={`${listId}-option-${active}`} tabIndex={-1} style={{ maxHeight: placement.height }} initial={{ opacity: 0, y: reduced ? 0 : placement.side === 'above' ? 4 : -4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: reduced ? 0 : placement.side === 'above' ? 3 : -3 }} transition={{ duration: .15, ease: 'easeOut' }} onKeyDown={listKeys}>
          {options.map((option, index) => <li key={option.value} id={`${listId}-option-${index}`} role="option" aria-selected={value === option.value} className={active === index ? 'is-active' : ''} onPointerMove={event => { if (event.pointerType !== 'touch') setActive(index); }} onPointerDown={event => event.preventDefault()} onClick={() => choose(index)}><span>{option.label}</span>{value === option.value && <Check size={15} aria-hidden="true"/>}</li>)}
        </motion.ul>}
      </AnimatePresence>
    </div>
  </div>;
}
