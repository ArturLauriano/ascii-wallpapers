// THE MUSIC. A swing at 120 beats per minute: 12 frames per beat, 240 beats per film loop. The form is
// a 12-bar blues, 48 beats long, and everybody on the stage and at the tables follows the same clock.
const HEAD=1.2,TEMPO=2,CHORUS=48,OPENING=30;
const hash=(a,b=0)=>{const v=sin(a*127.1+b*311.7+4.7)*43758.5453;return v-floor(v)};
const window01=(a,b,c,d,x)=>smooth(a,b,x)*(1-smooth(c,d,x));
// Down on the beat, up between beats.
const pulse=(b,sharp=1.6)=>pow(.5+.5*cos(TAU*b),sharp);

// DRUMS. Places of the kit in units from the middle of the drum set, seen from the audience.
const KIT={hat:[-.410,.515],snare:[.245,.440],tom1:[-.118,.470],tom2:[.070,.470],floor:[.390,.385],crashL:[-.310,.775],crashR:[.425,.760]};
// Right hand: swing on the hi-hat. Left hand: snare on two and four, with a few soft notes in between.
// Bar 6 ends in a short fill, bar 12 is a long one around the kit, and both land on the cymbals.
const SCORE=(()=>{
 const R=[],L=[],K=[],hit=(h,b,at,v=1)=>h.push({b,at,v});
 for(let bar=0;bar<12;bar++){
  const o=bar*4;K.push(o);if(bar%4===2)K.push(o+2.667);K.push(o+2);
  if(bar===11)break;
  for(const b of [0,1,1.667,2,3,3.667]){if(bar===5&&b>=2||(bar===0||bar===6)&&b===0)continue;hit(R,o+b,'hat',b===1||b===3?1:.7)}
  hit(L,o+1,'snare');if(bar!==5){hit(L,o+3,'snare');if(bar%2)hit(L,o+2.333,'snare',.35)}
 }
 // Short fill, two beats long.
 ['snare','snare','tom1','tom1','tom2','floor'].forEach((at,i)=>hit(i%2?L:R,22+i/3,at));
 hit(R,24,'crashR');hit(L,24.02,'snare',.6);
 // Long fill, one bar of triplets: snare, high tom, middle tom, floor tom.
 for(let i=0;i<12;i++)hit(i%2?L:R,44+i/3,['snare','tom1','tom2','floor'][floor(i/3)]);
 hit(R,0,'crashR',1.2);hit(L,0,'crashL',1.2);
 for(const h of [R,L])h.sort((a,b)=>a.b-b.b);
 const all={};for(const at in KIT)all[at]=[...R,...L].filter(h=>h.at===at).sort((a,b)=>a.b-b.b);
 return {R,L,K:K.map(b=>({b,v:1})),all}
})();
// Beats since the last stroke of a list, and its strength.
function since(list,c){let p=list[list.length-1],d=c-p.b+CHORUS;for(const h of list)if(h.b<=c){p=h;d=c-h.b}return [d,p.v]}
// Where the tip of a stick is: it lands exactly on the beat, bounces and travels to the next drum.
function stick(list,c){
 let i=list.length-1;for(let k=0;k<list.length;k++)if(list[k].b<=c)i=k;
 const p=list[i],n=list[(i+1)%list.length],gap=mod(n.b-p.b,CHORUS)||CHORUS,d=mod(c-p.b,CHORUS),A=KIT[p.at],B=KIT[n.at],k=smooth(.12,.80,d/gap);
 const top=(.075+.095*sat(gap))*mix(.55,1,n.v)*(p.at!==n.at?1.25:1);
 // On long rests the stick waits half way up.
 const h=gap<1.2?pow(sin(PI*min(1,d/gap)),.75):d<.5?.55*sin(PI*d):gap-d>.6?.55:mix(.55,1.15,sin(PI*min(1,(.6-(gap-d))/.6)*.5))*(gap-d<.22?pow((gap-d)/.22,.8):1);
 return {x:mix(A[0],B[0],k),y:mix(A[1],B[1],k)+top*h,h:h*top,from:p.at,to:n.at}
}
const DRUMMER={skin:'fair',hair:'auburn',cut:'waves',hat:'cap',felt:[70,96,150]};
function drums(w,c,B){
 const S=w.L.drums,g=frame(S.x,S.y,S.u),u=S.u,r=stick(SCORE.R,c),l=stick(SCORE.L,c);
 const big=window01(43.6,44.2,47.8,48,c),fillx=(r.x+l.x)/2,crash=min(...['crashL','crashR'].map(at=>since(SCORE.all[at],c)[0])),bang=exp(-crash*1.1);
 const work=max(big,window01(21.7,22.1,23.8,24,c)),bob=pulse(B),lean=.10*fillx*mix(.25,1.5,work)+.012*sin(PI*B),dy=-.014*bob+.022*bang;
 // The drummer sits low behind the kit, on a round stool, with one knee on each side of the bass drum.
 INK.z=7000;
 const neck=g(lean*.75,.715+dy),sh=s=>g(s*.112+lean*.7,.672+dy+s*(r.y-l.y)*.04),jeans=[74,100,160],[pd]=since(SCORE.K,c),toe=.020*(1-exp(-pd*6)),shirt=stripes([232,224,214],[44,64,120],S.y,.030*u);
 limb(g(0,.30),g(0,.04),.012*u,.012*u,CHROME);for(const s of [-1,1])limb(g(0,.10),g(s*.10,.01),.008*u,.008*u,CHROME);blob(g(0,.300),.120*u,.032*u,0,[150,44,44]);
 // One foot works the bass drum pedal, hidden behind the drum. The other one closes the hi-hat on two
 // and four and lets it open in between, for three bars out of four; then it rests on the pedal.
 const shut=mod(c-1,2),ajar=mod(c-1,16)<12?smooth(.75,1.35,shut)*(1-smooth(1.75,2,shut)):0,step=.046*ajar,ankle=[-.388,.088+step];
 for(const [hip,knee,foot] of [[.050,[.258,.335+.6*toe],[.060,.070]],[-.050,[-.292,.338+step*.75],ankle]]){limb(g(hip,.335),g(...knee),.052*u,.046*u,jeans);limb(g(...knee),g(...foot),.042*u,.030*u,jeans)}
 fill(soft([[-.085,.31],[-.100+lean*.4,.48],[-.135+lean*.7,.648+dy],[-.060+lean*.75,.716+dy],[.060+lean*.75,.716+dy],[.135+lean*.7,.648+dy],[.100+lean*.4,.48],[.085,.31]].map(p=>g(...p)),4),shirt,.8);
 limb(neck,g(lean,.77+dy),.030*u,.028*u,SKIN.fair.map(v=>v*.8));
 const nod=lean*.9+.05*sin(PI*B);
 headFront(g.sub(lean*1.02,.828+dy-.012*bob,nod,HEAD),{...DRUMMER,shades:sin(PI*B/4+lean*6),look:sat(work)*Math.sign(fillx)+(work<.1?-.8:0),smile:bang>.25||work>.5,brow:bang*.010});
 // The kit.
 INK.z=7060;
 const drum=(at,rx,h,ry,col)=>{
  const [x,y]=KIT[at],[d,v]=since(SCORE.all[at],c),q=exp(-d*5)*v,top=y-.012*q,n=.012;
  fill([g(x-rx,top),g(x-rx*.98,top-h),g(x-rx*.5,top-h-ry*.8),g(x+rx*.5,top-h-ry*.8),g(x+rx*.98,top-h),g(x+rx,top)],col,.85);
  limb(g(x-rx,top-h),g(x+rx,top-h),.006*u,.006*u,CHROME);
  blob(g(x,top),(rx+n)*u,(ry+n)*u,0,CHROME,.5);blob(g(x,top+.004),rx*u,ry*u,0,[224+31*q,206+49*q,180+60*q],.15)
 };
 const legs=(x,y,wide)=>{for(const s of [-1,0,1])limb(g(x,y),g(x+s*wide,.012+.012*!s),.0065*u,.0055*u,CHROME)};
 limb(g(KIT.hat[0],KIT.hat[1]+.05),g(KIT.hat[0],.10),.006*u,.007*u,CHROME);legs(KIT.hat[0],.12,.075);
 limb(g(-.432,.018+step*.5),g(-.352,.018+step*.5),.010*u,.010*u,CHROME);limb(g(ankle[0],ankle[1]-.026),g(-.394,.036+step*1.15),.024*u,.027*u,[236,232,226]);
 limb(g(-.310,.775),g(-.300,.10),.006*u,.007*u,CHROME);legs(-.300,.12,.06);
 limb(g(.425,.760),g(.475,.10),.006*u,.007*u,CHROME);legs(.475,.12,.06);
 for(const s of [-1,0,1])limb(g(.390+s*.10,.32),g(.390+s*.115,.01),.007*u,.007*u,CHROME);
 limb(g(.245,.38),g(.245,.10),.007*u,.007*u,CHROME);legs(.245,.12,.07);
 const RED=[190,52,40,.5];
 drum('floor',.105,.155,.026,RED);drum('snare',.088,.070,.022,[216,210,214,.6]);
 // Bass drum: the head jumps with the pedal.
 const [kd,kv]=since(SCORE.K,c),kick=exp(-kd*5)*kv,R=.162;
 for(const s of [-1,1])limb(g(s*.13,.10),g(s*.205,.006),.008*u,.007*u,CHROME);
 blob(g(-.02,.172),(R+.018)*u,(R+.018)*u,0,RED,.9);blob(g(-.02,.172),(R+.002)*u,(R+.002)*u,0,CHROME,.5);
 blob(g(-.02,.172),(R-.014)*u*(1+.02*kick),(R-.014)*u*(1+.02*kick),0,[164+80*kick,128+70*kick,96+60*kick],.45);blob(g(-.02,.172),.070*u,.070*u,0,[116+60*kick,74+50*kick,52+40*kick],.2);
 drum('tom1',.088,.105,.022,RED);drum('tom2',.088,.105,.022,RED);
 // Cymbals swing after each stroke.
 const cymbal=(at,rx,ry,tilt,over)=>{
  const [d,v]=since(SCORE.all[at],c),q=exp(-d*(at==='hat'?6:.75))*v,a=tilt+q*(at==='hat'?.04:.30)*sin(d*(at==='hat'?20:7.5)),[x,y]=KIT[at];
  if(over)blob(g(x,y-.026),rx*u,ry*u,a,BRASS,.8);
  blob(g(x,y-.008*q+(over?.014*ajar:0)),rx*u,ry*u,a,[255,200+40*q,96+110*q,1],.8);blob(g(x,y+.010),.022*u,.012*u,a,BRASS,.8);
 };
 // Two and four: the pedal closes the hi-hat.
 cymbal('hat',.098,.015,0,true);cymbal('crashL',.135,.020,.16);cymbal('crashR',.150,.022,-.14);
 // Arms and sticks go over everything.
 INK.z=7100;
 for(const [s,t] of [[-1,r],[1,l]]){
  const far=t.x*s<0?1:0,in0=s<0?mix(.165,-.12,smooth(-.36,.10,t.x)):mix(-.15,.13,smooth(.36,-.10,t.x)),hand=[t.x+in0,t.y+.030-t.h*.45+.02*far];
  hand[1]=max(hand[1],.46);const H=g(...hand);arm(sh(s),H,u,s<0?1:-1,[214,206,204],SKIN.fair,1,.165,.150);
  const d=[t.x-hand[0],t.y-hand[1]],m=Math.hypot(...d)||1;limb(g(hand[0]-d[0]/m*.035,hand[1]-d[1]/m*.035),g(t.x,t.y+.006),.0085*u,.0072*u,[255,240,200]);blob(H,.023*u,.022*u,0,SKIN.fair)
 }
 w.hatFoot=ajar;w.sticks=[g(r.x,r.y+.006),g(l.x,l.y+.006)];
 w.bang={k:crash,at:[g(...KIT.crashR),c>20&&c<30?null:g(...KIT.crashL)]}
}

