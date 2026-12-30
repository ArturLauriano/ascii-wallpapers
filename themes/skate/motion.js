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
// middle of the board. 0: 360 flip up the box. .8: nose manual. 2.55: nollie flip off. PUSHES[0]: push. NOLLIE: nollie
// varial up to the rail. RAIL: crooked grind. PUSHES[1]: push, then his feet look for their place and it starts again.
const PUSHES=[4.0,10.55],NOLLIE=6.68,RAIL=[7.24,9.34],CROOK=.46;
// Keys that are written from the beginning of a movement.
const from=(at,keys)=>keys.map(k=>[k[0]+at,...k.slice(1)]);
// The push, slow and loose: he sinks on the front leg and leans back while the other leg stretches far ahead of the
// board, the foot lands there, strokes back in one quick kick, flies up behind him and comes home.
// STROKE: while the foot is on the ground. AHEAD: where it lands.
const STROKE=[.66,.96],AHEAD=.70;
// DRIFT: he loses a little speed on the obstacles and the push shoots him ahead again: his place on the screen, in metres.
const DRIFTS=[[0,.03],[2.5,-.04],[PUSHES[0]+STROKE[0]-.03,-.19],[PUSHES[0]+STROKE[1]+.04,.10],[6.5,.07],[7.3,.04],[9.4,-.04],[PUSHES[1]+STROKE[0]-.03,-.18],[PUSHES[1]+STROKE[1]+.04,.10],[12.5,.06]],DRIFT=track(DRIFTS,LINE);
const PUSHED=AHEAD-SPEED*(STROKE[1]-STROKE[0])-DRIFT(PUSHES[0]+STROKE[1])[0]+DRIFT(PUSHES[0]+STROKE[0])[0];
const PUSH_BODY=[[0,.0,.89,.24,.02,.1],[0.261,.03,.86,.18,.02,.2],[0.476,.12,.79,.06,.0,.3],[0.66,.20,.70,.18,.0,.45],[0.81,.17,.755,.46,.03,.5],[0.96,.09,.845,.52,.0,.35],[1.108,.10,.93,.36,-.06,.1],[1.289,.07,.935,.23,-.04,0],[1.48,.02,.90,.22,0,.05]];
const PUSH_HANDS=[[0,-.18,-.43,.21,-.41],[0.261,-.36,-.32,.24,-.40],[0.506,-.46,-.12,.40,-.24],[0.671,-.45,-.14,.42,-.20],[0.81,-.20,-.40,.12,-.44],[0.96,.24,-.38,-.20,-.40],[1.119,.30,-.33,-.27,-.36],[1.3,.03,-.45,.01,-.46],[1.48,-.18,-.43,.21,-.41]];
const PUSH_BACK=[[0,1,-.25,-.25,.2,0],[0.107,1,-.25,-.25,.2,0],[0.23,0,-.25,-.16,.21,-.14],[0.368,0,-.25,.16,.21,.10],[0.506,0,-.25,.56,.20,.40],[0.598,0,-.25,.72,.10,.38],[0.66,0,-.25,AHEAD,.0,.10],[0.96,0,-.25,PUSHED,.10,-.6],[1.056,0,-.25,-.64,.24,-1.02],[1.183,0,-.25,-.64,.34,-.88],[1.321,0,-.25,-.42,.31,-.34],[1.433,1,-.25,-.26,.21,0]];
// BODY: hip x, hip y, lean, nod, how round the back is.
const BODY=track([[0,-.02,.95,.26,.02,.2],[.14,.02,1.16,.26,-.04,.2],[.36,.04,1.32,.38,-.16,.5],[.58,.07,1.25,.34,-.12,.4],[.80,.13,1.10,.30,-.06,.3],[.98,.15,1.00,.36,-.02,.4],[1.40,.16,1.06,.20,.02,.2],[1.95,.15,1.05,.26,0,.2],[2.34,.17,.95,.44,.02,.5],[2.55,.15,1.17,.28,-.04,.2],[2.74,.10,1.40,.32,-.14,.4],[2.98,.06,1.35,.36,-.14,.4],[3.34,.02,.90,.38,-.04,.4],[3.54,0,.70,.66,.10,.9],
 ...from(PUSHES[0],PUSH_BODY),[5.9,.03,.87,.28,.04,.2],[6.25,.07,.81,.38,.08,.4],[6.52,.08,.63,.68,.13,.8],[6.68,.09,.86,.36,.02,.4],[6.84,.08,1.20,.28,-.12,.3],[7.03,.06,1.36,.36,-.14,.4],[7.24,.07,1.16,.44,-.02,.5],[7.46,.08,1.03,.46,.01,.55],[7.90,.075,1.04,.39,0,.48],[8.40,.08,1.03,.41,0,.5],[8.84,.08,1.03,.40,0,.5],[9.20,.09,1.00,.50,.04,.7],[9.36,.08,1.18,.32,-.06,.3],[9.58,.05,1.40,.34,-.14,.4],[9.82,.03,1.17,.38,-.06,.4],[9.98,.02,.90,.40,.02,.5],[10.16,0,.68,.68,.12,.9],
 ...from(PUSHES[1],PUSH_BODY),[12.45,0,.87,.28,.06,.2],[12.72,-.03,.80,.38,.10,.4],[12.92,-.05,.72,.52,.12,.6],[13.12,-.06,.58,.80,.14,1],[13.257,-.04,.76,.52,.08,.5]],LINE);
// Hands, from their shoulders: back hand x, y, front hand x, y. On the rail the arms swing to keep the balance.
const HANDS=track([[0,-.36,-.24,.38,-.12],[.16,-.45,-.02,.44,.08],[.36,-.46,.10,.45,.14],[.60,-.47,.02,.46,-.02],[.80,-.44,.06,.45,-.06],[1.0,-.45,-.06,.44,-.16],[1.4,-.44,.12,.42,-.12],[1.95,-.46,.02,.45,-.04],[2.34,-.38,-.24,.36,-.28],[2.55,-.42,-.10,.42,.02],[2.78,-.47,.10,.45,.12],[3.05,-.46,.04,.45,.0],[3.36,-.44,-.12,.42,-.14],[3.56,-.40,-.24,.38,-.26],
 ...from(PUSHES[0],PUSH_HANDS),[5.95,-.24,-.40,.28,-.38],[6.25,-.32,-.34,.36,-.30],[6.52,-.42,-.18,.36,-.32],[6.7,-.44,-.04,.42,.04],[6.88,-.46,.12,.44,.16],[7.1,-.47,.06,.46,.02],[7.26,-.44,.12,.45,-.04],[7.60,-.44,.09,.44,-.02],[8.20,-.45,.06,.435,.02],[8.80,-.45,.05,.43,.01],[9.20,-.43,-.05,.42,-.06],[9.38,-.45,.04,.44,.08],[9.58,-.46,.10,.45,.12],[9.84,-.46,-.02,.44,-.04],[10,-.44,-.14,.42,-.16],[10.18,-.40,-.24,.38,-.26],
 ...from(PUSHES[1],PUSH_HANDS),[12.45,-.24,-.40,.27,-.38],[12.72,-.30,-.36,.33,-.34],[12.92,-.35,-.32,.36,-.32],[13.12,-.42,-.22,.34,-.36],[13.257,-.43,-.24,.36,-.24]],LINE);
