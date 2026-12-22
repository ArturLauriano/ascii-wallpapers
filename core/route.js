// A closed journey across the screen. Waypoints are [x/W, y, z], joined by a smooth curve
// and travelled at constant speed. Heading, banking and climb come from the curve itself.
// Below z=0 a mesh passes behind the middle scenery plane.
class Route{
 // lift: how strongly vertical travel turns the body (seen from above) instead of pitching it.
 constructor(W,points,lift=1,ease=1.3,turns=1){
  const n=960,m=points.length,raw=[],len=[0];this.n=n;this.turns=turns;
  const P=points.map(p=>[p[0]*W,p[1],p[2]||0]),at=(i,k)=>P[(i+m)%m][k];
  for(let i=0;i<=n*4;i++){
   const s=i/(n*4)*m,j=min(m-1,floor(s)),u=s-j;
   raw.push([0,1,2].map(k=>{
    const a=at(j-1,k),b=at(j,k),c=at(j+1,k),d=at(j+2,k);
    return b+.5*u*(c-a+u*(2*a-5*b+4*c-d+u*(3*(b-c)+d-a)))
   }));
   if(i)len.push(len[i-1]+Math.hypot(raw[i][0]-raw[i-1][0],raw[i][1]-raw[i-1][1]))
  }
  this.length=len[n*4];
  // Constant cruising speed, then a circular blur rounds each corner.
  const even=[];
  for(let i=0,j=0;i<n;i++){
   const goal=this.length*i/n;while(len[j+1]<goal)j++;
   const f=(goal-len[j])/(len[j+1]-len[j]||1);even.push(raw[j].map((v,k)=>mix(v,raw[j+1][k],f)))
  }
  const blur=(list,seconds)=>{
   const s=seconds*turns*n/JOURNEY,r=Math.ceil(s*2.6),w=[];let sum=0;
   for(let i=-r;i<=r;i++){w.push(exp(-i*i/(2*s*s)));sum+=w[i+r]}
   return list.map((v,i)=>v.map((_,k)=>{let q=0;for(let j=-r;j<=r;j++)q+=w[j+r]*list[mod(i+j,n)][k];return q/sum}))
  };
  const path=blur(even,1.1);
  const step=path.map((p,i)=>{const a=path[mod(i-1,n)],b=path[(i+1)%n];return [b[0]-a[0],b[1]-a[1]]});
  const dir=blur(step.map(([x,y])=>{const X=x,Y=y*lift,k=1/(Math.hypot(X,Y)+.001);return [X*k,Y*k,y/(Math.hypot(x,y)+.001)]}),ease);
  const yaw=dir.map(d=>atan2(d[1],d[0]));
  const rate=yaw.map((v,i)=>{const d=yaw[(i+3)%n]-yaw[mod(i-3,n)];return atan2(sin(d),cos(d))*n/(6*JOURNEY/turns)});
  this.data=path.map((p,i)=>({x:p[0],y:p[1],z:p[2],yaw:yaw[i],climb:-dir[i][2],bank:max(-.42,min(.42,rate[i]*.45)),rate:rate[i]}))
 }
 at(time,offset=0){
  const s=mod(time*this.turns/JOURNEY+offset,1)*this.n,i=floor(s)%this.n,f=s-floor(s),a=this.data[i],b=this.data[(i+1)%this.n];
  const d=b.yaw-a.yaw;
  return {x:mix(a.x,b.x,f),y:mix(a.y,b.y,f),z:mix(a.z,b.z,f),yaw:a.yaw+atan2(sin(d),cos(d))*f,climb:mix(a.climb,b.climb,f),bank:mix(a.bank,b.bank,f)}
 }
}
