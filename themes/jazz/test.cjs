// The band keeps the beat, and a click makes the audience clap until everything is as before.
module.exports=({w,W,snap,assert})=>{
 const diff=(a,b)=>{let n=0;for(let i=3;i<a.length;i+=4)if(a[i]!==b[i])n++;return n};
 // The left stick reaches the snare on beat two: the stick is lower on the beat than half a beat before.
 snap(1.5);const hit=w.sticks.map(p=>p[1]);snap(1.25);assert(w.sticks[1][1]<hit[1]-10,'jazz: a caixa não é tocada no tempo dois');
 const quiet=snap(43),later=snap(70);assert(!w.ovation,'jazz: palmas sem clique');
 w.gesture(W*.8,900,40);const clapping=snap(43);
 assert(diff(quiet,clapping)>400,'jazz: o clique não mudou a plateia');
 assert.equal(diff(later,snap(70)),0,'jazz: a plateia não voltou ao normal depois das palmas');
 w.gestures.length=0
};
