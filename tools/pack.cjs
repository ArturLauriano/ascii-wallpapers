// Builds the standalone HTML and the Lively package. No network calls, no external files.
// node tools/pack.cjs <theme>
const fs=require('fs'),path=require('path');
const {at,read,info,widths,source,font,dist}=require('./lib/load.cjs'),zip=require('./lib/zip.cjs');
const id=process.argv[2],t=info(id),out=dist(id);
const maps={};
for(const W of widths(id))maps[W]=[0,1,2].map(i=>fs.readFileSync(at('themes',id,'maps',W+'-'+i+'.png')).toString('base64'));
const safe=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'})[c]);
const code='const INFO='+JSON.stringify({id,interactive:!!t.interactive})+';\n'+source(id)+'\n'+read('core/display.js');
const html=read('core/page.html')
 .replaceAll('{{title}}',()=>safe(t.title)).replaceAll('{{description}}',()=>safe(t.description)).replaceAll('{{hint}}',()=>safe(t.hint||''))
 .replace('/* WALL_SOURCES */',()=>code).replace('/* WALL_MAPS */',()=>JSON.stringify(maps)).replace('/* WALL_FONT */',()=>JSON.stringify(font(id).toString('base64')));
fs.writeFileSync(path.join(out,t.name+'.html'),html);
const thumb=at('themes',id,'thumb.jpg'),hasThumb=fs.existsSync(thumb);
const lively={AppVersion:'2.0.0.0',Title:t.title,Thumbnail:hasThumb?'thumb.jpg':null,Preview:null,Desc:t.description,Author:t.author||'',License:null,Contact:null,Type:1,FileName:'index.html',Arguments:'',IsAbsolutePath:false};
fs.writeFileSync(path.join(out,t.name+'-Lively.zip'),zip([['LivelyInfo.json',Buffer.from(JSON.stringify(lively,null,2))],['index.html',Buffer.from(html)],...(hasThumb?[['thumb.jpg',fs.readFileSync(thumb)]]:[])]));
console.log('dist/'+id+'/'+t.name+'.html e -Lively.zip prontos,',Math.round(html.length/1024),'KB');
