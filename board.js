// The crew board on the scheduling and work pages. Same rules as the 3D one (cascade.js).
{
const D=['Mon','Tue','Wed','Thu','Fri'],FULL=['Monday','Tuesday','Wednesday','Thursday','Friday'];
const grid=document.getElementById('grid'),stat=document.getElementById('bstat');
let days=[],rain=[],timer=0,drag=null;
const el=i=>grid.querySelector(`[data-i="${i}"]`);
function render(msg,focus){
  const old={};grid.querySelectorAll('.job').forEach(e=>old[e.dataset.i]=e.getBoundingClientRect());
  grid.innerHTML='<div></div>'+D.map((d,i)=>`<button type="button" class="day${rain.includes(i)?' rain':''}" data-day="${i}" aria-pressed="${rain.includes(i)}" aria-label="Rain out ${FULL[i]}">${d}${rain.includes(i)?'<small>Rain</small>':''}</button>`).join('')+
   CREWS.map((c,r)=>`<div class="crew">${c}</div>`+D.map((d,di)=>`<div class="cell${rain.includes(di)?' rain':''}" data-d="${di}">`+WEEK_JOBS.map((j,i)=>j.r===r&&days[i]===di?`<div class="job k${r%3}" data-i="${i}" tabindex="0" role="button" aria-label="${j.n}, ${FULL[di]}. Left and right arrows move it.">${j.n}</div>`:'').join('')+'</div>').join('')).join('');
  grid.querySelectorAll('.job').forEach(e=>{const o=old[e.dataset.i];if(!o)return;const r=e.getBoundingClientRect(),dx=o.left-r.left,dy=o.top-r.top;if(dx||dy){e.style.transition='none';e.style.transform=`translate(${dx}px,${dy}px)`;e.style.transitionDelay=days[e.dataset.i]*70+'ms';requestAnimationFrame(()=>requestAnimationFrame(()=>{e.style.transition='';e.style.transform=''}))}});
  if(msg)stat.textContent=msg;if(focus!=null)el(focus)?.focus();
}
function move(i,d,focus){const want=days.slice();if(d<0||d>4||d===days[i]){render();return}want[i]=d;const c=cascade(want,i,rain);
  if(!c.days){render(cascadeSays(c.why,i),focus);return}days=c.days;render(c.moved?`${c.moved} job${c.moved>1?'s':''} followed it. No crew booked twice.`:`${WEEK_JOBS[i].n} moved to ${FULL[d]}.`,focus)}
function pour(i){if(rain.includes(i)){rain=rain.filter(x=>x!==i);render(`Rain cleared on ${FULL[i]}.`);return}
  const c=cascade(days,-1,[...rain,i]);if(!c.days){render(`Rain ${FULL[i]} too? A job would roll to next week.`);return}rain.push(i);days=c.days;render(c.moved?`Rain ${FULL[i]}. ${c.moved} job${c.moved>1?'s':''} moved. No crew booked twice.`:`Rain ${FULL[i]}. Nothing to move.`)}
function play(){clearTimeout(timer);days=WEEK_JOBS.map(j=>j.d);rain=[];render('Updated 6:40 AM');timer=setTimeout(()=>pour(1),1600)}
grid.addEventListener('click',e=>{const b=e.target.closest('.day');if(b){clearTimeout(timer);pour(+b.dataset.day)}});
grid.addEventListener('pointerdown',e=>{const j=e.target.closest('.job');if(!j||e.button>0)return;clearTimeout(timer);e.preventDefault();try{j.setPointerCapture(e.pointerId)}catch(_){}drag={j,x:e.clientX};j.classList.add('drag')});
grid.addEventListener('pointermove',e=>{if(drag)drag.j.style.transform=`translate(${e.clientX-drag.x}px,-4px)`});
const drop=e=>{if(!drag)return;const j=drag.j;drag=null;j.classList.remove('drag');const cols=[...j.closest('#grid').querySelectorAll('.day')].map(b=>b.getBoundingClientRect());const r=j.getBoundingClientRect(),mid=r.left+r.width/2;let d=0;cols.forEach((c,k)=>{if(mid>c.left)d=k});move(+j.dataset.i,d)};
grid.addEventListener('pointerup',drop);grid.addEventListener('pointercancel',drop);
grid.addEventListener('keydown',e=>{const j=e.target.closest('.job'),k={ArrowLeft:-1,ArrowRight:1}[e.key];if(!j||!k)return;e.preventDefault();clearTimeout(timer);move(+j.dataset.i,days[+j.dataset.i]+k,+j.dataset.i)});
document.getElementById('replay').addEventListener('click',play);
days=WEEK_JOBS.map(j=>j.d);render('Updated 6:40 AM');
new IntersectionObserver((es,o)=>{if(es[0].isIntersecting){o.disconnect();play()}},{threshold:.4}).observe(grid);
}
