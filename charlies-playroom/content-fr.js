/* content-fr.js: everything the French section teaches and says (ages 3 to 11).
   Every French line key starts with "fr_" and is spoken by the French voice.
   Like content.js: only ever ADD lines. Never change the text of a line that has a recorded clip. */

/* ---------- words: [id, 'article + noun', emoji, topic] ---------- */
const FR_WORDS=[
 ['chat','le chat','🐱','animaux'],['chien','le chien','🐶','animaux'],['lapin','le lapin','🐰','animaux'],['cheval','le cheval','🐴','animaux'],
 ['vache','la vache','🐮','animaux'],['cochon','le cochon','🐷','animaux'],['mouton','le mouton','🐑','animaux'],['poule','la poule','🐔','animaux'],
 ['canard','le canard','🦆','animaux'],['poisson','le poisson','🐟','animaux'],['oiseau',"l'oiseau",'🐦','animaux'],['souris','la souris','🐭','animaux'],
 ['lion','le lion','🦁','animaux'],['elephant',"l'éléphant",'🐘','animaux'],['girafe','la girafe','🦒','animaux'],['singe','le singe','🐵','animaux'],
 ['ours',"l'ours",'🐻','animaux'],['loup','le loup','🐺','animaux'],['grenouille','la grenouille','🐸','animaux'],['serpent','le serpent','🐍','animaux'],
 ['tortue','la tortue','🐢','animaux'],['papillon','le papillon','🦋','animaux'],['escargot',"l'escargot",'🐌','animaux'],['zebre','le zèbre','🦓','animaux'],
 ['renard','le renard','🦊','animaux'],['hibou','le hibou','🦉','animaux'],['dauphin','le dauphin','🐬','animaux'],['koala','le koala','🐨','animaux'],
 ['araignee',"l'araignée",'🕷️','animaux'],
 ['pomme','la pomme','🍎','manger'],['banane','la banane','🍌','manger'],['fraise','la fraise','🍓','manger'],['orange',"l'orange",'🍊','manger'],
 ['poire','la poire','🍐','manger'],['raisin','le raisin','🍇','manger'],['cerise','la cerise','🍒','manger'],['carotte','la carotte','🥕','manger'],
 ['pain','le pain','🍞','manger'],['fromage','le fromage','🧀','manger'],['lait','le lait','🥛','manger'],['oeuf',"l'œuf",'🥚','manger'],
 ['gateau','le gâteau','🎂','manger'],['glace','la glace','🍦','manger'],['pizza','la pizza','🍕','manger'],['citron','le citron','🍋','manger'],
 ['tomate','la tomate','🍅','manger'],['croissant','le croissant','🥐','manger'],['jus','le jus','🧃','manger'],
 ['oeil',"l'œil",'👁️','corps'],['nez','le nez','👃','corps'],['bouche','la bouche','👄','corps'],['oreille',"l'oreille",'👂','corps'],
 ['main','la main','✋','corps'],['pied','le pied','🦶','corps'],['dent','la dent','🦷','corps'],['jambe','la jambe','🦵','corps'],['bras','le bras','💪','corps'],
 ['chapeau','le chapeau','🎩','habits'],['tshirt','le tee-shirt','👕','habits'],['robe','la robe','👗','habits'],['pantalon','le pantalon','👖','habits'],
 ['chaussure','la chaussure','👟','habits'],['chaussette','la chaussette','🧦','habits'],['manteau','le manteau','🧥','habits'],['echarpe',"l'écharpe",'🧣','habits'],
 ['casquette','la casquette','🧢','habits'],['lunettes','les lunettes','👓','habits'],
 ['maison','la maison','🏠','maison'],['porte','la porte','🚪','maison'],['lit','le lit','🛏️','maison'],['chaise','la chaise','🪑','maison'],
 ['livre','le livre','📖','maison'],['ballon','le ballon','🎈','maison'],['cle','la clé','🔑','maison'],['crayon','le crayon','✏️','maison'],
 ['telephone','le téléphone','📱','maison'],['parapluie','le parapluie','☂️','maison'],['yoyo','le yoyo','🪀','maison'],
 ['voiture','la voiture','🚗','transports'],['bus','le bus','🚌','transports'],['train','le train','🚆','transports'],['avion',"l'avion",'✈️','transports'],
 ['bateau','le bateau','⛵','transports'],['velo','le vélo','🚲','transports'],['fusee','la fusée','🚀','transports'],['camion','le camion','🚚','transports'],
 ['moto','la moto','🏍️','transports'],['helicoptere',"l'hélicoptère",'🚁','transports'],['taxi','le taxi','🚕','transports'],['wagon','le wagon','🚃','transports'],
 ['soleil','le soleil','☀️','nature'],['lune','la lune','🌙','nature'],['etoile',"l'étoile",'⭐','nature'],['fleur','la fleur','🌸','nature'],
 ['arbre',"l'arbre",'🌳','nature'],['neige','la neige','❄️','nature'],['feu','le feu','🔥','nature'],['mer','la mer','🌊','nature'],
 ['montagne','la montagne','⛰️','nature'],['sapin','le sapin','🎄','nature'],['champignon','le champignon','🍄','nature'],['nuage','le nuage','☁️','nature'],
 ['arcenciel',"l'arc-en-ciel",'🌈','nature'],['ile',"l'île",'🏝️','nature'],['univers',"l'univers",'🌌','nature'],
 ['bebe','le bébé','👶','gens'],['roi','le roi','🤴','gens'],['reine','la reine','👸','gens']
].map(a=>({id:a[0],t:a[1],e:a[2],topic:a[3],noun:a[1].replace(/^(le |la |les |l')/,''),art:(a[1].match(/^(le|la|les|l')/)||[''])[0]}));
const FR_W={};FR_WORDS.forEach(w=>{FR_W[w.id]=w;});
const FR_TOPICS=[['animaux','Les animaux'],['manger','À manger'],['corps','Le corps'],['habits','Les habits'],['maison','À la maison'],
 ['transports','Les transports'],['nature','La nature'],['gens','Les gens']];

