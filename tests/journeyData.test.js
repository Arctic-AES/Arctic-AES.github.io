import test from 'node:test';
import assert from 'node:assert/strict';
import { buildJourney } from '../src/journeyData.js';

const ids = result => result.items.map(item => item.id);

test('projects and milestones run newest to oldest, with stable ties and undated entries last', () => {
  const projects = [
    { id: 'undated', disciplines: ['Robotics'] },
    { id: 'recent', title: 'Recent', endDate: '2026-05' },
    { id: 'earlier', title: 'Earlier', startDate: '2024-01' },
    { id: 'same-day', title: 'Equal', date: '2025-02-01' }
  ];
  const milestones = [
    { id: 'event', title: 'Event', date: '2025-02-01' },
    { id: 'blank' }
  ];
  const result = buildJourney(projects, milestones);
  assert.deepEqual(ids(result), ['project:recent', 'project:same-day', 'milestone:event', 'project:earlier', 'project:undated', 'milestone:blank']);
  assert.equal(result.items[0].source, projects[1]);
  assert.equal(result.items[2].source, milestones[0]);
});

test('project spans retain readable dates, Present, precision, and legacy values', () => {
  const result = buildJourney([
    { id: 'complete', startDate: '2026-01', endDate: '2026-05' },
    { id: 'ongoing', startDate: '2026-02', ongoing: true },
    { id: 'legacy', timeframe: 'Existing range' },
    { id: 'explicit', date: '2027', endDate: '2026-05' }
  ], [{ id: 'year', year: '2025' }, { id: 'invalid', date: '2026-02-29' }]);
  const byId = new Map(result.items.map(item => [item.id, item]));
  assert.equal(byId.get('project:complete').dateLabel, 'From Jan 2026 to May 2026');
  assert.equal(byId.get('project:ongoing').dateLabel, 'From Feb 2026 to Present');
  assert.equal(byId.get('project:legacy').dateLabel, 'Existing range');
  assert.equal(byId.get('project:explicit').sortKey, '2027-01-01');
  assert.equal(byId.get('milestone:year').dateLabel, '2025');
  assert.equal(byId.get('milestone:invalid').dateLabel, '[Date]');
});

test('links reflect only valid explicit parent and milestone references', () => {
  const projects = [
    { id: 'parent' },
    { id: 'child', parentId: 'parent' },
    { id: 'self', parentId: 'self' },
    { id: 'orphan', parentId: 'missing' },
    { id: 'unrelated', disciplines: ['Robotics'], year: '2026' }
  ];
  const result = buildJourney(projects, [
    { id: 'linked', projectId: 'parent' },
    { id: 'orphan', projectId: 'missing' },
    { id: 'unrelated', year: '2026' }
  ]);
  assert.deepEqual(result.links, [
    { source: 'project:parent', target: 'project:child', type: 'subproject', discipline: 'Project', disciplines: [] },
    { source: 'project:parent', target: 'milestone:linked', type: 'milestone' }
  ]);
  const nodes = new Set(ids(result));
  assert.ok(result.links.every(link => nodes.has(link.source) && nodes.has(link.target) && link.source !== link.target));
});

test('project and milestone IDs are namespaced even when their original IDs match', () => {
  const result = buildJourney([{ id: '01' }], [{ id: '01', projectId: '01' }]);
  assert.deepEqual(ids(result), ['project:01', 'milestone:01']);
  assert.equal(new Set(ids(result)).size, 2);
  assert.deepEqual(result.links, [{ source: 'project:01', target: 'milestone:01', type: 'milestone' }]);
});

test('blank template content remains unchanged and unfilled in source objects', () => {
  const initialContent = { projects: [{ id: 'blank-project', title: '', disciplines: ['Structures'], startDate: '', endDate: '', summary: '' }], milestones: [{ id: 'blank-milestone', title: '', date: '', description: '' }] };
  const before = JSON.stringify(initialContent);
  const result = buildJourney(initialContent.projects, initialContent.milestones);
  assert.equal(JSON.stringify(initialContent), before);
  assert.equal(result.items.length, initialContent.projects.length + initialContent.milestones.length);
  assert.ok(result.items.every(item => item.title.startsWith('[') && item.sortKey === '' && item.description === ''));
  assert.ok(result.items.every(item => item.source.title === ''));
  assert.ok(result.items.filter(item => item.kind === 'project').every(item => item.source.startDate === '' && item.source.endDate === ''));
});

test('subprojects carry discipline metadata and main-project origins use separate explicit link types', () => {
  const projects = [
    { id: 'base', title: 'Original project' },
    { id: 'software', parentId: 'base', disciplines: ['Software', 'Avionics'] },
    { id: 'next', derivedFrom: [{ projectId: 'base', type: 'continuation' }, { projectId: 'base', type: 'continuation' }] },
    { id: 'idea', derivedFrom: [{ projectId: 'base', type: 'inspiration' }] },
    { id: 'invalid', derivedFrom: [{ projectId: 'missing', type: 'continuation' }, { projectId: 'invalid', type: 'inspiration' }, { projectId: 'software', type: 'inspiration' }, { projectId: 'base', type: 'other' }] },
    { id: 'child', parentId: 'next', derivedFrom: [{ projectId: 'base', type: 'continuation' }] }
  ];
  const before = JSON.stringify(projects);
  const {links} = buildJourney(projects);
  assert.deepEqual(links.find(link => link.target === 'project:software'), { source: 'project:base', target: 'project:software', type: 'subproject', discipline: 'Software', disciplines: ['Software', 'Avionics'] });
  assert.equal(links.filter(link => link.type === 'continuation').length, 1);
  assert.equal(links.filter(link => link.type === 'inspiration').length, 1);
  assert.ok(!links.some(link => link.target === 'project:invalid'));
  assert.deepEqual(links.find(link => link.target === 'project:child').type, 'subproject');
  assert.equal(JSON.stringify(projects), before);
});

test('journey headers identify subprojects and milestones inherit only valid explicit category sources', async () => {
  const { journeyTypeLabel } = await import('../src/journeyData.js');
  const projects = [
    { id: 'main', title: 'Main', disciplines: ['Propulsion'] },
    { id: 'child', title: 'Control code', parentId: 'main', disciplines: ['Software', 'Avionics'] },
    { id: 'orphan', parentId: 'missing' }
  ];
  const milestones = [
    { id: 'release', projectId: 'child' },
    { id: 'explicit', projectId: 'child', disciplines: ['Thermal'] },
    { id: 'unlinked', projectId: 'missing' }
  ];
  const before = JSON.stringify({projects,milestones});
  const {items} = buildJourney(projects,milestones);
  const byId = new Map(items.map(item=>[item.id,item]));
  assert.equal(journeyTypeLabel(byId.get('project:main')), 'Main project');
  assert.equal(journeyTypeLabel(byId.get('project:child')), 'Subproject');
  assert.equal(byId.get('project:child').parentTitle, 'Main');
  assert.deepEqual(byId.get('project:child').disciplines, ['Software','Avionics']);
  assert.equal(journeyTypeLabel(byId.get('project:orphan')), 'Main project');
  assert.equal(journeyTypeLabel(byId.get('milestone:release')), 'Milestone');
  assert.deepEqual(byId.get('milestone:release').disciplines, ['Software','Avionics']);
  assert.deepEqual(byId.get('milestone:explicit').disciplines, ['Thermal']);
  assert.deepEqual(byId.get('milestone:unlinked').disciplines, []);
  assert.equal(JSON.stringify({projects,milestones}), before);
});
