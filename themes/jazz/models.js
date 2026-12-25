// THE BRUSH. People and instruments are puppets made of rounded strokes and filled outlines, painted
// straight into the depth buffer of the engine (two by two samples per letter). Every part gets a
// normal, so the light of the room gives it volume. Screen pixels in, no meshes needed.
const INK={w:null,z:0,x:-.42,y:.70,n:.58,amb:.42,dif:.82,rim:[96,84,130],kind:1};
const setLight=(x,y,n,amb,dif,rim)=>{const l=1/Math.hypot(x,y,n);INK.x=x*l;INK.y=y*l;INK.n=n*l;INK.amb=amb;INK.dif=dif;INK.rim=rim};
// Colour is [r, g, b, gloss]; gloss 0 is cloth, 1 polished metal.
function dab(at,nx,ny,c,z){
 const N=sqrt(max(0,1-nx*nx-ny*ny)),d=max(0,nx*INK.x+ny*INK.y+N*INK.n),e=(1-N)*(1-N)*(.55+.45*ny),l=INK.amb+INK.dif*d,g=c[3]||0,s=g?170*g*pow(d,14):0,q=INK.rim;
 INK.w.depth[at]=z;
 INK.w.rgb[at]=INK.kind<<24|max(1,clamp8(c[0]*l+q[0]*e+s))<<16|clamp8(c[1]*l+q[1]*e+s*.86)<<8|clamp8(c[2]*l+q[2]*e+s*.62)
}
// A stroke from a to b with its own radius at each end.
function limb(a,b,ra,rb,c){
 const {width:w,height:h,W,depth}=INK.w,mx=w/W,my=h/H,z=INK.z+=.02,r=max(ra,rb,2.1),[ax,ay]=a,[bx,by]=b,dx=bx-ax,dy=by-ay,l2=dx*dx+dy*dy||1e-6;
 const i0=max(0,Math.ceil((min(ax,bx)-r)*mx-.5)),i1=min(w-1,floor((max(ax,bx)+r)*mx-.5)),j0=max(0,Math.ceil((min(ay,by)-r)*my-.5)),j1=min(h-1,floor((max(ay,by)+r)*my-.5));
 for(let j=j0;j<=j1;j++){
  const y=(j+.5)/my;
  for(let i=i0,k=j*w+i0;i<=i1;i++,k++){
   if(z<=depth[k])continue;
   const x=(i+.5)/mx,t=sat(((x-ax)*dx+(y-ay)*dy)/l2),R=max(2.1,ra+(rb-ra)*t),X=x-ax-dx*t,Y=y-ay-dy*t;
   if(X*X+Y*Y>R*R)continue;dab(k,X/R,-Y/R,c,z)
  }
 }
}
function blob(p,rx,ry,ang,c,flat=1){
 const {width:w,height:h,W,depth}=INK.w,mx=w/W,my=h/H,z=INK.z+=.02,[ax,ay]=p,ca=cos(ang),sa=sin(ang);rx=max(rx,2.1);ry=max(ry,2.1);
 const X=Math.hypot(rx*ca,ry*sa),Y=Math.hypot(rx*sa,ry*ca);
 const i0=max(0,Math.ceil((ax-X)*mx-.5)),i1=min(w-1,floor((ax+X)*mx-.5)),j0=max(0,Math.ceil((ay-Y)*my-.5)),j1=min(h-1,floor((ay+Y)*my-.5));
 for(let j=j0;j<=j1;j++){
  const y=(j+.5)/my-ay;
  for(let i=i0,k=j*w+i0;i<=i1;i++,k++){
   if(z<=depth[k])continue;
   const x=(i+.5)/mx-ax,u=(x*ca+y*sa)/rx,v=(y*ca-x*sa)/ry;if(u*u+v*v>1)continue;
   dab(k,(u*ca-v*sa)*flat,-(u*sa+v*ca)*flat,c,z)
  }
 }
}
// A filled outline. round bends it like a cylinder standing up; c may be a function (x, y) => colour.
function fill(pts,c,round=.8,up=.15){
 const {width:w,height:h,W,depth}=INK.w,mx=w/W,my=h/H,z=INK.z+=.02,n=pts.length,cross=fill.x;let y0=1e9,y1=-1e9;
 for(const p of pts){y0=min(y0,p[1]);y1=max(y1,p[1])}
 const of=typeof c==='function';
 for(let j=max(0,Math.ceil(y0*my-.5)),e=min(h-1,floor(y1*my-.5));j<=e;j++){
  const y=(j+.5)/my;let m=0;
  for(let a=0,b=n-1;a<n;b=a++){const p=pts[a],q=pts[b];if(p[1]>y!==q[1]>y)cross[m++]=p[0]+(q[0]-p[0])*(y-p[1])/(q[1]-p[1])}
  for(let a=1;a<m;a++){const v=cross[a];let b=a-1;while(b>=0&&cross[b]>v){cross[b+1]=cross[b];b--}cross[b+1]=v}
  for(let a=0;a+1<m;a+=2){
   const l=cross[a],r=cross[a+1],mid=(l+r)/2,half=(r-l)/2+1e-6;
   for(let i=max(0,Math.ceil(l*mx-.5)),k=j*w+i,f=min(w-1,floor(r*mx-.5));i<=f;i++,k++){if(z<=depth[k])continue;const x=(i+.5)/mx;dab(k,(x-mid)/half*round,up,of?c(x,y):c,z)}
  }
 }
}
fill.x=new Float32Array(64);
// Smooth closed outline through the given points.
const soft=(p,m=5)=>{const n=p.length,o=[];for(let i=0;i<n;i++){const a=p[(i+n-1)%n],b=p[i],c=p[(i+1)%n],d=p[(i+2)%n];for(let s=0;s<m;s++){const u=s/m,v=k=>b[k]+.5*u*(c[k]-a[k]+u*(2*a[k]-5*b[k]+4*c[k]-d[k]+u*(3*(b[k]-c[k])+d[k]-a[k])));o.push([v(0),v(1)])}}return o};
// Tube through points [x, y, r] of a frame.
function tubing(g,list,c,m=4){
 const n=(list.length-1)*m;let p=null,r=0;
 for(let i=0;i<=n;i++){const q=spline(list,i/n),b=g(q[0],q[1]),s=q[2]*g.u;if(p)limb(p,b,r,s,c);p=b;r=s}
}
// A frame turns local units (x forward, y up) into pixels. side -1 mirrors it, turn leans it forward.
function frame(X,Y,u,side=1,turn=0){
 const a=turn*side,c=cos(a),s=sin(a),g=(x,y)=>{x*=side;return [X+(x*c+y*s)*u,Y-(y*c-x*s)*u]};
 g.u=u;g.side=side;g.a=a;g.sub=(x,y,t=0,k=1)=>{const p=g(x,y);return frame(p[0],p[1],u*k,side,turn+t)};return g
}
// Middle joint of an arm or leg in pixels. way: which side it bends to.
function elbow(a,b,la,lb,way){
 let X=b[0]-a[0],Y=b[1]-a[1];const l=Math.hypot(X,Y)+1e-4,m=max(abs(la-lb)+.01,min(l,(la+lb)*.998)),q=(la*la-lb*lb+m*m)/(2*m),h=sqrt(max(0,la*la-q*q));X/=l;Y/=l;
 return [a[0]+X*q-Y*h*way,a[1]+Y*q+X*h*way]
}
const mark=(p,code,c)=>INK.w.marks.push([p[0],p[1],INK.z,code,c]);
// Stripes across a body; Y is the floor line.
const stripes=(a,b,Y,step)=>(x,y)=>mod((Y-y)/step,2)<1?a:b;
const mid=(a,b,k=.5)=>[mix(a[0],b[0],k),mix(a[1],b[1],k)];

