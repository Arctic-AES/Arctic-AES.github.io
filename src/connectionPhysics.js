export const NODE_WIDTH = 220;
export const NODE_HEIGHT = 156;

export function newestConnectionItems(items) {
  return items.map((item, index) => ({ item, index })).sort((a, b) => {
    if (!a.item.sortKey || !b.item.sortKey) return a.item.sortKey ? -1 : b.item.sortKey ? 1 : a.index - b.index;
    return (a.item.sortKey > b.item.sortKey ? -1 : a.item.sortKey < b.item.sortKey ? 1 : 0) || a.index - b.index;
  }).map(entry => entry.item);
}

export function createConnectionState(items, links) {
  const nodes = newestConnectionItems(items).map((item, index) => ({
    id: item.id, item, x: index % 2 ? 135 : -135, y: 100 + index * 180,
    vx: 0, vy: 0, width: NODE_WIDTH, height: NODE_HEIGHT, pinned: false
  }));
  const byId = new Map(nodes.map(node => [node.id, node]));
  const edges = links.filter(link => byId.has(link.source) && byId.has(link.target) && link.source !== link.target).map(link => {
    const source = byId.get(link.source), target = byId.get(link.target);
    return { ...link, sourceNode: source, targetNode: target, length: Math.hypot(target.x - source.x, target.y - source.y) };
  });
  return { nodes, edges, byId };
}

const clamp = (value, limit) => Math.max(-limit, Math.min(limit, value));

// Springs have no world bounds or home force: a linked cluster can be moved anywhere.
export function stepConnectionPhysics(state, step = 1) {
  const dt = Math.max(.1, Math.min(2, step));
  for (const edge of state.edges) {
    const a = edge.sourceNode, b = edge.targetNode;
    const dx = b.x - a.x, dy = b.y - a.y, distance = Math.max(.01, Math.hypot(dx, dy));
    const force = clamp((distance - edge.length) * .012, 9) * dt;
    if (!a.pinned) { a.vx += dx / distance * force; a.vy += dy / distance * force; }
    if (!b.pinned) { b.vx -= dx / distance * force; b.vy -= dy / distance * force; }
  }
  const damping = Math.pow(.89, dt);
  for (const node of state.nodes) {
    if (node.pinned) { node.vx *= .6; node.vy *= .6; continue; }
    node.vx = clamp(node.vx * damping, 28); node.vy = clamp(node.vy * damping, 28);
    node.x += node.vx * dt; node.y += node.vy * dt;
  }
  for (let i = 0; i < state.nodes.length; i++) for (let j = i + 1; j < state.nodes.length; j++) {
    const a = state.nodes[i], b = state.nodes[j];
    const dx = b.x - a.x, dy = b.y - a.y;
    const overlapX = (a.width + b.width) / 2 + 18 - Math.abs(dx);
    const overlapY = (a.height + b.height) / 2 + 18 - Math.abs(dy);
    if (overlapX <= 0 || overlapY <= 0 || a.pinned && b.pinned) continue;
    const xAxis = overlapX < overlapY;
    const sign = (xAxis ? dx : dy) < 0 ? -1 : 1;
    const overlap = xAxis ? overlapX : overlapY;
    const aWeight = a.pinned ? 0 : b.pinned ? 1 : .5;
    const bWeight = b.pinned ? 0 : a.pinned ? 1 : .5;
    const pos = xAxis ? 'x' : 'y', velocity = xAxis ? 'vx' : 'vy';
    a[pos] -= sign * overlap * aWeight; b[pos] += sign * overlap * bWeight;
    const closing = (b[velocity] - a[velocity]) * sign;
    if (closing < 0) {
      const impulse = -closing * 1.45;
      if (!a.pinned) a[velocity] -= sign * impulse * aWeight;
      if (!b.pinned) b[velocity] += sign * impulse * bWeight;
    }
  }
  let energy = 0;
  for (const node of state.nodes) {
    if (!Number.isFinite(node.x + node.y + node.vx + node.vy)) { node.x = 0; node.y = 0; node.vx = 0; node.vy = 0; }
    energy = Math.max(energy, Math.abs(node.vx) + Math.abs(node.vy));
  }
  return energy;
}

export function connectionBounds(nodes) {
  if (!nodes.length) return { left: -160, top: 0, right: 160, bottom: 240 };
  return {
    left: Math.min(...nodes.map(node => node.x - node.width / 2)),
    right: Math.max(...nodes.map(node => node.x + node.width / 2)),
    top: Math.min(...nodes.map(node => node.y - node.height / 2)),
    bottom: Math.max(...nodes.map(node => node.y + node.height / 2))
  };
}

export function defaultConnectionCamera(nodes, width = 800) {
  const zoom = Math.max(.12, Math.min(1, (width - 32) / NODE_WIDTH));
  return { x: width / 2 - (nodes[0]?.x || 0) * zoom, y: 48, zoom };
}
