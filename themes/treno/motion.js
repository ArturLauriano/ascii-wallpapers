// A travelling film of 120 s. The sleigh stays on screen and the world flies past under it in layers:
// what is far away moves slowly, what is near moves fast. Every layer moves in whole letters, so the
// letters travel with the houses instead of boiling in place.
// By itself the elf drops a present every EVERY seconds. A click stops the sleigh over a house, and
// Santa goes down its chimney.
const EVERY=8,FIRST=3,BRAKE=1.6,STAY=4.75,START=1.5;
// Distance in units of SPEED while slowing down for T seconds.
const easing=(x,T)=>x/2+sin(PI*x/T)*T/TAU;
// A visit: t0 the click, run the seconds at full speed before braking. ahead(q, u): distance in u seconds.
function ahead(q,u){
 const b=u-q.run,g=b-BRAKE-STAY;if(b<0)return u*SPEED;
 return SPEED*(q.run+(b<BRAKE?easing(b,BRAKE):BRAKE/2+(g<0?0:g<START?g-easing(g,START):g-START/2)))
}
function pace(q,u){const b=u-q.run,g=b-BRAKE-STAY;return b<0||g>=START?1:b<BRAKE?(1+cos(PI*b/BRAKE))/2:g<0?0:(1-cos(PI*g/START))/2}
// Distance covered by the houses since the beginning, and speed from 0 to 1.
function travelled(w,time){let d=time*SPEED;for(const q of w.visits){const u=time-q.t0;if(u>0)d-=u*SPEED-ahead(q,u)}return d-w.lost}
const pacing=(w,time)=>{let v=1;for(const q of w.visits){const u=time-q.t0;if(u>=0)v=min(v,pace(q,u))}return v};

// THE WORLD. x in pixels of its own layer; the last number says which chimneys smoke.
const VILLAGE=[[0,620,1],[2,1640,1],[4,2690,0],[1,3710,1],[0,4780,1],[3,5810,0],[2,6830,1],[4,7810,1],[1,8860,1],[0,9880,0],[3,10900,1],[2,11960,1],[4,12980,1],[1,13970,0]];
const STREET_THINGS=[['fence',1100],['lamp',1290],['bush',2130],['candy',2300],['lamp',3140],['fence',3290],['lamp',4210],['bush',4330],['fence',5270],['candy',5400],['lamp',6290],['bush',6420],['fence',7290],['lamp',7420],['candy',8290],['bush',8400],['lamp',9330],['fence',9470],['lamp',10370],['candy',10480],['fence',11410],['lamp',11540],['bush',12420],['lamp',12540],['fence',13440],['candy',13560]];
const NEAR_THINGS=[['fir',830,1026],['manA',1500,1042],['manB',3900,1042],['fir',5600,1026],['manC',7700,1044],['fir',9500,1026],['manA',10600,1042],['manB',13300,1044],['fir',14400,1026],['manC',16900,1042],['fir',18500,1026]];
// Children, always in the near layer.
const ANGELS=[4700,15800],FIGHTS=[2600,12100],WAVES=[6700,8500,17900];
const WARM=[255,206,96],BULBS=[[255,214,110],[255,72,64],[96,226,120],[110,176,255]];
const hash=(i,k=0)=>{const v=sin(i*127.1+k*311.7+7.3)*43758.5453;return v-floor(v)};

function blankStrip(len,w){const cols=Math.round(len/w.cw);return {cols,rows:w.rows,px:new Float32Array(cols*w.rows*4)}}
// Lays a sprite on a strip, averaging the area under each letter. The strip closes on itself.
function lay(w,s,name,x,y,k=1){
 const [p,sx,sy,W1,H1,ax,ay,q]=SHEET[name],src=w.sheet[p],N=w.W/TYPE.mapX,{cw,ch}=w,X0=x-ax*k,Y0=y-ay*k,X1=X0+W1/q*k,Y1=Y0+H1/q*k;
 for(let j=max(0,floor(Y0/ch));j<=min(s.rows-1,floor(Y1/ch));j++)for(let i=floor(X0/cw);i<=floor(X1/cw);i++){
  let r=0,g=0,b=0,a=0;
  for(let v=0;v<4;v++)for(let u=0;u<4;u++){
   const lx=((i+(u+.5)/4)*cw-X0)/k*q,ly=((j+(v+.5)/4)*ch-Y0)/k*q;if(lx<0||ly<0||lx>=W1||ly>=H1)continue;
   const o=(floor((sy+ly)/TYPE.mapY)*N+floor((sx+lx)/TYPE.mapX))*4,e=src[o+3]/255;r+=src[o]*e;g+=src[o+1]*e;b+=src[o+2]*e;a+=e
  }
  if(!a)continue;const o=(j*s.cols+mod(i,s.cols))*4,e=1-a/16,P=s.px;P[o]=P[o]*e+r/16;P[o+1]=P[o+1]*e+g/16;P[o+2]=P[o+2]*e+b/16;P[o+3]=P[o+3]*e+a/16
 }
}
// Snow on the ground: a wavy edge with a bright crest, drifts and a few sparkles.
function snowfield(w,s,top,amp,crest,body,low,key){
 const T=TAU/s.cols,r=rng(key);for(let i=0;i<9;i++)r();
 for(let i=0;i<s.cols;i++){
  const edge=top+amp*(sin(i*T*floor(s.cols/170)+key)*.6+sin(i*T*floor(s.cols/61)+2)*.4);
  for(let j=max(0,floor(edge/w.ch));j<s.rows;j++){
   const y=(j+.5)*w.ch,d=y-edge;if(d<0)continue;
   const u=sat(d/(H-top)),drift=sin(i*T*floor(s.cols/47)+y*.055+key)+.7*sin(i*T*floor(s.cols/23)-y*.09),k=.80+.10*drift+.07*(r()-.5),c=blend3(d<w.ch*1.5?crest:body,low,u),o=(j*s.cols+i)*4,shine=r()<.012?1.6:1;
   for(let e=0;e<3;e++)s.px[o+e]=min(255,c[e]*k*shine);s.px[o+3]=1
  }
 }
}
function build(w){
 w.sheet=w.planes;const n=w.planes[0].length;w.planes=[0,1,2].map(()=>new Uint8Array(n));w.banked=false;
 const S={},{L,W,cw,ch,cols:C,rows:R}=w;for(const l of LAYERS)S[l.name]=blankStrip(l.len,w);
 lay(w,S.clouds,'cloudA',620,150);lay(w,S.clouds,'cloudB',1980,84,.9);lay(w,S.clouds,'cloudA',3180,196,.8);
 lay(w,S.hills,'hills',0,664);lay(w,S.wood,'woodA',0,768);lay(w,S.wood,'woodB',1920,768);
 const r=rng(99);for(let i=0;i<9;i++)r();const len=S.pines.cols*cw;
 for(let i=0,x=0;x<len-120;i++){lay(w,S.pines,['pineA','pineB','pineC'][floor(r()*3)],x,STREET-10+r()*12,.88+.2*r());x+=150+230*r()}
 snowfield(w,S.street,902,7,[176,200,250],[78,106,174],[36,56,112],3);
 for(const [n,x] of STREET_THINGS)lay(w,S.street,n,x,STREET+4);
 for(const [n,x] of VILLAGE)lay(w,S.street,'house'+n,x,STREET,BIG);
 snowfield(w,S.near,SNOW,9,[250,252,255],[118,148,212],[48,72,138],8);
 for(const [n,x,y] of NEAR_THINGS)lay(w,S.near,n,x,y);
 // Snowy tree tops between us and the scene: they flash by.
 for(const [n,x,y,k] of [['pineB',900,1236,1.35],['bush',3300,1112,1.5],['pineC',5200,1190,1.3],['pineA',7700,1262,1.3],['bush',9900,1106,1.6],['pineC',11400,1196,1.4],['pineB',13800,1240,1.3],['bush',15900,1110,1.4]])lay(w,S.close,n,x,y,k);
 const DIM={close:.42,clouds:.75,hills:.85,wood:.82,pines:.85,street:.96,near:.90};
 w.strips=LAYERS.map(l=>{const s=S[l.name],k=DIM[l.name];for(let i=0;i<s.px.length;i+=4){s.px[i]*=k;s.px[i+1]*=k;s.px[i+2]*=k}return {...s,...l}});
 // Black sky with a breath of blue near the hills, a few stars and the halo of the moon.
 const sky=w.sky=new Float32Array(C*R*3),[mx,my]=L.moon;w.stars=[];
 for(let j=0;j<R;j++)for(let i=0;i<C;i++){
  const x=(i+.5)*cw,y=(j+.5)*ch,o=(j*C+i)*3,d=Math.hypot(x-mx,y-my),h=smooth(120,800,y),halo=d>80?.95*exp(-(d-80)/62):0,wide=.16*exp(-d/330);
  sky[o]=3+9*h+74*halo+30*wide;sky[o+1]=5+17*h+98*halo+52*wide;sky[o+2]=13+46*h+190*halo+130*wide;
  if(y<700&&d>130&&r()<.0045)w.stars.push([x,y,r(),floor(20+60*r())])
 }
 const m={cols:C,rows:R,px:new Float32Array(C*R*4)};lay(w,m,'moon',mx,my);w.moon=m.px;
 w.still=w.noise.slice();w.grain=Float32Array.from({length:1024*R},()=>r());w.top=new Uint8Array(C*R);
 // Lights of the village: where, colour, rhythm, layer.
 w.lights=[];const lamp=(layer,x,y,c,big=0)=>w.lights.push({layer,x,y,c,big,p:hash(w.lights.length,3),n:floor(40+50*hash(w.lights.length,8))});
 for(const [n,X,] of VILLAGE){
  const h=HOUSES[n],a=h.half;let k=n;const at=(x,y,c)=>lamp(4,X+x*BIG,STREET-y*BIG,c);
  if(h.roof){const m=floor(Math.hypot(a,h.roof)/20);for(const s of [-1,1])for(let i=0;i<m;i++){const u=(i+.3)/m;at(s*(a+4)*(1-u),h.wall-26+h.roof*u,BULBS[k++%4])}}
  const m=floor(a*2/23);for(let i=0;i<=m;i++){const u=i/m;if(h.roof&&(i===0||i===m))continue;at(-a+2*a*u,h.wall-(h.roof?6:20)-(h.roof?14:6)*sin(PI*mod(u*3,1)),BULBS[k++%4])}
 }
 for(const [n,x] of STREET_THINGS)if(n==='lamp')lamp(4,x,STREET-198,WARM,1);
 for(const [n,x,y] of NEAR_THINGS)if(n==='fir'){for(let i=0;i<22;i++){const u=.10+.84*(i+.5)/22;lamp(5,x+sin(i*2.4+1)*u*70,y-250+u*228,BULBS[i%4])}lamp(5,x,y-262,WARM,1)}
 // Snow: three depths. Near flakes are bigger and drift more when the sleigh runs.
 w.flakes=[];const wide=W+120;for(let i=0;i<W*.23;i++){const z=r()<.5?0:r()<.62?1:2,run=[.45,1.05,1.9][z];w.flakes.push({x:r()*wide,y:r()*H,z,p:r()*TAU,falls:[5,8,12][z]+floor(r()*3),go:Math.round(LOOP*run/wide),gust:1+floor(r()*2),n:floor(14+r()*16)})}
 w.tosses=[];w.visits=[];w.lost=0
}
// How many letters each layer has moved, so that anything can be pinned to it.
function scroll(w,d){w.moved=w.strips.map(l=>Math.round(d*l.go/LOOP/w.cw))}
// Screen x of a place in a layer: the copy that is nearest to the middle of the screen.
function seen(w,layer,x){const len=w.strips[layer].cols*w.cw,q=x-w.moved[layer]*w.cw;return w.W/2+mod(q-w.W/2+len/2,len)-len/2}

