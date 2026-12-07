import React from 'react';
import { categoryStyle } from './categoryCues.js';
import './categoryCues.css';

export default function CategoryLabels({ disciplines = [], compact = false }) {
  if (!disciplines.length) return null;
  const labels = compact ? disciplines.slice(0,1) : disciplines;
  return <span className={`category-labels ${compact ? 'is-compact' : ''}`}>{labels.map(label => <span className="category-label" key={label} style={categoryStyle([label])}><span className="category-dot" aria-hidden="true"/>{label}</span>)}{compact && disciplines.length > 1 && <span className="category-more"><span aria-hidden="true">+{disciplines.length-1}</span><span className="sr-only">Also {disciplines.slice(1).join(', ')}</span></span>}</span>;
}
