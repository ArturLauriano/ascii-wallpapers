// A cat is a soft puppet: a spine, four legs and a tail, each one a curve with a thickness, plus a
// solid head with jaw and ears. The mesh only stores places along those curves. motion.js gives
// the curves of the moment, so the same cat can sit, crouch, lie down or run.
// Joints: 10 spine, 11 to 14 legs (front near, front far, hind near, hind far), 15 tail,
// 16 head, 17 jaw, 18 and 19 ears (her right and left), 20 collar tag, 21 collar.
const RINGS=[20,11,11,11,11,16],SIDES=[18,9,9,9,9,8];
const speck=(i,j,k)=>{const v=sin(i*127.1+j*311.7+k*74.7)*43758.5453;return v-floor(v)};
// coat(part, along, dorsal, side, grain) gives the colour; fluff is how shaggy the outline is.
// collar: [colour, half width]. clipped: how much is left of her left ear.
function cat({coat,fluff=.10,collar,tag,clipped=1,ruff=0,inner=[196,120,110]}){
 const m=new Shape('cat');
 RINGS.forEach((n,c)=>{
  const k=SIDES[c];
  m.patch(n,k,(u,v)=>{const j=Math.round(v*k)%k,t=j/k*TAU,s=1+(speck(Math.round(u*n),j,c)-.5)*2*fluff*(c&&c<5?.5:1);return [u*n,cos(t)*s,sin(t)*s]},
   (p,u,v)=>{const j=Math.round(v*k)%k,t=j/k*TAU;return coat(c?c<5?'leg':'tail':'body',u,cos(t),sin(t),speck(Math.round(u*n)+9,j,c+3),c)},10+c)
 });
 const at=(p,u,v)=>coat('head',p[0],p[1],p[2],speck(Math.round(u*13),Math.round(v*14)%14,5));
 m.ball([0,0,0],[.158,.140,.158],at,13,16,16);
 for(const s of [1,-1])m.ball([.035,-.045,s*.070],[.105+ruff*.3,.082+ruff*.5,.085+ruff],at,8,10,16);
 m.ball([.120,-.038,0],[.075,.048,.068],(p,u,v)=>coat('muzzle',p[0],p[1],p[2],speck(Math.round(u*8),Math.round(v*10)%10,6)),8,10,16);
 m.ball([.092,-.088,0],[.082,.030,.052],(p,u,v)=>coat('muzzle',p[0],p[1],p[2],.5),7,9,17);
 for(const s of [1,-1]){
  const cut=s<0?clipped:1,ear=(k,v,w)=>{const t=v*TAU,u=cut<1?min(1,k*1.25)*cut:k,q=cut<1&&k===1?.02:1-u;return [-.010+u*-.035+cos(t)*.034*q+w,.098+u*.185,s*(.088+u*.040)+sin(t)*.074*q]};
  m.patch(cut<1?10:5,12,(u,v)=>ear(u,v,0),(p,u,v)=>coat('ear',u,0,s,.5),18+(s<0));
  m.patch(4,4,(k,v)=>{const u=k*min(1,cut*1.05),q=1-u;return [.014+u*-.030+.012*q,.108+u*.135,s*(.090+u*.032)+(v-.5)*.098*q]},inner,18+(s<0),s>0)
 }
 if(collar){const [col,w]=collar;m.patch(24,6,(u,v)=>[u*TAU,w*cos(v*TAU),.026*sin(v*TAU)+fluff*.13],col,21)}
 if(tag)m.ball([0,0,0],[.046,.050,.046],tag,7,10,20);
 return m.done()
}
function yarn(){
 const m=new Shape('yarn');
 // Winding threads, light and dark, show that it rolls.
 m.ball([0,0,0],[1,1,1],([x,y,z])=>{const k=sin((x+y*.6)*8)*.5+sin((z-y*.7)*9)*.5;return k>.32?[255,120,96]:k<-.45?[150,10,20]:[238,30,38]},14,18,0);
 return m.done()
}
const shadeOf=(col,g,k)=>{const v=1-k/2+g*k;return [col[0]*v,col[1]*v,col[2]*v]};
// Black fur keeps a little blue and brown, so that light can draw the body.
const blackCoat=warm=>(part,u,d,s,g)=>shadeOf(part==='leg'&&u>.72?[104,92,104]:part==='ear'?[70,60,72]:d>.2&&part!=='head'?mixRGB([64,58,76],[88,66,58],warm):[54,49,66],g,.55);
const mixRGB=(a,b,k)=>[mix(a[0],b[0],k),mix(a[1],b[1],k),mix(a[2],b[2],k)];
function whiteCoat(part,u,d,s,g){
 // The small dark smudge between the ears.
 if(part==='head'&&d>.085&&u>-.09&&u<.075&&abs(s)<.052)return [78,66,66];
 if(part==='muzzle')return [255,238,226];
 return shadeOf(part==='ear'?[244,214,200]:d<-.3&&part==='body'?[206,184,164]:[250,234,212],g,.62)
}
function calicoCoat(part,u,d,s,g,c){
 const orange=[236,132,46],dark=[86,60,50],white=[255,244,228];
 if(part==='muzzle')return white;
 if(part==='ear')return s>0?orange:[120,80,58];
 if(part==='head')return abs(s)<.030&&d<.10&&u>0||d<-.045&&u>0?white:shadeOf(s>0?orange:[132,86,56],g,.5);
 if(part==='leg')return u>.42?white:c<3?shadeOf(white,g,.2):shadeOf(orange,g,.6);
 if(part==='tail')return shadeOf(sin(u*26)>.35?dark:[124,82,56],g,.5);
 if(u>.50&&d<.15)return shadeOf(white,g,.16);
 const v=sin(u*13+s*2.2+1)+.8*sin(u*7-d*3)+(g-.5)*1.1;
 return shadeOf(v>.55?orange:v>-.55?[164,102,56]:dark,g,.5)
}
const models=()=>({
 white:cat({coat:whiteCoat,fluff:.26,collar:[[255,84,110],.046],ruff:.022}),
 black:cat({coat:blackCoat(.2),collar:[[44,110,255],.044],tag:[90,170,255]}),
 calico:cat({coat:calicoCoat,fluff:.24,collar:[[120,150,205],.034],tag:[150,185,240],ruff:.020}),
 pink:cat({coat:blackCoat(.7),collar:[[255,140,120],.044],clipped:.48}),
 plain:cat({coat:blackCoat(.45)}),
 yarn:yarn()
});
