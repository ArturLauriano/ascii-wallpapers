const hash=(a,b=0)=>{const v=sin(a*127.1+b*311.7+4.7)*43758.5453;return v-floor(v)};
const window01=(a,b,c,d,x)=>smooth(a,b,x)*(1-smooth(c,d,x));
// Value of a key list [time, ...values] at t, with soft starts and stops.
function keyed(list,t){let i=0;while(i<list.length-2&&t>=list[i+1][0])i++;const a=list[i],b=list[i+1],k=smooth(a[0],b[0],t);return a.slice(1).map((v,j)=>mix(v,b[j+1],k))}

// PASSERS-BY. Everybody walks one straight line at one slow pace, from behind one corner to behind another,
// and is always seen from the same side: nobody turns.
const FOLKS=[
 {cloth:[92,100,150],legs:[74,80,124],shoes:[70,58,64],hair:[74,56,62],shirt:[236,242,255],tie:[230,64,76],bag:'case',leather:[150,92,56],hand:1,umbrella:{clear:true,color:[206,226,250]}},
 {coat:'long',cloth:[238,206,152],legs:[84,70,96],stockings:[104,82,104],shoes:[110,68,58],hair:[96,58,50],cut:'long',bag:'tote',leather:[110,82,92],shirt:[250,244,236],scarf:[226,92,84],umbrella:{clear:true,color:[206,226,250]},size:.96},
 {cloth:[70,176,120],legs:[72,92,156],shoes:[236,232,226],hair:[84,58,48],cut:'hat',felt:[255,128,66],bag:'pack',leather:[222,140,64],skin:1,shirt:[250,236,200],umbrella:{color:[64,150,255]}},
 {coat:'dress',cloth:[232,214,190],shirt:[110,150,224],skirt:[126,104,176],legs:[80,66,84],stockings:[84,70,92],shoes:[96,64,70],hair:[80,54,60],cut:'long',umbrella:{clear:true,color:[214,226,250]},size:.95},
 {coat:'long',cloth:[232,108,140],legs:[84,72,96],stockings:[250,226,214],shoes:[116,72,72],hair:[224,150,84],cut:'tail',shirt:[255,240,230],umbrella:{color:[255,206,64]},size:.96},
 {cloth:[120,130,160],legs:[86,88,120],shoes:[90,74,78],hair:[214,210,222],skin:1,shirt:[240,226,200],scarf:[80,160,170],umbrella:{color:[150,110,230]},size:.97},
 {coat:'long',cloth:[255,150,60],legs:[96,110,190],stockings:[120,150,240],shoes:[255,214,60],boots:[255,214,60],hair:[96,62,54],cut:'hat',felt:[255,170,70],shirt:[255,240,210],bag:'pack',leather:[226,70,80],umbrella:{color:[70,200,130]},size:.74}
];
// from and to: 'L' or 'R' is the side, the number is the alley (0 near, 1 middle, 2 at the end of the street).
const TRIPS=[
 {who:0,from:'L2',to:'R0',t:112,dz:.35},{who:5,from:'R0',to:'L2',t:52,dz:1.5},{who:3,from:'R2',to:'L0',t:44,dz:.4},{who:1,from:'L0',to:'R2',t:101,dz:1.1},
 {who:6,from:'R0',to:'L0',t:7,dz:.7},{who:4,from:'L0',to:'R0',t:77,dz:.5},{who:2,from:'R0',to:'L0',t:109,dz:1.0},
 {who:1,from:'L1',to:'R1',t:50,dz:1.2},{who:6,from:'R1',to:'L1',t:97,dz:2.0},{who:4,from:'R1',to:'L1',t:30,dz:.9},
 {who:2,from:'R0',to:'L0',t:23,dz:.3},{who:6,from:'L0',to:'R0',t:62,dz:.8}
];
const PACE=.63,TALL=1.10;
function tripsOf(L){
 const end=(id,dz)=>{const s=id[0]==='L'?-1:1,i=+id[1],a=L.alleys[s<0?'left':'right'][i],z=a[0]+dz*(i>1?1.2:1),edge=s<0?L.left/a[0]:i?L.right/a[0]:L.vendor.edge;return [s*(edge*z+.72),z]};
 return TRIPS.map(t=>{
  const A=end(t.from,t.dz),B=end(t.to,t.dz),dx=B[0]-A[0],dz=B[1]-A[1],total=Math.hypot(dx,dz);
  return {...t,A,B,total,time:total/PACE,view:abs(dx)>abs(dz)*1.2?'side':dz<0?'front':'back',dir:dx<0?-1:1}
 })
}
function tripAt(t,now){const e=mod(now-t.t,JOURNEY);if(e>t.time)return null;const u=e/t.time;return {X:mix(t.A[0],t.B[0],u),z:mix(t.A[1],t.B[1],u),dist:e*PACE,view:t.view,dir:t.view==='side'?t.dir:1}}
// Corners hide whoever is behind them: on each side, the last corner before that distance, or the vending machine.
function cornersFor(w,z){
 const {L}=w,cut=(list,edge)=>{let a=0;for(const q of list)if(q[0]<z)a=q[0];return a?edge/a:9},l=floor((L.vx-FOCAL*cut(L.alleys.left,L.left))*w.width/w.W),r=Math.ceil((L.vx+FOCAL*min(cut(L.alleys.right,L.right),z>L.vendor.z?L.vendor.edge:9))*w.width/w.W);
 return [max(0,l),min(w.width,r)]
}
function gate(w,z){
 const [l,r]=cornersFor(w,z);if(l<=0&&r>=w.width)return null;const key=l+'/'+r;let m=w.gates.get(key);
 if(!m){m=new Uint8Array(w.width*w.height);for(let j=0;j<w.height;j++)m.fill(1,j*w.width+l,j*w.width+r);w.gates.set(key,m)}return m
}
// Which samples of the screen see through an outline.
function maskOf(w,pts){const m=new Uint8Array(w.width*w.height);FIG.w=w;scan(pts,(j,a,b)=>m.fill(1,j*w.width+a,j*w.width+b+1));return m}

