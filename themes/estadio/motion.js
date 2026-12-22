// THE MATCH. A small football simulation is played once, when the wallpaper opens, with a fixed
// seed. The side with the ball keeps its shape, looks for space and passes to whoever is free. The
// other side sends its nearest man at the ball and marks everybody else, always between his man and
// the goal. Red attacks to the right and blue to the left. The last seconds lead everybody back to
// the first positions, so the 120 s track closes and every frame just reads it.
const RATE=20,STEPS=JOURNEY*RATE,SEEDS={1920:179,2562:225,3840:234};
const DEEP=26.4,CLOSE=11.9,KICKOFF=.5,span=(W,d)=>W*.5*d/LENS*.92,rowAt=y=>EYE/(y-HORIZON);
// Places in the team: [how far up the pitch, -1 to 1, and across it, 0 far to 1 near].
const SHAPES={
 7:[[-.66,.26],[-.66,.74],[-.14,.04],[-.24,.50],[-.12,.96],[.46,.28],[.46,.72]],
 8:[[-.68,.16],[-.76,.50],[-.68,.84],[-.10,.04],[-.20,.50],[-.10,.96],[.46,.28],[.46,.72]],
 10:[[-.72,.16],[-.78,.50],[-.72,.84],[-.20,.02],[-.26,.36],[-.26,.66],[-.20,.98],[.46,.14],[.56,.50],[.46,.86]]
};
const LYING=1.15,arc=T=>min(4.3,.92*T*T),lobTime=l=>max(1.5,min(2.7,1.15+l*.09)),rollTime=l=>max(.72,l/5.8);
const gap=(a,b)=>Math.hypot(a.x-b.x,a.d-b.d),ahead=team=>team?-1:1;
// o: team, role, pos and vel of everybody (the referee is last), t0, and who has the ball (holder)
// or where it is flying (air). end: {t, pos, vel, who} is the state to arrive at.
function simulate(W,random,o){
 const rnd=(a,b)=>mix(a,b,random()),n=(o.team.length-1)/2,shape=SHAPES[n],{end}=o;
 const all=o.team.map((team,i)=>({i,team,role:o.role[i],x:o.pos[i][0],d:o.pos[i][1],vx:o.vel[i][0],vd:o.vel[i][1],tx:o.pos[i][0],td:o.pos[i][1],next:o.t0+rnd(0,.8),pace:1.8,mark:-1})),ref=all[n*2],men=all.slice(0,n*2);
 const touches=[],log=all.map(()=>[[],[]]),steps=o.steps,dt=o.dt;
 let held=null,air=null,attack=0,presser=null,helper=null,previous=null,passes=0,lunge=null,calm=o.t0,since=o.t0;
 const slides=[],own=[0,0],down=(p,t)=>p.slide!==undefined&&t<p.slide+LYING;
 const turn=(team,t)=>{attack=team;since=t;passes=0;for(const m of men)m.next=min(m.next,t+rnd(0,.35))};
 // The longer one side keeps the ball, the harder the other goes for it.
 const eager=t=>sat(smooth(2.5,8.5,t-since)+(own[attack]-own[1-attack])*.07);
 const clip=(x,d)=>{d=max(CLOSE,min(DEEP,d));const s=span(W,d);return {x:max(-s,min(s,x)),d}};
 const receive=(p,t,kind='foot')=>{held={p,r:t,kind,ready:t+rnd(.45,.95)};air=null;if(p.team!==attack)turn(p.team,t);
  // Will somebody go for the ball during this touch? Then the dribbler keeps it until he comes.
  const want=eager(t),dice=random();if(kind==='foot'&&t>since+1)held.duel=t>calm+2.6&&dice<.05+.62*want?'slide':dice>.96-.34*want?'stand':undefined};
 const ball=t=>air?{x:mix(air.from.x,air.to.x,sat((t-air.s)/air.T)),d:mix(air.from.d,air.to.d,sat((t-air.s)/air.T))}:{x:held.p.x,d:held.p.d};
 // Distance from the rivals to the line of a pass: small means it can be cut out.
 const lane=(a,b,T,rivals)=>{
  const X=b.x-a.x,D=b.d-a.d,l2=X*X+D*D+.01;let v=9;
  for(const q of rivals){const u=max(.12,min(1,((q.x-a.x)*X+(q.d-a.d)*D)/l2));v=min(v,Math.hypot(q.x-a.x-X*u,q.d-a.d-D*u)-.45*u*T)}
  return v
 };
 const open=(p,rivals)=>{let v=9;for(const q of rivals)v=min(v,gap(p,q));return v};
 const release=(t,to,who,meant,T,loft,kind)=>{
  touches.push({p:held.p.i,r:held.r,s:t,kind:held.kind,loft});previous=held.p;held.p.next=t;
  air={from:{x:held.p.x,d:held.p.d},to,who,meant,s:t,T,kind,loft};held=null;passes++
 };
 function decide(t){
  const {p,r,kind}=held,head=kind==='head',mates=men.filter(m=>m.team===p.team&&m!==p),rivals=men.filter(m=>m.team!==p.team),dir=ahead(p.team),age=t-r,left=end?end.t-t:1e9;
  // The journey ends with a ball to the man who had it in the first frame.
  if(left<3.4){
   const goal=all[end.who];
   if(p===goal){let m=mates[0];for(const q of mates)if(gap(p,q)<gap(p,m))m=q;return release(t,clip(m.x,m.d),m,m,.72,false,'foot')}
   const l=Math.hypot(end.pos[end.who][0]-p.x,end.pos[end.who][1]-p.d),loft=l>6.5,T=min(left,loft?lobTime(l):rollTime(l));
   if(left<=T+dt)release(t,{x:end.pos[end.who][0],d:end.pos[end.who][1]},goal,goal,left,loft,'foot');
   return
  }
  let thief=null,near=9;for(const q of rivals){const l=gap(p,q);if(l<near){near=l;thief=q}}
  const want=eager(t);
  // SLIDE TACKLE. It starts a stride away; when the boot arrives the ball runs loose to a team
  // mate, or he gets up and takes it himself. Sometimes the dribbler skips over it.
  if(lunge){
   if(t<lunge.hit)return;
   const q=lunge.p,won=lunge.won;slides.push({p:q.i,t,v:p.i,won});lunge=null;calm=t;p.stun=t+.55;
   if(!won){held.duel=undefined;held.ready=t+.45;return}
   let who=q,l=7.5;if(random()<.6)for(const m of rivals){const e=gap(m,p);if(m!==q&&e>1.8&&e<l&&open(m,mates)>.9){l=e;who=m}}
   const to=who===q?clip(q.x+q.vx*.25-dir*.4,q.d+q.vd*.25):clip(who.x,who.d);
   release(t,to,who,who,who===q?1.22:max(.6,l/5.2),false,'foot');return turn(q.team,t)
  }
  if(age>2.4||left<8)held.duel=undefined;
  if(held.duel==='slide'&&age>.45&&thief===presser&&near>.70&&near<2.0){
   lunge={p:thief,hit:t+.32,won:random()<.84};thief.slide=lunge.hit;return
  }
  // A standing tackle: the presser pokes the ball away and leaves with it.
  if(held.duel==='stand'&&age>.6&&near<.95){turn(thief.team,t);return release(t,clip(thief.x+(thief.x-p.x)*.8-dir*.5,thief.d+(thief.d-p.d)*.4),thief,null,.34,false,'foot')}
  if(!head&&(t<held.ready||held.duel))return;
  held.ready=t+.15;
  let best=null,score=-1e9;
  for(const m of mates)for(const loft of head?[false]:[false,true]){
   let l=gap(p,m);const T=loft?lobTime(l):rollTime(l),to=clip(m.x+m.vx*T*.7+(loft?dir*.5:0),m.d+m.vd*T*.7);l=gap(p,to);
   if(l<2.4||l>(head?8:loft?5+W/280:9.5)||loft&&l<5.5||t+T>(end?end.t-2.5:1e9))continue;
   const free=open(to,rivals),line=loft?1.1:lane(p,to,T,rivals);
   const v=min(max(line,-.6),1.2)*.9+min(free,2.4)*.55+dir*(to.x-p.x)*.075-abs(l-(loft?9:5.2))*.09-(m===previous?.75:0)+(loft?-1.05+.45*(passes%4===3):0)+rnd(0,.75);
   if(v>score){score=v;best={m,to,T,loft,free,line,l}}
  }
  // A header is played on at once. With nobody to find, he brings the ball down instead.
  if(!best){held.kind='foot';return}
  if(head)t=r;else if(score<2.35-age*.75-(near<1.25?.55:0))return;
  const {m,to,T,loft,line}=best;let who=m,at=to,time=T;
  if(!loft){
   // Cut out by a rival who reaches the line first.
   if(line<.34&&random()<.35+.5*want){
    let q=null,v=9,U=.6;for(const r of rivals){const u=max(.25,min(.95,((r.x-p.x)*(to.x-p.x)+(r.d-p.d)*(to.d-p.d))/(best.l*best.l))),e=Math.hypot(r.x-mix(p.x,to.x,u),r.d-mix(p.d,to.d,u));if(e<v){v=e;q=r;U=u}}
    who=q;at={x:mix(p.x,to.x,U),d:mix(p.d,to.d,U)};time=max(.45,T*U)
   }
  }else if(random()<.32+.4*want){let q=null,v=2.1;for(const r of rivals){const e=gap(r,to);if(e<v){v=e;q=r}}if(q)who=q}
  release(t,at,who,m,time,loft,loft&&random()<.45&&t+time<(end?end.t-6:1e9)?'head':'foot')
 }
 // Who marks whom. A man keeps his mark unless someone else is clearly better placed.
 function assign(t){
  const focus=air?air.to:held.p,lead=air?air.meant||air.who:held.p,defence=men.filter(m=>m.team!==attack),others=men.filter(m=>m.team===attack&&m!==lead);
  let v=1e9,first=null;for(const q of defence){if(down(q,t))continue;const l=gap(q,focus)-(q===presser?.7:0);if(l<v){v=l;first=q}}
  first=first||defence[0];presser=first;const pairs=[];
  for(const q of defence)if(q!==first)for(const m of others)pairs.push([gap(q,m)-(q.mark===m.i?1.3:0),q,m]);
  pairs.sort((a,b)=>a[0]-b[0]);const busy=new Set();
  for(const [,q,m] of pairs)if(!busy.has(q)&&!busy.has(m)){busy.add(q);busy.add(m);q.mark=m.i}
  first.mark=-1;
  // The next nearest man leaves his mark a little to close on the ball.
  helper=null;v=5.5;if(held&&t>held.r+.5)for(const q of defence)if(q!==first){const l=gap(q,focus);if(l<v){v=l;helper=q}}
 }
 // A supporter picks a free spot around his place in the shape, which moves with the ball.
 function offer(p,t,b){
  const dir=ahead(p.team),[u,v]=shape[p.role],bu=dir*b.x/span(W,b.d),by=HORIZON+EYE/b.d,rivals=men.filter(m=>m.team!==p.team),mates=men.filter(m=>m.team===p.team&&m!==p),dash=random()<.28;
  let best=null,score=-1e9;
  for(let k=0;k<12;k++){
   const y=mix(mix(650,995,v),by,.18)+rnd(-85,85),d=rowAt(max(648,min(1010,y))),f=max(-.93,min(.93,u*.80+bu*.42+rnd(-.20,.20)+(dash?.30:0))),q=clip(dir*f*span(W,d),d),l=gap(q,b),run=gap(q,p);
   let s=min(open(q,rivals),2.4)*.75+min(lane(b,q,.8,rivals),1)*.6-max(0,3-l)*1.1-max(0,run-6)*.4-max(0,1.6-run)*.5+rnd(0,.4);
   for(const m of mates)s-=max(0,2.5-Math.hypot(m.tx-q.x,m.td-q.d))*.6;
   if(s>score){score=s;best=q}
  }
  p.tx=best.x;p.td=best.d;p.pace=dash?2.75:rnd(1.5,2.3);p.next=t+rnd(1.1,2.3)
 }
 if(o.holder!==undefined){attack=all[o.holder].team;receive(all[o.holder],o.t0)}
 else{attack=all[o.air.who].team;air={...o.air,who:all[o.air.who],meant:all[o.air.who],s:o.t0,kind:'foot',loft:true};touches.push({p:-1,r:o.t0,s:o.t0,from:o.air.start,kind:'foot',loft:true})}
 for(let tick=0;tick<=steps;tick++){
  const t=o.t0+tick*dt;
  all.forEach((p,i)=>{log[i][0].push(p.x);log[i][1].push(p.d)});
  if(air&&t>=air.s+air.T-1e-6){
   const {who,kind}=air,r=air.s+air.T;
   if(end&&r>=end.t-.01)break;
   receive(who,r,kind);
   // The warm-up stops at a clean reception: that is the first frame of the journey.
   if(!end&&t>o.t0+14&&kind==='foot'&&t>calm+2)return {pos:all.map(p=>[p.x,p.d]),vel:all.map(p=>[p.vx,p.vd]),who:who.i}
  }
  own[attack]+=dt;
  if(held)decide(t);
  if(tick%4===0||!presser)assign(t);
  const b=ball(t),dirA=ahead(attack),goal={x:dirA*(span(W,19)+4),d:19},left=end?end.t-t:1e9;
  for(const p of all){
   let X=p.tx,D=p.td,pace=p.pace,soft=2.2;
   if(p===ref){
    const side=b.x>0?-1:1;X=b.x+side*2.7;D=max(CLOSE+1.5,min(DEEP-1,b.d+(b.d>20?-2.6:2.6)));pace=1.9;soft=.9
   }else if(held&&p===held.p){
    // Dribble upfield, away from the nearest rival and from the edges of the picture.
    let q=null,v=9;for(const m of men)if(m.team!==p.team&&gap(m,p)<v){v=gap(m,p);q=m}
    const u=dirA*p.x/span(W,p.d),w=v<2.6?(2.6-v)*.75:0,l=v+.01;
    let x=dirA*(1-1.7*smooth(.62,.92,u)),d=(p.d<14?1:p.d>24.5?-1:0)*.7;
    x+=(p.x-q.x)/l*w*.8;d+=(p.d-q.d)/l*w+(abs(p.d-q.d)<.2?(p.d>19?-.5:.5)*w:0);
    const e=Math.hypot(x,d)+.01;X=p.x+x/e*2;D=p.d+d/e*2;pace=v<1.3?2.2:1.9
   }else if(air&&(p===air.who||p===air.meant)){
    X=air.to.x;D=air.to.d;const l=Math.hypot(X-p.x,D-p.d),rest=max(.12,air.s+air.T-t);if(p!==air.who){X+=dirA*-.7}pace=max(.9,min(3.4,l/rest*1.1));soft=5
   }else if(p.team!==attack){
    if(p===presser){
     const f=air?air.to:held.p,l=gap(goal,f);X=f.x+(goal.x-f.x)/l*.62+(held?held.p.vx*.25:0);D=f.d+(goal.d-f.d)/l*.62+(held?held.p.vd*.25:0);pace=2.9;soft=3
    }else if(p.mark>=0){
     const m=all[p.mark],g=gap(goal,m)+.01,l=gap(b,m)+.01,x=(goal.x-m.x)/g*.8+(b.x-m.x)/l*.45,d=(goal.d-m.d)/g*.8+(b.d-m.d)/l*.45,e=Math.hypot(x,d)+.01,room=mix(1.0,1.75,smooth(4,12,l));
     X=m.x+m.vx*.3+x/e*room;D=m.d+m.vd*.3+d/e*room;pace=2.8;soft=2.6;
     if(p===helper&&held){const h=held.p,k=gap(p,h)+.01;X=mix(X,h.x+(p.x-h.x)/k*1.15,.6);D=mix(D,h.d+(p.d-h.d)/k*1.15,.6)}
    }
   }else{
    const arrived=Math.hypot(p.tx-p.x,p.td-p.d)<.5;
    if(t>p.next||arrived&&t>p.next-.8)offer(p,t,b);X=p.tx;D=p.td;pace=p.pace
   }
   let vx,vd;const lock=end?smooth(7.5,1.6,left):0;
   if(lock>0){const k=1-lock;X=mix(end.pos[p.i][0]-end.vel[p.i][0]*min(left,.6),X,k);D=mix(end.pos[p.i][1]-end.vel[p.i][1]*min(left,.6),D,k);pace=mix(max(pace,min(3.3,Math.hypot(X-p.x,D-p.d)/max(.5,left-.3)*1.15)),pace,k)}
   if(p.stun>t)pace=min(pace,.8);
   const c=clip(X,D);X=c.x-p.x;D=c.d-p.d;const l=Math.hypot(X,D)+1e-6,v=min(pace,l*soft);vx=X/l*v;vd=D/l*v;
   if(end&&left<.8){const k=smooth(.8,.2,left);vx=mix(vx,end.vel[p.i][0],k);vd=mix(vd,end.vel[p.i][1],k)}
   for(const q of all)if(q!==p){const x=p.x-q.x,d=p.d-q.d,l=Math.hypot(x,d*.8)+.01,r=p===ref||q===ref?1.5:held&&(p===held.p||q===held.p)?.80:1.05;if(l<r){const k=(r-l)/r*3.4;vx+=x/l*k;vd+=d/l*k}}
   let grip=6,top=9;
   if(down(p,t)){
    // Lunge at the ball, slide on, lie for a moment, get up.
    const u=t-p.slide,q=lunge&&lunge.p===p?held.p:null;top=30;grip=12;
    if(q){const x=q.x+q.vx*.2-p.x,d=q.d+q.vd*.2-p.d,e=Math.hypot(x,d)+.01,v=min(4.3,e/max(.08,-u)*.85);vx=x/e*v;vd=d/e*v}
    else{const e=Math.hypot(p.vx,p.vd)+.01,v=min(e,3.5*exp(-3.9*max(0,u)));vx=p.vx/e*v;vd=p.vd/e*v}
   }
   let ax=(vx-p.vx)*grip,ad=(vd-p.vd)*grip;const a=Math.hypot(ax,ad);if(a>top){ax*=top/a;ad*=top/a}
   p.ax=ax;p.ad=ad
  }
  for(const p of all){
   p.vx+=p.ax*dt;p.vd+=p.ad*dt;const s=Math.hypot(p.vx,p.vd),limit=down(p,t)?4.4:3.4;if(s>limit){p.vx*=limit/s;p.vd*=limit/s}
   const c=clip(p.x+p.vx*dt,p.d+p.vd*dt);p.vx=(c.x-p.x)/dt;p.vd=(c.d-p.d)/dt;p.x=c.x;p.d=c.d
  }
 }
 if(!end)return null;
 // The little that is missing at the end is spread over the last two seconds.
 log.forEach((v,i)=>v.forEach((list,k)=>{const miss=end.pos[i][k]-list[steps],from=2/dt;for(let j=0;j<=steps;j++)list[j]+=miss*smooth(steps-from,steps,j)}));
 return {log,touches,slides,steps,dt}
}
// Gaussian blur, on a closed track or between fixed ends.
function round(v,sigma,loop=true){
 const r=Math.ceil(sigma*2.6),k=[];let sum=0;for(let i=-r;i<=r;i++){const g=exp(-i*i/(2*sigma*sigma));k.push(g);sum+=g}
 const n=v.length,out=new Float32Array(n);
 for(let i=0;i<n;i++){let q=0;for(let j=-r;j<=r;j++)q+=k[j+r]*v[loop?(i+j+n)%n:max(0,min(n-1,i+j))];out[i]=q/sum}
 return out
}
// Value of a track at any time. The match repeats every 120 s; a play made by a click does not.
function read(M,v,t){
 const n=v.length;
 if(M.loop){const x=mod(t,JOURNEY)*RATE,i=floor(x)%n;return mix(v[i],v[(i+1)%n],x-floor(x))}
 const x=max(0,min(n-1.0001,(t-M.t0)/M.dt)),i=floor(x);return mix(v[i],v[i+1],x-i)
}
// Speed, facing and stride of everybody, from where they go and where the ball is.
function animate(M,base){
 const {all,touches,loop,dt}=M,n=all[0].x.length,at=i=>loop?(i+n)%n:max(0,min(n-1,i)),time=i=>loop?i/RATE:M.t0+i*dt;
 for(const p of all){
  p.vx=new Float32Array(n);p.vd=new Float32Array(n);p.speed=new Float32Array(n);
  for(let i=0;i<n;i++){const a=at(i+1),b=at(i-1),h=(loop?2:max(1,a-b))*dt;p.vx[i]=(p.x[a]-p.x[b])/h;p.vd[i]=(p.d[a]-p.d[b])/h;p.speed[i]=Math.hypot(p.vx[i],p.vd[i])}
  p.speed=round(p.speed,2,loop);p.fx=p.vx;p.fd=p.vd;p.gait=new Float64Array(n+1)
 }
 const bx=new Float32Array(n),bd=new Float32Array(n);
 for(let i=0;i<n;i++){const b=flying(M,time(i),true);bx[i]=b[0];bd[i]=b[1]}
 const lookX=round(bx,4,loop),lookD=round(bd,4,loop);
 all.forEach((p,i)=>{
  const fx=Float32Array.from(p.vx),fd=Float32Array.from(p.vd);
  // Slow men watch the ball; fast men look where they run.
  for(let k=0;k<n;k++){const X=lookX[k]-p.x[k],D=lookD[k]-p.d[k],l=Math.hypot(X,D)+.4,g=1.3*(1-smooth(.6,1.7,p.speed[k]));fx[k]+=X/l*g;fd[k]+=D/l*g}
  touches.forEach((e,q)=>{
   if(e.p!==i)return;
   const next=touches[(q+1)%touches.length],before=touches[(q+touches.length-1)%touches.length];
   const face=(t,from,to,X,D,g)=>{const l=Math.hypot(X,D)+.01;for(let u=from;u<=to;u+=dt){let k=Math.round((loop?mod(t+u,JOURNEY)*RATE:(t+u-M.t0)/dt));if(loop)k%=n;if(k<0||k>=n)continue;const w=g*(1-abs(u-(from+to)/2)/((to-from)/2+.05));fx[k]+=X/l*w;fd[k]+=D/l*w}};
   const spot=(e,t)=>e.p<0?e.from:[read(M,all[e.p].x,t),read(M,all[e.p].d,t)];
   if(next&&e.s<1e8){const a=spot(e,e.s),b=spot(next,next.r);face(e.s,-.35,.35,b[0]-a[0],b[1]-a[1],3.6)}
   if(e.kind==='head'){const a=spot(e,e.r),b=spot(before,before.s);face(e.r,-.6,.1,b[0]-a[0],b[1]-a[1],2.4)}
  });
  for(const e of M.slides)if(e.p===i&&e.t>=(M.t0||0)-.01){
   // He goes in feet first, along the line of the slide.
   const k0=Math.round(loop?mod(e.t-.12,JOURNEY)*RATE:(e.t-.12-M.t0)/dt),X=p.vx[at(k0)],D=p.vd[at(k0)],l=Math.hypot(X,D)+.01;
   for(let u=-.3;u<=.7;u+=dt){let k=Math.round(loop?mod(e.t+u,JOURNEY)*RATE:(e.t+u-M.t0)/dt);if(loop)k%=n;if(k>=0&&k<n){fx[k]=X/l*4;fd[k]=D/l*4}}
  }
  p.fx=round(fx,2.8,loop);p.fd=round(fd,2.8,loop);
  // Stride length grows with speed, so feet do not slide.
  const g=p.gait;g[0]=base?base.gait[i][0]:0;for(let k=0;k<n;k++)g[k+1]=g[k]+p.speed[k]/(.62+.42*p.speed[k])*dt;
  if(base){
   // A play made by a click starts and ends in the same pose as the match around it.
   const miss=base.gait[i][1]-g[n-1],turn=miss-Math.round(miss);for(let k=0;k<=n;k++)g[k]+=turn*k/(n-1);
   const h=.4/dt;for(let k=0;k<n;k++){const a=smooth(h,0,k),b=smooth(n-1-h,n-1,k),[A,B]=base.face[i];p.fx[k]=mix(mix(p.fx[k],A[0],a),B[0],b);p.fd[k]=mix(mix(p.fd[k],A[1],a),B[1],b);p.speed[k]=mix(mix(p.speed[k],A[2],a),B[2],b)}
  }else{const laps=Math.round(g[n]),k=laps/g[n];for(let i=0;i<=n;i++)g[i]*=k}
 });
 return M
}
function playMatch(W,seed=SEEDS[W]||1){
 const random=rng(seed*7919+13);for(let i=0;i<5;i++)random();
 const each=W<2200?7:W<3000?8:10,team=[],role=[],pos=[];
 for(let i=0;i<each*2;i++){const t=i&1,k=i>>1,[u,v]=SHAPES[each][k],d=rowAt(mix(650,995,v));team.push(t);role.push(k);pos.push([ahead(t)*(u*.8-.05)*span(W,d),d])}
 team.push(2);role.push(0);pos.push([1.5,22]);
 const still=pos.map(()=>[0,0]),warm=simulate(W,random,{team,role,pos,vel:still,t0:0,dt:1/RATE,steps:900,holder:6});
 if(!warm)return null;
 const {log,touches,slides}=simulate(W,random,{team,role,...warm,t0:KICKOFF,dt:1/RATE,steps:STEPS,holder:warm.who,end:{t:KICKOFF+JOURNEY,...warm}});
 // Stored from time zero: the first half second is the end of the previous lap.
 const shift=KICKOFF*RATE,all=team.map((t,i)=>{const [x,d]=log[i].map(v=>round(Float32Array.from({length:STEPS},(_,k)=>v[(k-shift+STEPS)%STEPS]),1.6));return {team:t,x,d}});
 return animate({all,touches,slides,team,role,loop:true,dt:1/RATE,W})
}
// Where a player is, which way he faces, and how far along his stride he is.
function stand(M,i,t){
 const p=M.all[i];let g;
 if(M.loop){const x=mod(t,JOURNEY)*RATE,n=floor(x)%STEPS;g=mix(p.gait[n],p.gait[n+1],x-floor(x))}
 else{const x=max(0,min(p.x.length-1.0001,(t-M.t0)/M.dt)),n=floor(x);g=mix(p.gait[n],p.gait[n+1],x-n)}
 return {x:read(M,p.x,t),d:read(M,p.d,t),speed:read(M,p.speed,t),yaw:atan2(-read(M,p.fd,t),read(M,p.fx,t)),phase:TAU*g}
}
// Ball under control: nudged ahead once every step, so it rolls away and is caught again.
function atFeet(M,i,t){
 const p=stand(M,i,t),k=.30+(.10+.10*sat(p.speed/2.2))*(.5-.5*cos(2*p.phase+.6)),s=.05*sin(p.phase);
 return [p.x+cos(p.yaw)*k-sin(p.yaw)*s,p.d-sin(p.yaw)*k-cos(p.yaw)*s,.085]
}
const HEADER=1.13;
const contact=(M,e,t)=>{if(e.from)return e.from;if(e.kind!=='head')return atFeet(M,e.p,t);const p=stand(M,e.p,t);return [p.x+cos(p.yaw)*.10,p.d-sin(p.yaw)*.10,HEADER+.12]};
function travel(A,B,u,T,loft){
 const f=loft?u:u*(1.22-.22*u),h=loft?arc(T)*4*u*(1-u):.10*abs(sin(u*PI*3))*(1-u);
 return [mix(A[0],B[0],f),mix(A[1],B[1],f),mix(A[2],B[2],u)+h]
}
// Ball at any time: {at: [x, d, height], holder, flight}. With rough, only where to look.
function flying(M,time,rough){
 const {touches}=M,N=touches.length;let t=time;
 if(M.loop){t=mod(time,JOURNEY);if(t<touches[0].r)t+=JOURNEY}
 let k=N-1;while(k>0&&touches[k].r>t)k--;
 const a=touches[k],last=k===N-1,b=touches[(k+1)%N],end=last&&M.loop?b.r+JOURNEY:b.r;
 const spot=(e,t)=>rough?e.p<0?e.from:[read(M,M.all[e.p].x,t),read(M,M.all[e.p].d,t),0]:contact(M,e,t);
 if(t<a.s||last&&!M.loop)return rough?spot(a,t):{at:atFeet(M,a.p,t),holder:a.p,k};
 const T=end-a.s,u=(t-a.s)/T,at=travel(spot(a,a.s),spot(b,end),u,T,a.loft);
 return rough?at:{at,k,flight:a.loft?u:undefined,T}
}
// CLICK ON THE PITCH. The ball is lobbed there and everybody plays on from where he stands: the same
// simulation runs for some seconds and hands over to the match at one of its receptions.
const playing=(w,t)=>{const list=w.plays||[];for(let i=list.length-1;i>=0;i--)if(t>=list[i].t0&&t<list[i].t1)return list[i];return w.match};
function answer(w,time,now){
 const {L,W}=w,M=w.match;w.plays=(w.plays||[]).filter(p=>time<p.t1+1&&time>=p.t0);
 for(const g of w.gestures){
  if(g.seen||g.y<L.turf(g.x)+12)continue;g.seen=true;
  const t0=time-(now-g.at),was=playing(w,t0),d=max(CLOSE,min(DEEP,rowAt(g.y))),half=span(W,d),x=max(-half,min(half,(g.x-W*.5)*d/LENS)),from=flying(was,t0).at;
  const lap=floor(t0/JOURNEY)*JOURNEY;let t1=0,who=0;
  for(let l=0;!t1&&l<3;l++)for(const e of M.touches){const r=e.r+lap+l*JOURNEY;if(r>t0+12.5&&e.kind==='foot'&&!M.slides.some(q=>mod(e.r-q.t+.5,JOURNEY)<2.1)){t1=r;who=e.p;break}}
  const steps=Math.round((t1-t0)*RATE),dt=(t1-t0)/steps,state=(M,t)=>({pos:M.all.map(p=>[read(M,p.x,t),read(M,p.d,t)]),vel:M.all.map(p=>[read(M,p.vx,t),read(M,p.vd,t)])});
  const a=state(was,t0),b=state(M,t1),T=max(1.1,lobTime(Math.hypot(from[0]-x,from[1]-d))*.85);
  let near=0,l=1e9;for(let i=0;i<M.team.length-1;i++){const [X,D]=a.pos[i],[U,V]=a.vel[i],v=Math.hypot(X+U*.5-x,D+V*.5-d);if(v<l){l=v;near=i}}
  const run=simulate(W,rng(floor(g.x*13+g.y*131+g.at*977)|0),{team:M.team,role:M.role,...a,t0,dt,steps,air:{who:near,from:{x:from[0],d:from[1]},start:from,to:{x,d},T},end:{t:t1,...b,who}});
  const all=M.team.map((team,i)=>({team,x:Float32Array.from(run.log[i][0]),d:Float32Array.from(run.log[i][1])}));
  // Whoever is on the ground when the click comes still has to get up.
  const falling=was.slides.map(e=>({...e,t:t0-(was.loop?mod(t0-e.t,JOURNEY):t0-e.t)})).filter(e=>t0-e.t<LYING&&e.t<=t0);
  const phase=(M,i,t)=>stand(M,i,t).phase/TAU,face=(M,i,t)=>{const p=M.all[i];return [read(M,p.fx,t),read(M,p.fd,t),read(M,p.speed,t)]};
  w.plays.push(animate({all,touches:[...run.touches,{p:who,r:t1,s:1e9,kind:'foot',loft:false}],slides:[...falling,...run.slides],loop:false,t0,t1,dt,W},
   {gait:M.team.map((_,i)=>[phase(was,i,t0),phase(M,i,t1)]),face:M.team.map((_,i)=>[face(was,i,t0),face(M,i,t1)])}))
 }
}
const ballNow=(w,time)=>flying(playing(w,time),time);