// THE BRUSH. Frame: where the puppet stands, scale, turn and mirror. Everything below is drawn in
// the coordinates of the puppet, straight into the buffer of 2 x 2 samples per letter.
const PEN={w:null,x:0,y:0,s:1,c:1,n:0,m:1,clip:1e9,light:1,z:1000,arch:0,long:1};
// Each part drawn after layer() gets a dark line where it passes in front of an earlier one.
const layer=()=>{PEN.z+=100};
// Eyes are letters left empty over the finished face: [x, y, letters across, letters down].
const EYES={santaHead:[[40,-14,2,2],[8,-14,1,2]],faceE:[[25,-5,1,2],[7,-5,1,2]],faceA:[[19,2,1,2],[2,2,1,2]],faceB:[[19,2,1,2],[2,2,1,2]],faceC:[[19,2,1,2],[2,2,1,2]],faceF:[[-12,3,1,1],[12,3,1,1]],deerHead:[[27,-9,2,2]]};
const frame=(x,y,s=1,turn=0,mirror=1)=>{PEN.x=x;PEN.y=y;PEN.s=s;PEN.c=cos(turn);PEN.n=sin(turn);PEN.m=mirror};
const spot=(x,y)=>{const X=x*PEN.m*PEN.s,Y=y*PEN.s;return [PEN.x+X*PEN.c-Y*PEN.n,PEN.y+X*PEN.n+Y*PEN.c]};
function stamp(name,lx,ly,turn=0,k=1,flip=1,light=1){
 const w=PEN.w,[p,sx,sy,W1,H1,ax,ay,q]=SHEET[name],src=w.sheet[p],N=w.W/TYPE.mapX,[ox,oy]=spot(lx,ly),S=PEN.s*k,f=PEN.m,co=cos(turn),si=sin(turn);
 // Columns of the matrix from the sprite to the screen.
 const ux=co*flip*f,uy=si*flip,vx=-si*f,vy=co,A=(ux*PEN.c-uy*PEN.n)*S,B=(ux*PEN.n+uy*PEN.c)*S,Cx=(vx*PEN.c-vy*PEN.n)*S,D=(vx*PEN.n+vy*PEN.c)*S,det=A*D-Cx*B;if(abs(det)<1e-4)return;
 const ia=D/det,ib=-Cx/det,ic=-B/det,id=A/det,l=-ax,t=-ay,r=W1/q-ax,b=H1/q-ay,gx=w.W/w.width,gy=H/w.height;
 let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9;const {arch,long}=PEN,room=abs(arch)+(long-1)*40;for(const [x,y] of [[l-room,t-room],[r+room,t-room],[l-room,b+room],[r+room,b+room]]){const X=ox+x*A+y*Cx,Y=oy+x*B+y*D;x0=min(x0,X);x1=max(x1,X);y0=min(y0,Y);y1=max(y1,Y)}
 const i0=max(0,floor(x0/gx)),i1=min(w.width-1,floor(x1/gx)),j0=max(0,floor(y0/gy)),j1=min(w.height-1,floor(min(y1,PEN.clip)/gy));
 for(const [x,y,a,b] of EYES[name]||[]){const Y=oy+x*B+y*D;if(Y<PEN.clip)w.eyes.push([ox+x*A+y*Cx,Y,S>.8?a:1,S>.8?b:1])}
 const n=max(1,min(S<.8?2:4,Math.ceil(q/S*.75))),e=1/(n*n),gain=light*PEN.light,rgb=w.rgb,z=w.depth;
 for(let j=j0;j<=j1;j++){
  if((j+.5)*gy>PEN.clip)continue;
  for(let i=i0;i<=i1;i++){
   let R=0,G=0,U=0,a=0;
   for(let v=0;v<n;v++)for(let u=0;u<n;u++){
    const X=(i+(u+.5)/n)*gx-ox,Y=(j+(v+.5)/n)*gy-oy,lx=(X*ia+Y*ib)/long,tx=(lx+ax)*q,ty=(X*ic+Y*id-arch*(1-lx*lx/12100)+ay)*q;if(tx<0||ty<0||tx>=W1||ty>=H1)continue;
    const o=(floor((sy+ty)/TYPE.mapY)*N+floor((sx+tx)/TYPE.mapX))*4,h=src[o+3];if(!h)continue;R+=src[o]*h;G+=src[o+1]*h;U+=src[o+2]*h;a+=h
   }
   if(a*e<120)continue;const k=gain/a,at=j*w.width+i;rgb[at]=(1<<24)|(clamp8(R*k)<<16)|(clamp8(G*k)<<8)|clamp8(U*k);z[at]=PEN.z
  }
 }
}
// A rounded limb between two points, lit from the upper left, with a dark edge that separates it
// from what is behind. flat: no light, for ropes and marks in the snow.
function limb(x0,y0,r0,x1,y1,r1,col,flat=0,light=1){
 const w=PEN.w,[ax,ay]=spot(x0,y0),[bx,by]=spot(x1,y1),S=PEN.s,ra=r0*S,rb=r1*S,X=bx-ax,Y=by-ay,L2=X*X+Y*Y+1e-6,gx=w.W/w.width,gy=H/w.height,m=max(ra,rb),rgb=w.rgb,z=w.depth,edge=m>10&&!flat,gain=light*PEN.light;
 for(let j=max(0,floor((min(ay,by)-m)/gy));j<=min(w.height-1,floor((max(ay,by)+m)/gy));j++){
  const y=(j+.5)*gy;if(y>PEN.clip)break;
  for(let i=max(0,floor((min(ax,bx)-m)/gx));i<=min(w.width-1,floor((max(ax,bx)+m)/gx));i++){
   const x=(i+.5)*gx,t=sat(((x-ax)*X+(y-ay)*Y)/L2),r=max(1.9,ra+(rb-ra)*t),dx=(x-ax-X*t)/r,dy=(y-ay-Y*t)/r,d=dx*dx+dy*dy;if(d>1)continue;
   const k=gain*(flat?1:(.86-.30*dx*.55-.42*dy*.62+.14*(1-d))*(edge&&d>.72?.50:1)),at=j*w.width+i;
   rgb[at]=(1<<24)|(clamp8(col[0]*k)<<16)|(clamp8(col[1]*k)<<8)|clamp8(col[2]*k);z[at]=PEN.z
  }
 }
}
const chain=(pts,col,flat=1,light=1)=>{for(let i=1;i<pts.length;i++)limb(...pts[i-1],...pts[i],col,flat,light)};
// A head that turns round never gets thinner than half of its width.
const turning=f=>(f<0?-1:1)*max(.55,abs(f));
// Angles of limbs: 0 hangs down, positive swings forward.
const reach=(x,y,a,l)=>[x+sin(a)*l,y+cos(a)*l];

