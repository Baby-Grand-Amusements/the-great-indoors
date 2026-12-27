// Each row belongs to a room. The last two coordinates mark the visitor's
// safe position in the fixed camera during a catch.
const visitors=[
 ['Atlas','Spin the brass globe on the shelf.',125,151,46,185,134,'“Please stop turning the world. I’ve just put the tea on.”','Granddad checks his watch. “That’s France gone again.”'],
 ['The Overdue Book','Try the row of books below the globe.',71,239,50,1104,171,'A book flaps out of the shelf. It’s overdue by 53 years.','It stamps your thumb. You’re due back on Thursday.'],
 ['Lefty','Feel along the middle of the parlor rug.',533,608,70,248,572,'“Has anybody seen my other seven socks?”','Eight little shoes wipe themselves on the rug.'],
 ['Madame Geranium','Inspect the flowers in the kitchen window.',91,170,65,116,145,'The geranium sings a very high note. The milk curdles.','“An encore? Very well. From the root.”'],
 ['The Milkman','Examine the blue pitcher on the counter.',912,361,55,1106,160,'The milk jug is walking home. It refuses a lift.','It leaves two tiny, wet footprints in the butter.'],
 ['Captain Zest','Check the drain in the big white sink.',643,516,72,406,546,'“Periscope up! We’ve located your teaspoon.”','“Correction. That’s a much larger spoon.”'],
 ['The Operator','Someone’s calling from the trees outside.',103,193,60,113,167,'“Long distance. Will you accept a collect call from the woods?”','You say yes. A tree breathes down the line.'],
 ['The Subscriber','Look through the magazines beside the TV.',1112,410,60,239,570,'A magazine sidles away. You’ve been reading somebody’s roof.','It opens to the real estate section.'],
 ['Mr. Finley','Inspect the framed fish beside the television.',1063,114,48,1114,169,'“We interrupt this room to bring you the following room.”','“Local child still staring at fish. More as this develops.”']
];
const framesGuest=[
 [5,7,407,392],[420,60,412,302],[835,19,413,375],
 [39,414,363,399],[431,416,344,397],[826,420,421,375],
 [12,815,393,433],[407,857,406,390],[819,817,430,430]
];
const portraits=[];
let arrival=null,party=0,waitForGuest=0,previousGuest=[-1,-1,-1],lineup=[],scheduledCast=0;
function signed(i){return !!((save.guests||0)&(1<<i))}
function guestTotal(){return visitors.reduce((sum,_,i)=>sum+Number(signed(i)),0)}
function prepareVisitors(){
 for(const [x,y,w,h] of framesGuest){
  const c=document.createElement('canvas');c.width=w;c.height=h;
  c.getContext('2d').drawImage(art.guests,x,y,w,h,0,0,w,h);
  portraits.push(c)
 }
}
function guestBook(){
 const n=guestTotal();
 const cells=visitors.map(([name,hint],i)=>{
  const met=signed(i);
  return btn('<img class="'+(met?'':'locked')+'" alt="" src="'+portraits[i].toDataURL()+'"><span><small>'+names[Math.floor(i/3)]+'</small>'+(met?name:'Who lives here?')+'</span>','guest'+i,'entry autograph')
 }).join('');
 sheet('visitors','A folded page in the journal','The guest book  '+n+' / 9',
  '<div class="ledger">'+cells+'</div><p>'+(n<9?'Tap a portrait for a clue. Greet visitors between casts.':'All nine signed. Somebody’s brought a camera.')+'</p>',
  row(btn('Fishing journal','book'),n===9?red('Take a group photo','party'):red('Back to fishing','close')),true,true)
}
function guestPage(i){
 const [name,clue,,,,,,quote,reply]=visitors[i],met=signed(i);
 sheet('signature',names[Math.floor(i/3)]+' visitor',met?name:'A little clue',
 '<img class="specimen big '+(met?'':'locked')+'" alt="" src="'+portraits[i].toDataURL()+'"><p>'+clue+'</p>'+(met?'<p><i>'+reply+'</i></p>':''),
 row(blue('Guest book','guests'),red('Back to fishing','close')))
}
function resetGuests(){
 arrival=null;party=0;dream=null;scheduledCast=0;waitForGuest=5+random()*5
}
function nextGuest(){
 if(!lineup.length||Math.floor(lineup[0]/3)!==room){
  const a=3*room;
  lineup=Phaser.Utils.Array.Shuffle([a,a+1,a+2]);
  if(lineup[0]===previousGuest[room])lineup.push(lineup.shift())
 }
 return lineup.shift()
}
function guestSound(i,soft){
 const gain=soft?.057:.15;
 const sounds=[
  [[215,90,.95],[99,167,.72]],[[899,312,.22],[620,915,.18],[780,321,.16]],
  [[128,81,.1],[183,130,.11],[145,90,.1],[198,95,.1]],
  [[405,795,.31],[786,809,.38],[788,399,.43]],[[740,690,.17],[383,345,.2],[729,690,.22]],
  [[1010,1001,.56],[504,498,.55]],[[392,401,.18],[502,514,.18],[392,401,.18],[502,514,.18]],
  [[164,330,.09],[221,455,.12],[327,456,.1]],[[108,161,.24],[145,106,.3],[110,77,.4]]
 ][i];
 if(i===1||i===7||i===8)rustle(i===8?680:2400,.36,soft?.04:.18);
 let delay=0;
 for(const [f,e,d] of sounds){tone(f,e,d,gain,i===5||i===0?'sine':'triangle',delay);delay+=d*.78}
}
function visit(i,manual=false){
 const repeat=arrival?.id===i&&arrival.manual,known=signed(i);
 previousGuest[room]=i;
 arrival={id:i,age:0,ttl:manual?5.1:4.25,manual,reply:repeat||known&&manual,zoom:mode==='play'};
 guestSound(i,!manual);
 if(manual){
  save.guests=(save.guests||0)|(1<<i);persist();
  const line=visitors[i][arrival.reply?8:7];
  say(line,4.4);
  if(!known)renderUI();
 }
}
function guestHit(x,y){
 if(mode!=='idle')return -1;
 const n=room*3;
 for(let i=n;i<n+3;i++){
  const [,,a,b,r]=visitors[i];if(hypot(x-a,y-b)<r)return i
 }
 if(arrival){
  const {cx,cy,w,h}=guestPose(arrival);
  if(abs(x-cx)<w*.48&&abs(y-cy)<h*.47)return arrival.id
 }
 return -1
}
function updateGuests(dt){
 if(dream&&(dream.t+=dt)>5)dream=null;
 if(mode==='play'&&!dream&&fight.dreamAt&&life>=fight.dreamAt){
  fight.dreamAt=0;houseDream(room)
 }
 if(arrival&&(arrival.age+=dt)>=arrival.ttl){
  arrival=null;waitForGuest=6+random()*8
 }
 if(party>0){party=max(0,party-dt);return}
 if(mode==='play'&&!arrival){
  scheduledCast-=dt;
  if(scheduledCast<=0&&fight.progress<.9){visit(nextGuest());scheduledCast=3+random()*4}
 }else if(mode==='idle'&&!arrival&&!odd&&msgLeft<=0&&save.step!==7){
  waitForGuest-=dt;
  if(waitForGuest<=0)visit(nextGuest())
 }
}
function guestPose(a){
 const {age:t,id:i,zoom,ttl}=a;
 const [,,x,y,,fx,fy]=visitors[i];
 const enter=clamp(t/.65),exit=clamp((ttl-t)/.57);
 const mix=(1-(1-enter)**3)*exit;
 const homeX=[210,259,424,108,774,644,132,1011,1062][i];
 const homeY=[165,208,589,174,366,467,195,496,221][i];
 let cx=zoom?fx:x+(homeX-x)*mix,cy=zoom?fy:y+(homeY-y)*mix;
 let tilt=sin(t*3)*.055,scale=1,dir=a.reply?-1:1;
 if(i===0){cx+=36*sin(t*1.7);cy+=18*sin(t*3.5);tilt=.15*cos(t*3.5)}
 if(i===1){cx+=34*sin(t*2);cy+=28*sin(t*6);tilt=.24*cos(t*6)}
 if(i===2||i===4||i===7){
  const pace=a.reply?1.9:1;
  const d=i===4?-1:1;
  cx+=d*dir*(t/ttl-.5)*(zoom?265:370);
  cy-=abs(sin(t*10*pace))*(i===7?5:10);
  tilt=sin(t*10*pace)*.105
 }
 if(i===3){tilt=.14*sin(6*t);scale=1+abs(sin(8*t))*.07}
 if(i===5){cy+=12*sin(3*t);cx+=sin(1.35*t)*74;tilt=.09*sin(t*3)}
 if(i===6){tilt=(t<1.5?.084:.02)*sin(t*31);cy+=7*cos(4*t)}
 if(i===8){tilt=.06*sin(t*5);cy+=abs(sin(t*6))*5}
 if(zoom&&i!==2&&i!==7&&i!==5)cx+=(cx>640?1:-1)*(1-mix)*252;
 const dim=[198,168,170,158,140,170,171,155,173][i]*(zoom?.96:1)*scale*(zoom?1:.18+.82*mix);
 const img=portraits[i],w=dim*img.width/max(img.width,img.height),h=dim*img.height/max(img.width,img.height);
 return {cx,cy,w,h,tilt,dir,mix}
}
function drawGuest(i,x,y,w,h,angle,dir){
 ctx.save();ctx.translate(x,y);ctx.rotate(angle);ctx.scale(dir,1);
 ctx.shadowColor='#30180ccd';ctx.shadowBlur=5;ctx.shadowOffsetY=4;
 ctx.drawImage(portraits[i],-w/2,-h/2,w,h);ctx.restore()
}
function drawHouse(){
 drawDream();
 if(party){
  const t=7-party;
  ctx.fillStyle='#10232a85';ctx.fillRect(0,0,W,H);
  for(let i=0;i<9;i++){
   const n=i%3,j=Math.floor(i/3),size=152*clamp((t-.12*i)*5);
   const img=portraits[i],ratio=size/max(img.width,img.height);
   drawGuest(i,388+n*250,178+153*j,img.width*ratio,img.height*ratio,.086*sin(3*t+i),1)
  }
  if(t>2&&t<2.4){ctx.fillStyle='rgba(255,228,158,'+(.32*(2.4-t)/.4)+')';ctx.fillRect(0,0,W,H)}
  return
 }
 if(mode==='idle'){
  for(let i=room*3;i<room*3+3;i++){
   const [,,x,y]=visitors[i];
   if(!signed(i)&&sin(clock*2.1+i*2.17)>.69||hover==='guest'+i)star(x,y,13+sin(clock*5)*3,gold)
  }
 }
 if(!arrival)return;
 const a=arrival,i=a.id,t=a.age,{cx,cy,w,h,tilt,dir,mix}=guestPose(a);
 ctx.save();ctx.globalAlpha=clamp(mix*2);
 if(i===0||i===5)for(let k=0;k<5;k++){
  let p=(t*.62+k/5)%1;
  oval(cx+dir*(i===0?28:-67)+9*sin(12*p),cy-(i===0?h*.42:0)-p*88,3+p*6,3+p*6,'#70c8ce66',cream,1.6)
 }
 if(i===2||i===4||i===7)oval(cx,cy+h*.49,w*.39,7,'#0d1a2280');
 if(i===3||i===6){
  for(let d of [-1,1])for(let j=0;j<3;j++){
   const x=cx+d*(w*.43+j*9+3*sin(16*t)),y=cy-h*.18;
   line(()=>{ctx.moveTo(x,y-14-j*4);ctx.quadraticCurveTo(x+9*d,y,x,y+14+j*4)},ink,6);
   line(()=>{ctx.moveTo(x,y-14-j*4);ctx.quadraticCurveTo(x+9*d,y,x,y+14+j*4)},gold,3)
  }
 }
 drawGuest(i,cx,cy,w,h,tilt,dir);
 if(mode==='idle'&&!a.manual)star(cx+w*.35,cy-h*.38,13);
 if(a.manual&&t<1.45)for(let j=0;j<5;j++)star(cx+cos(j*1.26)*(w*.5+t*25),cy+sin(j*1.26)*(h*.5+t*25),10*(1-t/1.45));
 ctx.restore()
}

