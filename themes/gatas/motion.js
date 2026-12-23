// THE PUPPET. A pose is a list of numbers, so any two poses can be blended.
// Local axes: X towards the nose, Y up from the floor, Z to the near side of the picture.
const SPINE=0,LEGS=20,TAIL=84,HEAD=104,JAW=110,EARS=111,EYES=112,PUFF=113,SIZE=114;
function posed({spine,legs,tail,head,jaw=0,ears=0,eyes=1,puff=1}){
 const p=new Float32Array(SIZE);
 spine.forEach((v,i)=>p.set(v,SPINE+i*4));legs.forEach((l,i)=>l.forEach((v,j)=>p.set(v,LEGS+i*16+j*4)));tail.forEach((v,i)=>p.set(v,TAIL+i*4));
 p.set(head,HEAD);p[JAW]=jaw;p[EARS]=ears;p[EYES]=eyes;p[PUFF]=puff;return p
}
const blend=(a,b,k)=>{if(k<=0)return a;if(k>=1)return b;const p=new Float32Array(SIZE);for(let i=0;i<SIZE;i++)p[i]=a[i]+(b[i]-a[i])*k;return p};
const leg=(z,...v)=>v.map(([x,y,r,dz=0])=>[x,y,z+(z<0?-1:1)*dz,r]);
// The same pose seen from the other side, for cats that face left.
function mirrored(p){
 const q=Float32Array.from(p);
 for(let i=0;i<5;i++){q[SPINE+i*4+2]*=-1;q[TAIL+i*4+2]*=-1}
 for(let l=0;l<4;l++)for(let i=0;i<16;i++){const v=p[LEGS+(l^1)*16+i];q[LEGS+l*16+i]=i%4===2?-v:v}
 for(const i of [2,3,5])q[HEAD+i]*=-1;
 return q
}
const SITTING={
 spine:[[-.27,.15,0,.17],[-.25,.36,0,.205],[-.10,.55,0,.175],[.06,.69,0,.125],[.15,.78,0,.095]],
 legs:[leg(.075,[.06,.50,.075],[.13,.29,.054],[.14,.12,.040],[.20,.032,.046]),leg(-.075,[.08,.50,.075],[.19,.29,.054],[.21,.12,.040],[.27,.032,.046]),
  leg(.12,[-.22,.21,.150],[-.10,.17,.100,.03],[-.16,.05,.052,.04],[-.01,.034,.044,.05]),leg(-.12,[-.22,.21,.150],[-.10,.17,.100,.03],[-.16,.05,.052,.04],[-.01,.034,.044,.05])],
 tail:[[-.34,.09,0,.060],[-.50,.055,.06,.052],[-.64,.05,.14,.048],[-.74,.05,.10,.042],[-.80,.06,.02,.026]],head:[.23,.86,0,0,0,0]
};
const SIT=posed(SITTING);
const SNIFF=posed({...SITTING,spine:[[-.27,.15,0,.17],[-.24,.36,0,.200],[-.06,.55,0,.170],[.14,.68,0,.120],[.26,.74,0,.092]],head:[.37,.79,0,.22,.04,0]});
const SWAT=posed({...SITTING,spine:[[-.27,.15,0,.17],[-.26,.37,0,.200],[-.12,.57,0,.170],[.02,.71,0,.120],[.09,.79,0,.092]],head:[.16,.88,0,.15,-.10,0],ears:.35,
 legs:[leg(.075,[.06,.58,.080],[.30,.72,.060,.07],[.40,.94,.052,.10],[.45,1.13,.070,.10]),...SITTING.legs.slice(1)]});
const SMACK=posed({...SITTING,spine:[[-.25,.16,0,.17],[-.20,.38,0,.200],[.00,.57,0,.170],[.17,.70,0,.120],[.26,.77,0,.092]],head:[.34,.85,0,0,-.16,0],ears:.45,
 legs:[leg(.075,[.10,.58,.080],[.36,.74,.060,.06],[.60,.93,.052,.09],[.76,.98,.070,.10]),...SITTING.legs.slice(1)]});
const OUCH=posed({...SITTING,spine:[[-.29,.15,0,.17],[-.29,.35,0,.205],[-.16,.52,0,.180],[-.01,.60,0,.130],[.08,.63,0,.100]],head:[.18,.62,.03,.25,-.55,.35],ears:1,eyes:.12,puff:1.2});
const ANGRY=posed({...SITTING,spine:[[-.30,.28,0,.175],[-.26,.50,0,.190],[-.08,.60,0,.175],[.09,.64,0,.130],[.19,.68,0,.100]],head:[.30,.70,0,0,-.05,0],jaw:.9,ears:1,eyes:.75,puff:1.9,
 tail:[[-.38,.30,0,.060],[-.52,.44,0,.058],[-.58,.64,.02,.056],[-.52,.82,.04,.050],[-.42,.90,.04,.028]]});
// The one in the pink collar: chest down, rump up, paws towards the ball.
const POUNCE=posed({
 spine:[[-.42,.36,0,.165],[-.24,.43,0,.180],[.02,.33,0,.165],[.20,.29,0,.120],[.30,.33,0,.092]],
 legs:[leg(.10,[.10,.24,.075],[.28,.12,.056],[.46,.075,.044],[.60,.045,.050]),leg(-.09,[.12,.24,.075],[.32,.13,.056],[.50,.08,.044],[.66,.050,.050]),
  leg(.12,[-.38,.34,.145],[-.22,.18,.095,.03],[-.44,.11,.052,.03],[-.32,.034,.046,.03]),leg(-.12,[-.38,.34,.145],[-.24,.18,.095,.03],[-.48,.11,.052,.03],[-.38,.034,.046,.03])],
 tail:[[-.52,.44,0,.056],[-.60,.60,0,.052],[-.58,.76,0,.048],[-.48,.88,0,.044],[-.35,.89,0,.026]],head:[.42,.36,.04,.58,-.10,0]
});
// Her friend lies on the side, belly to us, one paw in the air.
const LYING_DOWN=posed({
 spine:[[-.46,.17,0,.160],[-.24,.20,0,.185],[.04,.19,0,.170],[.22,.18,.01,.125],[.32,.19,.02,.095]],
 legs:[leg(.06,[.12,.30,.075],[.30,.47,.056],[.50,.49,.045],[.64,.40,.056]),leg(-.02,[.14,.12,.070],[.34,.06,.052],[.48,.05,.044],[.60,.045,.050]),
  leg(.10,[-.42,.20,.140],[-.20,.14,.088,.08],[-.12,.08,.056,.16],[.06,.055,.052,.20]),leg(-.06,[-.42,.20,.130],[-.28,.12,.088],[-.44,.05,.055],[-.30,.045,.050])],
 tail:[[-.58,.20,0,.056],[-.72,.28,0,.052],[-.78,.46,0,.048],[-.74,.62,0,.044],[-.62,.70,0,.026]],head:[.42,.23,.07,.80,-.02,.34]
});
const STARTLED=posed({
 spine:[[-.32,.42,0,.155],[-.20,.62,0,.170],[.04,.66,0,.165],[.22,.58,0,.120],[.32,.56,0,.092]],
 legs:[leg(.10,[.12,.52,.075],[.20,.32,.054],[.24,.16,.042],[.32,.035,.048]),leg(-.10,[.12,.52,.075],[.24,.32,.054],[.30,.16,.042],[.40,.035,.048]),
  leg(.11,[-.30,.44,.130],[-.22,.26,.080],[-.38,.15,.050],[-.34,.034,.046]),leg(-.11,[-.30,.44,.130],[-.26,.26,.080],[-.44,.15,.050],[-.42,.034,.046])],
 tail:[[-.44,.50,0,.060],[-.52,.70,0,.066],[-.54,.88,0,.066],[-.50,1.04,0,.056],[-.44,1.14,0,.030]],head:[.42,.60,.02,.30,.05,0],jaw:.5,ears:.9,eyes:1.45,puff:2.0
});
const CURIOUS=posed({...SITTING,spine:[[-.27,.15,0,.17],[-.24,.37,0,.200],[-.06,.58,0,.168],[.08,.74,0,.118],[.15,.85,0,.090]],head:[.23,.95,0,0,.06,0],ears:-.25,eyes:1.2,
 tail:[[-.36,.09,0,.058],[-.52,.08,.02,.052],[-.64,.18,.03,.048],[-.66,.34,.02,.042],[-.58,.42,0,.026]]});
