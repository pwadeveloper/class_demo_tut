/* Chalk spot illustrations — single source for the in-app preview (and the eventual port to index.html).
   Namespaced (ck-*) so nothing collides with the app's own ids, classes or CSS variables. */
(function(global){
const f = n => +n.toFixed(2);
const P = (x, y) => `${f(x)} ${f(y)}`;

// Slim quad from `a` towards `b`, ending at `body` (0–1) along the way, plus a zig-zag scribble inside it.
function leg(a, b, halfW, body){
  const dx=b[0]-a[0], dy=b[1]-a[1], len=Math.hypot(dx,dy);
  const nx=-dy/len*halfW, ny=dx/len*halfW;
  const e=[a[0]+dx*body, a[1]+dy*body];
  return {
    end:e, nx, ny,
    d:`M${P(a[0]+nx,a[1]+ny)} L${P(e[0]+nx,e[1]+ny)} L${P(e[0]-nx,e[1]-ny)} L${P(a[0]-nx,a[1]-ny)} Z`,
    hatch:(step, reach, seed)=>{
      let r=seed; const rnd=()=>((r=(r*9301+49297)%233280)/233280-.5);
      const hx=0.86, hy=-0.5; let pts=[], i=0;
      for(let t=0.04; t<=body-0.02; t+=step/len, i++){
        const cx=a[0]+dx*t, cy=a[1]+dy*t, s=(i%2?1:-1)*(reach+rnd()*0.6);
        pts.push(P(cx+hx*s+rnd()*0.3, cy+hy*s+rnd()*0.3));
      }
      return 'M'+pts.join(' L');
    }
  };
}

/* Levels of detail. Stroke values are in drawing units, tuned at `ref` px-per-unit; when a drawing is
   fitted smaller or larger they are rescaled so lines keep the same weight on screen.
   lg: ghost outline + all doodles · md: chunkier, doodles pulled in · xs: compass + hatch only. */
const LOD = {
  lg:{ref:4.17, ln:1.55, ac:.95, arc:1.8, doodle:.85, legW:1.55, step:1.9, reach:2.8, ghost:true,  filter:'ck-chalk',    pi:'', plus:'', leftPlus:true,  doodles:true},
  md:{ref:1.30, ln:2.1,  ac:1.5, arc:2.6, doodle:1.6, legW:2.15, step:2.7, reach:3.4, ghost:false, filter:'ck-chalk-sm', pi:'translate(-2.2 1.2)', plus:'translate(-3.4 -1)', leftPlus:false, doodles:true},
  xs:{ref:.73,  ln:2.6,  ac:1.9, arc:3.1, doodle:0,   legW:2.5,  step:3.2, reach:3.8, ghost:false, filter:'ck-chalk-sm', pi:'', plus:'', leftPlus:false, doodles:false},
};
const lodFor = art => art>=100 ? 'lg' : art>=28 ? 'md' : 'xs';
const DURATION = 1.8;
let uid=0;

// Bounds of the drawing (outline, arc, doodles; hatching sits inside the legs), measured once per variant.
const boxCache = {};
function bounds(key, inner, pad){
  if (boxCache[key]) return boxCache[key];
  const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
  svg.setAttribute('viewBox','0 0 48 48');
  svg.style.cssText='position:absolute;left:-9999px;top:0;width:48px;height:48px;visibility:hidden';
  svg.innerHTML=`<g>${inner}</g>`; document.body.appendChild(svg);
  const b=svg.firstChild.getBBox(); svg.remove();
  return boxCache[key]={x:b.x-pad, y:b.y-pad, w:b.width+pad*2, h:b.height+pad*2};
}

/* compass(px, {art, arc, lod})
   px  – size of the svg box · art – how big the drawing itself should be (its longest side, in px),
   centred in the box with the rest left as breathing room · arc – include the drawn arc. */
function compass(px=64, opts={}){
  const art = opts.art ?? Math.round(px*.55), arc = opts.arc ?? true;
  const o0 = LOD[opts.lod || lodFor(art)], id='ck'+(++uid);
  const hinge=[23,9], needle=[15,30.5], tip=[30,31];

  // Pass 1: rough bounds with tuned weights → scale; pass 2: rebuild with on-screen-constant weights.
  const build=(k, measuring)=>{
    const o={...o0, ln:o0.ln*k, ac:o0.ac*k, arc:o0.arc*k, doodle:o0.doodle*k, step:o0.step*k,
             legW:o0.legW*Math.sqrt(k), reach:o0.reach*Math.sqrt(k)};
    const L=leg([22.2,10.6], needle, o.legW, .84);
    const R=leg([23.8,10.6], tip, o.legW+.05, .72);
    // Timeline (unscaled): outline 0–.92 · hatch .85–1.5 · arc 1.5–2.25 · doodles after.
    const dz = arc ? 0 : -.65;
    const end = o.doodles ? (arc ? 2.66 : 2.01) : (arc ? 2.25 : 1.5);
    const K = DURATION/end;
    const s=(at,t)=>`style="--at:${f(at*K)}s;--t:${f(t*K)}s"`;
    const outline=(gx=0,gy=0,op=1,lag=0)=>`
      <g transform="translate(${gx} ${gy})" opacity="${op}">
        <path class="ln d" pathLength="1" stroke-width="${f(o.ln)}" d="${L.d}" ${s(0+lag,.45)}/>
        <path class="ln d" pathLength="1" stroke-width="${f(o.ln)}" d="${R.d}" ${s(.12+lag,.45)}/>
        <circle class="ln d" pathLength="1" stroke-width="${f(o.ln)}" cx="${hinge[0]}" cy="${hinge[1]}" r="2.4" ${s(.4+lag,.3)}/>
        <path class="ln d" pathLength="1" stroke-width="${f(o.ln)}" d="M23 6.5 L23 3.4" ${s(.6+lag,.15)}/>
        <path class="ln d" pathLength="1" stroke-width="${f(o.ln)}" d="M${P(...L.end)} L${P(...needle)}" ${s(.66+lag,.18)}/>
        <path class="ln d" pathLength="1" stroke-width="${f(o.ln)}" d="M${P(R.end[0]+R.nx,R.end[1]+R.ny)} L${P(...tip)} L${P(R.end[0]-R.nx,R.end[1]-R.ny)}" ${s(.7+lag,.22)}/>
      </g>`;
    const arcPath = !arc ? '' : `<path class="ac d" pathLength="1" stroke-width="${f(o.arc)}" d="M30 31 A15 15 0 0 1 7.5 43.5" ${s(1.5,.75)}/>`;
    const doodles = !o.doodles ? '' : `
        <path class="ln d" pathLength="1" stroke-width="${f(o.doodle)}" opacity=".8" transform="${o.pi}" d="M33.4 10.4 Q37 9.6 40.6 9.9 M35.6 10.3 L34.9 15.4 M38.5 10.1 Q38.1 13.6 39.6 15.2" ${s(2.2+dz,.35)}/>
        <path class="ac d" pathLength="1" stroke-width="${f(o.doodle)}" transform="${o.plus}" d="M41 23 L41 26.4 M39.3 24.7 L42.7 24.7" ${s(2.4+dz,.18)}/>
        ${o.leftPlus ? `<path class="ln d" pathLength="1" stroke-width="${f(o.doodle)}" opacity=".65" d="M6 18.5 L6 21 M4.75 19.75 L7.25 19.75" ${s(2.5+dz,.16)}/>` : ''}`;
    if (measuring) return {inner: outline()+arcPath+doodles, pad: Math.max(o.ln, o.arc*(arc?1:0))/2 + .5};
    return `
      <defs><clipPath id="${id}L"><path d="${L.d}"/></clipPath><clipPath id="${id}R"><path d="${R.d}"/></clipPath></defs>
      <g filter="url(#${o.filter})">
        ${outline()}
        ${o.ghost ? outline(.35,.28,.45,.08) : ''}
        <path class="ac d" pathLength="1" stroke-width="${f(o.ac)}" clip-path="url(#${id}L)" d="${L.hatch(o.step,o.reach,3)}" ${s(.85,.5)}/>
        <path class="ac d" pathLength="1" stroke-width="${f(o.ac)}" clip-path="url(#${id}R)" d="${R.hatch(o.step,o.reach,7)}" ${s(1.05,.45)}/>
        ${arcPath}
        ${doodles}
      </g>`;
  };
  const fit=k=>{ const m=build(k,true); return bounds(`${o0===LOD.lg?'lg':o0===LOD.md?'md':'xs'}|${arc}|${f(k)}`, m.inner, m.pad); };
  let b=fit(1); let k=Math.sqrt(o0.ref/(art/Math.max(b.w,b.h)));   // part-way: smaller drawings get slightly finer lines, keeping the outline open
  k=Math.round(k*20)/20; b=fit(k);                       // re-measure with the final weights
  const scale=art/Math.max(b.w,b.h), side=px/scale;      // units shown across the whole box
  const cx=b.x+b.w/2, cy=b.y+b.h/2;
  const vb=`${f(cx-side/2)} ${f(cy-side/2)} ${f(side)} ${f(side)}`;
  return `<svg class="ck-spot" viewBox="${vb}" width="${px}" height="${px}" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Chalk drawing of a compass${arc?' drawing an arc':''}">
    ${build(k,false)}
  </svg>`;
}

/* Chalkboard surface. `ghost` is subject-specific faint writing (maths here). */
const GHOST = {
  maths:`<path d="M8 10 l3 4 m0 -4 l-3 4  M14 9.5 q1.2 -1 2 .2 q-.3 1 -2 2.4 h2.4  M20 12 h3 m-1.5 -1.5 v3  M26 11 h3 m-3 1.6 h3"/>
         <path d="M70 88 q2 -3 4 0 q-2 3 -4 0 m6 -2 v4 m3 -2 h4 m-2 -2 v4 M88 86 q2 -2 3 1 q-1 3 -3 2"/>`,
};
function board(ghost='maths'){
  return `<svg class="ck-board" aria-hidden="true">
    <rect width="100%" height="100%" fill="#000" filter="url(#ck-mottle)"/>
    <rect width="100%" height="100%" fill="#000" filter="url(#ck-dust)"/>
    <rect y="82%" width="100%" height="18%" fill="url(#ck-tray)"/>
    <rect width="100%" height="100%" fill="url(#ck-vignette)"/>
  </svg>
  <svg class="ck-board" viewBox="0 0 100 100" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    <g filter="url(#ck-blur)" fill="none" stroke="#fff" stroke-linecap="round">
      <path d="M-8 24 Q30 10 62 22 T114 14" stroke-width="13" opacity=".055"/>
      <path d="M-12 76 Q24 62 56 74 T118 64" stroke-width="17" opacity=".045"/>
      <path d="M64 -8 Q78 26 108 36" stroke-width="10" opacity=".035"/>
    </g>
    <g fill="none" stroke="#fff" stroke-width=".7" stroke-linecap="round" opacity=".085" filter="url(#ck-soft)">${GHOST[ghost]||''}</g>
  </svg>`;
}

const DEFS = `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>
  <filter id="ck-chalk" x="-15%" y="-15%" width="130%" height="130%">
    <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="4" result="wob"/>
    <feDisplacementMap in="SourceGraphic" in2="wob" scale="0.9" xChannelSelector="R" yChannelSelector="G" result="d"/>
    <feTurbulence type="fractalNoise" baseFrequency="1.3 3.2" numOctaves="2" seed="9" result="grain"/>
    <feColorMatrix in="grain" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  -2.2 0 0 0 2.15" result="mask"/>
    <feComposite in="d" in2="mask" operator="in"/>
  </filter>
  <filter id="ck-chalk-sm" x="-15%" y="-15%" width="130%" height="130%">
    <feTurbulence type="fractalNoise" baseFrequency="0.7" numOctaves="1" seed="4" result="wob"/>
    <feDisplacementMap in="SourceGraphic" in2="wob" scale="0.6" xChannelSelector="R" yChannelSelector="G" result="d"/>
    <feTurbulence type="fractalNoise" baseFrequency="1.1 2" numOctaves="1" seed="9" result="grain"/>
    <feColorMatrix in="grain" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  -1.3 0 0 0 1.75" result="mask"/>
    <feComposite in="d" in2="mask" operator="in"/>
  </filter>
  <filter id="ck-dust" x="0" y="0" width="100%" height="100%">
    <feTurbulence type="fractalNoise" baseFrequency="0.75" numOctaves="2" seed="11" result="n"/>
    <feColorMatrix in="n" type="matrix" values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  7 0 0 0 -4.6" result="specks"/>
    <feTurbulence type="fractalNoise" baseFrequency="0.012" numOctaves="2" seed="21" result="m"/>
    <feColorMatrix in="m" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  3 0 0 0 -1.1" result="clusters"/>
    <feComposite in="specks" in2="clusters" operator="in" result="dust"/>
    <feComponentTransfer in="dust"><feFuncA type="linear" slope="0.4"/></feComponentTransfer>
  </filter>
  <filter id="ck-mottle" x="0" y="0" width="100%" height="100%">
    <feTurbulence type="fractalNoise" baseFrequency="0.018" numOctaves="3" seed="5" result="n"/>
    <feColorMatrix in="n" type="matrix" values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 1.4 -0.55"/>
    <feComponentTransfer><feFuncA type="linear" slope="0.09"/></feComponentTransfer>
  </filter>
  <filter id="ck-blur" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="4"/></filter>
  <filter id="ck-soft"><feGaussianBlur stdDeviation="0.35"/></filter>
  <radialGradient id="ck-vignette" cx="50%" cy="45%" r="75%"><stop offset="60%" stop-color="#000" stop-opacity="0"/><stop offset="100%" stop-color="#000" stop-opacity=".28"/></radialGradient>
  <linearGradient id="ck-tray" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#fff" stop-opacity=".09"/></linearGradient>
</defs></svg>`;

const CSS = `
  :root{--ck-chalk:#f3f1ea;--ck-accent:#e2457a;--ck-board:#22262a;--ck-tex:.85}
  .ck-spot{display:block;position:relative;z-index:1}
  .ck-spot .ln{stroke:var(--ck-chalk);fill:none;stroke-linecap:round;stroke-linejoin:round}
  .ck-spot .ac{stroke:var(--ck-accent);fill:none;stroke-linecap:round;stroke-linejoin:round}
  .ck-spot.anim .d{stroke-dasharray:1 1;animation:ck-draw var(--t,.4s) ease-out var(--at,0s) both}
  @keyframes ck-draw{from{stroke-dashoffset:1;opacity:0}1%{opacity:1}to{stroke-dashoffset:0;opacity:1}}
  @media (prefers-reduced-motion: reduce){.ck-spot.anim .d{animation:none}}
  .ck-board{position:absolute;inset:0;width:100%;height:100%;pointer-events:none;opacity:var(--ck-tex)}
`;

function play(svg){ svg.classList.remove('anim'); svg.getBoundingClientRect(); svg.classList.add('anim'); }

global.ChalkSpot = { compass, board, play, DEFS, CSS, lodFor };
})(window);
