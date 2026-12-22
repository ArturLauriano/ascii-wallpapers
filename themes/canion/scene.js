// Original dusk valley. Runs only at build time and returns far, middle and near planes.
// The sky and the river stay black here: motion.js lights them on every frame.
function paintScene(W,make){
 const L=layout(W),{wide}=L,random=rng(4127),rnd=(a,b)=>mix(a,b,random()),pick=a=>a[floor(random()*a.length)];
 const n1=lattice(11,256,256),n2=lattice(29,256,256),layers=[];let c;
 const layer=()=>{const v=make(W,H);layers.push(v);c=v.getContext('2d');c.lineCap='round';c.lineJoin='round'};
 const fbm=(x,y)=>n1(x,y)*.55+n2(x*2.1,y*2.1)*.3+n1(x*4.3+9,y*4.3)*.15;
 let gain=1.12; // Raised for the middle and near planes, which carry most of the colour.
 const rgb=(p,k)=>'rgb('+clamp8(p[0]*k*gain)+','+clamp8(p[1]*k*gain)+','+clamp8(p[2]*k*gain)+')';
 const mix3=(a,b,k)=>[mix(a[0],b[0],k),mix(a[1],b[1],k),mix(a[2],b[2],k)];
 // One map pixel covers 3 x 4 screen pixels, so shaders paint blocks of that size.
 function shader(x0,x1,y0,y1,f){
  for(let y=floor(y0/4)*4;y<y1;y+=4)for(let x=max(0,floor(x0/3)*3);x<min(W,x1);x+=3){
   const v=f(x+1.5,y+2);if(v){c.fillStyle=v;c.fillRect(x,y,3,4)}
  }
 }
 const line=(pts,col,w)=>{c.strokeStyle=col;c.lineWidth=w;c.beginPath();c.moveTo(pts[0][0],pts[0][1]);for(let i=1;i<pts.length;i++)pts[i].length>2?c.quadraticCurveTo(...pts[i]):c.lineTo(...pts[i]);c.stroke()};
 const poly=(pts,col)=>{c.fillStyle=col;c.beginPath();pts.forEach((p,i)=>i?c.lineTo(...p):c.moveTo(...p));c.closePath();c.fill()};

 function pine(x,y,h,near=1,warm=.5){
  // Saw-toothed tiers with a gilded side towards the sun and a violet-blue shaded side.
  const w=h*rnd(.19,.235),tier=max(17,h/rnd(8,10.5)),seed=rnd(0,90),top=y-h,tw=max(3,h*.0085);
  shader(x-w*1.15-6,x+w*1.15+6,top,y,(X,Y)=>{
   const t=(Y-top)/h,ph=(Y-top)/tier,f=ph-floor(ph),side=X<x?-1:1;
   if(t>.93)return abs(X-x)<tw*1.6?rgb([84,46,50],near*.8):0;
   const jag=.80+.42*n2(floor(ph)*3.7+side*9+seed,seed),hw=w*pow(min(1,t*1.09),.86)*(.50+.50*f)*jag+2,u=(X-x)/hw;
   if(abs(u)>1.24)return 0;
   if(abs(u)>1)return 'rgb(0,0,0)';
   const lit=sat(.56-.72*u+.3*(n1(X*.09+seed,Y*.09)-.5)),tone=lit>.5?mix3([70,142,66],mix3([150,190,72],[255,184,72],warm),lit*2-1):mix3([24,54,88],[70,142,66],lit*2);
   return rgb(tone,near*(.42+.72*f)*(f<.12?.45:1))
  })
 }
 // Rock colours keep their hue when they get bright: a clipped orange would turn yellow and
 // be taken for grass by the wind.
 const stone=(p,k)=>{const v=min(k*gain,250/max(...p));return 'rgb('+clamp8(p[0]*v)+','+clamp8(p[1]*v)+','+clamp8(p[2]*v)+')'};
 function boulder(x,y,a,b,warm=.6){
  const p=[],N=11,ph=rnd(0,6);
  for(let i=0;i<N;i++){const u=TAU*i/N,r=rnd(.8,1.08);p.push([x+cos(u)*a*r,y+max(-1,min(.55,sin(u)))*b*r])}
  poly(p.map(([X,Y])=>[x+(X-x)*1.16+2,y+(Y-y)*1.22+4]),'rgb(2,3,8)');poly(p,stone([118,72,104],1));
  c.save();c.beginPath();p.forEach((q,i)=>i?c.lineTo(...q):c.moveTo(...q));c.closePath();c.clip();
  poly([[x-a,y-b*1.1],[x+a*.7,y-b*1.1],[x+a*rnd(.1,.5),y-b*rnd(.1,.4)],[x-a*1.1,y+b*rnd(-.1,.2)]],stone(mix3([196,126,136],[255,166,112],warm),rnd(.8,1)));
  poly([[x+a*.2,y-b*.2],[x+a*1.1,y-b*.7],[x+a*1.1,y+b],[x,y+b]],stone([72,52,104],rnd(.8,1.2)));
  line([[x-a*.3,y-b*.7],[x-a*.05,y-b*.1],[x-a*.2,y+b*.5]],'rgb(30,18,28)',3.4);c.restore()
 }
 function tuft(x,y,h,k=1,n=9){
  for(let i=0;i<n;i++){
   const dx=rnd(-h*.55,h*.55),l=h*rnd(.55,1.1),lean=rnd(-.35,.35)*h+dx*.5,col=pick([[104,196,74],[176,216,72],[54,150,90],[255,206,86],[142,186,60]]);
   line([[x+dx*.5,y],[x+dx*.6+lean*.3,y-l*.6,x+dx*.5+lean,y-l]],rgb(col,k*rnd(.6,1.1)),max(3.2,h*.075))
  }
 }

 // FAR PLANE: mountains, hazy hills and the valley floor.
 layer();c.fillStyle='#000';c.fillRect(0,0,W,H);
 const px=x=>x/W*9.2;
 const peaks=[[.30,50],[.35,70],[.465,150],[.50,196],[.555,272],[.60,205],[.655,236],[.715,292],[.77,196],[.83,222],[.90,150],[1.0,120]];
 const ridge=x=>{
  let h=0;for(const [p,a] of peaks)h=max(h,a*(1-abs(x/W-p)/(.052+a*.00021)));
  return HORIZON-8-max(0,h*.86+34*(fbm(x*.021,3)-.5)+16*(n2(x*.07,8)-.5))-22
 };
 const tops=new Float32Array(W+20);for(let i=0;i<tops.length;i++)tops[i]=ridge(i);
 shader(W*.27,W,150,HORIZON+12,(x,y)=>{
  const top=tops[x|0],d=y-top;if(d<0)return;
  // Folds run down from the summits; their slope against the sun gives the light.
  const u=x*.017+d*.004*sin(x*.01),fold=q=>fbm(q,y*.012)+.35*abs(n1(q*1.7,y*.02)-.5);
  const slope=(fold(u-.12)-fold(u+.12))*3.1+.5+.24*(tops[min(W+19,(x|0)+14)]-tops[max(0,(x|0)-14)])/26;
  const light=sat(slope),snow=sat((128-d*.92+90*(fbm(x*.03,y*.03)-.5)-(top-215)*.62)/26);
  const rock=mix3([72,52,120],[236,124,84],light),ice=mix3([92,112,214],[255,246,232],smooth(.22,.70,light));
  const haze=smooth(330,500,y);
  return rgb(mix3(mix3(rock,ice,snow),[214,104,96],haze*.55),mix(1.2,.62,haze))
 });
 // Blue hills in front of the mountains.
 shader(W*.30,W,380,HORIZON+30,(x,y)=>{
  const top=482-40*fbm(x*.0032,40)*smooth(.40,.50,x/W)-46*smooth(.55,1,x/W);if(y<top)return;
  return rgb(mix3([176,84,110],[54,92,104],smooth(top,HORIZON,y)),.62+.5*n2(x*.05,y*.08)*(y-top<8?1.7:1))
 });
 shader(0,W,HORIZON,H,(x,y)=>{
  if(abs(x-L.riverMid(y))<L.riverHalf(y)+2)return 'rgb(0,0,0)';
  const k=fbm(x*.03,y*.06);return rgb(mix3([40,96,72],[214,150,62],sat(k*2.4-.85)),.6+.6*k)
 });

 // MIDDLE PLANE: canyon, forest and the meadow where the elk stand.
 layer();gain=1.3;
 // Each mesa stacks coloured strata: bright cliffs, darker scree, a lit rim on every step.
 const strata=[[255,150,70],[232,96,48],[255,188,112],[206,70,48],[246,126,58],[186,62,58]];
 function mesa(top,bands,gain,seed,limit){
  shader(0,W*.42,200,H,(x,y)=>{
   const but=22*(n1(x*.0125+seed,seed)-.5)+8*(n2(x*.05,seed+5)-.5),t=top(x/W)+but*.5,d=y-t;
   if(d<0||!limit(x,y))return;
   const s0=d+but*1.5;let s=s0,i=0,start=0;while(i<bands.length-1&&s>start+bands[i]){start+=bands[i];i++}
   const f=sat((s-start)/bands[i]),cliff=i%2===0;
   // Broad buttresses: flat lit faces beside violet ones, split by a few dark clefts.
   const lean=y*.0011,wall=q=>n1(q*.0105+seed*2+lean,seed+y*.0012)+.16*n2(q*.03+lean*2,seed+y*.003);
   const face=smooth(.18,.74,(wall(x-16)-wall(x+16))*1.9+.52),cleft=smooth(.0,.045,abs(n1(x*.015+seed*2+lean*3,seed+y*.003)-.5));
   const row=floor((s0+10*n2(x*.008,3)+x*.016)/33),bed=strata[mod(row*5+i+seed,6)];
   let col,k;
   if(cliff){
    col=mix3(mix3(bed,[150,48,104],.60),bed,face);k=(.66+.46*face)*(row%2?1:.86)*(.40+.60*cleft);
    if(f*bands[i]<7){col=[255,190,112];k=.80+.3*face}
   }else{const n=n2(x*.03+y*.022,y*.03);col=mix3([146,54,86],[240,126,62],n);k=.46+.40*n}
   const deep=smooth(70,300,d);return rgb(mix3(col,[96,44,120],deep*.5),k*gain*mix(1.12,.42,deep))
  })
 }
 const above=(x,y)=>y<HORIZON+6||x<L.left(y)+8*(n1(y*.09,3)-.5)*3;
 const lerp=points=>u=>{for(let i=1;i<points.length;i++)if(u<=points[i][0]){const [a,p]=points[i-1],[b,q]=points[i];return mix(p,q,(u-a)/(b-a))}return 2000};
 mesa(lerp([[0,236],[.082,232],[.088,276],[.150,282],[.157,334],[.215,340],[.223,392],[.268,398],[.277,444],[.318,452],[.352,508],[.36,524]]),[96,26,104,200],.86,3,above);
 mesa(lerp([[0,366],[.062,362],[.068,414],[.118,420],[.125,486],[.176,494],[.184,560],[.232,570],[.243,628],[.292,646],[.34,740]]),[112,30,120,40,240],1.10,17,above);
 mesa(lerp([[0,652],[.086,644],[.093,694],[.156,700],[.163,744],[.214,750],[.228,790],[.262,806],[.30,870]]),[84,34,200],1.08,41,above);
 // Shrubs and pines at the foot of the cliffs.
 for(let i=0;i<46+wide*40;i++){
  const y=rnd(620,770),x=L.left(y)-12-170*pow(random(),1.6);if(x<0)continue;if(random()<.5)pine(x,y,rnd(44,84)*(y/760),.95,.6);else tuft(x,y,rnd(14,26),.8,6)
 }
 for(let i=0;i<60+wide*40;i++){const y=rnd(560,800),x=L.left(y)-rnd(-6,14);boulder(x,y,rnd(7,20)*y/800,rnd(5,12)*y/800,.8)}
 // The left bank ends in a spit of tumbled rocks that breaks up into the current.
 const spit=[];
 for(let i=0;i<64+wide*34;i++){
  const y=mix(775,1000,pow(random(),.85)),edge=L.left(y)+34*smooth(800,960,y),x=edge-rnd(0,1)*(70+W*.085*smooth(780,960,y));
  if(x>-40)spit.push([x,y,rnd(26,62)*mix(.62,1.12,smooth(780,1000,y))])
 }
 for(let i=0;i<13+wide*7;i++){const y=rnd(850,1035);spit.push([L.left(y)+rnd(30,120),y,rnd(10,24)])}
 spit.sort((a,b)=>a[1]-b[1]).forEach(([x,y,a])=>boulder(x,y,a,a*rnd(.55,.8),rnd(.5,.95)));
 // Right bank.
 const crest=x=>mix(566,706,smooth(.50,.66,x/W))-34*smooth(.70,1,x/W);
 shader(W*.30,W,540,H,(x,y)=>{
  if(x<L.right(y)+14*(n1(y*.07,9)-.5)||y<crest(x)-60*smooth(.62,.52,x/W))return;
  const k=fbm(x*.022,y*.034),fine=n2(x*.16,y*.10),near=smooth(560,1000,y);
  const sun=.24+.76*smooth(.28,.76,fbm(x*.0062+3,y*.013+.004*x)),grass=mix3([34,104,84],mix3([120,178,62],[255,200,84],smooth(.45,.8,k)),sun);
  return rgb(grass,(.54+.38*sun+.24*(fine-.5))*mix(.85,1.1,near))
 });
 // Forest, painted from the horizon towards the viewer.
 const trees=[];
 for(let i=0;i<74+wide*78;i++){
  const u=pow(random(),.8),x=W*mix(.505,1.02,u),depth=random();
  const y=mix(556,712,depth)+18*smooth(.7,1,x/W);
  if(x<L.right(y)+24)continue;
  trees.push([x,y,mix(96,250,depth)*mix(.72,1.28,smooth(.52,.95,x/W))*rnd(.8,1.18),mix(.62,1,depth)])
 }
 for(let i=0;i<34+wide*30;i++)trees.push([W*rnd(.375,.475),rnd(518,560),rnd(34,62),.7]);
 trees.sort((a,b)=>a[1]-b[1]).forEach(t=>{if(abs(t[0]-L.riverMid(t[1]))>L.riverHalf(t[1])+4)pine(...t,.5)});
 for(let i=0;i<120+wide*90;i++){const y=rnd(700,1070),x=rnd(L.right(y)+20,W);tuft(x,y,rnd(14,30)*y/900,.72,7)}
 for(const [u,y,h] of [[.835,752,590],[.948,790,752],[1.004,738,540],[.705,722,330]])pine(W*u,y,h,1.12,.8);

 // Grass where the herd feeds. It stays behind the animals, which walk across it.
 for(const [x,y,s] of L.herd)for(let i=0;i<13;i++)tuft(x+rnd(-1.7,1.7)*s,y+rnd(5,16),s*rnd(.18,.32),.85,6);
 // Right bank rocks come last, so no blade is ever painted across them.
 const shore=[];
 for(let i=0;i<96+wide*60;i++){const y=590+480*pow(random(),.85),near=max(.62,y/930);shore.push([L.right(y)+rnd(-10,30)*near,y,rnd(17,37)*near])}
 shore.sort((a,b)=>a[1]-b[1]).forEach(([x,y,a])=>boulder(x,y,a,a*rnd(.58,.80),.8));

 // NEAR PLANE: rocks and grass that frame the lower edge, below every hoof.
 layer();
 for(let i=0;i<54+wide*44;i++)tuft(W*rnd(.34,1.01),rnd(1066,1096),rnd(40,78),.95,10);
 // Whole rocks in front of the grass, spaced so that each one keeps its own outline.
 for(let x=W*.365;x<W*1.01;){const a=rnd(30,58);boulder(x+a,rnd(1044,1068),a,a*rnd(.62,.80),.75);x+=a*2+rnd(-6,120)}
 return layers
}