/* ---------- colours ---------- */
const FR_COLS=[['rouge','#E5322D'],['bleu','#2A6FDB'],['jaune','#FFE01A'],['vert','#2EB84B'],['orange','#FF8C1A'],['violet','#8E3FC6'],
 ['rose','#FF7EB6'],['noir','#1B1B1B'],['blanc','#FFFFFF'],['marron','#8B5A3C'],['gris','#9AA3AE']];

/* ---------- numbers 0 to 100 ---------- */
const FR_U=['zéro','un','deux','trois','quatre','cinq','six','sept','huit','neuf','dix','onze','douze','treize','quatorze','quinze','seize'];
function frNum(n){
  if(n<=16)return FR_U[n];
  if(n<20)return 'dix-'+FR_U[n-10];
  if(n===100)return 'cent';
  const T={2:'vingt',3:'trente',4:'quarante',5:'cinquante',6:'soixante'};
  const t=Math.floor(n/10),u=n%10;
  if(t<=6)return T[t]+(u===0?'':u===1?' et un':'-'+FR_U[u]);
  if(t===7)return 'soixante'+(u===1?' et onze':'-'+frNum(10+u));
  if(n===80)return 'quatre-vingts';
  return 'quatre-vingt-'+frNum(n-80);
}

/* ---------- alphabet: [letter, how it is said, example word id or number] ---------- */
const FR_ALPHA=[['a','a','avion'],['b','bé','bateau'],['c','cé','canard'],['d','dé','dauphin'],['e','euh','escargot'],['f','èf','fraise'],
 ['g','gé','girafe'],['h','hache','hibou'],['i','i','ile'],['j','ji','jus'],['k','ka','koala'],['l','èl','lion'],['m','èm','maison'],
 ['n','èn','nuage'],['o','o','orange'],['p','pé','pomme'],['q','ku','#4'],['r','èr','renard'],['s','èss','soleil'],['t','té','tortue'],
 ['u','u','univers'],['v','vé','vache'],['w','double vé','wagon'],['x','iks','taxi'],['y','i grec','yoyo'],['z','zèd','zebre']];