// Cloths over the counter and the door, and the red lantern: they move a little with the wind.
function awnings(w,now){
 const {L}=w,S=L.shop,X=-L.left+.10,a=now*TAU/JOURNEY,wind=i=>.5*sin(33*a+i*.8)+.3*sin(20*a-i*.5)+.2*sin(51*a+i*1.7),cloth=[78,88,212],n=6;
 stand(w,0,5.3);FIG.warm=.35;FIG.cool=0;
 const strip=(z0,z1,top,low,i,m,bowl)=>{
  const d=wind(i),A=L.see(X,top,z0),B=L.see(X,top,z1),C=L.see(X+.10*d+.03,low+.012*abs(d),z1),D=L.see(X+.10*wind(i-.6)+.03,low,z0),mid=L.see(X+.05*d,(top+low)/2,z1);FIG.D=Math.fround(200-m);
  flat([A,B,mid,C,D],cloth,{shade:.30+.12*d,ink:.9});
  if(bowl){const c=[(A[0]+B[0]+C[0]+D[0])/4+4,mix((A[1]+B[1])/2,(C[1]+D[1])/2,.60)],r=(B[0]-A[0])*.34;flat([[-1,-.1],[1,-.1],[.62,.66],[-.62,.66]].map(p=>[c[0]+p[0]*r,c[1]+p[1]*r]),[255,252,240],wireOf);for(const x of [-.4,.3])flat([[x-.12,-.4],[x+.12,-.4],[x+.24,-1.1],[x,-1.1]].map(p=>[c[0]+p[0]*r,c[1]+p[1]*r]),[255,252,250],wireOf)}
 };
 for(let i=0;i<n;i++){const g=i/n,h=(i+.93)/n,z=u=>1/mix(1/(S.z0-.02),1/(S.z1+.02),u);strip(z(g),z(h),2.60,2.16,i,5.3,i===3)}
 const d=L.doors.ramen;for(let i=0;i<2;i++)strip(mix(d.z0,d.z1,i/2),mix(d.z0,d.z1,(i+.9)/2),2.16,1.72,i+8,9.2,false);
 // Lantern: a flat red drop with ribs, hanging from the eaves.
 const B=L.lantern,sw=.035*sin(27*a)+.015*sin(44*a+1),h=B.h,r=B.r,glow=1+.05*sin(80*a)+.03*sin(133*a);
 stand(w,B.X,B.z);FIG.warm=0;FIG.cool=0;FIG.lit=glow;const T=(x,y)=>[x+sw*(1.1-(y-B.Y)),y],wide=u=>r*(.50+.52*pow(sin(PI*mix(.13,.87,u)),.62)),q=[];
 for(let i=0;i<=12;i++)q.push(T(-wide(i/12),B.Y+h*(1-i/12)));for(let i=12;i>=0;i--)q.push(T(wide(i/12),B.Y+h*(1-i/12)));
 wire([T(0,B.Y+h),[0,B.Y+h+.36]],.012,[150,110,96],1);
 sharp(q,[255,54,40],{shade:.26,rim:0});
 form([T(-r*.74,B.Y+h*.76),T(-r*.52,B.Y+h*.84),T(-r*.52,B.Y+h*.22),T(-r*.62,B.Y+h*.18),T(-r*.84,B.Y+h*.40)],[255,112,72],{ink:0,shade:0,rim:0});
 for(let i=1;i<12;i++){const u=i/12,x=wide(u)*.97,y=B.Y+h*(1-u);wire([T(-x,y),T(0,y-.012),T(x,y)],.0062,[150,14,22],2)}
 for(const y of [B.Y-.030,B.Y+h+.028])sharp([T(-r*.58,y-.036),T(r*.58,y-.036),T(r*.58,y+.036),T(-r*.58,y+.036)],[92,58,60],{shade:.3});
 ['ra','dash','me','n'].forEach((g,i)=>{for(const s of STROKES[g])wire(s.map(p=>T((p[0]-.5)*r*1.34,B.Y+h*(.905-.205*(i+p[1]*.86)))),.0215,[28,2,8],1)})
}
// Poles stand still and are painted once.
function street(w){
 const {L}=w;for(const p of [...L.poles].sort((a,b)=>b.z-a.z)){
  stand(w,p.X,p.z);sharp([[-p.r,0],[p.r,0],[p.r*.8,p.y],[-p.r*.8,p.y]],[82,78,112],{shade:.4});
  for(const y of [5.2,4.6]){sharp([[-.85,y-.05],[.85,y-.05],[.85,y+.05],[-.85,y+.05]],[82,82,118],{shade:0});for(const x of [-.8,-.45,.45,.8])sharp([[x-.04,y+.05],[x+.04,y+.05],[x+.04,y+.18],[x-.04,y+.18]],[170,180,210],{shade:0,rim:0})}
  if(p.z<20){sharp([[.13,3.70],[.50,3.70],[.50,4.35],[.13,4.35]],[96,104,140]);for(const y of [.9,1.1,1.3])wire([[-p.r,y],[p.r,y+.05]],.03,[255,206,70],1)}
 }
 const A=L.lamp;stand(w,A.X,A.z);FIG.fog=0;FIG.cool=0;FIG.warm=0;tube([[L.poles[0].X-A.X,A.Y+.25,.035],[-.4,A.Y+.36,.035],[-.05,A.Y+.24,.035]],[120,120,150]);sharp([[-.30,A.Y+.02],[.30,A.Y+.02],[.16,A.Y+.22],[-.16,A.Y+.22]],[132,130,150]);disc(0,A.Y,.24,.085,[255,238,176],{shade:0,rim:0})
}

