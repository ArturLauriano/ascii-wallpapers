// Local axes: +X points to the nose, Y is up and Z runs across the back.
// Positions, pigment, skin normals, and joint numbers stay attached as the animal bends.
function unit(p){let k=1/(sqrt(p[0]*p[0]+p[1]*p[1]+p[2]*p[2])||1);return [p[0]*k,p[1]*k,p[2]*k]}
function cross(a,b){return [a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]}
function sub(a,b){return [a[0]-b[0],a[1]-b[1],a[2]-b[2]]}
function add(a,b){return [a[0]+b[0],a[1]+b[1],a[2]+b[2]]}
function scale3(a,k){return [a[0]*k,a[1]*k,a[2]*k]}
function blend3(a,b,k){return [mix(a[0],b[0],k),mix(a[1],b[1],k),mix(a[2],b[2],k)]}
function spline(p,t){
 let n=p.length-1,h=sat(t)*n,i=min(h|0,n-1),u=h-i,a=p[max(i-1,0)],b=p[i],c=p[i+1],d=p[min(i+2,n)];
 return b.map((v,k)=>v+.5*u*(c[k]-a[k]+u*(2*a[k]-5*v+4*c[k]-d[k]+u*(3*(v-c[k])+d[k]-a[k]))))
}
function color3(x){return [x>>16&255,x>>8&255,x&255]}
class Shape{
 constructor(type){this.kind=type;this.verts=[];this.faces=[]}
 patch(n,m,position,pigment,joint=0,flip=false){
  const start=this.verts.length/10,idx=(i,j)=>start+i*(m+1)+j;
  const pts=[];
  for(let i=0;i<=n;i++)for(let j=0;j<=m;j++)pts.push(position(i/n,j/m));
  const at=(i,j)=>pts[i*(m+1)+j];
  for(let i=0;i<=n;i++)for(let j=0;j<=m;j++){
   const p=at(i,j),H=sub(at(min(n,i+1),j),at(max(0,i-1),j)),V=sub(at(i,min(j+1,m)),at(i,max(0,j-1)));
   const normal=unit(flip?cross(V,H):cross(H,V));
   let shade=typeof pigment==='function'?pigment(p,i/n,j/m,normal):pigment;
   this.verts.push(...p,...normal,...(typeof shade==='number'?color3(shade):shade),joint);
   if(i<n&&j<m)this.faces.push(idx(i,j),idx(i+1,j),idx(i,j+1),idx(i+1,j),idx(i+1,j+1),idx(i,j+1))
  }
  return this
 }
 loft(profile,pigment,n=42,m=26,joint=0){
  return this.patch(n,m,(u,v)=>{
   let [x,y,ry,rz]=spline(profile,u),t=v*TAU;
   return [x,y+sin(t)*max(.001,ry),cos(t)*max(.001,rz)]
  },pigment,joint)
 }
 ball(center,radius,pigment,n=13,m=14,joint=0){
  return this.patch(n,m,(u,v)=>{
   let s=(u-.5)*3.138,t=v*TAU;
   return [center[0]+radius[0]*sin(s),center[1]+radius[1]*cos(s)*sin(t),center[2]+radius[2]*cos(s)*cos(t)]
  },pigment,joint)
 }
 tube(path,col,n=12,m=8,joint=0){
  return this.patch(n,m,(u,v)=>{
   let p=spline(path,u),r=p[3];p.length=3;
   let dir=unit(sub(spline(path,u+.003),spline(path,u-.003)));
   let k=abs(dir[2])<.85?[0,0,1]:[0,1,0],e=unit(cross(k,dir)),f=cross(e,dir);
   return add(p,add(scale3(e,r*sin(v*TAU)),scale3(f,r*cos(v*TAU))))
  },col,joint)
 }
 // Each fin is a curved membrane stretched between a leading and trailing edge.
 fin(leading,trailing,pigment,joint=0,n=14,m=6,bulge=0){
  return this.patch(n,m,(u,v)=>{
   let p=blend3(spline(leading,u),spline(trailing,u),v);
   p[2]+=bulge*sin(PI*v)*sin(PI*u);return p
  },pigment,joint)
 }
 done(){this.v=new Float32Array(this.verts);this.tri=new Uint16Array(this.faces);this.temp=new Float32Array(this.v.length/10*7);delete this.verts;delete this.faces;return this}
}
