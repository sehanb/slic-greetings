/* ---------- video ----------
   Main path (Chrome, Edge, Android, newer Safari): WebCodecs. Every frame is drawn at an exact time
   (24 fps) and encoded as H.264; the soundtrack is rendered offline and encoded as AAC; both go into a
   standard MP4 with its index at the front ("fast start"), so the file carries its real duration.
   Why not MediaRecorder: in Chrome it writes a fragmented MP4 with no overall duration and no index.
   Our own player coped, but WhatsApp read it as a ~1 second clip. MediaRecorder is kept only as a
   fallback for browsers without WebCodecs (older Safari writes a normal MP4 there). */
const VCFG={fps:24,vbr:1.5e6,abr:96e3,rate:48000,gop:48};
const DEV=/^(localhost|127\.|192\.168\.)/.test(location.hostname)||/[?&]debug\b/.test(location.search);
function pickMime(){if(!window.MediaRecorder||!MediaRecorder.isTypeSupported)return '';for(const m of ['video/mp4;codecs="avc1.42E01E,mp4a.40.2"','video/mp4;codecs=avc1','video/mp4','video/webm;codecs=vp9,opus','video/webm;codecs=vp8,opus','video/webm'])if(MediaRecorder.isTypeSupported(m))return m;return ''}
/* which H.264 profile and AAC setup this browser can really encode (checked once per size) */
const wcCache={};
function wcSupport(W,H){const k=W+'x'+H;if(wcCache[k])return wcCache[k];
 return wcCache[k]=(async()=>{if(!(window.VideoEncoder&&window.AudioEncoder&&window.VideoFrame&&window.AudioData&&window.OfflineAudioContext&&window.Mp4Muxer))return null;
  let video=null;for(const codec of ['avc1.640028','avc1.4d401f','avc1.42001f'])try{const c={codec,width:W,height:H,bitrate:VCFG.vbr,framerate:VCFG.fps,bitrateMode:'variable',latencyMode:'quality',avc:{format:'avc'}};if((await VideoEncoder.isConfigSupported(c)).supported){video=c;break}}catch(e){}
  if(!video)return null;
  let audio=null;for(const ch of [2,1])try{const c={codec:'mp4a.40.2',sampleRate:VCFG.rate,numberOfChannels:ch,bitrate:VCFG.abr};if((await AudioEncoder.isConfigSupported(c)).supported){audio=c;break}}catch(e){}
  return audio?{video,audio}:null})()}
async function canMakeVideo(fmt){const [W,H]=FORMATS[fmt==='45'?'45':'916'].vid;return !!(await wcSupport(W,H))||!!(pickMime()&&canvas(2,2).captureStream)}

async function makeVideo(A,onP){const [VW,VH]=FORMATS[A.fmt].vid,sup=await wcSupport(VW,VH);stopPreviewMusic();
 const res=sup?await makeVideoWC(A,onP,VW,VH,sup):await makeVideoMR(A,onP,VW,VH);
 onP(1,A.END,'wrap');const v=await checkVideo(res.blob,A,VW,VH);
 if(DEV)console.table({path:res.path,expectedDuration:+A.END.toFixed(2),actualDuration:+v.dur.toFixed(2),resolution:VW+'x'+VH,decoded:v.w+'x'+v.h,fps:VCFG.fps,frames:res.frames||'n/a',
  requestedVideoBitrate:VCFG.vbr,averageBitrate:v.dur?Math.round(res.blob.size*8/v.dur):0,audioBitrate:res.audio?VCFG.abr:0,codec:res.codec,mime:res.blob.type,chunks:res.chunks,blobBytes:res.blob.size,valid:v.ok,why:v.why||''});
 if(!v.ok)throw new Error('video check failed: '+v.why);
 vidExt=res.blob.type==='video/mp4'?'mp4':'webm';return res.blob}

/* the soundtrack: the same score() as before, rendered faster than real time into a buffer */
async function renderScore(A,ch){const off=new OfflineAudioContext(ch,Math.ceil(A.END*VCFG.rate),VCFG.rate),bus=off.createGain();bus.gain.value=.6;bus.connect(off.destination);
 const real=ac;ac=off;try{score(bus,0,A)}finally{ac=real} // score() builds its nodes on the global context
 return off.startRendering()}

