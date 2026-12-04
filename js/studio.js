/* The decorating editor and wish form. */
/* ---------- studio ---------- */
const tb=$('#tb'),hint=$('#hint');
const HINTS=['Drag a decoration onto the tree, or tap one then tap the tree','Draw on the tree with your finger to string lights','Choose your tree and topper'];
function render(){
 tb.innerHTML=treeSVG(S,{live:true});popI=-1;applyBg();markBg();
 const score=S.orn.length+Math.floor(bulbs()/8);$('#meter').style.width=Math.min(100,score/GOAL*100)+'%';
 if(score>=GOAL&&!cheered){cheered=true;toast('Your tree is glowing with Christmas spirit!');chime(1047)}
 $('#undo').disabled=!hist.length;
}
const save=()=>{hist.push(JSON.stringify({o:S.orn,l:S.li}));if(hist.length>80)hist.shift()};
function svgPt(cx,cy){const svg=tb.querySelector('svg'),p=svg.createSVGPoint();p.x=cx;p.y=cy;const q=p.matrixTransform(svg.getScreenCTM().inverse());return [Math.round(q.x),Math.round(q.y)]}
function nudge(msg){hint.textContent=msg;tb.classList.remove('shake');void tb.offsetWidth;tb.classList.add('shake')}
function place(t,x,y){if(!inTree(x,y)){nudge('Drop it on the branches');return}if(S.orn.length>=MAXO){toast('Your tree is full! Drag one off to add more.');return}
 save();S.orn.push([t,pick.c,x,y]);popI=S.orn.length-1;chime(700+Math.random()*400);render();hint.textContent=HINTS[tab]}
function addLight(x,y){if(!inTree(x,y,3)){drawing.cur=null;return}
 let c=drawing.cur;if(!c){if(bulbs()>=MAXB){toast('That is a lot of lights! Clear some to draw more.');return}c={c:pick.s,p:[[x,y]]};S.li.push(c);drawing.cur=c;drawing.n++;render();return}
 const before=c.p.length,last=c.p[c.p.length-1],seg=resample([last,[x,y]]).slice(1);for(const p of seg){if(bulbs()>=MAXB)break;c.p.push(p)}
 if(c.p.length>before){drawing.n++;render();if(drawing.n%3===0)chime(520+(drawing.n%12)*60,.05)}}
tb.addEventListener('pointerdown',e=>{
 if(step!==0)return;e.preventDefault();const [x,y]=svgPt(e.clientX,e.clientY);
 if(tab===1){save();drawing={cur:null,n:0};tb.setPointerCapture(e.pointerId);addLight(x,y);return}
 const g=e.target.closest('.o');if(g){drag={i:+g.dataset.i,g,moved:false};tb.setPointerCapture(e.pointerId);return}
 if(tab===0)place(pick.t,x,y)});
tb.addEventListener('pointermove',e=>{if(drawing){const [x,y]=svgPt(e.clientX,e.clientY);addLight(x,y);return}
 if(!drag)return;const [x,y]=svgPt(e.clientX,e.clientY);drag.moved=true;drag.x=x;drag.y=y;drag.g.setAttribute('transform',`translate(${x} ${y})`);drag.g.style.opacity=inTree(x,y)?1:.35});
function endTree(){if(drawing){if(!drawing.n)hist.pop();drawing=null;render();return}
 if(!drag)return;const d=drag;drag=null;if(!d.moved)return;save();
 if(inTree(d.x,d.y)){S.orn[d.i][2]=d.x;S.orn[d.i][3]=d.y}else{S.orn.splice(d.i,1);toast('Decoration removed')}render()}
tb.addEventListener('pointerup',endTree);tb.addEventListener('pointercancel',endTree);

/* drag from the tray onto the tree */
const ghost=$('#ghost');
$('#types').addEventListener('pointerdown',e=>{const b=e.target.closest('.tile');if(!b)return;dd={t:+b.dataset.i,sx:e.clientX,sy:e.clientY,on:false,id:e.pointerId,touch:e.pointerType!=='mouse'}});
window.addEventListener('pointermove',e=>{if(!dd||e.pointerId!==dd.id)return;const dx=e.clientX-dd.sx,dy=e.clientY-dd.sy;
 if(!dd.on){if(dd.touch?(dy<-8&&Math.abs(dy)>Math.abs(dx)):Math.hypot(dx,dy)>6){dd.on=true;ghost.innerHTML=`<svg viewBox="-20 -21 40 40" width="64" height="64">${orn(dd.t,pick.c,'gh')}</svg>`;ghost.style.display='block';hint.textContent='Drop it on the branches'}else return}
 e.preventDefault();const oy=dd.touch?44:0;ghost.style.transform=`translate(${e.clientX-32}px,${e.clientY-32-oy}px)`},{passive:false});
