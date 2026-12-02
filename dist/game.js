'use strict';
const $=id=>document.getElementById(id),canvas=$('map'),g=canvas.getContext('2d');
const types=[
 {name:'豌豆连弩',icon:'🌱',cost:[50,40,70],atk:[8,13,20],cd:.65},
 {name:'爆栗投手',icon:'🌰',cost:[90,70,110],atk:[18,28,42],cd:1.8},
 {name:'冰铃花',icon:'🪻',cost:[70,55,85],atk:[4,7,11],cd:1}];
const paths=[[[1,2],[14,2],[14,8],[6,8],[6,6],[9,6]],[[17,10],[14,10],[14,8],[6,8],[6,6],[9,6]]];
const lengths=[32,18],road=new Set();
function point(route,d){let p=paths[route];for(let i=1;i<p.length;i++){let [x,y]=p[i-1],[a,b]=p[i],n=Math.abs(x-a)+Math.abs(y-b);if(d<=n)return{x:x+(a-x)*d/n,y:y+(b-y)*d/n};d-=n}return{x:9,y:6}}
lengths.forEach((n,r)=>{for(let i=0;i<=n;i++){let p=point(r,i);road.add([p.x,p.y].join())}});
const mobs=[['🟢',36,.85,1,5],['🐭',28,1.5,1,6],['🪲',150,.7,2,12],['🪲',680,.8,5,45]];
const script=[[0,0,[0],8,3],[32,0,[0],12,1.4],[60,0,[1,1,0],12,2],[95,0,[0,0,0,1],20,1],[125,0,[2,0,1],9,2],[150,1,[1,0],14,1.8],[182,2,[2,0,0],18,1.5],[215,2,[1,1,2],18,1.2],[244,0,[3],1,0],[250,2,[1,0,2],24,1]];
let state,time,gold,hp,kills,towers,enemies,waves,shots,sel,quiet=false,ac;
function sound(f){if(quiet||!ac)return;let o=ac.createOscillator(),v=ac.createGain();o.frequency.value=f;v.gain.setValueAtTime(.04,ac.currentTime);v.gain.exponentialRampToValueAtTime(.001,ac.currentTime+.12);o.connect(v);v.connect(ac.destination);o.start();o.stop(ac.currentTime+.13)}
let speed=1,noticeTimer;
for(const rate of [1,2,4,8]){
 const b=document.createElement('button');
 b.textContent=rate+'×';b.setAttribute('aria-label',rate+'倍速');
 b.setAttribute('aria-pressed',rate===speed);
 b.onclick=()=>{
  speed=rate;
  for(const other of $('speed').children)other.setAttribute('aria-pressed',other===b);
 };
 $('speed').append(b);
}
function note(message){
 clearTimeout(noticeTimer);
 $('info').textContent=message;
 noticeTimer=setTimeout(()=>{$('info').textContent=''},2200);
}
function clearSelection(){sel=null;controls()}
function reset(){
 bursts.length=0;state='ready';time=0;gold=180+(bag[2]?40:0);hp=maxHP;shield=!!bag[4];lens=null;placing=false;traps=[];stopUntil=0;kills=0;towers=[];enemies=[];
 waves=script.map(()=>({sent:0,paid:false}));shots=[];clearSelection();note('');
}
function live(){return state==='ready'||state==='run'}
function positionMenu(){
 if(!sel)return;
 const menu=$('menu'),w=canvas.clientWidth,h=canvas.clientHeight;
 const x=(sel.x-.5)*w/17,y=(sel.y-.5)*h/11,gap=h/22+4;
 menu.style.left=Math.max(0,Math.min(w-menu.offsetWidth,x-menu.offsetWidth/2))+'px';
 menu.style.top=Math.max(0,y-gap-menu.offsetHeight>=0?y-gap-menu.offsetHeight:Math.min(h-menu.offsetHeight,y+gap))+'px';
}
function controls(){
 const menu=$('menu');
 menu.replaceChildren();menu.hidden=!sel||!live();
 $('go').textContent=({ready:'开始守护',run:'暂停',pause:'继续守护',win:'继续探险',lose:'重试关卡'})[state];
 if(menu.hidden)return;
 function action(title,cost,apply){
  const button=document.createElement('button');
  button.textContent=title+(cost>gold?'\n还缺 '+(cost-gold)+' 金币':'');
  button.onclick=()=>{
   if(!live()||!sel||gold<cost)return;
   gold-=cost;apply();sound(500);clearSelection();
  };
  menu.append(button);return button;
 }
 if(!sel.lv){
  loadout.forEach(type=>{const t=types[type];const choice=action(t.name+'\n'+t.cost[0]+' 金币',t.cost[0],()=>{
   towers.push({...sel,type,lv:1,cool:0});
  });choice.prepend(plantIcon(type))});
 }else{
  if(bag[3]&&state==='ready')action('绑定透镜',0,()=>lens=sel);
  const costs=types[sel.type].cost;
  if(sel.lv<3)action('升级至 '+(sel.lv+1)+' 级\n'+costs[sel.lv]+' 金币',costs[sel.lv],()=>sel.lv++);
  const refund=Math.floor(costs.slice(0,sel.lv).reduce((sum,n)=>sum+n,0)*(bag[0]?1:.7));
  action('拆除\n返还 '+refund+' 金币',0,()=>{gold+=refund;towers=towers.filter(t=>t!==sel)});
 }
 positionMenu();
}
window.addEventListener('resize',positionMenu);
canvas.onclick=e=>{
 if(!live())return;
 const r=canvas.getBoundingClientRect();
 const x=1+Math.floor((e.clientX-r.left)*17/r.width),y=1+Math.floor((e.clientY-r.top)*11/r.height);
 if(placing){placeTrap(x,y);return}
 if(road.has([x,y].join())||(sel&&sel.x===x&&sel.y===y))return clearSelection();
 sel=towers.find(t=>t.x===x&&t.y===y)||{x,y,lv:0};
 controls();
};
$('go').onclick=()=>{
 if(state==='win')return advance();
 if(state==='lose')return prepare();
 if(!ac&&window.AudioContext)ac=new AudioContext();
 state=state==='run'?'pause':'run';clearSelection();
};
$('mute').onclick=()=>{quiet=!quiet;$('mute').textContent='音效：'+(quiet?'关':'开')};
document.onvisibilitychange=()=>{if(document.hidden&&state==='run')$('go').click()};
function range(t){return (t.type===4?3:t.type===6?2.5:2)+.5*Math.max(0,t.lv-1)+(reach[t.type]||0)+(lens===t?0.5:0)}
function dist(a,b){return Math.hypot(a.x-b.x,a.y-b.y)}
function update(dt){if(state!=='run')return;let old=time;time=Math.min(300,time+dt);dt=time-old;if(Math.floor(time/10)>Math.floor(old/10))gold+=5;
if(old<140&&time>=140)note('东南入口将在 10 秒后开启');if(old<234&&time>=234)note('水晶甲虫将在 10 秒后从西侧出现');
script.forEach(([start,r,seq,count,gap],w)=>{let wave=waves[w];while(wave.sent<count&&time>=start+gap*wave.sent){let i=wave.sent++,k=seq[i%seq.length],route=r===2?i%2:r;const maxHealth=Math.round(mobs[k][1]*(1+.08*(stage-1)));enemies.push({k,w,route,d:0,maxHealth,health:maxHealth,slow:0,...point(route,0)})}});
for(let m of enemies){if(time>=stopUntil&&!(m.frozen>time))m.d+=dt*mobs[m.k][2]*(m.spore>time?.4:m.slow>0?.7:1);
 if(m.burnUntil>=time&&m.tick<=time){m.health-=m.burn;m.tick+=1}
 m.slow-=dt;Object.assign(m,point(m.route,m.d))}
for(const trap of traps)if(!trap.used&&enemies.some(m=>dist(m,trap)<.65)){trap.used=true;for(const m of enemies)if(dist(m,trap)<=1.5)m.spore=time+4}
for(let t of towers){t.cool=Math.max(0,t.cool-dt);if(t.cool>0)continue;
 const candidates=enemies.filter(m=>m.health>0&&dist(t,m)<=range(t));
 candidates.sort((a,b)=>(t.type===4?(priority(b)-priority(a)):0)||(lengths[a.route]-a.d)-(lengths[b.route]-b.d));
 const target=candidates[0];if(!target)continue;
 attack(t,target);
 t.cool=types[t.type].cd;shots.push({t,x:target.x,y:target.y,end:time+.13})}
shots=shots.filter(s=>s.end>time);enemies=enemies.filter(m=>{if(m.health<=0){gold+=mobs[m.k][4];kills++;return false}if(m.d>=lengths[m.route]){if(shield)shield=false;else hp=Math.max(0,hp-mobs[m.k][3]);sound(130);return false}return true});
waves.forEach((w,i)=>{if(!w.paid&&w.sent===script[i][3]&&!enemies.some(m=>m.w===i)){gold+=15;w.paid=true}});
if(!hp||time>=300){state=hp?'win':'lose';clearSelection();note((hp?'守护成功！':'宝石已破碎。')+' 剩余耐久 '+hp+' · 击败 '+kills+' 只怪物')}}

