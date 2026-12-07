import React, { useEffect, useRef } from 'react';

const FOV = 42;
const TAU = Math.PI * 2;
const GRID_LEFT = -1.5;
const GRID_WIDTH = 1 - GRID_LEFT;
const gridU = fraction => GRID_LEFT + fraction * GRID_WIDTH;
const fract = value => value - Math.floor(value);
const smoothstep = (a, b, value) => {
  const t = Math.max(0, Math.min(1, (value - a) / (b - a)));
  return t * t * (3 - 2 * t);
};
const lifeFade = value => smoothstep(0, .08, value) * (1 - smoothstep(.84, 1, value));
const depthFade = depth => 1 - smoothstep(12, 48, depth);
function rippleAt(u, v, time, interaction) {
  if (!interaction || interaction.rippleStart < 0) return 0;
  const age = time - interaction.rippleStart;
  if (age < 0 || age > 2.4) return 0;
  const distance = Math.hypot((u - interaction.rippleU) * 1.5, (v - interaction.rippleV) * 2.8);
  return Math.exp(-Math.pow((distance - age * .42) * 11, 2)) * Math.sin(age / 2.4 * Math.PI) * .24;
}

function surface(u, v, time, out, index = 0, interaction = null) {
  const edge = Math.max(0, u - .08);
  out[index] = u * 11.3 + Math.sin(v * 3.8) * 2.0 - v * .2;
  out[index + 1] = -3.0 + u * u * 1.05 + Math.sin(v * 3.15 - u * .55) * 1.25
    + edge * edge * Math.sin(v * Math.PI) * 8.0
    + Math.sin(u * 4.4 + v * 5.3 - time * .23) * (.065 + v * .085);
  if (interaction && interaction.energy > .001) {
    const du = (u - interaction.u) * 1.5, dv = (v - interaction.v) * 2.8;
    const distance = Math.hypot(du, dv);
    out[index + 1] += Math.exp(-distance * distance * 5) * interaction.energy
      * (.35 + Math.sin(distance * 18 - time * 2.8) * .65);
  }
  out[index + 1] += rippleAt(u, v, time, interaction) * .28;
  out[index + 2] = 7 - v * 35;
}

const surfaceGLSL = `
uniform vec4 interaction;
uniform vec4 ripple;
float rippleAt(float u, float v, float t) {
  float age = t-ripple.z;
  if(ripple.w<0.5 || age<0.0 || age>2.4) return 0.0;
  float d=length(vec2((u-ripple.x)*1.5,(v-ripple.y)*2.8));
  float band=(d-age*0.42)*11.0;
  return exp(-band*band)*sin(age/2.4*3.14159265)*0.24;
}
float localReaction(float u, float v) {
  vec2 delta = vec2((u-interaction.x)*1.5,(v-interaction.y)*2.8);
  return exp(-dot(delta,delta)*5.0)*interaction.z;
}
vec3 architecture(float u, float v, float t) {
  float edge = max(0.0, u - 0.08);
  vec3 p = vec3(
    u * 11.3 + sin(v * 3.8) * 2.0 - v * 0.2,
    -3.0 + u * u * 1.05 + sin(v * 3.15 - u * 0.55) * 1.25
      + edge * edge * sin(v * 3.14159265) * 8.0
      + sin(u * 4.4 + v * 5.3 - t * 0.23) * (0.065 + v * 0.085),
    7.0 - v * 35.0
  );
  vec2 delta = vec2((u-interaction.x)*1.5,(v-interaction.y)*2.8);
  p.y += localReaction(u,v)*(0.35+sin(length(delta)*18.0-t*2.8)*0.65);
  p.y += rippleAt(u,v,t)*0.28;
  return p;
}`;

// Analytic non-crossing flow contours: one ordered scalar level per line.
// Their endpoints stay anchored while the interior drifts continuously.
function flowContourUV(level, s, time, out) {
  const u = gridU(s);
  const envelope = Math.sin(s * Math.PI);
  out[0] = u;
  out[1] = level + envelope * (
    Math.sin(u * Math.PI * 1.3 + level * TAU - time * .08) * .034
    + Math.sin(u * Math.PI * 2.8 - level * Math.PI - time * .11) * .012
  );
}
function contourLight(s, time) {
  const head = fract(time * .022);
  const distance = fract(s - head + .5) - .5;
  const wrapFade = smoothstep(0, .07, head) * (1 - smoothstep(.93, 1, head));
  return Math.exp(-Math.pow(distance / .055, 2)) * wrapFade;
}
const flowContourGLSL = `
vec2 flowContour(float level, float s, float t) {
  float u=${GRID_LEFT} + s * ${GRID_WIDTH};
  float envelope=sin(s*3.14159265);
  float v=level+envelope*(sin(u*3.14159265*1.3+level*6.28318531-t*0.08)*0.034
    +sin(u*3.14159265*2.8-level*3.14159265-t*0.11)*0.012);
  return vec2(u,v);
}`;

