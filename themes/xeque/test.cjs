// Clicks: knight, dragon and pieces react; the board and the rim do not.
module.exports=({w,W,snap,assert})=>{
 const still=snap(1.5),diff=(x,y,at,t)=>{w.gestures=[];w.duel=undefined;w.gesture(x,y,at);const f=snap(t);w.gestures=[];w.duel=undefined;let n=0;for(let i=3;i<f.length;i+=4)if(f[i]!==base[i])n++;return n};
 const L=w.L,base=snap(3.4);
 assert(diff(L.knight.x,L.knight.foot-L.knight.size,2,3.4)>300,'o cavaleiro não ergueu a espada');
 assert(diff(L.dragon.x-L.dragon.size*.9,60,2,3.4)>300,'o dragão não soltou fogo');
 for(const p of L.pieces){w.gestures=[];w.gesture(p.x,p.foot-p.size,2.6);w.frame(3.4);const g=w.gestures[0];assert(g.hit!==null,'peça sem reação: '+p.kind)}
 w.gestures=[];assert(diff(W/2,1040,2,3.4)===0,'a borda não deve reagir');
 // Alone, the fire comes every fifteen seconds. A click brings it at once and restarts the count.
 const fires=(t0,t1)=>{const on=[];let was=false;for(let t=t0;t<t1;t+=.25){w.frame(t);const is=w.flames.some(f=>f.clock<f.t1);if(is&&!was)on.push(t);was=is}return on};
 w.gestures=[];w.duel=undefined;
 assert.deepEqual(fires(0,40).map(Math.round),[6,21,36]);
 w.gesture(L.dragon.x-L.dragon.size*.9,60,10);assert.deepEqual(fires(10,45).map(Math.round),[11,27,42]);
 w.gestures=[];w.duel=undefined;let last=null;
 for(let t=6;t<9;t+=1/24){if(Math.abs(t-7)<.02)w.gesture(L.knight.x,L.knight.foot-L.knight.size,t);w.frame(t);if(last!==null)assert(Math.abs(w.blade.raise-last)<.12,'a espada deu um salto');last=w.blade.raise}
 w.gestures=[];w.duel=undefined;
 // The dragon must keep its head on the screen, even while it roars.
 for(let t=0;t<120;t+=.5){w.frame(t);assert(w.mouth.x>W*.30&&w.mouth.x<W*.8&&w.mouth.y>70&&w.mouth.y<520,'boca fora da tela em '+t+': '+[w.mouth.x|0,w.mouth.y|0])}
 assert(still.length>0)
};
