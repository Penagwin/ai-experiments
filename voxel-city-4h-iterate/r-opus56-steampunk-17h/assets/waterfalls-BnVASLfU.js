import{Dt as e,Ft as t,Gn as n,Hn as r,Ot as i,Rt as a,Un as o,Vt as s,Yn as c,bn as l,ln as u,un as d}from"./index-yq8VV9xE.js";import{r as f}from"./vapour-DOMkwBSR.js";var p=5,m=5.7;function h(h,g,_){let v=h.G,y=new e(808),b={low:.5,med:.8}[h.quality.tier]||1,x=new s(1,1,1).translate(0,-.5,0),S=Math.ceil(m*p),C=new r({fog:!0,uniforms:{...n.clone(a.fog),uTime:v.uTime,uSunDir:v.uSunDir,uSunColor:v.uSunColor,uIceF:_,uWindF:v.uWind,uLen:{value:95},uHalf:{value:1},...h.vapour.light,uGlowF:{value:0}},vertexShader:`#include <common>
#include <fog_pars_vertex>
attribute vec4 aA,aB,aC; uniform float uTime,uIceF,uLen,uHalf; uniform vec3 uWindF; varying vec3 vN; varying vec4 vK; varying vec2 vQ; varying vec2 vD;
${f}
float h1(float a){ return fract(sin(a*12.9898)*43758.5453); }
float fallen(float t){ return .3*t+3.15*t*t; }
void main(){ // aA lip x y z, seed | aB direction x z, layer 0..1, number in the strand | aC width, speed over the lip, place across -1..1, strength 0..1 (a fall is a row of thick ropes with thin glass between them)
 float ph=uTime*${p}.+aA.w*17., fr=fract(ph), id=mod(floor(ph)-aB.w,4096.), t0=(aB.w+fr)/${p}., t1=t0+1./${p}.;
 float n1=h1(id*.731+aA.w*91.7), n2=h1(id*1.317+aA.w*47.3), sg=.5+.5*sin(id*.23+aC.z*7.+sin(id*.071)*3.);
 float f0=fallen(t0), f1=fallen(t1), k=clamp(f0/uLen,0.,1.); float tear=smoothstep(.02+.4*aC.w,1.02,k);
 float w=aC.x*mix(1.06,.35+.55*n1,tear)*(.86+.2*sg); w*=n2<tear*.7?.22:1.; w*=1.-smoothstep(.84,1.,k); // torn strands leave windows
 float gap=1.-.22*tear*n1, y0=f0, y1=min(mix(f0,f1,gap),uLen);
 vec2 dir=aB.xy, sd=vec2(-dir.y,dir.x); float tv=mix(t0,t1,-position.y); // (the curve of the fall runs through the block)
 float far=aC.y*tv*(1.-.22*k)+aB.z*1.1+aC.w*.5+(sg-.5)*.3*smoothstep(.02,.1,k)+(n1-.5)*(.2+1.5*tear), side=aC.z*uHalf*.18*k*k+(n2-.5)*2.4*tear*k+sin(id*.4+aA.w*30.)*.5*k*k;
 float ky=mix(k,clamp(fallen(tv)/uLen,0.,1.),1.);
 vec3 p=aA.xyz; p.xz+=dir*far+sd*side+uWindF.xz*1.15*ky*ky; p.y-=mix(y0,y1,-position.y); p.y+=.06*sin(uTime*5.+aA.w*40.)*(1.-smoothstep(0.,.5,t0));
 float th=aC.x*mix(.9,.8,tear); vec3 q=vec3(0.); q.xz=sd*(position.x*w)+dir*(position.z*min(th,w*1.3)); if(y1<=y0) q=vec3(0.); p+=q;
 vN=vec3(sd.x*normal.x+dir.x*normal.z,normal.y,sd.y*normal.x+dir.y*normal.z); vK=vec4(k,n1,n2,aB.z); vQ=vec2(position.x,(y1-y0)*-position.y); vD=vec2(aC.w,sunAt(aA.xyz+vec3(dir.x,0.,dir.y)*(far+1.5)-vec3(0.,y0,0.)));
 vec4 mvPosition=viewMatrix*vec4(p,1.); gl_Position=projectionMatrix*mvPosition;
 #include <fog_vertex>
}`,fragmentShader:`#include <common>
#include <fog_pars_fragment>
uniform vec3 uSunDir,uSunColor; uniform float uIceF,uGlowF; varying vec3 vN; varying vec4 vK; varying vec2 vQ; varying vec2 vD;
void main(){ vec3 n=normalize(vN); float k=vK.x; vec2 c=floor(vec2(vQ.x*2.,vQ.y*2.4)); float fine=fract(sin(dot(c,vec2(12.98,78.23))+vK.y*91.)*43758.5), pix=fwidth(vQ.y)*2.4; fine=mix(fine,.5,smoothstep(.35,1.,pix));
 // green glass at the lip, white where the air has got into it; the strands behind lie in the shade of those in front
 float foam=clamp(-.12+.4*vD.x+smoothstep(.0,.26,k)*.72+(vK.z-.5)*.5+(fine-.5)*.42,0.,1.); vec3 alb=mix(vec3(.09,.32,.36),vec3(.92,.97,.98),foam); alb=mix(alb,vec3(.85,.92,1.),uIceF*.5); alb*=mix(.62,1.,vK.w)*(.9+.2*fine);
 vec3 v=normalize(vNbW-cameraPosition); float mu=max(dot(v,uAtm[0].xyz),0.), nl=max(dot(n,uSunDir),0.); vec3 col=alb*(nbAmbient(normalize(n+vec3(0.,.6-.5*min(n.y,0.),0.)))*1.35+uSunColor*(vD.y*(nl*1.05+.42*foam+pow(mu,6.)*1.3*foam))); // (thin water lets the light through)
 col+=nbSky(reflect(v,normalize(n+vec3(0.,.2,0.))))*.22*(1.-foam);
 if(uGlowF>0.) col=mix(col*vec3(.35,.95,.9),mix(vec3(.12,.85,.78),vec3(.45,.35,.95),step(.72,vK.z))*uGlowF,.75*(1.-k*.7)); gl_FragColor=vec4(col,1.);
 #include <fog_fragment>
}`}),w=0;for(let e of g){let n=[],r=[],a=[],s=e.culvert?2:3,f=(e.culvert?.42:.5)/b,p=e.w*(e.culvert?.62:.97),m=Math.max(3,Math.round(p/f)),g=-e.dir[1],_=e.dir[0],v=e.culvert?1.5:1.2;for(let o=0;o<s;o++)for(let c=0;c<m;c++){let l=((c+.5+o%2*.5*(c<m-1))/m-.5)*p,u=y.next(),d=i(t(l*(e.culvert?.9:.42)+9.3,o*.35+e.x)*1.5-.28+.25*(y.next()-.5),0,1),f=(2.3+.7*y.next()+1.1*d)*(e.culvert?1.15:1),h=(o+.35*y.next())/s;for(let t=0;t<S;t++)n.push(e.x+g*l-e.dir[0]*v,e.y+(e.culvert?.3-o*.35:.2-o*.12),e.z+_*l-e.dir[1]*v,u),r.push(e.dir[0],e.dir[1],h,t),a.push(p/m*(.78+.45*d),f,l/p*2,d)}let T=new d;T.index=x.index,T.setAttribute(`position`,x.attributes.position),T.setAttribute(`normal`,x.attributes.normal),T.setAttribute(`aA`,new u(new Float32Array(n),4)),T.setAttribute(`aB`,new u(new Float32Array(r),4)),T.setAttribute(`aC`,new u(new Float32Array(a),4)),T.instanceCount=n.length/4,w+=T.instanceCount,T.boundingSphere=new o(new c(e.x+e.dir[0]*10,e.y-48,e.z+e.dir[1]*10),60+e.w/2);let E=new l(T,C);E.name=`waterfalls`,e.len=90,E.onBeforeRender=()=>{C.uniforms.uLen.value=e.len,C.uniforms.uHalf.value=e.w/2,C.uniforms.uGlowF.value=e.glow?.6+1.2*(h.clock?.night??0):0,C.uniformsNeedUpdate=!0},h.scene.add(E),e.mist=[];let D=e.culvert?1:5,O=e.glow?0xa8f0e4:void 0;for(let[t,n,r,i,a,o]of e.culvert?[[.5,1.4,.7,4,-9,8],[.8,1.6,1.6,6,-7,11],[1,1.5,3.4,11,.7,14]]:[[.4,1.4,1.2,4.5,-10,8],[.7,1.7,2.6,6,-9,11],[.88,1.5,4,8,-5,12],[1,1.6,6,13,.9,15]])for(let s=0;s<D;s++){let c=D>1?(s/(D-1)-.5)*e.w*.9:0,l=h.particles.emitter({type:`mist`,x:e.x-e.dir[1]*c+e.dir[0]*o,y:-84,z:e.z+e.dir[0]*c+e.dir[1]*o,rate:n,vx:e.dir[0]*1.6,vy:a,vz:e.dir[1]*1.6,size:r,life:i,spread:e.culvert?.8+r*.4:2.4+r*.5,color:O});l.part=t,e.mist.push(l)}}let T=9;return{blocks:w,update(e){if(!((T+=e)<.5)){T=0;for(let e of g){let t=h.clouds?.heightAt?h.clouds.heightAt(e.x+e.dir[0]*14,e.z+e.dir[1]*14):-92,n=Number.isFinite(t)?t:-92,r=Math.min(97,Math.max(30,e.y-n+4));e.len+=(r-e.len)*(h.shot||e.len===90?1:.3);for(let t of e.mist)t.y=e.y-e.len*t.part+(t.part===1?5:0)}}}}}export{h as createFalls};