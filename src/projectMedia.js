import { gallerySource, projectImages } from './projectGallery.js';

export function projectCoverImages(project) {
  const images = projectImages(project);
  const bySource = new Map(images.map(image => [image.src, image]));
  const requested = Array.isArray(project.coverImages) ? project.coverImages : [];
  const selected = [...new Set(requested.map(gallerySource))].map(src => bySource.get(src)).filter(Boolean);
  return (selected.length ? selected : images).slice(0, 3).map(({ coverSrc, ...image }) => {
    const crop = gallerySource(coverSrc);
    return crop ? { ...image, coverSrc: crop } : image;
  });
}

export function projectDocuments(project) {
  const ids = new Set();
  return (Array.isArray(project.documents) ? project.documents : []).flatMap((entry, index) => {
    if (!entry || typeof entry !== 'object') return [];
    const url = gallerySource(entry.url);
    const pages = (Array.isArray(entry.pages) ? entry.pages : []).map(gallerySource).filter(Boolean);
    if (!url || !new URL(url, 'https://portfolio.invalid').pathname.toLowerCase().endsWith('.pdf') || !pages.length) return [];
    const id = String(entry.id || `document-${index}`).replace(/[^a-z0-9_-]/gi, '-');
    if (ids.has(id)) return [];
    ids.add(id);
    return [{ id, url, pages, textUrl: gallerySource(entry.textUrl), title: String(entry.title || 'Document'), kind: entry.kind === 'slides' ? 'slides' : 'paper' }];
  });
}
