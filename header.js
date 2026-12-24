// The header: full logo with the tagline at the top of a page, compact once you scroll,
// and always in the colours that read on whatever section is behind it.
{
const hd=document.querySelector('.hd'),areas=[...document.querySelectorAll('main .sc,main section:not(.card),main article,.ba>div,footer')];
const rgb=c=>`rgb(${c.join()})`,lt=c=>c[0]*.3+c[1]*.6+c[2]*.1>128;
let last='',scene=null,inScene=false;
// l and r are the colours behind the logo and behind the nav; they differ on the split "Now / After" sections
const paint=(l,r=l,cut='100%',live=false)=>{const k=l+'|'+r+cut;if(k===last)return;last=k;
  hd.classList.toggle('live',live);hd.classList.toggle('on-lt',lt(l));hd.classList.toggle('on-lt2',lt(r));
  hd.style.setProperty('--sc',rgb(l));hd.style.setProperty('--sc2',rgb(r));hd.style.setProperty('--cut',cut)};
const solid=e=>{const v=getComputedStyle(e).backgroundColor.match(/[\d.]+/g);return v&&(v.length<4||+v[3]>.5)?v.slice(0,3).map(Number):null};
// the last section in the page that covers this point and has its own background
const at=x=>{let hit={c:solid(document.body)||[15,42,33],right:0};
  for(const e of areas){const b=e.getBoundingClientRect();if(b.top>44||b.bottom<=44||b.left>x||b.right<=x)continue;
    const c=solid(e);if(c)hit={c,right:b.right};else if(e.classList.contains('sc'))hit={scene:true}}
  return hit};
const look=()=>{hd.classList.toggle('tight',scrollY>40||innerHeight<540);
  const a=at(60),b=at(innerWidth-60);inScene=!!a.scene;
  if(inScene){if(scene)paint(scene,scene,'100%',true)}
  else paint(a.c,b.c||a.c,a.right<innerWidth-60&&a.right?a.right+'px':'100%')};
// story.js calls this every frame with the 3D scene's background colour
window.headerScene=bg=>{scene=bg.map(v=>Math.round(v*255));if(inScene)paint(scene,scene,'100%',true)};
addEventListener('scroll',look,{passive:true});addEventListener('resize',look);look();
}
// phone menu
{const hd=document.querySelector('.hd'),b=hd.querySelector('.mn');
const set=o=>{hd.classList.toggle('open',o);b.setAttribute('aria-expanded',o);b.setAttribute('aria-label',o?'Close menu':'Menu');document.documentElement.style.overflow=o?'hidden':'';if(o)hd.querySelector('nav a').focus({preventScroll:true})};
b.addEventListener('click',()=>set(!hd.classList.contains('open')));
addEventListener('keydown',e=>{if(e.key==='Escape'&&hd.classList.contains('open')){set(false);b.focus()}});
matchMedia('(min-width:901px)').addEventListener('change',e=>{if(e.matches)set(false)});}
