// The scroll story. A few thousand spreadsheet cells, drawn in 3D, start as a
// storm and rebuild themselves into each system. Plain WebGL2, no libraries.
{
const cv=document.getElementById('gl'),calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const gl=cv.getContext('webgl2',{antialias:true,alpha:false,powerPreference:'high-performance'});
const secs=[...document.querySelectorAll('.sc')],tx3=secs.map(s=>s.querySelector('.tx'));
if(!gl)document.body.classList.add('nogl');
else{
const small=innerWidth<760,N=small?1800:3600;
const hex=h=>[(h>>16&255)/255,(h>>8&255)/255,(h&255)/255];
let sd=7;const R=()=>{sd=(sd*16807)%2147483647;return sd/2147483647},rr=(a,b)=>a+(b-a)*R(),pick=a=>a[Math.floor(R()*a.length)];
const LIME=0xa9bf5c,FIELD=0xcdd9c3,BRIGHT=0x3f9070,DEEP=0x245546,INK=0x1c2431,BONE=0xf1efe6,RED=0xe2452f;

// ---- words printed on the cells ----
const DAYS=['MON','TUE','WED','THU','FRI'],CREW=CREWS;
const JOBS=WEEK_JOBS.map(j=>[j.at,j.r,j.d]);     // the row already says which crew
const JUNK=['#REF!','$4,210','8.5 hrs','ask Dave','TUES??','#N/A','old - DO NOT USE','$12,880','v7 FINAL','46 stalls','see text','=SUM(B2:B)','no clock-out','rained out','$960.00','tons: ?','final FINAL','11.5 hrs','call sub','#VALUE!','dup?','PO 1187','Fri or Mon','3 loads','who has keys','$2,010','moved','10:57 AM','copy of copy','7:00 AM','not sure','paid?'];
const WORDS=[...DAYS,...CREW,...JOBS.map(j=>j[0]),...JUNK],TC=8,TR=8;
const isErr=i=>WORDS[i][0]==='#';
const AS=small?.5:1,atlas=document.createElement('canvas');
function paintAtlas(){atlas.width=4096*AS;atlas.height=1024*AS;const c=atlas.getContext('2d');c.setTransform(AS,0,0,AS,0,0);c.fillStyle='#000';c.fillRect(0,0,4096,1024);c.fillStyle='#fff';c.textBaseline='middle';c.textAlign='center';
  WORDS.forEach((w,i)=>{c.font=(i<18?'700 ':'600 ')+(i<18?(w.length>8?88:100):w.length>19?34:w.length>15?40:w.length>12?46:w.length>9?58:70)+'px "IBM Plex Mono",monospace';c.fillText(w,(i%TC)*512+256,Math.floor(i/TC)*128+66)})}

// ---- scenes: where every cell sits ----
const S=[],F=15;                       // pos3 text | scale3 motion | quat4 | colour3
const scene=()=>{const a=new Float32Array(N*F);S.push(a);return(i,x,y,z,sx,sy,sz,col,o={})=>{if(i>=N)return;const q=o.q||[0,0,0,1];a.set([x,y,z,o.t?1:0,sx,sy,sz,o.k||0,...q,...hex(col)],i*F)}};
const FLAT=[-Math.SQRT1_2,0,0,Math.SQRT1_2];
const rq=()=>{const a=[R()-.5,R()-.5,R()-.5,R()-.5],l=Math.hypot(...a)||1;return a.map(v=>v/l)};
const dust=(put,i,c)=>put(i,rr(-24,24),rr(-13,13),rr(-16,-5),rr(.08,.34),rr(.05,.12),.04,c,{q:rq(),k:3});
const tile=new Float32Array(N);for(let i=0;i<N;i++)tile[i]=i<18?i:18+Math.floor(R()*JUNK.length);

{ // 0 storm
  const put=scene();
  for(let i=0;i<N;i++){const out=R()<.07,h=Math.pow(R(),.72),y=h*24-12.5,g=(R()+R()+R()-1.5)/1.5,r=out?rr(9,19):Math.max(.5,1.1+Math.pow(h,1.7)*9.5+g*(.8+h*3)),a=R()*6.283,s=out?rr(.4,.8):rr(.42,.72)+h*.38,e=isErr(tile[i]);
    put(i,Math.cos(a)*r,y,Math.sin(a)*r*.9-(out?4:0),1.75*s,.48*s,.05,e?RED:pick([0x2f6a55,0x2f6a55,0x3f7f68,0x24584a,0x24584a,LIME,BONE]),{q:rq(),k:1,t:1})}
}
{ // 1 the giant sheet
  const put=scene(),C=small?30:40;
  for(let i=0;i<N;i++){const c=i%C,r=Math.floor(i/C),e=isErr(tile[i]);
    put(i,(c-C/2+.5)*1.86,(N/C/2-r)*.6,0,1.8,.54,e?.5:.08,e?RED:r%14===0?0x33725b:R()<.05?LIME:0xffffff,{t:1,k:4})}
}
const cx=c=>-3.9+c*2.5,ry=r=>2.5-r*1.85;
function board(rain){
  const put=scene(),A=small?6:10,B=small?4:6,W=2.36,H=1.68;let i=0;
  for(;i<5;i++)put(i,cx(i),4,.12,2.2,.6,.1,0x2a3a35,{t:1});
  for(let r=0;r<4;r++,i++)put(i,-6.3,ry(r),.12,2.1,.54,.06,0x101a17,{t:1});
  i+=JOBS.length*(1+A*B);                     // the jobs themselves are written by writeJobs()
  for(let r=0;r<4;r++)for(let d=0;d<5;d++)for(let b=0;b<B;b++)for(let a=0;a<A;a++)
    put(i++,cx(d)-W/2+(a+.5)*W/A,ry(r)-H/2+(b+.5)*H/B,.02,W/A*.92,H/B*.9,.06,0x1d2a26);
  put(i++,0,.1,-.3,15.4,9.9,.42,0x0b1210);
  put(i++,0,-5.6,-.5,.5,1.9,.3,0x0b1210);put(i++,0,-6.5,-.2,5,.16,1.6,0x0b1210);
  for(;i<N;i++)dust(put,i,0x33725b);
}
board(false);board(true);              // 2, 3
// live job blocks: they ease to their slot, and two in one slot split it and turn red
const JA=small?6:10,JB=small?4:6,JW=2.36,JH=1.68,JCOL=[0x5fb08c,LIME,BONE,0x5fb08c].map(hex),REDC=hex(RED);
const live=[0,1].map(()=>JOBS.map(([n,r,d])=>({n,r,d,x:cx(d),y:ry(r),h:JH,z:.32,c:JCOL[r].slice(),base:JCOL[r],drag:false})));
function easeJobs(si,dt,force){
  const st=live[si],a=S[si+2],g={};let moved=force;
  st.forEach(j=>{if(!j.drag)(g[j.r+','+j.d]??=[]).push(j)});
  const k=force?1:1-Math.exp(-dt*11),kc=force?1:1-Math.exp(-dt*7);
  st.forEach((j,n)=>{
    const q=j.drag?[j]:g[j.r+','+j.d],c=q.length,h=c>1?JH/c-.07:JH,ty=j.drag?j.y:ry(j.r)+(c>1?((c-1)/2-q.indexOf(j))*JH/c:0),tx=j.drag?j.x:cx(j.d),tz=j.drag?1.25:.32,tc=c>1?REDC:j.base;
    const dl=Math.abs(tx-j.x)+Math.abs(ty-j.y)+Math.abs(h-j.h)+Math.abs(tz-j.z)+Math.abs(tc[1]-j.c[1])+Math.abs(tc[0]-j.c[0]);
    if(dl<.002&&!force&&!j.drag)return;moved=true;
    j.x+=(tx-j.x)*k;j.y+=(ty-j.y)*k;j.h+=(h-j.h)*k;j.z+=(tz-j.z)*k;for(let i=0;i<3;i++)j.c[i]+=(tc[i]-j.c[i])*kc;
    let o=(9+n)*F;a.set([j.x,j.y,j.z+.18,1,2.3,Math.min(.575,j.h*.8),.1,0,0,0,0,1,...j.c],o);
    o=(18+n*JA*JB)*F;const w=JW/JA,hh=j.h/JB;
    for(let b=0;b<JB;b++)for(let c2=0;c2<JA;c2++,o+=F){a[o]=j.x-JW/2+(c2+.5)*w;a[o+1]=j.y-j.h/2+(b+.5)*hh;a[o+2]=j.z;a[o+3]=0;a[o+4]=w*1.01;a[o+5]=hh*1.01;a[o+6]=.42;a[o+7]=0;a[o+8]=a[o+9]=a[o+10]=0;a[o+11]=1;a[o+12]=j.c[0];a[o+13]=j.c[1];a[o+14]=j.c[2]}
  });
  return moved;
}
easeJobs(0,0,true);easeJobs(1,0,true);
// Tuesday's cells soak from the top down
const SLOT=18+JOBS.length*JA*JB,DRY=hex(0x1d2a26),WET=hex(0x2f5f86);let soaked=-1;
function soak(f){if(Math.abs(f-soaked)<.004)return false;soaked=f;const a=S[3];
  for(let r=0;r<4;r++)for(let b=0;b<JB;b++)for(let c=0;c<JA;c++){const i=SLOT+((r*5+1)*JB+b)*JA+c,row=r+(1-(b+.5)/JB),k=Math.min(1,Math.max(0,(f-row)*1.6));for(let q=0;q<3;q++)a[i*F+12+q]=DRY[q]+(WET[q]-DRY[q])*k}
  const k=Math.min(1,Math.max(0,f*2)),t=hex(0x2a3a35),w=hex(0x3f7fae);for(let q=0;q<3;q++)a[F+12+q]=t[q]+(w[q]-t[q])*k;return true}
{ // 4 the QR code (a real one, it opens the booking page)
  const put=scene(),q=SCENE_DATA.qr,n=q.length,m=.36,sub=small?1:2,o=(n-1)/2;let i=0;
  put(i++,0,0,-.3,(n+5)*m,(n+5)*m,.4,0xffffff);
  for(let y=0;y<n;y++)for(let x=0;x<n;x++)if(q[y][x]==='1')for(let a=0;a<sub;a++)for(let b=0;b<sub;b++)
    put(i++,(x-o+(a+.5)/sub-.5)*m,(o-y+(b+.5)/sub-.5)*m,.06,m/sub*1.03,m/sub*1.03,.3,0x10241c);
  for(;i<N;i++)dust(put,i,0xbccbb0);
}
{ // 5 estimate against actual
  const put=scene(),est=[20,28,16,34,24,30,18,26],act=[17,31,15,29,24,38,16,22],sub=small?1:2,w=.78,lh=.21;let i=0;
  for(;i<9;i++)dust(put,i,0x35435a);
  for(let j=0;j<8;j++,i++)put(i,-7+j*2,-3.95,1.75,1.8,.5,.06,0x2b3648,{t:1,q:FLAT});
  put(i++,0,-4.15,.4,17.4,.16,5.2,0x232d3d);
  for(let j=0;j<8;j++)for(const [h,dx,isA] of [[est[j],-.45,0],[act[j],.45,1]])for(let l=0;l<h;l++)for(let a=0;a<sub;a++)for(let b=0;b<sub;b++)
    put(i++,-7+j*2+dx+((a+.5)/sub-.5)*w,-3.95+l*lh,((b+.5)/sub-.5)*w,w/sub*.96,lh*.86,w/sub*.96,isA?(l>=est[j]?RED:LIME):0x8693a8);
  for(;i<N;i++)dust(put,i,0x35435a);
}
{ // 6 every cell goes into the soil; the logo itself is drawn by tree.js
  const put=scene();for(let i=0;i<N;i++){const a=R()*6.283,q=Math.sqrt(R());put(i,Math.cos(a)*q*4.2,-5.4+R()*.3,Math.sin(a)*q,0,0,0,pick([LIME,BRIGHT,DEEP,0xf2a516]),{q:rq()})}
}

// look of each scene: background, tilt, nudge on screen (wide / tall), size
const L=[
 {bg:0x0f2a21,r:[.12,0,-.08],w:[.5,-.02],t:[.1,.34],f:1,m:.8,near:22,far:42,z:[-.62,-.35,.75,.8,.93],ptr:1},
 {bg:0xe7eadd,r:[-1.02,0,.3],z:[-.45,.62,.95,.42,.95],w:[.1,-.72],t:[0,-.22],f:1,m:.8,near:26,far:62,ptr:1},
 {bg:DEEP,r:[-.06,-.36,.02],w:[.43,.05],t:[0,.39],f:.84,m:.84,near:30,far:60,ptr:0},
 {bg:0x1b4152,r:[-.04,.3,-.01],w:[-.45,.05],t:[0,.39],f:.84,m:.84,near:30,far:60,ptr:0},
 {z:[-.62,-.05,.36,.62,1],bg:FIELD,r:[.02,-.07,0],w:[.17,-.02],t:[0,.3],f:.76,m:.86,near:30,far:60,ptr:0},
 {bg:INK,r:[.42,.55,0],w:[-.44,-.02],t:[0,.34],f:.86,m:.82,near:30,far:62,ptr:.5},
 {bg:0xf4f3ec,r:[0,0,0],w:[.42,0],t:[0,.3],f:1,m:.8,near:34,far:70,ptr:.6},
];

const VS=`#version 300 es
precision highp float;
layout(location=0)in vec3 p;layout(location=1)in vec3 n;layout(location=2)in vec2 uv;
layout(location=3)in vec4 a0;layout(location=4)in vec4 a1;layout(location=5)in vec4 a2;layout(location=6)in vec3 a3;
layout(location=7)in vec4 b0;layout(location=8)in vec4 b1;layout(location=9)in vec4 b2;layout(location=10)in vec3 b3;
layout(location=11)in vec4 s;
uniform float T,M,asp,fa,fb,intro,shock,pk;uniform mat3 RT;uniform vec2 sh,ptr,nf;uniform vec3 bg;uniform vec4 qz;uniform float qs;
out vec3 vc;out vec2 vu,ve;out float vt,vf,vz;
vec3 rot(vec4 q,vec3 v){return v+2.*cross(q.xyz,cross(q.xyz,v)+q.w*v);}
vec4 mulq(vec4 a,vec4 b){return vec4(a.w*b.xyz+b.w*a.xyz+cross(a.xyz,b.xyz),a.w*b.w-dot(a.xyz,b.xyz));}
void motion(vec4 A,vec4 B,vec4 Q,float f,out vec3 P,out vec4 q){
  P=A.xyz;q=Q;float k=B.w;
  if(k>.5&&k<1.5){float g=T*(.16+.3/(1.+length(P.xz)*.12))+shock*(.4+s.y);P.xz=mat2(cos(g),sin(g),-sin(g),cos(g))*P.xz;P.y+=sin(T*.5+s.x*40.)*.7;P*=intro*(1.+shock*.35);
    float h=T*(.25+s.y*.6)+shock*4.;q=mulq(vec4(normalize(s.xyz-.5)*sin(h),cos(h)),Q);}
  else if(k>1.5&&k<2.5)P.y=mod(P.y-T*(9.+s.x*5.)+5.,12.)-5.;
  else if(k>2.5&&k<3.5){P.y+=sin(T*.4+s.x*30.)*.6;P.x+=cos(T*.3+s.y*30.)*.5;}
  else if(k>3.5&&k<4.5)P.z+=sin(P.x*.16+T*.8)*.55+cos(P.y*.2+T*.6)*.45;
  else if(k>4.5){float w=clamp((P.y+5.)/11.,0.,1.);P.x+=sin(T*1.1+P.y*.35)*.28*w*w;P.z+=sin(T*.9+P.x*.5)*.3*w;}
  P*=f;
}
void main(){
  float t=clamp(M*1.7-s.x*.7,0.,1.);t=t*t*(3.-2.*t);
  vec3 A,B;vec4 qa,qb;motion(a0,a1,a2,fa,A,qa);motion(b0,b1,b2,fb,B,qb);
  float arc=sin(3.14159*t);
  vec3 c=mix(A,B,t)+(s.xyz-.5)*arc*vec3(9.,7.,11.);
  if(dot(qa,qb)<0.)qb=-qb;vec4 q=normalize(mix(qa,qb,t)+vec4((s.yzx-.5)*arc*1.4,0.));
  vec3 sc=mix(a1.xyz*fa,b1.xyz*fb,t);
  c=RT*c;
  vec4 cc=vec4(c.xy*vec2(3.1716/asp,3.1716),0.,26.-c.z);
  vec2 d=cc.xy/cc.w+sh-ptr;d.x*=asp;float f=exp(-dot(d,d)*16.)*pk;c.xy+=normalize(d+1e-4)*f*1.5;c.z+=f*2.4;
  vec3 w=c+RT*rot(q,p*sc);vec3 nn=RT*rot(q,n);
  float z=26.-w.z;gl_Position=vec4(w.xy*vec2(3.1716/asp,3.1716)+sh*z,(z*1.0033-1.),z);
  if(z<1.5)gl_Position=vec4(0.,0.,5.,1.);
  float li=.5+.5*max(dot(nn,normalize(vec3(-.35,.6,.9))),0.)+.12*max(dot(nn,normalize(vec3(.9,.1,.2))),0.);
  vc=mix(a3,b3,t);float lum=dot(vc,vec3(.3,.6,.1));vf=smoothstep(nf.x,nf.y,z);vec2 qd=(gl_Position.xy/gl_Position.w-qz.xy)/qz.zw;vf=max(vf,qs*smoothstep(1.25,.55,length(qd)));vz=lum;
  vt=n.z>.5?mix(a0.w,b0.w,t)*(1.-arc*.6):0.;
  float ti=s.w;vu=(vec2(mod(ti,8.),floor(ti/8.))+vec2(uv.x,1.-uv.y))/vec2(8.,8.);
  vc*=li;ve=uv;float g=smoothstep(.72,.94,t)*(1.-smoothstep(.94,1.,t));vc+=vec3(.64,.77,.22)*g*.55;
}`;
const FS=`#version 300 es
precision highp float;in vec3 vc;in vec2 vu,ve;in float vt,vf,vz;uniform float bv;uniform sampler2D tx;uniform vec3 bg;out vec4 o;
void main(){vec3 c=vc;vec2 e=min(ve,1.-ve)/fwidth(ve);c+=bv*(1.-smoothstep(0.,1.6,min(e.x,e.y)));if(vt>.02){float k=texture(tx,vu).r;c=mix(c,vz>.4?vec3(.09,.14,.13):vec3(.95,.95,.9),k*vt);}o=vec4(mix(c,bg,vf),1.);}`;
const sh=(t,s)=>{const x=gl.createShader(t);gl.shaderSource(x,s);gl.compileShader(x);if(!gl.getShaderParameter(x,gl.COMPILE_STATUS))console.error(gl.getShaderInfoLog(x));return x};
const pr=gl.createProgram();gl.attachShader(pr,sh(gl.VERTEX_SHADER,VS));gl.attachShader(pr,sh(gl.FRAGMENT_SHADER,FS));gl.linkProgram(pr);
if(!gl.getProgramParameter(pr,gl.LINK_STATUS)){console.error(gl.getProgramInfoLog(pr));document.body.classList.add('nogl')}
gl.useProgram(pr);const U=n=>gl.getUniformLocation(pr,n),u={};['T','M','asp','fa','fb','intro','shock','pk','RT','sh','ptr','nf','bg','qz','qs','bv'].forEach(n=>u[n]=U(n));

// cloud and rain, blended over the board
const WV=`#version 300 es
precision highp float;layout(location=0)in vec4 a;layout(location=1)in vec4 b;
uniform float T,asp,fit,cl,rn;uniform mat3 RT;uniform vec2 sh;out vec2 q;out vec4 k;
void main(){vec2 c=vec2(gl_VertexID&1,gl_VertexID>>1)*2.-1.;q=c;vec3 p=a.xyz;vec2 off;k=vec4(b.x,b.y,b.z,0.);
  if(b.x<.5){p.x+=(1.-cl)*-9.+sin(T*.25+b.y*20.)*.16;p.y+=sin(T*.35+b.z*20.)*.07;off=c*a.w*(.75+.25*cl);k.w=cl;}
  else{float sp=19.+b.y*9.;p.y=6.-mod(T*sp+b.z*60.,10.4);p.x+=(6.-p.y)*.03;off=c*vec2(.013+.015*b.y,.34+.4*b.y);off.x+=off.y*-.03;k.w=rn*step(b.z,rn)*smoothstep(-4.4,-3.6,p.y);}
  vec3 w=RT*(p*fit)+vec3(off*fit,0.);float z=26.-w.z;gl_Position=vec4(w.xy*vec2(3.1716/asp,3.1716)+sh*z,z*1.0033-1.,z);}`;
const WF=`#version 300 es
precision highp float;in vec2 q;in vec4 k;uniform float T;out vec4 o;
float h(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
void main(){if(k.x<.5){vec2 p=q*1.7+k.yz*31.+vec2(T*.05,0.);float f=n(p)*.55+n(p*2.1)*.28+n(p*4.3)*.17;float d=length(q);float a=smoothstep(1.,.28,d+(f-.5)*.75);
    float l=smoothstep(-.9,.8,q.y*.75+q.x*-.25+(f-.5)*1.1+(k.z-.5)*.5);vec3 c=mix(vec3(.21,.28,.34),vec3(.80,.86,.89),l);o=vec4(c,1.)*a*k.w*.62;}
  else{float a=(1.-abs(q.x))*smoothstep(-1.,-.6,q.y)*(1.-smoothstep(-.4,1.,q.y));o=vec4(vec3(.82,.92,.98),1.)*a*k.w*.85;}}`;
const wp=gl.createProgram();gl.attachShader(wp,sh(gl.VERTEX_SHADER,WV));gl.attachShader(wp,sh(gl.FRAGMENT_SHADER,WF));gl.linkProgram(wp);
const wu={};['T','asp','fit','cl','rn','RT','sh'].forEach(n=>wu[n]=gl.getUniformLocation(wp,n));
const puffs=[],PN=small?26:44,DN=small?130:260;
for(let i=0;i<PN;i++){const a=R()*6.283,q=Math.sqrt(R()),x=Math.cos(a)*q*2.5,y=Math.sin(a)*q*.62;puffs.push([cx(1)+x,6.25+y+(1-Math.abs(x)/2.6)*.35,1+Math.sin(a*3)*.7,(1.25-Math.abs(x)*.22)*rr(.75,1.15),0,R(),.5+y*.5+rr(-.1,.1),0])}
puffs.sort((a,b)=>a[2]-b[2]);for(let i=0;i<DN;i++)puffs.push([cx(1)+rr(-1.15,1.15),0,rr(.75,1.9),0,1,R(),R(),0]);

// box
const box=[];[[0,0,1],[0,0,-1],[1,0,0],[-1,0,0],[0,1,0],[0,-1,0]].forEach(n=>{
  const a=n[2]?[n[2],0,0]:n[0]?[0,0,-n[0]]:[1,0,0],b=[n[1]*a[2]-n[2]*a[1],n[2]*a[0]-n[0]*a[2],n[0]*a[1]-n[1]*a[0]];
  [[-1,-1],[1,-1],[1,1],[-1,-1],[1,1],[-1,1]].forEach(([x,y])=>{for(let k=0;k<3;k++)box.push((n[k]+a[k]*x+b[k]*y)/2);box.push(...n,(x+1)/2,(y+1)/2)})});
const buf=d=>{const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,d,gl.STATIC_DRAW);return b};
const bb=buf(new Float32Array(box)),sb=S.map(buf),seed=new Float32Array(N*4);
for(let i=0;i<N;i++)seed.set([R(),R(),R(),tile[i]],i*4);const se=buf(seed);
const vaos=S.slice(0,-1).map((_,i)=>{const v=gl.createVertexArray();gl.bindVertexArray(v);
  const at=(l,n,st,of,dv)=>{gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,n,gl.FLOAT,false,st,of);gl.vertexAttribDivisor(l,dv)};
  gl.bindBuffer(gl.ARRAY_BUFFER,bb);at(0,3,32,0,0);at(1,3,32,12,0);at(2,2,32,24,0);
  [[sb[i],3],[sb[i+1],7]].forEach(([b,l])=>{gl.bindBuffer(gl.ARRAY_BUFFER,b);at(l,4,60,0,1);at(l+1,4,60,16,1);at(l+2,4,60,32,1);at(l+3,3,60,48,1)});
  gl.bindBuffer(gl.ARRAY_BUFFER,se);at(11,4,16,0,1);return v});
