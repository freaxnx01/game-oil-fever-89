// games.js — the three action-sequence games, drawn at 320x200 (registers window.OilGames)
(function(){
"use strict";
function rng(seed){let a=seed>>>0;return function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}
const F1='7px "Silkscreen",monospace',F2='9px "Silkscreen",monospace',F3='14px "Silkscreen",monospace';
const C={oil:'#0c0906',ink:'#100c08',cream:'#e8e0cc',label:'#c8c8d2',led:'#38e858',amber:'#f0b020',red:'#e03828'};
const LCOLS=[['#c08850','#a87038'],['#a87038','#8a5828'],['#8a5828','#6e4a26'],['#6e4a26','#5a4c34'],['#5a4c34','#464032'],['#464032','#36322a']];
function px(g,x,y,w,h,c){g.fillStyle=c;g.fillRect(x|0,y|0,w,h);}
function dith(g,x,y,w,h,cA,cB){px(g,x,y,w,h,cA);g.fillStyle=cB;for(let j=0;j<h;j++)for(let i=(j%2);i<w;i+=2)g.fillRect((x+i)|0,(y+j)|0,1,1);}
function bevel(g,x,y,w,h,face,hi,lo){px(g,x,y,w,h,lo);px(g,x,y,w-1,h-1,hi);px(g,x+1,y+1,w-2,h-2,face);}
function inset(g,x,y,w,h,face,hi,lo){px(g,x,y,w,h,hi);px(g,x,y,w-1,h-1,lo);px(g,x+1,y+1,w-2,h-2,face);}
function plate(g,x,y,w,h){bevel(g,x,y,w,h,'#2e2e38','#52525e','#0c0c12');}
function ledWin(g,x,y,w,h){inset(g,x,y,w,h,'#0a1006','#52525e','#04060a');}
function txt(g,s,x,y,c,f,al){g.font=f||F2;g.fillStyle=c;g.textAlign=al||'left';g.textBaseline='top';g.fillText(s,x|0,y|0);}
function ledSeg(g,x,y,n,v,bl){for(let i=0;i<n;i++){const on=v>(i+0.5)/n;let c='#141c16';
 if(on)c=i<n*0.55?C.led:i<n*0.8?C.amber:(bl?'#ff7050':C.red);
 px(g,x+i*7,y,5,6,c);if(on)px(g,x+i*7,y,5,1,'rgba(255,255,255,0.3)');}}
function derrickSil(g,x,base,h,c){g.strokeStyle=c;g.lineWidth=1;g.beginPath();
 const w=Math.max(4,h*0.32);g.moveTo(x-w,base);g.lineTo(x,base-h);g.lineTo(x+w,base);
 for(let i=1;i<5;i++){const t=i/5,yy=base-h*t,ww=w*(1-t)+1;g.moveTo(x-ww,yy);g.lineTo(x+ww,yy);}g.stroke();
 px(g,x-2,base-h-4,5,5,c);}
function pumpjackSil(g,x,base,c){px(g,x-7,base-4,14,4,c);px(g,x-1,base-10,3,7,c);px(g,x-9,base-12,18,3,c);px(g,x-11,base-13,4,6,c);}
// pipe tube painters (26px cells, 10px tube)
const TB={hi:'#d6d6e0',li:'#b2b2bc',mid:'#8a8a94',lo:'#565660',ink:'#1c1c24',fl:'#3e3e48'};
function vertRun(g,x,y,h){px(g,x,y,10,h,TB.ink);px(g,x+1,y,1,h,TB.hi);px(g,x+2,y,2,h,TB.li);px(g,x+4,y,3,h,TB.mid);px(g,x+7,y,2,h,TB.lo);}
function horizRun(g,x,y,w){px(g,x,y,w,10,TB.ink);px(g,x,y+1,w,1,TB.hi);px(g,x,y+2,w,2,TB.li);px(g,x,y+4,w,3,TB.mid);px(g,x,y+7,w,2,TB.lo);}
function pipeDraw(g,x,y,t){const cs=CONN[t];
 for(const d of cs){
  if(d===0){vertRun(g,x+8,y,13);px(g,x+7,y,12,2,TB.fl);px(g,x+7,y,12,1,TB.ink);}
  else if(d===2){vertRun(g,x+8,y+13,13);px(g,x+7,y+24,12,2,TB.fl);px(g,x+7,y+25,12,1,TB.ink);}
  else if(d===3){horizRun(g,x,y+8,13);px(g,x,y+7,2,12,TB.fl);px(g,x,y+7,1,12,TB.ink);}
  else{horizRun(g,x+13,y+8,13);px(g,x+24,y+7,2,12,TB.fl);px(g,x+25,y+7,1,12,TB.ink);}}
 px(g,x+7,y+7,12,12,TB.ink);px(g,x+8,y+8,10,10,TB.mid);px(g,x+8,y+8,10,1,TB.li);px(g,x+8,y+8,1,10,TB.li);
 px(g,x+16,y+9,1,9,TB.lo);px(g,x+9,y+17,8,1,TB.lo);
 px(g,x+8,y+8,1,1,TB.hi);px(g,x+17,y+17,1,1,TB.ink);px(g,x+8,y+17,1,1,TB.ink);px(g,x+17,y+8,1,1,TB.ink);}
function oilIn(g,x,y,d,f){const L=Math.round(13*Math.max(0,Math.min(1,f)));if(L<=0)return;
 if(d===0)px(g,x+11,y,4,L,C.oil);else if(d===2)px(g,x+11,y+26-L,4,L,C.oil);
 else if(d===3)px(g,x,y+11,L,4,C.oil);else px(g,x+26-L,y+11,L,4,C.oil);}
function oilOut(g,x,y,d,f){const L=Math.round(13*Math.max(0,Math.min(1,f)));if(L<=0)return;
 if(d===0)px(g,x+11,y+13-L,4,L,C.oil);else if(d===2)px(g,x+11,y+13,4,L,C.oil);
 else if(d===3)px(g,x+13-L,y+11,L,4,C.oil);else px(g,x+13,y+11,L,4,C.oil);}
// rounded-rect / bevelled-frame helpers ported from the approved design reference
function rr(g,x,y,w,h,r,c){for(let j=0;j<h;j++){const k=Math.min(j,h-1-j);let i=k<r?Math.ceil(r-Math.sqrt(r*r-(r-k-0.5)**2)):0;px(g,x+i,y+j,w-2*i,1,c);}}
function frm(g,x,y,w,h,hi,mid,lo){hi=hi||'#f4f4ff';mid=mid||'#c4c4e0';lo=lo||'#74749c';rr(g,x,y,w,h,5,lo);rr(g,x,y,w-1,h-1,5,hi);rr(g,x+1,y+1,w-2,h-2,4,mid);rr(g,x+3,y+3,w-5,h-5,3,hi);}
function lerpP(P,x){for(let i=1;i<P.length;i++)if(x<=P[i][0]){const[a,b]=P[i-1],[c2,d]=P[i];return b+(d-b)*(x-a)/(c2-a);}return P[P.length-1][1];}
class Base{
 constructor(cv,o){this.cv=cv;this.ctx=cv.getContext('2d');this.ctx.imageSmoothingEnabled=false;
  this.o=o;this.T=o.text||{};this.au=o.audio;this.phase='ready';this.dead=false;this.keys={};this.anim=0;this.elapsed=0;this.beganAt=0;
  this.mouse={x:160,y:100,x0:160,y0:100,down:false,in:false};
  this._kd=e=>{this.keys[e.code]=true;if(this.active())this.key(e.code);};
  this._ku=e=>{this.keys[e.code]=false;};
  this._mm=e=>{const r=this.cv.getBoundingClientRect();this.mouse.x=(e.clientX-r.left)/r.width*320;this.mouse.y=(e.clientY-r.top)/r.height*200;this.mouse.in=true;};
  this._md=e=>{this._mm(e);this.mouse.down=true;this.mouse.x0=this.mouse.x;this.mouse.y0=this.mouse.y;
   try{this.cv.setPointerCapture(e.pointerId);}catch(err){}
   if(this.active())this.click(this.mouse.x,this.mouse.y);};
  this._mu=()=>{this.mouse.down=false;};
  this._ml=()=>{this.mouse.in=false;this.mouse.down=false;};
  window.addEventListener('keydown',this._kd);window.addEventListener('keyup',this._ku);
  cv.addEventListener('pointermove',this._mm);cv.addEventListener('pointerdown',this._md);
  window.addEventListener('pointerup',this._mu);cv.addEventListener('pointercancel',this._ml);cv.addEventListener('pointerleave',this._ml);
  this._last=performance.now();
  const loop=t=>{if(this.dead)return;const dt=Math.min(0.05,Math.max(0,(t-this._last)/1000));this._last=t;this.anim+=dt;
   if(this.phase==='run'){this.elapsed+=dt;this.step(dt);}else this.idle(dt);
   this.draw();requestAnimationFrame(loop);};
  requestAnimationFrame(loop);}
 mkbg(){this.bg=document.createElement('canvas');this.bg.width=320;this.bg.height=200;return this.bg.getContext('2d');}
 active(){return this.phase==='run'&&performance.now()-this.beganAt>250;}
 dir(){return ((this.keys.ArrowLeft||this.keys.KeyA)?-1:0)+((this.keys.ArrowRight||this.keys.KeyD)?1:0);}
 blink(hz){return ((this.anim*hz)|0)%2===0;}
 key(){}click(){}idle(){}step(){}quiet(){}
 begin(){if(this.phase!=='ready')return;this.phase='run';this.beganAt=performance.now();this.onBegin&&this.onBegin();}
 end(res,msg){if(this.phase==='ended')return;this.phase='ended';this.endAt=this.anim;this.quiet();
  const cb=this.o.onEnd;cb&&setTimeout(()=>{if(!this.dead)cb(res,msg);},1100);}
 destroy(){this.dead=true;this.quiet();
  window.removeEventListener('keydown',this._kd);window.removeEventListener('keyup',this._ku);window.removeEventListener('pointerup',this._mu);
  this.cv.removeEventListener('pointermove',this._mm);this.cv.removeEventListener('pointerdown',this._md);
  this.cv.removeEventListener('pointercancel',this._ml);this.cv.removeEventListener('pointerleave',this._ml);}
}
/* ============ DRILLING ============ */
function gaugeFrame(g,x,y,l){rr(g,x,y,101,28,6,'#50507c');rr(g,x,y,100,27,6,'#f4f4ff');rr(g,x+2,y+2,97,24,5,'#7c7cac');rr(g,x+3,y+3,95,22,4,'#9c9ccc');
 txt(g,l,x+50,y+3,'#50507c',F1,'center');txt(g,l,x+49,y+2,'#fff',F1,'center');px(g,x+10,y+15,80,7,'#000');}
function gaugeBar(g,x,y,v){const n=Math.max(0,Math.min(80,v*80));for(let i=0;i<n;i+=2)px(g,x+10+i,y+15,1,7,'#fff');}
class DrillGame extends Base{
 constructor(cv,o){super(cv,o);this.s=OilLogic.newDrill(o.diff||'normal',rng((Date.now()&0xffff)^0x9e37));
  this.vR=rng((Date.now()&0xfff)^0x51);this.gushP=null;this.derrick={x:110,base:70,top:35};
  this.buildBg();this.buildEarth();}
 onBegin(){this.au&&this.au.drillStart();}
 quiet(){this.au&&this.au.drillStop();}
 buildEarth(){const N=OilLogic.LAYERS,bandH=60,buf=document.createElement('canvas');buf.width=84;buf.height=N*bandH+104;const g=buf.getContext('2d');const Rg=rng(0xD12E);
  for(let i=0;i<N;i++){const c=LCOLS[Math.min(5,i)];px(g,0,i*bandH,84,bandH,c[0]);
   for(let k=0;k<260;k++)px(g,(Rg()*84)|0,i*bandH+((Rg()*bandH)|0),Rg()<0.3?2:1,1,c[1]);
   if(i)dith(g,0,i*bandH-1,84,3,LCOLS[Math.min(5,i-1)][0],c[0]);}
  const last=LCOLS[Math.min(5,N-1)];px(g,0,N*bandH,84,104,last[0]);
  for(let k=0;k<420;k++)px(g,(Rg()*84)|0,N*bandH+((Rg()*104)|0),Rg()<0.3?2:1,1,last[1]);
  this.earth=buf;this.earthScale=bandH/20;}
 buildBg(){const g=this.mkbg();const R=rng(0xD12);
  px(g,0,0,320,200,'#000');
  frm(g,0,0,224,200);px(g,4,4,215,192,'#2430e8');for(let y=4;y<80;y+=2)px(g,4,y,215,1,'#2028d8');
  const top=[[4,66],[108,11],[219,66]],front=[[4,70],[53,92],[110,68],[168,92],[219,73]];
  const dome=x=>150-26*Math.cos((x-110)/62*1.25);
  for(let x=4;x<219;x++){const f=lerpP(front,x),t=lerpP(top,x);
   const cut=[[0,'#6a3410'],[4,'#c8804c'],[20,'#74502c'],[37,'#a8602c'],[54,'#96501f']];
   px(g,x,t+4,1,f-t,'#1c8a18');
   for(const[o,c]of cut){const sm=79-9*Math.cos((x-110)/57.5*Math.PI),k=Math.min(1,o/54),yy=f*(1-k)+sm*k+o;px(g,x,yy,1,196-yy,c);}
   const d=Math.max(dome(x),f+50);px(g,x,d,1,196-d,'#5c1c10');
   if((x>53&&x<110)||x>168){g.fillStyle='rgba(30,10,0,.17)';g.fillRect(x,f|0,1,196-f);}
   if(x%2)for(const o of[4,20,37])px(g,x,f+o-1,1,1,o===4?'#8a5028':'#8a5830');}
  for(let i=0;i<500;i++){const x=4+R()*215|0,f=lerpP(front,x),y=f+6+R()*90;if(y<140)px(g,x,y,R()<0.4?2:1,1,R()<0.5?'rgba(0,0,0,.13)':'rgba(255,220,160,.1)');}
  for(const x of[53,168,110])for(let y=lerpP(front,x);y<150;y+=3)px(g,x,y,1,1,'#e8b878');
  const clear=[[40,72],[62,58],[108,48],[146,56],[190,80],[168,90],[110,66],[53,89]];
  const path=new Path2D('M'+clear.map(p=>p.join(' ')).join('L')+'Z');
  g.fillStyle='#8c4c1c';g.fill(path);g.save();g.clip(path);
  for(let i=0;i<620;i++)px(g,38+R()*154,46+R()*46,1+R()*3|0,1,['#a86428','#70380f','#c07c38','#5c2c0c'][R()*4|0]);
  for(let i=0;i<60;i++){const a=i/60;px(g,112+a*70,60+a*24+Math.sin(a*9)*3,5,3,'#2a9c20');}
  g.restore();
  for(let i=0;i<9;i++)px(g,143+i*0.9-(i>5?1:0),64+i*1.6,6-Math.abs(i-4)*0.7,2,i%3===1?'#7090ff':'#2438e0');
  for(const[x,y,s]of[[66,74,7],[78,67,8],[48,68,5],[72,80,4]]){rr(g,x,y,s+2,s*0.7|0,2,'#6c6c7c');rr(g,x,y,s+1,(s*0.7|0)-1,2,'#d8dcec');px(g,x+1,y,s-2,1,'#fff');}
  const T=[];for(let i=0;i<900;i++){const x=5+R()*213,y=12+R()*80;const t=lerpP(top,x),f=lerpP(front,x);if(y<t+3||y>f-1)continue;if(g.isPointInPath(path,x,y+3)||g.isPointInPath(path,x,y-2))continue;T.push([x,y]);}
  T.sort((a,b)=>a[1]-b[1]);const keep=[];for(const t of T)if(!keep.some(k=>Math.hypot(k[0]-t[0],(k[1]-t[1])*1.5)<5.2))keep.push(t);
  g.save();g.beginPath();g.rect(4,4,215,192);g.clip();
  for(const[x,y]of keep){const rad=5+R()*1.6;for(const[dx,dy,s,c]of[[0,1,rad,'#04480a'],[0,0,rad-0.6,'#0c7c10'],[-1,-1,rad-2,'#1cac1c'],[-1.6,-2,rad-3.6,'#48dc38']]){g.fillStyle=c;for(let j=-s;j<=s;j++){const w=Math.sqrt(s*s-j*j);g.fillRect(x+dx-w|0,y+dy+j*0.85|0,w*2|0,1);}}
   for(let k=0;k<4;k++)px(g,x-rad*0.7+R()*rad*1.4,y-rad*0.6+R()*rad,1,1,R()<0.5?'#0a6410':'#30c428');}
  g.restore();
  const dx=this.derrick.x,b=this.derrick.base,h=this.derrick.base-this.derrick.top;
  const L=(x0,y0,x1,y1,c)=>{const n=Math.max(Math.abs(x1-x0),Math.abs(y1-y0))|0;for(let i=0;i<=n;i++)px(g,x0+(x1-x0)*i/n,y0+(y1-y0)*i/n,1,1,c);};
  let q=[];for(let i=0;i<=6;i++){const t=i/6;q.push([10*(1-t)+1.5,b-h*t]);}
  for(let i=0;i<6;i++){const[w,y]=q[i],[w2,y2]=q[i+1];L(dx-w,y,dx+w2,y2,'#9494ac');L(dx+w,y,dx-w2,y2,'#9494ac');L(dx-w,y,dx+w,y,'#c8c8dc');}
  L(dx-11.5,b,dx-1.5,b-h,'#fff');L(dx+11.5,b,dx+1.5,b-h,'#e4e4f4');L(dx-3,b+2,dx-1,b-h,'#d8d8ec');px(g,dx-3,b-h-3,6,3,'#fff');px(g,dx-1,b-h-7,2,4,'#e03020');
  rr(g,4,186,215,10,2,'#8c8cbc');px(g,104,150,14,46,'#000');
  gaugeFrame(g,5,139,this.T.deviation||'DEVIATION');gaugeFrame(g,5,168,this.T.pressure||'PRESSURE');
  gaugeFrame(g,118,139,this.T.status||'STATUS');gaugeFrame(g,118,168,this.T.firmness||'FIRMNESS');
  frm(g,227,0,93,90);rr(g,231,4,84,81,3,'#0c8420');for(let y=4;y<85;y+=2)px(g,231,y,84,1,'#0a7a1c');
  for(const r of[8,16,24,32])for(let a=0;a<360;a+=1){const m=a%90;if(m<9||m>81)continue;const c=Math.cos(a*Math.PI/180),s=Math.sin(a*Math.PI/180);px(g,273+c*r*1.05,40+s*r,1,1,'#40e048');px(g,273+c*(r-1)*1.05,40+s*(r-1),1,1,'#28b838');}
  for(let i=-5;i<=5;i++)if(i%2){px(g,273+i*7,40,3,1,'#28b838');px(g,273,40+i*6,1,3,'#28b838');}
  txt(g,this.T.scanner||'SCANNER',273,75,'#50f058',F1,'center');
  frm(g,227,92,93,108);}
 step(dt){const k=this.keys,m=this.mouse,s=this.s;
  let ix=this.dir(),iy=((k.ArrowUp||k.KeyW)?-1:0)+((k.ArrowDown||k.KeyS)?1:0);
  if(m.down){const c=v=>Math.max(-1,Math.min(1,v/24));ix+=c(m.x-m.x0);iy+=c(m.y-m.y0);}
  const was=OilLogic.drillStatus(s),layer=OilLogic.drillLayer(s);
  OilLogic.stepDrill(s,dt,ix,iy);
  this.au&&this.au.drillSet(s.layers[OilLogic.drillLayer(s)]);
  if(OilLogic.drillLayer(s)!==layer)this.au&&this.au.clank();
  if(was!=='critical'&&OilLogic.drillStatus(s)==='critical')this.au&&this.au.tick();
  if(s.result==='snap'){this.au&&this.au.snap();this.end('fail','snap');}
  else if(s.result==='gusher'){this.gushP=[];this.au&&this.au.gush();this.end('win','gusher');}}
 idle(dt){if(this.gushP&&this.anim-this.endAt<4){
   if(this.anim-this.endAt<2.6)for(let i=0;i<5;i++)this.gushP.push({x:110+Math.random()*4-2,y:33,vx:(Math.random()-0.5)*36,vy:-(55+Math.random()*55),a:0});
   for(const p of this.gushP){p.a+=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=85*dt;}
   this.gushP=this.gushP.filter(p=>p.y<205);}}
 draw(){const g=this.ctx,s=this.s,d=this.derrick;
  g.drawImage(this.bg,0,0);
  const snapped=this.phase==='ended'&&s.result==='snap';
  const grow=Math.min(76,s.depth/100*76);
  px(g,d.x-1,d.base,3,snapped?Math.min(grow,40):grow,'#fff');px(g,d.x+1,d.base,1,snapped?Math.min(grow,40):grow,'#a0a0b8');
  const st=OilLogic.drillStatus(s);
  gaugeBar(g,5,139,OilLogic.deviation(s));gaugeBar(g,5,168,s.pressure);gaugeBar(g,118,168,s.layers[OilLogic.drillLayer(s)]);
  const stxt=this.T[st]||{ok:'OK',warning:'WARNING',critical:'CRITICAL'}[st];
  const stcol=st==='critical'?(this.blink(6)?'#fff':'#e03828'):st==='warning'?'#f0b020':'#38e858';
  txt(g,stxt,118+50,139+13,stcol,F1,'center');
  const cx=273+Math.max(-1,Math.min(1,s.x))*34,cy=40+Math.max(-1,Math.min(1,s.y))*32;
  rr(g,cx-3,cy-3,7,7,3,'#ff6420');px(g,cx-1,cy-1,3,3,'#ffd070');
  for(const[a,c,w,h]of[[-6,0,3,1],[4,0,3,1],[0,-6,1,3],[0,4,1,3]])px(g,cx+a,cy+c,w,h,'#fff');
  const srcY=Math.max(0,Math.min(this.earth.height-104,s.depth*this.earthScale));
  g.drawImage(this.earth,0,srcY,84,104,231,96,84,104);
  if(snapped){
   px(g,269,96,8,19,'#8888a4');px(g,271,96,2,19,'#fff');px(g,268,108,10,3,'#8888a4');px(g,268,108,9,1,'#fff');
   for(let i=0;i<8;i++)px(g,269+i,115+((i%3)-1),1,2,'#2c2418');
   const fx=279;px(g,fx,122,14,5,'#9898b4');px(g,fx,122,13,2,'#fff');px(g,fx-2,127,18,6,'#7c7c98');px(g,fx-2,127,17,4,'#e4e4f4');
   for(let i=0;i<4;i++){px(g,fx-2+i*5,132,3,4,'#f4f4ff');px(g,fx+i*5,132,1,4,'#74748c');}
  }else{
   const crit=st==='critical';const sx=crit?Math.round((this.vR()-0.5)*2):0;const tf=((this.anim*10)|0)%2;
   px(g,269+sx,96,8,44,'#8888a4');px(g,269+sx,96,7,44,'#d4d4e8');px(g,271+sx,96,2,44,'#fff');
   for(const y of[108,128]){px(g,268+sx,y,10,3,'#8888a4');px(g,268+sx,y,9,1,'#fff');}
   px(g,266+sx,140,14,5,'#9898b4');px(g,266+sx,140,13,2,'#fff');
   px(g,264+sx,145,18,6,'#7c7c98');px(g,264+sx,145,17,4,'#e4e4f4');
   for(let i=0;i<4;i++){const ty=150+(tf&&i%2?1:0);px(g,264+sx+i*5,ty,3,4,'#f4f4ff');px(g,266+sx+i*5,ty,1,4,'#74748c');}
  }
  if(this.gushP){const kk=Math.min(1,(this.anim-this.endAt)/3);
   g.fillStyle=C.oil;g.beginPath();g.ellipse(d.x,d.top-2,6+kk*20,2+kk*3,0,0,7);g.fill();
   for(const p of this.gushP)px(g,p.x,p.y,2,2,C.oil);}}
}
/* ============ PIPELINE ============ */
const DIRS=[[0,-1],[1,0],[0,1],[-1,0]];
const CONN={H:[1,3],V:[0,2],NE:[0,1],NW:[0,3],SE:[1,2],SW:[2,3],X:[0,1,2,3]};
class PipeGame extends Base{
 constructor(cv,o){super(cv,o);const d=o.diff||'normal';const R=rng(Date.now()&0xfffff);this.R=R;
  this.cols=8;this.rows=5;this.cs=26;this.gx=56;this.gy=26;
  this.grid={};this.startC=[7,4];this.tankC=[0,0];
  this.cd={easy:20,normal:15,hard:11}[d]||15;this.cdActive=true;
  this.speed={easy:2.4,normal:2.0,hard:1.6}[d]||2.0;
  const types=['H','V','NE','NW','SE','SW','H','V','NE','NW','SE','SW','X','X'];
  this.queue=[];for(let i=0;i<64;i++)this.queue.push(types[(R()*types.length)|0]);
  const okFirst=t=>CONN[t].includes(2);
  if(!okFirst(this.queue[0])){const j=this.queue.findIndex(okFirst);const t=this.queue.splice(j,1)[0];this.queue.unshift(t);}
  this.cur={cx:4,cy:2};this.flow=null;this.filled=[];this.spillAt=null;this.tankFill=0;this.winning=false;
  this.buildBg();}
 buildBg(){const g=this.mkbg();const Rg=rng(0xF00D);const gx=this.gx,gy=this.gy;
  px(g,0,0,320,200,'#a87c48');
  for(let i=0;i<180;i++)px(g,(Rg()*320)|0,(Rg()*200)|0,Rg()<0.3?2:1,1,'#93672f');
  for(let i=0;i<70;i++)px(g,(Rg()*320)|0,(Rg()*200)|0,1,1,'#bb9058');
  for(let i=0;i<16;i++){const tx=(Rg()*320)|0,ty=(Rg()*200)|0;px(g,tx,ty,1,2,'#4a7c30');px(g,tx+1,ty+1,1,1,'#3a6424');}
  derrickSil(g,26,130,36,'#2c2014');pumpjackSil(g,30,152,'#2c2014');
  px(g,282,86,30,22,'#1c1c24');px(g,283,87,6,20,'#c4c4ce');px(g,289,87,14,20,'#9494a0');px(g,303,87,8,20,'#62626e');
  px(g,283,92,28,1,'#3c3c46');px(g,283,99,28,1,'#3c3c46');px(g,284,86,26,1,'#d8d8e0');
  px(g,290,108,4,14,'#565660');px(g,290,120,4,2,'#3e3e48');
  px(g,gx-6,gy-6,this.cols*26+12,this.rows*26+12,'#6c4e24');
  px(g,gx-6,gy-6,this.cols*26+12,1,'#8a6a34');px(g,gx-6,gy-6,1,this.rows*26+12,'#8a6a34');
  px(g,gx-6,gy+this.rows*26+5,this.cols*26+12,1,'#4a3414');px(g,gx+this.cols*26+5,gy-6,1,this.rows*26+12,'#4a3414');
  const bolts=[[gx-4,gy-4],[gx+this.cols*26+2,gy-4],[gx-4,gy+this.rows*26+2],[gx+this.cols*26+2,gy+this.rows*26+2]];
  for(const b of bolts){px(g,b[0],b[1],2,2,'#3a2a12');px(g,b[0],b[1],1,1,'#8a6a34');}
  for(let cy=0;cy<this.rows;cy++)for(let cx=0;cx<this.cols;cx++)
   inset(g,gx+cx*26,gy+cy*26,26,26,'#8e6a36','#b8925a','#66491f');
  // tank (goal, cell 0,0)
  {const x=gx,y=gy;
   px(g,x+2,y+2,22,21,'#1c1c24');
   px(g,x+3,y+3,4,19,'#c4c4ce');px(g,x+7,y+3,10,19,'#9494a0');px(g,x+17,y+3,6,19,'#62626e');
   px(g,x+3,y+8,20,1,'#3c3c46');px(g,x+3,y+14,20,1,'#3c3c46');px(g,x+3,y+20,20,1,'#3c3c46');
   px(g,x+4,y+2,18,1,'#d8d8e0');
   inset(g,x+8,y+6,10,13,'#141210','#52525e','#040406');
   txt(g,this.T.tank||'TANK',x+1,13,'#3a2810',F1);txt(g,this.T.tank||'TANK',x,12,'#f8ecd0',F1);}
  // well (start, cell 7,4)
  {const x=gx+7*26,y=gy+4*26;
   vertRun(g,x+8,y+1,6);px(g,x+7,y+1,12,2,TB.fl);
   horizRun(g,x+1,y+8,6);px(g,x+1,y+7,2,12,TB.fl);
   px(g,x+10,y+9,6,13,'#20202a');px(g,x+11,y+9,1,13,'#3a3a48');
   px(g,x+7,y+13,3,3,'#c02818');px(g,x+16,y+13,3,3,'#c02818');
   px(g,x+8,y+14,1,1,'#e86048');px(g,x+17,y+14,1,1,'#e86048');
   px(g,x+9,y+22,8,3,'#1c1c24');
   txt(g,this.T.well||'WELL',273,139,'#3a2810',F1);txt(g,this.T.well||'WELL',272,138,'#f8ecd0',F1);}
  // console
  plate(g,0,162,320,38);
  const nx=this.T.next||'NEXT';
  for(let i=0;i<4;i++)txt(g,nx[i]||'',3,165+i*8,C.label,F1);
  for(let i=0;i<5;i++){inset(g,12+i*33,166,30,30,'#42424e','#5e5e6c','#101018');}
  px(g,12,166,30,1,C.amber);px(g,12,195,30,1,C.amber);px(g,12,166,1,30,C.amber);px(g,41,166,1,30,C.amber);
  ledWin(g,240,168,74,26);}
 key(k){const c=this.cur;
  if(k==='ArrowLeft'||k==='KeyA')c.cx=Math.max(0,c.cx-1);
  else if(k==='ArrowRight'||k==='KeyD')c.cx=Math.min(this.cols-1,c.cx+1);
  else if(k==='ArrowUp'||k==='KeyW')c.cy=Math.max(0,c.cy-1);
  else if(k==='ArrowDown'||k==='KeyS')c.cy=Math.min(this.rows-1,c.cy+1);
  else if(k==='Space'||k==='Enter')this.place(c.cx,c.cy);}
 click(mx,my){const cx=Math.floor((mx-this.gx)/this.cs),cy=Math.floor((my-this.gy)/this.cs);
  if(cx>=0&&cy>=0&&cx<this.cols&&cy<this.rows){this.cur={cx,cy};this.place(cx,cy);}}
 isEnd(cx,cy){return (cx===this.startC[0]&&cy===this.startC[1])||(cx===this.tankC[0]&&cy===this.tankC[1]);}
 canPlace(cx,cy){if(this.isEnd(cx,cy))return false;
  if(this.flow&&this.flow.cx===cx&&this.flow.cy===cy)return false;
  if(this.filled.some(f=>f.cx===cx&&f.cy===cy))return false;
  return true;}
 place(cx,cy){if(!this.queue.length||!this.canPlace(cx,cy))return;
  this.grid[cx+','+cy]=this.queue.shift();this.au&&this.au.clank();}
 doSpill(cx,cy,exit){this.spillAt={x:this.gx+cx*this.cs+13+DIRS[exit][0]*13,y:this.gy+cy*this.cs+13+DIRS[exit][1]*13,age:0};
  this.flow=null;this.au&&this.au.spill();}
 advance(){const f=this.flow;const t=this.grid[f.cx+','+f.cy];const conns=CONN[t];
  const exit=t==='X'?(f.enter+2)%4:(conns[0]===f.enter?conns[1]:conns[0]);
  this.filled.push({cx:f.cx,cy:f.cy,enter:f.enter,exit});
  const nx=f.cx+DIRS[exit][0],ny=f.cy+DIRS[exit][1],nen=(exit+2)%4;
  if(nx===this.tankC[0]&&ny===this.tankC[1]){this.flow=null;this.winning=true;this.au&&this.au.gush();return;}
  if(nx<0||ny<0||nx>=this.cols||ny>=this.rows){this.doSpill(f.cx,f.cy,exit);return;}
  const t2=this.grid[nx+','+ny];
  if(!t2||!CONN[t2].includes(nen)){this.doSpill(f.cx,f.cy,exit);return;}
  this.speed=Math.max(0.9,this.speed*0.96);
  this.flow={cx:nx,cy:ny,enter:nen,prog:0};this.au&&this.au.blip();}
 step(dt){
  if(this.cdActive){const p=this.cd;this.cd-=dt;
   if(Math.ceil(this.cd)!==Math.ceil(p)&&this.cd<5&&this.cd>0)this.au&&this.au.tick();
   if(this.cd<=0){this.cdActive=false;
    const a=this.grid['7,3'],b=this.grid['6,4'];
    if(a&&CONN[a].includes(2))this.flow={cx:7,cy:3,enter:2,prog:0};
    else if(b&&CONN[b].includes(1))this.flow={cx:6,cy:4,enter:1,prog:0};
    else this.doSpill(7,4,0);}}
  if(this.flow){this.flow.prog+=dt/this.speed;if(this.flow.prog>=1)this.advance();}
  if(this.winning){this.tankFill+=dt/1.1;if(this.tankFill>=1){this.winning=false;this.end('win','delivered');}}
  if(this.spillAt){this.spillAt.age+=dt;if(this.spillAt.age>1.2)this.end('fail','spill');}}
 idle(dt){if(this.spillAt&&this.spillAt.age<3)this.spillAt.age+=dt;}
 cellXY(cx,cy){return [this.gx+cx*this.cs,this.gy+cy*this.cs];}
 draw(){const g=this.ctx,cs=this.cs;
  g.drawImage(this.bg,0,0);
  const [wx,wy]=this.cellXY(7,4);
  if(this.cdActive)px(g,wx+11,wy+3,4,4,this.blink(2)?C.amber:'#5a4410');
  for(const k in this.grid){const p=k.split(',');const [x,y]=this.cellXY(+p[0],+p[1]);pipeDraw(g,x,y,this.grid[k]);}
  for(const f of this.filled){const [x,y]=this.cellXY(f.cx,f.cy);oilIn(g,x,y,f.enter,1);px(g,x+11,y+11,4,4,C.oil);oilOut(g,x,y,f.exit,1);}
  if(this.flow){const f=this.flow;const t=this.grid[f.cx+','+f.cy];
   if(t){const [x,y]=this.cellXY(f.cx,f.cy);const cn=CONN[t];
    const exit=t==='X'?(f.enter+2)%4:(cn[0]===f.enter?cn[1]:cn[0]);
    if(f.prog<0.5)oilIn(g,x,y,f.enter,f.prog*2);
    else{oilIn(g,x,y,f.enter,1);px(g,x+11,y+11,4,4,C.oil);oilOut(g,x,y,exit,(f.prog-0.5)*2);}}}
  {const [tx,ty]=this.cellXY(0,0);const fh=Math.round(11*Math.min(1,this.tankFill));
   if(fh>0)px(g,tx+9,ty+18-fh,8,fh,C.oil);}
  if(this.spillAt){const s=this.spillAt;g.fillStyle=C.oil;g.beginPath();
   g.ellipse(s.x,s.y,Math.min(20,4+s.age*16),Math.min(10,2+s.age*8),0,0,7);g.fill();
   for(let i=0;i<6;i++){const a=i/6*6.28+s.age*3;
    px(g,s.x+Math.cos(a)*(6+s.age*10),s.y+Math.sin(a)*(3+s.age*5),2,2,C.oil);}}
  const hx=Math.floor((this.mouse.x-this.gx)/cs),hy=Math.floor((this.mouse.y-this.gy)/cs);
  const hOk=this.mouse.in&&hx>=0&&hy>=0&&hx<this.cols&&hy<this.rows;
  if(hOk&&this.phase==='run'&&this.canPlace(hx,hy)&&this.queue[0]){const [x,y]=this.cellXY(hx,hy);
   g.globalAlpha=0.45;pipeDraw(g,x,y,this.queue[0]);g.globalAlpha=1;}
  if(hOk){const [x,y]=this.cellXY(hx,hy);g.strokeStyle='rgba(255,255,255,0.7)';g.strokeRect(x+0.5,y+0.5,cs-1,cs-1);}
  {const [x,y]=this.cellXY(this.cur.cx,this.cur.cy);
   if(this.blink(3)){g.fillStyle=C.amber;
    px(g,x+1,y+1,6,2,C.amber);px(g,x+1,y+1,2,6,C.amber);
    px(g,x+cs-7,y+1,6,2,C.amber);px(g,x+cs-3,y+1,2,6,C.amber);
    px(g,x+1,y+cs-3,6,2,C.amber);px(g,x+1,y+cs-7,2,6,C.amber);
    px(g,x+cs-7,y+cs-3,6,2,C.amber);px(g,x+cs-3,y+cs-7,2,6,C.amber);}}
  for(let i=0;i<5;i++)if(this.queue[i])pipeDraw(g,14+i*33,168,this.queue[i]);
  if(this.cdActive){const n=Math.ceil(this.cd);
   txt(g,this.T.oilin||'OIL IN',246,171,C.label,F1);
   txt(g,String(n),308,177,n<=5&&this.blink(3)?'#ff5040':C.led,F3,'right');}
  else{const on=this.blink(2);px(g,246,176,6,6,on?C.led:'#123a1a');
   txt(g,this.T.flow||'OIL FLOWING',256,177,on?C.led:'#1e5c2a',F1);}}
}
/* ============ FIREFIGHTING ============ */
class FireGame extends Base{
 constructor(cv,o){super(cv,o);const d=o.diff||'normal';const R=rng(Date.now()&0xfffff);this.R=R;
  this.heatR={easy:0.55,normal:0.75,hard:1.0}[d]||0.75;
  this.timeMax={easy:80,normal:65,hard:50}[d]||65;
  this.x=18;this.face=1;this.walk=0;this.heat=0;this.time=this.timeMax;this.sticks=3;this.stick=null;this.boomFx=null;this.pend=null;
  this.burn=true;this.craters=[];this.collapseT=0;this.smokeLeft=0;
  this.parts=[];this.smoke=[];this.stars=[];
  while(this.stars.length<26){const sx=(R()*320)|0,sy=24+((R()*66)|0);
   if(sx>256&&sy<40)continue;this.stars.push([sx,sy]);}
  this.fx=252;this.warned=false;
  this.buildBg();}
 buildBg(){const g=this.mkbg();const Rg=rng(0xCAFE);
  const sky=[['#04040e',40],['#0a0a1c',38],['#121026',34],['#1a1432',28],['#241a3a',16]];
  let y=0;for(let i=0;i<sky.length;i++){px(g,0,y,320,sky[i][1],sky[i][0]);
   if(i<sky.length-1)dith(g,0,y+sky[i][1]-2,320,2,sky[i][0],sky[i+1][0]);y+=sky[i][1];}
  g.fillStyle='#d8d8c8';g.beginPath();g.arc(272,22,8,0,7);g.fill();
  g.fillStyle='#0a0a1c';g.beginPath();g.arc(276,20,8,0,7);g.fill();
  px(g,0,152,320,4,'#0a0814');
  for(let i=0;i<12;i++)px(g,(Rg()*320)|0,150,3+((Rg()*4)|0),2,'#0a0814');
  px(g,0,156,320,44,'#3e2c14');
  for(let i=0;i<130;i++)px(g,(Rg()*320)|0,158+((Rg()*42)|0),Rg()<0.3?2:1,1,'#2e2008');
  for(let i=0;i<18;i++)px(g,(Rg()*320)|0,160+((Rg()*38)|0),2,1,'#55432a');
  // shed with lit window
  px(g,8,132,36,24,'#12101e');px(g,6,130,40,3,'#080610');px(g,7,128,38,2,'#12101e');
  px(g,30,140,8,8,'#f0b020');px(g,33,140,1,8,'#12101e');px(g,30,144,8,1,'#12101e');
  px(g,12,142,10,14,'#0a0816');px(g,20,148,1,2,'#3a3648');
  // TNT crate
  px(g,48,146,14,10,'#7a1e12');px(g,48,146,14,1,'#a43424');px(g,48,150,14,2,C.amber);px(g,48,155,14,1,'#3c0e06');
  // manifold at derrick base
  px(g,242,150,20,6,'#1c1c26');px(g,243,150,18,1,'#34343e');px(g,250,147,4,3,'#c02818');
  // console
  plate(g,0,0,320,20);
  txt(g,this.T.heat||'HEAT',6,3,C.cream,F1);
  txt(g,this.T.tnt||'TNT',120,3,C.cream,F1);
  txt(g,this.T.time||'TIME',314,3,C.cream,F1,'right');}
 onBegin(){this.au&&this.au.crackleStart();}
 quiet(){this.au&&this.au.crackleStop();}
 key(k){if(k==='Space'||k==='Enter')this.plant();}
 plant(){if(!this.active()||this.stick||this.boomFx||!this.burn||this.sticks<=0)return;
  this.sticks--;this.stick={x:this.x+8,fuse:2.6,beep:0};this.au&&this.au.clank();}
 fxTick(dt){
  if(this.burn){for(let i=0;i<6;i++)this.parts.push({x:this.fx-9+this.R()*18,y:148-this.R()*6,vx:(this.R()-0.5)*9,vy:-(22+this.R()*36),a:0,l:0.4+this.R()*0.5});
   if(this.R()<0.5)this.smoke.push({x:this.fx-8+this.R()*16,y:96+this.R()*10,vx:(this.R()-0.5)*6+3,vy:-(8+this.R()*8),a:0,l:1.6+this.R()*1.2});}
  else if(this.smokeLeft>0){this.smokeLeft-=dt;
   if(this.R()<0.6)this.smoke.push({x:this.fx-6+this.R()*12,y:146,vx:(this.R()-0.5)*6+2,vy:-(14+this.R()*10),a:0,l:1.8});}
  for(const p of this.parts){p.a+=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;}
  this.parts=this.parts.filter(p=>p.a<p.l);
  for(const p of this.smoke){p.a+=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;}
  this.smoke=this.smoke.filter(p=>p.a<p.l);
  if(this.boomFx){this.boomFx.t+=dt;if(this.boomFx.t>0.7)this.boomFx=null;}
  if(this.collapseT>0&&this.collapseT<1.4)this.collapseT+=dt;}
 idle(dt){this.fxTick(dt);}
 step(dt){this.fxTick(dt);
  if(this.burn&&this.collapseT===0){this.time-=dt;
   if(this.time<=0){this.collapseT=0.001;this.au&&this.au.boom();
    this.burn=false;this.smokeLeft=5;this.end('fail','late');}}
  let mdir=0;
  if(this.mouse.down&&this.mouse.in&&Math.abs(this.mouse.x-8-this.x)>5)mdir=Math.sign(this.mouse.x-8-this.x);
  const d=this.dir()||mdir;
  if(d){this.x=Math.max(8,Math.min(232,this.x+d*46*dt));this.face=d;this.walk+=dt;}
  const dist=Math.abs(this.fx-this.x);
  if(this.burn&&dist<95)this.heat+=dt*this.heatR*(95-dist)/95;else this.heat-=dt*0.28;
  this.heat=Math.max(0,Math.min(1,this.heat));
  if(this.heat>=1){this.end('fail','hot');return;}
  if(this.heat>0.75&&!this.warned){this.warned=true;this.au&&this.au.beep();}
  if(this.heat<0.6)this.warned=false;
  if(this.stick){const s=this.stick;s.fuse-=dt;s.beep-=dt;
   if(s.beep<=0){this.au&&this.au.beep();s.beep=Math.max(0.1,s.fuse*0.22);}
   if(s.fuse<=0){this.boomFx={x:s.x,t:0};this.au&&this.au.boom();
    const nearFire=Math.abs(s.x-this.fx)<46,nearTech=Math.abs(this.x-s.x)<62;
    if(nearTech)this.pend=['fail','singed'];
    else if(nearFire){this.burn=false;this.smokeLeft=6;this.pend=['win','capped'];}
    else{this.craters.push(s.x);if(this.sticks<=0)this.pend=['fail','nodyn'];}
    this.stick=null;}}
  if(this.pend&&!this.boomFx){const p=this.pend;this.pend=null;this.end(p[0],p[1]);}}
 draw(){const g=this.ctx;
  px(g,0,0,320,200,'#000000');
  let sx=0,sy=0;
  if(this.boomFx&&this.boomFx.t<0.4){sx=(this.R()-0.5)*5;sy=(this.R()-0.5)*4;}
  g.save();g.translate(sx|0,sy|0);
  g.drawImage(this.bg,0,0);
  for(const s of this.stars)if(((s[0]*7+s[1])%3)!==0||this.blink(2))px(g,s[0],s[1],1,1,'#8fa4d8');
  if(this.burn){g.globalAlpha=0.10+0.05*Math.abs(Math.sin(this.anim*13));g.fillStyle='#e06018';
   g.beginPath();g.arc(this.fx,148,64,0,7);g.fill();g.globalAlpha=0.05;g.beginPath();g.arc(this.fx,148,115,0,7);g.fill();g.globalAlpha=1;}
  for(const c of this.craters){g.fillStyle='#221405';g.beginPath();g.ellipse(c,157,12,4,0,0,7);g.fill();}
  // derrick
  g.save();
  if(this.collapseT>0){g.translate(this.fx,156);g.rotate(Math.min(1.1,this.collapseT*1.2));g.translate(-this.fx,-156);}
  g.strokeStyle='#181420';g.lineWidth=1;g.beginPath();
  g.moveTo(this.fx-12,156);g.lineTo(this.fx-1,114);g.moveTo(this.fx+12,156);g.lineTo(this.fx+1,114);
  g.moveTo(this.fx-9,146);g.lineTo(this.fx+9,146);g.moveTo(this.fx-6,134);g.lineTo(this.fx+6,134);g.moveTo(this.fx-4,124);g.lineTo(this.fx+4,124);
  g.moveTo(this.fx-9,146);g.lineTo(this.fx+6,134);g.moveTo(this.fx+9,146);g.lineTo(this.fx-6,134);g.stroke();
  px(g,this.fx-4,110,9,5,'#181420');
  px(g,this.fx-1,107,3,3,this.burn&&this.blink(2)?'#ff4030':'#5a1410');
  g.restore();
  px(g,this.fx-7,148,15,8,'#20201c');px(g,this.fx-4,146,9,2,'#2c2c28');
  // fire base glow
  if(this.burn){g.globalAlpha=0.5+0.2*Math.sin(this.anim*17);g.fillStyle='#f4c832';
   g.beginPath();g.ellipse(this.fx,151,11+Math.sin(this.anim*23)*2,4,0,0,7);g.fill();g.globalAlpha=1;}
  for(const p of this.smoke){const k=p.a/p.l;px(g,p.x,p.y,k<0.5?2:3,k<0.5?2:3,k<0.4?'#6a6a6a':'#4a4a4e');}
  for(const p of this.parts){const k=p.a/p.l;
   px(g,p.x,p.y,2,2,k<0.2?'#fff8e0':k<0.45?'#f4c832':k<0.7?'#e06018':'#a02414');}
  // dynamite
  if(this.stick){const s=this.stick;
   px(g,s.x-3,149,7,7,'#26241f');px(g,s.x-2,150,5,5,'#a02418');px(g,s.x-2,152,5,1,C.amber);
   if(this.blink(8))px(g,s.x+((this.R()*3)|0)-1,145+((this.R()*3)|0),1,1,'#ffffff');}
  // explosion
  if(this.boomFx){const b=this.boomFx,k=b.t/0.7;const r=k*80;
   g.globalAlpha=1-k;
   g.fillStyle='#a02414';g.beginPath();g.arc(b.x,152,r,0,7);g.fill();
   g.fillStyle='#e06018';g.beginPath();g.arc(b.x,152,r*0.7,0,7);g.fill();
   g.fillStyle='#f4c832';g.beginPath();g.arc(b.x,152,r*0.45,0,7);g.fill();
   g.fillStyle='#ffffff';g.beginPath();g.arc(b.x,152,r*0.2,0,7);g.fill();
   g.globalAlpha=(1-k)*0.8;g.strokeStyle='#f8e8b0';g.lineWidth=1;
   g.beginPath();g.arc(b.x,152,r*1.15,0,7);g.stroke();g.globalAlpha=1;}
  // technician
  {const x=this.x|0,f=((this.walk*7)|0)%2,fc=this.face;
   px(g,x-3,136,7,2,C.amber);px(g,x-2,133,5,3,C.amber);px(g,x-2,134,2,1,'#f8d878');
   px(g,x-2,138,5,4,'#e8b088');px(g,x+(fc>0?1:-2),139,1,1,'#181410');
   px(g,x-3,142,7,6,'#2444b8');px(g,x-3,145,7,1,'#16265c');
   px(g,x+(fc>0?4:-5),143,2,4,'#2444b8');
   px(g,x-3+(f?1:0),148,3,6,'#182a6a');px(g,x+1-(f?1:0),148,3,6,'#182a6a');
   px(g,x-3+(f?1:0),154,3,2,'#0c0a08');px(g,x+1-(f?1:0),154,3,2,'#0c0a08');
   if(this.sticks>0&&!this.stick){const bx=x+(fc>0?6:-11);
    px(g,bx,146,5,7,'#a02418');px(g,bx,149,5,1,C.amber);px(g,bx,146,5,1,'#c8402c');}}
  // HUD dynamics (inside shake, over bg console)
  ledSeg(g,6,11,12,this.heat,this.heat>0.75&&this.blink(6));
  for(let i=0;i<this.sticks;i++){px(g,120+i*9,10,6,9,'#c02818');px(g,120+i*9,13,6,1,C.amber);px(g,120+i*9,10,6,1,'#e05038');}
  txt(g,String(Math.max(0,Math.ceil(this.time))),314,10,this.time<12&&this.blink(4)?'#ff5838':'#ffffff',F2,'right');
  g.restore();}
}
/* ============ MENU PIXEL ART (banner + icons) ============ */
function banner(g){
 const bands=[['#140a30',9],['#301048',8],['#58185c',8],['#8a2258',8],['#b83048',8],['#d84c30',7],['#ee7028',4],['#f89838',2]];
 let y=0;for(let i=0;i<bands.length;i++){px(g,0,y,320,bands[i][1],bands[i][0]);
  if(i<bands.length-1)dith(g,0,y+bands[i][1]-1,320,2,bands[i][0],bands[i+1][0]);y+=bands[i][1];}
 g.fillStyle='#f8d878';g.beginPath();g.arc(160,54,24,Math.PI,0);g.fill();
 g.fillStyle='#f8ecb0';g.beginPath();g.arc(160,54,17,Math.PI,0);g.fill();
 px(g,130,36,60,1,'#b83048');px(g,128,41,66,1,'#d84c30');px(g,126,46,70,2,'#ee7028');px(g,124,51,74,2,'#f89838');
 const s='#0a0512';
 px(g,0,54,320,20,s);
 derrickSil(g,36,54,26,s);derrickSil(g,196,54,30,s);derrickSil(g,290,54,18,s);
 pumpjackSil(g,86,54,s);pumpjackSil(g,246,54,s);
 px(g,120,44,16,10,s);px(g,121,42,14,2,s);px(g,138,48,10,6,s);
 const b='#1a0e2e';
 px(g,64,16,2,1,b);px(g,67,15,2,1,b);px(g,66,16,1,1,b);
 px(g,80,22,2,1,b);px(g,83,21,2,1,b);px(g,82,22,1,1,b);
 px(g,232,12,2,1,b);px(g,235,11,2,1,b);px(g,234,12,1,1,b);
 for(let i=0;i<26;i++)px(g,(i*37+11)%320,55+((i*13)%3),1,1,'#1c1030');}
const icons={
 drill(g){
  px(g,0,15,20,5,'#a06838');for(let i=0;i<10;i++)px(g,(i*7)%20,16+((i*3)%4),1,1,'#7c5028');
  px(g,5,18,10,2,'#0c0906');
  g.strokeStyle='#10101c';g.lineWidth=1;g.beginPath();
  g.moveTo(4,15);g.lineTo(9.5,2);g.moveTo(15,15);g.lineTo(10.5,2);
  g.moveTo(6,11);g.lineTo(14,11);g.moveTo(7,7);g.lineTo(13,7);g.stroke();
  px(g,8,1,4,2,'#10101c');
  px(g,9,11,2,7,'#9a9aa4');px(g,9,11,1,7,'#d8d8e2');},
 pipe(g){
  horizRun(g,0,6,14);vertRun(g,6,6,14);
  px(g,5,5,10,10,TB.ink);px(g,6,6,8,8,TB.mid);px(g,6,6,8,1,TB.li);px(g,6,6,1,8,TB.li);
  px(g,0,5,2,12,TB.fl);px(g,5,18,12,2,TB.fl);
  px(g,8,8,4,4,'#0c0906');},
 fire(g){
  const r='#c02818',o='#e86018',yl='#f0c838',w='#ffffff';
  px(g,9,1,2,2,r);px(g,8,3,3,2,r);px(g,6,5,7,2,r);
  px(g,5,7,10,4,r);px(g,4,11,12,5,r);px(g,5,16,10,2,r);px(g,7,18,6,1,r);
  px(g,7,8,6,3,o);px(g,6,11,8,4,o);px(g,7,15,6,2,o);
  px(g,8,10,4,3,yl);px(g,7,13,6,3,yl);
  px(g,9,13,2,3,w);}};
window.OilGames={DrillGame,PipeGame,FireGame,icons,banner};
})();
