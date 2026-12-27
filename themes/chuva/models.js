// THE PEN. Everybody is a flat cartoon drawing: closed outlines filled with one plain colour, one hard
// shadow, a dark ink line around every part and a thin edge of light from the shop and from the neon.
// A drawing stands upright in the street at distance z. Local units are metres, x to the front of the
// drawing (dir turns it over), y up from the ground.
const FIG={w:null,L:null,x:0,y:0,s:1,D:0,dir:1,mask:null,fog:0,lit:1,warm:.5,cool:.5,ink:3,alpha:1};
const FOG=[52,78,126],INKED=[7,6,14],SHADE=[.60,.54,.72];
function stand(w,X,z,dir=1,k=1){
 const L=FIG.L=w.L,[x,y,s]=L.see(X,0,z);FIG.w=w;FIG.x=x;FIG.y=y;FIG.s=s*k;FIG.D=Math.fround(200-z);FIG.dir=dir;FIG.mask=w.gate||null;FIG.alpha=1;
 FIG.fog=max(1-exp(-max(0,z-9)/30),smooth(43,52,z));FIG.lit=1;FIG.ink=max(1.9,min(3.6,.0098*s));
 FIG.warm=(.25+.75*exp(-(((z-7)/5)**2)))*sat(1.3-(X+L.left)/(L.left*2.6));FIG.cool=.35+.65*exp(-(((z-9)/6)**2))
}
const P=(x,y)=>[FIG.x+FIG.dir*x*FIG.s,FIG.y-y*FIG.s];
const lerp2=(a,b,t=.5)=>[mix(a[0],b[0],t),mix(a[1],b[1],t)];
// Smooth closed outline through a few points.
function soft(p,m=5){const n=p.length,o=[];for(let i=0;i<n;i++){const a=p[(i+n-1)%n],b=p[i],c=p[(i+1)%n],d=p[(i+2)%n];for(let s=0;s<m;s++){const u=s/m,v=k=>b[k]+.5*u*(c[k]-a[k]+u*(2*a[k]-5*b[k]+4*c[k]-d[k]+u*(3*(b[k]-c[k])+d[k]-a[k])));o.push([v(0),v(1)])}}return o}
// Scanlines with winding numbers, so an outline may cross itself. each(row, first, last, left, right) in samples.
const CX=new Float32Array(256),CD=new Int8Array(256);
function scan(pts,each){
 const {width:w,height:h,W}=FIG.w,mx=w/W,my=h/H,n=pts.length;let y0=1e9,y1=-1e9;for(const p of pts){y0=min(y0,p[1]);y1=max(y1,p[1])}
 for(let j=max(0,Math.ceil(y0*my-.5)),e=min(h-1,floor(y1*my-.5));j<=e;j++){
  const y=(j+.5)/my;let m=0;
  for(let a=0,b=n-1;a<n;b=a++){const p=pts[a],q=pts[b];if(p[1]>y===q[1]>y)continue;const x=p[0]+(q[0]-p[0])*(y-p[1])/(q[1]-p[1]);let k=m++;while(k>0&&CX[k-1]>x){CX[k]=CX[k-1];CD[k]=CD[k-1];k--}CX[k]=x;CD[k]=p[1]>y?1:-1}
  let wind=0,l=0;for(let a=0;a<m;a++){if(!wind)l=CX[a];wind+=CD[a];if(!wind)each(j,max(0,Math.ceil(l*mx-.5)),min(w-1,floor(CX[a]*mx-.5)),l*mx,CX[a]*mx)}
 }
}
function dot(k,r,g,b){
 const f=FIG.fog,a=FIG.alpha,w=FIG.w;if(FIG.D<w.depth[k]||FIG.mask&&!FIG.mask[k])return;
 r=r*FIG.lit;g=g*FIG.lit;b=b*FIG.lit;r+=(FOG[0]-r)*f;g+=(FOG[1]-g)*f;b+=(FOG[2]-b)*f;
 if(a<1&&w.rgb[k]&&w.depth[k]<=FIG.D+.01){const p=w.rgb[k];r=mix(p>>16&255,r,a);g=mix(p>>8&255,g,a);b=mix(p&255,b,a)}
 w.depth[k]=FIG.D;w.rgb[k]=1<<24|max(1,clamp8(r))<<16|clamp8(g)<<8|clamp8(b)
}
// Fills a pixel outline. o.ink 0: no line around it; o.shade: share of the width in shadow; o.rim 0: no edge light.
function flat(pts,c,o){
 const {ink=1,shade=.30,rim=1}=o||{},w=FIG.w.width;
 if(ink){
  let A=0;const n=pts.length,t=FIG.ink*ink;for(let i=0;i<n;i++){const p=pts[i],q=pts[(i+1)%n];A+=p[0]*q[1]-q[0]*p[1]}A=A<0?-1:1;
  scan(pts.map((p,i)=>{const a=pts[(i+n-1)%n],b=pts[(i+1)%n],dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy)+1e-5;return [p[0]+A*t*dy/l,p[1]-A*t*dx/l]}),(j,a,b)=>{for(let i=a,k=j*w+a;i<=b;i++,k++)dot(k,...INKED)})
 }
 const e=rim*FIG.w.width/FIG.w.W*max(3,min(6,FIG.s*.017)),W1=FIG.warm,W2=FIG.cool,fn=typeof c==='function';
 scan(pts,(j,a,b,l,r)=>{const dark=r-(r-l)*shade,big=r-l>e*3.2;for(let i=a,k=j*w+a;i<=b;i++,k++){
  const x=i+.5,q=fn?c(x,j+.5):c;let R=q[0],G=q[1],B=q[2];if(x>dark){R*=SHADE[0];G*=SHADE[1];B*=SHADE[2]}
  if(big&&rim){if(x<l+e){R+=120*W1;G+=74*W1;B+=26*W1}else if(x>r-e){R+=44*W2;G+=70*W2;B+=120*W2}}
  dot(k,R,G,B)}})
}
const form=(pts,c,o)=>flat(soft(pts.map(p=>P(p[0],p[1])),o&&o.m||5),c,o);
const sharp=(pts,c,o)=>flat(pts.map(p=>P(p[0],p[1])),c,o);
function disc(x,y,rx,ry,c,o){const t=o&&o.turn||0,a=cos(t),b=sin(t),n=max(10,min(26,floor((rx+ry)*FIG.s*.35))),q=[],m=1.2/FIG.s;rx=max(rx,m);ry=max(ry,m);for(let i=0;i<n;i++){const g=i/n*TAU,u=cos(g)*rx,v=sin(g)*ry;q.push(P(x+u*a-v*b,y+v*a+u*b))}flat(q,c,o)}
// A limb: a smooth line through points [x, y, radius] with round ends.
function tube(list,c,o){
 const m=(list.length-1)*(o&&o.m||4),p=[];for(let i=0;i<=m;i++){const q=spline(list,i/m),a=P(q[0],q[1]);p.push([a[0],a[1],max(1.7,q[2]*FIG.s)])}
 const A=[],B=[],dirAt=i=>{const a=p[max(0,i-1)],b=p[min(m,i+1)],l=Math.hypot(b[0]-a[0],b[1]-a[1])+1e-5;return [(b[0]-a[0])/l,(b[1]-a[1])/l]};
 for(let i=0;i<=m;i++){const [x,y,r]=p[i],[u,v]=dirAt(i);A.push([x-v*r,y+u*r]);B.unshift([x+v*r,y-u*r])}
 // Round ends: from one side, over the tip, to the other side.
 const tip=(q,[u,v],s)=>[PI/4,PI/2,3*PI/4].map(g=>[q[0]+q[2]*(-v*s*cos(g)+u*s*sin(g)),q[1]+q[2]*(u*s*cos(g)+v*s*sin(g))]);
 flat([...A,...tip(p[m],dirAt(m),1),...B,...tip(p[0],dirAt(0),-1)],c,o)
}
// A thin line without ink or shadow: seams, whiskers, ribs, leash.
const wireOf={ink:0,shade:0,rim:0};
const wire=(pts,r,c,m=3)=>tube(pts.map(p=>[p[0],p[1],r]),c,{...wireOf,m});
// Middle joint of an arm or a leg. way: the side it bends to.
function joint(a,b,la,lb,way){let X=b[0]-a[0],Y=b[1]-a[1];const l=Math.hypot(X,Y)+1e-5,m=max(abs(la-lb)+.005,min(l,(la+lb)*.999)),q=(la*la-lb*lb+m*m)/(2*m),h=sqrt(max(0,la*la-q*q));X/=l;Y/=l;return [a[0]+X*q-Y*h*way,a[1]+Y*q+X*h*way]}
// Foot of a slow walk: planted while the body passes over it, then lifted ahead. dist in metres.
function stepAt(dist,off,span,lift){const p=mod(dist/span+off,1);if(p<.60)return [span*(.30-p),0];const q=(p-.60)/.40,e=q*q*(3-2*q);return [span*(-.30+.60*e),lift*sin(PI*q)]}
const tone=(c,k)=>[c[0]*k,c[1]*k,c[2]*k];

