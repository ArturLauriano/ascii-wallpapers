// node tools/font.cjs [width height]
// node tools/font.cjs social         larger, slightly bolder letters for tools/social.py
// Only needed to change the typeface. Requires DejaVu Sans Mono Bold installed.
// A tiny antialiased monospace atlas, identical on all computers.
const {createCanvas}=require('@napi-rs/canvas'),fs=require('fs');
if(process.argv[2]==='social'){
 const w=48,h=60,a=createCanvas(16*w,8*h),c=a.getContext('2d');
 c.fillStyle='#000';c.fillRect(0,0,a.width,a.height);c.fillStyle=c.strokeStyle='#fff';c.lineWidth=1.6;c.lineJoin='round';
 c.font='bold 56px "DejaVu Sans Mono"';c.textAlign='center';
 for(let i=33;i<127;i++){
  c.save();c.translate((i%16+.5)*w,((i>>4)+.5)*h);c.beginPath();c.rect(-w/2,-h/2,w,h);c.clip();
  c.scale(1.22,1.06);c.fillText(String.fromCharCode(i),0,18.5);c.strokeText(String.fromCharCode(i),0,18.5);c.restore()
 }
 fs.writeFileSync(require('path').join(__dirname,'social-font.png'),a.toBuffer('image/png'));process.exit()
}
const [w,h]=process.argv.length>3?process.argv.slice(2).map(Number):[6,8];let a=createCanvas(128*w,h),c=a.getContext('2d');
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
 mask[(k*h+j)*w+i]=Math.min(255,Math.round(255*Math.pow(alpha/255,.86)*1.32))
}
fs.writeFileSync(require('path').join(__dirname,'../core',w===6?'font.bin':'font-'+w+'x'+h+'.bin'),mask);
console.log('fonte pronta',w,h);
