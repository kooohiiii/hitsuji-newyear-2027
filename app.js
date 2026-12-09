"use strict";
const $=id=>document.getElementById(id),canvas=$('screen'),ctx=canvas.getContext('2d'),game=new Game(),A=Art;
const keyboard=new Set(),pointers=new Map(),edges={press:false,cry:false};let last=0,acc=0,fps=60;
const isDown=k=>Array.from(keyboard).some(code=>keys[code]===k)||Array.from(pointers.values()).includes(k);
function edge(k){if(game.mode==='play'){if(k==='jump')edges.press=true;if(k==='baa')edges.cry=true}}
function resetInput(){keyboard.clear();pointers.clear();edges.press=edges.cry=false;acc=0}
function pause(){if(game.mode==='pause'){game.mode=game.before;last=0}else if(!['title','clear','trialDone'].includes(game.mode)){game.before=game.mode;game.mode='pause'}resetInput();ui()}
function start(){Sound.unlock();game.start();resetInput();ui();$('start').blur()}
$('toTitle').onclick=()=>{Sound.stop();game.mode='title';game.b=newCaptain();game.waves=[];game.n=undefined;resetInput();ui();$('start').focus()};
$('start').onclick=start;$('pause').onclick=pause;$('resume').onclick=()=>['clear','trialDone'].includes(game.mode)?start():pause();
$('sound').onclick=()=>{let on=Sound.toggle();$('sound').textContent='♪　音声 '+(on?'ON':'OFF');$('sound').setAttribute('aria-pressed',on)};
const keys={ArrowLeft:'left',ArrowRight:'right',Space:'jump',ArrowUp:'jump',KeyX:'baa'};
window.addEventListener('keydown',e=>{if(['title','clear','trialDone'].includes(game.mode))return;if(e.code==='Escape'){e.preventDefault();if(!e.repeat)pause();return}let k=keys[e.code];if(k){e.preventDefault();if(!isDown(k))edge(k);keyboard.add(e.code)}});
window.addEventListener('keyup',e=>keyboard.delete(e.code));
for(let b of document.querySelectorAll('[data-key]')){b.onpointerdown=e=>{e.preventDefault();if(!isDown(b.dataset.key))edge(b.dataset.key);pointers.set(e.pointerId,b.dataset.key);b.setPointerCapture(e.pointerId)};b.onpointerup=b.onpointercancel=b.onlostpointercapture=e=>pointers.delete(e.pointerId)}
$('frame').oncontextmenu=e=>e.preventDefault();function inactive(){if(!['title','pause','clear','trialDone'].includes(game.mode))pause();else resetInput()}window.addEventListener('blur',inactive);document.addEventListener('visibilitychange',()=>{if(document.hidden)inactive()});
function clock(t){return Math.floor(t/60)+':'+String(Math.floor(t)%60).padStart(2,'0')}
const woolNames=['丸刈り','通常','モコモコ'];
function ui(){let title=game.mode==='title',trialDone=game.mode==='trialDone',clear=game.mode==='clear'||trialDone,paused=game.mode==='pause';document.body.classList.toggle('playing',!title);$('cover').hidden=$('stamp').hidden=!title;$('hud').hidden=title||clear||paused;$('pad').hidden=title||clear||paused;$('modal').hidden=!(clear||paused);$('sound').hidden=clear;
 $('toTitle').hidden=!paused;
 $('full').hidden=!title||!document.fullscreenEnabled;
 if(clear||paused){$('eyebrow').textContent=clear?'GAME CLEAR　✦　2027':'PAUSE';$('headline').textContent=clear?'あけましておメェでとうございます！':'ひとやすみ';$('details').textContent=clear?'クリアタイム '+clock(game.time)+'　／　コイン '+game.coins+' 枚':'時計とゲームを一時停止中';$('resume').textContent=clear?'もう一度遊ぶ':'ゲームに戻る'}
 if(trialDone){$('eyebrow').textContent='STAGE 1 CLEAR';$('headline').textContent='白い羊を救出！';$('details').textContent='クリアタイム '+clock(game.stageTime)+'　／　死亡 '+game.deaths+' 回';$('resume').textContent='もう一度試遊する'}
 if(!title){const place=game.l.landmarks.findLast(mark=>mark.x<=game.p.x)?.name;
 let s='STAGE '+Math.min(3,game.n+1)+(place?' · '+place:'')+'　'+woolNames[game.p.wool]+'　🪙 '+game.coins+(game.n===4?'　隊長 '+('♥'.repeat(game.b.hp)||'―'):'');if($('stats').textContent!==s)$('stats').textContent=s}}
