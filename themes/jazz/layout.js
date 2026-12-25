// Shared by scene.js (the room) and motion.js (band, audience, sea).
// The floor is seen from the front: the lower on the screen, the closer to us and the bigger.
const HORIZON=404,SILL=592,FLOOR_Y=640;
const roomUnit=y=>352+(y-760)*.40;
function layout(W){
 const pick=(a,b,c)=>W<2200?a:W<3000?b:c,wide=sat((W-1920)/1920),cx=pick(934,1290,1930),k=pick(1,1.05,1.08);
 const on=(dx,y,u)=>({x:cx+dx*k,y,u:u*k});
 // Audience. side 1 sits on the left and looks right. Each: x, floor line, side, who, and whether they stand up.
 const seats=[],tables=[];
 const seat=(x,y,side,who,up)=>seats.push({x,y,side,who,up}),table=(x,y,wine)=>tables.push({x,y,wine:!!wine});
 const L=x=>x,R=x=>W-x;
 if(W<2200){
  seat(L(116),912,1,0,1);table(L(226),926);seat(L(58),1128,1,1,1);table(L(206),1120,1);seat(L(366),1150,1,2,0);
  seat(R(106),906,-1,3,1);table(R(218),922,1);seat(R(56),1124,-1,4,0);table(R(202),1118,1);seat(R(362),1150,-1,5,0);seat(R(264),856,-1,6,0);
 }else if(W<3000){
  seat(L(96),890,1,0,1);table(L(214),900,1);seat(L(338),880,1,6,0);seat(L(150),1122,1,1,1);table(L(306),1112,1);seat(L(470),1130,1,2,0);seat(L(690),1150,1,7,0);
  seat(R(90),884,-1,3,0);table(R(206),896);seat(R(330),876,-1,8,1);seat(R(120),1120,-1,4,1);table(R(274),1112,1);seat(R(438),1128,-1,5,0);seat(R(660),1150,-1,9,0);
 }else{
  seat(L(130),872,1,6,0);table(L(246),884);seat(L(372),866,1,0,1);seat(L(620),850,1,10,0);table(L(730),864,1);seat(L(850),846,1,3,1);
  seat(L(230),1118,1,1,1);table(L(388),1108,1);seat(L(556),1126,1,2,0);seat(L(850),1130,1,8,1);table(L(1010),1118);seat(L(1190),1150,1,7,0);
  seat(R(120),868,-1,5,1);table(R(236),882,1);seat(R(362),864,-1,11,0);seat(R(610),850,-1,9,0);table(R(722),862);seat(R(842),846,-1,7,1);
  seat(R(210),1118,-1,4,0);table(R(366),1108,1);seat(R(532),1124,-1,3,1);seat(R(830),1130,-1,10,0);table(R(990),1118,1);seat(R(1170),1150,-1,0,0);
 }
 const left=pick(212,330,470),top=x=>234-pick(96,104,120)*pow(sat((x-cx)/(W-cx)),1.5)-10*sat((cx-x)/cx);
 const posts=pick([530,1030,1420],[700,1140,1590,2060],[900,1420,2010,2560,3140]);
 const rocks=pick([[1770,520,60],[1868,500,74],[1690,548,30]],[[2350,520,70],[2470,498,92],[2250,550,34]],[[3420,516,92],[3590,492,124],[3280,552,42],[3740,520,90]]);
 return {wide,cx,k,left,top,posts,rocks,seats,tables,sun:cx+pick(712,780,900),stage:{x:cx,y:738,rx:716*k,ry:88,rim:36},
  piano:on(-628,752,424),drums:on(-74,712,404),sax:on(188,792,452),saxEnd:cx-334*k,mic:on(290,800,452),bass:on(410,728,420),guitar:on(590,762,430)}
}