// UMBRELLA. (x, y): middle of the rim. We look from below: the near rim curves up and the inside shows.
function umbrella(x,y,R,h,c,o={}){
 const n=6,e=o.e??.10,turn=o.turn||0,ca=cos(turn),sa=sin(turn),spin=mod(o.spin||0,1)/n,clear=o.clear,at=(u,v)=>[x+u*ca-v*sa,y+v*ca+u*sa],rib=(g,t)=>at(R*sin(g)*sin(t*PI/2),h*cos(t*PI/2)+e*cos(g)*R*sin(t*PI/2));
 const ink=clear?.55:1,far=[];for(let i=0;i<=n*2;i++){const g=-PI/2+PI*i/(n*2);far.push(at(R*sin(g),-e*R*cos(g)*1.15-(i%2?0:.018)))}
 const near1=[];for(let i=0;i<=12;i++)near1.push(at(R*sin(PI/2-PI*i/12),h*.30*cos(PI/2-PI*i/12)));
 if(clear)FIG.alpha=.45;
 sharp([...far,...near1],clear?[62,84,120]:tone(c,.40),{ink,shade:0,rim:0});
 if(!clear)for(let i=1;i<n*2;i+=2){const g=-PI/2+PI*i/(n*2);wire([at(0,h*.55),at(R*sin(g),-e*R*cos(g))],.006,tone(c,.72))}
 const edges=[-PI/2];for(let i=0;i<=n;i++){const g=-PI/2+PI*(i+spin)/n;if(g>-PI/2+.05&&g<PI/2-.05)edges.push(g)}edges.push(PI/2);
 const all=[];for(let i=0;i<=10;i++)all.push(rib(-PI/2,1-i/10));for(let i=1;i<=10;i++)all.push(rib(PI/2,i/10));
 if(!clear)sharp([...all,...edges.slice(1,-1).reverse().map(g=>rib(g,1))],c,{shade:0,rim:0});
 for(let i=0;i+1<edges.length;i++){
  const a=edges[i],b=edges[i+1],q=[];for(let t=0;t<=6;t++)q.push(rib(a,t/6));q.push(((u,v)=>[u[0],u[1]+.022])(rib((a+b)/2,1)));for(let t=6;t>0;t--)q.push(rib(b,t/6));
  const m=(a+b)/2,k=clear?1:m<-.75?1.12:m<.25?1:m<.85?.80:.62;sharp(q,clear?[112,146,190]:[c[0]*k+(k>1.05?20:0),c[1]*k,c[2]*k],{ink:0,shade:0,rim:0})
 }
 FIG.alpha=1;
 // The rain needs to know where the cloth is: g goes around the near half, t from the top to the rim.
 const {x:X0,y:Y0,s:S0,dir}=FIG;FIG.w.domes.push({at:(g,t)=>{const q=rib(g,t);return [X0+dir*q[0]*S0,Y0-q[1]*S0]},D:FIG.D,s:S0,foot:Y0,clear});
 const L=clear?[206,226,250]:tone(c,.38);
 for(const g of edges.slice(1,-1))wire([0,.25,.5,.75,1].map(t=>rib(g,t)),clear?.007:.006,L,2);
 if(clear){wire(all,.010,L,1);for(let i=0;i+1<edges.length;i++)wire([rib(edges[i],1),((u)=>[u[0],u[1]+.022])(rib((edges[i]+edges[i+1])/2,1)),rib(edges[i+1],1)],.009,L,2)}
 else{wire([[-.95,.52],[-.80,.70],[-.55,.86]].map(([g,t])=>rib(g*1.1,1-t*.72)),.013,[255,206,196],2)}
 tube([[...at(0,h),.010],[...at(0,h+.075),.007]],clear?[190,206,230]:tone(c,.8),{shade:0,rim:0,ink:.6});
 return at
}

