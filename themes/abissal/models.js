// Joint numbers: 7 is an eye, 1 and 2 are fins, 5 and 6 flippers, 9.x to 12 belong to
// the squid and the crustaceans. The deformations in motion.js read them.
const ivory=0xfff8e4,ink=0x111226,amber=0xff8a21,orange=0xff6b09,lemon=0xffdd28,sky=0x3299ff;
function eye(m,x,y,z,r,ring=0xffdc82){
 for(const d of [-1,1]){
  m.ball([x,y,z*d],[r*1.3,r*1.27,r*.64],ink,7,10);
  m.ball([x+.05*r,y+.09*r,(z+.19*r)*d],[1.12*r,r*1.12,.61*r],ring,7,10);
  m.ball([x+.19*r,y+.18*r,(z+.45*r)*d],[.76*r,.78*r,.51*r],0x030615,7,10);
  m.ball([x+.46*r,y+.57*r,(z+.86*r)*d],[.275*r,.275*r,.20*r],0xffffff,5,7,7)
 }
}
const finShade=(base,edge=ink,tip=ivory,lines=11)=>(p,u,v)=>{
 if(u>.959)return tip;if(u>.847||v<.055||v>.956)return edge;
 return scale3(color3(base),.8+.2*cos(v*TAU*lines+.4*sin(u*PI)))
};
function tropical(type){
 const m=new Shape(type),clown=type==='clown';
 const body=clown?[[-1.18,.00,.095,.07],[-.91,.012,.19,.103],[-.56,.027,.355,.228],[-.12,.018,.487,.328],[.28,0,.498,.346],[.60,-.018,.404,.288],[.84,-.05,.246,.20],[1,-.09,.094,.085],[1.02,-.09,.003,.002]]:
 [[-1.13,.0,.08,.06],[-.82,.024,.185,.12],[-.48,.02,.415,.204],[-.07,.037,.55,.255],[.27,.027,.55,.265],[.59,0,.445,.225],[.83,-.043,.256,.154],[1.01,-.075,.096,.077],[1.045,-.079,.004,.003]];
 m.loft(body,([x,y,z],u,v)=>{
  let tone;
  if(clown){
   let b=min(abs(x+.905+.035*sin(y*10))-.059,abs(x+.144+.13*cos(5*y+.29))-.133,abs(x-.41-.105*sin(y*5+.27))-.096);
   tone=b<0?ivory:b<.044?ink:orange;
  }else{
   let stripe=abs(y-.23+.12*x*x+.04*sin(x*5));
   const pool=((x+.36)/.4)**2+((y-.054)/.197)**2;
   let stripe2=abs(y-.26*sin(2.55*x+.66)+.054);
   tone=(stripe<.091&&x<.7||stripe2<.113&&x<.31||pool<1&&pool>.55)?0x081335:(y>.38?0x4fcaff:0x137bff);
   if(x<-.86)tone=lemon;
   if(x>.27&&x<.35&&y<.14&&y>-.26)tone=0xc7f6ff;
   if(y<-.325)tone=0x6acfff
  }
  return scale3(color3(tone),.98+.035*cos(u*136+sin(v*31))*cos(v*76))
 },64,32);
 const main=clown?orange:0x256bff;
 m.fin([[.54,.305,0],[.36,.58,0],[.14,.672,0],[-.32,.624,0],[-.57,.48,0],[-.78,.485,0],[-1.04,.322,0],[-.89,.117,0]],
 [[.54,.25,0],[.34,.32,0],[.13,.34,0],[-.2,.31,0],[-.45,.29,0],[-.62,.185,0],[-.83,.109,0],[-.89,.11,0]],(p,u,v)=>v<.107?ink:scale3(color3(main),.76+.24*cos(u*TAU*15)),1,36,6,.045);
 m.fin([[-.23,-.26,0],[-.44,-.548,0],[-.89,-.39,0],[-.86,-.16,0]],[[-.22,-.25,0],[-.39,-.21,0],[-.67,-.207,0],[-.86,-.16,0]],(p,u,v)=>v<.13?ink:main,1,15,6,-.049);
 // Soft fan for the clownfish, forked tail for the surgeonfish.
 m.patch(14,26,(u,v)=>{
  let f=v*2-1,len=clown?.567-.158*f*f:.34+.21*f*f;
  return [-1.055-len*u,.010+f*(.073+u*(clown?.295:.321)),.026*cos(f*3)*sin(PI*u)]
 },finShade(clown?0xff8427:lemon,ink,clown?ivory:0xffef69,10),1);
 for(let d of [-1,1]){
  let a=clown?.33:.25;
  m.fin([[.27,.035,a*d],[.036,.066,(a+.111)*d],[-.3,-.126,(a+.192)*d]],[[.23,-.104,a*d],[.052,-.255,(a+.126)*d],[-.23,-.277,(a+.16)*d]],finShade(clown?0xfc7223:0xffce25,ink,clown?0xffb34a:lemon,7),2,14,12,.043*d);
  m.fin([[.278,-.255,d*.106],[.11,-.578,d*.184],[-.14,-.644,d*.201]],[[.15,-.265,d*.098],[-.118,-.444,d*.155],[-.14,-.644,d*.201]],finShade(main,ink),2);
  m.tube([[1.015,-.089,.041*d,.012],[.965,-.092,.103*d,.015],[.862,-.11,.168*d,.006]],ink,7,5)
 }
 eye(m,.69,.135,clown?.222:.16,.102,clown?0xffcb5a:0xe2faff);
 return m.done()
}
function manta(){
 const m=new Shape('manta');
 // Each side has an upper and a lower membrane, so both wings are closed surfaces. White shoulder patches and speckles are attached in UV space.
 for(const s of [1,-1]){
  for(const top of [1,-1])m.patch(44,26,(u,v)=>{
   const f=u,span=1.55*f,front=.71-.99*f+.067*sin(f*PI*1.7),back=-.86+.577*f+.249*sin(f*PI);
   let x=mix(front,back,v);
   return [x,.075*sin(PI*v)*(1-f)+.062*sin(PI*f)+top*.037*(1-f),span*s]
  },([x,y,z],u,v)=>{
   const q=abs(z),spot=(.52+.48*cos(x*39+cos(q*9)*3))*(.52+.48*cos(q*34+sin(x*8)*3));
   if(v<.044||u>.959||v>.957)return 0x94eeff;
   if((v<.165&&u<.58&&u>.14&&v+u*.19<.225)||(spot>.665&&u>.19&&v<.81))return 0xe8ffff;
   return scale3([46,155,204],.82-.46*v+.17*sin(u*18+v*6))
  },3,s*top<0);
  m.tube([[.27,.066,.188*s,.129],[.559,.015,.24*s,.109],[.743,-.02,.285*s,.08],[.87,.02,.219*s,.017]],0x70cada,13,8);
  m.ball([.555,.089,.246*s],[.068,.057,.047],0x081a30,6,9);m.ball([.574,.127,.272*s],[.026,.022,.019],ivory,5,6,7)
 }
 m.ball([-.011,.048,0],[.64,.152,.26],([x,y,z])=>abs(z)<.052&&x<.37?0x58b4da:0x256392,21,12);
 m.tube([[-.475,.053,0,.064],[-.78,.022,0,.056],[-1.365,.014,.032,.035],[-1.77,.084,.112,.027],[-2.14,.008,.15,.016]],0x92e5fc,24,7,4);
 m.fin([[-.345,.1,0],[-.562,.292,0],[-.64,.081,0]],[[-.345,.068,0],[-.55,.015,0],[-.65,.058,0]],0x56accf);
 return m.done()
}

