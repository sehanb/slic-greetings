/* Step flow, generation, page snow and start-up. */
/* ---------- steps ---------- */
/* steps: 0 decorate · 1 scene (background + music) · 2 wish · 3 share */
const NAMES=['Decorate your tree','Choose your scene','Write your wish','Share the joy'],SHARE=3;
function go(n){if(step===1&&n!==1)stopPreviewMusic();step=n;$('#dots').querySelectorAll('i').forEach((d,i)=>d.classList.toggle('on',i===n));$('#stepName').textContent=NAMES[n];
 $('#meterBox').hidden=n!==0;$('#langs').hidden=n!==2;
 ['#s1','#sS','#s2','#s3'].forEach((s,i)=>$(s).hidden=i!==n);tb.hidden=n===SHARE;setFramed(n===1||n===2);$('#stage').classList.toggle('card',n===SHARE);document.body.classList.toggle('card',n===SHARE);
 $('#pv').hidden=n!==SHARE||!!vidURL;$('#vid').hidden=n!==SHARE||!vidURL;$('#replay').hidden=n!==SHARE||!!vidURL||still;$('#back2').hidden=$('#again').hidden=n!==SHARE;
 if(n!==SHARE){stopPreview();holdForVideo(false);const v=$('#vid');if(!v.paused)v.pause()}else if(vidURL){const v=$('#vid');v.play().catch(()=>{})}
 if(n===1)markMusic();hint.hidden=n!==0;hint.textContent=HINTS[tab];$('#sheet').scrollTop=0}
$('#to2').onclick=()=>{if(S.orn.length+Math.floor(bulbs()/8)<3){toast('Add a few decorations or lights first');return}go(1)};
$('#backS').onclick=()=>go(0);
$('#toWish').onclick=()=>{if(!S.msg){S.msg=LANG[S.lang].p[0];msgEl.value=S.msg;count()}drawPresets();go(2)};
$('#back1').onclick=()=>go(1);$('#back2').onclick=()=>go(2);
function note(m){const n=$('#vidNote');n.hidden=!m;n.textContent=m||''}
function resetVideo(){vidBlob=null;if(vidURL)URL.revokeObjectURL(vidURL);vidURL='';const v=$('#vid');v.pause();v.removeAttribute('src');v.load();$('#pre').hidden=false;$('#post').hidden=true;note(pickMime()?'':'This browser cannot create videos. You can still share the image.')}
/* Generate: card image, then straight into the full-screen video build, then the video with share options */
$('#to3').onclick=async()=>{if(busy)return;S.msg=msgEl.value.trim();if(!S.msg){toast('Please write or pick a wish');msgEl.focus();return}
 busy=true;const b=$('#to3');b.disabled=true;$('#gen').hidden=false;setGen(0,0);
 try{CA=await buildAssets();cardBlob=await makeCard(CA);resetVideo();go(SHARE)}
 catch(e){console.error(e);$('#gen').hidden=true;busy=false;b.disabled=false;toast('Sorry, the card could not be created. Please try again.');return}
 busy=false;b.disabled=false;if(pickMime())await genVideo();else{$('#gen').hidden=true;playPreview($('#pv'),CA)}};