// SAXOPHONE. He strolls across the front of the stage: from the microphone to the
// piano and back, with a short stop at each end. He is never in front of the drums while they play a fill.
const SAXMAN={skin:'deep',hair:'black',cut:'afro',beard:true,eye:0};
const STROLL=[[0,0],[1,0],[10,1],[13,1],[22,0],[25,0],[34,1],[37,1],[46,0],[48,0]];
function strollAt(b){
 const c=mod(b,CHORUS);let i=0;while(i<STROLL.length-2&&c>=STROLL[i+1][0])i++;
 const [t0,a]=STROLL[i],[t1,z]=STROLL[i+1],T=t1-t0,u=c-t0,e=1.2;
 // Even pace, with soft start and stop.
 const k=u<e?u*u/(2*e):u>T-e?T-e-(T-u)*(T-u)/(2*e):u-e/2;return {k:mix(a,z,k/(T-e)),v:a===z?0:Math.sign(a-z)*min(1,u/e,(T-u)/e)}
}
// Everything that depends on the moment and not on the brush, so that the symbols that leave the
// bell know where it was when they were born.
function saxPose(w,B,joy){
 const S=w.L.sax,u=S.u,c=mod(B,CHORUS),span=w.L.sax.x-w.L.saxEnd,here=strollAt(B),go=abs(here.v),still=1-go;
 // Phrases of four bars, a breath at the end of each, and a high note held at the far end of the walk.
 const p=mod(c,16),rest=window01(14.6,15.0,15.5,15.95,p),high=window01(33.6,34.6,37,38.4,c),low=window01(18,19,20.6,21.6,c);
 const way=sin(PI*B/2),sway=(.050+.012*joy)*Math.sign(way)*pow(abs(way),.75)*mix(.35,1,still),dip=.020*pulse(B)*(1+.5*low)+.030*low-.012*high,twist=.10*sin(PI*B/2-.5);
 const x=S.x-span*here.k,g=frame(x,S.y,u),hx=sway,hy=.505-dip,lean=sway*.35-.035*high+.02*low+.030*here.v,sx=hx+lean*1.2-.010*sin(PI*B/2+.6),sy=hy+.305+.012*high;
 const tilt=twist*.6+sway*.8-.20*high+.05*rest+.05*here.v,hd=g.sub(sx+.004,sy+.130,tilt,HEAD),mouth=hd(.008,-.045),a=.30+.16*sin(PI*B/2-.7)+.42*high-.10*low+.06*pulse(B)-.10*rest;
 return {g,hx,hy,sx,sy,hd,high,rest,here,still,span,gx:frame(mouth[0],mouth[1]+rest*.020*u,u*1.08,1,a),way}
}
function saxman(w,c,B,joy){
 const {g,hx,hy,sx,sy,hd,high,here,still,span,gx}=saxPose(w,B,joy),S=w.L.sax,u=S.u,cream=[220,196,162],shirt=[52,44,54],D=[160,130,100],n=floor(B),f=B-n;
 INK.z=7920;w.strolls=here.k;
 // One foot rests on the floor while the other goes ahead, one step per beat. In place it only taps.
 const foot=s=>{
  const rests=mod(n,2)===(s<0?0:1),at=b=>-span*(strollAt(b).k-here.k)/u,wide=s*mix(.050,.088,still);
  if(rests)return [at(n+.5)+wide,.022,0];
  const k=smooth(.08,.92,f);return [mix(at(n-.5),at(n+1.5),k)+wide,.022+mix(.026,.050,1-still)*sin(PI*sat((f-.08)/.84)),1]
 };
 for(const s of [-1,1]){
  const q=foot(s),knee=mix(-here.v,-s,still),turn=mix(here.v*.034,s*.030,still);
  leg(g(hx+s*.046,hy),g(q[0],q[1]+.034),u,knee,cream.map(v=>v*.80),.244,.236,1.06);
  // White shoes under a dark sock, on a shadow that shrinks as the foot lifts: they have to stand out from the rug.
  const toe=Math.max(-1,Math.min(1,turn/.015)),up=sat((q[1]-.022)/.05);w.cast(g(q[0]+toe*.020,0)[0],S.y+3,58*(1-.35*up),13,.95-.45*up);
  limb(g(q[0],q[1]+.030),g(q[0],q[1]+.012),.021*u,.021*u,[26,22,34,.2]);
  limb(g(q[0]-toe*.012,q[1]-.003),g(q[0]+toe*(.030+Math.abs(turn)),q[1]-.012),.0215*u,.0175*u,[255,250,240,.5])
 }
 // Cream suit, open over a dark shirt, with a red handkerchief. The hem swings a little late.
 const late=.018*sin(PI*B/2-1.1)-.030*here.v,P=(x,y)=>{const k=sat((y-.42)/.40);return g(mix(hx,sx,k)+x+(1-k)*late,mix(hy,sy,(y-.505)/.305))};
 fill(soft([[-.090,.42],[-.092,.56],[-.112,.68],[-.140,.785],[-.060,.838],[.060,.838],[.140,.785],[.112,.68],[.092,.56],[.090,.42]].map(q=>P(...q)),4),cream,.85);
 fill([[-.040,.836],[.040,.836],[.034,.62],[.040,.44],[-.022,.44],[-.024,.62]].map(q=>P(...q)),shirt,.4);
 fill([[-.024,.838],[.024,.838],[.0,.745]].map(q=>P(...q)),SKIN.deep,.3);
 for(const s of [-1,1])fill([[s*.040,.842],[s*.070,.812],[s*.030,.640],[s*.020,.720]].map(q=>P(...q)),D,.3);
 fill([[.066,.742],[.100,.750],[.092,.708],[.072,.706]].map(q=>P(...q)),[232,44,52],.3);
 limb(P(-.082,.43),P(-.026,.43),.006*u,.006*u,D);limb(P(.040,.43),P(.084,.43),.006*u,.006*u,D);
 limb(P(0,.83),hd(0,-.05),.032*u,.030*u,SKIN.deep.map(v=>v*.8));
 headFront(hd,{...SAXMAN,shades:sin(PI*B/4+1.6),brow:.006+.010*high,look:mix(here.v*1.1,.5,still),mouth:true});
 // Strap and horn. It rises on the high note.
 limb(P(-.045,.835),gx(.040,-.150),.0045*u,.0045*u,[40,30,36]);limb(P(.045,.835),gx(.040,-.150),.0045*u,.0045*u,[40,30,36]);
 const upper=gx(.052,-.150),lower=gx(.034,-.305),press=i=>.5+.5*Math.sign(hash(floor(B*3),i)-.45),U=gx.u;
 arm(g(sx+.122,sy-.022),upper,u,-1,cream,SKIN.deep,2,.168,.152,1.12);
 // Mouthpiece and cork, neck, dark outline, body.
 tubing(gx,[[.020,.012,.010],[.056,.006,.011],[.064,-.040,.014]],GOLD,4);limb(gx(-.004,-.002),gx(.018,.011),.0095*U,.0100*U,[30,24,30,.8]);limb(gx(.018,.011),gx(.024,.012),.0125*U,.0125*U,[196,140,90]);
 tubing(gx,[[.064,-.045,.028],[.052,-.160,.034],[.036,-.300,.039],[.030,-.385,.042],[.050,-.436,.045],[.092,-.440,.047],[.122,-.390,.050],[.142,-.300,.064]],[20,10,8],3);
 tubing(gx,[[.064,-.045,.015],[.052,-.160,.020],[.036,-.300,.025],[.030,-.385,.029],[.050,-.438,.033],[.094,-.442,.036],[.124,-.390,.040],[.142,-.305,.050]],GOLD,5);
 // A band where the bow joins the body, a brace to the bell, and light running down the tube.
 limb(gx(.004,-.372),gx(.060,-.380),.006*U,.006*U,[255,236,170]);limb(gx(.086,-.405),gx(.158,-.372),.006*U,.006*U,[255,236,170]);limb(gx(.054,-.300),gx(.112,-.315),.006*U,.006*U,[214,130,40]);
 limb(gx(.056,-.070),gx(.026,-.300),.0045*U,.0055*U,[255,246,196]);
 // Open bell: bright rim, dark throat, an engraved flower.
 blob(gx(.150,-.262),.072*U,.036*U,gx.a+.12,[255,214,110,1],.8);blob(gx(.151,-.255),.056*U,.023*U,gx.a+.12,[64,28,12],.4);
 for(const [x,y] of [[.128,-.345],[.142,-.330],[.142,-.358],[.156,-.344]])blob(gx(x,y),.0055*U,.0055*U,0,[150,84,24]);
 // Rods with pearl keys on the front, and two big pads on the side.
 limb(gx(.074,-.085),gx(.058,-.345),.0036*U,.0036*U,[196,200,206,.6]);
 for(let i=0;i<8;i++){const y=-.086-i*.036;blob(gx(.062+.010*(i%2)-(i>3?.008:0)-i*.0018,y),.0110*U,.0110*U,0,press(i)>.5?[255,252,236]:[186,120,48],.4)}
 for(const y of [-.352,-.392])blob(gx(.012+(y<-.36?.012:0),y),.0170*U,.0150*U,0,[255,226,140,.8],.5);
 // Fingers ride up and down on the keys.
 const fing=(q,o,s)=>{for(let i=0;i<3;i++){const k=press(o+i);limb(q(s*.030,.020-i*.020),q(s*(.004-.006*k),.022-i*.022),.0085*u,.0075*u,SKIN.deep.map(v=>v*(1.15+.15*k)))}};
 blob(upper,.026*u,.028*u,0,SKIN.deep);fing((x,y)=>gx(.052+x,-.150+y),0,1);
 arm(g(sx-.122,sy-.022),lower,u,1,cream,SKIN.deep,2,.168,.156,1.12);fing((x,y)=>gx(.036+x,-.305+y),4,-1)
}
function microphone(w){
 const S=w.L.mic,u=S.u,g=frame(S.x,S.y,u);INK.z=8000;
 for(const s of [-1,1])limb(g(0,.06),g(s*.075,.004),.0075*u,.0065*u,CHROME);limb(g(0,.06),g(.012,-.012),.0075*u,.0065*u,CHROME);
 limb(g(0,.03),g(0,.66),.0075*u,.0065*u,CHROME);limb(g(0,.66),g(-.022,.705),.007*u,.007*u,CHROME);
 limb(g(-.018,.70),g(-.040,.745),.013*u,.015*u,[150,140,140,.6]);blob(g(-.046,.760),.024*u,.027*u,-.4,[236,226,214,.8])
}

