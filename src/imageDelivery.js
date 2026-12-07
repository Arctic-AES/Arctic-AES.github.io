import { imageManifest } from './imageManifest.js';

// Only build-generated, local asset URLs are rewritten. External images and
// browser-local blob previews keep their source and are never uploaded.
export function imageDelivery(src) {
  return imageManifest[src] || { src };
}
