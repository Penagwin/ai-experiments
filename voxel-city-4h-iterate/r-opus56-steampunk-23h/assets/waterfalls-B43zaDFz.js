import{Cn as e,Ht as t,Ln as n,Qt as r,Vt as i,Yt as a,br as o,hr as s,lr as c,nn as l,or as u,sr as d,wn as f}from"./index-C-m_hp0I.js";import{r as p}from"./vapour-CYc3OpcT.js";var m=o({createFalls:()=>g}),h=24;function g(o,m,g){let _=o.G,v=new i(808),y={low:.6,med:.8}[o.quality.tier]||1,b=new Float32Array(150),x=[];for(let e=0;e<=h;e++)b.set([-1,e/h,0,1,e/h,0],e*6),e<h&&x.push(e*2,e*2+1,e*2+2,e*2+2,e*2+1,e*2+3);let S=new l(b,3),C=new l(new Uint16Array(x),1),w=new u({fog:!0,transparent:!0,depthWrite:!1,side:2,blending:5,blendSrc:204,blendDst:205,blendSrcAlpha:200,blendDstAlpha:201,uniforms:{...c.clone(r.fog),uTime:_.uTime,uSunDir:_.uSunDir,uSunColor:_.uSunColor,uIceF:g,uWindF:_.uWind,tCNoise:_.tCNoise,uLen:{value:95},uHalf:{value:1},...o.vapour.light,uGlowF:{value:0}},vertexShader:`#include <common>
#include <fog_pars_vertex>
attribute vec4 aA,aB,aC; uniform float uTime,uLen,uHalf; uniform vec3 uWindF; varying vec3 vN; varying vec4 vK; varying vec4 vQ;
${p}
void main(){ // aA lip x y z, seed | aB direction x z, layer 0..1 (2: a veil of spray), pace | aC half width, speed over the lip, place across -1..1, strength 0..1
 float s=aA.w, veil=step(1.5,aB.z), lay=min(aB.z,1.), T=(sqrt(.09+12.6*uLen)-.3)/6.3, t=position.y*T, y=.3*t+3.15*t*t, k=y/uLen;
 vec2 dir=aB.xy, sd=vec2(-dir.y,dir.x); float w=aC.x*mix(1.+.45*k,.5+1.1*k,veil);
 float far=aC.y*t*(1.-.22*k)+lay*1.1+aC.w*.5*smoothstep(.0,.1,k)+sin(k*9.+s*40.-uTime*.8)*.35*k, side=aC.z*uHalf*.18*k*k+sin(k*7.+s*60.-uTime*1.1)*.8*k;
 vec3 c=aA.xyz; c.xz+=dir*far+sd*side+uWindF.xz*1.15*k*k; c.y-=y; c.y+=.05*sin(uTime*3.+s*40.)*(1.-smoothstep(0.,.5,t));
 vec3 S=vec3(sd.x,0.,sd.y), Y=normalize(vec3(dir.x*aC.y,-(.3+6.3*t),dir.y*aC.y)), X=cross(Y,cameraPosition-c); X*=(dot(X,S)<0.?-1.:1.)/max(length(X),1e-4); X=normalize(mix(S,X,smoothstep(.0,.10,k))+1e-5); // a closed sheet over the lip, round strings further down
 vec3 p=c+X*position.x*w;
 vN=vec3(dir.x,.25+.5*(1.-smoothstep(0.,.08,k)),dir.y)+X*position.x*.5; vK=vec4(k,mix(.50,1.,lay),aC.w,sunAt(c+vec3(dir.x,0.,dir.y)*1.5)); vQ=vec4(position.x*w+s*173.,position.x,t/aB.w,veil);
 vec4 mvPosition=viewMatrix*vec4(p,1.); gl_Position=projectionMatrix*mvPosition;
 #include <fog_vertex>
}`,fragmentShader:`#include <common>
#include <fog_pars_fragment>
uniform sampler2D tCNoise; uniform vec3 uSunDir,uSunColor; uniform float uTime,uIceF,uGlowF; varying vec3 vN; varying vec4 vK; varying vec4 vQ;
float run(float f){ return fract(uTime*f)-vQ.z*f; } // the water keeps its pattern while it falls: seconds since it left the lip, not metres, so everything stretches on the way down
void main(){ float k=vK.x, u=vQ.y, a, foam, body;
 if(vQ.w>.5){ body=texture2D(tCNoise,vec2(vQ.x*.055,run(.11))).r*.6+texture2D(tCNoise,vec2(vQ.x*.13,run(.27))).r*.4; float e=1.-u*u; a=e*e*smoothstep(.22,.85,k)*(1.-smoothstep(.93,1.,k))*smoothstep(.25,.8,body)*.5; foam=1.; }
 else {
  float cx=vQ.x*8., fw=max(fwidth(cx),1e-4), x=(floor(cx-.5)+.5+clamp((fract(cx-.5)-.5)/fw+.5,0.,1.))*.125; // threads an eighth of a metre wide, their edges one pixel soft
  float n1=texture2D(tCNoise,vec2(x*.091,run(.80))).b, n2=texture2D(tCNoise,vec2(x*.137+.37,run(1.9))).b, dr=texture2D(tCNoise,vec2(vQ.x*.037,run(.24))).a; body=n1*.55+n2*.45;
  float open=mix(-.30,.64,smoothstep(.02,.85,k))-.10*vK.z, thread=smoothstep(open,open+.30,body), near=smoothstep(open-.30,open+.05,body);
  float edge=1.-smoothstep(.40,1.,abs(u)+(n2-.5)*.7); edge=mix(1.,edge,smoothstep(.0,.10,k));
  a=max(thread*mix(.94,.62,k),near*smoothstep(.60,.78,dr)*smoothstep(.12,.45,k)*.85)*edge*(1.-smoothstep(.86,1.,k)); foam=saturate(smoothstep(.01,.42,k)*.62+(body-.5)*1.5+.10*vK.z); }
 if(a<.004) discard;
 // dark glass at the lip, white only where the air has got into it; the strings behind lie in the shade of those in front
 vec3 n=normalize(vN), alb=mix(vec3(.035,.17,.20),vec3(.80,.88,.90),foam); alb=mix(alb,vec3(.80,.88,.96),uIceF*.5); alb*=vK.y*(.78+.44*body);
 vec3 v=normalize(vNbW-cameraPosition); float mu=max(dot(v,uAtm[0].xyz),0.), nl=max(dot(n,uSunDir),0.);
 vec3 col=alb*(nbAmbient(normalize(n+vec3(0.,.5,0.)))*1.05+uSunColor*(vK.w*(nl*.72+.22*foam+pow(mu,6.)*1.3*foam))); // (thin water lets the light through)
 vec3 r=reflect(v,normalize(n+vec3(0.,(body-.5)*.6,0.))); col+=nbSky(r)*(.05+.40*pow(1.-abs(dot(v,n)),3.))*(1.-foam)*vK.y;
 if(uGlowF>0.) col=mix(col*vec3(.35,.95,.9),mix(vec3(.12,.85,.78),vec3(.45,.35,.95),smoothstep(.60,.72,body))*uGlowF,.75*(1.-k*.7)); gl_FragColor=vec4(col,saturate(a));
 #include <fog_fragment>
}`}),T=0;for(let r of m){let i=[],c=[],l=[],u=(r.culvert?.6:1.15)/y,p=r.w*(r.culvert?.62:.97),m=Math.max(3,Math.round(p/u)),h=-r.dir[1],g=r.dir[0],_=r.culvert?1.5:1.2,b=(e,t,n,a,o,s)=>{i.push(r.x+h*e-r.dir[0]*_,r.y+(r.culvert?.3-t*.35:.2-t*.12),r.z+g*e-r.dir[1]*_,v.next()),c.push(r.dir[0],r.dir[1],n,.84+.32*v.next()),l.push(a,o,e/p*2,s)};for(let e=0;e<3;e++){for(let n=0;n<m;n++){let i=((n+.5+e%2*.5*(n<m-1))/m-.5)*p,o=t(a(i*(r.culvert?.9:.42)+9.3,e*.35+r.x)*1.5-.28+.25*(v.next()-.5),0,1);b(i,e,(e+.35*v.next())/3,p/m*(.62+.3*o),(2.3+.7*v.next()+1.1*o)*(r.culvert?1.15:1),o)}let n=Math.max(1,Math.round(p/9));if(e)for(let r=0;r<n;r++)b(((r+.25+.5*v.next())/n-.5)*p,1,2,t(p*.3,1.2,5),2.2+1.5*e*v.next(),.5)}let x=new f;x.index=C,x.setAttribute(`position`,S),x.setAttribute(`aA`,new e(new Float32Array(i),4)),x.setAttribute(`aB`,new e(new Float32Array(c),4)),x.setAttribute(`aC`,new e(new Float32Array(l),4)),x.instanceCount=i.length/4,T+=x.instanceCount,x.boundingSphere=new d(new s(r.x+r.dir[0]*10,r.y-48,r.z+r.dir[1]*10),60+r.w/2);let E=new n(x,w);E.name=`waterfalls`,r.len=90,E.onBeforeRender=()=>{w.uniforms.uLen.value=r.len,w.uniforms.uHalf.value=r.w/2,w.uniforms.uGlowF.value=r.glow?.6+1.2*(o.clock?.night??0):0,w.uniformsNeedUpdate=!0},o.scene.add(r.mesh=E),r.isle=o.plan.islandAt(r.x-r.dir[0]*12,r.z-r.dir[1]*12),r.mist=[];let D=r.culvert?1:5,O=r.glow?0xa8f0e4:void 0;for(let[e,t,n,i,a,s]of r.culvert?[[.8,1.6,1.6,6,-7,11],[1,1.5,3.4,11,.7,14]]:[[.88,1.5,4,8,-5,12],[1,1.6,6,13,.9,15]])for(let c=0;c<D;c++){let l=D>1?(c/(D-1)-.5)*r.w*.9:0,u=o.particles.emitter({type:`mist`,x:r.x-r.dir[1]*l+r.dir[0]*s,y:-84,z:r.z+r.dir[0]*l+r.dir[1]*s,rate:t,vx:r.dir[0]*1.6,vy:a,vz:r.dir[1]*1.6,size:n,life:i,spread:r.culvert?.8+n*.4:2.4+n*.5,color:O});u.part=e,r.mist.push(u)}}let E=9;return{ribbons:T,frame(){let e=o.camera.position,t=o.plan.islandAt(e.x,e.z);for(let n of m){let r=e.y-n.y,i=Math.hypot(e.x-n.x,e.z-n.z);n.mesh.visible=!(t&&t===n.isle&&r>-1&&i>32&&r*15<i)}},update(e){if(!((E+=e)<.5)){E=0;for(let e of m){let t=o.clouds?.heightAt?o.clouds.heightAt(e.x+e.dir[0]*14,e.z+e.dir[1]*14):-92,n=Number.isFinite(t)?t:-92,r=Math.min(97,Math.max(30,e.y-n+4));e.len+=(r-e.len)*(o.shot||e.len===90?1:.3);for(let t of e.mist)t.y=e.y-e.len*t.part+(t.part===1?5:0)}}}}}export{m as n,g as t};