/* ================= Landing screen =================
   1. background placement, slow zoom and parallax   2. three-layer snowfall (all screens)
   3. golden particles + background shimmer (landing only)   4. hero tree (reuses drawTree)
   5. CTA transition into the decorating screen   6. music start-up
   One requestAnimationFrame loop drives the canvases; it pauses itself when the tab is hidden. */
(()=>{
const fxCv=$('#snow'),fx=fxCv.getContext('2d'),heroCv=$('#heroCv'),hx=heroCv.getContext('2d'),imgEl=$('#hbImg');
const IW=941,IH=1672,DPR=Math.min(LOW?1.5:2,devicePixelRatio||1);
let W=0,H=0,rect={x:0,y:0,w:0,h:0,s:1},zoom={z:1,dx:0,dy:0},textRect=null,ctaRect=null,heroRect=null;
let heroA=null,heroBox=null,t0=performance.now(),leaving=false;
const rnd=Math.random,clampN=(v,a,b)=>Math.max(a,Math.min(b,v));

/* ---------- 1. background: cover on phones (skyline kept in view), sharp portrait + blurred fill on wide screens ---------- */
function layoutBg(){const wide=W/H>=.8;let w,h,x,y;
 if(!wide){const s=Math.max(W/IW,H/IH);w=IW*s;h=IH*s;x=(W-w)*.5;y=(H-h)*.66}
 else if(document.documentElement.classList.contains('desktop-mode')){ // desktop: a wider scene centred on the tree, skyline and water kept in view (edges feathered in desktop.css)
  w=Math.max(IW*H/IH,W*.6);h=w*IH/IW;x=clampN(W*.66-w/2,0,W-w);y=clampN(H-h*.95,H-h,0)}
 else{h=H;w=IW*H/IH;const cx=W>=900&&W/H>=1?W*.78:W*.5;x=clampN(cx-w/2,0,W-w);y=0}
 rect={x,y,w,h,s:w/IW};Object.assign(imgEl.style,{left:x+'px',top:y+'px',width:w+'px',height:h+'px',right:'auto',bottom:'auto'})}
/* image (941 x 1672) point -> screen point, including the current zoom/drift */
function P(ix,iy){const px=rect.x+ix*rect.s,py=rect.y+iy*rect.s,cx=rect.x+rect.w/2,cy=rect.y+rect.h*.66;return[cx+(px-cx)*zoom.z+zoom.dx,cy+(py-cy)*zoom.z+zoom.dy]}

/* ---------- 2. snowfall: back (small, slow), middle (drifting), front (large, soft, few) ---------- */
const soft=(()=>{const c=document.createElement('canvas');c.width=c.height=32;const g=c.getContext('2d'),r=g.createRadialGradient(16,16,0,16,16,16);r.addColorStop(0,'rgba(255,255,255,.95)');r.addColorStop(.45,'rgba(255,255,255,.55)');r.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=r;g.fillRect(0,0,32,32);return c})();
const gold=(()=>{const c=document.createElement('canvas');c.width=c.height=48;const g=c.getContext('2d'),r=g.createRadialGradient(24,24,0,24,24,24);r.addColorStop(0,'rgba(255,240,200,1)');r.addColorStop(.2,'rgba(255,214,130,.7)');r.addColorStop(.55,'rgba(247,190,90,.18)');r.addColorStop(1,'rgba(247,190,90,0)');g.fillStyle=r;g.fillRect(0,0,48,48);return c})();
const LAYERS=[{n:LOW?40:80,r:[.5,1.3],a:[.22,.42],v:[14,30],sway:8},{n:LOW?22:44,r:[1.3,2.5],a:[.45,.75],v:[34,62],sway:18},{n:LOW?5:11,r:[3.6,6.2],a:[.3,.5],v:[70,110],sway:26,soft:1}];
let flakes=[];
function makeFlakes(){flakes=LAYERS.flatMap((L,li)=>Array.from({length:Math.round(L.n*Math.min(1.6,Math.max(.6,W/500)))},()=>({li,x:rnd()*W,y:rnd()*H,r:L.r[0]+rnd()*(L.r[1]-L.r[0]),a:L.a[0]+rnd()*(L.a[1]-L.a[0]),v:L.v[0]+rnd()*(L.v[1]-L.v[0]),p:rnd()*6.28,w:.3+rnd()*.7,sway:L.sway})))}
function drawSnow(dt,t){fx.fillStyle='#fff';
 for(const f of flakes){f.y+=f.v*dt;f.x+=Math.sin(t*f.w+f.p)*f.sway*dt*.6+6*dt;if(f.y>H+8){f.y=-8;f.x=rnd()*W}if(f.x>W+8)f.x=-8;
  if(LAYERS[f.li].soft){fx.globalAlpha=f.a;fx.drawImage(soft,f.x-f.r*1.6,f.y-f.r*1.6,f.r*3.2,f.r*3.2)}else{fx.globalAlpha=f.a;fx.beginPath();fx.arc(f.x,f.y,f.r,0,7);fx.fill()}}}

/* ---------- 3. golden particles, bokeh and background shimmer (landing only) ---------- */
const ST=Array.from({length:24},()=>({ix:40+rnd()*860,iy:LANDING.sky[0]+rnd()*(LANDING.sky[1]-LANDING.sky[0]),p:rnd()*6.28,s:.4+rnd()*.9}));
const CITY=Array.from({length:LOW?26:44},()=>({ix:rnd()*941,iy:LANDING.city[0]+rnd()*(LANDING.city[1]-LANDING.city[0]),r:2+rnd()*5,p:rnd()*6.28,s:1.2+rnd()*2.4}));
const WATER=Array.from({length:LOW?16:28},()=>({ix:rnd()*941,iy:LANDING.water[0]+rnd()*(LANDING.water[1]-LANDING.water[0]),w:10+rnd()*30,p:rnd()*6.28}));
const BOKEH=Array.from({length:LOW?5:9},(_,i)=>({x:i%2?.9+rnd()*.12:-.02+rnd()*.12,y:.15+rnd()*.75,r:22+rnd()*40,p:rnd()*6.28}));
let motes=[];const burst=[];
function spawnMote(){const tr=heroRect,edge=rnd()<.35||!tr;const x=edge?(rnd()<.5?rnd()*W*.14:W-rnd()*W*.14):tr.x+tr.w*(.15+rnd()*.7),y=edge?H*(.35+rnd()*.6):tr.y+tr.h*(.45+rnd()*.5);
 return{x,y,vx:(rnd()-.5)*8,vy:-(12+rnd()*22),r:1+rnd()*2.4,life:0,max:4+rnd()*5,star:rnd()<.18,p:rnd()*6.28}}
const inRect=(r,x,y,m=0)=>r&&x>r.x-m&&x<r.x+r.w+m&&y>r.y-m&&y<r.y+r.h+m;
function sparkle(x,y,r,a){fx.globalAlpha=Math.min(1,a);fx.fillStyle='#fff3cf';fx.beginPath();fx.moveTo(x,y-r);fx.quadraticCurveTo(x+r*.1,y-r*.1,x+r*.6,y);fx.quadraticCurveTo(x+r*.1,y+r*.1,x,y+r);fx.quadraticCurveTo(x-r*.1,y+r*.1,x-r*.6,y);fx.quadraticCurveTo(x-r*.1,y-r*.1,x,y-r);fx.fill()}
function drawLandingFx(dt,t){const amb=clampN(t/1.2,0,1);fx.globalCompositeOperation='lighter';
 // SLIC building: a slow warm glow around the lit tower (geometry and name untouched)
 const [sx,sy]=P(LANDING.slic[0],LANDING.slic[1]),sr=LANDING.slic[2]*rect.s*zoom.z;fx.globalAlpha=(.2+.08*Math.sin(t*1.3))*amb;fx.drawImage(gold,sx-sr,sy-sr,sr*2,sr*2);
 for(const c of CITY){const a=Math.pow(Math.max(0,Math.sin(t*c.s+c.p)),3)*.6*amb;if(a<.02)continue;const [x,y]=P(c.ix,c.iy),r=c.r*rect.s*2;fx.globalAlpha=a;fx.drawImage(gold,x-r,y-r,r*2,r*2)}
 fx.fillStyle='#ffdf9a';for(const w of WATER){const a=(.1+.12*Math.sin(t*1.7+w.p))*amb;if(a<=0)continue;const [x,y]=P(w.ix+Math.sin(t*.5+w.p)*10,w.iy);fx.globalAlpha=a;fx.beginPath();fx.ellipse(x,y,w.w*rect.s,1.2,0,0,7);fx.fill()}
 for(const s of ST){const k=Math.sin(t*s.s+s.p);if(k<.86)continue;const [x,y]=P(s.ix,s.iy);if(inRect(textRect,x,y,10))continue;sparkle(x,y,4+9*(k-.86)/.14,(k-.86)/.14*.9*amb)}
 for(const b of BOKEH){const x=b.x*W+Math.sin(t*.25+b.p)*14,y=b.y*H+Math.cos(t*.2+b.p)*18;fx.globalAlpha=(.1+.07*Math.sin(t*.8+b.p))*amb;fx.drawImage(gold,x-b.r,y-b.r,b.r*2,b.r*2)}
 // rising golden motes around the tree and the screen edges (kept off the headline and the button)
 const cap=LOW?22:38;if(motes.length<cap&&rnd()<dt*9)motes.push(spawnMote());
 motes=motes.filter(m=>{m.life+=dt;m.x+=m.vx*dt+Math.sin(t*1.4+m.p)*.25;m.y+=m.vy*dt;if(m.life>m.max)return false;
  let a=Math.sin(Math.PI*m.life/m.max)*.8*amb;if(inRect(textRect,m.x,m.y,8)||inRect(ctaRect,m.x,m.y,8))a*=.12;
  if(m.star)sparkle(m.x,m.y,m.r*3.2,a);else{fx.globalAlpha=a;fx.drawImage(gold,m.x-m.r*3,m.y-m.r*3,m.r*6,m.r*6)}return true});
 for(let i=burst.length-1;i>=0;i--){const b=burst[i];b.life+=dt;b.x+=b.vx*dt;b.y+=b.vy*dt;b.vy+=-40*dt;if(b.life>b.max){burst.splice(i,1);continue}const a=1-b.life/b.max;if(b.star)sparkle(b.x,b.y,b.r*3,a);else{fx.globalAlpha=a;fx.drawImage(gold,b.x-b.r*3,b.y-b.r*3,b.r*6,b.r*6)}}
 fx.globalCompositeOperation='source-over'}

/* ---------- 4. hero tree: the card's tree renderer on a compressed entrance timeline ---------- */
// hero seconds -> card-timeline seconds: glow .5 · tree .8–1.5 · decorations –2.0 · lights 1.6–2.5 · starburst ~2.4
const MAP=[[0,0],[.8,1.5],[1.5,3.4],[2,5],[2.5,6.6]];
function heroTime(t){if(t>=2.5)return 6.6+(t-2.5);for(let i=1;i<MAP.length;i++)if(t<=MAP[i][0]){const [a,b]=MAP[i-1],[c,d]=MAP[i];return b+(d-b)*(t-a)/(c-a)}return 0}
/* The canvas overhangs its box (HPAD, matched in landing.css) so the glow and the rising star are never clipped. */
const HPAD={t:110,x:90,b:20};
function sizeHero(){const r=$('#hp').getBoundingClientRect();heroCv.width=Math.max(1,Math.round((r.width+HPAD.x*2)*DPR));heroCv.height=Math.max(1,Math.round((r.height+HPAD.t+HPAD.b)*DPR));
 const w=r.width,h=r.height,s=Math.min(w*.9/400,(h-6)/505),desk=W>=900&&W/H>=1,cx=desk?clampN(W*.66-r.left,205*s,w-205*s):clampN(w*.44,205*s,w-205*s);
 heroBox={tx:cx-200*s+HPAD.x,ty:h-500*s-4+HPAD.t,s};heroRect={x:r.left+cx-170*s,y:r.top+h-500*s-4,w:340*s,h:500*s}}
function drawHero(t){hx.setTransform(DPR,0,0,DPR,0,0);hx.clearRect(0,0,heroCv.width,heroCv.height);if(!heroA||!heroBox)return;
 const {tx,ty,s}=heroBox,base=[tx+200*s,ty+470*s];
 // a soft golden glow at the base first, then the tree grows out of it
 const g0=clampN((t-.3)/.6,0,1)*(1-clampN((t-2.2)/1.5,0,1)*.6);if(g0>0){hx.globalCompositeOperation='lighter';hx.globalAlpha=g0*.75;const r=180*s;hx.drawImage(gold,base[0]-r,base[1]-r*.55,r*2,r*1.1);hx.globalCompositeOperation='source-over'}
 const br=t>3?1+.006*Math.sin((t-3)*.9):1;hx.save();hx.translate(base[0],base[1]);hx.scale(br,br);hx.translate(-base[0],-base[1]);
 drawTree(hx,heroA,heroTime(t),heroBox);hx.restore();hx.globalAlpha=1}

/* ---------- main loop ---------- */
let last=performance.now(),raf=0;
function measure(){W=innerWidth;H=innerHeight;fxCv.width=Math.round(W*DPR);fxCv.height=Math.round(H*DPR);layoutBg();makeFlakes();
 const ht=$('#vIntro .ht'),hc=$('#vIntro .hc');textRect=ht?ht.getBoundingClientRect():null;ctaRect=hc?hc.getBoundingClientRect():null;if(document.body.classList.contains('home'))sizeHero()}
function frame(now){const dt=Math.min(.05,(now-last)/1000);last=now;const t=(now-t0)/1000,home=document.body.classList.contains('home');
 fx.setTransform(DPR,0,0,DPR,0,0);fx.clearRect(0,0,W,H);if(document.body.classList.contains('generating')){raf=requestAnimationFrame(frame);return} // the creation screen has its own light snow; keep the CPU for the recording
 if(home){zoom.z=1+.06*(1-Math.min(1,t/16)**.6)+.004*Math.sin(t*.12);zoom.dx=Math.sin(t*.07)*5;zoom.dy=Math.cos(t*.06)*4;
  imgEl.style.transform=`translate(${zoom.dx.toFixed(2)}px,${zoom.dy.toFixed(2)}px) scale(${zoom.z.toFixed(4)})`;drawLandingFx(dt,t);drawHero(t)}
 drawSnow(dt,t);fx.globalAlpha=1;raf=requestAnimationFrame(frame)}
function stillFrame(){fx.setTransform(DPR,0,0,DPR,0,0);fx.clearRect(0,0,W,H);drawSnow(0,0);if(document.body.classList.contains('home'))drawHero(12)}

/* ---------- 5. CTA: chime, golden burst, text fades, tree swells, then the decorating screen ---------- */
let going=false;
$('#start').addEventListener('click',e=>{if(going)return;going=true;const b=e.currentTarget;b.disabled=true;
 ensureAC();chime(1318,.08);setTimeout(()=>chime(1760,.06),110);setTimeout(()=>chime(2093,.05),220);
 const s=document.createElement('i');s.className='burst';b.appendChild(s);
 const r=b.getBoundingClientRect();for(let i=0;i<(LOW?24:44);i++){const a=-Math.PI*(.1+rnd()*.8),v=60+rnd()*220;burst.push({x:r.left+r.width*(.2+rnd()*.6),y:r.top+r.height/2,vx:Math.cos(a)*v,vy:Math.sin(a)*v,r:1+rnd()*2.4,life:0,max:.7+rnd()*.7,star:rnd()<.25})}
 document.body.classList.add('leaving');
 setTimeout(()=>{show('#vStudio');document.body.classList.remove('leaving');render();setTab(0);go(0);b.disabled=false;s.remove();going=false},still?60:620)});

/* ---------- 6. start-up ---------- */
async function boot(){measure();
 const st={...LANDING.tree,music:-1,li:autoLights(2).filter((_,i)=>i!==1)};
 try{heroA=await buildAssets(st,{theme:LANDING.theme})}catch(e){console.error('hero tree',e)}
 t0=performance.now()-(heroA?0:0);
 if(still){stillFrame();addEventListener('resize',()=>{measure();stillFrame()});return}
 raf=requestAnimationFrame(frame)}
let rsT;addEventListener('resize',()=>{clearTimeout(rsT);rsT=setTimeout(measure,120)});
new ResizeObserver(()=>{if(document.body.classList.contains('home'))sizeHero()}).observe($('#hp'));
// the hero timeline starts when the tree is ready; text/CTA run on CSS and never wait for it
musUI();if(bgmOn)bgmUpdate();
boot();
})();
