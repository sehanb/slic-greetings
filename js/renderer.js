/* ================= greeting-card renderer =================
   One master function, drawScene(ctx, W, H, t, assets, opts), draws the card in a 1080 x 1920 design space.
   The live preview, the downloadable image (t = END) and every video frame all come from it.
   Timeline (seconds): 0 atmosphere · 1.5 tree reveal · 3.5 decorations · 5 lights · 6.5 heading · 7.5 wish · 9+ hold */
const clamp=v=>Math.max(0,Math.min(1,v)),ease=v=>1-(1-v)**3;
const backOut=q=>{const c1=1.70158,c3=c1+1;return 1+c3*(q-1)**3+c1*(q-1)**2};
const R2=2;
function svgImg(s){return new Promise((ok,no)=>{const u=URL.createObjectURL(new Blob([s],{type:'image/svg+xml'})),i=new Image();i.onload=()=>{URL.revokeObjectURL(u);ok(i)};i.onerror=e=>{URL.revokeObjectURL(u);no(e)};i.src=u})}
const IMG={};function loadImg(src){return IMG[src]||(IMG[src]=new Promise((ok,no)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=no;i.src=src}))}
function wrap(x,t,w){const out=[];let line='';const push=()=>{if(line){out.push(line);line=''}};for(const para of t.split(/\n/)){for(const word of para.split(/\s+/).filter(Boolean)){const tl=line?line+' '+word:word;if(x.measureText(tl).width<=w){line=tl;continue}push();if(x.measureText(word).width<=w){line=word;continue}const chars=typeof Intl.Segmenter==='function'?Array.from(new Intl.Segmenter(undefined,{granularity:'grapheme'}).segment(word),v=>v.segment):Array.from(word);for(const ch of chars){if(line&&x.measureText(line+ch).width>w)push();line+=ch}}push()}return out.length?out:['']}
/* centred text drawn left-aligned from a measured start: iOS WebKit misplaces textAlign=center for Sinhala/Tamil */
function ctext(x,t,cx,y,max){const w=x.measureText(t).width,a=x.textAlign;x.textAlign='left';if(max&&w>max){x.save();x.translate(cx,y);x.scale(max/w,1);x.fillText(t,-w/2,0);x.restore()}else x.fillText(t,cx-w/2,y);x.textAlign=a}
const canvas=(w,h)=>{const c=document.createElement('canvas');c.width=Math.ceil(w);c.height=Math.ceil(h);return c};
/* Rasterise an SVG part once, optionally washing it with the theme's light colour. */
async function bake(svg,w,h,tint){const img=await svgImg(svg),c=canvas(w,h),g=c.getContext('2d');g.drawImage(img,0,0,c.width,c.height);
 if(tint){g.globalCompositeOperation='source-atop';g.fillStyle=rgba(tint[0],tint[1]);g.fillRect(0,0,c.width,c.height)}return c}
function glowSprite(col){const c=canvas(64,64),g=c.getContext('2d'),r=g.createRadialGradient(32,32,0,32,32,32);r.addColorStop(0,rgba(col,1));r.addColorStop(.18,rgba(col,.55));r.addColorStop(.5,rgba(col,.14));r.addColorStop(1,rgba(col,0));g.fillStyle=r;g.fillRect(0,0,64,64);return c}
function paintNight(x){let g=x.createLinearGradient(0,0,0,1920);g.addColorStop(0,'#030d1c');g.addColorStop(.48,'#092e35');g.addColorStop(1,'#031b22');x.fillStyle=g;x.fillRect(0,0,1080,1920);
 let seed=2026;const rnd=()=>(seed=seed*16807%2147483647)/2147483647;
 const glow=(cx,cy,r,col)=>{const q=x.createRadialGradient(cx,cy,0,cx,cy,r);q.addColorStop(0,col);q.addColorStop(1,'transparent');x.fillStyle=q;x.fillRect(cx-r,cy-r,r*2,r*2)};
 glow(540,780,650,'#24765c88');glow(890,330,350,'#d4c78b24');
 for(let i=0;i<170;i++){const sx=rnd()*1080,sy=rnd()*1400;x.fillStyle=`rgba(255,239,200,${.12+rnd()*.65})`;x.beginPath();x.arc(sx,sy,.6+rnd()*2,0,7);x.fill()}
 for(let layer=0;layer<2;layer++){x.fillStyle=layer?'#061d27':'#0d303b';for(let i=0;i<12;i++){const px=i*107+(rnd()-.5)*60,py=1100+rnd()*150,h=190+rnd()*340;for(let j=0;j<4;j++){x.beginPath();x.moveTo(px,py-h+j*h*.17);x.lineTo(px-h*.23*(.55+j*.15),py-h+j*h*.17+h*.4);x.lineTo(px+h*.23*(.55+j*.15),py-h+j*h*.17+h*.4);x.closePath();x.fill()}}}
 g=x.createLinearGradient(0,1150,0,1920);g.addColorStop(0,'#294b56');g.addColorStop(.26,'#102d39');g.addColorStop(1,'#061923');x.fillStyle=g;x.beginPath();x.moveTo(0,1240);x.quadraticCurveTo(530,1120,1080,1240);x.lineTo(1080,1920);x.lineTo(0,1920);x.fill()}
