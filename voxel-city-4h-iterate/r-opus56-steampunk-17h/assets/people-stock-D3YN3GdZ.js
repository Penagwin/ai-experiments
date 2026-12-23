import{$n as e,$t as t,Bt as n,Ht as r,Kt as i,Mn as a,Nn as o,Sn as s,Un as c,Ut as l,Yn as u,Yt as d,bn as f,ln as p,nn as m,un as h,xn as g,yt as _,zt as v}from"./index-yq8VV9xE.js";import{n as y,t as b}from"./people-parts-Ddvwy2Ya.js";import{d as x,f as S,m as C,p as w,u as T}from"./people-props-DPO3H3dr.js";import{r as E}from"./citizen-anim-CWIVDBZQ.js";import"./people-poser-dpFdBEXp.js";import{d as D}from"./core-fade-5F6bfVwh.js";var O=e({DETAIL:()=>G,PLAIN:()=>A,drawFigure:()=>K,isSkirt:()=>W,lookTable:()=>R,peopleBatch:()=>B,peopleInstances:()=>V,peopleMaterials:()=>N,peopleShadow:()=>U,poseTable:()=>z,stock:()=>F}),k=e=>e.toFixed(5),A=262144,j=`
uniform highp sampler2D uPose, uLook;
#ifndef USE_BATCHING
attribute float aRow;
#endif
flat varying float vMelt;
vec3 folkP, folkN; int nbCid, nbRow=0, nbSet=0;
void rX(inout vec3 v, float a){ float c=cos(a), s=sin(a); v.yz=vec2(v.y*c+v.z*s,v.z*c-v.y*s); }
void rZ(inout vec3 v, float a){ float c=cos(a), s=sin(a); v.xy=vec2(v.x*c-v.y*s,v.x*s+v.y*c); }
void rY(inout vec3 v, float a){ float c=cos(a), s=sin(a); v.xz=vec2(v.x*c+v.z*s,v.z*c-v.x*s); }
void nbPose(vec3 p, vec3 n){
  #ifdef USE_BATCHING
  int row=int(getIndirectIndex(gl_DrawID));
  #else
  int row=int(aRow+.5);
  #endif
  vMelt=float((row>>12)&63); nbSet=row>>18; row&=4095;
  #define PT(k) texelFetch(uPose,ivec2(k,row),0)
  const float HIP=${k(T.hip)}, UU=${k(w)};
  vec4 a0=PT(0), a1=PT(1), a2=PT(2), a5=PT(5), a6=PT(6), a7=PT(7); int pt=int(vdata.w+.5)&15, sb=int(vdata.z+.5)>>3; nbCid=int(a6.z+.5);
  if(sb==${S.tool}){ vec4 t=PT(13), q=PT(14); rY(p,q.x); rY(n,q.x); rX(p,t.w); rX(n,t.w); rZ(p,q.y); rZ(n,q.y); p+=t.xyz; }
  else {
  vec4 b0=PT(12);
  if(pt==2){ vec3 J=vec3(0.,${k(T.neck)},0.);
    if(sb>0&&sb<=${S.mouth}){ int fc=int(PT(14).z+.5); float g=fract(p.y/UU+.001); bool low=g>.55;
      if(sb==${S.eyes}) p.x+=b0.w*.5*UU;
      else if(sb==${S.lids}){ if(low) p.y-=float(fc&15)/15.*1.32*UU; }
      else if(sb==${S.brows}) p.y+=(float((fc>>8)&15)/15.-.5)*1.1*UU;
      else if(low) p.y+=(.4-1.5*float((fc>>4)&15)/15.)*UU; }
    else if(sb==${S.hat}&&b0.z>0.){ vec3 H=vec3(-.15,${k(54*w)},.1); p-=H; rX(p,-b0.z*.75); rX(n,-b0.z*.75); p+=H+vec3(-.06,.17,.09)*b0.z; }
    p-=J; p*=a2.w; rX(p,-a2.y); rX(n,-a2.y); rZ(p,a7.x); rZ(n,a7.x); rY(p,a2.z); rY(n,a2.z); p+=J; }
  else if(pt>=3&&pt<=6){ float sd=pt<=4?1.:-1.; vec4 A=pt<=4?PT(3):PT(4); if(pt==4||pt==6){ vec3 J=vec3(sd*${k(T.shX)},${k(T.el)},0.); p-=J; rX(p,A.z); rX(n,A.z); p+=J; } vec3 J=vec3(sd*${k(T.shX)},${k(T.shY)},0.); p-=J; rY(p,-sd*A.w); rY(n,-sd*A.w); rZ(p,sd*A.y); rZ(n,sd*A.y); rX(p,A.x); rX(n,A.x); p+=J; }
  else if(pt>=7&&pt<=10){ float sd=pt<=8?1.:-1., sp=sd*a6.x-a7.y/HIP; vec2 H=pt<=8?a5.xy:a5.zw;
    if(sb==${S.foot}){ vec3 J=vec3(0.,${k(T.ankle)},0.); float f=pt<=8?b0.x:b0.y; p-=J; rX(p,f); rX(n,f); p+=J; }
    if(pt==8||pt==10){ vec3 J=vec3(0.,${k(T.knee)},0.); p-=J; rX(p,-H.y); rX(n,-H.y); p+=J; } vec3 J=vec3(sd*${k(T.hipX)},HIP,0.); p-=J; rX(p,H.x); rX(n,H.x); rZ(p,sp); rZ(n,sp); p+=J; }
  else if(pt==11||pt==12){ float s=HIP-p.y, st=a7.z; if(s>0.){ float T=HIP-${k(T.knee)};
    // cloth over two legs: each side follows its own leg, more in front of the leg that goes forward and behind the one that stays back
    float sideL=smoothstep(-.12,.12,p.x), m=smoothstep(-.12,.12,p.z), fL=step(a5.z,a5.x), hF=max(a5.x,a5.z), hB=min(a5.x,a5.z), kF=mix(a5.w,a5.y,fL), kB=mix(a5.y,a5.w,fL), onF=mix(1.-sideL,sideL,fL);
    float g1=mix(hB*mix(1.,.45,onF),hF*mix(.4,1.,onF),m)*mix(.3,1.,st), kn=mix(kB,kF,m)*mix(.22,1.,st), hang=min(s/(T*2.),1.); g1=mix(g1,(a5.x+a5.z)*.5,st*.94); kn=mix(kn,(a5.y+a5.w)*.5,st*.94); /* on a seat it lies over both thighs as one piece and falls from the knees */ float lag=a7.w*hang; float g2=g1-kn+lag; g1+=lag*.5; if(st<.5&&pt==12){ g2=mix(g2,g1,.35); }
    float z=p.z*(p.z<0.?mix(1.,.45,st):mix(1.,.8,st)); vec3 q=vec3(p.x+a7.y*0.,-min(s,T),z), k=vec3(0.,-T,0.); if(s<=T){ rX(q,g1); rX(n,g1); } else { rX(k,g1); q=vec3(p.x,-(s-T),z); rX(q,g2); rX(n,g2); q+=k; } p=vec3(q.x-a7.y*hang,q.y+HIP,q.z); } }
  else if(pt==13){ vec3 J=vec3(${T.wheel.map(k)}); p-=J; rX(p,-a6.w); rX(n,-a6.w); p+=J; }
  float tk=pt>=1&&pt<=6?1.:pt==11||pt==12?smoothstep(HIP-.02,HIP+.11,p.y):0.;
  if(tk>0.){ vec3 J=vec3(0.,HIP,0.); p-=J; rX(p,-a1.z*tk); rX(n,-a1.z*tk); rZ(p,a2.x*tk); rZ(n,a2.x*tk); rY(p,a1.w*tk); rY(n,a1.w*tk); p+=J; }
  if(pt!=0&&pt!=13){ if(a6.y!=0.){ vec3 J=vec3(0.,HIP,0.); p-=J; rX(p,a6.y); rX(n,a6.y); p+=J; } p.y+=a1.y; p.x+=a7.y; }
  }
  float rm=floor(a1.x*.25); nbRow=int(rm); // people inside an opened house: 4 x room number + scale
  p*=a1.x-rm*4.; rY(p,a0.w); rY(n,a0.w); folkP=p+a0.xyz; folkN=n;
}
`,M=`
flat varying float vMelt; uniform float uNbPhase;
void nbMelt(){ if(vMelt>.5){ float h=fract(52.9829189*fract(dot(gl_FragCoord.xy+uNbPhase,vec2(.06711056,.00583715)))), k=vMelt; if(k<32.?h>=k/32.:h<(k-32.)/32.) discard; } }
`;function N(e,t){let n=e.makeVoxMat({}),r=n.onBeforeCompile,i=n.customProgramCacheKey.bind(n);n.vertexColors=!0;let o=e=>{Object.assign(e.uniforms,t),e.uniforms.uNbPhase=D,e.vertexShader=e.vertexShader.replace(`void main() {`,j+`
void main() {`).replace(`#include <batching_vertex>`,`#ifdef USE_BATCHING
mat4 batchingMatrix=mat4(1.);
#endif`).replace(`#include <project_vertex>`,`transformed=folkP;
#include <project_vertex>`),e.fragmentShader=e.fragmentShader.replace(`void main() {`,M+`
void main() {
nbMelt();`)};n.onBeforeCompile=(e,t)=>{r.call(n,e,t),o(e),e.vertexShader=e.vertexShader.replace(`#include <beginnormal_vertex>`,`nbPose(position,normal.xyz); vec3 objectNormal=folkN;
`).replace(`#include <color_vertex>`,``).replace(`#include <project_vertex>`,`{ int sl=(int(vdata.w+.5)>>4); vColor=sl==0?vec4(1.):vec4(texelFetch(uLook,ivec2(sl+nbSet*16,nbCid),0).rgb,1.); vInst=vec2(float(nbCid),-1.); vM.y=int(vdata.z+.5)&7; }
#include <project_vertex>`)},n.customProgramCacheKey=()=>`people|`+i();let c=new s({depthPacking:a});return c.onBeforeCompile=e=>{o(e),e.vertexShader=e.vertexShader.replace(`#include <common>`,`#include <common>
attribute vec4 vdata;`).replace(`#include <begin_vertex>`,`#include <begin_vertex>
nbPose(position,vec3(0.,1.,0.));`)},c.customProgramCacheKey=()=>`peopleDepth`,{mat:n,depth:c}}var P=null;function F(){if(P)return P;let e=b(),t=[],i=e=>Object.fromEntries(Object.entries(e).map(([e,n])=>(t.push(n),[e,t.length-1]))),a={fine:{cuts:i(e.cuts),heads:i(e.heads),hats:i(e.hats),bags:i(e.bags),props:i(e.props)},plain:Object.fromEntries(Object.entries(e.plain).map(([e,t])=>[e,i(t)])),mid:i(e.mid),midHats:i(e.midHats),midProps:i(e.midProps),far:i(e.far)},o=0,s=0;for(let e of t)o+=e.position.length/3,s+=e.index.length;let d=new Float32Array(o*3),f=new Int8Array(o*4),p=new Uint8Array(o*4),m=new Uint32Array(s),h=new Int32Array(t.length*2),g=0,_=0;t.forEach((e,t)=>{d.set(e.position,g*3),f.set(e.normal,g*4),p.set(e.vdata,g*4);for(let t=0;t<e.index.length;t++)m[_+t]=e.index[t]+g;h[t*2]=_,h[t*2+1]=e.index.length,g+=e.position.length/3,_+=e.index.length});let v=new l,x=function(){this.array=new this.array.constructor(0)};v.setAttribute(`position`,new r(d,3).onUpload(x)),v.setAttribute(`normal`,new r(f,4,!0).onUpload(x)),v.setAttribute(`vdata`,new r(p,4,!1).onUpload(x)),v.setIndex(new r(m,1).onUpload(x)),v.boundingBox=new n(new u(-1,0,-1),new u(1,3,1)),v.boundingSphere=new c(new u(0,1,0),2),y();for(let e of[a.fine,a.plain]){e.prop=new Int16Array(64).fill(-1);for(let[t,n]of Object.entries(E)){let r={satchel:``,toy:``,iceCream:`paper`,telescope:``,drum:``}[t]??t;r&&e.props[r]!==void 0&&(e.prop[n]=e.props[r])}}return P={geometry:v,range:h,G:a}}var I=new i,L=null;function R(e){if(!L){L=[];for(let e=0;e<16;e++)I.set(_[C(e)].color),L.push([I.r,I.g,I.b])}let t=new Float32Array(32*e*4),n=new d(t,32,e,o,m);return n.needsUpdate=!0,{tex:n,set(e,r){for(let n=1;n<16;n++)for(let i=0;i<2;i++){I.set((i?n===x.hat&&!r.hat?r.cols[x.hair]:r.midCols[n]:r.cols[n])||`#808080`);let a=(e*32+n+i*16)*4;t[a]=I.r/L[n][0],t[a+1]=I.g/L[n][1],t[a+2]=I.b/L[n][2],t[a+3]=1}n.needsUpdate=!0}}}function z(e){let t=new Float32Array(15*e*4),n=new d(t,15,e,o,m);return n.onUpdate=()=>n.sent=!0,n.needsUpdate=!0,{tex:n,data:t,send(t){t&&(n.image.height=n.sent?Math.min(e,t):e,n.needsUpdate=!0)}}}function B(e,t,n,i){let a=F(),o=new v(n,3,3,t),s=new l;s.setAttribute(`position`,new r(new Float32Array(9),3)),s.setAttribute(`normal`,new r(new Int8Array(12),4,!0)),s.setAttribute(`vdata`,new r(new Uint8Array(12),4)),s.setIndex([0,1,2]),o.addInstance(o.addGeometry(s)),o.geometry.dispose(),o.geometry=a.geometry,o._nbFree=!0,o._multiDrawBytesPerElement=4,o._visibilityChanged=!1,o.name=i,o.frustumCulled=!1,o.castShadow=!1,o.receiveShadow=!0,o.raycast=()=>{},o.userData.dynamic=!0,o.visible=!1;let c=o._indirectTexture.image.data,u=o._multiDrawStarts,d=o._multiDrawCounts,f={mesh:o,n:0,begin(){f.n=0},draw(e,t){e===void 0||e<0||f.n>=n||(u[f.n]=a.range[e*2]*4,d[f.n]=a.range[e*2+1],c[f.n++]=t)},end(){o.visible=f.n>0,f.n&&(o._indirectTexture.needsUpdate=!0)}};return o.onBeforeRender=()=>{o._multiDrawCount=f.n,o._nbDone=!0},o.onBeforeShadow=()=>{o._multiDrawCount=0},e.scene.add(o),f}function V(e,n,r,i,a,o=null){let s=F(),c=new h;c.setIndex(s.geometry.index);for(let e of[`position`,`normal`,`vdata`])c.setAttribute(e,s.geometry.getAttribute(e));let l=new p(new Float32Array(r),1).setUsage(t);c.setAttribute(`aRow`,l),c.setDrawRange(s.range[n*2],s.range[n*2+1]),c.boundingBox=s.geometry.boundingBox,c.boundingSphere=s.geometry.boundingSphere,c.instanceCount=0;let u=new f(c,i);u.name=a,u.frustumCulled=!1,u.raycast=()=>{},u.userData.farShadow=!1,u.userData.dynamic=!0,u.castShadow=!!o,u.receiveShadow=!o,u.visible=!1;let d=l.array,m={m:u,n:0,begin(){m.n=0},push(e){m.n<r&&(d[m.n++]=e)},end(){l.clearUpdateRanges(),u.visible=m.n>0,m.n&&(l.addUpdateRange(0,m.n),l.needsUpdate=!0,o||(c.instanceCount=m.n))}};return o&&(u.customDepthMaterial=o,u.onBeforeRender=()=>{c.instanceCount=0},u.onBeforeShadow=()=>{c.instanceCount=m.n}),e.scene.add(u),m}var H=null;function U(e,t,n,r,i){let{G:a}=F();H||=new g({colorWrite:!1,depthWrite:!1});let o=t.map(t=>V(e,a.far[t]??a.mid[t]??a.midHats[t],n,H,i+`-shadow-`+t,r)),s=Object.fromEntries(t.map((e,t)=>[e,o[t]]));return{begin(){for(let e of o)e.begin()},push(e,t){s[e]?.push(t)},end(){for(let e of o)e.end()}}}var W=e=>/^(dress|blouse|maid|gown|lass)$/.test(e.mid),G=[13,36,125];function K(e,t,n,r,i,a,o,s){let{G:c}=F(),l=r+4096*i;if(n<2){let r=n?c.plain:c.fine;e.draw(r.cuts[t.cut]??r.cuts.waist,l),e.draw(r.heads[t.head]??r.heads.short,l),a&1&&t.hat&&e.draw(r.hats[t.hat],l),a&2&&(t.bag&&e.draw(r.bags[t.bag],l),t.gear&&e.draw(r.bags[t.gear],l)),o&&e.draw(r.prop[o],l),s&&e.draw(s===1?r.props.umbrella:r.props.parasol,l)}else l+=A,n===2?(e.draw(c.mid[t.mid]??c.mid.plain,l),a&1&&t.midHat&&e.draw(c.midHats[t.midHat],l),o&&e.draw(c.plain.prop[o],l)):e.draw(W(t)?c.far.dress:c.far.man,l),s&&e.draw(s===1?c.midProps.umbrella:c.midProps.parasol,l)}export{R as a,N as c,z as d,F as f,W as i,U as l,A as n,B as o,K as r,V as s,G as t,O as u};