(function(){
'use strict';
const $=(s,el)=>(el||document).querySelector(s);
const $$=(s,el)=>Array.from((el||document).querySelectorAll(s));
const app=$('#app'),layer=$('#layer');
const wait=ms=>new Promise(r=>setTimeout(r,ms));
const rand=(a,b)=>a+Math.floor(Math.random()*(b-a+1));
const pick=a=>a[Math.floor(Math.random()*a.length)];
const shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=rand(0,i);const t=a[i];a[i]=a[j];a[j]=t;}return a;};
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const REDUCED=!!(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches);
/* ---------- content packs (extra words added by a grown-up) ---------- */
const PACKKEY='charlie-packs-v1';
let PACKS=[];try{PACKS=JSON.parse(localStorage.getItem(PACKKEY)||'[]')||[];}catch(e){PACKS=[];}
const okWord=x=>x&&typeof x.w==='string'&&/^[a-z-]{2,14}$/.test(x.w)&&typeof x.emo==='string'&&x.emo.length<=8&&!/[<>&"']/.test(x.emo)
  &&Array.isArray(x.syl)&&x.syl.length>=1&&x.syl.length<=3&&x.syl.every(t=>/^[a-z-]{1,8}$/.test(t))
  &&Array.isArray(x.say)&&x.say.length===x.syl.length&&x.say.every(t=>typeof t==='string'&&/^[a-z' -]{1,12}$/i.test(t));
const okCvc=c=>Array.isArray(c)&&typeof c[0]==='string'&&/^[a-z]{3}$/.test(c[0])&&typeof c[1]==='string'&&c[1].length<=8&&!/[<>&"']/.test(c[1]);
function applyPack(p){
  let n=0;
  (p.words||[]).forEach(x=>{if(okWord(x)&&!WORDS.some(y=>y.w===x.w)){WORDS.push({w:x.w,emo:x.emo,syl:x.syl.slice(),say:x.say.slice()});n++;}});
  (p.cvc||[]).forEach(c=>{if(okCvc(c)&&!CVC.some(y=>y[0]===c[0])){CVC.push([c[0],c[1]]);n++;}});
  return n;
}
PACKS.forEach(applyPack);
const LINES=buildLines();
const BUNDLED={};(window.__VOICE||[]).forEach(k=>{BUNDLED[k]='voice/'+k+'.mp3';});
const CLIPS=Object.assign({},BUNDLED);
/* the web version loads its recorded clips in packs after the page starts */
window.__addClips=o=>{Object.keys(o||{}).forEach(k=>{if(typeof o[k]==='string'&&o[k].indexOf('data:audio/')===0)CLIPS[k]=o[k];});};
(window.__CLIPQ||[]).forEach(window.__addClips);
const VOWELS='aeiou';

/* ---------- saved progress ---------- */
const KEY0='charlie-playroom-v1';
/* with profiles each child has their own saved progress under its own key */
const keyFor=name=>PROFILES.length?KEY0+':'+name.toLowerCase().replace(/[^a-z0-9]/g,''):KEY0;
let KEY=keyFor(PROFILES[0]||NAME_DEFAULT);
const DEFAULTS={name:NAME_DEFAULT,stars:{1:0,2:0},done:{1:false,2:false},unlockAll:false,seenLetters:[],alphaDone:false,
  wheel:['red','yellow','blue'],wheelDone:false,seenWords:[],blended:[],voice:'',sfx:true,vox:true,
  q:{},spelled:[],traced:[],stories:[]};
const clone=o=>JSON.parse(JSON.stringify(o));
function loadP(){
  let o=clone(DEFAULTS);try{const raw=localStorage.getItem(KEY);if(raw)o=Object.assign(o,JSON.parse(raw));}catch(e){}
  if(PROFILES.length)o.name=PROFILES.find(n=>keyFor(n)===KEY)||o.name;
  ['red','yellow','blue'].forEach(c=>{if(o.wheel.indexOf(c)<0)o.wheel.push(c);});
  return o;
}
let P=loadP();
function useProfile(name){KEY=keyFor(name);P=loadP();P.name=name;voiceObj=pickVoice();}
function save(){try{localStorage.setItem(KEY,JSON.stringify(P));}catch(e){}}

/* ---------- sound effects ---------- */
let AC=null;
function ac(){
  if(!AC){const C=window.AudioContext||window.webkitAudioContext;if(C){try{AC=new C();}catch(e){}}}
  if(AC&&AC.state==='suspended'){try{AC.resume();}catch(e){}}
  return AC;
}
function tone(f,dur,type,vol,delay){
  if(!P.sfx)return;const a=ac();if(!a)return;
  const t=a.currentTime+(delay||0),o=a.createOscillator(),g=a.createGain();
  o.type=type||'sine';o.frequency.setValueAtTime(f,t);
  g.gain.setValueAtTime(0.0001,t);g.gain.exponentialRampToValueAtTime(vol||.15,t+.02);g.gain.exponentialRampToValueAtTime(0.0001,t+dur);
  o.connect(g);g.connect(a.destination);o.start(t);o.stop(t+dur+.03);
}
const SFX={
  pop(){tone(520,.09,'triangle',.18);},
  tap(){tone(440,.07,'sine',.12);},
  good(){[523,659,784].forEach((f,i)=>tone(f,.18,'triangle',.18,i*.09));},
  oops(){tone(330,.16,'sine',.11);tone(262,.2,'sine',.09,.1);},
  star(){[784,988,1175,1568].forEach((f,i)=>tone(f,.2,'triangle',.16,i*.08));},
  party(){[523,659,784,1047,784,1047,1319].forEach((f,i)=>tone(f,.22,'triangle',.18,i*.1));}
};

/* ---------- voice ---------- */
const NTTS=window.AndroidTTS||null;
const hasTTS=!NTTS&&('speechSynthesis' in window);
const ntWait={};let ntId=0;
window.__ttsDone=id=>{const f=ntWait[id];if(f){delete ntWait[id];f();}};
let voices=[],voiceObj=null,token=0,curAudio=null,curFin=null,lastCancel=0;
function enVoices(){return voices.filter(v=>/^en([-_]|$)/i.test(v.lang));}
let frVoice=null;
function pickFr(){
  const fr=voices.filter(v=>/^fr([-_]|$)/i.test(v.lang));if(!fr.length)return null;
  const score=v=>{let s=0;const n=v.name.toLowerCase(),l=v.lang.replace('_','-').toLowerCase();
    if(l==='fr-fr')s+=5;if(/natural|online/.test(n))s+=5;if(/google/.test(n))s+=2;
    if(/female|amelie|amélie|audrey|aurelie|julie|denise|eloise|vivienne|celine|léa|lea/.test(n))s+=3;return s;};
  return fr.slice().sort((a,b)=>score(b)-score(a))[0];
}
const langOf=k=>typeof k==='string'&&k.indexOf('fr_')===0?'fr':'en';
function pickVoice(){
  const en=enVoices();if(!en.length)return null;
  if(P.voice){const f=en.find(v=>v.name===P.voice);if(f)return f;}
  const score=v=>{
    let s=0;const n=v.name.toLowerCase(),l=v.lang.replace('_','-').toLowerCase();
    if(l==='en-za')s+=6;if(l==='en-gb')s+=4;if(l==='en-au')s+=3;if(l==='en-us')s+=2;
    if(/natural|online/.test(n))s+=5;
    if(/female|samantha|tessa|karen|moira|serena|aria|jenny|sonia|libby|zira|susan|hazel/.test(n))s+=4;
    if(/google/.test(n))s+=2;
    if(/male|david|mark|daniel|alex|fred|george/.test(n)&&!/female/.test(n))s-=3;
    return s;
  };
  return en.slice().sort((a,b)=>score(b)-score(a))[0];
}
function loadVoices(){if(!hasTTS)return;voices=speechSynthesis.getVoices()||[];voiceObj=pickVoice();frVoice=pickFr();}
if(hasTTS){loadVoices();try{speechSynthesis.onvoiceschanged=loadVoices;}catch(e){}}
function stopVoice(){
  token++;
  if(curAudio){try{curAudio.pause();}catch(e){}curAudio=null;}
  if(curFin){const f=curFin;curFin=null;f();}
  if(NTTS){try{NTTS.stop();}catch(e){}}
  if(hasTTS){try{if(speechSynthesis.speaking||speechSynthesis.pending){lastCancel=performance.now();}speechSynthesis.cancel();}catch(e){}}
}
/* One audio player for every clip. iPhones only allow sound that starts from a tap, so the first tap
   plays a tiny silent clip on this player; after that it may play clip after clip on its own. */
const AU=new Audio();AU.preload='auto';let auOk=false;
const SILENT='data:audio/mpeg;base64,SUQzBAAAAAAAI1RTU0UAAAAPAAADTGF2ZjYwLjE2LjEwMAAAAAAAAAAAAAAA//NwwAAAAAAAAAAAAEluZm8AAAAPAAAABAAAAlgAenp6enp6enp6enp6enp6enp6enp6enp6pqampqampqampqampqampqampqampqamptPT09PT09PT09PT09PT09PT09PT09PT09P/////////////////////////////////AAAAAExhdmM2MC4zMQAAAAAAAAAAAAAAACQCcQAAAAAAAAJY+/rsqgAAAAAAAAAAAAAAAAD/80DEAAAAA0gAAAAATEFNRTMuMTAwVVVVVVVVVVVVVUxBTUUzLjEwMFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVf/zQsRbAAADSAAAAABVVVVVVVVVVVVVVVVVVVVVVVVVVUxBTUUzLjEwMFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVf/zQMSkAAADSAAAAABVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVV//NCxKMAAANIAAAAAFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVV';
function unlockAudio(){
  if(auOk)return;auOk=true;
  try{AU.src=SILENT;const p=AU.play();if(p&&p.catch)p.catch(e=>{if(e&&e.name==='NotAllowedError')auOk=false;});}catch(e){auOk=false;}
}
['pointerdown','touchend','click'].forEach(ev=>document.addEventListener(ev,unlockAudio,{capture:true,passive:true}));
function playClip(uri){
  return new Promise(res=>{
    let done=false;const fin=()=>{if(!done){done=true;curFin=null;res();}};
    const a=AU;curAudio=a;curFin=fin;
    a.onended=fin;a.onerror=fin;
    try{a.src=uri;const p=a.play();if(p&&p.catch)p.catch(fin);}catch(e){fin();}
    setTimeout(fin,12000);
  });
}
function ttsSpeak(text,lang){
  const fr=lang==='fr';
  return new Promise(res=>{
    if(NTTS){
      let done=false;const id='u'+(++ntId);
      const fin=()=>{if(!done){done=true;delete ntWait[id];curFin=null;res();}};
      curFin=fin;ntWait[id]=fin;
      try{if(NTTS.speakLang)NTTS.speakLang(String(text),id,fr?'fr':'en');else NTTS.speak(String(text),id);}catch(e){fin();}
      setTimeout(fin,9000);return;
    }
    if(!hasTTS)return res();
    let done=false;const fin=()=>{if(!done){done=true;curFin=null;res();}};
    curFin=fin;
    const u=new SpeechSynthesisUtterance(text);
    if(fr){if(frVoice){u.voice=frVoice;u.lang=frVoice.lang;}else{u.lang='fr-FR';}}
    else if(voiceObj){u.voice=voiceObj;u.lang=voiceObj.lang;}else{u.lang='en-GB';}
    u.rate=fr?.85:.82;u.pitch=fr?1.05:1.08;u.onend=fin;u.onerror=fin;
    const go=()=>{try{speechSynthesis.speak(u);}catch(e){fin();}};
    const gap=lastCancel?Math.max(0,70-(performance.now()-lastCancel)):0;
    if(gap>0)setTimeout(go,gap);else go();
    setTimeout(fin,9000);
  });
}
function nameP(){const k='name_'+P.name.trim().toLowerCase().replace(/[^a-z]/g,'');return {k:k,t:LINES[k]||P.name,name:true};}
function partsOf(list){
  return list.map(it=>{
    if(typeof it==='string'){if(!(it in LINES))console.warn('missing line',it);return {k:it,t:LINES[it]||it};}
    return it;
  });
}
async function say(list){
  stopVoice();const my=token;
  if(!P.vox||!list||!list.length)return;
  let parts=partsOf(list);
  /* a name with no recorded clip is left out, so the rest of the line can still use the recorded voice */
  if(parts.some(p=>p.name&&!CLIPS[p.k])&&parts.some(p=>!p.name)&&parts.every(p=>p.name||CLIPS[p.k]))parts=parts.filter(p=>!p.name);
  if(parts.every(p=>p.k&&CLIPS[p.k])){
    for(const p of parts){if(my!==token)return;await playClip(CLIPS[p.k]);if(my!==token)return;await wait(50);}
    return;
  }
  /* some line has no clip: speak in groups by language (English and French), each group recorded if it can be */
  const groups=[];
  parts.forEach(p=>{const l=langOf(p.k);const g=groups[groups.length-1];if(g&&g.lang===l)g.parts.push(p);else groups.push({lang:l,parts:[p]});});
  for(const g of groups){
    if(my!==token)return;
    if(groups.length>1&&g.parts.every(p=>p.k&&CLIPS[p.k])){for(const p of g.parts){if(my!==token)return;await playClip(CLIPS[p.k]);await wait(50);}}
    else await ttsSpeak(g.parts.map(p=>p.t).join(' '),g.lang);
  }
}

/* ---------- icons ---------- */
const svg=(d)=>'<svg viewBox="0 0 24 24" width="32" height="32" aria-hidden="true">'+d+'</svg>';
const I={
  back:svg('<path d="M15 4 7 12l8 8" fill="none" stroke="currentColor" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"/>'),
  next:svg('<path d="m9 4 8 8-8 8" fill="none" stroke="currentColor" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"/>'),
  close:svg('<path d="M6 6l12 12M18 6 6 18" fill="none" stroke="currentColor" stroke-width="3.6" stroke-linecap="round"/>'),
  speaker:svg('<path d="M4 9v6h4l5 4V5L8 9H4z" fill="currentColor"/><path d="M16.2 8.6a4.8 4.8 0 0 1 0 6.8M18.8 6a8.4 8.4 0 0 1 0 12" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/>'),
  star:svg('<path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/>'),
  check:svg('<path d="m5 12.5 4.5 4.5L19 7" fill="none" stroke="currentColor" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"/>'),
  lock:svg('<rect x="5" y="10" width="14" height="11" rx="3" fill="currentColor"/><path d="M8 10V7.5a4 4 0 0 1 8 0V10" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round"/>'),
  play:svg('<path d="M8 4.5v15l12-7.5z" fill="currentColor" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/>')
};

/* ---------- helpers ---------- */
function wob(el){if(!el)return;el.classList.remove('wob');void el.offsetWidth;el.classList.add('wob');}
function confetti(n){
  if(REDUCED)return;
  const cols=['#FFC531','#2569D9','#17894C','#7A45E0','#D93A7A','#E5322D'];
  const box=document.createElement('div');box.className='confetti';
  for(let i=0;i<(n||40);i++){
    const s=document.createElement('i');
    s.style.cssText='left:'+rand(0,100)+'%;background:'+pick(cols)+';--dx:'+rand(-80,80)+'px;--rot:'+rand(0,720)+'deg;animation-delay:'+rand(0,300)+'ms;animation-duration:'+rand(1400,2400)+'ms';
    box.appendChild(s);
  }
  document.body.appendChild(box);setTimeout(()=>box.remove(),3200);
}
function starRow(n,need,cls){
  let h='';for(let i=0;i<need;i++)h+='<span class="st'+(i<n?' on':'')+'">'+I.star+'</span>';
  return '<span class="stars '+(cls||'')+'">'+h+'</span>';
}
function nameBlocks(cls){
  return '<div class="nbs '+(cls||'')+'">'+Array.from(P.name.toUpperCase()).filter(c=>c.trim()).map(c=>'<span class="nb">'+esc(c)+'</span>').join('')+'</div>';
}
function top(title,o){
  o=o||{};const back=o.back===undefined?'home':o.back;
  return '<div class="top"><button class="btn ibtn" data-a="go" data-to="'+back+'" aria-label="Back" style="--c:var(--card);--shade:var(--line);color:var(--ink)">'+I.back+'</button><h1>'+title+'</h1>'+(o.right||'')+'</div>';
}
const speakBtn=(act)=>'<button class="btn ibtn" data-a="'+act+'" aria-label="Hear again" style="--c:var(--sea);--shade:var(--sea-d);color:#fff">'+I.speaker+'</button>';
let WR=0;
function sheet(html){layer.innerHTML='<div class="scrim" data-a="closesheet"><div class="sheet" role="dialog" aria-modal="true">'+html+'</div></div>';}
function closeSheet(){layer.innerHTML='';WR++;}
function markTile(el){
  if(!el||el.classList.contains('seen'))return;
  el.classList.add('seen');el.insertAdjacentHTML('beforeend','<span class="ck">'+I.check+'</span>');
}
const praise=()=>pick(['f_great','f_welldone','f_super']);

/* ---------- router ---------- */
const S={screen:'splash',run:0};
const R={},A={};
function go(name,params){
  S.run++;stopVoice();closeSheet();S.screen=name;$$('.confetti').forEach(c=>c.remove());
  R[name](params||{});window.scrollTo(0,0);
}
document.addEventListener('click',e=>{
  const t=e.target.closest('[data-a]');if(!t)return;
  const fn=A[t.dataset.a];if(fn)fn(t,e);
});

/* ---------- splash + home ---------- */
R.splash=()=>{
  if(PROFILES.length){
    app.innerHTML='<div class="splash"><div class="sub">Who is playing?</div><div class="who">'+PROFILES.map((n,i)=>
      '<button class="btn whobtn" data-a="pickp" data-n="'+esc(n)+'" style="--c:var(--'+['sea','rose','leaf','grape'][i%4]+');--shade:var(--'+['sea','rose','leaf','grape'][i%4]+'-d)">'+
      '<span class="whoi">'+esc(n.charAt(0).toUpperCase())+'</span><span class="whon">'+esc(n)+'</span></button>').join('')+'</div></div>';
    return;
  }
  app.innerHTML='<div class="splash">'+nameBlocks()+'<div class="sub">Playroom</div><button class="btn playbtn" data-a="start" aria-label="Play">'+I.play+'</button><p class="tap">Tap to play</p></div>';
};
A.start=()=>{ac();SFX.good();go('home');say(['g_hi',nameP(),'g_play']);};
A.pickp=t=>{useProfile(t.dataset.n);A.start();};
A.switchp=()=>{stopVoice();go('splash');ac();say(['g_who']);};
const ART={
  nums:'<span class="art"><i class="blk" style="--rot:-7deg">1</i><i class="blk" style="--rot:4deg">2</i><i class="blk" style="--rot:-3deg">3</i></span>',
  abc:'<span class="art"><i class="blk" style="--rot:5deg">A</i><i class="blk" style="--rot:-6deg">b</i><i class="blk" style="--rot:3deg">c</i></span>',
  sounds:'<span class="art"><i class="blk" style="--rot:-4deg">c</i><i class="blk" style="--rot:5deg">a</i><i class="blk" style="--rot:-3deg">t</i></span>',
  words:'<span class="art"><i class="blk sm" style="--rot:-5deg">ba</i><i class="blk sm" style="--rot:4deg">na</i><i class="blk sm" style="--rot:-3deg">na</i></span>',
  read:'<span class="art"><span class="aemo">\uD83D\uDCD6</span></span>',
  spell:'<span class="art"><i class="blk" style="--rot:-5deg">d</i><i class="blk" style="--rot:4deg">o</i><i class="blk hole" style="--rot:-3deg">?</i></span>',
  explore:'<span class="art"><span class="aemo">\uD83C\uDF0D</span></span>',
  french:'<span class="art"><span class="frflag"><i></i><i></i><i></i></span></span>',
  paint:'<span class="art"><span class="paintplate"><svg viewBox="0 0 120 104" aria-hidden="true"><defs><clipPath id="cR"><circle cx="44" cy="40" r="30"/></clipPath><clipPath id="cY"><circle cx="76" cy="40" r="30"/></clipPath><clipPath id="cB"><circle cx="60" cy="68" r="30"/></clipPath></defs><circle cx="44" cy="40" r="30" fill="#E5322D"/><circle cx="76" cy="40" r="30" fill="#FFE01A"/><circle cx="60" cy="68" r="30" fill="#2A6FDB"/><circle cx="76" cy="40" r="30" fill="#FF8C1A" clip-path="url(#cR)"/><circle cx="60" cy="68" r="30" fill="#2EB84B" clip-path="url(#cY)"/><circle cx="44" cy="40" r="30" fill="#8E3FC6" clip-path="url(#cB)"/><g clip-path="url(#cR)"><g clip-path="url(#cY)"><circle cx="60" cy="68" r="30" fill="#8B5A3C"/></g></g></svg></span></span>'
};
const TILES=[
  ['numbers','Numbers','nums','--c:var(--sun);--shade:var(--sun-d);color:#1F2A44','g_numbers'],
  ['letters','Letters','abc','--c:var(--sea);--shade:var(--sea-d);color:#fff','g_letters'],
  ['colours','Colours','paint','--c:var(--rose);--shade:var(--rose-d);color:#fff','c_tap'],
  ['words','Words','words','--c:var(--leaf);--shade:var(--leaf-d);color:#fff','g_words'],
  ['phonics','Sounds','sounds','--c:var(--grape);--shade:var(--grape-d);color:#fff','g_sounds'],
  ['read','Reading','read','--c:var(--tang);--shade:var(--tang-d);color:#fff','g_reading'],
  ['spell','Spelling','spell','--c:var(--teal);--shade:var(--teal-d);color:#fff','g_spelling'],
  ['explore','Explore','explore','--c:var(--navy);--shade:var(--navy-d);color:#fff','g_explore']
];
if(FEATURES.split(',').indexOf('fr')>=0)TILES.push(['french','Français','french','--c:var(--sea);--shade:var(--navy-d);color:#fff','fr_bonjour']);
/* menu rows that modules add: {a,attrs,art,artc,title,sub,col,locked(),lockmsg} */
const MENUS={numbers:[]};
function rowHTML(m){
  const lk=!!(m.locked&&m.locked());
  const at=Object.keys(m.attrs||{}).map(k=>' data-'+k+'="'+esc(m.attrs[k])+'"').join('');
  return '<button class="btn row'+(lk?' locked':'')+'" data-a="'+(m.a||'go')+'"'+at+' data-say="" style="--c:var(--'+m.col+');--shade:var(--'+m.col+'-d);color:'+(m.col==='sun'?'#1F2A44':'#fff')+'">'+
    '<span class="rart '+(m.artc||'')+'">'+m.art+'</span><span class="rtxt">'+m.title+'<small>'+(lk?m.lockmsg:(typeof m.sub==='function'?m.sub():m.sub))+'</small></span>'+(lk?'<span class="lockic">'+I.lock+'</span>':'')+'</button>';
}
function menuScreen(title,rows,o){
  app.innerHTML='<div class="wrap">'+top(title,o)+'<div class="stack two">'+rows.map(rowHTML).join('')+'</div></div>';
}
R.home=()=>{
  app.innerHTML='<div class="wrap"><header class="hhead">'+nameBlocks('sm')+'<p>What shall we play?</p></header><div class="tiles">'+
    TILES.map(t=>'<button class="btn tile" data-a="go" data-to="'+t[0]+'" data-say="'+t[4]+'" style="'+t[3]+'">'+ART[t[2]]+'<span class="lbl">'+t[1]+'</span></button>').join('')+
    '</div><div class="gurow">'+(PROFILES.length?'<button class="btn pill alt swp" data-a="switchp">Change player</button>':'')+'<button class="gu" data-hold="1"><span class="gufill"></span><span class="gutxt">Grown-ups: press and hold</span></button></div></div>';
};
A.go=t=>{if(t.classList.contains('locked')){wob(t);SFX.oops();say(['f_locked']);return;}go(t.dataset.to);if(t.dataset.say)say([t.dataset.say]);};

/* ---------- numbers menu ---------- */
const OBJ=['🍎','🐥','🐟','🚗','🍓','🎈','🐸','🍪','🦆','🌼'];
const LV={
  1:{max:5,need:6,seq:['count','count','add','count','take','add'],label:'1 to 5'},
  2:{max:10,need:8,seq:['count','add','take','count','add','take','add','take'],label:'1 to 10'}
};
const open2=()=>P.unlockAll||P.done[1];
R.numbers=()=>{
  const s1=P.done[1]?LV[1].need:(P.stars[1]||0),s2=P.done[2]?LV[2].need:(P.stars[2]||0);
  app.innerHTML='<div class="wrap">'+top('Numbers')+'<div class="stack two">'+
   '<button class="btn row" data-a="go" data-to="count30" data-say="" style="--c:var(--sun);--shade:var(--sun-d);color:#1F2A44"><span class="rart"><i class="blk" style="--rot:-5deg">1</i><i class="blk" style="--rot:4deg">2</i><i class="blk" style="--rot:-3deg">3</i></span><span class="rtxt">Count to 30<small>Tap the button and count along</small></span></button>'+
   '<button class="btn row" data-a="play" data-lv="1" style="--c:var(--sea);--shade:var(--sea-d);color:#fff"><span class="rart big">5</span><span class="rtxt">Numbers 1 to 5<small>'+starRow(s1,LV[1].need)+'</small></span></button>'+
   '<button class="btn row'+(open2()?'':' locked')+'" data-a="play" data-lv="2" style="--c:var(--leaf);--shade:var(--leaf-d);color:#fff"><span class="rart big">10</span><span class="rtxt">Numbers 1 to 10<small>'+(open2()?starRow(s2,LV[2].need):'Finish 1 to 5 to open')+'</small></span>'+(open2()?'':'<span class="lockic">'+I.lock+'</span>')+'</button>'+
   MENUS.numbers.map(rowHTML).join('')+
   '</div></div>';
};

/* ---------- number questions ---------- */
let N=null;
A.play=t=>{
  const lv=+t.dataset.lv;
  if(lv===2&&!open2()){wob(t);SFX.oops();say(['f_locked']);return;}
  N={lv:lv,max:LV[lv].max,need:LV[lv].need,stars:P.done[lv]?0:(P.stars[lv]||0),replay:!!P.done[lv],prev:0,qid:0};
  go('numplay');
};
R.numplay=()=>{
  app.innerHTML='<div class="wrap">'+top('Numbers '+LV[N.lv].label,{back:'numbers',right:speakBtn('replay')})+'<div id="sbar" class="sbar"></div><div id="q"></div></div>';
  drawStars();nextQ();
};
function drawStars(anim){
  $('#sbar').innerHTML=starRow(N.stars,N.need);
  if(anim){const on=$$('#sbar .st.on');if(on.length)on[on.length-1].classList.add('pulse');}
}
function qSpeech(){
  if(N.type==='count')return ['q_howmany'];
  return ['q_whatis','n_'+N.a,N.type==='add'?'q_plus':'q_takeaway','n_'+N.b];
}
function nextQ(){
  const L=LV[N.lv];const type=L.seq[Math.min(N.stars,L.seq.length-1)];
  let a,b=0,ans,guard=0;
  do{
    if(type==='count'){a=rand(1,N.max);ans=a;}
    else if(type==='add'){ans=rand(2,N.max);a=rand(1,ans-1);b=ans-a;}
    else{a=rand(2,N.max);b=rand(1,a-1);ans=a-b;}
    guard++;
  }while(ans===N.prev&&guard<6);
  N.prev=ans;
  N.type=type;N.a=a;N.b=b;N.ans=ans;N.wrong=0;N.locked=false;N.helping=false;N.helped=false;N.counted=0;N.emoji=pick(OBJ);N.qid++;
  renderQ();
}
function renderQ(){
  const type=N.type,a=N.a,b=N.b,ans=N.ans,emoji=N.emoji;
  const ob=(n,extra)=>Array.from({length:n},()=>'<button class="obj'+(extra||'')+'" data-a="cnt" aria-label="count">'+emoji+'</button>').join('');
  let vis,sum;
  if(type==='count'){vis='<div class="grp">'+ob(a)+'</div>';sum='<div class="sum ask">How many?</div>';}
  else if(type==='add'){vis='<div class="eq"><div class="grp">'+ob(a)+'</div><span class="op">+</span><div class="grp">'+ob(b)+'</div></div>';sum='<div class="sum">'+a+' + '+b+' = <span class="qm" id="qm">?</span></div>';}
  else{vis='<div class="grp">'+ob(a-b)+ob(b,' tk')+'</div>';sum='<div class="sum">'+a+' \u2212 '+b+' = <span class="qm" id="qm">?</span></div>';}
  const pool=[];for(let i=1;i<=N.max;i++)if(i!==ans)pool.push(i);
  const opts=shuffle([ans].concat(shuffle(pool).slice(0,2)));
  const cols=['sea','leaf','grape'];
  $('#q').innerHTML='<div class="qbox">'+vis+sum+'<div class="ansrow">'+
    opts.map((v,i)=>'<button class="btn ans" data-a="ans" data-v="'+v+'" style="--c:var(--'+cols[i]+');--shade:var(--'+cols[i]+'-d)">'+v+'</button>').join('')+
    '</div><div class="nextwrap" id="nw"></div></div>';
  say(qSpeech());
  if(type==='take'){
    const run=S.run,qid=N.qid;
    setTimeout(()=>{
      if(S.run!==run||N.qid!==qid)return;
      $$('#q .tk').forEach(el=>el.classList.add('away'));
      setTimeout(()=>{$$('#q .tk').forEach(el=>el.classList.add('gone'));},800);
    },1700);
  }
}
A.replay=()=>{if(S.screen==='numplay'){say(qSpeech());}else if(S.screen==='first'){say(fSpeech());}else if(api.replay[S.screen]){api.replay[S.screen]();}};
A.cnt=t=>{
  if(!N||N.helping)return;
  if(t.classList.contains('counted')||t.classList.contains('tk')||t.classList.contains('away'))return;
  N.counted++;t.classList.add('counted');t.dataset.n=N.counted;SFX.pop();say(['n_'+N.counted]);
};
A.ans=t=>{
  if(N.locked)return;
  const v=+t.dataset.v;
  if(v===N.ans){N.locked=true;onCorrect(t);}
  else onWrong(t);
};
const ansLines=()=>N.type==='count'?['n_'+N.ans]:N.type==='add'?['n_'+N.a,'q_plus','n_'+N.b,'q_makes','n_'+N.ans]:['n_'+N.a,'q_takeaway','n_'+N.b,'q_leaves','n_'+N.ans];
/* wrong: show and say the right answer, then give a new example (no star) */
async function onWrong(t){
  const run=S.run,qid=N.qid;N.locked=true;
  t.classList.add('wrong');wob(t);SFX.oops();
  const r=$$('#q .ans').find(b=>+b.dataset.v===N.ans);if(r)r.classList.add('show');
  const qm=$('#qm');if(qm){qm.textContent=N.ans;qm.classList.add('pop');}
  await say(ansLines());
  if(S.run!==run||N.qid!==qid)return;
  await wait(900);if(S.run!==run||N.qid!==qid)return;
  nextQ();
}
async function onCorrect(t){
  const run=S.run,qid=N.qid;
  t.classList.add('right');SFX.good();
  const helped=N.helped||N.wrong>=2;
  const qm=$('#qm');if(qm){qm.textContent=N.ans;qm.classList.add('pop');}
  const a=N.a,b=N.b,ans=N.ans;
  let sp;
  if(N.type==='count')sp=['f_yes','n_'+ans];
  else if(N.type==='add')sp=['n_'+a,'q_plus','n_'+b,'q_makes','n_'+ans];
  else sp=['n_'+a,'q_takeaway','n_'+b,'q_leaves','n_'+ans];
  if(!helped){N.stars++;if(!N.replay){P.stars[N.lv]=N.stars;save();}drawStars(true);SFX.star();}
  const done=!helped&&N.stars>=N.need;
  if(!done)$('#nw').innerHTML='<button class="btn nextbtn" data-a="nextq" aria-label="Next">'+I.next+'</button>';
  await say(sp);
  if(S.run!==run||N.qid!==qid)return;
  if(done){await wait(500);if(S.run!==run||N.qid!==qid)return;finishLevel();}
  else if(helped){say(['f_another']);}
  else{say([praise()]);}
}
A.nextq=()=>{if(N)nextQ();};
function finishLevel(){
  const first=!P.done[N.lv];
  P.done[N.lv]=true;P.stars[N.lv]=0;save();
  const lv=N.lv,label=LV[lv].label;
  let btns,sub='',lines=['f_done'];
  if(lv===1&&first){
    sub='Numbers 1 to 10 is open!';lines=['f_done','f_unlocked'];
    btns=[['Play 1 to 10','play',{lv:2}],['Home','go',{to:'home'}]];
  }else if(lv===1){btns=[['Play again','play',{lv:1}],['Numbers','go',{to:'numbers'}]];}
  else{btns=[['Play again','play',{lv:2}],['Numbers','go',{to:'numbers'}]];}
  go('done',{title:'Numbers '+label+'!',sub:sub,btns:btns,say:lines});
}
R.done=p=>{
  app.innerHTML='<div class="wrap donewrap"><div class="trophy">'+I.star+'</div><h1 class="doneh">'+p.title+'</h1>'+(p.sub?'<p class="dsub">'+p.sub+'</p>':'')+
    '<div class="dbtns">'+p.btns.map((b,i)=>'<button class="btn pill big'+(i?' alt':'')+'" data-a="'+b[1]+'" '+Object.keys(b[2]||{}).map(k=>'data-'+k+'="'+esc(b[2][k])+'"').join(' ')+'>'+b[0]+'</button>').join('')+'</div></div>';
  confetti(50);SFX.party();say(p.say||['f_done']);
};

/* ---------- count to 30 ---------- */
let C=null;
R.count30=()=>{
  C={n:0,auto:false,id:0};
  const dots=Array.from({length:30},(_,i)=>'<i class="dot'+(i===15?' star':'')+'" id="d'+(i+1)+'">'+(i===15?I.star:'')+'</i>').join('');
  app.innerHTML='<div class="wrap">'+top('Count to 30',{back:'numbers'})+'<div class="bignum ready" id="bn">Ready?</div><div class="trail">'+dots+'</div>'+
    '<div class="cbtns"><button class="btn cbig" data-a="cnext" aria-label="Next number">'+I.next+'</button></div>'+
    '<div class="cbtns2"><button class="btn pill" id="cauto" data-a="cauto">Count with me</button><button class="btn pill alt" data-a="creset">Start again</button></div></div>';
};
function showCount(n){
  C.n=n;const bn=$('#bn');if(!bn)return;
  bn.className='bignum';void bn.offsetWidth;
  bn.className='bignum bump'+(n===16?' six':'');bn.textContent=n;
  const d=$('#d'+n);if(d)d.classList.add('on');
}
function countTo(n){
  showCount(n);SFX.pop();
  if(n===16){SFX.star();confetti(60);return say(['p_sixteen']);}
  if(n===30){SFX.party();confetti(90);return say(['p_thirty']);}
  return say(['n_'+n]);
}
function resetCount(){
  C.n=0;C.auto=false;C.id++;stopVoice();
  $$('.dot.on').forEach(d=>d.classList.remove('on'));
  const bn=$('#bn');if(bn){bn.className='bignum ready';bn.textContent='Ready?';}
  const b=$('#cauto');if(b)b.textContent='Count with me';
}
A.cnext=()=>{
  if(C.auto)return;
  if(C.n>=30){resetCount();return;}
  countTo(C.n+1);
};
A.creset=()=>resetCount();
A.cauto=async()=>{
  const btn=$('#cauto');
  if(C.auto){C.auto=false;C.id++;stopVoice();btn.textContent='Count with me';return;}
  if(C.n>=30)resetCount();
  C.auto=true;const id=++C.id;btn.textContent='Stop';
  while(C.auto&&C.id===id&&C.n<30&&S.screen==='count30'){
    const n=C.n+1;
    await countTo(n);
    if(!(C.auto&&C.id===id))break;
    await wait(n===16?1200:380);
  }
  if(C.id===id){C.auto=false;const b=$('#cauto');if(b)b.textContent='Count with me';}
};

/* ---------- letters ---------- */
R.letters=()=>{
  app.innerHTML='<div class="wrap">'+top('Letters',{right:'<span class="counter" id="lcount">'+P.seenLetters.length+'/26</span>'})+'<div class="lgrid">'+
    LETTERS.map((x,i)=>{
      const seen=P.seenLetters.indexOf(x.l)>=0;
      return '<button class="btn lt'+(VOWELS.indexOf(x.l)>=0?' v':'')+(seen?' seen':'')+'" data-a="letter" data-i="'+i+'" aria-label="'+x.l+'"><span class="up">'+x.l.toUpperCase()+'</span><span class="lo">'+x.l+'</span>'+(seen?'<span class="ck">'+I.check+'</span>':'')+'</button>';
    }).join('')+'</div></div>';
};
let LI=0;
const wordHTML=x=>esc(x.word.slice(0,x.hi))+'<mark>'+esc(x.word.charAt(x.hi))+'</mark>'+esc(x.word.slice(x.hi+1));
function openLetter(i){
  LI=(i+26)%26;const x=LETTERS[LI];
  let justAll=false;
  if(P.seenLetters.indexOf(x.l)<0){
    P.seenLetters.push(x.l);
    if(P.seenLetters.length===26&&!P.alphaDone){P.alphaDone=true;justAll=true;}
    save();
    markTile($('.lt[data-i="'+LI+'"]'));
    const c=$('#lcount');if(c)c.textContent=P.seenLetters.length+'/26';
  }
  WR++;
  sheet('<div class="lcard"><button class="btn xbtn" data-a="close" aria-label="Close">'+I.close+'</button>'+
    '<button class="bigl" data-a="lsay" aria-label="Hear letter"><span class="u">'+x.l.toUpperCase()+'</span><span class="l">'+x.l+'</span></button>'+
    '<button class="lpic" data-a="lword" aria-label="Hear word"><span class="emo">'+x.emo+'</span><span class="lw">'+wordHTML(x)+'</span></button>'+
    '<div class="navrow"><button class="btn ibtn" data-a="lprev" aria-label="Previous">'+I.back+'</button><button class="btn ibtn" data-a="lall" aria-label="Hear all" style="--c:var(--sea);--shade:var(--sea-d);color:#fff">'+I.speaker+'</button><button class="btn ibtn" data-a="lnext" aria-label="Next">'+I.next+'</button></div></div>');
  const lines=['ln_'+x.l,'ls_'+x.l,'lw_'+x.l];
  if(justAll){say(lines).then(()=>{if($('.lcard')){SFX.party();confetti(70);say(['f_alpha']);}});}
  else say(lines);
}
A.letter=t=>openLetter(+t.dataset.i);
A.lprev=()=>openLetter(LI-1);
A.lnext=()=>openLetter(LI+1);
A.lsay=()=>{const x=LETTERS[LI];say(['ln_'+x.l,'ls_'+x.l]);};
A.lword=()=>{const x=LETTERS[LI];say(['lw_'+x.l]);};
A.lall=()=>{const x=LETTERS[LI];say(['ln_'+x.l,'ls_'+x.l,'lw_'+x.l]);};
A.close=()=>{closeSheet();stopVoice();};
A.closesheet=(t,e)=>{if(e.target===t){closeSheet();stopVoice();}};

/* ---------- colours ---------- */
let K=null;
const cname=id=>id==='brown'?'brown':COLS[id].name;
const chex=id=>id==='brown'?'#8B5A3C':COLS[id].hex;
const findMix=(x,y)=>MIXES.find(m=>(m[0]===x&&m[1]===y)||(m[0]===y&&m[1]===x));
function nextHint(){
  for(const m of MIXES){if(P.wheel.indexOf(m[2])<0&&P.wheel.indexOf(m[0])>=0&&P.wheel.indexOf(m[1])>=0)return m;}
  return null;
}
R.colours=()=>{
  K={sel:[],busy:false};
  app.innerHTML='<div class="wrap">'+top('Colours',{right:speakBtn('creplay')})+
   '<div class="cgrid"><div class="cleft"><div class="mixer"><div class="mcol"><div class="blob" id="s1"></div><span class="ml" id="l1">&nbsp;</span></div><span class="mop">+</span>'+
   '<div class="mcol"><div class="blob" id="s2"></div><span class="ml" id="l2">&nbsp;</span></div><span class="mop">=</span>'+
   '<div class="mcol"><div class="blob" id="s3">?</div><span class="ml" id="l3">&nbsp;</span></div></div>'+
   '<p class="hint" id="hint"></p><div class="shelf" id="shelf"></div></div>'+
   '<div class="wheelbox"><div id="wheel"></div><p class="wcap" id="wcap">Tap a colour on the wheel</p></div></div></div>';
  drawShelf();drawWheel();drawHint();
};
A.creplay=()=>say(['c_tap']);
function drawShelf(){
  const ids=['red','yellow','blue'].concat(['orange','green','purple'].filter(c=>P.wheel.indexOf(c)>=0));
  const h=nextHint();
  $('#shelf').innerHTML=ids.map(id=>'<button class="pot'+(K.sel.indexOf(id)>=0?' sel':'')+(h&&(h[0]===id||h[1]===id)?' hint':'')+'" data-a="pot" data-c="'+id+'" style="--pc:'+chex(id)+'" aria-label="'+cname(id)+' paint"><span class="jar"></span><span class="pn">'+cname(id)+'</span></button>').join('');
}
function drawHint(){
  const m=nextHint();
  $('#hint').innerHTML=m?'Try <b>'+cname(m[0])+'</b> and <b>'+cname(m[1])+'</b>':'You found every colour!';
}
function wheelSVG(){
  const cx=110,cy=110,ro=104,ri=44;
  const seg=i=>{
    const a0=(-90+i*30-15)*Math.PI/180,a1=(-90+i*30+15)*Math.PI/180;
    const p=(r,a)=>[cx+r*Math.cos(a),cy+r*Math.sin(a)].map(v=>v.toFixed(1));
    const q0=p(ro,a0),q1=p(ro,a1),q2=p(ri,a1),q3=p(ri,a0);
    return 'M'+q0[0]+' '+q0[1]+'A'+ro+' '+ro+' 0 0 1 '+q1[0]+' '+q1[1]+'L'+q2[0]+' '+q2[1]+'A'+ri+' '+ri+' 0 0 0 '+q3[0]+' '+q3[1]+'Z';
  };
  return '<svg viewBox="0 0 220 220" class="wheel" role="img" aria-label="Colour wheel">'+WHEEL.map((id,i)=>{
    const got=P.wheel.indexOf(id)>=0;
    return '<path d="'+seg(i)+'" fill="'+(got?COLS[id].hex:'none')+'" class="'+(got?'got':'miss')+'" data-a="wsec" data-c="'+id+'" stroke="var(--bg)" stroke-width="3"/>';
  }).join('')+'</svg>';
}
function drawWheel(){$('#wheel').innerHTML=wheelSVG();}
function setSlot(n,id){
  const s=$('#s'+n);if(!s)return;
  s.classList.remove('swirl');s.classList.add('filled');s.style.background=chex(id);s.textContent='';
  const l=$('#l'+n);if(l)l.textContent=cname(id);
}
function clearSlots(){
  [1,2,3].forEach(n=>{
    const s=$('#s'+n);if(!s)return;
    s.className='blob';s.style.background='';s.textContent=n===3?'?':'';
    const l=$('#l'+n);if(l)l.innerHTML='&nbsp;';
  });
}
function caption(id){
  const c=$('#wcap');if(c)c.textContent=cname(id)+': a '+(id==='brown'?'mixed':COLS[id].type)+' colour';
}
A.pot=async t=>{
  if(K.busy)return;
  const id=t.dataset.c;
  if(K.sel.length===2){K.sel=[];clearSlots();}
  if(K.sel[0]===id){K.sel=[];clearSlots();drawShelf();return;}
  K.sel.push(id);SFX.pop();
  const n=K.sel.length;setSlot(n,id);drawShelf();
  if(n===1){say(['c_'+id]);return;}
  K.busy=true;
  const run=S.run,x=K.sel[0],y=K.sel[1],m=findMix(x,y),s3=$('#s3');
  say(['c_'+id]);
  s3.className='blob swirl';s3.style.background='';s3.textContent='';
  s3.style.setProperty('--ca',chex(x));s3.style.setProperty('--cb',chex(y));
  await wait(REDUCED?80:760);
  if(S.run!==run)return;
  const res=m?m[2]:'brown';
  setSlot(3,res);s3.classList.add('pop');
  K.busy=false;
  if(!m){SFX.oops();say(['mix_brown']);return;}
  const isNew=P.wheel.indexOf(res)<0;
  const lines=['mix_'+m[0]+'_'+m[1],'meet_'+res];
  if(isNew){
    P.wheel.push(res);
    const all=P.wheel.length===12&&!P.wheelDone;
    if(all)P.wheelDone=true;
    save();SFX.star();confetti(all?90:28);
    drawWheel();drawShelf();drawHint();caption(res);
    if(all)lines.push('f_allcolours');
  }else{SFX.good();caption(res);}
  say(lines);
};
A.wsec=t=>{
  const id=t.dataset.c;
  if(P.wheel.indexOf(id)<0){SFX.oops();say(['c_findme']);return;}
  SFX.pop();caption(id);say(['meet_'+id]);
};

/* ---------- words ---------- */
let WI=0;
const chunkKey=(W,j)=>W.syl.length===1?'w_'+W.w:'s_'+W.w+'_'+j;
R.words=()=>{
  app.innerHTML='<div class="wrap">'+top('Words')+'<div class="wgrid">'+
    WORDS.map((W,i)=>{
      const seen=P.seenWords.indexOf(W.w)>=0;
      return '<button class="btn wchip'+(seen?' seen':'')+'" data-a="word" data-i="'+i+'"><span class="e">'+W.emo+'</span><span class="t">'+W.w+'</span><span class="d">'+W.syl.map(()=>'<i></i>').join('')+'</span>'+(seen?'<span class="ck">'+I.check+'</span>':'')+'</button>';
    }).join('')+'</div></div>';
};
function openWord(i){
  WI=(i+WORDS.length)%WORDS.length;const W=WORDS[WI];
  if(P.seenWords.indexOf(W.w)<0){P.seenWords.push(W.w);save();markTile($('.wchip[data-i="'+WI+'"]'));}
  WR++;
  sheet('<div class="wcard"><button class="btn xbtn" data-a="close" aria-label="Close">'+I.close+'</button>'+
    '<button class="wemo" data-a="wsay" aria-label="Say '+W.w+'">'+W.emo+'</button>'+
    '<div class="wchunks" id="wch">'+W.syl.map((s,j)=>'<button class="btn chunk k'+(j%3)+'" data-a="chunk" data-j="'+j+'">'+esc(s)+'</button>').join('')+'</div>'+
    '<p class="claps">'+W.syl.length+(W.syl.length>1?' claps':' clap')+'</p>'+
    '<div class="wbtns"><button class="btn pill" data-a="wsay">Say it</button><button class="btn pill alt" data-a="wslow">Slowly \uD83D\uDC0C</button></div>'+
    '<div class="navrow"><button class="btn ibtn" data-a="wprev" aria-label="Previous">'+I.back+'</button><button class="btn ibtn" data-a="wnext" aria-label="Next">'+I.next+'</button></div></div>');
  say(['w_'+W.w]);
}
A.word=t=>openWord(+t.dataset.i);
A.wprev=()=>openWord(WI-1);
A.wnext=()=>openWord(WI+1);
A.wsay=()=>{WR++;$$('#wch .chunk').forEach(c=>c.classList.remove('lit'));say(['w_'+WORDS[WI].w]);};
A.chunk=t=>{
  WR++;const W=WORDS[WI],j=+t.dataset.j;
  $$('#wch .chunk').forEach(c=>c.classList.remove('lit'));t.classList.add('lit');SFX.pop();
  say([chunkKey(W,j)]);
};
A.wslow=async()=>{
  const W=WORDS[WI],my=++WR,chs=$$('#wch .chunk');
  for(let j=0;j<W.syl.length;j++){
    if(my!==WR)return;
    chs.forEach(c=>c.classList.remove('lit'));if(chs[j])chs[j].classList.add('lit');
    SFX.pop();await say([chunkKey(W,j)]);await wait(220);
  }
  if(my!==WR)return;
  chs.forEach(c=>c.classList.remove('lit'));
  await say(['w_'+W.w]);
};

/* ---------- sounds (phonics) ---------- */
R.phonics=()=>{
  app.innerHTML='<div class="wrap">'+top('Sounds')+'<div class="stack">'+
   '<button class="btn row" data-a="go" data-to="blend" data-say="" style="--c:var(--grape);--shade:var(--grape-d);color:#fff"><span class="rart"><i class="blk" style="--rot:-4deg">c</i><i class="blk" style="--rot:5deg">a</i><i class="blk" style="--rot:-3deg">t</i></span><span class="rtxt">Blend it<small>Tap each sound, then blend them</small></span></button>'+
   '<button class="btn row" data-a="go" data-to="first" data-say="" style="--c:var(--sea);--shade:var(--sea-d);color:#fff"><span class="rart emo">\uD83D\uDC31</span><span class="rtxt">First sound<small>What does it start with?</small></span></button>'+
   '</div></div>';
};
let B=null;
R.blend=p=>{
  B={i:(p&&p.i)||0};const c=CVC[B.i],w=c[0];
  app.innerHTML='<div class="wrap">'+top('Blend it',{back:'phonics'})+'<div class="bl"><div class="bpic">'+c[1]+'</div>'+
   '<div class="btiles" id="bt">'+Array.from(w).map((ch,k)=>'<button class="btn bt'+(VOWELS.indexOf(ch)>=0?' v':'')+'" data-a="btile" data-k="'+k+'" aria-label="'+ch+'">'+ch+'</button>').join('')+'</div>'+
   '<div class="bdots" id="bd">'+CVC.map((x,j)=>'<i class="'+(P.blended.indexOf(x[0])>=0?'on':'')+(j===B.i?' cur':'')+'"></i>').join('')+'</div>'+
   '<div class="bnav"><button class="btn ibtn" data-a="bprev" aria-label="Previous">'+I.back+'</button><button class="btn pill big" data-a="blendit">Blend it!</button><button class="btn ibtn" data-a="bnext" aria-label="Next">'+I.next+'</button></div></div></div>';
  say(['w_'+w]);
};
A.btile=t=>{
  const w=CVC[B.i][0];$('#bt').classList.remove('joined');SFX.pop();
  wob(t);say(['ls_'+w.charAt(+t.dataset.k)]);
};
A.blendit=()=>{
  const w=CVC[B.i][0];$('#bt').classList.add('joined');SFX.good();
  if(P.blended.indexOf(w)<0){P.blended.push(w);save();const d=$$('#bd i')[B.i];if(d)d.classList.add('on');}
  say(['w_'+w]);
};
A.bprev=()=>go('blend',{i:(B.i-1+CVC.length)%CVC.length});
A.bnext=()=>go('blend',{i:(B.i+1)%CVC.length});

let F=null;
const FIRSTS=Array.from(new Set(CVC.map(c=>c[0].charAt(0))));
R.first=()=>{
  F={stars:0,need:5,prev:''};
  app.innerHTML='<div class="wrap">'+top('First sound',{back:'phonics',right:speakBtn('replay')})+'<div id="sbar" class="sbar"></div><div id="q"></div></div>';
  F.qid=0;drawFStars();nextF();
};
function drawFStars(anim){
  $('#sbar').innerHTML=starRow(F.stars,F.need);
  if(anim){const on=$$('#sbar .st.on');if(on.length)on[on.length-1].classList.add('pulse');}
}
const fSpeech=()=>['w_'+F.word,'q_startsound'];
function nextF(){
  let c;do{c=pick(CVC);}while(c[0]===F.prev);
  F.prev=c[0];F.word=c[0];F.emo=c[1];F.first=c[0].charAt(0);F.wrong=0;F.locked=false;F.qid++;
  const pool=FIRSTS.filter(l=>l!==F.first);
  const opts=shuffle([F.first].concat(shuffle(pool).slice(0,2)));
  const cols=['sea','leaf','grape'];
  $('#q').innerHTML='<div class="qbox"><div class="fpic">'+F.emo+'</div><div class="fword">'+F.word+'</div><div class="ansrow">'+
    opts.map((l,i)=>'<button class="btn ans" data-a="fopt" data-l="'+l+'" style="--c:var(--'+cols[i]+');--shade:var(--'+cols[i]+'-d)">'+l+'</button>').join('')+
    '</div><div class="nextwrap" id="nw"></div></div>';
  say(fSpeech());
}
A.fopt=async t=>{
  if(F.locked)return;
  const l=t.dataset.l,run=S.run,qid=F.qid;
  if(l===F.first){
    F.locked=true;t.classList.add('right');SFX.good();
    const helped=F.wrong>=2;
    if(!helped){F.stars++;SFX.star();drawFStars(true);}
    const done=!helped&&F.stars>=F.need;
    if(!done)$('#nw').innerHTML='<button class="btn nextbtn" data-a="nextf" aria-label="Next">'+I.next+'</button>';
    await say(['ls_'+l,'w_'+F.word]);
    if(S.run!==run||F.qid!==qid)return;
    if(done){
      await wait(500);if(S.run!==run||F.qid!==qid)return;
      go('done',{title:'You found 5 sounds!',btns:[['Play again','go',{to:'first'}],['Home','go',{to:'home'}]],say:['f_done']});
    }
  }else{
    F.locked=true;t.classList.add('wrong');wob(t);SFX.oops();
    const r=$$('#q .ans').find(b=>b.dataset.l===F.first);if(r)r.classList.add('show');
    await say(['ls_'+F.first,'w_'+F.word]);
    if(S.run!==run||F.qid!==qid)return;
    await wait(900);if(S.run!==run||F.qid!==qid)return;
    nextF();
  }
};
A.nextf=()=>nextF();

/* ---------- grown-ups ---------- */
let holdT=null;
document.addEventListener('pointerdown',e=>{
  const h=e.target.closest('[data-hold]');if(!h)return;
  h.classList.add('holding');
  holdT=setTimeout(()=>{h.classList.remove('holding');openGrown();},1250);
});
['pointerup','pointercancel'].forEach(ev=>document.addEventListener(ev,()=>{
  clearTimeout(holdT);$$('.gu.holding').forEach(g=>g.classList.remove('holding'));
}));
function voiceStatus(){
  const all=Object.keys(LINES),have=all.filter(k=>CLIPS[k]).length;
  if(!have)return 'No recorded clips yet. The tablet\'s own voice is used.';
  return have+' of '+all.length+' lines use the recorded voice'+(window.__VOICE_NAME?' ('+window.__VOICE_NAME+')':'')+'.'+(have<all.length?' The rest use the tablet\'s own voice.':'');
}
function openGrown(){
  const en=enVoices();
  sheet('<div class="gp"><button class="btn xbtn" data-a="close" aria-label="Close">'+I.close+'</button><h2>For grown-ups</h2>'+
   (PROFILES.length?'<p class="small">Player: <b>'+esc(P.name)+'</b>. Each child has their own progress. Use "Change player" on the home screen to switch.</p>':'<label>Child\'s name<input id="gname" type="text" maxlength="20" value="'+esc(P.name)+'"></label>')+
   (en.length?'<label>Backup voice (for lines with no recorded clip)<select id="gvoice">'+en.map(v=>'<option value="'+esc(v.name)+'"'+(voiceObj&&v.name===voiceObj.name?' selected':'')+'>'+esc(v.name)+' ('+esc(v.lang)+')</option>').join('')+'</select></label>':'')+
   '<div class="grow"><button class="btn sbtn" data-a="gtest">Hear the voice</button></div>'+
   '<label class="chk"><input id="gvox" type="checkbox"'+(P.vox?' checked':'')+'> Voice on</label>'+
   '<label class="chk"><input id="gsfx" type="checkbox"'+(P.sfx?' checked':'')+'> Sound effects on</label>'+
   '<label class="chk"><input id="gunlock" type="checkbox"'+(P.unlockAll?' checked':'')+'> Open all levels</label>'+
   '<h3>Recorded voice</h3><p class="small" id="gpack">'+esc(voiceStatus())+'</p>'+
   '<label>Add or replace voice clips (mp3 files named like n_5.mp3)<input id="gfiles" type="file" accept="audio/*" multiple></label>'+
   '<div class="grow"><button class="btn sbtn" data-a="gclear">Remove added clips</button></div>'+
   '<h3>Extra content</h3><p class="small" id="gpk">'+(PACKS.length?PACKS.map(p=>esc(p.title||p.pack)).join(', ')+' added.':'No extra packs added yet.')+'</p>'+
   '<label>Add a content pack (.json file)<input id="gpackfile" type="file" accept=".json,application/json"></label>'+
   '<div class="grow">'+(PACKS.length?'<button class="btn sbtn" data-a="gpkclear">Remove added packs</button>':'')+'<button class="btn sbtn warn" id="greset" data-a="greset">Reset '+(PROFILES.length?esc(P.name)+'\'s ':'')+'progress</button></div>'+
   '<p class="small">'+esc(APP_TITLE)+' version '+esc(APP_VERSION)+'</p></div>');
}
document.addEventListener('change',async e=>{
  const t=e.target;
  if(t.id==='gname'){P.name=(t.value.trim()||NAME_DEFAULT).slice(0,20);save();}
  else if(t.id==='gvoice'){P.voice=t.value;save();voiceObj=pickVoice();say(['g_hi',nameP()]);}
  else if(t.id==='gvox'){P.vox=t.checked;save();}
  else if(t.id==='gsfx'){P.sfx=t.checked;save();}
  else if(t.id==='gunlock'){P.unlockAll=t.checked;save();}
  else if(t.id==='gfiles'){
    const st=$('#gpack');if(st)st.textContent='Loading...';
    const r=await loadFiles(t.files);
    if(st)st.textContent=r.ok+' clips added, '+r.skip+' skipped (file names did not match). '+voiceStatus();
  }
  else if(t.id==='gpackfile'){
    const st=$('#gpk'),f=t.files&&t.files[0];if(!f)return;
    try{
      const p=JSON.parse(await f.text());
      if(!p||typeof p.pack!=='string'||!/^[a-z0-9-]{1,40}$/.test(p.pack))throw new Error('This is not a Playroom content pack.');
      const n=applyPack(p);
      const keep={pack:p.pack,title:String(p.title||p.pack).slice(0,40),words:(p.words||[]).filter(okWord),cvc:(p.cvc||[]).filter(okCvc)};
      PACKS=PACKS.filter(x=>x.pack!==p.pack).concat([keep]);
      localStorage.setItem(PACKKEY,JSON.stringify(PACKS));
      let v=0;const fresh=buildLines();
      for(const k of Object.keys(p.voice||{})){
        const uri=p.voice[k];
        if(!(k in fresh)||typeof uri!=='string'||uri.indexOf('data:audio/')!==0)continue;
        try{await DB.put(k,uri);v++;}catch(e){}
      }
      if(st)st.textContent='Added "'+keep.title+'": '+n+' new items, '+v+' voice clips. Restarting...';
      setTimeout(()=>location.reload(),900);
    }catch(err){if(st)st.textContent='Could not add that file. '+(err&&err.message?err.message:'');}
  }
});
A.gtest=()=>say(['g_hi',nameP(),'g_play']);
A.gpkclear=()=>{try{localStorage.removeItem(PACKKEY);}catch(e){}location.reload();};
A.gclear=async()=>{
  Object.keys(CLIPS).forEach(k=>delete CLIPS[k]);Object.assign(CLIPS,BUNDLED);
  try{await DB.clear();}catch(e){}
  const st=$('#gpack');if(st)st.textContent=voiceStatus();
};
A.greset=t=>{
  if(t.dataset.arm!=='1'){t.dataset.arm='1';t.textContent='Tap again to reset';setTimeout(()=>{if(t){t.dataset.arm='';t.textContent='Reset progress';}},4000);return;}
  const keep={name:P.name,voice:P.voice,sfx:P.sfx,vox:P.vox};
  P=Object.assign(clone(DEFAULTS),keep);save();go(PROFILES.length?'home':'splash');
};

/* ---------- voice pack storage ---------- */
const DB={
  _p:null,
  open(){
    if(!this._p)this._p=new Promise((res,rej)=>{
      if(!window.indexedDB)return rej(new Error('no idb'));
      const r=indexedDB.open('charlie-voice',1);
      r.onupgradeneeded=()=>r.result.createObjectStore('clips');
      r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error);
    });
    return this._p;
  },
  async all(){
    const db=await this.open();
    return new Promise((res,rej)=>{
      const out={};const rq=db.transaction('clips','readonly').objectStore('clips').openCursor();
      rq.onsuccess=()=>{const c=rq.result;if(c){out[c.key]=c.value;c.continue();}else res(out);};
      rq.onerror=()=>rej(rq.error);
    });
  },
  async put(k,v){
    const db=await this.open();
    return new Promise((res,rej)=>{const tx=db.transaction('clips','readwrite');tx.objectStore('clips').put(v,k);tx.oncomplete=res;tx.onerror=()=>rej(tx.error);});
  },
  async clear(){
    const db=await this.open();
    return new Promise((res,rej)=>{const tx=db.transaction('clips','readwrite');tx.objectStore('clips').clear();tx.oncomplete=res;tx.onerror=()=>rej(tx.error);});
  }
};
async function loadFiles(files){
  let ok=0,skip=0;
  for(const f of Array.from(files||[])){
    const key=f.name.replace(/\.[^.]+$/,'').toLowerCase();
    if(!(key in LINES)){skip++;continue;}
    const uri=await new Promise((res,rej)=>{const r=new FileReader();r.onload=()=>res(r.result);r.onerror=()=>rej(r.error);r.readAsDataURL(f);});
    CLIPS[key]=uri;
    try{await DB.put(key,uri);}catch(e){}
    ok++;
  }
  return {ok:ok,skip:skip};
}
DB.all().then(o=>{Object.keys(o).forEach(k=>{CLIPS[k]=o[k];});}).catch(()=>{});

window.__back=()=>{
  if(layer.innerHTML){closeSheet();stopVoice();return true;}
  const b=$('.top [data-a="go"]');if(b){b.click();return true;}
  if(S.screen==='done'){go('home');return true;}
  return false;
};
document.addEventListener('visibilitychange',()=>{if(document.hidden)stopVoice();});

/* ---------- modules (mod-*.js) ---------- */
const api={$:$,$$:$$,app:app,layer:layer,wait:wait,rand:rand,pick:pick,shuffle:shuffle,esc:esc,say:say,stopVoice:stopVoice,nameP:nameP,SFX:SFX,confetti:confetti,wob:wob,I:I,
  top:top,speakBtn:speakBtn,starRow:starRow,go:go,R:R,A:A,S:S,save:save,sheet:sheet,closeSheet:closeSheet,markTile:markTile,praise:praise,
  LINES:LINES,CLIPS:CLIPS,VOWELS:VOWELS,REDUCED:REDUCED,menus:MENUS,rowHTML:rowHTML,menuScreen:menuScreen,replay:{},
  get P(){return P;},level2Done:()=>!!P.done[2]};
window.__api=api;
document.title=APP_TITLE;
(window.PLAYROOM_MODS||[]).forEach(f=>f(api));
R.splash();
})();
