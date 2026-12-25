import{$a as e,Ei as t,ma as n,pa as r}from"./index-BLVO9Ont.js";var i=e({shadowOnlyBatch:()=>a});function a(e,i,a,s=null){let c=new r({side:2});c.shadowSide=2;let l=new t(e,i,a,c),u=l.onBeforeRender;if(s){let e=new n({side:2}),t=o(s.G);Object.defineProperty(l,"customDepthMaterial",{get:()=>s.sys.render?.suns?.[0].shadow.needsUpdate?t:e,set(){}})}return l.onBeforeRender=function(){this._multiDrawCount=0},l.onBeforeShadow=function(e,t,n,r,i,a){u.call(this,e,null,r,i,a)},l.castShadow=!0,l.receiveShadow=!1,l.frustumCulled=!1,l.sortObjects=!1,l.perObjectFrustumCulled=!0,l}function o(e){let t=new n({side:2});return t.onBeforeCompile=t=>{Object.assign(t.uniforms,{uSunDir:e.uSunDir,uTime:e.uTime,uWind:e.uWind});let n=(e,n,r)=>{t[e].includes(n)||console.warn(`nature-shadow: the depth material has changed:`,n),t[e]=t[e].replace(n,r)};n(`vertexShader`,`#include <common>`,`#include <common>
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
        if(open>.5) discard; } }`)},t.customProgramCacheKey=()=>`flora-flecks`,t}export{a as n,i as t};