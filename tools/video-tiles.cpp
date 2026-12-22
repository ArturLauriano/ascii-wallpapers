// Stream glyphs to the video encoder in planar Rec.709, with a two-cell glow.
// The same small atlas and cellular lighting are used in the wallpaper shader.
#include <cstdint>
#include <cstdio>
#include <cmath>
#include <vector>
#include <algorithm>
#include <cstdlib>
using std::vector;
using std::min;
using std::max;
using byte=uint8_t;
struct Cell {byte r,g,b,ch;};
struct Color {int r,g,b;};
static inline int clamp(int v){return min(255,max(0,v));}
int main(int argc,char**argv){
 if(argc!=3)return 2;
 int w=std::atoi(argv[1]),h=1080,C=w/6,R=h/8;
 byte font[128*48];
 FILE* face=fopen(argv[2],"rb");if(!face||fread(font,1,sizeof font,face)!=sizeof font)return 3;
 fclose(face);
 vector<Cell> cells(C*R);
 vector<Color> row(C*R),glow(C*R);
 int N=w*h;vector<byte> bytes(N*3/2);auto Y=bytes.data(),U=Y+N,V=U+N/4;
 while(fread(cells.data(),4,C*R,stdin)==C*R){
  for(int y=0,k=0;y<R;y++)for(int x=0;x<C;x++,k++){
   int p=x?k-1:k,q=x<C-1?k+1:k;
   auto &a=cells[p],&b=cells[k],&c=cells[q];
   int l=a.ch!=32,r=c.ch!=32,m=2*(b.ch!=32);
   row[k]={l*a.r+m*b.r+r*c.r,l*a.g+m*b.g+r*c.g,l*a.b+m*b.b+r*c.b};
  }
  for(int y=0,k=0;y<R;y++)for(int x=0;x<C;x++,k++){
   auto &a=row[y?k-C:k],&b=row[k],&c=row[y<R-1?k+C:k];
   glow[k]={(a.r+2*b.r+c.r)>>4,(a.g+2*b.g+c.g)>>4,(a.b+2*b.b+c.b)>>4};
  }
  for(int y=0,k=0;y<R;y++)for(int x=0;x<C;x++,k++){
   const auto &v=cells[k];auto glow1=glow[k];
   const int peak=max({glow1.r,glow1.g,glow1.b});
   const int F=peak*26/255;
   int er=glow1.r*F>>8,eg=glow1.g*F>>8,eb=glow1.b*F>>8;
   const byte* g=font+48*v.ch;
   for(int j=0;j<8;j+=2){
    int l=(y*8+j)*w+x*6,m=((y*8+j)/2)*(w/2)+x*3;
    for(int i=0;i<6;i+=2){
     int sr=0,sg=0,sb=0;
     for(int u=0;u<4;u++){
      int a=g[j*6+i+(u&1)+6*(u>>1)];
      int r=min(255,er+((v.r*a+127)>>8)),b=min(255,eb+((v.b*a+127)>>8)),gp=min(255,eg+((v.g*a+127)>>8));
      Y[l+i+(u&1)+(u>>1)*w]=16+((47*r+157*gp+16*b+128)>>8);
      sr+=r;sg+=gp;sb+=b;
     }
     U[m+i/2]=clamp(128+((-26*sr-86*sg+112*sb+512)>>10));
     V[m+i/2]=clamp(128+((112*sr-102*sg-10*sb+512)>>10));
    }
   }
  }
  if(fwrite(bytes.data(),1,bytes.size(),stdout)!=bytes.size())return 4;
 }
 return ferror(stdin)?1:0;
}