window.addEventListener('pointerup',e=>{if(!dd||e.pointerId!==dd.id)return;const d=dd;dd=null;ghost.style.display='none';
 if(!d.on){pick.t=d.t;drawTypes();hint.textContent=`${TYPES[d.t]} selected. Tap the tree, or drag it up.`;return}
 const [x,y]=svgPt(e.clientX,e.clientY-(d.touch?44:0));place(d.t,x,y)});
window.addEventListener('pointercancel',()=>{dd=null;ghost.style.display='none'});
$('#types').addEventListener('click',e=>{if(e.detail!==0)return;const b=e.target.closest('.tile');if(b){pick.t=+b.dataset.i;drawTypes()}});

function setCur(){tb.style.cursor=tab===0?`url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="-20 -21 40 40" width="40" height="40">${orn(pick.t,pick.c,'cu')}</svg>`)}") 20 21, pointer`:""}
function drawTypes(){setCur();$('#types').innerHTML=TYPES.map((t,i)=>`<button type="button" class="tile${i===pick.t?' sel':''}" data-i="${i}" aria-label="${t}" title="${t}"><svg viewBox="-20 -21 40 40">${orn(i,pick.c,'tl'+i)}</svg></button>`).join('')}
$('#cols').innerHTML=COLORS.map((c,i)=>`<button type="button" data-i="${i}" style="background:radial-gradient(circle at 35% 30%,${shade(c,.55)},${c} 45%,${shade(c,-.45)})" aria-label="${CNAMES[i]}" title="${CNAMES[i]}"></button>`).join('');
const markCols=()=>$('#cols').querySelectorAll('button').forEach(b=>b.classList.toggle('sel',+b.dataset.i===pick.c));
$('#cols').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;pick.c=+b.dataset.i;markCols();drawTypes()});
$('#schemes').innerHTML=SCH.map((s,i)=>`<button type="button" class="sch" data-i="${i}"><span class="bl">${[0,1,2,3].map(k=>`<i style="background:${s.c[k%s.c.length]};box-shadow:0 0 8px ${s.c[k%s.c.length]}"></i>`).join('')}</span>${s.n}</button>`).join('');
const markSch=()=>$('#schemes').querySelectorAll('button').forEach(b=>b.classList.toggle('sel',+b.dataset.i===pick.s));
$('#schemes').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;pick.s=+b.dataset.i;markSch();hint.textContent=`${SCH[pick.s].n} lights. Draw on the tree!`});
function seg(el,items,get,set){el.innerHTML=items.map((t,i)=>`<button type="button" data-i="${i}">${t}</button>`).join('');
 const mark=()=>el.querySelectorAll('button').forEach(b=>b.classList.toggle('sel',+b.dataset.i===get()));
 el.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;set(+b.dataset.i);mark()});mark();return mark}

/* background cards + crossfade on the editing stage */
/* only the image backgrounds are offered; THEMES[0] (drawn night sky) stays as a fallback for old links */
$('#bgs').innerHTML=THEMES.slice(1).map((th,i)=>`<button type="button" class="bgc" data-i="${i}" aria-label="${th.n} background" title="${th.n}"><span class="th" style="background-image:url(${th.img})"></span><span class="nm">${th.n}</span></button>`).join('');
/* keep the chosen option in view inside its row */
function reveal(row,el){if(!el)return;const r=row.getBoundingClientRect(),b=el.getBoundingClientRect();if(b.left<r.left+34||b.right>r.right-34)row.scrollBy({left:b.left+b.width/2-(r.left+r.width/2),behavior:'smooth'})}
function markBg(){let cur=null;$('#bgs').querySelectorAll('button').forEach(b=>{const on=+b.dataset.i===S.bg;b.classList.toggle('sel',on);b.setAttribute('aria-pressed',on);if(on)cur=b});$('#bgName').textContent=theme().n;if(step===1)reveal($('#bgs'),cur)}
/* see-through ◀ ▶ buttons step to the previous / next background or music */
document.querySelectorAll('.nav').forEach(n=>n.addEventListener('click',()=>{const d=+n.dataset.d;
 if(n.dataset.for==='bgs'){const k=THEMES.length-1;S.bg=((S.bg<0?0:S.bg)+d+k)%k;render()}
 else{S.music=(S.music+d+MUSIC.length)%MUSIC.length;previewMusic(S.music);reveal($('#tracks'),$(`#tracks [data-i="${S.music}"]`))}}));