// Before a trick his feet look for their place without leaving the deck: they swing from side to side on the ball of the
// foot and with every swing they slide a little. For the 360 flip the kicking foot (front) comes back and the other goes
// to the tail. For the nollie it is the other way round. kick: 0 back foot, 1 front foot.
const SHUFFLES=[{a:5.86,b:6.36,front:[.205,.365],back:[-.25,-.09],kick:0},{a:12.36,b:12.88,front:[.20,.045],back:[-.25,-.385],kick:1}],SWINGS=1.5;
// Feet: on the board from 0 to 1, place along the deck, and the free way: x, y, turn.
// 360 flip: tail foot deep in the pocket, kicking foot well behind the front bolts. Nollies: the other way round.
const FRONT=track([[0,1,.05,.12,.42,.4],[.09,1,.13,.20,.55,.35],[.17,0,.17,.32,.74,.25],[.27,0,.24,.47,.92,.40],[.42,0,.30,.36,.96,.10],[.55,0,.31,.31,.88,0],[.67,1,.31,.31,.70,-.1],[2.50,1,.33,.33,.70,-.2],[2.56,1,.34,.33,.62,-.4],[2.68,0,.34,.35,.84,-.2],[2.78,0,.30,.33,1.02,-.05],[2.90,0,.26,.30,1.08,0],[3.06,0,.25,.27,.98,0],[3.18,1,.25,.26,.80,0],[3.9,1,.24,.26,.3,0],[4.2,1,.20,.26,.3,0],
 [5.86,1,.205,.26,.3,0],[6.36,1,.365,.3,.3,0],[6.66,1,.365,.36,.36,-.1],[6.73,1,.36,.36,.60,-.3],[6.85,0,.34,.36,.82,-.14],[6.96,0,.32,.34,.98,-.02],[7.08,0,.30,.31,.90,0],[7.2,1,.30,.30,.70,-.1],[9.58,1,.29,.3,.7,0],[10,1,.26,.3,.3,0],[10.9,1,.20,.26,.3,0],
 [12.36,1,.20,.26,.3,0],[12.88,1,.045,.2,.3,0],[13.2,1,.04,.2,.3,0]],LINE);
const BACK=track([[0,1,-.385,-.36,.20,.4],[.07,1,-.375,-.32,.34,.2],[.16,0,-.30,-.24,.62,-.25],[.36,0,-.22,-.25,.95,-.10],[.53,0,-.21,-.23,.86,0],[.65,1,-.21,-.22,.70,0],[2.50,1,-.17,-.2,.7,-.2],[2.57,1,-.18,-.2,.75,-.3],[2.65,0,-.2,-.30,.88,-.40],[2.75,0,-.2,-.48,1.02,-.55],[2.92,0,-.25,-.32,1.08,-.15],[3.05,0,-.25,-.27,.98,0],[3.17,1,-.25,-.26,.80,0],
 ...from(PUSHES[0],PUSH_BACK),[5.86,1,-.25,-.25,.2,0],[6.36,1,-.09,-.1,.2,0],[6.68,1,-.08,-.1,.45,0],[6.74,1,-.10,-.12,.62,.1],[6.84,0,-.16,-.18,.90,.12],[6.96,0,-.2,-.22,.99,.04],[7.08,0,-.22,-.22,.91,.04],[7.2,1,-.23,-.2,.75,0],[9.68,1,-.24,-.24,.6,0],
 ...from(PUSHES[1],PUSH_BACK),[12.36,1,-.25,-.25,.2,0],[12.88,1,-.385,-.36,.2,0],[13.2,1,-.385,-.36,.2,0]],LINE);
