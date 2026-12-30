// The line has to be real skating: the tricks happen in the air, the box is never crossed, only the front wheels touch it
// in the nose manual, only the front axle lies on the rail, he pushes once after each obstacle and his feet look for their
// place before a trick. The friends skate on their own. Nothing jumps, not even at the end of the film or after a click.
const fs=require('fs'),path=require('path');
module.exports=({w,W,snap,assert})=>{
 const root=path.join(__dirname,'..','..'),code=['core/math.js','core/mesh.js',...['layout','models','motion'].map(n=>'themes/skate/'+n+'.js')].map(f=>fs.readFileSync(path.join(root,f),'utf8')).join('\n');
 const names='LINE,SPEED,PAD,BAR,RAIL,NOLLIE,PUSHES,SHUFFLES,FRONT,BACK,TRUCK,TIP,AXLE,WHEEL,lineState,boardFrame,LAYERS,RIDERS,riderState,riderPlace,rampPose,LAP,GRIT';
 const {LINE,SPEED,PAD,BAR,RAIL,NOLLIE,PUSHES,SHUFFLES,FRONT,BACK,TRUCK,TIP,AXLE,WHEEL,lineState,boardFrame,LAYERS,RIDERS,riderState,riderPlace,rampPose,LAP,GRIT}=Function(code+'\nreturn {'+names+'}')();
 let last=null,foot=false;const pushes=[];
 for(let f=0;f<=LINE*120;f++){
  const c=f/120%LINE,p=c>LINE-1?c-LINE:c,s=lineState(c),at=boardFrame({x:s[9],y:s[10],pitch:s[11],yaw:s[12],roll:s[13]}),box=x=>{const X=p*SPEED+x;return X>PAD.from&&X<PAD.to?PAD.h:0},say=' em '+c.toFixed(2)+' s da linha';
  const ends=[-1,1].map(e=>at(e*TRUCK,AXLE,0)).sort((a,b)=>a[0]-b[0]),wheels=ends.map(q=>q[1]-WHEEL-box(q[0]));
  for(const v of wheels)assert(v>-.012,'skate: a roda entra no chão ou no palquinho '+v.toFixed(3)+say);
  for(const e of [-1,1]){const q=at(e*TIP,.05,0),X=p*SPEED+q[0];assert(q[1]-box(q[0])>-.03,'skate: a ponta do shape atravessa o palquinho'+say);if(X>BAR.from&&X<BAR.to)assert(q[1]>BAR.h-.02,'skate: a ponta do shape atravessa o corrimão'+say)}
  for(const q of ends){const X=p*SPEED+q[0];if(X>BAR.from&&X<BAR.to)assert(q[1]>BAR.h+.01,'skate: o eixo atravessa o corrimão'+say)}
  const grind=c>=RAIL[0]&&c<=RAIL[1];
  if(grind){const X=p*SPEED+ends[1][0];assert(Math.abs(ends[1][1]-BAR.h-.02)<.004&&X>BAR.from&&X<BAR.to,'skate: o eixo da frente não está no corrimão'+say);assert(ends[0][1]>BAR.h+.08,'skate: a rabeta não está levantada no crooked'+say);assert(Math.abs(Math.sin(s[12]))>.25,'skate: o shape não está atravessado no crooked'+say)}
  const turning=Math.abs(Math.sin(s[13]/2))>.05||Math.abs(Math.sin(s[12]))>.05&&!grind;
  if(turning){assert(Math.min(...wheels)>.02,'skate: o shape gira encostado no chão'+say);for(const k of [15,18])assert(s[k]>s[10]+Math.tan(s[11])*(s[k-1]-s[9])-.08,'skate: um pé fica embaixo do shape'+say)}
  if(c>.95&&c<2.4){assert(Math.abs(wheels[1])<.004,'skate: roda da frente fora do palquinho'+say);assert(wheels[0]>.07,'skate: roda de trás encostada no nose manual'+say)}
  const down=c>3.6&&BACK(c)[0]<.01&&s[15]<.03&&s[10]<.2;if(down&&!foot)pushes.push(c);foot=down;
  if(last)s.forEach((v,i)=>{const d=Math.abs(v-last[i]),lim=i===12||i===13?.35:i===11||i===16||i===19||i>19?.11:i>13?.075:.05;if((i===12||i===13)&&d>3)return;assert(d<lim,'skate: salto no valor '+i+' de '+d.toFixed(3)+say)});last=s
 }
 const near2=(a,b)=>Math.abs(a-b)<1e-6,mid=lineState(.80),off=lineState(3.5),up=lineState(NOLLIE-.2),down=lineState(RAIL[1]+.72),PI=Math.PI;
 assert(near2(mid[12],2*PI)&&near2(mid[13],2*PI),'skate: o 360 flip não completa as duas voltas');assert(near2(off[12],2*PI)&&near2(off[13],4*PI),'skate: o nollie flip não gira só no eixo comprido');
 assert(near2(down[12]-up[12],PI)&&near2(down[13],up[13]),'skate: o nollie varial não é meia volta sem flip');
 assert(pushes.length===2&&pushes[0]<NOLLIE&&pushes[1]>RAIL[1],'skate: remadas em '+pushes.map(v=>v.toFixed(2)));
 for(const p of PUSHES){let n=0;for(let u=0;u<2.3;u+=.01)if(BACK(p+u)[0]<.5)n+=.01;assert(n>.95&&n<1.45,'skate: remada apressada ou lenta, '+n.toFixed(2)+' s')}
 // He stretches the leg ahead of the nose before the foot lands.
 for(const p of pushes)assert(lineState(p)[14]-lineState(p)[9]>TIP+.15,'skate: o pé da remada não vai lá na frente');
 // His feet before a trick: they swing from side to side without leaving the deck. For the 360 flip the kicking foot comes back, for the nollie it goes ahead.
 for(const {a,b,kick} of SHUFFLES){let turns=0,dir=0,was=0;for(let c=a;c<b;c+=.01){assert(FRONT(c)[0]===1&&BACK(c)[0]===1,'skate: um pé sai do shape na sambadinha em '+c.toFixed(2));const v=lineState(c)[kick?21:20],d=Math.sign(v-was);if(d&&d!==dir){turns++;dir=d}was=v}assert(turns>=2,'skate: o pé quase não balança antes da manobra')}
 assert(BACK(SHUFFLES[0].b+.1)[1]-BACK(SHUFFLES[0].a)[1]>.13&&FRONT(SHUFFLES[0].b+.1)[1]>FRONT(SHUFFLES[0].a)[1],'skate: os pés não se ajeitam antes do nollie');
 // On the rail the board does the balancing, not the arms.
 {const range=i=>{let a=1e9,b=-1e9;for(let c=RAIL[0]+.25;c<RAIL[1]-.3;c+=.01){const v=lineState(c)[i];a=Math.min(a,v);b=Math.max(b,v)}return b-a};assert(range(12)>.10&&range(11)>.05&&range(13)>.25,'skate: o shape não se ajusta no corrimão');for(const [i,most] of [[11,.12],[12,.25],[13,.45]])assert(range(i)<most,'skate: o shape balança demais no corrimão, valor '+i+' '+range(i).toFixed(3));for(const i of [5,6,7,8])assert(range(i)<.20,'skate: os braços balançam demais no corrimão')}
 assert(FRONT(SHUFFLES[1].a)[1]-FRONT(SHUFFLES[1].b+.1)[1]>.13&&BACK(SHUFFLES[1].a)[1]-BACK(SHUFFLES[1].b+.1)[1]>.10,'skate: os pés não se ajeitam antes do 360 flip');
 for(let i=1;i<LAYERS.length;i++)assert(LAYERS[i].s>LAYERS[i-1].s*1.15,'skate: paralaxe errada em '+LAYERS[i].name);
 // Friends: wheels out of the ground, spins only in the air, and everybody on his own way.
 const flat=(s,say)=>{const at=boardFrame({x:s[9],y:s[10],pitch:s[11],yaw:s[12],roll:s[13]}),low=Math.min(...[-1,1].map(e=>at(e*TRUCK,AXLE,0)[1]-WHEEL));assert(low>-.02,'skate: a roda entra no chão '+low.toFixed(3)+say);if(Math.abs(Math.sin(s[13]/2))>.05||Math.abs(Math.sin(s[12]))>.05)assert(low>.02,'skate: o shape gira encostado no chão'+say)};
 RIDERS.forEach(r=>{let a=1e9,b=-1e9;for(let f=0;f<r.T*30;f++){const t=f/30,p=riderPlace(r,t),q=riderPlace(r,t+1/30);flat(riderState(r,t),' com o amigo '+r.who+' em '+t.toFixed(2)+' s');assert(Math.abs(q.x-p.x)<.14&&Math.abs(q.h-p.h)<.13&&Math.abs(q.lane-p.lane)<.5||r.go,'skate: o amigo '+r.who+' salta em '+t.toFixed(2)+' s');a=Math.min(a,p.go);b=Math.max(b,p.go)}
  assert(r.go?Math.abs(r.go-SPEED)>.5:a<-1&&b>1,'skate: o amigo '+r.who+' anda junto com a câmera')});
 // Sparks fly while the truck grinds, and only then.
 {let lit=0;for(let c=0;c<LINE;c+=.05){w.pose(c,c);const on=c>RAIL[0]&&c<RAIL[1]+GRIT;assert(on||!w.grit.length,'skate: faísca fora do corrimão em '+c.toFixed(2)+' s');if(w.grit.length)lit++}assert(lit>25,'skate: quase não sai faísca do corrimão')}
 // In the half-pipe he turns all the way round while he is in the air: he shows his back, then the side he left with.
 {const faces=[];for(let t=0;t<LAP/2;t+=.02){const p=rampPose(t,1.25,true);if(p.air)faces.push(p.face)}assert(faces[0]>.9&&Math.min(...faces)<-.9&&faces[faces.length-1]>.9,'skate: o 360 do half-pipe não fecha a volta')}
 // The whole film, with its seam.
 const seen=f=>f[4]&&f[0]>-100&&f[0]<W+100,look=t=>{w.pose(t%40,t);return {x:w.lead.x,y:w.lead.y,friends:w.friends.map(f=>f.slice()),crowd:Math.max(0,...w.crowd)}};
 const size=[w.width,w.height],blind=()=>{w.width=w.height=0},sight=()=>{[w.width,w.height]=size};snap(0);blind();
 const near=(a,b,at)=>{assert(Math.hypot(a.x-b.x,a.y-b.y)<62,'skate: o skatista salta'+at);b.friends.forEach((f,i)=>{const g=a.friends[i];if(!seen(f)||!seen(g))return;assert(Math.abs(f[0]-g[0])<46&&Math.abs(f[1]-g[1])<20,'skate: o amigo '+f[2]+' salta'+at);[0,1,2,3,4,10].forEach(e=>assert(Math.abs(f[4][e]-g[4][e])<.24,'skate: o amigo '+f[2]+' muda de pose de repente'+at));flat(f[4],' com o amigo '+f[2]+at)})};
 let a=look(0),alone=0;for(let f=1;f<=2904;f++){const b=look(f/24);near(a,b,' em '+(f/24).toFixed(2)+' s');alone=b.friends.some(seen)?0:alone+1;assert(alone<24*4,'skate: ninguém no fundo em '+(f/24).toFixed(2)+' s');a=b}
 // Clicks at any moment, one or several in a row: somebody answers at once, he pops a kickflip at the next push.
 for(const [t0,...more] of [[10],[13.2],[22],[118.5],[3.1,14,40,85],[27.7,14,40,85]]){
  w.calls=[];w.gestures.length=0;a=look(t0);const base=lineState(t0%LINE);let joy=0,his=0;w.gesture(W*.7,500,t0);
  for(let f=1;f<24*13;f++){const t=t0+f/24,say=' '+(f/24).toFixed(2)+' s depois do clique de '+t0+' s';if(more.includes(f))w.gesture(W*(f*.37%1),500,t);const b=look(t);near(a,b,say);a=b;if(f<72&&(b.crowd>.8||b.friends.some(q=>q[3]>.35)))joy++;const c=t%LINE;if((c>PUSHES[0]+.3&&c<PUSHES[0]+2||c>PUSHES[1]+.3&&c<PUSHES[1]+2)&&w.lead.s[10]>.4){his++;flat(w.lead.s,' com ele,'+say)}}
  assert(joy>3,'skate: a turma não respondeu ao clique de '+t0);assert(his>4,'skate: ele não mandou o kickflip do clique de '+t0)
 }
 w.calls=[];w.gestures.length=0;look(0);sight();snap(0)
};
