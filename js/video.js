/* ---------- video ----------
   Main path (Chrome, Edge, Android, newer Safari): WebCodecs. Every frame is drawn at an exact time
   (24 fps) and encoded as H.264; the soundtrack is rendered offline and encoded as AAC; both go into a
   standard MP4 with its index at the front ("fast start"), so the file carries its real duration.
   Why not MediaRecorder: in Chrome it writes a fragmented MP4 with no overall duration and no index.
   Our own player coped, but WhatsApp read it as a ~1 second clip. MediaRecorder is kept only as a
   fallback for browsers without WebCodecs (older Safari writes a normal MP4 there). */
const VCFG={fps:24,vbr:1.5e6,abr:96e3,rate:48000,gop:48,intro:.45,blend:.5,introShade:.18};
/* intro: the finished greeting, slightly darkened, is the first frame (gallery/WhatsApp thumbnails use it), then it dissolves
   into the animation at full brightness. No play icon or badge is drawn into the video; apps add their own. */
const DEV=/^(localhost|127\.|192\.168\.)/.test(location.hostname)||/[?&]debug\b/.test(location.search);
/* Recording formats, all with an audio codec. (The old list fell back to 'video/mp4;codecs=avc1', a video-only
   format: Safari then recorded no soundtrack at all.) Plain 'video/mp4' lets the browser add its default AAC track. */
function pickMime(){if(!window.MediaRecorder||!MediaRecorder.isTypeSupported)return '';
 for(const m of ['video/mp4;codecs="avc1.42E01E,mp4a.40.2"','video/mp4;codecs="avc1.4D401F,mp4a.40.2"','video/mp4;codecs="avc1,mp4a"','video/mp4','video/webm;codecs=vp9,opus','video/webm;codecs=vp8,opus','video/webm'])if(MediaRecorder.isTypeSupported(m))return m;return ''}
/* Call straight from the Generate / Try Again tap: Safari only lets an AudioContext run if it is started or
   resumed inside a user gesture. A one-sample silent buffer completes the unlock on older iOS. */
function unlockAudio(){try{if(!ensureAC())return;if(ac.state!=='running')ac.resume();const b=ac.createBuffer(1,1,ac.sampleRate),src=ac.createBufferSource();src.buffer=b;src.connect(ac.destination);src.start(0)}catch(e){}}
async function audioRunning(){if(!ensureAC())return false;if(ac.state!=='running')try{await Promise.race([ac.resume(),new Promise(r=>setTimeout(r,1500))])}catch(e){}return ac.state==='running'}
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
 /* WebCodecs first; if it fails (some iPhone builds report support but fail mid-encode), record in real time instead */
 let res=null,first=null;
 if(sup)try{res=await makeVideoWC(A,onP,VW,VH,sup)}catch(e){first=e;console.warn('webcodecs failed, using MediaRecorder',e)}
 if(!res)try{res=await makeVideoMR(A,onP,VW,VH)}catch(e){throw first?new Error('webcodecs: '+(first.message||first)+' | recorder: '+(e.message||e)):e}
 onP(1,A.END,'wrap');const v=await checkVideo(res.blob,A,VW,VH),au=await checkAudio(res.blob,A);
 if(v.ok&&!au.ok){v.ok=false;v.why='audio: '+au.why}
 if(DEV)console.table({path:res.path,expectedDuration:+A.END.toFixed(2),actualDuration:+v.dur.toFixed(2),resolution:VW+'x'+VH,decoded:v.w+'x'+v.h,fps:VCFG.fps,frames:res.frames||'n/a',
  requestedVideoBitrate:VCFG.vbr,averageBitrate:v.dur?Math.round(res.blob.size*8/v.dur):0,audioBitrate:res.audio?VCFG.abr:0,codec:res.codec,mime:res.blob.type,chunks:res.chunks,blobBytes:res.blob.size,audioContext:ac&&ac.state,track:(MUSIC[S.music]||{}).n,trackSeconds:A.track?+A.track.duration.toFixed(2):'synth',recAudioTracks:res.aTracks,audioSeconds:au.dur,audioPeak:au.peak,poster:!!cardBlob,valid:v.ok,why:v.why||''});
 if(DEV)console.info('recording support',{webcodecs:!!sup,mediaRecorderMime:pickMime(),ua:navigator.userAgent});
 if(!v.ok)throw new Error('video check failed: '+v.why);
 vidExt=res.blob.type==='video/mp4'?'mp4':'webm';return res.blob}

