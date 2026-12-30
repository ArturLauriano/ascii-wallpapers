// THE PEN. Everybody is a flat cartoon drawing: outlines filled with one plain colour, one hard shadow, a dark
// ink line around every part and a thin edge of evening sun on the right.
// Local units are metres: x to the front of the drawing (dir turns it over), y up, turn leans the whole drawing.
const FIG={w:null,x:0,y:0,s:1,D:0,dir:1,c:1,n:0,ink:3,haze:0,sun:1};
const INKED=[9,5,18],SHADE=[.56,.46,.70],HAZE=[196,120,150];
function stand(w,x,y,s,D,dir=1,turn=0){FIG.w=w;FIG.x=x;FIG.y=y;FIG.s=s;FIG.D=Math.fround(D);FIG.dir=dir;FIG.c=cos(turn);FIG.n=sin(turn);FIG.ink=max(1.2,min(4,s*.0112));FIG.haze=0;FIG.sun=1}
const P=(x,y)=>{const X=x*FIG.dir;return [FIG.x+(X*FIG.c-y*FIG.n)*FIG.s,FIG.y-(X*FIG.n+y*FIG.c)*FIG.s]};
const lerp2=(a,b,t=.5)=>[mix(a[0],b[0],t),mix(a[1],b[1],t)],tone=(c,k)=>[c[0]*k,c[1]*k,c[2]*k];
// Smooth closed outline through a few points.
function soft(p,m=4){const n=p.length,o=[];for(let i=0;i<n;i++){const a=p[(i+n-1)%n],b=p[i],c=p[(i+1)%n],d=p[(i+2)%n];for(let s=0;s<m;s++){const u=s/m,v=k=>b[k]+.5*u*(c[k]-a[k]+u*(2*a[k]-5*b[k]+4*c[k]-d[k]+u*(3*(b[k]-c[k])+d[k]-a[k])));o.push([v(0),v(1)])}}return o}
// Scanlines with winding numbers, so an outline may cross itself. each(row, first, last, left, right) in samples.
const CX=new Float32Array(256),CD=new Int8Array(256);
function scan(pts,each){
 const {width:w,height:h,W}=FIG.w,mx=w/W,my=h/H,n=pts.length;let y0=1e9,y1=-1e9;for(const p of pts){y0=min(y0,p[1]);y1=max(y1,p[1])}
 for(let j=max(0,Math.ceil(y0*my-.5)),e=min(h-1,floor(y1*my-.5));j<=e;j++){
  const y=(j+.5)/my;let m=0;
  for(let a=0,b=n-1;a<n;b=a++){const p=pts[a],q=pts[b];if(p[1]>y===q[1]>y||m>250)continue;const x=p[0]+(q[0]-p[0])*(y-p[1])/(q[1]-p[1]);let k=m++;while(k>0&&CX[k-1]>x){CX[k]=CX[k-1];CD[k]=CD[k-1];k--}CX[k]=x;CD[k]=p[1]>y?1:-1}
  let wind=0,l=0;for(let a=0;a<m;a++){if(!wind)l=CX[a];wind+=CD[a];if(!wind)each(j,max(0,Math.ceil(l*mx-.5)),min(w-1,floor(CX[a]*mx-.5)),l*mx,CX[a]*mx)}
 }
}
function dot(k,r,g,b){
 const {w,haze:f}=FIG;if(FIG.D<w.depth[k])return;
 if(f){r+=(HAZE[0]-r)*f;g+=(HAZE[1]-g)*f;b+=(HAZE[2]-b)*f}
 w.depth[k]=FIG.D;w.rgb[k]=1<<24|max(1,clamp8(r))<<16|clamp8(g)<<8|clamp8(b)
}
const area=pts=>{let A=0;for(let i=0,n=pts.length;i<n;i++){const p=pts[i],q=pts[(i+1)%n];A+=p[0]*q[1]-q[0]*p[1]}return A};
function outline(pts,t){
 const n=pts.length,w=FIG.w.width,A=area(pts)<0?-1:1;
 scan(pts.map((p,i)=>{const a=pts[(i+n-1)%n],b=pts[(i+1)%n],dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy)+1e-5;return [p[0]+A*t*dy/l,p[1]-A*t*dx/l]}),(j,a,b)=>{for(let i=a,k=j*w+a;i<=b;i++,k++)dot(k,...INKED)})
}
// Fills a pixel outline. o.ink 0: no line around it; o.shade: share of the width in shadow; o.rim 0: no edge light.
function flat(pts,c,o){
 const {ink=1,shade=.30,rim=1}=o||{},w=FIG.w.width;if(ink)outline(pts,FIG.ink*ink);
 const e=rim*FIG.w.width/FIG.w.W*max(3,min(7,FIG.s*.018)),S=FIG.sun;
 scan(pts,(j,a,b,l,r)=>{const dark=l+(r-l)*shade,big=r-l>e*3.2&&rim;for(let i=a,k=j*w+a;i<=b;i++,k++){
  const x=i+.5;let R=c[0],G=c[1],B=c[2];if(x<dark){R*=SHADE[0];G*=SHADE[1];B*=SHADE[2]}
  if(big&&x>r-e){R=R*1.1+56*S;G=G*1.05+34*S;B+=6*S}
  dot(k,R,G,B)}})
}
const px=pts=>pts.map(p=>P(p[0],p[1]));
const form=(pts,c,o)=>flat(soft(px(pts),o&&o.m||4),c,o),sharp=(pts,c,o)=>flat(px(pts),c,o);
function disc(x,y,rx,ry,c,o){const t=o&&o.turn||0,a=cos(t),b=sin(t),n=max(8,min(26,floor((rx+ry)*FIG.s*.35))),q=[],m=1.6/FIG.s;rx=max(rx,m);ry=max(ry,m);for(let i=0;i<n;i++){const g=i/n*TAU,u=cos(g)*rx,v=sin(g)*ry;q.push(P(x+u*a-v*b,y+v*a+u*b))}flat(q,c,o)}
// A limb: a smooth line through points [x, y, radius] with round ends.
function tube(list,c,o){
 const m=(list.length-1)*(o&&o.m||4),p=[];for(let i=0;i<=m;i++){const q=spline(list,i/m),a=P(q[0],q[1]);p.push([a[0],a[1],max(1.6,q[2]*FIG.s)])}
 const A=[],B=[],dirAt=i=>{const a=p[max(0,i-1)],b=p[min(m,i+1)],l=Math.hypot(b[0]-a[0],b[1]-a[1])+1e-5;return [(b[0]-a[0])/l,(b[1]-a[1])/l]};
 for(let i=0;i<=m;i++){const [x,y,r]=p[i],[u,v]=dirAt(i);A.push([x-v*r,y+u*r]);B.unshift([x+v*r,y-u*r])}
 const tip=(q,[u,v],s)=>[PI/4,PI/2,3*PI/4].map(g=>[q[0]+q[2]*(-v*s*cos(g)+u*s*sin(g)),q[1]+q[2]*(u*s*cos(g)+v*s*sin(g))]);
 flat([...A,...(o&&o.cut?[]:tip(p[m],dirAt(m),1)),...B,...tip(p[0],dirAt(0),-1)],c,o)
}
// A thin line without ink or shadow: seams, folds, wires.
const plain={ink:0,shade:0,rim:0},wire=(pts,r,c,m=3)=>tube(pts.map(p=>[p[0],p[1],r]),c,{...plain,m});
// Middle joint of an arm or a leg. way, from -1 to 1: how far and to which side it bends on the picture.
function joint(a,b,la,lb,way){let X=b[0]-a[0],Y=b[1]-a[1];const l=Math.hypot(X,Y)+1e-5,m=max(abs(la-lb)+.005,min(l,(la+lb)*.999)),q=(la*la-lb*lb+m*m)/(2*m),h=sqrt(max(0,la*la-q*q));X/=l;Y/=l;return [a[0]+X*q-Y*h*way,a[1]+Y*q+X*h*way]}

