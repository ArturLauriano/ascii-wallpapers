// GPU presentation: one byte for each character and three for its colour.
// This is a single draw call even when the desktop spans two displays.
function screenRenderer(canvas,font){
 const gl=canvas.getContext('webgl',{alpha:false,antialias:false,powerPreference:'low-power',depth:false,stencil:false});
 if(!gl){
  const g=canvas.getContext('2d',{alpha:false});let image;
  return state=>{
   const w=state.cols*TYPE.w,h=state.rows*TYPE.h;
   if(!image||image.width!==w||image.height!==h){
    canvas.width=w;canvas.height=h;image=g.createImageData(w,h)
   }
   paintPixels(state.cells,state.cols,state.rows,font,new Uint32Array(image.data.buffer));
   g.putImageData(image,0,0)
  }
 }
 const program=gl.createProgram();
 const shader=(type,source)=>{
  let sh=gl.createShader(type);gl.shaderSource(sh,source);gl.compileShader(sh);
  if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(sh));
  gl.attachShader(program,sh)
 };
 shader(gl.VERTEX_SHADER,'attribute vec2 pos;varying vec2 uv;void main(){gl_Position=vec4(pos,0.,1.);uv=pos*vec2(.5,-.5)+.5;}');
 shader(gl.FRAGMENT_SHADER,`
 precision highp float;
 varying vec2 uv;
 uniform sampler2D grid,ink;
 uniform vec2 count;
 uniform float fill;
 vec3 energy(vec2 p){
  vec4 v=texture2D(grid,p);return v.a>.127?v.rgb:vec3(0.);
 }
 void main(){
  vec2 k=floor(uv*count),d=1./count,mid=(k+.5)*d;
  vec4 col=texture2D(grid,mid);
  float code=floor(col.a*255.+.5);
  vec2 sub=fract(uv*count);
  float alpha=texture2D(ink,vec2(sub.x,(code+sub.y)/128.)).r;
  vec3 center=code>32.||fill>0.?col.rgb:vec3(0.);
  vec3 bloom=(center*4.+2.*(energy(mid+vec2(d.x,0.))+energy(mid-vec2(d.x,0.))+energy(mid+vec2(0.,d.y))+energy(mid-vec2(0.,d.y)))+
             energy(mid+d)+energy(mid-d)+energy(mid+vec2(-d.x,d.y))+energy(mid+vec2(d.x,-d.y)))/16.;
  float f=max(max(bloom.r,bloom.g),bloom.b);
  gl_FragColor=vec4(center*(fill+(1.-fill)*alpha)+bloom*(f*.102),1.);
 }`);
 gl.linkProgram(program);if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));
 gl.useProgram(program);
 const p=gl.getAttribLocation(program,'pos'),count=gl.getUniformLocation(program,'count');
 gl.uniform1f(gl.getUniformLocation(program,'fill'),TYPE.fill);
 gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
 gl.enableVertexAttribArray(p);gl.vertexAttribPointer(p,2,gl.FLOAT,false,0,0);
 function texture(unit,name){
  const tex=gl.createTexture();gl.activeTexture(gl.TEXTURE0+unit);gl.bindTexture(gl.TEXTURE_2D,tex);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.NEAREST);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.NEAREST);
  gl.uniform1i(gl.getUniformLocation(program,name),unit)
 }
 gl.pixelStorei(gl.UNPACK_ALIGNMENT,1);
 texture(1,'ink');gl.texImage2D(gl.TEXTURE_2D,0,gl.LUMINANCE,TYPE.w,TYPE.h*128,0,gl.LUMINANCE,gl.UNSIGNED_BYTE,font);
 texture(0,'grid');let cols=0,rows=0;
 return state=>{
  if(cols!==state.cols||rows!==state.rows){
   cols=state.cols;rows=state.rows;canvas.width=cols*TYPE.w;canvas.height=rows*TYPE.h;
   gl.viewport(0,0,canvas.width,canvas.height);gl.uniform2f(count,cols,rows);
   gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,cols,rows,0,gl.RGBA,gl.UNSIGNED_BYTE,state.cells)
  }else gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,cols,rows,gl.RGBA,gl.UNSIGNED_BYTE,state.cells);
  gl.drawArrays(gl.TRIANGLES,0,3)
 }
}
async function startWallpaper(assets,encodedFont){
 const canvas=document.querySelector('canvas'),$=s=>document.querySelector(s);
 const font=Uint8Array.from(atob(encodedFont),x=>x.charCodeAt(0));
 const paint=screenRenderer(canvas,font);
 let overscan=1,wall=null,time=0,last=0,paused=false,detail=0,fps=24,task=0,timer,next=0;
 const cached={};const params=new URLSearchParams(location.search);
 const fixed=params.has('still')?Math.max(0,Number(params.get('still'))||0):null;
 if(fixed!==null){time=fixed;paused=true;$('#play').textContent='Continuar';$('#play').setAttribute('aria-pressed','true')}
 const small=TYPE.w<6,cellGrid=TYPE.w!==6?[[TYPE.w,TYPE.h],[6,8],TYPE.w>6?[10,15]:[8,10]]:[[6,8],[8,10],[5,6]],middle=TYPE.w===6?2562:2560;
 function readMap(data){
  return new Promise((resolve,reject)=>{
   const image=new Image();
   image.onload=()=>{
    const c=document.createElement('canvas');c.width=image.width;c.height=image.height;
    let g=c.getContext('2d');g.drawImage(image,0,0);resolve(g.getImageData(0,0,c.width,c.height).data)
   };
   image.onerror=reject;image.src='data:image/png;base64,'+data
  })
 }
 // Themes with small letters step down to 15 fps when the computer cannot keep up.
 let cost=0,drawn=0;
 function draw(){
  const start=performance.now();wall.frame(time);paint(wall);
  if(!small||paused||fps!==24)return;
  cost+=performance.now()-start;
  if(++drawn===72){if(cost/drawn>40)changeRate();cost=drawn=0}
 }
 async function resize(){
  // 2562 is the nearest width to 2560 that holds whole six-pixel letters.
  // The surplus pixel on each side falls outside the screen, so text stays sharp.
  const ratio=innerWidth/innerHeight,id=++task,W=ratio>2.9?3840:ratio>2.05?middle:1920;
  overscan=W/(W===middle?2560:W);
  if(!cached[W])cached[W]=Promise.all(assets[W].map(readMap));
  const bg=await cached[W];if(id!==task)return;
  if(!wall||wall.W!==W||wall.cw!==cellGrid[detail][0])wall=new Wallpaper(W,bg,...cellGrid[detail]);
  canvas.style.width=100*overscan+'vw';canvas.style.marginLeft=50*(1-overscan)+'vw';
  draw();last=0;
  canvas.dataset.ready=String(W);
  canvas.setAttribute('aria-busy','false')
 }
 function toggle(){
  paused=!paused;last=0;
  $('#play').textContent=paused?'Continuar':'Pausar';$('#play').setAttribute('aria-pressed',String(paused))
 }
 function changeQuality(){
  detail=(detail+1)%3;
  $('#detail').textContent=(TYPE.w>6?['Padrão','Letras finas','Letras maiores']:['Padrão','Letras grandes',small?'Letras maiores':'Letras finas'])[detail];
  resize()
 }
 function changeRate(){
  fps=fps===24?15:fps===15?30:24;$('#fps').textContent=fps+' fps'
 }
 function full(){
  if(document.fullscreenElement)document.exitFullscreen?.();
  else document.documentElement.requestFullscreen?.().catch(()=>{})
 }
 function hide(){document.querySelector('aside').hidden=true;canvas.focus({preventScroll:true})}
 function panel(){
  const bar=$('aside');
  if(bar.hidden)bar.hidden=false;else hide()
 }

 $('#play').onclick=toggle;$('#detail').onclick=changeQuality;
 $('#fps').onclick=changeRate;$('#full').onclick=full;$('#close').onclick=hide;

 document.addEventListener('keydown',e=>{
  if(e.ctrlKey||e.metaKey||e.altKey||e.repeat)return;
  const f={KeyH:panel,KeyD:changeQuality,Space:toggle,KeyF:full,Escape:hide}[e.code];
  if(f){e.preventDefault();f()}
 });
 function at(e){return [((e.clientX/innerWidth-.5)/overscan+.5)*wall.W,e.clientY/innerHeight*H,time]}
 canvas.addEventListener('pointerdown',e=>{
  if(wall&&INFO.interactive&&e.button===0){wall.gesture(...at(e));draw()}
 });
 window.addEventListener('resize',()=>{clearTimeout(timer);timer=setTimeout(resize,115)});
 document.addEventListener('visibilitychange',()=>{last=0;next=0});
 canvas.addEventListener('webglcontextlost',e=>e.preventDefault());
 canvas.addEventListener('webglcontextrestored',()=>location.reload());
 function advance(ms){
  requestAnimationFrame(advance);
  if(!wall||document.hidden||paused||ms+.25<next)return;
  const delta=last?min(.25,(ms-last)*.001):0;
  time+=delta;last=ms;next=max(next+1000/fps,ms+1);
  if(next<ms+2)next=ms+1000/fps;
  draw()
 }
 await resize();
 if(params.has('controls'))panel();
 requestAnimationFrame(advance)
}