async function makeVideoWC(A,onP,VW,VH,sup){
 const N=Math.round(A.END*VCFG.fps),dur=1e6/VCFG.fps,ach=sup.audio.numberOfChannels;
 const target=new Mp4Muxer.ArrayBufferTarget();
 const muxer=new Mp4Muxer.Muxer({target,fastStart:'in-memory',firstTimestampBehavior:'offset',
  video:{codec:'avc',width:VW,height:VH,frameRate:VCFG.fps},audio:{codec:'aac',numberOfChannels:ach,sampleRate:VCFG.rate}});
 let err=null,vChunks=0,aChunks=0;
 const venc=new VideoEncoder({output:(c,m)=>{vChunks++;muxer.addVideoChunk(c,m)},error:e=>err=e});venc.configure(sup.video);
 const aenc=new AudioEncoder({output:(c,m)=>{aChunks++;muxer.addAudioChunk(c,m)},error:e=>err=e});aenc.configure(sup.audio);
 // audio first (quick), so the soundtrack is complete before the first frame
 const buf=await renderScore(A,ach),total=buf.length,step=4096;
 for(let i=0;i<total;i+=step){const n=Math.min(step,total-i),data=new Float32Array(n*ach);for(let c=0;c<ach;c++)data.set(buf.getChannelData(c).subarray(i,i+n),c*n);
  const ad=new AudioData({format:'f32-planar',sampleRate:VCFG.rate,numberOfFrames:n,numberOfChannels:ach,timestamp:Math.round(i*1e6/VCFG.rate),data});aenc.encode(ad);ad.close()}
 // every frame at its exact time; wait whenever the encoder falls behind
 const c=canvas(VW,VH),x=c.getContext('2d',{alpha:false});
 for(let i=0;i<N;i++){if(err)throw err;const t=i/VCFG.fps;drawOut(x,VW,VH,t,A);
  const fr=new VideoFrame(c,{timestamp:Math.round(i*dur),duration:Math.round(dur)});venc.encode(fr,{keyFrame:i%VCFG.gop===0});fr.close();
  if(venc.encodeQueueSize>3)await new Promise(r=>venc.addEventListener('dequeue',r,{once:true}));
  if(i%3===0){onP(i/N,t);await new Promise(r=>setTimeout(r,0))}} // let the progress screen update
 onP(1,A.END,'wrap');
 await venc.flush();await aenc.flush();venc.close();aenc.close();if(err)throw err;
 muxer.finalize();c.width=c.height=1;
 return{path:'webcodecs',blob:new Blob([target.buffer],{type:'video/mp4'}),frames:N,chunks:vChunks+aChunks,codec:sup.video.codec+' + '+sup.audio.codec,audio:true}}

/* fallback: real-time MediaRecorder, for browsers without WebCodecs */
async function makeVideoMR(A,onP,VW,VH){
 const mime=pickMime(),c=canvas(VW,VH);if(!mime||!c.captureStream)throw new Error('norec');
 const x=c.getContext('2d');drawOut(x,VW,VH,0,A);
 const vs=c.captureStream(VCFG.fps);let stream=vs,bus=null,dest=null;bgmHoldOn();
 if(ensureAC()){dest=ac.createMediaStreamDestination();bus=ac.createGain();bus.gain.value=.6;bus.connect(dest);score(bus,ac.currentTime+.05,A);stream=new MediaStream([...vs.getVideoTracks(),...dest.stream.getAudioTracks()])}
 const opts={mimeType:mime,videoBitsPerSecond:VCFG.vbr};if(bus)opts.audioBitsPerSecond=VCFG.abr;
 const rec=new MediaRecorder(stream,opts),chunks=[];rec.ondataavailable=e=>{if(e.data&&e.data.size)chunks.push(e.data)};
 const done=new Promise(r=>rec.onstop=r);rec.start(1000);const t0=performance.now();
 try{await new Promise(res=>{const f=()=>{const t=(performance.now()-t0)/1000;drawOut(x,VW,VH,Math.min(t,A.END),A);onP(t/A.END,t);t<A.END+.15?requestAnimationFrame(f):res()};f()})}
 finally{onP(1,A.END,'wrap');if(rec.state!=='inactive')rec.stop();await done;stream.getTracks().forEach(tr=>tr.stop());vs.getTracks().forEach(tr=>tr.stop());if(bus)setTimeout(()=>{try{bus.disconnect()}catch(e){}},600);bgmHoldOff()}
 if(!chunks.length)throw new Error('empty');
 return{path:'mediarecorder',blob:new Blob(chunks,{type:mime.split(';')[0]}),chunks:chunks.length,codec:mime,audio:!!bus}}