// THE CLICK. The dog wags at once, turns its head to us, sits down and keeps looking for STAY seconds.
const STAY=10;
function patience(w,now){
 let p=w.sitting;if(p&&(now<p.from||now>p.last+STAY+1.3))p=w.sitting=null;
 const last=w.gestures[w.gestures.length-1];
 if(last&&last!==w.answered&&now>=last.at){
  w.answered=last;
  if(p&&now<p.last+STAY-.9){p.last=last.at;p.again=last.at;p.side*=-1}else if(!p)p=w.sitting={from:last.at,last:last.at,again:last.at,side:1}
  else w.answered=null
 }
 return p
}
function dogPose(p,now,clock){
 const c=mod(clock,20),beat=clock*TAU,rest=p?1-smooth(0,.25,now-p.from)*(1-smooth(p.last+STAY+.6,p.last+STAY+1.3,now)):1;
 const E=p?p.last+STAY:0,on=(a,b)=>p?smooth(a,b,now-p.from)*(1-smooth(E-.1,E+.9,now)):0,joy=on(0,.25),head=on(.10,.50),sit=on(.75,1.45),again=p?window01(.05,.3,1.5,1.9,now-p.again)*p.side:0;
 // Left alone it sniffs the ground, taps a puddle with its paw and waits.
 const sniff=rest*window01(2.6,3.4,5.2,6.0,c),paw=rest*window01(9.0,9.4,11.6,12.0,c)*abs(sin(c*TAU*.75));
 return {sit,look:head,joy,paw,sniff:sniff*(.85+.15*sin(c*TAU*1.5)),wag:mix(.34*sin(beat*1.1),sin(beat*2.6),joy),tilt:.20*again+joy*.05*sin(beat*.4),blink:mod(clock,4)<.13||joy>.5&&mod(now-(p?p.again:0),2.7)>2.56,breath:sin(beat*(joy>.5?1.6:.4)),pant:joy>.5?.5+.5*sin(beat*2):0}
}
function pose(w,time,now){
 // clock: seconds into the film, so that its end meets its beginning. Only clicks use the real time.
 const {L}=w,clock=mod(now,JOURNEY),a=clock*TAU/JOURNEY;FIG.w=w;FIG.L=L;FIG.mask=null;
 if(!w.still){
  const S=L.shop,q=(y,z)=>L.see(-L.left,y,z);w.open0=q(1,S.z0)[0];w.open1=q(1,S.z1)[0];w.stove=mix(w.open0,w.open1,L.W<2200?.50:.46);w.gates=new Map();
  w.hatch=maskOf(w,[q(S.sill+.03,S.z0),q(S.sill+.03,S.z1),q(S.top,S.z1),q(S.top,S.z0)]);w.trips=tripsOf(L);
  const s=FOCAL/5.62,right=w.open1/s;w.piles=L.W<2200?[]:[[right-.12,4,[90,130,236]]];if(L.W>3000)w.piles.push([right-.32,3,[236,80,66]]);
  street(w);counter(w);w.still={rgb:w.rgb.slice(),depth:w.depth.slice()}
 }else{w.rgb.set(w.still.rgb);w.depth.set(w.still.depth)}
 w.boards=[];
 const wind=.6*sin(24*a)+.4*sin(41*a+1),board=(x0,x1,top)=>w.boards.push({x0:FIG.x+x0*FIG.s,x1:FIG.x+x1*FIG.s,foot:FIG.y,h:top*FIG.s,D:FIG.D});
 cook(w,clock);awnings(w,clock);
 w.crowd=w.trips.map(t=>[t,tripAt(t,clock)]).filter(q=>q[1]).sort((p,q)=>q[1].z-p[1].z);
 for(const [t,m] of w.crowd){const o=FOLKS[t.who];w.gate=gate(w,m.z);person(w,{...o,size:(o.size||1)*TALL},{...m,air:wind});board(-.62,.62,2.2)}
 w.gate=null;
 // She waits under her umbrella and the dog waits beside her.
 const p=patience(w,now),d=dogPose(p,now,clock),{X,z}=L.lady,D=L.dog;
 {const u=L.see(X,.9,z),v=L.see(D.X,.4,D.z);w.cast(u[0]+10,u[1]-60,.62*u[2],1.15*u[2],.62);w.cast(v[0],v[1],.62*v[2],.62*v[2],.70)}
 const hand=lady(w,{X,z,k:1,air:wind,breath:sin(clock*TAU/4),lean:d.joy});board(-.7,.9,2.35);
 const pup=shiba(w,{X:D.X,z:D.z,k:D.k,dir:-1,...d});board(-.55,.55,.95);
 // Leash: slack, and it swings with the wind.
 stand(w,0,D.z+.02);const s=FIG.s,to=q=>[(q[0]-FIG.x)/s,(FIG.y-q[1])/s],A=to(hand),B=to(pup.collar),sag=.13+.012*wind+.03*d.sit,mid=[(A[0]+B[0])/2-.02,(A[1]+B[1])/2-sag];FIG.ink=2;tube([[...A,.010],[...mid,.010],[...B,.010]],[255,70,64],{shade:0,rim:0,ink:.8,m:6});
 w.lady={X:X+.13,z};w.dog={...d,...D,at:pup}
}

