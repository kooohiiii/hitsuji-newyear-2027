"use strict";
function newCaptain(){
  return {hp:3,x:468,y:FLOOR,dir:-1,fire:1.55,action:'rest',queue:null,
    turn:0,elapsed:0,warning:0,shots:0,swing:0,reaction:0,change:0};
}
function attackQueue(game,retry){
  const b=game.b;
  if(b.hp===3)return game.random()<.55?['hop','yellow']:['yellow'];
  const moves=['red','swap','dash'];
  if(b.hp===1)moves.push('double','slam');
  for(let i=moves.length-1;i>0;i--){
    const j=Math.floor(game.random()*(i+1));
    [moves[i],moves[j]]=[moves[j],moves[i]];
  }
  if(retry)moves.length=(b.hp===2?1:2)+Math.floor(game.random()*2);
  return [...moves,'yellow'];
}
function chooseAttack(game){
  const b=game.b;
  if(!b.queue?.length)b.queue=attackQueue(game,b.turn>0);
  b.action=b.queue.shift();b.turn++;b.elapsed=0;b.shots=0;
  b.origin=b.x;b.landing=b.action==='swap'||b.action==='dash'?(b.x>W/2?51:W-51):b.x;
  if(b.action==='hop')b.landing=Math.max(375,Math.min(481,b.x+(game.random()-.5)*95));
  b.dir=game.p.x+9<b.x?-1:1;
  b.warning={red:.55,swap:.7,dash:1.05,double:.65,slam:.85,yellow:1.15,hop:.55}[b.action];
  b.duration={swap:1.85,dash:1.36,slam:1.38,hop:.83}[b.action]||0;
  b.height=b.action==='swap'?178:b.action==='slam'?114:30+game.random()*29;
  b.upperFirst=game.random()<.5;
  if(b.action==='yellow'||b.action==='red'||b.action==='double')Sound.fx(b.action==='yellow'?'charge':'redCharge');
}
function blade(game,kind,y){
  const b=game.b;
  game.waves.push({kind,x:b.x+b.dir*30,y,dir:b.dir,speed:109*(1+.15*(3-b.hp)),reflected:false});
  b.shots++;b.swing=.28;Sound.fx(kind==='blade'?'wave':'redWave');
}
function updateCaptain(game,dt){
  const b=game.b,p=game.p;
  if(!b.hp)return;
  b.reaction=Math.max(0,b.reaction-dt);b.swing=Math.max(0,b.swing-dt);
  if(b.action==='rest'){
    b.fire-=dt;if(b.fire<=0)chooseAttack(game);
  }else{
    b.elapsed+=dt;
    const t=b.elapsed-b.warning;
    if(t>=0){
      const phase=b.duration?Math.min(1,t/b.duration):1;
      b.x=b.origin+(b.landing-b.origin)*phase;
      if(['swap','slam','hop'].includes(b.action))b.y=FLOOR-4*b.height*phase*(1-phase);
      if(!b.shots){
        if(b.action==='yellow'){
          b.dir=p.x+9<b.x?-1:1;
          blade(game,'blade',Math.max(FLOOR-93,Math.min(FLOOR-12,p.y+10)));
        }
        if(b.action==='red'||b.action==='double')blade(game,'red',FLOOR-(b.action==='double'&&b.upperFirst?66:12));
        if(b.action==='slam'&&phase===1)blade(game,'shock',FLOOR-6);
      }else if(b.action==='double'&&b.shots===1&&t>=1)blade(game,'red',FLOOR-(b.upperFirst?12:66));
      if(phase===1&&!game.waves.length&&(b.action!=='double'||b.shots===2)){
        b.y=FLOOR;b.action='rest';b.dir=p.x+9<b.x?-1:1;b.fire=[0,.7,1,1.5][b.hp];
      }
    }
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