// The white one lies on the chaise like a sphinx. She has a stub of a tail and no right hind leg, the
// one on our side: only the round hip is there. The other hind leg is tucked under her, out of sight.
const RESTING=posed({
 spine:[[-.46,.17,0,.175],[-.22,.235,0,.225],[.08,.24,0,.210],[.27,.36,0,.150],[.35,.48,0,.115]],
 legs:[leg(.12,[.18,.17,.095],[.34,.07,.065],[.48,.055,.054],[.62,.048,.056]),leg(-.10,[.20,.17,.095],[.40,.07,.065],[.56,.055,.054],[.72,.048,.056]),
  leg(.04,[-.36,.20,.150],[-.31,.19,.145],[-.27,.18,.130],[-.24,.18,.100]),leg(-.14,[-.36,.18,.160],[-.12,.13,.110],[-.22,.06,.060],[-.02,.045,.050])],
 tail:[[-.54,.26,.02,.070],[-.575,.285,.02,.072],[-.61,.31,.02,.070],[-.64,.33,.02,.062],[-.66,.345,.02,.042]],head:[.41,.63,0,-.6,.08,0]
});
// Two rigid bones between a joint and a foot; side says where the knee points.
function knee(x0,y0,x1,y1,a,b,side){
 let X=x1-x0,Y=y1-y0,l=Math.hypot(X,Y)+1e-4;const m=min(l,a+b-.002),u=(a*a-b*b+m*m)/(2*m),h=sqrt(max(0,a*a-u*u));X/=l;Y/=l;
 return [x0+X*u-Y*h*side,y0+Y*u+X*h*side]
}
// Walk and gallop. phase counts strides, run goes from 0 (walk) to 1 (gallop), go from 0 (still).
function gait(phase,run,go){
 const p=new Float32Array(SIZE),f=phase*TAU,set=(at,x,y,z,r)=>{p[at]=x;p[at+1]=y;p[at+2]=z;p[at+3]=r};
 const flex=run*go*sin(f),hop=run*go*.045*sin(f+1.1),bob=(1-run)*go*.010*sin(2*f),h=.50-.03*run+hop+bob,stretch=.045*flex;
 set(0,-.42-stretch,h+.01,0,.155);set(4,-.20-stretch*.5,h+.035-flex*.055,0,.165);set(8,.08,h+.025-flex*.045,0,.162);set(12,.27+stretch,h+.08+.02*flex,0,.120);set(16,.37+stretch,h+.15-.05*run,0,.092);
 const offs=[mix(.0,.0,run),mix(.5,.12,run),mix(.75,.52,run),mix(.25,.62,run)];
 for(let l=0;l<4;l++){
  const front=l<2,z=(l&1?-1:1)*(front?.085:.10),u=f+offs[l]*TAU,s=sin(u),c=cos(u),reach=go*mix(.15,.33,run),lift=go*mix(.09,.17,run)*max(0,c);
  const X=front?.17+stretch:-.36-stretch,Y=h-.03,x=X+(front?.05:-.02)+s*reach,y=.032+lift,at=LEGS+l*16;
  if(front){const wx=x-.03-lift*.25,wy=y+.085,[kx,ky]=knee(X,Y,wx,wy,.23,.22,-1);set(at,X,Y,z,.080);set(at+4,kx,ky,z,.058);set(at+8,wx,wy,z,.044);set(at+12,x+.02,y,z,.048)}
  else{const wx=x-.085-lift*.3,wy=y+.115,[kx,ky]=knee(X,Y,wx,wy,.23,.22,1);set(at,X,Y,z,.135);set(at+4,kx,ky,z,.082);set(at+8,wx,wy,z,.050);set(at+12,x,y,z,.046)}
 }
 const w=.05*sin(f*.5),up=(1-run)*.26;
 set(TAIL,-.54-stretch,h+.05,0,.056);set(TAIL+4,-.70,h+.10+up*.5+.03*flex,w,.052);set(TAIL+8,-.86+up*.3,h+.10+up+.05*flex,w*1.6,.048);set(TAIL+12,-1.00+up*.9,h+.08+up*1.5+.03*flex,w*2,.042);set(TAIL+16,-1.12+up*1.6,h+.08+up*1.8-.02*flex,w*2,.026);
 p[HEAD]=.50+stretch;p[HEAD+1]=h+.21-.09*run+.02*flex;p[HEAD+4]=-.04;p[EYES]=1;p[PUFF]=1;return p
}

const TILT=.24;
// THE DEFORMATION. Curves of the cat being drawn, sampled once per frame: place, two axes, radius.
const TRACK=RINGS.map(n=>new Float32Array((n+1)*10)),SKULL={m:new Float32Array(9),x:0,y:0,z:0,jaw:0,ears:0,k:1,band:15*10,turn:0};
const COUNT=[5,4,4,4,4,5],START=[SPINE,LEGS,LEGS+16,LEGS+32,LEGS+48,TAIL];
function curves(p,fat,head,bushy){
 for(let c=0;c<6;c++){
  const n=RINGS[c],pts=[],T=TRACK[c];for(let i=0;i<COUNT[c];i++){const o=START[c]+i*4;pts.push([p[o],p[o+1],p[o+2],p[o+3]*(c===5?p[PUFF]*bushy:c?mix(1,fat,.5):fat*(1+(p[PUFF]-1)*.12))])}
  const s=[];for(let i=0;i<=n;i++)s.push(spline(pts,(i-1)/(n-2)));
  // Both ends are closed with a round cap.
  for(const [i,j,k] of [[0,1,2],[n,n-1,n-2]]){const a=s[j],b=s[k],l=Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2])+1e-5,r=a[3]*.75;s[i]=[a[0]+(a[0]-b[0])/l*r,a[1]+(a[1]-b[1])/l*r,a[2]+(a[2]-b[2])/l*r,.001];a[3]*=.88}
  for(let i=0,o=0;i<=n;i++,o+=10){
   const a=s[max(0,i-1)],b=s[min(n,i+1)],q=s[i];let X=b[0]-a[0],Y=b[1]-a[1],Z=b[2]-a[2],l=Math.hypot(X,Y,Z)+1e-6;X/=l;Y/=l;Z/=l;
   // e points to the back of the animal, f to its side.
   let ex=-Y,ey=X,ez=0;const m=Math.hypot(ex,ey);if(m<.25){ex=0;ey=1;ez=0;const d=Y;ex-=X*d;ey-=Y*d;ez-=Z*d;l=Math.hypot(ex,ey,ez);ex/=l;ey/=l;ez/=l}else{ex/=m;ey/=m}
   T[o]=q[0];T[o+1]=q[1];T[o+2]=q[2];T[o+3]=ex;T[o+4]=ey;T[o+5]=ez;T[o+6]=Y*ez-Z*ey;T[o+7]=Z*ex-X*ez;T[o+8]=X*ey-Y*ex;T[o+9]=q[3]
  }
 }
 const [x,y,z,yaw,pitch,roll]=p.subarray(HEAD,HEAD+6),cy=cos(yaw),sy=sin(yaw),cp=cos(pitch),sp=sin(pitch),cr=cos(roll),sr=sin(roll),m=SKULL.m;
 // Columns: nose, crown and side of the head.
 m[0]=cp*cy;m[1]=sp;m[2]=cp*sy;m[3]=-sp*cr*cy-sr*sy;m[4]=cp*cr;m[5]=-sp*cr*sy+sr*cy;m[6]=sp*sr*cy-cr*sy;m[7]=-cp*sr;m[8]=sp*sr*sy+cr*cy;
 SKULL.x=x;SKULL.y=y;SKULL.z=z;SKULL.jaw=p[JAW];SKULL.ears=p[EARS];SKULL.k=head;
}
const skull=(x,y,z)=>{const {m,k}=SKULL;return [SKULL.x+(m[0]*x+m[3]*y+m[6]*z)*k,SKULL.y+(m[1]*x+m[4]*y+m[7]*z)*k,SKULL.z+(m[2]*x+m[5]*y+m[8]*z)*k]};
const jawed=(x,y)=>{const t=-.72*SKULL.jaw,c=cos(t),s=sin(t),X=x-.01,Y=y+.055;return [X*c-Y*s+.01,X*s+Y*c-.055]};
const puppet=q=>{
 const j=q.j;
 if(j<16){
  const T=TRACK[j-10],o=Math.round(q.x)*10,y=q.y,z=q.z,r=T[o+9],a=y*T[o+3]+z*T[o+6],b=y*T[o+4]+z*T[o+7],c=y*T[o+5]+z*T[o+8];
  q.x=T[o]+a*r;q.y=max(.004,T[o+1]+b*r);q.z=T[o+2]+c*r;q.a=a;q.b=b;q.c=c;return
 }
 if(j===20){
  // The collar goes around the neck, a little above the fur.
  const T=TRACK[0],o=SKULL.band,t=q.x,c=cos(t),s=sin(t),a=c*T[o+3]+s*T[o+6],b=c*T[o+4]+s*T[o+7],d=c*T[o+5]+s*T[o+8];
  const r=T[o+9]+q.z,w=q.y;q.x=T[o]+a*r+w*(T[o+4]*T[o+8]-T[o+5]*T[o+7]);q.y=T[o+1]+b*r+w*(T[o+5]*T[o+6]-T[o+3]*T[o+8]);q.z=T[o+2]+d*r+w*(T[o+3]*T[o+7]-T[o+4]*T[o+6]);
  // One flat light all around: a band this thin needs its plain colour.
  const V=.3*cos(TILT)+.8*sin(TILT),D=.8*cos(TILT)-.3*sin(TILT),C=cos(SKULL.turn),S=sin(SKULL.turn);q.a=.5*C+D*S;q.b=V;q.c=D*C-.5*S;return
 }
 let {x,y,z,a,b,c}=q;const {m}=SKULL;
 if(j===17&&SKULL.jaw>.01)[x,y]=jawed(x,y);
 else if(j>17){
  // Ears lie flat, back and outwards, when she is angry or scared.
  const e=SKULL.ears,s=j===18?1:-1,t=e*.95,Y=y-.10,Z=z-s*.088;x-=Y*sin(t)*.75;y=.10+Y*cos(t*.95)-abs(Z)*.0;z+=s*Y*sin(t)*.75;x-=e>0?0:e*.03
 }
 const p=skull(x,y,z);q.x=p[0];q.y=p[1];q.z=p[2];q.a=m[0]*a+m[3]*b+m[6]*c;q.b=m[1]*a+m[4]*b+m[7]*c;q.c=m[2]*a+m[5]*b+m[8]*c
};
// Same projection as Wallpaper.surface, for the letters of the face.
function onScreen(cam,[x,y,z]){
 const ca=cos(cam.yaw),sa=sin(cam.yaw),ce=cos(TILT),se=sin(TILT),X=x*ca-z*sa,D=x*sa+z*ca,Y=y*ce-D*se,Z=y*se+D*ce,k=cam.size/(1-Z*cam.size/3790);
 return [cam.x+X*k,cam.y-Y*k,cam.z+Z*k]
}
const GREEN=[124,240,84];
const LOOKS={
 white:{tag:true,whiskers:true,fat:1.04,head:1.42,bushy:1.15,eye:GREEN,size:1.12,light:.90,nose:[240,120,120]},
 black:{tag:true,fat:.96,head:1.18,bushy:1,eye:GREEN,size:1,light:1.25,nose:[30,24,30]},
 calico:{tag:true,fat:1.08,head:1.18,bushy:1.9,eye:GREEN,size:1.03,light:1.02,nose:[236,120,110]},
 pink:{tag:true,fat:1,head:1.16,bushy:1,eye:GREEN,size:1,light:1.3,nose:[30,24,30]},
 plain:{fat:1.02,head:1.16,bushy:1,eye:GREEN,size:1,light:1.3,nose:[30,24,30]}
};
// s: {x, y on the floor, yaw, p, lift, z}
function drawCat(w,name,s){
 const look=LOOKS[name],size=unitAt(s.y)*look.size,z=s.z??depthAt(s.y),lift=s.lift||0;
 if(s.x<-size*1.4||s.x>w.W+size*1.4)return;
 curves(s.p,look.fat,look.head,look.bushy);
 SKULL.turn=s.yaw;
 const cam={x:s.x,y:s.y-lift*size,z,size,yaw:s.yaw};
 w.surface(w.models[name],cam.x,cam.y,size,s.yaw,0,0,0,z,look.light,TILT);
 if(s.z===undefined){
  // Behind the sofa her shadow stays on the floor, out of sight.
  const c=cos(s.yaw),seen=s.y<SOFA_FAR?smooth(w.L.sofa.edge-40,w.L.sofa.edge+70,s.x):1;w.cast(s.x-.05*size*c,s.y+.02*size,size*(.40+.34*abs(c)),size*.15,.80*(1-min(.6,lift))*seen)
 }
 faceOf(w,cam,look,s.p)
}
// Eyes, nose and mouth are single letters over the finished frame, so they stay sharp.
function faceOf(w,cam,look,p){
 const dir=(x,y,z)=>{const {m}=SKULL,X=m[0]*x+m[3]*y+m[6]*z,Y=m[1]*x+m[4]*y+m[7]*z,Z=m[2]*x+m[5]*y+m[8]*z,D=X*sin(cam.yaw)+Z*cos(cam.yaw);return Y*sin(TILT)+D*cos(TILT)};
 const k=cam.size*SKULL.k,open=p[EYES],marks=w.marks;
 if(look.tag){
  // The little ball hangs from the collar, under the chin.
  const T=TRACK[0],o=SKULL.band,r=T[o+9]+.065,near=(T[o+6]*sin(cam.yaw)+T[o+8]*cos(cam.yaw))*.55,hang=i=>(near*T[o+6+i]-sqrt(1-near*near)*T[o+3+i])*r;
  const [x,y,z]=onScreen(cam,[T[o]+hang(0),max(.05,T[o+1]+hang(1)-.02),T[o+2]+hang(2)]);marks.push({kind:4,x,y,z,wide:cam.size>230})
 }
 for(const s of [1,-1]){
  const f=dir(.72,.16,s*.62);if(f<.16)continue;
  const [x,y,z]=onScreen(cam,skull(.122,.022,s*.082));marks.push({kind:0,x,y,z,rx:k*.043*mix(.55,1,sat(f*1.2)),ry:k*.047*open,open,col:look.eye,mad:p[EARS]>.75&&open<1})
 }
 if(look.whiskers)for(const s of [1,-1])for(const [y0,y1,x1] of [[-.030,.045,.13],[-.048,-.040,.15],[-.064,-.120,.14]]){
  const a=onScreen(cam,skull(.165,y0,s*.055)),b=onScreen(cam,skull(x1,y1,s*.37));marks.push({kind:3,x:a[0],y:a[1],z:a[2],x1:b[0],y1:b[1],z1:b[2]})
 }
 const f=dir(1,-.1,0);if(f<-.12)return;
 const [x,y,z]=onScreen(cam,skull(.196,-.022,0));marks.push({kind:1,x,y,z,col:look.nose});
 if(p[JAW]>.12&&f>.02){
  const a=onScreen(cam,skull(.172,-.062,0)),q=jawed(.165,-.078),b=onScreen(cam,skull(q[0],q[1],0));
  marks.push({kind:2,x:(a[0]+b[0])/2,y:(a[1]+b[1])/2+1,z:max(a[2],b[2]),rx:k*.052*mix(.6,1,sat(f)),ry:max(5,abs(b[1]-a[1])*.62)})
 }
}

