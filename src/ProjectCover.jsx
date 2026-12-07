import OptimizedImage from './OptimizedImage';
import React from 'react';
import { projectCoverImages } from './projectMedia';
import './projectCover.css';

export default function ProjectCover({ project, featured = false, layout = 'grid', children }) {
  const images = projectCoverImages(project);
  if (!images.length) return children;
  return <div className={`project-cover cover-count-${images.length}`}>
    {images.map(image => <div className="project-cover-tile" key={image.src}>
      <OptimizedImage src={image.coverSrc || image.src} alt={image.alt} loading={featured ? 'eager' : 'lazy'} sizes={featured ? "(max-width: 760px) 70vw, 480px" : layout === 'list' ? "(max-width: 480px) 40vw, 220px" : "(max-width: 480px) 80vw, 35vw"} style={{ objectFit: !image.coverSrc && project.imageFit === 'contain' ? 'contain' : 'cover' }}/>
    </div>)}
  </div>;
}
