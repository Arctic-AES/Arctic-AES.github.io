import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { imageDelivery } from '../src/imageDelivery.js';
import { imageManifest } from '../src/imageManifest.js';
import { portfolioContent } from '../src/content.js';
import { projectImages } from '../src/projectGallery.js';
import { projectCoverImages } from '../src/projectMedia.js';

const asset = url => new URL(`../public${url}`, import.meta.url);

test('all authored gallery images, portrait, and document pages have responsive delivery', () => {
  const sources = [portfolioContent.portrait, ...portfolioContent.projects.flatMap(project => [
    ...projectImages(project).flatMap(image => [image.src, image.detailSrc].filter(Boolean)),
    ...projectCoverImages(project).map(image => image.coverSrc).filter(Boolean),
    ...(project.documents || []).flatMap(document => document.pages)
  ])];
  for (const src of sources) {
    assert.ok(imageManifest[src], src);
    assert.ok(imageDelivery(src).width > 0);
    assert.ok(imageDelivery(src).height > 0);
  }
});

test('display variants exist, never exceed source bytes, and retain original download assets', () => {
  for (const [original, delivery] of Object.entries(imageManifest)) {
    assert.ok(existsSync(asset(original)), original);
    assert.ok(existsSync(asset(delivery.src)), delivery.src);
    let previous = 0;
    for (const candidate of delivery.srcSet.split(', ')) {
      const [src, descriptor] = candidate.split(' ');
      const width = Number(descriptor.slice(0, -1));
      assert.ok(width > previous && width <= delivery.width, candidate);
      assert.ok(statSync(asset(src)).size <= statSync(asset(original)).size, candidate);
      previous = width;
    }
    assert.equal(previous, delivery.width);
  }
});

test('external and local-preview URLs remain untouched; portrait preload matches delivery', () => {
  for (const src of ['https://example.com/photo.jpg', 'blob:https://portfolio.invalid/local-file']) {
    assert.deepEqual(imageDelivery(src), { src });
  }
  const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  const portrait = imageDelivery(portfolioContent.portrait);
  assert.ok(html.includes(`href="${portrait.src}"`));
  // Preload may omit the original-width fallback; every listed candidate must be valid.
  const candidates = html.match(/imagesrcset="([^"]+)"/)[1].split(', ');
  assert.ok(candidates.every(candidate => portrait.srcSet.split(', ').includes(candidate)));
});
