import test from 'node:test';
import assert from 'node:assert/strict';
import { createConnectionState, newestConnectionItems, stepConnectionPhysics, connectionBounds, defaultConnectionCamera } from '../src/connectionPhysics.js';

const items = [
  { id: 'old', sortKey: '2024-01-01' },
  { id: 'new', sortKey: '2026-01-01' },
  { id: 'same', sortKey: '2026-01-01' },
  { id: 'undated', sortKey: '' }
];

test('default connections are newest-to-oldest top-to-bottom with stable ties and undated last', () => {
  const ordered = newestConnectionItems(items);
  assert.deepEqual(ordered.map(item => item.id), ['new', 'same', 'old', 'undated']);
  const state = createConnectionState(items, []);
  assert.deepEqual(state.nodes.map(node => node.id), ordered.map(item => item.id));
  assert.ok(state.nodes.every((node, index) => index === 0 || node.y > state.nodes[index - 1].y));
  assert.equal(items[0].id, 'old');
});

test('dragging a pinned node pulls connected nodes while retaining the dragged location', () => {
  const state = createConnectionState([{ id: 'a' }, { id: 'b' }], [{ source: 'a', target: 'b', type: 'subproject' }]);
  const a = state.byId.get('a'), b = state.byId.get('b');
  const originalB = { x: b.x, y: b.y };
  a.x += 500; a.y += 300; a.pinned = true;
  const pinned = { x: a.x, y: a.y };
  for (let index = 0; index < 30; index++) stepConnectionPhysics(state);
  assert.ok(Math.hypot(b.x - originalB.x, b.y - originalB.y) > 20);
  assert.equal(a.x, pinned.x); assert.equal(a.y, pinned.y);
  a.pinned = false;
  for (let index = 0; index < 1000; index++) stepConnectionPhysics(state);
  assert.ok(Math.abs(a.vx) + Math.abs(a.vy) + Math.abs(b.vx) + Math.abs(b.vy) < .1);
});

test('colliding nodes separate and bounce rather than passing through or sticking together', () => {
  const state = createConnectionState([{ id: 'a' }, { id: 'b' }], []);
  const [a, b] = state.nodes;
  a.x = -105; b.x = 105; a.y = b.y = 100;
  a.vx = 5; b.vx = -5;
  stepConnectionPhysics(state);
  assert.ok(b.x - a.x >= (a.width + b.width) / 2 + 18 - .001);
  assert.ok(a.vx < 0 && b.vx > 0);
});

test('the simulation has no canvas bounds or spring-to-home force and reset reconstructs defaults', () => {
  const state = createConnectionState(items, [{ source: 'new', target: 'old', type: 'continuation' }]);
  for (const node of state.nodes) { node.x += 20000; node.y -= 18000; }
  const positions = state.nodes.map(node => [node.x, node.y]);
  for (let index = 0; index < 10; index++) stepConnectionPhysics(state);
  state.nodes.forEach((node, index) => {
    assert.ok(Math.abs(node.x - positions[index][0]) < .001);
    assert.ok(Math.abs(node.y - positions[index][1]) < .001);
  });
  const reset = createConnectionState(items, []);
  assert.equal(reset.nodes[0].y, 100);
  assert.equal(reset.nodes[0].vx, 0);
  assert.notEqual(reset.nodes[0], state.nodes[0]);
  assert.ok(connectionBounds(state.nodes).left > 19000);
});

test('invalid link endpoints are ignored and large interaction deltas remain finite', () => {
  const state = createConnectionState([{ id: 'a' }, { id: 'b' }], [
    { source: 'a', target: 'missing' }, { source: 'a', target: 'a' }, { source: 'a', target: 'b' }
  ]);
  assert.equal(state.edges.length, 1);
  state.nodes[0].x += 1e8;
  for (let index = 0; index < 50; index++) stepConnectionPhysics(state, 50);
  assert.ok(state.nodes.every(node => Number.isFinite(node.x + node.y + node.vx + node.vy)));
});

test('a dragged kinematic node transfers bounded collision velocity to its neighbor', () => {
  const state = createConnectionState([{ id: 'dragged' }, { id: 'neighbor' }], []);
  const [a, b] = state.nodes;
  a.x = 0; b.x = 200; a.y = b.y = 0;
  a.pinned = true; a.vx = 16; a.vy = 0;
  const before = b.x;
  stepConnectionPhysics(state);
  assert.equal(a.x, 0);
  assert.ok(b.x > before && b.vx > 0);
  assert.ok(b.vx <= 28);
});

test('the close-up camera keeps the newest card fully within a narrow viewport', () => {
  const state = createConnectionState(items, []);
  for (const width of [274, 220, 800]) {
    const camera = defaultConnectionCamera(state.nodes, width), first = state.nodes[0];
    const left = camera.x + (first.x - first.width / 2) * camera.zoom;
    const right = left + first.width * camera.zoom;
    assert.ok(left >= 15 && right <= width - 15);
    assert.ok(Math.abs((left + right) / 2 - width / 2) < .001);
  }
});