$('#bgs').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;S.bg=+b.dataset.i;render()});
let bgFlip=0,lastBg=null;
/* Scene + wish steps show the whole background as a card: the tree moves into the frame, shifted like the final card. */
function setFramed(on){const fr=$('#frame'),st=$('#stage');fr.hidden=!on;st.classList.toggle('framed',on);document.body.classList.toggle('framed',on);
 if(on){if(tb.parentNode!==fr)fr.appendChild(tb);frameBg()}else if(tb.parentNode!==st){st.insertBefore(tb,fr.nextSibling);tb.style.transform=''}}
function frameBg(){const th=theme(),fr=$('#frame');fr.style.backgroundImage=th.img?`url(${th.img})`:'';if(step===1)markBg();if(tb.parentNode===fr)tb.style.transform=`translateX(${((th.cx-540)/10.8).toFixed(1)}%)`}
function applyBg(){const th=theme();$('#stage').style.setProperty('--aura',th.aura);document.body.classList.toggle('hasimg',!!th.img);frameBg();if(lastBg===th.img)return;lastBg=th.img;
 const ls=document.querySelectorAll('#scene .bgl');bgFlip^=1;const on=ls[bgFlip],off=ls[bgFlip^1];if(th.img){on.style.backgroundImage=`url(${th.img})`;on.classList.add('on')}else on.classList.remove('on');off.classList.remove('on')}
const marks=[seg($('#trees'),TREES.map(t=>t.n),()=>S.tree,v=>{S.tree=v;render()}),seg($('#tops'),TOPS,()=>S.top,v=>{S.top=v;render()})];
function setTab(t){tab=t;$('#tabs').querySelectorAll('button').forEach(b=>b.classList.toggle('sel',+b.dataset.t===t));['#p0','#p1','#p2'].forEach((p,i)=>$(p).hidden=i!==t);tb.classList.toggle('lights',t===1);setCur();hint.textContent=HINTS[t]}
$('#tabs').addEventListener('click',e=>{const b=e.target.closest('button');if(b)setTab(+b.dataset.t)});
function randomOrn(n){const out=[];let k=0;while(out.length<n&&k++<4000){const x=30+Math.random()*340,y=80+Math.random()*330;if(!inTree(x,y,14)||out.some(o=>Math.hypot(o[2]-x,o[3]-y)<34))continue;out.push([Math.floor(Math.random()*TYPES.length),Math.floor(Math.random()*COLORS.length),Math.round(x),Math.round(y)])}return out}
$('#auto').onclick=()=>{save();S.orn=randomOrn(15);if(!S.li.length)S.li=autoLights(pick.s);render();chime(880);setTimeout(()=>chime(1175),120)};
$('#autoL').onclick=()=>{save();S.li=S.li.concat(autoLights(pick.s));while(bulbs()>MAXB)S.li.shift();render();chime(988)};
$('#clearL').onclick=()=>{if(!S.li.length)return;save();S.li=[];render();toast('Lights cleared. Undo brings them back.')};
$('#undo').onclick=()=>{if(!hist.length)return;const h=JSON.parse(hist.pop());S.orn=h.o;S.li=h.l;render()};
$('#clear').onclick=()=>{if(!S.orn.length&&!S.li.length)return;save();S.orn=[];S.li=[];cheered=false;render();toast('Tree cleared. Undo brings it back.')};

/* soundtrack cards on the scene screen: tap to choose and hear a preview */
const PLAY='<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>';
$('#tracks').innerHTML=MUSIC.map((m,i)=>`<button type="button" class="trk" data-i="${i}" aria-pressed="false"><span class="pl">${PLAY}</span><span><b></b><small></small></span></button>`).join('');
$('#tracks').querySelectorAll('.trk').forEach((b,i)=>{b.querySelector('b').textContent=MUSIC[i].n;b.querySelector('small').textContent=MUSIC[i].d||''});
function markMusic(on=-1){$('#tracks').querySelectorAll('.trk').forEach(b=>{const i=+b.dataset.i;b.classList.toggle('sel',i===S.music);b.classList.toggle('on',i===on);b.setAttribute('aria-pressed',i===S.music)})}
$('#tracks').addEventListener('click',e=>{const b=e.target.closest('.trk');if(!b)return;const i=+b.dataset.i;if(i===S.music&&pvBus){stopPreviewMusic();return}S.music=i;previewMusic(i)});

