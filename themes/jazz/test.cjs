// The band keeps the beat, and a click makes the audience clap until everything is as before.
module.exports=({w,W,snap,assert})=>{
 const diff=(a,b)=>{let n=0;for(let i=3;i<a.length;i+=4)if(a[i]!==b[i])n++;return n};
 // The left stick reaches the snare on beat two: the stick is lower on the beat than half a beat before.
 snap(1.5);const hit=w.sticks.map(p=>p[1]);snap(1.25);assert(w.sticks[1][1]<hit[1]-10,'jazz: a caixa não é tocada no tempo dois');
 // The beat starts over in the middle of the film: nobody may jump there.
 const over=t=>{snap(t-.002);const a=[...w.keys,...w.sticks];snap(t+.002);return Math.max(...[...w.keys,...w.sticks].map((p,i)=>Math.hypot(p[0]-a[i][0],p[1]-a[i][1])))};
 assert(over(105)<4,'jazz: as mãos saltam quando a contagem recomeça');
 const quiet=snap(43),later=snap(70);assert(!w.ovation,'jazz: palmas sem clique');
 w.gesture(W*.8,900,40);const clapping=snap(43);
 assert(diff(quiet,clapping)>400,'jazz: o clique não mudou a plateia');
 assert.equal(diff(later,snap(70)),0,'jazz: a plateia não voltou ao normal depois das palmas');
 w.gestures.length=0;
 // The saxophonist walks to the piano and back, and is out of the way of the drums during both fills.
 const at=t=>{snap(t);return w.strolls};
 assert(at(8)<.01&&at(9)<.01&&at(20)<.01&&at(21)<.01&&at(2.7)>.99&&at(14.7)>.99,'jazz: o saxofonista não está onde devia nas viradas');
 // The plane crosses the sky from left to right and is gone, trail included, when the film starts over.
 const plane=t=>{snap(t);return w.plane&&w.plane.x};
 assert(plane(10)<plane(30)&&plane(30)<plane(60)&&plane(0)===null&&plane(119)===null,'jazz: o avião não cruza o céu da esquerda para a direita');
 // The foot on the hi-hat is up just before beat two and down on it.
 const foot=t=>{snap(t);return w.hatFoot};
 assert(foot(3.29)>.5&&foot(3.5)<.01,'jazz: o pé do chimbal não fecha no tempo dois');
 // Whoever drinks has the rim of the glass on the lips.
 let sips=0;for(let t=0;t<30;t+=.5){snap(t);for(const [rim,lips,u] of w.sips){sips++;assert(Math.hypot(rim[0]-lips[0],rim[1]-lips[1])<.03*u,'jazz: a taça não chega à boca')}}
 assert(sips>0,'jazz: ninguém bebe vinho');
 // The window posts stand in front of the plane.
 snap(20);const at260=x=>Math.floor(260/w.ch)*w.cols+Math.floor(x/w.cw);
 assert(w.L.posts.every(x=>!w.plane.clear(at260(x))),'jazz: o avião passa na frente das colunas da janela')
};
