// A phone comes over the QR code, scans it, and becomes a small working time clock.
{
const ph=document.getElementById('ph'),scr=document.getElementById('app'),calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const time=d=>d.toLocaleTimeString('en-US',{hour:'numeric',minute:'2-digit'}),two=n=>String(n).padStart(2,'0');
const DAY=['Mon','Tue','Wed','Thu','Fri'],WEEK=[['8:00 - 2:00',6],['8:00 - 2:00',6],['Off',0],['7:00 - 3:00',8],['8:00 - 2:00',6]],DONE=[6.1,5.95,0,8.25,0];
let still=null,inAt=null,outMsg='',view='home',at=0,auto=false,timer=0;
function draw(){
  const h=new Date().getHours(),hi=h<12?'Morning':h<17?'Afternoon':'Evening';
  if(view==='home')scr.innerHTML=`<p class="biz">Sample Cafe</p><h3>${hi}, Jordan.</h3><p class="st" aria-live="polite">${inAt?'You\'re on the clock.':outMsg||'You\'re not clocked in yet.'}</p>
    <button type="button" class="punch ${inAt?'on':''}" data-a="punch"><b>${inAt?'Clock out':'Clock in'}</b><span id="run">${inAt?'In at '+time(inAt):time(new Date())}</span></button>
    <button type="button" class="row" data-a="sched"><span>My schedule</span><i>This week</i></button><button type="button" class="row" data-a="hours"><span>My hours</span><i>20.30</i></button>`;
  else if(view==='sched')scr.innerHTML=`<button type="button" class="bk" data-a="home">Back</button><h3>This week</h3><ul class="wk">${DAY.map((d,i)=>`<li class="${WEEK[i][1]?'':'off'}"><b>${d}</b><span>${WEEK[i][0]}</span></li>`).join('')}</ul><p class="st">Emailed every Sunday, with an add-to-calendar file.</p>`;
  else scr.innerHTML=`<button type="button" class="bk" data-a="home">Back</button><h3>20.30 hours</h3><ul class="hr">${DAY.map((d,i)=>`<li><b>${d}</b><span style="--w:${DONE[i]/8.5*100}%"></span><i>${DONE[i]?DONE[i].toFixed(2):'-'}</i></li>`).join('')}</ul><p class="st">Same numbers the payroll sheet uses.</p>`;
}
function punch(){if(inAt){const m=Math.max(1,Math.round((Date.now()-inAt)/60000));outMsg=`Out at ${time(new Date())}. ${m} minute${m>1?'s':''} on the clock.`;inAt=null}else{inAt=new Date();outMsg=''}draw();const b=scr.querySelector('.punch');b.classList.add('hit')}
scr.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(!b)return;auto=true;const a=b.dataset.a;if(a==='punch')punch();else{view=a;draw()}});
setInterval(()=>{const r=document.getElementById('run');if(r&&view==='home'){if(inAt){const s=Math.floor((Date.now()-inAt)/1000);r.textContent=`In at ${time(inAt)} · ${Math.floor(s/60)}:${two(s%60)}`}else r.textContent=time(new Date())}},1000);
draw();
const ez=t=>{t=Math.min(1,Math.max(0,t));return 1-Math.pow(1-t,4)},io=t=>{t=Math.min(1,Math.max(0,t));return t*t*(3-2*t)};
function step(X,dt,tall){
  if(X<3.7||X>4.55){if(at){at=0;auto=false;inAt=null;outMsg='';view='home';draw();ph.className='ph'}ph.style.visibility='hidden';return}
  if(X>3.93||at)at+=calm?9:dt;if(!FX.qr)return;
  const W=innerWidth,H=innerHeight,key=W+'x'+H;if(at<2.9||!still||still.key!==key)still={...FX.qr,key};const q=still,w=tall?Math.min(H*.255,W*.6):Math.min(W*.172,H*.4),h=w*2.02;ph.style.width=w+'px';ph.style.height=h+'px';ph.style.visibility='visible';
  // big enough to frame the code while scanning, then it settles beside it
  const s0=q.s*1.16/w,come=ez(at/.95),go=io((at-2.15)/.8),fx=tall?q.x:Math.min(W-w*.5-W*.03,q.x+q.s*.5+w*.5+W*.022),fy=tall?Math.max(h*.5+84,q.y+q.s*.08):H*.53;
  const y0=H*1.9,cy=y0+(q.y-y0)*come,x=q.x+(fx-q.x)*go,y=cy+(fy-cy)*go,s=s0+(1-s0)*go;
  ph.style.transform=`translate(${x-w/2}px,${y-h/2}px) rotate(${(1-come)*14}deg) scale(${s})`;ph.style.opacity=1-Math.max(0,(X-4.15)*4);
  ph.classList.toggle('aim',at>.75);ph.classList.toggle('lock',at>1.35);ph.classList.toggle('open',at>1.8);ph.classList.toggle('set',at>2.9);
  if(!auto&&at>3.9){auto=true;if(!inAt)punch()}
}
if(window.FX)FX.tick.push(step);else{ph.className='ph open set flat'}
}