const titleArt=document.createElement('canvas');titleArt.width=W;titleArt.height=H;A.field(titleArt.getContext('2d'),0,1,true);A.sheep($('mark').getContext('2d'),16,24);
function wave(c,x,y,dir,color,size){c.save();c.translate(Math.round(x),Math.round(y));c.scale(dir,1);A.poly(c,[[0,-size],[5,-size/2],[7,0],[4,size/2],[-1,size],[2,1]],color);c.restore()}
function mural(c,x){A.rect(c,x,101,224,77,'#3f5146');A.rect(c,x+3,104,218,71,'#81917a');c.save();c.globalAlpha=.8;A.sheep(c,x+30,157,1.35,1,1,false,0,true);for(let i=0;i<3;i++)wave(c,x+58+i*5,140,1,'#e3dbaf',5+i*3);wave(c,x+104,130,-1,'#e8ce89',10);wave(c,x+116,153,1,'#e6efd8',10);A.poly(c,[[x+126,151],[x+152,151],[x+152,147],[x+162,153],[x+152,159],[x+152,155],[x+126,155]],'#e6efd8');c.translate(x+193,164);c.scale(.45,.45);A.boss(c,0,0,3,0);c.restore()}
const scenery=document.createElement('canvas');scenery.width=W;scenery.height=H;
let sceneryKey='';
const wideTouch=matchMedia('(pointer:coarse) and (orientation:landscape)');
function sizeView(){
 const ratio=canvas.clientWidth/Math.max(1,canvas.clientHeight);
 const width=wideTouch.matches?(game.n===4?W:Math.min(W,Math.round(240*ratio))):W;
 const height=wideTouch.matches?Math.round(width/ratio):H;
 if(canvas.width!==width||canvas.height!==height){canvas.width=width;canvas.height=height;ctx.imageSmoothingEnabled=false}
}
function coverArt(c){
 const scale=Math.max(canvas.width/W,canvas.height/H);
 c.drawImage(titleArt,(canvas.width-W*scale)/2,(canvas.height-H*scale)/2,W*scale,H*scale)
}
window.addEventListener('orientationchange',resetInput);
matchMedia('(orientation:landscape)').addEventListener('change',resetInput);
$('full').onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{}};
document.addEventListener('fullscreenchange',()=>{$('full').textContent=document.fullscreenElement?'全画面を終了':'全画面';resetInput()});

