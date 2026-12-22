// Runs only at build time. Returns three canvases: far water, reef and near bank.
function paintScene(W,make,seed=5983){
 const L=layout(W),{wide,archS,shipS,archX,archY,shipX,shipY,bankX}=L;
 const random=rng(seed),rnd=(a,b)=>mix(a,b,random()),pick=a=>a[floor(random()*a.length)];
 const layers=[];
 let c;
 function newLayer(){
  const canvas=make(W,H); layers.push(canvas);c=canvas.getContext('2d');
  c.lineCap='round';c.lineJoin='round';return c
 }
 function grad(x,y,X,Y,...stops){let g=c.createLinearGradient(x,y,X,Y);stops.forEach((v,i)=>g.addColorStop(i/(stops.length-1),v));return g}
 function radial(x,y,r,...stops){let g=c.createRadialGradient(x,y,0,x,y,r);stops.forEach((v,i)=>g.addColorStop(i/(stops.length-1),v));return g}
 function draw(f,s,w){if(f){c.fillStyle=f;c.fill()}if(s){c.strokeStyle=s;c.lineWidth=w;c.stroke()}}
 function poly(pts,f,s,w=1,close=true){c.beginPath();c.moveTo(...pts[0]);for(let i=1;i<pts.length;i++){let p=pts[i];if(p.length===2)c.lineTo(...p);else if(p.length===4)c.quadraticCurveTo(...p);else c.bezierCurveTo(...p)}if(close)c.closePath();draw(f,s,w)}
 const line=(p,s,w)=>poly(p,null,s,w,false);
 function disc(x,y,a,b,f,s=null,w=1,angle=0){c.beginPath();c.ellipse(x,y,max(.02,a),max(.02,b),angle,0,TAU);draw(f,s,w)}
 function rect(x,y,w,h,f){c.fillStyle=f;c.fillRect(x,y,w,h)}
 function at(x,y,s,a,fn){c.save();c.translate(x,y);c.rotate(a);c.scale(s,s);fn();c.restore()}
 function shadow(x,y,rx,ry,k=.86){c.save();c.translate(x,y);c.scale(rx,ry);disc(0,0,1,1,radial(0,0,1,'rgba(0,3,13,'+k+')','rgba(0,5,12,'+(k*.7)+')','#00000000'));c.restore()}
 // Pitted limestone, cut into irregular facets with a cool marine rim.
 const minerals=['#365566','#384965','#2a525b','#2a4460','#344e57','#265660'];
 function rock(x,y,a,b,col=pick(minerals),moss=true){
  const r=random(),p=[];
  for(let j=0;j<19;j++){let u=TAU*j/19,t=rnd(.88,1.09);
    p.push([x+cos(u)*a*t+sin(u)*b*.13,y+sin(u)*b*t])}
  const rockColor=grad(x-.3*a,y-b,x+.24*a,y+b,tint(col,1.79),tint(col,.98),tint(col,.44),'#070f1e');
  poly(p,rockColor,'#071721',2.5);c.save();c.clip();
  for(let j=0;j<24;j++){
   let dx=rnd(-1,1),dy=rnd(-1,.85),X=x+a*dx,Y=y+b*dy,w=rnd(.07,.46)*a;
   poly([[X-w,Y+7],[X,Y-rnd(1,b*.38)],[X+w*.66,Y-rnd(1,7)],[X+w,Y+rnd(7,b*.4)],[X-w*.35,Y+.35*b]],pick(['#0b102441','#5597a522','#07132440','#a6dec41c','#07101a2e']));
  }
  for(let i=0;i<a*b*.0021;i++){
   let X=x+a*rnd(-1,1),Y=y+b*rnd(-1,.76),d=rnd(2,6)+pow(random(),8)*.13*min(a,b);
   disc(X,Y+2,d*1.1,d,'#a3e1c035');disc(X,Y,d,d*.86,'#061429a3')
  }
  if(moss){for(let j=0;j<23;j++){
    let ang=rnd(PI*1.01,1.93*PI),x1=x+cos(ang)*.94*a,y1=y+sin(ang)*b*rnd(.76,1.05);
    disc(x1,y1,rnd(.03,.19)*a,rnd(.04,.17)*b,pick(['#528d5f88','#64a58994','#257569a8','#6c815983','#84b69485']))
   }}
  c.restore()
 }
 function turf(x,y,s,kind=0,n=10){
  at(x,y,s,0,()=>{for(let i=0;i<n;i++){
   let dx=rnd(-40,40),h=rnd(46,145),a=dx+rnd(-15,55),w=rnd(4,11),lean=rnd(-35,35);
   const cols=[['#112c37','#198975','#ade676'],['#06273b','#258fa3','#83ede2'],['#0e2e30','#7ca63b','#ffdf77']][kind];
   const leaf=grad(0,0,0,-h,...cols);
   poly([[dx-w*.46,0],[dx+lean,-h*.49,a-43,-h*.66,a,-h],[a-27,-h*.59,dx+lean+w*1.6,-h*.43,dx+w,0]],leaf);
  }})
 }
 // Spreading staghorns and much finer sea fans.
 function branch(x,y,size,color,fan=false,tilt=0){
  at(x,y,size,tilt,()=>{
   const base=tint(color,.42),tip=tint(color,1.55);
   function bare(X,Y,ang,len,r,d){
    let bend=rnd(-.25,.25),A=X+sin(ang)*len*.55,B=Y-cos(ang)*len*.55;
    let x1=A+sin(ang+bend)*len*.47,y1=B-cos(ang+bend)*len*.47;
    const col=tint(color,1.13-d*.12+rnd(-.12,.13));
    line([[X,Y],[A,B,x1,y1]],base,r*2.42);line([[X,Y],[A-1.5,B,x1,y1]],col,r*1.9);
    if(d>1)line([[X-r*.44,Y],[A-r*.55,B,x1-r*.4,y1]],tint(color,1.36),r*.46);
    if(!d){disc(x1,y1,r*1.2,r*1.4,tip);return}
    let f=rnd(.63,.84),newAng=ang*.83+bend;
    bare(x1,y1,newAng+rnd(-.19,.13),len*f,r*.73,d-1);
    const side=random()>.5?1:-1;
    bare(x1,y1,newAng+side*rnd(.41,.95),len*rnd(.53,.79),r*.64,d-1);
    if(random()<(fan?.66:.24))bare(A,B,newAng-side*rnd(.5,1.12),len*.64,r*.56,d-1)
   }
   for(let i=0;i<(fan?7:5);i++){
    let a=fan?(i-3)*.38:(i-2)*.54;
    bare(0,0,a,rnd(38,58),fan?5.5:9,fan?5:4)
   }
  })
 }
 function sponge(x,y,s,hue='#a076ff',n=5){
  at(x,y,s,0,()=>{
   for(let j=0;j<n;j++){
    let x1=rnd(-32,32),h=rnd(39,95),w=rnd(10,17),t=rnd(-.28,.28)+x1*.008;
    at(x1,0,1,t,()=>{let grad1=grad(-w,0,w,0,tint(hue,.45),tint(hue,1.24),tint(hue,.77),tint(hue,.32));
     poly([[-w*.64,0],[-w*.76,-h*.7,-w,-h],[w,-h],[w*.86,-h*.5,.55*w,2]],grad1);
     disc(0,-h,w*1.05,w*.51,tint(hue,1.47));disc(1,-h,w*.72,w*.31,tint(hue,.22))
    })
   }
  })
 }
 function plates(x,y,s,hue='#e9a745'){
  at(x,y,s,0,()=>{
   for(let j=0;j<5;j++){
    const w=(5-j)*14+16,cy=-j*14,cx=rnd(-14,14),p=[];
    for(let i=0;i<42;i++){
     let a=TAU*i/42,r=1+.082*sin(6*a+j)+rnd(-.044,.055);
     p.push([cx+w*cos(a)*r,cy+w*.34*sin(a)*r+6*sin(a*4+j)])
    }
    poly(p.map(([X,Y])=>[X,Y+11]),tint(hue,.38));poly(p,radial(cx,cy,w,tint(hue,.44),tint(hue,1.12)),tint(hue,1.56),4.9);
   }
  })
 }
 function star(x,y,s,angle,hue='#ff793e'){
  at(x,y,s,angle,()=>{
   c.scale(1,.8);shadow(4,10,65,49);let p=[[cos(-.628)*14,sin(-.628)*14]];
   for(let j=0;j<5;j++){
    const a=j*TAU/5,X=cos(a)*52,Y=sin(a)*52;
    p.push([.51*X+sin(a)*11,.51*Y-cos(a)*11,X+sin(a)*6,Y-cos(a)*6,X,Y],[X-sin(a)*6,Y+cos(a)*6,.51*X-sin(a)*11,.51*Y+cos(a)*11,cos(a+.628)*14,sin(a+.628)*14])
   }
   poly(p.map(q=>q.map((v,i)=>i%2?v+6:v)),tint(hue,.39));
   poly(p,radial(-9,-8,54,tint(hue,1.52),hue,tint(hue,.86)),tint(hue,1.21),3);
   for(let j=0;j<5;j++)for(let i=1;i<5;i++)disc(cos(j*TAU/5)*9*i,sin(j*TAU/5)*9*i,3,3,'#ffedab')
  })
 }
 function anemone(x,y,s){
  at(x,y,s,0,()=>{for(let n=0;n<61;n++){
   let w=rnd(7,14),u=rnd(-1,1),h=(1-n/115)*rnd(140,210)*(1-.37*u*u),x0=55*u,x1=u*166+14;
   let y0=n*.6,dx=rnd(-46,46);
   const curve=[[x0,y0],[x0-30+dx,-h*.68,x1+dx,-h*.95,x1,-h]];
   line(curve,'#350d36',w*1.8);
   line(curve,grad(x0,y0,x1,-h,'#351135','#c14962','#ff8a7d','#ffc2ad'),w*1.44);
   disc(x1,-h,w*.9,w*1.13,radial(x1-3,-h-4,w*1.6,'#fff9cf','#ff9a8b','#e85d83'))
  }})
 }

 // A broadside wreck. Its two sides have separate openings into the flooded hold.
 function ship(front){
  at(shipX,shipY,shipS,.055,()=>{
   const beam='#735043',top='#ffd694',frost='#93c6b1',dark='#291d28';
   function plank(pts,w,col=beam){
    line(pts,'#181522',w+4);line(pts,col,w);
    line(pts.map(q=>q.map((v,i)=>i%2?v-w*.32:v-2)),tint(col,1.59),w*.21)
   }
   function rope(x,y,X,Y,d,w=4){
    let p=[[x,y],[(x+X)*.5,(y+Y)*.5+d,X,Y]];line(p,'#171321',w+3);line(p,'#a5815b',w)
   }
   const rail=u=>-38+u*151+34*sin(PI*u),height=u=>365*pow(max(0,sin(PI*(.01+.85*u))),.55)+48;
   function side(u,v,off=0){return [u*1050+100*v*(1-u)+18*sin(u*PI)*v,rail(u)+height(u)*v+off]}
   function winch(x,y,r){
    disc(x,y,r,r,radial(x-r*.2,y-r*.6,r,top,beam,dark),'#c29266',3);
    disc(x,y,r*.56,r*.61,'#031522','#452c29',2)
   }
   if(!front){
    // Silhouette of the far gunwale, deck and the recess inside the breach.
    poly([[4,-41],[187,-126,590,-60,1130,20],[1120,200],[260,140]],'#45383a',beam,9);
    for(let i=0;i<15;i++){
     let x=i*74,y=.143*x-116+45*exp(-x/145);
     plank([[x,y],[x+67,y+12],[x+75,y+170],[x+19,y+162],[x,y]],12,'#80614f');
     plank([[x+3,y],[x+61,y+12]],27,'#503935')
    }
    for(let i=0;i<11;i++)plank([[94+i*95,-96+i*11],[103+i*95,-150+i*11]],11);
    plank([[87,-145],[390,-123,1090,-30]],14,'#a47854');
    // A tilted mast, crossed spars, torn canvas and standing rigging.
    plank([[539,154],[643,-212]],39);plank([[160,30],[180,-95]],27);
    plank([[341,-203],[950,-132]],16);plank([[726,75],[780,-98]],22);
    for(let i=0;i<11;i++)line([[551+i*6,98-i*21],[580+i*6,108-i*21]],'#d4ae6e',4);
    poly([[439,-193],[620,-170],[590,-55,565,-30],[549,-82],[498,-42],[490,-63],[458,-27],[467,-94,436,-60],[420,-119,439,-193]],grad(495,-184,460,-25,'#413b45','#d3b991','#705950'),frost,2);
    poly([[646,-176],[875,-146],[836,-118,827,-63],[806,-101],[774,-45],[762,-92],[744,-58],[717,-81],[695,-44],[698,-93,650,-101]],grad(725,-159,683,-30,'#463e39','#d8bb82','#83705a'));
    for(let i=0;i<4;i++)rope(140+i*221,rail(.15+i*.2),631,-183,92+i*8,4);
    rope(3,-54,447,-234,134,6);rope(43,-14,573,-245,210,4);
    const cave=[[215,103],[358,22,590,130,676,204],[694,428],[253,354]];
    poly(cave,grad(320,92,369,330,'#051321','#082d38','#155163','#3f8b89'));
    c.save();c.clip();
    for(let j=0;j<6;j++){
     const x=245+j*67;line([[x,60],[x-98,250,x+31,405]],'#071e29',28);
     line([[x+11,60],[x-86,250,x+46,405]],'#386065',7)
    }c.restore();
    return
   }
   // Foreground timbers stop either side of an irregular fish-sized tunnel.
   for(let j=0;j<12;j++){
    let v=j/12,V=v+.078,edge1=[.49,.384,.334,.298,.314,.263,.284,.262,.278,.293,.318,.405][j];
    let edge2=[.49,.494,.567,.547,.594,.61,.558,.632,.573,.552,.507,.49][j];
    for(const [l,r] of [[0,edge1],[edge2,1.06]]){
     const pts=[],rim=[],crease=[];
     for(let i=0;i<=18;i++){
      let u=mix(l,r,i/18),pt=side(u,v,rnd(-2,2));
      pts.push(pt);rim.push(pt);crease.push(side(u,v+.054,rnd(-3,3)))
     }
     const col=tint(pick(['#a5704e','#935347','#815044','#966a51','#926347']),1.05-.54*v);
     for(let i=18;i>=0;i--)pts.push(side(mix(l,r,i/18),V,rnd(-2,2)));
     poly(pts,col,dark,3);line(rim,tint(col,1.68),5);line(crease,tint(col,.63),3);
     for(let i=0;i<8;i++){
      let u=rnd(l,r);let [x,y]=side(u,v+.04);disc(x,y,rnd(5,28),rnd(1,4),pick(['#f6ce8c44','#331f2c88','#71a17a66']),null,1,.14);
     }
    }
   }
   for(const u of [.029,.13,.208,.683,.86,.99]){
    const p=Array.from({length:10},(_,i)=>side(u,i/9));plank(p,15,'#57413a');
    p.forEach(([x,y])=>disc(x,y,3.6,3.6,'#f0be84'))
   }
   for(let k=0;k<3;k++){
    const pts=Array.from({length:24},(_,i)=>side(i/22,.017*k,-9));
    line(pts,k===0?'#1e1b25':k===1?'#be8657':'#ffdc8f',[29,18,5][k])
   }
   for(let j=0;j<20;j++){
    if(j===9||j===10||j===14)continue;
    const [x,y]=side(j/19,0);plank([[x,y-8],[x+5,y-59]],13,'#875c40');
    if(j!==8&&j!==13)plank([[x,y-59],side((j+1)/19,0,-59)],12,'#ba8961')
   }
   plank([[6,-24],[84,202,120,222]],20,'#916246');
   let curl=[];for(let i=0;i<35;i++){let a=i*.29,r=46-i;curl.push([r*cos(a)-36,r*sin(a)-55])}plank(curl,14,'#b58045');
   for(let x of [.09,.18,.64,.79,.925])winch(...side(x,.29),22+x*7);
   rope(-14,-20,108,38,110);rope(197,26,369,86,52);
   for(let i=0;i<16;i++){
    let [x,y]=side(rnd(.04,.95),0,-2);
    if(i%2===0)plates(x,y,rnd(.15,.39),pick(['#b87653','#80a87e','#9bad52']));
    else turf(x,y,.35,0,6)
   }
   for(let i=0;i<9;i++){
    let [x,y]=side(pick([.1,.2,.67,.72,.9])+rnd(0,.038),.02,0);
    let p=[[x,y],[x-14,y+38,x+21,y+57,x+4,y+rnd(78,142)]];
    line(p,'#2e574b',12);line(p,'#80a36c',4)
   }
   // Chain links lead from the hawsehole to a fluked iron anchor.
   let [x,y]=side(.79,.29);
   for(let i=0;i<21;i++){
    let a=i/20;disc(x-210*a,y+252*a,7+i%2*2,14,null,'#211922',9,.55);
    disc(x-210*a-2,y+252*a-2,6+i%2*2,13,null,'#af815d',3,.55)
   }
   at(x-210,y+252,.95,.44,()=>{
    shadow(48,134,145,52);disc(0,0,19,19,null,'#a7794c',10);
    plank([[0,15],[0,155]],19,'#83583c');plank([[-52,40],[54,40]],16,'#9d7754');
    plank([[-91,96],[-70,177,68,176,89,96]],18,'#95542e');
    for(let f of [1,-1])poly([[f*87,67],[f*114,118],[f*61,103]],'#d69651',dark,3)
   });
  })
 }
 function arch(front,x,y,k,second=false){
  at(x,y,k,0,()=>{
   if(!front){
    poly([[-332,42],[-312,-375,326,-360,341,30],[198,25],[165,-248,-160,-236,-173,35]],grad(-55,-293,6,25,'#020b17','#113343','#225867'));
    for(let j=0;j<10;j++){
     let a=PI*j/9;disc(cos(a)*227,-sin(a)*203,53,49,'#0c3143')
    }
    return
   }
   let p=[[-374,36],[-412,-446,372,-358,365,48],[180,51],[148,-206,-165,-237,-189,55]];
   poly(p,'#101d32');
   for(let i=0;i<=13;i++){
    let a=(i+.13)/13.28*PI;
    rock(273*cos(a),-sin(a)*245,rnd(78,109),rnd(58,87))
   }
   for(let i=0;i<15;i++){
    const side=i%2?1:-1;rock(side*rnd(198,380),rnd(-12,32),rnd(24,89),rnd(29,70))
   }
   branch(-203,-229,.91,'#a06cd4',true,-.19);branch(129,-250,1.03,'#f95142',false,.2);
   turf(32,-270,.65,2,9);sponge(245,-155,.89);turf(-282,-101,1,1,12);
   plates(-97,-264,1.07,'#e39d45');plates(-205,-145,.84,'#d46744');sponge(-300,-66,.85,'#ffac4d');
   branch(330,-66,.65,'#b974da',true,.24);plates(160,-224,.55,'#c7749b');sponge(-30,-266,.72,'#9782da');
   turf(160,43,1,0,10);turf(-177,34,.61,2,11);sponge(228,39,.92,'#6696d9');
   if(!second)branch(-343,12,1.17,'#ef523b',false,.09);
  })
 }

 function outcrop(x,y,k,variant=0){
  at(x,y,k,0,()=>{
   shadow(15,9,359,83);
   for(let i=0;i<5;i++)turf(-230+i*100,rnd(-15,38),rnd(.67,1.66),i%3)
   for(let i=0;i<17;i++){let X=rnd(-235,235);rock(X,rnd(-48,29)-115*(1-abs(X)/243),rnd(40,91),rnd(41,101))}
   branch(-49,-174,.91,variant?'#6d8ac9':'#e85744',false,-.19);plates(63,-130,.98,variant?'#b36376':'#e9a74b');
   branch(190,-74,.87,'#ad74d1',true,.18);sponge(-155,-38,.81,'#948cff');sponge(45,-3,1,'#d68737');
   for(let i=0;i<9;i++)rock(rnd(-174,150),rnd(-25,32),rnd(20,49),rnd(15,40));
   turf(132,36,.74);turf(-76,38,.77,2);plates(-217,-60,.72,'#cd6c4f');star(-77,2,.84,.11)
  })
 }
 // The upper water column stays black. Distant terraces frame a winding sand channel.
 newLayer();rect(0,0,W,H,'#000000');
 for(let i=0;i<18+wide*15;i++){
  const X=rnd(-100,W+100),Y=rnd(170,364);c.save();c.globalAlpha=.29;
  for(let j=0;j<5;j++){
   let h=Y+j*36;rock(X+sin(j)*70,h,136+j*15,49,'#135061',false);
   if(random()<.16)plates(X+sin(j)*70-10,h-19,.6,'#327b83')
  }c.restore()
 }
 rect(0,250,W,830,grad(0,250,0,985,'#002c3e00','#0b4051','#174353','#173244','#0a1725'));
 for(let i=0;i<W*1.4;i++){
  let X=rnd(0,W),Y=rnd(296,H),q=Y/H,w=rnd(6,85)*q;
  line([[X-w,Y],[X,Y+rnd(-13,13)*q,X+w,Y+rnd(-10,10)]],pick(['#9aeddb36','#73b29930','#1a637055','#000b1e70']),rnd(1,6)*q)
 }
 for(let i=0;i<W*.18;i++){
  const X=rnd(0,W),Y=rnd(340,H),w=rnd(2,13)*(Y/H);
  shadow(X+3,Y+4,w*1.7,w*1.3);disc(X,Y,w,w*.69,'#102232','#49777a',2.4)
 }
 shadow(archX-74,archY+22,479*archS,108*archS);
 shadow(shipX+568*shipS,shipY+436*shipS,639*shipS,145*shipS);
 for(let i=0;i<4+wide*3;i++){
  let x=i*W/(3+wide*3);c.save();c.globalAlpha=.44;
  outcrop(x+rnd(-66,73),rnd(322,416),rnd(.36,.61),1);c.restore()
 }
 arch(false,archX,archY,archS);ship(false);
 if(wide>.35)arch(false,W-148,1110,.75);
 newLayer();
 arch(true,archX,archY,archS);ship(true);
 if(wide>.35)arch(true,W-148,1110,.75,true);
 outcrop(bankX,642+wide*47,.68+.37*wide);
 if(wide>.55){outcrop(W*.328,458,.68,1);outcrop(W*.604,529,.54)}
 for(let i=0;i<28;i++){
  let X=rnd(0,W),Y=rnd(484,1048);
  if((abs(X-archX)<344*archS&&Y<archY+110)||(X>shipX&&Y<shipY+shipS*513))continue;
  turf(X,Y,rnd(.24,.67),i%3,8)
 }
 star(W*.365,779,.78,.38);star(W*.657,823,.92,-.27,'#ff9358');
 // Near bank with pink anemone and a second garden of sea fans.
 newLayer();
 function bank(x,y,s,right){
  at(x,y,s,0,()=>{
   const d=right?-1:1;
   for(let j=0;j<14;j++){
    let X=rnd(-110,478)*d; turf(X,70+X*d*.38,rnd(1.04,2.05),j%3)
   }
   for(let j=0;j<19;j++){
    let X=rnd(-116,535)*d;
    rock(X,60+X*d*.42+rnd(-68,89),rnd(92,201),rnd(86,182))
   }
   branch(d*53,-71,1.33,right?'#c07fef':'#ff5a36',right,d*-.1);plates(384*d,50,.91,'#f0ad49');
   if(right){branch(-291,58,1.01,'#ff5f49',false);sponge(-89,119,1.62,'#bd7eed')}
   else {anemone(218,76,1.24);sponge(-1,37,1.49,'#fca438')}
   for(let j=0;j<9;j++)rock(d*rnd(0,526),rnd(116,250),rnd(65,120),rnd(31,109));
   star(d*325,133,1.3,.33);turf(455*d,202,1.32,0,14);sponge(d*164,182,1.17,'#847ced');
   plates(10*d,169,1.1,'#cd7952')
  })
 }
 bank(-12,885,1.04+wide*.22,false);bank(W-12-(wide>.35?531:0),wide>.35?1118:969,.88+wide*.06,true);
 if(wide>.35){turf(W-80,1102,1.98,2,18);sponge(W-79,1089,1.31,'#f8a339');turf(W-578,1076,1.45,1,10);outcrop(W*.38,1140,.93,1)}
 // Ultrawide 21:9 keeps a single wreck bank and gains a low garden in the middle.
 else if(wide>.2){outcrop(W*.468,1150,.8,1);turf(W*.6,1092,1.2,1,10)}
 return layers
}