const tile=60;
const pixel=n=>(n-.5)*tile;
function disk(x,y,r,color){
 g.fillStyle=color;g.beginPath();g.arc(x,y,r,0,2*Math.PI);g.fill();
}
function label(value,x,y,size,color='#fff'){
 g.fillStyle=color;g.font='bold '+size+'px system-ui';g.textAlign='center';g.textBaseline='middle';g.fillText(value,x,y);
}
const landscape=document.createElement('canvas');
landscape.width=1020;landscape.height=660;canvas.width=510;canvas.height=330;g.scale(.5,.5);
function paintGarden(){
 const p=landscape.getContext('2d');
 const wash=p.createLinearGradient(0,0,1020,660);
 wash.addColorStop(0,'#a8d897');wash.addColorStop(1,'#579c79');
 p.fillStyle=wash;p.fillRect(0,0,1020,660);
 for(let i=0;i<460;i++){
  const x=(i*433)%1020,y=(i*i*37+i*11)%660;
  p.fillStyle=i%8?'#ffffff24':'#fff1ad';p.beginPath();p.ellipse(x,y,3,1.8,-.6,0,Math.PI*2);p.fill();
 }
 for(const [width,color] of [[57,'#568b64'],[52,'#c39f69'],[46,'#edd3a0'],[34,'#f1dab0']]){
  p.strokeStyle=color;p.lineWidth=width;p.lineCap='round';p.lineJoin='round';
  for(const route of paths){
   p.beginPath();route.forEach(([x,y],i)=>i?p.lineTo(pixel(x),pixel(y)):p.moveTo(pixel(x),pixel(y)));p.stroke();
  }
 }
}
paintGarden();
// Faceted crystal cluster, built from three contrasting faces per shard.
function crystal(x,y,height,width,colors){
 const tip=[x+width*.18,y-height],left=[x-width,y-height*.48];
 const seam=[x,y-height*.36],right=[x+width,y-height*.55],base=[x,y];
 for(const [points,color] of [[[tip,left,seam],colors[0]],[[tip,seam,base,right],colors[1]],[[left,base,seam],colors[2]]]){
  g.fillStyle=color;g.beginPath();points.forEach(([a,b],i)=>i?g.lineTo(a,b):g.moveTo(a,b));g.closePath();g.fill();
 }
}
function treasure(x,y){
 const glow=g.createRadialGradient(x,y,3,x,y,47);
 glow.addColorStop(0,'#e8fbff');glow.addColorStop(1,'#bffaff00');disk(x,y,47,glow);
 disk(x,y+9,22,'#49877e');disk(x,y+6,21,'#b2e2bd');
 crystal(x-12,y+11,32,10,['#f5e3ff','#ab80e1','#8050b9']);
 crystal(x+12,y+10,38,11,['#cbfffd','#38c7c7','#178f9f']);
 crystal(x,y+14,53,16,['#f3ffff','#62dfef','#268eae']);
 label('✦',x-21,y-20,16,'#ffffda');
}
function plant(t,x,y){sprite('plant',t.type,t.lv,x,y-3,60)}
function portal(route,active){
 const [col,row]=paths[route][0];
 g.save();
 g.translate(pixel(col),pixel(row)-5);
 g.scale(route===0?1:-1,1);
 g.fillStyle='#35584866';
 g.beginPath();g.ellipse(0,23,26,7,0,0,Math.PI*2);g.fill();
 const hue=route===0?175:270;
 const tint=(light)=>active?'hsl('+hue+',80%,'+light+'%)':'hsl(218,12%,'+light+'%)';
 const field=g.createRadialGradient(3,1,1,0,0,30);
 field.addColorStop(0,tint(22));field.addColorStop(.68,tint(42));field.addColorStop(1,tint(75));
 g.beginPath();g.ellipse(0,-2,19,28,.08,0,Math.PI*2);
 g.fillStyle=field;g.fill();g.lineWidth=6;g.strokeStyle='#344951';g.stroke();
 g.lineWidth=2;g.strokeStyle=tint(active?83:54);
 g.shadowBlur=active?9:0;g.shadowColor=tint(65);g.stroke();
 g.beginPath();
 for(let i=0;i<=64;i++){
  const f=i/64,angle=f*Math.PI*3.5+(active?time*1.6:0);
  const x=Math.cos(angle)*f*15,y=Math.sin(angle)*f*22-2;
  if(i===0)g.moveTo(x,y);else g.lineTo(x,y);
 }
 g.stroke();g.shadowBlur=0;
 for(const side of [-1,1]){
  crystal(side*17,24,19,6,[tint(82),tint(53),tint(33)]);
 }
 g.restore();
}
function render(){
 g.drawImage(landscape,0,0);
 portal(0,true);portal(1,time>=150);
 disk(pixel(9),pixel(6),32,'#467c72');disk(pixel(9),pixel(6)-3,27,'#d7ede0');
 treasure(pixel(9),pixel(6));
 if(shield){g.beginPath();g.arc(pixel(9),pixel(6),38,0,Math.PI*2);g.strokeStyle='#ffdb81';g.lineWidth=3;g.stroke()}
 for(const trap of traps)if(!trap.used)sprite('plant',1,1,pixel(trap.x),pixel(trap.y),28);
 if(lens&&towers.includes(lens))label('◇',pixel(lens.x)+20,pixel(lens.y)-20,18);
 if(sel){
  for(const [radius,dash] of [[range(sel),[]],...(sel.lv>0&&sel.lv<3?[[range(sel)+.5,[8,6]]]:[])]){
   g.beginPath();g.arc(pixel(sel.x),pixel(sel.y),radius*tile,0,2*Math.PI);
   if(!dash.length){g.fillStyle='#f5ffc22a';g.fill()}
   g.setLineDash(dash);g.strokeStyle='#fff5bd';g.lineWidth=2;g.stroke();g.setLineDash([]);
  }
 }
 for(const t of towers){
  const x=pixel(t.x),y=pixel(t.y);disk(x,y+5,23,'#557b51');disk(x,y,23,'#d4e7a9');
  plant(t,x,y);label(t.lv||'+',x+18,y+15,14,'#183c34');
 }
 for(const m of enemies){
  const x=pixel(m.x),y=pixel(m.y),size=m.k===3?68:44;
  if(m.slow>0)disk(x,y,19,'#aee9ff');
  sprite('enemy',m.k,1,x,y,size+10);g.fillStyle='#435447';g.fillRect(x-15,y-size/2-6,30,4);
  g.fillStyle=m.k===3?'#bb88ed':'#fb916e';g.fillRect(x-15,y-size/2-6,30*m.health/m.maxHealth,4);
 }
 for(const s of shots){
  g.strokeStyle=['#daff86','#ffad55','#a9edff'][s.t.type];g.lineWidth=4;g.beginPath();g.moveTo(pixel(s.t.x),pixel(s.t.y));g.lineTo(pixel(s.x),pixel(s.y));g.stroke();
 }
 drawRelicEffects();
 const left=Math.ceil(300-time);
 $('stats').textContent='金币 '+gold+'　 ◆ '+hp+'/'+maxHP+'　 '+Math.floor(left/60)+':'+String(left%60).padStart(2,'0');
 if(['pause','win','lose'].includes(state)){
  g.fillStyle='#103b32aa';g.fillRect(0,0,1020,660);
  label({pause:'庭院已暂停',win:'守护成功',lose:'宝石已破碎'}[state],510,320,44);
 }
}
let previous,displayedGold;
function frame(now){
 if(previous!==undefined){
  const elapsed=Math.min(.1,(now-previous)/1000);
  for(let step=0;step<speed;step++)update(elapsed);
 }
 if(sel&&displayedGold!==gold)controls();displayedGold=gold;previous=now;render();requestAnimationFrame(frame);
}
