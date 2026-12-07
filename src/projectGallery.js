export function gallerySource(value) {
  if (typeof value !== 'string') return '';
  const source = value.trim();
  if (!source || source.startsWith('//') || source.includes('\\') || /[\u0000-\u001f\u007f]/.test(source)) return '';
  try {
    const url = new URL(source, 'https://portfolio.invalid/');
    return ['https:', 'http:'].includes(url.protocol) && !url.username && !url.password ? source : '';
  } catch { return ''; }
}

export function projectImages(project) {
  const entries = [];
  if (gallerySource(project.image)) entries.push({ src: gallerySource(project.image), alt: project.imageAlt || '' });
  (Array.isArray(project.images) ? project.images : []).forEach(entry => {
    const image = typeof entry === 'string' ? { src: entry } : entry;
    if (image && gallerySource(image.src)) entries.push({ ...image, src: gallerySource(image.src) });
  });
  const unique = new Map();
  entries.forEach(image => {
    const previous = unique.get(image.src);
    unique.set(image.src, previous ? { ...previous, ...image, alt: image.alt || previous.alt } : image);
  });
  return [...unique.values()].map((image, index) => ({ ...image, alt: image.alt || `${project.title || 'Project'}, image ${index + 1}` }));
}
