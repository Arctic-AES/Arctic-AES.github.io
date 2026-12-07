import test from 'node:test';
import assert from 'node:assert/strict';
import { IDBFactory } from 'fake-indexeddb';
import { readProjectFiles, saveProjectFiles } from '../src/projectFileStore.js';
import { ALL_FILES, GENERAL_FILES, attachmentUrl, emptyWorkspace, fileSize, projectFileLibrary, removeFileGroup } from '../src/projectFiles.js';

test('arbitrary binary files survive storage reopen and remain isolated by project', async () => {
  const factory = new IDBFactory();
  const bytes = new Uint8Array([0, 255, 13, 10, 84, 0, 128]);
  const workspace = { groups: [{ id: 'run-1', name: 'Run 01', notes: 'Baseline mesh' }], files: [{ id: 'binary', name: 'solver.cas.h5', groupId: 'run-1', blob: new Blob([bytes]), size: bytes.length }] };
  await saveProjectFiles('propulsion', workspace, factory);
  await saveProjectFiles('thermal', { groups: [], files: [{ id: 'report', name: 'results.csv', groupId: GENERAL_FILES, blob: new Blob(['temperature\n42']) }] }, factory);
  const loaded = await readProjectFiles('propulsion', factory);
  assert.equal(loaded.groups[0].name, 'Run 01');
  assert.equal(loaded.groups[0].notes, 'Baseline mesh');
  assert.equal(loaded.files[0].name, 'solver.cas.h5');
  assert.deepEqual(new Uint8Array(await loaded.files[0].blob.arrayBuffer()), bytes);
  assert.equal((await readProjectFiles('thermal', factory)).files[0].name, 'results.csv');
  assert.deepEqual(await readProjectFiles('unrelated', factory), emptyWorkspace());
});

test('moving, renaming, removing a run and undoing retain the original file bytes', async () => {
  const factory = new IDBFactory();
  const original = { groups: [{ id: 'run-a', name: 'Run A' }, { id: 'run-b', name: 'Run B' }], files: [{ id: 'data', name: 'mesh.msh', groupId: 'run-a', blob: new Blob(['mesh bytes']) }] };
  const moved = { ...original, files: original.files.map(file => ({ ...file, name: 'refined-mesh.msh', groupId: 'run-b' })) };
  await saveProjectFiles('a', moved, factory);
  const removed = removeFileGroup(await readProjectFiles('a', factory), 'run-b');
  await saveProjectFiles('a', removed, factory);
  const loaded = await readProjectFiles('a', factory);
  assert.equal(loaded.files[0].groupId, GENERAL_FILES);
  assert.equal(loaded.files[0].name, 'refined-mesh.msh');
  assert.equal(await loaded.files[0].blob.text(), 'mesh bytes');
  assert.deepEqual(loaded.groups.map(group => group.id), ['run-a']);
  await saveProjectFiles('a', original, factory);
  assert.equal((await readProjectFiles('a', factory)).files[0].groupId, 'run-a');
  assert.equal(original.files[0].groupId, 'run-a', 'operations do not mutate an undo snapshot');
});

test('a failed write rolls back instead of replacing previously stored files', async () => {
  const factory = new IDBFactory();
  const original = { groups: [], files: [{ id: 'safe', name: 'report.pdf', groupId: GENERAL_FILES, blob: new Blob(['report']) }] };
  await saveProjectFiles('safe-project', original, factory);
  await assert.rejects(saveProjectFiles('safe-project', { groups: [], files: [{ invalid: () => {} }] }, factory));
  assert.equal((await readProjectFiles('safe-project', factory)).files[0].name, 'report.pdf');
  await assert.rejects(readProjectFiles('a', null), /unavailable/);
});

test('published runs and browser files coexist without grouping or ID collisions', () => {
  const project = { files: [{ name: 'Overview.pdf', url: '/files/overview.pdf', size: 0 }], fileGroups: [
    { id: 'base', name: 'Run 01', files: [{ name: 'result.csv', url: '/files/base.csv' }] },
    { id: 'refined', name: 'Run 02', files: [{ name: 'result.csv', url: 'https://example.org/refined.csv' }] }
  ] };
  const initial = projectFileLibrary(project);
  const run = initial.groups[0].id;
  const workspace = { groups: [{ id: 'local:run', name: 'Run 03' }], files: [
    { id: 'local:a', name: 'same-name.csv', groupId: run },
    { id: 'local:b', name: 'same-name.csv', groupId: 'deleted-group' }
  ] };
  const library = projectFileLibrary(project, workspace);
  assert.equal(library.groups.length, 3);
  assert.equal(library.files.length, 5);
  assert.equal(new Set(library.files.map(file => file.id)).size, 5);
  assert.equal(library.files.filter(file => file.groupId === run).length, 2);
  assert.equal(library.files.find(file => file.id === 'local:b').groupId, GENERAL_FILES);
  assert.equal(library.files[0].local, false);
  assert.equal(library.files[3].local, true);
  assert.notEqual(ALL_FILES, GENERAL_FILES);
  const reordered = projectFileLibrary({ ...project, fileGroups: [...project.fileGroups].reverse() });
  assert.equal(reordered.groups.find(group => group.name === 'Run 01').id, run);
  const duplicates = projectFileLibrary({ fileGroups: [{ id: 'same' }, { id: 'same' }] });
  assert.equal(new Set(duplicates.groups.map(group => group.id)).size, 2);
});

test('attachment URLs reject executable protocols while accepting downloadable file formats', () => {
  for (const value of ['javascript:alert(1)', 'data:text/html,<script>', '//external.test/file', '/\\external.test/file', 'file:///tmp/a', 'https://user:pass@example.org/file', 'https://example.org/\nfile']) assert.equal(attachmentUrl(value), undefined, value);
  assert.equal(attachmentUrl('/files/run-1/solver.cas.h5'), '/files/run-1/solver.cas.h5');
  assert.equal(attachmentUrl('https://example.org/a.zip?download=1'), 'https://example.org/a.zip?download=1');
  assert.equal(fileSize(0), '0 B');
  assert.equal(fileSize(2048), '2.0 KB');
});
