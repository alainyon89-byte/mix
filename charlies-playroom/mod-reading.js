/* mod-reading: Word hunt (sight words), Sound teams, Rhymes, Sentences and Stories.
   All the words, sentences and stories live in content.js. */
window.PLAYROOM_MODS.push(function(api){
'use strict';
const {$,app,rand,pick,shuffle,esc,say,SFX,I,top,go,R,A,save,confetti}=api;
const PIC=picMap();
const pics=Object.keys(PIC);
const picOpt=(name,label)=>({h:'<span class="e">'+PIC[name]+'</span>'+(label===false?'':'<span class="t">'+esc(name)+'</span>'),v:name});
/* two wrong pictures: different word, different picture, and allowed by ok() */
function wrongPics(ans,pool,ok){
  const out=[],seen=[PIC[ans]];
  for(const n of shuffle(pool)){
    if(out.length>=2)break;
    if(n===ans||seen.indexOf(PIC[n])>=0||(ok&&!ok(n)))continue;
    out.push(n);seen.push(PIC[n]);
  }
  return out;
}
api.pics={PIC:PIC,picOpt:picOpt,wrongPics:wrongPics};

/* ---------- word hunt ---------- */
const HOMO=[['to','too']];
const clash=(a,b)=>HOMO.some(h=>h.indexOf(a)>=0&&h.indexOf(b)>=0);
SIGHT.forEach((tier,ti)=>{
  const id='wh'+(ti+1);
  api.quiz.register(id,{title:'Word hunt '+(ti+1),back:'read',need:8,unlocks:ti<3,
    gate:ti?()=>api.quiz.isDone('wh'+ti):null,gateMsg:'Finish Word hunt '+ti+' to open',
    gen:()=>{
      const w=pick(tier),o=shuffle(tier.filter(x=>x!==w&&!clash(x,w))).slice(0,2);
      return {key:w,speak:['q_find','w_'+w.toLowerCase()],vis:'<span class="bigsp">'+I.speaker+'</span>',ask:'',
        opts:shuffle([w].concat(o)).map(x=>({h:esc(x),v:x})),ans:w,say:['w_'+w.toLowerCase()],sty:'word'};
    }});
});

/* ---------- sound teams ---------- */
api.quiz.register('dg',{title:'Sound teams',back:'read',need:8,
  gen:()=>{
    const d=pick(DIGRAPHS),w=pick(d[2]);
    const o=wrongPics(w,pics,n=>!d[3].some(x=>n.indexOf(x)>=0)&&n.length<=6);
    return {key:w,speak:['q_digraph','dg_'+d[0]],vis:'<span class="team">'+d[0]+'</span>',ask:'',
      opts:shuffle([w].concat(o)).map(n=>({h:'<span class="e">'+PIC[n]+'</span><span class="t">'+esc(n)+'</span>',v:n})),ans:w,say:['w_'+w],sty:'pic'};
  }});

/* ---------- rhymes ---------- */
const FAMS=Object.keys(RHYMES);
const nearFam=(a,b)=>a===b||RHYME_NEAR.some(p=>p.indexOf(a)>=0&&p.indexOf(b)>=0);
api.quiz.register('rhyme',{title:'Rhymes',back:'read',need:8,
  gen:()=>{
    const f=pick(FAMS),pair=shuffle(RHYMES[f]),t=pair[0],a=pair[1];
    const pool=[];FAMS.forEach(g=>{if(!nearFam(f,g))RHYMES[g].forEach(n=>pool.push(n));});
    const o=wrongPics(a,pool,n=>PIC[n]!==PIC[t]&&RHYMES[f].indexOf(n)<0);
    return {key:t,speak:['q_rhymes','w_'+t],vis:'<span class="tgt"><span class="e">'+PIC[t]+'</span><span class="t">'+esc(t)+'</span></span>',ask:'',
      opts:shuffle([a].concat(o)).map(n=>picOpt(n)),ans:a,say:['w_'+t,'q_and','w_'+a,'f_rhyme'],sty:'pic'};
  }});

/* ---------- sentences ---------- */
const SANS=SENT.map(s=>s[1]);
api.quiz.register('sent',{title:'Sentences',back:'read',need:8,
  gen:(stars,need)=>{
    const lo=Math.floor(stars*(SENT.length-7)/Math.max(1,need-1)),i=rand(lo,Math.min(SENT.length-1,lo+6)),s=SENT[i];
    const words=s[0].toLowerCase().replace(/[^a-z ]/g,'').split(' ');
    const o=wrongPics(s[1],SANS,n=>words.indexOf(n)<0);
    return {key:'sn'+i,speak:['sn_'+(i+1)],intro:stars===0?['q_readpick']:[],vis:'<span class="sent">'+esc(s[0])+'</span>',ask:'',
      opts:shuffle([s[1]].concat(o)).map(n=>picOpt(n,false)),ans:s[1],say:['sn_'+(i+1)],sty:'pic'};
  }});

/* ---------- stories ---------- */
STORIES.forEach(st=>{
  api.quiz.register('st_'+st.id,{title:st.title,doneTitle:'The end',back:'stories',need:st.q.length,
    gen:stars=>{
      const i=Math.min(stars,st.q.length-1),q=st.q[i];
      return {key:st.id+i,speak:['sq_'+st.id+'_'+(i+1)],intro:i===0?['q_aboutstory','sq_'+st.id+'_1']:null,
        vis:'<span class="sent">'+esc(q[0])+'</span>',ask:'',opts:shuffle(q.slice(1)).map(n=>picOpt(n)),ans:q[1],say:['w_'+q[1]],sty:'pic'};
    },
    onDone:()=>{
      const P=api.P;if(!Array.isArray(P.stories))P.stories=[];
      if(P.stories.indexOf(st.id)<0){P.stories.push(st.id);save();}
      return {btns:[['More stories','go',{to:'stories'}],['Read it again','story',{id:st.id}]],say:['f_storydone']};
    }});
});
R.stories=()=>{
  const done=api.P.stories||[];
  app.innerHTML='<div class="wrap">'+top('Stories',{back:'read'})+'<div class="wgrid">'+
    STORIES.map(s=>'<button class="btn wchip stchip'+(done.indexOf(s.id)>=0?' seen':'')+'" data-a="story" data-id="'+s.id+'"><span class="e">'+s.art[0]+'</span><span class="t">'+esc(s.title)+'</span>'+(done.indexOf(s.id)>=0?'<span class="ck">'+I.check+'</span>':'')+'</button>').join('')+'</div></div>';
};
let ST=null;
A.story=t=>{ST={s:STORIES.find(s=>s.id===t.dataset.id),p:0};go('story');say(['q_story']);};
R.story=()=>{
  if(!ST){go('stories');return;}
  const s=ST.s,p=ST.p,last=p===s.pages.length-1;
  app.innerHTML='<div class="wrap">'+top(esc(s.title),{back:'stories'})+'<div class="story">'+
    '<div class="sart">'+s.art[p]+'</div><p class="stext" id="stext">'+esc(s.pages[p])+'</p>'+
    '<div class="bdots">'+s.pages.map((x,i)=>'<i class="'+(i<=p?'on':'')+(i===p?' cur':'')+'"></i>').join('')+'</div>'+
    '<div class="bnav"><button class="btn ibtn" data-a="stprev" aria-label="Previous page"'+(p?'':' disabled')+'>'+I.back+'</button>'+
    '<button class="btn pill big hear" data-a="sthear">'+I.speaker+'<span>Hear it</span></button>'+
    (last?'<button class="btn pill big alt" data-a="stq">Questions</button>':'<button class="btn ibtn" data-a="stnext" aria-label="Next page" style="--c:var(--sun);--shade:var(--sun-d);color:#1F2A44">'+I.next+'</button>')+
    '</div></div></div>';
};
A.sthear=()=>{if(ST)say(['st_'+ST.s.id+'_'+(ST.p+1)]);};
A.stnext=()=>{if(ST&&ST.p<ST.s.pages.length-1){ST.p++;SFX.pop();go('story');}};
A.stprev=()=>{if(ST&&ST.p>0){ST.p--;SFX.pop();go('story');}};
A.stq=()=>{if(ST)api.quiz.start('st_'+ST.s.id);};

/* ---------- menu ---------- */
const blk=t=>'<i class="blk" style="--rot:-4deg">'+t+'</i>';
R.read=()=>{
  const n=(api.P.stories||[]).length;
  api.menuScreen('Reading',[
    api.quizRow('wh1',{art:blk('the'),title:'Word hunt 1',col:'tang'}),
    api.quizRow('wh2',{art:blk('you'),title:'Word hunt 2',col:'sea'}),
    api.quizRow('wh3',{art:blk('they'),title:'Word hunt 3',col:'leaf'}),
    api.quizRow('wh4',{art:blk('could'),title:'Word hunt 4',col:'grape'}),
    api.quizRow('dg',{art:blk('sh'),title:'Sound teams',col:'rose'}),
    api.quizRow('rhyme',{art:'🐱🎩',artc:'emo2',title:'Rhymes',col:'teal'}),
    api.quizRow('sent',{art:'💬',artc:'emo',title:'Sentences',col:'navy'}),
    {a:'go',attrs:{to:'stories'},art:'📚',artc:'emo',title:'Stories',sub:n+' of '+STORIES.length+' read',col:'sun'}
  ]);
};
});
