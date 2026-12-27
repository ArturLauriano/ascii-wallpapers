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
 w.boards=[];w.domes=[];
 const wind=.6*sin(24*a)+.4*sin(41*a+1),board=(x0,x1,top)=>w.boards.push({x0:FIG.x+x0*FIG.s,x1:FIG.x+x1*FIG.s,foot:FIG.y,h:top*FIG.s,D:FIG.D});
 cook(w,clock);awnings(w,clock);
 w.crowd=w.trips.map(t=>[t,tripAt(t,clock)]).filter(q=>q[1]).sort((p,q)=>q[1].z-p[1].z);
 for(const [t,m] of w.crowd){const o=FOLKS[t.who];w.gate=gate(w,m.z);person(w,{...o,size:(o.size||1)*TALL},{...m,air:wind});board(-.62,.62,2.2);w.domes[w.domes.length-1].id=w.trips.indexOf(t)+1}
 w.gate=null;
 // She waits under her umbrella and the dog waits beside her.
 const p=patience(w,now),d=dogPose(p,now,clock),{X,z}=L.lady,D=L.dog;
 {const u=L.see(X,.9,z),v=L.see(D.X,.4,D.z);w.cast(u[0]+10,u[1]-60,.62*u[2],1.15*u[2],.62);w.cast(v[0],v[1],.62*v[2],.62*v[2],.70)}
 const hand=lady(w,{X,z,k:1,air:wind,breath:sin(clock*TAU/4),lean:d.joy});board(-.7,.9,2.35);w.domes[w.domes.length-1].id=0;
 const pup=shiba(w,{X:D.X,z:D.z,k:D.k,dir:-1,...d});board(-.55,.55,.95);
 // Leash: slack, and it swings with the wind.
 stand(w,0,D.z+.02);const s=FIG.s,to=q=>[(q[0]-FIG.x)/s,(FIG.y-q[1])/s],A=to(hand),B=to(pup.collar),sag=.13+.012*wind+.03*d.sit,mid=[(A[0]+B[0])/2-.02,(A[1]+B[1])/2-sag];FIG.ink=2;tube([[...A,.010],[...mid,.010],[...B,.010]],[255,70,64],{shade:0,rim:0,ink:.8,m:6});
 w.lady={X:X+.13,z};w.dog={...d,...D,at:pup}
}

