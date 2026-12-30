// Paints the sheet of sprites. Runs only at build time. The same sheet serves the three widths: it always fits in
// the first 1920 pixels of the maps. Inside a sprite the units are pixels of the finished picture, with the origin
// at its anchor, which stands on the ground.
function paintScene(W,make){
 const layers=[0,1,2].map(()=>make(W,H)),r=rng(777);let c;for(let i=0;i<5;i++)r();
 const rnd=(a,b)=>mix(a,b,r()),any=l=>l[floor(r()*l.length)];
 const rgb=(p,k=1,a=1)=>'rgba('+clamp8(p[0]*k)+','+clamp8(p[1]*k)+','+clamp8(p[2]*k)+','+a+')';
 const path=pts=>{c.beginPath();pts.forEach((p,i)=>i?p.length>4?c.bezierCurveTo(...p):p.length>2?c.quadraticCurveTo(...p):c.lineTo(...p):c.moveTo(...p))};
 const shape=(pts,fill,edge,w=4)=>{path(pts);c.closePath();if(fill){c.fillStyle=fill;c.fill()}if(edge){c.strokeStyle=edge;c.lineWidth=w;c.stroke()}};
 const line=(pts,col,w)=>{path(pts);c.strokeStyle=col;c.lineWidth=w;c.stroke()};
 const oval=(x,y,a,b,col,t=0)=>{c.fillStyle=col;c.beginPath();c.ellipse(x,y,a,b,t,0,TAU);c.fill()};
 const box=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(x,y,w,h)};
 const fade=(x0,y0,x1,y1,...s)=>{const g=c.createLinearGradient(x0,y0,x1,y1);s.forEach(([p,col])=>g.addColorStop(p,col));return g};
 const clip=(pts,draw)=>{c.save();path(pts);c.closePath();c.clip();draw();c.restore()};
 const sprite=(name,draw)=>{const [p,x,y,w,h,ax,ay]=SHEET[name];c=layers[p].getContext('2d');c.save();c.beginPath();c.rect(x,y,w,h);c.clip();c.translate(x+ax,y+ay);c.lineCap='round';c.lineJoin='round';draw(w,h);c.restore()};
 const INK='rgb(16,8,24)';

 // CLOUDS: heaps of balls, cream where the sun meets them and violet below.
 const cloud=(half,tall,seed)=>{
  const q=rng(seed);for(let i=0;i<5;i++)q();const balls=[];
  for(let i=0;i<64;i++){const u=q()*2-1,top=tall*pow(1-abs(u),.75)*(.55+.45*cos(u*5+seed)),y=-q()*top;balls.push([u*half,y,(26+58*(1-abs(u)))*(.65+.5*q())*(1-.35*(-y/tall))])}
  balls.sort((a,b)=>a[1]-b[1]);
  for(const [x,y,a] of balls)oval(x,y+4,a*1.12,a*1.0,'rgb(196,108,122)');
  for(const [x,y,a] of balls){const v=sat(-y/tall);c.fillStyle=fade(x-a,y-a,x+a*.3,y+a,[0,rgb(blend([255,170,124],[255,226,168],v))],[.55,rgb(blend([214,104,112],[244,146,112],v))],[1,rgb(blend([128,72,130],[176,92,128],v))]);c.beginPath();c.arc(x,y,a,0,TAU);c.fill()}
  for(const [x,y,a] of balls)if(-y>tall*.22&&q()<.7){c.strokeStyle='rgba(255,240,190,1)';c.lineWidth=9;c.beginPath();c.arc(x,y,a*.88,PI*1.05,PI*1.65);c.stroke()}
  // Flat base that melts into the glow.
  c.globalCompositeOperation='destination-out';const g=c.createLinearGradient(0,-24,0,20);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(1,'rgba(0,0,0,1)');c.fillStyle=g;for(const x of [-half*1.3,0])c.fillRect(x,-24,half*1.3,60);c.globalCompositeOperation='source-over'
 };
 const blend=(a,b,k)=>a.map((v,i)=>mix(v,b[i],k));
 sprite('cloudA',()=>cloud(500,290,31));sprite('cloudB',()=>cloud(290,140,58));
 sprite('wisp',()=>{for(let i=0;i<9;i++){const x=rnd(-300,180),y=rnd(-50,50),l=rnd(90,190);shape([[x,y],[x+l*.5,y-13,x+l,y-24],[x+l*.6,y-2,x,y+5]],any(['rgb(250,150,120)','rgb(255,186,140)','rgb(214,120,130)']))}});

 // THE CITY, hills first. Violet in the haze, with the last sun on the sides that face right.
 const city=(seed,tower)=>()=>{
  const q=rng(seed);for(let i=0;i<5;i++)q();const R=(a,b)=>mix(a,b,q());
  const hill=[[-10,20]];for(let x=0;x<=1920;x+=24)hill.push([x,-62*pow(sin(PI*x/1920),2)*(.7+.3*sin(x*.009+seed))-14]);hill.push([1930,20]);shape(hill,fade(0,-90,0,10,[0,'rgb(150,96,150)'],[1,'rgb(190,112,142)']));
  const block=(x,w,h,k,col)=>{
   box(x,-h,w,h+20,rgb(col,k));box(x+w*.70,-h,w*.30,h+20,rgb([255,176,130],k*.98));box(x-2,-h-5,w+4,6,rgb([244,176,170],k));
   if(q()<.5)box(x+w*.25,-h-15,w*.3,12,rgb(col,k*.9));if(q()<.35)line([[x+w*.4,-h-14],[x+w*.4,-h-34]],rgb(col,k*.8),3);
   for(let Y=-h+12;Y<-8;Y+=15)for(let X=x+6;X<x+w*.70-7;X+=12)box(X,Y,6,8,q()<.16?'rgb(255,224,140)':rgb(col,k*.62));
   for(let Y=-h+12;Y<-8;Y+=15)box(x+w*.76,Y,w*.17,7,rgb([176,96,112],k))
  };
  for(let x=4;x<1890;){const w=R(26,50);block(x,w,R(50,112),.86,[176,110,166]);x+=w+R(-4,14)}
  for(let x=16;x<1850;){const w=R(38,70);block(x,w,R(80,165)*(q()<.3?1.2:.9),.92,[118,76,160]);x+=w+R(20,120)}
  if(tower){const x=1210,y=-62;for(const s of [-1,1])line([[x+s*17,y+10],[x+s*5,y-56],[x,y-140]],'rgb(126,76,140)',5);for(let i=0;i<6;i++){const v=y-4-i*20,a=16-i*2.4;line([[x-a,v],[x+a*.8,v-18]],'rgb(126,76,140)',3);line([[x+a,v],[x-a*.8,v-18]],'rgb(126,76,140)',3)}line([[x-10,y-62],[x+10,y-62]],'rgb(150,92,150)',6)}
 };
 sprite('cityA',city(11,1));sprite('cityB',city(29,0));

 // TREES: clumps of leaves, dark green below and gold on top.
 const leaf=(x,y,a,q,sun)=>{
  const n=9,pts=[];for(let i=0;i<n;i++){const g=i/n*TAU+q()*.4,d=a*(.78+.34*q());pts.push([x+cos(g)*d,y+sin(g)*d*.8])}
  shape(pts,sun>.66?'rgb(250,186,62)':sun>.42?'rgb(170,160,52)':sun>.2?'rgb(74,116,62)':'rgb(34,70,58)')
 };
 const crown=(cx,cy,a,b,seed,size=15,n=230)=>{
  const q=rng(seed);for(let i=0;i<5;i++)q();const l=[];
  for(let i=0;i<14;i++){const g=i/14*TAU;oval(cx+cos(g)*a*.62,cy+sin(g)*b*.58,a*.36,b*.40,'rgb(24,52,50)')}oval(cx,cy,a*.8,b*.8,'rgb(24,52,50)');
  for(let i=0;i<n;i++){const g=q()*TAU,d=sqrt(q());l.push([cx+cos(g)*a*d*.98,cy+sin(g)*b*d*.98,q()])}
  l.sort((p,q)=>q[1]-p[1]);for(const [x,y,k] of l){const v=(cy-y)/b*.5+.5,sun=v*.62+(x-cx)/a*.14+k*.42-.14;leaf(x,y,size*(.7+.5*k),q,sun)}
 };
 sprite('treeA',()=>{box(-12,-90,24,90,'rgb(74,40,44)');crown(-70,-128,150,104,5);crown(84,-150,140,112,9);crown(4,-214,150,110,14)});
 sprite('treeB',()=>{box(-10,-80,20,80,'rgb(74,40,44)');crown(-60,-110,130,92,21);crown(70,-130,124,100,25);crown(0,-196,112,86,33)});
 const palm=(h,lean,seed)=>()=>{
  const q=rng(seed);for(let i=0;i<5;i++)q();const X=lean,Y=-h;
  line([[0,0],[lean*.2,-h*.5,X,Y]],'rgb(64,36,50)',17);line([[4,0],[lean*.2+4,-h*.5,X+3,Y]],'rgb(214,120,76)',5);
  for(let i=0;i<13;i++){
   const g=-PI*1.12+i/12*PI*1.24,l=112*(.86+.2*q()),ex=X+cos(g)*l,ey=Y+sin(g)*l*.62+44*abs(cos(g)),mx=X+cos(g)*l*.55,my=Y+sin(g)*l*.80-20,lit=sin(g)<-.35||cos(g)>.6;
   line([[X,Y],[mx,my,ex,ey]],lit?'rgb(236,170,62)':'rgb(40,84,62)',7);
   for(let k=1;k<9;k++){const t=k/9,x=(1-t)**2*X+2*t*(1-t)*mx+t*t*ex,y=(1-t)**2*Y+2*t*(1-t)*my+t*t*ey,d=26*(1-.5*t);line([[x,y],[x+cos(g)*9-6,y+d]],lit&&k%3?'rgb(150,140,50)':'rgb(44,92,62)',6);line([[x,y],[x+cos(g)*12+6,y+d*.7]],lit?'rgb(220,160,58)':'rgb(36,74,58)',5)}
  }
  oval(X,Y+6,13,12,'rgb(120,70,50)')
 };
 sprite('palmA',palm(392,16,41));sprite('palmB',palm(330,-14,47));
 sprite('flood',()=>{
  box(-7,-470,14,480,'rgb(96,70,112)');box(2,-470,5,480,'rgb(246,176,130)');
  for(const y of [-502,-474]){box(-66,y+20,132,5,'rgb(70,50,86)');for(const x of [-46,0,46]){box(x-20,y-6,40,26,'rgb(70,50,86)');box(x-15,y-2,30,18,'rgb(255,236,196)')}}
 });
 sprite('fence',(w)=>{
  c.globalAlpha=.55;for(let x=-280;x<340;x+=17){line([[x,-226],[x+226,0]],'rgb(116,96,130)',2.6);line([[x+226,-226],[x,0]],'rgb(116,96,130)',2.6)}c.globalAlpha=1;
  box(0,-232,w,9,'rgb(150,124,150)');box(0,-233,w,3,'rgb(255,204,160)');box(0,-118,w,5,'rgb(110,88,124)');for(const x of [0,150]){box(x,-238,11,240,'rgb(122,98,136)');box(x+7,-238,4,240,'rgb(250,186,146)')}
 });

 // THE PARK. Bare concrete and steel, nothing painted on it. The light says what each thing is: tops and treads catch the
 // sun, faces that turn away go violet, and every edge has a steel line.
 const inside=(x,y,w,h,draw)=>{c.save();c.beginPath();c.rect(x,y,w,h);c.clip();draw();c.restore()};
 const steel=(pts,w=5)=>{line(pts.map(([a,b])=>[a,b+4]),'rgb(58,40,78)',w+2);line(pts,'rgb(236,232,238)',w)};
 // Joints between the slabs, and the grey that rain leaves below the edge.
 const joints=(x0,x1,h,step)=>{for(let x=x0+step;x<x1-20;x+=step)line([[x,0],[x,-h]],'rgba(56,34,78,.62)',3.2)};
 const rainMarks=(x0,x1,h,seed)=>{const q=rng(seed);for(let i=0;i<5;i++)q();for(let x=x0+20;x<x1-20;x+=26+70*q()){const w=9+20*q(),l=h*(.25+.55*q());shape([[x,-h],[x+w,-h],[x+w*.7,-h+l],[x+w*.3,-h+l]],'rgba(70,46,92,'+(.14+.16*q())+')')}};
 // The bank: a long wave of concrete that faces us, dark where it is steep and sunny at the foot. It rises in the middle.
 sprite('bank',()=>{
  const w=(BANK.to-BANK.from)*102,h=BANK.h*102,H1=h+36,A=w*.36,B=w*.64,top=[[30,-h],[A-46,-h],[A,-H1],[B,-H1],[B+46,-h],[w-30,-h]],body=[[0,0],[26,-h*.10,30,-h],...top.slice(1),[w-26,-h*.10,w,0]];
  const light=fade(0,-H1,0,0,[0,'rgb(92,84,122)'],[.30,'rgb(126,114,144)'],[.58,'rgb(176,154,160)'],[.82,'rgb(228,198,178)'],[1,'rgb(255,228,196)']);shape(body,light,INK,4);
  clip(body,()=>{rainMarks(0,w,H1,17);joints(30,w,H1,214);
   // Two soft bands where the curve bends, and the sun on the right side of the raised part.
   for(const [y,k] of [[-h*.22,.34],[-h*.50,.16]])line([[0,y],[w,y]],'rgba(255,226,186,'+k+')',4);shape([[B,-H1],[B+46,-h],[B+60,0],[B-10,0]],'rgba(255,196,150,.26)');shape([[A,-H1],[A-46,-h],[A-60,0],[A+10,0]],'rgba(60,34,90,.26)')});
  steel(top,6)
 });
 // The platform, seen from the side: slope, flat top, stairs, and a steel handrail that goes down with them.
 sprite('funbox',()=>{
  const m=v=>(v-FUNBOX.from)*102,h=FUNBOX.h*102,T=m(FUNBOX.top),E=m(FUNBOX.edge),Z=m(FUNBOX.to),n=FUNBOX.steps,sw=(Z-E)/n,body=[[0,0],[T,-h],[E,-h]];
  for(let i=0;i<n;i++){const y=-h+(i+1)*h/(n+1);body.push([E+i*sw,y],[E+(i+1)*sw,y])}body.push([Z,0]);
  shape(body,fade(0,-h,0,0,[0,'rgb(236,212,192)'],[1,'rgb(178,154,162)']),INK,6);
  clip(body,()=>{rainMarks(T-60,E,h,23);for(const x of [T,T+(E-T)/3,T+(E-T)*2/3,E])line([[x,0],[x,-h]],'rgba(56,34,78,.75)',4);c.fillStyle='rgba(60,34,90,.18)';c.fillRect(E,-h,Z-E,h)});
  steel([[4,-3],[T,-h],[E,-h]],6);
  for(let i=0;i<n;i++){const y=-h+(i+1)*h/(n+1);line([[E+i*sw+3,y],[E+(i+1)*sw,y]],'rgb(255,236,206)',7);line([[E+i*sw,y-h/(n+1)+6],[E+i*sw,y]],INK,7);box(E+i*sw+4,y+5,sw-4,7,'rgb(112,98,130)')}
  // Handrail.
  const top=-h-62,low=-62,bar=[[E-46,top],[E,top],[Z+6,low],[Z+44,low]];for(const [x,y0,y1] of [[E-24,top,-h],[E+sw*2.5,top+(low-top)*.49,-h*.5],[Z+22,low,0]]){line([[x,y0],[x,y1]],INK,11);line([[x,y0],[x,y1]],'rgb(168,172,190)',6)}
  line(bar,INK,14);line(bar,'rgb(190,196,212)',9);line(bar.map(([a,b])=>[a,b-2]),'rgb(250,250,255)',4)
 });
 // The low wall at the back closes on itself. Behind some stretches there is a bed of plants.
 const lowWall=green=>()=>{
  const w=WALL*102,h=78;if(green){const q=rng(91);for(let i=0;i<5;i++)q();for(let x=30;x<w-20;x+=15){const l=16+20*q();shape([[x-14,-h+4],[x-6,-h-l*.7,x+4*(q()-.5),-h-l],[x+9,-h-l*.5,x+15,-h+4]],['rgb(52,98,66)','rgb(96,132,62)','rgb(190,160,66)','rgb(38,76,60)'][floor(q()*4)])}}
  box(0,-h,w,h+10,fade(0,-h,0,0,[0,'rgb(94,86,122)'],[1,'rgb(130,114,142)']));inside(0,-h,w,h,()=>rainMarks(0,w,h,37));for(const x of [0,w/3,w*2/3,w])line([[x,0],[x,-h]],'rgba(56,34,78,.7)',4);line([[-10,-h+4],[w+10,-h+4]],'rgb(64,42,86)',7);line([[-10,-h],[w+10,-h]],'rgb(226,204,192)',5);line([[-10,0],[w+10,0]],INK,5)
 };
 sprite('wallA',lowWall(0));sprite('wallB',lowWall(1));
 // Three wide steps to sit on.
 sprite('stand',()=>{
  const w=STEPS.w*102,h=STEPS.h*102,n=3;for(let i=n-1;i>=0;i--){const y=-(i+1)*h/n,a=i*16;box(a,y,w-2*a,h/n+2,fade(0,y,0,y+h/n,[0,'rgb(158,140,156)'],[1,'rgb(104,94,128)']));box(a,y,w-2*a,10,'rgb(255,234,206)');line([[a,y],[a,y+h/n]],INK,4);line([[w-a,y],[w-a,y+h/n]],INK,4);line([[a,y+h/n],[w-a,y+h/n]],INK,4)}
  for(let x=170;x<w-60;x+=170)line([[x,0],[x,-h+4]],'rgba(56,34,78,.5)',3)
 });
 // The ledge on the court: a concrete block with a steel edge.
 sprite('block',()=>{const w=(BLOCK.to-BLOCK.from)*130,h=BLOCK.h*130;box(0,-h,w,h,fade(0,-h,0,0,[0,'rgb(214,190,178)'],[1,'rgb(150,132,150)']));inside(0,-h,w,h,()=>rainMarks(0,w,h,51));for(const x of [w/3,w*2/3])line([[x,0],[x,-h]],'rgba(56,34,78,.7)',4);shape([[0,-h],[w,-h],[w-10,-h-15],[10,-h-15]],'rgb(255,226,194)',INK,4);steel([[0,-h],[w,-h]],6);line([[0,0],[0,-h]],INK,5);line([[w,0],[w,-h]],INK,5);line([[0,0],[w,0]],INK,6)});
 // Quarter pipes seen from the side: the curve is the one motion.js rides. A skin of plywood on a frame of posts and beams.
 const quarter=side=>()=>{
  const R=RAMP.r*102,x=u=>side*u,pts=[],W1=R+128;for(let i=0;i<=16;i++){const a=i/16*PI/2;pts.push([x(R*sin(a)),-(R-R*cos(a))])}
  const body=[...pts,[x(W1),-R],[x(W1),0],[x(0),0]],post=(pts,k=1)=>{line(pts,INK,15);line(pts,rgb([206,138,96],k),9)};shape(body,'rgb(52,32,62)',INK,4);
  clip(body,()=>{for(const u of [R*.46,R*.72,R*.98,R+62,W1-7])post([[x(u),0],[x(u),-R]],u>R?1:.86);for(const y of [-7,-R*.36,-R*.70])post([[x(R*.3),y],[x(W1),y]],.94);line([[x(R+4),-R*.36],[x(W1-10),-R*.70]],'rgb(160,100,84)',7);line([[x(R+4),-8],[x(W1-10),-R*.36]],'rgb(160,100,84)',7)});
  line(pts,INK,19);line(pts,'rgb(232,170,122)',13);line(pts.map(([a,b])=>[a,b-4]),'rgb(255,226,186)',5);line([[x(R),-R],[x(W1),-R]],INK,14);line([[x(R),-R],[x(W1),-R]],'rgb(255,214,172)',8);
  for(const u of [40,120])line([[x(R+u),-R],[x(R+u),-R-46]],'rgb(150,152,172)',6);line([[x(R+36),-R-46],[x(R+126),-R-46]],'rgb(226,226,236)',7);oval(x(R),-R-2,9,9,'rgb(250,250,255)')
 };
 // The floor of the half-pipe, between the two curves.
 sprite('deck',()=>{const w=(RAMP.to-RAMP.from)*102;box(-4,-13,w+8,15,INK);box(-4,-10,w+8,9,'rgb(196,140,108)');box(-4,-11,w+8,5,'rgb(255,226,186)')});
 // Anchors are at the corner of the sheet cell: the ramp starts where the flat ends.
 sprite('quarterR',()=>quarter(1)());sprite('quarterL',()=>quarter(-1)());

 // IN THE SHADE. A big old tree behind a concrete ledge, where friends sit.
 sprite('tree',()=>{
  const bark=fade(-90,0,90,0,[0,'rgb(58,30,48)'],[.55,'rgb(112,58,54)'],[1,'rgb(224,120,66)']);
  shape([[-78,14],[-58,-120,-62,-260],[-70,-420,-190,-560],[-150,-590],[-40,-470,-16,-430],[10,-520,40,-640],[78,-640],[70,-520,64,-440],[150,-540,330,-600],[338,-572],[180,-500,86,-330],[62,-160,96,14]],bark,INK,5);
  for(const [a,b,d] of [[-30,-60,-250],[0,-90,-330],[26,-30,-210],[44,-220,-380]])line([[a,b],[a-9,(b+d)/2,a+3,d]],'rgb(50,24,42)',5);line([[70,-20],[48,-190,72,-330]],'rgb(255,176,84)',8);
  crown(-230,-650,190,120,71,22,240);crown(250,-680,230,130,77,22,300);crown(-20,-740,250,130,83,22,330);crown(490,-650,150,90,87,20,150);crown(-20,-610,110,50,91,18,60);crown(-330,-560,80,60,95,18,60);crown(420,-560,110,56,97,18,80)
 });
 sprite('ledge',()=>{
  const h=128,W1=740;box(0,-h,W1,h,fade(0,0,W1,0,[0,'rgb(116,104,134)'],[.45,'rgb(166,146,156)'],[1,'rgb(232,200,176)']));inside(0,-h,W1,h,()=>{rainMarks(0,W1,h,61);c.fillStyle=fade(0,-h,0,0,[0,'rgba(255,220,180,.10)'],[1,'rgba(60,34,90,.34)']);c.fillRect(0,-h,W1,h)});for(const x of [W1/3,W1*2/3])line([[x,0],[x,-h]],'rgba(56,34,78,.7)',4);
  shape([[0,-h],[W1,-h],[W1-14,-h-15],[14,-h-15]],'rgb(255,228,198)',INK,4);steel([[0,-h+3],[W1,-h+3]],6);line([[0,0],[0,-h]],INK,5);line([[W1,0],[W1,-h]],INK,5);line([[0,0],[W1,0]],INK,5);
  for(const x of [30,54,700,722])for(let i=-1;i<2;i++)line([[x,0],[x+i*9,-24-6*(i===0)]],'rgb(120,150,60)',5)
 });
 sprite('bin',()=>{shape([[-44,-118],[44,-118],[36,0],[-36,0]],fade(-44,0,44,0,[0,'rgb(30,78,96)'],[1,'rgb(84,176,160)']),INK,5);box(-50,-130,100,16,'rgb(110,196,176)');for(const x of [-18,8])line([[x,-108],[x*.85,-10]],'rgb(24,60,80)',5);shape([[-14,-84],[20,-90],[24,-58],[-10,-54]],'rgb(255,214,110)',INK,3)});
 // CLOSE TO THE CAMERA: weeds and leaves that flash by at the bottom.
 const weeds=(seed,col)=>()=>{
  const q=rng(seed);for(let i=0;i<5;i++)q();
  for(let i=0;i<34;i++){const u=q()*2-1,x=u*170,h=(70+100*(1-u*u))*(.6+.5*q()),b=u*50+30*(q()-.5);shape([[x-12,12],[x+b*.3-10,-h*.6,x+b,-h],[x+b*.4+12,-h*.5,x+12,12]],any(col),'rgba(12,8,20,.9)',3)}
 };
 sprite('bushA',weeds(5,['rgb(46,96,66)','rgb(90,130,60)','rgb(236,170,66)','rgb(32,70,60)']));sprite('bushB',weeds(8,['rgb(46,96,66)','rgb(214,96,84)','rgb(120,140,60)','rgb(32,70,60)']));
 return layers
}
