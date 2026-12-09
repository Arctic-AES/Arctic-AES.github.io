import test from 'node:test';
import assert from 'node:assert/strict';
import { projectDate, projectPeriod } from '../src/projectDates.js';
import { latestProject } from '../src/projectOrder.js';
import { projectDisciplines, primaryDiscipline, projectParent, childrenOf, selectProjects, groupProjectFolders } from '../src/projectStructure.js';
import { initialContent } from '../src/content.js';
import { buildJourney } from '../src/journeyData.js';
import { createConnectionState } from '../src/connectionPhysics.js';

const ids = projects => projects.map(project => project.id);

test('completed and ongoing spans retain explicit dates without inventing an end', () => {
  const completed = projectPeriod({ startDate: '2026-01', endDate: '2026-05' });
  assert.equal(completed.start.label, 'Jan 2026');
  assert.equal(completed.end.label, 'May 2026');
  assert.equal(completed.ongoing, false);
  const ongoing = projectPeriod({ startDate: '2026-01', endDate: '2026-05', ongoing: true });
  assert.equal(ongoing.start.label, 'Jan 2026');
  assert.equal(ongoing.end, null);
  assert.equal(ongoing.ongoing, true);
  assert.equal(projectPeriod({ startDate: '2026-01' }).end, null);
  assert.equal(projectPeriod({ timeframe: 'Existing handwritten range' }).legacy, 'Existing handwritten range');
});

test('calendar boundaries reject invalid dates and preserve partial-date precision', () => {
  assert.equal(projectDate('2024-02-29').label, 'Feb 29, 2024');
  assert.equal(projectDate('2000-02-29').label, 'Feb 29, 2000');
  for (const invalid of ['2026-02-29', '1900-02-29', '2026-04-31', '2026-13', '2026-00', 'not a date', '']) {
    assert.equal(projectDate(invalid), null, invalid);
  }
  assert.equal(projectDate('2026').label, '2026');
  assert.equal(projectDate(' 2026-05 ').dateTime, '2026-05');
  // An end year represents that whole year, so May-to-2026 is a valid partial span.
  assert.equal(projectPeriod({ startDate: '2026-05', endDate: '2026' }).end.label, '2026');
  assert.equal(projectPeriod({ startDate: '2026-08', endDate: '2026-05' }).end, null);
});

test('featured work honors an explicit date and ignores blank template slots', () => {
  const earlier = { id: 'earlier', title: 'Earlier project', startDate: '2025-01', endDate: '2025-12' };
  const recent = { id: 'recent', title: 'Recent project', startDate: '2026-01', endDate: '2026-05' };
  assert.equal(latestProject([earlier, recent]), recent);
  const explicitlyFeatured = { ...earlier, date: '2027' };
  assert.equal(latestProject([explicitlyFeatured, recent]), explicitlyFeatured);
  assert.equal(latestProject([{ title: '  ', date: '9999' }, recent]), recent);
  const blankSlots = [{ id: 'blank', title: '', summary: '', date: '9999', startDate: '', endDate: '' }];
  assert.equal(latestProject(blankSlots), null);
});

test('a later start breaks same-date ties in the work list, featured project and journey', () => {
  const intake = { id: 'intake', title: 'Intake', date: '2026-11', startDate: '2026-10' };
  const nosecone = { id: 'nosecone', title: 'Nosecone', startDate: '2026-11' };
  const engine = { id: 'engine', title: 'Engine', startDate: '2026-11' };
  const projects = [intake, nosecone, engine];
  assert.deepEqual(ids(selectProjects(projects, { sort: 'newest' })), ['nosecone', 'engine', 'intake']);
  assert.deepEqual(ids(selectProjects(projects, { sort: 'oldest' })), ['intake', 'nosecone', 'engine']);
  assert.equal(latestProject(projects), nosecone);
  const { items, links } = buildJourney(projects);
  const expected = ['project:nosecone', 'project:engine', 'project:intake'];
  assert.deepEqual(ids(items), expected);
  const intakeFirst = [items[2], items[0], items[1]];
  assert.deepEqual(ids(createConnectionState(intakeFirst, links).nodes), expected);
});

