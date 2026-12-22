// Anchors shared by scene.js and motion.js. Derive every position from W, so the
// composition works at 1920, 2562 (ultrawide) and 3840. The height is always H=1080.
function layout(W){
 const wide=sat((W-1920)/1920);
 return {wide,planetX:W*.64,planetY:430,planetR:215+wide*40}
}
