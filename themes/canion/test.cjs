// A click must make a grazing elk raise its head, and the herd must not graze in step.
module.exports=({w,W,snap,assert})=>{
 const calm=snap(12);w.gesture(W*.6,900,10);const called=snap(12);w.gestures=[];w.feedPoint=null;
 const y=940,x=w.L.riverMid(y),still=snap(40);w.gesture(x,y,39.2);const jump=snap(40);w.gestures=[];w.feedPoint=null;
 let fish=0;for(let i=0;i<still.length;i+=4)if(still[i+3]!==jump[i+3])fish++;
 assert(fish>25,'o salmão não saltou');
 let n=0;for(let i=0;i<calm.length;i+=4)if(calm[i+3]!==called[i+3])n++;
 // Leaps vary in direction and always start and end in the river.
 const dirs=[0,0];
 for(let k=0;k<400;k++){
  const y=560+(k*37)%510,u=((k*61)%180-90)/100,L=w.L,g={x:L.riverMid(y)+u*L.riverHalf(y),y,at:k*.37};if(g.x<20)continue;
  w.gestures=[g];w.tick=g.at;w.frame(g.at,g.at);const j=g.jump;assert(j,'sem salto');dirs[j.dir>0?1:0]++;
  for(const [x,v] of [[j.x0,j.y0],[j.x1,j.y1]])assert(Math.abs(x-L.riverMid(v))<=L.riverHalf(v)*1.02,'salmão fora da água em '+[x,v])
 }
 w.gestures=[];assert(Math.min(...dirs)>90,'saltos sempre para o mesmo lado: '+dirs);
 // The eagle must reach a click in the sky and be back on its route afterwards.
 const goal=[W*.8,220];snap(50);w.gesture(...goal,50);let near=1e9,last=null,leap=0;
 for(let t=50;t<72;t+=1/24){snap(t);near=Math.min(near,Math.hypot(w.eagle.x-goal[0],w.eagle.y-goal[1]));if(last)leap=Math.max(leap,Math.hypot(w.eagle.x-last.x,w.eagle.y-last.y));last=w.eagle}
 const r=w.routes.eagle.at(72);w.gestures=[];w.feedPoint=null;w.call=undefined;
 assert(near<60&&leap<60&&Math.hypot(last.x-r.x,last.y-r.y)<60,'a águia não foi ao ponto ou não voltou: '+[near,leap]);
 assert(n>60,'o clique não chamou a atenção dos alces')
};