const wv=gl.createVertexArray();gl.bindVertexArray(wv);buf(new Float32Array(puffs.flat()));
for(const l of[0,1]){gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,4,gl.FLOAT,false,32,l*16);gl.vertexAttribDivisor(l,1)}
const push=si=>{gl.bindBuffer(gl.ARRAY_BUFFER,sb[si+2]);gl.bufferSubData(gl.ARRAY_BUFFER,0,S[si+2],0,SLOT*F)},pushWet=()=>{gl.bindBuffer(gl.ARRAY_BUFFER,sb[3]);gl.bufferSubData(gl.ARRAY_BUFFER,0,S[3],0,(SLOT+20*JA*JB)*F)};
const tex=gl.createTexture();
function upload(){paintAtlas();gl.bindTexture(gl.TEXTURE_2D,tex);gl.texImage2D(gl.TEXTURE_2D,0,gl.R8,gl.RED,gl.UNSIGNED_BYTE,atlas);atlas.width=atlas.height=1;gl.generateMipmap(gl.TEXTURE_2D);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);const e=gl.getExtension('EXT_texture_filter_anisotropic');if(e)gl.texParameterf(gl.TEXTURE_2D,e.TEXTURE_MAX_ANISOTROPY_EXT,8)}
upload();document.fonts?.load('600 70px "IBM Plex Mono"').then(upload,()=>{});
gl.enable(gl.DEPTH_TEST);gl.enable(gl.CULL_FACE);

