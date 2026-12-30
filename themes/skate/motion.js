// A travelling film of 120 s. The camera rolls along with one skater who does the same line over and over: 360 flip
// up the box, nose manual across it, nollie flip off, one push, and again. His friends roll along at the back.
const hash=(a,b=0)=>{const v=sin(a*127.1+b*311.7+4.7)*43758.5453;return v-floor(v)};
const window01=(a,b,c,d,x)=>smooth(a,b,x)*(1-smooth(c,d,x));
// Smooth curve through keys [time, ...values] that never swings past them. period: the list closes on itself.
function track(keys,period=0){
 const L=period?[...keys.slice(-3).map(k=>[k[0]-period,...k.slice(1)]),...keys,...keys.slice(0,3).map(k=>[k[0]+period,...k.slice(1)])]:keys,n=L.length,m=L[0].length-1;
 const slope=L.map((k,i)=>Array.from({length:m},(_,v)=>{if(!i||i===n-1)return 0;const a=(k[v+1]-L[i-1][v+1])/(k[0]-L[i-1][0]),b=(L[i+1][v+1]-k[v+1])/(L[i+1][0]-k[0]);return a*b<=0?0:2*a*b/(a+b)}));
 return t=>{
  if(t<=L[0][0])return L[0].slice(1);if(t>=L[n-1][0])return L[n-1].slice(1);
  let i=0;while(t>=L[i+1][0])i++;const h=L[i+1][0]-L[i][0],u=(t-L[i][0])/h,u2=u*u,u3=u2*u,o=[];
  for(let v=0;v<m;v++)o.push((2*u3-3*u2+1)*L[i][v+1]+(u3-2*u2+u)*h*slope[i][v]+(3*u2-2*u3)*L[i+1][v+1]+(u3-u2)*h*slope[i+1][v]);return o
 }
}
const turnOver=(a,b,t)=>TAU*mix(sat((t-a)/(b-a)),smooth(a,b,t),.45);

