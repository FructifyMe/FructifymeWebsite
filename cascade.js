// Dependent scheduling, the way the real board works: paving follows milling,
// striping follows paving, and a crew is never on two jobs in one day.
const WEEK_JOBS=[
 {n:'Mill Lot 14',at:'Lot 14',r:0,d:0},{n:'Mill Elm St',at:'Elm St',r:0,d:1},{n:'Mill Depot',at:'Depot',r:0,d:3},
 {n:'Pave Lot 14',at:'Lot 14',r:1,d:1,after:0},{n:'Pave Elm St',at:'Elm St',r:1,d:2,after:1},
 {n:'Seal Plaza',at:'Plaza',r:2,d:0},{n:'Seal Church',at:'Church St',r:2,d:3},
 {n:'Stripe Lot 14',at:'Lot 14',r:3,d:2,after:3},{n:'Stripe Elm St',at:'Elm St',r:3,d:3,after:4}];
const CREWS=['Milling','Paving','Sealcoat','Striping'];
// days: today's plan. moved: index of the job someone moved, or -1. off: days with no work.
function cascade(days,moved=-1,off=[],spill=false){
  const d=days.slice(),orig=days.slice(),J=WEEK_JOBS;
  if(moved>=0&&off.includes(d[moved]))return{why:'off'};
  if(moved>=0&&J[moved].after!=null&&d[moved]<=d[J[moved].after])return{why:'order'};
  for(let k=0;k<200;k++){let hit=false;
    for(let i=0;i<J.length;i++){
      while(off.includes(d[i])){d[i]++;hit=true}
      const a=J[i].after;if(a!=null&&d[i]<=d[a]){d[i]=d[a]+1;hit=true}
    }
    out:for(let i=0;i<J.length;i++)for(let j=i+1;j<J.length;j++)if(J[i].r===J[j].r&&d[i]===d[j]){const p=i===moved?j:j===moved?i:orig[i]>orig[j]?i:j;d[p]++;hit=true;break out}
    if(!hit)break;
  }
  if(!spill&&d.some(x=>x>4))return{why:'full'};
  return{days:d,moved:d.filter((x,i)=>x!==orig[i]).length};
}
const cascadeSays=(why,i)=>{const j=WEEK_JOBS[i];return why==='off'?"That day's rained out. Try another.":why==='full'?'That pushes a job into next week. Try an earlier day.':j.r===3?`Can't stripe ${j.at} before it's paved.`:`Can't pave ${j.at} before it's milled.`};
