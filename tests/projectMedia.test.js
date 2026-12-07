import test from 'node:test';
import assert from 'node:assert/strict';
import { projectCoverImages, projectDocuments } from '../src/projectMedia.js';

test('cover collages use distinct gallery images and preserve an authored selection', () => {
  const project = { image: '/cover.jpg', images: [{ src: '/a.jpg', caption: 'A' }, { src: '/b.jpg' }, { src: '/c.jpg' }], coverImages: ['/b.jpg', '/b.jpg', '/missing.jpg', '/a.jpg', '/cover.jpg', '/c.jpg'] };
  assert.deepEqual(projectCoverImages(project).map(image => image.src), ['/b.jpg', '/a.jpg', '/cover.jpg']);
  assert.equal(projectCoverImages(project)[1].caption, 'A');
  assert.deepEqual(projectCoverImages({ ...project, coverImages: ['/missing.jpg'] }).map(image => image.src), ['/cover.jpg', '/a.jpg', '/b.jpg']);
  assert.deepEqual(projectCoverImages({}), []);
});

test('document media reject active URLs, incomplete previews, and duplicate identifiers', () => {
  const valid = { id: 'slides', title: 'Conference slides', kind: 'slides', url: '/slides.pdf', pages: ['/slide-1.webp', '/slide-2.webp'], textUrl: '/text.json' };
  const result = projectDocuments({ documents: [null, valid, { ...valid }, { ...valid, id: 'script', url: 'javascript:alert(1)' }, { ...valid, id: 'html', url: '/slides.html' }, { ...valid, id: 'empty', pages: ['data:text/html,bad'] }, { ...valid, id: 'paper', kind: 'paper', textUrl: 'javascript:bad' }] });
  assert.equal(result.length, 2);
  assert.deepEqual(result[0].pages, valid.pages);
  assert.equal(result[0].textUrl, '/text.json');
  assert.equal(result[1].kind, 'paper');
  assert.equal(result[1].textUrl, '');
});

test('cover-only crops preserve the full gallery source and reject unsafe URLs', () => {
  const project = {
    images: [
      { src: '/full.webp', coverSrc: ' /crop.webp ' },
      { src: '/other.webp', coverSrc: 'javascript:alert(1)' }
    ]
  };
  const [cropped, other] = projectCoverImages(project);
  assert.equal(cropped.src, '/full.webp');
  assert.equal(cropped.coverSrc, '/crop.webp');
  assert.equal(other.src, '/other.webp');
  assert.equal(other.coverSrc, undefined);
});