// THE LINE, in seconds after the pop of the 360 flip. Heights are metres above the ground, x is measured from the
// middle of the board. BODY: hip x, hip y, lean, nod, how round the back is.
const BODY=track([[0,-.02,.95,.26,.02,.2],[.14,.02,1.16,.26,-.04,.2],[.36,.04,1.32,.38,-.16,.5],[.58,.07,1.25,.34,-.12,.4],[.80,.13,1.10,.30,-.06,.3],[.98,.15,1.00,.36,-.02,.4],[1.40,.16,1.06,.20,.02,.2],[1.95,.15,1.05,.26,0,.2],[2.34,.17,.95,.44,.02,.5],[2.55,.15,1.17,.28,-.04,.2],[2.74,.10,1.40,.32,-.14,.4],[2.98,.06,1.35,.36,-.14,.4],[3.34,.02,.90,.38,-.04,.4],[3.54,0,.70,.66,.10,.9],[3.98,-.01,.86,.32,.04,.3],[4.36,.10,.87,.30,0,.2],[4.72,.15,.80,.42,.04,.4],[5.06,.16,.84,.46,.04,.4],[5.45,.12,.90,.30,0,.2],[5.90,.03,.92,.16,0,0],[6.35,0,.88,.22,0,.1],[6.85,-.05,.64,.70,.10,.8],[7.24,-.06,.58,.80,.14,1],[7.42,-.04,.76,.52,.08,.5]],LINE);
// Hands, from their shoulders: back hand x, y, front hand x, y.
const HANDS=track([[0,-.36,-.24,.38,-.12],[.16,-.45,-.02,.44,.08],[.36,-.46,.10,.45,.14],[.60,-.47,.02,.46,-.02],[.80,-.44,.06,.45,-.06],[1.0,-.45,-.06,.44,-.16],[1.4,-.44,.12,.42,-.12],[1.95,-.46,.02,.45,-.04],[2.34,-.38,-.24,.36,-.28],[2.55,-.42,-.10,.42,.02],[2.78,-.47,.10,.45,.12],[3.05,-.46,.04,.45,.0],[3.36,-.44,-.12,.42,-.14],[3.56,-.40,-.24,.38,-.26],[4.0,-.26,-.38,.24,-.38],[4.40,.06,-.44,-.02,-.44],[4.74,-.22,-.40,.34,-.30],[5.08,.24,-.38,-.10,-.42],[5.45,-.06,-.44,.16,-.42],[5.95,-.17,-.43,.20,-.41],[6.35,-.20,-.42,.24,-.40],[6.85,-.34,-.32,.36,-.32],[7.24,-.40,-.24,.34,-.36],[7.42,-.42,-.26,.36,-.24]],LINE);
// Feet: on the board from 0 to 1, place along the deck, and the free way: x, y, turn.
// DRIFT: he loses a little speed on the box and gets it back with the push: his place on the screen, in metres.
// While he pushes, the foot stays where it touched the ground.
const PLANT=[4.76,5.08],STEP=.36,DRIFTS=[[0,0],[2.5,-.06],[4.70,-.17],[5.12,.03],[6.3,.05]],DRIFT=track(DRIFTS,LINE),planted=c=>STEP-SPEED*(c-PLANT[0])-(DRIFT(c)[0]-DRIFT(PLANT[0])[0]),PUSHED=planted(PLANT[1]);
const FRONT=track([[0,1,.14,.20,.42,.4],[.09,1,.24,.28,.55,.35],[.17,0,.24,.36,.74,.25],[.27,0,.24,.47,.92,.40],[.42,0,.30,.36,.96,.10],[.55,0,.31,.31,.88,0],[.67,1,.31,.31,.70,-.1],[2.50,1,.33,.33,.70,-.2],[2.56,1,.34,.33,.62,-.4],[2.68,0,.34,.35,.84,-.2],[2.78,0,.30,.33,1.02,-.05],[2.90,0,.26,.30,1.08,0],[3.06,0,.25,.27,.98,0],[3.18,1,.25,.26,.80,0],[4.0,1,.24,.26,.3,0],[4.5,1,.18,.26,.3,0],[5.9,1,.18,.26,.3,0],[6.6,1,.13,.26,.3,0],[7.3,1,.12,.2,.3,0]],LINE);
const BACK=track([[0,1,-.36,-.34,.20,.4],[.07,1,-.35,-.30,.34,.2],[.16,0,-.30,-.24,.62,-.25],[.36,0,-.22,-.25,.95,-.10],[.53,0,-.21,-.23,.86,0],[.65,1,-.21,-.22,.70,0],[2.50,1,-.17,-.2,.7,-.2],[2.57,1,-.18,-.2,.75,-.3],[2.65,0,-.2,-.30,.88,-.40],[2.75,0,-.2,-.48,1.02,-.55],[2.92,0,-.25,-.32,1.08,-.15],[3.05,0,-.25,-.27,.98,0],[3.17,1,-.25,-.26,.80,0],[4.26,1,-.27,-.26,.2,0],[4.42,0,-.27,-.12,.17,-.10],[4.60,0,-.3,.20,.09,.18],[4.72,0,-.3,.35,.0,.12],[4.76,0,-.3,.36,-.02,.10],[5.08,0,-.3,PUSHED,-.02,-.45],[5.26,0,-.33,-.68,.16,-.95],[5.58,0,-.34,-.44,.32,-.35],[5.82,1,-.34,-.34,.2,0],[7.4,1,-.36,-.34,.2,0]],LINE);
// The board: height of its middle (0: it rests on the ground), pitch.
const AIR=track([[-.02,0],[0,.24],[.12,.44],[.28,.64],[.42,.68],[.58,.64],[.70,.54],[.80,.44],[.82,0],[2.53,0],[2.55,.55],[2.66,.76],[2.80,.86],[2.95,.80],[3.10,.63],[3.24,.37],[3.36,.09],[3.38,0]],LINE);
const PITCH=track([[-.09,0],[0,.62],[.10,.46],[.24,.05],[.50,0],[.66,-.07],[.80,-.19],[1.1,-.27],[1.5,-.22],[1.9,-.27],[2.3,-.22],[2.47,-.24],[2.55,-.60],[2.66,-.40],[2.82,-.04],[3.1,.03],[3.34,0],[5,0]],LINE);
const boxAt=x=>x>PAD.from&&x<PAD.to?PAD.h:0;
// State of a rider: numbers only, so that two states can be blended.
// [hip x, y, lean, nod, bend, back hand x, y, front hand x, y, board x, y, pitch, yaw, roll, back foot x, y, turn, front foot x, y, turn]
function feetOn(s,back,front){
 const at=boardFrame({x:s[9],y:s[10],pitch:s[11],yaw:0,roll:0});
 for(const [n,f] of [[14,back],[17,front]]){const [on,u,x,y,g]=f,k=smooth(0,1,on),q=seenAt(at(u,kick(u)+.012,0)),r=s[11]+(abs(u)>.27?.32*Math.sign(u):0);s[n]=mix(x+s[9],q[0],k);s[n+1]=mix(y,q[1],k);s[n+2]=mix(g,r,k)}
 return s
}
function lineState(c,ground=boxAt,drift=DRIFT(c)[0]){
 const b=BODY(c),h=HANDS(c),pitch=PITCH(c)[0],place=c>LINE-1?c-LINE:c,x=drift,rest=restAt(u=>ground(place*SPEED+u),x,pitch),y=max(rest,AIR(c)[0]),k=BACK(c);
 if(c>=PLANT[0]&&c<=PLANT[1]){k[2]=planted(c);k[3]=-.02}
 if(c>.80&&c<2.45){const m=window01(.85,1.2,2.2,2.45,c);h[1]+=m*.05*sin(c*9);h[3]-=m*.05*sin(c*9+.6);b[2]+=m*.03*sin(c*7)}
 return feetOn([b[0]+x,b[1],b[2],b[3],b[4],...h,x,y,pitch,turnOver(.04,.58,c),turnOver(.08,.61,c)+turnOver(2.62,3.08,c),0,0,0,0,0,0],k,FRONT(c))
}
// One trick on the flat, in seconds after its pop. flips and spins: turns round the long and the upright axis.
const T_BODY=track([[-.95,0,.90,.18,0,0],[-.30,-.05,.62,.72,.1,.9],[-.08,-.03,.78,.5,.06,.5],[0,-.01,.95,.28,0,.2],[.16,.02,1.10,.28,-.06,.3],[.34,.03,1.17,.36,-.14,.4],[.52,.03,1.06,.36,-.1,.4],[.70,.02,.84,.40,0,.4],[.88,0,.64,.68,.1,.9],[1.35,0,.90,.18,0,0]]);
const T_HANDS=track([[-.95,-.18,-.43,.21,-.41],[-.30,-.40,-.24,.34,-.34],[0,-.38,-.2,.38,-.08],[.18,-.46,.04,.44,.10],[.36,-.46,.12,.45,.14],[.70,-.44,-.1,.42,-.12],[.88,-.40,-.24,.38,-.26],[1.35,-.18,-.43,.21,-.41]]);
const T_FRONT=track([[-.95,1,.18,.2,.4,0],[0,1,.14,.2,.4,.4],[.08,1,.24,.28,.5,.35],[.16,0,.24,.36,.66,.25],[.25,0,.24,.44,.80,.35],[.40,0,.25,.30,.78,0],[.50,0,.25,.27,.68,0],[.60,1,.25,.26,.5,0],[1.35,1,.18,.2,.4,0]]);
const T_BACK=track([[-.95,1,-.34,-.34,.2,0],[0,1,-.36,-.34,.2,.4],[.07,1,-.35,-.3,.34,.2],[.16,0,-.3,-.24,.56,-.2],[.34,0,-.25,-.25,.80,0],[.50,0,-.25,-.25,.68,0],[.60,1,-.25,-.25,.5,0],[1.35,1,-.34,-.34,.2,0]]);
const T_AIR=track([[-.02,0],[0,.24],[.12,.38],[.28,.52],[.40,.52],[.56,.34],[.70,.09],[.72,0]]),T_PITCH=track([[-.09,0],[0,.62],[.10,.42],[.24,.05],[.5,0],[.7,0]]);
// Kickflip, 360 shove-it, 360 flip, heelflip and ollie.
const TRICKS=[{flips:1,spins:0},{flips:0,spins:1},{flips:1,spins:1},{flips:-1,spins:0},{flips:0,spins:0}],TRICK_FROM=-.95,TRICK_TO=1.35;
function trickState(u,kind,x=0){
 const {flips,spins}=TRICKS[kind],b=T_BODY(u),pitch=T_PITCH(u)[0],y=max(restAt(()=>0,x,pitch),T_AIR(u)[0]),s=[b[0]+x,b[1],b[2],b[3],b[4],...T_HANDS(u),x,y,pitch,turnOver(.04,.54,u)*spins,turnOver(.08,.54,u)*flips,0,0,0,0,0,0];
 return feetOn(s,T_BACK(u),T_FRONT(u))
}
const flatGround=()=>0,CRUISE=6.15,rolling=(t,x=0)=>{const s=lineState(CRUISE,flatGround,x),b=.012*sin(t*TAU*.5);s[1]+=b;s[2]+=.03*sin(t*TAU*.25);s[6]+=.02*sin(t*TAU*.5+1);return s};
// Yaw and roll go by the shortest way: a board that has turned twice stands like one that never did.
const blendState=(a,b,k)=>k<=0?a:k>=1?b:a.map((v,i)=>mix(v,i===12||i===13?b[i]+TAU*Math.round((v-b[i])/TAU):b[i],k));
// Joints from a state.
function rig(s,o={}){
 const hip=[s[0],s[1]],lean=s[2],ux=sin(lean),uy=cos(lean),T=(u,v)=>[hip[0]+ux*v+uy*u,hip[1]+uy*v-ux*u],neck=T(.0,.50),g=lean*.45+.16,head=[neck[0]+.185*sin(g)+.012,neck[1]+.185*cos(g)];
 const shB=T(-.150,.425),shF=T(.115,.425),reach=(a,x,y)=>{const l=Math.hypot(x,y),k=min(1,.50/l);return [a[0]+x*k,a[1]+y*k]},haB=reach(shB,s[5],s[6]),haF=reach(shF,s[7],s[8]);
 const ftB=[s[14],s[15],s[16]],ftF=[s[17],s[18],s[19]],up=f=>[f[0]-.10*sin(f[2]),f[1]+.115],hipB=[hip[0]-.055,hip[1]-.02],hipF=[hip[0]+.065,hip[1]-.01];
 return {hip,neck,lean,head,nod:s[3],bend:s[4],shB,shF,haB,haF,elB:joint(shB,haB,.27,.255,-.55),elF:joint(shF,haF,.27,.255,-.6),ftB,ftF,hipB,hipF,knB:joint(hipB,up(ftB),.40,.40,.86),knF:joint(hipF,up(ftF),.40,.40,.95),...o}
}
const boardOf=(s,spin=0)=>({x:s[9],y:s[10],pitch:s[11],yaw:s[12],roll:s[13],spin});
function drawRider(s,look,far,o={}){drawBoard(boardOf(s,o.spin),LOOKS.board,far);skater(rig(s,o),look,far)}