function hammerhead(){
 const m=new Shape('hammer');
 m.loft([[-1.33,.035,.068,.05],[-1.105,.018,.084,.077],[-.64,0,.126,.128],[-.21,0,.212,.186],[.25,.004,.259,.239],[.53,.003,.214,.223],[.79,.015,.145,.152],[.936,.011,.098,.14],[1,.009,.023,.116]],
 (p,u,v)=>p[1]<-.042?0xe0f7ee:abs(p[2])>.167&&p[1]<.055?0x9fd2de:0x5892ac,39,20);
 // Cephalofoil with a conspicuously broad, scalloped leading edge and lateral eyes.
 m.patch(28,16,(u,v)=>{
  let z=2*u-1,t=TAU*v,h=sqrt(max(.001,1-pow(z,14)));
  return [.94-.105*z*z+(.162-.066*sin(abs(z)*PI))*cos(t)*h,.028+.103*sin(t)*h,.52*z]
 },([x,y,z])=>x>1.023||y<-.028?0xd4f4ec:0x75aac6);
 for(let s of [-1,1]){
  m.ball([.88,.064,s*.467],[.062,.064,.057],0x08121c,7,9);
  m.ball([.894,.104,s*.489],[.022,.031,.022],0xe2fff7,6,8,7);
  m.fin([[.334,.023,s*.143],[.114,-.058,s*.48],[-.328,-.096,s*.761]], [[-.177,.009,s*.083],[-.164,-.093,s*.428],[-.328,-.096,s*.761]],(p,u,v)=>u>.86?0x42718f:v>.87?0x9ee5ec:0x79a9c4,2);
  m.fin([[-.596,0,s*.09],[-.869,-.085,s*.262]],[[-.828,0,s*.04],[-.869,-.085,s*.262]],0x85b7c0,1,6);
  for(let j=0;j<5;j++){
   let x=.47-j*.047,w=.225+j*.003;
   m.tube([[x,.119,s*(w-.036),.009],[x-.024,.054,w*s,.013],[x,-.032,s*(w-.003),.009]],0x1f4458,4,4)
  }
 }
 m.fin([[.219,.179,0],[.022,.493,0],[-.215,.712,0]],[[-.31,.153,0],[-.207,.41,0],[-.215,.712,0]],(p,u,v)=>u>.9?0x42718f:v>.8?0xa7d7e1:0x6fa9cb,1,13,7,.041);
 m.fin([[-.832,.076,0],[-1.04,.238,0]],[[-1.07,.05,0],[-1.04,.238,0]],0x73aabd,1,5,4);
 for(let s of [1,-1]){
  let tip=s===1?[-1.81,.561,0]:[-1.63,-.379,0];
  m.fin([[-1.147,s*.062,0],[-1.39,s*.26,0],tip],[[-1.42,0,0],[-1.505,s*.20,0],tip],(p,u,v)=>u>.88?0x4c7b9a:0x8ab6cf,1)
 }
 return m.done()
}
function turtle(){
 let m=new Shape('turtle');
 const skin=([x,y,z])=>cos(32*x+sin(16*z))*cos(45*y+sin(z*28))>.35?0x288a76:0x8de89f;
 m.tube([[.326,.0,0,.211],[.719,.081,0,.172],[.88,.132,0,.124]],skin,13,13);
 m.ball([.926,.168,0],[.256,.188,.189],skin,16,20);
 m.ball([1.124,.118,0],[.099,.11,.142],0xffda7d);
 eye(m,1.035,.226,.146,.064,0xffea7c);
 m.ball([-.06,-.038,0],[.798,.207,.607],0xf7cb6c,24,18);
 // A vaulted shell with a double rim and raised individually shaded scutes.
 const cap=(x,z)=>.008+.403*sqrt(max(0,1-((x+.06)/.815)**2-(z/.642)**2));
 m.patch(32,14,(u,v)=>{let x=-.06+.815*cos(TAU*u)*v,z=.642*sin(TAU*u)*v;return[x,cap(x,z),z]},
 (p,u,v)=>v>.935?0xffd679:v>.86?0x987532:0x7f5237,0,true);
 for(let row=-1;row<=1;row++){
  let n=row?4:5;
  for(let j=0;j<n;j++){
   let cx=(j-(n-1)/2)*.289-.06,cz=row*.319;
   m.patch(12,6,(u,v)=>{
    let a=floor(u*6),dir=PI/3*a,b=u*6-a;
    const x=cx+.158*v*mix(cos(dir),cos(dir+PI/3),b),z=cz+.197*v*mix(sin(dir),sin(dir+PI/3),b);
    return [x,cap(x,z)+.009+.039*(1-v*v),z]
   },(p,u,v)=>v>.88?0xffd780:scale3(color3((j+row)%2?0x347249:0x5d973d),1.24-.59*v),0,true)
  }
 }
 for(let s of [1,-1]){
  m.fin([[.405,.04,s*.26],[.696,.056,s*.556],[.612,.074,s*.911],[.112,.046,s*1.313]],[[.116,-.029,s*.231],[.238,.0,s*.516],[.202,.05,s*.924],[.112,.046,s*1.313]],(p,u,v)=>v<.115||v>.85?0xd5ffd3:skin(p),5,19,9);
  m.fin([[-.37,-.04,s*.21],[-.61,-.103,s*.553],[-.933,-.076,s*.582]],[[-.68,.0,s*.19],[-.855,0,s*.338],[-.933,-.076,s*.582]],skin,6);
 }
 m.tube([[-.71,.0,0,.07],[-1.01,-.028,0,.008]],0x95ac55);
 return m.done()
}
function horse(pink=false){
 const m=new Shape('horse'),tone=(gold,rose)=>pink?rose:gold;
 const honey=([x,y,z],u,v)=>scale3(tone([255,163,50],[255,112,176]),.93+.24*cos(u*TAU*14)+.08*cos(v*TAU*6));
 m.tube([[.12,-.41,0,.113],[.016,-.287,0,.213],[-.016,.053,0,.264],[-.177,.453,0,.138],[-.157,.754,0,.145],[.045,.79,0,.139]],honey,46,12);
 m.ball([.041,.805,0],[.297,.247,.217],tone(0xf7a32f,0xff74b2));
 m.tube([[.186,.814,0,.14],[.367,.757,0,.099],[.608,.659,0,.076],[.657,.639,0,.097]],tone(0xffc053,0xffa3cd));
 eye(m,.145,.877,.17,.069);
 let path=[[.12,-.347,0,.113],[.139,-.57,0,.102]];
 for(let i=0;i<=27;i++){
  let a=i/27*TAU*1.24,r=.361-.291*i/27;
  path.push([.416-r*cos(a),-.678-r*sin(a),0,.093-.076*i/27])
 }
 m.tube(path,honey,53,7);
 for(let i=0;i<10;i++){
  let y=.99-.108*i,x=-.18-.15*sin((1-i/10)*PI);
  m.tube([[x+.101,y,0,.086],[x-.061,y+.143,0,.018]],tone(0xffce69,0xffc2e0),5,6)
 }
 m.fin([[-.175,.182,.0],[-.655,.264,.0]],[[-.12,-.203,0],[-.446,-.183,0]],finShade(tone(0xff834a,0xd45cff),tone(0xffaf4d,0xffa8ea)),2);
 return m.done()
}
// Joints 9.x are squid arms, 10.x walking legs, 11 claws and 12 antennae.
function squid(){
 const m=new Shape('squid');
 const skin=([x,y,z],u,v)=>cos(x*23+sin(y*9)*2)*cos(y*17+z*13)>.42?0xb52b4f:scale3([255,112,120],.86+.2*cos(v*TAU));
 m.tube([[0,-.06,0,.25],[0,.18,0,.37],[0,.62,0,.36],[0,1.0,0,.25],[0,1.36,0,.13],[0,1.72,0,.015]],skin,34,22);
 for(const s of [1,-1])m.fin([[s*.27,.74,0],[s*.70,.86,.02],[s*.40,1.24,.01],[0,1.68,0]],[[s*.2,.76,0],[s*.16,.98,0],[s*.08,1.27,0],[0,1.66,0]],(p,u,v)=>v<.16?0xffc6b4:0xf2627a,2,18,8);
 m.ball([0,-.2,0],[.285,.23,.27],skin,14,16);
 for(const s of [1,-1]){
  m.ball([s*.23,-.16,.15],[.18,.17,.14],0xffe9b0,9,12);m.ball([s*.24,-.16,.25],[.115,.125,.08],0x06040f,8,11);m.ball([s*.25,-.12,.33],[.05,.05,.03],0xffffff,5,7,7)
 }
 for(let i=0;i<8;i++){
  const a=TAU*(i+.5)/8,c=cos(a),d=sin(a),h=.92+.16*cos(i*2.4),path=[];
  for(let k=0;k<=6;k++){const f=k/6,r=.17+.40*sin(f*2.3);path.push([c*r,-.3-h*f,d*r*.8,.082-.056*f])}
  m.tube(path,([x,y],u,v)=>v>.55&&cos(u*70)>.1?0xffd9c2:i%2?0xf5667c:0xff8886,20,7,9+i*.08)
 }
 for(const s of [1,-1]){
  const path=[[s*.08,-.32,.1,.045],[s*.24,-.8,.14,.038],[s*.36,-1.2,.12,.036],[s*.55,-1.46,.1,.05],[s*.72,-1.44,.1,.085],[s*.84,-1.3,.1,.02]];
  m.tube(path,(p,u)=>u>.66?0xffd5bd:0xe85470,26,7,s>0?9.7:9.8)
 }
 return m.done()
}
function lobster(){
 const m=new Shape('lobster'),shell=0xff4a2b,dark=0xa81f1c,tip=0xffb06a;
 m.loft([[-.12,.02,.15,.20],[.12,.04,.19,.25],[.42,.04,.18,.23],[.66,.03,.11,.13],[.86,.05,.012,.012]],([x,y,z])=>abs(z)<.025?dark:y>.12?0xff7448:shell,22,18);
 for(let i=0;i<6;i++){
  const x=-.2-i*.15,w=.205-i*.014;
  m.ball([x,.01-i*.012,0],[.105,.145-i*.009,w],(p,u)=>u<.3?dark:i%2?0xff6a3d:shell,8,14)
 }
 for(let i=-2;i<=2;i++){
  const a=i*.42;m.fin([[-1.04,-.05,i*.05-.04],[-1.24,-.05,sin(a)*.27-.09],[-1.46+abs(i)*.06,-.05,sin(a)*.5-.02]],[[-1.04,-.05,i*.05+.04],[-1.22,-.05,sin(a)*.27+.09],[-1.46+abs(i)*.06,-.05,sin(a)*.5+.04]],(p,u)=>u>.8?tip:i%2?shell:0xff6a3d,0,8,5)
 }
 for(const s of [1,-1]){
  m.tube([[.45,.02,s*.17,.08],[.68,.05,s*.46,.085],[.98,.06,s*.56,.10]],shell,9,8,11);
  m.ball([1.22,.06,s*.56],[.30,.17,.23],([x,y,z])=>x>1.33?tip:0xff5a34,13,14,11);
  m.fin([[1.2,.07,s*.76],[1.55,.09,s*.88],[1.90,.09,s*.66]],[[1.2,.07,s*.5],[1.50,.09,s*.64],[1.90,.09,s*.62]],(p,u)=>u>.7?tip:shell,11,9,5,.05);
  m.fin([[1.22,.07,s*.52],[1.5,.09,s*.44],[1.76,.09,s*.50]],[[1.2,.07,s*.36],[1.46,.09,s*.26],[1.76,.09,s*.46]],(p,u)=>u>.7?tip:shell,11,9,5,.05);
  for(let i=0;i<4;i++){
   const x=.42-i*.17,f=.2-i*.13;
   m.tube([[x,-.03,s*.2,.062],[x+f*.6,.05,s*.52,.056],[x+f*1.2,-.2,s*.82,.036]],(p,u)=>u>.75?tip:0xe23b25,9,6,10+i*.1+(s>0?.05:0))
  }
  m.tube([[.74,.07,s*.06,.03],[1.02,.24,s*.2,.027],[1.05,.30,s*.62,.024],[.62,.24,s*1.02,.022],[.05,.18,s*1.14,.014]],0xff9561,24,5,12);
  m.ball([.68,.15,s*.11],[.05,.055,.05],0x0a0a12,6,8)
 }
 return m.done()
}
function crab(){
 const m=new Shape('crab'),shell=0xff6428,pale=0xffc27a;
 m.ball([0,.06,0],[.38,.27,.56],([x,y,z])=>y<-.06?pale:cos(x*15)*cos(z*13)>.62?0xffa04c:shell,16,22);
 for(const s of [1,-1]){
  // Raised pincers in front of the shell.
  m.tube([[.2,.04,s*.44,.09],[.38,.12,s*.80,.10],[.46,.36,s*.86,.11]],shell,10,8,11);
  m.ball([.48,.52,s*.80],[.15,.20,.19],0xff7a3a,11,13,11);
  m.fin([[.5,.58,s*.98],[.5,.84,s*.96],[.5,1.02,s*.72]],[[.5,.60,s*.78],[.5,.80,s*.80],[.5,1.02,s*.70]],pale,11,9,5,.05);
  m.fin([[.5,.58,s*.76],[.5,.76,s*.62],[.5,.92,s*.60]],[[.5,.54,s*.62],[.5,.72,s*.50],[.5,.92,s*.57]],pale,11,8,5,.05);
  for(let i=0;i<4;i++){
   const x=.22-i*.18;
   m.tube([[x,.0,s*.44,.07],[x*1.2,.10+i*.07,s*(.68+i*.10),.065],[x*1.3,-.28+i*.05,s*(.80+i*.19),.05],[x*1.3,-.62+i*.09,s*(.80+i*.24),.03]],(p,u)=>u>.8?pale:i%2?0xe8501f:0xff7436,13,7,10+i*.1+(s>0?.05:0))
  }
  m.tube([[.30,.22,s*.15,.045],[.36,.42,s*.17,.04]],shell,4,6);m.ball([.37,.48,s*.17],[.085,.09,.085],0x09080f,7,9);m.ball([.45,.51,s*.18],[.03,.035,.03],0xffffff,5,7,7)
 }
 return m.done()
}
function minnow(kind){
 let m=new Shape('shoal'),c=[0x55ceff,0xffae19,0xc174fa][kind];
 m.loft([[-.93,0,.061,.052],[-.274,0,.284,.202],[.223,0,.355,.241],[.611,.032,.278,.196],[1,0,.003,.003]],(p,u,v)=>p[1]>.223?0xc2ffef:p[1]<-.19?0xc4eff6:c,10,7);
 for(let s of [-1,1])m.fin([[-.662,0,0],[-1.47,s*.45,0]],[[-.898,-.03*s,0],[-1.116,0,0]],0xffde65,1,5,4);
 return m.done()
}
function medusa(){
 const m=new Shape('medusa');
 m.patch(30,11,(u,v)=>{
  let a=TAU*u,g=v*1.61,r=.72*sin(g)*(.94+.06*cos(9*a));
  return [r*cos(a),.68*cos(g)+.051*cos(a*9),r*sin(a)]
 },(p,u,v)=>v>.87?0xe1b3ff:scale3([159,123,234],.77+.27*cos(9*u*TAU)+.29*cos(v*TAU)),8);
 for(let j=0;j<10;j++){
  let path=[],u=TAU*j/10;
  for(let i=0;i<=7;i++){
   const f=i/7,r=.502*(1-f*.48);
   path.push([cos(u)*r+.08*sin(f*7+u),-.012-f*(1.09+.61*sin(3.7*j)**2),sin(u)*r,.043-.024*f])
  }
  m.tube(path,j%2?0xb68cf7:0x8aa5ff,13,5,8)
 }
 return m.done()
}
function fauna(){
 return {clown:tropical('clown'),blue:tropical('blue'),ray:manta(),turtle:turtle(),hammer:hammerhead(),horse:horse(),mate:horse(true),squid:squid(),lobster:lobster(),crab:crab(),jelly:medusa(),school:[0,1,2].map(minnow)}
}
