import{R as Mt,e as et,V as S,G as Ft,C as W,v as j,f as At,Q as Ct,E as Pt,m as st,h as it,S as rt,n as lt,N as ht,a as ot,o as ct,p as Dt,q as Rt,r as kt,j as K,I as Vt,s as X,t as It,L as Ot,u as Et}from"./index-3qLlDtcF.js";const qt=`
attribute vec3 aColor;
attribute float aSize;
attribute float aAlpha;
attribute float aRot;
attribute float aStretch;

uniform float uViewHeight;   // half of the drawing buffer height, in device pixels
uniform float uSizeScale;
uniform vec2  uNearFade;     // (start, end) of the near fade, in sprite radii

varying vec3 vColor;
varying float vAlpha;
varying float vRot;
varying float vStretch;
varying float vDepth;
varying float vWorldY;

void main() {
  vec4 worldPos = modelMatrix * vec4(position, 1.0);
  vec4 mv = viewMatrix * worldPos;
  gl_Position = projectionMatrix * mv;

  float dist = max(0.05, -mv.z);
  // true perspective size attenuation (includes the fov term three's PointsMaterial omits)
  float px = aSize * uSizeScale * projectionMatrix[1][1] * uViewHeight / dist;

  // --- near-camera fade -------------------------------------------------------
  // A point sprite is a flat camera-facing disc with no thickness, so as soon as
  // the camera gets close to (or inside) one it stops reading as a puff of
  // steam and becomes a large pale disc smeared across the frame — the same
  // failure the precipitation volume has, and the reason chimneys and relief
  // valves flashed white discs when the tour camera swung past them.
  //
  // The criterion has to be relative, not an absolute distance: a 0.2-unit
  // spark at 3 units is fine, a 5-unit smoke puff at 3 units is not. dist /
  // radius is exactly the sprite's angular size: at 3.6 the sprite is half the
  // screen tall, at 1.2 it is three times the screen. Fade over that range.
  float radius = max(aSize * uSizeScale * 0.5, 0.02);
  float nearFade = smoothstep(uNearFade.x, uNearFade.y, dist / radius);
  float a = aAlpha * nearFade;
  // Nothing left to show: collapse the sprite so a faded-out puff right on the
  // lens does not still rasterise a quarter of a megapixel of discarded frags.
  gl_PointSize = a > 0.0008 ? clamp(px, 0.0, 500.0) : 0.0;

  vColor = aColor;
  vAlpha = a;
  vRot = aRot;
  vStretch = aStretch;
  vDepth = dist;
  vWorldY = worldPos.y;
}
`,jt=`
uniform float uSoft;      // edge softness (0 = hard disc, 1 = all falloff)
uniform float uCore;      // hot-core brightening
uniform float uNoise;     // procedural lumpiness of the sprite outline
uniform float uRotOffset; // shared screen-space rotation (rain streaks)
uniform vec2  uStretch;   // sprite anisotropy
uniform float uTime;
uniform float uOpacity;

uniform vec3  uFogColor;
uniform float uFogDensity;
uniform vec3  uFogColorLow;
uniform float uFogHeight;
uniform float uFogFalloff;

varying vec3 vColor;
varying float vAlpha;
varying float vRot;
varying float vStretch;
varying float vDepth;
varying float vWorldY;

float fxHash(vec2 p) {
  p = fract(p * vec2(127.1, 311.7));
  p += dot(p, p + 34.77);
  return fract(p.x * p.y * 95.4307);
}
float fxNoise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  float a = fxHash(i);
  float b = fxHash(i + vec2(1.0, 0.0));
  float c = fxHash(i + vec2(0.0, 1.0));
  float d = fxHash(i + vec2(1.0, 1.0));
  return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
}

void main() {
  vec2 uv = gl_PointCoord - 0.5;
  float ang = vRot + uRotOffset;
  float s = sin(ang), c = cos(ang);
  uv = vec2(c * uv.x - s * uv.y, s * uv.x + c * uv.y);
  uv.x *= uStretch.x * vStretch;
  uv.y *= uStretch.y;

  float r = length(uv) * 2.0;
  if (uNoise > 0.0) {
    // lumpy outline so puffs are not perfect circles
    float n = fxNoise(uv * 5.0 + vec2(vRot * 7.0, uTime * 0.11));
    r += (n - 0.5) * uNoise;
  }
  if (r >= 1.0) discard;

  float a = 1.0 - smoothstep(1.0 - uSoft, 1.0, r);
  a *= a;
  vec3 col = vColor * (1.0 + uCore * (1.0 - smoothstep(0.0, 0.5, r)));
  float alpha = a * vAlpha * uOpacity;

  // --- atmosphere: distance fog + the same height fog the voxel world uses ---
  float fd = 1.0 - exp(-vDepth * vDepth * uFogDensity * uFogDensity);
  float hf = exp(-max(0.0, vWorldY - uFogHeight) * uFogFalloff);
  float distF = 1.0 - exp(-vDepth * 0.0016);
  float low = clamp(hf * distF * 1.25, 0.0, 0.92);

  #ifdef FX_ADDITIVE
    // cooling ramp: dim embers/sparks drift toward deep red
    col = mix(col * vec3(1.0, 0.44, 0.16), col, clamp(vAlpha * 2.2, 0.0, 1.0));
    alpha *= (1.0 - fd) * (1.0 - low * 0.85);
  #else
    col = mix(col, uFogColor, fd);
    col = mix(col, uFogColorLow, low);
  #endif

  if (alpha <= 0.0025) discard;
  gl_FragColor = vec4(col, alpha);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}
`,Ut=`
attribute float aSeed;
attribute float aScale;

uniform vec3 uCamPos;
uniform vec3 uDrift;
uniform vec3 uBox;        // full size of the toroidal volume
uniform float uViewHeight;
uniform float uSize;
uniform float uFlutter;
uniform float uTime;
uniform float uIntensity;

varying float vAlpha;
varying float vSeed;
varying float vDepth;

void main() {
  vec3 hb = uBox * 0.5;
  // world-anchored particle, wrapped toroidally into the box centred on the camera
  vec3 rel = position + uDrift - uCamPos;
  rel = mod(rel + hb, uBox) - hb;

  // flutter (snow) — cheap pseudo-turbulence
  if (uFlutter > 0.0) {
    rel += vec3(
      sin(uTime * 1.7 + aSeed * 31.4),
      sin(uTime * 1.1 + aSeed * 11.7) * 0.35,
      cos(uTime * 1.3 + aSeed * 23.1)
    ) * uFlutter;
  }

  vec3 world = uCamPos + rel;
  vec4 mv = viewMatrix * vec4(world, 1.0);
  gl_Position = projectionMatrix * mv;

  float dist = max(0.05, -mv.z);
  gl_PointSize = clamp(uSize * aScale * projectionMatrix[1][1] * uViewHeight / dist, 0.8, 120.0);

  // soft toroidal edge so wrapping is never visible, plus a near-camera fade
  float radial = length(rel.xz) / max(1.0, hb.x);
  float edge = 1.0 - smoothstep(0.84, 1.0, radial);
  float vert = 1.0 - smoothstep(0.86, 1.0, abs(rel.y) / max(1.0, hb.y));
  // Flakes/drops near the lens project to huge white discs. The fade has to
  // reach well past the point where a sprite stops reading as a streak, or the
  // few survivors look like dirt on the lens.
  float nearFade = smoothstep(2.0, 20.0, dist);
  vAlpha = edge * vert * nearFade * uIntensity;
  vSeed = aSeed;
  vDepth = dist;
}
`,Ht=`
uniform vec3 uColor;
uniform float uOpacity;
uniform vec2 uStretch;
uniform float uRotOffset;
uniform float uSoft;
uniform vec3 uFogColor;
uniform float uFogDensity;

varying float vAlpha;
varying float vSeed;
varying float vDepth;

void main() {
  vec2 uv = gl_PointCoord - 0.5;
  float s = sin(uRotOffset), c = cos(uRotOffset);
  uv = vec2(c * uv.x - s * uv.y, s * uv.x + c * uv.y);
  uv.x *= uStretch.x;
  uv.y *= uStretch.y;
  float r = length(uv) * 2.0;
  if (r >= 1.0) discard;
  float a = 1.0 - smoothstep(1.0 - uSoft, 1.0, r);
  a *= a;
  float alpha = a * vAlpha * uOpacity * (0.65 + 0.35 * fract(vSeed * 7.31));
  if (alpha <= 0.003) discard;
  float fd = 1.0 - exp(-vDepth * vDepth * uFogDensity * uFogDensity);
  vec3 col = mix(uColor, uFogColor, fd * 0.8);
  gl_FragColor = vec4(col, alpha);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}
`,Bt=[{name:"smoke",cap:2600,additive:!1,soft:.95,core:0,noise:.34,fadeIn:.18,fadeOut:.6,fadePow:2,alignVel:!1,stretch:[1,1],order:10},{name:"steam",cap:1800,additive:!1,soft:.98,core:.18,noise:.26,fadeIn:.12,fadeOut:.65,fadePow:2,alignVel:!1,stretch:[1,1],order:10},{name:"dust",cap:1200,additive:!1,soft:.92,core:0,noise:.3,fadeIn:.1,fadeOut:.6,fadePow:2,alignVel:!1,stretch:[1,1],order:10},{name:"leaves",cap:700,additive:!1,soft:.45,core:.05,noise:.14,fadeIn:.08,fadeOut:.28,fadePow:1,alignVel:!1,stretch:[1.35,1],order:10},{name:"splash",cap:700,additive:!1,soft:.55,core:.25,noise:0,fadeIn:0,fadeOut:.55,fadePow:1,alignVel:!0,stretch:[1,1],order:10},{name:"sparks",cap:1500,additive:!0,soft:.6,core:.9,noise:0,fadeIn:0,fadeOut:.7,fadePow:2,alignVel:!0,stretch:[1,1],order:11},{name:"embers",cap:800,additive:!0,soft:.8,core:.7,noise:.1,fadeIn:.15,fadeOut:.5,fadePow:2,alignVel:!1,stretch:[1,1],order:11},{name:"motes",cap:900,additive:!0,soft:.9,core:.95,noise:0,fadeIn:.22,fadeOut:.45,fadePow:2,alignVel:!1,stretch:[1,1],order:11}],ut=0,ft=1,dt=2,M=Math.PI*2;class Lt{constructor(t,e){this.name=t.name,this.capacity=e,this.count=0,this.cursor=0,this.recycled=0,this.additive=t.additive,this.fadeIn=t.fadeIn,this.fadeInInv=t.fadeIn>0?1/t.fadeIn:0,this.fadeOutInv=1/t.fadeOut,this.fadePow=t.fadePow,this.alignVel=t.alignVel,this.aPos=new Float32Array(e*3),this.aCol=new Float32Array(e*3),this.aSize=new Float32Array(e),this.aAlpha=new Float32Array(e),this.aRot=new Float32Array(e),this.aStretch=new Float32Array(e);for(let s=0;s<e;s++)this.aPos[s*3+1]=-1e6,this.aStretch[s]=1;this.vel=new Float32Array(e*3),this.life=new Float32Array(e),this.invMax=new Float32Array(e),this.size0=new Float32Array(e),this.size1=new Float32Array(e),this.alpha0=new Float32Array(e),this.grav=new Float32Array(e),this.drag=new Float32Array(e),this.windMul=new Float32Array(e),this.rotVel=new Float32Array(e),this.swayAmp=new Float32Array(e),this.swayFreq=new Float32Array(e),this.swayPhase=new Float32Array(e),this.mode=new Uint8Array(e),this.colorDirty=!0,this.stretchDirty=!0,this.lastCount=0,this._rPos={start:0,count:0},this._rCol={start:0,count:0},this._rSize={start:0,count:0},this._rAlpha={start:0,count:0},this._rRot={start:0,count:0},this._rStretch={start:0,count:0}}swap(t,e){if(t===e)return;const s=t*3,i=e*3,o=this.aPos,a=this.aCol,r=this.vel;o[s]=o[i],o[s+1]=o[i+1],o[s+2]=o[i+2],a[s]=a[i],a[s+1]=a[i+1],a[s+2]=a[i+2],r[s]=r[i],r[s+1]=r[i+1],r[s+2]=r[i+2],this.aSize[t]=this.aSize[e],this.aAlpha[t]=this.aAlpha[e],this.aRot[t]=this.aRot[e],this.aStretch[t]=this.aStretch[e],this.life[t]=this.life[e],this.invMax[t]=this.invMax[e],this.size0[t]=this.size0[e],this.size1[t]=this.size1[e],this.alpha0[t]=this.alpha0[e],this.grav[t]=this.grav[e],this.drag[t]=this.drag[e],this.windMul[t]=this.windMul[e],this.rotVel[t]=this.rotVel[e],this.swayAmp[t]=this.swayAmp[e],this.swayFreq[t]=this.swayFreq[e],this.swayPhase[t]=this.swayPhase[e],this.mode[t]=this.mode[e]}}function z(F){return new W(F)}function pt(F,t){return t==null||(typeof t=="number"||typeof t=="string"?F.set(t):F.copy(t)),F}class Nt{constructor(t,e={}){this.scene=t||null,this.opts=e,this.rng=new Mt(e.seed??"fx"),this.time=0,this.quality=et.clamp(e.quality??1,.2,1),this.cullDistance=e.cullDistance??460,this.lodDistance=e.lodDistance??150,this._cull2=this.cullDistance*this.cullDistance,this._lod2=this.lodDistance*this.lodDistance,this.emitScale=1,this.wind=new S(.9,0,.35),this.flash=0,this.flashPos=new S,this._flash0=0,this.group=new Ft,this.group.name="fx",this.group.matrixAutoUpdate=!1,this.group.frustumCulled=!1,this.width=1280,this.height=720,this.pixelRatio=typeof window<"u"&&window.devicePixelRatio?Math.min(window.devicePixelRatio,2):1,this._fogColor=new W().copy(j.uFogColorLow.value),e.fogColor!==void 0&&pt(this._fogColor,e.fogColor),this._fogDensity=e.fogDensity??.0016,this.pools=[],this.pool=Object.create(null);for(const s of Bt){const i=Math.max(48,Math.round(s.cap*this.quality)),o=new Lt(s,i);this._buildPoolObject(o,s),this.pools.push(o),this.pool[s.name]=o,this.group.add(o.points)}this._initDebris(Math.max(32,Math.round((e.debrisCapacity??400)*this.quality))),this._initPrecip(Math.max(1200,Math.round((e.precipCount??12e3)*this.quality))),this._initLightning(),this._emitters=[],this._emitterDirty=!1,this._E={x:0,y:0,z:0,vx:0,vy:0,vz:0,life:1,s0:1,s1:1,alpha:1,grav:0,drag:0,wind:1,rot:0,rotVel:0,stretch:1,mode:ut,swayAmp:0,swayFreq:0,r:1,g:1,b:1},this._tmpV=new S,this._tmpV2=new S,this._tmpM=new At,this._tmpQ=new Ct,this._tmpE=new Pt(0,0,0,"YXZ"),this._tmpS=new S(1,1,1),this._tmpC=new W,this._camRight=new S(1,0,0),this._camUp=new S(0,1,0),this._camPos=new S,this.colors={smokeDark:z(3815998),smokeMid:z(6052704),smokeSoot:z(2368298),steam:z(15922936),steamWarm:z(15264984),sparkHot:z(16771496),sparkMid:z(16751146),ember:z(16742954),emberHot:z(16761962),dust:z(12562066),dustPale:z(13286560),water:z(10474728),waterDeep:z(6269129),leaf:z(4160055),leafDark:z(3038250),leafAutumn:z(11892010),aether:z(7336191),aetherDeep:z(2795465)},this.stats={active:0,debris:0,precip:0,emitters:0,bolts:0,pools:Object.create(null)};for(const s of this.pools)this.stats.pools[s.name]=0;this.stats.pools.debris=0,this.resize(this.width,this.height,this.pixelRatio),this.scene&&this.scene.add(this.group)}_buildPoolObject(t,e){const s=new st,i=(r,h)=>{const f=new X(r,h);return f.setUsage(K),f};s.setAttribute("position",i(t.aPos,3)),s.setAttribute("aColor",i(t.aCol,3)),s.setAttribute("aSize",i(t.aSize,1)),s.setAttribute("aAlpha",i(t.aAlpha,1)),s.setAttribute("aRot",i(t.aRot,1)),s.setAttribute("aStretch",i(t.aStretch,1)),s.setDrawRange(0,0),s.boundingSphere=new it(new S,1e7);const o=new rt({uniforms:{uViewHeight:{value:360},uSizeScale:{value:1},uNearFade:{value:new ot(1.2,4)},uSoft:{value:e.soft},uCore:{value:e.core},uNoise:{value:e.noise},uRotOffset:{value:0},uStretch:{value:new ot(e.stretch[0],e.stretch[1])},uTime:{value:0},uOpacity:{value:1},uFogColor:{value:this._fogColor},uFogDensity:{value:this._fogDensity},uFogColorLow:{value:new W().copy(j.uFogColorLow.value)},uFogHeight:{value:j.uFogHeight.value},uFogFalloff:{value:j.uFogHeightFalloff.value}},vertexShader:qt,fragmentShader:jt,transparent:!0,depthTest:!0,depthWrite:!1,blending:e.additive?lt:ht,defines:e.additive?{FX_ADDITIVE:""}:{}});o.name="fx_"+e.name;const a=new ct(s,o);a.name="fx_"+e.name,a.frustumCulled=!1,a.matrixAutoUpdate=!1,a.renderOrder=e.order,a.castShadow=!1,a.receiveShadow=!1,t.geo=s,t.mat=o,t.points=a,t.attrPos=s.attributes.position,t.attrCol=s.attributes.aColor,t.attrSize=s.attributes.aSize,t.attrAlpha=s.attributes.aAlpha,t.attrRot=s.attributes.aRot,t.attrStretch=s.attributes.aStretch}_initDebris(t){const e=new Dt(1,1,1),s=new Rt({roughness:.85,metalness:0,flatShading:!0});s.name="fx_debris";const i=new kt(e,s,t);i.instanceMatrix.setUsage(K),i.instanceColor=new Vt(new Float32Array(t*3).fill(1),3),i.instanceColor.setUsage(K),i.frustumCulled=!1,i.castShadow=!!this.opts.debrisShadows,i.receiveShadow=!1,i.count=0,i.name="fx_debris",i.renderOrder=1,this.group.add(i),this.debrisPool={name:"debris",capacity:t,count:0,cursor:0,recycled:0,mesh:i,geo:e,mat:s,pos:new Float32Array(t*3),vel:new Float32Array(t*3),rot:new Float32Array(t*3),rotVel:new Float32Array(t*3),col:new Float32Array(t*3),life:new Float32Array(t),invMax:new Float32Array(t),scale:new Float32Array(t),floorY:new Float32Array(t),state:new Uint8Array(t),lastCount:0}}_initPrecip(t){this.precipCapacity=t;const e=new Float32Array(t*3),s=new Float32Array(t),i=new Float32Array(t),o=this.rng.stream("precip");for(let c=0;c<t;c++)e[c*3]=o.next(),e[c*3+1]=o.next(),e[c*3+2]=o.next(),s[c]=o.next(),i[c]=.65+o.next()*.7;this._precipUnit=e.slice();const a=new st,r=new X(e,3);r.setUsage(It),a.setAttribute("position",r),a.setAttribute("aSeed",new X(s,1)),a.setAttribute("aScale",new X(i,1)),a.setDrawRange(0,0),a.boundingSphere=new it(new S,1e7);const h=new rt({uniforms:{uCamPos:{value:new S},uDrift:{value:new S},uBox:{value:new S(140,90,140)},uViewHeight:{value:360},uSize:{value:.5},uFlutter:{value:0},uTime:{value:0},uIntensity:{value:0},uColor:{value:z(13624048)},uOpacity:{value:.5},uStretch:{value:new ot(1,1)},uRotOffset:{value:0},uSoft:{value:.8},uFogColor:{value:this._fogColor},uFogDensity:{value:this._fogDensity}},vertexShader:Ut,fragmentShader:Ht,transparent:!0,depthTest:!0,depthWrite:!1,blending:ht});h.name="fx_precip";const f=new ct(a,h);f.name="fx_precip",f.frustumCulled=!1,f.matrixAutoUpdate=!1,f.renderOrder=12,f.visible=!1,this.group.add(f),this.precip={geo:a,mat:h,points:f,attrPos:r,kind:"none",pendingKind:null,pendingIntensity:0,intensity:0,target:0,drift:h.uniforms.uDrift.value,box:h.uniforms.uBox.value,fall:20,windMul:1,flutter:0,sizeBase:.5,stretchX:1,soft:.8,opacity:.5,boxSet:""},this._precipSetKind("none")}_initLightning(){this.bolts=[];const t=220;for(let e=0;e<3;e++){const s=new Float32Array(t*6),i=new st,o=new X(s,3);o.setUsage(K),i.setAttribute("position",o),i.setDrawRange(0,0),i.boundingSphere=new it(new S,1e7);const a=new Ot({color:new W(14479359),transparent:!0,opacity:0,depthWrite:!1,depthTest:!0,blending:lt,toneMapped:!1}),r=new Et(i,a);r.frustumCulled=!1,r.matrixAutoUpdate=!1,r.renderOrder=13,r.visible=!1,r.name="fx_bolt"+e,this.group.add(r),this.bolts.push({positions:s,geo:i,attr:o,mat:a,obj:r,life:0,maxLife:.28,maxSeg:t,segs:0,phase:0,range:{start:0,count:0}})}this._boltIdx=0,this._branchStack=[];for(let e=0;e<24;e++)this._branchStack.push({x:0,y:0,z:0,dx:0,dy:-1,dz:0,len:0,steps:0,jit:0,depth:0})}_alloc(t){if(t.count<t.capacity)return t.count++;const e=t.capacity,s=t.cursor%e;let i=s,o=t.life[s];for(let a=1;a<24;a++){const r=(s+a)%e,h=t.life[r];h<o&&(o=h,i=r)}return t.cursor=(s+24)%e,t.recycled++,i}_emit(t){const e=this._alloc(t),s=this._E,i=e*3;t.aPos[i]=s.x,t.aPos[i+1]=s.y,t.aPos[i+2]=s.z,t.vel[i]=s.vx,t.vel[i+1]=s.vy,t.vel[i+2]=s.vz,t.aCol[i]=s.r,t.aCol[i+1]=s.g,t.aCol[i+2]=s.b;const o=s.life>.02?s.life:.02;return t.life[e]=o,t.invMax[e]=1/o,t.size0[e]=s.s0,t.size1[e]=s.s1,t.alpha0[e]=s.alpha,t.grav[e]=s.grav,t.drag[e]=s.drag,t.windMul[e]=s.wind,t.rotVel[e]=s.rotVel,t.mode[e]=s.mode,t.swayAmp[e]=s.swayAmp,t.swayFreq[e]=s.swayFreq,t.swayPhase[e]=this.rng.next()*M,t.aRot[e]=s.rot,t.aSize[e]=s.s0,t.aStretch[e]=s.stretch,t.aAlpha[e]=t.fadeIn<=1e-4?s.alpha:0,t.colorDirty=!0,t.stretchDirty=!0,e}_reset(){const t=this._E;return t.x=0,t.y=0,t.z=0,t.vx=0,t.vy=0,t.vz=0,t.life=1,t.s0=1,t.s1=1,t.alpha=1,t.grav=0,t.drag=0,t.wind=1,t.rot=0,t.rotVel=0,t.stretch=1,t.mode=ut,t.swayAmp=0,t.swayFreq=0,t.r=1,t.g=1,t.b=1,t}_color(t,e){const s=this._E;if(t==null)return;let i=t;if((typeof t=="number"||typeof t=="string")&&(i=this._tmpC.set(t)),s.r=i.r,s.g=i.g,s.b=i.b,e){const o=1+(this.rng.next()-.5)*e;s.r*=o,s.g*=o,s.b*=o}}_mix(t,e,s){const i=this._E;i.r=t.r+(e.r-t.r)*s,i.g=t.g+(e.g-t.g)*s,i.b=t.b+(e.b-t.b)*s}_pos(t,e,s){const i=this._tmpV;return typeof t=="number"?i.set(t,e||0,s||0):t?i.set(t.x||0,t.y||0,t.z||0):i.set(0,0,0),i}_dir(t,e,s,i){const o=this._tmpV2;return t&&typeof t=="object"?o.set(t.x||0,t.y||0,t.z||0):o.set(e,s,i),o.lengthSq()<1e-8&&o.set(e,s,i),o.normalize()}setWind(t){return t&&this.wind.set(t.x,t.y!==void 0?t.y:0,t.z),this}setQuality(t){return this.emitScale=et.clamp(t,.1,1),this}setSpriteNearFade(t,e){for(const s of this.pools)s.mat.uniforms.uNearFade.value.set(t,e);return this}setPoolOpacity(t,e){const s=this.pool[t];return s&&(s.mat.uniforms.uOpacity.value=e),this}setFog(t,e){if(t!=null&&pt(this._fogColor,t),e!==void 0){this._fogDensity=e;for(const s of this.pools)s.mat.uniforms.uFogDensity.value=e;this.precip.mat.uniforms.uFogDensity.value=e}return this}clear(){for(const t of this.pools)t.count=0,t.geo.setDrawRange(0,0);this.debrisPool.count=0,this.debrisPool.mesh.count=0;for(const t of this.bolts)t.life=0,t.obj.visible=!1;return this.flash=0,this._flash0=0,this}smoke(t,e,s,i){let o=i;if(typeof t!="number"){o=e;const d=this._pos(t);t=d.x,e=d.y,s=d.z}o=o||k;const a=o.count||1,r=this.pool.smoke,h=this.rng,f=o.size??1.6,c=o.spread??.45,n=o.velocity??1.5;for(let d=0;d<a;d++){const x=this._reset();x.x=t+(h.next()-.5)*c,x.y=e+(h.next()-.5)*c*.5,x.z=s+(h.next()-.5)*c,x.vx=(h.next()-.5)*n*.35,x.vy=n*(.7+h.next()*.6),x.vz=(h.next()-.5)*n*.35,x.life=(o.lifetime??5)*(.75+h.next()*.5),x.s0=f*(.7+h.next()*.5),x.s1=x.s0*(o.growth??3.4),x.alpha=(o.alpha??.42)*(.8+h.next()*.4),x.grav=o.rise??.22,x.drag=.42,x.wind=1,x.rot=h.next()*M,x.rotVel=(h.next()-.5)*.5,o.color!==void 0?this._color(o.color,.14):this._mix(this.colors.smokeDark,this.colors.smokeMid,h.next()),this._emit(r)}return this}addSmokeStack(t,e={}){const s=this._pos(t);return this._addEmitter("smoke",s.x,s.y,s.z,e)}steam(t,e,s){const i=s||k,o=this._pos(t),a=o.x,r=o.y,h=o.z,f=this._dir(e,0,1,0),c=f.x,n=f.y,d=f.z,x=i.count??4,l=this.pool.steam,m=this.rng,p=i.speed??7,v=i.spread??.35,u=i.size??.65;for(let b=0;b<x;b++){const y=this._reset();y.x=a+(m.next()-.5)*.25,y.y=r+(m.next()-.5)*.25,y.z=h+(m.next()-.5)*.25;const _=p*(.6+m.next()*.8);y.vx=c*_+(m.next()-.5)*p*v,y.vy=n*_+(m.next()-.5)*p*v,y.vz=d*_+(m.next()-.5)*p*v,y.life=(i.lifetime??.95)*(.7+m.next()*.6),y.s0=u*(.7+m.next()*.6),y.s1=y.s0*(i.growth??5),y.alpha=(i.alpha??.62)*(.8+m.next()*.35),y.grav=.9,y.drag=2.6,y.wind=.8,y.rot=m.next()*M,y.rotVel=(m.next()-.5)*1.6,i.color!==void 0?this._color(i.color,.06):this._mix(this.colors.steam,this.colors.steamWarm,m.next()*.5),this._emit(l)}return this}addSteamVent(t,e,s={}){const i=this._pos(t),o=this._addEmitter("steam",i.x,i.y,i.z,s),a=this._dir(e,0,1,0);return o.dir.copy(a),o}sparks(t,e,s,i){const o=i||k,a=this._pos(t),r=a.x,h=a.y,f=a.z,c=this._dir(e,0,1,0),n=c.x,d=c.y,x=c.z,l=s??10,m=this.pool.sparks,p=this.rng,v=o.speed??9,u=o.spread??.55,b=o.size??.16,y=o.colorHot?this._tmpC.set(o.colorHot):this.colors.sparkHot;for(let _=0;_<l;_++){const g=this._reset();g.x=r+(p.next()-.5)*.18,g.y=h+(p.next()-.5)*.18,g.z=f+(p.next()-.5)*.18;const A=v*(.35+p.next()*1);g.vx=n*A+(p.next()-.5)*v*u,g.vy=d*A+(p.next()-.5)*v*u,g.vz=x*A+(p.next()-.5)*v*u,g.life=(o.lifetime??.7)*(.45+p.next()*.9),g.s0=b*(.7+p.next()*.7),g.s1=g.s0*.35,g.alpha=o.alpha??1,g.grav=o.gravity??-17,g.drag=.5,g.wind=.12,g.rotVel=0,g.stretch=1,o.color!==void 0?this._color(o.color,.12):this._mix(this.colors.sparkMid,y,p.next()),this._emit(m)}return this}embers(t,e,s){const i=s||k,o=this._pos(t),a=o.x,r=o.y,h=o.z,f=e??3,c=this.pool.embers,n=this.rng,d=i.spread??.6;for(let x=0;x<f;x++){const l=this._reset();l.x=a+(n.next()-.5)*d,l.y=r+n.next()*.4,l.z=h+(n.next()-.5)*d,l.vx=(n.next()-.5)*.8,l.vy=(i.velocity??1.3)*(.6+n.next()*.9),l.vz=(n.next()-.5)*.8,l.life=(i.lifetime??3.6)*(.6+n.next()*.8),l.s0=(i.size??.22)*(.7+n.next()*.8),l.s1=l.s0*.55,l.alpha=i.alpha??.8,l.grav=.18,l.drag=.7,l.wind=.75,l.mode=dt,l.swayAmp=1.1+n.next()*1.4,l.swayFreq=1.4+n.next()*1.6,i.color!==void 0?this._color(i.color,.1):this._mix(this.colors.ember,this.colors.emberHot,n.next()),this._emit(c)}return this}dust(t,e,s){const i=s||k,o=this._pos(t),a=o.x,r=o.y,h=o.z,f=e??8,c=this.pool.dust,n=this.rng,d=i.speed??2.6,x=i.size??1,l=i.radial!==!1;for(let m=0;m<f;m++){const p=this._reset(),v=n.next()*M,u=(i.radius??.5)*Math.sqrt(n.next());p.x=a+Math.cos(v)*u,p.y=r+n.next()*.3,p.z=h+Math.sin(v)*u;const b=d*(.5+n.next()*.8);l?(p.vx=Math.cos(v)*b,p.vz=Math.sin(v)*b,p.vy=b*(.18+n.next()*.35)):(p.vx=(n.next()-.5)*b,p.vy=b*(.4+n.next()*.6),p.vz=(n.next()-.5)*b),p.life=(i.lifetime??1.6)*(.7+n.next()*.7),p.s0=x*(.7+n.next()*.7),p.s1=p.s0*(i.growth??3),p.alpha=(i.alpha??.34)*(.75+n.next()*.5),p.grav=-.5,p.drag=2,p.wind=.9,p.rot=n.next()*M,p.rotVel=(n.next()-.5)*.9,i.color!==void 0?this._color(i.color,.12):this._mix(this.colors.dust,this.colors.dustPale,n.next()),this._emit(c)}return this}splash(t,e,s){const i=s||k,o=this._pos(t),a=o.x,r=o.y,h=o.z,f=e??8,c=this.pool.splash,n=this.rng,d=i.speed??4.5;for(let x=0;x<f;x++){const l=this._reset(),m=n.next()*M,p=(i.radius??.3)*Math.sqrt(n.next());l.x=a+Math.cos(m)*p,l.y=r+.05+n.next()*.1,l.z=h+Math.sin(m)*p;const v=d*(.35+n.next()*.9);l.vx=Math.cos(m)*v*.55,l.vy=v*(.8+n.next()*.7),l.vz=Math.sin(m)*v*.55,l.life=(i.lifetime??.8)*(.6+n.next()*.8),l.s0=(i.size??.16)*(.7+n.next()*.8),l.s1=l.s0*.7,l.alpha=i.alpha??.8,l.grav=-15,l.drag=.25,l.wind=.2,i.color!==void 0?this._color(i.color,.1):this._mix(this.colors.waterDeep,this.colors.water,n.next()),this._emit(c)}return this}leaves(t,e,s){const i=s||k,o=this._pos(t),a=o.x,r=o.y,h=o.z,f=e??4,c=this.pool.leaves,n=this.rng,d=i.spread??1.4;for(let x=0;x<f;x++){const l=this._reset();l.x=a+(n.next()-.5)*d,l.y=r+(n.next()-.5)*d*.6,l.z=h+(n.next()-.5)*d,l.vx=(n.next()-.5)*1.2,l.vy=-.3-n.next()*.5,l.vz=(n.next()-.5)*1.2,l.life=(i.lifetime??5)*(.6+n.next()*.8),l.s0=(i.size??.26)*(.7+n.next()*.8),l.s1=l.s0,l.alpha=i.alpha??.95,l.grav=-1.1,l.drag=1.5,l.wind=1.1,l.rot=n.next()*M,l.rotVel=(n.next()-.5)*3.2,l.stretch=1.1+n.next()*.5,l.mode=ft,l.swayAmp=2.2+n.next()*2.6,l.swayFreq=1.8+n.next()*1.8,i.color!==void 0?this._color(i.color,.16):n.next()<.5?this._mix(this.colors.leafDark,this.colors.leaf,n.next()):this._mix(this.colors.leaf,this.colors.leafAutumn,n.next()),this._emit(c)}return this}aetherMotes(t,e,s){const i=s||k,o=this._pos(t),a=o.x,r=o.y,h=o.z,f=e??3,c=this.pool.motes,n=this.rng,d=i.spread??.9;for(let x=0;x<f;x++){const l=this._reset(),m=n.next()*M,p=d*Math.sqrt(n.next());l.x=a+Math.cos(m)*p,l.y=r+(n.next()-.5)*d*.7,l.z=h+Math.sin(m)*p,l.vx=-Math.sin(m)*.5,l.vy=(i.velocity??.8)*(.5+n.next()*.9),l.vz=Math.cos(m)*.5,l.life=(i.lifetime??4.2)*(.6+n.next()*.8),l.s0=(i.size??.3)*(.6+n.next()*.9),l.s1=l.s0*.4,l.alpha=i.alpha??.75,l.grav=.08,l.drag=.5,l.wind=.25,l.mode=dt,l.swayAmp=1.3+n.next()*1.8,l.swayFreq=1.1+n.next()*1.3,i.color!==void 0?this._color(i.color,.1):this._mix(this.colors.aetherDeep,this.colors.aether,.35+n.next()*.65),this._emit(c)}return this}debris(t,e,s){const i=s||k,o=this._pos(t),a=o.x,r=o.y,h=o.z,f=e??6,c=this.debrisPool,n=this.rng,d=i.speed??4.5,x=i.scale??.3,l=i.floorY!==void 0?i.floorY:r-(i.drop??.6);let m=i.color!==void 0?this._tmpC.set(i.color):null;for(let p=0;p<f;p++){const v=this._allocDebris(),u=v*3;c.pos[u]=a+(n.next()-.5)*(i.spread??.5),c.pos[u+1]=r+n.next()*.3,c.pos[u+2]=h+(n.next()-.5)*(i.spread??.5);const b=n.next()*M,y=d*(.3+n.next()*.9);c.vel[u]=Math.cos(b)*y*.7,c.vel[u+1]=y*((i.up??.9)+n.next()*.6),c.vel[u+2]=Math.sin(b)*y*.7,c.rot[u]=n.next()*M,c.rot[u+1]=n.next()*M,c.rot[u+2]=n.next()*M,c.rotVel[u]=(n.next()-.5)*9,c.rotVel[u+1]=(n.next()-.5)*9,c.rotVel[u+2]=(n.next()-.5)*9;const _=(i.lifetime??2.6)*(.7+n.next()*.7);if(c.life[v]=_,c.invMax[v]=1/_,c.scale[v]=x*(.6+n.next()*.8),c.floorY[v]=l+n.next()*c.scale[v]*.07,c.state[v]=0,m){const g=.86+n.next()*.28;c.col[u]=m.r*g,c.col[u+1]=m.g*g,c.col[u+2]=m.b*g}else{const g=.12+n.next()*.18;c.col[u]=g*1.15,c.col[u+1]=g,c.col[u+2]=g*.85}}return this}_allocDebris(){const t=this.debrisPool;if(t.count<t.capacity)return t.count++;const e=t.capacity,s=t.cursor%e;let i=s,o=t.life[s];for(let a=1;a<16;a++){const r=(s+a)%e;t.life[r]<o&&(o=t.life[r],i=r)}return t.cursor=(s+16)%e,t.recycled++,i}_addEmitter(t,e,s,i,o){const a=this,r={kind:t,pos:new S(e,s,i),dir:new S(0,1,0),rate:o.rate??8,baseRate:o.rate??8,accum:0,enabled:o.enabled!==!1,dead:!1,pulse:o.pulse??0,pulseRate:o.pulseRate??1.2,phase:this.rng.next()*M,opts:Object.assign({},o),setRate(h){return this.rate=h,this.baseRate=h,this},setPosition(h,f,c){return typeof h=="number"?this.pos.set(h,f,c):h&&this.pos.set(h.x,h.y,h.z),this},setDirection(h,f,c){return typeof h=="number"?this.dir.set(h,f,c):h&&this.dir.set(h.x,h.y,h.z),this.dir.lengthSq()<1e-8&&this.dir.set(0,1,0),this.dir.normalize(),this},setColor(h){return this.opts.color=h,this},setEnabled(h){return this.enabled=!!h,this},burst(h){const f=this.opts,c=f.count;return f.count=h??6,this.kind==="smoke"?a.smoke(this.pos.x,this.pos.y,this.pos.z,f):a.steam(this.pos,this.dir,f),f.count=c,this},remove(){return this.dead=!0,a._emitterDirty=!0,this}};return this._emitters.push(r),r}lightning(t,e,s,i){const o=i||k,a=this._pos(t,e,s),r=this.bolts[this._boltIdx%this.bolts.length];this._boltIdx++,this._buildBolt(r,a.x,a.y,a.z,o),r.maxLife=o.lifetime??.22+this.rng.next()*.14,r.life=r.maxLife,r.phase=this.rng.next()*100,r.obj.visible=!0,this._boltGlow(r,o);const h=o.intensity??1;return this._flash0=Math.max(this._flash0,h),this.flash=Math.max(this.flash,h),this.flashPos.set(a.x,a.y,a.z),this}_boltGlow(t,e){const s=t.segs;if(s<2)return;const i=this.pool.motes,o=t.positions,a=this.rng,r=Math.min(18,s),h=Math.max(1,s/r|0),f=this._tmpC.set(e.glowColor!==void 0?e.glowColor:12574975);for(let c=0;c<s;c+=h){const n=c*6,d=this._reset();d.x=o[n],d.y=o[n+1],d.z=o[n+2],d.life=.16+a.next()*.16,d.s0=3+a.next()*3.5,d.s1=d.s0*1.7,d.alpha=.55,d.drag=1,d.wind=.2,d.r=f.r,d.g=f.g,d.b=f.b,this._emit(i)}}_buildBolt(t,e,s,i,o){const a=this.rng,r=t.positions,h=t.maxSeg;let f=0;const c=this._branchStack;let n=0;const d=c[n++];for(d.x=e,d.y=s,d.z=i,d.dx=(a.next()-.5)*.5,d.dy=-1,d.dz=(a.next()-.5)*.5,d.len=o.length??70+a.next()*70,d.steps=16,d.jit=o.jitter??7,d.depth=0;n>0&&f<h-2;){const m=c[--n];let p=Math.sqrt(m.dx*m.dx+m.dy*m.dy+m.dz*m.dz)||1;const v=m.dx/p,u=m.dy/p,b=m.dz/p,y=m.len/m.steps;let _=m.x,g=m.y,A=m.z;for(let V=0;V<m.steps&&f<h-2;V++){const U=1-V/m.steps,L=_+v*y+(a.next()-.5)*m.jit*U,T=g+u*y+(a.next()-.5)*m.jit*.35*U,H=A+b*y+(a.next()-.5)*m.jit*U,O=f*6;if(r[O]=_,r[O+1]=g,r[O+2]=A,r[O+3]=L,r[O+4]=T,r[O+5]=H,f++,m.depth<2&&n<c.length-1&&V>1&&a.next()<(m.depth===0?.26:.14)){const C=c[n++];C.x=L,C.y=T,C.z=H,C.dx=v+(a.next()-.5)*1.6,C.dy=u*(.5+a.next()*.5),C.dz=b+(a.next()-.5)*1.6,C.len=m.len*(.22+a.next()*.3),C.steps=5+(a.next()*4|0),C.jit=m.jit*.7,C.depth=m.depth+1}_=L,g=T,A=H}}t.segs=f,t.geo.setDrawRange(0,f*2);const x=t.range;x.start=0,x.count=f*6;const l=t.attr.updateRanges;l.length=0,l[0]=x,t.attr.needsUpdate=!0}setPrecipitation(t,e=1){const s=this.precip,i=t||"none",o=i==="none"?0:et.clamp(e,0,1);return i!==s.kind?s.intensity>.02?(s.pendingKind=i,s.pendingIntensity=o,s.target=0):(this._precipSetKind(i),s.target=o,s.pendingKind=null):(s.target=o,s.pendingKind=null),this}_precipSetKind(t){const e=this.precip;e.kind=t;const s=e.mat.uniforms;t==="rain"?(e.fall=26,e.windMul=1,e.flutter=0,e.sizeBase=.85,e.stretchX=16,e.soft=.95,e.opacity=.3,s.uColor.value.copy(z(12835050)),this._precipBox(150,110,150)):t==="snow"?(e.fall=2.2,e.windMul=1.5,e.flutter=1.1,e.sizeBase=.34,e.stretchX=1,e.soft=.95,e.opacity=.7,s.uColor.value.copy(z(16054523)),this._precipBox(120,85,120)):t==="hail"?(e.fall=20,e.windMul=.6,e.flutter=.25,e.sizeBase=.3,e.stretchX=2.4,e.soft=.5,e.opacity=.8,s.uColor.value.copy(z(14676223)),this._precipBox(140,100,140)):(e.fall=0,e.windMul=0,e.flutter=0,e.sizeBase=.4,e.stretchX=1,e.soft=.8,e.opacity=0),s.uSize.value=e.sizeBase,s.uStretch.value.set(e.stretchX,1),s.uSoft.value=e.soft,s.uFlutter.value=e.flutter,e.drift.set(0,0,0)}_precipBox(t,e,s){const i=this.precip,o=t+"/"+e+"/"+s;if(i.boxSet===o)return;i.boxSet=o,i.box.set(t,e,s);const a=i.attrPos.array,r=this._precipUnit;for(let h=0,f=this.precipCapacity;h<f;h++){const c=h*3;a[c]=r[c]*t,a[c+1]=r[c+1]*e,a[c+2]=r[c+2]*s}i.attrPos.needsUpdate=!0}resize(t,e,s){this.width=t||this.width,this.height=e||this.height,s!==void 0&&s>0&&(this.pixelRatio=s);const i=this.height*this.pixelRatio*.5;for(const o of this.pools)o.mat.uniforms.uViewHeight.value=i;return this.precip.mat.uniforms.uViewHeight.value=i,this}update(t,e){t>0||(t=0),t>.1&&(t=.1),this.time+=t;const s=e&&e.camera?e.camera:null;if(e&&e.wind&&this.wind.set(e.wind.x,e.wind.y||0,e.wind.z),s){const n=s.matrixWorld.elements;this._camRight.set(n[0],n[1],n[2]),this._camUp.set(n[4],n[5],n[6]),this._camPos.set(n[12],n[13],n[14])}const i=j.uFogColorLow.value,o=j.uFogHeight.value,a=j.uFogHeightFalloff.value;this._updateEmitters(t);const r=this.wind.x,h=this.wind.y,f=this.wind.z;let c=0;for(let n=0;n<this.pools.length;n++){const d=this.pools[n],x=d.mat.uniforms;x.uTime.value=this.time,x.uFogColorLow.value.copy(i),x.uFogHeight.value=o,x.uFogFalloff.value=a,this._simulatePool(d,t,r,h,f),this._uploadPool(d),c+=d.count,this.stats.pools[d.name]=d.count}return this._updateDebris(t,r,f),this._updatePrecip(t,s),this._updateBolts(t),this.stats.active=c,this.stats.debris=this.debrisPool.count,this.stats.pools.debris=this.debrisPool.count,this.stats.emitters=this._emitters.length,this}_updateEmitters(t){const e=this._emitters,s=this._camPos;let i=0;for(let o=0;o<e.length;o++){const a=e[o];if(a.dead)continue;if(e[i++]=a,!a.enabled){a.accum=0;continue}const r=a.pos.x-s.x,h=a.pos.y-s.y,f=a.pos.z-s.z,c=r*r+h*h+f*f;if(c>this._cull2){a.accum=0;continue}let n=a.rate*this.emitScale;a.pulse>0&&(n*=1+a.pulse*Math.sin(this.time*a.pulseRate*M+a.phase),n<0&&(n=0));let d=1;if(c>this._lod2){const l=Math.max(.28,this._lod2/c);n*=l,d=Math.min(1.9,1/Math.sqrt(l))}a.accum+=n*t;let x=a.accum|0;if(x>0){a.accum-=x,x>10&&(x=10);const l=a.opts,m=l.size;d!==1&&(l.size=(m??(a.kind==="smoke"?1.6:.65))*d);const p=l.count;l.count=x,a.kind==="smoke"?this.smoke(a.pos.x,a.pos.y,a.pos.z,l):this.steam(a.pos,a.dir,l),l.size=m,l.count=p}}e.length=i,this._emitterDirty=!1}_simulatePool(t,e,s,i,o){const a=t.aPos,r=t.vel,h=t.life,f=t.invMax,c=t.size0,n=t.size1,d=t.alpha0,x=t.grav,l=t.drag,m=t.windMul,p=t.aSize,v=t.aAlpha,u=t.aRot,b=t.rotVel,y=t.aStretch,_=t.mode,g=t.swayAmp,A=t.swayFreq,V=t.swayPhase,U=t.fadeInInv,L=t.fadeOutInv,T=t.fadePow>=2,H=t.alignVel,O=this._camRight.x,C=this._camRight.y,mt=this._camRight.z,xt=this._camUp.x,vt=this._camUp.y,gt=this._camUp.z,yt=this.time;let N=t.count;for(let w=0;w<N;w++){const G=h[w]-e;if(G<=0){N--,t.swap(w,N),t.colorDirty=!0,t.stretchDirty=!0,w--;continue}h[w]=G;const I=w*3,Q=1-G*f[w];let D=r[I],E=r[I+1],R=r[I+2];const Z=Math.min(1,l[w]*e),J=m[w];D+=(s*J-D)*Z,E+=(i*J-E)*Z+x[w]*e,R+=(o*J-R)*Z;const nt=_[w];if(nt!==0){const P=yt*A[w]+V[w],q=g[w]*e;nt===ft?(D+=Math.cos(P)*q,R+=Math.sin(P*.7)*q*.6,u[w]+=Math.cos(P)*e*2):(D+=Math.cos(P)*q,R+=Math.sin(P)*q)}r[I]=D,r[I+1]=E,r[I+2]=R,a[I]+=D*e,a[I+1]+=E*e,a[I+2]+=R*e,p[w]=c[w]+(n[w]-c[w])*Q;const wt=1-Q;let $=d[w];if(U>0){const P=Q*U;$*=P<1?P:1}let Y=wt*L;if(Y>1&&(Y=1),$*=T?Y*Y:Y,v[w]=$,H){const P=D*O+E*C+R*mt,q=D*xt+E*vt+R*gt;u[w]=Math.atan2(P,-q);const _t=D*D+E*E+R*R,bt=Math.sqrt(P*P+q*q),tt=Math.sqrt(_t),zt=tt>1e-4?bt/tt:0;let St=1+Math.min(4.5,tt*.14)*zt;y[w]=St}else u[w]+=b[w]*e}H&&N>0&&(t.stretchDirty=!0),t.count=N}_uploadPool(t){const e=t.count;t.geo.setDrawRange(0,e),!(e===0&&t.lastCount===0)&&(t.lastCount=e,e!==0&&(B(t.attrPos,t._rPos,e*3),B(t.attrSize,t._rSize,e),B(t.attrAlpha,t._rAlpha,e),B(t.attrRot,t._rRot,e),t.colorDirty&&(B(t.attrCol,t._rCol,e*3),t.colorDirty=!1),t.stretchDirty&&(B(t.attrStretch,t._rStretch,e),t.stretchDirty=!1)))}_updateDebris(t,e,s){const i=this.debrisPool;let o=i.count;if(o===0){i.lastCount!==0&&(i.mesh.count=0,i.lastCount=0);return}const a=i.pos,r=i.vel,h=i.rot,f=i.rotVel,c=this._tmpM,n=this._tmpQ,d=this._tmpE,x=this._tmpS,l=this._tmpV,m=i.mesh.instanceColor.array;for(let p=0;p<o;p++){const v=i.life[p]-t;if(v<=0){o--,this._swapDebris(p,o),p--;continue}i.life[p]=v;const u=p*3,b=i.state[p];if(b<2){r[u+1]-=24*t,r[u]+=(e*.25-r[u])*Math.min(1,.6*t),r[u+2]+=(s*.25-r[u+2])*Math.min(1,.6*t),a[u]+=r[u]*t,a[u+1]+=r[u+1]*t,a[u+2]+=r[u+2]*t,h[u]+=f[u]*t,h[u+1]+=f[u+1]*t,h[u+2]+=f[u+2]*t;const A=i.floorY[p]+i.scale[p]*.5;if(a[u+1]<=A&&r[u+1]<0)if(a[u+1]=A,b===0)r[u+1]=-r[u+1]*.42,r[u]*=.55,r[u+2]*=.55,f[u]*=.4,f[u+1]*=.4,f[u+2]*=.4,i.state[p]=1;else{r[u]=0,r[u+1]=0,r[u+2]=0,f[u]=0,f[u+1]=0,f[u+2]=0;const V=i.floorY[p]*97.13%1-.5;h[u]=Math.round(h[u]/1.5707963)*1.5707963+V*.09,h[u+2]=Math.round(h[u+2]/1.5707963)*1.5707963-V*.07,i.state[p]=2}}const y=1-v*i.invMax[p];let _=1;y>.65&&(_=1-(y-.65)/.35),_<0&&(_=0);const g=i.scale[p]*_;d.set(h[u],h[u+1],h[u+2],"YXZ"),n.setFromEuler(d),x.set(g,g,g),l.set(a[u],a[u+1],a[u+2]),c.compose(l,n,x),i.mesh.setMatrixAt(p,c),m[u]=i.col[u]*_,m[u+1]=i.col[u+1]*_,m[u+2]=i.col[u+2]*_}i.count=o,i.mesh.count=o,i.lastCount=o,i.mesh.instanceMatrix.needsUpdate=!0,i.mesh.instanceColor.needsUpdate=!0}_swapDebris(t,e){if(t===e)return;const s=this.debrisPool,i=t*3,o=e*3;for(let a=0;a<3;a++)s.pos[i+a]=s.pos[o+a],s.vel[i+a]=s.vel[o+a],s.rot[i+a]=s.rot[o+a],s.rotVel[i+a]=s.rotVel[o+a],s.col[i+a]=s.col[o+a];s.life[t]=s.life[e],s.invMax[t]=s.invMax[e],s.scale[t]=s.scale[e],s.floorY[t]=s.floorY[e],s.state[t]=s.state[e]}_updatePrecip(t,e){const s=this.precip,i=.55;if(s.intensity<s.target?s.intensity=Math.min(s.target,s.intensity+i*t):s.intensity>s.target&&(s.intensity=Math.max(s.target,s.intensity-i*t)),s.pendingKind&&s.intensity<=.02){const d=s.pendingKind,x=s.pendingIntensity;s.pendingKind=null,this._precipSetKind(d),s.target=x}if(s.intensity<=.001&&s.target<=.001){s.points.visible&&(s.points.visible=!1,s.geo.setDrawRange(0,0)),this.stats.precip=0;return}s.points.visible=!0;const o=s.mat.uniforms,a=s.windMul,r=this.wind.x*a,h=-s.fall+this.wind.y*a*.4,f=this.wind.z*a,c=s.box;if(s.drift.x=at(s.drift.x+r*t,c.x),s.drift.y=at(s.drift.y+h*t,c.y),s.drift.z=at(s.drift.z+f*t,c.z),e&&o.uCamPos.value.copy(this._camPos),o.uTime.value=this.time,o.uIntensity.value=1,o.uOpacity.value=s.opacity*Math.min(1,s.intensity*1.25),e&&s.stretchX>1.05){const d=this._tmpV2.set(r,h,f);d.length(),d.transformDirection(e.matrixWorldInverse);const x=d.x,l=d.y,m=Math.sqrt(x*x+l*l);o.uRotOffset.value=Math.atan2(x,-l);const p=Math.min(1,m/1);o.uStretch.value.x=1+(s.stretchX-1)*p}else o.uRotOffset.value=0,o.uStretch.value.x=s.stretchX;const n=Math.max(0,Math.min(this.precipCapacity,Math.round(this.precipCapacity*Math.min(1,s.intensity))));s.geo.setDrawRange(0,n),this.stats.precip=n}_updateBolts(t){let e=0;for(let i=0;i<this.bolts.length;i++){const o=this.bolts[i];if(o.life<=0){o.obj.visible&&(o.obj.visible=!1);continue}if(o.life-=t,o.life<=0){o.life=0,o.obj.visible=!1,o.mat.opacity=0;continue}e++;const a=o.life/o.maxLife,r=.45+.55*Math.abs(Math.sin(this.time*47+o.phase)*Math.sin(this.time*19.7+o.phase*2.3));o.mat.opacity=Math.min(1,a*1.3)*r}this.stats.bolts=e,this._flash0*=Math.exp(-t*6.5),this._flash0<1e-4&&(this._flash0=0);const s=.55+.45*Math.sin(this.time*61)*Math.sin(this.time*23);this.flash=Math.min(1,this._flash0*(e>0?s:1))}dispose(){for(const t of this.pools)t.geo.dispose(),t.mat.dispose();this.debrisPool.geo.dispose(),this.debrisPool.mat.dispose(),this.precip.geo.dispose(),this.precip.mat.dispose();for(const t of this.bolts)t.geo.dispose(),t.mat.dispose();this.group.parent&&this.group.parent.remove(this.group),this._emitters.length=0}}const k=Object.freeze({});function B(F,t,e){t.start=0,t.count=e;const s=F.updateRanges;s.length=0,s[0]=t,F.needsUpdate=!0}function at(F,t){const e=F%t;return e<0?e+t:e}export{Nt as FXSystem,Nt as default};