/* load the finished file in a throwaway <video> and confirm it is a whole, playable greeting */
function checkVideo(blob,A,W,H){return new Promise(ok=>{if(!blob||!blob.size)return ok({ok:false,why:'empty',dur:0,w:0,h:0});
 const u=URL.createObjectURL(blob),v=document.createElement('video');v.muted=true;v.preload='metadata';let fin=false;
 const end=why=>{if(fin)return;fin=true;const d=isFinite(v.duration)?v.duration:0,r={dur:d,w:v.videoWidth,h:v.videoHeight};
  r.ok=!why&&d>=A.END-1&&r.w===W&&r.h===H;r.why=why||(r.ok?'':'duration '+d.toFixed(2)+'s, size '+r.w+'x'+r.h);v.removeAttribute('src');v.load();URL.revokeObjectURL(u);ok(r)};
 v.onloadedmetadata=()=>{if(v.duration===Infinity){v.ontimeupdate=()=>{v.ontimeupdate=null;end()};v.currentTime=1e9}else end()}; // WebM from MediaRecorder: find its real length
 v.onerror=()=>end('cannot be played');setTimeout(()=>end('timed out'),8000);v.src=u})}

/* ---------- share ---------- */
const b64e=s=>{const b=new TextEncoder().encode(s);let t='';b.forEach(c=>t+=String.fromCharCode(c));return btoa(t).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'')};
const b64d=s=>new TextDecoder().decode(Uint8Array.from(atob(s.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0)));
const baseURL=()=>CONFIG.site||location.href.split(/[?#]/)[0];
const shareLink=()=>baseURL()+'?w='+b64e(JSON.stringify({t:S.tree,p:S.top,o:S.orn,l:S.li.map(L=>[L.c,L.p.flat()]),a:S.to,f:S.from,m:S.msg,g:S.lang,k:S.bg,u:S.music}));
/* localized share caption with the campaign link (the site's own address, never the personal greeting link) */
const campaignURL=()=>baseURL();
const shareText=()=>(LANG[S.lang]||LANG.en).share.replace('{websiteUrl}',campaignURL());
function readShared(){try{const q=new URLSearchParams(location.search).get('w');if(!q)return null;const d=JSON.parse(b64d(q)),int=(v,n)=>Math.max(0,Math.min(n-1,v|0)),num=(v,m)=>Math.max(0,Math.min(m,+v||0)),str=(v,n)=>String(v||'').slice(0,n);
 let left=MAXB;const li=(Array.isArray(d.l)?d.l:[]).slice(0,40).map(L=>{const f=Array.isArray(L[1])?L[1]:[],p=[];for(let i=0;i+1<f.length&&left>0;i+=2,left--)p.push([num(f[i],400),num(f[i+1],500)]);return{c:int(L[0],SCH.length),p}}).filter(L=>L.p.length);
 return{tree:int(d.t,TREES.length),top:int(d.p,TOPS.length),orn:(Array.isArray(d.o)?d.o:[]).slice(0,MAXO).map(o=>[int(o[0],TYPES.length),int(o[1],COLORS.length),num(o[2],400),num(o[3],500)]),li,to:str(d.a,30),from:str(d.f,30),msg:str(d.m,640),lang:LANG[d.g]?d.g:'en',bg:Number.isInteger(d.k)&&d.k>=0&&d.k<THEMES.length-1?d.k:0,music:Number.isInteger(d.u)&&d.u>=0&&d.u<MUSIC.length?d.u:0}}catch(e){return null}}
async function sendFile(blob,name){const f=new File([blob],name,{type:blob.type});
 if(navigator.canShare&&navigator.canShare({files:[f]})){try{await navigator.share({files:[f],text:shareText()});return}catch(e){if(e.name==='AbortError')return}}
 saveFile(blob,name)}
function saveFile(blob,name,msg){const u=URL.createObjectURL(blob),a=document.createElement('a');a.href=u;a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),5000);toast(msg||'Saved to your device')}

