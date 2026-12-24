// The film must make sense: the elf throws presents in a calm rhythm, layers slide at their own speeds,
// a click takes Santa down a chimney without smoke and back, he never changes size, and nothing jumps.
module.exports=({w,W,snap,assert})=>{
 const clear=()=>{w.gestures=[];w.tosses=[];w.visits=[];w.lost=0;w.late=0;w.mark=null;w.feedPoint=null};clear();snap(0);
 // Only positions matter in most of the test, so the brush gets a canvas without pixels.
 const size=[w.width,w.height],blind=()=>{w.width=w.height=0},sight=()=>{[w.width,w.height]=size};
 const hyp=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
 // Speed limits per frame at 24 fps, for everything that is alive in the air.
 const look=()=>({santa:[w.santa.x,w.santa.y],s:w.santa.s,pose:w.santa.p.slice(),hull:w.hull.slice(),nose:w.nose.slice(),moved:w.moved.slice(),v:w.v,inside:!!w.santa.inside,gift:w.gift,held:w.held,gifts:w.gifts.map(q=>({...q}))});
 const compare=(a,b,at)=>{
  for(const v of [...b.santa,...b.nose,...b.hull,...b.pose])assert(Number.isFinite(v),'posição inválida'+at);
  assert(hyp(a.santa,b.santa)<46,'Papai Noel saltou '+hyp(a.santa,b.santa).toFixed(0)+' px'+at);
  assert(a.s===b.s,'Papai Noel mudou de tamanho'+at);
  assert(hyp(a.hull,b.hull)<9&&Math.abs(a.hull[2]-b.hull[2])<.05,'o trenó saltou '+b.hull.map((v,i)=>(v-a.hull[i]).toFixed(2))+at);assert(hyp(a.nose,b.nose)<30,'a rena saltou '+hyp(a.nose,b.nose).toFixed(0)+at);
  b.pose.forEach((v,i)=>assert(Math.abs(v-a.pose[i])<1.1,'pose '+i+' saltou '+(v-a.pose[i]).toFixed(2)+at));
  if(a.gift&&b.gift)assert(hyp(a.gift,b.gift)<60,'o presente saltou'+at);
  if(a.held&&b.held)assert(a.held===b.held,'o presente do duende trocou de repente'+at);
  for(const q of b.gifts){const p=a.gifts.find(p=>p.q.at===q.q.at&&p.q.x===q.q.x);if(p)assert(Math.hypot(p.X-q.X,p.Y-q.Y)<70+W*.03,'presente do paraquedas saltou'+at)}
 };
 blind();
 // One whole film without a click, and a little more to cross the seam.
 let last=null;const far=w.strips.map(()=>0),thrown=[];
 for(let f=0;f<=2976;f++){
  const t=f/24;w.pose(t);const now=look(),at=' em '+t.toFixed(2)+' s';
  if(last){compare(last,now,at);if(f<2880)now.moved.forEach((m,i)=>{const d=m-last.moved[i];assert(d>=0&&d<=7,'camada '+i+' andou '+d+' letras'+at);far[i]+=d})}
  assert(!now.inside&&!now.gift,'Papai Noel saiu sem ninguém clicar'+at);
  for(const q of now.gifts)if(q.phase===1&&!thrown.some(t=>Math.abs(t-q.q.at)<.01)&&f<2880)thrown.push(q.q.at);last=now
 }
 assert(thrown.length===15,'o duende jogou '+thrown.length+' presentes');for(let i=1;i<thrown.length;i++)assert(Math.abs(thrown[i]-thrown[i-1]-8)<.1,'ritmo irregular do duende');
 // Fast, and in parallax: every layer runs faster than the one behind it.
 const speed=far.map(n=>n*w.cw/120);for(let i=1;i<far.length;i++)assert(speed[i]>speed[i-1]*1.3,'paralaxe errada na camada '+i+': '+speed);
 assert(speed[4]>330,'as casas passam devagar: '+speed[4]);
 // A click stops the sleigh over a house: Santa goes in once and comes back to his seat.
 for(const [t0,u,y] of [[8,.78,600],[19.6,.5,200],[37.2,.3,900],[59.5,.95,800],[118.6,.6,420]]){
  clear();w.pose(t0-1/24);last=look();w.gesture(W*u,y,t0);const own=' no clique de '+t0+' s';let inside=0,visits=0,back=0;
  for(let f=0;f<24*30;f++){
   const t=t0+f/24;w.pose(t);const now=look(),at=own+', '+(f/24).toFixed(2)+' s depois';compare(last,now,at);
   if(now.inside){if(!last.inside)visits++;inside++;assert(now.v===0,'entrou com o trenó andando'+at);assert(Math.abs(now.santa[0]-w.rim[0])<2&&now.santa[1]-65>w.rim[1],'aparece fora da chaminé'+at)}
   else if(visits&&!w.visit){back=f/24;break}last=now
  }
  assert(visits===1&&inside>18,'Papai Noel não entrou na chaminé'+own);assert(back>6&&back<18,'demorou '+back+' s'+own);
  // Then the ride goes on with the elf's presents.
  let n=0;for(let f=1;f<24*12;f++){w.pose(t0+back+f/24);const now=look();compare(last,now,own+', na volta');last=now;if(now.gifts.length)n++}assert(n>24,'o duende parou de jogar'+own)
 }
 // A second click during the visit: a present flies to that spot.
 clear();w.pose(10);w.gesture(W*.6,600,10);w.pose(10.1);w.gesture(W*.7,560,12);let near=1e9;for(let t=12;t<15;t+=1/24){w.pose(t);for(const q of w.gifts)near=Math.min(near,Math.hypot(q.X-W*.7,q.Y-560))}assert(near<40,'o presente não chegou ao segundo clique: '+near.toFixed(0));
 // The click shows at once.
 sight();clear();const a=snap(9);w.pose(8.9);w.gesture(W*.7,600,8.95);const b=snap(9);let n=0;for(let i=3;i<a.length;i+=4)if(a[i]!==b[i])n++;assert(n>3,'clique sem efeito: '+n);
 // Children come into view now and then.
 let seen=0;for(const t of [2,30,55,80,105]){clear();snap(t);let c=0;for(let j=112;j<w.rows;j++)for(let i=0;i<w.cols;i++)if(w.top[j*w.cols+i]===9)c++;if(c>120)seen++}assert(seen>1,'quase não passam crianças: '+seen);clear()
};
