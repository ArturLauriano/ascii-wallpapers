// The line has to be real skating: the tricks happen in the air, the box is never crossed, only the front wheels
// touch it in the nose manual, one push per line, and nothing jumps, not even at the end of the film or after a click.
const fs=require('fs'),path=require('path');
module.exports=({w,W,snap,assert})=>{
 const root=path.join(__dirname,'..','..'),code=['core/math.js','core/mesh.js',...['layout','models','motion'].map(n=>'themes/skate/'+n+'.js')].map(f=>fs.readFileSync(path.join(root,f),'utf8')).join('\n');
 const {LINE,SPEED,PAD,TRUCK,TIP,AXLE,WHEEL,lineState,trickState,boardFrame,LAYERS,RHYTHM,flatState}=Function(code+'\nreturn {LINE,SPEED,PAD,TRUCK,TIP,AXLE,WHEEL,lineState,trickState,boardFrame,LAYERS,RHYTHM,flatState}')();
 let last=null,pushes=0,foot=false;const seen={flip:0,manual:0};
 for(let f=0;f<=LINE*120;f++){
  const c=f/120%LINE,p=c>LINE-1?c-LINE:c,s=lineState(c),at=boardFrame({x:s[9],y:s[10],pitch:s[11],yaw:s[12],roll:s[13]}),box=x=>{const X=p*SPEED+x;return X>PAD.from&&X<PAD.to?PAD.h:0},say=' em '+c.toFixed(2)+' s da linha';
  const wheels=[-1,1].map(e=>{const q=at(e*TRUCK,AXLE,0);return q[1]-WHEEL-box(q[0])});
  for(const v of wheels)assert(v>-.012,'skate: a roda entra no chão ou no palquinho '+v.toFixed(3)+say);
  for(const e of [-1,1]){const q=at(e*TIP,.05,0);assert(q[1]-box(q[0])>-.03,'skate: a ponta do shape atravessa o palquinho'+say)}
  const turning=Math.abs(Math.sin(s[13]/2))>.05||Math.abs(Math.sin(s[12]/2))>.05;
  if(turning){assert(Math.min(...wheels)>.02,'skate: o shape gira encostado no chão'+say);for(const k of [15,18])assert(s[k]>s[10]+Math.tan(s[11])*(s[k-1]-s[9])-.05,'skate: um pé fica embaixo do shape'+say)}
  if(c>.95&&c<2.4){assert(Math.abs(wheels[1])<.004,'skate: roda da frente fora do palquinho'+say);assert(wheels[0]>.07,'skate: roda de trás encostada no nose manual'+say);seen.manual++}
  const down=c>3.6&&c<7&&s[15]<.03;if(down&&!foot)pushes++;foot=down;
  if(last)s.forEach((v,i)=>{const d=Math.abs(v-last[i]),lim=i===12||i===13?.35:i===11||i===16||i===19?.11:i>13?.075:.05;if((i===12||i===13)&&d>5)return;assert(d<lim,'skate: salto no valor '+i+' de '+d.toFixed(3)+say)});last=s
 }
 const mid=lineState(.80),off=lineState(3.3);assert(Math.abs(mid[12]-2*Math.PI)<1e-6&&Math.abs(mid[13]-2*Math.PI)<1e-6,'skate: o 360 flip não completa as duas voltas');
 assert(Math.abs(off[12]-2*Math.PI)<1e-6&&Math.abs(off[13]-4*Math.PI)<1e-6,'skate: o nollie flip não gira só no eixo comprido');assert(pushes===1,'skate: '+pushes+' remadas em vez de uma');
 // Parallax: the nearer the layer, the faster it goes.
 for(let i=1;i<LAYERS.length;i++)assert(LAYERS[i].s>LAYERS[i-1].s*1.15,'skate: paralaxe errada em '+LAYERS[i].name);
 // Whatever a rider does, his wheels stay out of the ground and the board only turns in the air.
 const flat=(s,ground,say)=>{const at=boardFrame({x:s[9],y:s[10],pitch:s[11],yaw:s[12],roll:s[13]}),low=Math.min(...[-1,1].map(e=>{const q=at(e*TRUCK,AXLE,0);return q[1]-WHEEL-ground(q[0])}));assert(low>-.02,'skate: a roda entra no chão '+low.toFixed(3)+say);if(Math.abs(Math.sin(s[13]/2))>.05||Math.abs(Math.sin(s[12]/2))>.05)assert(low>.02,'skate: o shape gira encostado no chão'+say)};
 RHYTHM.forEach((r,i)=>{for(let f=0;f<r.every*60;f++)flat(flatState(f/60,r),()=>0,' com o amigo '+i+' em '+(f/60).toFixed(2)+' s')});
 const riding=(q,say)=>q.friends.forEach(f=>flat(f[4],()=>0,' com o amigo '+f[2]+say));
 // The whole film, with its seam: friends stay with him and nobody jumps.
 const look=t=>{w.pose(t%40,t);return {x:w.lead.x,y:w.lead.y,friends:w.friends.map(f=>f.slice())}};
 const size=[w.width,w.height],blind=()=>{w.width=w.height=0},sight=()=>{[w.width,w.height]=size};snap(0);blind();
 const near=(a,b,at)=>{assert(Math.hypot(a.x-b.x,a.y-b.y)<62,'skate: o skatista salta'+at);b.friends.forEach((f,i)=>{const g=a.friends[i];assert(Math.abs(f[0]-g[0])<9&&Math.abs(f[1]-g[1])<16,'skate: a turma salta'+at);assert(f[0]>-40&&f[0]<W+40,'skate: alguém da turma ficou para trás'+at)})};
 let a=look(0);for(let f=1;f<=2904;f++){const b=look(f/24);near(a,b,' em '+(f/24).toFixed(2)+' s');riding(b,' em '+(f/24).toFixed(2)+' s');a=b}
 // Clicks at any moment of the line: the friends pop a trick at once, he joins in on the flat, then all goes on.
 for(const t0 of [10,11.5,13.2,16.1,22,118.5]){
  w.calls=[];w.gestures.length=0;a=look(t0);w.gesture(W*.7,500,t0);let up=0,his=0;
  for(let f=1;f<24*12;f++){const t=t0+f/24,b=look(t);near(a,b,' '+(f/24).toFixed(2)+' s depois do clique de '+t0+' s');riding(b,' '+(f/24).toFixed(2)+' s depois do clique de '+t0+' s');if(t%LINE>3.6&&t%LINE<6.4)flat(w.lead.s,()=>0,' com ele, '+(f/24).toFixed(2)+' s depois do clique de '+t0+' s');a=b;if(f<60&&b.friends.some(q=>q[3]>.4))up++;const c=t%LINE;if(c>3.6&&c<7.2&&w.lead.s[10]>.4)his++}
  assert(up>5,'skate: a turma não respondeu ao clique de '+t0);assert(his>4,'skate: ele não mandou a manobra extra no clique de '+t0)
 }
 // Several clicks in a row, also while they are still answering or in a trick of their own.
 for(const t0 of [3.1,8.9,14.6,20.3,27.7]){
  w.calls=[];w.gestures.length=0;a=look(t0);
  for(let f=1;f<24*12;f++){const t=t0+f/24;if([1,14,40,85].includes(f))w.gesture(W*(f*.37%1),500,t);const b=look(t),say=' '+(f/24).toFixed(2)+' s depois de '+t0+' s, com vários cliques';near(a,b,say);riding(b,say);
   b.friends.forEach((q,i)=>[0,1,2,3,4,10].forEach(e=>assert(Math.abs(q[4][e]-a.friends[i][4][e])<.24,'skate: o amigo '+q[2]+' muda de pose de repente'+say)));a=b}
 }
 w.calls=[];w.gestures.length=0;look(0);sight();snap(0)
};
