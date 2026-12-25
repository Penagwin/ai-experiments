import{Di as e,Ja as t,La as n,Qi as r,Ti as i,Va as a,Zi as o,fa as s,ki as c,za as l}from"./index-BLVO9Ont.js";import{n as u,r as d}from"./vapour-BsI2zVbQ.js";var f=12,p=74,m=16,h=2,g=106;function _(_,v){if(!v.length)return null;let y=_.G,b=v.length,x=new Float32Array(b*4),S=new Float32Array(b*4),C=new e,w=new t;v.forEach((e,t)=>{x.set([e.x,e.y,e.z,t*.618%1+.01],t*4),S.set([e.vx,e.vy,e.vz,e.life],t*4),C.expandByPoint(w.set(e.x,e.y+Math.max(0,e.vy)**2/19.6,e.z)).expandByPoint(w.set(e.x+e.vx*e.life,e.y+e.vy*e.life-4.9*e.life**2,e.z+e.vz*e.life))});let T=new r;T.setIndex([0,1,2,2,1,3]),T.setAttribute(`position`,new c(new Float32Array([-1,0,0,1,0,0,-1,1,0,1,1,0]),3)),T.setAttribute(`aA`,new o(x,4,!1,g)),T.setAttribute(`aB`,new o(S,4,!1,g)),T.instanceCount=b*g,T.boundingBox=C.expandByScalar(1.6),T.boundingSphere=C.getBoundingSphere(new l);let E=new n({fog:!0,transparent:!0,depthWrite:!1,side:2,blending:5,blendSrc:204,blendDst:205,blendSrcAlpha:200,blendDstAlpha:201,uniforms:{...a.clone(i.fog),uTime:y.uTime,uSunDir:y.uSunDir,uSunColor:y.uSunColor,uWindJ:y.uWind,tLampA:y.tLampA,tLampB:y.tLampB,uLampRect:y.uLampRect,..._.vapour.light},vertexShader:`#include <common>
#include <fog_pars_vertex>
attribute vec4 aA,aB; uniform float uTime; uniform vec3 uWindJ; varying vec3 vX,vF,vLamp; varying vec4 vK; varying vec2 vQ; flat varying vec2 vS;
${d}${u}
float h1(float a){ return fract(sin(a*12.9898)*43758.5453); }
void main(){ // aA nozzle, seed | aB speed, seconds in the air
  int kind=0, i=gl_InstanceID%${g}; if(i>=${f}){ i-=${f}; kind=1; if(i>=${p}){ i-=${p}; kind=2; if(i>=${m}){ i-=${m}; kind=3; if(i>=${h}){ i-=${h}; kind=4; } } } }
  float s=aA.w, u=position.x, v=position.y, fi=float(i)+s*57., life=aB.w, spill=step(aB.y,1.), k=0., a=1., foam=1., wd=.03; vec3 c, X, Y=vec3(0.,1.,0.), P, wind=vec3(uWindJ.x,0.,uWindJ.z)*.045, side=normalize(vec3(-aB.z,0.,aB.x)+1e-5), eye=cameraPosition-aA.xyz; float dist=length(eye), px=dist*.00075;
  if(kind==0){ // the rope: each corner knows its own place on the arc, so the pieces join without a seam
    float t=(float(i)+v)/${f}.*life*mix(.80,.92,spill); k=t/life; c=aA.xyz+aB.xyz*t-vec3(0.,4.9*t*t,0.)+wind*k*k+side*sin(t*17.-uTime*9.+s*40.)*.02*k; Y=normalize(aB.xyz-vec3(0.,9.8*t,0.)); X=normalize(cross(Y,cameraPosition-c)+1e-6);
    wd=mix(mix(.045,.115,k),mix(.20,.17,k),spill); float w=max(wd,px); a=min(1.,wd/w+.25); P=c+X*u*w; foam=k; vQ=vec2(u,t);
  } else if(kind==1){ // drops: they leave the rope a little off its way and faster or slower, and a new one follows as soon as one has landed
    float q=uTime/life*(.94+.12*h1(fi*3.1))+h1(fi*1.7), t=fract(q)*life, id=floor(q); vec3 r=vec3(h1(fi+id*.37),h1(fi*1.3+id*.71),h1(fi*2.1+id*.53))-.5; k=t/life;
    vec3 vel=aB.xyz*(1.+r.y*.13)+side*r.x*mix(.55,1.35,spill)+vec3(0.,r.z*.35,0.); c=aA.xyz+vel*t-vec3(0.,4.9*t*t,0.)+wind*k*k+side*r.x*spill*.22; vec3 V=vel-vec3(0.,9.8*t,0.); float sp=length(V);
    Y=V/sp; X=normalize(cross(Y,cameraPosition-c)+1e-6); wd=mix(.011,.027,fract(r.x*7.+r.z*3.+1.))*smoothstep(.04,.45,k+r.y*.3+spill*.2); float w=max(wd,px*.8); a=min(1.,wd/w+.1); P=c+X*u*w+Y*(v-.5)*(w*2.+sp*.011); foam=.55+r.y; vQ=vec2(u,v*2.-1.);
  } else {
    vec3 e=aA.xyz+aB.xyz*life-vec3(0.,4.9*life*life,0.)+wind; k=1.;
    if(kind==2){ float T=.30+.24*h1(fi), q=uTime/T+h1(fi*3.3), t=fract(q)*T, id=floor(q), an=6.2832*h1(fi+id*.61), n=h1(fi*1.9+id*.47), sp=.25+.8*h1(fi*2.7+id*.83); vec3 vel=vec3(cos(an)*sp,1.2+1.7*n,sin(an)*sp); c=e+vel*t-vec3(0.,4.9*t*t,0.); vec3 V=vel-vec3(0.,9.8*t,0.); Y=normalize(V); X=normalize(cross(Y,cameraPosition-c)+1e-6);
      wd=mix(.010,.024,n)*(1.-smoothstep(.85,1.,t/T)); float w=max(wd,px*.8); a=min(1.,wd/w+.1); P=c+X*u*w+Y*(v-.5)*(w*2.+length(V)*.011); foam=.4+.6*n; vQ=vec2(u,v*2.-1.); }
    else if(kind==3){ float q=uTime*.8+float(i)*.5+s*3., f=fract(q); X=vec3(1.,0.,0.); Y=vec3(0.,1.,0.); float R=mix(.18,.78,f); c=e; P=e+vec3(u*R,.025+.004*float(i),(v*2.-1.)*R); a=(1.-f)*(1.-f); foam=f; vQ=vec2(u,v*2.-1.); }
    else { float q=uTime*.32+float(i)*.5+s*5., f=fract(q); float R=mix(.22,.75,f); c=e+vec3((h1(fi+floor(q))-.5)*.5,.10+.55*f,(h1(fi*2.+floor(q))-.5)*.5)+wind*f*3.; vec3 F=normalize(cameraPosition-c); X=normalize(cross(vec3(0.,1.,0.),F)); Y=cross(F,X); P=c+X*u*R+Y*(v*2.-1.)*R*.8; a=sin(f*3.1416)*smoothstep(1.2,3.5,dist); foam=f; vQ=vec2(u,v*2.-1.); }
  }
  vX=X; vF=normalize(cameraPosition-c); vK=vec4(k,a,foam,sunAt(c+vec3(0.,.3,0.))); vS=vec2(float(kind),s*57.+float(i)); vLamp=lampAt(c);
  vec4 mvPosition=viewMatrix*vec4(P,1.); gl_Position=projectionMatrix*mvPosition;
  #include <fog_vertex>
}`,fragmentShader:`#include <common>
#include <fog_pars_fragment>
uniform float uTime; uniform vec3 uSunDir,uSunColor; varying vec3 vX,vF,vLamp; varying vec4 vK; varying vec2 vQ; flat varying vec2 vS;
float h2(vec2 p){ p=fract(p*vec2(.1031,.1030)); p+=dot(p,p.yx+33.33); return fract((p.x+p.y)*p.x); }
void main(){ float a=vK.y, foam=saturate(vK.z), u=vQ.x; vec3 v=normalize(vNbW-cameraPosition), n;
  if(vS.x<.5){ // the rope: streaks run down it, and it tears open towards the end
    n=normalize(vX*u*.92+vF*sqrt(max(0.,1.-u*u*.85))); float n1=h2(vec2(floor(u*3.+3.),floor((vQ.y-uTime)*34.))+17.), n2=h2(vec2(floor(u*2.+2.)+9.,floor((vQ.y-uTime)*13.))); float tear=smoothstep(.10,.95,vK.x);
    if(n1*.55+n2*.45<tear*1.05-.12) discard; foam=saturate(tear*.9+(n1-.5)*.5); a*=mix(.62,.90,foam)*(1.-.35*smoothstep(.6,1.,abs(u)))+.25*u*u; }
  else if(vS.x<2.5){ n=normalize(vX*u*.8+vF*.6+vec3(0.,-vQ.y*.5,0.)); a*=.92; foam=saturate(foam*.6+.25); }
  else if(vS.x<3.5){ vec2 q=(floor(vQ*13.)+.5)/13.; float r=length(q); a*=.55*smoothstep(.20,.0,abs(r-.82))*step(r,1.)*(.5+.8*h2(q*41.+vS.y)); n=vec3(0.,1.,0.); if(a<.01) discard; }
  else { vec2 q=(floor(vQ*11.)+.5)/11.; float r=length(q); a*=.20*smoothstep(1.,.15,r)*(.55+.9*h2(q*29.+vS.y)); n=vF; foam=1.; if(a<.006) discard; }
  vec3 alb=mix(vec3(.30,.54,.58),vec3(.93,.97,.98),foam); float mu=max(dot(v,uAtm[0].xyz),0.), nl=max(dot(n,uSunDir),0.);
  vec3 col=alb*(nbAmbient(normalize(n+vec3(0.,.6,0.)))*.95+uSunColor*(vK.w*(nl*.75+.34+pow(mu,6.)*2.2))+vLamp*.5);
  if(vS.x<2.5){ vec3 r=reflect(v,n); float fr=.08+.6*pow(1.-max(dot(-v,n),0.),3.); col=mix(col,nbSky(r),fr)+uSunColor*(vK.w*pow(max(dot(r,uSunDir),0.),50.)*3.); }
  gl_FragColor=vec4(col,saturate(a));
  #include <fog_fragment>
}`}),D=new s(T,E);return D.name=`fountain-jets`,D.castShadow=D.receiveShadow=!1,D.renderOrder=4,D}export{_ as createJets};