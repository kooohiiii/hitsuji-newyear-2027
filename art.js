"use strict";
const Art=(()=>{
const ink='#354335',cream='#fff4d6';
function rect(c,x,y,w,h,color){c.fillStyle=color;c.fillRect(Math.round(x),Math.round(y),w,h)}
function poly(c,pts,color){c.fillStyle=color;c.beginPath();pts.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.fill()}
function oval(c,x,y,rx,ry,color){c.beginPath();for(let j=-ry;j<=ry;j++){let dx=Math.round(rx*Math.sqrt(Math.max(0,1-j*j/(ry*ry))));c.rect(Math.round(x)-dx,Math.round(y+j),dx*2+1,1)}c.fillStyle=color;c.fill()}
function cloud(c,x,y,s){c.save();c.translate(x,y);c.scale(s,s);[[0,0,16,3],[12,-3,12,5],[23,-5,10,7],[34,-2,9,4],[43,0,7,2]].forEach(k=>oval(c,...k,'#fff7da'));c.restore()}
function sheep(c,x,y,s=1,dir=1,wool=1,pink=false,step=0,call=false,air=0){
 c.save();c.translate(Math.round(x),Math.round(y));c.scale(dir*s,s);
 const white=pink?'#ffc0bc':cream,shade=pink?'#d98790':'#d5cdae',light=pink?'#ffe1cf':'#fffbed';
 const leg=Math.round(Math.sin(step)*2);for(const [lx,d] of [[-9,leg],[3,-leg],[-4,-leg],[8,leg]]){rect(c,lx,-6,3,5+d+(air>0?-1:0),ink);rect(c,lx,-6,2,3,'#aa9471')}
 const fleece=wool===0?[[0,-10,11,6]]:[[-6,-11,7,6],[0,-13,8,7],[6,-11,7,6],[-10,-9,4,4],[-5,-8,6,5],[2,-8,6,5],[8,-9,4,5]];
 for(const [a,b,rx,ry] of fleece)oval(c,a,b,rx+(wool===2?2:0),ry+(wool===2?2:0),ink);
 for(const [a,b,rx,ry] of fleece)oval(c,a,b,rx-1+(wool===2?2:0),ry-1+(wool===2?2:0),wool===0?'#e3bc98':shade);
 if(wool){for(const [a,b,rx,ry] of fleece)oval(c,a-1,b-1,rx-2+(wool===2?2:0),ry-2+(wool===2?2:0),white);rect(c,-6,-16,4,1,light);rect(c,-9,-9,2,1,shade)}
 oval(c,10,-12,6,6,ink);oval(c,10,-12,5,5,'#e8c69e');oval(c,13,-10,4,3,ink);oval(c,13,-11,3,2,'#f8d8af');rect(c,12,-14,2,3,ink);rect(c,12,-14,1,1,'#fff');rect(c,15,-12,2,1,ink);rect(c,13,-8,3,call?3:1,call?'#a75248':ink);
 oval(c,6,-14,4,2,ink);oval(c,6,-14,3,1,'#c49a79');oval(c,10,-17,5,3,ink);oval(c,10,-17,4,2,white);
 rect(c,9,-11,2,1,'#d69b83');
 if(wool){rect(c,-8,-14,2,1,light);rect(c,-2,-16,2,1,shade);rect(c,0,-17,2,1,shade);rect(c,-5,-8,2,1,shade)}
 if(pink){poly(c,[[5,-20],[9,-18],[12,-21],[12,-16],[9,-17],[5,-16]],'#c54748')}c.restore()
}
function hill(c,y,h,w,phase,col){const pts=[[0,306]];for(let x=0;x<=548;x+=4)pts.push([x,Math.round(y+Math.sin(x/w+phase)*h+Math.sin(x/25+phase)*h*.16)]);pts.push([548,306]);poly(c,pts,col)}
function tree(c,x,y,s){c.save();c.translate(x,y);c.scale(s,s);rect(c,-2,-14,4,14,'#846748');for(let a of [[0,-22,10,13],[-7,-17,7,8],[6,-17,8,9]])oval(c,...a,'#486c50');oval(c,-3,-24,8,9,'#789253');oval(c,-5,-26,6,5,'#a4ae67');c.restore()}
function barn(c,x,y){rect(c,x,y-20,44,20,'#d0ad7a');rect(c,x+4,y-22,19,22,'#aa6550');poly(c,[[x-4,y-20],[x+7,y-34],[x+34,y-34],[x+49,y-20]],'#735947');poly(c,[[x-4,y-20],[x+7,y-34],[x+18,y-20]],'#b36d52');rect(c,x+7,y-12,9,12,'#674f3d');rect(c,x+27,y-16,9,6,'#68664c')}
function grass(c,x,y,i){rect(c,x,y,3,1,'#78975b');rect(c,x+1,y-2,1,2,'#799855');if(i%5===0){rect(c,x,y-4,3,2,i%2?'#fff3bf':'#d8805f');rect(c,x+1,y-5,1,4,'#e8bd5e')}}
function factory(c,x,y){rect(c,x,y-25,79,25,'#778a7a');for(let i=0;i<3;i++){rect(c,x+8+i*20,y-49+i*6,6,41,'#7b8279');rect(c,x+7+i*20,y-49+i*6,8,3,'#b28c71');rect(c,x+6+i*23,y-15,13,6,'#afc3ab')} }
function field(c,cam=0,stage=1,title=false){const g=c.createLinearGradient(0,0,0,208);g.addColorStop(0,title?'#c4d9c8':'#94cdc7');g.addColorStop(.72,'#f4e6c3');g.addColorStop(1,'#ffeac3');c.fillStyle=g;c.fillRect(0,0,544,306);
 oval(c,title?358:403,59,27,27,'#dc8062');for(let i=0;i<7;i++)cloud(c,((80+i*103-cam*.055)%760+760)%760-68,20+(i*19)%56,.52+(i%3)*.22);
 const mx=title?352:330-(cam*.025)%120;poly(c,[[mx-110,145],[mx-40,108],[mx-11,78],[mx+4,77],[mx+32,106],[mx+106,146]],'#9eaaa0');poly(c,[[mx-36,104],[mx-11,78],[mx+4,77],[mx+29,104],[mx+12,97],[mx+13,103],[mx+1,94],[mx-6,100],[mx-7,95],[mx-17,103],[mx-16,97]],'#ffefd0');
 hill(c,145,15,76,cam*.001,'#99b49a');hill(c,159,12,47,2+cam*.0015,'#829e7b');hill(c,175,12,70,1+cam*.002,'#b5be7d');
 for(let i=0;i<12;i++){let x=((i*57-cam*.22)%690+690)%690-45;if(stage===2&&i%3===1&&cam>400)factory(c,x,181);else if(i%6===3)barn(c,x,183);else tree(c,x,183+Math.sin(i)*6,.6+(i%3)*.17)}
 hill(c,197,9,60,cam*.003,'#9db475');hill(c,219,14,83,1+cam*.003,'#809e63');for(let i=-1;i<19;i++){let x=i*35-(cam*.42)%35,y=207+Math.round(Math.sin((x+cam*.2)/84)*5);rect(c,x,y,36,3,'#bead75');rect(c,x,y+6,36,2,'#b6a271');rect(c,x,y-4,3,15,'#927e58');rect(c,x,y-4,1,14,'#e3cd90')}
 if(stage===2&&cam>500){c.save();c.globalAlpha=Math.min(1,(cam-500)/1600);rect(c,0,213,544,13,'#899184');rect(c,0,212,544,2,'#b5b79c');for(let x=-(cam*.43)%39;x<544;x+=39){rect(c,x,221,15,1,'#c2c1a1');rect(c,x,199,2,15,'#697e70')}rect(c,0,201,544,1,'#8a9885');rect(c,0,206,544,1,'#8a9885');c.restore()}
 if(title){hill(c,251,16,106,1.1,'#6e9159');hill(c,245,23,101,.7,'#9cab67');for(let i=0;i<280;i++){let x=(i*163)%544,y=249+(i*71)%58;if(y>246+Math.sin(x/101+.7)*23)grass(c,x,y,i)}
 oval(c,405,234,48,5,'#748957');sheep(c,405,230,3.05,-1);sheep(c,486,242,1.38,-1);tree(c,534,209,1.55);
 for(let i=0;i<10;i++)grass(c,23+i*53,281+(i%3)*6,5*i)}
}
function interior(c,cam,boss=false){
 c.fillStyle=boss?'#374943':'#465b52';c.fillRect(0,0,544,306);
 for(let i=0;i<8;i++){
 let index=i+Math.floor(cam*.34/91)-1,x=(i-1)*91-(cam*.34)%91;
 rect(c,x,0,4,245,'#34463f');rect(c,x+5,0,1,245,'#758477');
 rect(c,x+10,50,68,114,'#344a43');rect(c,x+12,52,64,110,'#617268');
 if((index+12)%3===0){for(let j=0;j<3;j++){let cy=78+j*30,cx=x+32+(j%2)*23;for(let k=0;k<8;k++){let a=k*Math.PI/4;rect(c,cx+Math.cos(a)*12-3,cy+Math.sin(a)*12-3,6,6,'#43594f')}oval(c,cx,cy,13,13,'#43594f');oval(c,cx,cy,8,8,'#7f8e7c');oval(c,cx,cy,4,4,'#42564d')}}
 else{for(let k=0;k<6;k++){rect(c,x+16,64+k*15,55,7,'#4d6157');rect(c,x+16,64+k*15,55,1,'#899382')}}
 rect(c,x+14,24,18,9,'#31483e');rect(c,x+16,26,14,4,'#cd9c68');for(let y of [10,190,228])rect(c,x+6,y,2,2,'#919d8c');
 rect(c,x+27,186,8,38,'#384c42');rect(c,x+28,187,3,36,'#869080');
 }
 rect(c,0,174,544,8,'#788476');rect(c,0,180,544,4,'#364c42');rect(c,0,224,544,26,'#52685b');
 for(let x=18-(cam*.4)%68;x<544;x+=68){rect(c,x,171,5,15,'#3c5147');rect(c,x+1,172,2,11,'#8b9887')}
 if(boss){rect(c,193,48,150,88,'#31473f');rect(c,196,51,144,82,'#52665a');rect(c,199,54,138,76,'#495f54');c.save();c.fillStyle='#bac2a3';c.textAlign='center';c.font='bold 23px serif';c.fillText('毛 刈 隊',268,98);c.font='8px monospace';c.fillText('S H E A R I N G   H Q',268,116);c.restore()}
}
function ground(c,x,y,w,h,metal){rect(c,x,y,w,h,metal?'#505b51':'#a88055');c.save();c.beginPath();c.rect(x,y,w,h);c.clip();for(let i=0;i<w;i+=16){rect(c,x+i,y+10,1,4,metal?'#bec0a5':'#92704f');rect(c,x+i+3,y+22,5,2,metal?'#687567':'#c49a64');rect(c,x+i+11,y+31,3,2,metal?'#748173':'#8d7051')}rect(c,x,y,w,3,metal?'#c4c7ac':'#d0d784');rect(c,x,y+3,w,5,metal?'#899788':'#829b55');rect(c,x,y+8,w,2,metal?'#333f37':'#627c47');c.restore()}
function soldier(c,e,t){c.save();c.translate(Math.round(e.x+8),Math.round(e.y+19));c.scale(e.dir,1);let col=['#65806b','#a26b59','#647387'][e.kind];rect(c,-6,-4,4,4,ink);rect(c,2,-4,4,4,ink);rect(c,-7,-11,13,8,ink);rect(c,-6,-10,11,6,col);oval(c,0,-13,6,5,'#dcb995');rect(c,2,-14,2,2,ink);oval(c,-1,-17,7,4,col);rect(c,-8,-16,17,2,ink);rect(c,-2,-19,2,2,'#e9bc6f');rect(c,5,-9,4,3,'#e2ba96');rect(c,8,-10,4,5,'#515b50');if(e.kind===1){poly(c,[[9,-9],[14,-15],[12,-9],[16,-11],[13,-7]],'#f2e6ce')}else rect(c,9,-12,4,2,e.kind===2?'#eca954':'#ddd9bd');if(e.stun>0)rect(c,-2,-25,3,3,'#ffda6b');c.restore()}
function boss(c,x,y,hp,t,flinch=0,swing=0,armed=true){c.save();c.translate(Math.round(x),Math.round(y));let sway=Math.round(Math.sin(t*4)*1.5);c.translate(flinch?3:0,sway);const skin='#cb835d',sh='#9d5647',lit='#e8aa76',deep='#653e3b';function p(pts,col){poly(c,pts,col)}
 function muscle(x,y,rx,ry){oval(c,x,y,rx,ry,deep);oval(c,x,y-1,rx-1,ry-1,sh);oval(c,x-1,y-2,rx-2,ry-2,skin);if(rx>4)oval(c,x-2,y-ry/3|0,rx-4,Math.max(1,ry/3|0),lit)}
 if(hp===1){for(let i=0;i<17;i++){let a=i*.39;let bx=Math.cos(a)*39,by=-48+Math.sin(a)*48;p([[bx-4,by+4],[bx+Math.sin(i+t*6)*4,by-8-i%5],[bx+4,by+3]],'#e7b749')}}
 for(let sign of [-1,1]){let a=sign;muscle(15*a,-26,10,18);muscle(18*a,-12,7,12);p([[a*10,-9],[a*23,-10],[a*25,-3],[a*31,0],[a*31,3],[a*10,3]],'#38463e');rect(c,Math.min(a*29,a*12),-4,17,4,'#e67859');rect(c,Math.min(a*29,a*12),0,18,2,'#f7cc69')}
 p([[-19,-83],[18,-83],[24,-70],[15,-43],[12,-34],[-13,-34],[-21,-67]],deep);muscle(0,-62,20,24);
 for(let a of [-1,1]){muscle(a*13,-71,14,10);muscle(a*25,-72,10,10);muscle(a*30,-62,9,11);muscle(a*32,-52,7,9);muscle(a*31,-45,6,6);for(let j=0;j<3;j++)muscle(a*5,-60+j*6,5,4)}
 if(hp>=2){p([[-18,-82],[-13,-82],[-11,-70],[9,-67],[15,-82],[20,-80],[17,-64],[hp===3?13:3,-40],[-13,-40],[-19,-64]],'#218a88');p([[-16,-71],[13,-57],[9,-51],[-15,-64]],'#ef775d');p([[-13,-59],[9,-48],[6,-44],[-13,-52]],'#e9bd57')}
 p([[-15,-43],[14,-43],[23,-27],[9,-24],[1,-31],[-7,-24],[-23,-28]],'#6f4e75');rect(c,-15,-42,29,4,'#edb950');p([[7,-38],[15,-37],[20,-29],[11,-27]],'#e97964');
 muscle(0,-86,7,8);p([[-9,-102],[-4,-107],[6,-106],[10,-100],[8,-89],[3,-84],[-4,-85],[-9,-91]],deep);p([[-8,-99],[6,-103],[8,-95],[5,-89],[1,-86],[-5,-89]],skin);rect(c,-7,-95,4,2,lit);p([[-5,-91],[4,-91],[1,-88],[-4,-89]],hp===3?'#fff2cf':deep);
 p([[-10,-99],[-9,-105],[-5,hp===1?-117:-109],[-2,-107],[2,hp===1?-122:-110],[5,-108],[10,hp===1?-116:-106],[10,-99],[4,-102],[-4,-100]],hp===1?'#f8ce56':'#303a35');rect(c,-10,-98,18,2,deep);rect(c,-9,-98,6,4,'#263731');rect(c,0,-98,7,4,'#263731');rect(c,-8,-98,4,1,'#c1cebf');
 // Angular highlights follow the shoulders, quadriceps and cheekbones.
 for(let a of [-1,1]){
 p([[a*21,-77],[a*25,-80],[a*30,-76],[a*27,-76],[a*22,-73]],'#f2b786');
 p([[a*34,-65],[a*35,-59],[a*31,-56],[a*33,-60]],'#934d42');
 p([[a*32,-55],[a*34,-52],[a*31,-47]],'#efb183');
 p([[a*12,-26],[a*18,-26],[a*19,-22],[a*16,-16],[a*17,-22]],'#edab78');
 p([[a*20,-20],[a*19,-14],[a*16,-12],[a*17,-16]],'#a25c49');
 rect(c,a*18-3,-9,7,2,'#efc68c');rect(c,a*20-3,-6,6,2,'#4a9384');
 }
 p([[-7,-93],[-4,-91],[-2,-91],[-5,-94]],'#f2b788');p([[0,-96],[-2,-92],[1,-92]],'#9c5646');
 if(hp===1){p([[-19,-75],[-10,-68],[-2,-69],[-7,-66],[-16,-68]],'#ad634d');p([[1,-69],[9,-67],[18,-74],[15,-68],[6,-65]],'#925343')}
 c.save();c.translate(-31,-46);c.rotate(flinch?-.45:Math.sin(t*3)*.09+swing);
 if(armed){p([[0,4],[-5,3],[-22,-14],[-21,-20],[-10,-25],[0,-12],[3,-3]],'#765637');
 p([[-3,0],[-18,-14],[-18,-19],[-10,-21],[0,-8]],'#dfa641');
 p([[-15,-17],[-11,-19],[-3,-9],[-6,-8]],'#ffe38b');
 p([[-23,-17],[-24,-23],[-11,-29],[-8,-23]],'#ffca55');
 for(let i=0;i<6;i++)rect(c,-24+i*2,-25-Math.floor(i*.9),1,4,'#fff1bd');}
 oval(c,0,0,5,5,deep);oval(c,-1,-1,4,4,skin);for(let i=0;i<3;i++)rect(c,-4,-3+i*2,4,1,'#eeb387');
 c.restore();c.restore()}
function coin(c,x,y,t){let w=2+Math.round(Math.abs(Math.cos(t*4))*2);oval(c,x,y,w,6,'#956c38');oval(c,x,y-1,w-1,4,'#ecc14e');rect(c,x-1,y-3,1,5,'#fff3a5')}
function cage(c,x,y,pink,open){sheep(c,x,y-1,1, -1,1,pink);rect(c,x-20,y,40,3,ink);rect(c,x-20,y-32,40,4,'#6d7362');for(let j=-19;j<=19;j+=6)if(!open||Math.abs(j)>14)rect(c,x+j,y-29,2,29,'#667361')}
return {rect,poly,oval,sheep,field,interior,ground,soldier,boss,coin,cage,ink,cream}
})();
