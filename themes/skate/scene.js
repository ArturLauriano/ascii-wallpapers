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

 // THE PARK. Curved walls that face us: dark at the top, where they are steep, and sunny at the foot.
 const WAVES=[[242,96,72],[255,176,66],[46,160,156],[232,96,140],[104,74,160],[255,214,110],[60,120,190]];
 const mural=(x,y,w,h,seed)=>{
  const q=rng(seed);for(let i=0;i<5;i++)q();const n=7,o=floor(q()*7),A=.22+.16*q(),B=q()*6;
  for(let i=0;i<n;i++){const top=u=>y+h*(-.42+i/n*1.5+A*sin(u*5+B+i*.35)+.09*sin(u*11+i)),pts=[[x,y+h+4]];for(let k=0;k<=24;k++)pts.push([x+w*k/24,top(k/24)]);pts.push([x+w,y+h+4]);shape(pts,rgb(WAVES[(i+o)%7]),INK,2.4)}
  // Big leaves painted on top.
  if(q()<.75){const X=x+w*(.3+.4*q()),Y=y+h;for(let i=0;i<5;i++){const g=-PI*(.14+.72*i/4),l=h*.86,ex=X+cos(g)*l,ey=Y+sin(g)*l*.95;shape([[X,Y],[X+cos(g-.42)*l*.6,Y+sin(g-.42)*l*.6,ex,ey],[X+cos(g+.42)*l*.6,Y+sin(g+.42)*l*.6,X,Y]],i&1?'rgb(40,140,104)':'rgb(74,176,110)',INK,2.4)}}
 };
 const curved=(w,h)=>fade(0,-h,0,0,[0,'rgb(116,84,146)'],[.45,'rgb(168,112,150)'],[.8,'rgb(232,148,130)'],[1,'rgb(255,186,140)']);
 const shine=(w,h)=>{c.fillStyle=fade(0,-h,0,0,[0,'rgba(60,30,90,.50)'],[.5,'rgba(60,30,90,.10)'],[1,'rgba(255,200,140,.18)']);c.fillRect(0,-h,w,h)};
 const coping=(x0,x1,y)=>{line([[x0,y+4],[x1,y+4]],'rgb(70,46,92)',7);line([[x0,y],[x1,y]],'rgb(255,222,180)',5)};
 const bank=(w,h,seed)=>()=>{
  const top=[[0,0],[34,-h*.16,58,-h],[w-58,-h],[w-34,-h*.16,w,0]];
  shape(top,curved(w,h),INK,4);
  clip(top,()=>{for(const [a,b,s] of w>1500?[[250,470,1],[800,330,2],[1290,430,3]]:[[330,420,4]]){c.save();path([[a,2],[a+50,-h*.4,a+62,-h],[a+b-62,-h],[a+b-50,-h*.4,a+b,2]]);c.closePath();c.clip();mural(a,-h,b,h,seed+s);c.restore();line([[a,2],[a+50,-h*.4,a+62,-h]],INK,3);line([[a+b,2],[a+b-50,-h*.4,a+b-62,-h]],INK,3)}
   shine(w,h);for(let x=190;x<w;x+=215)line([[x,0],[x,-h]],'rgba(60,34,80,.55)',3)});
  coping(60,w-60,-h)
 };
 sprite('bankA',w=>bank(w,164,60)());sprite('bankB',w=>bank(w,164,90)());
 sprite('stairs',()=>{
  const n=6,h=112;shape([[0,0],[0,-h],[150,-h],[420,0]],'rgb(120,84,144)',INK,4);
  for(let i=0;i<n;i++){const x=150+i*45,y=-h+(i+1)*h/n;box(20,y-h/n,x-20+45*0,h/n,i&1?'rgb(176,118,150)':'rgb(160,106,146)');box(20,y-h/n,x-20,5,'rgb(255,200,160)');box(20,y-3,x-20,3,'rgb(70,46,92)')}
  shape([[150,-h-4],[430,-2],[404,0],[150,-h+16]],'rgb(236,160,140)',INK,3);
  // Handrail.
  line([[128,-h-58],[168,-h-58],[430,-52],[430,0]],INK,12);line([[128,-h-58],[168,-h-58],[430,-52],[430,0]],'rgb(120,96,140)',7);line([[128,-h-61],[168,-h-61],[430,-55]],'rgb(255,214,170)',3);line([[150,-h-56],[150,-h]],'rgb(120,96,140)',6);line([[290,-114],[290,-54]],'rgb(120,96,140)',6)
 });
 sprite('wall',w=>{const h=92;box(0,-h,w,h,curved(w,h));c.save();c.beginPath();c.rect(0,-h,w,h);c.clip();mural(40,-h,w-110,h,130);shine(w,h);c.restore();coping(0,w,-h);line([[0,-1],[w,-1]],INK,4)});
 // Quarter pipes seen from the side: the curve is the one motion.js rides.
 const quarter=(side,seed)=>()=>{
  const R=RAMP.r*102,x=u=>side*u,pts=[];for(let i=0;i<=16;i++){const a=i/16*PI/2;pts.push([x(-R*0+R*sin(a)),-(R-R*cos(a))])}
  const body=[...pts,[x(R+128),-R],[x(R+128),0],[x(0),0]];shape(body,curved(0,R),INK,4);
  clip(body,()=>{mural(side>0?70:-360,-R*.92,300,R*.95,seed);c.fillStyle='rgba(50,24,80,.28)';c.fillRect(-400,-R,800,R)});
  // Thickness of the ramp, lit by the sky, and its rail.
  line(pts,INK,15);line(pts,'rgb(214,150,170)',10);line(pts.map(([a,b])=>[a,b-3]),'rgb(255,216,180)',4);line([[x(R),-R],[x(R+128),-R]],INK,12);line([[x(R),-R],[x(R+128),-R]],'rgb(255,216,180)',6);
  for(const u of [40,120])line([[x(R+u),-R],[x(R+u),-R-46]],'rgb(120,96,140)',6);line([[x(R+36),-R-46],[x(R+126),-R-46]],'rgb(214,160,170)',7);oval(x(R),-R-2,8,8,'rgb(255,240,214)')
 };
 // Anchors are at the corner of the sheet cell: the ramp starts where the flat ends.
 sprite('quarterR',()=>quarter(1,201)());sprite('quarterL',()=>quarter(-1,207)());

 // IN THE SHADE. A big old tree behind a painted ledge, where friends sit.
 sprite('tree',()=>{
  const bark=fade(-90,0,90,0,[0,'rgb(58,30,48)'],[.55,'rgb(112,58,54)'],[1,'rgb(224,120,66)']);
  shape([[-78,14],[-58,-120,-62,-260],[-70,-420,-190,-560],[-150,-590],[-40,-470,-16,-430],[10,-520,40,-640],[78,-640],[70,-520,64,-440],[150,-540,330,-600],[338,-572],[180,-500,86,-330],[62,-160,96,14]],bark,INK,5);
  for(const [a,b,d] of [[-30,-60,-250],[0,-90,-330],[26,-30,-210],[44,-220,-380]])line([[a,b],[a-9,(b+d)/2,a+3,d]],'rgb(50,24,42)',5);line([[70,-20],[48,-190,72,-330]],'rgb(255,176,84)',8);
  crown(-230,-650,190,120,71,22,240);crown(250,-680,230,130,77,22,300);crown(-20,-740,250,130,83,22,330);crown(490,-650,150,90,87,20,150);crown(-20,-610,110,50,91,18,60);crown(-330,-560,80,60,95,18,60);crown(420,-560,110,56,97,18,80)
 });
 sprite('ledge',w=>{
  const h=128,W1=740;box(0,-h,W1,h,'rgb(196,130,140)');c.save();c.beginPath();c.rect(0,-h,W1,h);c.clip();mural(0,-h+16,W1,h-16,301);c.fillStyle=fade(0,0,W1,0,[0,'rgba(50,24,80,.45)'],[.5,'rgba(50,24,80,.18)'],[1,'rgba(255,190,120,.10)']);c.fillRect(0,-h,W1,h);c.restore();
  shape([[0,-h],[W1,-h],[W1-14,-h-15],[14,-h-15]],'rgb(255,204,166)',INK,4);box(0,-h,W1,9,'rgb(214,140,140)');line([[0,0],[0,-h]],INK,5);line([[W1,0],[W1,-h]],INK,5);line([[0,0],[W1,0]],INK,5);
  for(const x of [30,54,700,722])for(let i=-1;i<2;i++)line([[x,0],[x+i*9,-24-6*(i===0)]],'rgb(120,150,60)',5)
 });
 sprite('bench',()=>{
  // A planter with a round bush, and a bench beside it.
  crown(-150,-150,120,76,111,17,190);shape([[-256,-96],[-44,-96],[-62,0],[-238,0]],fade(-256,0,-44,0,[0,'rgb(120,62,70)'],[1,'rgb(246,140,92)']),INK,5);box(-262,-104,224,16,'rgb(255,190,140)');line([[-262,-88],[-38,-88]],INK,4);
  for(const y of [-150,-124])box(20,y,250,17,'rgb(206,120,72)');box(8,-84,274,18,'rgb(255,170,104)');line([[8,-65],[282,-65]],INK,5);for(const x of [34,250]){box(x-7,-150,14,150,'rgb(62,44,80)')}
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