function sceneData(mobile) {
  const ribs = mobile ? 33 : 46;
  const steps = mobile ? 45 : 61;
  const uv = [], segments = [], ribbons = [];
  for (let rib = 0; rib < ribs; rib++) {
    const u = gridU(rib / (ribs - 1));
    for (let step = 0; step < steps; step++) {
      const index = uv.length / 2;
      uv.push(u, step / (steps - 1));
      if (step) segments.push(index - 1, index);
    }
  }
  // Curved contours replace fixed cross-brace rows, avoiding a rigid floor grid.
  const contourCount = mobile ? 7 : 11;
  const contourSteps = mobile ? 81 : 121;
  const contourLevels = new Float32Array(contourCount);
  for (let line=0;line<contourCount;line++) contourLevels[line]=(line+1)/(contourCount+1);
  for (let rib = 0; rib < ribs - 3; rib += 6) {
    const strip = [];
    for (let step = 0; step < steps; step++) strip.push(rib * steps + step);
    for (let step = steps - 1; step >= 0; step--) strip.push((rib + 3) * steps + step);
    ribbons.push(strip);
  }
  let seed = 1987;
  const random = () => { seed = seed * 16807 % 2147483647; return (seed - 1) / 2147483646; };
  const count = mobile ? 150 : 380;
  const particles = new Float32Array(count * 4);
  for (let i = 0; i < count; i++) {
    particles[i * 4] = gridU(random());
    particles[i * 4 + 1] = random();
    particles[i * 4 + 2] = random();
    particles[i * 4 + 3] = .5 + random() * .7;
  }
  const air = new Float32Array((mobile ? 42 : 90) * 4);
  for (let i = 0; i < air.length; i += 4) {
    air[i] = (random() - .5) * 48;
    air[i + 1] = random() * 18 - 1;
    air[i + 2] = 8 - random() * 38;
    air[i + 3] = random();
  }
  return { uv: new Float32Array(uv), segments: new Uint16Array(segments), ribbons, particles, air, contourLevels, contourSteps };
}

