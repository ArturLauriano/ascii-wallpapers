// A narrow Japanese street on a rainy night. Runs only at build time and returns far, middle and near planes.
// Far: sky and towers, and below the skyline the light that the wet asphalt reflects (motion.js moves it).
// Middle: the two walls and everything that stands against them, open where there is sky or asphalt.
// Near: empty. People, dog, poles, cloths, lantern and rain are drawn by motion.js.
function paintScene(W,make){
 const L=layout(W),{see,hy,left:WL,right:WR}=L,layers=[],r=rng(4111);let c;for(let i=0;i<5;i++)r();
 const layer=()=>{const v=make(W,H);layers.push(v);c=v.getContext('2d');c.lineCap='round';c.lineJoin='round'};
 const rnd=(a,b)=>mix(a,b,r()),rgb=(p,k=1,a=1)=>'rgba('+clamp8(p[0]*k)+','+clamp8(p[1]*k)+','+clamp8(p[2]*k)+','+a+')';
 const poly=(pts,col)=>{c.fillStyle=col;c.beginPath();pts.forEach((p,i)=>i?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1]));c.closePath();c.fill()};
 const line=(pts,col,w)=>{c.strokeStyle=col;c.lineWidth=w;c.beginPath();pts.forEach((p,i)=>i?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1]));c.stroke()};
 const oval=(x,y,a,b,col,t=0)=>{c.fillStyle=col;c.beginPath();c.ellipse(x,y,a,b,t,0,TAU);c.fill()};
 const fade=(x0,y0,x1,y1,...stops)=>{const g=c.createLinearGradient(x0,y0,x1,y1);stops.forEach(([p,col])=>g.addColorStop(p,col));return g};
 const glow=(x,y,rx,ry,col,a)=>{c.save();c.translate(x,y);c.scale(1,ry/rx);const g=c.createRadialGradient(0,0,0,0,0,rx);g.addColorStop(0,rgb(col,1,a));g.addColorStop(.5,rgb(col,1,a*.36));g.addColorStop(1,rgb(col,1,0));c.fillStyle=g;c.fillRect(-rx,-rx,rx*2,rx*2);c.restore()};
 // A rectangle on a wall. side -1 left, 1 right; out: how far it stands off the wall.
 const wall=(side,z0,z1,y0,y1,col,out=0)=>{const X=side<0?-WL+out:WR-out;poly([see(X,y0,z0),see(X,y0,z1),see(X,y1,z1),see(X,y1,z0)],col)};
 const on=(side,Y,z,out=0)=>see(side<0?-WL+out:WR-out,Y,z);
 const seam=(side,a,b,col,w,out=0)=>line([on(side,a[1],a[0],out),on(side,b[1],b[0],out)],col,w);
 const glyph=(name,x,y,w,h,col,t)=>{for(const s of STROKES[name])line(s.map(p=>[x+p[0]*w,y+p[1]*h]),col,t)};

 // SKY AND TOWERS
 layer();
 c.fillStyle=fade(0,0,0,hy,[0,'rgb(10,14,40)'],[.45,'rgb(18,28,64)'],[.8,'rgb(34,52,100)'],[1,'rgb(60,88,140)']);c.fillRect(0,0,W,hy+4);
 for(let i=0;i<34;i++){c.globalAlpha=rnd(.2,.5);oval(L.vx+rnd(-700,900),rnd(20,360),rnd(70,220),rnd(8,26),i%2?'rgb(48,66,112)':'rgb(8,12,32)')}c.globalAlpha=1;
 // WET ASPHALT: only light. Every lamp and sign leaves a long column under itself.
 c.fillStyle=fade(0,hy,0,H,[0,'rgb(62,92,140)'],[.10,'rgb(36,56,96)'],[.4,'rgb(20,34,62)'],[1,'rgb(10,18,36)']);c.fillRect(0,hy,W,H-hy);
 const column=(x,y0,y1,w,col,a)=>{
  for(let y=y0;y<y1;y+=4){
   const v=(y-y0)/(y1-y0),k=a*min(1,v*9)*pow(1-v,.65)*rnd(.80,1.1),q=w*(.75+.7*v)*rnd(.88,1.1),g=c.createLinearGradient(x-q,0,x+q,0);
   g.addColorStop(0,rgb(col,1,0));g.addColorStop(.3,rgb(col,1,k*.55));g.addColorStop(.5,rgb(col,1.15,k));g.addColorStop(.7,rgb(col,1,k*.55));g.addColorStop(1,rgb(col,1,0));c.fillStyle=g;c.fillRect(x-q,y,q*2,5)
  }
 };
 const AMBER=[255,186,92],PINK=[255,70,170],CYAN=[70,220,250],RED=[255,64,50],shop=z=>see(-WL,0,z);
 for(const z of [5.6,6.3,7.1,7.9,8.7]){const p=shop(z);column(p[0]+34,p[1]+6,H+260,46*7/z,AMBER,.70)}
 {const p=see(L.lantern.X,0,L.lantern.z);column(p[0]+100,p[1]-40,H+200,86,RED,.9)}
 {const p=see(L.lamp.X,0,L.lamp.z);column(p[0]+20,p[1]-20,H-30,30,AMBER,1)}
 for(const s of L.signs){const p=see(s.X,0,s.z);column(p[0]+(s.id==='karaoke'?-30:0),p[1]+4,H+(s.id==='sake'?-60:240),s.id==='karaoke'?52:s.id==='cafe'?48:26,s.id==='sake'?AMBER:s.id==='cafe'?CYAN:PINK,s.id==='sake'?.8:.95)}
 for(const [dx,y0,y1,w,col,a] of [[24,hy+8,1010,13,PINK,.9],[-46,hy+6,900,12,AMBER,.85],[72,hy+6,860,11,CYAN,.8],[118,hy+10,980,15,AMBER,.6],[176,hy+16,1040,17,CYAN,.7],[-98,hy+16,940,14,CYAN,.45]])column(L.vx+dx,y0,y1,w,col,a);
 {const p=see(WR-.7,0,8.1);column(p[0]-20,p[1]+4,H+260,70,[120,190,255],.85)}
 if(W>2200){const p=see(WR-.3,0,5.9);column(p[0]-20,p[1]-10,H+300,80,AMBER,.8)}

 // THE WALLS
 layer();
 // Towers at the end of the street, in the mist.
 const tower=(x,y,w,shade,lit,q)=>{
  poly([[x,y],[x+w,y],[x+w,hy],[x,hy]],rgb([32,54,112],shade));line([[x+1,y],[x+w,y]],rgb([110,150,214],shade),5);line([[x+w-2,y],[x+w-2,hy]],rgb([78,112,176],shade),5);
  for(let Y=y+16;Y<hy-14;Y+=16)for(let X=x+10;X<x+w-12;X+=q)if(r()<lit)poly([[X,Y],[X+8,Y],[X+8,Y+8],[X,Y+8]],r()<.55?'rgb(150,226,255)':'rgb(255,214,140)')
 };
 const T=L.towers||[[24,130,62,.95,.30],[88,250,56,1.15,.32],[160,44,92,1.1,.34],[266,128,84,.95,.28],[352,220,64,1.2,.30]];
 for(const [x,y,w,s,l] of T)tower(L.vx+x-10,y,w,s,l,14);
 line([[L.vx+45,130],[L.vx+45,78]],'rgb(90,110,150)',5);line([[L.vx+196,44],[L.vx+196,18]],'rgb(90,110,150)',5);
 for(let i=0;i<13;i++)tower(L.vx-150+i*37+rnd(-8,8),rnd(330,450),rnd(34,54),rnd(1.1,1.5),.34,12);
 for(let i=0;i<14;i++)poly([[L.vx-420,hy-12*i],[L.vx+560,hy-12*i],[L.vx+560,hy],[L.vx-420,hy]],'rgba(70,112,180,.045)');

 // Left side. Far houses first, then the shop.
 const houses=(side,list)=>{for(const [z0,z1,y,col,k] of list){
  const a=on(side,y,z0),b=on(side,y,z1),x0=a[0],x1=b[0];
  poly([a,b,on(side,0,z1),on(side,0,z0)],fade(x0,0,x1,0,[0,rgb(col,k)],[1,rgb(mix3(col,[52,80,132],sat((z1-8)/46)),k)]));
  poly([on(side,y+.10,z0,.12),on(side,y+.10,z1,.12),on(side,y-.10,z1,.12),on(side,y-.10,z0,.12)],rgb([84,104,150],k));
  for(let z=z0;z<z1;z+=max(.35,z*.05))seam(side,[z,0],[z,y],'rgba(6,8,18,.5)',max(2,22/z))
 }};
 const mix3=(a,b,t)=>a.map((v,i)=>mix(v,b[i],t));
 const lit=(side,z0,z1,y0,y1,col,bars=2,rows=2)=>{
  wall(side,z0-.05,z1+.05,y0-.05,y1+.05,'rgb(26,18,18)',.02);wall(side,z0,z1,y0,y1,rgb(col),.02);
  for(let i=1;i<bars;i++)seam(side,[mix(z0,z1,i/bars),y0],[mix(z0,z1,i/bars),y1],'rgb(40,24,16)',max(2.4,26/z0),.02);
  for(let i=1;i<rows;i++)seam(side,[z0,mix(y0,y1,i/rows)],[z1,mix(y0,y1,i/rows)],'rgb(40,24,16)',max(2.4,26/z0),.02)
 };
 // Mouth of a street between two houses: we see the side of the next house, which faces us.
 const mouth=(side,[z0,z1],y,col,win)=>{
  const X=side<0?-WL:WR,a=see(X,0,z0),b=see(X,0,z1),t=see(X,y,z1),far=a[0]+side*4;
  poly([[far,b[1]],[b[0],b[1]],[b[0],t[1]],[far,t[1]]],fade(b[0],0,far,0,[0,rgb(col,1.1)],[1,rgb(col,.45)]));
  for(let Y=t[1]+14;Y<b[1];Y+=max(7,150/z1))line([[far,Y],[b[0],Y]],'rgba(8,8,20,.45)',2.4);
  line([[b[0],t[1]],[b[0],b[1]]],rgb(col,1.9),max(3,34/z1));
  if(win)for(const [u,v,w,h,k] of win){const p=see(X+side*u,v,z1),q=see(X+side*(u+w),v+h,z1);poly([[p[0],p[1]],[q[0],p[1]],[q[0],q[1]],[p[0],q[1]]],rgb(k));line([[(p[0]+q[0])/2,p[1]],[(p[0]+q[0])/2,q[1]]],'rgb(40,24,16)',4)}
 };
 houses(-1,[[49,60,5.4,[44,60,98],1],[33,45,7.2,[40,52,88],1],[24,33,5.8,[46,54,86],1],[17.4,21,6.4,[52,54,84],1],[13.1,17.4,7.6,[56,50,74],1]]);
 mouth(-1,L.alleys.left[2],5,[50,66,108]);mouth(-1,L.alleys.left[1],5.6,[46,54,92]);mouth(-1,L.alleys.left[0],7.6,[58,54,86]);
 for(const [z0,z1,y0,y1,col] of [[13.6,14.6,3.2,4.3,[214,150,70]],[15,16.6,.9,2,[226,160,84]],[18.4,20,1,2.1,[240,180,100]],[26,28.4,3,4.2,[120,190,220]],[26,29,1,2.2,[250,190,110]],[35,39,1,2.3,[255,170,90]],[35,39,3.4,4.8,[150,200,230]],[47,54,1.2,2.6,[240,180,110]]])lit(-1,z0,z1,y0,y1,col);

 // Right side.
 houses(1,[[49,60,5.8,[44,60,98],1],[32,45,7.4,[42,50,86],1],[24,32,6.2,[50,50,82],1],[16.4,21,7.4,[46,42,72],1],[12.4,16.4,7.2,[70,52,70],1]]);
 mouth(1,L.alleys.right[2],5.4,[50,66,108]);mouth(1,L.alleys.right[1],6,[48,52,90]);mouth(1,L.alleys.right[0],7.2,[72,54,86],[[.30,2.75,.85,1.15,[255,186,96]]]);
 houses(1,[[2,9,9,[62,48,70],1]]);
 for(const [z0,z1,y0,y1,col] of [[17,18.8,1,2.2,[236,170,90]],[25,28,1,2.3,[250,180,100]],[25,28,3.6,4.8,[120,190,220]],[35,39,1,2.4,[255,160,90]],[36,40,3.4,5,[140,200,230]],[49,55,1.2,2.8,[240,180,110]]])lit(1,z0,z1,y0,y1,col);
 // Café: door, a warm window, upper windows and a canopy.
 const {cafe,ramen}=L.doors;
 wall(1,12.45,16.3,0,2.6,'rgb(74,42,30)');for(let z=12.5;z<16.3;z+=.3)seam(1,[z,0],[z,.85],'rgb(30,16,14)',4);
 lit(1,12.65,14.05,.92,2.12,[255,186,98],2,2);wall(1,12.65,14.05,.92,1.2,'rgb(150,88,48)',.03);
 for(let z=12.8;z<14;z+=.42){const p=on(1,1.42,z,.03);oval(p[0],p[1],9,12,'rgb(150,84,44)')}
 wall(1,cafe.z0-.12,cafe.z1+.12,0,2.24,'rgb(34,20,18)');wall(1,cafe.z0,cafe.z1,0,cafe.y,'rgb(255,190,104)');wall(1,cafe.z0,cafe.z1,0,.10,'rgb(120,70,40)');
 poly([on(1,2.86,12.4),on(1,2.86,16.3),on(1,2.48,16.3,.6),on(1,2.48,12.4,.6)],'rgb(40,86,104)');
 for(let z=12.4;z<16;z+=.6)poly([on(1,2.86,z),on(1,2.86,z+.3),on(1,2.48,z+.3,.6),on(1,2.48,z,.6)],'rgb(74,142,150)');
 lit(1,13,14.6,3.5,4.8,[236,160,78],2,2);
 for(const y of [3.2,5.4])seam(1,[3,y],[9,y],'rgb(96,78,104)',9);
 // Light of the signs on the wall behind them.
 {const p=see(L.signs[0].X,2.9,9.2);glow(p[0],p[1],250,300,PINK,.42)}{const p=see(L.signs[1].X,3.4,13.5);glow(p[0]+30,p[1],190,250,CYAN,.38)}
 if(W>2200){
  // Wider screens show one more shop front on the right.
  wall(1,L.edgeR*.8,7.3,0,3,'rgb(66,38,34)');lit(1,max(4.5,L.edgeR+.3),6.9,.8,2.3,[190,116,60],4,2);
  for(let z=max(4.7,L.edgeR+.4);z<6.8;z+=.36){const p=on(1,1.02,z,.05);oval(p[0],p[1],16*5/z,24*5/z,rgb([[220,70,80],[240,200,90],[90,160,90],[200,110,190]][floor(z*7)%4]))}
  poly([on(1,2.95,L.edgeR*.8),on(1,2.95,7.4),on(1,2.55,7.4,.8),on(1,2.55,L.edgeR*.8,.8)],'rgb(120,44,58)');
  for(let z=L.edgeR*.8;z<7.3;z+=.5)poly([on(1,2.95,z),on(1,2.95,z+.25),on(1,2.55,z+.25,.8),on(1,2.55,z,.8)],'rgb(196,150,140)');
  lit(1,4.9,6.6,3.6,5.2,[120,160,190],3,2)
 }

 // THE RAMEN SHOP
 const S=L.shop,z00=L.edgeL*.8;
 wall(-1,z00,S.end,0,9,fade(0,0,see(-WL,0,S.end)[0],0,[0,'rgb(74,42,32)'],[1,'rgb(52,34,44)']));
 for(let z=z00;z<S.end;z*=1.045)seam(-1,[z,3],[z,9],'rgba(14,8,12,.6)',30/z);
 lit(-1,5.6,7.4,4.1,5.9,[255,176,84],4,2);if(W>2200)lit(-1,3.5,4.7,3.6,5.2,[236,150,72],3,2);
 // Boards under the counter.
 for(let z=z00;z<S.end;z*=1.03)seam(-1,[z,0],[z,.82],'rgb(34,18,14)',34/z);
 for(const y of [.06,.80])seam(-1,[z00,y],[S.end,y],'rgb(150,88,48)',9);
 if(W>2200){
  // Paper window next to the kitchen.
  lit(-1,max(3.3,L.edgeL+.15),4.72,.9,2.4,[196,122,62],4,3)
 }
 // Kitchen: warm back wall, shelves with bowls and jars, hanging lamps.
 const k0=on(-1,S.sill,S.z0),k1=on(-1,S.sill,S.z1),x0=k0[0],x1=k1[0],kw=x1-x0;
 c.save();c.beginPath();[on(-1,S.sill,S.z0),on(-1,S.sill,S.z1),on(-1,S.top,S.z1),on(-1,S.top,S.z0)].forEach((p,i)=>i?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1]));c.clip();
 c.fillStyle=fade(0,150,0,600,[0,'rgb(84,38,18)'],[.45,'rgb(112,54,24)'],[1,'rgb(66,30,16)']);c.fillRect(x0,0,kw,700);
 for(let x=x0;x<x1;x+=22)line([[x,0],[x,640]],'rgba(44,18,8,.6)',3);
 for(const [y,h] of [[372,30],[446,26]]){
  line([[x0,y],[x1,y]],'rgb(84,38,14)',8);
  for(let x=x0+14;x<x1-8;x+=rnd(26,36)){const q=r();if(q<.5){poly([[x-11,y-14],[x+11,y-14],[x+6,y-4],[x-6,y-4]],'rgb(236,206,160)')}else poly([[x-8,y-h],[x+8,y-h],[x+8,y-4],[x-8,y-4]],q<.75?'rgb(206,110,44)':'rgb(150,150,96)')}
 }
 glow(x0+kw*.55,330,kw*.7,190,[255,150,64],.38);
 c.restore();
 // Counter, frame and posts.
 poly([on(-1,S.sill+.03,S.z0-.1,.22),on(-1,S.sill+.03,S.z1+.1,.22),on(-1,S.sill-.07,S.z1+.1,.22),on(-1,S.sill-.07,S.z0-.1,.22)],'rgb(214,136,72)');
 for(const z of [S.z0-.12,S.z1+.12,S.end-.1])poly([on(-1,0,z-.10),on(-1,0,z+.10),on(-1,3,z+.10),on(-1,3,z-.10)],'rgb(112,62,38)');
 wall(-1,z00,S.end,S.top,S.top+.14,'rgb(132,74,42)');
 // Door: warm inside, with a short cloth that motion.js draws.
 wall(-1,ramen.z0-.12,ramen.z1+.12,0,ramen.y+.14,'rgb(92,50,32)');wall(-1,ramen.z0,ramen.z1,0,ramen.y,'rgb(236,150,70)');wall(-1,ramen.z0,ramen.z1,0,.08,'rgb(96,52,30)');
 // Eaves: dark tiles with a wet edge. The underside takes the light of the shop.
 const eave=(z)=>[on(-1,3.05,z),on(-1,2.86,z,.72)];
 {const a=eave(z00),b=eave(S.end+.2);poly([a[0],b[0],b[1],a[1]],fade(0,0,b[1][0],0,[0,'rgb(120,66,36)'],[1,'rgb(92,52,36)']))}
 for(let z=z00;z<S.end;z*=1.07)line(eave(z),'rgb(56,30,22)',36/z);
 poly([on(-1,3.55,z00),on(-1,3.55,S.end+.2),on(-1,2.94,S.end+.2,.72),on(-1,2.94,z00,.72)],'rgb(42,54,84)');
 for(let z=z00;z<S.end+.2;z*=1.035)line([on(-1,3.55,z),on(-1,2.96,z,.72)],'rgb(92,116,164)',26/z);
 line([on(-1,2.92,z00,.72),on(-1,2.92,S.end+.2,.72)],'rgb(176,196,228)',7);
 // Kerb on both sides, a thin wet line.
 line([on(-1,.02,z00,.42),on(-1,.02,60,.42)],'rgb(96,110,146)',4);line([on(1,.02,L.edgeR*.8,.42),on(1,.02,60,.42)],'rgb(96,110,146)',4);

 // THINGS AGAINST THE WALLS
 const leaf=(x,y,s,t,col)=>{c.save();c.translate(x,y);c.rotate(t);oval(s*.5,0,s*.56,s*.24,col);line([[0,0],[s*.95,0]],'rgba(200,255,190,.5)',2);c.restore()};
 const pot=(X,z,h,w,col=[156,82,54])=>{const [x,y,s]=see(X,0,z);poly([[x-w*s*.5,y-h*s],[x+w*s*.5,y-h*s],[x+w*s*.38,y],[x-w*s*.38,y]],fade(x-w*s*.5,0,x+w*s*.5,0,[0,rgb(col,.5)],[.45,rgb(col,1.15)],[1,rgb(col,.45)]));line([[x-w*s*.5,y-h*s],[x+w*s*.5,y-h*s]],rgb(col,1.5),max(5,.05*s));return [x,y-h*s,s]};
 const shrub=(X,z,size,seed)=>{const [x,y,s]=pot(X,z,.36,.40),q=rng(seed);q();q();for(let i=0;i<46;i++){const t=-PI/2+(q()-.5)*2.7,d=size*s*sqrt(q()),k=mix(.5,1.3,q());leaf(x+cos(t)*d*.72,y+sin(t)*d*1.05,size*s*.30,t+(q()-.5)*1.4,rgb([72,140,74],k))}};
 shrub(-WL+.36,13.7,.66,7);shrub(-WL+.4,18.6,.7,9);shrub(WR-.42,13.2,.62,12);
 // Vending machine, facing us.
 {const [x,y,s]=see(WR-.62,0,8.15),w=.43*s,h=1.84*s,P=(u,v)=>[x+u*w,y-v*h];
  poly([P(-1,0),P(1,0),P(1,1),P(-1,1)],'rgb(48,74,190)');poly([P(-1.16,.01),P(-1,0),P(-1,1),P(-1.16,.98)],'rgb(28,42,112)');
  poly([P(-.86,.46),P(.70,.46),P(.70,.94),P(-.86,.94)],'rgb(220,244,255)');
  const cans=[[232,60,60],[60,150,90],[240,170,50],[70,110,220],[200,90,170],[240,240,240]];
  for(let j=0;j<3;j++){for(let i=0;i<6;i++)poly([P(-.76+i*.24,.50+j*.15),P(-.60+i*.24,.50+j*.15),P(-.60+i*.24,.60+j*.15),P(-.76+i*.24,.60+j*.15)],rgb(cans[(i*2+j*3)%6]));line([P(-.82,.485+j*.15),P(.66,.485+j*.15)],'rgb(110,150,200)',4)}
  poly([P(-.80,.10),P(.40,.10),P(.40,.20),P(-.80,.20)],'rgb(14,18,46)');poly([P(.50,.24),P(.78,.24),P(.78,.40),P(.50,.40)],'rgb(150,190,255)');oval(...P(.64,.17),6,6,'rgb(255,90,90)');
  line([P(-1,1),P(1,1)],'rgb(130,160,255)',5);glow(x,y-h*.7,w*2.2,h*.5,[130,190,255],.25)}
 if(W>2200){shrub(WR-.5,6.6,.6,19);if(W>3000)shrub(WR-.45,4.9,.6,23)}
 // Bicycle, parked along the counter.
 {const X=-WL+.42,B=(z,y,o=0)=>see(X+o,y,z),zA=5.02,zB=6.02,R=.335,ring=(z,k,col,w)=>line(Array.from({length:41},(_,i)=>B(z+cos(i/40*TAU)*R*k,R+sin(i/40*TAU)*R*k)),col,w);
  for(const z of [zA,zB]){for(let i=0;i<6;i++){const g=i*PI/6;line([B(z+cos(g)*R,R+sin(g)*R),B(z-cos(g)*R,R-sin(g)*R)],'rgb(86,92,116)',2)}ring(z,1,'rgb(36,40,58)',13);ring(z,.98,'rgb(166,178,206)',5);oval(...B(z,R).slice(0,2),7,8,'rgb(220,226,240)')}
  const F='rgb(108,150,178)',hub=[zA,R],rear=[zB,R],crank=[zA+.52,.29],seat=[zA+.70,.78],head=[zA+.16,.80];
  for(const [a,b,w] of [[hub,head,9],[head,[zA+.13,.99],8],[[head[0]+.02,.70],crank,10],[[head[0],.80],[seat[0]-.05,.60],8],[crank,seat,9],[crank,rear,7],[rear,[seat[0]-.03,.62],7]])line([B(...a),B(...b)],F,w);
  oval(...B(...crank).slice(0,2),15,17,'rgb(196,204,222)');line([B(...crank),B(zA+.60,.16)],'rgb(196,204,222)',6);
  line([B(seat[0]-.14,.84),B(seat[0]+.12,.86)],'rgb(196,120,76)',19);
  line([B(zA+.13,.99),B(zA+.14,1.06,.10),B(zA+.30,1.04,.26)],'rgb(206,214,232)',7);line([B(zA+.13,.99),B(zA+.14,1.06,-.10),B(zA+.30,1.04,-.26)],'rgb(206,214,232)',7);
  const b=(z,y)=>B(z,y);poly([b(zA-.32,.94),b(zA+.08,.94),b(zA+.05,.66),b(zA-.26,.66)],'rgb(48,54,72)');
  for(let i=0;i<=5;i++)line([b(zA-.32+i*.08,.94),b(zA-.26+i*.062,.66)],'rgb(176,186,206)',3);for(let j=0;j<=3;j++)line([b(zA-.32+j*.02,.94-j*.093),b(zA+.08-j*.01,.94-j*.093)],'rgb(196,206,226)',3);
  line([B(zB-.16,.72),B(zB+.26,.72)],'rgb(176,186,206)',6)}
 // Hydrangeas at the corner.
 const hydrangea=(X,z,k,seed)=>{
  const q=rng(seed);q();q();const [x,y,s]=pot(X,z,.44,.52);
  for(let i=0;i<64;i++){const t=-PI/2+(q()-.5)*2.9,d=k*s*sqrt(q())*.80,g=mix(.45,1.25,q());leaf(x+cos(t)*d*.85,y+.06*s+sin(t)*d,k*s*.30,t+(q()-.5)*1.5,rgb([48,124,70],g))}
  for(const [u,v,m] of [[-.42,.40,1],[.02,.86,1.05],[.46,.50,1],[-.10,.42,.9],[-.46,.86,.8],[.42,.98,.7]]){
   const cx=x+u*k*s*.86,cy=y-v*k*s*.86,R=k*s*.235*m;
   oval(cx,cy,R*1.08,R*.96,'rgb(44,30,92)');
   for(let i=0;i<44;i++){const t=q()*TAU,d=R*sqrt(q())*.92,X0=cx+cos(t)*d,Y0=cy+sin(t)*d*.9,b=mix(.65,1.25,sat(.6-sin(t)*d/R*.5+(q()-.5)*.4));oval(X0,Y0,R*.17,R*.15,rgb(mix3([120,104,232],[176,130,255],q()),b))}
  }
 };
 if(W>2200)hydrangea(-WL+.30,W<3000?3.72:3.42,.60,61);
 hydrangea(-WL+(W<2200?.05:.22),W<2200?4.42:4.28,.66,53);

 // SIGNS
 for(const s of L.signs){
  const [x,y,k]=see(s.X,s.Y,s.z),w=s.w*k,h=s.h*k,n=s.text.length,X=x-w/2,Y=y-h,lamp=s.id==='sake';
  poly([[X-6,Y-6],[X+w+6,Y-6],[X+w+6,y+6],[X-6,y+6]],'rgb(16,14,26)');poly([[X,Y],[X+w,Y],[X+w,y],[X,y]],lamp?fade(0,Y,0,y,[0,'rgb(255,226,150)'],[1,'rgb(255,190,96)']):rgb(s.back));
  if(!lamp)line([[X+4,Y+4],[X+w-4,Y+4],[X+w-4,y-4],[X+4,y-4],[X+4,Y+4]],rgb(s.ink),7);
  const m=lamp?.10:.17,g=(h-w*m*1.3)/n;
  s.text.forEach((t,i)=>glyph(t,X+w*m,Y+w*m*.75+i*g+g*.04,w*(1-2*m),g*.86,rgb(s.ink,1.05),lamp?7:s.id==='karaoke'?13:10))
 }
 // The walls sink into black at the edges of the screen.
 for(const [a,b] of [[0,W*.07],[W,W*.94]]){c.globalCompositeOperation='source-atop';c.fillStyle=fade(a,0,b,0,[0,'rgba(0,0,0,.45)'],[1,'rgba(0,0,0,0)']);c.fillRect(min(a,b),0,W*.07,H);c.globalCompositeOperation='source-over'}
 layer();
 return layers
}
