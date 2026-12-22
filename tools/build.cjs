// Paint and pack. Add --thumb to refresh the thumbnail and README preview from the rendered scene.
const {execFileSync}=require('child_process'),fs=require('fs'),{at,info,widths}=require('./lib/load.cjs');
const args=process.argv.slice(2),id=args.find(x=>!x.startsWith('-')),t=info(id);
const run=(f,...a)=>execFileSync(process.execPath,[at('tools',f),...a],{stdio:'inherit',cwd:at()});
(async()=>{
 if(!args.includes('--no-paint'))run('paint.cjs',id);
 if(args.includes('--thumb')||!fs.existsSync(at('themes',id,'thumb.jpg'))){
  const s=String(t.thumbAt??0);run('render.cjs',id,'2560','still',s);
  const sharp=require('sharp'),src=at('study',id,widths(id)[1]+'-'+s+'.png');
  await sharp(src).resize(480,270,{fit:'cover'}).jpeg({quality:88}).toFile(at('themes',id,'thumb.jpg'));
  await sharp(src).resize(1600).jpeg({quality:88}).toFile(at('themes',id,'preview.jpg'))
 }
 run('pack.cjs',id)
})().catch(e=>{console.error(e);process.exitCode=1});
