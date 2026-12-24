// A travelling film of 120 s. The sleigh stays on screen and the world slides under it in layers:
// what is far away moves slowly, what is near moves fast. Every layer moves in whole letters, so the
// letters travel with the houses instead of boiling in place. Twice per film the sleigh stops over
// a chimney without smoke.
const BRAKE=22,HOLD=25,LEAVE=37,CRUISE=40;
// Distance covered by the houses and speed (0 to 1) after t seconds.
function trip(t){
 t=mod(t,JOURNEY);const n=floor(t/HALF),u=t-n*HALF,ease=x=>x/2+sin(PI*x/3)*1.5/PI,part=v=>(1+cos(PI*v/3))/2;
 const s=u<BRAKE?u:u<HOLD?BRAKE+ease(u-BRAKE):u<LEAVE?BRAKE+1.5:u<CRUISE?BRAKE+1.5+(u-LEAVE)-ease(u-LEAVE):u-15;
 return {n,u,d:s*SPEED+n*LOOP/2,v:u<BRAKE||u>=CRUISE?1:u<HOLD?part(u-BRAKE):u<LEAVE?0:1-part(u-LEAVE)}
}

// THE WORLD. x in pixels of its own layer. smoke: Santa only visits the houses without it.
const VILLAGE=[[0,560,1],[2,1480,1],[4,2420,1],[1,STOP-HOUSES[1].chim[0],0],[0,4300,1],[3,5230,1],[2,6130,1],[4,7030,1],[1,7960,1],[0,8880,1],[3,STOP+LOOP/2-HOUSES[3].chim[0],0],[2,10760,1],[4,11680,1],[1,12560,1]];
const VISITED=[VILLAGE[3],VILLAGE[10]];
const STREET_THINGS=[['fence',1030],['lamp',1190],['bush',1960],['candy',2090],['lamp',2790],['fence',2900],['lamp',3800],['bush',3900],['fence',4740],['candy',4860],['lamp',5660],['bush',5760],['fence',6560],['lamp',6680],['candy',7490],['bush',7600],['lamp',8380],['fence',8500],['lamp',9360],['candy',9470],['fence',10260],['lamp',10380],['bush',11170],['lamp',11290],['fence',12130],['candy',12250],['lamp',13010],['bush',13120]];
const NEAR_THINGS=[['fir',700,1022],['manA',1180,1040],['manB',3130,1040],['fir',5150,1024],['manC',5480,1042],['manA',7560,1040],['fir',7830,1022],['manB',9080,1042],['fir',11040,1024],['manC',11330,1040],['fir',13420,1022],['manB',13690,1040],['manA',15280,1042]];
// Children, always in the near layer. The first of each kind plays while the sleigh is stopped.
const ANGELS=[4230,10250],FIGHTS=[12330,2150],WAVES=[6480,8420,14560];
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
 lay(w,S.clouds,'cloudA',620,120);lay(w,S.clouds,'cloudB',1980,72,.9);lay(w,S.clouds,'cloudA',3180,148,.8);
 lay(w,S.hills,'hills',0,664);lay(w,S.wood,'woodA',0,768);lay(w,S.wood,'woodB',1920,768);
 const r=rng(99);for(let i=0;i<9;i++)r();const len=S.pines.cols*cw;
 for(let i=0,x=0;x<len-120;i++){lay(w,S.pines,['pineA','pineB','pineC'][floor(r()*3)],x,STREET-10+r()*12,.88+.2*r());x+=150+230*r()}
 snowfield(w,S.street,900,7,[176,200,250],[78,106,174],[36,56,112],3);
 for(const [n,x] of STREET_THINGS)lay(w,S.street,n,x,STREET+4);
 for(const [n,x] of VILLAGE)lay(w,S.street,'house'+n,x,STREET);
 snowfield(w,S.near,SNOW,9,[250,252,255],[118,148,212],[48,72,138],8);
 for(const [n,x,y] of NEAR_THINGS)lay(w,S.near,n,x,y);
 const DIM={clouds:.75,hills:.85,wood:.82,pines:.85,street:.96,near:.90};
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
 for(const [n,X,,] of VILLAGE){
  const h=HOUSES[n],a=h.half,y0=STREET-h.wall;let k=n;
  if(h.roof){const m=floor(Math.hypot(a,h.roof)/25);for(const s of [-1,1])for(let i=0;i<m;i++){const u=(i+.3)/m;lamp(4,X+s*(a+4)*(1-u),y0+30-h.roof*u,BULBS[k++%4])}}
  const m=floor(a*2/28);for(let i=0;i<=m;i++){const u=i/m;if(h.roof&&(i===0||i===m))continue;lamp(4,X-a+2*a*u,y0+(h.roof?6:22)+(h.roof?14:6)*sin(PI*mod(u*3,1)),BULBS[k++%4])}
 }
 for(const [n,x] of STREET_THINGS)if(n==='lamp')lamp(4,x,STREET-198,WARM,1);
 for(const [n,x,y] of NEAR_THINGS)if(n==='fir'){for(let i=0;i<22;i++){const u=.10+.84*(i+.5)/22;lamp(5,x+sin(i*2.4+1)*u*70,y-250+u*228,BULBS[i%4])}lamp(5,x,y-262,WARM,1)}
 // Snow: three depths. Near flakes are bigger and drift more when the sleigh runs.
 w.flakes=[];const wide=W+120;for(let i=0;i<W*.20;i++){const z=r()<.5?0:r()<.62?1:2,run=[.35,.85,1.55][z];w.flakes.push({x:r()*wide,y:r()*H,z,p:r()*TAU,falls:[5,8,12][z]+floor(r()*3),go:Math.round(LOOP*run/wide),gust:1+floor(r()*2),n:floor(14+r()*16)})}
 w.tosses=[]
}
// How many letters each layer has moved, so that anything can be pinned to it.
function scroll(w,time,t){
 const {L,cw}=w;w.moved=w.strips.map(l=>Math.round((l.wind?t.d*0+mod(time,JOURNEY)/JOURNEY*l.len:t.d*l.go/LOOP-(l.name==='street'?L.chimney:l.name==='near'?L.play:0))/cw))
}
// Screen x of a place in a layer: the copy that is nearest to the middle of the screen.
function seen(w,layer,x){const len=w.strips[layer].cols*w.cw,q=x-w.moved[layer]*w.cw;return w.W/2+mod(q-w.W/2+len/2,len)-len/2}

