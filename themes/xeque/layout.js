// Shared by scene.js (painting) and motion.js (moving pieces, sky and mist).
// The board is a plane seen from above: y = HORIZON + EYE / distance.
const HORIZON=430,EYE=530,NEAR=960,FAR=552,SQUARE=.5,LENS=600;
// Smooth value noise. px and py make it repeat, which lets clouds and mist loop.
function lattice(seed,px=64,py=64){
 const r=rng(seed),v=Float32Array.from({length:px*py},()=>r());
 return (x,y)=>{
  const i=floor(x),j=floor(y),u=x-i,w=y-j,a=u*u*(3-2*u),b=w*w*(3-2*w);
  const i0=mod(i,px),i1=(i0+1)%px,j0=mod(j,py)*px,j1=mod(j+1,py)*px;
  return mix(mix(v[i0+j0],v[i1+j0],a),mix(v[i0+j1],v[i1+j1],a),b)
 }
}
function layout(W){
 const k=W/1920,wide=sat((W-1920)/1920),vast=smooth(2560,3840,W);
 // [model, x at 1920, foot, height]. Every piece stands on the board at its own distance.
 const army=[
  ['whiteRook',505,572,262],['whiteHorse',375,584,305],['whiteBishop',246,606,350],['whiteKing',100,640,560],['whitePawn',92,800,290],['whitePawn',905,592,120],
  ['blackPawn',1085,612,146],['blackRook',1250,584,255],['blackHorse',1500,748,330],['blackBishop',1668,622,380],['blackKing',1836,684,520],['blackPawn',1652,752,235],['blackPawn',1822,908,335]
 ];
 // Two monitors leave room for a second row.
 if(W>3000)army.push(['whitePawn',178,700,180],['whiteBishop',400,575,300],['whitePawn',300,640,150],['blackBishop',1612,590,320],['blackRook',1770,600,290],['blackPawn',1720,800,250]);
 return {wide,vast,sunX:W*.20,sunY:150,
  pieces:army.map(([kind,x,foot,h],i)=>({kind,x:x*k,foot,size:h*(1+.05*wide)/2,white:kind[0]==='w',face:/Horse/.test(kind)?.46:1.14,i})),
  fallen:[{kind:'whitePawn',x:W*.150,y:905,size:112,yaw:.25},{kind:'blackPawn',x:W*.765,y:905,size:112,yaw:PI-.35}],
  knight:{x:W*(.318-.010*vast),foot:800,size:146+16*wide},
  dragon:{x:W*(.795-.012*sat((W-1920)/640)-.045*vast),foot:660,size:208+14*wide}
 }
}