// THE WORLD
function blankStrip(cols,y0,y1,w){const top=max(0,floor(y0/w.ch)),rows=min(w.rows,Math.ceil(y1/w.ch))-top;return {cols,top,rows,px:new Float32Array(cols*rows*4)}}
// Lays a sprite on a strip, averaging the area under each letter. The strip closes on itself.
function lay(w,s,name,x,y){
 const [p,sx,sy,W1,H1,ax,ay]=SHEET[name],src=w.sheet[p],N=w.W/TYPE.mapX,{cw,ch}=w,X0=x-ax,Y0=y-ay;
 for(let j=max(s.top,floor(Y0/ch));j<=min(s.top+s.rows-1,floor((Y0+H1)/ch));j++)for(let i=floor(X0/cw);i<=floor((X0+W1)/cw);i++){
  let r=0,g=0,b=0,a=0;
  for(let v=0;v<4;v++)for(let u=0;u<4;u++){
   const lx=(i+(u+.5)/4)*cw-X0,ly=(j+(v+.5)/4)*ch-Y0;if(lx<0||ly<0||lx>=W1||ly>=H1)continue;
   const o=(floor((sy+ly)/TYPE.mapY)*N+floor((sx+lx)/TYPE.mapX))*4,e=src[o+3]/255;r+=src[o]*e;g+=src[o+1]*e;b+=src[o+2]*e;a+=e
  }
  if(a<.4)continue;const o=((j-s.top)*s.cols+mod(i,s.cols))*4,e=1-a/16,P=s.px;P[o]=P[o]*e+r/16;P[o+1]=P[o+1]*e+g/16;P[o+2]=P[o+2]*e+b/16;P[o+3]=P[o+3]*e+a/16
 }
}
// Noise that closes after n steps in x.
const softNoise=(x,y,n)=>{const i=floor(x),j=floor(y),u=smooth(0,1,x-i),v=smooth(0,1,y-j),h=(a,b)=>hash(mod(a,n),b);return mix(mix(h(i,j),h(i+1,j),u),mix(h(i,j+1),h(i+1,j+1),u),v)};
const TILE=44,JOINTS=[111,136,182,262,440];
function build(w){
 w.sheet=w.planes;const n=w.planes[0].length;w.planes=[0,1,2].map(()=>new Uint8Array(n));w.banked=false;
 const {cw,ch,cols:C,rows:R,W}=w,S=w.strips={},SPAN={clouds:[0,560],city:[260,600],trees:[90,640],fence:[60,640],park:[330,660],shade:[0,740],close:[780,1080]};
 for(const l of LAYERS){const cols=Math.round(l.len*l.s/cw),s=S[l.name]=blankStrip(cols,...SPAN[l.name],w);s.s=cols*cw/l.len;s.len=l.len;s.depth=l.s}
 const at=(name,sprite,x,y)=>lay(w,S[name],sprite,x*S[name].s,y);
 for(const [q,x,y] of [['cloudA',58,452],['wisp',122,150],['cloudB',140,330],['cloudB',206,400],['wisp',222,96],['cloudA',196,500]])at('clouds',q,x,y);
 for(const [q,x] of [['cityA',0],['cityB',76],['cityA',150],['cityB',206]])at('city',q,x,524);
 for(const [q,x] of [['palmA',2],['treeA',7],['treeB',12],['palmB',21],['palmA',24.5],['treeB',30],['treeA',41],['palmB',45.5],['treeB',52],['palmA',59.5],['treeA',63],['palmB',71.5],['palmA',75],['treeB',80],['treeA',85]])at('trees',q,x,floorAt(60)+(q[0]==='p'?18:14));
 for(let x=0;x<88;x+=3.52)at('fence','fence',x,floorAt(85));for(const x of [20.6,35.4,49.6,64,86.4])at('fence','flood',x,floorAt(85)-22);
 for(const [q,x] of PARK)at('park',q,x,floorAt(102));
 for(const [q,x,y] of [['tree',12,-8],['ledge',10.6,0],['bin',17.2,4],['bench',40,0],['tree',60,-8],['ledge',58.2,0],['bench',72.5,2]])at('shade',q,x,floorAt(170)+y);
 for(const [q,x,y] of [['bushA',3,1112],['bushB',14,1120],['bushB',25.6,1108],['bushA',37,1122]])at('close',q,x,y);
 const DIM={clouds:.98,city:1,trees:1.08,fence:1,park:1.12,shade:1.12,close:.80};for(const l of LAYERS){const p=S[l.name].px,k=DIM[l.name];for(let i=0;i<p.length;i+=4){p[i]*=k;p[i+1]*=k;p[i+2]*=k}}
 // Sky: teal at the top, rose and orange where the sun went.
 const sky=w.sky=new Float32Array(R*3);for(let j=0;j<R;j++){const v=(j+.5)*ch/600,c=[[30,96,116],[68,142,146],[176,122,118],[236,128,92],[240,146,98]],u=sat(v)*4,i=min(3,floor(u));for(let e=0;e<3;e++)sky[j*3+e]=mix(c[i][e],c[i+1][e],u-i)*(.98+.06*sat(v))}
 // THE GROUND: one ring of letters for each row, as long as TILE metres are at that depth.
 const r=rng(99);for(let i=0;i<9;i++)r();w.floorTop=floor(floorAt(102)/ch);w.floor=[];
 for(let j=w.floorTop;j<R;j++){
  const y=(j+.5)*ch,s=(y-SKY)/EYE,cols=Math.round(TILE*s/cw),px=new Float32Array(cols*3),s2=(y+ch-SKY)/EYE,z=1000/s,light=mix(.78,1,smooth(640,800,y))*mix(1,.80,smooth(900,1080,y)),along=JOINTS.some(q=>q>=s&&q<s2);
  for(let i=0;i<cols;i++){
   const X=(i+.5)*TILE/cols,dx=cw/s,grain=r(),joint=floor((X+dx/2)/2.2)!==floor((X-dx/2)/2.2),patch=softNoise(X/TILE*40,z*.8+3,40),fine=softNoise(X/TILE*220,z*7,220);
   // Long shadows of trees that are behind us, in streaks.
   const leafy=.60*softNoise(X/TILE*13+y*.004,y/88+9,13)+.26*softNoise(X/TILE*37,y/46+3,37)+.14*softNoise(X/TILE*110,y/24+1,110),shade=smooth(.555,.60,leafy);
   let k=light*(.88+.13*(patch-.5)+.16*(fine-.5)+.10*(grain-.5));let c=blend3([236,146,116],[104,76,150],shade*.9);
   if(joint||along)k*=.46;else if(floor((X+dx*1.5)/2.2)!==floor((X+dx*.5)/2.2))k*=1.12;
   for(let e=0;e<3;e++)px[i*3+e]=c[e]*k
  }
  w.floor.push({cols,px,row:j})
 }
 w.grain=Float32Array.from({length:4096},()=>r());w.still=w.noise.slice();w.top=new Uint8Array(C*R);w.box=new Float32Array(C*R*3);w.boxOn=new Uint8Array(C*R);
}
// How many letters each layer has moved. The number is exact at the end of the tour, so the film closes.
const shiftOf=(w,s)=>Math.round((w.cam*s-w.L.vx)/w.cw);
// Place on the screen of something that stands X metres along a layer: the copy closest to the middle.
function pin(w,name,X){const s=w.strips[name],q=X*s.s-shiftOf(w,s.s)*w.cw,len=s.cols*w.cw;return w.W/2+mod(q-w.W/2+len/2,len)-len/2}

