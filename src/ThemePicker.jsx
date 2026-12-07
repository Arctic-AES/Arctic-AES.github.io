import React, { useRef } from 'react';
import { Check, Palette } from 'lucide-react';
import { colorPrimitives, ugaColors } from './palette.js';
import './themePicker.css';

const choices = [
  { id: 'uga', label: 'UGA', color: ugaColors['--uga-red'] },
  { id: 'night', label: 'Orbit', color: colorPrimitives['--citron-300'] }
];

export default function ThemePicker({ theme, onSelect }) {
  const trigger = useRef(null);
  const close = details => {
    details.open = false;
    trigger.current.focus();
  };
  return <details className="theme-picker"
    onBlur={event => {
      if (!event.currentTarget.contains(event.relatedTarget)) event.currentTarget.open = false;
    }}
    onKeyDown={event => {
      if (event.key === 'Escape' && event.currentTarget.open) {
        event.stopPropagation();
        close(event.currentTarget);
      }
    }}>
    <summary ref={trigger} className="theme-trigger" aria-label="Color theme">
      <Palette size={16} aria-hidden="true"/> Theme
    </summary>
    <div className="theme-options" role="group" aria-label="Choose a color theme">
      {choices.map(choice => {
        const selected = (theme === 'day' ? 'night' : theme) === choice.id;
        return <button key={choice.id} type="button" aria-pressed={selected}
          onClick={event => {
            onSelect(choice.id);
            close(event.currentTarget.closest('details'));
          }}>
          <span className="theme-swatch" style={{ backgroundColor: choice.color }} aria-hidden="true"/>
          {choice.label}
          {selected && <Check size={16} aria-hidden="true"/>}
        </button>;
      })}
    </div>
  </details>;
}
