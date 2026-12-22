// Runs only at build time (npm run paint). Must return exactly three canvases, back to front:
//   0 far     opaque background; meshes always pass in front of it
//   1 middle  transparent where empty; hides meshes with z<=0
//   2 near    transparent where empty; hides meshes with z<=THEME.frontZ
// Large shapes with strong light read best: each letter covers 6 x 8 px.
function paintScene(W,make){
 const L=layout(W),random=rng(77),layers=[];let c;
 const layer=()=>{const v=make(W,H);layers.push(v);c=v.getContext('2d')};
 layer();
 c.fillStyle='#000';c.fillRect(0,0,W,H);
 for(let i=0;i<W*.11;i++){
  const s=3+random()*5;c.fillStyle=['#5f7fd0','#d8c8ff','#7fd8e8'][floor(random()*3)];
  c.globalAlpha=.35+.65*random();c.fillRect(random()*W,random()*H*.8,s,s)
 }
 c.globalAlpha=1;
 layer();
 const {planetX:x,planetY:y,planetR:r}=L;
 c.save();c.beginPath();c.arc(x,y,r,0,TAU);c.clip();
 const g=c.createRadialGradient(x-r*.45,y-r*.5,r*.05,x,y,r*1.1);
 g.addColorStop(0,'#ffe0a0');g.addColorStop(.45,'#e0703c');g.addColorStop(1,'#3a1030');
 c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r);
 for(let i=0;i<9;i++){
  c.globalAlpha=.34;c.fillStyle=i%2?'#5a1c3c':'#ffd28a';c.beginPath();
  c.ellipse(x,y-r+i*r*.25,r*1.2,r*.05+random()*r*.05,-.16,0,TAU);c.fill()
 }
 c.restore();c.globalAlpha=1;
 layer();
 for(let k=0;k<3;k++){
  c.fillStyle=['#284a78','#1f7a6c','#3fa85c'][k];c.beginPath();c.moveTo(0,H);
  for(let i=0;i<=80;i++){const u=i/80*W;c.lineTo(u,860+k*75-55*sin(u*.0031+k*2.1)-26*sin(u*.0083+k))}
  c.lineTo(W,H);c.fill()
 }
 return layers
}
