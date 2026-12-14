/* Static data: decorations, trees, languages, background themes. */

const $=s=>document.querySelector(s);
const COLORS=['#e0263c','#f7c95c','#3a86ff','#f4f4f4','#9b5de5','#ff8fab','#2ec4b6'];
const CNAMES=['Red','Gold','Blue','White','Purple','Pink','Teal'];
const TYPES=['Bauble','Bell','Candy cane','Gift','Snowflake','Star','Heart','Pine cone','Bow'];
/* d: inner shadow, m: body, l: lit side, rim: edge highlight, nl/nd: light and dark needles */
const TREES=[
 {n:'Classic',d:'#0a3a20',m:'#1d773c',l:'#57b96a',rim:'#a6e79f',nl:'#8ddb8c',nd:'#042a15'},
 {n:'Snowy',d:'#0b372a',m:'#21664b',l:'#4f9c76',rim:'#ffffff',nl:'#b9e3cb',nd:'#06281d',snow:1},
 {n:'Golden',d:'#6a470e',m:'#c08c2b',l:'#f6dc96',rim:'#fff4cf',nl:'#fff0bd',nd:'#4f3407',glint:'#fff6d6'},
 {n:'Frosted',d:'#4f6f89',m:'#9fbcd2',l:'#f0f7fd',rim:'#ffffff',nl:'#ffffff',nd:'#3a5770',glint:'#ffffff'}];