/* ---------- sounds: [id, letters shown, line text, target word ids, spellings a wrong word must not contain] ---------- */
const FR_SONS=[
 ['ou','ou','le son ou, comme loup',['loup','poule','bouche','souris','mouton'],['ou']],
 ['on','on','le son on, comme ballon',['ballon','maison','poisson','camion','champignon','mouton'],['on','om']],
 ['an','an  en','le son an, comme éléphant',['elephant','orange','dent','serpent','pantalon'],['an','en','am','em']],
 ['in','in  ain','le son in, comme lapin',['lapin','sapin','pain','train','raisin','main'],['in','im','ain','ein','un']],
 ['oi','oi','le son oi, comme poire',['poire','etoile','voiture','roi','oiseau','poisson'],['oi']],
 ['ch','ch','le son ch, comme chat',['chat','cheval','chien','chapeau','chaussette','vache','bouche'],['ch']],
 ['eu','eu','le son eu, comme feu',['feu','fleur'],['eu','œ']],
 ['au','au  eau','le son o, comme bateau',['bateau','chapeau','gateau','oiseau','chaussure','manteau'],['au','o']],
 ['e','é','le son é, comme bébé',['bebe','velo','fusee','etoile','elephant'],['é','è','e']],
 ['gn','gn','le son gn, comme montagne',['montagne','champignon','araignee'],['gn']]
];

/* ---------- days, months ---------- */
const FR_DAYS=['lundi','mardi','mercredi','jeudi','vendredi','samedi','dimanche'];
const FR_MONTHS=['janvier','février','mars','avril','mai','juin','juillet','août','septembre','octobre','novembre','décembre'];
const frSlug=s=>s.normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/œ/g,'oe').toLowerCase().replace(/[^a-z0-9]/g,'');

/* ---------- actions (verbs) ---------- */
const FR_VERBS=[['manger','🍽️'],['boire','🥤'],['dormir','😴'],['courir','🏃'],['nager','🏊'],['chanter','🎤'],['danser','💃'],['lire','📖'],
 ['écrire','✍️'],['jouer','⚽'],['cuisiner','🍳'],['pleurer','😢'],['rire','😂'],['peindre','🎨'],['se laver','🛁'],['grimper','🧗']];

/* ---------- opposites (pairs) ---------- */
const FR_OPP=[['grand','petit'],['chaud','froid'],['le jour','la nuit'],['haut','bas'],['ouvert','fermé'],['rapide','lent'],['plein','vide'],
 ['propre','sale'],['content','triste'],['lourd','léger'],['dur','mou'],['jeune','vieux'],['devant','derrière'],['dedans','dehors'],
 ['beaucoup','peu'],['premier','dernier'],['monter','descendre'],['entrer','sortir'],['toujours','jamais'],['gentil','méchant']];

/* ---------- sentences: [sentence, picture] (each picture used once) ---------- */
const FR_SENT=[
 ['Le poisson nage dans la mer.','🐟'],["L'oiseau vole dans le ciel.",'🐦'],["La vache mange de l'herbe.",'🐮'],['Le bébé dort dans son lit.','👶'],
 ['Le train roule très vite.','🚆'],['La fusée va sur la lune.','🚀'],['Le soleil brille.','☀️'],['Il neige en hiver.','❄️'],
 ['Le gâteau est au chocolat.','🎂'],['La pomme est rouge.','🍎'],['Le lapin mange une carotte.','🐰'],['Le chien joue avec la balle.','🐶'],
 ["La grenouille saute dans l'eau.",'🐸'],['Le roi porte une couronne.','🤴'],['Il pleut, prends ton parapluie !','☂️'],['Le bateau flotte sur l’eau.','⛵'],
 ['La tortue marche lentement.','🐢'],['Le singe mange une banane.','🐵'],['Les fleurs sont jolies.','🌸'],['Le feu est très chaud.','🔥'],
 ["L'avion vole au-dessus des nuages.",'✈️'],['La lune brille la nuit.','🌙'],['Le papillon a de belles ailes.','🦋'],["L'escargot porte sa maison sur le dos.",'🐌']
];

