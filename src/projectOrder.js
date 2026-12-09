import { projectDate, projectPeriod } from './projectDates.js';

// An explicit project date wins, followed by the valid span and legacy year.
export function projectDateKeys(project, period = projectPeriod(project)) {
  const startSortKey = period.start?.sortKey || '';
  const sortKey = projectDate(project.date)?.sortKey || period.end?.endKey || startSortKey || projectDate(project.year)?.sortKey || '';
  return { sortKey, startSortKey };
}

export function compareDatedEntries(a, b, oldestFirst = false) {
  // Undated entries stay last. A later start breaks ties on the displayed date.
  if (!a.sortKey || !b.sortKey) return a.sortKey ? -1 : b.sortKey ? 1 : 0;
  const difference = a.sortKey.localeCompare(b.sortKey)
    || (a.startSortKey || '').localeCompare(b.startSortKey || '');
  return oldestFirst ? difference : -difference;
}

export function latestProject(projects) {
  const dated = projects.filter(project => project.title?.trim())
    .map(project => ({ project, ...projectDateKeys(project) }));
  return dated.reduce((latest, entry) =>
    !latest || compareDatedEntries(entry, latest) < 0 ? entry : latest, null)?.project ?? null;
}