// Keys: [moment, pose]. Poses are lists of numbers.
function keyed(u,keys){
 if(u<=keys[0][0])return keys[0][1];
 for(let i=1;i<keys.length;i++)if(u<keys[i][0]){const [a,p]=keys[i-1],[b,q]=keys[i],k=smooth(a,b,u);return p.map((v,n)=>mix(v,q[n],k))}
 return keys[keys.length-1][1]
}
const pulse=(a,b,c,d,x)=>smooth(a,b,x)*(1-smooth(c,d,x));

// REINDEER. A transverse gallop: the hind hooves land one after the other, then the front ones, and in
// between all four are in the air, first gathered under the belly, then stretched out in a leap.
// Eight moments of one stride; angles of the three bones of a leg, from top to bottom.
const FUR=[196,138,90],SHIN=[236,200,158],HOOF=[160,124,110],LEATHER=[232,30,44],BRASS=[255,206,84];
const FORE=[[.85,.95,1.0],[.42,.42,.45],[-.08,-.10,-.10],[-.55,-.65,-.75],[-.62,-1.45,-2.0],[.10,-1.55,-2.6],[.95,-.55,-1.6],[1.25,.75,.35]],HINDS=[[.95,.10,.80],[.62,-.15,.40],[.15,-.50,-.05],[-.38,-.85,-.65],[-.72,-1.15,-1.30],[-.45,-1.75,-1.35],[.25,-1.45,-.55],[.90,-.70,.30]];
const CALM=[[.10,-.05,-.15],[.18,-.45,.05]];
function stride(keys,p,rest,amp){
 const h=mod(p,1)*8,i=floor(h),u=h-i,[a,b,c,d]=[7,0,1,2].map(o=>keys[(i+o)%8]);
 return b.map((v,k)=>mix(rest[k],v+.5*u*(c[k]-a[k]+u*(2*a[k]-5*v+4*c[k]-d[k]+u*(3*(v-c[k])+d[k]-a[k]))),amp))
}
function deerLeg(x,y,hind,p,far,amp){
 const [a,b,c]=stride(hind?HINDS:FORE,p,CALM[hind],amp),l=far?.58:1,k1=reach(x,y,a,hind?46:42),k2=reach(...k1,b,hind?46:42),k3=reach(...k2,c,hind?42:34),toe=reach(...k3,c+.7,11);
 limb(x,y,hind?26:21,...k1,hind?16:14,FUR,0,l);limb(...k1,hind?15:13,...k2,10,FUR,0,l*1.05);limb(...k2,9.5,...k3,8,SHIN,0,l);limb(...k3,9,...toe,8.5,HOOF,0,far?.8:1.15);return toe
}
// p counts strides, amp goes from a hover (0) to full gallop (1).
function drawDeer(x,y,p,amp,turn,lead){
 // Gathered: the back arches and the body gets shorter. Stretched: it hollows and gets longer.
 const f=p*TAU,g=cos(f+.35),rock=-.115*amp*cos(f-.45),lift=9*amp*cos(2*f+.5)-7*amp*sin(f),nod=.17*amp*cos(f-3.6)+.05*sin(f*.5),K=TEAM;
 const arch=-9*amp*g,long=1-.065*amp*g,at=(X,Y)=>[X*long,Y+arch*(1-X*X/12100)];
 layer();frame(x,y+lift*K,K,turn+rock);const hip=at(-72,0),arm=at(68,10);
 deerLeg(hip[0]+8,hip[1]+2,1,p+.11,1,amp);deerLeg(arm[0]+6,arm[1]-2,0,p+.63,1,amp);
 layer();PEN.arch=arch;PEN.long=long;stamp('deer',0,0);PEN.arch=0;PEN.long=1;
 const neck=at(70,-82),bob=5*amp*cos(f-3.2);stamp('deerHead',neck[0]+bob,neck[1]-arch*.4+abs(bob)*.5,nod-rock*.7);
 deerLeg(...hip,1,p,0,amp);const toe=spot(...deerLeg(...arm,0,p+.5,0,amp));
 // Golden dust jumps where a hoof strikes the air.
 const age=mod(p+.5,1)/2.25;if(amp>.7&&age<.24)PEN.w.hits.push([toe[0],toe[1],age]);
 if(lead){const n=nod-rock*.7,c=cos(n),q=sin(n),nx=neck[0]+bob+82*c+3*q,ny=neck[1]-arch*.4+82*q-3*c;limb(nx,ny,12,nx,ny,12,[255,54,44],0,1.35);PEN.w.nose=spot(nx,ny)}
 return (X,Y)=>{frame(x,y+lift*K,K,turn+rock);const o=spot(...at(X,Y));frame(0,0);return o}
}

