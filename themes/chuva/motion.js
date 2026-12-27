const hash=(a,b=0)=>{const v=sin(a*127.1+b*311.7+4.7)*43758.5453;return v-floor(v)};
const window01=(a,b,c,d,x)=>smooth(a,b,x)*(1-smooth(c,d,x));
const turnTo=(a,b,k)=>a+(mod(b-a+PI,TAU)-PI)*k;
// Value of a key list [time, ...values] at t, with soft starts and stops.
function keyed(list,t){let i=0;while(i<list.length-2&&t>=list[i+1][0])i++;const a=list[i],b=list[i+1],k=smooth(a[0],b[0],t);return a.slice(1).map((v,j)=>mix(v,b[j+1],k))}

// THE WALK. While her ramen is not ready, she strolls with the dog in front of the shop: a slow lap of LAP
// seconds that ends in a stop to look at the kitchen. The dog walks its own, slightly larger lap ahead of her
// and always on our side, so nobody hides it.
const LAP=40,REST=7,LADY_SIZE=1,DOG_SIZE=1.34,STAY=10;
function lapOf(L){
 const n=720,wide=(L.left+L.right)/6.72,lady=g=>[.14*wide+1.06*wide*cos(g),6.75+1.70*sin(g)],dog=g=>{g+=.26;return [.38*wide+1.60*wide*cos(g),6.02+1.62*sin(g)]};
 const table=f=>{const p=[],d=[0];for(let i=0;i<=n;i++){p.push(f(i/n*TAU));if(i)d.push(d[i-1]+Math.hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]))}return {p,d,total:d[n]}};
 return {n,lady:table(lady),dog:table(dog)}
}
function strideAt(lap,which,at,size,span){
 // at: share of her lap. Both follow the same angle; each one has its own distance for the feet.
 const {n,lady}=lap,T=lap[which],want=mod(at,1)*lady.total;let a=0,b=n;while(b-a>1){const m=a+b>>1;if(lady.d[m]<=want)a=m;else b=m}
 const u=(want-lady.d[a])/(lady.d[b]-lady.d[a]),p=T.p[a],q=T.p[b],back=T.p[(a+n-14)%n],on=T.p[(a+15)%n],steps=Math.round(T.total/size/span);
 return {X:mix(p[0],q[0],u),z:mix(p[1],q[1],u),yaw:atan2(on[0]-back[0],on[1]-back[1]),dist:mix(T.d[a],T.d[b],u)/T.total*steps*span}
}
function lapClock(t){
 const M=LAP-REST,e=1.4,c=mod(t,LAP);if(c>=M)return {k:0,v:0,rest:(c-M)/REST};
 const s=c<e?c*c/(2*e):c>M-e?M-e-(M-c)*(M-c)/(2*e):c-e/2;return {k:s/(M-e),v:min(1,c/e,(M-c)/e),rest:0}
}
// A click stops both of them. The dog wags, sits and looks at us; when it gets up they carry on from there.
function patience(w,now){
 const last=w.gestures[w.gestures.length-1];let p=w.sitting;
 if(p&&now<p.from){p=w.sitting=null;w.lag=0}
 if(last&&(!w.answered||last.at!==w.answered.at||last!==w.answered)){
  w.answered=last;
  if(p&&now<p.last+STAY-1.1){p.last=last.at;p.again=last.at;p.side*=-1}else if(!p||now>p.last+STAY+1.2){if(p)w.lag+=heldFor(p,now);p=w.sitting={from:last.at,last:last.at,again:last.at,side:1,aim:null}}else p.next=last
 }
 if(p&&now>p.last+STAY+1.2){w.lag=(w.lag||0)+heldFor(p,now);const next=p.next;p=w.sitting=next?{from:now,last:now,again:now,side:-1,aim:null}:null}
 return p
}
const heldFor=(p,now)=>{const e=now-p.from,E=p.last+STAY-p.from;if(e<=0)return 0;const down=min(e,.7),moved=down-down*down/1.4;if(e<E)return e-moved;const up=min(e-E,1.2);return e-moved-(up*up/2.4)-(e-E-up)};