/* ---------- plurals: [singular with article, plural with article] ---------- */
const FR_PLUR=[['un chat','des chats'],['un cheval','des chevaux'],['un oiseau','des oiseaux'],['un gâteau','des gâteaux'],['un bateau','des bateaux'],
 ['un jeu','des jeux'],['un journal','des journaux'],['une souris','des souris'],['un nez','des nez'],['un œil','des yeux'],['un ballon','des ballons'],
 ['une fleur','des fleurs'],['un chou','des choux'],['un bijou','des bijoux'],['un genou','des genoux'],['un hibou','des hiboux'],['un clou','des clous'],
 ['un trou','des trous'],['un animal','des animaux'],['un bras','des bras'],['une pomme','des pommes'],['un cadeau','des cadeaux']];

/* ---------- present tense: verb, then the forms for je, tu, il, nous, vous, ils ---------- */
const FR_PRON=['je','tu','il','nous','vous','ils'];
const FR_CONJ=[
 ['être',['suis','es','est','sommes','êtes','sont']],['avoir',['ai','as','a','avons','avez','ont']],
 ['aller',['vais','vas','va','allons','allez','vont']],['faire',['fais','fais','fait','faisons','faites','font']],
 ['finir',['finis','finis','finit','finissons','finissez','finissent']],['prendre',['prends','prends','prend','prenons','prenez','prennent']],
 ['parler',['parle','parles','parle','parlons','parlez','parlent']],['jouer',['joue','joues','joue','jouons','jouez','jouent']],
 ['chanter',['chante','chantes','chante','chantons','chantez','chantent']],['regarder',['regarde','regardes','regarde','regardons','regardez','regardent']],
 ['danser',['danse','danses','danse','dansons','dansez','dansent']],['aimer',['aime','aimes','aime','aimons','aimez','aiment']],
 ['pouvoir',['peux','peux','peut','pouvons','pouvez','peuvent']],['vouloir',['veux','veux','veut','voulons','voulez','veulent']]
];
const frSubj=(p,form)=>p===0&&/^[aeiouéêh]/i.test(form)?"j'":FR_PRON[p]+' ';

