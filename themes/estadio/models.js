// One player stands one unit tall, feet at y=0, facing +X.
// Joints: 10 trunk, 11 head, 12 and 13 left thigh and shin, 14 and 15 right ones,
// 16 and 17 left arm and forearm, 18 and 19 right ones. motion.js turns them.
const BONES={hip:.49,knee:.265,shoulder:.775,elbow:.635,hz:.066,sz:.142};
// Upright solid of elliptical rings: [y, x, half depth, half width].
const column=(m,rings,col,joint,z=0,n=8,k=10)=>m.patch(n,k,(u,v)=>{
 const [y,x,a,b]=spline(rings,u),t=v*TAU;return [x+max(.001,a)*sin(t),y,z+max(.001,b)*cos(t)]
},col,joint);
// Limbs and head are fuller than in real life, so they survive the lettering.
function player(kit){
 const m=new Shape('player'),{shirt,trim,shorts,socks,boots,skin,hair}=kit,{hip,knee,shoulder,elbow,hz,sz}=BONES;
 column(m,[[.82,.0,.02,.03],[.805,.0,.066,.105],[.77,.0,.086,.148],[.68,.005,.090,.138],[.57,.0,.078,.112],[.52,0,.076,.112]],([x,y,z])=>{
  if(y>.795)return trim;
  if(abs(z)>.108&&y<.70)return trim;
  return x<-.03&&y>.61&&y<.73&&abs(z)<.05?trim:shirt
 },10,0,10,14);
 column(m,[[.545,0,.078,.114],[.49,0,.090,.128],[.43,0,.088,.130],[.425,0,.01,.05]],shorts,10,0,5,12);
 m.tube([[0,.80,0,.042],[.008,.86,0,.040]],skin,3,7,11);
 m.ball([.010,.905,0],[.092,.105,.086],([x,y])=>y>.955-.30*x||x<-.040&&y>.88?hair:skin,9,12,11);
 for(const s of [1,-1]){
  const j=s>0?0:2;
  m.tube([[0,hip+.02,s*hz,.080],[0,.40,s*hz,.080],[0,.335,s*hz,.066],[0,knee,s*hz,.055]],([,y])=>y>.345?shorts:skin,7,8,12+j);
  m.tube([[0,knee+.012,s*hz,.054],[-.010,.185,s*hz,.058],[0,.10,s*hz,.044],[0,.035,s*hz,.040]],([,y])=>y>.235?skin:y>.205?trim:socks,7,8,13+j);
  m.ball([.040,.028,s*hz],[.094,.036,.044],boots,6,8,13+j);
  m.tube([[0,shoulder+.012,s*sz,.054],[0,.71,s*(sz+.012),.053],[0,elbow,s*(sz+.016),.042]],([,y])=>y>.675?shirt:y>.66?trim:skin,5,8,16+j);
  m.tube([[0,elbow+.008,s*(sz+.016),.041],[0,.55,s*(sz+.016),.036],[0,.485,s*(sz+.016),.040]],skin,5,7,17+j)
 }
 return m.done()
}
function football(){
 const m=new Shape('ball');m.ball([0,0,0],[1,1,1],[255,255,255],10,14,22);return m.done()
}
function banner(kind){
 const m=new Shape('banner');
 m.patch(22,7,(u,v)=>[u*2,1-v*.9,0],(p,u,v)=>kind===0?(v<.34||v>.70?[236,34,44]:[255,250,244]):kind===1?(v<.5?[236,34,44]:[255,250,244]):(mod(u*3+v*.5,1)<.5?[236,34,44]:[255,250,244]),20);
 m.tube([[0,1.06,0,.026],[0,-.7,0,.026]],[250,226,170],3,5,21);
 return m.done()
}
const SKINS=[[[255,202,160],[236,170,70]],[[214,142,92],[150,82,44]],[[176,108,70],[128,84,76]]];
const models=()=>{
 const make=kit=>SKINS.map(([skin,hair])=>player({skin,hair,...kit}));
 return {
  red:make({shirt:[242,34,40],trim:[255,240,226],shorts:[255,252,246],socks:[255,250,244],boots:[255,206,60]}),
  blue:make({shirt:[44,104,255],trim:[206,232,255],shorts:[34,78,226],socks:[60,122,255],boots:[255,255,255]}),
  referee:player({skin:SKINS[1][0],hair:SKINS[1][1],shirt:[34,32,44],trim:[255,226,70],shorts:[24,22,32],socks:[40,38,52],boots:[220,220,230]}),
  ball:football(),banners:[0,1,2].map(banner)
 }
};