// DOUBLE BASS. A walking line: one note per beat, the left hand looks for it along the neck.
const WALK=[.96,.90,.84,.93,.99,.88,.80,.91,.84,.78,.89,1.0,.95,.87,.79,.90];
const BASSIST={skin:'deep',hair:'black',cut:'bun',beard:true,eye:0};
const KNIT=[176,44,72],TWEED=[150,128,104];
function bassist(w,c,B){
 const S=w.L.bass,u=S.u,n=floor(B),f=B-n,way=sin(PI*B/2),sway=.022*way,dip=.012*pulse(B),pull=exp(-f*4.5);
 const g=frame(S.x,S.y,u),b=g.sub(.075,.045,.085+.030*way,1.02),px=-.105;
 INK.z=7280;
 const hx=px+sway*.6,hy=.500-dip,sx=px+.012+sway*1.5,sy=.805-dip;
 leg(g(hx-.045,hy),g(-.170,.045),u,1,TWEED);leg(g(hx+.045,hy),g(-.030,.045),u,-1,TWEED);
 for(const x of [-.176,-.024])limb(g(x-.006,.022),g(x+(x<-.1?-.030:.026),.010),.021*u,.016*u,SHOE);
 fill(soft([[hx-.080,hy-.02],[mix(hx,sx,.5)-.090,.65-dip],[sx-.132,sy-.022],[sx-.055,sy+.035],[sx+.055,sy+.035],[sx+.132,sy-.022],[mix(hx,sx,.5)+.090,.65-dip],[hx+.080,hy-.02]].map(p=>g(...p)),4),KNIT,.85);
 const hd=g.sub(sx+.010,sy+.134-.010*pulse(B),.12+.10*way+.05*pulse(B),HEAD);limb(g(sx,sy+.02),hd(0,-.05),.031*u,.028*u,SKIN.deep.map(v=>v*.8));limb(g(sx-.030,sy+.040),g(sx+.030,sy+.040),.020*u,.020*u,KNIT.map(v=>v*1.2));
 headFront(hd,{...BASSIST,look:.7,brow:.004,smile:c>36&&c<42});
 // The left arm goes behind the neck: upper arm, elbow out on the far side, forearm back up, and the
 // palm against the back of the neck. The bass is painted over it, so only the fingers show in front.
 const at=mix(WALK[(n+15)%16],WALK[n%16],smooth(-.35,.10,f)),next=mix(at,WALK[(n+1)%16],smooth(.62,1,f))+.004*sin(B*TAU*3)*(1-pull),SHADE=SKIN.deep.map(v=>v*.62);
 const shoulder=g(sx+.112,sy-.020),el=b(.098,next-.158),palm=b(.040,next-.006);
 limb(shoulder,el,.037*u,.030*u,KNIT);limb(el,mid(el,palm,.25),.030*u,.028*u,KNIT.map(v=>v*1.15));limb(mid(el,palm,.2),palm,.025*u,.016*u,SHADE);
 limb(b(.032,next+.032),b(.032,next-.032),.016*u,.016*u,SHADE);limb(b(0,next+.004),b(-.028,next+.014),.009*u,.008*u,SHADE);
 // The bass: body, waist, neck, scroll and strings.
 const O=[[0,.080],[.110,.092],[.180,.165],[.186,.250],[.140,.335],[.112,.395],[.124,.455],[.142,.525],[.112,.600],[.036,.640]];
 limb(b(0,-.045),b(0,.09),.006*u,.007*u,CHROME);
 fill(soft([...O,...O.slice(1).reverse().map(([x,y])=>[-x,y])].map(p=>b(...p)),4),[112,46,18],.8);
 fill(soft([...O,...O.slice(1).reverse().map(([x,y])=>[-x,y])].map(([x,y])=>b(x*.93,.36+(y-.36)*.95)),4),[232,120,46,.5],.75);
 for(const s of [-1,1]){limb(b(s*.080,.300),b(s*.064,.405),.0065*u,.0055*u,[62,24,12]);blob(b(s*.074,.296),.010*u,.010*u,0,[62,24,12]);blob(b(s*.069,.412),.009*u,.009*u,0,[62,24,12])}
 limb(b(0,.140),b(0,.270),.020*u,.014*u,[44,28,26,.4]);limb(b(-.050,.352),b(.050,.352),.008*u,.008*u,[240,196,130]);
 limb(b(0,.460),b(0,1.000),.027*u,.021*u,[52,34,32,.4]);limb(b(0,.985),b(-.004,1.070),.020*u,.017*u,[190,92,36]);blob(b(.010,1.090),.026*u,.024*u,0,[208,104,42,.5]);
 for(const s of [-1,1])for(let i=0;i<2;i++)limb(b(s*.016,1.015+i*.032),b(s*.044,1.020+i*.032),.006*u,.007*u,BRASS);
 // The plucked string shakes.
 for(const s of [-1,1]){const q=(s<0?pull:0)*.012*sin(f*60);const m=b(s*.009+q,.560);limb(b(s*.012,.350),m,1,1,[255,236,200]);limb(m,b(s*.007,.985),1,1,[230,206,170])}
 // The tips of the fingers come round the neck from its far side and press the strings.
 limb(b(0,next+.050),b(0,next-.050),.021*u,.021*u,[30,18,20,.3]);
 for(let i=0;i<4;i++){const y=next+.036-i*.024,k=i===mod(n,4)?1:0,TIP=SKIN.deep.map(v=>v*(1.25+.30*k));limb(b(.032,y-.003),b(.018,y),.0092*u,.0088*u,TIP);limb(b(.018,y),b(-.006-.008*k,y+.002),.0088*u,.0076*u,TIP)}
 const R=b(-.030+.040*pull-.022*smooth(.55,.95,f),.520-.022*pull);
 arm(g(sx-.115,sy-.018),R,u,1,KNIT,SKIN.deep,1,.172,.156,1,.018);for(let i=0;i<2;i++)limb(R,b(.012+.030*pull-i*.004,.505-.026*pull-i*.018),.0082*u,.0068*u,SKIN.deep.map(v=>v*1.12))
}

