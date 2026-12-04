/* Final screen: the large greeting player, social sharing, saving and the secondary actions.
   Only shows and shares media that was already generated; nothing is regenerated here. */

/* ---------- size the player to the largest box that fits, keeping the chosen 9:16 or 4:5 shape ---------- */
const PBAR=16; // room for the progress bar under the video
function fitCard(){const box=$('#vbox');if(box.hidden||!CA)return;const st=$('#stage').getBoundingClientRect(),ar=FORMATS[CA.fmt].ar;
 const padX=CA.fmt==='45'?10:8,padY=6,W=st.width-padX*2,H=st.height-padY*2-PBAR;let w=W,h=w/ar;if(h>H){h=H;w=h*ar}
 w=Math.max(40,Math.floor(w));h=Math.floor(w/ar);
 Object.assign(box.style,{width:w+'px',height:(h+PBAR)+'px',left:Math.round((st.width-w)/2)+'px',top:Math.round((st.height-h-PBAR)/2)+'px'})}
let fitT;new ResizeObserver(()=>{clearTimeout(fitT);fitT=setTimeout(fitCard,60)}).observe($('#stage'));

/* light (white / champagne) backgrounds get a warm cream surround, dark ones midnight teal */
function setShareTheme(){document.body.classList.toggle('lite-bg',!!(CA&&CA.th.light))}

/* enable only what exists */
function markAvail(){$('#vidSave').disabled=!vidBlob||busy;$('#imgSave').disabled=!cardBlob||busy;
 document.querySelectorAll('#soc button').forEach(b=>b.disabled=busy||!(vidBlob||cardBlob))}

/* ---------- player: tap to play / pause, sound toggle, replay, progress ---------- */
const vid=$('#vid'),vctl=$('#vctl');let ctlT;
function showCtl(ms=2600){vctl.classList.add('on');clearTimeout(ctlT);if(!vid.paused)ctlT=setTimeout(()=>vctl.classList.remove('on'),ms)}
function syncVid(){vctl.classList.toggle('paused',vid.paused);vctl.classList.toggle('muted',vid.muted);$('#vMute').setAttribute('aria-label',vid.muted?'Sound on':'Sound off');
 holdForVideo(step===SHARE&&!vid.paused&&!vid.muted)} // the site music pauses while the video's own soundtrack plays
['play','pause','volumechange','ended'].forEach(e=>vid.addEventListener(e,syncVid));
vid.addEventListener('loadedmetadata',fitCard);
$('.vwrap').addEventListener('click',e=>{if(e.target.closest('.vb'))return;
 if(!vctl.classList.contains('on')&&!vid.paused){showCtl();return} // first tap just reveals the controls
 if(vid.paused){if(vid.muted&&bgmOn)vid.muted=false;vid.play().catch(()=>{vid.muted=true;vid.play().catch(()=>{})})}else vid.pause();showCtl()});
$('#vMute').onclick=()=>{vid.muted=!vid.muted;if(!vid.muted&&vid.paused)vid.play().catch(()=>{});showCtl()};
$('#vRep').onclick=()=>{vid.currentTime=0;vid.play().catch(()=>{});showCtl()};
const fill=$('#vfill');(function prog(){if(!vid.paused&&vid.duration)fill.style.transform=`scaleX(${vid.currentTime/vid.duration})`;requestAnimationFrame(prog)})();
vid.addEventListener('seeked',()=>{if(vid.duration)fill.style.transform=`scaleX(${vid.currentTime/vid.duration})`});
function seekAt(cx){const r=$('#vprog').getBoundingClientRect();if(vid.duration)vid.currentTime=clamp((cx-r.left)/r.width)*vid.duration}
$('#vprog').addEventListener('pointerdown',e=>{seekAt(e.clientX);const mv=ev=>seekAt(ev.clientX),up=()=>{removeEventListener('pointermove',mv);removeEventListener('pointerup',up)};addEventListener('pointermove',mv);addEventListener('pointerup',up)});
$('#vprog').addEventListener('keydown',e=>{if(!vid.duration)return;if(e.key==='ArrowRight')vid.currentTime=Math.min(vid.duration,vid.currentTime+1);if(e.key==='ArrowLeft')vid.currentTime=Math.max(0,vid.currentTime-1)});