// HEADS. (x, y): middle of the head, k: size.
const BLUSH=[255,136,118],EYE_INK=[26,16,24];
function headFront(x,y,k,o,m={}){
 const S=o.skin,K=o.hair,q=(u,v)=>[x+u*k,y+v*k],sh={shade:.24};
 if(o.cut==='long')form([[-.150,.06],[-.10,.175],[.10,.175],[.150,.06],[.165,-.20],[.09,-.25],[-.09,-.25],[-.165,-.20]].map(p=>q(...p)),tone(K,.72),sh);
 disc(...q(-.132,-.02),.026*k,.036*k,S,sh);disc(...q(.132,-.02),.026*k,.036*k,S,sh);
 form([[-.130,.05],[-.125,-.05],[-.075,-.125],[0,-.150],[.075,-.125],[.125,-.05],[.130,.05],[.08,.13],[-.08,.13]].map(p=>q(...p)),S,sh);
 const blink=m.blink?.15:1;
 for(const e of [-1,1]){disc(...q(e*.056,-.020),.019*k,.031*k*blink,EYE_INK,wireOf);if(!m.blink)disc(...q(e*.056-.006,-.008),.007*k,.010*k,[255,255,255],wireOf);disc(...q(e*.088,-.066),.022*k,.013*k,BLUSH,wireOf);wire([q(e*.034,.034),q(e*.080,.032)],.008*k,tone(K,.6),2)}
 wire([q(-.024,-.088),q(0,-.097),q(.024,-.088)],.007*k,[150,56,52],2);
 // Fringe.
 form([[-.146,-.01],[-.150,.09],[-.09,.175],[.02,.195],[.11,.165],[.150,.08],[.146,-.01],[.108,.050],[.05,.040],[.02,.070],[-.04,.040],[-.105,.055]].map(p=>q(...p)),K,sh);
 if(o.cut==='hat'){form([[-.155,.06],[-.13,.17],[0,.235],[.13,.17],[.155,.06],[0,.085]].map(p=>q(...p)),o.felt,sh);tube([[...q(-.155,.060),.026*k],[...q(0,.078),.030*k],[...q(.155,.060),.026*k]],tone(o.felt,.8))}
}
function headBack(x,y,k,o,m={}){
 const S=o.skin,K=o.hair,q=(u,v)=>[x+u*k,y+v*k],sh={shade:.30};
 tube([[...q(0,-.20),.050*k],[...q(0,-.10),.052*k]],tone(S,.85),sh);
 for(const e of [-1,1])disc(...q(e*.134,-.02),.024*k,.036*k,S,sh);
 if(o.cut==='long')form([[-.150,.06],[-.09,.18],[.09,.18],[.150,.06],[.155,-.22],[.05,-.27],[-.05,-.27],[-.155,-.22]].map(p=>q(...p)),K,sh);
 else form([[-.146,.02],[-.12,.14],[0,.190],[.12,.14],[.146,.02],[.115,-.095],[.045,-.140],[-.045,-.140],[-.115,-.095]].map(p=>q(...p)),K,sh);
 wire([q(-.09,.10),q(-.035,.135),q(.03,.140)],.009*k,tone(K,1.9),2);
 if(o.cut==='bun'){
  // Loose bun, held by a ribbon, and two strands that move with the wind.
  const a=m.air||0;form([[-.075,.14],[-.095,.21],[-.035,.275],[.045,.270],[.092,.205],[.070,.14],[0,.120]].map(p=>q(...p)),K,sh);wire([q(-.045,.23),q(.0,.245),q(.045,.205),q(.01,.17)],.008*k,tone(K,1.9),2);tube([[...q(-.062,.142),.013*k],[...q(0,.125),.014*k],[...q(.062,.142),.013*k]],[235,70,74],{shade:0,ink:.6});
  for(const e of [-1,1])tube([[...q(e*.118,-.06),.014*k],[...q(e*.132+.012*a,-.13),.010*k],[...q(e*.118+.030*a,-.19),.005*k]],K,{shade:0,ink:.5})
 }
 if(o.cut==='tail')tube([[...q(0,.05),.040*k],[...q(.01,-.08),.052*k],[...q(.02*(m.air||0),-.24),.018*k]],K,sh);
 if(o.cut==='hat'){form([[-.150,-.02],[-.14,.14],[0,.225],[.14,.14],[.150,-.02],[0,-.045]].map(p=>q(...p)),o.felt,sh);tube([[...q(-.148,-.02),.024*k],[...q(0,-.045),.026*k],[...q(.148,-.02),.024*k]],tone(o.felt,.8))}
}
function headSide(x,y,k,o,m={}){
 const S=o.skin,K=o.hair,nod=m.nod||0,ca=cos(nod),sa=sin(nod),q=(u,v)=>[x+(u*ca+v*sa)*k,y+(v*ca-u*sa)*k],sh={shade:.24};
 tube([[...q(-.03,-.20),.050*k],[...q(-.02,-.08),.052*k]],tone(S,.85),sh);
 if(o.cut==='long')form([[-.02,.18],[-.13,.13],[-.17,-.02],[-.165,-.22],[-.07,-.25],[-.02,-.10]].map(p=>q(...p)),tone(K,.8),sh);
 form([[-.02,.165],[.075,.135],[.118,.055],[.124,.010],[.168,-.030],[.128,-.056],[.122,-.095],[.078,-.142],[.0,-.135],[-.09,-.08],[-.125,.03],[-.10,.125]].map(p=>q(...p)),S,{shade:.12});
 disc(...q(.070,-.012),.017*k,(m.blink?.005:.031)*k,EYE_INK,wireOf);if(!m.blink)disc(...q(.074,.0),.007*k,.010*k,[255,255,255],wireOf);
 wire([q(.044,.048),q(.096,.044)],.009*k,tone(K,.6),2);disc(...q(.050,-.068),.024*k,.014*k,BLUSH,wireOf);
 wire([q(.112,-.092),q(.088,-.100),q(.068,-.090)],.007*k,[150,56,52],2);
 if(o.cut!=='cook')form([[.085,.075],[.095,.150],[.02,.200],[-.08,.180],[-.150,.09],[-.150,-.03],[-.105,-.11],[-.062,-.06],[-.045,.02],[.0,.065],[.045,.055]].map(p=>q(...p)),K,sh);
 else form([[.05,.09],[.0,.16],[-.09,.15],[-.145,.06],[-.140,-.04],[-.095,-.105],[-.055,-.05],[-.040,.02]].map(p=>q(...p)),K,sh);
 disc(...q(-.030,-.030),.026*k,.034*k,S,{shade:.4,ink:.6});
 if(o.cut==='tail')tube([[...q(-.13,.06),.034*k],[...q(-.20,-.02),.044*k],[...q(-.20-.03*(m.air||0),-.18),.014*k]],K,sh);
 if(o.cut==='bun')disc(...q(-.13,.15),.070*k,.064*k,K,sh);
 if(o.cut==='hat'){form([[.115,.06],[.10,.16],[-.02,.230],[-.13,.16],[-.160,.03],[-.02,.055]].map(p=>q(...p)),o.felt,sh);tube([[...q(.180,.055),.018*k],[...q(0,.062),.026*k],[...q(-.165,.022),.024*k]],tone(o.felt,.8))}
 return q
}