// GUITAR. Four strokes to the bar and a new chord every two beats.
const CHORDS=[.275,.340,.245,.310,.365,.290];
const GUITARIST={skin:'olive',hair:'black',cut:'waves',beard:true,hat:'fedora',felt:[150,112,78],band:[60,30,30]};
function guitarist(w,c,B){
 const S=w.L.guitar,u=S.u,g=frame(S.x,S.y,u),f=B-floor(B),way=sin(PI*B/2+.8),bob=pulse(B),dark=[86,80,108],WHITE=[220,212,208],wood=[120,62,34];
 INK.z=7620;
 for(const [x,y] of [[-.125,.0],[.125,.0],[-.075,.045],[.085,.045]])limb(g(x*.82,.300),g(x,y),.012*u,.010*u,wood);limb(g(-.115,.16),g(.115,.16),.007*u,.007*u,wood);fill([g(-.125,.325),g(.125,.325),g(.118,.285),g(-.118,.285)],[150,80,44],.4);
 const lx=.022*way,sx=-.010+lx,sy=.645-.008*bob,tap=.026*(1-bob);
 // One foot keeps time.
 INK.z=7630;
 leg(g(.045,.350),g(.165,.045),u,-1,dark,.235,.250);limb(g(.165,.022),g(.196,.010),.021*u,.015*u,SHOE);
 fill(soft([[-.090,.315],[-.092+lx*.5,.48],[sx-.132,sy-.022],[sx-.055,sy+.034],[sx+.055,sy+.034],[sx+.132,sy-.022],[.092+lx*.5,.48],[.090,.315]].map(p=>g(...p)),4),WHITE,.85);
 fill([g(sx-.028,sy+.036),g(sx+.028,sy+.036),g(sx-.004,sy-.040)],SKIN.olive,.3);
 for(const s of [-1,1])fill([[sx+s*.040,sy+.034],[sx+s*.092,sy+.006],[.094*s+lx*.5,.48],[.090*s,.32],[.012*s,.32],[sx+s*.012,sy-.105]].map(p=>g(...p)),[66,112,86],.5);
 fill([g(sx-.004,sy-.030),g(sx+.016,sy-.056),g(sx,sy-.150),g(sx-.018,sy-.056)],[200,60,50],.3);
 leg(g(-.045,.350),g(-.120,.045),u,1,dark,.235,.250);limb(g(-.120,.024),g(-.158,.010+tap),.021*u,.015*u,SHOE);
 const hd=g.sub(sx-.012,sy+.130-.010*bob,-.12+.07*way-.06*bob,HEAD);limb(g(sx,sy+.02),hd(0,-.05),.031*u,.028*u,SKIN.olive.map(v=>v*.8));headFront(hd,{...GUITARIST,look:-.9,smile:c>8&&c<16,eye:c>30&&c<44?0:1});
 const q=g.sub(-.015+lx*.7,.435,-.52+.035*way,1.16),n=floor(B/2),at=mix(CHORDS[(n+5)%6],CHORDS[n%6],smooth(0,.22,B/2-n)),L=q(at,.012),down=f<.5,str=mix(.050,-.052,smooth(.0,.22,f))*1+smooth(.5,.95,f)*.102;
 // The left hand comes up from below, with the palm behind the neck and the fingers over the strings.
 const wrist=q(at+.006,-.040);arm(g(sx+.115,sy-.020),wrist,u,1,WHITE,SKIN.olive,1,.172,.160,1,.018);limb(wrist,q(at+.004,.004),.017*u,.018*u,SKIN.olive.map(v=>v*.7));limb(q(at-.020,.006),q(at-.030,.036),.010*u,.009*u,SKIN.olive.map(v=>v*.7));
 const O=[[-.150,0],[-.136,.080],[-.075,.112],[-.015,.086],[.040,.080],[.092,.076],[.112,.036],[.104,-.020],[.098,-.066],[.040,-.090],[-.015,-.094],[-.075,-.118],[-.138,-.084]];
 fill(soft(O.map(p=>q(...p)),4),[104,42,16],.7);const o=q(-.030,0);
 fill(soft(O.map(([x,y])=>q((x+.02)*.88-.02,y*.86)),4),(x,y)=>{const k=sat(1-Math.hypot(x-o[0],y-o[1])/(.135*u));return [mix(176,255,k),mix(72,182,k),mix(22,64,k),.5]},.6);
 for(const s of [-1,1])limb(q(-.050,s*.056),q(.010,s*.050),.006*u,.005*u,[58,24,12]);
 limb(q(.070,.004),q(.455,.012),.015*u,.0125*u,[170,96,54]);limb(q(.455,.012),q(.525,.020),.020*u,.022*u,[120,72,50,.5]);for(let i=0;i<3;i++)for(const s of [-1,1])limb(q(.468+i*.022,.016+s*.018),q(.470+i*.022,.016+s*.034),.005*u,.006*u,CHROME);
 limb(q(-.090,.002),q(-.082,.030),.006*u,.006*u,BRASS);limb(q(-.090,.002),q(-.085,-.026),.006*u,.006*u,BRASS);limb(q(-.080,.004),q(.460,.014),1,1,[255,240,210]);
 for(let i=0;i<4;i++){const x=at-.024+i*.018,k=(i+n)%2,TIP=SKIN.olive.map(v=>v*(1.02+.12*k));limb(q(x+.004,-.034),q(x,-.012),.0080*u,.0078*u,TIP);limb(q(x,-.012),q(x-.002,.010+.006*k),.0078*u,.0070*u,TIP)}
 const R=q(.010,str+.006);arm(g(sx-.115,sy-.020),R,u,1,WHITE,SKIN.olive,1,.170,.158);limb(R,q(.030,str-.018),.010*u,.008*u,SKIN.olive.map(v=>v*1.1))
}

