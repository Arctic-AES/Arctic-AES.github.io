import React, { useState } from 'react';
import { ImagePlus } from 'lucide-react';
import OptimizedImage from './OptimizedImage';
import './introPortrait.css';

export default function IntroPortrait({ name, portrait, photos = [] }) {
  const [failed, setFailed] = useState([]);
  const entries = (Array.isArray(photos) ? photos : []).map(photo => typeof photo === 'string' ? { src: photo } : photo)
    .filter(photo => typeof photo?.src === 'string' && photo.src.trim());
  if (!entries.length && portrait) entries.push({ src: portrait, alt: `Portrait of ${name}` });
  const visible = entries.filter((photo, index, array) => array.findIndex(item => item.src === photo.src) === index && !failed.includes(photo.src)).slice(0, 3);
  return <div className={`intro-portrait ${visible.length > 1 ? 'is-collage' : ''}`}>
    {visible.length ? <div className="intro-photo-stack">{visible.map((photo, index) => <figure className={`intro-photo photo-${index}`} key={photo.src}><OptimizedImage src={photo.src} srcSet={photo.srcSet} sizes="(max-width: 560px) 310px, 330px" width={photo.width} height={photo.height} loading="eager" fetchPriority={index === 0 ? 'high' : 'auto'} alt={photo.alt || `${name}, photo ${index + 1}`} onError={() => setFailed(current => [...current, photo.src])}/></figure>)}</div> : <div className="intro-portrait-empty"><ImagePlus size={28} strokeWidth={1.2} aria-hidden="true"/><span>Portrait / collage</span><p>Your photos go here.</p></div>}
  </div>;
}
