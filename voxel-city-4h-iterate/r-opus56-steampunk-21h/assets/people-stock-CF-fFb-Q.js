import{$n as e,$t as t,An as n,Hn as r,Kt as i,Mn as a,Un as o,Xt as s,Yt as c,_n as l,bt as u,gn as d,jn as f,ln as p,nn as m,on as h,or as g,qt as _,ur as v}from"./index-q0c1cnM9.js";import{n as y,t as b}from"./people-parts-BYo9Plkq.js";import{a as x,c as S,i as C,o as w,s as T}from"./people-build-B6SRIfT4.js";import{r as E}from"./citizen-anim-CXsB8Gjb.js";import"./people-poser-ObiVZDU0.js";import{d as D}from"./core-fade-BtTa5nSG.js";import{d as O,s as k}from"./core-cull-BOAmPFgZ.js";var A=v({canCrowd:()=>M,peopleCrowd:()=>N}),j=new f({colorWrite:!1,depthWrite:!1}),M=e=>!!e.renderer?.extensions?.has(`WEBGL_multi_draw`);function N(e,t,n,r,a,o=null){let l=V(),u=Object.keys(t).filter(e=>t[e]!==void 0),d=u.length,f=Math.min(6e4,n*(o?2:4)),p=new i(Math.max(1,d),3,3,o?j:r.many()),h=new s;h.setAttribute(`position`,new c(new Float32Array(9),3)),h.setAttribute(`normal`,new c(new Int8Array(12),4,!0)),h.setAttribute(`vdata`,new c(new Uint8Array(12),4)),h.setIndex([0,1,2]),p.addInstance(p.addGeometry(h)),p.geometry.dispose(),p.geometry=l.geometry,p._nbFree=!0,p._multiDrawBytesPerElement=4,p._visibilityChanged=!1;let g=p._indirectTexture,_=Math.ceil(Math.sqrt(d+f)),v=new Uint32Array(_*_),y=p._indirectTexture=new m(v,_,_,g.format,g.type),b=p._multiDrawStarts=new Int32Array(Math.max(1,d)),x=p._multiDrawCounts=new Int32Array(Math.max(1,d)),S=p._nbMany=new Int32Array(Math.max(1,d)).fill(1),C=new Int32Array(d),w=new Int32Array(d),T=new Uint8Array(f),E=new Uint32Array(f);g.dispose(),y.needsUpdate=!0,p.name=a,p.frustumCulled=!1,p.castShadow=!!o,p.receiveShadow=!o,p.raycast=()=>{},p.userData.dynamic=!0,p.userData.farShadow=!1,p.visible=!1,o&&(p.customDepthMaterial=o.many());let D=0,k=0;p.onBeforeRender=()=>{p._multiDrawCount=o?0:k,p._nbDone=!0},p.onBeforeShadow=()=>{p._multiDrawCount=o?k:0,p._nbDone=!0},e.scene.add(p);let A=(e,t)=>{D>=f||C[e]>=n||(T[D]=e,E[D++]=t,C[e]++)},M=new Map(u.map((e,t)=>[e,t])),N=new Map(u.map((e,t)=>[e,{push:e=>A(t,e)}]));return{mesh:p,of:e=>N.get(e),begin(){D=0,C.fill(0)},push(e,t){let n=M.get(e);n!==void 0&&A(n,t)},end(){if(p.visible=D>0,k=0,!D)return;let e=d;for(let n=0;n<d;n++){if(!C[n])continue;let r=t[u[n]];b[k]=l.range[r*2]*4,x[k]=l.range[r*2+1],S[k]=C[n],v[k++]=w[n]=e,e+=C[n]}for(let e=0;e<D;e++)v[w[T[e]]++]=E[e];O(y,0,e-1)||(y.needsUpdate=!0)}}}var P=v({DETAIL:()=>Z,PLAIN:()=>I,POSE:()=>L,drawFigure:()=>Q,isSkirt:()=>X,lookTable:()=>W,peopleBatch:()=>K,peopleInstances:()=>q,peopleMaterials:()=>z,peopleShadow:()=>Y,poseTable:()=>G,stock:()=>V}),F=e=>e.toFixed(5),I=262144,L=`
uniform highp sampler2D uPose, uLook;
#ifndef USE_BATCHING
attribute float aRow;
#endif
#ifdef FOLK_CROWD
uint crowdAt(int i){ int s=textureSize(batchingIdTexture,0).x; return texelFetch(batchingIdTexture,ivec2(i%s,i/s),0).r; } // people-crowd.js: first where each kind begins, then its people
#endif
flat varying float vMelt;
vec3 folkP, folkN; int nbCid, nbRow=0, nbSet=0, folkRow=0;
void rX(inout vec3 v, float a){ float c=cos(a), s=sin(a); v.yz=vec2(v.y*c+v.z*s,v.z*c-v.y*s); }
void rZ(inout vec3 v, float a){ float c=cos(a), s=sin(a); v.xy=vec2(v.x*c-v.y*s,v.x*s+v.y*c); }
void rY(inout vec3 v, float a){ float c=cos(a), s=sin(a); v.xz=vec2(v.x*c+v.z*s,v.z*c-v.x*s); }
void nbPose(vec3 p, vec3 n){
  #ifdef FOLK_CROWD
  int row=int(crowdAt(int(crowdAt(gl_DrawID))+gl_InstanceID));
  #elif defined(USE_BATCHING)
  int row=int(getIndirectIndex(gl_DrawID));
  #else
  int row=int(aRow+.5);
  #endif
  vMelt=float((row>>12)&63); nbSet=row>>18; row&=4095; folkRow=row;
  #define PT(k) texelFetch(uPose,ivec2(k,row),0)
  const float HIP=${F(C.hip)}, UU=${F(T)};
  vec4 a0=PT(0), a1=PT(1), a2=PT(2), a5=PT(5), a6=PT(6), a7=PT(7); int pt=int(vdata.w+.5)&15, sb=int(vdata.z+.5)>>3; nbCid=int(a6.z+.5);
  if(sb==${w.tool}){ vec4 t=PT(13), q=PT(14); rY(p,q.x); rY(n,q.x); rX(p,t.w); rX(n,t.w); rZ(p,q.y); rZ(n,q.y); p+=t.xyz; }
  else {
  vec4 b0=PT(12);
  if(pt==2){ vec3 J=vec3(0.,${F(C.neck)},0.);
    if(sb>0&&sb<=${w.mouth}){ int fc=int(PT(14).z+.5); float g=fract(p.y/UU+.001); bool low=g>.55;
      if(sb==${w.eyes}) p.x+=b0.w*.5*UU;
      else if(sb==${w.lids}){ if(low) p.y-=float(fc&15)/15.*1.32*UU; }
      else if(sb==${w.brows}) p.y+=(float((fc>>8)&15)/15.-.5)*1.1*UU;
      else if(low) p.y+=(.4-1.5*float((fc>>4)&15)/15.)*UU; }
    else if(sb==${w.hat}&&b0.z>0.){ vec3 H=vec3(-.15,${F(54*T)},.1); p-=H; rX(p,-b0.z*.75); rX(n,-b0.z*.75); p+=H+vec3(-.06,.17,.09)*b0.z; }
    p-=J; p*=a2.w; rX(p,-a2.y); rX(n,-a2.y); rZ(p,a7.x); rZ(n,a7.x); rY(p,a2.z); rY(n,a2.z); p+=J; }
  else if(pt>=3&&pt<=6){ float sd=pt<=4?1.:-1.; vec4 A=pt<=4?PT(3):PT(4); if(pt==4||pt==6){ vec3 J=vec3(sd*${F(C.shX)},${F(C.el)},0.); p-=J; rX(p,A.z); rX(n,A.z); p+=J; } vec3 J=vec3(sd*${F(C.shX)},${F(C.shY)},0.); p-=J; rY(p,-sd*A.w); rY(n,-sd*A.w); rZ(p,sd*A.y); rZ(n,sd*A.y); rX(p,A.x); rX(n,A.x); p+=J; }
  else if(pt>=7&&pt<=10){ float sd=pt<=8?1.:-1., sp=sd*a6.x-a7.y/HIP+PT(14).w; vec2 H=pt<=8?a5.xy:a5.zw;
    if(sb==${w.foot}){ vec3 J=vec3(sd*${F(C.hipX)},${F(C.ankle)},0.); float f=pt<=8?b0.x:b0.y; p-=J; if(a1.x<4.){ vec4 y=PT(8); float w=pt<=8?y.x:y.y; rY(p,w); rY(n,w); } rX(p,f); rX(n,f); p+=J; }
    if(pt==8||pt==10){ vec3 J=vec3(0.,${F(C.knee)},0.); p-=J; rX(p,-H.y); rX(n,-H.y); p+=J; } vec3 J=vec3(sd*${F(C.hipX)},HIP,0.); p-=J; rX(p,H.x); rX(n,H.x); rZ(p,sp); rZ(n,sp); p+=J; }
  else if(pt==11||pt==12){ float s=HIP-p.y, st=a7.z; if(s>0.){ float T=HIP-${F(C.knee)};
    // cloth over two legs: each side follows its own leg, more in front of the leg that goes forward and behind the one that stays back
    float sideL=smoothstep(-.12,.12,p.x), m=smoothstep(-.12,.12,p.z), fL=step(a5.z,a5.x), hF=max(a5.x,a5.z), hB=min(a5.x,a5.z), kF=mix(a5.w,a5.y,fL), kB=mix(a5.y,a5.w,fL), onF=mix(1.-sideL,sideL,fL);
    float g1=mix(hB*mix(1.,.45,onF),hF*mix(.4,1.,onF),m)*mix(.3,1.,st), kn=mix(kB,kF,m)*mix(.22,1.,st), hang=min(s/(T*2.),1.); g1=mix(g1,(a5.x+a5.z)*.5,st*.94); kn=mix(kn,(a5.y+a5.w)*.5,st*.94); /* on a seat it lies over both thighs as one piece and falls from the knees */ float lag=a7.w*hang; float g2=g1-kn+lag; g1+=lag*.5; if(st<.5&&pt==12){ g2=mix(g2,g1,.35); }
    // who sits has it flat under him and close to the knees; at the knee it goes round in a bow of 14 cm, so that no fold is torn open
    float z=p.z<0.?mix(p.z,max(p.z*.45,-.07),st):p.z-st*.55*max(p.z-.1,0.); const float W=.07; float u=clamp((s-T+W)/(2.*W),0.,1.), dg=(g2-g1)*u, th=g1+dg, gm=g1+dg*.5, l1=min(s,T-W), l2=2.*W*u*(1.-dg*dg/24.), l3=max(s-T-W,0.);
    p=vec3(p.x,0.,z); rX(p,th); rX(n,th); p.yz+=l1*vec2(-cos(g1),sin(g1))+l2*vec2(-cos(gm),sin(gm))+l3*vec2(-cos(g2),sin(g2)); p.x-=a7.y*hang; p.y+=HIP; } }
  else if(pt==13){ vec3 J=vec3(${C.wheel.map(F)}); p-=J; rX(p,-a6.w); rX(n,-a6.w); p+=J; }
  float tk=pt>=1&&pt<=6?1.:pt==11||pt==12?smoothstep(HIP-.02,HIP+.11,p.y):0.;
  if(tk>0.){ vec3 J=vec3(0.,HIP,0.); p-=J; rX(p,-a1.z*tk); rX(n,-a1.z*tk); rZ(p,a2.x*tk); rZ(n,a2.x*tk); rY(p,a1.w*tk); rY(n,a1.w*tk); p+=J; }
  if(pt!=0&&pt!=13){ if(a6.y!=0.){ vec3 J=vec3(0.,HIP,0.); p-=J; rX(p,a6.y); rX(n,a6.y); p+=J; } p.y+=a1.y; p.x+=a7.y; }
  }
  #ifndef FOLK_SLIM
  // stout and thin: the middle of the body and all that is held before it, never head, hands above it or feet
  vec2 gi=texelFetch(uLook,ivec2(0,nbCid),0).xy; if(gi.x!=0.&&pt!=13){ if(p.z>0.) p.z*=1.+gi.y*max(0.,1.-abs(p.y-.98)*3.); p.xz*=1.+gi.x*smoothstep(.35,1.,p.y)*(1.-smoothstep(1.2,1.5,p.y)); }
  #endif
  float rm=floor(a1.x*.25); nbRow=int(rm); // people inside an opened house: 4 x room number + scale
  p*=a1.x-rm*4.; rY(p,a0.w); rY(n,a0.w); folkP=p+a0.xyz; folkN=n;
}
`,R=`
flat varying float vMelt; uniform float uNbPhase;
void nbMelt(){ if(vMelt>.5){ float h=fract(52.9829189*fract(dot(gl_FragCoord.xy+uNbPhase,vec2(.06711056,.00583715)))), k=vMelt; if(k<32.?h>=k/32.:h<(k-32.)/32.) discard; } }
`;function z(e,t,n=!1){let i=e.makeVoxMat({}),o=i.onBeforeCompile,s=i.customProgramCacheKey.bind(i);i.vertexColors=!0,i._nbPose=t.uPose;let c=e=>{Object.assign(e.uniforms,t),e.uniforms.uNbPhase=D,e.vertexShader=e.vertexShader.replace(`void main() {`,L+`
void main() {`).replace(`#include <batching_vertex>`,`#ifdef USE_BATCHING
mat4 batchingMatrix=mat4(1.);
#endif`).replace(`#include <project_vertex>`,`transformed=folkP;
#include <project_vertex>`),e.fragmentShader=e.fragmentShader.replace(`void main() {`,R+`
void main() {
nbMelt();`)};i.onBeforeCompile=(e,t)=>{o.call(i,e,t),c(e),e.vertexShader=e.vertexShader.replace(`#include <beginnormal_vertex>`,`nbPose(position,normal.xyz); vec3 objectNormal=folkN;
`).replace(`#include <color_vertex>`,``).replace(`#include <project_vertex>`,`{ int sl=(int(vdata.w+.5)>>4); vColor=sl==0?vec4(1.):vec4(texelFetch(uLook,ivec2(sl+nbSet*16,nbCid),0).rgb,1.); vInst=vec2(float(nbCid),-1.); vM.y=int(vdata.z+.5)&7; }
#include <project_vertex>`)},i.customProgramCacheKey=()=>`people|`+s();let l=new a({depthPacking:r});if(l.onBeforeCompile=e=>{c(e),e.vertexShader=e.vertexShader.replace(`#include <common>`,`#include <common>
attribute vec4 vdata;`).replace(`#include <begin_vertex>`,`#include <begin_vertex>
nbPose(position,vec3(0.,1.,0.));`)},l.customProgramCacheKey=()=>`peopleDepth`,n)for(let e of[i,l])e.defines={...e.defines,FOLK_CROWD:1};else{let n=null;i.many=()=>(n||=z(e,t,!0)).mat,l.many=()=>(n||=z(e,t,!0)).depth}return{mat:i,depth:l}}var B=null;function V(){if(B)return B;let t=b(),n=[],r=e=>Object.fromEntries(Object.entries(e).map(([e,t])=>(n.push(t),[e,n.length-1]))),i={fine:{cuts:r(t.cuts),heads:r(t.heads),hats:r(t.hats),bags:r(t.bags),props:r(t.props)},plain:Object.fromEntries(Object.entries(t.plain).map(([e,t])=>[e,r(t)])),mid:r(t.mid),midHats:r(t.midHats),midProps:r(t.midProps),far:r(t.far)},a=0,o=0;for(let e of n)a+=e.position.length/3,o+=e.index.length;let l=new Float32Array(a*3),u=new Int8Array(a*4),d=new Uint8Array(a*4),f=new Uint32Array(o),p=new Int32Array(n.length*2),m=0,h=0;n.forEach((e,t)=>{l.set(e.position,m*3),u.set(e.normal,m*4),d.set(e.vdata,m*4);for(let t=0;t<e.index.length;t++)f[h+t]=e.index[t]+m;p[t*2]=h,p[t*2+1]=e.index.length,m+=e.position.length/3,h+=e.index.length});let v=new s,x=function(){this.array=new this.array.constructor(0)};v.setAttribute(`position`,new c(l,3).onUpload(x)),v.setAttribute(`normal`,new c(u,4,!0).onUpload(x)),v.setAttribute(`vdata`,new c(d,4,!1).onUpload(x)),v.setIndex(new c(f,1).onUpload(x)),v.boundingBox=new _(new g(-1,0,-1),new g(1,3,1)),v.boundingSphere=new e(new g(0,1,0),2),y();for(let e of[i.fine,i.plain]){e.prop=new Int16Array(64).fill(-1);for(let[t,n]of Object.entries(E)){let r=t;r&&e.props[r]!==void 0&&(e.prop[n]=e.props[r])}}return B={geometry:v,range:p,G:i}}var H=new t,U=null;function W(e){if(!U){U=[];for(let e=0;e<16;e++)H.set(u[S(e)].color),U.push([H.r,H.g,H.b])}let t=new Float32Array(32*e*4),n=new m(t,32,e,o,p);return n.needsUpdate=!0,{tex:n,set(e,r){t[e*32*4]=r.girth||0,t[e*32*4+1]=r.belly||0;for(let n=1;n<16;n++)for(let i=0;i<2;i++){H.set((i?n===x.hat&&!r.hat?r.cols[x.hair]:r.midCols[n]:r.cols[n])||`#808080`);let a=(e*32+n+i*16)*4;t[a]=H.r/U[n][0],t[a+1]=H.g/U[n][1],t[a+2]=H.b/U[n][2],t[a+3]=1}n.needsUpdate=!0}}}function G(e){let t=new Float32Array(15*e*4),n=new m(t,15,e,o,p);return n.onUpdate=()=>n.sent=!0,n.needsUpdate=!0,{tex:n,data:t,send(t){t&&(k(n),n.image.height=n.sent?Math.min(e,t):e,n.needsUpdate=!0)}}}function K(e,t,n,r){let a=V(),o=new i(n,3,3,t),l=new s;l.setAttribute(`position`,new c(new Float32Array(9),3)),l.setAttribute(`normal`,new c(new Int8Array(12),4,!0)),l.setAttribute(`vdata`,new c(new Uint8Array(12),4)),l.setIndex([0,1,2]),o.addInstance(o.addGeometry(l)),o.geometry.dispose(),o.geometry=a.geometry,o._nbFree=!0,o._multiDrawBytesPerElement=4,o._visibilityChanged=!1,o.name=r,o.frustumCulled=!1,o.castShadow=!1,o.receiveShadow=!0,o.raycast=()=>{},o.userData.dynamic=!0,o.visible=!1;let u=o._indirectTexture.image.data,d=o._multiDrawStarts,f=o._multiDrawCounts,p={mesh:o,n:0,begin(){p.n=0},draw(e,t){e===void 0||e<0||p.n>=n||(d[p.n]=a.range[e*2]*4,f[p.n]=a.range[e*2+1],u[p.n++]=t)},end(){o.visible=p.n>0,p.n&&(o._indirectTexture.needsUpdate=!0)}};return o.onBeforeRender=()=>{o._multiDrawCount=p.n,o._nbDone=!0},o.onBeforeShadow=()=>{o._multiDrawCount=0},e.scene.add(o),p}function q(e,t,r,i,a,o=null){let s=V(),c=new l;c.setIndex(s.geometry.index);for(let e of[`position`,`normal`,`vdata`])c.setAttribute(e,s.geometry.getAttribute(e));let u=new d(new Float32Array(r),1).setUsage(h);c.setAttribute(`aRow`,u),c.setDrawRange(s.range[t*2],s.range[t*2+1]),c.boundingBox=s.geometry.boundingBox,c.boundingSphere=s.geometry.boundingSphere,c.instanceCount=0;let f=new n(c,i);f.name=a,f.frustumCulled=!1,f.raycast=()=>{},f.userData.farShadow=!1,f.userData.dynamic=!0,f.castShadow=!!o,f.receiveShadow=!o,f.visible=!1;let p=u.array,m={m:f,n:0,begin(){m.n=0},push(e){m.n<r&&(p[m.n++]=e)},end(){u.clearUpdateRanges(),f.visible=m.n>0,m.n&&(u.addUpdateRange(0,m.n),u.needsUpdate=!0,o||(c.instanceCount=m.n))}};return o&&(f.customDepthMaterial=o,f.onBeforeRender=()=>{c.instanceCount=0},f.onBeforeShadow=()=>{c.instanceCount=m.n}),e.scene.add(f),m}var J=null;function Y(e,t,n,r,i){let{G:a}=V(),o=e=>a.far[e]??a.mid[e]??a.midHats[e]??a.midProps[e];if(M(e))return N(e,Object.fromEntries(t.map(e=>[e,o(e)])),n,null,i+`-shadow`,r);J||=new f({colorWrite:!1,depthWrite:!1});let s=t.map(t=>q(e,o(t),n,J,i+`-shadow-`+t,r)),c=Object.fromEntries(t.map((e,t)=>[e,s[t]]));return{begin(){for(let e of s)e.begin()},push(e,t){c[e]?.push(t)},end(){for(let e of s)e.end()}}}var X=e=>/^(dress|blouse|maid|gown|lass)$/.test(e.mid),Z=[13,36,125];function Q(e,t,n,r,i,a,o,s){let{G:c}=V(),l=r+4096*i;if(n<2){let r=n?c.plain:c.fine;e.draw(r.cuts[t.cut]??r.cuts.waist,l),e.draw(r.heads[t.head]??r.heads.short,l),a&1&&t.hat&&e.draw(r.hats[t.hat],l),a&2&&(t.bag&&e.draw(r.bags[t.bag],l),t.gear&&e.draw(r.bags[t.gear],l)),o&&(o!==E.satchel||t.bag!==`satchel`)&&e.draw(r.prop[o],l),s&&e.draw(s===1?r.props.umbrella:r.props.parasol,l)}else l+=I,n===2?(e.draw(c.mid[t.mid]??c.mid.plain,l),a&1&&t.midHat&&e.draw(c.midHats[t.midHat],l),o&&e.draw(c.plain.prop[o],l)):e.draw(X(t)?c.far.dress:c.far.man,l),s&&e.draw(s===1?c.midProps.umbrella:c.midProps.parasol,l)}export{X as a,q as c,P as d,G as f,A as g,N as h,Q as i,z as l,M as m,I as n,W as o,V as p,L as r,K as s,Z as t,Y as u};