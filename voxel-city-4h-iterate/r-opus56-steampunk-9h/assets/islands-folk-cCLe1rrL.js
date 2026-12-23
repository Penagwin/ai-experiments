import{t as e}from"./voxgeo-BEmdDJFr.js";import{Gt as t,L as n,Lt as r,Ot as i,R as a,Tt as o,at as s,gt as c,lt as l}from"./index-BhEkokBC.js";import{n as u,r as d,t as f}from"./people-parts-B8lpusqY.js";var p=e=>e.toFixed(5),m={idle:0,tool:1,play:2,sit:3,swim:4,conduct:5,saw:6,read:7},h=`
attribute vec2 aPart; attribute vec4 aAnim; uniform float uFolkT;
vec3 fkP, fkN;
void fX(inout vec3 v, float a){ float c=cos(a), s=sin(a); v.yz=vec2(v.y*c+v.z*s,v.z*c-v.y*s); }
void fZ(inout vec3 v, float a){ float c=cos(a), s=sin(a); v.xy=vec2(v.x*c-v.y*s,v.x*s+v.y*c); }
void fY(inout vec3 v, float a){ float c=cos(a), s=sin(a); v.xz=vec2(v.x*c+v.z*s,v.z*c-v.x*s); }
void folkPose(vec3 p, vec3 n){
  int pt=int(aPart.x+.5), st=aAnim.z>.5?4:int(aPart.y+.5); float amp=aAnim.x, ph=aAnim.y, ex=aAnim.w, id=instanceMatrix[3].x*3.7+instanceMatrix[3].z*1.9; const float HIP=${p(f.hip)};
  float slow=sin(uFolkT*.43+id), slow2=sin(uFolkT*.29+id*1.7), br=sin(uFolkT*1.6+id);
  if(pt==2){ vec3 J=vec3(0.,${p(f.neck)},0.); p-=J; float nod=.06*slow2+(st==1||st==6?.22:st==7?.38:st==2?.08:0.), yaw=.42*slow*slow*slow*(st==1||st==6||st==7?.35:1.); fX(p,nod); fX(n,nod); fY(p,yaw); fY(n,yaw); p+=J; }
  else if(pt>=3&&pt<=6){ float sd=pt<=4?1.:-1.; bool lt=sd>0.; float S=-sin(ph)*sd*amp*.8+.03*br, E=.16+amp*.75, B=.05;
    if(st==0){ S+=ex*(lt?.25:.8); E+=ex*(lt?.6:1.3); }
    else if(st==1){ S=mix((lt?1.02:.62)-ex*1.05,.55,amp); E=mix(.55+ex*.35,.9,amp); B=-.10; }
    else if(st==2){ S=(lt?1.05:.95)+.05*sin(uFolkT*5.2+id); E=1.15+.12*sin(uFolkT*5.2+id+(lt?0.:1.6)); B=-.12; }
    else if(st==3){ S=.55+.04*br; E=.75; B=.02; }
    else if(st==4){ S=1.35+.25*sin(ph); E=.25+.3*max(0.,cos(ph)); B=.35+.4*cos(ph); }
    else if(st==5){ S=(lt?.9:1.15)+ex*(lt?.5:.9); E=.6+ex*.7; B=.25+.25*sin(uFolkT*2.6); }
    else if(st==6){ S=.95+(ex-.28)*1.5; E=.75-(ex-.28)*2.; B=-.06; }
    else if(st==7){ S=.55; E=1.35+.05*br; B=-.08; }
    if(pt==4||pt==6){ vec3 J=vec3(sd*${p(f.shX)},${p(f.el)},0.); p-=J; fX(p,E); fX(n,E); p+=J; } vec3 J=vec3(sd*${p(f.shX)},${p(f.shY)},0.); p-=J; fZ(p,sd*B); fZ(n,sd*B); fX(p,S); fX(n,S); p+=J; }
  else if(pt>=7&&pt<=10){ float sd=pt<=8?1.:-1., w=ph+(sd>0.?0.:3.14159), T=sin(w)*amp*.72, K=max(0.,cos(w))*amp*1.15; if(st==3){ T=1.48; K=1.46; } else if(st==1||st==6){ T+=sd*.16*(1.-amp); K+=.10*(1.-amp); } else if(st==4){ T=-.35+.35*sin(w); K=.5; }
    if(pt==8||pt==10){ vec3 J=vec3(0.,${p(f.knee)},0.); p-=J; fX(p,-K); fX(n,-K); p+=J; } vec3 J=vec3(sd*${p(f.hipX)},HIP,0.); p-=J; fX(p,T); fX(n,T); p+=J; }
  else if(pt==11||pt==12){ float s=HIP-p.y; if(s>0.){ float a=st==3?(pt==12?1.2:-.2):sin(ph)*amp*.12*step(0.,p.z); vec3 J=vec3(0.,HIP,0.); p-=J; fX(p,a); fX(n,a); p+=J; } }
  if(pt>=1&&pt<=6){ float ln=amp*.10+(st==1?.12+ex*.42:st==6?.22+(ex-.28)*.5:0.), tw=st==1?-.18+ex*.3:sin(ph)*amp*.10; vec3 J=vec3(0.,HIP,0.); p-=J; fX(p,ln); fX(n,ln); fY(p,tw); fY(n,tw); p+=J; }
  if(st!=3) p.y+=abs(cos(ph))*amp*.035; fkP=p; fkN=n;
}
`,g=null;function _(f){if(g?.ctx===f)return g;let p=d(),_={uFolkT:f.G.uTime},v=new l,y=[];for(let e=0;e<12;e++)v.set(a[e===u.skin||e===u.shoe?n.white:n.canvas_white].color),y.push([v.r,v.g,v.b]);let b=f.makeVoxMat({}),x=b.onBeforeCompile,S=b.customProgramCacheKey.bind(b);b.vertexColors=!0;let C=e=>{Object.assign(e.uniforms,_),e.vertexShader=e.vertexShader.replace(`void main() {`,h+`
void main() {`).replace(`#include <project_vertex>`,`transformed=fkP;
#include <project_vertex>`)};b.onBeforeCompile=(e,t)=>{x.call(b,e,t),C(e),e.vertexShader=e.vertexShader.replace(`#include <beginnormal_vertex>`,`folkPose(position,normal.xyz); vec3 objectNormal=fkN;
`)},b.customProgramCacheKey=()=>`folk|`+S();let w=new r({depthPacking:t});w.onBeforeCompile=e=>{C(e),e.vertexShader=e.vertexShader.replace(`#include <begin_vertex>`,`#include <begin_vertex>
folkPose(position,vec3(0.,1.,0.));`)},w.customProgramCacheKey=()=>`folkDepth`;let T={coat:`#5a4a3a`,legs:`#3f3a34`,vest:`#7a5a34`,hat:`#33271f`,skin:`#dca27c`,hair:`#3d2817`,trim:`#a83a2a`,shoe:`#241a14`,shirt:`#e6dcc6`,prop:`#8c6a34`,prop2:`#d9cfb8`};function E(t){let n=[p.cuts[t.cut||`overall`],p.heads[t.head||`short`],t.hat&&p.hats[t.hat],t.bag&&p.bags[t.bag],t.prop&&p.props[t.prop]].filter(Boolean),r=0,i=0;for(let e of n)r+=e.position.length/3,i+=e.index.length;let a={position:new Float32Array(r*3),normal:new Int8Array(r*4),vdata:new Uint8Array(r*4),index:new Uint32Array(i),min:[-1,0,-1],max:[1,2.4,1],quads:i/6},o=new Float32Array(r*2),c=new Float32Array(r*3),l=m[t.stance||`idle`],d=0,f=0,h={};for(let e in u){let n=u[e];n&&(v.set((e===`hat`?t.hatc:e===`prop`?t.prop1:t[e])||T[e]),h[n]=[v.r/y[n][0],v.g/y[n][1],v.b/y[n][2]])}for(let e of n){a.position.set(e.position,d*3),a.normal.set(e.normal,d*4),a.vdata.set(e.vdata,d*4);let t=e.position.length/3;for(let n=0;n<t;n++){let t=e.vdata[n*4+3],r=t>>4;a.vdata[(d+n)*4+3]=0,o[(d+n)*2]=t&15,o[(d+n)*2+1]=l;let i=h[r];c[(d+n)*3]=i?i[0]:1,c[(d+n)*3+1]=i?i[1]:1,c[(d+n)*3+2]=i?i[2]:1}for(let t=0;t<e.index.length;t++)a.index[f+t]=e.index[t]+d;d+=t,f+=e.index.length}let g=e(a);return g.setAttribute(`aPart`,new s(o,2)),g.setAttribute(`color`,new s(c,3)),g}return g={ctx:f,crowd:function(e,t,n){let r=Math.min(e.length,t),a=[];for(let s=0;s<r;s++){let l=Math.ceil((t-s)/r),u=E(e[s]),d=new o(new Float32Array(l*4),4);d.setUsage(c),u.setAttribute(`aAnim`,d);let p=new i(u,b,l);p.instanceMatrix.setUsage(c),p.customDepthMaterial=w,p.castShadow=p.receiveShadow=!0,p.frustumCulled=!1,p.name=`isle-folk-`+n,p.count=l,p.an=d;let m=p.instanceMatrix.array;for(let e=0;e<l;e++)m[e*16]=m[e*16+5]=m[e*16+10]=.001,m[e*16+13]=-900,m[e*16+15]=1;f.scene.add(p),a.push(p)}let s=!0;return{meshes:a,count:t,instanceMatrix:{},setMatrixAt(e,t){let n=a[e%r];n.setMatrixAt(e/r|0,t),n.instanceMatrix.needsUpdate=!0},anim:{setXYZW(e,t,n,i,o){let s=a[e%r];s.an.setXYZW(e/r|0,t,n,i,o),s.an.needsUpdate=!0}},get visible(){return s},set visible(e){if(e!==s){s=e;for(let t of a)t.visible=e}}}}}}export{m as STANCE,_ as folk};