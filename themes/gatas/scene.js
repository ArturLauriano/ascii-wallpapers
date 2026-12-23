// Living room on Christmas night. Runs only at build time and returns far, middle and near planes.
// The room is in the middle plane and the sofa in the near one, so cats can run behind it.
// Bulbs are not painted here: motion.js lights them on every frame.
function paintScene(W,make){
 const L=layout(W),{tree,sofa}=L,layers=[],r=rng(4711);let c;for(let i=0;i<5;i++)r();
 const layer=()=>{const v=make(W,H);layers.push(v);c=v.getContext('2d');c.lineCap='round';c.lineJoin='round'};
 const rgb=(p,k=1)=>'rgb('+clamp8(p[0]*k)+','+clamp8(p[1]*k)+','+clamp8(p[2]*k)+')',rnd=(a,b)=>mix(a,b,r()),any=list=>list[floor(r()*list.length)];
 const box=(x,y,w,h,col,k)=>{c.fillStyle=Array.isArray(col)?rgb(col,k):col;c.fillRect(x,y,w,h)};
 const poly=(pts,col)=>{c.fillStyle=col;c.beginPath();pts.forEach((p,i)=>i?c.lineTo(...p):c.moveTo(...p));c.closePath();c.fill()};
 const line=(pts,col,w)=>{c.strokeStyle=col;c.lineWidth=w;c.beginPath();pts.forEach((p,i)=>i?c.lineTo(...p):c.moveTo(...p));c.stroke()};
 const oval=(x,y,a,b,col,t=0)=>{c.fillStyle=col;c.beginPath();c.ellipse(x,y,a,b,t,0,TAU);c.fill()};
 const fade=(x0,y0,x1,y1,...stops)=>{const g=c.createLinearGradient(x0,y0,x1,y1);stops.forEach(([p,col])=>g.addColorStop(p,col));return g};
 const glow=(x,y,rad,col,a)=>{const g=c.createRadialGradient(x,y,0,x,y,rad),[R,G,B]=col;g.addColorStop(0,`rgba(${R},${G},${B},${a})`);g.addColorStop(.5,`rgba(${R},${G},${B},${a*.34})`);g.addColorStop(1,`rgba(${R},${G},${B},0)`);c.fillStyle=g;c.fillRect(x-rad,y-rad,rad*2,rad*2)};
 layer();c.fillStyle='#000';c.fillRect(0,0,W,H);

 // MIDDLE PLANE. Dim plaster wall, so that lit things and cats stand out.
 layer();
 box(0,0,W,FLOOR,fade(0,0,0,FLOOR,[0,'rgb(16,12,12)'],[.12,'rgb(40,30,27)'],[1,'rgb(62,47,41)']));
 box(0,0,W,30,'rgb(6,5,6)');box(tree.x*.62,30,W,7,'rgb(66,50,42)');
 for(let x=W<2200?1420:W*.42;x<W;x+=W<2200?900:760){oval(x,17,26,6,'rgb(255,226,170)');glow(x,60,230,[255,170,90],.16)}
 // Side wall on the left, with marble veins.
 const corner=tree.x*.60;
 poly([[0,0],[corner,30],[corner,FLOOR],[0,FLOOR+60]],fade(0,0,corner,0,[0,'rgb(34,26,25)'],[1,'rgb(70,52,43)']));
 for(const [pts,w] of [[[[0,60],[60,20],[96,90],[150,128]],9],[[[0,208],[48,150],[70,96]],11],[[[0,330],[80,270],[160,214],[corner,180]],7],[[[20,440],[90,400],[corner,392]],5]])line(pts,'rgb(24,17,17)',w);
 glow(corner*.55,220,260,[255,160,70],.22);
 line([[corner,30],[corner,FLOOR]],'rgb(20,15,15)',5);

 // Shelves with books, pictures, a menorah and a basket.
 const SPINES=[[206,40,44],[52,58,70],[224,120,44],[62,96,150],[232,214,180],[150,30,40],[60,120,104],[236,176,60],[120,84,130],[200,196,190]];
 const books=(x,y,w,h)=>{for(let q=x;q<x+w-8;){const t=rnd(10,17),k=rnd(.74,1),col=any(SPINES);box(q,y-h*k,t-3,h*k,rgb(col,.80));box(q,y-h*k*.72,t-3,6,rgb(col,1.25));q+=t}};
 const pile=(x,y,w,n)=>{for(let i=0;i<n;i++){const d=rnd(0,10);box(x+d*.5,y-(i+1)*11,w-d,8,rgb(any(SPINES),.9))}};
 const picture=(x,y,w,h,edge)=>{box(x,y-h,w,h,rgb(edge));box(x+7,y-h+7,w-14,h-14,'rgb(120,84,64)');oval(x+w*.38,y-h*.46,w*.10,h*.13,'rgb(236,190,150)');oval(x+w*.62,y-h*.46,w*.10,h*.13,'rgb(214,160,120)');box(x+w*.26,y-h*.33,w*.48,h*.16,'rgb(150,60,60)')};
 const menorah=(x,y)=>{const g='rgb(255,196,74)';for(let i=1;i<=4;i++){c.strokeStyle=g;c.lineWidth=5;c.beginPath();c.ellipse(x,y-54,i*10.5,i*7+5,0,0,PI);c.stroke()}line([[x,y-4],[x,y-66]],g,6);box(x-19,y-7,38,7,g);for(let i=-4;i<=4;i++)box(x+i*10.5-3.5,y-(i?64:73),7,8,'rgb(255,236,170)')};
 L.shelves.forEach(([x0,x1],n)=>{
  const w=x1-x0,rows=[60,160,256,346,434,526],wood=k=>rgb([150,122,102],k);
  box(x0,44,w,FLOOR-44,fade(x0,0,x1,0,[0,'rgb(26,19,18)'],[1,'rgb(44,32,28)']));
  box(x0,44,w,10,wood(.75));box(x0,44,9,FLOOR-44,wood(.6));box(x1-9,44,9,FLOOR-44,wood(.7));
  const at=(k)=>x0+w*k;
  for(let i=1;i<6;i++){box(x0,rows[i],w,11,wood(1));box(x0,rows[i]+11,w,8,'rgb(12,9,10)')}
  box(x0,rows[5]+58,w,16,wood(.55));
  if(!n){
   pile(at(.10),rows[1],w*.24,3);books(at(.40),rows[1],w*.56,76);
   picture(at(.08),rows[2],w*.17,54,[34,28,30]);menorah(at(.47),rows[2]);picture(at(.70),rows[2],w*.23,46,[226,206,176]);
   box(at(.10),rows[3]-54,w*.15,54,'rgb(150,146,144)');picture(at(.32),rows[3],w*.20,52,[190,150,96]);books(at(.60),rows[3],w*.36,58);
   pile(at(.12),rows[4],w*.27,4);books(at(.46),rows[4],w*.50,58);
   books(at(.42),rows[5],w*.54,62);
   // Wicker basket.
   const X=at(.80),Y=FLOOR-8;poly([[X-28,Y-40],[X+28,Y-40],[X+22,Y],[X-22,Y]],'rgb(150,88,40)');c.strokeStyle='rgb(190,116,54)';c.lineWidth=5;c.beginPath();c.ellipse(X,Y-40,24,17,0,PI,TAU);c.stroke();for(let i=0;i<3;i++)line([[X-25,Y-32+i*12],[X+25,Y-32+i*12]],'rgb(84,46,22)',3)
  }else{
   books(at(.05),rows[1],w*.42,74);picture(at(.58),rows[1],w*.17,56,[190,150,96]);pile(at(.78),rows[1],w*.16,4);
   pile(at(.06),rows[2],w*.20,4);books(at(.34),rows[2],w*.40,66);oval(at(.86),rows[2]-24,18,24,'rgb(70,120,150)');
   books(at(.05),rows[3],w*.30,60);picture(at(.42),rows[3],w*.18,54,[226,206,176]);books(at(.66),rows[3],w*.30,60);
   books(at(.22),rows[4],w*.50,60);pile(at(.76),rows[4],w*.18,3);
   books(at(.05),rows[5],w*.40,64);pile(at(.52),rows[5],w*.18,5);books(at(.74),rows[5],w*.22,62)
  }
 });

 // China cabinet: warm light behind glass doors.
 {
  const [x0,x1]=L.cabinet,doors=Math.round((x1-x0)/163),w=(x1-x0)/doors;
  glow((x0+x1)/2,330,(x1-x0)*.5+260,[255,150,60],.26);
  box(x0,40,x1-x0,FLOOR-40,'rgb(116,94,78)');box(x0,40,x1-x0,8,'rgb(166,136,112)');
  for(let d=0;d<doors;d++){
   const a=x0+d*w+17,b=x0+(d+1)*w-15,y0=66,y1=FLOOR-22;
   box(a-5,y0-5,b-a+10,y1-y0+10,'rgb(34,22,16)');
   box(a,y0,b-a,y1-y0,fade(0,y0,0,y1,[0,'rgb(250,164,66)'],[.4,'rgb(206,120,42)'],[1,'rgb(150,78,26)']));
   for(let i=0;i<5;i++)box(a,y0+i*90,b-a,34,fade(0,y0+i*90,0,y0+i*90+34,[0,'rgba(255,214,120,.55)'],[1,'rgba(255,190,90,0)']));
   for(let i=0;i<8;i++)box(a+(b-a)*r(),y0,3,y1-y0,'rgba(90,40,10,.35)');
   box(a,y0,6,y1-y0,'rgb(255,236,176)');
   const china=(x,y,n,t,col)=>{for(let i=0;i<n;i++){box(x-t/2,y-7-i*8,t,5,rgb(col,i%2?.92:1.05));box(x-t/2+3,y-2-i*8,t-6,3,'rgb(112,74,48)')}};
   const cup=(x,y,t,col)=>{poly([[x-t/2,y-t*.62],[x+t/2,y-t*.62],[x+t*.3,y],[x-t*.3,y]],rgb(col));c.strokeStyle=rgb(col,.9);c.lineWidth=4;c.beginPath();c.arc(x+t*.56,y-t*.34,t*.17,0,TAU);c.stroke();box(x-t*.34,y-t*.5,t*.68,3,'rgb(120,80,54)')};
   const cream=[255,246,226],dark=[42,34,36],gold=[240,176,46],S=(b-a)/2;
   [157,256,346,434,520,FLOOR-22].forEach((y,i)=>{
    if(i<5){box(a,y,b-a,7,'rgb(70,38,20)');box(a,y+7,b-a,5,'rgb(36,18,10)')}
    const l=a+S*.52,q=a+S*1.48,k=(i+d*2)%6;
    if(k===0){china(l,y,4,S*.86,cream);china(q,y,3,S*.7,cream)}
    else if(k===1){china(l,y,5,S*.78,cream);cup(q,y,34,cream)}
    else if(k===2){cup(l-14,y,30,cream);cup(q-4,y,30,cream)}
    else if(k===3){china(l,y,3,S*.84,dark);cup(q,y,32,d%2?[80,120,200]:gold)}
    else if(k===4){china(l,y,6,S*.84,cream);china(q,y,2,S*.7,cream)}
    else{china(l,y,3,S*.8,cream);china(q,y,3,S*.8,gold)}
   });
   line([[a+(b-a)*.62,y0+70],[a+(b-a)*.80,y0+100]],'rgba(255,250,230,.8)',4)
  }
 }

 // Drip painting above the sideboard.
 {
  const [x0,x1]=L.art,a=x0+(x1-x0)*.07,b=x0+(x1-x0)*.80,y0=58,y1=366;
  box(a-7,y0-7,b-a+14,y1-y0+14,'rgb(8,7,9)');box(a,y0,b-a,y1-y0,fade(a,y0,b,y1,[0,'rgb(150,104,102)'],[1,'rgb(112,78,86)']));
  c.save();c.beginPath();c.rect(a,y0,b-a,y1-y0);c.clip();
  const drip=(col,n,t)=>{for(let i=0;i<n;i++){let x=rnd(a,b),y=rnd(y0,y1),u=rnd(0,TAU);const pts=[[x,y]];for(let k=0;k<16;k++){u+=rnd(-1.1,1.1);x+=cos(u)*17;y+=sin(u)*17;pts.push([x,y])}line(pts,col,t)}};
  const m=(b-a)/240;drip('rgb(26,24,40)',18*m,6);drip('rgb(236,176,44)',13*m,5);drip('rgb(40,44,72)',9*m,5);drip('rgb(255,214,90)',5*m,4);
  for(let i=0;i<14*m;i++)oval(rnd(a,b),rnd(y0,y1),rnd(5,9),rnd(5,8),'rgb(214,36,36)');
  c.restore();
  // Sideboard with flowers, bottles and a small print.
  box(x0,416,x1-x0,FLOOR-416,fade(0,416,0,FLOOR,[0,'rgb(124,102,86)'],[1,'rgb(84,66,56)']));box(x0-4,412,x1-x0+8,10,'rgb(186,158,132)');box(x0,FLOOR-10,x1-x0,10,'rgb(30,22,20)');
  const n=W<2200?2:3;for(let i=1;i<n;i++)box(x0+(x1-x0)*i/n-2,424,5,FLOOR-436,'rgb(40,29,26)');
  const v=x0+(x1-x0)*.13;poly([[v-20,352],[v+20,352],[v+15,413],[v-15,413]],'rgb(206,146,50)');for(let i=0;i<5;i++)box(v-18,358+i*11,36,4,'rgb(120,74,22)');
  for(let i=0;i<9;i++)line([[v,354],[v+rnd(-40,40),rnd(312,340)]],'rgb(70,120,50)',5);
  for(let i=0;i<11;i++){const X=v+rnd(-36,36),Y=rnd(300,342);oval(X,Y,11,7,'rgb(255,250,226)',rnd(0,PI));oval(X,Y,3,3,'rgb(255,196,70)')}
  const p=x0+(x1-x0)*.44;box(p-28,344,56,68,'rgb(26,20,20)');box(p-21,351,42,54,'rgb(226,130,120)');box(p-3,364,6,30,'rgb(255,226,150)');
  box(p-72,384,22,28,'rgb(40,42,54)');box(p-65,372,8,12,'rgb(20,20,24)');oval(p-42,400,12,12,'rgb(150,150,156)');
  const q=x0+(x1-x0)*.80;box(q-34,406,68,7,'rgb(190,140,70)');box(q-12,384,26,23,'rgb(60,130,170)');box(q-6,374,12,10,'rgb(18,18,22)');line([[q+4,374],[q+10,346]],'rgb(30,24,24)',4)
 }

 // Front door.
 {
  const [x0,x1]=L.door;
  box(x0-14,106,x1-x0+28,FLOOR-106,'rgb(110,88,74)');box(x0-4,116,x1-x0+8,FLOOR-116,'rgb(26,19,18)');
  box(x0,121,x1-x0,FLOOR-121,fade(x0,121,x1,FLOOR,[0,'rgb(142,117,98)'],[.6,'rgb(112,91,77)'],[1,'rgb(84,67,57)']));
  box(x0+3,308,28,42,'rgb(12,11,14)');box(x0+10,316,13,9,'rgb(110,170,230)');
  line([[x0+20,377],[x0+58,377]],'rgb(236,226,210)',7);oval(x0+20,377,9,9,'rgb(250,240,224)');oval(x0+19,398,7,7,'rgb(220,206,190)');
  for(const y of [178,360,528])box(x1-7,y,8,26,'rgb(226,206,176)')
 }
 // Wider screens also show the window: a quiet city at night behind curtains.
 if(L.glass){
  const [x0,x1]=L.glass,y0=96,y1=470;box(x0,y0,x1-x0,y1-y0,'rgb(140,114,94)');
  box(x0+12,y0+12,x1-x0-24,y1-y0-24,fade(0,y0,0,y1,[0,'rgb(8,12,34)'],[1,'rgb(30,36,74)']));
  for(let x=x0+12;x<x1-16;){const w=min(x1-12-x,rnd(34,66)),h=rnd(70,210);box(x,y1-12-h,w,h,'rgb(10,12,24)');for(let X=x+7;X<x+w-9;X+=13)for(let Y=y1-h;Y<y1-24;Y+=17)if(r()<.34)box(X,Y,6,8,any(['rgb(255,204,110)','rgb(255,232,170)','rgb(130,170,230)']));x+=w}
  for(let i=0;i<(x1-x0)/16;i++)box(rnd(x0+16,x1-20),rnd(y0+16,y0+130),4,5,'rgb(190,206,255)');
  const n=W<3000?2:3;for(let i=1;i<n;i++)box(x0+(x1-x0)*i/n-6,y0,12,y1-y0,'rgb(140,114,94)');
  for(const s of [0,1]){const w=(x1-x0)*.17,X=s?x1-w+22:x0-22;for(let i=0;i<w;i+=3)box(X+i,72,3,FLOOR-84,rgb([152,44,46],.38+.42*(.5+.5*sin(i*.36))))}
  box(x0-40,66,x1-x0+80,10,'rgb(206,152,70)')
 }
 box(L.cabinet[1],FLOOR-9,W,9,'rgb(120,96,80)');

 // Wooden floor: long boards and the warm lights mirrored on the varnish.
 box(0,FLOOR,W,H-FLOOR,fade(0,FLOOR,0,H,[0,'rgb(52,26,15)'],[.5,'rgb(68,33,18)'],[1,'rgb(44,21,13)']));
 for(let y=FLOOR+4,h=9,n=0;y<H;y+=h,h*=1.10,n++){
  for(let x=-rnd(0,300);x<W;){const w=rnd(220,460)*(1+n*.05);box(x,y,w,h,rgb([124,62,32],rnd(.55,1.0)));box(x+w-4,y,4,h,'rgb(22,10,8)');x+=w}
  box(0,y+h-4,W,4,'rgb(20,9,7)')
 }
 const gleam=(x,w,y1,a)=>{for(let y=FLOOR+4;y<y1;y+=8){const u=(y-FLOOR)/(y1-FLOOR),k=a*(1-u)*(1-u*.3)*rnd(.45,1.1),t=w*(1+u*.5)*rnd(.6,1.15);box(x-t/2+rnd(-6,6),y,t,5,`rgba(255,${floor(mix(190,130,u))},${floor(mix(96,50,u))},${k})`)}};
 {const [x0,x1]=L.cabinet,n=Math.round((x1-x0)/82);for(let i=0;i<n;i++)gleam(mix(x0,x1,(i+.5)/n),26,1000-60*(i%2),.85)}
 for(const [a,b] of [L.art,L.door])for(const u of [.2,.8])gleam(mix(a,b,u),17,960,.55);
 if(L.glass)for(const u of [.15,.5,.85])gleam(mix(...L.glass,u),15,900,.4);
 if(L.shelves[1])for(const u of [.2,.7])gleam(mix(...L.shelves[1],u),17,930,.5);

 // Christmas tree: a dark core, then needles in tiers, lighter towards the lamps.
 {
  const {x:X,top,foot}=tree;
  glow(X,350,330,[255,170,70],.20);
  poly([[X-14,foot-20],[X+14,foot-20],[X+14,foot+12],[X-14,foot+12]],'rgb(60,34,20)');
  const edge=[];for(let y=top;y<=foot;y+=8)edge.push([X+L.halfAt(y)*(.93+.10*sin(y*.21)),y]);for(let y=foot;y>=top;y-=8)edge.push([X-L.halfAt(y)*(.93+.10*sin(y*.21+2)),y]);
  poly(edge,'rgb(7,20,12)');
  for(let i=0;i<2900;i++){
   const v=pow(r(),.62),y=mix(top,foot,v),u=rnd(-1,1),x=X+u*L.halfAt(y),a=PI/2-u*1.05+rnd(-.5,.5),l=rnd(12,25),light=rnd(.35,1)*(1-.35*abs(u));
   line([[x,y-6],[x+cos(a)*l,y-6+sin(a)*l]],rgb([54,146,56],light),4)
  }
  const berries=(x,y,s,n)=>{for(let i=0;i<n;i++){const a=rnd(0,TAU),d=sqrt(r())*s;oval(x+cos(a)*d,y+sin(a)*d*.8,5.5,5.5,rgb(any([[232,30,38],[186,14,28],[255,70,66]])))}};
  const bauble=(x,y,s,col)=>{oval(x,y,s,s,rgb(col,.62));oval(x-s*.14,y-s*.14,s*.74,s*.74,rgb(col));oval(x-s*.34,y-s*.36,s*.24,s*.24,'rgb(255,236,206)');box(x-3,y-s-6,6,7,'rgb(236,186,90)')};
  const bow=(x,y,s,t)=>{c.save();c.translate(x,y);c.rotate(t);for(const k of [-1,1]){poly([[0,0],[k*s,-s*.58],[k*s*1.08,s*.22]],'rgb(214,16,30)');poly([[k*s*.3,-s*.05],[k*s*.86,-s*.34],[k*s*.88,s*.06]],'rgb(120,6,18)');poly([[0,0],[k*s*.72,s*1.12],[k*s*.28,s*1.0]],'rgb(188,12,26)')}oval(0,0,s*.2,s*.2,'rgb(255,60,62)');c.restore()};
  const at=(u,y)=>[X+u*L.halfAt(y),y];
  for(const [u,y] of [[-.80,212],[.84,262],[-.10,290],[-.70,362],[.95,342],[-.42,440],[.62,448],[.96,300]])berries(...at(u,y),22,17);
  for(const [u,y,s,k] of [[-.55,206,13,1],[.42,206,14,0],[-.78,262,18,0],[.16,236,17,0],[-.80,320,14,0],[.70,322,15,1],[-.14,378,15,0],[.40,398,13,0],[-.38,404,21,0],[.16,418,18,1],[-.72,444,17,0],[.80,404,14,1],[-.10,540,17,1],[-.62,530,16,0],[.50,520,18,0]])bauble(...at(u,y),s,k?[244,176,60]:[176,16,30]);
  bow(...at(.62,146),33,.28);bow(...at(-.24,222),38,-.12);bow(...at(.46,310),36,.10);bow(...at(.72,400),32,.16);bow(...at(-.02,456),39,0);
  // Berry topper.
  for(let i=0;i<34;i++){const a=-PI/2+rnd(-1.05,1.05),l=rnd(44,104),x=X+cos(a)*l*.86,y=112+sin(a)*l;line([[X,112],[x,y]],'rgb(120,20,24)',3);for(let k=0;k<4;k++){const u=1-k*.17;oval(mix(X,x,u)+rnd(-5,5),mix(112,y,u)+rnd(-4,4),6,6,rgb(any([[232,30,38],[198,18,32],[255,76,70]])))}}
 }

 // NEAR PLANE. The sofa: long seats on the left and the chaise where the white cat lies.
 layer();
 {
  const k=sofa.k,X=x=>x*k,{vx,x0,x1,x2}=sofa,E=sofa.edge;
  const cloth=(col,a,b,y0,y1)=>fade(a,y0,b,y1,[0,rgb(col,1.12)],[1,rgb(col,.62)]);
  const shape=(d,fill,stroke)=>{c.beginPath();d();c.closePath();c.fillStyle=fill;c.fill();if(stroke){c.strokeStyle=stroke;c.lineWidth=6;c.stroke()}};
  // Every piece is an upholstered block: a box with round edges (radius r) whose faces swell a
  // little (puff), modelled in units and lit from above, on the side of the lamps. deep: units of
  // depth, counted from the eye.
  const LENS=1691,deep=f=>LENS/unitAt(f),lit=[.54,.80,.44];
  const block=(xa,xb,ha,hb,za,zb,r,puff,col,lean=0)=>{
   const lo=[xa,ha,zb],hi=[xb,hb,za],mid=lo.map((v,i)=>(v+hi[i])/2),half=lo.map((v,i)=>(hi[i]-v)/2),n=26,eye=[0,3.203,0];
   // lo/hi: depth runs away from us, so its axis is turned round: towards us is positive.
   half[2]=abs(half[2]);
   const point=(ax,sg,u,v)=>{
    const q=[0,0,0],b=(ax+1)%3,d=(ax+2)%3;q[ax]=sg*half[ax];q[b]=u*half[b];q[d]=v*half[d];
    const core=q.map((w,i)=>max(-half[i]+r,min(half[i]-r,w))),off=q.map((w,i)=>w-core[i]),l=Math.hypot(...off)||1,N=off.map(w=>w/l);
    const swell=puff*(1-u*u)**2*(1-v*v)**2,P=core.map((w,i)=>w+N[i]*r);P[ax]+=sg*swell;
    N[b]+=puff*4*u*(1-u*u)*(1-v*v)**2/half[b];N[d]+=puff*4*v*(1-v*v)*(1-u*u)**2/half[d];const m=Math.hypot(...N);
    return {p:[mid[0]+P[0]-lean*(mid[1]+P[1]-ha),mid[1]+P[1],mid[2]-P[2]],n:N.map(w=>w/m)}
   };
   const flat=({p:[x,h,z]})=>[vx+x*LENS/z,EYE+(eye[1]-h)*LENS/z],curve=t=>sin(t*PI/2);
   for(const [ax,sg] of [[0,1],[0,-1],[2,1],[1,1]])for(let i=0;i<n;i++)for(let j=0;j<n;j++){
    const at=t=>curve(t/n*2-1),q=[[i,j],[i+1,j],[i+1,j+1],[i,j+1]].map(([a,b])=>point(ax,sg,at(a),at(b))),o=point(ax,sg,curve((i+.5)/n*2-1),curve((j+.5)/n*2-1));
    const look=o.p[0]*-o.n[0]+(eye[1]-o.p[1])*o.n[1]+o.p[2]*o.n[2];if(look<=0)continue;
    // Letters flatten fine shading, so the creases between the blocks are wide and deep (soft).
    const light=max(0,o.n[0]*lit[0]+o.n[1]*lit[1]+o.n[2]*lit[2]);
     const low=smooth(ha-.02,ha+.20,o.p[1]),w=(mid[2]-o.p[2])/half[2],crease=col.open?1:smooth(1.02,1-col.soft,abs(w))*(1+.16*w);
    const g=(.14+1.12*light**1.5)*(.50+.50*low)*(.16+.84*crease),pts=q.map(flat);
    poly(pts,rgb(col.tone,g));c.strokeStyle=rgb(col.tone,g);c.lineWidth=1.6;c.stroke()
   }
  };
  const tone=[172,150,132],za=deep(SOFA_FAR),zb=deep(SOFA_NEAR),last=4.05;
  // Back rest: soft upright rolls, one behind the other along the side wall.
  const rolls=6;for(let i=0;i<rolls;i++){const u=mix(za+.02,last,i/rolls),v=mix(za+.02,last,(i+1)/rolls);block(x0-.46,x0+.02,.05,BACK,v-.02,u+.02,.21,.05,{tone,soft:.75},.06)}
  // Chaise, open at the front and at its end, then three seat cushions, each one nearer.
  block(x0-.1,x2,-.10,SEAT,zb,za,.11,.035,{tone,open:true});
  for(let i=0;i<3;i++)block(x0-.1,x1,-.10,SEAT+.02,mix(zb,last,(i+1)/3)-.01,mix(zb,last,i/3)+.01,.13,.07,{tone,soft:.42});
  // The crease between the chaise and the seats, piping along its edge, and the dent under the white cat.
  const trail=(list,col,w)=>line(list.map(([x,h,f])=>seen(vx,x,h,f)),col,w);
  trail([[x0+.05,SEAT+.015,SOFA_NEAR-3],[x1-.10,SEAT+.015,SOFA_NEAR-3],[x1-.01,SEAT-.06,SOFA_NEAR-2]],'rgba(24,18,18,.8)',15);
  trail([[x1+.10,SEAT-.045,SOFA_NEAR-1],[x2-.07,SEAT-.045,SOFA_NEAR-1]],'rgb(214,190,168)',4);
  c.save();c.translate(L.white[0],L.white[1]-2);c.scale(1,.16);glow(0,0,k*170,[10,7,8],.85);c.restore();
  // Woven texture.
  c.globalCompositeOperation='source-atop';for(let i=0;i<W*.5;i++){const x=rnd(0,E),y=rnd(420,H);box(x,y,rnd(8,26),4,r()<.5?'rgba(20,14,14,.14)':'rgba(255,230,200,.08)')}c.globalCompositeOperation='source-over';
  // Cushions.
  shape(()=>{c.moveTo(X(154),500);c.quadraticCurveTo(X(195),516,X(228),506);c.quadraticCurveTo(X(240),560,X(270),606);c.quadraticCurveTo(X(215),606,X(176),622);c.quadraticCurveTo(X(172),560,X(154),500)},cloth([44,62,130],X(154),X(270),500,640),'rgb(10,12,26)');
  shape(()=>{c.moveTo(X(140),574);c.quadraticCurveTo(X(190),568,X(232),550);c.quadraticCurveTo(X(250),592,X(276),626);c.quadraticCurveTo(X(228),638,X(186),660);c.quadraticCurveTo(X(168),612,X(140),574)},cloth([224,204,172],X(140),X(276),550,690),'rgb(40,30,26)');
  for(let i=0;i<4;i++){line([[X(156+i*24),574-i*6],[X(192+i*24),654-i*11]],'rgb(140,118,96)',3);line([[X(150+i*12),586+i*18],[X(240+i*10),560+i*18]],'rgb(140,118,96)',3)}
 }
 return layers
}
