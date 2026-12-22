// Original stadium between green hills. Runs only at build time and returns far, middle and near planes.
// Sky and seats stay black here: motion.js lights the sky and fills the stands on every frame.
function paintScene(W,make){
 const L=layout(W),{wide}=L,n1=lattice(11,256,256),n2=lattice(29,256,256),layers=[];let c;
 const layer=()=>{const v=make(W,H);layers.push(v);c=v.getContext('2d');c.lineCap='round';c.lineJoin='round'};
 const fbm=(x,y)=>n1(x,y)*.55+n2(x*2.1,y*2.1)*.3+n1(x*4.3+9,y*4.3)*.15;
 const rgb=(p,k=1)=>'rgb('+clamp8(p[0]*k)+','+clamp8(p[1]*k)+','+clamp8(p[2]*k)+')';
 function shader(x0,x1,y0,y1,f){
  const p=TYPE.mapX,q=TYPE.mapY;
  for(let y=floor(y0/q)*q;y<y1;y+=q)for(let x=max(0,floor(x0/p)*p);x<min(W,x1);x+=p){const v=f(x+p/2,y+q/2);if(v){c.fillStyle=v;c.fillRect(x,y,p,q)}}
 }
 const blend3=(a,b,k)=>[mix(a[0],b[0],k),mix(a[1],b[1],k),mix(a[2],b[2],k)];
 const poly=(pts,col)=>{c.fillStyle=col;c.beginPath();pts.forEach((p,i)=>i?c.lineTo(...p):c.moveTo(...p));c.closePath();c.fill()};
 const line=(pts,col,w)=>{c.strokeStyle=col;c.lineWidth=w;c.beginPath();pts.forEach((p,i)=>i?c.lineTo(...p):c.moveTo(...p));c.stroke()};
 layer();c.fillStyle='#000';c.fillRect(0,0,W,H);

 // MIDDLE PLANE. Hills first: far blue ones, then the two green massifs with bare rock faces.
 layer();
 const hill=(peaks,rough,seed)=>x=>{let h=0;for(const [p,a,w] of peaks){const u=(x/W-p)/w;h=max(h,a*exp(-u*u))}return 262-h-rough*(fbm(x*.016+seed,seed)-.5)-rough*.4*(n2(x*.07,seed)-.5)};
 const far=hill([[.54,92,.09],[.66,104,.07],[.80,118,.09],[1.0,150,.10]],26,7);
 shader(0,W,30,262,(x,y)=>{
  const t=far(x);if(y<t)return;
  const k=fbm(x*.03,y*.03),near=smooth(.45,1,x/W);
  return rgb(blend3(blend3([46,84,104],[70,112,96],k),blend3([96,110,60],[190,150,70],k),near*.7),y-t<6?1.25:.62+.5*k)
 });
 const big=hill([[.055,176,.07],[.115,186,.055],[.19,120,.08],[.27,96,.07],[.385,158,.038],[.43,92,.05],[.33,74,.06]],38,3);
 const rockAt=(x,y)=>max(smooth(.075,.0,abs(x/W-.128))*smooth(76,104,y)*smooth(190,150,y),smooth(.034,.0,abs(x/W-.383))*smooth(112,136,y)*smooth(226,186,y),.8*smooth(.03,.0,abs(x/W-.02))*smooth(120,150,y));
 shader(0,W*.60,30,266,(x,y)=>{
  const t=big(x);if(y<t)return;
  const fold=q=>fbm(q,y*.014),light=sat((fold(x*.024+.13)-fold(x*.024-.13))*3+.46+.12*(big(x-10)-big(x+10))/10*-1);
  const rock=rockAt(x,y)*1.5+fbm(x*.03,y*.02)-.62>.42;
  if(rock){const crack=abs(n1(x*.06+y*.01,y*.012)-.5)<.07;return rgb(blend3([96,74,78],[244,190,140],light),crack?.42:1)}
  const tree=n2(x*.12,y*.13);
  return rgb(blend3([18,66,46],[136,176,56],light*.75+.25*tree),y-t<6?1.2:.55+.62*tree)
 });

 // Roof: warm translucent panels between white ribs, a bright rim and lamps along the eave.
 const inside=(x,y)=>y>L.rim(x)&&y<L.eave(x);
 shader(0,W,110,364,(x,y)=>{
  if(!inside(x,y))return;
  const t=L.rim(x),b=L.eave(x),v=(y-t)/(b-t),sun=smooth(.35,1,x/W);
  if(y-t<9)return rgb([255,250,236],1);
  if(y-t<13)return rgb([40,34,40]);
  const lean=(x-W*.5)*(1+.16*v),panel=mod(lean/(W/(L.bays*8)),1),band=mod(v*5,1);
  if(v>.86)return rgb([26,20,26],1);
  const glow=blend3([120,96,82],[255,196,104],sat(sun*.8+.25*n1(x*.01,y*.02)));
  return rgb(glow,(panel<.13||band<.12?.36:.86)*mix(1.22,.52,v))
 });
 // Branching steel columns, one on every stairway.
 for(let i=0;i<=L.bays;i++){
  const x=W*i/L.bays,foot=L.eave(x)+16,top=L.rim(x)+16,mid=L.eave(x)-30,s=x<W/2?1:-1,w=W/L.bays;
  for(const [dx,k] of [[-.34,.7],[-.15,.95],[.15,.95],[.34,.7]]){const X=x+dx*w,Y=L.rim(max(0,min(W,X)))+18;line([[x,mid],[X,Y]],'rgb(8,6,10)',15);line([[x,mid],[X,Y]],rgb([255,246,226],k),7)}
  line([[x,mid-4],[x,foot]],'rgb(8,6,10)',22);line([[x,mid-4],[x,foot]],'rgb(255,250,236)',12)
 }
 // Hospitality box, ribbon boards and the wall around the pitch.
 const cx=W*.5,by=L.rib1(cx)-34;
 c.fillStyle='rgb(12,10,14)';c.fillRect(cx-150,by-6,300,38);c.fillStyle='rgb(214,210,204)';c.fillRect(cx-150,by-6,300,7);
 for(let i=0;i<12;i++){c.fillStyle=i%3?'rgb(255,214,120)':'rgb(150,120,70)';c.fillRect(cx-140+i*24,by+7,15,19)}
 // Boards stay near black: motion.js runs the lights on them.
 for(const [f,h] of [[L.rib1,12],[L.rib2,12],[L.wall,20]])shader(0,W,300,640,(x,y)=>{const v=y-f(x);return v>=0&&v<h?'rgb(10,26,12)':0});

 // Pitch: mown stripes that converge to the vanishing point, worn patches and white lines.
 shader(0,W,600,H,(x,y)=>{
  if(y<L.turf(x))return;
  const d=EYE/(y-HORIZON),X=(x-W*.5)*d/LENS,px=LENS/d,stripe=floor(X/2.35+400.5)%2;
  const g=fbm(x*.021,y*.05),blade=n2(x*.22,y*.16),sun=smooth(-.2,1,x/W+.25*(1-(y-600)/480));
  const col=blend3(blend3([28,82,26],[44,112,30],g),blend3([92,142,34],[136,170,42],g),stripe*.62+.26*sun*g);
  // Lines grow with nearness but never get thinner than a letter.
  const lw=max(4.6,.085*px),dy=EYE/(d*d);
  const circle=Math.hypot(X,d-20.7),ring=abs(circle-3.4)*(Math.hypot(X*px,(d-20.7)*dy)/(circle+.001));
  const on=abs(x-W*.5)<lw*.62||ring<max(5.4,lw*.66)&&circle>1||abs(d-TOUCH)*dy<3.4||Math.hypot(X*px,(d-20.7)*dy)<lw*1.2;
  if(on)return rgb([236,244,226],1);
  return rgb(col,(.92+.46*blade)*mix(.90,1.06,smooth(620,1000,y)))
 });
 layer();
 return layers
}
