"use strict";
// Each phrase has a distinct approach, obstacle and landing. Heights are measured from the meadow floor.
function level(n) {
  const machines = [], solids = [], enemies = [], items = [], spikes = [], landmarks = [];
  let x = 0;
  function block(x,y,w,h,type='ground',axis='',prize='coin',amplitude=0) {
    const tile = {x,y,w,h,type,axis,ox:x,oy:y,prize,amplitude,used:false,bump:0,dx:0,dy:0};
    solids.push(tile);
    return tile;
  }
  function item(x,y,type='coin') { items.push({x,y,w:12,h:12,type}); }
  function ground(width,height=0) {
    const tile=block(x,FLOOR-height,width,H-FLOOR+height+32);
    x+=width;
    return tile;
  }
  function guard(tile,kind=0,at=.56) {
    const base=tile.x+tile.w*at-8, floor=tile.y;
    const radius=Math.min(40,base-tile.x-4,tile.x+tile.w-base-20);
    enemies.push({x:base,y:floor-19,w:16,h:19,base,floor,radius,dir:-1,kind,
      mount:tile.axis?solids.indexOf(tile):-1,stun:0,clock:0,vy:0,windup:0,reload:0});
  }
  function gap(width,height=0) {
    const bank=solids.at(-1);
    item(x+width/2-6,Math.min(bank?.y??FLOOR,FLOOR-height)-38);
    x+=width;
  }
  function deck(width,height,axis='',amp=0) {
    const tile=block(x,FLOOR-height,width,10,axis?'moving':'platform',axis,'coin',amp);
    item(x+width/2-6,tile.y-22);
    x+=width;
    return tile;
  }
  function mark(name) { landmarks.push({x,name}); }
  function cache(height=0,prize='wool') {
    const base=x;
    ground(186,height);
    block(base+77,FLOOR-height-46,24,16,'question','',prize);
    block(base+101,FLOOR-height-46,27,16,'platform');
  }
  function stairs(heights,width=82,kind=-1) {
    heights.forEach((h,i)=>{
      const tile=ground(width+(i===heights.length-1?42:0),h);
      if(i===heights.length-1&&kind>=0)guard(tile,kind,.62);
      else item(tile.x+tile.w*.60,tile.y-20);
    });
  }
  function crossing(heights,axes='',space=32,width=67,amp=15) {
    heights.forEach((h,i)=>{
      gap(space,i?heights[i-1]:0);
      deck(width,h,axes[i]==='x'?'x':axes[i]==='y'?'y':'',amp);
    });
    gap(space,heights.at(-1)); ground(142);
  }
  function junction(heights,kind,low=false) {
    const base=x, lane=ground(heights.length*105+130);
    guard(lane,kind,.40);
    if(low)guard(lane,0,.77);
    heights.forEach((h,i)=>{
      const tile=block(base+35+i*105,FLOOR-h,low&&i>0?87:70,11,'platform');
      item(tile.x+30,tile.y-18,i===heights.length-2?'wool':'coin');
    });
  }
  function belt(width,direction,height=0){
    const tile=ground(width,height);tile.belt=direction;return tile;
  }
  function machine(kind,tile,offset){
    const w=kind==='press'?48:20;
    machines.push({kind,x:tile.x+(tile.w-w)/2,floor:tile.y,w,offset});
  }
  function finish(){const length=x;return {solids,enemies,items,spikes,machines,landmarks,length};}
  if(n>=3) {
    ground(n===4?W:690);
    if(n===3){item(196,FLOOR-17,'wool');item(440,FLOOR-17,'wool')}
    else {
      for(const start of [48,199,350])block(start,FLOOR-49,106,8,'moving','x','coin',15);
      for(const start of [138,295])block(start,FLOOR-96,83,8,'moving','y','coin',8);
    }
    return finish();
  }
  if(n===0) {
    mark('牧場の入口');
    guard(ground(310),0,.74);
    cache();guard(ground(205),0,.64);stairs([14,0],77);
    mark('羊飼いの丘');
    stairs([18,39,62],105);
    const summit=ground(198,84);guard(summit,0,.72);
    // Short patrols keep the downhill soldiers within a held stomp's landing arc.
    for(const [height,kind] of [[66,0],[46,0],[25,1]]){
      guard(ground(133,height),kind,.65);
      enemies.at(-1).radius=9;
    }
    ground(138);cache(0,'coin');
    mark('谷の丸太橋');
    stairs([14,32],78);
    crossing([31,51,73,47],'',40,96);
    item(x-89,FLOOR-18,'wool');
    mark('救出の丘');
    guard(ground(210),1);junction([29,55,77,46],0);
    stairs([20,43,66],79);guard(ground(142,62),0);
    guard(ground(135,38),0);ground(120,18);
    gap(38,18);deck(102,22);gap(31,22);guard(ground(205),1,.53);
    ground(106);
  } else if(n===1) {
    mark('毛刈り隊の前線');ground(136);
    const front=belt(270,-1);
    block(front.x+138,FLOOR-22,18,22,'metal');
    guard(front,2,.74);enemies.at(-1).radius=7;
    cache();belt(225,1);stairs([20,43,20],79);guard(ground(150),0);
    mark('崩れかけた鉄橋');
    crossing([16,35,56,41,59,33,15],'',38,95);
    mark('蒸気噴出設備');cache();
    for(const [dir,offset] of [[1,0],[-1,1.25],[1,2.05]]){
      const tile=belt(213,dir);machine('steam',tile,offset);ground(75);
    }
    mark('工場入口の防衛線');belt(246,1);stairs([24,47,69],85);
    guard(belt(196,-1,69),2);ground(125,38);
    const base=x;ground(340);block(base+82,FLOOR-36,84,10,'platform');
    item(base+115,FLOOR-55);guard(belt(212,1),1);gap(42);
    ground(132);cache(0,'coin');guard(ground(190),0);ground(120);
  } else {
    mark('大型プレス機4連続');
    for(let i=0;i<4;i++){
      machine('press',belt(318,i%2?-1:1),[0,.95,2.1,.65][i]);
      machines.at(-1).period=[3.8,4.15,3.65,4.35][i];
    }
    mark('トゲ地帯の搬送ライン');
    function spikeLane(elevations,gaps,directions,axes=[]){
      const start=x;
      elevations.forEach((h,i)=>{
        const tile=deck(130,h,axes[i]||'',10);
        tile.belt=directions[i];x+=gaps[i]||0;
      });
      const end=x;
      block(start,FLOOR,end-start,H-FLOOR+32);
      spikes.push({x:start+24,y:FLOOR-8,w:end-start-38,h:8});
    }
    spikeLane([29,47,38,46,34,52,37,26],[78,63,161,62,89,60,86],[1,-1,1,-1,1,-1,1,-1]);
    ground(130);
    mark('振り子式巨大斧');
    function axe(width,offset,period){
      const lane=ground(width);
      machines.push({kind:'axe',x:lane.x+width/2,floor:FLOOR,offset,period,w:32});
    }
    axe(420,0,3.4);axe(380,1.4,3.8);axe(420,.8,3.2);
    mark('毛刈り隊の集中攻撃');
    for(let i=0;i<2;i++){
      stairs([15,34,52],80,0);
      const lane=ground(480);guard(lane,1,.24);guard(lane,0,.72);
      guard(block(lane.x+64,FLOOR-61,89,10,'platform'),2);
      guard(block(lane.x+233,FLOOR-45,101,10,'moving',i?'y':'x','coin',17),i?1:2);
    }
    cache();mark('工場の最終関門');
    machine('press',belt(265,1),1.1);
    spikeLane([22,40,35,26],[97,64,72],[1,0,0,-1],['','y','x','']);
    axe(340,1.5,3.55);machine('steam',belt(220,-1),.65);
    stairs([19,36,18],74);machine('press',belt(231,1),2.1);
    ground(120);
  }
  return finish();
}