const GB=[12,392,376,114],FB=[98,398,216,102],TB=[146,-4,108,104];
const HEAD_Y=130,TREE_TOP=320,SAFE=70;
/* Measure the wish and size the panel to it; the tree gets whatever height is left. */
/* The branded footer under the wish: measured here (wrapping long Sinhala/Tamil lines) so the panel sits above it. */
function footLayout(L,m){const latin=L.s==='EN',F={latin};
 F.mf=latin?'italic 600 36px "Playfair Display", Georgia, serif':`600 31px ${L.bf}`;m.font=F.mf;F.main=wrap(m,L.foot[0],880);F.mlh=latin?44:42;
 F.cf=`600 24px ${latin?'Nunito':L.bf}`;m.font=F.cf;F.co=wrap(m,L.foot[1],900);F.clh=32;
 F.lf=latin?'800 17px Nunito':`700 19px ${L.bf}`;F.lab=L.foot[2];
 F.h=12+26+F.main.length*F.mlh+6+F.co.length*F.clh+10+22;return F}
function layout(L,th,S){const m=canvas(10,10).getContext('2d'),msg=S.msg||L.p[0],pw=940,pad=60,F=footLayout(L,m),FOOT=F.h+34;let fs=44,lines,lh,ph;
 const calc=()=>{m.font=`400 ${fs}px ${L.bf}`;lines=wrap(m,msg,pw-pad*2);lh=Math.round(fs*1.42);ph=40+38+(S.to?60:0)+lines.length*lh+(S.from?88:6)+34};
 calc();const maxPh=1920-SAFE-FOOT-(TREE_TOP+560)-28;while(ph>maxPh&&fs>30){fs-=2;calc()}
 const py=1920-SAFE-FOOT-ph,avail=py-20-TREE_TOP,h=Math.min(th.maxH,avail),w=h*.8,s=w/400;
 F.top=py+ph+34;return{msg,fs,lines,lh,ph,pw,px:(1080-pw)/2,py,tx:th.cx-w/2,ty:TREE_TOP+(avail-h)/2,s,F}}
