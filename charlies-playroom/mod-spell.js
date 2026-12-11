/* mod-spell: Word builder (3, 4 and 5+ letter words), My name, and finger tracing of letters and numbers. */
window.PLAYROOM_MODS.push(function(api){
'use strict';
const {$,$$,app,rand,pick,shuffle,esc,say,SFX,wob,I,top,speakBtn,go,R,A,S,save,confetti,VOWELS}=api;
const PIC=picMap();
const plain=Object.keys(PIC).filter(w=>/^[a-z]+$/.test(w));
const POOLS={3:plain.filter(w=>w.length===3),4:plain.filter(w=>w.length===4),5:plain.filter(w=>w.length>=5&&w.length<=8)};
const LVNAME={3:'3 letter words',4:'4 letter words',5:'Long words'};
const ABC='abcdefghijklmnopqrstuvwxyz';
const list=k=>{const P=api.P;if(!Array.isArray(P[k]))P[k]=[];return P[k];};

const nSpelled=()=>{const n=list('spelled').length;return n+(n===1?' word':' words')+' spelled';};
const nameLetters=()=>Array.from(api.P.name).filter(c=>/[a-z]/i.test(c));
/* ---------- word builder ---------- */
let W=null;
function setWord(){
  if(W.name){const nm=nameLetters();W.word=nm.join('');W.letters=nm;W.emo='';}
  else{let w;do{w=pick(POOLS[W.lv]);}while(w===W.word&&POOLS[W.lv].length>1);W.word=w;W.letters=Array.from(w);W.emo=PIC[w];}
  W.at=0;W.done=false;
  const used=W.word.toLowerCase(),extra=shuffle(Array.from(ABC).filter(c=>used.indexOf(c)<0)).slice(0,2);
  W.tiles=shuffle(W.letters.concat(extra));
}
const wSpeech=()=>W.name?['q_myname',api.nameP()]:['q_spell','w_'+W.word];
api.replay.build=()=>say(wSpeech());
R.build=p=>{
  if(p&&(p.lv||p.name))W={lv:+p.lv||0,name:!!p.name,word:''};
  if(!W){go('spell');return;}
  setWord();
  const long=W.letters.length>6?' long':'';
  app.innerHTML='<div class="wrap">'+top(W.name?'My name':LVNAME[W.lv],{back:'spell',right:speakBtn('replay')})+'<div class="bl sp">'+
    (W.name?'':'<button class="bpic" data-a="replay" aria-label="Hear the word">'+W.emo+'</button>')+
    '<div class="slots'+long+'" id="slots" data-w="'+esc(W.word)+'">'+W.letters.map(()=>'<span class="slot"></span>').join('')+'</div>'+
    '<div class="ltiles'+long+'" id="ltiles">'+W.tiles.map((c,i)=>'<button class="btn bt'+(VOWELS.indexOf(c.toLowerCase())>=0?' v':'')+'" data-a="sptile" data-c="'+esc(c)+'">'+esc(c)+'</button>').join('')+'</div>'+
    '<div class="nextwrap" id="nw"></div><p class="claps" id="spcount">'+(W.name?'':nSpelled())+'</p></div></div>';
  say(wSpeech());
};
A.sptile=async t=>{
  if(!W||W.done)return;
  const c=t.dataset.c,need=W.letters[W.at],lc=c.toLowerCase(),run=S.run;
  if(c!==need){wob(t);SFX.oops();return;}
  const slot=$$('#slots .slot')[W.at];slot.textContent=c;slot.classList.add('on');
  t.disabled=true;t.classList.add('used');W.at++;SFX.pop();
  const key=ABC.indexOf(lc)>=0?[(W.name?'ln_':'ls_')+lc]:[];
  if(W.at<W.letters.length){say(key);return;}
  W.done=true;
  if(!W.name){const L=list('spelled');if(L.indexOf(W.word)<0){L.push(W.word);save();}const n=$('#spcount');if(n)n.textContent=nSpelled();}
  $('#slots').classList.add('joined');
  $('#nw').innerHTML=W.name?'<button class="btn pill big" data-a="go" data-to="spell">Done</button>':'<button class="btn nextbtn" data-a="spnext" aria-label="Next word">'+I.next+'</button>';
  await say(key);if(S.run!==run)return;
  SFX.good();confetti(W.name?60:24);
  say(W.name?[api.nameP(),'f_spelled']:['w_'+W.word,'f_spelled']);
};
A.spnext=()=>{if(W&&!W.name)go('build');};
A.build=t=>go('build',{lv:t.dataset.lv,name:t.dataset.name});

/* ---------- tracing ---------- */
const SETS={l:Array.from(ABC),n:Array.from('0123456789')};
const NUMK=n=>'n_'+n;
let T=null;
const glyph=()=>T.set==='l'?(T.up?SETS.l[T.i].toUpperCase():SETS.l[T.i]):SETS.n[T.i];
const gid=()=>T.set+'_'+glyph();
const gKey=()=>T.set==='l'?'ln_'+SETS.l[T.i]:NUMK(SETS.n[T.i]);
const SZ=300;
api.replay.trace=()=>say(['q_trace',gKey()]);
R.trace=p=>{
  if(p&&p.set)T={set:p.set,i:0,up:false,first:true};
  if(!T){go('spell');return;}
  const tr=list('traced');
  app.innerHTML='<div class="wrap">'+top(T.set==='l'?'Trace letters':'Trace numbers',{back:'spell',right:speakBtn('replay')})+'<div class="bl tr">'+
    '<div class="trbox" id="trbox"><canvas id="trg" width="'+SZ+'" height="'+SZ+'"></canvas><canvas id="trp" width="'+SZ+'" height="'+SZ+'"></canvas></div>'+
    '<div class="bnav"><button class="btn ibtn" data-a="trprev" aria-label="Previous">'+I.back+'</button>'+
    '<button class="btn pill" data-a="trclear">Clear</button>'+(T.set==='l'?'<button class="btn pill alt" data-a="trcase">'+(T.up?'a':'A')+'</button>':'')+
    '<button class="btn ibtn" data-a="trnext" aria-label="Next" style="--c:var(--sun);--shade:var(--sun-d);color:#1F2A44">'+I.next+'</button></div>'+
    '<div class="bdots">'+SETS[T.set].map((c,i)=>'<i class="'+(tr.indexOf(T.set+'_'+c)>=0?'on':'')+(i===T.i?' cur':'')+'"></i>').join('')+'</div></div></div>';
  setupTrace();
  say(T.first?['q_trace',gKey()]:[gKey()]);T.first=false;
};
// The zone around the glyph where ink is fine: the glyph grown by NEAR px each way (pen is 34 px wide).
const NEAR=26;
function near(mask){
  const a=new Uint8Array(SZ*SZ),b=new Uint8Array(SZ*SZ);
  for(let y=0;y<SZ;y++){let last=-1e9;const r=y*SZ;
    for(let x=0;x<SZ;x++){if(mask[r+x])last=x;if(x-last<=NEAR)a[r+x]=1;}
    last=1e9;for(let x=SZ-1;x>=0;x--){if(mask[r+x])last=x;if(last-x<=NEAR)a[r+x]=1;}}
  for(let x=0;x<SZ;x++){let last=-1e9;
    for(let y=0;y<SZ;y++){if(a[y*SZ+x])last=y;if(y-last<=NEAR)b[y*SZ+x]=1;}
    last=1e9;for(let y=SZ-1;y>=0;y--){if(a[y*SZ+x])last=y;if(last-y<=NEAR)b[y*SZ+x]=1;}}
  return b;
}
function setupTrace(){
  const g=$('#trg'),p=$('#trp'),gc=g.getContext('2d'),pc=p.getContext('2d'),ch=glyph();
  const draw=()=>{
    gc.clearRect(0,0,SZ,SZ);
    gc.font='700 '+(T.up||T.set==='n'?230:250)+'px Andika, sans-serif';gc.textBaseline='alphabetic';
    const m=gc.measureText(ch),w=m.actualBoundingBoxLeft+m.actualBoundingBoxRight,h=m.actualBoundingBoxAscent+m.actualBoundingBoxDescent;
    gc.fillStyle='#000';gc.fillText(ch,(SZ-w)/2+m.actualBoundingBoxLeft,(SZ-h)/2+m.actualBoundingBoxAscent);
    const d=gc.getImageData(0,0,SZ,SZ).data;T.mask=new Uint8Array(SZ*SZ);T.total=0;
    for(let i=0;i<SZ*SZ;i++)if(d[i*4+3]>120){T.mask[i]=1;T.total++;}
    T.near=near(T.mask);
    gc.clearRect(0,0,SZ,SZ);gc.fillStyle='#B4D0EA';gc.fillText(ch,(SZ-w)/2+m.actualBoundingBoxLeft,(SZ-h)/2+m.actualBoundingBoxAscent);
  };
  draw();
  if(document.fonts&&document.fonts.load)document.fonts.load('700 250px Andika').then(()=>{if($('#trg')===g&&!T.ok)draw();}).catch(()=>{});
  T.ok=false;let down=false,lx=0,ly=0;
  pc.lineCap='round';pc.lineJoin='round';pc.lineWidth=34;pc.strokeStyle='#D93A7A';
  const pos=e=>{const r=p.getBoundingClientRect();return [(e.clientX-r.left)*SZ/r.width,(e.clientY-r.top)*SZ/r.height];};
  p.onpointerdown=e=>{e.preventDefault();down=true;try{p.setPointerCapture(e.pointerId);}catch(x){}const q=pos(e);lx=q[0];ly=q[1];pc.beginPath();pc.moveTo(lx,ly);pc.lineTo(lx+.1,ly+.1);pc.stroke();};
  p.onpointermove=e=>{if(!down)return;e.preventDefault();const q=pos(e);pc.beginPath();pc.moveTo(lx,ly);pc.lineTo(q[0],q[1]);pc.stroke();lx=q[0];ly=q[1];};
  p.onpointerup=p.onpointercancel=()=>{if(!down)return;down=false;check();};
  function check(){
    if(T.ok||!T.total)return;
    const d=pc.getImageData(0,0,SZ,SZ).data;let hit=0,ink=0,out=0;
    for(let i=0;i<SZ*SZ;i++)if(d[i*4+3]>60){ink++;if(T.mask[i])hit++;if(!T.near[i])out++;}
    T.cover=hit/T.total;T.out=ink?out/ink:0;
    // Scribbling all over the box: much of the ink is well away from the glyph. Wobble, say try again, wipe.
    if(out>1500&&T.out>0.3){
      $('#trbox').classList.remove('ok');wob($('#trbox'));SFX.oops();say(['f_tryagain']);
      setTimeout(()=>{if($('#trp')===p&&!T.ok)pc.clearRect(0,0,SZ,SZ);},450);
      return;
    }
    if(T.cover>=0.5){
      T.ok=true;const L=list('traced');if(L.indexOf(gid())<0){L.push(gid());save();}
      $('#trbox').classList.add('ok');const dot=$$('.tr .bdots i')[T.i];if(dot)dot.classList.add('on');
      SFX.star();confetti(24);say(['f_traced']);
    }
  }
  T.clear=()=>{pc.clearRect(0,0,SZ,SZ);T.ok=false;$('#trbox').classList.remove('ok');};
}
A.trclear=()=>{if(T&&T.clear){T.clear();SFX.tap();}};
A.trcase=()=>{T.up=!T.up;go('trace');};
A.trnext=()=>{T.i=(T.i+1)%SETS[T.set].length;go('trace');};
A.trprev=()=>{T.i=(T.i-1+SETS[T.set].length)%SETS[T.set].length;go('trace');};
A.trace=t=>go('trace',{set:t.dataset.set});

/* ---------- menu ---------- */
const blks=s=>Array.from(s).map((c,i)=>'<i class="blk" style="--rot:'+[-5,4,-3,5][i%4]+'deg">'+c+'</i>').join('');
R.spell=()=>{
  const tr=list('traced');
  api.menuScreen('Spelling',[
    {a:'build',attrs:{lv:3},art:blks('cat'),title:'3 letter words',sub:'Tap the letters to build the word',col:'teal'},
    {a:'build',attrs:{lv:4},art:blks('frog'),artc:'sm4',title:'4 letter words',sub:nSpelled()+' so far',col:'sea'},
    {a:'build',attrs:{lv:5},art:blks('tiger'),artc:'sm',title:'Long words',sub:'5 letters and more',col:'grape'},
    nameLetters().length<3?null:{a:'build',attrs:{name:1},art:'✏️',artc:'emo',title:'My name',sub:'Spell '+esc(api.P.name),col:'rose'},
    {a:'trace',attrs:{set:'l'},art:blks('a'),title:'Trace letters',sub:tr.filter(x=>x.charAt(0)==='l').length+' traced',col:'tang'},
    {a:'trace',attrs:{set:'n'},art:blks('3'),title:'Trace numbers',sub:tr.filter(x=>x.charAt(0)==='n').length+' of 10 traced',col:'leaf'}
  ].filter(Boolean));
};
});