// PATHS over the floor. s is measured in units, with the depth of the room taken into account.
function trail(points,closed){
 const n=points.length,m=(closed?n:n-1)*24,P=i=>closed?points[mod(i,n)]:points[max(0,min(n-1,i))],xs=[],ys=[],len=[0];
 for(let i=0;i<=m;i++){
  const j=min(floor(i/24),(closed?n:n-1)-1),u=i/24-j,[a,b,c,d]=[-1,0,1,2].map(o=>P(j+o)),v=k=>b[k]+.5*u*(c[k]-a[k]+u*(2*a[k]-5*b[k]+4*c[k]-d[k]+u*(3*(b[k]-c[k])+d[k]-a[k])));
  xs.push(v(0));ys.push(v(1));if(i)len.push(len[i-1]+Math.hypot(xs[i]-xs[i-1],(ys[i]-ys[i-1])*DEEPER)/unitAt(ys[i]))
 }
 const total=len[m]||1e-3,place=s=>{s=closed?mod(s,total):max(0,min(total,s));let a=0,b=m;while(b-a>1){const c=(a+b)>>1;len[c]>s?b=c:a=c}const u=sat((s-len[a])/(len[b]-len[a]||1));return [mix(xs[a],xs[b],u),mix(ys[a],ys[b],u)]};
 return {total,at(s){const [x,y]=place(s),a=place(closed?s-.35:max(0,s-.35)),b=place(closed?s+.35:min(total,s+.35));return {x,y,yaw:atan2((b[1]-a[1])*DEEPER,b[0]-a[0])}},find(k){return len[k*24]}}
}
// Distance covered after u seconds of a run that lasts T, with soft start and stop.
function covered(u,T,D,a=.35,b=.5){
 u=max(0,min(T,u));const v=D/(T-a/2-b/2);
 return u<a?v*u*u/(2*a):u<T-b?v*(u-a/2):D-v*(T-u)**2/(2*b)
}
const nearest=(a,b)=>a+atan2(sin(b-a),cos(b-a));
const between=(a,b,k)=>k<=0?a:k>=1?b:{x:mix(a.x,b.x,k),y:mix(a.y,b.y,k),yaw:mix(a.yaw,nearest(a.yaw,b.yaw),k),lift:mix(a.lift||0,b.lift||0,k),p:blend(a.p,b.p,k)};
const bump=(a,b,c,d,x)=>smooth(a,b,x)*(1-smooth(c,d,x));
const tuned=(p,f)=>{const q=Float32Array.from(p);f(q);return q};
// Small signs of life: breathing, tail tip, blinking. n: whole turns every 40 s.
function alive(p,a,n,wag=1,blink=0){
 const q=Float32Array.from(p),b=.006*sin((n+9)*a);q[SPINE+7]+=b;q[SPINE+11]+=b;
 for(let i=2;i<5;i++){const k=(i-1)*.034*wag;q[TAIL+i*4]+=k*sin(n*a+i*.8);q[TAIL+i*4+2]+=k*1.4*sin(n*a+i*.8+1.2);q[TAIL+i*4+1]+=k*.5*(1+sin((n+4)*a+i))}
 if(blink)q[EYES]*=1-bump(.0,.05,.10,.17,mod(blink,1)*5);
 return q
}
// THE TWO THAT SNIFF EACH OTHER. Every 15 s one of them slaps the other on the head. The one who
// was hit gets angry and chases her around the room. They take turns.
const ROUND=15,HIT=4.2;
function rivals(w,time){
 const {L}=w,{sniff:[cx,cy],lane:[xl,xr]}=L,G=w.gang||(w.gang=(()=>{
  const gap=unitAt(cy)*.585,A=[cx-gap,cy],B=[cx+gap,cy],mid=(xl+xr)/2;
  // One closed lap: B, A, left end, front lane, right end, B.
  const lap=trail([B,A,[xl+90,656],[xl,694],[xl+96,744],[mid,756],[xr-96,744],[xr,694],[xr-80,658]],true);
  return {A,B,lap,sA:lap.find(1)}
 })());
 const t=mod(time,JOURNEY),n=floor(t/ROUND),u=t-n*ROUND,first=n%2===0,{lap,sA}=G,T=max(3.3,min(5.8,lap.total/3.4)),a=mod(time,DURATION)*TAU/DURATION;
 const START_A=5.25,START_B=5.42;
 const calm=(k,face)=>{
  // Sniffing: small steps of the nose towards the other and back.
  const near=.5+.5*sin(6*a+k)*sin(4*a),p=blend(SIT,SNIFF,smooth(12.4,13.4,u)+1-smooth(3.0,3.5,u)>0?(u>8?smooth(12.4,13.4,u):1-smooth(3.2,3.6,u))*(.86+.14*near):0);
  return alive(tuned(p,q=>{q[HEAD+1]+=.018*sin(14*a+k*2);q[HEAD+4]+=.10*sin(8*a+k*3);q[HEAD+5]+=.10*sin(6*a+k*4)}),a,k?11:8,1,time*3/40+k*.37)
 };
 const role=(who,hitter)=>{
  const home=who?G.B:G.A,yaw0=who?PI:0,side=p=>who?mirrored(p):p,s0=who?0:sA,dir=first?1:-1;
  let p=side(calm(who,yaw0)),x=home[0],y=home[1],yaw=yaw0,lift=0,rush=0;
  if(hitter){
   p=blend(p,side(SWAT),bump(3.35,3.9,HIT+.2,HIT+.5,u));p=blend(p,side(SMACK),bump(HIT-.10,HIT,HIT+.12,HIT+.4,u));
   // She knows what she did: ears back, one glance, and off she goes.
   p=blend(p,side(tuned(SIT,q=>{q[HEAD]-=.10;q[EARS]=.5;q[EYES]=1.35})),bump(HIT+.25,HIT+.6,START_A+T,START_A+T+1,u))
  }else{
   p=blend(p,side(OUCH),bump(HIT-.03,HIT+.07,HIT+.35,HIT+.62,u));
   // Still cross for a moment after the chase.
   p=blend(p,side(tuned(SIT,q=>{q[EARS]=.9;q[PUFF]=1.4;q[EYES]=.75})),bump(START_B,START_B+.3,11.6,12.6,u));
   p=blend(p,side(tuned(ANGRY,q=>{q[JAW]*=.75+.25*sin(u*21);q[HEAD]+=.02*sin(u*33)})),bump(HIT+.38,HIT+.70,START_B,START_B+.3,u))
  }
  const s=hitter?START_A:START_B,run=T-(hitter?0:.12);
  if(u>s&&u<s+run+.75){
   const v=u-s,D=lap.total,d=covered(v,run,D),q=lap.at(s0+dir*d),speed=sat(min(v/.3,(run-v)/.45)),path=q.yaw+(dir<0?PI:0);
   const g=tuned(gait(d/1.45,.35+.65*speed,speed),q=>{if(hitter){q[EARS]=.45;q[EYES]=1.3}else{q[EARS]=1;q[EYES]=.75;q[JAW]=.55;q[PUFF]=1.8}});
   const k=smooth(0,.28,v)*(1-smooth(run-.05,run+.65,v));
   x=q.x;y=q.y;rush=speed;p=blend(p,g,k);
   // The one who flees was facing the other: she turns on the way out and again on the way in, always showing the face.
   if(hitter){const e=smooth(0,.42,v)*(1-smooth(run-.05,run+.62,v)),from=yaw0,to=who?0:PI,mid=atan2(sin(path-to),cos(path-to));yaw=mix(from,to,e)+mid*e}
   else yaw=yaw0+atan2(sin(path-yaw0),cos(path-yaw0))
  }
  return {x,y,yaw,p,lift,rush}
 };
 return {black:role(0,first),calico:role(1,!first),hit:abs(u-HIT-.12)<.34?{x:(first?G.B:G.A)[0]+(first?-1:1)*unitAt(cy)*.26,y:cy-unitAt(cy)*.98,k:u-HIT}:null}
}
// THE TWO THAT PLAY. The ball goes from paw to paw; every push is a real touch.
const TAPS=[[.6,1],[2.0,-1],[3.6,1],[4.7,-1],[6.6,1],[7.7,-1],[9.0,1],[10.7,-1]],GAME=12,REACH=.93,GRAB=.86,YARN=.088,RESUME=[[2.6,3.1],[5.3,6.1],[8.3,8.5],[11.3,12]];
// With quiet the friend is away: the ball rests at her paws and nobody taps.
function playing(w,time,quiet){
 const [bx,by]=w.L.ball,k=unitAt(by),t=mod(time,GAME),a=mod(time,DURATION)*TAU/DURATION,last=TAPS[TAPS.length-1];
 let x=last[1]*.15,tapL=0,tapR=0,wind=0;
 if(!quiet)for(const [at,side] of TAPS){
  if(t>=at)x=mix(-side,side,1-(1-sat((t-at)/.55))**2.4)*.15;
  const v=t-at,g=bump(-.10,.0,.10,.45,v),h=bump(-.42,-.15,-.10,.0,v);if(side>0){tapL+=g;wind+=h}else{tapR+=g}
 }
 const left=alive(tuned(POUNCE,q=>{
  // Near paw: up, then forward onto the ball. The rump wiggles before it.
  const o=LEGS+4;q[o+1]+=.10*wind+.03*tapL;q[o+4]+=.10*tapL-.04*wind;q[o+5]+=.18*wind+.05*tapL;q[o+8]+=.155*tapL-.08*wind;q[o+9]+=.20*wind+.055*tapL;
  const g=.028*wind*sin(t*26);q[SPINE+2]+=g;q[SPINE+6]+=g;q[HEAD]+=.03*tapL;q[HEAD+1]+=.02*sin(7*a);q[HEAD+4]+=.10*x*-1;q[HEAD+5]=.12*sin(5*a)
 }),a,10,1.3,time*4/40+.2);
 const right=alive(tuned(LYING_DOWN,q=>{
  const o=LEGS+4,air=1-tapR,s=.03*sin(9*a);q[o+1]-=.24*tapR;q[o+4]+=.06*tapR;q[o+5]+=s*air-.36*tapR;q[o+8]+=.125*tapR;q[o+9]+=s*1.6*air-.30*tapR;
  q[HEAD+5]+=.12*sin(6*a);q[HEAD+4]+=.10*sin(5*a);const l=LEGS+32+8;q[l+1]+=.03*(1+sin(8*a));q[l+5]+=.03*(1+sin(8*a))
 }),a,7,1.4,time*3/40+.6);
 return {ball:{x:bx+x*k,y:by+5,h:0,roll:x/YARN},left:{x:bx-REACH*k,y:by,yaw:0,p:left,lift:0},right:{x:bx+(REACH+.01)*k,y:by,yaw:PI,p:mirrored(right),lift:0}}
}
// WAY ROUND. Cats never bump into each other. Whoever has to cross the room knows where everybody
// will be at every moment, so she plans in space and time: she goes around, or lets the others pass.
// body: the line from rump to nose on the floor. apart: distance to it, in units. Bodies touch at .36.
const body=s=>{const u=unitAt(s.y),c=cos(s.yaw)*u,n=sin(s.yaw)*u/DEEPER;return [s.x-.42*c,s.y-.42*n,s.x+.48*c,s.y+.48*n]};
function apart(x,y,[x0,y0,x1,y1]){
 const u=unitAt(y),X=(x1-x0)/u,Y=(y1-y0)*DEEPER/u,a=(x-x0)/u,b=(y-y0)*DEEPER/u,k=sat((a*X+b*Y)/(X*X+Y*Y+1e-6));return Math.hypot(a-X*k,b-Y*k)
}
// Distance from a place on the floor to the foot of the sofa; negative: under it.
const sofaGap=(L,x,y)=>L.inside(x,y)?-1:min(...L.sides.map(b=>apart(x,y,b)));
const LAPS=20,GX=44,GY=20;
const atOnce=g=>{for(;;){const v=g.next();if(v.done)return v.value}};
// The same direction b, counted from a: the short way round, and past us when both ways are alike.
const toward=(a,b)=>{const d=atan2(sin(b-a),cos(b-a));return a+(abs(d)>2.5&&sin(a+d/2)<0?d-Math.sign(d)*TAU:d)};
const turned=(a,b,k)=>{const q=between(a,b,k);q.yaw=mix(a.yaw,b.yaw,sat(k));return q};
const facingAt=(way,yaw)=>toward(way.yaw[way.n],yaw);
// Turning round, she walks a small curve instead of spinning on the spot: places every 1/LAPS s,
// and the way she faces, counted from its beginning. radius in units.
const TURN=3.2;
function bend(from,to,radius,u){
 const n=Math.ceil(abs(to-from)/TURN*LAPS),v=radius*TURN/LAPS*u,out=[[0,0,from]];let x=0,y=0;
 for(let i=0;i<n;i++){const a=mix(from,to,(i+.5)/n);x+=v*cos(a);y+=v*sin(a)/DEEPER;out.push([x,y,a])}return abs(to-from)<.5?[[0,0,to]]:out
}
// from, to: [x, y]. start: seconds after the click. cruise: units per second. calm: until then she
// would rather sit still. berth: the extra distance she likes to keep, so that nobody hides anybody.
// hold: how long the goal must stay free. look: the way she faces before. lead, tail: curves that she
// walks before and after, from bend. busy(u): [body, room] of the others.
// A generator: it pauses now and then, so that the work can be spread over several frames.
function* guide(w,{from,to,start,cruise,dt,busy,calm=0,hold=1,berth=1.15,look=PI/2,lead=[[0,0]],tail=[[0,0]]}){
 const begin=start,first=from,goal=to,ahead=lead[lead.length-1],rest=tail[tail.length-1];
 start+=(lead.length-1)/LAPS;from=[from[0]+ahead[0],from[1]+ahead[1]];to=[to[0]-rest[0],to[1]-rest[1]];
 const {L,W}=w,x0=max(-352,min(from[0],to[0])-460),x1=min(W-60,max(from[0],to[0])+460),nx=max(2,Math.ceil((x1-x0)/GX)+1),ny=22,N=nx*ny,X=i=>x0+(i%nx)*GX,Y=i=>618+floor(i/nx)*GY;
 // The floor, and the gap between the sofa and the wall. Near the sofa is allowed, but not liked:
 // half a cat of room lets her turn there without brushing against it.
 const open=new Uint8Array(N),brush=new Float32Array(N);for(let i=0;i<N;i++){const x=X(i),y=Y(i),d=sofaGap(L,x,y);open[i]=x<=W-40&&d>.52?1:0;brush[i]=y<642?0:16*max(0,1.05-d)**2}
 const snap=([x,y])=>{let best=0,v=1e9;for(let i=0;i<N;i++)if(open[i]){const l=Math.hypot(X(i)-x,(Y(i)-y)*DEEPER);if(l<v){v=l;best=i}}return best};
 const A=snap(from),B=snap(to),reach=cruise*1.4*dt,steps=[];
 for(let j=-3;j<=3;j++)for(let i=-3;i<=3;i++){const l=Math.hypot(i*GX,j*GY*DEEPER)/215;if(l<=reach)steps.push([i,j,l*l*215*215])}
 const seen=[],others=l=>seen[l]||(seen[l]=busy(start+l*dt/2).map(([b,room,wide=berth])=>[b,room,(b[0]+b[2])/2,(b[1]+b[3])/2,room+.5+wide,wide]));
 const crowd=(x,y,l)=>{
  let v=0;const u=unitAt(y);
  for(let h=max(0,2*l-1);h<=2*l+1;h++)for(const o of others(h)){const a=(x-o[2])/u,b=(y-o[3])*DEEPER/u;if(a*a+b*b>o[4]*o[4])continue;const d=apart(x,y,o[0])-o[1];if(d<o[5])v+=d<0?60-90*d:5*(o[5]-d)**2}
  return v*dt
 };
 // Best of all is a straight walk, even if she has to sit and wait for it while the others run by.
 const xs=[],ys=[];let last=0;{
  const u=unitAt((from[1]+to[1])/2),far=Math.hypot(to[0]-from[0],(to[1]-from[1])*DEEPER)/u,legs=Math.ceil(far/(.85*cruise*dt)),none=max(0,Math.ceil((calm-start)/dt)),keep=Math.ceil(hold/dt);
  const at=l=>{const k=legs?sat(l/legs):1;return [mix(from[0],to[0],k),mix(from[1],to[1],k)]},clear=([x,y],l)=>others(2*l).every(([b,room])=>apart(x,y,b)>room-.08);
  let fair=true;for(let l=0;l<=legs&&fair;l++){const [x,y]=at(l);fair=y<642||sofaGap(L,x,y)>.72}
  if(fair)for(let pause=0;pause<=none+9/dt;pause++){
   if(pause>=none){let l=0;while(l<=legs+keep&&clear(at(l),pause+l))l++;if(l>legs+keep){last=pause+legs;for(let i=0;i<=last;i++)[xs[i],ys[i]]=at(max(0,i-pause));break}}
   if(!clear(from,pause))break
  }
 }
 if(!xs.length){
 // A* over (moment, place), cheapest first. A node is l*N+n. ahead of the goal nothing can cost
 // less than walking straight at cruising speed.
 const most=Math.ceil(34/dt),cost=new Float32Array((most+1)*N).fill(1e9),back=new Int32Array((most+1)*N),toll=new Map(),keys=[],nodes=[];
 const least=Float32Array.from({length:N},(_,n)=>Math.hypot(X(n)-X(B),(Y(n)-Y(B))*DEEPER)/unitAt((Y(n)+Y(B))/2)*2.1/cruise);
 const push=(k,v)=>{let i=keys.length;keys.push(k);nodes.push(v);while(i){const p=(i-1)>>1;if(keys[p]<=k)break;keys[i]=keys[p];nodes[i]=nodes[p];i=p}keys[i]=k;nodes[i]=v};
 const pull=()=>{
  const v=nodes[0],k=keys.pop(),x=nodes.pop(),n=keys.length;if(!n)return v;let i=0;
  for(;;){let c=2*i+1;if(c>=n)break;if(c+1<n&&keys[c+1]<keys[c])c++;if(keys[c]>=k)break;keys[i]=keys[c];nodes[i]=nodes[c];i=c}keys[i]=k;nodes[i]=x;return v
 };
 let best=1e9,count=0;cost[A]=0;push(least[A],A);const done=new Uint8Array((most+1)*N);
 while(keys.length&&keys[0]<best){
  const at=pull();if(done[at])continue;if(++count%700===0)yield;done[at]=1;const n=at%N,l=(at-n)/N+1,c=cost[at];
  if(n===B&&l>1||A===B&&n===B){let v=c;for(let h=1;h*dt<=hold&&v<best;h++)v+=crowd(to[0],to[1],l-1+h);if(v<best){best=v;last=l-1}}
  if(l>most)continue;const cx=n%nx,cy=floor(n/nx),u=unitAt(Y(n)),early=start+l*dt<=calm;
  for(const [i,j,l2] of steps){
   const a=cx+i,b=cy+j;if(a<0||b<0||a>=nx||b>=ny)continue;const m=a+b*nx,k=l*N+m;if(!open[m]||done[k])continue;
   // Time costs, haste costs more, and before calm any step is a pity.
   const e=l2/(u*u);let v=c+(early?0:dt)+e/(cruise*cruise*dt)+(early?4*sqrt(e):0);if(v>=cost[k])continue;
   let w=toll.get(k);if(w===undefined)toll.set(k,w=crowd(X(m),Y(m),l)+brush[m]*dt);v+=w;if(v<cost[k]){cost[k]=v;back[k]=at;push(v+least[m],k)}
  }
 }
 for(let l=last,k=last*N+B;l>0;l--){xs[l]=X(k%N);ys[l]=Y(k%N);k=back[k]}
 xs[0]=from[0];ys[0]=from[1];xs[last]=to[0];ys[last]=to[1]
 }
 // Rounded and stored LAPS times a second, exact at both ends.
 const m=Math.round(last*dt*LAPS),n=m+lead.length+tail.length-2,fine=(v,c)=>Float32Array.from({length:n+1},(_,i)=>{
  if(i<lead.length-1)return first[c]+lead[i][c];i-=lead.length-1;if(i>m)return to[c]+tail[i-m][c];
  const q=min(last-1e-4,i/LAPS/dt),k=floor(q);return last?mix(v[k],v[k+1],q-k):v[0]
 }),
 blur=(v,g)=>{const r=Math.ceil(g*2.5),out=new Float32Array(v.length);for(let i=0;i<v.length;i++){let q=0,z=0;for(let j=-r;j<=r;j++){const e=exp(-j*j/(2*g*g));z+=e;q+=e*v[max(0,min(v.length-1,i+j))]}out[i]=q/z}return out},
 exact=(v,a,b)=>{const m=blur(v,dt*LAPS*1.15),p=a-m[0],q=b-m[n],r=min(n/2,LAPS*.5)||1;return m.map((x,i)=>x+p*smooth(r,0,i)+q*smooth(n-r,n,i))};
 const x=exact(fine(xs,0),first[0],goal[0]),y=exact(fine(ys,1),first[1],goal[1]),speed=new Float32Array(n+1),way=new Float32Array(n+1),walk=new Float32Array(n+1),step=new Float32Array(n+1),left=new Float32Array(n+1);
 let dir=null;
 for(let i=0;i<=n;i++){
  const a=max(0,i-1),b=min(n,i+1),u=unitAt(y[i]),dx=(x[b]-x[a])/u,dy=(y[b]-y[a])*DEEPER/u,l=Math.hypot(dx,dy);speed[i]=b>a?l*LAPS/(b-a):0;step[i]=i?step[i-1]+speed[i]/LAPS:0;
  if(speed[i]>.2*cruise){const d=atan2(dy,dx);if(dir===null){dir=toward(look,d);way.fill(dir,0,i)}else dir+=atan2(sin(d-dir),cos(d-dir))}way[i]=dir??look;
  // On the curves the way she faces is known, however small they are.
  const c=i<lead.length-1?lead[i]:i>m+lead.length-1?tail[i-m-lead.length+1]:null;if(c){walk[i]=1;const d=toward(dir??look,c[2]);if(dir===null)way.fill(d,0,i);way[i]=dir=d}
 }
 // She sits down again only for a real pause.
 for(let i=0,rest=0;i<=n;i++){if(walk[i]||speed[i]>.12*cruise){if(rest<LAPS*1.5&&rest<i)for(let k=i-rest;k<i;k++)walk[k]=1;walk[i]=1;rest=0}else rest++}
 for(let i=n;i>=0&&!walk[i];i--)walk[i]=1;
 // left: 1 from the moment she really leaves. From then on she no longer turns back when she pauses.
 const soft=blur(walk,2.4);for(let i=1;i<=n;i++)left[i]=max(begin+i/LAPS<calm?0:left[i-1],soft[i]);
 // The angle is blurred, not the direction: even turning right round takes her a moment.
 return {start:begin,end:begin+n/LAPS,cruise,x,y,yaw:blur(way,4),speed:blur(speed,2),walk:soft,left,step,n}
}
function along(g,u){const q=max(0,min(g.n,(u-g.start)*LAPS)),i=min(max(0,g.n-1),floor(q)),j=min(g.n,i+1),v=a=>mix(a[i],a[j],q-i);return {x:v(g.x),y:v(g.y),yaw:v(g.yaw),speed:v(g.speed),walk:v(g.walk),left:v(g.left),step:v(g.step),lift:0}}
const walkAt=(g,u,run,stride)=>{const q=along(g,u);q.p=gait(q.step/stride,run,sat(q.speed/(.6*g.cruise)));return q};
const parked=(x,y)=>({start:0,end:0,cruise:1,x:[x],y:[y],yaw:[PI],speed:[0],walk:[1],left:[1],step:[0],n:0});

