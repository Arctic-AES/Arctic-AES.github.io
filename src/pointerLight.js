export function pointerLight(bounds, x, y) {
  if (!(bounds.width > 0 && bounds.height > 0) || !Number.isFinite(x) || !Number.isFinite(y)) return { x: 50, y: 50, angle: 120 };
  const clamp = value => Math.max(0, Math.min(100, value));
  const px = clamp((x - bounds.left) / bounds.width * 100);
  const py = clamp((y - bounds.top) / bounds.height * 100);
  return { x: px, y: py, angle: Math.atan2(py - 50, px - 50) * 180 / Math.PI + 90 };
}
