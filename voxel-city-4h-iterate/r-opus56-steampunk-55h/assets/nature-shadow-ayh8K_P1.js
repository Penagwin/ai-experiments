import{as as e,bo as t,ja as n,yo as r}from"./index-DfDCcu97.js";import{i}from"./core-casters-cvQdPZvN.js";var a=e({shadowOnlyBatch:()=>o});function o(e,a,o,c=null){let l=new r({side:2});l.shadowSide=2;let u=new n(e,a,o,l),d=u.onBeforeRender;if(c){let e=i(new t({side:2})),n=s(c.G);Object.defineProperty(u,"customDepthMaterial",{get:()=>c.sys.render?.suns?.[0].shadow.needsUpdate?n:e,set(){}})}return u.onBeforeRender=function(){this._multiDrawCount=0},u.onBeforeShadow=function(e,t,n,r,i,a){d.call(this,e,null,r,i,a)},u.castShadow=!0,u.receiveShadow=!1,u.frustumCulled=!1,u.sortObjects=!1,u.perObjectFrustumCulled=!0,u}function s(e){let n=new t({side:2});return n.onBeforeCompile=t=>{Object.assign(t.uniforms,{uSunDir:e.uSunDir,uTime:e.uTime,uWind:e.uWind});let n=(e,n,r)=>{t[e].includes(n)||console.warn(`nature-shadow: the depth material has changed:`,n),t[e]=t[e].replace(n,r)};n(`vertexShader`,`#include <common>`,`#include <common>
varying vec3 vFl; uniform vec3 uSunDir, uWind; uniform float uTime;`),n(`vertexShader`,`#include <project_vertex>`,`#include <project_vertex>
      #ifdef USE_BATCHING
      { vec3 o=batchingMatrix[3].xyz, p=mat3(batchingMatrix)*transformed, a=normalize(cross(vec3(0.,1.,0.),uSunDir)+1e-4), b=cross(uSunDir,a); float w=.02+.012*min(length(uWind.xz),9.);
        vFl=vec3(dot(p,a)+o.x*3.1+w*sin(uTime*1.3+o.x), dot(p,b)+o.z*2.3+w*sin(uTime*1.7+o.z*1.7), step(.75,length(transformed.xz))); }
      #else
      vFl=vec3(0.);
      #endif`),n(`fragmentShader`,`void main() {`,`varying vec3 vFl; vec3 fH(vec2 p){ vec3 q=fract(p.xyx*vec3(.1031,.1030,.0973)); q+=dot(q,q.yzx+33.33); return fract((q.xxy+q.yzz)*q.zyx); }
      void main() {
      if(vFl.z>.99){ vec2 f=fwidth(vFl.xy); float t=max(f.x,f.y); if(t<.09){ // round gaps of a hand's to an arm's width, in clusters
        float open=0.; for(int k=0;k<2;k++){ vec2 g=vFl.xy/(k==0?.62:.34)+float(k)*17.3, c=floor(g); vec3 h=fH(c), l=fH(floor(c*.34)+91.); float r=(k==0?.44:.40)*sqrt(h.z)*step(.35,l.x); open=max(open,step(length(fract(g)-.5-(h.xy-.5)*.5),r*(1.-smoothstep(.045,.09,t)))); }
        if(open>.5) discard; } }`)},n.customProgramCacheKey=()=>`flora-flecks`,n}export{o as n,a as t};