const TOPS=['Star','Bright star','Bow'];
const SCH=[{n:'Rainbow',c:['#ff4d4d','#ffd24d','#4dd2ff','#7dff8a','#ff8fe0']},{n:'Warm white',c:['#ffe9b0']},{n:'Gold',c:['#ffc23d','#ffe08a']},{n:'Ice blue',c:['#8fe3ff','#e8fbff']},{n:'Candy',c:['#ff3d5a','#ffffff']},{n:'Red & green',c:['#ff3b3b','#3bff7a']}];
const TIERS=[[225,420,180],[160,330,145],[100,240,110],[50,160,75]];
const GOAL=12,MAXO=45,MAXB=240,GAP=17;
const LANG={
 en:{n:'English',s:'EN',head:'Merry Christmas',hf:'"Great Vibes", cursive',hs:150,bf:'Nunito',dear:n=>`Dear ${n},`,
  /* card footer [main line, company greeting, small label] and the localized share caption */
  foot:["A season of love. A lifetime of care.","Warm wishes from Sri Lanka Insurance General","CHRISTMAS 2026"],
  share:"Let the magic of Christmas bring hearts closer and make every wish a little more special!\n\nThis festive season, create your own Christmas greeting with SLICGL and share it with your loved ones to spread the joy of Christmas.\n\nCreate your Christmas greeting here:\n\n{websiteUrl}\n\nSri Lanka Insurance General wishes you and your loved ones a Merry Christmas filled with peace, happiness and joy!",
  p:[
   "May this Christmas bring peace to your heart, love to your home, and happiness to every moment you share.",
   "May your Christmas be filled with laughter, joyful surprises, beautiful memories, and a heart full of beautiful moments.",
   "May the birth of Jesus Christ fill your heart with renewed faith, bless your family with His endless love, and guide your path with hope and everlasting peace."
  ]},
 si:{n:'සිංහල',s:'සිං',head:'සුබ නත්තලක්!',hf:'"Noto Sans Sinhala"',hs:104,bf:'Nunito, "Noto Sans Sinhala"',dear:n=>`ආදරණීය ${n},`,
  /* card footer [main line, company greeting, small label] and the localized share caption */
  foot:["සෙනෙහස පිරුණු නත්තලක්. දිවි පුරා රැකවරණයක්.","ශ්‍රී ලංකා ඉන්ෂුවරන්ස් ජෙනරල් වෙතින් උණුසුම් සුබ පැතුම්","නත්තල 2026"],
  share:"මෙම නත්තල් සමයේ, SLICGL සමග නත්තල් සුබ පැතුමක් නිර්මාණය කර,ආදරණීයන් සමඟ බෙදා ගනිමින් ඔබගේ සුබ පැතුම් අර්ථවත් කරගන්න.\n\nඔබේම නත්තල් සුබ පැතුම මෙතැනින් නිර්මාණය කරන්න.\n\n{websiteUrl}\n\nශ්‍රී ලංකා ඉන්ෂුවරන්ස් ජෙනරල් වෙතින් ඔබ සැමට සාමය, සතුට පිරි සුබ නත්තලක් වේවා!",
  p:[
   "මෙම නත්තල ඔබේ සිතට සාමයත්, ඔබේ නිවසට සැනසීමත්, ඔබ ආදරය කරන අය සමඟ බෙදාගන්නා සෑම මොහොතකටම සතුටත් ගෙනෙන සුභ නත්තලක් වේවා!",
   "ආදරණීයයන්ගේ සිනහවෙන්, සෙනෙහසින් සහ සුන්දර මතකයන්ගෙන් පිරුණු ප්‍රීතිමත් නත්තලක් ඔබටත් ඔබේ පවුලේ සැමටත් උදා වේවා!",
   "ජේසුස් ක්‍රිස්තුස් වහන්සේගේ උපතේ අසිරිමත් ආශීර්වාදය ඔබේ හදවත නව ඇදහිල්ලෙන් පුරවා, ඔබේ පවුලට උන්වහන්සේගේ අසීමිත ආදරය හා කරුණාව ලබා දෙමින්, ඔබේ දිවිමඟ බලාපොරොත්තුවෙන් සහ සදාකාලික සාමයෙන් ආලෝකමත් කරත්වා!"
  ]},
 ta:{n:'தமிழ்',s:'தமிழ்',head:'இனிய கிறிஸ்துமஸ்',hf:'"Noto Sans Tamil"',hs:82,bf:'Nunito, "Noto Sans Tamil"',dear:n=>`அன்புள்ள ${n},`,
  /* card footer [main line, company greeting, small label] and the localized share caption */
  foot:["அன்பு நிறைந்த பண்டிகைக் காலம். வாழ்நாள் முழுவதும் அரவணைப்பு.","ஸ்ரீலங்கா இன்ஷூரன்ஸ் ஜெனரலின் அன்பான வாழ்த்துகள்","கிறிஸ்துமஸ் 2026"],
  share:"இந்தக் கிறிஸ்துமஸில் உங்கள் வாழ்த்துகளுக்குத் தனித்துவம் சேர்த்திடுங்கள்!\n\nஇந்தப் பண்டிகைக் காலத்தில், SLICGL உடன் இணைந்து உங்களுக்கெனத் தனித்துவமான கிறிஸ்துமஸ் வாழ்த்துச் செய்தியை உருவாக்கி, அதனை உங்கள் அன்புக்குரியவர்களுடன் பகிர்ந்து, கிறிஸ்துமஸின் மகிழ்ச்சியைப் பரப்புங்கள்.\n\nஉங்களுக்கான கிறிஸ்துமஸ் வாழ்த்துச் செய்தியை இங்கே உருவாக்குங்கள்:\n\n{websiteUrl}\n\nஅமைதியும் அன்பும் மகிழ்ச்சியும் நிறைந்த இனிய கிறிஸ்துமஸ் நல்வாழ்த்துகளை ஸ்ரீ லங்கா இன்ஷுரன்ஸ் ஜெனரல் (Sri Lanka Insurance General) உங்கள் அனைவருக்கும் அன்புடன் தெரிவித்துக் கொள்கிறது!",
  p:[
   "இந்தக் கிறிஸ்துமஸ் உங்கள் மனதில் அமைதியையும், உங்கள் இல்லத்தில் மகிழ்ச்சியையும், அன்புக்குரியவர்களுடன் பகிர்ந்துகொள்ளும் ஒவ்வொரு தருணத்திலும் ஆனந்தத்தையும் கொண்டுவரட்டும்!",
   "அன்புக்குரியவர்களின் புன்னகை, அன்பு மற்றும் அழகிய நினைவுகளால் நிறைந்த மகிழ்ச்சியான கிறிஸ்துமஸ் உங்களுக்கும் உங்கள் குடும்பத்தினருக்கும் அமையட்டும்!"
  ]}
};

/* ---------- themes: one entry per background. S.bg = -1 is the drawn night sky, 0.. are the images ----------
   cx/maxH place the tree (skyline themes keep the Lotus Tower and the SLIC building clear),
   city/water are the card-space y ranges used for the shimmer and reflection effects. */