const PITCH=track([[-.09,0],[0,.62],[.10,.46],[.24,.05],[.50,0],[.66,-.07],[.80,-.19],[1.1,-.27],[1.5,-.22],[1.9,-.27],[2.3,-.22],[2.47,-.24],[2.55,-.60],[2.66,-.40],[2.82,-.04],[3.1,.03],[3.34,0],[6.6,0],[6.68,-.58],[6.78,-.36],[6.94,-.02],[7.08,-.10],[7.24,-.24],[7.62,-.36],[8.14,-.29],[8.68,-.36],[9.10,-.30],[9.34,-.36],[9.48,-.04],[9.68,.05],[9.96,0],[13.1,0]],LINE);
// The crooked grind. He balances with the board, over the axle that lies on the steel: the tail swings out and in and goes
// up and down, and the deck tilts over its truck, now to one side, now to the other.
const ACROSS=track([[7.06,0],[7.26,CROOK],[7.70,.60],[8.25,.47],[8.80,.57],[9.36,.44],[9.64,0]]),TILT=track([[7.24,0],[7.62,.13],[8.14,-.20],[8.68,.11],[9.02,-.05],[9.28,0]]);
const settle=c=>window01(7.30,7.5,9.05,9.28,c),pitchOf=c=>PITCH(c)[0]+settle(c)*.006*sin(c*19),tiltOf=c=>TILT(c)[0]+settle(c)*.012*sin(c*17);
const yawOf=c=>settle(c)*.010*sin(c*21)+turnOver(.04,.58,c)+turnOver(NOLLIE+.06,NOLLIE+.40,c)/2+ACROSS(c)[0];
// Grinding: the axle at the front lies on the bar. The board looks the same from both ends, so half a turn is no turn.
const halfTurn=a=>a-PI*Math.round(a/PI),onRail=c=>{const p=pitchOf(c),r=halfTurn(yawOf(c));const k=tiltOf(c);return BAR.h+.020-(TRUCK*cos(r)+AXLE*sin(k)*sin(yawOf(c)))*sin(p)-AXLE*cos(k)*cos(p)};
// The board: height of its middle (0: it rests on the ground), pitch.
const AIR=track([[-.02,0],[0,.24],[.12,.44],[.28,.64],[.42,.68],[.58,.64],[.70,.54],[.80,.44],[.82,0],[2.53,0],[2.55,.55],[2.66,.76],[2.80,.86],[2.95,.80],[3.10,.63],[3.24,.37],[3.36,.09],[3.38,0],[6.66,0],[6.68,.24],[6.78,.44],[6.92,.65],[7.04,.70],[7.15,.62],[RAIL[0],onRail(RAIL[0])],[RAIL[1],onRail(RAIL[1])],[9.44,.64],[9.58,.72],[9.72,.66],[9.84,.48],[9.96,.14],[9.99,0]],LINE);
const riseAt=c=>c>=RAIL[0]&&c<=RAIL[1]?onRail(c):AIR(c)[0];
const boxAt=x=>x>PAD.from&&x<PAD.to?PAD.h:0;
// While he pushes, the toe stays where it touched the ground and the heel comes up.
function pushFoot(k,u,drift0,drift){if(u<STROKE[0]||u>STROKE[1])return;const v=(u-STROKE[0])/(STROKE[1]-STROKE[0]),g=v<.22?.10*(1-v/.22):-.6*smooth(.35,1,v);k[2]=AHEAD-SPEED*(u-STROKE[0])-(drift-drift0);k[3]=g<0?.17*sin(-g):0;k[4]=g}
// State of a rider: numbers only, so that two states can be blended.
// [hip x, y, lean, nod, bend, back hand x, y, front hand x, y, board x, y, pitch, yaw, roll, back foot x, y, turn, front foot x, y, turn]
// and how far each foot is turned across the board. swing: [slide along the deck, turn] of each foot, back foot first.
function feetOn(s,back,front,swing=[0,0,0,0]){
 const tilt=s[13]-TAU*Math.round(s[13]/TAU),at=boardFrame({x:s[9],y:s[10],pitch:s[11],yaw:halfTurn(s[12]),roll:abs(tilt)<.7?tilt:0});
 for(const [n,f,e] of [[14,back,0],[17,front,2]]){const [on,u0,x,y,g]=f,u=u0+swing[e],k=smooth(0,1,on),q=seenAt(at(u,kick(u)+.012,0)),r=s[11]+.32*Math.sign(u)*smooth(.23,.33,abs(u));s[n]=mix(x+s[9],q[0],k);s[n+1]=mix(y,q[1],k);s[n+2]=mix(g,r,k);s[e?21:20]=swing[e+1]*k}
 return s
}
function lineState(c,ground=boxAt,drift=DRIFT(c)[0]){
 const b=BODY(c),h=HANDS(c),pitch=pitchOf(c),place=c>LINE-1?c-LINE:c,x=drift,rest=restAt(u=>ground(place*SPEED+u),x,pitch),y=max(rest,riseAt(c)),k=BACK(c),q=FRONT(c),swing=[0,0,0,0];
 for(const p of PUSHES)pushFoot(k,c-p,DRIFT(p+STROKE[0])[0],DRIFT(c)[0]);
 for(const {a,b:end,front,back,kick} of SHUFFLES){
  const v=(c-a)/(end-a);if(v<=0||v>=1)continue;const m=smooth(0,.38,v)*(1-smooth(.62,1,v)),w=sin(v*SWINGS*TAU),slide=v-sin(v*SWINGS*TAU)/(SWINGS*TAU)*.9;
  k[1]=mix(...back,slide);q[1]=mix(...front,slide);const f=kick?2:0,g=kick?0:2;
  swing[f]=.018*w*m;swing[f+1]=(.46+.52*w)*m;swing[g]=-.008*w*m;swing[g+1]=(.22-.22*w)*m;b[0]+=.012*w*m;b[2]-=.02*w*m
 }
 if(c>.80&&c<2.45){const m=window01(.85,1.2,2.2,2.45,c);h[1]+=m*.05*sin(c*9);h[3]-=m*.05*sin(c*9+.6);b[2]+=m*.03*sin(c*7)}
 {const m=settle(c);if(m){const e=tiltOf(c)/.28,f=(yawOf(c)-turnOver(.04,.58,c)-PI-.6)/.22;h[1]+=m*.025*e;h[3]-=m*.025*e;b[0]-=m*.035*f;b[1]-=m*.022*abs(e);b[2]+=m*.055*e}}
 return feetOn([b[0]+x,b[1],b[2],b[3],b[4],...h,x,y,pitch,yawOf(c),turnOver(.08,.61,c)+turnOver(2.62,3.08,c)+tiltOf(c),0,0,0,0,0,0,0,0],k,q,swing)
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
 const {flips,spins}=TRICKS[kind],b=T_BODY(u),pitch=T_PITCH(u)[0],y=max(restAt(()=>0,x,pitch),T_AIR(u)[0]),s=[b[0]+x,b[1],b[2],b[3],b[4],...T_HANDS(u),x,y,pitch,turnOver(.04,.54,u)*spins,turnOver(.08,.54,u)*flips,0,0,0,0,0,0,0,0];
 return feetOn(s,T_BACK(u),T_FRONT(u))
}
const flatGround=()=>0,CRUISE=5.83,rolling=(t,x=0)=>{const s=lineState(CRUISE,flatGround,x),b=.012*sin(t*TAU*.5);s[1]+=b;s[2]+=.03*sin(t*TAU*.25);s[6]+=.02*sin(t*TAU*.5+1);return s};
// Yaw and roll go by the shortest way: a board that has turned twice stands like one that never did, and half a turn is no turn.
const blendState=(a,b,k)=>k<=0?a:k>=1?b:a.map((v,i)=>mix(v,i===12?b[i]+PI*Math.round((v-b[i])/PI):i===13?b[i]+TAU*Math.round((v-b[i])/TAU):b[i],k));
// Joints from a state.
function rig(s,o={}){
 const hip=[s[0],s[1]],lean=s[2],ux=sin(lean),uy=cos(lean),T=(u,v)=>[hip[0]+ux*v+uy*u,hip[1]+uy*v-ux*u],neck=T(.0,.50),g=lean*.45+.16,head=[neck[0]+.185*sin(g)+.012,neck[1]+.185*cos(g)];
 const shB=T(-.150,.425),shF=T(.115,.425),reach=(a,x,y)=>{const l=Math.hypot(x,y),k=min(1,.50/l);return [a[0]+x*k,a[1]+y*k]},haB=reach(shB,s[5],s[6]),haF=reach(shF,s[7],s[8]);
 const ftB=[s[14],s[15],s[16],s[20]],ftF=[s[17],s[18],s[19],s[21]],up=f=>[f[0]-.10*sin(f[2]),f[1]+.115],hipB=[hip[0]-.055,hip[1]-.02],hipF=[hip[0]+.065,hip[1]-.01];
 return {hip,neck,lean,head,nod:s[3],bend:s[4],shB,shF,haB,haF,elB:joint(shB,haB,.27,.255,-.55),elF:joint(shF,haF,.27,.255,-.6),ftB,ftF,hipB,hipF,knB:joint(hipB,up(ftB),.40,.40,.86),knF:joint(hipF,up(ftF),.40,.40,.95),...o}
}
const boardOf=(s,spin=0,rail=0)=>({x:s[9],y:s[10],pitch:s[11],yaw:s[12],roll:s[13],spin,rail});
function drawRider(s,look,far,o={}){drawBoard(boardOf(s,o.spin,o.rail),LOOKS.board,far);skater(rig(s,o),look,far)}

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
const TILE=40,JOINTS=[111,136,182,262,440];
function build(w){
 w.sheet=w.planes;const n=w.planes[0].length;w.planes=[0,1,2].map(()=>new Uint8Array(n));w.banked=false;
 const {cw,ch,cols:C,rows:R,W}=w,S=w.strips={},SPAN={clouds:[0,560],city:[260,600],trees:[90,640],fence:[60,640],park:[330,660],court:[580,700],shade:[0,740],close:[780,1080]};
 for(const l of LAYERS){const cols=Math.round(l.len*l.s/cw),s=S[l.name]=blankStrip(cols,...SPAN[l.name],w);s.s=cols*cw/l.len;s.len=l.len;s.depth=l.s}
 const at=(name,sprite,x,y)=>lay(w,S[name],sprite,x*S[name].s,y);
 for(const [q,x,y] of [['cloudA',52,452],['wisp',112,150],['cloudB',128,330],['cloudB',188,400],['wisp',204,96],['cloudA',226,500]])at('clouds',q,x,y);
 for(const [q,x] of [['cityA',0],['cityB',70],['cityA',138],['cityB',180]])at('city',q,x,524);
 for(const [q,x] of [['palmA',2],['treeA',7],['treeB',12],['palmB',19],['palmA',22.5],['treeB',28],['treeA',38],['palmB',42.5],['treeB',47],['palmA',54.5],['treeA',58],['palmB',65.5],['palmA',69],['treeB',74]])at('trees',q,x,floorAt(60)+(q[0]==='p'?18:14));
 for(let i=0;i<23;i++)at('fence','fence',i*80/23,floorAt(85));for(const x of [20.6,40.4,57,77.4])at('fence','flood',x,floorAt(85)-22);
 for(let i=0;i<12;i++)at('park',[3,7,9,11].includes(i)?'wallB':'wallA',i*WALL,floorAt(102)-6);
 at('park','bank',BANK.from,floorAt(102));at('park','funbox',FUNBOX.from,floorAt(102));at('park','deck',RAMP.from,floorAt(102));at('park','quarterL',RAMP.from,floorAt(102));at('park','quarterR',RAMP.to,floorAt(102));
 at('park','stand',STEPS.from,floorAt(102)-2);
 at('court','block',BLOCK.from,floorAt(130));
 for(const x of TREES){at('shade','tree',x,floorAt(170)-8);at('shade','ledge',x-1.4,floorAt(170))}at('shade','bin',TREES[0]+3.6,floorAt(170)+4);
 for(const [q,x,y] of [['bushA',3,1112],['bushB',13,1120],['bushB',23.6,1108],['bushA',34,1122]])at('close',q,x,y);
 const DIM={clouds:.98,city:1,trees:1.08,fence:1,park:1.12,court:1.1,shade:1.12,close:.80};for(const l of LAYERS){const p=S[l.name].px,k=DIM[l.name];for(let i=0;i<p.length;i+=4){p[i]*=k;p[i+1]*=k;p[i+2]*=k}}
 // Sky: teal at the top, rose and orange where the sun went.
 const sky=w.sky=new Float32Array(R*3);for(let j=0;j<R;j++){const v=(j+.5)*ch/600,c=[[30,96,116],[68,142,146],[176,122,118],[236,128,92],[240,146,98]],u=sat(v)*4,i=min(3,floor(u));for(let e=0;e<3;e++)sky[j*3+e]=mix(c[i][e],c[i+1][e],u-i)*(.98+.06*sat(v))}
 // THE GROUND: one ring of letters for each row, as long as TILE metres are at that depth.
 const r=rng(99);for(let i=0;i<9;i++)r();w.floorTop=floor(floorAt(102)/ch);w.floor=[];
 for(let j=w.floorTop;j<R;j++){
  const y=(j+.5)*ch,s=(y-SKY)/EYE,cols=Math.round(TILE*s/cw),px=new Float32Array(cols*3),s2=(y+ch-SKY)/EYE,z=1000/s,light=mix(.78,1,smooth(640,800,y))*mix(1,.80,smooth(900,1080,y)),along=JOINTS.some(q=>q>=s&&q<s2);
  for(let i=0;i<cols;i++){
   const X=(i+.5)*TILE/cols,dx=cw/s,grain=r(),joint=floor((X+dx/2)/2.5)!==floor((X-dx/2)/2.5),patch=softNoise(X/TILE*40,z*.8+3,40),fine=softNoise(X/TILE*220,z*7,220);
   // Shade falls where something stands: dapples under the trees, and a band at the foot of the walls.
   const far=min(...TREES.map(q=>{const d=mod(X-mod(q-1.5,TILE)+TILE/2,TILE)-TILE/2;return (d/7.2)**2+((s-215)/88)**2})),leafy=softNoise(X/TILE*96,y/17+3,96)*.6+softNoise(X/TILE*220,y/9+1,220)*.4,shade=max(sat((1-far)*3)*smooth(.40,.52,leafy),smooth(112,104,s));
   let k=light*(.90+.10*(patch-.5)+.12*(fine-.5)+.08*(grain-.5));let c=blend3([240,150,118],[104,76,150],shade*.85);
   if(joint||along)k*=.46;else if(floor((X+dx*1.5)/2.5)!==floor((X+dx*.5)/2.5))k*=1.12;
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

// THE BOX, in real perspective: its ends turn as it goes by. The concrete of its top and front is made once.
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
    // Bare concrete: lighter on top, joints between the pieces, worn corners and dark wax under the steel.
    const f=v/h;c=[mix(120,206,f),mix(108,190,f),mix(138,190,f)];k=.94+.20*(softNoise(u*9,v*20,999)-.5)-.22*smooth(.10,0,v);
    const wax=softNoise(u*3.1,2,999)+.35*softNoise(u*14,v*6,999);if(v>h-.045-.13*wax&&wax>.62)k*=.70;
    const worn=softNoise(u*5.2,v*11+2,999)+.55*smooth(.12,0,v)*softNoise(u*2+7,3,999)+.30*smooth(.35,0,min(u,len-u));if(worn>.98){c=[226,204,190];k=.95}
    if(floor(u/1.03)!==floor((u-cw/sf)/1.03))k*=.45
   }
   if(v<.018)k*=.4
  }
  for(let e=0;e<3;e++)px[((j-j0)*cols+i)*3+e]=c[e]*k
 }
 return {px,cols,j0}
}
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
    if(!E)continue;const z=(x-vx)/E;if(z<sb||z>sf||y>SKY+EYE*z||y<SKY+(EYE-h)*z)continue;const c=y<SKY+(EYE-h+.05)*z?[190,140,150]:[112,98,132],k=X0>0?.86:1.12;box[q]=c[0]*k;box[q+1]=c[1]*k;box[q+2]=c[2]*k
   }
   boxOn[n]=1;w.boxCells.push(n)
  }
 }
}

