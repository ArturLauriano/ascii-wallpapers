// Shared by scene.js (painting) and motion.js (animation). The maps are a sheet of sprites, and motion.js
// builds the moving park from them.
// The park is one real place seen by one camera that rolls to the right. Lengths are in metres. A thing
// that is drawn at s pixels per metre stands on the ground at y = SKY + EYE * s and goes by at SPEED * s
// pixels per second, so near things pass faster than far ones without any other rule.
const SKY=520,EYE=1.171,MAIN=350;
// The skater does the same line every LINE seconds. In JOURNEY seconds the camera covers TOUR metres.
const SPEED=2,LINE=40/3,TOUR=SPEED*120,GAP=SPEED*LINE;
const floorAt=s=>SKY+EYE*s;
// The box. from and to: metres from the place where he pops the 360 flip. near and far: its front and back edges.
const PAD={from:.80,to:5.50,h:.30,near:378,far:318};
// The flat rail on the ground, measured from the same place.
const BAR={from:14.26,to:19.11,h:.38};
// Every layer repeats after len metres, a whole number of times in the tour.
const LAYERS=[
 {name:'clouds',s:15,len:240},{name:'city',s:24,len:240},{name:'trees',s:60,len:80},{name:'fence',s:85,len:80},
 {name:'park',s:102,len:80},{name:'court',s:130,len:80},{name:'shade',s:170,len:80},{name:'close',s:600,len:40}
];
// SHEET: plane, x, y, width and height on the sheet, then the anchor of the sprite.
const SHEET={
 cloudA:[0,0,0,1200,400,600,380],cloudB:[0,1200,0,720,240,360,220],wisp:[0,1200,240,720,160,360,80],
 cityA:[0,0,400,1920,232,0,226],cityB:[0,0,632,1920,232,0,226],
 bushA:[0,0,864,480,216,240,200],bushB:[0,480,864,480,216,240,200],ledge:[0,960,864,840,216,60,196],
 treeA:[1,0,0,480,360,240,352],treeB:[1,480,0,420,360,210,352],palmA:[1,900,0,300,520,150,512],palmB:[1,1200,0,264,520,132,512],
 flood:[1,1464,0,156,520,78,512],fence:[1,1620,0,300,280,0,272],bin:[1,1620,280,150,180,75,168],
 bank:[1,0,520,1920,200,0,188],funbox:[1,0,720,1200,240,30,228],wallA:[1,1200,720,680,120,0,110],wallB:[1,1200,840,680,120,0,110],stand:[2,1200,600,720,140,10,126],deck:[1,660,960,530,60,8,40],block:[1,0,960,640,110,20,96],
 tree:[2,0,0,1200,900,420,880],quarterR:[2,1200,0,360,300,0,288],quarterL:[2,1560,0,360,300,360,288]
};
// THE PARK, in metres along it. One low wall closes it at the back from end to end. In front of the wall, from left
// to right: a long curved bank, a platform with a slope on one side and stairs on the other, a half-pipe, wide
// steps to sit on and an open court with a ledge. Everything the friends ride is measured here.
const WALL=80/12,BANK={from:1,to:19.8,h:1.5};
const FUNBOX={from:25,top:27.7,edge:33.2,to:35,h:1.02,steps:5};
const RAMP={from:46.2,to:51.2,r:2.15};
const BLOCK={from:68,to:72.4,h:.42};
const STEPS={from:56.2,w:6.8,h:1.14};
const TREES=[22,62];
const layout=W=>({W,vx:W/2,skater:W<2200?640:W<3000?820:1220});
