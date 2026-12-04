/* ================= Desktop presentation layer =================
   Active only on large landscape screens: (min-width:1024px) and (orientation:landscape).
   It adds html.desktop-mode (all of css/desktop.css is scoped to it) and a few desktop-only extras:
   a QR "use your phone" card, a live greeting preview beside the wish form, and website-link sharing.
   It reuses the app's own state and functions (S, step, go, buildAssets, drawOut, shareText, campaignURL…);
   nothing here changes mobile, and switching modes never reloads or resets the greeting. */
(()=>{
const MQ=matchMedia('(min-width:1024px) and (orientation:landscape)'),root=document.documentElement;
const isDesk=()=>root.classList.contains('desktop-mode');
const HINT0=HINTS[0],HINT0_DESK='Drag a decoration onto the tree, or select one and click the tree.';

/* ---------- QR code (library loaded only on desktop, generated locally) ---------- */
let qrLib=null;
function loadQR(){return qrLib||(qrLib=new Promise((ok,no)=>{if(window.qrcode)return ok();const s=document.createElement('script');s.src='js/vendor/qrcode.js';s.onload=ok;s.onerror=()=>{qrLib=null;no()};document.head.appendChild(s)}))}
function drawQR(){loadQR().then(()=>{const q=qrcode(0,'M');q.addData(campaignURL());q.make();
 const svg=q.createSvgTag({cellSize:4,margin:0,scalable:true,alt:'QR code for '+campaignURL()});
 document.querySelectorAll('[data-qr]').forEach(el=>{if(!el.dataset.done){el.innerHTML=svg;el.dataset.done=1}})}).catch(()=>{})}

/* ---------- live greeting preview on the wish step (still frame of the real composition) ---------- */
const dpv=$('#dpv');let pvT=0,pvTok=0;
function schedulePreview(ms=320){if(!isDesk()||step!==2)return;clearTimeout(pvT);pvT=setTimeout(renderPreview,ms)}
async function renderPreview(){const tok=++pvTok;if(!S.msg)return;let A;
 try{A=await buildAssets(S)}catch(e){console.warn('preview',e);return}
 if(tok!==pvTok||!isDesk()||step!==2)return;
 const box=$('#stage').getBoundingClientRect(),ar=FORMATS[A.fmt].ar,pad=20;let h=box.height-pad*2,w=h*ar;if(w>box.width-pad*2){w=box.width-pad*2;h=w/ar}if(w<40)return;
 const dpr=Math.min(2,devicePixelRatio||1),cw=Math.round(Math.min(1080,w*dpr)),ch=Math.round(cw/ar);
 const off=canvas(cw,ch);drawOut(off.getContext('2d',{alpha:false}),cw,ch,A.END,A); // draw off-screen, then swap in one step (no flicker)
 dpv.width=cw;dpv.height=ch;dpv.style.width=Math.round(w)+'px';dpv.style.height=Math.round(h)+'px';dpv.getContext('2d').drawImage(off,0,0);dpv.classList.add('ready')}
$('#s2').addEventListener('input',()=>schedulePreview(450));
$('#s2').addEventListener('click',e=>{if(e.target.closest('#langs,#presets,#fmts'))schedulePreview(150)});
let rsT=0;new ResizeObserver(()=>{if(!isDesk())return;clearTimeout(rsT);rsT=setTimeout(()=>{if(step===2)schedulePreview(0);if(step===SHARE)fitCard()},120)}).observe($('#stage'));

/* react to step changes without touching the step logic itself */
const goBase=go;
go=function(n){goBase(n);if(isDesk()){if(n===2){dpv.classList.remove('ready');schedulePreview(60)}}};

/* ---------- "on your phone" popover in the header ---------- */
const mBtn=$('#dMobBtn'),mPop=$('#dMobPop');
function setPop(open){mPop.hidden=!open;mBtn.setAttribute('aria-expanded',open);if(open)drawQR()}
mBtn.onclick=e=>{e.stopPropagation();setPop(mPop.hidden)};
$('#dMobX').onclick=()=>setPop(false);
document.addEventListener('click',e=>{if(!mPop.hidden&&!e.target.closest('#dMobPop'))setPop(false)});
addEventListener('keydown',e=>{if(e.key==='Escape'&&!mPop.hidden)setPop(false)});

/* ---------- website-link sharing (desktop browsers often cannot share files) ---------- */
$('#dWaLink').onclick=()=>window.open('https://wa.me/?text='+encodeURIComponent(shareText()),'_blank','noopener');
$('#dCopySite').onclick=async()=>{if(await copyText(campaignURL()))toast('Website link copied');else toast('Could not copy the link')};

/* ---------- switch modes (on load, resize, rotation) ---------- */
function apply(on){const was=isDesk();root.classList.toggle('desktop-mode',on);if(was!==on)dispatchEvent(new Event('resize')); // let the welcome screen re-frame its background
 HINTS[0]=on?HINT0_DESK:HINT0;if(typeof tab!=='undefined'&&hint)hint.textContent=HINTS[tab];
 if(!on){setPop(false);return}
 drawQR();if(step===2)schedulePreview(0);if(step===SHARE)requestAnimationFrame(fitCard)}
MQ.addEventListener?MQ.addEventListener('change',e=>apply(e.matches)):MQ.addListener(e=>apply(e.matches));
apply(MQ.matches);
})();