export default function LiveBackdrop({ paused = false, theme = 'night' }) {
  const hostRef = useRef(null);
  const flags = useRef({ paused, theme });
  const api = useRef(null);
  useEffect(() => { flags.current.paused = paused; flags.current.theme = theme; api.current?.wake(); }, [paused, theme]);

  useEffect(() => {
    const host = hostRef.current;
    const hero = host.closest('section') || host;
    const mobile = window.matchMedia('(max-width:760px)').matches;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    const data = sceneData(mobile);
    const xyz = new Float32Array(data.uv.length / 2 * 3);
    const projected = new Float32Array(data.uv.length / 2 * 3);
    const temp = new Float32Array(3);
    const contourUV = new Float32Array(2);
    const contourProjected = new Float32Array(data.contourLevels.length * data.contourSteps * 3);
    const accentContour = Math.floor(data.contourLevels.length * .55);
    let cancelled = false, visible = true, renderer, drawScene, resizeScene;
    let frame = 0, frames = 0, lastTick = 0, time = 0, width = 0, height = 0;
    let targetX = 0, targetY = 0, pointerX = 0, pointerY = 0, targetScroll = 0, scrollProgress = 0;
    let resizeObserver, visibilityObserver;
    const disposable = new Set();
    const maxDpr = mobile ? 1.25 : 1.5;
    const interval = 1000 / (mobile ? 30 : 60);
    const cameraState = { x: .6, y: 4.8, z: 15.5 };
    const interaction = { u: 0, v: .5, targetU: 0, targetV: .5, energy: 0, targetEnergy: 0, rippleU: 0, rippleV: .5, rippleStart: -1 };
    let previousPointer = null;

    const active = () => !cancelled && visible && !document.hidden;
    const moving = () => active() && !flags.current.paused && !reduced.matches;
    const tick = now => {
      frame = 0;
      if (!active() || !drawScene || !width || !height) return;
      if (moving() && lastTick && now - lastTick < interval - .75) { frame = requestAnimationFrame(tick); return; }
      const delta = lastTick ? Math.min((now - lastTick) / 1000, .07) : 0;
      lastTick = now;
      if (moving()) {
        time += delta;
        // Seconds-based damping is consistent at 30/60 Hz and never overshoots.
        const ease = 1 - Math.exp(-delta * 3.2);
        interaction.targetEnergy *= Math.exp(-delta * 1.6);
        interaction.energy += (interaction.targetEnergy - interaction.energy) * (1 - Math.exp(-delta * 5));
        interaction.u += (interaction.targetU - interaction.u) * ease;
        interaction.v += (interaction.targetV - interaction.v) * ease;
        pointerX += (targetX - pointerX) * ease;
        pointerY += (targetY - pointerY) * ease;
        scrollProgress += (targetScroll - scrollProgress) * (1 - Math.exp(-delta * 2.5));
      }
      cameraState.x = .6 + pointerX * .24 + scrollProgress * .3;
      cameraState.y = 4.8 + pointerY * .09 + scrollProgress * .2;
      cameraState.z = 15.5 - scrollProgress * .65;
      drawScene(time, cameraState);
      host.dataset.frame = String(++frames);
      host.dataset.reaction = interaction.energy.toFixed(3);
      host.dataset.ripple = String(interaction.rippleStart >= 0 && time - interaction.rippleStart < 2.4);
      host.dataset.theme = flags.current.theme;
      host.dataset.motion = reduced.matches ? 'reduced' : flags.current.paused ? 'paused' : 'running';
      if (moving()) frame = requestAnimationFrame(tick);
    };
    const wake = () => {
      if (!frame && active() && drawScene) { lastTick = 0; frame = requestAnimationFrame(tick); }
    };
    api.current = { wake };
    const resize = () => {
      width = host.clientWidth; height = host.clientHeight;
      if (!width || !height || !resizeScene) return;
      resizeScene(width, height); wake();
    };
    const pointer = event => {
      if (flags.current.paused || reduced.matches || event.pointerType === 'touch') return;
      const bounds = hero.getBoundingClientRect();
      const px = Math.max(0, Math.min(1, (event.clientX - bounds.left) / bounds.width));
      const py = Math.max(0, Math.min(1, (event.clientY - bounds.top) / bounds.height));
      targetX = (px - .5) * 2; targetY = (py - .5) * 2;
      const speed = previousPointer ? Math.hypot(px-previousPointer.x,py-previousPointer.y) : .02;
      interaction.targetU = px * 2 - 1;
      interaction.targetV = Math.max(.05, Math.min(.95, (1-py)*.88));
      interaction.targetEnergy = Math.min(.38, interaction.targetEnergy + .025 + Math.min(speed,.15)*.45);
      previousPointer = {x:px,y:py};
    };
    const click = event => {
      if (flags.current.paused || reduced.matches || event.button !== 0) return;
      if (event.target.closest('a,button,input,select,textarea,[role="button"]')) return;
      const bounds = hero.getBoundingClientRect();
      interaction.rippleU = Math.max(-1, Math.min(1, (event.clientX-bounds.left)/bounds.width*2-1));
      interaction.rippleV = Math.max(.05, Math.min(.95, (1-(event.clientY-bounds.top)/bounds.height)*.88));
      interaction.rippleStart = time;
    };
    const leave = () => { targetX = targetY = 0; previousPointer=null; };
    const scroll = () => { targetScroll = Math.max(0, Math.min(1, -hero.getBoundingClientRect().top / Math.max(1, hero.clientHeight))); };
    const visibility = () => {
      if (!active()) { cancelAnimationFrame(frame); frame = 0; lastTick = 0; }
      else wake();
    };
    const preference = () => { targetX = targetY = pointerX = pointerY = 0; interaction.energy=interaction.targetEnergy=0; interaction.rippleStart=-1; previousPointer=null; wake(); };

    const setupCanvas = () => {
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d', { alpha: true });
      if (!ctx) return;
      canvas.setAttribute('aria-hidden', 'true'); host.appendChild(canvas);
      host.dataset.renderer = 'canvas';
      let ratio = 1;
      resizeScene = (w, h) => {
        ratio = Math.min(window.devicePixelRatio || 1, maxDpr);
        canvas.width = Math.round(w * ratio); canvas.height = Math.round(h * ratio);
        ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      };
      drawScene = (t, camera) => {
        ctx.clearRect(0, 0, width, height);
        ctx.globalAlpha = .64;
        const day=flags.current.theme==='day';
        // Slow, broad wisps occupy the same spatial environment as the structure.
        for (let i=0;i<3;i++) {
          const x=width*(.18+i*.35+Math.sin(t*.055+i*2.2)*.035+pointerX*.012);
          const y=height*(.18+i*.11+Math.cos(t*.045+i)*.035);
          const radius=width*(.32+i*.035);
          const breath=.8+Math.sin(t*.16+i*1.8)*.2;
          ctx.save();ctx.translate(x,y);ctx.rotate(-.35+i*.32);ctx.scale(1,.32+i*.04);
          const haze=ctx.createRadialGradient(0,0,0,0,0,radius);
          haze.addColorStop(0,day?`rgba(247,252,255,${(.14+i*.012)*breath})`:`rgba(116,151,219,${(.035+i*.006)*breath})`);haze.addColorStop(.48,day?'rgba(130,168,206,0.035)':'rgba(85,121,186,0.022)');haze.addColorStop(1,'rgba(92,118,160,0)');
          ctx.fillStyle=haze;ctx.fillRect(-radius,-radius,radius*2,radius*2);ctx.restore();
        }
        const tx = 0, ty = -.5, tz = -8;
        let fx = tx - camera.x, fy = ty - camera.y, fz = tz - camera.z;
        const fl = Math.hypot(fx, fy, fz); fx /= fl; fy /= fl; fz /= fl;
        let rx = -fz, rz = fx; const rl = Math.hypot(rx, rz); rx /= rl; rz /= rl;
        const ux = -rz * fy, uy = rz * fx - rx * fz, uz = rx * fy;
        const focal = height / (2 * Math.tan(FOV * Math.PI / 360));
        const project = (x, y, z, out, index) => {
          const dx = x - camera.x, dy = y - camera.y, dz = z - camera.z;
          const depth = dx * fx + dy * fy + dz * fz;
          const k = focal / Math.max(.1, depth);
          out[index] = width / 2 + (dx * rx + dz * rz) * k;
          out[index + 1] = height / 2 - (dx * ux + dy * uy + dz * uz) * k;
          out[index + 2] = depth;
        };
        for (let i = 0; i < data.uv.length; i += 2) {
          const index = i / 2 * 3;
          surface(data.uv[i], data.uv[i + 1], t, xyz, index, interaction);
          project(xyz[index], xyz[index + 1], xyz[index + 2], projected, index);
        }
        // A small number of true depth points extend the world above the canopy.
        for(let i=0;i<data.air.length;i+=4){
          const seed=data.air[i+3];
          const life=fract((data.air[i+1]+1)/18-t*(day?.016:.001)*(.5+seed));
          const fall=life*18-1;
          project(data.air[i]+Math.sin(t*.08+seed*18)*.12,fall+Math.sin(t*.11+seed*12)*.09,data.air[i+2],temp,0);
          if(temp[2]<=0||temp[0]<0||temp[0]>width||temp[1]<0||temp[1]>height)continue;
          const airFade=lifeFade(life)*depthFade(temp[2]);
          ctx.fillStyle=day?`rgba(246,251,255,${(.35+seed*.45)*airFade})`:`rgba(229,233,239,${(.07+seed*.2)*airFade})`;ctx.beginPath();ctx.arc(temp[0],temp[1],day?.65+seed*.7:.38+seed*.38,0,TAU);ctx.fill();
        }
        // Broad, low-opacity louver surfaces make this a volume, not a flat dot grid.
        for (const strip of data.ribbons) {
          ctx.beginPath();
          strip.forEach((index, i) => { const p = index * 3; if (i) ctx.lineTo(projected[p], projected[p + 1]); else ctx.moveTo(projected[p], projected[p + 1]); });
          ctx.closePath(); ctx.fillStyle = day?'rgba(112,144,182,0.035)':'rgba(166,190,224,0.045)'; ctx.fill();
        }
        const gradient = ctx.createLinearGradient(0, height * .36, 0, height);
        gradient.addColorStop(0, day?'rgba(68,103,151,0.04)':'rgba(128,162,213,0.02)');
        gradient.addColorStop(.35, day?'rgba(69,107,155,0.2)':'rgba(148,177,218,0.22)');
        gradient.addColorStop(1, day?'rgba(70,112,167,0.38)':'rgba(215,226,242,0.44)');
        ctx.strokeStyle = gradient; ctx.lineWidth = .7;
        ctx.beginPath();
        for (let i = 0; i < data.segments.length; i += 2) {
          const a = data.segments[i] * 3, b = data.segments[i + 1] * 3;
          if (projected[a + 2] <= 0 || projected[b + 2] <= 0) continue;
          ctx.moveTo(projected[a], projected[a + 1]); ctx.lineTo(projected[b], projected[b + 1]);
        }
        ctx.stroke();
        // Local pointer energy illuminates/deforms only nearby structure.
        if(interaction.energy>.015 || (interaction.rippleStart>=0 && t-interaction.rippleStart<2.4)){
          ctx.beginPath();
          for(let i=0;i<data.segments.length;i+=2){
            const ai=data.segments[i],bi=data.segments[i+1];
            const u=(data.uv[ai*2]+data.uv[bi*2])*.5,v=(data.uv[ai*2+1]+data.uv[bi*2+1])*.5;
            const du=(u-interaction.u)*1.5,dv=(v-interaction.v)*2.8;
            if(Math.exp(-(du*du+dv*dv)*5)*interaction.energy+rippleAt(u,v,t,interaction)<.055)continue;
            ctx.moveTo(projected[ai*3],projected[ai*3+1]);ctx.lineTo(projected[bi*3],projected[bi*3+1]);
          }
          ctx.strokeStyle=day?`rgba(54,111,212,${.09+interaction.energy*.24})`:`rgba(114,160,255,${.09+interaction.energy*.28})`;ctx.lineWidth=.9;ctx.stroke();
        }
        // Ordered silver contours drape over the same evolving surface.
        for (let line=0;line<data.contourLevels.length;line++) {
          const level=data.contourLevels[line];
          ctx.beginPath();
          for (let step=0;step<data.contourSteps;step++) {
            const s=step/(data.contourSteps-1),index=(line*data.contourSteps+step)*3;
            flowContourUV(level,s,t,contourUV);
            surface(contourUV[0],contourUV[1],t,temp,0,interaction);
            project(temp[0],temp[1]+.025,temp[2],contourProjected,index);
            if(step)ctx.lineTo(contourProjected[index],contourProjected[index+1]);
            else ctx.moveTo(contourProjected[index],contourProjected[index+1]);
          }
          const fade=.18*(1-level*.68);
          ctx.strokeStyle=day?`rgba(68,107,155,${fade})`:`rgba(193,209,232,${fade})`;
          ctx.lineWidth=.8;ctx.stroke();
        }
        // Only one contour carries the travelling cobalt light. A smooth envelope
        // fades it at cycle boundaries instead of teleporting a bright endpoint.
        for(let bucket=0;bucket<4;bucket++) {
          ctx.beginPath();
          for(let step=1;step<data.contourSteps;step++) {
            const s=(step-.5)/(data.contourSteps-1),light=contourLight(s,t);
            if(light<.025||Math.min(3,Math.floor(light*4))!==bucket)continue;
            const a=(accentContour*data.contourSteps+step-1)*3,b=a+3;
            ctx.moveTo(contourProjected[a],contourProjected[a+1]);ctx.lineTo(contourProjected[b],contourProjected[b+1]);
          }
          const alpha=.07+bucket*.055;
          ctx.strokeStyle=day?`rgba(40,86,210,${alpha})`:`rgba(122,164,255,${alpha})`;
          ctx.lineWidth=1.15;ctx.stroke();
        }
        for (let i = 0; i < data.particles.length; i += 4) {
          const seed = data.particles[i + 2];
          const v = fract(data.particles[i + 1] + t * (.007 + seed * .005));
          surface(data.particles[i], v, t, temp, 0, interaction);
          project(temp[0], temp[1] + .035, temp[2], temp, 0);
          if (temp[0] < -5 || temp[0] > width + 5 || temp[1] < -5 || temp[1] > height + 5) continue;
          const fade = lifeFade(v) * depthFade(temp[2]) * (1 - v * .75);
          ctx.fillStyle = day ? (seed>.83?`rgba(65,115,207,${fade*.75})`:`rgba(99,135,180,${fade*.6})`) : (seed > .83 ? `rgba(112,158,255,${fade * .75})` : `rgba(209,224,249,${fade * .5})`);
          ctx.beginPath(); ctx.arc(temp[0], temp[1], Math.max(.45, data.particles[i + 3] * 14 / temp[2]), 0, TAU); ctx.fill();
        }
      };
    };

    const setup = async () => {
      const probe = document.createElement('canvas');
      let context = null;
      try { context = probe.getContext('webgl2', { alpha: true, antialias: true, failIfMajorPerformanceCaveat: true }); } catch {}
      if (context) {
        try {
          const THREE = await import('three');
          if (cancelled) { context.getExtension('WEBGL_lose_context')?.loseContext(); return; }
          renderer = new THREE.WebGLRenderer({ canvas: probe, context, alpha: true, antialias: true });
          renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, maxDpr)); renderer.setClearColor(0x000000, 0);
          const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(FOV, 1, .1, 80);
          const uniforms = { time: { value: 0 }, dpr: { value: Math.min(window.devicePixelRatio || 1, maxDpr) }, interaction:{value:new THREE.Vector4(0,.5,0,0)}, ripple:{value:new THREE.Vector4(0,.5,0,0)}, pointer:{value:new THREE.Vector2()}, day:{value:flags.current.theme==='day'?1:0} };
          const hazeGeometry=new THREE.PlaneGeometry(2,2);disposable.add(hazeGeometry);
          const hazeMaterial=new THREE.ShaderMaterial({
            uniforms,transparent:true,depthWrite:false,depthTest:false,
            vertexShader:'varying vec2 tex;void main(){tex=uv;gl_Position=vec4(position.xy,1.0,1.0);}',
            fragmentShader:`uniform float time;uniform vec2 pointer;uniform float day;varying vec2 tex;
              float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
              float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.0-2.0*f);return mix(mix(hash(i),hash(i+vec2(1.0,0.0)),f.x),mix(hash(i+vec2(0.0,1.0)),hash(i+vec2(1.0,1.0)),f.x),f.y);}
              void main(){vec2 q=tex+pointer*0.012;q.x+=time*0.006;q.y-=time*0.003;float n=noise(vec2(q.x*2.1+q.y*1.7,q.y*5.5));n+=noise(vec2(q.x*4.4-q.y*1.8,q.y*10.0))*0.35;float w=pow(max(0.0,n*0.74),3.0);gl_FragColor=vec4(mix(vec3(0.38,0.51,0.78),vec3(0.88,0.95,1.0),day),w*mix(0.1,0.2,day)*(0.8+sin(time*0.16)*0.2));}`
          });disposable.add(hazeMaterial);const haze=new THREE.Mesh(hazeGeometry,hazeMaterial);haze.frustumCulled=false;haze.renderOrder=-100;scene.add(haze);
          const airGeometry=new THREE.BufferGeometry();
          airGeometry.setAttribute('position',new THREE.Float32BufferAttribute(new Float32Array(data.air.length/4*3),3));
          airGeometry.setAttribute('aStar',new THREE.Float32BufferAttribute(data.air,4));disposable.add(airGeometry);
          const airMaterial=new THREE.ShaderMaterial({
            uniforms,transparent:true,depthWrite:false,depthTest:false,blending:THREE.AdditiveBlending,
            vertexShader:'uniform float time;uniform float dpr;uniform float day;attribute vec4 aStar;varying float alpha;void main(){vec3 p=aStar.xyz;p.x+=sin(time*0.08+aStar.w*18.0)*0.12;float life=fract((aStar.y+1.0)/18.0-time*mix(0.001,0.016,day)*(0.5+aStar.w));p.y=life*18.0-1.0;p.y+=sin(time*0.11+aStar.w*12.0)*0.09;vec4 mv=modelViewMatrix*vec4(p,1.0);gl_Position=projectionMatrix*mv;gl_PointSize=clamp((0.7+aStar.w)*18.0/-mv.z,0.8,2.0)*dpr*mix(1.0,1.5,day);alpha=mix(0.12+aStar.w*0.25,0.4+aStar.w*0.4,day)*smoothstep(0.0,0.08,life)*(1.0-smoothstep(0.84,1.0,life))*(1.0-smoothstep(12.0,48.0,-mv.z))*0.64;}',
            fragmentShader:'uniform float day;varying float alpha;void main(){float d=length(gl_PointCoord-0.5);gl_FragColor=vec4(mix(vec3(0.68,0.81,1.0),vec3(0.96,0.985,1.0),day),(1.0-smoothstep(0.1,0.5,d))*alpha);}'
          });disposable.add(airMaterial);const airPoints=new THREE.Points(airGeometry,airMaterial);airPoints.frustumCulled=false;airPoints.renderOrder=-50;scene.add(airPoints);
          const lineUV = new Float32Array(data.segments.length * 2);
          data.segments.forEach((index, i) => { lineUV[i * 2] = data.uv[index * 2]; lineUV[i * 2 + 1] = data.uv[index * 2 + 1]; });
          const lineGeometry = new THREE.BufferGeometry();
          lineGeometry.setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(data.segments.length * 3), 3));
          lineGeometry.setAttribute('aUV', new THREE.Float32BufferAttribute(lineUV, 2)); disposable.add(lineGeometry);
          const lineMaterial = new THREE.ShaderMaterial({
            uniforms, transparent: true, depthWrite: false, depthTest: false,
            vertexShader: `uniform float time; attribute vec2 aUV; varying float depthFade; varying float reaction; ${surfaceGLSL} void main(){vec3 p=architecture(aUV.x,aUV.y,time); vec4 mv=modelViewMatrix*vec4(p,1.0); reaction=localReaction(aUV.x,aUV.y)+rippleAt(aUV.x,aUV.y,time); depthFade=(1.0-aUV.y*0.86)*(1.0-smoothstep(12.0,48.0,-mv.z)); gl_Position=projectionMatrix*mv;}`,
            fragmentShader: 'uniform float day; varying float depthFade; varying float reaction; void main(){vec3 silver=mix(vec3(0.68,0.76,0.88),vec3(0.23,0.39,0.6),day); vec3 cobalt=mix(vec3(0.38,0.58,1.0),vec3(0.12,0.32,0.72),day); gl_FragColor=vec4(mix(silver,cobalt,reaction),depthFade*(0.16+reaction*0.2));}'
          }); disposable.add(lineMaterial); const structure = new THREE.LineSegments(lineGeometry, lineMaterial); structure.frustumCulled=false; scene.add(structure);
          const contourAttributes = new Float32Array(data.contourLevels.length * (data.contourSteps-1) * 2 * 3);
          let contourOffset=0;
          for(let line=0;line<data.contourLevels.length;line++)for(let step=1;step<data.contourSteps;step++)for(const endpoint of [step-1,step]){
            contourAttributes[contourOffset++]=data.contourLevels[line];
            contourAttributes[contourOffset++]=endpoint/(data.contourSteps-1);
            contourAttributes[contourOffset++]=line===accentContour?1:0;
          }
          const contourGeometry=new THREE.BufferGeometry();
          contourGeometry.setAttribute('position',new THREE.Float32BufferAttribute(new Float32Array(contourAttributes.length),3));
          contourGeometry.setAttribute('aContour',new THREE.Float32BufferAttribute(contourAttributes,3));disposable.add(contourGeometry);
          const contourMaterial=new THREE.ShaderMaterial({
            uniforms,transparent:true,depthWrite:false,depthTest:false,
            vertexShader:`uniform float time;attribute vec3 aContour;varying float pathS;varying float accent;varying float visibility;${surfaceGLSL}${flowContourGLSL}
              void main(){vec2 uv=flowContour(aContour.x,aContour.y,time);vec3 p=architecture(uv.x,uv.y,time);p.y+=0.025;vec4 mv=modelViewMatrix*vec4(p,1.0);pathS=aContour.y;accent=aContour.z;visibility=(1.0-uv.y*0.68)*(1.0-smoothstep(12.0,48.0,-mv.z));gl_Position=projectionMatrix*mv;}`,
            fragmentShader:`uniform float time;uniform float day;varying float pathS;varying float accent;varying float visibility;
              void main(){float head=fract(time*0.022);float separation=fract(pathS-head+0.5)-0.5;float wrapFade=smoothstep(0.0,0.07,head)*(1.0-smoothstep(0.93,1.0,head));float light=exp(-pow(separation/0.055,2.0))*wrapFade*accent;float edge=smoothstep(0.0,0.035,pathS)*(1.0-smoothstep(0.965,1.0,pathS));vec3 silver=mix(vec3(0.76,0.82,0.91),vec3(0.27,0.42,0.61),day);vec3 cobalt=mix(vec3(0.48,0.64,1.0),vec3(0.16,0.34,0.82),day);gl_FragColor=vec4(mix(silver,cobalt,light),visibility*edge*(0.18+light*0.26));}`
          });disposable.add(contourMaterial);const contours=new THREE.LineSegments(contourGeometry,contourMaterial);contours.frustumCulled=false;contours.renderOrder=2;scene.add(contours);
          // The surface uses the same parameterization as the structural ribs.
          const surfaceUV = [], indices = [], columns = 35, rows = 40;
          for (let v = 0; v <= rows; v++) for (let u = 0; u <= columns; u++) surfaceUV.push(gridU(u / columns), v / rows);
          for (let v = 0; v < rows; v++) for (let u = 0; u < columns; u++) { const a = v * (columns + 1) + u, b = a + columns + 1; indices.push(a,b,a+1,b,b+1,a+1); }
          const surfaceGeometry = new THREE.BufferGeometry();
          surfaceGeometry.setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(surfaceUV.length / 2 * 3), 3));
          surfaceGeometry.setAttribute('aUV', new THREE.Float32BufferAttribute(surfaceUV, 2)); surfaceGeometry.setIndex(indices); disposable.add(surfaceGeometry);
          const surfaceMaterial = new THREE.ShaderMaterial({
            uniforms, transparent: true, side: THREE.DoubleSide, depthWrite: false,
            vertexShader: `uniform float time; attribute vec2 aUV; varying vec2 param; ${surfaceGLSL} void main(){param=aUV; gl_Position=projectionMatrix*modelViewMatrix*vec4(architecture(aUV.x,aUV.y,time),1.0);}`,
            fragmentShader: 'uniform float day;varying vec2 param; void main(){float louver=step(0.5,fract((param.x+1.0)*4.0)); float fade=1.0-param.y*0.8; gl_FragColor=vec4(mix(vec3(0.56,0.66,0.82),vec3(0.35,0.5,0.68),day),louver*mix(0.03,0.024,day)*fade);}'
          }); disposable.add(surfaceMaterial); const canopy = new THREE.Mesh(surfaceGeometry, surfaceMaterial); canopy.frustumCulled=false; scene.add(canopy);
          const pointGeometry = new THREE.BufferGeometry();
          pointGeometry.setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(data.particles.length / 4 * 3), 3));
          pointGeometry.setAttribute('aParticle', new THREE.Float32BufferAttribute(data.particles, 4)); disposable.add(pointGeometry);
          const pointMaterial = new THREE.ShaderMaterial({
            uniforms, transparent: true, depthWrite: false, depthTest: false, blending: THREE.AdditiveBlending,
            vertexShader: `uniform float time; uniform float dpr; attribute vec4 aParticle; varying vec3 tint; varying float fade; ${surfaceGLSL} void main(){float v=fract(aParticle.y+time*(0.007+aParticle.z*0.005)); vec3 p=architecture(aParticle.x,v,time);p.y+=0.035;vec4 mv=modelViewMatrix*vec4(p,1.0); gl_Position=projectionMatrix*mv;gl_PointSize=clamp(aParticle.w*45.0/-mv.z,1.2,3.5)*dpr;tint=mix(vec3(0.78,0.88,1.0),vec3(0.32,0.55,1.0),max(step(0.83,aParticle.z),localReaction(aParticle.x,v)));fade=(1.0-v*0.75)*smoothstep(0.0,0.08,v)*(1.0-smoothstep(0.84,1.0,v))*(1.0-smoothstep(12.0,48.0,-mv.z))*0.64;}`,
            fragmentShader: 'varying vec3 tint; varying float fade; void main(){float d=length(gl_PointCoord-0.5);float a=(1.0-smoothstep(0.1,0.5,d))*fade*0.75;if(a<0.01)discard;gl_FragColor=vec4(tint,a);}'
          }); disposable.add(pointMaterial); const sparks = new THREE.Points(pointGeometry, pointMaterial); sparks.frustumCulled=false; scene.add(sparks);
          host.appendChild(renderer.domElement); renderer.domElement.setAttribute('aria-hidden', 'true'); host.dataset.renderer = 'webgl';
          resizeScene = (w, h) => { renderer.setSize(w,h); camera.aspect=w/h; camera.updateProjectionMatrix(); };
          drawScene = (t, position) => { uniforms.time.value=t; uniforms.interaction.value.set(interaction.u,interaction.v,interaction.energy,0); uniforms.ripple.value.set(interaction.rippleU,interaction.rippleV,interaction.rippleStart,interaction.rippleStart>=0?1:0); uniforms.day.value=flags.current.theme==='day'?1:0; uniforms.pointer.value.set(pointerX,pointerY); camera.position.set(position.x,position.y,position.z); camera.lookAt(0,-.5,-8); renderer.render(scene,camera); };
        } catch {
          renderer?.dispose(); renderer?.domElement.remove(); renderer=null;
          disposable.forEach(item=>item.dispose()); disposable.clear();
        }
      }
      if (cancelled) return;
      if (!renderer) setupCanvas();
      if (!drawScene) return;
      resizeObserver = new ResizeObserver(resize); resizeObserver.observe(host);
      visibilityObserver = new IntersectionObserver(entries => { visible=entries[0].isIntersecting; visibility(); }); visibilityObserver.observe(hero);
      hero.addEventListener('pointerdown',click,{passive:true}); hero.addEventListener('pointermove',pointer,{passive:true}); hero.addEventListener('pointerleave',leave);
      document.addEventListener('visibilitychange',visibility); reduced.addEventListener('change',preference);
      window.addEventListener('scroll',scroll,{passive:true}); scroll(); resize();
    };
    setup();
    return () => {
      cancelled=true; cancelAnimationFrame(frame); api.current=null;
      resizeObserver?.disconnect(); visibilityObserver?.disconnect();
      hero.removeEventListener('pointerdown',click); hero.removeEventListener('pointermove',pointer); hero.removeEventListener('pointerleave',leave);
      document.removeEventListener('visibilitychange',visibility); reduced.removeEventListener('change',preference);
      window.removeEventListener('scroll',scroll);
      disposable.forEach(item=>item.dispose()); renderer?.dispose(); host.replaceChildren();
    };
  }, []);

  return <div className="live-backdrop" ref={hostRef} aria-hidden="true"/>;
}
