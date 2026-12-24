// Paints the sheet of sprites. Runs only at build time. The same sheet serves the three widths:
// it always fits in the first 1920 pixels of the maps. Coordinates inside a sprite are pixels of the
// finished picture, with the origin at its anchor.
function paintScene(W,make){
 const layers=[0,1,2].map(()=>make(W,H)),r=rng(2412);let c;for(let i=0;i<5;i++)r();
 const rnd=(a,b)=>mix(a,b,r()),any=l=>l[floor(r()*l.length)];
 const rgb=(p,k=1)=>'rgb('+clamp8(p[0]*k)+','+clamp8(p[1]*k)+','+clamp8(p[2]*k)+')';
 const path=pts=>{c.beginPath();pts.forEach((p,i)=>i?p.length>2?c.bezierCurveTo(...p):c.lineTo(...p):c.moveTo(...p))};
 const shape=(pts,fill,edge,w=4)=>{path(pts);c.closePath();if(fill){c.fillStyle=fill;c.fill()}if(edge){c.strokeStyle=edge;c.lineWidth=w;c.stroke()}};
 const line=(pts,col,w)=>{path(pts);c.strokeStyle=col;c.lineWidth=w;c.stroke()};
 const oval=(x,y,a,b,col,t=0)=>{c.fillStyle=col;c.beginPath();c.ellipse(x,y,a,b,t,0,TAU);c.fill()};
 const box=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(x,y,w,h)};
 const fade=(x0,y0,x1,y1,...s)=>{const g=c.createLinearGradient(x0,y0,x1,y1);s.forEach(([p,col])=>g.addColorStop(p,col));return g};
 const ball=(x,y,a,col,dark,b=a)=>{const g=c.createRadialGradient(x-a*.35,y-b*.45,a*.1,x,y,a*1.05);g.addColorStop(0,col);g.addColorStop(1,dark);oval(x,y,a,b,g)};
 const sprite=(name,draw)=>{
  const [p,x,y,w,h,ax,ay,k]=SHEET[name];c=layers[p].getContext('2d');c.save();c.beginPath();c.rect(x,y,w,h);c.clip();c.translate(x+ax*k,y+ay*k);c.scale(k,k);c.lineCap='round';c.lineJoin='round';draw(w/k,h/k);c.restore()
 };
 const SNOWY=['rgb(238,246,255)','rgb(150,182,236)'];

 // FAR AWAY. Hills and woods repeat, so every curve has a whole number of waves.
 sprite('hills',(w,h)=>{
  for(const [k,y0,amp,top,low,q] of [[0,52,30,[70,104,188],[26,40,92],0],[1,92,22,[48,76,150],[16,26,64],2]]){
   const y=x=>y0-amp*(.55*sin(x/1920*TAU*3+q)+.45*sin(x/1920*TAU*(5+k)+1+q*2))-6*sin(x/1920*TAU*13+q);
   const pts=[[0,h]];for(let x=0;x<=1920;x+=6)pts.push([x,y(x)]);pts.push([1920,h]);
   shape(pts,fade(0,y0-amp,0,h,[0,rgb(top)],[1,rgb(low)]));line(pts.slice(1,-1).map(([x,v])=>[x,v+3]),rgb([128,164,238],k?.75:1),6)
  }
 });
 {
  // Fir silhouettes. Those that cross an end of the strip are drawn on both sides.
  const trees=[];for(let row=0;row<2;row++)for(let x=0;x<3840;x+=rnd(26,58)-row*4)trees.push([x,rnd(62,row?92:132),row]);
  const wood=(name,x0)=>sprite(name,(w,h)=>{
   box(0,h-26,1920,30,'rgb(12,26,58)');
   for(const [X,t,row] of trees)for(const x of [X-x0,X-x0-3840,X-x0+3840]){
    if(x<-60||x>1980)continue;const half=t*.30,col=row?[24,52,92]:[16,36,78];
    for(let i=0;i<4;i++){const y=h-t+i*t*.20,s=half*(.34+i*.22);shape([[x,y-6],[x+s,y+t*.30],[x-s,y+t*.30]],rgb(col,1+.1*i));line([[x-1,y],[x-s*.8,y+t*.23]],rgb([104,146,220],row?1:.8),5)}
   }
  });
  wood('woodA',0);wood('woodB',1920)
 }
 for(const [name,s] of [['cloudA',3],['cloudB',8]])sprite(name,()=>{
  const q=rng(s*911);for(let i=0;i<5;i++)q();
  for(let i=0;i<60;i++){const u=q()*2-1,x=u*400,y=26-46*(1-u*u)*q()*(1+.4*sin(u*7+s)),a=40+70*(1-u*u)*q();oval(x,y,a,9+13*(1-u*u),`rgba(${70+40*q()|0},${100+40*q()|0},${185+40*q()|0},.20)`)}
  for(let i=0;i<16;i++){const u=q()*1.8-.9,x=u*370,y=14-34*(1-u*u)*q();oval(x,y,56*(1-u*u)+12,6,'rgba(150,184,245,.30)')}
 });
 sprite('moon',()=>{
  ball(0,0,84,'rgb(255,250,226)','rgb(232,210,160)');
  for(const [x,y,a,b] of [[-26,-24,26,19],[16,-34,20,13],[-40,16,16,20],[22,10,28,18],[-4,42,24,14],[48,-8,13,18],[36,44,13,9]])oval(x,y,a,b,'rgba(176,152,120,.55)');
  for(const [x,y,a] of [[-10,-52,9],[52,24,8],[-54,-8,8],[2,-6,7]])oval(x,y,a,a,'rgba(255,255,245,.9)')
 });

 // FIRS WITH SNOW.
 const fir=(h,half,green,snow)=>{
  box(-9,-24,18,24,'rgb(92,58,38)');const n=6;
  for(let i=n-1;i>=0;i--){
   const y=-h+(h-22)*(i/n)*.96,s=half*(.26+.74*(i+1)/n),d=(h-22)/n*1.55,pts=[[0,y]];
   pts.push([s*.5,y+d*.62,s*.8,y+d*.86,s,y+d]);
   for(let k=1;k<8;k++)pts.push([s-2*s*k/8,y+d*(k&1?.86:1.02)]);pts.push([-s,y+d]);pts.push([-s*.8,y+d*.86,-s*.5,y+d*.62,0,y]);
   shape(pts,fade(-s,0,s,0,[0,rgb(green,1.35)],[.5,rgb(green)],[1,rgb(green,.55)]));
   if(snow){
    line([[-2,y+4],[-s*.42,y+d*.55,-s*.7,y+d*.8,-s*.92,y+d*.93]],SNOWY[0],10);line([[3,y+5],[s*.42,y+d*.55,s*.7,y+d*.8,s*.90,y+d*.94]],SNOWY[1],7);
    for(let k=0;k<4;k++)oval(rnd(-.6,.6)*s,y+d*rnd(.72,.95),rnd(8,15),5,k&1?SNOWY[0]:SNOWY[1])
   }
  }
 };
 sprite('pineA',()=>fir(312,78,[30,92,86],1));sprite('pineB',()=>fir(262,72,[26,82,92],1));sprite('pineC',()=>fir(222,58,[34,100,84],1));
 sprite('fir',()=>{
  fir(256,90,[24,128,54],0);
  for(const [x,y,s] of [[0,-208,40],[0,-160,58],[0,-108,74],[0,-56,86]])line([[-s*.8,y-8],[-s*.3,y+22,s*.3,y+22,s*.86,y-4]],'rgb(255,206,90)',6);
  for(let i=0;i<20;i++){const u=.16+.78*(i+.5)/20,y=-256+u*232,x=sin(i*2.4)*u*70;ball(x,y,8,i%3?'rgb(255,70,64)':i%2?'rgb(255,220,110)':'rgb(110,170,255)',i%3?'rgb(190,16,28)':'rgb(170,130,40)')}
  const star=[];for(let i=0;i<10;i++){const a=-PI/2+i*PI/5,q=i&1?11:27;star.push([cos(a)*q,-264+sin(a)*q])}shape(star,'rgb(255,226,96)','rgb(255,250,190)',3);
  // Presents under the tree.
  box(-74,-34,42,34,'rgb(210,34,48)');box(-57,-34,9,34,'rgb(255,224,120)');box(34,-28,46,28,'rgb(48,112,220)');box(53,-28,9,28,'rgb(250,250,255)')
 });

 // HOUSES.
 const brick=(x0,y0,w,h)=>{
  box(x0,y0,w,h,'rgb(104,36,32)');
  for(let y=y0,k=0;y<y0+h;y+=14,k++)for(let x=x0-(k&1?17:0);x<x0+w;x+=34){const a=max(x0,x),b=min(x0+w,x+30);if(b>a)box(a,y,b-a,min(10,y0+h-y),rgb([196,78,58],rnd(.78,1.12)))}
 };
 const snowEdge=(pts,w)=>{line(pts,'rgb(116,150,214)',w+7);line(pts.map(([x,y])=>[x,y-3]),'rgb(228,240,255)',w)};
 const window=([x,y,a,b,round])=>{
  if(round){oval(x,-y,a+7,b+7,'rgb(226,212,190)');oval(x,-y,a,b,fade(0,-y-b,0,-y+b,[0,'rgb(255,232,140)'],[1,'rgb(255,176,64)']))}
  else{box(x-a-7,-y-b-7,2*a+14,2*b+14,'rgb(226,212,190)');box(x-a,-y-b,2*a,2*b,fade(0,-y-b,0,-y+b,[0,'rgb(255,234,146)'],[1,'rgb(255,178,66)']))}
  line([[x,-y-b],[x,-y+b]],'rgb(120,58,28)',6);line([[x-a,-y],[x+a,-y]],'rgb(120,58,28)',6);
  if(!round){box(x-a-11,-y+b+6,2*a+22,8,'rgb(236,244,255)')}
 };
 HOUSES.forEach((h,i)=>sprite('house'+i,()=>{
  const a=h.half,wall=-h.wall,[cx,ct,cw]=h.chim;
  // Chimney.
  brick(cx-cw+6,-ct+18,2*cw-12,ct-h.wall-10);box(cx-cw,-ct+8,2*cw,18,'rgb(150,58,46)');box(cx-cw,-ct,2*cw,12,'rgb(236,245,255)');box(cx-cw+12,-ct-1,2*cw-24,7,'rgb(24,14,18)');
  const roof=fade(0,wall-h.roof-(h.slab||0),0,wall,[0,'rgb(222,236,255)'],[1,'rgb(140,172,232)']);
  if(h.roof){
   const top=wall-h.roof,e=16;
   // Roof that runs to the side, then the gable in front of it.
   if(h.side){shape([[0,top+10],[h.side+10,top+16],[a+h.side*.55,wall+6],[a,wall+6]],roof);brick(a-4,wall+2,h.side*.42,-wall-2)}
   shape([[-a,wall+2],[0,top],[a,wall+2]],'rgb(104,36,32)');c.save();path([[-a,wall+2],[0,top],[a,wall+2]]);c.clip();brick(-a,top,2*a,h.roof+4);c.restore();
   brick(-a,wall,2*a,-wall);snowEdge([[-a-e,wall+14],[0,top-2],[a+e,wall+14]],20)
  }else{
   brick(-a,wall,2*a,-wall);const top=wall-h.slab;
   shape([[-a-20,wall+8],[-a+34,top],[a-34,top],[a+20,wall+8]],roof);snowEdge([[-a+32,top],[a-32,top]],10);snowEdge([[-a-18,wall+4],[a+18,wall+4]],10);
   for(let k=0;k<26;k++)oval(rnd(-a,a)*.9,rnd(top+16,wall-8),rnd(10,24),3,'rgba(255,255,255,.5)');
   for(const x of h.dormer){shape([[x-34,wall-18],[x-34,wall-68],[x,wall-100],[x+34,wall-68],[x+34,wall-18]],'rgb(178,70,54)');snowEdge([[x-42,wall-64],[x,wall-100],[x+42,wall-64]],12)}
  }
  h.win.forEach(window);
  // Door with an arch and a wreath.
  const [dx,dc]=h.door,d=28;box(dx-d-8,-92,2*d+16,92,'rgb(226,212,190)');oval(dx,-92,d+8,24,'rgb(226,212,190)');oval(dx,-92,d,17,'rgb(255,210,110)');
  box(dx-d,-88,2*d,88,rgb(dc));box(dx-d+7,-34,d-10,26,rgb(dc,.6));box(dx+4,-34,d-10,26,rgb(dc,.6));
  c.strokeStyle='rgb(46,170,72)';c.lineWidth=9;c.beginPath();c.arc(dx,-60,13,0,TAU);c.stroke();oval(dx,-46,8,6,'rgb(255,50,56)');oval(dx+d-7,-42,4,4,'rgb(255,220,120)');
  snowEdge([[dx-d-12,-104],[dx,-121],[dx+d+12,-104]],7);box(dx-d-14,-7,2*d+28,8,'rgb(214,230,255)');
  // Bushes with berries against the wall.
  for(const s of [-1,1]){const x=s*(a-22);if(abs(x-dx)<62)continue;ball(x,-15,32,'rgb(66,140,84)','rgb(20,62,48)',20);oval(x-3,-29,25,8,'rgb(232,243,255)');for(let k=0;k<5;k++)oval(x-20+k*10,-14+(k&1)*8,4,4,'rgb(255,62,60)')}
 }));

 // STREET.
 sprite('lamp',()=>{
  box(-6,-176,12,176,'rgb(74,84,112)');box(-15,-16,30,16,'rgb(84,94,124)');box(-11,-60,22,10,'rgb(92,104,136)');line([[-20,-168],[20,-168]],'rgb(92,104,136)',8);
  shape([[-17,-176],[17,-176],[25,-226],[-25,-226]],'rgb(255,224,130)','rgb(66,74,100)',7);line([[0,-178],[0,-224]],'rgb(255,250,214)',9);shape([[-31,-226],[31,-226],[0,-252]],'rgb(66,74,100)');line([[-29,-229],[0,-251],[29,-229]],'rgb(236,245,255)',9);
  oval(0,-90,15,15,'rgb(40,150,66)');oval(0,-78,8,6,'rgb(255,54,58)')
 });
 sprite('fence',()=>{for(const y of [-52,-26])box(-116,y,232,10,'rgb(146,112,86)');for(let x=-108;x<=100;x+=30){box(x,-70,16,70,'rgb(172,134,102)');oval(x+8,-71,12,7,'rgb(236,245,255)')}line([[-116,-55],[116,-55]],'rgb(222,236,255)',6)});
 sprite('bush',()=>{for(const [x,y,a] of [[-42,-28,40],[34,-26,44],[-4,-40,44]]){ball(x,y,a,'rgb(62,138,86)','rgb(18,58,46)',a*.72);oval(x-4,y-a*.5,a*.72,a*.24,'rgb(234,244,255)')}for(let i=0;i<14;i++)oval(rnd(-70,68),rnd(-38,-8),5,5,'rgb(255,58,58)')});
 sprite('candy',()=>{for(const s of [-1,1]){const pts=[[s*4,0],[s*14,-46],[s*18,-68,s*40,-66,s*36,-44]];line(pts,'rgb(255,250,250)',12);c.setLineDash([9,13]);c.lineCap='butt';line(pts,'rgb(236,30,44)',12);c.setLineDash([]);c.lineCap='round'}});
 const snowman=(hat,scarf,arms)=>()=>{
  oval(0,-4,78,12,'rgba(60,90,160,.7)');
  for(const s of [-1,1]){line([[s*46,-112],[s*92,-150+arms*s*10]],'rgb(156,104,66)',8);line([[s*78,-138+arms*s*8],[s*84,-168+arms*s*8]],'rgb(156,104,66)',6)}
  for(const [y,a,b] of [[-54,74,64],[-126,54,48],[-184,43,40]])oval(y<-180?4:0,y,a,b,'rgb(18,28,70)');
  ball(0,-54,68,'rgb(255,255,255)','rgb(130,164,228)',58);ball(0,-126,48,'rgb(255,255,255)','rgb(136,170,232)',42);ball(4,-184,37,'rgb(255,255,255)','rgb(150,182,238)',34);
  for(const y of [-134,-110,-68])oval(12,y,6,6,'rgb(24,26,44)');
  oval(0,-192,5,7,'rgb(16,18,34)');oval(24,-192,5,7,'rgb(16,18,34)');shape([[13,-187],[62,-176],[13,-171]],'rgb(255,140,34)');line([[-4,-168],[6,-160],[20,-160]],'rgb(24,26,44)',5);
  line([[-30,-156],[0,-146],[34,-156]],rgb(scarf),16);line([[-16,-148],[-22,-98]],rgb(scarf),17);line([[-30,-104],[-12,-102]],rgb([255,255,255]),6);line([[-28,-122],[-12,-121]],rgb([255,255,255]),5);
  if(hat==='top'){box(-28,-248,60,40,'rgb(40,40,62)');box(-46,-214,96,11,'rgb(58,58,86)');box(-28,-224,60,10,'rgb(222,34,44)');oval(-16,-220,9,6,'rgb(50,170,80)');line([[-24,-250],[28,-250]],'rgb(120,130,170)',5)}
  else{c.beginPath();c.ellipse(2,-204,40,34,0,PI,TAU);c.fillStyle=rgb(hat);c.fill();for(let x=-26;x<34;x+=13)line([[x,-208],[x*.7+2,-230]],rgb(hat,.62),4);line([[-36,-206],[40,-206]],rgb(hat,1.25),14);ball(2,-243,13,'rgb(255,255,255)','rgb(190,206,240)')}
 };
 sprite('manA',snowman('top',[226,32,42],1));sprite('manB',snowman([42,164,74],[240,80,60],-1));sprite('manC',snowman([232,44,56],[38,158,80],.4));

 // PRESENTS.
 const gift=(x,y,w,h,col,ribbon,bow=1)=>{
  box(x,y-h,w,h,fade(x,0,x+w,0,[0,rgb(col,1.15)],[.7,rgb(col)],[1,rgb(col,.6)]));box(x-3,y-h,w+6,max(8,h*.2),rgb(col,1.25));
  box(x+w*.42,y-h,max(7,w*.16),h,rgb(ribbon));c.strokeStyle='rgba(10,8,24,.75)';c.lineWidth=3;c.strokeRect(x-1,y-h-1,w+2,h+2);
  if(bow){const q=min(w,h)*.30*bow;for(const s of [-1,1]){oval(x+w/2+s*q,y-h-q*.55,q,q*.62,rgb(ribbon),s*-.5);oval(x+w/2+s*q,y-h-q*.55,q*.4,q*.22,rgb(ribbon,.5),s*-.5)}oval(x+w/2,y-h-q*.2,q*.42,q*.4,rgb(ribbon,1.2))}
 };
 const RED=[222,30,44],GOLD=[255,206,84],GREEN=[24,146,70],BLUE=[72,146,236],WHITE=[255,250,240];
 sprite('giftA',()=>gift(-22,24,44,38,GOLD,RED,1.1));sprite('giftB',()=>gift(-22,24,44,38,RED,WHITE,1.1));sprite('giftC',()=>gift(-22,24,44,38,BLUE,GOLD,1.1));
 sprite('chute',()=>{
  for(const x of [-52,-18,18,52])line([[x,-34],[0,0]],'rgb(226,226,240)',3);
  for(let i=0;i<6;i++){const a=-54+i*18;c.save();c.beginPath();c.ellipse(0,-32,56,50,0,PI,TAU);c.clip();box(a,-90,18,60,i&1?'rgb(255,250,246)':'rgb(232,36,48)');c.restore()}
  line([[-54,-32],[54,-32]],'rgb(170,30,44)',4)
 });
 sprite('pile',()=>{
  gift(-108,0,92,70,GOLD,WHITE,1.0);gift(-10,0,104,64,[206,26,40],[255,90,90],1.1);gift(78,0,54,54,[90,170,240],WHITE,.9);
  gift(-92,-72,78,56,GREEN,GOLD,.9);gift(-12,-66,66,52,[90,160,238],WHITE,.9);gift(48,-58,52,46,[250,236,210],RED,.9);
  gift(-66,-128,70,58,GOLD,RED,1.1);gift(8,-120,46,40,RED,GOLD,.9)
 });

 // SLEIGH. Origin: middle of the runners.
 sprite('sleigh',()=>{
  const gold='rgb(255,200,72)',deep='rgb(176,112,28)',G=(pts,w)=>{line(pts,deep,w+4);line(pts.map(p=>p.map((v,i)=>i&1?v-1.5:v)),gold,w)};
  const hull=[[-236,-142],[-216,-60,-170,-28,-120,-26],[150,-26],[212,-28,238,-80,232,-138],[214,-150,206,-120,186,-84],[160,-60,120,-66,84,-82],[20,-112,-40,-132,-112,-112],[-160,-98,-176,-166,-236,-142]];
  shape(hull,fade(0,-150,0,-26,[0,'rgb(206,26,40)'],[.55,'rgb(168,16,30)'],[1,'rgb(104,8,22)']));
  c.save();path(hull);c.closePath();c.clip();for(let i=0;i<9;i++)oval(-180+i*46,-98+9*sin(i),34,7,'rgba(255,96,96,.30)');c.restore();
  // Runners and struts.
  for(const [x,X] of [[-140,-152],[-30,-34],[96,102],[176,190]])G([[x,-28],[X,-4]],8);
  G([[-222,-8],[-262,-10,-262,-50,-232,-50],[-216,-48,-216,-28,-232,-28]],10);G([[-224,-6],[214,-6],[262,-8,268,-52,236,-54],[218,-52,220,-32,234,-32]],10);line([[-206,-13],[196,-13]],'rgb(238,246,255)',5);
  // Rim.
  G([[-222,-128],[-262,-128,-262,-172,-230,-172],[-180,-170,-166,-104,-112,-114],[-40,-134,20,-114,84,-84],[120,-68,160,-62,186,-86],[206,-122,206,-156,236,-156],[262,-154,262,-122,240,-122]],11);
  G([[-222,-128],[-210,-62,-170,-30,-120,-28],[150,-28],[210,-30,238,-80,236,-122]],9);
  // Scrolls and holly.
  G([[-176,-84],[-150,-46,-100,-46,-78,-66],[-66,-86,-96,-96,-104,-80]],5);G([[56,-60],[90,-40,140,-38,168,-58],[180,-74,156,-84,148,-70]],5);G([[-130,-50],[-60,-34,40,-34,120,-46]],4);
  for(const [t,x,y] of [[-.5,-36,-82],[.55,14,-80],[0,-10,-96]]){oval(x,y,27,12,'rgb(30,146,66)',t);line([[x-20*cos(t),y-20*sin(t)],[x+20*cos(t),y+20*sin(t)]],'rgb(140,230,130)',3)}
  for(const [x,y] of [[-18,-68],[-2,-68],[-10,-56]])ball(x,y,10,'rgb(255,110,100)','rgb(214,20,36)');
 });

 // REINDEER. Body with neck and harness, then the head, which turns on the neck.
 sprite('deer',()=>{
  const fur=[178,124,80];
  shape([[-100,-34],[-126,-56,-122,-26,-102,-14]],'rgb(250,238,220)','rgb(190,160,130)',3);
  const body=[[-104,-14],[-106,-44,-70,-50,-30,-42],[0,-38,24,-46,42,-62],[48,-78,50,-92,58,-100],[80,-100,94,-90,98,-74],[104,-52,112,-28,104,4],[92,34,60,40,20,36],[-20,32,-40,28,-60,34],[-96,38,-106,10,-104,-14]];
  shape(body,fade(0,-100,0,42,[0,rgb(fur,1.12)],[.45,rgb(fur,.92)],[.8,rgb(fur,.66)],[1,rgb(fur,.5)]));
  c.save();path(body);c.clip();
  // Pale chest, belly and rump.
  shape([[70,-96],[108,-96],[122,8],[86,32],[96,-10,84,-50,70,-96]],'rgb(248,232,208)');oval(-104,2,20,40,'rgb(238,214,184)');oval(10,42,66,12,'rgb(214,180,142)');
  for(let i=0;i<46;i++){const x=rnd(-96,76),y=rnd(-40,28);line([[x,y],[x-13,y+4]],r()<.5?rgb(fur,1.4):rgb(fur,.55),3)}
  for(let i=0;i<9;i++)line([[88+rnd(-8,10),-84+i*11],[84+rnd(-8,10),-70+i*11]],'rgb(255,250,238)',4);c.restore();
  // Harness.
  line([[-6,-42],[2,0,2,20,-2,36]],'rgb(226,28,42)',13);line([[34,-52],[62,-30,92,-22,108,-14]],'rgb(226,28,42)',13);line([[0,4],[60,4,90,-2,106,-10]],'rgb(200,20,36)',11);
  for(const [x,y] of [[-3,-24],[1,4],[0,26],[46,-42],[68,-28],[92,-20],[34,6],[66,3]])ball(x,y,7.5,'rgb(255,240,150)','rgb(230,150,40)')
 });
 for(const _ of [0])sprite('deerHead',()=>{
  // Origin: where the head meets the neck. Antlers first.
  const horn='rgb(224,178,116)',edge='rgb(120,78,44)';
  const antler=(dx,dy,k)=>{for(const [col,w] of [[edge,13],[horn,8.5]])for(const pts of [[[6,-24],[-10,-56,-50,-46,-88,-66],[-104,-78,-108,-92,-104,-108]],[[-46,-52],[-62,-74,-58,-96,-66,-112]],[[-84,-64],[-104,-62,-122,-72,-132,-84]],[[-20,-46],[-24,-70,-14,-84,-20,-104]],[[8,-26],[14,-46,34,-54,42,-78],[46,-90,40,-102,34,-112]],[[34,-60],[48,-66,58,-78,60,-94]],[[14,-42],[6,-58,10,-72,6,-86]]])line(pts.map(p=>p.map((v,i)=>v*k+(i&1?dy:dx))),k<1?(col===horn?'rgb(168,126,80)':col):col,w)};
  antler(10,-2,.92);
  shape([[-8,-14],[-34,-30,-44,-24,-46,-16],[-36,-2,-20,0,-6,-2]],'rgb(190,136,92)','rgb(100,64,42)',4);
  const head=[[-14,18],[-18,-10,-4,-30,18,-28],[36,-26,50,-12,72,-8],[86,-6,88,10,76,16],[56,22,40,24,26,34],[10,42,-8,36,-14,18]];
  shape(head,fade(0,-28,0,34,[0,'rgb(212,158,108)'],[.55,'rgb(168,114,74)'],[1,'rgb(236,208,176)']));c.save();path(head);c.clip();oval(72,12,24,10,'rgb(246,226,198)');oval(8,34,26,12,'rgb(248,232,208)');c.restore();
  oval(26,-9,7,7.5,'rgb(18,12,16)');oval(28,-12,2.6,2.6,'rgb(255,255,255)');line([[16,-19],[28,-20]],'rgb(250,226,196)',4);line([[80,14],[60,17]],'rgb(90,54,42)',3);oval(80,-1,9,8,'rgb(24,16,20)');
  line([[44,-16],[50,14]],'rgb(226,28,42)',7);line([[46,2],[-2,16]],'rgb(226,28,42)',6);
  antler(0,0,1)
 });

 // SANTA. His hat ends in a tail that motion.js draws; so are arms and legs.
 sprite('santaBody',()=>{
  const coat=[[-46,-112],[-60,-60,-66,-20,-60,22],[-20,34,40,34,66,20],[82,-14,72,-64,44,-104],[20,-126,-26,-128,-46,-112]];
  shape(coat,fade(-60,0,80,0,[0,'rgb(150,14,28)'],[.35,'rgb(226,30,42)'],[.75,'rgb(214,24,38)'],[1,'rgb(140,10,26)']),'rgb(84,6,18)',4);
  c.save();path(coat);c.clip();line([[40,-120],[60,-80,72,-40,60,26]],'rgb(255,250,250)',22);line([[-70,24],[-20,36,40,36,80,18]],'rgb(255,250,250)',22);line([[-70,-12],[-20,2,40,2,90,-14]],'rgb(28,20,30)',18);c.restore();
  c.strokeStyle='rgb(255,206,80)';c.lineWidth=7;c.strokeRect(38,-14,22,19);line([[-34,-84],[-44,-40]],'rgb(150,12,28)',5)
 });
 sprite('santaHead',()=>{
  // White hair and beard around a rosy face that looks to the right.
  const w0='rgb(255,253,250)',w1='rgb(196,206,230)';
  ball(-36,14,28,w0,w1,36);
  const beard=[[-34,0],[-52,40,-40,76,-10,96],[4,92,10,104,26,94],[34,98,46,88,52,78],[72,66,76,40,66,18],[40,4,0,6,-34,0]];
  shape(beard,fade(-40,0,70,90,[0,w1],[.4,w0],[1,w1]));for(let i=0;i<10;i++){const x=-32+i*10;line([[x,30+6*(i&1)],[x+2,54,x-6,66,x+6,84-abs(i-5)*4]],i&1?w0:'rgb(170,184,218)',4)}
  oval(18,-4,46,36,'rgb(244,150,108)');oval(44,8,15,10,'rgb(246,92,80)');oval(-2,10,13,10,'rgb(240,104,84)');ball(64,-2,14,'rgb(255,150,120)','rgb(230,70,60)');
  oval(42,38,17,10,'rgb(150,20,30)');
  shape([[60,8],[44,8,16,14,6,30],[24,34,44,28,56,16],[64,24,78,24,84,14],[78,6,68,6,60,8]],w0,w1,3);
  oval(40,-14,9,11,'rgb(16,10,24)');oval(8,-14,7,10,'rgb(16,10,24)');
  // Hat.
  shape([[-52,-38],[-58,-84,-20,-104,8,-98],[36,-92,54,-70,58,-50]],fade(-50,-100,50,-40,[0,'rgb(160,14,30)'],[.5,'rgb(236,34,46)'],[1,'rgb(190,20,36)']),'rgb(96,6,20)',4);
  line([[-50,-34],[-20,-50,24,-58,58,-46]],w1,28);line([[-50,-36],[-20,-52,24,-60,58,-48]],w0,22)
 });
 // THE ELF: curls, pointed ear and a big smile.
 sprite('faceE',()=>{
  for(const [x,y] of [[-24,-14],[-28,2],[14,-28],[28,-24],[-20,14]])ball(x,y,12,'rgb(214,140,64)','rgb(140,78,30)');
  oval(4,2,34,32,'rgb(250,176,130)');shape([[-20,2],[-50,-16],[-62,-6],[-44,12],[-18,16]],'rgb(246,156,112)','rgb(120,60,40)',4);
  oval(24,10,9,7,'rgb(248,104,88)');ball(39,2,8,'rgb(255,170,130)','rgb(236,96,76)');oval(24,-6,5,7.5,'rgb(24,20,36)');oval(8,-6,4.5,7,'rgb(24,20,36)');oval(26,-8,1.8,2,'#fff');line([[17,-19],[27,-20]],'rgb(150,84,34)',4);
  shape([[8,14],[16,28,30,26,32,12]],'rgb(150,24,36)');line([[11,15],[30,13]],'#fff',5);
  shape([[-34,-16],[-34,-52,-4,-62,16,-54],[36,-46,40,-28,40,-18]],fade(-30,-60,36,-20,[0,'rgb(16,96,52)'],[.5,'rgb(40,176,92)'],[1,'rgb(18,116,60)']),'rgb(8,56,30)',3);line([[-34,-16],[-10,-26,20,-30,41,-18]],'rgb(120,226,130)',9)
 });
 // CHILDREN in woolly hats. The last one faces us, for the one who lies in the snow.
 const child=(hat,skin,hair,front)=>()=>{
  ball(-4,4,30,hair,hair);oval(front?0:5,4,front?29:28,27,skin);
  if(front){for(const s of [-1,1]){oval(s*12,2,4.5,6,'rgb(24,20,36)');oval(s*19,13,7,5,'rgb(255,130,116)')}shape([[-11,14],[-6,26,6,26,11,14]],'rgb(160,30,44)')}
  else{oval(18,1,4.5,7,'rgb(24,20,36)');oval(3,1,4,6,'rgb(24,20,36)');oval(17,13,8,5,'rgb(255,126,112)');ball(31,8,6,skin,'rgb(240,140,116)');line([[10,20],[18,24],[26,18]],'rgb(160,30,44)',5)}
  c.beginPath();c.ellipse(0,-8,34,32,0,PI,TAU);c.fillStyle=fade(-30,0,30,0,[0,rgb(hat,.8)],[.5,rgb(hat,1.15)],[1,rgb(hat,.7)]);c.fill();line([[-32,-8],[-10,-13,14,-13,34,-8]],'rgb(255,250,246)',11);ball(0,-43,10,'rgb(255,255,255)','rgb(200,212,240)')
 };
 sprite('faceA',child([228,40,52],'rgb(250,178,134)','rgb(150,86,40)'));sprite('faceB',child([48,130,236],'rgb(190,116,72)','rgb(60,36,28)'));
 sprite('faceC',child([255,186,40],'rgb(250,184,140)','rgb(226,150,70)'));sprite('faceF',child([240,84,150],'rgb(250,178,134)','rgb(150,86,40)',1));
 return layers
}