// A soft cap that ends in a tail. It streams behind when the sleigh runs and hangs when it stops.
function capTail(x,y,l,r,col,wind,t,pom,back=-1){
 const pts=[[x,y,r]];let X=x,Y=y;for(let i=1;i<=5;i++){const a=mix(1.25,.02,wind)+(.16+.24*wind)*sin(t-i*.95)*(.3+i*.16)-.12*wind;X+=back*cos(a)*l/5;Y+=sin(a)*l/5;pts.push([X,Y,r*(1-i*.125)])}
 chain(pts,col,0);limb(X+back*4,Y+2,pom,X+back*4,Y+2,pom,[250,250,255])
}
// SANTA. lean, head turn, head flip, near arm (upper, fore), far arm, near leg (thigh, shin), far leg.
const SEAT=[-.05,0,1,.95,1.50,1.15,1.55,1.45,.30,1.35,.25],LAP=[-.05,.04,1,.35,1.95,1.15,1.55,1.45,.30,1.35,.25],LOOK=[-.14,.02,-1,-1.9,-2.7,1.15,1.55,1.45,.30,1.35,.25],HO=[-.12,-.10,1,1.60,2.30,1.15,1.55,1.45,.30,1.35,.25];
const STAND=[0,0,1,1.35,2.0,.7,1.5,.10,-.04,-.14,-.20],CROUCH=[.34,.05,1,1.0,1.7,-1.0,-.6,1.10,-.62,.95,-.72],FLY=[.18,-.05,1,1.55,1.95,-1.5,-2.0,.95,-.35,-.45,-1.10],SLIDE=[0,0,1,1.9,2.75,2.4,2.9,.07,0,-.07,0],DONE=[0,-.08,1,1.7,2.4,-1.9,-2.5,.12,0,-.12,0];
const standing=p=>48*cos(p[7])+46*cos(p[8])+15;
const COAT=[232,32,46],WOOL=[250,250,255],BOOT=[58,44,58];
function drawSanta(x,y,s,p,wind,t,gift){
 const [lean,nod,flip,nu,nf,fu,ff,nt,ns,ft,fs]=p;
 const arm=(sx,sy,u,f,l)=>{const [ex,ey]=reach(sx,sy,u,54),[hx,hy]=reach(ex,ey,f,40),[mx,my]=reach(ex,ey,f,58);limb(sx,sy,23,ex,ey,20,COAT,0,l);limb(ex,ey,20,hx,hy,17,COAT,0,l);limb(hx,hy,19,...reach(hx,hy,f,3),19,WOOL,0,l);limb(mx,my,16,...reach(mx,my,f,5),15,[206,22,36],0,l*1.1);return reach(mx,my,f,8)};
 const legs=(hx,a,b,l)=>{const [kx,ky]=reach(hx,4,a,48),[ax,ay]=reach(kx,ky,b,34);limb(hx,4,29,kx,ky,24,COAT,0,l);limb(kx,ky,24,ax,ay,20,COAT,0,l);const [bx,by]=reach(ax,ay,b,14);limb(ax,ay,21,...reach(ax,ay,b,2),21,WOOL,0,l);limb(bx,by,17,...reach(bx,by,b+1.5,16),14,BOOT,0,l*1.3)};
 layer();frame(x,y,s,lean);const far=arm(8,-94,fu,ff,.72),hold=spot(...far);
 frame(x,y,s);legs(-8,ft,fs,.70);legs(12,nt,ns,1);
 const part=layer;part();frame(x,y,s,lean);stamp('santaBody',0,0);part();
 const hx=8,hy=-156;capTail(hx-34*flip,hy-68,78,19,COAT,wind,t,15,flip<0?1:-1);
 stamp('santaHead',hx,hy,nod,1,turning(flip));
 // Near arm: the present is held over the mitten.
 part();const near=arm(-12,-90,nu,nf,1),hand=spot(...near);if(gift){frame(hand[0],hand[1],s);stamp(gift,0,-20)}
 return {hold,hand}
}

// THE ELF sits among the presents. near arm, far arm (upper, fore), lean, head flip,
// and how far he stands up on the pile, so that a throw is seen from far away.
const ELF=[92,206,112],ELF2=[32,150,78];
const MINE=[.55,1.75,.75,1.7,0,1,14],WIND=[3.75,4.1,.95,1.5,-.20,1,58],TOSS=[1.75,1.35,-.5,-.2,.24,1,50],DIG=[-1.2,-.6,-.9,-.5,-.18,-1,4],CHEER=[1.9,2.5,-1.9,-2.4,0,1,44];
function drawElf(x,y,p,wind,t,gift){
 const [nu,nf,fu,ff,lean,flip,rise]=p,arm=(sx,u,f,l)=>{const [ex,ey]=reach(sx,-52,u,27),[hx,hy]=reach(ex,ey,f,27);limb(sx,-52,13,ex,ey,11,ELF2,0,l*1.2);limb(ex,ey,11,hx,hy,10,ELF2,0,l*1.2);limb(hx,hy,9.5,...reach(hx,hy,f,5),9,[255,204,166],0,l);return reach(hx,hy,f,8)};
 y-=rise*TEAM;layer();frame(x,y,TEAM);for(const X of [-13,13]){limb(X,12,11,X,rise+14,10,[214,52,60],0,X<0?1.1:.8)}
 frame(x,y,TEAM,lean);arm(12,fu,ff,.75);limb(0,-4,28,2,-46,22,ELF2,0,1.15);limb(-24,-14,5,26,-12,5,[70,44,30],1);limb(-16,-62,9,18,-62,9,[232,208,150]);
 capTail(-20*flip,-128,46,14,ELF2,wind,t+1.3,8,flip<0?1:-1);stamp('faceE',2,-92,.03*sin(t),.96,turning(flip));
 layer();const hand=spot(...arm(-8,nu,nf,1));if(gift){layer();frame(hand[0],hand[1],TEAM);stamp(gift,4,-14,0,1.12)}
 return hand
}

// CHILDREN, 150 px tall. near arm, far arm, near leg, far leg (upper, lower), lean.
const KIDS=[{face:'faceA',coat:[42,150,92],pants:[96,120,220],wrap:[255,214,90]},{face:'faceB',coat:[250,150,40],pants:[150,110,200],wrap:[236,50,62]},{face:'faceC',coat:[214,52,76],pants:[90,150,230],wrap:[120,226,140]}];
const IDLE=[.35,.7,-.2,.2,.08,-.05,-.12,-.18,0],HURRAY=[2.0,2.5,-2.0,-2.5,.15,-.1,-.15,-.2,0],ARMED=[-1.7,-2.6,1.1,1.5,-.35,-.6,.45,.1,-.22],THROW=[1.75,1.35,-.6,-.2,.55,.1,-.45,-.8,.30],DUCK=[1.2,2.4,.9,2.3,1.25,-.8,1.05,-.9,.45],SPLAT=[-1.3,-1.9,1.5,1.9,.4,.1,-.2,-.3,-.34];
const footing=p=>24*max(cos(p[4]),cos(p[6]))+24*max(cos(p[5]),cos(p[7]))+9;
function drawKid(k,x,y,p,mirror,hold,hop=0,turn=0){
 const {face,coat,pants,wrap}=KIDS[k],up=footing(p);
 const leg=(hx,a,b,l)=>{const [kx,ky]=reach(hx,0,a,24),[ax,ay]=reach(kx,ky,b,24);limb(hx,0,14,kx,ky,12.5,pants,0,l);limb(kx,ky,12.5,ax,ay,11,pants,0,l);limb(ax,ay,11,...reach(ax,ay,b+1.5,10),9.5,[190,124,84],0,l*1.1)};
 const arm=(sx,u,f,l)=>{const [ex,ey]=reach(sx,-46,u,25),[hx,hy]=reach(ex,ey,f,23);limb(sx,-46,13,ex,ey,11,coat,0,l);limb(ex,ey,11,hx,hy,10,coat,0,l);limb(...reach(hx,hy,f,5),10.5,...reach(hx,hy,f,8),10,wrap,0,l);return reach(hx,hy,f,12)};
 frame(x,y-up-hop,1,0,mirror);leg(-5,p[6],p[7],.68);leg(6,p[4],p[5],1);
 frame(x,y-up-hop,1,p[8],mirror);arm(8,p[2],p[3],.7);limb(0,-6,24,0,-42,20,coat);limb(-20,8,6,22,8,6,[255,250,246]);
 stamp(face,3,-84,turn,1.02);limb(-16,-58,8,18,-57,8,wrap);limb(-16,-56,7,-30,-38+4*PEN.w.wag,6.5,wrap);
 const hand=spot(...arm(-6,p[0],p[1],1));if(hold){frame(...hand);limb(0,-4,12,0,-4,12,WOOL)}
 return hand
}
// The one who lies on the snow: arms and legs sweep, and the angel appears under them.
function drawAngel(x,y,sweep){
 const Y=.72,at=(ox,oy,a,l)=>[ox+sin(a)*l,oy-cos(a)*l*Y];PEN.w.prints.push([x,y]);layer();frame(x,y);
 const coat=[236,60,96],pants=[96,92,190],arm=mix(1.95,.72,sweep),leg=mix(.14,.55,sweep);
 for(const s of [-1,1]){
  const [kx,ky]=at(s*8,14,PI-leg*s,66);limb(s*8,14,14,kx,ky,12,pants);limb(kx,ky,12,...at(kx,ky,PI-leg*s,12),12,[140,84,56]);
  const [hx,hy]=at(s*14,-20,arm*s,64);limb(s*14,-20,13,hx,hy,11,coat);limb(hx,hy,11,...at(hx,hy,arm*s,9),11,[255,220,110])
 }
 limb(0,-18,23,0,12,24,coat);limb(0,-22,3,0,26,3,WOOL,1);stamp('faceF',0,-58,0,1.02);limb(-15,-34,7,15,-34,7,[120,226,140])
}