// THE RAIL: a square steel bar on legs, right under his line.
function drawRail(w,x0){
 const {cols:C,rows:R,cw,ch,L,box,boxOn}=w,S=MAIN,a=L.vx+(x0+BAR.from-w.cam)*S,b=L.vx+(x0+BAR.to-w.cam)*S;if(b<0||a>w.W)return;
 const y0=floorAt(S),yt=y0-BAR.h*S,put=(i,j,c)=>{if(i<0||i>=C||j<0||j>=R)return;const n=j*C+i,q=n*3;box[q]=c[0];box[q+1]=c[1];box[q+2]=c[2];if(!boxOn[n]){boxOn[n]=1;w.boxCells.push(n)}},j0=floor(yt/ch+.3),j1=floor(y0/ch),i0=Math.round(a/cw),i1=Math.round(b/cw);
 for(let k=0;k<4;k++){const x=Math.round((a+(b-a)*(.07+.86*k/3))/cw);for(let j=j0+3;j<=j1;j++){put(x-1,j,[206,212,222]);put(x,j,[136,142,158]);put(x+1,j,[66,66,84])}for(let i=-6;i<=6;i++)put(x+i,j1,i<4?[176,182,196]:[80,80,98])}
 // Bare steel: a white edge worn by the trucks, grey sides and the sky in slow bands along it.
 for(let i=i0;i<=i1;i++){const u=(i-i0)*cw/S,g=.82+.30*pow(.5+.5*sin(u*2.3+.6),6)+.10*sin(u*9);put(i,j0,[250*g,250*g,255*g]);put(i,j0+1,[172*g,180*g,196*g]);put(i,j0+2,[118*g,124*g,142*g]);put(i,j0+3,[50,48,66])}
}