const THEMES=[
 {n:'Starry Night',img:'',frame:1,cx:540,maxH:1000,head:'#fff2cf',glow:'#e9b757',text:'#fff6e6',accent:'#efca82',panel:['rgba(20,58,68,.93)','rgba(6,26,37,.95)'],border:'#e4bd70',foot:'#e8cb93',tint:null,aura:'rgba(255,214,140,.34)',shade:'rgba(2,10,18,0)',snow:['#eef9ff',.62,130],dust:['#ffe0a0'],fx:''},
 {n:'Colombo Lights',img:'assets/backgrounds/1.jpg',post:'assets/backgrounds/post/1.jpg',frame:1,cx:430,maxH:1020,head:'#fff7e8',glow:'#ffb655',text:'#f6f8ff',accent:'#f2d08c',panel:['rgba(16,30,78,.88)','rgba(7,13,44,.92)'],border:'#e6c071',foot:'#eedcb2',tint:['#ffc070',.06],aura:'rgba(255,200,130,.26)',shade:'rgba(6,10,40,.38)',snow:['#ffffff',.75,130],dust:['#ffe2a0'],fx:'city',city:[800,1100],water:[1150,1330]},
 {n:"Santa's Toyland",img:'assets/backgrounds/2.jpg',post:'assets/backgrounds/post/2.jpg',frame:0,cx:540,maxH:1150,head:'#ffe8b4',glow:'#e0a03a',text:'#fff5e8',accent:'#f3d08a',panel:['rgba(118,18,36,.93)','rgba(58,8,20,.95)'],border:'#e9c26c',foot:'#f4dcab',tint:['#ffcf80',.05],aura:'rgba(255,200,120,.30)',shade:'rgba(4,14,30,.32)',snow:['#ffffff',.7,110],dust:['#ff6b81','#ffffff','#7be0a0','#ffd36b'],fx:'toy'},
 {n:'Cosy Fireside',img:'assets/backgrounds/3.jpg',post:'assets/backgrounds/post/3.jpg',frame:0,light:1,cx:500,maxH:1150,head:'#7a1426',glow:'#f3d08a',text:'#2e2218',accent:'#a8781c',panel:['rgba(255,251,243,.94)','rgba(248,236,215,.95)'],border:'#c9a04e',foot:'#8a6a2e',tint:['#ffd9a0',.05],aura:'rgba(255,214,150,.38)',shade:'rgba(120,80,40,.16)',snow:['#ffffff',0,0],dust:['#ffd27a','#ffe9b8'],fx:'royal'},
 {n:'White Christmas',img:'assets/backgrounds/4.jpg',post:'assets/backgrounds/post/4.jpg',frame:0,light:1,cx:540,maxH:1150,head:'#7a1426',glow:'#f3d08a',text:'#2a2233',accent:'#a8781c',panel:['rgba(255,252,245,.94)','rgba(247,238,222,.95)'],border:'#c9a04e',foot:'#8a6a2e',tint:['#fff1d0',.04],aura:'rgba(255,236,190,.35)',shade:'rgba(90,100,130,.16)',snow:['#ffffff',.9,110],dust:['#f3cf7a','#fff3d6'],fx:'pearl'},
 {n:'Golden Snowfield',img:'assets/backgrounds/5.jpg',post:'assets/backgrounds/post/5.jpg',frame:0,light:1,cx:540,maxH:1150,head:'#7a1426',glow:'#f3d08a',text:'#2a2233',accent:'#a8781c',panel:['rgba(255,252,245,.94)','rgba(248,238,220,.95)'],border:'#c9a04e',foot:'#8a6a2e',tint:['#ffe6b0',.05],aura:'rgba(255,230,170,.36)',shade:'rgba(110,100,120,.16)',snow:['#ffffff',.9,110],dust:['#f3cf7a','#fff3d6'],fx:'pearl'},
 {n:'Northern Lights',img:'assets/backgrounds/6.jpg',post:'assets/backgrounds/post/6.jpg',frame:0,cx:540,maxH:1150,head:'#f2f7ff',glow:'#9fd4ff',text:'#eef4ff',accent:'#cfe0f2',panel:['rgba(14,30,78,.9)','rgba(6,14,44,.94)'],border:'#c9d8ea',foot:'#c9d8ea',tint:['#a9d4ff',.06],aura:'rgba(170,215,255,.26)',shade:'rgba(6,12,40,.34)',snow:['#ffffff',.75,130],dust:['#bfe6ff','#ffffff'],fx:'ice'},
 {n:'Gingerbread Joy',img:'assets/backgrounds/7.jpg',post:'assets/backgrounds/post/7.jpg',frame:0,cx:540,maxH:1150,head:'#fff1d6',glow:'#ffb24d',text:'#fff7ec',accent:'#f3d08a',panel:['rgba(120,20,36,.92)','rgba(60,8,20,.95)'],border:'#e6c071',foot:'#f0dab0',tint:['#ffc070',.05],aura:'rgba(255,200,120,.28)',shade:'rgba(2,20,24,.32)',snow:['#ffffff',.7,110],dust:['#ff6b81','#ffffff','#7be0a0','#ffd36b'],fx:'toy'},
 {n:'Twilight Forest',img:'assets/backgrounds/8.jpg',post:'assets/backgrounds/post/8.jpg',frame:0,cx:540,maxH:1150,head:'#fff4e0',glow:'#ffb04d',text:'#fbf5ff',accent:'#f0cd85',panel:['rgba(26,22,70,.9)','rgba(12,10,40,.94)'],border:'#e6c071',foot:'#eed9ab',tint:['#ffb862',.06],aura:'rgba(255,195,120,.28)',shade:'rgba(10,8,40,.34)',snow:['#ffffff',.65,110],dust:['#ffd27a','#ffeccc'],fx:'forest'}
];
/* ---------- landing screen (separate from the card backgrounds above, never offered as a card choice) ---------- */
const LANDING={
 theme:{n:'Landing',img:'',cx:540,maxH:1000,tint:['#ffd9a0',.05],aura:'rgba(255,205,130,.34)',shade:'rgba(0,0,0,0)',snow:['#ffffff',0,0],dust:['#ffd27a'],fx:''},
 /* a balanced example tree: snowy branches, red / gold / silver / teal ornaments, red bows, warm lights, gold star */
 tree:{tree:1,top:0,lang:'en',bg:0,music:0,to:'',from:'',msg:' ',
  orn:[[0,0,200,118],[5,1,168,170],[0,1,236,176],[8,0,196,214],[0,3,150,232],[1,1,252,240],[0,6,214,262],[0,0,124,300],[4,3,186,292],[3,1,272,306],[8,0,232,330],[0,1,104,372],[6,0,166,356],[0,3,302,372],[1,1,212,384],[0,6,250,398],[7,0,140,398]],
  li:[]}};
