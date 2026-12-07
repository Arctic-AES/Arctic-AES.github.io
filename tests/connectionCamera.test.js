import test from 'node:test';
import assert from 'node:assert/strict';
import { createConnectionState, connectionBounds } from '../src/connectionPhysics.js';
import { fitConnectionCamera, zoomCameraAt, zoomToSlider, sliderToZoom, wheelZoomFactor, interpolateCamera, MIN_ZOOM, MAX_ZOOM } from '../src/connectionCamera.js';

test('fit overview includes every card while reserving space for right and bottom controls', () => {
  const {nodes} = createConnectionState(Array.from({length:24}, (_,i) => ({id:String(i),sortKey:`2026-${String(12 - i % 12).padStart(2,'0')}`})), []);
  const bounds = connectionBounds(nodes);
  for (const [width,height] of [[274,500],[800,560],[1200,560]]) {
    const camera = fitConnectionCamera(nodes,width,height);
    assert.ok(camera.x + bounds.left * camera.zoom >= 24 - .001);
    assert.ok(camera.x + bounds.right * camera.zoom <= width - 80 + .001);
    assert.ok(camera.y + bounds.top * camera.zoom >= 24 - .001);
    assert.ok(camera.y + bounds.bottom * camera.zoom <= height - 84 + .001);
  }
});

test('wheel and slider zoom preserve the world point beneath the pointer or viewport center', () => {
  const camera = {x:127,y:-38,zoom:.45};
  const point = {x:231,y:170};
  const world = {x:(point.x-camera.x)/camera.zoom,y:(point.y-camera.y)/camera.zoom};
  for (const scale of [.02,.2,1,2.5,100]) {
    const changed = zoomCameraAt(camera,scale,point);
    assert.ok(Math.abs(changed.x + world.x * changed.zoom - point.x) < .00001);
    assert.ok(Math.abs(changed.y + world.y * changed.zoom - point.y) < .00001);
    assert.ok(changed.zoom>=MIN_ZOOM && changed.zoom<=MAX_ZOOM);
  }
});

test('logarithmic zoom slider is reversible and wheel modes use comparable pixel distances', () => {
  for (const scale of [MIN_ZOOM,.1,.5,1,MAX_ZOOM]) assert.ok(Math.abs(sliderToZoom(zoomToSlider(scale))-scale)<.00001);
  assert.equal(sliderToZoom(-20),MIN_ZOOM);
  assert.ok(Math.abs(sliderToZoom(120)-MAX_ZOOM)<.00001);
  assert.equal(wheelZoomFactor(1,1),wheelZoomFactor(16,0));
  assert.equal(wheelZoomFactor(.1,2,500),wheelZoomFactor(50,0));
  assert.ok(wheelZoomFactor(-80)>1 && wheelZoomFactor(80)<1);
  assert.equal(wheelZoomFactor(1e6),wheelZoomFactor(160));
});

test('opening camera interpolation zooms out without overshoot and reaches the overview', () => {
  const from={x:400,y:48,zoom:1}, to={x:110,y:30,zoom:.18};
  let previous=from.zoom;
  for(let i=0;i<=20;i++) {
    const camera=interpolateCamera(from,to,i/20);
    assert.ok(camera.zoom<=previous+.00001 && camera.zoom>=to.zoom-.00001);
    assert.ok(camera.x>=to.x && camera.x<=from.x);
    previous=camera.zoom;
  }
  const end=interpolateCamera(from,to,1);
  assert.ok(Math.abs(end.zoom-to.zoom)<.00001);
  assert.equal(end.x,to.x);assert.equal(end.y,to.y);
});
