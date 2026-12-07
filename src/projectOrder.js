import { projectDate, projectPeriod } from './projectDates.js';

// Titled projects are real entries; blank template slots never become featured work.
// Explicit feature date wins; otherwise use the valid project span, then legacy year.
export function latestProject(projects) {
  const key = project => {
    const period = projectPeriod(project);
    return projectDate(project.date)?.sortKey || period.end?.endKey || period.start?.sortKey || projectDate(project.year)?.sortKey || '';
  };
  return projects.filter(project => project.title?.trim()).reduce((latest, project) =>
    !latest || key(project) > key(latest) ? project : latest, null);
}
