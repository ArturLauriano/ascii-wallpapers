// Lateral travelling wave for anything that swims nose first along +X, damped at the head.
// Its derivative also turns the surface normal, so light runs along the bend.
const swimWave=(wiggle=.39,freq=2.9)=>(q,wave)=>{
 const {x,c,j}=q;
 let u=max(0,.55-x),ph=wave-freq*u,amp=wiggle*u*u*.23;
 q.z+=sin(ph)*amp+cos(wave)*.03;q.y+=amp*.12*cos(ph);
 q.a-=c*(-wiggle*u*.46*sin(ph)+amp*freq*cos(ph));
 if(j===2){
  let f=sin(wave*1.5+x*3);
  q.z*=1+f*.117;q.y+=.046*f;q.x+=.06*cos(wave*1.5+x*3)
 }
};