$('#replay').onclick=()=>{if(CA)playPreview($('#pv'),CA)};
const GEN=['Preparing your Christmas magic…','Decorating your tree…','Lighting up your Christmas…','Adding your personal wish…','Wrapping your greeting…'];
function setGen(p,i){const v=Math.round(clamp(p)*100);$('#genBar').style.width=v+'%';$('#genPct').textContent=v+'%';$('#genMsg').textContent=GEN[i]}
function lock(on){document.querySelectorAll('#s3 button,#mus,.side').forEach(b=>b.disabled=on)}
/* Play the finished video with its sound. Browsers may block sound without a tap, so fall back to muted and unmute on the first tap. */
let vidHeld=false;function holdForVideo(on){if(on!==vidHeld){vidHeld=on;on?bgmHoldOn():bgmHoldOff()}}
function playWithSound(v){v.muted=false;v.play().then(()=>holdForVideo(true)).catch(()=>{v.muted=true;v.play().catch(()=>{});toast('Tap the video to hear the music')})}
$('#vid').addEventListener('click',e=>{const v=e.currentTarget;if(v.muted){v.muted=false;holdForVideo(true);v.play().catch(()=>{})}else if(v.paused)v.play().catch(()=>{});else v.pause()});
async function genVideo(){if(busy||!CA)return;busy=true;lock(true);stopPreview();$('#replay').hidden=true;$('#gen').hidden=false;setGen(0,0);
 try{vidBlob=await makeVideo(CA,(p,t,ph)=>{if(ph==='wrap'){setGen(.97,4);return}setGen(.02+.93*p,t<1.5?0:t<5?1:t<6.5?2:3)});
  setGen(1,4);vidURL=URL.createObjectURL(vidBlob);const v=$('#vid');v.src=vidURL;$('#pv').hidden=true;v.hidden=false;playWithSound(v);
  $('#pre').hidden=true;$('#post').hidden=false;note(vidExt==='mp4'?'':'This browser saved the video as WebM, which WhatsApp may not accept. For an MP4 video, use Chrome, Edge or Safari.');chime(1047);setTimeout(()=>chime(1568),160)}
 catch(e){console.error(e);note('The video could not be created in this browser. You can still share the image.');$('#replay').hidden=still;playPreview($('#pv'),CA,CA.END)}
 finally{$('#gen').hidden=true;lock(false);busy=false}}
$('#vidShare').onclick=()=>vidBlob&&sendFile(vidBlob,'christmas-greeting.'+vidExt);
$('#vidSave').onclick=()=>vidBlob&&saveFile(vidBlob,'christmas-greeting.'+vidExt);
$('#imgShare').onclick=$('#imgShare2').onclick=()=>cardBlob&&sendFile(cardBlob,'christmas-greeting.jpg');
$('#imgSave').onclick=$('#imgSave2').onclick=()=>cardBlob&&saveFile(cardBlob,'christmas-greeting.jpg');
$('#again').onclick=()=>{S=blank();hist=[];cheered=false;CA=null;cardBlob=null;msgEl.value='';$('#to').value='';$('#from').value='';count();marks.forEach(m=>m());resetVideo();render();setTab(0);go(0)};
$('#mine').onclick=()=>{try{history.replaceState(null,'',baseURL())}catch(e){}stopPreview();S=blank();CA=null;marks.forEach(m=>m());show('#vStudio');render();setTab(0);go(0)};
function show(id){document.body.classList.toggle('home',id==='#vIntro');document.body.classList.toggle('studio',id==='#vStudio');document.querySelectorAll('.view').forEach(v=>v.classList.toggle('on','#'+v.id===id))}
let tt;function toast(m){const t=$('#toast');t.textContent=m;t.classList.add('on');clearTimeout(tt);tt=setTimeout(()=>t.classList.remove('on'),2600)}
/* keep the preview sharp when the window or phone rotates */
let rsT;new ResizeObserver(()=>{clearTimeout(rsT);rsT=setTimeout(()=>{if(step===SHARE&&CA&&!vidURL&&!busy&&$('#vStudio').classList.contains('on'))playPreview($('#pv'),CA,CA.END);if(RA&&$('#vRecv').classList.contains('on'))playPreview($('#rCv'),RA,RA.END)},200)}).observe($('main'));

/* ---------- boot ---------- */
let RA=null;
$('#brand').innerHTML=CONFIG.logo?'<img alt="">':`<svg viewBox="0 0 40 40"><circle cx="20" cy="20" r="20" fill="#d62839"/><path d="${star(20,21,13,5.5,5)}" fill="#f7c95c"/></svg><span></span>`;
if(CONFIG.logo){$('#brand img').src=CONFIG.logo;$('#brand img').alt=CONFIG.brand}else $('#brand span').textContent=CONFIG.brand;
drawTypes();markCols();markSch();drawPresets();count();setTab(0);
const shared=readShared();
if(shared){S=shared;show('#vRecv');buildAssets().then(a=>{RA=a;playPreview($('#rCv'),a)}).catch(e=>console.error(e));
 $('#rCv').onclick=()=>{if(RA)playPreview($('#rCv'),RA)}}