const theme=()=>THEMES[S.bg+1]||THEMES[0];
/* ---------- video soundtracks ----------
   'synth' tracks are played by the browser itself (public-domain melodies, no files needed).
   To add your own music: copy the file into assets/audio/music/ and add a line such as
     {n:'Carol of the Bells',d:'Orchestral',src:'assets/audio/music/carol.mp3'},
   MP3 or M4A work in every browser. Use music you have the rights to share. */
const MUSIC=[
 {n:'Christmas Welcome',d:'The site theme',src:'assets/audio/music/welcome.mp3'},
 {n:'Christmas Magic',d:'Sparkling & bright',src:'assets/audio/music/christmas-magic.mp3'},
 {n:"Santa's Flight",d:'Sleigh-ride fun',src:'assets/audio/music/santas-flight.mp3'},
 {n:'Wonderful Night',d:'Warm & dreamy',src:'assets/audio/music/wonderful-night.mp3'},
 {n:'Festive Cheer',d:'Joyful classic',src:'assets/audio/music/festive-cheer.mp3'},
 {n:'Little Elves',d:'Playful & sweet',src:'assets/audio/music/little-elves.mp3'}
];
const blank=()=>({tree:0,top:0,orn:[],li:[],to:'',from:'',msg:'',lang:'en',bg:0,music:0,fmt:'916'});
let S=blank(),pick={t:0,c:0,s:0},tab=0,step=0,hist=[],popI=-1,drag=null,drawing=null,dd=null,cheered=false;
let cardBlob=null,vidBlob=null,vidURL='',vidExt='mp4',CA=null,busy=false;
const still=matchMedia('(prefers-reduced-motion: reduce)').matches;
const LOW=(navigator.hardwareConcurrency||8)<=4||(navigator.deviceMemory||8)<=3;