/* ---------- wish ---------- */
/* output format: 9:16 Story & Status (default) or 4:5 Social Media Post */
function markFmt(){document.querySelectorAll('#fmts .fmt').forEach(b=>{const on=b.dataset.f===S.fmt;b.classList.toggle('sel',on);b.setAttribute('aria-checked',on)})}
$('#fmts').addEventListener('click',e=>{const b=e.target.closest('.fmt');if(!b)return;S.fmt=b.dataset.f;markFmt()});
/* keep the focused field visible above the keyboard and the sticky action bar */
$('#s2').addEventListener('focusin',e=>{if(e.target.matches('input,textarea'))setTimeout(()=>e.target.scrollIntoView({block:'center',behavior:'smooth'}),300)});
const msgEl=$('#msg');
/* preset wishes: a swipeable row of cards with position dots; the chosen card scrolls into view */
const tray=$('#presets'),pdots=$('#pdots');let drawnLang='',lastSel=-1;
function drawPresets(){const L=LANG[S.lang];
 if(drawnLang!==S.lang){drawnLang=S.lang;lastSel=-1;
  tray.innerHTML=L.p.map((p,i)=>`<button type="button" class="chip" data-i="${i}"><span class="ct"></span></button>`).join('');
  tray.querySelectorAll('button').forEach((b,i)=>{b.firstChild.textContent=L.p[i];b.title=L.p[i]}); // full wish on hover / for screen readers
  pdots.innerHTML=L.p.map((p,i)=>`<button type="button" data-i="${i}" aria-label="Wish ${i+1} of ${L.p.length}"></button>`).join('');
  tray.scrollLeft=0;const ff=S.lang==='en'?'':L.bf;msgEl.style.fontFamily=ff;tray.style.fontFamily=ff}
 markPreset()}
function markPreset(){const i=LANG[S.lang].p.indexOf(S.msg);tray.querySelectorAll('.chip').forEach((b,k)=>b.classList.toggle('sel',k===i));
 if(i>=0&&i!==lastSel&&!$('#s2').hidden){const c=tray.children[i];tray.scrollTo({left:c.offsetLeft-parseFloat(getComputedStyle(tray).paddingLeft||0),behavior:still?'auto':'smooth'})}
 if(!$('#s2').hidden)lastSel=i;markDots()}
function markDots(){const c=tray.children[0];if(!c)return;const stepW=c.offsetWidth+parseFloat(getComputedStyle(tray).columnGap||8),max=tray.scrollWidth-tray.clientWidth;
 const on=tray.scrollLeft>=max-4?tray.children.length-1:Math.round(tray.scrollLeft/stepW);pdots.querySelectorAll('button').forEach((d,k)=>d.classList.toggle('on',k===on))}
tray.addEventListener('scroll',()=>requestAnimationFrame(markDots),{passive:true});
pdots.addEventListener('click',e=>{const d=e.target.closest('button');if(!d)return;const c=tray.children[+d.dataset.i];tray.scrollTo({left:c.offsetLeft-parseFloat(getComputedStyle(tray).paddingLeft||0),behavior:'smooth'})});
tray.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;S.msg=LANG[S.lang].p[+b.dataset.i];msgEl.value=S.msg;count();markPreset()});
const isPreset=m=>!m||Object.values(LANG).some(L=>L.p.includes(m));
/* switching language swaps a preset for the new language's first wish, but never replaces the customer's own words */
seg($('#langs'),Object.values(LANG).map(l=>l.s),()=>Object.keys(LANG).indexOf(S.lang),v=>{S.lang=Object.keys(LANG)[v];
 if(isPreset(S.msg)){S.msg=LANG[S.lang].p[0];msgEl.value=S.msg;count()}else if(step===2)toast('Your own message was kept');drawPresets()});
/* 160 visible characters: Sinhala and Tamil letters are often several code points, so count grapheme clusters */
const MAXCH=160,gseg=window.Intl&&Intl.Segmenter?new Intl.Segmenter(undefined,{granularity:'grapheme'}):null;
const glen=s=>gseg?[...gseg.segment(s)].length:[...s].length;
const gcut=(s,n)=>gseg?[...gseg.segment(s)].slice(0,n).map(x=>x.segment).join(''):[...s].slice(0,n).join('');
const count=()=>$('#count').textContent=`${glen(msgEl.value)} / ${MAXCH}`;
msgEl.addEventListener('input',()=>{if(glen(msgEl.value)>MAXCH){const p=msgEl.selectionStart;msgEl.value=gcut(msgEl.value,MAXCH);msgEl.setSelectionRange(p,p)}S.msg=msgEl.value;count();markPreset()});
$('#to').addEventListener('input',e=>S.to=e.target.value.trim());
$('#from').addEventListener('input',e=>S.from=e.target.value.trim());