/* ---------- sharing: pick video or image, then the device share panel ---------- */
const APPS={wa:'WhatsApp',fb:'Facebook',ig:'Instagram',more:''};let pickApp='more';
function openPick(app){pickApp=app;const name=APPS[app];
 $('#pickT').textContent=name?`Share on ${name}`:'Share your greeting';
 $('#pickTip').textContent=name?`Choose ${name} from your phone's share menu.`:'Choose any app from your phone\'s share menu.';
 $('#pkVid').hidden=!vidBlob;$('#pkImg').hidden=!cardBlob;
 const o=$('#pickOv');o.hidden=false;requestAnimationFrame(()=>o.classList.add('on'));setTimeout(()=>(vidBlob?$('#pkVid'):$('#pkImg')).focus(),250)}
function closePick(){const o=$('#pickOv');if(o.hidden)return;o.classList.remove('on');setTimeout(()=>{if(!o.classList.contains('on'))o.hidden=true},260)}
$('#soc').addEventListener('click',e=>{const b=e.target.closest('button');if(!b||b.disabled)return;
 if(!vidBlob&&cardBlob){shareMedia('img',b.dataset.app);return} // only the image exists: go straight to it
 openPick(b.dataset.app)});
$('#pickOv').addEventListener('click',e=>{if(e.target.id==='pickOv')closePick()});
$('#pkX').onclick=closePick;
addEventListener('keydown',e=>{if(e.key==='Escape')closePick()});
$('#pkVid').onclick=()=>{closePick();shareMedia('vid',pickApp)};
$('#pkImg').onclick=()=>{closePick();shareMedia('img',pickApp)};
const fileOf=k=>k==='vid'?(vidBlob&&{blob:vidBlob,name:'SLIC-Christmas-Greeting-2026.'+vidExt}):(cardBlob&&{blob:cardBlob,name:'SLIC-Christmas-Greeting-2026.jpg'});
async function shareMedia(kind,app){const m=fileOf(kind);if(!m)return;const name=APPS[app];
 
 const f=new File([m.blob],m.name,{type:m.blob.type||(kind==='vid'?'video/'+vidExt:'image/jpeg')});
 if(navigator.canShare&&navigator.share&&navigator.canShare({files:[f]})){
  // the localized caption goes with the file; apps that ignore text (Facebook, Instagram) still get the media,
  // and for those the caption is also put on the clipboard so it can be pasted into the post
  const data={files:[f],text:shareText()};
  if(app==='fb'||app==='ig')copyText(shareText()).then(ok=>{if(ok)toast('Caption copied. Paste it into your post.')});
  try{await navigator.share(data)}catch(e){if(e.name!=='AbortError'){console.warn(e);toast('Sharing did not open. Use Save to keep the file instead.')}}
  return}
 // no file sharing here (most desktop browsers): save it so it can be attached by hand
 saveFile(m.blob,m.name,name?`Saved. Open ${name} and attach the ${kind==='vid'?'video':'image'}.`:'Saved to your device')}

/* ---------- save, copy link, edit, new tree ---------- */
$('#vidSave').onclick=()=>vidBlob&&saveFile(vidBlob,'SLIC-Christmas-Greeting-2026.'+vidExt);
$('#imgSave').onclick=()=>cardBlob&&saveFile(cardBlob,'SLIC-Christmas-Greeting-2026.jpg');
async function copyText(t){try{await navigator.clipboard.writeText(t);return true}catch(e){}
 try{const a=document.createElement('textarea');a.value=t;a.setAttribute('readonly','');a.style.cssText='position:fixed;opacity:0';document.body.appendChild(a);a.select();const ok=document.execCommand('copy');a.remove();return ok}catch(e){return false}}
$('#pkCap').onclick=async()=>{if(await copyText(shareText()))toast('Caption copied');else toast('Could not copy the caption')};
$('#copyLink').onclick=async()=>{if(await copyText(shareLink()))toast('Link copied');else toast('Could not copy the link')};
