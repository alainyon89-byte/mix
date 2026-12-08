/* mod-french: the French section, ages 3 to 11, in four age bands. Everything it says is French (fr_ lines).
   The words, sentences and exercises live in content-fr.js. Only shown when FEATURES includes 'fr'. */
window.PLAYROOM_MODS.push(function(api){
'use strict';
const {$,$$,app,rand,pick,shuffle,esc,say,SFX,wob,I,top,speakBtn,go,R,A,S,save,confetti}=api;
if(FEATURES.split(',').indexOf('fr')<0)return;

const FR={praise:['fr_f_bravo','fr_f_super','fr_f_tresbien'],retry:['fr_f_essaie'],yes:['fr_f_oui'],doneSay:['fr_f_done'],
  back:'french',againLabel:'Encore',backLabel:'Retour',need:8};
const reg=(id,o)=>api.quiz.register(id,Object.assign({},FR,o));
const W=k=>'fr_w_'+k;
const PICW=FR_WORDS.filter(w=>w.art!=='les');                 /* single things, for "Où est ...?" */
const picOpt=w=>({h:'<span class="e">'+w.e+'</span>',v:w.id});
const picOptT=w=>({h:'<span class="e">'+w.e+'</span><span class="t">'+esc(w.noun)+'</span>',v:w.id});
/* n other words whose picture differs from the answer's */
function others(ans,pool,n,ok){
  const out=[],seen=[ans.e];
  for(const w of shuffle(pool)){if(out.length>=n)break;if(w.id===ans.id||seen.indexOf(w.e)>=0||(ok&&!ok(w)))continue;out.push(w);seen.push(w.e);}
  return out;
}
const hear='<span class="bigsp">'+I.speaker+'</span>';

/* ================= 3 à 5 ans ================= */
/* picture book: every word, by topic */
R.fimagier=()=>{
  app.innerHTML='<div class="wrap">'+top('Imagier',{back:'french'})+FR_TOPICS.map(t=>'<h2 class="sech">'+esc(t[1])+'</h2><div class="wgrid">'+
    FR_WORDS.filter(w=>w.topic===t[0]).map(w=>'<button class="btn wchip" data-a="frw" data-id="'+w.id+'"><span class="e">'+w.e+'</span><span class="t">'+esc(w.t)+'</span></button>').join('')+'</div>').join('')+'</div>';
};
A.frw=t=>{$$('.wchip.lit').forEach(b=>b.classList.remove('lit'));t.classList.add('lit');SFX.pop();say([W(t.dataset.id)]);};

const ouQuiz=(id,title,pool)=>reg(id,{title:title,gen:()=>{
  const w=pick(pool),o=others(w,pool,2);
  return {key:w.id,speak:['fr_q_ou',W(w.id)],vis:hear,ask:'',opts:shuffle([w].concat(o)).map(picOpt),ans:w.id,say:[W(w.id)],sty:'pic'};
}});
ouQuiz('fr_ou1','Où est ? Les animaux',PICW.filter(w=>w.topic==='animaux'));
ouQuiz('fr_ou2','Où est ? À manger',PICW.filter(w=>w.topic==='manger'));
ouQuiz('fr_ou3','Où est ? Partout',PICW);

const blob=c=>'<span class="cblob" style="background:'+c[1]+'"></span>';
reg('fr_col',{title:'Les couleurs',gen:()=>{
  const c=pick(FR_COLS),o=shuffle(FR_COLS.filter(x=>x!==c)).slice(0,2);
  return {key:c[0],speak:['fr_q_trouve','fr_c_'+c[0]],vis:hear,ask:'',opts:shuffle([c].concat(o)).map(x=>({h:blob(x),v:x[0]})),ans:c[0],say:['fr_c_'+c[0]],sty:'pic'};
}});

const EMO=['🍎','🐥','🐟','🚗','🍓','🎈','🐸','🍪','🦆','🌼'];
const numOpts=(n,lo,hi,k)=>{const s=[n];let g=0;while(s.length<(k||3)&&g<99){const x=rand(lo,hi);if(s.indexOf(x)<0)s.push(x);g++;}return shuffle(s).map(v=>({h:String(v),v:v}));};
reg('fr_cnt',{title:'Combien ?',gen:()=>{
  const n=rand(1,10),e=pick(EMO);
  return {key:'c'+n,speak:['fr_q_combien'],vis:'<div class="grp">'+Array.from({length:n},()=>'<span class="obj">'+e+'</span>').join('')+'</div>',ask:'',
    opts:numOpts(n,1,10),ans:n,say:['fr_n_'+n],sty:'num'};
}});
reg('fr_n10',{title:'Les nombres 1 à 10',gen:()=>{
  const n=rand(0,10);
  return {key:'n'+n,speak:['fr_q_nombre','fr_n_'+n],vis:hear,ask:'',opts:numOpts(n,0,10),ans:n,say:['fr_n_'+n],sty:'num'};
}});

/* ================= 5 à 7 ans ================= */
/* alphabet */
let FA=0;
R.falpha=()=>{
  app.innerHTML='<div class="wrap">'+top("L'alphabet",{back:'french'})+'<div class="fcard" id="fcard"></div><div class="lgrid">'+
    FR_ALPHA.map((a,i)=>'<button class="btn lt'+('aeiouy'.indexOf(a[0])>=0?' v':'')+'" data-a="fral" data-i="'+i+'"><span class="up">'+a[0].toUpperCase()+'</span><span class="lo">'+a[0]+'</span></button>').join('')+'</div></div>';
  showLetter(FA,false);
};
function letterWord(a){return a[2].charAt(0)==='#'?{k:'fr_n_'+a[2].slice(1),e:a[2].slice(1)+'️⃣',t:frNum(+a[2].slice(1))}:{k:W(a[2]),e:FR_W[a[2]].e,t:FR_W[a[2]].noun};}
function showLetter(i,speak){
  FA=i;const a=FR_ALPHA[i],w=letterWord(a),c=$('#fcard');if(!c)return;
  const t=w.t.replace(new RegExp(a[0],'i'),m=>'<mark>'+m+'</mark>');
  c.innerHTML='<button class="bigl" data-a="fralsay"><span class="u">'+a[0].toUpperCase()+'</span><span class="l">'+a[0]+'</span></button><span class="lpic"><span class="emo">'+w.e+'</span><span class="lw">'+t+'</span></span>';
  if(speak)say(['fr_l_'+a[0],'fr_comme',w.k]);
}
A.fral=t=>{SFX.pop();showLetter(+t.dataset.i,true);window.scrollTo({top:0,behavior:'smooth'});};
A.fralsay=()=>showLetter(FA,true);

/* sounds: find the picture with this spelling */
const LETTERWORDS=PICW.filter(w=>w.noun.length<=11);
reg('fr_son',{title:'Les sons',gen:()=>{
  const s=pick(FR_SONS),w=FR_W[pick(s[3])],bad=s[4];
  const o=others(w,LETTERWORDS,2,x=>!bad.some(b=>x.noun.toLowerCase().indexOf(b)>=0));
  return {key:w.id,speak:['fr_q_son','fr_s_'+s[0]],vis:'<span class="team">'+esc(s[1])+'</span>',ask:'',
    opts:shuffle([w].concat(o)).map(picOptT),ans:w.id,say:[W(w.id)],sty:'pic'};
}});

/* read the word, tap the picture */
reg('fr_lis',{title:'Lis et touche',gen:(stars)=>{
  const pool=LETTERWORDS.filter(w=>stars<4?w.noun.length<=5:true),w=pick(pool),o=others(w,LETTERWORDS,2);
  return {key:w.id,speak:['fr_q_lis'],intro:[],vis:'',ask:'<span class="rword">'+esc(w.noun)+'</span>',opts:shuffle([w].concat(o)).map(picOpt),ans:w.id,say:[W(w.id)],sty:'pic'};
}});

/* le or la */
const GW=FR_WORDS.filter(w=>w.art==='le'||w.art==='la');
reg('fr_genre',{title:'Le ou la ?',gen:()=>{
  const w=pick(GW);
  return {key:w.id,speak:['fr_q_genre'],vis:'<span class="tgt"><span class="e">'+w.e+'</span><span class="t">'+esc(w.noun)+'</span></span>',
    ask:'<span class="qm wide" id="qm">?</span> '+esc(w.noun),opts:[{h:'le',v:'le'},{h:'la',v:'la'}],ans:w.art,fill:w.art,say:[W(w.id)],sty:'word'};
}});

reg('fr_n20',{title:'Les nombres jusqu’à 20',gen:()=>{
  const n=rand(10,20);
  return {key:'n'+n,speak:['fr_q_nombre','fr_n_'+n],vis:hear,ask:'',opts:numOpts(n,10,20),ans:n,say:['fr_n_'+n],sty:'num'};
}});

/* days and months */
function cycle(arr,pre,tag){
  const i=rand(0,arr.length-1),after=rand(0,1)===1,j=(i+(after?1:arr.length-1))%arr.length;
  const o=shuffle(arr.filter((x,k)=>k!==i&&k!==j)).slice(0,2);
  return {key:tag+i+(after?'a':'b'),speak:[after?'fr_q_apres':'fr_q_avant',pre+frSlug(arr[i])],vis:'',
    ask:after?esc(arr[i])+', <span class="qm wide" id="qm">?</span>':'<span class="qm wide" id="qm">?</span>, '+esc(arr[i]),
    opts:shuffle([arr[j]].concat(o)).map(x=>({h:esc(x),v:x})),ans:arr[j],say:[pre+frSlug(arr[j])],sty:'word'};
}
reg('fr_cal',{title:'Les jours et les mois',gen:stars=>stars%2?cycle(FR_MONTHS,'fr_m_','m'):cycle(FR_DAYS,'fr_d_','d')});

/* ================= 7 à 9 ans ================= */
reg('fr_phr',{title:'Lis la phrase',gen:()=>{
  const i=rand(0,FR_SENT.length-1),s=FR_SENT[i],o=shuffle(FR_SENT.filter(x=>x!==s)).slice(0,2);
  return {key:'s'+i,speak:['fr_q_phrase'],intro:[],vis:'',ask:'<span class="rsent">'+esc(s[0])+'</span>',
    opts:shuffle([s].concat(o)).map(x=>({h:'<span class="e">'+x[1]+'</span>',v:x[1]})),ans:s[1],say:['fr_ph_'+i],sty:'pic'};
}});
reg('fr_verb',{title:'Les actions',gen:()=>{
  const v=pick(FR_VERBS),o=shuffle(FR_VERBS.filter(x=>x!==v)).slice(0,2),k='fr_v_'+frSlug(v[0]);
  return {key:v[0],speak:['fr_q_verbe',k],vis:hear,ask:'',opts:shuffle([v].concat(o)).map(x=>({h:'<span class="e">'+x[1]+'</span><span class="t">'+esc(x[0])+'</span>',v:x[0]})),ans:v[0],say:[k],sty:'pic'};
}});
reg('fr_opp',{title:'Les contraires',gen:()=>{
  const p=pick(FR_OPP),f=rand(0,1),a=p[f],b=p[1-f];
  const pool=[];FR_OPP.forEach(q=>{if(q!==p)pool.push(q[rand(0,1)]);});
  const o=shuffle(pool).slice(0,2);
  return {key:a,speak:['fr_q_contraire','fr_o_'+frSlug(a)],vis:'',ask:esc(a)+' ↔ <span class="qm wide" id="qm">?</span>',
    opts:shuffle([b].concat(o)).map(x=>({h:esc(x),v:x})),ans:b,say:['fr_o_'+frSlug(a),'fr_o_'+frSlug(b)],sty:'word'};
}});
reg('fr_plur',{title:'Le pluriel',gen:()=>{
  const i=rand(0,FR_PLUR.length-1),p=FR_PLUR[i],sg=p[0].replace(/^(un|une) /,''),pl=p[1].replace(/^des /,'');
  const cand=[pl,sg+'s',sg+'x',sg,sg.replace(/al$/,'aux'),sg+'es'].filter((x,k,a)=>a.indexOf(x)===k);
  const o=shuffle(cand.filter(x=>x!==pl)).slice(0,2);
  return {key:'p'+i,speak:['fr_q_pluriel'],vis:'',ask:esc(p[0])+' → des <span class="qm wide" id="qm">?</span>',
    opts:shuffle([pl].concat(o)).map(x=>({h:esc(x),v:x})),ans:pl,say:['fr_pl_'+i],sty:'word'};
}});
reg('fr_n100',{title:'Les nombres jusqu’à 100',gen:stars=>{
  const n=rand(20,100);
  if(stars%2)return {key:'r'+n,speak:['fr_q_lisnb'],intro:[],vis:'',ask:'<span class="rsent">'+esc(frNum(n))+'</span>',opts:numOpts(n,Math.max(20,n-12),Math.min(100,n+12)),ans:n,say:['fr_n_'+n],sty:'num'};
  return {key:'n'+n,speak:['fr_q_nombre','fr_n_'+n],vis:hear,ask:'',opts:numOpts(n,Math.max(20,n-12),Math.min(100,n+12)),ans:n,say:['fr_n_'+n],sty:'num'};
}});

/* dictation: hear a word, build it from letter tiles */
const DWORDS=PICW.filter(w=>w.noun.length>=3&&w.noun.length<=7&&/^[a-zàâçéèêëîïôûùüœ]+$/.test(w.noun));
let D=null;
api.replay.fdictee=()=>{if(D)say(['fr_q_dictee',W(D.w.id)]);};
R.fdictee=()=>{
  if(!D||D.n>=8)D={n:0,prev:''};
  let w;do{w=pick(DWORDS);}while(w.id===D.prev&&DWORDS.length>1);
  D.w=w;D.prev=w.id;D.at=0;D.done=false;
  const letters=Array.from(w.noun),extra=shuffle(Array.from('aeiourstlnmcp').filter(c=>letters.indexOf(c)<0)).slice(0,2);
  const long=letters.length>6?' long':'';
  app.innerHTML='<div class="wrap">'+top('Dictée',{back:'french',right:speakBtn('replay')})+'<div class="bl sp">'+
    '<button class="bpic" data-a="replay" aria-label="Écoute">'+w.e+'</button>'+
    '<div class="slots'+long+'" id="slots">'+letters.map(()=>'<span class="slot"></span>').join('')+'</div>'+
    '<div class="ltiles'+long+'" id="ltiles">'+shuffle(letters.concat(extra)).map(c=>'<button class="btn bt'+('aeiouyéèêàâîôû'.indexOf(c)>=0?' v':'')+'" data-a="frtile" data-c="'+esc(c)+'">'+esc(c)+'</button>').join('')+'</div>'+
    '<div class="nextwrap" id="nw"></div><p class="claps">'+D.n+' / 8</p></div></div>';
  say(['fr_q_dictee',W(w.id)]);
};
A.frtile=async t=>{
  if(!D||D.done)return;
  const letters=Array.from(D.w.noun),need=letters[D.at];
  if(t.dataset.c!==need){wob(t);SFX.oops();return;}
  const slot=$$('#slots .slot')[D.at];slot.textContent=need;slot.classList.add('on');
  t.disabled=true;t.classList.add('used');D.at++;SFX.pop();
  if(D.at<letters.length)return;
  D.done=true;D.n++;$('#slots').classList.add('joined');SFX.good();confetti(24);
  const last=D.n>=8;
  $('#nw').innerHTML=last?'':'<button class="btn nextbtn" data-a="frdnext" aria-label="Suivant">'+I.next+'</button>';
  await say([W(D.w.id),'fr_f_ecrit']);
  if(last&&S.screen==='fdictee')go('done',{title:'Dictée !',btns:[['Encore','go',{to:'fdictee'}],['Retour','go',{to:'french'}]],say:['fr_f_done']});
};
A.frdnext=()=>go('fdictee');

/* ================= 9 à 11 ans ================= */
reg('fr_conj',{title:'Conjugaison : le présent',need:10,gen:()=>{
  const c=pick(FR_CONJ),p=rand(0,5),f=c[1][p],v=frSlug(c[0]);
  const o=shuffle(c[1].filter(x=>x!==f).filter((x,k,a)=>a.indexOf(x)===k)).slice(0,2);
  let subj=frSubj(p,f);subj=subj.charAt(0).toUpperCase()+subj.slice(1);
  return {key:v+p,speak:['fr_q_conj'],intro:[],vis:'',ask:esc(subj)+'<span class="qm wide" id="qm">?</span> <small class="inf">('+esc(c[0])+')</small>',
    opts:shuffle([f].concat(o)).map(x=>({h:esc(x),v:x})),ans:f,say:['fr_cj_'+v+'_'+p],sty:'word'};
}});
const blankQ=(arr,pre,speak)=>stars=>{
  const i=rand(0,arr.length-1),a=arr[i];
  return {key:pre+i,speak:[speak],intro:[],vis:'',ask:'<span class="rsent">'+esc(a[0]).replace('___','<span class="qm wide" id="qm">?</span>')+'</span>',
    opts:shuffle(a.slice(1)).map(x=>({h:esc(x),v:x})),ans:a[1],say:[pre+i],sty:'word'};
};
reg('fr_aux',{title:'Le passé composé',need:10,gen:blankQ(FR_AUX,'fr_px_','fr_q_aux')});
reg('fr_homo',{title:'a / à, et / est, on / ont…',need:10,gen:blankQ(FR_HOMO,'fr_ho_','fr_q_homo')});
reg('fr_acc',{title:'Les accords',need:10,gen:blankQ(FR_ACC,'fr_ac_','fr_q_accord')});
reg('fr_lect',{title:'Lis et réponds',need:8,gen:()=>{
  const i=rand(0,FR_LECT.length-1),r=FR_LECT[i],k='fr_rc_'+i;
  return {key:'l'+i,speak:[k+'_t',k+'_q'],intro:[k+'_q'],vis:'<p class="rtext">'+esc(r[0])+'</p>',ask:'<span class="rq">'+esc(r[1])+'</span>',
    opts:shuffle(r.slice(2)).map(x=>({h:esc(x),v:x})),ans:r[2],say:[k+'_a'],sty:'word'};
}});

/* ================= menu ================= */
const row=(id,art,title,col,artc)=>api.quizRow(id,{art:art,artc:artc||'emo',title:title,col:col});
const go1=(to,art,title,sub,col,artc)=>({a:'go',attrs:{to:to},art:art,artc:artc||'emo',title:title,sub:sub,col:col});
const blk=t=>Array.from(t).map((c,i)=>'<i class="blk sm" style="--rot:'+(i%2?4:-5)+'deg">'+esc(c)+'</i>').join('');
const BANDS=[
 ['3 à 5 ans','Ages 3 to 5',[
   go1('fimagier','📚','Imagier','Touche et écoute','sun'),
   row('fr_ou1','🐶','Où est ? Les animaux','sea'),row('fr_ou2','🍓','Où est ? À manger','rose'),row('fr_ou3','🚗','Où est ? Partout','leaf'),
   row('fr_col','🎨','Les couleurs','grape'),row('fr_cnt','🍎🍎','Combien ?','tang','emo2'),row('fr_n10','<i class="blk">7</i>','Les nombres 1 à 10','teal','')]],
 ['5 à 7 ans','Ages 5 to 7',[
   go1('falpha',blk('abc'),"L'alphabet",'Les lettres en français','navy',''),
   row('fr_son',blk('ou'),'Les sons','sea',''),row('fr_lis','📖','Lis et touche','rose'),row('fr_genre',blk('la'),'Le ou la ?','leaf',''),
   row('fr_n20','<i class="blk">15</i>','Les nombres jusqu’à 20','grape',''),row('fr_cal','📅','Les jours et les mois','tang')]],
 ['7 à 9 ans','Ages 7 to 9',[
   row('fr_phr','💬','Lis la phrase','teal'),row('fr_verb','🏃','Les actions','navy'),row('fr_opp','☀️🌙','Les contraires','sea','emo2'),
   row('fr_plur',blk('sx'),'Le pluriel','rose',''),row('fr_n100','<i class="blk">70</i>','Les nombres jusqu’à 100','leaf',''),
   go1('fdictee','✏️','Dictée','Écoute et écris le mot','grape')]],
 ['9 à 11 ans','Ages 9 to 11',[
   row('fr_conj',blk('ons'),'Conjugaison : le présent','tang',''),row('fr_aux','⏪','Le passé composé','teal'),
   row('fr_homo',blk('à'),'a / à, et / est, on / ont…','navy',''),row('fr_acc',blk('es'),'Les accords','sea',''),row('fr_lect','📰','Lis et réponds','rose')]]
];
R.french=()=>{
  app.innerHTML='<div class="wrap">'+top('Français')+BANDS.map(b=>'<h2 class="sech band">'+esc(b[0])+' <small>'+esc(b[1])+'</small></h2><div class="stack two">'+b[2].map(api.rowHTML).join('')+'</div>').join('')+'</div>';
};
api.french={bands:BANDS};
});
