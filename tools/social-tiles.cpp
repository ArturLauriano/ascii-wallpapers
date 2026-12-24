// Draws the letters of tools/social.cjs at any zoom, as rgb24 frames. Every output pixel is the
// exact average of the piece of letter it covers, so a slow zoom does not shimmer.
#include <algorithm>
#include <cmath>
#include <cstdint>
#include <cstdio>
#include <vector>
using std::max;using std::min;using std::vector;
struct Span{int cell;float a,b;};           // part of a letter, 0 to 1
struct Axis{Span s[2];int n,i;float f,in;}; // letters under a pixel; i, f: blend of the glow; in: 0 far outside
static bool get(void*p,size_t n){return fread(p,1,n,stdin)==n;}
int main(){
 int32_t head[6];if(!get(head,sizeof head))return 2;
 const int W=head[0],H=head[1],C=head[2],R=head[3],gw=head[4],gh=head[5],sw=gw+1;
 vector<uint8_t> ink(gw*gh*128),cells(C*R*4),out(W*H*3);if(!get(ink.data(),ink.size()))return 3;
 // Summed areas of each glyph, and how much ink it has.
 vector<float> sum(sw*(gh+1)*128,0.f),weight(128);
 for(int c=0;c<128;c++){
  float*s=&sum[c*sw*(gh+1)];
  for(int y=0;y<gh;y++)for(int x=0;x<gw;x++)s[(y+1)*sw+x+1]=ink[(c*gh+y)*gw+x]/255.f+s[y*sw+x+1]+s[(y+1)*sw+x]-s[y*sw+x];
  weight[c]=s[gh*sw+gw]/(gw*gh);
 }
 const auto area=[&](const float*s,float u,float v){
  u*=gw;v*=gh;int x=min(gw-1,(int)u),y=min(gh-1,(int)v);float a=u-x,b=v-y;const float*p=s+y*sw+x;
  return (p[0]*(1-a)+p[1]*a)*(1-b)+(p[sw]*(1-a)+p[sw+1]*a)*b;
 };
 uint8_t curve[1025];for(int i=0;i<=1024;i++){
  // Phones show thin letters darker than a monitor does: lift the middle, keep black black.
  float v=i/1024.f*1.9f;v=v<.62f?v:.62f+.38f*(1-std::exp(-(v-.62f)/.38f));curve[i]=(uint8_t)std::lround(255*min(1.f,v));
 }
 vector<float> tone(C*R*3),near(C*R*3),tmp(C*R*3);vector<Axis> X(W),Y(H);float cam[4];
 while(get(cam,sizeof cam)&&get(cells.data(),cells.size())){
  const auto axis=[](vector<Axis>&v,float from,float size,int n){
   const float d=1/size;
   for(int p=0;p<(int)v.size();p++){
    const float a=from+p*d,b=a+d;Axis&o=v[p];o.n=0;
    // Beyond the edges of the scene there are no letters, only the last of their glow.
    for(int i=(int)std::floor(a);i<b&&o.n<2;i++)if(i>=0&&i<n)o.s[o.n++]={i,max(0.f,a-i),min(1.f,b-i)};
    const float c=(a+b)*.5f,m=max(0.f,min(n-1.001f,c-.5f));o.i=(int)m;o.f=m-o.i;
    o.in=max(0.f,min(1.f,1+min(c,n-c)*.6f));
   }
  };
  axis(X,cam[0],cam[2],C);axis(Y,cam[1],cam[3],R);
  for(int k=0;k<C*R;k++){
   const uint8_t*c=&cells[k*4];const float g=.30f+1.3f*weight[c[3]&127];
   for(int e=0;e<3;e++){tone[k*3+e]=c[e]/255.f;near[k*3+e]=c[3]>32?c[e]/255.f*g:0;}
  }
  // Glow: the light of the neighbouring letters, twice blurred.
  for(int pass=0;pass<2;pass++){
   for(int y=0;y<R;y++)for(int x=0;x<C;x++)for(int e=0;e<3;e++){int k=y*C+x;tmp[k*3+e]=(near[(x?k-1:k)*3+e]+2*near[k*3+e]+near[(x<C-1?k+1:k)*3+e])*.25f;}
   for(int y=0;y<R;y++)for(int x=0;x<C;x++)for(int e=0;e<3;e++){int k=y*C+x;near[k*3+e]=(tmp[(y?k-C:k)*3+e]+2*tmp[k*3+e]+tmp[(y<R-1?k+C:k)*3+e])*.25f;}
  }
  const float unit=cam[2]*cam[3]/(gw*gh);
  #pragma omp parallel for schedule(static)
  for(int py=0;py<H;py++){
   uint8_t*o=&out[py*W*3];const Axis&v=Y[py];
   for(int px=0;px<W;px++,o+=3){
    const Axis&u=X[px];float c[3]={0,0,0};
    for(int j=0;j<v.n;j++)for(int i=0;i<u.n;i++){
     const Span&a=u.s[i],&b=v.s[j];const int k=b.cell*C+a.cell,ch=cells[k*4+3]&127;if(ch<=32)continue;
     const float*s=&sum[ch*sw*(gh+1)],q=(area(s,a.b,b.b)-area(s,a.a,b.b)-area(s,a.b,b.a)+area(s,a.a,b.a))*unit;
     for(int e=0;e<3;e++)c[e]+=tone[k*3+e]*q;
    }
    const float*g=&near[(v.i*C+u.i)*3];const int r=C*3;float glow[3];
    for(int e=0;e<3;e++)glow[e]=(g[e]*(1-u.f)+g[e+3]*u.f)*(1-v.f)+(g[r+e]*(1-u.f)+g[r+e+3]*u.f)*v.f,glow[e]*=u.in*v.in;
    const float lit=.10f+.22f*max({glow[0],glow[1],glow[2]});
    for(int e=0;e<3;e++)o[e]=curve[(int)(1024*min(1.f,max(0.f,(c[e]+glow[e]*lit)*(1.28f/1.9f))))];
   }
  }
  if(fwrite(out.data(),1,out.size(),stdout)!=out.size())return 4;
 }
 return 0;
}
