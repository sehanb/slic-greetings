/* ---------- music: Jingle Bells loop in the app, Silent Night arrangement in the video (both public domain) ---------- */
let ac,master,playing=false;
const F={C:261.63,D:293.66,E:329.63,F:349.23,G:392};
const SONG='E1E1E2E1E1E2E1G1C1.5D.5E4F1F1F1.5F.5F1E1E1E.5E.5E1D1D1E1D2G2E1E1E2E1E1E2E1G1C1.5D.5E4F1F1F1.5F.5F1E1E1E.5E.5G1G1F1D1C4'.match(/[A-G][\d.]+/g).map(s=>[F[s[0]],+s.slice(1)]);
const BEAT=.27;
function bell(dst,f,t,d,v,keep){for(const [m,vv] of [[1,v],[2.01,v*.35],[.5,v*.3]]){const o=ac.createOscillator(),g=ac.createGain();o.type='sine';o.frequency.value=f*m;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vv,t+.01);g.gain.exponentialRampToValueAtTime(.001,t+d+.5);o.connect(g);g.connect(dst);o.start(t);o.stop(t+d+.6);keep&&keep.push(o)}}
function song(dst,t0,max,keep){let t=t0;for(const [f,d] of SONG){if(t-t0>max)break;bell(dst,f,t,d*BEAT,.16,keep);t+=d*BEAT}return t}
function ensureAC(){try{if(!ac){const A=window.AudioContext||window.webkitAudioContext;if(!A)return false;ac=new A();master=ac.createGain();master.gain.value=.5;master.connect(ac.destination)}if(ac.state==='suspended')ac.resume();return true}catch(e){return false}}
function chime(f,v=.1){try{if(ac&&ac.state==='running'&&bgmOn)bell(ac.destination,f,ac.currentTime,.2,v)}catch(e){}}

/* ---------- welcome / background music ----------
   On by default. Browsers may block sound until the first tap, so we wait for one (no extra screen).
   The mute button lasts for this visit. Previews and video recording hold the music and release it after. */
const BGM={src:'assets/audio/music/welcome.mp3',vol:.3};
let bgmEl=null,bgmGain=null,bgmHold=0,bgmT=0,bgmAttempt=0;
let bgmOn=true; // the customer's choice: always on when someone arrives; the mute button only lasts for this visit
let pageHidden=document.visibilityState==='hidden'; // tab hidden / app switched / screen locked: an automatic pause that never changes bgmOn
/* The music plays straight from the <audio> element, so it starts on load whenever the browser allows
   autoplay. It is moved onto Web Audio (smooth fades, and volume control on iPhone) only once that is
   unlocked; routing it through a still-suspended AudioContext would silence it. */
function bgmInit(){if(bgmEl)return;bgmEl=new Audio(BGM.src);bgmEl.loop=true;bgmEl.preload='auto';bgmEl.volume=BGM.vol}
function bgmRoute(){if(bgmGain||!bgmEl||!ac||ac.state!=='running')return;
 try{const src=ac.createMediaElementSource(bgmEl);bgmGain=ac.createGain();bgmGain.gain.value=bgmEl.paused?0:BGM.vol;bgmEl.volume=1;src.connect(bgmGain);bgmGain.connect(ac.destination)}catch(e){bgmGain=null}}
