// Storm-lit mountains, the marble board and its gilded rim. Runs only at build time.
// The open sky stays black here: motion.js lights it on every frame.
function paintScene(W,make){
 const L=layout(W),{wide}=L,random=rng(9137),rnd=(a,b)=>mix(a,b,random()),n1=lattice(11,256,256),n2=lattice(29,256,256),layers=[];let c;
 const layer=()=>{const v=make(W,H);layers.push(v);c=v.getContext('2d');c.lineCap='round';c.lineJoin='round'};
 const fbm=(x,y)=>n1(x,y)*.55+n2(x*2.1,y*2.1)*.3+n1(x*4.3+9,y*4.3)*.15;
 const rgb=(p,k=1)=>'rgb('+clamp8(p[0]*k)+','+clamp8(p[1]*k)+','+clamp8(p[2]*k)+')';
 const sum=(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]],times=(a,k)=>[a[0]*k,a[1]*k,a[2]*k];
 const mix3=(a,b,k)=>[mix(a[0],b[0],k),mix(a[1],b[1],k),mix(a[2],b[2],k)];
 function shader(x0,x1,y0,y1,f){
  const p=TYPE.mapX,q=TYPE.mapY;for(let y=floor(y0/q)*q;y<y1;y+=q)for(let x=max(0,floor(x0/p)*p);x<min(W,x1);x+=p){const v=f(x+p/2,y+q/2);if(v){c.fillStyle=v;c.fillRect(x,y,p,q)}}
 }
 const poly=(pts,col)=>{c.fillStyle=col;c.beginPath();pts.forEach((p,i)=>i?c.lineTo(...p):c.moveTo(...p));c.closePath();c.fill()};
 const line=(pts,col,w)=>{c.strokeStyle=col;c.lineWidth=w;c.beginPath();pts.forEach((p,i)=>i?c.lineTo(...p):c.moveTo(...p));c.stroke()};

 // FAR PLANE.
 layer();c.fillStyle='#000';c.fillRect(0,0,W,H);
 const peaks=[[-.02,190],[.10,250],[.160,300],[.215,330],[.262,250],[.31,120],[.40,70],[.47,95],[.555,170],[.60,130],[.68,230],[.78,280],[.90,250],[1.02,300]];
 const top=x=>{let h=30;for(const [p,a] of peaks)h=max(h,a*(1-abs(x/W-p)/(.060+a*.00016)));return FAR+8-h*.92-42*(fbm(x*.018,3)-.5)-18*(n2(x*.07,8)-.5)};
 shader(0,W,120,FAR+12,(x,y)=>{
  const t=top(x),d=y-t;if(d<0)return;
  const day=smooth(.60,.15,x/W),fold=q=>fbm(q,y*.013),light=sat((fold(x*.02-.14)-fold(x*.02+.14))*3.2+.45+.10*(top(x+12)-top(x-12))/10*(x/W<.2?-1:1));
  const cold=mix3([44,40,72],[120,104,128],light),gold=mix3([84,50,72],[255,178,92],light),hell=mix3([40,22,40],[134,62,58],light);
  return rgb(mix3(mix3(cold,hell,smooth(.5,.95,x/W)),gold,day*.75),(d<7?1.25:.86)*mix(1,.55,smooth(330,FAR,y)))
 });
 // Castles: curtain walls, buttresses and many towers, each with lit, middle and shaded faces,
 // courses of stone, a corbelled crown, a tiled spire and a pennant.
 function castle(x,y,s,wall,roof,window,flag,plan){
  const box=(x0,y0,x1,y1,col,k)=>{c.fillStyle=rgb(col,k);c.fillRect(x+x0*s,y+y0*s,(x1-x0)*s,(y1-y0)*s)};
  const crown=(x0,x1,y0,k)=>{box(x0-2.5,y0-4,x1+2.5,y0+3,wall,k*1.1);for(let u=x0-2.5;u<x1;u+=5.2)box(u,y0-9,u+2.9,y0-4,wall,k*1.1)};
  const tower=(dx,w,h,r,base=12)=>{
   const l=dx-w/2,e=dx+w/2;
   poly([[x+(l-3)*s,y+base*s],[x+(l-3)*s,y-(h+6)*s],[x+dx*s,y-(h+r+8)*s],[x+(e+3)*s,y-(h+6)*s],[x+(e+3)*s,y+base*s]],'#000');
   box(l,-h,l+w*.42,base,wall,1.08);box(l+w*.42,-h,l+w*.72,base,wall,.78);box(l+w*.72,-h,e,base,wall,.46);
   for(let v=-h+9;v<base;v+=9)box(l,v,e,v+1.1,wall,.40);
   for(let v=-h+13,i=0;v<base-8;v+=17,i++){c.fillStyle=rgb(window);for(const u of w>22?[-.2,.16]:[-.04]){const X=x+(dx+u*w)*s;c.beginPath();c.arc(X,y+v*s,1.9*s,PI,0);c.rect(X-1.9*s,y+v*s,3.8*s,6*s);c.fill()}}
   crown(l,e,-h,1);
   if(r){
    const X=x+dx*s,Y=y-(h+5)*s,q=w*.62*s;poly([[X-q,Y],[X,Y-r*s],[X-q*.1,Y]],rgb(roof,1.12));poly([[X-q*.1,Y],[X,Y-r*s],[X+q*.4,Y]],rgb(roof,.82));poly([[X+q*.4,Y],[X,Y-r*s],[X+q,Y]],rgb(roof,.5));
    line([[X,Y-r*s],[X,Y-(r+13)*s]],rgb(wall,1),1.8);if(flag)poly([[X,Y-(r+13)*s],[X+13*s,Y-(r+10)*s],[X,Y-(r+6)*s]],rgb(flag))
   }
  };
  // Aqueduct running to the side.
  for(let i=0;i<plan.arches;i++){const l=98+i*17;box(l,-30+i*1.5,l+17,-24+i*1.5,wall,.95);box(l,-24+i*1.5,l+4.5,22,wall,.72);box(l+4.5,-24+i*1.5,l+6.2,22,wall,.4)}
  for(const t of plan.back)tower(...t);
  box(-104,-34,100,16,wall,.80);for(let v=-28;v<16;v+=8)box(-104,v,100,v+1,wall,.42);for(let u=-96;u<98;u+=24)box(u,-34,u+4,16,wall,.52);crown(-104,100,-34,.95);
  for(const t of plan.front)tower(...t);
  // Gatehouse.
  c.fillStyle='rgb(18,10,18)';c.beginPath();c.arc(x+2*s,y-8*s,9*s,PI,0);c.rect(x-7*s,y-8*s,18*s,24*s);c.fill();c.fillStyle=rgb(window,.8);for(let i=0;i<4;i++)c.fillRect(x+(-5+i*4.6)*s,y-14*s,1.3*s,28*s)
 }
 const grand={arches:5,back:[[-58,17,70,34],[60,18,78,36],[-30,19,104,42],[34,19,98,40],[-12,15,126,40],[16,15,118,38],[2,26,150,64]],front:[[-98,22,44,26],[-70,17,54,24],[94,23,48,28],[68,17,60,26],[-40,20,66,30],[44,20,70,32],[-15,16,58,0],[19,16,58,0]]};
 const small={arches:4,back:[[-34,17,70,34],[36,17,76,34],[2,22,104,48]],front:[[-88,20,38,24],[84,20,42,26],[-54,17,52,26],[56,17,56,28],[-15,15,44,0],[19,15,44,0]]};
 const cx=W*.224,cy=min(top(cx-60),top(cx+60),top(cx))+44;
 castle(cx,cy,1.06,[255,212,146],[226,120,76],[255,240,170],[70,110,255],grand);
 castle(W*.345,top(W*.345)+26,.66,[226,162,112],[176,92,74],[255,214,130],null,small);
 castle(W*.585,top(W*.585)+24,.86,[116,96,130],[92,60,96],[255,120,40],null,small);
 if(W>2400)castle(W*.950,top(W*.950)+30,.98,[126,70,76],[104,44,56],[255,116,40],[150,30,30],grand);

 // MIDDLE PLANE: the board. Supersampled, because the far ranks are only a few letters tall.
 layer();
 const vein=(X,Z,s)=>abs(fbm(X*s+3,Z*s)-.5+.10*sin(X*3+Z*2));
 function marble(x,y){
  const d=EYE/(y-HORIZON),X=(x-W*.5)*d/LENS,file=floor(X/SQUARE+400.5),rank=floor(d/SQUARE),white=(file+rank)%2===0;
  const fx=mod(X/SQUARE+400.5,1),fz=mod(d/SQUARE,1),px=SQUARE*LENS/d,edge=min(fx,1-fx)*px<2.2||min(fz,1-fz)*SQUARE*EYE/(d*d)<2;
  const day=smooth(.62,.10,x/W),hell=smooth(.50,.95,x/W),v=vein(X*4,d*4,1.0),slab=n2(file*7.3+.5,rank*5.1+.5);
  let col=white?mix3([168,158,164],[196,182,168],slab):mix3([15,12,26],[27,22,40],slab);
  if(v<(white?.022:.014))col=white?[104,92,98]:mix3([104,94,120],[200,70,34],hell*.8);
  if(edge)col=white?[92,80,84]:[70,60,82];
  // Sun path on the polish, ember glow on the dark side.
  const sun=exp(-(((x-L.sunX-(y-FAR)*.55)/(150+(y-FAR)*.5))**2)),shine=smooth(.35,.7,fbm(x*.010,y*.05));
  col=sum(col,times([112,78,30],sun*(white?.75:.40)*(.4+.6*shine)));
  col=sum(col,times([92,20,8],hell*(white?.35:.16)*shine));
  const k=(.62+.38*smooth(FAR,820,y))*(1+.10*day);return col.map(q=>q*k)
 }
 shader(0,W,FAR,NEAR,(x,y)=>{let s=[0,0,0];for(const [u,v] of [[-.8,-1.2],[.8,-.4],[-.4,.5],[.6,1.4]])s=sum(s,marble(x+u,max(FAR+1,y+v)));return rgb(s,.25)});
 // Battle cracks, drawn on the board and projected.
 const screen=(X,d)=>[W*.5+X*LENS/d,HORIZON+EYE/d];
 for(let i=0;i<15+wide*9;i++){
  const y0=rnd(600,930),d0=EYE/(y0-HORIZON),x0=rnd(.04,.98)*W;let X=(x0-W*.5)*d0/LENS,d=d0,ang=rnd(0,TAU);const pts=[[x0,y0]];
  for(let s=0;s<7;s++){ang+=rnd(-.9,.9);X+=cos(ang)*.075;d+=sin(ang)*.075;if(d<1.02)d=1.02;pts.push(screen(X,d))}
  const hot=x0>W*.60;line(pts,hot?'rgb(20,6,10)':'rgb(26,20,30)',7*y0/900);if(hot)line(pts,'rgb(255,104,30)',3.2*y0/900)
 }
 // Rubble beside the fallen pieces.
 const rubble=(x,y,col,n)=>{for(let i=0;i<n;i++){const X=x+rnd(-150,190),Y=y+rnd(-26,34),r=rnd(7,19);poly([[X-r-2,Y+r*.7],[X-r*.4,Y-r*.9-2],[X+r*.8,Y-r*.6],[X+r+3,Y+r*.7]],'rgb(6,4,10)');poly([[X-r,Y+r*.5],[X-r*.4,Y-r*.8],[X+r*.7,Y-r*.5],[X+r,Y+r*.5]],rgb(col,rnd(.7,1)));poly([[X+r*.1,Y-r*.6],[X+r*.7,Y-r*.5],[X+r,Y+r*.5],[X+r*.2,Y+r*.5]],rgb(col,.5))}};
 rubble(L.fallen[0].x+120,912,[250,226,186],15);rubble(L.fallen[1].x-150,908,[150,96,104],14);
 // Gilded rim with rolling acanthus scrolls.
 const mid=W*.5;
 shader(0,W,NEAR,1024,(x,y)=>{
  const u=(y-NEAR)/64,day=mix(1.12,.62,x/W);
  if(u<.13)return rgb([255,206,104],(1-.4*u)*day);if(u<.20||u>.94)return rgb([92,52,30],day);if(u>.84)return rgb([240,176,76],day);
  const cell=128,i=floor((x-mid)/cell+400),fx=mod((x-mid)/cell,1)-.5,s=i%2?1:-1,X=fx*cell,Y=(u-.52)*64*s,r=Math.hypot(X,Y*1.15),th=atan2(Y,X),spiral=mod(r/15-th/TAU*s+1,1),leaf=abs(sin(th*4+r*.12));
  const on=r<52&&(spiral<.46)||r>=52&&leaf>.62;return on?rgb([255,192,82],(.72+.36*(spiral<.2?1:0))*day):rgb([64,34,28],day)
 });
 // Winged figures holding the central shield.
 for(const s of [1,-1]){
  for(let i=0;i<7;i++){const a=-.06-i*.17,l=230-i*17;poly([[mid+s*112,1004],[mid+s*(112+cos(a)*l),1000+sin(a)*l*.62],[mid+s*(112+cos(a-.17)*l*.86),1000+sin(a-.17)*l*.54]],i%2?'rgb(214,186,146)':'rgb(150,112,84)')}
  poly([[mid+s*122,1030],[mid+s*128,986],[mid+s*106,976],[mid+s*92,1030]],'rgb(250,228,196)');
  c.fillStyle='rgb(255,222,184)';c.beginPath();c.arc(mid+s*108,966,14,0,TAU);c.fill();line([[mid+s*106,990],[mid+s*74,996],[mid+s*50,984]],'rgb(255,222,184)',9)
 }
 const shield=(k,col)=>poly([[mid-40*k,994-40*k],[mid,994-50*k],[mid+40*k,994-40*k],[mid+36*k,994+10*k],[mid,994+46*k],[mid-36*k,994+10*k]],col);
 shield(1.12,'#000');shield(1,'rgb(255,204,96)');shield(.76,'rgb(40,64,190)');shield(.36,'rgb(150,180,255)');
 // Spires of the abyss under the board.
 for(let i=0;i<26+wide*22;i++){
  const x=rnd(0,1)*W,h=rnd(16,56),w=rnd(12,34);if(abs(x-mid)<190)continue;const hot=x>W*.6;
  poly([[x-w,H],[x-w*.4,H-h*.7],[x,H-h],[x+w*.5,H-h*.5],[x+w,H]],hot?'rgb(92,42,50)':'rgb(74,66,98)');poly([[x,H-h],[x+w*.5,H-h*.5],[x+w,H],[x+w*.1,H]],hot?'rgb(44,20,34)':'rgb(36,32,58)')
 }
 layer();
 return layers
}
