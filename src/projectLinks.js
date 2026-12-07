export const projectHash = id => `#project/${encodeURIComponent(String(id))}`;

export function projectFromHash(projects, hash) {
  if (typeof hash !== 'string' || !hash.startsWith('#project/')) return null;
  try {
    const id = decodeURIComponent(hash.slice(9));
    return projects.find(project => project.id === id) || null;
  } catch { return null; }
}

export function neighboringProjects(projects, currentId) {
  const index = projects.findIndex(project => project.id === currentId);
  return { previous: index > 0 ? projects[index - 1] : null, next: index >= 0 ? projects[index + 1] || null : null, position: index + 1, total: projects.length };
}

export function projectUrl(base, id) {
  const url = new URL(base); url.search = ''; url.hash = projectHash(id); return url.href;
}
