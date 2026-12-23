import{C as a,V as p,S,b as k,d as C,M}from"./index-3qLlDtcF.js";const x=[[-1,66058,263694,197897,0],[-.45,131852,461334,263692,525836],[-.31,329749,922152,461334,1445918],[-.21,659504,1908807,856100,2956344],[-.105,1384518,4469087,1514291,7024468],[-.04,2044256,8143957,2433848,12077628],[0,2771578,13922618,3814208,16738858],[.045,2973597,15440476,5130832,16753491],[.12,2976699,14269333,7962762,16767400],[.3,2582479,11980776,10135734,16773846],[.6,2055382,11061482,11056836,16775920],[1,1725391,10339046,11582664,16777215]],y=x.map(s=>[new a(s[1]),new a(s[2]),new a(s[3]),new a(s[4])]),T=`
varying vec3 vDir;

void main() {
  // Local-space position doubles as the view direction: the dome is a sphere
  // centred on the mesh origin, and the mesh is parked on the camera.
  vDir = position;
  vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
  gl_Position = projectionMatrix * mvPosition;
  // Pin to the far plane. Clip-space test is -w <= z <= w (inclusive), so z == w
  // survives clipping and the dome is independent of camera.far.
  gl_Position.z = gl_Position.w;
}
`,A=`
precision highp float;

uniform vec3  uZenith;
uniform vec3  uHorizon;
uniform vec3  uNadir;
uniform vec3  uSunTint;
uniform vec3  uHazeColor;
uniform vec3  uTint;
uniform vec3  uSunDir;
uniform vec3  uMoonDir;
uniform vec3  uAuroraDir;
uniform vec3  uAuroraColorLow;
uniform vec3  uAuroraColorHigh;
uniform float uSunElev;
uniform float uNight;
uniform float uDeepNight;
uniform float uCloudiness;
uniform float uFogDensity;
uniform float uTime;
uniform float uSunSize;
uniform float uSunIntensity;
uniform float uMoonSize;
uniform float uMoonIntensity;
uniform float uStarIntensity;
uniform float uMilkyWay;
uniform float uAurora;
uniform float uHorizonGlow;
uniform float uDither;
uniform float uExposure;
uniform float uOvercastDim;

varying vec3 vDir;

const float PI = 3.141592653589793;

// --- hashes (Dave Hoskins, "Hash without Sine") ---------------------------
float hash12(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}
float hash13(vec3 p3) {
  p3 = fract(p3 * 0.1031);
  p3 += dot(p3, p3.zyx + 31.32);
  return fract((p3.x + p3.y) * p3.z);
}
vec3 hash33(vec3 p3) {
  p3 = fract(p3 * vec3(0.1031, 0.1030, 0.0973));
  p3 += dot(p3, p3.yxz + 33.33);
  return fract((p3.xxy + p3.yxx) * p3.zyx);
}

// Trilinear value noise, used only for the milky way mottling.
float vnoise(vec3 p) {
  vec3 i = floor(p);
  vec3 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  float n000 = hash13(i + vec3(0.0, 0.0, 0.0));
  float n100 = hash13(i + vec3(1.0, 0.0, 0.0));
  float n010 = hash13(i + vec3(0.0, 1.0, 0.0));
  float n110 = hash13(i + vec3(1.0, 1.0, 0.0));
  float n001 = hash13(i + vec3(0.0, 0.0, 1.0));
  float n101 = hash13(i + vec3(1.0, 0.0, 1.0));
  float n011 = hash13(i + vec3(0.0, 1.0, 1.0));
  float n111 = hash13(i + vec3(1.0, 1.0, 1.0));
  return mix(
    mix(mix(n000, n100, f.x), mix(n010, n110, f.x), f.y),
    mix(mix(n001, n101, f.x), mix(n011, n111, f.x), f.y),
    f.z);
}

// Henyey-Greenstein phase function: cheap stand-in for Mie forward scattering
// in the aerosol layer, which is what makes the air around the sun glow.
float hgPhase(float c, float g) {
  float g2 = g * g;
  float d = 1.0 + g2 - 2.0 * g * c;
  return (1.0 - g2) / (12.56637061 * pow(max(d, 1e-4), 1.5));
}

// One octave of stars. scale sets angular density; each 3D cell that the view
// ray lands in may hold one star, offset inside the cell so it never clips on a
// cell boundary (offset <= 0.25, radius <= 0.11 in cell units).
vec3 starLayer(vec3 d, float scale, float density, float radius, float bright) {
  vec3 p = d * scale;
  vec3 ip = floor(p);
  vec3 fp = fract(p);
  vec3 r = hash33(ip + vec3(scale * 0.017));
  float keep = step(r.z, density);
  vec3 centre = vec3(0.5) + (r - 0.5) * 0.5;
  float dist = length(fp - centre);
  float core = 1.0 - smoothstep(0.0, radius, dist);
  // a few stars are much brighter than the rest
  float mag = pow(1.0 - min(r.z / max(density, 1e-4), 1.0), 1.8);
  // twinkle: slow scintillation, each star with its own rate and phase
  float tw = 0.62 + 0.38 * sin(uTime * (0.9 + r.x * 2.6) + r.y * 37.0);
  vec3 tintCol = mix(vec3(0.72, 0.82, 1.0), vec3(1.0, 0.84, 0.66), r.y);
  return tintCol * (core * core * keep * mag * tw * bright);
}

// Aurora curtain: a band of light at height h0 whose centre wobbles with the
// azimuth, with vertical striations that drift sideways over time.
// The striation frequency is deliberately modest (and smoothed by a second,
// lower-frequency envelope) because anything above ~40 cycles across the wedge
// aliases into moire once the dome is minified at the top of the screen.
float curtain(float az, float elev, float h0, float len, float seed) {
  // A drape hanging DOWN from a wavy top edge, not a horizontal ribbon. That is
  // what gives the aurora its characteristic vertical rays: the ray pattern is a
  // function of azimuth alone, so every streak stays exactly vertical.
  float wig = sin(az * 2.3 + uTime * 0.055 + seed) * 0.075
            + sin(az * 5.7 - uTime * 0.038 + seed * 2.3) * 0.036
            + sin(az * 11.3 + uTime * 0.021 + seed * 5.1) * 0.014;
  float top = h0 + wig;
  float below = top - elev;                       // > 0 inside the drape
  // Rays reach different depths, so the bottom of the curtain is ragged rather
  // than a flat hem. Without this the drape reads as a row of identical bars.
  float lenv = len * (0.42 + 0.58 * (0.5 + 0.5 * sin(az * 23.0 + seed * 7.0 + sin(az * 5.0) * 1.1)));
  float body = smoothstep(0.0, 0.022, below)      // crisp top edge
             * (1.0 - smoothstep(lenv * 0.18, lenv, below)); // long fade downward
  float rays = 0.30 + 0.70 * (0.5 + 0.5 * sin(az * 44.0 + seed * 11.0 + sin(az * 9.0 + seed) * 1.8));
  rays *= 0.55 + 0.45 * (0.5 + 0.5 * sin(az * 17.0 - uTime * 0.04 + seed * 3.0));
  return body * rays;
}

void main() {
  vec3 d = normalize(vDir);
  vec3 sunDir = normalize(uSunDir);
  vec3 moonDir = normalize(uMoonDir);

  // --- base vertical gradient ---------------------------------------------
  // Two terms. A broad ramp from a pale "upper horizon" to the zenith, then a
  // tight exponential band of the real horizon colour hugging the skyline. Real
  // skies do this: the blue holds almost all the way down and the warm/hazy
  // wash is confined to the last ten degrees or so. A single pow() ramp spreads
  // that wash over the whole dome and reads washed-out.
  float up = clamp(d.y, 0.0, 1.0);
  float down = clamp(-d.y, 0.0, 1.0);
  vec3 upperHorizon = mix(uHorizon, uZenith, 0.45);
  vec3 col = mix(upperHorizon, uZenith, pow(up, 0.30));
  float horizonBand = exp(-up * 9.5);
  col = mix(col, uHorizon, horizonBand * 0.82);
  col = mix(col, uNadir, pow(down, 0.55));

  // --- horizon warming towards the sun's azimuth ---------------------------
  vec3 flat3 = vec3(d.x, 0.0, d.z);
  float flatLen = max(length(flat3), 1e-4);
  flat3 /= flatLen;
  vec3 sunFlat = vec3(sunDir.x, 0.0, sunDir.z);
  sunFlat /= max(length(sunFlat), 1e-4);
  float azi = max(0.0, dot(flat3, sunFlat));
  float warm = pow(azi, 3.5) * exp(-max(0.0, d.y) * 3.2) * uHorizonGlow;
  col += uSunTint * warm * 0.34;

  // --- Mie forward scattering halo ----------------------------------------
  float cosT = dot(d, sunDir);
  // thicker air (and so more scattering) close to the horizon
  float airMass = exp(-max(0.0, d.y) * 1.6);
  // g = 0.72 rather than the more physical 0.78: the HG peak grows very fast
  // with g (2.93 at g=0.78 vs 1.75 at g=0.72 for cos = 1), and anything much
  // above ~0.4 at the solar point pushes several degrees of sky past the bloom
  // threshold and the sun turns into a white disc the size of a fist.
  float mie = hgPhase(cosT, 0.72) * 0.22 + hgPhase(cosT, 0.35) * 0.06;
  float sunUp = smoothstep(-0.22, 0.05, uSunElev);
  col += uSunTint * mie * airMass * (0.75 + 0.95 * (1.0 - abs(uSunElev))) * mix(0.12, 1.0, sunUp);

  // --- sun disc + bloom halo ----------------------------------------------
  float ang = acos(clamp(cosT, -1.0, 1.0));
  float disc = 1.0 - smoothstep(uSunSize * 0.86, uSunSize * 1.16, ang);
  // limb darkening: edge of the disc is slightly dimmer and warmer
  float limb = sqrt(max(0.0, 1.0 - pow(min(ang / uSunSize, 1.0), 2.0)));
  // atmospheric extinction reddens and dims the disc as it nears the horizon
  float extinct = mix(0.06, 1.0, smoothstep(-0.14, 0.07, uSunElev));
  // ...and so does cloud. Without this the disc stayed at full HDR intensity
  // through an overcast or a storm, so the one object that is definitely hidden
  // behind the deck was also the brightest thing on screen and bloomed through
  // the clouds drawn in front of it.
  float cloudHide = 1.0 - uCloudiness * 0.94;
  vec3 sunCol = mix(uSunTint, vec3(1.0, 0.98, 0.94), 0.35);
  col += sunCol * disc * (0.45 + 0.55 * limb) * uSunIntensity * extinct * cloudHide;
  // tight + wide glow around the disc. Kept deliberately small: UnrealBloom
  // downstream turns anything over ~1.0 into a very large flare, so a glow that
  // looks right in isolation here reads as a nuclear blast after post.
  float glowTight = pow(max(cosT, 0.0), 3400.0);
  float glowWide = pow(max(cosT, 0.0), 480.0);
  col += uSunTint * (glowTight * 0.55 + glowWide * 0.09) * extinct * (1.0 - uCloudiness * 0.7);

  // --- night-only features -------------------------------------------------
  // Uniform branch: fully coherent across the draw, so no divergence cost.
  if (uDeepNight > 0.004) {
    // uDeepNight, not uNight: street lamps come on at civil twilight but stars
    // are not actually visible until the sun is ~10 degrees down.
    float nf = uDeepNight * (1.0 - uCloudiness * 0.85);

    // stars (three octaves: sparse-bright, medium, dense-faint)
    vec3 stars = starLayer(d, 148.0, 0.40, 0.105, 1.00)
               + starLayer(d, 317.0, 0.30, 0.095, 0.55)
               + starLayer(d, 673.0, 0.22, 0.085, 0.26);
    // stars dim towards the hazy horizon
    stars *= smoothstep(-0.02, 0.22, d.y);
    col += stars * uStarIntensity * nf;

    // Milky way: a mottled band around an arbitrary galactic pole. The noise is
    // deliberately high frequency - at low frequencies it reads as a few fat
    // bright clouds rather than as unresolved starlight.
    vec3 gpole = normalize(vec3(0.42, 0.63, -0.65));
    float gd = dot(d, gpole);
    float band = exp(-gd * gd * 30.0);
    float mw = vnoise(d * 26.0) * 0.58 + vnoise(d * 67.0) * 0.42;
    mw = pow(clamp(mw * 1.30 - 0.30, 0.0, 1.0), 1.9);
    // a coarse dark-lane mask, like the dust lanes along the galactic plane
    float lane = 0.45 + 0.55 * smoothstep(0.35, 0.72, vnoise(d * 7.0));
    vec3 mwCol = mix(vec3(0.44, 0.50, 0.74), vec3(0.76, 0.70, 0.60), vnoise(d * 11.0));
    col += mwCol * band * mw * lane * uMilkyWay * nf * smoothstep(-0.01, 0.25, d.y);

    // aurora ribbons, high in the north
    if (uAurora > 0.001) {
      vec3 nFlat = vec3(uAuroraDir.x, 0.0, uAuroraDir.z);
      nFlat /= max(length(nFlat), 1e-4);
      float north = dot(flat3, nFlat);
      float side = flat3.x * nFlat.z - flat3.z * nFlat.x;
      float az = atan(side, north);
      // Confined to a wedge around due north and to the upper-middle of the
      // dome, so it stays a feature of the northern sky rather than a ceiling.
      // Confined to a wedge around due north and to the upper-middle of the
      // dome, so it stays a feature of the northern sky rather than a ceiling.
      float mask = smoothstep(0.26, 0.86, north)
                 * smoothstep(0.03, 0.17, d.y)
                 * (1.0 - smoothstep(0.46, 0.80, d.y));
      float a = curtain(az, d.y, 0.44, 0.20, 0.0) * 1.00
              + curtain(az, d.y, 0.55, 0.17, 2.7) * 0.55;
      a *= mask;
      // colour ramps green at the bottom to violet at the top (O2 then N2)
      vec3 aCol = mix(uAuroraColorLow, uAuroraColorHigh, clamp((d.y - 0.24) * 3.0, 0.0, 1.0));
      col += aCol * a * uAurora * nf;
    }
  }

  // --- moon with a geometrically correct phase -----------------------------
  {
    float mAng = acos(clamp(dot(d, moonDir), -1.0, 1.0));
    float mDisc = 1.0 - smoothstep(uMoonSize * 0.94, uMoonSize * 1.06, mAng);
    if (mDisc > 0.0) {
      // orthonormal basis on the moon's disc
      vec3 ref = abs(moonDir.y) > 0.985 ? vec3(1.0, 0.0, 0.0) : vec3(0.0, 1.0, 0.0);
      vec3 t = normalize(cross(moonDir, ref));
      vec3 b = cross(moonDir, t);
      vec2 mc = vec2(dot(d, t), dot(d, b)) / uMoonSize;
      float r2 = clamp(dot(mc, mc), 0.0, 1.0);
      // surface normal of the lunar sphere at this screen point (z towards us)
      vec3 n = mc.x * t + mc.y * b - sqrt(max(0.0, 1.0 - r2)) * moonDir;
      // the phase falls straight out of sun-vs-moon geometry
      float lit = clamp(dot(n, sunDir), 0.0, 1.0);
      lit = pow(lit, 0.55);
      // maria / crater mottling
      float mott = vnoise(n * 9.0) * 0.5 + vnoise(n * 26.0) * 0.5;
      float albedo = mix(0.78, 1.0, smoothstep(0.35, 0.72, mott));
      // earthshine keeps the dark limb faintly visible
      float shade = lit * albedo + 0.035;
      vec3 moonCol = vec3(1.0, 0.975, 0.93) * shade;
      // soft terminator-free edge + visible (faintly) during the day
      float vis = mix(0.18, 1.0, uNight) * (1.0 - uCloudiness * 0.9);
      col += moonCol * mDisc * uMoonIntensity * vis;
    }
    // moon halo
    float mGlow = pow(max(dot(d, moonDir), 0.0), 900.0) * 0.5
                + pow(max(dot(d, moonDir), 0.0), 90.0) * 0.07;
    col += vec3(0.70, 0.80, 1.0) * mGlow * uMoonIntensity * uNight * (1.0 - uCloudiness * 0.8);
  }

  // --- horizon haze band ----------------------------------------------------
  // A thin, dense band sitting on the horizon that thins out quickly going up,
  // and stays thick going down because we are looking into the cloud sea.
  float haze = exp(-max(0.0, d.y) * mix(19.0, 8.0, uFogDensity));
  haze = max(haze, (1.0 - smoothstep(-0.20, 0.0, d.y)) * 0.92);
  col = mix(col, uHazeColor, clamp(haze * (0.30 + 0.55 * uFogDensity), 0.0, 0.92));

  // --- overcast flattening --------------------------------------------------
  if (uCloudiness > 0.001) {
    float lum = dot(col, vec3(0.2126, 0.7152, 0.0722));
    vec3 overcast = mix(vec3(lum), uHazeColor * (0.55 + 0.45 * lum), 0.6);
    // A full deck leaves essentially no blue visible; at 0.6 a storm sky was
    // still reading as a washed-out blue day with the contrast taken out.
    col = mix(col, overcast, uCloudiness * 0.82);
  }

  // Heavy overcast does not just flatten the sky, it darkens it: a storm deck
  // is a few thousand cd/m2 where a clear zenith is eight. Rendering it at
  // clear-sky radiance is what drove the white-out, because every tone mapping
  // curve then has to fit a near-clipping sky and a city lit only by that sky
  // into the same frame. uOvercastDim is mirrored exactly in the CPU-side
  // readbacks below, so fog, the cloud decks and the dome all stay joined.
  col *= uTint * (uExposure * uOvercastDim);

  // --- dither ---------------------------------------------------------------
  // Static per-pixel offset (no time term, so it never shimmers) at roughly one
  // 8-bit code value. Kills the banding that a smooth sky gradient otherwise
  // shows after tone mapping.
  float dth = (hash12(gl_FragCoord.xy) - 0.5) * uDither;
  col += dth;

  gl_FragColor = vec4(max(col, 0.0), 1.0);

  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}
`,m=new a,f=new a,g=new p;class N{constructor(o,t={}){this.scene=o,this.camera=t.camera||null,this.radius=t.radius??9e3,this.enabled=!0,this.uniforms={uZenith:{value:new a(2582479)},uHorizon:{value:new a(11980776)},uNadir:{value:new a(10135734)},uSunTint:{value:new a(16773846)},uHazeColor:{value:new a(12833504)},uTint:{value:new a(16777215)},uSunDir:{value:new p(.4,.8,.3).normalize()},uMoonDir:{value:new p(-.4,-.8,-.3).normalize()},uAuroraDir:{value:(t.northDir?t.northDir.clone():new p(0,0,-1)).normalize()},uAuroraColorLow:{value:new a(4194216)},uAuroraColorHigh:{value:new a(8019199)},uSunElev:{value:.5},uNight:{value:0},uDeepNight:{value:0},uCloudiness:{value:0},uFogDensity:{value:.25},uTime:{value:0},uSunSize:{value:t.sunSize??.016},uSunIntensity:{value:t.sunIntensity??3.2},uMoonSize:{value:t.moonSize??.03},uMoonIntensity:{value:t.moonIntensity??1.5},uStarIntensity:{value:t.starIntensity??1},uMilkyWay:{value:t.milkyWay??.3},uAurora:{value:t.aurora??.2},uHorizonGlow:{value:1},uDither:{value:1/255},uExposure:{value:t.exposure??1},uOvercastDim:{value:1}},this.overcastDim=t.overcastDim??.46,this.material=new S({name:"SkyDome",uniforms:this.uniforms,vertexShader:T,fragmentShader:A,side:k,depthWrite:!1,depthTest:!1,fog:!1,toneMapped:!0}),this.geometry=new C(this.radius,64,40),this.mesh=new M(this.geometry,this.material),this.mesh.name="SkyDome",this.mesh.renderOrder=-1e3,this.mesh.frustumCulled=!1,this.mesh.matrixAutoUpdate=!0,o.add(this.mesh),this.skyColorAtHorizon=new a(11980776),this.ambientColor=new a(9416920),this.sunDiscColor=new a(16773846),this.nightFactor=0,this._time=0,this._lastElev=NaN}setCamera(o){this.camera=o}setStarIntensity(o){this.uniforms.uStarIntensity.value=o}setAurora(o){this.uniforms.uAurora.value=o}setMilkyWay(o){this.uniforms.uMilkyWay.value=o}setExposure(o){this.uniforms.uExposure.value=o}setNorthDir(o){this.uniforms.uAuroraDir.value.copy(o).normalize()}setQuality(o){o==="low"?(this.uniforms.uMilkyWay.value=0,this.uniforms.uAurora.value=0):o==="medium"?(this.uniforms.uMilkyWay.value=.2,this.uniforms.uAurora.value=.16):(this.uniforms.uMilkyWay.value=.3,this.uniforms.uAurora.value=.2)}_evalGradient(o){const t=x;let e=0;for(;e<t.length-2&&o>t[e+1][0];)e++;const i=t[e][0],r=t[e+1][0],n=r>i?Math.min(1,Math.max(0,(o-i)/(r-i))):0,l=y[e],u=y[e+1];this.uniforms.uZenith.value.copy(l[0]).lerp(u[0],n),this.uniforms.uHorizon.value.copy(l[1]).lerp(u[1],n),this.uniforms.uNadir.value.copy(l[2]).lerp(u[2],n),this.uniforms.uSunTint.value.copy(l[3]).lerp(u[3],n)}update(o,t){if(!t)return;this._time+=o||0;const e=this.uniforms;e.uTime.value=t.time!==void 0?t.time:this._time,t.sunDir&&e.uSunDir.value.copy(t.sunDir).normalize(),t.moonDir&&e.uMoonDir.value.copy(t.moonDir).normalize();const i=t.sunElevation!==void 0?Math.max(-1,Math.min(1,t.sunElevation)):e.uSunDir.value.y;e.uSunElev.value=i;const r=t.weather,n=r&&r.cloudiness!==void 0?Math.max(0,Math.min(1,r.cloudiness)):0,l=r&&r.fogDensity!==void 0?Math.max(0,Math.min(1,r.fogDensity)):.25;e.uCloudiness.value=n,e.uFogDensity.value=l,r&&r.tint?e.uTint.value.copy(r.tint):e.uTint.value.setRGB(1,1,1);const u=d(.06,-.09,i);this.nightFactor=u,e.uNight.value=u,e.uDeepNight.value=d(-.055,-.235,i);const z=w((Math.max(n,l*.8)-.45)/.55)*d(-.05,.18,i),b=w((n-.75)/.25)*d(-.05,.18,i),v=(1-this.overcastDim*z)*(1-.26*b);e.uOvercastDim.value=v,this.overcastFactor=v,e.uHorizonGlow.value=(1-n*.75)*(.25+.75*Math.exp(-Math.pow(i/.22,2)))*d(-.18,.02,i),Math.abs(i-this._lastElev)<1e-5||(this._lastElev=i,this._evalGradient(i));const h=e.uHazeColor.value;if(h.copy(e.uHorizon.value).lerp(e.uNadir.value,.35),n>0){const c=h.r*.2126+h.g*.7152+h.b*.0722;m.setRGB(c,c,c),h.lerp(m,n*.45)}h.multiply(e.uTint.value),m.copy(e.uHorizon.value).lerp(e.uZenith.value,.45),m.lerp(e.uHorizon.value,.82);const D=Math.min(.92,.3+.55*l);if(this.skyColorAtHorizon.copy(m).lerp(h,D).multiply(e.uTint.value).multiplyScalar(v),f.copy(e.uHorizon.value).lerp(e.uZenith.value,.68),n>0){const c=f.r*.2126+f.g*.7152+f.b*.0722;m.setRGB(c,c,c),f.lerp(m,n*.6)}this.ambientColor.copy(f).multiply(e.uTint.value).multiplyScalar(v),this.sunDiscColor.copy(e.uSunTint.value),this.camera&&(this.camera.getWorldPosition(g),this.mesh.position.copy(g))}dispose(){this.mesh.parent&&this.mesh.parent.remove(this.mesh),this.geometry.dispose(),this.material.dispose()}}function d(s,o,t){const e=Math.max(0,Math.min(1,(t-s)/(o-s)));return e*e*(3-2*e)}function w(s){return s<0?0:s>1?1:s}export{N as Sky,N as default};
