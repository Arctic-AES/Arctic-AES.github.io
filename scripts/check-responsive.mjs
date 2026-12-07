// Source/SSR checks only. These do not emulate Safari layout or replace device QA.
import { build } from 'esbuild';
import { readFileSync, existsSync } from 'node:fs';
import path from 'node:path';
import Module from 'node:module';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import assert from 'node:assert/strict';
import postcss from 'postcss';

const css = postcss.parse(readFileSync('src/responsive.css', 'utf8'));
let rules = 0;
css.walkRules(() => rules++);
const main = readFileSync('src/main.jsx', 'utf8');
assert.ok(main.indexOf("import './responsive.css'") > main.indexOf("import './premium.css'"), 'Viewport rules must follow visual overrides');
const bundle = await build({
  entryPoints:['src/main.jsx'], bundle:true, platform:'node', format:'cjs', write:false,
  loader:{'.css':'empty'}, external:['react','react-dom','react-dom/server'],
  plugins:[{name:'server-verification',setup(build){
    // Static structure check: native elements replace Motion boundaries. Page
    // animation values are exercised separately in viewportLayout.test.js.
    build.onResolve({filter:/^motion\/react$/},()=>({path:'motion',namespace:'static-motion'}));
    build.onLoad({filter:/.*/,namespace:'static-motion'},()=>({contents:`
      import React from 'react';
      const cache=new Map();
      const omitted=new Set(['initial','animate','exit','variants','transition','viewport','whileInView','whileHover','whileTap','custom','layout','onAnimationComplete']);
      export const motion=new Proxy({}, {get(_,tag){if(!cache.has(tag))cache.set(tag,React.forwardRef((props,ref)=>React.createElement(tag,Object.fromEntries([...Object.entries(props).filter(([key])=>!omitted.has(key)),['ref',ref]]))));return cache.get(tag)}});
      export const AnimatePresence=({children})=>children;
      export const MotionConfig=({children})=>children;
      export const useReducedMotion=()=>false;
      export const useIsPresent=()=>true;
    `}));
    build.onResolve({filter:/^react-dom\/client$/},()=>({path:'client',namespace:'verification'}));
    build.onLoad({filter:/.*/,namespace:'verification'},()=>({contents:'export function createRoot(){return {render(value){globalThis.__portfolioVerificationRoot=value}}}'}));
    // Resolve same-name JSX components and JS helpers with exact Linux casing.
    build.onResolve({filter:/^\.\.?\//},args=>{
      if(path.extname(args.path))return;
      for(const extension of ['.js','.jsx']){
        const file=path.resolve(args.resolveDir,args.path+extension);
        if(existsSync(file))return {path:file};
      }
    });
  }}]
});
const saved = { document:globalThis.document, window:globalThis.window, localStorage:globalThis.localStorage };
try {
  globalThis.document = {getElementById:()=>({})};
  const compiled = new Module(path.resolve('verification.cjs'));
  compiled.paths = Module._nodeModulePaths(process.cwd());
  compiled._compile(bundle.outputFiles[0].text,path.resolve('verification.cjs'));
  const root = globalThis.__portfolioVerificationRoot;
  let rendered = 0;
  for(const theme of ['night','day']){
    for(const hash of ['#landing','#home','#work','#project/02']){
      globalThis.localStorage = {getItem:key=>key==='portfolio-theme'?theme:null};
      globalThis.window = {location:{hash},history:{scrollRestoration:'auto'}};
      const markup = renderToStaticMarkup(root);
      assert.ok(markup.includes(`theme-${theme}`),`${theme} ${hash}`);
      if(hash==='#landing'){
        assert.ok(markup.includes('intro-screen'));
        assert.ok(markup.includes('Enter portfolio'));
      }else{
        assert.ok(markup.includes('<header'));
        assert.ok(markup.includes('id="portfolio-navigation"'));
        assert.ok(markup.includes('aria-controls="portfolio-navigation"'));
        assert.ok(markup.includes('aria-expanded="false"'));
        assert.ok(markup.includes('ash1ra@icloud.com'));
      }
      if(hash==='#project/02'){
        assert.ok(markup.includes('role="dialog"'));
        assert.ok(markup.includes('aria-label="Close project"'));
        assert.ok(markup.includes('Optimization of Geometries in Lunar Rovers'));
      }
      rendered++;
    }
  }
  console.log(`Responsive CSS parsed (${rules} rules); ${rendered} theme/route static SSR states passed (Motion boundaries stubbed). Browser/device layout remains unverified.`);
}finally{
  for(const [key,value] of Object.entries(saved)){
    if(value===undefined)delete globalThis[key];else globalThis[key]=value;
  }
  delete globalThis.__portfolioVerificationRoot;
}