// PIANO. The piano itself never moves and is painted once; the pianist's hands run along the keys.
const PIANIST={skin:'brown',hair:'black',cut:'afro',tie:[255,196,80],ring:true,lips:[214,44,60]};
const KEYS=[.225,.560,.428];
function piano(w){
 const S=w.L.piano,u=S.u,g=frame(S.x,S.y,u),B=[62,52,64,.7],E=[150,120,120,.6];INK.z=7300;
 // Lid, held open by a stick, with the gold frame and the strings inside.
 fill([g(.400,.560),g(.780,1.010),g(.905,.930),g(.890,.540)],[74,60,72,.5],.5,.3);limb(g(.400,.560),g(.780,1.010),.008*u,.008*u,E);limb(g(.780,1.010),g(.905,.930),.007*u,.007*u,E);
 fill([g(.420,.555),g(.650,.800),g(.850,.740),g(.870,.545)],(x,y)=>[214,120+40*sin(x*.25+y*.12),40],.3,.3);
 for(let i=0;i<7;i++)limb(g(.470+i*.056,.560),g(.560+i*.044,.700-i*.004),1,1,[255,214,120]);
 limb(g(.760,.545),g(.815,.900),.007*u,.007*u,[210,150,90]);
 INK.z=7330;
 for(const [x,y] of [[.250,.012],[.610,-.010],[.845,.030]]){limb(g(x,.36),g(x,y+.02),.022*u,.014*u,B);blob(g(x,y+.010),.014*u,.012*u,0,BRASS)}
 limb(g(.44,.34),g(.44,.10),.010*u,.010*u,B);limb(g(.40,.09),g(.48,.09),.010*u,.010*u,B);for(const s of [-.02,.02])limb(g(.44+s,.085),g(.44+s,.040),.006*u,.007*u,BRASS);
 // Case, key bed and music stand.
 fill([g(.190,.500),g(.560,.500),g(.600,.560),g(.905,.560),g(.905,.375),g(.560,.345),g(.200,.370)],B,.35,.35);
 limb(g(.600,.560),g(.905,.556),.007*u,.007*u,E);limb(g(.200,.372),g(.560,.347),.005*u,.005*u,E);
 fill([g(.300,.520),g(.520,.520),g(.505,.640),g(.320,.640)],[84,66,74,.4],.3);limb(g(.300,.518),g(.520,.518),.006*u,.006*u,E);fill([g(.335,.535),g(.485,.535),g(.478,.630),g(.345,.630)],[238,222,196],.1);
 for(let i=0;i<4;i++)limb(g(.350,.555+i*.020),g(.470,.555+i*.020),1,1,[130,110,110]);
 fill([g(KEYS[0]-.012,.455),g(KEYS[1]+.012,.455),g(KEYS[1]+.006,.392),g(KEYS[0]-.006,.392)],[34,26,32],.1);
 fill([g(KEYS[0],.446),g(KEYS[1],.446),g(KEYS[1]-.004,.404),g(KEYS[0]+.004,.404)],[255,244,226],.1,.5);
 // Stool.
 INK.z=7380;for(const [x,y] of [[-.115,0],[.095,0],[-.080,.035],[.070,.035]])limb(g(x,.270),g(x,y),.011*u,.010*u,[96,70,66,.5]);fill([g(-.140,.315),g(.125,.315),g(.118,.255),g(-.132,.255)],[92,70,80,.6],.5,.3)
}
function pianist(w,c,B){
 const S=w.L.piano,u=S.u,g=frame(S.x,S.y,u),n=floor(B*1.5),f=B*1.5-n,way=sin(PI*B/4),bob=pulse(B),into=window01(24,27,31,34,c);
 const satin=[36,150,104,.7],SK=SKIN.brown,lean=.10+.045*way+.10*into-.02*bob,sx=-.012+lean*.62,sy=.600-.03*into-.006*bob;
 // Black keys keep their places; the pressed ones light up under the fingers.
 INK.z=7340;for(let i=0;i<14;i++)if(i%7!==2&&i%7!==6)limb(g(KEYS[0]+.020+i*.0235,.444),g(KEYS[0]+.020+i*.0235,.424),.0046*u,.0046*u,[34,24,30]);
 // Right hand plays the tune, left hand answers with chords off the beat.
 // The tune repeats with the film loop (360 notes, 240 chords), so the hands do not jump where the beat starts over.
 const spot=(k,hand)=>hand?.405+.120*(hash(mod(k,360),3)-.35):.275+.045*(hash(floor(mod(k,240)/2),7)-.5),go=(hand,k,f)=>mix(spot(k-1,hand),spot(k,hand),smooth(0,.45,f));
 const kl=floor(B-.667),fl=B-.667-kl,xr=go(1,n,f),xl=go(0,kl,fl),yr=.462+.030*sin(PI*sat((f-.05)/.95)),yl=.462+.050*pow(sin(PI*sat((fl-.12)/.88)),1.3);
 w.keys=[g(xr,yr),g(xl,yl)];
 for(const [x,on] of [[xr,f<.4],[xl,fl<.35]])if(on)for(let i=0;i<3;i++)limb(g(x+i*.018,.438),g(x+i*.018,.410),.0075*u,.0075*u,[255,190,96]);
 const hand=(x,y,hit)=>{blob(g(x-.006,y+.010),.025*u,.018*u,.2,SK);for(let i=0;i<4;i++){const k=hit&&i%2===0?1:.45+.4*hash(i,n);limb(g(x+.002+i*.010,y+.008),g(x+.012+i*.012,y-.020-.006*k),.0072*u,.0066*u,SK.map(v=>v*1.1))}};
 INK.z=7400;
 arm(g(sx+.020,sy-.020),g(xr,yr+.010),u,1,satin,SK.map(v=>v*.86),0,.180,.172);hand(xr,yr,f<.4);
 // Long dress down to the floor, one foot on the pedal.
 leg(g(.010,.340),g(.300,.060),u,-1,satin,.250,.250,1.05);limb(g(.300,.035),g(.345,.018+.012*(1-bob)),.018*u,.012*u,SHOE);
 fill(soft([[-.090,.330],[.030,.390],[.190,.392],[.262,.350],[.256,.180],[.225,.030],[.100,.018],[.115,.180],[.090,.300],[-.050,.300]].map(p=>g(...p)),4),satin,.7);
 fill(soft([[-.090,.310],[-.098,.400],[sx-.092,sy-.10],[sx-.060,sy-.030],[sx+.050,sy-.055],[sx+.078,sy-.125],[.078,.420],[.080,.320]].map(p=>g(...p)),4),satin,.8);
 fill(soft([[sx-.074,sy-.070],[sx-.062,sy+.004],[sx-.020,sy+.034],[sx+.030,sy+.024],[sx+.058,sy-.040],[sx+.010,sy-.062]].map(p=>g(...p)),3),SK,.7);
 limb(g(sx-.048,sy+.010),g(sx-.080,sy-.120),.0055*u,.0055*u,satin);
 const hd=g.sub(sx+.030,sy+.138-.006*bob,.06+.07*way+.10*bob+.16*into,HEAD);limb(g(sx-.002,sy+.015),hd(-.012,-.050),.029*u,.026*u,SK.map(v=>v*.85));headSide(hd,{...PIANIST,smile:way>.2});
 INK.z=7450;arm(g(sx-.012,sy-.022),g(xl,yl+.010),u,1,satin,SK,0,.180,.172,1.06);hand(xl,yl,fl<.35)
}

// SYMBOLS. Whoever leads the music lets notes out of the instrument, and the lead goes round the band.
// Each symbol is born on the beat, rises with a sway and fades, so the picture tells who is playing on top.
const LEAD=[[0,8,'sax'],[8,15,'piano'],[15,21,'bass'],[21,25,'drums'],[25,32,'guitar'],[32,42,'sax'],[42,44,'piano'],[44,48,'drums']];
const leader=b=>{const c=mod(b,CHORUS);return LEAD.find(l=>c>=l[0]&&c<l[1])[2]};
const INKS={sax:[255,214,84],piano:[132,255,190],bass:[255,128,150],drums:[255,250,236],guitar:[136,222,255]};
const LIFE=5.5;
function symbols(w,B,joy){
 const {L}=w,last=floor(B*2);
 for(let k=last-LIFE*2;k<=last;k++){
  const b=k/2,v=(B-b)/LIFE,id=mod(k,JOURNEY*TEMPO*2),who=leader(b);if(v<0||v>=1)continue;
  // Drums let go of one on every half beat; the others on the beat.
  if(who!=='drums'&&id%2)continue;
  const r=hash(id,22),q=hash(id,23)*2-1;let p,side,z,rise=250;
  if(who==='sax'){const o=saxPose(w,b,joy);p=o.gx(.150,-.262);p[0]=max(p[0]+26*L.k,o.hd(0,0)[0]+62*L.k);side=.95;z=7860;rise=290}
  else{
   const S=L[who],g=frame(S.x,S.y,S.u);
   if(who==='piano'){p=g(.60+.10*q,.70);side=.7;z=7345}
   if(who==='bass'){p=g(.20,.62);side=.8;z=7400}
   if(who==='guitar'){p=g(.17,.56);side=1.1;z=7700}
   if(who==='drums'){p=g(q*.42,.70);side=q*1.2;z=7180;rise=210}
  }
  const kind=who==='drums'?(r<.7?3:0):r<.45?0:r<.75?1:2,fade=smooth(0,.10,v)*(1-.80*smooth(.72,1,v));
  w.notes.push({x:p[0]+side*(26+74*v)*L.k+11*sin(TAU*(v*1.3+r)),y:p[1]-rise*pow(v,.85)*L.k,z,kind,c:INKS[who],f:fade})
 }
}
// Four letters high. Dots darken the wall around the strokes, spaces leave it as it is, and a
// note fades into whatever is behind it.
const NOTES=[
 [' .|\\.',' .|.\\','..|. ','@@|. '],
 [' .|===|.',' .|...|.','..|...|.','@@|.@@|.'],
 [' .|.',' .|.','..|.','@@|.'],
 [' .|.',' .|.','..|.','.X|.']
];

