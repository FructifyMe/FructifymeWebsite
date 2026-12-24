// "Mine's called ___ and only ___ understands it": puts a visitor's own words in
// the tornado. The words stay in their browser and after the # of a link they copy.
{
const f=document.getElementById('mess'),n=document.getElementById('mname'),w=document.getElementById('mwho'),out=document.getElementById('mres'),who=[...document.querySelectorAll('.who')];
const clean=(s,m)=>s.replace(/[\u0000-\u001f<>]/g,'').replace(/\s+/g,' ').trim().slice(0,m);
const enc=a=>btoa(String.fromCharCode(...new TextEncoder().encode(JSON.stringify(a)))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
const dec=s=>JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(s.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0))));
function go(a,b,shared){
  window.FX?.words(a,b);who.forEach(e=>e.textContent=b);
  try{sessionStorage.setItem('fructify_note',`The spreadsheet is called "${a}" and only ${b} understands it.`)}catch(e){}
  out.hidden=false;out.innerHTML='<span></span> <button type="button"></button>';
  out.firstChild.textContent=shared?`"${a}" is in the storm. Somebody thought of you, ${b}.`:`"${a}" is in there now. Scroll to sort it out.`;
  const btn=out.lastChild;if(shared){btn.remove();return}btn.textContent=`Copy a link for ${b}`;
  btn.onclick=()=>{const u=location.href.split('#')[0]+'#mess-'+enc([a,b]);const ok=()=>btn.textContent='Copied. Go make their day.';navigator.clipboard?.writeText(u).then(ok,()=>{btn.textContent='Copy blocked by your browser'})};
}
f.addEventListener('submit',e=>{e.preventDefault();go(clean(n.value,26)||'Schedule FINAL v7',clean(w.value,14)||'Dave');document.activeElement?.blur()});
const m=location.hash.match(/^#mess-([\w-]+)$/);if(m)try{const [a,b]=dec(m[1]);const x=clean(String(a),26),y=clean(String(b),14);if(x&&y){n.value=x;w.value=y;go(x,y,true)}}catch(e){}
}
