import{H as e,M as t,U as n,et as r,i,m as a,mt as o,ot as s}from"./index-DuVTNVws.js";import{C as c,S as l}from"./city-_hIb0Jwx.js";function u(u){let d=u.W,f=u.L;u.ctx;let p=[];for(let e of f.lamps)Math.hypot(e.x,e.z)>185||e.y<65.5||e.y>71.5||p.push({x:e.x,y:e.y,z:e.z,th:e.g===void 0?.05:l[e.g]??.1,w:1.2});for(let e of u.shops)p.push({x:e.x-(e.nx||0)*.4,y:65.8,z:e.z-(e.nz||0)*.4,th:c[1],w:1.6});let m=[],h=[];for(let e of p){let t=-1/0,n=e.x,r=e.z,i=1/0,o=Math.floor(e.x),s=Math.floor(e.z),c=Math.floor(e.y);for(let[a,l]of[[1,0],[-1,0],[0,1],[0,-1],[1,1],[-1,1],[1,-1],[-1,-1]]){let u=d.topY(o+a,s+l,c,c-12);!isFinite(u)||e.y-(u+1)<.5||u<i&&(i=u,t=u,n=o+a+.5,r=s+l+.5)}if(!isFinite(t))continue;let l=e.y-(t+1);l<.5||l>9||(m.push((e.x+n)/2,t+1,(e.z+r)/2),h.push(l,e.w,e.th,a(Math.floor(e.x*3),Math.floor(e.z*3),7)))}let g={uWet:{value:0},uPow:{value:1},uLights:{value:0},uTime:{value:0},uRain:{value:0},uColor:{value:new t(1,.72,.42)},uSky:{value:new t(.2,.25,.32)}};if(m.length){let t=new n,i=new s(1,1,1,6);i.rotateX(-Math.PI/2),i.translate(0,0,.5),t.index=i.index,t.setAttribute(`position`,i.getAttribute(`position`)),t.setAttribute(`iBase`,new e(new Float32Array(m),3)),t.setAttribute(`iP`,new e(new Float32Array(h),4)),t.instanceCount=m.length/3;let a=new o({uniforms:g,vertexShader:`
        attribute vec3 iBase; attribute vec4 iP;
        uniform float uWet; uniform float uLights; uniform float uPow;
        varying float vV; varying float vU; varying float vK; varying float vSeed;
        void main() {
          vec2 toCam = cameraPosition.xz - iBase.xz;
          float dc = length(toCam);
          vec2 d = toCam / max(dc, 0.001);
          vec2 a = vec2(-d.y, d.x);
          // a reflection only stretches into a long streak at grazing angles; seen from above it shrinks to a pool
          float elev = max(cameraPosition.y - iBase.y, 0.0) / max(dc, 0.5);
          float graze = clamp(1.25 - elev * 0.75, 0.22, 1.0);
          float len = clamp(iP.x * 2.2 + dc * 0.04, 4.0, 12.0) * graze;
          vec3 p = iBase + vec3(d.x, 0.0, d.y) * (position.z * len) + vec3(a.x, 0.0, a.y) * (position.x * iP.y);
          p.y = iBase.y + 0.04;
          float lit = smoothstep(iP.z - 0.035, iP.z, uLights);
          float fade = 1.0 - smoothstep(110.0, 150.0, dc);
          vK = uWet * lit * fade * (0.55 + 0.45 * graze) * uPow;
          vV = position.z; vU = position.x; vSeed = iP.w;
          gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.0);
        }`,fragmentShader:`
        uniform float uTime; uniform vec3 uColor;
        varying float vV; varying float vU; varying float vK; varying float vSeed;
        void main() {
          if (!(vK > 0.002)) discard;
          float across = exp(-vU * vU * 11.0);
          float along = pow(clamp(1.0 - vV, 0.0, 1.0), 1.3) * smoothstep(0.0, 0.06, vV);
          float shim = 0.7 + 0.45 * sin(vV * 41.0 - uTime * 5.5 + vSeed * 6.28) * sin(vV * 13.0 + vU * 9.0 + uTime * 2.1 + vSeed * 3.0);
          float a = vK * across * along * clamp(shim, 0.0, 1.0) * 1.15;
          if (!(a >= 0.002)) discard;
          gl_FragColor = vec4(uColor * a, 1.0);
        }`,transparent:!0,depthWrite:!1,blending:2,toneMapped:!1,side:2,polygonOffset:!0,polygonOffsetFactor:-4,polygonOffsetUnits:-4}),c=new r(t,a);c.name=`wet-streaks`,c.frustumCulled=!1,c.renderOrder=3,u.anim.group.add(c),u._streaks=c}let _=[],v=[],y=(e,t)=>{for(let[n,r]of[[1,0],[-1,0],[0,1],[0,-1]]){let a=f.cell(e+n,t+r);if(a===i.SIDEWALK||a===i.CROSSWALK)return!0}return!1};e:for(let e=-150;e<150;e++)for(let t=-150;t<150;t++){let n=f.cell(t,e),r=0;if(n===i.ROAD&&y(t,e)?r=.045:n===i.PLAZA||n===i.MARKET?r=.02:n===i.ROAD&&(r=.004),!r||a(t,e,404)>r||d.get(t,64,e)||!d.get(t,63,e))continue;let o=.7+a(t,e,405)*1.1;if(_.push(t+.5,64.03,e+.5),v.push(o,a(t,e,406),a(t,e,407)*6.28,0),_.length/3>=420)break e}if(_.length){let t=new n,i=new s(2,2);i.rotateX(-Math.PI/2),t.index=i.index,t.setAttribute(`position`,i.getAttribute(`position`)),t.setAttribute(`iPos`,new e(new Float32Array(_),3)),t.setAttribute(`iP`,new e(new Float32Array(v),4)),t.instanceCount=_.length/3;let a=new o({uniforms:g,vertexShader:`
        attribute vec3 iPos; attribute vec4 iP;
        varying vec2 vL; varying float vSeed; varying vec3 vW; varying float vFade;
        void main() {
          float c = cos(iP.z), s = sin(iP.z);
          vec2 l = vec2(position.x * c - position.z * s, position.x * s + position.z * c);
          vec3 p = iPos + vec3(l.x * iP.x, 0.0, l.y * iP.x);
          vL = position.xz; vSeed = iP.y; vW = p;
          vFade = 1.0 - smoothstep(110.0, 150.0, length(cameraPosition.xz - iPos.xz));
          gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.0);
        }`,fragmentShader:`
        uniform float uWet; uniform float uRain; uniform float uTime; uniform vec3 uSky; uniform vec3 uColor; uniform float uLights;
        varying vec2 vL; varying float vSeed; varying vec3 vW; varying float vFade;
        void main() {
          float k = smoothstep(0.08, 0.55, uWet) * vFade;
          if (!(k > 0.003)) discard;
          float r = length(vL);
          float ang = atan(vL.y, vL.x);
          float edge = (0.45 + 0.4 * k) * (0.85 + 0.1 * sin(ang * 3.0 + vSeed * 6.0) + 0.06 * sin(ang * 5.0 + vSeed * 11.0));
          float m = 1.0 - smoothstep(edge - 0.15, edge, r);
          float rim = (1.0 - smoothstep(edge, edge + 0.22, r)) * (1.0 - m);   // darker soaked stone round the water
          if (!(m + rim > 0.003)) discard;
          vec3 V = normalize(cameraPosition - vW);
          float fr = pow(clamp(1.0 - V.y, 0.0, 1.0), 3.0);
          vec3 col = mix(vec3(0.025, 0.03, 0.04), uSky, 0.25 + 0.65 * fr);
          col += uColor * 0.05 * uLights;                       // warm city glow on the water at night
          // rain ripples: three staggered expanding rings
          float rip = 0.0;
          for (int i = 0; i < 3; i++) {
            float fi = float(i);
            float t = fract(uTime * 0.6 + vSeed * 7.3 + fi * 0.33);
            vec2 c0 = vec2(sin(vSeed * 40.0 + fi * 2.1 + floor(uTime * 0.6 + vSeed * 7.3 + fi * 0.33) * 1.7), cos(vSeed * 23.0 + fi * 3.7)) * 0.3;
            float d = length(vL - c0);
            rip += (1.0 - smoothstep(0.0, 0.035, abs(d - t * 0.5))) * (1.0 - t);
          }
          col += vec3(0.5, 0.55, 0.6) * rip * clamp(uRain * 2.0, 0.0, 1.0) * 0.35;
          col += uSky * 0.18 * (1.0 - smoothstep(0.0, edge, r)) * (1.0 - uLights);   // daylight sheen in the middle
          float a = m * k * (0.62 + 0.3 * fr);
          col = mix(vec3(0.02, 0.022, 0.026), col, m / max(m + rim * 0.5, 0.001));
          a = max(a, rim * k * 0.35);
          if (!(a >= 0.003)) discard;
          gl_FragColor = vec4(col, a);
        }`,transparent:!0,depthWrite:!1,side:2,polygonOffset:!0,polygonOffsetFactor:-3,polygonOffsetUnits:-3}),c=new r(t,a);c.name=`wet-puddles`,c.frustumCulled=!1,c.renderOrder=2,u.anim.group.add(c),u._puddles=c}u.anim.add((e,t,n)=>{let r=t.env;g.uWet.value=Math.min(1,Math.max(0,r.wetness||0)),g.uLights.value=(r.lights||0)*.8,g.uTime.value=n,g.uPow.value=u.powerGlow??1,g.uRain.value=r.rain||0;let i=t.scene.fog;i&&i.color&&g.uSky.value.copy(i.color);let a=g.uWet.value>.01;u._streaks&&(u._streaks.visible=a&&g.uLights.value>.02),u._puddles&&(u._puddles.visible=a)}),u.wet={streaks:m.length/3,puddles:_.length/3}}export{u as buildWet};