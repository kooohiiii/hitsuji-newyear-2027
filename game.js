"use strict";
const FLOOR=248,W=544,H=306,STEP=1/120;
const titles=['草原・牧場','工場への道','毛刈り隊本部','壁画の廊下','毛刈り隊隊長'];
function intersects(a,b){return a.x<b.x+b.w&&a.x+a.w>b.x&&a.y<b.y+b.h&&a.y+a.h>b.y}
// Rendering and collision use the same machine geometry and simulation clock.
function machineFrame(machine,time){
 const {kind,x,floor,w,offset}=machine;
 const phase=(time+offset)%3.8;
 const warning=phase>=1.55&&phase<2.28;
 if(kind==='steam'){
   const active=phase>=2.28&&phase<3.1;
   return {warning,active,x,y:floor-48,w,h:48};
 }
 let drop=0;
 if(phase>=2.28&&phase<2.52)drop=(phase-2.28)/.24;
 else if(phase>=2.52&&phase<2.84)drop=1;
 else if(phase>=2.84)drop=Math.max(0,1-(phase-2.84)/.72);
 return {warning,active:true,x,y:floor-116+96*drop,w,h:20};
}
class Game{
 constructor(seed=(Math.random()*4294967296)>>>0){this.seed=seed;this.mode='title';this.time=0;this.t=0;this.coins=0;this.safe=false;this.boxes=false;this.fx=[]}
 random(){this.seed=(Math.imul(this.seed,1664525)+1013904223)>>>0;return this.seed/4294967296}
 start(){this.deaths=0;this.stageTime=0;this.time=0;this.coins=0;this.enter(0,1)}
 enter(n,wool){this.n=n;this.l=level(n);this.t=0;this.cam=0;this.mode='play';this.delay=0;this.fx=[];this.waves=[];this.saved=this.coins;this.p={x:32,y:FLOOR-19,w:19,h:19,vx:0,vy:0,dir:1,wool,inv:0,voice:0,cool:0,ground:null,coyote:0,buffer:0};this.b=newCaptain();this.bolts=[];this.platformTime=0;this.chain=0;this.dustClock=0;this.banner=1}
 burst(x,y,color,count=10){for(let i=0;i<count;i++)this.fx.push({x,y,vx:(Math.random()-.5)*95,vy:-25-Math.random()*85,life:.4+Math.random()*.35,color})}
 dust(p,count){for(let j=0;j<count;j++)this.fx.push({x:p.x+9,y:p.y+p.h-2,vx:(Math.random()-.5)*40-p.vx*.15,vy:-8-Math.random()*18,life:.12+Math.random()*.09,color:'#e6cca3'})}
 die(){if(this.mode!=='play')return;this.deaths=(this.deaths||0)+1;this.mode='dead';this.delay=1.75;this.deathY=Math.min(this.p.y+10,FLOOR+11);Sound.fx('hit');this.burst(this.p.x+9,this.p.y+8,'#fff3db')}
 hurt(sourceX=this.p.x+this.p.dir*12){let p=this.p;if(p.inv>0||this.safe||this.mode!=='play')return;if(!p.wool){this.die();return}p.wool--;p.inv=1.5;p.vx=p.x<sourceX?-82:82;p.vy=-75;p.knock=.09;p.ground=null;p.coyote=0;this.burst(p.x+9,p.y+8,'#fff3db');Sound.fx('shear')}
 cry(){let p=this.p;if(p.cool>0)return;p.voice=.34;p.cool=1;Sound.fx('baa');for(let e of this.l.enemies){let d=(e.x+8-p.x-9)*p.dir;if(d>=-4&&d<77&&Math.abs(e.y-p.y)<36){e.stun=.31;if(e.windup>0){e.windup=0;e.reload=2.1}}}if(this.n===4&&Math.abs(p.x-this.b.x)<100)this.b.reaction=.45}
 transform(){let b=this.b;if(b.hp<=0||this.mode!=='play')return;this.waves=[];b.action='rest';b.turn=0;b.shots=0;b.y=FLOOR;b.swing=0;b.hp--;b.change=0;Sound.fx('bossHit');this.burst(b.x,FLOOR-64,'#ed735d',25);this.mode=b.hp?'transform':'defeat';this.delay=[1.25,4,2][b.hp];Sound.fx(b.hp?'rip':'defeat');if(b.hp)Sound.fx('transform')}
 tick(dt,k){if(['title','pause','clear','trialDone'].includes(this.mode))return;this.t+=dt;this.banner-=dt;
 for(let f of this.fx){f.x+=f.vx*dt;f.y+=f.vy*dt;f.vy+=195*dt;f.life-=dt}this.fx=this.fx.filter(f=>f.life>0);
 if(this.mode!=='transform'&&!(this.mode==='rescue'&&this.n===4))this.time+=dt;
 if(this.mode!=='play'){this.delay-=dt;if(this.mode==='transform'){this.b.change+=dt;if(this.delay>0&&Math.floor(this.t*16)!==Math.floor((this.t-dt)*16))this.burst(this.b.x,FLOOR-65,this.b.hp===1?'#eec653':'#de816f',1)}
 if(this.delay<=0){if(this.mode==='dead'){this.coins=this.saved;this.enter(this.n===4?3:this.n,1)}else if(this.mode==='rescue'){if(this.n===0&&this.trial){this.mode='trialDone'}else if(this.n===4){this.mode='clear';Sound.fx('clear')}else this.enter(this.n+1,this.p.wool)}else{this.mode='play';this.b.fire=1.45;this.p.inv=Math.max(this.p.inv,1.25)}}return}
 Sound.music(dt,this.n===4?3:Math.min(2,this.n),this.n===4&&this.b.hp===1);
 let p=this.p,l=this.l;this.platformTime+=dt;for(let s of l.solids){s.bump=Math.max(0,s.bump-dt);if(!s.axis)continue;let v=Math.sin(this.platformTime*(this.n===4?.92:1.5))*(s.amplitude||18),nx=s.ox+(s.axis==='x'?v:0),ny=s.oy+(s.axis==='y'?v:0);s.dx=nx-s.x;s.dy=ny-s.y;s.x=nx;s.y=ny;if(p.ground===s){p.x+=s.dx;p.y+=s.dy}
 else if(intersects(p,s)){
   if(s.dx>0&&p.x>=s.x+s.w-s.dx-.01)p.x=s.x+s.w;
   if(s.dx<0&&p.x+p.w<=s.x-s.dx+.01)p.x=s.x-p.w;
   if(s.dy>0&&p.y>=s.y+s.h-s.dy-.01)p.y=s.y+s.h;
   if(s.dy<0&&p.y+p.h<=s.y-s.dy+.01){p.y=s.y-p.h;p.vy=0;p.ground=s}
 }
 }
 p.cool=Math.max(0,p.cool-dt);p.voice=Math.max(0,p.voice-dt);p.inv=Math.max(0,p.inv-dt);if(k.cry)this.cry();p.buffer=k.press?.14:Math.max(0,p.buffer-dt);p.coyote=p.ground?.095:Math.max(0,p.coyote-dt);
 const wasGround=p.ground;let move=Number(!!k.right)-Number(!!k.left);if(move)p.dir=move;let dv=move*145-p.vx;p.knock=Math.max(0,(p.knock||0)-dt);if(!p.knock)p.vx+=Math.sign(dv)*Math.min(Math.abs(dv),dt*(p.ground?1460:990));
 if(p.buffer&&p.coyote){this.dust(p,4);p.vy=-250;p.ground=null;p.buffer=p.coyote=0;Sound.fx('jump')}
 const near=l.solids.filter(s=>s.x<p.x+85&&s.x+s.w>p.x-85);
 if(wasGround)p.carry=(wasGround.belt||0)*72.5;
 else if(p.carry)p.carry=Math.sign(p.carry)*Math.max(0,Math.abs(p.carry)-95*dt);
 const horizontal=p.vx+(p.carry||0);
 p.x=Math.max(0,Math.min(l.length-p.w,p.x+horizontal*dt));
 for(let s of near)if(intersects(p,s)&&horizontal){p.x=horizontal>0?s.x-p.w:s.x+s.w;p.vx=0;p.carry=0}
 let old=p.y+p.h;p.vy+=dt*(p.vy<0&&!k.jump?1080:530);p.y+=p.vy*dt;p.ground=null;
 for(let s of near)if(intersects(p,s)){if(p.vy>=0&&old<=s.y+1){p.y=s.y-p.h;p.vy=0;p.ground=s}else if(p.vy<0&&old-p.h>=s.y+s.h-1){p.y=s.y+s.h;p.vy=0;if(s.type==='question'&&!s.used){s.used=true;s.bump=.2;l.items.push({x:s.x+5,y:s.y-13,w:12,h:12,type:s.prize});Sound.fx('block')}}}
 if(p.ground){this.chain=0;this.dustClock-=dt;if(!wasGround){this.dust(p,4);this.dustClock=.15}else if(Math.abs(p.vx)>90&&this.dustClock<=0){this.dust(p,1);this.dustClock=.14}}
 if(p.y>H+24){this.die();return}
 for(let e of l.enemies){if(e.dead||Math.abs(e.x-p.x)>W)continue;e.stun=Math.max(0,e.stun-dt);if(e.kind===2&&!e.stun){
   e.reload=Math.max(0,e.reload-dt);
   if(e.windup>0){
     e.windup-=dt;
     if(e.windup<=0){this.bolts.push({x:e.x+8+e.dir*11,y:e.y+11,dir:e.dir,travel:0});e.reload=2.4}
   }else if(!e.reload&&Math.abs(p.x-e.x)<94&&Math.abs(p.y-e.y)<30){
     e.dir=p.x<e.x?-1:1;e.windup=.43;
   }
 }
 if(!e.stun&&!(e.windup>0)){e.clock+=dt;e.x+=e.dir*[24,27,42][e.kind]*dt;if(Math.abs(e.x-e.base)>e.radius){e.dir=e.x>e.base?-1:1;e.x=e.base-e.dir*e.radius}if(e.kind===1){if(e.y>=e.floor-e.h&&e.clock>=2){e.vy=-148;e.clock=0}e.vy+=460*dt;e.y=Math.min(e.floor-e.h,e.y+e.vy*dt);if(e.y===e.floor-e.h)e.vy=0}}
 if(intersects(p,e)){if(p.vy>0&&old<=e.y+5){e.dead=true;e.flatUntil=this.t+.18;p.vy=k.jump?-235:-142;p.ground=null;p.coyote=0;this.chain=Math.min(5,this.chain+1);this.burst(e.x+8,e.y+7,'#b89465');Sound.fx('stomp',this.chain)}else this.hurt(e.x+8)}}
 if(this.mode!=='play')return;
 for(const bolt of this.bolts){
   const step=Math.min(57-bolt.travel,dt*111);bolt.travel+=step;bolt.x+=bolt.dir*step;
   const hit={x:bolt.x-3,y:bolt.y-2,w:6,h:4};
   if(l.solids.some(s=>intersects(hit,s)))bolt.spent=true;
   if(!bolt.spent&&intersects(p,hit)){bolt.spent=true;this.hurt()}
 }
 this.bolts=this.bolts.filter(b=>!b.spent&&b.travel<57);
 for(const machine of l.machines){
   if(Math.abs(machine.x-p.x)>100)continue;
   const head=machineFrame(machine,this.platformTime);
   if(head.active&&intersects(p,head))this.hurt(head.x+head.w/2);
 }
 if(this.mode!=='play')return;
 for(let s of l.spikes)if(intersects(p,s))this.hurt();if(this.mode!=='play')return;
 for(let i of l.items)if(!i.got&&intersects(p,i)){i.got=true;if(i.type==='coin')this.coins++;else {p.wool=Math.min(2,p.wool+1);for(let j=0;j<5;j++)this.fx.push({x:i.x+6,y:i.y+5,vx:(j-2)*19,vy:-65-Math.abs(2-j)*8,life:.42,color:'#fff0a5',star:true})}this.burst(i.x+6,i.y+5,i.type==='coin'?'#f6cf60':'#fff3db',7);Sound.fx(i.type)}
 if(this.n===4)updateCaptain(this,dt);if(this.mode!=='play')return;this.cam=Math.max(0,Math.min(l.length-W,p.x-174));
 if(p.x>l.length-56){if(this.n===2||this.n===3)this.enter(this.n+1,p.wool);else if(this.n!==4||!this.b.hp){if(this.n===0)this.stageTime=this.time;this.mode='rescue';this.delay=1.35;Sound.fx('rescue');this.burst(l.length-35,FLOOR-20,'#f1b65f',20)}}
 }
}