/* one video frame at video time vt: the finished card first, dissolving straight into the animation (no fade from black) */
function videoFrame(x,VW,VH,vt,A,endCard){const I=VCFG.intro,t=Math.max(0,vt-I);
 const card=a=>{x.globalAlpha=a;x.drawImage(endCard,0,0);x.globalAlpha=a*VCFG.introShade;x.fillStyle='#000';x.fillRect(0,0,VW,VH);x.globalAlpha=1};
 if(vt<I){card(1);return t}
 drawOut(x,VW,VH,Math.min(t,A.END),A,{nofade:1});const k=1-(vt-I)/VCFG.blend;if(k>0){x.save();card(k*k*(3-2*k));x.restore()}return t}
function endCardFor(A,VW,VH){const c=canvas(VW,VH);drawOut(c.getContext('2d'),VW,VH,A.END,A);return c}
/* the soundtrack: the same score() as before, rendered faster than real time into a buffer */
async function renderScore(A,ch){const off=new OfflineAudioContext(ch,Math.ceil((A.END+VCFG.intro)*VCFG.rate),VCFG.rate),bus=off.createGain();bus.gain.value=.6;bus.connect(off.destination);
 const real=ac;ac=off;try{score(bus,VCFG.intro,A)}finally{ac=real} // music starts with the animation, after the intro card // score() builds its nodes on the global context
 return off.startRendering()}

async function makeVideoWC(A,onP,VW,VH,sup){
 const N=Math.round((A.END+VCFG.intro)*VCFG.fps),dur=1e6/VCFG.fps,ach=sup.audio.numberOfChannels;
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
 const c=canvas(VW,VH),x=c.getContext('2d',{alpha:false}),endCard=endCardFor(A,VW,VH);
 for(let i=0;i<N;i++){if(err)throw err;const t=videoFrame(x,VW,VH,i/VCFG.fps,A,endCard);
  const fr=new VideoFrame(c,{timestamp:Math.round(i*dur),duration:Math.round(dur)});venc.encode(fr,{keyFrame:i%VCFG.gop===0});fr.close();
  if(venc.encodeQueueSize>3)await new Promise(r=>venc.addEventListener('dequeue',r,{once:true}));
  if(i%3===0){onP(i/N,t);await new Promise(r=>setTimeout(r,0))}} // let the progress screen update
 onP(1,A.END,'wrap');
 await venc.flush();await aenc.flush();venc.close();aenc.close();if(err)throw err;
 muxer.finalize();c.width=c.height=endCard.width=endCard.height=1;
 return{path:'webcodecs',blob:new Blob([target.buffer],{type:'video/mp4'}),frames:N,chunks:vChunks+aChunks,codec:sup.video.codec+' + '+sup.audio.codec,audio:true,aTracks:1}}