function bgmFade(v){if(bgmGain){const t=ac.currentTime;bgmGain.gain.cancelScheduledValues(t);bgmGain.gain.setValueAtTime(bgmGain.gain.value,t);bgmGain.gain.linearRampToValueAtTime(v,t+(v?1.6:.6))}else if(bgmEl)bgmEl.volume=v}
function bgmUpdate(){
 bgmInit();clearTimeout(bgmT);
 const attempt=++bgmAttempt;
 if(bgmOn&&!bgmHold&&!pageHidden){
  if(!playing)setMusicUnlock(true);
  if(ac&&ac.state==='suspended')ac.resume().then(bgmRoute,()=>{});else bgmRoute();
  bgmEl.play().then(()=>{
   if(attempt!==bgmAttempt)return;
   playing=true;setMusicUnlock(false);bgmRoute();bgmFade(BGM.vol);musUI();
  },()=>{
   if(attempt!==bgmAttempt)return;
   playing=false;setMusicUnlock(true);musUI();
  });
 }else{
  setMusicUnlock(false);playing=false;
  if(pageHidden){bgmEl.pause();if(bgmGain)bgmGain.gain.value=0} // hidden pages throttle timers: pause at once (position is kept)
  else{bgmFade(0);bgmT=setTimeout(()=>{if(!(bgmOn&&!bgmHold&&!pageHidden))bgmEl.pause()},700)}
  musUI();
 }
}
function unlockMusic(event){
 if(!event.isTrusted||$('#mus').contains(event.target))return;
 if(event.type==='keydown'&&(event.repeat||['Escape','Shift','Control','Alt','Meta'].includes(event.key)))return;
 ensureAC();bgmUpdate();
}
function setMusicUnlock(armed){
 for(const type of ['click','keydown']){
  if(armed)document.addEventListener(type,unlockMusic,true);
  else document.removeEventListener(type,unlockMusic,true);
 }
}
function bgmHoldOn(){bgmHold++;bgmUpdate()}
function bgmHoldOff(){bgmHold=Math.max(0,bgmHold-1);bgmUpdate()}
function toggleMusic(){if(bgmOn&&!playing&&!bgmHold){ensureAC();bgmUpdate();return}
 bgmOn=!bgmOn;if(bgmOn)ensureAC();bgmUpdate()}
/* the header button: equaliser while playing, crossed note when muted, a soft pulse while waiting for the first tap */
function musUI(){const m=$('#mus'),st=!bgmOn?'muted':playing?'playing':bgmHold?'held':'waiting';m.dataset.state=st;m.setAttribute('aria-pressed',bgmOn);
 m.setAttribute('aria-label',st==='muted'?'Music off. Turn Christmas music on':st==='waiting'?'Play Christmas music':'Christmas music on. Turn it off');m.title=st==='waiting'?'Play Christmas music':st==='muted'?'Music off':'Music on'}
$('#mus').onclick=toggleMusic;
const NF={C4:261.63,E4:329.63,F4:349.23,G4:392,A4:440,B4:493.88,C5:523.25,D5:587.33,E5:659.25};
const SILENT='G4 1.5 A4 .5 G4 1 E4 3 G4 1.5 A4 .5 G4 1 E4 3 D5 2 D5 1 B4 3 C5 2 C5 1 G4 3 A4 2 A4 1 C5 1.5 B4 .5 A4 1 G4 1.5 A4 .5 G4 1 E4 3'.split(' ').reduce((a,v,i,arr)=>(i%2?a:a.concat([[NF[v],+arr[i+1]]])),[]);
const CHORDS=[[130.81,164.81,196],[130.81,164.81,196],[98,123.47,146.83],[130.81,164.81,196],[87.31,110,130.81],[130.81,164.81,196]];
function pad(dst,t,dur,fs){const lp=ac.createBiquadFilter();lp.type='lowpass';lp.frequency.value=1100;lp.connect(dst);for(const f of fs)for(const [type,det] of [['triangle',0],['sine',4]]){const o=ac.createOscillator(),g=ac.createGain();o.type=type;o.frequency.value=f;o.detune.value=det;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.022,t+.8);g.gain.setValueAtTime(.022,t+dur-.2);g.gain.linearRampToValueAtTime(0,t+dur+.9);o.connect(g);g.connect(lp);o.start(t);o.stop(t+dur+1)}}
/* ---------- soundtracks (see MUSIC in data.js) ---------- */
const TRACKS={};
/* Fetch and decode an audio file once; resolves to null if the file is missing or unreadable. */
function loadTrack(i){const m=MUSIC[i];if(!m||!m.src||!ensureAC())return Promise.resolve(null);
 return TRACKS[m.src]||(TRACKS[m.src]=fetch(m.src).then(r=>{if(!r.ok)throw new Error(r.status);return r.arrayBuffer()}).then(b=>new Promise((ok,no)=>ac.decodeAudioData(b,ok,no))).catch(e=>{console.warn('Music file could not be loaded:',m.src,e);delete TRACKS[m.src];return null}))}
function silentNight(dst,t0,end,withPad=true){const b=.36;let t=t0+1.2;
 if(withPad){pad(dst,t0,1.2,CHORDS[0]);CHORDS.forEach((c,i)=>{const s=t0+1.2+i*6*b;if(s<end-.5)pad(dst,s,Math.min(6*b,end-s),c)})}
 for(const [f,d] of SILENT){if(t>end-.6)break;bell(dst,f*2,t,d*b,.1);t+=d*b}}
