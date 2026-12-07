import test from 'node:test';
import assert from 'node:assert/strict';
import { filterProjectSearch, projectResultSummary } from '../src/projectSearch.js';

const projects = [
  { id:'rocket', title:'Rafikí Injector', summary:'Mixing study', disciplines:['Propulsion','Thermal'], tools:'Ansys Fluent', contribution:'Mesh refinement', tags:['CFD','Fluid systems'] },
  { id:'arm', title:'Robotic arm', summary:'Static payload torque', discipline:'Robotics', tools:'MATLAB', tags:['CAD'] },
  { id:'code', title:'Thermal solver', parentId:'rocket', disciplines:['Software','Thermal'], tools:'Python', contribution:'Validation', tags:['Scientific computing'] },
  { id:'blank', title:' ', summary:'Mixing study', disciplines:['Propulsion'], tools:'Ansys Fluent' }
];
const ids = entries => entries.map(entry=>entry.id);

test('project search matches normalized tokens across real project fields and excludes untitled slots', () => {
  assert.deepEqual(ids(filterProjectSearch(projects,'RAFIKI fluent')), ['rocket']);
  assert.deepEqual(ids(filterProjectSearch(projects,'fluid systems')), ['rocket']);
  assert.deepEqual(ids(filterProjectSearch(projects,'refinement CFD')), ['rocket']);
  assert.deepEqual(ids(filterProjectSearch(projects,'robotics cad')), ['arm']);
  assert.deepEqual(ids(filterProjectSearch(projects,'software validation')), ['code']);
  assert.deepEqual(ids(filterProjectSearch(projects,'mixing')), ['rocket']);
  assert.deepEqual(ids(filterProjectSearch(projects,'Fluent Python')), []);
});

test('empty searches preserve order, slots, and source identity; searches compose with an existing subset', () => {
  assert.equal(filterProjectSearch(projects,' \t '),projects);
  const before=JSON.stringify(projects);
  const subset=[projects[2],projects[0]];
  assert.deepEqual(ids(filterProjectSearch(subset,'thermal')), ['code','rocket']);
  assert.equal(JSON.stringify(projects),before);
});

test('results distinguish authored projects from empty slots', () => {
  assert.equal(projectResultSummary(projects,projects),'3 projects of 3 · 1 unfilled slot');
  assert.equal(projectResultSummary(projects,[projects[0]]),'1 project of 3');
  assert.equal(projectResultSummary(projects,[]),'0 projects of 3');
  assert.equal(projectResultSummary([projects[3]],[projects[3]]),'1 project slot');
  assert.equal(projectResultSummary([projects[3]],[]),'No matching projects');
});