// Sparks: how long one lives and how many are born in a second.
const GRIT=.52,GRITS=64;

// THE FRIENDS
// Each friend skates his own spot of the park, at his own speed and in his own direction, while the camera goes by.
// Seconds are counted inside his lap of T seconds, places in metres along the park, h is what he stands on.
// tricks: [pop, tricks taken in turns]. pushes: beginnings. busy: when he cannot answer a click with another trick.
const PARK_LEN=80,wave=(t,T)=>sin(t/T*TAU),carveAt=(t,T)=>.10+1.02*pow(wave(t,T),4)+.30*sin(t/T*TAU*2)**2*(1-wave(t,T)**4);
const slopeAt=x=>FUNBOX.h*sat((x-FUNBOX.from)/(FUNBOX.top-FUNBOX.from)),stairsX=track([[0,21.6],[2.2,23.9],[4.0,27.5],[6.0,32.7],[6.74,35.25],[9.0,39.4],[10.2,40.1],[11.6,38.9],[17.0,27],[19.0,22.3]],20),stairsH=track([[6.16,1],[6.35,.74],[6.55,.30],[6.72,0]]);
const ledgeX=track([[0,64.0],[2.2,65.4],[3.5,67.3],[4.22,69.0],[5.7,71.9],[6.42,73.6],[9.0,77.5],[10.2,78],[11.4,77.1],[16.8,66.6],[18.8,64.2]],20),ledgeH=track([[3.58,0],[3.77,.62],[3.95,.95],[4.21,1],[5.78,1],[5.97,.80],[6.20,.28],[6.41,0]]);
// Laps of 20 s meet the camera at the same moment every time it passes, so that the best trick is always in sight.
const RIDERS=[
 // He climbs the platform, flies down the stairs and comes back along the front.
 {who:0,T:20,off:11.5,x:stairsX,h:(t,x)=>t<6?slopeAt(x):t<9?FUNBOX.h*stairsH(t)[0]:0,lane:track([[0,108],[2.2,102.6],[7.8,102.6],[10.2,109],[11.6,113],[18,113]],20),tricks:[[6.0,[0,2]]],pushes:[.5,11.6,14.2],busy:[[0,7.2],[9.2,11.2],[18,20]]},
 // She goes up the bank, turns at the top and comes down the other way.
 {who:1,T:12,x:t=>[(BANK.from+BANK.to)/2+7.1*wave(t,12)],h:t=>carveAt(t,12),lane:()=>[102.8],carve:1,tricks:[],pushes:[],busy:[[1.3,4.7],[7.3,10.7]]},
 // Flat ground, to and fro.
 {who:2,T:20,x:track([[0,5],[1.2,6],[8.8,16],[10,17],[11.2,16],[18.8,6]],20),h:()=>0,lane:track([[0,146],[5,142],[10,146],[15,150]],20),tricks:[[4.4,[1,0]],[7.2,[4,3]],[14.6,[2,1]]],pushes:[1.0,11.0,16.2],busy:[[0,1],[9,11],[19,20]]},
 // The ledge on the court.
 {who:3,T:20,off:10.5,x:ledgeX,h:t=>t<8?BLOCK.h*ledgeH(t)[0]:0,lane:track([[0,136],[2.2,130.4],[7.6,130.4],[10.2,137],[11.4,142],[18,142]],20),tricks:[[3.5,[4]],[5.7,[4,1]]],low:[4.05,5.75],pushes:[.3,11.5,14.1],busy:[[0,6.6],[9.2,11.2],[18,20]]},
 // Flat ground by the half-pipe.
 {who:11,T:20,off:6,x:track([[0,55.5],[1.2,56.4],[8.8,65],[10,65.8],[11.2,65],[18.8,56.4]],20),h:()=>0,lane:track([[0,110],[10,114]],20),tricks:[[3.9,[3,0]],[7.0,[1,2]],[14.8,[4,3]]],pushes:[.8,10.9,16.3],busy:[[0,1],[9,11],[19,20]]},
 // Two who are just passing: one comes towards us, one is in more of a hurry than the camera.
 {who:4,T:12,x:t=>[30-2*t],go:-2,h:()=>0,lane:()=>[156],tricks:[[6.6,[0,4]]],pushes:[.4,2.7,8.6],busy:[]},
 {who:10,T:10,x:t=>[8+80*5/120*t],go:80*5/120,h:()=>0,lane:()=>[134],tricks:[[7,[1,3,4]]],pushes:[.3,2.6],busy:[]}
];
const ANSWER=.35;
// First moment from t on when a rider has room for one more trick. taken: pops of the answers he already owes, in his seconds.
function freeAt(r,t,taken){for(let k=0;k<150;k++){const p=t+k*.1,c=mod(p+(r.off||0),r.T),near=q=>{const d=mod(c-q+r.T/2,r.T)-r.T/2;return d>-1.75&&d<1.45};if(!r.busy.some(([a,b])=>c+1.1>a&&c-ANSWER<b||c+1.1-r.T>a)&&!r.tricks.some(q=>near(q[0]))&&!taken.some(q=>p-q<1.75))return p}return null}
function riderState(r,t){
 t+=r.off||0;const c=mod(t,r.T),lap=floor(mod(t,JOURNEY)/r.T+1e-6);let s=rolling(t);
 for(const at of r.pushes)for(const u of [c-at,c-at+r.T])if(u>0&&u<1.95)s=blendState(s,lineState(PUSHES[0]+u,flatGround,0),window01(0,.25,1.7,1.95,u));
 if(r.low)s=blendState(s,lineState(2.38,flatGround,0),.7*window01(r.low[0],r.low[0]+.2,r.low[1]-.2,r.low[1],c));
 for(const [at,kinds] of r.tricks){const u=c-at;if(u>TRICK_FROM&&u<TRICK_TO)s=blendState(s,trickState(u,kinds[lap%kinds.length]),window01(TRICK_FROM,TRICK_FROM+.2,TRICK_TO-.25,TRICK_TO,u))}
 return s
}
// Place, height, slope under the board and the way he faces: 1 right, -1 left, in between while he turns.
function riderPlace(r,t){
 const c=mod(t+(r.off||0),r.T),e=.06,X=q=>r.x(q)[0],go=r.go??(X(mod(c+e,r.T))-X(mod(c-e,r.T)))/(2*e),x=r.go?r.x(t)[0]:X(c),face=max(-1,min(1,go/1.1));let h=r.h(c,x),rot=0;
 if(r.carve)rot=atan2(r.h(mod(c+e,r.T))-r.h(mod(c-e,r.T)),2*e*max(.35,abs(go)))*.8*(go<0?-1:1);
 else if(h>0&&c<5.9&&r.who===0){const a=slopeAt(x-.25),b=slopeAt(x+.25);h=(a+b)/2;rot=atan2(b-a,.5)}
 return {x,h,rot,face,go,lane:r.lane(c)[0]}
}
// Place on the screen of something in the park, at any depth: the copy closest to the middle.
function spot(w,X,s){const len=PARK_LEN*s;return w.W/2+mod(w.L.vx+(X-w.cam)*s-w.W/2+len/2,len)-len/2}
// One lap of the ramp: up one side, turn in the air, down, across, up the other side.
const LAP=5,HANG=1.05;
// full: in the air he turns all the way round, lands backwards and turns again on the other side.
function rampPose(t,high=1.05,full=0){
 const f=mod(t,LAP)/LAP*2,side=f<1?1:-1,u=(f%1)*LAP/2,{from,to,r}=RAMP,mid=(from+to)/2,half=(to-from)/2,curve=.42,flat=LAP/2-HANG-2*curve,out=full?1:-side;
 // u=0: he leaves the coping of this side.
 if(u<HANG){const k=u/HANG,h=high*4*k*(1-k),lean=.55*sin(PI*k),turn=smooth(.06,.94,k);return {x:mid+side*(half+r-.10+.10*cos(PI*(2*k-1))),y:r+h,rot:side*(PI/2-lean),face:full?cos(TAU*turn):side*cos(PI*turn),air:h,k}}
 if(u<HANG+curve){const g=(1-smooth(-.35,1.35,(u-HANG)/curve)*1.0),a=PI/2*sat((g-smoothEnd)/(1-2*smoothEnd));return {x:mid+side*(half+r*sin(a)),y:r-r*cos(a),rot:side*a,face:out,air:0,k:0}}
 if(u<HANG+curve+flat){const k=(u-HANG-curve)/flat;return {x:mid+side*half*(1-2*k),y:0,rot:0,face:out,air:0,k:0}}
 const a=PI/2*sat((smooth(-.35,1.35,(u-HANG-curve-flat)/curve)-smoothEnd)/(1-2*smoothEnd));return {x:mid-side*(half+r*sin(a)),y:r-r*cos(a),rot:-side*a,face:out,air:0,k:0}
}
const smoothEnd=smooth(-.35,1.35,0);
// Somebody sitting on a ledge, legs hanging. up from 0 to 1: arms in the air.
function sitter(look,t,up,far){
 const b=.008*sin(t*TAU/4),swing=.05*sin(t*TAU/3),lean=mix(.16,-.04,up),hip=[0,.02],w=up*.05*sin(t*TAU*1.6),T=(u,v)=>[hip[0]+sin(lean)*v+cos(lean)*u,hip[1]+cos(lean)*v-sin(lean)*u+b],neck=T(0,.50),shB=T(-.15,.425),shF=T(.115,.425);
 const knB=[.36,.06],knF=[.38,.10],ftB=[.36+swing,-.36,-.1],ftF=[.44-swing,-.34,.05],mixP=(p,q)=>lerp2(p,q,up),haB=mixP([.26,.13],[shB[0]-.16+w,shB[1]+.46]),haF=mixP([.36,.16],[shF[0]+.18-w,shF[1]+.45]);
 const g=lean*.5+.1;skater({hip,neck,lean,head:[neck[0]+.185*sin(g)+.012,neck[1]+.185*cos(g)],nod:.05*sin(t*TAU/5)+.10*up,bend:.3*(1-up),shB,shF,haB,haF,elB:joint(shB,haB,.27,.255,mix(-.6,.5,up)),elF:joint(shF,haF,.27,.255,mix(-.6,-.5,up)),ftB,ftF,hipB:[-.05,0],hipF:[.05,.01],knB,knF},look,far)
}
// Place along the shade layer and look of those who sit under the trees.
const SITTING=[[TREES[0]+1.05,6],[TREES[1]-.6,7],[TREES[1]+1.3,8]];
// Those on the wide steps: place, step, look.
const ON_STEPS=[[57.6,3,14],[58.7,2,15],[61.4,3,8]];

