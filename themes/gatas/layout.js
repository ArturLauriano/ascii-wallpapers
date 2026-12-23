// Shared by scene.js (painting) and motion.js (cats, ball, lights).
// The room is seen from the front: the back wall meets the floor at FLOOR and the floor comes
// towards the viewer. One unit is the height of a sitting cat.
const FLOOR=600,NEAR=1048,DEEPER=2.2;
const unitAt=y=>185*(1+(y-668)/237*.40);
// The sofa stands on the same floor, seen by the same eye: every edge that comes towards us runs from
// one vanishing point (sofa.vx, EYE). x across and h up in units, f: where that depth meets the floor.
const EYE=75.5,SEAT=.52,BACK=1.33,SOFA_FAR=716,SOFA_NEAR=820;
const seen=(vx,x,h,f)=>{const u=unitAt(f);return [vx+x*u,f-h*u]};
// Whoever is past the front of the chaise is drawn before the sofa, everybody else behind it.
const depthAt=y=>200+(y-560)*4+(y>SOFA_NEAR?3400:0),ON_SOFA=3400;
function layout(W){
 const pick=(a,b,c)=>W<2200?a:W<3000?b:c,wide=sat((W-1920)/1920);
 const tree={x:pick(345,362,395),top:100,foot:596,half:pick(196,206,216)};
 const shelves=pick([[520,772]],[[545,862]],[[590,986],[1652,2060]]);
 const cabinet=pick([776,1106],[866,1312],[990,1648]),art=pick([1134,1466],[1346,1790],[2104,2680]),door=pick([1512,1800],[1836,2124],[2742,3040]),glass=pick(null,[2192,2522],[3110,3780]);
 // Sofa: the chaise ends at x=edge; the long seats end at x=seat.
 const sofa={edge:pick(768,850,960),seat:pick(404,430,470),k:pick(1.17,1.26,1.42)};
 sofa.vx=sofa.seat+140;sofa.x0=(sofa.k*150-sofa.vx)/unitAt(SOFA_FAR);sofa.x1=(sofa.seat-sofa.vx)/unitAt(SOFA_NEAR);sofa.x2=(sofa.edge-sofa.vx)/unitAt(SOFA_NEAR);
 // Its outline on the floor: end of the chaise and front of the long seats, at floor line y.
 const end=y=>sofa.vx+sofa.x2*unitAt(y),front=y=>sofa.vx+sofa.x1*unitAt(y);
 const sides=[[-900,SOFA_FAR,end(SOFA_FAR),SOFA_FAR],[end(SOFA_FAR),SOFA_FAR,sofa.edge,SOFA_NEAR],[sofa.edge,SOFA_NEAR,sofa.seat,SOFA_NEAR],[sofa.seat,SOFA_NEAR,front(1160),1160]];
 const inside=(x,y)=>y>SOFA_FAR&&(y<SOFA_NEAR?x<end(y):x<front(y));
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
 const spot=(x,y)=>{y=max(628,min(NEAR,y));x=min(W-44,x);if(x<sofa.edge+40&&y>775)y=max(y,SOFA_NEAR+74);return [max(y<SOFA_NEAR?sofa.edge+40:front(y)+60,x),y]};
 // Is this point of the picture on the sofa?
 const onSofa=(x,y)=>{
  const top=(EYE+(y-EYE)*3.203/(3.203-SEAT)),u=(y-EYE)/(3.203-BACK);
  return y>612&&y<SOFA_NEAR+4&&x<end(min(SOFA_NEAR,max(SOFA_FAR,top)))+6||y>=SOFA_NEAR&&x<front(y)+8||y>440&&x<sofa.vx+sofa.x0*max(unitAt(SOFA_FAR),min(u,-sofa.vx/sofa.x0))
 };
 return {wide,tree,shelves,cabinet,art,door,glass,sofa,halfAt,bulbs,curtain,ball,sniff,lane,white,spot,onSofa,sides,inside}
}
