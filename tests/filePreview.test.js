import test from 'node:test';
import assert from 'node:assert/strict';
import { filePreviewKind, readFilePreview, IMAGE_PREVIEW_LIMIT, TEXT_PREVIEW_LIMIT } from '../src/filePreview.js';

const local = (name, content, type = '') => ({ id:name, name, type, local:true, blob:new Blob([content],{type}) });

test('preview eligibility stays local and excludes active document formats', () => {
  assert.equal(filePreviewKind(local('results.csv','temperature\n42')), 'text');
  assert.equal(filePreviewKind(local('analysis.py','print(42)')), 'text');
  assert.equal(filePreviewKind({...local('results.csv','x'),local:false,url:'https://example.org/results.csv'}),null);
  for (const [name,type] of [['page.html','text/html'],['shape.svg','image/svg+xml'],['report.pdf','application/pdf'],['renamed.txt','text/html'],['renamed.png','image/svg+xml']]) assert.equal(filePreviewKind(local(name,'data',type)),null,name);
  assert.equal(filePreviewKind(local('solver.cas.h5','binary')),null);
});

test('raster previews require a recognized signature instead of trusting a renamed file', async () => {
  const png = new Uint8Array([137,80,78,71,13,10,26,10,0,0,0,0]);
  const file=local('plot.png',png,'image/png');
  const preview=await readFilePreview(file);
  assert.equal(preview.kind,'image');
  assert.equal(preview.blob.type,'image/png');
  assert.deepEqual(new Uint8Array(await preview.blob.arrayBuffer()),png);
  assert.equal(file.blob.size,png.length);
  await assert.rejects(readFilePreview(local('pretend.png','<svg onload="alert(1)"></svg>','image/png')),/not a recognized/);
  await assert.rejects(readFilePreview(local('large.png',new Uint8Array(IMAGE_PREVIEW_LIMIT+1),'image/png')),/20 MB preview limit/);
});

test('text previews preserve literal source and read only a bounded prefix without mutating originals', async () => {
  const source='<script>alert("literal source")</script>\nα & β\r\n';
  const original=local('source.txt',source,'text/plain');
  const preview=await readFilePreview(original);
  assert.equal(preview.text,source);
  assert.equal(preview.truncated,false);
  assert.equal(await original.blob.text(),source);
  const long=local('run.log','x'.repeat(TEXT_PREVIEW_LIMIT+500));
  const truncated=await readFilePreview(long);
  assert.equal(truncated.text.length,TEXT_PREVIEW_LIMIT);
  assert.equal(truncated.bytesRead,TEXT_PREVIEW_LIMIT);
  assert.equal(truncated.totalBytes,TEXT_PREVIEW_LIMIT+500);
  assert.equal(truncated.truncated,true);
  assert.equal(long.blob.size,TEXT_PREVIEW_LIMIT+500);
});

test('binary data disguised as text falls back to the original download', async () => {
  await assert.rejects(readFilePreview(local('result.dat',new Uint8Array([42,0,43]))),/binary data/);
  await assert.rejects(readFilePreview(local('run.log',new Uint8Array([1,2,3,4]))),/binary data/);
  const empty=await readFilePreview(local('empty.txt',''));
  assert.equal(empty.text,'');assert.equal(empty.truncated,false);
});