// A VISIT, in seconds after the click. arrive: the moment when the sleigh stands over the house.
const GIVE=.35,CATCH=1.15,END=6.4;
const WHIP=[-.10,-.03,1,1.75,2.15,1.65,2.0,1.45,.30,1.35,.25];
function plan(w,g,time){
 const {L}=w,D=travelled(w,time),len=w.strips[4].len;let best=null;
 for(let i=0;i<VILLAGE.length;i++){
  const [n,x,smoke]=VILLAGE[i],h=HOUSES[n].chim,X=x+h[0]*BIG;
  // The first chimney that leaves time to brake, or the house that was clicked.
  for(let screen=mod(X-D-L.chimney-540,len)+L.chimney+540;screen<L.chimney+4400;screen+=len){const d=screen-L.chimney,hit=abs(x-X+screen-g.x)<230&&g.y>400;if(!best||(hit?1:0)>best.hit||(hit?1:0)===best.hit&&d<best.d)best={i,n,X:X,rim:STREET-h[1]*BIG,smoke,d,hit:hit?1:0}}
 }
 const run=best.d/SPEED-BRAKE/2,A=run+BRAKE,JUMP=A,LAND=A+.80,DOWN=A+1.25,HID=A+1.75,POP=A+2.95,RIM=A+3.35,BACK=A+3.75,HOME=A+4.60,SAT=A+5.10,UP=A-.75;
 const k=floor((time-FIRST)/EVERY),after=Math.ceil((time+A+END-FIRST)/EVERY);
 return {...best,t0:time,run,end:A+END,UP,JUMP,LAND,DOWN,HID,POP,RIM,BACK,HOME,SAT,kind:w.held||kindOf(k+1),next:kindOf(after),
  santa:[[0,SEAT],[.55,LOOK],[CATCH+.04,LOOK],[CATCH+.36,LAP],[UP,LAP],[UP+.5,STAND],[JUMP-.02,CROUCH],[JUMP+.2,FLY],[LAND-.12,FLY],[LAND+.1,CROUCH],[LAND+.38,STAND],[DOWN,STAND],[DOWN+.2,SLIDE],[POP,SLIDE],[RIM,DONE],[RIM+.15,DONE],[BACK-.02,CROUCH],[BACK+.2,FLY],[HOME-.12,FLY],[HOME+.1,CROUCH],[SAT,SEAT],[SAT+.2,SEAT],[SAT+.45,WHIP],[SAT+.6,WHIP],[SAT+.85,SEAT]],
  elf:[[0,MINE],[.20,WIND],[.29,WIND],[.42,TOSS],[.85,TOSS],[1.25,DIG],[1.9,DIG],[2.4,MINE],[HOME-.1,MINE],[HOME+.2,CHEER],[HOME+1.4,CHEER],[HOME+1.8,MINE]]}
}
const visiting=(w,time)=>w.visits.find(q=>time>=q.t0&&time<q.t0+q.end);
function santaNow(q,u,seat,rim){
 const s=TEAM,p=keyed(u,q.santa),tall=standing(p),feet=[seat[0],seat[1]+36*s];
 // On his seat the feet are behind the rim of the sleigh.
 if(u<q.UP||u>=q.SAT)return {x:seat[0],y:seat[1],s,p,clip:1e9,front:false};
 if(u<q.JUMP||u>=q.HOME){const k=u<q.JUMP?smooth(q.UP,q.UP+.5,u):1-smooth(q.HOME+.05,q.SAT,u);return {x:seat[0],y:mix(seat[1],feet[1]-tall*s,k),s,p,clip:1e9,front:false}}
 if(u<q.LAND||u>=q.BACK){
  const out=u<q.LAND,k=out?(u-q.JUMP)/(q.LAND-q.JUMP):1-(u-q.BACK)/(q.HOME-q.BACK);
  return {x:mix(feet[0],rim[0],k),y:mix(feet[1],rim[1],k)-(out?92:110)*4*k*(1-k)-tall*s,s,p,clip:1e9,front:out||k>.25,air:1}
 }
 const deep=smooth(q.DOWN+.05,q.HID,u)*(1-sat((u-q.POP)/(q.RIM-q.POP)))**2,over=u>q.POP?18*sin(PI*sat((u-q.RIM+.15)/.35)):0;
 return {x:rim[0],y:rim[1]-tall*s+deep*215-over,s,p,clip:rim[1]+2,front:true,inside:u>q.HID&&u<q.POP}
}

// PRESENTS. The elf throws one every EVERY seconds. It opens a parachute, the air slows it down, and it
// stays in the snow while the sleigh flies on. LAUNCH: seconds from the start of the gesture.
const GIFTS=['giftA','giftB','giftC'],kindOf=k=>GIFTS[mod(k,3)],LAUNCH=.84,WINDUP=.28,FALL=250;
const AUTO=[[0,MINE],[.55,WIND],[.74,WIND],[.92,TOSS],[1.4,TOSS],[2.1,DIG],[2.9,DIG],[3.6,MINE]];
const skipped=(w,k)=>w.visits.some(q=>{const at=FIRST+k*EVERY+LAUNCH;return at>=q.t0&&at<q.t0+q.end+LAUNCH});
function flying(w,q,time){
 const v=time-q.at;if(v<0)return null;const {kind,from,flight}=q;
 if(v<flight){const k=v/flight;return {kind,phase:1,k,q,X:mix(from[0],q.x,k),Y:mix(from[1],q.y,k)-q.arc*4*k*(1-k),turn:k*TAU}}
 const open=q.at+flight,s=time-open,foot=q.ground-24,down=max(.5,(foot-q.y)/FALL+.25),free=s<1?s/2+sin(PI*s)/TAU:.5,fell=s<.5?FALL*s*s:FALL*(s-.25);
 const X=q.x-(travelled(w,time)-travelled(w,open)-SPEED*free)*NEARER,on=s>=down;if(X<-140)return null;
 return {kind,phase:on?3:2,q,s,land:open+down,X:X+(on?0:13*sin(s*2.3)*smooth(0,1,s)*smooth(down,down-.6,s)),Y:on?foot:min(foot,q.y+fell),turn:on?0:.20*sin(s*2.3+1)*smooth(0,.8,s)}
}
const joy=(w,x,time)=>{let v=0;for(const q of w.gifts)if(q.phase===3&&abs(q.X-x)<560)v=max(v,pulse(0,.3,3,3.6,time-q.land));return v};

// THE FLIGHT. The team follows a wave in the air: the leader meets it first and the sleigh last, so
// each one tilts with the slope under it.
const AIR=520;
function wave(time){const T=TAU*time/JOURNEY,a=24*T,b=41*T+1;return [25*sin(a)+13*sin(b),(25*24*cos(a)+13*41*cos(b))*TAU/JOURNEY/AIR]}
function hullAt(w,time,p){
 const {L}=w,v=pacing(w,time),k=mix(.30,1,v),[y,slope]=wave(time),T=TAU*time/JOURNEY,q=visiting(w,time);let nose=0;
 // Braking pushes the nose down, leaving lifts it.
 if(q){const u=time-q.t0-q.run;nose=.10*pulse(0,.5,1.1,1.8,u)-.14*pulse(BRAKE+STAY-.1,BRAKE+STAY+.5,BRAKE+STAY+.8,BRAKE+STAY+1.6,u)}
 // The reindeer pull in strokes: the sleigh surges, lifts and rocks on its runners with every stride.
 const tug=p*TAU;return [L.sleigh.x+k*(20*sin(13*T)+4*sin(tug-.8)),L.sleigh.y+k*(y+3.5*sin(tug))-26*(1-v),k*(slope*1.35+.035*sin(67*T)+.020*sin(tug+1.2))+nose,v]
}