// PASSERS-BY. Everybody goes from one door or alley to another. Whoever goes in comes out again later.
const FOLKS=[
 {cloth:[78,84,116],legs:[70,74,104],shoes:[60,50,54,.5],hair:[52,40,44],shirt:[226,232,244],tie:[196,60,70],bag:'case',hand:1,umbrella:{clear:true,color:[206,226,250]}},
 {coat:'long',cloth:[214,184,140],legs:[70,60,80],skirt:[70,60,80],shoes:[74,50,46,.5],hair:[60,42,40],cut:'long',bag:'tote',leather:[70,54,60],umbrella:{clear:true,color:[206,226,250]},size:.95},
 {cloth:[92,128,96],legs:[72,82,128],shoes:[210,206,200],hair:[66,46,40],cut:'hat',felt:[214,96,64],bag:'pack',leather:[190,120,60],skin:1,umbrella:{color:[70,150,214]}},
 {coat:'dress',cloth:[196,172,140],shirt:[92,120,176],skirt:[86,84,120],legs:[60,50,60],shoes:[70,50,50,.5],hair:[56,40,42],cut:'long',umbrella:{clear:true,color:[214,226,250]},size:.94},
 {coat:'long',cloth:[176,92,108],legs:[74,64,84],skirt:[74,64,84],shoes:[80,54,50],hair:[150,96,60],cut:'tail',umbrella:{color:[250,196,84]},size:.96,bag:'tote',leather:[120,80,60]},
 {cloth:[70,96,110],legs:[62,66,90],shoes:[66,56,56,.4],hair:[180,176,184],skin:1,umbrella:{color:[104,112,190]},size:.98}
];
const TRIPS=[
 {who:0,a:'alleyR',b:'ramen',t:118,lane:-1.25},{who:1,a:'ramen',b:'alleyR',t:53,lane:.35},{who:2,a:'alleyL',b:'cafe',t:84,lane:1.5},{who:3,a:'cafe',b:'edge',t:96,lane:0},
 {who:5,a:'edge',b:'alleyR',t:55,lane:2.9},{who:4,a:'alleyR',b:'edge',t:115,lane:1.6},{who:2,a:'cafe',b:'alleyL',t:40,lane:.75},{who:1,a:'alleyL',b:'ramen',t:111,lane:-.9},
 {who:0,a:'ramen',b:'alleyL',t:69,lane:-.35},{who:3,a:'alleyR',b:'cafe',t:19,lane:2.2}
];
const PACE=.50;
function tripsOf(L){
 const spot=(id,flip)=>{
  if(id==='edge'){const X=L.right-1.2,z=FOCAL*X/(L.W-L.vx+260),o=[[X,z],[X-.25,(z+8)/2],[L.right-1.7,9.2]];return flip?o.reverse():o}
  const d=L.doors[id],z=(d.z0+d.z1)/2,W=d.side<0?-L.left:L.right,s=-d.side,o=[[W-s*1.5,z],[W-s*.6,z],[W+s*.25,z],[W+s*1.05,z+(d.z0<14?.25:-.4)]];return flip?o.reverse():o
 };
 return TRIPS.map(t=>{
  const A=spot(t.a),B=spot(t.b,true),za=A[A.length-1][1],zb=B[0][1],lane=t.lane*(t.lane<0?L.left/2.65:L.right/4.08),mid=[];
  for(let i=1;i<4;i++)mid.push([lane+.10*sin(i*2.1),mix(za,zb,i/4)]);
  const c=[...A,...mid,...B],p=[],d=[0];for(let i=0;i<=400;i++){p.push(spline(c,i/400));if(i)d.push(d[i-1]+Math.hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]))}
  return {...t,p,d,total:d[400],time:d[400]/PACE,dry:id=>id==='ramen'||id==='cafe'}
 })
}
function tripAt(t,now){
 const e=mod(now-t.t,JOURNEY);if(e>t.time)return null;
 const want=e*PACE;let a=0,b=400;while(b-a>1){const m=a+b>>1;if(t.d[m]<=want)a=m;else b=m}
 const u=(want-t.d[a])/(t.d[b]-t.d[a]+1e-6),p=t.p[a],q=t.p[b],B=t.p[max(0,a-5)],F=t.p[min(400,a+6)];
 let open=1;if(t.dry(t.a))open=smooth(1.9,2.7,want);if(t.dry(t.b))open=min(open,smooth(1.9,2.7,t.total-want));
 return {X:mix(p[0],q[0],u),z:mix(p[1],q[1],u),yaw:atan2(F[0]-B[0],F[1]-B[1]),dist:want/(FOLKS[t.who].size||1),go:1,open}
}
// Which samples of the screen see through an outline.
function maskOf(w,pts){
 const {width:mw,height:mh,W}=w,m=new Uint8Array(mw*mh),n=pts.length;
 for(let j=0;j<mh;j++){const y=(j+.5)*H/mh,X=[];for(let a=0,b=n-1;a<n;b=a++){const p=pts[a],q=pts[b];if(p[1]>y!==q[1]>y)X.push(p[0]+(q[0]-p[0])*(y-p[1])/(q[1]-p[1]))}X.sort((a,b)=>a-b);for(let a=0;a+1<X.length;a+=2)for(let i=max(0,Math.ceil(X[a]*mw/W-.5));i<=min(mw-1,X[a+1]*mw/W-.5);i++)m[j*mw+i]=1}
 return m
}
// Someone in a doorway: what is behind the wall only shows through the opening.
function gateFor(w,m){
 const {L}=w;for(const id in L.doors){
  const d=L.doors[id],W=d.side<0?-L.left:L.right,inside=(m.X-W)*d.side;if(inside<-.45||m.z<d.z0-1||m.z>d.z1+1)continue;
  const door=w.gates[id]||(w.gates[id]=maskOf(w,[L.see(W,0,d.z0),L.see(W,0,d.z1),L.see(W,d.y,d.z1),L.see(W,d.y,d.z0)])),g=w.gate||(w.gate=new Uint8Array(door.length)),mw=w.width,x=floor(L.see(W,0,m.z)[0]*mw/w.W);
  g.set(door);for(let j=0;j<w.height;j++)d.side<0?g.fill(1,j*mw+max(0,x),(j+1)*mw):g.fill(1,j*mw,j*mw+min(mw,x));
  INK.mask=g;return inside
 }
 return -9
}

