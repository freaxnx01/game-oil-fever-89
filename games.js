// games.js — the three action-sequence games, drawn at 320x200 (registers window.OilGames)
(function(){
"use strict";
function rng(seed){let a=seed>>>0;return function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}
const F1='7px "Silkscreen",monospace',F2='9px "Silkscreen",monospace',FB='bold 8px "Silkscreen",monospace';
const C={oil:'#0c0906',ink:'#100c08',cream:'#e8e0cc',label:'#c8c8d2',led:'#38e858',amber:'#f0b020',red:'#e03828'};
const LCOLS=[['#c08850','#a87038'],['#a87038','#8a5828'],['#8a5828','#6e4a26'],['#6e4a26','#5a4c34'],['#5a4c34','#464032'],['#464032','#36322a']];
function px(g,x,y,w,h,c){g.fillStyle=c;g.fillRect(x|0,y|0,w,h);}
function dith(g,x,y,w,h,cA,cB){px(g,x,y,w,h,cA);g.fillStyle=cB;for(let j=0;j<h;j++)for(let i=(j%2);i<w;i+=2)g.fillRect((x+i)|0,(y+j)|0,1,1);}
function bevel(g,x,y,w,h,face,hi,lo){px(g,x,y,w,h,lo);px(g,x,y,w-1,h-1,hi);px(g,x+1,y+1,w-2,h-2,face);}
function inset(g,x,y,w,h,face,hi,lo){px(g,x,y,w,h,hi);px(g,x,y,w-1,h-1,lo);px(g,x+1,y+1,w-2,h-2,face);}
function txt(g,s,x,y,c,f,al){g.font=f||F2;g.fillStyle=c;g.textAlign=al||'left';g.textBaseline='top';g.fillText(s,x|0,y|0);}
function ledSeg(g,x,y,n,v,bl){for(let i=0;i<n;i++){const on=v>(i+0.5)/n;let c='#141c16';
 if(on)c=i<n*0.55?C.led:i<n*0.8?C.amber:(bl?'#ff7050':C.red);
 px(g,x+i*7,y,5,6,c);if(on)px(g,x+i*7,y,5,1,'rgba(255,255,255,0.3)');}}
function derrickSil(g,x,base,h,c){g.strokeStyle=c;g.lineWidth=1;g.beginPath();
 const w=Math.max(4,h*0.32);g.moveTo(x-w,base);g.lineTo(x,base-h);g.lineTo(x+w,base);
 for(let i=1;i<5;i++){const t=i/5,yy=base-h*t,ww=w*(1-t)+1;g.moveTo(x-ww,yy);g.lineTo(x+ww,yy);}g.stroke();
 px(g,x-2,base-h-4,5,5,c);}
function pumpjackSil(g,x,base,c){px(g,x-7,base-4,14,4,c);px(g,x-1,base-10,3,7,c);px(g,x-9,base-12,18,3,c);px(g,x-11,base-13,4,6,c);}
// pipe tube painters (menu icon)
const TB={hi:'#d6d6e0',li:'#b2b2bc',mid:'#8a8a94',lo:'#565660',ink:'#1c1c24',fl:'#3e3e48'};
function vertRun(g,x,y,h){px(g,x,y,10,h,TB.ink);px(g,x+1,y,1,h,TB.hi);px(g,x+2,y,2,h,TB.li);px(g,x+4,y,3,h,TB.mid);px(g,x+7,y,2,h,TB.lo);}
function horizRun(g,x,y,w){px(g,x,y,w,10,TB.ink);px(g,x,y+1,w,1,TB.hi);px(g,x,y+2,w,2,TB.li);px(g,x,y+4,w,3,TB.mid);px(g,x,y+7,w,2,TB.lo);}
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
function gaugeFrame(g,x,y,l,bar){rr(g,x,y,101,28,6,'#50507c');rr(g,x,y,100,27,6,'#f4f4ff');rr(g,x+2,y+2,97,24,5,'#7c7cac');rr(g,x+3,y+3,95,22,4,'#9c9ccc');
 txt(g,l,x+51,y+3,'#50507c',FB,'center');txt(g,l,x+50,y+2,'#fff',FB,'center');if(bar)px(g,x+10,y+15,80,7,'#000');}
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
  gaugeFrame(g,5,139,this.T.deviation||'DEVIATION',true);gaugeFrame(g,5,168,this.T.pressure||'PRESSURE',true);
  gaugeFrame(g,118,139,this.T.status||'STATUS');gaugeFrame(g,118,168,this.T.firmness||'FIRMNESS',true);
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
  const stcol=st==='critical'?(this.blink(6)?'#fff':'#c01818'):st==='warning'?'#ffd848':'#fff';
  txt(g,stxt,118+50,139+13,stcol,FB,'center');
  const cx=273+Math.max(-1,Math.min(1,s.x))*34,cy=40+Math.max(-1,Math.min(1,s.y))*32;
  rr(g,cx-3,cy-3,7,7,3,'#ff6420');px(g,cx-1,cy-1,3,3,'#ffd070');
  for(const[a,c,w,h]of[[-6,0,3,1],[4,0,3,1],[0,-6,1,3],[0,4,1,3]])px(g,cx+a,cy+c,w,h,'#fff');
  const srcY=Math.round(s.depth*this.earthScale)-54,sky=Math.max(0,-srcY);
  px(g,231,96,84,99,'#000');
  g.drawImage(this.earth,0,srcY+sky,84,99-sky,231,96+sky,84,99-sky);
  for(let y=sky;y<54;y++){const w=8+(((srcY+y)*7919)%5+5)%5*0.6;px(g,273-w,96+y,w*2,1,'#000');}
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
// [ink, highlight, light, mid, shade]
const ORANGE=['#6a2404','#ffd89c','#fcaa48','#e07c1c','#a84c0c'],PINK=['#5c2038','#fff0f8','#f4b8d0','#d088a8','#90506c'];
function pipeV(g,x,y,h,P){px(g,x+4,y,9,h,P[0]);px(g,x+5,y,1,h,P[2]);px(g,x+6,y,2,h,P[1]);px(g,x+8,y,2,h,P[2]);px(g,x+10,y,1,h,P[3]);px(g,x+11,y,1,h,P[4]);}
function pipeH(g,x,y,w,P){px(g,x,y+4,w,9,P[0]);px(g,x,y+5,w,1,P[2]);px(g,x,y+6,w,2,P[1]);px(g,x,y+8,w,2,P[2]);px(g,x,y+10,w,1,P[3]);px(g,x,y+11,w,1,P[4]);}
function flangeV(g,x,y,P){px(g,x+3,y,11,3,P[0]);px(g,x+4,y,9,2,P[2]);px(g,x+5,y,3,2,P[1]);px(g,x+11,y,2,2,P[4]);}
function flangeH(g,x,y,P){px(g,x,y+3,3,11,P[0]);px(g,x,y+4,2,9,P[2]);px(g,x,y+5,2,3,P[1]);px(g,x,y+11,2,2,P[4]);}
function pipeBend(g,x,y,t,P){const ox=t.includes('E')?16:0,oy=t.includes('S')?16:0;
 for(let j=0;j<16;j++)for(let i=0;i<16;i++){const r=Math.hypot(i+0.5-ox,j+0.5-oy);if(r<3.4||r>12.6)continue;
  const k=(12.6-r)/9.2,q=(oy?k:1-k)*0.6+(ox?k:1-k)*0.4;
  px(g,x+i,y+j,1,1,r<4.4||r>11.6?P[0]:q<0.3?P[2]:q<0.48?P[1]:q<0.64?P[2]:q<0.8?P[3]:P[4]);}
 flangeV(g,x,t.includes('N')?y:y+13,P);flangeH(g,t.includes('W')?x:x+13,y,P);}
function piece(g,x,y,t,P){if(t==='V'){pipeV(g,x,y,16,P);flangeV(g,x,y,P);}else if(t==='H'){pipeH(g,x,y,16,P);flangeH(g,x,y,P);}else pipeBend(g,x,y,t,P);}
function metal(g,x,y,w,h,f){px(g,x,y,w,h,'#584850');px(g,x,y,w-1,h-1,'#fff4fa');px(g,x+2,y+2,w-3,h-3,'#988088');px(g,x+2,y+2,w-4,h-4,f||'#d8c8d0');}
// Open pipe in perspective. oil 0..1: how far the oil has run out of it.
function pipeArt(g,x,y,w,h,P,oil,seed){const R=rng(seed||5),k=h/54,mx=x+w*0.26,my=y+h*0.67;
 g.save();g.beginPath();g.rect(x,y,w,h);g.clip();
 px(g,x,y,w,h,'#d88c10');for(let i=0;i<w*h/14;i++)px(g,x+R()*w,y+R()*h,1+R()*3|0,1,R()<0.5?'#f0ac28':'#b86c08');
 const n=Math.ceil(w*0.9);
 for(let i=0;i<=n;i++){const t=i/n,cx=x+w-(x+w-mx)*t,cy=y+h*0.2+(my-y-h*0.2)*t,r=(3+t*14)*k;
  const joint=i%Math.round(n/3)===Math.round(n/6);
  for(let a=0;a<r*2;a++){const q=a/(r*2);
   px(g,cx-(q-0.5)*5*k,cy-r+a,2,1,joint?(q<0.5?P[1]:P[4]):q<0.12?P[2]:q<0.3?P[1]:q<0.5?P[2]:q<0.75?P[3]:q<0.93?P[4]:P[0]);}}
 const rx=12*k,ry=17*k;
 for(let j=-ry;j<=ry;j++){const v=rx*Math.sqrt(Math.max(0,1-(j/ry)**2));px(g,mx-v,my+j,v*2,1,P[0]);}
 for(let j=-ry+2;j<=ry-2;j++){const v=(rx-2)*Math.sqrt(Math.max(0,1-(j/(ry-2))**2));px(g,mx-v,my+j,v*2,1,j<ry*0.2?'#38180c':'#141014');}
 if(oil>0){const len=(y+h-my)*Math.min(1,oil*1.4),spread=w*0.5*Math.max(0,oil-0.4);
  for(let j=0;j<len;j++){const f=j/(y+h-my);px(g,mx-rx*0.8-f*rx-spread*f,my+ry*0.25+j,rx*1.6+f*rx*0.8+spread*1.6*f,1,'#141014');}
  for(let i=0;i<16;i++){const j=R()*len;px(g,mx-rx*0.7+R()*rx*1.3-j*0.2,my+ry*0.25+j,4,1,'#484c60');}}
 g.restore();}
// palette: piece, x, y, w, h
const PAL=[['V',243,108,26,26],['H',270,108,26,26],['SE',243,136,26,27],['SW',270,136,26,27],['NE',243,164,26,27],['NW',270,164,26,27]];
const cellX=i=>4+i*16,cellY=j=>2+j*16;
class PipeGame extends Base{
 constructor(cv,o){super(cv,o);this.s=OilLogic.newPipe(o.diff||'normal',rng(Date.now()&0xfffff));this.oil=0;this.no=0;this.sprites={};this.buildBg();}
 sprite(t,pink){const k=t+(pink?'p':'o');let c=this.sprites[k];
  if(!c){c=this.sprites[k]=document.createElement('canvas');c.width=c.height=16;piece(c.getContext('2d'),0,0,t,pink?PINK:ORANGE);}return c;}
 lake(g,o,seed){const R=rng(seed),cx=cellX(o.x)+o.w*8,cy=cellY(o.y)+o.h*8,rx=o.w*8-2,ry=o.h*8-2;
  for(let y=-ry;y<=ry;y++){const w=Math.min(rx,rx*Math.sqrt(1-(y/(ry+0.5))**2)*(0.8+0.3*Math.sin(y*0.55+seed)+R()*0.12));
   px(g,cx-w-1,cy+y,1,1,'#8a5406');px(g,cx-w,cy+y,w*2,1,'#1c2ce0');if(R()<0.6)px(g,cx-w+R()*w*1.3,cy+y,Math.min(4,w),1,'#4868ff');}
  for(let i=0;i<6+o.w*7;i++){const a=R()*6.28,x=cx+Math.cos(a)*rx,y=cy+Math.sin(a)*ry;
   px(g,x,y-2,1,4,'#0c5c10');px(g,x-2,y-2,2,1,'#20a020');px(g,x+1,y-3,2,1,'#34c42c');px(g,x-1,y,3,1,'#108018');}}
 derrick(g,o,seed){const R=rng(seed),x=cellX(o.x)+8,y=cellY(o.y)+9;
  for(let i=0;i<46;i++)px(g,x-6+R()*12,y+R()*6,1,1,R()<0.5?'#7c4808':'#5c3404');
  for(let i=0;i<13;i++){const w=1+i*0.36;px(g,x-w,y-8+i,1,1,'#403030');px(g,x+w,y-8+i,1,1,'#403030');if(i%4===3)px(g,x-w,y-8+i,w*2,1,'#6c5450');}
  px(g,x-1,y-9,3,2,'#e8e0e8');}
 pyramid(g,o){const x=cellX(o.x)+8,y=cellY(o.y)+3;for(let j=0;j<11;j++){const w=j*0.68+0.6;px(g,x-w,y+j,Math.ceil(w),1,'#fcc850');px(g,x,y+j,Math.ceil(w),1,'#7c4808');}
  px(g,x-7,y+11,15,1,'#a86008');}
 port(g,c,P,lit){const x=cellX(c[0]),y=cellY(c[1]);px(g,x+1,y+2,14,13,'#403038');px(g,x+1,y+2,13,12,'#e8dce4');px(g,x+3,y+4,10,9,'#a898a4');
  px(g,x+5,y+4,6,9,P[2]);px(g,x+5,y+4,2,9,P[1]);px(g,x+10,y+4,1,9,P[4]);px(g,x+4,y+7,8,3,lit?'#fff':P[0]);}
 buildBg(){const g=this.mkbg(),R=rng(21),s=this.s;
  px(g,0,0,320,200,'#887078');metal(g,0,0,232,200);px(g,3,3,225,193,'#e8a014');
  for(let y=3;y<196;y++)for(let x=3;x<228;x++){
   const v=Math.sin((x*0.55+y*1.25)*0.17+Math.sin(x*0.06+y*0.021)*2.6)+Math.sin((x-y*2.1)*0.09)*0.55+(R()-0.5)*2.1;
   if(v>1.45)px(g,x,y,1,1,'#fcc83c');else if(v<-1.9)px(g,x,y,1,1,'#b86c08');else if(v<-1.05)px(g,x,y,1,1,'#d48c10');}
  s.obstacles.forEach((o,i)=>this[o.kind](g,o,3+i*5));
  this.port(g,s.me.start,ORANGE,true);this.port(g,s.me.goal,ORANGE);this.port(g,s.cpu.start,PINK,true);this.port(g,s.cpu.goal,PINK);
  metal(g,234,0,86,200,'#b8a4ac');
  metal(g,239,5,76,63);pipeArt(g,243,9,67,54,ORANGE,0,9);
  const t=this.T.pipeline||'PIPELINE';txt(g,t,277,10,'#6a2404',FB,'center');txt(g,t,276,9,'#fff',FB,'center');
  metal(g,239,71,76,30,'#e4d8de');metal(g,239,104,76,91,'#a8949c');
  for(const[,x,y,w,h]of PAL){px(g,x,y,w,h,'#706068');px(g,x+1,y+1,w-1,h-1,'#f4e8f0');px(g,x+1,y+1,w-2,h-2,'#c0b0b8');
   for(let j=0;j<h-3;j++)for(let i=0;i<w-3;i++)if((i+j)%8<4)px(g,x+2+i,y+2+j,1,1,'#968690');}
  for(const y of[108,136,164]){px(g,299,y,13,27,'#584850');px(g,300,y+1,12,26,'#f0e4ec');px(g,303,y+4,6,20,'#401008');}}
 // the palette picture of a piece; the four bends together form a ring
 palPiece(g,t){const P=ORANGE;
  if(t==='V'){pipeV(g,248,109,24,P);flangeV(g,248,109,P);flangeV(g,248,130,P);}
  else if(t==='H'){pipeH(g,271,112,24,P);flangeH(g,271,112,P);flangeH(g,292,112,P);}
  else{const e=t[1]==='E',up=t[0]==='S',x=e?252:271,y=up?145:167;
   g.drawImage(this.sprite(t),x,y);pipeV(g,x,up?161:164,3,P);if(e)pipeH(g,268,y,1,P);else pipeH(g,269,y,2,P);}}
 did(ok){if(ok)this.au&&this.au.clank();else if(this.s.wait<=0){this.no=0.3;this.au&&this.au.blip();}}
 key(k){const d={ArrowUp:0,KeyW:0,ArrowRight:1,KeyD:1,ArrowDown:2,KeyS:2,ArrowLeft:3,KeyA:3}[k];
  if(d!==undefined)this.did(OilLogic.layTowards(this.s,d));
  else if(k==='Backspace')this.did(OilLogic.undo(this.s));
  else if(/^(Digit|Numpad)[1-6]$/.test(k))this.did(OilLogic.lay(this.s,PAL[+k.slice(-1)-1][0]));}
 palAt(mx,my){return PAL.find(p=>mx>=p[1]&&my>=p[2]&&mx<p[1]+p[3]&&my<p[2]+p[4]);}
 click(mx,my){const p=this.palAt(mx,my);
  if(p){this.did(OilLogic.lay(this.s,p[0]));return;}
  const c=this.s.me.cells[this.s.me.cells.length-1];
  if(c&&Math.floor((mx-4)/16)===c.x&&Math.floor((my-2)/16)===c.y)this.did(OilLogic.undo(this.s));}
 step(dt){const s=this.s;this.no=Math.max(0,this.no-dt);
  if(s.result){this.oil+=dt;if(this.oil>=1.6)this.end(s.result==='delivered'?'win':'fail',s.result);return;}
  const n=s.cpu.cells.length;OilLogic.stepPipe(s,dt);
  if(s.cpu.cells.length>n)this.au&&this.au.tick();
  if(s.result&&this.au)s.result==='blocked'?this.au.spill():this.au.gush();}
 idle(dt){if(this.s.result)this.oil+=dt;}
 draw(){const g=this.ctx,s=this.s,run=this.phase==='run'&&!s.result;
  if(s.result&&this.oil===0)this.oil=0.001;
  g.drawImage(this.bg,0,0);
  for(const c of s.cpu.cells)g.drawImage(this.sprite(c.type,true),cellX(c.x),cellY(c.y));
  for(const c of s.me.cells)g.drawImage(this.sprite(c.type),cellX(c.x),cellY(c.y));
  const over=run&&this.mouse.in?this.palAt(this.mouse.x,this.mouse.y):null,plan=over&&OilLogic.fits(s,over[0]);
  if(!s.result){const n=plan||OilLogic.nextCell(s),x=cellX(n.x),y=cellY(n.y);
   if(plan){g.globalAlpha=0.55;g.drawImage(this.sprite(over[0]),x,y);g.globalAlpha=1;}
   g.lineWidth=1;g.strokeStyle=this.no>0?'#ff4030':this.blink(3)?'#fff':'#fff0c0';g.strokeRect(x+0.5,y+0.5,15,15);}
  for(const p of PAL){const fit=OilLogic.fits(s,p[0]);if(!fit)g.globalAlpha=0.35;this.palPiece(g,p[0]);g.globalAlpha=1;
   if(p===over){g.lineWidth=1;g.strokeStyle=fit?'#28e048':'#ff4030';g.strokeRect(p[1]+0.5,p[2]+0.5,p[3]-1,p[4]-1);}}
  const lit=this.no>0?(this.blink(12)?3:0):3-Math.ceil(3*Math.min(1,s.wait/OilLogic.LAY));
  [164,136,108].forEach((y,i)=>{if(i<lit){px(g,304,y+5,4,18,'#d83018');px(g,304,y+5,1,18,'#ff8060');}});
  const msg=s.result==='blocked'?(this.T.blocked||'CUT OFF!'):s.cpuStuck?(this.T.cutoff||'RIVALS|CUT OFF!'):(this.T.build||'BUILD!');
  const L=msg.split('|');L.forEach((m,i)=>txt(g,m,277,82-(L.length-1)*5+i*10,s.cpuStuck&&s.result!=='blocked'?'#107820':'#c04010',FB,'center'));
  if(s.result&&s.result!=='blocked'){const t=Math.min(1,this.oil/0.3),x=320-130*(1-(1-t)**2);
   metal(g,x,6,108,86);pipeArt(g,(x|0)+4,10,99,77,s.result==='delivered'?ORANGE:PINK,Math.min(1,this.oil/1.6),9);}}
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
  bevel(g,0,0,320,20,'#9c9ccc','#f4f4ff','#50507c');
  txt(g,this.T.heat||'HEAT',6,3,'#20204c',F1);
  txt(g,this.T.tnt||'TNT',120,3,'#20204c',F1);
  txt(g,this.T.time||'TIME',314,3,'#20204c',F1,'right');}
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
  txt(g,String(Math.max(0,Math.ceil(this.time))),314,10,this.time<12&&this.blink(4)?'#b01010':'#20204c',F2,'right');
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
