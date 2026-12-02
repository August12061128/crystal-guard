'use strict';
const additions=[
 ['跳电雷藤','⚡',[110,85,125],[12,19,29],1.2,'连锁最多三只敌人'],
 ['水晶尖塔','💎',[130,100,150],[35,55,85],2,'优先狙击首领和重甲'],
 ['霜眠莲','🪷',[100,75,115],[6,10,16],3,'冻结目标，首领时间减半'],
 ['穿针仙人掌','🌵',[85,65,100],[14,22,32],1.4,'沿直线穿透多只敌人'],
 ['余烬玫瑰','🌹',[95,75,110],[9,14,21],1.3,'命中后持续灼烧三秒']
];
for(const [name,icon,cost,atk,cd] of additions)types.push({name,icon,cost,atk,cd});
const relics=[
 ['🪏 月银铲','拆除返还全部投入'],['💣 星爆炸弹','清除场上全部怪物，每轮限得一枚'],
 ['👛 晨露钱袋','每关增加 40 初始金币'],['🔍 露珠透镜','准备时点一株植物绑定，射程 +0.5'],
 ['🛡️ 琥珀护符','每关抵挡第一次漏怪'],['⌛ 静时沙漏','怪物停止移动 3 秒'],
 ['💧 晶露药瓶','恢复 3 点晶心耐久'],['🍄 孢子诱饵','道路陷阱，范围减速 60% 持续 4 秒']
];
const passive=[0,2,3,4],panel=$('panel');
let bag,unlocked,loadout,reach,power,maxHP,bombFound,lens,shield,traps,placing,stopUntil;
let pos,stage,visited,checkpoint;
const priority=m=>m.k===3?2:m.k===2?1:0;
function attack(t,target){
 const level=t.lv,damage=types[t.type].atk[level-1]*(1+(power[t.type]||0)*.15);
 let hits=[target];
 if(t.type===1)hits=enemies.filter(m=>dist(m,target)<=1);
 if(t.type===3){
  while(hits.length<3){
   const last=hits[hits.length-1];
   const next=enemies.filter(m=>m.health>0&&!hits.includes(m)&&dist(last,m)<=1.5).sort((a,b)=>dist(last,a)-dist(last,b))[0];
   if(!next)break;
   hits.push(next);shots.push({t:last,x:next.x,y:next.y,end:time+.13});
  }
 }
 if(t.type===6){
  const length=dist(t,target)||1,dx=(target.x-t.x)/length,dy=(target.y-t.y)/length;
  hits=enemies.filter(m=>{const x=m.x-t.x,y=m.y-t.y;return m.health>0&&x*dx+y*dy>=0&&dist(t,m)<=range(t)&&Math.abs(x*dy-y*dx)<.35}).sort((a,b)=>dist(t,a)-dist(t,b)).slice(0,level+1);
 }
 hits.forEach((m,i)=>m.health-=t.type===3?Math.floor(damage*.7**i):damage);
 if(t.type===2)target.slow=1.8;
 if(t.type===5&&!(target.thaw>time)){target.frozen=time+(.6+.2*level)*(target.k===3?.5:1);target.thaw=target.frozen+3}
 if(t.type===7){
  const active=target.burnUntil>time;
  target.burn=Math.max(active?target.burn:0,[4,6,9][level-1]);target.burnUntil=time+3;
  if(!active)target.tick=time+1;
 }
}
function screen(title,detail=''){
 panel.hidden=false;panel.replaceChildren();
 const h=document.createElement('h2');h.textContent=title;panel.append(h);
 if(detail){const p=document.createElement('p');p.textContent=detail;panel.append(p)}
}
function button(text,fn,disabled=false){
 const b=document.createElement('button');b.textContent=text;b.disabled=disabled;b.onclick=fn;const plantId=types.findIndex(t=>text.startsWith(t.icon));if(plantId>=0){b.textContent=text.slice(types[plantId].icon.length).trimStart();b.prepend(plantIcon(plantId))}panel.append(b);return b;
}
function newRun(){
 bag=Array(8).fill(0);unlocked=[0,1,2];loadout=[0,1,2];reach=[];power=[];maxHP=10;bombFound=false;
 pos='0,0';visited=new Set([pos]);stage=0;reset();world();
}
const graph=new Map();
function edge(a,b){
 const k=a.join();if(!graph.has(k))graph.set(k,[]);
 graph.get(k).push(b.join());
}
// Three linked hexagonal forks. Direction is always eastward.
for(let i=0;i<3;i++){
 const x=i*5;
 for(const y of [-1,1]){
  edge([x,0],[x+1,y]);edge([x+1,y],[x+3,y]);edge([x+3,y],[x+4,0]);
 }
 if(i<2)edge([x+4,0],[x+5,0]);
}
const finalKey='14,0';
function kind(key){
 if(key===finalKey)return 3;
 const [x,y]=key.split(',').map(Number);
 return ((x+(y<0?0:1))%3===1&&unlocked.length===8)?2:(x+(y<0?0:1))%3;
}
function world(){
 screen('晶心守卫 · 蜂巢远征','选择相连的亮点前进　｜　金色 宝物　·　绿色 植物　·　紫色 强化');
 const next=graph.get(pos)||[],keys=new Set([...graph.keys(),finalKey]);
 const xy=k=>{const [x,y]=k.split(',').map(Number);return [40+x*60,115+y*65]};
 const colors=['#f3c96c','#85dfa9','#c9a6ff','#fff'];
 let svg='<svg viewBox="0 0 920 235" aria-label="蜂巢路线">';
 for(const [a,bs] of graph)for(const b of bs){const [x,y]=xy(a),[u,v]=xy(b);svg+='<path d="M'+x+' '+y+'L'+u+' '+v+'" stroke="'+(a===pos?'#fff4b4':'#628472')+'" stroke-width="4"/>'}
 for(const k of keys){
  const [x,y]=xy(k),endpoint=k==='0,0'||k===finalKey,active=next.includes(k);
  svg+='<g '+(active?'role="button" tabindex="0" aria-label="'+['宝物','植物','强化','终点'][kind(k)]+'" data-key="'+k+'"':'')+' transform="translate('+x+' '+y+')"><circle r="24" fill="transparent"/>';
  if(endpoint||active||k===pos)svg+='<circle r="17" fill="none" stroke="'+(endpoint?'white':'#ffebae')+'" style="filter:drop-shadow(0 0 4px white)"/>';
  svg+='<circle r="10" fill="'+(endpoint?'white':colors[kind(k)])+'" opacity="'+(active||visited.has(k)||endpoint?1:.6)+'"/>';
  if(k===pos||endpoint)svg+='<text y="34" text-anchor="middle" fill="white" font-size="13">'+(k===pos?'当前位置':k===finalKey?'终点':'起点')+'</text>';
  svg+='</g>';
 }
 panel.insertAdjacentHTML('beforeend',svg+'</svg>');
 panel.querySelectorAll('[data-key]').forEach(n=>{n.onclick=()=>visit(n.dataset.key);n.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();n.click?n.onclick():visit(n.dataset.key)}}});
}
const sample=a=>a.map(value=>({value,r:Math.random()})).sort((x,y)=>x.r-y.r).map(x=>x.value).slice(0,2);
function visit(key){
 if(!graph.get(pos)?.includes(key))return;
 pos=key;visited.add(key);
 const event=kind(key);
 if(event===0){
  screen('遗落的宝箱','选择一件带走，然后继续前进。');
  sample(relics.map((_,i)=>i).filter(i=>!(passive.includes(i)&&bag[i])&&!(i===1&&bombFound))).forEach(i=>button(relics[i][0].split(' ')[1]+'\n'+relics[i][1],()=>{bag[i]++;if(i===1)bombFound=true;world()}).prepend(lootIcon(i)));return;
 }
 if(event===1){
  screen('温室 · 选择新植物');
  sample(types.map((_,i)=>i).filter(i=>!unlocked.includes(i))).forEach(i=>button(types[i].icon+' '+types[i].name+'\n'+additions[i-3][5],()=>{unlocked.push(i);enterStage()}));return;
 }
 if(event===2){
  screen('晶心祭坛','选择一项本轮永久强化。');
  for(const [label,table,inc] of [['攻击力 +15%',power,1],['射程 +0.5 格',reach,.5]])button(label,()=>{
   screen('选择要强化的植物');unlocked.forEach(i=>button(types[i].name,()=>{table[i]=(table[i]||0)+inc;enterStage()}));
  });
  button('晶心耐久上限 +2',()=>{maxHP+=2;enterStage()});return;
 }
 enterStage();
}
const originalWaves=script.map(w=>w.slice());
mobs.push(['🦇',45,1.75,1,7],['🦂',115,1.05,2,11],['🐌',210,.65,2,14]);
function enterStage(){
 stage++;checkpoint=bag.slice();
 const bend=11+stage%5,turn=3+stage%4,upper=1+stage%3,lower=8+stage%3;
 paths[0]=[[1,upper],[bend,upper],[bend,lower],[turn,lower],[turn,6],[9,6]];
 paths[1]=[[17,11],[bend,11],[bend,lower],...paths[0].slice(3)];
 road.clear();
 paths.forEach((path,r)=>{
  lengths[r]=path.slice(1).reduce((n,p,i)=>n+Math.abs(p[0]-path[i][0])+Math.abs(p[1]-path[i][1]),0);
  for(let d=0;d<=lengths[r];d++){const p=point(r,d);road.add([p.x,p.y].join())}
 });
 originalWaves.forEach(([start,r,seq,count,gap],i)=>{
  const mix=stage>1&&i%3===1?[...seq,4+(stage+i)%3]:seq;
  script[i]=[start,r,mix,count+(i===8?0:Math.floor(stage/2)),gap/(1+.035*(stage-1))];
 });
 paintGarden();prepare();
}
function prepare(){
 bag=checkpoint.slice();reset();
 screen('第 '+stage+' 关 · '+(pos===finalKey?'终点守卫':['环晶庭院','雾岭回廊','翡翠峡谷','落星湿地'][(stage-1)%4]),'选择三株出战。点已选植物可取消。');
 const tray=document.createElement('div');tray.className='plant-tray';panel.append(tray);
 for(const i of unlocked){
 const selected=loadout.includes(i);
 const card=button('',()=>{
  if(loadout.includes(i))loadout=loadout.filter(t=>t!==i);else if(loadout.length<3)loadout.push(i);else return note('先取消一株已选植物');
  prepare();
 });
 card.append(plantIcon(i));card.className='plant-choice';const tip=document.createElement('span');tip.className='plant-tip';tip.textContent=types[i].name;tip.setAttribute('aria-hidden','true');card.append(tip);card.setAttribute('aria-label',types[i].name);
 card.setAttribute('aria-pressed',selected);tray.append(card);
 }
 button('进入庭院',()=>panel.hidden=true,loadout.length!==3);
}
function advance(){
 if(pos!==finalKey)return world();
 screen('远征完成','你已守住终点晶心，完成 '+stage+' 场守卫战。');button('开始新的远征',newRun);
}
const bursts=[];
function pulse(item,x,y){
 bursts.push({item,x:pixel(x),y:pixel(y),start:performance.now()});
}
function drawRelicEffects(){
 const now=performance.now();
 g.save();
 if(time<stopUntil){
  g.fillStyle='#82ceff25';g.fillRect(0,0,1020,660);
  for(const m of enemies)label('Ⅱ',pixel(m.x),pixel(m.y)-30,18,'#deffff');
 }
 for(let j=bursts.length-1;j>=0;j--){
  const {item,x,y,start}=bursts[j],t=(now-start)/1000;
  if(t>=1.1){bursts.splice(j,1);continue}
  g.globalAlpha=Math.min(1,(1.1-t)*2);
  const radius=(item===5?260:item===1?70:40)*t+7;
  for(let n=0;n<16;n++){
   const a=n*Math.PI/8,dx=Math.cos(a)*radius,dy=Math.sin(a)*radius;
   g.fillStyle=({1:n%2?'#ff913d':'#fff2a4',5:'#c7f7ff',6:'#99ffae',7:'#f4c4ff'})[item];
   const px=x+dx,py=y+dy-(item===6?t*48:0);
   if(item===6){g.fillRect(px-5,py-1,10,3);g.fillRect(px-1,py-5,3,10)}
   else{g.fillRect(px,py,n%2?6:10,n%2?6:10)}
  }
  if(item===5)label('⌛',x,y-45*t,38,'#cdf5ff');
 }
 g.restore();
}
function placeTrap(x,y){
 if(!road.has([x,y].join()))return note('请点击道路放置诱饵');
 pulse(7,x,y);sound(420);traps.push({x,y,used:false});bag[7]--;placing=false;note('诱饵已布置');
}
$('chest').replaceChildren(lootIcon(8));
$('chest').setAttribute('aria-label','打开探险宝箱');$('chest').title='探险宝箱';
$('chest').onclick=()=>{
 if(!panel.hidden||!['ready','run','pause'].includes(state))return;
 const before=state;if(state==='run')state='pause';clearSelection();
 function close(){panel.hidden=true;state=document.hidden&&before==='run'?'pause':before;controls()}
 function inventory(){
 screen('探险宝箱',bag.some(Boolean)?'常驻宝物自动生效。':'宝箱是空的，前往金色节点可获得宝物。');
 const grid=document.createElement('div');grid.className='inventory';panel.append(grid);
 bag.forEach((n,i)=>{
  if(!n){const empty=document.createElement('span');empty.className='slot';grid.append(empty);return}
  const name=relics[i][0].split(' ')[1];
  const blocked=passive.includes(i)||before!=='run'||(i===6&&hp===maxHP)||(i===1&&!enemies.length);
  const slot=button('',()=>{
   if(blocked)return;
   screen('使用'+name+'？',relics[i][1]+(i===1?' · 场上 '+enemies.length+' 只':i===7?' · 选定道路位置后消耗':''));
   panel.append(lootIcon(i));
   button('取消',inventory).focus();
   button('确认使用',()=>{
   if(!bag[i])return;
   if(i===7){placing=true;close();note('点击道路放置诱饵');return}
   if(i===1){for(const m of enemies){pulse(1,m.x,m.y);gold+=mobs[m.k][4];kills++}enemies=[]}
   if(i===5){stopUntil=time+3;pulse(5,9,6)}
   if(i===6){pulse(6,9,6);note('晶心耐久 +'+Math.min(3,maxHP-hp));hp=Math.min(maxHP,hp+3)}
   sound(({1:92,5:360,6:740})[i]);bag[i]--;close();
   });
  });
  slot.className='slot';slot.setAttribute('aria-label',name+' ×'+n);slot.setAttribute('aria-disabled',String(blocked));
  slot.append(lootIcon(i));
  const count=document.createElement('small');count.textContent='×'+n;slot.append(count);
  const tip=document.createElement('span');tip.className='item-tip';tip.textContent=name+'\n'+relics[i][1];slot.append(tip);grid.append(slot);
 });button('返回',close);
 }
 inventory();
};
newRun();
requestAnimationFrame(frame);