// THE COOK. One bowl every 30 seconds: he comes back with a clean bowl, stirs the pot, lifts the noodles and
// shakes the water off, tips them into the bowl, adds broth, sprinkles spring onions and takes it to the customer.
// Places in metres around him: x to the right of the screen, y up, f towards us.
const BOWL=30,POT=[-.29,1.12],DISH=[.13,.955];
const RIGHT=[[0,-.02,1.10,.34],[3.0,-.02,1.10,.34],[3.6,.03,.98,.34],[4.6,-.26,1.34,.30],[9,-.26,1.34,.30],[10.3,-.25,1.58,.34],[13.0,-.25,1.58,.34],[14.3,.08,1.42,.36],[15.6,.08,1.42,.36],[16.8,-.26,1.36,.32],[17.8,-.26,1.26,.32],[18.8,-.25,1.46,.34],[20.2,.03,1.34,.36],[21.6,.03,1.34,.36],[22.8,-.24,.98,.24],[25.8,-.24,.98,.24],[26.6,.03,.98,.34],[27.4,-.02,1.10,.34],[30,-.02,1.10,.34]];
const LEFT=[[0,.22,1.10,.34],[3.0,.22,1.10,.34],[3.6,.23,.98,.34],[4.6,.27,.98,.22],[13,.27,.98,.22],[14.2,.25,.99,.32],[21.8,.25,.99,.32],[22.8,.15,1.24,.36],[25.6,.15,1.24,.36],[26.6,.23,.98,.34],[27.4,.22,1.10,.34],[30,.22,1.10,.34]];
const WHITE=[244,240,232],STEEL=[186,192,206,.7],CHINA=[250,244,236],INDIGO=[66,82,190],BRAID=[255,214,120];
function kitchen(w,now){
 const {L}=w,z0=5.6,s=FOCAL/z0,x0=w.stove,t=mod(now,BOWL),X0=(x0-L.vx)/s,out=(w.open1-x0)/s+.46;
 const walk=1-smooth(.4,3.0,t)+smooth(27.4,29.8,t),off=out*walk,step=sin(t*7.5)*window01(0,.2,.8,1,walk*(1-walk)*4),at=(x,y,f)=>[X0+x,y,z0-f];
 const me=(x,y,f)=>at(x+off,y+.008*abs(step),f);
 INK.mask=w.hatch;INK.kind=1;INK.fog=0;INK.l1=unit3(-.35,.75,.55);INK.c1=[.74,.60,.42];INK.l2=unit3(.8,.2,.5);INK.c2=[.26,.20,.14];INK.amb=[.44,.37,.32];INK.rim=[130,84,40];
 let R=keyed(RIGHT,t),F=keyed(LEFT,t);const stir=window01(4.4,5,8.7,9.2,t),shake=window01(10.3,10.7,12.7,13,t),dash=window01(22.7,23,25.4,25.7,t),tip=window01(14.2,14.8,15.3,16,t),pour=window01(20.2,20.7,21.3,21.8,t),carry=t<3.6||t>26.7;
 const turn=t*TAU*.42;R[0]+=stir*.055*cos(turn);R[2]+=stir*.05*sin(turn);R[1]+=shake*.075*cos(t*TAU*1.15)-shake*.03;F[1]+=dash*.028*sin(t*TAU*1.6);F[0]+=dash*.03*sin(t*TAU*.7);
 // Body. He leans over what he is doing and follows it with the head.
 const busy=sat(1-walk*3),eye=mix((R[0]+F[0])/2,stir+shake>.3?-.28:R[0]*.6+.05,busy),lean=eye*.22*busy,yaw=PI-eye*1.5*busy-walk*1.15*(t<15?-1:1),sway=.010*sin(now*TAU*.35),bow=.03*busy;
 robe([[me(lean+sway,1.485,.05),.080,.070],[me(lean+sway,1.450,.04),.185,.105],[me(lean*.9+sway,1.33,.03),.215,.125],[me(lean*.4,1.02,.0),.190,.130],[me(0,.78,0),.205,.140]],PI,(u,k)=>{const v=u-.02;return abs(v+.35*(k-.30))<.06&&k<.55?[150,140,140]:k>.60?INDIGO:[206,204,206]});
 const h=me(lean*1.35+sway*1.4,1.650-bow*.5,.075+bow),q=body(h[0],h[2],yaw,1.10,h[1]),SK=[255,208,168];
 cap(me(lean+sway,1.46,.05),h,.058,.052,SK.map(v=>v*.8));orb(q(0,0,.004),.088,.118,.098,yaw,SK);orb(q(0,.028,-.030),.099,.106,.094,yaw,[60,44,44]);
 // White towel tied around the head.
 orb(q(0,.078,-.006),.106,.058,.110,yaw,WHITE);cap(q(-.07,.052,.068),q(.07,.052,.068),.024,.024,WHITE);cap(q(.02,.05,-.115),q(.05,.0,-.150),.022,.014,WHITE);
 const blink=mod(now,5)<.14;for(const e of [-1,1]){if(!blink)orb(q(e*.036,-.004,.090),.016,.018,.012,yaw,[30,20,24]);cap(q(e*.022,.022,.095),q(e*.052,.020,.084),.0065,.0065,[60,44,44])}
 orb(q(0,-.030,.106),.015,.018,.016,yaw,SK.map(v=>v*1.08));cap(q(-.024,-.066,.090),q(.024,-.066,.090),.0065,.0065,[170,84,74]);
 const Rh=me(...R),Lh=me(...F);
 for(const [side,hand] of [[-1,Rh],[1,Lh]]){
  const a=me(lean+sway+side*.195,1.405,.05),e=bend3(a,hand,.27,.25,[side*.75,-.75,.1]);cap(a,e,.062,.052,WHITE);cap(e,between(e,hand,.45),.054,.048,WHITE);cap(between(e,hand,.4),hand,.040,.032,SK);orb(hand,.036,.036,.036,0,SK)
 }
 // Tools in the right hand: long chopsticks, the noodle basket, then the ladle.
 w.drops=[];
 const spoon=at=>{cap(Rh,at,.013,.013,STEEL)},hang=(dx,dy)=>[Rh[0]+dx,Rh[1]+dy,Rh[2]-.02];
 if(t>3.9&&t<9.2){for(const d of [-.012,.014])cap(hang(d*1.6,.07),hang(d-.02,-.27),.010,.008,[255,170,90])}
 else if(t>=9.2&&t<16.3){
  const a=tip*1.5,b=hang(-.02+.10*sin(a),-.17*cos(a)-.02);spoon(b);const c=(x,y)=>[b[0]+x*cos(a)-y*sin(a)*-1,b[1]+y*cos(a)-x*sin(a)*-1,b[2]-.02];
  const up=smooth(9.6,10.4,t);if(t<15.1)for(let i=0;i<6;i++){const x=-.070+i*.028;cap(c(x,.020),c(x*.92,-.12-(.055+.030*(i%2))*up),.014,.011,i%2?[255,206,66]:[255,230,130])}
  cap(c(-.088,.0),c(-.056,-.115),.012,.011,STEEL);cap(c(.088,.0),c(.056,-.115),.012,.011,STEEL);cap(c(-.056,-.115),c(.056,-.115),.012,.012,STEEL);cap(c(-.092,.004),c(.092,.004),.013,.013,STEEL);
  if(t>9.9&&t<13.2)w.drops.push({p:see3(c(0,-.20)),k:shake,y:see3(at(POT[0],POT[1],.3))[1],c:[210,230,255]});
  if(tip>.5&&t<15.6){const f=see3(c(.02,-.02)),g=see3(at(...DISH,.33));for(let i=0;i<5;i++)cap(c(-.05+i*.025,-.02),at(DISH[0]-.05+i*.025,DISH[1]+.04,.36),.012,.012,i%2?[255,206,66]:[255,230,130])}
 }else if(t>=16.3&&t<22.4){const b=hang(-.01,-.20+.03*pour);spoon(b);orb([b[0],b[1]-.01,b[2]-.02],.066,.042,.050,0,STEEL);if(t>17.6&&t<21.2)orb([b[0],b[1]+.012,b[2]-.04],.054,.018,.040,0,[255,150,50]);if(pour>.4)cap([b[0]+.04,b[1]-.01,b[2]-.03],at(DISH[0],DISH[1]+.01,.35),.016,.013,[255,160,60])}
 if(dash>.2)w.drops.push({p:see3([Lh[0],Lh[1]-.03,Lh[2]]),k:dash,y:see3(at(...DISH,.33))[1],c:[120,255,110],green:1});
 // The bowl travels with his hands; on the counter it fills step by step.
 const b=carry?[(R[0]+F[0])/2+off,mix(DISH[1]-.045,(R[1]+F[1])/2-.05,t<3.6?1-smooth(3,3.6,t):smooth(26.7,27.4,t))]:[DISH[0],DISH[1]-.045],B=(x,y,f=.35)=>at(b[0]+x*1.3,b[1]+y*1.3,f);
 robe([[B(0,.068),.140,.05],[B(0,.030),.122,.05],[B(0,-.005),.078,.04]],0,(u,k)=>k<.30?[214,60,50]:CHINA);cap(B(-.045,-.018),B(.045,-.018),.012,.012,CHINA);
 const noodles=smooth(14.6,15.5,t),broth=smooth(20.5,21.6,t),green=smooth(23,25.4,t);if(t>14){cap(B(-.075,.070,.36),B(.075,.070,.36),.016*noodles,.016*noodles,mix3c([255,216,100],[250,160,60],broth*.6));cap(B(-.04,.088,.37),B(.04,.090,.37),.016*noodles,.014*noodles,[255,230,140])}
 if(green>0){for(let i=0;i<5;i++)if(green>i/5)orb(B(-.055+i*.027,.098-.006*(i%2),.42),.017,.014,.01,0,[90,240,80]);if(green>.5)cap(B(.030,.100,.41),B(.070,.150,.41),.016,.012,[40,60,60])}
 w.steamAt=[[see3(at(POT[0],POT[1]+.06,.3)),1],[see3(B(0,.10)),(t<3.6?0:.25+.75*noodles)*(1-.2*walk)]];
 INK.mask=null
}
const mix3c=(a,b,t)=>a.map((v,i)=>mix(v,b[i],t));
// What never moves in the kitchen: the pot, a pile of bowls, chopsticks in a jar and the lamps.
function counter(w){
 const {L}=w,z0=5.6,s=FOCAL/z0,X0=(w.stove-L.vx)/s,at=(x,y,f)=>[X0+x,y,z0-f];
 INK.mask=w.hatch;INK.kind=1;INK.fog=0;INK.l1=unit3(-.35,.75,.55);INK.c1=[.74,.62,.46];INK.l2=unit3(.8,.2,.5);INK.c2=[.26,.20,.14];INK.amb=[.42,.37,.34];INK.rim=[130,84,40];
 robe([[at(POT[0],1.10,.30),.165,.06],[at(POT[0],1.085,.30),.172,.06],[at(POT[0],1.07,.30),.158,.06],[at(POT[0],.86,.30),.158,.06]],0,(u,k)=>k<.5?[226,232,240,.6]:abs(u+.45)<.10?[250,250,255]:STEEL);
 for(const x of [-.19,.19])cap(at(POT[0]+x*.9,1.02,.30),at(POT[0]+x,.99,.30),.016,.016,[90,94,110]);
 const right=(w.open1-w.stove)/s-.11;for(let i=0;i<5;i++)robe([[at(right,.945+i*.032,.24),.082,.04],[at(right,.915+i*.032,.24),.050,.03]],0,(u,k)=>k<.45?[90,120,210]:CHINA);
 if(L.W>2200){for(let i=0;i<4;i++)robe([[at(right-.20,.945+i*.032,.24),.082,.04],[at(right-.20,.915+i*.032,.24),.050,.03]],0,(u,k)=>k<.45?[214,70,60]:CHINA)}
 INK.mask=null
}
// Cloths over the counter and the door, and the red lantern: they move a little with the wind.
function awnings(w,now){
 const {L}=w,S=L.shop,X=-L.left+.10,a=mod(now,JOURNEY)*TAU/JOURNEY,wind=i=>.5*sin(33*a+i*.8)+.3*sin(20*a-i*.5)+.2*sin(51*a+i*1.7),cloth=[74,82,176],n=6;
 INK.kind=1;INK.fog=0;INK.amb=[.62,.62,.72];INK.l1=unit3(0,.2,1);INK.c1=[.36,.30,.26];INK.c2=[0,0,0];INK.rim=[0,0,0];
 const strip=(z0,z1,top,low,i,m,bowl)=>{const d=wind(i),A=L.see(X,top,z0),B=L.see(X,top,z1),C=L.see(X+.10*d+.03,low+.012*abs(d),z1),D=L.see(X+.10*wind(i-.6)+.03,low,z0),mid=L.see(X+.05*d,(top+low)/2,z1);
  sheet([A,B,mid,C,D],m,(x,y)=>{const u=(x-A[0])/(B[0]-A[0]),f=.80+.34*sin(u*5+d*2+i);return cloth.map(v=>v*f)});
  if(bowl){const c=[(A[0]+B[0]+C[0]+D[0])/4+4,mix((A[1]+B[1])/2,(C[1]+D[1])/2,.60)],r=(B[0]-A[0])*.34;sheet([[-1,-.1],[1,-.1],[.62,.66],[-.62,.66]].map(p=>[c[0]+p[0]*r,c[1]+p[1]*r]),m-.02,[255,250,240]);for(const x of [-.4,.3])sheet([[x-.12,-.4],[x+.12,-.4],[x+.24,-1.1],[x,-1.1]].map(p=>[c[0]+p[0]*r,c[1]+p[1]*r]),m-.02,[236,236,250])}
 };
 for(let i=0;i<n;i++){const g=i/n,h=(i+.93)/n,z=u=>1/mix(1/(S.z0-.02),1/(S.z1+.02),u);strip(z(g),z(h),2.60,2.13,i,5.3,i===3)}
 const d=L.doors.ramen;for(let i=0;i<2;i++)strip(mix(d.z0,d.z1,i/2),mix(d.z0,d.z1,(i+.9)/2),2.16,1.72,i+8,9.2,false);
 // Lantern.
 const B=L.lantern,sw=.035*sin(27*a)+.015*sin(44*a+1),P=(x,y,f=0)=>[B.X+x+sw*(1.1-(y-B.Y)),y,B.z-f],h=B.h,r=B.r,glow=1+.05*sin(80*a)+.03*sin(133*a);
 INK.amb=[.78*glow,.72*glow,.70*glow];INK.c1=[.40,.34,.26];INK.rim=[90,10,0];
 const rings=[];for(let i=0;i<=16;i++){const u=i/16;rings.push([P(0,B.Y+h*(1-u)),r*(.50+.52*pow(sin(PI*mix(.13,.87,u)),.62)),r*.9])}
 robe(rings,0,(u,t)=>{const rib=mod(t*13,1)<.24?.66:1,c=1-.42*u*u;return [255*c*rib,(52+58*(1-u*u)*(1-abs(t-.5)))*c*rib,40*c*rib]});
 for(const y of [B.Y-.035,B.Y+h+.03])robe([[P(0,y+.04),r*.60,r],[P(0,y-.04),r*.60,r]],0,[60,40,46]);
 cap(P(0,B.Y+h+.06),[B.X,B.Y+h+.30,B.z],.012,.012,[120,90,80]);
 INK.amb=[1,1,1];['ra','dash','me','n'].forEach((g,i)=>{for(const s of STROKES[g])for(let j=0;j+1<s.length;j++){const f=p=>{const v=P((p[0]-.5)*r*1.30,B.Y+h*(.90-.205*(i+p[1]*.86))),e=1-r*1.02/B.z;return [v[0]*e,EYE+(v[1]-EYE)*e,B.z*e]};cap(f(s[j]),f(s[j+1]),.0175,.0175,[20,2,6])}})
}
// Poles, wires and the street lamp stand still and are painted once.
function street(w){
 const {L}=w,wire=(a,b,sag,r=.012)=>{let p=a;for(let i=1;i<=10;i++){const u=i/10,q=[mix(a[0],b[0],u),mix(a[1],b[1],u)-sag*4*u*(1-u),1/mix(1/a[2],1/b[2],u)];cap(p,q,r,r,[50,58,84]);p=q}};
 for(const p of L.poles){
  lightAt(p.X,p.z);INK.kind=1;const c=[60,56,76];robe([[[p.X,p.y,p.z],p.r*.8,p.r*.8],[[p.X,0,p.z],p.r,p.r]],0,(u,t)=>mod(t*24,1)<.07?[60,58,76]:c);
  for(const y of [5.2,4.6])cap([p.X-.85,y,p.z],[p.X+.85,y,p.z],.05,.05,[60,60,84]);for(const y of [5.32,4.72])for(const x of [-.8,-.45,.45,.8])cap([p.X+x,y-.08,p.z],[p.X+x,y+.05,p.z],.035,.035,[150,160,186]);
  if(p.z<20){robe([[[p.X+.30,4.35,p.z-.1],.19,.19],[[p.X+.30,3.70,p.z-.1],.19,.19]],0,[74,80,108])}
 }
 const P=L.poles;INK.fog=0;INK.amb=[.6,.6,.7];
 for(let i=0;i+1<P.length;i++)for(const [y,x] of [[5.36,-.8],[5.36,.8],[4.76,-.45],[4.76,.8]])wire([P[i].X+x,y,P[i].z],[P[i+1].X+x,y,P[i+1].z],.35);
 for(const [x,y] of [[-.8,5.36],[.8,5.36],[.45,4.76]])wire([P[0].X+x,y,P[0].z],[P[0].X+x-.2,y+1.1,5],.3,.010);
 wire([P[0].X+.8,5.3,P[0].z],[L.right,6.2,17],.8);wire([P[0].X+.8,4.7,P[0].z],[L.right,5.0,14],.7);wire([P[1].X+.8,5.3,P[1].z],[L.right,6,26],.8,.016);
 const A=L.lamp;lightAt(A.X,A.z);INK.fog=0;cap([P[0].X,A.Y+.25,A.z],[A.X-.1,A.Y+.32,A.z],.035,.03,[110,110,130]);INK.amb=[1.1,1.1,1.1];cap([A.X-.24,A.Y+.10,A.z],[A.X+.24,A.Y+.10,A.z],.10,.10,[120,116,120]);cap([A.X-.20,A.Y,A.z-.1],[A.X+.20,A.Y,A.z-.1],.08,.08,[255,236,176])
}