// THE AUDIENCE. Everybody is seen from the side, facing the stage.
const GUESTS=[
 {skin:'olive',hair:'black',cut:'quiff',beard:'moustache',nose:1.25,cloth:[72,92,170],legs:[66,64,86],sleeve:2,nod:1},
 {skin:'brown',hair:'black',cut:'bald',beard:'full',glasses:true,nose:1.1,cloth:[168,174,200],legs:[78,78,104],sleeve:2,nod:1},
 {skin:'pale',hair:'blond',cut:'bob',lips:[224,30,60],ring:true,nose:.7,cloth:[178,40,66],legs:[150,34,58],sleeve:0,nod:.5,sip:true},
 {skin:'deep',hair:'black',cut:'afro',tie:[255,196,70],ring:true,lips:[190,60,80],nose:.95,cloth:[44,142,124],legs:[36,112,98],sleeve:0,nod:1},
 {skin:'fair',hair:'white',cut:'thin',beard:'moustache',glasses:true,frames:[90,70,60],nose:1.4,chin:.006,cloth:[112,108,128],tee:[90,120,176],legs:[80,76,92],sleeve:2,nod:.5},
 {skin:'brown',hair:'black',cut:'curls',lips:[214,60,70],nose:.85,cloth:[214,132,44],legs:[84,64,72],sleeve:0,nod:1,sip:true},
 {skin:'deep',hair:'black',cut:'hat',hat:'fedora',felt:[206,178,130],band:[90,40,30],beard:'goatee',nose:1.15,cloth:[128,100,206],legs:[92,84,96],sleeve:2,nod:1},
 {skin:'olive',hair:'brown',cut:'tail',tie:[255,214,90],lips:[210,70,90],nose:.8,cloth:[140,92,196],legs:[98,66,140],sleeve:0,nod:0,sip:true},
 {skin:'pale',hair:'red',cut:'hat',hat:'beanie',felt:[58,112,120],beard:'full',nose:1.05,cloth:[62,130,92],tee:[210,206,180],legs:[72,68,80],sleeve:2,nod:1},
 {skin:'fair',hair:'black',cut:'long',lips:[200,40,70],nose:.75,cloth:[206,84,96],legs:[70,60,80],sleeve:2,nod:.5},
 {skin:'deep',hair:'grey',cut:'thin',beard:'stubble',nose:1.2,cloth:[92,100,168],legs:[74,72,96],sleeve:2,nod:1},
 {skin:'pale',hair:'red',cut:'bun',ring:true,lips:[206,60,60],nose:.8,cloth:[52,132,150],legs:[44,108,124],sleeve:0,nod:1}
];
const VELVET=[96,80,78],LAMP=[255,214,130];
function chairBack(s){
 const u=roomUnit(s.y),g=frame(s.x,s.y,u,s.side);INK.z=s.y*10;
 for(const [x,y] of [[-.165,.015],[.125,.020]])limb(g(x*.9,.17),g(x,y),.013*u,.010*u,[92,54,36]);
 fill(soft([[-.195,.190],[-.208,.360],[-.185,.460],[-.140,.470],[-.105,.380],[.120,.290],[.170,.230],[.150,.160],[-.140,.140]].map(p=>g(...p)),4),VELVET.map(v=>v*.62),.7)
}
function chairFront(s){
 const u=roomUnit(s.y),g=frame(s.x,s.y,u,s.side);INK.z=s.y*10+5;
 for(const [x,y] of [[-.175,-.010],[.130,-.012]])limb(g(x*.9,.15),g(x,y),.014*u,.010*u,[128,76,48]);
 fill(soft([[-.205,.160],[-.222,.330],[-.212,.448],[-.170,.462],[-.138,.385],[-.060,.330],[.090,.308],[.150,.294],[.166,.230],[.152,.140],[-.020,.122]].map(p=>g(...p)),4),VELVET,.85);
 for(const [a,b] of [[[-.170,.458],[-.138,.385]],[[-.138,.385],[-.060,.332]],[[-.060,.332],[.144,.298]]])limb(g(...a),g(...b),.012*u,.012*u,VELVET.map(v=>v*1.4))
}
const WINE=[214,18,52,.5],GLASS=[196,196,214,.7];
// A wine glass: thin bowl, and the wine filling most of it. While someone drinks, it runs to the near rim.
function wineGlass(q,pour=0){
 const l=(a,b,r)=>limb(q(...a),q(...b),r,r,GLASS);
 l([-.022,0],[.022,0],1.6);l([0,0],[0,.040],1.4);
 fill(soft([[-.031,.098],[-.036,.066],[-.018,.040],[.018,.040],[.036,.066],[.031,.098]].map(p=>q(...p)),3),[72,60,76,.6],.7);
 fill(soft([[-.034,.080+.020*pour],[-.034,.062],[-.017,.042],[.017,.042],[.034,.062-.004*pour],[.034,.080-.016*pour]].map(p=>q(...p)),3),WINE,.5);l([-.031,.099],[.031,.099],1.4)
}
// Green glass, dark wine up to the shoulder, cork, and a label that says what is inside.
function bottle(g,x,y,k=1){
 const u=g.u*k,q=g.sub(x,y,0,k),GREEN=[62,128,78,.8];
 fill(soft([[-.037,0],[-.038,.130],[-.030,.158],[-.013,.180],[-.013,.236],[.013,.236],[.013,.180],[.030,.158],[.038,.130],[.037,0]].map(p=>q(...p)),3),GREEN,.9);
 fill([q(-.032,.006),q(.032,.006),q(.032,.122),q(-.032,.122)],[120,14,38,.7],.9);
 limb(q(0,.222),q(0,.240),.0145*u,.0145*u,[186,30,50]);
 // Whole letters: the label is laid on the grid of the wall, four wide and one more on each side.
 const {cw,ch}=INK.w,c=q(0,.066),X=Math.round(c[0]/cw)*cw,Y=(floor(c[1]/ch)+.5)*ch;
 INK.amb=.95;INK.dif=.2;fill([[X-3*cw,Y-1.5*ch],[X+3*cw,Y-1.5*ch],[X+3*cw,Y+1.5*ch],[X-3*cw,Y+1.5*ch]],[96,82,60],0);
 INK.w.labels.push([X-1.5*cw,Y,INK.z]);warm(0)
}
function tableSet(w,t,n){
 const u=roomUnit(t.y),g=frame(t.x,t.y,u);INK.z=t.y*10-20;
 blob(g(0,.010),.095*u,.022*u,0,BRASS,.6);limb(g(0,.02),g(0,.36),.020*u,.016*u,BRASS);
 blob(g(0,.362),.200*u,.036*u,0,[84,40,24]);blob(g(0,.372),.198*u,.034*u,0,[176,92,52,.3],.35);
 const X=t.wine?-.085:0;
 limb(g(X,.375),g(X,.470),.013*u,.010*u,BRASS);blob(g(X,.378),.034*u,.010*u,0,BRASS,.6);
 INK.amb=1.05;INK.dif=.25;fill(soft([[-.062,.468],[-.052,.510],[0,.532],[.052,.510],[.062,.468]].map(p=>g(p[0]+X,p[1])),4),LAMP,.3);limb(g(X-.058,.466),g(X+.058,.466),.006*u,.006*u,[255,246,206]);warm(0);
 if(t.wine){
  bottle(g,.072,.366);wineGlass(g.sub(-.012,.352));wineGlass(g.sub(.158,.362))
 }else{
  // A cocktail and a short glass.
  limb(g(-.105,.374),g(-.105,.418),1,1,[220,210,200]);fill([g(-.132,.452),g(-.078,.452),g(-.100,.416),g(-.110,.416)],[255,206,110],.2);fill([g(.080,.440),g(.122,.440),g(.118,.380),g(.084,.380)],(x,y)=>y>g(0,.415)[1]?[240,150,50]:[196,190,196],.3)
 }
 w.lampAt.push(g(X,.49))
}
// Light: the band is lit from above, guests also from the side of the stage.
const warm=side=>side?setLight(side*.62,.52,.42,.38,.92,[196,122,74]):setLight(-.30,.72,.60,.44,.80,[96,84,130]);
function guest(w,s,i,B,show){
 const o=GUESTS[s.who],u=roomUnit(s.y),g=frame(s.x,s.y,u,s.side),{clap,up,beat}=show,e=hash(i,5),late=.05+.08*e;
 // Most follow the beat with the head, some every other beat, one or two only sway.
 // Whoever drinks keeps the head still meanwhile.
 const sip=o.sip?window01(.02,.09,.16,.24,mod((B+i*37)/60,1))*(1-clap):0,nod=(o.nod===1?pulse(B-late,1.3):o.nod?pulse((B-late)/2,2.2):0)*(1-sip),drift=o.nod?.3:1,sway=sin(PI*(B-late)/2)*drift;
 const lean=.13*sin(PI*up),hx=mix(-.030,.105,up),hy=mix(.305,.515,up)+.006*sin(TAU*beat)*clap,sx=hx-.018+lean+.012*sway+.010*nod,sy=hy+.285-.006*nod;
 const sk=SKIN[o.skin],back=o.cloth.map(v=>v*.72);
 INK.z=s.y*10+2;
 // Hands: on the lap, around a glass, or clapping in front of the chest.
 const open=.5-.5*cos(TAU*beat),cx=sx+.185,cy=sy+.010+.030*up;
 const restN=[hx+.150,mix(.400,hy-.02,up)],restF=[hx+.190,mix(.385,hy-.02,up)],N=[mix(restN[0],cx-.012-.030*open,clap),mix(restN[1],cy-.050*open,clap)],F=[mix(restF[0],cx+.012+.026*open,clap),mix(restF[1],cy+.012+.050*open,clap)];
 leg(g(hx+.010,hy),g(mix(.255,.150,up),.045),u,-1*s.side,o.legs.map(v=>v*.7),.250,.250);
 limb(g(mix(.255,.150,up),.024),g(mix(.300,.200,up),.012),.020*u,.014*u,SHOE);
 arm(g(sx+.030,sy-.030),g(...F),u,s.side,back,sk.map(v=>v*.85),o.sleeve,.165,.150);
 leg(g(hx,hy),g(mix(.215,.090,up),.040),u,-1*s.side,o.legs,.250,.250,1.08);limb(g(mix(.215,.090,up),.020),g(mix(.262,.140,up),.008),.021*u,.015*u,SHOE);
 fill(soft([[hx-.075,hy-.030],[mix(hx,sx,.5)-.090,mix(hy,sy,.5)],[sx-.086,sy-.070],[sx-.052,sy+.012],[sx+.022,sy+.012],[sx+.074,sy-.070],[mix(hx,sx,.5)+.076,mix(hy,sy,.5)-.02],[hx+.078,hy-.020]].map(p=>g(...p)),4),o.tee?stripes(o.cloth,o.tee,s.y,.034*u):o.cloth,.85);
 if(!o.sleeve)fill(soft([[sx-.070,sy-.060],[sx-.056,sy+.004],[sx-.018,sy+.030],[sx+.024,sy+.020],[sx+.052,sy-.045],[sx-.006,sy-.060]].map(p=>g(...p)),3),sk,.7);
 else fill([g(sx-.012,sy+.030),g(sx+.036,sy+.018),g(sx+.050,sy-.060)],[226,214,204],.3);
 const hd=g.sub(sx+.020+.016*nod,sy+.136-.012*nod,-.05+.24*nod+.06*sway-.10*clap-.22*sip,1.14);
 limb(g(sx-.008,sy+.004),hd(-.012,-.050),.029*u,.027*u,sk.map(v=>v*.85));headSide(hd,{...o,swing:.030*sin(PI*(B-late-.3)/2),smile:clap>.3||o.nod===1&&e>.5});
 INK.z=s.y*10+8;
 // The glass travels from the lap to the lips: at the end its near rim rests on the mouth, tilted, and
 // the hand holds the stem wherever the head goes.
 let H=g(...N),glass=null;
 if(o.sip&&clap<.5){
  const tilt=-.42*smooth(.55,1,sip),rim=frame(0,0,u,s.side,tilt)(-.031,.099),lips=hd(.056,-.043),lap=g(N[0]+.016,N[1]-.006),at=[mix(lap[0],lips[0]-rim[0],sip),mix(lap[1],lips[1]-rim[1],sip)];
  glass=frame(at[0],at[1],u,s.side,tilt);if(sip>.99)w.sips.push([glass(-.031,.099),hd(.050,-.038),u]);if(clap<=0||sip>0)H=glass(-.014,.012)
 }
 arm(g(sx-.014,sy-.034),H,u,s.side,o.cloth.map(v=>v*1.1),sk,o.sleeve,.165,.150,1.06);
 if(glass)wineGlass(glass,smooth(.7,1,sip));
 if(clap>.3){blob(g(...F),.024*u,.028*u,0,sk);blob(H,.026*u,.029*u,0,sk.map(v=>v*1.12));if(clap>.8&&open<.12)w.claps.push([...g(cx+.01,cy+.02),u])}
}
// APPLAUSE. A click starts it: it spreads from the click across the room, some guests rise, and after
// a while they sit down again, one by one. Another click keeps it going.
const OVATION=6.5;
function applause(w,now){
 const last=w.gestures[w.gestures.length-1];
 if(last&&(!w.ovation||last.at>w.ovation.last)){const o=w.ovation,live=o&&last.at<o.last+OVATION+1.5;w.ovation={x:last.x,from:live?o.from:last.at,last:last.at,ox:live?o.ox:last.x};w.mark={x:last.x,y:last.y,at:last.at}}
 const o=w.ovation;if(o&&now>o.last+OVATION+5)w.ovation=null;
 return (s,i)=>{
  if(!w.ovation)return {clap:0,up:0,beat:0};
  const d=abs(s.x-o.ox)/2400+.10+.30*hash(i,2),v=now-o.from,end=now-o.last-OVATION-1.6*hash(i,8);
  const clap=smooth(d,d+.35,v)*(1-smooth(0,.6,end)),up=s.up?smooth(d+.45,d+1.35,v)*(1-smooth(-.9,.4,end)):0;
  return {clap,up,beat:now*(3.6+.8*hash(i,4))+hash(i,6)}
 }
}

