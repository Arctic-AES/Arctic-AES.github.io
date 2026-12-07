import { projectDisciplines, projectTags } from './projectStructure.js';

const normalize = value => typeof value === 'string'
  ? value.normalize('NFKD').replace(/\p{M}/gu, '').toLowerCase().trim()
  : '';

export const hasProjectTitle = project => Boolean(typeof project?.title === 'string' && project.title.trim());

export function filterProjectSearch(projects = [], query = '') {
  const words = normalize(query).split(/\s+/).filter(Boolean);
  if (!words.length) return projects;
  return projects.filter(project => {
    if (!hasProjectTitle(project)) return false;
    const text = [project.title, project.summary, project.tools, project.contribution,
      ...projectDisciplines(project), ...projectTags(project)]
      .map(normalize).filter(Boolean).join(' ');
    return words.every(word => text.includes(word));
  });
}

export function projectResultSummary(projects = [], results = []) {
  const total = projects.filter(hasProjectTitle).length;
  const matches = results.filter(hasProjectTitle).length;
  const slots = results.length - matches;
  const count = `${matches} ${matches === 1 ? 'project' : 'projects'}`;
  if (!total) return slots ? `${slots} ${slots === 1 ? 'project slot' : 'project slots'}` : 'No matching projects';
  return `${count} of ${total}${slots ? ` · ${slots} unfilled ${slots === 1 ? 'slot' : 'slots'}` : ''}`;
}