const LADY={coat:'long',cloth:[92,98,196],legs:[52,48,72],boots:[58,52,72,.6],skirt:[52,48,72],shoes:[62,54,74,.6],hair:[72,48,48],cut:'bun',bag:'tote',leather:[74,132,112],hand:-1,span:.56,umbrella:{color:[255,44,52]},wide:.60,high:1.78};
// Everything drawn twice: once as it is and once upside down in the wet asphalt.
function both(X,z,f,mirror=true){INK.mirror=false;lightAt(X,z);const r=f();if(mirror){INK.mirror=true;lightAt(X,z);f();INK.mirror=false}return r}
function pose(w,time,now){
 // clock: seconds into the film, so that its end meets its beginning. Clicks use the real time.
 const {L}=w,clock=mod(now,JOURNEY);INK.w=w;INK.L=L;INK.mask=null;INK.mirror=false;w.marks=[];
 if(!w.still){
  const S=L.shop,q=(y,z)=>L.see(-L.left,y,z);w.open0=q(1,S.z0)[0];w.open1=q(1,S.z1)[0];w.stove=mix(w.open0,w.open1,L.W<2200?.63:.55);w.gates={};w.lag=0;
  w.hatch=maskOf(w,[q(S.sill+.02,S.z0),q(S.sill+.02,S.z1),q(S.top,S.z1),q(S.top,S.z0)]);
  w.lap=lapOf(L);w.trips=tripsOf(L);w.veil=new Float32Array(w.cols*w.rows);
  street(w);counter(w);w.still={rgb:w.rgb.slice(),depth:w.depth.slice()}
 }else{w.rgb.set(w.still.rgb);w.depth.set(w.still.depth)}
 INK.veil=w.veil;w.veil.fill(0);
 kitchen(w,clock);awnings(w,clock);
 // Passers-by, the ones far away first.
 w.crowd=w.trips.map(t=>[t,tripAt(t,clock)]).filter(q=>q[1]).sort((a,b)=>b[1].z-a[1].z);
 for(const [t,m] of w.crowd){const inside=gateFor(w,m);both(m.X,m.z,()=>person(FOLKS[t.who],m),inside<-.4&&m.z<16);INK.mask=null}
 // She and the dog.
 const p=patience(w,now),held=(w.lag||0)+(p?heldFor(p,now):0),c=lapClock(now-held),e=p?now-p.from:0,E=p?p.last+STAY-p.from:0,flow=p?max(1-sat(e/.7),sat((e-E)/1.2)):1,go=c.v*flow;
 const at=c.k+.52,m=strideAt(w.lap,'lady',at,LADY_SIZE,LADY.span),d=strideAt(w.lap,'dog',at,DOG_SIZE,.40),beat=clock*TAU;
 const calm=p?1-smooth(E-.9,E,e):0,on=(a,b)=>p?smooth(a,b,e)*calm:0,us=atan2(-d.X,-d.z);
 if(p&&p.aim===null){const a=us+.80,b=us-.80,gap=x=>abs(mod(x-d.yaw+PI,TAU)-PI);p.aim=gap(a)<gap(b)?a:b}
 const pause=c.rest?window01(0,.14,.86,1,c.rest):0,turned=p?turnTo(d.yaw,p.aim,on(.45,1.5)):d.yaw,sit=on(1.35,2.15),stepping=p?window01(.4,.6,1.4,1.6,e)+window01(E-.9,E-.7,E-.15,E,e):0;
 // The head turns to us first; the neck does not go further than the shoulder until the body follows.
 let look=turnTo(turned,us,on(.10,.65));const twist=mod(look-turned+PI,TAU)-PI;look=turned+max(-1.45,min(1.45,twist));
 const sniff=pause*window01(.10,.22,.50,.60,c.rest)*(1-on(0,.3)),peek=pause*window01(.62,.70,.84,.92,c.rest)*(1-on(0,.3));if(!p)look+=.22*sin(beat*.15)*go+(-.7)*peek;
 const nod=p?window01(.1,.35,1.7,2.1,now-p.again)*.30*p.side+.24*sin(beat*.2+1)*on(3,4)*(1-window01(0,.3,1.8,2.2,now-p.again)):0,joy=on(.05,.4);
 const dog={...d,yaw:turned,go:max(go,stepping*.55),sit,look,tilt:nod,perk:max(joy,.3),wag:mix(.22*sin(beat*1.1),1.05*sin(beat*2.5),joy),sniff,pant:joy>.5?.5+.5*sin(beat*2):0,up:sit*.10,paw:pause*window01(.36,.44,.52,.58,c.rest)*(1-joy)*abs(sin(beat*.8))};
 if(stepping>0)dog.dist=d.dist+(e<E?e:e-E)*.5;
 const toDog=atan2(d.X-m.X,d.z-m.z),toShop=atan2(-L.left-m.X,7-m.z),clampTurn=(a,b)=>max(-1.05,min(1.05,mod(b-a+PI,TAU)-PI)),face=mix(clampTurn(m.yaw,toShop)*pause,clampTurn(m.yaw,toDog),on(.7,1.5));
 const right=body(m.X,m.z,m.yaw,1),hand=right(.27,.98+.015*sin(m.dist/LADY.span*TAU),.10);
 const lady=both(m.X,m.z,()=>person(LADY,{...m,go,lookYaw:face,nod:on(.7,1.5)*.5,sway:.010*sin(beat*.2)*(1-go),idle:1,hand,spin:.10*sin(mod(now,JOURNEY)*TAU/JOURNEY*9),tip:-.07}));
 const pup=both(d.X,d.z,()=>shiba(dog));
 // The street gets darker right behind them, so they stand out.
 {const a=see3([m.X,.85,m.z]),b=see3([d.X,.45,d.z]);w.cast(a[0],a[1],.62*a[2],1.05*a[2],.70);w.cast(b[0],b[1],.80*b[2],.75*b[2],.85)}
 // Leash, slack between the hand and the collar.
 lightAt(d.X,d.z);const a=lady.h2,b=pup.collar,gap=Math.hypot(a[0]-b[0],a[2]-b[2]),sag=.10+.30*sat(1-gap/1.1);let q=a;for(let i=1;i<=9;i++){const u=i/9,n=between(a,b,u);n[1]=max(.03,n[1]-sag*4*u*(1-u));cap(q,n,.011,.011,[255,60,56]);q=n}
 w.lady={...m,go};w.dog={...dog,at:pup};w.rim=[lady.grip,m]
}

