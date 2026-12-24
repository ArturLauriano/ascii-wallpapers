// The film must make sense: the present reaches Santa, he goes down the only chimney without smoke and
// comes back, layers slide at their own speeds, and nothing jumps.
module.exports=({w,W,snap,assert})=>{
 const clear=()=>{w.gestures=[];w.tosses=[];w.feedPoint=null};clear();snap(0);
 // Only positions matter in most of the test, so the brush gets a canvas without pixels.
 const size=[w.width,w.height],blind=()=>{w.width=w.height=0},sight=()=>{[w.width,w.height]=size};
 const hyp=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
 blind();
 // The present in the elf's hands only changes when he has thrown it, also where the film starts again.
 let kept=null;for(let f=0;f<=5760;f++){w.pose(f/24);if(w.held&&kept)assert(w.held===kept,'o presente do duende trocou de repente em '+(f/24).toFixed(2)+' s');kept=w.held}
 let last=null,visits=0,was=false,gifts=0,held=false,ran=0;const far=[0,0,0,0,0,0];
 for(let f=0;f<=2880;f++){
  const t=f/24;w.pose(t);const S=w.santa,now={santa:[S.x,S.y],hull:w.hull.slice(),nose:w.nose.slice(),s:S.s,moved:w.moved.slice(),gift:w.gift,pose:S.p.slice()},at=' em '+t.toFixed(2)+' s';
  for(const v of [...now.santa,...now.nose])assert(Number.isFinite(v),'posição inválida'+at);
  if(last){
   assert(hyp(now.santa,last.santa)<38,'Papai Noel saltou '+hyp(now.santa,last.santa).toFixed(0)+' px'+at);
   assert(Math.abs(now.s-last.s)<.05,'Papai Noel mudou de tamanho de repente'+at);
   assert(hyp(now.hull,last.hull)<4,'o trenó saltou'+at);assert(hyp(now.nose,last.nose)<14,'a rena saltou'+at);
   now.pose.forEach((v,i)=>assert(Math.abs(v-last.pose[i])<.85,'pose saltou'+at));
   if(now.gift&&last.gift)assert(hyp(now.gift,last.gift)<40,'o presente saltou'+at);
   if(f<2880)now.moved.forEach((m,i)=>{const d=m-last.moved[i];if(i){assert(d>=0&&d<=3,'camada '+i+' andou '+d+' letras'+at);far[i]+=d}})
  }
  if(S.inside&&!was){visits++;assert(Math.abs(S.x-w.rim[0])<2&&S.y-120>w.rim[1]-60,'não está dentro da chaminé'+at);assert(w.trip.v===0,'entrou com o trenó andando'+at)}
  if(now.gift&&!held)gifts++;was=!!S.inside;held=!!now.gift;ran+=w.trip.v/24;last=now
 }
 assert(visits===2&&gifts===2,'visitas '+visits+', presentes '+gifts);assert(ran>80,'o trenó quase não anda');
 // Parallax: hills, woods, firs, houses and near snow, each faster than the one behind.
 for(let i=2;i<6;i++)assert(far[i]>far[i-1]*1.15,'paralaxe errada na camada '+i+': '+far);
 sight();
 // Children are on screen in both stops, and they come and go during the ride.
 for(const t of [31,91]){snap(t);let n=0;const k=w.top;for(let j=112;j<w.rows;j++)for(let i=0;i<w.cols;i++)if(k[j*w.cols+i]===9)n++;assert(n>120,'sem crianças na parada dos '+t+' s: '+n)}
 blind();
 // A click: the present flies there, lands on the snow, stays with the ground and goes away.
 for(const [t0,u,y] of [[8,.78,600],[18.3,.5,200],[30,.3,900],[59.5,.9,1000],[118.6,.6,420]]){
  clear();w.pose(t0-1/24);w.gesture(W*u,y,t0);let near=1e9,prev=null,landed=0;
  for(let t=t0;t<t0+75;t+=1/24){
   w.pose(t);const q=w.tosses[0];if(!q){assert(landed,'o presente sumiu antes de pousar');break}
   if(q.phase){near=Math.min(near,Math.hypot(q.X-W*u,q.Y-y));if(prev)assert(Math.hypot(q.X-prev[0],q.Y-prev[1])<60+W*.035,'clique em '+t0+': presente saltou em '+(t-t0).toFixed(2));prev=[q.X,q.Y];if(q.phase===3)landed++}
  }
  assert(near<30,'o presente não chegou ao clique em '+t0+': '+near.toFixed(0));assert(landed>10,'o presente não pousou: '+t0);
  assert(!w.tosses.length,'o presente não saiu de cena: '+t0)
 }
 sight();clear();const a=snap(9);w.pose(8);w.gesture(W*.7,600,8);w.pose(8.6);const b=snap(9);let n=0;for(let i=3;i<a.length;i+=4)if(a[i]!==b[i])n++;assert(n>20,'clique sem efeito');clear()
};
