/* Charlie's Playroom: everything the app teaches lives in this file.
   To add things, edit the lists below (or load a content pack from the grown-ups panel).
   Every word or phrase listed here automatically gets a voice line; if no recorded clip
   exists for it yet, the tablet's built-in voice says it instead. */
const APP_VERSION = '2.3.3';
/* The child this copy of the app is for. build.sh makes one app per line of variants.txt and swaps this name in. */
const NAME_DEFAULT="Charlie";
/* Several children sharing one app: names joined with + (e.g. 'Aaryan+Ayah'). Each gets their own profile and progress. */
const PROFILES=NAME_DEFAULT.indexOf('+')>=0?NAME_DEFAULT.split('+').map(s=>s.trim()).filter(Boolean):[];
/* Extra sections for this copy, set by build.sh from variants.txt (e.g. 'fr' adds the French section). */
const FEATURES="fr";
const APP_TITLE=(PROFILES.length?PROFILES.join(' & '):NAME_DEFAULT)+"'s Playroom";
const NUMW=['zero','one','two','three','four','five','six','seven','eight','nine','ten','eleven','twelve','thirteen','fourteen','fifteen','sixteen','seventeen','eighteen','nineteen','twenty','twenty-one','twenty-two','twenty-three','twenty-four','twenty-five','twenty-six','twenty-seven','twenty-eight','twenty-nine','thirty'];
const TENSW=['','','twenty','thirty','forty','fifty','sixty','seventy','eighty','ninety'];
const numWord=n=>n<=30?NUMW[n]:n===100?'one hundred':TENSW[Math.floor(n/10)]+(n%10?'-'+NUMW[n%10]:'');
const LETTERS=[
 ['a','ay','ah','apple','🍎'],['b','bee','buh','ball','⚽'],['c','see','kuh','cat','🐱'],['d','dee','duh','dog','🐶'],
 ['e','ee','eh','egg','🥚'],['f','eff','fuh','fish','🐟'],['g','jee','guh','goat','🐐'],['h','aitch','huh','hat','🎩'],
 ['i','eye','ih','insect','🐛'],['j','jay','juh','jeans','👖'],['k','kay','kuh','key','🔑'],['l','el','luh','lion','🦁'],
 ['m','em','muh','monkey','🐵'],['n','en','nuh','nose','👃'],['o','oh','aw','octopus','🐙'],['p','pee','puh','pig','🐷'],
 ['q','cue','kwuh','queen','👑'],['r','ar','ruh','rabbit','🐰'],['s','ess','suh','sun','☀️'],['t','tee','tuh','tiger','🐯'],
 ['u','you','uh','umbrella','☂️'],['v','vee','vuh','van','🚐'],['w','double you','wuh','wolf','🐺'],['x','ex','ks','box','📦',2],
 ['y','why','yuh','yo-yo','🪀'],['z','zed','zuh','zebra','🦓']
].map(a=>({l:a[0],name:a[1],snd:a[2],word:a[3],emo:a[4],hi:a[5]||0}));
const COLS={
 red:{name:'red',hex:'#E5322D',type:'primary'},
 red_orange:{name:'red-orange',hex:'#F2582B',type:'tertiary'},
 orange:{name:'orange',hex:'#FF8C1A',type:'secondary'},
 yellow_orange:{name:'yellow-orange',hex:'#FFB81C',type:'tertiary'},
 yellow:{name:'yellow',hex:'#FFE01A',type:'primary'},
 yellow_green:{name:'yellow-green',hex:'#A6D31F',type:'tertiary'},
 green:{name:'green',hex:'#2EB84B',type:'secondary'},
 blue_green:{name:'blue-green',hex:'#14A89A',type:'tertiary'},
 blue:{name:'blue',hex:'#2A6FDB',type:'primary'},
 blue_purple:{name:'blue-purple',hex:'#5A4FD1',type:'tertiary'},
 purple:{name:'purple',hex:'#8E3FC6',type:'secondary'},
 red_purple:{name:'red-purple',hex:'#C93A8C',type:'tertiary'}
};
const WHEEL=['red','red_orange','orange','yellow_orange','yellow','yellow_green','green','blue_green','blue','blue_purple','purple','red_purple'];
const MIXES=[
 ['red','yellow','orange'],['yellow','blue','green'],['red','blue','purple'],
 ['red','orange','red_orange'],['yellow','orange','yellow_orange'],['yellow','green','yellow_green'],
 ['blue','green','blue_green'],['blue','purple','blue_purple'],['red','purple','red_purple']
];
const WORDS=[
 {w:'cat',emo:'🐱',syl:['cat'],say:['cat']},
 {w:'sun',emo:'☀️',syl:['sun'],say:['sun']},
 {w:'fish',emo:'🐟',syl:['fish'],say:['fish']},
 {w:'apple',emo:'🍎',syl:['ap','ple'],say:['app','pull']},
 {w:'rabbit',emo:'🐰',syl:['rab','bit'],say:['rab','bit']},
 {w:'flower',emo:'🌸',syl:['flow','er'],say:['flow','er']},
 {w:'monkey',emo:'🐵',syl:['mon','key'],say:['mun','key']},
 {w:'teddy',emo:'🧸',syl:['ted','dy'],say:['ted','dee']},
 {w:'banana',emo:'🍌',syl:['ba','na','na'],say:['buh','nah','nuh']},
 {w:'elephant',emo:'🐘',syl:['el','e','phant'],say:['el','uh','funt']},
 {w:'butterfly',emo:'🦋',syl:['but','ter','fly'],say:['but','ter','fly']},
 {w:'dinosaur',emo:'🦕',syl:['di','no','saur'],say:['die','nuh','sore']},
 {w:'kangaroo',emo:'🦘',syl:['kang','ga','roo'],say:['kang','guh','roo']},
 {w:'umbrella',emo:'☂️',syl:['um','brel','la'],say:['um','brell','uh']},
 /* built-in since 2.1.0 (were the five content packs) */
 {w:'tiger',emo:'🐯',syl:['ti','ger'],say:['tie','ger']},
 {w:'zebra',emo:'🦓',syl:['zeb','ra'],say:['zeb','ruh']},
 {w:'giraffe',emo:'🦒',syl:['gi','raffe'],say:['juh','raff']},
 {w:'penguin',emo:'🐧',syl:['pen','guin'],say:['pen','gwin']},
 {w:'crocodile',emo:'🐊',syl:['croc','o','dile'],say:['crock','uh','dial']},
 {w:'bread',emo:'🍞',syl:['bread'],say:['bread']},
 {w:'milk',emo:'🥛',syl:['milk'],say:['milk']},
 {w:'egg',emo:'🥚',syl:['egg'],say:['egg']},
 {w:'cheese',emo:'🧀',syl:['cheese'],say:['cheese']},
 {w:'water',emo:'💧',syl:['wa','ter'],say:['waw','ter']},
 {w:'carrot',emo:'🥕',syl:['car','rot'],say:['car','rot']},
 {w:'cookie',emo:'🍪',syl:['cook','ie'],say:['cook','ee']},
 {w:'chicken',emo:'🐔',syl:['chick','en'],say:['chick','en']},
 {w:'pizza',emo:'🍕',syl:['piz','za'],say:['peet','suh']},
 {w:'tomato',emo:'🍅',syl:['to','ma','to'],say:['tuh','mah','toe']},
 {w:'spaghetti',emo:'🍝',syl:['spa','ghet','ti'],say:['spuh','get','ee']},
 {w:'hand',emo:'✋',syl:['hand'],say:['hand']},
 {w:'foot',emo:'🦶',syl:['foot'],say:['foot']},
 {w:'nose',emo:'👃',syl:['nose'],say:['nose']},
 {w:'mouth',emo:'👄',syl:['mouth'],say:['mouth']},
 {w:'ear',emo:'👂',syl:['ear'],say:['ear']},
 {w:'finger',emo:'👆',syl:['fin','ger'],say:['fin','ger']},
 {w:'house',emo:'🏠',syl:['house'],say:['house']},
 {w:'door',emo:'🚪',syl:['door'],say:['door']},
 {w:'bath',emo:'🛁',syl:['bath'],say:['bath']},
 {w:'kitchen',emo:'🍽️',syl:['kitch','en'],say:['kitch','en']},
 {w:'tree',emo:'🌳',syl:['tree'],say:['tree']},
 {w:'moon',emo:'🌙',syl:['moon'],say:['moon']},
 {w:'star',emo:'⭐',syl:['star'],say:['star']},
 {w:'cloud',emo:'☁️',syl:['cloud'],say:['cloud']},
 {w:'rain',emo:'🌧️',syl:['rain'],say:['rain']},
 {w:'car',emo:'🚗',syl:['car'],say:['car']},
 {w:'train',emo:'🚆',syl:['train'],say:['train']},
 {w:'truck',emo:'🚚',syl:['truck'],say:['truck']},
 {w:'boat',emo:'⛵',syl:['boat'],say:['boat']},
 {w:'rainbow',emo:'🌈',syl:['rain','bow'],say:['rain','boh']},
 {w:'tractor',emo:'🚜',syl:['trac','tor'],say:['trac','ter']},
 {w:'ladybird',emo:'🐞',syl:['la','dy','bird'],say:['lay','dee','bird']},
 {w:'bicycle',emo:'🚲',syl:['bi','cy','cle'],say:['by','suh','kul']},
 {w:'volcano',emo:'🌋',syl:['vol','ca','no'],say:['vol','kay','no']},
 {w:'happy',emo:'😊',syl:['hap','py'],say:['hap','pee']},
 {w:'sad',emo:'😢',syl:['sad'],say:['sad']},
 {w:'angry',emo:'😠',syl:['an','gry'],say:['ang','gree']},
 {w:'sleepy',emo:'😴',syl:['sleep','y'],say:['sleep','ee']},
 {w:'hungry',emo:'😋',syl:['hun','gry'],say:['hung','gree']},
 {w:'scared',emo:'😨',syl:['scared'],say:['scared']},
 {w:'surprised',emo:'😲',syl:['sur','prised'],say:['sir','prized']}
];
const CVC=[['cat','🐱'],['dog','🐶'],['sun','☀️'],['pig','🐷'],['hat','🎩'],['bus','🚌'],['cup','🥤'],['bed','🛏️'],['fox','🦊'],['hen','🐔'],['van','🚐'],['web','🕸️'],
 ['jam','🍓'],['net','🥅'],['zip','🤐'],['mop','🧹'],['nut','🥜'],['pan','🍳'],['pot','🍲'],['bat','🦇'],['rat','🐀'],
 ['bag','👜'],['bin','🗑️'],['box','📦'],['cap','🧢'],['jet','✈️'],['leg','🦵'],['map','🗺️'],['pen','🖊️'],['pin','📌'],['mug','☕'],['bug','🐛']];