// Landmarks sit behind the playable tiles; the same field palette carries through all four rooms.
function meadowLandmarks(c,l,cam){
 const hill=l.landmarks[1].x, valley=l.landmarks[2].x, pen=l.length-220;
 if(cam<hill+W&&cam+W>hill){
   const x=hill+238,y=155;A.poly(c,[[x-11,202],[x-6,y],[x+6,y],[x+12,202]],'#c1ac83');
   c.save();c.translate(x,y);c.rotate(game.t*.48);
   for(let i=0;i<4;i++){A.rect(c,1,-2,25,3,'#8f7d5c');A.rect(c,8,-6,17,4,'#e4d5a8');c.rotate(Math.PI/2)}
   c.restore();A.oval(c,x,y,3,3,'#726c52');
 }
 if(cam+W>valley&&cam<l.landmarks[3].x){
   const start=valley+198,end=l.landmarks[3].x-120;
   A.rect(c,start,263,end-start,44,'#80b8ad');
   for(let x=start+12;x<end;x+=41)A.rect(c,x+Math.round(Math.sin(game.t*2+x)*3),271+x%17,10,1,'#c2daca');
 }
 if(cam+W>pen){for(let x=pen;x<l.length-25;x+=30){A.rect(c,x,222,4,26,'#9c7956');A.rect(c,x,227,30,3,'#d8ba86');A.rect(c,x,237,30,2,'#c6a674')}}
}
function draw(){sizeView();let c=ctx,m=game.mode;if(m==='title'){coverArt(c);return}let n=game.n,t=game.t,p=game.p,l=game.l,cam=Math.max(0,Math.min(l.length-canvas.width,p.x-canvas.width*.32));const top=Math.min(H-canvas.height,Math.max(0,p.y-canvas.height*.22));c.save();c.fillStyle='#9ebfb2';c.fillRect(0,0,canvas.width,canvas.height);c.translate(0,-Math.round(top));if(m==='transform')c.translate(Math.round(Math.sin(t*28)*1.6),0);
 const offset=Math.floor(cam/4)*4,key=n+'/'+offset;
 if(key!==sceneryKey){const layer=scenery.getContext('2d');if(n<2)A.field(layer,offset,n+1);else A.interior(layer,offset,n===4);sceneryKey=key}
 c.drawImage(scenery,0,0);c.translate(-Math.round(cam),0);
 if(n===0)meadowLandmarks(c,l,cam);
 if(n===3)mural(c,237);for(let s of l.solids){if(s.x+s.w<cam||s.x>cam+W)continue;let x=Math.round(s.x),y=Math.round(s.y-Math.sin(s.bump/.2*Math.PI)*3);if(s.axis){const a=s.amplitude;c.fillStyle='#658076';if(s.axis==='x')c.fillRect(s.ox-a+s.w/2,s.oy+5,2*a,2);else c.fillRect(s.ox+s.w/2,s.oy-a+4,2,2*a)}if(s.type==='ground'){let start=Math.max(x,Math.floor(cam/16)*16);A.ground(c,start,y,Math.min(x+s.w,cam+W+2)-start,s.h,n>=2||(n===1&&(s.belt||s.y<FLOOR)))}else{let q=s.type==='question',moving=s.type==='moving';A.rect(c,x,y,s.w,s.h,'#485648');A.rect(c,x+1,y+1,s.w-2,s.h-3,q?(s.used?'#998c72':'#e3ac51'):moving?'#7da6a1':n===1?'#98a6a0':'#c1af87');A.rect(c,x+2,y+1,s.w-4,2,q?'#ffdc87':'#dfd5af');if(moving){for(let a=4;a<s.w-4;a+=12)A.poly(c,[[x+a,y+3],[x+a+5,y+3],[x+a+2,y+6],[x+a-2,y+6]],'#dcd59f');A.rect(c,x+4,y+s.h-2,5,3,'#46594c');A.rect(c,x+s.w-9,y+s.h-2,5,3,'#46594c')}else if(q&&!s.used){c.fillStyle='#664b34';c.font='bold 16px monospace';c.fillText('?',x+7,y+16)}else for(let a=4;a<s.w;a+=13)A.rect(c,x+a,y+4,2,2,'#727b69')}}
 for(const s of l.solids){
  if(!s.belt||s.x>cam+W||s.x+s.w<cam)continue;
  A.rect(c,s.x,s.y,s.w,8,'#41534e');
  c.save();c.beginPath();c.rect(s.x,s.y,s.w,8);c.clip();
  for(let x=s.x-16+(Math.floor(game.platformTime*30)*s.belt)%16;x<s.x+s.w+16;x+=16){
    A.poly(c,[[x,s.y+1],[x+4*s.belt,s.y+1],[x+8*s.belt,s.y+4],[x+4*s.belt,s.y+7],[x,s.y+7],[x+4*s.belt,s.y+4]],'#eed486')
  }c.restore();
 }
 for(const unit of l.machines){
  if(unit.x>cam+W+155||unit.x+unit.w<cam-155)continue;
  const h=machineFrame(unit,game.platformTime),x=h.x,y=h.y;
  if(unit.kind==='axe'){
    c.save();c.translate(unit.x,h.pivot);c.rotate(-h.angle);
    A.rect(c,-5,0,10,143,'#3b4c47');A.rect(c,-2,1,3,136,'#abb5a6');
    c.restore();A.oval(c,unit.x,h.pivot,9,9,'#667670');
    A.poly(c,h.blade,'#dce5d9');A.poly(c,[...h.blade.slice(0,3),[h.cx,h.cy+4],h.blade.at(-1)],'#758781');
    A.oval(c,h.cx,h.cy-3,3,3,'#4a5951');
    continue;
  }
  if(unit.kind==='steam'){
    A.rect(c,x-3,unit.floor-4,h.w+6,5,'#75817a');
    if(h.active){A.rect(c,x,y,h.w,h.h,'#def4e9');for(let j=0;j<4;j++)A.oval(c,x+10+Math.sin(t*9+j)*3,y+4+j*11,9,5,'#eff8ea')}
  }else{
    A.rect(c,x+13,unit.floor-143,h.w-26,y-unit.floor+143,'#99a99c');
    A.rect(c,x,y,h.w,h.h,'#334439');A.rect(c,x+2,y+2,h.w-4,13,'#aeb9a4');
    for(let j=3;j<h.w-5;j+=10)A.rect(c,x+j,y+14,6,4,'#e7b65e');
  }
  const lampY=unit.kind==='press'?unit.floor-146:unit.floor-10;
  A.rect(c,x-7,lampY,7,7,'#374e43');A.rect(c,x-6,lampY+1,5,5,h.warning?'#ffb14e':'#86bfa4');
 }
 for(let s of l.spikes)if(s.x+s.w>=cam&&s.x<cam+W)for(let j=0;j<s.w;j+=7)A.poly(c,[[s.x+j,FLOOR],[s.x+j+3,s.y],[s.x+j+7,FLOOR]],'#a95345');
 for(let i of l.items){if(i.got||i.x<cam-18||i.x>cam+W)continue;let y=i.y+5+Math.round(Math.sin(t*4+i.x)*1.5);if(i.type==='coin')A.coin(c,i.x+6,y,t);else{A.oval(c,i.x+6,y,7,6,'#978968');A.oval(c,i.x+6,y-1,6,5,'#fff2d6');A.rect(c,i.x+3,y,4,1,'#c9bb9e');A.rect(c,i.x+6,y-2,3,1,'#d4c7a8')}}
 for(let e of l.enemies)if(!e.dead&&e.x>=cam-24&&e.x<cam+W){A.soldier(c,e,t);if(e.windup>0){A.oval(c,e.x+8+e.dir*10,e.y+10,4,3,'#a4f5ff');A.rect(c,e.x+7,e.y-11,2,5,'#ffdd79');A.rect(c,e.x+7,e.y-4,2,2,'#ffdd79')}}
 for(const e of l.enemies)if(e.flatUntil>t){c.save();c.translate(0,(e.y+e.h)*.72);c.scale(1,.28);A.soldier(c,e,t);c.restore()}
 for(const bolt of game.bolts){A.rect(c,bolt.x-6,bolt.y-2,11,4,'#318b9a');A.rect(c,bolt.x-3,bolt.y-1,7,2,'#d7ffff')}
 if(n===2||n===3){let x=l.length-56;A.rect(c,x,FLOOR-72,52,72,'#26392f');A.rect(c,x+4,FLOOR-68,44,68,'#4f6252');A.rect(c,x+25,FLOOR-68,2,68,'#324637');A.rect(c,x+19,FLOOR-80,14,4,'#e4ad64')}
 else A.cage(c,l.length-31,FLOOR,n===4,m==='rescue'||m==='clear');
 if(n===4){let b=game.b;
 if(b.safeLane!=null&&!b.shots){
   c.save();c.globalAlpha=b.cued?.42:.22;
   for(const y of b.lanes){A.rect(c,0,y-6,W,12,'#db604e');A.rect(c,0,y-1,W,2,'#ffb085')}
   c.restore();
 }
 if(b.action==='rain')for(const d of b.drops){
   const age=b.elapsed-b.warning;
   if(age<d.at&&age>d.at-1.8){
     c.save();c.globalAlpha=.22;A.rect(c,d.x-d.w/2,48,d.w,FLOOR-48,'#ec685a');c.restore();
     A.rect(c,d.x-d.w/2,FLOOR-3,d.w,3,'#ef7354');
   }else if(age>=d.at){
     const r=dropRect(d,age);if(r.y>=FLOOR)continue;c.save();c.beginPath();c.rect(r.x,0,r.w,FLOOR);c.clip();A.rect(c,r.x,r.y,r.w,r.h-6,'#6a523f');
     A.rect(c,r.x+3,r.y+3,r.w-6,r.h-14,'#d09c45');
     for(let x=0;x<r.w;x+=5)A.rect(c,r.x+x,r.y+r.h-9,3,9,'#ede6d0');c.restore();
   }
 }
 if(b.swing>.10&&['high','returnShot'].includes(b.action)){
   const hand=b.x+b.dir*31,hubY=b.y-46;
   if(b.tool)A.oval(c,hand+b.dir*5,hubY,7,5,'#e8aa76');
   c.save();c.strokeStyle='#ffbf85';c.lineWidth=2;
   for(const q of game.waves){c.beginPath();c.moveTo(hand,hubY);c.lineTo(q.x,q.y);c.stroke()}
   c.restore();
 }
 if(b.tool){c.save();c.translate(b.tool.x,b.tool.y);c.rotate(b.tool.angle);
   A.rect(c,-6,-10,12,20,'#73583c');A.rect(c,-4,-8,8,15,'#e4ad51');
   for(let x=-6;x<6;x+=3)A.rect(c,x,-12,2,5,'#f2e6cb');c.restore()}
 if(m==='transform'&&b.hp===1){c.fillStyle='rgba(14,27,23,.35)';c.fillRect(0,0,W,H)}if(b.hp||m==='defeat'){let pose=m==='transform'&&b.change<(b.hp===1?2.2:1)?b.hp+1:b.hp;c.save();if(m==='defeat'){c.translate(b.x,FLOOR);c.rotate((1.25-game.delay)*1.7);c.translate(-b.x,-FLOOR)}if(['swap','crossSlam','slam'].includes(b.action))A.rect(c,b.landing-22,FLOOR-3,44,3,'#f9b264');
 c.translate(b.x,b.y);c.scale(-b.dir,b.action==='dash'?.36:b.elapsed<b.warning&&['swap','crossSlam','slam','high','hop'].includes(b.action)?.83:1);c.translate(-b.x,-b.y);
 if(b.action!=='rest'&&b.elapsed<b.warning){
   const color=b.action==='yellow'?'#ffdc55':b.cued?'#fff0ce':'#ff6a5c';
   A.oval(c,b.x-40,b.y-42,9,7,color);
   if(b.action==='high')for(let i=0;i<3;i++)A.rect(c,b.x-46+i*3,b.y-66-i*6,5,2,color);
   if(b.action==='dash')A.rect(c,b.x-63,b.y-40,19,4,color);
 }
 A.boss(c,b.x,b.y,pose||1,t,b.reaction||m==='transform',b.action!=='rest'&&b.elapsed<b.warning?(b.action==='throw'||b.action==='returnShot'?-1:1)*b.elapsed/b.warning:-(b.swing||0)*2.8,!b.tool);c.restore()}for(let q of game.waves)if(q.kind==='shock')A.poly(c,[[q.x-9,FLOOR],[q.x-3,FLOOR-11],[q.x,FLOOR-6],[q.x+5,FLOOR-13],[q.x+9,FLOOR]],'#e57e5b');else if(q.kind==='red')A.poly(c,[[q.x+q.dir*10,q.y],[q.x-q.dir*7,q.y-8],[q.x-q.dir*3,q.y],[q.x-q.dir*7,q.y+8]],'#fc6255');else wave(c,q.x,q.y,q.dir,q.reflected?'#c8fefe':'#ffc653',14)}
 let anim=m==='rescue'?Math.abs(Math.sin(t*10))*9:0;if(m==='dead'){const flight=Math.max(0,1.75-game.delay-.37);c.save();c.translate(p.x+9,game.deathY-147*flight+340*flight*flight);c.rotate(Math.PI);A.sheep(c,0,10,1,p.dir,p.wool);c.restore()}else if(!p.inv||Math.floor(t*12)%2||m==='rescue')A.sheep(c,p.x+9,p.y+p.h-anim,1,p.dir,p.wool,false,p.ground?t*(Math.abs(p.vx)>5?16:2):1.6,p.voice>0,p.vy);if(p.voice>0)for(let j=0;j<3;j++)wave(c,p.x+9+p.dir*(20+j*8),p.y+8,p.dir,'#fff7cd',5+j*3);
 for(let f of game.fx){if(f.star){A.rect(c,f.x-2,f.y,5,1,f.color);A.rect(c,f.x,f.y-2,1,5,f.color)}else A.rect(c,f.x,f.y,3,3,f.color)}if(game.boxes){c.strokeStyle='#ff397d';for(let a of [p,...l.enemies.filter(e=>!e.dead),...l.solids,...l.spikes])c.strokeRect(a.x,a.y,a.w,a.h)}
 c.restore();if(game.banner>0||m==='rescue'||m==='dead'){let msg=m==='rescue'?'羊を救出！':m==='dead'?'もう一度！':(n<3?'STAGE '+(n+1)+'　':'')+titles[n];c.font='bold 13px sans-serif';let w=c.measureText(msg).width+24;A.rect(c,(canvas.width-w)/2,32,w,23,'#fcf1d6');c.fillStyle=A.ink;c.textAlign='center';c.fillText(msg,canvas.width/2,48);c.textAlign='left'}
 if(m==='clear'){coverArt(c);A.sheep(c,248,290,2.4,1);A.sheep(c,328,290,2.4,-1,1,true)}
}
function loop(now){if(last){let delta=(now-last)/1000;fps=delta>0?1/delta:fps;acc+=Math.min(delta,.1);while(acc>=STEP){game.tick(STEP,{left:isDown('left'),right:isDown('right'),jump:isDown('jump'),...edges});edges.press=edges.cry=false;acc-=STEP}}last=now;draw();ui();requestAnimationFrame(loop)}
if(new URLSearchParams(location.search).get('debug')==='1'){let d=$('debug');d.hidden=false;function add(label,fn){let b=document.createElement('button');b.textContent=label;b.onclick=fn;d.appendChild(b)}titles.forEach((name,i)=>add(name,()=>game.enter(i,1)));add('羊毛切替',()=>{if(game.p)game.p.wool=(game.p.wool+1)%3});add('無敵切替',()=>game.safe=!game.safe);add('当たり判定',()=>game.boxes=!game.boxes);for(let hp of [3,2,1])add('HP'+hp,()=>{game.enter(4,1);game.b.hp=hp});add('変身',()=>{if(game.n===4)game.transform()});add('リセット',()=>{game.coins=game.saved||0;game.enter(game.n||0,1)});let f=document.createElement('span');d.appendChild(f);setInterval(()=>f.textContent=' '+Math.round(fps)+' FPS',500)}
$('helpOpen').onclick=()=>$('help').showModal();$('helpClose').onclick=()=>$('help').close();
 document.querySelectorAll('.fleeces canvas').forEach((el,i)=>A.sheep(el.getContext('2d'),18,24,1,1,i));
 const query=new URLSearchParams(location.search);
 game.trial=query.get('trial')==='1';if(game.trial)$('start').textContent='▶　ステージ1を試遊';
 if(query.get('debug')==='1'&&query.has('seed'))game.seed=Number(query.get('seed'))>>>0;
 requestAnimationFrame(loop);
