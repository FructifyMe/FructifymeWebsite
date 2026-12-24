// Same request, two answers: AI straight out of the box, and AI set up around the business.
{
const root=document.getElementById('aid');
if(root){
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const Q=[
 ['Follow up on a quote','Write the follow-up for the Elm St quote.',
  'Dear [Customer Name],\n\nI hope this message finds you well! I am writing to follow up on the quote we recently provided. Please do not hesitate to reach out with any questions.\n\nWarm regards,\n[Your Name]',
  'Hi Karen,\n\nThe Elm St quote is good through Friday. You wanted the work done after school lets out. I can hold June 22 if you sign off this week.\n\nIs anything holding you up?\n\nThank you,\nTom',
  ['The quote','Her last two emails','How Tom writes'],'Saved as a draft. Tom sends it.'],
 ['Daily report','Turn today\'s field notes into the daily report.',
  'Sure! I\'d be happy to help with that. Please paste your field notes here, and let me know what format you would like the report in, who the audience is, and how long it should be.',
  'Mill Plaza, Tuesday\nCrew of 4, 7:00 to 3:30\nDone: north lot, 3 loads out\nHeld up: 40 minutes, gate locked\nNeeds you: change order for the extra catch basin',
  ['Today\'s field notes','The job list','Your report layout'],'Flagged one item for the owner.'],
 ['Check a certificate','A sub sent an insurance certificate. Are we covered?',
  'Insurance certificates can vary widely. Generally, you should look for general liability and workers\' compensation coverage. I recommend consulting with your insurance professional for specific guidance.',
  'Not yet.\n\nGeneral liability is good through March. Workers\' comp expired December 1, and you\'re not listed as additional insured.\n\nI drafted the request to the sub.',
  ['The certificate','Your insurance checklist','The sub list'],'You check it before anyone is told yes.']];
let q=0,own=true,run=0,touched=false,on=false;
root.innerHTML=`<div class="aq" role="group" aria-label="Pick a request">${Q.map((x,i)=>`<button type="button" data-q="${i}">${x[0]}</button>`).join('')}</div>
<div class="ab"><p class="ask"></p><div class="sw" role="group" aria-label="Which setup"><button type="button" data-o="0">Out of the box</button><button type="button" data-o="1">Set up for you</button></div>
<div class="out"><p class="tx2" aria-live="polite"></p><div class="use"><b>It used</b><span></span></div><p class="chk"></p></div></div>`;
const $=s=>root.querySelector(s);
function show(){const id=++run,x=Q[q],full=x[own?3:2],t=$('.tx2'),o=$('.out');
  root.querySelectorAll('[data-q]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.q===q));root.querySelectorAll('[data-o]').forEach(b=>b.setAttribute('aria-pressed',!!+b.dataset.o===own));
  $('.ask').textContent=x[1];o.className='out '+(own?'own':'raw');$('.use span').innerHTML=own?x[4].map((s,i)=>`<i style="--n:${i}">${s}</i>`).join(''):'<i style="--n:0">Nothing about your business</i>';$('.chk').textContent=own?x[5]:'Now you get to rewrite it.';
  if(calm){t.textContent=full;return}
  t.textContent='';t.setAttribute('aria-busy','true');let n=0;const tick=()=>{if(id!==run)return;n=Math.min(full.length,n+3);t.textContent=full.slice(0,n);if(n<full.length)setTimeout(tick,16);else{t.removeAttribute('aria-busy');if(!touched&&on)setTimeout(()=>{if(id!==run||touched||!on)return;if(!own)own=true;else{own=false;q=(q+1)%Q.length}show()},own?4200:2200)}};tick()}
root.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;touched=true;if(b.dataset.q)q=+b.dataset.q;else own=!!+b.dataset.o;show()});
show();new IntersectionObserver(e=>{const w=on;on=e[0].isIntersecting;if(on&&!w&&!touched&&!calm){own=false;show()}},{threshold:.4}).observe(root);
}}