// WATER AND LIGHT
const neonAt=(id,now)=>{const t=mod(now,20);if(id==='karaoke')return t>13&&t<14.1?[.25,1,.35,1,1,.3,1][floor((t-13)/.158)]??1:.96+.04*sin(t*TAU*3);if(id==='cafe')return .95+.05*sin(t*TAU*.5);return 1};
function halo(w,list,x,y,rx,ry,c,a){const {cols:C,rows:R,cw,ch}=w;for(let j=max(0,floor((y-ry)/ch));j<min(R,(y+ry)/ch);j++)for(let i=max(0,floor((x-rx)/cw));i<min(C,(x+rx)/cw);i++){const d=Math.hypot(((i+.5)*cw-x)/rx,((j+.5)*ch-y)/ry);if(d<1)list.push(j*C+i,(1-d)**2*a,c)}}
// THE WET GROUND IS A MIRROR, traced ray by ray. A ray leaves the eye, touches the water in one letter of the
// ground, bounces and meets a wall, something standing or somebody. In this perspective that meeting point is in
// the same column, as far above the foot of the thing as the letter is below it. Height grows a little with the
// distance, so tall signs still fit on the ground.
const HIGH=.0030,smoothNoise=(x,y)=>{const i=floor(x),j=floor(y),u=smooth(0,1,x-i),v=smooth(0,1,y-j);return mix(mix(hash(i,j),hash(i+1,j),u),mix(hash(i,j+1),hash(i+1,j+1),u),v)};
function water(w){
 const {cols:C,rows:R,cw,ch,W,L,planes:[,mid]}=w,SX=W/TYPE.mapX,SY=H/TYPE.mapY,list=[],index=new Int32Array(C*R).fill(-1),random=rng(91);random();random();
 const stands=L.stands.map(o=>{const [x,y,s]=L.see(o.X,0,o.z);return {x0:x-o.w*s,x1:x+o.w*s,foot:y,h:o.h*s}});
 for(let j=0;j<R;j++)for(let i=0;i<C;i++){
  const x=(i+.5)*cw,y=(j+.5)*ch;if(y<L.hy+2)continue;const X=min(SX-1,floor(x/TYPE.mapX)),Y=min(SY-1,floor(y/TYPE.mapY));if(mid[(Y*SX+X)*4+3]>127)continue;
  // Where the bounced ray lands on what never moves.
  const wall=min(60,x<L.vx?L.left*FOCAL/(L.vx-x+1e-3):L.right*FOCAL/(x-L.vx+1e-3)),foot=L.hy+EYE*FOCAL/wall;let q=max(0,y-foot),src=foot-q*(1+HIGH*q);
  for(const s of stands)if(x>s.x0&&x<s.x1&&y>s.foot){const g=y-s.foot;if(g*(1+.0008*g)<s.h){src=s.foot-g*(1+.0008*g);break}}
  // Puddles are still and sharp, the asphalt between them is rough and smears the light downwards.
  const z=FOCAL*EYE/(y-L.hy),gx=(x-L.vx)*z/FOCAL,n=.62*smoothNoise(gx*1.15+7,z*.62+3)+.38*smoothNoise(gx*2.7+1,z*1.5+9),near=exp(-(((gx-L.lady.X-.45)/1.35)**2)-((z-3.9)/1.1)**2),puddle=smooth(.40,.52,n+.35*near);
  index[j*C+i]=list.length;list.push({k:j*C+i,i,j,x,y,X,Y,q:y-L.hy,n:random(),m:random(),row:floor(src/ch),puddle,fade:sat((src+30)/120),far:(Y*SX+X)*4})
 }
 // The scenery without anybody in front, for rays that pass behind a person.
 const [back,front]=w.planes,plain=w.plain=new Uint8Array(C*R*3);for(let j=0;j<R;j++)for(let i=0;i<C;i++)for(let c=0;c<3;c++){let v=0;for(const [a,b] of [[.25,.25],[.75,.25],[.25,.75],[.75,.75]]){const u=(min(SY-1,floor((j+b)*ch/TYPE.mapY))*SX+min(SX-1,floor((i+a)*cw/TYPE.mapX)))*4,k=front[u+3]/255;v+=mix(back[u+c]*.72,front[u+c],k)}plain[(j*C+i)*3+c]=v/4}
 w.wetAt=index;w.mir=new Float32Array(list.length*3);w.nx=new Float32Array(list.length);w.ny=new Float32Array(list.length);w.vis=new Uint8Array(list.length);
 return list
}
function mirror(w,now){
 const {raw,shade,cols:C,rows:R,cw,ch,L,depth}=w,far=w.planes[0],wet=w.wet,{mir,nx,ny,wetAt,vis}=w,t=now*TAU/JOURNEY,N=wet.length;
 // First bounce.
 for(let n=0;n<N;n++){const s=wet[n],m=n*3,f=raw[s.k*4+3];vis[n]=f<=4||f===7?0:1;if(s.row<0){mir[m]=mir[m+1]=mir[m+2]=0;continue}const e=s.fade,a=s.row*C+s.i,own=raw[a*4+3]>4,from=own?raw:w.plain,q=a*(own?4:3);mir[m]=from[q]*e;mir[m+1]=from[q+1]*e;mir[m+2]=from[q+2]*e}
 // People and the dog, the far ones first: a ray only counts if it meets that very drawing.
 for(const b of w.boards){
  const i0=max(0,floor(b.x0/cw)),i1=min(C-1,floor(b.x1/cw)),j0=max(0,Math.ceil(b.foot/ch-.6)),j1=min(R-1,floor((b.foot+b.h)/ch));
  for(let j=j0;j<=j1;j++){const src=floor((2*b.foot-(j+.5)*ch)/ch+.2);if(src<0||src>=R)continue;for(let i=i0;i<=i1;i++){const n=wetAt[j*C+i];if(n<0)continue;const a=src*C+i,D=depth[4*C*src+2*i];if(abs(D-b.D)>.02||raw[a*4+3]>4)continue;const q=a*4,m=n*3;mir[m]=raw[q]*1.1;mir[m+1]=raw[q+1]*1.1;mir[m+2]=raw[q+2]*1.1}}
 }
 // Slope of the water: slow waves, and a round wave from every drop that falls in a puddle.
 for(let n=0;n<N;n++){const s=wet[n],k=.35+s.q/420;nx[n]=k*(1.0*sin(s.y*.21-31*t+1.3*sin(s.x*.011+7*t))+.55*sin(s.y*.47+s.x*.017+47*t));ny[n]=k*.55*sin(s.x*.030+s.y*.10-23*t)}
 for(const g of w.rings){
  const e=1.5,i0=max(0,floor((g.x-g.rx*e)/cw)),i1=min(C-1,floor((g.x+g.rx*e)/cw)),j0=max(0,floor((g.y-g.ry*e)/ch)),j1=min(R-1,floor((g.y+g.ry*e)/ch));
  for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){const n=wetAt[j*C+i];if(n<0)continue;const X=((i+.5)*cw-g.x)/g.rx,Y=((j+.5)*ch-g.y)/g.ry,d=Math.hypot(X,Y);if(d<.45||d>e)continue;const v=g.k*sin((d-1)*8)*(1-sat(abs(d-1)/.55))*4.2/(d+.01);nx[n]+=X*v;ny[n]+=Y*v}
 }
 // Second look: every letter reads the mirror through the slope; rough ground mixes rays spread up and down.
 const pick=(i,j,o)=>{const n=i<0||i>=C||j<0||j>=R?-1:wetAt[j*C+i];return n<0?o:n};
 for(let n=0;n<N;n++){
  if(!vis[n])continue;const s=wet[n],q=s.k*4,p=s.puddle,di=Math.round(nx[n]),dj=ny[n],reach=(1-p)*(2+s.q/46)+.4,rays=p>.9?2:5;let r=0,g=0,b=0;
  for(let e=0;e<rays;e++){const v=((e+s.m)/rays-.5)*2*reach,m=pick(s.i+di+(e&1&&p<.5?1:0),Math.round(s.j+dj+v),n)*3;r+=mir[m];g+=mir[m+1];b+=mir[m+2]}
  // Fresnel: water far away, seen at a low angle, gives back almost everything.
  const F=(.50+.50*exp(-s.q/190))*(.62+.38*p)/rays*1.18,glow=mix(.95,.45,p)*(1+.35*nx[n]/(1+abs(nx[n]))),X=max(0,min(w.W/TYPE.mapX-1,s.X+di*2)),f=(s.Y*(w.W/TYPE.mapX)+X)*4,h=w.shadow[s.k]*.35+.65;
  r=r*F+far[f]*glow*h;g=g*F+far[f+1]*glow*h;b=b*F+far[f+2]*glow*h;
  raw[q]=clamp8(r);raw[q+1]=clamp8(g);raw[q+2]=clamp8(b);raw[q+3]=6;shade[s.k]=max(raw[q],raw[q+1],raw[q+2])
 }
}
function ambient(w){
 const {raw,shade,cols:C,rows:R,cw,ch,W,L}=w,now=mod(w.tick,JOURNEY),level=L.signs.map(s=>neonAt(s.id,now));if(!w.wet)w.wet=water(w);
 // Boards.
 L.signs.forEach((s,n)=>{if(level[n]===1)return;const p=L.see(s.X,s.Y,s.z),a=s.w*p[2]/2+8,b=s.h*p[2]+8;for(let j=max(0,floor((p[1]-b)/ch));j<min(R,(p[1]+8)/ch);j++)for(let i=max(0,floor((p[0]-a)/cw));i<min(C,(p[0]+a)/cw);i++){const q=(j*C+i)*4;if(raw[q+3]<5)continue;for(let c=0;c<3;c++)raw[q+c]*=level[n];shade[q>>2]=max(raw[q],raw[q+1],raw[q+2])}});
 // Lamps light the damp air around them.
 if(!w.halos){const o=w.halos=[],B=L.lantern,p=L.see(B.X,B.Y+B.h/2,B.z),a=L.see(L.lamp.X,L.lamp.Y,L.lamp.z),k=L.see(L.signs[2].X,L.signs[2].Y+.35,14);halo(w,o,p[0],p[1],230,270,[130,36,14],1);halo(w,o,a[0],a[1]+20,200,200,[150,110,54],1.1);halo(w,o,k[0],k[1],100,90,[90,64,30],.7);
  for(let j=0;j<R;j++){const y=(j+.5)*ch,u=(y-a[1])/(L.see(0,0,L.lamp.z)[1]-a[1]);if(u<0||u>1)continue;const r=16+100*u;for(let i=max(0,floor((a[0]-r)/cw));i<min(C,(a[0]+r)/cw);i++){const d=((i+.5)*cw-a[0])/r;if(abs(d)<1)o.push(j*C+i,(1-d*d)*(1-u*.8)*.42,[120,96,56])}}}
 const add=(k,e,c)=>{const q=k*4;raw[q]=clamp8(raw[q]+c[0]*e);raw[q+1]=clamp8(raw[q+1]+c[1]*e);raw[q+2]=clamp8(raw[q+2]+c[2]*e);shade[k]=max(raw[q],raw[q+1],raw[q+2])};
 for(let i=0;i<w.halos.length;i+=3)if(raw[w.halos[i]*4+3]>4)add(w.halos[i],w.halos[i+1],w.halos[i+2]);
 // Steam: soft puffs that rise, spread and thin out.
 for(const [p,power] of w.steamAt){for(let i=0;i<9;i++){
  const u=mod(now/6+i/9,1),x=p[0]+30*sin(i*2.4)+(16*sin(u*5+i*2.4)+10*sin(i*7))*(.4+u),y=p[1]-200*u,r=18+36*u,e=.60*power*smooth(0,.12,u)*pow(1-u,1.3);
  for(let j=max(0,floor((y-r)/ch));j<=min(R-1,(y+r)/ch);j++)for(let k=max(0,floor((x-r)/cw));k<=min(C-1,(x+r)/cw);k++){const d=(((k+.5)*cw-x)/r)**2+(((j+.5)*ch-y)/r)**2;if(d<1&&w.hatch[j*2*w.width+k*2]&&depth0(w,k,j)<194.5)add(j*C+k,(1-d)*e,[128,122,116])}
 }}
 // Red lights on the towers.
 for(const [x,y,o] of [[L.vx+45,76,0],[L.vx+196,16,.5]]){const e=pow(.5+.5*sin(TAU*(now/3+o)),3),k=floor(y/ch)*C+floor(x/cw);for(const d of [0,1,C,C+1])if(raw[(k+d)*4+3]>4)add(k+d,e,[255,30,40])}
 rings(w,now);mirror(w,now)
}
const depth0=(w,i,j)=>w.depth[4*w.cols*j+2*i];
// RAIN. Slow and in perspective: each drop lands on its own spot of the street, further drops are shorter and
// slower, and whatever stands closer hides it. Some leave a ring on the water.
function rainOf(w){
 const {W,L}=w,o=[],random=rng(1207);for(let i=0;i<7;i++)random();
 for(let i=0,n=W*.27|0;i<n;i++){
  const x=random()*W,low=x<L.vx?(L.vx-x)*EYE/L.left:(x-L.vx)*EYE/L.right,q=max(24,low+8)+pow(random(),.9)*(660-low),fall=L.hy+q+60,v=78+q*.52,turns=max(1,Math.round(JOURNEY*v/fall));
  o.push({x,q,fall,turns,p:random(),D:200-FOCAL*EYE/q,len:q>330?5:q>190?4:q>90?3:2,light:mix(.40,1,sat(q/420)),ring:q>80&&q<540&&i%4===0,s:random()})
 }
 return o
}
// Drops that reach the ground open a ring on the water. The mirror bends along it.
function rings(w,now){
 const {L}=w,rain=w.rain||(w.rain=rainOf(w)),t=now/JOURNEY,o=w.rings=[];
 rain.forEach((d,i)=>{if(!d.ring)return;const turn=t*d.turns+d.p,n=floor(turn),age=(turn-n)*JOURNEY/d.turns,life=2.1;if(age>=life)return;const u=age/life,rx=(20+d.q*.24*(.6+.8*d.s))*pow(max(.02,u),.6);o.push({x:d.x+90*(hash(i,mod(n-1,d.turns))-.5),y:L.hy+d.q,q:d.q,rx,ry:max(4,rx*(.20+.45*d.q/FOCAL)),k:1-u,age})})
}
function particles(w,put){
 const {cells,raw,cols:C,rows:R,cw,ch,W,L,wet,depth,vis}=w,now=mod(w.tick,JOURNEY),t=now/JOURNEY;
 // Letters of the ground: full ones where a puddle mirrors, flat ones on the rough asphalt.
 for(let n=0;n<wet.length;n++){if(!vis[n])continue;const s=wet[n],q=s.k*4,l=w.shade[s.k]+(s.n-.5)*14;cells[q+3]=l<13?32:s.puddle>.5?l<26?46:l<44?58:l<68?61:l<100?111:l<150?48:56:l<30?46:l<62?45:l<110?126:61}
 // Flat colour, flat letters: one letter for the light and one for the shadow of a drawing. Its ink stays empty.
 for(let k=0,n=C*R;k<n;k++){if(raw[k*4+3]>4||cells[k*4+3]===47||cells[k*4+3]===92||cells[k*4+3]===124&&w.shade[k]>40)continue;const v=w.shade[k];cells[k*4+3]=v<34?32:v<70?58:v<110?61:v<150?111:v<205?48:56}
 if(!w.tubes){w.tubes=[];for(const s of L.signs){const p=L.see(s.X,s.Y,s.z),a=s.w*p[2]/2,b=s.h*p[2];for(let j=max(0,Math.ceil((p[1]-b)/ch));j<min(R,floor(p[1]/ch));j++)for(let i=max(0,Math.ceil((p[0]-a)/cw));i<min(C,floor((p[0]+a)/cw));i++)w.tubes.push(j*C+i)}}
 for(const k of w.tubes)if(raw[k*4+3]>4){const v=w.shade[k];cells[k*4+3]=v>150?56:v>95?48:v>60?58:32}
 const over=(x,y,D,code,r,g,b,k)=>{const i=floor(x/cw),j=floor(y/ch);if(i<0||i>=C||j<0||j>=R||depth[4*C*j+2*i]>D)return;const q=4*(j*C+i);cells[q]=clamp8(mix(cells[q],r,k));cells[q+1]=clamp8(mix(cells[q+1],g,k));cells[q+2]=clamp8(mix(cells[q+2],b,k));cells[q+3]=code};
 for(const g of w.rings){
  const n=max(12,Math.ceil(g.rx/cw*7)),D=200-FOCAL*EYE/g.q;
  for(let i=0;i<n;i++){const a=i/n*TAU,c=cos(a),s=sin(a),X=g.x+c*g.rx,Y=g.y+s*g.ry,i1=floor(X/cw),j1=floor(Y/ch);if(i1<0||i1>=C||j1<0||j1>=R)continue;const m=w.wetAt[j1*C+i1];if(m<0||!vis[m])continue;over(X,Y,D,abs(c)>.94?(c<0?40:41):abs(s)>.80?45:c*s<0?47:92,150,190,236,g.k*.55)}
  if(g.age<.22)for(const [a,b,c] of [[-1.4,-1,39],[1.4,-1,39],[0,-1.6,46]])over(g.x+a*cw,g.y+b*ch,D+.05,c,220,236,255,.9)
 }
 const rain=w.rain,lady=w.lady;
 for(let i=0;i<rain.length;i++){
  const d=rain[i],turn=t*d.turns+d.p,n=floor(turn),u=turn-n,x=d.x+90*(hash(i,mod(n,d.turns))-.5),y=-60+d.fall*u,z=FOCAL*EYE/d.q,X=(x-L.vx)*z/FOCAL;
  if(Math.hypot(X-lady.X,z-lady.z)<.62&&y>L.hy+(EYE-2.0)*FOCAL/z)continue;
  for(let j=0;j<d.len;j++)over(x,y-j*ch,d.D,j===0&&d.len>3?33:j<d.len-1?124:39,160,196,240,d.light*(1-j/(d.len+.6)))
 }
 // Water runs off the eaves and off the ribs of her umbrella.
 for(let i=0;i<14;i++){const z=mix(5,L.shop.end,(i+.5)/14),p=L.see(-L.left+.72,2.9,z),g=L.see(-L.left+.72,0,z),n=52+floor(hash(i,3)*20),u=mod(t*n+hash(i,1),1),y=mix(p[1],g[1],u*u);if(y>-20)for(let j=0;j<3;j++)over(p[0],y-j*ch,200-z,j?124:46,170,200,240,.85-.25*j)}
 for(let i=0;i<9;i++){const g=(i/8-.5)*2,n=48+i%4*5,u=mod(t*n+hash(i,9),1),p=L.see(lady.X+.64*g,1.80*(1-u*u),lady.z-.05);if(u>.06&&abs(g)>.3)for(let j=0;j<2;j++)over(p[0],p[1]-j*ch,200-lady.z+.06,j?39:33,230,240,255,.9-.3*j)}
 // Water that runs off the noodles, then spring onions.
 for(const s of w.drops)for(let i=0;i<9;i++){const u=mod(now*(s.green?1.1:1.5)+hash(i,5),1);if(hash(i,floor(now*1.5))>.75||s.k<.2)continue;const x=s.p[0]+(hash(i,6)-.5)*(s.green?34:40),y=mix(s.p[1],s.y,u*u);over(x,y,200-5,s.green?42:i%2?39:46,...s.c,s.k*(s.green?1:.8))}
 // Little splash where the dog taps the puddle.
 const dog=w.dog;if(dog.paw>.1){const p=dog.at.paw;for(let i=0;i<8;i++){const g=PI*(i+.5)/8,r=10+26*dog.paw;over(p[0]-cos(g)*r*1.5,L.see(0,0,dog.z)[1]-sin(g)*r*.7+4,200-dog.z+.4,i%2?39:46,210,232,255,.9)}}
 // Strokes in the air on the side the tail swings to, as in a cartoon.
 if(dog.joy>.8&&abs(dog.wag)>.6){const [x,y]=dog.at.tail,s=FOCAL/dog.z,side=dog.wag<0?1:-1;for(const a of [.17,.23])for(const v of [-1,0,1])over(x+side*(a-.02*v*v)*s,y+v*ch-6,199.9,v?(v*side<0?92:47):124,255,240,200,.95)}
 // A small star answers the click at once.
 const c=w.gestures[w.gestures.length-1];if(c){const e=w.tick-c.at;if(e>=0&&e<.9){const b=1-e/.9,n=1+floor(e*5);for(const [X,Y,g] of [[0,0,42],[-n,0,45],[n,0,45],[0,-n,124],[0,n,124]])put(c.x+X*cw,c.y+Y*ch,g,255*b,232*b,170*b,true)}}
}
const models=()=>({}),routes=()=>({});
const THEME={
 layout,models,routes,pose,ambient,particles,meshes:{},frontZ:2600,
 light:{shafts:0,caustics:0,horizon:0,sway:0,shimmer:0,glitter:0},
 dust:{density:0}
};