// THE BOARD is the only solid thing: it turns round its three axes and is then drawn flat like the rest.
// u along the deck (nose at +), v across it (towards us at +), h up. roll: kickflip, yaw: shove-it, pitch: nose up.
const TRUCK=.250,WHEEL=.040,AXLE=-.052,TIP=.430,SLOPE=.27;
const kick=u=>{const k=max(0,abs(u)-.27)/.16;return .070*pow(k,1.35)};
const DECK=[-.430,-.418,-.390,-.345,-.27,-.14,0,.14,.27,.345,.390,.418,.430],wideAt=u=>{const k=max(0,abs(u)-.335)/.095;return .112*sqrt(max(.03,1-k*k))};
function boardFrame(b){
 const cr=cos(b.roll),sr=sin(b.roll),cy=cos(b.yaw),sy=sin(b.yaw),cp=cos(b.pitch),sp=sin(b.pitch);
 return (u,h,v)=>{const h1=h*cr+v*sr,v1=v*cr-h*sr,u2=u*cy-v1*sy,z=u*sy+v1*cy;return [b.x+u2*cp-h1*sp,b.y+u2*sp+h1*cp,z]}
}
// On the picture, what is closer to us sits a little lower, because we look from above.
const seenAt=q=>[q[0],q[1]-q[2]*SLOPE];
// Height of the deck when it rests on the ground with this pitch. ground(x) gives the height of the floor.
function restAt(ground,x,pitch){
 const c=cos(pitch),s=sin(pitch);let y=-1e9;
 for(const e of [-1,1]){y=max(y,ground(x+e*TRUCK*c-AXLE*s)-(e*TRUCK*s+AXLE*c)+WHEEL,ground(x+e*TIP*c)-(e*TIP*s+.055*c))}
 return y
}
function drawBoard(b,look,far=0){
 const at=boardFrame(b),pt=(u,h,v)=>seenAt(at(u,h,v)),n=DECK.length,T=.030;
 const strip=h=>{const a=[],c=[];for(const u of DECK){a.push(pt(u,kick(u)+h,wideAt(u)));c.unshift(pt(u,kick(u)+h,-wideAt(u)))}return [...a,...c]};
 // Which side of the wood do we see?
 const m=[pt(-.2,0,.1),pt(.2,0,.1),pt(.2,0,-.1),pt(-.2,0,-.1)],top=area(m)>0;
 // Grinding, the axle in front stays flat on the bar while the deck tilts and turns over it.
 const front=cos(b.yaw)>0?1:-1,axle=(e,v)=>{if(!b.rail||e!==front)return pt(e*TRUCK,AXLE,v);const q=at(e*TRUCK,AXLE,0),g=.45*front;return seenAt([q[0]-v*sin(g),q[1],q[2]+v*cos(g)])};
 const trucks=()=>{for(const e of [-1,1]){
  tube([[...pt(e*TRUCK,-.012,0),.026],[...pt(e*TRUCK,AXLE+.006,0),.020]],[150,150,168],{shade:.4,ink:.7});
  tube([[...axle(e,-.085),.012],[...axle(e,.085),.012]],[176,176,192],{shade:.3,ink:.7});
  const near=at(e*TRUCK,0,1)[2]>at(e*TRUCK,0,-1)[2]?1:-1;
  for(const v of [-near,near]){
   const a=axle(e,v*.070),c=axle(e,v*.112),X=c[0]-a[0],Y=c[1]-a[1],l=Math.hypot(X,Y),thin=max(.25,sqrt(max(0,1-(l/.042)**2))),turn=l>.004?atan2(Y,X):0,k=v===near?1:.72;
   disc(...a,WHEEL*thin,WHEEL,tone(look.wheel,k*.7),{turn,shade:.3,ink:.8});disc(...c,WHEEL*thin,WHEEL,tone(look.wheel,k),{turn,shade:.26,ink:.8,rim:0});
   if(v===near&&!far){const g=-b.x*0-(b.spin||0);disc(...c,WHEEL*.42*thin,WHEEL*.42,[120,96,104],{turn,...plain});if(thin>.6)disc(c[0]+cos(g)*WHEEL*.62*thin,c[1]+sin(g)*WHEEL*.62,.008,.008,[126,92,84],plain)}
  }
 }};
 // The edge that looks at us: layers of wood.
 const rim=()=>{const v=at(0,0,1)[2]>at(0,0,-1)[2]?1:-1,up=[],low=[];for(const u of DECK){up.push(pt(u,kick(u),v*wideAt(u)));low.unshift(pt(u,kick(u)-T,v*wideAt(u)))}flat(px([...up,...low]),look.wood,plain)};
 const deck=()=>{
  const face=strip(0),low=strip(-T),ink=far?.8:1;outline(px(low),FIG.ink*ink);outline(px(face),FIG.ink*ink);
  if(top){flat(px(low),look.wood,{ink:0,shade:0,rim:0});flat(px(face),look.grip,{ink:0,shade:0,rim:0})}
  else{
   flat(px(face),look.wood,{ink:0,shade:0,rim:0});flat(px(low),look.art[0],{ink:0,shade:0,rim:0});
   // Stripes across the bottom, the same from both ends.
   const bar=(a,c,col)=>{const q=[[a,.103],[c,.103],[c-.05,-.103],[a-.05,-.103]].map(([u,v])=>pt(u,-T+kick(u),v));flat(px(q),col,plain)};bar(-.15,-.06,look.art[1]);bar(-.02,.07,look.art[2]);bar(.11,.20,look.art[1])
  }
  rim()
 };
 if(top){trucks();deck()}else{deck();trucks()}
}