/* ---------- passé composé, homophones, agreement: [sentence with ___, right answer, wrong answers...] ---------- */
const FR_AUX=[
 ["Hier, j'___ mangé une pomme.",'ai','suis','as'],['Nous ___ allés au parc.','sommes','avons','sont'],['Elle ___ tombée dans la neige.','est','a','es'],
 ['Tu ___ fini tes devoirs.','as','es','a'],['Ils ___ partis en vacances.','sont','ont','avons'],['Vous ___ regardé un film.','avez','êtes','avons'],
 ['Le chat ___ bu son lait.','a','est','as'],['Je ___ arrivé à l’école.','suis','ai','es'],['Elles ___ venues me voir.','sont','ont','est'],
 ['Nous ___ joué au football.','avons','sommes','avez'],['Il ___ né en été.','est','a','es'],['Tu ___ resté à la maison.','es','as','est'],
 ['Maman ___ préparé le dîner.','a','est','ont'],['Les enfants ___ sortis dans le jardin.','sont','ont','est']
];
const FR_HOMO=[
 ['Il ___ un chien.','a','à'],["Je vais ___ l'école.",'à','a'],['Elle ___ faim.','a','à'],['Nous habitons ___ Paris.','à','a'],
 ['Papa ___ une voiture rouge.','a','à'],['On joue ___ cache-cache.','à','a'],
 ['Le ciel ___ bleu.','est','et'],["J'aime les pommes ___ les poires.",'et','est'],['Mon frère ___ grand.','est','et'],
 ['Le chat ___ le chien jouent ensemble.','et','est'],['Il ___ midi.','est','et'],
 ['Ils ___ dans le jardin.','sont','son'],['Léo prend ___ vélo.','son','sont'],['Les fleurs ___ jolies.','sont','son'],['Elle range ___ cartable.','son','sont'],
 ['Ils ___ un chat.','ont','on'],['___ va au parc ?','On','Ont'],['Les enfants ___ faim.','ont','on'],['Demain, ___ part en vacances.','on','ont'],
 ['___ est ton sac ?','Où','Ou'],['Tu veux une pomme ___ une poire ?','ou','où'],['Je sais ___ il habite.','où','ou'],
 ['Il a perdu ___ clés.','ses','ces'],['Regarde ___ beaux oiseaux là-bas !','ces','ses']
];
const FR_ACC=[
 ['une robe ___','verte','vert','verts'],['des chats ___','noirs','noir','noires'],['une ___ maison','petite','petit','petits'],
 ['des fleurs ___','blanches','blancs','blanche'],['un ___ chien','gros','grosse','grose'],['une voiture ___','bleue','bleu','bleus'],
 ['des filles ___','contentes','contents','contente'],['une ___ idée','bonne','bon','bone'],['un livre ___','intéressant','intéressante','intéressants'],
 ['des garçons ___','heureux','heureuse','heureuxs'],['une ___ fille','gentille','gentil','gentile'],['des ___ arbres','grands','grandes','grand'],
 ['une soupe ___','chaude','chaud','chaudes'],['une ___ chanson','belle','beau','beaux'],['des pommes ___','rouges','rouge','rougent'],
 ['un ___ homme','vieil','vieux','vieille']
];

/* ---------- read and answer: [text, question, right answer, wrong, wrong] ---------- */
const FR_LECT=[
 ["Léa a un petit chat gris. Il s'appelle Pompon. Pompon aime dormir sur le lit.","Comment s'appelle le chat ?",'Pompon','Léa','Gris'],
 ["Ce matin, Tom met ses bottes parce qu'il pleut. Il prend aussi son parapluie jaune.",'Pourquoi Tom met-il ses bottes ?',"Parce qu'il pleut","Parce qu'il fait chaud","Parce qu'il neige"],
 ['Samedi, la famille va à la plage. Les enfants construisent un château de sable. Papa nage dans la mer.','Que font les enfants ?','Un château de sable','Ils nagent','Ils dorment'],
 ['Le boulanger se lève très tôt. Il fait du pain et des croissants pour tout le village.','Que fait le boulanger ?','Du pain et des croissants','Des gâteaux au chocolat','Des pizzas'],
 ['Inès a sept ans. Son frère Hugo a trois ans de plus qu’elle.','Quel âge a Hugo ?','Dix ans','Quatre ans','Sept ans'],
 ['En automne, les feuilles des arbres deviennent rouges et jaunes, puis elles tombent.','Que font les feuilles en automne ?','Elles tombent','Elles deviennent bleues','Elles poussent'],
 ['Max cherche son ballon partout. Enfin, il le trouve sous le canapé du salon.','Où est le ballon ?','Sous le canapé','Dans le jardin','Sur le lit'],
 ['Chloé adore les animaux. Plus tard, elle veut être vétérinaire pour soigner les chiens et les chats.','Quel métier Chloé veut-elle faire ?','Vétérinaire','Boulangère','Pilote'],
 ['Il est huit heures. Nina prend son petit-déjeuner : un bol de lait et une tartine de confiture.','Que mange Nina ?','Une tartine de confiture','Une pomme','Des pâtes'],
 ['Le hibou dort le jour et chasse la nuit. Il a de grands yeux pour voir dans le noir.','Quand le hibou chasse-t-il ?','La nuit','Le matin','À midi'],
 ['Sam a cinq billes. Il en donne deux à sa sœur. Ensuite, il en gagne quatre à la récréation.','Combien de billes Sam a-t-il à la fin ?','Sept','Trois','Neuf'],
 ["Pour faire une crêpe, il faut de la farine, des œufs et du lait. On la cuit dans une poêle chaude.",'Avec quoi cuit-on la crêpe ?','Une poêle','Un four','Une casserole d’eau']
];