// PALETTE
const SKIN={deep:[180,108,72],brown:[214,138,92],olive:[228,164,116],fair:[244,184,142],pale:[255,212,182]};
const HAIR={black:[74,54,56],brown:[92,54,36],auburn:[150,72,36],red:[196,74,28],blond:[214,164,84],grey:[186,178,176],white:[214,208,206]};
const GOLD=[255,176,62,1],BRASS=[238,160,66,.8],CHROME=[196,190,196,.8],SHOE=[44,36,40,.5];

// HEADS. g: frame at the centre of the head. front looks at us; the other one is a profile.
function headFront(g,o){
 const u=g.u,S=SKIN[o.skin],K=HAIR[o.hair],a=g.a,D=S.map(v=>v*.42),eye=o.eye??1,look=(o.look||0)*.012;
 if(o.cut==='afro'){blob(g(0,.036),.108*u,.094*u,a,K,.7);for(let i=0;i<9;i++){const t=PI*(i/8*1.24-.12);blob(g(cos(t)*.094,.036+sin(t)*.078),.032*u,.030*u,a,K)}}
 if(o.cut==='bun'){blob(g(-.012,.106),.044*u,.036*u,a,K);blob(g(.022,.118),.028*u,.024*u,a,K);blob(g(0,.030),.072*u,.074*u,a,K)}
 if(o.cut==='waves'){blob(g(0,.034),.076*u,.074*u,a,K);for(let i=0;i<6;i++){const t=PI*(i/5);blob(g(cos(t)*.058,.048+sin(t)*.046),.027*u,.025*u,a,K)}}
 blob(g(-.060,-.004),.014*u,.020*u,a,S);blob(g(.060,-.004),.014*u,.020*u,a,S);
 blob(g(0,0),.060*u,.076*u,a,S,.85);
 if(o.beard){fill(soft([[-.060,-.012],[-.046,-.030],[-.020,-.026],[0,-.022],[.020,-.026],[.046,-.030],[.060,-.012],[.050,-.066],[.022,-.092],[-.022,-.092],[-.050,-.066]].map(p=>g(...p)),3),K,.6)}
 // Hairline, brows, eyes, nose and mouth.
 if(o.cut!=='bun')fill(soft([[-.060,.024],[-.052,.066],[0,.084],[.052,.066],[.060,.024],[.034,.050],[-.030,.052]].map(p=>g(...p)),3),K,.6);
 else fill(soft([[-.060,.022],[-.050,.066],[0,.082],[.050,.066],[.060,.022],[.036,.046],[0,.056],[-.036,.046]].map(p=>g(...p)),3),K,.6);
 if(o.hat==='fedora'){
  const F=o.felt;fill(soft([[-.060,.052],[-.054,.112],[-.026,.134],[0,.122],[.026,.134],[.054,.112],[.060,.052]].map(p=>g(...p)),3),F,.8);
  limb(g(-.058,.062),g(.058,.062),.011*u,.011*u,o.band);blob(g(0,.050),.110*u,.017*u,a,F.map(v=>v*1.12),.6)
 }
 if(o.hat==='cap'){blob(g(.004,.086),.080*u,.040*u,a,o.felt);blob(g(0,.120),.012*u,.008*u,a,o.felt);limb(g(-.050,.058),g(.050,.058),.012*u,.012*u,o.felt.map(v=>v*.62))}
 for(const s of [-1,1]){
  const x=s*.026+look,lift=o.brow||0;
  limb(g(x-.014,.029+lift),g(x+.014,.029+lift),.0045*u,.0045*u,K);
  if(o.shades===undefined)mark(g(x,.008),eye>.4?32:45,D)
 }
 if(o.shades!==undefined){
  // Dark lenses: the sunset glows low in them, and a glint slides across as the head moves (shades: -1 to 1).
  for(const s of [-1,1]){
   const x=s*.029+look,q=(o.shades*.5+.5)*2.2-.6-(s<0?0:.35);
   fill(soft([[x-.025,.022],[x+.025,.022],[x+.022,-.008],[x+.006,-.016],[x-.010,-.015],[x-.023,-.006]].map(p=>g(...p)),3),(X,Y)=>{const v=sat((Y-g(x,.022)[1])/(.036*u));return [mix(18,96,v*v),mix(14,44,v*v),mix(26,40,v*v)]},.3);
   const k=sat(1-abs(q-.5)*1.7);if(k>.12){const e=x-.018+.036*q;limb(g(e-.004,-.006),g(e+.006,.018),.0042*u,.0042*u,[90+165*k,96+150*k,120+130*k]);if(k>.45)mark(g(e+.001,.006),47,[255,250,236])}
  }
  limb(g(look-.058,.021),g(look+.058,.021),.0042*u,.0042*u,[30,24,32,.8]);limb(g(look-.010,.014),g(look+.010,.014),.0046*u,.0046*u,[150,120,80,.8])
 }
 limb(g(look*1.4,.004),g(look*1.7,-.014),.006*u,.0095*u,S.map(v=>v*1.16));
 if(o.smile)limb(g(-.017+look,-.041),g(.017+look,-.041),.0062*u,.0062*u,[255,236,220]);
 else if(o.mouth)blob(g(look,-.042),.010*u,.008*u,a,[110,40,40],.3);
 else limb(g(-.013+look,-.042),g(.013+look,-.042),.0042*u,.0042*u,[122,58,48])
}
// Options of a profile: cut, hat, beard (full, goatee, moustache), glasses, lips, ring, nose and chin.
function headSide(g,o){
 const u=g.u,S=SKIN[o.skin],light=o.hair==='blond'||o.hair==='white'||o.hair==='grey',K=HAIR[o.hair].map(v=>v*(light?1.1:1.45)),a=g.a,cut=o.cut,n=o.nose??1,chin=o.chin||0;
 const shape=(pts,c,m=3,r=.6)=>fill(soft(pts.map(p=>g(...p)),m),c,r),dots=(list,r)=>{for(const [x,y,k=1] of list)blob(g(x,y),r*k*u,r*k*u,a,K)};
 // Hair behind the head.
 if(cut==='afro'){blob(g(-.022,.036),.112*u,.108*u,a,K,.7);for(let i=0;i<11;i++){const t=i/10*4.4+.55;blob(g(-.022+cos(t)*.096,.036+sin(t)*.092),.030*u,.030*u,a,K)}}
 if(cut==='long')shape([[.030,.080],[-.030,.092],[-.086,.050],[-.098,-.040],[-.100,-.190],[-.030,-.180],[-.020,-.030]],K,4,.7);
 if(cut==='curls')dots([[-.070,.050,1.2],[-.092,.004,1.2],[-.098,-.046,1.3],[-.100,-.098,1.3],[-.088,-.146,1.2],[-.056,-.120,1.2],[-.058,-.066,1.2],[-.052,-.166]],.036);
 if(cut==='tail'){const w=o.swing||0;tubing(g,[[-.062,.066,.020],[-.112,.074,.026],[-.142,.010,.028],[-.132+w,-.080,.022],[-.146+w*1.6,-.140,.010]],K,3);blob(g(-.074,.066),.014*u,.018*u,a,o.tie||[255,90,110])}
 blob(g(-.006,.008),.066*u,.074*u,a,S,.85);
 shape([[.052,.034],[.062,.010],[.060,-.020],[.056+chin*.4,-.050],[.034+chin,-.078-chin*.6],[.004,-.066],[-.030,-.040],[-.020,.030]],S);
 limb(g(.056,.012),g(.058+.018*n,-.012),.007*u,.010*u*n,S);
 if(o.beard==='full')shape([[.058,-.028],[.064,-.062],[.038,-.108],[.000,-.088],[-.024,-.030],[-.018,.010],[.004,-.018],[.030,-.024]],K);
 if(o.beard==='goatee')shape([[.062,-.050],[.064,-.080],[.044,-.100],[.026,-.078],[.036,-.058]],K);
 if(o.beard==='moustache'||o.beard==='goatee')limb(g(.036,-.030),g(.068,-.027),.007*u,.009*u,K);
 if(o.beard==='stubble')shape([[.056,-.040],[.056,-.056],[.034,-.080],[.002,-.068],[-.020,-.030],[-.010,-.022],[.020,-.052]],S.map(v=>v*.62));
 // Hair in front of it.
 if(cut==='afro'){shape([[.040,.062],[.006,.026],[-.012,-.014],[-.060,-.040],[-.096,.030],[-.050,.116],[.020,.112]],K);for(let i=0;i<5;i++)blob(g(.030-i*.022,.080+.012*sin(i*2)),.026*u,.024*u,a,K);if(o.tie){limb(g(.048,.046),g(-.020,.070),.011*u,.011*u,o.tie);limb(g(-.020,.070),g(-.100,.060),.011*u,.011*u,o.tie)}}
 else if(cut==='long')shape([[.060,.030],[.034,.028],[.012,.030],[-.008,.010],[-.026,-.050],[-.092,-.050],[-.090,.040],[-.040,.092],[.030,.086]],K);
 else if(cut==='curls')dots([[.044,.062],[.018,.080,1.1],[-.016,.088,1.1],[-.048,.074,1.1],[-.030,.044,1.2],[-.040,.004,1.2],[-.050,-.040,1.1],[.012,.056]],.027);
 else if(cut==='bob'){shape([[.058,.026],[.030,.030],[.004,.018],[-.002,-.040],[.004,-.064],[-.060,-.070],[-.092,-.040],[-.088,.036],[-.044,.090],[.030,.088],[.056,.056]],K)}
 else if(cut==='quiff'){shape([[.056,.044],[.020,.042],[-.010,.022],[-.016,-.010],[-.044,-.034],[-.068,-.020],[-.080,.030],[-.044,.082],[.022,.092]],K);shape([[.020,.070],[.060,.056],[.090,.088],[.078,.122],[.030,.120],[-.030,.098]],K)}
 else if(cut==='bald'){blob(g(-.004,.050),.034*u,.018*u,a,S.map(v=>min(255,v*1.25)));limb(g(-.030,-.010),g(-.056,-.018),.010*u,.012*u,S.map(v=>v*.7))}
 else if(cut==='thin'){shape([[-.012,.030],[-.010,.000],[-.030,-.034],[-.070,-.026],[-.082,.024],[-.056,.066],[-.030,.060]],K);blob(g(.010,.062),.026*u,.012*u,a,S.map(v=>min(255,v*1.2)))}
 else if(cut!=='hat')shape([[.056,.040],[.020,.040],[-.010,.022],[-.018,-.008],[-.040,-.036],[-.066,-.026],[-.078,.028],[-.044,.082],[.022,.090]],K);
 if(cut==='bun'){blob(g(-.036,.118),.044*u,.040*u,a,K);limb(g(.052,.052),g(.016,.044),.010*u,.012*u,K)}
 if(o.hat){
  const F=o.felt;if(cut==='hat')shape([[-.010,.030],[-.018,-.010],[-.044,-.034],[-.070,-.020],[-.074,.036]],K);
  if(o.hat==='fedora'){shape([[.052,.050],[.050,.110],[.014,.128],[-.024,.118],[-.062,.126],[-.080,.052]],F,3,.8);limb(g(.052,.062),g(-.076,.062),.011*u,.011*u,o.band);limb(g(.108,.044),g(-.122,.050),.0095*u,.0095*u,F.map(v=>v*1.12))}
  if(o.hat==='beanie'){shape([[.062,.036],[.054,.090],[.006,.126],[-.056,.112],[-.088,.050],[-.084,.020],[-.010,.030]],F,3,.8);limb(g(.060,.040),g(-.084,.022),.014*u,.014*u,F.map(v=>v*1.3))}
 }
 if(!['afro','long','curls','bob'].includes(cut))blob(g(-.016,-.004),.012*u,.017*u,a,S);
 if(o.ring)blob(g(-.012,-.034),.0085*u,.0105*u,0,[255,226,130,.8]);
 limb(g(.036,.030),g(.056,.029),.0046*u,.0046*u,K);
 mark(g(.040,.010),32,K);
 if(o.glasses){const c=o.frames||[230,190,120];limb(g(.028,.012),g(-.016,.010),.0040*u,.0040*u,c);for(const [p,q] of [[[.026,.026],[.056,.026]],[[.026,-.006],[.056,-.006]],[[.026,.026],[.026,-.006]],[[.056,.026],[.056,-.006]]])limb(g(...p),g(...q),.0036*u,.0036*u,c)}
 if(o.lips)limb(g(.040,-.039),g(.062,-.037),.0075*u,.0085*u,o.lips);
 else if(o.smile)limb(g(.034,-.038),g(.054,-.034),.0055*u,.0055*u,[255,232,214]);else if(!o.beard||o.beard==='stubble')limb(g(.038,-.040),g(.056,-.040),.004*u,.004*u,[124,58,50])
}
// Arm in two pieces plus the hand. skinFrom: 0 bare arm, 1 rolled sleeve, 2 long sleeve.
function arm(a,b,u,way,cloth,S,sleeve=2,la=.170,lb=.150,k=1){
 // Arms close to the body point towards us, so they look shorter instead of folding upwards.
 const fold=min(1,(Math.hypot(b[0]-a[0],b[1]-a[1])*1.16+.045*u)/((la+lb)*u));la*=fold;lb*=fold;
 const e=elbow(a,b,la*u,lb*u,way),up=sleeve?cloth:S,G=[16,10,14],m=.012*u;
 // A dark gap keeps the arm apart from the body behind it.
 limb(a,e,.036*u*k,.028*u*k+m,G);limb(e,b,.026*u*k+m,.020*u*k+m,G);
 limb(a,e,.036*u*k,.028*u*k,up);
 if(sleeve===2){limb(e,mid(e,b,.86),.028*u*k,.022*u*k,cloth)}else limb(e,b,.026*u*k,.018*u*k,S);
 blob(b,.024*u,.024*u,0,S);return e
}
function leg(a,b,u,way,cloth,la=.245,lb=.245,k=1){const e=elbow(a,b,la*u,lb*u,way);limb(a,e,.052*u*k,.038*u*k,cloth);limb(e,b,.038*u*k,.029*u*k,cloth);return e}

