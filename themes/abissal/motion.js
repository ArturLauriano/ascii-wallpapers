// Everything that moves in the reef: routes, bending, choreography, food and bubbles.
// Starting points chosen so that large animals seldom cover one another.
const PHASE={hammer:0.425,ray:0.7917,turtle:0.8667,clown:0.6083,blue:0.5083,horse:0.9917,jelly:0,school:[0.9166,0.7834,0.1666]};
function journeys(L,W){
 const ax=L.archX/W,ay=L.archY-50*L.archS,hx=(L.shipX+470*L.shipS)/W,hy=L.shipY+317*L.shipS;
 return {
  hammer:new Route(W,[[.15,270],[.33,165],[.60,180],[.84,290],[.89,500],[.69,640],[.47,520],[.31,330],[.46,180],[.70,330],[.79,570],[.60,790],[.36,730],[.15,560],[.10,410]],1.25,2.1),
  ray:new Route(W,[[.21,430],[.29,250],[.50,200],[.69,320],[.65,560],[.45,650],[.29,780],[.40,910],[.62,860],[.81,710],[.89,440],[.73,230],[.53,380],[.35,590],[.20,610]],1.15,1.2),
  turtle:new Route(W,[[.80,770],[.62,870],[.42,790],[.25,610],[.30,380],[.50,290],[.70,420],[.85,250],[.93,450],[.76,610],[.54,520],[.39,650],[.51,900],[.71,930]],1.1,1.3),
  clown:new Route(W,[[.29,830],[.50,910],[.75,840],[.87,630],[.71,460],[.52,600],[.36,480],[.19,330],[.33,190],[.57,310],[.67,660],[.47,760],[.24,660],[.17,780]],1.35,1.2),
  blue:new Route(W,[[.65,420],[.83,520],[.88,760],[.68,890],[.46,810],[.26,900],[.13,710],[.27,520],[.47,430],[.35,220],[.16,240],[.21,420],[.42,630],[.59,560],[.53,270],[.75,180],[.86,320]],1.35,1.2),
  horse:new Route(W,[[.11,570],[.16,380],[.30,400],[.40,590],[.55,720],[.71,580],[.63,400],[.46,310],[.33,470],[.27,720],[.15,760]],1.2,2),
  jelly:new Route(W,[[.54,170],[.69,240],[.66,470],[.50,560],[.36,420],[.23,200],[.38,130]],1,2),
  // Each school leaves its opening, tours open water and returns from behind.
  school:[
   new Route(W,[[ax+.07,ay,-170],[ax,ay+5,10],[ax-.075,ay+15,170],[ax-.04,ay+150,180],[ax+.12,ay+190,180],[.40,560,180],[.52,420,180],[.60,250,170],[.47,150,60],[.34,230,-150],[.27,400,-170]],1.5,1,2),
   new Route(W,[[hx+.08,hy-50,-170],[hx,hy,0],[hx-.08,hy+50,170],[.63,660,180],[.74,830,180],[.60,930,180],[.42,780,180],[.40,560,180],[.53,380,170],[.58,200,40],[.68,170,-170],[.82,250,-170],[hx+.13,hy-120,-170]],1.5,1,2),
   new Route(W,[[.54,216,150],[.76,170,150],[.90,300,150],[.80,470,150],[.62,420,150],[.46,620,150],[.27,560,150],[.12,330,150],[.24,150,150],[.40,290,150]],1.5,1,2)]
 }
}
// How each mesh bends. q holds the vertex (x,y,z), its normal (a,b,c) and joint number j.
// wave is the locomotion phase and theta the shared 40-second clock.
const bell=(q,wave)=>{
 const {y,z}=q;let pulse=.915+.137*cos(wave),factor=max(0,-y);
 q.x=q.x*pulse+.15*factor*sin(wave+y*3.5+z);q.z=z*pulse+.10*factor*cos(wave+y*3);if(y>0)q.y=y/pulse
};
const wings=(q,wave)=>{
 const {x,z}=q;let g=abs(z)/1.55,phase=wave-g*1.64+x*1.1,amp=sin(phase)*.57;
 q.y+=g*g*amp;
 q.c-=q.b*(2*g*amp-.94*g*g*cos(phase))*(z>0?1:-1)/1.55;
 if(q.j===4){q.z+=sin(wave+x*3)*.148*(-x-.35);q.y+=sin(wave*2+x*5)*.039}
};
const flippers=(q,wave)=>{
 const {z,b,c,j}=q;if(j!==5&&j!==6)return;
 let sign=z<0?-1:1,g=max(0,abs(z)-.24),sweep=wave-1.15*g+(j===6?2.3:0);
 let rot=.58*sin(sweep)*(j===5?1:.46),cr=cos(rot),sr=sin(rot)*sign;
 q.y+=g*sr*sign;q.z=sign*(g*cr+min(.24,abs(z)));q.x+=g*.264*cos(sweep);
 q.b=b*cr+c*sr;q.c=c*cr-b*sr
};
const arms=(q,wave)=>{
 const {x,y,j}=q;
 if(j>=9){
  // A slow curl runs down every arm, each one out of step with the next.
  const id=(j-9)*12.5,d=max(0,-y-.28),e=d*d/(d+.35),f=wave-d*3.1+id*1.9;
  q.x+=e*(.40*sin(f)+.13*sin(2*f+id));q.z+=e*.26*cos(f);q.y+=e*.17*cos(f+.8)
 }else if(j===2)q.z+=.21*abs(x)*sin(wave*3+y*6);
 else if(y>0){const g=1+.055*sin(wave*2-y*2);q.x*=g;q.z*=g}
};
const crawl=crab=>(q,wave,theta)=>{
 const {x,z,j}=q,side=z<0?-1:1,far=max(0,abs(z)-(crab?.46:.2)),sway=theta*9;
 if(j>=12){q.z+=side*.09*far*sin(sway);q.x+=.24*far*sin(sway+side*.9);q.y+=.12*far*cos(sway)}
 else if(j>=11){q.z+=side*.055*sin(sway+side)*max(0,x);q.y+=.05*sin(sway+side*2)*max(0,x)}
 else if(j>=10){
  const step=wave+(j-10)*16+(side>0?PI:0);
  if(crab){q.z+=.34*far*sin(step);q.y+=.62*far*max(0,cos(step));q.x+=.08*far*sin(sway+j*30)}
  else{q.x+=.24*far*sin(step);q.y+=.34*far*max(0,cos(step))}
 }
};
const MESHES={
 medusa:{deform:bell},manta:{deform:wings},turtle:{deform:flippers},
 horse:{deform:(q,wave)=>{if(q.j===2)q.z+=sin(wave*4)*.128}},
 squid:{deform:arms,solid:true},lobster:{deform:crawl(false),solid:true},crab:{deform:crawl(true),solid:true},
 hammer:{deform:swimWave(.44,2.35),solid:true},shoal:{deform:swimWave(.26,2.9),small:true},
 clown:{deform:swimWave(.39,2.9)},blue:{deform:swimWave(.39,2.9)}
};
// w is the Wallpaper, feed the point last clicked (or null) and a one turn per 40 s.
function pose(w,time,now,feed,a){
  const {models:m,L}=w,{archS,shipS,wide}=L;
  const map=[];
  // Each animal owns a depth lane, so crossings overlap cleanly.
  // Family members share a route: they trail the leader and step aside on vertical stretches.
  const swim=(kind,size,flaps,z,light,elev,food=0,bob=0,kin=null)=>{
   const route=w.routes[kind],p=route.at(time,PHASE[kind]-(kin?kin.trail/route.length:0)),name=kin?kin.name:kind;
   let {x,y,yaw}=p,phase=flaps*a+z*.035,tilt=p.bank,pitch=p.climb*(elev>.7?.1:.34);
   y+=bob*sin(6*a+z);size*=1+(y-540)*.00028;
   if(kin){x+=kin.side*abs(sin(yaw));y+=kin.drop}
   if(kind==='jelly'){yaw=.22*sin(a);tilt=.065*cos(2*a)+.12*cos(p.yaw);pitch=.1*sin(a)}
   if(kind==='horse'){tilt*=.4;pitch*=.35}
   if(feed&&food){
    let dt=now-feed.at,amount=smooth(0,2.7,dt)*(1-smooth(5,9.8,now-feed.last))*food;
    let dx=feed.x-x,dy=feed.y+min(4,dt)*11-y;
    let reach=min(1,1780/max(1,Math.hypot(dx,dy)));
    let want=atan2(dy/.68,dx);
    let goal=yaw+amount*atan2(sin(want-yaw),cos(want-yaw));
    let start=feed.heading[name]??yaw,bound=(now-feed.prev)*3.2;
    yaw=start+max(-bound,min(bound,atan2(sin(goal-start),cos(goal-start))));
    feed.heading[name]=yaw;pitch-=.065*sin(want)*amount;
    x+=amount*dx*reach-size*.72*cos(yaw)*amount;
    y+=amount*dy*reach-size*.47*sin(yaw)*amount;
    phase+=smooth(0,4,dt)*TAU*2
   }
   map.push({kind:name,x,y,size,yaw});
   w.cast(x+22,y+size*.8+62,size*1.76,size*.59,.69);
   w.surface(m[kin?kin.model:kind],x,y,size,yaw,tilt,pitch,phase,z,light,elev)
  };
  if(wide>.3)swim('jelly',62,9,310,1.02,.38,0,9);
  swim('hammer',190+wide*75,20,800,1.09,.77);
  swim('ray',138+wide*50,11,1500,1.17,1.02);
  swim('turtle',162+wide*60,13,2020,1.08,.95,.24);
  swim('blue',66+wide*18,46,2760,1.25,.41,.93,5);
  swim('clown',72+wide*18,50,2940,1.19,.374,1,6);
  const horse=56+wide*16;
  swim('horse',horse,16,2320,1.13,.39,.12,8);
  swim('horse',horse*.93,17,2360,1.13,.39,.12,8,{name:'mate',model:'mate',trail:horse*1.75,side:horse*.9,drop:6});
  for(let i=0;i<4;i++)swim('horse',horse*[.5,.45,.52,.42][i],24+i,2400+i*25,1.22,.39,.12,6,
   {name:'foal'+i,model:i%2?'mate':'horse',trail:horse*(3.6+i*.9),side:horse*[-.5,.7,-.2,.9][i],drop:horse*[.42,-.3,.5,-.1][i]});
  // Bottom dwellers keep to their corners: a squid by the right bank, crustaceans over the arch.
  const settle=(kind,x,y,size,yaw,tilt,pitch,phase,z,light,elev)=>{
   w.cast(x+5,y+size*.3,size*1.5,size*.95,.62);
   w.surface(m[kind],x,y,size,yaw,tilt,pitch,phase,z,light,elev)
  };
  settle('squid',L.squidX+15*sin(a)+6*sin(3*a),L.squidY+10*cos(2*a),86+wide*24,.28*sin(a+.6),.05*sin(2*a),-.22+.07*sin(a),7*a,2490,1.16,.2);
  // The lobster patrols the crest of the arch, turning through the viewer at each end.
  const j=time*TAU/JOURNEY,span=292*archS,lx=L.archX+span*sin(j+.9),dir=smooth(-.22,.22,cos(j+.9)),size=68+wide*24;
  const slope=(w.crest(lx-34)-w.crest(lx+34))/68;
  settle('lobster',lx,max(size*1.12,w.crest(lx)-size*.30),size,PI*(1-dir),0,max(-.4,min(.4,atan2(slope,1)))*(2*dir-1),(lx-L.archX)*.16,110,1.3,.8);
  // The crab scuttles sideways on the sand; its steps follow the distance covered.
  const cx=w.W*(.60+.092*sin(a)),pace=cx*.13;
  settle('crab',cx,1010-3*abs(sin(pace)),58+wide*20,PI/2+.16*cos(a),.05*sin(pace),0,pace,2650,1.25,.5);
  w.positions=map;
  // Followers retrace the leader's wake, loosely spread around it.
  const school=(id,rows,lanes,sz,phase)=>{
   const route=w.routes.school[id],gap=sz*3.1/route.length,lead=route.at(time,phase);
   for(let i=0;i<rows*lanes;i++){
    const lane=i%lanes-(lanes-1)/2,row=floor(i/lanes)+abs(lane)*.45,p=route.at(time,phase-gap*row);
    let x=p.x+sz*.5*sin(i*1.7+3*a)-lane*sz*.7*sin(p.yaw),y=p.y+lane*sz*1.35+sz*.42*cos(i*2.42+4*a);
    if(feed){
     let age=now-feed.at,q=smooth(0,2.8+row*.3,age)*(1-smooth(5.1,9.9,now-feed.last))*smooth(1460,110,Math.hypot(lead.x-feed.x,lead.y-feed.y));
     x=mix(x,feed.x+sz*(2.8+lane)*cos(i*2.33+6*a),q);
     y=mix(y,feed.y+min(age,5.3)*10+sz*2*sin(i*2.33+6*a),q)
    }
    w.surface(m.school[id],x,y,sz*(1+.08*sin(i+a)+p.z*.0005),p.yaw,p.bank*.6,p.climb*.3+.05*cos(i+3*a),a*68+i,p.z+lane*3,.91,.5)
   }
  };
  school(1,4,4,25*shipS,PHASE.school[1]);
  school(0,4,4,24*archS,PHASE.school[0]);
  school(2,wide>.3?5:4,5,21+wide*6,PHASE.school[2])
}
function particles(w,put,a){
  const {time,W}=w;
  const {shipX,shipY,shipS,archX,archY,archS}=w.L;
  for(let h=0;h<3;h++){
   const ox=[archX+64*archS,shipX+399*shipS,.427*W][h];
   const base=[archY-28,shipY+351*shipS,916][h];
   for(let i=0;i<8;i++){
    const f=mod(time*(h===2?4:5)/DURATION+i*.081+h*.3,1);
    const x=ox+sin(19*f+i*4+h)*10+f*42+18*cos(8*f-5*h);
    const y=base-f*405;
    const k=(1-.8*f)*smooth(0,.1,f);
    put(x,y,i%3===2?79:i%2?111:46,126*k,217*k,255*k)
   }
  }
  for(let f of w.gestures){
   let t=w.tick-f.at;
   for(let i=0;i<28;i++){
    let q=i*2.399,e=min(1,t*2),s=(12+i*2.77)*e;
    let y=f.y+s*sin(q)*.67+(i%4?1:-1)*t*(13+i%8*4);
    let k=smooth(6.7+i%3,3,t);
    if(k>0)put(f.x+cos(q)*s+sin(t*3+q)*10,y,i%4?(i%2?42:43):111,255*k,202*k,111*k,true)
   }
   if(t<1.32)for(let i=0;i<40;i++){
    let p=i*TAU/40,k=1-t/1.32;
    put(f.x+cos(p)*(20+93*t),f.y+sin(p)*(12+61*t),46,130*k,221*k,255*k,true)
   }
  }
}
const THEME={layout,models:fauna,routes:journeys,meshes:MESHES,pose,particles};