// PASSERS-BY. o: looks, m: X, z, view (front, back or side), dir, dist walked, air (wind, -1 to 1).
const SKINS=[[255,212,176],[244,186,142],[206,142,102]];
function person(w,o,m){
 const k=o.size||1;stand(w,m.X,m.z,m.dir||1,k);
 const side=m.view==='side',back=m.view==='back',span=o.span||1.02,g=m.dist/k/span*TAU,air=m.air||0,U=o.umbrella,look={...o,skin:SKINS[o.skin||0]},long=o.coat==='long',dress=o.coat==='dress',legs=o.legs,shoe=o.shoes;
 if(side){
  const f=[stepAt(m.dist/k,0,span,.09),stepAt(m.dist/k,.5,span,.09)],bob=.016*cos(g*2),sway=sin(g);
  if(U)umbrella(.05,1.76+bob,.50,.31,U.color,{clear:U.clear,e:.07,turn:-.05+.02*sway,spin:0});
  const leg=(i,c)=>{const [x,y]=f[i],h=[0,.76+bob],a=[x,.09+y],n=joint(h,a,.36,.36,1);tube([[...h,.072],[...n,.060],[...a,.044]],tone(o.boots||(long||dress)&&o.stockings||legs,c));form([[x-.055,.105+y],[x+.045,.110+y],[x+.115,.055+y],[x+.120,.012+y],[x-.060,.012+y]],tone(shoe,c),{shade:.2})};
  leg(1,.66);
  const swing=.17*sway,hand=[-swing+.02,.80+bob];tube([[-.01,1.23+bob,.055],[-.03-swing*.45,1.00+bob,.050],[...hand,.040]],tone(o.cloth,.66));
  leg(0,1);
  const hem=long?.42:dress?.40:.70,s=.03*sway+.02*air;
  if(dress)form([[-.11,.86+bob],[.11,.86+bob],[.18+s,hem],[-.19+s,hem]],o.skirt);
  form(long?[[-.06,1.34+bob],[.07,1.33+bob],[.125,1.18+bob],[.11,.96+bob],[.19+s,hem],[-.20+s,hem],[-.12,.96+bob],[-.135,1.18+bob]]:[[-.06,1.34+bob],[.07,1.33+bob],[.13,1.16+bob],[.125,.94+bob],[.125,.72+bob],[-.13,.72+bob],[-.13,.96+bob],[-.14,1.18+bob]],o.cloth,{shade:.34});
  if(long)tube([[-.115,.96+bob,.022],[.108,.96+bob,.022]],tone(o.cloth,.62),{ink:.5,shade:0});
  if(o.bag==='pack')form([[-.13,1.28+bob],[-.24,1.24+bob],[-.29,1.02+bob],[-.25,.84+bob],[-.13,.84+bob]],o.leather);
  headSide(.02,1.49+bob,1,look,{air,blink:mod(m.dist,1.9)<.06});
  if(U){
   const h=[.17,1.12+bob];wire([h,[.055,1.79+bob]],.011,[214,222,238],1);tube([[0,1.24+bob,.058],[.02,1.00+bob,.052],[...h,.042]],o.cloth,{shade:.2});disc(...h,.044,.044,look.skin,{shade:0})
  }else{const h=[swing+.03,.80+bob];tube([[0,1.24+bob,.058],[-.02+swing*.4,1.00+bob,.052],[...h,.042]],o.cloth,{shade:.2});disc(...h,.044,.044,look.skin,{shade:0})}
  if(o.bag==='tote'){wire([[-.02,1.30+bob],[-.05,1.0+bob]],.012,tone(o.leather,.8),1);form([[-.15,.98+bob],[.06,.98+bob],[.085,.72+bob],[-.175,.72+bob]],o.leather)}
  if(o.bag==='case'){const h=[-swing+.02,.80+bob];form([[h[0]-.17,h[1]-.05],[h[0]+.17,h[1]-.05],[h[0]+.17,h[1]-.28],[h[0]-.17,h[1]-.28]],o.leather,{m:2})}
  return
 }
 // Seen from the front or from the back: feet lift in turn and the body sways over the one on the ground.
 const a=sin(g),bob=.016*abs(cos(g)),sx=-.020*a,t=back?-1:1,held=(o.hand||-1)*t,hem=long?.40:dress?.38:.70,flap=.022*sin(g-.8)+.02*air;
 if(U)umbrella(sx+held*.05,1.78+bob,.52,.32,U.color,{clear:U.clear,e:.10,turn:-.03*held+.02*a});
 for(const s of [-1,1]){
  const up=max(0,s*a),y=.085*up,fwd=.022*cos(g)*s,x=s*.088;
  tube([[x+sx,.76+bob,.078],[x*1.05+sx*.5,.42+y*.9,.062],[x,.10+y+fwd,.046]],o.boots||(long||dress)&&o.stockings||legs);
  form(back?[[x-.055,.115+y+fwd],[x+.055,.115+y+fwd],[x+.060,.015+y+fwd],[x-.060,.015+y+fwd]]:[[x-.050,.105+y+fwd],[x+.050,.105+y+fwd],[x+.072,.030+y+fwd],[x,.004+y+fwd],[x-.072,.030+y+fwd]],shoe,{shade:.25})
 }
 const T=(u,v)=>[u+sx,v+bob];
 const arm=(s,h,e)=>{tube([[...T(s*.170,1.23),.060],[...e,.054],[...h,.043]],o.cloth,{shade:.25});disc(...h,.045,.045,look.skin,{shade:0})};
 const free=-held,swing=.045*a*free,h2=T(free*.265,.80+swing),e2=T(free*.265,1.00);
 if(back&&U)tube([[...T(held*.170,1.23),.060],[...T(held*.255,1.04),.054],[...T(held*.16,1.08),.044]],o.cloth,{shade:.25});
 if(o.bag==='pack'&&!back)for(const s of [-1,1])wire([T(s*.10,1.30),T(s*.13,1.0)],.02,o.leather);
 if(dress)form([T(-.13,.88),T(.13,.88),[.235+flap,hem],[.08+flap,hem-.02],[-.08+flap,hem-.02],[-.235+flap,hem]],o.skirt);
 form(long?[T(-.07,1.35),T(.07,1.35),T(.185,1.27),T(.175,1.12),T(.145,.96),[.235+flap,hem],[flap,hem-.025],[-.235+flap,hem],T(-.145,.96),T(-.175,1.12),T(-.185,1.27)]:[T(-.07,1.35),T(.07,1.35),T(.19,1.27),T(.185,1.10),T(.16,.94),T(.175,.71),T(0,.695),T(-.175,.71),T(-.16,.94),T(-.185,1.10),T(-.19,1.27)],o.cloth,{shade:.30});
 if(!back){
  // Shirt, tie or scarf, and the front of the coat.
  form([T(-.065,1.34),T(.065,1.34),T(.012,1.04),T(-.012,1.04)],o.shirt||tone(o.cloth,1.3),{shade:.2,ink:.6});
  if(o.tie)form([T(-.022,1.31),T(.022,1.31),T(.028,1.12),T(0,1.06),T(-.028,1.12)],o.tie,{shade:0,ink:0,m:3});
  if(o.scarf)tube([[...T(-.085,1.33),.040],[...T(0,1.295),.046],[...T(.085,1.33),.040]],o.scarf);
  wire([T(0,1.04),[flap*.6,hem+.03]],.007,INKED,1)
 }else{wire([T(0,long?.94:1.24),[flap*.6,hem+.03]],.007,INKED,1)}
 if(long)tube([[...T(-.150,.965),.024],[...T(.150,.965),.024]],tone(o.cloth,.60),{ink:.6,shade:0});
 if(o.bag==='pack'&&back){form([T(-.13,1.28),T(.13,1.28),T(.155,1.05),T(.135,.86),T(-.135,.86),T(-.155,1.05)],o.leather);wire([T(-.12,1.08),T(0,1.05),T(.12,1.08)],.008,INKED,2)}
 if(o.bag==='case'){form([[h2[0]-.055,h2[1]-.04],[h2[0]+.055,h2[1]-.04],[h2[0]+.060,h2[1]-.30],[h2[0]-.060,h2[1]-.30]],o.leather,{m:2})}
 arm(free,h2,e2);
 if(o.bag==='tote'){wire([T(free*.13,1.32),T(free*.27,.98)],.013,tone(o.leather,.8),1);form([T(free*.18,1.00),T(free*.34,1.00),T(free*.36,.74),T(free*.17,.74)],o.leather,{m:3})}
 if(back)headBack(sx*1.3,1.49+bob,1,look,{air});
 if(U&&!back){const h=T(held*.095,1.10);wire([h,T(held*.05,1.82)],.011,[214,222,238],1);headFront(sx*1.3,1.49+bob,1,look,{blink:mod(m.dist,1.9)<.06});arm(held,h,T(held*.27,1.02))}
 else if(!back)headFront(sx*1.3,1.49+bob,1,look,{blink:mod(m.dist,1.9)<.06})
}

