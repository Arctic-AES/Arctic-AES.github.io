import { connectionBounds } from './connectionPhysics.js';

export const MIN_ZOOM = .02;
export const MAX_ZOOM = 2.5;
export const clampZoom = zoom => Math.max(MIN_ZOOM, Math.min(MAX_ZOOM, zoom));
export const zoomToSlider = zoom => Math.log(clampZoom(zoom) / MIN_ZOOM) / Math.log(MAX_ZOOM / MIN_ZOOM) * 100;
export const sliderToZoom = value => MIN_ZOOM * (MAX_ZOOM / MIN_ZOOM) ** (Math.max(0, Math.min(100, value)) / 100);

export function zoomCameraAt(camera, zoom, point) {
  const next = clampZoom(zoom), ratio = next / camera.zoom;
  return { x: point.x - (point.x - camera.x) * ratio, y: point.y - (point.y - camera.y) * ratio, zoom: next };
}

export function fitConnectionCamera(nodes, width, height) {
  const bounds = connectionBounds(nodes);
  // Reserve room for the right zoom rail and lower-left pan buttons.
  const left = 24, right = 80, top = 24, bottom = 84;
  const usableWidth = Math.max(1, width - left - right), usableHeight = Math.max(1, height - top - bottom);
  const zoom = Math.min(1, usableWidth / Math.max(1, bounds.right - bounds.left), usableHeight / Math.max(1, bounds.bottom - bounds.top));
  const scale = clampZoom(zoom);
  return { zoom: scale, x: left + usableWidth / 2 - (bounds.left + bounds.right) / 2 * scale, y: top + usableHeight / 2 - (bounds.top + bounds.bottom) / 2 * scale };
}

export function wheelZoomFactor(deltaY, deltaMode = 0, viewportHeight = 560) {
  const pixels = deltaY * (deltaMode === 1 ? 16 : deltaMode === 2 ? viewportHeight : 1);
  return Math.exp(-Math.max(-160, Math.min(160, pixels)) * .0025);
}

export function interpolateCamera(from, to, progress) {
  const t = Math.max(0, Math.min(1, progress));
  const eased = 1 - (1 - t) ** 3;
  return { x: from.x + (to.x - from.x) * eased, y: from.y + (to.y - from.y) * eased, zoom: Math.exp(Math.log(from.zoom) + (Math.log(to.zoom) - Math.log(from.zoom)) * eased) };
}
