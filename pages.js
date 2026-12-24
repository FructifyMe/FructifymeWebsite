// Motion for the inside pages: headlines rise, messy cells tidy themselves, and
// each case study's picture runs while it's on screen.
{
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches,$$=(q,r=document)=>[...r.querySelectorAll(q)];
$$('.rise').forEach(h=>{const w=h.textContent.trim().split(/\s+/);h.setAttribute('aria-label',w.join(' '));h.textContent='';w.forEach((x,i)=>{const o=document.createElement('span'),n=document.createElement('i');o.className='w';o.ariaHidden='true';n.style.setProperty('--i',i);n.textContent=x;o.append(n);h.append(o,' ')})});
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{threshold:.2});$$('.see').forEach(e=>io.observe(e));
// messy cells that sort themselves; push them around and they do it again
$$('.fly').forEach(f=>{const c=[...f.children],mess=()=>c.forEach(e=>{const a=Math.random()*6.28,d=80+Math.random()*260;e.style.setProperty('--x',Math.cos(a)*d+'px');e.style.setProperty('--y',Math.sin(a)*d+'px');e.style.setProperty('--a',(Math.random()*160-80)+'deg')});
  let busy=false;const run=()=>{if(busy||calm){f.classList.add('ok');return}busy=true;mess();f.classList.remove('ok');setTimeout(()=>{f.classList.add('ok');setTimeout(()=>busy=false,2600)},900)};
  mess();run();f.addEventListener('click',run);f.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse')run()})});
const cals=$$('.cal');if(cals.length){let n=0,on=false;const spots=[[1,1],[4,2],[2,3],[5,0],[0,2],[3,1]],mv=()=>{const [x,y]=spots[n++%6];cals.forEach((e,i)=>{e.style.setProperty('--d',i?240+i*38+'ms':'0ms');e.style.setProperty('--c',x);e.style.setProperty('--r',y)})};mv();new IntersectionObserver(e=>on=e[0].isIntersecting).observe(cals[0].parentNode);if(!calm)setInterval(()=>on&&mv(),2300)}
const lot=document.getElementById('lot');if(lot)new IntersectionObserver((es,o)=>{if(!es[0].isIntersecting)return;o.disconnect();lot.classList.add('go');const t0=performance.now(),q=document.getElementById('sq'),st=t=>{const k=calm?1:Math.min(1,(t-t0)/2900);q.textContent=Math.round(41280*(1-Math.pow(1-k,3))).toLocaleString('en-US');if(k<1)requestAnimationFrame(st)};requestAnimationFrame(st)},{threshold:.4}).observe(lot);
$$('.words').forEach(w=>{w.innerHTML=w.textContent.trim().split(' ').map(x=>`<span>${x}</span>`).join(' ');const s=[...w.children],lit=()=>{const r=w.getBoundingClientRect(),k=calm?1:(innerHeight*.9-r.top)/(r.height+innerHeight*.25);s.forEach((e,i)=>e.classList.toggle('lit',i/s.length<k))};addEventListener('scroll',lit,{passive:true});lit()});
$$('[data-note]').forEach(a=>a.addEventListener('click',()=>{try{if(!sessionStorage.getItem('fructify_note'))sessionStorage.setItem('fructify_note','Came from: '+a.dataset.note)}catch(e){}}));
}