// THE WOMAN WITH THE RED UMBRELLA, from behind. m: X, z, k, air (wind), breath, lean (head towards the dog).
const NAVY=[84,92,204],PLUM=[62,54,92],TOTE=[176,116,72],RED=[255,46,54];
function lady(w,m){
 stand(w,m.X,m.z,1,m.k);const {air,breath:b,lean=0}=m,y=.007*b,o={skin:SKINS[0],hair:[132,80,76],cut:'bun'},T=(u,v)=>[u,v+y*sat((v-.4)/.9)];
 const rim=umbrella(.13+.006*air,1.82+y,.66,.40,RED,{e:.11,turn:-.07+.012*air});
 // Legs, boots and the skirt under the coat.
 for(const s of [-1,1]){const x=s*.092+(s>0?.012:0),f=s>0?.030:0;tube([[x,.55,.070],[x,.34,.058],[x,.16+f,.050]],SKINS[0],{shade:.4});form([[x-.062,.30+f],[x+.062,.30+f],[x+.066,.14+f],[x+.074,.03+f],[x+.055,.004+f],[x-.055,.004+f],[x-.074,.03+f],[x-.066,.14+f]],[122,96,126],{shade:.34});wire([[x-.055,.045+f],[x+.055,.045+f]],.008,INKED,1);wire([[x-.05,.27+f],[x+.05,.27+f]],.008,[150,124,150],1)}
 const h1=.014*air;form([[-.17,.62],[.17,.62],[.225+h1,.335],[.08+h1,.310],[-.08+h1,.310],[-.225+h1,.335]],PLUM);
 // Left arm: up to the handle, so only the sleeve shows. Then the shaft.
 wire([T(-.02,1.20),rim(0,.06)],.011,[226,214,220],1);
 tube([[...T(-.17,1.24),.064],[...T(-.27,1.05),.058],[...T(-.17,1.02),.046]],NAVY,{shade:.2});
 // Trench coat: long skirt with folds, cape over the shoulders, belt with a knot.
 const h2=.020*air,h3=.026*air;
 form([T(-.150,1.00),T(.150,1.00),[.205,.80],[.285+h2,.46],[.17+h3,.405],[.03+h3,.43],[-.10+h2,.40],[-.275+h2,.45],[-.205,.80]],NAVY,{shade:.26});
 for(const [a,c,d] of [[-.07,-.15,.45],[.075,.155,.45]])wire([[a,.92],[mix(a,c,.5),.70],[c+h2,d]],.009,tone(NAVY,.52),2);
 form([[.0,.80],[.018+h3*.5,.62],[.045+h3,.435],[-.03+h3,.435]],tone(NAVY,.42),{ink:.6,shade:0,rim:0});
 form([T(-.075,1.355),T(.075,1.355),T(.185,1.275),T(.190,1.14),T(.150,.965),T(-.150,.965),T(-.190,1.14),T(-.185,1.275)],NAVY,{shade:.26});
 form([T(-.075,1.350),T(.075,1.350),T(.190,1.270),T(.185,1.150),T(.06,1.115),T(-.06,1.115),T(-.185,1.150),T(-.190,1.270)],tone(NAVY,1.12),{shade:.26,ink:.7});
 tube([[...T(-.152,.985),.030],[...T(0,.972),.031],[...T(.152,.985),.030]],tone(NAVY,.72),{shade:.2});
 for(const s of [-1,1]){form([T(.0,.985),T(s*.075,1.02),T(s*.085,.955)],tone(NAVY,1.05),{ink:.6,m:3});tube([[...T(s*.012,.965),.016],[s*.035+h2*.6,.83,.017]],tone(NAVY,.95),{ink:.6,shade:0})}
 disc(...T(0,.978),.022,.024,tone(NAVY,1.2),{ink:.6,shade:0});
 // Tote bag on her left shoulder.
 wire([T(-.115,1.335),T(-.205,1.16),T(-.235,1.00)],.013,tone(TOTE,.75),2);form([T(-.32,1.00),T(-.165,1.00),[-.150,.82],[-.165,.735],[-.325,.735],[-.345,.82]],TOTE,{m:3});wire([T(-.315,.965),T(-.175,.965)],.008,tone(TOTE,.5),1);
 // Collar, head and the arm with the leash.
 const hx=.006*air+.020*lean;headBack(hx,1.505+y,1.06,o,{air:air+lean*1.5});
 form([T(-.110,1.30),T(-.092,1.39),T(0,1.400),T(.092,1.39),T(.110,1.30),T(0,1.275)],tone(NAVY,1.12),{shade:.3});
 const h=[.315+.006*air,.815+y];tube([[...T(.170,1.245),.066],[...T(.265,1.03),.058],[h[0]-.005,h[1]+.055,.052]],NAVY,{shade:.36});tube([[h[0]-.055,h[1]+.055,.020],[h[0]+.045,h[1]+.065,.020]],tone(NAVY,.72),{shade:0,ink:.7});disc(h[0]+.004,h[1],.040,.046,SKINS[0],{shade:.3});
 return P(h[0]+.006,h[1]-.020)
}