document.addEventListener('focusin',e=>{const q=e.target.closest('.sc');if(q&&e.target.matches(':focus-visible')&&e.target.id!=='mname'&&e.target.id!=='mwho'){const i=secs.indexOf(q);if(Math.abs(P-i)>.3)scrollTo(0,i?tops[i]+H*.35:0)}});
cv.addEventListener('webglcontextlost',e=>{e.preventDefault();lost=true;document.body.classList.add('nogl');tx3.forEach(t=>{t.style.opacity='';t._o=-1})});
cv.addEventListener('webglcontextrestored',()=>location.reload());
// step the picture quality down on slow machines
let lost=false,scale=1,lvl=0,sum=0,cnt=0;
const govern=ms=>{if(location.hash==='#full'||ms>1500||performance.now()-t0<3000)return;sum+=ms;if(++cnt<45&&sum<2500)return;const a=sum/cnt;sum=cnt=0;if(a>36&&lvl<2){scale=[1,.75,.55][++lvl];size()}};
let W,H,tops=[],end=0;
function size(){W=cv.clientWidth||innerWidth;H=cv.clientHeight||innerHeight;let d=Math.min(devicePixelRatio||1,small?1.75:2);d*=Math.min(1,Math.sqrt(3.7e6/(W*H*d*d)))*scale;
  const w=Math.round(W*d),h=Math.round(H*d);if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h}gl.viewport(0,0,w,h);
  tops=secs.map(s=>s.getBoundingClientRect().top+scrollY);const l=secs.at(-1);end=tops.at(-1)+l.offsetHeight}
