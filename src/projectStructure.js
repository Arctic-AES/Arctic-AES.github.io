import { projectDate, projectPeriod } from './projectDates.js';

// Multiple categories are canonical; a legacy single category still works.
export function projectDisciplines(project) {
  const categories = Array.isArray(project?.disciplines)
    ? [...new Set(project.disciplines.filter(value => typeof value === 'string').map(value => value.trim()).filter(Boolean))]
    : [];
  if (categories.length) return categories;
  const legacy = typeof project?.discipline === 'string' ? project.discipline.trim() : '';
  return legacy ? [legacy] : [];
}

export function primaryDiscipline(project) {
  return projectDisciplines(project)[0] || 'Project';
}

export function projectTags(project) {
  return Array.isArray(project?.tags) ? [...new Set(project.tags.filter(tag => typeof tag === 'string').map(tag => tag.trim()).filter(Boolean))] : [];
}

// A named project counts in each of its disciplines, including subprojects.
export function rankedWorkDisciplines(projects, configured = []) {
  const categories = [...new Set([...configured, ...projects.flatMap(projectDisciplines)]
    .filter(value => typeof value === 'string').map(value => value.trim()).filter(value => value && value !== 'All work'))];
  const counts = new Map(categories.map(category => [category, 0]));
  projects.forEach(project => {
    if (typeof project.title !== 'string' || !project.title.trim()) return;
    projectDisciplines(project).forEach(category => counts.set(category, (counts.get(category) || 0) + 1));
  });
  return ['All work', ...categories.map((category, index) => ({ category, index }))
    .sort((a, b) => counts.get(b.category) - counts.get(a.category) || a.index - b.index)
    .map(item => item.category)];
}

export function projectParent(project, projects) {
  const parentId = typeof project?.parentId === 'string' ? project.parentId.trim() : '';
  if (!parentId || parentId === project?.id) return null;
  return projects.find(candidate => candidate !== project && candidate.id === parentId) || null;
}

export function childrenOf(project, projects) {
  return projects.filter(candidate => projectParent(candidate, projects) === project);
}

function dateKey(project) {
  const period = projectPeriod(project);
  return projectDate(project.date)?.sortKey || period.end?.endKey || period.start?.sortKey || projectDate(project.year)?.sortKey || '';
}

export function selectProjects(projects, { discipline = 'All work', scope = 'all', sort = 'groups', tag = '' } = {}) {
  const matches = project => {
    const subproject = Boolean(projectParent(project, projects));
    return (discipline === 'All work' || projectDisciplines(project).includes(discipline))
      && (!tag || (typeof project.title === 'string' && project.title.trim() && projectTags(project).includes(tag)))
      && (scope !== 'main' || !subproject)
      && (scope !== 'sub' || subproject);
  };

  if (sort === 'newest' || sort === 'oldest') {
    return projects.map((project, index) => ({ project, index, key: dateKey(project) }))
      .filter(({ project }) => matches(project))
      .sort((a, b) => {
        // Empty dates remain last in either direction; equal dates keep editorial order.
        if (!a.key || !b.key) return a.key ? -1 : b.key ? 1 : a.index - b.index;
        const difference = a.key < b.key ? -1 : a.key > b.key ? 1 : 0;
        return (sort === 'newest' ? -difference : difference) || a.index - b.index;
      })
      .map(({ project }) => project);
  }

  const children = new Map(projects.map(project => [project, []]));
  const roots = [];
  for (const project of projects) {
    const parent = projectParent(project, projects);
    if (parent) children.get(parent).push(project);
    else roots.push(project);
  }
  const visited = new Set(), ordered = [];
  const visit = project => {
    if (visited.has(project)) return;
    visited.add(project);
    if (matches(project)) ordered.push(project);
    children.get(project).forEach(visit);
  };
  roots.forEach(visit);
  // Invalid cycles have no root: keep them visible once, without endless recursion.
  projects.forEach(visit);
  return ordered;
}

// Covers stay top-level while matching descendants remain independently selectable.
export function groupProjectFolders(visible, projects) {
  const rootOf = project => {
    let current=project; const seen=new Set();
    while(current && !seen.has(current.id)) {
      seen.add(current.id); const parent=projectParent(current,projects);
      if(!parent) return current;
      current=parent;
    }
    return project;
  };
  const roots=new Map();
  visible.forEach(project=>{const root=rootOf(project);if(!roots.has(root.id))roots.set(root.id,root);});
  const matches=new Set(visible.map(project=>project.id));
  return [...roots.values()].map(project=>({project,childrenProjects:projects.filter(candidate=>candidate!==project && rootOf(candidate)===project && (matches.has(project.id)||matches.has(candidate.id)))}));
}
