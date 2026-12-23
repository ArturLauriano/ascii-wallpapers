// Shared by scene.js (painting) and motion.js (cats, ball, lights).
// The room is seen from the front: the back wall meets the floor at FLOOR and the floor comes
// towards the viewer. One unit is the height of a sitting cat.
const FLOOR=600,NEAR=1048,DEEPER=2.2;
const unitAt=y=>185*(1+(y-668)/237*.40);
const depthAt=y=>200+(y-560)*4,ON_SOFA=3400;
function layout(W){
 const pick=(a,b,c)=>W<2200?a:W<3000?b:c,wide=sat((W-1920)/1920);
 const tree={x:pick(345,362,395),top:100,foot:596,half:pick(196,206,216)};
 const shelves=pick([[520,772]],[[545,862]],[[590,986],[1652,2060]]);
 const cabinet=pick([776,1106],[866,1312],[990,1648]),art=pick([1134,1466],[1346,1790],[2104,2680]),door=pick([1512,1800],[1836,2124],[2742,3040]),glass=pick(null,[2192,2522],[3110,3780]);
 // Sofa: the chaise ends at x=edge; the long seats end at x=seat.
 const sofa={edge:pick(792,850,960),seat:pick(404,430,470),k:pick(1.17,1.26,1.42)};
 const halfAt=y=>{const u=sat((y-tree.top)/(tree.foot-tree.top));return tree.half*pow(u,.80)*(1-.10*smooth(.90,1,u))+8};
 // Fairy lights: garlands wound around the tree. Bulbs keep their order, so a light can run along.
 const bulbs=[],r=rng(9021);for(let i=0;i<5;i++)r();
 for(let g=0,n=0;g<12;g++){
  const y0=128+g*38.5,h=halfAt(y0),count=max(2,Math.round(h*2/33));
  for(let i=0;i<count;i++,n++){const u=(i+.5)/count,x=tree.x+(u*2-1)*h*.93+(r()-.5)*11,y=y0+26*sin(u*PI)+9*(u-.5)+(r()-.5)*13;bulbs.push({x,y,n,g,p:r()})}
 }
 // Light curtain on the side wall.
 const curtain=[];for(let c=0;c<9;c++)for(let i=0;i<12;i++)if(r()<.66)curtain.push({x:tree.x*.12+c*tree.x*.052+(r()-.5)*12,y:36+c*3+i*36+(r()-.5)*22,p:r(),n:i+c*3});
 // Where each cat lives.
 const ball=pick([1206,905],[1500,905],[1450,905]),sniff=pick([1385,668],[1790,668],[2560,668]);
 const lane=pick([905,1838],[1010,2440],[1620,3560]);
 const white=[sofa.edge-sofa.k*215,650];
 // Nearest free spot on the floor.
 const spot=(x,y)=>{y=max(628,min(NEAR,y));const l=y<836?sofa.edge+34:sofa.seat+44;return [max(l,min(W-44,x)),y]};
 const onSofa=(x,y)=>y>FLOOR&&(y<836?x<sofa.edge+6:x<sofa.seat+8)||y>455&&x<sofa.k*172;
 return {wide,tree,shelves,cabinet,art,door,glass,sofa,halfAt,bulbs,curtain,ball,sniff,lane,white,spot,onSofa}
}
