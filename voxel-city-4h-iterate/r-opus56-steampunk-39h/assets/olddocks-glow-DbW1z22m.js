import{Ki as e,Mi as t,_a as n,ji as r,li as i}from"./index-Dfha2AmL.js";function a(a,o){let s=a.quality?.tier===`low`?0:o.length;if(!s)return null;let c=new Float32Array(s*4),l=new Float32Array(s*4);o.forEach((e,t)=>{c.set([e.x,e.y,e.z,e.w||1],t*4),l.set([e.r,e.g,e.b,t*.618%1],t*4)});let u=new t;u.setAttribute(`position`,new i(new Float32Array([-1,0,0,1,0,0,1,1,0,-1,1,0]),3)),u.setIndex([0,1,2,0,2,3]),u.setAttribute(`aAt`,new r(c,4)),u.setAttribute(`aHow`,new r(l,4)),u.instanceCount=s;let d={uK:{value:0},uTime:a.G.uTime},f=new e(u,new n({transparent:!0,depthWrite:!1,side:2,blending:2,uniforms:d,vertexShader:`attribute vec4 aAt, aHow; varying vec3 vU; varying vec4 vC;
void main(){ vec3 d=aAt.xyz-cameraPosition; float l=length(d.xz); vec2 s=vec2(-d.z,d.x)/max(l,.1); float w=(.55+1.5*position.y)*aAt.w*(1.+l*.0012);
  vec3 p=aAt.xyz+vec3(s.x,0.,s.y)*position.x*w; p.y-=position.y*(19.+l*.012)*(.8+.4*aHow.w);
  // seen from above the mirror lies flat: the streak gets short and faint
  float up=abs(d.y)/max(length(d),1.); vU=vec3(position.xy,aHow.w); vC=vec4(aHow.rgb,(1.-smoothstep(.25,.7,up))*smoothstep(22.,70.,l)*(1.-smoothstep(620.,1100.,l))); gl_Position=projectionMatrix*viewMatrix*vec4(p,1.); }`,fragmentShader:`varying vec3 vU; varying vec4 vC; uniform float uTime,uK;
float h1(float n){ return fract(sin(n*12.9898)*43758.5453); }
float n1(float x){ float i=floor(x), f=fract(x); f=f*f*(3.-2.*f); return mix(h1(i),h1(i+1.),f); }
void main(){ float y=vU.y, x=vU.x+(n1(y*14.+vU.z*50.-uTime*.7)-.5)*.9*y; float q=max(0.,1.-x*x); float a=q*q*smoothstep(0.,.05,y)*pow(1.-y,1.7);
  float bar=n1(y*34.+vU.z*90.+uTime*.55)*.65+n1(y*71.-uTime*.9+vU.z*31.)*.35; a*=mix(1.,smoothstep(.36,.7,bar)*1.5,smoothstep(.02,.3,y));
  gl_FragColor=vec4(vC.rgb*(a*vC.a*uK),1.);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}`}));return f.name=`olddocks-glow`,f.frustumCulled=!1,f.renderOrder=1141,f.castShadow=f.receiveShadow=!1,f.userData.dynamic=!0,f.visible=!1,a.scene.add(f),{mesh:f,frame(e){let t=a.weather,n=e<1e3?(a.G.uLampLevel?.value||0)*(.5+.5*Math.min(1,(t?.fog||0)*1.5))*(1-.5*(t?.storm||0)):0;d.uK.value=n*.8,f.visible=n>.02}}}export{a as createGlow};