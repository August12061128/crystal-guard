// Native-resolution pixel textures. Each silhouette is painted into a 32px tile.
const textureCache=new Map();
const palettes=[
 ['#37754a','#72b64e','#c1ec70'],['#864739','#c67740','#ffc96f'],
 ['#446697','#82bce0','#dcfaff'],['#72632f','#d8a638','#fff482'],
 ['#454e91','#7875c9','#c6c2ff'],['#417583','#86ccd2','#ecffff'],
 ['#32795e','#61ae83','#b5d98a'],['#922f49','#e25650','#ffba65']
];
function texture(kind,id,lv=1){
 const key=[kind,id,lv].join('/');
 if(textureCache.has(key))return textureCache.get(key);
 const c=document.createElement('canvas');c.width=c.height=32;
 const p=c.getContext('2d'),ink='#233732';
 function rect(x,y,w,h,color){p.fillStyle=color;p.fillRect(x,y,w,h)}
 function poly(points,color){
  // Integer scanlines keep diagonal edges crisp at every display scale.
  for(let y=0;y<32;y++){
   const cuts=[];
   points.forEach(([x,a],i)=>{const [u,b]=points[(i+1)%points.length];if((a<=y+.5&&b>y+.5)||(b<=y+.5&&a>y+.5))cuts.push(x+(y+.5-a)*(u-x)/(b-a))});
   cuts.sort((a,b)=>a-b);
   for(let i=0;i<cuts.length;i+=2){const x=Math.round(cuts[i]);rect(x,y,Math.round(cuts[i+1])-x,1,color)}
  }
 }
 const [dark,mid,light]=palettes[id%8];
 function gem(x,y,w,h){
  poly([[x,y-h],[x+w,y-h/2],[x+w-1,y],[x,y+3],[x-w,y],[x-w,y-h/2]],ink);
  poly([[x,y-h+2],[x+w-1,y-h/2],[x,y+1],[x-w+1,y-1],[x-w+1,y-h/2]],mid);
  poly([[x,y-h+2],[x,y-1],[x-w+1,y-h/2]],light);
 }
 function head(x,y,r){
  const shape=(r)=>[[x-r+2,y-r],[x+r-2,y-r],[x+r,y-r+2],[x+r,y+r-1],[x+r-3,y+r+1],[x-r+2,y+r+1],[x-r,y+r-2],[x-r,y-r+2]];
  poly(shape(r),ink);poly(shape(r-1),dark);rect(x-r+2,y-r+2,2*r-5,r,mid);rect(x-r+3,y-r+2,3,2,light);
 }
 if(kind==='plant'){
  rect(13,12,5,16,ink);rect(14,13,2,14,'#599352');
  poly([[2,21],[10,21],[16,26],[20,23],[29,20],[28,26],[22,30],[9,30],[3,26]],ink);
  poly([[4,22],[10,23],[15,27],[9,27]],'#81b961');poly([[17,28],[23,24],[27,22],[25,26]],'#589d60');
  const crowns=lv===1?[[15,15]]:lv===2?[[9,17],[20,11]]:[[7,18],[24,17],[15,8]];
  for(const [x,y] of crowns){
   if(id===4){gem(x,y+6,5,lv===3?13:11);continue}
   if(id===3){poly([[x+1,y-7],[x+6,y-7],[x+2,y-1],[x+6,y-1],[x-4,y+9],[x-2,y+2],[x-6,y+2]],ink);poly([[x+2,y-6],[x+4,y-6],[x,y],[x+3,y],[x-2,y+5],[x,y+1],[x-4,y+1]],light);continue}
   if(id===2||id===5||id===7){
    const petals=id===2?[[0,-3],[-3,0],[3,0]]:[[-4,1],[4,1],[0,-4],[-3,-2],[3,-2]];
    for(const [dx,dy] of petals)head(x+dx,y+dy,4);
    rect(x-2,y,4,3,id===2?'#daf9fc':'#ffd777');if(id===2)rect(x,y+3,2,4,'#f0c36f');continue;
   }
   head(x,y,6);
   if(id===0){rect(x+2,y-2,7,6,ink);rect(x+3,y-1,5,3,mid);rect(x+7,y,1,2,dark);rect(x-3,y-2,2,2,ink)}
   if(id===1){rect(x-6,y-4,12,3,'#664735');rect(x,y-8,2,4,'#654834');rect(x-2,y+2,2,2,light)}
   if(id===6){rect(x-4,y-7,1,5,light);rect(x+2,y-6,1,9,light);rect(x-7,y+1,3,1,light)}
  }
 }else{
  const variants=[['#558b49','#8ec858'],['#a47f92','#e2b9ba'],['#566675','#88a39a'],['#644379','#ac7ac4'],['#695482','#ab8bc2'],['#a56740','#edab69'],['#907143','#c9a76e']];
  const [body,shine]=variants[id];
  if(id===4||id===1)for(const s of [0,1])poly(s?[[19,14],[31,4],[30,19],[24,16],[21,22]]:[[13,14],[1,4],[2,19],[8,16],[11,22]],body);
  if([2,3,5].includes(id))for(let i=0;i<3;i++){rect(2,13+i*4,7,2,ink);rect(23,13+i*4,7,2,ink)}
  poly([[4,25],[5,17],[9,10],[14,7],[21,8],[26,14],[29,23],[26,27],[8,28]],ink);
  poly([[6,24],[7,17],[12,11],[16,9],[21,11],[25,16],[27,23],[24,25],[10,26]],body);
  poly([[8,19],[12,12],[17,10],[21,12],[16,14],[12,19]],shine);
  rect(12,18,2,4,ink);rect(21,17,2,4,ink);
  if(id===3||id===5)gem(17,10,4,8);
  if(id===6){rect(7,14,8,8,shine);rect(9,16,4,4,body)}
 }
 textureCache.set(key,c);return c;
}
const artCache=new Map();
function art(name,ext='png'){
 if(!artCache.has(name)){const image=new Image();image.src='art/'+name+'.'+ext;artCache.set(name,image)}
 return artCache.get(name);
}
function sprite(kind,id,lv,x,y,size){
 const image=art(kind+'-'+id+(kind==='plant'?'-'+lv:''));
 if(!image.naturalWidth)return;
 const ratio=size/Math.max(image.width,image.height),w=image.width*ratio,h=image.height*ratio;
 g.drawImage(image,x-w/2,y-h/2,w,h);
}
function plantIcon(id){
 const img=document.createElement('img');img.src=art('plant-'+id+'-1').src;img.alt='';img.className='pixel-icon';return img;
}
// Palette-indexed 12px inventory tiles, shared by loot rewards and storage.
const lootPatterns=[
 ['........GG..','.......G..G.','........GG..','.......wW...','......wW....','.....wW.....','...SSS......','..ShhSS.....','.ShhhSS.....','.ShhSS......','.SSSS.......'],
 ['......oY....','.....w..Y...','....GG......','...kkkk.....','..kssssk....','.kShssssk...','.kssssssk...','.kssssssk...','..kssssk....','...kkkk.....'],
 ['...Y..Y.....','...wYYw.....','....GG......','...wwww.....','..wWWWWw....','.wWWYYWWw...','.wWYGGYWw...','.wWWYYWWw...','..wwwwww....'],
 ['...GGGG.....','..GhhhhG....','.GhcchhcG...','.GhcccchG...','.GccccccG...','..GccccG....','...GGGGw....','.......wW...','........wW..','.........ww.'],
 ['.GGGGGGGGGG.','.GYYGGYYYoG.','.GYoooooYoG.','.GYoYYooooG.','.GYoYYooooG.','..GYoooooG..','..GYoooooG..','...GYoooG...','....GooG....','.....GG.....'],
 ['..wwwwwww...','...hYYYh....','...hcYch....','....hYh.....','.....Y......','....hch.....','...hchch....','...hYYYh....','..wwwwwww...'],
 ['....www.....','....hhh.....','....hch.....','...hhchh....','..hhccchh...','.hhccccchh..','.hcCChCCch..','.hcCCCC Cch.'.replace(' ',''),'..hCCCCCh...','...hhhhh....'],
 ['....rrrr....','..rrhrrrrr..','.rrhhhrrhrr.','.rrrrrrhhh r.'.replace(' ',''),'rrrrhhrrrrrr','..wwwwwwww..','....YhhY....','....YhhY....','...YYYYYY...'],
 ['..wwwwwwww..','.wWWGWWGWWw.','wWWYGWWGYWWw','wWWYGWWGYWWw','wwwwGGGGwwww','wWWYGYYGYWWw','wWWYGkkGYWWw','wWWWGGGGWWWw','wWWYGWWGYWWw','.wwwwwwwwww.']
];
const lootColors={G:'#b58032',Y:'#ffd77b',w:'#563c32',W:'#ac6638',S:'#769398',h:'#e1eee1',s:'#51616b',k:'#263536',o:'#e59439',c:'#96d9db',C:'#398ca9',r:'#ce645b'};
function lootIcon(id){
 const key='item/'+id;
 if(!textureCache.has(key)){
  const tile=document.createElement('canvas');tile.width=tile.height=16;
  const ctx=tile.getContext('2d');
  lootPatterns[id].forEach((row,y)=>Array.from(row).forEach((v,x)=>{
   if(lootColors[v]){ctx.fillStyle=lootColors[v];ctx.fillRect(x+2,y+2,1,1)}
  }));
  textureCache.set(key,tile);
 }
 const img=document.createElement('img');img.alt='';img.className='loot-icon';img.src=textureCache.get(key).toDataURL();return img;
}