size();addEventListener('resize',size);addEventListener('load',size);
const goal=()=>{let P=0;for(let i=1;i<tops.length;i++)P+=Math.min(1,Math.max(0,(scrollY+H-tops[i])/(H*.96)));return calm?Math.round(P):P};
let P=goal(),hold=0,holdT=0,shock=0,px=0,py=0,tx=9,ty=9,t0=performance.now(),last=t0,T=0;
addEventListener('pointermove',e=>{tx=e.clientX/W*2-1;ty=1-e.clientY/H*2},{passive:true});
document.documentElement.addEventListener('pointerleave',()=>{tx=ty=9});
secs[0].addEventListener('click',e=>{if(!calm&&!e.target.closest('a,button,input'))shock=1});
const hb=document.getElementById('hold');
let lastOff=0,vel=0;
if(hb){const on=e=>{if(e.type==='keydown'&&e.key!==' '&&e.key!=='Enter')return;if(e.type==='keydown')e.preventDefault();holdT=1;hb.classList.add('on')},off=()=>{if(holdT&&!calm)shock=.7;lastOff=performance.now();holdT=0;hb.classList.remove('on')};
  hb.addEventListener('click',e=>{if(e.detail===0&&performance.now()-lastOff>300){on(e);setTimeout(off,2500)}});hb.addEventListener('pointerdown',on);hb.addEventListener('keydown',on);hb.addEventListener('contextmenu',e=>e.preventDefault());['pointerup','pointercancel','blur'].forEach(x=>addEventListener(x,off));hb.addEventListener('keyup',off);hb.addEventListener('blur',off)}
