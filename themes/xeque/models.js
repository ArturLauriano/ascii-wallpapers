// Chess pieces stand from Y=-1 (board) to Y=1 (top) and face +X. Joint 10 is whatever turns
// with the head. The horse, its rider and the dragon have their own joints, noted beside them.
const GOLD=[255,190,70],BLUE=[62,98,255],LAVA=[470,104,16];
// Straight-edged turning around the vertical axis: [height, radius] pairs.
function lathe(m,prof,col,n=30,k=26,joint=0,cx=0,cz=0,flat=1){
 return m.patch(n,k,(u,v)=>{
  const t=u*(prof.length-1),i=min(prof.length-2,floor(t)),f=t-i,r=mix(prof[i][1],prof[i+1][1],f),a=v*TAU;
  return [cx+r*cos(a),mix(prof[i][0],prof[i+1][0],f),cz+r*sin(a)*flat]
 },col,joint)
}
const SIDES={
 white:{
  body:p=>abs(sin(p[0]*4.2+p[1]*5.6+2*sin(p[2]*4+p[1]*3)))<.07?[196,164,120]:[250,230,196],
  soft:[168,138,112],trim:GOLD,gem:BLUE,face:[255,236,208]
 },
 black:{
  body:p=>abs(sin(p[0]*4.6+p[1]*4.9+1.8*sin(p[2]*5+p[1]*2.4)))<.10?LAVA:[122,102,140],
  soft:[58,44,72],trim:[176,74,58],gem:LAVA,face:[214,190,164]
 }
};

