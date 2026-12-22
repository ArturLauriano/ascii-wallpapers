// Shared by every tool: finds a theme, joins its sources with the core and opens its maps.
const fs=require('fs'),path=require('path');
const root=path.resolve(__dirname,'../..'),at=(...p)=>path.join(root,...p),read=(...p)=>fs.readFileSync(at(...p),'utf8');
const WIDTHS=[1920,2562,3840];
// Letter size, background fill and map scale. theme.json may ask for smaller letters.
const DEFAULT={w:6,h:8,fill:0,mapX:3,mapY:4};
const type=id=>({...DEFAULT,...(info(id).type||{})});
// 2560 is not divisible by six, so six-pixel letters use 2562.
const widths=id=>type(id).w===6?WIDTHS:[1920,2560,3840];
const themes=()=>fs.readdirSync(at('themes')).filter(n=>fs.existsSync(at('themes',n,'theme.json')));
function info(id){
 if(!id||!themes().includes(id)){console.error('Informe um tema: '+themes().join(', '));process.exit(2)}
 const own=JSON.parse(read('themes',id,'theme.json'));
 return own.extends?{...info(own.extends),...own}:own
}
// A version of another theme ("extends") only has its own theme.json, maps and pictures.
const base=id=>info(id).extends||id;
// Plain scripts in one scope, in this order. scene.js is left out because it only paints maps.
const order=id=>['core/math.js','core/mesh.js','core/deform.js','core/route.js',...['layout','models','motion'].map(n=>'themes/'+base(id)+'/'+n+'.js'),'core/engine.js','core/pixels.js'];
const source=id=>'const TYPE='+JSON.stringify(type(id))+';\n'+order(id).map(f=>read(f)).join('\n');
const evaluate=(code,names)=>Function(code+'\nreturn {'+names+'}')();
function maps(id,W){
 const {PNG}=require('pngjs');
 return [0,1,2].map(i=>{
  const f=at('themes',id,'maps',W+'-'+i+'.png');
  if(!fs.existsSync(f)){console.error('Faltam os mapas de '+W+' px. Rode: npm run paint -- '+id);process.exit(2)}
  return PNG.sync.read(fs.readFileSync(f)).data
 })
}
const font=id=>{const t=type(id);return fs.readFileSync(at(t.w===6?'core/font.bin':'core/font-'+t.w+'x'+t.h+'.bin'))};
function api(id){return evaluate(source(id),'Wallpaper,paintPixels,JOURNEY,Route')}
function createWallpaper(id,W){return new (api(id).Wallpaper)(W,maps(id,W))}
const dist=id=>{const d=at('dist',id);fs.mkdirSync(d,{recursive:true});return d};
module.exports={root,at,read,widths,type,base,themes,info,source,evaluate,maps,font,api,createWallpaper,dist};
