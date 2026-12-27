// Shared by scene.js (street) and motion.js (people, dog, rain).
// One-point perspective in metres: X to the right, Y up, z away from us. The eye is EYE metres above
// the ground and FOCAL is the lens in pixels. Every wall, sign, person and drop goes through see().
const EYE=1.06,FOCAL=1660,SKYLINE=530;
function layout(W){
 const pick=(a,b,c)=>W<2200?a:W<3000?b:c;
 // left and right: distance from the middle of the view to the walls. Wider screens get a wider street.
 const L={W,vx:pick(1035,1340,1960),hy:SKYLINE,left:EYE/pick(.40,.35,.30),right:EYE/pick(.26,.245,.22)};
 L.see=(X,Y,z)=>{const s=FOCAL/z;return [L.vx+X*s,L.hy+(EYE-Y)*s,s]};
 L.edgeL=FOCAL*L.left/L.vx;L.edgeR=FOCAL*L.right/(W-L.vx);
 // The ramen shop: opening above the counter, and its door. z0 is the end closer to us.
 L.shop={z0:5.5,z1:8.8,sill:.86,top:2.62,end:11.3};
 L.doors={ramen:{side:-1,z0:9.35,z1:10.7,y:2.12},cafe:{side:1,z0:14.3,z1:15.9,y:2.12}};
 // Openings between the houses, from near to far. People come and go behind their corners.
 L.alleys={left:[[11.3,13.1],[21,24],[45,49]],right:[[9,12.4],[21,24],[45,49]]};
 // Vending machine; edge: its left side as a slope, because it hides who is behind it.
 L.vendor={X:L.right-.62,z:8.15,w:.43,h:1.84};L.vendor.edge=(L.vendor.X-L.vendor.w*1.18)/L.vendor.z;
 // She waits there with her dog.
 L.lady={X:.38*pick(1,1.2,1.4),z:5.0};L.dog={X:1.30*pick(1,1.06,1.12),z:4.55,k:1.06};
 // Boards that face us: middle X, bottom Y, depth, width and height.
 L.signs=[
  {id:'karaoke',X:L.right-.06,Y:2.02,z:9.2,w:.62,h:1.76,text:['ka','ra','o','ke'],ink:[255,104,196],back:[34,4,22]},
  {id:'cafe',X:L.right-.50,Y:2.26,z:13.5,w:.86,h:2.30,text:['kitsu','cha','cup'],ink:[70,236,240],back:[2,22,32]},
  {id:'sake',X:-L.left+.42,Y:2.62,z:14,w:.66,h:.70,text:['sake'],ink:[52,26,14],back:[255,214,132]}
 ];
 L.poles=[{X:-L.left+.86,z:15.5,r:.15,y:9},{X:-L.left+.7,z:25,r:.14,y:9},{X:-L.left+.7,z:38,r:.14,y:9}];
 L.lamp={X:-L.left+1.75,Y:4.3,z:15.5};
 // Things on the ground that the water mirrors: middle, distance, half width and height.
 L.stands=[{X:L.vendor.X-.03,z:L.vendor.z,w:.50,h:1.86},{X:-L.left+pick(.05,.22,.22),z:pick(4.42,4.28,4.28),w:.42,h:1.10},{X:L.right-.42,z:13.2,w:.24,h:.95}];
 // Plants in pots, painted by scene.js; motion.js lets the rain run down their leaves.
 L.plants=[[-L.left+.36,13.7,.66,7],[-L.left+.4,18.6,.7,9],[L.right-.42,13.2,.62,12],...(W>2200?[[L.right-.5,6.6,.6,19]]:[]),...(W>3000?[[L.right-.45,4.9,.6,23]]:[]),...(W>2200?[[-L.left+.30,W<3000?3.72:3.42,.60,61,1]]:[]),[-L.left+pick(.05,.22,.22),pick(4.42,4.28,4.28),.66,53,1]].map(([X,z,size,seed,flowers])=>({X,z,size,seed,flowers:!!flowers}));
 // The ground: a pavement along each wall, a kerb, a gutter and the asphalt between kerbA and kerbB.
 L.kerbA=-L.left+1.0;L.kerbB=L.right-1.22;
 // Puddles in the hollows of the road, and nowhere else: middle X, distance, half width and half length.
 const at=u=>mix(L.kerbA,L.kerbB,u);
 L.puddles=[[L.dog.X-.16,4.02,.80,.56],[at(.13),5.75,.44,.62],[at(.10),3.55,.34,.17],[at(.60),7.7,.72,.95],[at(.30),10.8,.62,1.3],[at(.88),6.3,.34,.62],[at(.48),16,.85,2.3],[at(.24),23,.75,3],[at(.68),31,1.1,4.5]];
 L.lantern={X:-L.left+.16,Y:1.62,z:5.02,r:.235,h:.86};
 return L
}
// Characters as strokes in a unit box, y down, so no font is needed. Long vowel mark: vertical writing.
const STROKES={
 ra:[[[.24,.12],[.76,.12]],[[.14,.38],[.86,.38],[.78,.64],[.58,.84],[.34,.95]]],
 dash:[[[.5,.06],[.5,.94]]],
 me:[[[.74,.08],[.56,.50],[.16,.92]],[[.28,.32],[.80,.80]]],
 n:[[[.16,.18],[.40,.36]],[[.88,.22],[.70,.62],[.18,.90]]],
 ka:[[[.10,.32],[.88,.32],[.82,.78],[.72,.92],[.56,.84]],[[.48,.06],[.44,.50],[.12,.94]]],
 o:[[[.08,.32],[.92,.32]],[[.62,.06],[.62,.94],[.46,.86]],[[.60,.36],[.12,.82]]],
 ke:[[[.36,.06],[.12,.52]],[[.28,.32],[.94,.32]],[[.66,.32],[.60,.70],[.34,.96]]],
 sake:[[[.06,.10],[.20,.22]],[[.02,.40],[.16,.50]],[[.04,.94],[.20,.64]],[[.30,.10],[.98,.10]],[[.36,.32],[.93,.32],[.93,.95],[.36,.95],[.36,.32]],[[.55,.10],[.55,.32],[.48,.55]],[[.74,.10],[.74,.54]],[[.36,.73],[.93,.73]]],
 cha:[[[.06,.16],[.94,.16]],[[.33,.03],[.33,.28]],[[.67,.03],[.67,.28]],[[.50,.26],[.06,.56]],[[.50,.26],[.94,.56]],[[.26,.60],[.74,.60]],[[.50,.46],[.50,.98]],[[.32,.72],[.16,.92]],[[.68,.72],[.84,.92]]],
 kitsu:[[[.04,.26],[.25,.26],[.25,.72],[.04,.72],[.04,.26]],[[.34,.12],[.62,.12]],[[.35,.28],[.61,.28]],[[.33,.44],[.63,.44]],[[.48,.02],[.48,.48]],[[.68,.10],[.96,.10],[.93,.46],[.84,.48]],[[.80,.10],[.68,.48]],[[.32,.66],[.98,.66]],[[.65,.52],[.60,.74],[.34,.98]],[[.66,.70],[.97,.98]]],
 cup:[[[.14,.48],[.74,.48],[.68,.82],[.56,.92],[.32,.92],[.20,.82],[.14,.48]],[[.74,.54],[.92,.56],[.88,.74],[.70,.76]],[[.32,.38],[.28,.28],[.36,.18],[.32,.06]],[[.54,.38],[.50,.28],[.58,.18],[.54,.06]]]
};
