// All geometry uses the same 17 × 11 square-cell space as the simulation.
const levels=[
 {name:'熔脊山口',roads:[[[1,3],[6,3],[6,6],[10,6]],[[15,10],[15,6],[10,6]]]},
 {name:'潮汐群岛',roads:[[[1,6],[9,6]],[[17,6],[9,6]]]},
 {name:'古树回廊',roads:[[[2,2],[6,6],[10,6]],[[3,10],[7,10],[11,6],[10,6]]]}
];
let biome=0,mirror=false,core=[9,6];
const terrain=document.createElement('canvas');
terrain.width=340;terrain.height=220;
function setTerrain(stage){
 biome=(stage-1)%levels.length;mirror=Math.floor((stage-1)/3)%2===1;
 levels[biome].roads.forEach((points,r)=>{paths[r]=points.map(([x,y])=>[mirror?18-x:x,y])});
 core=paths[0][paths[0].length-1];paintTerrain();
}
function paintTerrain(){
 const p=terrain.getContext('2d');
 const themes=[
  ['#62484a','#765051','#483d47','#483139','#a56752','#d7a17a'],
  ['#208397','#359da7','#196b82','#534538','#997046','#dfb979'],
  ['#619359','#76a362','#4b8050','#645339','#ab8350','#d9b77a']
 ];
 const [base,lit,shade,border,edge,surface]=themes[biome];
 let seed=941+biome;
 function rand(n){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return Math.floor(seed/4294967296*n)}
 function box(x,y,w,h,c){p.fillStyle=c;p.fillRect(x,y,w,h)}
 function poly(points,c){p.fillStyle=c;p.beginPath();points.forEach(([x,y],i)=>i?p.lineTo(x,y):p.moveTo(x,y));p.closePath();p.fill()}
 box(0,0,340,220,base);
 for(let i=0;i<920;i++){const x=rand(340),y=rand(220);box(x,y,biome===1?3+rand(6):1+rand(3),1,i%3?lit:shade)}
 if(biome===1){
  // Low sandy banks leave clear planting space beside both bridges.
  for(const y of [27,127]){
   poly([[18,y+9],[32,y],[145,y+3],[167,y+9],[192,y],[309,y+2],[323,y+14],[314,y+53],[286,y+58],[42,y+56],[15,y+44]],'#9cceaf');
   poly([[21,y+12],[34,y+4],[146,y+7],[168,y+13],[193,y+4],[307,y+6],[319,y+16],[310,y+50],[284,y+54],[43,y+52],[20,y+42]],'#e5cd90');
  }
 }
 for(let i=0;i<46;i++){
  const x=rand(340),y=rand(220);if(x>16&&x<323&&y>18&&y<200)continue;
  if(biome===2){box(x,y,3,10,'#75533a');poly([[x-7,y+3],[x-4,y-2],[x-5,y-2],[x+1,y-12],[x+8,y+3]],'#315e41');box(x-2,y-4,4,2,'#84aa60')}
  if(biome===0){poly([[x-7,y+3],[x-4,y-5],[x+3,y-7],[x+7,y+3]],'#463d48');box(x-3,y-5,5,2,'#b76d58');box(x+6,y+6,4,1,'#f5aa55')}
 }
 for(const [width,color] of [[16,border],[14,edge],[11,surface]]){
  p.lineWidth=width;p.strokeStyle=color;p.lineJoin='miter';p.lineCap='square';
  for(const route of paths){p.beginPath();route.forEach(([x,y],i)=>i?p.lineTo(x*20-10,y*20-10):p.moveTo(x*20-10,y*20-10));p.stroke()}
 }
 if(biome===1)for(let x=10;x<332;x+=7)box(x,105,1,11,edge);
 const x=core[0]*20-10,y=core[1]*20-10;
 box(x-10,y+2,20,5,'#595f6b');
 poly([[x,y-15],[x+7,y-5],[x+5,y+3],[x,y+6],[x-7,y+1],[x-7,y-6]],'#6681ae');
 poly([[x,y-14],[x,y+3],[x-6,y-5]],'#dcffff');poly([[x,y-14],[x+6,y-5],[x,y+3]],'#8cdef0');
}
