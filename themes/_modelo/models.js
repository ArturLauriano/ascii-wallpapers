// Meshes: +X is the nose, Y is up, Z is sideways, and the body is about 2 units long.
// Shape offers loft (body), ball, tube, fin (membrane) and patch (free surface).
// The last argument of each is the joint number, read by the deformations and the lighting.
function ship(){
 const m=new Shape('ship');
 m.loft([[-1,0,.12,.14],[-.7,.02,.24,.30],[0,.03,.27,.34],[.6,0,.16,.20],[1.1,-.02,.004,.004]],
  (p,u,v)=>abs(p[0]+.35)<.07?0xff5a4a:0xc8d8f0,30,20);
 m.ball([.34,.2,0],[.27,.15,.15],0x3fd8ff,10,12);
 for(const s of [1,-1])m.fin([[.1,0,s*.28],[-.5,-.03,s*.95],[-.95,-.03,s*1.05]],[[-.75,0,s*.24],[-.9,-.03,s*.62],[-1.1,-.03,s*1.0]],(p,u)=>u>.86?0xffb040:0x7f9fd8,3,14,8,.02);
 m.ball([-1.08,0,0],[.16,.10,.11],0xffc860,8,10,7);
 return m.done()
}