// WATER AND LIGHT
function puddles(w){
 const {cols:C,rows:R,cw,ch,W,L,planes:[far,mid]}=w,SX=W/TYPE.mapX,SY=H/TYPE.mapY,list=[],random=rng(91);random();random();
 for(let j=0;j<R;j++)for(let i=0;i<C;i++){
  const x=(i+.5)*cw,y=(j+.5)*ch;if(y<L.hy+2)continue;const X=min(SX-1,floor(x/TYPE.mapX)),Y=min(SY-1,floor(y/TYPE.mapY));if(mid[(Y*SX+X)*4+3]>127)continue;
  let tag=-1,weight=0;L.signs.forEach((s,n)=>{const p=L.see(s.X,0,s.z),g=exp(-(((x-p[0]+20)/90)**2));if(s.id!=='sake'&&g>.2){tag=n;weight=g}});
  list.push({k:j*C+i,x,y,X,Y,q:y-L.hy,n:random(),tag,weight})
 }
 return list
}
// One of the signs has a tired tube: it blinks for a moment every 20 seconds.
const neonAt=(id,now)=>{const t=mod(now,20);if(id==='karaoke')return t>13&&t<14.1?[.25,1,.35,1,1,.3,1][floor((t-13)/.158)]??1:.96+.04*sin(t*TAU*3);if(id==='cafe')return .95+.05*sin(t*TAU*.5);return 1};
function halo(w,list,x,y,rx,ry,c,a){const {cols:C,rows:R,cw,ch}=w;for(let j=max(0,floor((y-ry)/ch));j<min(R,(y+ry)/ch);j++)for(let i=max(0,floor((x-rx)/cw));i<min(C,(x+rx)/cw);i++){const d=Math.hypot(((i+.5)*cw-x)/rx,((j+.5)*ch-y)/ry);if(d<1)list.push(j*C+i,(1-d)**2*a,c)}}
function ambient(w){
 const {raw,shade,cols:C,rows:R,cw,ch,W,L,veil}=w,now=mod(w.tick,JOURNEY),t=mod(now,JOURNEY)*TAU/JOURNEY,far=w.planes[0],SX=W/TYPE.mapX,wet=w.wet||(w.wet=puddles(w)),level=L.signs.map(s=>neonAt(s.id,now)),shine=w.shine||(w.shine=new Float32Array(C*R));
 // Boards.
 L.signs.forEach((s,n)=>{if(level[n]===1)return;const p=L.see(s.X,s.Y,s.z),a=s.w*p[2]/2+8,b=s.h*p[2]+8;for(let j=max(0,floor((p[1]-b)/ch));j<min(R,(p[1]+8)/ch);j++)for(let i=max(0,floor((p[0]-a)/cw));i<min(C,(p[0]+a)/cw);i++){const q=(j*C+i)*4;if(raw[q+3]<5)continue;for(let c=0;c<3;c++)raw[q+c]*=level[n];shade[q>>2]=max(raw[q],raw[q+1],raw[q+2])}});
 // Asphalt: the painted columns are read a little to the side, row by row, and broken into ripples.
 for(const s of wet){
  const q=s.k*4,f=raw[q+3];if(f<=2||f===4||f===7){shine[s.k]=-1;continue}
  const deep=s.q/550,roll=sin(s.y*.36-31*t+1.3*sin(s.x*.013+7*t)),fine=sin(s.y*.83+s.x*.021+47*t+s.n*1.6),shift=(1.2+5*deep)*(roll+.6*fine),X=max(0,min(SX-1,floor(s.X+shift))),m=(s.Y*SX+X)*4;
  const v=1.18+.46*roll+.30*fine,g=s.tag<0?1:mix(1,level[s.tag],s.weight);const h=w.shadow[s.k]*.5+.5;let r=far[m]*v*g*h,G=far[m+1]*v*g*h,b=far[m+2]*v*g*h;
  if(f===3){const e=.80*(.80+.25*roll);r=r*.30+raw[q]*e;G=G*.30+raw[q+1]*e;b=b*.30+raw[q+2]*e}
  raw[q]=clamp8(r);raw[q+1]=clamp8(G);raw[q+2]=clamp8(b);raw[q+3]=6;shade[s.k]=max(raw[q],raw[q+1],raw[q+2]);shine[s.k]=roll*.6+fine*.4
 }
 // Lamps light the damp air around them.
 if(!w.halos){const o=w.halos=[],B=L.lantern,p=L.see(B.X,B.Y+B.h/2,B.z),a=L.see(L.lamp.X,L.lamp.Y,L.lamp.z),k=L.see(L.signs[2].X,L.signs[2].Y+.35,14);halo(w,o,p[0],p[1],210,250,[120,34,14],.9);halo(w,o,a[0],a[1]+20,190,190,[150,110,54],1.1);halo(w,o,k[0],k[1],100,90,[90,64,30],.7);
  for(let j=0;j<R;j++){const y=(j+.5)*ch,u=(y-a[1])/(L.see(0,0,L.lamp.z)[1]-a[1]);if(u<0||u>1)continue;const r=16+100*u;for(let i=max(0,floor((a[0]-r)/cw));i<min(C,(a[0]+r)/cw);i++){const d=((i+.5)*cw-a[0])/r;if(abs(d)<1)o.push(j*C+i,(1-d*d)*(1-u*.8)*.42,[120,96,56])}}}
 const add=(k,e,c)=>{const q=k*4;raw[q]=clamp8(raw[q]+c[0]*e);raw[q+1]=clamp8(raw[q+1]+c[1]*e);raw[q+2]=clamp8(raw[q+2]+c[2]*e);shade[k]=max(raw[q],raw[q+1],raw[q+2])};
 for(let i=0;i<w.halos.length;i+=3)if(raw[w.halos[i]*4+3]>4)add(w.halos[i],w.halos[i+1],w.halos[i+2]);
 for(let k=0;k<veil.length;k++)if(veil[k]>0)add(k,veil[k],[34,48,66]);
 // Steam: soft puffs that rise, spread and thin out.
 for(const [p,power] of w.steamAt){if(power<.05)continue;for(let i=0;i<9;i++){
  const u=mod(now/6+i/9,1),x=p[0]+(16*sin(u*5+i*2.4)+10*sin(i*7))*(.4+u),y=p[1]-190*u,r=16+38*u,e=.62*power*smooth(0,.12,u)*pow(1-u,1.3);
  for(let j=max(0,floor((y-r)/ch));j<=min(R-1,(y+r)/ch);j++)for(let k=max(0,floor((x-r)/cw));k<=min(C-1,(x+r)/cw);k++){const d=(((k+.5)*cw-x)/r)**2+(((j+.5)*ch-y)/r)**2;if(d<1&&w.hatch[j*2*w.width+k*2])add(j*C+k,(1-d)*e,[128,122,116])}
 }}
 // Red lights on the towers.
 for(const [x,y,o] of [[L.vx+45,76,0],[L.vx+196,16,.5]]){const e=pow(.5+.5*sin(TAU*(now/3+o)),3),k=floor(y/ch)*C+floor(x/cw);for(const d of [0,1,C,C+1])if(raw[(k+d)*4+3]>4)add(k+d,e,[255,30,40])}
}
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
function particles(w,put){
 const {cells,raw,cols:C,rows:R,cw,ch,W,L,wet,shine,depth}=w,now=mod(w.tick,JOURNEY),t=mod(now,JOURNEY)/JOURNEY;
 for(const s of wet){const v=shine[s.k];if(v<0&&v===-1)continue;const q=s.k*4,l=w.shade[s.k];if(l<16)continue;cells[q+3]=l>120?(v>.25?61:v>-.2?126:45):v>.35?(s.n>.5?126:61):v>-.15?45:s.n>.5?58:46}
 // Eyes of the dog: one bright letter, so it is clear when it looks at us.
 for(const [x,y,,D] of w.marks){const i=floor(x/cw),j=floor(y/ch);if(i<0||j<0||i>=C||j>=R||depth[4*C*j+2*i]>D+.02)continue;const q=4*(j*C+i);cells[q]=cells[q+1]=cells[q+2]=255;cells[q+3]=39}
 const over=(x,y,D,code,r,g,b,k)=>{const i=floor(x/cw),j=floor(y/ch);if(i<0||i>=C||j<0||j>=R||depth[4*C*j+2*i]>D)return;const q=4*(j*C+i);cells[q]=clamp8(mix(cells[q],r,k));cells[q+1]=clamp8(mix(cells[q+1],g,k));cells[q+2]=clamp8(mix(cells[q+2],b,k));cells[q+3]=code};
 const ring=(x,y,q,age,life,size)=>{const u=age/life;if(u<0||u>1)return;const rx=size*pow(u,.6),ry=max(3,rx*(.20+.45*q/FOCAL)),k=(1-u)*.95,n=max(12,Math.ceil(rx/cw*7)),D=200-FOCAL*EYE/q;
  for(let i=0;i<n;i++){const g=i/n*TAU,c=cos(g),s=sin(g),X=x+c*rx,Y=y+s*ry,a=floor(X/cw),b=floor(Y/ch);if(a<0||a>=C||b<0||b>=R||shine[b*C+a]===-1||w.isWet[b*C+a]===0)continue;over(X,Y,D,abs(c)>.94?(c<0?40:41):abs(s)>.80?45:c*s<0?47:92,140,176,220,k*.8)}};
 if(!w.isWet){w.isWet=new Uint8Array(C*R);for(const s of wet)w.isWet[s.k]=1}
 const rain=w.rain||(w.rain=rainOf(w)),lady=w.lady,dogAt=w.dog;
 for(let i=0;i<rain.length;i++){
  const d=rain[i],turn=t*d.turns+d.p,n=floor(turn),u=turn-n,x=d.x+90*(hash(i,mod(n,d.turns))-.5),y=-60+d.fall*u,z=FOCAL*EYE/d.q,X=(x-L.vx)*z/FOCAL;
  const under=(o,r,Y)=>Math.hypot(X-o.X,z-o.z)<r&&y>L.hy+(EYE-Y)*FOCAL/z;
  if(!under(lady,.62,2.0))for(let j=0;j<d.len;j++){const k=d.light*(1-j/(d.len+.6));over(x,y-j*ch,d.D,j===0&&d.len>3?33:j<d.len-1?124:39,150,186,232,k)}
  if(d.ring){const age=u*JOURNEY/d.turns,px=d.x+90*(hash(i,mod(n-1,d.turns))-.5);if(age<1.9){const Y=L.hy+d.q;ring(px,Y,d.q,age,1.9,18+d.q*.20*(.6+.8*d.s));if(age<.22)for(const [a,b,c] of [[-1.4,-1,39],[1.4,-1,39],[0,-1.6,46]])over(px+a*cw,Y+b*ch,d.D+.05,c,210,230,255,.9)}}
 }
 // Water runs off the eaves and off the ribs of her umbrella.
 for(let i=0;i<14;i++){const z=mix(5,L.shop.end,(i+.5)/14),p=L.see(-L.left+.72,2.9,z),g=L.see(-L.left+.72,0,z),n=52+floor(hash(i,3)*20),u=mod(t*n+hash(i,1),1),y=mix(p[1],g[1],u*u);if(y>-20)for(let j=0;j<3;j++)over(p[0],y-j*ch,200-z,j?124:46,170,200,240,.85-.25*j)}
 for(let i=0;i<9;i++){const g=i/9*TAU+.3,n=48+i%4*5,u=mod(t*n+hash(i,9),1),X=lady.X+.60*cos(g),z=lady.z+.60*sin(g),p=see3([X,1.74*(1-u*u),z]);if(u>.06)for(let j=0;j<2;j++)over(p[0],p[1]-j*ch,200-z,j?39:33,220,232,255,.9-.3*j)}
 // Water shaken off the noodles, then spring onions.
 for(const s of w.drops)for(let i=0;i<9;i++){const u=mod(now*(s.green?1.1:1.5)+hash(i,5),1);if(hash(i,floor(now*1.5))>.75||s.k<.2)continue;const x=s.p[0]+(hash(i,6)-.5)*(s.green?34:46),y=mix(s.p[1],s.y,u*u);over(x,y,200-5,s.green?42:i%2?39:46,...s.c,s.k*(s.green?1:.8))}
 // Little splash where the dog paws at the puddle.
 if(w.dog.paw>.1){const p=see3(w.dog.at.paw);for(let i=0;i<8;i++){const g=PI*(i+.5)/8,r=10+26*w.dog.paw;over(p[0]-cos(g)*r*1.5,p[1]-sin(g)*r*.7+8,200-w.dog.z+.4,i%2?39:46,200,226,255,.9)}}
 // Two little strokes on the side the tail swings to.
 if(w.dog.perk>.8&&abs(w.dog.wag)>.72){const [x,y,s]=see3(w.dog.at.tail),X=see3([w.dog.X,.3,w.dog.z])[0],side=x>X?1:-1;for(const [a,b] of [[.20,-.02],[.27,.03]])for(const v of [-1,0,1])over(x+side*(a-.02*v*v)*s,y+b*s+v*ch,199.9,v?(v*side<0?92:47):124,255,236,190,.9)}
 // A small star answers the click at once.
 const c=w.gestures[w.gestures.length-1];if(c){const e=w.tick-c.at;if(e>=0&&e<.9){const b=1-e/.9,n=1+floor(e*5);for(const [X,Y,g] of [[0,0,42],[-n,0,45],[n,0,45],[0,-n,124],[0,n,124]])put(c.x+X*cw,c.y+Y*ch,g,255*b,232*b,170*b,true)}}
}
const models=()=>({}),routes=()=>({});
const THEME={
 layout,models,routes,pose,ambient,particles,meshes:{},frontZ:2600,
 light:{shafts:0,caustics:0,horizon:0,sway:0,shimmer:0,glitter:0},
 dust:{density:0}
};
