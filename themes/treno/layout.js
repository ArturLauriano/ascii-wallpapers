// Shared by scene.js (painting) and motion.js (animation). Nothing here is painted in its final
// place: the three maps are a sheet of sprites, and motion.js builds the moving world from them.
// SHEET: plane, x, y, width and height on the sheet, then the anchor and the scale of the sprite.
const SHEET={
 hills:[0,0,0,1920,150,0,0,1],woodA:[0,0,150,1920,140,0,0,1],woodB:[0,0,290,1920,140,0,0,1],
 cloudA:[0,0,430,960,120,480,60,1],cloudB:[0,960,430,960,120,480,60,1],
 pineA:[0,0,552,168,328,84,320,1],pineB:[0,168,552,168,328,84,320,1],pineC:[0,336,552,132,328,66,320,1],
 moon:[0,468,552,192,192,96,96,1],lamp:[0,660,552,96,276,48,268,1],fir:[0,756,552,204,300,102,290,1],
 manA:[0,960,552,240,264,120,254,1],manB:[0,1200,552,240,264,120,254,1],manC:[0,1440,552,240,264,120,254,1],
 fence:[0,1680,552,240,96,120,88,1],bush:[0,1680,648,180,96,90,86,1],candy:[0,1680,744,96,84,48,76,1],
 giftA:[0,0,888,144,144,36,36,2],giftB:[0,144,888,144,144,36,36,2],giftC:[0,288,888,144,144,36,36,2],chute:[0,432,888,240,180,60,86,2],
 faceE:[1,0,492,300,276,90,72,2],faceA:[1,300,492,216,216,54,54,2],faceB:[1,516,492,216,216,54,54,2],faceC:[1,732,492,216,216,54,54,2],faceF:[1,948,492,216,216,54,54,2],
 santaHead:[1,1164,492,390,420,105,105,2],santaBody:[1,1554,492,360,372,88,152,2],
 sleigh:[2,0,0,1086,420,271.5,196,2],pile:[2,1092,0,540,456,135,222,2],
 deer:[2,0,432,540,360,135,100,2],deerHead:[2,540,460,540,440,170,170,2]
};
// Houses: half width and height of the wall, roof height, side roof to the right, chimney (centre,
// top, half width), windows [x, y, half width, half height, round], door [x, colour]. Origin at the
// middle of the threshold, y up.
const HOUSES=[
 {n:0,half:118,wall:150,roof:122,side:62,chim:[-62,348,34],win:[[-68,66,27,30],[66,66,27,30],[0,186,24,26]],door:[0,[150,26,30]],garland:1},
 {n:1,half:150,wall:138,roof:0,slab:112,side:0,chim:[46,350,42],win:[[-98,66,25,30],[98,66,25,30],[-72,184,20,22],[72,184,20,22]],door:[0,[26,104,58]],dormer:[-72,72],garland:1},
 {n:2,half:104,wall:132,roof:128,side:74,chim:[-56,336,31],win:[[-60,62,24,28],[2,172,23,23,1]],door:[34,[34,88,150]],garland:1},
 {n:3,half:132,wall:148,roof:128,side:44,chim:[56,350,42],win:[[-82,66,28,32],[82,66,28,32],[0,190,34,28]],door:[0,[160,28,32]],garland:1},
 {n:4,half:144,wall:128,roof:0,slab:120,side:0,chim:[-84,336,32],win:[[-30,62,26,30],[86,62,30,30],[20,178,22,22]],door:[-92,[150,80,30]],dormer:[20],garland:1}
];
HOUSES.forEach((h,i)=>SHEET['house'+i]=[1,i*384,0,384,480,174,466,1]);
// The world, in pixels. LOOP: how far the houses travel in one film. A layer whose speed is r covers
// r*LOOP, which must be a multiple of its own length. Every length is a multiple of 120, so that
// letters of 5, 6 and 8 pixels all fit.
const LOOP=12960,NEARER=1.25,STREET=928,SNOW=984;
const LAYERS=[
 {name:'clouds',len:3840,wind:1},{name:'hills',len:1920,go:1920},{name:'wood',len:3840,go:3840},{name:'pines',len:6480,go:6480},{name:'street',len:LOOP,go:LOOP},{name:'near',len:LOOP*NEARER,go:LOOP*NEARER}
];
// The sleigh stops twice per film; halfway through each stop the ground has travelled this far.
const HALF=60,SPEED=144,STOP=3384;
function layout(W){
 const pick=(a,b,c)=>W<2200?a:W<3000?b:c;
 const sleigh={x:pick(318,420,700),y:468},deer=pick(3,4,6),first=478,gap=pick(362,376,380);
 // Where the chimney waits for Santa, and where the children play during a stop.
 return {sleigh,deer,first,gap,chimney:sleigh.x+pick(316,322,330),play:pick(1330,1760,2560),moon:[pick(1374,1870,2543),104]}
}