test('group order places a parent before descendants even when source cards are interleaved', () => {
  const parent = { id: 'parent', disciplines: ['Robotics'] };
  const child = { id: 'child', parentId: 'parent', disciplines: ['Software'] };
  const grandchild = { id: 'grandchild', parentId: 'child', disciplines: ['Avionics'] };
  const unrelated = { id: 'other', disciplines: ['Thermal'] };
  const projects = [grandchild, child, unrelated, parent];
  assert.deepEqual(ids(selectProjects(projects)), ['other', 'parent', 'child', 'grandchild']);
  assert.deepEqual(childrenOf(parent, projects), [child]);
  assert.equal(projectParent(child, projects), parent);
});

test('software filtering keeps a standalone subproject and its parent context', () => {
  const software = selectProjects(initialContent.projects, { discipline: 'Software', scope: 'sub' });
  assert.ok(software.length > 0);
  for (const project of software) {
    const parent = projectParent(project, initialContent.projects);
    assert.ok(parent);
    assert.ok(projectDisciplines(project).includes('Software'));
    assert.equal(primaryDiscipline(parent), 'Robotics');
    assert.ok(!software.includes(parent));
  }
});

test('scope and discipline filters intersect while multiple categories match independently', () => {
  const main = { id: 'main', disciplines: ['Structures', 'Thermal'] };
  const child = { id: 'child', parentId: 'main', disciplines: ['Thermal', 'Software'] };
  const other = { id: 'other', discipline: 'Propulsion' };
  const projects = [main, child, other];
  assert.deepEqual(ids(selectProjects(projects, { discipline: 'Thermal', scope: 'main' })), ['main']);
  assert.deepEqual(ids(selectProjects(projects, { discipline: 'Thermal', scope: 'sub' })), ['child']);
  assert.deepEqual(ids(selectProjects(projects, { discipline: 'Structures', scope: 'sub' })), []);
  assert.deepEqual(ids(selectProjects(projects, { discipline: 'Thermal' })), ['main', 'child']);
  assert.deepEqual(projectDisciplines({ disciplines: [' Thermal ', '', null, 'Thermal'], discipline: 'Legacy' }), ['Thermal']);
  assert.deepEqual(projectDisciplines({ disciplines: [], discipline: 'Legacy' }), ['Legacy']);
});

test('date sorts preserve equal-date order and keep undated projects last in both directions', () => {
  const projects = [
    { id: 'blank-a' },
    { id: 'same-a', endDate: '2026-05' },
    { id: 'older', endDate: '2025-12' },
    { id: 'same-b', endDate: '2026-05' },
    { id: 'override', date: '2027', endDate: '2024-01' },
    { id: 'blank-b' }
  ];
  assert.deepEqual(ids(selectProjects(projects, { sort: 'newest' })), ['override', 'same-a', 'same-b', 'older', 'blank-a', 'blank-b']);
  assert.deepEqual(ids(selectProjects(projects, { sort: 'oldest' })), ['older', 'same-a', 'same-b', 'override', 'blank-a', 'blank-b']);
});

test('invalid parent references and cycles never lose or endlessly repeat projects', () => {
  const projects = [
    { id: 'a', parentId: 'b' },
    { id: 'b', parentId: 'a' },
    { id: 'child', parentId: 'a' },
    { id: 'orphan', parentId: 'missing' },
    { id: 'self', parentId: 'self' }
  ];
  assert.equal(projectParent(projects[3], projects), null);
  assert.equal(projectParent(projects[4], projects), null);
  const result = selectProjects(projects);
  assert.equal(result.length, projects.length);
  assert.equal(new Set(result).size, projects.length);
  assert.deepEqual(ids(selectProjects(projects, { scope: 'main' })), ['orphan', 'self']);
  assert.deepEqual(ids(selectProjects(projects, { scope: 'sub' })), ['a', 'b', 'child']);
});


