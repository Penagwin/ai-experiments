import{$n as e,An as t,Gt as n,Jt as r,Pt as i,Qn as a,_n as o,gn as s,or as c,qt as l,tr as u}from"./index-q0c1cnM9.js";import{n as d,r as f}from"./vapour-mYYOfF0d.js";var p=15;function m(m,h){if(!h.length)return null;let g=m.G,_=new i(4711),v=m.quality.tier===`low`,y=[],b=[],x=[],S=new l,C=new c,w=(e,t,n,r,i,a,o,s)=>{y.push(e.x,e.y,e.z,t),b.push(n,r,i,e.life),x.push(a,o,s)};for(let e of h){let t=Math.hypot(e.vx,e.vz),n=e.vy<1,r=v?1:n?2:3,i=Math.ceil(e.life*p),a=-e.vz/(t||1),o=e.vx/(t||1);for(let t=0;t<r;t++){let s=_.next(),c=(t-(r-1)/2)*(n?.24:.17)+(_.next()-.5)*.06,l=1+(_.next()-.5)*.07;for(let t=0;t<i;t++)w(e,s,e.vx*l+a*c,e.vy*(2-l),e.vz*l+o*c,0,t,(n?.15:.075)*(.85+.3*_.next())*(v?1.7:1))}for(let t=0;t<(v?3:8);t++)w(e,_.next(),e.vx,e.vy,e.vz,1,t,.055+.04*_.next());for(let t=0;t<(v?2:6);t++)w(e,_.next(),e.vx,e.vy,e.vz,2,t,.12+.16*_.next());S.expandByPoint(C.set(e.x,e.y,e.z)).expandByPoint(C.set(e.x+e.vx*e.life,e.y+e.vy*e.life-4.9*e.life**2,e.z+e.vz*e.life))}let T=new o,E=new r(1,1,1);T.index=E.index,T.setAttribute(`position`,E.attributes.position),T.setAttribute(`normal`,E.attributes.normal),T.setAttribute(`aA`,new s(new Float32Array(y),4)),T.setAttribute(`aB`,new s(new Float32Array(b),4)),T.setAttribute(`aC`,new s(new Float32Array(x),3)),T.instanceCount=y.length/4,T.boundingBox=S.expandByScalar(2.5),T.boundingSphere=S.getBoundingSphere(new e);let D=new a({fog:!0,uniforms:{...u.clone(n.fog),uTime:g.uTime,uSunDir:g.uSunDir,uSunColor:g.uSunColor,uWindJ:g.uWind,tLampA:g.tLampA,tLampB:g.tLampB,uLampRect:g.uLampRect,...m.vapour.light},vertexShader:`#include <common>
#include <fog_pars_vertex>
attribute vec4 aA,aB; attribute vec3 aC; uniform float uTime; uniform vec3 uWindJ; varying vec3 vN,vLamp; varying vec4 vK; varying vec2 vQ;
${f}${d}
float h1(float a){ return fract(sin(a*12.9898)*43758.5453); }
vec3 way(float t){ return aA.xyz+aB.xyz*t-vec3(0.,4.9*t*t,0.); }
void main(){ // aA nozzle, seed | aB speed, seconds in the air | aC what (0 rope, 1 drop, 2 foam), number, thickness
  vec3 c, X, Y, Z, s; float k=1., n1, len=1.; float far=distance(cameraPosition,aA.xyz)*.0008;
  if(aC.x<.5){
    float ph=uTime*${p}.+aA.w*37., fr=fract(ph), id=mod(floor(ph)-aC.y,4096.); n1=h1(id*.731+aA.w*91.7); float n2=h1(id*1.37+aA.w*31.), pulse=1.+.05*sin(id*.35+aA.w*9.);
    float t0=min((aC.y+fr)/${p}.,aB.w), t1=min(t0+1.06/${p}.,aB.w); k=t0/aB.w; float tear=smoothstep(.42,.95,k+(n1-.5)*.3);
    vec3 a=way(t0*pulse), b=way(t1*pulse); t1=mix(t1,mix(t0,t1,.35+.5*n2),tear); b=mix(a,b,mix(1.,.45+.5*n2,tear)); c=(a+b)*.5; Y=b-a; len=length(Y); Y=len>1e-4?Y/len:vec3(0.,1.,0.);
    c+=(vec3(n1,h1(id*2.1),n2)-.5)*vec3(.22,.1,.22)*tear*k+vec3(uWindJ.x,0.,uWindJ.z)*.05*k*k; float w=aC.z*mix(.8+.35*k,.55+.7*n1,tear)*step(.002,t1-t0); s=vec3(max(w,far),len,max(w,far));
  } else {
    vec3 e=way(aB.w); float T=.34+.22*aA.w, q=uTime/T+aA.w*13.+aC.y*.37, f=fract(q), id=mod(floor(q),997.); n1=h1(id+aA.w*77.); float an=6.283*h1(id*1.7+aC.y+aA.w*5.), sp=.25+.75*h1(id*2.3+aC.y*3.); Y=vec3(0.,1.,0.);
    if(aC.x<1.5){ float t=f*T; c=e+vec3(cos(an)*sp,1.5+1.1*n1,sin(an)*sp)*t-vec3(0.,4.9*t*t,0.); s=vec3(max(aC.z,far)*(1.-smoothstep(.8,1.,f))); }
    else { c=e+vec3(cos(an)*sp*.34,.015+.02*aA.w,sin(an)*sp*.34); s=vec3(1.,.22,1.)*aC.z*sin(f*3.1416)*1.2; }
  }
  X=normalize(cross(Y,vec3(.31,.17,.93))); Z=cross(X,Y); if(aC.x>1.5){ X=vec3(1.,0.,0.); Z=vec3(0.,0.,1.); }
  vec3 p=c+X*(position.x*s.x)+Y*(position.y*s.y)+Z*(position.z*s.z); vN=X*normal.x+Y*normal.y+Z*normal.z; vK=vec4(k,n1,aC.x,sunAt(c+vec3(0.,.3,0.))); vQ=vec2(position.x+position.z,position.y*s.y); vLamp=lampAt(c);
  vec4 mvPosition=viewMatrix*vec4(p,1.); gl_Position=projectionMatrix*mvPosition;
  #include <fog_vertex>
}`,fragmentShader:`#include <common>
#include <fog_pars_fragment>
uniform vec3 uSunDir,uSunColor; varying vec3 vN,vLamp; varying vec4 vK; varying vec2 vQ;
void main(){ vec3 n=normalize(vN), v=normalize(vNbW-cameraPosition); float foam=vK.z>.5?.92:clamp(.1+smoothstep(.1,.75,vK.x)*.75+(vK.y-.5)*.4,0.,1.);
  vec3 alb=mix(vec3(.24,.46,.50),vec3(.93,.97,.98),foam); float mu=max(dot(v,uAtm[0].xyz),0.), nl=max(dot(n,uSunDir),0.);
  vec3 col=alb*(nbAmbient(normalize(n+vec3(0.,.5,0.)))*.9+uSunColor*(vK.w*(nl*.95+.28+pow(mu,6.)*1.4))+vLamp*(.42-.16*n.y));
  col+=nbSky(reflect(v,n))*(.34*(1.-foam)+.06)+uSunColor*(vK.w*pow(max(dot(reflect(v,n),uSunDir),0.),40.)*2.);
  gl_FragColor=vec4(col,1.);
  #include <fog_fragment>
}`}),O=new t(T,D);return O.name=`fountain-jets`,O.castShadow=O.receiveShadow=!1,O}export{m as createJets};