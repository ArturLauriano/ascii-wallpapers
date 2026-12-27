// THE BRUSH. People and dog are skeletons in metres made of round solids (capsules, balls and robes),
// painted straight into the depth buffer of the engine. Every sample knows its own distance, so parts
// cross each other correctly and a figure can turn to any side.
const INK={w:null,L:null,kind:1,mirror:false,mask:null,amb:[.5,.55,.72],l1:[0,0,1],c1:[0,0,0],l2:[0,0,1],c2:[0,0,0],rim:[70,96,150],fog:0,veil:null};
const near=z=>INK.mirror?(200-z)*.004:200-z;
const see3=p=>{const s=FOCAL/p[2],L=INK.L;return [L.vx+p[0]*s,INK.mirror?L.hy+(EYE+p[1])*s:L.hy+(EYE-p[1])*s,s]};
const unit3=(x,y,z)=>{const l=1/Math.hypot(x,y,z);return [x*l,y*l,z*l]};
// Light on a figure at X, z: warm from the shop on the left, neon from the right, blue night around, mist far away.
function lightAt(X,z,boost=1){
 const L=INK.L,shop=exp(-(((z-7)/3.6)**2))*sat(1.25-(X+L.left)/(L.left*2.1)),neon=exp(-(((z-9.5)/4.5)**2))*sat(1.1-(L.right-X)/(L.right*1.9));
 const m=INK.mirror?.42:1;
 INK.l1=unit3(-.82,.34,.46);INK.c1=[(.42+.75*shop)*m*boost,(.36+.44*shop)*m*boost,(.34+.16*shop)*m*boost];
 INK.l2=unit3(.80,.36,.40);INK.c2=[(.24+.40*neon)*m*boost,(.36+.26*neon)*m*boost,(.52+.50*neon)*m*boost];
 INK.amb=[.40*m*boost,.45*m*boost,.58*m*boost];INK.rim=[58*m,84*m,132*m];INK.fog=1-exp(-max(0,z-9)/26);INK.kind=INK.mirror?3:1
}
const FOG=[46,70,112];
function dot3(k,nx,ny,N,c){
 const a=max(0,nx*INK.l1[0]+ny*INK.l1[1]+N*INK.l1[2]),b=max(0,nx*INK.l2[0]+ny*INK.l2[1]+N*INK.l2[2]),e=(1-N)*(1-N)*(.45+.55*max(0,ny+.3)),f=INK.fog,g=c[3]||0,s=g?210*g*(pow(a,16)+pow(b,16)):0,A=INK.amb,P=INK.c1,Q=INK.c2,R=INK.rim;
 const r=c[0]*(A[0]+P[0]*a+Q[0]*b)+R[0]*e+s,h=c[1]*(A[1]+P[1]*a+Q[1]*b)+R[1]*e+s*.95,l=c[2]*(A[2]+P[2]*a+Q[2]*b)+R[2]*e+s*.9;
 INK.w.rgb[k]=INK.kind<<24|max(1,clamp8(r+(FOG[0]-r)*f))<<16|clamp8(h+(FOG[1]-h)*f)<<8|clamp8(l+(FOG[2]-l)*f)
}
// Capsule between two points, with a radius at each end.
function cap(p,q,ra,rb,c){
 const {width:w,height:h,W,depth}=INK.w,mx=w/W,my=h/H,a=see3(p),b=see3(q),mask=INK.mask;
 const Ra=max(ra*a[2],2),Rb=max(rb*b[2],2),r=max(Ra,Rb),dx=b[0]-a[0],dy=b[1]-a[1],l2=dx*dx+dy*dy||1e-6,flip=INK.mirror?1:-1;
 const i0=max(0,Math.ceil((min(a[0],b[0])-r)*mx-.5)),i1=min(w-1,floor((max(a[0],b[0])+r)*mx-.5)),j0=max(0,Math.ceil((min(a[1],b[1])-r)*my-.5)),j1=min(h-1,floor((max(a[1],b[1])+r)*my-.5));
 for(let j=j0;j<=j1;j++){
  const y=(j+.5)/my;
  for(let i=i0,k=j*w+i0;i<=i1;i++,k++){
   const x=(i+.5)/mx,t=sat(((x-a[0])*dx+(y-a[1])*dy)/l2),R=Ra+(Rb-Ra)*t,X=x-a[0]-dx*t,Y=y-a[1]-dy*t,d=X*X+Y*Y;
   if(d>R*R||mask&&!mask[k])continue;
   const N=sqrt(1-d/(R*R)),D=near(p[2]+(q[2]-p[2])*t-(ra+(rb-ra)*t)*N);if(D<=depth[k])continue;
   depth[k]=D;dot3(k,X/R,flip*Y/R,N,c)
  }
 }
}
// Upright ellipsoid: half width, half height, half depth, turned by yaw. c may be a function (u, v, N).
function orb(p,rs,ry,rf,yaw,c){
 const {width:w,height:h,W,depth}=INK.w,mx=w/W,my=h/H,a=see3(p),mask=INK.mask,co=cos(yaw),si=sin(yaw),hw=Math.hypot(rs*co,rf*si),dr=Math.hypot(rs*si,rf*co),A=max(2,hw*a[2]),B=max(2,ry*a[2]),flip=INK.mirror?1:-1,fn=typeof c==='function';
 const i0=max(0,Math.ceil((a[0]-A)*mx-.5)),i1=min(w-1,floor((a[0]+A)*mx-.5)),j0=max(0,Math.ceil((a[1]-B)*my-.5)),j1=min(h-1,floor((a[1]+B)*my-.5));
 for(let j=j0;j<=j1;j++){
  const v=((j+.5)/my-a[1])/B;
  for(let i=i0,k=j*w+i0;i<=i1;i++,k++){
   const u=((i+.5)/mx-a[0])/A,d=u*u+v*v;if(d>1||mask&&!mask[k])continue;
   const N=sqrt(1-d),D=near(p[2]-dr*N);if(D<=depth[k])continue;depth[k]=D;dot3(k,u,flip*v,N,fn?c(u,flip*v,N):c)
  }
 }
}
// Cloth around a vertical body: rings [centre, half width, half depth] from top to bottom. c may be a function (u, t).
function robe(rings,yaw,c){
 const {width:w,height:h,W,depth}=INK.w,mx=w/W,my=h/H,mask=INK.mask,co=cos(yaw),si=sin(yaw),fn=typeof c==='function',n=rings.length;
 const R=rings.map(([p,s,f])=>{const a=see3(p);return [a[0],a[1],Math.hypot(s*co,f*si)*a[2],Math.hypot(s*si,f*co),p[2]]});
 for(let q=0;q<n-1;q++){
  let a=R[q],b=R[q+1];const dir=a[1]<b[1];if(!dir)[a,b]=[b,a];
  for(let j=max(0,Math.ceil(a[1]*my-.5)),e=min(h-1,Math.ceil(b[1]*my-.5)-1);j<=e;j++){
   const t=((j+.5)/my-a[1])/(b[1]-a[1]),x=mix(a[0],b[0],t),A=max(2,mix(a[2],b[2],t)),dr=mix(a[3],b[3],t),z=mix(a[4],b[4],t),T=(q+(dir?t:1-t))/(n-1),i0=max(0,Math.ceil((x-A)*mx-.5)),i1=min(w-1,floor((x+A)*mx-.5));
   for(let i=i0,k=j*w+i0;i<=i1;i++,k++){
    const u=((i+.5)/mx-x)/A;if(u*u>1||mask&&!mask[k])continue;const N=sqrt(1-u*u),D=near(z-dr*N);if(D<=depth[k])continue;
    depth[k]=D;dot3(k,u*.96,.22,N*.96,fn?c(u,T,N):c)
   }
  }
 }
}
// Flat outline in pixels at distance z. c may be a function (x, y).
function sheet(pts,z,c,nx=0,ny=.2){
 const {width:w,height:h,W,depth}=INK.w,mx=w/W,my=h/H,mask=INK.mask,n=pts.length,X=sheet.x,D=near(z),fn=typeof c==='function',N=sqrt(max(0,1-nx*nx-ny*ny));let y0=1e9,y1=-1e9;
 for(const p of pts){y0=min(y0,p[1]);y1=max(y1,p[1])}
 for(let j=max(0,Math.ceil(y0*my-.5)),e=min(h-1,floor(y1*my-.5));j<=e;j++){
  const y=(j+.5)/my;let m=0;
  for(let a=0,b=n-1;a<n;b=a++){const p=pts[a],q=pts[b];if(p[1]>y!==q[1]>y)X[m++]=p[0]+(q[0]-p[0])*(y-p[1])/(q[1]-p[1])}
  X.subarray(0,m).sort();
  for(let a=0;a+1<m;a+=2)for(let i=max(0,Math.ceil(X[a]*mx-.5)),k=j*w+i,f=min(w-1,floor(X[a+1]*mx-.5));i<=f;i++,k++){if(D<=depth[k]||mask&&!mask[k])continue;depth[k]=D;dot3(k,nx,ny,N,fn?c((i+.5)/mx,y):c)}
 }
}
sheet.x=new Float32Array(64);
// Umbrella. p: middle of the rim. We look from below, so the near rim hides the top of the head and the
// far half shows its inside. open: 0 closed, 1 open. A clear one is only ribs, rim and a veil of light.
function umbrella(p,R,o){
 const {width:w,height:h,W,depth}=INK.w,mx=w/W,my=h/H,mask=INK.mask,[x0,y0,s]=see3(p),open=o.open??1,tip=o.tip||0,ca=cos(tip),sa=sin(tip),m=INK.mirror?-1:1;
 const A=R*s*open,hh=R*(.62+.5*(1-open))*s,k=(INK.mirror?p[1]+EYE:p[1]-EYE)/p[2],e=max(.02,abs(k)+(o.pitch||0))*A,n=8,spin=o.spin||0,B=hh+e;
 if(A<2)return;
 const i0=max(0,Math.ceil((x0-A-hh*abs(sa))*mx-.5)),i1=min(w-1,floor((x0+A+hh*abs(sa))*mx-.5)),j0=max(0,Math.ceil((y0-B-A*abs(sa))*my-.5)),j1=min(h-1,floor((y0+B+A*abs(sa))*my-.5)),line=max(.055,3.2/A),veil=INK.veil,cols=w>>1;
 for(let j=j0;j<=j1;j++)for(let i=i0,k=j*w+i0;i<=i1;i++,k++){
  const X=(i+.5)/mx-x0,Y=((j+.5)/my-y0)*m,u=(X*ca+Y*sa)/A,v=Y*ca-X*sa;if(u*u>=1||mask&&!mask[k])continue;
  const c=sqrt(1-u*u),wave=abs(sin(n*(Math.acos(u)+spin)/2)),rim=-e*c-.045*A*wave*c,top=-hh*c;
  if(v<top||v>e*c)continue;
  if(v<rim||rim<top){
   const t=sat((rim-v)/(rim-top+1e-3)),g=sqrt(max(0,1-t*t*(1-u*u))),f=Math.acos(max(-1,min(1,u/g))),rib=abs(sin(n*(f+spin)/2)),D=near(p[2]-R*open*.8*c*(1-t*.6));
   const edge=t<.10,bone=rib<line*(1.2+2.2*(1-g)+.8*(1-sin(f)));
   if(o.clear){
    if(D>depth[k]&&!INK.mirror)veil[(j>>1)*cols+(i>>1)]+=.25*(.55+.45*t);
    if(!edge&&!bone&&!(t>.96)||D<=depth[k])continue;depth[k]=D;dot3(k,u*.5,.6,.6,o.color)
   }else{
    if(D<=depth[k])continue;depth[k]=D;const q=edge?1.35:bone?.62:.92+.16*rib;dot3(k,u*.8,.25+.6*t,sqrt(max(.05,1-u*u*.64-(.25+.6*t)**2)),[o.color[0]*q,o.color[1]*q,o.color[2]*q,.12])
   }
  }else{
   const D=near(p[2]+R*open*.75*c),f=Math.acos(u),rib=abs(sin(n*(f+spin)/2));if(D<=depth[k])continue;
   if(o.clear){if(v<e*c-max(3,.05*A)&&rib>line*1.2)continue;depth[k]=D;dot3(k,0,.2,.6,o.color.map(q=>q*.6));continue}
   depth[k]=D;const q=(rib<line*1.6?.95:.50)*(.8+.35*(v+e*c)/(2*e*c+1));dot3(k,0,.1,.9,[o.color[0]*q,o.color[1]*q*.8,o.color[2]*q*.9])
  }
 }
}
// A body frame: s to its right, y up, f forward. yaw 0 looks away from us, PI looks at us, PI/2 to the right.
function body(X,z,yaw,k=1,y0=0){const c=cos(yaw)*k,s=sin(yaw)*k,b=(S,y,f)=>[X+c*S+s*f,y0+y*k,z-s*S+c*f];b.yaw=yaw;b.k=k;return b}
const between=(a,b,t=.5)=>[mix(a[0],b[0],t),mix(a[1],b[1],t),mix(a[2],b[2],t)];
// Middle joint of a limb; it bends towards the hint direction.
function bend3(a,b,la,lb,hint){
 const d=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],l=Math.hypot(...d)+1e-5,m=max(abs(la-lb)+.005,min(l,(la+lb)*.999)),q=(la*la-lb*lb+m*m)/(2*m),r=sqrt(max(0,la*la-q*q)),u=d.map(v=>v/l),e=hint[0]*u[0]+hint[1]*u[1]+hint[2]*u[2],h=hint.map((v,i)=>v-e*u[i]),n=Math.hypot(...h)+1e-5;
 return a.map((v,i)=>v+u[i]*q+h[i]/n*r)
}
// Foot of a slow walk: planted while the body passes over it, then lifted ahead. dist in metres.
function stepAt(dist,off,span,lift){
 const p=mod(dist/span+off,1);if(p<.60)return [span*(.30-p),0,0];
 const q=(p-.60)/.40,e=q*q*(3-2*q);return [span*(-.30+.60*e),lift*sin(PI*q),sin(PI*q)]
}

