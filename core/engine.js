// Theme-independent renderer. THEME supplies layout, meshes, motion and particles.
// A small depth-buffer rasterizer shades the meshes at twice the character
// resolution. Multiple samples per glyph preserve the lines of the fins.
class Wallpaper {
 constructor(W,planes,cw=TYPE.w,ch=TYPE.h){
  this.W=W;this.L=THEME.layout(W);this.models=THEME.models();this.routes=THEME.routes(this.L,W);this.planes=planes;
  this.cw=cw;this.ch=ch;this.cols=Math.round(W/cw);this.rows=Math.round(H/ch);
  this.width=this.cols*2;this.height=this.rows*2;
  let n=this.width*this.height;
  this.depth=new Float32Array(n);this.rgb=new Uint32Array(n);
  this.cells=new Uint8Array(n);this.raw=new Uint8Array(n);
  this.shadow=new Float32Array(n/4);this.noise=new Float32Array(n/4);
  this.shade=new Uint8Array(n/4);this.background=new Uint16Array(n);this.banked=false;
  this.ripple=new Float32Array(n/4);this.rays=new Float32Array(n/4);
  this.vertex={x:0,y:0,z:0,a:0,b:0,c:0,j:0};this.gestures=[];this.time=0;this.tick=0;this.feedPoint=null;
  this.precompute()
 }
 surface(mesh,x0,y0,size,angle,bank,pitch,wave,zoff=0,light=1,elevation=.55){
  const {v,tri,temp:t,kind}=mesh,ca=cos(angle),sa=sin(angle),cb=cos(bank),sb=sin(bank);
  const cp=cos(pitch),sp=sin(pitch),ce=cos(elevation),se=sin(elevation);
  let w=this.width,h=this.height,mx=w/this.W,my=h/H;
  // small: tiny flock members; solid: fins drawn with the dense body alphabet.
  const {deform=null,small=false,solid=false,codes=null}=THEME.meshes[kind]||{},q=this.vertex;
  const glitter=THEME.light?.glitter??1;
  let theta=this.time*TAU/DURATION,bright=cos(theta*4+x0*.008+y0*.004);
  for(let i=0,k=0;i<v.length;i+=10,k+=7){
   let x=v[i],y=v[i+1],z=v[i+2],a=v[i+3],b=v[i+4],c=v[i+5],j=v[i+9];
   if(deform){
    q.x=x;q.y=y;q.z=z;q.a=a;q.b=b;q.c=c;q.j=j;deform(q,wave,theta);
    x=q.x;y=q.y;z=q.z;a=q.a;b=q.b;c=q.c
   }
   let py=y*cb-z*sb,pz=y*sb+z*cb,px=x*cp-py*sp;
   py=x*sp+py*cp;
   let xx=px*ca-pz*sa,zz=px*sa+pz*ca;
   let Y=py*ce-zz*se,Z=py*se+zz*ce;
   let scale=size/(1-Z*size/3790);
   t[k]=(x0+xx*scale)*mx-.5;t[k+1]=(y0-Y*scale)*my-.5;t[k+2]=zoff+Z*scale;
   let ny=b*cb-c*sb,nz=c*cb+b*sb,nx=a*cp-ny*sp;
   ny=a*sp+ny*cp;
   let X=nx*ca-nz*sa,dep=nx*sa+nz*ca;
   let V=ny*ce-dep*se,N=ny*se+dep*ce,len=1/sqrt(X*X+V*V+N*N+.00001);
   if(N<0)len=-len;
   X*=len;V*=len;N*=len;
   let diffuse=max(0,-.47*X+.776*V+.42*N);
   let spec=max(0,-.274*X+.482*V+.833*N);
   spec*=spec;spec*=spec;spec*=spec;spec*=spec;
   let rim=(1-N)*(1-N)*(1-N),shine=spec*(small?21:63)+rim*32;
   const glint=glitter?sin(x*9+z*11+y*6-theta*6+bright)+cos(z*13+x*4+theta*4):0;
   let l=(.316+.79*diffuse+.11*N+.175*rim)*(.95+(.059*glint+.059*bright)*glitter)*light;
   if(small){l=.53*l+.415;shine*=.32}
   if(j===7){shine=62;l=1.44}
   if(j===1||j===2)l=.51+.62*l;
   t[k+3]=v[i+6]*l+shine*.87;t[k+4]=v[i+7]*l+shine;t[k+5]=v[i+8]*l+shine*1.06;
   if(solid&&(j===1||j===2)){t[k+3]-=shine*.6;t[k+4]-=shine*.6;t[k+5]-=shine*.6}
   t[k+6]=codes&&codes[j]?codes[j]:j===7?7:small?4:solid?1:j===1||j===2?2:j===5||j===6?3:1
  }
  const depth=this.depth,rgb=this.rgb;
  for(let f=0;f<tri.length;f+=3){
   let i=tri[f]*7,j=tri[f+1]*7,k=tri[f+2]*7;
   const X=t[i],Y=t[i+1],x2=t[j],y2=t[j+1],x3=t[k],y3=t[k+1];
   let l=max(0,Math.ceil(min(X,x2,x3))),r=min(w-1,floor(max(X,x2,x3)));
   if(l>r)continue;
   let u=max(0,Math.ceil(min(Y,y2,y3))),b=min(h-1,floor(max(Y,y2,y3)));if(u>b)continue;
   let A=x2-X,B=y2-Y,C=x3-X,D=y3-Y,det=A*D-B*C;
   if(abs(det)<.0001)continue;
   A/=det;B/=det;C/=det;D/=det;
   for(let y=u;y<=b;y++){
    let p=D*(l-X)-C*(y-Y),q=A*(y-Y)-B*(l-X),at=y*w+l;
    for(let x=l;x<=r;x++,p+=D,q-=B,at++){
     if(p<-.00001||q<-.00001||p+q>1.00001)continue;
     const v0=1-p-q,z=t[i+2]*v0+t[j+2]*p+t[k+2]*q;
     if(z<=depth[at])continue;
     depth[at]=z;
     rgb[at]=(t[i+6]<<24)|(clamp8(t[i+3]*v0+t[j+3]*p+t[k+3]*q)<<16)|(clamp8(t[i+4]*v0+t[j+4]*p+t[k+4]*q)<<8)|clamp8(t[i+5]*v0+t[j+5]*p+t[k+5]*q)
    }
   }
  }
 }
 cast(x,y,rx,ry,strength){
  const C=this.cols,R=this.rows;
  let x0=x*C/this.W,y0=y*R/H,a=C*rx/this.W,b=R*ry/H;
  for(let j=max(0,floor(y0-b));j<min(y0+b,R);j++){
   let q=(j-y0)/b;
   for(let i=max(0,floor(x0-a));i<min(C,x0+a);i++){
    let u=(i-x0)/a,f=max(0,1-q*q-u*u);
    this.shadow[i+j*C]*=1-f*f*strength
   }
  }
 }
 precompute(){
  const {cols:C,rows:R,W}=this,random=rng(721),{shafts=1}=THEME.light||{};
  this.dust=Array.from({length:W*(THEME.dust?.density??.071)|0},()=>({x:random()*W,y:random()*H,k:random(),p:random()*TAU}));
  for(let j=0;j<R;j++)for(let i=0;i<C;i++){
   let k=i+j*C,x=(i+.5)*W/C,y=(j+.5)*H/R;
   this.noise[k]=random();
   let d=x*.012-y*.006,r=max(0,sin(d)+.55*cos(2.6*d)+.44*sin(4.73*d)+.48*sin(.34*d));
   this.rays[k]=max(0,1-y/925)**2*r*(.51+random()*.49)*shafts;
   this.ripple[k]=sin(x*.025+y*.029+sin(y*.033))*sin(y*.045-x*.019+sin(.018*x+1.9))
  }
 }
 // Height of the skyline of the middle scenery plane, read from the painted map.
 crest(x){
  if(!this.skyline){
   const n=this.W/TYPE.mapX,raw=new Float32Array(n),reef=this.planes[1];
   for(let i=0;i<n;i++){let j=0;while(j<200&&reef[(j*n+i)*4+3]<150)j++;raw[i]=j*TYPE.mapY}
   const open=Array.from(raw,(_,i)=>{let v=1e9;for(let k=-14;k<=14;k++)v=min(v,raw[max(0,min(n-1,i+k))]);return v});
   this.skyline=open.map((_,i)=>{let v=0,w=0;for(let k=-40;k<=40;k++){const g=exp(-k*k/520);v+=g*open[max(0,min(n-1,i+k))];w+=g}return v/w})
  }
  const p=max(0,min(this.W/TYPE.mapX-2,x/TYPE.mapX-.5)),i=floor(p);return mix(this.skyline[i],this.skyline[i+1],p-i)
 }
 gesture(x,y,at){
  this.gestures.push({x,y,at});if(this.gestures.length>4)this.gestures.shift();
  let p=this.feedPoint;
  if(!p||at>p.last+9.7)p=this.feedPoint={x,y,at,last:at,heading:{},prev:at};
  p.fromX=p.x;p.fromY=p.y;p.tx=x;p.ty=y;p.last=at;
 }
 // The same clock drives locomotion and lighting. Integer frequencies close the film loop.
 pose(time,now=time){
  this.tick=now;this.time=mod(time,DURATION);
  const a=this.time*TAU/DURATION;
  this.rgb.fill(0);this.depth.fill(-1e7);this.shadow.fill(1);
  this.gestures=this.gestures.filter(g=>now-g.at<10);
  // The last click glides to its new place and fades after ten seconds.
  let feed=this.feedPoint;
  if(feed&&now-feed.last>10)feed=this.feedPoint=null;
  if(feed){
   let s=smooth(0,1.68,now-feed.last);
   feed.x=mix(feed.fromX,feed.tx,s);feed.y=mix(feed.fromY,feed.ty,s)
  }
  THEME.pose(this,time,now,feed,a);
  if(feed)feed.prev=now
 }
 // Blend the three scenery planes with depth-tested supersamples and soft shadows.
 resolve(){
  const {cols:C,rows:R,rgb,depth,planes:[back,reef,edge],W,raw,shadow,noise}=this;
  const a=this.time*TAU/DURATION;
  const {caustics=1,horizon=400,sway:swing=1,shimmer=1}=THEME.light||{},front=THEME.frontZ??2600;
  const SX=W/TYPE.mapX,SY=H/TYPE.mapY,sw=SX/C,sh=SY/R;
  const sinX=this.sinX||(this.sinX=new Float32Array(C)),cosX=this.cosX||(this.cosX=new Float32Array(C));
  for(let i=0;i<C;i++){sinX[i]=sin(i*.114+2*a)+.52*cos(i*.207-3*a);cosX[i]=cos(i*.185+3*a)}
  const baseW=C*2,cache=this.background,cached=this.banked;
  for(let j=0;j<R;j++){
   const y=(j+.5)*H/R,wave=sin(j*.324+a*3),warp=cos(j*.198-a*2),flow=sin(a*5-j*.163);
   for(let i=0,k=j*C;i<C;i++,k++){
    const k4=k*4,sway=(1.15*flow+.8*sinX[i])*swing;
    let ri=0,gi=0,bi=0,flexible=false,fish=0,hi=0,eye=0,kind=0,dist=0,edgeCount=0;
    let u0=2*(i+j*baseW),bx=sw*i,by=sh*j;
    // Only occupied cells and grass tips need a fresh depth composite.
    const flag=cache[k4+3];if(!cached)cache[k4+3]=255;
    if(cached&&flag!==255&&!rgb[u0]&&!rgb[u0+1]&&!rgb[u0+baseW]&&!rgb[u0+baseW+1]){
     ri=cache[k4];gi=cache[k4+1];bi=cache[k4+2];dist=flag===6?1:0;edgeCount=flag===8?1:0
    }else for(let s=0;s<4;s++){
     let xx=(s&1),yy=s>>1,lev=u0+xx+yy*baseW,
     ix=min(SX-1,(bx+sw*(.25+.5*xx))|0),iy=min(SY-1,(by+sh*(.25+.5*yy))|0),
     u=(iy*SX+ix)*4;
     const far=reef[u+3],swings=ix>2&&ix<SX-3&&edge[u+1]>edge[u]*1.2;
     if(swings)flexible=true;
     const v=swings?u+4*Math.round(sway):u,near=edge[v+3],z=depth[lev];
     if(rgb[lev]&&(z>0||far<127)&&(z>front||near<151)){
      let p=rgb[lev];kind=p>>>24;fish++;
      if(kind===7)eye++;
      let r=p>>16&255,g=p>>8&255,b=p&255;
      ri+=r;gi+=g;bi+=b;
      hi=max(hi,r,g,b)
     }else{
      const h=near/255,l=far/255;
      let br=back[u],bg=back[u+1],bb=back[u+2];
      if(far){br+=(reef[u]-br)*l;bg+=(reef[u+1]-bg)*l;bb+=(reef[u+2]-bb)*l;dist+=l}
      if(near){br+=(edge[v]-br)*h;bg+=(edge[v+1]-bg)*h;bb+=(edge[v+2]-bb)*h;edgeCount+=h}
      
      ri+=br;gi+=bg;bi+=bb
     }
    }
    if(fish>=2||fish===1&&(kind===4||hi>167)||eye){
     let den=fish===4?.25:kind===4?1/(fish+.56):.253;
     if(eye)ri=gi=bi=1020;
     raw[k4]=clamp8(ri*den);raw[k4+1]=clamp8(gi*den);raw[k4+2]=clamp8(bi*den);raw[k4+3]=eye?7:kind
    }else{
     let n=noise[k],p=this.rays[k]*(.93+.23*wave+.23*sinX[i]);
     let caustic=max(0,1-abs(this.ripple[k]*1.84+.39*wave+.21*warp*cosX[i]+.27*sinX[i])*4);
     let layer=edgeCount>.88?8:dist>.84?6:5;
     let floorLight=1+caustic*(layer===5?.93:.18)*caustics+.041*wave*shimmer+.087*cosX[i]*shimmer;
     // Quantize identically on fresh and reused tiles, including the first frame.
     ri|=0;gi|=0;bi|=0;
     if((!cached||flag===255)&&fish===0&&!flexible){
      cache[k4]=ri;cache[k4+1]=gi;cache[k4+2]=bi;cache[k4+3]=layer
     }else if(!cached)cache[k4+3]=255;
     let l=layer===5?.63+.13*n:layer===6?1.02:.88;
     if(layer===5&&y<horizon)l*=.73;
     l*=.25*floorLight*shadow[k];
     let shaft=p*(26+23*n);
     raw[k4]=clamp8(ri*l+.26*shaft);raw[k4+1]=clamp8(gi*l+.93*shaft);raw[k4+2]=clamp8(bi*l+shaft*1.17);raw[k4+3]=layer;
    }
    this.shade[k]=max(raw[k4],raw[k4+1],raw[k4+2])
   }
  }
  this.banked=true
 }
 // Slashes follow silhouettes. Bodies, membranes and scenery use
 // different alphabets, so changing illumination also reshapes the type.
 typeset(){
  const {cols:C,rows:R,raw,shade,noise,cells,W}=this,a=this.time*TAU/DURATION,glitter=THEME.light?.glitter??1;
  const fishset='.,:;i+cooO08B8$#@8',reefset=' .,:-=!|r/coo0*8BO$#',finset='--=~/\\|!i';
  let n=C*R;
  for(let k=0;k<n;k++){
   const q=k<<2,kind=raw[q+3],v=shade[k],j=k/C|0,i=k-j*C;
   let r=raw[q],g=raw[q+1],b=raw[q+2],rnd=noise[k];
   let ch=32,l=1;
   const subject=kind<=4||kind===7;
   let nx=k>0&&k<n-1?shade[k+1]-shade[k-1]:0,ny=j&&j<R-1?shade[k+C]-shade[k-C]:0;
   let dx=abs(nx),dy=abs(ny),side=dx>2.15*dy?124:dy>2.4*dx?(ny>0?95:45):(nx*ny>0?47:92);
   if(subject){
    let exterior=kind===1&&(raw[q-1]>=5||raw[q+7]>=5||raw[q-4*C+3]>=5||raw[q+4*C+3]>=5);
    let radiance=.44*v+.22*r+.22*g+.12*b;
    let jolt=glitter?sin(i*.53+j*.33+4*a)+cos(i*.193-j*.79-6*a):0;
    let idx=max(0,min(fishset.length-1,floor(.6+v*.041+radiance*.027+1.45*(rnd-.5)+jolt*.92*glitter)));
    ch=fishset.charCodeAt(idx);
    if(exterior&&dx+dy>47&&rnd>.17){ch=side;l=1.17;r+=19;g+=19;b+=22}
    if(kind===2){
     ch=dx+dy>152?side:finset.charCodeAt(floor((.5+.499*sin(.138*i+.19*j+a*4))*finset.length));
     if(rnd>.84&&v>114)ch=43;
     l=1.21
    }
    if(kind===7){ch=64;r=255;g=255;b=250}
    if(kind===4){ch=v>216?('o80$').charCodeAt(floor(4*rnd)):side;l=.915}
    let power=v<85?1.13:1.15;
    l*=power;
    r=r*l+6;g=g*l+6;b=b*l+8
   }else if(v>7){
    const isFar=kind===5,isHighlight=dx+dy>max(46,v*.76);
    if(isFar){
     let glyph=32;
     if(v>65)glyph=isHighlight?side:rnd<.3?43:111;
     else if(v>42)glyph=rnd<.35?46:rnd<.54?58:isHighlight?side:45;
     else if(v>15&&rnd<.12+(v-14)*.016)glyph=rnd<.065?58:rnd<.16?45:46;
     else if(this.rays[k]>.28&&rnd<.64)glyph=92;
     ch=glyph;l=1.32
    }else{
     const idx=max(1,min(reefset.length-1,floor(pow(v/255,.76)*18.4+rnd*2.8-.9)));
     ch=reefset.charCodeAt(idx);
     if(isHighlight&&rnd>.25)ch=side;
     if(g>1.15*r&&g>1.03*b&&v>68&&rnd>.17)ch=side;
     if(v<32&&rnd>.63)ch=32;
     l=1.08
    }
    r*=l;g*=l;b*=l
   }
   cells[q]=clamp8(r);cells[q+1]=clamp8(g);cells[q+2]=clamp8(b);cells[q+3]=ch;
  }
 }
 particles(){
  const {cols:C,rows:R,noise,cells,W,time}=this,a=time*TAU/DURATION;
  const put=(x,y,ch,r,g,b,force=false)=>{
   let i=floor(x*C/W),j=floor(y*R/H);
   if(i<0||i>=C||j<0||j>=R)return;
   let k=4*(i+j*C);
   if(!force&&this.shade[k/4]>114)return;
   cells[k]=clamp8(r);cells[k+1]=clamp8(g);cells[k+2]=clamp8(b);cells[k+3]=ch
  };
  const [dustR,dustG,dustB]=THEME.dust?.color||[133,211,244];
  for(let m of this.dust){
   let u=mod(m.y/H-time*(1+(m.k>.72?1:0))/DURATION,1),x=m.x+24*sin(a*2+m.p)+11*sin(u*15+m.k);
   let bright=(.48+.35*sin(m.p+3*a)+.17*cos(7*a-m.x))*(.56+.44*m.k)*smooth(0,.043,u)*smooth(1,.933,u);
   if(bright<.065)continue;
   put(x,u*H,m.k>.962?111:m.k>.79?43:46,dustR*bright,dustG*bright,dustB*bright)
  }
  THEME.particles?.(this,put,a)
 }
 frame(time,now=time){this.pose(time,now);this.resolve();THEME.ambient?.(this,this.time*TAU/DURATION);this.typeset();this.particles();return this.cells}
}
