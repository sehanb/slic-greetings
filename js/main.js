/* Step flow, generation, page snow and start-up. */
/* ---------- steps ---------- */
/* steps: 0 decorate · 1 scene (background + music) · 2 wish · 3 share */
const NAMES=['Decorate your tree','Choose your scene','Write your wish','Share the joy'],SHARE=3;
function go(n){if(step===1&&n!==1)stopPreviewMusic();step=n;$('#dots').querySelectorAll('i').forEach((d,i)=>d.classList.toggle('on',i===n));$('#stepName').textContent=NAMES[n];
 $('#meterBox').hidden=n!==0;$('#langs').hidden=n!==2;
 ['#s1','#sS','#s2','#s3'].forEach((s,i)=>$(s).hidden=i!==n);tb.hidden=n===SHARE;setFramed(n===1);document.body.classList.toggle('wish',n===2);if(n===2){markFmt();requestAnimationFrame(markPreset)}$('#stage').classList.toggle('card',n===SHARE);document.body.classList.toggle('card',n===SHARE);
 $('#pv').hidden=n!==SHARE||!!vidURL;$('#vbox').hidden=n!==SHARE||!vidURL;$('#replay').hidden=n!==SHARE||!!vidURL||still;
 if(n!==SHARE){stopPreview();closePick();holdForVideo(false);const v=$('#vid');if(!v.paused)v.pause()}else{setShareTheme();markAvail();if(vidURL){fitCard();$('#vid').play().catch(()=>{})}}
 if(n===1)markMusic();hint.hidden=n!==0;hint.textContent=HINTS[tab];$('#sheet').scrollTop=0}
$('#to2').onclick=()=>{if(S.orn.length+Math.floor(bulbs()/8)<3){toast('Add a few decorations or lights first');return}go(1)};
$('#backS').onclick=()=>go(0);
$('#toWish').onclick=()=>{if(!S.msg){S.msg=LANG[S.lang].p[0];msgEl.value=S.msg;count()}drawPresets();go(2)};
$('#back1').onclick=()=>go(1);$('#back2').onclick=()=>go(2);
let noteMsg='';function note(m){noteMsg=m||''}
function resetVideo(){vidBlob=null;if(vidURL)URL.revokeObjectURL(vidURL);vidURL='';const v=$('#vid');v.pause();v.removeAttribute('src');v.load();$('#vbox').hidden=true;markAvail();note('')}
/* Generate: card image, then straight into the full-screen video build, then the video with share options */
$('#to3').onclick=()=>{if(busy)return;S.msg=msgEl.value.trim();if(!S.msg){toast('Please write or pick a wish');msgEl.focus();return}createGreeting()};
/* Create: full-screen creation overlay → card image → video → reveal the finished greeting */
async function createGreeting(){if(busy)return;busy=true;const b=$('#to3');b.disabled=true;genOpen();genStage('Preparing your Christmas background…',null);
 try{CA=await buildAssets();genStage('Arranging your decorations…',null);cardBlob=await makeCard(CA);genCard(cardBlob);resetVideo()}
 catch(e){console.error(e);busy=false;b.disabled=false;genFail();return}
 busy=false;b.disabled=false;if(await canMakeVideo(CA.fmt)){await genVideo();return}
 go(SHARE);await genDone();playPreview($('#pv'),CA)}
$('#replay').onclick=()=>{if(CA)playPreview($('#pv'),CA)};
function lock(on){document.querySelectorAll('#s3 button,#mus').forEach(b=>b.disabled=on);if(!on)markAvail()}
/* Play the finished video with its sound. Browsers may block sound without a tap, so fall back to muted and unmute on the first tap. */
let vidHeld=false;function holdForVideo(on){if(on!==vidHeld){vidHeld=on;on?bgmHoldOn():bgmHoldOff()}}
function playWithSound(v){v.muted=!bgmOn;v.currentTime=0;v.play().catch(()=>{v.muted=true;v.play().catch(()=>{})});showCtl()}
async function genVideo(){if(busy||!CA)return;busy=true;lock(true);stopPreview();$('#replay').hidden=true;
 if($('#gen').hidden)genOpen();genStage('Bringing your greeting to life…',5);
 try{vidBlob=await makeVideo(CA,(p,t,ph)=>{if(ph==='wrap'){genStage('Wrapping your Christmas greeting…',null);return}
   genStage(t<5?'Bringing your greeting to life…':t<9?'Adding your personal wish…':'Adding the festive magic…',5+91*clamp(p))});
  vidURL=URL.createObjectURL(vidBlob);const v=$('#vid');v.src=vidURL;$('#pv').hidden=true;
  note(vidExt==='mp4'?'':'This browser saved the video as WebM, which WhatsApp may not accept. For an MP4 video, use Chrome, Edge or Safari.')}
 catch(e){console.error(e);vidBlob=null;busy=false;lock(false);genFail();return}
 busy=false;lock(false);go(SHARE);await genDone();playWithSound($('#vid'))}
$('#again').onclick=()=>{if((S.orn.length||S.li.length)&&!confirm('Start a new tree? Your current greeting will be cleared.'))return;S=blank();hist=[];cheered=false;CA=null;cardBlob=null;msgEl.value='';$('#to').value='';$('#from').value='';count();marks.forEach(m=>m());resetVideo();render();setTab(0);go(0)};
$('#mine').onclick=()=>{try{history.replaceState(null,'',baseURL())}catch(e){}stopPreview();S=blank();CA=null;marks.forEach(m=>m());show('#vStudio');render();setTab(0);go(0)};
function show(id){document.body.classList.toggle('home',id==='#vIntro');document.body.classList.toggle('studio',id==='#vStudio');document.querySelectorAll('.view').forEach(v=>v.classList.toggle('on','#'+v.id===id))}
let tt;function toast(m){const t=$('#toast');t.textContent=m;t.classList.add('on');clearTimeout(tt);tt=setTimeout(()=>t.classList.remove('on'),2600)}
/* keep the preview sharp when the window or phone rotates */
let rsT;new ResizeObserver(()=>{clearTimeout(rsT);rsT=setTimeout(()=>{if(step===SHARE&&CA&&!vidURL&&!busy&&$('#vStudio').classList.contains('on'))playPreview($('#pv'),CA,CA.END);if(RA&&$('#vRecv').classList.contains('on'))playPreview($('#rCv'),RA,RA.END)},200)}).observe($('main'));

/* ---------- boot ---------- */
let RA=null;
$('#brand').href=baseURL();
$('#brand').innerHTML=CONFIG.logo?'<img alt="">':`<svg viewBox="0 0 40 40"><circle cx="20" cy="20" r="20" fill="#d62839"/><path d="${star(20,21,13,5.5,5)}" fill="#f7c95c"/></svg><span></span>`;
if(CONFIG.logo){$('#brand img').src=CONFIG.logo;$('#brand img').alt=CONFIG.brand}else $('#brand span').textContent=CONFIG.brand;
drawTypes();markCols();markSch();drawPresets();count();setTab(0);
const shared=readShared();
if(shared){S=shared;show('#vRecv');buildAssets().then(a=>{RA=a;playPreview($('#rCv'),a)}).catch(e=>console.error(e));
 $('#rCv').onclick=()=>{if(RA)playPreview($('#rCv'),RA)}}
