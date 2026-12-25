(function(){
var c=document.getElementById('snow'),x=c.getContext('2d'),reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
var STEP=4,MAX=13,W,H,flakes=[],balls=[],held=null,mouse={x:-999,y:-999,vx:0},last=0;
var ledges=[].map.call(document.querySelectorAll('#lines a.line'),function(a){return{a:a,h:[],x:0,y:0,w:0}});
function size(){var d=Math.min(devicePixelRatio||1,2);W=innerWidth;H=innerHeight;c.width=W*d;c.height=H*d;x.setTransform(d,0,0,d,0,0);
 flakes=[];for(var i=0;i<110;i++)flakes.push({x:Math.random()*W,y:Math.random()*H,r:1+Math.random()*2,s:18+Math.random()*35,d:(Math.random()-.5)*16,px:0})}
/* put each ledge exactly on top of the letters of each link word */
function measure(){ledges.forEach(function(l){
 var t=l.a.firstChild,r=document.createRange(),s=getComputedStyle(l.a),word=t.textContent.trim().toUpperCase();
 r.setStart(t,0);r.setEnd(t,t.textContent.trim().length);var b=r.getBoundingClientRect();
 x.font=s.fontWeight+' '+s.fontSize+' '+s.fontFamily;var m=x.measureText(word);
 l.x=b.left-6;l.w=b.width+12;l.y=b.top+(m.fontBoundingBoxAscent-m.actualBoundingBoxAscent||b.height*.12)+2;
 var n=Math.ceil(l.w/STEP);if(l.h.length!==n){l.h=[];for(var i=0;i<n;i++)l.h.push(5+Math.sin(i*.19)*1.5+Math.random())}
})}
function release(){if(held){held.free=true;held.vx=mouse.vx*.5;held.vy=-40;held=null}}
function sweep(){
 var on=null;ledges.forEach(function(l){if(mouse.x>l.x&&mouse.x<l.x+l.w&&Math.abs(mouse.y-l.y)<28)on=l});
 if(held&&held.l!==on)release();
 if(!on||Math.abs(mouse.vx)<20)return;
 var i=Math.floor((mouse.x-on.x)/STEP),got=0;
 for(var k=i-4;k<=i+4;k++)if(on.h[k]>.6){got+=(on.h[k]-.6)*STEP;on.h[k]=.6}
 if(!got&&!held)return;
 if(!held){held={l:on,v:0,x:mouse.x,y:on.y,a:0,free:false};balls.push(held)}
 held.v+=got;
}
addEventListener('pointermove',function(e){mouse.vx=(e.clientX-mouse.x)*30;mouse.x=e.clientX;mouse.y=e.clientY;sweep()},{passive:true});
addEventListener('pointerup',function(e){if(e.pointerType==='touch')release()});
function rad(v){return Math.min(34,4+Math.sqrt(v/Math.PI)*.9)}
function dot(px,py,r){x.beginPath();x.arc(px,py,r,0,7);x.fill()}
function draw(now){
 var dt=Math.min((now-last)/1000,.05);last=now;measure();x.clearRect(0,0,W,H);mouse.vx*=.9;
 x.fillStyle='rgba(240,249,255,.7)';
 flakes.forEach(function(f){
  var dx=f.x-mouse.x,dy=f.y-mouse.y,q=Math.hypot(dx,dy),old=f.y;
  if(q<60&&q>0){f.px+=dx/q*(60-q)*6*dt;f.y+=dy/q*(60-q)*2*dt}
  f.px*=.94;f.x+=(f.d+f.px*4)*dt;f.y+=f.s*dt;
  ledges.forEach(function(l){
   var i=Math.floor((f.x-l.x)/STEP);if(i<0||i>=l.h.length)return;var top=l.y-l.h[i];
   if(old<=top&&f.y>top&&l.h[i]<MAX){for(var k=-3;k<=3;k++)if(l.h[i+k]!==undefined)l.h[i+k]=Math.min(MAX,l.h[i+k]+f.r*(1-Math.abs(k)/4)*.5);f.y=H+9}
  });
  if(f.y>H){f.y=-5;f.x=Math.random()*W}if(f.x<0)f.x=W;if(f.x>W)f.x=0;
  dot(f.x,f.y,f.r);
 });
 x.fillStyle='#eef1f4';
 ledges.forEach(function(l){
  for(var i=0;i<l.h.length;i++){if(!reduce&&l.h[i]<4)l.h[i]+=dt*.12}
  x.beginPath();x.moveTo(l.x,l.y+2);
  l.h.forEach(function(v,i){var e=Math.min(1,i/4,(l.h.length-1-i)/4);x.lineTo(l.x+i*STEP,l.y-v*e)});
  x.lineTo(l.x+l.w,l.y+2);x.closePath();x.fill();
 });
 balls=balls.filter(function(b){
  var r=rad(b.v);
  if(!b.free){var tx=Math.max(b.l.x,Math.min(b.l.x+b.l.w,mouse.x));b.a+=(tx-b.x)/r;b.x=tx;b.y=b.l.y-r}
  else{b.vy+=900*dt;b.x+=b.vx*dt;b.y+=b.vy*dt;b.a+=b.vx*dt/r}
  if(b.y>H-r){for(var i=0;i<14;i++)flakes.push({x:b.x,y:H-r,r:2,s:60,d:0,px:(Math.random()-.5)*90,temp:true});if(b===held)held=null;return false}
  x.fillStyle='#eef1f4';dot(b.x,b.y,r);x.fillStyle='rgba(150,165,185,.35)';dot(b.x+Math.cos(b.a)*r*.45,b.y+Math.sin(b.a)*r*.45,r*.22);
  return true;
 });
 if(flakes.length>220)flakes.splice(110,flakes.length-220);
 if(!reduce)requestAnimationFrame(draw);
}
size();addEventListener('resize',function(){size();if(reduce)draw(0)});
if(reduce)addEventListener('scroll',function(){draw(0)});
document.fonts.ready.then(function(){reduce?draw(0):requestAnimationFrame(draw)});
})();
