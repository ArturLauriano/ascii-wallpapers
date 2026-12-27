// The cook follows his recipe, people keep apart, and a click makes the dog wag, sit and look at us.
module.exports=({w,W,snap,assert})=>{
 const PI=Math.PI,dog=t=>{snap(t);return w.dog},apart=(a,b)=>Math.abs(((a-b+PI)%(2*PI)+2*PI)%(2*PI)-PI);
 for(let t=0;t<120;t+=.5){
  w.pose(t%40,t);const all=[...w.crowd.map(([,m])=>m),w.lady];
  for(let i=0;i<all.length;i++)for(let j=i+1;j<all.length;j++)assert(Math.hypot(all[i].X-all[j].X,all[i].z-all[j].z)>.6,'chuva: duas pessoas se atravessam em '+t+' s');
  const x=w.L.see(w.dog.X,0,w.dog.z)[0];assert(x>W*.12&&x<W*.92&&w.dog.z<w.lady.z,'chuva: o cachorro sai de vista em '+t+' s')
 }
 assert(w.crowd.length>0,'chuva: rua vazia');
 // Nobody is in a hurry, and no step jumps, not even when the walk stops for a click and goes on.
 const smoothWalk=(a,b)=>{let p=dog(a),q=w.lady;for(let t=a+1/12;t<b;t+=1/12){const d=dog(t);assert(Math.hypot(d.X-p.X,d.z-p.z)<.09&&Math.hypot(w.lady.X-q.X,w.lady.z-q.z)<.09,'chuva: salto no passeio em '+t.toFixed(2)+' s');assert(apart(d.yaw,p.yaw)<.5&&apart(d.look,p.look)<.6,'chuva: o cachorro gira de repente em '+t.toFixed(2)+' s');p=d;q=w.lady}};
 for(const at of [3,14,24,36]){
  assert(dog(at).sit===0,'chuva: o cachorro senta sem clique');
  w.gesture(W/2,900,at);smoothWalk(at,at+4);
  const d=dog(at+4),us=Math.atan2(-d.X,-d.z);assert(d.sit>.99&&apart(d.look,us)<.1,'chuva: o cachorro não sentou olhando para nós');
  const tail=[4,4.1,4.2,4.3].map(e=>dog(at+e).wag);assert(Math.max(...tail)-Math.min(...tail)>.5,'chuva: o rabo não balança');
  smoothWalk(at+4.3,at+13);const e=w.dog;assert(e.sit===0&&w.sitting===null,'chuva: o cachorro não voltou a passear');
  w.gestures.length=0;w.answered=null;w.lag=0
 }
 // A second click keeps the dog sitting.
 w.gesture(W/2,900,50);dog(50);dog(54);w.gesture(W/2,900,54);dog(54);assert(dog(60).sit>.99,'chuva: o segundo clique não prolongou');dog(75);
 w.gestures.length=0;w.answered=null;w.lag=0;w.sitting=null
};
