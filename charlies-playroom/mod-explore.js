/* mod-explore: general knowledge. Shapes, calendar (days, months, seasons), opposites, patterns and a knowledge quiz.
   The facts and questions live in content.js. */
window.PLAYROOM_MODS.push(function(api){
'use strict';
const {$,$$,app,rand,pick,shuffle,esc,say,SFX,I,top,go,R,A}=api;
const {PIC,picOpt}=api.pics;

/* ---------- shapes ---------- */
const poly=(n,r,rot)=>Array.from({length:n},(_,i)=>{const a=(rot+i*360/n)*Math.PI/180;return (50+r*Math.cos(a)).toFixed(1)+','+(50+r*Math.sin(a)).toFixed(1);}).join(' ');
const starPts=Array.from({length:10},(_,i)=>{const a=(-90+i*36)*Math.PI/180,r=i%2?19:44;return (50+r*Math.cos(a)).toFixed(1)+','+(52+r*Math.sin(a)).toFixed(1);}).join(' ');
const SH={
  circle:'<circle cx="50" cy="50" r="42" fill="#E5322D"/>',
  square:'<rect x="12" y="12" width="76" height="76" fill="#2A6FDB"/>',
  triangle:'<polygon points="50,10 92,88 8,88" fill="#2EB84B"/>',
  rectangle:'<rect x="4" y="26" width="92" height="48" fill="#FF8C1A"/>',
  oval:'<ellipse cx="50" cy="50" rx="46" ry="29" fill="#8E3FC6"/>',
  star:'<polygon points="'+starPts+'" fill="#FFC531"/>',
  heart:'<path d="M50 88C20 66 6 48 6 32a22 22 0 0 1 44-6 22 22 0 0 1 44 6c0 16-14 34-44 56z" fill="#D93A7A"/>',
  diamond:'<polygon points="50,4 84,50 50,96 16,50" fill="#14A89A"/>',
  pentagon:'<polygon points="'+poly(5,45,-90)+'" fill="#5A4FD1"/>',
  hexagon:'<polygon points="'+poly(6,45,0)+'" fill="#F2582B"/>',
  sphere:'<defs><radialGradient id="gs" cx="36%" cy="32%" r="70%"><stop offset="0" stop-color="#9CC3FF"/><stop offset="1" stop-color="#184CA3"/></radialGradient></defs><circle cx="50" cy="50" r="42" fill="url(#gs)"/><ellipse cx="50" cy="50" rx="42" ry="12" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="2"/>',
  cube:'<polygon points="12,32 56,32 56,88 12,88" fill="#2EB84B"/><polygon points="12,32 40,10 88,10 56,32" fill="#7FDB94"/><polygon points="56,32 88,10 88,64 56,88" fill="#17894C"/>',
  cone:'<path d="M50 6 88 78a38 12 0 0 1-76 0z" fill="#FF8C1A"/><ellipse cx="50" cy="78" rx="38" ry="12" fill="#C96A0A"/>',
  cylinder:'<path d="M14 22v56a36 12 0 0 0 72 0V22z" fill="#8E3FC6"/><ellipse cx="50" cy="22" rx="36" ry="12" fill="#C39AE8"/>',
  pyramid:'<polygon points="50,8 10,76 58,92" fill="#FFC531"/><polygon points="50,8 58,92 92,70" fill="#C98F00"/>'
};
const shSVG=id=>'<svg class="shape" viewBox="0 0 100 100" role="img" aria-label="'+id+'">'+SH[id]+'</svg>';
R.shapes=()=>{
  const card=s=>'<button class="btn wchip shchip" data-a="shape" data-id="'+s.id+'">'+shSVG(s.id)+'<span class="t">'+s.name+'</span></button>';
  app.innerHTML='<div class="wrap">'+top('Shapes',{back:'explore'})+'<h2 class="sech">Flat shapes</h2><div class="wgrid">'+SHAPES.filter(s=>!s.solid).map(card).join('')+
    '</div><h2 class="sech">Solid shapes</h2><div class="wgrid">'+SHAPES.filter(s=>s.solid).map(card).join('')+'</div></div>';
};
A.shape=t=>{SFX.pop();$$('.shchip.lit').forEach(b=>b.classList.remove('lit'));t.classList.add('lit');say(['sh_'+t.dataset.id,'shf_'+t.dataset.id]);};
const others=(arr,x,n)=>shuffle(arr.filter(y=>y!==x)).slice(0,n);
api.quiz.register('shapes',{title:'Shape quiz',back:'explore',need:8,
  gen:stars=>{
    const type=['find','find','name','find','sides','name','find','sides'][Math.min(stars,7)];
    const pool=SHAPES.filter(s=>stars>=3||!s.solid);
    if(type==='sides'){
      const s=pick(SHAPES.filter(x=>x.sides)),o=others([3,4,5,6],s.sides,2);
      return {key:'sd'+s.id,speak:['q_sides'],vis:shSVG(s.id),ask:'',opts:shuffle([s.sides].concat(o)).map(v=>({h:String(v),v:v})),ans:s.sides,say:['n_'+s.sides],sty:'num'};
    }
    const s=pick(pool),o=others(pool,s,2);
    if(type==='find')return {key:'fd'+s.id,speak:['q_findthe','sh_'+s.id],vis:'',ask:esc(s.name),opts:shuffle([s].concat(o)).map(x=>({h:shSVG(x.id),v:x.id})),ans:s.id,say:['sh_'+s.id],sty:'pic'};
    return {key:'nm'+s.id,speak:['q_whichshape'],vis:shSVG(s.id),ask:'',opts:shuffle([s].concat(o)).map(x=>({h:esc(x.name),v:x.id})),ans:s.id,say:['sh_'+s.id],sty:'word'};
  }});

/* ---------- calendar ---------- */
const dk=d=>'day_'+d.toLowerCase(),mk=m=>'mon_'+m.toLowerCase();
R.calendar=()=>{
  const chips=(arr,a,cls)=>'<div class="chips">'+arr.map((x,i)=>'<button class="btn chip '+cls+'" data-a="'+a+'" data-i="'+i+'">'+x+'</button>').join('')+'</div>';
  const head=(t,k)=>'<button class="sech sechb" data-a="calsay" data-k="'+k+'">'+t+I.speaker+'</button>';
  app.innerHTML='<div class="wrap">'+top('Calendar',{back:'explore'})+
    head('Days of the week','f_week')+chips(DAYS,'calday','k0')+
    head('Months of the year','f_year')+chips(MONTHS,'calmon','k2')+
    head('Seasons','f_seasons')+chips(SEASONS.map(s=>'<span class="e">'+s.emo+'</span> '+s.id),'calsea','k1')+'</div>';
};
const lit=t=>{$$('.chip.lit').forEach(b=>b.classList.remove('lit'));t.classList.add('lit');SFX.pop();};
A.calsay=t=>say([t.dataset.k]);
A.calday=t=>{lit(t);say([dk(DAYS[+t.dataset.i])]);};
A.calmon=t=>{lit(t);say([mk(MONTHS[+t.dataset.i])]);};
A.calsea=t=>{lit(t);const s=SEASONS[+t.dataset.i];say(['sea_'+s.id,'seaf_'+s.id]);};
function cycleQ(arr,keyOf,qAfter,qBefore,tag){
  const i=rand(0,arr.length-1),after=!qBefore||rand(0,1)===1,j=(i+(after?1:arr.length-1))%arr.length;
  const o=shuffle(arr.filter((x,k)=>k!==i&&k!==j)).slice(0,2);
  const lab=x=>typeof x==='string'?x:x.id;
  return {key:tag+i+(after?'a':'b'),speak:[after?qAfter:qBefore,keyOf(arr[i])],vis:'',
    ask:after?esc(lab(arr[i]))+', '+'<span class="qm wide" id="qm">?</span>':'<span class="qm wide" id="qm">?</span>, '+esc(lab(arr[i])),
    opts:shuffle([arr[j]].concat(o)).map(x=>({h:esc(lab(x)),v:lab(x)})),ans:lab(arr[j]),say:[keyOf(arr[j])],sty:'word'};
}
api.quiz.register('cal',{title:'Calendar quiz',back:'explore',need:8,
  gen:stars=>{
    const type=['day','season','day','month','which','day','month','after'][Math.min(stars,7)];
    if(type==='day')return cycleQ(DAYS,dk,'q_dayafter','q_daybefore','d');
    if(type==='month')return cycleQ(MONTHS,mk,'q_monafter','q_monbefore','m');
    if(type==='after')return cycleQ(SEASONS,s=>'sea_'+s.id,'q_seasonafter',null,'s');
    const s=pick(SEASONS),o=shuffle(SEASONS.filter(x=>x!==s)).slice(0,2);
    return {key:'ws'+s.id,speak:['q_whichseason'],vis:'<span class="tgt"><span class="e">'+s.emo+'</span></span>',ask:'',
      opts:shuffle([s].concat(o)).map(x=>({h:x.id,v:x.id})),ans:s.id,say:['seaf_'+s.id],sty:'word'};
  }});

/* ---------- opposites ---------- */
const OPW=[];OPPOSITES.forEach(p=>{OPW.push(p[0],p[1]);});
const sameGroup=(a,b)=>OPP_GROUPS.some(g=>g.indexOf(a)>=0&&g.indexOf(b)>=0);
api.quiz.register('opp',{title:'Opposites',back:'explore',need:8,
  gen:()=>{
    const p=pick(OPPOSITES),sw=rand(0,1),w=p[sw],a=p[1-sw];
    const o=shuffle(OPW.filter(x=>x!==w&&x!==a&&!sameGroup(x,w)&&!sameGroup(x,a))).slice(0,2);
    return {key:w,speak:['q_opposite','op_'+w],vis:'',ask:esc(w)+' <span class="arrow">↔</span> <span class="qm wide" id="qm">?</span>',
      opts:shuffle([a].concat(o)).map(x=>({h:esc(x),v:x})),ans:a,say:['op_'+w,'q_and','op_'+a,'q_aresopp'],sty:'word'};
  }});

/* ---------- patterns ---------- */
const PSETS=[['🍎','🍌','🍓','🍐'],['🐶','🐱','🐸','🐷'],['⭐','🌙','☀️','☁️'],['🚗','🚌','🚲','🚜'],['#E5322D','#2A6FDB','#FFE01A','#2EB84B'].map(c=>'<i class="pd" style="background:'+c+'"></i>')];
const PATS=['AB','AB','AAB','ABB','ABC','AAB','ABB','ABC'];
api.quiz.register('pat',{title:'Patterns',back:'explore',need:8,
  gen:stars=>{
    const pat=PATS[Math.min(stars,7)],si=rand(0,PSETS.length-1),set=shuffle(PSETS[si]),m={A:set[0],B:set[1],C:set[2]};
    const len=pat.length*2+rand(0,pat.length-1),seq=Array.from({length:len+1},(_,i)=>pat.charAt(i%pat.length)),ansL=seq.pop();
    const opts=shuffle(['A','B','C']).map(l=>({h:'<span class="e">'+m[l]+'</span>',v:l}));
    return {key:pat+si+len+set[0],speak:['q_next'],vis:'<span class="pat">'+seq.map(l=>'<span class="pi">'+m[l]+'</span>').join('')+'<span class="pi q">?</span></span>',ask:'',
      opts:opts,ans:ansL,say:['f_yes'],sty:'pic'};
  }});

/* ---------- knowledge quiz ---------- */
const swatch=id=>'<span class="sw" style="background:'+COLS[id].hex+'"></span><span class="t">'+COLS[id].name+'</span>';
api.quiz.register('know',{title:'Quiz time',back:'explore',need:10,
  gen:()=>{
    const i=rand(0,KNOW.length-1),k=KNOW[i],kind=k[1],vals=shuffle(k.slice(2));
    const opts=vals.map(v=>kind==='p'?picOpt(v):kind==='c'?{h:swatch(v),v:v}:{h:String(v),v:v});
    return {key:'k'+i,speak:['k_'+(i+1)],vis:'<span class="sent">'+esc(k[0])+'</span>',ask:'',opts:opts,ans:k[2],
      say:[(kind==='p'?'w_':kind==='c'?'c_':'n_')+k[2]],sty:kind==='n'?'num':'pic'};
  }});

/* ---------- menu ---------- */
R.explore=()=>{
  api.menuScreen('Explore',[
    {a:'go',attrs:{to:'shapes'},art:shSVG('triangle')+shSVG('circle'),artc:'shp',title:'Shapes',sub:'Tap a shape to hear about it',col:'navy'},
    api.quizRow('shapes',{art:shSVG('star'),artc:'shp',title:'Shape quiz',col:'sea'}),
    {a:'go',attrs:{to:'calendar'},art:'📅',artc:'emo',title:'Calendar',sub:'Days, months and seasons',col:'leaf'},
    api.quizRow('cal',{art:'🍂',artc:'emo',title:'Calendar quiz',col:'tang'}),
    api.quizRow('opp',{art:'☀️🌙',artc:'emo2',title:'Opposites',col:'grape'}),
    api.quizRow('pat',{art:'🍎🍌🍎',artc:'emo2',title:'Patterns',col:'rose'}),
    api.quizRow('know',{art:'❓',artc:'emo',title:'Quiz time',col:'teal'})
  ]);
};
});
