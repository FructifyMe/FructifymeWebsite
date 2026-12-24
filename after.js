// Below the 3D story: calendars that move together, and the paragraph that lights up as you read down it.
{
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const cals=[...document.querySelectorAll('.cal')];let n=0;const spots=[[1,1],[4,2],[2,3],[5,0],[0,2],[3,1]];
const move=()=>{const [c,r]=spots[n++%spots.length];cals.forEach((e,i)=>{e.style.setProperty('--d',i?240+i*38+'ms':'0ms');e.style.setProperty('--c',c);e.style.setProperty('--r',r)})};
move();let on=false;new IntersectionObserver(e=>on=e[0].isIntersecting).observe(cals[0].parentNode);if(!calm)setInterval(()=>on&&move(),2300);
const w=document.getElementById('words'),txt=w.textContent.split(' ');w.innerHTML=txt.map(x=>`<span>${x}</span>`).join(' ');const sp=[...w.children];
const lit=()=>{const r=w.getBoundingClientRect(),k=calm?1:(innerHeight*.88-r.top)/(r.height+innerHeight*.22);sp.forEach((s,i)=>s.classList.toggle('lit',i/sp.length<k))};
addEventListener('scroll',lit,{passive:true});lit();
}