/* ---------- what the French voice says between words ---------- */
const FR_PHRASES={
 fr_bonjour:'Bonjour ! On parle français ?',fr_comme:'comme',
 fr_q_ou:'Où est',fr_q_trouve:'Trouve',fr_q_combien:'Combien ?',fr_q_nombre:'Touche le nombre',fr_q_lis:"Lis le mot et touche l'image.",
 fr_q_son:'Trouve le mot avec',fr_q_genre:'Le ou la ?',fr_q_phrase:"Lis la phrase et touche l'image.",fr_q_verbe:"Touche l'action",
 fr_q_contraire:'Quel est le contraire de',fr_q_pluriel:'Choisis le pluriel.',fr_q_apres:"Qu'est-ce qui vient après",fr_q_avant:"Qu'est-ce qui vient avant",
 fr_q_conj:'Choisis le bon verbe.',fr_q_aux:'Avoir ou être ? Choisis le bon mot.',fr_q_homo:'Choisis le bon mot.',fr_q_accord:'Choisis le bon adjectif.',
 fr_q_lisnb:'Lis le nombre et touche le bon chiffre.',fr_q_dictee:'Écris le mot',fr_q_imagier:'Touche une image !',fr_q_alpha:'Touche une lettre !',
 fr_f_oui:'Oui !',fr_f_bravo:'Bravo !',fr_f_super:'Super !',fr_f_tresbien:'Très bien !',fr_f_done:'Tu as réussi ! Bravo !',fr_f_essaie:'Essaie encore !',
 fr_f_ecrit:'Bien écrit !'
};

/* every French line, keyed by the clip file name (called from buildLines in content.js) */
function frLines(L){
  const add=(k,t)=>{if(!(k in L))L[k]=t;};
  Object.keys(FR_PHRASES).forEach(k=>add(k,FR_PHRASES[k]));
  FR_WORDS.forEach(w=>add('fr_w_'+w.id,w.t));
  FR_COLS.forEach(c=>add('fr_c_'+c[0],c[0]));
  for(let n=0;n<=100;n++)add('fr_n_'+n,frNum(n));
  FR_ALPHA.forEach(a=>add('fr_l_'+a[0],a[1]));
  FR_SONS.forEach(s=>add('fr_s_'+s[0],s[2]));
  FR_DAYS.forEach(d=>add('fr_d_'+frSlug(d),d));
  FR_MONTHS.forEach(m=>add('fr_m_'+frSlug(m),m));
  FR_VERBS.forEach(v=>add('fr_v_'+frSlug(v[0]),v[0]));
  FR_OPP.forEach(p=>p.forEach(w=>add('fr_o_'+frSlug(w),w)));
  FR_SENT.forEach((s,i)=>add('fr_ph_'+i,s[0]));
  FR_PLUR.forEach((p,i)=>add('fr_pl_'+i,p[0]+', '+p[1]));
  FR_CONJ.forEach(c=>{const v=frSlug(c[0]);c[1].forEach((f,p)=>{const s=frSubj(p,f)+f;add('fr_cj_'+v+'_'+p,s.charAt(0).toUpperCase()+s.slice(1)+'.');});});
  FR_AUX.forEach((a,i)=>add('fr_px_'+i,a[0].replace('___',a[1])));
  FR_HOMO.forEach((h,i)=>add('fr_ho_'+i,h[0].replace('___',h[1])));
  FR_ACC.forEach((a,i)=>add('fr_ac_'+i,a[0].replace('___',a[1])));
  FR_LECT.forEach((r,i)=>{add('fr_rc_'+i+'_t',r[0]);add('fr_rc_'+i+'_q',r[1]);add('fr_rc_'+i+'_a',r[2]);});
}