test('all-project folder covers keep matching descendants behind their own parent', () => {
  const all = selectProjects(initialContent.projects, {scope:'all'});
  const groups = groupProjectFolders(all, initialContent.projects);
  assert.deepEqual(ids(groups.map(group=>group.project)), ids(all.filter(project=>project.id!=='07')));
  assert.equal(groups.find(group=>group.project.id==='05').childrenProjects[0].id,'07');
  assert.ok(!groups.some(group=>group.project.id==='07'));
  const software=selectProjects(initialContent.projects,{discipline:'Software',scope:'all'});
  const filtered=groupProjectFolders(software,initialContent.projects);
  assert.equal(filtered.length,1);
  assert.equal(filtered[0].project.id,'05');
  assert.deepEqual(filtered[0].childrenProjects.map(p=>p.id),['07']);
  assert.equal(selectProjects(initialContent.projects,{scope:'sub'}).length,1);
});

test('discipline filters rank named projects most to least, count each tag once, and keep All work first', async () => {
  const { rankedWorkDisciplines } = await import('../src/projectStructure.js');
  const projects = [
    { id: 'a', title: 'Injector', disciplines: ['Propulsion', 'Thermal', 'Thermal'] },
    { id: 'b', title: 'Mixing model', parentId: 'a', disciplines: ['Software', 'Propulsion'] },
    { id: 'c', title: 'Arm', disciplines: ['Robotics'] },
    { id: 'd', title: 'Solver', disciplines: ['Software'] },
    { id: 'e', title: 'Legacy', discipline: 'Propulsion' },
    { id: 'blank-a', title: '', disciplines: ['Robotics'] },
    { id: 'blank-b', title: '  ', disciplines: ['Robotics'] },
    { id: 'blank-c', disciplines: ['Robotics'] }
  ];
  const configured = ['All work', 'Robotics', 'Propulsion', 'Thermal', 'Software', 'Avionics'];
  assert.deepEqual(rankedWorkDisciplines(projects, configured), ['All work', 'Propulsion', 'Software', 'Robotics', 'Thermal', 'Avionics']);
  assert.deepEqual(rankedWorkDisciplines([], ['Robotics', 'Propulsion']), ['All work', 'Robotics', 'Propulsion']);
  assert.deepEqual(rankedWorkDisciplines([{ title: 'Controls', disciplines: ['Controls'] }], ['Robotics']), ['All work', 'Controls', 'Robotics']);
  assert.equal(projects[0].id, 'a');
  assert.equal(configured[0], 'All work');
});

test('project-specific tags deduplicate labels and combine with discipline and level filters', async () => {
  const { projectTags } = await import('../src/projectStructure.js');
  const projects = [
    { id: 'a', title: 'Valve assembly', disciplines: ['Propulsion'], tags: ['CAD', 'Fluid systems', 'CAD', ' '] },
    { id: 'b', title: 'Flow solver', parentId: 'a', disciplines: ['Software'], tags: ['Fluid systems', 'Python', 'New method'] },
    { id: 'blank', title: ' ', tags: ['CAD', 'Unpublished method'] }
  ];
  assert.deepEqual(projectTags({ tags: [null, 42, ' CAD ', 'CAD'] }), ['CAD']);
  assert.deepEqual(ids(selectProjects(projects, { tag: 'Fluid systems' })), ['a', 'b']);
  assert.deepEqual(ids(selectProjects(projects, { tag: 'Fluid systems', discipline: 'Software' })), ['b']);
  assert.deepEqual(ids(selectProjects(projects, { tag: 'CAD', scope: 'sub' })), []);
  assert.deepEqual(ids(selectProjects(projects, { tag: 'CAD' })), ['a']);
  assert.deepEqual(ids(selectProjects(projects, { tag: 'FEA' })), []);
});
