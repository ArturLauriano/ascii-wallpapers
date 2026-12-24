// node tools/social.cjs <theme> <width> <height> <fps> film          frames on stdout, for social.py
// node tools/social.cjs <theme> <width> <height> <fps> at 0 4.5 9    only these instants of the video
//
// The scene is drawn at 1920 px with 8 x 10 letters and seen through a moving camera. Each theme
// may bring themes/<id>/social.json:
//   start     scene time, in seconds, of the first frame
//   duration  length of the video
//   cover     instant of the video used as its cover
//   clicks    [[t, x, y]]           clicks on the scene, t in video time
//   camera    [[t, x, y, zoom]]     centre in scene pixels; zoom 1 shows the full height
//                                   and zoom 0 the whole wallpaper, side to side, over black
// Every video ends on the whole wallpaper.
const fs=require('fs'),{PNG}=require('pngjs');
const {at,info,base,api,maps}=require('./lib/load.cjs');
const [,,id,vw,vh,rate,mode='film',...rest]=process.argv;info(id);
const W=1920,H=1080,CW=8,CH=10,width=+vw,height=+vh,fps=+rate;
const DEFAULT={start:4,duration:17,camera:[[0,960,620,3],[2,960,600,2.7],[6,620,540,1],[11,1300,540,1],[13.5,960,540,0],[17,960,540,0]]};
const file=[id,base(id)].map(n=>at('themes',n,'social.json')).find(f=>fs.existsSync(f));
const plan={...DEFAULT,...(file?JSON.parse(fs.readFileSync(file,'utf8')):{})};
const {Wallpaper}=api(id),scene=new Wallpaper(W,maps(id,W),CW,CH),{cols,rows}=scene;
const WHOLE=Math.min(1,width/height*H/W);
// Monotone cubic through the keys: no overshoot, and it rests where two keys repeat.
function track(keys,n,t){
 const v=k=>n===3?Math.log(keys[k][3]||WHOLE):keys[k][n],last=keys.length-1;
 let i=0;while(i<last-1&&t>keys[i+1][0])i++;
 const slope=k=>(v(k+1)-v(k))/(keys[k+1][0]-keys[k][0]);
 const tangent=k=>{if(k===0||k===last)return 0;const a=slope(k-1),b=slope(k);return a*b<=0?0:2*a*b/(a+b)};
 const h=keys[i+1][0]-keys[i][0],u=Math.max(0,Math.min(1,(t-keys[i][0])/h)),u2=u*u,u3=u2*u;
 const r=(2*u3-3*u2+1)*v(i)+(u3-2*u2+u)*h*tangent(i)+(3*u2-2*u3)*v(i+1)+(u3-u2)*h*tangent(i+1);
 return n===3?Math.exp(r):r
}
// The view stays inside the scene and, once wider or taller than it, centres it. Returns left, top
// and output pixels per scene pixel.
function camera(t){
 const zoom=Math.max(WHOLE,track(plan.camera,3,t)),s=height/H*zoom,w=width/s,h=height/s;
 const place=(centre,view,size)=>view>=size?(size-view)/2:Math.max(0,Math.min(size-view,centre-view/2));
 return Buffer.from(new Float32Array([place(track(plan.camera,1,t),w,W)/CW,place(track(plan.camera,2,t),h,H)/CH,s*CW,s*CH]).buffer)
}
function frame(t){
 for(const c of plan.clicks||[])if(!c.done&&t>=c[0]){c.done=true;scene.gesture(c[1],c[2],plan.start+c[0])}
 return Buffer.from(scene.frame(plan.start+t))
}
async function main(){
 const send=async b=>{if(!process.stdout.write(b))await new Promise(done=>process.stdout.once('drain',done))};
 const ink=PNG.sync.read(fs.readFileSync(at('tools/social-font.png'))),gw=ink.width/16,gh=ink.height/8,atlas=Buffer.alloc(gw*gh*128);
 for(let c=0;c<128;c++)for(let y=0;y<gh;y++)for(let x=0;x<gw;x++)atlas[(c*gh+y)*gw+x]=ink.data[4*(((c>>4)*gh+y)*ink.width+(c&15)*gw+x)];
 await send(Buffer.from(new Int32Array([width,height,cols,rows,gw,gh]).buffer));await send(atlas);
 const times=mode==='at'?rest.map(Number):Array.from({length:Math.round(plan.duration*fps)},(_,i)=>i/fps);
 for(const [i,t] of times.entries()){
  await send(camera(t));await send(frame(t));
  if(mode==='film'&&i%90===0)console.error(id,i,'/',times.length)
 }
}
main().catch(e=>{console.error(e);process.exitCode=1});
