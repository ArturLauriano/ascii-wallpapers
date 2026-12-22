// Eagle, elk, running water and drifting clouds.
const models=()=>({bull:elk(true),cow:elk(false),calf:elk(false,true),eagle:eagle(),salmon:salmon(),rider:rider()});
const routes=(L,W)=>({
 eagle:new Route(W,[[.165,185],[.28,160],[.50,165],[.72,190],[.90,180],[.87,265],[.66,250],[.44,205],[.24,215],[.165,215],[.18,145],[.38,245],[.62,185],[.86,165],[.93,230],[.70,175],[.46,165],[.24,170]],.62,2.4)
});
// The engine draws one mesh at a time, so the deformations read the current animal from here.
const NOW={graze:0,step:0,walk:0,flap:0,ear:0,lift:0};
const turn=(q,px,py,t)=>{
 const s=sin(t),k=cos(t),x=q.x-px,y=q.y-py,a=q.a,b=q.b;
 q.x=px+x*k-y*s;q.y=py+x*s+y*k;q.a=a*k-b*s;q.b=a*s+b*k
};
const elkBody=q=>{
 const {j}=q,g=NOW.graze;
 if(j>=20&&j<23){
  const [px,py]=ELK.pivot,[hx,hy]=ELK.poll;
  if(j===22)q.y+=.10*NOW.ear*max(0,abs(q.z)-.08);
  if(j>=21)turn(q,hx,hy,.62*g+NOW.lift);
  // Lowering the neck also stretches it, as the shoulders dip.
  const d=j===20?sat(Math.hypot(q.x-px,q.y-py)/.80):1,s=1+.20*g*d;
  q.x=px+(q.x-px)*s;q.y=py+(q.y-py)*s;turn(q,px,py,-1.86*g*smooth(0,1,d))
 }else if(j>=30&&j<34){
  const i=j-30,phase=NOW.step+[0,PI,PI*1.5,PI*.5][i],hip=i<2?.46:-.66,down=sat((-.1-q.y)/1.05);
  turn(q,hip,-.05,.30*sin(phase)*NOW.walk*down);
  q.y+=.13*max(0,cos(phase))*NOW.walk*down*down
 }else if(j===40)q.z+=.16*NOW.ear*sat((.2-q.y)*5)
};
const wingBeat=(q,wave)=>{
 if(q.j!==50)return;
 const s=q.z<0?-1:1,r=abs(q.z),lag=r*.55;
 // Glide with a shallow V; beat with the tips trailing the shoulders.
 const t=((.13+.05*sin(wave*.5))*(1-NOW.flap)+NOW.flap*(.06+.50*sin(wave-lag)))*(.55+.25*r)+.035*r*r,k=cos(t),h=sin(t);
 q.z=s*r*k;q.y+=r*h;q.x-=.07*r*NOW.flap*cos(wave-lag);
 const b=q.b,c=q.c*s;q.b=b*k+c*h;q.c=s*(c*k-b*h)
};
const saddle=(q,wave,theta)=>{
 if(q.j===60){const d=max(0,.2-q.y);q.x+=.16*d*sin(theta*13);q.z+=.3*d*sin(theta*9)}
 else if(q.j===61)turn(q,.50,.15,-.10*smooth(.2,1,sin(theta*3))-.05*sin(theta*7))
};
// Periodic timelines, in seconds within the 120 s journey.
const during=(t,spans,ramp)=>{let v=0;for(const [a,b] of spans)v=max(v,smooth(a,a+ramp,t)*(1-smooth(b-ramp,b,t)));return v};
const track=(t,keys)=>{
 let v=keys[0][1];for(let i=1;i<keys.length;i++){const [a,p]=keys[i-1],[b,q]=keys[i];if(t>=a)v=mix(p,q,smooth(a,b,t))}return v
};
// Every elk has its own meals, walks and turns: x is in body lengths, face 1 looks left.
const HERD=[
 {mesh:'bull',meals:[[5,23],[33,50],[70,87],[98,114]],x:[[24,0],[31,-.95],[60,-.95],[68,0],[120,0]],face:[[52,1],[58,0],[89,0],[95,1]]},
 {mesh:'cow',meals:[[13,30],[43,62],[77,93],[103,117]],x:[[32,0],[38,-.6],[70,-.6],[75,0],[120,0]],face:[[64,1],[69,0],[95,0],[100,1]]},
 {mesh:'cow',meals:[[1,14],[21,40],[56,74],[79,91]],x:[[41,0],[50,1.0],[94,1.0],[102,0],[120,0]],face:[[15,1],[20,0],[91,0],[94,1]]},
 {mesh:'calf',meals:[[8,17],[27,35],[49,66],[84,97],[107,118]],x:[[18,0],[25,-1.0],[41,-1.0],[48,0],[120,0]],face:[[36,1],[40,0],[69,0],[75,1]]}
];
function pose(w,time,now,feed,a){
 const {L,models:m}=w,t=mod(time,JOURNEY);
 // A click makes the herd look up for a few seconds.
 let alert=0;
 for(const g of w.gestures)if(!inRiver(L,g)&&!inSky(L,g))alert=max(alert,smooth(0,.9,now-g.at)*(1-smooth(5,9,now-g.at)));
 HERD.forEach((e,i)=>{
  const [x0,foot,size]=L.herd[i],x=x0+track(t,e.x)*size,face=track(t,e.face);
  const speed=abs(track(mod(t+.2,JOURNEY),e.x)-track(mod(t-.2,JOURNEY),e.x))/.4;
  const meal=during(t,e.meals,2.4)*(1-alert);
  NOW.graze=meal*(1+.035*sin(a*(17+i*2)+i));NOW.walk=sat(speed*9);NOW.step=(x-x0)/size*7.5;
  NOW.ear=pow(max(0,sin(a*(3+i)+i*2)),6)*sin(a*52);NOW.lift=.10*sin(a*(2+i)+i)*(1-meal)+.12*alert;
  const yaw=PI*face+(face>.5?-1:1)*.16,y=foot-1.13*size;
  w.cast(x,foot-2,size*1.5,size*.24,.75);w.cast(x,y,size*1.7,size*1.25,.36);
  const hx=x-(face*2-1)*size*1.12,hy=y-size*.80*(1-meal)+size*.72*meal;w.cast(hx,hy,size*.92,size*.72,.80);
  if(!i)w.cast(x-(face*2-1)*size*.95,y-size*1.25*(1-meal)+size*.5*meal,size*.95,size*1.05,.45);
  w.surface(m[e.mesh],x,y,size,yaw,0,0,0,900+300*i*(i?-.5:1)+(i?0:900),1.02,.13)
 });
 salmonJumps(w,now,a);
 flight(w,time,now,a);
 horseman(w,a)
}
// Calls the eagle: a click in the upper half sends it there, it circles once and rejoins its route.
const inSky=(L,g)=>g.y<H*.5&&!inRiver(L,g);
function eagleAt(w,time,now){
 const p=w.routes.eagle.at(time),c=w.call;if(!c)return {x:p.x,y:p.y,rush:0};
 const t=now-c.at,go=smooth(0,c.go,t),back=smooth(c.go+c.stay,c.go+c.stay+c.back,t),u=max(0,t-c.go*.8)*TAU/c.stay;
 const x=c.x+74*sin(u)*go,y=c.y-26*(1-cos(u))*go;
 return {x:p.x+mix(mix(c.dx,x-p.x,go),0,back),y:p.y+mix(mix(c.dy,y-p.y,go),0,back),rush:sat(t*2)*(1-smooth(c.go+c.stay+c.back*.8,c.go+c.stay+c.back,t))}
}
function flight(w,time,now,a){
 for(const g of w.gestures)if(inSky(w.L,g)&&g!==w.heard){
  const from=eagleAt(w,time,now),p=w.routes.eagle.at(time),y=max(125,min(430,g.y)),far=Math.hypot(g.x-from.x,y-from.y);
  w.heard=g;w.call={x:g.x,y,at:g.at,dx:from.x-p.x,dy:from.y-p.y,go:max(1.5,min(5.5,far/400)),stay:3.4,back:5};
  if(w.course===undefined)w.course=p.yaw
 }
 if(w.call&&(now-w.call.at>w.call.go+w.call.stay+w.call.back+2||now<w.call.at))w.call=undefined;
 const route=w.routes.eagle.at(time),e=eagleAt(w,time,now);let head=route.yaw,bank=route.bank,climb=route.climb;
 if(w.call){
  // Off the route, the course follows the real motion and turns at a limited rate.
  const f=eagleAt(w,time-.12,now-.12),n=eagleAt(w,time+.12,now+.12),vx=n.x-f.x,vy=n.y-f.y,end=smooth(0,2,now-w.call.at-w.call.go-w.call.stay-w.call.back);
  const want=mix(0,1,1-end)>.02?atan2(vy*.62,vx):route.yaw,step=max(0,min(.2,now-(w.beat??now)))*2.6,d=atan2(sin(want-w.course),cos(want-w.course)),turnBy=max(-step,min(step,d));
  w.course+=turnBy;head=w.course;bank=max(-.42,min(.42,d*.5));climb=-vy/(Math.hypot(vx,vy)+1)
 }else w.course=route.yaw;
 w.beat=now;
 const size=80+w.L.wide*18,yaw=atan2(.62+.30*sin(head),cos(head));
 // Mostly beating, with a short glide in every eight seconds.
 NOW.flap=max(e.rush,sat(.30+smooth(-.75,-.1,sin(a*5))+.7*max(0,climb)));
 // A soft dark halo keeps the bird readable over bright clouds and snow.
 w.cast(e.x,e.y,size*2.1,size*1.5,.9);
 w.eagle=e;
 w.surface(w.models.eagle,e.x,e.y-6*sin(a*42)*NOW.flap,size*(1+(e.y-200)*.0006),yaw,bank*.8+.10*sin(3*a),climb*.3+.05,a*42,3000,1.02,.60)
}
// The horseman watches the valley from the rim. His feet follow the painted edge of the mesa.
function horseman(w,a){
 const {W,L}=w,size=37+5*L.wide,x=W*.058,n=W/3;
 if(w.rim===undefined){
  let y=1e9;for(let d=-6;d<=6;d+=3){const i=floor((x+d*size/7)/3);let j=20;while(j<120&&w.planes[1][(j*n+i)*4+3]<150)j++;y=min(y,j*4)}w.rim=y
 }
 const y=w.rim+3-1.1*size;
 w.cast(x,y-size*.3,size*2.1,size*2.2,.88);
 w.surface(w.models.rider,x,y,size,.10,0,0,0,700,1.32,.06)
}
// A click on the water makes a salmon leap there, sized by its distance from the viewer.
const LEAP=1.55;
const inRiver=(L,g)=>g.y>HORIZON+45&&abs(g.x-L.riverMid(g.y))<L.riverHalf(g.y)*.93;
// Every click draws its own direction, reach and height, keeping both ends of the arc in the water.
function plan(L,g){
 if(g.jump)return g.jump;
 const r=rng(floor(g.x*13+g.y*131+g.at*977)|0);r();r();
 const size=(25+.088*(g.y-HORIZON))*(.86+.28*r()),wet=(x,y)=>y<H+10&&abs(x-L.riverMid(y))<L.riverHalf(y)*.88;
 let best=null;
 for(let n=0;n<26&&!best;n++){
  const dir=r()<.5?-1:1,reach=size*mix(1.5,3.4,r())*(n<16?1:.45),fall=size*mix(-.75,.95,r())*(n<16?1:.4),x0=g.x-dir*reach*.35,y0=g.y-fall*.35,x1=x0+dir*reach,y1=y0+fall;
  if(wet(x0,y0)&&wet(x1,y1))best={size,dir,reach,x0,y0,x1,y1}
 }
 if(!best){const dir=g.x>L.riverMid(g.y)?-1:1,reach=size*1.1;best={size,dir,reach,x0:g.x,y0:g.y,x1:g.x+dir*reach,y1:g.y}}
 best.high=size*mix(1.7,2.9,r());best.twist=mix(-.5,.5,r());return g.jump=best
}
function leap(L,g,now){
 const j=plan(L,g),u=(now-g.at-.12)/LEAP,water=mix(j.y0,j.y1,u);
 return {...j,u,water,x:mix(j.x0,j.x1,u),y:water-j.high*4*u*(1-u)+j.size*.35,pitch:atan2(j.high*4*(1-2*u)-(j.y1-j.y0),j.reach)}
}
function salmonJumps(w,now,a){
 for(const g of w.gestures){
  if(!inRiver(w.L,g))continue;
  const f=leap(w.L,g,now);if(f.u<0||f.u>1)continue;
  w.cast(f.x,f.y,f.size*1.9,f.size*1.35,.96);
  w.surface(w.models.salmon,f.x,f.y,f.size,f.dir>0?.22+f.twist*.6:PI-.22-f.twist*.6,f.twist,f.pitch,(now-g.at)*17,2500,1.25,.12);
  // Whatever is still under the surface stays hidden.
  const C=w.width,R=w.height,j0=Math.ceil(f.water*R/H),i0=max(0,floor((f.x-f.size*1.6)*C/w.W)),i1=min(C,Math.ceil((f.x+f.size*1.6)*C/w.W));
  for(let j=j0;j<min(R,j0+floor(f.size*2.4*R/H));j++)for(let i=i0;i<i1;i++){const k=i+j*C;if(w.depth[k]>2350&&w.depth[k]<2650){w.rgb[k]=0;w.depth[k]=-1e7}}
 }
}
// Runs between lighting and lettering: colours the cells where the painted sky and river are black.
function prepare(w){
 const {cols:C,rows:R,W,L}=w,cloud=lattice(71,16,32),veil=lattice(72,32,64),water=lattice(73,64,64),fine=lattice(74,64,64);
 const sky=[],river=[],crowns=[],grass=[];
 for(let j=0;j<R;j++)for(let i=0;i<C;i++){
  const x=(i+.5)*W/C,y=(j+.5)*H/R,k=i+j*C;
  const lift=L.roots(x)-y;
  if(x>W*.49&&lift>4)crowns.push({k,i,j,x,amp:22*pow(lift/560,1.12)});
  if(x>L.right(y)+20&&lift<-14)grass.push({k,x,y});
  if(y<HORIZON+4)sky.push({k,x,y});
  else{
   const h=L.riverHalf(y),u=(x-L.riverMid(y))/h;
   if(abs(u)<1.02){const d=y-HORIZON;river.push({k,x,y,u,d,s:25*Math.log(6+.04*d),q:(x-L.riverMid(y))/(15+.15*d)})}
  }
 }
 return {cloud,veil,water,fine,sky,river,crowns,grass}
}
// Wind: crowns lean with height while the roots stay put, and gusts brush the meadow.
// Crowns are resampled between map pixels, so they glide instead of jumping by a letter.
function wind(w,S,a,turnT){
 const {raw,shade,shadow,noise,planes:[back,trees],W,cols:C,rows:R}=w,SX=W/3,SY=H/4,sw=SX/C,sh=SY/R;
 for(const {k,i,j,x,amp} of S.crowns){
  const q=k*4;if(raw[q+3]<5||raw[q+3]===7||raw[q+3]===8)continue;
  const lean=amp*(.22+.62*sin(5*a-x*.0042)+.30*sin(11*a-x*.0085))/3;
  let r=0,g=0,b=0,cover=0;
  for(let s=0;s<4;s++){
   const X=sw*(i+.25+.5*(s&1)),row=min(SY-1,(sh*(j+.25+.5*(s>>1)))|0)*SX,v=(row+min(SX-1,X|0))*4;
   const at=max(0,min(SX-2,(X|0)-lean)),x0=floor(at),f=at-x0,m=(row+x0)*4,n=m+4,A=trees[m+3]/255*(1-f),B=trees[n+3]/255*f,o=1-A-B;
   r+=back[v]*o+trees[m]*A+trees[n]*B;g+=back[v+1]*o+trees[m+1]*A+trees[n+1]*B;b+=back[v+2]*o+trees[m+2]*A+trees[n+2]*B;cover+=A+B
  }
  const layer=cover>.84?6:5,l=(layer===5?.63+.13*noise[k]:1.02)*.25*shadow[k];
  raw[q]=clamp8(r*l);raw[q+1]=clamp8(g*l);raw[q+2]=clamp8(b*l);raw[q+3]=layer;shade[k]=max(raw[q],raw[q+1],raw[q+2])
 }
 for(const {k,x,y} of S.grass){
  const q=k*4;if(raw[q+3]!==6&&raw[q+3]!==8||raw[q+1]<raw[q]*.72)continue;
  const v=.80+.52*smooth(.34,.74,S.veil(x/150-64*turnT,y/64+.3*sin(x*.006)));
  raw[q]=clamp8(raw[q]*v);raw[q+1]=clamp8(raw[q+1]*v);raw[q+2]=clamp8(raw[q+2]*v);shade[k]=max(raw[q],raw[q+1],raw[q+2])
 }
}
function ambient(w,a){
 const S=w.valley||(w.valley=prepare(w)),{raw,shade,L}=w,turnT=w.tick/JOURNEY;
 const set=(k,r,g,b)=>{const q=k*4,f=dim[k];raw[q]=clamp8(r*f);raw[q+1]=clamp8(g*f);raw[q+2]=clamp8(b*f);shade[k]=max(raw[q],raw[q+1],raw[q+2])};
 const open=k=>raw[k*4+3]===5&&shade[k]<3,dim=w.shadow;
 wind(w,S,a,turnT);
 const {sunX,sunY}=L,drift=16*turnT,drift2=32*turnT;
 for(const {k,x,y} of S.sky){
  if(!open(k))continue;
  // Long flat clouds. The noise repeats every 16 cells, exactly one lap per journey.
  const f=.62*S.cloud(x/178-drift,y/46+.4*sin(x*.002))+.38*S.veil(x/74-drift2,y/19+5);
  const band=smooth(20,130,y)*(1-.55*smooth(330,480,y)),c=smooth(.47,.76,f+.05*band)*band;
  const dx=(x-sunX)/620,dy=(y-sunY)/230,glow=exp(-(dx*dx+dy*dy)*1.5),near=exp(-dx*dx*.35),dusk=exp(-(((y-400)/150)**2))*(1-glow);
  const away=Math.hypot(x-sunX,(y-sunY)*1.02),disc=smooth(52,46,away),core=smooth(50,14,away),halo=exp(-((away/92)**2));
  const low=smooth(90,430,y),v=c*(.62+.36*near),white=c*c*c*(104-30*low);
  set(k,v*mix(176,255,low)+glow*112+halo*90+dusk*34+white*.62,v*mix(92,122,low)+glow*44+halo*74+dusk*12+white*.86,v*mix(190,88,low)+glow*22+halo*34+dusk*40+white*.72);
  // The sun is set in the dense alphabet, almost white at its centre.
  if(disc>.4){set(k,255,mix(232,254,core),mix(138,236,core));raw[k*4+3]=6}
 }
 for(const {k,x,y,u,d,s,q} of S.river){
  if(!open(k))continue;
  // The current comes towards the viewer; 64-cell noise laps four and six times per journey.
  const f=.6*S.water(q+.35*sin(s*.9+3*a),s-256*turnT)+.4*S.fine(q*2.3+7,s*1.8-384*turnT);
  const crest=smooth(.50,.78,f),edge=smooth(.72,1,abs(u));
  const path=exp(-(((x-sunX+d*.42)/(46+d*.27))**2)),cliff=smooth(.1,-.9,u);
  const spark=smooth(.60,.74,f)*path;
  let r=30+crest*(92+130*cliff),g=60+crest*(140-20*cliff),b=104+crest*(160-80*cliff);
  r+=path*(104+crest*120)+spark*60;g=g*(1-.35*path)+path*(40+crest*72)+spark*60;b=b*(1-.86*path)+path*crest*30+spark*20;
  const cap=smooth(.62,.80,f)*(150+60*path)+smooth(.80,.97,S.fine(q*1.4+31,s*2.6-512*turnT))*150,foam=edge*smooth(.42,.62,f)*170+cap,far=mix(.72,1,smooth(0,200,d));
  set(k,(r+foam)*far,(g+foam)*far,(b+foam)*far)
 }
}
// Clicks answer at once: rings and spray on the water, a ripple of light on land.
function particles(w,put){
 for(const g of w.gestures){
  const t=w.tick-g.at,wet=inRiver(w.L,g);
  if(wet){
   const {size,x0,y0,x1,y1}=plan(w.L,g);
   for(const [t0,x,line] of [[0,x0,y0],[LEAP+.05,x1,y1]]){
    const e=t-t0;if(e<0||e>1.7)continue;
    for(let r=0;r<2;r++)for(let i=0;i<30;i++){
     const u=i*TAU/30,d=size*(.35+1.5*max(0,e-r*.25)),k=sat(1-e/1.7);
     put(x+cos(u)*d,line+sin(u)*d*.30,i%2?45:126,215*k,240*k,255*k,true)
    }
    for(let i=0;i<16;i++){
     const v=(i-7.5)/7.5,up=size*(2.6+1.5*cos(i*2.4)),y=line-up*e+size*4.6*e*e;
     if(y<line+3)put(x+v*size*1.7*e*(1+.3*sin(i*5)),y,i%3?39:111,255,255,255,true)
    }
   }
  }else if(t<1.6)for(let r=0;r<2;r++)for(let i=0;i<44;i++){
   const u=i*TAU/44,d=18+110*max(0,t-r*.22),k=sat(1-t/1.6)*(r?.6:1);
   put(g.x+cos(u)*d,g.y+sin(u)*d*.62,i%3?46:43,255*k,206*k,120*k,true)
  }
 }
}
const THEME={
 layout,models,routes,pose,ambient,particles,
 meshes:{elk:{deform:elkBody,solid:true},eagle:{deform:wingBeat,solid:true},salmon:{deform:swimWave(.5,2.6),solid:true},rider:{deform:saddle,solid:true}},
 frontZ:2600,
 light:{shafts:0,caustics:0,horizon:0,sway:1.3,shimmer:.3},
 dust:{density:0}
};