// Those who stand: [place, lane, look, side he faces, does he film]. up: both arms in the air.
const STANDING=[[37.4,120,9,-1,1],[21.2,108,12,1,0],[54.8,116,13,1,0]];
function stander(look,t,up,films){
 const b=.008*sin(t*TAU/4),lean=films?.10-.10*up:-.03,hip=[.01*sin(t*TAU/8),.90+b],T=(u,v)=>[hip[0]+sin(lean)*v+cos(lean)*u,hip[1]+cos(lean)*v-sin(lean)*u],neck=T(0,.50),shB=T(-.15,.425),shF=T(.115,.425),g=lean+.04,w=up*.05*sin(t*TAU*1.6);
 const haB=lerp2(films?[shB[0]+.44,shB[1]+.04+.02*sin(t*TAU/3)]:[shB[0]-.12,shB[1]-.44],[shB[0]-.16+w,shB[1]+.46],up),haF=lerp2(films?[shF[0]+.24,shF[1]-.12]:[shF[0]+.17,shF[1]-.42],[shF[0]+.18-w,shF[1]+.45],up),ftB=[-.17,0,0],ftF=[.15,0,0],hipB=[hip[0]-.055,.88+b],hipF=[hip[0]+.06,.88+b],q=[haB[0]+.10,haB[1]+.03];
 // The board stands on its tail in front of him.
 if(!films){const {x,y,s,D,dir}=FIG;stand(FIG.w,x+dir*.42*s,y-.42*s,s,D,dir);drawBoard({x:0,y:0,pitch:1.42,yaw:0,roll:-1.2,spin:0},LOOKS.board,1);stand(FIG.w,x,y,s,D,dir);FIG.haze=.05}
 skater({hip,neck,lean,head:[neck[0]+.185*sin(g)+.012,neck[1]+.185*cos(g)],nod:.05*sin(t*TAU/6),bend:.1,shB,shF,haB,haF,elB:joint(shB,haB,.27,.255,-.6),elF:joint(shF,haF,.27,.255,-.6),ftB,ftF,hipB,hipF,knB:joint(hipB,[-.17,.115],.40,.40,.8),knF:joint(hipF,[.15,.115],.40,.40,.8)},look,1);
 if(films)sharp([[q[0]-.03,q[1]-.07],[q[0]+.03,q[1]-.07],[q[0]+.03,q[1]+.09],[q[0]-.03,q[1]+.09]],[250,240,220],{shade:0,rim:0})
}

