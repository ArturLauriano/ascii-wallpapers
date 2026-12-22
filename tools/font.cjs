// Only needed to change the typeface. Requires DejaVu Sans Mono Bold installed.
// A tiny antialiased monospace atlas, identical on all computers.
const {createCanvas}=require('@napi-rs/canvas'),fs=require('fs');
let w=6,h=8,a=createCanvas(128*w,h),c=a.getContext('2d');
c.font='bold 16px "DejaVu Sans Mono"';
for(let i=33;i<127;i++){
 let ch=String.fromCharCode(i),g=createCanvas(36,48),p=g.getContext('2d');
 p.font='bold 40px "DejaVu Sans Mono"';p.textBaseline='alphabetic';p.textAlign='center';
 p.scale(1.18,1.29);p.fillStyle='#fff';p.fillText(ch,15.25,29.8,25);
 c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';c.drawImage(g,w*i,0,w,h);
}
let data=c.getImageData(0,0,a.width,h).data,mask=Buffer.alloc(w*h*128);
for(let k=0;k<128;k++)for(let j=0;j<h;j++)for(let i=0;i<w;i++){
 let alpha=data[4*(j*a.width+k*w+i)+3];
 mask[k*48+j*6+i]=Math.min(255,Math.round(255*Math.pow(alpha/255,.86)*1.32))
}
fs.writeFileSync(require('path').join(__dirname,'../core/font.bin'),mask);
console.log('core/font.bin pronto');