// PEOPLE. o: looks. m: where, heading, distance walked, how much of a walk (0 standing, 1 walking), umbrella.
const SKINS=[[250,196,158],[232,172,130],[206,140,100]];
function person(o,m){
 const {go=1,sway=0,lookYaw=0,nod=0}=m,k=o.size||1,b=body(m.X,m.z,m.yaw,k),S=SKINS[o.skin||0],K=o.hair,span=o.span||.62,fw=m.yaw;
 const f1=stepAt(m.dist,0,span,.055),f2=stepAt(m.dist,.5,span,.055),bob=.012*go*cos(m.dist/span*TAU*2),F=[f1,f2].map(f=>f.map((v,i)=>v*(i===0?go:go)));
 const hip=.86+bob,sh=1.38+bob,lean=.025*go,late=.02*go*sin(m.dist/span*TAU-.7)+sway*.4,side=.014*go*sin(m.dist/span*TAU)+sway*.5,away=[sin(fw),0,cos(fw)];
 // Legs and shoes.
 [-1,1].forEach((s,i)=>{
  const [ff,fy,up]=F[i],h=b(s*.075+side,hip-.04,0),a=b(s*(.078+.03*(1-go)*(m.idle||0)),.085+fy,ff),n=bend3(h,a,.40*k,.42*k,away);
  cap(h,n,.080*k,.062*k,o.legs);cap(n,a,.058*k,(o.boots?.052:.043)*k,o.skirt?(o.boots||S):o.legs);
  if(o.boots)cap(between(n,a,.45),a,.060*k,.054*k,o.boots);
  cap(b(s*.080,.045+fy-.02*up,ff-.03),b(s*.088,.034+fy,ff+.105),.046*k,.040*k,o.shoes)
 });
 const mid=[b(side,hip,.0),b(side*.6,1.10+bob,lean*.6)],top=b(0,sh,lean);
 if(o.coat==='long'){
  // Trench coat: belt, back seam and a hem that swings a little late.
  const open=.022*go*abs(sin(m.dist/span*TAU));
  robe([[b(0,sh+.055,lean),.075,.070],[b(0,sh+.02,lean),.170,.100],[b(0,sh-.10,lean),.200,.125],[b(side*.5,1.06+bob,lean*.6),.155,.115],[b(side,.99+bob,0),.158,.118],[b(side+late*.4,.76+bob,-.01),.205,.160],[b(side+late,.44+bob,-.02),.255+open,.200+open*2]],fw,
   (u,t)=>{const belt=t>.50&&t<.60;const q=belt?.62:abs(u-.02)<.05&&t>.6?.60:abs(abs(u)-.55)<.05&&t>.66?.76:1;return [o.cloth[0]*q,o.cloth[1]*q,o.cloth[2]*q]})
 }else if(o.coat==='dress'){
  robe([[b(0,sh+.055,lean),.075,.070],[b(0,sh+.02,lean),.165,.095],[b(0,sh-.10,lean),.190,.115],[b(side*.5,1.02+bob,lean*.6),.150,.110],[b(side,.84+bob,0),.185,.140]],fw,(u,t)=>{const front=cos(fw)<0&&abs(u)<.26;return front?o.shirt:o.cloth});
  robe([[b(side,.88+bob,0),.165,.12],[b(side+late,.42+bob,-.01),.235,.19]],fw,(u)=>{const q=.86+.22*sin(u*9);return o.skirt.map(v=>v*q)})
 }else{
  robe([[b(0,sh+.055,lean),.075,.070],[b(0,sh+.02,lean),.180,.100],[b(0,sh-.10,lean),.212,.125],[b(side*.5,1.04+bob,lean*.6),.172,.118],[b(side,.74+bob,0),.190,.130]],fw,(u,t)=>{
   if(cos(fw)<-.2){const c=u+.10*sin(fw);if(abs(c)<.07&&t<.62)return o.tie||o.cloth;if(abs(c)<.26*(1-t*1.35)&&t<.62)return o.shirt||o.cloth}
   return o.cloth})
 }
 // Head: hair is a second solid moved backwards, so the face appears by itself when the person turns.
 const hy=sh+.235+.006*go*cos(m.dist/span*TAU*2)-.02*nod,hyaw=fw+lookYaw,hc=b(0,hy,lean+.012+.05*nod),q=body(hc[0],hc[2],hyaw,k*1.10,hc[1]);
 cap(b(0,sh+.02,lean),between(b(0,sh+.05,lean),hc,.55),.055*k,.050*k,S.map(v=>v*.8));
 orb(q(0,0,.006),.086*k,.118*k,.098*k,hyaw,S);
 orb(q(0,.030,-.026),.100*k,.112*k,.100*k,hyaw,K);cap(q(-.045,.092,.050),q(.045,.092,.050),.032*k,.032*k,K);
 if(o.cut==='bun'){orb(q(0,.128,-.075),.062*k,.056*k,.060*k,hyaw,K);cap(q(.05,.0,-.02),q(.070,-.09,.0),.018*k,.007*k,K)}
 if(o.cut==='long'){cap(q(0,.02,-.05),q(0,-.17,-.07),.092*k,.080*k,K);for(const s of [-1,1])cap(q(s*.078,.05,.01),q(s*.080,-.17,.0),.032*k,.024*k,K)}
 if(o.cut==='tail'){cap(q(0,.05,-.10),q(.01+late*2,-.14,-.13),.034*k,.018*k,K)}
 if(o.cut==='hat'){cap(q(0,.06,0),q(0,.12,0),.108*k,.080*k,o.felt);for(let i=0;i<8;i++){const g=i*TAU/8;cap(q(cos(g)*.10,.055,sin(g)*.10),q(cos(g+.8)*.10,.055,sin(g+.8)*.10),.030*k,.030*k,o.felt)}}
 if(m.z<13&&!INK.mirror){for(const s of [-1,1]){orb(q(s*.036,-.004,.090),.013*k,.016*k,.012*k,hyaw,[34,22,26]);cap(q(s*.022,.030,.092),q(s*.052,.030,.082),.006*k,.006*k,K)}orb(q(0,-.030,.104),.013*k,.018*k,.016*k,hyaw,S.map(v=>min(255,v*1.1)));cap(q(-.018,-.062,.088),q(.018,-.062,.088),.006*k,.006*k,[176,76,70])}
 const um=m.open??1,held=o.hand||-1,U=o.umbrella;
 // Arm that holds the umbrella: the hand is in front of the chest. Folded, it hangs at the side.
 const grip=U?between(b(held*.215,.80+bob,.06),b(held*.105,1.18+bob,.215),smooth(0,.6,um)):b(held*.23,.80+bob,.10*go*sin(m.dist/span*TAU));
 const a1=b(held*.190,sh-.035,lean),e1=bend3(a1,grip,.27*k,.25*k,[0,-1,0]);
 cap(a1,e1,.058*k,.048*k,o.cloth);cap(e1,grip,.047*k,.037*k,o.cloth);orb(grip,.036*k,.038*k,.036*k,fw,S);
 // The other arm swings, or goes to m.hand (leash).
 const free=-held,swing=.13*go*sin(m.dist/span*TAU+(free>0?PI:0)),h2=m.hand||b(free*(o.bag==='case'?.235:.225),.775+bob,.03+swing),a2=b(free*.190,sh-.035,lean),e2=bend3(a2,h2,.28*k,.27*k,[-away[0],-.25,-away[2]]);
 cap(a2,e2,.058*k,.048*k,o.cloth);cap(e2,h2,.047*k,.037*k,o.cloth);orb(h2,.036*k,.040*k,.036*k,fw,S);
 if(o.bag==='case'){const P=(y,f)=>b(free*.235,.775+bob+y,.03+swing+f);cap(P(-.10,-.13),P(-.10,.13),.050*k,.050*k,[96,60,40]);cap(P(-.24,-.13),P(-.24,.13),.050*k,.050*k,[96,60,40]);cap(P(-.17,-.13),P(-.17,.13),.052*k,.052*k,[116,72,46])}
 if(o.bag==='tote'){const s=held;cap(b(s*.14,sh+.03,lean),b(s*.262,.93+bob,-.02),.016*k,.016*k,o.leather);robe([[b(s*.262,.99+bob,-.02),.040,.095],[b(s*.270,.90+bob,-.02),.060,.130],[b(s*.272,.74+bob+late*.3,-.02),.072,.145],[b(s*.270,.68+bob,-.02),.045,.110]],fw,o.leather)}
 if(o.bag==='pack')robe([[b(0,sh-.02,-.15),.10,.05],[b(0,sh-.10,-.17),.14,.085],[b(0,1.04+bob,-.17),.14,.085],[b(0,.98+bob,-.15),.11,.05]],fw,o.leather);
 if(U){
  // Shaft, canopy and tip.
  const over=b(held*.050+sway*.6,o.high||1.80,.045),shut=between(grip,b(held*.26,.12,.10),.98);
  if(um>.04){const c=over;cap(grip,[c[0],c[1]+.16*k,c[2]],.010*k,.008*k,[190,196,210]);umbrella(c,(o.wide||.50)*k,{...U,open:.10+.90*um,tip:(m.tip||0)+.04*sin(m.dist/span*TAU)*go,spin:m.spin||0,pitch:m.pitch||0});const t=[c[0],c[1]+(o.wide||.5)*k*(.62+.45*(1-um)),c[2]];cap(t,[t[0],t[1]+.05*k,t[2]],.010*k,.008*k,U.color)}
  else cap(grip,shut,.030*k,.012*k,U.clear?[170,190,216]:U.color)
 }
 return {grip,h2,head:hc}
}

