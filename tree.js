// The logo, doing what the name means: sap rises, fruit swells, fruit drops, more grows.
{
const cv=document.getElementById('tree'),c=cv.getContext('2d'),calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const plant=new Image(),fruit=new Image();plant.src='plant.webp';fruit.src='fruit.png';
// where the two fruits hang, as a share of the plant's width (measured from the logo)
const HANG=[{x:.6066,y:-.1217,r:.0924},{x:.3435,y:.0718,r:.0768}];
let W=0,H=0,dpr=1,t=0,age=0,pulse=-1,next=0,wait=.7,shake=0,drops=[],made=0,mx=-1e4,my=0,pmx=0;
const grow=[1,1],swell=[0,0];
function size(){dpr=Math.min(devicePixelRatio||1,2);W=cv.clientWidth;H=cv.clientHeight;cv.width=W*dpr;cv.height=H*dpr}
addEventListener('resize',size);size();
const box=tall=>{const w=tall?Math.min(W*.74,H*.36):Math.min(H*.56,W*.4),base=tall?H*.565:H*.885;return{w,h:w*1.1444,base,x:tall?W*.5:W*.71,tall}};
const ground=(b,x)=>{const d=Math.abs(x-b.x)/b.w;return b.base-Math.max(0,1-d/.5)*b.w*.1};
function dollar(x,y,r,rot,a){c.save();c.translate(x,y);c.rotate(rot);c.drawImage(fruit,-r,-r,r*2,r*2);if(a>.02){c.globalAlpha=a;c.font=`800 ${r*1.25}px Archivo,sans-serif`;c.textAlign='center';c.textBaseline='middle';c.fillStyle='#ffe9b0';c.fillText('$',0,r*.13);c.fillStyle='#8a4a05';c.fillText('$',0,r*.08)}c.restore()}
const sway=(b,u)=>(Math.sin(t*1.15)*.011+Math.sin(t*.63+1)*.007+Math.sin(t*34)*shake*.03)*b.w*u*u;
function drop(b,k,kick=0){const f=HANG[k],u=1-f.y/1.1444;drops.push({x:b.x+(f.x-.5)*b.w+sway(b,u),y:b.base-b.h+f.y*b.w,r:f.r*b.w*1.12,vx:(Math.random()-.5)*b.w*.5+kick,vy:-b.w*.25,a:0,s:1,age:0});grow[k]=0;swell[k]=0;made++;if(drops.length>(b.tall?13:40))drops.find(d=>!d.dying).dying=true}
function step(X,dt,tall){
  if(X<5.45){if(age){age=0;drops=[];pulse=-1;wait=.7;grow[0]=grow[1]=1;swell[0]=swell[1]=0;made=0}c.clearRect(0,0,cv.width,cv.height);return}
  if(cv.clientWidth!==W||cv.clientHeight!==H)size();
  if(!calm)t+=dt;const b=box(tall),g=b.w*4.6;
  if(X>5.62)age+=calm?9:dt;shake*=Math.exp(-dt*4);
  // spring up out of the soil
  const q=Math.max(0,age-.1),up=age>4?1:1-Math.exp(-q*4.2)*Math.cos(q*8.5),gl=Math.min(1,age/.6),ge=1-Math.pow(1-gl,3);
  if(!calm&&age>1.6){
    if(pulse<0){wait-=dt;if(wait<=0){pulse=0;wait=made<6?.12:made<16?.35:.9}}
    else{pulse+=dt*(made<6?1.75:1.3);const k=next%2;if(pulse>.8)swell[k]=Math.min(1,swell[k]+dt*4.5);if(pulse>1.25){drop(b,k);next++;pulse=-1}}
    for(const k of[0,1])if(grow[k]<1)grow[k]=Math.min(1,grow[k]+dt*2.4);
  }
  // physics
  const n=3,h=dt/n;for(let s=0;s<n;s++){
    for(const d of drops){d.vy+=g*h;d.x+=d.vx*h;d.y+=d.vy*h;d.age+=h;
      const gy=ground(b,d.x),sl=(ground(b,d.x+2)-ground(b,d.x-2))/4;if(d.y+d.r>gy){d.y=gy-d.r;const L=Math.hypot(1,sl),nx=sl/L,ny=-1/L,vn=d.vx*nx+d.vy*ny;if(vn<0){const e=Math.abs(vn)>b.w*.5?1.42:1;d.vx-=vn*nx*e;d.vy-=vn*ny*e}d.vx*=1-h*1.1}
      if(d.x<d.r){d.x=d.r;d.vx=Math.abs(d.vx)*.5}if(d.x>W-d.r){d.x=W-d.r;d.vx=-Math.abs(d.vx)*.5}
      const mdx=d.x-mx,mdy=d.y-my,md=Math.hypot(mdx,mdy);if(md<d.r*1.3&&md>0){d.vx+=(mdx/md)*b.w*6*h+pmx*30*h;d.vy-=b.w*5*h}
      d.a+=d.vx/d.r*h;if(d.dying)d.s=Math.max(0,d.s-h*3)}
    for(let i=0;i<drops.length;i++)for(let j=i+1;j<drops.length;j++){const a=drops[i],e=drops[j],dx=e.x-a.x,dy=e.y-a.y,m=a.r+e.r,q2=dx*dx+dy*dy;if(q2<m*m&&q2>0){const l=Math.sqrt(q2),nx=dx/l,ny=dy/l,o=(m-l)/2;a.x-=nx*o;a.y-=ny*o;e.x+=nx*o;e.y+=ny*o;const v=(e.vx-a.vx)*nx+(e.vy-a.vy)*ny;if(v<0){const im=v*.62;a.vx+=im*nx;a.vy+=im*ny;e.vx-=im*nx;e.vy-=im*ny}}}}
  drops=drops.filter(d=>d.s>0);pmx*=.8;
  // draw
  c.setTransform(dpr,0,0,dpr,0,0);c.clearRect(0,0,W,H);
  c.fillStyle='#1d2430';const gw=W*ge;c.fillRect(b.x-gw*(b.x/W),b.base-1,gw,b.tall?9:H-b.base+2);
  if(plant.complete&&plant.naturalWidth){const R=plant.naturalHeight,st=5,sy=Math.max(.001,up)*b.h/R,sx=(.55+.45*Math.min(1.15,up))*b.w/plant.naturalWidth,u0=pulse<0?-1:pulse/.85;
    for(let y=0;y<R;y+=st){const u=1-y/R,bu=u0<0?0:Math.exp(-Math.pow((u-u0)/.06,2))*(u<.12?.03*(1-u/.12):.045*Math.min(1,Math.max(0,(u-.48)/.16))),w=plant.naturalWidth*sx*(1+bu),ax=u<.12?.5:.53,x=b.x+(ax-.5)*b.w-w*ax+sway(b,u);c.drawImage(plant,0,y,plant.naturalWidth,Math.min(st+1,R-y),x,b.base-(R-y)*sy,w,Math.min(st+1,R-y)*sy+.6);
      if(u>.1&&u<.5&&u0>0){const g=Math.exp(-Math.pow((u-u0)/.055,2))*Math.min(1,(.5-u)/.08)*Math.min(1,(u-.1)/.05);if(g>.02){const nw=plant.naturalWidth,s0=nw*.486,sw=nw*.064,dw=sw*sx*(1+g*.75);c.drawImage(plant,s0,y,sw,Math.min(st+1,R-y),x+(s0+sw/2)*sx-dw/2,b.base-(R-y)*sy,dw,Math.min(st+1,R-y)*sy+.6)}}}}
  if(fruit.complete&&fruit.naturalWidth){HANG.forEach((f,k)=>{const on=Math.min(1,Math.max(0,(age-.7-k*.15)*3)),gr=grow[k],e=gr<1?1-Math.pow(1-gr,3)*Math.cos(gr*7):1,r=f.r*b.w*on*Math.max(0,e)*(1+swell[k]*.26),u=1-f.y/1.1444;if(r>.5)dollar(b.x+(f.x-.5)*b.w+sway(b,u),b.base-b.h*Math.min(1.1,up)+f.y*b.w,r,swell[k]*Math.sin(t*40)*.06,swell[k])});
    for(const d of drops)dollar(d.x,d.y,d.r*d.s,d.a,1)}
}
const sec=cv.closest('.sc');
sec.addEventListener('pointermove',e=>{if(e.pointerType!=='mouse')return;const r=cv.getBoundingClientRect();pmx=e.clientX-r.left-mx;if(Math.abs(pmx)>200)pmx=0;mx=e.clientX-r.left;my=e.clientY-r.top});sec.addEventListener('pointerleave',()=>mx=-1e4);
sec.addEventListener('click',e=>{if(e.target.closest('a')||calm||age<1.6)return;const b=box(innerWidth/innerHeight<.95),r=cv.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top;if(Math.abs(x-b.x)<b.w*.55&&y<b.base+10){shake=1;[0,1].forEach(k=>{if(grow[k]>.5)drop(b,k,(k?-1:1)*b.w*.5)})}});
if(window.FX)FX.tick.push(step);
else{let l=performance.now();const f=n=>{requestAnimationFrame(f);const r=sec.getBoundingClientRect();if(r.bottom>0&&r.top<innerHeight){step(6,Math.min(.05,(n-l)/1000),innerWidth/innerHeight<.95)}l=n};requestAnimationFrame(f)}
}
