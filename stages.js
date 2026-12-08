"use strict";
// Each phrase has a distinct approach, obstacle and landing. Heights are measured from the meadow floor.
function level(n) {
  const solids = [], enemies = [], items = [], spikes = [], landmarks = [];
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
      stun:0,clock:0,vy:0,windup:0,reload:0});
  }
  function gap(width,height=0) {
    item(x+width/2-6,FLOOR-height-42);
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
  function patrol(kinds,heights=[]) {
    kinds.forEach((k,i)=>guard(ground(170+(i%2)*30,heights[i]||0),k));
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
  function spikeBridge(count,axis='') {
    ground(84);const base=x;ground(count*97+22);
    spikes.push({x:base+7,y:FLOOR-8,w:count*97-2,h:8});
    for(let i=0;i<count;i++){
      const tile=block(base+i*97,FLOOR-30-(i%2)*14,65,10,
        axis&&i%2?'moving':'platform',i%2?axis:'','coin',12);
      item(tile.x+24,tile.y-18);
    }
    ground(94);
  }
  // A ferry spans a gap wider than a running jump. Its ends overlap the jump envelopes of both banks.
  function ferry(height,amplitude) {
    ground(98,height);
    const launch=x;
    gap(42+amplitude,height);
    deck(76,height+8,'x',amplitude);
    gap(42+amplitude,height);
    const bank=ground(176,height+6);
    item(bank.x+79,bank.y-17);
    landmarks.push({x:launch,name:'渡し場'});
  }
  function crane(height) {
    const shore=ground(128,height);
    item(shore.x+85,shore.y-21);
    gap(34,height);deck(81,height+42,'y',23);
    gap(30,height+43);ground(123,height+74);
    stairs([height+49,height+25,height],70);
  }
  function finish(){const length=x;return {solids,enemies,items,spikes,landmarks,length};}
  if(n>=3) {
    ground(n===4?W:690);
    if(n===4)block(215,FLOOR-45,86,9,'moving','x','coin',67);
    return finish();
  }
  if(n===0) {
    mark('牧場の入口');guard(ground(400),0,.69);
    mark('土手');stairs([18,39,18,0],112);ground(90);
    mark('毛糸小屋');cache();ground(112);cache(0,'coin');
    mark('小川');gap(37);ground(180);gap(53);ground(140);
    mark('段々畑');stairs([21,45,69,95,71,44,20,0],91);
    mark('見張り番');patrol([0,1,0],[0,16,0]);cache();patrol([2]);ground(94);
    mark('丸太橋');crossing([12,32,48,26], '',30,88);stairs([18,40,64],100);crossing([58,38,24,13],'',34,79);
    mark('水車');crossing([12,22,12],' x ',32,84);cache();
    crossing([16,31,52,35,18],' y x ',33,82);
    mark('羊毛の渡し舟');ferry(0,45);ground(96);mark('丘の尾根');junction([30,54,78,60,40,28],0);stairs([22,46,70],102,0);
    mark('羊飼いの道');crossing([68,47,33,21],'  x ',36,81);patrol([0,2]);cache();
    mark('風車の丘');stairs([24,49,75,100],95);crossing([92,73,83,56,32],' x y ',34,76);
    mark('牧柵の向こう');junction([29,52,67,39],1);crossing([14,31,20],' x ',38,84);ground(115);
  } else if(n===1) {
    mark('集荷場');cache();stairs([24,51,77,103],90,0);crossing([84,61,34],'',36);
    mark('荷車の道');junction([30,56,72,68,51,34],2,true);patrol([1,0],[0,18]);
    mark('資材置き場');spikeBridge(4);cache();stairs([23,47,73,98,121],80);
    mark('鉄橋');crossing([109,86,68,82,62,37],' x  y ',33,70);
    mark('低い搬入口');junction([28,37,40,36,53,32],2,true);cache();
    mark('積み荷');stairs([26,54,82,106],92,2);crossing([96,75,53,31],'  x ',38,72);
    mark('搬送レール');crossing([18,39,49,64,45,27],' x y x',33,72);patrol([0,2]);
    mark('運河');ferry(0,72);crane(0);mark('工具庫');junction([30,57,79,81,64,38],1,true);spikeBridge(5,'x');cache();
    mark('排水路');crossing([16,40,61,78,62,37,20],' y  x  ',34,69);stairs([21,46,73],84,1);
    mark('点検通路');crossing([54,32,48,23],'  y ',36,72);junction([32,60,84,65,39],2,true);
    mark('荷揚げ場');cache();stairs([26,50,78,103,127],90);crossing([117,94,70,48,25],' x   ',37,75);
    mark('検品台');crane(12);ferry(18,61);mark('工場正門');patrol([2,1]);spikeBridge(4);ground(130);
  } else {
    mark('第一機関室');cache();stairs([24,51,79,105],88,1);crossing([91,65,41,24],' x  ',33);
    mark('蒸気配管');junction([29,39,39,58,82,60,34],2,true);spikeBridge(5,'y');
    mark('昇降棟');stairs([23,47],78);crossing([51,73,92,112,131,116,90,67,44],' y x y x ',32,70,12);
    mark('巻上げ機');crane(12);ferry(16,64);mark('保守通路');cache();junction([31,58,84,106,87,62,36],2,true);patrol([1,2],[16,0]);
    mark('歯車の谷');crossing([19,36,58,73,55,69,46,24],' x y x  ',34,67,13);stairs([25,50,76],86,2);
    mark('炉の上');crossing([69,48,23],' x ',33);spikeBridge(6,'x');cache();
    mark('組立ライン');junction([30,39,38,62,85,65,38],2,true);stairs([23,49,75,103,128],81,0);
    mark('天井クレーン');crossing([121,103,119,98,73,88,62,38,20],' y  x y  ',33,69,12);
    mark('試運転室');patrol([1,2]);spikeBridge(4,'y');stairs([22,49,72,95],85,1);
    mark('上層キャットウォーク');crossing([87,66,83,101,84,59,36],' x y x ',32,67,14);cache();
    mark('吊り荷');ferry(0,78);crane(12);mark('予備動力室');junction([29,53,79,98,75,55,34],2,true);spikeBridge(5,'x');
    mark('最終リフト');stairs([23,47,73],82);crossing([68,90,105,83,59,36,20],' y x y ',32,74,12);
    mark('隊長室前');cache();patrol([0]);ground(120);
  }
  return finish();
}
