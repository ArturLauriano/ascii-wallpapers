// The cook never leaves his pot, people walk in straight lines, and a click makes the dog wag, sit and look at us.
module.exports=({w,W,snap,assert})=>{
 const dog=t=>{snap(t);return w.dog};let near=0;const seen=new Map();
 for(let t=0;t<120;t+=.5){
  w.pose(t%40,t);const all=w.crowd.map(([,m])=>m);near+=all.some(m=>m.z<20);
  assert(new Set(w.crowd.map(([q])=>q.who)).size===w.crowd.length,'chuva: a mesma pessoa aparece duas vezes em '+t+' s');
  for(let i=0;i<all.length;i++){
   const m=all[i];assert(Math.hypot(m.X-w.lady.X,m.z-w.lady.z)>2,'chuva: alguém esbarra na moça em '+t+' s');
   for(let j=i+1;j<all.length;j++)assert(Math.hypot(m.X-all[j].X,m.z-all[j].z)>.95,'chuva: duas pessoas se atravessam em '+t+' s')
  }
  // Same view, same direction and same pace from the first step to the last.
  for(const [q,m] of w.crowd){const p=seen.get(q);if(p&&t-p.t===.5&&m.dist>p.m.dist){const v=[m.X-p.m.X,m.z-p.m.z];assert(m.view===p.m.view&&m.dir===p.m.dir,'chuva: alguém vira no caminho em '+t+' s');if(p.v)assert(Math.hypot(v[0]-p.v[0],v[1]-p.v[1])<1e-6,'chuva: alguém sai da linha reta em '+t+' s');seen.set(q,{t,m,v})}else seen.set(q,{t,m})}
 }
 assert(near>170,'chuva: rua vazia por muito tempo');
 const {rgb,hatch}=(w.pose(3,3),w);let cook=0;for(let k=0;k<hatch.length;k++)if(hatch[k]&&rgb[k])cook++;assert(cook>4000,'chuva: o cozinheiro sumiu');
 for(const at of [3,14,24,36]){
  let p=dog(at);assert(p.sit===0&&p.look===0,'chuva: o cachorro senta sem clique');w.gesture(W/2,900,at);
  for(let t=at+1/24;t<at+13;t+=1/24){w.pose(t%40,t);const d=w.dog;assert(Math.abs(d.sit-p.sit)<.12&&Math.abs(d.look-p.look)<.2&&Math.abs(d.wag-p.wag)<.9,'chuva: o cachorro dá um salto em '+t.toFixed(2)+' s');p=d}
  assert(p.sit===0&&w.sitting===null,'chuva: o cachorro não se levantou');
  w.gestures.length=0;w.answered=null;w.gesture(W/2,900,at);dog(at);const d=dog(at+4);assert(d.sit>.99&&d.look>.99,'chuva: o cachorro não sentou olhando para nós');
  const tail=[4,4.1,4.2,4.3].map(e=>dog(at+e).wag);assert(Math.max(...tail)-Math.min(...tail)>.5,'chuva: o rabo não balança');
  w.gestures.length=0;w.answered=null;w.sitting=null
 }
 // Rain bursts on things: nobody's coat is crossed by a falling drop, and drops run and drip.
 let burst=0,run=0;const DL=Math.fround(200-w.lady.z),below=w.L.see(0,1.55,w.lady.z)[1];
 for(let t=5;t<15;t+=.25){
  snap(t);for(const [x,y,D,code,c] of w.marks){
   if(code===92)burst++;if(code===48)run++;if(c[0]!==164||x<0||x>=W||y<below||y>=1080)continue;
   const k=2*Math.floor(y/8)*w.width+2*Math.floor(x/6);assert(!(w.rgb[k]&&Math.abs(w.depth[k]-DL)<.02&&D>=DL),'chuva: uma gota atravessa a moça em '+t+' s')
  }
 }
 assert(burst>40&&run>200,'chuva: a chuva não bate nem escorre');
 // A street, not a flood: a few puddles on the road, the pavement stays dry, and the dog has one to look at itself in.
 const wet=w.wet.filter(s=>s.puddle>.5).length/w.wet.length;assert(wet>.03&&wet<.22,'chuva: água demais ou de menos no chão: '+wet.toFixed(2));
 const spot=(X,z)=>{const p=w.L.see(X,0,z),n=w.wetAt[Math.floor(p[1]/8)*w.cols+Math.floor(p[0]/6)];return n<0?0:w.wet[n].puddle};
 assert(spot(w.L.dog.X,4.0)>.5&&spot(w.L.kerbA-.4,4.6)<.1&&spot(w.L.kerbB+.4,6)<.1,'chuva: poça fora do lugar');console.log('  poças: '+(wet*100).toFixed(0)+'% do chão');
 // A second click keeps the dog sitting.
 w.gesture(W/2,900,50);dog(50);dog(54);w.gesture(W/2,900,54);dog(54);assert(dog(61).sit>.99,'chuva: o segundo clique não prolongou');dog(75);
 w.gestures.length=0;w.answered=null;w.sitting=null
};
