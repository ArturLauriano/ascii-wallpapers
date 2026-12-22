// Anchors shared by the painted scenery and by the animation, for each canvas width.
function layout(W){
 const wide=sat((W-1920)/1920), archS=.79+wide*.49, shipS=.85+.295*wide;
 return {wide,archS,shipS,archX:W*(.16+.01*wide),archY:662-38*wide,
 shipX:W-1000*shipS-108*wide,shipY:171-wide*9,bankX:W*(.456+.022*wide),
 squidX:W-(wide>.35?890:525),squidY:934}
}