// These animations live behind the rod. Their clock stops when a menu opens.
let dream=null;
function houseDream(id){
 dream={id,t:0};
 if(id===0)tone(102,217,1.35,.055,'sine');
 if(id===1)rustle(2150,.56,.074);
 if(id===2)tone(262,94,.96,.052,'triangle')
}
function drawDream(){
 if(!dream||party)return;
 const {id,t}=dream,fade=clamp(min(t,5-t)*2);
 ctx.save();ctx.globalAlpha=fade;
 if(id===0){
  // A school takes the long way to the kitchen, just above the skirting.
  for(let j=0;j<7;j++){
   const x=390*t-125-j*69,y=478+sin(t*4+j)*24+((j%3)-1)*32;
   fish(j%2===0?0:1,x,y,56+10*(j%3),.14*cos(t*4+j));
   oval(x+9,y-12,3,3,'#65b7cd75',cream,1)
  }
 }else if(id===1){
  for(let j=0;j<56;j++){
   const x=(j*71+37)%1280,y=730-((t*(158+(j%5)*25)+j*137)%765);
   const len=9+j%12;
   const drop=()=>{ctx.moveTo(x,y);ctx.lineTo(x-2,y+len)};
   line(drop,'#1b455989',4);line(drop,'#deffedd1',2);
   oval(x,y,2.6,4,'#ace7eb')
  }
 }else{
  // An angler on the ceiling is using a tiny lamp for bait.
  const x=290+57*sin(t*2),y=45+clamp(min(t,5-t))*(411+33*sin(t*5));
  const wire=()=>{ctx.moveTo(262,-10);ctx.lineTo(x,y)};
  line(wire,ink,4.5);line(wire,cream,2);
  glow(x,y+28,93,.78);
  ctx.translate(x,y);ctx.rotate(.2*cos(t*2));
  oval(0,26,13,19,'#fffbd8',ink,2);
  poly([[-13,0],[13,0],[28,29],[-28,29]],'#ed8629',ink);
  for(let j=-2;j<=2;j++)line(()=>{ctx.moveTo(j*4,3);ctx.lineTo(j*11,27)},cream,2);
  for(let j=-4;j<=4;j++)line(()=>{ctx.moveTo(j*6,30);ctx.lineTo(j*6+sin(t*8)*2,36)},gold,2)
 }
 ctx.restore()
}