const PHRASES={
 g_hi:'Hi',name_charlie:'Charlie',name_liam:'Liam',name_ll:'Leo and Luca',name_aaryan:'Aaryan',name_ayah:'Ayah',g_who:'Who is playing?',g_play:'What shall we play?',
 g_numbers:'Numbers!',g_letters:'Tap a letter!',g_words:'Tap a word!',g_sounds:'Sounds!',
 q_howmany:'How many?',q_whatis:'What is',q_plus:'plus',q_takeaway:'take away',q_makes:'makes',q_leaves:'leaves',
 q_letscount:"Let's count together!",q_startsound:'What sound does it start with?',
 f_yes:'Yes!',f_great:'Great job!',f_welldone:'Well done!',f_super:'Super!',f_tryagain:'Try again!',
 f_locked:'Finish the first one to open this!',f_another:"Good counting! Let's try another one.",
 f_done:'You did it! Amazing!',f_unlocked:'You opened the next level!',
 f_alpha:'You met every letter! Amazing!',f_allcolours:'You found every colour! Wow!',
 c_tap:'Tap two paints to mix them!',c_findme:'Mix paints to find this colour!',
 p_sixteen:'Sixteen! You did it! Sixteen!',p_thirty:'You counted to thirty! Amazing!'
};
/* phrases added in 2.1.0 */
Object.assign(PHRASES,{
 g_reading:'Reading!',g_spelling:'Spelling!',g_explore:"Let's explore!",g_chart:'Tap a number to hear it!',
 q_find:'Find the word',q_rhymes:'Which one rhymes with',f_rhyme:'rhyme!',q_digraph:'Which one has the sound',
 q_readpick:'Read it, then tap the picture!',q_story:"Let's read a story!",q_aboutstory:'Now, some questions about the story.',
 f_storydone:'You finished the story! Well done!',
 q_spell:'Spell the word',q_myname:'Spell your name!',f_spelled:'You spelled it!',q_trace:'Trace it with your finger!',f_traced:'Lovely tracing!',
 q_whichshape:'Which shape is this?',q_findthe:'Find the',q_sides:'How many sides does it have?',
 q_whichseason:'Which season is this?',q_opposite:'What is the opposite of',q_and:'and',q_aresopp:'are opposites!',
 q_next:'What comes next?',q_missing:'Which number is missing?',q_bigger:'Which number is bigger?',q_smaller:'Which number is smaller?',
 q_before:'What comes just before',q_after:'What comes just after',q_countby:'Counting in steps of',
 q_double:'double',q_halfof:'half of',q_whatgoes:'What goes with',q_tomake:'to make',
 q_times:'times',q_divby:'shared between',q_equals:'equals',q_is:'is',
 q_whattime:'What time is it?',q_itis:'It is',t_oc:"o'clock",t_hp:'half past',t_qp:'quarter past',t_qt:'quarter to',
 q_howmuch:'How much money is this?',m_rand:'rand',m_cents:'cents',
 f_week:'There are seven days in a week.',f_year:'There are twelve months in a year.',f_seasons:'There are four seasons in a year.',
 q_dayafter:'Which day comes after',q_daybefore:'Which day comes before',q_monafter:'Which month comes after',
 q_monbefore:'Which month comes before',q_seasonafter:'Which season comes after'
});
/* ================= added in 2.1.0: ages 4 to 7 ================= */
/* Extra picture words (name: emoji). Used by reading, spelling and quiz games. */
const PICS={
 bee:'🐝',spoon:'🥄',cake:'🎂',snake:'🐍',mouse:'🐭',ring:'💍',king:'🤴',chair:'🪑',bear:'🐻',frog:'🐸',hug:'🤗',red:'🔴',ten:'🔟',
 goat:'🐐',duck:'🦆',sock:'🧦',clock:'⏰',bell:'🔔',shell:'🐚',dish:'🥣',ball:'⚽',snail:'🐌',owl:'🦉',ship:'🚢',sheep:'🐑',shoe:'👟',
 shop:'🏪',chip:'🍟',thumb:'👍',teeth:'🦷',whale:'🐋',wheat:'🌾',brick:'🧱',song:'🎵',bird:'🐦',lion:'🦁',horse:'🐴',plane:'🛩️',
 turtle:'🐢',robot:'🤖',queen:'👸',spider:'🕷️',tongue:'👅',eyes:'👀',cow:'🐄',earth:'🌍',octopus:'🐙',
 key:'🔑',pear:'🍐',rose:'🌹',white:'⚪',seed:'🌱',honey:'🍯',dolphin:'🐬',sea:'🌊',school:'🏫',sunflower:'🌻'
};
/* Sight words in four steps. SIGHT_SAY: how the voice should say the tricky ones. */
const SIGHT=[
 'a I the and is it in to me my we go no up he she on at am can',
 'see you are was said like look come play big red one for this that have with not but they yes do so will what want get here',
 'there where when who why because going away down from good help make now into over then them were your too just about found saw put out day all',
 'friend school people would could many again every after before always mother father brother sister today other first'
].map(s=>s.split(' '));
const SIGHT_SAY={a:'uh',I:'eye'};
/* Letter teams: [letters, how the sound is said, words that have it, letters a wrong answer may not contain] */
const DIGRAPHS=[
 ['sh','shhh',['ship','sheep','shoe','shop','shell','fish','dish'],['sh']],
 ['ch','chuh',['chip','chair','cheese','chicken'],['ch']],
 ['th','thhh',['thumb','teeth','bath','mouth','earth'],['th']],
 ['wh','wuh',['whale','wheat','white'],['w']],
 ['ck','kuh',['sock','clock','duck','brick','truck'],['c','k','q','x']],
 ['ng','nng',['ring','king','song'],['ng','nk']]
];
/* Rhyming families (all picture words). RHYME_NEAR: families that sound too alike to be wrong answers for each other. */
const RHYMES={
 at:['cat','hat','bat','rat'],en:['hen','pen','ten'],in:['pin','bin'],ug:['bug','mug','hug'],og:['dog','frog'],ox:['fox','box'],
 ing:['ring','king'],ock:['sock','clock'],ell:['bell','shell'],ee:['bee','tree','key'],ake:['cake','snake'],oat:['goat','boat'],
 ar:['car','star'],an:['van','pan'],ap:['cap','map'],et:['jet','net'],ain:['rain','train'],oon:['moon','spoon'],
 ouse:['house','mouse'],air:['bear','chair','pear'],ip:['ship','chip','zip'],op:['mop','shop'],ail:['snail','whale'],
 uck:['duck','truck'],ose:['nose','rose'],ed:['bed','red'],ish:['fish','dish']
};
const RHYME_NEAR=[['en','in'],['an','en'],['ar','air']];
/* Sentences to read: [sentence, the picture word that matches]. Short ones first. */
const SENT=[
 ['I see a cat.','cat'],['The dog is big.','dog'],['A pig is in the mud.','pig'],['The sun is hot.','sun'],
 ['I am on the bus.','bus'],['The hen is red.','hen'],['A fox can run.','fox'],['I like my hat.','hat'],
 ['The fish can swim.','fish'],['Look at the moon.','moon'],['The frog can jump.','frog'],['I go to bed.','bed'],
 ['He can kick the ball.','ball'],['The duck is in the water.','duck'],['We play in the rain.','rain'],
 ['The bee is on the flower.','bee'],['My teddy is on the bed.','teddy'],['The monkey likes a banana.','monkey'],
 ['I can see a big tree.','tree'],['The train goes fast.','train'],['The bird is in the tree.','bird'],
 ['A snail is very slow.','snail'],['The elephant is big and grey.','elephant'],['The rabbit likes to eat a carrot.','rabbit'],
 ['The cow gives us milk to drink.','cow'],['The little boat sails on the water.','boat'],
 ['The owl looks for food at night.','owl'],['The butterfly sat on a yellow flower.','butterfly']
];
/* Stories: 4 pages each (art = emoji for the page), then 2 questions [question, right picture, wrong, wrong]. */
const STORIES=[
 {id:'hen',title:'The Little Red Hen',art:['🐔🌱','🌱💧','🌾☀️','🍞🐔'],pages:[
  'A little red hen found some seeds.',
  'She put the seeds in the ground and gave them water.',
  'The seeds grew into tall wheat in the sun.',
  'The hen made warm bread and shared it with her friends.'],
  q:[['What did the hen find?','seed','egg','shell'],['What did the hen make?','bread','cake','pizza']]},
 {id:'cat',title:'Tom and the Mouse',art:['🐱🐭','🐭🛏️','🐱🛏️','🧀🐱🐭'],pages:[
  'Tom the cat saw a little mouse.',
  'The mouse ran under the bed. Tom ran after it.',
  'Tom was too big to fit under the bed.',
  'The mouse gave Tom some cheese, and now they are friends.'],
  q:[['Where did the mouse hide?','bed','box','boat'],['What did the mouse give Tom?','cheese','fish','milk']]},
 {id:'rain',title:'Sam and the Rain',art:['🌧️🏠','☂️','🐸💦','☀️🌈'],pages:[
  'Sam looked out of the window. It was raining.',
  'Sam took a big umbrella and went outside.',
  'A green frog jumped in a puddle. Splash!',
  'Then the sun came out, and Sam saw a rainbow.'],
  q:[['What did Sam take outside?','umbrella','hat','ball'],['What did Sam see at the end?','rainbow','moon','star']]},
 {id:'bear',title:'The Hungry Bear',art:['🐻','🌳🍯','🐝🐝','🐻🍯'],pages:[
  'A brown bear woke up. He was very hungry.',
  'He found a tree full of sweet honey.',
  'The bees said, you may have some if you ask nicely.',
  'The bear said please and thank you, and ate the honey.'],
  q:[['What did the bear find in the tree?','honey','apple','egg'],['Who made the honey?','bee','bird','frog']]},
 {id:'moon',title:'Goodnight, Moon',art:['🌙','⭐⭐⭐','🦉🌳','🌙😴'],pages:[
  'It was night. The moon was big and bright.',
  'The stars came out, one by one.',
  'An owl sat in a tree and said, hoo, hoo.',
  'Mia looked at the moon, closed her eyes, and went to sleep.'],
  q:[['Which bird sat in the tree?','owl','duck','hen'],['What was big and bright?','moon','cloud','rain']]},
 {id:'garden',title:'Ben and the Seed',art:['👦👵','🌱','💧🌱','🌻😊'],pages:[
  'Ben and Gran went into the garden.',
  'Ben put a small seed in the ground.',
  'Every day he gave it water.',
  'One day a big yellow sunflower grew. Ben was so happy!'],
  q:[['What did Ben put in the ground?','seed','ball','egg'],['What grew in the garden?','sunflower','banana','cheese']]},
 {id:'boat',title:'The Little Boat',art:['⛵🌊','💨🌊','🐬⛵','⛵🏠'],pages:[
  'A little boat went out to sea.',
  'The wind blew, and the waves got big.',
  'A dolphin swam up and showed the boat the way.',
  'The little boat got home safely. Thank you, dolphin!'],
  q:[['Who helped the little boat?','dolphin','duck','turtle'],['Where did the boat go?','sea','shop','school']]},
 {id:'friend',title:'Lily Makes a Friend',art:['👧🏫','🚪👧','👦⚽','👧👦😊'],pages:[
  "It was Lily's first day at school. She felt shy.",
  'She stood by the door and watched the others play.',
  'A boy called Max rolled a ball to her and smiled.',
  'Lily rolled it back. Now Lily and Max are friends.'],
  q:[['What did Max roll to Lily?','ball','car','apple'],['Where was Lily?','school','shop','boat']]}
];
/* Shapes: [id, name, fact, sides (0 = no straight sides to count), solid?] */
const SHAPES=[
 ['circle','circle','A circle is round, with no corners.',0,0],
 ['square','square','A square has four sides, all the same length.',4,0],
 ['triangle','triangle','A triangle has three sides.',3,0],
 ['rectangle','rectangle','A rectangle has two long sides and two short sides.',4,0],
 ['oval','oval','An oval looks like an egg.',0,0],
 ['star','star','This star has five points.',0,0],
 ['heart','heart','A heart shape means love.',0,0],
 ['diamond','diamond','A diamond has four sides, and looks like a kite.',4,0],
 ['pentagon','pentagon','A pentagon has five sides.',5,0],
 ['hexagon','hexagon','A hexagon has six sides, like honeycomb.',6,0],
 ['sphere','sphere','A sphere is round, like a ball.',0,1],
 ['cube','cube','A cube has six square faces, like a dice.',0,1],
 ['cone','cone','A cone has a point, like an ice cream cone.',0,1],
 ['cylinder','cylinder','A cylinder looks like a tin can.',0,1],
 ['pyramid','pyramid','A pyramid has a flat bottom and a pointy top.',0,1]
].map(a=>({id:a[0],name:a[1],fact:a[2],sides:a[3],solid:!!a[4]}));
const DAYS=['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'];
const MONTHS=['January','February','March','April','May','June','July','August','September','October','November','December'];
/* Seasons in South Africa (southern hemisphere), in order. */
const SEASONS=[
 ['summer','☀️🏖️','Summer is hot and sunny. In South Africa it starts in December.'],
 ['autumn','🍂','In autumn, the leaves fall from the trees. It starts in March.'],
 ['winter','⛄','Winter is cold. In South Africa it starts in June.'],
 ['spring','🌸','In spring, flowers grow. It starts in September.']
].map(a=>({id:a[0],emo:a[1],fact:a[2]}));
const OPPOSITES=[['hot','cold'],['big','small'],['up','down'],['day','night'],['open','shut'],['fast','slow'],['happy','sad'],['wet','dry'],
 ['full','empty'],['old','new'],['tall','short'],['in','out'],['hard','soft'],['light','dark'],['loud','quiet'],['clean','dirty']];