// THE BOX, in real perspective: its ends turn as it goes by. The paint of its top and front is made once.
function boxPaint(w){
 const {cw,ch}=w,{near:sf,far:sb,h}=PAD,len=PAD.to-PAD.from,yt=SKY+(EYE-h)*sf,yb=floorAt(sf),j0=floor((SKY+(EYE-h)*sb)/ch),j1=Math.ceil(yb/ch),cols=Math.ceil(len*sf/cw)+1,px=new Float32Array((j1-j0)*cols*3);
 for(let j=j0;j<j1;j++)for(let i=0;i<cols;i++){
  const y=(j+.5)*ch;let c,k;
  if(y<yt){
   const s=min(sf,max(sb,(y-SKY)/(EYE-h))),u=(i+.5)*cw/s,v=(s-sb)/(sf-sb);c=[250,170,132];k=.88+.14*(softNoise(u*7,v*2+4,999)-.5);if(floor(u/1.03)!==floor((u-cw/s)/1.03))k*=.6;if(v>.62){c=[255,236,214];k=v<.74?.56:.88+.4*pow(max(0,sin(u*1.1+.4)),8)}
  }else{
   const u=(i+.5)*cw/sf,v=(yb-y)/sf;
   if(v>h-.045){c=[214,166,172];k=.62+.5*pow(.5+.5*sin(u*1.1+.2),10)}
   else{
    c=[44,120,206];k=.92+.16*(softNoise(u*9,v*20,999)-.5)-.22*smooth(.10,0,v);
    // Worn corners, scratches and stickers.
    const worn=softNoise(u*5.2,v*11+2,999)+.55*smooth(.12,0,v)*softNoise(u*2+7,3,999)+.30*smooth(.35,0,min(u,len-u));if(worn>.93){c=[206,146,140];k=.86}
    const scar=mod(u*1.7+v*2.6,1.9);if(scar<.05&&softNoise(u*1.2+3,v*5,999)>.46){c=[226,190,190];k=.95}
    for(const [q,e,W1,H1,col] of STICKERS){const U=u-q,V=v-e-U*.12;if(U>0&&U<W1&&V>0&&V<H1){c=col;k=abs(V-H1*.5+U*.12)<.018?.45:.96}}
   }
   if(v<.018)k*=.4
  }
  for(let e=0;e<3;e++)px[((j-j0)*cols+i)*3+e]=c[e]*k
 }
 return {px,cols,j0}
}
// From, height, width, tall, colour.
const STICKERS=[[.34,.13,.24,.075,[250,196,96]],[.86,.06,.26,.12,[246,226,206]],[2.35,.10,.30,.10,[250,120,140]],[3.55,.05,.24,.11,[255,214,110]],[4.45,.12,.40,.11,[250,240,226]]];
function drawBox(w,x0,x1){
 const {cols:C,rows:R,cw,ch,L,box,boxOn}=w,vx=L.vx,{near:sf,far:sb,h}=PAD,X0=x0-w.cam,X1=x1-w.cam,yt=SKY+(EYE-h)*sf,yb=floorAt(sf),yk=SKY+(EYE-h)*sb,paint=w.paint||(w.paint=boxPaint(w)),E=X0>0?X0:X1<0?X1:0;
 const a=vx+X0*sf,b=vx+X1*sf;if(max(b,vx+X1*sb)<-20||min(a,vx+X0*sb)>w.W+20)return;
 for(let j=max(0,floor(yk/ch));j<min(R,yb/ch);j++){
  const y=(j+.5)*ch,isTop=y<yt,s=isTop?min(sf,max(sb,(y-SKY)/(EYE-h))):sf,l=vx+X0*s,r=vx+X1*s;
  for(let i=max(0,floor(min(a,vx+X0*sb)/cw));i<=min(C-1,max(b,vx+X1*sb)/cw);i++){
   const x=(i+.5)*cw,n=j*C+i,q=n*3;
   if(x>=l&&x<=r){const o=((j-paint.j0)*paint.cols+min(paint.cols-1,floor((x-l)/cw)))*3;box[q]=paint.px[o];box[q+1]=paint.px[o+1];box[q+2]=paint.px[o+2]}
   else{
    // The end we see: the left one while the box comes, the right one when it leaves.
    if(!E)continue;const z=(x-vx)/E;if(z<sb||z>sf||y>SKY+EYE*z||y<SKY+(EYE-h)*z)continue;const c=y<SKY+(EYE-h+.05)*z?[190,140,150]:[34,78,150],k=X0>0?.86:1.12;box[q]=c[0]*k;box[q+1]=c[1]*k;box[q+2]=c[2]*k
   }
   boxOn[n]=1;w.boxCells.push(n)
  }
 }
}

