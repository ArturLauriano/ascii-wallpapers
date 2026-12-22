// Joints: 20 neck, 21 head and antlers, 22 ears, 30 to 33 legs, 40 tail (elk);
// 50 wings (eagle). motion.js bends them.
const ELK={pivot:[.50,.14],poll:[.95,.80]};
function elk(bull,young=false){
 const m=new Shape('elk'),coat=bull?[255,186,116]:[250,170,102],mane=bull?[158,78,52]:[176,92,58],leg=[150,82,56],pale=[255,236,196],line=[92,42,36];
 // Flat colour areas with drawn seams: shoulder, haunch and belly stay legible as letters.
 m.loft([[-.95,.13,.05,.04],[-.88,.12,.25,.19],[-.62,.11,.34,.25],[-.2,.05,.345,.265],[.2,.04,.37,.265],[.48,.10,.35,.225],[.66,.16,.24,.15],[.74,.17,.02,.02]],([x,y,z])=>{
  if(x>.43+.10*y)return mane;
  if(x>.35+.10*y)return line;
  if(x<-.70)return blend3(coat,pale,sat((-.70-x)*11));
  if(y<-.20)return [168,92,64];
  return coat
 },44,28);
 const thick=bull?1:.78;
 m.tube([[.44,.10,0,.27*thick],[.66,.34,0,.225*thick],[.82,.58,0,.165*thick],[.93,.77,0,.115]],(p,u)=>u>.90?line:bull||u<.35?mane:[186,104,66],18,14,20);
 // Head, built larger than life so that the features survive the lettering, above all on the
 // calf, whose face is only a few letters wide.
 const big=young?1.26:.92,at=([x,y,z,...r])=>[.94+(x-.94)*big*(young&&x>1?.74:1),.80+(y-.80)*big,z*big,...r.map(v=>v*big)],ball=(c,r,col)=>m.ball(at(c),r.map(v=>v*big),col,7,9,21);
 m.tube([[.86,.80,0,.11],[1.0,.83,0,.172],[1.17,.78,0,.142],[1.36,.70,0,.105],[1.50,.65,0,.082],[1.56,.63,0,.03]].map(at),([x,y,z],u,v)=>{
  if(u>.84)return [30,16,24];
  if(u>(young?.68:.70))return pale;
  if(u<.12)return line;
  if(young)return [246,150,84];
  return sin(v*TAU)<-.45?[255,226,180]:bull?[226,138,84]:[244,164,104]
 },20,16,21);
 for(const s of [1,-1]){
  if(young)ball([1.13,.845,.135*s],[.085,.078,.05],[0,0,0]);
  else{ball([1.08,.865,.125*s],[.115,.092,.035],[255,240,208]);ball([1.10,.868,.150*s],[.070,.066,.03],[4,2,8])}
  // A calf holds its big ears up, clear of the face.
  const ear=([x,y,z])=>at(young?[x+.04,y+(y-.9)*.75,z*.8]:[x,y,z]);
  m.fin([[.88,.93,s*.07],[.76,1.06,s*.22],[.66,1.09,s*.38]].map(ear),[[.98,.90,s*.09],[.92,.95,s*.26],[.68,1.05,s*.39]].map(ear),(p,u,v)=>v>.3&&v<.75&&u<.8?pale:[170,92,60],22,7,4,.02);
  if(bull){
   // Joints 23 and 24: two thick beams with three open tines each. Finer branches would tangle,
   // and the shaded right antler stays apart from the left one when they overlap.
   const lit=s>0,joint=lit?23:24,bone=(p,u)=>lit?u>.6?[255,252,238]:[255,232,190]:u>.6?[186,184,186]:[164,156,150],B=[[.94,.90,.08],[.70,1.20,.32],[.46,1.54,.50],[.42,1.92,.56],[.60,2.24,.46]];
   m.tube(B.map(([x,y,z],i)=>[x,y,z*s,[.066,.064,.058,.05,.03][i]]),bone,24,8,joint);
   for(const [i,dx,dy,dz] of [[0,.50,.20,.10],[2,.44,.26,.06],[3,.42,.16,-.04]]){
    const [x,y,z]=i?B[i]:[.88,.99,.13];
    m.tube([[x,y,z*s,.054],[x+dx*.65,y+dy*.25,(z+dz*.6)*s,.05],[x+dx,y+dy,(z+dz)*s,.028]],bone,10,7,joint)
   }
  }
 }
 const fat=young?1.12:1,foot=[[34,22,26],leg];
 [[.46,.15],[.46,-.15],[-.66,.16],[-.66,-.16]].forEach(([x,z],i)=>{
  // Straight at rest: motion.js bends every leg towards its planted hoof.
  const back=i>1,path=[[-.05,back?.21:.16],[-.40,back?.125:.09],[-.70,.07],[-.95,.056],[-1.15,.066]].map(([y,r])=>[x,y,z,r]);
  m.tube(path.map(p=>[p[0],p[1],p[2],p[3]*fat]),(p,u)=>u>.92?foot[0]:blend3(back?coat:mane,leg,sat(u*2.2)),18,9,30+i)
 });
 m.tube([[-.90,.22,0,.05],[-1.0,.12,0,.055],[-1.03,-.02,0,.02]],pale,6,7,40);
 return m.done()
}
function eagle(){
 const m=new Shape('eagle'),white=[255,250,240],brown=[150,82,44],dark=[96,52,40],gold=0xffb52e;
 m.loft([[-.72,.0,.05,.07],[-.45,.0,.15,.16],[-.05,-.01,.215,.215],[.32,.02,.20,.195],[.54,.05,.15,.145],[.60,.05,.02,.02]],(p,u,v)=>scale3(brown,.75+.3*cos(u*60)*cos(v*40)),26,16);
 m.ball([.66,.10,0],[.215,.155,.145],white,13,14);
 m.tube([[.82,.10,0,.075],[.95,.085,0,.06],[1.03,.01,0,.02]],gold,9,9);
 for(const s of [1,-1]){
  m.ball([.755,.15,.115*s],[.036,.034,.03],0x120a06,6,7);
  m.tube([[-.18,-.18,.09*s,.06],[-.42,-.24,.09*s,.05],[-.58,-.22,.1*s,.03]],gold,7,6);
  // One tapering wing from shoulder to wrist.
  for(const top of [1,-1])m.patch(22,10,(u,v)=>{
   const z=.10+1.56*u,front=.24+.30*smooth(0,.5,u)-.52*smooth(.5,1,u),chord=.42+.22*smooth(0,.3,u)-.46*smooth(.38,1,u);
   return [front-chord*v,.05+.035*top*sin(PI*v)*(1-.7*u)+.03*sin(PI*v),z*s]
  },(p,u,v)=>v<.15?[226,132,62]:v>.60?scale3([74,40,42],.95+.45*cos(u*52)):v>.42?[186,108,58]:scale3(brown,.82+.28*cos(u*38)*cos(v*22)),50,s*top<0);
  // Four short primaries follow the line of the wing and close it in a narrow, notched tip.
  for(let i=0;i<4;i++){
   const f=i/3,z=1.60-.13*i,x=.03-.11*f,ang=mix(-.22,-.62,f),len=mix(.36,.27,f),w=.052;
   const tip=[x+sin(ang)*len,.05,(z+cos(ang)*len)*s];
   m.fin([[x+w,.05,z*s],[mix(x,tip[0],.55)+w*.8,.05,mix(z*s,tip[2],.55)],tip],[[x-w,.05,z*s],[mix(x,tip[0],.55)-w*.6,.05,mix(z*s,tip[2],.55)],tip],(p,u)=>scale3([120,64,46],1.15-.45*u),50,8,3)
  }
 }
 for(let i=0;i<5;i++){
  const a=(i-2)*.25;m.fin([[-.60,.01,(i-2)*.045+.05],[-.92,.01,sin(a)*.46+.075],[-1.2,.01,sin(a)*.72+.02]],[[-.60,.01,(i-2)*.045-.05],[-.92,.01,sin(a)*.46-.075],[-1.2,.01,sin(a)*.72-.02]],(p,u)=>scale3(white,1-.12*(i%2)),0,8,3)
 }
 return m.done()
}
function salmon(){
 const m=new Shape('salmon'),silver=[232,240,250],back=[214,84,70],rose=[255,84,74];
 m.loft([[-.86,.0,.06,.03],[-.62,.0,.12,.07],[-.2,.0,.235,.14],[.25,.0,.255,.155],[.62,.0,.19,.13],[.88,-.01,.10,.08],[1.0,-.02,.01,.01]],([x,y],u,v)=>y>.10?back:y<-.09?[255,255,255]:blend3(silver,rose,sat(1.25-abs(y+.01)*8)),26,14);
 m.fin([[-.80,.05,0],[-1.05,.30,0],[-1.28,.40,0]],[[-.80,-.05,0],[-1.0,.0,0],[-1.12,.08,0]],[255,150,120],2,7,4);
 m.fin([[-.80,.05,0],[-1.0,.0,0],[-1.12,-.08,0]],[[-.80,-.05,0],[-1.05,-.30,0],[-1.28,-.40,0]],[255,150,120],2,7,4);
 m.fin([[.18,.22,0],[.02,.44,0],[-.12,.42,0]],[[-.14,.20,0],[-.16,.30,0],[-.18,.36,0]],back,2,6,4);
 m.fin([[-.22,-.20,0],[-.36,-.38,0],[-.46,-.36,0]],[[-.44,-.15,0],[-.48,-.26,0],[-.5,-.33,0]],[255,150,120],2,6,4);
 return m.done()
}
// A lone horseman in a wide hat, only some ten letters tall: big simple shapes, no small parts.
function rider(){
 const m=new Shape('rider'),hide=[226,118,56],black=[132,70,62],denim=[96,150,236],leather=[250,226,190],felt=[255,212,120];
 m.loft([[-.86,.10,.12,.10],[-.66,.08,.31,.24],[-.2,.02,.30,.25],[.25,.03,.33,.25],[.56,.10,.27,.18],[.70,.14,.02,.02]],hide,16,14);
 m.tube([[.46,.12,0,.24],[.72,.50,0,.17],[.90,.84,0,.13]],hide,10,10,61);m.tube([[.84,.88,0,.13],[1.08,.76,0,.12],[1.30,.60,0,.085]],hide,8,10,61);
 m.tube([[.40,.38,0,.07],[.62,.68,0,.09],[.80,.98,0,.07]],black,8,7,61);
 for(const [x,z] of [[.46,.13],[.40,-.13],[-.62,.14],[-.70,-.14]])m.tube([[x,-.05,z,.16],[x+(x<0?-.06:.02),-.58,z,.10],[x+.02,-1.12,z,.10]],hide,8,7);
 m.tube([[-.84,.20,0,.07],[-1.06,.02,0,.11],[-1.10,-.45,0,.09],[-1.04,-.72,0,.03]],black,9,7,60);
 m.tube([[-.10,.30,0,.25],[-.08,.66,0,.28],[-.03,1.02,0,.20]],leather,9,11);
 for(const s of [1,-1]){m.tube([[-.06,.38,.16*s,.13],[.20,.12,.30*s,.12],[.10,-.38,.30*s,.09],[.24,-.44,.30*s,.07]],denim,9,7);m.tube([[-.02,.90,.2*s,.09],[.18,.62,.26*s,.08],[.42,.62,.1*s,.06]],leather,8,7)}
 m.ball([.03,1.19,0],[.20,.20,.18],[255,206,166],8,10);
 m.ball([.03,1.36,0],[.54,.12,.44],felt,9,16);m.ball([.0,1.52,0],[.27,.21,.22],felt,9,12);
 return m.done()
}