// THE DOG, a shiba in a loose red rain cape and yellow rubber boots. The cape has a hood with room for the ears;
// only the face and the tail are out. It stands sideways; the head turns from the side view (look 0)
// to straight at us (look 1). m: X, z, k, dir, sit 0..1, look, wag (-1..1), paw 0..1, sniff, joy, tilt, blink, breath.
const FUR=[250,132,52],CREAM=[255,240,216],CAPE=[238,38,46],FOLD=[150,14,34],BOOT=[255,206,34],SOLE=[196,128,10],DARK=[34,20,22];
function shiba(w,m){
 stand(w,m.X,m.z,m.dir,m.k);const {sit:s,look:h,joy=0,paw=0,sniff=0,breath:b}=m,e=(a,c)=>mix(a,c,s),f=1-h,dip=s*(1-s)*.10;
 const chest=[e(.165,.115),e(.355,.365)+.004*b-dip],rump=[e(-.175,-.125),e(.345,.155)-dip*.5];
 // Tail: a curl that swings around its root, behind the cape.
 const root=[rump[0]-e(.085,.185),rump[1]+e(.075,-.015)],g=m.wag*mix(.62,.50,s)+s*.62,ca=cos(g),sa=sin(g),tail=[[0,0,.050],[-.075,.085,.062],[-.055,.195,.064],[.045,.215,.058],[.075,.135,.045]].map(([x,y,r])=>[root[0]+x*ca-y*sa,root[1]+y*ca+x*sa,r]);
 tube(tail,FUR);tube([tail[4],tail[3],lerp2(tail[2],tail[3]).concat(.040)].map((p,i)=>[p[0],p[1],[.030,.036,.024][i]]),CREAM,{ink:0,shade:0,rim:0});
 // A leg ends in a rubber boot: wide shaft, round toe, sole and a cuff. (x, y) is the ankle, lean tips the shaft back.
 const boot=(x,y,lean,k)=>{const c=tone(BOOT,k);tube([[x-lean,y+.105,.050],[x,y,.045]],c,{shade:.24});disc(x+.024,y-.013,.062,.036,c,{shade:.2});tube([[x-.026,y-.040,.010],[x+.074,y-.040,.010]],tone(SOLE,k),{ink:.5,shade:0,rim:0});tube([[x-lean-.042,y+.112,.015],[x-lean+.042,y+.112,.015]],tone(SOLE,k),{ink:.7,shade:0,rim:0})};
 const leg=(a,x,y,lean,k)=>{tube([[...a,.060],[x-lean,y+.09,.046]],tone(FUR,k));boot(x,y,lean,k)};
 // Far side first.
 leg([chest[0]+.06,.29],chest[0]+e(.075,.090),.052,.004,.66);
 if(s<.98)leg([rump[0]+.055,rump[1]-.02],rump[0]+e(.080,.19),.050,e(-.010,.02),.66);
 // Near side. Sitting, only the toe of the hind boot looks out from under the cape.
 leg([rump[0]+.005,rump[1]-.02],rump[0]+e(-.010,.125),.052,e(-.012,.03),1);
 const px=chest[0]+.005+.150*paw,py=.052+.095*paw;leg([chest[0],.30],px,py,.045*paw,1);
 // The cape: a wide bell from the neck to a wavy hem, over the back and the tops of the legs.
 const sway=.010*b+.012*m.wag*joy,V=(x,y,X,Y)=>[e(x,X),e(y,Y)-dip*.6],H=(x,y,X,Y,i)=>{const p=V(x,y,X,Y);return [p[0]+sway*(i%2?1:.5),p[1]+.004*b*(i%2?1:-1)]};
 const hem=[H(.375,.225,.300,.185,0),H(.290,.178,.225,.140,1),H(.195,.222,.130,.180,0),H(.080,.176,.035,.120,1),H(-.030,.216,-.070,.150,0),H(-.150,.174,-.165,.075,1),H(-.265,.214,-.275,.095,0),H(-.375,.182,-.335,.052,1)];
 form([V(.290,.520,.235,.530),V(.340,.380,.275,.360),...hem,V(-.368,.310,-.328,.185),V(-.300,.445,-.255,.325),V(-.150,.512,-.115,.455),V(.040,.530,-.010,.550),V(.150,.580,.080,.600)],CAPE,{shade:.26,m:4});
 // Folds run from the shoulders to the hem, and a seam follows the hem.
 const top=V(.170,.500,.110,.500);for(const [i,k] of [[2,.42],[4,.40],[6,.44]]){const q=hem[i],r=lerp2(top,q,k),o=lerp2(r,q,.55);wire([r,[o[0]-.012*(3-i)*.5,o[1]+.022*(i>3?1:.3)],[q[0],q[1]+.012]],.008,FOLD,4)}
 wire(hem.map((p,i)=>[p[0]*.965+(i?0:-.004),p[1]+.034]),.005,FOLD,3);
 // Head inside its hood.
 const hx=e(.235,.140)+.05*sniff,hy=e(.625,.665)-.17*sniff+.004*b-dip,neck=[mix(chest[0],hx,.55)-.01,mix(chest[1],hy,.50)];
 const tl=(m.tilt||0)*h-.30*sniff*f,ct=cos(tl),st=sin(tl),K=1.06,q=(u,v)=>[hx+(u*ct-v*st)*K,hy+(v*ct+u*st)*K],Q=(u,v,U,W)=>q(mix(u,U,h),mix(v,W,h));
 // Two soft points on top: the ears are under the cloth.
 form([Q(-.215,-.060,-.205,-.050),Q(-.215,.055,-.200,.060),Q(-.180,.140,-.180,.135),Q(-.135,.262,-.158,.262),Q(-.055,.208,-.066,.196),Q(-.005,.200,0,.186),Q(.035,.205,.066,.196),Q(.078,.246,.158,.262),Q(.118,.155,.180,.135),Q(.140,.085,.200,.060),Q(.100,.0,.205,-.050),Q(.105,-.125,.165,-.150),Q(.040,-.195,.060,-.200),Q(-.080,-.215,-.060,-.200),Q(-.180,-.165,-.165,-.150)],CAPE,{shade:.24});
 wire([Q(-.150,.120,-.150,.120),Q(-.105,.140,-.108,.150),Q(-.060,.175,-.070,.172)],.006*K,FOLD,3);if(h>.4)wire([Q(.080,.170,.070,.172),Q(.100,.150,.108,.150),Q(.120,.130,.150,.120)],.006*K,FOLD,3);
 if(h<.6)wire([q(-.080,.085),q(-.125,.0),q(-.115,-.110)],.007*K,FOLD,4);
 // The opening, with its folded edge, and the face in it.
 const FACE=[[-.020,-.020,-.150,0],[0,.070,-.125,.085],[.045,.118,-.045,.122],[.095,.118,.045,.122],[.140,.060,.125,.085],[.150,0,.150,0],[.125,-.080,.125,-.085],[.070,-.135,.045,-.130],[.020,-.135,-.045,-.130],[-.010,-.085,-.125,-.085]];
 form(FACE.map(([u,v,U,W],i)=>Q(u+(i<3||i>7?-.030:i<4?.004:-.010),v+(i>0&&i<4?.022:i>6?-.018:0),U*1.14,W*1.13)),tone(CAPE,.72),{shade:0,rim:0});form(FACE.map(p=>Q(...p)),FUR,{shade:.22,rim:.5});
 // White cheeks and muzzle.
 form([q(mix(-.006,-.135,h),-.035),q(mix(.040,-.055,h),-.010),q(.085*f,mix(.0,.020,h)),q(mix(.145,.055,h),-.010),q(mix(.150,.135,h),-.035),q(mix(.115,.100,h),-.100),q(.060*f,-.126),q(mix(.020,-.100,h),-.105)],CREAM,{ink:0,shade:.16,rim:0});
 const mx=.140*f;disc(...q(mx,-.045),mix(.082,.068,h)*K,.050*K,CREAM,{ink:h>.7?0:.7,shade:0,rim:0});
 disc(...q(mix(.212,0,h),mix(-.022,-.022,h)),.030*K,.022*K,DARK,{ink:0,shade:0,rim:0});
 // Mouth: a smile, with the tongue out when it is happy.
 if(joy>.3&&h>.5){form([q(-.048,-.062),q(0,-.054),q(.048,-.062),q(.030,-.105),q(0,-.118),q(-.030,-.105)],[122,30,40],{ink:0,shade:0,rim:0});disc(...q(0,-.098-.010*(m.pant||0)),.024*K,.026*K,[255,118,130],{ink:0,shade:0,rim:0})}
 else if(h>.5){wire([q(-.036,-.074),q(-.012,-.082),q(0,-.050),q(.012,-.082),q(.036,-.074)],.007*K,DARK,2)}
 else wire([q(mx+.055,-.066),q(mx+.010,-.084),q(mx-.045,-.066)],.007*K,DARK,2);
 // Eyes and the two pale dots over them.
 const eye=x=>{if(m.blink)wire([q(x-.022,.022),q(x,.014),q(x+.022,.022)],.009*K,DARK,2);else{disc(...q(x,.024),.026*K,.033*K,DARK,wireOf);disc(...q(x-.008*(FIG.dir),.036),.010*K,.012*K,[255,255,255],wireOf)}disc(...q(x*.94,.082),.019*K,.012*K,CREAM,wireOf)};
 if(h>.45)eye(mix(.150,.066,h));eye(mix(.066,-.066,h));
 // One yellow button holds the cape under the chin.
 disc(neck[0]+mix(.050,.012,h),neck[1]-.075,.022,.022,BOOT,{ink:.8,shade:0,rim:0});
 return {collar:P(neck[0]+.02*f+.06,neck[1]-.06),tail:P(tail[2][0],tail[2][1]),paw:P(px+.02,py-.03),head:P(hx,hy)}
}

