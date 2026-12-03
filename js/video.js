/* ---------- video: MediaRecorder on the same renderer, 720 x 1280 ---------- */
function pickMime(){if(!window.MediaRecorder||!MediaRecorder.isTypeSupported)return '';for(const m of ['video/mp4;codecs="avc1.42E01E,mp4a.40.2"','video/mp4;codecs=avc1','video/mp4','video/webm;codecs=vp9,opus','video/webm;codecs=vp8,opus','video/webm'])if(MediaRecorder.isTypeSupported(m))return m;return ''}
async function makeVideo(A,onP){
 const mime=pickMime(),c=canvas(720,1280);if(!mime||!c.captureStream)throw new Error('norec');
 const x=c.getContext('2d');drawScene(x,720,1280,0,A);
 stopPreviewMusic();const vs=c.captureStream(30);let stream=vs,bus=null,dest=null;bgmHoldOn();
 if(ensureAC()){dest=ac.createMediaStreamDestination();bus=ac.createGain();bus.gain.value=.6;bus.connect(dest);score(bus,ac.currentTime+.05,A);stream=new MediaStream([...vs.getVideoTracks(),...dest.stream.getAudioTracks()])}
 const opts={mimeType:mime,videoBitsPerSecond:3e6};if(bus)opts.audioBitsPerSecond=96e3;
 const rec=new MediaRecorder(stream,opts),chunks=[];rec.ondataavailable=e=>e.data.size&&chunks.push(e.data);
 const done=new Promise(r=>rec.onstop=r);rec.start(250);const t0=performance.now();
 try{await new Promise(res=>{const f=()=>{const t=(performance.now()-t0)/1000;drawScene(x,720,1280,Math.min(t,A.END),A);onP(t/A.END,t);t<A.END+.15?requestAnimationFrame(f):res()};f()})}
 finally{onP(1,A.END,'wrap');if(rec.state!=='inactive')rec.stop();await done;stream.getTracks().forEach(tr=>tr.stop());vs.getTracks().forEach(tr=>tr.stop());if(bus)setTimeout(()=>{try{bus.disconnect()}catch(e){}},600);bgmHoldOff()}
 if(!chunks.length)throw new Error('empty');
 vidExt=mime.includes('mp4')?'mp4':'webm';return new Blob(chunks,{type:mime.split(';')[0]});
}

/* ---------- share ---------- */
const b64e=s=>{const b=new TextEncoder().encode(s);let t='';b.forEach(c=>t+=String.fromCharCode(c));return btoa(t).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'')};
const b64d=s=>new TextDecoder().decode(Uint8Array.from(atob(s.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0)));
const baseURL=()=>CONFIG.site||location.href.split(/[?#]/)[0];
const shareLink=()=>baseURL()+'?w='+b64e(JSON.stringify({t:S.tree,p:S.top,o:S.orn,l:S.li.map(L=>[L.c,L.p.flat()]),a:S.to,f:S.from,m:S.msg,g:S.lang,k:S.bg,u:S.music}));
const shareText=()=>`${LANG[S.lang].head}${S.to?', '+S.to:''}! I decorated a Christmas tree for you`;
function readShared(){try{const q=new URLSearchParams(location.search).get('w');if(!q)return null;const d=JSON.parse(b64d(q)),int=(v,n)=>Math.max(0,Math.min(n-1,v|0)),num=(v,m)=>Math.max(0,Math.min(m,+v||0)),str=(v,n)=>String(v||'').slice(0,n);
 let left=MAXB;const li=(Array.isArray(d.l)?d.l:[]).slice(0,40).map(L=>{const f=Array.isArray(L[1])?L[1]:[],p=[];for(let i=0;i+1<f.length&&left>0;i+=2,left--)p.push([num(f[i],400),num(f[i+1],500)]);return{c:int(L[0],SCH.length),p}}).filter(L=>L.p.length);
 return{tree:int(d.t,TREES.length),top:int(d.p,TOPS.length),orn:(Array.isArray(d.o)?d.o:[]).slice(0,MAXO).map(o=>[int(o[0],TYPES.length),int(o[1],COLORS.length),num(o[2],400),num(o[3],500)]),li,to:str(d.a,30),from:str(d.f,30),msg:str(d.m,160),lang:LANG[d.g]?d.g:'en',bg:Number.isInteger(d.k)&&d.k>=0&&d.k<THEMES.length-1?d.k:0,music:Number.isInteger(d.u)&&d.u>=0&&d.u<MUSIC.length?d.u:0}}catch(e){return null}}
async function sendFile(blob,name){const f=new File([blob],name,{type:blob.type});
 if(navigator.canShare&&navigator.canShare({files:[f]})){try{await navigator.share({files:[f],text:shareText()});return}catch(e){if(e.name==='AbortError')return}}
 saveFile(blob,name)}
function saveFile(blob,name){const u=URL.createObjectURL(blob),a=document.createElement('a');a.href=u;a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),5000);toast('Saved to your device')}