function jingle(dst,t0,end){let t=t0+.6;for(const [f,d] of SONG){if(t>end-.5)break;bell(dst,f*2,t,d*BEAT,.1);t+=d*BEAT}}
function playBuffer(dst,buf,t0,end,vol=.85){const src=ac.createBufferSource(),g=ac.createGain();src.buffer=buf;g.gain.setValueAtTime(0,t0);g.gain.linearRampToValueAtTime(vol,t0+.8);g.gain.setValueAtTime(vol,Math.max(t0+.8,end-1.2));g.gain.linearRampToValueAtTime(0,end);src.connect(g);g.connect(dst);src.start(t0);src.stop(end+.05);return src}
/* The video score: the chosen soundtrack plus soft cues on the big moments of the timeline. */
function score(dst,t0,A){const end=t0+A.END,m=MUSIC[S.music]||MUSIC[0];
 if(A.track)playBuffer(dst,A.track,t0,end);else if(m.synth==='jingle')jingle(dst,t0,end);else silentNight(dst,t0,end);
 [1046.5,1318.5,1568,2093,2637].forEach((f,i)=>bell(dst,f,t0+1.5+i*.08,.15,.022));
 const n=A.orns.length,cap=Math.min(14,n);for(let i=0;i<cap;i++){const idx=n<=14?i:Math.round(i*(n-1)/13);bell(dst,1568+(i%5)*196,t0+3.5+(n>1?1.25*idx/(n-1):0),.1,.026)}
 [2093,2349,2637,3136].forEach((f,i)=>bell(dst,f,t0+5+i*.05,.08,.018));
 [1046.5,1318.5,1568,2093].forEach((f,i)=>bell(dst,f,t0+6.2+i*.07,.3,.06));
 [523.25,659.25,783.99,1046.5].forEach((f,i)=>bell(dst,f,t0+9+i*.04,.8,.05));
 dst.gain.setValueAtTime(dst.gain.value,end-.7);dst.gain.linearRampToValueAtTime(0,end)}
/* Tap-to-hear preview on the scene screen (about 9 seconds). The app's background music pauses meanwhile. */
let pvBus=null,pvSrc=null,pvT=0,pvHeld=false;
function stopPreviewMusic(){clearTimeout(pvT);if(pvSrc){try{pvSrc.stop()}catch(e){}pvSrc=null}if(pvBus){const b=pvBus;try{b.gain.setTargetAtTime(0,ac.currentTime,.05)}catch(e){}setTimeout(()=>{try{b.disconnect()}catch(e){}},400);pvBus=null}
 if(pvHeld){pvHeld=false;bgmHoldOff()}markMusic()}
async function previewMusic(i){stopPreviewMusic();if(!ensureAC())return;pvHeld=true;bgmHoldOn();
 const bus=ac.createGain();bus.gain.value=.6;bus.connect(ac.destination);pvBus=bus;markMusic(i);const t0=ac.currentTime+.05,end=t0+9,m=MUSIC[i];
 if(m.src){const buf=await loadTrack(i);if(pvBus!==bus)return;if(!buf){toast('This music file could not be loaded');stopPreviewMusic();return}pvSrc=playBuffer(bus,buf,t0,end)}
 else if(m.synth==='jingle')jingle(bus,t0-.5,end);else silentNight(bus,t0,end);
 pvT=setTimeout(()=>{if(pvBus===bus)stopPreviewMusic()},9300)}


/* ---------- play the website music only while the page is visible ----------
   Hiding the page pauses the background music and any soundtrack preview; coming back resumes the music
   from where it stopped, but only if the customer still has music on. The shared AudioContext is never
   suspended here, so a greeting video being made in the background keeps its soundtrack. */
function onPageVisibility(hidden){if(hidden===pageHidden)return;pageHidden=hidden;if(hidden)stopPreviewMusic();bgmUpdate()}
document.addEventListener('visibilitychange',()=>onPageVisibility(document.visibilityState==='hidden'));
addEventListener('pagehide',()=>onPageVisibility(true));
addEventListener('pageshow',()=>onPageVisibility(document.visibilityState==='hidden'));