// CLICK. The ball jumps to the spot. The one on the right is startled and runs off behind the sofa,
// down the hall on the left. Her friend sits up and stares after her, then brings the ball back.
// Everything is worked out when the click comes, so the plan is a plain function of time.
const ROOM=.98,ALERT=.3;
function scare(w,g,time){
 const {L,W}=w,t0=time,was=playtime(w,t0),home=playing(w,0,true),k=unitAt(L.ball[1]),low=g.y+YARN*unitAt(g.y),[gx,gy]=L.spot(g.x,low),sofa=L.onSofa(g.x,g.y),floorHit=!sofa&&low>=628&&abs(gx-g.x)<2;
 const HL=[home.left.x,home.left.y],HR=[home.right.x,home.right.y],[hx,hy]=L.ball,exit=[-330,618],P=was.left,R=was.right,gone=R.x<-120;
 // The ball stays where it falls, unless that is too close to the two at the back: then it bounces
 // off to the nearest place where somebody can fetch it without touching them.
 // She walks straight up to it: head is the way she faces there, as near as possible to the way she comes.
 rivals(w,t0);const {A,B}=w.gang,sitters=[body({x:A[0],y:A[1],yaw:0}),body({x:B[0],y:B[1],yaw:PI})],stand=(x,y,head)=>[x-GRAB*cos(head)*unitAt(y),y-GRAB*sin(head)*unitAt(y)/DEEPER];
 const serve=(x,y,limit)=>{
  if(sitters.some(b=>apart(x,y,b)<.42))return null;let best=null,v=limit;const come=atan2((y-P.y)*DEEPER,x-P.x);
  for(let i=0;i<24;i++){
   const head=come+i*TAU/24,[X,Y]=stand(x,y,head),cost=abs(atan2(sin(head-come),cos(head-come)))+1.5*max(0,-sin(head)-.35);if(cost>=v)continue;
   if(X<W-60&&Y<NEAR&&Y>626&&sofaGap(L,X,Y)>.76&&sofaGap(L,mix(X,x,.6),mix(Y,y,.6))>.45&&(Y>SOFA_NEAR||X>L.sofa.edge+80)&&sitters.every(b=>apart(X,Y,b)>ROOM+.04)){best=head;v=cost}
  }return best
 };
 let rest={x:gx,y:gy},head=serve(gx,gy,1.2);
 // Rather a longer bounce than a place where she would have to turn right round to reach it.
 for(const [limit,most] of [[1.2,30],[9,44]])for(let r=1;head===null&&r<most;r++)for(let i=0;i<24&&head===null;i++){const a=PI/2+(i&1?1:-1)*Math.ceil(i/2)*PI/12,[x,y]=L.spot(gx+cos(a)*r*14,gy+sin(a)*r*14/DEEPER*1.4);head=serve(x,y,limit);if(head!==null)rest={x,y}}
 head=head??0;
 // Above the floor the ball hits the wall or the sofa first and then drops.
 const from=was.ball,y=max(628,min(NEAR,low)),to={x:g.x,y,h:max(0,(y-low)/unitAt(y))};
 const far=Math.hypot(to.x-from.x,(to.y-from.y))/k,T1=max(.50,min(.85,.42+far*.07)),slip=Math.hypot(rest.x-to.x,(rest.y-to.y)*DEEPER)/unitAt(rest.y),T2=slip<.02&&!to.h?0:.55+min(.5,slip*.15);
 const plan={t0,from,to,rest,T1,T2,arc:.45+min(.6,far*.10),floorHit,was};
 // Everybody else, u seconds after the click.
 const memo=new Map(),chase=u=>{let v=memo.get(u);if(!v){const r=rivals(w,t0+u);v=[[body(r.black),ROOM],[body(r.calico),ROOM]];memo.set(u,v)}return v},still=body(P);
 // The one who runs away.
 plan.jump=gone?0:.46;plan.flee=gone?parked(...exit):atOnce(guide(w,{from:[R.x,R.y],to:exit,start:plan.jump*.75,cruise:4.4,dt:.1,hold:0,berth:.55,busy:u=>[...chase(u),[still,ROOM]]}));
 // The curious one: watch, walk to the ball, push it home, walk home.
 const off=Math.hypot((rest.x-hx)/k,(rest.y-hy)*DEEPER/k),fled=u=>u<plan.flee.end?[[body(along(plan.flee,u)),ROOM]]:[],GAZE=5.4,here=[P.x,P.y],moving=Math.hypot(P.x-HL[0],P.y-HL[1])>9;
 plan.fetch=off>.7;plan.look=1.7;plan.end=1e9;plan.push=1e9;plan.drop=1e9;plan.comeAt=1e9;plan.backAt=1e9;let end;
 // The later ways are worked out in the next frames, a bit in each, so that the picture never
 // stalls. by: the moment, after the click, when each must be ready.
 plan.todo=[];const later=(by,f)=>plan.todo.push({by,run:f()});
 if(plan.fetch){
  const spot=stand(rest.x,rest.y,head),yarn=[[rest.x,rest.y,rest.x,rest.y],.40,.2];
  later(.25,function*(){
   // As soon as she knows where the ball is, she turns that way.
   plan.look=mix(1.7,toward(1.7,atan2((rest.y-P.y)*DEEPER,rest.x-P.x)),.45);
   plan.go=yield* guide(w,{from:here,to:spot,start:ALERT,cruise:moving?2.6:1.9,dt:.2,calm:GAZE,hold:2,look:plan.look,busy:u=>[...chase(u),...fled(u),yarn]});
   // She lowers the head, takes the ball in the mouth and carries it home.
   plan.head=facingAt(plan.go,head);plan.push=plan.go.end+.30;plan.comeAt=plan.push+.25
  });
  later(1.2,function*(){
   // Each curve goes to the side, and is as wide, as the sofa and the edge of the picture allow.
   const curve=(a,b,[x,y],ends)=>{
    const other=b>a?b-TAU:b+TAU;let c;
    for(const size of [.30,.22,.14,.06])for(const to of abs(other-a)<4.2?[b,other]:[b]){
     c=bend(a,to,size,unitAt(y));const o=ends?c[c.length-1]:[0,0];
     if(c.every(([X,Y,yaw])=>{const l=body({x:x-o[0]+X,y:y-o[1]+Y,yaw});return y-o[1]+Y<NEAR-6&&[0,.5,1].every(k=>sofaGap(L,mix(l[0],l[2],k),mix(l[1],l[3],k))>.42)}))return c
    }return c
   };
   // The way home runs from the end of one curve to the beginning of the other, so it takes a few rounds.
   let home=atan2((HL[1]-spot[1])*DEEPER,HL[0]-spot[0]),lead,tail,score=1e9;
   const few=abs(toward(plan.head,home)-plan.head)+abs(toward(home,0)-home)+.8,turns=g=>{let v=abs(facingAt(g,0)-g.yaw[g.n]);for(let i=1;i<=g.n;i++)v+=abs(g.yaw[i]-g.yaw[i-1]);return v};
   const spin=bend(plan.head,toward(plan.head,home),.05,unitAt(spot[1]));
   for(let i=0;i<4;i++){
    lead=curve(plan.head,toward(plan.head,home),spot);tail=curve(home,toward(home,0),HL,true);
    const [x,y]=lead[lead.length-1],[X,Y]=tail[tail.length-1];home=atan2((HL[1]-Y-spot[1]-y)*DEEPER,HL[0]-X-spot[0]-x)
   }
   // The curves need room too: she waits a little until nobody runs by, or else turns on the spot.
   const near=(x,y,at,room)=>chase(floor(at*5)/5).some(([b])=>apart(x,y,b)<room),none=[[0,0]],soon=plan.comeAt;let late=soon;
   const free=at=>lead.every(([x,y],i)=>!near(spot[0]+x,spot[1]+y,at+i/LAPS,.92));
   while(late<soon+5&&!free(late)&&!near(...spot,late,.92))late+=.2;
   const safe=g=>{for(let i=0;i<=g.n;i+=2){const at=g.start+i/LAPS,l=body({x:g.x[i],y:g.y[i],yaw:g.yaw[i]});if([0,.5,1].some(k=>near(mix(l[0],l[2],k),mix(l[1],l[3],k),at,.50)))return false}return true};
   for(const [at,a,b] of [...(free(late)?[[late,lead,tail],[late,lead,none]]:[]),[soon,spin,tail],[soon,spin,none]]){
    // The first way without a detour is good enough, else the one with the fewest turns.
    const way=yield* guide(w,{from:spot,to:HL,start:at,cruise:1.9,dt:.2,look:plan.head,lead:a,tail:b,busy:chase}),v=turns(way)+(safe(way)?0:50);
    if(v<score){score=v;plan.come=way;plan.comeAt=at}if(v<few)break
   }
   plan.drop=plan.come.end+.15;end=plan.come.end
  })
 }else{
  plan.push=GAZE+.3;plan.rollT=.6;end=GAZE+.9;
  if(Math.hypot(P.x-HL[0],(P.y-HL[1])*DEEPER)/k>=.15)later(.25,function*(){plan.come=yield* guide(w,{from:here,to:HL,start:ALERT,cruise:moving?2.6:1.9,dt:.2,calm:GAZE,look:1.7,busy:u=>[...chase(u),...fled(u)]});plan.comeAt=ALERT;end=max(end,plan.come.end)})
 }
 // The runaway comes back when the hall is quiet again.
 later(1.4,function*(){
  const friend=u=>body(plan.come&&u>=plan.comeAt?along(plan.come,u):plan.go?along(plan.go,u):plan.come?P:{x:HL[0],y:HL[1],yaw:0}),trip=(Math.hypot(HR[0]-exit[0],(HR[1]-exit[1])*DEEPER)/k)/2.1;
  plan.backAt=max(8,plan.flee.end+1,end-trip+.6);plan.back=yield* guide(w,{from:exit,to:HR,start:plan.backAt,cruise:2.1,dt:.2,berth:.8,busy:u=>[...chase(u),[friend(u),ROOM,.35]]});
  plan.end=t0+max(end,plan.back.end)+1.1;
  // The game starts again just before her tap, when the ball is on her side anyway.
  while(!RESUME.some(([a,b])=>mod(plan.end,GAME)>=a&&mod(plan.end,GAME)<=b))plan.end+=.05
 });
 return plan
}
function ballOf(L,q,u,time,w){
 const {from,to,rest,T1,T2}=q;let b;
 if(u<T1){const v=u/T1;b={x:mix(from.x,to.x,v),y:mix(from.y,to.y,v),h:mix(from.h,to.h,v)+q.arc*4*v*(1-v)}}
 else if(u<T1+T2){const v=(u-T1)/T2;b={x:mix(to.x,rest.x,v),y:mix(to.y,rest.y,v),h:to.h*(1-v*v)+(q.to.h?0:.30*4*v*(1-v))}}
 else{const v=u-T1-T2;b={x:rest.x,y:rest.y,h:v<.40?.24*4*(v/.4)*(1-v/.4):v<.64?.08*4*((v-.4)/.24)*(1-(v-.4)/.24):0}}
 const e=q.fetch?1e9:q.push;if(u>e){const now=playing(w,time,true).ball,v=1-(1-sat((u-e)/q.rollT))**2;b={x:mix(rest.x,now.x,v),y:mix(rest.y,now.y,v),h:0}}
 b.roll=(b.x-L.ball[0])/(unitAt(L.ball[1])*YARN);return b
}
// Turns the head to a place on the floor.
function lookAt(s,x,y,limit=1.25){const yaw=atan2((y-s.y)*DEEPER,x-s.x),d=atan2(sin(yaw-s.yaw),cos(yaw-s.yaw));s.p=tuned(s.p,q=>{q[HEAD+3]=max(-limit,min(limit,d))});return s}
// Nose down to the ball on the floor.
const taking=p=>tuned(p,q=>{q[SPINE+9]-=.03;q[SPINE+12]+=.04;q[SPINE+13]-=.17;q[SPINE+16]+=.08;q[SPINE+17]-=.31;q[HEAD]+=.10;q[HEAD+1]-=.45;q[HEAD+4]-=.42;q[JAW]=.25});
// Where a ball held in the mouth is, as a place on the floor and a height.
function mouthOf(s,name){
 const look=LOOKS[name],size=unitAt(s.y)*look.size;curves(s.p,look.fat,look.head,look.bushy);
 const [x,y,z]=onScreen({x:s.x,y:s.y,z:0,size,yaw:s.yaw},skull(.215,-.085,0));return {x,y:s.y,h:(s.y-y)/unitAt(s.y)-YARN,z:depthAt(s.y)+z+.10*size}
}
function playtime(w,time){
 const {L}=w,q=w.scare;
 if(!q||time<q.t0||time>=q.end)return playing(w,time);
 const idle=playing(w,time,true),u=time-q.t0;
 if(u>0)for(let i=0;q.todo.length&&(i<13||u>q.todo[0].by);i++)if(q.todo[0].run.next().done)q.todo.shift();
 const a=mod(time,DURATION)*TAU/DURATION,ball=ballOf(L,q,u,time,w);
 // Runaway.
 let R;{
  const s=q.was.right;
  if(u<q.backAt){
   const j=min(u,q.jump),up=q.jump?4*(j/q.jump)*(1-j/q.jump)*.36:0,f=walkAt(q.flee,u,1,1.5);
   if(u>q.jump*.75){f.p=tuned(f.p,p=>{p[EARS]=.9;p[EYES]=1.4;p[PUFF]=1.9})}
   const start={x:s.x,y:s.y,yaw:s.yaw,lift:0,p:blend(s.p,cos(s.yaw)<0?mirrored(STARTLED):STARTLED,smooth(0,.12,u))};
   R=u<=q.jump*.75?start:between(start,f,smooth(q.jump*.70,q.jump+.26,u));R.x=u>q.jump*.75?f.x:s.x;R.y=u>q.jump*.75?f.y:s.y;R.lift=up;R.rush=u>q.jump?f.speed/q.flee.cruise:0
  }else{
   const T=q.back.end,f=walkAt(q.back,u,.30,1.05);f.p=tuned(f.p,p=>{p[EARS]=.15});
   // Back at her place she turns to the ball, always showing the face, and lies down.
   const e=smooth(T-.1,T+1.0,u);R=e?{x:mix(f.x,idle.right.x,e),y:mix(f.y,idle.right.y,e),yaw:mix(f.yaw,facingAt(q.back,PI),e),lift:0,p:blend(f.p,idle.right.p,e)}:f
  }
 }
 // Curious friend.
 let P;{
  const s=q.was.left,g=smooth(.25,1.0,u),tilt=.42*sin(max(0,u-1.2)*1.7)*smooth(1.2,1.9,u);
  const turn=q.go?smooth(q.flee.end+.4,q.flee.end+1.5,u):0,yaw=mix(mix(toward(1.7,s.yaw),1.7,g),q.look,turn),sit={x:s.x,y:s.y,yaw,lift:0,p:blend(s.p,alive(tuned(CURIOUS,p=>{p[HEAD+5]=tilt;p[HEAD+1]+=.03*sin(u*2.3)}),a,9,1.2),g)};
  const eyes=u<.7?[ball.x,ball.y]:R.x>-100?[R.x,R.y]:[-200,640];lookAt(sit,...eyes);
  // Never so far that her face is lost: the look goes to the left, half towards us.
  sit.p[HEAD+3]=mix(sit.p[HEAD+3],min(sit.p[HEAD+3],-.14),g);if(u>.7)sit.p[HEAD+3]=mix(sit.p[HEAD+3],max(sit.p[HEAD+3],-.40),g);
  if(turn){const v=sit.p[HEAD+3];lookAt(sit,ball.x,ball.y,.8);sit.p[HEAD+3]=mix(v,sit.p[HEAD+3],turn)}P=sit;
  const settle=(f,at,yaw=0)=>{const e=smooth(at-.1,at+.8,u);return e?turned(f,{...idle.left,yaw},e):f};
  if(q.go&&u<q.comeAt){
   const f=walkAt(q.go,u,.25,1.05),T=q.go.end;P.x=f.x;P.y=f.y;
   const from=P.yaw,on=smooth(q.go.start,q.go.start+.5,u);P=turned(P,f,f.walk*on);P.yaw=mix(from,f.yaw,f.left*on);
   P=turned(P,{x:f.x,y:f.y,yaw:q.head,lift:0,p:taking(f.p)},smooth(T-.45,T+.22,u))
  }else if(q.come&&u>=q.comeAt){
   const f=walkAt(q.come,u,.25,1.05),v=u-q.comeAt;
   if(q.fetch){P=turned({x:f.x,y:f.y,yaw:q.head,lift:0,p:blend(taking(f.p),f.p,smooth(0,.45,v))},f,smooth(0,.3,v))}
   else P=turned({...P,x:f.x,y:f.y},f,f.walk*smooth(0,.35,v));
   P=settle(P,q.come.end,facingAt(q.come,0))
  }else if(!q.come)P=settle(P,5.5)
 }
 // In her mouth the ball goes where the head goes; at home it drops back between the two.
 if(q.fetch&&u>q.push-.05&&u<q.drop+.4){
  const b=mouthOf(P,'pink'),k=smooth(q.push-.05,q.push+.10,u),e=smooth(q.drop,q.drop+.35,u),n=playing(w,time,true).ball;
  ball.x=mix(mix(ball.x,b.x,k),n.x,e);ball.y=mix(mix(ball.y,b.y,k),n.y,e);ball.h=mix(mix(ball.h,b.h,k),0,e*e);ball.z=k>.5&&e<.5?b.z:undefined;ball.roll=0
 }else if(q.fetch&&u>=q.drop){const n=playing(w,time,true).ball;ball.x=n.x;ball.y=n.y;ball.h=0}
 return {ball,left:P,right:R}
}
// THE WHITE ONE. She sways her head at the lights; twice a minute she turns to us and meows.
const MEOWS=[9,39,69,99];
function resting(w,time){
 const [x,y]=w.L.white,a=mod(time,DURATION)*TAU/DURATION,t=mod(time,JOURNEY);let turn=0,cry=0;
 for(const at of MEOWS){const v=t-at;turn+=bump(0,.75,4.3,5.2,v);cry+=bump(1.05,1.30,1.75,2.05,v)*.8+bump(2.35,2.65,3.35,3.75,v)}
 const p=alive(tuned(RESTING,q=>{
  const sway=sin(8*a);q[HEAD+3]=mix(-.62+.42*sway,1.66,turn);q[HEAD+5]=mix(.17*sin(8*a-.6),.05*sin(8*a),turn);q[HEAD+4]=mix(.10+.06*cos(8*a),.02+.20*cry,turn);
  q[HEAD]+=.03*sway*(1-turn)+.04*turn;q[HEAD+1]+=.012*cos(16*a)+.02*cry;q[HEAD+2]+=.05*turn;q[JAW]=cry;q[EARS]=.10*cry;q[EYES]=1.1-.75*cry
 }),a,6,.35,turn>.9&&cry<.02?0:time*3/40+.1);
 return {x,y,yaw:-.12,p,z:ON_SOFA,lift:0}
}
function pose(w,time,now,feed,a){
 const {L}=w;w.marks=[];
 for(const g of w.gestures)if(!g.seen){g.seen=true;w.scare=scare(w,g,time)}
 if(w.scare&&(time<w.scare.t0||time>=w.scare.end))w.scare=null;
 const S=w.cast2=rivals(w,time),G=w.game=playtime(w,time);
 // Running cats leap over the ball when it lies in their way.
 for(const s of [S.black,S.calico,...(w.scare?[G.right]:[])])if(G.ball.h<.3&&s.rush>.3){const d=Math.hypot(s.x-G.ball.x,(s.y-G.ball.y)*DEEPER)/unitAt(s.y);s.lift=max(s.lift,.30*smooth(.95,.30,d))}
 drawCat(w,'white',w.queen=resting(w,time));
 drawCat(w,'black',S.black);drawCat(w,'calico',S.calico);drawCat(w,'pink',G.left);drawCat(w,'plain',G.right);
 const b=G.ball,k=unitAt(b.y),r=YARN*k*1.06,y=b.y-(b.h+YARN)*k,over=L.onSofa(b.x,y);
 w.dot={x:b.x,y,r};w.surface(w.models.yarn,b.x,y,r,0,0,-b.roll,0,b.z??(over?ON_SOFA+300:depthAt(b.y)+90),1.25,TILT);
 if(!over)w.cast(b.x,b.y+2,r*1.5,r*.55,.75*(1-min(.7,b.h)))
}

