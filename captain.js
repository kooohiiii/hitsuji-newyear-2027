"use strict";
function newCaptain() {
  return {hp:3,x:426,y:FLOOR,fire:1.55,reaction:0,change:0,action:'rest',previous:'',
    elapsed:0,warning:0,duration:0,shots:0,shotAt:0,turn:0,swing:0,landing:426};
}
function chooseAttack(game) {
  const b=game.b, roll=()=>game.random();
  const options=b.hp===3?['low','low','hop']:b.hp===2?
    ['high','volley','hop','low']:['slam','fast','high','volley','hop','low'];
  let choices=options.filter(a=>a!==b.previous && !(a==='hop'&&b.previous==='slam'));
  // At long range the captain takes the aerial line. Moving in brings the low blade back into play.
  const distant=b.x-game.p.x>244;
  if(distant&&b.hp<3)choices=choices.filter(a=>a!=='low'&&a!=='fast');
  let action=choices[Math.floor(roll()*choices.length)];
  if(!b.turn)action=b.hp===3?'low':b.hp===2?(roll()<.55?'high':'volley'):'slam';
  else if(b.previous==='hop'||b.previous==='slam')action=b.hp<3&&distant?'high':roll()<.5?'high':'low';
  if(b.hp===3&&action==='high')action='low';
  b.highVolley=action==='volley'&&distant;
  b.previous=action;b.action=action;b.turn++;b.elapsed=0;b.shots=0;
  b.warning=(action==='slam'?1:action==='high'?.82:.67)+roll()*.12;
  b.duration=b.highVolley?1.62:action==='slam'?1.17:action==='hop'?.73+roll()*.26:.92;
  b.height=action==='slam'?102:action==='high'||b.highVolley?57:31+roll()*39;
  b.origin=b.x;
  const advance=game.p.x<b.x-35&&b.x>361;
  b.landing=Math.max(301,Math.min(452,b.x+(advance?-1:1)*(34+roll()*54)));
  b.shotAt=b.highVolley?.48:action==='high'?.46:0;
}
function blade(game,kind,y,speed) {
  const b=game.b;
  game.waves.push({kind,x:b.x-33,y,dir:-1,speed});
  b.swing=.28;Sound.fx('wave');
}
function updateCaptain(game,dt) {
  const b=game.b,p=game.p;
  if(!b.hp)return;
  b.reaction=Math.max(0,b.reaction-dt);b.swing=Math.max(0,b.swing-dt);
  if(b.action==='rest') {
    b.fire-=dt;
    if(b.fire<=0)chooseAttack(game);
  } else {
    b.elapsed+=dt;
    let t=b.elapsed-b.warning;
    if(t>=0) {
      const aerial=b.highVolley||['high','hop','slam'].includes(b.action);
      const phase=Math.min(1,t/b.duration);
      if(aerial) {
        b.x=b.origin+(b.landing-b.origin)*phase;
        b.y=FLOOR-4*b.height*phase*(1-phase);
      } else {
        b.x=b.origin+(b.landing-b.origin)*.36*phase;
      }
      if(['low','fast','volley','high'].includes(b.action)&&t>=b.shotAt) {
        const limit=b.action==='volley'?(b.hp===1?3:2):1;
        if(b.shots<limit){
          blade(game,'blade',b.action==='high'||b.highVolley?Math.min(FLOOR-62,b.y-12):FLOOR-13,
            b.action==='fast'?162:b.hp===3?92:b.hp===2?111:129);
          b.shots++;b.shotAt+=b.highVolley?.38:.62;
        }
      }
      if(t>=Math.max(b.duration,b.action==='volley'&&b.hp===1?1.32:0)){
        if(b.action==='slam')blade(game,'shock',FLOOR-5,139);
        b.y=FLOOR;b.action='rest';b.fire=(b.hp===3?1.55:b.hp===2?1.29:1.04)+game.random()*.54;
      }
    }
  }
  if(intersects(p,{x:b.x-24,y:b.y-96,w:49,h:96}))game.hurt();
  if(game.mode!=='play')return;
  for(const q of game.waves) {
    q.x+=q.dir*q.speed*dt;
    const distance=q.x-p.x-p.w/2;
    if(q.kind!=='shock'&&q.dir<0&&p.voice>0&&p.dir===1&&distance>=-11&&distance<99&&Math.abs(q.y-p.y-10)<39) {
      q.dir=1;q.speed=233;game.burst(q.x,q.y,'#cff9f5');Sound.fx('reflect');
    }
    if(q.dir===1&&q.x>=b.x-24&&q.x<=b.x+28&&q.y>=b.y-98&&q.y<=b.y+2){game.transform();return}
    if(q.dir<0&&intersects(p,{x:q.x-5,y:q.y-6,w:11,h:12})){q.spent=true;game.hurt()}
  }
  game.waves=game.waves.filter(q=>!q.spent&&q.x>-18&&q.x<W+18);
}
