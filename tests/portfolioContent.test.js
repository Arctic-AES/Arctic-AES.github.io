import test from 'node:test';
import assert from 'node:assert/strict';
import { initialContent, portfolioContent } from '../src/content.js';
import { hasProjectTitle, projectResultSummary } from '../src/projectSearch.js';
import { selectProjects, groupProjectFolders } from '../src/projectStructure.js';
import { buildJourney } from '../src/journeyData.js';
import { projectFromHash, projectHash, neighboringProjects } from '../src/projectLinks.js';

test('authored work remains available across views while template slots stay hidden', () => {
  const authored = initialContent.projects.filter(hasProjectTitle);
  const templates = initialContent.projects.filter(project => !hasProjectTitle(project));
  assert.ok(authored.length > 0);
  assert.ok(templates.length > 0);
  assert.deepEqual(portfolioContent.projects, authored);
  assert.equal(initialContent.projects.length, authored.length + templates.length);
  for (const sort of ['groups', 'newest', 'oldest']) {
    const work = selectProjects(portfolioContent.projects, { sort });
    assert.deepEqual(new Set(work), new Set(authored));
    assert.ok(groupProjectFolders(work, portfolioContent.projects).every(folder => hasProjectTitle(folder.project)));
  }
  assert.ok(!projectResultSummary(portfolioContent.projects, portfolioContent.projects).includes('slot'));
  for (const template of templates) {
    assert.equal(projectFromHash(portfolioContent.projects, projectHash(template.id)), null);
  }
  for (const project of authored) {
    assert.equal(projectFromHash(portfolioContent.projects, projectHash(project.id)), project);
    assert.equal(neighboringProjects(portfolioContent.projects, project.id).total, authored.length);
  }
});

test('timeline and connections contain authored entries and no dangling template links', () => {
  const journey = buildJourney(portfolioContent.projects, portfolioContent.milestones);
  const ids = new Set(journey.items.map(item => item.id));
  assert.deepEqual(portfolioContent.milestones, initialContent.milestones.filter(hasProjectTitle));
  assert.equal(journey.items.length, portfolioContent.projects.length + portfolioContent.milestones.length);
  assert.ok(journey.items.every(item => hasProjectTitle(item.source)));
  assert.ok(journey.links.every(link => ids.has(link.source) && ids.has(link.target)));
});
