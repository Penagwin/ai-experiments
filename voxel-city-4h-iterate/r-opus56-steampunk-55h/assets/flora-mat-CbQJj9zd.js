import{$o as e,Qi as t,Uo as n,Xi as r,as as i,ea as a,ra as o,ta as s}from"./index-DfDCcu97.js";import{r as c}from"./vapour-CQbHeW3d.js";var l=i({CLOSE:()=>7,FADE:()=>S,GUST:()=>u,LEAFY:()=>g,LEAF_LIGHT:()=>y,MOST:()=>C,ROW:()=>5,floraMaterial:()=>v,shareAt:()=>w,sprayMaterial:()=>T}),u=`
float nbGust(vec2 p, vec2 wd){ float s=dot(p,wd), c=dot(p,vec2(-wd.y,wd.x)); float a=sin(s*.052-uTime*.62+sin(c*.034+uTime*.05)*1.6), b=sin(s*.121-uTime*1.21+c*.047+1.3+sin(c*.083)*1.1); return smoothstep(-.35,1.35,a+.42*b); }
`,d=e=>`(${e}>=${t.grass}&&${e}<=${t.moss}||${e}>=${t.leaf}&&${e}<=${t.hay})`,f=(e,t,n)=>`
{ vec3 ob=vec3(0.); mat3 im=mat3(modelMatrix);
#ifdef USE_BATCHING
  ob=batchingMatrix[3].xyz; im=im*mat3(batchingMatrix);
#endif
  vec3 wo=(modelMatrix*vec4(ob,1.)).xyz; vec2 wd=normalize(uWind.xz+1e-4); float ws=length(uWind.xz)+uWind.y*2.; vec3 at=wo+im*transformed;
  float g=nbGust(at.xz,wd), pw=clamp(.12+ws*.15,.12,2.1), hy=max(transformed.y,0.);
  // the stem gives way slowly, the boughs swing on it, each with its own time
  float ln=pow(hy*.2,1.35)*${n?`(fw>.5?${e.toFixed(3)}:${d(`int(vdata.x+.5)`)}?1.3:0.)`:e.toFixed(3)}*pw*(.18+1.15*g+.22*sin(uTime*1.25+wo.x*.31+wo.z*.27));
  vec3 mv=vec3(wd.x,0.,wd.y)*ln;
  ${t?`float ou=length(transformed.xz), q=dot(floor(transformed*.55+.5),vec3(1.7,2.9,2.3))+wo.x; float bo=.018*min(ou,5.)*pw*(.4+1.3*g)*step(1.2,hy)${n?`*step(.5,fw)`:``};
  mv+=vec3(sin(uTime*1.9+q),.55*sin(uTime*2.3+q*1.7),cos(uTime*1.7+q*1.3))*bo; vGust=g*min(pw,1.3);`:``}
  transformed+=(mv*im)/max(dot(im[0],im[0]),1e-4);
}
`,p=e=>e.thin?`#ifdef USE_BATCHING
  float q=getIndirectIndex(gl_DrawID), h=fract(q*.61803399), R=uThin.x*(.34+.58*h); thin=1.-smoothstep(R*.86,R,distance((modelMatrix*vec4(batchingMatrix[3].xyz,1.)).xyz,cameraPosition));
  #endif
  transformed*=vec3(.4+.6*thin,thin,.4+.6*thin); if(thin>0.)`:``,m=`
  else if(vM.z>0&&vM.z<16&&(pat==${a.PLANK}||pat==${a.PLAIN})){ // bark
    vec3 gl=cross(dFdx(L),dFdy(L)); gl=abs(gl)/max(length(gl),1e-12); bool sX=gl.x>gl.z, up=gl.y>.80; float h=L.y; vec2 b=up?L.xz:vec2(sX?L.z:L.x,h), b2=up?L.xz:vec2(sX?L.x:L.z,h); float bw=up?0.:.5*smoothstep(.45,.0,abs(gl.x-gl.z)); /* a round stem: both ways of laying the bark on it melt where they meet */ vec4 f1=mix(texture2D(tCNoise,vec2(b.x*1.35+seed*.13,b.y*.17)),texture2D(tCNoise,vec2(b2.x*1.35+seed*.13,b2.y*.17)),bw), f2=mix(texture2D(tCNoise,vec2(b.x*.33+seed*.31,b.y*.21+.4)),texture2D(tCNoise,vec2(b2.x*.33+seed*.31,b2.y*.21+.4)),bw); float fb=FD(.2); tone=1.; tl=vec2(0.); ro=.93; vec3 base=P0.rgb;
    nbT=normalize(cross((viewMatrix*vec4(0.,1.,0.,0.)).xyz,N0)+vec3(.002,0.,0.)); nbB=cross(N0,nbT); // (the ribs tilt the light round the stem, the same way on every facet)
    if(vM.z==1){ float r=smoothstep(.25,.75,f1.r*.65+f1.b*.35); base=mix(vec3(.108,.074,.047),vec3(.128,.112,.080),f2.r*.8); tone=mix(1.,.40+1.0*r,fb); tl.x+=(r-.5)*1.2*fb; tone*=.88+.24*f2.b; }
    else if(vM.z==2){ vec2 q=vec2(b.x*2.3+seed,h*8.); ivec2 c=ivec2(floor(q)); float d=nbh2(c+int(seed)*3), k=step(.80,d)*step(abs(fract(q.y)-.5),.30)*step(abs(fract(q.x)-.5),.5*fract(d*37.)); float ft=smoothstep(1.7,.1,h+(f1.r-.5)*2.2); base=mix(vec3(.60,.575,.52),vec3(.66,.58,.49),f2.g); base=mix(base,vec3(.045,.04,.038),max(k*FD(.12)*.9+(1.-FD(.12))*.10,ft*.85)); }
    else if(vM.z==3){ vec2 q=(floor(b*vec2(24.,16.))+.5)/vec2(24.,16.); float d=texture2D(tCNoise,vec2(q.x*.55+seed*.17,q.y*.27)).r*.75+texture2D(tCNoise,q*1.7+seed*.3).g*.25; // flakes of bark that came off at different times, on a fine grid, close to each other in tone
      base=mix(vec3(.255,.235,.175),vec3(.295,.285,.205),smoothstep(.38,.42,d)); base=mix(base,vec3(.39,.37,.285),smoothstep(.55,.58,d)); base=mix(base,vec3(.30,.305,.215),smoothstep(.66,.70,d)); base=mix(vec3(.30,.285,.21),base,FD(.25)); base=mix(base,vec3(.15,.12,.085),smoothstep(1.8,0.,h)*.65); tone=mix(1.,.86+.28*f1.b,fb); tl.x+=(f1.r-.5)*.3*fb; }
    else if(vM.z==4){ float r=smoothstep(.3,.7,f1.g*.5+f2.r*.6), hi=smoothstep(2.2,5.5,h); base=mix(vec3(.15,.11,.085),vec3(.36,.165,.075),hi); tone=mix(1.,.62+.7*r,fb); tl.x+=(r-.5)*.7*fb; }
    else if(vM.z==5){ float r=smoothstep(.25,.75,f1.b*.6+f1.r*.4), rg=smoothstep(.30,.5,abs(fract(h*3.2+f2.r)-.5)); base=mix(vec3(.105,.075,.055),vec3(.150,.122,.092),f2.r); tone=mix(1.,.62+.66*r-.16*rg*FD(.25),fb); tl.x+=(r-.5)*.7*fb; }
    else if(vM.z==7){ base=vec3(.66,.645,.61); tone=mix(1.,.93+.12*f1.b,fb); ro=.5; } // Uptown: ivory, polished
    else { base=vec3(.27,.245,.215); tone=mix(1.,.62+.7*f1.r,fb); tl.x+=(f1.r-.5)*.8*fb; }
    base=mix(base,vec3(.095,.125,.04),smoothstep(.55,.75,f2.g)*smoothstep(1.5,.15,h)*(vM.z==7?0.:.65)); alb=base; }
`,h=`
vec3 nbLeaf(vec3 tc, float tn, float rem, float hu){ float in1=smoothstep(.72,.12,tn+hu*.35); vec3 c=mix(tc,vec3(.085,.135,.032),rem*in1); float lu=dot(c,vec3(.3,.55,.15)); c=max(mix(vec3(lu),c,1.12),0.); return c*mix(vec3(.50,.54,.58),vec3(1.42,1.30,.96),tn*.86+hu*.14); }
`,g={value:new e(1,0)};function _(e,n){let r=e.onBeforeCompile,i=e.customProgramCacheKey?.bind(e);return e.nbKind=0,e.onBeforeCompile=(i,o)=>{r.call(e,i,o),i.vertexShader=i.vertexShader.replace(/#define NB_SWAY .*\n/,``);let s=(e,t,n)=>{let r=i[e].replace(t,n);r===i[e]&&console.warn(`flora: the voxel material has changed, not found:`,String(t).slice(0,60)),i[e]=r};s(`vertexShader`,`#include <common>`,`#include <common>
varying vec2 vLf; varying float vGust;
uniform float uTime; uniform vec3 uWind;
`+(n.thin?`uniform vec2 uThin;
`:``)+u),i.uniforms.uLeafy=g,n.thin&&(i.uniforms.uThin=n.thin),s(`vertexShader`,`#include <project_vertex>`,`{ float thin=1., fw=floor(vdata.w+.5), tn=floor(fw/16.), rk=(fw-tn*16.+.5)/16.; vLf=vec2(tn/14.,rk); vGust=0.; vec3 av=abs(vNL); ${n.thin?``:`if(tn>.5&&vM.y==16){ vec3 cg=floor(transformed*4.+.5); transformed+=(fract(sin(vec3(dot(cg,vec3(12.9898,78.233,37.719)),dot(cg,vec3(39.346,11.135,83.155)),dot(cg,vec3(73.156,52.235,9.151))))*43758.5453)-.5)*.17; } /* leaves, not little cubes: each corner stands a little beside its place */ if(tn>.5)`} vNL=av.x>=max(av.y,av.z)?vec3(sign(vNL.x),0.,0.):av.y>=av.z?vec3(0.,sign(vNL.y),0.):vec3(0.,0.,sign(vNL.z));
          #ifdef USE_BATCHING_COLOR
          float r0=vColor.r; r0-=100.*step(99.5,r0); if(tn>.5&&rk<floor(r0*.1+.0005)/9.) transformed=vec3(0.); else
          #endif
          {
          ${p(n)}
          ${f(n.sway,n.leaf,n.crops)} }
        }
        #include <project_vertex>`),s(`fragmentShader`,`void main() {`,`#include <color_pars_fragment>
varying vec2 vLf; varying float vGust; uniform vec2 uLeafy;
${h}
void main() {`),s(`fragmentShader`,`alb*=nbTint(P1,P2);`,`
#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
{
#ifdef NB_LACE
      if(pat==${a.LEAF}){ float dv=length(vViewPosition), ds=fract(52.9829189*fract(dot(gl_FragCoord.xy+uNbPhase,vec2(.06711056,.00583715)))), q=nbLv.r/max(nbLv.g,1e-3)-1., wm=abs(q)>1e-4?saturate(q*6.25+.5):nbh3(ivec3(floor(L*6.))+int(seed)), nh=smoothstep(2.6,1.5,dv), go=nbGap>0.?max(nh*4.,(smoothstep(9.,6.,dv)-.85*nbh3(ivec3(floor(L*3.))+int(seed)))*6.):(nh-wm*.85)*8.; if(nbGap<0.) go=max(go,(smoothstep(5.,2.2,dv)-wm*2.8)*8.); if(go>ds) discard; } // the curtain of a willow or a crown right before the eyes goes leaf by leaf (wm: the whim of the leaf that is painted here), first the gaps and what lies deeper; within a metre and a half only the twigs are left
#endif
      vec3 tc=vColor.rgb; float turn=step(99.5,tc.r); tc.r-=100.*turn; float gone=floor(tc.r*.1+.0005); tc.r-=10.*gone; float rem=floor(tc.g*.1+.0005); tc.g-=10.*rem;
      if(pat==${a.LEAF}&&turn>.5){ float tn=vLf.x; bool pet=vM.x>=${t.flower_red}&&vM.x<=${t.flower_white}||vM.x==${t.blossom}, own=pet&&(tn<.01||(vM.x==${t.flower_white}||vM.x==${t.blossom}?uYear.x>.35||uYear.y>.6:uYear.y+uYear.z>.4));
        if(own&&tn<.01) alb=mix(alb,vec3(.105,.085,.05),smoothstep(.35,.8,uYear.w)); // a bed in winter
        if(own&&(tn>.01||uYear.w<.35)){ float nr=1.-smoothstep(.10,.26,px/unit); if(nr>0.){ vec2 g=uv/unit; float h=nbh2(ivec2(floor(g))+sd); vec2 q=(floor(fract(g)*13.)+.5)/13.-.5; float r=length(q), k=r-(.36+.11*cos(atan(q.y,q.x)*5.+h*6.3)); // a blossom: five petals round a yellow eye, leaves in the corners
          vec3 fl=r<.12?vec3(.80,.52,.07):alb*(.72+1.05*r)*(.92+.2*h); alb=mix(alb,k>0.?vec3(.085,.14,.035)*(.7+.6*h):fl,nr); } }
        if(!own){ if(tn>1.03) tn=.7; if(vLf.x<.01) tn=clamp(dot(P0.rgb,vec3(.35,.5,.15))*2.6+.12,.1,1.); float hu=nbh3(ivec3(floor(L*1.6))+int(seed)); alb=nbLeaf(tc,tn,rem/9.,hu); alb*=1.+.16*vGust*smoothstep(.3,.9,tn); nbTrans*=.55+.6*tn; if(vLf.x>.01) alb*=1.-uLeafy.y*(1.-smoothstep(.72,1.05,length(vViewPosition)/uLeafy.x));
          // Looking up into a crown one sees bits of the sky between the leaves, more of them where it is thin. They are painted: real holes would make the card draw all that stands behind the crown as well (4 ms on a laptop)
          if(nbGap>0.&&vLf.x>.01){ vec3 vd=normalize(vNbW-cameraPosition); float sk=nbGap*saturate(((.12+.55*tn)*smoothstep(.20,.60,vd.y)-nbh3(ivec3(floor(L*2.7+.01))+int(seed)+11))*9.)*smoothstep(.12,.42,abs(dot(normalize(vViewPosition),N0))); alb*=.6*(1.-sk); nbEm+=nbSky(vd)*(1.-.42*uAtm[5].w)*sk; } } if(vLf.x>.01) nbSpecBoost*=mix(.25,.55,uWet); }
      ${m}
      else if(turn<.5&&pat!=${a.PLANK}&&pat!=${a.PLAIN}){ alb*=mix(tc,vec3(1.),step(.001,P1.w)); if(${d(`vM.x`)}) alb*=1.+.30*vGust*clamp(vLoc.y*1.6,0.,1.); } }
#endif
`)},e.customProgramCacheKey=()=>`flora|${+!!n.leaf}|${+!!n.crops}|${n.sway}|${+!!n.thin}|`+(i?i():``),e}var v=(e,{sway:t=.17,leaf:n=!0,thin:r,material:i,...a}={})=>_(i||e.makeVoxMat({text:`green`,...a}),{sway:t,leaf:n,thin:r}),y=`
#include <common>
${r}${c}${o}
uniform vec3 uSunI; varying vec3 vHaze;
vec3 leafLight(vec3 p, vec3 n, float ao, float thr, vec3 alb){
  vec2 oc=nbSkyVis(p,n); float a=ao*oc.y, ad=mix(a,sqrt(a),uAtm[0].w), nl=dot(n,uAtm[0].xyz); vec3 S=uSunI*.3183, l;
  alb*=1.-.45*uWet*oc.x*.5; float sn=uSnow>.01?smoothstep(.30,.75,n.y)*oc.x*smoothstep(.12,.7,uSnow)*.92:0.; alb=mix(alb,vec3(.84,.88,.94),sn);
  float bk=max(0.,.30-.80*dot(n.xz,uAtm[0].xz))*(1.-.5*abs(n.y))+max(0.,-n.y)*.55, bg=0.; vec4 bn=nbSunny(p,n);
  if(bn.w>0.){ float dn=.5-.5*n.y, hf=exp(-max(p.y-bn.z,0.)*.075); bk=mix(bk,bk*.3+min(bn.y,1.4)*(.7+.3*dn),bn.w); bg=bn.w*dn*(bn.x*hf-.5*max(uAtm[0].y,0.)); }
  vec3 am=(nbAmbient(n)+vec3(.48,.56,.73)*uAtm[7].w*(.55+.45*n.y))*ad; l=max(am+S*(vec3(1.,.80,.58)*(bk*.125)+vec3(.50,.43,.33)*bg)*(ad*(1.-uAtm[2].w)),am*.45);
  if(S.r+S.g>1e-4){ float cs=cloudShadow(p); l+=S*sunAt(p+uAtm[0].xyz*.12)*cs*(max(nl,0.)+thr*max(0.,-nl*.7+.3)*vec3(1.15,1.1,.55)); l+=S*sunAt(p+uAtm[0].xyz*7.)*cs*thr*(.30+.35*ao)*vec3(.62,.66,.24); } // (the second: what comes down through the whole crown, green and gold, if the sun reaches its top)
  if(uLampRect.w>.004){ vec3 lc,ld; nbLamp(p,lc,ld); float w=dot(n,ld); l+=lc*(.3183*(1.-.6*sn))*(4.*max(w,0.)+.85+.35*w); }
  vec4 f=nbFog(p); vHaze=f.rgb*f.a; return alb*l*(1.-f.a);
}
`,b=5,x=7,S=1.25,C=5.4,w=(e,t=7)=>e<t?1:(t/e)**+S;function T(e,t,r=.17){return new n({uniforms:{...e.G,uAtm:{value:s},...e.vapour.light,...t},vertexShader:`${y}${u}${h}
uniform highp sampler2D tTree, tSeen; uniform int uTrees; uniform highp isampler2D tTwig; uniform vec4 uSpray; uniform vec3 uWind; varying vec3 vQ, vC; varying float vRow; float vGust;
void main(){
  int lo=0, up=uTrees-1; while(lo<up){ int m=(lo+up+1)>>1; if(gl_InstanceID>=int(texelFetch(tSeen,ivec2(m,0),0).y)) lo=m; else up=m-1; } vec4 sn=texelFetch(tSeen,ivec2(lo,0),0); int nr=int(sn.x), my=gl_InstanceID-int(sn.y);
  vec4 T[5]; for(int i=0;i<5;i++) T[i]=texelFetch(tTree,ivec2(i,nr),0); int id=(my+int(T[3].w))*2; ivec2 tx=ivec2(id&1023,id>>10);
  mat4 tM=transpose(mat4(T[0],T[1],T[2],vec4(0.,0.,0.,1.))); vec4 iPos=vec4(texelFetch(tTwig,tx,0)), iNor=vec4(texelFetch(tTwig,tx+ivec2(1,0),0))/127., iForm=T[4]; vec3 iTint=T[3].rgb;
  gl_Position=vec4(2.,2.,2.,1.); vQ=vC=vHaze=vec3(0.); vRow=iForm.w; vGust=0.; // a twig that is not there
  float w=floor(iPos.w*.01), rk=(iPos.w-w*100.+.5)/16., h1=fract(iPos.x*.37+iPos.z*.71+iPos.y*.13), h2=fract(h1*57.3), h4=fract(h1*91.7); vec3 c=iPos.xyz/64., wp=(tM*vec4(c,1.)).xyz, to=cameraPosition-wp, n=normalize(iNor.xyz);
  vec3 tc=iTint; float turn=step(99.5,tc.r); tc.r-=100.*turn; float gone=floor(tc.r*.1+.0005); tc.r-=10.*gone; float rem=floor(tc.g*.1+.0005); tc.g-=10.*rem; float d=length(to), sh=min(1.,pow(uSpray.z/max(d,1.),${S}))*uSpray.y, big=min(sqrt(uSpray.y/sh),${C}); mat3 m3=mat3(tM);
  float s=iForm.x*(.40+.26*h2)*big*(1.-smoothstep(.72,1.,d/uSpray.x+.1*(h1+h2)))*smoothstep(.35,1.1,d)*step(gone/9.,rk)*clamp((sh*1.2-(float(my)+.5)/sn.z)/(sh*.25),0.,1.)*step(-.3,dot(normalize(m3*n),to/d)); // none behind the crown
  if(s<.02) return;
  // it grows outward and hangs a little; its face looks away from the crown. Seen from behind it is turned over, so that no side is missing
  vec2 q=position.xy, wd2=normalize(uWind.xz+1e-4); float fl=(.10+.5*nbGust(wp.xz,wd2))*clamp(.3+length(uWind.xz)*.1,.3,1.5)*sin(uTime*(5.+4.*h1)/sqrt(big)+h2*40.)/sqrt(big); vec3 rn=vec3(h1,h2,h4)*2.-1.;
  vec3 t=normalize(n*.62+rn-n*dot(rn,n)+vec3(0.,iForm.z,0.)), m=n+rn.yzx*.35; m=normalize(m-t*dot(m,t)); vec3 b=cross(t,m); m=normalize(m+b*fl); b=cross(t,m); q.x*=dot(m3*m,to)<0.?-1.:1.;
  vec3 transformed=c;
  ${f(r,!0).replaceAll(`USE_BATCHING`,`NB_NEVER`).replaceAll(`modelMatrix`,`tM`)}
  transformed+=(b*(q.x*iForm.y)+t*(q.y-.06-.2*min(big-1.,1.))-n*(.10*q.y))*s; vec4 P=tM*vec4(transformed,1.); gl_Position=projectionMatrix*viewMatrix*P;
  float tn=w/255., hu=fract(h1*31.7+h4); vec3 alb=nbLeaf(tc,tn,rem/9.,hu)*(1.+.16*vGust*smoothstep(.3,.9,tn));
  vQ=vec3(q,h2); vC=leafLight(P.xyz,normalize(m3*(m*.42+n*.58)),iNor.w,.42*(.55+.6*tn),alb);
}`,fragmentShader:`varying vec3 vQ, vC, vHaze; varying float vRow;
float h2(vec2 p){ p=fract(p*vec2(.1031,.1030)); p+=dot(p,p.yx+33.33); return fract((p.x+p.y)*p.x); }
void main(){ // all that is not leaf is thrown away; what is left has a light of its own on each leaf, two halves and a darker foot
  bool rt=vQ.x>0.; float ax=abs(vQ.x), y=vQ.y, o=(rt?.5:0.)+vQ.z*.9, w=(y-ax*.62)*vRow+o, r=floor(w), f=w-r-.5, y0=(r+.5-o)/vRow, t=ax/(.50*(1.-.52*y0)), t2=(y-.70)/.30, e=fwidth(y)*.55;
  float d=y0>-.08&&y0<.76?(1.35*pow(t,.62)*(1.-t)-abs(f))*.88/vRow:-1., d2=t2>0.?min(.24,1.05/vRow)*pow(t2,.62)*(1.-t2)-ax:-1.; if(max(max(d,d2),y<.8?.011-ax:-1.)<-e) discard;
  bool en=d2>d; float h=h2(vec2(en?77.:r*2.+(rt?1.:0.),floor(vQ.z*255.+.5))); vec3 c=vC*((.70+.52*h)*((en?vQ.x:f)>0.?1.10:.88)*(.74+.40*(en?t2:t))*(.84+.24*y)); if(h>.72) c*=vec3(1.17,1.05,.77);
  gl_FragColor=vec4(c+vHaze,1.);
}`})}export{b as a,w as c,g as i,T as l,S as n,v as o,u as r,l as s,x as t};