// A carved face, looking along +X. r is the head radius. Its parts move on their own:
// 10 head, 11 and 12 brows, 13 irises, 14 mouth, 15 jaw, 16 eyelids, 17 ears and plumes.
function face(m,[x,y,z],r,o){
 const P=(a,b,c)=>[x+a*r,y+b*r,z+c*r],B=(a,b,c,ra,rb,rc,col,j=10,n=9,k=11)=>m.ball(P(a,b,c),[ra*r,rb*r,rc*r],col,n,k,j),T=(pts,col,j=10,n=8,k=7)=>m.tube(pts.map(([a,b,c,q])=>[...P(a,b,c),q*r]),col,n,k,j);
 const {skin,shade,ink,white,iris,lip,dead}=o;
 B(0,.12,0,1,1.06,.86,skin,10,16,20);
 B(.30,-.52,0,.62,.52,.56,skin,dead?15:10,11,14);
 for(const s of [1,-1]){
  B(.60,-.20,.42*s,.30,.22,.24,o.cheek||skin,10,8,9);
  B(.78,.14,.40*s,.25,.27,.30,ink,10,9,11);
  if(!dead)B(.90,.13,.40*s,.165,.18,.235,white,10,8,10);
  B(dead?.96:1.03,.12,.38*s,dead?.12:.075,dead?.14:.15,dead?.16:.12,iris,13,7,8);
  // Heavy upper lid and a bag under the eye.
  T([[.92,.32,.12*s,.10],[1.0,.34,.40*s,.175],[.80,.31,.70*s,.11]],o.lid||shade,16,10,10);
  T([[.92,-.05,.20*s,.03],[.95,-.09,.40*s,.045],[.80,-.03,.60*s,.03]],shade,10,7,6);
  // Brows drop towards the nose.
  T([[1.04,.34,.08*s,.12],[1.08,.52,.40*s,.14],[.80,.58,.76*s,.06]],o.brow,s>0?11:12,9,8);
  if(!o.noEars)T([[-.02,.22,.84*s,.13],[-.10,.02,.93*s,.15],[-.02,-.22,.84*s,.08]],skin,17,7,8);
  // Fold from the nose to the corner of the mouth.
  T([[1.0,-.22,.17*s,.03],[.93,-.38,.36*s,.045],[.80,-.56,.42*s,.03]],shade,10,7,6)
 }
 if(dead){
  T([[1.0,.0,0,.12],[1.02,-.16,0,.13],[.95,-.22,0,.03]],ink,10,6,8);
  // Two rows of teeth; the lower one belongs to the jaw.
  const teeth=(top,h,j)=>m.patch(5,22,(u,v)=>{const a=(v-.5)*1.9;return P(.30+.66*cos(a)*(j===15?.94:1),top-h*u,.60*sin(a))},(p,u,v)=>mod(v*8,1)<.24?ink:[255,240,206],j);
  teeth(-.30,.22,10);teeth(-.58,.18,15);
  T([[.80,-.52,-.42,.06],[.93,-.53,0,.075],[.80,-.52,.42,.06]],ink,10,9,7)
 }else{
  T([[.92,.34,0,.085],[1.14,.06,0,.12],[1.24,-.14,0,.15],[1.08,-.24,0,.10]],skin,10,10,10);
  for(const s of [1,-1])B(1.06,-.20,.14*s,.10,.07,.08,shade,10,6,7);
  T([[.80,-.55,-.44,.05],[.98,-.49,-.16,.075],[1.0,-.49,.12,.075],[.84,-.42,.48,.06]],ink,14,12,7);
  T([[.86,-.67,-.24,.06],[.97,-.65,0,.08],[.86,-.63,.26,.06]],lip,14,9,7)
 }
}
const IVORY={skin:[290,262,224],shade:[176,128,96],ink:[34,20,32],white:[330,330,320],iris:[20,44,190],lip:[214,130,106],brow:[132,84,56],lid:[226,178,140]};
const BONE={dead:true,skin:[262,236,200],shade:[134,96,96],ink:[18,8,16],iris:[980,430,50],brow:[176,138,124],noEars:true};
const IMP={skin:[172,138,182],shade:[62,44,74],ink:[14,6,14],white:[90,24,20],iris:[980,430,50],lip:[96,50,64],brow:[84,50,78],lid:[122,92,134],cheek:[196,154,200]};
// Bodies never move, so they are kept apart from the heads and drawn once.
function split(m){
 const body=new Shape('body'),head=new Shape('head');
 for(const part of [body,head]){
  const want=part===head,map=new Map(),V=[],F=[];
  for(let f=0;f<m.tri.length;f+=3){
   if((m.v[m.tri[f]*10+9]>=10)!==want)continue;
   for(let e=0;e<3;e++){const i=m.tri[f+e];if(!map.has(i)){map.set(i,V.length/10);for(let q=0;q<10;q++)V.push(m.v[i*10+q])}F.push(map.get(i))}
  }
  part.verts=V;part.faces=F;part.done()
 }
 return {body,head}
}
function pedestal(m,S,r){
 lathe(m,[[-1,r],[-.92,r],[-.90,r*.93],[-.80,r*.95],[-.77,r*.80],[-.69,r*.82],[-.66,r*.66],[-.60,r*.66]],(p)=>p[1]>-.93&&p[1]<-.885||p[1]>-.79&&p[1]<-.755||p[1]>-.67?S.trim:S.body(p),28,40)
}
const round1=v=>v>.5?1:0;
function robed(kind,side){
 const m=new Shape('piece'),S=SIDES[side],black=side==='black',king=kind==='king',w=king?1:.84;
 pedestal(m,S,king?.40:.36);
 lathe(m,[[-.62,.27*w],[-.40,.285*w],[-.10,.235*w],[.10,.25*w],[.22,.225*w],[.30,.11*w],[.36,.08]],(p,u,v)=>{
  const a=abs(v-round1(v)),hem=p[1]<-.52;
  if(hem)return mod(v*24,1)<.4?S.trim:S.soft;
  if(a<.06)return black?[52,34,56]:[120,96,92];
  if(a<.10)return S.trim;
  // Embroidered diamonds between deep vertical folds.
  if(p[1]<-.34&&abs(mod(v*16,1)-.5)+abs(p[1]+.43)*7<.42)return S.trim;
  if(abs(p[1]+.02)<.022)return S.trim;
  return sin(v*TAU*11)<-.30?S.soft:S.body(p)
 },40,88);
 // Ermine mantle and folded arms.
 lathe(m,[[.04,.315*w],[.17,.30*w],[.27,.19*w],[.33,.10]],(p,u,v)=>u<.12||u>.88?S.trim:mod(v*13+floor(u*4)*.5,1)<.13&&mod(u*4,1)<.45?(black?LAVA:[70,56,70]):black?[96,74,106]:[255,244,222],20,64);
 for(const s of [1,-1])m.tube([[.02,.18,s*.25*w,.09],[.13,-.02,s*.26*w,.085],[.28,-.05,s*.07,.058]],(p,u)=>u>.82?S.trim:black?[92,72,104]:[246,226,192],14,12);
 m.ball([.31,-.06,0],[.06,.07,.08],S.face,8,9);
 m.ball([.275,-.24,0],[.03,.05,.04],S.gem,7,8);
 const r=king?.200:.178,c=[.05,king?.535:.52,0],F=black?BONE:IVORY;
 face(m,c,r,{...F,noEars:black||!king});
 const at=(a,b,q)=>[c[0]+a*r,c[1]+b*r,q*r];
 if(king&&!black){
  // Curled beard, moustache and hair.
  for(let i=0;i<9;i++){const q=(i-4)/4,l=1-.45*q*q;m.tube([[...at(.86-.34*q*q,-.70,.52*q),.13*r],[...at(.92-.34*q*q,-1.02,.50*q),.15*r],[...at(.80-.3*q*q,-1.02-.62*l,.34*q),.03*r]],i%2?[204,162,110]:[158,116,76],9,8,15)}
  for(const s of [1,-1])m.tube([[...at(1.08,-.32,.05*s),.09*r],[...at(1.0,-.42,.34*s),.10*r],[...at(.80,-.62,.56*s),.03*r]],[204,162,110],8,8,14);
  for(let i=0;i<7;i++){const a=1.75+i*.46;for(const s of [1])m.tube([[...at(.95*cos(a),.50,.92*sin(a)),.17*r],[...at(1.08*cos(a),-.25,1.06*sin(a)),.19*r],[...at(1.0*cos(a),-1.0,1.05*sin(a)),.05*r]],i%2?[204,162,110]:[166,122,80],9,8,10)}
 }
 if(king){
  const y0=c[1]+.74*r;
  lathe(m,[[y0,r*.98],[y0+.02,r*1.06],[y0+.07,r*1.08],[y0+.085,r*1.0]],(p,u,v)=>mod(v*10,1)<.32&&u>.2&&u<.85?S.gem:S.trim,9,60,10,c[0]);
  for(let i=0;i<10;i++){const a=i/10*TAU,h=black?(i%2?.15:.27):(i%2?.08:.13),q=r*1.03;m.tube([[c[0]+q*cos(a),y0+.07,q*sin(a),.03],[c[0]+q*1.12*cos(a),y0+.07+h*.55,q*1.12*sin(a),.022],[c[0]+q*1.06*cos(a),y0+.07+h,q*1.06*sin(a),black?.005:.018]],black?[214,90,58]:GOLD,7,7,10);if(!black)m.ball([c[0]+q*1.06*cos(a),y0+.085+h,q*1.06*sin(a)],[.022,.022,.022],i%2?S.gem:[255,240,210],5,6,10)}
  if(!black){
   m.ball([c[0],y0+.09,0],[r*.86,.12,r*.86],p=>sin(atan2(p[2],p[0]-c[0])*10)>.3?[40,66,196]:BLUE,10,20,10);
   m.tube([[c[0],y0+.19,0,.022],[c[0],y0+.28,0,.022],[c[0],y0+.36,0,.022]],GOLD,6,7,10);m.tube([[c[0],y0+.29,-.065,.022],[c[0],y0+.29,0,.022],[c[0],y0+.29,.065,.022]],GOLD,6,7,10)
  }else for(const s of [1,-1])m.fin([[-.06,.32,s*.18],[-.14,.34,s*.38],[-.16,.44,s*.56]],[[-.10,-.50,s*.26],[-.18,-.38,s*.46],[-.20,-.16,s*.60]],(p,u,v)=>mod(u*4,1)<.14||v>.93?S.trim:[96,48,66],0,18,14,.03)
 }else{
  // Mitre: a tall blade split by a coloured band, over a tight hood.
  m.ball([c[0]-.055,c[1]+.02,0],[r*.98,r*1.22,r*1.04],black?[88,68,98]:[240,220,186],12,18,10);
  const y0=c[1]+.55*r;
  m.ball([c[0]-.005,y0+.15,0],[r*.82,.25,r*.98],(p,u,v)=>abs(p[2])<.022||p[1]<y0+.05?S.trim:abs(p[2])<.036?S.soft:black?[108,86,118]:[255,240,212],20,26,10);
  m.ball([c[0]+r*.76,y0+.15,0],[.022,.045,.032],S.gem,7,8,10);
  if(!black)for(const s of [1,-1])m.tube([[c[0]-r*.6,y0,.6*r*s,.03],[c[0]-r*.9,.30,.9*r*s,.03],[c[0]-r*.8,.12,1.0*r*s,.02]],GOLD,8,7,17)
 }
 return m.done()
}
function pawn(side){
 const m=new Shape('piece'),S=SIDES[side],black=side==='black';
 pedestal(m,S,.52);
 lathe(m,[[-.62,.36],[-.30,.27],[.02,.215],[.14,.25],[.175,.34],[.23,.34],[.26,.22],[.32,.18]],p=>p[1]>.15&&p[1]<.24||p[1]<-.57?S.trim:S.body(p),30,34);
 const r=.36,c=[0,.60,0];
 face(m,c,r,{...(black?IMP:IVORY),noEars:!black});
 if(black){
  for(const [a,b] of [[0,1.57],[1.05,.85],[2.1,.75],[3.14,.75],[4.2,.75],[5.24,.85],[2.6,.1],[3.7,.1]]){
   const d=[cos(a)*cos(b),sin(b),sin(a)*cos(b)],at=(k,q)=>[d[0]*k,.64+d[1]*k,d[2]*k,q];
   m.tube([at(.30,.075),at(.41,.05),at(.54,.008)],[206,104,78],5,7,10)
  }
  for(const s of [1,-1])for(const q of [.10,.24])m.tube([[.355-q*.12,.445,s*q,.024],[.36-q*.12,.40,s*q,.016],[.35-q*.12,.365,s*q,.003]],[255,238,204],4,6,14)
 }else{
  // Plain footman's cap with a gilded brim.
  m.ball([c[0]-.03,c[1]+.13,0],[r*1.03,r*.92,r*.98],(p)=>p[1]<c[1]+.17?null_gold(p):[255,240,214],14,22,10);
  lathe(m,[[c[1]+.15,r*1.02],[c[1]+.17,r*1.10],[c[1]+.21,r*1.08],[c[1]+.225,r*.94]],GOLD,6,34,10,-.015)
 }
 const wide=.25;
 m.patch(20,18,(u,v)=>{
  const s=2*v-1,half=wide*(u<.45?1:sqrt(max(0,1-((u-.45)/.55)**2)));
  return [.31+.10*(1-s*s)+.10*u,.02-.56*u,s*half]
 },(p,u,v)=>{
  const s=abs(2*v-1);if(s>.80||u<.08||u>.88)return S.trim;
  if(s<.14||abs(u-.34)<.065)return black?LAVA:[255,244,220];
  return black?[62,30,44]:BLUE
 });
 return m.done()
}
const null_gold=()=>[232,206,170];
// The upper storey of the tower is its head: slanted windows, a stone brow and a gate for a mouth.
function rook(side){
 const m=new Shape('piece'),S=SIDES[side],black=side==='black',brick=(p,v)=>mod(p[1]*11+.2,1)<.12||mod(v*18+floor(p[1]*11+.2)*.5,1)<.06?S.soft:S.body(p);
 pedestal(m,S,.54);
 lathe(m,[[-.62,.43],[-.45,.385],[-.10,.355],[-.06,.40],[.0,.40],[.02,.36]],(p,u,v)=>p[1]<-.56||p[1]>-.09&&p[1]<.0?S.trim:brick(p,v),30,60);
 lathe(m,[[.0,.365],[.44,.355],[.50,.39],[.56,.47],[.66,.48],[.68,.40]],(p,u,v)=>{
  if(p[1]>.45&&p[1]<.52)return S.trim;
  const a=v>.5?v-1:v,q=abs(a)*TAU,y=p[1],slant=.33+.10*(q-.42);
  if(q>.14&&q<.74&&y<slant+.02&&y>.18+.04*abs(q-.42))return black?LAVA:[52,44,96];
  if(q>.09&&q<.80&&y<slant+.05&&y>.15)return S.trim;
  if(q<.46&&y<.13&&y>-.0)return mod(q*7+.25,1)<.42?S.trim:black?[60,14,16]:[44,32,48];
  return brick(p,v)
 },40,84,10);
 for(const s of [1,-1]){
  m.ball([.355,.265,.165*s],[.035,.045,.050],black?[980,430,50]:[255,232,150],6,7,13);
  m.tube([[.395,.335,.04*s,.042],[.375,.40,.17*s,.048],[.28,.43,.30*s,.025]],S.trim,8,7,s>0?11:12)
 }
 m.tube([[.36,.155,-.17,.026],[.395,.165,0,.03],[.36,.185,.17,.026]],S.trim,9,7,14);
 for(let i=0;i<8;i++){
  const a=(i+.5)/8*TAU,x=.40*cos(a),z=.40*sin(a);
  if(black)m.tube([[x,.62,z,.095],[x,.78,z,.075],[x*1.04,1.02,z*1.04,.01]],p=>p[1]>.84?S.trim:S.body(p),8,9,10);
  else m.tube([[x,.62,z,.105],[x,.80,z,.105],[x,.90,z,.105],[x,.905,z,.01]],p=>p[1]>.84?S.trim:S.body(p),10,9,10)
 }
 return m.done()
}
function steed(side){
 const m=new Shape('piece'),S=SIDES[side],black=side==='black',mane=black?[190,64,44]:[255,206,110],dark=black?[30,14,26]:[70,44,50],line=black?[64,44,74]:[176,138,108];
 pedestal(m,S,.50);
 lathe(m,[[-.62,.36],[-.52,.38],[-.44,.30]],p=>S.trim,6,34);
 m.tube([[-.02,-.52,0,.33],[-.16,-.16,0,.29],[-.16,.24,0,.215],[-.03,.56,0,.18],[.10,.70,0,.17]],(p,u,v)=>u>.16&&u<.24?S.trim:S.body(p),26,24,10);
 m.tube([[-.02,.70,0,.14],[.14,.71,0,.215],[.38,.56,0,.170],[.62,.36,0,.120],[.74,.26,0,.120],[.79,.20,0,.03]],(p,u,v)=>u>.40&&u<.45||u>.72&&u<.77?S.trim:S.body(p),24,20,10);
 // Lower jaw, bared teeth, cheek bone.
 m.tube([[.20,.50,0,.12],[.42,.35,0,.095],[.64,.18,0,.07],[.72,.13,0,.02]],p=>S.body(p),12,10,15);
 for(const s of [1,-1]){
  m.tube([[.46,.38,s*.10,.018],[.62,.25,s*.095,.02],[.74,.17,s*.05,.016]],dark,8,6,10);
  for(let i=0;i<4;i++)m.ball([.60+i*.038,.255-i*.03,s*(.088-i*.008)],[.014,.03,.014],[255,244,216],4,5,10);
  m.ball([.24,.58,s*.13],[.13,.10,.05],line,8,10,10);m.ball([.235,.585,s*.142],[.12,.09,.05],S.body,8,10,10);
  m.tube([[.02,.82,s*.10,.075],[-.0,.95,s*.13,.055],[.03,1.04,s*.12,.008]],black?S.trim:S.face,7,8,17);
  m.ball([.25,.68,s*.155],[.105,.080,.045],dark,7,9,10);
  m.ball([.265,.68,s*.182],[.070,.056,.035],black?[980,430,50]:[250,250,255],7,8,10);
  if(!black)m.ball([.285,.676,s*.208],[.036,.046,.02],[34,40,120],6,7,13);
  m.tube([[.16,.735,s*.17,.022],[.25,.735,s*.185,.034],[.35,.665,s*.165,.02]],line,8,7,16);
  m.tube([[.10,.83,s*.14,.035],[.25,.80,s*.20,.05],[.40,.67,s*.18,.028]],black?S.trim:[206,164,120],8,7,s>0?11:12);
  m.ball([.72,.31,s*.085],[.04,.035,.035],dark,6,8,10);
  if(black)m.tube([[.04,.80,s*.12,.05],[-.14,.94,s*.20,.035],[-.34,.92,s*.24,.008]],[226,190,150],8,8,10)
 }
 for(let i=0;i<11;i++){
  const u=i/10,x=mix(.04,-.40,sin(u*1.5)),y=mix(.88,-.26,u);
  if(black)m.tube([[x+.10,y-.02,0,.075],[x-.06,y+.05,0,.05],[x-.22,y+.12,0,.008]],mane,6,8,10);
  else for(const s of [1,-1])m.tube([[x+.10,y+.02,s*.03,.065],[x-.03,y-.05,s*.14,.065],[x+.03,y-.25,s*.21,.015]],i%2?mane:[255,238,206],9,8,10)
 }
 return m.done()
}
// Horse and rider. 60 tail, 61 neck and head, 62 raised foreleg, 80 sword arm, 81 torso,
// 82 head (its face reuses 11 to 16), 83 cloak, 84 reins hand. The sword arm hangs from SHOULDER.
const SEAT=[-.04,.40],SHOULDER=[.24,1.00],WITHERS=[.52,.18],KNEE=[.48,-.02];
function champion(){
 const m=new Shape('champion'),coat=[232,222,208],shade=[176,160,158],hair=[255,246,226],steel=[176,190,216],dark=[92,102,132],skin=[255,198,150],beard=[128,72,50];
 const plate=(p,u)=>mod(u*5,1)<.16?GOLD:mod(u*5,1)<.30?dark:steel;
 m.loft([[-1.0,.12,.05,.05],[-.92,.12,.28,.21],[-.64,.12,.385,.31],[-.2,.03,.37,.31],[.2,.02,.375,.30],[.5,.08,.39,.27],[.72,.14,.27,.18],[.82,.16,.03,.03]],([x,y,z],u,v)=>{
  if(x>.40&&x<.47||x>-.92&&x<-.86)return GOLD;
  if(x>-.24&&x<.24)return abs(x)>.19?GOLD:[44,66,190];
  return y<-.18?shade:coat
 },44,30);
 // Tired neck, held low.
 m.tube([[.48,.16,0,.29],[.80,.40,0,.225],[1.05,.47,0,.175],[1.20,.42,0,.13]],coat,18,16,61);
 m.tube([[1.06,.56,0,.10],[1.20,.46,0,.205],[1.36,.22,0,.165],[1.50,-.04,0,.12],[1.55,-.16,0,.125],[1.57,-.25,0,.03]],(p,u)=>u>.90?[150,120,128]:u>.40&&u<.47||u>.66&&u<.73?[96,56,48]:[255,246,234],24,14,61);
 for(const s of [1,-1]){
  m.tube([[1.10,.58,s*.09,.05],[1.12,.70,s*.12,.035],[1.17,.76,s*.12,.006]],coat,6,7,61);
  m.ball([1.29,.36,s*.165],[.055,.06,.04],[14,8,18],6,8,61);
  m.ball([1.55,-.13,s*.09],[.025,.03,.025],[40,20,30],5,6,61)
 }
 for(let i=0;i<9;i++){
  const u=i/8,x=mix(1.12,.44,u),y=mix(.62,.46,u)+.06*sin(PI*u);
  m.tube([[x,y,.02,.075],[x-.03,y-.10,.18,.075],[x+.03*(i%3-1),y-.34-.06*(i%2),.27,.018]],i%2?hair:[236,214,180],9,7,61)
 }
 m.tube([[1.16,.60,.05,.06],[1.26,.52,.09,.05],[1.33,.34,.12,.012]],hair,7,7,61);
 // Legs with feathered hooves. The near foreleg is lifted.
 const leg=(x,z,back)=>{m.tube([[x,-.08,z,back?.24:.18],[x+(back?.05:.02),-.42,z,back?.145:.115],[x-(back?.05:0),-.72,z,.085],[x-(back?.02:0),-.94,z,.085],[x+.03,-1.06,z,.12],[x+.05,-1.15,z,.12]],(p,u)=>u>.93?[92,78,84]:u>.72?hair:coat,20,11,90)};
 leg(.46,-.15);leg(-.66,.17,true);leg(-.58,-.17,true);
 m.tube([[.50,-.08,.16,.19],[.76,-.30,.17,.125],[.90,-.44,.17,.10],[.84,-.70,.17,.08],[.86,-.84,.17,.115],[.92,-.92,.17,.10]],(p,u)=>u>.92?[92,78,84]:u>.70?hair:coat,20,11,62);
 m.tube([[-.94,.28,0,.08],[-1.14,.12,0,.13],[-1.20,-.36,0,.15],[-1.10,-.80,0,.09],[-1.04,-1.0,0,.02]],(p,u,v)=>sin(v*TAU*4)>.2?hair:[214,190,160],18,12,60);
 // Torn caparison over the hindquarters.
 for(const s of [1,-1])m.patch(28,10,(u,v)=>{
  const x=mix(-.93,.10,u),tear=.10*sin(u*23)+.07*sin(u*51+1);return [x,mix(.18,-.52+tear,v),s*(.335+.05*sin(v*2.4)+.02*sin(u*30))]
 },(p,u,v)=>v>.90?[180,150,110]:v>.74&&v<.82?GOLD:v>.60&&v<=.74?[44,66,190]:sin(u*30)>.72?shade:[240,226,200],63);
 // Rider: slumped torso, lifted face.
 m.tube([[-.08,.36,0,.22],[.02,.62,0,.225],[.15,.86,0,.25],[.27,1.02,0,.19],[.37,1.16,0,.13]],plate,24,18,81);
 lathe(m,[[1.04,.17],[1.10,.13],[1.15,.12]],GOLD,4,18,81,.33,0);
 const F={skin:[255,204,160],shade:[176,112,84],ink:[40,22,26],white:[255,252,244],iris:[52,92,170],lip:[196,112,92],brow:[92,52,40],lid:[222,164,126]},hairs=[[150,88,58],[112,62,46]];
 face(m,[.46,1.35,0],.205,F);
 // Beard and dishevelled hair.
 m.ball([.52,1.185,0],[.125,.085,.125],beard,10,14,82);
 for(let i=0;i<7;i++){const q=(i-3)/3;m.tube([[.62-.06*q*q,1.205,.12*q,.032],[.61-.05*q*q,1.12,.11*q,.034],[.57,1.03-.02*(i%2),.06*q,.008]],i%2?beard:[164,98,66],7,6,82)}
 m.ball([.40,1.49,0],[.20,.125,.19],hairs[0],11,16,82);
 for(let i=0;i<9;i++){const a=1.75+i*.35,c0=cos(a),z0=sin(a),l=.10+.05*((i*7)%3);m.tube([[.43+.14*c0,1.50,.16*z0,.05],[.41+.22*c0,1.42,.215*z0,.048],[.38+(.22+l*.4)*c0,1.29-l,.22*z0,.008]],hairs[i%2],7,6,82)}
 for(let i=0;i<5;i++)m.tube([[.42+.02*i,1.58,.05*(i-2),.045],[.52+.02*i,1.59,.07*(i-2),.035],[.665,1.475-.02*(i%2),.075*(i-2),.012]],hairs[i%2],6,6,82);
 for(const s of [1,-1]){
  m.ball([.22,1.0,s*.28],[.19,.165,.145],(p,u,v)=>mod(u*4,1)<.2?GOLD:steel,14,16,81);
  m.tube([[-.02,.34,s*.24,.15],[.30,.20,s*.37,.145],[.40,.10,s*.38,.125],[.30,-.20,s*.39,.10],[.22,-.46,s*.39,.085]],plate,24,12,85);
  m.ball([.40,.12,s*.40],[.10,.12,.085],GOLD,8,10,85);
  m.tube([[.14,-.50,s*.39,.075],[.30,-.52,s*.39,.075],[.46,-.54,s*.39,.03]],dark,8,8,85)
 }
 m.tube([[.24,.98,-.32,.11],[.40,.72,-.34,.10],[.70,.62,-.12,.075]],plate,14,9,84);
 m.tube([[.70,.60,.04,.03],[1.0,.26,.20,.026],[1.40,.0,.10,.026]],[110,62,50],14,6,84);
 // Sword arm: point resting on the board.
 m.tube([[.24,.98,.34,.115],[.20,.72,.47,.10],[.26,.56,.52,.095],[.40,.36,.55,.075]],plate,16,10,80);
 m.ball([.42,.33,.55],[.08,.08,.075],dark,8,9,80);
 const hilt=[.42,.33,.56],tip=[.93,-1.13,.60],on=k=>hilt.map((v,i)=>mix(v,tip[i],k));
 const d=unit(sub(tip,hilt)),n=[-d[1],d[0],0];
 m.tube([[...on(-.10),.03],[...on(0),.032],[...on(.10),.03]],[96,56,46],6,7,80);m.ball(on(-.12),[.05,.05,.05],BLUE,7,8,80);
 m.tube([-1,0,1].map(s=>[...add(on(.10),scale3(n,s*.19)),.036]),GOLD,8,7,80);
 m.patch(30,8,(u,v)=>{const w=.060*(u>.9?(1-u)*10:1),s=2*v-1;return add(on(.10+.90*u),[n[0]*w*s,n[1]*w*s,.03*(1-s*s)])},(p,u,v)=>u>.72&&sin(u*40+v*5)>-.2?[196,28,34]:abs(v-.5)<.13?[150,170,214]:[250,252,255],80);
 // Cloak: a broad torn sheet in the wind, with a golden eagle.
 m.patch(48,40,(u,v)=>{
  const ragged=.80+.13*sin(v*19)+.07*sin(v*43+2),L=u*ragged,s=v-.5;
  return [.20-1.95*L,1.06-.42*L-.36*L*L-s*(.22+1.02*L)-.10*(v>.5?1:0)*L,.10+.32*sin(PI*min(1,u*3+.15)*.5)+.05*sin(v*15+u*5)*u]
 },(p,u,v)=>{
  if(v<.035||v>.965)return GOLD;
  const X=(u-.52)/.24,Y=(v-.52)/.26,ax=abs(X);
  if(ax<.16&&abs(Y)<.85||ax<1&&abs(Y+.70*ax-.10)<.40*(1.05-ax*.7))return [255,204,84];
  return sin(v*13+u*4)<-.45?[30,46,150]:[56,88,236]
 },83);
 return m.done()
}
// Dragon. 20 neck and 21 head and 22 jaw ride on a moving curve: neck vertices store the
// distance along it in X. 30 and 31 are the near and far wings, 40 the tail, 41 the belly.
const NECK=1.78;
function dragon(){
 const m=new Shape('dragon'),hide=[112,90,116],deep=[70,48,74],warm=[150,110,122],bone=[236,206,170],membrane=[158,46,44];
 const scale=(a,b,p,seed=0)=>{
  // Overlapping scales; the seams near the chest let the fire through.
  const row=floor(a),x=mod(b+(mod(row,2))*.5,1),y=a-row,edge=abs(x-.5)*1.1+y*.55;
  return edge>.80?null:y<.35?warm:hide
 };
 const skin=(rows,cols,fire=()=>0)=>(p,u,v)=>{
  const c=scale(u*rows,v*cols,p);if(c)return c;
  return fire(p,u,v)>.5?LAVA:deep
 };
 const embers=k=>(p,u,v)=>sin(u*17+v*23)+sin(v*31-u*11)>k?1:0;
 m.loft([[-1.75,-.05,.10,.10],[-1.45,.02,.42,.40],[-.95,.05,.60,.52],[-.35,.04,.66,.56],[.12,.02,.66,.54],[.42,.10,.48,.42],[.62,.20,.10,.10]],skin(17,17,embers(.8)),50,48,41);
 // Neck: stored straight, 0..NECK along X.
 m.patch(66,42,(u,v)=>{const r=mix(.50,.235,smooth(0,.85,u)),t=v*TAU;return [u*NECK,sin(t)*r,cos(t)*r*.92]},(p,u,v)=>{
  // Broad plates along the throat, lit from inside.
  if(abs(v-.75)<.12)return mod(u*17,1)<.26?LAVA:[196,134,96];
  return skin(22,14,embers(.6))(p,u,v)
 },20);
 for(let i=0;i<11;i++){
  const s=.10+i*.155,r=mix(.46,.22,smooth(0,.85,s/NECK)),h=.30-.009*i;
  m.tube([[s+.05,r*.86,0,.085],[s-.05,r+h*.5,0,.055],[s-.20,r+h,0,.008]],p=>p[1]>r+h*.45?bone:deep,8,8,20);
  if(i%2)for(const z of [1,-1])m.tube([[s,r*.55,z*r*.72,.06],[s-.08,r*.80,z*r*1.15,.04],[s-.18,r*.95,z*r*1.45,.007]],bone,7,7,20)
 }
 // Head, nose along +X from the end of the neck.
 m.loft([[-.14,.0,.17,.17],[.06,.05,.25,.245],[.28,.09,.235,.225],[.48,.05,.165,.165],[.74,.02,.125,.14],[.92,.02,.105,.125],[1.02,-.02,.02,.03]],(p,u,v)=>{
  if(p[1]<-.055&&p[0]>.12)return [150,40,44];
  return skin(12,12)(p,u,v)
 },42,34,21);
 m.loft([[.0,-.10,.09,.15],[.22,-.17,.10,.17],[.50,-.17,.07,.125],[.80,-.15,.055,.10],[.93,-.12,.02,.03]],(p,u,v)=>p[1]>-.13&&p[0]>.2?[120,30,38]:skin(9,9)(p,u,v),20,16,22);
 for(const s of [1,-1]){
  m.tube([[.22,.24,s*.16,.07],[.40,.22,s*.17,.065],[.52,.14,s*.14,.02]],warm,9,8,21);
  m.ball([.375,.135,s*.175],[.075,.052,.05],[20,4,8],8,9,21);m.ball([.385,.137,s*.20],[.055,.036,.035],[980,520,60],8,9,21);
  m.ball([.93,.07,s*.075],[.04,.034,.03],[620,140,30],6,7,21);
  m.tube([[.06,.22,s*.13,.105],[-.20,.42,s*.22,.095],[-.52,.44,s*.27,.07],[-.80,.62,s*.27,.045],[-.92,.86,s*.24,.008]],(p,u)=>mod(u*9,1)<.22?[120,84,80]:bone,18,8,21);
  m.tube([[.0,.10,s*.21,.075],[-.24,.14,s*.34,.05],[-.46,.24,s*.40,.008]],bone,9,8,21);
  m.tube([[.04,-.06,s*.20,.065],[-.18,-.10,s*.31,.045],[-.36,-.06,s*.37,.008]],bone,8,7,21);
  m.tube([[.12,-.18,s*.15,.05],[-.04,-.30,s*.20,.035],[-.18,-.36,s*.22,.006]],bone,7,7,22);
  for(let i=0;i<6;i++){
   const x=.34+i*.11,z=s*mix(.145,.095,i/5),h=i%2?.10:.15;
   m.tube([[x,-.03,z,.034],[x+.01,-.03-h*.6,z,.022],[x+.02,-.03-h,z,.004]],[255,240,214],5,6,21);
   if(i<5)m.tube([[x+.05,-.13,z*.86,.028],[x+.06,-.13+h*.5,z*.86,.018],[x+.07,-.13+h*.8,z*.86,.004]],[255,232,200],5,6,22)
  }
 }
 // Legs end in splayed claws that grip the board at Y=-1.52.
 const limb=(x,z,k,back)=>{
  const s=z>0?1:-1;
  m.tube([[x-.10,back?.0:-.02,z*.75,.40*k],[x+(back?.18:.12),-.46,z,.31*k],[x-(back?.18:.02),-.92,z*1.05,.205*k],[x+.06,-1.36,z*1.08,.21*k]],skin(11,8,embers(.9)),24,17,50);
  for(let i=0;i<4;i++){
   const a=(i-1.5)*.52+s*.12,c=cos(a),e=sin(a),X=x+.06,Z=z*1.08,l=.44*k;
   m.tube([[X,-1.36,Z,.13*k],[X+c*l*.6,-1.30,Z+e*l*.6,.105*k],[X+c*l,-1.42,Z+e*l,.085*k]],skin(5,5),7,7,50);
   m.tube([[X+c*l*.92,-1.36,Z+e*l*.92,.07*k],[X+c*l*1.32,-1.36,Z+e*l*1.32,.05*k],[X+c*l*1.55,-1.53,Z+e*l*1.55,.008]],bone,5,6,50)
  }
 };
 limb(.22,.50,1);limb(.34,-.46,.94);limb(-1.05,.52,1.05,true);
 for(let i=0;i<8;i++){const x=.30-i*.24;m.tube([[x+.05,.60,0,.10],[x-.06,.80,0,.06],[x-.20,.98-.04*i,0,.008]],p=>p[1]>.78?bone:deep,8,8,41)}
 m.tube([[-1.55,.0,0,.34],[-2.1,-.55,.1,.27],[-2.5,-1.15,.5,.20],[-2.2,-1.38,1.05,.14],[-1.6,-1.44,1.25,.08],[-1.2,-1.45,1.15,.02]],skin(16,6,embers(.9)),30,12,40);
 // Wings: a bony arm, four fingers and scalloped membranes between them.
 for(const s of [1,-1]){
  const j=s>0?30:31,o=s>0?0:.55,A=[-.10+o*.4,.42,s*.36],B=[-.02+o,1.02,s*.80],Wr=[-.38+o,1.52,s*1.0];
  const tips=[[-1.55+o,1.92,s*1.25],[-2.35+o,1.42,s*1.35],[-2.45+o,.62,s*1.25],[-1.85+o,-.10,s*1.05],[-.95,-.05,s*.50]];
  m.tube([[...A,.15],[...B,.11],[...Wr,.095]],skin(8,7),16,10,j);
  m.tube([[...Wr,.07],[Wr[0]+.10,Wr[1]+.20,Wr[2],.04],[Wr[0]+.24,Wr[1]+.24,Wr[2],.006]],bone,7,7,j);
  tips.slice(0,4).forEach(t=>{const mid=[mix(Wr[0],t[0],.5),mix(Wr[1],t[1],.5)+.10,mix(Wr[2],t[2],.5)];m.tube([[...Wr,.07],[...mid,.048],[...t,.012]],warm,18,8,j)});
  for(let i=0;i<4;i++)m.patch(12,10,(u,v)=>{
   const k=u*(1-.24*sin(PI*v)),p=blend3(tips[i],tips[i+1],v),e=blend3(Wr,p,k);e[1]+=.10*sin(PI*k)*(1-v*.4);e[2]-=s*.10*sin(PI*v)*u;return e
  },(p,u,v)=>abs(sin(u*7+v*9+2*sin(v*6)))<.10?[232,84,44]:u>.93?[96,30,38]:blend3(membrane,[104,34,52],u*.8+.2*sin(v*PI)),j)
 }
 return m.done()
}
