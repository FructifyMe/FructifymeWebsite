{
// Sample week for a made-up cafe. Times are minutes after midnight.
const STAFF=['Jordan P.','Casey R.','Avery L.'];
const DAYS=['Mon','Tue','Wed','Thu','Fri'];
const T=(h,m)=>h*60+m;
const FRI={ 'Jordan P.':[T(7,58),T(14,4)], 'Casey R.':[T(6,59),T(14,31)], 'Avery L.':[T(10,57),T(15,2)] };
let shifts,flags,punch,clockNow,csvText='';
const root=document.getElementById('clock');
const fmt=m=>{const h=Math.floor(m/60),mm=m%60;return `${(h+11)%12+1}:${String(mm).padStart(2,'0')} ${h<12?'AM':'PM'}`};
const hrs=m=>(m/60).toFixed(2);

function reset(){
  shifts=[
    {who:'Jordan P.',d:0,in:T(8,0),out:T(14,0)},{who:'Jordan P.',d:1,in:T(8,0),out:T(14,0)},
    {who:'Jordan P.',d:2,in:T(7,55),out:null,typed:T(15,15)},{who:'Jordan P.',d:3,in:T(8,0),out:T(16,0)},
    {who:'Casey R.',d:0,in:T(6,30),out:T(18,0),long:true},{who:'Casey R.',d:1,in:T(7,0),out:T(15,0)},
    {who:'Casey R.',d:2,in:T(7,0),out:T(15,0)},{who:'Casey R.',d:3,in:T(7,0),out:T(15,30)},
    {who:'Avery L.',d:1,in:T(10,0),out:T(14,0),event:true},{who:'Avery L.',d:3,in:T(11,0),out:T(17,0)},
  ];
  punch={};clockNow=T(7,50);csvText='';draw('Tap your name to clock in.');
}
function open(){return shifts.filter(s=>s.out===null||s.long)}
function totals(){
  return STAFF.map(n=>{let reg=0,ev=0;
    shifts.filter(s=>s.who===n&&s.out!==null).forEach(s=>{const m=s.out-s.in;if(s.event)ev+=m;else reg+=m});
    const ot=Math.max(0,reg-40*60);return{n,reg:reg-ot,ot,ev}});
}
function draw(msg){
  const fl=open(),tt=totals();
  const who=STAFF.map(n=>{const p=punch[n];const st=!p?'Clock in':p.out?'Done':'Clock out';
    return `<button type="button" data-n="${n}" class="${p&&!p.out?'on':''}${p&&p.out?' done':''}" ${p&&p.out?'disabled':''}>${n}<span>${p&&!p.out?'In '+fmt(p.in):st}</span></button>`}).join('');
  const flagHtml=fl.length?fl.map(s=>{const i=shifts.indexOf(s);
    return s.out===null
      ? `<div class="flagrow"><span><b>${s.who}</b> · ${DAYS[s.d]}, no clock-out. Staff typed ${fmt(s.typed)}.</span><span><button type="button" data-ok="${i}">Approve ${fmt(s.typed)}</button> <input aria-label="Correct clock-out for ${s.who}" data-fix="${i}" type="time" value="15:00"> <button type="button" data-set="${i}">Fix</button></span></div>`
      : `<div class="flagrow"><span><b>${s.who}</b> · ${DAYS[s.d]}, ${hrs(s.out-s.in)} hr shift. Longer than usual.</span><button type="button" data-ok="${i}">Approve</button></div>`}).join('')
    : '<div class="flagrow ok"><span>Nothing needs a look. Payroll is ready.</span></div>';
  root.innerHTML=`<div class="clk">
  <div class="phone"><div class="in">
    <div style="display:flex;justify-content:space-between;align-items:start;gap:8px"><div class="now">${fmt(clockNow)}<small>Friday · Sample Cafe</small></div>
    <svg class="qr" viewBox="0 0 7 7" aria-hidden="true"><path fill="#1c2431" d="M0 0h3v3H0zM4 0h3v3H4zM0 4h3v3H0zM4 4h1v1H4zM6 4h1v1H6zM5 5h1v1H5zM4 6h1v1H4zM6 6h1v1H6z"/><path fill="#fff" d="M1 1h1v1H1zM5 1h1v1H5zM1 5h1v1H1z"/></svg></div>
    <p style="margin:0;font-size:14px;color:#5b6270">Staff scan the QR code on the wall with their own phone. No time-clock hardware.</p>
    <div class="who">${who}</div>
    <p class="toast" aria-live="polite">${msg||''}</p>
  </div></div>
  <div class="mgr">
    <h3>Manager page · needs a look</h3>${flagHtml}
    <h3 style="margin-top:18px">This week, for payroll</h3>
    <div class="scroll"><table class="pay"><thead><tr><th>Staff</th><th>Regular</th><th>Overtime</th><th>Event rate</th></tr></thead>
    <tbody>${tt.map(t=>`<tr><td>${t.n}</td><td>${hrs(t.reg)}</td><td class="${t.ot?'ot':''}">${hrs(t.ot)}</td><td>${hrs(t.ev)}</td></tr>`).join('')}</tbody></table></div>
    <div class="tools"><button type="button" class="btn" id="exp" ${fl.length?'disabled':''}>Export payroll</button><button type="button" id="rst">Start the week over</button>
    <span class="sample">${fl.length?`Clear the ${fl.length} item${fl.length>1?'s':''} above first.`:'Overtime is figured by the week.'}</span></div>
    ${csvText?`<div class="csv" id="csv">${csvText}</div><p class="sample" style="margin-top:8px">On the live site this downloads as a file for your accountant. <button type="button" id="cp" style="min-height:36px">Copy it</button></p>`:''}
  </div></div>`;
}
root.addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b)return;
  if(b.dataset.n){const n=b.dataset.n,p=punch[n];
    if(!p){clockNow=Math.max(clockNow,FRI[n][0]);punch[n]={in:FRI[n][0]};draw(`${n} clocked in at ${fmt(FRI[n][0])}.`)}
    else if(!p.out){p.out=FRI[n][1];clockNow=Math.max(clockNow,p.out);shifts.push({who:n,d:4,in:p.in,out:p.out});draw(`${n} clocked out at ${fmt(p.out)}. ${hrs(p.out-p.in)} hours today.`)}
    return}
  if(b.dataset.ok){const s=shifts[+b.dataset.ok];if(s.out===null)s.out=s.typed;s.long=false;draw();return}
  if(b.dataset.set){const i=+b.dataset.set,v=root.querySelector(`[data-fix="${i}"]`).value.split(':');if(v.length===2){shifts[i].out=T(+v[0],+v[1]);draw()}return}
  if(b.id==='rst'){reset();return}
  if(b.id==='exp'){
    csvText='Staff,Week,Regular hours,Overtime hours,Event-rate hours\n'+totals().map(t=>`${t.n},Sample week,${hrs(t.reg)},${hrs(t.ot)},${hrs(t.ev)}`).join('\n');
    try{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([csvText],{type:'text/csv'}));a.download='payroll-sample-week.csv';document.body.appendChild(a);a.click();a.remove()}catch(_){}
    draw('Payroll exported.');return}
  if(b.id==='cp'){navigator.clipboard?.writeText(csvText).then(()=>{b.textContent='Copied'},()=>{b.textContent='Select the text above to copy'})}
});
reset();
}