function pose(w,time,now){
 if(!w.strips)build(w);w.noise.set(w.still);
 const {L}=w,t=mod(now,JOURNEY),S=MAIN;w.clock=t;w.cam=SPEED*t;w.shadows=[];w.sparks=[];w.face=[];
 // LEAD
 const c=mod(t,LINE),place=(L.skater-L.vx)/S,start=w.cam-SPEED*c+place;w.lineAt=c;
 for(const n of w.boxCells||[])w.boxOn[n]=0;w.boxCells=[];for(const k of [-1,0,1]){drawBox(w,start+k*GAP+PAD.from,start+k*GAP+PAD.to);drawRail(w,start+k*GAP)}
 for(const g of w.gestures)if(!g.seen){g.seen=true;(w.calls=w.calls||[]).push({at:now,x:g.x,y:g.y})}
 w.calls=(w.calls||[]).filter(q=>now>=q.at&&now-q.at<24).slice(-8);const call=w.calls.at(-1),since=call?now-call.at:-1;
 let s=lineState(c);
 // After a click he pops a kickflip where the next push would be: between two obstacles there is room for one or the other.
 for(const q of w.calls){
  if(q.pop===undefined){const last=w.calls.find(p=>p!==q&&p.pop+TRICK_TO>now);q.pop=last?null:now+min(...PUSHES.map(p=>mod(p+.05-c,LINE)))-TRICK_FROM}
  if(q.pop===null)continue;const u=now-q.pop;if(u>TRICK_FROM&&u<TRICK_TO)s=blendState(s,trickState(u,0,s[9]),window01(TRICK_FROM,TRICK_FROM+.22,TRICK_TO-.3,TRICK_TO,u))
 }
 const y0=floorAt(S),bx=L.skater+s[9]*S,g=boxAt((c>LINE-1?c-LINE:c)*SPEED+s[9]),grind=c>RAIL[0]&&c<RAIL[1],lift=grind?0:max(0,s[10]-g-.09);w.lead={s,x:bx,y:y0-s[10]*S,ground:g,c};
 w.shadows.push([bx-26-lift*60,y0-g*S+4,S*(.60-.16*sat(lift)),S*.060,.62-.28*sat(lift),360]);
 stand(w,L.skater,y0,S,360);drawRider(s,LOOKS.lead,0,{air:sat(lift*1.6)*(c<.4||c>2.5&&c<2.85||c>NOLLIE&&c<NOLLIE+.3?-.6:1),blink:mod(t+.6,3.75)<.13,spin:grind?0:t*SPEED/WHEEL,wind:.6,rail:grind});
 // Dust and sparks: where the tail or the nose strikes, where he lands and where his foot pushes. Steel on steel throws them all along the rail.
 const burst=(at,x,y,n,hot)=>{const age=c-at;if(age>=0&&age<.55)w.sparks.push([L.skater+(x-SPEED*age*.8)*S,y0-y*S,age/.55,n,hot,at])};
 for(const q of [[0,-.42,0,9,0],[.80,.25,PAD.h,7,1],[2.55,.40,PAD.h,9,1],[3.36,0,0,12,0],[NOLLIE,.44,0,9,0],[RAIL[0],.26,BAR.h,9,1],[RAIL[1],.26,BAR.h,7,1],[RAIL[1]+.64,0,0,12,0]])burst(...q);
 if(s[10]<.2)for(const p of PUSHES)burst(p+STROKE[0]+.02,AHEAD,0,6,0);
 // A light spray of sparks from the axle: born on the steel, thrown back, up and down again.
 w.grit=[];for(let k=max(0,Math.ceil((c-GRIT-RAIL[0])*GRITS));k<=floor((min(c,RAIL[1])-RAIL[0])*GRITS);k++){
  const b=RAIL[0]+k/GRITS,age=c-b,q=hash(k,3);if(age<0||hash(k,1)>.45+.5*abs(sin(b*5.3)))continue;const vx=1.1+2.3*q,vy=.1+1.3*hash(k,2);w.grit.push([L.skater+(DRIFT(b)[0]+.16-vx*age)*S,y0-(BAR.h+.02+vy*age-4.6*age*age)*S,age/GRIT/(.6+.4*q),k,-vx,vy-9.2*age])
 }
 w.glow=grind?[L.skater+(s[9]+.17)*S,y0-(BAR.h+.012)*S]:null;
 // FRIENDS, each at his own spot.
 w.friends=[];w.ramp=null;
 RIDERS.forEach((r,i)=>{
  const p=riderPlace(r,t),x=spot(w,p.x,p.lane),seen=x>-160&&x<w.W+160;
  // For each click he decides once when he answers and with what: as soon as there is room in what he is doing.
  const answers=[];for(const q of w.calls){const pops=q.pops||(q.pops=[]);if(pops[i]===undefined){const t1=t+q.at-now,at=freeAt(r,t1+.45+(seen?abs(x-q.x)/w.W*.8:0),answers.map(a=>t+a.at-now));pops[i]=at===null?null:{at:at+now-t,kind:floor(hash(i+3,floor(q.at*7))*4)}}if(pops[i])answers.push(pops[i])}
  if(!seen){w.friends.push([x,0,r.who,0,null,0]);return}
  let st=riderState(r,t);
  if(r.carve)st=blendState(st,lineState(12.9,flatGround,0),.25+.55*sat(1-p.h/.5)+.35*sat((p.h-.6)*2));
  for(const a of answers){const u=now-a.at;if(u>-ANSWER&&u<TRICK_TO)st=blendState(st,trickState(u,a.kind),window01(-ANSWER,-.12,TRICK_TO-.25,TRICK_TO,u))}
  const lane=p.lane,y=floorAt(lane)-p.h*lane,look=LOOKS.crew[r.who],f=p.face,air=sat(st[10]-.1);
  w.shadows.push([x-8-st[10]*20,(r.who===0&&p.h>.2&&p.h<1?floorAt(lane):y)+3,lane*.46*max(.5,abs(f)),lane*.055,.55-.25*air,lane,r.carve||p.rot?p.rot:0]);
  // While he turns round, the drawing narrows and opens on the other side.
  stand(w,x,y,lane,lane,1,p.rot);FIG.dir=(f<0?-1:1)*max(.30,abs(f));FIG.haze=.05;drawRider(st,look,1,{spin:t*abs(p.go)/WHEEL});w.friends.push([x,y,r.who,st[10],st,p.h,p.face])
 });
 // The one in the half-pipe. After a click the next airs go higher.
 {const hang=now-mod(t,LAP/2),p=rampPose(t,w.calls.some(q=>hang>=q.at&&hang<q.at+5)?1.55:1.25,floor(t/LAP+1e-6)%3!==2),s1=w.strips.park.s,x=pin(w,'park',p.x);w.rampX=x;w.ramp=p;if(x>-200&&x<w.W+200){
  const y=floorAt(102)-p.y*s1-3,tuck=p.air?1:sat(p.y/1.4),st=blendState(rolling(t),lineState(13.05,flatGround,0),.35+.6*tuck);stand(w,x,y,102,102.6,1,p.rot);
  // In the air he turns round his own axis, so the drawing narrows and opens on the other side.
  FIG.dir=(p.face<0?-1:1)*max(.30,abs(p.face));if(p.air){st[7]=.10;st[8]=-.42;st[5]=-.46;st[6]=.10}FIG.haze=.04;drawRider(st,LOOKS.crew[5],1,{spin:t*4});w.shadows.push([x-6,floorAt(102)+2,44,5,.4,102])}}
 // Those who watch: arms up when he makes something hard next to them, or when you click.
 const cheer=x=>max(max(window01(.75,1.0,2.0,2.5,c),window01(RAIL[0]+.6,RAIL[0]+.9,RAIL[1]+.7,RAIL[1]+1.3,c))*(abs(x-L.skater)<w.W*.48?1:0),...w.calls.map(q=>window01(.10,.35,2.6,3.1,now-q.at-abs(x-q.x)/w.W*.6)));w.crowd=[];
 SITTING.forEach(([X,who],i)=>{
  const x=pin(w,'shade',X);if(x<-160||x>w.W+160)return;const joy=cheer(x);w.crowd.push(joy);
  stand(w,x,floorAt(170)-142,158,170.6,i===2?-1:1);sitter(LOOKS.crew[who],t+i*1.7,joy,1);
  // The board leans on the ledge.
  stand(w,x-(i===2?-110:110),floorAt(170)-66,165,170.7);drawBoard({x:0,y:0,pitch:1.32,yaw:0,roll:-1.35,spin:0},LOOKS.board,1)
 });
 for(const [X,n,who] of ON_STEPS){const x=pin(w,'park',X);if(x<-160||x>w.W+160)continue;const joy=cheer(x);w.crowd.push(joy);stand(w,x,floorAt(102)-2-n*STEPS.h/3*102,102,102.4,X>60?-1:1);FIG.haze=.05;sitter(LOOKS.crew[who],t+X,joy,1)}
 for(const [X,lane,who,side,films] of STANDING){const x=spot(w,X,lane);if(x<-160||x>w.W+160)continue;const joy=max(films?window01(15.3,15.6,16.8,17.4,mod(t,20)):cheer(x),...w.calls.map(q=>window01(.10,.35,2.2,2.7,now-q.at-abs(x-q.x)/w.W*.6)));w.crowd.push(joy);w.shadows.push([x-6,floorAt(lane)+2,lane*.34,lane*.05,.5,lane]);stand(w,x,floorAt(lane),lane,lane,side);FIG.haze=.05;stander(LOOKS.crew[who],t,joy,films)}
 // A click shows at once where you touched.
 w.mark=call&&since<.8?[call.x,call.y,since]:null
}