function pose(w,time,now){
 // time folds at 40 s, which is no whole number of choruses, so the band counts on the long clock.
 const {L}=w,beat=mod(now*TEMPO+OPENING,JOURNEY*TEMPO),c=mod(beat,CHORUS);
 INK.w=w;w.claps=[];w.marks=[];w.notes=[];w.sips=[];
 if(!w.still){
  // Whatever never moves is painted once.
  w.lampAt=[];w.labels=[];warm(0);piano(w);microphone(w);L.tables.forEach(t=>tableSet(w,t));
  for(const s of L.seats){warm(s.side);chairBack(s);chairFront(s)}
  w.still={rgb:w.rgb.slice(),depth:w.depth.slice()}
 }else{w.rgb.set(w.still.rgb);w.depth.set(w.still.depth)}
 const show=applause(w,now),joy=w.ovation?smooth(0,1,now-w.ovation.from)*(1-smooth(0,2,now-w.ovation.last-OVATION)):0;
 // The one who leads stands a little brighter.
 const play=(name,f)=>{warm(0);if(leader(beat)===name)INK.amb+=.10;f(w,c,beat,joy)};
 play('drums',drums);play('bass',bassist);play('guitar',guitarist);play('piano',pianist);play('sax',saxman);symbols(w,beat,joy);
 L.seats.forEach((s,i)=>{warm(s.side);guest(w,s,i,beat,show(s,i))})
}

