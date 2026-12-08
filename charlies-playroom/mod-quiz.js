/* mod-quiz: the shared question game (used by maths, reading and explore) and the maths levels 3 to 7,
   telling the time, money, and the hundred chart.

   A game is added with  api.quiz.register(id, {title, back, need, gate, gateMsg, gen, onDone})
   gen(stars, need) returns one question:
     key    text that identifies the question (so the same one is not asked twice in a row)
     speak  line keys said when the question appears, and when the speaker button is tapped
     intro  optional: said when the question appears INSTEAD of speak ([] = stay quiet)
     vis    html shown above the question (pictures, clock, dots)
     ask    html of the question line; put <span class="qm" id="qm">?</span> where the answer pops in
     opts   [{h: html, v: value}]   ans: the right value   say: line keys said after the right answer
            (a wrong answer shows the right one, says the same lines, then asks a new question)
     sty    'num' big number buttons, 'pic' picture buttons, 'word' word buttons */
window.PLAYROOM_MODS.push(function(api){
'use strict';
const {$,$$,app,rand,pick,shuffle,esc,say,SFX,wob,I,top,speakBtn,starRow,go,R,A,S,save,praise,wait}=api;
const DEFS={};
let Q=null;
const prog=id=>{const P=api.P;if(!P.q||typeof P.q!=='object')P.q={};if(!P.q[id])P.q[id]={stars:0,done:false};return P.q[id];};
const isDone=id=>!!(api.P.q&&api.P.q[id]&&api.P.q[id].done);
const isOpen=id=>{const d=DEFS[id];return !d||!d.gate||api.P.unlockAll||d.gate();};
function register(id,def){def.id=id;def.need=def.need||8;DEFS[id]=def;}
function start(id){
  const d=DEFS[id];if(!d)return;
  const pr=prog(id);
  Q={id:id,def:d,need:d.need,stars:pr.done?0:Math.min(pr.stars||0,d.need-1),replay:!!pr.done,recent:[],qid:0,q:null};
  go('quiz');
}
A.quiz=t=>{
  const id=t.dataset.id;
  if(!isOpen(id)){wob(t);SFX.oops();say(['f_locked']);return;}
  start(id);
};
R.quiz=()=>{
  if(!Q){go('home');return;}
  app.innerHTML='<div class="wrap">'+top(esc(Q.def.title),{back:Q.def.back||'home',right:speakBtn('replay')})+'<div id="sbar" class="sbar"></div><div id="q"></div></div>';
  drawStars();nextQ();
};
api.replay.quiz=()=>{if(Q&&Q.q)say(Q.q.speak);};
function drawStars(anim){
  const b=$('#sbar');if(!b)return;
  b.innerHTML=starRow(Q.stars,Q.need);
  if(anim){const on=$$('#sbar .st.on');if(on.length)on[on.length-1].classList.add('pulse');}
}
const COLS3=['sea','leaf','grape','rose'];
function optHTML(q){
  return q.opts.map((o,i)=>{
    const st=' style="--c:var(--'+COLS3[i%4]+');--shade:var(--'+COLS3[i%4]+'-d)"';
    if(q.sty==='num')return '<button class="btn ans'+(String(o.h).length>2?' sm':'')+'" data-a="qopt" data-i="'+i+'"'+st+'>'+o.h+'</button>';
    return '<button class="btn opt'+(q.sty==='pic'?' pic':'')+'" data-a="qopt" data-i="'+i+'"'+st+'>'+o.h+'</button>';
  }).join('');
}
function nextQ(){
  let q,g=0;
  do{q=Q.def.gen(Q.stars,Q.need);g++;}while(Q.recent.indexOf(q.key)>=0&&g<12);
  Q.recent.push(q.key);if(Q.recent.length>4)Q.recent.shift();
  Q.q=q;Q.wrong=0;Q.locked=false;Q.qid++;
  $('#q').innerHTML='<div class="qbox">'+(q.vis?'<div class="qvis">'+q.vis+'</div>':'')+(q.ask?'<div class="sum qask">'+q.ask+'</div>':'')+
    '<div class="'+(q.sty==='num'?'ansrow':'optrow')+'">'+optHTML(q)+'</div><div class="nextwrap" id="nw"></div></div>';
  say(q.intro||q.speak);
}
A.qopt=async t=>{
  if(!Q||Q.locked)return;
  const q=Q.q,o=q.opts[+t.dataset.i],run=S.run,qid=Q.qid;
  if(o.v!==q.ans){
    /* wrong: show and say the right answer, then give a new example (no star) */
    Q.locked=true;t.classList.add('wrong');wob(t);SFX.oops();
    const r=$$('#q [data-a="qopt"]').find(b=>q.opts[+b.dataset.i].v===q.ans);
    if(r){r.classList.add('show');const m=$('#qm');if(m){m.textContent=q.fill!==undefined?q.fill:q.opts[+r.dataset.i].h;m.classList.add('pop');}}
    const tell=(q.say||[]).filter(k=>k!=='f_yes');
    await say(tell.length?tell:(Q.def.retry||['f_tryagain']));
    if(S.run!==run||Q.qid!==qid)return;
    await wait(900);if(S.run!==run||Q.qid!==qid)return;
    nextQ();return;
  }
  Q.locked=true;t.classList.remove('hint');t.classList.add('right');SFX.good();
  const qm=$('#qm');if(qm){qm.textContent=q.fill!==undefined?q.fill:o.h;qm.classList.add('pop');}
  const helped=false;
  if(!helped){Q.stars++;if(!Q.replay){prog(Q.id).stars=Q.stars;save();}drawStars(true);SFX.star();}
  const done=!helped&&Q.stars>=Q.need;
  if(!done)$('#nw').innerHTML='<button class="btn nextbtn" data-a="qnext" aria-label="Next">'+I.next+'</button>';
  await say(q.say&&q.say.length?q.say:(Q.def.yes||['f_yes']));
  if(S.run!==run||Q.qid!==qid)return;
  if(done){await wait(450);if(S.run!==run||Q.qid!==qid)return;finish();}
  else if(!helped)say([Q.def.praise?pick(Q.def.praise):praise()]);
};
A.qnext=()=>{if(Q&&S.screen==='quiz')nextQ();};
function finish(){
  const d=Q.def,pr=prog(Q.id),first=!pr.done;
  pr.done=true;pr.stars=0;save();
  let extra=null;
  if(d.onDone)extra=d.onDone(first);
  const back=d.back||'home';
  go('done',{title:esc(d.doneTitle||d.title)+'!',sub:(extra&&extra.sub)||'',
    btns:(extra&&extra.btns)||[[d.againLabel||'Play again','quiz',{id:Q.id}],[d.backLabel||'Back','go',{to:back}]],
    say:(extra&&extra.say)||d.doneSay||(first&&d.unlocks?['f_done','f_unlocked']:['f_done'])});
}
api.quiz={register:register,start:start,defs:DEFS,cur:()=>Q,isDone:isDone,isOpen:isOpen,
  stars:id=>{const d=DEFS[id],p=api.P.q&&api.P.q[id];return starRow(p?(p.done?d.need:p.stars||0):0,d.need);}};
/* a menu row for a game */
api.quizRow=(id,o)=>Object.assign({a:'quiz',attrs:{id:id},sub:()=>api.quiz.stars(id),locked:()=>!isOpen(id),lockmsg:DEFS[id].gateMsg||'Finish the one before to open'},o);

/* ================= maths ================= */
const n_=v=>'n_'+v;
const qm='<span class="qm" id="qm">?</span>';
/* three number answers: the right one and two believable wrong ones */
function near(ans,lo,hi,extra){
  const c=[ans-1,ans+1,ans-2,ans+2,ans+10,ans-10].concat(extra||[]).filter(v=>v>=lo&&v<=hi&&v!==ans);
  const u=shuffle(Array.from(new Set(c))).slice(0,2);let g=0;
  while(u.length<2&&g++<200){const v=rand(lo,hi);if(v!==ans&&u.indexOf(v)<0)u.push(v);}
  return shuffle([ans].concat(u)).map(v=>({h:String(v),v:v}));
}
const dots=(n,cls)=>'<span class="dots '+(cls||'')+'">'+Array.from({length:n},(_,i)=>'<i'+(i%5===4?' class="f"':'')+'></i>').join('')+'</span>';
const frame=(a)=>'<span class="tenf">'+Array.from({length:10},(_,i)=>'<i'+(i<a?' class="on"':'')+'></i>').join('')+'</span>';
const grid=(r,c)=>'<span class="arr" style="--cols:'+c+'">'+Array.from({length:r*c},()=>'<i></i>').join('')+'</span>';
const seqHTML=(arr)=>'<span class="seq">'+arr.map(v=>v===null?qm:'<b>'+v+'</b>').join('')+'</span>';
const G={
  add(max,minAns){const ans=rand(minAns||4,max),a=rand(1,ans-1),b=ans-a;
    return {key:'add'+a+'_'+b,speak:['q_whatis',n_(a),'q_plus',n_(b)],vis:max<=20?dots(a,'c1')+'<span class="op">+</span>'+dots(b,'c2'):'',
      ask:a+' + '+b+' = '+qm,opts:near(ans,0,Math.max(max,20)),ans:ans,say:[n_(a),'q_plus',n_(b),'q_makes',n_(ans)],sty:'num'};},
  sub(max,minA){const a=rand(minA||4,max),b=rand(1,a-1),ans=a-b;
    return {key:'sub'+a+'_'+b,speak:['q_whatis',n_(a),'q_takeaway',n_(b)],vis:max<=20?'<span class="dots c1">'+Array.from({length:a},(_,i)=>'<i class="'+(i>=ans?'x':'')+(i%5===4?' f':'')+'"></i>').join('')+'</span>':'',
      ask:a+' − '+b+' = '+qm,opts:near(ans,0,Math.max(max,20)),ans:ans,say:[n_(a),'q_takeaway',n_(b),'q_leaves',n_(ans)],sty:'num'};},
  bond(t){const a=rand(1,t-1),ans=t-a;
    return {key:'bond'+t+'_'+a,speak:['q_whatgoes',n_(a),'q_tomake',n_(t)],vis:t===10?frame(a):'',
      ask:a+' + '+qm+' = '+t,opts:near(ans,0,t),ans:ans,say:[n_(a),'q_plus',n_(ans),'q_makes',n_(t)],sty:'num'};},
  big(hi,small){let a=rand(1,hi),b,c;do{b=rand(1,hi);}while(b===a);do{c=rand(1,hi);}while(c===a||c===b);
    const o=[a,b,c],ans=small?Math.min(a,b,c):Math.max(a,b,c);
    return {key:(small?'sm':'bg')+o.join('_'),speak:[small?'q_smaller':'q_bigger'],vis:'',ask:small?'Which is smaller?':'Which is bigger?',
      opts:o.map(v=>({h:String(v),v:v})),ans:ans,say:[n_(ans)],sty:'num'};},
  after(hi){const n=rand(1,hi-1),ans=n+1;
    return {key:'af'+n,speak:['q_after',n_(n)],vis:'',ask:seqHTML([n,null]),opts:near(ans,1,hi),ans:ans,say:[n_(ans)],sty:'num'};},
  before(hi){const n=rand(2,hi),ans=n-1;
    return {key:'bf'+n,speak:['q_before',n_(n)],vis:'',ask:seqHTML([null,n]),opts:near(ans,1,hi),ans:ans,say:[n_(ans)],sty:'num'};},
  missing(hi){const st=rand(1,hi-3),k=rand(1,3),arr=[0,1,2,3].map(i=>st+i),ans=arr[k];arr[k]=null;
    return {key:'ms'+st+'_'+k,speak:['q_missing'],vis:'',ask:seqHTML(arr),opts:near(ans,1,hi,[st+4,st-1]),ans:ans,say:[n_(ans)],sty:'num'};},
  skip(s){const k=rand(s===10?0:1,Math.floor(100/s)-3),ans=s*(k+3);
    return {key:'sk'+s+'_'+k,speak:['q_countby',n_(s),'q_next'],vis:'',ask:seqHTML([s*k,s*(k+1),s*(k+2),null]),
      opts:near(ans,1,100,[ans+s,ans+s-1]),ans:ans,say:[n_(ans)],sty:'num'};},
  dbl(max){const n=rand(1,max),ans=2*n;
    return {key:'db'+n,speak:['q_whatis','q_double',n_(n)],vis:n<=10?dots(n,'c1')+dots(n,'c2'):'',ask:'double '+n+' = '+qm,
      opts:near(ans,1,100,[n,n+2]),ans:ans,say:['q_double',n_(n),'q_is',n_(ans)],sty:'num'};},
  half(max){const ans=rand(1,max),n=2*ans;
    return {key:'hf'+n,speak:['q_whatis','q_halfof',n_(n)],vis:n<=20?dots(ans,'c1')+dots(ans,'c2'):'',ask:'half of '+n+' = '+qm,
      opts:near(ans,1,100,[n,ans+2]),ans:ans,say:['q_halfof',n_(n),'q_is',n_(ans)],sty:'num'};},
  times(t){const m=rand(1,10),sw=rand(0,1),a=sw?m:t,b=sw?t:m,ans=a*b;
    return {key:'tm'+t+'_'+m,speak:['q_whatis',n_(a),'q_times',n_(b)],vis:ans<=40?grid(a,b):'',ask:a+' × '+b+' = '+qm,
      opts:near(ans,0,100,[ans+t,ans-t]),ans:ans,say:[n_(a),'q_times',n_(b),'q_makes',n_(ans)],sty:'num'};},
  share(d){const ans=rand(1,10),n=d*ans;
    return {key:'sh'+d+'_'+ans,speak:['q_whatis',n_(n),'q_divby',n_(d)],vis:n<=40?grid(d,ans):'',ask:n+' ÷ '+d+' = '+qm,
      opts:near(ans,1,20),ans:ans,say:[n_(n),'q_divby',n_(d),'q_is',n_(ans)],sty:'num'};},
  add2(){const a=rand(10,80),b=rand(10,99-a),ans=a+b;
    return {key:'a2'+a+'_'+b,speak:['q_whatis',n_(a),'q_plus',n_(b)],vis:'',ask:a+' + '+b+' = '+qm,opts:near(ans,1,100),ans:ans,say:[n_(a),'q_plus',n_(b),'q_makes',n_(ans)],sty:'num'};},
  sub2(){const a=rand(21,99),b=rand(10,a-1),ans=a-b;
    return {key:'s2'+a+'_'+b,speak:['q_whatis',n_(a),'q_takeaway',n_(b)],vis:'',ask:a+' − '+b+' = '+qm,opts:near(ans,0,100),ans:ans,say:[n_(a),'q_takeaway',n_(b),'q_leaves',n_(ans)],sty:'num'};}
};
const at=(seq,stars)=>seq[Math.min(stars,seq.length-1)];
const TABLES=[2,5,10,3,4];
register('m3',{title:'Numbers to 20',doneTitle:'Numbers to 20',back:'numbers',need:8,unlocks:true,gate:()=>api.level2Done(),gateMsg:'Finish 1 to 10 to open',
  gen:s=>{const t=at(['add','sub','bond','add','sub','bond','add','sub'],s);return t==='add'?G.add(20,6):t==='sub'?G.sub(20,6):G.bond(10);}});
register('m4',{title:'Numbers to 100',back:'numbers',need:8,unlocks:true,gate:()=>isDone('m3'),gateMsg:'Finish Numbers to 20 to open',
  gen:s=>{const t=at(['big','after','small','before','missing','big','missing','after'],s),hi=s<2?50:100;
    return t==='big'?G.big(hi):t==='small'?G.big(hi,true):t==='after'?G.after(hi):t==='before'?G.before(hi):G.missing(hi);}});
register('m5',{title:'Skip counting and doubles',back:'numbers',need:8,unlocks:true,gate:()=>isDone('m4'),gateMsg:'Finish Numbers to 100 to open',
  gen:s=>{const t=at(['s10','s2','dbl','s5','half','dbl','s2','half'],s);
    return t==='dbl'?G.dbl(s<4?5:12):t==='half'?G.half(s<5?5:12):G.skip(+t.slice(1));}});
register('m6',{title:'Times tables and sharing',back:'numbers',need:10,unlocks:true,gate:()=>isDone('m5'),gateMsg:'Finish Skip counting to open',
  gen:s=>{const t=at(['t2','t10','t5','d2','t3','d5','t4','d10','tx','dx'],s);
    const tb=t.charAt(1)==='x'?pick(TABLES):+t.slice(1);return t.charAt(0)==='t'?G.times(tb):G.share(tb);}});
register('m7',{title:'Big sums',back:'numbers',need:10,gate:()=>isDone('m6'),gateMsg:'Finish Times tables to open',
  gen:s=>{const t=at(['add2','bond','sub2','add2','bond','sub2','times','add2','share','sub2'],s);
    return t==='add2'?G.add2():t==='sub2'?G.sub2():t==='bond'?G.bond(20):t==='times'?G.times(pick(TABLES)):G.share(pick(TABLES));}});

/* ---------- telling the time ---------- */
function clockSVG(h,m){
  const ha=((h%12)+m/60)*30,ma=m*6;
  const hand=(a,len,w,col)=>{const r=(a-90)*Math.PI/180;return '<line x1="100" y1="100" x2="'+(100+len*Math.cos(r)).toFixed(1)+'" y2="'+(100+len*Math.sin(r)).toFixed(1)+'" stroke="'+col+'" stroke-width="'+w+'" stroke-linecap="round"/>';};
  let nums='';
  for(let i=1;i<=12;i++){const r=(i*30-90)*Math.PI/180;nums+='<text x="'+(100+72*Math.cos(r)).toFixed(1)+'" y="'+(100+72*Math.sin(r)+7).toFixed(1)+'" text-anchor="middle" font-size="20" font-weight="700" fill="#1F2A44">'+i+'</text>';}
  return '<svg class="clock" viewBox="0 0 200 200" role="img" aria-label="clock"><circle cx="100" cy="100" r="94" fill="#fff" stroke="#2569D9" stroke-width="8"/>'+nums+
    hand(ha,46,9,'#1F2A44')+hand(ma,66,6,'#D93A7A')+'<circle cx="100" cy="100" r="7" fill="#1F2A44"/></svg>';
}
/* kind: oc o'clock, hp half past, qp quarter past, qt quarter to. h is the hour that is spoken. */
const TLAB={oc:h=>h+" o'clock",hp:h=>'half past '+h,qp:h=>'quarter past '+h,qt:h=>'quarter to '+h};
const tSay=(k,h)=>k==='oc'?['q_itis',n_(h),'t_oc']:['q_itis','t_'+k,n_(h)];
function timeQ(kinds){
  const k=pick(kinds),h=rand(1,12);
  const hh=k==='qt'?(h===1?12:h-1):h,mm={oc:0,hp:30,qp:15,qt:45}[k];
  const all=[];['oc','hp','qp','qt'].forEach(kk=>{for(let x=1;x<=12;x++)all.push([kk,x]);});
  const wrong=shuffle(all.filter(o=>!(o[0]===k&&o[1]===h)&&(o[1]===h||o[0]===k)&&(kinds.length>1?kinds.indexOf(o[0])>=0||o[1]===h:true))).slice(0,2);
  const opts=shuffle([[k,h]].concat(wrong)).map(o=>({h:TLAB[o[0]](o[1]),v:o[0]+o[1]}));
  return {key:'t'+k+h,speak:['q_whattime'],vis:clockSVG(hh,mm),ask:'',opts:opts,ans:k+h,say:tSay(k,h),sty:'word'};
}
register('time',{title:'Telling the time',back:'numbers',need:8,gate:()=>isDone('m3'),gateMsg:'Finish Numbers to 20 to open',
  gen:s=>timeQ(at([['oc'],['oc'],['hp'],['oc','hp'],['qp'],['qt'],['qp','qt'],['oc','hp','qp','qt']],s))});

/* ---------- money: South African coins and notes (values in cents) ---------- */
const COINS=[10,20,50,100,200,500],NOTES=[1000,2000,5000,10000];
const mLabel=t=>{const r=Math.floor(t/100),c=t%100;return r&&c?'R'+r+'.'+(c<10?'0':'')+c:r?'R'+r:c+'c';};
const mSay=t=>{const r=Math.floor(t/100),c=t%100;return (r?[n_(r),'m_rand']:[]).concat(c?[n_(c),'m_cents']:[]);};
const coinHTML=v=>v>=1000?'<span class="note n'+(v/100)+'">R'+(v/100)+'</span>':'<span class="coin '+(v<100?'cu':v===500?'bi':'ag')+'">'+(v<100?v+'c':'R'+(v/100))+'</span>';
function moneyQ(stage){
  let items;
  if(stage===0)items=[pick(COINS.concat(NOTES))];
  else if(stage===1){items=Array.from({length:rand(2,3)},()=>pick([100,200,500]));}
  else if(stage===2){do{items=Array.from({length:rand(2,3)},()=>pick([10,20,50]));}while(items.reduce((a,b)=>a+b,0)>90);}
  else if(stage===3){items=[pick([1000,2000]),pick([100,200,500])];if(rand(0,1))items.push(pick([100,200]));}
  else{items=[pick([100,200,500]),pick([100,200]),pick([50,20,10])];}
  items.sort((a,b)=>b-a);
  const tot=items.reduce((a,b)=>a+b,0);
  /* wrong amounts look like the right one: whole rands stay whole rands, cents stay under R1 */
  const fits=v=>v>0&&v!==tot&&v<=20000&&(tot<100?v<100:tot%100===0?v%100===0:true);
  const wrong=Array.from(new Set(shuffle([tot+100,tot-100,tot+10,tot-10,tot+50,tot-50,tot+200,tot+1000,tot-1000,tot+20,tot-20].filter(fits)))).slice(0,2);
  return {key:'m'+items.join('_'),speak:['q_howmuch'],vis:'<span class="purse">'+items.map(coinHTML).join('')+'</span>',ask:'',
    opts:shuffle([tot].concat(wrong)).map(v=>({h:mLabel(v),v:v})),ans:tot,say:mSay(tot),sty:'word'};
}
register('money',{title:'Money',back:'numbers',need:8,gate:()=>isDone('m3'),gateMsg:'Finish Numbers to 20 to open',
  gen:s=>moneyQ(at([0,0,1,1,2,2,3,4],s))});

/* ---------- hundred chart ---------- */
let CH=0;
R.chart=()=>{
  CH=0;
  app.innerHTML='<div class="wrap">'+top('Hundred chart',{back:'numbers',right:speakBtn('chartsay')})+
    '<div class="cbtns2 chbtns">'+[2,5,10].map(s=>'<button class="btn pill" data-a="chskip" data-s="'+s+'">Count in '+s+'s</button>').join('')+'</div>'+
    '<div class="chart" id="chart">'+Array.from({length:100},(_,i)=>'<button class="chn" data-a="chnum" data-n="'+(i+1)+'">'+(i+1)+'</button>').join('')+'</div></div>';
};
A.chartsay=()=>say(['g_chart']);
A.chnum=t=>{SFX.pop();$$('#chart .chn.cur').forEach(b=>b.classList.remove('cur'));t.classList.add('cur');say([n_(t.dataset.n)]);};
A.chskip=t=>{
  const s=+t.dataset.s;CH=CH===s?0:s;
  $$('.chbtns .pill').forEach(b=>b.classList.toggle('alt',+b.dataset.s===CH));
  $$('#chart .chn').forEach(b=>b.classList.toggle('hl',CH>0&&(+b.dataset.n)%CH===0));
  if(CH){SFX.good();say(['q_countby',n_(CH)]);}
};

/* ---------- rows on the Numbers menu ---------- */
const big=t=>'<span class="rbig">'+t+'</span>';
api.menus.numbers.push(
  api.quizRow('m3',{art:big('20'),title:'Numbers to 20',col:'grape'}),
  api.quizRow('m4',{art:big('100'),title:'Numbers to 100',col:'rose'}),
  api.quizRow('m5',{art:big('2 4 6'),title:'Skip counting and doubles',col:'tang'}),
  api.quizRow('m6',{art:big('× ÷'),title:'Times tables and sharing',col:'teal'}),
  api.quizRow('m7',{art:big('+ −'),title:'Big sums',col:'navy'}),
  api.quizRow('time',{art:'⏰',artc:'emo',title:'Telling the time',col:'sea'}),
  api.quizRow('money',{art:big('R5'),title:'Money',col:'leaf'}),
  {a:'go',attrs:{to:'chart'},art:big('100'),title:'Hundred chart',sub:'Tap a number to hear it',col:'sun'}
);
});