// ---- the board you can drag, and the storm that moves it ----
const FX=window.FX={P:0,qr:null,tick:[],words(name,who){const v=[name,'ask '+who,name+' (2)',who+' knows','where is '+who+'?','copy of '+name,who+"'s tab",name];
  for(let i=18,k=0;i<WORDS.length;i++)if(!isErr(i)&&i%4!==1)WORDS[i]=v[k++%v.length].slice(0,26);upload();shock=1.6}};
let cam=null,boardOn=-1,grab=null,cloud=0,rain=0,rt=-1,told='';
const msg=document.getElementById('rainmsg');
const say=t=>{if(told!==t&&msg){told=t;msg.textContent=t;msg.classList.remove('pop');void msg.offsetWidth;msg.classList.add('pop')}};
function proj(x,y,z){const m=cam.M3,f=cam.fit,a=[x*f,y*f,z*f],w=[0,1,2].map(i=>m[i]*a[0]+m[3+i]*a[1]+m[6+i]*a[2]),d=26-w[2];return[(w[0]*3.1716/cam.asp/d+cam.sx+1)/2*W,(1-(w[1]*3.1716/d+cam.sy))/2*H]}
function pickAt(px2,py2,zl){const m=cam.M3,dx=(px2/W*2-1-cam.sx)*cam.asp/3.1716,dy=(1-py2/H*2-cam.sy)/3.1716,z=(zl*cam.fit-26*m[8])/(m[6]*dx+m[7]*dy-m[8]),p=[dx*z,dy*z,26-z];
  return[(m[0]*p[0]+m[1]*p[1]+m[2]*p[2])/cam.fit,(m[3]*p[0]+m[4]*p[1]+m[5]*p[2])/cam.fit]}