// THE COOK, side view, always at his counter. One pot of ramen, over and over: he stirs, pulls the noodles up
// to look at them, chops spring onions and throws them in. Everything stays within his reach.
const COOKING=24,JACKET=[255,250,238],APRON=[70,92,214],STEEL=[198,210,228],GREEN=[126,232,84],NOODLE=[255,222,96];
const NEAR=[[0,.215,1.27],[7.4,.215,1.27],[8.3,.165,1.20],[10.2,.145,1.56],[12.6,.145,1.56],[13.8,.165,1.22],[14.8,-.030,1.075],[20.6,-.030,1.075],[21.3,-.02,1.03],[22.2,.205,1.32],[23.2,.205,1.32],[24,.215,1.27]];
const FAR=[[0,.030,1.075],[14,.030,1.075],[14.8,-.105,1.000],[21.2,-.105,1.000],[22,.030,1.075],[24,.030,1.075]];
const POTX=.285;
function cook(w,now){
 stand(w,0,5.6,1,1);FIG.x=w.stove;FIG.mask=w.hatch;FIG.fog=0;FIG.warm=.55;FIG.cool=0;FIG.lit=1;
 const t=mod(now,COOKING),n=keyed(NEAR,t),f=keyed(FAR,t),stir=1-window01(7.2,7.8,23.6,24,t),lift=window01(8.1,8.5,13.4,13.8,t),up=sat((n[1]-1.20)/.36),chop=window01(14.7,15.1,20.2,20.6,t),dash=window01(22.1,22.4,23.0,23.3,t),turn=t*TAU/2;
 n[0]+=stir*.045*cos(turn);n[1]+=stir*.022*sin(turn)+dash*.02*sin(t*TAU*3)+lift*up*.035*sin(t*TAU*.9)*window01(10.2,10.6,12.0,12.6,t);
 const tap=chop*abs(sin(t*TAU*1.25));n[1]+=.065*tap;
 const y=.010*sin(now*TAU/4),lean=.030*lift*up-.0+.018*stir*cos(turn),nod=chop*.34+stir*.20-lift*up*.10+.03*sin(now*TAU/3),T=(u,v)=>[u+lean*sat((v-.95)/.5),v+y*sat((v-.9)/.4)];
 // Far arm, body and apron.
 const S1=T(-.300,1.255),fe=joint(S1,f,.25,.25,-1);tube([[...S1,.062],[...fe,.056],[...f,.040]],tone(JACKET,.72));disc(...f,.042,.040,SKINS[0],{shade:.4});
 form([T(-.375,1.355),T(-.285,1.350),T(-.205,1.270),T(-.175,1.13),[-.185,.95],[-.175,.72],[-.515,.72],[-.500,.95],T(-.495,1.15),T(-.455,1.29)],JACKET,{shade:.30});
 form([T(-.250,1.165),T(-.178,1.150),[-.172,.95],[-.160,.72],[-.44,.72],[-.42,.985],T(-.30,1.02)],APRON,{shade:.26});
 wire([T(-.262,1.16),T(-.300,1.30),T(-.350,1.355)],.012,APRON,2);tube([[-.495,.985,.017],[-.42,.985,.017]],APRON,{shade:0,ink:.6});
 // Head: white towel tied at the back.
 const c=T(-.300,1.515),q=headSide(c[0],c[1],1.02,{skin:SKINS[0],hair:[84,58,58],cut:'cook'},{nod,blink:mod(now,5)<.14});
 form([q(.110,.055),q(.112,.115),q(.055,.185),q(-.055,.195),q(-.135,.130),q(-.155,.060),q(-.02,.075)],JACKET,{shade:.28});wire([q(.112,.075),q(-.02,.098),q(-.150,.080)],.010,[90,120,226],2);
 for(const v of [.0,-.055])tube([[...q(-.150,.075),.020],[...q(-.205,.055+v),.022],[...q(-.235-.01*sin(now*TAU/3),.0+v),.012]],JACKET,{ink:.7});
 if(lift*up>.7||dash>.3)form([q(.118,-.090),q(.085,-.100),q(.060,-.082),q(.080,-.120)],[170,50,48],{ink:0,shade:0,rim:0});
 // What goes into the pot is behind its front wall.
 const rimY=1.105;disc(POTX,rimY,.185,.036,[255,176,70],{shade:0,rim:0});
 if(stir>.02||t>22.2)tube([[n[0],n[1]+.03,.011],[mix(n[0],POTX+.05*cos(turn),.5),1.17,.011],[POTX+.05*cos(turn)*stir,1.06,.013]],[214,150,92],{shade:0,ink:.7});
 else tube([[POTX+.150,1.30,.011],[POTX+.09,1.06,.011]],[214,150,92],{shade:0,ink:.7});
 if(lift>.02){
  const tip=[n[0]+.165,n[1]+.005],low=mix(1.06,1.175,smooth(.80,1,up));
  if(up>.03)for(let i=0;i<7;i++){const x=tip[0]-.075+i*.022,z=.010*sin(now*TAU*.9+i*1.3)*up;tube([[x,tip[1]+.012,.0105],[x+z,mix(tip[1],low,.5),.0105],[x-z*.6,low+(i%3)*.018*up,.0095]],i%2?NOODLE:[255,240,168],{ink:i?0:.5,shade:0,rim:0})}
  for(const d of [0,.030])tube([[n[0]-.05,n[1]+.030+d*.4,.009],[tip[0]+.045,tip[1]-.006+d,.008]],[230,120,70],{shade:0,ink:.6})
 }
 // Pot.
 form([[POTX-.185,rimY],[POTX-.10,rimY-.030],[POTX+.10,rimY-.030],[POTX+.185,rimY],[POTX+.180,.90],[POTX+.150,.80],[POTX-.150,.80],[POTX-.180,.90]],STEEL,{shade:.34,m:4});
 wire([[POTX-.182,rimY-.004],[POTX-.10,rimY-.034],[POTX+.10,rimY-.034],[POTX+.182,rimY-.004]],.012,[244,250,255],3);wire([[POTX-.115,1.03],[POTX-.110,.90]],.016,[255,255,255],1);
 for(const s of [-1,1])tube([[POTX+s*.180,1.030,.014],[POTX+s*.222,1.018,.015],[POTX+s*.180,.985,.014]],[92,98,124],{shade:0});
 // Board, onion and what has been cut.
 const cut=sat((t-15)/5.4),left=t>21.4?0:cut;form([[-.215,.945],[.060,.945],[.060,.905],[-.215,.905]],[222,150,84],{m:2,shade:.2});
 if(t<20.8)for(const d of [0,.018])tube([[-.205,.962+d,.010],[mix(-.010,-.110,cut),.962+d,.011]],d?GREEN:[222,250,200],{shade:0,ink:d?0:.6});
 for(let i=0;i<8;i++)if(left>i/8)disc(.040-.010*(i%4)-.004*i,.957+.014*(i%3),.013,.011,i%2?GREEN:[190,250,130],{ink:.4,shade:0});
 if(chop>.02)form([[n[0]-.005,n[1]-.030],[n[0]+.115,n[1]-.030],[n[0]+.120,n[1]-.100],[n[0]+.005,n[1]-.105]],[232,240,252],{m:2,shade:.2,ink:.8});
 else form([[-.03,.962],[.075,.962],[.075,.986],[-.03,.986]],[232,240,252],{m:2,shade:0,ink:.7});
 // Near arm over everything.
 const S=T(-.345,1.245),el=joint(S,n,.27,.26,-1);tube([[...S,.070],[...el,.062],[...lerp2(el,n,.62),.050]],JACKET,{shade:.24});tube([[...lerp2(el,n,.60),.040],[...n,.036]],SKINS[0],{shade:.2});disc(n[0]+.012,n[1],.045,.042,SKINS[0],{shade:.2});
 const s3=(x,y)=>P(x,y);
 w.steamAt=[[s3(POTX,rimY),1]];w.drops=[];if(dash>.2)w.drops.push({p:s3(n[0]+.05,n[1]-.03),k:dash,y:s3(0,rimY)[1],c:[130,255,110],green:1});if(lift>.5&&up>.85)w.drops.push({p:s3(n[0]+.155,1.17),k:.9,y:s3(0,rimY)[1],c:[210,230,255]});
 FIG.mask=null
}
// Bowls and a jar at the end of the counter. They never move.
function counter(w){
 stand(w,0,5.62,1,1);FIG.x=0;FIG.mask=w.hatch;FIG.fog=0;FIG.warm=.6;FIG.cool=0;
 const pile=(x,n,c)=>{for(let i=0;i<n;i++)form([[x-.085,.945+i*.036],[x+.085,.945+i*.036],[x+.050,.895+i*.036],[x-.050,.895+i*.036]],i===n-1?c:tone(JACKET,.92),{m:3,ink:.8});disc(x,.945+(n-1)*.036,.083,.016,tone(c,.6),{ink:.6,shade:0,rim:0})};
 for(const [x,n,c] of w.piles)pile(x,n,c);
 FIG.mask=null
}
