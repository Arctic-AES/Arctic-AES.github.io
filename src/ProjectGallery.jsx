import OptimizedImage from './OptimizedImage';
import React, { useState } from 'react';
import { ArrowUpRight, ChevronLeft, ChevronRight, Maximize2, Minimize2 } from 'lucide-react';
import { gallerySource, projectImages } from './projectGallery.js';
import { imageDelivery } from './imageDelivery.js';
import './projectGallery.css';

export default function ProjectGallery({ project }) {
  const images = projectImages(project);
  const [active, setActive] = useState(0);
  const [enlarged, setEnlarged] = useState(false);
  const [failed, setFailed] = useState('');
  const currentIndex = Math.min(active, images.length-1);
  const image = images[currentIndex];
  if (!image) return null;
  const displaySource = gallerySource(image.detailSrc) || image.src;
  const { width, height } = imageDelivery(displaySource);
  const imageSizes = enlarged ? '(max-width: 1280px) 100vw, 1280px' : '(max-width: 900px) 100vw, 900px';
  const imageStyle = width && height ? { '--gallery-aspect': width / height } : undefined;
  const select = index => { setActive(index); setFailed(''); };
  return <div className={`project-gallery ${enlarged ? 'is-enlarged' : ''}`} aria-label="Project image gallery" data-own-arrow-keys>
    <figure className="gallery-figure">
      {failed === displaySource ? <div className="gallery-image-error"><p>This image could not load.</p><button type="button" onClick={()=>setFailed('')}>Try again</button></div> :
        <OptimizedImage key={displaySource} className="gallery-main-image" style={imageStyle} loading="eager" sizes={imageSizes} src={displaySource} alt={image.alt} onError={()=>setFailed(displaySource)}/>}
      {(image.caption || image.description) && <figcaption>{image.caption && <strong>{image.caption}</strong>}{image.description && <p>{image.description}</p>}</figcaption>}
    </figure>
    <div className="gallery-toolbar">
      <div role="group" aria-label="Browse project images"><button type="button" disabled={currentIndex===0} aria-label="Previous project image" onClick={()=>select(currentIndex-1)}><ChevronLeft size={17}/></button><span className="mono" role="status">{currentIndex+1} / {images.length}</span><button type="button" disabled={currentIndex>=images.length-1} aria-label="Next project image" onClick={()=>select(currentIndex+1)}><ChevronRight size={17}/></button></div>
      <button type="button" aria-pressed={enlarged} onClick={()=>setEnlarged(value=>!value)}>{enlarged?<Minimize2 size={15}/>:<Maximize2 size={15}/>}<span>{enlarged?'Compact image':'Expand image'}</span></button>
      {displaySource!==image.src && <a href={displaySource} target="_blank" rel="noreferrer">Open enhanced<ArrowUpRight size={14}/></a>}
      <a href={image.src} target="_blank" rel="noreferrer">Open original<ArrowUpRight size={14}/></a>
    </div>
    {images.length>1 && <div className="gallery-thumbnails" role="group" aria-label="Choose project image">{images.map((item,index)=><button type="button" key={item.src} aria-pressed={index===currentIndex} aria-label={`Show image ${index+1}: ${item.alt}`} onClick={()=>select(index)} onKeyDown={event=>{
      let next=index;
      if(event.key==='ArrowRight')next=Math.min(images.length-1,index+1);
      else if(event.key==='ArrowLeft')next=Math.max(0,index-1);
      else if(event.key==='Home')next=0;
      else if(event.key==='End')next=images.length-1;
      else return;
      event.preventDefault(); select(next); event.currentTarget.parentElement.children[next]?.focus();
    }}><OptimizedImage src={gallerySource(item.detailSrc) || item.src} sizes="72px" alt="" loading="lazy"/><span>{index+1}</span></button>)}</div>}
  </div>;
}