function pose(w,time,now,feed,a){
 if(!w.strips)build(w);
 PEN.w=w;PEN.clip=1e9;PEN.light=1;PEN.z=1000;w.noise.set(w.still);w.fx=[];w.eyes=[];w.prints=[];w.hits=[];
 const {L,W}=w,K=TEAM;
 for(const g of w.gestures)if(!g.seen){
  g.seen=true;
  if(!visiting(w,time)){const q=plan(w,g,time);w.visits.push(q);w.mark={x:g.x,y:g.y,at:time}}
  else if(w.tosses.length<8){w.tosses.push({at:time+WINDUP,click:time,x:g.x,y:min(g.y,1000),kind:kindOf(floor(hash(g.x,g.y)*3)),flight:.95,arc:110,ground:1030+18*hash(g.y,2)});w.mark={x:g.x,y:g.y,at:time}}
 }
 // Old visits only leave the distance that was lost.
 w.visits=w.visits.filter(q=>{const u=time-q.t0;if(u<0)return false;if(u<q.end+9)return true;w.lost=mod(w.lost+u*SPEED-ahead(q,u),LOOP);w.late=(w.late||0)+(u*SPEED-ahead(q,u))/SPEED;return false});
 if(!w.visits.length&&!w.lost&&!w.tosses.length)time=mod(time,JOURNEY);
 w.now=time;const d=travelled(w,time),T=TAU*time/JOURNEY,visit=visiting(w,time),u=visit?time-visit.t0:0;w.d=d;w.visit=visit;w.wag=sin(172*T);scroll(w,d);
 let slow=w.late||0;for(const q of w.visits)slow+=(time-q.t0)-ahead(q,time-q.t0)/SPEED;
 const p=2.25*time-1.45*slow,hull=hullAt(w,time,p),[hx,hy,tilt,v]=hull,sx=L.sleigh.x+20*mix(.3,1,v)*sin(13*T);w.v=v;w.hull=hull;
 const onHull=(x,y)=>{frame(hx,hy,K,tilt);return spot(x,y)},flap=T*330,bump=2.2*abs(sin(p*PI))*v;
 // PRESENTS in the air and on the ground.
 const k0=floor((time-FIRST)/EVERY),throws=[];
 for(let k=k0-1;k<=k0;k++){
  if(skipped(w,k))continue;const at=FIRST+k*EVERY+LAUNCH,n=mod(k,JOURNEY/EVERY),[x0,x1]=L.drop,h=hullAt(w,at,0);
  throws.push({at,from:[h[0]+2*K,h[1]-226*K],x:mix(x0,x1,hash(n,21)),y:470+70*hash(n,22),kind:kindOf(k),flight:1.6,arc:235,ground:1030+18*hash(n,23)})
 }
 w.tosses=w.tosses.filter(q=>{if(time<q.click)return false;if(time<q.at)q.from=onHull(2,-226);q.from=q.from||onHull(2,-226);return time<q.at||flying(w,q,time)});
 w.gifts=[...throws,...w.tosses].map(q=>flying(w,q,time)).filter(Boolean);
 // CHILDREN of the near layer.
 const beat=mod(time,JOURNEY);
 for(const x of ANGELS){const X=seen(w,5,x);if(abs(X-W/2)<W/2+160)drawAngel(X,1000,.5-.5*cos(beat*TAU/2))}
 for(const x of FIGHTS){const X=seen(w,5,x);if(abs(X-W/2)<W/2+420)snowFight(w,X,beat,time)}
 WAVES.forEach((x,i)=>{const X=seen(w,5,x);if(abs(X-W/2)>W/2+160)return;const h=abs(sin(beat*PI*1.25+i)),q=HURRAY.slice();q[0]+=.35*sin(beat*TAU*1.5);q[2]-=.35*sin(beat*TAU*1.5+1);q[4]+=.5*h;q[5]-=.7*h;q[6]+=.4*h;q[7]-=.8*h;layer();drawKid(i%3,X,1050,q,1,0,22*h,-.18)});
 // SLEIGH: presents, elf, Santa and hull, from back to front.
 layer();frame(hx,hy,K,tilt);stamp('pile',-150,-104);
 const c=mod(time-FIRST,EVERY),off=skipped(w,k0);let e=off?MINE:keyed(c,AUTO);
 if(visit){const q=keyed(u,visit.elf),m=smooth(0,.16,u);e=e.map((o,i)=>mix(o,q[i],m))}
 for(const q of w.tosses){const k=time-q.click;if(k<.9){const s=pulse(0,WINDUP*.7,WINDUP,WINDUP+.10,k),g=pulse(WINDUP,WINDUP+.10,.55,.9,k);e=e.map((o,i)=>mix(mix(o,WIND[i],s),TOSS[i],g))}}
 const kept=visit?u<GIVE?visit.kind:u<1.6?null:visit.next:off?kindOf(k0+1):c<LAUNCH?kindOf(k0):c<2.5?null:kindOf(k0+1);w.held=kept;
 const elf=onHull(-54,-122),cheer=e[2]<-1?5*abs(sin(u*8)):0;
 drawElf(elf[0],elf[1]-cheer-bump,e,.25+.75*v,flap,kept);
 const seat=onHull(108,-106),rim=visit?[seen(w,4,visit.X),visit.rim]:null;
 // Riding, he cracks the reins now and then and laughs at the children.
 const ride=keyed(mod(time,20),[[0,SEAT],[4,SEAT],[4.3,WHIP],[4.5,WHIP],[4.75,SEAT],[5.1,WHIP],[5.3,WHIP],[5.6,SEAT],[13,SEAT],[13.5,HO],[15.5,HO],[16,SEAT]]);
 let S={x:seat[0],y:seat[1],s:K,p:ride,clip:1e9,front:false};
 if(visit){S=santaNow(visit,u,seat,rim);const m=smooth(0,.55,u)*(1-smooth(visit.end-.5,visit.end-.05,u));if(m<1)S.p=S.p.map((o,i)=>mix(ride[i],o,m))}
 if(!S.front&&!S.air)S.y-=bump;w.santa=S;w.rim=rim;
 const has=visit&&u>=CATCH&&u<visit.HID?visit.kind:null,draw=()=>{PEN.clip=S.clip;S.hands=drawSanta(S.x,S.y,S.s,S.p,(S.air?.9:v)*(S.front&&!S.air?.5:1),flap*.92,has);PEN.clip=1e9};
 if(!S.front)draw();
 layer();frame(hx,hy,K,tilt);stamp('sleigh',0,0);
 // The present that the elf throws to Santa.
 w.gift=null;if(visit&&u>=GIVE&&u<CATCH){const k=(u-GIVE)/(CATCH-GIVE),f=onHull(2,-226),q=onHull(56,-296);layer();frame(mix(f[0],q[0],k),mix(f[1],q[1],k)-42*4*k*(1-k),K,-k*TAU);stamp(visit.kind,0,0);w.gift=[PEN.x,PEN.y]}
 // REINDEER, one after the other on the wave. The one in front has the red nose.
 const herd=[],amp=.30+.70*v,calm=mix(.30,1,v);
 for(let i=0;i<L.deer;i++){const far=L.first+i*L.gap,[y,slope]=wave(time+far/AIR);herd.push(drawDeer(sx+far+3*sin(26*T-i),L.sleigh.y-156*K+calm*y-26*(1-v),p+i*.29,amp,calm*slope,i===L.deer-1))}
 const rope=(p,q,sag,r=2.3)=>{const pts=[];for(let i=0;i<=8;i++){const k=i/8;pts.push([mix(p[0],q[0],k),mix(p[1],q[1],k)+sag*4*k*(1-k),r])}chain(pts,LEATHER,1)},slack=2.5*sin(p*TAU);
 let from=onHull(254,-138);const free=S.front||visit&&u>visit.UP&&u<visit.SAT,grip=free?onHull(214,-150):S.hands.hold;frame(0,0);
 herd.forEach((part,i)=>{const to=part(0,5);rope(from,to,4+slack+3*(1-v));const m=[mix(from[0],to[0],.36),mix(from[1],to[1],.36)+4+slack];limb(...m,6,...m,6,BRASS);from=part(106,-10)});
 rope(grip,herd[0](-98,-34),6+slack+14*(1-v));rope(grip,herd[0](-102,-12),10+slack+16*(1-v));
 if(S.front)draw();
 for(const q of w.gifts){layer();if(q.phase===2){frame(q.X,q.Y,smooth(0,.35,q.s),q.turn);stamp('chute',0,-26)}frame(q.X,q.Y,q.phase===1?mix(K,1,q.k):1,q.turn);stamp(q.kind,0,0)}
}
// Two children: one is hit, the other ducks and throws back.
function snowFight(w,X,beat,time){
 layer();const t=mod(beat*1.6,6),glad=joy(w,X,time),A=X-215,B=X+215,y=1052,F=.62;
 for(const s of [-1,1]){frame(X+s*215-s*62,y+4);for(const [x,h] of [[-14,0],[12,0],[-1,-17]])limb(x,h-8,12,x,h-8,12,WOOL)}
 let a=keyed(t,[[0,IDLE],[.55,ARMED],[.75,ARMED],[.92,THROW],[1.3,THROW],[1.8,IDLE],[2.0,HURRAY],[2.8,HURRAY],[3.3,IDLE],[3.95,IDLE],[4.15,DUCK],[4.9,DUCK],[5.4,IDLE]]),b=keyed(t,[[0,IDLE],[1.42,IDLE],[1.56,SPLAT],[2.2,SPLAT],[2.8,IDLE],[3.4,ARMED],[3.62,ARMED],[3.80,THROW],[4.2,THROW],[4.8,IDLE]]);
 a=a.map((v,i)=>mix(v,HURRAY[i],glad));b=b.map((v,i)=>mix(v,HURRAY[i],glad));
 const jump=glad*16*abs(sin(beat*7)),ha=drawKid(0,A,y,a,1,t>.2&&t<.86&&glad<.1,(t>2&&t<2.8?14*abs(sin((t-2)*7.8)):0)+jump),hb=drawKid(1,B,y,b,-1,t>3.05&&t<3.74&&glad<.1,jump);
 const shot=(from,to,at,rise)=>{const k=(t-at)/F;if(k<0||k>1)return;frame(0,0);const x=mix(from[0],to[0],k),Y=mix(from[1],to[1],k)-rise*4*k*(1-k);limb(x,Y,12,x,Y,12,WOOL,0,1.1)};
 shot([A+44,y-112],[B-22,y-96],.86,44);shot([B-44,y-112],[A-150,y-14],3.74,88);
 for(const [x,Y,at] of [[B-22,y-96,.86+F],[A-150,y-14,3.74+F]]){const v=t-at;if(v>0&&v<.7)w.fx.push({x,y:Y,v})}
}