// THE FRIENDS
// Those on the flat push, roll and pop tricks, each at his own rhythm: [start, 'push'] or [pop, trick].
const RHYTHM=[
 {every:12,list:[[.2,'push'],[4.6,0],[7.4,'push'],[10.4,1]]},{every:12,list:[]},{every:15,list:[[.6,'push'],[3.4,'push'],[7.2,3],[10.8,4],[12.4,'push']]},{every:10,list:[[1,'push'],[5.2,1],[8.2,4]]},{every:12,list:[[.4,'push'],[5,2],[8,'push']]}
];
// answers: seconds since the pop of each answer to a click. His own trick gives way when it had not begun by then.
const ANSWER=.35,gives=(own,answer)=>answer-own>=TRICK_FROM*-1-ANSWER&&answer-own<TRICK_TO-TRICK_FROM;
function flatState(t,rhythm,answers=[]){
 const {every,list}=rhythm,c=mod(t,every);let s=rolling(t);
 for(const [at,kind] of list)for(const u of [c-at,c-at-every,c-at+every]){
  if(kind==='push'){if(u>0&&u<2.0)s=blendState(s,lineState(4.15+u,flatGround,0),window01(0,.25,1.75,2.0,u))}
  else if(u>TRICK_FROM&&u<TRICK_TO&&!answers.some(a=>gives(u,a)))s=blendState(s,trickState(u,kind),window01(TRICK_FROM,TRICK_FROM+.2,TRICK_TO-.25,TRICK_TO,u))
 }
 return s
}
// Is he in the middle of a trick of his own, u seconds from now, that an answer popping then would cut?
const ownTrick=(t,{every,list},answers)=>list.some(([at,kind])=>kind!=='push'&&[0,-every,every].some(e=>{const u=mod(t,every)-at+e;return u>TRICK_FROM+ANSWER&&u<TRICK_TO+ANSWER&&!answers.some(a=>gives(u,a))}));
// How high the curved wall lets him go at a place of the park.
const wallAt=X=>{let v=0;X=mod(X,88);for(const [a,b] of BANKS)v=max(v,window01(a+.4,a+3.4,b-3.4,b-.4,X));return v};
const carve=(t,X)=>(.10+.62*(.5-.5*cos(t*TAU/4)))*wallAt(X)*1.38;
// One lap of the ramp: up one side, turn in the air, down, across, up the other side.
const LAP=5,HANG=1.05;
function rampPose(t){
 const f=mod(t,LAP)/LAP*2,side=f<1?1:-1,u=(f%1)*LAP/2,{from,to,r}=RAMP,mid=(from+to)/2,half=(to-from)/2,curve=.42,flat=LAP/2-HANG-2*curve;
 // u=0: he leaves the coping of this side.
 if(u<HANG){const k=u/HANG,h=1.05*4*k*(1-k),lean=.55*sin(PI*k);return {x:mid+side*(half+r-.10+.10*cos(PI*(2*k-1))),y:r+h,rot:side*(PI/2-lean),face:side*cos(PI*smooth(.12,.88,k)),air:h,k}}
 if(u<HANG+curve){const g=(1-smooth(-.35,1.35,(u-HANG)/curve)*1.0),a=PI/2*sat((g-smoothEnd)/(1-2*smoothEnd));return {x:mid+side*(half+r*sin(a)),y:r-r*cos(a),rot:side*a,face:-side,air:0,k:0}}
 if(u<HANG+curve+flat){const k=(u-HANG-curve)/flat;return {x:mid+side*half*(1-2*k),y:0,rot:0,face:-side,air:0,k:0}}
 const a=PI/2*sat((smooth(-.35,1.35,(u-HANG-curve-flat)/curve)-smoothEnd)/(1-2*smoothEnd));return {x:mid-side*(half+r*sin(a)),y:r-r*cos(a),rot:-side*a,face:-side,air:0,k:0}
}
const smoothEnd=smooth(-.35,1.35,0);
// Somebody sitting on a ledge, legs hanging. up from 0 to 1: arms in the air.
function sitter(look,t,up,far){
 const b=.008*sin(t*TAU/4),swing=.05*sin(t*TAU/3),lean=mix(.16,-.04,up),hip=[0,.02],w=up*.05*sin(t*TAU*1.6),T=(u,v)=>[hip[0]+sin(lean)*v+cos(lean)*u,hip[1]+cos(lean)*v-sin(lean)*u+b],neck=T(0,.50),shB=T(-.15,.425),shF=T(.115,.425);
 const knB=[.36,.06],knF=[.38,.10],ftB=[.36+swing,-.36,-.1],ftF=[.44-swing,-.34,.05],mixP=(p,q)=>lerp2(p,q,up),haB=mixP([.26,.13],[shB[0]-.16+w,shB[1]+.46]),haF=mixP([.36,.16],[shF[0]+.18-w,shF[1]+.45]);
 const g=lean*.5+.1;skater({hip,neck,lean,head:[neck[0]+.185*sin(g)+.012,neck[1]+.185*cos(g)],nod:.05*sin(t*TAU/5)+.10*up,bend:.3*(1-up),shB,shF,haB,haF,elB:joint(shB,haB,.27,.255,mix(-.6,.5,up)),elF:joint(shF,haF,.27,.255,mix(-.6,-.5,up)),ftB,ftF,hipB:[-.05,0],hipF:[.05,.01],knB,knF},look,far)
}
const SITTING=[[13.05,6],[59.4,7],[61.3,6],[41.02,8]];

