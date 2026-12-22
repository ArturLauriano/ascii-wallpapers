const models=()=>({ship:ship()});
const routes=(L,W)=>({
 // Third number: positive passes in front of the planet, negative behind it.
 ship:new Route(W,[[.12,300,300],[.40,220,300],[.66,430,300],[.88,560,250],[.93,330,-200],[.66,300,-250],[.40,470,-200],[.18,560,200]],1.2,1.6)
});
// Called once per frame. w: the Wallpaper; time: seconds; a: one turn every 40 s.
// Use only whole multiples of a (sin(3*a)), otherwise the loop shows a cut.
function pose(w,time,now,feed,a){
 const p=w.routes.ship.at(time),size=88+20*w.L.wide+p.z*.05;
 // surface(mesh, x, y, size, yaw, bank, pitch, wave, z, light, elevation)
 w.surface(w.models.ship,p.x,p.y+8*sin(5*a),size,p.yaw,p.bank,p.climb*.3,0,p.z,1.15,.55)
}
// Loose letters over the finished frame: put(x, y, charCode, r, g, b).
function particles(w,put,a){
 for(let i=1;i<14;i++){
  const p=w.routes.ship.at(w.tick-.12*i-.6),k=1-i/14;
  if(p.z>0)put(p.x+4*sin(i*9),p.y+5*cos(i*7),i%2?42:46,255*k,170*k,70*k)
 }
}
const THEME={
 layout,models,routes,pose,particles,
 meshes:{ship:{solid:true}},
 frontZ:2600,
 light:{shafts:0,caustics:0,horizon:0,sway:0},
 dust:{density:0}
};
