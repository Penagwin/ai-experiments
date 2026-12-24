import{ur as e,xt as t,yt as n}from"./index-q0c1cnM9.js";var r=e({GUST:()=>i,floraMaterial:()=>d,sprayMaterial:()=>f}),i=`
float nbGust(vec2 p, vec2 wd){ float s=dot(p,wd), c=dot(p,vec2(-wd.y,wd.x)); float a=sin(s*.052-uTime*.62+sin(c*.034+uTime*.05)*1.6), b=sin(s*.121-uTime*1.21+c*.047+1.3+sin(c*.083)*1.1); return smoothstep(-.35,1.35,a+.42*b); }
`,a=e=>`(${e}>=${n.grass}&&${e}<=${n.moss}||${e}>=${n.leaf}&&${e}<=${n.hay})`,o=(e,t,n)=>`
{ vec3 ob=vec3(0.); mat3 im=mat3(modelMatrix);
#ifdef USE_BATCHING
  ob=batchingMatrix[3].xyz; im=im*mat3(batchingMatrix);
#endif
  vec3 wo=(modelMatrix*vec4(ob,1.)).xyz; vec2 wd=normalize(uWind.xz+1e-4); float ws=length(uWind.xz)+uWind.y*2.; vec3 at=wo+im*transformed;
  float g=nbGust(at.xz,wd), pw=clamp(.12+ws*.15,.12,2.1), hy=max(transformed.y,0.);
  // the stem gives way slowly, the boughs swing on it, each with its own time
  float ln=pow(hy*.2,1.35)*${n?`(fw>.5?${e.toFixed(3)}:${a(`int(vdata.x+.5)`)}?1.3:0.)`:e.toFixed(3)}*pw*(.18+1.15*g+.22*sin(uTime*1.25+wo.x*.31+wo.z*.27));
  vec3 mv=vec3(wd.x,0.,wd.y)*ln;
  ${t?`float ou=length(transformed.xz), q=dot(floor(transformed*.55+.5),vec3(1.7,2.9,2.3))+wo.x; float bo=.018*min(ou,5.)*pw*(.4+1.3*g)*step(1.2,hy)${n?`*step(.5,fw)`:``};
  mv+=vec3(sin(uTime*1.9+q),.55*sin(uTime*2.3+q*1.7),cos(uTime*1.7+q*1.3))*bo; vGust=g*min(pw,1.3);`:``}
  transformed+=(mv*im)/max(dot(im[0],im[0]),1e-4);
}
`,s=e=>e.thin?`#ifdef USE_BATCHING
  float q=getIndirectIndex(gl_DrawID), h=fract(q*.61803399), R=uThin.x*(.34+.58*h); thin=1.-smoothstep(R*.86,R,distance((modelMatrix*vec4(batchingMatrix[3].xyz,1.)).xyz,cameraPosition));
  #endif
  transformed*=vec3(.4+.6*thin,thin,.4+.6*thin); if(thin>0.)`:``,c=`
  else if(vM.z>0&&vM.z<16&&(pat==${t.PLANK}||pat==${t.PLAIN})){ // bark
    float h=L.y; vec2 b=top?uv:vec2(uv.x,h); vec4 f1=texture2D(tCNoise,vec2(b.x*1.35+seed*.13,b.y*.17)), f2=texture2D(tCNoise,vec2(b.x*.33+seed*.31,b.y*.21+.4)); float fb=FD(.2); tone=1.; tl=vec2(0.); ro=.93; vec3 base=P0.rgb;
    if(vM.z==1){ float r=smoothstep(.25,.75,f1.r*.65+f1.b*.35); base=vec3(.135,.098,.066); tone=mix(1.,.52+.86*r,fb); tl.x+=(r-.5)*.9*fb; base=mix(base,vec3(.16,.15,.115),f2.r*.7); }
    else if(vM.z==2){ vec2 q=vec2(b.x*2.3+seed,h*8.); ivec2 c=ivec2(floor(q)); float d=nbh2(c+int(seed)*3), k=step(.80,d)*step(abs(fract(q.y)-.5),.30)*step(abs(fract(q.x)-.5),.5*fract(d*37.)); float ft=smoothstep(1.7,.1,h+(f1.r-.5)*2.2); base=mix(vec3(.60,.575,.52),vec3(.66,.58,.49),f2.g); base=mix(base,vec3(.045,.04,.038),max(k*FD(.12)*.9+(1.-FD(.12))*.10,ft*.85)); }
    else if(vM.z==3){ vec2 q=floor(vec2(b.x*8.,h*5.)+.001)/vec2(8.,5.); float d=texture2D(tCNoise,vec2(q.x*.31+seed*.17,q.y*.19)).r*.8+nbh2(ivec2(q*41.)+int(seed))*.2; base=d<.42?vec3(.20,.165,.115):d<.52?vec3(.29,.265,.17):d<.66?vec3(.43,.40,.285):vec3(.245,.255,.155); base=mix(vec3(.31,.28,.19),base,FD(.6)); base=mix(base,vec3(.15,.12,.085),smoothstep(1.8,0.,h)*.65); tone=mix(1.,.9+.2*f1.b,fb); }
    else if(vM.z==4){ float r=smoothstep(.3,.7,f1.g*.5+f2.r*.6), up=smoothstep(2.2,5.5,h); base=mix(vec3(.15,.11,.085),vec3(.36,.165,.075),up); tone=mix(1.,.62+.7*r,fb); tl.x+=(r-.5)*.7*fb; }
    else if(vM.z==5){ float r=f1.b, rg=smoothstep(.30,.5,abs(fract(h*3.2+f2.r)-.5)); base=mix(vec3(.17,.135,.11),vec3(.215,.18,.145),f2.r); tone=mix(1.,.80+.34*r-.16*rg*FD(.25),fb); }
    else { base=vec3(.27,.245,.215); tone=mix(1.,.62+.7*f1.r,fb); tl.x+=(f1.r-.5)*.8*fb; }
    base=mix(base,vec3(.095,.125,.04),smoothstep(.55,.75,f2.g)*smoothstep(1.5,.15,h)*.65); alb=base; }
`,l=`
vec3 nbLeaf(vec3 tc, float tn, float rem, float hu){ float in1=smoothstep(.72,.12,tn+hu*.35); vec3 c=mix(tc,vec3(.085,.135,.032),rem*in1); float lu=dot(c,vec3(.3,.55,.15)); c=max(mix(vec3(lu),c,1.12),0.); return c*mix(vec3(.50,.54,.58),vec3(1.42,1.30,.96),tn*.86+hu*.14); }
`;function u(e,r){let u=e.onBeforeCompile,d=e.customProgramCacheKey?.bind(e);return e.onBeforeCompile=(d,f)=>{u.call(e,d,f),d.vertexShader=d.vertexShader.replace(/#define NB_SWAY .*\n/,``);let p=(e,t,n)=>{let r=d[e].replace(t,n);r===d[e]&&console.warn(`flora: the voxel material has changed, not found:`,String(t).slice(0,60)),d[e]=r};p(`vertexShader`,`#include <common>`,`#include <common>
varying vec2 vLf; varying float vGust;
uniform float uTime; uniform vec3 uWind;
`+(r.thin?`uniform vec2 uThin;
`:``)+i+(r.spray?`attribute vec4 iPos; attribute vec4 iNor; attribute vec3 iTint; varying vec3 vTint; uniform vec2 uSpray;
`:``)),r.thin&&(d.uniforms.uThin=r.thin),r.spray?(d.uniforms.uSpray=r.reach,p(`vertexShader`,`void main() {`,`vec3 nbLeafB, nbLn, nbLq;
void main() {`),p(`vertexShader`,`#include <beginnormal_vertex>`,`#include <beginnormal_vertex>
        { // a pointed leaf grows outward and hangs a little; its face looks away from the crown. Seen from behind it is turned over, so that no side is missing
          int k=gl_VertexID&3; vec2 q=k==0?vec2(0.,-.10):k==1?vec2(.36,.46):k==2?vec2(0.,.94):vec2(-.36,.46);
          float h1=fract(iPos.x*.37+iPos.z*.71+iPos.y*.13), h2=fract(h1*57.3), h4=fract(h1*91.7); vec3 c=(modelMatrix*vec4(iPos.xyz/64.,1.)).xyz, to=cameraPosition-c, n=normalize(iNor.xyz); vec2 wd=normalize(uWind.xz+1e-4);
          float fl=(.10+.5*nbGust(c.xz,wd))*clamp(.3+length(uWind.xz)*.1,.3,1.5)*sin(uTime*(5.+4.*h1)+h2*40.); vec3 rn=vec3(h1,h2,h4)*2.-1.;
          vec3 t=normalize(n*.34+rn-n*dot(rn,n)+vec3(0.,-.18,0.)), m=n+rn.yzx*.35; m=normalize(m-t*dot(m,t)); vec3 b=cross(t,m); m=normalize(m+b*fl); b=cross(t,m);
          q.x*=dot(mat3(modelMatrix)*m,to)<0.?-1.:1.; nbLn=m; nbLeafB=b*q.x+t*q.y+m*(.10*abs(q.x)); nbLq=vec3(q.x,q.y,h2); }
        objectNormal=normalize(nbLn*.42+iNor.xyz*.58);`),p(`vertexShader`,`#include <project_vertex>`,`{ float w=floor(iPos.w*.01), rk=(iPos.w-w*100.+.5)/16., h1=fract(iPos.x*.37+iPos.z*.71+iPos.y*.13), h2=fract(h1*57.3); vec3 c=iPos.xyz/64.; vLf=vec2(w/255.,rk); vTint=iTint; vAO=iNor.w; vLoc=nbLq; vNL=normalize(iNor.xyz); vM=ivec3(${n.leaf},8,0);
          float r0=iTint.r-100.*step(99.5,iTint.r), gone=floor(r0*.1+.0005)/9.; vec3 wp=(modelMatrix*vec4(c,1.)).xyz; float d=distance(wp,cameraPosition), far=smoothstep(3.,14.,d), h3=mod(iPos.x*5.+iPos.z*11.+iPos.y*23.,97.)/97.;
          nbLeafB*=(.15+.10*h2)*(1.+.75*far)*(1.-smoothstep(.62,1.,d/uSpray.x+h1*.3-.3+.3*h2))*smoothstep(1.,2.4,d)*step(gone,rk)*smoothstep(-.05,.05,1.06-.62*far-h3)*step(-.3,dot(normalize(mat3(modelMatrix)*iNor.xyz),(cameraPosition-wp)/d)); // further away fewer and bigger ones (SHARE in flora-spray.js); none behind the crown
          transformed=c; }
        ${o(r.sway,!0)}
        transformed+=nbLeafB;
        #include <project_vertex>`)):p(`vertexShader`,`#include <project_vertex>`,`{ float thin=1., fw=floor(vdata.w+.5), tn=floor(fw/16.), rk=(fw-tn*16.+.5)/16.; vLf=vec2(tn/14.,rk); vGust=0.; vec3 av=abs(vNL); ${r.thin?``:`if(fw>.5)`} vNL=av.x>=max(av.y,av.z)?vec3(sign(vNL.x),0.,0.):av.y>=av.z?vec3(0.,sign(vNL.y),0.):vec3(0.,0.,sign(vNL.z));
          #ifdef USE_BATCHING_COLOR
          float r0=vColor.r; r0-=100.*step(99.5,r0); if(tn>.5&&rk<floor(r0*.1+.0005)/9.) transformed=vec3(0.); else
          #endif
          {
          ${s(r)}
          ${o(r.sway,r.leaf,r.crops)} }
        }
        #include <project_vertex>`),p(`fragmentShader`,`void main() {`,`varying vec2 vLf; varying float vGust; ${r.spray?`varying vec3 vTint;`:``}
${l}
void main() {`);let m=`{ vec3 tc=${r.spray?`vTint`:`vColor.rgb`}; float turn=step(99.5,tc.r); tc.r-=100.*turn; float gone=floor(tc.r*.1+.0005); tc.r-=10.*gone; float rem=floor(tc.g*.1+.0005); tc.g-=10.*rem;
      if(pat==${t.LEAF}&&turn>.5){ float tn=vLf.x; bool pet=vM.x>=${n.flower_red}&&vM.x<=${n.flower_white}||vM.x==${n.blossom}, own=pet&&(tn<.01||(vM.x==${n.flower_white}||vM.x==${n.blossom}?uYear.x>.35||uYear.y>.6:uYear.y+uYear.z>.4));
        if(own&&tn<.01) alb=mix(alb,vec3(.105,.085,.05),smoothstep(.35,.8,uYear.w)); // a bed in winter
        if(own&&(tn>.01||uYear.w<.35)){ float nr=1.-smoothstep(.10,.26,px/unit); if(nr>0.){ vec2 g=uv/unit; float h=nbh2(ivec2(floor(g))+sd); vec2 q=(floor(fract(g)*13.)+.5)/13.-.5; float r=length(q), k=r-(.36+.11*cos(atan(q.y,q.x)*5.+h*6.3)); // a blossom: five petals round a yellow eye, leaves in the corners
          vec3 fl=r<.12?vec3(.80,.52,.07):alb*(.72+1.05*r)*(.92+.2*h); alb=mix(alb,k>0.?vec3(.085,.14,.035)*(.7+.6*h):fl,nr); } }
        if(!own){ if(tn>1.03) tn=.7; if(vLf.x<.01) tn=clamp(dot(P0.rgb,vec3(.35,.5,.15))*2.6+.12,.1,1.); float hu=nbh3(ivec3(floor(L*1.6))+int(seed)); alb=nbLeaf(tc,tn,rem/9.,hu); alb*=1.+.16*vGust*smoothstep(.3,.9,tn); nbTrans*=.55+.6*tn; } }
      ${c}
      else if(turn<.5&&pat!=${t.PLANK}&&pat!=${t.PLAIN}){ alb*=mix(tc,vec3(1.),step(.001,P1.w)); if(${a(`vM.x`)}) alb*=1.+.30*vGust*clamp(vLoc.y*1.6,0.,1.); } }`;r.spray?(p(`fragmentShader`,`alb*=tone; nbAo=vAO;`,m+`
alb*=tone; nbAo=vAO;`),p(`fragmentShader`,`void main() {`,`#define NB_LEAF1
void main() {`)):p(`fragmentShader`,`alb*=mix(vColor.rgb,vec3(1.),step(.001,P1.w));`,m)},e.customProgramCacheKey=()=>`flora|${+!!r.spray}|${+!!r.leaf}|${+!!r.crops}|${r.sway}|${+!!r.thin}|`+(d?d():``),e}var d=(e,{sway:t=.17,leaf:n=!0,thin:r,material:i,...a}={})=>u(i||e.makeVoxMat(a),{sway:t,leaf:n,thin:r}),f=(e,t,n=.17)=>u(e.makeVoxMat({}),{sway:n,spray:!0,leaf:!0,reach:t});export{r as n,f as r,d as t};