// MUSICAL SYMBOLS, drawn with the same brush: 0 one note, 1 two notes, 2 treble clef, 3 drum note.
const CLEF=[[.04,-.22,.045],[-.10,-.14,.050],[0,0,.055],[.18,-.12,.060],[.08,-.34,.060],[-.18,-.28,.060],[-.24,-.04,.060],[-.02,.22,.060],[.14,.46,.055],[.04,.62,.045],[-.06,.42,.050],[.02,0,.045],[.10,-.50,.045],[0,-.66,.050],[-.12,-.56,.060]];
function symbol(p,s,kind,c,tilt){
 const g=frame(p[0],p[1],s,1,tilt);
 for(const [m,col] of [[3.5,[8,5,10]],[0,c]]){
  const l=(a,b,r)=>limb(g(...a),g(...b),r*s+m,r*s+m,col),head=(x,y)=>blob(g(x,y),.21*s+m,.155*s+m,tilt-.35,col);
  if(kind===0){head(-.15,-.36);l([.02,-.32],[.02,.48],.045);l([.02,.48],[.24,.22],.060);l([.24,.22],[.21,.02],.045)}
  if(kind===1){head(-.44,-.38);head(.20,-.30);l([-.27,-.34],[-.27,.40],.045);l([.37,-.26],[.37,.48],.045);l([-.27,.40],[.37,.48],.080)}
  if(kind===2)tubing(g,CLEF.map(([x,y,r])=>[x,y,r+m/s]),col,3);
  if(kind===3){l([-.30,-.50],[0,-.20],.055);l([-.30,-.20],[0,-.50],.055);l([.02,-.30],[.02,.48],.045);l([.02,.48],[.26,.44],.070)}
 }
}