// THE DOG, a shiba in a yellow raincoat. m: X, z, yaw, dist, go, sit (0..1), look (yaw of the head in the
// world), tilt, wag (angle of the tail), perk, pant.
const FUR=[240,150,74],CREAM=[255,232,200],COAT=[255,204,38,.25],DARK=[40,26,26];
function shiba(m){
 const k=1.34,b=body(m.X,m.z,m.yaw,k),{go,sit}=m,span=.40,ease=(a,c)=>mix(a,c,sit),bob=.008*go*sin(m.dist/span*TAU*2),yaw=m.yaw;
 const chest=b(0,ease(.305,.345)+bob,ease(.150,.085)),rump=b(0,ease(.300,.125)+bob*.6,ease(-.165,-.115)),mid=between(chest,rump,.55);
 // Legs move in diagonal pairs and stay planted while the body passes.
 for(const s of [-1,1]){
  const fr=stepAt(m.dist,s>0?0:.5,span,.055),hr=stepAt(m.dist,s>0?.5:0,span,.050),paw=m.paw&&s>0?m.paw:0;
  const top=b(s*.062,ease(.25,.27),ease(.150,.100)),toe=b(s*ease(.062,.055),.030+fr[1]*go+.10*paw,ease(.155+fr[0]*go,.135)+.07*paw),kn=bend3(top,toe,.125*k,.125*k,[-sin(yaw),0,-cos(yaw)]);
  cap(top,kn,.046*k,.036*k,FUR);cap(kn,toe,.034*k,.030*k,CREAM);cap(toe,b(s*ease(.062,.055),.024+fr[1]*go+.10*paw,ease(.155+fr[0]*go,.135)+.030+.07*paw),.032*k,.029*k,CREAM);
  const ht=b(s*.060,ease(.27,.13),ease(-.170,-.085)),hh=b(s*ease(.062,.115),.028+hr[1]*go,ease(-.185+hr[0]*go,.040)),hk=bend3(ht,hh,.135*k,.13*k,[sin(yaw)*(1-sit*.4),sit*.8,cos(yaw)*(1-sit*.4)]);
  cap(ht,hk,.062*k,.042*k,FUR);cap(hk,hh,.038*k,.030*k,sit>.5?FUR:CREAM);cap(hh,b(s*ease(.062,.125),.024+hr[1]*go,ease(-.185+hr[0]*go,.040)+.035),.032*k,.029*k,CREAM)
 }
 // Body: fur at both ends, raincoat over the back.
 cap(rump,b(0,ease(.300,.115),ease(-.200,-.150)),.092*k,.088*k,FUR);cap(b(0,ease(.27,.09),ease(-.215,-.185)),b(0,ease(.23,.07),ease(-.205,-.17)),.062*k,.055*k,CREAM);
 cap(chest,mid,.118*k,.112*k,COAT);cap(mid,between(mid,rump,.62),.114*k,.112*k,COAT);cap(b(0,ease(.27,.30),ease(.165,.125)),b(0,ease(.235,.20),ease(.02,.01)),.108*k,.108*k,COAT);
 for(const s of [-1,1])cap(b(s*.062,ease(.25,.27),ease(.150,.100)),b(s*.062,ease(.19,.20),ease(.150,.115)),.052*k,.050*k,COAT);
 // Neck, hood and head.
 const hx=ease(.275,.160),hy=ease(.500,.560)+bob*1.2-.10*(m.sniff||0),hc=b(0,hy,hx+.05*(m.sniff||0)),neck=b(0,ease(.40,.44),ease(.205,.115));
 cap(chest,neck,.092*k,.080*k,COAT);cap(neck,hc,.078*k,.074*k,FUR);cap(b(-.05,ease(.415,.455),ease(.150,.060)),b(.05,ease(.415,.455),ease(.150,.060)),.058*k,.058*k,[255,186,24]);
 const Y=m.look,ct=cos(m.tilt||0),st=sin(m.tilt||0),dn=(m.sniff||0)*.6-(m.up||0),h0=body(hc[0],hc[2],Y,k*1.30,hc[1]),q=(s,y,f)=>{const a=s*ct+y*st,e=y*ct-s*st;return h0(a,e*cos(dn)-f*sin(dn),f*cos(dn)+e*sin(dn))},j=k*1.30;
 orb(q(0,0,0),.092*j,.084*j,.090*j,Y,FUR);
 for(const s of [-1,1]){
  orb(q(s*.050,-.026,.040),.044*j,.040*j,.046*j,Y,CREAM);
  const base=q(s*.054,.060,-.008),tip=q(s*(.074+.012*(1-(m.perk||0))),.142+.010*(m.perk||0),-.004);cap(base,tip,.036*j,.008*j,FUR);cap(q(s*.054,.066,.022),q(s*.070,.118,.012),.018*j,.006*j,[255,176,150]);
  orb(q(s*.036,.012,.076),.021*j,.023*j,.016*j,Y,DARK);orb(q(s*.032,.042,.070),.013*j,.009*j,.010*j,Y,CREAM);
  if(!INK.mirror){const e=q(s*.036-.006,.022,.096);if(cos(Y)<-.2)INK.w.marks.push([...see3(e),near(e[2]-.03),s])}
 }
 cap(q(0,-.030,.070),q(0,-.034,.112),.040*j,.032*j,CREAM);orb(q(0,-.014,.142),.023*j,.017*j,.015*j,Y,DARK);
 cap(q(-.024,-.052,.120),q(0,-.058,.128),.006*j,.006*j,DARK);cap(q(.024,-.052,.120),q(0,-.058,.128),.006*j,.006*j,DARK);
 if(m.pant)cap(q(0,-.062,.118),q(0,-.080-.012*m.pant,.124),.015*j,.014*j,[255,112,124]);
 // Tail: a thick curl over the back that swings from its root.
 const root=b(0,ease(.375,.175),ease(-.225,-.185)),g=m.wag||0,T=[[0,0],[.040,-.075],[.125,-.090],[.175,-.030],[.150,.030],[.105,.028]],pt=([y,f])=>{const r=g*(.35+y*5.2),Y=y*cos(r*.8),S=y*sin(r)+f*sin(g)*-.55;return b(S,ease(.375,.175)+Y+.01,ease(-.225,-.185)+f*(1-.25*abs(g)))};
 let last=pt(T[0]);for(let i=1;i<=15;i++){const u=i/15,v=spline(T,u),n=pt(v);cap(last,n,mix(.044,.050,sin(PI*u))*k,mix(.044,.050,sin(PI*u))*k,u>.45?CREAM:FUR);last=n}
 return {collar:b(0,ease(.43,.47),ease(.20,.11)),tail:last,head:hc,paw:b(.062,.02,ease(.17,.14))}
}
