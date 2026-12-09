"use strict";
function newCaptain(){
  return {hp:3,x:468,y:FLOOR,dir:-1,fire:1.55,action:'rest',queue:null,
    turn:0,elapsed:0,warning:0,shots:0,swing:0,reaction:0,change:0};
}
const captainMoves=['swap','dash','rain','throw','red','high','slam'];
const combos={A:['red','red','red'],B:['rain','dash'],C:['returnShot'],D:['crossSlam','red','red'],E:['red','red','red','yellow']};
function tier(y){return y>FLOOR-27?0:y>FLOOR-75?1:2}
function newRound(b){
  const pool=captainMoves.slice(0,b.hp===3?4:b.hp===2?6:7);
  return {pool,done:[],count:b.hp===3?3:pool.length,combos:[],comboGoal:b.hp===1?2:0,
    retry:false,group:'',steps:[],lastSafe:-1};
}
function nextMove(game){
  const b=game.b,p=game.p,r=b.round||(b.round=newRound(b));
  if(r.done.length<r.count){
    if(!r.retry&&!r.hopped&&r.done.length===1&&game.random()<.55){r.hopped=true;return 'hop'}
    const lane=tier(p.y+p.h),distance=Math.abs(p.x-b.x);
    const weights={dash:lane===0?2:0,swap:distance<160?3:0,red:lane===1?2:0,
      high:lane===2?3:0,rain:b.camp>2?4:lane===2?2:0,throw:distance>230?2:0,slam:lane===0?2:0};
    const choices=r.pool.filter(a=>!r.done.includes(a));
    return choices.map(a=>({a,score:weights[a]+game.random()*4})).sort((a,b)=>b.score-a.score)[0].a;
  }
  if(!r.steps.length){
    if(r.combos.length<r.comboGoal){
      const pool=['A','B','C','D'].filter(id=>!r.combos.includes(id));
      r.group=pool[Math.floor(game.random()*pool.length)];r.steps=[...combos[r.group]];
    }else{
      r.group='E';r.steps=b.hp===1?[...combos.E]:b.hp===2?['red','yellow']:['yellow'];
    }
  }
  return r.steps.shift();
}
function beginAttack(game){
  const b=game.b,p=game.p;
  b.action=nextMove(game);b.turn++;b.elapsed=0;b.shots=0;b.cued=false;
  const a=b.action;
  b.dir=p.x+9<b.x?-1:1;b.origin=b.x;b.landing=['crossSlam','swap','dash'].includes(a)?(b.x>W/2?50:W-50):b.x;
  if(a==='hop')b.landing=Math.max(45,Math.min(W-45,b.x+b.dir*(12+game.random()*25)));
  b.yellowY=Math.max(FLOOR-94,Math.min(FLOOR-12,p.y+10));
  b.duration={hop:.8,swap:[0,1.55,1.85,2.15][b.hp],crossSlam:1.6,dash:[0,1.13,1.38,1.85][b.hp],high:1.6,slam:1.4,
    rain:b.hp===1?2.6:1.0,throw:[0,2.65,3.2,3.7][b.hp],returnShot:3.2}[a]||0;
  b.warning={hop:.55,red:1.4,swap:.8,crossSlam:.9,dash:1.1,high:1.55,slam:1,yellow:1.15,rain:1.18,throw:.95,returnShot:1.5}[a];
  b.height=a==='hop'?32+game.random()*18:a==='slam'?114:a==='high'?84:165+game.random()*22;
  b.safeLane=null;b.drops=[];b.tool=null;
  if(['red','high','returnShot'].includes(a)){
    const r=b.round,choices=[0,1,2].filter(i=>i!==r.lastSafe);
    const safe=a==='returnShot'?0:choices[Math.floor(game.random()*choices.length)];
    b.safeLane=r.lastSafe=safe;
    const decks=game.l.solids.filter(s=>s.axis===(safe===1?'x':'y'));
    const travel=safe?Math.min(...decks.map(s=>{
      const projected=s.x+(s.dx||0)*30;
      return Math.max(0,projected-p.x,p.x-projected-s.w);
    })):0;
    b.warning+=Math.abs(safe-tier(p.y+p.h))*.65+(travel+30)/145;
    b.lanes=[0,1,2].filter(i=>i!==safe).map(i=>FLOOR-[10,59,106][i]);
  }
  if(a==='rain'){
    const count=b.hp===3?2:b.hp===2?4:6,per=b.hp===1?3:count;
    const spacing=W/per,anchor=((p.x+9)%spacing+spacing)%spacing;
    for(let i=0;i<count;i++){
      const second=i>=per,x=(anchor+(i%per)*spacing+(second?spacing/2:0))%W;
      b.drops.push({x:Math.max(22,Math.min(W-22,x)),at:second?1.55:0,w:b.hp===1?78:38});
    }
  }
  b.feint=b.hp<3&&game.random()<(b.hp===1?.38:.14);
  if(b.feint)b.warning+=.52;
  if(a==='yellow')Sound.fx('charge');
}
function blade(game,kind,y,x,direction=game.b.dir){
  const b=game.b;
  game.waves.push({kind,x:x??b.x+direction*30,y,dir:direction,speed:109*(1+.25*(3-b.hp)),reflected:false});
  b.shots++;b.swing=.28;Sound.fx(kind==='blade'?'wave':'redWave');
}
function finishAttack(game){
  const b=game.b,r=b.round;
  if(!r.group){if(b.action!=='hop')r.done.push(b.action)}
  else if(!r.steps.length){
    if(r.group==='E'){
      r.retry=true;r.done=[];r.combos=[];r.comboGoal=b.hp===1?1:0;
      r.count=(b.hp===3?0:1)+Math.floor(game.random()*2);
    }else r.combos.push(r.group);
    r.group='';
  }
  b.y=FLOOR;b.tool=null;b.drops=[];b.safeLane=null;b.action='rest';
  b.dir=game.p.x+9<b.x?-1:1;b.fire=r.steps.length?.42:[0,.55,.85,1.15][b.hp];
}
function dropRect(drop,time){
  const y=-52+(time-drop.at)*365;
  return {x:drop.x-drop.w/2,y,w:drop.w,h:49};
}
function runAttack(game,t){
  const b=game.b,a=b.action,p=game.p,phase=b.duration?Math.min(1,t/b.duration):1;
  b.x=b.origin+(b.landing-b.origin)*phase;
  if(['hop','swap','crossSlam','high','slam'].includes(a))b.y=FLOOR-4*b.height*phase*(1-phase);
  if(a==='throw'||a==='returnShot'){
    if(phase<1){
      const along=1-Math.abs(2*phase-1),far=b.origin>W/2?24:W-24;
      const start=b.origin+b.dir*34;
      const handHeight=46, lift=b.hp===3?0:b.hp===2?49:62;
      const y=a==='returnShot'?FLOOR-49-52*along:
        FLOOR-(b.hp===3?15+31*(1-along)**8:handHeight)-lift*Math.sin(2*Math.PI*phase)*(b.hp===1?Math.cos(2*Math.PI*phase):1);
      b.tool={x:start+(far-start)*along,y,angle:t*11};
      const dx=b.tool.x-Math.max(p.x,Math.min(b.tool.x,p.x+p.w)),dy=y-Math.max(p.y,Math.min(y,p.y+p.h));
      if(dx*dx+dy*dy<121)game.hurt(b.tool.x);
    }else b.tool=null;
  }
  if(a==='rain')for(const drop of b.drops){
    const rect=dropRect(drop,t);
    if(t>=drop.at&&rect.y<FLOOR&&intersects(p,rect))game.hurt(drop.x);
  }
  if(!b.shots){
    if(a==='yellow')blade(game,'blade',b.yellowY);
    if(a==='red'||a==='high'&&phase>=.45||a==='returnShot'&&phase>=.5){
      for(const y of b.lanes)blade(game,'red',y);
    }
    if((a==='crossSlam'||a==='slam')&&phase===1){
      const direction=a==='crossSlam'?(b.landing>W/2?-1:1):b.dir;
      blade(game,'shock',FLOOR-6,undefined,direction);
    }
  }
  if(phase===1&&!game.waves.length&&game.mode==='play')finishAttack(game);
}
function updateCaptain(game,dt){
  const b=game.b,p=game.p;
  if(!b.hp)return;
  b.reaction=Math.max(0,b.reaction-dt);b.swing=Math.max(0,b.swing-dt);
  if(Math.abs(p.x-(b.anchor??p.x))>28||b.anchor==null){b.anchor=p.x;b.camp=0}else b.camp+=dt;
  if(b.action==='rest'){
    b.fire-=dt;if(b.fire<=0)beginAttack(game);
  }else{
    b.elapsed+=dt;
    if(!b.cued&&b.elapsed>=b.warning-.55){b.cued=true;if(b.action!=='yellow')Sound.fx('redCharge')}
    if(b.elapsed>=b.warning)runAttack(game,b.elapsed-b.warning);
  }
  const height=b.action==='dash'?35:96;
  if(intersects(p,{x:b.x-22,y:b.y-height,w:44,h:height}))game.hurt(b.x);
  if(game.mode!=='play')return;
  for(const q of game.waves){
    q.x+=q.dir*q.speed*dt;
    const facing=-q.dir,distance=(q.x-p.x-p.w/2)*facing;
    if(q.kind==='blade'&&!q.reflected&&p.voice>0&&p.dir===facing&&distance>=-11&&distance<99&&Math.abs(q.y-p.y-10)<39){
      q.reflected=true;q.dir=facing;q.speed=233;game.burst(q.x,q.y,'#cff9f5');Sound.fx('reflect');
    }
    if(q.reflected&&Math.abs(q.x-b.x)<26&&q.y>=b.y-98&&q.y<=b.y+2){game.transform();return}
    if(!q.reflected&&intersects(p,{x:q.x-5,y:q.y-6,w:11,h:12})){q.spent=true;game.hurt(q.x)}
  }
  game.waves=game.waves.filter(q=>!q.spent&&q.x>-18&&q.x<W+18);
}
