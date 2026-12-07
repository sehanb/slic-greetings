/* Greeting creation screen: a light, CSS-animated overlay shown while the card image and video are made.
   It only presents progress reported by the real generation steps; it never renders anything itself. */
const G={el:$('#gen'),url:'',busyT:0};
// fewer decorative particles on modest phones, so the recording keeps priority
if((navigator.hardwareConcurrency||8)<=4||(navigator.deviceMemory||8)<=3)G.el.classList.add('g-lite');
if(CONFIG.logo)$('#gLogo').src=CONFIG.logo;else $('#gLogo').remove();

/* tone of the surround, from the chosen background */
function genTone(th){return th.light?'light':th.fx==='city'?'city':th.fx==='toy'?'red':'dark'}

function genOpen(){const th=theme(),g=G.el,fmt=S.fmt==='45'?'45':'916',src=(fmt==='45'&&th.post)||th.img;
 clearTimeout(G.busyT);g.className=g.className.replace(/\b(g-tone-\w+|g-f\w+|on|done|out|err|ind)\b/g,'').trim();
 g.classList.add('g-tone-'+genTone(th),'g-f'+fmt);
 $('#gBg').style.backgroundImage=src?`url(${src})`:'';
 const im=$('#gImg');im.classList.remove('real');im.src=src||'';im.hidden=!src;
 $('#gTxt').hidden=false;$('#gErr').hidden=true;$('#genBar').style.width='0%';$('#genPct').textContent='';$('#genMsg').textContent='Preparing your Christmas background…';
 document.body.classList.add('generating');g.hidden=false;void g.offsetWidth;g.classList.add('on')}

/* pct: a real, measured value (0–100) or null while a step cannot be measured (shimmer instead of a number) */
function genStage(msg,pct){const m=$('#genMsg');
 if(m.textContent!==msg){m.classList.add('chg');setTimeout(()=>{m.textContent=msg;m.classList.remove('chg')},180)}
 G.el.classList.toggle('ind',pct==null);
 if(pct!=null){const v=Math.min(99,Math.max(0,Math.round(pct)));$('#genBar').style.width=v+'%';$('#genPct').textContent=v+'%'}}

/* swap the miniature for the real finished card image as soon as it exists */
function genCard(blob){if(!blob)return;if(G.url)URL.revokeObjectURL(G.url);G.url=URL.createObjectURL(blob);
 const im=$('#gImg'),n=new Image();n.onload=()=>{im.src=G.url;im.hidden=false;im.classList.add('real')};n.src=G.url}

/* success: 100%, a brief golden flourish, then fade into the finished greeting underneath */
function genDone(){const g=G.el;return new Promise(ok=>{
 $('#genBar').style.width='100%';$('#genPct').textContent='100%';g.classList.remove('ind');genStage('Your Christmas greeting is ready!',100);$('#genPct').textContent='100%';
 g.classList.add('done');chime(1047);setTimeout(()=>chime(1568),160);
 G.busyT=setTimeout(()=>{g.classList.add('out');G.busyT=setTimeout(()=>{genClose();ok()},420)},still?150:700)})}

function genClose(){const g=G.el;clearTimeout(G.busyT);g.hidden=true;g.classList.remove('on','done','out','err','ind');document.body.classList.remove('generating');
 if(G.url){URL.revokeObjectURL(G.url);G.url=''}}

/* failure: a calm message with the actions that make sense; everything the customer chose is kept */
function genFail(){const g=G.el;g.classList.remove('ind','done');g.classList.add('err');$('#gTxt').hidden=true;$('#gErr').hidden=false;
 $('#gImgGo').hidden=!(cardBlob&&CA);setTimeout(()=>$('#gTry').focus(),50)}
$('#gTry').onclick=async()=>{if(busy)return;unlockAudio();if(CA&&cardBlob&&await canMakeVideo(CA.fmt)){genOpen();genCard(cardBlob);genVideo()}else createGreeting()};
$('#gImgGo').onclick=()=>{genClose();go(SHARE);playPreview($('#pv'),CA,still?CA.END:0)};
$('#gBack').onclick=()=>{genClose();go(2)};
