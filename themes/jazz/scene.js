// A seaside jazz club at dusk. Runs only at build time and returns far, middle and near planes.
// Far: sky and sea behind the glass. Middle: the room, with a hole for the window. Near: empty.
// People, instruments, chairs and tables are drawn by motion.js.
function paintScene(W,make){
 const L=layout(W),layers=[],r=rng(9137);let c;for(let i=0;i<5;i++)r();
 const layer=()=>{const v=make(W,H);layers.push(v);c=v.getContext('2d');c.lineCap='round';c.lineJoin='round'};
 const rnd=(a,b)=>mix(a,b,r()),rgb=(p,k=1)=>'rgb('+clamp8(p[0]*k)+','+clamp8(p[1]*k)+','+clamp8(p[2]*k)+')';
 const poly=(pts,col)=>{c.fillStyle=col;c.beginPath();pts.forEach((p,i)=>i?c.lineTo(...p):c.moveTo(...p));c.closePath();c.fill()};
 const line=(pts,col,w)=>{c.strokeStyle=col;c.lineWidth=w;c.beginPath();pts.forEach((p,i)=>i?c.lineTo(...p):c.moveTo(...p));c.stroke()};
 const oval=(x,y,a,b,col,t=0)=>{c.fillStyle=col;c.beginPath();c.ellipse(x,y,a,b,t,0,TAU);c.fill()};
 const fade=(x0,y0,x1,y1,...stops)=>{const g=c.createLinearGradient(x0,y0,x1,y1);stops.forEach(([p,col])=>g.addColorStop(p,col));return g};
 const glow=(x,y,rx,ry,col,a)=>{c.save();c.translate(x,y);c.scale(1,ry/rx);const g=c.createRadialGradient(0,0,0,0,0,rx),[R,G,B]=col;g.addColorStop(0,`rgba(${R},${G},${B},${a})`);g.addColorStop(.5,`rgba(${R},${G},${B},${a*.36})`);g.addColorStop(1,`rgba(${R},${G},${B},0)`);c.fillStyle=g;c.fillRect(-rx,-rx,rx*2,rx*2);c.restore()};

 // SKY AND SEA. motion.js moves the water; the colour painted here is only its base.
 layer();
 c.fillStyle=fade(0,90,0,HORIZON,[0,'rgb(16,30,84)'],[.36,'rgb(34,58,132)'],[.62,'rgb(84,76,146)'],[.80,'rgb(190,92,112)'],[.93,'rgb(255,122,70)'],[1,'rgb(255,150,84)']);c.fillRect(0,0,W,HORIZON);
 glow(L.sun,HORIZON,760,120,[255,170,90],.55);
 for(let i=0;i<W/70;i++){const y=rnd(180,372),x=rnd(0,W),w=rnd(60,230),warm=smooth(180,360,y);c.globalAlpha=rnd(.35,.8);
  poly([[x-w,y+rnd(-2,3)],[x-w*.3,y-rnd(3,8)],[x+w*.5,y-rnd(4,12)],[x+w,y-rnd(4,10)],[x+w*.4,y+4],[x-w*.4,y+5]],rgb([mix(150,255,warm),mix(96,130,warm),mix(150,96,warm)]))}
 c.globalAlpha=1;
 c.fillStyle=fade(0,HORIZON,0,SILL,[0,'rgb(96,104,176)'],[.2,'rgb(52,84,160)'],[1,'rgb(28,66,124)']);c.fillRect(0,HORIZON,W,H-HORIZON);
 // Headland far away and rocks near the shore.
 const hx=W-(W<2200?250:W<3000?420:640);
 poly([[hx-40,HORIZON+4],[hx+50,HORIZON-10],[hx+120,HORIZON-34],[hx+220,HORIZON-46],[W+10,HORIZON-58],[W+10,HORIZON+8],[hx,HORIZON+8]],'rgb(28,30,48)');
 for(const [x,y,R] of L.rocks){
  poly([[x-R*1.25,y+R*.34],[x-R*.8,y-R*.10],[x-R*.3,y-R*.42],[x+R*.15,y-R*.52],[x+R*.6,y-R*.22],[x+R*1.2,y+R*.34]],'rgb(58,48,58)');
  poly([[x-R*.75,y-R*.08],[x-R*.3,y-R*.42],[x+R*.15,y-R*.52],[x-R*.05,y-R*.16],[x-R*.5,y+R*.10]],'rgb(134,92,88)')
 }

 // THE ROOM.
 layer();
 // Wooden wall on the left, curtain, and the low wall under the glass.
 c.fillStyle=fade(0,0,L.left,0,[0,'rgb(62,30,16)'],[.7,'rgb(104,54,28)'],[1,'rgb(140,76,38)']);c.fillRect(0,0,L.left,FLOOR_Y);
 for(let x=8;x<L.left;x+=19)line([[x,180],[x+rnd(-2,2),FLOOR_Y]],'rgba(30,12,6,.55)',3);
 const drape=L.left*.60;
 for(let x=0;x<drape;x+=17){const k=.5+.5*sin(x*.19+1.2*sin(x*.031));poly([[x,176],[x+18,176],[x+18+4*k,FLOOR_Y+4],[x+2,FLOOR_Y+4]],rgb([190,26,40],.30+.75*k))}
 c.fillStyle=fade(0,170,0,360,[0,'rgba(10,2,2,.75)'],[1,'rgba(10,2,2,0)']);c.fillRect(0,170,drape+6,190);
 c.fillStyle=fade(0,SILL,0,FLOOR_Y,[0,'rgb(176,96,46)'],[.16,'rgb(112,56,28)'],[1,'rgb(58,27,15)']);c.fillRect(L.left,SILL,W,FLOOR_Y-SILL+4);
 for(let x=L.left;x<W;x+=46)line([[x,SILL+10],[x,FLOOR_Y]],'rgba(30,12,6,.7)',3);
 // Brass disc on the wall with a soft light behind it.
 {const x=mix(drape,L.left,.52),y=330,R=(L.left-drape)*.30;glow(x,y,R*3.4,R*3.4,[255,160,70],.55);oval(x,y,R,R,'rgb(226,160,80)');oval(x+R*.16,y-R*.10,R*.74,R*.74,'rgb(120,66,32)')}

 // CEILING. Curved slats that open towards us, lit from the cove along the window.
 const top=x=>L.top(x),vx=L.cx+60,step=W<2200?27:30;
 poly([[0,0],[W,0],...Array.from({length:49},(_,i)=>[W-W*i/48,top(W-W*i/48)-4])],'rgb(18,7,4)');
 const slat=(bx,v)=>{const y0=top(max(0,min(W,bx)))-14,tx=vx+(bx-vx)*2.15,u=v*v*(3-2*v),bend=95*sin(PI*v)*(bx<vx?1:-1)*sat(abs(bx-vx)/500);return [mix(bx,tx,mix(v,u,.55))+bend,mix(y0,-14,v)]};
 for(let bx=-W*.12;bx<W*1.12;bx+=step){
  const a=[],b=[];for(let i=0;i<=16;i++){a.push(slat(bx,i/16));b.push(slat(bx+step*.52,i/16))}
  const near=exp(-(((bx-L.sun)/(W*.36))**2));
  for(let i=0;i<16;i++){const v=i/16,k=pow(1-v,1.7);poly([a[i],a[i+1],b[i+1],b[i]],rgb([mix(74,255,k),mix(32,146,k),mix(15,58,k)],.82+.30*near))}
 }
 const edge=o=>Array.from({length:97},(_,i)=>[W*i/96,top(W*i/96)+o]);
 for(const [w,a] of [[60,.10],[34,.16],[16,.35]])line(edge(-16),`rgba(255,140,50,${a})`,w);
 line(edge(-9),'rgb(255,206,130)',7);line(edge(3),'rgb(120,60,28)',14);

 // THE WINDOW is a hole in this plane.
 c.globalCompositeOperation='destination-out';
 poly([[L.left,top(L.left)+12],...edge(12).filter(p=>p[0]>L.left),[W+4,SILL],[L.left,SILL]],'#000');
 c.globalCompositeOperation='source-over';
 for(const x of [L.left+5,...L.posts])line([[x,top(x)+8],[x,SILL]],'rgb(40,24,20)',11);
 line([[L.left,SILL],[W,SILL]],'rgb(230,140,70)',6);
 // Handrail outside.
 line([[L.left+10,506],[W,506]],'rgb(66,54,60)',8);

 // FLOOR: dark planks with long warm reflections.
 c.fillStyle=fade(0,FLOOR_Y,0,H,[0,'rgb(98,44,26)'],[.35,'rgb(62,28,22)'],[1,'rgb(30,14,18)']);c.fillRect(0,FLOOR_Y,W,H-FLOOR_Y);
 for(let y=FLOOR_Y+6,s=7;y<H;y+=s,s*=1.17){line([[0,y],[W,y]],'rgba(16,6,8,.75)',2.4);for(let x=rnd(-200,0);x<W;x+=rnd(180,420))line([[x,y],[x-4,y+s]],'rgba(16,6,8,.7)',2.4)}
 // Reflections: long soft columns, broken by the joints between the planks.
 const shine=(x,y0,y1,w,col,a)=>{for(let y=y0;y<y1;y+=6){const v=(y-y0)/(y1-y0),k=pow(sin(PI*pow(v,.62)),.9)*a*rnd(.72,1.08),q=w*(.8+.5*v)*rnd(.86,1.12),g=c.createLinearGradient(x-q,0,x+q,0);g.addColorStop(0,`rgba(${col},0)`);g.addColorStop(.5,`rgba(${col},${k})`);g.addColorStop(1,`rgba(${col},0)`);c.fillStyle=g;c.fillRect(x-q,y,q*2,5)}};
 for(let i=-5;i<=5;i++)shine(L.cx+i*118*L.k+rnd(-16,16),846,H+90,rnd(46,74),i%2?'255,170,84':'255,122,62',mix(.95,.6,abs(i)/5));
 for(let x=60;x<W;x+=190)if(abs(x-L.cx)>L.stage.rx*.96)shine(x+rnd(-30,30),FLOOR_Y+10,H,rnd(34,60),'255,140,66',.55);
 for(const t of L.tables)shine(t.x,t.y-10,t.y+150,70,'255,190,96',.9);

 // STAGE: a round platform with a rug.
 const S=L.stage;
 oval(S.x,S.y+S.rim+16,S.rx+22,S.ry+10,'rgba(8,3,4,.75)');
 oval(S.x,S.y+S.rim,S.rx,S.ry,'rgb(96,46,24)');
 c.save();c.beginPath();c.ellipse(S.x,S.y+S.rim,S.rx,S.ry,0,0,PI);c.ellipse(S.x,S.y,S.rx,S.ry,0,PI,0,true);c.clip();
 c.fillStyle=fade(S.x-S.rx,0,S.x+S.rx,0,[0,'rgb(70,32,18)'],[.3,'rgb(186,98,46)'],[.5,'rgb(224,124,58)'],[.7,'rgb(186,98,46)'],[1,'rgb(70,32,18)']);c.fillRect(S.x-S.rx,S.y,S.rx*2,S.ry+S.rim);
 for(let i=-30;i<=30;i++){const x=S.x+S.rx*sin(i/30*PI/2);line([[x,S.y],[x,S.y+S.ry+S.rim]],'rgba(44,18,10,.7)',3)}c.restore();
 oval(S.x,S.y,S.rx,S.ry,'rgb(255,160,78)');oval(S.x,S.y+2,S.rx-9,S.ry-5,'rgb(104,50,28)');
 oval(S.x,S.y+1,S.rx-44,S.ry-12,'rgb(196,120,74)');oval(S.x,S.y+1,S.rx-58,S.ry-15,'rgb(96,26,30)');oval(S.x,S.y+1,S.rx-104,S.ry-22,'rgb(50,34,58)');oval(S.x,S.y+1,S.rx-120,S.ry-25,'rgb(120,34,34)');
 for(let ring=0;ring<4;ring++){const q=[.88,.70,.50,.28][ring],n=[54,34,24,12][ring];for(let i=0;i<n;i++){const g=(i+ring*.3)*TAU/n,x=S.x+cos(g)*(S.rx-60)*q,y=S.y+1+sin(g)*(S.ry-16)*q;oval(x,y,ring%2?15:10,4.4,ring%2?'rgb(214,150,92)':i%2?'rgb(224,120,80)':'rgb(92,110,140)')}}
 glow(L.sax.x,L.sax.y-6,330,70,[255,186,110],.42);

 // PLANTS in brass pots.
 const plant=(x,y,s,n,seed)=>{
  const q=rng(seed);q();q();q();
  c.fillStyle=fade(x-s*.30,0,x+s*.30,0,[0,'rgb(92,50,18)'],[.3,'rgb(255,190,92)'],[.55,'rgb(176,104,42)'],[1,'rgb(78,40,16)']);
  c.beginPath();c.moveTo(x-s*.29,y-s*.62);c.lineTo(x+s*.29,y-s*.62);c.lineTo(x+s*.24,y);c.lineTo(x-s*.24,y);c.fill();oval(x,y,s*.24,s*.05,'rgb(90,50,20)');oval(x,y-s*.62,s*.29,s*.06,'rgb(40,22,12)');
  for(let i=0;i<n;i++){
   const g=-PI/2+mix(-1.45,1.45,(i+.5)/n)+(q()-.5)*.3,l=s*mix(.75,1.35,q())*(1-.22*abs(cos(g))),x1=x+cos(g)*l*.95,y1=y-s*.62+sin(g)*l+abs(cos(g))*s*.30,k=mix(.55,1.25,q());
   c.strokeStyle='rgb(60,84,36)';c.lineWidth=5;c.beginPath();c.moveTo(x,y-s*.62);c.quadraticCurveTo(x+cos(g)*l*.35,y-s*.62+sin(g)*l*1.0,x1,y1);c.stroke();
   const d=atan2(y1-(y-s*.62+sin(g)*l),x1-(x+cos(g)*l*.35));
   for(let e=-2;e<=2;e++){const t=d+e*.42,m=s*mix(.36,.26,abs(e)/2);oval(x1+cos(t)*m*.55,y1+sin(t)*m*.55,m*.62,m*.17,rgb([66,142,62],k*(e%2?.75:1.1)),t)}
  }
 };
 plant(L.left*.80,FLOOR_Y+62,W<2200?150:180,11,31);if(W>2200)plant(L.left*.22,FLOOR_Y+80,210,11,77);if(W>3000)plant(W-150,FLOOR_Y+50,180,11,53);
 // The room sinks into black towards the corners.
 for(const [x0,x1] of [[0,W*.10],[W,W*.90]]){c.globalCompositeOperation='source-atop';c.fillStyle=fade(x0,0,x1,0,[0,'rgba(0,0,0,.5)'],[1,'rgba(0,0,0,0)']);c.fillRect(min(x0,x1),0,W*.10,H);c.globalCompositeOperation='source-over'}
 layer();
 return layers
}
