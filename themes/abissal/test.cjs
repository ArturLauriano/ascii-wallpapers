// Food must attract the two reef fish.
module.exports=({w,W,snap,assert})=>{
 const point=[W*.467,504],near=()=>w.positions.filter(p=>p.kind==='clown'||p.kind==='blue').map(p=>Math.hypot(p.x-point[0],p.y-point[1]));
 snap(3.6);const before=near();w.gesture(...point,0);snap(3.6);
 near().forEach((d,i)=>assert(d<before[i]*.68))
};
