// Original courtyard coordinates. Every segment follows one row or column.
const levels=[
 {name:'熔脊山口',colors:['#c59979','#ac735d'],roads:[
 [[1,2],[14,2],[14,8],[6,8],[6,6],[9,6]],
 [[17,10],[14,10],[14,8],[6,8],[6,6],[9,6]]]},
 {name:'潮汐群岛',colors:['#98ccc3','#689ea3'],roads:[
 [[1,6],[9,6]],[[17,3],[12,3],[12,6],[9,6]]]},
 {name:'古树回廊',colors:['#a8d897','#579c79'],roads:[
 [[4,1],[4,4],[9,4],[9,6]],[[13,11],[13,8],[9,8],[9,6]]]}
];
const thirdRoads=[
 [[5,11],[5,9],[9,9],[9,6]],
 [[5,1],[5,4],[9,4],[9,6]],
 [[17,3],[11,3],[11,6],[9,6]]
];
let opensAt=[0];
const terrain=document.createElement('canvas');
terrain.width=1020;terrain.height=660;
let biome=0,core=[9,6];
function setTerrain(stage){
 biome=(stage-1)%levels.length;
 const mirrored=Math.floor((stage-1)/levels.length)%2===1;
 opensAt=stage===1?[0]:stage<4?[0,stage===2?150:125]:[0,95,stage===4?215:stage===5?182:150];
 if(tier===0)opensAt=stage<3?[0]:[0,150];
 if(tier===2)opensAt=stage<3?[0,0]:stage<5?[0,0,150]:[0,0,125,215];
 const fourth=[[[17,2],[16,2],[16,4],[9,4],[9,6]],[[13,11],[13,8],[9,8],[9,6]],[[1,8],[5,8],[5,6],[9,6]]];
 const routes=[...levels[biome].roads,thirdRoads[biome],fourth[biome]].slice(0,opensAt.length);
 paths.length=routes.length;lengths.length=routes.length;
 routes.forEach((route,i)=>{
  paths[i]=route.map(([x,y])=>[mirrored?18-x:x,y]);
 });
 core=paths[0][paths[0].length-1];
 paintTerrain();
}
function paintTerrain(){
 const p=terrain.getContext('2d'),wash=p.createLinearGradient(0,0,1020,660);
 const colors=levels[biome].colors;
 wash.addColorStop(0,colors[0]);wash.addColorStop(1,colors[1]);
 p.fillStyle=wash;p.fillRect(0,0,1020,660);
 for(let i=0;i<460;i++){
  p.fillStyle=i%8?'#ffffff24':'#fff1ad';
  p.fillRect((i*433)%1020,(i*i*37+i*11)%660,4,2);
 }
 // Fill square-ended strips directly on the battle grid. Overlapping strips
 // give shared routes and right-angle junctions an uninterrupted surface.
 for(const [width,color] of [[57,'#64725b'],[52,'#c39f69'],[46,'#edd3a0'],[34,'#f1dab0']]){
  p.fillStyle=color;
  for(const route of paths)for(let i=1;i<route.length;i++){
   const [x,y]=route[i-1].map(pixel),[u,v]=route[i].map(pixel);
   p.fillRect(Math.min(x,u)-width/2,Math.min(y,v)-width/2,Math.abs(x-u)+width,Math.abs(y-v)+width);
  }
 }
 const x=pixel(core[0]),y=pixel(core[1]);
 function face(points,color){p.beginPath();points.forEach(([dx,dy],i)=>i?p.lineTo(x+dx,y+dy):p.moveTo(x+dx,y+dy));p.closePath();p.fillStyle=color;p.fill()}
 p.fillStyle='#53796c';p.fillRect(x-27,y+6,54,11);
 face([[0,-38],[18,-12],[14,5],[0,14],[-19,2],[-18,-15]],'#698bb3');
 face([[0,-35],[0,9],[-16,-14]],'#ddffff');face([[0,-35],[16,-12],[0,9]],'#87dded');
}