/* Words that mean nearly the same thing must not be wrong answers for each other. */
const OPP_GROUPS=[['big','small','tall','short'],['day','night','light','dark'],['clean','dirty','old','new','wet','dry'],['fast','slow','loud','quiet']];
/* Knowledge quiz: [question, kind, right, wrong, wrong]. kind p = picture word, c = colour id, n = number. */
const KNOW=[
 ['Which animal says moo?','p','cow','pig','duck'],
 ['Which animal has a very long neck?','p','giraffe','zebra','pig'],
 ['Which animal has black and white stripes?','p','zebra','lion','bear'],
 ['Which animal has a trunk?','p','elephant','horse','lion'],
 ['Which bird cannot fly, but swims very well?','p','penguin','owl','duck'],
 ['Which animal carries its baby in a pouch?','p','kangaroo','monkey','sheep'],
 ['Which animal is called the king of the jungle?','p','lion','mouse','frog'],
 ['Which animal has eight legs?','p','spider','bee','ladybird'],
 ['Which animal carries its house on its back?','p','snail','rabbit','bird'],
 ['Which animal gives us wool?','p','sheep','cow','pig'],
 ['Which insect makes honey?','p','bee','butterfly','ladybird'],
 ['What does a caterpillar turn into?','p','butterfly','bee','bird'],
 ['Which animal lives in the sea?','p','whale','cow','rabbit'],
 ['Which animal hops and has long ears?','p','rabbit','turtle','fish'],
 ['What does a chick hatch from?','p','egg','apple','nut'],
 ['What do you see with?','p','eyes','ear','nose'],
 ['What do you hear with?','p','ear','eyes','foot'],
 ['What do you smell with?','p','nose','hand','ear'],
 ['What do you use to chew your food?','p','teeth','finger','foot'],
 ['How many toes are on one foot?','n',5,4,6],
 ['How many legs does a dog have?','n',4,2,6],
 ['How many legs does a bird have?','n',2,4,6],
 ['What shines in the sky in the daytime?','p','sun','bed','fish'],
 ['What shines in the sky at night?','p','moon','sun','tree'],
 ['What falls from the clouds?','p','rain','flower','car'],
 ['What colour is grass?','c','green','red','blue'],
 ['What colour is a banana?','c','yellow','purple','blue'],
 ['What colour is the sky on a sunny day?','c','blue','green','orange'],
 ['What colour do you get when you mix red and yellow?','c','orange','green','purple'],
 ['How many days are in a week?','n',7,5,10],
 ['What do bees visit to find food?','p','flower','shoe','bus'],
 ['Which one is a fruit?','p','apple','bread','cheese'],
 ['Which one is a vegetable?','p','carrot','cake','egg'],
 ['What do you wear on your feet?','p','shoe','hat','ring'],
 ['What do you use when it rains?','p','umbrella','spoon','ball'],
 ['What tells us the time?','p','clock','door','chair'],
 ['What do we sleep in?','p','bed','bath','bus'],
 ['Which one can fly in the sky?','p','plane','boat','train'],
 ['Which one travels on water?','p','boat','car','bicycle'],
 ['How many wheels does a bicycle have?','n',2,3,4],
 ['How many months are in a year?','n',12,10,7],
 ['How many seasons are in a year?','n',4,2,7]
];
/* every picture word the games can use: name -> emoji (includes words added by packs) */
function picMap(){
 const m={};
 WORDS.forEach(w=>{m[w.w]=w.emo;});CVC.forEach(c=>{if(!m[c[0]])m[c[0]]=c[1];});
 Object.keys(PICS).forEach(k=>{if(!m[k])m[k]=PICS[k];});
 return m;
}
const cap=s=>s.charAt(0).toUpperCase()+s.slice(1);
function buildLines(){
 const L={};
 for(let i=0;i<=100;i++) L['n_'+i]=numWord(i);
 LETTERS.forEach(x=>{L['ln_'+x.l]=x.name;L['ls_'+x.l]=x.snd;L['lw_'+x.l]=x.word;});
 Object.keys(COLS).forEach(id=>{const c=COLS[id];L['c_'+id]=c.name;L['meet_'+id]=cap(c.name)+' is a '+c.type+' colour.';});
 L.c_brown='brown';L.mix_brown='Brown! Try mixing different colours.';
 MIXES.forEach(m=>{L['mix_'+m[0]+'_'+m[1]]=cap(COLS[m[0]].name)+' and '+COLS[m[1]].name+' make '+COLS[m[2]].name+'!';});
 WORDS.forEach(w=>{L['w_'+w.w]=w.w;if(w.syl.length>1)w.say.forEach((s,j)=>{L['s_'+w.w+'_'+j]=s;});});
 CVC.forEach(c=>{L['w_'+c[0]]=c[0];});
 Object.keys(PHRASES).forEach(k=>{L[k]=PHRASES[k];});
 /* 2.1.0: only ever ADD keys below; never change the text of a line that already has a clip */
 const add=(k,t)=>{if(!(k in L))L[k]=t;};
 Object.keys(PICS).forEach(k=>add('w_'+k,k));
 SIGHT.forEach(t=>t.forEach(w=>add('w_'+w.toLowerCase(),SIGHT_SAY[w]||w)));
 DIGRAPHS.forEach(d=>add('dg_'+d[0],d[1]));
 SENT.forEach((s,i)=>add('sn_'+(i+1),s[0]));
 STORIES.forEach(s=>{s.pages.forEach((p,i)=>add('st_'+s.id+'_'+(i+1),p));s.q.forEach((q,i)=>add('sq_'+s.id+'_'+(i+1),q[0]));});
 SHAPES.forEach(s=>{add('sh_'+s.id,s.name);add('shf_'+s.id,s.fact);});
 DAYS.forEach(d=>add('day_'+d.toLowerCase(),d));
 MONTHS.forEach(m=>add('mon_'+m.toLowerCase(),m));
 SEASONS.forEach(s=>{add('sea_'+s.id,s.id);add('seaf_'+s.id,s.fact);});
 OPPOSITES.forEach(p=>p.forEach(w=>add('op_'+w,w)));
 KNOW.forEach((k,i)=>add('k_'+(i+1),k[0]));
 /* 2.3.0: the French section (content-fr.js) */
 if(typeof frLines==='function')frLines(L);
 return L;
}
