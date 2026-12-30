// Shared by scene.js (painting) and motion.js (animation). The maps are a sheet of sprites, and motion.js
// builds the moving park from them.
// The park is one real place seen by one camera that rolls to the right. Lengths are in metres. A thing
// that is drawn at s pixels per metre stands on the ground at y = SKY + EYE * s and goes by at SPEED * s
// pixels per second, so near things pass faster than far ones without any other rule.
const SKY=520,EYE=1.171,MAIN=350;
// The skater does the same line every LINE seconds. In JOURNEY seconds the camera covers TOUR metres.
const SPEED=2.2,LINE=7.5,TOUR=SPEED*120,GAP=SPEED*LINE;
const floorAt=s=>SKY+EYE*s;
// The box. from and to: metres from the place where he pops the 360 flip. near and far: its front and back edges.
const PAD={from:.88,to:6.02,h:.30,near:378,far:318};
// Every layer repeats after len metres, a whole number of times in the tour.
const LAYERS=[
 {name:'clouds',s:15,len:264},{name:'city',s:24,len:264},{name:'trees',s:60,len:88},{name:'fence',s:85,len:88},
 {name:'park',s:102,len:88},{name:'shade',s:170,len:88},{name:'close',s:600,len:44}
];
// SHEET: plane, x, y, width and height on the sheet, then the anchor of the sprite.
const SHEET={
 cloudA:[0,0,0,1200,400,600,380],cloudB:[0,1200,0,720,240,360,220],wisp:[0,1200,240,720,160,360,80],
 cityA:[0,0,400,1920,232,0,226],cityB:[0,0,632,1920,232,0,226],
 bushA:[0,0,864,480,216,240,200],bushB:[0,480,864,480,216,240,200],ledge:[0,960,864,840,216,60,196],
 treeA:[1,0,0,480,360,240,352],treeB:[1,480,0,420,360,210,352],palmA:[1,900,0,300,520,150,512],palmB:[1,1200,0,264,520,132,512],
 flood:[1,1464,0,156,520,78,512],fence:[1,1620,0,300,280,0,272],bin:[1,1620,280,150,180,75,168],
 bankA:[1,0,520,1920,200,0,188],bankB:[1,0,720,960,200,0,188],stairs:[1,960,720,480,200,0,188],wall:[1,1440,720,480,200,0,188],
 tree:[2,0,0,1200,900,420,880],quarterR:[2,1200,0,360,300,0,288],quarterL:[2,1560,0,360,300,360,288],bench:[2,1200,300,600,300,300,288]
};
// What stands where, in metres along each layer.
const PARK=[['bankA',0],['stairs',18.8],['wall',23.5],['wall',28.2],['quarterL',38],['quarterR',45],['wall',50],['bankB',55],['bankA',64.4],['stairs',83.2]];
// Long curved walls that a skater can carve: from, to.
const BANKS=[[.3,18.4],[55.3,82.8]];
const RAMP={from:38,to:45,r:2.15};
const layout=W=>{
 const pick=(a,b,c)=>W<2200?a:W<3000?b:c;
 return {W,vx:W/2,skater:pick(640,820,1220),
  // Friends: lane in pixels per metre, place on the screen, look and rhythm.
  crew:pick([[150,.74,0,0],[126,.52,1,5.2],[156,.12,2,3.1]],[[150,.70,0,0],[126,.50,1,5.2],[156,.11,2,3.1],[142,.90,3,6.4]],[[150,.60,0,0],[126,.47,1,5.2],[156,.10,2,3.1],[142,.75,3,6.4],[154,.91,4,1.7]])
 }
};
