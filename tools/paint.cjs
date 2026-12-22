// Paints the three scenery planes of a theme for each screen width.
// node tools/paint.cjs <theme> [widths]      node tools/paint.cjs abissal 2562
const fs=require('fs'),{createCanvas}=require('@napi-rs/canvas'),sharp=require('sharp');
const {at,read,info,widths,type,base,evaluate}=require('./lib/load.cjs');
const [,,id,...only]=process.argv;info(id);
const {paintScene,H}=evaluate(['const TYPE='+JSON.stringify(type(id))+';',read('core/math.js'),read('themes',base(id),'layout.js'),read('themes',base(id),'scene.js')].join('\n'),'paintScene,H');
const {mapX:mx,mapY:my}=type(id);
(async()=>{
 fs.mkdirSync(at('themes',id,'maps'),{recursive:true});
 for(const W of only.length?only.map(Number):widths(id)){
  const layers=paintScene(W,createCanvas);
  if(layers.length!==3)throw Error('paintScene deve devolver três planos');
  for(let i=0;i<3;i++){
   const data=layers[i].getContext('2d').getImageData(0,0,W,H).data;
   const small=await sharp(Buffer.from(data.buffer),{raw:{width:W,height:H,channels:4}}).resize(W/mx,H/my,{fit:'fill',kernel:'lanczos3'}).raw().toBuffer();
   await sharp(small,{raw:{width:W/mx,height:H/my,channels:4}}).png({compressionLevel:9}).toFile(at('themes',id,'maps',W+'-'+i+'.png'))
  }
  console.log(id,'mapas prontos',W)
 }
})().catch(e=>{console.error(e);process.exitCode=1});
