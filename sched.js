// A working sample of the subcontractor scheduler: one short form puts the job on the
// trade calendar, the division calendar and the sub's own calendar, and adds a row to the job log.
{
const root=document.getElementById('sched');
if(root){
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches,D=['Mon','Tue','Wed','Thu','Fri'],FULL=['Monday','Tuesday','Wednesday','Thursday','Friday'];
const SUBS=[['Harbor Paint','Painting','#e2452f'],['Bell Electric','Electrical','#e0a11b'],['Northside Plumbing','Plumbing','#2f7fb8'],['Granite Floors','Flooring','#7a5bb0']];
const DIV=['Repairs','Upkeep','Projects'],ADDR=['12 Elm St','Mill Plaza','40 Pine Rd','Town Hall','8 Depot Sq','200 Main St'];
let id=0,sel=0,sub=0,div=0,day=2,auto=!calm,busy=false,n=0;
const J=[],LOG=[],mk=(s,v,d,a)=>({id:++id,s,v,d,a,no:1040+id});
[[0,0,0,0],[1,0,1,1],[2,1,1,2],[3,2,3,3],[0,2,4,4],[1,1,4,5],[2,0,3,1]].forEach(a=>{const j=mk(...a);J.push(j);LOG.push({...j,t:'Last week'})});
const opt=(k,l,i,c='')=>`<button type="button" data-k="${k}" data-i="${i}">${c?`<i style="background:${c}"></i>`:''}${l}</button>`;
root.innerHTML=`<div class="sform"><p class="sh">New job</p>
<div class="sf"><b id="sl1">Who</b><div role="group" aria-labelledby="sl1">${SUBS.map((s,i)=>opt('s',s[0],i,s[2])).join('')}</div></div>
<div class="sf"><b id="sl2">Division</b><div role="group" aria-labelledby="sl2">${DIV.map((s,i)=>opt('v',s,i)).join('')}</div></div>
<div class="sf"><b id="sl3">Day</b><div class="d5" role="group" aria-labelledby="sl3">${D.map((s,i)=>opt('d',s,i)).join('')}</div></div>
<button type="button" class="btn sgo">Schedule it</button></div>
<div class="scals">${[0,1,2].map(i=>`<div class="scal" data-c="${i}"><p><b></b><span></span></p><div class="wk">${D.map(d=>`<div class="dy"><em>${d}</em></div>`).join('')}</div></div>`).join('')}</div>
<p class="smsg" aria-live="polite"></p>
<div class="slog"><div class="slt"><p class="sh">Job log <span>every job, one row, on its own</span></p><div class="scrollx"><table><thead><tr><th>Logged</th><th>Job #</th><th>Sub</th><th>Trade</th><th>Division</th><th>Address</th><th>Day</th></tr></thead><tbody></tbody></table></div></div>
<div class="srep"><p class="sh">Reports</p><div class="stot"><b>0</b><span>jobs logged</span></div><div class="sbar"></div></div></div>`;
const $=q=>root.querySelector(q),$$=q=>[...root.querySelectorAll(q)],say=t=>{const m=$('.smsg');m.textContent=t;if(!calm)m.animate([{transform:'scale(.97)',opacity:.4},{transform:'none',opacity:1}],{duration:350,easing:'cubic-bezier(.2,1.4,.4,1)'})};
const shows=[j=>j.s===sub,j=>j.v===div,j=>j.s===sub];
function draw(){
  $$('.sform [data-k]').forEach(b=>b.setAttribute('aria-pressed',({s:sub,v:div,d:day})[b.dataset.k]===+b.dataset.i));
  const old={};$$('.jb').forEach(e=>old[e.dataset.key]=e.getBoundingClientRect());
  const names=[[SUBS[sub][1],'trade calendar'],[DIV[div],'division calendar'],[SUBS[sub][0],"the sub's own calendar"]];
  $$('.scal').forEach((c,i)=>{c.querySelector('p b').textContent=names[i][0];c.querySelector('p span').textContent=names[i][1];
    c.querySelectorAll('.jb').forEach(e=>e.remove());const ds=c.querySelectorAll('.dy');
    J.filter(shows[i]).forEach(j=>{const e=document.createElement('button');e.type='button';e.className='jb'+(j.id===sel?' on':'');e.dataset.key=i+'-'+j.id;e.dataset.id=j.id;e.style.setProperty('--jc',SUBS[j.s][2]);e.innerHTML=`<b>${ADDR[j.a]}</b><span>${i===1?SUBS[j.s][0]:DIV[j.v]}</span>`;e.setAttribute('aria-label',`${ADDR[j.a]}, ${FULL[j.d]}. Left and right arrows move it.`);ds[j.d].append(e);
      const o=old[e.dataset.key];if(o&&!calm){const r=e.getBoundingClientRect(),dx=o.left-r.left,dy=o.top-r.top;if(dx||dy)e.animate([{transform:`translate(${dx}px,${dy}px)`},{transform:'none'}],{duration:520,delay:i*90,fill:'backwards',easing:'cubic-bezier(.2,1.2,.3,1)'})}})});
  $('tbody').innerHTML=LOG.slice(-6).reverse().map(j=>`<tr class="${j.fresh?'nw':''}"><td>${j.t}</td><td>${j.no}</td><td>${SUBS[j.s][0]}</td><td>${SUBS[j.s][1]}</td><td>${DIV[j.v]}</td><td>${ADDR[j.a]}</td><td>${D[j.d]}</td></tr>`).join('');LOG.forEach(j=>j.fresh=0);
  $('.stot b').textContent=LOG.length;const mx=Math.max(...DIV.map((_,v)=>LOG.filter(j=>j.v===v).length));
  const bars=$('.sbar');if(!bars.children.length)bars.innerHTML=DIV.map(d=>`<div><span>${d}</span><i></i><b></b></div>`).join('');
  [...bars.children].forEach((e,v)=>{const k=LOG.filter(j=>j.v===v).length;e.children[1].style.setProperty('--k',k/mx);e.children[2].textContent=k});
}
function schedule(){
  if(busy)return;if(J.filter(j=>j.d===day&&j.s===sub).length>1){say(`${SUBS[sub][0]} already has two jobs ${FULL[day]}. Pick another day.`);return}
  busy=true;const from=$('.sgo').getBoundingClientRect(),j=mk(sub,div,day,(n++*5+3)%6);J.push(j);LOG.push({...j,t:'Just now',fresh:1});sel=j.id;draw();
  if(!calm){$$(`.jb[data-id="${j.id}"],.nw`).forEach((e,i)=>{const r=e.getBoundingClientRect();if(e.matches('tr'))e.animate([{opacity:0,transform:'translateY(-14px)'},{opacity:1,transform:'none'}],{duration:500,delay:750,fill:'backwards'});
    else e.animate([{transform:`translate(${from.left+from.width/2-r.left-r.width/2}px,${from.top-r.top}px) scale(1.1) rotate(-7deg)`,opacity:.9},{transform:'none',opacity:1}],{duration:850,delay:i*130,fill:'backwards',easing:'cubic-bezier(.3,1.15,.4,1)'})})}
  say(`On three calendars. ${SUBS[sub][0]} got the invite. Logged as job ${j.no}.`);if(J.length>12)J.splice(J.findIndex(x=>x.id!==sel),1);setTimeout(()=>busy=false,900)}
function move(j,d){d=Math.max(0,Math.min(4,d));sel=j.id;if(d===j.d){draw();return}j.d=d;draw();say(`Moved to ${FULL[d]}. Every copy followed, and ${SUBS[j.s][0]} got the update. The log keeps the original.`)}
root.addEventListener('pointerdown',()=>{auto=false},true);root.addEventListener('keydown',()=>{auto=false},true);
root.addEventListener('click',e=>{const b=e.target.closest('[data-k]');if(b){const i=+b.dataset.i;if(b.dataset.k==='s')sub=i;else if(b.dataset.k==='v')div=i;else day=i;draw()}else if(e.target.closest('.sgo'))schedule()});
root.addEventListener('keydown',e=>{const b=e.target.closest('.jb');if(!b||!/Arrow(Left|Right)/.test(e.key))return;e.preventDefault();const k=b.dataset.key,j=J.find(x=>x.id===+b.dataset.id);move(j,j.d+(e.key==='ArrowRight'?1:-1));root.querySelector(`[data-key="${k}"]`)?.focus()});
let g=null;
root.addEventListener('pointerdown',e=>{const b=e.target.closest('.jb');if(!b||e.button)return;const j=J.find(x=>x.id===+b.dataset.id);g={j,x:e.clientX,b,w:b.closest('.wk').getBoundingClientRect(),dx:0};sel=j.id;b.setPointerCapture(e.pointerId);b.classList.add('drag')});
root.addEventListener('pointermove',e=>{if(!g)return;g.dx=e.clientX-g.x;$$(`.jb[data-id="${g.j.id}"]`).forEach(x=>x.style.transform=`translateX(${g.dx}px)${x===g.b?' rotate(-2deg) scale(1.05)':''}`)});
const drop=e=>{if(!g)return;const {j,w,dx,b}=g;g=null;b.classList.remove('drag');const d=Math.round(j.d+dx/(w.width/5));move(j,e.type==='pointercancel'?j.d:d)};
root.addEventListener('pointerup',drop);root.addEventListener('pointercancel',drop);
draw();say('Pick who, which division and a day. Or watch it run.');
// it runs itself until someone touches it
let on=false,k=0;new IntersectionObserver(e=>on=e[0].isIntersecting,{threshold:.25}).observe(root);
const show=[()=>{sub=1;draw()},()=>{div=2;draw()},()=>{day=2;draw()},schedule,0,()=>{const j=J.find(x=>x.id===sel);j&&move(j,3)},0,0,()=>{sub=0;div=0;draw()},()=>{day=1;draw()},schedule,0,()=>{const j=J.find(x=>x.id===sel);j&&move(j,2)},0,0];
const tm=setInterval(()=>{if(!auto){clearInterval(tm);return}if(!on||document.hidden)return;const f=show[k++];if(f)f();if(k>=show.length)auto=false},1150);
}}
