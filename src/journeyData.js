import { projectDate, projectPeriod } from './projectDates.js';
import { primaryDiscipline, projectDisciplines, projectParent } from './projectStructure.js';

const text = value => typeof value === 'string' ? value.trim() : '';

// Timeline order and graph relationships share the same source data. Only explicit
// references become links; proximity, dates, and disciplines do not invent edges.
export function buildJourney(projects = [], milestones = []) {
  const projectItems = projects.map(project => {
    const parent = projectParent(project, projects);
    const period = projectPeriod(project);
    const start = period.start?.label || '[Start date]';
    const end = period.ongoing ? 'Present' : period.end?.label || '[End date]';
    return {
      id: `project:${project.id}`,
      kind: 'project',
      projectLevel: parent ? 'subproject' : 'main',
      disciplines: projectDisciplines(project),
      parentTitle: parent ? text(parent.title) || `[${primaryDiscipline(parent)} project]` : '',
      title: text(project.title) || `[${primaryDiscipline(project)} project]`,
      dateLabel: period.legacy || `From ${start} to ${end}`,
      sortKey: projectDate(project.date)?.sortKey || period.end?.endKey || period.start?.sortKey || projectDate(project.year)?.sortKey || '',
      description: text(project.summary),
      source: project
    };
  });
  const milestoneItems = milestones.map(milestone => {
    const date = projectDate(milestone.date) || projectDate(milestone.year);
    const linked = projects.find(project => project.id === text(milestone.projectId));
    const ownDisciplines = projectDisciplines(milestone);
    return {
      id: `milestone:${milestone.id}`,
      kind: 'milestone',
      disciplines: ownDisciplines.length ? ownDisciplines : projectDisciplines(linked),
      title: text(milestone.title) || '[Project or milestone]',
      dateLabel: date?.label || '[Date]',
      sortKey: date?.sortKey || '',
      description: text(milestone.description),
      source: milestone
    };
  });
  const items = [...projectItems, ...milestoneItems]
    .map((item, index) => ({ item, index }))
    .sort((a, b) => {
      if (!a.item.sortKey || !b.item.sortKey) {
        return a.item.sortKey ? -1 : b.item.sortKey ? 1 : a.index - b.index;
      }
      return (a.item.sortKey > b.item.sortKey ? -1 : a.item.sortKey < b.item.sortKey ? 1 : 0) || a.index - b.index;
    })
    .map(({ item }) => item);

  const links = [];
  for (const project of projects) {
    const parent = projectParent(project, projects);
    if (parent) links.push({ source: `project:${parent.id}`, target: `project:${project.id}`, type: 'subproject', discipline: primaryDiscipline(project), disciplines: projectDisciplines(project) });
    // A new main project can explicitly trace its origins to another main project.
    if (!parent && Array.isArray(project.derivedFrom)) {
      const seen = new Set();
      for (const relation of project.derivedFrom) {
        if (!relation || !['continuation', 'inspiration'].includes(relation.type)) continue;
        const origin = projects.find(candidate => candidate.id === text(relation.projectId));
        if (!origin || origin === project || projectParent(origin, projects)) continue;
        const key = `${origin.id}:${relation.type}`;
        if (seen.has(key)) continue;
        seen.add(key);
        links.push({ source: `project:${origin.id}`, target: `project:${project.id}`, type: relation.type });
      }
    }
  }
  for (const milestone of milestones) {
    const projectId = text(milestone.projectId);
    const project = projectId && projects.find(candidate => candidate.id === projectId);
    if (project) links.push({ source: `project:${project.id}`, target: `milestone:${milestone.id}`, type: 'milestone' });
  }
  return { items, links };
}

export function journeyTypeLabel(item) {
  return item.kind === 'milestone' ? 'Milestone' : item.projectLevel === 'subproject' ? 'Subproject' : 'Main project';
}