// SEA, SKY AND LAMPS. Swell rolls slowly towards the glass, catches the last light and breaks on the rocks.
function seaside(w){
 const {cols:C,rows:R,cw,ch,W,L,planes:[far,room]}=w,SX=W/TYPE.mapX,cells=[],random=rng(55);
 for(let j=0;j<R;j++)for(let i=0;i<C;i++){
  const x=(i+.5)*cw,y=(j+.5)*ch;if(x<L.left||y>SILL+6)continue;
  const m=(min(H/TYPE.mapY-1,floor(y/TYPE.mapY))*SX+min(SX-1,floor(x/TYPE.mapX)))*4;if(room[m+3]>127)continue;
  const r=far[m],g=far[m+1],b=far[m+2],water=y>HORIZON+1&&b>r*1.45,u=(y-HORIZON)/(SILL-HORIZON);let foam=0,ph=0;
  if(y>HORIZON+30)for(const [rx,ry,q] of L.rocks){const e=Math.hypot((x-rx)/(q*1.45),(y-ry-q*.30)/(q*.34));const f=max(0,1-abs(e-1)*2.6);if(f>foam){foam=f;ph=rx*.013}}
  cells.push({k:j*C+i,x,y,r,g,b,water,foam,ph,q:Math.log(max(0,u)+.07),X:(x-L.sun)/(u+.22),glint:exp(-(((x-L.sun)/(70+250*u))**2)),n:random()})
 }
 return cells
}
// A plane far away crosses the sky once per film loop, from left to right and always at the same height. Its trail
// stays where it was left, spreads and fades. Only sky cells take it, so it passes behind everything.
const FLIGHT={from:3,to:71,y:260};
const PLANE=[
 '.|\\.       ',
 '.8\\...... ',
 '.888888888>.',
 ' ...888...  ',
 '  .//7.     '
];
function flight(w){
 const {W,L,cw,ch,raw,shade,cols:C,rows:R}=w,t=mod(w.tick,JOURNEY),T=.36*W,k=(t-FLIGHT.from)/(FLIGHT.to-FLIGHT.from);w.plane=null;
 if(k<0||k>1)return;
 const x=mix(L.left-50,W+T,k),sky=w.sky||(w.sky=w.sea.filter(s=>!s.water&&s.y<HORIZON-20)),open=w.openSky||(w.openSky=sky.reduce((o,s)=>(o[s.k]=1,o),new Uint8Array(C*R))),tail=x-26;
 // The window posts and the roof are no sky, so the plane is hidden while it is behind them.
 w.plane={x,y:FLIGHT.y,trail:[],clear:k=>open[k]&&raw[k*4+3]===6};
 for(const s of sky){
  const d=tail-s.x;if(d<0||d>T)continue;const q=s.k*4;if(raw[q+3]!==6)continue;
  const age=d/T,wide=5+13*age,dy=s.y-FLIGHT.y-7*age*sin(s.x*.017+2)*age;if(abs(dy)>1.8*wide)continue;
  const e=pow(1-age,1.2)*exp(-((dy/wide)**2))*(.82+.18*s.n);
  if(e<.04)continue;
  raw[q]=clamp8(mix(raw[q],255,e));raw[q+1]=clamp8(mix(raw[q+1],216,e));raw[q+2]=clamp8(mix(raw[q+2],196,e));shade[s.k]=max(raw[q],raw[q+1],raw[q+2]);
  if(e>.45&&age<.16)w.plane.trail.push(s.k,61)
 }
}
function ambient(w,a){
 const {raw,shade,cols:C,rows:R,cw,ch}=w,t=mod(w.tick,JOURNEY)*TAU/JOURNEY,S=w.sea||(w.sea=seaside(w)),crest=w.crests||(w.crests=new Float32Array(C*R));
 for(const s of S){
  const q=s.k*4;if(raw[q+3]<5){crest[s.k]=-9;continue}
  let r=s.r*.80,g=s.g*.80,b=s.b*.84,v=-9;if(s.water){r=s.r*1.35;g=s.g*1.45;b=s.b*1.6}
  if(s.water){
   // Long swell coming in, a crossing one, and small ripples.
   const long=sin(17*s.q-24*t+.9*sin(s.X*.0042+3*t)+.5*sin(s.X*.011-2*t)),cross=sin(11*s.q+s.X*.009-17*t),small=sin(39*s.q+s.X*.031-41*t+s.n*1.2);
   v=.58*long*(.70+.30*sin(s.X*.006+5*t))+.26*cross+.24*small;
   const up=max(0,v),k=.62+.38*v;r=r*k+70*up*up;g=g*k+104*up*up;b=b*k+128*up*up;
   const shine=s.glint*max(0,.25+v)*1.25;r+=235*shine;g+=120*shine;b+=64*shine
  }
  if(s.foam){const f=s.foam*(.35+.65*smooth(-.5,.9,sin(24*t+s.ph+s.n*1.4)))*(.6+.4*s.n);if(f>.18){r=mix(r,214,f);g=mix(g,226,f);b=mix(b,244,f);v=1+f}}
  raw[q]=clamp8(r);raw[q+1]=clamp8(g);raw[q+2]=clamp8(b);raw[q+3]=6;shade[s.k]=max(raw[q],raw[q+1],raw[q+2]);crest[s.k]=v
 }
 flight(w);
 // Table lamps warm whatever is near them.
 const lamps=w.lamps||(w.lamps=w.lampAt.map(([x,y])=>{const o=[],i0=floor(x/cw),j0=floor(y/ch);for(let j=-14;j<=14;j++)for(let i=-20;i<=20;i++){const X=i0+i,Y=j0+j,d=Math.hypot(i*cw/118,j*ch/104);if(X>=0&&X<C&&Y>=0&&Y<R&&d<1)o.push(Y*C+X,(1-d)**2)}return o}));
 for(const o of lamps)for(let i=0;i<o.length;i+=2){const k=o[i],q=k*4,e=o[i+1]*.75;raw[q]=clamp8(raw[q]+120*e+raw[q]*e*.4);raw[q+1]=clamp8(raw[q+1]+66*e+raw[q+1]*e*.3);raw[q+2]=clamp8(raw[q+2]+22*e);shade[k]=max(raw[q],raw[q+1],raw[q+2])}
}
function particles(w,put,a){
 const {cells,raw,cols:C,rows:R,cw,ch,crests,sea}=w;
 // Water has its own letters, so the swell is drawn by the type itself.
 for(const s of sea){if(!s.water)continue;const v=crests[s.k];if(v<-8||raw[s.k*4+3]<5)continue;cells[s.k*4+3]=v>1?(s.n>.5?42:111):v>.50?(s.n>.3?126:115):v>.12?(s.n>.5?126:61):v>-.30?(s.n>.5?61:45):s.n>.5?45:58}
 if(w.plane){
  const {x,y,trail,clear}=w.plane,I=Math.round(x/cw)-5,J=Math.round(y/ch-.5)-2,blink=mod(w.tick,1)<.16;
  for(let i=0;i<trail.length;i+=2)cells[trail[i]*4+3]=trail[i+1];
  PLANE.forEach((row,j)=>{for(let i=0;i<row.length;i++){
   const X=I+i,Y=J+j,q=4*(Y*C+X);if(row[i]===' '||X<0||X>=C||!clear(Y*C+X))continue;
   if(row[i]==='.'){for(let c=0;c<3;c++)cells[q+c]*=.35;continue}
   const c=j===2?[255,238,222]:j<2?[236,226,232]:[206,190,206];cells[q]=c[0];cells[q+1]=c[1];cells[q+2]=c[2];cells[q+3]=row.charCodeAt(i)
  }});
  const q=4*((J+3)*C+I+6);if(blink&&I+6>=0&&I+6<C&&clear(q/4)){cells[q]=255;cells[q+1]=60;cells[q+2]=48;cells[q+3]=42}
 }
 for(const [x,y,z] of w.labels)for(let i=0;i<4;i++){const I=floor((x+i*cw)/cw),J=floor(y/ch);if(I<0||I>=C||J<0||J>=R)continue;const k=J*C+I;if(w.depth[4*C*J+2*I]>z+.05)continue;const q=k*4;cells[q]=255;cells[q+1]=236;cells[q+2]=200;cells[q+3]='WINE'.charCodeAt(i)}
 // Eyes are single letters, unless something passes in front of them.
 for(const [x,y,z,code,col] of w.marks){const i=floor(x/cw),j=floor(y/ch);if(i<0||j<0||i>=C||j>=R)continue;const k=j*C+i,d=4*C*j+2*i;if(w.depth[d]>z+.5||raw[k*4+3]>4)continue;const q=k*4;cells[q]=col[0];cells[q+1]=col[1];cells[q+2]=col[2];cells[q+3]=code}
 for(const m of w.notes){
  const I=Math.round(m.x/cw)-2,J=Math.round(m.y/ch)-2;
  NOTES[m.kind].forEach((row,j)=>{for(let i=0;i<row.length;i++){
   const X=I+i,Y=J+j;if(row[i]===' '||X<0||X>=C||Y<0||Y>=R||w.depth[4*C*Y+2*X]>m.z)continue;
   const q=4*(Y*C+X),dot=row[i]==='.';for(let c=0;c<3;c++)cells[q+c]=clamp8(mix(cells[q+c],dot?0:m.c[c],m.f));if(!dot&&m.f>.3)cells[q+3]=row.charCodeAt(i)
  }})
 }
 // A burst of light on the cymbals after a fill.
 const {k,at}=w.bang;if(k<1.1)for(const p of at)if(p)for(let i=0;i<14;i++){const g=i*TAU/14+.2,d=(34+70*k)*(i%2?1:.7),b=1-k/1.1;put(p[0]+cos(g)*d*1.25,p[1]+sin(g)*d*.55-6,i%2?43:42,255*b,220*b,130*b,true)}
 // Little strokes around clapping hands.
 for(const [x,y,u] of w.claps)for(const [X,Y,g] of [[-.050,-.050,92],[0,-.075,124],[.050,-.050,47]])put(x+X*u,y+Y*u,g,255,226,160,true);
 // A small star answers the click at once.
 if(w.mark){const e=w.tick-w.mark.at;if(e<0||e>1)w.mark=null;else{const b=1-e,n=1+floor(e*5);for(const [X,Y,g] of [[0,0,64],[-n,0,45],[n,0,45],[0,-n,124],[0,n,124]])put(w.mark.x+X*cw,w.mark.y+Y*ch,g,255*b,226*b,120*b,true)}}
}
const models=()=>({}),routes=()=>({});
const THEME={
 layout,models,routes,pose,ambient,particles,meshes:{},frontZ:2600,
 light:{shafts:0,caustics:0,horizon:0,sway:0,shimmer:0,glitter:0},
 dust:{density:0}
};
