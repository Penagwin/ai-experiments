import{R as ft,e as q,V as k,G as pt,C as b,v as Z,a as B,f as vt,g as dt,h as ht,S as tt,N as et,i as ot,M as at,I as $,j as Q,k as mt}from"./index-3qLlDtcF.js";const nt=`
float cl_hash(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}
float cl_vnoise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  float a = cl_hash(i);
  float b = cl_hash(i + vec2(1.0, 0.0));
  float c = cl_hash(i + vec2(0.0, 1.0));
  float d = cl_hash(i + vec2(1.0, 1.0));
  return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
}
vec2 cl_rot(vec2 p) { return vec2(p.x * 0.80 + p.y * 0.60, p.y * 0.80 - p.x * 0.60); }

float cl_fbm2(vec2 p) {
  float s = cl_vnoise(p) * 0.62;
  p = cl_rot(p) * 2.03;
  s += cl_vnoise(p) * 0.31;
  return s * 1.075;
}
float cl_fbm3(vec2 p) {
  float s = cl_vnoise(p) * 0.55;
  p = cl_rot(p) * 2.03;
  s += cl_vnoise(p) * 0.275;
  p = cl_rot(p) * 2.01;
  s += cl_vnoise(p) * 0.1375;
  return s * 1.053;
}
float cl_fbm5(vec2 p, float lod) {
  float s = cl_vnoise(p) * 0.47;
  p = cl_rot(p) * 2.03;
  s += cl_vnoise(p) * 0.235;
  p = cl_rot(p) * 2.01;
  s += cl_vnoise(p) * 0.118;
  p = cl_rot(p) * 2.07;
  s += cl_vnoise(p) * 0.059 * lod;
  p = cl_rot(p) * 2.05;
  s += cl_vnoise(p) * 0.030 * lod * lod;
  return s * 1.095;
}
float cl_fbm4(vec2 p, float lod) {
  float s = cl_vnoise(p) * 0.52;
  p = cl_rot(p) * 2.03;
  s += cl_vnoise(p) * 0.26;
  p = cl_rot(p) * 2.01;
  s += cl_vnoise(p) * 0.13 * lod;
  p = cl_rot(p) * 2.07;
  s += cl_vnoise(p) * 0.065 * lod * lod;
  return s * 1.06;
}
`,wt=`
varying vec3 vWorld;
void main() {
  vec4 wp = modelMatrix * vec4(position, 1.0);
  vWorld = wp.xyz;
  gl_Position = projectionMatrix * viewMatrix * wp;
}
`,yt=`
uniform vec3 uSunDir;
uniform vec3 uSunColor;
uniform vec3 uShadowColor;
uniform vec3 uFogColor;
uniform vec2 uDrift;
uniform float uTime;
uniform float uScale;
uniform float uCloudiness;
uniform float uOpacity;
uniform float uLayers;
uniform float uFadeStart;
uniform float uFadeEnd;
uniform float uFlash;
uniform float uSwirl;

varying vec3 vWorld;

${nt}

void main() {
  vec3 toCam = cameraPosition - vWorld;
  float dist = length(toCam);
  vec3 vdir = -toCam / max(1.0, dist);

  vec2 base = (vWorld.xz - uDrift) * uScale;

  // high octaves fade out once a texel is smaller than a pixel: no shimmer
  float fw = max(fwidth(base.x), fwidth(base.y));
  float lod = 1.0 - smoothstep(0.009, 0.042, fw);
  lod = min(lod, 1.0 - smoothstep(1400.0, 3600.0, dist));

  // slow swirl: low frequency domain warp, counter-drifting so the deck churns
  vec2 sw = vec2(
    cl_vnoise(base * 0.17 + vec2(uTime * 0.012, 0.0)),
    cl_vnoise(base * 0.17 + vec2(5.31, -uTime * 0.010))
  ) - 0.5;
  vec2 q = base + sw * uSwirl;

  // --- height field of the cloud tops ------------------------------------
  float h0 = cl_fbm5(q, lod);

  // gradient -> fake surface normal for shading
  float e = 0.075;
  float hc = cl_fbm3(q);
  float hx = cl_fbm3(q + vec2(e, 0.0));
  float hz = cl_fbm3(q + vec2(0.0, e));
  vec3 nrm = normalize(vec3((hc - hx) * 13.0, 0.40, (hc - hz) * 13.0));

  // --- soft self shadowing: probe toward the sun --------------------------
  vec2 sunXZ = uSunDir.xz;
  float sunLen = max(0.10, length(sunXZ));
  float hs = cl_fbm3(q + (sunXZ / sunLen) * 0.42);
  float occl = clamp((hs - hc) * 5.5, 0.0, 1.0);
  occl *= 1.0 - clamp(uSunDir.y * 1.3, 0.0, 1.0) * 0.40;

  // --- parallax under-decks seen through the gaps -------------------------
  vec2 par = vdir.xz / max(0.12, -vdir.y);
  float sub = hc;
  float subW = 1.0;
  for (int i = 1; i < 3; i++) {
    if (float(i) > uLayers) break;
    float w = 1.0 / (1.0 + float(i));
    sub += cl_fbm2(q + par * uScale * float(i) * 11.0) * w;
    subW += w;
  }
  sub /= subW;

  // --- coverage / thickness ----------------------------------------------
  float thresh = mix(0.54, 0.26, uCloudiness);
  float deck = smoothstep(thresh, thresh + 0.24, h0);
  float crest = smoothstep(thresh + 0.16, thresh + 0.40, h0);
  // gaps between decks drop away into shadow
  float valley = clamp((hc - sub) * 2.6 + 0.5, 0.0, 1.0);
  float ao = mix(0.34, 1.0, valley);

  // --- shading ------------------------------------------------------------
  float ndl = dot(nrm, uSunDir);
  float sunUp = clamp(uSunDir.y, 0.0, 1.0);
  float lit = smoothstep(-0.28, 0.72, ndl) * (1.0 - occl * 0.78);

  vec3 shadeCol = uShadowColor * (0.48 + 0.52 * ao);
  vec3 litCol = uSunColor * (0.80 + 0.40 * clamp(ndl, 0.0, 1.0));
  vec3 col = mix(shadeCol, litCol, lit);

  // sun-side rim brightening along the crests
  col += uSunColor * crest * pow(clamp(ndl, 0.0, 1.0), 2.0) * 0.55;

  // luminous interior: thick cloud glows from the light bouncing inside it
  col += uSunColor * pow(deck, 2.5) * 0.18 * (0.35 + 0.65 * sunUp);

  // forward scattering when you look toward the sun across the deck
  float fwd = pow(clamp(dot(vdir, -uSunDir), 0.0, 1.0), 7.0);
  col += uSunColor * fwd * 0.30 * deck;

  // troughs between the cloud masses sink away
  col *= mix(0.52, 1.0, deck * 0.82 + 0.18 * valley);

  // lightning bounce
  col += uSunColor * uFlash * 0.35;

  // seen from below the deck is dark
  float underside = smoothstep(-6.0, 14.0, cameraPosition.y - vWorld.y);
  col *= mix(0.28, 1.0, underside);

  // --- horizon fade -------------------------------------------------------
  float horizon = 1.0 - smoothstep(uFadeStart, uFadeEnd, dist);
  float hz2 = horizon * horizon;
  col = mix(uFogColor, col, 0.18 + 0.82 * hz2);
  float alpha = uOpacity * mix(0.78, 1.0, deck) * horizon;

  gl_FragColor = vec4(col, clamp(alpha, 0.0, 1.0));
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}
`,_t=`
attribute vec3 aCenter;
attribute vec4 aData;   // x size, y opacity, z seed, w vertical shade

uniform float uFadeFar;
uniform float uFadeNear;

varying vec2 vUv;
varying float vOpacity;
varying float vSeed;
varying float vShade;
varying float vDist;
varying float vRotC;
varying float vRotS;

void main() {
  vec4 mv = viewMatrix * vec4(aCenter, 1.0);
  float d = max(0.05, -mv.z);

  float ang = aData.z * 6.2831853;
  float ca = cos(ang), sa = sin(ang);
  vec2 off = vec2(position.x * ca - position.y * sa, position.x * sa + position.y * ca);
  mv.xy += off * aData.x;

  gl_Position = projectionMatrix * mv;

  vUv = uv;
  vSeed = aData.z;
  vShade = aData.w;
  vDist = d;
  vRotC = ca;
  vRotS = sa;

  float fadeFar = 1.0 - smoothstep(uFadeFar * 0.70, uFadeFar, d);
  float fadeNear = smoothstep(uFadeNear * 0.25, uFadeNear, d);
  vOpacity = aData.y * fadeFar * fadeNear;
}
`,gt=`
uniform vec3 uSunDirView;
uniform vec3 uUpView;
uniform vec3 uSunColor;
uniform vec3 uShadowColor;
uniform vec3 uFogColor;
uniform float uOpacity;
uniform float uDarken;
uniform float uRim;
uniform float uFogDensity;
uniform float uTime;
uniform float uFlash;

varying vec2 vUv;
varying float vOpacity;
varying float vSeed;
varying float vShade;
varying float vDist;
varying float vRotC;
varying float vRotS;

${nt}

void main() {
  vec2 d = vUv - 0.5;
  float r2 = dot(d, d) * 4.0;
  if (r2 >= 1.0) discard;
  float r = sqrt(r2);

  // irregular soft edge
  float n = cl_fbm3(d * 3.4 + vec2(vSeed * 53.17, vSeed * 29.41) + vec2(0.0, uTime * 0.014));
  // the noise only erodes the outside: the core stays solid so puffs never
  // turn into rings
  float erode = (n - 0.5) * 0.62 * smoothstep(0.08, 0.62, r);
  float cover = 1.0 - smoothstep(0.26, 0.96, r + erode);
  // envelope to exactly zero at the sprite boundary: no hard circular cut
  cover *= 1.0 - smoothstep(0.74, 1.0, r);
  if (cover <= 0.004) discard;

  // fake volumetric normal (hemisphere facing the camera), unrotated into view space
  vec3 nrm = vec3(d * 2.0, sqrt(max(0.0, 1.0 - r2)));
  nrm.xy = vec2(nrm.x * vRotC - nrm.y * vRotS, nrm.x * vRotS + nrm.y * vRotC);
  nrm = normalize(nrm);

  float ndl = dot(nrm, uSunDirView);
  float up = dot(nrm, uUpView);
  float back = clamp(-ndl, 0.0, 1.0);

  float lit = smoothstep(-0.45, 0.80, ndl);
  vec3 col = mix(uShadowColor, uSunColor, lit);

  // bottoms are darker, tops catch the sky
  float vertical = 0.5 + 0.5 * up;
  col *= mix(1.0 - uDarken, 1.0, vertical * 0.75 + 0.25 * vShade);

  // sun on our side: bright rim where the silhouette thins out
  float thin = cover * (1.0 - cover) * 4.0;
  col += uSunColor * pow(clamp(ndl, 0.0, 1.0), 4.0) * uRim * thin;
  // sun behind the cloud: forward scattering blazes through the thin parts
  float rimThin = 1.0 - cover;
  col += uSunColor * pow(back, 2.2) * uRim * rimThin * rimThin * 1.7;
  col += uSunColor * uFlash * 0.4;

  float alpha = cover * vOpacity * uOpacity;

  float fd = 1.0 - exp(-vDist * vDist * uFogDensity * uFogDensity);
  col = mix(col, uFogColor, fd * 0.9);

  if (alpha <= 0.003) discard;
  gl_FragColor = vec4(col, clamp(alpha, 0.0, 1.0));
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}
`,Ct=`
attribute vec3 aCenter;
attribute vec4 aData;   // x size, y opacity, z seed, w tilt

varying vec2 vUv;
varying float vOpacity;
varying float vSeed;
varying float vNdotV;
varying float vFwd;
varying float vDist;

uniform vec3 uSunDir;
uniform float uFadeFar;

void main() {
  float t = aData.w;
  // horizontal sheet with a small tilt so it never reads as a flat card
  vec3 local = vec3(position.x, (position.x * t * 0.35 + position.y * t), position.y) * aData.x;
  vec3 world = aCenter + local;

  vec4 mv = viewMatrix * vec4(world, 1.0);
  gl_Position = projectionMatrix * mv;

  vec3 toCam = cameraPosition - world;
  float d = length(toCam);
  vec3 vdir = toCam / max(1.0, d);

  vUv = uv;
  vSeed = aData.z;
  vDist = max(0.05, -mv.z);
  // slab thickness: grazing views see much more of the sheet
  vNdotV = abs(vdir.y);
  vFwd = pow(clamp(dot(-vdir, uSunDir), 0.0, 1.0), 7.0);
  // fade out as the camera crosses the sheet's plane so passing through is smooth
  float camFade = smoothstep(1.5, 22.0, abs(cameraPosition.y - aCenter.y));
  vOpacity = aData.y * camFade * (1.0 - smoothstep(uFadeFar * 0.65, uFadeFar, d));
}
`,St=`
uniform vec3 uSunColor;
uniform vec3 uShadowColor;
uniform vec3 uFogColor;
uniform float uOpacity;
uniform float uTime;
uniform float uFogDensity;
uniform float uSunUp;
uniform float uFlash;

varying vec2 vUv;
varying float vOpacity;
varying float vSeed;
varying float vNdotV;
varying float vFwd;
varying float vDist;

${nt}

void main() {
  vec2 d = vUv - 0.5;
  float r = length(d) * 2.0;
  if (r >= 1.0) discard;
  float edge = 1.0 - smoothstep(0.35, 1.0, r);

  vec2 p = vUv * 3.1 + vec2(vSeed * 31.7, vSeed * 17.3) + vec2(uTime * 0.008, -uTime * 0.005);
  float n = cl_fbm3(p) * 0.65 + cl_fbm2(p * 2.7 + 11.0) * 0.35;
  float a = smoothstep(0.40, 0.86, n) * edge;
  if (a <= 0.004) discard;

  // slab thickness, capped so edge-on sheets do not blow out
  float thick = clamp(1.0 / max(0.18, vNdotV), 1.0, 2.6);

  vec3 col = mix(uShadowColor, uSunColor, 0.35 + 0.65 * uSunUp);
  col += uSunColor * vFwd * 0.6;
  col += uSunColor * uFlash * 0.45;

  float alpha = a * vOpacity * uOpacity * thick;

  float fd = 1.0 - exp(-vDist * vDist * uFogDensity * uFogDensity);
  col = mix(col, uFogColor, fd * 0.9);

  gl_FragColor = vec4(col, clamp(alpha, 0.0, 0.60));
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}
`;function ct(){const h=new dt(1,1,1,1),t=new mt;return t.index=h.index,t.setAttribute("position",h.attributes.position),t.setAttribute("uv",h.attributes.uv),t.instanceCount=0,t.boundingSphere=new ht(new k,1e7),t}function st(h,t,e){t.start=0,t.count=e;const a=h.updateRanges;a.length=0,a[0]=t,h.needsUpdate=!0}function it(h,t){return t==null||(typeof t=="number"||typeof t=="string"?h.set(t):h.copy(t)),h}function J(h){return h<0?0:h>1?1:h}function Ft(h,t,e){const a=J((e-h)/(t-h));return a*a*(3-2*a)}function H(h,t,e){const a=e*.5;let r=h-t+a;return r=r%e,r<0&&(r+=e),t+r-a}class Dt{constructor(t,e={}){this.scene=t||null,this.opts=e;const a=new ft(e.seed??"clouds");this.seaY=e.seaY??-60,this.time=0,this.cloudiness=q.clamp(e.cloudiness??.45,0,1),this._cloudTarget=this.cloudiness,this.wind=new k(.9,0,.35),this.quality=1,this.group=new pt,this.group.name="clouds",this._fogColor=new b,e.fogColor!==void 0?it(this._fogColor,e.fogColor):this._fogColor.copy(Z.uFogColorLow.value),this._sunColor=new b().copy(Z.uSunColor.value),this._litColor=new b().copy(this._sunColor),this._dim=1,this._sunDir=new k().copy(Z.uSunDir.value).normalize(),this._shadowColor=new b(6977158),this._drift=new B(0,0),this._clusterDrift=new B(0,0),this._wispDrift=new B(0,0),this._buildSea(e),this._buildClusters(e,a.stream("cumulus")),this._buildWisps(e,a.stream("wisps")),this._tmpV=new k,this._tmpV2=new k,this._camPos=new k,this._viewM=new vt,this.stats={clusters:0,puffs:0,wisps:0},this._applyCloudiness(),this.scene&&this.scene.add(this.group)}_buildSea(t){const e=t.seaSize??6e3,a=new dt(e,e,1,1);a.rotateX(-Math.PI/2),a.boundingSphere=new ht(new k,e);const r=new tt({uniforms:{uSunDir:{value:new k().copy(this._sunDir)},uSunColor:{value:new b().copy(this._sunColor)},uShadowColor:{value:new b().copy(this._shadowColor)},uFogColor:{value:new b().copy(this._fogColor)},uDrift:{value:new B},uTime:{value:0},uScale:{value:t.seaScale??.0042},uCloudiness:{value:this.cloudiness},uOpacity:{value:t.seaOpacity??1},uLayers:{value:2},uFadeStart:{value:t.seaFadeStart??e*.26},uFadeEnd:{value:t.seaFadeEnd??e*.46},uFlash:{value:0},uSwirl:{value:t.seaSwirl??1.1}},vertexShader:wt,fragmentShader:yt,transparent:!0,depthWrite:!1,depthTest:!0,side:ot,blending:et});r.name="cloud_sea";const l=new at(a,r);l.name="cloud_sea",l.position.set(0,this.seaY,0),l.renderOrder=-20,l.frustumCulled=!1,l.castShadow=!1,l.receiveShadow=!1,this.group.add(l),this.sea=l,this.seaMat=r}_buildClusters(t,e){const a=t.clusters??34,r=t.puffsMin??9,l=t.puffsMax??17,f=t.region??2600,o=t.clusterYMin??20,i=t.clusterYMax??240,g=t.puffSizeMin??80,_=t.puffSizeMax??215;this.region=f,this.maxClusters=a;const u=new Float32Array(a),p=new Float32Array(a),y=new Float32Array(a),C=new Int32Array(a),z=new Int32Array(a),W=new Float32Array(a),V=new Float32Array(a);let U=0;for(let n=0;n<a;n++)z[n]=e.int(r,l),C[n]=U,U+=z[n];const v=U,R=new Float32Array(v),A=new Float32Array(v),x=new Float32Array(v),P=new Float32Array(v),Y=new Float32Array(v),m=new Float32Array(v),M=new Float32Array(v);for(let n=0;n<a;n++){u[n]=(e.next()-.5)*f,p[n]=(e.next()-.5)*f,y[n]=o+Math.pow(e.next(),.8)*(i-o),W[n]=.7+e.next()*.7,V[n]=.62+e.next()*.38;const K=z[n],L=60+e.next()*150,E=.34+e.next()*.26;for(let D=0;D<K;D++){const w=C[n]+D,I=e.next()*Math.PI*2,N=D<2?D*.12:Math.pow(e.next(),.95),G=e.next();R[w]=Math.cos(I)*N*L,x[w]=Math.sin(I)*N*L*(.75+e.next()*.5),A[w]=(Math.pow(G,1.7)-.18)*L*E*2*(.25+.75*N);const X=q.clamp(A[w]/(L*E)*.5+.5,0,1);P[w]=(g+e.next()*(_-g))*(.72+X*.5)*(1-N*.22)*(D<2?1.25:1),Y[w]=e.next(),m[w]=.55+e.next()*.45,M[w]=X}}const O=ct(),T=new Float32Array(v*3),s=new Float32Array(v*4),S=new $(T,3),F=new $(s,4);S.setUsage(Q),F.setUsage(Q),O.setAttribute("aCenter",S),O.setAttribute("aData",F);const d=new tt({uniforms:{uSunDirView:{value:new k(0,1,0)},uUpView:{value:new k(0,1,0)},uSunColor:{value:new b().copy(this._sunColor)},uShadowColor:{value:new b().copy(this._shadowColor)},uFogColor:{value:new b().copy(this._fogColor)},uOpacity:{value:1},uDarken:{value:t.puffDarken??.52},uRim:{value:t.puffRim??.85},uFogDensity:{value:t.fogDensity??35e-5},uFadeFar:{value:t.puffFadeFar??f*.58},uFadeNear:{value:t.puffFadeNear??90},uTime:{value:0},uFlash:{value:0}},vertexShader:_t,fragmentShader:gt,transparent:!0,depthWrite:!1,depthTest:!0,blending:et,side:ot});d.name="cloud_puffs";const c=new at(O,d);c.name="cloud_puffs",c.frustumCulled=!1,c.matrixAutoUpdate=!1,c.renderOrder=4,c.castShadow=!1,c.receiveShadow=!1,this.group.add(c),this.clusters={mesh:c,geo:O,mat:d,aCenter:S,aData:F,centers:T,data:s,maxPuffs:v,maxClusters:a,cBaseX:u,cBaseZ:p,cY:y,cOff:C,cNum:z,cSpeed:W,cOpacity:V,pX:R,pY:A,pZ:x,pS:P,pSeed:Y,pOp:m,pShade:M,sCenter:new Float32Array(v*3),sData:new Float32Array(v*4),sDist:new Float32Array(v),order:new Uint16Array(v),orderCount:-1,active:a,rCenter:{start:0,count:0},rData:{start:0,count:0}}}_buildWisps(t,e){const a=t.wisps??6,r=Math.max(1,t.wispSubsheets??3),l=t.wispSubGap??7.5,f=a*r,o=t.wispSize??1100,i=t.wispRegion??2200,g=t.wispY??92,_=t.wispSpread??55,u=ct(),p=new Float32Array(f*3),y=new Float32Array(f*4),C=new Float32Array(f),z=new Float32Array(f),W=new Float32Array(f),V=new Float32Array(f),U=new Float32Array(f);for(let P=0;P<a;P++){const Y=(e.next()-.5)*i,m=(e.next()-.5)*i,M=g+(e.next()-.5)*_*2,O=.55+e.next()*.8,T=.3+e.next()*.45,s=o*(.65+e.next()*.8),S=(e.next()-.5)*.22,F=e.next();for(let d=0;d<r;d++){const c=P*r+d,n=r>1?d/(r-1)*2-1:0;C[c]=Y,z[c]=m,W[c]=M+n*l,V[c]=O*(1+n*.06),U[c]=T*(1-Math.abs(n)*.42)/(.55+.45*r),y[c*4+0]=s*(1-Math.abs(n)*.1),y[c*4+1]=U[c],y[c*4+2]=(F+d*.317)%1,y[c*4+3]=S}}const v=new $(p,3),R=new $(y,4);v.setUsage(Q),R.setUsage(Q),u.setAttribute("aCenter",v),u.setAttribute("aData",R),u.instanceCount=0;const A=new tt({uniforms:{uSunDir:{value:new k().copy(this._sunDir)},uSunColor:{value:new b().copy(this._sunColor)},uShadowColor:{value:new b().copy(this._shadowColor)},uFogColor:{value:new b().copy(this._fogColor)},uOpacity:{value:1},uTime:{value:0},uFogDensity:{value:t.fogDensity??35e-5},uSunUp:{value:.6},uFadeFar:{value:t.wispFadeFar??i*.85},uFlash:{value:0}},vertexShader:Ct,fragmentShader:St,transparent:!0,depthWrite:!1,depthTest:!0,blending:et,side:ot});A.name="cloud_wisps";const x=new at(u,A);x.name="cloud_wisps",x.frustumCulled=!1,x.matrixAutoUpdate=!1,x.renderOrder=6,x.castShadow=!1,x.receiveShadow=!1,this.group.add(x),this.wispLayer={mesh:x,geo:u,mat:A,aCenter:v,aData:R,centers:p,data:y,count:f,sheets:a,sub:r,region:i,baseX:C,baseZ:z,baseY:W,speed:V,opacity:U,rCenter:{start:0,count:0},rData:{start:0,count:0}}}setCloudiness(t){return this._cloudTarget=q.clamp(t,0,1),this}setCloudinessImmediate(t){return this.cloudiness=this._cloudTarget=q.clamp(t,0,1),this._applyCloudiness(),this}setWind(t){return t&&this.wind.set(t.x,t.y!==void 0?t.y:0,t.z),this}setQuality(t){return this.quality=q.clamp(t,.3,1),this.seaMat.uniforms.uLayers.value=this.quality>.75?2:this.quality>.45?1:0,this._applyCloudiness(),this}_applyCloudiness(){const t=this.cloudiness,e=this.clusters;e.activeF=Math.max(0,e.maxClusters*(.18+.82*t)*this.quality),e.active=Math.min(e.maxClusters,Math.ceil(e.activeF)),e.mat.uniforms.uOpacity.value=.52+.48*t,e.mat.uniforms.uDarken.value=(this.opts.puffDarken??.52)*(.75+.55*t),this.seaMat.uniforms.uCloudiness.value=t,this.wispLayer.mat.uniforms.uOpacity.value=(.45+.75*t)*(this.opts.wispOpacity??1)}update(t,e){t>0||(t=0),t>.25&&(t=.25),this.time+=t;const a=e&&e.camera?e.camera:null;if(e?(e.wind&&this.wind.set(e.wind.x,e.wind.y||0,e.wind.z),e.cloudiness!==void 0&&(this._cloudTarget=q.clamp(e.cloudiness,0,1)),e.sunDir&&this._sunDir.copy(e.sunDir).normalize(),e.sunColor&&it(this._sunColor,e.sunColor),e.fogColor&&it(this._fogColor,e.fogColor),e.time!==void 0&&(this.time=e.time)):(this._sunDir.copy(Z.uSunDir.value).normalize(),this._sunColor.copy(Z.uSunColor.value)),this.cloudiness!==this._cloudTarget){const y=.22*t,C=this._cloudTarget-this.cloudiness;this.cloudiness+=Math.abs(C)<y?C:Math.sign(C)*y,this._applyCloudiness()}a&&(this._camPos.setFromMatrixPosition(a.matrixWorld),this._viewM.copy(a.matrixWorld).invert());const r=this._camPos.x,l=this._camPos.y,f=this._camPos.z,o=this._sunColor,i=this._shadowColor;i.copy(this._fogColor),i.r=i.r*.42+o.r*.1,i.g=i.g*.44+o.g*.1,i.b=i.b*.54+o.b*.13;const g=Ft(-.05,.18,this._sunDir.y),_=J((this.cloudiness-.45)/.55)*g,u=J((this.cloudiness-.75)/.25)*g;this._dim=(1-.4*_)*(1-.5*u),this._litColor.copy(this._sunColor).multiplyScalar(this._dim);const p=e&&e.flash?e.flash:0;return this._updateSea(t,r,f,p),this._updateClusters(t,a,r,l,f,p),this._updateWisps(t,a,r,l,f,p),this}_updateSea(t,e,a,r){const l=this.seaMat.uniforms;this._drift.x+=this.wind.x*t*2.2,this._drift.y+=this.wind.z*t*2.2,l.uDrift.value.copy(this._drift),l.uTime.value=this.time,l.uSunDir.value.copy(this._sunDir),l.uSunColor.value.copy(this._litColor),l.uShadowColor.value.copy(this._shadowColor),l.uFogColor.value.copy(this._fogColor),l.uFlash.value=r,this.sea.position.set(e,this.seaY,a)}_updateClusters(t,e,a,r,l,f){const o=this.clusters,i=o.mat.uniforms;i.uSunColor.value.copy(this._litColor),i.uShadowColor.value.copy(this._shadowColor),i.uFogColor.value.copy(this._fogColor),i.uTime.value=this.time,i.uFlash.value=f,e&&(i.uSunDirView.value.copy(this._sunDir).transformDirection(this._viewM),i.uUpView.value.set(0,1,0).transformDirection(this._viewM)),this._clusterDrift.x+=this.wind.x*t*1.5,this._clusterDrift.y+=this.wind.z*t*1.5;const g=this.region,_=this.opts.keepOut,u=o.sCenter,p=o.sData,y=o.sDist,C=o.pX,z=o.pY,W=o.pZ,V=o.pS,U=o.pSeed,v=o.pOp,R=o.pShade,A=Math.min(o.active,o.maxClusters),x=this._clusterDrift.x,P=this._clusterDrift.y,Y=o.activeF!==void 0?o.activeF:A;let m=0;for(let s=0;s<A;s++){const S=J(Y-s);if(S<=.002)continue;const F=o.cSpeed[s];let d=H(o.cBaseX[s]+x*F,a,g),c=H(o.cBaseZ[s]+P*F,l,g),n=o.cY[s];if(n+=Math.sin(this.time*.09+s*1.7)*6,_){const D=d-_.x,w=c-_.z;D*D+w*w<_.r*_.r&&n<_.top&&(n=_.top)}const K=o.cNum[s],L=o.cOff[s],E=o.cOpacity[s]*S;for(let D=0;D<K;D++){const w=L+D,I=d+C[w],N=n+z[w],G=c+W[w],X=m*3,j=m*4;u[X]=I,u[X+1]=N,u[X+2]=G,p[j]=V[w],p[j+1]=v[w]*E,p[j+2]=U[w],p[j+3]=R[w];const rt=I-a,lt=N-r,ut=G-l;y[m]=rt*rt+lt*lt+ut*ut,m++}}const M=o.order;if(o.orderCount!==m){for(let s=0;s<m;s++)M[s]=s;o.orderCount=m}for(let s=1;s<m;s++){const S=M[s],F=y[S];let d=s-1;for(;d>=0&&y[M[d]]<F;)M[d+1]=M[d],d--;M[d+1]=S}const O=o.centers,T=o.data;for(let s=0;s<m;s++){const S=M[s],F=S*3,d=S*4,c=s*3,n=s*4;O[c]=u[F],O[c+1]=u[F+1],O[c+2]=u[F+2],T[n]=p[d],T[n+1]=p[d+1],T[n+2]=p[d+2],T[n+3]=p[d+3]}o.geo.instanceCount=m,m>0&&(st(o.aCenter,o.rCenter,m*3),st(o.aData,o.rData,m*4)),o.mesh.visible=m>0,this.stats.clusters=A,this.stats.puffs=m}_updateWisps(t,e,a,r,l,f){const o=this.wispLayer,i=o.mat.uniforms;i.uSunColor.value.copy(this._litColor),i.uShadowColor.value.copy(this._shadowColor),i.uFogColor.value.copy(this._fogColor),i.uSunDir.value.copy(this._sunDir),i.uSunUp.value=q.clamp(this._sunDir.y*.5+.5,0,1),i.uTime.value=this.time,i.uFlash.value=f,this._wispDrift.x+=this.wind.x*t*3.4,this._wispDrift.y+=this.wind.z*t*3.4;const g=o.centers,_=o.region;for(let u=0;u<o.count;u++){const p=o.speed[u],y=H(o.baseX[u]+this._wispDrift.x*p,a,_),C=H(o.baseZ[u]+this._wispDrift.y*p,l,_),z=o.baseY[u]+Math.sin(this.time*.07+u*2.3)*4;g[u*3]=y,g[u*3+1]=z,g[u*3+2]=C}st(o.aCenter,o.rCenter,o.count*3),o.geo.instanceCount=o.count,this.stats.wisps=o.sheets}dispose(){this.sea.geometry.dispose(),this.seaMat.dispose(),this.clusters.geo.dispose(),this.clusters.mat.dispose(),this.wispLayer.geo.dispose(),this.wispLayer.mat.dispose(),this.group.parent&&this.group.parent.remove(this.group)}}export{Dt as CloudLayer,Dt as default};