// BODY. Every joint is one rigid turn plus a shift in the running plane: x' = c x - s y + X.
const J=Array.from({length:10},()=>new Float32Array([1,0,0,0])),BODY={twist:0};
function hinge(out,px,py,angle,parent){
 const c=cos(angle),s=sin(angle),X=px-c*px+s*py,Y=py-s*px-c*py;
 if(!parent){out[0]=c;out[1]=s;out[2]=X;out[3]=Y;return}
 const [C,S,U,V]=parent;out[0]=C*c-S*s;out[1]=S*c+C*s;out[2]=C*X-S*Y+U;out[3]=S*X+C*Y+V
}
const spot=(m,x,y)=>[m[0]*x-m[1]*y+m[2],m[1]*x+m[0]*y+m[3]];
const limbs=q=>{
 const j=q.j-10,m=J[j];if(!m)return;
 const {x,y,a,b}=q;
 if(j<2||j>5){const t=BODY.twist*sat((y-.45)*4);q.x+=t*q.z;if(j>5&&j!==1)q.z+=(q.z>0?1:-1)*BODY.out*max(0,.78-y)}
 const X=q.x;q.x=m[0]*X-m[1]*y+m[2];q.y=m[1]*X+m[0]*y+m[3];q.a=m[0]*a-m[1]*b;q.b=m[1]*a+m[0]*b
};
const REST=[1,0,0,0];
// kick: seconds from the strike. head: seconds from the header.
function posture(p,kick,head,slide,hop){
 const v=p.speed,run=sat(v/2.6),A=.16+.74*pow(run,.8),ph=p.phase,{hip,knee,shoulder,elbow}=BONES;
 const legs=[0,1].map(k=>{const f=ph+k*PI,s=sin(f),c=cos(f);return {t:A*(s>0?1.02*s:.78*s)+.10*run,k:.10+.12*run+(.35+1.35*run)*pow(max(0,.5+.5*cos(f+.25)),1.6)*(v>.15?1:.2)}});
 const arms=[0,1].map(k=>{const s=sin(ph+k*PI+PI);return {t:(.25+.75*run)*s-.05,e:.35+1.15*run+.25*s*run}});
 let lean=.05+.17*run,out=.22,lift=0;
 if(kick!==undefined&&kick>-.36&&kick<.5){
  const g=smooth(-.36,-.20,kick)*(1-smooth(.26,.5,kick)),swing=curve4(kick);
  legs[1]={t:mix(legs[1].t,swing[0],g),k:mix(legs[1].k,swing[1],g)};legs[0]={t:mix(legs[0].t,-.05-.25*smooth(-.1,.3,kick),g),k:mix(legs[0].k,.18,g)};
  arms[0]={t:mix(arms[0].t,.9,g),e:mix(arms[0].e,.5,g)};arms[1]={t:mix(arms[1].t,-.8,g),e:mix(arms[1].e,.4,g)};out=mix(out,.85,g);lean=mix(lean,-.10,g)
 }
 if(head!==undefined&&head>-.45&&head<.45){
  const g=smooth(-.45,-.2,head)*(1-smooth(.2,.45,head));lift=.34*max(0,1-(head/.42)**2);lean=mix(lean,mix(-.32,.34,smooth(-.12,.10,head)),g);
  for(const l of legs){l.t=mix(l.t,-.25,g);l.k=mix(l.k,1.0,g)}legs[0].t+=.35*g;for(const a of arms){a.t=mix(a.t,.5,g);a.e=mix(a.e,1.1,g)}out=mix(out,1.0,g)
 }
 if(slide!==undefined){
  // Slide tackle: one leg out along the grass, the other tucked, the body leaning back on an arm.
  const g=smooth(-.34,-.10,slide)*(1-smooth(.62,LYING,slide)),to=(a,b)=>mix(a,b,g);
  legs[1]={t:to(legs[1].t,1.50),k:to(legs[1].k,.06)};legs[0]={t:to(legs[0].t,1.12),k:to(legs[0].k,1.95)};
  arms[0]={t:to(arms[0].t,-1.05),e:to(arms[0].e,.25)};arms[1]={t:to(arms[1].t,1.5),e:to(arms[1].e,.3)};lean=to(lean,-1.16);out=to(out,.75)
 }
 if(hop!==undefined&&hop>-.12&&hop<.42){const g=max(0,1-((hop-.15)/.27)**2);lift+=.24*g;lean+=.28*g;out=mix(out,1.05,g);for(const l of legs)l.k+=.7*g;for(const a of arms)a.t+=.5*g}
 hinge(J[0],0,hip,-lean);hinge(J[1],0,.80,lean*.7,J[0]);
 legs.forEach((l,k)=>{hinge(J[2+2*k],0,hip,l.t);hinge(J[3+2*k],0,knee,-l.k,J[2+2*k])});
 arms.forEach((l,k)=>{hinge(J[6+2*k],0,shoulder,l.t,J[0]);hinge(J[7+2*k],0,elbow,l.e,J[6+2*k])});
 // The lower foot always touches the grass, unless he jumps.
 let floorY=9;for(const m of [J[3],J[5]])for(const [x,y] of [[0,.0],[.11,.01]])floorY=min(floorY,spot(m,x,y)[1]);
 floorY=min(floorY,spot(J[0],0,.40)[1]);
 for(const m of J)m[3]+=lift-floorY;
 BODY.twist=-.32*run*sin(ph);BODY.out=out
}
// Thigh and knee of the kicking leg through wind-up, strike and follow-through.
function curve4(t){
 if(t<-.14)return [-.75,1.45];
 if(t<.02){const u=smooth(-.14,.02,t);return [mix(-.75,.42,u),mix(1.45,.12,u)]}
 const u=smooth(.02,.24,t);return [mix(.42,1.25,u),mix(.12,.25,u)]
}
const wave=(q,phase)=>{
 if(q.j!==20)return;
 const u=q.x,f=phase-u*3.1;q.z+=.16*u*sin(f);q.y+=.07*u*sin(f*.9+1)-.05*u*u;q.a+=.16*sin(f)+.5*u*cos(f);q.x-=.06*u*u
};
// Long afternoon shadows, falling away from the sun. Overlaps never add up.
const SUN=[-1.35,.30];
function streak(w,x0,y0,r0,x1,y1,r1,k){
 const {shadow,cols:C,rows:R,cw,ch}=w,X=x1-x0,Y=y1-y0,l2=X*X+Y*Y+.01,r=max(r0,r1),flat=2.1;
 for(let j=max(0,floor((min(y0,y1)-r)/ch));j<=min(R-1,(max(y0,y1)+r)/ch);j++)for(let i=max(0,floor((min(x0,x1)-r*flat)/cw));i<=min(C-1,(max(x0,x1)+r*flat)/cw);i++){
  const x=(i+.5)*cw-x0,y=(j+.5)*ch-y0,u=sat((x*X+y*Y)/l2),dx=(x-u*X)/flat,dy=y-u*Y,q=(dx*dx+dy*dy)/(mix(r0,r1,u)**2);
  if(q<1.25){const n=i+j*C,v=mix(k,1,smooth(.7,1.25,q));if(v<shadow[n])shadow[n]=v}
 }
}
function shadowOf(w,p,size){
 const at=(m,x,y)=>{const [X,h]=spot(m,x,y),[sx,sy]=w.L.ground(p.x+cos(p.yaw)*X,p.d-sin(p.yaw)*X);return [sx+SUN[0]*h*size,sy+SUN[1]*h*size]};
 const S=(a,ra,b,rb)=>streak(w,...a,ra*size,...b,rb*size,.30),hip=at(J[0],0,.5);
 for(const k of [2,4]){const knee=at(J[k],0,.265);S(hip,.036,knee,.030);S(knee,.030,at(J[k+1],.03,.02),.026)}
 S(hip,.050,at(J[0],0,.76),.056);const h=at(J[1],0,.90);S(h,.045,h,.045);
 for(const k of [6,8]){const e=at(J[k],0,.635);S(at(J[0],0,.76),.03,e,.022);S(e,.022,at(J[k+1],0,.49),.02)}
}
const FLAGS=[[.055,0,1.15,1],[.105,1,.95,1],[.255,2,.9,1],[.285,0,.8,-1],[.375,0,1.3,1],[.615,1,.85,-1],[.645,0,1.35,1],[.735,2,.85,1],[.775,0,.9,-1],[.915,0,1.15,1]];
function pose(w,time,now,feed,a){
 const {L,W,models:m}=w,base=w.match||(w.match=playMatch(W));
 answer(w,time,now);
 const M=playing(w,time),{touches}=M,t=M.loop?mod(time,JOURNEY):time,laps=M.loop?[t,t+JOURNEY,t-JOURNEY]:[t],ball=w.ball=flying(M,time);
 // Banners in the lower stand.
 FLAGS.forEach(([x,k,s,dir],i)=>{
  const X=W*x,Y=L.wall(X)-34-12*(i%3),size=(44+6*L.wide)*s;
  w.surface(m.banners[k],X,Y,size,dir>0?.12:PI-.12,0,.30+.16*sin(a*(9+i%4)+i*2)*(1+.3*(i%2)),a*(34+i%5*3)+i,20+i,1.05,.05)
 });
 w.spots=[];
 M.all.forEach((track,i)=>{
  const p=stand(M,i,time),[sx,sy]=L.ground(p.x,p.d),size=LENS/p.d;w.spots.push([p.x,p.d]);
  let slide,hop;for(const e of M.slides)for(const T of laps){const u=T-e.t;if(u>-.34&&u<LYING){if(e.p===i)slide=u;if(e.v===i)hop=u}}
  let kick,head;for(const e of touches)if(e.p===i)for(const T of laps){const u=T-e.s;if(u>-.5&&u<.5){if(e.kind==='head')head=u;else if(hop===undefined&&slide===undefined)kick=u}}
  posture(p,kick,head,slide,hop);shadowOf(w,p,size);
  const mesh=track.team===2?m.referee:(track.team?m.blue:m.red)[i%3],el=atan2(3.75,p.d)+.02;
  // Feet stay on the grass: the body is drawn around its waist.
  w.surface(mesh,sx,sy,size,p.yaw,0,0,0,1000+(sy-600)*8,1.10,el)
 });
 const [x,d,h]=ball.at,[sx,sy]=L.ground(x,d),size=LENS/d,r=max(10.5,.112*size),high=min(1,h/3);
 streak(w,sx+SUN[0]*h*size,sy+SUN[1]*h*size,r*(.62+.3*high),sx+SUN[0]*h*size-r*.5,sy+SUN[1]*h*size,r*.6,.30);
 w.dot={x:sx,y:sy-h*size*.985,r,size,h};
 w.surface(m.ball,w.dot.x,w.dot.y,r,.5,.3,0,0,1000+(sy-600)*8+30,1.25,.3)
}