/* fallback: real-time MediaRecorder, for browsers without WebCodecs */
async function makeVideoMR(A,onP,VW,VH){
 const mime=pickMime(),c=canvas(VW,VH);if(!mime||!c.captureStream)throw new Error('norec');
 const x=c.getContext('2d'),endCard=endCardFor(A,VW,VH);x.drawImage(endCard,0,0);
 // the greeting soundtrack goes to its own recording destination (never the website music, never the microphone)
 if(!(await audioRunning()))throw new Error('audio-locked'); // Safari: tapping Try Again resumes it inside a gesture
 const vs=c.captureStream(VCFG.fps),dest=ac.createMediaStreamDestination(),bus=ac.createGain();bus.gain.value=.6;bus.connect(dest);
 const aTracks=dest.stream.getAudioTracks();if(!aTracks.length)throw new Error('no audio track');
 const stream=new MediaStream([...vs.getVideoTracks(),...aTracks]);bgmHoldOn();
 const opts={mimeType:mime,videoBitsPerSecond:VCFG.vbr,audioBitsPerSecond:VCFG.abr};
 const rec=new MediaRecorder(stream,opts),chunks=[];rec.ondataavailable=e=>{if(e.data&&e.data.size)chunks.push(e.data)};
 const done=new Promise(r=>rec.onstop=r);rec.start(1000);const t0=performance.now(),D=A.END+VCFG.intro;
 score(bus,ac.currentTime+.03+VCFG.intro,A); // music starts with the animation, after the intro card
 try{await new Promise(res=>{const f=()=>{const vt=(performance.now()-t0)/1000,t=videoFrame(x,VW,VH,Math.min(vt,D),A,endCard);onP(vt/D,t);vt<D+.15?requestAnimationFrame(f):res()};f()})}
 finally{onP(1,A.END,'wrap');if(rec.state!=='inactive')rec.stop();await done;stream.getTracks().forEach(tr=>tr.stop());vs.getTracks().forEach(tr=>tr.stop());setTimeout(()=>{try{bus.disconnect()}catch(e){}},600);bgmHoldOff()}
 if(!chunks.length)throw new Error('empty');
 return{path:'mediarecorder',blob:new Blob(chunks,{type:mime.split(';')[0]}),chunks:chunks.length,codec:mime,audio:true,aTracks:aTracks.length}}

/* decode the finished file's own audio and confirm the soundtrack is really in it (present, long enough, not silent) */
async function checkAudio(blob,A){const OAC=window.OfflineAudioContext||window.webkitOfflineAudioContext;if(!OAC)return{ok:true,why:'not checkable',dur:'n/a',peak:'n/a'};
 try{const buf=await blob.arrayBuffer(),ctx=new OAC(1,1,44100);
  const ab=await new Promise((ok,no)=>{const p=ctx.decodeAudioData(buf,ok,no);if(p&&p.then)p.then(ok,no)});
  const d=ab.getChannelData(0);let pk=0;for(let i=0;i<d.length;i+=37){const v=Math.abs(d[i]);if(v>pk)pk=v}
  const r={dur:+ab.duration.toFixed(2),peak:+pk.toFixed(3)};r.ok=pk>.003&&(ab.duration>=A.END-1||ab.duration<1);r.why=r.ok?'':(pk<=.003?'silent':'too short ('+r.dur+'s)');return r}
 catch(e){return{ok:true,why:'not checkable',dur:'n/a',peak:'n/a'}}}
/* load the finished file in a throwaway <video> and confirm it is a whole, playable greeting */
function checkVideo(blob,A,W,H){return new Promise(ok=>{if(!blob||!blob.size)return ok({ok:false,why:'empty',dur:0,w:0,h:0});
 const u=URL.createObjectURL(blob),v=document.createElement('video');v.muted=true;v.preload='metadata';let fin=false;
 const end=why=>{if(fin)return;fin=true;const d=isFinite(v.duration)?v.duration:0,r={dur:d,w:v.videoWidth,h:v.videoHeight};
  r.ok=why!=='cannot be played'&&why!=='empty'&&!(d>0&&d<A.END-1)&&(!r.w||r.w*r.h>=W*H*.5);r.why=why||(r.ok?'':'duration '+d.toFixed(2)+'s, size '+r.w+'x'+r.h);v.removeAttribute('src');v.load();URL.revokeObjectURL(u);ok(r)};
 v.onloadedmetadata=()=>{if(v.duration===Infinity){v.ontimeupdate=()=>{v.ontimeupdate=null;end()};v.currentTime=1e9}else end()}; // WebM from MediaRecorder: find its real length
 v.onerror=()=>end('cannot be played');setTimeout(()=>end('timed out'),8000);v.src=u})}

/* ---------- share ---------- */
const baseURL=()=>CONFIG.site||location.href.split(/[?#]/)[0];
/* localized share caption; its link is the campaign site itself (the configured site, else the current address) */
const campaignURL=()=>baseURL();
const shareText=()=>(LANG[S.lang]||LANG.en).share.replace('{websiteUrl}',campaignURL());
function saveFile(blob,name,msg){const u=URL.createObjectURL(blob),a=document.createElement('a');a.href=u;a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),120000);toast(msg||'Saved to your device')} // keep the link alive: some browsers ask before downloading

