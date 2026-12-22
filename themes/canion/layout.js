// Shared by scene.js (painting) and motion.js (moving water, clouds and animals).
const HORIZON=505;
// Smooth value noise. px and py make it repeat, which lets water and clouds loop.
function lattice(seed,px=64,py=64){
 const r=rng(seed),v=Float32Array.from({length:px*py},()=>r());
 return (x,y)=>{
  const i=floor(x),j=floor(y),u=x-i,w=y-j,a=u*u*(3-2*u),b=w*w*(3-2*w);
  const i0=mod(i,px),i1=(i0+1)%px,j0=mod(j,py)*px,j1=mod(j+1,py)*px;
  return mix(mix(v[i0+j0],v[i1+j0],a),mix(v[i0+j1],v[i1+j1],a),b)
 }
}
// Piecewise curve through [position, value] pairs.
function curve(points){
 return t=>{
  if(t<=points[0][0])return points[0][1];
  for(let i=1;i<points.length;i++)if(t<=points[i][0]){
   const [a,p]=points[i-1],[b,q]=points[i];return mix(p,q,smooth(a,b,t))
  }
  return points[points.length-1][1]
 }
}
function layout(W){
 const wide=sat((W-1920)/1920);
 const mid=curve([[505,.478],[535,.497],[575,.468],[640,.478],[720,.425],[800,.335],[900,.245],[1000,.165],[1080,.10]]);
 const half=curve([[505,.004],[540,.012],[600,.026],[660,.05],[740,.088],[820,.115],[920,.155],[1080,.21]]);
 const vast=smooth(2562,3840,W);
 return {wide,
  // Ground line under the forest: above it, crowns move with the wind.
  roots:x=>mix(560,712,smooth(.50,.66,x/W)),sunX:W*.402,sunY:404,
  riverMid:y=>mid(y)*W,riverHalf:y=>half(y)*W,
  left:y=>(mid(y)-half(y))*W,right:y=>(mid(y)+half(y))*W,
  // Feet of each elk: x, y and body size.
  // Spread so that their walks hardly ever cross. Narrow screens get smaller animals.
  herd:[[.600-.030*vast,968,97+26*wide+14*vast],[.845-.012*vast,834,73+20*wide+10*vast],[.690+.006*vast,884,78+20*wide+10*vast],[.940+.004*vast,914,70+18*wide+8*vast]].map(([x,y,s])=>[W*x,y,s])
 }
}
