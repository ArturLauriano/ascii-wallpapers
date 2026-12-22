// Builds the live gallery in dist/site: one page plus the packed HTML and Lively ZIP of every theme.
// node tools/gallery.cjs
const fs=require('fs'),{execFileSync}=require('child_process');
const {at,read,info,themes,type}=require('./lib/load.cjs');
const safe=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'})[c]);
const {order,start}=JSON.parse(read('gallery/themes.json'));
const ids=themes().filter(id=>!id.startsWith('_')),own=id=>JSON.parse(read('themes',id,'theme.json'));
// A theme missing from the list is new, so it goes first.
const rank=id=>order.indexOf(id),main=ids.filter(id=>!own(id).extends).sort((a,b)=>rank(a)-rank(b));
const zip=id=>id+'/'+info(id).name+'-Lively.zip';
fs.rmSync(at('dist/site'),{recursive:true,force:true});
for(const id of ids){
 execFileSync(process.execPath,[at('tools/pack.cjs'),id],{stdio:'inherit',cwd:at()});
 const {name}=info(id);fs.mkdirSync(at('dist/site',id),{recursive:true});
 fs.copyFileSync(at('dist',id,name+'.html'),at('dist/site',id,'index.html'));
 fs.copyFileSync(at('dist',id,name+'-Lively.zip'),at('dist/site',zip(id)));
 fs.copyFileSync(at('themes',id,'preview.jpg'),at('dist/site',id,'preview.jpg'))
}
const card=(id,i)=>{
 const t=info(id),first=start[id]||id;
 const versions=[id,...ids.filter(v=>own(v).extends===id)].sort((a,b)=>type(b).w-type(a).w);
 const pick=versions.length<2?'':'<fieldset class="pick"><legend>Tamanho da letra</legend>'+versions.map(v=>{
  const {w,h}=type(v);return `<button data-id="${v}" data-zip="${zip(v)}" aria-pressed="${v===first}">Letra ${w} × ${h}</button>`}).join('')+'</fieldset>';
 return `<section class="theme" id="${id}" data-now="${first}" aria-labelledby="${id}-t">
<div class="stage"><div class="screen"><img src="${first}/preview.jpg" alt="${safe(t.description)}"${i?' loading="lazy"':''}><div class="tap"></div></div><button class="leave">Sair</button></div>
<div class="about"><div class="words"><h2 id="${id}-t">${safe(t.title)}</h2>${t.hint?`<p class="hint">${safe(t.hint)}</p>`:''}<p>${safe(t.description)}</p>${pick}</div>
<div class="do"><button class="full">Tela cheia</button><button class="play">Rodar</button><a class="get" href="${zip(first)}" download>Baixar para o Lively</a></div></div>
</section>`};
fs.writeFileSync(at('dist/site/index.html'),read('gallery/index.html').replace('{{themes}}',()=>main.map(card).join('\n')));
fs.writeFileSync(at('dist/site/.nojekyll'),'');
console.log('dist/site pronto:',main.join(', '));