function pose(w,time,now){
 if(!w.strips)build(w);w.noise.set(w.still);
 const {L}=w,t=mod(now,JOURNEY),S=MAIN;w.clock=t;w.cam=SPEED*t;w.shadows=[];w.sparks=[];w.face=[];
 // LEAD
 const c=mod(t,LINE),place=(L.skater-L.vx)/S,start=w.cam-SPEED*c+place;w.lineAt=c;
 for(const n of w.boxCells||[])w.boxOn[n]=0;w.boxCells=[];for(const k of [-1,0,1])drawBox(w,start+k*GAP+PAD.from,start+k*GAP+PAD.to);
 for(const g of w.gestures)if(!g.seen){g.seen=true;(w.calls=w.calls||[]).push({at:now,x:g.x,y:g.y})}
 w.calls=(w.calls||[]).filter(q=>now>=q.at&&now-q.at<12).slice(-8);const call=w.calls.at(-1),since=call?now-call.at:-1;
 let s=lineState(c);
 // After a click he also pops one more trick, as soon as he is rolling on the flat.
 if(call){const at=call.pop??(call.pop=w.calls.find(q=>q.pop+TRICK_TO>now)?.pop??call.at+(c>3.95&&c<5.05?0:mod(3.98-c,LINE))+.95),u=now-at;if(u>TRICK_FROM&&u<TRICK_TO)s=blendState(s,trickState(u,0,s[9]),window01(TRICK_FROM,TRICK_FROM+.22,TRICK_TO-.3,TRICK_TO,u))}
 const y0=floorAt(S),bx=L.skater+s[9]*S,g=boxAt((c>LINE-1?c-LINE:c)*SPEED+s[9]),lift=max(0,s[10]-g-.09);w.lead={s,x:bx,y:y0-s[10]*S,ground:g,c};
 w.shadows.push([bx-26-lift*60,y0-g*S+4,S*(.60-.16*sat(lift)),S*.060,.62-.28*sat(lift),360]);
 stand(w,L.skater,y0,S,360);drawRider(s,LOOKS.lead,0,{air:sat(lift*1.6)*(c<.4||c>2.5&&c<2.85?-.6:1),blink:mod(t+.6,3.75)<.13,spin:t*SPEED/WHEEL,wind:.6});
 // Dust and sparks: where the tail or the nose strikes, where he lands and where his foot pushes.
 for(const [at,x,y,n,hot] of [[0,-.42,0,9,0],[.80,.25,PAD.h,7,1],[2.55,.40,PAD.h,9,1],[3.36,0,0,12,0],[4.76,.27,0,7,0]]){const age=c-at;if(age>=0&&age<.55)w.sparks.push([L.skater+(x-SPEED*age*.8)*S,y0-y*S,age/.55,n,hot,at])}
 // FRIENDS that roll along with him.
 const answersOf=(i,x,t1,rhythm)=>{
  // Each friend decides once for each click: when he pops and what. Whoever is in the middle of a trick just finishes it.
  const past=[];for(const q of w.calls){const pops=q.pops||(q.pops=[]);if(pops[i]===undefined){const at=q.at+.10+abs(x-q.x)/w.W*1.1+ANSWER;pops[i]=past.some(p=>at-ANSWER<p.at+TRICK_TO)||ownTrick(t1+at-now,rhythm,past.map(p=>at-p.at))?null:{at,kind:floor(hash(i+3,floor(q.at*7))*4)}}if(pops[i])past.push(pops[i])}
  return past
 };
 const joinIn=(st,answers)=>{for(const p of answers){const u=now-p.at;if(u>-ANSWER&&u<TRICK_TO)st=blendState(st,trickState(u,p.kind),window01(-ANSWER,-.12,TRICK_TO-.25,TRICK_TO,u))}return st};
 w.friends=[];
 L.crew.forEach(([lane,u,who,off],i)=>{
  const wander=.045*w.W*sin(t*TAU/JOURNEY*(3+i%3)+off)+.012*w.W*sin(t*TAU/JOURNEY*(11+i)+i),x=u*w.W+wander,look=LOOKS.crew[who],spin=t*SPEED/WHEEL;
  if(who===1){
   // He carves the curved wall: up, over and down again.
   const X=w.cam+(x-L.vx)/102,h=carve(t,X),e=.05,d=(carve(t+e,X+SPEED*e)-carve(t-e,X-SPEED*e))/(2*e*SPEED),y=floorAt(102)+4-h*102,low=1-sat(h/.9);
   let st=blendState(rolling(t),lineState(7.0,flatGround,0),.25+.55*low*wallAt(X));st=joinIn(st,answersOf(i,x,t+off,RHYTHM[who]));
   w.shadows.push([x-10,y+3,lane*.42,lane*.06,.55,lane,atan2(d,1)]);stand(w,x,y,lane,lane,1,atan2(d,1)*.95);FIG.haze=.06;drawRider(st,look,1,{spin});w.friends.push([x,y,who,h,st]);return
  }
  const answers=answersOf(i,x,t+off,RHYTHM[who]),st=joinIn(flatState(t+off,RHYTHM[who],answers.map(p=>now-p.at)),answers),y=floorAt(lane);w.shadows.push([x-8-st[10]*20,y+3,lane*.46,lane*.055,.55-.25*sat(st[10]-.1),lane]);
  stand(w,x,y,lane,lane);FIG.haze=.05;drawRider(st,look,1,{spin});w.friends.push([x,y,who,st[10],st])
 });
 // The one on the ramp, going to and fro as we pass.
 {const p=rampPose(t),s1=w.strips.park.s,x=pin(w,'park',p.x);if(x>-200&&x<w.W+200){
  const y=floorAt(102)-p.y*s1-3,tuck=p.air?1:sat(p.y/1.4),st=blendState(rolling(t),lineState(7.15,flatGround,0),.35+.6*tuck);stand(w,x,y,102,102.6,1,p.rot);
  // In the air he turns round his own axis, so the drawing narrows and opens on the other side.
  FIG.dir=(p.face<0?-1:1)*max(.30,abs(p.face));if(p.air){st[7]=.10;st[8]=-.42;st[5]=-.46;st[6]=.10}FIG.haze=.04;drawRider(st,LOOKS.crew[5],1,{spin:t*4});w.shadows.push([x-6,floorAt(102)+2,44,5,.4,102]);w.rampX=x}}
 // Those who sit and watch: arms up when he lands the 360 flip next to them, or when you click.
 SITTING.forEach(([X,who],i)=>{
  const x=pin(w,'shade',X);if(x<-160||x>w.W+160)return;const joy=max(window01(.75,1.0,2.0,2.5,c)*(abs(x-L.skater)<w.W*.48?1:0),...w.calls.map(q=>window01(.15,.4,2.6,3.1,now-q.at-abs(x-q.x)/w.W))),bench=i===3;
  stand(w,x,floorAt(170)-(bench?84:142),158,170.6,i===2?-1:1);sitter(LOOKS.crew[who],t+i*1.7,joy,1);
  // His board leans on the ledge.
  if(!bench){stand(w,x-(i===2?-110:110),floorAt(170)-66,165,170.7);drawBoard({x:0,y:0,pitch:1.32,yaw:0,roll:-1.35,spin:0},LOOKS.board,1)}
 });
 // A click shows at once where you touched.
 w.mark=call&&since<.8?[call.x,call.y,since]:null
}

