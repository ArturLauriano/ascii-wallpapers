// Runs the real engine in memory: closed loop, visible motion, continuous routes.
// node tools/test.cjs [theme]     without a theme, tests all of them
const fs=require('fs'),assert=require('node:assert/strict');
const {at,themes,info,api,maps,widths,base}=require('./lib/load.cjs');
const changed=(x,y)=>{let n=0;for(let i=3;i<x.length;i+=4)if(x[i]!==y[i])n++;return n};
for(const id of process.argv[2]?[process.argv[2]]:themes()){
 const t=info(id),{Wallpaper,JOURNEY,Route}=api(id);
 // The video for Instagram has to end on the whole wallpaper (zoom 0), for at least two seconds.
 const social=at('themes',id,'social.json');
 if(fs.existsSync(social)){
  const {duration,cover=5,camera:c}=JSON.parse(fs.readFileSync(social,'utf8')),end=c[c.length-1];
  assert(c[0][0]===0&&end[0]===duration&&cover<duration,id+': em social.json, a câmera vai de 0 até duration');
  assert(c.every((k,i)=>k.length===4&&(!i||k[0]>c[i-1][0])),id+': em social.json, os instantes da câmera precisam crescer');
  const rest=c[c.length-2];assert(end[3]===0&&rest[3]===0&&end[0]-rest[0]>=2,id+': em social.json, o vídeo precisa terminar com 2 s ou mais do wallpaper inteiro (zoom 0)')
 }
 for(const W of widths(id)){
  const w=new Wallpaper(W,maps(id,W)),snap=time=>Buffer.from(w.frame(time));
  const first=snap(0),seam=changed(first,snap(JOURNEY)),step=changed(first,snap(1/24));
  assert.equal(seam,0,id+': o quadro final difere do primeiro em '+seam+' letras');
  assert(step>0,id+': nada se move');
  const list=[];(function walk(o,name){if(o instanceof Route)list.push([name,o]);else if(o&&typeof o==='object')for(const k in o)walk(o[k],name?name+'.'+k:k)})(w.routes,'');
  for(const [name,r] of list){
   let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9,prev=r.at(0);
   for(let f=1;f<=JOURNEY*8;f++){
    const p=r.at(f/8);assert(Math.hypot(p.x-prev.x,p.y-prev.y)<30,id+'/'+name+': salto em '+f/8+' s');prev=p;
    x0=Math.min(x0,p.x);x1=Math.max(x1,p.x);y0=Math.min(y0,p.y);y1=Math.max(y1,p.y)
   }
   const need=t.minTravel||[0,0];
   assert((x1-x0)/W>=need[0]&&(y1-y0)/1080>=need[1],id+'/'+name+': percurso curto demais')
  }
  const extra=at('themes',base(id),'test.cjs');if(fs.existsSync(extra))require(extra)({w,W,snap,assert});
  console.log('ok',id,W,'| emenda',seam,'| letras que mudam por quadro',step,'| rotas',list.length)
 }
}
