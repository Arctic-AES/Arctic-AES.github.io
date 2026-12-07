import test from 'node:test';
import assert from 'node:assert/strict';
import { themeTokens, sectionTokens, ugaSectionTokens, resolveToken, gradientProfiles } from '../src/palette.js';
import { pointerLight } from '../src/pointerLight.js';

const luminance = hex => {
  const rgb=[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16)/255).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4);
  return rgb.reduce((sum,value,index)=>sum+value*[.2126,.7152,.0722][index],0);
};
const contrast = (a,b) => {
  const values=[luminance(a),luminance(b)].sort((x,y)=>x-y);
  return (values[1]+.05)/(values[0]+.05);
};
test('reading and focus tokens retain contrast against the solid theme surfaces',()=>{
  const surfaces={night:['#080f1b','#172941'],day:['#eaf0f7','#f5f8fc'],uga:['#000000','#201b1e']};
  for(const [theme,tokens] of Object.entries(themeTokens)) {
    for(const surface of [resolveToken(tokens,'--paper'),...surfaces[theme]]) {
      for(const key of ['--ink','--muted','--accent-text']) assert.ok(contrast(resolveToken(tokens,key),surface)>=4.5,`${theme} ${key} on ${surface}`);
      for(const key of ['--focus','--control-line']) assert.ok(contrast(resolveToken(tokens,key),surface)>=3,`${theme} ${key} on ${surface}`);
    }
  }
  for(const tokens of Object.values(themeTokens)) assert.ok(contrast(resolveToken(tokens,'--accent-ink'),resolveToken(tokens,'--accent-solid'))>=4.5,'primary action text');
  for(const [section,tokens] of [...Object.entries(sectionTokens), ...Object.entries(ugaSectionTokens)]) {
    for(const key of ['--section-ink','--section-muted']) assert.ok(contrast(tokens[key],tokens['--section-paper'])>=4.5,`${section} ${key}`);
    assert.ok(contrast(tokens['--section-focus'],tokens['--section-paper'])>=3,`${section} focus`);
  }
});
test('pointer light is local to a moved media box and bounded beyond its edges',()=>{
  const bounds={left:100,top:40,width:200,height:100};
  assert.deepEqual(pointerLight(bounds,200,90),{x:50,y:50,angle:90});
  const corner=pointerLight(bounds,300,140);
  assert.equal(corner.x,100);assert.equal(corner.y,100);assert.equal(corner.angle,135);
  const outside=pointerLight(bounds,-100,1000);
  assert.equal(outside.x,0);assert.equal(outside.y,100);assert.ok(Number.isFinite(outside.angle));
  for(const dimensions of [{...bounds,width:0},{...bounds,height:0}]) assert.deepEqual(pointerLight(dimensions,0,0),{x:50,y:50,angle:120});
  assert.deepEqual(pointerLight(bounds,NaN,0),{x:50,y:50,angle:120});
});

const composite=(top,bottom,alpha)=>'#'+[1,3,5].map(i=>Math.round(parseInt(top.slice(i,i+2),16)*alpha+parseInt(bottom.slice(i,i+2),16)*(1-alpha)).toString(16).padStart(2,'0')).join('');
test('theme text gradients retain contrast across their color stops',()=>{
  for(const [theme,tokens] of Object.entries(themeTokens)) {
    const base=resolveToken(tokens,'--surface-header');
    const body=resolveToken(tokens,'--paper');
    for(const key of ['--heading-gradient','--signature-gradient']) {
      const stops=tokens[key].match(/#[0-9a-f]{6}/gi);
      assert.ok(stops.length>=2);
      for(const shade of stops) {
        assert.ok(contrast(shade,base)>=4.5 && contrast(shade,body)>=4.5,`${theme} ${key} ${shade}`);
      }
    }
    assert.ok(contrast(resolveToken(tokens,'--brand-glint'),base)>=4.5,`${theme} brand highlight`);
    const sections=theme==='uga'?ugaSectionTokens:sectionTokens;
    for(const section of Object.values(sections)) {
      assert.ok(contrast(section['--section-heading-shade'],section['--section-paper'])>=4.5,`${theme} section heading`);
    }
  }
});
test('declared gradient peak envelopes preserve reading contrast',()=>{
  for(const [theme,profiles] of Object.entries(gradientProfiles)) {
    const tokens=themeTokens[theme];
    const sections=theme==='uga'?ugaSectionTokens:sectionTokens;
    for(const [variant,[a,b]] of Object.entries(profiles)) {
      const base=variant==='feature'?resolveToken(tokens,'--artwork-bg'):variant==='silver'?sections.paper['--section-paper']:variant==='contact'?sections.contact['--section-paper']:resolveToken(tokens,'--paper');
      const c1=resolveToken(tokens,'--ambient-one'),c2=resolveToken(tokens,variant==='cut'?'--accent-solid':'--ambient-two');
      const peak=composite(c2,composite(c1,base,a),b);
      const fg=variant==='feature'?resolveToken(tokens,'--on-artwork'):variant==='silver'?sections.paper['--section-muted']:variant==='contact'?sections.contact['--section-muted']:resolveToken(tokens,'--muted');
      assert.ok(contrast(fg,peak)>=4.5,`${theme}/${variant}: ${fg} on ${peak} = ${contrast(fg,peak)}`);
    }
  }
});