// WATER AND LIGHT
const neonAt=(id,now)=>{const t=mod(now,20);if(id==='karaoke')return t>13&&t<14.1?[.25,1,.35,1,1,.3,1][floor((t-13)/.158)]??1:.96+.04*sin(t*TAU*3);if(id==='cafe')return .95+.05*sin(t*TAU*.5);return 1};
function halo(w,list,x,y,rx,ry,c,a){const {cols:C,rows:R,cw,ch}=w;for(let j=max(0,floor((y-ry)/ch));j<min(R,(y+ry)/ch);j++)for(let i=max(0,floor((x-rx)/cw));i<min(C,(x+rx)/cw);i++){const d=Math.hypot(((i+.5)*cw-x)/rx,((j+.5)*ch-y)/ry);if(d<1)list.push(j*C+i,(1-d)**2*a,c)}}
// THE GROUND. A pavement of slabs along each wall, a kerb, a gutter and a road of damp asphalt with a worn white line
// on each side. At the mouths of the alleys the pavement stops and the road goes on. Lamps, signs and the shop
// light it. Gives the colour of one letter, its character and how wet it is: 0 damp, 1 puddle.
const covers=(x,d,a,b)=>sat((min(x+d/2,b)-max(x-d/2,a))/d);
function groundAt(L,X,z){
 const dx=6*z/FOCAL,dz=8*z*z/(EYE*FOCAL),left=X<(L.kerbA+L.kerbB)/2,out=left?L.kerbA-X:X-L.kerbB,open=(left?L.alleys.left:L.alleys.right).some(([a,b])=>z>a+.15&&z<b-.15);
 const grain=smoothNoise(X*31,z*13)*.5+smoothNoise(X*9+3,z*4+1)*.5,patch=smoothNoise(X*.9+5,z*.5+2);let col,code,wet=0;
 // Asphalt: grainy, with older and newer patches.
 const k=.74+.34*grain+.30*(patch-.5);col=[98*k,104*k,128*k];code=grain>.60?61:grain>.46?58:grain>.30?46:39;
 if(!open){
  const paint=covers(-out,dx,.26,.36)*(smoothNoise(X*14+2,z*5+7)>.30?1:.35);if(paint>.2){col=col.map((v,i)=>mix(v,[224,228,234][i],paint*.85));code=paint>.6?61:45}
  const gutter=covers(out,dx,-.13,0),kerb=covers(out,dx,0,.15),slab=covers(out,dx,.15,9);
  if(gutter>.4){col=[20,23,34];code=45;wet=.62*smooth(.44,.58,smoothNoise(X*.5+3,z*1.1+8))}
  if(slab>.5){
   const row=floor((out-.15)/.42),v=(out-.15)/.42-row,shift=z/.62+(row&1)*.5,n=floor(shift),tone=.78+.40*hash(row+(left?0:9),n)+.12*(grain-.5);
   col=[104*tone,98*tone,104*tone];code=grain>.55?61:58;
   const across=dz<.30&&floor(shift+dz/1.24)!==floor(shift-dz/1.24),alongIt=dx<.10&&v*.42<max(dx*1.25,.020);if(across||alongIt){col=[26,24,34];code=across?45:left?47:92}
  }
  if(kerb>.4){const joint=dz<.25&&floor((z+dz/2)/.9)!==floor((z-dz/2)/.9);col=joint?[60,62,76]:out<.05?[104,108,128]:[206,208,218];code=joint?45:out<.055?58:61}
 }
 // Manhole cover: a ring with a pattern inside.
 {const d=Math.hypot(X-mix(L.kerbA,L.kerbB,.335),(z-4.55)*1)/.33;if(d<1){const e=d>.86||d<.60&&d>.46;col=e?[168,160,160]:(floor((X+9)*13)+floor(z*9))&1?[122,116,122]:[60,60,72];code=e?61:43}}
 // Puddles: an uneven outline, and a dark damp edge around the water.
 let d=9;for(const [px,pz,a,b] of L.puddles)d=min(d,Math.hypot((X-px)/a,(z-pz)/b));
 d+=.62*(smoothNoise(X*2.6+7,z*1.7+3)-.5)+.22*(smoothNoise(X*7+1,z*4+9)-.5);if(!open&&out>-.05)d=9;
 wet=max(wet,1-smooth(.90,1.0,d));const damp=1-smooth(1.0,1.55,d),dark=1-.42*damp;
 // Light that falls on it.
 const pool=(x,Z,r,c,p)=>{const q=((X-x)**2+((z-Z)*.8)**2)/(r*r);return c.map(v=>v*p/(1+q*q+q))},S=L.shop,[ka,ca,sa]=L.signs,V=L.vendor,B=L.lantern;
 const sum=[.50,.60,.90];for(const c of [pool(-L.left,max(S.z0,min(S.end-.6,z)),1.15,[1,.58,.24],1.9),pool(B.X+.2,B.z-.2,.85,[1,.22,.14],1.0),z<V.z?pool(V.X,V.z-.1,.95,[.50,.72,1],1.4):[0,0,0],pool(ka.X-.2,ka.z,1.7,[1,.24,.66],1.0),pool(ca.X,ca.z,2.1,[.24,.90,1],.9),pool(L.right,15,1.5,[1,.62,.3],1.0),pool(sa.X,sa.z,1.4,[1,.72,.36],.8),pool(L.lamp.X,L.lamp.z,2.2,[1,.78,.46],1.3)])for(let i=0;i<3;i++)sum[i]+=c[i];
 // Things that stand on it leave a small shadow.
 let shade=1;for(const s of L.stands)shade*=1-.60*exp(-(((X-s.X)/(s.w*1.1))**4)-(((z-s.z)/.30)**2));
 const haze=sat((z-9)/45);return {wet,damp,code,col:col.map((v,i)=>mix(v*sum[i]*dark*shade,[34,52,92][i],haze))}
}
// THE PUDDLES ARE MIRRORS, traced ray by ray. A ray leaves the eye, touches the water in one letter of the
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
  // Only puddles mirror. The damp ground next to them keeps a faint, smeared trace.
  const z=FOCAL*EYE/(y-L.hy),gx=(x-L.vx)*z/FOCAL,g=groundAt(L,gx,z),puddle=g.wet;
  index[j*C+i]=list.length;list.push({k:j*C+i,i,j,x,y,X,Y,q:y-L.hy,n:random(),m:random(),row:floor(src/ch),puddle,dry:g.col,code:g.code,damp:g.damp,fade:sat((src+30)/120),far:(Y*SX+X)*4})
 }
 // The scenery without anybody in front, for rays that pass behind a person.
 const [back,front]=w.planes,plain=w.plain=new Uint8Array(C*R*3);for(let j=0;j<R;j++)for(let i=0;i<C;i++)for(let c=0;c<3;c++){let v=0;for(const [a,b] of [[.25,.25],[.75,.25],[.25,.75],[.75,.75]]){const u=(min(SY-1,floor((j+b)*ch/TYPE.mapY))*SX+min(SX-1,floor((i+a)*cw/TYPE.mapX)))*4,k=front[u+3]/255;v+=mix(back[u+c]*.72,front[u+c],k)}plain[(j*C+i)*3+c]=v/4}
 w.wetAt=index;w.mir=new Float32Array(list.length*3);w.nx=new Float32Array(list.length);w.ny=new Float32Array(list.length);w.vis=new Uint8Array(list.length);w.under=new Float32Array(list.length);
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
 // Feet and paws leave a soft shadow on the dry ground.
 const under=w.under.fill(1);
 for(const b of w.boards){const x=(b.x0+b.x1)/2,rx=(b.x1-b.x0)*.46,ry=max(5,(b.foot-L.hy)*.055);for(let j=max(0,floor((b.foot-ry*2)/ch));j<=min(R-1,(b.foot+ry*2)/ch);j++)for(let i=max(0,floor((x-rx*1.5)/cw));i<=min(C-1,(x+rx*1.5)/cw);i++){const n=wetAt[j*C+i];if(n>=0)under[n]*=1-.62*exp(-((((i+.5)*cw-x)/rx)**4)-(((j+.5)*ch-b.foot)/ry)**2)}}
 // Slope of the water: slow waves, and a round wave from every drop that falls in a puddle.
 for(let n=0;n<N;n++){const s=wet[n];if(s.puddle<.02&&s.damp<.02)continue;const k=.35+s.q/420;nx[n]=k*(1.0*sin(s.y*.21-31*t+1.3*sin(s.x*.011+7*t))+.55*sin(s.y*.47+s.x*.017+47*t));ny[n]=k*.55*sin(s.x*.030+s.y*.10-23*t)}
 for(const g of w.rings){
  const e=1.5,i0=max(0,floor((g.x-g.rx*e)/cw)),i1=min(C-1,floor((g.x+g.rx*e)/cw)),j0=max(0,floor((g.y-g.ry*e)/ch)),j1=min(R-1,floor((g.y+g.ry*e)/ch));
  for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){const n=wetAt[j*C+i];if(n<0)continue;const X=((i+.5)*cw-g.x)/g.rx,Y=((j+.5)*ch-g.y)/g.ry,d=Math.hypot(X,Y);if(d<.45||d>e)continue;const v=g.k*sin((d-1)*8)*(1-sat(abs(d-1)/.55))*4.2/(d+.01);nx[n]+=X*v;ny[n]+=Y*v}
 }
 // Second look: every letter reads the mirror through the slope; rough ground mixes rays spread up and down.
 const pick=(i,j,o)=>{const n=i<0||i>=C||j<0||j>=R?-1:wetAt[j*C+i];return n<0?o:n};
 for(let n=0;n<N;n++){
  if(!vis[n])continue;const s=wet[n],q=s.k*4,p=s.puddle,u=under[n],c=s.dry;if(p<.02&&s.damp<.02){raw[q]=clamp8(c[0]*u);raw[q+1]=clamp8(c[1]*u);raw[q+2]=clamp8(c[2]*u);raw[q+3]=6;shade[s.k]=max(raw[q],raw[q+1],raw[q+2]);continue}
  const di=Math.round(nx[n]),dj=ny[n],reach=(1-p)*(2+s.q/46)+.4,rays=p>.9?2:5;let r=0,g=0,b=0;
  for(let e=0;e<rays;e++){const v=((e+s.m)/rays-.5)*2*reach,m=pick(s.i+di+(e&1&&p<.5?1:0),Math.round(s.j+dj+v),n)*3;r+=mir[m];g+=mir[m+1];b+=mir[m+2]}
  // Fresnel: water far away, seen at a low angle, gives back almost everything.
  const F=(.50+.50*exp(-s.q/190))*(.62+.38*p)/rays*1.18,glow=mix(.95,.45,p)*(1+.35*nx[n]/(1+abs(nx[n]))),X=max(0,min(w.W/TYPE.mapX-1,s.X+di*2)),f=(s.Y*(w.W/TYPE.mapX)+X)*4,a=max(p,s.damp*.16),e=(1-max(p,s.damp*.10))*u;
  r=(r*F+far[f]*glow)*a+c[0]*e;g=(g*F+far[f+1]*glow)*a+c[1]*e;b=(b*F+far[f+2]*glow)*a+c[2]*e;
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
 fallOf(w,now);runoff(w,now);mirror(w,now)
}
const depth0=(w,i,j)=>w.depth[4*w.cols*j+2*i];
// RAIN, in perspective. Every drop has its own spot on the street and falls until it meets something: an umbrella,
// a sign, the vending machine, the dog, the awning of the café or the ground. There it splashes.
const speedAt=q=>240+q*.95;
function rainOf(w){
 const {W,L}=w,o=[],random=rng(1207);for(let i=0;i<7;i++)random();
 for(let i=0,n=W*.13|0;i<n;i++){
  const x=random()*W,low=x<L.vx?(L.vx-x)*EYE/L.left:(x-L.vx)*EYE/L.right,q=max(24,low+8)+pow(random(),.9)*(660-low),v=speedAt(q),fall=L.hy+q+60,turns=max(1,Math.round(JOURNEY/(fall/v+.25+random()*.5)));
  o.push({x,q,v,time:fall/v,turns,p:random(),D:200-FOCAL*EYE/q,len:q>330?6:q>190?5:q>90?4:3,light:mix(.45,1,sat(q/420)),ring:q>60&&q<550,s:random()})
 }
 return o
}
// Height of the roof over a point of the street at that moment, 0 under the open sky.
function shelter(w,X,z,at){
 const {L}=w,{shop,vendor:v,lady:a,dog:d}=L;if(X<-L.left+.74&&z<shop.end+.2)return 2.95;if(X>L.right-.6&&z>12.4&&z<16.3)return 2.6;
 const dome=(x,y,Z,R,h)=>{const r=Math.hypot(X-x,z-Z)/R;return r<1?y+h*sqrt(1-r*r):0};
 let Y=dome(a.X+.13,1.82,a.z,.66,.40);if(Y)return Y;
 if(abs(X-d.X)<.42&&abs(z-d.z)<.17)return X<d.X-.10?.86:.52;
 if(abs(X-v.X)<v.w&&abs(z-v.z)<.35)return v.h;
 for(const s of L.signs)if(abs(X-s.X)<s.w/2&&abs(z-s.z)<.22)return s.Y+s.h;
 for(const t of w.trips){const m=tripAt(t,at);if(!m||abs(m.z-z)>.6)continue;const k=(FOLKS[t.who].size||1)*TALL;Y=dome(m.X,1.77*k,m.z,.51*k,.31*k);if(Y)return Y}
 return 0
}
// Rain that falls in front of something would seem to go through it, so it bursts there too. Gives the height on the
// screen and the depth of the first thing in that column behind the drop: umbrella, dog, lantern, sign or machine.
function screenTop(w,x,D){
 const {L,depth,rgb,width,cw,ch,cols:C}=w,i=floor(x/cw);if(i<0||i>=C)return null;let best=null;const see=(y,d)=>{if(d<=D&&(!best||y<best[0]))best=[y,d]};
 for(const [x0,x1,y,d] of w.tops||(w.tops=[...L.signs.map(s=>{const [a,b,k]=L.see(s.X,s.Y+s.h,s.z);return [a-s.w*k/2-6,a+s.w*k/2+6,b-6,200-s.z]}),(v=>{const [a,b,k]=L.see(v.X,v.h,v.z);return [a-v.w*k*1.1,a+v.w*k,b,200-v.z]})(L.vendor)]))if(x>x0&&x<x1)see(y,d);
 for(const o of w.solids){if(x<o.x0||x>o.x1||o.D>D)continue;for(let j=max(0,floor(o.y0/ch)),n=min(w.rows,floor(o.y1/ch));j<n;j++){const k=2*j*width+2*i;if(rgb[k]&&abs(depth[k]-o.D)<.02){see(j*ch,o.D);break}}}
 return best
}
// One small crown of water. age from 0 to 1.
function crown(o,x,y,D,a,k,big){
 const c=[236,246,255],h=(big?17:11)*sin(PI*min(1,a*1.1)),d=6+(big?17:9)*a;
 // It opens like a flower, then its drops fly apart.
 if(a<.45){o.push([x,y-4-h*.5,D,124,c,k]);for(const s of [-1,1])o.push([x+s*7,y-4-h*.3,D,s<0?92:47,c,k])}
 else for(const s of [-1,1])o.push([x+s*d,y-h,D,a<.75?111:39,c,k*(1.25-a*.8)]);
 if(big&&a>.2)for(const s of [-1,1])o.push([x+s*d*.55,y-h*1.6-4,D,a<.7?39:46,c,k*(1.2-a*.8)])
}
function fallOf(w,now){
 const {L}=w,rain=w.rain||(w.rain=rainOf(w)),t=now/JOURNEY,o=w.rings=[],m=w.marks=[],B=L.lantern,b=L.see(B.X,B.Y+B.h,B.z);
 w.solids=[...w.boards.map(b=>({x0:b.x0,x1:b.x1,y0:b.foot-b.h*1.08,y1:b.foot,D:b.D})),{x0:b[0]-90,x1:b[0]+90,y0:b[1]-40,y1:b[1]+80,D:Math.fround(200-B.z)}];
 for(let i=0;i<rain.length;i++){
  const d=rain[i],T=JOURNEY/d.turns,turn=t*d.turns+d.p,n=floor(turn),e=(turn-n)*T,xOf=n=>d.x+90*(hash(i,mod(n,d.turns))-.5),z=FOCAL*EYE/d.q,s=FOCAL/z;
  const x=xOf(n),X=(x-L.vx)/s,Y=shelter(w,X,z,now-e+d.time),wall=screenTop(w,x,d.D),ground=L.hy+(EYE-Y)*s,end=wall&&wall[0]<ground?wall[0]:ground,hit=(end+60)/d.v,D=wall&&wall[0]<ground?wall[1]+.05:d.D+(Y?.7:0);
  if(e<hit){const y=-60+d.v*e;for(let j=0;j<d.len;j++)m.push([x,y-j*8,D,j===0?39:124,[164,200,244],d.light*(1-j/(d.len+.8))])}
  else if(e<hit+.24)crown(m,x,end,D,(e-hit)/.24,d.light,s>300);
  // The ring lives on after the next drop has started.
  if(d.ring)for(const back of [0,1]){const N=n-back,age=e+back*T-d.time,life=1.7;if(age<0||age>=life)continue;const px=xOf(N);if(back?shelter(w,(px-L.vx)/s,z,now-age):Y)continue;const u=age/life,rx=(20+d.q*.24*(.6+.8*d.s))*pow(max(.02,u),.6);o.push({x:px,y:L.hy+d.q,q:d.q,rx,ry:max(4,rx*(.20+.45*d.q/FOCAL)),k:1-u})}
 }
}
// WATER THAT RUNS. These drops are aimed at things, so that one sees where the rain goes: it hits, slides down the
// cloth, the glass or from leaf to leaf, hangs on the edge and drips to the ground.
function pathsOf(w){
 const {L,cols:C,rows:R,cw,ch,plain}=w,o=[],random=rng(77);for(let i=0;i<5;i++)random();
 const add=(n,make)=>{for(let i=0;i<n;i++){const T=3.2+random()*3.4;o.push({turns:Math.round(JOURNEY/T),p:random(),make,i:o.length,first:i})}};
 // Flat faces: signs and the vending machine. The water keeps to its column.
 const face=(n,x0,x1,top,bottom,z)=>{const foot=L.see(0,0,z)[1];add(n,(a,b)=>{const x=mix(x0,x1,.06+.88*a);return {pts:[[x,top],[x+(b-.5)*10,mix(top,bottom,.5)],[x+(b-.5)*6,bottom]],D:200-z+.06,foot,s:FOCAL/z,run:1.0+b*1.1}})};
 for(const s of L.signs){const [x,y,k]=L.see(s.X,s.Y,s.z);face(s.id==='sake'?3:6,x-s.w*k/2,x+s.w*k/2,y-s.h*k-6,y+4,s.z)}
 {const v=L.vendor,[x,y,k]=L.see(v.X,0,v.z);face(7,x-v.w*k,x+v.w*k,y-v.h*k,y-8,v.z)}
 {const a=L.lamp,[x,y,k]=L.see(a.X,a.Y,a.z);face(2,x-.28*k,x+.28*k,y-.20*k,y+.02*k,a.z)}
 // The roof of the shop: down the tiles to the edge, then a long drip in front of the counter.
 {const S=L.shop;add(L.W<2200?13:18,(a,b)=>{const z=1/mix(1/4.6,1/(S.end+.1),a),u=.15+.6*b,A=L.see(-L.left+.72*u,mix(3.55,2.94,u),z),B=L.see(-L.left+.72,2.92,z);return {pts:[A,B],D:200-z+.8,foot:L.see(-L.left+.72,0,z)[1],s:FOCAL/z,run:.7+b*.5}})}
 // Plants: a way down from leaf to leaf, found once on the painted scenery.
 for(const p of L.plants){
  const [x,y,s]=L.see(p.X,0,p.z),half=p.size*s*1.05,i0=max(0,floor((x-half)/cw)),i1=min(C-1,floor((x+half)/cw)),j0=max(0,floor((y-(.45+p.size*1.15)*s)/ch)),j1=min(R-1,floor((y-.40*s)/ch));if(i1<=i0)continue;
  const leaf=(i,j)=>{if(i<i0||i>i1||j<j0||j>j1)return false;const k=(j*C+i)*3,r=plain[k],g=plain[k+1],b=plain[k+2];return g>34&&g>1.12*r&&g>1.08*b||p.flowers&&b>50&&b>1.3*g&&b>1.1*r},ways=[];
  for(let n=0;n<26;n++){
   let i=i0+floor(random()*(i1-i0+1)),j=j0;while(j<=j1&&!leaf(i,j))j++;if(j>j1)continue;const pts=[[(i+.5)*cw,(j+.5)*ch]];
   for(let miss=0,side=random()<.5?-1:1;j<j1&&miss<4;){if(random()<.18)side=-side;const next=[[side,1],[0,1],[-side,1]].find(([a,b])=>leaf(i+a,j+b));if(next){i+=next[0];j++;miss=0;pts.push([(i+.5)*cw,(j+.5)*ch])}else{j++;miss++}}
   if(pts.length>3)ways.push(pts)
  }
  if(ways.length)add(p.z>10?5:p.flowers?11:8,(a,b)=>({pts:ways[floor(a*ways.length)],D:200-p.z+.1,foot:y+(p.flowers?4:0),s,run:1.1+b*1.2,leaf:true}))
 }
 return o
}
// Slides, sticks a little and slides again.
const creep=u=>u-sin(u*TAU*3)/(TAU*3)*.85;
function along(p,u){if(p.length===2)return [mix(p[0][0],p[1][0],u),mix(p[0][1],p[1][1],u)];const f=sat(u)*(p.length-1),i=min(p.length-2,floor(f));return [mix(p[i][0],p[i+1][0],f-i),mix(p[i][1],p[i+1][1],f-i)]}
function runoff(w,now){
 const {L,marks:m,rings:o,depth,cols:C,rows:R,cw,ch}=w,t=now/JOURNEY,paths=w.paths||(w.paths=pathsOf(w)),white=[226,240,255];
 // One drop from the sky to the ground. at(u): place on the surface, 0 where it lands, 1 at the edge.
 const life=(e,at,q)=>{
  const [x,y]=at(0),v=520+q.s*.6,fall=(y+60)/v,A=e-fall,len=q.s>200?5:4;
  if(A<0){if(y<0)return;for(let j=0;j<len;j++)m.push([x,-60+v*e-j*8,q.D,j?124:39,[164,200,244],1-j/(len+1)]);return}
  if(A<.24&&y>0)crown(m,x,y,q.D,A/.24,1,q.s>300);
  if(A<q.run){const u=creep(A/q.run);for(let j=0;j<(q.leaf?2:3);j++){const g=u-j*(q.leaf?.05:.045);if(g<0)continue;const p=at(g);m.push([p[0],p[1],q.D,j?(q.leaf?39:124):q.leaf?42:48,q.leaf?[200,255,220]:white,(1-.32*j)*(q.leaf?.9:.95)])}return}
  // It hangs on the edge for a moment, then falls.
  const B=A-q.run-.16,[a,b]=at(1);if(B<0){m.push([a,b+3,q.D,48,white,.95]);return}
  const Y=b+4+.5*7.5*q.s*B*B,land=sqrt(max(0,q.foot-b-4)/(3.75*q.s));
  if(B<land){for(let j=0;j<3;j++)m.push([a,Y-j*8,q.D,j?124:48,[206,228,255],1-.3*j]);return}
  const C1=B-land;if(C1<.22)crown(m,a,q.foot,q.D,C1/.22,.8,false);
  if(C1<1){const Q=q.foot-L.hy,rx=(8+Q*.12)*pow(max(.03,C1),.6);if(Q>40)o.push({x:a,y:q.foot,q:Q,rx,ry:max(3,rx*(.20+.45*Q/FOCAL)),k:(1-C1)*.8})}
 };
 for(const d of paths){const turn=t*d.turns+d.p,n=floor(turn),e=(turn-n)*JOURNEY/d.turns,k=mod(n,d.turns),q=d.make(hash(d.i+31,k),hash(d.i+77,k+5));life(e,u=>along(q.pts,u),q)}
 // Umbrellas: down the cloth between two ribs, off the rim.
 for(const b of w.domes){
  const main=b.id===0,num=main?20:b.s>95?6:3;
  for(let i=0;i<num;i++){
   const key=b.id*40+i,turns=main?34+i%5*3:36+i%4*3,turn=t*turns+hash(key,2),n=floor(turn),e=(turn-n)*JOURNEY/turns,k=mod(n,turns),g=mix(-1.35,1.35,(i+hash(key,k))/num),u0=.12+.6*hash(key+9,k),at=u=>b.at(g,mix(u0,1,u*u)),p=at(0),c=floor(p[0]/cw),j=floor(p[1]/ch);
   if(c<0||c>=C||j<0||j>=R||abs(depth[4*C*j+2*c]-b.D)>.02&&!b.clear)continue;
   if(c<1||depth[4*C*j+2*c]>b.D+.02)continue;const [l,r]=cornersFor(w,200-b.D);if(2*c<l||2*c>=r)continue;
   life(e,at,{D:b.D+.03,s:b.s,foot:b.foot,run:.45+.35*hash(key+5,k)})
  }
 }
 // The dog: drops burst on its hood and back and run down the cape.
 const D=Math.fround(200-L.dog.z),x0=w.dog.at.head[0]-60,x1=w.dog.at.head[0]+230,top=x=>{const i=2*floor(x/cw);if(i<0||i>=2*C)return -1;for(let j=2*floor((L.hy-40)/ch);j<2*R;j+=2)if(abs(depth[j*2*C+i]-D)<.02&&w.rgb[j*2*C+i])return j*ch/2;return -1};
 for(let i=0;i<9;i++){
  const turns=40+i%4*5,turn=t*turns+hash(i,41),n=floor(turn),e=(turn-n)*JOURNEY/turns,x=mix(x0,x1,(i+hash(i+60,mod(n,turns)))/9),y=top(x);if(y<0)continue;
  const v=700,fall=(y+60)/v,A=e-fall;if(A<0){for(let j=0;j<5;j++)m.push([x,-60+v*e-j*8,D+.03,j?124:39,[164,200,244],1-j/6]);continue}
  if(A<.24)crown(m,x,y,D+.03,A/.24,1,true);if(A<.9){const Y=y+10+70*creep(A/.9),a=2*floor(x/cw),j=2*floor(Y/ch);if(j<2*R&&abs(depth[j*2*C+a]-D)<.02)m.push([x,Y,D+.03,48,white,.95*(1-A*.6)])}
 }
}
const INKS='.:;-+=icosxaeO0S8B#$@';
function particles(w,put){
 const {cells,raw,cols:C,rows:R,cw,ch,W,L,wet,depth,vis}=w,now=mod(w.tick,JOURNEY),t=now/JOURNEY;
 // Letters of the ground: full ones where a puddle mirrors, those of the stone and the asphalt elsewhere.
 for(let n=0;n<wet.length;n++){if(!vis[n])continue;const s=wet[n],q=s.k*4,l=w.shade[s.k]+(s.n-.5)*14;cells[q+3]=l<13?32:s.puddle>.5?l<26?46:l<44?58:l<68?61:l<100?111:l<150?48:56:s.code}
 // Letters of the people, the dog and what they hold. The brighter, the fuller the letter, and neighbours differ, so that
 // the type shows. Where light meets dark a stroke follows the outline. The ink stays empty.
 const noise=w.noise,lum=w.shade;
 for(let j=0,k=0;j<R;j++)for(let i=0;i<C;i++,k++){
  const q=k*4;if(raw[q+3]>4)continue;const v=lum[k];if(v<44){cells[q+3]=32;continue}
  const l=i?lum[k-1]:v,r=i<C-1?lum[k+1]:v,u=j?lum[k-C]:v,d=j<R-1?lum[k+C]:v,x=r-l,y=d-u,X=abs(x),Y=abs(y),e=min(l,r,u,d)<50&&X+Y>42;let g=.80+.42*sat((v-60)/130);
  if(e){cells[q+3]=X>2.1*Y?124:Y>2.3*X?(y>0?45:95):x*y>0?47:92;g=1.12}
  else cells[q+3]=INKS.charCodeAt(max(0,min(INKS.length-1,floor((v-30)/225*(INKS.length-4)+noise[k]*3.4-.2))));
  for(let c=0;c<3;c++)cells[q+c]=clamp8(raw[q+c]*g+6)
 }
 if(!w.tubes){w.tubes=[];for(const s of L.signs){const p=L.see(s.X,s.Y,s.z),a=s.w*p[2]/2,b=s.h*p[2];for(let j=max(0,Math.ceil((p[1]-b)/ch));j<min(R,floor(p[1]/ch));j++)for(let i=max(0,Math.ceil((p[0]-a)/cw));i<min(C,floor((p[0]+a)/cw));i++)w.tubes.push(j*C+i)}}
 for(const k of w.tubes)if(raw[k*4+3]>4){const v=w.shade[k];cells[k*4+3]=v>150?56:v>95?48:v>60?58:32}
 const over=(x,y,D,code,r,g,b,k)=>{const i=floor(x/cw),j=floor(y/ch);if(i<0||i>=C||j<0||j>=R||depth[4*C*j+2*i]>D)return;const q=4*(j*C+i);cells[q]=clamp8(mix(cells[q],r,k));cells[q+1]=clamp8(mix(cells[q+1],g,k));cells[q+2]=clamp8(mix(cells[q+2],b,k));cells[q+3]=code};
 for(const g of w.rings){
  const n=max(12,Math.ceil(g.rx/cw*7)),D=200-FOCAL*EYE/g.q;
  for(let i=0;i<n;i++){const a=i/n*TAU,c=cos(a),s=sin(a),X=g.x+c*g.rx,Y=g.y+s*g.ry,i1=floor(X/cw),j1=floor(Y/ch);if(i1<0||i1>=C||j1<0||j1>=R)continue;const m=w.wetAt[j1*C+i1];if(m<0||!vis[m]||wet[m].puddle<.5)continue;over(X,Y,D,abs(c)>.94?(c<0?40:41):abs(s)>.80?45:c*s<0?47:92,150,190,236,g.k*.55)}
 }
 for(const [x,y,D,code,c,k] of w.marks)if(k>.04)over(x,y,D,code,c[0],c[1],c[2],k);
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