// STANDS AND SKY. Every supporter is a small figure of letters: a head, a body and two arms.
function prepare(w){
 const {cols:C,rows:R,W,L,cw,ch}=w,random=rng(5521),fans=[],sky=[],grass=[],boards=[],cloud=lattice(71,8,32),puff=lattice(72,16,64),wind=lattice(73,64,64);
 const shirts=[[236,34,42],[236,34,42],[214,24,36],[250,70,60],[236,34,42],[255,246,238],[255,246,238],[176,20,34],[255,208,70],[60,96,220],[40,40,56]],faces=[[255,206,166],[224,156,108],[164,104,70]];
 for(let i=1;i<C-1;i+=3){
  const x=(i+.5)*cw,start=floor(L.eave(x)/ch)+1;
  for(let j=start,row=0;j<L.wall(x)/ch;j+=2,row++){
   const o=row%2,X=(i+o+.5)*cw,y=(j+.5)*ch,z=L.tier(X,y),z2=L.tier(X,y+ch);
   if(!z||!z2||L.stairs(X)<(z===1?12:7)||random()<.02)continue;
   const shade=z===1?mix(.66,1.10,smooth(0,80,y-L.eave(x))):z===2?mix(.80,1.10,smooth(0,40,y-L.rib1(x)-14)):mix(.86,1.22,smooth(0,60,y-L.rib2(x)-14));
   fans.push({k:j*C+i+o,x:X,y,shirt:shirts[floor(random()*shirts.length)],face:faces[floor(random()*3)],p:random()*TAU,n:4+floor(random()*9),lazy:random(),light:shade*mix(.84,1.16,smooth(.3,1,X/W))})
  }
 }
 for(let j=0;j<R;j++)for(let i=0;i<C;i++){
  const x=(i+.5)*cw,y=(j+.5)*ch,k=j*C+i;
  if(y<L.rim(x)+8)sky.push({k,x,y});else if(y>L.turf(x)+2)grass.push({k,x,y});
  else for(const [n,f,h] of [[0,L.rib1,12],[1,L.rib2,12],[2,L.wall,20]]){const v=y-f(x);if(v>=0&&v<h)boards.push({k,i,x,n,row:floor(v/ch)})}
 }
 // Lamps along the eave, in clusters between the columns.
 const lamps=[];for(let b=0;b<L.bays;b++)for(let i=0;i<9;i++)for(let r=0;r<2;r++){const x=W*(b+.5+(i-4)*.05)/L.bays,y=L.eave(x)-16+r*ch;lamps.push([x,y,b,i])}
 return {fans,sky,grass,boards,lamps,cloud,puff,wind}
}
const SLOGAN='   *   ESTADIO   *   ABISSAL   *   CANION   *   XEQUE   *   ASCII F.C.';
function ambient(w,a){
 const S=w.bowl||(w.bowl=prepare(w)),{raw,shade,L,W}=w,lap=w.tick/JOURNEY,{sunX,sunY}=L;
 const set=(k,r,g,b)=>{const q=k*4;raw[q]=clamp8(r);raw[q+1]=clamp8(g);raw[q+2]=clamp8(b);shade[k]=max(raw[q],raw[q+1],raw[q+2])};
 for(const {k,x,y} of S.sky){
  const dx=x-sunX,dy=y-sunY,away=Math.hypot(dx,dy),glow=exp(-((away/165)**2)),wide=exp(-((away/480)**2)),ang=away<1500?atan2(dy,dx):0,ray=away<1500?pow(max(0,sin(ang*13+2*a)*.62+sin(ang*22-3*a)*.38),2)*exp(-away/420):0;
  if(raw[k*4+3]===5&&shade[k]<3){
   // Heaped clouds: one slow layer sets their place, a finer one their curls.
   const bank=.30*exp(-((x/W-.60)**2)/.055)+.16*exp(-((x/W-.30)**2)/.004),f=.60*S.cloud(x/250-8*lap,y/92+3)+.40*S.puff(x/62-32*lap,y/30+9)+bank*.62-.16*smooth(110,10,y);
   const c=smooth(.56,.74,f),lit=smooth(.60,.98,f-.0016*(y-60)+.10*wide+.5*(S.puff(x/34-32*lap,y/17)-.5)),blue=mix(.55,1.05,smooth(0,230,y));
   const thin=.80+.45*S.puff(x/90-16*lap,y/14);
   const r=mix((10*blue+60*wide)*thin,mix(92,255,lit),c),g=mix((36*blue+26*wide)*thin,mix(104,240,lit),c),b=mix((98*blue+4*wide)*thin,mix(168,222,lit),c);
   set(k,r+glow*180+ray*120,g+glow*128+ray*90,b+glow*54+ray*30);if(c>.42)raw[k*4+3]=6;
   if(away<46){set(k,255,252,226);raw[k*4+3]=6}
  }else if(raw[k*4+3]>=5&&wide>.05){const q=k*4,v=glow*.55+ray*.5;set(k,raw[q]+210*v,raw[q+1]+150*v,raw[q+2]+60*v)}
 }
 // A breeze crosses the grass.
 let v=1,n=0;
 for(const {k,x,y} of S.grass){
  // One gust value serves three neighbouring letters.
  const q=k*4,d=y-HORIZON;if(n++%3===0)v=.86+.30*S.wind(x/d*2.6-64*lap,900/d*3);if(raw[q+3]!==6)continue;set(k,raw[q]*v,raw[q+1]*v,raw[q+2]*v)
 }
 for(const {k,i,x,n,row} of S.boards){
  const q=k*4;if(raw[q+3]!==6)continue;
  const u=.5+.5*sin(x*.0065*(n===1?-1:1)+a*(n===2?6:5)),v=.72+.28*sin(x*.05-a*20);set(k,mix(18,255,u)*v,mix(150,214,u)*v,mix(60,40,u)*v)
 }
}
// FIREWORKS from the stands: a volley every 15 s and one more at every click. Each rocket is worked
// out from the volley it belongs to, so nothing has to be remembered between frames.
const VOLLEY=15,FIRST=6,TINTS=[[255,70,60],[255,214,90],[255,250,240],[90,150,255],[110,255,130],[255,120,220]];
function salvo(w,key,x,spot){
 const {L,W}=w,r=rng(key|0);r();r();r();
 const from=(at,wide)=>{
  // A real supporter lights it, so the rocket starts from his hands.
  let best=null,v=1e9;for(let k=0;k<26;k++){const f=w.bowl.fans[floor(r()*w.bowl.fans.length)],l=abs(f.x-at)/wide+r()*.4;if(l<v){v=l;best=f}}return best
 };
 const n=4+floor(r()*3),rockets=[];
 for(let i=0;i<n;i++){
  const near=x===undefined?W*(.06+.88*r()):x+(r()-.5)*W*.34,f=from(i?near:x??near,W*.03),X=max(60,min(W-60,f.x+(r()-.5)*190));
  rockets.push({x0:i||!spot||spot.sky?f.x:spot.x,y0:i||!spot||spot.sky?f.y:spot.y,x1:!i&&spot?.sky?spot.x:X,y1:!i&&spot?.sky?spot.y:70+r()*150,wait:i?.12+i*.26+r()*.35:0,rise:.62+r()*.34,size:98+r()*72,tint:floor(r()*TINTS.length),second:floor(r()*TINTS.length),seed:r()*TAU,loud:r()<.35})
 }
 const f=from(x??W*(.1+.8*r()),W*.05);
 return {rockets,flare:{x:f.x,y:f.y,tint:r()<.65?0:4,seed:r()*TAU}}
}
function volleys(w,now){
 const list=[],t=mod(now,JOURNEY),cache=w.salvos||(w.salvos=new Map());
 for(let n=0;n<JOURNEY/VOLLEY;n++){const age=mod(t-FIRST-n*VOLLEY,JOURNEY);if(age<9){if(!cache.has(n))cache.set(n,salvo(w,n*7717+91));list.push({age,...cache.get(n)})}}
 for(const g of w.gestures){
  const age=now-g.at;if(age<0||age>9)continue;
  if(!g.salvo){const tier=w.L.tier(g.x,g.y)>0,sky=g.y<w.L.rim(g.x);g.salvo=salvo(w,floor(g.x*31+g.y*17+g.at*611),g.x,tier||sky?{x:g.x,y:g.y,sky}:undefined)}
  list.push({age,...g.salvo})
 }
 return list
}
function fireworks(w){
 const {cells,raw,cols:C,rows:R,cw,ch}=w,shows=w.shows;
 const dot=(x,y,ch0,c,b)=>{
  const i=floor(x/cw),j=floor(y/ch);if(b<.04||i<0||j<0||i>=C||j>=R)return;
  const q=(j*C+i)*4;if(raw[q+3]<5||raw[q+3]===7)return;
  for(let e=0;e<3;e++)cells[q+e]=clamp8(max(c[e]*b,cells[q+e]*.55));cells[q+3]=ch0
 };
 // Light added to what is already there.
 const glow=(x,y,rad,c,b)=>{for(let j=max(0,floor((y-rad)/ch));j<=min(R-1,(y+rad)/ch);j++)for(let i=max(0,floor((x-rad)/cw));i<=min(C-1,(x+rad)/cw);i++){const d=(((i+.5)*cw-x)**2+((j+.5)*ch-y)**2)/(rad*rad);if(d<1){const q=(j*C+i)*4,v=b*(1-d)*(1-d);if(cells[q+3]===32&&v>.10)cells[q+3]=v>.4?43:46;for(let e=0;e<3;e++)cells[q+e]=min(255,cells[q+e]+c[e]*v)}}};
 for(const {age,rockets,flare} of shows){
  for(const k of rockets){
   const t=age-k.wait;if(t<0)continue;
   const path=u=>[mix(k.x0,k.x1,u)+7*sin(u*17+k.seed)*u,mix(k.y0,k.y1,1-(1-u)**1.7)];
   if(t<k.rise){
    // Muzzle flash, then a climbing spark with a wavering golden tail.
    if(t<.16)glow(k.x0,k.y0,60,[255,190,110],1-t/.16*.6);
    const u=t/k.rise;for(let i=0;i<34;i++){const v=u-i*.012;if(v<0)break;const [x,y]=path(v),b=1-i/34;dot(x,y,i<2?64:i<12?42:i<22?58:46,i<2?[255,255,235]:[255,190,96],b*1.2);if(i>1&&i<20&&i%2)dot(x+(i%4<2?cw:-cw),y+4,46,[255,150,70],b*.8)}
    const [x,y]=path(u);glow(x,y,52,[255,200,130],.60);continue
   }
   const b=t-k.rise,life=k.loud?1.25:1.75;if(b>life+2.4)continue;
   const c=TINTS[k.tint],c2=TINTS[k.second],fade=1-smooth(life*.45,life,b);
   if(b<.55)glow(k.x1,k.y1,k.size*1.9,blend3(c,[255,246,220],.35),(1-b/.55)*1.15);
   if(b<life){
    // Two shells of sparks slow down in the air and sink. Strokes follow the way each one flies.
    for(let ring=0;ring<2;ring++){
     const n=ring?16:30,reach=k.size*(ring?.58:1.15);
     for(let i=0;i<n;i++){
      const a=TAU*(i+.35*sin(i*9.7+k.seed))/n+k.seed,s=.80+.26*sin(i*5.3+k.seed*3),tw=.80+.20*sin(b*38+i*2.1),at=v=>{const e=reach*s*(1-exp(-3.2*v));return [k.x1+cos(a)*e,k.y1+sin(a)*e*.86+30*v*v]};
      const [hx,hy]=at(b),[qx,qy]=at(max(0,b-.34*(1-.45*b/life))),X=hx-qx,Y=hy-qy,m=max(1,Math.ceil(max(abs(X)/cw,abs(Y)/ch))),u=mod(atan2(Y,X),PI),bar=u<.35||u>2.79?45:u<1.2?92:u<1.94?124:47;
      for(let g=m;g>=0;g--){const v=g/m;const x=hx-X*v,y=hy-Y*v,tone=blend3(ring?c2:c,[255,255,245],g?.12:.7),k=fade*tw*(g?1.5*(1-v*.75):1.4);dot(x,y,g===0?(b<life*.6?64:42):v<.45?35:bar,tone,k);if(v<.3&&!ring)dot(x+(X<0?-cw:cw),y,g?bar:42,tone,k*.8)}
     }
    }
    // Rojao: a string of white cracks where the shell broke.
    if(k.loud)for(let i=0;i<7;i++){const v=b-.18-i*.11;if(v>0&&v<.13){const a=k.seed+i*2.4,x=k.x1+cos(a)*k.size*.8,y=k.y1+sin(a)*k.size*.5+16*b;glow(x,y,30,[255,250,230],1-v/.13);for(const [X,Y,g] of [[0,0,64],[1,0,45],[-1,0,45],[0,1,124],[0,-1,124]])dot(x+X*cw,y+Y*ch,g,[255,255,245],1)}}
   }
   // Smoke drifts away from the bursts.
   if(b>.25)for(let i=0;i<30;i++){const a=i*2.4+k.seed,q=k.size*(.25+.45*sqrt(i/30))*(1+.25*b),x=k.x1+cos(a)*q+16*b,y=k.y1+sin(a)*q*.6-5*b;dot(x,y,i%3?46:58,[150,146,158],.40*smooth(.25,.6,b)*(1-smooth(.8,life+2.4,b)))}
  }
  // One supporter holds a flare; its smoke climbs over the stand.
  const t=age-.5;if(t>0&&t<8){
   const c=flare.tint?[96,255,130]:[255,70,64],on=smooth(0,.4,t)*(1-smooth(5.2,6.4,t)),x=flare.x,y=flare.y-10;
   if(on>.05){glow(x,y,92+8*sin(t*31),c,.95*on);for(const [X,Y,g] of [[0,0,64],[1,0,42],[-1,0,42],[0,-1,42]])dot(x+X*cw,y+Y*ch,g,X||Y?c:[255,250,236],on*(.85+.15*sin(t*47+X)))}
   for(let i=0;i<150;i++){const v=mod(i*.6180,1)*3.2,born=t-v;if(born<0||born>5.6)continue;const q=8+26*v,a=i*2.4+flare.seed;dot(x+cos(a)*q*.55+14*v+8*sin(v*2+flare.seed),y-34*v-6+sin(a)*q*.4,i%3?58:111,blend3(c,[190,170,176],sat(v/3.4)),.85*(1-v/3.2))}
  }
 }
}
// How loud the crowd is: a wave every 40 s, crosses in the air and clicks on the stands.
function cheer(w,x,now,lift){
 let e=lift;
 const lap=mod(now/DURATION,1)*1.0,front=(lap-.08)/.30;if(front>-.1&&front<1.1)e=max(e,1-abs(x/w.W-front)/.045);
 for(const s of w.shows)for(const k of s.rockets){const t=s.age-k.wait,d=abs(x-k.x0);if(t>-.1&&t<k.rise+1.1&&d<130)e=max(e,1.05-d/170)}
 for(const g of w.gestures)if(g.crowd){const t=now-g.at,d=abs(x-g.x),r=t*620;if(t>=0)e=max(e,t<.7&&d<150?1.2:0,1.1-abs(d-r)/110)}
 return e
}
function particles(w,put,a){
 const S=w.bowl,{cells,raw,cols:C,rows:R,L,W}=w,now=w.tick,ball=w.ball,Z=(k,ch,c,l)=>{
  const q=k*4;if(raw[q+3]<5||raw[q+3]===7)return;cells[q]=clamp8(c[0]*l);cells[q+1]=clamp8(c[1]*l);cells[q+2]=clamp8(c[2]*l);cells[q+3]=ch
 };
 for(const g of w.gestures)if(g.crowd===undefined)g.crowd=L.tier(g.x,g.y)>0;
 w.shows=volleys(w,now);
 const lift=ball.flight!==undefined&&ball.T>1.5?.42*sin(PI*ball.flight):0;
 for(const f of S.fans){
  const e=cheer(w,f.x,now,lift),hop=sin(a*f.n*4+f.p),up=e+.30*hop>.52+.40*f.lazy||hop>.985-.05*f.lazy,l=f.light*(up?1.16:.92+.10*hop);
  Z(f.k,111,f.face,l);
  if(up){Z(f.k-1,92,f.face,l);Z(f.k+1,47,f.face,l);Z(f.k+C,f.lazy>.5?35:77,f.shirt,l)}
  else{Z(f.k+C,f.lazy>.5?35:77,f.shirt,l);Z(f.k+C-1,40,f.shirt,l*.72);Z(f.k+C+1,41,f.shirt,l*.72)}
 }
 // Scrolling names on the wall board.
 const text=SLOGAN,n=text.length;
 for(const {k,i,n:board,row} of S.boards)if(board===2&&row===0){
  const c=text.charCodeAt(mod(i+floor(mod(now/JOURNEY,1)*n*8),n));Z(k,c,c===42?[255,240,120]:[255,255,255],c===32?0:1)
 }
 for(const [x,y,b,i] of S.lamps){const v=.90+.10*sin(a*30+b+i*2);put(x,y,i%2?79:48,255*v,244*v,196*v,true)}
 fireworks(w);turf(w,put);
 // Tail of a cross, fading behind the ball.
 if(ball.flight!==undefined){
  let last=null;
  for(let i=1;i<40;i++){
   const back=i*.011,b=ballNow(w,now-back);if(b.flight===undefined)break;
   const [x,g]=L.ground(b.at[0],b.at[1]),y=g-b.at[2]*LENS/b.at[1],k=1-i/40,half=w.dot.r*.72*k;
   if(last){const X=x-last[0],Y=y-last[1],l=Math.hypot(X,Y)+.01;for(let e=-half;e<=half;e+=5)put(x-Y/l*e,y+X/l*e,k>.72?42:k>.45?43:k>.2?58:46,255*k+30,226*k+20,120*k+20,true)}
   last=[x,y]
  }
 }
 // Sun rays: strokes that point away from the sun and slowly change places.
 for(const {k,x,y} of S.sky){
  const dx=x-L.sunX,dy=y-L.sunY,l=Math.hypot(dx,dy);if(l<50||l>430||raw[k*4+3]<5||raw[k*4+3]===7)continue;
  const u=atan2(dy,dx),v=smooth(.30,.75,sin(u*13+2*a)*.62+sin(u*22-3*a)*.38)*smooth(430,90,l);
  if(v>.16){const t=mod(u,PI);Z(k,t<.35||t>2.79?45:t<1.2?92:t<1.94?124:47,[255,226,150],.45+.65*v)}
 }
 stitch(w);keylines(w);
 // A click answers at once with a ring on the grass.
 for(const g of w.gestures){
  const t=now-g.at;if(g.crowd||g.y<L.turf(g.x)+12||t>1.3)continue;
  for(let r=0;r<2;r++)for(let i=0;i<40;i++){const u=i*TAU/40,d=16+120*max(0,t-r*.2),k=sat(1-t/1.3)*(r?.6:1);put(g.x+cos(u)*d,g.y+sin(u)*d*.34,i%3?46:43,255*k,255*k,190*k,true)}
 }
}
// The ball is pure white. Its dark patches roll with the distance travelled.
const PATCHES=(()=>{const g=(1+sqrt(5))/2,v=[];for(const a of [-1,1])for(const b of [-g,g])v.push(unit([0,a,b]),unit([a,b,0]),unit([b,0,a]));return v})();
function stitch(w){
 const {x,y,r}=w.dot,{cw,ch,cols:C,rows:R,raw,cells}=w,[X,D]=w.ball.at,u=X*7+w.time*TAU,v=D*7,cu=cos(u),su=sin(u),cv=cos(v),sv=sin(v);
 for(let j=max(0,floor((y-r)/ch));j<=min(R-1,(y+r)/ch);j++)for(let i=max(0,floor((x-r)/cw));i<=min(C-1,(x+r)/cw);i++){
  const q=(j*C+i)*4;if(raw[q+3]!==7)continue;
  const a=((i+.5)*cw-x)/r,b=((j+.5)*ch-y)/r,c=sqrt(max(0,1-a*a-b*b)),a1=a*cu-c*su,c1=a*su+c*cu,b1=b*cv-c1*sv,c2=b*sv+c1*cv;
  if(PATCHES.some(p=>p[0]*a1+p[1]*b1+p[2]*c2>.955)){cells[q]=96;cells[q+1]=100;cells[q+2]=136;cells[q+3]=111}
 }
}
// Grass and earth thrown up by a slide tackle.
function turf(w,put){
 const M=playing(w,w.tick);
 for(const e of M.slides){
  const t=(M.loop?mod(w.tick-e.t+.3,JOURNEY):w.tick-e.t+.3)-.3;if(t<-.25||t>1.05)continue;
  for(let i=0;i<60;i++){
   const born=-.25+.75*i/60,v=t-born;if(v<0||v>.5)continue;
   const at=e.t+born,x=read(M,M.all[e.p].x,at),d=read(M,M.all[e.p].d,at),[X,Y]=w.L.ground(x,d),s=LENS/d,a=i*2.4,b=1-v/.5;
   put(X+cos(a)*s*.62*v+s*.10*cos(a),Y+sin(a)*s*.10-s*(1.1+.5*sin(i*7))*v+s*2.5*v*v,i%3?(i%2?44:39):42,...(i%4?[170*b+50,235*b+20,80*b]:[230*b+25,190*b+20,120*b]),true)
  }
 }
}
// Black outline around players and ball, also where one passes in front of another.
function keylines(w){
 const C=w.cols,R=w.rows,{depth,rgb,raw,cells}=w,z=w.zed||(w.zed=new Float32Array(C*R).fill(-1e7)),live=w.live||(w.live=[]);
 for(const k of live)z[k]=-1e7;live.length=0;
 for(let k=C,q=4*C+3;k<C*(R-1);k++,q+=4){
  const kind=raw[q];if(kind>4&&kind!==7)continue;const i=k%C;if(!i||i===C-1)continue;
  const at=4*C*((k-i)/C)+2*i;let d=-1e7;for(const u of [at,at+1,at+2*C,at+2*C+1])if(rgb[u]&&depth[u]>d)d=depth[u];
  if(d>500){z[k]=d;live.push(k)}
 }
 const around=[-C-1,-C,-C+1,-1,1,C-1,C,C+1];
 for(const k of live){const d=z[k];for(const o of around){const n=k+o;if(z[n]<0||d-z[n]>150)cells[n*4+3]=32}}
}
const routes=()=>({});
const THEME={
 layout,models,routes,pose,ambient,particles,
 meshes:{player:{deform:limbs,solid:true},ball:{solid:true,codes:{22:7}},banner:{deform:wave,solid:true}},
 frontZ:2600,
 light:{shafts:0,caustics:0,horizon:0,sway:0,shimmer:0,glitter:.10},
 dust:{density:0}
};
