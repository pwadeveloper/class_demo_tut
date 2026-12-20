/* Chalk spot illustrations — single source for the prototypes and the port to index.html.
   Each subject is a chalk drawing (white outline + one hatched accent colour) on a chalkboard tile.
   Namespaced (ck-*) so nothing collides with the app's own ids, classes or CSS variables. */
(function(global){
const f = n => +(+n).toFixed(2);
const P = (x, y) => `${f(x)} ${f(y)}`;
const rng = seed => { let r=seed; return () => ((r=(r*9301+49297)%233280)/233280-.5); };
const circ = (cx, cy, r) => `M${P(cx+r,cy)} A${f(r)} ${f(r)} 0 1 1 ${P(cx-r,cy)} A${f(r)} ${f(r)} 0 1 1 ${P(cx+r,cy)}`;

// Slim quad from `a` towards `b`, ending at `body` (0–1) along the way, plus a zig-zag scribble inside it.
function leg(a, b, halfW, body){
  const dx=b[0]-a[0], dy=b[1]-a[1], len=Math.hypot(dx,dy);
  const nx=-dy/len*halfW, ny=dx/len*halfW;
  const e=[a[0]+dx*body, a[1]+dy*body];
  return {
    end:e, nx, ny,
    d:`M${P(a[0]+nx,a[1]+ny)} L${P(e[0]+nx,e[1]+ny)} L${P(e[0]-nx,e[1]-ny)} L${P(a[0]-nx,a[1]-ny)} Z`,
    hatch:(step, reach, seed)=>{
      const rnd=rng(seed); const hx=0.86, hy=-0.5; let pts=[], i=0;
      for(let t=0.04; t<=body-0.02; t+=step/len, i++){
        const cx=a[0]+dx*t, cy=a[1]+dy*t, s=(i%2?1:-1)*(reach+rnd()*0.6);
        pts.push(P(cx+hx*s+rnd()*0.3, cy+hy*s+rnd()*0.3));
      }
      return 'M'+pts.join(' L');
    }
  };
}

// Loose diagonal scribble covering a box (meant to be clipped to a shape). Runs along x, or along y.
function zigzag(x0, y0, x1, y1, step, seed, vertical=false){
  const rnd=rng(seed), pts=[]; let i=0;
  if(!vertical) for(let x=x0; x<=x1+.01; x+=step, i++) pts.push(P(x+(i%2?step*.6:0)+rnd()*.4, (i%2?y1+1:y0-1)+rnd()*.5));
  else          for(let y=y0; y<=y1+.01; y+=step, i++) pts.push(P((i%2?x1+1:x0-1)+rnd()*.5, y+(i%2?step*.6:0)+rnd()*.4));
  return 'M'+pts.join(' L');
}

/* Levels of detail. Stroke values are in drawing units, tuned at `ref` px-per-unit; fitted drawings
   rescale them part-way so lines keep about the same weight on screen.
   lg: ghost outline + all doodles · md: chunkier · xs: main object only (no doodles, no action). */
const LOD = {
  lg:{ref:4.17, ln:1.55, ac:.95, arc:1.8, doodle:.85, legW:1.55, step:1.9, reach:2.8, ghost:true,  filter:'ck-chalk',    doodles:true},
  md:{ref:1.30, ln:2.1,  ac:1.5, arc:2.6, doodle:1.6, legW:2.15, step:2.7, reach:3.4, ghost:false, filter:'ck-chalk-sm', doodles:true},
  xs:{ref:.73,  ln:2.6,  ac:1.9, arc:3.1, doodle:0,   legW:2.5,  step:3.2, reach:3.8, ghost:false, filter:'ck-chalk-sm', doodles:false},
};
const lodFor = art => art>=100 ? 'lg' : art>=28 ? 'md' : 'xs';
const DURATION = 1.5;

/* Timeline (seconds before scaling to DURATION): outline 0–.9 · hatching .85–1.5 ·
   action stroke 1.5–2.25 (Subjects cards only) · doodles 2.2–2.6 (pulled forward when there's no action). */

/* Each drawing: draw(c) → {defs, outline, fill, action, doodles}. In 48×48 units; the fitter centres it.
   c.ln / c.dl: chalk lines · c.ha: accent hatching · c.act: accent action stroke · c.da: accent doodle.
   c.D(t) shifts doodle timing when the action stroke is left out. */
const DRAW = {
  // Mathematics — compass drawing an arc, π and +
  compass(c){
    const {o,id}=c, hinge=[23,9], needle=[15,30.5], tip=[30,31];
    const L=leg([22.2,10.6], needle, o.legW, .84), R=leg([23.8,10.6], tip, o.legW+.05, .72);
    const md=c.lod==='md';
    return {
      defs:`<clipPath id="${id}L"><path d="${L.d}"/></clipPath><clipPath id="${id}R"><path d="${R.d}"/></clipPath>`,
      outline: c.ln(L.d,0,.45) + c.ln(R.d,.12,.45) + c.ln(circ(...hinge,2.4),.4,.3) + c.ln('M23 6.5 L23 3.4',.6,.15)
        + c.ln(`M${P(...L.end)} L${P(...needle)}`,.66,.18)
        + c.ln(`M${P(R.end[0]+R.nx,R.end[1]+R.ny)} L${P(...tip)} L${P(R.end[0]-R.nx,R.end[1]-R.ny)}`,.7,.22),
      fill: c.ha(L.hatch(o.step,o.reach,3),.85,.5,`clip-path="url(#${id}L)"`) + c.ha(R.hatch(o.step,o.reach,7),1.05,.45,`clip-path="url(#${id}R)"`),
      action: c.act('M30 31 A15 15 0 0 1 7.5 43.5',1.5,.75),
      doodles: c.dl('M33.4 10.4 Q37 9.6 40.6 9.9 M35.6 10.3 L34.9 15.4 M38.5 10.1 Q38.1 13.6 39.6 15.2',c.D(2.2),.35,`opacity=".8"${md?' transform="translate(-2.2 1.2)"':''}`)
        + c.da('M41 23 L41 26.4 M39.3 24.7 L42.7 24.7',c.D(2.4),.18, md?'transform="translate(-3.4 -1)"':'')
        + (c.lod==='lg' ? c.dl('M6 18.5 L6 21 M4.75 19.75 L7.25 19.75',c.D(2.5),.16,'opacity=".65"') : ''),
    };
  },

  // English — fountain pen nib writing a line, “Aa” and a quote mark
  pen(c){
    const {o,id}=c, body='M20 6 L28 6 L29 16 Q28.6 22.5 24 35 Q19.4 22.5 19 16 Z', rot='transform="rotate(35 24 21)"';
    return {
      defs:`<clipPath id="${id}N"><path d="${body}"/></clipPath>`,
      outline:`<g ${rot}>` + c.ln(body,0,.6) + c.ln('M19.5 10.5 L28.5 10.5',.45,.15) + c.ln('M24 35 L24 23',.6,.15) + c.ln(circ(24,20.5,1.5),.7,.2) + `</g>`,
      fill:`<g ${rot}>` + c.ha(zigzag(18.5,11.4,29.5,35,o.step,5,true),.85,.6,`clip-path="url(#${id}N)"`) + `</g>`,
      action: c.act('M16 32.5 C18 37 20.5 37 22 33.5 S26 30 28 34 S32.5 37.5 34 33.5 S37.5 31 39.5 34',1.5,.75),
      doodles: c.dl('M9 15 L11.6 8.4 L14.2 15 M10.1 12.6 L13.1 12.6 M19.2 12.2 Q17.4 10.6 16.2 12.3 Q15.2 14.4 16.9 15 Q18.4 15.3 19.2 13.6 M19.2 11.6 L19.4 15.1',c.D(2.2),.35,'opacity=".8"')
        + c.da('M36.6 20.8 Q37.6 21.6 36.6 23.4 M39 20.8 Q40 21.6 39 23.4',c.D(2.4),.18),
    };
  },

  // Biology — DNA double helix with a twist arrow and a tiny cell (icon key stays 'leaf' so saved subjects keep working)
  leaf(c){
    const {o}=c, y0=5, y1=37, amp=5.4, per=13.5, cx=24;
    const strand=ph=>{ let d=''; for(let y=y0; y<=y1+.01; y+=1){ const x=cx+amp*Math.sin(2*Math.PI*(y-y0)/per+ph); d+=(d?' L':'M')+P(x,y); } return d; };
    let rungs=''; const rnd=rng(11);
    for(let y=y0+1.2; y<y1-.5; y+=Math.max(2.2,o.step*.95)){
      const sn=Math.sin(2*Math.PI*(y-y0)/per); if(Math.abs(sn)<.4) continue;
      const a=cx+amp*sn*.78, b=cx-amp*sn*.78; rungs+=`M${P(a,y+rnd()*.3)} L${P(b,y+rnd()*.3)} `;
    }
    const rot='transform="rotate(-14 24 21)"';
    return {
      outline:`<g ${rot}>` + c.ln(strand(0),0,.6) + c.ln(strand(Math.PI),.15,.6) + `</g>`,
      fill:`<g ${rot}>` + c.ha(rungs.trim(),.85,.65) + `</g>`,
      action: c.act('M13 41 Q24 46.5 35 41 M35 41 L31.6 40.4 M35 41 L33.8 44.2',1.5,.75),
      doodles: c.dl(circ(38.5,11,3.6),c.D(2.2),.35,'opacity=".8"') + c.da(circ(39.2,10.4,1.1),c.D(2.4),.18),
    };
  },

  // Chemistry — conical flask, half full, bubbles rising, “H₂O” and a benzene ring
  flask(c){
    const {o,id}=c;
    const liquid='M15.8 26 L12.5 33 Q11 37 15 37 L33 37 Q37 37 35.5 33 L32.2 26 Z';
    return {
      defs:`<clipPath id="${id}F"><path d="${liquid}"/></clipPath>`,
      outline: c.ln('M20.5 6 L20.5 16 L12.5 33 Q11 37 15 37 L33 37 Q37 37 35.5 33 L27.5 16 L27.5 6',0,.7)
        + c.ln('M18.8 6 L29.2 6',.55,.15) + c.ln('M15.8 26 Q20 24.8 24 26 T32.2 26',.65,.2) + c.ln('M20.5 10.5 L22.6 10.5 M20.5 13.5 L22 13.5',.78,.14),
      fill: c.ha(zigzag(11,25,37,37.5,o.step,9),.85,.65,`clip-path="url(#${id}F)"`),
      action: c.act(circ(23.2,1.4,1.4)+' '+circ(26.4,-2.6,1)+' '+circ(23.6,-6,.75),1.5,.75),
      doodles: c.dl('M31.5 8 L31.5 13.5 M35.2 8 L35.2 13.5 M31.5 10.75 L35.2 10.75 M36.4 12.2 Q37.2 11.3 37.9 12.2 Q37.9 13 36.3 14.1 L38.1 14.1 M43.8 10.75 A2.5 2.75 0 1 1 38.8 10.75 A2.5 2.75 0 1 1 43.8 10.75',c.D(2.2),.35,'opacity=".8"')
        + c.da('M40 23.5 L42.4 24.9 L42.4 27.7 L40 29.1 L37.6 27.7 L37.6 24.9 Z',c.D(2.4),.18),
    };
  },

  // Physics — atom with a moving electron, a wave and a lightning bolt
  atom(c){
    const {o,id}=c, orbit='M9 24 A15 5.8 0 1 0 39 24 A15 5.8 0 1 0 9 24';
    return {
      defs:`<clipPath id="${id}A"><circle cx="24" cy="24" r="3.6"/></clipPath>`,
      outline: c.ln(orbit,0,.55) + c.ln(orbit,.15,.55,'transform="rotate(60 24 24)"') + c.ln(orbit,.3,.55,'transform="rotate(120 24 24)"')
        + c.ln(circ(24,24,3.6),.6,.25),
      fill: c.ha(zigzag(20,20,28,28,o.step*.8,4),.85,.5,`clip-path="url(#${id}A)"`),
      action: c.act('M10.2 21.2 A15 5.8 0 0 1 33 19.4 M36.2 20.6 m-1.3 0 a1.3 1.3 0 1 0 2.6 0 a1.3 1.3 0 1 0 -2.6 0',1.5,.75),
      doodles: c.dl('M32.5 6.5 Q34 3.5 35.5 6.5 T38.5 6.5 T41.5 6.5',c.D(2.2),.35,'opacity=".8"')
        + c.da('M43 11 L40.6 15.6 L43.4 15.6 L41 20.2',c.D(2.4),.18),
    };
  },

  // History — scroll with writing, a wax seal, “BC” and an hourglass (icon key stays 'column')
  column(c){
    const {o,id}=c;
    const roll=y=>`M14 ${y} L32 ${y} Q35 ${y} 35 ${y+2.5} Q35 ${y+5} 32 ${y+5} L14 ${y+5} Q11 ${y+5} 11 ${y+2.5} Q11 ${y} 14 ${y} Z`;
    const rot='transform="rotate(-8 23 22)"';
    return {
      defs:`<clipPath id="${id}S"><path d="${roll(6)}"/><path d="${roll(33)}"/></clipPath>`,
      outline:`<g ${rot}>` + c.ln(roll(6),0,.4) + c.ln('M14 11 L14 33 M32 11 L32 33',.25,.35) + c.ln(roll(33),.4,.4)
        + c.ln('M14 6 Q16.4 8.5 14 11 M14 33 Q16.4 35.5 14 38',.62,.15) + c.ln('M17.5 16 L28.5 16 M17.5 20 L26.5 20 M17.5 24 L28.5 24 M17.5 28 L24.5 28',.7,.3,'opacity=".75"') + `</g>`,
      fill:`<g ${rot}>` + c.ha(zigzag(11,6,35,11,o.step,6),.85,.3,`clip-path="url(#${id}S)"`) + c.ha(zigzag(11,33,35,38,o.step,8),1.1,.3,`clip-path="url(#${id}S)"`) + `</g>`,
      action: c.act(circ(30.6,40,2.7)+' M29.3 42.6 L28.7 45.4 M31.9 42.6 L32.5 45.4',1.5,.75),
      doodles: c.dl('M37.5 8.5 L37.5 14.5 M37.5 8.5 L39 8.5 Q40.8 8.5 40.8 10 Q40.8 11.5 39 11.5 L37.5 11.5 M39 11.5 L39.3 11.5 Q41.3 11.5 41.3 13 Q41.3 14.5 39.3 14.5 L37.5 14.5 M46 9.3 Q45 8.3 43.8 8.5 Q42 9 42 11.5 Q42 14 43.8 14.5 Q45 14.7 46 13.7',c.D(2.2),.35,'opacity=".8"')
        + c.da('M38.5 21 L42.5 21 L38.5 27 L42.5 27 Z',c.D(2.4),.18),
    };
  },

  // Geography — desk globe with land, a dotted flight path, a north arrow and a map pin
  globe(c){
    const {o,id}=c;
    const land1='M13.6 15 Q16.5 11 21 13 Q23 16 20 19 Q19 23 16 22 Q13 20.5 13.6 15 Z', land2='M24.5 24 Q28.6 23 30.6 26 Q29.6 30 26.6 31 Q23.6 30 24.5 24 Z';
    // dashed arc as separate segments, so it still draws on
    let dash=''; const q=t=>[(1-t)**2*7+2*(1-t)*t*12+t*t*40, (1-t)**2*31+2*(1-t)*t*(-6)+t*t*14];
    for(let t=0; t<.96; t+=.075){ dash+=`M${P(...q(t))} L${P(...q(t+.04))} `; }
    return {
      defs:`<clipPath id="${id}G"><path d="${land1}"/><path d="${land2}"/></clipPath>`,
      outline: c.ln(circ(22,21,12),0,.5) + c.ln('M22 9 A5 12 0 0 0 22 33 A5 12 0 0 0 22 9',.3,.35) + c.ln('M10 21 L34 21',.45,.15)
        + c.ln('M9.2 26.5 A13.6 13.6 0 0 0 32.6 30.6',.55,.2) + c.ln('M22 34.6 L22 38.4 M16.5 38.6 L27.5 38.6',.7,.2),
      fill: c.ha(zigzag(12.5,10.5,23,23,o.step,2),.85,.35,`clip-path="url(#${id}G)"`) + c.ha(zigzag(23.5,22.5,31,31.5,o.step,5),1.15,.3,`clip-path="url(#${id}G)"`),
      action: c.act(dash.trim(),1.5,.75),
      doodles: c.dl('M38.6 8.2 L38.6 4.2 L41.4 8.2 L41.4 4.2 M40 20 L40 10.8 M38.2 12.7 L40 10.8 L41.8 12.7',c.D(2.2),.35,'opacity=".8"')
        + c.da('M28.6 18.6 Q26.4 16.2 26.4 14.6 A2.2 2.2 0 1 1 30.8 14.6 Q30.8 16.2 28.6 18.6 Z',c.D(2.4),.18),
    };
  },
};

// Per-subject accent and aria label. Keys are the app's existing icon names.
const SUBJECT = {
  compass:{accent:'#e2457a', label:'a compass drawing an arc'},
  pen:    {accent:'#4fb0ec', label:'a fountain pen nib writing'},
  leaf:   {accent:'#74c66a', label:'a DNA double helix'},
  flask:  {accent:'#f2b23a', label:'a conical flask of bubbling liquid'},
  atom:   {accent:'#9d80f2', label:'an atom'},
  column: {accent:'#e8733f', label:'a scroll'},
  globe:  {accent:'#35c3b0', label:'a desk globe'},
};

let uid=0;
// Bounds of the drawing (outline, action, doodles; hatching sits inside), measured once per variant.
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

/* draw(icon, px, {art, action, lod})
   px – size of the svg box · art – size of the drawing itself (longest side, px), centred with the rest as
   breathing room · action – include the card-only action stroke (the compass arc, the pen's line…). */
function draw(icon, px=64, opts={}){
  const make=DRAW[icon]; if(!make) return '';
  const art=opts.art ?? Math.round(px*.55), action=opts.action ?? opts.arc ?? true;
  const lodKey=opts.lod || lodFor(art), o0=LOD[lodKey], id='ck'+(++uid);
  const withAction = action && lodKey!=='xs';

  const build=(k, measuring)=>{
    const o={...o0, ln:o0.ln*k, ac:o0.ac*k, arc:o0.arc*k, doodle:o0.doodle*k, step:o0.step*k,
             legW:o0.legW*Math.sqrt(k), reach:o0.reach*Math.sqrt(k)};
    let end=0, lag=0;
    const s=(at,t)=>{ end=Math.max(end,at+t); return `style="--at:${f(at+lag)};--t:${f(t)}"`; };
    const mk=(cls,w)=>(d,at,t,x='')=>`<path class="${cls} d" pathLength="1" stroke-width="${f(o[w])}" d="${d}" ${s(at,t)} ${x}/>`;
    const c={o, id, lod:lodKey, D:t=>t+(withAction?0:-.65),
             ln:mk('ln','ln'), ha:mk('ac','ac'), act:mk('ac','arc'), dl:mk('ln','doodle'), da:mk('ac','doodle')};
    const p=make(c);
    const act = withAction ? p.action : '', dood = o.doodles ? p.doodles : '';
    if (measuring) return {inner:p.outline+act+dood, pad:Math.max(o.ln, withAction?o.arc:0)/2+.5};
    // Length = the last stroke actually drawn (the card-only action is built even when left out, so don't use `end`).
    let last=0; for(const m of (p.outline+(p.fill||'')+act+dood).matchAll(/--at:([\d.-]+);--t:([\d.]+)/g)) last=Math.max(last,+m[1]+ +m[2]);
    let ghost='';
    if (o.ghost){ lag=.08; ghost=`<g transform="translate(.35 .28)" opacity=".45">${make(c).outline}</g>`; lag=0; }
    return {end:last, body:`<defs>${p.defs||''}</defs>
      <g filter="url(#${o.filter})">${p.outline}${ghost}${p.fill||''}${act}${dood}</g>`};
  };
  const fit=k=>{ const m=build(k,true); return bounds(`${icon}|${lodKey}|${withAction}|${f(k)}`, m.inner, m.pad); };
  let b=fit(1), k=Math.sqrt(o0.ref/(art/Math.max(b.w,b.h)));   // part-way: smaller drawings get slightly finer lines
  k=Math.round(k*20)/20; b=fit(k);
  const scale=art/Math.max(b.w,b.h), side=px/scale, cx=b.x+b.w/2, cy=b.y+b.h/2;
  const {end, body}=build(k,false), meta=SUBJECT[icon]||{};
  return `<svg class="ck-spot" viewBox="${f(cx-side/2)} ${f(cy-side/2)} ${f(side)} ${f(side)}" width="${px}" height="${px}" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Chalk drawing of ${meta.label||icon}" style="--ck-accent:${meta.accent};--k:${(DURATION/end).toFixed(4)}">${body}</svg>`;
}
const compass=(px,opts)=>draw('compass',px,opts);   // kept for the earlier preview pages

/* Chalkboard surface, with faint subject-specific ghost writing. */
const GHOST = {
  compass:`<path d="M8 10 l3 4 m0 -4 l-3 4  M14 9.5 q1.2 -1 2 .2 q-.3 1 -2 2.4 h2.4  M20 12 h3 m-1.5 -1.5 v3  M26 11 h3 m-3 1.6 h3"/>
         <path d="M70 88 q2 -3 4 0 q-2 3 -4 0 m6 -2 v4 m3 -2 h4 m-2 -2 v4 M88 86 q2 -2 3 1 q-1 3 -3 2"/>`,
  pen:`<path d="M8 12 q2 -4 4 0 q2 4 4 0 q2 -4 4 0 q2 4 4 0 M8 17 h12"/>
       <path d="M64 87 q2 -3 4 0 t4 0 t4 0 m3 -3 v5 m3 -5 q3 0 3 2.5 t-3 2.5"/>`,
  leaf:`<path d="M10 12 a4 4 0 1 0 8 0 a4 4 0 1 0 -8 0 M13 12 a1 1 0 1 0 2 0 a1 1 0 1 0 -2 0 M22 12 h5 m-2 -2 l2 2 l-2 2"/>
        <path d="M70 84 v6 m3 -6 l3 6 l3 -6 M84 84 q-3 0 -3 3 t3 3 M88 84 v6 h3"/>`,
  flask:`<path d="M10 9 l3 -1.7 l3 1.7 v3.4 l-3 1.7 l-3 -1.7 Z  M20 11 h3 m-1.5 -1.5 v3 M26 9 v4 m2.5 -4 v4 m-2.5 -2 h2.5"/>
         <path d="M68 87 h6 m-2 -2 l2 2 l-2 2 M80 85 q-2.5 0 -2.5 2.5 t2.5 2.5 M85 87.5 a2.5 2.5 0 1 0 .1 0"/>`,
  atom:`<path d="M8 9 v6 M8 9 h3 M8 12 h2 M14 11 h3 M14 13 h3 M20 15 v-4 q1.5 -1 3 0 v4 m0 -4 q1.5 -1 3 0 v4 M33 12 q-1.5 -1.5 -3 0 q-1 2 .5 2.8 q1.6 .4 2.5 -1.2 M33 11.4 v3.6"/>
        <path d="M66 87 q2 -3 4 0 t4 0 t4 0 t4 0 M86 84 v6"/>`,
  column:`<path d="M8 12 h20 M10 10 v4 M17 10 v4 M24 10 v4"/>
          <path d="M70 84 v6 m0 -6 h2 q2 0 2 1.5 t-2 1.5 h-2 m2 0 q2.3 0 2.3 1.5 t-2.3 1.5 h-2 M82 84.5 q-3 -1 -3 2.5 t3 2.5"/>`,
  globe:`<path d="M8 10 q8 -3 16 0 M8 14 q8 -3 16 0 M12 7 v10 M19 7 v10"/>
         <path d="M72 90 v-7 m-2 2 l2 -2 l2 2 M80 89 v-5 l3 5 v-5"/>`,
};
GHOST.maths = GHOST.compass;
function board(ghost='compass'){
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
  .ck-spot.anim .d{stroke-dasharray:1 1;animation:ck-draw calc(var(--t,.4)*var(--k,1)*1s) ease-out calc(var(--at,0)*var(--k,1)*1s) both}
  @keyframes ck-draw{from{stroke-dashoffset:1;opacity:0}1%{opacity:1}to{stroke-dashoffset:0;opacity:1}}
  @media (prefers-reduced-motion: reduce){.ck-spot.anim .d{animation:none}}
  .ck-board{position:absolute;inset:0;width:100%;height:100%;pointer-events:none;opacity:var(--ck-tex)}
`;

function play(svg){ svg.classList.remove('anim'); svg.getBoundingClientRect(); svg.classList.add('anim'); }

global.ChalkSpot = { draw, compass, board, play, DEFS, CSS, lodFor, SUBJECT };
})(window);