// The angel pressed into the snow: two wings and a skirt, blue inside and bright on the rim.
function pressed(w,[x,y]){
 const {raw,shade,top,cols:C,rows:R,cw,ch}=w,dip=(X,Y)=>{
  let v=0;const Q=(Y-y)/.72,P=abs(X-x);
  for(const [ox,oy,a0,a1,l] of [[10,-28,.42,2.20,116],[4,12,2.35,PI+.05,104]]){const dx=P-ox,dy=Q-oy,d=Math.hypot(dx,dy),a=mod(atan2(dx,-dy),TAU);if(a>a0&&a<a1)v=max(v,sat((l+9*sin(a*15)-d)/16));else if(d<14)v=1}
  return v
 };
 for(let j=max(0,floor((y-130)/ch));j<=min(R-1,(y+96)/ch);j++)for(let i=max(0,floor((x-150)/cw));i<=min(C-1,(x+150)/cw);i++){
  const k=j*C+i,q=k*4;if(top[k]!==5&&top[k]!==6)continue;const v=dip((i+.5)*cw,(j+.5)*ch);if(!v)continue;
  const m=v<.45?.12:3.1,b=v<.45?.25:2.0;raw[q]=clamp8(raw[q]*m);raw[q+1]=clamp8(raw[q+1]*(m+.06));raw[q+2]=clamp8(raw[q+2]*b);shade[k]=max(raw[q],raw[q+1],raw[q+2])
 }
}
// SCENERY, letter by letter, behind the puppets.
function glow(w,x,y,rad,col,k){
 const {raw,shade,cols:C,rows:R,cw,ch}=w;
 for(let j=max(0,floor((y-rad)/ch));j<=min(R-1,(y+rad)/ch);j++)for(let i=max(0,floor((x-rad)/cw));i<=min(C-1,(x+rad)/cw);i++){
  const d=(((i+.5)*cw-x)**2+((j+.5)*ch-y)**2)/(rad*rad);if(d>=1)continue;const n=j*C+i,q=n*4,e=k*(1-d)*(1-d)*(raw[q+3]<5?.45:1);
  raw[q]=clamp8(raw[q]+col[0]*e);raw[q+1]=clamp8(raw[q+1]+col[1]*e);raw[q+2]=clamp8(raw[q+2]+col[2]*e);shade[n]=max(raw[q],raw[q+1],raw[q+2])
 }
}
function ambient(w,a){
 const {raw,shade,noise,grain,top,sky,moon,strips,moved,cols:C,rows:R}=w;
 const S=strips.map((s,n)=>({px:s.px,cols:s.cols,off:mod(moved[n],s.cols),n}));
 for(let j=0;j<R;j++)for(let i=0;i<C;i++){
  const k=j*C+i,q=k*4;let hide=false;
  // Tree tops that flash by in front hide even the children.
  if(raw[q+3]<5){if(j*w.ch>840){const s=S[6];hide=s.px[(j*s.cols+(i+s.off)%s.cols)*4+3]>.5}if(!hide){top[k]=9;continue}}
  let r=0,g=0,b=0,open=1,kind=5,col=i,won=0;
  for(let n=6;n>=0;n--){
   const s=S[n];let c=i+s.off;if(c>=s.cols)c-=s.cols;if(c>=s.cols)c%=s.cols;const o=(j*s.cols+c)*4,h=s.px[o+3];if(h<.02)continue;
   r+=s.px[o]*open;g+=s.px[o+1]*open;b+=s.px[o+2]*open;
   if(!won&&h>.4){won=n+1;kind=n?6:5;col=c+n*131}
   open*=1-h;if(open<.02)break
  }
  if(open>=.02){
   const o=k*4,h=moon[o+3];if(h){r+=moon[o]*open;g+=moon[o+1]*open;b+=moon[o+2]*open;if(h>.4&&!won)kind=6;open*=1-h}
   const e=k*3;r+=sky[e]*open;g+=sky[e+1]*open;b+=sky[e+2]*open
  }
  // A dark line around every puppet keeps it apart from the snow and the walls.
  if(won>3&&won<7&&(i&&raw[q-1]<5||i<C-1&&raw[q+7]<5||j&&raw[q-4*C+3]<5||j<R-1&&raw[q+4*C+3]<5)){r*=.22;g*=.22;b*=.28}
  top[k]=won;noise[k]=grain[j*1024+(col&1023)];raw[q]=clamp8(r);raw[q+1]=clamp8(g);raw[q+2]=clamp8(b);raw[q+3]=kind;shade[k]=max(raw[q],raw[q+1],raw[q+2])
 }
 for(const p of w.prints)pressed(w,p);
 // Dark lines between puppets, and between their parts.
 const z=w.zed||(w.zed=new Float32Array(C*R)),D=w.depth,N=w.width;
 for(let j=0,k=0;j<R;j++)for(let i=0;i<C;i++,k++){if(top[k]!==9){z[k]=0;continue}const o=2*(j*N+i);z[k]=max(D[o],D[o+1],D[o+N],D[o+N+1])}
 for(let j=1;j<R-1;j++)for(let i=1,k=j*C+1;i<C-1;i++,k++){const d=z[k];if(d&&(z[k-1]>d||z[k+1]>d||z[k-C]>d||z[k+C]>d)){const q=k*4;raw[q]*=.20;raw[q+1]*=.20;raw[q+2]*=.24;shade[k]=max(raw[q],raw[q+1],raw[q+2])}}
 const {W,visit:Q}=w,t=mod(w.now,JOURNEY),u=Q?w.now-Q.t0:0;
 // Smoke from the other chimneys: puffs grow, lean back and fade.
 for(let i=0;i<VILLAGE.length;i++){
  const [m,X,smoke]=VILLAGE[i],h=HOUSES[m].chim,x=seen(w,4,X+h[0]*BIG),y=STREET-h[1]*BIG;
  // Nobody keeps a fire burning when Santa is about to come down.
  const fire=smoke*(Q&&Q.i===i?1-smooth(0,.7,u):w.visits.some(q=>q.i===i)?0:1);if(!fire||x<-160||x>W+260)continue;
  for(let p=0;p<8;p++){const v=mod(t/5+p/8,1),s=hash(i,p);glow(w,x-60*v*v-22*v*sin(v*6+i*2+a*3),y-8-120*v,15+30*v,[150,166,206],fire*.62*smooth(0,.10,v)*(1-v)*(.8+.4*s))}
 }
 // Santa at work: soot when he goes in and out, and coloured light in the windows meanwhile.
 if(Q){
  for(const [at,len,big] of [[Q.DOWN+.25,1.2,.8],[Q.POP-.08,1.5,1.2]]){const v=(u-at)/len;if(v>0&&v<1)for(let p=0;p<8;p++){const g=p*TAU/8;glow(w,w.rim[0]+cos(g)*66*big*sqrt(v),w.rim[1]-6-44*big*v+sin(g)*22*big*sqrt(v),20+24*v,[176,160,168],.62*(1-v)*big)}}
  const work=pulse(Q.HID-.1,Q.HID+.2,Q.POP,Q.POP+.5,u);
  if(work>.01){const [m,X]=VILLAGE[Q.i];HOUSES[m].win.forEach(([x,y],i)=>glow(w,seen(w,4,X+x*BIG),STREET-y*BIG,76,BULBS[floor(u*6+i)%4],work*.8))}
 }
 // Lamps, and the red nose that shows the way.
 for(const l of w.lights)if(l.big){const x=seen(w,l.layer,l.x);if(x>-140&&x<W+140)glow(w,x,l.y,l.layer===4?112:74,[255,176,80],.40+.05*sin(l.n*3*a+l.p*TAU))}
 glow(w,w.nose[0],w.nose[1],54,[255,44,34],.40+.10*sin(80*a))
}
function particles(w,put,a){
 const {cells,raw,top,cols:C,rows:R,cw,ch,W,d,v,visit:Q}=w,t=mod(w.now,JOURNEY),T=t*TAU/JOURNEY,u=Q?w.now-Q.t0:0;
 const free=(x,y,layer)=>{const i=floor(x/cw),j=floor(y/ch);return i>=0&&j>=0&&i<C&&j<R&&top[j*C+i]===layer};
 for(const [x,y,p,n] of w.stars)if(free(x,y,0)){const b=.45+.55*sin(n*T+p*TAU);if(b>.1)put(x,y,p>.8?43:46,210*b,222*b,255*b)}
 // Strings of lights on roofs and trees.
 for(const l of w.lights){
  if(l.big)continue;const x=seen(w,l.layer,l.x);if(x<0||x>W)continue;if(!free(x,l.y,l.layer+1))continue;
  const b=.35+.65*smooth(-.4,.5,sin(l.n*T*2+l.p*TAU));put(x,l.y,b>.75?64:b>.5?111:43,l.c[0]*b+20,l.c[1]*b+20,l.c[2]*b+20,true)
 }
 for(const [x,y,m,n] of w.eyes){const i0=Math.round(x/cw-m/2),j0=Math.round(y/ch-n/2);for(let j=0;j<n;j++)for(let i=0;i<m;i++){const X=i0+i,Y=j0+j;if(X>=0&&X<C&&Y>=0&&Y<R&&top[Y*C+X]===9)cells[(Y*C+X)*4+3]=32}}
 // Golden dust behind the runners: it stays in the air while the sleigh flies away.
 const [hx,hy]=w.hull;
 for(let i=0;i<400;i++){
  const v=mod(t/2.4+i*.61803,1),age=v*2.4,h=hash(i,1),gone=d-travelled(w,w.now-age),then=pacing(w,w.now-age),x=hx-120+hash(i,4)*170*(1-h)-gone*(.45+.45*h),y=hy-3-20*hash(i,6)+age*(8+24*h)+7*sin(age*5+i),b=(1-v)**1.2*(.55+.45*sin(i*7+t*TAU*2))*(.25+.75*then);
  if(b>.10)put(x,y,b>.62?120:b>.36?43:46,255*b+20,206*b+10,96*b)
 }
 for(const [x,y,age] of w.hits)for(let i=0;i<5;i++){const g=i*.7-.4,b=1-age/.24;put(x-(140+90*i)*age,y+8+sin(g)*110*age,b>.5?43:46,255*b,214*b,120*b)}
 // The leap leaves sparks too.
 if(Q)for(const [t0,t1] of [[Q.JUMP,Q.LAND],[Q.BACK,Q.HOME]])if(u>t0&&u<t1+.8)for(let i=0;i<46;i++){
  const q=t0+(t1-t0)*i/46,age=u-q;if(age<0||age>.8)continue;const s=santaNow(Q,q,[hx+108*TEAM,hy-106*TEAM],w.rim),b=1-age/.8,g=hash(i,9)*TAU;
  put(s.x+cos(g)*18+18*age*cos(g),s.y-14+sin(g)*28+50*age,b>.6?120:b>.3?43:46,255*b,224*b,130*b)
 }
 // Splash of a snowball, and the burst where a present opens its parachute.
 for(const {x,y,v} of w.fx)for(let i=0;i<22;i++){const g=i*2.4,s=60+90*hash(i,2),b=1-v/.7;put(x+cos(g)*s*v*1.2,y+sin(g)*s*v*.8-70*v+190*v*v,b>.6?64:b>.3?42:46,235*b+20,242*b+13,255*b,true)}
 for(const q of w.gifts){
  if(q.phase===2&&q.s<.6){const b=1-q.s/.6;for(let i=0;i<16;i++){const g=i*TAU/16,s=24+130*q.s*(i%2?1:.7);put(q.X+cos(g)*s,q.Y+sin(g)*s*.8,i%2?120:43,255*b,230*b,130*b,true)}}
  if(q.phase===1)for(let i=1;i<8;i++){const k=q.k-i*.022,{from,x,y,arc}=q.q,b=1-i/8;if(k>0)put(mix(from[0],x,k),mix(from[1],y,k)-arc*4*k*(1-k),i<4?120:46,255*b,210*b,110*b)}
 }
 // A small star answers a click at once.
 if(w.mark){const e=w.tick-w.mark.at;if(e<0||e>1.2)w.mark=null;else{const b=1-e/1.2,n=1+floor(e*5);for(const [X,Y,g] of [[0,0,64],[-n,0,45],[n,0,45],[-n-1,0,45],[n+1,0,45],[0,-n,124],[0,n,124]])put(w.mark.x+X*cw,w.mark.y+Y*ch,g,255*b,226*b,120*b,true)}}
 // Snow, over everything.
 const wide=W+120;
 for(const f of w.flakes){
  const x=mod(f.x-d/LOOP*f.go*wide-t/JOURNEY*f.gust*wide+(10+8*f.z)*sin(f.n*T+f.p),wide)-60,y=mod(f.y+t/JOURNEY*f.falls*H,H),b=[.42,.70,1][f.z],i=floor(x/cw),j=floor(y/ch);if(i<0||i>=C||j>=R)continue;
  const k=j*C+i;if(raw[k*4+3]<5&&(f.z<2||w.shade[k]>150))continue;put(x,y,f.z===2?120:f.z?43:46,214*b+20,226*b+20,255*b,f.z>0);
  // At full speed the wind draws the near flakes into streaks.
  if(f.z&&v>.4)for(let e=1;e<=f.z*2;e++){const q=b*(v-.3)*(.8-.17*e);put(x+e*cw,y,45,190*q,206*q,255*q)}
 }
}
const routes=()=>({});
const THEME={
 layout,models,routes,pose,ambient,particles,meshes:{},frontZ:2600,
 light:{shafts:0,caustics:0,horizon:0,sway:0,shimmer:0,glitter:0},
 dust:{density:0}
};
