import test from 'node:test';
import assert from 'node:assert/strict';
import { findConnectionItems, connectionNeighborhood } from '../src/connectionExplore.js';

test('node finder matches full titles, category and parent metadata without changing topology or order', () => {
  const items = [
    {id:'main',title:'Thermal résumé solver',kind:'project',projectLevel:'main',disciplines:['Thermal'],dateLabel:'2026'},
    {id:'child',title:'Very long controls and flight software subproject title',kind:'project',projectLevel:'subproject',disciplines:['Software','Avionics'],parentTitle:'Rafiki'},
    {id:'milestone',title:'Flight review',kind:'milestone',disciplines:['Avionics']}
  ];
  const before=JSON.stringify(items);
  assert.deepEqual(findConnectionItems(items,' RESUME thermal ').map(item=>item.id),['main']);
  assert.deepEqual(findConnectionItems(items,'software rafiki').map(item=>item.id),['child']);
  assert.equal(findConnectionItems(items,'flight software')[0].title,items[1].title);
  assert.deepEqual(findConnectionItems(items,'avionics').map(item=>item.id),['child','milestone']);
  assert.deepEqual(findConnectionItems(items,''),[]);
  assert.deepEqual(findConnectionItems(items,'not present'),[]);
  assert.equal(JSON.stringify(items),before);
});

test('focus neighborhood includes direct incoming/outgoing nodes, excludes unrelated and missing endpoints', () => {
  const links=[{source:'a',target:'b'},{source:'c',target:'a'},{source:'b',target:'d'},{source:'a',target:'missing'},{source:'a',target:'a'}];
  assert.deepEqual([...connectionNeighborhood('a',links,['a','b','c','d'])].sort(),['a','b','c']);
  assert.deepEqual([...connectionNeighborhood('d',links,['a','b','c','d'])].sort(),['b','d']);
  assert.deepEqual([...connectionNeighborhood(null,links,['a','b'])],[]);
  assert.deepEqual([...connectionNeighborhood('missing',links,['a','b'])],[]);
});