// LIGHTS. The tree changes its programme every ten seconds: two halves in turn, a light that runs
// along the garland, a slow breath, and free twinkling.
function bulb(b,t,a){
 const m=mod(t,DURATION),k=floor(m/10),v=m-k*10;
 const show=[()=>smooth(-.15,.25,sin(PI*v+(b.n%2)*PI)),()=>pow(.5+.5*cos(TAU*(b.n/6-v*.8)),1.8),()=>.5-.5*cos(TAU*v/2.5+(b.g%2)*PI),()=>smooth(.1,.8,sin(TAU*(v*(.6+.2*floor(b.p*4))+b.p*7)))];
 const on=show[k](),fade=smooth(0,.4,v)*smooth(10,9.6,v);return .14+.86*on*fade
}
function ambient(w,a){
 const {L,raw,shade,cols:C,rows:R,cw,ch,rgb,depth}=w,t=w.tick;
 const S=w.lamps||(w.lamps=(()=>{
  const make=(list,rad)=>list.map(b=>{const near=[],i0=floor(b.x/cw),j0=floor(b.y/ch);for(let j=-rad;j<=rad;j++)for(let i=-rad-1;i<=rad+1;i++){const x=i0+i,y=j0+j,d=Math.hypot(i*cw,j*ch)/(rad*7);if(x>=0&&x<C&&y>=0&&y<R&&d<1)near.push(x+y*C,(1-d)**2)}return {...b,near}});
  return {tree:make(L.bulbs,5),curtain:make(L.curtain,4).map(b=>{
   const u=1-2*(b.x-L.tree.x*.10)/(L.tree.x*.46),y=mix(128,552,(b.y-36)/404),x=L.tree.x+u*L.halfAt(y)*.93;let of=0,v=1e9;
   L.bulbs.forEach((t,i)=>{const l=Math.hypot(t.x-x,t.y-y);if(l<v){v=l;of=i}});return {...b,of}
  })}
 })());
 const light=(list,f,col,g)=>{for(const b of list){const v=b.v=f(b);if(v<.05)continue;for(let i=0;i<b.near.length;i+=2){const k=b.near[i],q=k*4;if(raw[q+3]<5)continue;const e=v*b.near[i+1]*g*(raw[q+3]===8?.4:1);raw[q]=clamp8(raw[q]+col[0]*e);raw[q+1]=clamp8(raw[q+1]+col[1]*e);raw[q+2]=clamp8(raw[q+2]+col[2]*e);shade[k]=max(raw[q],raw[q+1],raw[q+2])}}};
 light(S.tree,b=>bulb(b,t,a),[226,140,44],1.05);
 // The wall mirrors the tree: every light on it follows the bulb it reflects.
 light(S.curtain,b=>S.tree[b.of].v,[190,112,42],.85);
 // Fur against the light: a golden rim on top of every body, and a dark gap around it.
 const z=w.zed||(w.zed=new Float32Array(C*R)),live=w.live||(w.live=[]);for(const k of live)z[k]=0;live.length=0;
 for(let j=1;j<R-1;j++)for(let i=1,k=j*C+1,q=k*4+3;i<C-1;i++,k++,q+=4){
  if(raw[q]>4)continue;const at=4*C*j+2*i;let d=0;for(const u of [at,at+1,at+2*C,at+2*C+1])if(rgb[u]&&depth[u]>d)d=depth[u];z[k]=d||1;live.push(k)
 }
 for(const k of live){
  const q=k*4,d=z[k];
  // Collars and tags keep their own full colour.
  if(raw[q+3]===3){for(let i=0;i<3;i++)raw[q+i]=clamp8(raw[q+i]*1.3);shade[k]=max(raw[q],raw[q+1],raw[q+2]);continue}
  const up=d-z[k-C],l=d-z[k-1],r=d-z[k+1],far=z[k-C]===0?1:0;
  const bright=raw[q]+raw[q+1]+raw[q+2]>330;
  // On light fur, folds behind a nearer part fall into shade.
  if(bright&&(z[k+C]-d>20||z[k+1]-d>24||z[k-1]-d>24)){raw[q]*=.48;raw[q+1]*=.42;raw[q+2]*=.40;shade[k]=max(raw[q],raw[q+1],raw[q+2]);continue}
  const v=max(up>26?.62+.38*far:0,l>30||r>30?.45+.12*(z[k-1]===0||z[k+1]===0):0);if(!v)continue;
  const dim=bright?.35:1,e=v*dim;raw[q]=clamp8(mix(raw[q],255,e*.80));raw[q+1]=clamp8(mix(raw[q+1],176,e*.72));raw[q+2]=clamp8(mix(raw[q+2],92,e*.55));shade[k]=max(raw[q],raw[q+1],raw[q+2])
 }
}
function particles(w,put,a){
 const {raw,cells,cols:C,rows:R,cw,ch,zed,live,lamps,W}=w;
 const cell=(x,y)=>{const i=floor(x/cw),j=floor(y/ch);return i<0||j<0||i>=C||j>=R?-1:j*C+i};
 const spark=(b,f)=>{
  // A bright bulb fills five letters, a dim one only its own.
  const k=cell(b.x,b.y),v=b.v,wall=n=>n>=0&&n<C*R&&raw[n*4+3]===6;if(!wall(k))return;
  put(b.x,b.y,v>.6?64:v>.35?111:v>.2?43:46,130+125*v,74+170*v,22+150*v*v,true);
  if(v>f)for(const [n,x,y,c] of [[k-1,-cw,0,v>.8?79:45],[k+1,cw,0,v>.8?79:45],[k-C,0,-ch,v>.8?42:39],[k+C,0,ch,v>.8?42:46]])if(wall(n))put(b.x+x,b.y+y,c,255*v,172*v,58*v,true)
 };
 for(const b of lamps.tree)spark(b,.5);
 for(const b of lamps.curtain)spark(b,.86);
 const around=[-C-1,-C,-C+1,-1,1,C-1,C,C+1];
 for(const k of live)for(const o of around){const n=k+o;if(z0(zed,n)||zed[k]-zed[n]>150&&zed[n]>1)cells[n*4+3]=32}
 for(const m of w.marks){
  if(m.kind===4){
   // White, with a black outline, always on whole letters so that it stays round.
   const x=m.wide?(floor(m.x/cw)+.5)*cw:Math.round(m.x/cw)*cw,y=Math.round(m.y/ch)*ch,x0=m.wide?0:cw/2;
   for(let j=-1.5;j<2;j++)for(let i=-3;i<=3;i++){
    const X=m.wide?i*cw:(i-.5)*cw,Y=j*ch,inside=abs(Y)<ch&&abs(X)<=x0+(m.wide?cw:0)+.1;if(!inside&&(abs(X)>x0+(m.wide?2:1)*cw+.1||abs(Y)>ch&&abs(X)>x0+(m.wide?cw:0)+.1))continue;
    const k=cell(x+X,y+Y);if(k<0||zed[k]>m.z+40)continue;const q=k*4;cells[q]=255;cells[q+1]=252;cells[q+2]=246;cells[q+3]=inside?64:32
   }
   continue
  }
  if(m.kind===3){
   // Whiskers: thin strokes that stand out where they leave the face.
   const X=m.x1-m.x,Y=m.y1-m.y,n=Math.ceil(max(abs(X)/cw,abs(Y)/ch)),lean=abs(Y)<abs(X)*.30?45:abs(X)<abs(Y)*.35?124:X*Y>0?92:47;
   for(let i=1;i<=n;i++){const u=i/n,k=cell(m.x+X*u,m.y+Y*u+abs(X)*.10*u*u);if(k<0||zed[k])continue;const q=k*4,v=1-.15*u;cells[q]=255*v;cells[q+1]=250*v;cells[q+2]=240*v;cells[q+3]=lean}
   continue
  }
  const paint=(x,y,code,r,g,b)=>{const k=cell(x,y);if(k<0||!zed[k]||zed[k]>m.z+34)return;const q=k*4;cells[q]=r;cells[q+1]=g;cells[q+2]=b;cells[q+3]=code};
  const cx=(floor(m.x/cw)+.5)*cw,cy=(floor(m.y/ch)+.5)*ch;
  if(m.kind===1)paint(m.x,m.y,m.col[0]>100?118:46,...m.col);
  else{
   const nx=max(m.kind?1:0,Math.round(m.rx/cw-.35)),ny=max(0,Math.round(m.ry/ch-.35));
   for(let j=-ny;j<=ny;j++)for(let i=-nx;i<=nx;i++){
    if(nx&&ny&&Math.hypot(i/(nx+.35),j/(ny+.35))>1.12)continue;
    if(m.kind===2){const tongue=j===ny&&ny>0;paint(cx+i*cw,cy+j*ch,tongue?111:35,...(tongue?[255,140,140]:[150,16,34]));continue}
    if(m.open<.3){if(!j)paint(cx+i*cw,cy,45,...m.col.map(v=>v*.7));continue}
    const pupil=nx>0&&Math.hypot(i*cw/m.rx,j*ch/m.ry)<(m.open>1.15?.55:.42);if(m.mad&&j===-ny&&ny>0)continue;
    paint(cx+i*cw,cy+j*ch,pupil?32:64,...m.col)
   }
  }
 }
 // The slap: a few stars.
 const s=w.cast2.hit;if(s&&s.k>=0&&s.k<.42)for(let i=0;i<9;i++){const u=i*TAU/9+.3,d=20+130*s.k,v=1-s.k/.5;put(s.x+cos(u)*d*1.2,s.y+sin(u)*d,i%2?42:43,255*v,236*v,130*v,true)}
}
const z0=(z,n)=>z[n]===0;
const routes=()=>({});
const THEME={
 layout,models,routes,pose,ambient,particles,
 meshes:{cat:{deform:puppet,solid:true,codes:{20:3}},yarn:{solid:true}},
 frontZ:2600,
 light:{shafts:0,caustics:0,horizon:0,sway:0,shimmer:0,glitter:0},
 dust:{density:0}
};
