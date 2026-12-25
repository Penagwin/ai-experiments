import{Gi as e,ka as t}from"./index-Dfha2AmL.js";var n=12,r=`
uniform vec4 uCbLp[${n}], uCbRm[${n}], uCbPart, uCbDim; uniform ivec4 uCbWin; uniform float uCbOn, uCbBit, uCbWz[6];
varying vec3 vCab; flat varying vec3 vCx, vCy, vCz;
vec3 nbLc(vec3 v){ return vec3(dot(v,vCx),dot(v,vCy),dot(v,vCz)); }
`,i=`
bool nbCarPane(float z){ int i=int(floor((z+uCbDim.x*.5)*uCbBit)); return i>=0&&i<128&&((uCbWin[i>>5]>>(i&31))&1)==1; }
// uCbDim: length, half width of the outer wall, sill, top of the windows     uCbPart: x of the corridor wall (99 = none), its glass from / to, 1 = there is a clerestory, 2 = a liner: a second deck three metres up, glass all round
float nbCabSun(vec3 wp, vec3 n){
  vec3 sw=normalize((vec4(directionalLights[0].direction,0.)*viewMatrix).xyz), s=nbLc(sw), p=vCab; float up=step(1.5,uCbPart.w)*step(2.9,p.y); p.y-=3.*up; float wl=mix(uCbDim.y,2.6,up), sx=s.x<0.?-1.:1., t=(sx*wl-p.x)/(abs(s.x)<1e-3?sx*1e-3:s.x), r=0.; vec3 q=p+s*t;
  if(t>-.02&&q.y>uCbDim.z&&q.y<uCbDim.w+up*.3&&(up>.5||nbCarPane(q.z))){ r=1.;
    if((uCbPart.x-p.x)*(uCbPart.x-q.x)<0.){ float y=p.y+s.y*(uCbPart.x-p.x)/s.x; if(y<uCbPart.y||y>uCbPart.z) r=0.; }
    if(uCbPart.x<50.) for(int i=0;i<6;i++) if((uCbWz[i]-p.z)*(uCbWz[i]-q.z)<0.){ float x=p.x+s.x*(uCbWz[i]-p.z)/s.z; if(x<uCbPart.x) r=0.; } }
  if(r<.5&&abs(uCbPart.w-1.)<.5&&p.y<3.4){ float t2=(sx*.56-p.x)/(abs(s.x)<1e-3?sx*1e-3:s.x), tl=(3.36-p.y)/max(s.y,1e-3); vec3 c=p+s*t2; if(t2>0.&&c.y>3.5&&c.y<3.75&&abs(p.x+s.x*tl)<.48&&mod(floor((c.z+uCbDim.x*.5)*8.),7.)>1.5){ r=.8; t=t2+.25; } }
  return r<.01?0.:r*.9*nbSunShadow(wp+sw*(max(t,0.)+.45),sw);
}
vec2 nbCabOcc(vec3 wp, vec3 wn){
  vec3 n=nbLc(wn); float e=uCbDim.y-abs(vCab.x), sd=vCab.x<0.?-1.:1.; float sky=nbSkyVis(vec3(wp+vCx*sd*(e+1.6)),vec3(0.,1.,0.)).y; if(uCbPart.x<50.&&vCab.x<uCbPart.x) sd=-1.;
  float w=exp(-e*1.0), f=.70+.30*n.y*step(0.,n.y)+.38*max(0.,n.x*sd)+.14*max(0.,-n.y); return vec2(0.,mix(sky,1.,.25)*f*(.34+.46*w));
}
#define nbSunShadow nbCabSun
`,a=`
#define nbLampLight() { vec3 nn=nbLc(transformNormalByInverseViewMatrix(nonPerturbedNormal,viewMatrix)), sd=vec3(0.); float sum=0., amb=0.; if(uCbOn>.004) for(int i=0;i<${n};i++){ vec4 L=uCbLp[i]; if(L.w<=0.) break; vec4 b=uCbRm[i]; float in_=step(b.x,vCab.x)*step(vCab.x,b.y)*step(b.z,vCab.z)*step(vCab.z,b.w); if(in_<.5) in_=.07; vec3 dv=L.xyz-vCab; float r2=dot(dv,dv), at=in_*L.w/(.35+r2)*smoothstep(26.,4.,r2); amb+=at; float w=at*max(dot(nn,dv)*inversesqrt(r2+.01),0.); sum+=w; sd+=dv*inversesqrt(r2+.01)*w; } \\
  if(amb>.001){ vec3 lc=vec3(1.,.66,.34)*uCbOn; vec3 dl=normalize(sd+vec3(0.,.002,0.)); directLight.color=lc*sum*3.1; directLight.direction=normalize((viewMatrix*vec4(vCx*dl.x+vCy*dl.y+vCz*dl.z,0.)).xyz); float sr=material.roughness; material.roughness=max(sr,.4); RE_Direct(directLight,geometryPosition,geometryNormal,geometryViewDir,geometryClearcoatNormal,material,reflectedLight); material.roughness=sr; irradiance+=lc*(.30*sum+.42*amb+.10)*max(nbAo,0.); } }
`,o=(e,t,n)=>(e.includes(t)||console.warn(`aboard-light: shader text not found`,t.slice(0,60)),e.replace(t,()=>n)),s=e=>(e=o(e,`#define nbLampLight() `,a+`
#define nbOldLamp() `),e=o(e,`void main() {`,r+i+`
void main() {`),e=o(e,`nbEm=P0.rgb*P1.w*uLampLevel*fl`,`nbEm=P0.rgb*P1.w*(.05+.42*uCbOn)*fl`),e=o(e,`nbOcc=nbSkyVis(vNbW,wn);`,`nbOcc=nbCabOcc(vNbW,wn);`),e=o(e,`nbPuddle=nbWeather(alb,ro,me,vNbW,wn,nbOcc.x,P2.z,px);`,`nbPuddle=0.; nbHard=0.; nbSnowS=0.;`),e=e.replace(`if(top&&axf>.5&&uYear.z+uYear.x>.02`,`if(false&&uYear.z>.02`).replace(`if(uYear.w>.02&&uSnow>.2&&!top)`,`if(false)`).replace(`if(uSnow>.01&&!top&&wn.y>-.3&&(pat==6||pat==13))`,`if(false)`),(e=o(e,`nbRefl=uWet>.05&&wn.y>.9?`,`nbRefl=false?`)).replace(`if(!top&&(pat==1||pat==8||pat==0||pat==2)&&unit<.6)`,`if(false)`));function c(r){let i={value:0},a=e=>{let r=Array.from({length:n},(n,r)=>{let i=e.lamps[r];return i?new t(i[0],i[1],i[2],i[3]??1):new t(0,0,0,0)}),a=Array.from({length:n},(n,r)=>new t(...e.rooms[r]||[0,0,0,0])),o=new Float32Array(6).fill(1e4);return(e.walls||[]).slice(0,6).forEach((e,t)=>o[t]=e),{uCbLp:{value:r},uCbRm:{value:a},uCbPart:{value:new t(...e.part||[99,0,0,1])},uCbDim:{value:new t(e.L,e.wall??1.3,e.sill??2.125,e.head??3)},uCbWin:{value:e.win},uCbWz:{value:o},uCbBit:{value:e.bit??8},uCbOn:i}},c=(e,t,n,r)=>{let i=e.onBeforeCompile,a=e.customProgramCacheKey.bind(e);return e.nbKind=0,e.onBeforeCompile=(n,a)=>{i.call(e,n,a),Object.assign(n.uniforms,t),n.vertexShader=o(n.vertexShader,`void main() {`,`varying vec3 vCab; flat varying vec3 vCx, vCy, vCz;`+r.pars+`
void main() {`),n.vertexShader=o(n.vertexShader,`#include <project_vertex>`,r.main+`
#include <project_vertex>`),n.fragmentShader=s(n.fragmentShader)},e.customProgramCacheKey=()=>n+`|`+a(),e};return{lamps:i,blank:{L:10,lamps:[],rooms:[],win:new Int32Array(4)},car(e){let t=a(e),n=c(r.makeVoxMat({}),t,`cabin`,{pars:``,main:`{ vec4 cp=vec4(transformed,1.);
#ifdef USE_INSTANCING
 cp=instanceMatrix*cp;
#endif
 vCab=cp.xyz; mat3 mm=mat3(modelMatrix); vCx=normalize(mm[0]); vCy=normalize(mm[1]); vCz=normalize(mm[2]); }`});return n.userData.set=e=>{let n=a(e);for(let e in n)e!==`uCbOn`&&(t[e].value=n[e].value)},n},people(t,n){let r=a(n);return r.uCbInv={value:new e},c(t,r,`cabinfolk`,{pars:`uniform mat4 uCbInv;`,main:`vCab=(uCbInv*vec4(transformed,1.)).xyz; vCx=normalize(vec3(uCbInv[0].x,uCbInv[1].x,uCbInv[2].x)); vCy=normalize(vec3(uCbInv[0].y,uCbInv[1].y,uCbInv[2].y)); vCz=normalize(vec3(uCbInv[0].z,uCbInv[1].z,uCbInv[2].z));`}),t.userData.inv=r.uCbInv.value,t.userData.set=e=>{let t=a(e);for(let e in t)e!==`uCbOn`&&(r[e].value=t[e].value)},t}}}export{c as createCabinLight};