/* st: the greeting state to render (default: the customer's). o.theme overrides the background theme (used by the landing hero). */
async function buildAssets(st=S,o={}){const S=st;
 const L=LANG[S.lang],th=o.theme||THEMES[S.bg+1]||THEMES[0],T=TREES[S.tree],u='c'+(++uid);
 try{await Promise.all([`400 ${LANG.en.hs}px ${LANG.en.hf}`,`400 44px ${L.bf}`,`700 40px ${L.bf}`,'400 58px "Great Vibes"','italic 600 40px "Playfair Display"','700 24px Nunito',`600 31px ${L.bf}`,`600 24px ${L.bf}`,`700 19px ${L.bf}`,'800 17px Nunito','600 24px Nunito','italic 600 36px "Playfair Display"'].map(f=>document.fonts.load(f,LANG.en.head+S.msg+S.to+S.from+L.foot.join(''))))}catch(e){}
 const defs=treeDefs(T,u),P=(inner,b)=>`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${b.join(' ')}" width="${b[2]*R2}" height="${b[3]*R2}"><defs>${defs}</defs>${inner}</svg>`;
 const bk=(inner,b,tint)=>bake(P(inner,b),b[2]*R2,b[3]*R2,tint);
 const keys=[...new Set(S.orn.map(o=>o[0]+'_'+o[1]))],sprites={};
 const [bgImg,logo,ground,gifts,top,...tiers]=await Promise.all([th.img?loadImg(th.img).catch(()=>null):null,CONFIG.logo?loadImg(CONFIG.logo).catch(()=>null):null,bk(groundSVG(u),GB,th.tint),bk(giftsSVG(),FB,th.tint),bk(topperSVG(S.top,u),TB,null),...TG.map((g,i)=>bk(tierSVG(T,i,u),g.box,th.tint)),
  ...keys.map(async k=>{const [t,c]=k.split('_').map(Number);sprites[k]=await bake(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="-22 -24 44 46" width="88" height="92">${orn(t,c,'s')}</svg>`,88,92,th.tint&&[th.tint[0],th.tint[1]*.5])})]);
 tiers.length=TG.length;
 // background, pre-composited once with a soft vignette that keeps text readable
 const bg=canvas(1080,1920),x=bg.getContext('2d');
 if(bgImg){const s=Math.max(1080/bgImg.width,1920/bgImg.height);x.drawImage(bgImg,(1080-bgImg.width*s)/2,(1920-bgImg.height*s)/2,bgImg.width*s,bgImg.height*s)}else paintNight(x);
 let g;if(!th.light){g=x.createLinearGradient(0,0,0,420);g.addColorStop(0,'rgba(0,0,0,.34)');g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;x.fillRect(0,0,1080,420);
 g=x.createLinearGradient(0,1250,0,1920);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(1,'rgba(0,0,0,.3)');x.fillStyle=g;x.fillRect(0,1250,1080,670)}
 // 4:5 posts get their own purpose-made background (same art, composed for 4:5)
 let pbg=null;if(S.fmt==='45'&&th.post){const im=await loadImg(th.post).catch(()=>null);if(im){pbg=canvas(1080,1350);const p=pbg.getContext('2d'),k=Math.max(1080/im.width,1350/im.height);p.drawImage(im,(1080-im.width*k)/2,(1350-im.height*k)/2,im.width*k,im.height*k);
  if(!th.light){g=p.createLinearGradient(0,0,0,300);g.addColorStop(0,'rgba(0,0,0,.3)');g.addColorStop(1,'rgba(0,0,0,0)');p.fillStyle=g;p.fillRect(0,0,1080,300);g=p.createLinearGradient(0,880,0,1350);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(1,'rgba(0,0,0,.28)');p.fillStyle=g;p.fillRect(0,880,1080,470)}}}
 const Lp=layout(L,th,S);
 // heading, drawn once with its glow
 const HL=LANG.en,hc=canvas(1080,260),h=hc.getContext('2d'),hfont=`400 ${HL.hs}px ${HL.hf}`,hb=170;/* the festive title is always the English Merry Christmas; only the wish follows the language */h.font=hfont;h.textAlign='center';
 const hw=Math.min(980,h.measureText(HL.head).width);h.fillStyle=th.head;h.shadowColor=th.glow;h.shadowBlur=30;h.fillText(HL.head,540,hb,980);h.shadowBlur=8;h.shadowColor=th.light?'rgba(255,255,255,.8)':'rgba(0,0,0,.5)';h.fillText(HL.head,540,hb,980);
 // lights in drawing order, with glow sprites per colour
 const glow={},bul=[],wires=[];let k=0;
 for(const ls of S.li){const cs=SCH[ls.c].c;wires.push(ls.p);ls.p.forEach((p,i)=>{const col=cs[i%cs.length];glow[col]=glow[col]||glowSprite(col);bul.push({x:p[0],y:p[1],col,dim:shade(col,-.55),k:k,ph:(k*2.39)%6.28,sp:2+(k%5)*.45});k++})}
 glow.gold=glowSprite('#ffd98a');glow.white=glowSprite('#fff4d6');glow.warm=glowSprite('#ffc46b');
 let seed=7;const rnd=()=>(seed=seed*16807%2147483647)/2147483647;
 const orns=S.orn.map((o,i)=>({x:o[2],y:o[3],img:sprites[o[0]+'_'+o[1]],hang:o[0]!==2&&o[0]!==3&&o[0]!==5,i}));
 const dustCols=th.dust.map(c=>glowSprite(c));
 const END=12+(Lp.msg.length>110?2:Lp.msg.length>70?1:0);
 const track=MUSIC[S.music]&&MUSIC[S.music].src?await loadTrack(S.music):null;
 return{fmt:S.fmt==='45'?'45':'916',pbg,topType:S.top,track,th,L,T,bg,logo,ground,gifts,top,tiers,orns,bulbs:bul,wires,glow,hc,hw,hb,sheen:canvas(1080,260),P:Lp,END,
  flakes:Array.from({length:th.snow[2]},()=>({x:rnd()*1080,y:rnd()*1920,r:1.4+rnd()*4.2,v:50+rnd()*110,p:rnd()*6})),
  dust:Array.from({length:70},()=>({x:rnd(),y:rnd(),r:1+rnd()*3.5,p:rnd()*6.28,v:.4+rnd()*1.4,c:dustCols[Math.floor(rnd()*dustCols.length)]})),
  bokeh:Array.from({length:22},()=>({x:rnd()*1080,y:rnd()*1500,r:14+rnd()*34,p:rnd()*6})),
  glows:(th.glows||[]).map(([gx,gy,gr])=>({x:gx,y:gy,r:gr,p:rnd()*6.28})),
  city:th.city?Array.from({length:46},()=>({x:20+rnd()*1040,y:th.city[0]+rnd()*(th.city[1]-th.city[0]),r:5+rnd()*9,p:rnd()*6.28,s:1.5+rnd()*2.5})):[],
  water:th.water?Array.from({length:28},()=>({x:rnd()*1080,y:th.water[0]+rnd()*(th.water[1]-th.water[0]),w:16+rnd()*34,p:rnd()*6.28})):[],
  spark:Array.from({length:14},()=>{let sx,sy;do{sx=rnd()*400;sy=60+rnd()*360}while(!inTree(sx,sy,10));return[sx,sy,rnd()*6]})};
}
function flare(x,px,py,r,a){if(a<=0||r<1)return;x.globalAlpha=Math.min(1,a);x.fillStyle='#fff6d8';x.beginPath();x.moveTo(px,py-r);x.quadraticCurveTo(px+r*.08,py-r*.08,px+r*.62,py);x.quadraticCurveTo(px+r*.08,py+r*.08,px,py+r);x.quadraticCurveTo(px-r*.08,py+r*.08,px-r*.62,py);x.quadraticCurveTo(px-r*.08,py-r*.08,px,py-r);x.fill()}
function spr(x,img,px,py,r,a){if(a<=0)return;x.globalAlpha=Math.min(1,a);x.drawImage(img,px-r,py-r,r*2,r*2)}
function radial(x,cx,cy,r,col,a){if(a<=0)return;const g=x.createRadialGradient(cx,cy,0,cx,cy,r);g.addColorStop(0,col);g.addColorStop(1,'rgba(0,0,0,0)');x.globalAlpha=Math.min(1,a);x.fillStyle=g;x.fillRect(cx-r,cy-r,r*2,r*2)}

function drawScene(x,W,H,t,A,o={}){
 const th=A.th,P=A.P,lite=!!o.lite,R=(a,b)=>{const q=clamp((t-a)/(b-a));return q*q*(3-2*q)};
 x.save();x.scale(W/1080,H/1920);x.globalAlpha=1;x.globalCompositeOperation='source-over';
 // Scene 1: background with a slow push-in and gentle parallax drift
 const nb=!!o.noBg,z=1.015+.05*(1-ease(clamp(t/9))),dx=Math.sin(t*.23)*6,dy=Math.cos(t*.19)*5;if(!nb)x.drawImage(A.bg,540-540*z+dx,960-960*z+dy,1080*z,1920*z);
 x.globalCompositeOperation='lighter';
 const amb=R(.2,1.6);
 if(!lite)for(const b of A.bokeh)spr(x,A.glow.warm,b.x+Math.sin(t*.3+b.p)*24,b.y+Math.cos(t*.35+b.p)*30,b.r,(.12+.1*Math.sin(t+b.p))*amb);
 if(!nb){for(const g of A.glows)spr(x,A.glow.warm,g.x,g.y,g.r*(1+.06*Math.sin(t*5+g.p)),(.32+.14*Math.sin(t*6.3+g.p)+.08*Math.sin(t*13.7+g.p*2))*amb);
 for(const c of A.city){const a=Math.pow(Math.max(0,Math.sin(t*c.s+c.p)),3)*.55*amb;spr(x,A.glow.gold,c.x,c.y,c.r,a)}
 x.fillStyle='#ffdf9a';for(const w of A.water){const a=(.12+.14*Math.sin(t*1.8+w.p))*amb;if(a<=0)continue;x.globalAlpha=a;x.beginPath();x.ellipse(w.x+Math.sin(t*.6+w.p)*10,w.y,w.w,1.6,0,0,7);x.fill()}}
 x.globalCompositeOperation='source-over';
 const snow=(a,b,avoid)=>{x.fillStyle=th.snow[0];for(let i=a;i<b;i++){const f=A.flakes[i],py=(f.y+f.v*t)%1960-20,px=f.x+Math.sin(t*.9+f.p)*24;if(avoid&&px>P.px&&px<P.px+P.pw&&py>P.py&&py<P.py+P.ph)continue;x.globalAlpha=th.snow[1]*(.45+f.r*.1)*amb;x.beginPath();x.arc(px,py,f.r,0,7);x.fill()}};
 const half=Math.floor(A.flakes.length*.55);snow(0,lite?Math.floor(half/2):half);
 drawTree(x,A,t,P);
 // frame for backgrounds that do not already have one
 if(th.frame&&!nb){x.globalAlpha=1;x.strokeStyle='rgba(217,179,107,.55)';x.lineWidth=2;x.strokeRect(32,32,1016,1856);x.strokeStyle='rgba(232,196,125,.22)';x.strokeRect(43,43,994,1834);x.strokeStyle='#e9c57c';x.lineWidth=4;for(const [px,py,sx,sy] of [[48,48,1,1],[1032,48,-1,1],[48,1872,1,-1],[1032,1872,-1,-1]]){x.beginPath();x.moveTo(px+sx*58,py);x.lineTo(px,py);x.lineTo(px,py+sy*58);x.stroke()}}
 // Scene 5: logo and heading
 const lg=ease(clamp((t-6.5)/.6));if(lg>0&&A.logo){const h=104,w=A.logo.width*h/A.logo.height;x.globalAlpha=lg;x.drawImage(A.logo,540-w/2,62+(1-lg)*16,w,h)}
 const hq=clamp((t-6.75)/.85);if(hq>0){const oy=(1-ease(hq))*18,x0=540-A.hw/2-40;
  if(hq<1){const rw=x0+(A.hw+90)*ease(hq);x.globalAlpha=Math.min(1,hq*2);x.drawImage(A.hc,0,0,rw,260,0,HEAD_Y+oy,rw,260);for(let j=0;j<6;j++){const sx=rw+j*10;if(sx>=1080)break;x.globalAlpha=Math.min(1,hq*2)*(1-(j+1)/6);x.drawImage(A.hc,sx,0,10,260,sx,HEAD_Y+oy,10,260)}}
  else{x.globalAlpha=ease(hq);x.drawImage(A.hc,0,HEAD_Y+oy)}
  const sweep=(q,a)=>{if(q<=0||q>=1)return;const cx=x0-150+(A.hw+380)*q,g=A.sheen.getContext('2d');g.globalCompositeOperation='source-over';g.clearRect(0,0,1080,260);g.drawImage(A.hc,0,0);g.globalCompositeOperation='source-in';const gr=g.createLinearGradient(cx-130,0,cx+130,0);gr.addColorStop(0,'rgba(255,248,220,0)');gr.addColorStop(.5,'rgba(255,250,228,.95)');gr.addColorStop(1,'rgba(255,248,220,0)');g.fillStyle=gr;g.fillRect(0,0,1080,260);x.globalCompositeOperation='lighter';x.globalAlpha=a;x.drawImage(A.sheen,0,HEAD_Y+oy);x.globalCompositeOperation='source-over'};
  sweep(clamp((t-7.3)/1),1);sweep(clamp((t-10.2)/1.2),.5)}
 // Scene 6: the personal wish
 drawPanel(x,A,t);drawFooter(x,A,t);
 // Scene 7: ambient sparkle and foreground snow (kept off the wish)
 x.globalCompositeOperation='lighter';
 for(let i=0;i<(lite?35:A.dust.length);i++){const p=A.dust[i],py=300+((p.y*1100-t*p.v*30)%1100+1100)%1100,px=40+p.x*1000+Math.sin(t+p.p)*18,a=(.2+.3*Math.sin(t*1.5+p.p))*R(1,2.5);if(px>P.px&&px<P.px+P.pw&&py>P.py-10&&py<P.py+P.ph)continue;if((th.fx==='toy'&&i%3===0)||((th.fx==='ice'||th.fx==='pearl')&&i%2===0))flare(x,px,py,p.r*3,a*1.4);else spr(x,p.c,px,py,p.r*2.2,a)}
 x.globalCompositeOperation='source-over';
 snow(half,lite?Math.floor((A.flakes.length+half)/2):A.flakes.length,true);
 const fade=nb||o.nofade?0:1-ease(clamp(t/1.3));if(fade>0){x.globalAlpha=fade;x.fillStyle='#000';x.fillRect(0,0,1080,1920)}
 x.restore();
}
/* The tree, its lights, decorations and topper on the card timeline (1.5 s reveal · 3.5 decorations · 5 lights · 6.2 starburst).
   P gives the placement {tx,ty,s}: 1 logical tree unit = s pixels. Shared by the card, the video and the landing hero. */
function drawTree(x,A,t,P){const th=A.th,R=(a,b)=>{const q=clamp((t-a)/(b-a));return q*q*(3-2*q)};
 const {tx,ty,s}=P,X=v=>tx+v*s,Y=v=>ty+v*s,dp=(cv,b,oy=0)=>x.drawImage(cv,X(b[0]),Y(b[1])+oy,b[2]*s,b[3]*s);
 const lit=R(5,6.6),treeIn=R(1.5,3.4);
 radial(x,X(200),Y(290),300*s,th.shade,treeIn);
 x.globalCompositeOperation='lighter';radial(x,X(200),Y(300),280*s,th.aura,treeIn*(.3+.7*lit));x.globalCompositeOperation='source-over';
 const gA=R(1.5,2.1);if(gA>0){x.globalAlpha=gA;dp(A.ground,GB)}
 for(let i=0;i<A.tiers.length;i++){const e=ease(clamp((t-(1.7+i*.36))/.75));if(e<=0)continue;const bx=X(200),by=Y(TIERS[i][1]),sc=.88+.12*e;
  x.save();x.translate(bx,by+(1-e)*36);x.scale(sc,sc);x.translate(-bx,-by);x.globalAlpha=e;dp(A.tiers[i],TG[i].box);
  if(lit<1){x.globalCompositeOperation='multiply';x.globalAlpha=e*(1-lit)*.6;dp(A.tiers[i],TG[i].box)}x.restore()}
 // golden trail spiralling up the tree while it appears
 x.globalCompositeOperation='lighter';
 if(t>1.5&&t<4){const q=clamp((t-1.5)/2.1),fade=1-R(3.3,3.9);for(let i=0;i<60;i++){const uu=q-i*.008;if(uu<=0||uu>1)continue;const a=uu*Math.PI*6,rad=(190*(1-uu)+12)*s,px=X(200)+Math.cos(a)*rad,py=Y(470-uu*430),al=(1-i/60)*fade;spr(x,A.glow.gold,px,py,(9+(i%4)*2)*s,al);if(i%8===0)flare(x,px,py,9*s,al)}}
 x.globalCompositeOperation='source-over';
 // Scene 3: presents rise, decorations settle onto the user's own positions
 const gq=ease(clamp((t-3.5)/.7));if(gq>0){const hop=th.fx==='toy'&&t>9?Math.pow(Math.max(0,Math.sin(t*1.8)),10)*8*s:0;x.globalAlpha=gq;dp(A.gifts,FB,(1-gq)*40*s-hop)}
 const wA=R(3,3.6);if(wA>0&&A.wires.length){x.globalAlpha=wA*.75;x.strokeStyle='#15120c';x.lineWidth=Math.max(1,1.1*s);x.lineCap='round';for(const W2 of A.wires){const Q=W2.map(p=>[X(p[0]),Y(p[1])]);if(Q.length<2)continue;x.beginPath();x.moveTo(Q[0][0],Q[0][1]);for(let i=1;i<Q.length-1;i++)x.quadraticCurveTo(Q[i][0],Q[i][1]+3*s,(Q[i][0]+Q[i+1][0])/2,(Q[i][1]+Q[i+1][1])/2);x.lineTo(Q[Q.length-1][0],Q[Q.length-1][1]);x.stroke()}}
 const n=A.orns.length;
 for(const O of A.orns){const st=3.5+(n>1?1.25*O.i/(n-1):0),q=clamp((t-st)/.5);if(q<=0||!O.img)continue;const px=X(O.x),py=Y(O.y);
  x.save();x.translate(px,py);if(O.hang){x.translate(0,-18*s);x.rotate(Math.sin(t*1.5+O.i*1.7)*.06);x.translate(0,18*s)}x.scale(backOut(q),backOut(q));x.globalAlpha=Math.min(1,q*3);x.drawImage(O.img,-22*s,-24*s,44*s,46*s);x.restore();
  if(q<1){x.globalCompositeOperation='lighter';spr(x,A.glow.gold,px,py,(18+16*q)*s,(1-q)*.8);flare(x,px,py-4*s,(10+18*q)*s,1-q);x.globalCompositeOperation='source-over'}}
 // Scene 4: fairy lights switch on along the paths the user drew
 const N=A.bulbs.length;
 if(N&&wA>0){x.globalCompositeOperation='lighter';
  for(const B of A.bulbs){const on=clamp((t-(5+1.4*B.k/N))/.25);if(on<=0)continue;const tw=B.k%3===0?.55+.45*Math.sin(t*B.sp+B.ph):.9+.1*Math.sin(t*.9+B.ph),wave=t>6.6?.35*Math.pow(Math.max(0,Math.sin(t*2.1-B.k*.3)),6):0,br=on*(tw+wave),px=X(B.x),py=Y(B.y);
   spr(x,A.glow[B.col],px,py,70*s,br*.14);spr(x,A.glow[B.col],px,py,24*s,br*.95)}
  x.globalCompositeOperation='source-over';
  for(const B of A.bulbs){const on=clamp((t-(5+1.4*B.k/N))/.25),px=X(B.x),py=Y(B.y);x.globalAlpha=wA;x.fillStyle=on>.5?B.col:B.dim;x.beginPath();x.ellipse(px,py+.6*s,2.8*s,3.7*s,0,0,7);x.fill();if(on>0){x.globalAlpha=on*.9;x.fillStyle='#fff';x.beginPath();x.arc(px-.8*s,py-.4*s,1.3*s,0,7);x.fill()}}
  if(t>5&&t<6.5){const hk=Math.min(N-1,Math.floor((t-5)/1.4*N)),B=A.bulbs[hk];x.globalCompositeOperation='lighter';spr(x,A.glow.gold,X(B.x),Y(B.y),40*s,.9);flare(x,X(B.x),Y(B.y),22*s,.9);x.globalCompositeOperation='source-over'}}
 // a soft wash of light rising through the tree, then the topper ignites
 x.globalCompositeOperation='lighter';
 if(t>5.9&&t<6.8){const q=clamp((t-5.9)/.8);radial(x,X(200),Y(470-430*q),170*s,'rgba(255,222,150,.5)',Math.sin(Math.PI*q)*.6)}
 const tA=R(2.6,3.2),sb=R(6.1,6.6);
 if(tA>0){if(A.topType!==2)radial(x,X(200),Y(44),(62+40*sb+6*Math.sin(t*2))*s,'rgba(255,229,160,.9)',tA*(.3+.6*sb));else radial(x,X(200),Y(52),70*s,'rgba(255,210,140,.7)',tA*.5*sb)}
 x.globalCompositeOperation='source-over';if(tA>0){x.globalAlpha=tA;dp(A.top,TB)}
 x.globalCompositeOperation='lighter';
 const bq=clamp((t-6.2)/.9);if(A.topType!==2&&bq>0&&bq<1){for(let i=0;i<24;i++){const a=i*2.399,r=(30+bq*(140+(i%6)*26))*s;flare(x,X(200)+Math.cos(a)*r,Y(44)+Math.sin(a)*r,(7+(i%4)*3)*s,(1-bq)*.9)}flare(x,X(200),Y(44),(60+90*Math.sin(Math.PI*bq))*s,(1-bq)*.8)}
 if(lit>0)for(const [sx,sy,ph] of A.spark){const a=Math.max(0,Math.sin(t*2.6+ph))*lit;flare(x,X(sx),Y(sy),16*s*a,a*.9)}
 x.globalCompositeOperation='source-over';
}
function drawPanel(x,A,t){const th=A.th,P=A.P,L=A.L,{px,py,pw,ph}=P,e=ease(clamp((t-7.5)/.65));if(e<=0)return;
 x.save();x.globalCompositeOperation='source-over';x.globalAlpha=e;x.translate(0,(1-e)*44);
 x.shadowColor=A.th.light?'rgba(90,70,30,.22)':'rgba(0,0,0,.45)';x.shadowBlur=40;x.shadowOffsetY=14;let g=x.createLinearGradient(0,py,0,py+ph);g.addColorStop(0,th.panel[0]);g.addColorStop(1,th.panel[1]);x.fillStyle=g;x.beginPath();x.roundRect(px,py,pw,ph,34);x.fill();
 x.shadowColor='transparent';x.shadowBlur=0;x.shadowOffsetY=0;
 g=x.createLinearGradient(0,py,0,py+ph*.5);g.addColorStop(0,'rgba(255,255,255,.08)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fill();
 x.strokeStyle=th.border;x.lineWidth=2.5;x.stroke();x.globalAlpha=e*.45;x.lineWidth=1.2;x.beginPath();x.roundRect(px+12,py+12,pw-24,ph-24,26);x.stroke();x.globalAlpha=e;
 const bq=clamp((t-7.8)/1.1);if(bq>0&&bq<1){const cx=px-200+(pw+400)*bq,gg=x.createLinearGradient(cx-170,0,cx+170,0);gg.addColorStop(0,'rgba(255,240,200,0)');gg.addColorStop(.5,'rgba(255,246,214,.95)');gg.addColorStop(1,'rgba(255,240,200,0)');x.strokeStyle=gg;x.lineWidth=3.5;x.globalCompositeOperation='lighter';x.beginPath();x.roundRect(px,py,pw,ph,34);x.stroke();x.globalCompositeOperation='source-over'}
 x.fillStyle=th.accent;for(const [cx,cy] of [[px+26,py+26],[px+pw-26,py+26],[px+26,py+ph-26],[px+pw-26,py+ph-26]]){x.beginPath();x.moveTo(cx,cy-5);x.lineTo(cx+5,cy);x.lineTo(cx,cy+5);x.lineTo(cx-5,cy);x.fill()}
 let y=py+40;x.textAlign='center';x.font='26px Georgia, serif';x.fillText('✦',540,y+21);x.strokeStyle=th.accent;x.lineWidth=1.3;x.globalAlpha=e*.7;x.beginPath();x.moveTo(420,y+12);x.lineTo(514,y+12);x.moveTo(566,y+12);x.lineTo(660,y+12);x.stroke();y+=38;
 const show=a=>ease(clamp((t-a)/.45));
 if(S.to){const q=show(8);x.globalAlpha=e*q;x.fillStyle=th.text;x.font=`700 40px ${L.bf}`;ctext(x,L.dear(S.to),540,y+42+(1-q)*10,820);y+=60}
 x.font=`400 ${P.fs}px ${L.bf}`;x.fillStyle=th.text;P.lines.forEach((l,i)=>{const q=show(8.2+i*.14);x.globalAlpha=e*q;ctext(x,l,540,y+P.fs*.84+(1-q)*10,820);y+=P.lh});
 if(S.from){const q=show(8.3+P.lines.length*.14);x.globalAlpha=e*q;x.fillStyle=th.accent;x.font=`italic 600 42px "Playfair Display", ${L.bf}`;ctext(x,'— '+S.from,540,y+64+(1-q)*10,820)}
 x.restore()}
/* Branded footer: a thin gold divider with a sparkle, then the main line, the company greeting and a small label.
   Same function for the preview, the image and every video frame, in 9:16 and (scaled) 4:5. Appears after the wish. */
function drawFooter(x,A,t){const F=A.P.F,lt=!!A.th.light,q=a=>ease(clamp((t-a)/.6));if(t<9)return;
 const C=lt?{main:'#7a5014',co:'#2b2622',div:'160,122,52',lab:'rgba(122,80,20,.85)',sh:'rgba(255,252,240,.85)'}
           :{main:'#f2d28c',co:'#fff4de',div:'214,178,104',lab:'rgba(242,210,140,.82)',sh:'rgba(0,0,0,.62)'};
 x.save();x.textAlign='center';x.globalCompositeOperation='source-over';
 let y=F.top+12;const d=q(9);
 // a soft, feathered shade (no box) so the lines stay readable over busy decorations
 const cy=F.top+F.h/2,sg=x.createRadialGradient(540,cy,0,540,cy,520);sg.addColorStop(0,lt?'rgba(255,250,238,.62)':'rgba(3,10,22,.5)');sg.addColorStop(1,lt?'rgba(255,250,238,0)':'rgba(3,10,22,0)');
 x.save();x.translate(540,cy);x.scale(1,(F.h*.95)/520);x.translate(-540,-cy);x.globalAlpha=q(9.2);x.fillStyle=sg;x.fillRect(0,cy-520,1080,1040);x.restore();
 // divider grows outward from the centre, with a soft twinkling sparkle
 const half=190*d;for(const sg of [-1,1]){const a=540+sg*26,b=a+sg*half,g=x.createLinearGradient(a,0,b,0);g.addColorStop(0,`rgba(${C.div},.85)`);g.addColorStop(1,`rgba(${C.div},0)`);
  x.globalAlpha=d;x.strokeStyle=g;x.lineWidth=1.6;x.beginPath();x.moveTo(a,y);x.lineTo(b,y);x.stroke()}
 x.globalCompositeOperation='lighter';spr(x,A.glow.gold,540,y,34,(.35+.12*Math.sin(t*3.2))*d);flare(x,540,y,(12+1.5*Math.sin(t*2.4))*d,d);x.globalCompositeOperation='source-over';
 x.shadowColor=C.sh;x.shadowBlur=12;y+=26;
 const m=q(9.35);x.globalAlpha=m;x.fillStyle=C.main;x.font=F.mf;F.main.forEach(l=>{y+=F.mlh;ctext(x,l,540,y-10+(1-m)*8,900)});
 const c=q(9.65);y+=6;x.globalAlpha=c;x.fillStyle=C.co;x.font=F.cf;F.co.forEach(l=>{y+=F.clh;ctext(x,l,540,y-8+(1-c)*8,920)});
 const lb=q(9.9);y+=10+22;x.globalAlpha=lb;x.fillStyle=C.lab;x.font=F.lf;if('letterSpacing' in x)x.letterSpacing=F.latin?'5px':'1px';ctext(x,F.lab,540,y-4,600);if('letterSpacing' in x)x.letterSpacing='0px';
 x.restore()}

/* ---------- output formats ----------
   9:16 (Story & Status) draws the card as is. 4:5 (Social Media Post) keeps the whole 9:16 card, centred, and fills the
   extra width with a soft blurred extension of the same background. One function serves the preview, image and video. */
const FORMATS={'916':{ar:9/16,img:[1080,1920],vid:[720,1280]},'45':{ar:4/5,img:[1080,1350],vid:[720,900]}};
/* blurred side fill: downscale/upscale blur (works where ctx.filter does not), then a theme-matched wash */
function sideFill(A){if(A.ext)return A.ext;const sm=canvas(12,21),g=sm.getContext('2d');g.imageSmoothingQuality='high';g.drawImage(A.bg,0,0,12,21);const md=canvas(72,128),mg=md.getContext('2d');mg.imageSmoothingQuality='high';mg.drawImage(sm,0,0,72,128);
 const c=canvas(1080,1350),x=c.getContext('2d');x.imageSmoothingQuality='high';const w=1080*1.12,h=w*16/9;x.drawImage(md,(1080-w)/2,(1350-h)/2,w,h);
 x.fillStyle=A.th.light?'rgba(255,250,240,.18)':'rgba(3,10,20,.45)';x.fillRect(0,0,1080,1350);return A.ext=c}
function drawOut(x,W,H,t,A,o){if(A.fmt!=='45')return drawScene(x,W,H,t,A,o);
 if(A.pbg){const cw=H*9/16,ox=(W-cw)/2,k=H/1920,z=1.015+.05*(1-ease(clamp(t/9))),dx=Math.sin(t*.23)*6*k,dy=Math.cos(t*.19)*5*k;
  x.save();x.globalAlpha=1;x.globalCompositeOperation='source-over';x.drawImage(A.pbg,W/2-W/2*z+dx,H/2-H/2*z+dy,W*z,H*z);
  // snow drifting over the side areas too, so the whole post feels alive
  const th=A.th,amb=clamp((t-.2)/1.4);if(th.snow[2]){x.fillStyle=th.snow[0];for(const f of A.flakes){const py=((f.y+f.v*t)%1960-20)*k,px=f.x/1080*W+Math.sin(t*.9+f.p)*24*k;if(px>ox&&px<ox+cw)continue;x.globalAlpha=th.snow[1]*(.45+f.r*.1)*amb;x.beginPath();x.arc(px,py,f.r*k,0,7);x.fill()}}
  x.translate(ox,0);drawScene(x,cw,H,t,A,{...o,noBg:1});x.setTransform(x.getTransform().translate(-ox,0));
  const fade=o&&o.nofade?0:1-ease(clamp(t/1.3));if(fade>0){x.globalAlpha=fade;x.fillStyle='#000';x.fillRect(0,0,W,H)}x.restore();return}
 const cw=H*9/16,ox=(W-cw)/2;x.save();x.drawImage(sideFill(A),0,0,W,H);
 // a soft shadow where the card meets the extension, so the two blend rather than butt together
 for(const [a,b] of [[ox,ox-W*.06],[ox+cw,ox+cw+W*.06]]){const g=x.createLinearGradient(a,0,b,0);g.addColorStop(0,A.th.light?'rgba(120,100,60,.22)':'rgba(0,0,0,.42)');g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;x.fillRect(Math.min(a,b),0,Math.abs(b-a),H)}
 x.beginPath();x.rect(ox,0,cw,H);x.clip();x.translate(ox,0);drawScene(x,cw,H,t,A,o);x.restore()}
async function makeCard(A){const [cw,ch]=FORMATS[A.fmt].img,c=canvas(cw,ch);drawOut(c.getContext('2d'),cw,ch,A.END,A);return new Promise((ok,no)=>c.toBlob(b=>b?ok(b):no(new Error('blob')),'image/jpeg',.92))}

/* live animated preview in a visible canvas */
let pvRAF=0;
function playPreview(cv,A,from=0){cancelAnimationFrame(pvRAF);const box=cv.parentElement.getBoundingClientRect();const ar=FORMATS[A.fmt].ar;let h=box.height-16,w=h*ar;if(w>box.width-16){w=box.width-16;h=w/ar}if(w<20)return;
 cv.style.width=w+'px';cv.style.height=h+'px';const dpr=Math.min(2,devicePixelRatio||1);cv.width=Math.round(Math.min(1080,w*dpr));cv.height=Math.round(cv.width/ar);const x=cv.getContext('2d');
 if(still){drawOut(x,cv.width,cv.height,A.END,A);return}
 const t0=performance.now()-from*1000,stop=A.END+6;const f=()=>{const t=(performance.now()-t0)/1000;drawOut(x,cv.width,cv.height,Math.min(t,stop),A,{lite:LOW});if(t<stop)pvRAF=requestAnimationFrame(f)};f()}
function stopPreview(){cancelAnimationFrame(pvRAF);pvRAF=0}