const jobAt=(x,y)=>{if(boardOn<0)return null;const[a,b]=pickAt(x,y,.55);return live[boardOn].find(j=>Math.abs(a-j.x)<JW/2&&Math.abs(b-j.y)<j.h/2)||null};
const down=e=>{if(boardOn===1&&rt<4.4)return;if(e.target.closest('a,button,input')||e.button>0)return;const j=jobAt(e.clientX,e.clientY);if(!j)return;e.preventDefault();const[a,b]=pickAt(e.clientX,e.clientY,1.25);grab={j,ox:j.x-a,oy:j.y-b,b:boardOn};j.drag=true;document.body.classList.add('grabbing');document.body.classList.add('dragged')};
addEventListener('pointerdown',down);
addEventListener('touchstart',e=>{const t=e.touches[0];if(e.touches.length===1&&!e.target.closest('a,button,input')&&jobAt(t.clientX,t.clientY))e.preventDefault()},{passive:false});
addEventListener('pointermove',e=>{if(grab){const[a,b]=pickAt(e.clientX,e.clientY,1.25);grab.j.x=Math.max(-5,Math.min(7.2,a+grab.ox));grab.j.y=Math.max(-3.8,Math.min(3.6,b+grab.oy))}else if(e.pointerType==='mouse'&&boardOn>=0)document.body.classList.toggle('grab',!!jobAt(e.clientX,e.clientY)&&!e.target.closest('a,button'));else document.body.classList.remove('grab')},{passive:true});
const sayBoard=t=>{const m=document.getElementById('boardmsg');if(m){m.textContent=t;m.classList.remove('pop');void m.offsetWidth;m.classList.add('pop')}};
function settle(st,to,first){st.forEach((q,i)=>{if(q.d===to[i])return;if(i===first){q.d=to[i];return}setTimeout(()=>{q.d=to[i]},calm?0:180+Math.max(0,q.d-(first>=0?to[first]:0))*230)})}
const drop=()=>{if(!grab)return;const j=grab.j,b=grab.b,st=live[b],i=st.indexOf(j),old=j.d;grab=null;j.drag=false;document.body.classList.remove('grabbing');
  const d=Math.max(0,Math.min(4,Math.round((j.x+3.9)/2.5)));if(d===old)return;
  const want=st.map(q=>q.d);want[i]=d;const c=cascade(want,i,b?[1]:[]),tell=b?say:sayBoard;
  if(!c.days){tell(cascadeSays(c.why,i));return}
  settle(st,c.days,i);if(!b)live[1].forEach((q,k)=>{q.d=c.days[k]});
  tell(c.moved?`${c.moved} job${c.moved>1?'s':''} followed it. No crew booked twice.`:`${j.n} moved to ${['Monday','Tuesday','Wednesday','Thursday','Friday'][d]}. Every screen has it.`)};
