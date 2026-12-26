import{Aa as e,Ka as t,Pa as n,Uo as r,na as i,no as a,ro as o,ts as s,vo as c,xa as l,ya as u}from"./index-DfDCcu97.js";import{_ as d,v as f,y as p}from"./city-mesh-B96_mMfu.js";import{s as m}from"./core-fade-DiIxkVpN.js";import{r as h}from"./vapour-CQbHeW3d.js";var g=768,_=[`iO`,`iU`,`iS`,`iW`,`iH`,`iK`],v=`
#include <common>
${i}
${h}
attribute vec4 iO, iU, iS, iW, iH, iK; uniform highp sampler2D uRooms; uniform float uTime;
varying vec2 vP; varying vec3 vX; flat varying vec4 vU, vW, vH, vK, vL; flat varying vec2 vSun;
void main(){
  vec3 U=vec3(iU.x,0.,iU.y), N=vec3(iU.z,0.,iU.w); vP=iS.zw+position.xy*iS.xy; vU=iU; vW=iW; vH=iH; vK=iK;
  vec3 w=iO.xyz+U*position.x*iS.x+vec3(0.,position.y*iS.y,0.);
  int r=int(iW.w+.5); vec4 a=texelFetch(uRooms,ivec2(1,r),0), f=texelFetch(uRooms,ivec2(3,r),0); vL=vec4(a.rgb+f.rgb*.35,a.a); vSun=vec2(0.);
#ifdef CLOTH
  w-=N*.085; if(iW.z>.5||iK.w<0.) w.y=-9e3; // (only ordinary windows have curtains)
#else
  w-=N*.012; vec3 m=iO.xyz+U*iS.x*.5+vec3(0.,iS.y*.5,0.); vSun.x=sunAt(m+N*.35);
  // how much of the painted room still lies over the real one: from across the street about half, and all but a little when the one has just taken the place of the other
  float dm=distance(cameraPosition,m), far=.62*smoothstep(9.,25.,dm); vSun.y=iO.w<0.?mix(far,.95,smoothstep(0.,.3,uTime+iO.w)):max(far,mix(.70,.93,smoothstep(9.,17.,dm))*(1.-smoothstep(.3,2.8,uTime-iO.w)));
#endif
  vX=w; gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);
}`,y=`
#include <common>
${i}
varying vec2 vP; varying vec3 vX; flat varying vec4 vU, vW, vH, vK, vL; flat varying vec2 vSun;
uniform sampler2D tCNoise; uniform float uTime, uLampLevel, uNbPhase, uSnow; uniform vec4 uAir; uniform vec3 uSunColor;
float nbh2(ivec2 p){ uvec2 q=uvec2(p)*uvec2(1597334673U,3812015801U); uint n=(q.x^q.y)*1597334673U; n^=n>>15; n*=2246822519U; n^=n>>13; return float(n)*(1./4294967295.); }
float h2(vec2 p){ return nbh2(ivec2(floor(p))); }
`,b=`
void main(){
  vec2 a=vP, sz=vW.xy, s=vP; vec3 H=vH.xyz, K=vK.xyz; float px=max(length(vec2(dFdx(a.x),dFdy(a.x))),length(vec2(dFdx(a.y),dFdy(a.y)))), nr=1.-smoothstep(.03,.10,px), aa=max(px*.7,.006), lit=min(max(vL.r,max(vL.g,vL.b)),1.), lampOn=step(.02,lit);
  float ea=min(a.x,sz.x-a.x), top2=sz.y-a.y; vec3 cc=H.z<.30?vec3(.80,.71,.54):H.z<.46?vec3(.52,.12,.10):H.z<.62?vec3(.17,.33,.22):H.z<.80?vec3(.74,.46,.15):vec3(.22,.31,.48); float poor=smoothstep(.17,.62,vK.w), rich=step(vK.w,.0005); cc=mix(mix(cc,vec3(.36,.31,.23)*(.7+.5*H.x),poor*.85),vec3(.72,.62,.42),rich*.45); float shut=lampOn*step(.52+.26*poor+.2*rich,K.x); // (sacking at the bottom, brocade at the top: the same as in the painted ones)
  float w=sz.x*(.15+.13*H.x); w*=mix(1.,.62+.38*smoothstep(0.,.45,abs(a.y/sz.y-.36)),step(.4,K.y)); w=mix(w,sz.x,shut); w*=step(.22+.36*poor,K.z);
  if(vX.z>476.&&vX.x<-306.&&vX.x>-692.){ // Brickfields keeps itself to itself: the lace is drawn as somebody comes near, and now and then one of them moves by a hand's breadth
    float d=distance(cameraPosition,vX), t=uTime*.22+K.z*31.; cc=mix(cc,vec3(.80,.77,.69),.8); w=mix(max(w,sz.x*.12),max(w,sz.x*.52),smoothstep(8.5,6.,d-K.x*1.5)*step(abs(vX.y-cameraPosition.y),2.6)); w=min(w,sz.x*.52)-sz.x*.15*step(.90,nbh2(ivec2(int(floor(t)),int(K.x*4096.))))*smoothstep(0.,.12,fract(t))*smoothstep(1.,.85,fract(t))*step(sz.x*.4,w)*step(.5,vP.x/sz.x); }
  float bz=max(aa,.012), cv=smoothstep(w+bz,w-bz,ea)*step(.001,w), fold=1.-.24*(.5+.5*sin(a.x*47.+sin(a.y*2.3+H.x*9.)))*(1.-smoothstep(.015,.05,px));
  vec3 cl=cc*fold; float ap=cv;
  float hm=sz.y*(.44+.12*H.x)-a.y, net=step(K.y,.42*(1.-poor))*(1.-shut)*smoothstep(-bz,bz,hm); if(net>0.){ vec2 lc=abs(fract(a*6.)-.5); float holes=1.-.45*nr*(1.-smoothstep(.02,.05,px))*(1.-smoothstep(.13,.17,abs(lc.x+lc.y-.5)+.10*step(hm,.09))); cl=mix(cl,vec3(.86,.83,.75)*mix(fold,1.,.4),net*(1.-cv)); ap=max(ap,net*.62*holes); }
  float dn=.10+.55*fract(K.z*7.3)*(shut>.5?1.5:1.), bl=step(.60,K.y)*step(K.y,.88)*smoothstep(-bz,bz,sz.y*dn-top2); if(bl>0.){ float hem=smoothstep(bz,-bz,abs(top2-sz.y*dn+.05)-.018); cl=mix(cl,(K.x<.35?vec3(.76,.66,.44):K.x<.7?vec3(.26,.38,.26):vec3(.80,.74,.62))*(1.-.35*hem),bl); ap=max(ap,bl); }
  float own=0.; if(K.z<.62){ s.x-=sz.x*(.26+.48*K.x); vec2 g=(floor(s*20.)+.5)*.05; float ax=abs(g.x), o=0., ty=fract(K.z*11.); vec3 oc=vec3(0.);
    if(ty<.52){ if(g.y<.16){ if(ax<.09+g.y*.25){ o=1.; oc=vec3(.55,.24,.12); } } else { float rr=length((g-vec2(0.,.33))*vec2(1.15,1.)); if(rr<.20&&nbh2(ivec2(floor(s*20.))+int(K.z*999.))>rr*2.6){ o=1.; oc=ty<.2&&nbh2(ivec2(floor(s*20.))+31)>.62?vec3(.80,.20,.22):vec3(.20,.42,.13)*(.7+.7*nbh2(ivec2(floor(s*20.))+7)); } } }
    else if(ty<.68){ if((ax<.11&&g.y<.22)||(abs(g.x-.06)<.075&&g.y<.38)||(abs(abs(g.x-.06)-.055)<.02&&g.y<.43)){ o=1.; oc=K.x>.5?vec3(.05,.045,.05):vec3(.62,.31,.10)*(fract(g.y*8.)<.5?1.:.7); } }
    else if(ty<.84){ if(g.y<.10&&ax<.08){ o=1.; oc=vec3(.62,.42,.12); } else if(g.y<.32&&ax<.05){ o=1.; oc=vec3(.8,.75,.6); } }
    else if(ax<.17&&g.y<.16+.09*nbh2(ivec2(int(floor(g.x*20.)),9))){ o=1.; oc=mix(vec3(.45,.12,.10),vec3(.14,.24,.34),nbh2(ivec2(int(floor(g.x*20.)),4))); }
    if(o>.5&&g.y>0.){ cl=oc*1.5; ap=1.; own=1.; } }
  if(poor>.05){ // panes that are no more: yesterday's Gazette, a coat, a board (voxmat.js nbWindow, the same dice)
    float my=sz.y*(sz.y>1.6?.58:.5); vec2 q=vec2(step(sz.x*.5,vP.x),step(my,vP.y)); float r=nbh2(ivec2(q)*3+ivec2(int(K.z*4096.),int(K.x*997.))); if(r<poor*.27){ ap=1.; own=.6;
      if(r<.09){ vec2 g=floor(vP*32.)*.03125; cl=mix(vec3(.62,.57,.44),vec3(.30,.28,.24),step(.45,fract(g.y*8.))*step(.12,fract(g.x*1.9))*step(.25,nbh2(ivec2(floor(vP*vec2(16.,32.)))))*nr); own=0.; } else if(r<.17) cl=mix(vec3(.30,.20,.17),vec3(.22,.25,.27),K.y)*(.55+.75*textureLod(tCNoise,vec2(vP.x*1.1+vP.y*.5,vP.y*.35)+K.zx,1.5).b); else cl=vec3(.27,.225,.175)*(.7+.6*nbh2(ivec2(int(floor(vP.y*6.)),int(K.x*99.))))*(.35+.65*step(.12*nr,fract(vP.y*6.))); } }
  if(ap<=fract(52.9829189*fract(dot(gl_FragCoord.xy+uNbPhase,vec2(.06711056,.00583715))))) discard;
  vec3 N=vec3(vU.z,0.,vU.w); bool out_=dot(N,cameraPosition-vX)>0.; float sky=.42+.58*smoothstep(-.05,.55,top2);
  vec3 day=nbAmbient(N)*sky, c;
  if(out_) c=cl*(day*.42+vL.rgb*mix(vec3(.62,.55,.45)*(.52+.30*smoothstep(0.,1.2,sz.y-top2)),vec3(.16),own));
  else c=cl*(vL.rgb*.62+day*mix(.34,.16,own)+vL.a*nbAmbient(-N)*.8); // from the room: the lamp on it, the day through it
  gl_FragColor=vec4(c,1.);
}`,x=`
// what a pane mirrors: sky with slow clouds, and low down the soft outline of the row across the street (16 m off), as in the painted ones (voxmat.js nbReflect)
vec3 across(vec3 d, vec3 N){
  vec3 c=nbEnv(d,.08); float day=1.-uAtm[2].w; if(d.y>.02&&day>.05){ float cl=textureLod(tCNoise,d.xz/(d.y+.30)*.12+vec2(uTime*.0006,.3),3.).r; c=mix(c,(uAtm[4].rgb*.75+uAtm[1].rgb*.10+.12)*1.05,smoothstep(.44,.80,cl)*.55*day*smoothstep(.02,.15,d.y)); }
  vec2 side=vec2(-N.z,N.x); float t=16./max(dot(d.xz,N.xz),.10), u=(dot(vX.xz,side)+dot(d.xz,side)*t)*.085, y=d.y*t+clamp(vH.w+vP.y,0.,40.), k=floor(u), f=u-k, e=smoothstep(.41,.59,f), h=mix(nbh2(ivec2(int(k),7)),nbh2(ivec2(int(k)+1,7)),e), top=8.+9.*h;
  vec3 wall=mix(vec3(.46,.33,.25),vec3(.56,.52,.45),h)*(nbAmbient(-d)*.7+nbAmbient(d)*.2)*(1.+vec3(1.5,1.25,.95)*(uAtm[0].w*day*saturate(.2-dot(N.xz,uAtm[0].xz))))*(.40+.40*smoothstep(0.,7.,y));
  vec2 g=vec2(u*9.,y*.32), q=abs(fract(g)-.5); wall+=vec3(.30,.17,.07)*uLampLevel*step(.60,nbh2(ivec2(floor(g))+5))*smoothstep(.30,.10,q.x)*smoothstep(.40,.18,q.y)*step(.6,y); // other people's windows
  return mix(c,wall,smoothstep(top+1.2,top-1.2,y)*.85*exp(-max(t-16.,0.)*.012)); }
void main(){
  vec2 p=vP, sz=vW.xy; float kind=vW.z, dirt=vK.w<0.?-1.-vK.w:vK.w; vec3 N=vec3(vU.z,0.,vU.w), U=vec3(vU.x,0.,vU.y), V=normalize(cameraPosition-vX); bool in_=dot(N,V)<0.; vec3 n=in_?-N:N;
  float px=max(length(vec2(dFdx(p.x),dFdy(p.x))),length(vec2(dFdx(p.y),dFdy(p.y)))), near=1.-smoothstep(.003,.013,px); ivec2 sd=ivec2(floor(vH.xy*4096.));
  // one pane between its bars
  vec2 cs=kind>5.5?sz:kind>4.5?vec2(1.02,1.25):kind>2.5?vec2(.5):kind>1.5?vec2(max(sz.x,.4),max(sz.y-.42,.4)):kind>.5?vec2(.62,.80):vec2(max(sz.x*.5,.4),max(sz.y*.5,.5)); if(kind>4.5||kind>.5&&kind<1.5) cs=sz/max(vec2(1.),floor(sz/cs+.5));
  vec2 cq=p/cs, ci=floor(cq), cf=(cq-ci)*cs, e2=min(cf,cs-cf); float ed=min(e2.x,e2.y), r1=nbh2(ivec2(ci)+sd), r2=nbh2(ivec2(ci)+sd+37), r3=nbh2(ivec2(ci)+sd+91);
  vec4 nz=texture2D(tCNoise,p*.31+vH.xy*7.); // blown glass is not quite flat, and no two panes hang alike
  float hang=kind>5.5?.002:.014; vec3 m=normalize(n+U*((r1-.5)*hang+(nz.r-.45)*hang*.2)+vec3(0.,(r2-.5)*hang+(nz.g-.45)*hang*.2,0.)), R=reflect(-V,m); float nv=clamp(dot(m,V),0.,1.), F=.042+.958*pow(1.-nv,5.); F=min(2.*F/(1.+F),.92); if(!in_) F=F*.97+.015;
  vec3 amb=nbAmbient(N), lamp=vL.rgb, mir=in_?lamp*.16+vL.a*nbAmbient(-N)*.6:across(R,N); if(!in_){ float s=max(dot(R,uAtm[0].xyz),0.); s*=s; s*=s; s*=s; s*=s; s*=s; s*=s; mir+=uSunColor*vSun.x*(s*s*9.+s*.25); }
  vec3 c=mir*F; float A=F;
  #define OVER(col,al) { float q_=clamp(al,0.,1.); c=c*(1.-q_)+(col)*q_; A=A*(1.-q_)+q_; }
  OVER(vec3(0.),.05)
  bool lead=kind>2.5&&kind<3.5; if(lead){ // leaded glass
    vec2 q=p*4.; ivec2 si=ivec2(floor(q))+sd; vec2 sf=.5-abs(fract(q)-.5); float s1=nbh2(ivec2(si.x,si.y>>1)), w=max(px*4.,.03), ld=max(smoothstep(.05+w,.05,sf.x),smoothstep(.025+w*.5,.025,.5-abs(fract(q.y*.5)-.5))); vec3 sc=s1<.2?vec3(.85,.10,.07):s1<.45?vec3(.08,.20,.85):s1<.62?vec3(.98,.62,.12):s1<.76?vec3(.08,.50,.24):s1<.88?vec3(.48,.12,.60):vec3(.78,.86,.92);
    OVER(sc*(in_?amb*.95+lamp*.05:amb*(.13+vL.a*.1)+lamp*mix(.35,.85,uLampLevel)),.72) OVER((in_?lamp*.2:amb)*.05,ld) }
  if(!in_&&!lead){ // the painted room (its wall, its lamp: voxmat.js nbRoom) as far as it still lies over the real one (VERT), so that nobody sees one take the place of the other
    float far=vSun.y; if(far>0.){ float h2=vH.x, h3=vH.y; vec3 rc=kind>5.5?vec3(.68,.64,.56):kind>4.5||kind>.5&&kind<1.5?vec3(.36,.31,.24):h3<.28?vec3(.62,.36,.20):h3<.5?vec3(.36,.44,.30):h3<.68?vec3(.60,.25,.20):h3<.85?vec3(.68,.56,.36):vec3(.30,.38,.46); if(kind>1.5&&kind<2.5) rc=mix(rc,vec3(.33,.21,.13),.6); /* (the dresser of the painted shop) */ vec3 wm=kind>5.5?mix(vec3(.62,.90,1.),vec3(.93,.98,1.),h2):mix(mix(vec3(1.,.62,.26),vec3(1.,.80,.50),h2),vec3(1.,.48,.20),step(.86,h3)); wm=mix(wm,vec3(1.,.52,.21)*.86,smoothstep(.17,.62,dirt)*.85);
      OVER(rc*(amb*.34+(kind>5.5?vec3(1.02,.96,.88):vec3(1.30,.95,.58))*wm*min(max(lamp.r,max(lamp.g,lamp.b)),1.)*uLampLevel*(.8+.8*h3)),far) } }
  if(dirt>0.){ // soot and dust, thick in the corners and where nobody reaches; wiped clear in the middle now and then
    float g=texture2D(tCNoise,p*vec2(.9,.55)+r3).r, corner=smoothstep(.16,.0,ed)+smoothstep(.22,.0,length(e2)), run=texture2D(tCNoise,vec2(p.x*3.1,p.y*.16)+r1).g, d=dirt*(.03+.13*smoothstep(.40,.80,g)*(.5+r2)+.50*corner*(.6+.8*g)+.24*smoothstep(.56,.8,run)*smoothstep(0.,.7,p.y/max(sz.y,.5)+.2)); if(lead) d*=.45; // the middle stays clear: one wants to look in
    OVER(vec3(.27,.235,.185)*((in_?.35:1.)*amb*.75+lamp*(in_?.30:.22)),d) }
  if(dirt>.35&&!lead&&r1<(dirt-.35)*.42){ // a stone has been through it
    vec2 q=cf-cs*(.35+.3*vec2(r2,r3)); float an=atan(q.y,q.x), l=length(q), k=an*1.75+r2*9., R0=(.05+.13*r3)*(.7+1.2*abs(fract(k)-.5)+.3*h2(vec2(k,3.))), w=max(px,.004), hole=smoothstep(R0+w,R0-w,l), rim=smoothstep(R0+.012+w,R0,l), ray=smoothstep(w*1.2+.002,.0,abs(fract(k*.8)-.5)*l*.7)*smoothstep(.55,.10,l)*near;
    OVER(amb*.75+lamp*.2,max(rim*.7,ray*.45)) c*=1.-hole; A*=1.-hole; if(hole>.99){ gl_FragColor=vec4(0.); return; } }
  float warm=uAir.x*min(1.,max(lamp.r,vL.a*2.))*(1.-dirt*.3); if(warm>.02&&!lead){ // breath and steam on cold glass, thickest low down and in the corners
    float g=texture2D(tCNoise,p*.8+r1*3.).b, d=warm*smoothstep(.28,1.15,(1.-p.y/max(sz.y,.5))*.75+smoothstep(.22,0.,ed)*.45+g*.45-.18); OVER(amb*.8+lamp*.36,d*.55) }
  if(uSnow>.2&&!lead){ float g=texture2D(tCNoise,p*2.3+r2).r, d=uSnow*uAir.y*smoothstep(.10,.75,smoothstep(.20,.0,ed)*.9+smoothstep(.3,.0,length(e2))*.6+(g-.5)*.9)*.75; OVER(amb*1.15+lamp*.2,d) } // frost
  float rn=uAir.z*(1.-uSnow); if(rn>.01&&near>0.){ // drops that sit, drops that run
    float a=0., b=0.; for(int i=0;i<2;i++){ float f=float(i), w=.055+.025*f, h=.40+.13*f; vec2 q=vec2(p.x/w+f*7.3+vH.x*31.,(p.y+uTime*(.07+.16*f))/h); float r=h2(vec2(floor(q.x),f+3.)); q.y+=r*9.; vec2 id=floor(q), g=fract(q)-vec2(.5+.22*sin(id.y*3.+r*20.+p.y*6.),.5); float on=step(1.-rn*.6,h2(id+f*13.)); a+=smoothstep(.13,.04,abs(g.x))*smoothstep(-.5,.42,g.y)*smoothstep(.5,.44,g.y)*on; b+=smoothstep(.17,.05,length((g-vec2(0.,-.40))*vec2(1.,h/w)))*on; }
    vec2 q=p*38.; float r=h2(q); vec2 g=fract(q)-.5-(vec2(r,fract(r*57.))-.5)*.5; float d=smoothstep(.26,.14,length(g))*step(1.-rn*.26,fract(r*133.)), sh=.5+.5*sign(g.y); vec3 dc=in_?mix(nbEnv(-V,.4),amb,.4):mix(amb*.35+lamp*.3,nbEnv(vec3(N.x,.6,N.z),.4),sh);
    OVER(dc,(d*.36+a*.10+b*.38)*near) }
  gl_FragColor=vec4(c,A); if(!(c.r+c.g+c.b<6e4)) gl_FragColor=vec4(0.);
}`;function S(i){let h=i.doll?.IL;if(!h||!i.buildings?.glassOf||!i.vapour)return null;let S=i.G,C=new Map,w={value:new s},T={},E=g,D=0,O=!1,k=3,A=()=>{let e=new o;e.setAttribute(`position`,new n(new Float32Array([0,0,0,1,0,0,1,1,0,0,1,0]),3)),e.setIndex([0,1,2,0,2,3]);for(let n of _){let r=new a(T[n]=new Float32Array(E*4),4);r.setUsage(t),e.setAttribute(n,r)}return T.iO.fill(-9e3,0,3),e.instanceCount=1,e},j=A(),M=t=>{let n=new r({name:t?`curtains`:`glass`,defines:t?{CLOTH:1}:{},side:2,transparent:!t,depthWrite:t,uniforms:{uAtm:e.lights.uAtm,uRooms:h.u.uRooms,tCNoise:S.tCNoise,uTime:S.uTime,uLampLevel:S.uLampLevel,uSnow:S.uSnow,uSunColor:S.uSunColor,uNbPhase:m,uAir:w,...i.vapour.light},vertexShader:v,fragmentShader:y+(t?b:x)}),a=new c(j,n);return t||(n.blending=5,n.blendSrc=201,n.blendDst=205,n.blendSrcAlpha=200,n.blendDstAlpha=201,a.renderOrder=2.5),a.name=t?`window-curtains`:`window-glass`,a.frustumCulled=!1,a.castShadow=a.receiveShadow=!1,a.raycast=()=>{},a.matrixAutoUpdate=!1,a.userData.solid=!1,i.scene.add(a),a},N=M(!0),P=M(!1),F=e=>{if(e.town===`up`)return 0;if(e.use===`ruin`||e.sort===`ruin`)return 1;let t=i.plan.gradeAt?i.plan.gradeAt(e.x,e.z):.6;return u(1.4*(.6-t)+(l(e.id,91,5)-.5)*.18,t>.8?0:.03,.95)},I=()=>{O=!1;let e=0;for(let t of C.values())e+=t.L.length;if(e>E){for(;E<e;)E*=2;let t=j;j=A(),N.geometry=P.geometry=j,t.dispose()}D=0;let{iO:t,iU:n,iS:r,iW:i,iH:a,iK:o}=T;for(let{H:e,L:s,dirt:c,seed:l,on:u,off:m}of C.values())for(let h of s){let s=D++*4,g=p(h),_=h.dice||=g===3?[...d(h).map(e=>(e+.5)/4096),0,0,0,0]:f(h,l),v=h.nx?h.z0:h.x0,y=h.nx?h.z1:h.x1,[b,x]=e.world(h.x0,h.z0);t[s]=b,t[s+1]=e.y+h.y0,t[s+2]=x,t[s+3]=m?-m:u,n.set([h.nx?e.s0:e.c0,h.nx?e.c0:-e.s0,h.nx*e.c0+h.nz*e.s0,-h.nx*e.s0+h.nz*e.c0],s),r.set([y-v,h.y1-h.y0,v-h.lo,h.y0-h.base],s),i.set([h.W,h.H,g,e.row(h.room)],s),a.set([_[0],_[1],_[2],h.base],s),o.set([_[3],_[4],_[5],h.repX||h.repY?-1-c:c],s)}D||t.fill(-9e3,0,3);for(let e of _){let t=j.getAttribute(e);t.clearUpdateRanges(),t.addUpdateRange(0,Math.max(1,D)*4),t.needsUpdate=!0}j.instanceCount=Math.max(1,D)};return i.glass={houses:C,dirtOf:F,get count(){return D},add(e){let t=i.buildings.glassOf(e.id);return t?.length?(C.set(e.id,{H:e,L:t,dirt:F(e.l),seed:i.buildings.look(e.id).seed,on:S.uTime.value,off:0}),O=!0):!1},remove(e){let t=C.get(e.id);t&&!t.off&&(O=!!(t.off=S.uTime.value))}},{frame(){let e=i.weather,t=e.temp??14;w.value.set(u((7-t)/10,0,1),u((1-t)/6,0,1),u((e.rain||0)*1.3,0,1),0);for(let[e,t]of C)t.off&&Math.abs(S.uTime.value-t.off)>.55&&(O=C.delete(e));if(O&&I(),k>0&&!i.warming&&k--,N.visible=P.visible=D>0||k>0,!D)return;let n=i.camera.position,r=!1;for(let e of C.keys()){let t=i.buildings.aabb(e);t&&n.x>t[0]&&n.x<t[3]&&n.z>t[2]&&n.z<t[5]&&n.y>t[1]&&n.y<t[4]&&(r=!0)}P.renderOrder=r?1300:2.5},debug:{cloth:N,pane:P}}}export{S as create};