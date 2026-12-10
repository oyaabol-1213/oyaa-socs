(()=>{
const $=s=>document.querySelector(s);
const WORDS=`sun sky ant bat cat dog fox owl map key ice sea war win zip box cup hat jet mud net oak pig ray web yes
fire rage clip game loot rush gold moon star wind rain dust bolt claw dark echo fast gear hero iron jump kick lava mask nova rock sand tide void wolf zero blue calm dawn edge flip grim haze idle jade king lamp mist neon omen palm quiz roam silk twin
blood skill clash storm flame ghost tiger eagle night frost blade shock quest magic power laser radar pilot cargo viper spark ridge swift prime flash steel pixel comet cobra drift ember fable glory haste ivory joker karma lunar mirth noble ocean pearl quick raven shade
sniper rocket shield attack battle hunter ranger combat target bullet thrust cipher dragon engine falcon galaxy hammer impact jungle knight legend marker nitro orbit planet quartz reboot sunset tunnel vector wizard zenith
warzone arsenal bounty capture defense evasion fortune gravity horizon inferno journey kingdom lantern mission network outlaw phantom quantum reactor thunder venture warrior
champion defender eclipse frontier guardian hardcore infinity keyboard lifeline midnight overload precision quickfire resonance starfall tempest vanguard wildfire
adventure challenge dangerous fireworks guardians lightning moonlight nightfall overdrive satellite starlight`.split(/\s+/);

class Deck{
  constructor(l){this.all=[...new Set(l)];this.rem=[]}
  draw(a=1,b=99,ex=new Set()){
    if(!this.rem.length)this.rem=[...this.all];
    const f=w=>!ex.has(w[0]);
    let c=this.rem.filter(w=>w.length>=a&&w.length<=b&&f(w));
    if(!c.length)c=this.rem.filter(f);
    if(!c.length)return null;
    const w=c[Math.random()*c.length|0];
    this.rem.splice(this.rem.indexOf(w),1);return w;
  }
}
const decks={};
const best=k=>{try{return +localStorage.getItem('mg_'+k)||0}catch(e){return 0}};
const saveBest=(k,v)=>{try{if(v>best(k))localStorage.setItem('mg_'+k,v)}catch(e){}};
const hud=v=>{$('#mg-score').textContent='SCORE '+v};

function typing(box){
  box.innerHTML='<canvas width="800" height="480"></canvas>';
  const c=box.firstChild,x=c.getContext('2d'),deck=decks.type||(decks.type=new Deck(WORDS));
  const stars=Array.from({length:50},()=>({x:Math.random()*800,y:Math.random()*480,s:Math.random()*40+10}));
  let lvl=1,spawned=0,words=[],lasers=[],parts=[],lives=3,score=0,target=null,spT=0,st='intro',stT=1.6,shake=0,raf,last=performance.now(),C;
  const cfg=()=>({n:4+2*lvl,sp:22+lvl*6,gap:Math.max(.9,2.8-.19*lvl),min:Math.min(3+((lvl-1)>>1),6),max:Math.min(9,3+Math.ceil(lvl*.65))});
  const begin=()=>{C=cfg();spawned=0;words=[];target=null;spT=0;st='intro';stT=1.6};
  const reset=()=>{lvl=1;lives=3;score=0;hud(0);begin()};
  const boom=(px,py,col)=>{for(let i=0;i<16;i++){const a=Math.random()*6.28,v=60+Math.random()*160;parts.push({x:px,y:py,vx:Math.cos(a)*v,vy:Math.sin(a)*v,l:.6,col})}};
  begin();
  const key=e=>{
    if(st==='over'||st==='win'){if(e.key==='Enter')reset();return}
    if(st!=='play')return;
    const k=e.key.toLowerCase();if(!/^[a-z]$/.test(k))return;
    if(!target){target=words.find(o=>o.w[0]===k)||null;if(!target){shake=.1;return}}
    if(target.w[target.typed]===k){
      target.typed++;score+=10;lasers.push({x:target.x,y:target.y,l:.08});
      if(target.typed===target.w.length){score+=target.w.length*10;boom(target.x,target.y,'#ff1f44');words.splice(words.indexOf(target),1);target=null}
      hud(score);
    }else shake=.1;
  };
  addEventListener('keydown',key);
  c.onclick=()=>{if(st==='over'||st==='win')reset()};
  function upd(dt){
    stars.forEach(s=>{s.y+=s.s*dt;if(s.y>480)s.y=0});
    shake=Math.max(0,shake-dt);
    parts.forEach(p=>{p.x+=p.vx*dt;p.y+=p.vy*dt;p.l-=dt});parts=parts.filter(p=>p.l>0);
    lasers.forEach(l=>l.l-=dt);lasers=lasers.filter(l=>l.l>0);
    if(st==='intro'||st==='clear'){
      stT-=dt;
      if(stT<=0){if(st==='intro')st='play';else if(lvl>=10){st='win';saveBest('type',score)}else{lvl++;begin()}}
      return;
    }
    if(st!=='play')return;
    spT-=dt;
    if(spawned<C.n&&spT<=0){
      const w=deck.draw(C.min,C.max,new Set(words.map(o=>o.w[0])));
      if(w){x.font='bold 24px "Courier New",monospace';const wd=x.measureText(w).width;
        words.push({w,typed:0,x:wd/2+20+Math.random()*(760-wd),y:-10});spawned++;spT=C.gap}
      else spT=.3;
    }
    words.forEach(o=>o.y+=C.sp*dt);
    words.filter(o=>o.y>425).forEach(o=>{words.splice(words.indexOf(o),1);if(o===target)target=null;lives--;shake=.3;boom(o.x,o.y,'#fff')});
    if(lives<=0){st='over';saveBest('type',score)}
    else if(spawned>=C.n&&!words.length){st='clear';stT=2}
  }
  function draw(){
    x.fillStyle='#000';x.fillRect(0,0,800,480);
    x.save();if(shake>0)x.translate((Math.random()-.5)*8,(Math.random()-.5)*8);
    x.fillStyle='#777';stars.forEach(s=>x.fillRect(s.x,s.y,1.5,1.5));
    x.fillStyle='#ff1f44';x.beginPath();x.moveTo(400,430);x.lineTo(385,462);x.lineTo(415,462);x.fill();
    x.font='bold 24px "Courier New",monospace';x.textAlign='left';x.textBaseline='middle';
    for(const o of words){
      const wd=x.measureText(o.w).width,lx=o.x-wd/2,pre=o.w.slice(0,o.typed);
      if(o===target){x.strokeStyle='#ff1f44';x.strokeRect(lx-6,o.y-16,wd+12,32)}
      x.fillStyle='#ff1f44';x.fillText(pre,lx,o.y);
      x.fillStyle='#fff';x.fillText(o.w.slice(o.typed),lx+x.measureText(pre).width,o.y);
    }
    lasers.forEach(l=>{x.strokeStyle='rgba(255,31,68,'+l.l/.08+')';x.lineWidth=3;x.beginPath();x.moveTo(400,430);x.lineTo(l.x,l.y);x.stroke()});
    parts.forEach(p=>{x.fillStyle=p.col;x.globalAlpha=Math.max(0,p.l/.6);x.fillRect(p.x,p.y,3,3)});x.globalAlpha=1;
    x.restore();
    x.font='28px "Bebas Neue",Impact,sans-serif';x.fillStyle='#fff';
    x.textAlign='left';x.fillText('LEVEL '+lvl+'/10',14,22);
    x.textAlign='center';x.fillText('SCORE '+score,400,22);
    x.textAlign='right';x.fillStyle='#ff1f44';x.fillText('♥'.repeat(Math.max(0,lives)),786,22);
    x.textAlign='center';x.fillStyle='#fff';x.font='64px "Bebas Neue",Impact,sans-serif';
    if(st==='intro')x.fillText('LEVEL '+lvl,400,220);
    if(st==='clear')x.fillText('LEVEL '+lvl+' CLEARED',400,220);
    if(st==='over'||st==='win'){
      x.fillStyle='rgba(0,0,0,.7)';x.fillRect(0,0,800,480);x.fillStyle=st==='win'?'#fff':'#ff1f44';
      x.fillText(st==='win'?'YOU WIN!':'GAME OVER',400,190);
      x.fillStyle='#fff';x.font='36px "Bebas Neue",Impact,sans-serif';
      x.fillText('SCORE '+score+'   BEST '+best('type'),400,250);x.fillText('PRESS ENTER OR CLICK TO PLAY AGAIN',400,300);
    }
  }
  const loop=n=>{const dt=Math.min(.05,(n-last)/1e3);last=n;upd(dt);draw();raf=requestAnimationFrame(loop)};
  raf=requestAnimationFrame(loop);
  return()=>{cancelAnimationFrame(raf);removeEventListener('keydown',key)};
}

function surfer(box){
  box.innerHTML='<canvas width="800" height="480"></canvas>';
  const c=box.firstChild,x=c.getContext('2d'),HZ=150,GY=440;
  const S=d=>1/(1+d*.15),Y=s=>HZ+(GY-HZ)*s,LX=(l,s)=>400+(l-1)*170*s;
  let st='ready',lane=1,px=1,py=0,vy=0,sl=0,obs=[],coins=[],speed=8,dist=0,cn=0,nx=14,t=0,shake=0,score=0,raf,last=performance.now();
  const reset=()=>{lane=1;px=1;py=0;vy=0;sl=0;obs=[];coins=[];speed=8;dist=0;cn=0;nx=14;score=0;st='run';hud(0)};
  const jump=()=>{if(py===0){py=1;vy=850;sl=0}};
  const down=()=>{sl=.6;if(py>0)vy=-900};
  const spawn=()=>{ 
    const ty=['low','high','block'][Math.random()*3|0],ls=[0,1,2].sort(()=>Math.random()-.5);
    const k=ty==='block'?1+(Math.random()<.4):1+(Math.random()<.25);
    ls.slice(0,k).forEach(l=>obs.push({d:52,lane:l,type:ty}));
    if(Math.random()<.6)for(let i=0;i<5;i++)coins.push({d:52+i*1.3,lane:ls[k]});
  };
  const key=e=>{
    const k=e.key;if(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown',' '].includes(k))e.preventDefault();
    if(st!=='run'){if(k===' '||k==='Enter')reset();return}
    if(k==='ArrowLeft'||k==='a'||k==='A')lane=Math.max(0,lane-1);
    else if(k==='ArrowRight'||k==='d'||k==='D')lane=Math.min(2,lane+1);
    else if(k==='ArrowUp'||k==='w'||k==='W'||k===' ')jump();
    else if(k==='ArrowDown'||k==='s'||k==='S')down();
  };
  addEventListener('keydown',key);
  let sx=0,sy=0;
  c.addEventListener('touchstart',e=>{sx=e.touches[0].clientX;sy=e.touches[0].clientY},{passive:true});
  c.addEventListener('touchend',e=>{
    if(st!=='run'){reset();return}
    const dx=e.changedTouches[0].clientX-sx,dy=e.changedTouches[0].clientY-sy;
    if(Math.max(Math.abs(dx),Math.abs(dy))<25)jump();
    else if(Math.abs(dx)>Math.abs(dy))lane=Math.max(0,Math.min(2,lane+(dx>0?1:-1)));
    else dy<0?jump():down();
  });
  c.onclick=()=>{if(st!=='run')reset()};
  function upd(dt){
    t+=dt;shake=Math.max(0,shake-dt);
    if(st!=='run')return;
    speed=Math.min(20,8+dist/70);const m=speed*dt;dist+=m;nx-=m;
    if(nx<=0){spawn();nx=9+Math.random()*5+speed*.3}
    px+=(lane-px)*Math.min(1,dt*14);
    if(py>0){vy-=2300*dt;py+=vy*dt;if(py<=0){py=0;vy=0}}
    if(sl>0)sl-=dt;
    obs.forEach(o=>o.d-=m);coins.forEach(o=>o.d-=m);
    obs=obs.filter(o=>o.d>-1.5);
    for(const o of obs)if(Math.abs(o.d)<.6&&Math.abs(px-o.lane)<.55){
      const hit=o.type==='low'?py<45:o.type==='high'?sl<=0:py<135;
      if(hit){st='over';shake=.4;saveBest('run',score)}
    }
    coins=coins.filter(k=>{if(Math.abs(k.d)<.6&&Math.abs(px-k.lane)<.55&&py<130){cn++;return false}return k.d>-1.5});
    score=Math.floor(dist*10)+cn*50;hud(score);
  }
  function dObj(o,coin){
    const s=S(Math.max(o.d,-.6)),y=Y(s),cx=LX(o.lane,s),w=130*s;
    if(coin){x.fillStyle='#fff';x.strokeStyle='#ff1f44';x.lineWidth=3*s;x.beginPath();x.arc(cx,y-40*s,11*s,0,7);x.fill();x.stroke();return}
    if(o.type==='low'){x.fillStyle='#ff1f44';x.fillRect(cx-w/2,y-40*s,w,40*s);x.fillStyle='#fff';for(let i=0;i<5;i++)x.fillRect(cx-w/2+i*w/5+w/20,y-40*s,w/10,40*s)}
    else if(o.type==='high'){x.fillStyle='#555';x.fillRect(cx-w/2,y-100*s,8*s,100*s);x.fillRect(cx+w/2-8*s,y-100*s,8*s,100*s);x.fillStyle='#e8e8e8';x.fillRect(cx-w/2,y-100*s,w,40*s);x.fillStyle='#ff1f44';for(let i=0;i<6;i++)x.fillRect(cx-w/2+i*w/6,y-100*s,w/12,40*s)}
    else{x.fillStyle='#1c1c1c';x.fillRect(cx-w/2,y-130*s,w,130*s);x.strokeStyle='#ff1f44';x.lineWidth=3*s;x.strokeRect(cx-w/2,y-130*s,w,130*s);x.fillStyle='#ff1f44';x.fillRect(cx-w/3,y-110*s,w*2/3,36*s)}
  }
  function draw(){
    const g=x.createLinearGradient(0,0,0,HZ);g.addColorStop(0,'#000');g.addColorStop(1,'#3a0610');
    x.fillStyle=g;x.fillRect(0,0,800,HZ);x.fillStyle='#070707';x.fillRect(0,HZ,800,330);
    x.save();if(shake>0)x.translate((Math.random()-.5)*10,(Math.random()-.5)*10);
    x.fillStyle='#151515';x.beginPath();x.moveTo(LX(-.5,.02),Y(.02));x.lineTo(LX(2.5,.02),Y(.02));x.lineTo(LX(2.5,1.14),Y(1.14));x.lineTo(LX(-.5,1.14),Y(1.14));x.fill();
    x.strokeStyle='#ff1f44';x.lineWidth=2;
    [-.5,2.5].forEach(l=>{x.beginPath();x.moveTo(LX(l,.02),Y(.02));x.lineTo(LX(l,1.14),Y(1.14));x.stroke()});
    x.strokeStyle='#333';x.lineWidth=1;
    [.5,1.5].forEach(l=>{x.beginPath();x.moveTo(LX(l,.02),Y(.02));x.lineTo(LX(l,1.14),Y(1.14));x.stroke()});
    for(let i=0;i<16;i++){const d=i*4-(dist%4),s=S(Math.max(d,-.5)),y=Y(s);x.strokeStyle='#2a2a2a';x.beginPath();x.moveTo(LX(-.5,s),y);x.lineTo(LX(2.5,s),y);x.stroke()}
    const all=[...obs.map(o=>({o,c:0})),...coins.map(o=>({o,c:1}))].sort((a,b)=>b.o.d-a.o.d);
    all.filter(e=>e.o.d>.3).forEach(e=>dObj(e.o,e.c));
    const X=LX(px,1),fy=GY-py;
    x.fillStyle='rgba(255,255,255,.12)';x.beginPath();x.ellipse(X,GY,26-py/10,7,0,0,7);x.fill();
    if(sl>0){x.fillStyle='#ff1f44';x.fillRect(X-34,fy-34,68,30);x.fillStyle='#fff';x.beginPath();x.arc(X+30,fy-24,11,0,7);x.fill()}
    else{const lg=py>0?0:Math.sin(t*22)*10;x.fillStyle='#fff';x.fillRect(X-14+lg,fy-30,10,30);x.fillRect(X+4-lg,fy-30,10,30);x.fillStyle='#ff1f44';x.fillRect(X-20,fy-70,40,44);x.fillStyle='#fff';x.beginPath();x.arc(X,fy-84,14,0,7);x.fill()}
    all.filter(e=>e.o.d<=.3).forEach(e=>dObj(e.o,e.c));
    x.restore();
    x.font='28px "Bebas Neue",Impact,sans-serif';x.textBaseline='alphabetic';x.fillStyle='#fff';
    x.textAlign='left';x.fillText('COINS '+cn,14,30);x.textAlign='right';x.fillText('SPEED '+(speed/8).toFixed(1)+'x',786,30);
    x.textAlign='center';
    if(st!=='run'){
      x.fillStyle='rgba(0,0,0,.65)';x.fillRect(0,0,800,480);
      x.fillStyle='#ff1f44';x.font='72px "Bebas Neue",Impact,sans-serif';x.fillText(st==='over'?'CRASHED!':'RAIL RUSH',400,190);
      x.fillStyle='#fff';x.font='34px "Bebas Neue",Impact,sans-serif';
      if(st==='over')x.fillText('SCORE '+score+'   BEST '+best('run'),400,240);
      x.fillText('PRESS SPACE OR TAP TO '+(st==='over'?'RETRY':'START'),400,290);
      x.fillStyle='#888';x.fillText('← → SWITCH LANE   ↑ JUMP   ↓ SLIDE   (SWIPE ON MOBILE)',400,340);
    }
  }
  const loop=n=>{const dt=Math.min(.033,(n-last)/1e3);last=n;upd(dt);draw();raf=requestAnimationFrame(loop)};
  raf=requestAnimationFrame(loop);
  return()=>{cancelAnimationFrame(raf);removeEventListener('keydown',key)};
}

function scramble(box){
  const deck=decks.scr||(decks.scr=new Deck(WORDS.filter(w=>w.length>=4)));
  const N=10,T=25;let rd=0,score=0,word='',hints=0,tl=0,lock=false,iv,to;
  box.innerHTML='<div class="sc"><div class="sc-top"><span id="sc-r"></span><span id="sc-t"></span></div><div class="bar"><i id="sc-b"></i></div><div id="sc-tiles"></div><div id="sc-hint"></div><input id="sc-in" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="TYPE THE WORD"><div class="sc-btns"><button id="sc-h">HINT (-30)</button><button id="sc-s">SKIP</button></div><div id="sc-msg"></div></div>';
  const q=s=>box.querySelector(s),inp=q('#sc-in');
  const shuf=w=>{let a;do{a=[...w].sort(()=>Math.random()-.5)}while(a.join('')===w);return a};
  const next=()=>{
    rd++;if(rd>N)return end();
    const[a,b]=rd<=3?[4,5]:rd<=6?[5,6]:rd<=8?[6,7]:[7,9];
    word=deck.draw(a,b);hints=0;tl=T;lock=false;
    q('#sc-r').textContent='WORD '+rd+'/'+N;
    q('#sc-tiles').innerHTML=shuf(word).map((l,i)=>'<div class="tile" style="animation-delay:'+i*40+'ms">'+l.toUpperCase()+'</div>').join('');
    q('#sc-hint').textContent='';q('#sc-msg').textContent='';inp.value='';inp.disabled=false;inp.focus();
  };
  const tick=()=>{if(lock)return;tl-=.1;q('#sc-b').style.width=Math.max(0,tl/T*100)+'%';q('#sc-t').textContent='SCORE '+score+'  •  '+Math.ceil(Math.max(0,tl))+'s';if(tl<=0)reveal()};
  const reveal=()=>{lock=true;q('#sc-msg').textContent='THE WORD WAS: '+word.toUpperCase();to=setTimeout(next,1500)};
  inp.addEventListener('input',()=>{
    if(lock)return;const v=inp.value.trim().toLowerCase();
    if(v===word){lock=true;score=Math.max(0,score+Math.max(20,100+Math.ceil(tl)*4-hints*30));hud(score);q('#sc-msg').textContent='CORRECT!';to=setTimeout(next,700)}
    else if(v.length>=word.length){const t=q('#sc-tiles');t.classList.remove('bad');void t.offsetWidth;t.classList.add('bad')}
  });
  q('#sc-h').onclick=()=>{if(lock||hints>=word.length-2)return;hints++;q('#sc-hint').textContent=(word.slice(0,hints)+'_'.repeat(word.length-hints)).toUpperCase().split('').join(' ');inp.focus()};
  q('#sc-s').onclick=()=>{if(!lock)reveal()};
  function end(){
    clearInterval(iv);saveBest('scr',score);
    box.innerHTML='<div class="sc"><h3 style="font-size:64px;font-weight:400;margin:0;color:#ff1f44">ROUND COMPLETE</h3><div style="font-size:36px">SCORE '+score+' &nbsp;•&nbsp; BEST '+best('scr')+'</div><div class="sc-btns"><button id="sc-a" style="font-size:28px">PLAY AGAIN</button></div></div>';
    box.querySelector('#sc-a').onclick=()=>{stop();scr=scramble(box)};
  }
  let scr;const stop=()=>{clearInterval(iv);clearTimeout(to)};
  iv=setInterval(tick,100);next();
  return stop;
}

const G=[
  {k:'type',name:'TYPE STRIKE',desc:'Type the falling words before they hit your ship. 10 levels, faster and longer each time.',fn:typing},
  {k:'run',name:'RAIL RUSH',desc:'Dodge trains, jump barriers, slide under bars and grab coins. Arrows / WASD, or swipe on mobile.',fn:surfer},
  {k:'scr',name:'SCRAMBLE',desc:'Unscramble 10 random words before the timer runs out. Hints cost points.',fn:scramble}
];
const tabs=$('.mg-tabs'),pv=$('.mg-pv'),modal=$('#mg-modal'),stage=$('#mg-stage');
let sel=0,stop=null,open=false;
G.forEach((g,i)=>{const b=document.createElement('button');b.textContent=g.name;b.onclick=()=>pick(i);tabs.appendChild(b)});
function pick(i){
  sel=i;[...tabs.children].forEach((b,j)=>b.classList.toggle('on',j===i));
  const g=G[i];
  pv.style.animation='none';void pv.offsetWidth;pv.style.animation='';
  pv.innerHTML='<div><h3>'+g.name+'</h3><p>'+g.desc+'</p></div><div><small>BEST: '+best(g.k)+'</small></div><button class="mg-play">▶ PLAY</button>';
  pv.querySelector('.mg-play').onclick=e=>openGame(e.currentTarget);
}
function openGame(src){
  const g=G[sel],b=$('.mg-box');
  $('#mg-title').textContent=g.name;hud(0);open=true;
  modal.style.display='flex';
  const s=src.getBoundingClientRect();
  b.style.transformOrigin=(s.left+s.width/2-b.offsetLeft)+'px '+(s.top+s.height/2-b.offsetTop)+'px';
  void b.offsetWidth;modal.classList.add('in');
  stop=g.fn(stage);
}
function close(){
  if(!open)return;open=false;
  modal.classList.remove('in');stop&&stop();stop=null;
  setTimeout(()=>{if(!open){modal.style.display='none';stage.innerHTML='';pick(sel)}},320);
}
$('#mg-close').onclick=close;
modal.addEventListener('mousedown',e=>{if(e.target===modal)close()});
addEventListener('keydown',e=>{if(e.key==='Escape')close()});
pick(0);
})();