addEventListener('pointerup',drop);addEventListener('pointercancel',drop);addEventListener('blur',drop);
let plan=null;
function weather(X,dt){
  if(X<2.62||X>3.75){if(rt>=0||cloud>0){rt=-1;cloud=rain=0;plan=null;live[1].forEach((q,i)=>{q.r=live[0][i].r;q.d=live[0][i].d;q.drag=false});easeJobs(1,0,true);push(1);if(soak(0))pushWet();if(msg)msg.textContent=told=''}return}
  if(rt<0&&X>2.9)rt=0;if(rt<0)return;
  rt+=calm?9:dt;
  const s=t=>{t=Math.min(1,Math.max(0,t));return t*t*(3-2*t)};
  cloud=s(rt/1.5);rain=s((rt-1.1)/.6)*(1-.62*s((rt-6)/3));
  const f=(rt-1.45)/.42;if(soak(Math.max(0,Math.min(5,f))))pushWet();
  if(!plan){const now=live[1].map(q=>q.d),c=cascade(now,-1,[1],true);plan={from:now,to:c.days,n:c.moved}}
  // the rain moves Tuesday; each job it lands on moves the next one along
  if(rt<4.4)live[1].forEach((j,i)=>{if(j.d!==plan.to[i]&&rt>(plan.from[i]===1?1.45+.42*(j.r+.75):2.25+(plan.from[i]-1)*.5))j.d=plan.to[i]});
  else if(!plan.told){plan.told=true;live[1].forEach((j,i)=>j.d=plan.to[i]);say(plan.to.some(d=>d>4)?'Friday is full, so the last job rolls to next week.':plan.n?`${plan.n} job${plan.n>1?'s':''} moved. Nobody booked twice. Nobody called Dave.`:'Nothing on Tuesday. Nothing to move.')}
}
const mx=(a,b,t)=>a+(b-a)*t,ez=t=>t*t*(3-2*t);
let lightNow=null;
function frame(now){
  requestAnimationFrame(frame);
  const raw=now-last,dt=Math.min(.05,raw/1000);last=now;
  if(lost||scrollY>end||document.hidden)return;govern(raw);
  if(!calm)T+=dt;
  const g=goal(),k=1-Math.exp(-dt*7);vel+=((calm?0:g-P)-vel)*k;P+=(g-P)*(calm?1:k);hold+=(holdT-hold)*(1-Math.exp(-dt*(holdT?2.6:4)));shock*=Math.exp(-dt*2.2);
  if(tx<5){px+=((px>5?tx:tx)-px)*k;py+=(ty-py)*k}
  const X=Math.min(S.length-1.0001,Math.max(P,Math.min(1,hold*1.04)*(P<1?1:0))),i=Math.floor(X),m=X-i,e=ez(m),A=L[i],B=L[i+1],tall=W/H<.95;
  const bga=hex(A.bg),bgb=hex(B.bg),bt=ez(Math.min(1,Math.max(0,m*1.6-.3))),bg=bga.map((v,j)=>mx(v,bgb[j],bt));
  const sa=tall?A.t:A.w,sbb=tall?B.t:B.w,q=Math.min(1,W/H/1.75);
  const fit=o=>tall?(o===L[0]||o===L[1]?.8:o.m*.52*Math.min(1.5,W/H/.46)*(o===L[4]&&H<640?.75:1)):o.f*(o===L[0]||o===L[1]?1:Math.max(.72,q));
  const sway=calm?0:Math.sin(T*.35)*.09,rx=mx(A.r[0],B.r[0],e)-(tx<5&&X<3.6?py*.06:0)+vel*.1,rY=mx(A.r[1],B.r[1],e)*(tall?.7:1)+(tx<5?px*.1:0)+sway*(X>.9?1:0),rz=mx(A.r[2],B.r[2],e)+vel*.07;
  const cxx=Math.cos(rx),sx=Math.sin(rx),cy=Math.cos(rY),sy=Math.sin(rY),cz=Math.cos(rz),sz=Math.sin(rz);
  // Rx * Ry * Rz, column major
  const M3=[cy*cz,cxx*sz+sx*sy*cz,sx*sz-cxx*sy*cz,-cy*sz,cxx*cz-sx*sy*sz,sx*cz+cxx*sy*sz,sy,-sx*cy,cxx*cy];
  gl.clearColor(...bg,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
  gl.uniform1f(u.T,T);gl.uniform1f(u.M,m);gl.uniform1f(u.asp,W/H);gl.uniform1f(u.fa,fit(A));gl.uniform1f(u.fb,fit(B));
  const it=Math.min(1,(now-t0)/1900);gl.uniform1f(u.intro,calm?1:1-Math.pow(1-it,4)*.96);gl.uniform1f(u.shock,shock);gl.uniform1f(u.pk,calm||tx>5?0:mx(A.ptr,B.ptr,e));
  gl.uniformMatrix3fv(u.RT,false,M3);gl.uniform2f(u.sh,mx(sa[0],sbb[0],e),mx(sa[1],sbb[1],e));gl.uniform2f(u.ptr,px,py);gl.uniform2f(u.nf,mx(A.near,B.near,e),mx(A.far,B.far,e));gl.uniform3f(u.bg,...bg);gl.uniform1f(u.bv,X>1.4&&X<4.6?0:.13);
  const z0=[0,0,1,1,0],za=!(tall&&i>1)&&A.z||z0,zb=!(tall&&i>0)&&B.z||z0,tz=i===0&&tall?[0,-.55,1.3,.62,.95]:za,tb=i===0&&tall?[-.1,.6,1.2,.36,.95]:i===1&&tall?z0:zb,zz=(i===1&&tall?[-.1,.6,1.2,.36,.95]:tz),zp=m<.5?zz:tb;
  gl.uniform4f(u.qz,zp[0],zp[1],zp[2],zp[3]);gl.uniform1f(u.qs,zp[4]*Math.abs(m-.5)*2);
  tx3.forEach((e,j)=>{const d=P-j,o=e.contains(document.activeElement)&&document.activeElement.matches(':focus-visible')?1:d<0?Math.max(0,1+d*2.6):Math.max(0,1-d*3.2);if(e._o!==o){e._o=o;e.style.opacity=o;e.style.pointerEvents=o<.3?'none':''}});
  // crew boards
  cam={M3,sx:mx(sa[0],sbb[0],e),sy:mx(sa[1],sbb[1],e),fit:mx(fit(A),fit(B),e),asp:W/H};
  const near=Math.round(X);boardOn=(near===2||near===3)&&Math.abs(X-near)<.14?near-2:-1;
  if(X>1.5&&X<4){if(easeJobs(0,dt))push(0);weather(X,dt);if(easeJobs(1,dt))push(1)}
  FX.P=X;if(X>3.2&&X<4.8){const hw=(SCENE_DATA.qr.length+5)*.18,p=proj(-hw,hw,0),q2=proj(hw,-hw,0);FX.qr={x:(p[0]+q2[0])/2,y:(p[1]+q2[1])/2,s:q2[0]-p[0]}}
  FX.tick.forEach(f=>f(X,dt,tall));
  gl.bindVertexArray(vaos[i]);gl.drawArraysInstanced(gl.TRIANGLES,0,36,N);
  if(cloud>.01&&X>2.5&&X<3.7){gl.useProgram(wp);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(false);gl.disable(gl.CULL_FACE);
    gl.uniform1f(wu.T,T);gl.uniform1f(wu.asp,W/H);gl.uniform1f(wu.fit,cam.fit);gl.uniform1f(wu.cl,cloud);gl.uniform1f(wu.rn,rain);gl.uniformMatrix3fv(wu.RT,false,M3);gl.uniform2f(wu.sh,cam.sx,cam.sy);
    gl.bindVertexArray(wv);gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,puffs.length);gl.depthMask(true);gl.disable(gl.BLEND);gl.enable(gl.CULL_FACE);gl.useProgram(pr)}
  window.headerScene?.(bg);const li=bg[0]*.3+bg[1]*.6+bg[2]*.1>.5;if(li!==lightNow){lightNow=li;document.body.classList.toggle('on-light',li)}
}
requestAnimationFrame(frame);
}

// words rise in when their section arrives
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting)e.target.classList.add('in')}),{threshold:.6});
document.querySelectorAll('.rise').forEach(h=>{const w=h.textContent.trim().split(/\s+/);h.setAttribute('aria-label',w.join(' '));
  h.innerHTML=w.map((x,i)=>`<span class="w" aria-hidden="true"><i style="--i:${i}">${x.replace(/&/g,'&amp;').replace(/</g,'&lt;')}</i></span>`).join(' ')});
document.querySelectorAll('.sc .pin,.see').forEach(e=>io.observe(e));
}
