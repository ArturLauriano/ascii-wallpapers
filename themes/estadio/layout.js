// Shared by scene.js (painting) and motion.js (players, crowd, sky).
// The pitch is a plane seen from a low stand: y = HORIZON + EYE / d. One unit is one player tall,
// so a player d units away measures LENS / d pixels.
const HORIZON=338,EYE=8250,LENS=2200,TOUCH=28.4;
// Smooth value noise. px and py make it repeat, which lets clouds and wind loop.
function lattice(seed,px=64,py=64){
 const r=rng(seed),v=Float32Array.from({length:px*py},()=>r());
 return (x,y)=>{
  const i=floor(x),j=floor(y),u=x-i,w=y-j,a=u*u*(3-2*u),b=w*w*(3-2*w);
  const i0=mod(i,px),i1=(i0+1)%px,j0=mod(j,py)*px,j1=mod(j+1,py)*px;
  return mix(mix(v[i0+j0],v[i1+j0],a),mix(v[i0+j1],v[i1+j1],a),b)
 }
}
function layout(W){
 const wide=sat((W-1920)/1920);
 // The bowl wraps around the pitch: towards the sides everything high climbs and the wall dips.
 const bend=x=>pow(min(1.1,abs(x/W-.5)*2),2.3);
 const line=(y,k)=>x=>y+k*bend(x);
 const rim=line(236,-104),eave=line(352,-52),rib1=line(434,-34),rib2=line(500,-16),wall=line(588,14),turf=line(608,17);
 // Stairways split the stands. They fan out from the centre.
 const bays=Math.round(9*W/1920)|1,stairs=x=>{const u=(x/W-.5)*bays+.5;return abs(u-Math.round(u))*W/bays};
 // 1 to 3 for the three tiers of seats, 0 elsewhere.
 const tier=(x,y)=>{
  if(y<eave(x)+4||y>=wall(x)-2)return 0;
  if(y<rib1(x)-2)return abs(x-W*.5)<150&&y>rib1(x)-34?0:1;
  if(y<rib1(x)+14)return 0;
  if(y<rib2(x)-2)return 2;
  return y<rib2(x)+14?0:3
 };
 return {wide,bend,rim,eave,rib1,rib2,wall,turf,stairs,tier,bays,sunX:W*.945,sunY:74,ground:(X,d)=>[W*.5+X*LENS/d,HORIZON+EYE/d]}
}
