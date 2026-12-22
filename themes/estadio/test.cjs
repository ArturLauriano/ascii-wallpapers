// Football must look like football: the ball never jumps, rivals press and mark, clicks are answered.
module.exports=({w,W,snap,assert})=>{
 const clear=()=>{w.gestures=[];w.plays=[];w.feedPoint=null};
 clear();snap(0);
 const M=w.match,men=M.all.length-1,at=(list,p,t)=>{const i=Math.floor((((t%120)+120)%120)*20);return [M.all[p].x[i],M.all[p].d[i]]};
 const follow=(from,to,limit,label)=>{
  let last=null;
  for(let t=from;t<to;t+=1/24){
   w.pose(t);const p=[w.dot.x,w.dot.y];
   if(last)assert(Math.hypot(p[0]-last[0],p[1]-last[1])<limit,label+': a bola saltou em '+t.toFixed(2)+' s, '+Math.hypot(p[0]-last[0],p[1]-last[1]).toFixed(0)+' px');
   assert(p[0]>0&&p[0]<W&&p[1]>10&&p[1]<1080,label+': bola fora da tela em '+t.toFixed(2)+' s');last=p
  }
 };
 follow(0,121,75,'partida');
 const kinds={pass:0,cross:0,head:0,lost:0};
 M.touches.forEach((e,i)=>{e.loft?kinds.cross++:kinds.pass++;if(e.kind==='head')kinds.head++;if(M.team[e.p]!==M.team[M.touches[(i+1)%M.touches.length].p])kinds.lost++});
 assert(kinds.pass>=20&&kinds.cross>=12&&kinds.head>=3&&kinds.lost>=14,'faltam lances: '+JSON.stringify(kinds));
  // Both sides must win the ball, cross and slide, and nobody keeps it for long.
 for(const team of [0,1]){
  const crosses=M.touches.filter(e=>e.loft&&M.team[e.p]===team).length,slides=M.slides.filter(e=>M.team[e.p]===team&&e.won).length;
  assert(crosses>=4&&slides>=3,'time '+team+': '+crosses+' cruzamentos, '+slides+' carrinhos')
 }
 const own=[];for(let k=0;k<1200;k++){w.pose(k/10);own.push(M.team[M.touches[w.ball.k].p])}
 let run=0;for(let k=0;k<2400;k++){run=own[k%1200]===own[(k+1)%1200]?run+1:0;assert(run<125,'um time ficou tempo demais com a bola')}
 const red=own.filter(t=>t===0).length/1200;assert(red>.4&&red<.6,'posse desequilibrada: '+red.toFixed(2));
 // Pressing and marking, sampled five times a second while somebody has the ball.
 let held=0,press=0,men2=0,marked=0,near=0;
 for(let t=0;t<120;t+=.2){
  w.pose(t);const h=w.ball.holder;if(h===undefined)continue;held++;
  const gap=(a,b)=>{const p=at(M,a,t),q=at(M,b,t);return Math.hypot(p[0]-q[0],p[1]-q[1])},rival=i=>{let v=99;for(let j=0;j<men;j++)if(M.team[j]!==M.team[i])v=Math.min(v,gap(i,j));return v};
  const v=rival(h);press+=v;if(v<1.7)near++;
  for(let i=0;i<men;i++)if(i!==h&&M.team[i]===M.team[h]){men2++;if(rival(i)<2.4)marked++}
 }
 assert(near/held>.88,'ninguém pressiona a bola: '+(near/held).toFixed(2));
 assert(marked/men2>.85,'atacantes sem marcação: '+(marked/men2).toFixed(2));
 for(let i=0;i<=men;i++){
  const p=M.all[i];let far=0;
  for(let n=0;n<p.x.length;n++){const m=(n+1)%p.x.length;assert(Math.hypot(p.x[m]-p.x[n],p.d[m]-p.d[n])<.24,'jogador '+i+' saltou em '+n/20);far+=p.speed[n]/20}
  assert(far>60,'jogador '+i+' quase não corre: '+far.toFixed(0))
 }
 // Lobs to several spots, one of them during another play: everybody reacts and nothing jumps.
 const place=()=>w.spots.map(p=>p.slice());
 for(const [t0,u,y,again] of [[10,.2,760],[33.4,.8,980,3.1],[61,.5,690],[90,.35,900],[116.5,.7,820]]){
  clear();w.pose(t0-1/24);let before=place(),last=[w.dot.x,w.dot.y],near=1e9,more=again;w.gesture(W*u,y,t0);
  for(let t=t0;t<t0+28;t+=1/24){
   if(more&&t>=t0+more){w.gesture(W*.3,800,t);more=0}
   w.pose(t);const p=[w.dot.x,w.dot.y],l=Math.hypot(p[0]-last[0],p[1]-last[1]),now=place();
   assert(l<95,'clique em '+t0+': a bola saltou '+l.toFixed(0)+' px em '+(t-t0).toFixed(2));
   now.forEach((q,i)=>assert(Math.hypot(q[0]-before[i][0],q[1]-before[i][1])<.26,'clique em '+t0+': jogador '+i+' saltou em '+(t-t0).toFixed(2)));
   if(t<t0+3)near=Math.min(near,Math.hypot(p[0]-W*u,p[1]-y));last=p;before=now
  }
  assert(near<90,'a bola não chegou ao clique: '+near.toFixed(0));assert(w.plays.length===0,'a partida não voltou ao normal')
 }
 // Rockets: every 15 s without a click, and at any click, also in the sky.
 clear();for(let n=0;n<8;n++){snap(6+n*15+.8);assert(w.shows.length>=1&&w.shows[w.shows.length-1].rockets.length>=4,'sem rojões aos '+(6+n*15)+' s')}
 const count=(a,b)=>{let n=0;for(let i=3;i<a.length;i+=4)if(a[i]!==b[i])n++;return n},calm=snap(20);
 for(const [x,y] of [[.5,60],[.3,560],[.6,850]]){clear();w.gesture(W*x,y,18.9);assert(count(calm,snap(20))>150,'clique sem rojões em '+[x,y])}
 clear()
};
