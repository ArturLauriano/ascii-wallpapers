// The last move: knight, dragon and both armies, plus storm, mist, smoke and reflections.
const models=()=>{
 const o={champion:champion(),dragon:dragon()};
 const make={King:x=>robed('king',x),Bishop:x=>robed('bishop',x),Pawn:pawn,Rook:rook,Horse:steed};
 for(const side of ['white','black'])for(const k in make){const p=split(make[k](side));o[side+k]=p.body;o[side+k+'Head']=p.head}
 return o
};
const routes=()=>({});
// The engine draws one mesh at a time, so the deformations read the current subject from here.
const NOW={turn:0,nod:0,tilt:0,soft:false,spin:0,lift:0,heave:0,look:0,paw:0,horse:0,breath:0,jaw:0,wing:0,head:0,sway:0,neck:null,end:null,face:null,skull:null};
const turn=(q,px,py,t)=>{
 const s=sin(t),k=cos(t),x=q.x-px,y=q.y-py,a=q.a,b=q.b;
 q.x=px+x*k-y*s;q.y=py+x*s+y*k;q.a=a*k-b*s;q.b=a*s+b*k
};
const spinY=(q,t)=>{const s=sin(t),k=cos(t),x=q.x,z=q.z,a=q.a,c=q.c;q.x=x*k-z*s;q.z=x*s+z*k;q.a=a*k-c*s;q.c=a*s+c*k};
// Centre and radius of the face of each piece, and the height its head turns on.
const SKULL={King:[.05,.535,.200,.34],Bishop:[.05,.52,.178,.34],Pawn:[0,.60,.36,.30],Rook:[0,.27,.34,0],Horse:[.24,.60,.30,-.1]};
// Expression: brows up or down, heavy lids, a one-sided smirk, open jaw, wandering eyes.
const expression=(q,[cx,cy,r],f)=>{
 const {j}=q,z=q.z/r;
 if(j===11||j===12)q.y+=(j===11?f.browA:f.browB)*.135*r*(.5+abs(z));
 else if(j===13){q.y+=f.eyeY*.085*r;q.z+=f.eyeZ*.100*r}
 else if(j===14){const lip=cy-.55*r;q.y=lip+(q.y-lip)*(1+2.6*f.talk);q.y+=f.smirk*.17*r*max(-.4,z*1.6);q.x-=f.smirk*.04*r*abs(z)}
 else if(j===15)turn(q,cx-.15*r,cy-.25*r,-f.jaw);
 else if(j===16)q.y-=f.lid*.095*r;
 else if(j===17)q.x+=f.ear*.10*(q.y-cy)
};
const pieceHead=q=>{
 if(q.j>10)expression(q,NOW.skull,NOW.face);
 const w=NOW.soft?smooth(-.5,.45,q.y):1,k=cos(NOW.tilt*w),h=sin(NOW.tilt*w),y=q.y-NOW.skull[3],z=q.z,b=q.b,c=q.c;
 q.y=NOW.skull[3]+y*k-z*h;q.z=y*h+z*k;q.b=b*k-c*h;q.c=b*h+c*k;turn(q,0,NOW.skull[3],NOW.nod*w);spinY(q,NOW.turn*w);
 if(NOW.spin)spinY(q,NOW.spin)
};
const pieceBody=q=>{if(NOW.spin)spinY(q,NOW.spin)};
const FACE0={browA:0,browB:0,lid:.3,smirk:0,jaw:0,eyeY:0,eyeZ:0,ear:0,talk:0};
const championBody=(q,wave,theta)=>{
 const {j}=q;
 if(j===61)turn(q,WITHERS[0],WITHERS[1],NOW.horse*sat((q.x-.45)*2));
 else if(j===62)turn(q,KNEE[0],KNEE[1],NOW.paw);
 else if(j===60){const d=max(0,.28-q.y);q.x+=.13*d*sin(theta*9-d*2);q.z+=.10*d*sin(theta*7)}
 else if(j===63){const d=max(0,.1-q.y);q.z+=.05*d*sin(theta*14+q.x*6)*(q.z>0?1:-1);q.x+=.05*d*sin(theta*14+q.x*5)}
 else if(j>=80&&j<85||j>=10&&j<18){
  if(j>10&&j<18)expression(q,[.46,1.35,.205],NOW.face);
  // His face is turned a little to the viewer; the eyes stay on the dragon.
  if(j===82||j<18){q.x-=.42;spinY(q,.62);q.x+=.42}
  if(j===80)turn(q,SHOULDER[0],SHOULDER[1],NOW.lift);
  if(j===82||j<18)turn(q,.36,1.12,NOW.look);
  if(j===83){const u=sat((.20-q.x)/1.8),p=theta*22-u*6.5;q.y+=u*(.10*sin(p)+.05*sin(theta*33-u*11));q.z+=u*.12*cos(p);q.c+=.5*u*cos(p);q.b+=.4*u*sin(p)}
  if(j!==84)turn(q,SEAT[0],SEAT[1],NOW.heave)
 }
};
const STEPS=40;
const dragonBody=(q,wave,theta)=>{
 const {j}=q;
 if(j===20){
  const v=sat(q.x/NECK)*STEPS,i=min(STEPS-1,floor(v)),f=v-i,A=NOW.neck[i],B=NOW.neck[i+1],t=mix(A[3],B[3],f),s=sin(t),k=cos(t),y=q.y,over=q.x<0?q.x:0,a=q.a,b=q.b;
  q.x=mix(A[0],B[0],f)-y*s+over*k;q.y=mix(A[1],B[1],f)+y*k+over*s;q.z+=mix(A[2],B[2],f);q.a=a*k-b*s;q.b=a*s+b*k
 }else if(j===21||j===22){
  if(j===22)turn(q,.02,-.08,-NOW.jaw);
  spinY(q,NOW.sway);turn(q,0,0,NOW.head);const e=NOW.end;q.x+=e[0];q.y+=e[1];q.z+=e[2]
 }else if(j===30||j===31){
  const d=Math.hypot(q.x+.1,q.y-.42),far=j===31?1:0;
  turn(q,-.1,.42,(NOW.wing+.02*sin(theta*9+far))*min(1,d));
  q.z+=.05*d*sin(theta*13-d*2.4+far)
 }else if(j===40){const d=sat((-1.5-q.x)*.8);q.z+=.12*d*sin(theta*6);q.y+=.05*d*sin(theta*9)}
 else if(j===41){const k=1+.028*NOW.breath;q.y=.0+q.y*k;q.z*=k}
};
// Same projection the engine uses, for a single point of a mesh.
function project(x0,y0,size,yaw,elevation,[x,y,z]){
 const ca=cos(yaw),sa=sin(yaw),ce=cos(elevation),se=sin(elevation),X=x*ca-z*sa,z1=x*sa+z*ca,Y=y*ce-z1*se,Z=y*se+z1*ce,s=size/(1-Z*size/3790);
 return [x0+X*s,y0-Y*s]
}
const during=(t,spans,ramp)=>{let v=0;for(const [a,b] of spans)v=max(v,smooth(a,a+ramp,t)*(1-smooth(b-ramp,b,t)));return v};
const near=foot=>200+(foot-540)*5;
const ELEV=.16;
// What a click landed on. The knight and the pieces win over the dragon behind them.
function target(w,g){
 if(g.hit!==undefined)return g.hit;
 const {knight:k,pieces,dragon:d}=w.L;g.hit=null;
 if(abs(g.x-k.x)<k.size*1.25&&g.y<k.foot&&g.y>k.foot-k.size*2.9)return g.hit='knight';
 for(const p of [...pieces].sort((a,b)=>b.foot-a.foot))if(abs(g.x-p.x)<p.size*.5&&g.y<p.foot+8&&g.y>p.foot-2*p.size)return g.hit=p.i;
 if(g.x>d.x-d.size*2.6&&g.y<d.foot)g.hit='dragon';
 return g.hit
}
// The duel: the sword goes up and the dragon answers with fire while it is still raised. It
// repeats every ROUND seconds. A click on either of them starts one at once and restarts the
// count, so the next one comes ROUND seconds after the click. w.duel holds the last click, with
// the pose it interrupted and the click before it.
const ROUND=15,FIRST=4;
const duel=(w,g)=>{const hit=target(w,g);return hit==='knight'||hit==='dragon'};
const saluteAt=e=>smooth(0,1.15,e)*(1-smooth(6.15,7.3,e)),roarAt=e=>smooth(1.3,1.9,e)*(1-smooth(4.4,5,e));
function sword(w,time,D=w.duel){
 if(D&&time<D.at)return sword(w,time,D.prev||null);
 const e=time-(D?D.at:FIRST);
 return D&&e<ROUND?mix(D.sword,1,smooth(0,.7,e))*(1-smooth(5.4,6.6,e)):saluteAt(mod(e,ROUND))
}
function fireAt(w,time,D=w.duel){
 if(D&&time<D.at)return fireAt(w,time,D.prev||null);
 const e=time-(D?D.at:FIRST);
 return D&&e<ROUND?max(D.fire*(1-smooth(0,.4,e)),smooth(D.late,D.late+.4,e)*(1-smooth(D.late+3.2,D.late+3.9,e))):roarAt(mod(e,ROUND))
}
// Moments in which flames leave the mouth, around now. A new click cuts the older ones short.
function bursts(w,now){
 const out=[];let end=1e9;
 for(let D=w.duel||null;;D=D.prev||null){
  const from=D?D.at:FIRST,k=floor((min(now,end)-from)/ROUND),add=(t0,t1)=>{t1=min(t1,end);if(t1>t0&&now>t0&&now<t1+2)out.push({t0,t1,clock:now})};
  if(D)add(D.at+D.late+.35,D.at+D.late+3.3);
  for(const n of [k-1,k])if(!D||n>=1)add(from+n*ROUND+1.7,from+n*ROUND+4.6);
  if(!D)return out;
  end=D.at
 }
}
const PUFF=8;
function pose(w,time,now,feed,a){
 const {L,models:m}=w;let t=mod(time,JOURNEY);
 for(const g of w.gestures)if(!g.seen){
  g.seen=true;
  if(duel(w,g)){const D=w.duel;w.duel={at:g.at,late:g.hit==='knight'?.9:.25,sword:sword(w,g.at),fire:fireAt(w,g.at),prev:D&&{...D,prev:null}}}
 }
 const raise=sword(w,now),fire=fireAt(w,now);
 w.flames=bursts(w,now);w.mirrors=[];
 // Armies. Bodies, fallen pieces and their shadows never change: they are drawn once and kept.
 const S=w.still||(w.still={}),e0=ELEV,top=p=>p.foot-p.size*cos(e0),yawOf=p=>p.white?p.face:PI-p.face,light=p=>p.white?1.02:1.12;
 if(!S.rgb){
  const keep=w.time;w.time=0;
  for(const p of L.pieces){
   w.cast(p.x,p.foot-2,p.size*.95,p.size*.20,.72);w.cast(p.x,top(p),p.size*.72,p.size*1.12,.45);
   w.surface(m[p.kind],p.x,top(p),p.size,yawOf(p),0,0,0,near(p.foot),light(p),e0)
  }
  NOW.nod=NOW.turn=NOW.tilt=0;NOW.soft=false;NOW.spin=PI*.42;NOW.face={...FACE0,lid:1.6};NOW.skull=SKULL.Pawn;
  for(const p of L.fallen){
   w.cast(p.x,p.y+4,p.size*1.35,p.size*.30,.8);
   for(const part of ['','Head'])w.surface(m[p.kind+part],p.x,p.y-p.size*.46,p.size,p.yaw,0,-PI/2,0,near(p.y),1,.22)
  }
  NOW.spin=0;S.rgb=w.rgb.slice();S.depth=w.depth.slice();S.shadow=w.shadow.slice();w.time=keep
 }else{w.rgb.set(S.rgb);w.depth.set(S.depth);w.shadow.set(S.shadow)}
 for(const p of L.pieces)w.mirrors.push([p.x,p.foot,p.size*.62,p.size*2]);
 for(const p of L.fallen)w.mirrors.push([p.x,p.y,p.size*1.1,p.size]);
 // A silent quarrel, all in the faces: heavy lids, one brow up, a crooked mouth, eyes that measure
 // the rival from head to foot. Then the rival rolls its eyes and does the same. Only the dark
 // rook and some pawns shake their heads as well.
 // Faces are redrawn twelve times a second, on the frames in which the clouds rest.
 const beat=floor(now*12+1e-6);
 const exact=[t,a],busy=w.gestures.some(g=>target(w,g)!==null);if(!busy){t=mod(beat/12,JOURNEY);a=mod(beat/12,DURATION)*TAU/DURATION}
 if(S.beat===beat&&!busy){w.rgb.set(S.rgb2);w.depth.set(S.depth2)}else{
 for(const p of L.pieces){
  const i=p.i,s=p.white?1:-1,kind=p.kind.slice(5),pair='King Bishop Horse Rook Pawn'.split(' ').indexOf(kind)*3.7+(kind==='Pawn'?i*1.9:0);
  const u=mod(t+pair+(p.white?0:5.1),10),sneer=smooth(0,.5,u)*(1-smooth(4.6,5.3,u)),scoff=smooth(5.7,6.1,u)*(1-smooth(8.2,8.9,u));
  let poke=0;for(const g of w.gestures)if(target(w,g)===i){const e=now-g.at;poke=max(poke,smooth(0,.35,e)*(1-smooth(3.2,4.4,e)))}
  const shake=(p.kind==='whiteKing'?0:[.10,.16,.07][i%3])*sin((u-5.8)*4.6)*scoff,mutter=(sneer+.6*scoff)*pow(max(0,sin(u*2.1+i)),.6)*(.5+.5*sin(u*11+i)),blink=pow(max(0,sin(a*(9+i%4)+i*2.2)),60),awe=max(p.white?fire:raise*.6,0),f={...FACE0};
  // Down the rival and slowly up again, then a last glance aside.
  const scan=-1.25*smooth(.5,1.3,u)+1.7*smooth(2.2,3.6,u)-.45*smooth(5,5.8,u),aside=smooth(3.8,4.2,u)*(1-smooth(4.8,5.3,u)),roll=sat((u-5.9)/2.2);
  f.lid=.30+.78*sneer-.5*poke+1.3*blink+.15*scoff-.35*awe;f.browA=-.35+1.55*sneer+.9*scoff+1.4*awe+1.6*poke;f.browB=-.45-.75*sneer+.7*scoff+1.4*awe+1.4*poke;
  f.smirk=.25+1.75*sneer*(.75+.25*sin(u*2.4))-1.0*scoff;f.eyeY=scan*sneer+1.7*scoff*sin(PI*roll)+.12*sin(a*5+i);f.eyeZ=(1-poke)*(-.35*s-1.1*s*aside+1.5*scoff*cos(PI*roll)+.18*sin(a*(4+i%3)+i))+.6*poke*s;
  f.jaw=p.white?.02+.06*scoff+.10*awe:.05+sneer*(.06+.13*abs(sin(u*6)))+.18*awe+.18*poke;if(kind==='Horse')f.jaw=.04+.18*sneer*(.4+.6*abs(sin(u*4)))+.18*awe+.2*poke;
  f.ear=sin(a*(6+i%3)+i)*.5+1.6*sneer;f.talk=mutter+.8*awe;f.browA+=.45*sneer*sin(u*3.4);f.browB+=.35*scoff*sin(u*5);if(!p.white)f.jaw+=.10*mutter;
  // Heads leave the front of the body and look across the board.
  const across=kind==='Horse'?.02:p.white?.06:.16;
  NOW.face=f;NOW.skull=SKULL[kind];NOW.soft=kind==='Horse';
  const still=p.kind==='whiteKing'?.15:1;NOW.turn=-s*across+still*s*(.09*scoff-.12*sneer)+shake+.035*still*sin(a*(3+i%3)+i*2.1)+s*.40*poke;
  // Heads also lean over one shoulder, the way one looks at something of little worth.
  NOW.tilt=(kind==='Rook'||kind==='Horse'?.4:p.kind==='whiteKing'?.6:1)*((i%2?1:-1)*.15*sneer-(i%2?1:-1)*.07*scoff+.02*sin(a*(4+i%3)+i));
  NOW.nod=(kind==='Rook'?.4:1)*(.012*sin(a*(3+i%2)+i*1.3)+(.085*sneer+.05*sneer*sin(u*2.6))*(.45+.55*still)-.05*scoff+.05*awe+(kind==='Horse'?.07*sneer*sin(u*2.2):0));
  w.surface(m[p.kind+'Head'],p.x,top(p),p.size,yawOf(p),0,0,0,near(p.foot),light(p),e0)
 }
 if(!S.rgb2){S.rgb2=new Uint32Array(w.rgb.length);S.depth2=new Float32Array(w.depth.length)}
 S.rgb2.set(w.rgb);S.depth2.set(w.depth);S.beat=busy?-1:beat
 }
 [t,a]=exact;NOW.turn=NOW.nod=0;NOW.soft=false;
 // Dragon: breath first, because the smoke, the jaw and the neck all follow it.
 const D=L.dragon,phase=mod(t,PUFF),inhale=smooth(0,2.6,phase)*(1-smooth(2.9,4.4,phase)),puff=smooth(2.7,3.2,phase)*(1-smooth(4.6,5.8,phase)),blow=fire;
 NOW.breath=inhale*2-1+blow;NOW.jaw=.07+.20*puff+.50*blow+.02*sin(a*9);NOW.wing=.05*sin(a*4)+.05*inhale+.16*blow;
 const lean=.10*sin(a*3)+.05*sin(a*5+1),lift=.16*inhale-.10*fire;
 const P=[[.10,.12,0],[.52,.92+.03*inhale,.02],[.98,1.24+.10*inhale+lift*.2,.06+lean*.4],[1.38+lean*.3+.10*fire,1.06+lift*.7,.10+lean],[1.60+lean*.5+.12*fire,.76+lift,.12+lean*1.3]];
 const pts=[],far=80;let len=0;for(let i=0;i<=far;i++){const p=spline(P,i/far);if(i)len+=Math.hypot(p[0]-pts[i-1][0],p[1]-pts[i-1][1],p[2]-pts[i-1][2]);p[4]=len;pts.push(p)}
 NOW.neck=[];for(let s=0,i=1;s<=STEPS;s++){
  const d=len*s/STEPS;while(i<far&&pts[i][4]<d)i++;
  const A=pts[i-1],B=pts[i],f=sat((d-A[4])/(B[4]-A[4]||1));NOW.neck.push([mix(A[0],B[0],f),mix(A[1],B[1],f),mix(A[2],B[2],f),atan2(B[1]-A[1],B[0]-A[0])])
 }
 NOW.end=NOW.neck[STEPS];NOW.head=-.36+.10*sin(a*3+.8)+.10*inhale+.46*fire;NOW.sway=.12*sin(a*2);
 const yaw=PI-.26,e=.12,y=D.foot-1.52*D.size*cos(e),X=D.x;
 w.cast(X-.2*D.size,D.foot-4,D.size*1.7,D.size*.32,.85);w.cast(X-D.size*1.2,y-D.size*1.05,D.size*1.5,D.size*1.1,.62);w.cast(X+D.size*.2,y-D.size*.3,D.size*1.6,D.size*1.4,.55);
 w.surface(m.dragon,X,y,D.size,yaw,0,0,0,360,1.10,e);
 w.mirrors.push([X-.1*D.size,D.foot,D.size*1.5,D.size*1.5]);
 // Mouth and heading on screen, for smoke and fire.
 const c=cos(NOW.head),s=sin(NOW.head),at=(x,yy)=>project(X,y,D.size,yaw,e,[NOW.end[0]+x*c-yy*s,NOW.end[1]+x*s+yy*c,NOW.end[2]]);
 const mouth=at(.92,-.10),ahead=at(1.6,-.16),dx=ahead[0]-mouth[0],dy=ahead[1]-mouth[1],n=Math.hypot(dx,dy)||1;
 w.mouth={x:mouth[0],y:mouth[1],nx:at(.98,.04)[0],ny:at(.98,.04)[1],dx:dx/n,dy:dy/n};
 // Knight: tired eyes that never leave the dragon, a frown that hardens with the sword.
 const blinkK=pow(max(0,sin(a*7+1)),50);NOW.face={...FACE0,lid:.55-.35*raise+1.2*blinkK,browA:-.3-.7*raise+.25*sin(a*3),browB:-.3-.7*raise,smirk:.1,eyeY:.7,eyeZ:-.1,jaw:0};
 const K=L.knight,ke=.13,ky=K.foot-1.16*K.size*cos(ke),tired=1-raise;
 NOW.lift=1.86*raise+.030*tired*sin(a*6);NOW.heave=-.02+.022*sin(a*12)*(1+.4*tired)+.15*raise;NOW.look=.05+.05*sin(a*3)-.10*raise;
 NOW.horse=.16+.045*sin(a*6+1)+.07*sin(a*2)+.20*raise;NOW.paw=.10*sin(a*4)+.22*pow(max(0,sin(a*3+2)),6)*sin(a*30);
 w.cast(K.x,K.foot-2,K.size*1.35,K.size*.24,.85);w.cast(K.x-.1*K.size,ky-K.size*.3,K.size*1.6,K.size*1.35,.50);
 // Blade on screen, now and a few instants ago, for its trail of light.
 const blade=(lift,heave)=>[[.47,.20,.58],[.93,-1.13,.62]].map(([x,y,z])=>{const q={x,y,z,a:0,b:0,c:0};turn(q,SHOULDER[0],SHOULDER[1],lift);turn(q,SEAT[0],SEAT[1],heave);return project(K.x,ky,K.size,.10,ke,[q.x,q.y,q.z])});
 w.blade={raise,heat:fire,now:blade(NOW.lift,NOW.heave),past:Array.from({length:9},(_,i)=>{const r=sword(w,now-(i+1)*.035);return {r,at:blade(1.86*r,-.02+.15*r)}})};
 w.surface(m.champion,K.x,ky,K.size,.10,0,0,0,near(K.foot),1.06,ke);
 w.mirrors.push([K.x,K.foot,K.size*1.5,K.size*2.4])
}
// Everything that depends only on the screen size, prepared once.
function prepare(w){
 const {W,L,cols:C,rows:R}=w,sky=[],mist=[],cloud=lattice(7,16,16),veil=lattice(19,32,32),fine=lattice(5,64,64);
 for(let j=0,k=0;j<R;j++)for(let i=0;i<C;i++,k++){
  const x=(i+.5)*W/C,y=(j+.5)*H/R;
  if(y<FAR+6){
   const dx=x-L.sunX,dy=y-L.sunY,r=Math.hypot(dx,dy*1.1),ang=atan2(dy,dx),day=smooth(.62,.30,x/W);
   const at=((min(H/TYPE.mapY-1,y/TYPE.mapY|0))*(W/TYPE.mapX)+(x/TYPE.mapX|0))*4,[far,mid]=w.planes;
   sky.push({k,x,y,r,ang,day,open:mid[at+3]<20&&far[at]+far[at+1]+far[at+2]<12,lit:day*(.30+.70*exp(-r/520)),storm:smooth(.55,.9,x/W),fall:exp(-r/(560+160*L.wide))*(1-.25*smooth(FAR-90,FAR,y)),hell:smooth(.52,.95,x/W),glow:exp(-((dx/(300+90*L.wide))**2)-((dy/120)**2))})
  }
  const low=smooth(985,1075,y),edge=.62*exp(-(((y-FAR+4)/26)**2));
  if(low>.05||edge>.08)mist.push({k,x,y,low,edge,warm:smooth(.7,.1,x/W),red:smooth(.55,1,x/W)})
 }
 return {cloud,veil,fine,sky,mist}
}
function ambient(w,a){
 const S=w.storm||(w.storm=prepare(w)),{raw,shade,shadow,L,W,cols:C,rows:R}=w,T=w.tick/JOURNEY;
 const skyBeat=floor(w.tick*12+.5+1e-6),fresh=S.beat!==skyBeat;S.beat=skyBeat;
 const paint=(k,r,g,b)=>{const q=k*4;raw[q]=clamp8(r);raw[q+1]=clamp8(g);raw[q+2]=clamp8(b);shade[k]=max(raw[q],raw[q+1],raw[q+2])};
 const clock=mod(w.tick,JOURNEY),flash=(t0)=>{const e=clock-t0;return e<0||e>.7?0:max(exp(-e*9),.8*exp(-abs(e-.28)*22))},bolt=flash(18)+flash(55.5)+flash(101);
 // Clouds and rays are repainted twelve times a second and kept in between.
 const n0=S.sky.length,kept=S.kept||(S.kept=new Float32Array(n0*4));
 if(fresh){
  const now12=mod((skyBeat-.5)/12,JOURNEY),T=now12/JOURNEY,a=mod(now12,DURATION)*TAU/DURATION;
  // They are smooth, so they are sampled every few letters and interpolated.
  const gw=floor(W/12)+3,gh=floor((FAR+6)/16)+3,grid=S.grid||(S.grid=new Float32Array(gw*gh));
  for(let j=0;j<gh;j++)for(let i=0;i<gw;i++){
   const x=i*12+3,y=j*16+4,wx=x+60*S.veil(x/120-32*T,y/60+9),wy=y+34*S.veil(x/90+7-32*T,y/70);
   grid[j*gw+i]=.42*S.cloud(wx/210-16*T,wy/70)+.34*S.veil(wx/84-32*T,wy/30+4)
  }
  for(let e=0,o4=0;e<n0;e++,o4+=4){
   const {x,y,r,ang,day,hell,glow,fall,open}=S.sky[e];
   const ray=ang<=0||r>2400||fall<.02?0:smooth(.52,.78,.5+.28*sin(ang*17+2*a)+.22*sin(ang*31-3*a))*smooth(0,.5,ang)*fall;
   if(!open){kept[o4]=ray*74;kept[o4+1]=ray*52;kept[o4+2]=ray*18;continue}
   const grain=S.fine(x/27-64*T,y/14),gx=max(0,(x-3)/12),gy=max(0,(y-4)/16),gi=gx|0,gj=gy|0,fx=gx-gi,fy=gy-gj,o=gj*gw+gi,p=grid[o]+(grid[o+1]-grid[o])*fx,c=p+(grid[o+gw]+(grid[o+gw+1]-grid[o+gw])*fx-p)*fy+.24*grain;
   const v=smooth(.42,.74,c),rim=c>.50&&c<.70?smooth(.50,.58,c)*(1-smooth(.60,.70,c)):0,gap=(1-v)*glow,lit=S.sky[e].lit,dim=.55+.55*grain;
   kept[o4]=(v*(60+90*lit+50*hell)+glow*62+gap*120+rim*(150*lit+58*hell)+ray*190)*.80*dim;
   kept[o4+1]=(v*(58+44*lit-4*hell)+glow*32+gap*100+rim*(98*lit+12*hell)+ray*146)*.76*dim;
   kept[o4+2]=(v*(92-10*lit-22*hell)+glow*12+gap*56+rim*(36*lit+6*hell)+ray*70)*.86*dim;kept[o4+3]=.25+v
  }
 }
 for(let e=0,o4=0;e<n0;e++,o4+=4){
  const {k,open,storm}=S.sky[e],q=k*4,kind=raw[q+3];if(kind<5||kind===7)continue;
  const f=shadow[k];
  if(open){const L2=bolt?bolt*storm*kept[o4+3]:0;paint(k,(kept[o4]+L2*170)*f,(kept[o4+1]+L2*130)*f,(kept[o4+2]+L2*190)*f)}
  else if(kept[o4]>2)paint(k,raw[q]+kept[o4]*f,raw[q+1]+kept[o4+1]*f,raw[q+2]+kept[o4+2]*f)
 }
 // Fire answers in the cracks: a slow pulse runs over the dark army.
 const pulse=.5*w.flames.reduce((v,f)=>max(v,during(f.clock,[[f.t0,f.t1]],.3)),0);
 // Golden light reaches the figures from the left, ember light from the right, and the
 // dragon's fire paints whatever is close to it.
 const M=w.mouth,fx=M.x+M.dx*330,fy=M.y+M.dy*330+20,warm=S.tint||(S.tint=Float32Array.from({length:C},(_,i)=>smooth(.52,.02,(i+.5)/C))),hot=S.hot||(S.hot=Float32Array.from({length:C},(_,i)=>smooth(.54,1,(i+.5)/C)));
 for(let j=0,k=0,q=0;j<R;j++)for(let i=0;i<C;i++,k++,q+=4){
  if(raw[q+3]>4)continue;
  let r=raw[q],g=raw[q+1],b=raw[q+2];const y=(j+.5)*H/R,W1=warm[i],H1=hot[i]*smooth(200,900,y);
  if(H1>0&&r>=150&&g<=r*.56&&b<=r*.5){const v=.80+pulse+.32*sin(4*a+i*.055*W/(C*6)+j*.11)+.12*sin(9*a-i*.06);r*=v;g*=v*(.9+.5*pulse);b*=v}
  else{r*=1+.10*W1+.16*H1;g*=1+.01*W1-.10*H1;b*=1-.16*W1-.14*H1}
  if(pulse>.01){const X=(i+.5)*W/C,d=((X-fx)**2+((y-fy)*1.2)**2)/230000,f=pulse*2*exp(-d);r+=(r*.9+26)*f;g+=(g*.35+9)*f;b*=1-.4*f}
  paint(k,r,g,b)
 }
 // Polished marble: every figure is mirrored below its feet.
 const cw=W/C,ch=H/R;
 for(const [x,foot,half,tall] of w.mirrors){
  const i0=max(0,floor((x-half)/cw)),i1=min(C-1,Math.ceil((x+half)/cw)),j0=floor(foot/ch),n=min(R-1-j0,floor(min(NEAR-foot,tall*.62)/ch));
  for(let d=1;d<n;d++)for(let i=i0;i<=i1;i++){
   const k=(j0+d)*C+i,q=k*4;if(raw[q+3]!==6)continue;
   const s=((j0-floor(d*1.25))*C+i)*4;if(s<0||raw[s+3]>4)continue;
   const v=.42*(1-d/n);paint(k,raw[q]*(1-v*.6)+raw[s]*v,raw[q+1]*(1-v*.6)+raw[s+1]*v,raw[q+2]*(1-v*.6)+raw[s+2]*v)
  }
 }
 for(const {k,x,y,low,edge,warm,red} of S.mist){
  const q=k*4,kind=raw[q+3];if(kind<5||kind===7)continue;
  const n=.55*S.veil(x/150-32*T,y/46+.3*sin(x*.006+2*a))+.45*S.fine(x/62+64*T,y/24),v=smooth(.34,.76,n)*max(low,edge)*(kind===5||low?1:.8);
  if(v<.03)continue;
  const o=1-v*.75;paint(k,raw[q]*o+v*(92+62*warm+34*red),raw[q+1]*o+v*(94+38*warm-14*red),raw[q+2]*o+v*(120-14*warm-26*red))
 }
 breath(w,S,paint,T)
}
// Soft round puffs blended over the finished colours. Fire also changes the alphabet.
function blob(w,S,x,y,r,strength,colour,paint,T,hot){
 const {cols:C,rows:R,W,raw}=w,cw=W/C,ch=H/R,i0=max(0,floor((x-r)/cw)),i1=min(C-1,Math.ceil((x+r)/cw)),j0=max(0,floor((y-r)/ch)),j1=min(R-1,Math.ceil((y+r)/ch));
 for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){
  const X=(i+.5)*cw,Y=(j+.5)*ch,d=((X-x)**2+(Y-y)**2)/(r*r);if(d>.97)continue;
  const n=hot?S.fine(X/26+128*T,Y/20+64*T):.6*S.fine(X/40+128*T,Y/17+128*T)+.4*S.veil(X/19+64*T,Y/30+64*T),v=strength*(1-d)*(hot?smooth(.20,.72,n+.25*(1-d)):smooth(.42,.80,n+.12*(1-d)));if(v<.04)continue;
  const k=j*C+i,q=k*4,o=1-min(1,v);
  if(hot&&v>.25)raw[q+3]=6;
  paint(k,raw[q]*o+colour[0]*v,raw[q+1]*o+colour[1]*v,raw[q+2]*o+colour[2]*v)
 }
}
function breath(w,S,paint,T){
 const M=w.mouth,t=mod(w.tick,JOURNEY),turnNow=floor(t/PUFF);
 for(let c=0;c<2;c++)for(let i=0;i<11;i++){
  const age=t-((turnNow-c)*PUFF+3+i*.17);if(age<0||age>5.6)continue;
  const go=170*(1-exp(-age*1.3)),x=M.nx+M.dx*go+22*sin(i*2.4)*age*.7-9*age,y=M.ny+M.dy*go*.55-17*age-3*age*age+16*sin(i*1.7)*age*.6,k=smooth(0,.25,age)*(1-smooth(2.2,5.6,age)),warm=exp(-age*2.2);
  blob(w,S,x,y,15+30*pow(age,.8),.80*k*mix(1,.45,sat(age/3)),[142+110*warm,132+20*warm,150-60*warm],paint,T,false)
 }
 for(const {t0,t1,clock} of w.flames)for(let i=0,n=floor((t1-t0)/.05);i<n;i++){
  const age=clock-(t0+i*.05);if(age<0||age>1.05)continue;
  const u=age/1.05,go=690*age*(1-.25*u)*(1+.2*w.L.wide),side=sin(i*2.7)*26*u,x=M.x+M.dx*go-M.dy*side,y=M.y+M.dy*go+M.dx*side-70*u*u;
  const col=u<.22?[255,246,190]:u<.5?[255,190,60]:u<.78?[250,104,26]:[150,44,30];
  blob(w,S,x,y,16+92*pow(u,.8),1.15*(1-smooth(.62,1,u)),col,paint,T,true)
 }
}
// Light laid over the finished letters: it adds colour and, where strong, a brighter glyph.
function shine(w,x,y,b,col){
 const i=floor(x/w.cw),j=floor(y/w.ch);if(b<.03||i<0||j<0||i>=w.cols||j>=w.rows)return;
 const q=(j*w.cols+i)*4,c=w.cells;for(let e=0;e<3;e++)c[q+e]=min(255,c[q+e]+col[e]*b);
 if(b>.22)c[q+3]=b>.75?35:b>.45?42:43
}
// Soft disc of light.
function halo(w,x,y,r,b,col){
 const {cw,ch}=w;for(let j=-Math.ceil(r/ch);j<=r/ch;j++)for(let i=-Math.ceil(r/cw);i<=r/cw;i++){const d=(i*i*cw*cw+j*j*ch*ch)/(r*r);if(d<1)shine(w,x+i*cw,y+j*ch,b*(1-d)*(1-d),col)}
}
// Four long rays, four short ones, a white heart and a halo.
function star(w,x,y,size,b,col){
 if(b<=.03)return;
 const cw=w.cw,ch=w.ch,n=Math.ceil(size*1.25/cw),m=Math.ceil(size*1.25/ch),X=(floor(x/cw)+.5)*cw,Y=(floor(y/ch)+.5)*ch;
 halo(w,X,Y,size*.62,b*.75,col);
 for(let i=-n;i<=n;i++){const v=b*(1-abs(i)/(n+1))**1.5*1.5;shine(w,X+i*cw,Y,v,[255,255,255]);if(abs(i)<n*.4)for(const s of [1,-1])shine(w,X+i*cw,Y+s*ch,v*.45,col)}
 for(let j=-m;j<=m;j++){const v=b*(1-abs(j)/(m+1))**1.5*1.5;shine(w,X,Y+j*ch,v,[255,255,255]);if(abs(j)<m*.4)for(const s of [1,-1])shine(w,X+s*cw,Y+j*ch,v*.6,col)}
 const d=floor(size*.45/cw);for(let i=1;i<=d;i++)for(const s of [1,-1])for(const t of [1,-1])shine(w,X+s*i*cw,Y+t*i*cw,b*(1-i/(d+1)),col)
}
const GILT=[255,214,120],PALE=[190,215,255];
function sparkles(w,a){
 const {L,W}=w,t=mod(w.tick,JOURNEY),S=w.still,C=w.width;
 // Places that catch the light: bright gold, gems and ivory of the white army, chosen once.
 if(!S.spots){
  const pool=[],random=rng(4431);
  for(let j=20;j<w.height*.84;j++)for(let i=0;i<C*.44;i++){
   const v=S.rgb[j*C+i];if(!v)continue;const r=v>>16&255,g=v>>8&255,b=v&255;
   if(r>236&&g>165&&b<135||r>248&&g>240&&b>215&&random()<.12||b>225&&r<130)pool.push(j*C+i)
  }
  S.spots=Array.from({length:54},(_,i)=>({k:pool[floor(random()*pool.length)],laps:14+floor(random()*10),phase:random(),size:20+random()*34,gold:i%3>0}))
 }
 for(const s of S.spots){
  const u=mod(t*s.laps/JOURNEY+s.phase,1)*JOURNEY/s.laps;if(u>.85||s.k===undefined||w.depth[s.k]>S.depth[s.k]+20)continue;
  const b=sin(PI*u/.85)**1.5;star(w,(s.k%C+.5)*w.cw/2,(floor(s.k/C)+.5)*w.ch/2,s.size*(.5+.5*b),b,s.gold?GILT:PALE)
 }
 // Crown, mitre, tower and the pennants of the golden castle.
 const tips=[];for(const p of L.pieces)if(p.white&&!/Pawn/.test(p.kind))tips.push([p.x+p.size*(.04+.16*sin(p.i*2)),p.foot-p.size*(/King/.test(p.kind)?1.86:1.72)]);
 for(let i=0;i<6;i++)tips.push([W*.224+(i-2.5)*36,250-abs(i-2.5)*-26-90]);
 tips.forEach(([x,y],i)=>{const laps=13+i%5*2,u=mod(t*laps/JOURNEY+i*.377,1)*JOURNEY/laps;if(u<.8){const b=sin(PI*u/.8);star(w,x,y,20+20*b,b,GILT)}});
 // Motes of light that pop above the ivory army and rise a little before they fade.
 for(let i=0;i<54;i++){
  const laps=15+i%7*2,u=mod(t*laps/JOURNEY+i*.61803,1),lap=floor(mod(t*laps/JOURNEY+i*.61803,laps)),x=mod(i*.7548+lap*.3819,1)*W*.43,y=130+mod(i*.5698+lap*.6180,1)*700;
  if(u<.22){const v=u/.22,b=sin(PI*v);shine(w,x,y-26*v,b,i%2?GILT:[255,250,235]);if(i%3===0)star(w,x,y-26*v,9,b*.8,GILT)}
 }
 // The sword. A fan of light follows every swing.
 const {now:[h,p],past,raise}=w.blade;let from=[h,p],last=raise;
 past.forEach(({r,at},i)=>{
  const speed=min(1,abs(r-last)*24);last=r;
  if(speed>.05)for(let g=0;g<6;g++){
   const u=g/6,A=[mix(from[0][0],at[0][0],u),mix(from[0][1],at[0][1],u)],B=[mix(from[1][0],at[1][0],u),mix(from[1][1],at[1][1],u)],fade=1-(i+u)/9;
   for(let e=0;e<=60;e++){const f=.15+.85*e/60;shine(w,mix(A[0],B[0],f),mix(A[1],B[1],f),speed*.70*f*f*fade*fade*(e>56?2.2:1),i<3?PALE:[96,140,255])}
  }
  from=at
 });
 const on=f=>[mix(h[0],p[0],f),mix(h[1],p[1],f)];
 if(raise>.02){for(let e=0;e<=60;e++){const f=e/60;shine(w,...on(f),(.28+.10*sin(a*60))*raise,PALE)}}
 // A gleam runs from the guard to the point and bursts there: often when raised, rarely at rest.
 const lit=raise>.55,laps=lit?80:20,u=mod(t*laps/JOURNEY,1)*JOURNEY/laps;
 if(u<.55){const f=smooth(0,.55,u);for(let e=-5;e<=5;e++)shine(w,...on(sat(f+e*.022)),(1-abs(e)/6)*(lit?1:.7),[235,245,255]);star(w,...on(f),lit?26:14,.9,PALE)}
 else if(u<1.25){const v=(u-.55)/.7,b=1-v;star(w,...p,(lit?96+70*w.blade.heat:30)*(.55+.45*sin(PI*min(1,v*1.6))),b,PALE);
  if(lit)for(let i=0;i<14;i++){const q=i*2.4,d=70*v*(.5+.5*mod(i*.618,1));shine(w,p[0]+cos(q)*d,p[1]+sin(q)*d*.8+36*v*v,b,i%2?GILT:[255,255,255])}}
 // Steel and gilding on the rider.
 const K=L.knight;[[.18,1.75],[-.05,1.42],[.42,1.05],[-.62,1.12],[.86,1.45]].forEach(([x,y],i)=>{const laps=14+i*2,u=mod(t*laps/JOURNEY+i*.29,1)*JOURNEY/laps;if(u<.7){const b=sin(PI*u/.7);star(w,K.x+x*K.size,K.foot-y*K.size,12+14*b,b*.9,i%2?GILT:PALE)}})
}
function particles(w,put,a){
 // Black keylines keep every figure apart from the board, the sky and whoever stands behind.
 const C=w.cols,R=w.rows,{raw,cells,depth,rgb}=w,v=w.storm,z=v.z||(v.z=new Float32Array(C*R).fill(-1e7)),live=v.live||(v.live=[]);
 for(const k of live)z[k]=-1e7;
 live.length=0;
 for(let k=C,q=4*C+3;k<C*(R-1);k++,q+=4){
  if(raw[q]>4)continue;
  const i=k%C;if(!i||i===C-1)continue;
  const at=4*C*((k-i)/C)+2*i;let d=-1e7;
  for(const u of [at,at+1,at+2*C,at+2*C+1])if(rgb[u]&&depth[u]>d)d=depth[u];
  z[k]=d;live.push(k)
 }
 for(const k of live)for(const o of [-C,-1,1,C]){const n=k+o;if(z[n]<-1e6?raw[n*4+3]!==6||n/C*w.ch>FAR:z[k]-z[n]>90){const q=n*4;cells[q]=cells[q+1]=cells[q+2]=0;cells[q+3]=32}}
 // Embers over the dark army, slow golden dust over the ivory one.
 const {W}=w,t=w.time/DURATION;
 for(let i=0;i<120+70*w.L.wide;i++){
  const s=mod(i*.61803,1),r=mod(i*.7548,1),hot=i%4>0,u=mod(r+t*(hot?2+i%3:1),1),x=(hot?mix(.52,1.0,s):mix(0,.46,s))*W+(hot?34:20)*sin(a*(3+i%3)+i)+u*(hot?-40:26),y=hot?mix(1000,60,u):mix(120,900,u);
  const k=sin(PI*u)*(.55+.45*sin(a*(8+i%5)+i*3));if(k<.2)continue;
  if(hot)put(x,y,i%3?42:39,255*k,(90+90*(i%2))*k,24*k);else put(x,y,46,255*k,214*k,130*k)
 }
 sparkles(w,a);
 // Every accepted click answers at once with a ring of sparks.
 for(const g of w.gestures){
  const e=w.tick-g.at;if(target(w,g)===null||e>1.1)continue;
  const dark=g.x>W*.5,k=1-e/1.1;for(let i=0;i<30;i++){const u=i*TAU/30,d=16+90*e;put(g.x+cos(u)*d,g.y+sin(u)*d*.7,i%2?42:43,255*k,(dark?120:216)*k,(dark?40:130)*k,true)}
 }
}
const THEME={
 layout,models,routes,pose,ambient,particles,
 meshes:{body:{deform:pieceBody,solid:true},head:{deform:pieceHead,solid:true},champion:{deform:championBody,solid:true},dragon:{deform:dragonBody,solid:true}},
 frontZ:2900,
 light:{shafts:0,caustics:0,horizon:0,sway:0,shimmer:0,glitter:0},
 dust:{density:0}
};