function ambient(w){
 const {raw,shade,noise,grain,top,sky,strips:S,cols:C,rows:R,depth,width:N,boxOn,box,cw,ch,floor:ground,floorTop}=w;
 const list=['close','shade','park','fence','trees','city','clouds'].map(n=>{const s=S[n];return {...s,off:mod(shiftOf(w,s.s),s.cols),id:n}});
 for(let j=0;j<R;j++){
  const g=j>=floorTop?ground[j-floorTop]:null,sr=(j+.5)*ch,rowS=g?g.cols*cw/TILE:0,off=g?mod(shiftOf(w,rowS),g.cols):0,front=[],back=[];for(const s of list)if(j>=s.top&&j<s.top+s.rows)(s.depth>=102?front:back).push(s);
  for(let i=0;i<C;i++){
   const k=j*C+i,q=k*4,o2=2*(j*N+i),D=raw[q+3]<5?max(depth[o2],depth[o2+1],depth[o2+N],depth[o2+N+1]):0;
   let r=0,gg=0,b=0,open=1,col=i,won=0,hit=false;
   const take=s=>{let c=i+s.off;if(c>=s.cols)c%=s.cols;const o=((j-s.top)*s.cols+c)*4,h=s.px[o+3];if(h<.03)return false;if(D&&(h<.5||s.depth<D))return false;if(D){hit=true;}r+=s.px[o]*open;gg+=s.px[o+1]*open;b+=s.px[o+2]*open;if(!won&&h>.4){won=s.id==='park'?3:2;col=c+s.top*131}open*=1-h;return open<.03};
   let done=false;
   for(const s of front){
    if(s.depth<MAIN&&!done&&boxOn[k]&&open===1&&!hit){if(D>355){done=true;break}const e=k*3;r=box[e];gg=box[e+1];b=box[e+2];open=0;won=5;hit=true;col=i+shiftOf(w,MAIN);done=true;break}
    if(D&&s.depth<D){done=true;break}
    if(take(s)){done=true;break}
   }
   if(!done&&boxOn[k]&&!(D>355)){const e=k*3;r=box[e];gg=box[e+1];b=box[e+2];open=0;won=5;hit=true;col=i+shiftOf(w,MAIN)}
   if(D&&!hit){top[k]=9;continue}
   if(open>=.03&&g){let c=i+off;if(c>=g.cols)c%=g.cols;const e=c*3;r+=g.px[e]*open;gg+=g.px[e+1]*open;b+=g.px[e+2]*open;open=0;if(!won){won=4;col=c}}
   if(open>=.03)for(const s of back)if(take(s))break;
   if(open>=.03){const e=j*3;r+=sky[e]*open;gg+=sky[e+1]*open;b+=sky[e+2]*open;if(!won)won=1}
   top[k]=won;noise[k]=grain[(col*7+j*613)&4095];raw[q]=clamp8(r);raw[q+1]=clamp8(gg);raw[q+2]=clamp8(b);raw[q+3]=6;shade[k]=max(raw[q],raw[q+1],raw[q+2])
  }
 }
 // Soft violet shadows on whatever each one rides.
 for(const [x,y,rx,ry,k0,lane,turn=0] of w.shadows){const c1=cos(turn),s1=sin(turn),m=rx*abs(s1)+ry;for(let j=max(0,floor((y-m)/ch));j<=min(R-1,(y+m)/ch);j++)for(let i=max(0,floor((x-rx)/cw));i<=min(C-1,(x+rx)/cw);i++){
  const X=(i+.5)*cw-x,Y=-((j+.5)*ch-y),u=(X*c1+Y*s1)/rx,v=(Y*c1-X*s1)/ry,d=u*u+v*v,n=j*C+i;if(d>1||top[n]===9||top[n]===2||top[n]===5&&lane<300)continue;const q=n*4,e=k0*smooth(1,.55,d);raw[q]=mix(raw[q],54,e);raw[q+1]=mix(raw[q+1],36,e);raw[q+2]=mix(raw[q+2],88,e);shade[n]=max(raw[q],raw[q+1],raw[q+2])
 }}
}
const INKS='.:;-+=icosxaeO0S8B#$@';
function particles(w,put){
 const {cells,raw,top,cols:C,rows:R,cw,ch,W}=w,noise=w.noise,lum=w.shade,t=w.clock;
 // Riders: the brighter, the fuller the letter, and neighbours differ, so that the type shows. Strokes follow the outlines.
 for(let j=0,k=0;j<R;j++)for(let i=0;i<C;i++,k++){
  const q=k*4;if(top[k]!==9)continue;const v=lum[k];if(v<44){cells[q+3]=32;continue}
  const l=i?lum[k-1]:v,r=i<C-1?lum[k+1]:v,u=j?lum[k-C]:v,d=j<R-1?lum[k+C]:v,x=r-l,y=d-u,X=abs(x),Y=abs(y),e=min(l,r,u,d)<50&&X+Y>42;let g=.84+.42*sat((v-60)/130);
  if(e){cells[q+3]=X>2.1*Y?124:Y>2.3*X?(y>0?45:95):x*y>0?47:92;g=1.14}
  else cells[q+3]=INKS.charCodeAt(max(0,min(INKS.length-1,floor((v-30)/225*(INKS.length-4)+noise[k]*3.4-.2))));
  for(let c=0;c<3;c++)cells[q+c]=clamp8(raw[q+c]*g+6)
 }
 for(const [x,y,code,c] of w.face){const i=floor(x/cw),j=floor(y/ch),k=j*C+i;if(i<0||i>=C||j<0||j>=R||top[k]!==9||lum[k]<60)continue;const q=k*4;cells[q]=c[0];cells[q+1]=c[1];cells[q+2]=c[2];cells[q+3]=code}
 for(const [x,y,u,n,hot,key] of w.sparks)for(let i=0;i<n;i++){const g=-PI*(.08+.84*hash(i,key)),v=(40+90*hash(i+9,key))*(u+.12),X=x+cos(g)*v,Y=y+sin(g)*v*.7+60*u*u-4,b=1-u;put(X,Y,hot?(b>.5?42:39):b>.6?111:b>.3?58:46,255*b,(hot?220:190)*b,(hot?120:170)*b,true)}
 if(w.mark){const [x,y,e]=w.mark,b=1-e/.8,n=1+floor(e*6);for(const [X,Y,g] of [[0,0,42],[-n,0,45],[n,0,45],[0,-n,124],[0,n,124]])put(x+X*cw,y+Y*ch,g,255*b,232*b,170*b,true)}
}
const models=()=>({}),routes=()=>({});
const THEME={
 layout,models,routes,pose,ambient,particles,meshes:{},frontZ:2600,
 light:{shafts:0,caustics:0,horizon:0,sway:0,shimmer:0,glitter:0},
 dust:{density:0}
};
