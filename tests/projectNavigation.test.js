import test from 'node:test';
import assert from 'node:assert/strict';
import {projectHash,projectFromHash,projectUrl,neighboringProjects} from '../src/projectLinks.js';
import {projectImages,gallerySource} from '../src/projectGallery.js';

test('project links round-trip IDs, reject missing/malformed IDs, and omit unrelated query parameters',()=>{
  const projects=[{id:'01'},{id:'CFD / α#2'}];
  for(const project of projects) assert.equal(projectFromHash(projects,projectHash(project.id)),project);
  assert.equal(projectFromHash(projects,'#work'),null);
  assert.equal(projectFromHash(projects,'#project/%E0%A4%A'),null);
  assert.equal(projectFromHash(projects,'#project/missing'),null);
  assert.equal(projectUrl('https://example.org/portfolio?private=secret#home','01'),'https://example.org/portfolio#project/01');
});

test('case-study neighbors preserve the supplied order and stop at either end',()=>{
  const projects=[{id:'a'},{id:'b'},{id:'c'}];
  assert.deepEqual(neighboringProjects(projects,'b'),{previous:projects[0],next:projects[2],position:2,total:3});
  assert.equal(neighboringProjects(projects,'a').previous,null);
  assert.equal(neighboringProjects(projects,'c').next,null);
  assert.equal(neighboringProjects(projects,'missing').position,0);
  assert.equal(projects[0].id,'a');
});

test('project galleries preserve legacy cover, merge duplicate captions and retain descriptions without mutation',()=>{
  const project={title:'Injector',image:'/cover.png',images:[{src:'/cover.png',alt:'Injector cutaway',caption:'Half-symmetry section'},'/mesh.png',null,{src:''},{src:'javascript:alert(1)'}]};
  const before=JSON.stringify(project);
  const images=projectImages(project);
  assert.equal(images.length,2);
  assert.equal(images[0].src,'/cover.png');
  assert.equal(images[0].alt,'Injector cutaway');
  assert.equal(images[0].caption,'Half-symmetry section');
  assert.equal(images[1].alt,'Injector, image 2');
  assert.equal(JSON.stringify(project),before);
  assert.deepEqual(projectImages({}),[]);
  for(const source of ['javascript:alert(1)','data:text/html,hello','file:///etc/passwd','//example.org/a.png','https://user:pass@example.org/a.png']) assert.equal(gallerySource(source),'');
});
