// The cats must behave: turns to slap, a chase, a meow, and a click that moves the ball and scares one of them.
module.exports=({w,W,snap,assert})=>{
 const clear=()=>{w.gestures=[];w.scare=null;w.feedPoint=null};clear();
 // Only positions and poses matter here, so nothing is drawn.
 const draw=w.surface;w.surface=()=>{};
 const state=()=>({black:w.cast2.black,calico:w.cast2.calico,pink:w.game.left,plain:w.game.right,ball:w.dot}),copy=()=>Object.fromEntries(Object.entries(state()).map(([k,v])=>[k,{x:v.x,y:v.y,yaw:v.yaw,lift:v.lift||0,p:v.p&&Float32Array.from(v.p)}]));
 // Nobody jumps from one place or pose to another between two frames.
 const follow=(from,to,label,each)=>{
  let last=null;
  for(let t=from;t<to;t+=1/24){
   w.pose(t);const now=copy();
   if(last)for(const k in now){
    const a=last[k],b=now[k];if(a.x<-200&&b.x<-200)continue;
    const l=Math.hypot(a.x-b.x,a.y-b.y),at=label+', '+k+' em '+t.toFixed(2)+' s';
    assert(l<(k==='ball'?120:75),at+': saltou '+l.toFixed(0)+' px');
    if(b.p){let v=0;for(let i=0;i<b.p.length;i++){if(i>=106&&i<=113)continue;v=Math.max(v,Math.abs(a.p[i]-b.p[i]))}assert(v<.36,at+': pose saltou '+v.toFixed(2));
     const d=Math.abs(Math.atan2(Math.sin(a.yaw-b.yaw),Math.cos(a.yaw-b.yaw)));assert(d<.75,at+': girou '+d.toFixed(2))}
    for(const v of [b.x,b.y,b.lift])assert(Number.isFinite(v),at+': posição inválida')
   }
   last=now;if(each)each(t,now)
  }
 };
 follow(0,121,'sem clique');
 // Every 15 s: both far from home during the chase, back in place before the next slap.
 w.pose(0);const home=copy();
 for(let n=0;n<8;n++){
  w.pose(n*15+4.25);assert(w.cast2.hit,'sem tapa na rodada '+n);
  const angry=n%2?w.cast2.black:w.cast2.calico,guilty=n%2?w.cast2.calico:w.cast2.black;
  w.pose(n*15+5);const mad=n%2?w.cast2.black:w.cast2.calico;assert(mad.p[111]>.8&&mad.p[110]>.3,'quem apanhou não ficou brava na rodada '+n);
  let far=0;for(let u=5.3;u<11;u+=.1){w.pose(n*15+u);far=Math.max(far,Math.abs(w.cast2.black.x-home.black.x))}assert(far>250,'sem perseguição na rodada '+n);
  w.pose(n*15+13);for(const k of ['black','calico'])assert(Math.hypot(w.cast2[k].x-home[k].x,w.cast2[k].y-home[k].y)<2,k+' não voltou ao lugar')
 }
 let cries=0,open=false;for(let t=0;t<120;t+=.1){w.pose(t);const o=w.queen.p[110]>.6;if(o&&!open){cries++;assert(w.queen.p[107]>1.4,'miou sem olhar para nós')}open=o}assert(cries>=4,'a branca quase não mia: '+cries);
 // Clicks on the floor, on the wall and on the sofa, and clicks that interrupt an earlier one.
 for(const [t0,u,y,more] of [[3,.55,1000],[20,.9,700],[33,.7,300],[50,.1,900],[61,.35,660],[118,.8,1030],[70,.6,960,[[71,.9,800],[74,.5,980],[78,.95,1000],[84.5,.45,900]]]]){
  const all=[[t0,u,y],...(more||[]).map(m=>m)];clear();
  all.forEach(([t,u,y],i)=>{
   const next=all[i+1]?all[i+1][0]:t+50;w.pose(t-1/24);w.gesture(W*u,y,t);let near=1e9,left=1e9;
   follow(t,next,'clique '+[t,u,y],(q,now)=>{if(q<t+2.2)near=Math.min(near,Math.hypot(now.ball.x-W*u,now.ball.y-y));if(q<t+8)left=Math.min(left,now.plain.x)});
   assert(near<45,'a bola não chegou ao clique '+[t,u,y]+': '+near.toFixed(0));if(!all[i+1]||next-t>5)assert(left<-100,'a da direita não saiu de cena: '+left.toFixed(0))
  });
  assert(w.scare===null,'a brincadeira não recomeçou depois do clique em '+t0)
 }
 // Nobody touches anybody. Bodies are lines from rump to nose on the floor and touch at .36 units.
 const unit=y=>185*(1+(y-668)/237*.40),line=s=>[-.42,-.12,.18,.48].map(k=>[s.x+Math.cos(s.yaw)*k*unit(s.y),s.y+Math.sin(s.yaw)*k*unit(s.y)/2.2]);
 const gap=(a,b)=>{const u=unit((a.y+b.y)/2);let v=9;for(const p of line(a))for(const q of line(b))v=Math.min(v,Math.hypot(p[0]-q[0],(p[1]-q[1])*2.2)/u);return v};
 // The same for the sofa: distance from her body to its outline on the floor.
 const off=s=>{const u=unit(s.y);let v=9;for(const [x,y] of line(s)){if(w.L.inside(x,y))return -1;for(const [a,b,c,d] of w.L.sides){const X=(c-a)/u,Y=(d-b)*2.2/u,p=(x-a)/u,q=(y-b)*2.2/u,k=Math.max(0,Math.min(1,(p*X+q*Y)/(X*X+Y*Y)));v=Math.min(v,Math.hypot(p-X*k,q-Y*k))}}return v};
 for(let n=0;n<40;n++){
  const t0=(n*7.3)%30,x=W*(.08+.88*((n*13)%40)/40),y=[300,660,720,800,900,1010][n%6],again=n%3?0:t0+4+n%7;clear();w.pose(t0);w.gesture(x,y,t0);let done=!again,turned=0,last=null;
  for(let t=t0;t<t0+70;t+=1/8){
   if(!done&&t>=again){done=true;w.gesture(W*(.15+.7*(n%8)/8),640+(n*53)%380,t)}
   w.pose(t);if(!w.scare&&done)break;const {black,calico}=w.cast2,{left,right}=w.game;
   if(last!==null)turned+=Math.abs(Math.atan2(Math.sin(left.yaw-last),Math.cos(left.yaw-last)));last=left.yaw;
   for(const [a,b] of [[left,black],[left,calico],[right,black],[right,calico],[left,right]])if(a.x>-150&&b.x>-150){const v=gap(a,b);assert(v>.36,'gatas se bateram: clique '+[t0,Math.round(x),y]+' em '+t.toFixed(2)+', '+v.toFixed(2))}
   for(const s of [black,calico,left,right])if(s.x>-150)assert(off(s)>.28,'gata no sofá: clique '+[t0,Math.round(x),y]+' em '+t.toFixed(2)+', '+off(s).toFixed(2))
  }
  // She looks, goes, turns round with the ball and turns again at home: she never spins.
  if(!again)assert(turned<20,'gata girou demais: clique '+[t0,Math.round(x),y]+', '+turned.toFixed(1)+' rad');
 }
 clear();w.surface=draw
};
