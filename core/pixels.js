// Each six by eight tile contains one character. Soft emission is limited to
// neighbouring strokes, so dark water remains black even on an OLED panel.
function paintPixels(cells,cols,rows,font,bgr,alpha=255){
 let out=bgr||new Uint32Array(cols*6*rows*8),stride=cols*6;
 for(let j=0;j<rows;j++){
  for(let i=0,k=j*cols*4;i<cols;i++,k+=4){
   const u=4*cols,pos=(j*8*cols+i)*6,idx=cells[k+3],glyph=idx*48;
   if(idx===32||idx===0){
    for(let y=0,p=pos;y<8;y++,p+=stride){
     out[p]=out[p+1]=out[p+2]=out[p+3]=out[p+4]=out[p+5]=alpha<<24
    }
    continue
   }
   let r=cells[k],g=cells[k+1],b=cells[k+2],bloom=max(r,g,b)*.117;
   for(let y=0,p=pos,z=glyph;y<8;y++,p+=stride){
    for(let x=0;x<6;x++,z++){
     let a=font[z]+bloom;
     out[p+x]=(alpha<<24)|(min(255,b*a>>8)<<16)|(min(255,g*a>>8)<<8)|min(255,r*a>>8)
    }
   }
  }
 }
 return out
}
