// Each six by eight tile contains one character. Soft emission is limited to
// neighbouring strokes, so dark water remains black even on an OLED panel.
// TYPE.fill lays a darker tone of the same colour behind each letter.
function paintPixels(cells,cols,rows,font,bgr,alpha=255){
 const {w,h,fill}=TYPE,out=bgr||new Uint32Array(cols*w*rows*h),stride=cols*w,back=fill*256;
 for(let j=0;j<rows;j++){
  for(let i=0,k=j*cols*4;i<cols;i++,k+=4){
   const pos=(j*h*cols+i)*w,idx=cells[k+3],glyph=idx*w*h;
   if((idx===32||idx===0)&&!fill){
    for(let y=0,p=pos;y<h;y++,p+=stride)for(let x=0;x<w;x++)out[p+x]=alpha<<24;
    continue
   }
   const r=cells[k],g=cells[k+1],b=cells[k+2],bloom=max(r,g,b)*.117+back;
   for(let y=0,p=pos,z=glyph;y<h;y++,p+=stride){
    for(let x=0;x<w;x++,z++){
     const a=font[z]*(1-fill)+bloom;
     out[p+x]=(alpha<<24)|(min(255,b*a>>8)<<16)|(min(255,g*a>>8)<<8)|min(255,r*a>>8)
    }
   }
  }
 }
 return out
}
