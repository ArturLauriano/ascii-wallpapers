// node tools/render.cjs <theme> <width> still 0 10 20   PNG frames in study/<theme>/
// node tools/render.cjs <theme> <width> bench           milliseconds per frame
// node tools/render.cjs <theme> <width> film 24         raw character cells on stdout, for video.py
const fs=require('fs'),path=require('path'),{PNG}=require('pngjs');
const {at,info,api,maps,font,widths}=require('./lib/load.cjs');
const [,,id,w='1920',mode='still',...rest]=process.argv;info(id);
const W=+w===2560||+w===2562?widths(id)[1]:+w,{Wallpaper,paintPixels,JOURNEY}=api(id),wall=new Wallpaper(W,maps(id,W)),ink=font(id);
async function main(){
 if(mode==='film'){
  const fps=Number(rest[0]||24),frames=JOURNEY*fps;
  for(let i=0;i<frames;i++){
   if(!process.stdout.write(Buffer.from(wall.frame(i/fps))))await new Promise(done=>process.stdout.once('drain',done));
   if(i%240===0)console.error(id,W,i,'/',frames)
  }
  return
 }
 const out=new Uint32Array(wall.cols*wall.rows*wall.cw*wall.ch),data=Buffer.from(out.buffer);
 if(mode==='bench'){
  let sum=0;for(let i=0;i<48;i++){const s=performance.now();wall.frame(i/24);sum+=performance.now()-s}
  console.log(W,'px:',(sum/48).toFixed(1),'ms por quadro (limite a 24 fps: 41,7)');return
 }
 const dir=at('study',id);fs.mkdirSync(dir,{recursive:true});
 for(const t of rest.length?rest.map(Number):[0]){
  paintPixels(wall.frame(t),wall.cols,wall.rows,ink,out);
  const f=path.join(dir,W+'-'+t+'.png');fs.writeFileSync(f,PNG.sync.write({width:wall.cols*wall.cw,height:wall.rows*wall.ch,data}));
  console.log(path.relative(at(),f))
 }
}
main().catch(e=>{console.error(e);process.exitCode=1});