function ambient(w){
 const {raw,shade,noise,grain,top,sky,strips:S,cols:C,rows:R,depth,width:N,boxOn,box,cw,ch,floor:ground,floorTop}=w;
 const list=['close','shade','court','park','fence','trees','city','clouds'].map(n=>{const s=S[n];return {...s,off:mod(shiftOf(w,s.s),s.cols),id:n}});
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
 // Sparks: first the dark around them, then the streaks, so that they shine on the pale steel and on the warm ground.
 // A streak is a full white head, two letters wide while it is young, with a yellow and then orange tail.
 const live=w.grit.filter(q=>q[2]<1),streak=(q,f)=>{const [x,y,u,,vx,vy]=q,l=Math.hypot(vx,vy)+.01,dx=-vx/l*cw,dy=vy/l*cw,n=u<.45?7:u<.75?5:3;for(let i=n;i>=0;i--)f(x+dx*i,y+dy*i,i,n,u,vx,vy)};
 for(const q of live)streak(q,(x,y,i)=>{if(i<4){put(x,y-ch,32,0,0,0,true);put(x,y+ch,32,0,0,0,true)}});
 for(const q of live)streak(q,(x,y,i,n,u,vx,vy)=>{const b=1-u*u*.30,f=i/n,g=i<n*.6?64:35;put(x,y,g,255*b,mix(255,168,f*f)*b,mix(236,20,Math.sqrt(f))*b,true);if(i<4&&u<.85)put(x,y+ch*(vy>0?1:-1)*.99,64,255*b,240*b,170*b,true)});
 // The hot point where the truck bites the steel: it flickers.
 if(live.length&&w.glow){const beat=floor(t*24)*37;for(let j=-3;j<=2;j++)for(let i=-6;i<=3;i++){const far=Math.hypot(i/(i<0?4.6:2.8),j/2.3)+.5*(noise[(beat+i*11+j*53)&1023]-.5);if(far<.95)put(w.glow[0]+i*cw,w.glow[1]+j*ch,far<.35?64:far<.6?35:far<.8?42:43,255,far<.35?255:far<.6?236:176,far<.35?236:far<.6?130:40,true)}}
 if(w.mark){const [x,y,e]=w.mark,b=1-e/.8,n=1+floor(e*6);for(const [X,Y,g] of [[0,0,42],[-n,0,45],[n,0,45],[0,-n,124],[0,n,124]])put(x+X*cw,y+Y*ch,g,255*b,232*b,170*b,true)}
}
const models=()=>({}),routes=()=>({});
const THEME={
 layout,models,routes,pose,ambient,particles,meshes:{},frontZ:2600,
 light:{shafts:0,caustics:0,horizon:0,sway:0,shimmer:0,glitter:0},
 dust:{density:0}
};