// THE BRUSH. Frame: where the puppet stands, scale, turn and mirror. Everything below is drawn in
// the coordinates of the puppet, straight into the buffer of 2 x 2 samples per letter.
const PEN={w:null,x:0,y:0,s:1,c:1,n:0,m:1,clip:1e9,light:1,z:1000};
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
 let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9;for(const [x,y] of [[l,t],[r,t],[l,b],[r,b]]){const X=ox+x*A+y*Cx,Y=oy+x*B+y*D;x0=min(x0,X);x1=max(x1,X);y0=min(y0,Y);y1=max(y1,Y)}
 const i0=max(0,floor(x0/gx)),i1=min(w.width-1,floor(x1/gx)),j0=max(0,floor(y0/gy)),j1=min(w.height-1,floor(min(y1,PEN.clip)/gy));
 for(const [x,y,a,b] of EYES[name]||[]){const Y=oy+x*B+y*D;if(Y<PEN.clip)w.eyes.push([ox+x*A+y*Cx,Y,S>.8?a:1,S>.8?b:1])}
 const n=max(1,min(4,Math.ceil(q/S*.75))),e=1/(n*n),gain=light*PEN.light,rgb=w.rgb,z=w.depth;
 for(let j=j0;j<=j1;j++){
  if((j+.5)*gy>PEN.clip)continue;
  for(let i=i0;i<=i1;i++){
   let R=0,G=0,U=0,a=0;
   for(let v=0;v<n;v++)for(let u=0;u<n;u++){
    const X=(i+(u+.5)/n)*gx-ox,Y=(j+(v+.5)/n)*gy-oy,tx=(X*ia+Y*ib+ax)*q,ty=(X*ic+Y*id+ay)*q;if(tx<0||ty<0||tx>=W1||ty>=H1)continue;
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

// REINDEER. phase counts strides; the body is 210 px long.
const FUR=[190,134,88],SHIN=[232,196,154],HOOF=[150,116,104],LEATHER=[232,30,44],BRASS=[255,206,84];
function deerLeg(x,y,hind,phase,far,amp){
 const f=phase*TAU,s=sin(f),fold=max(0,cos(f)),a=(hind?-.28:.34)+(hind?.86:.92)*amp*s,b=a-(hind?.34:.10)-(hind?1.0:1.35)*amp*fold-(hind?0:.25*amp*max(0,-s)),l=far?.60:1;
 const [kx,ky]=reach(x,y,a,hind?58:52),[fx,fy]=reach(kx,ky,b,hind?72:62),[hx,hy]=reach(fx,fy,b+.5,13);
 limb(x,y,hind?25:19,kx,ky,hind?12:11,FUR,0,l);limb(kx,ky,10,fx,fy,6.5,SHIN,0,l);limb(fx,fy,7,hx,hy,8,HOOF,0,far?.8:1.2)
}
function drawDeer(x,y,phase,amp,turn,lead,nod){
 layer();
 const rock=.055*amp*sin(phase*TAU+.6);frame(x,y,1,turn+rock);
 deerLeg(-66,2,1,phase+.60,1,amp);deerLeg(72,8,0,phase+.12,1,amp);
 layer();stamp('deer',0,0);
 stamp('deerHead',70,-82,nod-rock*.8);
 deerLeg(-74,0,1,phase+.50,0,amp);deerLeg(66,10,0,phase,0,amp);
 if(lead){const c=cos(nod-rock*.8),s=sin(nod-rock*.8),nx=70+82*c+3*s,ny=-82+82*s-3*c;limb(nx,ny,11,nx,ny,11,[255,54,44],0,1.35);PEN.w.nose=spot(nx,ny)}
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
 const part=()=>{if(s>.75)layer()};part();frame(x,y,s,lean);stamp('santaBody',0,0);part();
 const hx=8,hy=-156;capTail(hx-34*flip,hy-68,78,19,COAT,wind,t,15,flip<0?1:-1);
 stamp('santaHead',hx,hy,nod,1,turning(flip));
 // Near arm: the present is held over the mitten.
 part();const near=arm(-12,-90,nu,nf,1),hand=spot(...near);if(gift){frame(hand[0],hand[1],s);stamp(gift,0,-20)}
 return {hold,hand}
}

// THE ELF sits among the presents. near arm, far arm (upper, fore), lean, head flip.
const ELF=[92,206,112],ELF2=[32,150,78];
const MINE=[.55,1.75,.75,1.7,0,1],WIND=[-1.9,-2.5,.75,1.7,-.16,1],TOSS=[1.9,1.5,.75,1.7,.14,1],DIG=[-1.2,-.6,-.9,-.5,-.18,-1],CHEER=[1.9,2.5,-1.9,-2.4,0,1];
function drawElf(x,y,p,wind,t,gift){
 const [nu,nf,fu,ff,lean,flip]=p,arm=(sx,u,f,l)=>{const [ex,ey]=reach(sx,-52,u,27),[hx,hy]=reach(ex,ey,f,27);limb(sx,-52,13,ex,ey,11,ELF2,0,l*1.2);limb(ex,ey,11,hx,hy,10,ELF2,0,l*1.2);limb(hx,hy,9.5,...reach(hx,hy,f,5),9,[255,204,166],0,l);return reach(hx,hy,f,8)};
 layer();frame(x,y,1,lean);arm(12,fu,ff,.75);limb(0,-4,28,2,-46,22,ELF2,0,1.15);limb(-24,-14,5,26,-12,5,[70,44,30],1);limb(-16,-62,9,18,-62,9,[232,208,150]);
 capTail(-20*flip,-128,46,14,ELF2,wind,t+1.3,8,flip<0?1:-1);stamp('faceE',2,-92,.03*sin(t),.96,turning(flip));
 layer();const hand=spot(...arm(-8,nu,nf,1));if(gift){layer();frame(hand[0],hand[1]);stamp(gift,8,-14,0,.92)}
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
 stamp(face,3,-84,turn,1.02);limb(-16,-58,8,18,-57,8,wrap);limb(-16,-56,7,-30,-38+4*sin(PEN.w.beat*9),6.5,wrap);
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

// THE STOP. Everything Santa does, in seconds of each half of the film.
const UP=25.5,JUMP=26.5,LAND=27.55,DOWN=28.4,HID=29.1,POP=32.2,RIM=32.7,BACK=33.5,HOME=34.6,SAT=35.3,CATCH=19.3,GIVE=18.4;
const SANTA_KEYS=[[4,SEAT],[4.6,HO],[7,HO],[7.7,SEAT],[17.9,SEAT],[18.4,LOOK],[CATCH+.05,LOOK],[CATCH+.7,LAP],[UP,LAP],[UP+.6,STAND],[JUMP-.02,CROUCH],[JUMP+.25,FLY],[LAND-.15,FLY],[LAND+.12,CROUCH],[LAND+.5,STAND],[DOWN,STAND],[DOWN+.25,SLIDE],[POP,SLIDE],[RIM+.1,DONE],[RIM+.45,DONE],[BACK-.02,CROUCH],[BACK+.25,FLY],[HOME-.15,FLY],[HOME+.1,CROUCH],[SAT,SEAT],[48,SEAT],[48.6,HO],[51,HO],[51.7,SEAT]];
const ELF_KEYS=[[17.6,MINE],[GIVE-.12,WIND],[GIVE+.10,TOSS],[GIVE+.6,TOSS],[19.7,DIG],[20.5,DIG],[21.2,MINE],[HOME-.2,MINE],[HOME+.2,CHEER],[36.6,CHEER],[37.2,MINE],[52,MINE],[52.5,CHEER],[54.5,CHEER],[55.1,MINE]];
const GIFTS=['giftA','giftB','giftC'],SMALL=.58;
function santaNow(w,u,seat,rim){
 const p=keyed(u,SANTA_KEYS),tall=standing(p);
 // On his seat the feet are behind the rim of the sleigh.
 const feet=[seat[0],seat[1]+36];
 if(u<UP||u>=SAT)return {x:seat[0],y:seat[1],s:1,p,clip:1e9,front:false};
 if(u<JUMP||u>=HOME){const k=u<JUMP?smooth(UP,UP+.6,u):1-smooth(HOME+.1,SAT,u);return {x:seat[0],y:mix(seat[1],feet[1]-tall,k),s:1,p,clip:1e9,front:false}}
 if(u<LAND||u>=BACK){
  const out=u<LAND,q=out?(u-JUMP)/(LAND-JUMP):1-(u-BACK)/(HOME-BACK),s=mix(1,SMALL,smooth(0,.9,q)),x=mix(feet[0],rim[0],q),y=mix(feet[1],rim[1],q)-(out?150:135)*4*q*(1-q);
  return {x,y:y-tall*s,s,p,clip:1e9,front:out||q>.22,air:1}
 }
 const deep=smooth(DOWN+.1,HID,u)*(1-(1-(1-sat((u-POP)/(RIM-POP)))**2)),over=u>POP?16*sin(PI*sat((u-RIM+.15)/.4)):0;
 return {x:rim[0],y:rim[1]-tall*SMALL+deep*150-over,s:SMALL,p,clip:rim[1]+2,front:true,inside:u>HID&&u<POP}
}

// A click: the elf throws a present there. It opens a parachute, comes down and stays in the snow.
const WINDUP=.28,FLIGHT=.85;
function tosses(w,time,t,hand){
 const near=LOOP*NEARER,went=x=>{const v=trip(x);return v.d*NEARER+floor(x/JOURNEY)*near};
 for(const g of w.gestures)if(!g.seen){g.seen=true;w.tosses.push({at:time,x:g.x,y:min(g.y,1040),kind:GIFTS[floor(hash(g.x,g.y)*3)],ground:1026+22*hash(g.y,2)});if(w.tosses.length>12)w.tosses.shift()}
 w.tosses=w.tosses.filter(q=>{
  const u=time-q.at;if(u<0||u>110)return false;
  if(u<WINDUP){q.from=hand.slice();q.phase=0;return true}
  if(!q.from)q.from=hand.slice();
  if(u<WINDUP+FLIGHT){const k=(u-WINDUP)/FLIGHT;q.X=mix(q.from[0],q.x,k);q.Y=mix(q.from[1],q.y,k)-150*4*k*(1-k);q.turn=k*TAU;q.phase=1;return true}
  const open=q.at+WINDUP+FLIGHT,v=time-open,fall=max(0,(q.ground-24-q.y)/92),X=q.x-(went(time)-went(open));
  q.phase=v<fall?2:3;q.land=open+fall;q.X=X+(v<fall?16*sin(v*2.1)*smooth(0,1,v)*smooth(fall,fall-.6,v):0);q.Y=v<fall?q.y+92*v:q.ground-24;q.turn=v<fall?.16*sin(v*2.1+1)*smooth(0,1,v):0;return q.X>-140
 })
}
const joy=(w,x,time)=>{let v=0;for(const q of w.tosses)if(q.phase===3&&abs(q.X-x)<430)v=max(v,pulse(0,.4,4,4.8,time-q.land));return v};

function pose(w,time,now,feed,a){
 if(!w.strips)build(w);
 PEN.w=w;PEN.clip=1e9;PEN.light=1;w.noise.set(w.still);
 const {L}=w,t=trip(time),{u,v}=t,T=mod(time,JOURNEY)*TAU/JOURNEY,phase=mod(t.d/90+mod(time,JOURNEY)*.35,JOURNEY);w.trip=t;w.beat=mod(time,DURATION);
 scroll(w,time,t);w.fx=[];w.eyes=[];w.prints=[];PEN.z=1000;
 // The sleigh floats: slow heave, a little roll, nose up when it leaves.
 const heave=8*sin(60*T)+4*sin(37*T),roll=.022*sin(60*T-1.1)-.045*pulse(37,38.2,39.5,41,u)+.03*pulse(22,23.2,24.2,25.4,u),sx=L.sleigh.x+6*sin(22*T),sy=L.sleigh.y+heave;
 w.hull=[sx,sy];const onHull=(x,y)=>{frame(sx,sy,1,roll);return spot(x,y)},flap=T*250;
 const seat=onHull(108,-106),elfAt=onHull(-54,-122),X=STOP+t.n*LOOP/2,rim=[seen(w,4,X),STREET-350],S=santaNow(w,u,seat,rim);
 S.y-=u>UP&&u<SAT?0:3*abs(sin(phase*PI))*v+(S.p[3]>1.2&&S.p[4]>2.1&&S.p[2]>0?4*abs(sin(u*9)):0);w.santa=S;w.rim=rim;
 // Children of the near layer.
 {
  const beat=mod(time,JOURNEY);
  for(const x of ANGELS){const X=seen(w,5,x);if(abs(X-w.W/2)<w.W/2+160)drawAngel(X,1000,.5-.5*cos(beat*TAU/2.5))}
  for(const x of FIGHTS){const X=seen(w,5,x);if(abs(X-w.W/2)<w.W/2+420)snowFight(w,X,beat,time)}
  WAVES.forEach((x,i)=>{const X=seen(w,5,x);if(abs(X-w.W/2)>w.W/2+160)return;const h=abs(sin(beat*PI*1.25+i)),p=HURRAY.slice();p[0]+=.35*sin(beat*TAU*1.5);p[2]-=.35*sin(beat*TAU*1.5+1);p[4]+=.5*h;p[5]-=.7*h;p[6]+=.4*h;p[7]-=.8*h;drawKid(i%3,X,1050,p,1,0,22*h,-.18)})
 }
 // Presents, elf, Santa and sleigh, from back to front.
 frame(sx,sy,1,roll);stamp('pile',-150,-104);
 // The elf answers clicks at once, whatever he was doing.
 let e=keyed(u,ELF_KEYS);for(const q of w.tosses){const k=time-q.at;if(k<.9){const s=pulse(0,WINDUP*.7,WINDUP,WINDUP+.10,k),g=pulse(WINDUP,WINDUP+.10,.55,.9,k);e=e.map((o,i)=>mix(mix(o,WIND[i],s),TOSS[i],g))}}
 const cheer=e[0]>1.6&&e[2]<-1?7*abs(sin(u*8)):0,busy=u>GIVE&&u<20.4,own=GIFTS[t.n%3],next=GIFTS[(t.n+1)%3];
 const hand=drawElf(elfAt[0],elfAt[1]-cheer-2*abs(sin(phase*PI))*v,e,.25+.75*v,flap,busy?null:u<GIVE?own:next);
 tosses(w,time,t,hand);
 const has=u>=CATCH&&u<HID?own:null,draw=()=>{PEN.clip=S.clip;S.hands=drawSanta(S.x,S.y,S.s,S.p,(S.air?.9:v)*(S.front?.8:1),flap*.92,has);PEN.clip=1e9};
 if(!S.front)draw();
 layer();frame(sx,sy,1,roll);stamp('sleigh',0,0);
 // The present that the elf throws to Santa.
 if(u>=GIVE&&u<CATCH){
  const k=(u-GIVE)/(CATCH-GIVE);if(!w.palm||w.palm.key!==t.n)w.palm={key:t.n,p:[elfAt[0]+42,elfAt[1]-86]};
  const q=[seat[0]-52,seat[1]-190];frame(mix(w.palm.p[0],q[0],k),mix(w.palm.p[1],q[1],k)-74*4*k*(1-k),1,-k*TAU);stamp(own,0,0);w.gift=[PEN.x,PEN.y]
 }else w.gift=null;
 // Reindeer, one after the other on a long wave. The one in front has the red nose.
 const herd=[],amp=.34+.66*v;
 for(let i=0;i<L.deer;i++){const x=sx+L.first+i*L.gap+5*sin(22*T-i*.7),y=sy-heave-156+9*sin(60*T-1.0-i*.95)+6*amp*sin(phase*TAU+1+i*1.9);herd.push([x,y,.03*sin(60*T-2-i*.95)])}
 herd.forEach(([x,y,r],i)=>drawDeer(x,y,phase+i*.31,amp,r,i===L.deer-1,.07*sin(phase*TAU+i*1.9)+.04*sin(31*T+i)));
 frame(0,0);
 const rope=(p,q,sag,r=3.2)=>{const pts=[];for(let i=0;i<=8;i++){const k=i/8;pts.push([mix(p[0],q[0],k),mix(p[1],q[1],k)+sag*4*k*(1-k),r])}chain(pts,LEATHER,1)};
 const part=(i,x,y)=>{const [X,Y,r]=herd[i];return [X+x*cos(r)-y*sin(r),Y+x*sin(r)+y*cos(r)]};
 let from=onHull(254,-138);frame(0,0);
 for(let i=0;i<L.deer;i++){const to=part(i,0,5);rope(from,to,5+4*(1-v));const m=[mix(from[0],to[0],.36),mix(from[1],to[1],.36)+5];limb(...m,9,...m,9,BRASS);limb(...m,3.5,...m,3.5,[20,14,20],1);from=part(i,106,-10)}
 const grip=S.front||u>UP&&u<SAT?onHull(214,-150):S.hands.hold;frame(0,0);rope(grip,part(0,-98,-34),10+26*(1-v));rope(grip,part(0,-102,-12),16+30*(1-v));
 if(S.front)draw();
 for(const q of w.tosses){if(!q.phase)continue;layer();if(q.phase===2){frame(q.X,q.Y,smooth(0,.35,time-q.at-WINDUP-FLIGHT),q.turn);stamp('chute',0,-26)}frame(q.X,q.Y,1,q.phase===3?0:q.turn);stamp(q.kind,0,0)}
}
// Two children, six seconds: one is hit, the other ducks.
function snowFight(w,X,beat,time){
 layer();const t=mod(beat,6),glad=joy(w,X,time),A=X-215,B=X+215,y=1052,F=.62;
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
  const k=j*C+i,q=k*4;if(top[k]<5||top[k]===9)continue;const v=dip((i+.5)*cw,(j+.5)*ch);if(!v)continue;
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
  const k=j*C+i,q=k*4;if(raw[q+3]<5){top[k]=9;continue}
  let r=0,g=0,b=0,open=1,kind=5,col=i,won=0;
  for(let n=5;n>=0;n--){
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
  if(won>3&&(i&&raw[q-1]<5||i<C-1&&raw[q+7]<5||j&&raw[q-4*C+3]<5||j<R-1&&raw[q+4*C+3]<5)){r*=.22;g*=.22;b*=.28}
  top[k]=won;noise[k]=grain[j*1024+(col&1023)];raw[q]=clamp8(r);raw[q+1]=clamp8(g);raw[q+2]=clamp8(b);raw[q+3]=kind;shade[k]=max(raw[q],raw[q+1],raw[q+2])
 }
 for(const p of w.prints)pressed(w,p);
 // Dark lines between puppets, and between their parts.
 const z=w.zed||(w.zed=new Float32Array(C*R)),D=w.depth,N=w.width;
 for(let j=0,k=0;j<R;j++)for(let i=0;i<C;i++,k++){if(top[k]!==9){z[k]=0;continue}const o=2*(j*N+i);z[k]=max(D[o],D[o+1],D[o+N],D[o+N+1])}
 for(let j=1;j<R-1;j++)for(let i=1,k=j*C+1;i<C-1;i++,k++){const d=z[k];if(d&&(z[k-1]>d||z[k+1]>d||z[k-C]>d||z[k+C]>d)){const q=k*4;raw[q]*=.20;raw[q+1]*=.20;raw[q+2]*=.24;shade[k]=max(raw[q],raw[q+1],raw[q+2])}}
 const {W,trip:{n,u}}=w,t=mod(w.tick,JOURNEY);
 // Smoke from the other chimneys: puffs grow, lean back and fade.
 for(let i=0;i<VILLAGE.length;i++){
  const [m,X,smoke]=VILLAGE[i],h=HOUSES[m].chim,x=seen(w,4,X+h[0]),y=STREET-h[1];if(!smoke||x<-120||x>W+260)continue;
  for(let p=0;p<9;p++){const v=mod(t/6+p/9,1),s=hash(i,p);glow(w,x-70*v*v-26*v*sin(v*6+i*2+a*3),y-10-150*v,15+34*v,[150,166,206],.62*smooth(0,.10,v)*(1-v)*(.8+.4*s))}
 }
 // Santa at work: soot when he goes in and out, and coloured light in the windows meanwhile.
 for(const [at,len,big] of [[DOWN+.35,1.5,.8],[POP-.12,1.9,1.2]]){const v=(u-at)/len;if(v>0&&v<1)for(let p=0;p<8;p++){const g=p*TAU/8+n;glow(w,w.rim[0]+cos(g)*62*big*sqrt(v),w.rim[1]-6-44*big*v+sin(g)*22*big*sqrt(v),20+24*v,[176,160,168],.62*(1-v)*big)}}
 const work=pulse(HID,HID+.4,POP-.1,POP+.5,u);
 if(work>.01){const [m,X]=VISITED[n];HOUSES[m].win.forEach(([x,y],i)=>glow(w,seen(w,4,X+x),STREET-y,64,BULBS[floor(u*5+i)%4],work*.75))}
 // Lamps, and the red nose that shows the way.
 for(const l of w.lights)if(l.big){const x=seen(w,l.layer,l.x);if(x>-140&&x<W+140)glow(w,x,l.y,l.layer===4?112:74,[255,176,80],.40+.05*sin(l.n*3*a+l.p*TAU))}
 glow(w,w.nose[0],w.nose[1],96,[255,44,34],.62+.16*sin(80*a))
}
function particles(w,put,a){
 const {cells,raw,top,cols:C,rows:R,cw,ch,W,trip:{d,v,u}}=w,t=mod(w.tick,JOURNEY),T=t*TAU/JOURNEY;
 const free=(x,y,layer)=>{const i=floor(x/cw),j=floor(y/ch);return i>=0&&j>=0&&i<C&&j<R&&top[j*C+i]===layer};
 for(const [x,y,p,n] of w.stars)if(free(x,y,0)){const b=.45+.55*sin(n*T+p*TAU);if(b>.1)put(x,y,p>.8?43:46,210*b,222*b,255*b)}
 // Strings of lights on roofs and trees.
 for(const l of w.lights){
  if(l.big)continue;const x=seen(w,l.layer,l.x);if(x<0||x>W)continue;if(!free(x,l.y,l.layer+1))continue;
  const b=.35+.65*smooth(-.4,.5,sin(l.n*T*2+l.p*TAU));put(x,l.y,b>.75?64:b>.5?111:43,l.c[0]*b+20,l.c[1]*b+20,l.c[2]*b+20,true)
 }
 for(const [x,y,m,n] of w.eyes){const i0=Math.round(x/cw-m/2),j0=Math.round(y/ch-n/2);for(let j=0;j<n;j++)for(let i=0;i<m;i++){const X=i0+i,Y=j0+j;if(X>=0&&X<C&&Y>=0&&Y<R&&top[Y*C+X]===9)cells[(Y*C+X)*4+3]=32}}
 // Golden dust behind the runners.
 const [hx,hy]=w.hull;
 for(let i=0;i<190;i++){
  const v=mod(t/2.5+i*.61803,1),age=v*2.5,h=hash(i,1),run=trip(t-age),gone=mod(d-run.d+LOOP/2,LOOP)-LOOP/2,x=hx-226+hash(i,4)*330*(1-h)-gone*(1.0+.5*h),y=hy-4-34*hash(i,6)+age*(10+26*h)+7*sin(age*5+i),b=(1-v)**1.3*(.55+.45*sin(i*7+t*TAU*2))*(.35+.65*run.v);
  if(b>.10)put(x,y,b>.62?42:b>.36?43:46,255*b+20,206*b+10,96*b)
 }
 // The leap leaves sparks too.
 for(const [t0,t1] of [[JUMP,LAND],[BACK,HOME]])if(u>t0&&u<t1+.8)for(let i=0;i<46;i++){
  const q=t0+(t1-t0)*i/46,age=u-q;if(age<0||age>.8)continue;const s=santaNow(w,q,[hx+108,hy-106],w.rim),b=1-age/.8,g=hash(i,9)*TAU;
  put(s.x+cos(g)*26*s.s+18*age*cos(g),s.y-20*s.s+sin(g)*40*s.s+50*age,b>.6?42:b>.3?43:46,255*b,224*b,130*b)
 }
 // Splash of a snowball, and the burst where a present opens its parachute.
 for(const {x,y,v} of w.fx)for(let i=0;i<22;i++){const g=i*2.4,s=60+90*hash(i,2),b=1-v/.7;put(x+cos(g)*s*v*1.2,y+sin(g)*s*v*.8-70*v+190*v*v,b>.6?64:b>.3?42:46,235*b+20,242*b+13,255*b,true)}
 for(const q of w.tosses){
  const e=w.tick-q.at-WINDUP-FLIGHT;if(e>0&&e<.7){const b=1-e/.7;for(let i=0;i<20;i++){const g=i*TAU/20,s=26+150*e*(i%2?1:.7);put(q.X+cos(g)*s,q.Y+sin(g)*s*.8,i%2?42:43,255*b,230*b,130*b,true)}}
  // A small star marks the spot at once, until the present gets there.
  if(q.phase<2)for(const [X,Y,g] of [[0,0,64],[-1,0,45],[1,0,45],[-2,0,45],[2,0,45],[0,-1,124],[0,1,124]]){const b=.80+.20*sin((w.tick-q.at)*18+X);put(q.x+X*cw,q.y+Y*ch,g,255*b,226*b,120*b,true)}
  if(q.phase===1)for(let i=1;i<9;i++){const k=(w.tick-q.at-WINDUP)/FLIGHT-i*.03;if(k>0)put(mix(q.from[0],q.x,k),mix(q.from[1],q.y,k)-150*4*k*(1-k),i<4?42:46,255*(1-i/9),210*(1-i/9),110*(1-i/9),true)}
 }
 // Snow, over everything.
 const wide=W+120;
 for(const f of w.flakes){
  const x=mod(f.x-d/LOOP*f.go*wide-t/JOURNEY*f.gust*wide+(10+8*f.z)*sin(f.n*T+f.p),wide)-60,y=mod(f.y+t/JOURNEY*f.falls*H,H),b=[.42,.70,1][f.z],i=floor(x/cw),j=floor(y/ch);if(i<0||i>=C||j>=R)continue;
  const k=j*C+i;if(raw[k*4+3]<5&&(f.z<2||w.shade[k]>150))continue;put(x,y,f.z===2?120:f.z?43:46,214*b+20,226*b+20,255*b,f.z>0)
 }
}
const routes=()=>({});
const THEME={
 layout,models,routes,pose,ambient,particles,meshes:{},frontZ:2600,
 light:{shafts:0,caustics:0,horizon:0,sway:0,shimmer:0,glitter:0},
 dust:{density:0}
};
