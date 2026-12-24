// What sits under the screen: records stream in from the sources, get checked at the gate,
// land in one data model, and drive everything people see. Tap a part to read what it does.
{
const root=document.getElementById('stack');
if(root){
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const N=[
 ['Field forms',0,0,'Phones in the field. Short forms, required fields, lists instead of free typing.'],
 ['Spreadsheets',0,1,'The files people already keep. Imported on a schedule, mapped column by column.'],
 ['Project software',0,2,'Exports and APIs from the systems you already run, loaded on a timer without anyone touching them.'],
 ['Calendars and email',0,3,'Two-way sync. An edit on one calendar finds its twin on the other and corrects it.'],
 ['Validation',1,1.5,'Types, ranges, duplicates, missing IDs. A bad record stops here with a reason, before it reaches a report.'],
 ['One data model',2,1.5,'Linked tables with real IDs. Each fact is stored once and everything else points to it.'],
 ['Dashboards',3,0,'Live numbers for the owner, finance and the field. Each person sees the view they need.'],
 ['Automation',3,1,'Triggers, approvals, alerts, invites, document generation. It runs whether or not anyone is at a desk.'],
 ['Custom apps',3,2,'Web apps and phone screens on top of the same data, in your own accounts.'],
 ['Backup and rollback',3,3,'Every release is tested on a copy, and there\'s a written way back.']];
root.innerHTML='<canvas aria-hidden="true"></canvas>'+N.map((n,i)=>`<button type="button" class="nd c${n[1]}${i===4||i===5?' core':''}" data-i="${i}">${n[0]}</button>`).join('')+'<p class="sct" aria-hidden="true"><span><b id="k1">0</b> records in</span><span class="rd"><b id="k2">0</b> stopped</span><span><b id="k3">0</b> loaded</span></p><p class="sx" aria-live="polite"></p>';
const cv=root.querySelector('canvas'),c=cv.getContext('2d'),nb=[...root.querySelectorAll('.nd')],sx=root.querySelector('.sx'),K=['k1','k2','k3'].map(i=>document.getElementById(i));
let W=0,H=0,tall=false,P=[],pts=[],cnt=[0,0,0],pick=4,hold=0,flash=0;
const say=(i,user)=>{pick=i;if(user)hold=9;nb.forEach((b,k)=>b.classList.toggle('on',k===i));sx.innerHTML=`<b>${N[i][0]}.</b> ${N[i][3]}`};
function size(){const r=root.getBoundingClientRect();W=r.width;tall=W<720;H=tall?760:Math.min(620,Math.max(470,W*.42));root.style.setProperty('--ch',H+'px');const d=Math.min(2,devicePixelRatio||1);cv.width=W*d;cv.height=H*d;cv.style.height=H+'px';c.setTransform(d,0,0,d,0,0);
  pts=N.map(([,x,y])=>tall?(x===0||x===3?[W*(y%2?.75:.25),(x?590:44)+(y>1?84:0)]:[W/2,x===1?290:430]):[W*[.105,.375,.62,.89][x],H*(.13+y*.245)]);
  nb.forEach((b,i)=>{b.style.left=pts[i][0]+'px';b.style.top=pts[i][1]+'px'})}
const bez=(a,b,t)=>{const u=1-t,k=tall?[0,(b[1]-a[1])*.55]:[(b[0]-a[0])*.55,0],p=[a[0]+k[0],a[1]+k[1]],q=[b[0]-k[0],b[1]-k[1]];return[0,1].map(i=>u*u*u*a[i]+3*u*u*t*p[i]+3*u*t*t*q[i]+t*t*t*b[i])};
const LK=[[0,4],[1,4],[2,4],[3,4],[4,5],[5,6],[5,7],[5,8],[5,9]];
function frame(dt){
  c.clearRect(0,0,W,H);
  LK.forEach(([a,b])=>{const on=a===pick||b===pick;c.beginPath();for(let t=0;t<=1.001;t+=.05){const p=bez(pts[a],pts[b],t);t?c.lineTo(...p):c.moveTo(...p)}c.strokeStyle=on?'#a9bf5c99':'#ffffff26';c.lineWidth=on?3:2;c.stroke()});
  if(Math.random()<dt*(tall?7:12)){P.push({a:Math.random()*4|0,s:0,t:0,bad:Math.random()<.13,v:.5+Math.random()*.25});cnt[0]++}
  P=P.filter(p=>{p.t+=dt*p.v*(p.s===1?1.5:1);let q,al=1;
    if(p.s===0){q=bez(pts[p.a],pts[4],Math.min(1,p.t));if(p.t>=1){if(p.bad){p.s=3;p.t=0;p.o=q;p.dx=(Math.random()-.5)*120;cnt[1]++;flash=1}else{p.s=1;p.t=0;cnt[2]++}}}
    else if(p.s===1){q=bez(pts[4],pts[5],Math.min(1,p.t));if(p.t>=1){p.s=2;p.t=0;p.b=6+(Math.random()*4|0)}}
    else if(p.s===2){q=bez(pts[5],pts[p.b],Math.min(1,p.t));if(p.t>=1)return false}
    else{q=[p.o[0]+p.dx*p.t,p.o[1]+(tall?30:40)+150*p.t*p.t];al=1-p.t;if(p.t>=1)return false}
    c.globalAlpha=al;c.fillStyle=p.bad&&(p.s===3||p.s===0)?'#ff6a55':p.s===0?'#f4f3ec':'#a9bf5c';const w=tall?11:14,h=tall?6:7;c.beginPath();c.roundRect(q[0]-w/2,q[1]-h/2,w,h,2);c.fill();c.globalAlpha=1;return true});
  flash=Math.max(0,flash-dt*3);nb[4].style.boxShadow=flash?`0 0 0 ${4+flash*6}px rgba(255,106,85,${flash*.7})`:'';
  cnt.forEach((v,i)=>K[i].textContent=v.toLocaleString('en-US'))}
nb.forEach((b,i)=>{b.addEventListener('click',()=>say(i,1));b.addEventListener('pointerenter',e=>e.pointerType==='mouse'&&say(i,1));b.addEventListener('focus',()=>say(i,1))});
size();addEventListener('resize',size);say(4);document.fonts?.ready.then(size);
let on=false,last=0,tour=0;for(let i=0;i<160;i++)frame(.03);
new IntersectionObserver(e=>{const was=on;on=e[0].isIntersecting;if(on&&!was&&!calm){last=0;requestAnimationFrame(loop)}}).observe(root);
function loop(t){if(!on)return;const dt=last?Math.min(.05,(t-last)/1000):.016;last=t;frame(dt);if(hold>0)hold-=dt;else if((tour+=dt)>3.6){tour=0;say((pick+1)%N.length)}requestAnimationFrame(loop)}
}}