// THE SKATER. j: joints in metres, from motion.js. look: clothes and hair.
// yaw: how far the foot is turned across the board, on its ball: the shoe looks shorter and the toe comes towards us.
function shoe(x,y,turn,look,k,far,yaw=0){
 const c=cos(turn),s=sin(turn),a=cos(yaw),b=sin(yaw)*SLOPE,z=look.foot||1,q=(u0,v0)=>{u0=.02+(u0-.02)*z;v0*=z;const u=.07+(u0-.07)*a,v=v0-(u0-.07)*b;return [x+(u*c-v*s),y+u*s+v*c]};
 form([[-.112,.020],[-.112,.090],[-.075,.150],[.020,.146],[.078,.104],[.158,.082],[.192,.045],[.180,.012]].map(p=>q(...p)),tone(look.shoe,k),{shade:.24});
 if(look.foot){form([[-.120,.030],[.186,.030],[.204,.018],[.188,-.006],[-.108,-.006],[-.124,.010]].map(p=>q(...p)),tone(look.sole,k),{shade:.08,ink:.5,m:2});}
 else form([[-.122,.050],[.178,.050],[.206,.026],[.186,-.006],[-.108,-.006],[-.126,.014]].map(p=>q(...p)),tone(look.sole,k),{shade:.12,ink:.8,m:2});
 if(!far){for(const u of [.036,.066,.096])wire([q(u-.004,.128-u*.42),q(u+.030,.096-u*.25)],.008,tone(look.sole,k),1)}
}
function leg(hip,knee,foot,look,k,far){
 const b=look.baggy,an=[foot[0]+.085*(1-cos(foot[3]||0))-.015*cos(foot[2])-.10*sin(foot[2]),foot[1]+.115*cos(foot[2])+.085*sin(foot[3]||0)*SLOPE];
 shoe(foot[0],foot[1],foot[2],look,k,far,foot[3]);
 const c=tone(look.pants,k),d=unit([an[0]-knee[0],an[1]-knee[1],0]),up=look.foot?.045:.012,hem=[an[0]-d[0]*up,an[1]-d[1]*up];
 tube([[...hip,.118*b],[...lerp2(hip,knee,.55),.112*b],[...knee,.102*b],[...lerp2(knee,an,.5),.092*b],[...hem,.090*b]],c,{shade:.32,m:3,cut:2});
 if(far)return;
 // Seam and folds of the denim.
 const nrm=(a,b,t,o)=>{const p=lerp2(a,b,t),u=unit([b[0]-a[0],b[1]-a[1],0]);return [p[0]-u[1]*o,p[1]+u[0]*o]};
 if(look.denim){
  // Washed denim: pale on the thigh and on the knee, and a turned up hem, a little paler, that leaves the shoe in sight.
  const pale=look.pants.map((v,i)=>min(255,v*k*1.0+[46,44,34][i]*k));wire([nrm(hip,knee,.30,-.022),nrm(hip,knee,.62,-.030),nrm(hip,knee,.92,-.022)],.040,pale,3);wire([nrm(knee,an,.10,-.012),nrm(knee,an,.34,-.018)],.034,pale,2);
  tube([[...lerp2(knee,hem,.90),.097*b],[...hem,.098*b]],[134*k,160*k,196*k],{shade:.25,m:2,cut:2})
 }
 wire([nrm(hip,knee,.35,.045),nrm(hip,knee,.75,.040),nrm(knee,an,.1,.036),nrm(knee,an,.55,.036),nrm(knee,hem,.96,.040)],.0062,tone(look.seam,k),3);
 wire([nrm(knee,an,.02,-.07),nrm(knee,an,.08,-.01),nrm(knee,an,.06,.03)],.009,tone(look.pants,k*.42),2);
 wire([nrm(knee,an,.55,-.08),nrm(knee,an,.66,-.02)],.009,tone(look.pants,k*.42),2);wire([nrm(knee,an,.80,.085),nrm(knee,an,.88,.01),nrm(knee,an,.84,-.04)],.009,tone(look.pants,k*.42),2);
 wire([nrm(knee,hem,.97,-.085),nrm(knee,hem,.95,0),nrm(knee,hem,.97,.085)],.0062,tone(look.seam,k),2)
}
function arm(sh,elbow,hand,look,k,far){
 const s=tone(look.skin,k),t=tone(look.top,k),e=lerp2(sh,elbow,.80),u=unit([hand[0]-elbow[0],hand[1]-elbow[1],0]),g=atan2(u[1],u[0]);
 tube([[...lerp2(sh,elbow,.4),.050],[...elbow,.046],[...lerp2(elbow,hand,.5),.041],[...hand,.030]],s,{shade:.28});
 const q=(a,b)=>[hand[0]+u[0]*a-u[1]*b,hand[1]+u[1]*a+u[0]*b];
 // Hand: a palm, the fingers together and a thumb.
 form([q(-.012,.030),q(.035,.040),q(.100,.030),q(.128,.006),q(.100,-.022),q(.040,-.034),q(-.012,-.028)],s,{shade:.22});
 if(!far){tube([[...q(.022,-.022),.013],[...q(.066,-.052),.010]],s,{ink:.7,shade:0});wire([q(.058,.004),q(.108,.004)],.005,tone(look.skin,k*.5),1)}
 // Wide sleeve.
 tube([[...sh,.082*look.wide],[...lerp2(sh,elbow,.45),.088*look.wide],[...e,.096*look.wide]],t,{shade:.30,cut:1});
}
function headOf(x,y,turn,look,far,o={}){
 const c=cos(turn),s=sin(turn),K=look.head||1,q=(u,v)=>[x+(u*c-v*s)*K,y+(v*c+u*s)*K],S=look.skin,A=look.hair,sh={shade:.26},Q=l=>l.map(p=>q(...p));
 const curls=(list,r)=>{for(const [u,v,z] of list)disc(...q(u,v),r*(z||1)*K,r*(z||1)*K,A,{shade:.34,ink:.42,rim:.6})};
 const long=o.wind||0;
 if(look.cut==='braids')for(const e of [0,1])tube([[...q(-.09,.02-.03*e),.030],[...q(-.16-.05*long,-.08-.04*e),.030],[...q(-.20-.12*long,-.19+.05*long-.03*e),.024]],tone(A,1-.25*e),{shade:.3,ink:.8});
 if(look.cut==='afro')curls([[-.02,.13,1.5],[-.11,.09,1.4],[-.15,-.01,1.35],[-.12,-.09,1.1],[.07,.13,1.3]],.066);
 if(look.cut==='curls')curls([[-.115,-.02],[-.125,-.075],[-.075,-.095],[-.09,.03]],.046);
 // Face in profile, looking ahead.
 form(Q([[-.02,.150],[.070,.132],[.112,.070],[.116,.028],[.150,-.022],[.122,-.040],[.128,-.066],[.112,-.108],[.070,-.142],[.0,-.128],[-.075,-.085],[-.115,.02],[-.09,.115]]),S,{shade:.24});
 if(look.cut==='afro')curls([[-.02,.16,1.2],[.055,.15,1.05],[-.09,.12,1.2],[-.11,.03,1.1],[-.085,-.045,.9]],.062);
 if(look.cut==='curls')curls([[-.060,.02,.9],[-.030,.045,.75],[-.065,-.045,.9],[-.045,-.085,.65],[.098,.088,.5]],.046);
 if(look.cut==='short'||look.cut==='braids')form(Q([[.10,.085],[.08,.15],[-.02,.175],[-.11,.13],[-.135,.03],[-.10,-.06],[-.055,-.02],[-.03,.055],[.04,.075]]),A,{shade:.34});
 // Ear, eye, brow, moustache and mouth.
 disc(...q(-.012,-.012),.026*K,.036*K,S,{shade:.3,ink:.7,rim:0});
 if(!far){
  if(look.ring)disc(...q(-.012,-.056),.013*K,.013*K,[255,226,130],{ink:.5,shade:0,rim:0});
  if(look.beard)form(Q([[.104,-.104],[.092,-.146],[.050,-.146],[.000,-.118],[.050,-.112]]),A,{ink:0,shade:0,rim:0});
  // Eye, brow, moustache and mouth are whole letters, set over the finished face: [x, y, letter, colour].
  const F=FIG.w.face||(FIG.w.face=[]),put=(u,v,code,col)=>F.push([...P(...q(u,v)),code,col]),white=[255,250,240],dark=tone(A,.62);
  if(o.blink)for(const u of [.066,.086,.106])put(u,.012,45,dark);else{put(.074,.014,40,white);put(.092,.014,64,[70,40,36]);put(.108,.014,41,white)}
  for(const [u,v,g] of [[.058,.048,47],[.076,.056,45],[.094,.054,45],[.111,.046,92]])put(u,v,g,dark);
  if(look.beard)for(const [u,v,g] of [[.074,-.070,47],[.092,-.056,126],[.110,-.054,126],[.126,-.060,92]])put(u,v,g,dark);
  for(const [u,g] of [[.090,45],[.108,45]])put(u,-.084,g,[170,60,54])
 }else{disc(...q(.090,.020),.017*K,.022*K,INKED,plain);if(look.beard)wire([q(.10,-.12),q(.05,-.125)],.016*K,A,1)}
 // Caps.
 const C=look.cap;
 if(look.hat==='back'){
  form(Q([[-.158,.036],[-.215,.006],[-.250,-.020],[-.238,-.040],[-.190,-.030],[-.128,.004]]),tone(C,.86),{shade:.3});
  form(Q([[.112,.072],[.108,.142],[.050,.196],[-.030,.206],[-.105,.170],[-.148,.095],[-.150,.028],[-.050,.052],[.040,.066]]),C,{shade:.30});
  if(!far){wire([q(.108,.080),q(.0,.074),q(-.146,.040)],.007*K,tone(C,.55),2);wire([q(-.02,.204),q(-.045,.13),q(-.05,.062)],.005*K,tone(C,.55),2);wire([q(.050,.194),q(.060,.13),q(.05,.076)],.005*K,tone(C,.55),2);disc(...q(-.005,.208),.012*K,.009*K,tone(C,1.1),{ink:.6,shade:0,rim:0})}
 }
 if(look.hat==='front'){form(Q([[.118,.058],[.106,.140],[.030,.190],[-.060,.180],[-.125,.110],[-.130,.040],[0,.050]]),C,{shade:.3});form(Q([[.09,.082],[.180,.072],[.225,.048],[.205,.036],[.10,.046]]),tone(C,.8),{shade:.1})}
 if(look.hat==='beanie'){form(Q([[.112,.060],[.106,.150],[.020,.214],[-.080,.190],[-.130,.110],[-.132,.030],[0,.046]]),C,{shade:.3});tube([[...q(.116,.070),.024],[...q(-.01,.062),.028],[...q(-.134,.044),.024]],tone(C,.78),{shade:.3,ink:.8})}
}
function skater(j,look,far=0){
 const {hip,neck,lean}=j,ux=sin(lean),uy=cos(lean),T=(u,v)=>[hip[0]+ux*v+uy*u,hip[1]+uy*v-ux*u],W=look.wide,sag=j.air||0;
 arm(j.shF,j.elF,j.haF,look,.80,far);
 leg(j.hipF,j.knF,j.ftF,look,.78,far);leg(j.hipB,j.knB,j.ftB,look,1,far);
 // Neck behind the collar, then the wide shirt: its hem hangs and swings with the air.
 const N=j.neck,h=j.head;tube([[...lerp2(N,h,-.15),.060],[...lerp2(N,h,.55),.056]],tone(look.skin,.74),{shade:.3});
 const b=.055*j.bend;
 form([T(-.085,.535),T(.060,.535),T(.150*W,.480),T(.175*W,.33),T(.178*W-b,.16),[...T(.190*W,-.02)].map((v,i)=>i?v+.03*sag:v),T(.02,-.065+.03*sag),[...T(-.205*W,-.035)].map((v,i)=>i?v+.05*sag:v-.03*sag),T(-.215*W-b,.16),T(-.200*W-b,.36),T(-.155*W-b*.4,.49)],look.top,{shade:.28});
 if(!far){
  const f=tone(look.top,.62);wire([T(-.10-b,.44),T(-.13-b,.30),T(-.12-b,.18)],.008,f,2);wire([T(.09,.40),T(.03,.30),T(-.05-b,.24)],.008,f,2);wire([T(.13*W,.18),T(.06,.10),T(-.04,.06)],.008,f,2);wire([T(-.17*W,.02),T(-.08,.03),T(-.02,.0)],.007,f,2);
  tube([[...T(-.070,.530),.016],[...T(.0,.505),.017],[...T(.068,.535),.016]],tone(look.top,.86),{ink:.7,shade:0});
  if(look.chain)wire([T(-.035,.512),T(.025,.450),T(.072,.520)],.006,[255,216,120],3)
 }else if(look.print)form([T(-.05,.36),T(.09,.36),T(.09,.24),T(-.05,.24)],look.print,{ink:0,shade:0,rim:0,m:1});
 headOf(h[0],h[1],j.nod,look,far,{blink:j.blink,wind:j.wind||0});
 arm(j.shB,j.elB,j.haB,look,1,far)
}
const LOOKS={
 lead:{skin:[230,148,92],hair:[150,82,56],head:1.12,cut:'curls',hat:'back',cap:[236,62,40],top:[255,236,200],pants:[92,122,168],seam:[255,176,92],denim:1,shoe:[20,118,255],foot:.84,sole:[255,252,244],baggy:1,wide:1,ring:1,beard:1,chain:1},
 crew:[
  {skin:[226,146,96],hair:[103,65,65],head:1.16,cut:'short',hat:'beanie',cap:[60,150,150],top:[255,248,238],pants:[70,84,170],shoe:[120,92,120],sole:[255,250,240],baggy:1,wide:1.05,print:[236,90,70]},
  {skin:[230,160,112],hair:[158,90,62],head:1.16,cut:'short',hat:'front',cap:[255,196,64],top:[62,84,176],pants:[226,176,104],shoe:[150,96,84],sole:[255,250,240],baggy:1,wide:1,print:[255,220,130]},
  {skin:[190,116,78],hair:[130,78,81],head:1.16,cut:'afro',top:[54,176,120],pants:[214,196,180],shoe:[240,236,232],sole:[255,120,90],baggy:1,wide:1,print:[255,236,120]},
  {skin:[240,176,132],hair:[255,180,103],head:1.16,cut:'braids',top:[232,86,130],pants:[92,150,214],shoe:[255,240,230],sole:[255,250,240],baggy:.95,wide:.96,print:[255,240,220]},
  {skin:[214,132,86],hair:[96,62,62],head:1.16,cut:'short',top:[246,150,58],pants:[96,92,110],shoe:[230,60,60],sole:[255,250,240],baggy:1,wide:1,beard:1,print:[90,50,60]},
  {skin:[206,136,96],hair:[118,75,68],head:1.16,cut:'curls',top:[196,204,224],pants:[104,92,140],shoe:[240,236,230],sole:[255,250,240],baggy:1,wide:1,print:[96,104,124]},
  {skin:[186,116,76],hair:[112,68,65],head:1.16,cut:'afro',top:[180,120,200],pants:[230,214,190],shoe:[250,120,90],sole:[255,250,240],baggy:.95,wide:.92},
  {skin:[240,170,122],hair:[190,110,70],head:1.16,cut:'short',hat:'front',cap:[90,190,120],top:[255,206,90],pants:[110,120,200],shoe:[240,236,230],sole:[255,250,240],baggy:1,wide:1},
  {skin:[196,120,82],hair:[104,64,60],head:1.16,cut:'braids',top:[90,200,200],pants:[220,120,90],shoe:[240,236,230],sole:[255,250,240],baggy:.95,wide:.95},
  {skin:[224,150,104],hair:[96,62,62],head:1.16,cut:'short',hat:'back',cap:[120,200,90],top:[240,96,70],pants:[90,110,170],shoe:[240,236,230],sole:[255,250,240],baggy:1,wide:1},
  {skin:[176,106,72],hair:[104,64,60],head:1.16,cut:'curls',top:[250,214,90],pants:[70,120,140],shoe:[240,236,230],sole:[255,250,240],baggy:1,wide:1.02,print:[60,90,160]},
  {skin:[232,160,114],hair:[120,72,60],head:1.16,cut:'braids',hat:'beanie',cap:[236,90,110],top:[110,190,150],pants:[90,84,130],shoe:[255,250,240],sole:[255,120,90],baggy:1,wide:1.02,print:[255,236,150]},
  {skin:[186,116,78],hair:[104,64,60],head:1.16,cut:'afro',top:[250,150,60],pants:[96,120,190],shoe:[240,236,230],sole:[255,250,240],baggy:1,wide:1,print:[255,240,220]},
  {skin:[236,170,126],hair:[210,120,70],head:1.16,cut:'curls',top:[220,214,240],pants:[150,80,100],shoe:[104,84,112],sole:[255,250,240],baggy:1,wide:1,print:[90,90,170]},
  {skin:[206,134,92],hair:[104,64,60],head:1.16,cut:'curls',top:[236,120,84],pants:[96,104,160],shoe:[250,240,230],sole:[255,250,240],baggy:1,wide:1},
  {skin:[240,176,130],hair:[120,72,60],head:1.16,cut:'short',hat:'beanie',cap:[90,120,200],top:[240,232,214],pants:[110,92,130],shoe:[255,250,240],sole:[255,250,240],baggy:1,wide:1}
 ],
 board:{grip:[112,98,140],wood:[255,176,92],wheel:[255,240,206],art:[[240,86,66],[255,214,96],[62,190,184]]}
};
