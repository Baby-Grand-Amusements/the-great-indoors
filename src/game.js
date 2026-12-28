'use strict';
const $=id=>document.getElementById(id), W=1280,H=720, art={}, clips=[], stage=$('stage');
const {sin,cos,PI,min,max,abs,random,hypot}=Math, TAU=PI*2,clamp=(v,l=0,h=1)=>min(h,max(l,v));
const key='great-indoors-v1',read=k=>{try{return JSON.parse(localStorage.getItem(k))}catch{return null}},write=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch{}};
const fresh=()=>({count:[0,0,0,0,0,0],best:[],room:0,step:0,extra:[false,false,false],channel:0,bait:[0,1,2],visits:0,guests:0});
let save=read(key)||fresh(),opt=read(key+'opt')||{volume:36,fx:55,slow:false},music=new Audio(files.music),ac,noise;
music.loop=true;
function soundStart(){
 if(!ac){
  ac=new AudioContext();noise=ac.createBuffer(1,ac.sampleRate*.6,ac.sampleRate);
  const buf=noise.getChannelData(0);for(let i=0;i<buf.length;i++)buf[i]=random()*2-1;
 }
 if(ac.state==='suspended')ac.resume();
 if(music.paused&&opt.volume)music.play().catch(()=>{});
 volume();
}
function volume(){music.volume=opt.volume/100*(save.room===2&&mode!=='title'?.68:1);music.playbackRate=save.room===2&&mode!=='ending'&&mode!=='title'?.88:1;music.preservesPitch=false}
function tone(f,end,len,g=.08,type='sine',delay=0){
 if(!ac||!opt.fx)return;const t=ac.currentTime+delay,a=ac.createGain(),s=ac.createOscillator();
 s.type=type;s.frequency.setValueAtTime(f,t);s.frequency.exponentialRampToValueAtTime(end,t+len);
 a.gain.setValueAtTime(.00001,t);a.gain.linearRampToValueAtTime(g*opt.fx/100,t+.006);a.gain.exponentialRampToValueAtTime(.00001,t+len);
 s.connect(a).connect(ac.destination);s.start(t);s.stop(t+len+.01)
}
function rustle(hz,dur=.25,loud=.13){
 if(!ac||!opt.fx)return;const s=ac.createBufferSource(),b=ac.createBiquadFilter(),g=ac.createGain(),t=ac.currentTime;
 s.buffer=noise;b.type='bandpass';b.frequency.value=hz;g.gain.value=loud*opt.fx/100;g.gain.exponentialRampToValueAtTime(.0001,t+dur);
 s.connect(b).connect(g).connect(ac.destination);s.start();s.stop(t+dur)
}
function plink(k=1){tone(390*k,910*k,.165,.19);tone(790*k,490*k,.13,.055,'sine',.075)}
function ring(){tone(980,980,1.5,.135);tone(1970,1940,.7,.065);tone(2930,2930,.38,.038)}
function knock(){tone(175,68,.17,.38,'triangle');rustle(500,.085,.29)}
const scenes=['parlor','kitchen','den'],names=['Parlor','Kitchen','Den'];
const species=['Wallflower','Porcelain Perch','Antenna Angler','Fringe Puffer','Sweet Pea Pony','Midnight Ribbon'];
const baits=['Bread','Peas','Spoon','Tassel','Steam','Moonlight'];
const hints=['Cast bread into the wallpaper.','There are peas in the fridge. Try them on the painted harbor.','The silver spoon catches light beautifully. Try the TV.','A fish under the lampshade? Pull the fringe in the parlor.','When the kettle sings, borrow a wisp of steam.','Open the curtains in the den. Something has been eating the moon.'];
const notes=['Hides among the petals. Sneezes every spring.','Goes quiet at the seams. Hand wash only.','Tugs back for as long as you pull. Picks up local stations.','Lives on the edge of the lampshade. Inflates when offended.','Has never met a vegetable it couldn’t impersonate.','Only swims up when nobody is looking at the clock.'];
const icons={
 book:'M3 4 Q8 2 12 5 Q16 2 21 4 V20 Q16 18 12 21 Q8 18 3 20 Z M12 5V21',
 rooms:'M2 11L12 3 22 11 M5 9 V21 H19 V9 M10 21V14H14V21',
 sound:'M3 9H7L12 5V19L7 15H3Z M16 8 Q20 12 16 16 M19 5Q26 12 19 19',
 bait:'M6 4A2 2 0 1 0 10 4A2 2 0 1 0 6 4M8 6V15A6 6 0 0 0 20 15V11L16 15',
 full:'M3 9V3H9M15 3H21V9M21 15V21H15M9 21H3V15'
};
const icon=id=>'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+icons[id]+'"/></svg>';
function btn(text,id,cls='',label=''){return '<button class="'+cls+'" data-action="'+id+'" '+(label?'aria-label="'+label+'" title="'+label+'"':'')+'>'+text+'</button>'}
const red=(t,a)=>btn(t,a,'red'),blue=(t,a)=>btn(t,a,'blue');
const row=(...items)=>'<div class="row">'+items.join('')+'</div>';
const pic=(i,style='')=>'<img class="specimen '+style+'" alt="" src="'+clips[i]+'">';
let mode='title',pane='',clock=0,life=0,room=0,ctx,flash=0,msgLeft=0,holding=false,activePointer=null,spots=[],particles=[],fight={},hover='',endPage=0,endingTime=0;
const total=()=>save.count.filter(Boolean).length;
function persist(){save.room=room;write(key,save)}
// Every catch goes on the board of longest fish. The game does without it if it can't start.
let scores,run,measured;
try{scores=Scorecade.createScores({game:'dills122-great-indoors',boards:{longest:{name:'Longest fish',format:'count',unit:'cm',best:max(0,...save.best)}},text:{askName:'A fine catch! Want it on the board?',rankToday:'You’re #{rank} today.',newBest:'Your longest yet!',kept:'This fish stays off the board.',empty:'No names here yet.',score:'Length'}})}catch{}
function measure(id,length){
 // Only about twenty catches can wait for a name. Until there is one, a shorter fish doesn't push out a longer one.
 if(scores?.latest?.status==='needs-name'&&length<=measured.length)return;
 measured={id,length};run?.finish({longest:length})
}
const recordsButton=()=>scores?blue('Longest fish','records'):'';
function records(){
 const m=scores.latest&&measured,best=scores.best('longest');
 sheet('records','Granddad’s field notes','Longest fish','<div class="records"><div><div class="measured">'+(m?pic(m.id)+'<b>'+species[m.id]+'<br>'+m.length+' cm</b>':'<p>Every fish you land gets measured, nose to tail.'+(best?' The longest so far: <b>'+best+' cm</b>.':'')+'</p>')+'</div><score-entry></score-entry></div><score-board period="all" rows="5"></score-board></div>',row(btn('Journal','book'),red('Back to fishing','close')),true,true)
}
// The name form lets go of the keyboard when it closes. Give it to the way out, unless a press on the page did it.
$('overlay').addEventListener('focusout',e=>{if(pane==='records'&&!e.relatedTarget&&document.activeElement===document.body&&!$('overlay').matches(':active'))$('overlay').querySelector('.red')?.focus()});
function sheet(k,label,h,body,buttons='',closable=true,wide=false){
 pane=k;holding=false;activePointer=null;
 $('overlay').hidden=false;$('hud').inert=true;
 $('overlay').innerHTML='<section class="sheet'+(wide?' wide':'')+'" role="dialog" aria-modal="true" aria-label="'+h+'">'+(closable?btn('×','close','close','Close'):'')+'<small>'+label+'</small><h1>'+h+'</h1>'+body+buttons+'</section>';
 $('overlay').querySelector('button:not(.close),input')?.focus({preventScroll:true})
}
function close(){pane='';$('overlay').hidden=true;$('overlay').innerHTML='';$('hud').inert=false;holding=false}
function say(s,seconds=3){msgLeft=seconds;$('notice').textContent=s;$('notice').hidden=!s}
function task(s='',cls=''){
 const e=$('task');if(e.textContent!==s)e.textContent=s;e.hidden=!s;if(e.className!=='tag '+cls)e.className='tag '+cls
}
function renderUI(){
 const title=mode==='title', end=mode==='ending', free=mode==='idle',has=!!read(key);
 $('title').hidden=!title;
 $('title').innerHTML=title?btn(has?'Continue':'Go fishing',has?'resume':'new','red go')+row(has?btn('New game','reset','plain'):'',btn('How to play','help','plain'),btn('Sound','settings','plain')):'';
 $('tools').innerHTML=title?'':btn('?','help','blue','How to play')+btn(icon('sound'),'settings','blue','Settings')+(document.fullscreenEnabled?btn(icon('full'),'full','blue','Full screen'):'');
 $('left').innerHTML=free?blue(icon('rooms')+names[room]+'  ▾','map'):(!title&&!end?blue('‹  Stop fishing','cancel'):'');
 $('tackle').innerHTML=free?btn(icon('bait')+baits[save.bait[room]],'bait')+blue(icon('book')+total()+'/6'+(guestTotal()?' ✧':''),'book'):'';
 $('end').hidden=!end;task();if(free)guide();volume();
}
function guide(){
 const g=['Tap the ripples to cast','Lift the loose wallpaper','Open the fridge for bait','Cast into the painted harbor','Check the little boat','Tune the TV with the top dial','Cast into the television','Tap the other float','Find the hidden fish in your journal'];
 const where=[0,0,1,1,1,2,2,2,0];
 let text=save.step===8&&total()===6?'All six found! Open your journal.':save.step<8&&where[save.step]!==room?'Go to the '+names[where[save.step]]+'. Tap '+names[room]+' above.':g[save.step];
 if(room===2&&save.channel!==2)text=save.channel===0?'Turn the TV’s top dial':'Turn the top dial again';
 if(isRare()&&save.step!==8&&canCast()&&!hintSpot()&&!save.count[room+3])text='Cast with '+baits[room+3].toLowerCase()+' in the ripples';
 if(room===1&&save.step===3&&isRare())text='Choose peas to catch the perch';
 if(room===2&&save.step===6&&save.channel===2&&isRare())text='Choose the spoon to catch the angler';
 if(save.step===0&&save.bait[0]===3)text='Cast with bread to find the Wallflower';
 task(text)
}
function go(r){
 resetGuests();
 room=r;mode='idle';life=0;odd=0;oddTime=0;oddNext=7+random()*5;noiseTime=0;holding=false;particles=[];say('');close();flash=1;persist();renderUI();stage.style.cursor='default';
}
function start(){
 miss=0;second=0;previousGuest.fill(-1);
 save=fresh();go(0);
 sheet('intro','Saturday, just after tea','Granddad hands you a rod.',
 '<p>“The best fishing around here is in the parlor. Mind the wallpaper. Your gran put it up in 1973.”</p><p>Find the <b>ripples</b> and tap once to cast. Wait for the float to go under, then <b>press and hold</b> anywhere on the picture.</p>',row(red('Try the wallpaper','introDone')),false)
}
function journal(){
 const entries=species.map((n,i)=>btn(pic(i,save.count[i]?'':'locked')+(save.count[i]?n:'Unknown catch')+'<small>'+names[i%3]+'</small>','entry'+i,'entry')).join('');
 sheet('book','Granddad’s field notes','Fishing journal  '+total()+' / 6','<div class="ledger">'+entries+'</div>',row(blue('Guest book '+guestTotal()+'/9','guests'),recordsButton(),btn(total()===6&&save.step===8?'A new note!':'Read the clues','log'),save.step===8?red('See the ending','ending'):red('Back to fishing','close')),true,true)
}
function logbook(){
 const lines=['Granddad has fished in this house for 37 years. He says the Wallflower likes bread.','Behind the flowers, the sea. Someone has painted a lighthouse underneath. Lift the corner.','The little harbor is Bellwater, where Granddad grew up. Find the matching tiles in the kitchen.','The painted boats move whenever I blink. A porcelain fish stops at every seam.','One tiny boat made it to shore. There’s something silver inside.','The spoon from the boat has our initials on it. Turn the top dial in the den until you find the parlor.','The TV is showing our parlor underwater. Try fishing with the spoon.','A second line has appeared. Someone at the other end is waiting for a bite.','Bellwater is still out there. I met Granddad on the other end of the line, years before I was born.'];
 sheet('log','Saturday’s notes','The Bellwater mystery','<p>'+lines[save.step]+'</p>'+(total()===6&&save.step===8?'<p><b>In tiny handwriting, dated 1973</b><br>“Caught six fish with my grandkid today. Can’t wait to meet them.”</p>':''),row(red('Journal','book')))
}
function mapRoom(){
 sheet('map','Granddad’s house','Where to fish?',row(...names.map((n,i)=>save.step>=[0,2,5][i]?btn(n,'room'+i,i===room?'blue':''):'<button disabled>'+n+' ✧</button>'))+'<p>'+(save.step<2?'Find what’s beneath the wallpaper to visit the kitchen.':save.step<5?'Find the silver spoon to visit the den.':'The clock has stopped at midnight.')+'</p>',row(btn('Title screen','home'),red('Keep fishing','close')))
}
function tackle(){
 let b=save.bait[room];
 sheet('bait','In your tackle box',baits[b],'<p>'+hints[b]+'</p>',row(btn(baits[room],'use'+room),save.extra[room]?red(baits[room+3],'use'+(room+3)):btn('Hidden bait hint','entry'+(room+3))))
}
function settings(){
 sheet('settings','Options','By the fireside',
 '<label>Music <input type="range" id="volume" value="'+opt.volume+'"></label><label>Effects <input type="range" id="fx" value="'+opt.fx+'"></label><label>Gentle fishing <input type="checkbox" id="slow" '+(opt.slow?'checked':'')+'></label><p>Gentle fishing gives you longer to react and keeps hooked fish on the line.</p>',row(mode!=='title'?btn('Title screen','home'):'',red('Done','close')))
}
function help(){
 sheet('help','A note from Granddad','Fishing indoors','<p>Tap a ripple to cast. Wait for the float to sink, then press and hold anywhere on the scene to hook the fish.</p><p><b>Loose line?</b> Hold to reel. <b>Tight line?</b> Let go before the red gauge fills. Bring the fish all the way in.</p><p>Tap gold glints between casts. Visitors can’t hurt your catch. Find their clues in the journal. Tap the room name to travel. Use the sound menu for gentle fishing.</p><p><i>Mouse, touch or Space to fish. Esc to pause.</i></p>',row(red('Got it','close')))
}
document.addEventListener('input',e=>{let k=e.target.id;if(['slow','fx','volume'].includes(k)){opt[k]=k==='slow'?e.target.checked:+e.target.value;write(key+'opt',opt);soundStart();if(k==='fx')tone(450,280,.11,.1)}})
document.addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b||b.disabled)return;const a=b.dataset.action;soundStart();tone(410,280,.065,.088,'triangle');
 if(a==='guests')return guestBook();
 if(a.startsWith('guest'))return guestPage(+a.at(-1));
 if(a==='party'){
  close();go(room);party=7;ring();tone(129,61,.17,.2,'triangle',2);say('The camera asks everyone to hold still. Nobody does.',4.8);return
 }
 if(a.startsWith('room'))return go(+a.at(-1));
 if(a.startsWith('entry')){
  let i=+a.at(-1),known=save.count[i]>0;
  return sheet('entry',names[i%3]+' waters',known?species[i]:'Field sketch',pic(i,known?'big':'locked big')+'<p>'+(known?notes[i]+'<br><b>'+save.count[i]+' caught · Best '+save.best[i]+' cm</b>':hints[i])+'</p>',row(blue('Journal','book'),red('Back to fishing','close')))
 }
 if(a.startsWith('use')){save.bait[room]=+a.at(-1);go(room);return}
 switch(a){
 case 'gentle':opt.slow=true;write(key+'opt',opt);close();break;
 case 'new':start();break;
 case 'reset':sheet('reset','Start over','A fresh Saturday?','<p>This clears your catches and story progress.</p>',row(btn('Cancel','close'),red('Start over','new')));break;
 case 'resume':go(save.room);break;
 case 'introDone':close();break;
 case 'help':help();break;
 case 'settings':settings();break;
 case 'full':if(document.fullscreenElement)document.exitFullscreen();else $('game').requestFullscreen().catch(()=>{});break;
 case 'home':close();mode='title';say('');renderUI();break;
 case 'map':mapRoom();break;
 case 'bait':tackle();break;
 case 'log':logbook();break;
 case 'book':journal();break;
 case 'records':records();break;
 case 'close':close();break;
 case 'cancel':sheet('cancel','Take a break','Bring in your line?','<p>You can cast again right away.</p>',row(btn('Keep fishing','close'),red('Leave this cast','back')));break;
 case 'back':go(room);break;
 case 'ending':close();mode='ending';endPage=0;endingTime=0;say('');renderUI();showEnd();break;
 case 'more':endPage++;showEnd();break;
 case 'answer':save.step=8;persist();close();mode='ending';endPage=0;endingTime=0;renderUI();showEnd();break;
 }
})
function showEnd(){
 let copy=['Across the water, a boy in a familiar hat feels a tug. He has been trying to catch something in your living room since 1973.','“Granddad, is that you?”\nThe boy squints. “Not yet.”','Back in the parlor, Granddad folds his paper. “Good. I always wondered who was on the other end.”'];
 $('end').innerHTML='<p>'+copy[endPage].replace('\n','<br>')+'</p>'+row(...(endPage<2?[red('Continue','more')]:[blue('Title screen','home'),btn('Journal','book'),red('Keep fishing','room0')]));
 if(!endPage){flash=1;ring()}
}
const rippleXY=[[720,241],[584,239],[640,306]];
const rareXY=[[887,324],[758,247],[758,245]];
const helpers=[
 [[172,400,120,'paper'],[255,116,91,'picture'],[367,251,69,'lamp'],[411,392,38,'tea'],[1195,320,120,'door'],[531,320,77,'tear']],
 [[110,409,91,'kettle'],[1189,338,117,'fridge'],[964,203,71,'boat'],[659,349,58,'tap'],[980,76,61,'beacon'],[353,391,71,'tomato']],
 [[959,186,46,'dial'],[960,252,40,'volume'],[130,78,66,'moon'],[1195,282,86,'shade'],[638,300,179,'screen']]
];
let odd=0,oddTime=0,oddNext=12,serial=0,noiseTime=0,second=0,miss=0,point=[630,280],lastTap=-1;
function isRare(){return save.extra[room]&&save.bait[room]===room+3}
function canCast(){return room===0||room===1&&save.step>=3||room===2&&save.channel===2&&save.step!==7}
function target(){return (isRare()?rareXY:rippleXY)[room]}
function hintSpot(){
 if(room===0&&save.step===1)return 'tear';
 if(room===0&&save.step===2)return 'door';
 if(room===1&&save.step===2)return 'fridge';
 if(room===1&&save.step===4)return 'boat';
 if(room===2&&save.channel!==2)return 'dial';
 return ''
}
function hits(x,y){
 if(mode!=='idle')return '';
 if(room===2&&save.step===7&&hypot(x-635,y-410)<118)return 'other';
 const [u,v]=target();if(canCast()&&hypot(x-u,y-v)<103)return 'cast';
 const guest=guestHit(x,y);
 if(guest>=0&&!(hintSpot()&&helpers[room].some(([a,b,r,k])=>k===hintSpot()&&hypot(x-a,y-b)<r)))return 'guest'+guest;
 let a=helpers[room].find(([a,b,r,k])=>hypot(x-a,y-b)<r&&(k!=='tear'||save.step>0));return a?a[3]:''
}
function strange(n,d=4){
 odd=n;oddTime=d;oddNext=life+12+random()*8;
 tone(87,48,.9,.09);if(n===1)tone(475,172,.32,.07,'triangle');if(n===2)knock()
}
function secret(i){
 save.extra[i]=true;save.bait[i]=i+3;go(i);ring();
 sheet('found','Hidden bait',baits[i+3],'<p>'+['One gold tassel comes loose. The other tassels curl up like toes.','You tie a knot in the steam. The kettle whistles through its teeth.','A strand of moonlight winds onto your reel. Outside, the moon gets a little smaller.'][i]+'</p><p>Try it on the '+['wallpaper','tiles','underwater channel'][i]+'.</p>',row(red('Use it','close')),false)
}
function act(k){
 if(party){party=0;say('');return}
 if(k.startsWith('guest')){visit(+k.at(-1),true);return}
 const s=save.step;
 if(k==='cast'&&canCast())return cast();
 arrival=null;
 plink(.72);
 switch(k){
 case 'paper':
  if(save.step>=6&&save.visits===0){
   save.visits++;persist();rustle(750,.56,.55);
   return sheet('delivery','Granddad puts down the paper','“Was that the fish?”','<p>“If he calls again, tell him I’ve already had a Tuesday this week. He can leave it with the neighbors.”</p>',row(red('Right you are','close')),false)
  }
  rustle(1750,.47);say(['“One knock is polite. Two is rude. Wait for the float to sink.”','“Wallpaper’s coming off? Good. Been meaning to do that.”','“That house by the lighthouse was ours. Mind the tide.”','“The paper’s a day early. Says we’re having peas.”','“Boats rarely park in the kitchen. Look inside.”','“Don’t let the television watch you too long.”','“Give it a little tug. See what it does.”','“Answer it, would you? I’m in the middle of the crossword.”','“I never did catch that paperboy.”'][s],5);break;
 case 'picture':houseDream(0);ring();say('Bellwater, 1973. There’s salt on the glass.');break;
 case 'door':if(s>=2)go(1);else say('“Catch something before supper, will you?”');break;
 case 'tea':strange(1);say('The tea blinks first.');break;
 case 'lamp':case 'kettle':case 'moon':
  if(s<[1,3,6][room]){say(['Something rustles in the fringe. Come back after your first catch.','It won’t boil while the fridge is open. Better get the peas.','The moon is watching the television. Try the top dial first.'][room]);return}
  if(room===1)tone(660,1300,.67,.065);
  return secret(room);
 case 'tear':
  if(s===1){save.step=2;persist();guide()}
  rustle(1100,.52,.4);
  return sheet('discovery','Under the wallpaper','Bellwater, 1973','<p>Behind the flowers is a whole little town. The lighthouse flashes. A boat the size of your thumbnail sails straight off the wall.</p><p>“Check the tiles in the kitchen,” says Granddad. “They’re downstream.”</p>',row(btn('Stay here','close'),red('To the kitchen','room1')),false);
 case 'fridge':
  if(s===2){save.step=3;go(1);strange(2,5);return sheet('fridge','Inside the icebox','A bag of frozen peas','<p>Something knocks from inside the fridge. You knock back. A bag of peas slides under the door.</p><p>The fish on the tiles moves in bursts. <b>Reel when it stops at a seam.</b></p>',row(red('Take the peas','close')),false)}
  strange(2);say('Three knocks. Then a very small, very cold “Thank you.”');break;
 case 'boat':
  if(s===4){save.step=5;persist();guide();ring();return sheet('boat','Special delivery','A silver teaspoon','<p>The boat has brought you a spoon. Your initials are on the handle. In the bowl you see your reflection, a little older, waving.</p><p>The TV clicks on in the den. It’s midnight already.</p>',row(btn('Stay here','close'),red('To the den','room2')),false)}
  say(s<4?'The boat is waiting for the tide. Try catching a perch.':'“One passenger, no luggage,” says a voice the size of an ant.');break;
 case 'tap':houseDream(1);strange(3);say('The water is running up.');break;
 case 'tomato':strange(2);say('“You’re not ripe either,” says the tomato.');break;
 case 'beacon':ring();say('The harbor light flashes twice. The fridge answers.');break;
 case 'dial':
  if(s===7){say('Something is tugging at the other float.');break}
  save.channel=(save.channel+1)%3;noiseTime=.32;rustle(2250,.42,.48);
  if(save.channel===2&&s===5)save.step=6;
  if(save.channel===1){tone(96,74,.6,.15,'triangle',.28);tone(158,85,.31,.12,'triangle',.95)}

  persist();guide();say(['Channel 0. Nothing on but snow.','“Is your grandfather in?”','Channel 2. That’s your parlor.'][save.channel],3);break;
 case 'screen':if(save.channel===1){tone(124,65,.42,.09,'triangle');say('“Tell him his Tuesday is ready.”')}else say(save.channel===0?'Turn the upper dial.':'The chair is still warm.');break;
 case 'volume':strange(4);tone(275,83,.52,.13,'triangle');tone(302,92,.65,.11,'triangle',.12);say('For a moment you hear the room next Saturday.');break;
 case 'shade':houseDream(2);ring();say('Someone upstairs is trying to catch a moth.');break;
 case 'other':second++;knock();if(second<3){say('Knock back. '+second+' of 3');return}
  second=0;say('');return sheet('line','The other end','Someone is fishing for you.','<p>There’s a scrap of newspaper tied to the hook. Tomorrow’s date. On the back, a child has written, “Is anybody there?”</p>',row(red('Tug twice','answer')),false)
 default:if(!k)say(canCast()&&!hintSpot()?'Try the moving rings, or look for a gold glint.':'Look for a gold glint.',1.8)
 }
}
function cast(){
 run=scores?.start();arrival=null;dream=null;scheduledCast=.55+random()*1.55;
 let id=save.bait[room];holding=false;mode='cast';life=0;odd=0;say('');fight={id,xy:target(),wait:1.95+random()*.75,stage:0,progress:0,tension:0,phase:'rest',remaining:0,click:0,hook:0,streak:0,reel:0,elapsed:0,perfect:true};
 renderUI();tone(180,510,.22,.12,'triangle');rustle(2800,.25);task('Casting…')
}
function hook(){
 mode='play';life=0;holding=true;fight.dreamAt=random()<.55?4+random()*1.7:0;fight.remaining=room===2?1.25:1.65;
 burst(...fight.xy,20);plink(1.25);tone(210,94,.35,.12,'triangle');task('Hold to reel','reel')
}
function down(k){
 if(pane)return;
 if(mode==='idle')return act(k);
 if(mode==='cast'&&life>.45){return fail('Too soon! Wait for the float to sink.')}
 if(mode==='bite')return hook();
 if(mode==='play')holding=true
}
function fail(reason){
 if(opt.slow&&mode==='cast'){say('Wait until it sinks.');return}
 miss++;go(room);tone(263,61,.46,.16,'triangle');say(reason,3);if(miss===2&&!opt.slow)sheet('offer','No rush','Try gentle fishing?','<p>The fish will wait for you, and your line won’t break. You can switch back in the sound menu.</p>',row(btn('Keep trying','close'),red('Gentle fishing','gentle')))
}
function caught(){
 const i=fight.id,first=!save.count[i],length=Math.round([24,32,55,42,14,89][i]*(.82+random()*.4)*(fight.perfect?1.15:1));
 save.count[i]++;save.best[i]=max(save.best[i]||0,length);miss=0;
 if(i===0&&save.step===0)save.step=1;
 if(i===1&&save.step===3)save.step=4;
 if(i===2&&save.step===6){save.step=7;second=0}
 persist();mode='land';life=0;holding=false;ring();burst(760,308,40);task('Landed!','reel');
 fight.length=length;fight.first=first;measure(i,length);
}
function reward(){
 const {id:i,length,perfect,first}=fight;
 go(room);
 let line=['A corner of paper peels away. There’s a light on behind it.','The tile rings like a dinner plate. Something glints in the little boat.','You lift the fish out. Another line drops from the ceiling. It has its own float.','The lamp looks terribly undressed.','The kettle sneezes. Five identical ponies wave from the spout.','For a second, every star outside goes dark.'][i];
 sheet('catch',length+' cm  ·  '+(perfect?'Perfect catch':'Landed')+'  ·  '+total()+' of 6',species[i],pic(i,'big')+'<p>'+(first?line:notes[i])+'</p>',row(btn('Journal','book'),recordsButton(),red(first&&i<3?['Look closer','Check the harbor','Follow the line'][i]:'Keep fishing','close')),false)
}
function fishing(dt){
 const f=fight;
 if(mode==='cast'){
  if(life>.42&&!f.stage){f.stage++;burst(...f.xy,13);plink();task('Wait for the float to sink…')}
  if(f.stage<3&&life>f.wait-(f.stage===1?1.17:.56)){f.stage++;f.hook=.26;knock()}
  f.hook=max(0,f.hook-dt);
  if(life>f.wait){mode='bite';life=0;burst(...f.xy,14);plink(1.5);task('Bite! Press and hold','alert')}
 }else if(mode==='bite'){
  if(life>2.1&&save.count[f.id]&&!opt.slow)fail('It got away. Hold as soon as the float sinks.')
 }else if(mode==='play'){
  const slow=opt.slow?.72:1;
  f.elapsed+=dt;f.remaining-=dt*slow;
  if(f.remaining<=0){
   if(f.phase==='rest'){
    f.phase='pull';f.remaining=room===2?.45+min(1.8,f.streak):(.85+random()*.45+(f.id>=3?.17:0));
    f.streak=0;f.stops=(f.stops||0)+1;tone(190,76,.3,.15,'triangle');rustle(930,.24,.22)
   }else{
    f.phase='rest';f.remaining=room===0?1.45+random()*.75:room===1?1+random()*.47:1.18+random()*.57;
    plink(.64)
   }
  }
  const pull=f.phase==='pull';
  if(holding&&pull){
   f.tension+=dt*(room===0?.93:1.14)*slow;
   if(f.tension>.4)f.perfect=false;
   if(f.tension>=1&&!opt.slow)return fail('Line snapped! Let go when the rod bends.');
   f.tension=min(f.tension,1);
  }else f.tension=max(0,f.tension-dt*(holding?.23:.99));
  if(holding&&!pull){
   f.streak+=dt;
   f.progress+=dt/(3.9+room*.75+(f.id>=3?1.3:0));
   f.reel+=dt*9;
   if(f.progress>=1)return caught();
  }else if(!holding&&!pull){f.streak=max(0,f.streak-2.5*dt);if(f.elapsed>1&&!opt.slow)f.progress=max(0,f.progress-.035*dt)}
  f.click-=dt;
  if(holding&&f.click<=0){f.click=pull?.065:.108;tone(pull?119:510,pull?67:235,.062,.13,'triangle');rustle(pull?530:3500,.06,.2)}
  if(pull)task(room===2?'It’s pulling back! Let go!':'Let go!', 'alert');
  else if(f.remaining<.28)task('Ease off…');
  else task(room===1?'At a seam! Hold to reel':'Hold to reel','reel')
 }else if(mode==='land'&&life>1.05)reward()
}
const ink='#071e27',cream='#ffefb4',gold='#ffc25b',redInk='#d73d15';
function line(fn,color,w){ctx.beginPath();fn();ctx.lineWidth=w;ctx.strokeStyle=color;ctx.stroke()}
function oval(x,y,w,h,c,b='',sw=2){
 ctx.beginPath();ctx.ellipse(x,y,w,h,0,0,TAU);
 if(c){ctx.fillStyle=c;ctx.fill()}if(b){ctx.lineWidth=sw;ctx.strokeStyle=b;ctx.stroke()}
}
function box(x,y,w,h,r,c,b=''){ctx.beginPath();ctx.roundRect(x,y,w,h,r);if(c){ctx.fillStyle=c;ctx.fill()}if(b){ctx.lineWidth=3;ctx.strokeStyle=b;ctx.stroke()}}
function poly(p,c,b){ctx.beginPath();for(let [x,y] of p)ctx.lineTo(x,y);ctx.closePath();ctx.fillStyle=c;ctx.fill();if(b){ctx.strokeStyle=b;ctx.lineWidth=2;ctx.stroke()}}
function star(x,y,r,c=cream){
 ctx.save();ctx.translate(x,y);ctx.rotate(.12*sin(clock*2+x));ctx.shadowColor='#ef6800';ctx.shadowBlur=10;poly([[0,-r],[-.22*r,-r*.17],[-.8*r,0],[-.2*r,r*.19],[0,r],[.2*r,.18*r],[.8*r,0],[.2*r,-r*.2]],c,ink);ctx.restore()
}
function glow(x,y,r,a){
 const grad=ctx.createRadialGradient(x,y,1,x,y,r);grad.addColorStop(0,'rgba(255,222,115,'+a+')');grad.addColorStop(1,'#ffa94400');ctx.fillStyle=grad;ctx.fillRect(x-r,y-r,r*2,r*2)
}
function burst(x,y,n){
 for(let j=0;j<n;j++)particles.push({x,y,dx:random()*380-190,dy:-100-random()*280,t:.35+random()*.52,r:random()*4+2})
}
function rings(x,y,size,flat=.48){
 for(let j=0;j<3;j++){
  let t=(clock*.54+j/3)%1;ctx.save();ctx.globalAlpha=(1-t)*.96;
  oval(x,y,(.15+t)*size,(.15+t)*size*flat,'',ink,6);oval(x,y,(.15+t)*size,(.15+t)*size*flat,'',cream,3.3);ctx.restore()
 }
}
function float(x,y,k=1){
 ctx.save();ctx.translate(x,y);ctx.scale(k,k);ctx.rotate(.13*sin(clock*4));
 oval(0,-23,4,7,'',ink,5);oval(0,-23,4,7,'',cream,2);oval(0,0,19,19,redInk,ink,4);
 line(()=>{ctx.moveTo(-17,-2);ctx.quadraticCurveTo(0,5,17,-2)},cream,7);oval(-6,-10,3,3,cream);
 ctx.restore()
}
const frames=[[0,0,524,490,504,280],[530,0,472,490,443,275],[1015,0,521,490,422,290],[16,520,465,494,430,705],[552,506,425,518,388,650],[1000,520,536,500,502,680]];
function fish(i,x,y,size,angle=0){
 let [sx,sy,w,h,mx,my]=frames[i];ctx.save();ctx.translate(x,y);ctx.rotate(angle);ctx.scale(size/500,size/500);
 ctx.drawImage(art.fish,sx,sy,w,h,-mx,sy-my,w,h);ctx.restore()
}
function rod(x,y,tug=0,slack=0,cast=0){
 const j=sin(clock*32)*tug*3,px=976+j+cast*56,py=417+sin(clock*2)*4+tug*17+cast*45;
 const bx=px+59,by=py+40,tx=bx-202-119*tug+cast*142,ty=by-215+48*tug-104*cast+j;
 const shaft=()=>{ctx.moveTo(bx,by);ctx.quadraticCurveTo(bx-108,by-206-112*tug,tx,ty)};
 const wire=()=>{ctx.moveTo(tx,ty);ctx.quadraticCurveTo((tx+x)/2,(ty+y)/2+slack,x,y)};
 line(wire,'#142429bd',5.5);line(wire,tug>.93?'#ffa060':cream,3);
 line(shaft,ink,13);line(shaft,'#bf5219',8);ctx.save();ctx.translate(-1,1);line(shaft,gold,2.2);ctx.restore();
 for(let t of [.24,.51,.79,1]){
  const a=(1-t)**2,b=2*(1-t)*t,d=t*t;
  oval(a*bx+b*(bx-108)+d*tx,a*by+b*(by-206-112*tug)+d*ty,4,5,cream,ink,2)
 }
 ctx.drawImage(art.handle,px,py,335,335)
}
function eye(x,y,r){
 let open=clamp(6*abs(sin(clock*1.33+x*.012)),.05,1);
 ctx.save();ctx.translate(x,y);ctx.scale(1,open);ctx.rotate(-.08);
 oval(0,0,r,r*.75,cream,ink,3);let a=Math.atan2(point[1]-y,point[0]-x);
 let u=.29*r*cos(a),v=.17*r*sin(a);oval(u,v,.52*r,.56*r,'#bb5a26',ink,2);
 oval(u,v,r*.26,r*.39,ink);oval(u-3,v-3,r*.095,r*.11,'white');ctx.restore()
}
function tear(x,y,w){
 ctx.save();ctx.translate(x,y);ctx.scale(w/150,w/150);ctx.shadowBlur=6;ctx.shadowColor=ink;
 ctx.save();poly([[-72,-25],[-49,-52],[-20,-45],[9,-65],[24,-54],[64,-34],[55,-18],[74,3],[42,48],[10,36],[-22,59],[-42,26],[-71,12]],ink,cream);
 ctx.clip();ctx.drawImage(art.port,1000,0,655,531,-81,-71,168,137);ctx.restore();
 poly([[-72,-25],[-50,-51],[-19,-45],[-52,-23],[-83,-10]],cream,ink);poly([[42,48],[74,3],[75,30],[58,52],[13,71]],'#f1ce88',ink);
 ctx.restore()
}
function tv(){
 ctx.save();ctx.beginPath();ctx.moveTo(330,105);ctx.bezierCurveTo(428,65,811,75,863,105);ctx.bezierCurveTo(935,135,934,442,871,483);ctx.bezierCurveTo(818,527,397,527,318,483);ctx.bezierCurveTo(261,447,255,139,330,105);ctx.closePath();ctx.clip();
 if(noiseTime>0||save.channel===0){
  ctx.fillStyle='#283939';ctx.fillRect(253,70,722,449);
  for(let i=0;i<1700;i++){ctx.fillStyle=i%2?'#a1c5b6':'#152228';ctx.fillRect(255+random()*689,74+random()*448,random()*35,2+random()*5)}
 }else if(save.channel===1){
  const lean=sin(clock*1.65)*7;
  ctx.drawImage(art.visitor,192+lean,60+lean,814,467);
  if(sin(clock*2.26)>.928)ctx.drawImage(art.visitor,192+lean,70+lean,814,467);
  ctx.fillStyle='#123a321c';ctx.fillRect(253,70,723,449);
 }else{
  for(let i=0;i<14;i++)oval(334+(i*133)%561,484-((clock*(22+i)+i*38)%408),2+i%6,2+i%6,'','#deffef98',1.6)
 }
 for(let y=69;y<525;y+=5){ctx.fillStyle='#03171935';ctx.fillRect(254,y,695,1.6)}
 ctx.fillStyle='#e5ffff14';ctx.fillRect(290,80+(clock*72)%411,650,6);
 ctx.restore()
}
function scene(){
 ctx.drawImage(art[scenes[room]],0,0,W,H);
 if(room===0){
  glow(357,257,147,.16+sin(clock*2)*.04);
  if(save.step>=1)tear(531,320,142);
  if(odd===1){eye(409,384,14);if(save.step>=1){eye(1014,47,20);eye(1033,266,21);eye(557,60,21)}}
  if(save.step>=2)glow(248,84,80,.47*(sin(clock*3)+1));
 }else if(room===1){
  for(let i=0;i<4;i++){let t=(clock*.38+i*.25)%1;oval(107+23*sin(t*8),352-t*102,5+t*13,6+t*15,'','#fff5c3'+Math.floor(160*(1-t)).toString(16).padStart(2,'0'),2)}
  if(odd===2){eye(1190,231,39);eye(353,356,13);eye(397,413,13)}
  if(odd===3)for(let i=0;i<10;i++){let t=(clock*1.4+i/10)%1;oval(632,455-t*113,3,7,'#9de6de',ink,1)}
  if(save.step>=4)glow(954,212,71,.25+.14*sin(clock*4))
 }else{
  tv();glow(128,82,100,.15);
  if(odd===4){eye(1192,284,25);eye(126,80,20)}
  if(save.step===7){let x=635+sin(clock*2)*16,y=410+sin(clock*4)*8;line(()=>{ctx.moveTo(632,0);ctx.lineTo(x,y)},ink,6);line(()=>{ctx.moveTo(632,0);ctx.lineTo(x,y)},cream,3);rings(x,y,77);float(x,y,1.3);star(x+27,y-27,15)}
 }
}
function explore(){
 if(canCast()){
  let [x,y]=target(),i=save.bait[room];
  ctx.save();ctx.globalAlpha=.68;fish(i,x-34+45*sin(clock*1.4),y+21*sin(clock*1.75),room===0?132:150,.05*cos(clock*2));ctx.restore();
  rings(x,y,room===1?78:101,.55);
  star(x,y,16+sin(clock*4)*3)
 }
 for(const [x,y,r,k] of helpers[room]){
  if(k===hintSpot()){rings(x,y,55,1);star(x,y,22+sin(clock*4)*4)}
  else if(k===hover&&k!=='screen'||(['lamp','moon','kettle','paper','picture','tea','tomato','tap','shade'].includes(k)&&sin(clock*1.5+x)>.82))star(x,y,11)
 }
 if(save.step===7||hintSpot())return;
 let x=813+45*sin(clock*.72),y=417+5*sin(clock*2);
 if(!canCast())return;rod(x,y,0,22,room===0?.56:.1);float(x,y,.87)
}
function gauge(){
 const f=fight;
 box(424,20,432,70,21,ink,cream);
 ctx.fillStyle=cream;ctx.font='bold 18px Georgia';ctx.textAlign='left';
 for(let [name,amt,c,y] of [['Catch',f.progress,'#f6bc54',44],['Strain',f.tension,f.tension>.58?'#ff5b39':'#80cfbd',72]]){
  ctx.fillText(name,445,y+4);box(519,y-10,314,12,6,'#466164');
  if(amt>0)box(519,y-10,max(10,314*amt),12,6,c)
 }
}
function drawFishing(){
 const f=fight,[x,y]=f.xy;
 if(mode==='cast'||mode==='bite'){
  const t=clamp(life/.42),px=mode==='cast'?825+(x-825)*t:x,py=mode==='cast'?417+(y-417)*t-189*sin(t*PI)+sin(clock*5)*3+35*sin(f.hook*12):y+35;
  if(t===1||mode==='bite'){
   rings(x,y,91);ctx.save();ctx.globalAlpha=.59;fish(f.id,x-(mode==='bite'?0:max(0,(f.wait-life))*76),y+14+6*sin(clock*5),150);ctx.restore()
  }
  rod(px,py,.08,32,.54*(1-t));if(mode==='cast')float(px,py);else star(x,y,26);return
 }
 let pulling=f.phase==='pull',t=mode==='land'?0:clamp((pulling?1:0)*.73+f.tension*.42);
 f.bend=(f.bend||0)+(t-(f.bend||0))*.23;
 const b=f.bend,z=mode==='land'?1:clamp(life*3);
 let xx=474+f.progress*293-b*109+sin(clock*3)*8,yy=314+sin(clock*3.5)*24-b*86;
 const size=(288+f.progress*128)*(.54+.46*z);
 if(room===1&&mode==='play'){
  const edge=361;
  const next=edge+min(4,f.stops||0)*121;
  xx=next+(pulling?63*sin(PI*clamp(f.remaining/1.14)):0);
  yy=258+(pulling?sin(clock*7)*38:sin(clock*4)*5);
  if(!pulling){line(()=>{ctx.moveTo(next,104);ctx.lineTo(next,365)},'#fff1ab78',3);star(next,125,13)}
 }
 if(room===2&&pulling){
  ctx.fillStyle='#04283d66';ctx.fillRect(0,0,W,H);
  for(let j=0;j<12;j++){ctx.fillStyle='#bdf7ee3a';ctx.fillRect(random()*220,random()*H,900,random()*3)}
  glow(xx,yy-81,130,.46)
 }
 if(mode==='land'){xx=770;yy=307-sin(clamp(life)*PI)*89;glow(607,245,340,.62)}
 if(b>.1){
  ctx.save();ctx.globalAlpha=b*.68;
  for(let j=0;j<10;j++){
   let a=(j-4.5)*.254,r=244+124*cos(j*3),X=xx-137,Y=yy;
   poly([[X,Y],[X+r*cos(a),Y+r*sin(a)],[X+r*.68*cos(a+.076),Y+r*.68*sin(a+.076)]],room===1?'#012c52a8':'#06191dab');
   line(()=>{ctx.moveTo(X,Y);ctx.lineTo(X+r*cos(a),Y+r*sin(a))},'#ffe3a599',2)
  }
  ctx.restore();
  if(room===0&&save.step===0)tear(514,378,149*b);
 }
 rings(xx-size*.51,yy+22,size*.46,.61);
 rod(xx,yy,b,158*max(0,1-b*1.52));
 fish(f.id,xx,yy,size,sin(clock*(pulling?23:4))*(pulling?.125:.053)-.07);
 if(holding&&mode==='play'){let a=f.reel;star(1030+25*cos(a),556+b*17+25*sin(a),8,gold)}
 if(mode==='play'){
  gauge();
  if(room===2&&life<2.8){ctx.fillStyle=cream;ctx.font='italic bold 21px Georgia';ctx.textAlign='center';box(419,104,442,37,18,ink);ctx.fillStyle=cream;ctx.fillText('The longer you reel, the longer it pulls.',640,129)}
 }
}
function draw(dt){
 ctx.save();ctx.setTransform(1,0,0,1,0,0);ctx.lineCap='round';ctx.lineJoin='round';
 if(mode==='title'||mode==='ending'){
  ctx.drawImage(mode==='title'?art.cover:art.port,0,0,W,H);
  if(mode==='title'){glow(1127,159,62,.2+.22*sin(clock*2));for(let j=0;j<8;j++){const t=(clock*.16+.14*j)%1;star(788+j*43,110+sin(j*8)*97-t*29,6*sin(PI*t)**4)}}
  else{glow(1039,99,143,.33+.16*sin(clock*2));glow(392,528,126,.29);rings(1044,700,104,.25)}
 }else{
  ctx.save();
  if(mode==='play'||mode==='land'){
   let zoom=1+.32*(mode==='land'?1:clamp(life*3));ctx.translate(664,293);ctx.scale(zoom,zoom);ctx.translate(-664,-293)
  }
  scene();ctx.restore();
  if(mode==='idle')explore();
  drawHouse();
  if(mode!=='idle')drawFishing();
  for(let p of particles){p.x+=p.dx*dt;p.y+=p.dy*dt;p.dy+=743*dt;p.t-=dt;if(p.t>0)oval(p.x,p.y,p.r,p.r*1.6,cream,ink,1)}
  particles=particles.filter(p=>p.t>0);
 }
 ctx.restore()
}
function update(dt){
 clock+=dt;
 if(!pane){
  life+=dt;noiseTime-=dt;
  if(msgLeft>0&&(msgLeft-=dt)<=0)say('');
  if(oddTime>0&&(oddTime-=dt)<=0)odd=0;
  if(mode==='idle'&&!party&&!arrival&&save.step>0&&life>oddNext)strange([1,random()>.5?2:3,4][room]);
  updateGuests(dt);
  if(['cast','bite','play','land'].includes(mode))fishing(dt);
 }
 if(flash>0){flash=max(0,flash-3.4*dt);$('wash').style.opacity=flash}
}
function xy(e){const r=stage.getBoundingClientRect();return [(e.clientX-r.left)*W/r.width,(e.clientY-r.top)*H/r.height]}
function inputs(){
 stage.addEventListener('pointermove',e=>{point=xy(e);hover=hits(...point);stage.style.cursor=hover||mode!=='idle'?'pointer':'default'})
 stage.addEventListener('pointerdown',e=>{
  if(mode==='title'||mode==='ending'||e.button!==0||pane||activePointer!==null)return;
  e.preventDefault();soundStart();point=xy(e);activePointer=e.pointerId;stage.setPointerCapture(e.pointerId);down(hits(...point))
 })
 const release=e=>{if(e.pointerId===activePointer){holding=false;activePointer=null}};
 window.addEventListener('pointerup',release);window.addEventListener('pointercancel',release);
 stage.addEventListener('contextmenu',e=>e.preventDefault());
 window.addEventListener('keydown',e=>{
  if(e.repeat){if(e.code==='Space'&&!pane)e.preventDefault();return}
  if(e.key==='Escape'){
   if(pane){$('overlay').querySelector('.close')?.click()}else settings();
  }else if(e.code==='Space'&&!pane&&!(document.activeElement?.matches('button:focus-visible'))){
   e.preventDefault();soundStart();
   if(mode==='title')$('title').querySelector('button').click();
   else if(mode==='ending')$('end').querySelector('button').click();
   else down(hintSpot()||(room===2&&save.step===7?'other':'cast'))
  }else if(e.key==='j'&&mode==='idle'&&!pane)journal()
 });
 window.addEventListener('keyup',e=>{if(e.code==='Space')holding=false});
 window.addEventListener('blur',()=>{holding=false;activePointer=null;if(!pane&&['play','cast','bite'].includes(mode))settings()});
 document.addEventListener('visibilitychange',()=>{if(document.hidden)music.pause();else if(ac)soundStart()})
}
function launch(){
 prepareVisitors();
 for(let i=0;i<6;i++){
  let [x,y,w,h]=frames[i],c=document.createElement('canvas');c.width=w;c.height=h;c.getContext('2d').drawImage(art.fish,x,y,w,h,0,0,w,h);clips.push(c.toDataURL());
 }
 new Phaser.Game({type:Phaser.CANVAS,parent:'stage',width:W,height:H,banner:false,backgroundColor:'#062f37',audio:{noAudio:true},input:{keyboard:false,mouse:false,touch:false},fps:{target:60,forceSetTimeOut:false},scene:{
  create(){
   ctx=this.game.canvas.getContext('2d');inputs();renderUI();
   this.game.events.on(Phaser.Core.Events.POST_RENDER,()=>draw(pane?0:this.dt||0))
  },
  update(t,d){this.dt=min(.05,d/1000);update(this.dt)}
 }})
}
Promise.all(Object.keys(files).filter(k=>k!=='music').map(k=>{const i=art[k]=new Image();i.src=files[k];return i.decode()})).then(launch)
