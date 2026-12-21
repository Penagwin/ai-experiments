(()=>{var Fs={LEFT:0,MIDDLE:1,RIGHT:2,ROTATE:0,DOLLY:1,PAN:2},Os={ROTATE:0,PAN:1,DOLLY_PAN:2,DOLLY_ROTATE:3},Ad=0,mu=1,Cd=2;var gu=1,zl=2,ki=3,us=0,Sn=1,_n=2,Ei=0,tr=1,Ti=2,xu=3,yu=4,Rd=5,Ls=100,Pd=101,Id=102,Ld=103,Dd=104,Nd=200,Ud=201,Fd=202,Od=203,ol=204,al=205,zd=206,Bd=207,kd=208,Hd=209,Vd=210,Gd=211,Wd=212,Xd=213,Yd=214,Bl=0,kl=1,Hl=2,nr=3,Vl=4,Gl=5,Wl=6,Xl=7,Yl=0,qd=1,Zd=2,ps=0,ql=1,Zl=2,Kl=3,io=4,Jl=5,jl=6,Ql=7;var vu=300,lr=301,cr=302,$l=303,ec=304,ca=306,ll=1e3,Is=1001,cl=1002,bn=1003,Kd=1004;var ha=1005;var yn=1006,tc=1007;var Hi=1008;var Ai=1009,_u=1010,Mu=1011,so=1012,nc=1013,zs=1014,Ci=1015,wn=1016,ic=1017,sc=1018,ro=1020,bu=35902,Su=35899,wu=1021,Eu=1022,mi=1023,Xr=1026,oo=1027,rc=1028,oc=1029,Tu=1030,ac=1031;var lc=1033,ua=33776,fa=33777,da=33778,pa=33779,cc=35840,hc=35841,uc=35842,fc=35843,dc=36196,pc=37492,mc=37496,gc=37808,xc=37809,yc=37810,vc=37811,_c=37812,Mc=37813,bc=37814,Sc=37815,wc=37816,Ec=37817,Tc=37818,Ac=37819,Cc=37820,Rc=37821,Pc=36492,Ic=36494,Lc=36495,Dc=36283,Nc=36284,Uc=36285,Fc=36286;var Fo=2300,hl=2301,rl=2302,au=2400,lu=2401,cu=2402;var Jd=3200,jd=3201;var Oc=0,Qd=1,Ri="",hn="srgb",ir="srgb-linear",Oo="linear",kt="srgb";var er=7680;var hu=519,$d=512,ep=513,tp=514,Au=515,np=516,ip=517,sp=518,rp=519,ul=35044,Pi=35048;var Cu="300 es",wi=2e3,zo=2001;var Oi=class{addEventListener(e,t){this._listeners===void 0&&(this._listeners={});let n=this._listeners;n[e]===void 0&&(n[e]=[]),n[e].indexOf(t)===-1&&n[e].push(t)}hasEventListener(e,t){let n=this._listeners;return n===void 0?!1:n[e]!==void 0&&n[e].indexOf(t)!==-1}removeEventListener(e,t){let n=this._listeners;if(n===void 0)return;let s=n[e];if(s!==void 0){let r=s.indexOf(t);r!==-1&&s.splice(r,1)}}dispatchEvent(e){let t=this._listeners;if(t===void 0)return;let n=t[e.type];if(n!==void 0){e.target=this;let s=n.slice(0);for(let r=0,o=s.length;r<o;r++)s[r].call(this,e);e.target=null}}},Un=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"],Jf=1234567,No=Math.PI/180,Yr=180/Math.PI;function cs(){let i=Math.random()*4294967295|0,e=Math.random()*4294967295|0,t=Math.random()*4294967295|0,n=Math.random()*4294967295|0;return(Un[i&255]+Un[i>>8&255]+Un[i>>16&255]+Un[i>>24&255]+"-"+Un[e&255]+Un[e>>8&255]+"-"+Un[e>>16&15|64]+Un[e>>24&255]+"-"+Un[t&63|128]+Un[t>>8&255]+"-"+Un[t>>16&255]+Un[t>>24&255]+Un[n&255]+Un[n>>8&255]+Un[n>>16&255]+Un[n>>24&255]).toLowerCase()}function xt(i,e,t){return Math.max(e,Math.min(t,i))}function Ru(i,e){return(i%e+e)%e}function C0(i,e,t,n,s){return n+(i-e)*(s-n)/(t-e)}function R0(i,e,t){return i!==e?(t-i)/(e-i):0}function Uo(i,e,t){return(1-t)*i+t*e}function P0(i,e,t,n){return Uo(i,e,1-Math.exp(-t*n))}function I0(i,e=1){return e-Math.abs(Ru(i,e*2)-e)}function L0(i,e,t){return i<=e?0:i>=t?1:(i=(i-e)/(t-e),i*i*(3-2*i))}function D0(i,e,t){return i<=e?0:i>=t?1:(i=(i-e)/(t-e),i*i*i*(i*(i*6-15)+10))}function N0(i,e){return i+Math.floor(Math.random()*(e-i+1))}function U0(i,e){return i+Math.random()*(e-i)}function F0(i){return i*(.5-Math.random())}function O0(i){i!==void 0&&(Jf=i);let e=Jf+=1831565813;return e=Math.imul(e^e>>>15,e|1),e^=e+Math.imul(e^e>>>7,e|61),((e^e>>>14)>>>0)/4294967296}function z0(i){return i*No}function B0(i){return i*Yr}function k0(i){return(i&i-1)===0&&i!==0}function H0(i){return Math.pow(2,Math.ceil(Math.log(i)/Math.LN2))}function V0(i){return Math.pow(2,Math.floor(Math.log(i)/Math.LN2))}function G0(i,e,t,n,s){let r=Math.cos,o=Math.sin,a=r(t/2),l=o(t/2),c=r((e+n)/2),h=o((e+n)/2),u=r((e-n)/2),f=o((e-n)/2),d=r((n-e)/2),x=o((n-e)/2);switch(s){case"XYX":i.set(a*h,l*u,l*f,a*c);break;case"YZY":i.set(l*f,a*h,l*u,a*c);break;case"ZXZ":i.set(l*u,l*f,a*h,a*c);break;case"XZX":i.set(a*h,l*x,l*d,a*c);break;case"YXY":i.set(l*d,a*h,l*x,a*c);break;case"ZYZ":i.set(l*x,l*d,a*h,a*c);break;default:console.warn("THREE.MathUtils: .setQuaternionFromProperEuler() encountered an unknown order: "+s)}}function Si(i,e){switch(e.constructor){case Float32Array:return i;case Uint32Array:return i/4294967295;case Uint16Array:return i/65535;case Uint8Array:return i/255;case Int32Array:return Math.max(i/2147483647,-1);case Int16Array:return Math.max(i/32767,-1);case Int8Array:return Math.max(i/127,-1);default:throw new Error("Invalid component type.")}}function Gt(i,e){switch(e.constructor){case Float32Array:return i;case Uint32Array:return Math.round(i*4294967295);case Uint16Array:return Math.round(i*65535);case Uint8Array:return Math.round(i*255);case Int32Array:return Math.round(i*2147483647);case Int16Array:return Math.round(i*32767);case Int8Array:return Math.round(i*127);default:throw new Error("Invalid component type.")}}var ma={DEG2RAD:No,RAD2DEG:Yr,generateUUID:cs,clamp:xt,euclideanModulo:Ru,mapLinear:C0,inverseLerp:R0,lerp:Uo,damp:P0,pingpong:I0,smoothstep:L0,smootherstep:D0,randInt:N0,randFloat:U0,randFloatSpread:F0,seededRandom:O0,degToRad:z0,radToDeg:B0,isPowerOfTwo:k0,ceilPowerOfTwo:H0,floorPowerOfTwo:V0,setQuaternionFromProperEuler:G0,normalize:Gt,denormalize:Si},qe=class i{constructor(e=0,t=0){i.prototype.isVector2=!0,this.x=e,this.y=t}get width(){return this.x}set width(e){this.x=e}get height(){return this.y}set height(e){this.y=e}set(e,t){return this.x=e,this.y=t,this}setScalar(e){return this.x=e,this.y=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;default:throw new Error("index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;default:throw new Error("index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y)}copy(e){return this.x=e.x,this.y=e.y,this}add(e){return this.x+=e.x,this.y+=e.y,this}addScalar(e){return this.x+=e,this.y+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this}subScalar(e){return this.x-=e,this.y-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this}multiply(e){return this.x*=e.x,this.y*=e.y,this}multiplyScalar(e){return this.x*=e,this.y*=e,this}divide(e){return this.x/=e.x,this.y/=e.y,this}divideScalar(e){return this.multiplyScalar(1/e)}applyMatrix3(e){let t=this.x,n=this.y,s=e.elements;return this.x=s[0]*t+s[3]*n+s[6],this.y=s[1]*t+s[4]*n+s[7],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this}clamp(e,t){return this.x=xt(this.x,e.x,t.x),this.y=xt(this.y,e.y,t.y),this}clampScalar(e,t){return this.x=xt(this.x,e,t),this.y=xt(this.y,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(xt(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(e){return this.x*e.x+this.y*e.y}cross(e){return this.x*e.y-this.y*e.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let n=this.dot(e)/t;return Math.acos(xt(n,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,n=this.y-e.y;return t*t+n*n}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this}equals(e){return e.x===this.x&&e.y===this.y}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this}rotateAround(e,t){let n=Math.cos(t),s=Math.sin(t),r=this.x-e.x,o=this.y-e.y;return this.x=r*n-o*s+e.x,this.y=r*s+o*n+e.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}},Yn=class{constructor(e=0,t=0,n=0,s=1){this.isQuaternion=!0,this._x=e,this._y=t,this._z=n,this._w=s}static slerpFlat(e,t,n,s,r,o,a){let l=n[s+0],c=n[s+1],h=n[s+2],u=n[s+3],f=r[o+0],d=r[o+1],x=r[o+2],g=r[o+3];if(a===0){e[t+0]=l,e[t+1]=c,e[t+2]=h,e[t+3]=u;return}if(a===1){e[t+0]=f,e[t+1]=d,e[t+2]=x,e[t+3]=g;return}if(u!==g||l!==f||c!==d||h!==x){let p=1-a,m=l*f+c*d+h*x+u*g,T=m>=0?1:-1,M=1-m*m;if(M>Number.EPSILON){let _=Math.sqrt(M),b=Math.atan2(_,m*T);p=Math.sin(p*b)/_,a=Math.sin(a*b)/_}let y=a*T;if(l=l*p+f*y,c=c*p+d*y,h=h*p+x*y,u=u*p+g*y,p===1-a){let _=1/Math.sqrt(l*l+c*c+h*h+u*u);l*=_,c*=_,h*=_,u*=_}}e[t]=l,e[t+1]=c,e[t+2]=h,e[t+3]=u}static multiplyQuaternionsFlat(e,t,n,s,r,o){let a=n[s],l=n[s+1],c=n[s+2],h=n[s+3],u=r[o],f=r[o+1],d=r[o+2],x=r[o+3];return e[t]=a*x+h*u+l*d-c*f,e[t+1]=l*x+h*f+c*u-a*d,e[t+2]=c*x+h*d+a*f-l*u,e[t+3]=h*x-a*u-l*f-c*d,e}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get w(){return this._w}set w(e){this._w=e,this._onChangeCallback()}set(e,t,n,s){return this._x=e,this._y=t,this._z=n,this._w=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(e){return this._x=e.x,this._y=e.y,this._z=e.z,this._w=e.w,this._onChangeCallback(),this}setFromEuler(e,t=!0){let n=e._x,s=e._y,r=e._z,o=e._order,a=Math.cos,l=Math.sin,c=a(n/2),h=a(s/2),u=a(r/2),f=l(n/2),d=l(s/2),x=l(r/2);switch(o){case"XYZ":this._x=f*h*u+c*d*x,this._y=c*d*u-f*h*x,this._z=c*h*x+f*d*u,this._w=c*h*u-f*d*x;break;case"YXZ":this._x=f*h*u+c*d*x,this._y=c*d*u-f*h*x,this._z=c*h*x-f*d*u,this._w=c*h*u+f*d*x;break;case"ZXY":this._x=f*h*u-c*d*x,this._y=c*d*u+f*h*x,this._z=c*h*x+f*d*u,this._w=c*h*u-f*d*x;break;case"ZYX":this._x=f*h*u-c*d*x,this._y=c*d*u+f*h*x,this._z=c*h*x-f*d*u,this._w=c*h*u+f*d*x;break;case"YZX":this._x=f*h*u+c*d*x,this._y=c*d*u+f*h*x,this._z=c*h*x-f*d*u,this._w=c*h*u-f*d*x;break;case"XZY":this._x=f*h*u-c*d*x,this._y=c*d*u-f*h*x,this._z=c*h*x+f*d*u,this._w=c*h*u+f*d*x;break;default:console.warn("THREE.Quaternion: .setFromEuler() encountered an unknown order: "+o)}return t===!0&&this._onChangeCallback(),this}setFromAxisAngle(e,t){let n=t/2,s=Math.sin(n);return this._x=e.x*s,this._y=e.y*s,this._z=e.z*s,this._w=Math.cos(n),this._onChangeCallback(),this}setFromRotationMatrix(e){let t=e.elements,n=t[0],s=t[4],r=t[8],o=t[1],a=t[5],l=t[9],c=t[2],h=t[6],u=t[10],f=n+a+u;if(f>0){let d=.5/Math.sqrt(f+1);this._w=.25/d,this._x=(h-l)*d,this._y=(r-c)*d,this._z=(o-s)*d}else if(n>a&&n>u){let d=2*Math.sqrt(1+n-a-u);this._w=(h-l)/d,this._x=.25*d,this._y=(s+o)/d,this._z=(r+c)/d}else if(a>u){let d=2*Math.sqrt(1+a-n-u);this._w=(r-c)/d,this._x=(s+o)/d,this._y=.25*d,this._z=(l+h)/d}else{let d=2*Math.sqrt(1+u-n-a);this._w=(o-s)/d,this._x=(r+c)/d,this._y=(l+h)/d,this._z=.25*d}return this._onChangeCallback(),this}setFromUnitVectors(e,t){let n=e.dot(t)+1;return n<1e-8?(n=0,Math.abs(e.x)>Math.abs(e.z)?(this._x=-e.y,this._y=e.x,this._z=0,this._w=n):(this._x=0,this._y=-e.z,this._z=e.y,this._w=n)):(this._x=e.y*t.z-e.z*t.y,this._y=e.z*t.x-e.x*t.z,this._z=e.x*t.y-e.y*t.x,this._w=n),this.normalize()}angleTo(e){return 2*Math.acos(Math.abs(xt(this.dot(e),-1,1)))}rotateTowards(e,t){let n=this.angleTo(e);if(n===0)return this;let s=Math.min(1,t/n);return this.slerp(e,s),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(e){return this._x*e._x+this._y*e._y+this._z*e._z+this._w*e._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let e=this.length();return e===0?(this._x=0,this._y=0,this._z=0,this._w=1):(e=1/e,this._x=this._x*e,this._y=this._y*e,this._z=this._z*e,this._w=this._w*e),this._onChangeCallback(),this}multiply(e){return this.multiplyQuaternions(this,e)}premultiply(e){return this.multiplyQuaternions(e,this)}multiplyQuaternions(e,t){let n=e._x,s=e._y,r=e._z,o=e._w,a=t._x,l=t._y,c=t._z,h=t._w;return this._x=n*h+o*a+s*c-r*l,this._y=s*h+o*l+r*a-n*c,this._z=r*h+o*c+n*l-s*a,this._w=o*h-n*a-s*l-r*c,this._onChangeCallback(),this}slerp(e,t){if(t===0)return this;if(t===1)return this.copy(e);let n=this._x,s=this._y,r=this._z,o=this._w,a=o*e._w+n*e._x+s*e._y+r*e._z;if(a<0?(this._w=-e._w,this._x=-e._x,this._y=-e._y,this._z=-e._z,a=-a):this.copy(e),a>=1)return this._w=o,this._x=n,this._y=s,this._z=r,this;let l=1-a*a;if(l<=Number.EPSILON){let d=1-t;return this._w=d*o+t*this._w,this._x=d*n+t*this._x,this._y=d*s+t*this._y,this._z=d*r+t*this._z,this.normalize(),this}let c=Math.sqrt(l),h=Math.atan2(c,a),u=Math.sin((1-t)*h)/c,f=Math.sin(t*h)/c;return this._w=o*u+this._w*f,this._x=n*u+this._x*f,this._y=s*u+this._y*f,this._z=r*u+this._z*f,this._onChangeCallback(),this}slerpQuaternions(e,t,n){return this.copy(e).slerp(t,n)}random(){let e=2*Math.PI*Math.random(),t=2*Math.PI*Math.random(),n=Math.random(),s=Math.sqrt(1-n),r=Math.sqrt(n);return this.set(s*Math.sin(e),s*Math.cos(e),r*Math.sin(t),r*Math.cos(t))}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._w===this._w}fromArray(e,t=0){return this._x=e[t],this._y=e[t+1],this._z=e[t+2],this._w=e[t+3],this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._w,e}fromBufferAttribute(e,t){return this._x=e.getX(t),this._y=e.getY(t),this._z=e.getZ(t),this._w=e.getW(t),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}},D=class i{constructor(e=0,t=0,n=0){i.prototype.isVector3=!0,this.x=e,this.y=t,this.z=n}set(e,t,n){return n===void 0&&(n=this.z),this.x=e,this.y=t,this.z=n,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;default:throw new Error("index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this}multiplyVectors(e,t){return this.x=e.x*t.x,this.y=e.y*t.y,this.z=e.z*t.z,this}applyEuler(e){return this.applyQuaternion(jf.setFromEuler(e))}applyAxisAngle(e,t){return this.applyQuaternion(jf.setFromAxisAngle(e,t))}applyMatrix3(e){let t=this.x,n=this.y,s=this.z,r=e.elements;return this.x=r[0]*t+r[3]*n+r[6]*s,this.y=r[1]*t+r[4]*n+r[7]*s,this.z=r[2]*t+r[5]*n+r[8]*s,this}applyNormalMatrix(e){return this.applyMatrix3(e).normalize()}applyMatrix4(e){let t=this.x,n=this.y,s=this.z,r=e.elements,o=1/(r[3]*t+r[7]*n+r[11]*s+r[15]);return this.x=(r[0]*t+r[4]*n+r[8]*s+r[12])*o,this.y=(r[1]*t+r[5]*n+r[9]*s+r[13])*o,this.z=(r[2]*t+r[6]*n+r[10]*s+r[14])*o,this}applyQuaternion(e){let t=this.x,n=this.y,s=this.z,r=e.x,o=e.y,a=e.z,l=e.w,c=2*(o*s-a*n),h=2*(a*t-r*s),u=2*(r*n-o*t);return this.x=t+l*c+o*u-a*h,this.y=n+l*h+a*c-r*u,this.z=s+l*u+r*h-o*c,this}project(e){return this.applyMatrix4(e.matrixWorldInverse).applyMatrix4(e.projectionMatrix)}unproject(e){return this.applyMatrix4(e.projectionMatrixInverse).applyMatrix4(e.matrixWorld)}transformDirection(e){let t=this.x,n=this.y,s=this.z,r=e.elements;return this.x=r[0]*t+r[4]*n+r[8]*s,this.y=r[1]*t+r[5]*n+r[9]*s,this.z=r[2]*t+r[6]*n+r[10]*s,this.normalize()}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this}divideScalar(e){return this.multiplyScalar(1/e)}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this}clamp(e,t){return this.x=xt(this.x,e.x,t.x),this.y=xt(this.y,e.y,t.y),this.z=xt(this.z,e.z,t.z),this}clampScalar(e,t){return this.x=xt(this.x,e,t),this.y=xt(this.y,e,t),this.z=xt(this.z,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(xt(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this.z=e.z+(t.z-e.z)*n,this}cross(e){return this.crossVectors(this,e)}crossVectors(e,t){let n=e.x,s=e.y,r=e.z,o=t.x,a=t.y,l=t.z;return this.x=s*l-r*a,this.y=r*o-n*l,this.z=n*a-s*o,this}projectOnVector(e){let t=e.lengthSq();if(t===0)return this.set(0,0,0);let n=e.dot(this)/t;return this.copy(e).multiplyScalar(n)}projectOnPlane(e){return Dh.copy(this).projectOnVector(e),this.sub(Dh)}reflect(e){return this.sub(Dh.copy(e).multiplyScalar(2*this.dot(e)))}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let n=this.dot(e)/t;return Math.acos(xt(n,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,n=this.y-e.y,s=this.z-e.z;return t*t+n*n+s*s}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)+Math.abs(this.z-e.z)}setFromSpherical(e){return this.setFromSphericalCoords(e.radius,e.phi,e.theta)}setFromSphericalCoords(e,t,n){let s=Math.sin(t)*e;return this.x=s*Math.sin(n),this.y=Math.cos(t)*e,this.z=s*Math.cos(n),this}setFromCylindrical(e){return this.setFromCylindricalCoords(e.radius,e.theta,e.y)}setFromCylindricalCoords(e,t,n){return this.x=e*Math.sin(t),this.y=n,this.z=e*Math.cos(t),this}setFromMatrixPosition(e){let t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this}setFromMatrixScale(e){let t=this.setFromMatrixColumn(e,0).length(),n=this.setFromMatrixColumn(e,1).length(),s=this.setFromMatrixColumn(e,2).length();return this.x=t,this.y=n,this.z=s,this}setFromMatrixColumn(e,t){return this.fromArray(e.elements,t*4)}setFromMatrix3Column(e,t){return this.fromArray(e.elements,t*3)}setFromEuler(e){return this.x=e._x,this.y=e._y,this.z=e._z,this}setFromColor(e){return this.x=e.r,this.y=e.g,this.z=e.b,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){let e=Math.random()*Math.PI*2,t=Math.random()*2-1,n=Math.sqrt(1-t*t);return this.x=n*Math.cos(e),this.y=t,this.z=n*Math.sin(e),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}},Dh=new D,jf=new Yn,gt=class i{constructor(e,t,n,s,r,o,a,l,c){i.prototype.isMatrix3=!0,this.elements=[1,0,0,0,1,0,0,0,1],e!==void 0&&this.set(e,t,n,s,r,o,a,l,c)}set(e,t,n,s,r,o,a,l,c){let h=this.elements;return h[0]=e,h[1]=s,h[2]=a,h[3]=t,h[4]=r,h[5]=l,h[6]=n,h[7]=o,h[8]=c,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(e){let t=this.elements,n=e.elements;return t[0]=n[0],t[1]=n[1],t[2]=n[2],t[3]=n[3],t[4]=n[4],t[5]=n[5],t[6]=n[6],t[7]=n[7],t[8]=n[8],this}extractBasis(e,t,n){return e.setFromMatrix3Column(this,0),t.setFromMatrix3Column(this,1),n.setFromMatrix3Column(this,2),this}setFromMatrix4(e){let t=e.elements;return this.set(t[0],t[4],t[8],t[1],t[5],t[9],t[2],t[6],t[10]),this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let n=e.elements,s=t.elements,r=this.elements,o=n[0],a=n[3],l=n[6],c=n[1],h=n[4],u=n[7],f=n[2],d=n[5],x=n[8],g=s[0],p=s[3],m=s[6],T=s[1],M=s[4],y=s[7],_=s[2],b=s[5],A=s[8];return r[0]=o*g+a*T+l*_,r[3]=o*p+a*M+l*b,r[6]=o*m+a*y+l*A,r[1]=c*g+h*T+u*_,r[4]=c*p+h*M+u*b,r[7]=c*m+h*y+u*A,r[2]=f*g+d*T+x*_,r[5]=f*p+d*M+x*b,r[8]=f*m+d*y+x*A,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[3]*=e,t[6]*=e,t[1]*=e,t[4]*=e,t[7]*=e,t[2]*=e,t[5]*=e,t[8]*=e,this}determinant(){let e=this.elements,t=e[0],n=e[1],s=e[2],r=e[3],o=e[4],a=e[5],l=e[6],c=e[7],h=e[8];return t*o*h-t*a*c-n*r*h+n*a*l+s*r*c-s*o*l}invert(){let e=this.elements,t=e[0],n=e[1],s=e[2],r=e[3],o=e[4],a=e[5],l=e[6],c=e[7],h=e[8],u=h*o-a*c,f=a*l-h*r,d=c*r-o*l,x=t*u+n*f+s*d;if(x===0)return this.set(0,0,0,0,0,0,0,0,0);let g=1/x;return e[0]=u*g,e[1]=(s*c-h*n)*g,e[2]=(a*n-s*o)*g,e[3]=f*g,e[4]=(h*t-s*l)*g,e[5]=(s*r-a*t)*g,e[6]=d*g,e[7]=(n*l-c*t)*g,e[8]=(o*t-n*r)*g,this}transpose(){let e,t=this.elements;return e=t[1],t[1]=t[3],t[3]=e,e=t[2],t[2]=t[6],t[6]=e,e=t[5],t[5]=t[7],t[7]=e,this}getNormalMatrix(e){return this.setFromMatrix4(e).invert().transpose()}transposeIntoArray(e){let t=this.elements;return e[0]=t[0],e[1]=t[3],e[2]=t[6],e[3]=t[1],e[4]=t[4],e[5]=t[7],e[6]=t[2],e[7]=t[5],e[8]=t[8],this}setUvTransform(e,t,n,s,r,o,a){let l=Math.cos(r),c=Math.sin(r);return this.set(n*l,n*c,-n*(l*o+c*a)+o+e,-s*c,s*l,-s*(-c*o+l*a)+a+t,0,0,1),this}scale(e,t){return this.premultiply(Nh.makeScale(e,t)),this}rotate(e){return this.premultiply(Nh.makeRotation(-e)),this}translate(e,t){return this.premultiply(Nh.makeTranslation(e,t)),this}makeTranslation(e,t){return e.isVector2?this.set(1,0,e.x,0,1,e.y,0,0,1):this.set(1,0,e,0,1,t,0,0,1),this}makeRotation(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,-n,0,n,t,0,0,0,1),this}makeScale(e,t){return this.set(e,0,0,0,t,0,0,0,1),this}equals(e){let t=this.elements,n=e.elements;for(let s=0;s<9;s++)if(t[s]!==n[s])return!1;return!0}fromArray(e,t=0){for(let n=0;n<9;n++)this.elements[n]=e[n+t];return this}toArray(e=[],t=0){let n=this.elements;return e[t]=n[0],e[t+1]=n[1],e[t+2]=n[2],e[t+3]=n[3],e[t+4]=n[4],e[t+5]=n[5],e[t+6]=n[6],e[t+7]=n[7],e[t+8]=n[8],e}clone(){return new this.constructor().fromArray(this.elements)}},Nh=new gt;function Pu(i){for(let e=i.length-1;e>=0;--e)if(i[e]>=65535)return!0;return!1}function Bo(i){return document.createElementNS("http://www.w3.org/1999/xhtml",i)}function op(){let i=Bo("canvas");return i.style.display="block",i}var Qf={};function qr(i){i in Qf||(Qf[i]=!0,console.warn(i))}function ap(i,e,t){return new Promise(function(n,s){function r(){switch(i.clientWaitSync(e,i.SYNC_FLUSH_COMMANDS_BIT,0)){case i.WAIT_FAILED:s();break;case i.TIMEOUT_EXPIRED:setTimeout(r,t);break;default:n()}}setTimeout(r,t)})}var $f=new gt().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),ed=new gt().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);function W0(){let i={enabled:!0,workingColorSpace:ir,spaces:{},convert:function(s,r,o){return this.enabled===!1||r===o||!r||!o||(this.spaces[r].transfer===kt&&(s.r=hs(s.r),s.g=hs(s.g),s.b=hs(s.b)),this.spaces[r].primaries!==this.spaces[o].primaries&&(s.applyMatrix3(this.spaces[r].toXYZ),s.applyMatrix3(this.spaces[o].fromXYZ)),this.spaces[o].transfer===kt&&(s.r=Wr(s.r),s.g=Wr(s.g),s.b=Wr(s.b))),s},workingToColorSpace:function(s,r){return this.convert(s,this.workingColorSpace,r)},colorSpaceToWorking:function(s,r){return this.convert(s,r,this.workingColorSpace)},getPrimaries:function(s){return this.spaces[s].primaries},getTransfer:function(s){return s===Ri?Oo:this.spaces[s].transfer},getToneMappingMode:function(s){return this.spaces[s].outputColorSpaceConfig.toneMappingMode||"standard"},getLuminanceCoefficients:function(s,r=this.workingColorSpace){return s.fromArray(this.spaces[r].luminanceCoefficients)},define:function(s){Object.assign(this.spaces,s)},_getMatrix:function(s,r,o){return s.copy(this.spaces[r].toXYZ).multiply(this.spaces[o].fromXYZ)},_getDrawingBufferColorSpace:function(s){return this.spaces[s].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(s=this.workingColorSpace){return this.spaces[s].workingColorSpaceConfig.unpackColorSpace},fromWorkingColorSpace:function(s,r){return qr("THREE.ColorManagement: .fromWorkingColorSpace() has been renamed to .workingToColorSpace()."),i.workingToColorSpace(s,r)},toWorkingColorSpace:function(s,r){return qr("THREE.ColorManagement: .toWorkingColorSpace() has been renamed to .colorSpaceToWorking()."),i.colorSpaceToWorking(s,r)}},e=[.64,.33,.3,.6,.15,.06],t=[.2126,.7152,.0722],n=[.3127,.329];return i.define({[ir]:{primaries:e,whitePoint:n,transfer:Oo,toXYZ:$f,fromXYZ:ed,luminanceCoefficients:t,workingColorSpaceConfig:{unpackColorSpace:hn},outputColorSpaceConfig:{drawingBufferColorSpace:hn}},[hn]:{primaries:e,whitePoint:n,transfer:kt,toXYZ:$f,fromXYZ:ed,luminanceCoefficients:t,outputColorSpaceConfig:{drawingBufferColorSpace:hn}}}),i}var It=W0();function hs(i){return i<.04045?i*.0773993808:Math.pow(i*.9478672986+.0521327014,2.4)}function Wr(i){return i<.0031308?i*12.92:1.055*Math.pow(i,.41666)-.055}var Ar,fl=class{static getDataURL(e,t="image/png"){if(/^data:/i.test(e.src)||typeof HTMLCanvasElement>"u")return e.src;let n;if(e instanceof HTMLCanvasElement)n=e;else{Ar===void 0&&(Ar=Bo("canvas")),Ar.width=e.width,Ar.height=e.height;let s=Ar.getContext("2d");e instanceof ImageData?s.putImageData(e,0,0):s.drawImage(e,0,0,e.width,e.height),n=Ar}return n.toDataURL(t)}static sRGBToLinear(e){if(typeof HTMLImageElement<"u"&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&e instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&e instanceof ImageBitmap){let t=Bo("canvas");t.width=e.width,t.height=e.height;let n=t.getContext("2d");n.drawImage(e,0,0,e.width,e.height);let s=n.getImageData(0,0,e.width,e.height),r=s.data;for(let o=0;o<r.length;o++)r[o]=hs(r[o]/255)*255;return n.putImageData(s,0,0),t}else if(e.data){let t=e.data.slice(0);for(let n=0;n<t.length;n++)t instanceof Uint8Array||t instanceof Uint8ClampedArray?t[n]=Math.floor(hs(t[n]/255)*255):t[n]=hs(t[n]);return{data:t,width:e.width,height:e.height}}else return console.warn("THREE.ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),e}},X0=0,Zr=class{constructor(e=null){this.isSource=!0,Object.defineProperty(this,"id",{value:X0++}),this.uuid=cs(),this.data=e,this.dataReady=!0,this.version=0}getSize(e){let t=this.data;return typeof HTMLVideoElement<"u"&&t instanceof HTMLVideoElement?e.set(t.videoWidth,t.videoHeight,0):t instanceof VideoFrame?e.set(t.displayHeight,t.displayWidth,0):t!==null?e.set(t.width,t.height,t.depth||0):e.set(0,0,0),e}set needsUpdate(e){e===!0&&this.version++}toJSON(e){let t=e===void 0||typeof e=="string";if(!t&&e.images[this.uuid]!==void 0)return e.images[this.uuid];let n={uuid:this.uuid,url:""},s=this.data;if(s!==null){let r;if(Array.isArray(s)){r=[];for(let o=0,a=s.length;o<a;o++)s[o].isDataTexture?r.push(Uh(s[o].image)):r.push(Uh(s[o]))}else r=Uh(s);n.url=r}return t||(e.images[this.uuid]=n),n}};function Uh(i){return typeof HTMLImageElement<"u"&&i instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&i instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&i instanceof ImageBitmap?fl.getDataURL(i):i.data?{data:Array.from(i.data),width:i.width,height:i.height,type:i.data.constructor.name}:(console.warn("THREE.Texture: Unable to serialize Texture."),{})}var Y0=0,Fh=new D,vn=class i extends Oi{constructor(e=i.DEFAULT_IMAGE,t=i.DEFAULT_MAPPING,n=Is,s=Is,r=yn,o=Hi,a=mi,l=Ai,c=i.DEFAULT_ANISOTROPY,h=Ri){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:Y0++}),this.uuid=cs(),this.name="",this.source=new Zr(e),this.mipmaps=[],this.mapping=t,this.channel=0,this.wrapS=n,this.wrapT=s,this.magFilter=r,this.minFilter=o,this.anisotropy=c,this.format=a,this.internalFormat=null,this.type=l,this.offset=new qe(0,0),this.repeat=new qe(1,1),this.center=new qe(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new gt,this.generateMipmaps=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=h,this.userData={},this.updateRanges=[],this.version=0,this.onUpdate=null,this.renderTarget=null,this.isRenderTargetTexture=!1,this.isArrayTexture=!!(e&&e.depth&&e.depth>1),this.pmremVersion=0}get width(){return this.source.getSize(Fh).x}get height(){return this.source.getSize(Fh).y}get depth(){return this.source.getSize(Fh).z}get image(){return this.source.data}set image(e=null){this.source.data=e}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}clone(){return new this.constructor().copy(this)}copy(e){return this.name=e.name,this.source=e.source,this.mipmaps=e.mipmaps.slice(0),this.mapping=e.mapping,this.channel=e.channel,this.wrapS=e.wrapS,this.wrapT=e.wrapT,this.magFilter=e.magFilter,this.minFilter=e.minFilter,this.anisotropy=e.anisotropy,this.format=e.format,this.internalFormat=e.internalFormat,this.type=e.type,this.offset.copy(e.offset),this.repeat.copy(e.repeat),this.center.copy(e.center),this.rotation=e.rotation,this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrix.copy(e.matrix),this.generateMipmaps=e.generateMipmaps,this.premultiplyAlpha=e.premultiplyAlpha,this.flipY=e.flipY,this.unpackAlignment=e.unpackAlignment,this.colorSpace=e.colorSpace,this.renderTarget=e.renderTarget,this.isRenderTargetTexture=e.isRenderTargetTexture,this.isArrayTexture=e.isArrayTexture,this.userData=JSON.parse(JSON.stringify(e.userData)),this.needsUpdate=!0,this}setValues(e){for(let t in e){let n=e[t];if(n===void 0){console.warn(`THREE.Texture.setValues(): parameter '${t}' has value of undefined.`);continue}let s=this[t];if(s===void 0){console.warn(`THREE.Texture.setValues(): property '${t}' does not exist.`);continue}s&&n&&s.isVector2&&n.isVector2||s&&n&&s.isVector3&&n.isVector3||s&&n&&s.isMatrix3&&n.isMatrix3?s.copy(n):this[t]=n}}toJSON(e){let t=e===void 0||typeof e=="string";if(!t&&e.textures[this.uuid]!==void 0)return e.textures[this.uuid];let n={metadata:{version:4.7,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(e).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(n.userData=this.userData),t||(e.textures[this.uuid]=n),n}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(e){if(this.mapping!==vu)return e;if(e.applyMatrix3(this.matrix),e.x<0||e.x>1)switch(this.wrapS){case ll:e.x=e.x-Math.floor(e.x);break;case Is:e.x=e.x<0?0:1;break;case cl:Math.abs(Math.floor(e.x)%2)===1?e.x=Math.ceil(e.x)-e.x:e.x=e.x-Math.floor(e.x);break}if(e.y<0||e.y>1)switch(this.wrapT){case ll:e.y=e.y-Math.floor(e.y);break;case Is:e.y=e.y<0?0:1;break;case cl:Math.abs(Math.floor(e.y)%2)===1?e.y=Math.ceil(e.y)-e.y:e.y=e.y-Math.floor(e.y);break}return this.flipY&&(e.y=1-e.y),e}set needsUpdate(e){e===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(e){e===!0&&this.pmremVersion++}};vn.DEFAULT_IMAGE=null;vn.DEFAULT_MAPPING=vu;vn.DEFAULT_ANISOTROPY=1;var Wt=class i{constructor(e=0,t=0,n=0,s=1){i.prototype.isVector4=!0,this.x=e,this.y=t,this.z=n,this.w=s}get width(){return this.z}set width(e){this.z=e}get height(){return this.w}set height(e){this.w=e}set(e,t,n,s){return this.x=e,this.y=t,this.z=n,this.w=s,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this.w=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setW(e){return this.w=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;case 3:this.w=t;break;default:throw new Error("index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this.w=e.w!==void 0?e.w:1,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this.w+=e.w,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this.w+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this.w=e.w+t.w,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this.w+=e.w*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this.w-=e.w,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this.w-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this.w=e.w-t.w,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this.w*=e.w,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this.w*=e,this}applyMatrix4(e){let t=this.x,n=this.y,s=this.z,r=this.w,o=e.elements;return this.x=o[0]*t+o[4]*n+o[8]*s+o[12]*r,this.y=o[1]*t+o[5]*n+o[9]*s+o[13]*r,this.z=o[2]*t+o[6]*n+o[10]*s+o[14]*r,this.w=o[3]*t+o[7]*n+o[11]*s+o[15]*r,this}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this.w/=e.w,this}divideScalar(e){return this.multiplyScalar(1/e)}setAxisAngleFromQuaternion(e){this.w=2*Math.acos(e.w);let t=Math.sqrt(1-e.w*e.w);return t<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=e.x/t,this.y=e.y/t,this.z=e.z/t),this}setAxisAngleFromRotationMatrix(e){let t,n,s,r,l=e.elements,c=l[0],h=l[4],u=l[8],f=l[1],d=l[5],x=l[9],g=l[2],p=l[6],m=l[10];if(Math.abs(h-f)<.01&&Math.abs(u-g)<.01&&Math.abs(x-p)<.01){if(Math.abs(h+f)<.1&&Math.abs(u+g)<.1&&Math.abs(x+p)<.1&&Math.abs(c+d+m-3)<.1)return this.set(1,0,0,0),this;t=Math.PI;let M=(c+1)/2,y=(d+1)/2,_=(m+1)/2,b=(h+f)/4,A=(u+g)/4,I=(x+p)/4;return M>y&&M>_?M<.01?(n=0,s=.707106781,r=.707106781):(n=Math.sqrt(M),s=b/n,r=A/n):y>_?y<.01?(n=.707106781,s=0,r=.707106781):(s=Math.sqrt(y),n=b/s,r=I/s):_<.01?(n=.707106781,s=.707106781,r=0):(r=Math.sqrt(_),n=A/r,s=I/r),this.set(n,s,r,t),this}let T=Math.sqrt((p-x)*(p-x)+(u-g)*(u-g)+(f-h)*(f-h));return Math.abs(T)<.001&&(T=1),this.x=(p-x)/T,this.y=(u-g)/T,this.z=(f-h)/T,this.w=Math.acos((c+d+m-1)/2),this}setFromMatrixPosition(e){let t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this.w=t[15],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this.w=Math.min(this.w,e.w),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this.w=Math.max(this.w,e.w),this}clamp(e,t){return this.x=xt(this.x,e.x,t.x),this.y=xt(this.y,e.y,t.y),this.z=xt(this.z,e.z,t.z),this.w=xt(this.w,e.w,t.w),this}clampScalar(e,t){return this.x=xt(this.x,e,t),this.y=xt(this.y,e,t),this.z=xt(this.z,e,t),this.w=xt(this.w,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(xt(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z+this.w*e.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this.w+=(e.w-this.w)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this.z=e.z+(t.z-e.z)*n,this.w=e.w+(t.w-e.w)*n,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z&&e.w===this.w}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this.w=e[t+3],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e[t+3]=this.w,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this.w=e.getW(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}},dl=class extends Oi{constructor(e=1,t=1,n={}){super(),n=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:yn,depthBuffer:!0,stencilBuffer:!1,resolveDepthBuffer:!0,resolveStencilBuffer:!0,depthTexture:null,samples:0,count:1,depth:1,multiview:!1},n),this.isRenderTarget=!0,this.width=e,this.height=t,this.depth=n.depth,this.scissor=new Wt(0,0,e,t),this.scissorTest=!1,this.viewport=new Wt(0,0,e,t);let s={width:e,height:t,depth:n.depth},r=new vn(s);this.textures=[];let o=n.count;for(let a=0;a<o;a++)this.textures[a]=r.clone(),this.textures[a].isRenderTargetTexture=!0,this.textures[a].renderTarget=this;this._setTextureOptions(n),this.depthBuffer=n.depthBuffer,this.stencilBuffer=n.stencilBuffer,this.resolveDepthBuffer=n.resolveDepthBuffer,this.resolveStencilBuffer=n.resolveStencilBuffer,this._depthTexture=null,this.depthTexture=n.depthTexture,this.samples=n.samples,this.multiview=n.multiview}_setTextureOptions(e={}){let t={minFilter:yn,generateMipmaps:!1,flipY:!1,internalFormat:null};e.mapping!==void 0&&(t.mapping=e.mapping),e.wrapS!==void 0&&(t.wrapS=e.wrapS),e.wrapT!==void 0&&(t.wrapT=e.wrapT),e.wrapR!==void 0&&(t.wrapR=e.wrapR),e.magFilter!==void 0&&(t.magFilter=e.magFilter),e.minFilter!==void 0&&(t.minFilter=e.minFilter),e.format!==void 0&&(t.format=e.format),e.type!==void 0&&(t.type=e.type),e.anisotropy!==void 0&&(t.anisotropy=e.anisotropy),e.colorSpace!==void 0&&(t.colorSpace=e.colorSpace),e.flipY!==void 0&&(t.flipY=e.flipY),e.generateMipmaps!==void 0&&(t.generateMipmaps=e.generateMipmaps),e.internalFormat!==void 0&&(t.internalFormat=e.internalFormat);for(let n=0;n<this.textures.length;n++)this.textures[n].setValues(t)}get texture(){return this.textures[0]}set texture(e){this.textures[0]=e}set depthTexture(e){this._depthTexture!==null&&(this._depthTexture.renderTarget=null),e!==null&&(e.renderTarget=this),this._depthTexture=e}get depthTexture(){return this._depthTexture}setSize(e,t,n=1){if(this.width!==e||this.height!==t||this.depth!==n){this.width=e,this.height=t,this.depth=n;for(let s=0,r=this.textures.length;s<r;s++)this.textures[s].image.width=e,this.textures[s].image.height=t,this.textures[s].image.depth=n,this.textures[s].isArrayTexture=this.textures[s].image.depth>1;this.dispose()}this.viewport.set(0,0,e,t),this.scissor.set(0,0,e,t)}clone(){return new this.constructor().copy(this)}copy(e){this.width=e.width,this.height=e.height,this.depth=e.depth,this.scissor.copy(e.scissor),this.scissorTest=e.scissorTest,this.viewport.copy(e.viewport),this.textures.length=0;for(let t=0,n=e.textures.length;t<n;t++){this.textures[t]=e.textures[t].clone(),this.textures[t].isRenderTargetTexture=!0,this.textures[t].renderTarget=this;let s=Object.assign({},e.textures[t].image);this.textures[t].source=new Zr(s)}return this.depthBuffer=e.depthBuffer,this.stencilBuffer=e.stencilBuffer,this.resolveDepthBuffer=e.resolveDepthBuffer,this.resolveStencilBuffer=e.resolveStencilBuffer,e.depthTexture!==null&&(this.depthTexture=e.depthTexture.clone()),this.samples=e.samples,this}dispose(){this.dispatchEvent({type:"dispose"})}},tn=class extends dl{constructor(e=1,t=1,n={}){super(e,t,n),this.isWebGLRenderTarget=!0}},ko=class extends vn{constructor(e=null,t=1,n=1,s=1){super(null),this.isDataArrayTexture=!0,this.image={data:e,width:t,height:n,depth:s},this.magFilter=bn,this.minFilter=bn,this.wrapR=Is,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}addLayerUpdate(e){this.layerUpdates.add(e)}clearLayerUpdates(){this.layerUpdates.clear()}};var pl=class extends vn{constructor(e=null,t=1,n=1,s=1){super(null),this.isData3DTexture=!0,this.image={data:e,width:t,height:n,depth:s},this.magFilter=bn,this.minFilter=bn,this.wrapR=Is,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}};var zi=class{constructor(e=new D(1/0,1/0,1/0),t=new D(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=e,this.max=t}set(e,t){return this.min.copy(e),this.max.copy(t),this}setFromArray(e){this.makeEmpty();for(let t=0,n=e.length;t<n;t+=3)this.expandByPoint(_i.fromArray(e,t));return this}setFromBufferAttribute(e){this.makeEmpty();for(let t=0,n=e.count;t<n;t++)this.expandByPoint(_i.fromBufferAttribute(e,t));return this}setFromPoints(e){this.makeEmpty();for(let t=0,n=e.length;t<n;t++)this.expandByPoint(e[t]);return this}setFromCenterAndSize(e,t){let n=_i.copy(t).multiplyScalar(.5);return this.min.copy(e).sub(n),this.max.copy(e).add(n),this}setFromObject(e,t=!1){return this.makeEmpty(),this.expandByObject(e,t)}clone(){return new this.constructor().copy(this)}copy(e){return this.min.copy(e.min),this.max.copy(e.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(e){return this.isEmpty()?e.set(0,0,0):e.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(e){return this.isEmpty()?e.set(0,0,0):e.subVectors(this.max,this.min)}expandByPoint(e){return this.min.min(e),this.max.max(e),this}expandByVector(e){return this.min.sub(e),this.max.add(e),this}expandByScalar(e){return this.min.addScalar(-e),this.max.addScalar(e),this}expandByObject(e,t=!1){e.updateWorldMatrix(!1,!1);let n=e.geometry;if(n!==void 0){let r=n.getAttribute("position");if(t===!0&&r!==void 0&&e.isInstancedMesh!==!0)for(let o=0,a=r.count;o<a;o++)e.isMesh===!0?e.getVertexPosition(o,_i):_i.fromBufferAttribute(r,o),_i.applyMatrix4(e.matrixWorld),this.expandByPoint(_i);else e.boundingBox!==void 0?(e.boundingBox===null&&e.computeBoundingBox(),La.copy(e.boundingBox)):(n.boundingBox===null&&n.computeBoundingBox(),La.copy(n.boundingBox)),La.applyMatrix4(e.matrixWorld),this.union(La)}let s=e.children;for(let r=0,o=s.length;r<o;r++)this.expandByObject(s[r],t);return this}containsPoint(e){return e.x>=this.min.x&&e.x<=this.max.x&&e.y>=this.min.y&&e.y<=this.max.y&&e.z>=this.min.z&&e.z<=this.max.z}containsBox(e){return this.min.x<=e.min.x&&e.max.x<=this.max.x&&this.min.y<=e.min.y&&e.max.y<=this.max.y&&this.min.z<=e.min.z&&e.max.z<=this.max.z}getParameter(e,t){return t.set((e.x-this.min.x)/(this.max.x-this.min.x),(e.y-this.min.y)/(this.max.y-this.min.y),(e.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(e){return e.max.x>=this.min.x&&e.min.x<=this.max.x&&e.max.y>=this.min.y&&e.min.y<=this.max.y&&e.max.z>=this.min.z&&e.min.z<=this.max.z}intersectsSphere(e){return this.clampPoint(e.center,_i),_i.distanceToSquared(e.center)<=e.radius*e.radius}intersectsPlane(e){let t,n;return e.normal.x>0?(t=e.normal.x*this.min.x,n=e.normal.x*this.max.x):(t=e.normal.x*this.max.x,n=e.normal.x*this.min.x),e.normal.y>0?(t+=e.normal.y*this.min.y,n+=e.normal.y*this.max.y):(t+=e.normal.y*this.max.y,n+=e.normal.y*this.min.y),e.normal.z>0?(t+=e.normal.z*this.min.z,n+=e.normal.z*this.max.z):(t+=e.normal.z*this.max.z,n+=e.normal.z*this.min.z),t<=-e.constant&&n>=-e.constant}intersectsTriangle(e){if(this.isEmpty())return!1;this.getCenter(So),Da.subVectors(this.max,So),Cr.subVectors(e.a,So),Rr.subVectors(e.b,So),Pr.subVectors(e.c,So),Es.subVectors(Rr,Cr),Ts.subVectors(Pr,Rr),Js.subVectors(Cr,Pr);let t=[0,-Es.z,Es.y,0,-Ts.z,Ts.y,0,-Js.z,Js.y,Es.z,0,-Es.x,Ts.z,0,-Ts.x,Js.z,0,-Js.x,-Es.y,Es.x,0,-Ts.y,Ts.x,0,-Js.y,Js.x,0];return!Oh(t,Cr,Rr,Pr,Da)||(t=[1,0,0,0,1,0,0,0,1],!Oh(t,Cr,Rr,Pr,Da))?!1:(Na.crossVectors(Es,Ts),t=[Na.x,Na.y,Na.z],Oh(t,Cr,Rr,Pr,Da))}clampPoint(e,t){return t.copy(e).clamp(this.min,this.max)}distanceToPoint(e){return this.clampPoint(e,_i).distanceTo(e)}getBoundingSphere(e){return this.isEmpty()?e.makeEmpty():(this.getCenter(e.center),e.radius=this.getSize(_i).length()*.5),e}intersect(e){return this.min.max(e.min),this.max.min(e.max),this.isEmpty()&&this.makeEmpty(),this}union(e){return this.min.min(e.min),this.max.max(e.max),this}applyMatrix4(e){return this.isEmpty()?this:(is[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(e),is[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(e),is[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(e),is[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(e),is[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(e),is[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(e),is[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(e),is[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(e),this.setFromPoints(is),this)}translate(e){return this.min.add(e),this.max.add(e),this}equals(e){return e.min.equals(this.min)&&e.max.equals(this.max)}toJSON(){return{min:this.min.toArray(),max:this.max.toArray()}}fromJSON(e){return this.min.fromArray(e.min),this.max.fromArray(e.max),this}},is=[new D,new D,new D,new D,new D,new D,new D,new D],_i=new D,La=new zi,Cr=new D,Rr=new D,Pr=new D,Es=new D,Ts=new D,Js=new D,So=new D,Da=new D,Na=new D,js=new D;function Oh(i,e,t,n,s){for(let r=0,o=i.length-3;r<=o;r+=3){js.fromArray(i,r);let a=s.x*Math.abs(js.x)+s.y*Math.abs(js.y)+s.z*Math.abs(js.z),l=e.dot(js),c=t.dot(js),h=n.dot(js);if(Math.max(-Math.max(l,c,h),Math.min(l,c,h))>a)return!1}return!0}var q0=new zi,wo=new D,zh=new D,Bi=class{constructor(e=new D,t=-1){this.isSphere=!0,this.center=e,this.radius=t}set(e,t){return this.center.copy(e),this.radius=t,this}setFromPoints(e,t){let n=this.center;t!==void 0?n.copy(t):q0.setFromPoints(e).getCenter(n);let s=0;for(let r=0,o=e.length;r<o;r++)s=Math.max(s,n.distanceToSquared(e[r]));return this.radius=Math.sqrt(s),this}copy(e){return this.center.copy(e.center),this.radius=e.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(e){return e.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(e){return e.distanceTo(this.center)-this.radius}intersectsSphere(e){let t=this.radius+e.radius;return e.center.distanceToSquared(this.center)<=t*t}intersectsBox(e){return e.intersectsSphere(this)}intersectsPlane(e){return Math.abs(e.distanceToPoint(this.center))<=this.radius}clampPoint(e,t){let n=this.center.distanceToSquared(e);return t.copy(e),n>this.radius*this.radius&&(t.sub(this.center).normalize(),t.multiplyScalar(this.radius).add(this.center)),t}getBoundingBox(e){return this.isEmpty()?(e.makeEmpty(),e):(e.set(this.center,this.center),e.expandByScalar(this.radius),e)}applyMatrix4(e){return this.center.applyMatrix4(e),this.radius=this.radius*e.getMaxScaleOnAxis(),this}translate(e){return this.center.add(e),this}expandByPoint(e){if(this.isEmpty())return this.center.copy(e),this.radius=0,this;wo.subVectors(e,this.center);let t=wo.lengthSq();if(t>this.radius*this.radius){let n=Math.sqrt(t),s=(n-this.radius)*.5;this.center.addScaledVector(wo,s/n),this.radius+=s}return this}union(e){return e.isEmpty()?this:this.isEmpty()?(this.copy(e),this):(this.center.equals(e.center)===!0?this.radius=Math.max(this.radius,e.radius):(zh.subVectors(e.center,this.center).setLength(e.radius),this.expandByPoint(wo.copy(e.center).add(zh)),this.expandByPoint(wo.copy(e.center).sub(zh))),this)}equals(e){return e.center.equals(this.center)&&e.radius===this.radius}clone(){return new this.constructor().copy(this)}toJSON(){return{radius:this.radius,center:this.center.toArray()}}fromJSON(e){return this.radius=e.radius,this.center.fromArray(e.center),this}},ss=new D,Bh=new D,Ua=new D,As=new D,kh=new D,Fa=new D,Hh=new D,Ds=class{constructor(e=new D,t=new D(0,0,-1)){this.origin=e,this.direction=t}set(e,t){return this.origin.copy(e),this.direction.copy(t),this}copy(e){return this.origin.copy(e.origin),this.direction.copy(e.direction),this}at(e,t){return t.copy(this.origin).addScaledVector(this.direction,e)}lookAt(e){return this.direction.copy(e).sub(this.origin).normalize(),this}recast(e){return this.origin.copy(this.at(e,ss)),this}closestPointToPoint(e,t){t.subVectors(e,this.origin);let n=t.dot(this.direction);return n<0?t.copy(this.origin):t.copy(this.origin).addScaledVector(this.direction,n)}distanceToPoint(e){return Math.sqrt(this.distanceSqToPoint(e))}distanceSqToPoint(e){let t=ss.subVectors(e,this.origin).dot(this.direction);return t<0?this.origin.distanceToSquared(e):(ss.copy(this.origin).addScaledVector(this.direction,t),ss.distanceToSquared(e))}distanceSqToSegment(e,t,n,s){Bh.copy(e).add(t).multiplyScalar(.5),Ua.copy(t).sub(e).normalize(),As.copy(this.origin).sub(Bh);let r=e.distanceTo(t)*.5,o=-this.direction.dot(Ua),a=As.dot(this.direction),l=-As.dot(Ua),c=As.lengthSq(),h=Math.abs(1-o*o),u,f,d,x;if(h>0)if(u=o*l-a,f=o*a-l,x=r*h,u>=0)if(f>=-x)if(f<=x){let g=1/h;u*=g,f*=g,d=u*(u+o*f+2*a)+f*(o*u+f+2*l)+c}else f=r,u=Math.max(0,-(o*f+a)),d=-u*u+f*(f+2*l)+c;else f=-r,u=Math.max(0,-(o*f+a)),d=-u*u+f*(f+2*l)+c;else f<=-x?(u=Math.max(0,-(-o*r+a)),f=u>0?-r:Math.min(Math.max(-r,-l),r),d=-u*u+f*(f+2*l)+c):f<=x?(u=0,f=Math.min(Math.max(-r,-l),r),d=f*(f+2*l)+c):(u=Math.max(0,-(o*r+a)),f=u>0?r:Math.min(Math.max(-r,-l),r),d=-u*u+f*(f+2*l)+c);else f=o>0?-r:r,u=Math.max(0,-(o*f+a)),d=-u*u+f*(f+2*l)+c;return n&&n.copy(this.origin).addScaledVector(this.direction,u),s&&s.copy(Bh).addScaledVector(Ua,f),d}intersectSphere(e,t){ss.subVectors(e.center,this.origin);let n=ss.dot(this.direction),s=ss.dot(ss)-n*n,r=e.radius*e.radius;if(s>r)return null;let o=Math.sqrt(r-s),a=n-o,l=n+o;return l<0?null:a<0?this.at(l,t):this.at(a,t)}intersectsSphere(e){return e.radius<0?!1:this.distanceSqToPoint(e.center)<=e.radius*e.radius}distanceToPlane(e){let t=e.normal.dot(this.direction);if(t===0)return e.distanceToPoint(this.origin)===0?0:null;let n=-(this.origin.dot(e.normal)+e.constant)/t;return n>=0?n:null}intersectPlane(e,t){let n=this.distanceToPlane(e);return n===null?null:this.at(n,t)}intersectsPlane(e){let t=e.distanceToPoint(this.origin);return t===0||e.normal.dot(this.direction)*t<0}intersectBox(e,t){let n,s,r,o,a,l,c=1/this.direction.x,h=1/this.direction.y,u=1/this.direction.z,f=this.origin;return c>=0?(n=(e.min.x-f.x)*c,s=(e.max.x-f.x)*c):(n=(e.max.x-f.x)*c,s=(e.min.x-f.x)*c),h>=0?(r=(e.min.y-f.y)*h,o=(e.max.y-f.y)*h):(r=(e.max.y-f.y)*h,o=(e.min.y-f.y)*h),n>o||r>s||((r>n||isNaN(n))&&(n=r),(o<s||isNaN(s))&&(s=o),u>=0?(a=(e.min.z-f.z)*u,l=(e.max.z-f.z)*u):(a=(e.max.z-f.z)*u,l=(e.min.z-f.z)*u),n>l||a>s)||((a>n||n!==n)&&(n=a),(l<s||s!==s)&&(s=l),s<0)?null:this.at(n>=0?n:s,t)}intersectsBox(e){return this.intersectBox(e,ss)!==null}intersectTriangle(e,t,n,s,r){kh.subVectors(t,e),Fa.subVectors(n,e),Hh.crossVectors(kh,Fa);let o=this.direction.dot(Hh),a;if(o>0){if(s)return null;a=1}else if(o<0)a=-1,o=-o;else return null;As.subVectors(this.origin,e);let l=a*this.direction.dot(Fa.crossVectors(As,Fa));if(l<0)return null;let c=a*this.direction.dot(kh.cross(As));if(c<0||l+c>o)return null;let h=-a*As.dot(Hh);return h<0?null:this.at(h/o,r)}applyMatrix4(e){return this.origin.applyMatrix4(e),this.direction.transformDirection(e),this}equals(e){return e.origin.equals(this.origin)&&e.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}},Et=class i{constructor(e,t,n,s,r,o,a,l,c,h,u,f,d,x,g,p){i.prototype.isMatrix4=!0,this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],e!==void 0&&this.set(e,t,n,s,r,o,a,l,c,h,u,f,d,x,g,p)}set(e,t,n,s,r,o,a,l,c,h,u,f,d,x,g,p){let m=this.elements;return m[0]=e,m[4]=t,m[8]=n,m[12]=s,m[1]=r,m[5]=o,m[9]=a,m[13]=l,m[2]=c,m[6]=h,m[10]=u,m[14]=f,m[3]=d,m[7]=x,m[11]=g,m[15]=p,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new i().fromArray(this.elements)}copy(e){let t=this.elements,n=e.elements;return t[0]=n[0],t[1]=n[1],t[2]=n[2],t[3]=n[3],t[4]=n[4],t[5]=n[5],t[6]=n[6],t[7]=n[7],t[8]=n[8],t[9]=n[9],t[10]=n[10],t[11]=n[11],t[12]=n[12],t[13]=n[13],t[14]=n[14],t[15]=n[15],this}copyPosition(e){let t=this.elements,n=e.elements;return t[12]=n[12],t[13]=n[13],t[14]=n[14],this}setFromMatrix3(e){let t=e.elements;return this.set(t[0],t[3],t[6],0,t[1],t[4],t[7],0,t[2],t[5],t[8],0,0,0,0,1),this}extractBasis(e,t,n){return e.setFromMatrixColumn(this,0),t.setFromMatrixColumn(this,1),n.setFromMatrixColumn(this,2),this}makeBasis(e,t,n){return this.set(e.x,t.x,n.x,0,e.y,t.y,n.y,0,e.z,t.z,n.z,0,0,0,0,1),this}extractRotation(e){let t=this.elements,n=e.elements,s=1/Ir.setFromMatrixColumn(e,0).length(),r=1/Ir.setFromMatrixColumn(e,1).length(),o=1/Ir.setFromMatrixColumn(e,2).length();return t[0]=n[0]*s,t[1]=n[1]*s,t[2]=n[2]*s,t[3]=0,t[4]=n[4]*r,t[5]=n[5]*r,t[6]=n[6]*r,t[7]=0,t[8]=n[8]*o,t[9]=n[9]*o,t[10]=n[10]*o,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromEuler(e){let t=this.elements,n=e.x,s=e.y,r=e.z,o=Math.cos(n),a=Math.sin(n),l=Math.cos(s),c=Math.sin(s),h=Math.cos(r),u=Math.sin(r);if(e.order==="XYZ"){let f=o*h,d=o*u,x=a*h,g=a*u;t[0]=l*h,t[4]=-l*u,t[8]=c,t[1]=d+x*c,t[5]=f-g*c,t[9]=-a*l,t[2]=g-f*c,t[6]=x+d*c,t[10]=o*l}else if(e.order==="YXZ"){let f=l*h,d=l*u,x=c*h,g=c*u;t[0]=f+g*a,t[4]=x*a-d,t[8]=o*c,t[1]=o*u,t[5]=o*h,t[9]=-a,t[2]=d*a-x,t[6]=g+f*a,t[10]=o*l}else if(e.order==="ZXY"){let f=l*h,d=l*u,x=c*h,g=c*u;t[0]=f-g*a,t[4]=-o*u,t[8]=x+d*a,t[1]=d+x*a,t[5]=o*h,t[9]=g-f*a,t[2]=-o*c,t[6]=a,t[10]=o*l}else if(e.order==="ZYX"){let f=o*h,d=o*u,x=a*h,g=a*u;t[0]=l*h,t[4]=x*c-d,t[8]=f*c+g,t[1]=l*u,t[5]=g*c+f,t[9]=d*c-x,t[2]=-c,t[6]=a*l,t[10]=o*l}else if(e.order==="YZX"){let f=o*l,d=o*c,x=a*l,g=a*c;t[0]=l*h,t[4]=g-f*u,t[8]=x*u+d,t[1]=u,t[5]=o*h,t[9]=-a*h,t[2]=-c*h,t[6]=d*u+x,t[10]=f-g*u}else if(e.order==="XZY"){let f=o*l,d=o*c,x=a*l,g=a*c;t[0]=l*h,t[4]=-u,t[8]=c*h,t[1]=f*u+g,t[5]=o*h,t[9]=d*u-x,t[2]=x*u-d,t[6]=a*h,t[10]=g*u+f}return t[3]=0,t[7]=0,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromQuaternion(e){return this.compose(Z0,e,K0)}lookAt(e,t,n){let s=this.elements;return Qn.subVectors(e,t),Qn.lengthSq()===0&&(Qn.z=1),Qn.normalize(),Cs.crossVectors(n,Qn),Cs.lengthSq()===0&&(Math.abs(n.z)===1?Qn.x+=1e-4:Qn.z+=1e-4,Qn.normalize(),Cs.crossVectors(n,Qn)),Cs.normalize(),Oa.crossVectors(Qn,Cs),s[0]=Cs.x,s[4]=Oa.x,s[8]=Qn.x,s[1]=Cs.y,s[5]=Oa.y,s[9]=Qn.y,s[2]=Cs.z,s[6]=Oa.z,s[10]=Qn.z,this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let n=e.elements,s=t.elements,r=this.elements,o=n[0],a=n[4],l=n[8],c=n[12],h=n[1],u=n[5],f=n[9],d=n[13],x=n[2],g=n[6],p=n[10],m=n[14],T=n[3],M=n[7],y=n[11],_=n[15],b=s[0],A=s[4],I=s[8],S=s[12],w=s[1],R=s[5],N=s[9],O=s[13],H=s[2],L=s[6],V=s[10],le=s[14],Z=s[3],Ee=s[7],Ce=s[11],ze=s[15];return r[0]=o*b+a*w+l*H+c*Z,r[4]=o*A+a*R+l*L+c*Ee,r[8]=o*I+a*N+l*V+c*Ce,r[12]=o*S+a*O+l*le+c*ze,r[1]=h*b+u*w+f*H+d*Z,r[5]=h*A+u*R+f*L+d*Ee,r[9]=h*I+u*N+f*V+d*Ce,r[13]=h*S+u*O+f*le+d*ze,r[2]=x*b+g*w+p*H+m*Z,r[6]=x*A+g*R+p*L+m*Ee,r[10]=x*I+g*N+p*V+m*Ce,r[14]=x*S+g*O+p*le+m*ze,r[3]=T*b+M*w+y*H+_*Z,r[7]=T*A+M*R+y*L+_*Ee,r[11]=T*I+M*N+y*V+_*Ce,r[15]=T*S+M*O+y*le+_*ze,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[4]*=e,t[8]*=e,t[12]*=e,t[1]*=e,t[5]*=e,t[9]*=e,t[13]*=e,t[2]*=e,t[6]*=e,t[10]*=e,t[14]*=e,t[3]*=e,t[7]*=e,t[11]*=e,t[15]*=e,this}determinant(){let e=this.elements,t=e[0],n=e[4],s=e[8],r=e[12],o=e[1],a=e[5],l=e[9],c=e[13],h=e[2],u=e[6],f=e[10],d=e[14],x=e[3],g=e[7],p=e[11],m=e[15];return x*(+r*l*u-s*c*u-r*a*f+n*c*f+s*a*d-n*l*d)+g*(+t*l*d-t*c*f+r*o*f-s*o*d+s*c*h-r*l*h)+p*(+t*c*u-t*a*d-r*o*u+n*o*d+r*a*h-n*c*h)+m*(-s*a*h-t*l*u+t*a*f+s*o*u-n*o*f+n*l*h)}transpose(){let e=this.elements,t;return t=e[1],e[1]=e[4],e[4]=t,t=e[2],e[2]=e[8],e[8]=t,t=e[6],e[6]=e[9],e[9]=t,t=e[3],e[3]=e[12],e[12]=t,t=e[7],e[7]=e[13],e[13]=t,t=e[11],e[11]=e[14],e[14]=t,this}setPosition(e,t,n){let s=this.elements;return e.isVector3?(s[12]=e.x,s[13]=e.y,s[14]=e.z):(s[12]=e,s[13]=t,s[14]=n),this}invert(){let e=this.elements,t=e[0],n=e[1],s=e[2],r=e[3],o=e[4],a=e[5],l=e[6],c=e[7],h=e[8],u=e[9],f=e[10],d=e[11],x=e[12],g=e[13],p=e[14],m=e[15],T=u*p*c-g*f*c+g*l*d-a*p*d-u*l*m+a*f*m,M=x*f*c-h*p*c-x*l*d+o*p*d+h*l*m-o*f*m,y=h*g*c-x*u*c+x*a*d-o*g*d-h*a*m+o*u*m,_=x*u*l-h*g*l-x*a*f+o*g*f+h*a*p-o*u*p,b=t*T+n*M+s*y+r*_;if(b===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);let A=1/b;return e[0]=T*A,e[1]=(g*f*r-u*p*r-g*s*d+n*p*d+u*s*m-n*f*m)*A,e[2]=(a*p*r-g*l*r+g*s*c-n*p*c-a*s*m+n*l*m)*A,e[3]=(u*l*r-a*f*r-u*s*c+n*f*c+a*s*d-n*l*d)*A,e[4]=M*A,e[5]=(h*p*r-x*f*r+x*s*d-t*p*d-h*s*m+t*f*m)*A,e[6]=(x*l*r-o*p*r-x*s*c+t*p*c+o*s*m-t*l*m)*A,e[7]=(o*f*r-h*l*r+h*s*c-t*f*c-o*s*d+t*l*d)*A,e[8]=y*A,e[9]=(x*u*r-h*g*r-x*n*d+t*g*d+h*n*m-t*u*m)*A,e[10]=(o*g*r-x*a*r+x*n*c-t*g*c-o*n*m+t*a*m)*A,e[11]=(h*a*r-o*u*r-h*n*c+t*u*c+o*n*d-t*a*d)*A,e[12]=_*A,e[13]=(h*g*s-x*u*s+x*n*f-t*g*f-h*n*p+t*u*p)*A,e[14]=(x*a*s-o*g*s-x*n*l+t*g*l+o*n*p-t*a*p)*A,e[15]=(o*u*s-h*a*s+h*n*l-t*u*l-o*n*f+t*a*f)*A,this}scale(e){let t=this.elements,n=e.x,s=e.y,r=e.z;return t[0]*=n,t[4]*=s,t[8]*=r,t[1]*=n,t[5]*=s,t[9]*=r,t[2]*=n,t[6]*=s,t[10]*=r,t[3]*=n,t[7]*=s,t[11]*=r,this}getMaxScaleOnAxis(){let e=this.elements,t=e[0]*e[0]+e[1]*e[1]+e[2]*e[2],n=e[4]*e[4]+e[5]*e[5]+e[6]*e[6],s=e[8]*e[8]+e[9]*e[9]+e[10]*e[10];return Math.sqrt(Math.max(t,n,s))}makeTranslation(e,t,n){return e.isVector3?this.set(1,0,0,e.x,0,1,0,e.y,0,0,1,e.z,0,0,0,1):this.set(1,0,0,e,0,1,0,t,0,0,1,n,0,0,0,1),this}makeRotationX(e){let t=Math.cos(e),n=Math.sin(e);return this.set(1,0,0,0,0,t,-n,0,0,n,t,0,0,0,0,1),this}makeRotationY(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,0,n,0,0,1,0,0,-n,0,t,0,0,0,0,1),this}makeRotationZ(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,-n,0,0,n,t,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(e,t){let n=Math.cos(t),s=Math.sin(t),r=1-n,o=e.x,a=e.y,l=e.z,c=r*o,h=r*a;return this.set(c*o+n,c*a-s*l,c*l+s*a,0,c*a+s*l,h*a+n,h*l-s*o,0,c*l-s*a,h*l+s*o,r*l*l+n,0,0,0,0,1),this}makeScale(e,t,n){return this.set(e,0,0,0,0,t,0,0,0,0,n,0,0,0,0,1),this}makeShear(e,t,n,s,r,o){return this.set(1,n,r,0,e,1,o,0,t,s,1,0,0,0,0,1),this}compose(e,t,n){let s=this.elements,r=t._x,o=t._y,a=t._z,l=t._w,c=r+r,h=o+o,u=a+a,f=r*c,d=r*h,x=r*u,g=o*h,p=o*u,m=a*u,T=l*c,M=l*h,y=l*u,_=n.x,b=n.y,A=n.z;return s[0]=(1-(g+m))*_,s[1]=(d+y)*_,s[2]=(x-M)*_,s[3]=0,s[4]=(d-y)*b,s[5]=(1-(f+m))*b,s[6]=(p+T)*b,s[7]=0,s[8]=(x+M)*A,s[9]=(p-T)*A,s[10]=(1-(f+g))*A,s[11]=0,s[12]=e.x,s[13]=e.y,s[14]=e.z,s[15]=1,this}decompose(e,t,n){let s=this.elements,r=Ir.set(s[0],s[1],s[2]).length(),o=Ir.set(s[4],s[5],s[6]).length(),a=Ir.set(s[8],s[9],s[10]).length();this.determinant()<0&&(r=-r),e.x=s[12],e.y=s[13],e.z=s[14],Mi.copy(this);let c=1/r,h=1/o,u=1/a;return Mi.elements[0]*=c,Mi.elements[1]*=c,Mi.elements[2]*=c,Mi.elements[4]*=h,Mi.elements[5]*=h,Mi.elements[6]*=h,Mi.elements[8]*=u,Mi.elements[9]*=u,Mi.elements[10]*=u,t.setFromRotationMatrix(Mi),n.x=r,n.y=o,n.z=a,this}makePerspective(e,t,n,s,r,o,a=wi,l=!1){let c=this.elements,h=2*r/(t-e),u=2*r/(n-s),f=(t+e)/(t-e),d=(n+s)/(n-s),x,g;if(l)x=r/(o-r),g=o*r/(o-r);else if(a===wi)x=-(o+r)/(o-r),g=-2*o*r/(o-r);else if(a===zo)x=-o/(o-r),g=-o*r/(o-r);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+a);return c[0]=h,c[4]=0,c[8]=f,c[12]=0,c[1]=0,c[5]=u,c[9]=d,c[13]=0,c[2]=0,c[6]=0,c[10]=x,c[14]=g,c[3]=0,c[7]=0,c[11]=-1,c[15]=0,this}makeOrthographic(e,t,n,s,r,o,a=wi,l=!1){let c=this.elements,h=2/(t-e),u=2/(n-s),f=-(t+e)/(t-e),d=-(n+s)/(n-s),x,g;if(l)x=1/(o-r),g=o/(o-r);else if(a===wi)x=-2/(o-r),g=-(o+r)/(o-r);else if(a===zo)x=-1/(o-r),g=-r/(o-r);else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+a);return c[0]=h,c[4]=0,c[8]=0,c[12]=f,c[1]=0,c[5]=u,c[9]=0,c[13]=d,c[2]=0,c[6]=0,c[10]=x,c[14]=g,c[3]=0,c[7]=0,c[11]=0,c[15]=1,this}equals(e){let t=this.elements,n=e.elements;for(let s=0;s<16;s++)if(t[s]!==n[s])return!1;return!0}fromArray(e,t=0){for(let n=0;n<16;n++)this.elements[n]=e[n+t];return this}toArray(e=[],t=0){let n=this.elements;return e[t]=n[0],e[t+1]=n[1],e[t+2]=n[2],e[t+3]=n[3],e[t+4]=n[4],e[t+5]=n[5],e[t+6]=n[6],e[t+7]=n[7],e[t+8]=n[8],e[t+9]=n[9],e[t+10]=n[10],e[t+11]=n[11],e[t+12]=n[12],e[t+13]=n[13],e[t+14]=n[14],e[t+15]=n[15],e}},Ir=new D,Mi=new Et,Z0=new D(0,0,0),K0=new D(1,1,1),Cs=new D,Oa=new D,Qn=new D,td=new Et,nd=new Yn,fi=class i{constructor(e=0,t=0,n=0,s=i.DEFAULT_ORDER){this.isEuler=!0,this._x=e,this._y=t,this._z=n,this._order=s}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get order(){return this._order}set order(e){this._order=e,this._onChangeCallback()}set(e,t,n,s=this._order){return this._x=e,this._y=t,this._z=n,this._order=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(e){return this._x=e._x,this._y=e._y,this._z=e._z,this._order=e._order,this._onChangeCallback(),this}setFromRotationMatrix(e,t=this._order,n=!0){let s=e.elements,r=s[0],o=s[4],a=s[8],l=s[1],c=s[5],h=s[9],u=s[2],f=s[6],d=s[10];switch(t){case"XYZ":this._y=Math.asin(xt(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(-h,d),this._z=Math.atan2(-o,r)):(this._x=Math.atan2(f,c),this._z=0);break;case"YXZ":this._x=Math.asin(-xt(h,-1,1)),Math.abs(h)<.9999999?(this._y=Math.atan2(a,d),this._z=Math.atan2(l,c)):(this._y=Math.atan2(-u,r),this._z=0);break;case"ZXY":this._x=Math.asin(xt(f,-1,1)),Math.abs(f)<.9999999?(this._y=Math.atan2(-u,d),this._z=Math.atan2(-o,c)):(this._y=0,this._z=Math.atan2(l,r));break;case"ZYX":this._y=Math.asin(-xt(u,-1,1)),Math.abs(u)<.9999999?(this._x=Math.atan2(f,d),this._z=Math.atan2(l,r)):(this._x=0,this._z=Math.atan2(-o,c));break;case"YZX":this._z=Math.asin(xt(l,-1,1)),Math.abs(l)<.9999999?(this._x=Math.atan2(-h,c),this._y=Math.atan2(-u,r)):(this._x=0,this._y=Math.atan2(a,d));break;case"XZY":this._z=Math.asin(-xt(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(f,c),this._y=Math.atan2(a,r)):(this._x=Math.atan2(-h,d),this._y=0);break;default:console.warn("THREE.Euler: .setFromRotationMatrix() encountered an unknown order: "+t)}return this._order=t,n===!0&&this._onChangeCallback(),this}setFromQuaternion(e,t,n){return td.makeRotationFromQuaternion(e),this.setFromRotationMatrix(td,t,n)}setFromVector3(e,t=this._order){return this.set(e.x,e.y,e.z,t)}reorder(e){return nd.setFromEuler(this),this.setFromQuaternion(nd,e)}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._order===this._order}fromArray(e){return this._x=e[0],this._y=e[1],this._z=e[2],e[3]!==void 0&&(this._order=e[3]),this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._order,e}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}};fi.DEFAULT_ORDER="XYZ";var Ho=class{constructor(){this.mask=1}set(e){this.mask=(1<<e|0)>>>0}enable(e){this.mask|=1<<e|0}enableAll(){this.mask=-1}toggle(e){this.mask^=1<<e|0}disable(e){this.mask&=~(1<<e|0)}disableAll(){this.mask=0}test(e){return(this.mask&e.mask)!==0}isEnabled(e){return(this.mask&(1<<e|0))!==0}},J0=0,id=new D,Lr=new Yn,rs=new Et,za=new D,Eo=new D,j0=new D,Q0=new Yn,sd=new D(1,0,0),rd=new D(0,1,0),od=new D(0,0,1),ad={type:"added"},$0={type:"removed"},Dr={type:"childadded",child:null},Vh={type:"childremoved",child:null},nn=class i extends Oi{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:J0++}),this.uuid=cs(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=i.DEFAULT_UP.clone();let e=new D,t=new fi,n=new Yn,s=new D(1,1,1);function r(){n.setFromEuler(t,!1)}function o(){t.setFromQuaternion(n,void 0,!1)}t._onChange(r),n._onChange(o),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:e},rotation:{configurable:!0,enumerable:!0,value:t},quaternion:{configurable:!0,enumerable:!0,value:n},scale:{configurable:!0,enumerable:!0,value:s},modelViewMatrix:{value:new Et},normalMatrix:{value:new gt}}),this.matrix=new Et,this.matrixWorld=new Et,this.matrixAutoUpdate=i.DEFAULT_MATRIX_AUTO_UPDATE,this.matrixWorldAutoUpdate=i.DEFAULT_MATRIX_WORLD_AUTO_UPDATE,this.matrixWorldNeedsUpdate=!1,this.layers=new Ho,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.customDepthMaterial=void 0,this.customDistanceMaterial=void 0,this.userData={}}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(e){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(e),this.matrix.decompose(this.position,this.quaternion,this.scale)}applyQuaternion(e){return this.quaternion.premultiply(e),this}setRotationFromAxisAngle(e,t){this.quaternion.setFromAxisAngle(e,t)}setRotationFromEuler(e){this.quaternion.setFromEuler(e,!0)}setRotationFromMatrix(e){this.quaternion.setFromRotationMatrix(e)}setRotationFromQuaternion(e){this.quaternion.copy(e)}rotateOnAxis(e,t){return Lr.setFromAxisAngle(e,t),this.quaternion.multiply(Lr),this}rotateOnWorldAxis(e,t){return Lr.setFromAxisAngle(e,t),this.quaternion.premultiply(Lr),this}rotateX(e){return this.rotateOnAxis(sd,e)}rotateY(e){return this.rotateOnAxis(rd,e)}rotateZ(e){return this.rotateOnAxis(od,e)}translateOnAxis(e,t){return id.copy(e).applyQuaternion(this.quaternion),this.position.add(id.multiplyScalar(t)),this}translateX(e){return this.translateOnAxis(sd,e)}translateY(e){return this.translateOnAxis(rd,e)}translateZ(e){return this.translateOnAxis(od,e)}localToWorld(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(this.matrixWorld)}worldToLocal(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(rs.copy(this.matrixWorld).invert())}lookAt(e,t,n){e.isVector3?za.copy(e):za.set(e,t,n);let s=this.parent;this.updateWorldMatrix(!0,!1),Eo.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?rs.lookAt(Eo,za,this.up):rs.lookAt(za,Eo,this.up),this.quaternion.setFromRotationMatrix(rs),s&&(rs.extractRotation(s.matrixWorld),Lr.setFromRotationMatrix(rs),this.quaternion.premultiply(Lr.invert()))}add(e){if(arguments.length>1){for(let t=0;t<arguments.length;t++)this.add(arguments[t]);return this}return e===this?(console.error("THREE.Object3D.add: object can't be added as a child of itself.",e),this):(e&&e.isObject3D?(e.removeFromParent(),e.parent=this,this.children.push(e),e.dispatchEvent(ad),Dr.child=e,this.dispatchEvent(Dr),Dr.child=null):console.error("THREE.Object3D.add: object not an instance of THREE.Object3D.",e),this)}remove(e){if(arguments.length>1){for(let n=0;n<arguments.length;n++)this.remove(arguments[n]);return this}let t=this.children.indexOf(e);return t!==-1&&(e.parent=null,this.children.splice(t,1),e.dispatchEvent($0),Vh.child=e,this.dispatchEvent(Vh),Vh.child=null),this}removeFromParent(){let e=this.parent;return e!==null&&e.remove(this),this}clear(){return this.remove(...this.children)}attach(e){return this.updateWorldMatrix(!0,!1),rs.copy(this.matrixWorld).invert(),e.parent!==null&&(e.parent.updateWorldMatrix(!0,!1),rs.multiply(e.parent.matrixWorld)),e.applyMatrix4(rs),e.removeFromParent(),e.parent=this,this.children.push(e),e.updateWorldMatrix(!1,!0),e.dispatchEvent(ad),Dr.child=e,this.dispatchEvent(Dr),Dr.child=null,this}getObjectById(e){return this.getObjectByProperty("id",e)}getObjectByName(e){return this.getObjectByProperty("name",e)}getObjectByProperty(e,t){if(this[e]===t)return this;for(let n=0,s=this.children.length;n<s;n++){let o=this.children[n].getObjectByProperty(e,t);if(o!==void 0)return o}}getObjectsByProperty(e,t,n=[]){this[e]===t&&n.push(this);let s=this.children;for(let r=0,o=s.length;r<o;r++)s[r].getObjectsByProperty(e,t,n);return n}getWorldPosition(e){return this.updateWorldMatrix(!0,!1),e.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Eo,e,j0),e}getWorldScale(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Eo,Q0,e),e}getWorldDirection(e){this.updateWorldMatrix(!0,!1);let t=this.matrixWorld.elements;return e.set(t[8],t[9],t[10]).normalize()}raycast(){}traverse(e){e(this);let t=this.children;for(let n=0,s=t.length;n<s;n++)t[n].traverse(e)}traverseVisible(e){if(this.visible===!1)return;e(this);let t=this.children;for(let n=0,s=t.length;n<s;n++)t[n].traverseVisible(e)}traverseAncestors(e){let t=this.parent;t!==null&&(e(t),t.traverseAncestors(e))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale),this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(e){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||e)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,e=!0);let t=this.children;for(let n=0,s=t.length;n<s;n++)t[n].updateMatrixWorld(e)}updateWorldMatrix(e,t){let n=this.parent;if(e===!0&&n!==null&&n.updateWorldMatrix(!0,!1),this.matrixAutoUpdate&&this.updateMatrix(),this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),t===!0){let s=this.children;for(let r=0,o=s.length;r<o;r++)s[r].updateWorldMatrix(!1,!0)}}toJSON(e){let t=e===void 0||typeof e=="string",n={};t&&(e={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},n.metadata={version:4.7,type:"Object",generator:"Object3D.toJSON"});let s={};s.uuid=this.uuid,s.type=this.type,this.name!==""&&(s.name=this.name),this.castShadow===!0&&(s.castShadow=!0),this.receiveShadow===!0&&(s.receiveShadow=!0),this.visible===!1&&(s.visible=!1),this.frustumCulled===!1&&(s.frustumCulled=!1),this.renderOrder!==0&&(s.renderOrder=this.renderOrder),Object.keys(this.userData).length>0&&(s.userData=this.userData),s.layers=this.layers.mask,s.matrix=this.matrix.toArray(),s.up=this.up.toArray(),this.matrixAutoUpdate===!1&&(s.matrixAutoUpdate=!1),this.isInstancedMesh&&(s.type="InstancedMesh",s.count=this.count,s.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(s.instanceColor=this.instanceColor.toJSON())),this.isBatchedMesh&&(s.type="BatchedMesh",s.perObjectFrustumCulled=this.perObjectFrustumCulled,s.sortObjects=this.sortObjects,s.drawRanges=this._drawRanges,s.reservedRanges=this._reservedRanges,s.geometryInfo=this._geometryInfo.map(a=>({...a,boundingBox:a.boundingBox?a.boundingBox.toJSON():void 0,boundingSphere:a.boundingSphere?a.boundingSphere.toJSON():void 0})),s.instanceInfo=this._instanceInfo.map(a=>({...a})),s.availableInstanceIds=this._availableInstanceIds.slice(),s.availableGeometryIds=this._availableGeometryIds.slice(),s.nextIndexStart=this._nextIndexStart,s.nextVertexStart=this._nextVertexStart,s.geometryCount=this._geometryCount,s.maxInstanceCount=this._maxInstanceCount,s.maxVertexCount=this._maxVertexCount,s.maxIndexCount=this._maxIndexCount,s.geometryInitialized=this._geometryInitialized,s.matricesTexture=this._matricesTexture.toJSON(e),s.indirectTexture=this._indirectTexture.toJSON(e),this._colorsTexture!==null&&(s.colorsTexture=this._colorsTexture.toJSON(e)),this.boundingSphere!==null&&(s.boundingSphere=this.boundingSphere.toJSON()),this.boundingBox!==null&&(s.boundingBox=this.boundingBox.toJSON()));function r(a,l){return a[l.uuid]===void 0&&(a[l.uuid]=l.toJSON(e)),l.uuid}if(this.isScene)this.background&&(this.background.isColor?s.background=this.background.toJSON():this.background.isTexture&&(s.background=this.background.toJSON(e).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(s.environment=this.environment.toJSON(e).uuid);else if(this.isMesh||this.isLine||this.isPoints){s.geometry=r(e.geometries,this.geometry);let a=this.geometry.parameters;if(a!==void 0&&a.shapes!==void 0){let l=a.shapes;if(Array.isArray(l))for(let c=0,h=l.length;c<h;c++){let u=l[c];r(e.shapes,u)}else r(e.shapes,l)}}if(this.isSkinnedMesh&&(s.bindMode=this.bindMode,s.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(r(e.skeletons,this.skeleton),s.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){let a=[];for(let l=0,c=this.material.length;l<c;l++)a.push(r(e.materials,this.material[l]));s.material=a}else s.material=r(e.materials,this.material);if(this.children.length>0){s.children=[];for(let a=0;a<this.children.length;a++)s.children.push(this.children[a].toJSON(e).object)}if(this.animations.length>0){s.animations=[];for(let a=0;a<this.animations.length;a++){let l=this.animations[a];s.animations.push(r(e.animations,l))}}if(t){let a=o(e.geometries),l=o(e.materials),c=o(e.textures),h=o(e.images),u=o(e.shapes),f=o(e.skeletons),d=o(e.animations),x=o(e.nodes);a.length>0&&(n.geometries=a),l.length>0&&(n.materials=l),c.length>0&&(n.textures=c),h.length>0&&(n.images=h),u.length>0&&(n.shapes=u),f.length>0&&(n.skeletons=f),d.length>0&&(n.animations=d),x.length>0&&(n.nodes=x)}return n.object=s,n;function o(a){let l=[];for(let c in a){let h=a[c];delete h.metadata,l.push(h)}return l}}clone(e){return new this.constructor().copy(this,e)}copy(e,t=!0){if(this.name=e.name,this.up.copy(e.up),this.position.copy(e.position),this.rotation.order=e.rotation.order,this.quaternion.copy(e.quaternion),this.scale.copy(e.scale),this.matrix.copy(e.matrix),this.matrixWorld.copy(e.matrixWorld),this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrixWorldAutoUpdate=e.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=e.matrixWorldNeedsUpdate,this.layers.mask=e.layers.mask,this.visible=e.visible,this.castShadow=e.castShadow,this.receiveShadow=e.receiveShadow,this.frustumCulled=e.frustumCulled,this.renderOrder=e.renderOrder,this.animations=e.animations.slice(),this.userData=JSON.parse(JSON.stringify(e.userData)),t===!0)for(let n=0;n<e.children.length;n++){let s=e.children[n];this.add(s.clone())}return this}};nn.DEFAULT_UP=new D(0,1,0);nn.DEFAULT_MATRIX_AUTO_UPDATE=!0;nn.DEFAULT_MATRIX_WORLD_AUTO_UPDATE=!0;var bi=new D,os=new D,Gh=new D,as=new D,Nr=new D,Ur=new D,ld=new D,Wh=new D,Xh=new D,Yh=new D,qh=new Wt,Zh=new Wt,Kh=new Wt,ls=class i{constructor(e=new D,t=new D,n=new D){this.a=e,this.b=t,this.c=n}static getNormal(e,t,n,s){s.subVectors(n,t),bi.subVectors(e,t),s.cross(bi);let r=s.lengthSq();return r>0?s.multiplyScalar(1/Math.sqrt(r)):s.set(0,0,0)}static getBarycoord(e,t,n,s,r){bi.subVectors(s,t),os.subVectors(n,t),Gh.subVectors(e,t);let o=bi.dot(bi),a=bi.dot(os),l=bi.dot(Gh),c=os.dot(os),h=os.dot(Gh),u=o*c-a*a;if(u===0)return r.set(0,0,0),null;let f=1/u,d=(c*l-a*h)*f,x=(o*h-a*l)*f;return r.set(1-d-x,x,d)}static containsPoint(e,t,n,s){return this.getBarycoord(e,t,n,s,as)===null?!1:as.x>=0&&as.y>=0&&as.x+as.y<=1}static getInterpolation(e,t,n,s,r,o,a,l){return this.getBarycoord(e,t,n,s,as)===null?(l.x=0,l.y=0,"z"in l&&(l.z=0),"w"in l&&(l.w=0),null):(l.setScalar(0),l.addScaledVector(r,as.x),l.addScaledVector(o,as.y),l.addScaledVector(a,as.z),l)}static getInterpolatedAttribute(e,t,n,s,r,o){return qh.setScalar(0),Zh.setScalar(0),Kh.setScalar(0),qh.fromBufferAttribute(e,t),Zh.fromBufferAttribute(e,n),Kh.fromBufferAttribute(e,s),o.setScalar(0),o.addScaledVector(qh,r.x),o.addScaledVector(Zh,r.y),o.addScaledVector(Kh,r.z),o}static isFrontFacing(e,t,n,s){return bi.subVectors(n,t),os.subVectors(e,t),bi.cross(os).dot(s)<0}set(e,t,n){return this.a.copy(e),this.b.copy(t),this.c.copy(n),this}setFromPointsAndIndices(e,t,n,s){return this.a.copy(e[t]),this.b.copy(e[n]),this.c.copy(e[s]),this}setFromAttributeAndIndices(e,t,n,s){return this.a.fromBufferAttribute(e,t),this.b.fromBufferAttribute(e,n),this.c.fromBufferAttribute(e,s),this}clone(){return new this.constructor().copy(this)}copy(e){return this.a.copy(e.a),this.b.copy(e.b),this.c.copy(e.c),this}getArea(){return bi.subVectors(this.c,this.b),os.subVectors(this.a,this.b),bi.cross(os).length()*.5}getMidpoint(e){return e.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(e){return i.getNormal(this.a,this.b,this.c,e)}getPlane(e){return e.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(e,t){return i.getBarycoord(e,this.a,this.b,this.c,t)}getInterpolation(e,t,n,s,r){return i.getInterpolation(e,this.a,this.b,this.c,t,n,s,r)}containsPoint(e){return i.containsPoint(e,this.a,this.b,this.c)}isFrontFacing(e){return i.isFrontFacing(this.a,this.b,this.c,e)}intersectsBox(e){return e.intersectsTriangle(this)}closestPointToPoint(e,t){let n=this.a,s=this.b,r=this.c,o,a;Nr.subVectors(s,n),Ur.subVectors(r,n),Wh.subVectors(e,n);let l=Nr.dot(Wh),c=Ur.dot(Wh);if(l<=0&&c<=0)return t.copy(n);Xh.subVectors(e,s);let h=Nr.dot(Xh),u=Ur.dot(Xh);if(h>=0&&u<=h)return t.copy(s);let f=l*u-h*c;if(f<=0&&l>=0&&h<=0)return o=l/(l-h),t.copy(n).addScaledVector(Nr,o);Yh.subVectors(e,r);let d=Nr.dot(Yh),x=Ur.dot(Yh);if(x>=0&&d<=x)return t.copy(r);let g=d*c-l*x;if(g<=0&&c>=0&&x<=0)return a=c/(c-x),t.copy(n).addScaledVector(Ur,a);let p=h*x-d*u;if(p<=0&&u-h>=0&&d-x>=0)return ld.subVectors(r,s),a=(u-h)/(u-h+(d-x)),t.copy(s).addScaledVector(ld,a);let m=1/(p+g+f);return o=g*m,a=f*m,t.copy(n).addScaledVector(Nr,o).addScaledVector(Ur,a)}equals(e){return e.a.equals(this.a)&&e.b.equals(this.b)&&e.c.equals(this.c)}},lp={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},Rs={h:0,s:0,l:0},Ba={h:0,s:0,l:0};function Jh(i,e,t){return t<0&&(t+=1),t>1&&(t-=1),t<1/6?i+(e-i)*6*t:t<1/2?e:t<2/3?i+(e-i)*6*(2/3-t):i}var We=class{constructor(e,t,n){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(e,t,n)}set(e,t,n){if(t===void 0&&n===void 0){let s=e;s&&s.isColor?this.copy(s):typeof s=="number"?this.setHex(s):typeof s=="string"&&this.setStyle(s)}else this.setRGB(e,t,n);return this}setScalar(e){return this.r=e,this.g=e,this.b=e,this}setHex(e,t=hn){return e=Math.floor(e),this.r=(e>>16&255)/255,this.g=(e>>8&255)/255,this.b=(e&255)/255,It.colorSpaceToWorking(this,t),this}setRGB(e,t,n,s=It.workingColorSpace){return this.r=e,this.g=t,this.b=n,It.colorSpaceToWorking(this,s),this}setHSL(e,t,n,s=It.workingColorSpace){if(e=Ru(e,1),t=xt(t,0,1),n=xt(n,0,1),t===0)this.r=this.g=this.b=n;else{let r=n<=.5?n*(1+t):n+t-n*t,o=2*n-r;this.r=Jh(o,r,e+1/3),this.g=Jh(o,r,e),this.b=Jh(o,r,e-1/3)}return It.colorSpaceToWorking(this,s),this}setStyle(e,t=hn){function n(r){r!==void 0&&parseFloat(r)<1&&console.warn("THREE.Color: Alpha component of "+e+" will be ignored.")}let s;if(s=/^(\w+)\(([^\)]*)\)/.exec(e)){let r,o=s[1],a=s[2];switch(o){case"rgb":case"rgba":if(r=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(a))return n(r[4]),this.setRGB(Math.min(255,parseInt(r[1],10))/255,Math.min(255,parseInt(r[2],10))/255,Math.min(255,parseInt(r[3],10))/255,t);if(r=/^\s*(\d+)\%\s*,\s*(\d+)\%\s*,\s*(\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(a))return n(r[4]),this.setRGB(Math.min(100,parseInt(r[1],10))/100,Math.min(100,parseInt(r[2],10))/100,Math.min(100,parseInt(r[3],10))/100,t);break;case"hsl":case"hsla":if(r=/^\s*(\d*\.?\d+)\s*,\s*(\d*\.?\d+)\%\s*,\s*(\d*\.?\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(a))return n(r[4]),this.setHSL(parseFloat(r[1])/360,parseFloat(r[2])/100,parseFloat(r[3])/100,t);break;default:console.warn("THREE.Color: Unknown color model "+e)}}else if(s=/^\#([A-Fa-f\d]+)$/.exec(e)){let r=s[1],o=r.length;if(o===3)return this.setRGB(parseInt(r.charAt(0),16)/15,parseInt(r.charAt(1),16)/15,parseInt(r.charAt(2),16)/15,t);if(o===6)return this.setHex(parseInt(r,16),t);console.warn("THREE.Color: Invalid hex color "+e)}else if(e&&e.length>0)return this.setColorName(e,t);return this}setColorName(e,t=hn){let n=lp[e.toLowerCase()];return n!==void 0?this.setHex(n,t):console.warn("THREE.Color: Unknown color "+e),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(e){return this.r=e.r,this.g=e.g,this.b=e.b,this}copySRGBToLinear(e){return this.r=hs(e.r),this.g=hs(e.g),this.b=hs(e.b),this}copyLinearToSRGB(e){return this.r=Wr(e.r),this.g=Wr(e.g),this.b=Wr(e.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(e=hn){return It.workingToColorSpace(Fn.copy(this),e),Math.round(xt(Fn.r*255,0,255))*65536+Math.round(xt(Fn.g*255,0,255))*256+Math.round(xt(Fn.b*255,0,255))}getHexString(e=hn){return("000000"+this.getHex(e).toString(16)).slice(-6)}getHSL(e,t=It.workingColorSpace){It.workingToColorSpace(Fn.copy(this),t);let n=Fn.r,s=Fn.g,r=Fn.b,o=Math.max(n,s,r),a=Math.min(n,s,r),l,c,h=(a+o)/2;if(a===o)l=0,c=0;else{let u=o-a;switch(c=h<=.5?u/(o+a):u/(2-o-a),o){case n:l=(s-r)/u+(s<r?6:0);break;case s:l=(r-n)/u+2;break;case r:l=(n-s)/u+4;break}l/=6}return e.h=l,e.s=c,e.l=h,e}getRGB(e,t=It.workingColorSpace){return It.workingToColorSpace(Fn.copy(this),t),e.r=Fn.r,e.g=Fn.g,e.b=Fn.b,e}getStyle(e=hn){It.workingToColorSpace(Fn.copy(this),e);let t=Fn.r,n=Fn.g,s=Fn.b;return e!==hn?`color(${e} ${t.toFixed(3)} ${n.toFixed(3)} ${s.toFixed(3)})`:`rgb(${Math.round(t*255)},${Math.round(n*255)},${Math.round(s*255)})`}offsetHSL(e,t,n){return this.getHSL(Rs),this.setHSL(Rs.h+e,Rs.s+t,Rs.l+n)}add(e){return this.r+=e.r,this.g+=e.g,this.b+=e.b,this}addColors(e,t){return this.r=e.r+t.r,this.g=e.g+t.g,this.b=e.b+t.b,this}addScalar(e){return this.r+=e,this.g+=e,this.b+=e,this}sub(e){return this.r=Math.max(0,this.r-e.r),this.g=Math.max(0,this.g-e.g),this.b=Math.max(0,this.b-e.b),this}multiply(e){return this.r*=e.r,this.g*=e.g,this.b*=e.b,this}multiplyScalar(e){return this.r*=e,this.g*=e,this.b*=e,this}lerp(e,t){return this.r+=(e.r-this.r)*t,this.g+=(e.g-this.g)*t,this.b+=(e.b-this.b)*t,this}lerpColors(e,t,n){return this.r=e.r+(t.r-e.r)*n,this.g=e.g+(t.g-e.g)*n,this.b=e.b+(t.b-e.b)*n,this}lerpHSL(e,t){this.getHSL(Rs),e.getHSL(Ba);let n=Uo(Rs.h,Ba.h,t),s=Uo(Rs.s,Ba.s,t),r=Uo(Rs.l,Ba.l,t);return this.setHSL(n,s,r),this}setFromVector3(e){return this.r=e.x,this.g=e.y,this.b=e.z,this}applyMatrix3(e){let t=this.r,n=this.g,s=this.b,r=e.elements;return this.r=r[0]*t+r[3]*n+r[6]*s,this.g=r[1]*t+r[4]*n+r[7]*s,this.b=r[2]*t+r[5]*n+r[8]*s,this}equals(e){return e.r===this.r&&e.g===this.g&&e.b===this.b}fromArray(e,t=0){return this.r=e[t],this.g=e[t+1],this.b=e[t+2],this}toArray(e=[],t=0){return e[t]=this.r,e[t+1]=this.g,e[t+2]=this.b,e}fromBufferAttribute(e,t){return this.r=e.getX(t),this.g=e.getY(t),this.b=e.getZ(t),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}},Fn=new We;We.NAMES=lp;var eg=0,di=class extends Oi{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:eg++}),this.uuid=cs(),this.name="",this.type="Material",this.blending=tr,this.side=us,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=ol,this.blendDst=al,this.blendEquation=Ls,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new We(0,0,0),this.blendAlpha=0,this.depthFunc=nr,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=hu,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=er,this.stencilZFail=er,this.stencilZPass=er,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.allowOverride=!0,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(e){this._alphaTest>0!=e>0&&this.version++,this._alphaTest=e}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(e){if(e!==void 0)for(let t in e){let n=e[t];if(n===void 0){console.warn(`THREE.Material: parameter '${t}' has value of undefined.`);continue}let s=this[t];if(s===void 0){console.warn(`THREE.Material: '${t}' is not a property of THREE.${this.type}.`);continue}s&&s.isColor?s.set(n):s&&s.isVector3&&n&&n.isVector3?s.copy(n):this[t]=n}}toJSON(e){let t=e===void 0||typeof e=="string";t&&(e={textures:{},images:{}});let n={metadata:{version:4.7,type:"Material",generator:"Material.toJSON"}};n.uuid=this.uuid,n.type=this.type,this.name!==""&&(n.name=this.name),this.color&&this.color.isColor&&(n.color=this.color.getHex()),this.roughness!==void 0&&(n.roughness=this.roughness),this.metalness!==void 0&&(n.metalness=this.metalness),this.sheen!==void 0&&(n.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(n.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(n.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(n.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&this.emissiveIntensity!==1&&(n.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(n.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(n.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(n.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(n.shininess=this.shininess),this.clearcoat!==void 0&&(n.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(n.clearcoatRoughness=this.clearcoatRoughness),this.clearcoatMap&&this.clearcoatMap.isTexture&&(n.clearcoatMap=this.clearcoatMap.toJSON(e).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(n.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(e).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(n.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(e).uuid,n.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.sheenColorMap&&this.sheenColorMap.isTexture&&(n.sheenColorMap=this.sheenColorMap.toJSON(e).uuid),this.sheenRoughnessMap&&this.sheenRoughnessMap.isTexture&&(n.sheenRoughnessMap=this.sheenRoughnessMap.toJSON(e).uuid),this.dispersion!==void 0&&(n.dispersion=this.dispersion),this.iridescence!==void 0&&(n.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(n.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessRange!==void 0&&(n.iridescenceThicknessRange=this.iridescenceThicknessRange),this.iridescenceMap&&this.iridescenceMap.isTexture&&(n.iridescenceMap=this.iridescenceMap.toJSON(e).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(n.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(e).uuid),this.anisotropy!==void 0&&(n.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(n.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(n.anisotropyMap=this.anisotropyMap.toJSON(e).uuid),this.map&&this.map.isTexture&&(n.map=this.map.toJSON(e).uuid),this.matcap&&this.matcap.isTexture&&(n.matcap=this.matcap.toJSON(e).uuid),this.alphaMap&&this.alphaMap.isTexture&&(n.alphaMap=this.alphaMap.toJSON(e).uuid),this.lightMap&&this.lightMap.isTexture&&(n.lightMap=this.lightMap.toJSON(e).uuid,n.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(n.aoMap=this.aoMap.toJSON(e).uuid,n.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(n.bumpMap=this.bumpMap.toJSON(e).uuid,n.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(n.normalMap=this.normalMap.toJSON(e).uuid,n.normalMapType=this.normalMapType,n.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(n.displacementMap=this.displacementMap.toJSON(e).uuid,n.displacementScale=this.displacementScale,n.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(n.roughnessMap=this.roughnessMap.toJSON(e).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(n.metalnessMap=this.metalnessMap.toJSON(e).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(n.emissiveMap=this.emissiveMap.toJSON(e).uuid),this.specularMap&&this.specularMap.isTexture&&(n.specularMap=this.specularMap.toJSON(e).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(n.specularIntensityMap=this.specularIntensityMap.toJSON(e).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(n.specularColorMap=this.specularColorMap.toJSON(e).uuid),this.envMap&&this.envMap.isTexture&&(n.envMap=this.envMap.toJSON(e).uuid,this.combine!==void 0&&(n.combine=this.combine)),this.envMapRotation!==void 0&&(n.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(n.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(n.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(n.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(n.gradientMap=this.gradientMap.toJSON(e).uuid),this.transmission!==void 0&&(n.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(n.transmissionMap=this.transmissionMap.toJSON(e).uuid),this.thickness!==void 0&&(n.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(n.thicknessMap=this.thicknessMap.toJSON(e).uuid),this.attenuationDistance!==void 0&&this.attenuationDistance!==1/0&&(n.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(n.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(n.size=this.size),this.shadowSide!==null&&(n.shadowSide=this.shadowSide),this.sizeAttenuation!==void 0&&(n.sizeAttenuation=this.sizeAttenuation),this.blending!==tr&&(n.blending=this.blending),this.side!==us&&(n.side=this.side),this.vertexColors===!0&&(n.vertexColors=!0),this.opacity<1&&(n.opacity=this.opacity),this.transparent===!0&&(n.transparent=!0),this.blendSrc!==ol&&(n.blendSrc=this.blendSrc),this.blendDst!==al&&(n.blendDst=this.blendDst),this.blendEquation!==Ls&&(n.blendEquation=this.blendEquation),this.blendSrcAlpha!==null&&(n.blendSrcAlpha=this.blendSrcAlpha),this.blendDstAlpha!==null&&(n.blendDstAlpha=this.blendDstAlpha),this.blendEquationAlpha!==null&&(n.blendEquationAlpha=this.blendEquationAlpha),this.blendColor&&this.blendColor.isColor&&(n.blendColor=this.blendColor.getHex()),this.blendAlpha!==0&&(n.blendAlpha=this.blendAlpha),this.depthFunc!==nr&&(n.depthFunc=this.depthFunc),this.depthTest===!1&&(n.depthTest=this.depthTest),this.depthWrite===!1&&(n.depthWrite=this.depthWrite),this.colorWrite===!1&&(n.colorWrite=this.colorWrite),this.stencilWriteMask!==255&&(n.stencilWriteMask=this.stencilWriteMask),this.stencilFunc!==hu&&(n.stencilFunc=this.stencilFunc),this.stencilRef!==0&&(n.stencilRef=this.stencilRef),this.stencilFuncMask!==255&&(n.stencilFuncMask=this.stencilFuncMask),this.stencilFail!==er&&(n.stencilFail=this.stencilFail),this.stencilZFail!==er&&(n.stencilZFail=this.stencilZFail),this.stencilZPass!==er&&(n.stencilZPass=this.stencilZPass),this.stencilWrite===!0&&(n.stencilWrite=this.stencilWrite),this.rotation!==void 0&&this.rotation!==0&&(n.rotation=this.rotation),this.polygonOffset===!0&&(n.polygonOffset=!0),this.polygonOffsetFactor!==0&&(n.polygonOffsetFactor=this.polygonOffsetFactor),this.polygonOffsetUnits!==0&&(n.polygonOffsetUnits=this.polygonOffsetUnits),this.linewidth!==void 0&&this.linewidth!==1&&(n.linewidth=this.linewidth),this.dashSize!==void 0&&(n.dashSize=this.dashSize),this.gapSize!==void 0&&(n.gapSize=this.gapSize),this.scale!==void 0&&(n.scale=this.scale),this.dithering===!0&&(n.dithering=!0),this.alphaTest>0&&(n.alphaTest=this.alphaTest),this.alphaHash===!0&&(n.alphaHash=!0),this.alphaToCoverage===!0&&(n.alphaToCoverage=!0),this.premultipliedAlpha===!0&&(n.premultipliedAlpha=!0),this.forceSinglePass===!0&&(n.forceSinglePass=!0),this.wireframe===!0&&(n.wireframe=!0),this.wireframeLinewidth>1&&(n.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!=="round"&&(n.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!=="round"&&(n.wireframeLinejoin=this.wireframeLinejoin),this.flatShading===!0&&(n.flatShading=!0),this.visible===!1&&(n.visible=!1),this.toneMapped===!1&&(n.toneMapped=!1),this.fog===!1&&(n.fog=!1),Object.keys(this.userData).length>0&&(n.userData=this.userData);function s(r){let o=[];for(let a in r){let l=r[a];delete l.metadata,o.push(l)}return o}if(t){let r=s(e.textures),o=s(e.images);r.length>0&&(n.textures=r),o.length>0&&(n.images=o)}return n}clone(){return new this.constructor().copy(this)}copy(e){this.name=e.name,this.blending=e.blending,this.side=e.side,this.vertexColors=e.vertexColors,this.opacity=e.opacity,this.transparent=e.transparent,this.blendSrc=e.blendSrc,this.blendDst=e.blendDst,this.blendEquation=e.blendEquation,this.blendSrcAlpha=e.blendSrcAlpha,this.blendDstAlpha=e.blendDstAlpha,this.blendEquationAlpha=e.blendEquationAlpha,this.blendColor.copy(e.blendColor),this.blendAlpha=e.blendAlpha,this.depthFunc=e.depthFunc,this.depthTest=e.depthTest,this.depthWrite=e.depthWrite,this.stencilWriteMask=e.stencilWriteMask,this.stencilFunc=e.stencilFunc,this.stencilRef=e.stencilRef,this.stencilFuncMask=e.stencilFuncMask,this.stencilFail=e.stencilFail,this.stencilZFail=e.stencilZFail,this.stencilZPass=e.stencilZPass,this.stencilWrite=e.stencilWrite;let t=e.clippingPlanes,n=null;if(t!==null){let s=t.length;n=new Array(s);for(let r=0;r!==s;++r)n[r]=t[r].clone()}return this.clippingPlanes=n,this.clipIntersection=e.clipIntersection,this.clipShadows=e.clipShadows,this.shadowSide=e.shadowSide,this.colorWrite=e.colorWrite,this.precision=e.precision,this.polygonOffset=e.polygonOffset,this.polygonOffsetFactor=e.polygonOffsetFactor,this.polygonOffsetUnits=e.polygonOffsetUnits,this.dithering=e.dithering,this.alphaTest=e.alphaTest,this.alphaHash=e.alphaHash,this.alphaToCoverage=e.alphaToCoverage,this.premultipliedAlpha=e.premultipliedAlpha,this.forceSinglePass=e.forceSinglePass,this.visible=e.visible,this.toneMapped=e.toneMapped,this.userData=JSON.parse(JSON.stringify(e.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(e){e===!0&&this.version++}},Lt=class extends di{constructor(e){super(),this.isMeshBasicMaterial=!0,this.type="MeshBasicMaterial",this.color=new We(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new fi,this.combine=Yl,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.specularMap=e.specularMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.combine=e.combine,this.reflectivity=e.reflectivity,this.refractionRatio=e.refractionRatio,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.fog=e.fog,this}};var on=new D,ka=new qe,tg=0,xn=class{constructor(e,t,n=!1){if(Array.isArray(e))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,Object.defineProperty(this,"id",{value:tg++}),this.name="",this.array=e,this.itemSize=t,this.count=e!==void 0?e.length/t:0,this.normalized=n,this.usage=ul,this.updateRanges=[],this.gpuType=Ci,this.version=0}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.name=e.name,this.array=new e.array.constructor(e.array),this.itemSize=e.itemSize,this.count=e.count,this.normalized=e.normalized,this.usage=e.usage,this.gpuType=e.gpuType,this}copyAt(e,t,n){e*=this.itemSize,n*=t.itemSize;for(let s=0,r=this.itemSize;s<r;s++)this.array[e+s]=t.array[n+s];return this}copyArray(e){return this.array.set(e),this}applyMatrix3(e){if(this.itemSize===2)for(let t=0,n=this.count;t<n;t++)ka.fromBufferAttribute(this,t),ka.applyMatrix3(e),this.setXY(t,ka.x,ka.y);else if(this.itemSize===3)for(let t=0,n=this.count;t<n;t++)on.fromBufferAttribute(this,t),on.applyMatrix3(e),this.setXYZ(t,on.x,on.y,on.z);return this}applyMatrix4(e){for(let t=0,n=this.count;t<n;t++)on.fromBufferAttribute(this,t),on.applyMatrix4(e),this.setXYZ(t,on.x,on.y,on.z);return this}applyNormalMatrix(e){for(let t=0,n=this.count;t<n;t++)on.fromBufferAttribute(this,t),on.applyNormalMatrix(e),this.setXYZ(t,on.x,on.y,on.z);return this}transformDirection(e){for(let t=0,n=this.count;t<n;t++)on.fromBufferAttribute(this,t),on.transformDirection(e),this.setXYZ(t,on.x,on.y,on.z);return this}set(e,t=0){return this.array.set(e,t),this}getComponent(e,t){let n=this.array[e*this.itemSize+t];return this.normalized&&(n=Si(n,this.array)),n}setComponent(e,t,n){return this.normalized&&(n=Gt(n,this.array)),this.array[e*this.itemSize+t]=n,this}getX(e){let t=this.array[e*this.itemSize];return this.normalized&&(t=Si(t,this.array)),t}setX(e,t){return this.normalized&&(t=Gt(t,this.array)),this.array[e*this.itemSize]=t,this}getY(e){let t=this.array[e*this.itemSize+1];return this.normalized&&(t=Si(t,this.array)),t}setY(e,t){return this.normalized&&(t=Gt(t,this.array)),this.array[e*this.itemSize+1]=t,this}getZ(e){let t=this.array[e*this.itemSize+2];return this.normalized&&(t=Si(t,this.array)),t}setZ(e,t){return this.normalized&&(t=Gt(t,this.array)),this.array[e*this.itemSize+2]=t,this}getW(e){let t=this.array[e*this.itemSize+3];return this.normalized&&(t=Si(t,this.array)),t}setW(e,t){return this.normalized&&(t=Gt(t,this.array)),this.array[e*this.itemSize+3]=t,this}setXY(e,t,n){return e*=this.itemSize,this.normalized&&(t=Gt(t,this.array),n=Gt(n,this.array)),this.array[e+0]=t,this.array[e+1]=n,this}setXYZ(e,t,n,s){return e*=this.itemSize,this.normalized&&(t=Gt(t,this.array),n=Gt(n,this.array),s=Gt(s,this.array)),this.array[e+0]=t,this.array[e+1]=n,this.array[e+2]=s,this}setXYZW(e,t,n,s,r){return e*=this.itemSize,this.normalized&&(t=Gt(t,this.array),n=Gt(n,this.array),s=Gt(s,this.array),r=Gt(r,this.array)),this.array[e+0]=t,this.array[e+1]=n,this.array[e+2]=s,this.array[e+3]=r,this}onUpload(e){return this.onUploadCallback=e,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){let e={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return this.name!==""&&(e.name=this.name),this.usage!==ul&&(e.usage=this.usage),e}};var Vo=class extends xn{constructor(e,t,n){super(new Uint16Array(e),t,n)}};var Go=class extends xn{constructor(e,t,n){super(new Uint32Array(e),t,n)}};var Dt=class extends xn{constructor(e,t,n){super(new Float32Array(e),t,n)}},ng=0,hi=new Et,jh=new nn,Fr=new D,$n=new zi,To=new zi,gn=new D,Kt=class i extends Oi{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:ng++}),this.uuid=cs(),this.name="",this.type="BufferGeometry",this.index=null,this.indirect=null,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={}}getIndex(){return this.index}setIndex(e){return Array.isArray(e)?this.index=new(Pu(e)?Go:Vo)(e,1):this.index=e,this}setIndirect(e){return this.indirect=e,this}getIndirect(){return this.indirect}getAttribute(e){return this.attributes[e]}setAttribute(e,t){return this.attributes[e]=t,this}deleteAttribute(e){return delete this.attributes[e],this}hasAttribute(e){return this.attributes[e]!==void 0}addGroup(e,t,n=0){this.groups.push({start:e,count:t,materialIndex:n})}clearGroups(){this.groups=[]}setDrawRange(e,t){this.drawRange.start=e,this.drawRange.count=t}applyMatrix4(e){let t=this.attributes.position;t!==void 0&&(t.applyMatrix4(e),t.needsUpdate=!0);let n=this.attributes.normal;if(n!==void 0){let r=new gt().getNormalMatrix(e);n.applyNormalMatrix(r),n.needsUpdate=!0}let s=this.attributes.tangent;return s!==void 0&&(s.transformDirection(e),s.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this}applyQuaternion(e){return hi.makeRotationFromQuaternion(e),this.applyMatrix4(hi),this}rotateX(e){return hi.makeRotationX(e),this.applyMatrix4(hi),this}rotateY(e){return hi.makeRotationY(e),this.applyMatrix4(hi),this}rotateZ(e){return hi.makeRotationZ(e),this.applyMatrix4(hi),this}translate(e,t,n){return hi.makeTranslation(e,t,n),this.applyMatrix4(hi),this}scale(e,t,n){return hi.makeScale(e,t,n),this.applyMatrix4(hi),this}lookAt(e){return jh.lookAt(e),jh.updateMatrix(),this.applyMatrix4(jh.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(Fr).negate(),this.translate(Fr.x,Fr.y,Fr.z),this}setFromPoints(e){let t=this.getAttribute("position");if(t===void 0){let n=[];for(let s=0,r=e.length;s<r;s++){let o=e[s];n.push(o.x,o.y,o.z||0)}this.setAttribute("position",new Dt(n,3))}else{let n=Math.min(e.length,t.count);for(let s=0;s<n;s++){let r=e[s];t.setXYZ(s,r.x,r.y,r.z||0)}e.length>t.count&&console.warn("THREE.BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry."),t.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new zi);let e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){console.error("THREE.BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.",this),this.boundingBox.set(new D(-1/0,-1/0,-1/0),new D(1/0,1/0,1/0));return}if(e!==void 0){if(this.boundingBox.setFromBufferAttribute(e),t)for(let n=0,s=t.length;n<s;n++){let r=t[n];$n.setFromBufferAttribute(r),this.morphTargetsRelative?(gn.addVectors(this.boundingBox.min,$n.min),this.boundingBox.expandByPoint(gn),gn.addVectors(this.boundingBox.max,$n.max),this.boundingBox.expandByPoint(gn)):(this.boundingBox.expandByPoint($n.min),this.boundingBox.expandByPoint($n.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&console.error('THREE.BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new Bi);let e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){console.error("THREE.BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.",this),this.boundingSphere.set(new D,1/0);return}if(e){let n=this.boundingSphere.center;if($n.setFromBufferAttribute(e),t)for(let r=0,o=t.length;r<o;r++){let a=t[r];To.setFromBufferAttribute(a),this.morphTargetsRelative?(gn.addVectors($n.min,To.min),$n.expandByPoint(gn),gn.addVectors($n.max,To.max),$n.expandByPoint(gn)):($n.expandByPoint(To.min),$n.expandByPoint(To.max))}$n.getCenter(n);let s=0;for(let r=0,o=e.count;r<o;r++)gn.fromBufferAttribute(e,r),s=Math.max(s,n.distanceToSquared(gn));if(t)for(let r=0,o=t.length;r<o;r++){let a=t[r],l=this.morphTargetsRelative;for(let c=0,h=a.count;c<h;c++)gn.fromBufferAttribute(a,c),l&&(Fr.fromBufferAttribute(e,c),gn.add(Fr)),s=Math.max(s,n.distanceToSquared(gn))}this.boundingSphere.radius=Math.sqrt(s),isNaN(this.boundingSphere.radius)&&console.error('THREE.BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){let e=this.index,t=this.attributes;if(e===null||t.position===void 0||t.normal===void 0||t.uv===void 0){console.error("THREE.BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}let n=t.position,s=t.normal,r=t.uv;this.hasAttribute("tangent")===!1&&this.setAttribute("tangent",new xn(new Float32Array(4*n.count),4));let o=this.getAttribute("tangent"),a=[],l=[];for(let I=0;I<n.count;I++)a[I]=new D,l[I]=new D;let c=new D,h=new D,u=new D,f=new qe,d=new qe,x=new qe,g=new D,p=new D;function m(I,S,w){c.fromBufferAttribute(n,I),h.fromBufferAttribute(n,S),u.fromBufferAttribute(n,w),f.fromBufferAttribute(r,I),d.fromBufferAttribute(r,S),x.fromBufferAttribute(r,w),h.sub(c),u.sub(c),d.sub(f),x.sub(f);let R=1/(d.x*x.y-x.x*d.y);isFinite(R)&&(g.copy(h).multiplyScalar(x.y).addScaledVector(u,-d.y).multiplyScalar(R),p.copy(u).multiplyScalar(d.x).addScaledVector(h,-x.x).multiplyScalar(R),a[I].add(g),a[S].add(g),a[w].add(g),l[I].add(p),l[S].add(p),l[w].add(p))}let T=this.groups;T.length===0&&(T=[{start:0,count:e.count}]);for(let I=0,S=T.length;I<S;++I){let w=T[I],R=w.start,N=w.count;for(let O=R,H=R+N;O<H;O+=3)m(e.getX(O+0),e.getX(O+1),e.getX(O+2))}let M=new D,y=new D,_=new D,b=new D;function A(I){_.fromBufferAttribute(s,I),b.copy(_);let S=a[I];M.copy(S),M.sub(_.multiplyScalar(_.dot(S))).normalize(),y.crossVectors(b,S);let R=y.dot(l[I])<0?-1:1;o.setXYZW(I,M.x,M.y,M.z,R)}for(let I=0,S=T.length;I<S;++I){let w=T[I],R=w.start,N=w.count;for(let O=R,H=R+N;O<H;O+=3)A(e.getX(O+0)),A(e.getX(O+1)),A(e.getX(O+2))}}computeVertexNormals(){let e=this.index,t=this.getAttribute("position");if(t!==void 0){let n=this.getAttribute("normal");if(n===void 0)n=new xn(new Float32Array(t.count*3),3),this.setAttribute("normal",n);else for(let f=0,d=n.count;f<d;f++)n.setXYZ(f,0,0,0);let s=new D,r=new D,o=new D,a=new D,l=new D,c=new D,h=new D,u=new D;if(e)for(let f=0,d=e.count;f<d;f+=3){let x=e.getX(f+0),g=e.getX(f+1),p=e.getX(f+2);s.fromBufferAttribute(t,x),r.fromBufferAttribute(t,g),o.fromBufferAttribute(t,p),h.subVectors(o,r),u.subVectors(s,r),h.cross(u),a.fromBufferAttribute(n,x),l.fromBufferAttribute(n,g),c.fromBufferAttribute(n,p),a.add(h),l.add(h),c.add(h),n.setXYZ(x,a.x,a.y,a.z),n.setXYZ(g,l.x,l.y,l.z),n.setXYZ(p,c.x,c.y,c.z)}else for(let f=0,d=t.count;f<d;f+=3)s.fromBufferAttribute(t,f+0),r.fromBufferAttribute(t,f+1),o.fromBufferAttribute(t,f+2),h.subVectors(o,r),u.subVectors(s,r),h.cross(u),n.setXYZ(f+0,h.x,h.y,h.z),n.setXYZ(f+1,h.x,h.y,h.z),n.setXYZ(f+2,h.x,h.y,h.z);this.normalizeNormals(),n.needsUpdate=!0}}normalizeNormals(){let e=this.attributes.normal;for(let t=0,n=e.count;t<n;t++)gn.fromBufferAttribute(e,t),gn.normalize(),e.setXYZ(t,gn.x,gn.y,gn.z)}toNonIndexed(){function e(a,l){let c=a.array,h=a.itemSize,u=a.normalized,f=new c.constructor(l.length*h),d=0,x=0;for(let g=0,p=l.length;g<p;g++){a.isInterleavedBufferAttribute?d=l[g]*a.data.stride+a.offset:d=l[g]*h;for(let m=0;m<h;m++)f[x++]=c[d++]}return new xn(f,h,u)}if(this.index===null)return console.warn("THREE.BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;let t=new i,n=this.index.array,s=this.attributes;for(let a in s){let l=s[a],c=e(l,n);t.setAttribute(a,c)}let r=this.morphAttributes;for(let a in r){let l=[],c=r[a];for(let h=0,u=c.length;h<u;h++){let f=c[h],d=e(f,n);l.push(d)}t.morphAttributes[a]=l}t.morphTargetsRelative=this.morphTargetsRelative;let o=this.groups;for(let a=0,l=o.length;a<l;a++){let c=o[a];t.addGroup(c.start,c.count,c.materialIndex)}return t}toJSON(){let e={metadata:{version:4.7,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(e.uuid=this.uuid,e.type=this.type,this.name!==""&&(e.name=this.name),Object.keys(this.userData).length>0&&(e.userData=this.userData),this.parameters!==void 0){let l=this.parameters;for(let c in l)l[c]!==void 0&&(e[c]=l[c]);return e}e.data={attributes:{}};let t=this.index;t!==null&&(e.data.index={type:t.array.constructor.name,array:Array.prototype.slice.call(t.array)});let n=this.attributes;for(let l in n){let c=n[l];e.data.attributes[l]=c.toJSON(e.data)}let s={},r=!1;for(let l in this.morphAttributes){let c=this.morphAttributes[l],h=[];for(let u=0,f=c.length;u<f;u++){let d=c[u];h.push(d.toJSON(e.data))}h.length>0&&(s[l]=h,r=!0)}r&&(e.data.morphAttributes=s,e.data.morphTargetsRelative=this.morphTargetsRelative);let o=this.groups;o.length>0&&(e.data.groups=JSON.parse(JSON.stringify(o)));let a=this.boundingSphere;return a!==null&&(e.data.boundingSphere=a.toJSON()),e}clone(){return new this.constructor().copy(this)}copy(e){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;let t={};this.name=e.name;let n=e.index;n!==null&&this.setIndex(n.clone());let s=e.attributes;for(let c in s){let h=s[c];this.setAttribute(c,h.clone(t))}let r=e.morphAttributes;for(let c in r){let h=[],u=r[c];for(let f=0,d=u.length;f<d;f++)h.push(u[f].clone(t));this.morphAttributes[c]=h}this.morphTargetsRelative=e.morphTargetsRelative;let o=e.groups;for(let c=0,h=o.length;c<h;c++){let u=o[c];this.addGroup(u.start,u.count,u.materialIndex)}let a=e.boundingBox;a!==null&&(this.boundingBox=a.clone());let l=e.boundingSphere;return l!==null&&(this.boundingSphere=l.clone()),this.drawRange.start=e.drawRange.start,this.drawRange.count=e.drawRange.count,this.userData=e.userData,this}dispose(){this.dispatchEvent({type:"dispose"})}},cd=new Et,Qs=new Ds,Ha=new Bi,hd=new D,Va=new D,Ga=new D,Wa=new D,Qh=new D,Xa=new D,ud=new D,Ya=new D,ut=class extends nn{constructor(e=new Kt,t=new Lt){super(),this.isMesh=!0,this.type="Mesh",this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.count=1,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),e.morphTargetInfluences!==void 0&&(this.morphTargetInfluences=e.morphTargetInfluences.slice()),e.morphTargetDictionary!==void 0&&(this.morphTargetDictionary=Object.assign({},e.morphTargetDictionary)),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}updateMorphTargets(){let t=this.geometry.morphAttributes,n=Object.keys(t);if(n.length>0){let s=t[n[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,o=s.length;r<o;r++){let a=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[a]=r}}}}getVertexPosition(e,t){let n=this.geometry,s=n.attributes.position,r=n.morphAttributes.position,o=n.morphTargetsRelative;t.fromBufferAttribute(s,e);let a=this.morphTargetInfluences;if(r&&a){Xa.set(0,0,0);for(let l=0,c=r.length;l<c;l++){let h=a[l],u=r[l];h!==0&&(Qh.fromBufferAttribute(u,e),o?Xa.addScaledVector(Qh,h):Xa.addScaledVector(Qh.sub(t),h))}t.add(Xa)}return t}raycast(e,t){let n=this.geometry,s=this.material,r=this.matrixWorld;s!==void 0&&(n.boundingSphere===null&&n.computeBoundingSphere(),Ha.copy(n.boundingSphere),Ha.applyMatrix4(r),Qs.copy(e.ray).recast(e.near),!(Ha.containsPoint(Qs.origin)===!1&&(Qs.intersectSphere(Ha,hd)===null||Qs.origin.distanceToSquared(hd)>(e.far-e.near)**2))&&(cd.copy(r).invert(),Qs.copy(e.ray).applyMatrix4(cd),!(n.boundingBox!==null&&Qs.intersectsBox(n.boundingBox)===!1)&&this._computeIntersections(e,t,Qs)))}_computeIntersections(e,t,n){let s,r=this.geometry,o=this.material,a=r.index,l=r.attributes.position,c=r.attributes.uv,h=r.attributes.uv1,u=r.attributes.normal,f=r.groups,d=r.drawRange;if(a!==null)if(Array.isArray(o))for(let x=0,g=f.length;x<g;x++){let p=f[x],m=o[p.materialIndex],T=Math.max(p.start,d.start),M=Math.min(a.count,Math.min(p.start+p.count,d.start+d.count));for(let y=T,_=M;y<_;y+=3){let b=a.getX(y),A=a.getX(y+1),I=a.getX(y+2);s=qa(this,m,e,n,c,h,u,b,A,I),s&&(s.faceIndex=Math.floor(y/3),s.face.materialIndex=p.materialIndex,t.push(s))}}else{let x=Math.max(0,d.start),g=Math.min(a.count,d.start+d.count);for(let p=x,m=g;p<m;p+=3){let T=a.getX(p),M=a.getX(p+1),y=a.getX(p+2);s=qa(this,o,e,n,c,h,u,T,M,y),s&&(s.faceIndex=Math.floor(p/3),t.push(s))}}else if(l!==void 0)if(Array.isArray(o))for(let x=0,g=f.length;x<g;x++){let p=f[x],m=o[p.materialIndex],T=Math.max(p.start,d.start),M=Math.min(l.count,Math.min(p.start+p.count,d.start+d.count));for(let y=T,_=M;y<_;y+=3){let b=y,A=y+1,I=y+2;s=qa(this,m,e,n,c,h,u,b,A,I),s&&(s.faceIndex=Math.floor(y/3),s.face.materialIndex=p.materialIndex,t.push(s))}}else{let x=Math.max(0,d.start),g=Math.min(l.count,d.start+d.count);for(let p=x,m=g;p<m;p+=3){let T=p,M=p+1,y=p+2;s=qa(this,o,e,n,c,h,u,T,M,y),s&&(s.faceIndex=Math.floor(p/3),t.push(s))}}}};function ig(i,e,t,n,s,r,o,a){let l;if(e.side===Sn?l=n.intersectTriangle(o,r,s,!0,a):l=n.intersectTriangle(s,r,o,e.side===us,a),l===null)return null;Ya.copy(a),Ya.applyMatrix4(i.matrixWorld);let c=t.ray.origin.distanceTo(Ya);return c<t.near||c>t.far?null:{distance:c,point:Ya.clone(),object:i}}function qa(i,e,t,n,s,r,o,a,l,c){i.getVertexPosition(a,Va),i.getVertexPosition(l,Ga),i.getVertexPosition(c,Wa);let h=ig(i,e,t,n,Va,Ga,Wa,ud);if(h){let u=new D;ls.getBarycoord(ud,Va,Ga,Wa,u),s&&(h.uv=ls.getInterpolatedAttribute(s,a,l,c,u,new qe)),r&&(h.uv1=ls.getInterpolatedAttribute(r,a,l,c,u,new qe)),o&&(h.normal=ls.getInterpolatedAttribute(o,a,l,c,u,new D),h.normal.dot(n.direction)>0&&h.normal.multiplyScalar(-1));let f={a,b:l,c,normal:new D,materialIndex:0};ls.getNormal(Va,Ga,Wa,f.normal),h.face=f,h.barycoord=u}return h}var an=class i extends Kt{constructor(e=1,t=1,n=1,s=1,r=1,o=1){super(),this.type="BoxGeometry",this.parameters={width:e,height:t,depth:n,widthSegments:s,heightSegments:r,depthSegments:o};let a=this;s=Math.floor(s),r=Math.floor(r),o=Math.floor(o);let l=[],c=[],h=[],u=[],f=0,d=0;x("z","y","x",-1,-1,n,t,e,o,r,0),x("z","y","x",1,-1,n,t,-e,o,r,1),x("x","z","y",1,1,e,n,t,s,o,2),x("x","z","y",1,-1,e,n,-t,s,o,3),x("x","y","z",1,-1,e,t,n,s,r,4),x("x","y","z",-1,-1,e,t,-n,s,r,5),this.setIndex(l),this.setAttribute("position",new Dt(c,3)),this.setAttribute("normal",new Dt(h,3)),this.setAttribute("uv",new Dt(u,2));function x(g,p,m,T,M,y,_,b,A,I,S){let w=y/A,R=_/I,N=y/2,O=_/2,H=b/2,L=A+1,V=I+1,le=0,Z=0,Ee=new D;for(let Ce=0;Ce<V;Ce++){let ze=Ce*R-O;for(let Me=0;Me<L;Me++){let ye=Me*w-N;Ee[g]=ye*T,Ee[p]=ze*M,Ee[m]=H,c.push(Ee.x,Ee.y,Ee.z),Ee[g]=0,Ee[p]=0,Ee[m]=b>0?1:-1,h.push(Ee.x,Ee.y,Ee.z),u.push(Me/A),u.push(1-Ce/I),le+=1}}for(let Ce=0;Ce<I;Ce++)for(let ze=0;ze<A;ze++){let Me=f+ze+L*Ce,ye=f+ze+L*(Ce+1),de=f+(ze+1)+L*(Ce+1),ve=f+(ze+1)+L*Ce;l.push(Me,ye,ve),l.push(ye,de,ve),Z+=6}a.addGroup(d,Z,S),d+=Z,f+=le}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new i(e.width,e.height,e.depth,e.widthSegments,e.heightSegments,e.depthSegments)}};function hr(i){let e={};for(let t in i){e[t]={};for(let n in i[t]){let s=i[t][n];s&&(s.isColor||s.isMatrix3||s.isMatrix4||s.isVector2||s.isVector3||s.isVector4||s.isTexture||s.isQuaternion)?s.isRenderTargetTexture?(console.warn("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),e[t][n]=null):e[t][n]=s.clone():Array.isArray(s)?e[t][n]=s.slice():e[t][n]=s}}return e}function On(i){let e={};for(let t=0;t<i.length;t++){let n=hr(i[t]);for(let s in n)e[s]=n[s]}return e}function sg(i){let e=[];for(let t=0;t<i.length;t++)e.push(i[t].clone());return e}function Iu(i){let e=i.getRenderTarget();return e===null?i.outputColorSpace:e.isXRRenderTarget===!0?e.texture.colorSpace:It.workingColorSpace}var ti={clone:hr,merge:On},rg=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,og=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`,Bt=class extends di{constructor(e){super(),this.isShaderMaterial=!0,this.type="ShaderMaterial",this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=rg,this.fragmentShader=og,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,e!==void 0&&this.setValues(e)}copy(e){return super.copy(e),this.fragmentShader=e.fragmentShader,this.vertexShader=e.vertexShader,this.uniforms=hr(e.uniforms),this.uniformsGroups=sg(e.uniformsGroups),this.defines=Object.assign({},e.defines),this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.fog=e.fog,this.lights=e.lights,this.clipping=e.clipping,this.extensions=Object.assign({},e.extensions),this.glslVersion=e.glslVersion,this}toJSON(e){let t=super.toJSON(e);t.glslVersion=this.glslVersion,t.uniforms={};for(let s in this.uniforms){let o=this.uniforms[s].value;o&&o.isTexture?t.uniforms[s]={type:"t",value:o.toJSON(e).uuid}:o&&o.isColor?t.uniforms[s]={type:"c",value:o.getHex()}:o&&o.isVector2?t.uniforms[s]={type:"v2",value:o.toArray()}:o&&o.isVector3?t.uniforms[s]={type:"v3",value:o.toArray()}:o&&o.isVector4?t.uniforms[s]={type:"v4",value:o.toArray()}:o&&o.isMatrix3?t.uniforms[s]={type:"m3",value:o.toArray()}:o&&o.isMatrix4?t.uniforms[s]={type:"m4",value:o.toArray()}:t.uniforms[s]={value:o}}Object.keys(this.defines).length>0&&(t.defines=this.defines),t.vertexShader=this.vertexShader,t.fragmentShader=this.fragmentShader,t.lights=this.lights,t.clipping=this.clipping;let n={};for(let s in this.extensions)this.extensions[s]===!0&&(n[s]=!0);return Object.keys(n).length>0&&(t.extensions=n),t}},Wo=class extends nn{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new Et,this.projectionMatrix=new Et,this.projectionMatrixInverse=new Et,this.coordinateSystem=wi,this._reversedDepth=!1}get reversedDepth(){return this._reversedDepth}copy(e,t){return super.copy(e,t),this.matrixWorldInverse.copy(e.matrixWorldInverse),this.projectionMatrix.copy(e.projectionMatrix),this.projectionMatrixInverse.copy(e.projectionMatrixInverse),this.coordinateSystem=e.coordinateSystem,this}getWorldDirection(e){return super.getWorldDirection(e).negate()}updateMatrixWorld(e){super.updateMatrixWorld(e),this.matrixWorldInverse.copy(this.matrixWorld).invert()}updateWorldMatrix(e,t){super.updateWorldMatrix(e,t),this.matrixWorldInverse.copy(this.matrixWorld).invert()}clone(){return new this.constructor().copy(this)}},Ps=new D,fd=new qe,dd=new qe,Mn=class extends Wo{constructor(e=50,t=1,n=.1,s=2e3){super(),this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=e,this.zoom=1,this.near=n,this.far=s,this.focus=10,this.aspect=t,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.fov=e.fov,this.zoom=e.zoom,this.near=e.near,this.far=e.far,this.focus=e.focus,this.aspect=e.aspect,this.view=e.view===null?null:Object.assign({},e.view),this.filmGauge=e.filmGauge,this.filmOffset=e.filmOffset,this}setFocalLength(e){let t=.5*this.getFilmHeight()/e;this.fov=Yr*2*Math.atan(t),this.updateProjectionMatrix()}getFocalLength(){let e=Math.tan(No*.5*this.fov);return .5*this.getFilmHeight()/e}getEffectiveFOV(){return Yr*2*Math.atan(Math.tan(No*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(e,t,n){Ps.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),t.set(Ps.x,Ps.y).multiplyScalar(-e/Ps.z),Ps.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),n.set(Ps.x,Ps.y).multiplyScalar(-e/Ps.z)}getViewSize(e,t){return this.getViewBounds(e,fd,dd),t.subVectors(dd,fd)}setViewOffset(e,t,n,s,r,o){this.aspect=e/t,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=n,this.view.offsetY=s,this.view.width=r,this.view.height=o,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let e=this.near,t=e*Math.tan(No*.5*this.fov)/this.zoom,n=2*t,s=this.aspect*n,r=-.5*s,o=this.view;if(this.view!==null&&this.view.enabled){let l=o.fullWidth,c=o.fullHeight;r+=o.offsetX*s/l,t-=o.offsetY*n/c,s*=o.width/l,n*=o.height/c}let a=this.filmOffset;a!==0&&(r+=e*a/this.getFilmWidth()),this.projectionMatrix.makePerspective(r,r+s,t,t-n,e,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){let t=super.toJSON(e);return t.object.fov=this.fov,t.object.zoom=this.zoom,t.object.near=this.near,t.object.far=this.far,t.object.focus=this.focus,t.object.aspect=this.aspect,this.view!==null&&(t.object.view=Object.assign({},this.view)),t.object.filmGauge=this.filmGauge,t.object.filmOffset=this.filmOffset,t}},Or=-90,zr=1,ml=class extends nn{constructor(e,t,n){super(),this.type="CubeCamera",this.renderTarget=n,this.coordinateSystem=null,this.activeMipmapLevel=0;let s=new Mn(Or,zr,e,t);s.layers=this.layers,this.add(s);let r=new Mn(Or,zr,e,t);r.layers=this.layers,this.add(r);let o=new Mn(Or,zr,e,t);o.layers=this.layers,this.add(o);let a=new Mn(Or,zr,e,t);a.layers=this.layers,this.add(a);let l=new Mn(Or,zr,e,t);l.layers=this.layers,this.add(l);let c=new Mn(Or,zr,e,t);c.layers=this.layers,this.add(c)}updateCoordinateSystem(){let e=this.coordinateSystem,t=this.children.concat(),[n,s,r,o,a,l]=t;for(let c of t)this.remove(c);if(e===wi)n.up.set(0,1,0),n.lookAt(1,0,0),s.up.set(0,1,0),s.lookAt(-1,0,0),r.up.set(0,0,-1),r.lookAt(0,1,0),o.up.set(0,0,1),o.lookAt(0,-1,0),a.up.set(0,1,0),a.lookAt(0,0,1),l.up.set(0,1,0),l.lookAt(0,0,-1);else if(e===zo)n.up.set(0,-1,0),n.lookAt(-1,0,0),s.up.set(0,-1,0),s.lookAt(1,0,0),r.up.set(0,0,1),r.lookAt(0,1,0),o.up.set(0,0,-1),o.lookAt(0,-1,0),a.up.set(0,-1,0),a.lookAt(0,0,1),l.up.set(0,-1,0),l.lookAt(0,0,-1);else throw new Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: "+e);for(let c of t)this.add(c),c.updateMatrixWorld()}update(e,t){this.parent===null&&this.updateMatrixWorld();let{renderTarget:n,activeMipmapLevel:s}=this;this.coordinateSystem!==e.coordinateSystem&&(this.coordinateSystem=e.coordinateSystem,this.updateCoordinateSystem());let[r,o,a,l,c,h]=this.children,u=e.getRenderTarget(),f=e.getActiveCubeFace(),d=e.getActiveMipmapLevel(),x=e.xr.enabled;e.xr.enabled=!1;let g=n.texture.generateMipmaps;n.texture.generateMipmaps=!1,e.setRenderTarget(n,0,s),e.render(t,r),e.setRenderTarget(n,1,s),e.render(t,o),e.setRenderTarget(n,2,s),e.render(t,a),e.setRenderTarget(n,3,s),e.render(t,l),e.setRenderTarget(n,4,s),e.render(t,c),n.texture.generateMipmaps=g,e.setRenderTarget(n,5,s),e.render(t,h),e.setRenderTarget(u,f,d),e.xr.enabled=x,n.texture.needsPMREMUpdate=!0}},Xo=class extends vn{constructor(e=[],t=lr,n,s,r,o,a,l,c,h){super(e,t,n,s,r,o,a,l,c,h),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(e){this.image=e}},gl=class extends tn{constructor(e=1,t={}){super(e,e,t),this.isWebGLCubeRenderTarget=!0;let n={width:e,height:e,depth:1},s=[n,n,n,n,n,n];this.texture=new Xo(s),this._setTextureOptions(t),this.texture.isRenderTargetTexture=!0}fromEquirectangularTexture(e,t){this.texture.type=t.type,this.texture.colorSpace=t.colorSpace,this.texture.generateMipmaps=t.generateMipmaps,this.texture.minFilter=t.minFilter,this.texture.magFilter=t.magFilter;let n={uniforms:{tEquirect:{value:null}},vertexShader:`

				varying vec3 vWorldDirection;

				vec3 transformDirection( in vec3 dir, in mat4 matrix ) {

					return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );

				}

				void main() {

					vWorldDirection = transformDirection( position, modelMatrix );

					#include <begin_vertex>
					#include <project_vertex>

				}
			`,fragmentShader:`

				uniform sampler2D tEquirect;

				varying vec3 vWorldDirection;

				#include <common>

				void main() {

					vec3 direction = normalize( vWorldDirection );

					vec2 sampleUV = equirectUv( direction );

					gl_FragColor = texture2D( tEquirect, sampleUV );

				}
			`},s=new an(5,5,5),r=new Bt({name:"CubemapFromEquirect",uniforms:hr(n.uniforms),vertexShader:n.vertexShader,fragmentShader:n.fragmentShader,side:Sn,blending:Ei});r.uniforms.tEquirect.value=t;let o=new ut(s,r),a=t.minFilter;return t.minFilter===Hi&&(t.minFilter=yn),new ml(1,10,this).update(e,o),t.minFilter=a,o.geometry.dispose(),o.material.dispose(),this}clear(e,t=!0,n=!0,s=!0){let r=e.getRenderTarget();for(let o=0;o<6;o++)e.setRenderTarget(this,o),e.clear(t,n,s);e.setRenderTarget(r)}},Ht=class extends nn{constructor(){super(),this.isGroup=!0,this.type="Group"}},ag={type:"move"},Kr=class{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new Ht,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new Ht,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new D,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new D),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new Ht,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new D,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new D),this._grip}dispatchEvent(e){return this._targetRay!==null&&this._targetRay.dispatchEvent(e),this._grip!==null&&this._grip.dispatchEvent(e),this._hand!==null&&this._hand.dispatchEvent(e),this}connect(e){if(e&&e.hand){let t=this._hand;if(t)for(let n of e.hand.values())this._getHandJoint(t,n)}return this.dispatchEvent({type:"connected",data:e}),this}disconnect(e){return this.dispatchEvent({type:"disconnected",data:e}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(e,t,n){let s=null,r=null,o=null,a=this._targetRay,l=this._grip,c=this._hand;if(e&&t.session.visibilityState!=="visible-blurred"){if(c&&e.hand){o=!0;for(let g of e.hand.values()){let p=t.getJointPose(g,n),m=this._getHandJoint(c,g);p!==null&&(m.matrix.fromArray(p.transform.matrix),m.matrix.decompose(m.position,m.rotation,m.scale),m.matrixWorldNeedsUpdate=!0,m.jointRadius=p.radius),m.visible=p!==null}let h=c.joints["index-finger-tip"],u=c.joints["thumb-tip"],f=h.position.distanceTo(u.position),d=.02,x=.005;c.inputState.pinching&&f>d+x?(c.inputState.pinching=!1,this.dispatchEvent({type:"pinchend",handedness:e.handedness,target:this})):!c.inputState.pinching&&f<=d-x&&(c.inputState.pinching=!0,this.dispatchEvent({type:"pinchstart",handedness:e.handedness,target:this}))}else l!==null&&e.gripSpace&&(r=t.getPose(e.gripSpace,n),r!==null&&(l.matrix.fromArray(r.transform.matrix),l.matrix.decompose(l.position,l.rotation,l.scale),l.matrixWorldNeedsUpdate=!0,r.linearVelocity?(l.hasLinearVelocity=!0,l.linearVelocity.copy(r.linearVelocity)):l.hasLinearVelocity=!1,r.angularVelocity?(l.hasAngularVelocity=!0,l.angularVelocity.copy(r.angularVelocity)):l.hasAngularVelocity=!1));a!==null&&(s=t.getPose(e.targetRaySpace,n),s===null&&r!==null&&(s=r),s!==null&&(a.matrix.fromArray(s.transform.matrix),a.matrix.decompose(a.position,a.rotation,a.scale),a.matrixWorldNeedsUpdate=!0,s.linearVelocity?(a.hasLinearVelocity=!0,a.linearVelocity.copy(s.linearVelocity)):a.hasLinearVelocity=!1,s.angularVelocity?(a.hasAngularVelocity=!0,a.angularVelocity.copy(s.angularVelocity)):a.hasAngularVelocity=!1,this.dispatchEvent(ag)))}return a!==null&&(a.visible=s!==null),l!==null&&(l.visible=r!==null),c!==null&&(c.visible=o!==null),this}_getHandJoint(e,t){if(e.joints[t.jointName]===void 0){let n=new Ht;n.matrixAutoUpdate=!1,n.visible=!1,e.joints[t.jointName]=n,e.add(n)}return e.joints[t.jointName]}},Yo=class i{constructor(e,t=25e-5){this.isFogExp2=!0,this.name="",this.color=new We(e),this.density=t}clone(){return new i(this.color,this.density)}toJSON(){return{type:"FogExp2",name:this.name,color:this.color.getHex(),density:this.density}}};var qo=class extends nn{constructor(){super(),this.isScene=!0,this.type="Scene",this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new fi,this.environmentIntensity=1,this.environmentRotation=new fi,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}copy(e,t){return super.copy(e,t),e.background!==null&&(this.background=e.background.clone()),e.environment!==null&&(this.environment=e.environment.clone()),e.fog!==null&&(this.fog=e.fog.clone()),this.backgroundBlurriness=e.backgroundBlurriness,this.backgroundIntensity=e.backgroundIntensity,this.backgroundRotation.copy(e.backgroundRotation),this.environmentIntensity=e.environmentIntensity,this.environmentRotation.copy(e.environmentRotation),e.overrideMaterial!==null&&(this.overrideMaterial=e.overrideMaterial.clone()),this.matrixAutoUpdate=e.matrixAutoUpdate,this}toJSON(e){let t=super.toJSON(e);return this.fog!==null&&(t.object.fog=this.fog.toJSON()),this.backgroundBlurriness>0&&(t.object.backgroundBlurriness=this.backgroundBlurriness),this.backgroundIntensity!==1&&(t.object.backgroundIntensity=this.backgroundIntensity),t.object.backgroundRotation=this.backgroundRotation.toArray(),this.environmentIntensity!==1&&(t.object.environmentIntensity=this.environmentIntensity),t.object.environmentRotation=this.environmentRotation.toArray(),t}},xl=class{constructor(e,t){this.isInterleavedBuffer=!0,this.array=e,this.stride=t,this.count=e!==void 0?e.length/t:0,this.usage=ul,this.updateRanges=[],this.version=0,this.uuid=cs()}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.array=new e.array.constructor(e.array),this.count=e.count,this.stride=e.stride,this.usage=e.usage,this}copyAt(e,t,n){e*=this.stride,n*=t.stride;for(let s=0,r=this.stride;s<r;s++)this.array[e+s]=t.array[n+s];return this}set(e,t=0){return this.array.set(e,t),this}clone(e){e.arrayBuffers===void 0&&(e.arrayBuffers={}),this.array.buffer._uuid===void 0&&(this.array.buffer._uuid=cs()),e.arrayBuffers[this.array.buffer._uuid]===void 0&&(e.arrayBuffers[this.array.buffer._uuid]=this.array.slice(0).buffer);let t=new this.array.constructor(e.arrayBuffers[this.array.buffer._uuid]),n=new this.constructor(t,this.stride);return n.setUsage(this.usage),n}onUpload(e){return this.onUploadCallback=e,this}toJSON(e){return e.arrayBuffers===void 0&&(e.arrayBuffers={}),this.array.buffer._uuid===void 0&&(this.array.buffer._uuid=cs()),e.arrayBuffers[this.array.buffer._uuid]===void 0&&(e.arrayBuffers[this.array.buffer._uuid]=Array.from(new Uint32Array(this.array.buffer))),{uuid:this.uuid,buffer:this.array.buffer._uuid,type:this.array.constructor.name,stride:this.stride}}},Hn=new D,Zo=class i{constructor(e,t,n,s=!1){this.isInterleavedBufferAttribute=!0,this.name="",this.data=e,this.itemSize=t,this.offset=n,this.normalized=s}get count(){return this.data.count}get array(){return this.data.array}set needsUpdate(e){this.data.needsUpdate=e}applyMatrix4(e){for(let t=0,n=this.data.count;t<n;t++)Hn.fromBufferAttribute(this,t),Hn.applyMatrix4(e),this.setXYZ(t,Hn.x,Hn.y,Hn.z);return this}applyNormalMatrix(e){for(let t=0,n=this.count;t<n;t++)Hn.fromBufferAttribute(this,t),Hn.applyNormalMatrix(e),this.setXYZ(t,Hn.x,Hn.y,Hn.z);return this}transformDirection(e){for(let t=0,n=this.count;t<n;t++)Hn.fromBufferAttribute(this,t),Hn.transformDirection(e),this.setXYZ(t,Hn.x,Hn.y,Hn.z);return this}getComponent(e,t){let n=this.array[e*this.data.stride+this.offset+t];return this.normalized&&(n=Si(n,this.array)),n}setComponent(e,t,n){return this.normalized&&(n=Gt(n,this.array)),this.data.array[e*this.data.stride+this.offset+t]=n,this}setX(e,t){return this.normalized&&(t=Gt(t,this.array)),this.data.array[e*this.data.stride+this.offset]=t,this}setY(e,t){return this.normalized&&(t=Gt(t,this.array)),this.data.array[e*this.data.stride+this.offset+1]=t,this}setZ(e,t){return this.normalized&&(t=Gt(t,this.array)),this.data.array[e*this.data.stride+this.offset+2]=t,this}setW(e,t){return this.normalized&&(t=Gt(t,this.array)),this.data.array[e*this.data.stride+this.offset+3]=t,this}getX(e){let t=this.data.array[e*this.data.stride+this.offset];return this.normalized&&(t=Si(t,this.array)),t}getY(e){let t=this.data.array[e*this.data.stride+this.offset+1];return this.normalized&&(t=Si(t,this.array)),t}getZ(e){let t=this.data.array[e*this.data.stride+this.offset+2];return this.normalized&&(t=Si(t,this.array)),t}getW(e){let t=this.data.array[e*this.data.stride+this.offset+3];return this.normalized&&(t=Si(t,this.array)),t}setXY(e,t,n){return e=e*this.data.stride+this.offset,this.normalized&&(t=Gt(t,this.array),n=Gt(n,this.array)),this.data.array[e+0]=t,this.data.array[e+1]=n,this}setXYZ(e,t,n,s){return e=e*this.data.stride+this.offset,this.normalized&&(t=Gt(t,this.array),n=Gt(n,this.array),s=Gt(s,this.array)),this.data.array[e+0]=t,this.data.array[e+1]=n,this.data.array[e+2]=s,this}setXYZW(e,t,n,s,r){return e=e*this.data.stride+this.offset,this.normalized&&(t=Gt(t,this.array),n=Gt(n,this.array),s=Gt(s,this.array),r=Gt(r,this.array)),this.data.array[e+0]=t,this.data.array[e+1]=n,this.data.array[e+2]=s,this.data.array[e+3]=r,this}clone(e){if(e===void 0){console.log("THREE.InterleavedBufferAttribute.clone(): Cloning an interleaved buffer attribute will de-interleave buffer data.");let t=[];for(let n=0;n<this.count;n++){let s=n*this.data.stride+this.offset;for(let r=0;r<this.itemSize;r++)t.push(this.data.array[s+r])}return new xn(new this.array.constructor(t),this.itemSize,this.normalized)}else return e.interleavedBuffers===void 0&&(e.interleavedBuffers={}),e.interleavedBuffers[this.data.uuid]===void 0&&(e.interleavedBuffers[this.data.uuid]=this.data.clone(e)),new i(e.interleavedBuffers[this.data.uuid],this.itemSize,this.offset,this.normalized)}toJSON(e){if(e===void 0){console.log("THREE.InterleavedBufferAttribute.toJSON(): Serializing an interleaved buffer attribute will de-interleave buffer data.");let t=[];for(let n=0;n<this.count;n++){let s=n*this.data.stride+this.offset;for(let r=0;r<this.itemSize;r++)t.push(this.data.array[s+r])}return{itemSize:this.itemSize,type:this.array.constructor.name,array:t,normalized:this.normalized}}else return e.interleavedBuffers===void 0&&(e.interleavedBuffers={}),e.interleavedBuffers[this.data.uuid]===void 0&&(e.interleavedBuffers[this.data.uuid]=this.data.toJSON(e)),{isInterleavedBufferAttribute:!0,itemSize:this.itemSize,data:this.data.uuid,offset:this.offset,normalized:this.normalized}}},Jr=class extends di{constructor(e){super(),this.isSpriteMaterial=!0,this.type="SpriteMaterial",this.color=new We(16777215),this.map=null,this.alphaMap=null,this.rotation=0,this.sizeAttenuation=!0,this.transparent=!0,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.alphaMap=e.alphaMap,this.rotation=e.rotation,this.sizeAttenuation=e.sizeAttenuation,this.fog=e.fog,this}},Br,Ao=new D,kr=new D,Hr=new D,Vr=new qe,Co=new qe,cp=new Et,Za=new D,Ro=new D,Ka=new D,pd=new qe,$h=new qe,md=new qe,Ko=class extends nn{constructor(e=new Jr){if(super(),this.isSprite=!0,this.type="Sprite",Br===void 0){Br=new Kt;let t=new Float32Array([-.5,-.5,0,0,0,.5,-.5,0,1,0,.5,.5,0,1,1,-.5,.5,0,0,1]),n=new xl(t,5);Br.setIndex([0,1,2,0,2,3]),Br.setAttribute("position",new Zo(n,3,0,!1)),Br.setAttribute("uv",new Zo(n,2,3,!1))}this.geometry=Br,this.material=e,this.center=new qe(.5,.5),this.count=1}raycast(e,t){e.camera===null&&console.error('THREE.Sprite: "Raycaster.camera" needs to be set in order to raycast against sprites.'),kr.setFromMatrixScale(this.matrixWorld),cp.copy(e.camera.matrixWorld),this.modelViewMatrix.multiplyMatrices(e.camera.matrixWorldInverse,this.matrixWorld),Hr.setFromMatrixPosition(this.modelViewMatrix),e.camera.isPerspectiveCamera&&this.material.sizeAttenuation===!1&&kr.multiplyScalar(-Hr.z);let n=this.material.rotation,s,r;n!==0&&(r=Math.cos(n),s=Math.sin(n));let o=this.center;Ja(Za.set(-.5,-.5,0),Hr,o,kr,s,r),Ja(Ro.set(.5,-.5,0),Hr,o,kr,s,r),Ja(Ka.set(.5,.5,0),Hr,o,kr,s,r),pd.set(0,0),$h.set(1,0),md.set(1,1);let a=e.ray.intersectTriangle(Za,Ro,Ka,!1,Ao);if(a===null&&(Ja(Ro.set(-.5,.5,0),Hr,o,kr,s,r),$h.set(0,1),a=e.ray.intersectTriangle(Za,Ka,Ro,!1,Ao),a===null))return;let l=e.ray.origin.distanceTo(Ao);l<e.near||l>e.far||t.push({distance:l,point:Ao.clone(),uv:ls.getInterpolation(Ao,Za,Ro,Ka,pd,$h,md,new qe),face:null,object:this})}copy(e,t){return super.copy(e,t),e.center!==void 0&&this.center.copy(e.center),this.material=e.material,this}};function Ja(i,e,t,n,s,r){Vr.subVectors(i,t).addScalar(.5).multiply(n),s!==void 0?(Co.x=r*Vr.x-s*Vr.y,Co.y=s*Vr.x+r*Vr.y):Co.copy(Vr),i.copy(e),i.x+=Co.x,i.y+=Co.y,i.applyMatrix4(cp)}var yl=class extends vn{constructor(e=null,t=1,n=1,s,r,o,a,l,c=bn,h=bn,u,f){super(null,o,a,l,c,h,s,r,u,f),this.isDataTexture=!0,this.image={data:e,width:t,height:n},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}};var un=class extends xn{constructor(e,t,n,s=1){super(e,t,n),this.isInstancedBufferAttribute=!0,this.meshPerAttribute=s}copy(e){return super.copy(e),this.meshPerAttribute=e.meshPerAttribute,this}toJSON(){let e=super.toJSON();return e.meshPerAttribute=this.meshPerAttribute,e.isInstancedBufferAttribute=!0,e}},Gr=new Et,gd=new Et,ja=[],xd=new zi,lg=new Et,Po=new ut,Io=new Bi,pi=class extends ut{constructor(e,t,n){super(e,t),this.isInstancedMesh=!0,this.instanceMatrix=new un(new Float32Array(n*16),16),this.instanceColor=null,this.morphTexture=null,this.count=n,this.boundingBox=null,this.boundingSphere=null;for(let s=0;s<n;s++)this.setMatrixAt(s,lg)}computeBoundingBox(){let e=this.geometry,t=this.count;this.boundingBox===null&&(this.boundingBox=new zi),e.boundingBox===null&&e.computeBoundingBox(),this.boundingBox.makeEmpty();for(let n=0;n<t;n++)this.getMatrixAt(n,Gr),xd.copy(e.boundingBox).applyMatrix4(Gr),this.boundingBox.union(xd)}computeBoundingSphere(){let e=this.geometry,t=this.count;this.boundingSphere===null&&(this.boundingSphere=new Bi),e.boundingSphere===null&&e.computeBoundingSphere(),this.boundingSphere.makeEmpty();for(let n=0;n<t;n++)this.getMatrixAt(n,Gr),Io.copy(e.boundingSphere).applyMatrix4(Gr),this.boundingSphere.union(Io)}copy(e,t){return super.copy(e,t),this.instanceMatrix.copy(e.instanceMatrix),e.morphTexture!==null&&(this.morphTexture=e.morphTexture.clone()),e.instanceColor!==null&&(this.instanceColor=e.instanceColor.clone()),this.count=e.count,e.boundingBox!==null&&(this.boundingBox=e.boundingBox.clone()),e.boundingSphere!==null&&(this.boundingSphere=e.boundingSphere.clone()),this}getColorAt(e,t){t.fromArray(this.instanceColor.array,e*3)}getMatrixAt(e,t){t.fromArray(this.instanceMatrix.array,e*16)}getMorphAt(e,t){let n=t.morphTargetInfluences,s=this.morphTexture.source.data.data,r=n.length+1,o=e*r+1;for(let a=0;a<n.length;a++)n[a]=s[o+a]}raycast(e,t){let n=this.matrixWorld,s=this.count;if(Po.geometry=this.geometry,Po.material=this.material,Po.material!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),Io.copy(this.boundingSphere),Io.applyMatrix4(n),e.ray.intersectsSphere(Io)!==!1))for(let r=0;r<s;r++){this.getMatrixAt(r,Gr),gd.multiplyMatrices(n,Gr),Po.matrixWorld=gd,Po.raycast(e,ja);for(let o=0,a=ja.length;o<a;o++){let l=ja[o];l.instanceId=r,l.object=this,t.push(l)}ja.length=0}}setColorAt(e,t){this.instanceColor===null&&(this.instanceColor=new un(new Float32Array(this.instanceMatrix.count*3).fill(1),3)),t.toArray(this.instanceColor.array,e*3)}setMatrixAt(e,t){t.toArray(this.instanceMatrix.array,e*16)}setMorphAt(e,t){let n=t.morphTargetInfluences,s=n.length+1;this.morphTexture===null&&(this.morphTexture=new yl(new Float32Array(s*this.count),s,this.count,rc,Ci));let r=this.morphTexture.source.data.data,o=0;for(let c=0;c<n.length;c++)o+=n[c];let a=this.geometry.morphTargetsRelative?1:1-o,l=s*e;r[l]=a,r.set(n,l+1)}updateMorphTargets(){}dispose(){this.dispatchEvent({type:"dispose"}),this.morphTexture!==null&&(this.morphTexture.dispose(),this.morphTexture=null)}},eu=new D,cg=new D,hg=new gt,ui=class{constructor(e=new D(1,0,0),t=0){this.isPlane=!0,this.normal=e,this.constant=t}set(e,t){return this.normal.copy(e),this.constant=t,this}setComponents(e,t,n,s){return this.normal.set(e,t,n),this.constant=s,this}setFromNormalAndCoplanarPoint(e,t){return this.normal.copy(e),this.constant=-t.dot(this.normal),this}setFromCoplanarPoints(e,t,n){let s=eu.subVectors(n,t).cross(cg.subVectors(e,t)).normalize();return this.setFromNormalAndCoplanarPoint(s,e),this}copy(e){return this.normal.copy(e.normal),this.constant=e.constant,this}normalize(){let e=1/this.normal.length();return this.normal.multiplyScalar(e),this.constant*=e,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(e){return this.normal.dot(e)+this.constant}distanceToSphere(e){return this.distanceToPoint(e.center)-e.radius}projectPoint(e,t){return t.copy(e).addScaledVector(this.normal,-this.distanceToPoint(e))}intersectLine(e,t){let n=e.delta(eu),s=this.normal.dot(n);if(s===0)return this.distanceToPoint(e.start)===0?t.copy(e.start):null;let r=-(e.start.dot(this.normal)+this.constant)/s;return r<0||r>1?null:t.copy(e.start).addScaledVector(n,r)}intersectsLine(e){let t=this.distanceToPoint(e.start),n=this.distanceToPoint(e.end);return t<0&&n>0||n<0&&t>0}intersectsBox(e){return e.intersectsPlane(this)}intersectsSphere(e){return e.intersectsPlane(this)}coplanarPoint(e){return e.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(e,t){let n=t||hg.getNormalMatrix(e),s=this.coplanarPoint(eu).applyMatrix4(e),r=this.normal.applyMatrix3(n).normalize();return this.constant=-s.dot(r),this}translate(e){return this.constant-=e.dot(this.normal),this}equals(e){return e.normal.equals(this.normal)&&e.constant===this.constant}clone(){return new this.constructor().copy(this)}},$s=new Bi,ug=new qe(.5,.5),Qa=new D,jr=class{constructor(e=new ui,t=new ui,n=new ui,s=new ui,r=new ui,o=new ui){this.planes=[e,t,n,s,r,o]}set(e,t,n,s,r,o){let a=this.planes;return a[0].copy(e),a[1].copy(t),a[2].copy(n),a[3].copy(s),a[4].copy(r),a[5].copy(o),this}copy(e){let t=this.planes;for(let n=0;n<6;n++)t[n].copy(e.planes[n]);return this}setFromProjectionMatrix(e,t=wi,n=!1){let s=this.planes,r=e.elements,o=r[0],a=r[1],l=r[2],c=r[3],h=r[4],u=r[5],f=r[6],d=r[7],x=r[8],g=r[9],p=r[10],m=r[11],T=r[12],M=r[13],y=r[14],_=r[15];if(s[0].setComponents(c-o,d-h,m-x,_-T).normalize(),s[1].setComponents(c+o,d+h,m+x,_+T).normalize(),s[2].setComponents(c+a,d+u,m+g,_+M).normalize(),s[3].setComponents(c-a,d-u,m-g,_-M).normalize(),n)s[4].setComponents(l,f,p,y).normalize(),s[5].setComponents(c-l,d-f,m-p,_-y).normalize();else if(s[4].setComponents(c-l,d-f,m-p,_-y).normalize(),t===wi)s[5].setComponents(c+l,d+f,m+p,_+y).normalize();else if(t===zo)s[5].setComponents(l,f,p,y).normalize();else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+t);return this}intersectsObject(e){if(e.boundingSphere!==void 0)e.boundingSphere===null&&e.computeBoundingSphere(),$s.copy(e.boundingSphere).applyMatrix4(e.matrixWorld);else{let t=e.geometry;t.boundingSphere===null&&t.computeBoundingSphere(),$s.copy(t.boundingSphere).applyMatrix4(e.matrixWorld)}return this.intersectsSphere($s)}intersectsSprite(e){$s.center.set(0,0,0);let t=ug.distanceTo(e.center);return $s.radius=.7071067811865476+t,$s.applyMatrix4(e.matrixWorld),this.intersectsSphere($s)}intersectsSphere(e){let t=this.planes,n=e.center,s=-e.radius;for(let r=0;r<6;r++)if(t[r].distanceToPoint(n)<s)return!1;return!0}intersectsBox(e){let t=this.planes;for(let n=0;n<6;n++){let s=t[n];if(Qa.x=s.normal.x>0?e.max.x:e.min.x,Qa.y=s.normal.y>0?e.max.y:e.min.y,Qa.z=s.normal.z>0?e.max.z:e.min.z,s.distanceToPoint(Qa)<0)return!1}return!0}containsPoint(e){let t=this.planes;for(let n=0;n<6;n++)if(t[n].distanceToPoint(e)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}};var Qr=class extends di{constructor(e){super(),this.isLineBasicMaterial=!0,this.type="LineBasicMaterial",this.color=new We(16777215),this.map=null,this.linewidth=1,this.linecap="round",this.linejoin="round",this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.linewidth=e.linewidth,this.linecap=e.linecap,this.linejoin=e.linejoin,this.fog=e.fog,this}},vl=new D,_l=new D,yd=new Et,Lo=new Ds,$a=new Bi,tu=new D,vd=new D,Ml=class extends nn{constructor(e=new Kt,t=new Qr){super(),this.isLine=!0,this.type="Line",this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}computeLineDistances(){let e=this.geometry;if(e.index===null){let t=e.attributes.position,n=[0];for(let s=1,r=t.count;s<r;s++)vl.fromBufferAttribute(t,s-1),_l.fromBufferAttribute(t,s),n[s]=n[s-1],n[s]+=vl.distanceTo(_l);e.setAttribute("lineDistance",new Dt(n,1))}else console.warn("THREE.Line.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.");return this}raycast(e,t){let n=this.geometry,s=this.matrixWorld,r=e.params.Line.threshold,o=n.drawRange;if(n.boundingSphere===null&&n.computeBoundingSphere(),$a.copy(n.boundingSphere),$a.applyMatrix4(s),$a.radius+=r,e.ray.intersectsSphere($a)===!1)return;yd.copy(s).invert(),Lo.copy(e.ray).applyMatrix4(yd);let a=r/((this.scale.x+this.scale.y+this.scale.z)/3),l=a*a,c=this.isLineSegments?2:1,h=n.index,f=n.attributes.position;if(h!==null){let d=Math.max(0,o.start),x=Math.min(h.count,o.start+o.count);for(let g=d,p=x-1;g<p;g+=c){let m=h.getX(g),T=h.getX(g+1),M=el(this,e,Lo,l,m,T,g);M&&t.push(M)}if(this.isLineLoop){let g=h.getX(x-1),p=h.getX(d),m=el(this,e,Lo,l,g,p,x-1);m&&t.push(m)}}else{let d=Math.max(0,o.start),x=Math.min(f.count,o.start+o.count);for(let g=d,p=x-1;g<p;g+=c){let m=el(this,e,Lo,l,g,g+1,g);m&&t.push(m)}if(this.isLineLoop){let g=el(this,e,Lo,l,x-1,d,x-1);g&&t.push(g)}}}updateMorphTargets(){let t=this.geometry.morphAttributes,n=Object.keys(t);if(n.length>0){let s=t[n[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,o=s.length;r<o;r++){let a=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[a]=r}}}}};function el(i,e,t,n,s,r,o){let a=i.geometry.attributes.position;if(vl.fromBufferAttribute(a,s),_l.fromBufferAttribute(a,r),t.distanceSqToSegment(vl,_l,tu,vd)>n)return;tu.applyMatrix4(i.matrixWorld);let c=e.ray.origin.distanceTo(tu);if(!(c<e.near||c>e.far))return{distance:c,point:vd.clone().applyMatrix4(i.matrixWorld),index:o,face:null,faceIndex:null,barycoord:null,object:i}}var _d=new D,Md=new D,Jo=class extends Ml{constructor(e,t){super(e,t),this.isLineSegments=!0,this.type="LineSegments"}computeLineDistances(){let e=this.geometry;if(e.index===null){let t=e.attributes.position,n=[];for(let s=0,r=t.count;s<r;s+=2)_d.fromBufferAttribute(t,s),Md.fromBufferAttribute(t,s+1),n[s]=s===0?0:n[s-1],n[s+1]=n[s]+_d.distanceTo(Md);e.setAttribute("lineDistance",new Dt(n,1))}else console.warn("THREE.LineSegments.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.");return this}};var sr=class extends di{constructor(e){super(),this.isPointsMaterial=!0,this.type="PointsMaterial",this.color=new We(16777215),this.map=null,this.alphaMap=null,this.size=1,this.sizeAttenuation=!0,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.alphaMap=e.alphaMap,this.size=e.size,this.sizeAttenuation=e.sizeAttenuation,this.fog=e.fog,this}},bd=new Et,uu=new Ds,tl=new Bi,nl=new D,$r=class extends nn{constructor(e=new Kt,t=new sr){super(),this.isPoints=!0,this.type="Points",this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}raycast(e,t){let n=this.geometry,s=this.matrixWorld,r=e.params.Points.threshold,o=n.drawRange;if(n.boundingSphere===null&&n.computeBoundingSphere(),tl.copy(n.boundingSphere),tl.applyMatrix4(s),tl.radius+=r,e.ray.intersectsSphere(tl)===!1)return;bd.copy(s).invert(),uu.copy(e.ray).applyMatrix4(bd);let a=r/((this.scale.x+this.scale.y+this.scale.z)/3),l=a*a,c=n.index,u=n.attributes.position;if(c!==null){let f=Math.max(0,o.start),d=Math.min(c.count,o.start+o.count);for(let x=f,g=d;x<g;x++){let p=c.getX(x);nl.fromBufferAttribute(u,p),Sd(nl,p,l,s,e,t,this)}}else{let f=Math.max(0,o.start),d=Math.min(u.count,o.start+o.count);for(let x=f,g=d;x<g;x++)nl.fromBufferAttribute(u,x),Sd(nl,x,l,s,e,t,this)}}updateMorphTargets(){let t=this.geometry.morphAttributes,n=Object.keys(t);if(n.length>0){let s=t[n[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,o=s.length;r<o;r++){let a=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[a]=r}}}}};function Sd(i,e,t,n,s,r,o){let a=uu.distanceSqToPoint(i);if(a<t){let l=new D;uu.closestPointToPoint(i,l),l.applyMatrix4(n);let c=s.ray.origin.distanceTo(l);if(c<s.near||c>s.far)return;r.push({distance:c,distanceToRay:Math.sqrt(a),point:l,index:e,face:null,faceIndex:null,barycoord:null,object:o})}}var fs=class extends vn{constructor(e,t,n,s,r,o,a,l,c){super(e,t,n,s,r,o,a,l,c),this.isCanvasTexture=!0,this.needsUpdate=!0}},jo=class extends vn{constructor(e,t,n=zs,s,r,o,a=bn,l=bn,c,h=Xr,u=1){if(h!==Xr&&h!==oo)throw new Error("DepthTexture format must be either THREE.DepthFormat or THREE.DepthStencilFormat");let f={width:e,height:t,depth:u};super(f,s,r,o,a,l,h,n,c),this.isDepthTexture=!0,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(e){return super.copy(e),this.source=new Zr(Object.assign({},e.image)),this.compareFunction=e.compareFunction,this}toJSON(e){let t=super.toJSON(e);return this.compareFunction!==null&&(t.compareFunction=this.compareFunction),t}},Qo=class extends vn{constructor(e=null){super(),this.sourceTexture=e,this.isExternalTexture=!0}copy(e){return super.copy(e),this.sourceTexture=e.sourceTexture,this}};var bl=class i extends Kt{constructor(e=1,t=1,n=1,s=32,r=1,o=!1,a=0,l=Math.PI*2){super(),this.type="CylinderGeometry",this.parameters={radiusTop:e,radiusBottom:t,height:n,radialSegments:s,heightSegments:r,openEnded:o,thetaStart:a,thetaLength:l};let c=this;s=Math.floor(s),r=Math.floor(r);let h=[],u=[],f=[],d=[],x=0,g=[],p=n/2,m=0;T(),o===!1&&(e>0&&M(!0),t>0&&M(!1)),this.setIndex(h),this.setAttribute("position",new Dt(u,3)),this.setAttribute("normal",new Dt(f,3)),this.setAttribute("uv",new Dt(d,2));function T(){let y=new D,_=new D,b=0,A=(t-e)/n;for(let I=0;I<=r;I++){let S=[],w=I/r,R=w*(t-e)+e;for(let N=0;N<=s;N++){let O=N/s,H=O*l+a,L=Math.sin(H),V=Math.cos(H);_.x=R*L,_.y=-w*n+p,_.z=R*V,u.push(_.x,_.y,_.z),y.set(L,A,V).normalize(),f.push(y.x,y.y,y.z),d.push(O,1-w),S.push(x++)}g.push(S)}for(let I=0;I<s;I++)for(let S=0;S<r;S++){let w=g[S][I],R=g[S+1][I],N=g[S+1][I+1],O=g[S][I+1];(e>0||S!==0)&&(h.push(w,R,O),b+=3),(t>0||S!==r-1)&&(h.push(R,N,O),b+=3)}c.addGroup(m,b,0),m+=b}function M(y){let _=x,b=new qe,A=new D,I=0,S=y===!0?e:t,w=y===!0?1:-1;for(let N=1;N<=s;N++)u.push(0,p*w,0),f.push(0,w,0),d.push(.5,.5),x++;let R=x;for(let N=0;N<=s;N++){let H=N/s*l+a,L=Math.cos(H),V=Math.sin(H);A.x=S*V,A.y=p*w,A.z=S*L,u.push(A.x,A.y,A.z),f.push(0,w,0),b.x=L*.5+.5,b.y=V*.5*w+.5,d.push(b.x,b.y),x++}for(let N=0;N<s;N++){let O=_+N,H=R+N;y===!0?h.push(H,H+1,O):h.push(H+1,H,O),I+=3}c.addGroup(m,I,y===!0?1:2),m+=I}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new i(e.radiusTop,e.radiusBottom,e.height,e.radialSegments,e.heightSegments,e.openEnded,e.thetaStart,e.thetaLength)}},$o=class i extends bl{constructor(e=1,t=1,n=32,s=1,r=!1,o=0,a=Math.PI*2){super(0,e,t,n,s,r,o,a),this.type="ConeGeometry",this.parameters={radius:e,height:t,radialSegments:n,heightSegments:s,openEnded:r,thetaStart:o,thetaLength:a}}static fromJSON(e){return new i(e.radius,e.height,e.radialSegments,e.heightSegments,e.openEnded,e.thetaStart,e.thetaLength)}},Sl=class i extends Kt{constructor(e=[],t=[],n=1,s=0){super(),this.type="PolyhedronGeometry",this.parameters={vertices:e,indices:t,radius:n,detail:s};let r=[],o=[];a(s),c(n),h(),this.setAttribute("position",new Dt(r,3)),this.setAttribute("normal",new Dt(r.slice(),3)),this.setAttribute("uv",new Dt(o,2)),s===0?this.computeVertexNormals():this.normalizeNormals();function a(T){let M=new D,y=new D,_=new D;for(let b=0;b<t.length;b+=3)d(t[b+0],M),d(t[b+1],y),d(t[b+2],_),l(M,y,_,T)}function l(T,M,y,_){let b=_+1,A=[];for(let I=0;I<=b;I++){A[I]=[];let S=T.clone().lerp(y,I/b),w=M.clone().lerp(y,I/b),R=b-I;for(let N=0;N<=R;N++)N===0&&I===b?A[I][N]=S:A[I][N]=S.clone().lerp(w,N/R)}for(let I=0;I<b;I++)for(let S=0;S<2*(b-I)-1;S++){let w=Math.floor(S/2);S%2===0?(f(A[I][w+1]),f(A[I+1][w]),f(A[I][w])):(f(A[I][w+1]),f(A[I+1][w+1]),f(A[I+1][w]))}}function c(T){let M=new D;for(let y=0;y<r.length;y+=3)M.x=r[y+0],M.y=r[y+1],M.z=r[y+2],M.normalize().multiplyScalar(T),r[y+0]=M.x,r[y+1]=M.y,r[y+2]=M.z}function h(){let T=new D;for(let M=0;M<r.length;M+=3){T.x=r[M+0],T.y=r[M+1],T.z=r[M+2];let y=p(T)/2/Math.PI+.5,_=m(T)/Math.PI+.5;o.push(y,1-_)}x(),u()}function u(){for(let T=0;T<o.length;T+=6){let M=o[T+0],y=o[T+2],_=o[T+4],b=Math.max(M,y,_),A=Math.min(M,y,_);b>.9&&A<.1&&(M<.2&&(o[T+0]+=1),y<.2&&(o[T+2]+=1),_<.2&&(o[T+4]+=1))}}function f(T){r.push(T.x,T.y,T.z)}function d(T,M){let y=T*3;M.x=e[y+0],M.y=e[y+1],M.z=e[y+2]}function x(){let T=new D,M=new D,y=new D,_=new D,b=new qe,A=new qe,I=new qe;for(let S=0,w=0;S<r.length;S+=9,w+=6){T.set(r[S+0],r[S+1],r[S+2]),M.set(r[S+3],r[S+4],r[S+5]),y.set(r[S+6],r[S+7],r[S+8]),b.set(o[w+0],o[w+1]),A.set(o[w+2],o[w+3]),I.set(o[w+4],o[w+5]),_.copy(T).add(M).add(y).divideScalar(3);let R=p(_);g(b,w+0,T,R),g(A,w+2,M,R),g(I,w+4,y,R)}}function g(T,M,y,_){_<0&&T.x===1&&(o[M]=T.x-1),y.x===0&&y.z===0&&(o[M]=_/2/Math.PI+.5)}function p(T){return Math.atan2(T.z,-T.x)}function m(T){return Math.atan2(-T.y,Math.sqrt(T.x*T.x+T.z*T.z))}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new i(e.vertices,e.indices,e.radius,e.details)}};var wl=class{constructor(){this.type="Curve",this.arcLengthDivisions=200,this.needsUpdate=!1,this.cacheArcLengths=null}getPoint(){console.warn("THREE.Curve: .getPoint() not implemented.")}getPointAt(e,t){let n=this.getUtoTmapping(e);return this.getPoint(n,t)}getPoints(e=5){let t=[];for(let n=0;n<=e;n++)t.push(this.getPoint(n/e));return t}getSpacedPoints(e=5){let t=[];for(let n=0;n<=e;n++)t.push(this.getPointAt(n/e));return t}getLength(){let e=this.getLengths();return e[e.length-1]}getLengths(e=this.arcLengthDivisions){if(this.cacheArcLengths&&this.cacheArcLengths.length===e+1&&!this.needsUpdate)return this.cacheArcLengths;this.needsUpdate=!1;let t=[],n,s=this.getPoint(0),r=0;t.push(0);for(let o=1;o<=e;o++)n=this.getPoint(o/e),r+=n.distanceTo(s),t.push(r),s=n;return this.cacheArcLengths=t,t}updateArcLengths(){this.needsUpdate=!0,this.getLengths()}getUtoTmapping(e,t=null){let n=this.getLengths(),s=0,r=n.length,o;t?o=t:o=e*n[r-1];let a=0,l=r-1,c;for(;a<=l;)if(s=Math.floor(a+(l-a)/2),c=n[s]-o,c<0)a=s+1;else if(c>0)l=s-1;else{l=s;break}if(s=l,n[s]===o)return s/(r-1);let h=n[s],f=n[s+1]-h,d=(o-h)/f;return(s+d)/(r-1)}getTangent(e,t){let s=e-1e-4,r=e+1e-4;s<0&&(s=0),r>1&&(r=1);let o=this.getPoint(s),a=this.getPoint(r),l=t||(o.isVector2?new qe:new D);return l.copy(a).sub(o).normalize(),l}getTangentAt(e,t){let n=this.getUtoTmapping(e);return this.getTangent(n,t)}computeFrenetFrames(e,t=!1){let n=new D,s=[],r=[],o=[],a=new D,l=new Et;for(let d=0;d<=e;d++){let x=d/e;s[d]=this.getTangentAt(x,new D)}r[0]=new D,o[0]=new D;let c=Number.MAX_VALUE,h=Math.abs(s[0].x),u=Math.abs(s[0].y),f=Math.abs(s[0].z);h<=c&&(c=h,n.set(1,0,0)),u<=c&&(c=u,n.set(0,1,0)),f<=c&&n.set(0,0,1),a.crossVectors(s[0],n).normalize(),r[0].crossVectors(s[0],a),o[0].crossVectors(s[0],r[0]);for(let d=1;d<=e;d++){if(r[d]=r[d-1].clone(),o[d]=o[d-1].clone(),a.crossVectors(s[d-1],s[d]),a.length()>Number.EPSILON){a.normalize();let x=Math.acos(xt(s[d-1].dot(s[d]),-1,1));r[d].applyMatrix4(l.makeRotationAxis(a,x))}o[d].crossVectors(s[d],r[d])}if(t===!0){let d=Math.acos(xt(r[0].dot(r[e]),-1,1));d/=e,s[0].dot(a.crossVectors(r[0],r[e]))>0&&(d=-d);for(let x=1;x<=e;x++)r[x].applyMatrix4(l.makeRotationAxis(s[x],d*x)),o[x].crossVectors(s[x],r[x])}return{tangents:s,normals:r,binormals:o}}clone(){return new this.constructor().copy(this)}copy(e){return this.arcLengthDivisions=e.arcLengthDivisions,this}toJSON(){let e={metadata:{version:4.7,type:"Curve",generator:"Curve.toJSON"}};return e.arcLengthDivisions=this.arcLengthDivisions,e.type=this.type,e}fromJSON(e){return this.arcLengthDivisions=e.arcLengthDivisions,this}};function Lu(){let i=0,e=0,t=0,n=0;function s(r,o,a,l){i=r,e=a,t=-3*r+3*o-2*a-l,n=2*r-2*o+a+l}return{initCatmullRom:function(r,o,a,l,c){s(o,a,c*(a-r),c*(l-o))},initNonuniformCatmullRom:function(r,o,a,l,c,h,u){let f=(o-r)/c-(a-r)/(c+h)+(a-o)/h,d=(a-o)/h-(l-o)/(h+u)+(l-a)/u;f*=h,d*=h,s(o,a,f,d)},calc:function(r){let o=r*r,a=o*r;return i+e*r+t*o+n*a}}}var il=new D,nu=new Lu,iu=new Lu,su=new Lu,rr=class extends wl{constructor(e=[],t=!1,n="centripetal",s=.5){super(),this.isCatmullRomCurve3=!0,this.type="CatmullRomCurve3",this.points=e,this.closed=t,this.curveType=n,this.tension=s}getPoint(e,t=new D){let n=t,s=this.points,r=s.length,o=(r-(this.closed?0:1))*e,a=Math.floor(o),l=o-a;this.closed?a+=a>0?0:(Math.floor(Math.abs(a)/r)+1)*r:l===0&&a===r-1&&(a=r-2,l=1);let c,h;this.closed||a>0?c=s[(a-1)%r]:(il.subVectors(s[0],s[1]).add(s[0]),c=il);let u=s[a%r],f=s[(a+1)%r];if(this.closed||a+2<r?h=s[(a+2)%r]:(il.subVectors(s[r-1],s[r-2]).add(s[r-1]),h=il),this.curveType==="centripetal"||this.curveType==="chordal"){let d=this.curveType==="chordal"?.5:.25,x=Math.pow(c.distanceToSquared(u),d),g=Math.pow(u.distanceToSquared(f),d),p=Math.pow(f.distanceToSquared(h),d);g<1e-4&&(g=1),x<1e-4&&(x=g),p<1e-4&&(p=g),nu.initNonuniformCatmullRom(c.x,u.x,f.x,h.x,x,g,p),iu.initNonuniformCatmullRom(c.y,u.y,f.y,h.y,x,g,p),su.initNonuniformCatmullRom(c.z,u.z,f.z,h.z,x,g,p)}else this.curveType==="catmullrom"&&(nu.initCatmullRom(c.x,u.x,f.x,h.x,this.tension),iu.initCatmullRom(c.y,u.y,f.y,h.y,this.tension),su.initCatmullRom(c.z,u.z,f.z,h.z,this.tension));return n.set(nu.calc(l),iu.calc(l),su.calc(l)),n}copy(e){super.copy(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){let s=e.points[t];this.points.push(s.clone())}return this.closed=e.closed,this.curveType=e.curveType,this.tension=e.tension,this}toJSON(){let e=super.toJSON();e.points=[];for(let t=0,n=this.points.length;t<n;t++){let s=this.points[t];e.points.push(s.toArray())}return e.closed=this.closed,e.curveType=this.curveType,e.tension=this.tension,e}fromJSON(e){super.fromJSON(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){let s=e.points[t];this.points.push(new D().fromArray(s))}return this.closed=e.closed,this.curveType=e.curveType,this.tension=e.tension,this}};var ea=class i extends Sl{constructor(e=1,t=0){let n=[1,0,0,-1,0,0,0,1,0,0,-1,0,0,0,1,0,0,-1],s=[0,2,4,0,4,3,0,3,5,0,5,2,1,2,5,1,5,3,1,3,4,1,4,2];super(n,s,e,t),this.type="OctahedronGeometry",this.parameters={radius:e,detail:t}}static fromJSON(e){return new i(e.radius,e.detail)}},fn=class i extends Kt{constructor(e=1,t=1,n=1,s=1){super(),this.type="PlaneGeometry",this.parameters={width:e,height:t,widthSegments:n,heightSegments:s};let r=e/2,o=t/2,a=Math.floor(n),l=Math.floor(s),c=a+1,h=l+1,u=e/a,f=t/l,d=[],x=[],g=[],p=[];for(let m=0;m<h;m++){let T=m*f-o;for(let M=0;M<c;M++){let y=M*u-r;x.push(y,-T,0),g.push(0,0,1),p.push(M/a),p.push(1-m/l)}}for(let m=0;m<l;m++)for(let T=0;T<a;T++){let M=T+c*m,y=T+c*(m+1),_=T+1+c*(m+1),b=T+1+c*m;d.push(M,y,b),d.push(y,_,b)}this.setIndex(d),this.setAttribute("position",new Dt(x,3)),this.setAttribute("normal",new Dt(g,3)),this.setAttribute("uv",new Dt(p,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new i(e.width,e.height,e.widthSegments,e.heightSegments)}};var ds=class i extends Kt{constructor(e=1,t=32,n=16,s=0,r=Math.PI*2,o=0,a=Math.PI){super(),this.type="SphereGeometry",this.parameters={radius:e,widthSegments:t,heightSegments:n,phiStart:s,phiLength:r,thetaStart:o,thetaLength:a},t=Math.max(3,Math.floor(t)),n=Math.max(2,Math.floor(n));let l=Math.min(o+a,Math.PI),c=0,h=[],u=new D,f=new D,d=[],x=[],g=[],p=[];for(let m=0;m<=n;m++){let T=[],M=m/n,y=0;m===0&&o===0?y=.5/t:m===n&&l===Math.PI&&(y=-.5/t);for(let _=0;_<=t;_++){let b=_/t;u.x=-e*Math.cos(s+b*r)*Math.sin(o+M*a),u.y=e*Math.cos(o+M*a),u.z=e*Math.sin(s+b*r)*Math.sin(o+M*a),x.push(u.x,u.y,u.z),f.copy(u).normalize(),g.push(f.x,f.y,f.z),p.push(b+y,1-M),T.push(c++)}h.push(T)}for(let m=0;m<n;m++)for(let T=0;T<t;T++){let M=h[m][T+1],y=h[m][T],_=h[m+1][T],b=h[m+1][T+1];(m!==0||o>0)&&d.push(M,y,b),(m!==n-1||l<Math.PI)&&d.push(y,_,b)}this.setIndex(d),this.setAttribute("position",new Dt(x,3)),this.setAttribute("normal",new Dt(g,3)),this.setAttribute("uv",new Dt(p,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new i(e.radius,e.widthSegments,e.heightSegments,e.phiStart,e.phiLength,e.thetaStart,e.thetaLength)}};var ta=class extends Bt{constructor(e){super(e),this.isRawShaderMaterial=!0,this.type="RawShaderMaterial"}},Vn=class extends di{constructor(e){super(),this.isMeshStandardMaterial=!0,this.type="MeshStandardMaterial",this.defines={STANDARD:""},this.color=new We(16777215),this.roughness=1,this.metalness=0,this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new We(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=Oc,this.normalScale=new qe(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.roughnessMap=null,this.metalnessMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new fi,this.envMapIntensity=1,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.defines={STANDARD:""},this.color.copy(e.color),this.roughness=e.roughness,this.metalness=e.metalness,this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.emissive.copy(e.emissive),this.emissiveMap=e.emissiveMap,this.emissiveIntensity=e.emissiveIntensity,this.bumpMap=e.bumpMap,this.bumpScale=e.bumpScale,this.normalMap=e.normalMap,this.normalMapType=e.normalMapType,this.normalScale.copy(e.normalScale),this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.roughnessMap=e.roughnessMap,this.metalnessMap=e.metalnessMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.envMapIntensity=e.envMapIntensity,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.flatShading=e.flatShading,this.fog=e.fog,this}},na=class extends Vn{constructor(e){super(),this.isMeshPhysicalMaterial=!0,this.defines={STANDARD:"",PHYSICAL:""},this.type="MeshPhysicalMaterial",this.anisotropyRotation=0,this.anisotropyMap=null,this.clearcoatMap=null,this.clearcoatRoughness=0,this.clearcoatRoughnessMap=null,this.clearcoatNormalScale=new qe(1,1),this.clearcoatNormalMap=null,this.ior=1.5,Object.defineProperty(this,"reflectivity",{get:function(){return xt(2.5*(this.ior-1)/(this.ior+1),0,1)},set:function(t){this.ior=(1+.4*t)/(1-.4*t)}}),this.iridescenceMap=null,this.iridescenceIOR=1.3,this.iridescenceThicknessRange=[100,400],this.iridescenceThicknessMap=null,this.sheenColor=new We(0),this.sheenColorMap=null,this.sheenRoughness=1,this.sheenRoughnessMap=null,this.transmissionMap=null,this.thickness=0,this.thicknessMap=null,this.attenuationDistance=1/0,this.attenuationColor=new We(1,1,1),this.specularIntensity=1,this.specularIntensityMap=null,this.specularColor=new We(1,1,1),this.specularColorMap=null,this._anisotropy=0,this._clearcoat=0,this._dispersion=0,this._iridescence=0,this._sheen=0,this._transmission=0,this.setValues(e)}get anisotropy(){return this._anisotropy}set anisotropy(e){this._anisotropy>0!=e>0&&this.version++,this._anisotropy=e}get clearcoat(){return this._clearcoat}set clearcoat(e){this._clearcoat>0!=e>0&&this.version++,this._clearcoat=e}get iridescence(){return this._iridescence}set iridescence(e){this._iridescence>0!=e>0&&this.version++,this._iridescence=e}get dispersion(){return this._dispersion}set dispersion(e){this._dispersion>0!=e>0&&this.version++,this._dispersion=e}get sheen(){return this._sheen}set sheen(e){this._sheen>0!=e>0&&this.version++,this._sheen=e}get transmission(){return this._transmission}set transmission(e){this._transmission>0!=e>0&&this.version++,this._transmission=e}copy(e){return super.copy(e),this.defines={STANDARD:"",PHYSICAL:""},this.anisotropy=e.anisotropy,this.anisotropyRotation=e.anisotropyRotation,this.anisotropyMap=e.anisotropyMap,this.clearcoat=e.clearcoat,this.clearcoatMap=e.clearcoatMap,this.clearcoatRoughness=e.clearcoatRoughness,this.clearcoatRoughnessMap=e.clearcoatRoughnessMap,this.clearcoatNormalMap=e.clearcoatNormalMap,this.clearcoatNormalScale.copy(e.clearcoatNormalScale),this.dispersion=e.dispersion,this.ior=e.ior,this.iridescence=e.iridescence,this.iridescenceMap=e.iridescenceMap,this.iridescenceIOR=e.iridescenceIOR,this.iridescenceThicknessRange=[...e.iridescenceThicknessRange],this.iridescenceThicknessMap=e.iridescenceThicknessMap,this.sheen=e.sheen,this.sheenColor.copy(e.sheenColor),this.sheenColorMap=e.sheenColorMap,this.sheenRoughness=e.sheenRoughness,this.sheenRoughnessMap=e.sheenRoughnessMap,this.transmission=e.transmission,this.transmissionMap=e.transmissionMap,this.thickness=e.thickness,this.thicknessMap=e.thicknessMap,this.attenuationDistance=e.attenuationDistance,this.attenuationColor.copy(e.attenuationColor),this.specularIntensity=e.specularIntensity,this.specularIntensityMap=e.specularIntensityMap,this.specularColor.copy(e.specularColor),this.specularColorMap=e.specularColorMap,this}};var ia=class extends di{constructor(e){super(),this.isMeshLambertMaterial=!0,this.type="MeshLambertMaterial",this.color=new We(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new We(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=Oc,this.normalScale=new qe(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new fi,this.combine=Yl,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.emissive.copy(e.emissive),this.emissiveMap=e.emissiveMap,this.emissiveIntensity=e.emissiveIntensity,this.bumpMap=e.bumpMap,this.bumpScale=e.bumpScale,this.normalMap=e.normalMap,this.normalMapType=e.normalMapType,this.normalScale.copy(e.normalScale),this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.specularMap=e.specularMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.combine=e.combine,this.reflectivity=e.reflectivity,this.refractionRatio=e.refractionRatio,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.flatShading=e.flatShading,this.fog=e.fog,this}},El=class extends di{constructor(e){super(),this.isMeshDepthMaterial=!0,this.type="MeshDepthMaterial",this.depthPacking=Jd,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(e)}copy(e){return super.copy(e),this.depthPacking=e.depthPacking,this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this}},Tl=class extends di{constructor(e){super(),this.isMeshDistanceMaterial=!0,this.type="MeshDistanceMaterial",this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(e)}copy(e){return super.copy(e),this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this}};function sl(i,e){return!i||i.constructor===e?i:typeof e.BYTES_PER_ELEMENT=="number"?new e(i):Array.prototype.slice.call(i)}function fg(i){return ArrayBuffer.isView(i)&&!(i instanceof DataView)}var or=class{constructor(e,t,n,s){this.parameterPositions=e,this._cachedIndex=0,this.resultBuffer=s!==void 0?s:new t.constructor(n),this.sampleValues=t,this.valueSize=n,this.settings=null,this.DefaultSettings_={}}evaluate(e){let t=this.parameterPositions,n=this._cachedIndex,s=t[n],r=t[n-1];n:{e:{let o;t:{i:if(!(e<s)){for(let a=n+2;;){if(s===void 0){if(e<r)break i;return n=t.length,this._cachedIndex=n,this.copySampleValue_(n-1)}if(n===a)break;if(r=s,s=t[++n],e<s)break e}o=t.length;break t}if(!(e>=r)){let a=t[1];e<a&&(n=2,r=a);for(let l=n-2;;){if(r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(n===l)break;if(s=r,r=t[--n-1],e>=r)break e}o=n,n=0;break t}break n}for(;n<o;){let a=n+o>>>1;e<t[a]?o=a:n=a+1}if(s=t[n],r=t[n-1],r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(s===void 0)return n=t.length,this._cachedIndex=n,this.copySampleValue_(n-1)}this._cachedIndex=n,this.intervalChanged_(n,r,s)}return this.interpolate_(n,r,e,s)}getSettings_(){return this.settings||this.DefaultSettings_}copySampleValue_(e){let t=this.resultBuffer,n=this.sampleValues,s=this.valueSize,r=e*s;for(let o=0;o!==s;++o)t[o]=n[r+o];return t}interpolate_(){throw new Error("call to abstract method")}intervalChanged_(){}},Al=class extends or{constructor(e,t,n,s){super(e,t,n,s),this._weightPrev=-0,this._offsetPrev=-0,this._weightNext=-0,this._offsetNext=-0,this.DefaultSettings_={endingStart:au,endingEnd:au}}intervalChanged_(e,t,n){let s=this.parameterPositions,r=e-2,o=e+1,a=s[r],l=s[o];if(a===void 0)switch(this.getSettings_().endingStart){case lu:r=e,a=2*t-n;break;case cu:r=s.length-2,a=t+s[r]-s[r+1];break;default:r=e,a=n}if(l===void 0)switch(this.getSettings_().endingEnd){case lu:o=e,l=2*n-t;break;case cu:o=1,l=n+s[1]-s[0];break;default:o=e-1,l=t}let c=(n-t)*.5,h=this.valueSize;this._weightPrev=c/(t-a),this._weightNext=c/(l-n),this._offsetPrev=r*h,this._offsetNext=o*h}interpolate_(e,t,n,s){let r=this.resultBuffer,o=this.sampleValues,a=this.valueSize,l=e*a,c=l-a,h=this._offsetPrev,u=this._offsetNext,f=this._weightPrev,d=this._weightNext,x=(n-t)/(s-t),g=x*x,p=g*x,m=-f*p+2*f*g-f*x,T=(1+f)*p+(-1.5-2*f)*g+(-.5+f)*x+1,M=(-1-d)*p+(1.5+d)*g+.5*x,y=d*p-d*g;for(let _=0;_!==a;++_)r[_]=m*o[h+_]+T*o[c+_]+M*o[l+_]+y*o[u+_];return r}},Cl=class extends or{constructor(e,t,n,s){super(e,t,n,s)}interpolate_(e,t,n,s){let r=this.resultBuffer,o=this.sampleValues,a=this.valueSize,l=e*a,c=l-a,h=(n-t)/(s-t),u=1-h;for(let f=0;f!==a;++f)r[f]=o[c+f]*u+o[l+f]*h;return r}},Rl=class extends or{constructor(e,t,n,s){super(e,t,n,s)}interpolate_(e){return this.copySampleValue_(e-1)}},ei=class{constructor(e,t,n,s){if(e===void 0)throw new Error("THREE.KeyframeTrack: track name is undefined");if(t===void 0||t.length===0)throw new Error("THREE.KeyframeTrack: no keyframes in track named "+e);this.name=e,this.times=sl(t,this.TimeBufferType),this.values=sl(n,this.ValueBufferType),this.setInterpolation(s||this.DefaultInterpolation)}static toJSON(e){let t=e.constructor,n;if(t.toJSON!==this.toJSON)n=t.toJSON(e);else{n={name:e.name,times:sl(e.times,Array),values:sl(e.values,Array)};let s=e.getInterpolation();s!==e.DefaultInterpolation&&(n.interpolation=s)}return n.type=e.ValueTypeName,n}InterpolantFactoryMethodDiscrete(e){return new Rl(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodLinear(e){return new Cl(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodSmooth(e){return new Al(this.times,this.values,this.getValueSize(),e)}setInterpolation(e){let t;switch(e){case Fo:t=this.InterpolantFactoryMethodDiscrete;break;case hl:t=this.InterpolantFactoryMethodLinear;break;case rl:t=this.InterpolantFactoryMethodSmooth;break}if(t===void 0){let n="unsupported interpolation for "+this.ValueTypeName+" keyframe track named "+this.name;if(this.createInterpolant===void 0)if(e!==this.DefaultInterpolation)this.setInterpolation(this.DefaultInterpolation);else throw new Error(n);return console.warn("THREE.KeyframeTrack:",n),this}return this.createInterpolant=t,this}getInterpolation(){switch(this.createInterpolant){case this.InterpolantFactoryMethodDiscrete:return Fo;case this.InterpolantFactoryMethodLinear:return hl;case this.InterpolantFactoryMethodSmooth:return rl}}getValueSize(){return this.values.length/this.times.length}shift(e){if(e!==0){let t=this.times;for(let n=0,s=t.length;n!==s;++n)t[n]+=e}return this}scale(e){if(e!==1){let t=this.times;for(let n=0,s=t.length;n!==s;++n)t[n]*=e}return this}trim(e,t){let n=this.times,s=n.length,r=0,o=s-1;for(;r!==s&&n[r]<e;)++r;for(;o!==-1&&n[o]>t;)--o;if(++o,r!==0||o!==s){r>=o&&(o=Math.max(o,1),r=o-1);let a=this.getValueSize();this.times=n.slice(r,o),this.values=this.values.slice(r*a,o*a)}return this}validate(){let e=!0,t=this.getValueSize();t-Math.floor(t)!==0&&(console.error("THREE.KeyframeTrack: Invalid value size in track.",this),e=!1);let n=this.times,s=this.values,r=n.length;r===0&&(console.error("THREE.KeyframeTrack: Track is empty.",this),e=!1);let o=null;for(let a=0;a!==r;a++){let l=n[a];if(typeof l=="number"&&isNaN(l)){console.error("THREE.KeyframeTrack: Time is not a valid number.",this,a,l),e=!1;break}if(o!==null&&o>l){console.error("THREE.KeyframeTrack: Out of order keys.",this,a,l,o),e=!1;break}o=l}if(s!==void 0&&fg(s))for(let a=0,l=s.length;a!==l;++a){let c=s[a];if(isNaN(c)){console.error("THREE.KeyframeTrack: Value is not a valid number.",this,a,c),e=!1;break}}return e}optimize(){let e=this.times.slice(),t=this.values.slice(),n=this.getValueSize(),s=this.getInterpolation()===rl,r=e.length-1,o=1;for(let a=1;a<r;++a){let l=!1,c=e[a],h=e[a+1];if(c!==h&&(a!==1||c!==e[0]))if(s)l=!0;else{let u=a*n,f=u-n,d=u+n;for(let x=0;x!==n;++x){let g=t[u+x];if(g!==t[f+x]||g!==t[d+x]){l=!0;break}}}if(l){if(a!==o){e[o]=e[a];let u=a*n,f=o*n;for(let d=0;d!==n;++d)t[f+d]=t[u+d]}++o}}if(r>0){e[o]=e[r];for(let a=r*n,l=o*n,c=0;c!==n;++c)t[l+c]=t[a+c];++o}return o!==e.length?(this.times=e.slice(0,o),this.values=t.slice(0,o*n)):(this.times=e,this.values=t),this}clone(){let e=this.times.slice(),t=this.values.slice(),n=this.constructor,s=new n(this.name,e,t);return s.createInterpolant=this.createInterpolant,s}};ei.prototype.ValueTypeName="";ei.prototype.TimeBufferType=Float32Array;ei.prototype.ValueBufferType=Float32Array;ei.prototype.DefaultInterpolation=hl;var Ns=class extends ei{constructor(e,t,n){super(e,t,n)}};Ns.prototype.ValueTypeName="bool";Ns.prototype.ValueBufferType=Array;Ns.prototype.DefaultInterpolation=Fo;Ns.prototype.InterpolantFactoryMethodLinear=void 0;Ns.prototype.InterpolantFactoryMethodSmooth=void 0;var Pl=class extends ei{constructor(e,t,n,s){super(e,t,n,s)}};Pl.prototype.ValueTypeName="color";var Il=class extends ei{constructor(e,t,n,s){super(e,t,n,s)}};Il.prototype.ValueTypeName="number";var Ll=class extends or{constructor(e,t,n,s){super(e,t,n,s)}interpolate_(e,t,n,s){let r=this.resultBuffer,o=this.sampleValues,a=this.valueSize,l=(n-t)/(s-t),c=e*a;for(let h=c+a;c!==h;c+=4)Yn.slerpFlat(r,0,o,c-a,o,c,l);return r}},sa=class extends ei{constructor(e,t,n,s){super(e,t,n,s)}InterpolantFactoryMethodLinear(e){return new Ll(this.times,this.values,this.getValueSize(),e)}};sa.prototype.ValueTypeName="quaternion";sa.prototype.InterpolantFactoryMethodSmooth=void 0;var Us=class extends ei{constructor(e,t,n){super(e,t,n)}};Us.prototype.ValueTypeName="string";Us.prototype.ValueBufferType=Array;Us.prototype.DefaultInterpolation=Fo;Us.prototype.InterpolantFactoryMethodLinear=void 0;Us.prototype.InterpolantFactoryMethodSmooth=void 0;var Dl=class extends ei{constructor(e,t,n,s){super(e,t,n,s)}};Dl.prototype.ValueTypeName="vector";var Nl=class{constructor(e,t,n){let s=this,r=!1,o=0,a=0,l,c=[];this.onStart=void 0,this.onLoad=e,this.onProgress=t,this.onError=n,this.abortController=new AbortController,this.itemStart=function(h){a++,r===!1&&s.onStart!==void 0&&s.onStart(h,o,a),r=!0},this.itemEnd=function(h){o++,s.onProgress!==void 0&&s.onProgress(h,o,a),o===a&&(r=!1,s.onLoad!==void 0&&s.onLoad())},this.itemError=function(h){s.onError!==void 0&&s.onError(h)},this.resolveURL=function(h){return l?l(h):h},this.setURLModifier=function(h){return l=h,this},this.addHandler=function(h,u){return c.push(h,u),this},this.removeHandler=function(h){let u=c.indexOf(h);return u!==-1&&c.splice(u,2),this},this.getHandler=function(h){for(let u=0,f=c.length;u<f;u+=2){let d=c[u],x=c[u+1];if(d.global&&(d.lastIndex=0),d.test(h))return x}return null},this.abort=function(){return this.abortController.abort(),this.abortController=new AbortController,this}}},hp=new Nl,Ul=class{constructor(e){this.manager=e!==void 0?e:hp,this.crossOrigin="anonymous",this.withCredentials=!1,this.path="",this.resourcePath="",this.requestHeader={}}load(){}loadAsync(e,t){let n=this;return new Promise(function(s,r){n.load(e,s,t,r)})}parse(){}setCrossOrigin(e){return this.crossOrigin=e,this}setWithCredentials(e){return this.withCredentials=e,this}setPath(e){return this.path=e,this}setResourcePath(e){return this.resourcePath=e,this}setRequestHeader(e){return this.requestHeader=e,this}abort(){return this}};Ul.DEFAULT_MATERIAL_NAME="__DEFAULT";var eo=class extends nn{constructor(e,t=1){super(),this.isLight=!0,this.type="Light",this.color=new We(e),this.intensity=t}dispose(){}copy(e,t){return super.copy(e,t),this.color.copy(e.color),this.intensity=e.intensity,this}toJSON(e){let t=super.toJSON(e);return t.object.color=this.color.getHex(),t.object.intensity=this.intensity,this.groundColor!==void 0&&(t.object.groundColor=this.groundColor.getHex()),this.distance!==void 0&&(t.object.distance=this.distance),this.angle!==void 0&&(t.object.angle=this.angle),this.decay!==void 0&&(t.object.decay=this.decay),this.penumbra!==void 0&&(t.object.penumbra=this.penumbra),this.shadow!==void 0&&(t.object.shadow=this.shadow.toJSON()),this.target!==void 0&&(t.object.target=this.target.uuid),t}},ra=class extends eo{constructor(e,t,n){super(e,n),this.isHemisphereLight=!0,this.type="HemisphereLight",this.position.copy(nn.DEFAULT_UP),this.updateMatrix(),this.groundColor=new We(t)}copy(e,t){return super.copy(e,t),this.groundColor.copy(e.groundColor),this}},ru=new Et,wd=new D,Ed=new D,Fl=class{constructor(e){this.camera=e,this.intensity=1,this.bias=0,this.normalBias=0,this.radius=1,this.blurSamples=8,this.mapSize=new qe(512,512),this.mapType=Ai,this.map=null,this.mapPass=null,this.matrix=new Et,this.autoUpdate=!0,this.needsUpdate=!1,this._frustum=new jr,this._frameExtents=new qe(1,1),this._viewportCount=1,this._viewports=[new Wt(0,0,1,1)]}getViewportCount(){return this._viewportCount}getFrustum(){return this._frustum}updateMatrices(e){let t=this.camera,n=this.matrix;wd.setFromMatrixPosition(e.matrixWorld),t.position.copy(wd),Ed.setFromMatrixPosition(e.target.matrixWorld),t.lookAt(Ed),t.updateMatrixWorld(),ru.multiplyMatrices(t.projectionMatrix,t.matrixWorldInverse),this._frustum.setFromProjectionMatrix(ru,t.coordinateSystem,t.reversedDepth),t.reversedDepth?n.set(.5,0,0,.5,0,.5,0,.5,0,0,1,0,0,0,0,1):n.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1),n.multiply(ru)}getViewport(e){return this._viewports[e]}getFrameExtents(){return this._frameExtents}dispose(){this.map&&this.map.dispose(),this.mapPass&&this.mapPass.dispose()}copy(e){return this.camera=e.camera.clone(),this.intensity=e.intensity,this.bias=e.bias,this.radius=e.radius,this.autoUpdate=e.autoUpdate,this.needsUpdate=e.needsUpdate,this.normalBias=e.normalBias,this.blurSamples=e.blurSamples,this.mapSize.copy(e.mapSize),this}clone(){return new this.constructor().copy(this)}toJSON(){let e={};return this.intensity!==1&&(e.intensity=this.intensity),this.bias!==0&&(e.bias=this.bias),this.normalBias!==0&&(e.normalBias=this.normalBias),this.radius!==1&&(e.radius=this.radius),(this.mapSize.x!==512||this.mapSize.y!==512)&&(e.mapSize=this.mapSize.toArray()),e.camera=this.camera.toJSON(!1).object,delete e.camera.matrix,e}};var Td=new Et,Do=new D,ou=new D,fu=class extends Fl{constructor(){super(new Mn(90,1,.5,500)),this.isPointLightShadow=!0,this._frameExtents=new qe(4,2),this._viewportCount=6,this._viewports=[new Wt(2,1,1,1),new Wt(0,1,1,1),new Wt(3,1,1,1),new Wt(1,1,1,1),new Wt(3,0,1,1),new Wt(1,0,1,1)],this._cubeDirections=[new D(1,0,0),new D(-1,0,0),new D(0,0,1),new D(0,0,-1),new D(0,1,0),new D(0,-1,0)],this._cubeUps=[new D(0,1,0),new D(0,1,0),new D(0,1,0),new D(0,1,0),new D(0,0,1),new D(0,0,-1)]}updateMatrices(e,t=0){let n=this.camera,s=this.matrix,r=e.distance||n.far;r!==n.far&&(n.far=r,n.updateProjectionMatrix()),Do.setFromMatrixPosition(e.matrixWorld),n.position.copy(Do),ou.copy(n.position),ou.add(this._cubeDirections[t]),n.up.copy(this._cubeUps[t]),n.lookAt(ou),n.updateMatrixWorld(),s.makeTranslation(-Do.x,-Do.y,-Do.z),Td.multiplyMatrices(n.projectionMatrix,n.matrixWorldInverse),this._frustum.setFromProjectionMatrix(Td,n.coordinateSystem,n.reversedDepth)}},oa=class extends eo{constructor(e,t,n=0,s=2){super(e,t),this.isPointLight=!0,this.type="PointLight",this.distance=n,this.decay=s,this.shadow=new fu}get power(){return this.intensity*4*Math.PI}set power(e){this.intensity=e/(4*Math.PI)}dispose(){this.shadow.dispose()}copy(e,t){return super.copy(e,t),this.distance=e.distance,this.decay=e.decay,this.shadow=e.shadow.clone(),this}},ar=class extends Wo{constructor(e=-1,t=1,n=1,s=-1,r=.1,o=2e3){super(),this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=e,this.right=t,this.top=n,this.bottom=s,this.near=r,this.far=o,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.left=e.left,this.right=e.right,this.top=e.top,this.bottom=e.bottom,this.near=e.near,this.far=e.far,this.zoom=e.zoom,this.view=e.view===null?null:Object.assign({},e.view),this}setViewOffset(e,t,n,s,r,o){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=n,this.view.offsetY=s,this.view.width=r,this.view.height=o,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let e=(this.right-this.left)/(2*this.zoom),t=(this.top-this.bottom)/(2*this.zoom),n=(this.right+this.left)/2,s=(this.top+this.bottom)/2,r=n-e,o=n+e,a=s+t,l=s-t;if(this.view!==null&&this.view.enabled){let c=(this.right-this.left)/this.view.fullWidth/this.zoom,h=(this.top-this.bottom)/this.view.fullHeight/this.zoom;r+=c*this.view.offsetX,o=r+c*this.view.width,a-=h*this.view.offsetY,l=a-h*this.view.height}this.projectionMatrix.makeOrthographic(r,o,a,l,this.near,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){let t=super.toJSON(e);return t.object.zoom=this.zoom,t.object.left=this.left,t.object.right=this.right,t.object.top=this.top,t.object.bottom=this.bottom,t.object.near=this.near,t.object.far=this.far,this.view!==null&&(t.object.view=Object.assign({},this.view)),t}},du=class extends Fl{constructor(){super(new ar(-5,5,5,-5,.5,500)),this.isDirectionalLightShadow=!0}},to=class extends eo{constructor(e,t){super(e,t),this.isDirectionalLight=!0,this.type="DirectionalLight",this.position.copy(nn.DEFAULT_UP),this.updateMatrix(),this.target=new nn,this.shadow=new du}dispose(){this.shadow.dispose()}copy(e){return super.copy(e),this.target=e.target.clone(),this.shadow=e.shadow.clone(),this}};var Ol=class extends Mn{constructor(e=[]){super(),this.isArrayCamera=!0,this.isMultiViewCamera=!1,this.cameras=e}},aa=class{constructor(e=!0){this.autoStart=e,this.startTime=0,this.oldTime=0,this.elapsedTime=0,this.running=!1}start(){this.startTime=performance.now(),this.oldTime=this.startTime,this.elapsedTime=0,this.running=!0}stop(){this.getElapsedTime(),this.running=!1,this.autoStart=!1}getElapsedTime(){return this.getDelta(),this.elapsedTime}getDelta(){let e=0;if(this.autoStart&&!this.running)return this.start(),0;if(this.running){let t=performance.now();e=(t-this.oldTime)/1e3,this.oldTime=t,this.elapsedTime+=e}return e}};var Du="\\[\\]\\.:\\/",dg=new RegExp("["+Du+"]","g"),Nu="[^"+Du+"]",pg="[^"+Du.replace("\\.","")+"]",mg=/((?:WC+[\/:])*)/.source.replace("WC",Nu),gg=/(WCOD+)?/.source.replace("WCOD",pg),xg=/(?:\.(WC+)(?:\[(.+)\])?)?/.source.replace("WC",Nu),yg=/\.(WC+)(?:\[(.+)\])?/.source.replace("WC",Nu),vg=new RegExp("^"+mg+gg+xg+yg+"$"),_g=["material","materials","bones","map"],pu=class{constructor(e,t,n){let s=n||Zt.parseTrackName(t);this._targetGroup=e,this._bindings=e.subscribe_(t,s)}getValue(e,t){this.bind();let n=this._targetGroup.nCachedObjects_,s=this._bindings[n];s!==void 0&&s.getValue(e,t)}setValue(e,t){let n=this._bindings;for(let s=this._targetGroup.nCachedObjects_,r=n.length;s!==r;++s)n[s].setValue(e,t)}bind(){let e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,n=e.length;t!==n;++t)e[t].bind()}unbind(){let e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,n=e.length;t!==n;++t)e[t].unbind()}},Zt=class i{constructor(e,t,n){this.path=t,this.parsedPath=n||i.parseTrackName(t),this.node=i.findNode(e,this.parsedPath.nodeName),this.rootNode=e,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}static create(e,t,n){return e&&e.isAnimationObjectGroup?new i.Composite(e,t,n):new i(e,t,n)}static sanitizeNodeName(e){return e.replace(/\s/g,"_").replace(dg,"")}static parseTrackName(e){let t=vg.exec(e);if(t===null)throw new Error("PropertyBinding: Cannot parse trackName: "+e);let n={nodeName:t[2],objectName:t[3],objectIndex:t[4],propertyName:t[5],propertyIndex:t[6]},s=n.nodeName&&n.nodeName.lastIndexOf(".");if(s!==void 0&&s!==-1){let r=n.nodeName.substring(s+1);_g.indexOf(r)!==-1&&(n.nodeName=n.nodeName.substring(0,s),n.objectName=r)}if(n.propertyName===null||n.propertyName.length===0)throw new Error("PropertyBinding: can not parse propertyName from trackName: "+e);return n}static findNode(e,t){if(t===void 0||t===""||t==="."||t===-1||t===e.name||t===e.uuid)return e;if(e.skeleton){let n=e.skeleton.getBoneByName(t);if(n!==void 0)return n}if(e.children){let n=function(r){for(let o=0;o<r.length;o++){let a=r[o];if(a.name===t||a.uuid===t)return a;let l=n(a.children);if(l)return l}return null},s=n(e.children);if(s)return s}return null}_getValue_unavailable(){}_setValue_unavailable(){}_getValue_direct(e,t){e[t]=this.targetObject[this.propertyName]}_getValue_array(e,t){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)e[t++]=n[s]}_getValue_arrayElement(e,t){e[t]=this.resolvedProperty[this.propertyIndex]}_getValue_toArray(e,t){this.resolvedProperty.toArray(e,t)}_setValue_direct(e,t){this.targetObject[this.propertyName]=e[t]}_setValue_direct_setNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.needsUpdate=!0}_setValue_direct_setMatrixWorldNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_array(e,t){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)n[s]=e[t++]}_setValue_array_setNeedsUpdate(e,t){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)n[s]=e[t++];this.targetObject.needsUpdate=!0}_setValue_array_setMatrixWorldNeedsUpdate(e,t){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)n[s]=e[t++];this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_arrayElement(e,t){this.resolvedProperty[this.propertyIndex]=e[t]}_setValue_arrayElement_setNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.needsUpdate=!0}_setValue_arrayElement_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_fromArray(e,t){this.resolvedProperty.fromArray(e,t)}_setValue_fromArray_setNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.needsUpdate=!0}_setValue_fromArray_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.matrixWorldNeedsUpdate=!0}_getValue_unbound(e,t){this.bind(),this.getValue(e,t)}_setValue_unbound(e,t){this.bind(),this.setValue(e,t)}bind(){let e=this.node,t=this.parsedPath,n=t.objectName,s=t.propertyName,r=t.propertyIndex;if(e||(e=i.findNode(this.rootNode,t.nodeName),this.node=e),this.getValue=this._getValue_unavailable,this.setValue=this._setValue_unavailable,!e){console.warn("THREE.PropertyBinding: No target node found for track: "+this.path+".");return}if(n){let c=t.objectIndex;switch(n){case"materials":if(!e.material){console.error("THREE.PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!e.material.materials){console.error("THREE.PropertyBinding: Can not bind to material.materials as node.material does not have a materials array.",this);return}e=e.material.materials;break;case"bones":if(!e.skeleton){console.error("THREE.PropertyBinding: Can not bind to bones as node does not have a skeleton.",this);return}e=e.skeleton.bones;for(let h=0;h<e.length;h++)if(e[h].name===c){c=h;break}break;case"map":if("map"in e){e=e.map;break}if(!e.material){console.error("THREE.PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!e.material.map){console.error("THREE.PropertyBinding: Can not bind to material.map as node.material does not have a map.",this);return}e=e.material.map;break;default:if(e[n]===void 0){console.error("THREE.PropertyBinding: Can not bind to objectName of node undefined.",this);return}e=e[n]}if(c!==void 0){if(e[c]===void 0){console.error("THREE.PropertyBinding: Trying to bind to objectIndex of objectName, but is undefined.",this,e);return}e=e[c]}}let o=e[s];if(o===void 0){let c=t.nodeName;console.error("THREE.PropertyBinding: Trying to update property for track: "+c+"."+s+" but it wasn't found.",e);return}let a=this.Versioning.None;this.targetObject=e,e.isMaterial===!0?a=this.Versioning.NeedsUpdate:e.isObject3D===!0&&(a=this.Versioning.MatrixWorldNeedsUpdate);let l=this.BindingType.Direct;if(r!==void 0){if(s==="morphTargetInfluences"){if(!e.geometry){console.error("THREE.PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.",this);return}if(!e.geometry.morphAttributes){console.error("THREE.PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.morphAttributes.",this);return}e.morphTargetDictionary[r]!==void 0&&(r=e.morphTargetDictionary[r])}l=this.BindingType.ArrayElement,this.resolvedProperty=o,this.propertyIndex=r}else o.fromArray!==void 0&&o.toArray!==void 0?(l=this.BindingType.HasFromToArray,this.resolvedProperty=o):Array.isArray(o)?(l=this.BindingType.EntireArray,this.resolvedProperty=o):this.propertyName=s;this.getValue=this.GetterByBindingType[l],this.setValue=this.SetterByBindingTypeAndVersioning[l][a]}unbind(){this.node=null,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}};Zt.Composite=pu;Zt.prototype.BindingType={Direct:0,EntireArray:1,ArrayElement:2,HasFromToArray:3};Zt.prototype.Versioning={None:0,NeedsUpdate:1,MatrixWorldNeedsUpdate:2};Zt.prototype.GetterByBindingType=[Zt.prototype._getValue_direct,Zt.prototype._getValue_array,Zt.prototype._getValue_arrayElement,Zt.prototype._getValue_toArray];Zt.prototype.SetterByBindingTypeAndVersioning=[[Zt.prototype._setValue_direct,Zt.prototype._setValue_direct_setNeedsUpdate,Zt.prototype._setValue_direct_setMatrixWorldNeedsUpdate],[Zt.prototype._setValue_array,Zt.prototype._setValue_array_setNeedsUpdate,Zt.prototype._setValue_array_setMatrixWorldNeedsUpdate],[Zt.prototype._setValue_arrayElement,Zt.prototype._setValue_arrayElement_setNeedsUpdate,Zt.prototype._setValue_arrayElement_setMatrixWorldNeedsUpdate],[Zt.prototype._setValue_fromArray,Zt.prototype._setValue_fromArray_setNeedsUpdate,Zt.prototype._setValue_fromArray_setMatrixWorldNeedsUpdate]];var Db=new Float32Array(1);var no=class{constructor(e=1,t=0,n=0){this.radius=e,this.phi=t,this.theta=n}set(e,t,n){return this.radius=e,this.phi=t,this.theta=n,this}copy(e){return this.radius=e.radius,this.phi=e.phi,this.theta=e.theta,this}makeSafe(){return this.phi=xt(this.phi,1e-6,Math.PI-1e-6),this}setFromVector3(e){return this.setFromCartesianCoords(e.x,e.y,e.z)}setFromCartesianCoords(e,t,n){return this.radius=Math.sqrt(e*e+t*t+n*n),this.radius===0?(this.theta=0,this.phi=0):(this.theta=Math.atan2(e,n),this.phi=Math.acos(xt(t/this.radius,-1,1))),this}clone(){return new this.constructor().copy(this)}};var la=class extends Oi{constructor(e,t=null){super(),this.object=e,this.domElement=t,this.enabled=!0,this.state=-1,this.keys={},this.mouseButtons={LEFT:null,MIDDLE:null,RIGHT:null},this.touches={ONE:null,TWO:null}}connect(e){if(e===void 0){console.warn("THREE.Controls: connect() now requires an element.");return}this.domElement!==null&&this.disconnect(),this.domElement=e}disconnect(){}dispose(){}update(){}};function Uu(i,e,t,n){let s=Mg(n);switch(t){case wu:return i*e;case rc:return i*e/s.components*s.byteLength;case oc:return i*e/s.components*s.byteLength;case Tu:return i*e*2/s.components*s.byteLength;case ac:return i*e*2/s.components*s.byteLength;case Eu:return i*e*3/s.components*s.byteLength;case mi:return i*e*4/s.components*s.byteLength;case lc:return i*e*4/s.components*s.byteLength;case ua:case fa:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*8;case da:case pa:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*16;case hc:case fc:return Math.max(i,16)*Math.max(e,8)/4;case cc:case uc:return Math.max(i,8)*Math.max(e,8)/2;case dc:case pc:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*8;case mc:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*16;case gc:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*16;case xc:return Math.floor((i+4)/5)*Math.floor((e+3)/4)*16;case yc:return Math.floor((i+4)/5)*Math.floor((e+4)/5)*16;case vc:return Math.floor((i+5)/6)*Math.floor((e+4)/5)*16;case _c:return Math.floor((i+5)/6)*Math.floor((e+5)/6)*16;case Mc:return Math.floor((i+7)/8)*Math.floor((e+4)/5)*16;case bc:return Math.floor((i+7)/8)*Math.floor((e+5)/6)*16;case Sc:return Math.floor((i+7)/8)*Math.floor((e+7)/8)*16;case wc:return Math.floor((i+9)/10)*Math.floor((e+4)/5)*16;case Ec:return Math.floor((i+9)/10)*Math.floor((e+5)/6)*16;case Tc:return Math.floor((i+9)/10)*Math.floor((e+7)/8)*16;case Ac:return Math.floor((i+9)/10)*Math.floor((e+9)/10)*16;case Cc:return Math.floor((i+11)/12)*Math.floor((e+9)/10)*16;case Rc:return Math.floor((i+11)/12)*Math.floor((e+11)/12)*16;case Pc:case Ic:case Lc:return Math.ceil(i/4)*Math.ceil(e/4)*16;case Dc:case Nc:return Math.ceil(i/4)*Math.ceil(e/4)*8;case Uc:case Fc:return Math.ceil(i/4)*Math.ceil(e/4)*16}throw new Error(`Unable to determine texture byte length for ${t} format.`)}function Mg(i){switch(i){case Ai:case _u:return{byteLength:1,components:1};case so:case Mu:case wn:return{byteLength:2,components:1};case ic:case sc:return{byteLength:2,components:4};case zs:case nc:case Ci:return{byteLength:4,components:1};case bu:case Su:return{byteLength:4,components:3}}throw new Error(`Unknown texture type ${i}.`)}typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:"180"}}));typeof window<"u"&&(window.__THREE__?console.warn("WARNING: Multiple instances of Three.js being imported."):window.__THREE__="180");function Np(){let i=null,e=!1,t=null,n=null;function s(r,o){t(r,o),n=i.requestAnimationFrame(s)}return{start:function(){e!==!0&&t!==null&&(n=i.requestAnimationFrame(s),e=!0)},stop:function(){i.cancelAnimationFrame(n),e=!1},setAnimationLoop:function(r){t=r},setContext:function(r){i=r}}}function Sg(i){let e=new WeakMap;function t(a,l){let c=a.array,h=a.usage,u=c.byteLength,f=i.createBuffer();i.bindBuffer(l,f),i.bufferData(l,c,h),a.onUploadCallback();let d;if(c instanceof Float32Array)d=i.FLOAT;else if(typeof Float16Array<"u"&&c instanceof Float16Array)d=i.HALF_FLOAT;else if(c instanceof Uint16Array)a.isFloat16BufferAttribute?d=i.HALF_FLOAT:d=i.UNSIGNED_SHORT;else if(c instanceof Int16Array)d=i.SHORT;else if(c instanceof Uint32Array)d=i.UNSIGNED_INT;else if(c instanceof Int32Array)d=i.INT;else if(c instanceof Int8Array)d=i.BYTE;else if(c instanceof Uint8Array)d=i.UNSIGNED_BYTE;else if(c instanceof Uint8ClampedArray)d=i.UNSIGNED_BYTE;else throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+c);return{buffer:f,type:d,bytesPerElement:c.BYTES_PER_ELEMENT,version:a.version,size:u}}function n(a,l,c){let h=l.array,u=l.updateRanges;if(i.bindBuffer(c,a),u.length===0)i.bufferSubData(c,0,h);else{u.sort((d,x)=>d.start-x.start);let f=0;for(let d=1;d<u.length;d++){let x=u[f],g=u[d];g.start<=x.start+x.count+1?x.count=Math.max(x.count,g.start+g.count-x.start):(++f,u[f]=g)}u.length=f+1;for(let d=0,x=u.length;d<x;d++){let g=u[d];i.bufferSubData(c,g.start*h.BYTES_PER_ELEMENT,h,g.start,g.count)}l.clearUpdateRanges()}l.onUploadCallback()}function s(a){return a.isInterleavedBufferAttribute&&(a=a.data),e.get(a)}function r(a){a.isInterleavedBufferAttribute&&(a=a.data);let l=e.get(a);l&&(i.deleteBuffer(l.buffer),e.delete(a))}function o(a,l){if(a.isInterleavedBufferAttribute&&(a=a.data),a.isGLBufferAttribute){let h=e.get(a);(!h||h.version<a.version)&&e.set(a,{buffer:a.buffer,type:a.type,bytesPerElement:a.elementSize,version:a.version});return}let c=e.get(a);if(c===void 0)e.set(a,t(a,l));else if(c.version<a.version){if(c.size!==a.array.byteLength)throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");n(c.buffer,a,l),c.version=a.version}}return{get:s,remove:r,update:o}}var wg=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,Eg=`#ifdef USE_ALPHAHASH
	const float ALPHA_HASH_SCALE = 0.05;
	float hash2D( vec2 value ) {
		return fract( 1.0e4 * sin( 17.0 * value.x + 0.1 * value.y ) * ( 0.1 + abs( sin( 13.0 * value.y + value.x ) ) ) );
	}
	float hash3D( vec3 value ) {
		return hash2D( vec2( hash2D( value.xy ), value.z ) );
	}
	float getAlphaHashThreshold( vec3 position ) {
		float maxDeriv = max(
			length( dFdx( position.xyz ) ),
			length( dFdy( position.xyz ) )
		);
		float pixScale = 1.0 / ( ALPHA_HASH_SCALE * maxDeriv );
		vec2 pixScales = vec2(
			exp2( floor( log2( pixScale ) ) ),
			exp2( ceil( log2( pixScale ) ) )
		);
		vec2 alpha = vec2(
			hash3D( floor( pixScales.x * position.xyz ) ),
			hash3D( floor( pixScales.y * position.xyz ) )
		);
		float lerpFactor = fract( log2( pixScale ) );
		float x = ( 1.0 - lerpFactor ) * alpha.x + lerpFactor * alpha.y;
		float a = min( lerpFactor, 1.0 - lerpFactor );
		vec3 cases = vec3(
			x * x / ( 2.0 * a * ( 1.0 - a ) ),
			( x - 0.5 * a ) / ( 1.0 - a ),
			1.0 - ( ( 1.0 - x ) * ( 1.0 - x ) / ( 2.0 * a * ( 1.0 - a ) ) )
		);
		float threshold = ( x < ( 1.0 - a ) )
			? ( ( x < a ) ? cases.x : cases.y )
			: cases.z;
		return clamp( threshold , 1.0e-6, 1.0 );
	}
#endif`,Tg=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,Ag=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,Cg=`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,Rg=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,Pg=`#ifdef USE_AOMAP
	float ambientOcclusion = ( texture2D( aoMap, vAoMapUv ).r - 1.0 ) * aoMapIntensity + 1.0;
	reflectedLight.indirectDiffuse *= ambientOcclusion;
	#if defined( USE_CLEARCOAT ) 
		clearcoatSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_SHEEN ) 
		sheenSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_ENVMAP ) && defined( STANDARD )
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		reflectedLight.indirectSpecular *= computeSpecularOcclusion( dotNV, ambientOcclusion, material.roughness );
	#endif
#endif`,Ig=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,Lg=`#ifdef USE_BATCHING
	#if ! defined( GL_ANGLE_multi_draw )
	#define gl_DrawID _gl_DrawID
	uniform int _gl_DrawID;
	#endif
	uniform highp sampler2D batchingTexture;
	uniform highp usampler2D batchingIdTexture;
	mat4 getBatchingMatrix( const in float i ) {
		int size = textureSize( batchingTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( batchingTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( batchingTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( batchingTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( batchingTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
	float getIndirectIndex( const in int i ) {
		int size = textureSize( batchingIdTexture, 0 ).x;
		int x = i % size;
		int y = i / size;
		return float( texelFetch( batchingIdTexture, ivec2( x, y ), 0 ).r );
	}
#endif
#ifdef USE_BATCHING_COLOR
	uniform sampler2D batchingColorTexture;
	vec3 getBatchingColor( const in float i ) {
		int size = textureSize( batchingColorTexture, 0 ).x;
		int j = int( i );
		int x = j % size;
		int y = j / size;
		return texelFetch( batchingColorTexture, ivec2( x, y ), 0 ).rgb;
	}
#endif`,Dg=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,Ng=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,Ug=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,Fg=`float G_BlinnPhong_Implicit( ) {
	return 0.25;
}
float D_BlinnPhong( const in float shininess, const in float dotNH ) {
	return RECIPROCAL_PI * ( shininess * 0.5 + 1.0 ) * pow( dotNH, shininess );
}
vec3 BRDF_BlinnPhong( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 specularColor, const in float shininess ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( specularColor, 1.0, dotVH );
	float G = G_BlinnPhong_Implicit( );
	float D = D_BlinnPhong( shininess, dotNH );
	return F * ( G * D );
} // validated`,Og=`#ifdef USE_IRIDESCENCE
	const mat3 XYZ_TO_REC709 = mat3(
		 3.2404542, -0.9692660,  0.0556434,
		-1.5371385,  1.8760108, -0.2040259,
		-0.4985314,  0.0415560,  1.0572252
	);
	vec3 Fresnel0ToIor( vec3 fresnel0 ) {
		vec3 sqrtF0 = sqrt( fresnel0 );
		return ( vec3( 1.0 ) + sqrtF0 ) / ( vec3( 1.0 ) - sqrtF0 );
	}
	vec3 IorToFresnel0( vec3 transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - vec3( incidentIor ) ) / ( transmittedIor + vec3( incidentIor ) ) );
	}
	float IorToFresnel0( float transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - incidentIor ) / ( transmittedIor + incidentIor ));
	}
	vec3 evalSensitivity( float OPD, vec3 shift ) {
		float phase = 2.0 * PI * OPD * 1.0e-9;
		vec3 val = vec3( 5.4856e-13, 4.4201e-13, 5.2481e-13 );
		vec3 pos = vec3( 1.6810e+06, 1.7953e+06, 2.2084e+06 );
		vec3 var = vec3( 4.3278e+09, 9.3046e+09, 6.6121e+09 );
		vec3 xyz = val * sqrt( 2.0 * PI * var ) * cos( pos * phase + shift ) * exp( - pow2( phase ) * var );
		xyz.x += 9.7470e-14 * sqrt( 2.0 * PI * 4.5282e+09 ) * cos( 2.2399e+06 * phase + shift[ 0 ] ) * exp( - 4.5282e+09 * pow2( phase ) );
		xyz /= 1.0685e-7;
		vec3 rgb = XYZ_TO_REC709 * xyz;
		return rgb;
	}
	vec3 evalIridescence( float outsideIOR, float eta2, float cosTheta1, float thinFilmThickness, vec3 baseF0 ) {
		vec3 I;
		float iridescenceIOR = mix( outsideIOR, eta2, smoothstep( 0.0, 0.03, thinFilmThickness ) );
		float sinTheta2Sq = pow2( outsideIOR / iridescenceIOR ) * ( 1.0 - pow2( cosTheta1 ) );
		float cosTheta2Sq = 1.0 - sinTheta2Sq;
		if ( cosTheta2Sq < 0.0 ) {
			return vec3( 1.0 );
		}
		float cosTheta2 = sqrt( cosTheta2Sq );
		float R0 = IorToFresnel0( iridescenceIOR, outsideIOR );
		float R12 = F_Schlick( R0, 1.0, cosTheta1 );
		float T121 = 1.0 - R12;
		float phi12 = 0.0;
		if ( iridescenceIOR < outsideIOR ) phi12 = PI;
		float phi21 = PI - phi12;
		vec3 baseIOR = Fresnel0ToIor( clamp( baseF0, 0.0, 0.9999 ) );		vec3 R1 = IorToFresnel0( baseIOR, iridescenceIOR );
		vec3 R23 = F_Schlick( R1, 1.0, cosTheta2 );
		vec3 phi23 = vec3( 0.0 );
		if ( baseIOR[ 0 ] < iridescenceIOR ) phi23[ 0 ] = PI;
		if ( baseIOR[ 1 ] < iridescenceIOR ) phi23[ 1 ] = PI;
		if ( baseIOR[ 2 ] < iridescenceIOR ) phi23[ 2 ] = PI;
		float OPD = 2.0 * iridescenceIOR * thinFilmThickness * cosTheta2;
		vec3 phi = vec3( phi21 ) + phi23;
		vec3 R123 = clamp( R12 * R23, 1e-5, 0.9999 );
		vec3 r123 = sqrt( R123 );
		vec3 Rs = pow2( T121 ) * R23 / ( vec3( 1.0 ) - R123 );
		vec3 C0 = R12 + Rs;
		I = C0;
		vec3 Cm = Rs - T121;
		for ( int m = 1; m <= 2; ++ m ) {
			Cm *= r123;
			vec3 Sm = 2.0 * evalSensitivity( float( m ) * OPD, float( m ) * phi );
			I += Cm * Sm;
		}
		return max( I, vec3( 0.0 ) );
	}
#endif`,zg=`#ifdef USE_BUMPMAP
	uniform sampler2D bumpMap;
	uniform float bumpScale;
	vec2 dHdxy_fwd() {
		vec2 dSTdx = dFdx( vBumpMapUv );
		vec2 dSTdy = dFdy( vBumpMapUv );
		float Hll = bumpScale * texture2D( bumpMap, vBumpMapUv ).x;
		float dBx = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdx ).x - Hll;
		float dBy = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdy ).x - Hll;
		return vec2( dBx, dBy );
	}
	vec3 perturbNormalArb( vec3 surf_pos, vec3 surf_norm, vec2 dHdxy, float faceDirection ) {
		vec3 vSigmaX = normalize( dFdx( surf_pos.xyz ) );
		vec3 vSigmaY = normalize( dFdy( surf_pos.xyz ) );
		vec3 vN = surf_norm;
		vec3 R1 = cross( vSigmaY, vN );
		vec3 R2 = cross( vN, vSigmaX );
		float fDet = dot( vSigmaX, R1 ) * faceDirection;
		vec3 vGrad = sign( fDet ) * ( dHdxy.x * R1 + dHdxy.y * R2 );
		return normalize( abs( fDet ) * surf_norm - vGrad );
	}
#endif`,Bg=`#if NUM_CLIPPING_PLANES > 0
	vec4 plane;
	#ifdef ALPHA_TO_COVERAGE
		float distanceToPlane, distanceGradient;
		float clipOpacity = 1.0;
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
			distanceGradient = fwidth( distanceToPlane ) / 2.0;
			clipOpacity *= smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			if ( clipOpacity == 0.0 ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			float unionClipOpacity = 1.0;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
				distanceGradient = fwidth( distanceToPlane ) / 2.0;
				unionClipOpacity *= 1.0 - smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			}
			#pragma unroll_loop_end
			clipOpacity *= 1.0 - unionClipOpacity;
		#endif
		diffuseColor.a *= clipOpacity;
		if ( diffuseColor.a == 0.0 ) discard;
	#else
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			if ( dot( vClipPosition, plane.xyz ) > plane.w ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			bool clipped = true;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				clipped = ( dot( vClipPosition, plane.xyz ) > plane.w ) && clipped;
			}
			#pragma unroll_loop_end
			if ( clipped ) discard;
		#endif
	#endif
#endif`,kg=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,Hg=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,Vg=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,Gg=`#if defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#elif defined( USE_COLOR )
	diffuseColor.rgb *= vColor;
#endif`,Wg=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR )
	varying vec3 vColor;
#endif`,Xg=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec3 vColor;
#endif`,Yg=`#if defined( USE_COLOR_ALPHA )
	vColor = vec4( 1.0 );
#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	vColor = vec3( 1.0 );
#endif
#ifdef USE_COLOR
	vColor *= color;
#endif
#ifdef USE_INSTANCING_COLOR
	vColor.xyz *= instanceColor.xyz;
#endif
#ifdef USE_BATCHING_COLOR
	vec3 batchingColor = getBatchingColor( getIndirectIndex( gl_DrawID ) );
	vColor.xyz *= batchingColor.xyz;
#endif`,qg=`#define PI 3.141592653589793
#define PI2 6.283185307179586
#define PI_HALF 1.5707963267948966
#define RECIPROCAL_PI 0.3183098861837907
#define RECIPROCAL_PI2 0.15915494309189535
#define EPSILON 1e-6
#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
#define whiteComplement( a ) ( 1.0 - saturate( a ) )
float pow2( const in float x ) { return x*x; }
vec3 pow2( const in vec3 x ) { return x*x; }
float pow3( const in float x ) { return x*x*x; }
float pow4( const in float x ) { float x2 = x*x; return x2*x2; }
float max3( const in vec3 v ) { return max( max( v.x, v.y ), v.z ); }
float average( const in vec3 v ) { return dot( v, vec3( 0.3333333 ) ); }
highp float rand( const in vec2 uv ) {
	const highp float a = 12.9898, b = 78.233, c = 43758.5453;
	highp float dt = dot( uv.xy, vec2( a,b ) ), sn = mod( dt, PI );
	return fract( sin( sn ) * c );
}
#ifdef HIGH_PRECISION
	float precisionSafeLength( vec3 v ) { return length( v ); }
#else
	float precisionSafeLength( vec3 v ) {
		float maxComponent = max3( abs( v ) );
		return length( v / maxComponent ) * maxComponent;
	}
#endif
struct IncidentLight {
	vec3 color;
	vec3 direction;
	bool visible;
};
struct ReflectedLight {
	vec3 directDiffuse;
	vec3 directSpecular;
	vec3 indirectDiffuse;
	vec3 indirectSpecular;
};
#ifdef USE_ALPHAHASH
	varying vec3 vPosition;
#endif
vec3 transformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );
}
vec3 inverseTransformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( vec4( dir, 0.0 ) * matrix ).xyz );
}
mat3 transposeMat3( const in mat3 m ) {
	mat3 tmp;
	tmp[ 0 ] = vec3( m[ 0 ].x, m[ 1 ].x, m[ 2 ].x );
	tmp[ 1 ] = vec3( m[ 0 ].y, m[ 1 ].y, m[ 2 ].y );
	tmp[ 2 ] = vec3( m[ 0 ].z, m[ 1 ].z, m[ 2 ].z );
	return tmp;
}
bool isPerspectiveMatrix( mat4 m ) {
	return m[ 2 ][ 3 ] == - 1.0;
}
vec2 equirectUv( in vec3 dir ) {
	float u = atan( dir.z, dir.x ) * RECIPROCAL_PI2 + 0.5;
	float v = asin( clamp( dir.y, - 1.0, 1.0 ) ) * RECIPROCAL_PI + 0.5;
	return vec2( u, v );
}
vec3 BRDF_Lambert( const in vec3 diffuseColor ) {
	return RECIPROCAL_PI * diffuseColor;
}
vec3 F_Schlick( const in vec3 f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
}
float F_Schlick( const in float f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
} // validated`,Zg=`#ifdef ENVMAP_TYPE_CUBE_UV
	#define cubeUV_minMipLevel 4.0
	#define cubeUV_minTileSize 16.0
	float getFace( vec3 direction ) {
		vec3 absDirection = abs( direction );
		float face = - 1.0;
		if ( absDirection.x > absDirection.z ) {
			if ( absDirection.x > absDirection.y )
				face = direction.x > 0.0 ? 0.0 : 3.0;
			else
				face = direction.y > 0.0 ? 1.0 : 4.0;
		} else {
			if ( absDirection.z > absDirection.y )
				face = direction.z > 0.0 ? 2.0 : 5.0;
			else
				face = direction.y > 0.0 ? 1.0 : 4.0;
		}
		return face;
	}
	vec2 getUV( vec3 direction, float face ) {
		vec2 uv;
		if ( face == 0.0 ) {
			uv = vec2( direction.z, direction.y ) / abs( direction.x );
		} else if ( face == 1.0 ) {
			uv = vec2( - direction.x, - direction.z ) / abs( direction.y );
		} else if ( face == 2.0 ) {
			uv = vec2( - direction.x, direction.y ) / abs( direction.z );
		} else if ( face == 3.0 ) {
			uv = vec2( - direction.z, direction.y ) / abs( direction.x );
		} else if ( face == 4.0 ) {
			uv = vec2( - direction.x, direction.z ) / abs( direction.y );
		} else {
			uv = vec2( direction.x, direction.y ) / abs( direction.z );
		}
		return 0.5 * ( uv + 1.0 );
	}
	vec3 bilinearCubeUV( sampler2D envMap, vec3 direction, float mipInt ) {
		float face = getFace( direction );
		float filterInt = max( cubeUV_minMipLevel - mipInt, 0.0 );
		mipInt = max( mipInt, cubeUV_minMipLevel );
		float faceSize = exp2( mipInt );
		highp vec2 uv = getUV( direction, face ) * ( faceSize - 2.0 ) + 1.0;
		if ( face > 2.0 ) {
			uv.y += faceSize;
			face -= 3.0;
		}
		uv.x += face * faceSize;
		uv.x += filterInt * 3.0 * cubeUV_minTileSize;
		uv.y += 4.0 * ( exp2( CUBEUV_MAX_MIP ) - faceSize );
		uv.x *= CUBEUV_TEXEL_WIDTH;
		uv.y *= CUBEUV_TEXEL_HEIGHT;
		#ifdef texture2DGradEXT
			return texture2DGradEXT( envMap, uv, vec2( 0.0 ), vec2( 0.0 ) ).rgb;
		#else
			return texture2D( envMap, uv ).rgb;
		#endif
	}
	#define cubeUV_r0 1.0
	#define cubeUV_m0 - 2.0
	#define cubeUV_r1 0.8
	#define cubeUV_m1 - 1.0
	#define cubeUV_r4 0.4
	#define cubeUV_m4 2.0
	#define cubeUV_r5 0.305
	#define cubeUV_m5 3.0
	#define cubeUV_r6 0.21
	#define cubeUV_m6 4.0
	float roughnessToMip( float roughness ) {
		float mip = 0.0;
		if ( roughness >= cubeUV_r1 ) {
			mip = ( cubeUV_r0 - roughness ) * ( cubeUV_m1 - cubeUV_m0 ) / ( cubeUV_r0 - cubeUV_r1 ) + cubeUV_m0;
		} else if ( roughness >= cubeUV_r4 ) {
			mip = ( cubeUV_r1 - roughness ) * ( cubeUV_m4 - cubeUV_m1 ) / ( cubeUV_r1 - cubeUV_r4 ) + cubeUV_m1;
		} else if ( roughness >= cubeUV_r5 ) {
			mip = ( cubeUV_r4 - roughness ) * ( cubeUV_m5 - cubeUV_m4 ) / ( cubeUV_r4 - cubeUV_r5 ) + cubeUV_m4;
		} else if ( roughness >= cubeUV_r6 ) {
			mip = ( cubeUV_r5 - roughness ) * ( cubeUV_m6 - cubeUV_m5 ) / ( cubeUV_r5 - cubeUV_r6 ) + cubeUV_m5;
		} else {
			mip = - 2.0 * log2( 1.16 * roughness );		}
		return mip;
	}
	vec4 textureCubeUV( sampler2D envMap, vec3 sampleDir, float roughness ) {
		float mip = clamp( roughnessToMip( roughness ), cubeUV_m0, CUBEUV_MAX_MIP );
		float mipF = fract( mip );
		float mipInt = floor( mip );
		vec3 color0 = bilinearCubeUV( envMap, sampleDir, mipInt );
		if ( mipF == 0.0 ) {
			return vec4( color0, 1.0 );
		} else {
			vec3 color1 = bilinearCubeUV( envMap, sampleDir, mipInt + 1.0 );
			return vec4( mix( color0, color1, mipF ), 1.0 );
		}
	}
#endif`,Kg=`vec3 transformedNormal = objectNormal;
#ifdef USE_TANGENT
	vec3 transformedTangent = objectTangent;
#endif
#ifdef USE_BATCHING
	mat3 bm = mat3( batchingMatrix );
	transformedNormal /= vec3( dot( bm[ 0 ], bm[ 0 ] ), dot( bm[ 1 ], bm[ 1 ] ), dot( bm[ 2 ], bm[ 2 ] ) );
	transformedNormal = bm * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = bm * transformedTangent;
	#endif
#endif
#ifdef USE_INSTANCING
	mat3 im = mat3( instanceMatrix );
	transformedNormal /= vec3( dot( im[ 0 ], im[ 0 ] ), dot( im[ 1 ], im[ 1 ] ), dot( im[ 2 ], im[ 2 ] ) );
	transformedNormal = im * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = im * transformedTangent;
	#endif
#endif
transformedNormal = normalMatrix * transformedNormal;
#ifdef FLIP_SIDED
	transformedNormal = - transformedNormal;
#endif
#ifdef USE_TANGENT
	transformedTangent = ( modelViewMatrix * vec4( transformedTangent, 0.0 ) ).xyz;
	#ifdef FLIP_SIDED
		transformedTangent = - transformedTangent;
	#endif
#endif`,Jg=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,jg=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,Qg=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,$g=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,ex="gl_FragColor = linearToOutputTexel( gl_FragColor );",tx=`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,nx=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vec3 cameraToFrag;
		if ( isOrthographic ) {
			cameraToFrag = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToFrag = normalize( vWorldPosition - cameraPosition );
		}
		vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vec3 reflectVec = reflect( cameraToFrag, worldNormal );
		#else
			vec3 reflectVec = refract( cameraToFrag, worldNormal, refractionRatio );
		#endif
	#else
		vec3 reflectVec = vReflect;
	#endif
	#ifdef ENVMAP_TYPE_CUBE
		vec4 envColor = textureCube( envMap, envMapRotation * vec3( flipEnvMap * reflectVec.x, reflectVec.yz ) );
	#else
		vec4 envColor = vec4( 0.0 );
	#endif
	#ifdef ENVMAP_BLENDING_MULTIPLY
		outgoingLight = mix( outgoingLight, outgoingLight * envColor.xyz, specularStrength * reflectivity );
	#elif defined( ENVMAP_BLENDING_MIX )
		outgoingLight = mix( outgoingLight, envColor.xyz, specularStrength * reflectivity );
	#elif defined( ENVMAP_BLENDING_ADD )
		outgoingLight += envColor.xyz * specularStrength * reflectivity;
	#endif
#endif`,ix=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform float flipEnvMap;
	uniform mat3 envMapRotation;
	#ifdef ENVMAP_TYPE_CUBE
		uniform samplerCube envMap;
	#else
		uniform sampler2D envMap;
	#endif
	
#endif`,sx=`#ifdef USE_ENVMAP
	uniform float reflectivity;
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		varying vec3 vWorldPosition;
		uniform float refractionRatio;
	#else
		varying vec3 vReflect;
	#endif
#endif`,rx=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,ox=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vWorldPosition = worldPosition.xyz;
	#else
		vec3 cameraToVertex;
		if ( isOrthographic ) {
			cameraToVertex = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToVertex = normalize( worldPosition.xyz - cameraPosition );
		}
		vec3 worldNormal = inverseTransformDirection( transformedNormal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vReflect = reflect( cameraToVertex, worldNormal );
		#else
			vReflect = refract( cameraToVertex, worldNormal, refractionRatio );
		#endif
	#endif
#endif`,ax=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,lx=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,cx=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,hx=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,ux=`#ifdef USE_GRADIENTMAP
	uniform sampler2D gradientMap;
#endif
vec3 getGradientIrradiance( vec3 normal, vec3 lightDirection ) {
	float dotNL = dot( normal, lightDirection );
	vec2 coord = vec2( dotNL * 0.5 + 0.5, 0.0 );
	#ifdef USE_GRADIENTMAP
		return vec3( texture2D( gradientMap, coord ).r );
	#else
		vec2 fw = fwidth( coord ) * 0.5;
		return mix( vec3( 0.7 ), vec3( 1.0 ), smoothstep( 0.7 - fw.x, 0.7 + fw.x, coord.x ) );
	#endif
}`,fx=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,dx=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,px=`varying vec3 vViewPosition;
struct LambertMaterial {
	vec3 diffuseColor;
	float specularStrength;
};
void RE_Direct_Lambert( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Lambert( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Lambert
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,mx=`uniform bool receiveShadow;
uniform vec3 ambientLightColor;
#if defined( USE_LIGHT_PROBES )
	uniform vec3 lightProbe[ 9 ];
#endif
vec3 shGetIrradianceAt( in vec3 normal, in vec3 shCoefficients[ 9 ] ) {
	float x = normal.x, y = normal.y, z = normal.z;
	vec3 result = shCoefficients[ 0 ] * 0.886227;
	result += shCoefficients[ 1 ] * 2.0 * 0.511664 * y;
	result += shCoefficients[ 2 ] * 2.0 * 0.511664 * z;
	result += shCoefficients[ 3 ] * 2.0 * 0.511664 * x;
	result += shCoefficients[ 4 ] * 2.0 * 0.429043 * x * y;
	result += shCoefficients[ 5 ] * 2.0 * 0.429043 * y * z;
	result += shCoefficients[ 6 ] * ( 0.743125 * z * z - 0.247708 );
	result += shCoefficients[ 7 ] * 2.0 * 0.429043 * x * z;
	result += shCoefficients[ 8 ] * 0.429043 * ( x * x - y * y );
	return result;
}
vec3 getLightProbeIrradiance( const in vec3 lightProbe[ 9 ], const in vec3 normal ) {
	vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
	vec3 irradiance = shGetIrradianceAt( worldNormal, lightProbe );
	return irradiance;
}
vec3 getAmbientLightIrradiance( const in vec3 ambientLightColor ) {
	vec3 irradiance = ambientLightColor;
	return irradiance;
}
float getDistanceAttenuation( const in float lightDistance, const in float cutoffDistance, const in float decayExponent ) {
	float distanceFalloff = 1.0 / max( pow( lightDistance, decayExponent ), 0.01 );
	if ( cutoffDistance > 0.0 ) {
		distanceFalloff *= pow2( saturate( 1.0 - pow4( lightDistance / cutoffDistance ) ) );
	}
	return distanceFalloff;
}
float getSpotAttenuation( const in float coneCosine, const in float penumbraCosine, const in float angleCosine ) {
	return smoothstep( coneCosine, penumbraCosine, angleCosine );
}
#if NUM_DIR_LIGHTS > 0
	struct DirectionalLight {
		vec3 direction;
		vec3 color;
	};
	uniform DirectionalLight directionalLights[ NUM_DIR_LIGHTS ];
	void getDirectionalLightInfo( const in DirectionalLight directionalLight, out IncidentLight light ) {
		light.color = directionalLight.color;
		light.direction = directionalLight.direction;
		light.visible = true;
	}
#endif
#if NUM_POINT_LIGHTS > 0
	struct PointLight {
		vec3 position;
		vec3 color;
		float distance;
		float decay;
	};
	uniform PointLight pointLights[ NUM_POINT_LIGHTS ];
	void getPointLightInfo( const in PointLight pointLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = pointLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float lightDistance = length( lVector );
		light.color = pointLight.color;
		light.color *= getDistanceAttenuation( lightDistance, pointLight.distance, pointLight.decay );
		light.visible = ( light.color != vec3( 0.0 ) );
	}
#endif
#if NUM_SPOT_LIGHTS > 0
	struct SpotLight {
		vec3 position;
		vec3 direction;
		vec3 color;
		float distance;
		float decay;
		float coneCos;
		float penumbraCos;
	};
	uniform SpotLight spotLights[ NUM_SPOT_LIGHTS ];
	void getSpotLightInfo( const in SpotLight spotLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = spotLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float angleCos = dot( light.direction, spotLight.direction );
		float spotAttenuation = getSpotAttenuation( spotLight.coneCos, spotLight.penumbraCos, angleCos );
		if ( spotAttenuation > 0.0 ) {
			float lightDistance = length( lVector );
			light.color = spotLight.color * spotAttenuation;
			light.color *= getDistanceAttenuation( lightDistance, spotLight.distance, spotLight.decay );
			light.visible = ( light.color != vec3( 0.0 ) );
		} else {
			light.color = vec3( 0.0 );
			light.visible = false;
		}
	}
#endif
#if NUM_RECT_AREA_LIGHTS > 0
	struct RectAreaLight {
		vec3 color;
		vec3 position;
		vec3 halfWidth;
		vec3 halfHeight;
	};
	uniform sampler2D ltc_1;	uniform sampler2D ltc_2;
	uniform RectAreaLight rectAreaLights[ NUM_RECT_AREA_LIGHTS ];
#endif
#if NUM_HEMI_LIGHTS > 0
	struct HemisphereLight {
		vec3 direction;
		vec3 skyColor;
		vec3 groundColor;
	};
	uniform HemisphereLight hemisphereLights[ NUM_HEMI_LIGHTS ];
	vec3 getHemisphereLightIrradiance( const in HemisphereLight hemiLight, const in vec3 normal ) {
		float dotNL = dot( normal, hemiLight.direction );
		float hemiDiffuseWeight = 0.5 * dotNL + 0.5;
		vec3 irradiance = mix( hemiLight.groundColor, hemiLight.skyColor, hemiDiffuseWeight );
		return irradiance;
	}
#endif`,gx=`#ifdef USE_ENVMAP
	vec3 getIBLIrradiance( const in vec3 normal ) {
		#ifdef ENVMAP_TYPE_CUBE_UV
			vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
			vec4 envMapColor = textureCubeUV( envMap, envMapRotation * worldNormal, 1.0 );
			return PI * envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	vec3 getIBLRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
		#ifdef ENVMAP_TYPE_CUBE_UV
			vec3 reflectVec = reflect( - viewDir, normal );
			reflectVec = normalize( mix( reflectVec, normal, roughness * roughness) );
			reflectVec = inverseTransformDirection( reflectVec, viewMatrix );
			vec4 envMapColor = textureCubeUV( envMap, envMapRotation * reflectVec, roughness );
			return envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	#ifdef USE_ANISOTROPY
		vec3 getIBLAnisotropyRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
			#ifdef ENVMAP_TYPE_CUBE_UV
				vec3 bentNormal = cross( bitangent, viewDir );
				bentNormal = normalize( cross( bentNormal, bitangent ) );
				bentNormal = normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
				return getIBLRadiance( viewDir, bentNormal, roughness );
			#else
				return vec3( 0.0 );
			#endif
		}
	#endif
#endif`,xx=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,yx=`varying vec3 vViewPosition;
struct ToonMaterial {
	vec3 diffuseColor;
};
void RE_Direct_Toon( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 irradiance = getGradientIrradiance( geometryNormal, directLight.direction ) * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Toon( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Toon
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,vx=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,_x=`varying vec3 vViewPosition;
struct BlinnPhongMaterial {
	vec3 diffuseColor;
	vec3 specularColor;
	float specularShininess;
	float specularStrength;
};
void RE_Direct_BlinnPhong( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
	reflectedLight.directSpecular += irradiance * BRDF_BlinnPhong( directLight.direction, geometryViewDir, geometryNormal, material.specularColor, material.specularShininess ) * material.specularStrength;
}
void RE_IndirectDiffuse_BlinnPhong( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_BlinnPhong
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,Mx=`PhysicalMaterial material;
material.diffuseColor = diffuseColor.rgb * ( 1.0 - metalnessFactor );
vec3 dxy = max( abs( dFdx( nonPerturbedNormal ) ), abs( dFdy( nonPerturbedNormal ) ) );
float geometryRoughness = max( max( dxy.x, dxy.y ), dxy.z );
material.roughness = max( roughnessFactor, 0.0525 );material.roughness += geometryRoughness;
material.roughness = min( material.roughness, 1.0 );
#ifdef IOR
	material.ior = ior;
	#ifdef USE_SPECULAR
		float specularIntensityFactor = specularIntensity;
		vec3 specularColorFactor = specularColor;
		#ifdef USE_SPECULAR_COLORMAP
			specularColorFactor *= texture2D( specularColorMap, vSpecularColorMapUv ).rgb;
		#endif
		#ifdef USE_SPECULAR_INTENSITYMAP
			specularIntensityFactor *= texture2D( specularIntensityMap, vSpecularIntensityMapUv ).a;
		#endif
		material.specularF90 = mix( specularIntensityFactor, 1.0, metalnessFactor );
	#else
		float specularIntensityFactor = 1.0;
		vec3 specularColorFactor = vec3( 1.0 );
		material.specularF90 = 1.0;
	#endif
	material.specularColor = mix( min( pow2( ( material.ior - 1.0 ) / ( material.ior + 1.0 ) ) * specularColorFactor, vec3( 1.0 ) ) * specularIntensityFactor, diffuseColor.rgb, metalnessFactor );
#else
	material.specularColor = mix( vec3( 0.04 ), diffuseColor.rgb, metalnessFactor );
	material.specularF90 = 1.0;
#endif
#ifdef USE_CLEARCOAT
	material.clearcoat = clearcoat;
	material.clearcoatRoughness = clearcoatRoughness;
	material.clearcoatF0 = vec3( 0.04 );
	material.clearcoatF90 = 1.0;
	#ifdef USE_CLEARCOATMAP
		material.clearcoat *= texture2D( clearcoatMap, vClearcoatMapUv ).x;
	#endif
	#ifdef USE_CLEARCOAT_ROUGHNESSMAP
		material.clearcoatRoughness *= texture2D( clearcoatRoughnessMap, vClearcoatRoughnessMapUv ).y;
	#endif
	material.clearcoat = saturate( material.clearcoat );	material.clearcoatRoughness = max( material.clearcoatRoughness, 0.0525 );
	material.clearcoatRoughness += geometryRoughness;
	material.clearcoatRoughness = min( material.clearcoatRoughness, 1.0 );
#endif
#ifdef USE_DISPERSION
	material.dispersion = dispersion;
#endif
#ifdef USE_IRIDESCENCE
	material.iridescence = iridescence;
	material.iridescenceIOR = iridescenceIOR;
	#ifdef USE_IRIDESCENCEMAP
		material.iridescence *= texture2D( iridescenceMap, vIridescenceMapUv ).r;
	#endif
	#ifdef USE_IRIDESCENCE_THICKNESSMAP
		material.iridescenceThickness = (iridescenceThicknessMaximum - iridescenceThicknessMinimum) * texture2D( iridescenceThicknessMap, vIridescenceThicknessMapUv ).g + iridescenceThicknessMinimum;
	#else
		material.iridescenceThickness = iridescenceThicknessMaximum;
	#endif
#endif
#ifdef USE_SHEEN
	material.sheenColor = sheenColor;
	#ifdef USE_SHEEN_COLORMAP
		material.sheenColor *= texture2D( sheenColorMap, vSheenColorMapUv ).rgb;
	#endif
	material.sheenRoughness = clamp( sheenRoughness, 0.07, 1.0 );
	#ifdef USE_SHEEN_ROUGHNESSMAP
		material.sheenRoughness *= texture2D( sheenRoughnessMap, vSheenRoughnessMapUv ).a;
	#endif
#endif
#ifdef USE_ANISOTROPY
	#ifdef USE_ANISOTROPYMAP
		mat2 anisotropyMat = mat2( anisotropyVector.x, anisotropyVector.y, - anisotropyVector.y, anisotropyVector.x );
		vec3 anisotropyPolar = texture2D( anisotropyMap, vAnisotropyMapUv ).rgb;
		vec2 anisotropyV = anisotropyMat * normalize( 2.0 * anisotropyPolar.rg - vec2( 1.0 ) ) * anisotropyPolar.b;
	#else
		vec2 anisotropyV = anisotropyVector;
	#endif
	material.anisotropy = length( anisotropyV );
	if( material.anisotropy == 0.0 ) {
		anisotropyV = vec2( 1.0, 0.0 );
	} else {
		anisotropyV /= material.anisotropy;
		material.anisotropy = saturate( material.anisotropy );
	}
	material.alphaT = mix( pow2( material.roughness ), 1.0, pow2( material.anisotropy ) );
	material.anisotropyT = tbn[ 0 ] * anisotropyV.x + tbn[ 1 ] * anisotropyV.y;
	material.anisotropyB = tbn[ 1 ] * anisotropyV.x - tbn[ 0 ] * anisotropyV.y;
#endif`,bx=`struct PhysicalMaterial {
	vec3 diffuseColor;
	float roughness;
	vec3 specularColor;
	float specularF90;
	float dispersion;
	#ifdef USE_CLEARCOAT
		float clearcoat;
		float clearcoatRoughness;
		vec3 clearcoatF0;
		float clearcoatF90;
	#endif
	#ifdef USE_IRIDESCENCE
		float iridescence;
		float iridescenceIOR;
		float iridescenceThickness;
		vec3 iridescenceFresnel;
		vec3 iridescenceF0;
	#endif
	#ifdef USE_SHEEN
		vec3 sheenColor;
		float sheenRoughness;
	#endif
	#ifdef IOR
		float ior;
	#endif
	#ifdef USE_TRANSMISSION
		float transmission;
		float transmissionAlpha;
		float thickness;
		float attenuationDistance;
		vec3 attenuationColor;
	#endif
	#ifdef USE_ANISOTROPY
		float anisotropy;
		float alphaT;
		vec3 anisotropyT;
		vec3 anisotropyB;
	#endif
};
vec3 clearcoatSpecularDirect = vec3( 0.0 );
vec3 clearcoatSpecularIndirect = vec3( 0.0 );
vec3 sheenSpecularDirect = vec3( 0.0 );
vec3 sheenSpecularIndirect = vec3(0.0 );
vec3 Schlick_to_F0( const in vec3 f, const in float f90, const in float dotVH ) {
    float x = clamp( 1.0 - dotVH, 0.0, 1.0 );
    float x2 = x * x;
    float x5 = clamp( x * x2 * x2, 0.0, 0.9999 );
    return ( f - vec3( f90 ) * x5 ) / ( 1.0 - x5 );
}
float V_GGX_SmithCorrelated( const in float alpha, const in float dotNL, const in float dotNV ) {
	float a2 = pow2( alpha );
	float gv = dotNL * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNV ) );
	float gl = dotNV * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNL ) );
	return 0.5 / max( gv + gl, EPSILON );
}
float D_GGX( const in float alpha, const in float dotNH ) {
	float a2 = pow2( alpha );
	float denom = pow2( dotNH ) * ( a2 - 1.0 ) + 1.0;
	return RECIPROCAL_PI * a2 / pow2( denom );
}
#ifdef USE_ANISOTROPY
	float V_GGX_SmithCorrelated_Anisotropic( const in float alphaT, const in float alphaB, const in float dotTV, const in float dotBV, const in float dotTL, const in float dotBL, const in float dotNV, const in float dotNL ) {
		float gv = dotNL * length( vec3( alphaT * dotTV, alphaB * dotBV, dotNV ) );
		float gl = dotNV * length( vec3( alphaT * dotTL, alphaB * dotBL, dotNL ) );
		float v = 0.5 / ( gv + gl );
		return saturate(v);
	}
	float D_GGX_Anisotropic( const in float alphaT, const in float alphaB, const in float dotNH, const in float dotTH, const in float dotBH ) {
		float a2 = alphaT * alphaB;
		highp vec3 v = vec3( alphaB * dotTH, alphaT * dotBH, a2 * dotNH );
		highp float v2 = dot( v, v );
		float w2 = a2 / v2;
		return RECIPROCAL_PI * a2 * pow2 ( w2 );
	}
#endif
#ifdef USE_CLEARCOAT
	vec3 BRDF_GGX_Clearcoat( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material) {
		vec3 f0 = material.clearcoatF0;
		float f90 = material.clearcoatF90;
		float roughness = material.clearcoatRoughness;
		float alpha = pow2( roughness );
		vec3 halfDir = normalize( lightDir + viewDir );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float dotNH = saturate( dot( normal, halfDir ) );
		float dotVH = saturate( dot( viewDir, halfDir ) );
		vec3 F = F_Schlick( f0, f90, dotVH );
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
		return F * ( V * D );
	}
#endif
vec3 BRDF_GGX( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material ) {
	vec3 f0 = material.specularColor;
	float f90 = material.specularF90;
	float roughness = material.roughness;
	float alpha = pow2( roughness );
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( f0, f90, dotVH );
	#ifdef USE_IRIDESCENCE
		F = mix( F, material.iridescenceFresnel, material.iridescence );
	#endif
	#ifdef USE_ANISOTROPY
		float dotTL = dot( material.anisotropyT, lightDir );
		float dotTV = dot( material.anisotropyT, viewDir );
		float dotTH = dot( material.anisotropyT, halfDir );
		float dotBL = dot( material.anisotropyB, lightDir );
		float dotBV = dot( material.anisotropyB, viewDir );
		float dotBH = dot( material.anisotropyB, halfDir );
		float V = V_GGX_SmithCorrelated_Anisotropic( material.alphaT, alpha, dotTV, dotBV, dotTL, dotBL, dotNV, dotNL );
		float D = D_GGX_Anisotropic( material.alphaT, alpha, dotNH, dotTH, dotBH );
	#else
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
	#endif
	return F * ( V * D );
}
vec2 LTC_Uv( const in vec3 N, const in vec3 V, const in float roughness ) {
	const float LUT_SIZE = 64.0;
	const float LUT_SCALE = ( LUT_SIZE - 1.0 ) / LUT_SIZE;
	const float LUT_BIAS = 0.5 / LUT_SIZE;
	float dotNV = saturate( dot( N, V ) );
	vec2 uv = vec2( roughness, sqrt( 1.0 - dotNV ) );
	uv = uv * LUT_SCALE + LUT_BIAS;
	return uv;
}
float LTC_ClippedSphereFormFactor( const in vec3 f ) {
	float l = length( f );
	return max( ( l * l + f.z ) / ( l + 1.0 ), 0.0 );
}
vec3 LTC_EdgeVectorFormFactor( const in vec3 v1, const in vec3 v2 ) {
	float x = dot( v1, v2 );
	float y = abs( x );
	float a = 0.8543985 + ( 0.4965155 + 0.0145206 * y ) * y;
	float b = 3.4175940 + ( 4.1616724 + y ) * y;
	float v = a / b;
	float theta_sintheta = ( x > 0.0 ) ? v : 0.5 * inversesqrt( max( 1.0 - x * x, 1e-7 ) ) - v;
	return cross( v1, v2 ) * theta_sintheta;
}
vec3 LTC_Evaluate( const in vec3 N, const in vec3 V, const in vec3 P, const in mat3 mInv, const in vec3 rectCoords[ 4 ] ) {
	vec3 v1 = rectCoords[ 1 ] - rectCoords[ 0 ];
	vec3 v2 = rectCoords[ 3 ] - rectCoords[ 0 ];
	vec3 lightNormal = cross( v1, v2 );
	if( dot( lightNormal, P - rectCoords[ 0 ] ) < 0.0 ) return vec3( 0.0 );
	vec3 T1, T2;
	T1 = normalize( V - N * dot( V, N ) );
	T2 = - cross( N, T1 );
	mat3 mat = mInv * transposeMat3( mat3( T1, T2, N ) );
	vec3 coords[ 4 ];
	coords[ 0 ] = mat * ( rectCoords[ 0 ] - P );
	coords[ 1 ] = mat * ( rectCoords[ 1 ] - P );
	coords[ 2 ] = mat * ( rectCoords[ 2 ] - P );
	coords[ 3 ] = mat * ( rectCoords[ 3 ] - P );
	coords[ 0 ] = normalize( coords[ 0 ] );
	coords[ 1 ] = normalize( coords[ 1 ] );
	coords[ 2 ] = normalize( coords[ 2 ] );
	coords[ 3 ] = normalize( coords[ 3 ] );
	vec3 vectorFormFactor = vec3( 0.0 );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 0 ], coords[ 1 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 1 ], coords[ 2 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 2 ], coords[ 3 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 3 ], coords[ 0 ] );
	float result = LTC_ClippedSphereFormFactor( vectorFormFactor );
	return vec3( result );
}
#if defined( USE_SHEEN )
float D_Charlie( float roughness, float dotNH ) {
	float alpha = pow2( roughness );
	float invAlpha = 1.0 / alpha;
	float cos2h = dotNH * dotNH;
	float sin2h = max( 1.0 - cos2h, 0.0078125 );
	return ( 2.0 + invAlpha ) * pow( sin2h, invAlpha * 0.5 ) / ( 2.0 * PI );
}
float V_Neubelt( float dotNV, float dotNL ) {
	return saturate( 1.0 / ( 4.0 * ( dotNL + dotNV - dotNL * dotNV ) ) );
}
vec3 BRDF_Sheen( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, vec3 sheenColor, const in float sheenRoughness ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float D = D_Charlie( sheenRoughness, dotNH );
	float V = V_Neubelt( dotNV, dotNL );
	return sheenColor * ( D * V );
}
#endif
float IBLSheenBRDF( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	float r2 = roughness * roughness;
	float a = roughness < 0.25 ? -339.2 * r2 + 161.4 * roughness - 25.9 : -8.48 * r2 + 14.3 * roughness - 9.95;
	float b = roughness < 0.25 ? 44.0 * r2 - 23.7 * roughness + 3.26 : 1.97 * r2 - 3.27 * roughness + 0.72;
	float DG = exp( a * dotNV + b ) + ( roughness < 0.25 ? 0.0 : 0.1 * ( roughness - 0.25 ) );
	return saturate( DG * RECIPROCAL_PI );
}
vec2 DFGApprox( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	const vec4 c0 = vec4( - 1, - 0.0275, - 0.572, 0.022 );
	const vec4 c1 = vec4( 1, 0.0425, 1.04, - 0.04 );
	vec4 r = roughness * c0 + c1;
	float a004 = min( r.x * r.x, exp2( - 9.28 * dotNV ) ) * r.x + r.y;
	vec2 fab = vec2( - 1.04, 1.04 ) * a004 + r.zw;
	return fab;
}
vec3 EnvironmentBRDF( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness ) {
	vec2 fab = DFGApprox( normal, viewDir, roughness );
	return specularColor * fab.x + specularF90 * fab.y;
}
#ifdef USE_IRIDESCENCE
void computeMultiscatteringIridescence( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float iridescence, const in vec3 iridescenceF0, const in float roughness, inout vec3 singleScatter, inout vec3 multiScatter ) {
#else
void computeMultiscattering( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness, inout vec3 singleScatter, inout vec3 multiScatter ) {
#endif
	vec2 fab = DFGApprox( normal, viewDir, roughness );
	#ifdef USE_IRIDESCENCE
		vec3 Fr = mix( specularColor, iridescenceF0, iridescence );
	#else
		vec3 Fr = specularColor;
	#endif
	vec3 FssEss = Fr * fab.x + specularF90 * fab.y;
	float Ess = fab.x + fab.y;
	float Ems = 1.0 - Ess;
	vec3 Favg = Fr + ( 1.0 - Fr ) * 0.047619;	vec3 Fms = FssEss * Favg / ( 1.0 - Ems * Favg );
	singleScatter += FssEss;
	multiScatter += Fms * Ems;
}
#if NUM_RECT_AREA_LIGHTS > 0
	void RE_Direct_RectArea_Physical( const in RectAreaLight rectAreaLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
		vec3 normal = geometryNormal;
		vec3 viewDir = geometryViewDir;
		vec3 position = geometryPosition;
		vec3 lightPos = rectAreaLight.position;
		vec3 halfWidth = rectAreaLight.halfWidth;
		vec3 halfHeight = rectAreaLight.halfHeight;
		vec3 lightColor = rectAreaLight.color;
		float roughness = material.roughness;
		vec3 rectCoords[ 4 ];
		rectCoords[ 0 ] = lightPos + halfWidth - halfHeight;		rectCoords[ 1 ] = lightPos - halfWidth - halfHeight;
		rectCoords[ 2 ] = lightPos - halfWidth + halfHeight;
		rectCoords[ 3 ] = lightPos + halfWidth + halfHeight;
		vec2 uv = LTC_Uv( normal, viewDir, roughness );
		vec4 t1 = texture2D( ltc_1, uv );
		vec4 t2 = texture2D( ltc_2, uv );
		mat3 mInv = mat3(
			vec3( t1.x, 0, t1.y ),
			vec3(    0, 1,    0 ),
			vec3( t1.z, 0, t1.w )
		);
		vec3 fresnel = ( material.specularColor * t2.x + ( vec3( 1.0 ) - material.specularColor ) * t2.y );
		reflectedLight.directSpecular += lightColor * fresnel * LTC_Evaluate( normal, viewDir, position, mInv, rectCoords );
		reflectedLight.directDiffuse += lightColor * material.diffuseColor * LTC_Evaluate( normal, viewDir, position, mat3( 1.0 ), rectCoords );
	}
#endif
void RE_Direct_Physical( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	#ifdef USE_CLEARCOAT
		float dotNLcc = saturate( dot( geometryClearcoatNormal, directLight.direction ) );
		vec3 ccIrradiance = dotNLcc * directLight.color;
		clearcoatSpecularDirect += ccIrradiance * BRDF_GGX_Clearcoat( directLight.direction, geometryViewDir, geometryClearcoatNormal, material );
	#endif
	#ifdef USE_SHEEN
		sheenSpecularDirect += irradiance * BRDF_Sheen( directLight.direction, geometryViewDir, geometryNormal, material.sheenColor, material.sheenRoughness );
	#endif
	reflectedLight.directSpecular += irradiance * BRDF_GGX( directLight.direction, geometryViewDir, geometryNormal, material );
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Physical( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectSpecular_Physical( const in vec3 radiance, const in vec3 irradiance, const in vec3 clearcoatRadiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight) {
	#ifdef USE_CLEARCOAT
		clearcoatSpecularIndirect += clearcoatRadiance * EnvironmentBRDF( geometryClearcoatNormal, geometryViewDir, material.clearcoatF0, material.clearcoatF90, material.clearcoatRoughness );
	#endif
	#ifdef USE_SHEEN
		sheenSpecularIndirect += irradiance * material.sheenColor * IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
	#endif
	vec3 singleScattering = vec3( 0.0 );
	vec3 multiScattering = vec3( 0.0 );
	vec3 cosineWeightedIrradiance = irradiance * RECIPROCAL_PI;
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( geometryNormal, geometryViewDir, material.specularColor, material.specularF90, material.iridescence, material.iridescenceFresnel, material.roughness, singleScattering, multiScattering );
	#else
		computeMultiscattering( geometryNormal, geometryViewDir, material.specularColor, material.specularF90, material.roughness, singleScattering, multiScattering );
	#endif
	vec3 totalScattering = singleScattering + multiScattering;
	vec3 diffuse = material.diffuseColor * ( 1.0 - max( max( totalScattering.r, totalScattering.g ), totalScattering.b ) );
	reflectedLight.indirectSpecular += radiance * singleScattering;
	reflectedLight.indirectSpecular += multiScattering * cosineWeightedIrradiance;
	reflectedLight.indirectDiffuse += diffuse * cosineWeightedIrradiance;
}
#define RE_Direct				RE_Direct_Physical
#define RE_Direct_RectArea		RE_Direct_RectArea_Physical
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Physical
#define RE_IndirectSpecular		RE_IndirectSpecular_Physical
float computeSpecularOcclusion( const in float dotNV, const in float ambientOcclusion, const in float roughness ) {
	return saturate( pow( dotNV + ambientOcclusion, exp2( - 16.0 * roughness - 1.0 ) ) - 1.0 + ambientOcclusion );
}`,Sx=`
vec3 geometryPosition = - vViewPosition;
vec3 geometryNormal = normal;
vec3 geometryViewDir = ( isOrthographic ) ? vec3( 0, 0, 1 ) : normalize( vViewPosition );
vec3 geometryClearcoatNormal = vec3( 0.0 );
#ifdef USE_CLEARCOAT
	geometryClearcoatNormal = clearcoatNormal;
#endif
#ifdef USE_IRIDESCENCE
	float dotNVi = saturate( dot( normal, geometryViewDir ) );
	if ( material.iridescenceThickness == 0.0 ) {
		material.iridescence = 0.0;
	} else {
		material.iridescence = saturate( material.iridescence );
	}
	if ( material.iridescence > 0.0 ) {
		material.iridescenceFresnel = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.specularColor );
		material.iridescenceF0 = Schlick_to_F0( material.iridescenceFresnel, 1.0, dotNVi );
	}
#endif
IncidentLight directLight;
#if ( NUM_POINT_LIGHTS > 0 ) && defined( RE_Direct )
	PointLight pointLight;
	#if defined( USE_SHADOWMAP ) && NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHTS; i ++ ) {
		pointLight = pointLights[ i ];
		getPointLightInfo( pointLight, geometryPosition, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_POINT_LIGHT_SHADOWS )
		pointLightShadow = pointLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getPointShadow( pointShadowMap[ i ], pointLightShadow.shadowMapSize, pointLightShadow.shadowIntensity, pointLightShadow.shadowBias, pointLightShadow.shadowRadius, vPointShadowCoord[ i ], pointLightShadow.shadowCameraNear, pointLightShadow.shadowCameraFar ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SPOT_LIGHTS > 0 ) && defined( RE_Direct )
	SpotLight spotLight;
	vec4 spotColor;
	vec3 spotLightCoord;
	bool inSpotLightMap;
	#if defined( USE_SHADOWMAP ) && NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHTS; i ++ ) {
		spotLight = spotLights[ i ];
		getSpotLightInfo( spotLight, geometryPosition, directLight );
		#if ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#define SPOT_LIGHT_MAP_INDEX UNROLLED_LOOP_INDEX
		#elif ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		#define SPOT_LIGHT_MAP_INDEX NUM_SPOT_LIGHT_MAPS
		#else
		#define SPOT_LIGHT_MAP_INDEX ( UNROLLED_LOOP_INDEX - NUM_SPOT_LIGHT_SHADOWS + NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#endif
		#if ( SPOT_LIGHT_MAP_INDEX < NUM_SPOT_LIGHT_MAPS )
			spotLightCoord = vSpotLightCoord[ i ].xyz / vSpotLightCoord[ i ].w;
			inSpotLightMap = all( lessThan( abs( spotLightCoord * 2. - 1. ), vec3( 1.0 ) ) );
			spotColor = texture2D( spotLightMap[ SPOT_LIGHT_MAP_INDEX ], spotLightCoord.xy );
			directLight.color = inSpotLightMap ? directLight.color * spotColor.rgb : directLight.color;
		#endif
		#undef SPOT_LIGHT_MAP_INDEX
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		spotLightShadow = spotLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( spotShadowMap[ i ], spotLightShadow.shadowMapSize, spotLightShadow.shadowIntensity, spotLightShadow.shadowBias, spotLightShadow.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )
	DirectionalLight directionalLight;
	#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHTS; i ++ ) {
		directionalLight = directionalLights[ i ];
		getDirectionalLightInfo( directionalLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_DIR_LIGHT_SHADOWS )
		directionalLightShadow = directionalLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowIntensity, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_RECT_AREA_LIGHTS > 0 ) && defined( RE_Direct_RectArea )
	RectAreaLight rectAreaLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_RECT_AREA_LIGHTS; i ++ ) {
		rectAreaLight = rectAreaLights[ i ];
		RE_Direct_RectArea( rectAreaLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if defined( RE_IndirectDiffuse )
	vec3 iblIrradiance = vec3( 0.0 );
	vec3 irradiance = getAmbientLightIrradiance( ambientLightColor );
	#if defined( USE_LIGHT_PROBES )
		irradiance += getLightProbeIrradiance( lightProbe, geometryNormal );
	#endif
	#if ( NUM_HEMI_LIGHTS > 0 )
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_HEMI_LIGHTS; i ++ ) {
			irradiance += getHemisphereLightIrradiance( hemisphereLights[ i ], geometryNormal );
		}
		#pragma unroll_loop_end
	#endif
#endif
#if defined( RE_IndirectSpecular )
	vec3 radiance = vec3( 0.0 );
	vec3 clearcoatRadiance = vec3( 0.0 );
#endif`,wx=`#if defined( RE_IndirectDiffuse )
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		vec3 lightMapIrradiance = lightMapTexel.rgb * lightMapIntensity;
		irradiance += lightMapIrradiance;
	#endif
	#if defined( USE_ENVMAP ) && defined( STANDARD ) && defined( ENVMAP_TYPE_CUBE_UV )
		iblIrradiance += getIBLIrradiance( geometryNormal );
	#endif
#endif
#if defined( USE_ENVMAP ) && defined( RE_IndirectSpecular )
	#ifdef USE_ANISOTROPY
		radiance += getIBLAnisotropyRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
	#else
		radiance += getIBLRadiance( geometryViewDir, geometryNormal, material.roughness );
	#endif
	#ifdef USE_CLEARCOAT
		clearcoatRadiance += getIBLRadiance( geometryViewDir, geometryClearcoatNormal, material.clearcoatRoughness );
	#endif
#endif`,Ex=`#if defined( RE_IndirectDiffuse )
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,Tx=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,Ax=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,Cx=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,Rx=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,Px=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,Ix=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,Lx=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
	#if defined( USE_POINTS_UV )
		vec2 uv = vUv;
	#else
		vec2 uv = ( uvTransform * vec3( gl_PointCoord.x, 1.0 - gl_PointCoord.y, 1 ) ).xy;
	#endif
#endif
#ifdef USE_MAP
	diffuseColor *= texture2D( map, uv );
#endif
#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, uv ).g;
#endif`,Dx=`#if defined( USE_POINTS_UV )
	varying vec2 vUv;
#else
	#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
		uniform mat3 uvTransform;
	#endif
#endif
#ifdef USE_MAP
	uniform sampler2D map;
#endif
#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,Nx=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,Ux=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,Fx=`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,Ox=`#if defined( USE_MORPHCOLORS )
	vColor *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,zx=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,Bx=`#ifdef USE_MORPHTARGETS
	#ifndef USE_INSTANCING_MORPH
		uniform float morphTargetBaseInfluence;
		uniform float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	#endif
	uniform sampler2DArray morphTargetsTexture;
	uniform ivec2 morphTargetsTextureSize;
	vec4 getMorph( const in int vertexIndex, const in int morphTargetIndex, const in int offset ) {
		int texelIndex = vertexIndex * MORPHTARGETS_TEXTURE_STRIDE + offset;
		int y = texelIndex / morphTargetsTextureSize.x;
		int x = texelIndex - y * morphTargetsTextureSize.x;
		ivec3 morphUV = ivec3( x, y, morphTargetIndex );
		return texelFetch( morphTargetsTexture, morphUV, 0 );
	}
#endif`,kx=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,Hx=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
#ifdef FLAT_SHADED
	vec3 fdx = dFdx( vViewPosition );
	vec3 fdy = dFdy( vViewPosition );
	vec3 normal = normalize( cross( fdx, fdy ) );
#else
	vec3 normal = normalize( vNormal );
	#ifdef DOUBLE_SIDED
		normal *= faceDirection;
	#endif
#endif
#if defined( USE_NORMALMAP_TANGENTSPACE ) || defined( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY )
	#ifdef USE_TANGENT
		mat3 tbn = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn = getTangentFrame( - vViewPosition, normal,
		#if defined( USE_NORMALMAP )
			vNormalMapUv
		#elif defined( USE_CLEARCOAT_NORMALMAP )
			vClearcoatNormalMapUv
		#else
			vUv
		#endif
		);
	#endif
	#if defined( DOUBLE_SIDED ) && ! defined( FLAT_SHADED )
		tbn[0] *= faceDirection;
		tbn[1] *= faceDirection;
	#endif
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	#ifdef USE_TANGENT
		mat3 tbn2 = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn2 = getTangentFrame( - vViewPosition, normal, vClearcoatNormalMapUv );
	#endif
	#if defined( DOUBLE_SIDED ) && ! defined( FLAT_SHADED )
		tbn2[0] *= faceDirection;
		tbn2[1] *= faceDirection;
	#endif
#endif
vec3 nonPerturbedNormal = normal;`,Vx=`#ifdef USE_NORMALMAP_OBJECTSPACE
	normal = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#ifdef FLIP_SIDED
		normal = - normal;
	#endif
	#ifdef DOUBLE_SIDED
		normal = normal * faceDirection;
	#endif
	normal = normalize( normalMatrix * normal );
#elif defined( USE_NORMALMAP_TANGENTSPACE )
	vec3 mapN = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	mapN.xy *= normalScale;
	normal = normalize( tbn * mapN );
#elif defined( USE_BUMPMAP )
	normal = perturbNormalArb( - vViewPosition, normal, dHdxy_fwd(), faceDirection );
#endif`,Gx=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,Wx=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,Xx=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
	#endif
#endif`,Yx=`#ifdef USE_NORMALMAP
	uniform sampler2D normalMap;
	uniform vec2 normalScale;
#endif
#ifdef USE_NORMALMAP_OBJECTSPACE
	uniform mat3 normalMatrix;
#endif
#if ! defined ( USE_TANGENT ) && ( defined ( USE_NORMALMAP_TANGENTSPACE ) || defined ( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY ) )
	mat3 getTangentFrame( vec3 eye_pos, vec3 surf_norm, vec2 uv ) {
		vec3 q0 = dFdx( eye_pos.xyz );
		vec3 q1 = dFdy( eye_pos.xyz );
		vec2 st0 = dFdx( uv.st );
		vec2 st1 = dFdy( uv.st );
		vec3 N = surf_norm;
		vec3 q1perp = cross( q1, N );
		vec3 q0perp = cross( N, q0 );
		vec3 T = q1perp * st0.x + q0perp * st1.x;
		vec3 B = q1perp * st0.y + q0perp * st1.y;
		float det = max( dot( T, T ), dot( B, B ) );
		float scale = ( det == 0.0 ) ? 0.0 : inversesqrt( det );
		return mat3( T * scale, B * scale, N );
	}
#endif`,qx=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,Zx=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,Kx=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,Jx=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,jx=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,Qx=`vec3 packNormalToRGB( const in vec3 normal ) {
	return normalize( normal ) * 0.5 + 0.5;
}
vec3 unpackRGBToNormal( const in vec3 rgb ) {
	return 2.0 * rgb.xyz - 1.0;
}
const float PackUpscale = 256. / 255.;const float UnpackDownscale = 255. / 256.;const float ShiftRight8 = 1. / 256.;
const float Inv255 = 1. / 255.;
const vec4 PackFactors = vec4( 1.0, 256.0, 256.0 * 256.0, 256.0 * 256.0 * 256.0 );
const vec2 UnpackFactors2 = vec2( UnpackDownscale, 1.0 / PackFactors.g );
const vec3 UnpackFactors3 = vec3( UnpackDownscale / PackFactors.rg, 1.0 / PackFactors.b );
const vec4 UnpackFactors4 = vec4( UnpackDownscale / PackFactors.rgb, 1.0 / PackFactors.a );
vec4 packDepthToRGBA( const in float v ) {
	if( v <= 0.0 )
		return vec4( 0., 0., 0., 0. );
	if( v >= 1.0 )
		return vec4( 1., 1., 1., 1. );
	float vuf;
	float af = modf( v * PackFactors.a, vuf );
	float bf = modf( vuf * ShiftRight8, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec4( vuf * Inv255, gf * PackUpscale, bf * PackUpscale, af );
}
vec3 packDepthToRGB( const in float v ) {
	if( v <= 0.0 )
		return vec3( 0., 0., 0. );
	if( v >= 1.0 )
		return vec3( 1., 1., 1. );
	float vuf;
	float bf = modf( v * PackFactors.b, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec3( vuf * Inv255, gf * PackUpscale, bf );
}
vec2 packDepthToRG( const in float v ) {
	if( v <= 0.0 )
		return vec2( 0., 0. );
	if( v >= 1.0 )
		return vec2( 1., 1. );
	float vuf;
	float gf = modf( v * 256., vuf );
	return vec2( vuf * Inv255, gf );
}
float unpackRGBAToDepth( const in vec4 v ) {
	return dot( v, UnpackFactors4 );
}
float unpackRGBToDepth( const in vec3 v ) {
	return dot( v, UnpackFactors3 );
}
float unpackRGToDepth( const in vec2 v ) {
	return v.r * UnpackFactors2.r + v.g * UnpackFactors2.g;
}
vec4 pack2HalfToRGBA( const in vec2 v ) {
	vec4 r = vec4( v.x, fract( v.x * 255.0 ), v.y, fract( v.y * 255.0 ) );
	return vec4( r.x - r.y / 255.0, r.y, r.z - r.w / 255.0, r.w );
}
vec2 unpackRGBATo2Half( const in vec4 v ) {
	return vec2( v.x + ( v.y / 255.0 ), v.z + ( v.w / 255.0 ) );
}
float viewZToOrthographicDepth( const in float viewZ, const in float near, const in float far ) {
	return ( viewZ + near ) / ( near - far );
}
float orthographicDepthToViewZ( const in float depth, const in float near, const in float far ) {
	return depth * ( near - far ) - near;
}
float viewZToPerspectiveDepth( const in float viewZ, const in float near, const in float far ) {
	return ( ( near + viewZ ) * far ) / ( ( far - near ) * viewZ );
}
float perspectiveDepthToViewZ( const in float depth, const in float near, const in float far ) {
	return ( near * far ) / ( ( far - near ) * depth - far );
}`,$x=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,ey=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,ty=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,ny=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,iy=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,sy=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,ry=`#if NUM_SPOT_LIGHT_COORDS > 0
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#if NUM_SPOT_LIGHT_MAPS > 0
	uniform sampler2D spotLightMap[ NUM_SPOT_LIGHT_MAPS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform sampler2D directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		uniform sampler2D spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform sampler2D pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
	float texture2DCompare( sampler2D depths, vec2 uv, float compare ) {
		float depth = unpackRGBAToDepth( texture2D( depths, uv ) );
		#ifdef USE_REVERSED_DEPTH_BUFFER
			return step( depth, compare );
		#else
			return step( compare, depth );
		#endif
	}
	vec2 texture2DDistribution( sampler2D shadow, vec2 uv ) {
		return unpackRGBATo2Half( texture2D( shadow, uv ) );
	}
	float VSMShadow( sampler2D shadow, vec2 uv, float compare ) {
		float occlusion = 1.0;
		vec2 distribution = texture2DDistribution( shadow, uv );
		#ifdef USE_REVERSED_DEPTH_BUFFER
			float hard_shadow = step( distribution.x, compare );
		#else
			float hard_shadow = step( compare, distribution.x );
		#endif
		if ( hard_shadow != 1.0 ) {
			float distance = compare - distribution.x;
			float variance = max( 0.00000, distribution.y * distribution.y );
			float softness_probability = variance / (variance + distance * distance );			softness_probability = clamp( ( softness_probability - 0.3 ) / ( 0.95 - 0.3 ), 0.0, 1.0 );			occlusion = clamp( max( hard_shadow, softness_probability ), 0.0, 1.0 );
		}
		return occlusion;
	}
	float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
		float shadow = 1.0;
		shadowCoord.xyz /= shadowCoord.w;
		shadowCoord.z += shadowBias;
		bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
		bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
		if ( frustumTest ) {
		#if defined( SHADOWMAP_TYPE_PCF )
			vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
			float dx0 = - texelSize.x * shadowRadius;
			float dy0 = - texelSize.y * shadowRadius;
			float dx1 = + texelSize.x * shadowRadius;
			float dy1 = + texelSize.y * shadowRadius;
			float dx2 = dx0 / 2.0;
			float dy2 = dy0 / 2.0;
			float dx3 = dx1 / 2.0;
			float dy3 = dy1 / 2.0;
			shadow = (
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy, shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, dy1 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy1 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, dy1 ), shadowCoord.z )
			) * ( 1.0 / 17.0 );
		#elif defined( SHADOWMAP_TYPE_PCF_SOFT )
			vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
			float dx = texelSize.x;
			float dy = texelSize.y;
			vec2 uv = shadowCoord.xy;
			vec2 f = fract( uv * shadowMapSize + 0.5 );
			uv -= f * texelSize;
			shadow = (
				texture2DCompare( shadowMap, uv, shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + vec2( dx, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + vec2( 0.0, dy ), shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + texelSize, shadowCoord.z ) +
				mix( texture2DCompare( shadowMap, uv + vec2( -dx, 0.0 ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, 0.0 ), shadowCoord.z ),
					 f.x ) +
				mix( texture2DCompare( shadowMap, uv + vec2( -dx, dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, dy ), shadowCoord.z ),
					 f.x ) +
				mix( texture2DCompare( shadowMap, uv + vec2( 0.0, -dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 0.0, 2.0 * dy ), shadowCoord.z ),
					 f.y ) +
				mix( texture2DCompare( shadowMap, uv + vec2( dx, -dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( dx, 2.0 * dy ), shadowCoord.z ),
					 f.y ) +
				mix( mix( texture2DCompare( shadowMap, uv + vec2( -dx, -dy ), shadowCoord.z ),
						  texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, -dy ), shadowCoord.z ),
						  f.x ),
					 mix( texture2DCompare( shadowMap, uv + vec2( -dx, 2.0 * dy ), shadowCoord.z ),
						  texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, 2.0 * dy ), shadowCoord.z ),
						  f.x ),
					 f.y )
			) * ( 1.0 / 9.0 );
		#elif defined( SHADOWMAP_TYPE_VSM )
			shadow = VSMShadow( shadowMap, shadowCoord.xy, shadowCoord.z );
		#else
			shadow = texture2DCompare( shadowMap, shadowCoord.xy, shadowCoord.z );
		#endif
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	vec2 cubeToUV( vec3 v, float texelSizeY ) {
		vec3 absV = abs( v );
		float scaleToCube = 1.0 / max( absV.x, max( absV.y, absV.z ) );
		absV *= scaleToCube;
		v *= scaleToCube * ( 1.0 - 2.0 * texelSizeY );
		vec2 planar = v.xy;
		float almostATexel = 1.5 * texelSizeY;
		float almostOne = 1.0 - almostATexel;
		if ( absV.z >= almostOne ) {
			if ( v.z > 0.0 )
				planar.x = 4.0 - v.x;
		} else if ( absV.x >= almostOne ) {
			float signX = sign( v.x );
			planar.x = v.z * signX + 2.0 * signX;
		} else if ( absV.y >= almostOne ) {
			float signY = sign( v.y );
			planar.x = v.x + 2.0 * signY + 2.0;
			planar.y = v.z * signY - 2.0;
		}
		return vec2( 0.125, 0.25 ) * planar + vec2( 0.375, 0.75 );
	}
	float getPointShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		
		float lightToPositionLength = length( lightToPosition );
		if ( lightToPositionLength - shadowCameraFar <= 0.0 && lightToPositionLength - shadowCameraNear >= 0.0 ) {
			float dp = ( lightToPositionLength - shadowCameraNear ) / ( shadowCameraFar - shadowCameraNear );			dp += shadowBias;
			vec3 bd3D = normalize( lightToPosition );
			vec2 texelSize = vec2( 1.0 ) / ( shadowMapSize * vec2( 4.0, 2.0 ) );
			#if defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_PCF_SOFT ) || defined( SHADOWMAP_TYPE_VSM )
				vec2 offset = vec2( - 1, 1 ) * shadowRadius * texelSize.y;
				shadow = (
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xyy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yyy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xyx, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yyx, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xxy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yxy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xxx, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yxx, texelSize.y ), dp )
				) * ( 1.0 / 9.0 );
			#else
				shadow = texture2DCompare( shadowMap, cubeToUV( bd3D, texelSize.y ), dp );
			#endif
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
#endif`,oy=`#if NUM_SPOT_LIGHT_COORDS > 0
	uniform mat4 spotLightMatrix[ NUM_SPOT_LIGHT_COORDS ];
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform mat4 directionalShadowMatrix[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform mat4 pointShadowMatrix[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
#endif`,ay=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
	vec3 shadowWorldNormal = inverseTransformDirection( transformedNormal, viewMatrix );
	vec4 shadowWorldPosition;
#endif
#if defined( USE_SHADOWMAP )
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * directionalLightShadows[ i ].shadowNormalBias, 0 );
			vDirectionalShadowCoord[ i ] = directionalShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * pointLightShadows[ i ].shadowNormalBias, 0 );
			vPointShadowCoord[ i ] = pointShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
#endif
#if NUM_SPOT_LIGHT_COORDS > 0
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_COORDS; i ++ ) {
		shadowWorldPosition = worldPosition;
		#if ( defined( USE_SHADOWMAP ) && UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
			shadowWorldPosition.xyz += shadowWorldNormal * spotLightShadows[ i ].shadowNormalBias;
		#endif
		vSpotLightCoord[ i ] = spotLightMatrix[ i ] * shadowWorldPosition;
	}
	#pragma unroll_loop_end
#endif`,ly=`float getShadowMask() {
	float shadow = 1.0;
	#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
		directionalLight = directionalLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( directionalShadowMap[ i ], directionalLight.shadowMapSize, directionalLight.shadowIntensity, directionalLight.shadowBias, directionalLight.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_SHADOWS; i ++ ) {
		spotLight = spotLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( spotShadowMap[ i ], spotLight.shadowMapSize, spotLight.shadowIntensity, spotLight.shadowBias, spotLight.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
		pointLight = pointLightShadows[ i ];
		shadow *= receiveShadow ? getPointShadow( pointShadowMap[ i ], pointLight.shadowMapSize, pointLight.shadowIntensity, pointLight.shadowBias, pointLight.shadowRadius, vPointShadowCoord[ i ], pointLight.shadowCameraNear, pointLight.shadowCameraFar ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#endif
	return shadow;
}`,cy=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,hy=`#ifdef USE_SKINNING
	uniform mat4 bindMatrix;
	uniform mat4 bindMatrixInverse;
	uniform highp sampler2D boneTexture;
	mat4 getBoneMatrix( const in float i ) {
		int size = textureSize( boneTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( boneTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( boneTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( boneTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( boneTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
#endif`,uy=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,fy=`#ifdef USE_SKINNING
	mat4 skinMatrix = mat4( 0.0 );
	skinMatrix += skinWeight.x * boneMatX;
	skinMatrix += skinWeight.y * boneMatY;
	skinMatrix += skinWeight.z * boneMatZ;
	skinMatrix += skinWeight.w * boneMatW;
	skinMatrix = bindMatrixInverse * skinMatrix * bindMatrix;
	objectNormal = vec4( skinMatrix * vec4( objectNormal, 0.0 ) ).xyz;
	#ifdef USE_TANGENT
		objectTangent = vec4( skinMatrix * vec4( objectTangent, 0.0 ) ).xyz;
	#endif
#endif`,dy=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,py=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,my=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,gy=`#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
uniform float toneMappingExposure;
vec3 LinearToneMapping( vec3 color ) {
	return saturate( toneMappingExposure * color );
}
vec3 ReinhardToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	return saturate( color / ( vec3( 1.0 ) + color ) );
}
vec3 CineonToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	color = max( vec3( 0.0 ), color - 0.004 );
	return pow( ( color * ( 6.2 * color + 0.5 ) ) / ( color * ( 6.2 * color + 1.7 ) + 0.06 ), vec3( 2.2 ) );
}
vec3 RRTAndODTFit( vec3 v ) {
	vec3 a = v * ( v + 0.0245786 ) - 0.000090537;
	vec3 b = v * ( 0.983729 * v + 0.4329510 ) + 0.238081;
	return a / b;
}
vec3 ACESFilmicToneMapping( vec3 color ) {
	const mat3 ACESInputMat = mat3(
		vec3( 0.59719, 0.07600, 0.02840 ),		vec3( 0.35458, 0.90834, 0.13383 ),
		vec3( 0.04823, 0.01566, 0.83777 )
	);
	const mat3 ACESOutputMat = mat3(
		vec3(  1.60475, -0.10208, -0.00327 ),		vec3( -0.53108,  1.10813, -0.07276 ),
		vec3( -0.07367, -0.00605,  1.07602 )
	);
	color *= toneMappingExposure / 0.6;
	color = ACESInputMat * color;
	color = RRTAndODTFit( color );
	color = ACESOutputMat * color;
	return saturate( color );
}
const mat3 LINEAR_REC2020_TO_LINEAR_SRGB = mat3(
	vec3( 1.6605, - 0.1246, - 0.0182 ),
	vec3( - 0.5876, 1.1329, - 0.1006 ),
	vec3( - 0.0728, - 0.0083, 1.1187 )
);
const mat3 LINEAR_SRGB_TO_LINEAR_REC2020 = mat3(
	vec3( 0.6274, 0.0691, 0.0164 ),
	vec3( 0.3293, 0.9195, 0.0880 ),
	vec3( 0.0433, 0.0113, 0.8956 )
);
vec3 agxDefaultContrastApprox( vec3 x ) {
	vec3 x2 = x * x;
	vec3 x4 = x2 * x2;
	return + 15.5 * x4 * x2
		- 40.14 * x4 * x
		+ 31.96 * x4
		- 6.868 * x2 * x
		+ 0.4298 * x2
		+ 0.1191 * x
		- 0.00232;
}
vec3 AgXToneMapping( vec3 color ) {
	const mat3 AgXInsetMatrix = mat3(
		vec3( 0.856627153315983, 0.137318972929847, 0.11189821299995 ),
		vec3( 0.0951212405381588, 0.761241990602591, 0.0767994186031903 ),
		vec3( 0.0482516061458583, 0.101439036467562, 0.811302368396859 )
	);
	const mat3 AgXOutsetMatrix = mat3(
		vec3( 1.1271005818144368, - 0.1413297634984383, - 0.14132976349843826 ),
		vec3( - 0.11060664309660323, 1.157823702216272, - 0.11060664309660294 ),
		vec3( - 0.016493938717834573, - 0.016493938717834257, 1.2519364065950405 )
	);
	const float AgxMinEv = - 12.47393;	const float AgxMaxEv = 4.026069;
	color *= toneMappingExposure;
	color = LINEAR_SRGB_TO_LINEAR_REC2020 * color;
	color = AgXInsetMatrix * color;
	color = max( color, 1e-10 );	color = log2( color );
	color = ( color - AgxMinEv ) / ( AgxMaxEv - AgxMinEv );
	color = clamp( color, 0.0, 1.0 );
	color = agxDefaultContrastApprox( color );
	color = AgXOutsetMatrix * color;
	color = pow( max( vec3( 0.0 ), color ), vec3( 2.2 ) );
	color = LINEAR_REC2020_TO_LINEAR_SRGB * color;
	color = clamp( color, 0.0, 1.0 );
	return color;
}
vec3 NeutralToneMapping( vec3 color ) {
	const float StartCompression = 0.8 - 0.04;
	const float Desaturation = 0.15;
	color *= toneMappingExposure;
	float x = min( color.r, min( color.g, color.b ) );
	float offset = x < 0.08 ? x - 6.25 * x * x : 0.04;
	color -= offset;
	float peak = max( color.r, max( color.g, color.b ) );
	if ( peak < StartCompression ) return color;
	float d = 1. - StartCompression;
	float newPeak = 1. - d * d / ( peak + d - StartCompression );
	color *= newPeak / peak;
	float g = 1. - 1. / ( Desaturation * ( peak - newPeak ) + 1. );
	return mix( color, vec3( newPeak ), g );
}
vec3 CustomToneMapping( vec3 color ) { return color; }`,xy=`#ifdef USE_TRANSMISSION
	material.transmission = transmission;
	material.transmissionAlpha = 1.0;
	material.thickness = thickness;
	material.attenuationDistance = attenuationDistance;
	material.attenuationColor = attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		material.transmission *= texture2D( transmissionMap, vTransmissionMapUv ).r;
	#endif
	#ifdef USE_THICKNESSMAP
		material.thickness *= texture2D( thicknessMap, vThicknessMapUv ).g;
	#endif
	vec3 pos = vWorldPosition;
	vec3 v = normalize( cameraPosition - pos );
	vec3 n = inverseTransformDirection( normal, viewMatrix );
	vec4 transmitted = getIBLVolumeRefraction(
		n, v, material.roughness, material.diffuseColor, material.specularColor, material.specularF90,
		pos, modelMatrix, viewMatrix, projectionMatrix, material.dispersion, material.ior, material.thickness,
		material.attenuationColor, material.attenuationDistance );
	material.transmissionAlpha = mix( material.transmissionAlpha, transmitted.a, material.transmission );
	totalDiffuse = mix( totalDiffuse, transmitted.rgb, material.transmission );
#endif`,yy=`#ifdef USE_TRANSMISSION
	uniform float transmission;
	uniform float thickness;
	uniform float attenuationDistance;
	uniform vec3 attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		uniform sampler2D transmissionMap;
	#endif
	#ifdef USE_THICKNESSMAP
		uniform sampler2D thicknessMap;
	#endif
	uniform vec2 transmissionSamplerSize;
	uniform sampler2D transmissionSamplerMap;
	uniform mat4 modelMatrix;
	uniform mat4 projectionMatrix;
	varying vec3 vWorldPosition;
	float w0( float a ) {
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - a + 3.0 ) - 3.0 ) + 1.0 );
	}
	float w1( float a ) {
		return ( 1.0 / 6.0 ) * ( a *  a * ( 3.0 * a - 6.0 ) + 4.0 );
	}
	float w2( float a ){
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - 3.0 * a + 3.0 ) + 3.0 ) + 1.0 );
	}
	float w3( float a ) {
		return ( 1.0 / 6.0 ) * ( a * a * a );
	}
	float g0( float a ) {
		return w0( a ) + w1( a );
	}
	float g1( float a ) {
		return w2( a ) + w3( a );
	}
	float h0( float a ) {
		return - 1.0 + w1( a ) / ( w0( a ) + w1( a ) );
	}
	float h1( float a ) {
		return 1.0 + w3( a ) / ( w2( a ) + w3( a ) );
	}
	vec4 bicubic( sampler2D tex, vec2 uv, vec4 texelSize, float lod ) {
		uv = uv * texelSize.zw + 0.5;
		vec2 iuv = floor( uv );
		vec2 fuv = fract( uv );
		float g0x = g0( fuv.x );
		float g1x = g1( fuv.x );
		float h0x = h0( fuv.x );
		float h1x = h1( fuv.x );
		float h0y = h0( fuv.y );
		float h1y = h1( fuv.y );
		vec2 p0 = ( vec2( iuv.x + h0x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p1 = ( vec2( iuv.x + h1x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p2 = ( vec2( iuv.x + h0x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		vec2 p3 = ( vec2( iuv.x + h1x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		return g0( fuv.y ) * ( g0x * textureLod( tex, p0, lod ) + g1x * textureLod( tex, p1, lod ) ) +
			g1( fuv.y ) * ( g0x * textureLod( tex, p2, lod ) + g1x * textureLod( tex, p3, lod ) );
	}
	vec4 textureBicubic( sampler2D sampler, vec2 uv, float lod ) {
		vec2 fLodSize = vec2( textureSize( sampler, int( lod ) ) );
		vec2 cLodSize = vec2( textureSize( sampler, int( lod + 1.0 ) ) );
		vec2 fLodSizeInv = 1.0 / fLodSize;
		vec2 cLodSizeInv = 1.0 / cLodSize;
		vec4 fSample = bicubic( sampler, uv, vec4( fLodSizeInv, fLodSize ), floor( lod ) );
		vec4 cSample = bicubic( sampler, uv, vec4( cLodSizeInv, cLodSize ), ceil( lod ) );
		return mix( fSample, cSample, fract( lod ) );
	}
	vec3 getVolumeTransmissionRay( const in vec3 n, const in vec3 v, const in float thickness, const in float ior, const in mat4 modelMatrix ) {
		vec3 refractionVector = refract( - v, normalize( n ), 1.0 / ior );
		vec3 modelScale;
		modelScale.x = length( vec3( modelMatrix[ 0 ].xyz ) );
		modelScale.y = length( vec3( modelMatrix[ 1 ].xyz ) );
		modelScale.z = length( vec3( modelMatrix[ 2 ].xyz ) );
		return normalize( refractionVector ) * thickness * modelScale;
	}
	float applyIorToRoughness( const in float roughness, const in float ior ) {
		return roughness * clamp( ior * 2.0 - 2.0, 0.0, 1.0 );
	}
	vec4 getTransmissionSample( const in vec2 fragCoord, const in float roughness, const in float ior ) {
		float lod = log2( transmissionSamplerSize.x ) * applyIorToRoughness( roughness, ior );
		return textureBicubic( transmissionSamplerMap, fragCoord.xy, lod );
	}
	vec3 volumeAttenuation( const in float transmissionDistance, const in vec3 attenuationColor, const in float attenuationDistance ) {
		if ( isinf( attenuationDistance ) ) {
			return vec3( 1.0 );
		} else {
			vec3 attenuationCoefficient = -log( attenuationColor ) / attenuationDistance;
			vec3 transmittance = exp( - attenuationCoefficient * transmissionDistance );			return transmittance;
		}
	}
	vec4 getIBLVolumeRefraction( const in vec3 n, const in vec3 v, const in float roughness, const in vec3 diffuseColor,
		const in vec3 specularColor, const in float specularF90, const in vec3 position, const in mat4 modelMatrix,
		const in mat4 viewMatrix, const in mat4 projMatrix, const in float dispersion, const in float ior, const in float thickness,
		const in vec3 attenuationColor, const in float attenuationDistance ) {
		vec4 transmittedLight;
		vec3 transmittance;
		#ifdef USE_DISPERSION
			float halfSpread = ( ior - 1.0 ) * 0.025 * dispersion;
			vec3 iors = vec3( ior - halfSpread, ior, ior + halfSpread );
			for ( int i = 0; i < 3; i ++ ) {
				vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, iors[ i ], modelMatrix );
				vec3 refractedRayExit = position + transmissionRay;
				vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
				vec2 refractionCoords = ndcPos.xy / ndcPos.w;
				refractionCoords += 1.0;
				refractionCoords /= 2.0;
				vec4 transmissionSample = getTransmissionSample( refractionCoords, roughness, iors[ i ] );
				transmittedLight[ i ] = transmissionSample[ i ];
				transmittedLight.a += transmissionSample.a;
				transmittance[ i ] = diffuseColor[ i ] * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance )[ i ];
			}
			transmittedLight.a /= 3.0;
		#else
			vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, ior, modelMatrix );
			vec3 refractedRayExit = position + transmissionRay;
			vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
			vec2 refractionCoords = ndcPos.xy / ndcPos.w;
			refractionCoords += 1.0;
			refractionCoords /= 2.0;
			transmittedLight = getTransmissionSample( refractionCoords, roughness, ior );
			transmittance = diffuseColor * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance );
		#endif
		vec3 attenuatedColor = transmittance * transmittedLight.rgb;
		vec3 F = EnvironmentBRDF( n, v, specularColor, specularF90, roughness );
		float transmittanceFactor = ( transmittance.r + transmittance.g + transmittance.b ) / 3.0;
		return vec4( ( 1.0 - F ) * attenuatedColor, 1.0 - ( 1.0 - transmittedLight.a ) * transmittanceFactor );
	}
#endif`,vy=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_SPECULARMAP
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,_y=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	uniform mat3 mapTransform;
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	uniform mat3 alphaMapTransform;
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	uniform mat3 lightMapTransform;
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	uniform mat3 aoMapTransform;
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	uniform mat3 bumpMapTransform;
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	uniform mat3 normalMapTransform;
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_DISPLACEMENTMAP
	uniform mat3 displacementMapTransform;
	varying vec2 vDisplacementMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	uniform mat3 emissiveMapTransform;
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	uniform mat3 metalnessMapTransform;
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	uniform mat3 roughnessMapTransform;
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	uniform mat3 anisotropyMapTransform;
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	uniform mat3 clearcoatMapTransform;
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform mat3 clearcoatNormalMapTransform;
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform mat3 clearcoatRoughnessMapTransform;
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	uniform mat3 sheenColorMapTransform;
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	uniform mat3 sheenRoughnessMapTransform;
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	uniform mat3 iridescenceMapTransform;
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform mat3 iridescenceThicknessMapTransform;
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SPECULARMAP
	uniform mat3 specularMapTransform;
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	uniform mat3 specularColorMapTransform;
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	uniform mat3 specularIntensityMapTransform;
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,My=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	vUv = vec3( uv, 1 ).xy;
#endif
#ifdef USE_MAP
	vMapUv = ( mapTransform * vec3( MAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ALPHAMAP
	vAlphaMapUv = ( alphaMapTransform * vec3( ALPHAMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_LIGHTMAP
	vLightMapUv = ( lightMapTransform * vec3( LIGHTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_AOMAP
	vAoMapUv = ( aoMapTransform * vec3( AOMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_BUMPMAP
	vBumpMapUv = ( bumpMapTransform * vec3( BUMPMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_NORMALMAP
	vNormalMapUv = ( normalMapTransform * vec3( NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DISPLACEMENTMAP
	vDisplacementMapUv = ( displacementMapTransform * vec3( DISPLACEMENTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_EMISSIVEMAP
	vEmissiveMapUv = ( emissiveMapTransform * vec3( EMISSIVEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_METALNESSMAP
	vMetalnessMapUv = ( metalnessMapTransform * vec3( METALNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ROUGHNESSMAP
	vRoughnessMapUv = ( roughnessMapTransform * vec3( ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ANISOTROPYMAP
	vAnisotropyMapUv = ( anisotropyMapTransform * vec3( ANISOTROPYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOATMAP
	vClearcoatMapUv = ( clearcoatMapTransform * vec3( CLEARCOATMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	vClearcoatNormalMapUv = ( clearcoatNormalMapTransform * vec3( CLEARCOAT_NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	vClearcoatRoughnessMapUv = ( clearcoatRoughnessMapTransform * vec3( CLEARCOAT_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCEMAP
	vIridescenceMapUv = ( iridescenceMapTransform * vec3( IRIDESCENCEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	vIridescenceThicknessMapUv = ( iridescenceThicknessMapTransform * vec3( IRIDESCENCE_THICKNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_COLORMAP
	vSheenColorMapUv = ( sheenColorMapTransform * vec3( SHEEN_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	vSheenRoughnessMapUv = ( sheenRoughnessMapTransform * vec3( SHEEN_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULARMAP
	vSpecularMapUv = ( specularMapTransform * vec3( SPECULARMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_COLORMAP
	vSpecularColorMapUv = ( specularColorMapTransform * vec3( SPECULAR_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	vSpecularIntensityMapUv = ( specularIntensityMapTransform * vec3( SPECULAR_INTENSITYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_TRANSMISSIONMAP
	vTransmissionMapUv = ( transmissionMapTransform * vec3( TRANSMISSIONMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_THICKNESSMAP
	vThicknessMapUv = ( thicknessMapTransform * vec3( THICKNESSMAP_UV, 1 ) ).xy;
#endif`,by=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`,Sy=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,wy=`uniform sampler2D t2D;
uniform float backgroundIntensity;
varying vec2 vUv;
void main() {
	vec4 texColor = texture2D( t2D, vUv );
	#ifdef DECODE_VIDEO_TEXTURE
		texColor = vec4( mix( pow( texColor.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), texColor.rgb * 0.0773993808, vec3( lessThanEqual( texColor.rgb, vec3( 0.04045 ) ) ) ), texColor.w );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Ey=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,Ty=`#ifdef ENVMAP_TYPE_CUBE
	uniform samplerCube envMap;
#elif defined( ENVMAP_TYPE_CUBE_UV )
	uniform sampler2D envMap;
#endif
uniform float flipEnvMap;
uniform float backgroundBlurriness;
uniform float backgroundIntensity;
uniform mat3 backgroundRotation;
varying vec3 vWorldDirection;
#include <cube_uv_reflection_fragment>
void main() {
	#ifdef ENVMAP_TYPE_CUBE
		vec4 texColor = textureCube( envMap, backgroundRotation * vec3( flipEnvMap * vWorldDirection.x, vWorldDirection.yz ) );
	#elif defined( ENVMAP_TYPE_CUBE_UV )
		vec4 texColor = textureCubeUV( envMap, backgroundRotation * vWorldDirection, backgroundBlurriness );
	#else
		vec4 texColor = vec4( 0.0, 0.0, 0.0, 1.0 );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Ay=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,Cy=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Ry=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
varying vec2 vHighPrecisionZW;
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vHighPrecisionZW = gl_Position.zw;
}`,Py=`#if DEPTH_PACKING == 3200
	uniform float opacity;
#endif
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
varying vec2 vHighPrecisionZW;
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#if DEPTH_PACKING == 3200
		diffuseColor.a = opacity;
	#endif
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <logdepthbuf_fragment>
	#ifdef USE_REVERSED_DEPTH_BUFFER
		float fragCoordZ = vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ];
	#else
		float fragCoordZ = 0.5 * vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ] + 0.5;
	#endif
	#if DEPTH_PACKING == 3200
		gl_FragColor = vec4( vec3( 1.0 - fragCoordZ ), opacity );
	#elif DEPTH_PACKING == 3201
		gl_FragColor = packDepthToRGBA( fragCoordZ );
	#elif DEPTH_PACKING == 3202
		gl_FragColor = vec4( packDepthToRGB( fragCoordZ ), 1.0 );
	#elif DEPTH_PACKING == 3203
		gl_FragColor = vec4( packDepthToRG( fragCoordZ ), 0.0, 1.0 );
	#endif
}`,Iy=`#define DISTANCE
varying vec3 vWorldPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <worldpos_vertex>
	#include <clipping_planes_vertex>
	vWorldPosition = worldPosition.xyz;
}`,Ly=`#define DISTANCE
uniform vec3 referencePosition;
uniform float nearDistance;
uniform float farDistance;
varying vec3 vWorldPosition;
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <clipping_planes_pars_fragment>
void main () {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	float dist = length( vWorldPosition - referencePosition );
	dist = ( dist - nearDistance ) / ( farDistance - nearDistance );
	dist = saturate( dist );
	gl_FragColor = packDepthToRGBA( dist );
}`,Dy=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,Ny=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Uy=`uniform float scale;
attribute float lineDistance;
varying float vLineDistance;
#include <common>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	vLineDistance = scale * lineDistance;
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,Fy=`uniform vec3 diffuse;
uniform float opacity;
uniform float dashSize;
uniform float totalSize;
varying float vLineDistance;
#include <common>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	if ( mod( vLineDistance, totalSize ) > dashSize ) {
		discard;
	}
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,Oy=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#if defined ( USE_ENVMAP ) || defined ( USE_SKINNING )
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinbase_vertex>
		#include <skinnormal_vertex>
		#include <defaultnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <fog_vertex>
}`,zy=`uniform vec3 diffuse;
uniform float opacity;
#ifndef FLAT_SHADED
	varying vec3 vNormal;
#endif
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		reflectedLight.indirectDiffuse += lightMapTexel.rgb * lightMapIntensity * RECIPROCAL_PI;
	#else
		reflectedLight.indirectDiffuse += vec3( 1.0 );
	#endif
	#include <aomap_fragment>
	reflectedLight.indirectDiffuse *= diffuseColor.rgb;
	vec3 outgoingLight = reflectedLight.indirectDiffuse;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,By=`#define LAMBERT
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,ky=`#define LAMBERT
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_lambert_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_lambert_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Hy=`#define MATCAP
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <displacementmap_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
	vViewPosition = - mvPosition.xyz;
}`,Vy=`#define MATCAP
uniform vec3 diffuse;
uniform float opacity;
uniform sampler2D matcap;
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	vec3 viewDir = normalize( vViewPosition );
	vec3 x = normalize( vec3( viewDir.z, 0.0, - viewDir.x ) );
	vec3 y = cross( viewDir, x );
	vec2 uv = vec2( dot( x, normal ), dot( y, normal ) ) * 0.495 + 0.5;
	#ifdef USE_MATCAP
		vec4 matcapColor = texture2D( matcap, uv );
	#else
		vec4 matcapColor = vec4( vec3( mix( 0.2, 0.8, uv.y ) ), 1.0 );
	#endif
	vec3 outgoingLight = diffuseColor.rgb * matcapColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Gy=`#define NORMAL
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	vViewPosition = - mvPosition.xyz;
#endif
}`,Wy=`#define NORMAL
uniform float opacity;
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <packing>
#include <uv_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 0.0, 0.0, 0.0, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	gl_FragColor = vec4( packNormalToRGB( normal ), diffuseColor.a );
	#ifdef OPAQUE
		gl_FragColor.a = 1.0;
	#endif
}`,Xy=`#define PHONG
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,Yy=`#define PHONG
uniform vec3 diffuse;
uniform vec3 emissive;
uniform vec3 specular;
uniform float shininess;
uniform float opacity;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_phong_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_phong_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + reflectedLight.directSpecular + reflectedLight.indirectSpecular + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,qy=`#define STANDARD
varying vec3 vViewPosition;
#ifdef USE_TRANSMISSION
	varying vec3 vWorldPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
#ifdef USE_TRANSMISSION
	vWorldPosition = worldPosition.xyz;
#endif
}`,Zy=`#define STANDARD
#ifdef PHYSICAL
	#define IOR
	#define USE_SPECULAR
#endif
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float roughness;
uniform float metalness;
uniform float opacity;
#ifdef IOR
	uniform float ior;
#endif
#ifdef USE_SPECULAR
	uniform float specularIntensity;
	uniform vec3 specularColor;
	#ifdef USE_SPECULAR_COLORMAP
		uniform sampler2D specularColorMap;
	#endif
	#ifdef USE_SPECULAR_INTENSITYMAP
		uniform sampler2D specularIntensityMap;
	#endif
#endif
#ifdef USE_CLEARCOAT
	uniform float clearcoat;
	uniform float clearcoatRoughness;
#endif
#ifdef USE_DISPERSION
	uniform float dispersion;
#endif
#ifdef USE_IRIDESCENCE
	uniform float iridescence;
	uniform float iridescenceIOR;
	uniform float iridescenceThicknessMinimum;
	uniform float iridescenceThicknessMaximum;
#endif
#ifdef USE_SHEEN
	uniform vec3 sheenColor;
	uniform float sheenRoughness;
	#ifdef USE_SHEEN_COLORMAP
		uniform sampler2D sheenColorMap;
	#endif
	#ifdef USE_SHEEN_ROUGHNESSMAP
		uniform sampler2D sheenRoughnessMap;
	#endif
#endif
#ifdef USE_ANISOTROPY
	uniform vec2 anisotropyVector;
	#ifdef USE_ANISOTROPYMAP
		uniform sampler2D anisotropyMap;
	#endif
#endif
varying vec3 vViewPosition;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <iridescence_fragment>
#include <cube_uv_reflection_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_physical_pars_fragment>
#include <transmission_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <clearcoat_pars_fragment>
#include <iridescence_pars_fragment>
#include <roughnessmap_pars_fragment>
#include <metalnessmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <roughnessmap_fragment>
	#include <metalnessmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <clearcoat_normal_fragment_begin>
	#include <clearcoat_normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_physical_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 totalDiffuse = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse;
	vec3 totalSpecular = reflectedLight.directSpecular + reflectedLight.indirectSpecular;
	#include <transmission_fragment>
	vec3 outgoingLight = totalDiffuse + totalSpecular + totalEmissiveRadiance;
	#ifdef USE_SHEEN
		float sheenEnergyComp = 1.0 - 0.157 * max3( material.sheenColor );
		outgoingLight = outgoingLight * sheenEnergyComp + sheenSpecularDirect + sheenSpecularIndirect;
	#endif
	#ifdef USE_CLEARCOAT
		float dotNVcc = saturate( dot( geometryClearcoatNormal, geometryViewDir ) );
		vec3 Fcc = F_Schlick( material.clearcoatF0, material.clearcoatF90, dotNVcc );
		outgoingLight = outgoingLight * ( 1.0 - material.clearcoat * Fcc ) + ( clearcoatSpecularDirect + clearcoatSpecularIndirect ) * material.clearcoat;
	#endif
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Ky=`#define TOON
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,Jy=`#define TOON
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <gradientmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_toon_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_toon_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,jy=`uniform float size;
uniform float scale;
#include <common>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
#ifdef USE_POINTS_UV
	varying vec2 vUv;
	uniform mat3 uvTransform;
#endif
void main() {
	#ifdef USE_POINTS_UV
		vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	#endif
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	gl_PointSize = size;
	#ifdef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) gl_PointSize *= ( scale / - mvPosition.z );
	#endif
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <fog_vertex>
}`,Qy=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <color_pars_fragment>
#include <map_particle_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_particle_fragment>
	#include <color_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,$y=`#include <common>
#include <batching_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <shadowmap_pars_vertex>
void main() {
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,e1=`uniform vec3 color;
uniform float opacity;
#include <common>
#include <packing>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <logdepthbuf_pars_fragment>
#include <shadowmap_pars_fragment>
#include <shadowmask_pars_fragment>
void main() {
	#include <logdepthbuf_fragment>
	gl_FragColor = vec4( color, opacity * ( 1.0 - getShadowMask() ) );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`,t1=`uniform float rotation;
uniform vec2 center;
#include <common>
#include <uv_pars_vertex>
#include <fog_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	vec4 mvPosition = modelViewMatrix[ 3 ];
	vec2 scale = vec2( length( modelMatrix[ 0 ].xyz ), length( modelMatrix[ 1 ].xyz ) );
	#ifndef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) scale *= - mvPosition.z;
	#endif
	vec2 alignedPosition = ( position.xy - ( center - vec2( 0.5 ) ) ) * scale;
	vec2 rotatedPosition;
	rotatedPosition.x = cos( rotation ) * alignedPosition.x - sin( rotation ) * alignedPosition.y;
	rotatedPosition.y = sin( rotation ) * alignedPosition.x + cos( rotation ) * alignedPosition.y;
	mvPosition.xy += rotatedPosition;
	gl_Position = projectionMatrix * mvPosition;
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,n1=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`,bt={alphahash_fragment:wg,alphahash_pars_fragment:Eg,alphamap_fragment:Tg,alphamap_pars_fragment:Ag,alphatest_fragment:Cg,alphatest_pars_fragment:Rg,aomap_fragment:Pg,aomap_pars_fragment:Ig,batching_pars_vertex:Lg,batching_vertex:Dg,begin_vertex:Ng,beginnormal_vertex:Ug,bsdfs:Fg,iridescence_fragment:Og,bumpmap_pars_fragment:zg,clipping_planes_fragment:Bg,clipping_planes_pars_fragment:kg,clipping_planes_pars_vertex:Hg,clipping_planes_vertex:Vg,color_fragment:Gg,color_pars_fragment:Wg,color_pars_vertex:Xg,color_vertex:Yg,common:qg,cube_uv_reflection_fragment:Zg,defaultnormal_vertex:Kg,displacementmap_pars_vertex:Jg,displacementmap_vertex:jg,emissivemap_fragment:Qg,emissivemap_pars_fragment:$g,colorspace_fragment:ex,colorspace_pars_fragment:tx,envmap_fragment:nx,envmap_common_pars_fragment:ix,envmap_pars_fragment:sx,envmap_pars_vertex:rx,envmap_physical_pars_fragment:gx,envmap_vertex:ox,fog_vertex:ax,fog_pars_vertex:lx,fog_fragment:cx,fog_pars_fragment:hx,gradientmap_pars_fragment:ux,lightmap_pars_fragment:fx,lights_lambert_fragment:dx,lights_lambert_pars_fragment:px,lights_pars_begin:mx,lights_toon_fragment:xx,lights_toon_pars_fragment:yx,lights_phong_fragment:vx,lights_phong_pars_fragment:_x,lights_physical_fragment:Mx,lights_physical_pars_fragment:bx,lights_fragment_begin:Sx,lights_fragment_maps:wx,lights_fragment_end:Ex,logdepthbuf_fragment:Tx,logdepthbuf_pars_fragment:Ax,logdepthbuf_pars_vertex:Cx,logdepthbuf_vertex:Rx,map_fragment:Px,map_pars_fragment:Ix,map_particle_fragment:Lx,map_particle_pars_fragment:Dx,metalnessmap_fragment:Nx,metalnessmap_pars_fragment:Ux,morphinstance_vertex:Fx,morphcolor_vertex:Ox,morphnormal_vertex:zx,morphtarget_pars_vertex:Bx,morphtarget_vertex:kx,normal_fragment_begin:Hx,normal_fragment_maps:Vx,normal_pars_fragment:Gx,normal_pars_vertex:Wx,normal_vertex:Xx,normalmap_pars_fragment:Yx,clearcoat_normal_fragment_begin:qx,clearcoat_normal_fragment_maps:Zx,clearcoat_pars_fragment:Kx,iridescence_pars_fragment:Jx,opaque_fragment:jx,packing:Qx,premultiplied_alpha_fragment:$x,project_vertex:ey,dithering_fragment:ty,dithering_pars_fragment:ny,roughnessmap_fragment:iy,roughnessmap_pars_fragment:sy,shadowmap_pars_fragment:ry,shadowmap_pars_vertex:oy,shadowmap_vertex:ay,shadowmask_pars_fragment:ly,skinbase_vertex:cy,skinning_pars_vertex:hy,skinning_vertex:uy,skinnormal_vertex:fy,specularmap_fragment:dy,specularmap_pars_fragment:py,tonemapping_fragment:my,tonemapping_pars_fragment:gy,transmission_fragment:xy,transmission_pars_fragment:yy,uv_pars_fragment:vy,uv_pars_vertex:_y,uv_vertex:My,worldpos_vertex:by,background_vert:Sy,background_frag:wy,backgroundCube_vert:Ey,backgroundCube_frag:Ty,cube_vert:Ay,cube_frag:Cy,depth_vert:Ry,depth_frag:Py,distanceRGBA_vert:Iy,distanceRGBA_frag:Ly,equirect_vert:Dy,equirect_frag:Ny,linedashed_vert:Uy,linedashed_frag:Fy,meshbasic_vert:Oy,meshbasic_frag:zy,meshlambert_vert:By,meshlambert_frag:ky,meshmatcap_vert:Hy,meshmatcap_frag:Vy,meshnormal_vert:Gy,meshnormal_frag:Wy,meshphong_vert:Xy,meshphong_frag:Yy,meshphysical_vert:qy,meshphysical_frag:Zy,meshtoon_vert:Ky,meshtoon_frag:Jy,points_vert:jy,points_frag:Qy,shadow_vert:$y,shadow_frag:e1,sprite_vert:t1,sprite_frag:n1},Je={common:{diffuse:{value:new We(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new gt},alphaMap:{value:null},alphaMapTransform:{value:new gt},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new gt}},envmap:{envMap:{value:null},envMapRotation:{value:new gt},flipEnvMap:{value:-1},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new gt}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new gt}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new gt},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new gt},normalScale:{value:new qe(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new gt},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new gt}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new gt}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new gt}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new We(16777215)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMap:{value:[]},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotShadowMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMap:{value:[]},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null}},points:{diffuse:{value:new We(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new gt},alphaTest:{value:0},uvTransform:{value:new gt}},sprite:{diffuse:{value:new We(16777215)},opacity:{value:1},center:{value:new qe(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new gt},alphaMap:{value:null},alphaMapTransform:{value:new gt},alphaTest:{value:0}}},Vi={basic:{uniforms:On([Je.common,Je.specularmap,Je.envmap,Je.aomap,Je.lightmap,Je.fog]),vertexShader:bt.meshbasic_vert,fragmentShader:bt.meshbasic_frag},lambert:{uniforms:On([Je.common,Je.specularmap,Je.envmap,Je.aomap,Je.lightmap,Je.emissivemap,Je.bumpmap,Je.normalmap,Je.displacementmap,Je.fog,Je.lights,{emissive:{value:new We(0)}}]),vertexShader:bt.meshlambert_vert,fragmentShader:bt.meshlambert_frag},phong:{uniforms:On([Je.common,Je.specularmap,Je.envmap,Je.aomap,Je.lightmap,Je.emissivemap,Je.bumpmap,Je.normalmap,Je.displacementmap,Je.fog,Je.lights,{emissive:{value:new We(0)},specular:{value:new We(1118481)},shininess:{value:30}}]),vertexShader:bt.meshphong_vert,fragmentShader:bt.meshphong_frag},standard:{uniforms:On([Je.common,Je.envmap,Je.aomap,Je.lightmap,Je.emissivemap,Je.bumpmap,Je.normalmap,Je.displacementmap,Je.roughnessmap,Je.metalnessmap,Je.fog,Je.lights,{emissive:{value:new We(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:bt.meshphysical_vert,fragmentShader:bt.meshphysical_frag},toon:{uniforms:On([Je.common,Je.aomap,Je.lightmap,Je.emissivemap,Je.bumpmap,Je.normalmap,Je.displacementmap,Je.gradientmap,Je.fog,Je.lights,{emissive:{value:new We(0)}}]),vertexShader:bt.meshtoon_vert,fragmentShader:bt.meshtoon_frag},matcap:{uniforms:On([Je.common,Je.bumpmap,Je.normalmap,Je.displacementmap,Je.fog,{matcap:{value:null}}]),vertexShader:bt.meshmatcap_vert,fragmentShader:bt.meshmatcap_frag},points:{uniforms:On([Je.points,Je.fog]),vertexShader:bt.points_vert,fragmentShader:bt.points_frag},dashed:{uniforms:On([Je.common,Je.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:bt.linedashed_vert,fragmentShader:bt.linedashed_frag},depth:{uniforms:On([Je.common,Je.displacementmap]),vertexShader:bt.depth_vert,fragmentShader:bt.depth_frag},normal:{uniforms:On([Je.common,Je.bumpmap,Je.normalmap,Je.displacementmap,{opacity:{value:1}}]),vertexShader:bt.meshnormal_vert,fragmentShader:bt.meshnormal_frag},sprite:{uniforms:On([Je.sprite,Je.fog]),vertexShader:bt.sprite_vert,fragmentShader:bt.sprite_frag},background:{uniforms:{uvTransform:{value:new gt},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:bt.background_vert,fragmentShader:bt.background_frag},backgroundCube:{uniforms:{envMap:{value:null},flipEnvMap:{value:-1},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new gt}},vertexShader:bt.backgroundCube_vert,fragmentShader:bt.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:bt.cube_vert,fragmentShader:bt.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:bt.equirect_vert,fragmentShader:bt.equirect_frag},distanceRGBA:{uniforms:On([Je.common,Je.displacementmap,{referencePosition:{value:new D},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:bt.distanceRGBA_vert,fragmentShader:bt.distanceRGBA_frag},shadow:{uniforms:On([Je.lights,Je.fog,{color:{value:new We(0)},opacity:{value:1}}]),vertexShader:bt.shadow_vert,fragmentShader:bt.shadow_frag}};Vi.physical={uniforms:On([Vi.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new gt},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new gt},clearcoatNormalScale:{value:new qe(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new gt},dispersion:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new gt},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new gt},sheen:{value:0},sheenColor:{value:new We(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new gt},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new gt},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new gt},transmissionSamplerSize:{value:new qe},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new gt},attenuationDistance:{value:0},attenuationColor:{value:new We(0)},specularColor:{value:new We(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new gt},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new gt},anisotropyVector:{value:new qe},anisotropyMap:{value:null},anisotropyMapTransform:{value:new gt}}]),vertexShader:bt.meshphysical_vert,fragmentShader:bt.meshphysical_frag};var zc={r:0,b:0,g:0},ur=new fi,i1=new Et;function s1(i,e,t,n,s,r,o){let a=new We(0),l=r===!0?0:1,c,h,u=null,f=0,d=null;function x(M){let y=M.isScene===!0?M.background:null;return y&&y.isTexture&&(y=(M.backgroundBlurriness>0?t:e).get(y)),y}function g(M){let y=!1,_=x(M);_===null?m(a,l):_&&_.isColor&&(m(_,1),y=!0);let b=i.xr.getEnvironmentBlendMode();b==="additive"?n.buffers.color.setClear(0,0,0,1,o):b==="alpha-blend"&&n.buffers.color.setClear(0,0,0,0,o),(i.autoClear||y)&&(n.buffers.depth.setTest(!0),n.buffers.depth.setMask(!0),n.buffers.color.setMask(!0),i.clear(i.autoClearColor,i.autoClearDepth,i.autoClearStencil))}function p(M,y){let _=x(y);_&&(_.isCubeTexture||_.mapping===ca)?(h===void 0&&(h=new ut(new an(1,1,1),new Bt({name:"BackgroundCubeMaterial",uniforms:hr(Vi.backgroundCube.uniforms),vertexShader:Vi.backgroundCube.vertexShader,fragmentShader:Vi.backgroundCube.fragmentShader,side:Sn,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),h.geometry.deleteAttribute("normal"),h.geometry.deleteAttribute("uv"),h.onBeforeRender=function(b,A,I){this.matrixWorld.copyPosition(I.matrixWorld)},Object.defineProperty(h.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),s.update(h)),ur.copy(y.backgroundRotation),ur.x*=-1,ur.y*=-1,ur.z*=-1,_.isCubeTexture&&_.isRenderTargetTexture===!1&&(ur.y*=-1,ur.z*=-1),h.material.uniforms.envMap.value=_,h.material.uniforms.flipEnvMap.value=_.isCubeTexture&&_.isRenderTargetTexture===!1?-1:1,h.material.uniforms.backgroundBlurriness.value=y.backgroundBlurriness,h.material.uniforms.backgroundIntensity.value=y.backgroundIntensity,h.material.uniforms.backgroundRotation.value.setFromMatrix4(i1.makeRotationFromEuler(ur)),h.material.toneMapped=It.getTransfer(_.colorSpace)!==kt,(u!==_||f!==_.version||d!==i.toneMapping)&&(h.material.needsUpdate=!0,u=_,f=_.version,d=i.toneMapping),h.layers.enableAll(),M.unshift(h,h.geometry,h.material,0,0,null)):_&&_.isTexture&&(c===void 0&&(c=new ut(new fn(2,2),new Bt({name:"BackgroundMaterial",uniforms:hr(Vi.background.uniforms),vertexShader:Vi.background.vertexShader,fragmentShader:Vi.background.fragmentShader,side:us,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),c.geometry.deleteAttribute("normal"),Object.defineProperty(c.material,"map",{get:function(){return this.uniforms.t2D.value}}),s.update(c)),c.material.uniforms.t2D.value=_,c.material.uniforms.backgroundIntensity.value=y.backgroundIntensity,c.material.toneMapped=It.getTransfer(_.colorSpace)!==kt,_.matrixAutoUpdate===!0&&_.updateMatrix(),c.material.uniforms.uvTransform.value.copy(_.matrix),(u!==_||f!==_.version||d!==i.toneMapping)&&(c.material.needsUpdate=!0,u=_,f=_.version,d=i.toneMapping),c.layers.enableAll(),M.unshift(c,c.geometry,c.material,0,0,null))}function m(M,y){M.getRGB(zc,Iu(i)),n.buffers.color.setClear(zc.r,zc.g,zc.b,y,o)}function T(){h!==void 0&&(h.geometry.dispose(),h.material.dispose(),h=void 0),c!==void 0&&(c.geometry.dispose(),c.material.dispose(),c=void 0)}return{getClearColor:function(){return a},setClearColor:function(M,y=1){a.set(M),l=y,m(a,l)},getClearAlpha:function(){return l},setClearAlpha:function(M){l=M,m(a,l)},render:g,addToRenderList:p,dispose:T}}function r1(i,e){let t=i.getParameter(i.MAX_VERTEX_ATTRIBS),n={},s=f(null),r=s,o=!1;function a(w,R,N,O,H){let L=!1,V=u(O,N,R);r!==V&&(r=V,c(r.object)),L=d(w,O,N,H),L&&x(w,O,N,H),H!==null&&e.update(H,i.ELEMENT_ARRAY_BUFFER),(L||o)&&(o=!1,y(w,R,N,O),H!==null&&i.bindBuffer(i.ELEMENT_ARRAY_BUFFER,e.get(H).buffer))}function l(){return i.createVertexArray()}function c(w){return i.bindVertexArray(w)}function h(w){return i.deleteVertexArray(w)}function u(w,R,N){let O=N.wireframe===!0,H=n[w.id];H===void 0&&(H={},n[w.id]=H);let L=H[R.id];L===void 0&&(L={},H[R.id]=L);let V=L[O];return V===void 0&&(V=f(l()),L[O]=V),V}function f(w){let R=[],N=[],O=[];for(let H=0;H<t;H++)R[H]=0,N[H]=0,O[H]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:R,enabledAttributes:N,attributeDivisors:O,object:w,attributes:{},index:null}}function d(w,R,N,O){let H=r.attributes,L=R.attributes,V=0,le=N.getAttributes();for(let Z in le)if(le[Z].location>=0){let Ce=H[Z],ze=L[Z];if(ze===void 0&&(Z==="instanceMatrix"&&w.instanceMatrix&&(ze=w.instanceMatrix),Z==="instanceColor"&&w.instanceColor&&(ze=w.instanceColor)),Ce===void 0||Ce.attribute!==ze||ze&&Ce.data!==ze.data)return!0;V++}return r.attributesNum!==V||r.index!==O}function x(w,R,N,O){let H={},L=R.attributes,V=0,le=N.getAttributes();for(let Z in le)if(le[Z].location>=0){let Ce=L[Z];Ce===void 0&&(Z==="instanceMatrix"&&w.instanceMatrix&&(Ce=w.instanceMatrix),Z==="instanceColor"&&w.instanceColor&&(Ce=w.instanceColor));let ze={};ze.attribute=Ce,Ce&&Ce.data&&(ze.data=Ce.data),H[Z]=ze,V++}r.attributes=H,r.attributesNum=V,r.index=O}function g(){let w=r.newAttributes;for(let R=0,N=w.length;R<N;R++)w[R]=0}function p(w){m(w,0)}function m(w,R){let N=r.newAttributes,O=r.enabledAttributes,H=r.attributeDivisors;N[w]=1,O[w]===0&&(i.enableVertexAttribArray(w),O[w]=1),H[w]!==R&&(i.vertexAttribDivisor(w,R),H[w]=R)}function T(){let w=r.newAttributes,R=r.enabledAttributes;for(let N=0,O=R.length;N<O;N++)R[N]!==w[N]&&(i.disableVertexAttribArray(N),R[N]=0)}function M(w,R,N,O,H,L,V){V===!0?i.vertexAttribIPointer(w,R,N,H,L):i.vertexAttribPointer(w,R,N,O,H,L)}function y(w,R,N,O){g();let H=O.attributes,L=N.getAttributes(),V=R.defaultAttributeValues;for(let le in L){let Z=L[le];if(Z.location>=0){let Ee=H[le];if(Ee===void 0&&(le==="instanceMatrix"&&w.instanceMatrix&&(Ee=w.instanceMatrix),le==="instanceColor"&&w.instanceColor&&(Ee=w.instanceColor)),Ee!==void 0){let Ce=Ee.normalized,ze=Ee.itemSize,Me=e.get(Ee);if(Me===void 0)continue;let ye=Me.buffer,de=Me.type,ve=Me.bytesPerElement,U=de===i.INT||de===i.UNSIGNED_INT||Ee.gpuType===nc;if(Ee.isInterleavedBufferAttribute){let X=Ee.data,se=X.stride,z=Ee.offset;if(X.isInstancedInterleavedBuffer){for(let Ae=0;Ae<Z.locationSize;Ae++)m(Z.location+Ae,X.meshPerAttribute);w.isInstancedMesh!==!0&&O._maxInstanceCount===void 0&&(O._maxInstanceCount=X.meshPerAttribute*X.count)}else for(let Ae=0;Ae<Z.locationSize;Ae++)p(Z.location+Ae);i.bindBuffer(i.ARRAY_BUFFER,ye);for(let Ae=0;Ae<Z.locationSize;Ae++)M(Z.location+Ae,ze/Z.locationSize,de,Ce,se*ve,(z+ze/Z.locationSize*Ae)*ve,U)}else{if(Ee.isInstancedBufferAttribute){for(let X=0;X<Z.locationSize;X++)m(Z.location+X,Ee.meshPerAttribute);w.isInstancedMesh!==!0&&O._maxInstanceCount===void 0&&(O._maxInstanceCount=Ee.meshPerAttribute*Ee.count)}else for(let X=0;X<Z.locationSize;X++)p(Z.location+X);i.bindBuffer(i.ARRAY_BUFFER,ye);for(let X=0;X<Z.locationSize;X++)M(Z.location+X,ze/Z.locationSize,de,Ce,ze*ve,ze/Z.locationSize*X*ve,U)}}else if(V!==void 0){let Ce=V[le];if(Ce!==void 0)switch(Ce.length){case 2:i.vertexAttrib2fv(Z.location,Ce);break;case 3:i.vertexAttrib3fv(Z.location,Ce);break;case 4:i.vertexAttrib4fv(Z.location,Ce);break;default:i.vertexAttrib1fv(Z.location,Ce)}}}}T()}function _(){I();for(let w in n){let R=n[w];for(let N in R){let O=R[N];for(let H in O)h(O[H].object),delete O[H];delete R[N]}delete n[w]}}function b(w){if(n[w.id]===void 0)return;let R=n[w.id];for(let N in R){let O=R[N];for(let H in O)h(O[H].object),delete O[H];delete R[N]}delete n[w.id]}function A(w){for(let R in n){let N=n[R];if(N[w.id]===void 0)continue;let O=N[w.id];for(let H in O)h(O[H].object),delete O[H];delete N[w.id]}}function I(){S(),o=!0,r!==s&&(r=s,c(r.object))}function S(){s.geometry=null,s.program=null,s.wireframe=!1}return{setup:a,reset:I,resetDefaultState:S,dispose:_,releaseStatesOfGeometry:b,releaseStatesOfProgram:A,initAttributes:g,enableAttribute:p,disableUnusedAttributes:T}}function o1(i,e,t){let n;function s(c){n=c}function r(c,h){i.drawArrays(n,c,h),t.update(h,n,1)}function o(c,h,u){u!==0&&(i.drawArraysInstanced(n,c,h,u),t.update(h,n,u))}function a(c,h,u){if(u===0)return;e.get("WEBGL_multi_draw").multiDrawArraysWEBGL(n,c,0,h,0,u);let d=0;for(let x=0;x<u;x++)d+=h[x];t.update(d,n,1)}function l(c,h,u,f){if(u===0)return;let d=e.get("WEBGL_multi_draw");if(d===null)for(let x=0;x<c.length;x++)o(c[x],h[x],f[x]);else{d.multiDrawArraysInstancedWEBGL(n,c,0,h,0,f,0,u);let x=0;for(let g=0;g<u;g++)x+=h[g]*f[g];t.update(x,n,1)}}this.setMode=s,this.render=r,this.renderInstances=o,this.renderMultiDraw=a,this.renderMultiDrawInstances=l}function a1(i,e,t,n){let s;function r(){if(s!==void 0)return s;if(e.has("EXT_texture_filter_anisotropic")===!0){let A=e.get("EXT_texture_filter_anisotropic");s=i.getParameter(A.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else s=0;return s}function o(A){return!(A!==mi&&n.convert(A)!==i.getParameter(i.IMPLEMENTATION_COLOR_READ_FORMAT))}function a(A){let I=A===wn&&(e.has("EXT_color_buffer_half_float")||e.has("EXT_color_buffer_float"));return!(A!==Ai&&n.convert(A)!==i.getParameter(i.IMPLEMENTATION_COLOR_READ_TYPE)&&A!==Ci&&!I)}function l(A){if(A==="highp"){if(i.getShaderPrecisionFormat(i.VERTEX_SHADER,i.HIGH_FLOAT).precision>0&&i.getShaderPrecisionFormat(i.FRAGMENT_SHADER,i.HIGH_FLOAT).precision>0)return"highp";A="mediump"}return A==="mediump"&&i.getShaderPrecisionFormat(i.VERTEX_SHADER,i.MEDIUM_FLOAT).precision>0&&i.getShaderPrecisionFormat(i.FRAGMENT_SHADER,i.MEDIUM_FLOAT).precision>0?"mediump":"lowp"}let c=t.precision!==void 0?t.precision:"highp",h=l(c);h!==c&&(console.warn("THREE.WebGLRenderer:",c,"not supported, using",h,"instead."),c=h);let u=t.logarithmicDepthBuffer===!0,f=t.reversedDepthBuffer===!0&&e.has("EXT_clip_control"),d=i.getParameter(i.MAX_TEXTURE_IMAGE_UNITS),x=i.getParameter(i.MAX_VERTEX_TEXTURE_IMAGE_UNITS),g=i.getParameter(i.MAX_TEXTURE_SIZE),p=i.getParameter(i.MAX_CUBE_MAP_TEXTURE_SIZE),m=i.getParameter(i.MAX_VERTEX_ATTRIBS),T=i.getParameter(i.MAX_VERTEX_UNIFORM_VECTORS),M=i.getParameter(i.MAX_VARYING_VECTORS),y=i.getParameter(i.MAX_FRAGMENT_UNIFORM_VECTORS),_=x>0,b=i.getParameter(i.MAX_SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:r,getMaxPrecision:l,textureFormatReadable:o,textureTypeReadable:a,precision:c,logarithmicDepthBuffer:u,reversedDepthBuffer:f,maxTextures:d,maxVertexTextures:x,maxTextureSize:g,maxCubemapSize:p,maxAttributes:m,maxVertexUniforms:T,maxVaryings:M,maxFragmentUniforms:y,vertexTextures:_,maxSamples:b}}function l1(i){let e=this,t=null,n=0,s=!1,r=!1,o=new ui,a=new gt,l={value:null,needsUpdate:!1};this.uniform=l,this.numPlanes=0,this.numIntersection=0,this.init=function(u,f){let d=u.length!==0||f||n!==0||s;return s=f,n=u.length,d},this.beginShadows=function(){r=!0,h(null)},this.endShadows=function(){r=!1},this.setGlobalState=function(u,f){t=h(u,f,0)},this.setState=function(u,f,d){let x=u.clippingPlanes,g=u.clipIntersection,p=u.clipShadows,m=i.get(u);if(!s||x===null||x.length===0||r&&!p)r?h(null):c();else{let T=r?0:n,M=T*4,y=m.clippingState||null;l.value=y,y=h(x,f,M,d);for(let _=0;_!==M;++_)y[_]=t[_];m.clippingState=y,this.numIntersection=g?this.numPlanes:0,this.numPlanes+=T}};function c(){l.value!==t&&(l.value=t,l.needsUpdate=n>0),e.numPlanes=n,e.numIntersection=0}function h(u,f,d,x){let g=u!==null?u.length:0,p=null;if(g!==0){if(p=l.value,x!==!0||p===null){let m=d+g*4,T=f.matrixWorldInverse;a.getNormalMatrix(T),(p===null||p.length<m)&&(p=new Float32Array(m));for(let M=0,y=d;M!==g;++M,y+=4)o.copy(u[M]).applyMatrix4(T,a),o.normal.toArray(p,y),p[y+3]=o.constant}l.value=p,l.needsUpdate=!0}return e.numPlanes=g,e.numIntersection=0,p}}function c1(i){let e=new WeakMap;function t(o,a){return a===$l?o.mapping=lr:a===ec&&(o.mapping=cr),o}function n(o){if(o&&o.isTexture){let a=o.mapping;if(a===$l||a===ec)if(e.has(o)){let l=e.get(o).texture;return t(l,o.mapping)}else{let l=o.image;if(l&&l.height>0){let c=new gl(l.height);return c.fromEquirectangularTexture(i,o),e.set(o,c),o.addEventListener("dispose",s),t(c.texture,o.mapping)}else return null}}return o}function s(o){let a=o.target;a.removeEventListener("dispose",s);let l=e.get(a);l!==void 0&&(e.delete(a),l.dispose())}function r(){e=new WeakMap}return{get:n,dispose:r}}var lo=4,up=[.125,.215,.35,.446,.526,.582],pr=20,Fu=new ar,fp=new We,Ou=null,zu=0,Bu=0,ku=!1,dr=(1+Math.sqrt(5))/2,ao=1/dr,dp=[new D(-dr,ao,0),new D(dr,ao,0),new D(-ao,0,dr),new D(ao,0,dr),new D(0,dr,-ao),new D(0,dr,ao),new D(-1,1,-1),new D(1,1,-1),new D(-1,1,1),new D(1,1,1)],h1=new D,Hc=class{constructor(e){this._renderer=e,this._pingPongRenderTarget=null,this._lodMax=0,this._cubeSize=0,this._lodPlanes=[],this._sizeLods=[],this._sigmas=[],this._blurMaterial=null,this._cubemapMaterial=null,this._equirectMaterial=null,this._compileMaterial(this._blurMaterial)}fromScene(e,t=0,n=.1,s=100,r={}){let{size:o=256,position:a=h1}=r;Ou=this._renderer.getRenderTarget(),zu=this._renderer.getActiveCubeFace(),Bu=this._renderer.getActiveMipmapLevel(),ku=this._renderer.xr.enabled,this._renderer.xr.enabled=!1,this._setSize(o);let l=this._allocateTargets();return l.depthBuffer=!0,this._sceneToCubeUV(e,n,s,l,a),t>0&&this._blur(l,0,0,t),this._applyPMREM(l),this._cleanup(l),l}fromEquirectangular(e,t=null){return this._fromTexture(e,t)}fromCubemap(e,t=null){return this._fromTexture(e,t)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=gp(),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=mp(),this._compileMaterial(this._equirectMaterial))}dispose(){this._dispose(),this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose()}_setSize(e){this._lodMax=Math.floor(Math.log2(e)),this._cubeSize=Math.pow(2,this._lodMax)}_dispose(){this._blurMaterial!==null&&this._blurMaterial.dispose(),this._pingPongRenderTarget!==null&&this._pingPongRenderTarget.dispose();for(let e=0;e<this._lodPlanes.length;e++)this._lodPlanes[e].dispose()}_cleanup(e){this._renderer.setRenderTarget(Ou,zu,Bu),this._renderer.xr.enabled=ku,e.scissorTest=!1,Bc(e,0,0,e.width,e.height)}_fromTexture(e,t){e.mapping===lr||e.mapping===cr?this._setSize(e.image.length===0?16:e.image[0].width||e.image[0].image.width):this._setSize(e.image.width/4),Ou=this._renderer.getRenderTarget(),zu=this._renderer.getActiveCubeFace(),Bu=this._renderer.getActiveMipmapLevel(),ku=this._renderer.xr.enabled,this._renderer.xr.enabled=!1;let n=t||this._allocateTargets();return this._textureToCubeUV(e,n),this._applyPMREM(n),this._cleanup(n),n}_allocateTargets(){let e=3*Math.max(this._cubeSize,112),t=4*this._cubeSize,n={magFilter:yn,minFilter:yn,generateMipmaps:!1,type:wn,format:mi,colorSpace:ir,depthBuffer:!1},s=pp(e,t,n);if(this._pingPongRenderTarget===null||this._pingPongRenderTarget.width!==e||this._pingPongRenderTarget.height!==t){this._pingPongRenderTarget!==null&&this._dispose(),this._pingPongRenderTarget=pp(e,t,n);let{_lodMax:r}=this;({sizeLods:this._sizeLods,lodPlanes:this._lodPlanes,sigmas:this._sigmas}=u1(r)),this._blurMaterial=f1(r,e,t)}return s}_compileMaterial(e){let t=new ut(this._lodPlanes[0],e);this._renderer.compile(t,Fu)}_sceneToCubeUV(e,t,n,s,r){let l=new Mn(90,1,t,n),c=[1,-1,1,1,1,1],h=[1,1,1,-1,-1,-1],u=this._renderer,f=u.autoClear,d=u.toneMapping;u.getClearColor(fp),u.toneMapping=ps,u.autoClear=!1,u.state.buffers.depth.getReversed()&&(u.setRenderTarget(s),u.clearDepth(),u.setRenderTarget(null));let g=new Lt({name:"PMREM.Background",side:Sn,depthWrite:!1,depthTest:!1}),p=new ut(new an,g),m=!1,T=e.background;T?T.isColor&&(g.color.copy(T),e.background=null,m=!0):(g.color.copy(fp),m=!0);for(let M=0;M<6;M++){let y=M%3;y===0?(l.up.set(0,c[M],0),l.position.set(r.x,r.y,r.z),l.lookAt(r.x+h[M],r.y,r.z)):y===1?(l.up.set(0,0,c[M]),l.position.set(r.x,r.y,r.z),l.lookAt(r.x,r.y+h[M],r.z)):(l.up.set(0,c[M],0),l.position.set(r.x,r.y,r.z),l.lookAt(r.x,r.y,r.z+h[M]));let _=this._cubeSize;Bc(s,y*_,M>2?_:0,_,_),u.setRenderTarget(s),m&&u.render(p,l),u.render(e,l)}p.geometry.dispose(),p.material.dispose(),u.toneMapping=d,u.autoClear=f,e.background=T}_textureToCubeUV(e,t){let n=this._renderer,s=e.mapping===lr||e.mapping===cr;s?(this._cubemapMaterial===null&&(this._cubemapMaterial=gp()),this._cubemapMaterial.uniforms.flipEnvMap.value=e.isRenderTargetTexture===!1?-1:1):this._equirectMaterial===null&&(this._equirectMaterial=mp());let r=s?this._cubemapMaterial:this._equirectMaterial,o=new ut(this._lodPlanes[0],r),a=r.uniforms;a.envMap.value=e;let l=this._cubeSize;Bc(t,0,0,3*l,2*l),n.setRenderTarget(t),n.render(o,Fu)}_applyPMREM(e){let t=this._renderer,n=t.autoClear;t.autoClear=!1;let s=this._lodPlanes.length;for(let r=1;r<s;r++){let o=Math.sqrt(this._sigmas[r]*this._sigmas[r]-this._sigmas[r-1]*this._sigmas[r-1]),a=dp[(s-r-1)%dp.length];this._blur(e,r-1,r,o,a)}t.autoClear=n}_blur(e,t,n,s,r){let o=this._pingPongRenderTarget;this._halfBlur(e,o,t,n,s,"latitudinal",r),this._halfBlur(o,e,n,n,s,"longitudinal",r)}_halfBlur(e,t,n,s,r,o,a){let l=this._renderer,c=this._blurMaterial;o!=="latitudinal"&&o!=="longitudinal"&&console.error("blur direction must be either latitudinal or longitudinal!");let h=3,u=new ut(this._lodPlanes[s],c),f=c.uniforms,d=this._sizeLods[n]-1,x=isFinite(r)?Math.PI/(2*d):2*Math.PI/(2*pr-1),g=r/x,p=isFinite(r)?1+Math.floor(h*g):pr;p>pr&&console.warn(`sigmaRadians, ${r}, is too large and will clip, as it requested ${p} samples when the maximum is set to ${pr}`);let m=[],T=0;for(let A=0;A<pr;++A){let I=A/g,S=Math.exp(-I*I/2);m.push(S),A===0?T+=S:A<p&&(T+=2*S)}for(let A=0;A<m.length;A++)m[A]=m[A]/T;f.envMap.value=e.texture,f.samples.value=p,f.weights.value=m,f.latitudinal.value=o==="latitudinal",a&&(f.poleAxis.value=a);let{_lodMax:M}=this;f.dTheta.value=x,f.mipInt.value=M-n;let y=this._sizeLods[s],_=3*y*(s>M-lo?s-M+lo:0),b=4*(this._cubeSize-y);Bc(t,_,b,3*y,2*y),l.setRenderTarget(t),l.render(u,Fu)}};function u1(i){let e=[],t=[],n=[],s=i,r=i-lo+1+up.length;for(let o=0;o<r;o++){let a=Math.pow(2,s);t.push(a);let l=1/a;o>i-lo?l=up[o-i+lo-1]:o===0&&(l=0),n.push(l);let c=1/(a-2),h=-c,u=1+c,f=[h,h,u,h,u,u,h,h,u,u,h,u],d=6,x=6,g=3,p=2,m=1,T=new Float32Array(g*x*d),M=new Float32Array(p*x*d),y=new Float32Array(m*x*d);for(let b=0;b<d;b++){let A=b%3*2/3-1,I=b>2?0:-1,S=[A,I,0,A+2/3,I,0,A+2/3,I+1,0,A,I,0,A+2/3,I+1,0,A,I+1,0];T.set(S,g*x*b),M.set(f,p*x*b);let w=[b,b,b,b,b,b];y.set(w,m*x*b)}let _=new Kt;_.setAttribute("position",new xn(T,g)),_.setAttribute("uv",new xn(M,p)),_.setAttribute("faceIndex",new xn(y,m)),e.push(_),s>lo&&s--}return{lodPlanes:e,sizeLods:t,sigmas:n}}function pp(i,e,t){let n=new tn(i,e,t);return n.texture.mapping=ca,n.texture.name="PMREM.cubeUv",n.scissorTest=!0,n}function Bc(i,e,t,n,s){i.viewport.set(e,t,n,s),i.scissor.set(e,t,n,s)}function f1(i,e,t){let n=new Float32Array(pr),s=new D(0,1,0);return new Bt({name:"SphericalGaussianBlur",defines:{n:pr,CUBEUV_TEXEL_WIDTH:1/e,CUBEUV_TEXEL_HEIGHT:1/t,CUBEUV_MAX_MIP:`${i}.0`},uniforms:{envMap:{value:null},samples:{value:1},weights:{value:n},latitudinal:{value:!1},dTheta:{value:0},mipInt:{value:0},poleAxis:{value:s}},vertexShader:Ju(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			varying vec3 vOutputDirection;

			uniform sampler2D envMap;
			uniform int samples;
			uniform float weights[ n ];
			uniform bool latitudinal;
			uniform float dTheta;
			uniform float mipInt;
			uniform vec3 poleAxis;

			#define ENVMAP_TYPE_CUBE_UV
			#include <cube_uv_reflection_fragment>

			vec3 getSample( float theta, vec3 axis ) {

				float cosTheta = cos( theta );
				// Rodrigues' axis-angle rotation
				vec3 sampleDirection = vOutputDirection * cosTheta
					+ cross( axis, vOutputDirection ) * sin( theta )
					+ axis * dot( axis, vOutputDirection ) * ( 1.0 - cosTheta );

				return bilinearCubeUV( envMap, sampleDirection, mipInt );

			}

			void main() {

				vec3 axis = latitudinal ? poleAxis : cross( poleAxis, vOutputDirection );

				if ( all( equal( axis, vec3( 0.0 ) ) ) ) {

					axis = vec3( vOutputDirection.z, 0.0, - vOutputDirection.x );

				}

				axis = normalize( axis );

				gl_FragColor = vec4( 0.0, 0.0, 0.0, 1.0 );
				gl_FragColor.rgb += weights[ 0 ] * getSample( 0.0, axis );

				for ( int i = 1; i < n; i++ ) {

					if ( i >= samples ) {

						break;

					}

					float theta = dTheta * float( i );
					gl_FragColor.rgb += weights[ i ] * getSample( -1.0 * theta, axis );
					gl_FragColor.rgb += weights[ i ] * getSample( theta, axis );

				}

			}
		`,blending:Ei,depthTest:!1,depthWrite:!1})}function mp(){return new Bt({name:"EquirectangularToCubeUV",uniforms:{envMap:{value:null}},vertexShader:Ju(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			varying vec3 vOutputDirection;

			uniform sampler2D envMap;

			#include <common>

			void main() {

				vec3 outputDirection = normalize( vOutputDirection );
				vec2 uv = equirectUv( outputDirection );

				gl_FragColor = vec4( texture2D ( envMap, uv ).rgb, 1.0 );

			}
		`,blending:Ei,depthTest:!1,depthWrite:!1})}function gp(){return new Bt({name:"CubemapToCubeUV",uniforms:{envMap:{value:null},flipEnvMap:{value:-1}},vertexShader:Ju(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			uniform float flipEnvMap;

			varying vec3 vOutputDirection;

			uniform samplerCube envMap;

			void main() {

				gl_FragColor = textureCube( envMap, vec3( flipEnvMap * vOutputDirection.x, vOutputDirection.yz ) );

			}
		`,blending:Ei,depthTest:!1,depthWrite:!1})}function Ju(){return`

		precision mediump float;
		precision mediump int;

		attribute float faceIndex;

		varying vec3 vOutputDirection;

		// RH coordinate system; PMREM face-indexing convention
		vec3 getDirection( vec2 uv, float face ) {

			uv = 2.0 * uv - 1.0;

			vec3 direction = vec3( uv, 1.0 );

			if ( face == 0.0 ) {

				direction = direction.zyx; // ( 1, v, u ) pos x

			} else if ( face == 1.0 ) {

				direction = direction.xzy;
				direction.xz *= -1.0; // ( -u, 1, -v ) pos y

			} else if ( face == 2.0 ) {

				direction.x *= -1.0; // ( -u, v, 1 ) pos z

			} else if ( face == 3.0 ) {

				direction = direction.zyx;
				direction.xz *= -1.0; // ( -1, v, -u ) neg x

			} else if ( face == 4.0 ) {

				direction = direction.xzy;
				direction.xy *= -1.0; // ( -u, -1, v ) neg y

			} else if ( face == 5.0 ) {

				direction.z *= -1.0; // ( u, v, -1 ) neg z

			}

			return direction;

		}

		void main() {

			vOutputDirection = getDirection( uv, faceIndex );
			gl_Position = vec4( position, 1.0 );

		}
	`}function d1(i){let e=new WeakMap,t=null;function n(a){if(a&&a.isTexture){let l=a.mapping,c=l===$l||l===ec,h=l===lr||l===cr;if(c||h){let u=e.get(a),f=u!==void 0?u.texture.pmremVersion:0;if(a.isRenderTargetTexture&&a.pmremVersion!==f)return t===null&&(t=new Hc(i)),u=c?t.fromEquirectangular(a,u):t.fromCubemap(a,u),u.texture.pmremVersion=a.pmremVersion,e.set(a,u),u.texture;if(u!==void 0)return u.texture;{let d=a.image;return c&&d&&d.height>0||h&&d&&s(d)?(t===null&&(t=new Hc(i)),u=c?t.fromEquirectangular(a):t.fromCubemap(a),u.texture.pmremVersion=a.pmremVersion,e.set(a,u),a.addEventListener("dispose",r),u.texture):null}}}return a}function s(a){let l=0,c=6;for(let h=0;h<c;h++)a[h]!==void 0&&l++;return l===c}function r(a){let l=a.target;l.removeEventListener("dispose",r);let c=e.get(l);c!==void 0&&(e.delete(l),c.dispose())}function o(){e=new WeakMap,t!==null&&(t.dispose(),t=null)}return{get:n,dispose:o}}function p1(i){let e={};function t(n){if(e[n]!==void 0)return e[n];let s;switch(n){case"WEBGL_depth_texture":s=i.getExtension("WEBGL_depth_texture")||i.getExtension("MOZ_WEBGL_depth_texture")||i.getExtension("WEBKIT_WEBGL_depth_texture");break;case"EXT_texture_filter_anisotropic":s=i.getExtension("EXT_texture_filter_anisotropic")||i.getExtension("MOZ_EXT_texture_filter_anisotropic")||i.getExtension("WEBKIT_EXT_texture_filter_anisotropic");break;case"WEBGL_compressed_texture_s3tc":s=i.getExtension("WEBGL_compressed_texture_s3tc")||i.getExtension("MOZ_WEBGL_compressed_texture_s3tc")||i.getExtension("WEBKIT_WEBGL_compressed_texture_s3tc");break;case"WEBGL_compressed_texture_pvrtc":s=i.getExtension("WEBGL_compressed_texture_pvrtc")||i.getExtension("WEBKIT_WEBGL_compressed_texture_pvrtc");break;default:s=i.getExtension(n)}return e[n]=s,s}return{has:function(n){return t(n)!==null},init:function(){t("EXT_color_buffer_float"),t("WEBGL_clip_cull_distance"),t("OES_texture_float_linear"),t("EXT_color_buffer_half_float"),t("WEBGL_multisampled_render_to_texture"),t("WEBGL_render_shared_exponent")},get:function(n){let s=t(n);return s===null&&qr("THREE.WebGLRenderer: "+n+" extension not supported."),s}}}function m1(i,e,t,n){let s={},r=new WeakMap;function o(u){let f=u.target;f.index!==null&&e.remove(f.index);for(let x in f.attributes)e.remove(f.attributes[x]);f.removeEventListener("dispose",o),delete s[f.id];let d=r.get(f);d&&(e.remove(d),r.delete(f)),n.releaseStatesOfGeometry(f),f.isInstancedBufferGeometry===!0&&delete f._maxInstanceCount,t.memory.geometries--}function a(u,f){return s[f.id]===!0||(f.addEventListener("dispose",o),s[f.id]=!0,t.memory.geometries++),f}function l(u){let f=u.attributes;for(let d in f)e.update(f[d],i.ARRAY_BUFFER)}function c(u){let f=[],d=u.index,x=u.attributes.position,g=0;if(d!==null){let T=d.array;g=d.version;for(let M=0,y=T.length;M<y;M+=3){let _=T[M+0],b=T[M+1],A=T[M+2];f.push(_,b,b,A,A,_)}}else if(x!==void 0){let T=x.array;g=x.version;for(let M=0,y=T.length/3-1;M<y;M+=3){let _=M+0,b=M+1,A=M+2;f.push(_,b,b,A,A,_)}}else return;let p=new(Pu(f)?Go:Vo)(f,1);p.version=g;let m=r.get(u);m&&e.remove(m),r.set(u,p)}function h(u){let f=r.get(u);if(f){let d=u.index;d!==null&&f.version<d.version&&c(u)}else c(u);return r.get(u)}return{get:a,update:l,getWireframeAttribute:h}}function g1(i,e,t){let n;function s(f){n=f}let r,o;function a(f){r=f.type,o=f.bytesPerElement}function l(f,d){i.drawElements(n,d,r,f*o),t.update(d,n,1)}function c(f,d,x){x!==0&&(i.drawElementsInstanced(n,d,r,f*o,x),t.update(d,n,x))}function h(f,d,x){if(x===0)return;e.get("WEBGL_multi_draw").multiDrawElementsWEBGL(n,d,0,r,f,0,x);let p=0;for(let m=0;m<x;m++)p+=d[m];t.update(p,n,1)}function u(f,d,x,g){if(x===0)return;let p=e.get("WEBGL_multi_draw");if(p===null)for(let m=0;m<f.length;m++)c(f[m]/o,d[m],g[m]);else{p.multiDrawElementsInstancedWEBGL(n,d,0,r,f,0,g,0,x);let m=0;for(let T=0;T<x;T++)m+=d[T]*g[T];t.update(m,n,1)}}this.setMode=s,this.setIndex=a,this.render=l,this.renderInstances=c,this.renderMultiDraw=h,this.renderMultiDrawInstances=u}function x1(i){let e={geometries:0,textures:0},t={frame:0,calls:0,triangles:0,points:0,lines:0};function n(r,o,a){switch(t.calls++,o){case i.TRIANGLES:t.triangles+=a*(r/3);break;case i.LINES:t.lines+=a*(r/2);break;case i.LINE_STRIP:t.lines+=a*(r-1);break;case i.LINE_LOOP:t.lines+=a*r;break;case i.POINTS:t.points+=a*r;break;default:console.error("THREE.WebGLInfo: Unknown draw mode:",o);break}}function s(){t.calls=0,t.triangles=0,t.points=0,t.lines=0}return{memory:e,render:t,programs:null,autoReset:!0,reset:s,update:n}}function y1(i,e,t){let n=new WeakMap,s=new Wt;function r(o,a,l){let c=o.morphTargetInfluences,h=a.morphAttributes.position||a.morphAttributes.normal||a.morphAttributes.color,u=h!==void 0?h.length:0,f=n.get(a);if(f===void 0||f.count!==u){let S=function(){A.dispose(),n.delete(a),a.removeEventListener("dispose",S)};f!==void 0&&f.texture.dispose();let d=a.morphAttributes.position!==void 0,x=a.morphAttributes.normal!==void 0,g=a.morphAttributes.color!==void 0,p=a.morphAttributes.position||[],m=a.morphAttributes.normal||[],T=a.morphAttributes.color||[],M=0;d===!0&&(M=1),x===!0&&(M=2),g===!0&&(M=3);let y=a.attributes.position.count*M,_=1;y>e.maxTextureSize&&(_=Math.ceil(y/e.maxTextureSize),y=e.maxTextureSize);let b=new Float32Array(y*_*4*u),A=new ko(b,y,_,u);A.type=Ci,A.needsUpdate=!0;let I=M*4;for(let w=0;w<u;w++){let R=p[w],N=m[w],O=T[w],H=y*_*4*w;for(let L=0;L<R.count;L++){let V=L*I;d===!0&&(s.fromBufferAttribute(R,L),b[H+V+0]=s.x,b[H+V+1]=s.y,b[H+V+2]=s.z,b[H+V+3]=0),x===!0&&(s.fromBufferAttribute(N,L),b[H+V+4]=s.x,b[H+V+5]=s.y,b[H+V+6]=s.z,b[H+V+7]=0),g===!0&&(s.fromBufferAttribute(O,L),b[H+V+8]=s.x,b[H+V+9]=s.y,b[H+V+10]=s.z,b[H+V+11]=O.itemSize===4?s.w:1)}}f={count:u,texture:A,size:new qe(y,_)},n.set(a,f),a.addEventListener("dispose",S)}if(o.isInstancedMesh===!0&&o.morphTexture!==null)l.getUniforms().setValue(i,"morphTexture",o.morphTexture,t);else{let d=0;for(let g=0;g<c.length;g++)d+=c[g];let x=a.morphTargetsRelative?1:1-d;l.getUniforms().setValue(i,"morphTargetBaseInfluence",x),l.getUniforms().setValue(i,"morphTargetInfluences",c)}l.getUniforms().setValue(i,"morphTargetsTexture",f.texture,t),l.getUniforms().setValue(i,"morphTargetsTextureSize",f.size)}return{update:r}}function v1(i,e,t,n){let s=new WeakMap;function r(l){let c=n.render.frame,h=l.geometry,u=e.get(l,h);if(s.get(u)!==c&&(e.update(u),s.set(u,c)),l.isInstancedMesh&&(l.hasEventListener("dispose",a)===!1&&l.addEventListener("dispose",a),s.get(l)!==c&&(t.update(l.instanceMatrix,i.ARRAY_BUFFER),l.instanceColor!==null&&t.update(l.instanceColor,i.ARRAY_BUFFER),s.set(l,c))),l.isSkinnedMesh){let f=l.skeleton;s.get(f)!==c&&(f.update(),s.set(f,c))}return u}function o(){s=new WeakMap}function a(l){let c=l.target;c.removeEventListener("dispose",a),t.remove(c.instanceMatrix),c.instanceColor!==null&&t.remove(c.instanceColor)}return{update:r,dispose:o}}var Up=new vn,xp=new jo(1,1),Fp=new ko,Op=new pl,zp=new Xo,yp=[],vp=[],_p=new Float32Array(16),Mp=new Float32Array(9),bp=new Float32Array(4);function ho(i,e,t){let n=i[0];if(n<=0||n>0)return i;let s=e*t,r=yp[s];if(r===void 0&&(r=new Float32Array(s),yp[s]=r),e!==0){n.toArray(r,0);for(let o=1,a=0;o!==e;++o)a+=t,i[o].toArray(r,a)}return r}function dn(i,e){if(i.length!==e.length)return!1;for(let t=0,n=i.length;t<n;t++)if(i[t]!==e[t])return!1;return!0}function pn(i,e){for(let t=0,n=e.length;t<n;t++)i[t]=e[t]}function Gc(i,e){let t=vp[e];t===void 0&&(t=new Int32Array(e),vp[e]=t);for(let n=0;n!==e;++n)t[n]=i.allocateTextureUnit();return t}function _1(i,e){let t=this.cache;t[0]!==e&&(i.uniform1f(this.addr,e),t[0]=e)}function M1(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(i.uniform2f(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(dn(t,e))return;i.uniform2fv(this.addr,e),pn(t,e)}}function b1(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(i.uniform3f(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else if(e.r!==void 0)(t[0]!==e.r||t[1]!==e.g||t[2]!==e.b)&&(i.uniform3f(this.addr,e.r,e.g,e.b),t[0]=e.r,t[1]=e.g,t[2]=e.b);else{if(dn(t,e))return;i.uniform3fv(this.addr,e),pn(t,e)}}function S1(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(i.uniform4f(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(dn(t,e))return;i.uniform4fv(this.addr,e),pn(t,e)}}function w1(i,e){let t=this.cache,n=e.elements;if(n===void 0){if(dn(t,e))return;i.uniformMatrix2fv(this.addr,!1,e),pn(t,e)}else{if(dn(t,n))return;bp.set(n),i.uniformMatrix2fv(this.addr,!1,bp),pn(t,n)}}function E1(i,e){let t=this.cache,n=e.elements;if(n===void 0){if(dn(t,e))return;i.uniformMatrix3fv(this.addr,!1,e),pn(t,e)}else{if(dn(t,n))return;Mp.set(n),i.uniformMatrix3fv(this.addr,!1,Mp),pn(t,n)}}function T1(i,e){let t=this.cache,n=e.elements;if(n===void 0){if(dn(t,e))return;i.uniformMatrix4fv(this.addr,!1,e),pn(t,e)}else{if(dn(t,n))return;_p.set(n),i.uniformMatrix4fv(this.addr,!1,_p),pn(t,n)}}function A1(i,e){let t=this.cache;t[0]!==e&&(i.uniform1i(this.addr,e),t[0]=e)}function C1(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(i.uniform2i(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(dn(t,e))return;i.uniform2iv(this.addr,e),pn(t,e)}}function R1(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(i.uniform3i(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else{if(dn(t,e))return;i.uniform3iv(this.addr,e),pn(t,e)}}function P1(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(i.uniform4i(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(dn(t,e))return;i.uniform4iv(this.addr,e),pn(t,e)}}function I1(i,e){let t=this.cache;t[0]!==e&&(i.uniform1ui(this.addr,e),t[0]=e)}function L1(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(i.uniform2ui(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(dn(t,e))return;i.uniform2uiv(this.addr,e),pn(t,e)}}function D1(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(i.uniform3ui(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else{if(dn(t,e))return;i.uniform3uiv(this.addr,e),pn(t,e)}}function N1(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(i.uniform4ui(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(dn(t,e))return;i.uniform4uiv(this.addr,e),pn(t,e)}}function U1(i,e,t){let n=this.cache,s=t.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s);let r;this.type===i.SAMPLER_2D_SHADOW?(xp.compareFunction=Au,r=xp):r=Up,t.setTexture2D(e||r,s)}function F1(i,e,t){let n=this.cache,s=t.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),t.setTexture3D(e||Op,s)}function O1(i,e,t){let n=this.cache,s=t.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),t.setTextureCube(e||zp,s)}function z1(i,e,t){let n=this.cache,s=t.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),t.setTexture2DArray(e||Fp,s)}function B1(i){switch(i){case 5126:return _1;case 35664:return M1;case 35665:return b1;case 35666:return S1;case 35674:return w1;case 35675:return E1;case 35676:return T1;case 5124:case 35670:return A1;case 35667:case 35671:return C1;case 35668:case 35672:return R1;case 35669:case 35673:return P1;case 5125:return I1;case 36294:return L1;case 36295:return D1;case 36296:return N1;case 35678:case 36198:case 36298:case 36306:case 35682:return U1;case 35679:case 36299:case 36307:return F1;case 35680:case 36300:case 36308:case 36293:return O1;case 36289:case 36303:case 36311:case 36292:return z1}}function k1(i,e){i.uniform1fv(this.addr,e)}function H1(i,e){let t=ho(e,this.size,2);i.uniform2fv(this.addr,t)}function V1(i,e){let t=ho(e,this.size,3);i.uniform3fv(this.addr,t)}function G1(i,e){let t=ho(e,this.size,4);i.uniform4fv(this.addr,t)}function W1(i,e){let t=ho(e,this.size,4);i.uniformMatrix2fv(this.addr,!1,t)}function X1(i,e){let t=ho(e,this.size,9);i.uniformMatrix3fv(this.addr,!1,t)}function Y1(i,e){let t=ho(e,this.size,16);i.uniformMatrix4fv(this.addr,!1,t)}function q1(i,e){i.uniform1iv(this.addr,e)}function Z1(i,e){i.uniform2iv(this.addr,e)}function K1(i,e){i.uniform3iv(this.addr,e)}function J1(i,e){i.uniform4iv(this.addr,e)}function j1(i,e){i.uniform1uiv(this.addr,e)}function Q1(i,e){i.uniform2uiv(this.addr,e)}function $1(i,e){i.uniform3uiv(this.addr,e)}function ev(i,e){i.uniform4uiv(this.addr,e)}function tv(i,e,t){let n=this.cache,s=e.length,r=Gc(t,s);dn(n,r)||(i.uniform1iv(this.addr,r),pn(n,r));for(let o=0;o!==s;++o)t.setTexture2D(e[o]||Up,r[o])}function nv(i,e,t){let n=this.cache,s=e.length,r=Gc(t,s);dn(n,r)||(i.uniform1iv(this.addr,r),pn(n,r));for(let o=0;o!==s;++o)t.setTexture3D(e[o]||Op,r[o])}function iv(i,e,t){let n=this.cache,s=e.length,r=Gc(t,s);dn(n,r)||(i.uniform1iv(this.addr,r),pn(n,r));for(let o=0;o!==s;++o)t.setTextureCube(e[o]||zp,r[o])}function sv(i,e,t){let n=this.cache,s=e.length,r=Gc(t,s);dn(n,r)||(i.uniform1iv(this.addr,r),pn(n,r));for(let o=0;o!==s;++o)t.setTexture2DArray(e[o]||Fp,r[o])}function rv(i){switch(i){case 5126:return k1;case 35664:return H1;case 35665:return V1;case 35666:return G1;case 35674:return W1;case 35675:return X1;case 35676:return Y1;case 5124:case 35670:return q1;case 35667:case 35671:return Z1;case 35668:case 35672:return K1;case 35669:case 35673:return J1;case 5125:return j1;case 36294:return Q1;case 36295:return $1;case 36296:return ev;case 35678:case 36198:case 36298:case 36306:case 35682:return tv;case 35679:case 36299:case 36307:return nv;case 35680:case 36300:case 36308:case 36293:return iv;case 36289:case 36303:case 36311:case 36292:return sv}}var Vu=class{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.setValue=B1(t.type)}},Gu=class{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.size=t.size,this.setValue=rv(t.type)}},Wu=class{constructor(e){this.id=e,this.seq=[],this.map={}}setValue(e,t,n){let s=this.seq;for(let r=0,o=s.length;r!==o;++r){let a=s[r];a.setValue(e,t[a.id],n)}}},Hu=/(\w+)(\])?(\[|\.)?/g;function Sp(i,e){i.seq.push(e),i.map[e.id]=e}function ov(i,e,t){let n=i.name,s=n.length;for(Hu.lastIndex=0;;){let r=Hu.exec(n),o=Hu.lastIndex,a=r[1],l=r[2]==="]",c=r[3];if(l&&(a=a|0),c===void 0||c==="["&&o+2===s){Sp(t,c===void 0?new Vu(a,i,e):new Gu(a,i,e));break}else{let u=t.map[a];u===void 0&&(u=new Wu(a),Sp(t,u)),t=u}}}var co=class{constructor(e,t){this.seq=[],this.map={};let n=e.getProgramParameter(t,e.ACTIVE_UNIFORMS);for(let s=0;s<n;++s){let r=e.getActiveUniform(t,s),o=e.getUniformLocation(t,r.name);ov(r,o,this)}}setValue(e,t,n,s){let r=this.map[t];r!==void 0&&r.setValue(e,n,s)}setOptional(e,t,n){let s=t[n];s!==void 0&&this.setValue(e,n,s)}static upload(e,t,n,s){for(let r=0,o=t.length;r!==o;++r){let a=t[r],l=n[a.id];l.needsUpdate!==!1&&a.setValue(e,l.value,s)}}static seqWithValue(e,t){let n=[];for(let s=0,r=e.length;s!==r;++s){let o=e[s];o.id in t&&n.push(o)}return n}};function wp(i,e,t){let n=i.createShader(e);return i.shaderSource(n,t),i.compileShader(n),n}var av=37297,lv=0;function cv(i,e){let t=i.split(`
`),n=[],s=Math.max(e-6,0),r=Math.min(e+6,t.length);for(let o=s;o<r;o++){let a=o+1;n.push(`${a===e?">":" "} ${a}: ${t[o]}`)}return n.join(`
`)}var Ep=new gt;function hv(i){It._getMatrix(Ep,It.workingColorSpace,i);let e=`mat3( ${Ep.elements.map(t=>t.toFixed(4))} )`;switch(It.getTransfer(i)){case Oo:return[e,"LinearTransferOETF"];case kt:return[e,"sRGBTransferOETF"];default:return console.warn("THREE.WebGLProgram: Unsupported color space: ",i),[e,"LinearTransferOETF"]}}function Tp(i,e,t){let n=i.getShaderParameter(e,i.COMPILE_STATUS),r=(i.getShaderInfoLog(e)||"").trim();if(n&&r==="")return"";let o=/ERROR: 0:(\d+)/.exec(r);if(o){let a=parseInt(o[1]);return t.toUpperCase()+`

`+r+`

`+cv(i.getShaderSource(e),a)}else return r}function uv(i,e){let t=hv(e);return[`vec4 ${i}( vec4 value ) {`,`	return ${t[1]}( vec4( value.rgb * ${t[0]}, value.a ) );`,"}"].join(`
`)}function fv(i,e){let t;switch(e){case ql:t="Linear";break;case Zl:t="Reinhard";break;case Kl:t="Cineon";break;case io:t="ACESFilmic";break;case jl:t="AgX";break;case Ql:t="Neutral";break;case Jl:t="Custom";break;default:console.warn("THREE.WebGLProgram: Unsupported toneMapping:",e),t="Linear"}return"vec3 "+i+"( vec3 color ) { return "+t+"ToneMapping( color ); }"}var kc=new D;function dv(){It.getLuminanceCoefficients(kc);let i=kc.x.toFixed(4),e=kc.y.toFixed(4),t=kc.z.toFixed(4);return["float luminance( const in vec3 rgb ) {",`	const vec3 weights = vec3( ${i}, ${e}, ${t} );`,"	return dot( weights, rgb );","}"].join(`
`)}function pv(i){return[i.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":"",i.extensionMultiDraw?"#extension GL_ANGLE_multi_draw : require":""].filter(ga).join(`
`)}function mv(i){let e=[];for(let t in i){let n=i[t];n!==!1&&e.push("#define "+t+" "+n)}return e.join(`
`)}function gv(i,e){let t={},n=i.getProgramParameter(e,i.ACTIVE_ATTRIBUTES);for(let s=0;s<n;s++){let r=i.getActiveAttrib(e,s),o=r.name,a=1;r.type===i.FLOAT_MAT2&&(a=2),r.type===i.FLOAT_MAT3&&(a=3),r.type===i.FLOAT_MAT4&&(a=4),t[o]={type:r.type,location:i.getAttribLocation(e,o),locationSize:a}}return t}function ga(i){return i!==""}function Ap(i,e){let t=e.numSpotLightShadows+e.numSpotLightMaps-e.numSpotLightShadowsWithMaps;return i.replace(/NUM_DIR_LIGHTS/g,e.numDirLights).replace(/NUM_SPOT_LIGHTS/g,e.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,e.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,t).replace(/NUM_RECT_AREA_LIGHTS/g,e.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,e.numPointLights).replace(/NUM_HEMI_LIGHTS/g,e.numHemiLights).replace(/NUM_DIR_LIGHT_SHADOWS/g,e.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,e.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,e.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,e.numPointLightShadows)}function Cp(i,e){return i.replace(/NUM_CLIPPING_PLANES/g,e.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,e.numClippingPlanes-e.numClipIntersection)}var xv=/^[ \t]*#include +<([\w\d./]+)>/gm;function Xu(i){return i.replace(xv,vv)}var yv=new Map;function vv(i,e){let t=bt[e];if(t===void 0){let n=yv.get(e);if(n!==void 0)t=bt[n],console.warn('THREE.WebGLRenderer: Shader chunk "%s" has been deprecated. Use "%s" instead.',e,n);else throw new Error("Can not resolve #include <"+e+">")}return Xu(t)}var _v=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function Rp(i){return i.replace(_v,Mv)}function Mv(i,e,t,n){let s="";for(let r=parseInt(e);r<parseInt(t);r++)s+=n.replace(/\[\s*i\s*\]/g,"[ "+r+" ]").replace(/UNROLLED_LOOP_INDEX/g,r);return s}function Pp(i){let e=`precision ${i.precision} float;
	precision ${i.precision} int;
	precision ${i.precision} sampler2D;
	precision ${i.precision} samplerCube;
	precision ${i.precision} sampler3D;
	precision ${i.precision} sampler2DArray;
	precision ${i.precision} sampler2DShadow;
	precision ${i.precision} samplerCubeShadow;
	precision ${i.precision} sampler2DArrayShadow;
	precision ${i.precision} isampler2D;
	precision ${i.precision} isampler3D;
	precision ${i.precision} isamplerCube;
	precision ${i.precision} isampler2DArray;
	precision ${i.precision} usampler2D;
	precision ${i.precision} usampler3D;
	precision ${i.precision} usamplerCube;
	precision ${i.precision} usampler2DArray;
	`;return i.precision==="highp"?e+=`
#define HIGH_PRECISION`:i.precision==="mediump"?e+=`
#define MEDIUM_PRECISION`:i.precision==="lowp"&&(e+=`
#define LOW_PRECISION`),e}function bv(i){let e="SHADOWMAP_TYPE_BASIC";return i.shadowMapType===gu?e="SHADOWMAP_TYPE_PCF":i.shadowMapType===zl?e="SHADOWMAP_TYPE_PCF_SOFT":i.shadowMapType===ki&&(e="SHADOWMAP_TYPE_VSM"),e}function Sv(i){let e="ENVMAP_TYPE_CUBE";if(i.envMap)switch(i.envMapMode){case lr:case cr:e="ENVMAP_TYPE_CUBE";break;case ca:e="ENVMAP_TYPE_CUBE_UV";break}return e}function wv(i){let e="ENVMAP_MODE_REFLECTION";if(i.envMap)switch(i.envMapMode){case cr:e="ENVMAP_MODE_REFRACTION";break}return e}function Ev(i){let e="ENVMAP_BLENDING_NONE";if(i.envMap)switch(i.combine){case Yl:e="ENVMAP_BLENDING_MULTIPLY";break;case qd:e="ENVMAP_BLENDING_MIX";break;case Zd:e="ENVMAP_BLENDING_ADD";break}return e}function Tv(i){let e=i.envMapCubeUVHeight;if(e===null)return null;let t=Math.log2(e)-2,n=1/e;return{texelWidth:1/(3*Math.max(Math.pow(2,t),112)),texelHeight:n,maxMip:t}}function Av(i,e,t,n){let s=i.getContext(),r=t.defines,o=t.vertexShader,a=t.fragmentShader,l=bv(t),c=Sv(t),h=wv(t),u=Ev(t),f=Tv(t),d=pv(t),x=mv(r),g=s.createProgram(),p,m,T=t.glslVersion?"#version "+t.glslVersion+`
`:"";t.isRawShaderMaterial?(p=["#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,x].filter(ga).join(`
`),p.length>0&&(p+=`
`),m=["#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,x].filter(ga).join(`
`),m.length>0&&(m+=`
`)):(p=[Pp(t),"#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,x,t.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",t.batching?"#define USE_BATCHING":"",t.batchingColor?"#define USE_BATCHING_COLOR":"",t.instancing?"#define USE_INSTANCING":"",t.instancingColor?"#define USE_INSTANCING_COLOR":"",t.instancingMorph?"#define USE_INSTANCING_MORPH":"",t.useFog&&t.fog?"#define USE_FOG":"",t.useFog&&t.fogExp2?"#define FOG_EXP2":"",t.map?"#define USE_MAP":"",t.envMap?"#define USE_ENVMAP":"",t.envMap?"#define "+h:"",t.lightMap?"#define USE_LIGHTMAP":"",t.aoMap?"#define USE_AOMAP":"",t.bumpMap?"#define USE_BUMPMAP":"",t.normalMap?"#define USE_NORMALMAP":"",t.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",t.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",t.displacementMap?"#define USE_DISPLACEMENTMAP":"",t.emissiveMap?"#define USE_EMISSIVEMAP":"",t.anisotropy?"#define USE_ANISOTROPY":"",t.anisotropyMap?"#define USE_ANISOTROPYMAP":"",t.clearcoatMap?"#define USE_CLEARCOATMAP":"",t.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",t.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",t.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",t.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",t.specularMap?"#define USE_SPECULARMAP":"",t.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",t.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",t.roughnessMap?"#define USE_ROUGHNESSMAP":"",t.metalnessMap?"#define USE_METALNESSMAP":"",t.alphaMap?"#define USE_ALPHAMAP":"",t.alphaHash?"#define USE_ALPHAHASH":"",t.transmission?"#define USE_TRANSMISSION":"",t.transmissionMap?"#define USE_TRANSMISSIONMAP":"",t.thicknessMap?"#define USE_THICKNESSMAP":"",t.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",t.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",t.mapUv?"#define MAP_UV "+t.mapUv:"",t.alphaMapUv?"#define ALPHAMAP_UV "+t.alphaMapUv:"",t.lightMapUv?"#define LIGHTMAP_UV "+t.lightMapUv:"",t.aoMapUv?"#define AOMAP_UV "+t.aoMapUv:"",t.emissiveMapUv?"#define EMISSIVEMAP_UV "+t.emissiveMapUv:"",t.bumpMapUv?"#define BUMPMAP_UV "+t.bumpMapUv:"",t.normalMapUv?"#define NORMALMAP_UV "+t.normalMapUv:"",t.displacementMapUv?"#define DISPLACEMENTMAP_UV "+t.displacementMapUv:"",t.metalnessMapUv?"#define METALNESSMAP_UV "+t.metalnessMapUv:"",t.roughnessMapUv?"#define ROUGHNESSMAP_UV "+t.roughnessMapUv:"",t.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+t.anisotropyMapUv:"",t.clearcoatMapUv?"#define CLEARCOATMAP_UV "+t.clearcoatMapUv:"",t.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+t.clearcoatNormalMapUv:"",t.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+t.clearcoatRoughnessMapUv:"",t.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+t.iridescenceMapUv:"",t.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+t.iridescenceThicknessMapUv:"",t.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+t.sheenColorMapUv:"",t.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+t.sheenRoughnessMapUv:"",t.specularMapUv?"#define SPECULARMAP_UV "+t.specularMapUv:"",t.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+t.specularColorMapUv:"",t.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+t.specularIntensityMapUv:"",t.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+t.transmissionMapUv:"",t.thicknessMapUv?"#define THICKNESSMAP_UV "+t.thicknessMapUv:"",t.vertexTangents&&t.flatShading===!1?"#define USE_TANGENT":"",t.vertexColors?"#define USE_COLOR":"",t.vertexAlphas?"#define USE_COLOR_ALPHA":"",t.vertexUv1s?"#define USE_UV1":"",t.vertexUv2s?"#define USE_UV2":"",t.vertexUv3s?"#define USE_UV3":"",t.pointsUvs?"#define USE_POINTS_UV":"",t.flatShading?"#define FLAT_SHADED":"",t.skinning?"#define USE_SKINNING":"",t.morphTargets?"#define USE_MORPHTARGETS":"",t.morphNormals&&t.flatShading===!1?"#define USE_MORPHNORMALS":"",t.morphColors?"#define USE_MORPHCOLORS":"",t.morphTargetsCount>0?"#define MORPHTARGETS_TEXTURE_STRIDE "+t.morphTextureStride:"",t.morphTargetsCount>0?"#define MORPHTARGETS_COUNT "+t.morphTargetsCount:"",t.doubleSided?"#define DOUBLE_SIDED":"",t.flipSided?"#define FLIP_SIDED":"",t.shadowMapEnabled?"#define USE_SHADOWMAP":"",t.shadowMapEnabled?"#define "+l:"",t.sizeAttenuation?"#define USE_SIZEATTENUATION":"",t.numLightProbes>0?"#define USE_LIGHT_PROBES":"",t.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",t.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","	attribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","	attribute vec3 instanceColor;","#endif","#ifdef USE_INSTANCING_MORPH","	uniform sampler2D morphTexture;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","	attribute vec2 uv1;","#endif","#ifdef USE_UV2","	attribute vec2 uv2;","#endif","#ifdef USE_UV3","	attribute vec2 uv3;","#endif","#ifdef USE_TANGENT","	attribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","	attribute vec4 color;","#elif defined( USE_COLOR )","	attribute vec3 color;","#endif","#ifdef USE_SKINNING","	attribute vec4 skinIndex;","	attribute vec4 skinWeight;","#endif",`
`].filter(ga).join(`
`),m=[Pp(t),"#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,x,t.useFog&&t.fog?"#define USE_FOG":"",t.useFog&&t.fogExp2?"#define FOG_EXP2":"",t.alphaToCoverage?"#define ALPHA_TO_COVERAGE":"",t.map?"#define USE_MAP":"",t.matcap?"#define USE_MATCAP":"",t.envMap?"#define USE_ENVMAP":"",t.envMap?"#define "+c:"",t.envMap?"#define "+h:"",t.envMap?"#define "+u:"",f?"#define CUBEUV_TEXEL_WIDTH "+f.texelWidth:"",f?"#define CUBEUV_TEXEL_HEIGHT "+f.texelHeight:"",f?"#define CUBEUV_MAX_MIP "+f.maxMip+".0":"",t.lightMap?"#define USE_LIGHTMAP":"",t.aoMap?"#define USE_AOMAP":"",t.bumpMap?"#define USE_BUMPMAP":"",t.normalMap?"#define USE_NORMALMAP":"",t.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",t.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",t.emissiveMap?"#define USE_EMISSIVEMAP":"",t.anisotropy?"#define USE_ANISOTROPY":"",t.anisotropyMap?"#define USE_ANISOTROPYMAP":"",t.clearcoat?"#define USE_CLEARCOAT":"",t.clearcoatMap?"#define USE_CLEARCOATMAP":"",t.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",t.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",t.dispersion?"#define USE_DISPERSION":"",t.iridescence?"#define USE_IRIDESCENCE":"",t.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",t.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",t.specularMap?"#define USE_SPECULARMAP":"",t.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",t.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",t.roughnessMap?"#define USE_ROUGHNESSMAP":"",t.metalnessMap?"#define USE_METALNESSMAP":"",t.alphaMap?"#define USE_ALPHAMAP":"",t.alphaTest?"#define USE_ALPHATEST":"",t.alphaHash?"#define USE_ALPHAHASH":"",t.sheen?"#define USE_SHEEN":"",t.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",t.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",t.transmission?"#define USE_TRANSMISSION":"",t.transmissionMap?"#define USE_TRANSMISSIONMAP":"",t.thicknessMap?"#define USE_THICKNESSMAP":"",t.vertexTangents&&t.flatShading===!1?"#define USE_TANGENT":"",t.vertexColors||t.instancingColor||t.batchingColor?"#define USE_COLOR":"",t.vertexAlphas?"#define USE_COLOR_ALPHA":"",t.vertexUv1s?"#define USE_UV1":"",t.vertexUv2s?"#define USE_UV2":"",t.vertexUv3s?"#define USE_UV3":"",t.pointsUvs?"#define USE_POINTS_UV":"",t.gradientMap?"#define USE_GRADIENTMAP":"",t.flatShading?"#define FLAT_SHADED":"",t.doubleSided?"#define DOUBLE_SIDED":"",t.flipSided?"#define FLIP_SIDED":"",t.shadowMapEnabled?"#define USE_SHADOWMAP":"",t.shadowMapEnabled?"#define "+l:"",t.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",t.numLightProbes>0?"#define USE_LIGHT_PROBES":"",t.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",t.decodeVideoTextureEmissive?"#define DECODE_VIDEO_TEXTURE_EMISSIVE":"",t.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",t.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",t.toneMapping!==ps?"#define TONE_MAPPING":"",t.toneMapping!==ps?bt.tonemapping_pars_fragment:"",t.toneMapping!==ps?fv("toneMapping",t.toneMapping):"",t.dithering?"#define DITHERING":"",t.opaque?"#define OPAQUE":"",bt.colorspace_pars_fragment,uv("linearToOutputTexel",t.outputColorSpace),dv(),t.useDepthPacking?"#define DEPTH_PACKING "+t.depthPacking:"",`
`].filter(ga).join(`
`)),o=Xu(o),o=Ap(o,t),o=Cp(o,t),a=Xu(a),a=Ap(a,t),a=Cp(a,t),o=Rp(o),a=Rp(a),t.isRawShaderMaterial!==!0&&(T=`#version 300 es
`,p=[d,"#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+p,m=["#define varying in",t.glslVersion===Cu?"":"layout(location = 0) out highp vec4 pc_fragColor;",t.glslVersion===Cu?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+m);let M=T+p+o,y=T+m+a,_=wp(s,s.VERTEX_SHADER,M),b=wp(s,s.FRAGMENT_SHADER,y);s.attachShader(g,_),s.attachShader(g,b),t.index0AttributeName!==void 0?s.bindAttribLocation(g,0,t.index0AttributeName):t.morphTargets===!0&&s.bindAttribLocation(g,0,"position"),s.linkProgram(g);function A(R){if(i.debug.checkShaderErrors){let N=s.getProgramInfoLog(g)||"",O=s.getShaderInfoLog(_)||"",H=s.getShaderInfoLog(b)||"",L=N.trim(),V=O.trim(),le=H.trim(),Z=!0,Ee=!0;if(s.getProgramParameter(g,s.LINK_STATUS)===!1)if(Z=!1,typeof i.debug.onShaderError=="function")i.debug.onShaderError(s,g,_,b);else{let Ce=Tp(s,_,"vertex"),ze=Tp(s,b,"fragment");console.error("THREE.WebGLProgram: Shader Error "+s.getError()+" - VALIDATE_STATUS "+s.getProgramParameter(g,s.VALIDATE_STATUS)+`

Material Name: `+R.name+`
Material Type: `+R.type+`

Program Info Log: `+L+`
`+Ce+`
`+ze)}else L!==""?console.warn("THREE.WebGLProgram: Program Info Log:",L):(V===""||le==="")&&(Ee=!1);Ee&&(R.diagnostics={runnable:Z,programLog:L,vertexShader:{log:V,prefix:p},fragmentShader:{log:le,prefix:m}})}s.deleteShader(_),s.deleteShader(b),I=new co(s,g),S=gv(s,g)}let I;this.getUniforms=function(){return I===void 0&&A(this),I};let S;this.getAttributes=function(){return S===void 0&&A(this),S};let w=t.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return w===!1&&(w=s.getProgramParameter(g,av)),w},this.destroy=function(){n.releaseStatesOfProgram(this),s.deleteProgram(g),this.program=void 0},this.type=t.shaderType,this.name=t.shaderName,this.id=lv++,this.cacheKey=e,this.usedTimes=1,this.program=g,this.vertexShader=_,this.fragmentShader=b,this}var Cv=0,Yu=class{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(e){let t=e.vertexShader,n=e.fragmentShader,s=this._getShaderStage(t),r=this._getShaderStage(n),o=this._getShaderCacheForMaterial(e);return o.has(s)===!1&&(o.add(s),s.usedTimes++),o.has(r)===!1&&(o.add(r),r.usedTimes++),this}remove(e){let t=this.materialCache.get(e);for(let n of t)n.usedTimes--,n.usedTimes===0&&this.shaderCache.delete(n.code);return this.materialCache.delete(e),this}getVertexShaderID(e){return this._getShaderStage(e.vertexShader).id}getFragmentShaderID(e){return this._getShaderStage(e.fragmentShader).id}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(e){let t=this.materialCache,n=t.get(e);return n===void 0&&(n=new Set,t.set(e,n)),n}_getShaderStage(e){let t=this.shaderCache,n=t.get(e);return n===void 0&&(n=new qu(e),t.set(e,n)),n}},qu=class{constructor(e){this.id=Cv++,this.code=e,this.usedTimes=0}};function Rv(i,e,t,n,s,r,o){let a=new Ho,l=new Yu,c=new Set,h=[],u=s.logarithmicDepthBuffer,f=s.vertexTextures,d=s.precision,x={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distanceRGBA",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function g(S){return c.add(S),S===0?"uv":`uv${S}`}function p(S,w,R,N,O){let H=N.fog,L=O.geometry,V=S.isMeshStandardMaterial?N.environment:null,le=(S.isMeshStandardMaterial?t:e).get(S.envMap||V),Z=le&&le.mapping===ca?le.image.height:null,Ee=x[S.type];S.precision!==null&&(d=s.getMaxPrecision(S.precision),d!==S.precision&&console.warn("THREE.WebGLProgram.getParameters:",S.precision,"not supported, using",d,"instead."));let Ce=L.morphAttributes.position||L.morphAttributes.normal||L.morphAttributes.color,ze=Ce!==void 0?Ce.length:0,Me=0;L.morphAttributes.position!==void 0&&(Me=1),L.morphAttributes.normal!==void 0&&(Me=2),L.morphAttributes.color!==void 0&&(Me=3);let ye,de,ve,U;if(Ee){let nt=Vi[Ee];ye=nt.vertexShader,de=nt.fragmentShader}else ye=S.vertexShader,de=S.fragmentShader,l.update(S),ve=l.getVertexShaderID(S),U=l.getFragmentShaderID(S);let X=i.getRenderTarget(),se=i.state.buffers.depth.getReversed(),z=O.isInstancedMesh===!0,Ae=O.isBatchedMesh===!0,Ve=!!S.map,vt=!!S.matcap,B=!!le,$=!!S.aoMap,ee=!!S.lightMap,pe=!!S.bumpMap,ie=!!S.normalMap,ce=!!S.displacementMap,W=!!S.emissiveMap,Q=!!S.metalnessMap,fe=!!S.roughnessMap,he=S.anisotropy>0,P=S.clearcoat>0,E=S.dispersion>0,G=S.iridescence>0,J=S.sheen>0,ne=S.transmission>0,te=he&&!!S.anisotropyMap,ke=P&&!!S.clearcoatMap,Te=P&&!!S.clearcoatNormalMap,He=P&&!!S.clearcoatRoughnessMap,Fe=G&&!!S.iridescenceMap,ge=G&&!!S.iridescenceThicknessMap,Ge=J&&!!S.sheenColorMap,Xe=J&&!!S.sheenRoughnessMap,Ye=!!S.specularMap,me=!!S.specularColorMap,xe=!!S.specularIntensityMap,F=ne&&!!S.transmissionMap,ue=ne&&!!S.thicknessMap,be=!!S.gradientMap,Le=!!S.alphaMap,_e=S.alphaTest>0,re=!!S.alphaHash,we=!!S.extensions,Ne=ps;S.toneMapped&&(X===null||X.isXRRenderTarget===!0)&&(Ne=i.toneMapping);let st={shaderID:Ee,shaderType:S.type,shaderName:S.name,vertexShader:ye,fragmentShader:de,defines:S.defines,customVertexShaderID:ve,customFragmentShaderID:U,isRawShaderMaterial:S.isRawShaderMaterial===!0,glslVersion:S.glslVersion,precision:d,batching:Ae,batchingColor:Ae&&O._colorsTexture!==null,instancing:z,instancingColor:z&&O.instanceColor!==null,instancingMorph:z&&O.morphTexture!==null,supportsVertexTextures:f,outputColorSpace:X===null?i.outputColorSpace:X.isXRRenderTarget===!0?X.texture.colorSpace:ir,alphaToCoverage:!!S.alphaToCoverage,map:Ve,matcap:vt,envMap:B,envMapMode:B&&le.mapping,envMapCubeUVHeight:Z,aoMap:$,lightMap:ee,bumpMap:pe,normalMap:ie,displacementMap:f&&ce,emissiveMap:W,normalMapObjectSpace:ie&&S.normalMapType===Qd,normalMapTangentSpace:ie&&S.normalMapType===Oc,metalnessMap:Q,roughnessMap:fe,anisotropy:he,anisotropyMap:te,clearcoat:P,clearcoatMap:ke,clearcoatNormalMap:Te,clearcoatRoughnessMap:He,dispersion:E,iridescence:G,iridescenceMap:Fe,iridescenceThicknessMap:ge,sheen:J,sheenColorMap:Ge,sheenRoughnessMap:Xe,specularMap:Ye,specularColorMap:me,specularIntensityMap:xe,transmission:ne,transmissionMap:F,thicknessMap:ue,gradientMap:be,opaque:S.transparent===!1&&S.blending===tr&&S.alphaToCoverage===!1,alphaMap:Le,alphaTest:_e,alphaHash:re,combine:S.combine,mapUv:Ve&&g(S.map.channel),aoMapUv:$&&g(S.aoMap.channel),lightMapUv:ee&&g(S.lightMap.channel),bumpMapUv:pe&&g(S.bumpMap.channel),normalMapUv:ie&&g(S.normalMap.channel),displacementMapUv:ce&&g(S.displacementMap.channel),emissiveMapUv:W&&g(S.emissiveMap.channel),metalnessMapUv:Q&&g(S.metalnessMap.channel),roughnessMapUv:fe&&g(S.roughnessMap.channel),anisotropyMapUv:te&&g(S.anisotropyMap.channel),clearcoatMapUv:ke&&g(S.clearcoatMap.channel),clearcoatNormalMapUv:Te&&g(S.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:He&&g(S.clearcoatRoughnessMap.channel),iridescenceMapUv:Fe&&g(S.iridescenceMap.channel),iridescenceThicknessMapUv:ge&&g(S.iridescenceThicknessMap.channel),sheenColorMapUv:Ge&&g(S.sheenColorMap.channel),sheenRoughnessMapUv:Xe&&g(S.sheenRoughnessMap.channel),specularMapUv:Ye&&g(S.specularMap.channel),specularColorMapUv:me&&g(S.specularColorMap.channel),specularIntensityMapUv:xe&&g(S.specularIntensityMap.channel),transmissionMapUv:F&&g(S.transmissionMap.channel),thicknessMapUv:ue&&g(S.thicknessMap.channel),alphaMapUv:Le&&g(S.alphaMap.channel),vertexTangents:!!L.attributes.tangent&&(ie||he),vertexColors:S.vertexColors,vertexAlphas:S.vertexColors===!0&&!!L.attributes.color&&L.attributes.color.itemSize===4,pointsUvs:O.isPoints===!0&&!!L.attributes.uv&&(Ve||Le),fog:!!H,useFog:S.fog===!0,fogExp2:!!H&&H.isFogExp2,flatShading:S.flatShading===!0&&S.wireframe===!1,sizeAttenuation:S.sizeAttenuation===!0,logarithmicDepthBuffer:u,reversedDepthBuffer:se,skinning:O.isSkinnedMesh===!0,morphTargets:L.morphAttributes.position!==void 0,morphNormals:L.morphAttributes.normal!==void 0,morphColors:L.morphAttributes.color!==void 0,morphTargetsCount:ze,morphTextureStride:Me,numDirLights:w.directional.length,numPointLights:w.point.length,numSpotLights:w.spot.length,numSpotLightMaps:w.spotLightMap.length,numRectAreaLights:w.rectArea.length,numHemiLights:w.hemi.length,numDirLightShadows:w.directionalShadowMap.length,numPointLightShadows:w.pointShadowMap.length,numSpotLightShadows:w.spotShadowMap.length,numSpotLightShadowsWithMaps:w.numSpotLightShadowsWithMaps,numLightProbes:w.numLightProbes,numClippingPlanes:o.numPlanes,numClipIntersection:o.numIntersection,dithering:S.dithering,shadowMapEnabled:i.shadowMap.enabled&&R.length>0,shadowMapType:i.shadowMap.type,toneMapping:Ne,decodeVideoTexture:Ve&&S.map.isVideoTexture===!0&&It.getTransfer(S.map.colorSpace)===kt,decodeVideoTextureEmissive:W&&S.emissiveMap.isVideoTexture===!0&&It.getTransfer(S.emissiveMap.colorSpace)===kt,premultipliedAlpha:S.premultipliedAlpha,doubleSided:S.side===_n,flipSided:S.side===Sn,useDepthPacking:S.depthPacking>=0,depthPacking:S.depthPacking||0,index0AttributeName:S.index0AttributeName,extensionClipCullDistance:we&&S.extensions.clipCullDistance===!0&&n.has("WEBGL_clip_cull_distance"),extensionMultiDraw:(we&&S.extensions.multiDraw===!0||Ae)&&n.has("WEBGL_multi_draw"),rendererExtensionParallelShaderCompile:n.has("KHR_parallel_shader_compile"),customProgramCacheKey:S.customProgramCacheKey()};return st.vertexUv1s=c.has(1),st.vertexUv2s=c.has(2),st.vertexUv3s=c.has(3),c.clear(),st}function m(S){let w=[];if(S.shaderID?w.push(S.shaderID):(w.push(S.customVertexShaderID),w.push(S.customFragmentShaderID)),S.defines!==void 0)for(let R in S.defines)w.push(R),w.push(S.defines[R]);return S.isRawShaderMaterial===!1&&(T(w,S),M(w,S),w.push(i.outputColorSpace)),w.push(S.customProgramCacheKey),w.join()}function T(S,w){S.push(w.precision),S.push(w.outputColorSpace),S.push(w.envMapMode),S.push(w.envMapCubeUVHeight),S.push(w.mapUv),S.push(w.alphaMapUv),S.push(w.lightMapUv),S.push(w.aoMapUv),S.push(w.bumpMapUv),S.push(w.normalMapUv),S.push(w.displacementMapUv),S.push(w.emissiveMapUv),S.push(w.metalnessMapUv),S.push(w.roughnessMapUv),S.push(w.anisotropyMapUv),S.push(w.clearcoatMapUv),S.push(w.clearcoatNormalMapUv),S.push(w.clearcoatRoughnessMapUv),S.push(w.iridescenceMapUv),S.push(w.iridescenceThicknessMapUv),S.push(w.sheenColorMapUv),S.push(w.sheenRoughnessMapUv),S.push(w.specularMapUv),S.push(w.specularColorMapUv),S.push(w.specularIntensityMapUv),S.push(w.transmissionMapUv),S.push(w.thicknessMapUv),S.push(w.combine),S.push(w.fogExp2),S.push(w.sizeAttenuation),S.push(w.morphTargetsCount),S.push(w.morphAttributeCount),S.push(w.numDirLights),S.push(w.numPointLights),S.push(w.numSpotLights),S.push(w.numSpotLightMaps),S.push(w.numHemiLights),S.push(w.numRectAreaLights),S.push(w.numDirLightShadows),S.push(w.numPointLightShadows),S.push(w.numSpotLightShadows),S.push(w.numSpotLightShadowsWithMaps),S.push(w.numLightProbes),S.push(w.shadowMapType),S.push(w.toneMapping),S.push(w.numClippingPlanes),S.push(w.numClipIntersection),S.push(w.depthPacking)}function M(S,w){a.disableAll(),w.supportsVertexTextures&&a.enable(0),w.instancing&&a.enable(1),w.instancingColor&&a.enable(2),w.instancingMorph&&a.enable(3),w.matcap&&a.enable(4),w.envMap&&a.enable(5),w.normalMapObjectSpace&&a.enable(6),w.normalMapTangentSpace&&a.enable(7),w.clearcoat&&a.enable(8),w.iridescence&&a.enable(9),w.alphaTest&&a.enable(10),w.vertexColors&&a.enable(11),w.vertexAlphas&&a.enable(12),w.vertexUv1s&&a.enable(13),w.vertexUv2s&&a.enable(14),w.vertexUv3s&&a.enable(15),w.vertexTangents&&a.enable(16),w.anisotropy&&a.enable(17),w.alphaHash&&a.enable(18),w.batching&&a.enable(19),w.dispersion&&a.enable(20),w.batchingColor&&a.enable(21),w.gradientMap&&a.enable(22),S.push(a.mask),a.disableAll(),w.fog&&a.enable(0),w.useFog&&a.enable(1),w.flatShading&&a.enable(2),w.logarithmicDepthBuffer&&a.enable(3),w.reversedDepthBuffer&&a.enable(4),w.skinning&&a.enable(5),w.morphTargets&&a.enable(6),w.morphNormals&&a.enable(7),w.morphColors&&a.enable(8),w.premultipliedAlpha&&a.enable(9),w.shadowMapEnabled&&a.enable(10),w.doubleSided&&a.enable(11),w.flipSided&&a.enable(12),w.useDepthPacking&&a.enable(13),w.dithering&&a.enable(14),w.transmission&&a.enable(15),w.sheen&&a.enable(16),w.opaque&&a.enable(17),w.pointsUvs&&a.enable(18),w.decodeVideoTexture&&a.enable(19),w.decodeVideoTextureEmissive&&a.enable(20),w.alphaToCoverage&&a.enable(21),S.push(a.mask)}function y(S){let w=x[S.type],R;if(w){let N=Vi[w];R=ti.clone(N.uniforms)}else R=S.uniforms;return R}function _(S,w){let R;for(let N=0,O=h.length;N<O;N++){let H=h[N];if(H.cacheKey===w){R=H,++R.usedTimes;break}}return R===void 0&&(R=new Av(i,w,S,r),h.push(R)),R}function b(S){if(--S.usedTimes===0){let w=h.indexOf(S);h[w]=h[h.length-1],h.pop(),S.destroy()}}function A(S){l.remove(S)}function I(){l.dispose()}return{getParameters:p,getProgramCacheKey:m,getUniforms:y,acquireProgram:_,releaseProgram:b,releaseShaderCache:A,programs:h,dispose:I}}function Pv(){let i=new WeakMap;function e(o){return i.has(o)}function t(o){let a=i.get(o);return a===void 0&&(a={},i.set(o,a)),a}function n(o){i.delete(o)}function s(o,a,l){i.get(o)[a]=l}function r(){i=new WeakMap}return{has:e,get:t,remove:n,update:s,dispose:r}}function Iv(i,e){return i.groupOrder!==e.groupOrder?i.groupOrder-e.groupOrder:i.renderOrder!==e.renderOrder?i.renderOrder-e.renderOrder:i.material.id!==e.material.id?i.material.id-e.material.id:i.z!==e.z?i.z-e.z:i.id-e.id}function Ip(i,e){return i.groupOrder!==e.groupOrder?i.groupOrder-e.groupOrder:i.renderOrder!==e.renderOrder?i.renderOrder-e.renderOrder:i.z!==e.z?e.z-i.z:i.id-e.id}function Lp(){let i=[],e=0,t=[],n=[],s=[];function r(){e=0,t.length=0,n.length=0,s.length=0}function o(u,f,d,x,g,p){let m=i[e];return m===void 0?(m={id:u.id,object:u,geometry:f,material:d,groupOrder:x,renderOrder:u.renderOrder,z:g,group:p},i[e]=m):(m.id=u.id,m.object=u,m.geometry=f,m.material=d,m.groupOrder=x,m.renderOrder=u.renderOrder,m.z=g,m.group=p),e++,m}function a(u,f,d,x,g,p){let m=o(u,f,d,x,g,p);d.transmission>0?n.push(m):d.transparent===!0?s.push(m):t.push(m)}function l(u,f,d,x,g,p){let m=o(u,f,d,x,g,p);d.transmission>0?n.unshift(m):d.transparent===!0?s.unshift(m):t.unshift(m)}function c(u,f){t.length>1&&t.sort(u||Iv),n.length>1&&n.sort(f||Ip),s.length>1&&s.sort(f||Ip)}function h(){for(let u=e,f=i.length;u<f;u++){let d=i[u];if(d.id===null)break;d.id=null,d.object=null,d.geometry=null,d.material=null,d.group=null}}return{opaque:t,transmissive:n,transparent:s,init:r,push:a,unshift:l,finish:h,sort:c}}function Lv(){let i=new WeakMap;function e(n,s){let r=i.get(n),o;return r===void 0?(o=new Lp,i.set(n,[o])):s>=r.length?(o=new Lp,r.push(o)):o=r[s],o}function t(){i=new WeakMap}return{get:e,dispose:t}}function Dv(){let i={};return{get:function(e){if(i[e.id]!==void 0)return i[e.id];let t;switch(e.type){case"DirectionalLight":t={direction:new D,color:new We};break;case"SpotLight":t={position:new D,direction:new D,color:new We,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":t={position:new D,color:new We,distance:0,decay:0};break;case"HemisphereLight":t={direction:new D,skyColor:new We,groundColor:new We};break;case"RectAreaLight":t={color:new We,position:new D,halfWidth:new D,halfHeight:new D};break}return i[e.id]=t,t}}}function Nv(){let i={};return{get:function(e){if(i[e.id]!==void 0)return i[e.id];let t;switch(e.type){case"DirectionalLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new qe};break;case"SpotLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new qe};break;case"PointLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new qe,shadowCameraNear:1,shadowCameraFar:1e3};break}return i[e.id]=t,t}}}var Uv=0;function Fv(i,e){return(e.castShadow?2:0)-(i.castShadow?2:0)+(e.map?1:0)-(i.map?1:0)}function Ov(i){let e=new Dv,t=Nv(),n={version:0,hash:{directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1,numLightProbes:-1},ambient:[0,0,0],probe:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0,numLightProbes:0};for(let c=0;c<9;c++)n.probe.push(new D);let s=new D,r=new Et,o=new Et;function a(c){let h=0,u=0,f=0;for(let S=0;S<9;S++)n.probe[S].set(0,0,0);let d=0,x=0,g=0,p=0,m=0,T=0,M=0,y=0,_=0,b=0,A=0;c.sort(Fv);for(let S=0,w=c.length;S<w;S++){let R=c[S],N=R.color,O=R.intensity,H=R.distance,L=R.shadow&&R.shadow.map?R.shadow.map.texture:null;if(R.isAmbientLight)h+=N.r*O,u+=N.g*O,f+=N.b*O;else if(R.isLightProbe){for(let V=0;V<9;V++)n.probe[V].addScaledVector(R.sh.coefficients[V],O);A++}else if(R.isDirectionalLight){let V=e.get(R);if(V.color.copy(R.color).multiplyScalar(R.intensity),R.castShadow){let le=R.shadow,Z=t.get(R);Z.shadowIntensity=le.intensity,Z.shadowBias=le.bias,Z.shadowNormalBias=le.normalBias,Z.shadowRadius=le.radius,Z.shadowMapSize=le.mapSize,n.directionalShadow[d]=Z,n.directionalShadowMap[d]=L,n.directionalShadowMatrix[d]=R.shadow.matrix,T++}n.directional[d]=V,d++}else if(R.isSpotLight){let V=e.get(R);V.position.setFromMatrixPosition(R.matrixWorld),V.color.copy(N).multiplyScalar(O),V.distance=H,V.coneCos=Math.cos(R.angle),V.penumbraCos=Math.cos(R.angle*(1-R.penumbra)),V.decay=R.decay,n.spot[g]=V;let le=R.shadow;if(R.map&&(n.spotLightMap[_]=R.map,_++,le.updateMatrices(R),R.castShadow&&b++),n.spotLightMatrix[g]=le.matrix,R.castShadow){let Z=t.get(R);Z.shadowIntensity=le.intensity,Z.shadowBias=le.bias,Z.shadowNormalBias=le.normalBias,Z.shadowRadius=le.radius,Z.shadowMapSize=le.mapSize,n.spotShadow[g]=Z,n.spotShadowMap[g]=L,y++}g++}else if(R.isRectAreaLight){let V=e.get(R);V.color.copy(N).multiplyScalar(O),V.halfWidth.set(R.width*.5,0,0),V.halfHeight.set(0,R.height*.5,0),n.rectArea[p]=V,p++}else if(R.isPointLight){let V=e.get(R);if(V.color.copy(R.color).multiplyScalar(R.intensity),V.distance=R.distance,V.decay=R.decay,R.castShadow){let le=R.shadow,Z=t.get(R);Z.shadowIntensity=le.intensity,Z.shadowBias=le.bias,Z.shadowNormalBias=le.normalBias,Z.shadowRadius=le.radius,Z.shadowMapSize=le.mapSize,Z.shadowCameraNear=le.camera.near,Z.shadowCameraFar=le.camera.far,n.pointShadow[x]=Z,n.pointShadowMap[x]=L,n.pointShadowMatrix[x]=R.shadow.matrix,M++}n.point[x]=V,x++}else if(R.isHemisphereLight){let V=e.get(R);V.skyColor.copy(R.color).multiplyScalar(O),V.groundColor.copy(R.groundColor).multiplyScalar(O),n.hemi[m]=V,m++}}p>0&&(i.has("OES_texture_float_linear")===!0?(n.rectAreaLTC1=Je.LTC_FLOAT_1,n.rectAreaLTC2=Je.LTC_FLOAT_2):(n.rectAreaLTC1=Je.LTC_HALF_1,n.rectAreaLTC2=Je.LTC_HALF_2)),n.ambient[0]=h,n.ambient[1]=u,n.ambient[2]=f;let I=n.hash;(I.directionalLength!==d||I.pointLength!==x||I.spotLength!==g||I.rectAreaLength!==p||I.hemiLength!==m||I.numDirectionalShadows!==T||I.numPointShadows!==M||I.numSpotShadows!==y||I.numSpotMaps!==_||I.numLightProbes!==A)&&(n.directional.length=d,n.spot.length=g,n.rectArea.length=p,n.point.length=x,n.hemi.length=m,n.directionalShadow.length=T,n.directionalShadowMap.length=T,n.pointShadow.length=M,n.pointShadowMap.length=M,n.spotShadow.length=y,n.spotShadowMap.length=y,n.directionalShadowMatrix.length=T,n.pointShadowMatrix.length=M,n.spotLightMatrix.length=y+_-b,n.spotLightMap.length=_,n.numSpotLightShadowsWithMaps=b,n.numLightProbes=A,I.directionalLength=d,I.pointLength=x,I.spotLength=g,I.rectAreaLength=p,I.hemiLength=m,I.numDirectionalShadows=T,I.numPointShadows=M,I.numSpotShadows=y,I.numSpotMaps=_,I.numLightProbes=A,n.version=Uv++)}function l(c,h){let u=0,f=0,d=0,x=0,g=0,p=h.matrixWorldInverse;for(let m=0,T=c.length;m<T;m++){let M=c[m];if(M.isDirectionalLight){let y=n.directional[u];y.direction.setFromMatrixPosition(M.matrixWorld),s.setFromMatrixPosition(M.target.matrixWorld),y.direction.sub(s),y.direction.transformDirection(p),u++}else if(M.isSpotLight){let y=n.spot[d];y.position.setFromMatrixPosition(M.matrixWorld),y.position.applyMatrix4(p),y.direction.setFromMatrixPosition(M.matrixWorld),s.setFromMatrixPosition(M.target.matrixWorld),y.direction.sub(s),y.direction.transformDirection(p),d++}else if(M.isRectAreaLight){let y=n.rectArea[x];y.position.setFromMatrixPosition(M.matrixWorld),y.position.applyMatrix4(p),o.identity(),r.copy(M.matrixWorld),r.premultiply(p),o.extractRotation(r),y.halfWidth.set(M.width*.5,0,0),y.halfHeight.set(0,M.height*.5,0),y.halfWidth.applyMatrix4(o),y.halfHeight.applyMatrix4(o),x++}else if(M.isPointLight){let y=n.point[f];y.position.setFromMatrixPosition(M.matrixWorld),y.position.applyMatrix4(p),f++}else if(M.isHemisphereLight){let y=n.hemi[g];y.direction.setFromMatrixPosition(M.matrixWorld),y.direction.transformDirection(p),g++}}}return{setup:a,setupView:l,state:n}}function Dp(i){let e=new Ov(i),t=[],n=[];function s(h){c.camera=h,t.length=0,n.length=0}function r(h){t.push(h)}function o(h){n.push(h)}function a(){e.setup(t)}function l(h){e.setupView(t,h)}let c={lightsArray:t,shadowsArray:n,camera:null,lights:e,transmissionRenderTarget:{}};return{init:s,state:c,setupLights:a,setupLightsView:l,pushLight:r,pushShadow:o}}function zv(i){let e=new WeakMap;function t(s,r=0){let o=e.get(s),a;return o===void 0?(a=new Dp(i),e.set(s,[a])):r>=o.length?(a=new Dp(i),o.push(a)):a=o[r],a}function n(){e=new WeakMap}return{get:t,dispose:n}}var Bv=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,kv=`uniform sampler2D shadow_pass;
uniform vec2 resolution;
uniform float radius;
#include <packing>
void main() {
	const float samples = float( VSM_SAMPLES );
	float mean = 0.0;
	float squared_mean = 0.0;
	float uvStride = samples <= 1.0 ? 0.0 : 2.0 / ( samples - 1.0 );
	float uvStart = samples <= 1.0 ? 0.0 : - 1.0;
	for ( float i = 0.0; i < samples; i ++ ) {
		float uvOffset = uvStart + i * uvStride;
		#ifdef HORIZONTAL_PASS
			vec2 distribution = unpackRGBATo2Half( texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( uvOffset, 0.0 ) * radius ) / resolution ) );
			mean += distribution.x;
			squared_mean += distribution.y * distribution.y + distribution.x * distribution.x;
		#else
			float depth = unpackRGBAToDepth( texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( 0.0, uvOffset ) * radius ) / resolution ) );
			mean += depth;
			squared_mean += depth * depth;
		#endif
	}
	mean = mean / samples;
	squared_mean = squared_mean / samples;
	float std_dev = sqrt( squared_mean - mean * mean );
	gl_FragColor = pack2HalfToRGBA( vec2( mean, std_dev ) );
}`;function Hv(i,e,t){let n=new jr,s=new qe,r=new qe,o=new Wt,a=new El({depthPacking:jd}),l=new Tl,c={},h=t.maxTextureSize,u={[us]:Sn,[Sn]:us,[_n]:_n},f=new Bt({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new qe},radius:{value:4}},vertexShader:Bv,fragmentShader:kv}),d=f.clone();d.defines.HORIZONTAL_PASS=1;let x=new Kt;x.setAttribute("position",new xn(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));let g=new ut(x,f),p=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=gu;let m=this.type;this.render=function(b,A,I){if(p.enabled===!1||p.autoUpdate===!1&&p.needsUpdate===!1||b.length===0)return;let S=i.getRenderTarget(),w=i.getActiveCubeFace(),R=i.getActiveMipmapLevel(),N=i.state;N.setBlending(Ei),N.buffers.depth.getReversed()===!0?N.buffers.color.setClear(0,0,0,0):N.buffers.color.setClear(1,1,1,1),N.buffers.depth.setTest(!0),N.setScissorTest(!1);let O=m!==ki&&this.type===ki,H=m===ki&&this.type!==ki;for(let L=0,V=b.length;L<V;L++){let le=b[L],Z=le.shadow;if(Z===void 0){console.warn("THREE.WebGLShadowMap:",le,"has no shadow.");continue}if(Z.autoUpdate===!1&&Z.needsUpdate===!1)continue;s.copy(Z.mapSize);let Ee=Z.getFrameExtents();if(s.multiply(Ee),r.copy(Z.mapSize),(s.x>h||s.y>h)&&(s.x>h&&(r.x=Math.floor(h/Ee.x),s.x=r.x*Ee.x,Z.mapSize.x=r.x),s.y>h&&(r.y=Math.floor(h/Ee.y),s.y=r.y*Ee.y,Z.mapSize.y=r.y)),Z.map===null||O===!0||H===!0){let ze=this.type!==ki?{minFilter:bn,magFilter:bn}:{};Z.map!==null&&Z.map.dispose(),Z.map=new tn(s.x,s.y,ze),Z.map.texture.name=le.name+".shadowMap",Z.camera.updateProjectionMatrix()}i.setRenderTarget(Z.map),i.clear();let Ce=Z.getViewportCount();for(let ze=0;ze<Ce;ze++){let Me=Z.getViewport(ze);o.set(r.x*Me.x,r.y*Me.y,r.x*Me.z,r.y*Me.w),N.viewport(o),Z.updateMatrices(le,ze),n=Z.getFrustum(),y(A,I,Z.camera,le,this.type)}Z.isPointLightShadow!==!0&&this.type===ki&&T(Z,I),Z.needsUpdate=!1}m=this.type,p.needsUpdate=!1,i.setRenderTarget(S,w,R)};function T(b,A){let I=e.update(g);f.defines.VSM_SAMPLES!==b.blurSamples&&(f.defines.VSM_SAMPLES=b.blurSamples,d.defines.VSM_SAMPLES=b.blurSamples,f.needsUpdate=!0,d.needsUpdate=!0),b.mapPass===null&&(b.mapPass=new tn(s.x,s.y)),f.uniforms.shadow_pass.value=b.map.texture,f.uniforms.resolution.value=b.mapSize,f.uniforms.radius.value=b.radius,i.setRenderTarget(b.mapPass),i.clear(),i.renderBufferDirect(A,null,I,f,g,null),d.uniforms.shadow_pass.value=b.mapPass.texture,d.uniforms.resolution.value=b.mapSize,d.uniforms.radius.value=b.radius,i.setRenderTarget(b.map),i.clear(),i.renderBufferDirect(A,null,I,d,g,null)}function M(b,A,I,S){let w=null,R=I.isPointLight===!0?b.customDistanceMaterial:b.customDepthMaterial;if(R!==void 0)w=R;else if(w=I.isPointLight===!0?l:a,i.localClippingEnabled&&A.clipShadows===!0&&Array.isArray(A.clippingPlanes)&&A.clippingPlanes.length!==0||A.displacementMap&&A.displacementScale!==0||A.alphaMap&&A.alphaTest>0||A.map&&A.alphaTest>0||A.alphaToCoverage===!0){let N=w.uuid,O=A.uuid,H=c[N];H===void 0&&(H={},c[N]=H);let L=H[O];L===void 0&&(L=w.clone(),H[O]=L,A.addEventListener("dispose",_)),w=L}if(w.visible=A.visible,w.wireframe=A.wireframe,S===ki?w.side=A.shadowSide!==null?A.shadowSide:A.side:w.side=A.shadowSide!==null?A.shadowSide:u[A.side],w.alphaMap=A.alphaMap,w.alphaTest=A.alphaToCoverage===!0?.5:A.alphaTest,w.map=A.map,w.clipShadows=A.clipShadows,w.clippingPlanes=A.clippingPlanes,w.clipIntersection=A.clipIntersection,w.displacementMap=A.displacementMap,w.displacementScale=A.displacementScale,w.displacementBias=A.displacementBias,w.wireframeLinewidth=A.wireframeLinewidth,w.linewidth=A.linewidth,I.isPointLight===!0&&w.isMeshDistanceMaterial===!0){let N=i.properties.get(w);N.light=I}return w}function y(b,A,I,S,w){if(b.visible===!1)return;if(b.layers.test(A.layers)&&(b.isMesh||b.isLine||b.isPoints)&&(b.castShadow||b.receiveShadow&&w===ki)&&(!b.frustumCulled||n.intersectsObject(b))){b.modelViewMatrix.multiplyMatrices(I.matrixWorldInverse,b.matrixWorld);let O=e.update(b),H=b.material;if(Array.isArray(H)){let L=O.groups;for(let V=0,le=L.length;V<le;V++){let Z=L[V],Ee=H[Z.materialIndex];if(Ee&&Ee.visible){let Ce=M(b,Ee,S,w);b.onBeforeShadow(i,b,A,I,O,Ce,Z),i.renderBufferDirect(I,null,O,Ce,b,Z),b.onAfterShadow(i,b,A,I,O,Ce,Z)}}}else if(H.visible){let L=M(b,H,S,w);b.onBeforeShadow(i,b,A,I,O,L,null),i.renderBufferDirect(I,null,O,L,b,null),b.onAfterShadow(i,b,A,I,O,L,null)}}let N=b.children;for(let O=0,H=N.length;O<H;O++)y(N[O],A,I,S,w)}function _(b){b.target.removeEventListener("dispose",_);for(let I in c){let S=c[I],w=b.target.uuid;w in S&&(S[w].dispose(),delete S[w])}}}var Vv={[Bl]:kl,[Hl]:Wl,[Vl]:Xl,[nr]:Gl,[kl]:Bl,[Wl]:Hl,[Xl]:Vl,[Gl]:nr};function Gv(i,e){function t(){let F=!1,ue=new Wt,be=null,Le=new Wt(0,0,0,0);return{setMask:function(_e){be!==_e&&!F&&(i.colorMask(_e,_e,_e,_e),be=_e)},setLocked:function(_e){F=_e},setClear:function(_e,re,we,Ne,st){st===!0&&(_e*=Ne,re*=Ne,we*=Ne),ue.set(_e,re,we,Ne),Le.equals(ue)===!1&&(i.clearColor(_e,re,we,Ne),Le.copy(ue))},reset:function(){F=!1,be=null,Le.set(-1,0,0,0)}}}function n(){let F=!1,ue=!1,be=null,Le=null,_e=null;return{setReversed:function(re){if(ue!==re){let we=e.get("EXT_clip_control");re?we.clipControlEXT(we.LOWER_LEFT_EXT,we.ZERO_TO_ONE_EXT):we.clipControlEXT(we.LOWER_LEFT_EXT,we.NEGATIVE_ONE_TO_ONE_EXT),ue=re;let Ne=_e;_e=null,this.setClear(Ne)}},getReversed:function(){return ue},setTest:function(re){re?X(i.DEPTH_TEST):se(i.DEPTH_TEST)},setMask:function(re){be!==re&&!F&&(i.depthMask(re),be=re)},setFunc:function(re){if(ue&&(re=Vv[re]),Le!==re){switch(re){case Bl:i.depthFunc(i.NEVER);break;case kl:i.depthFunc(i.ALWAYS);break;case Hl:i.depthFunc(i.LESS);break;case nr:i.depthFunc(i.LEQUAL);break;case Vl:i.depthFunc(i.EQUAL);break;case Gl:i.depthFunc(i.GEQUAL);break;case Wl:i.depthFunc(i.GREATER);break;case Xl:i.depthFunc(i.NOTEQUAL);break;default:i.depthFunc(i.LEQUAL)}Le=re}},setLocked:function(re){F=re},setClear:function(re){_e!==re&&(ue&&(re=1-re),i.clearDepth(re),_e=re)},reset:function(){F=!1,be=null,Le=null,_e=null,ue=!1}}}function s(){let F=!1,ue=null,be=null,Le=null,_e=null,re=null,we=null,Ne=null,st=null;return{setTest:function(nt){F||(nt?X(i.STENCIL_TEST):se(i.STENCIL_TEST))},setMask:function(nt){ue!==nt&&!F&&(i.stencilMask(nt),ue=nt)},setFunc:function(nt,_t,Vt){(be!==nt||Le!==_t||_e!==Vt)&&(i.stencilFunc(nt,_t,Vt),be=nt,Le=_t,_e=Vt)},setOp:function(nt,_t,Vt){(re!==nt||we!==_t||Ne!==Vt)&&(i.stencilOp(nt,_t,Vt),re=nt,we=_t,Ne=Vt)},setLocked:function(nt){F=nt},setClear:function(nt){st!==nt&&(i.clearStencil(nt),st=nt)},reset:function(){F=!1,ue=null,be=null,Le=null,_e=null,re=null,we=null,Ne=null,st=null}}}let r=new t,o=new n,a=new s,l=new WeakMap,c=new WeakMap,h={},u={},f=new WeakMap,d=[],x=null,g=!1,p=null,m=null,T=null,M=null,y=null,_=null,b=null,A=new We(0,0,0),I=0,S=!1,w=null,R=null,N=null,O=null,H=null,L=i.getParameter(i.MAX_COMBINED_TEXTURE_IMAGE_UNITS),V=!1,le=0,Z=i.getParameter(i.VERSION);Z.indexOf("WebGL")!==-1?(le=parseFloat(/^WebGL (\d)/.exec(Z)[1]),V=le>=1):Z.indexOf("OpenGL ES")!==-1&&(le=parseFloat(/^OpenGL ES (\d)/.exec(Z)[1]),V=le>=2);let Ee=null,Ce={},ze=i.getParameter(i.SCISSOR_BOX),Me=i.getParameter(i.VIEWPORT),ye=new Wt().fromArray(ze),de=new Wt().fromArray(Me);function ve(F,ue,be,Le){let _e=new Uint8Array(4),re=i.createTexture();i.bindTexture(F,re),i.texParameteri(F,i.TEXTURE_MIN_FILTER,i.NEAREST),i.texParameteri(F,i.TEXTURE_MAG_FILTER,i.NEAREST);for(let we=0;we<be;we++)F===i.TEXTURE_3D||F===i.TEXTURE_2D_ARRAY?i.texImage3D(ue,0,i.RGBA,1,1,Le,0,i.RGBA,i.UNSIGNED_BYTE,_e):i.texImage2D(ue+we,0,i.RGBA,1,1,0,i.RGBA,i.UNSIGNED_BYTE,_e);return re}let U={};U[i.TEXTURE_2D]=ve(i.TEXTURE_2D,i.TEXTURE_2D,1),U[i.TEXTURE_CUBE_MAP]=ve(i.TEXTURE_CUBE_MAP,i.TEXTURE_CUBE_MAP_POSITIVE_X,6),U[i.TEXTURE_2D_ARRAY]=ve(i.TEXTURE_2D_ARRAY,i.TEXTURE_2D_ARRAY,1,1),U[i.TEXTURE_3D]=ve(i.TEXTURE_3D,i.TEXTURE_3D,1,1),r.setClear(0,0,0,1),o.setClear(1),a.setClear(0),X(i.DEPTH_TEST),o.setFunc(nr),pe(!1),ie(mu),X(i.CULL_FACE),$(Ei);function X(F){h[F]!==!0&&(i.enable(F),h[F]=!0)}function se(F){h[F]!==!1&&(i.disable(F),h[F]=!1)}function z(F,ue){return u[F]!==ue?(i.bindFramebuffer(F,ue),u[F]=ue,F===i.DRAW_FRAMEBUFFER&&(u[i.FRAMEBUFFER]=ue),F===i.FRAMEBUFFER&&(u[i.DRAW_FRAMEBUFFER]=ue),!0):!1}function Ae(F,ue){let be=d,Le=!1;if(F){be=f.get(ue),be===void 0&&(be=[],f.set(ue,be));let _e=F.textures;if(be.length!==_e.length||be[0]!==i.COLOR_ATTACHMENT0){for(let re=0,we=_e.length;re<we;re++)be[re]=i.COLOR_ATTACHMENT0+re;be.length=_e.length,Le=!0}}else be[0]!==i.BACK&&(be[0]=i.BACK,Le=!0);Le&&i.drawBuffers(be)}function Ve(F){return x!==F?(i.useProgram(F),x=F,!0):!1}let vt={[Ls]:i.FUNC_ADD,[Pd]:i.FUNC_SUBTRACT,[Id]:i.FUNC_REVERSE_SUBTRACT};vt[Ld]=i.MIN,vt[Dd]=i.MAX;let B={[Nd]:i.ZERO,[Ud]:i.ONE,[Fd]:i.SRC_COLOR,[ol]:i.SRC_ALPHA,[Vd]:i.SRC_ALPHA_SATURATE,[kd]:i.DST_COLOR,[zd]:i.DST_ALPHA,[Od]:i.ONE_MINUS_SRC_COLOR,[al]:i.ONE_MINUS_SRC_ALPHA,[Hd]:i.ONE_MINUS_DST_COLOR,[Bd]:i.ONE_MINUS_DST_ALPHA,[Gd]:i.CONSTANT_COLOR,[Wd]:i.ONE_MINUS_CONSTANT_COLOR,[Xd]:i.CONSTANT_ALPHA,[Yd]:i.ONE_MINUS_CONSTANT_ALPHA};function $(F,ue,be,Le,_e,re,we,Ne,st,nt){if(F===Ei){g===!0&&(se(i.BLEND),g=!1);return}if(g===!1&&(X(i.BLEND),g=!0),F!==Rd){if(F!==p||nt!==S){if((m!==Ls||y!==Ls)&&(i.blendEquation(i.FUNC_ADD),m=Ls,y=Ls),nt)switch(F){case tr:i.blendFuncSeparate(i.ONE,i.ONE_MINUS_SRC_ALPHA,i.ONE,i.ONE_MINUS_SRC_ALPHA);break;case Ti:i.blendFunc(i.ONE,i.ONE);break;case xu:i.blendFuncSeparate(i.ZERO,i.ONE_MINUS_SRC_COLOR,i.ZERO,i.ONE);break;case yu:i.blendFuncSeparate(i.DST_COLOR,i.ONE_MINUS_SRC_ALPHA,i.ZERO,i.ONE);break;default:console.error("THREE.WebGLState: Invalid blending: ",F);break}else switch(F){case tr:i.blendFuncSeparate(i.SRC_ALPHA,i.ONE_MINUS_SRC_ALPHA,i.ONE,i.ONE_MINUS_SRC_ALPHA);break;case Ti:i.blendFuncSeparate(i.SRC_ALPHA,i.ONE,i.ONE,i.ONE);break;case xu:console.error("THREE.WebGLState: SubtractiveBlending requires material.premultipliedAlpha = true");break;case yu:console.error("THREE.WebGLState: MultiplyBlending requires material.premultipliedAlpha = true");break;default:console.error("THREE.WebGLState: Invalid blending: ",F);break}T=null,M=null,_=null,b=null,A.set(0,0,0),I=0,p=F,S=nt}return}_e=_e||ue,re=re||be,we=we||Le,(ue!==m||_e!==y)&&(i.blendEquationSeparate(vt[ue],vt[_e]),m=ue,y=_e),(be!==T||Le!==M||re!==_||we!==b)&&(i.blendFuncSeparate(B[be],B[Le],B[re],B[we]),T=be,M=Le,_=re,b=we),(Ne.equals(A)===!1||st!==I)&&(i.blendColor(Ne.r,Ne.g,Ne.b,st),A.copy(Ne),I=st),p=F,S=!1}function ee(F,ue){F.side===_n?se(i.CULL_FACE):X(i.CULL_FACE);let be=F.side===Sn;ue&&(be=!be),pe(be),F.blending===tr&&F.transparent===!1?$(Ei):$(F.blending,F.blendEquation,F.blendSrc,F.blendDst,F.blendEquationAlpha,F.blendSrcAlpha,F.blendDstAlpha,F.blendColor,F.blendAlpha,F.premultipliedAlpha),o.setFunc(F.depthFunc),o.setTest(F.depthTest),o.setMask(F.depthWrite),r.setMask(F.colorWrite);let Le=F.stencilWrite;a.setTest(Le),Le&&(a.setMask(F.stencilWriteMask),a.setFunc(F.stencilFunc,F.stencilRef,F.stencilFuncMask),a.setOp(F.stencilFail,F.stencilZFail,F.stencilZPass)),W(F.polygonOffset,F.polygonOffsetFactor,F.polygonOffsetUnits),F.alphaToCoverage===!0?X(i.SAMPLE_ALPHA_TO_COVERAGE):se(i.SAMPLE_ALPHA_TO_COVERAGE)}function pe(F){w!==F&&(F?i.frontFace(i.CW):i.frontFace(i.CCW),w=F)}function ie(F){F!==Ad?(X(i.CULL_FACE),F!==R&&(F===mu?i.cullFace(i.BACK):F===Cd?i.cullFace(i.FRONT):i.cullFace(i.FRONT_AND_BACK))):se(i.CULL_FACE),R=F}function ce(F){F!==N&&(V&&i.lineWidth(F),N=F)}function W(F,ue,be){F?(X(i.POLYGON_OFFSET_FILL),(O!==ue||H!==be)&&(i.polygonOffset(ue,be),O=ue,H=be)):se(i.POLYGON_OFFSET_FILL)}function Q(F){F?X(i.SCISSOR_TEST):se(i.SCISSOR_TEST)}function fe(F){F===void 0&&(F=i.TEXTURE0+L-1),Ee!==F&&(i.activeTexture(F),Ee=F)}function he(F,ue,be){be===void 0&&(Ee===null?be=i.TEXTURE0+L-1:be=Ee);let Le=Ce[be];Le===void 0&&(Le={type:void 0,texture:void 0},Ce[be]=Le),(Le.type!==F||Le.texture!==ue)&&(Ee!==be&&(i.activeTexture(be),Ee=be),i.bindTexture(F,ue||U[F]),Le.type=F,Le.texture=ue)}function P(){let F=Ce[Ee];F!==void 0&&F.type!==void 0&&(i.bindTexture(F.type,null),F.type=void 0,F.texture=void 0)}function E(){try{i.compressedTexImage2D(...arguments)}catch(F){console.error("THREE.WebGLState:",F)}}function G(){try{i.compressedTexImage3D(...arguments)}catch(F){console.error("THREE.WebGLState:",F)}}function J(){try{i.texSubImage2D(...arguments)}catch(F){console.error("THREE.WebGLState:",F)}}function ne(){try{i.texSubImage3D(...arguments)}catch(F){console.error("THREE.WebGLState:",F)}}function te(){try{i.compressedTexSubImage2D(...arguments)}catch(F){console.error("THREE.WebGLState:",F)}}function ke(){try{i.compressedTexSubImage3D(...arguments)}catch(F){console.error("THREE.WebGLState:",F)}}function Te(){try{i.texStorage2D(...arguments)}catch(F){console.error("THREE.WebGLState:",F)}}function He(){try{i.texStorage3D(...arguments)}catch(F){console.error("THREE.WebGLState:",F)}}function Fe(){try{i.texImage2D(...arguments)}catch(F){console.error("THREE.WebGLState:",F)}}function ge(){try{i.texImage3D(...arguments)}catch(F){console.error("THREE.WebGLState:",F)}}function Ge(F){ye.equals(F)===!1&&(i.scissor(F.x,F.y,F.z,F.w),ye.copy(F))}function Xe(F){de.equals(F)===!1&&(i.viewport(F.x,F.y,F.z,F.w),de.copy(F))}function Ye(F,ue){let be=c.get(ue);be===void 0&&(be=new WeakMap,c.set(ue,be));let Le=be.get(F);Le===void 0&&(Le=i.getUniformBlockIndex(ue,F.name),be.set(F,Le))}function me(F,ue){let Le=c.get(ue).get(F);l.get(ue)!==Le&&(i.uniformBlockBinding(ue,Le,F.__bindingPointIndex),l.set(ue,Le))}function xe(){i.disable(i.BLEND),i.disable(i.CULL_FACE),i.disable(i.DEPTH_TEST),i.disable(i.POLYGON_OFFSET_FILL),i.disable(i.SCISSOR_TEST),i.disable(i.STENCIL_TEST),i.disable(i.SAMPLE_ALPHA_TO_COVERAGE),i.blendEquation(i.FUNC_ADD),i.blendFunc(i.ONE,i.ZERO),i.blendFuncSeparate(i.ONE,i.ZERO,i.ONE,i.ZERO),i.blendColor(0,0,0,0),i.colorMask(!0,!0,!0,!0),i.clearColor(0,0,0,0),i.depthMask(!0),i.depthFunc(i.LESS),o.setReversed(!1),i.clearDepth(1),i.stencilMask(4294967295),i.stencilFunc(i.ALWAYS,0,4294967295),i.stencilOp(i.KEEP,i.KEEP,i.KEEP),i.clearStencil(0),i.cullFace(i.BACK),i.frontFace(i.CCW),i.polygonOffset(0,0),i.activeTexture(i.TEXTURE0),i.bindFramebuffer(i.FRAMEBUFFER,null),i.bindFramebuffer(i.DRAW_FRAMEBUFFER,null),i.bindFramebuffer(i.READ_FRAMEBUFFER,null),i.useProgram(null),i.lineWidth(1),i.scissor(0,0,i.canvas.width,i.canvas.height),i.viewport(0,0,i.canvas.width,i.canvas.height),h={},Ee=null,Ce={},u={},f=new WeakMap,d=[],x=null,g=!1,p=null,m=null,T=null,M=null,y=null,_=null,b=null,A=new We(0,0,0),I=0,S=!1,w=null,R=null,N=null,O=null,H=null,ye.set(0,0,i.canvas.width,i.canvas.height),de.set(0,0,i.canvas.width,i.canvas.height),r.reset(),o.reset(),a.reset()}return{buffers:{color:r,depth:o,stencil:a},enable:X,disable:se,bindFramebuffer:z,drawBuffers:Ae,useProgram:Ve,setBlending:$,setMaterial:ee,setFlipSided:pe,setCullFace:ie,setLineWidth:ce,setPolygonOffset:W,setScissorTest:Q,activeTexture:fe,bindTexture:he,unbindTexture:P,compressedTexImage2D:E,compressedTexImage3D:G,texImage2D:Fe,texImage3D:ge,updateUBOMapping:Ye,uniformBlockBinding:me,texStorage2D:Te,texStorage3D:He,texSubImage2D:J,texSubImage3D:ne,compressedTexSubImage2D:te,compressedTexSubImage3D:ke,scissor:Ge,viewport:Xe,reset:xe}}function Wv(i,e,t,n,s,r,o){let a=e.has("WEBGL_multisampled_render_to_texture")?e.get("WEBGL_multisampled_render_to_texture"):null,l=typeof navigator>"u"?!1:/OculusBrowser/g.test(navigator.userAgent),c=new qe,h=new WeakMap,u,f=new WeakMap,d=!1;try{d=typeof OffscreenCanvas<"u"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch{}function x(P,E){return d?new OffscreenCanvas(P,E):Bo("canvas")}function g(P,E,G){let J=1,ne=he(P);if((ne.width>G||ne.height>G)&&(J=G/Math.max(ne.width,ne.height)),J<1)if(typeof HTMLImageElement<"u"&&P instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&P instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&P instanceof ImageBitmap||typeof VideoFrame<"u"&&P instanceof VideoFrame){let te=Math.floor(J*ne.width),ke=Math.floor(J*ne.height);u===void 0&&(u=x(te,ke));let Te=E?x(te,ke):u;return Te.width=te,Te.height=ke,Te.getContext("2d").drawImage(P,0,0,te,ke),console.warn("THREE.WebGLRenderer: Texture has been resized from ("+ne.width+"x"+ne.height+") to ("+te+"x"+ke+")."),Te}else return"data"in P&&console.warn("THREE.WebGLRenderer: Image in DataTexture is too big ("+ne.width+"x"+ne.height+")."),P;return P}function p(P){return P.generateMipmaps}function m(P){i.generateMipmap(P)}function T(P){return P.isWebGLCubeRenderTarget?i.TEXTURE_CUBE_MAP:P.isWebGL3DRenderTarget?i.TEXTURE_3D:P.isWebGLArrayRenderTarget||P.isCompressedArrayTexture?i.TEXTURE_2D_ARRAY:i.TEXTURE_2D}function M(P,E,G,J,ne=!1){if(P!==null){if(i[P]!==void 0)return i[P];console.warn("THREE.WebGLRenderer: Attempt to use non-existing WebGL internal format '"+P+"'")}let te=E;if(E===i.RED&&(G===i.FLOAT&&(te=i.R32F),G===i.HALF_FLOAT&&(te=i.R16F),G===i.UNSIGNED_BYTE&&(te=i.R8)),E===i.RED_INTEGER&&(G===i.UNSIGNED_BYTE&&(te=i.R8UI),G===i.UNSIGNED_SHORT&&(te=i.R16UI),G===i.UNSIGNED_INT&&(te=i.R32UI),G===i.BYTE&&(te=i.R8I),G===i.SHORT&&(te=i.R16I),G===i.INT&&(te=i.R32I)),E===i.RG&&(G===i.FLOAT&&(te=i.RG32F),G===i.HALF_FLOAT&&(te=i.RG16F),G===i.UNSIGNED_BYTE&&(te=i.RG8)),E===i.RG_INTEGER&&(G===i.UNSIGNED_BYTE&&(te=i.RG8UI),G===i.UNSIGNED_SHORT&&(te=i.RG16UI),G===i.UNSIGNED_INT&&(te=i.RG32UI),G===i.BYTE&&(te=i.RG8I),G===i.SHORT&&(te=i.RG16I),G===i.INT&&(te=i.RG32I)),E===i.RGB_INTEGER&&(G===i.UNSIGNED_BYTE&&(te=i.RGB8UI),G===i.UNSIGNED_SHORT&&(te=i.RGB16UI),G===i.UNSIGNED_INT&&(te=i.RGB32UI),G===i.BYTE&&(te=i.RGB8I),G===i.SHORT&&(te=i.RGB16I),G===i.INT&&(te=i.RGB32I)),E===i.RGBA_INTEGER&&(G===i.UNSIGNED_BYTE&&(te=i.RGBA8UI),G===i.UNSIGNED_SHORT&&(te=i.RGBA16UI),G===i.UNSIGNED_INT&&(te=i.RGBA32UI),G===i.BYTE&&(te=i.RGBA8I),G===i.SHORT&&(te=i.RGBA16I),G===i.INT&&(te=i.RGBA32I)),E===i.RGB&&(G===i.UNSIGNED_INT_5_9_9_9_REV&&(te=i.RGB9_E5),G===i.UNSIGNED_INT_10F_11F_11F_REV&&(te=i.R11F_G11F_B10F)),E===i.RGBA){let ke=ne?Oo:It.getTransfer(J);G===i.FLOAT&&(te=i.RGBA32F),G===i.HALF_FLOAT&&(te=i.RGBA16F),G===i.UNSIGNED_BYTE&&(te=ke===kt?i.SRGB8_ALPHA8:i.RGBA8),G===i.UNSIGNED_SHORT_4_4_4_4&&(te=i.RGBA4),G===i.UNSIGNED_SHORT_5_5_5_1&&(te=i.RGB5_A1)}return(te===i.R16F||te===i.R32F||te===i.RG16F||te===i.RG32F||te===i.RGBA16F||te===i.RGBA32F)&&e.get("EXT_color_buffer_float"),te}function y(P,E){let G;return P?E===null||E===zs||E===ro?G=i.DEPTH24_STENCIL8:E===Ci?G=i.DEPTH32F_STENCIL8:E===so&&(G=i.DEPTH24_STENCIL8,console.warn("DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.")):E===null||E===zs||E===ro?G=i.DEPTH_COMPONENT24:E===Ci?G=i.DEPTH_COMPONENT32F:E===so&&(G=i.DEPTH_COMPONENT16),G}function _(P,E){return p(P)===!0||P.isFramebufferTexture&&P.minFilter!==bn&&P.minFilter!==yn?Math.log2(Math.max(E.width,E.height))+1:P.mipmaps!==void 0&&P.mipmaps.length>0?P.mipmaps.length:P.isCompressedTexture&&Array.isArray(P.image)?E.mipmaps.length:1}function b(P){let E=P.target;E.removeEventListener("dispose",b),I(E),E.isVideoTexture&&h.delete(E)}function A(P){let E=P.target;E.removeEventListener("dispose",A),w(E)}function I(P){let E=n.get(P);if(E.__webglInit===void 0)return;let G=P.source,J=f.get(G);if(J){let ne=J[E.__cacheKey];ne.usedTimes--,ne.usedTimes===0&&S(P),Object.keys(J).length===0&&f.delete(G)}n.remove(P)}function S(P){let E=n.get(P);i.deleteTexture(E.__webglTexture);let G=P.source,J=f.get(G);delete J[E.__cacheKey],o.memory.textures--}function w(P){let E=n.get(P);if(P.depthTexture&&(P.depthTexture.dispose(),n.remove(P.depthTexture)),P.isWebGLCubeRenderTarget)for(let J=0;J<6;J++){if(Array.isArray(E.__webglFramebuffer[J]))for(let ne=0;ne<E.__webglFramebuffer[J].length;ne++)i.deleteFramebuffer(E.__webglFramebuffer[J][ne]);else i.deleteFramebuffer(E.__webglFramebuffer[J]);E.__webglDepthbuffer&&i.deleteRenderbuffer(E.__webglDepthbuffer[J])}else{if(Array.isArray(E.__webglFramebuffer))for(let J=0;J<E.__webglFramebuffer.length;J++)i.deleteFramebuffer(E.__webglFramebuffer[J]);else i.deleteFramebuffer(E.__webglFramebuffer);if(E.__webglDepthbuffer&&i.deleteRenderbuffer(E.__webglDepthbuffer),E.__webglMultisampledFramebuffer&&i.deleteFramebuffer(E.__webglMultisampledFramebuffer),E.__webglColorRenderbuffer)for(let J=0;J<E.__webglColorRenderbuffer.length;J++)E.__webglColorRenderbuffer[J]&&i.deleteRenderbuffer(E.__webglColorRenderbuffer[J]);E.__webglDepthRenderbuffer&&i.deleteRenderbuffer(E.__webglDepthRenderbuffer)}let G=P.textures;for(let J=0,ne=G.length;J<ne;J++){let te=n.get(G[J]);te.__webglTexture&&(i.deleteTexture(te.__webglTexture),o.memory.textures--),n.remove(G[J])}n.remove(P)}let R=0;function N(){R=0}function O(){let P=R;return P>=s.maxTextures&&console.warn("THREE.WebGLTextures: Trying to use "+P+" texture units while this GPU supports only "+s.maxTextures),R+=1,P}function H(P){let E=[];return E.push(P.wrapS),E.push(P.wrapT),E.push(P.wrapR||0),E.push(P.magFilter),E.push(P.minFilter),E.push(P.anisotropy),E.push(P.internalFormat),E.push(P.format),E.push(P.type),E.push(P.generateMipmaps),E.push(P.premultiplyAlpha),E.push(P.flipY),E.push(P.unpackAlignment),E.push(P.colorSpace),E.join()}function L(P,E){let G=n.get(P);if(P.isVideoTexture&&Q(P),P.isRenderTargetTexture===!1&&P.isExternalTexture!==!0&&P.version>0&&G.__version!==P.version){let J=P.image;if(J===null)console.warn("THREE.WebGLRenderer: Texture marked for update but no image data found.");else if(J.complete===!1)console.warn("THREE.WebGLRenderer: Texture marked for update but image is incomplete");else{U(G,P,E);return}}else P.isExternalTexture&&(G.__webglTexture=P.sourceTexture?P.sourceTexture:null);t.bindTexture(i.TEXTURE_2D,G.__webglTexture,i.TEXTURE0+E)}function V(P,E){let G=n.get(P);if(P.isRenderTargetTexture===!1&&P.version>0&&G.__version!==P.version){U(G,P,E);return}t.bindTexture(i.TEXTURE_2D_ARRAY,G.__webglTexture,i.TEXTURE0+E)}function le(P,E){let G=n.get(P);if(P.isRenderTargetTexture===!1&&P.version>0&&G.__version!==P.version){U(G,P,E);return}t.bindTexture(i.TEXTURE_3D,G.__webglTexture,i.TEXTURE0+E)}function Z(P,E){let G=n.get(P);if(P.version>0&&G.__version!==P.version){X(G,P,E);return}t.bindTexture(i.TEXTURE_CUBE_MAP,G.__webglTexture,i.TEXTURE0+E)}let Ee={[ll]:i.REPEAT,[Is]:i.CLAMP_TO_EDGE,[cl]:i.MIRRORED_REPEAT},Ce={[bn]:i.NEAREST,[Kd]:i.NEAREST_MIPMAP_NEAREST,[ha]:i.NEAREST_MIPMAP_LINEAR,[yn]:i.LINEAR,[tc]:i.LINEAR_MIPMAP_NEAREST,[Hi]:i.LINEAR_MIPMAP_LINEAR},ze={[$d]:i.NEVER,[rp]:i.ALWAYS,[ep]:i.LESS,[Au]:i.LEQUAL,[tp]:i.EQUAL,[sp]:i.GEQUAL,[np]:i.GREATER,[ip]:i.NOTEQUAL};function Me(P,E){if(E.type===Ci&&e.has("OES_texture_float_linear")===!1&&(E.magFilter===yn||E.magFilter===tc||E.magFilter===ha||E.magFilter===Hi||E.minFilter===yn||E.minFilter===tc||E.minFilter===ha||E.minFilter===Hi)&&console.warn("THREE.WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device."),i.texParameteri(P,i.TEXTURE_WRAP_S,Ee[E.wrapS]),i.texParameteri(P,i.TEXTURE_WRAP_T,Ee[E.wrapT]),(P===i.TEXTURE_3D||P===i.TEXTURE_2D_ARRAY)&&i.texParameteri(P,i.TEXTURE_WRAP_R,Ee[E.wrapR]),i.texParameteri(P,i.TEXTURE_MAG_FILTER,Ce[E.magFilter]),i.texParameteri(P,i.TEXTURE_MIN_FILTER,Ce[E.minFilter]),E.compareFunction&&(i.texParameteri(P,i.TEXTURE_COMPARE_MODE,i.COMPARE_REF_TO_TEXTURE),i.texParameteri(P,i.TEXTURE_COMPARE_FUNC,ze[E.compareFunction])),e.has("EXT_texture_filter_anisotropic")===!0){if(E.magFilter===bn||E.minFilter!==ha&&E.minFilter!==Hi||E.type===Ci&&e.has("OES_texture_float_linear")===!1)return;if(E.anisotropy>1||n.get(E).__currentAnisotropy){let G=e.get("EXT_texture_filter_anisotropic");i.texParameterf(P,G.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(E.anisotropy,s.getMaxAnisotropy())),n.get(E).__currentAnisotropy=E.anisotropy}}}function ye(P,E){let G=!1;P.__webglInit===void 0&&(P.__webglInit=!0,E.addEventListener("dispose",b));let J=E.source,ne=f.get(J);ne===void 0&&(ne={},f.set(J,ne));let te=H(E);if(te!==P.__cacheKey){ne[te]===void 0&&(ne[te]={texture:i.createTexture(),usedTimes:0},o.memory.textures++,G=!0),ne[te].usedTimes++;let ke=ne[P.__cacheKey];ke!==void 0&&(ne[P.__cacheKey].usedTimes--,ke.usedTimes===0&&S(E)),P.__cacheKey=te,P.__webglTexture=ne[te].texture}return G}function de(P,E,G){return Math.floor(Math.floor(P/G)/E)}function ve(P,E,G,J){let te=P.updateRanges;if(te.length===0)t.texSubImage2D(i.TEXTURE_2D,0,0,0,E.width,E.height,G,J,E.data);else{te.sort((ge,Ge)=>ge.start-Ge.start);let ke=0;for(let ge=1;ge<te.length;ge++){let Ge=te[ke],Xe=te[ge],Ye=Ge.start+Ge.count,me=de(Xe.start,E.width,4),xe=de(Ge.start,E.width,4);Xe.start<=Ye+1&&me===xe&&de(Xe.start+Xe.count-1,E.width,4)===me?Ge.count=Math.max(Ge.count,Xe.start+Xe.count-Ge.start):(++ke,te[ke]=Xe)}te.length=ke+1;let Te=i.getParameter(i.UNPACK_ROW_LENGTH),He=i.getParameter(i.UNPACK_SKIP_PIXELS),Fe=i.getParameter(i.UNPACK_SKIP_ROWS);i.pixelStorei(i.UNPACK_ROW_LENGTH,E.width);for(let ge=0,Ge=te.length;ge<Ge;ge++){let Xe=te[ge],Ye=Math.floor(Xe.start/4),me=Math.ceil(Xe.count/4),xe=Ye%E.width,F=Math.floor(Ye/E.width),ue=me,be=1;i.pixelStorei(i.UNPACK_SKIP_PIXELS,xe),i.pixelStorei(i.UNPACK_SKIP_ROWS,F),t.texSubImage2D(i.TEXTURE_2D,0,xe,F,ue,be,G,J,E.data)}P.clearUpdateRanges(),i.pixelStorei(i.UNPACK_ROW_LENGTH,Te),i.pixelStorei(i.UNPACK_SKIP_PIXELS,He),i.pixelStorei(i.UNPACK_SKIP_ROWS,Fe)}}function U(P,E,G){let J=i.TEXTURE_2D;(E.isDataArrayTexture||E.isCompressedArrayTexture)&&(J=i.TEXTURE_2D_ARRAY),E.isData3DTexture&&(J=i.TEXTURE_3D);let ne=ye(P,E),te=E.source;t.bindTexture(J,P.__webglTexture,i.TEXTURE0+G);let ke=n.get(te);if(te.version!==ke.__version||ne===!0){t.activeTexture(i.TEXTURE0+G);let Te=It.getPrimaries(It.workingColorSpace),He=E.colorSpace===Ri?null:It.getPrimaries(E.colorSpace),Fe=E.colorSpace===Ri||Te===He?i.NONE:i.BROWSER_DEFAULT_WEBGL;i.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,E.flipY),i.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,E.premultiplyAlpha),i.pixelStorei(i.UNPACK_ALIGNMENT,E.unpackAlignment),i.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,Fe);let ge=g(E.image,!1,s.maxTextureSize);ge=fe(E,ge);let Ge=r.convert(E.format,E.colorSpace),Xe=r.convert(E.type),Ye=M(E.internalFormat,Ge,Xe,E.colorSpace,E.isVideoTexture);Me(J,E);let me,xe=E.mipmaps,F=E.isVideoTexture!==!0,ue=ke.__version===void 0||ne===!0,be=te.dataReady,Le=_(E,ge);if(E.isDepthTexture)Ye=y(E.format===oo,E.type),ue&&(F?t.texStorage2D(i.TEXTURE_2D,1,Ye,ge.width,ge.height):t.texImage2D(i.TEXTURE_2D,0,Ye,ge.width,ge.height,0,Ge,Xe,null));else if(E.isDataTexture)if(xe.length>0){F&&ue&&t.texStorage2D(i.TEXTURE_2D,Le,Ye,xe[0].width,xe[0].height);for(let _e=0,re=xe.length;_e<re;_e++)me=xe[_e],F?be&&t.texSubImage2D(i.TEXTURE_2D,_e,0,0,me.width,me.height,Ge,Xe,me.data):t.texImage2D(i.TEXTURE_2D,_e,Ye,me.width,me.height,0,Ge,Xe,me.data);E.generateMipmaps=!1}else F?(ue&&t.texStorage2D(i.TEXTURE_2D,Le,Ye,ge.width,ge.height),be&&ve(E,ge,Ge,Xe)):t.texImage2D(i.TEXTURE_2D,0,Ye,ge.width,ge.height,0,Ge,Xe,ge.data);else if(E.isCompressedTexture)if(E.isCompressedArrayTexture){F&&ue&&t.texStorage3D(i.TEXTURE_2D_ARRAY,Le,Ye,xe[0].width,xe[0].height,ge.depth);for(let _e=0,re=xe.length;_e<re;_e++)if(me=xe[_e],E.format!==mi)if(Ge!==null)if(F){if(be)if(E.layerUpdates.size>0){let we=Uu(me.width,me.height,E.format,E.type);for(let Ne of E.layerUpdates){let st=me.data.subarray(Ne*we/me.data.BYTES_PER_ELEMENT,(Ne+1)*we/me.data.BYTES_PER_ELEMENT);t.compressedTexSubImage3D(i.TEXTURE_2D_ARRAY,_e,0,0,Ne,me.width,me.height,1,Ge,st)}E.clearLayerUpdates()}else t.compressedTexSubImage3D(i.TEXTURE_2D_ARRAY,_e,0,0,0,me.width,me.height,ge.depth,Ge,me.data)}else t.compressedTexImage3D(i.TEXTURE_2D_ARRAY,_e,Ye,me.width,me.height,ge.depth,0,me.data,0,0);else console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()");else F?be&&t.texSubImage3D(i.TEXTURE_2D_ARRAY,_e,0,0,0,me.width,me.height,ge.depth,Ge,Xe,me.data):t.texImage3D(i.TEXTURE_2D_ARRAY,_e,Ye,me.width,me.height,ge.depth,0,Ge,Xe,me.data)}else{F&&ue&&t.texStorage2D(i.TEXTURE_2D,Le,Ye,xe[0].width,xe[0].height);for(let _e=0,re=xe.length;_e<re;_e++)me=xe[_e],E.format!==mi?Ge!==null?F?be&&t.compressedTexSubImage2D(i.TEXTURE_2D,_e,0,0,me.width,me.height,Ge,me.data):t.compressedTexImage2D(i.TEXTURE_2D,_e,Ye,me.width,me.height,0,me.data):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):F?be&&t.texSubImage2D(i.TEXTURE_2D,_e,0,0,me.width,me.height,Ge,Xe,me.data):t.texImage2D(i.TEXTURE_2D,_e,Ye,me.width,me.height,0,Ge,Xe,me.data)}else if(E.isDataArrayTexture)if(F){if(ue&&t.texStorage3D(i.TEXTURE_2D_ARRAY,Le,Ye,ge.width,ge.height,ge.depth),be)if(E.layerUpdates.size>0){let _e=Uu(ge.width,ge.height,E.format,E.type);for(let re of E.layerUpdates){let we=ge.data.subarray(re*_e/ge.data.BYTES_PER_ELEMENT,(re+1)*_e/ge.data.BYTES_PER_ELEMENT);t.texSubImage3D(i.TEXTURE_2D_ARRAY,0,0,0,re,ge.width,ge.height,1,Ge,Xe,we)}E.clearLayerUpdates()}else t.texSubImage3D(i.TEXTURE_2D_ARRAY,0,0,0,0,ge.width,ge.height,ge.depth,Ge,Xe,ge.data)}else t.texImage3D(i.TEXTURE_2D_ARRAY,0,Ye,ge.width,ge.height,ge.depth,0,Ge,Xe,ge.data);else if(E.isData3DTexture)F?(ue&&t.texStorage3D(i.TEXTURE_3D,Le,Ye,ge.width,ge.height,ge.depth),be&&t.texSubImage3D(i.TEXTURE_3D,0,0,0,0,ge.width,ge.height,ge.depth,Ge,Xe,ge.data)):t.texImage3D(i.TEXTURE_3D,0,Ye,ge.width,ge.height,ge.depth,0,Ge,Xe,ge.data);else if(E.isFramebufferTexture){if(ue)if(F)t.texStorage2D(i.TEXTURE_2D,Le,Ye,ge.width,ge.height);else{let _e=ge.width,re=ge.height;for(let we=0;we<Le;we++)t.texImage2D(i.TEXTURE_2D,we,Ye,_e,re,0,Ge,Xe,null),_e>>=1,re>>=1}}else if(xe.length>0){if(F&&ue){let _e=he(xe[0]);t.texStorage2D(i.TEXTURE_2D,Le,Ye,_e.width,_e.height)}for(let _e=0,re=xe.length;_e<re;_e++)me=xe[_e],F?be&&t.texSubImage2D(i.TEXTURE_2D,_e,0,0,Ge,Xe,me):t.texImage2D(i.TEXTURE_2D,_e,Ye,Ge,Xe,me);E.generateMipmaps=!1}else if(F){if(ue){let _e=he(ge);t.texStorage2D(i.TEXTURE_2D,Le,Ye,_e.width,_e.height)}be&&t.texSubImage2D(i.TEXTURE_2D,0,0,0,Ge,Xe,ge)}else t.texImage2D(i.TEXTURE_2D,0,Ye,Ge,Xe,ge);p(E)&&m(J),ke.__version=te.version,E.onUpdate&&E.onUpdate(E)}P.__version=E.version}function X(P,E,G){if(E.image.length!==6)return;let J=ye(P,E),ne=E.source;t.bindTexture(i.TEXTURE_CUBE_MAP,P.__webglTexture,i.TEXTURE0+G);let te=n.get(ne);if(ne.version!==te.__version||J===!0){t.activeTexture(i.TEXTURE0+G);let ke=It.getPrimaries(It.workingColorSpace),Te=E.colorSpace===Ri?null:It.getPrimaries(E.colorSpace),He=E.colorSpace===Ri||ke===Te?i.NONE:i.BROWSER_DEFAULT_WEBGL;i.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,E.flipY),i.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,E.premultiplyAlpha),i.pixelStorei(i.UNPACK_ALIGNMENT,E.unpackAlignment),i.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,He);let Fe=E.isCompressedTexture||E.image[0].isCompressedTexture,ge=E.image[0]&&E.image[0].isDataTexture,Ge=[];for(let re=0;re<6;re++)!Fe&&!ge?Ge[re]=g(E.image[re],!0,s.maxCubemapSize):Ge[re]=ge?E.image[re].image:E.image[re],Ge[re]=fe(E,Ge[re]);let Xe=Ge[0],Ye=r.convert(E.format,E.colorSpace),me=r.convert(E.type),xe=M(E.internalFormat,Ye,me,E.colorSpace),F=E.isVideoTexture!==!0,ue=te.__version===void 0||J===!0,be=ne.dataReady,Le=_(E,Xe);Me(i.TEXTURE_CUBE_MAP,E);let _e;if(Fe){F&&ue&&t.texStorage2D(i.TEXTURE_CUBE_MAP,Le,xe,Xe.width,Xe.height);for(let re=0;re<6;re++){_e=Ge[re].mipmaps;for(let we=0;we<_e.length;we++){let Ne=_e[we];E.format!==mi?Ye!==null?F?be&&t.compressedTexSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+re,we,0,0,Ne.width,Ne.height,Ye,Ne.data):t.compressedTexImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+re,we,xe,Ne.width,Ne.height,0,Ne.data):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()"):F?be&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+re,we,0,0,Ne.width,Ne.height,Ye,me,Ne.data):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+re,we,xe,Ne.width,Ne.height,0,Ye,me,Ne.data)}}}else{if(_e=E.mipmaps,F&&ue){_e.length>0&&Le++;let re=he(Ge[0]);t.texStorage2D(i.TEXTURE_CUBE_MAP,Le,xe,re.width,re.height)}for(let re=0;re<6;re++)if(ge){F?be&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+re,0,0,0,Ge[re].width,Ge[re].height,Ye,me,Ge[re].data):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+re,0,xe,Ge[re].width,Ge[re].height,0,Ye,me,Ge[re].data);for(let we=0;we<_e.length;we++){let st=_e[we].image[re].image;F?be&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+re,we+1,0,0,st.width,st.height,Ye,me,st.data):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+re,we+1,xe,st.width,st.height,0,Ye,me,st.data)}}else{F?be&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+re,0,0,0,Ye,me,Ge[re]):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+re,0,xe,Ye,me,Ge[re]);for(let we=0;we<_e.length;we++){let Ne=_e[we];F?be&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+re,we+1,0,0,Ye,me,Ne.image[re]):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+re,we+1,xe,Ye,me,Ne.image[re])}}}p(E)&&m(i.TEXTURE_CUBE_MAP),te.__version=ne.version,E.onUpdate&&E.onUpdate(E)}P.__version=E.version}function se(P,E,G,J,ne,te){let ke=r.convert(G.format,G.colorSpace),Te=r.convert(G.type),He=M(G.internalFormat,ke,Te,G.colorSpace),Fe=n.get(E),ge=n.get(G);if(ge.__renderTarget=E,!Fe.__hasExternalTextures){let Ge=Math.max(1,E.width>>te),Xe=Math.max(1,E.height>>te);ne===i.TEXTURE_3D||ne===i.TEXTURE_2D_ARRAY?t.texImage3D(ne,te,He,Ge,Xe,E.depth,0,ke,Te,null):t.texImage2D(ne,te,He,Ge,Xe,0,ke,Te,null)}t.bindFramebuffer(i.FRAMEBUFFER,P),W(E)?a.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,J,ne,ge.__webglTexture,0,ce(E)):(ne===i.TEXTURE_2D||ne>=i.TEXTURE_CUBE_MAP_POSITIVE_X&&ne<=i.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&i.framebufferTexture2D(i.FRAMEBUFFER,J,ne,ge.__webglTexture,te),t.bindFramebuffer(i.FRAMEBUFFER,null)}function z(P,E,G){if(i.bindRenderbuffer(i.RENDERBUFFER,P),E.depthBuffer){let J=E.depthTexture,ne=J&&J.isDepthTexture?J.type:null,te=y(E.stencilBuffer,ne),ke=E.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,Te=ce(E);W(E)?a.renderbufferStorageMultisampleEXT(i.RENDERBUFFER,Te,te,E.width,E.height):G?i.renderbufferStorageMultisample(i.RENDERBUFFER,Te,te,E.width,E.height):i.renderbufferStorage(i.RENDERBUFFER,te,E.width,E.height),i.framebufferRenderbuffer(i.FRAMEBUFFER,ke,i.RENDERBUFFER,P)}else{let J=E.textures;for(let ne=0;ne<J.length;ne++){let te=J[ne],ke=r.convert(te.format,te.colorSpace),Te=r.convert(te.type),He=M(te.internalFormat,ke,Te,te.colorSpace),Fe=ce(E);G&&W(E)===!1?i.renderbufferStorageMultisample(i.RENDERBUFFER,Fe,He,E.width,E.height):W(E)?a.renderbufferStorageMultisampleEXT(i.RENDERBUFFER,Fe,He,E.width,E.height):i.renderbufferStorage(i.RENDERBUFFER,He,E.width,E.height)}}i.bindRenderbuffer(i.RENDERBUFFER,null)}function Ae(P,E){if(E&&E.isWebGLCubeRenderTarget)throw new Error("Depth Texture with cube render targets is not supported");if(t.bindFramebuffer(i.FRAMEBUFFER,P),!(E.depthTexture&&E.depthTexture.isDepthTexture))throw new Error("renderTarget.depthTexture must be an instance of THREE.DepthTexture");let J=n.get(E.depthTexture);J.__renderTarget=E,(!J.__webglTexture||E.depthTexture.image.width!==E.width||E.depthTexture.image.height!==E.height)&&(E.depthTexture.image.width=E.width,E.depthTexture.image.height=E.height,E.depthTexture.needsUpdate=!0),L(E.depthTexture,0);let ne=J.__webglTexture,te=ce(E);if(E.depthTexture.format===Xr)W(E)?a.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,i.DEPTH_ATTACHMENT,i.TEXTURE_2D,ne,0,te):i.framebufferTexture2D(i.FRAMEBUFFER,i.DEPTH_ATTACHMENT,i.TEXTURE_2D,ne,0);else if(E.depthTexture.format===oo)W(E)?a.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,i.DEPTH_STENCIL_ATTACHMENT,i.TEXTURE_2D,ne,0,te):i.framebufferTexture2D(i.FRAMEBUFFER,i.DEPTH_STENCIL_ATTACHMENT,i.TEXTURE_2D,ne,0);else throw new Error("Unknown depthTexture format")}function Ve(P){let E=n.get(P),G=P.isWebGLCubeRenderTarget===!0;if(E.__boundDepthTexture!==P.depthTexture){let J=P.depthTexture;if(E.__depthDisposeCallback&&E.__depthDisposeCallback(),J){let ne=()=>{delete E.__boundDepthTexture,delete E.__depthDisposeCallback,J.removeEventListener("dispose",ne)};J.addEventListener("dispose",ne),E.__depthDisposeCallback=ne}E.__boundDepthTexture=J}if(P.depthTexture&&!E.__autoAllocateDepthBuffer){if(G)throw new Error("target.depthTexture not supported in Cube render targets");let J=P.texture.mipmaps;J&&J.length>0?Ae(E.__webglFramebuffer[0],P):Ae(E.__webglFramebuffer,P)}else if(G){E.__webglDepthbuffer=[];for(let J=0;J<6;J++)if(t.bindFramebuffer(i.FRAMEBUFFER,E.__webglFramebuffer[J]),E.__webglDepthbuffer[J]===void 0)E.__webglDepthbuffer[J]=i.createRenderbuffer(),z(E.__webglDepthbuffer[J],P,!1);else{let ne=P.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,te=E.__webglDepthbuffer[J];i.bindRenderbuffer(i.RENDERBUFFER,te),i.framebufferRenderbuffer(i.FRAMEBUFFER,ne,i.RENDERBUFFER,te)}}else{let J=P.texture.mipmaps;if(J&&J.length>0?t.bindFramebuffer(i.FRAMEBUFFER,E.__webglFramebuffer[0]):t.bindFramebuffer(i.FRAMEBUFFER,E.__webglFramebuffer),E.__webglDepthbuffer===void 0)E.__webglDepthbuffer=i.createRenderbuffer(),z(E.__webglDepthbuffer,P,!1);else{let ne=P.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,te=E.__webglDepthbuffer;i.bindRenderbuffer(i.RENDERBUFFER,te),i.framebufferRenderbuffer(i.FRAMEBUFFER,ne,i.RENDERBUFFER,te)}}t.bindFramebuffer(i.FRAMEBUFFER,null)}function vt(P,E,G){let J=n.get(P);E!==void 0&&se(J.__webglFramebuffer,P,P.texture,i.COLOR_ATTACHMENT0,i.TEXTURE_2D,0),G!==void 0&&Ve(P)}function B(P){let E=P.texture,G=n.get(P),J=n.get(E);P.addEventListener("dispose",A);let ne=P.textures,te=P.isWebGLCubeRenderTarget===!0,ke=ne.length>1;if(ke||(J.__webglTexture===void 0&&(J.__webglTexture=i.createTexture()),J.__version=E.version,o.memory.textures++),te){G.__webglFramebuffer=[];for(let Te=0;Te<6;Te++)if(E.mipmaps&&E.mipmaps.length>0){G.__webglFramebuffer[Te]=[];for(let He=0;He<E.mipmaps.length;He++)G.__webglFramebuffer[Te][He]=i.createFramebuffer()}else G.__webglFramebuffer[Te]=i.createFramebuffer()}else{if(E.mipmaps&&E.mipmaps.length>0){G.__webglFramebuffer=[];for(let Te=0;Te<E.mipmaps.length;Te++)G.__webglFramebuffer[Te]=i.createFramebuffer()}else G.__webglFramebuffer=i.createFramebuffer();if(ke)for(let Te=0,He=ne.length;Te<He;Te++){let Fe=n.get(ne[Te]);Fe.__webglTexture===void 0&&(Fe.__webglTexture=i.createTexture(),o.memory.textures++)}if(P.samples>0&&W(P)===!1){G.__webglMultisampledFramebuffer=i.createFramebuffer(),G.__webglColorRenderbuffer=[],t.bindFramebuffer(i.FRAMEBUFFER,G.__webglMultisampledFramebuffer);for(let Te=0;Te<ne.length;Te++){let He=ne[Te];G.__webglColorRenderbuffer[Te]=i.createRenderbuffer(),i.bindRenderbuffer(i.RENDERBUFFER,G.__webglColorRenderbuffer[Te]);let Fe=r.convert(He.format,He.colorSpace),ge=r.convert(He.type),Ge=M(He.internalFormat,Fe,ge,He.colorSpace,P.isXRRenderTarget===!0),Xe=ce(P);i.renderbufferStorageMultisample(i.RENDERBUFFER,Xe,Ge,P.width,P.height),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+Te,i.RENDERBUFFER,G.__webglColorRenderbuffer[Te])}i.bindRenderbuffer(i.RENDERBUFFER,null),P.depthBuffer&&(G.__webglDepthRenderbuffer=i.createRenderbuffer(),z(G.__webglDepthRenderbuffer,P,!0)),t.bindFramebuffer(i.FRAMEBUFFER,null)}}if(te){t.bindTexture(i.TEXTURE_CUBE_MAP,J.__webglTexture),Me(i.TEXTURE_CUBE_MAP,E);for(let Te=0;Te<6;Te++)if(E.mipmaps&&E.mipmaps.length>0)for(let He=0;He<E.mipmaps.length;He++)se(G.__webglFramebuffer[Te][He],P,E,i.COLOR_ATTACHMENT0,i.TEXTURE_CUBE_MAP_POSITIVE_X+Te,He);else se(G.__webglFramebuffer[Te],P,E,i.COLOR_ATTACHMENT0,i.TEXTURE_CUBE_MAP_POSITIVE_X+Te,0);p(E)&&m(i.TEXTURE_CUBE_MAP),t.unbindTexture()}else if(ke){for(let Te=0,He=ne.length;Te<He;Te++){let Fe=ne[Te],ge=n.get(Fe),Ge=i.TEXTURE_2D;(P.isWebGL3DRenderTarget||P.isWebGLArrayRenderTarget)&&(Ge=P.isWebGL3DRenderTarget?i.TEXTURE_3D:i.TEXTURE_2D_ARRAY),t.bindTexture(Ge,ge.__webglTexture),Me(Ge,Fe),se(G.__webglFramebuffer,P,Fe,i.COLOR_ATTACHMENT0+Te,Ge,0),p(Fe)&&m(Ge)}t.unbindTexture()}else{let Te=i.TEXTURE_2D;if((P.isWebGL3DRenderTarget||P.isWebGLArrayRenderTarget)&&(Te=P.isWebGL3DRenderTarget?i.TEXTURE_3D:i.TEXTURE_2D_ARRAY),t.bindTexture(Te,J.__webglTexture),Me(Te,E),E.mipmaps&&E.mipmaps.length>0)for(let He=0;He<E.mipmaps.length;He++)se(G.__webglFramebuffer[He],P,E,i.COLOR_ATTACHMENT0,Te,He);else se(G.__webglFramebuffer,P,E,i.COLOR_ATTACHMENT0,Te,0);p(E)&&m(Te),t.unbindTexture()}P.depthBuffer&&Ve(P)}function $(P){let E=P.textures;for(let G=0,J=E.length;G<J;G++){let ne=E[G];if(p(ne)){let te=T(P),ke=n.get(ne).__webglTexture;t.bindTexture(te,ke),m(te),t.unbindTexture()}}}let ee=[],pe=[];function ie(P){if(P.samples>0){if(W(P)===!1){let E=P.textures,G=P.width,J=P.height,ne=i.COLOR_BUFFER_BIT,te=P.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,ke=n.get(P),Te=E.length>1;if(Te)for(let Fe=0;Fe<E.length;Fe++)t.bindFramebuffer(i.FRAMEBUFFER,ke.__webglMultisampledFramebuffer),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+Fe,i.RENDERBUFFER,null),t.bindFramebuffer(i.FRAMEBUFFER,ke.__webglFramebuffer),i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0+Fe,i.TEXTURE_2D,null,0);t.bindFramebuffer(i.READ_FRAMEBUFFER,ke.__webglMultisampledFramebuffer);let He=P.texture.mipmaps;He&&He.length>0?t.bindFramebuffer(i.DRAW_FRAMEBUFFER,ke.__webglFramebuffer[0]):t.bindFramebuffer(i.DRAW_FRAMEBUFFER,ke.__webglFramebuffer);for(let Fe=0;Fe<E.length;Fe++){if(P.resolveDepthBuffer&&(P.depthBuffer&&(ne|=i.DEPTH_BUFFER_BIT),P.stencilBuffer&&P.resolveStencilBuffer&&(ne|=i.STENCIL_BUFFER_BIT)),Te){i.framebufferRenderbuffer(i.READ_FRAMEBUFFER,i.COLOR_ATTACHMENT0,i.RENDERBUFFER,ke.__webglColorRenderbuffer[Fe]);let ge=n.get(E[Fe]).__webglTexture;i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0,i.TEXTURE_2D,ge,0)}i.blitFramebuffer(0,0,G,J,0,0,G,J,ne,i.NEAREST),l===!0&&(ee.length=0,pe.length=0,ee.push(i.COLOR_ATTACHMENT0+Fe),P.depthBuffer&&P.resolveDepthBuffer===!1&&(ee.push(te),pe.push(te),i.invalidateFramebuffer(i.DRAW_FRAMEBUFFER,pe)),i.invalidateFramebuffer(i.READ_FRAMEBUFFER,ee))}if(t.bindFramebuffer(i.READ_FRAMEBUFFER,null),t.bindFramebuffer(i.DRAW_FRAMEBUFFER,null),Te)for(let Fe=0;Fe<E.length;Fe++){t.bindFramebuffer(i.FRAMEBUFFER,ke.__webglMultisampledFramebuffer),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+Fe,i.RENDERBUFFER,ke.__webglColorRenderbuffer[Fe]);let ge=n.get(E[Fe]).__webglTexture;t.bindFramebuffer(i.FRAMEBUFFER,ke.__webglFramebuffer),i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0+Fe,i.TEXTURE_2D,ge,0)}t.bindFramebuffer(i.DRAW_FRAMEBUFFER,ke.__webglMultisampledFramebuffer)}else if(P.depthBuffer&&P.resolveDepthBuffer===!1&&l){let E=P.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT;i.invalidateFramebuffer(i.DRAW_FRAMEBUFFER,[E])}}}function ce(P){return Math.min(s.maxSamples,P.samples)}function W(P){let E=n.get(P);return P.samples>0&&e.has("WEBGL_multisampled_render_to_texture")===!0&&E.__useRenderToTexture!==!1}function Q(P){let E=o.render.frame;h.get(P)!==E&&(h.set(P,E),P.update())}function fe(P,E){let G=P.colorSpace,J=P.format,ne=P.type;return P.isCompressedTexture===!0||P.isVideoTexture===!0||G!==ir&&G!==Ri&&(It.getTransfer(G)===kt?(J!==mi||ne!==Ai)&&console.warn("THREE.WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType."):console.error("THREE.WebGLTextures: Unsupported texture color space:",G)),E}function he(P){return typeof HTMLImageElement<"u"&&P instanceof HTMLImageElement?(c.width=P.naturalWidth||P.width,c.height=P.naturalHeight||P.height):typeof VideoFrame<"u"&&P instanceof VideoFrame?(c.width=P.displayWidth,c.height=P.displayHeight):(c.width=P.width,c.height=P.height),c}this.allocateTextureUnit=O,this.resetTextureUnits=N,this.setTexture2D=L,this.setTexture2DArray=V,this.setTexture3D=le,this.setTextureCube=Z,this.rebindTextures=vt,this.setupRenderTarget=B,this.updateRenderTargetMipmap=$,this.updateMultisampleRenderTarget=ie,this.setupDepthRenderbuffer=Ve,this.setupFrameBufferTexture=se,this.useMultisampledRTT=W}function Xv(i,e){function t(n,s=Ri){let r,o=It.getTransfer(s);if(n===Ai)return i.UNSIGNED_BYTE;if(n===ic)return i.UNSIGNED_SHORT_4_4_4_4;if(n===sc)return i.UNSIGNED_SHORT_5_5_5_1;if(n===bu)return i.UNSIGNED_INT_5_9_9_9_REV;if(n===Su)return i.UNSIGNED_INT_10F_11F_11F_REV;if(n===_u)return i.BYTE;if(n===Mu)return i.SHORT;if(n===so)return i.UNSIGNED_SHORT;if(n===nc)return i.INT;if(n===zs)return i.UNSIGNED_INT;if(n===Ci)return i.FLOAT;if(n===wn)return i.HALF_FLOAT;if(n===wu)return i.ALPHA;if(n===Eu)return i.RGB;if(n===mi)return i.RGBA;if(n===Xr)return i.DEPTH_COMPONENT;if(n===oo)return i.DEPTH_STENCIL;if(n===rc)return i.RED;if(n===oc)return i.RED_INTEGER;if(n===Tu)return i.RG;if(n===ac)return i.RG_INTEGER;if(n===lc)return i.RGBA_INTEGER;if(n===ua||n===fa||n===da||n===pa)if(o===kt)if(r=e.get("WEBGL_compressed_texture_s3tc_srgb"),r!==null){if(n===ua)return r.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(n===fa)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(n===da)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(n===pa)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null;else if(r=e.get("WEBGL_compressed_texture_s3tc"),r!==null){if(n===ua)return r.COMPRESSED_RGB_S3TC_DXT1_EXT;if(n===fa)return r.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(n===da)return r.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(n===pa)return r.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null;if(n===cc||n===hc||n===uc||n===fc)if(r=e.get("WEBGL_compressed_texture_pvrtc"),r!==null){if(n===cc)return r.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(n===hc)return r.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(n===uc)return r.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(n===fc)return r.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null;if(n===dc||n===pc||n===mc)if(r=e.get("WEBGL_compressed_texture_etc"),r!==null){if(n===dc||n===pc)return o===kt?r.COMPRESSED_SRGB8_ETC2:r.COMPRESSED_RGB8_ETC2;if(n===mc)return o===kt?r.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:r.COMPRESSED_RGBA8_ETC2_EAC}else return null;if(n===gc||n===xc||n===yc||n===vc||n===_c||n===Mc||n===bc||n===Sc||n===wc||n===Ec||n===Tc||n===Ac||n===Cc||n===Rc)if(r=e.get("WEBGL_compressed_texture_astc"),r!==null){if(n===gc)return o===kt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:r.COMPRESSED_RGBA_ASTC_4x4_KHR;if(n===xc)return o===kt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:r.COMPRESSED_RGBA_ASTC_5x4_KHR;if(n===yc)return o===kt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:r.COMPRESSED_RGBA_ASTC_5x5_KHR;if(n===vc)return o===kt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:r.COMPRESSED_RGBA_ASTC_6x5_KHR;if(n===_c)return o===kt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:r.COMPRESSED_RGBA_ASTC_6x6_KHR;if(n===Mc)return o===kt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:r.COMPRESSED_RGBA_ASTC_8x5_KHR;if(n===bc)return o===kt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:r.COMPRESSED_RGBA_ASTC_8x6_KHR;if(n===Sc)return o===kt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:r.COMPRESSED_RGBA_ASTC_8x8_KHR;if(n===wc)return o===kt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:r.COMPRESSED_RGBA_ASTC_10x5_KHR;if(n===Ec)return o===kt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:r.COMPRESSED_RGBA_ASTC_10x6_KHR;if(n===Tc)return o===kt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:r.COMPRESSED_RGBA_ASTC_10x8_KHR;if(n===Ac)return o===kt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:r.COMPRESSED_RGBA_ASTC_10x10_KHR;if(n===Cc)return o===kt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:r.COMPRESSED_RGBA_ASTC_12x10_KHR;if(n===Rc)return o===kt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:r.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null;if(n===Pc||n===Ic||n===Lc)if(r=e.get("EXT_texture_compression_bptc"),r!==null){if(n===Pc)return o===kt?r.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:r.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(n===Ic)return r.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(n===Lc)return r.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null;if(n===Dc||n===Nc||n===Uc||n===Fc)if(r=e.get("EXT_texture_compression_rgtc"),r!==null){if(n===Dc)return r.COMPRESSED_RED_RGTC1_EXT;if(n===Nc)return r.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(n===Uc)return r.COMPRESSED_RED_GREEN_RGTC2_EXT;if(n===Fc)return r.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null;return n===ro?i.UNSIGNED_INT_24_8:i[n]!==void 0?i[n]:null}return{convert:t}}var Yv=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,qv=`
uniform sampler2DArray depthColor;
uniform float depthWidth;
uniform float depthHeight;

void main() {

	vec2 coord = vec2( gl_FragCoord.x / depthWidth, gl_FragCoord.y / depthHeight );

	if ( coord.x >= 1.0 ) {

		gl_FragDepth = texture( depthColor, vec3( coord.x - 1.0, coord.y, 1 ) ).r;

	} else {

		gl_FragDepth = texture( depthColor, vec3( coord.x, coord.y, 0 ) ).r;

	}

}`,Zu=class{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(e,t){if(this.texture===null){let n=new Qo(e.texture);(e.depthNear!==t.depthNear||e.depthFar!==t.depthFar)&&(this.depthNear=e.depthNear,this.depthFar=e.depthFar),this.texture=n}}getMesh(e){if(this.texture!==null&&this.mesh===null){let t=e.cameras[0].viewport,n=new Bt({vertexShader:Yv,fragmentShader:qv,uniforms:{depthColor:{value:this.texture},depthWidth:{value:t.z},depthHeight:{value:t.w}}});this.mesh=new ut(new fn(20,20),n)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}},Ku=class extends Oi{constructor(e,t){super();let n=this,s=null,r=1,o=null,a="local-floor",l=1,c=null,h=null,u=null,f=null,d=null,x=null,g=typeof XRWebGLBinding<"u",p=new Zu,m={},T=t.getContextAttributes(),M=null,y=null,_=[],b=[],A=new qe,I=null,S=new Mn;S.viewport=new Wt;let w=new Mn;w.viewport=new Wt;let R=[S,w],N=new Ol,O=null,H=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(U){let X=_[U];return X===void 0&&(X=new Kr,_[U]=X),X.getTargetRaySpace()},this.getControllerGrip=function(U){let X=_[U];return X===void 0&&(X=new Kr,_[U]=X),X.getGripSpace()},this.getHand=function(U){let X=_[U];return X===void 0&&(X=new Kr,_[U]=X),X.getHandSpace()};function L(U){let X=b.indexOf(U.inputSource);if(X===-1)return;let se=_[X];se!==void 0&&(se.update(U.inputSource,U.frame,c||o),se.dispatchEvent({type:U.type,data:U.inputSource}))}function V(){s.removeEventListener("select",L),s.removeEventListener("selectstart",L),s.removeEventListener("selectend",L),s.removeEventListener("squeeze",L),s.removeEventListener("squeezestart",L),s.removeEventListener("squeezeend",L),s.removeEventListener("end",V),s.removeEventListener("inputsourceschange",le);for(let U=0;U<_.length;U++){let X=b[U];X!==null&&(b[U]=null,_[U].disconnect(X))}O=null,H=null,p.reset();for(let U in m)delete m[U];e.setRenderTarget(M),d=null,f=null,u=null,s=null,y=null,ve.stop(),n.isPresenting=!1,e.setPixelRatio(I),e.setSize(A.width,A.height,!1),n.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function(U){r=U,n.isPresenting===!0&&console.warn("THREE.WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function(U){a=U,n.isPresenting===!0&&console.warn("THREE.WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return c||o},this.setReferenceSpace=function(U){c=U},this.getBaseLayer=function(){return f!==null?f:d},this.getBinding=function(){return u===null&&g&&(u=new XRWebGLBinding(s,t)),u},this.getFrame=function(){return x},this.getSession=function(){return s},this.setSession=async function(U){if(s=U,s!==null){if(M=e.getRenderTarget(),s.addEventListener("select",L),s.addEventListener("selectstart",L),s.addEventListener("selectend",L),s.addEventListener("squeeze",L),s.addEventListener("squeezestart",L),s.addEventListener("squeezeend",L),s.addEventListener("end",V),s.addEventListener("inputsourceschange",le),T.xrCompatible!==!0&&await t.makeXRCompatible(),I=e.getPixelRatio(),e.getSize(A),g&&"createProjectionLayer"in XRWebGLBinding.prototype){let se=null,z=null,Ae=null;T.depth&&(Ae=T.stencil?t.DEPTH24_STENCIL8:t.DEPTH_COMPONENT24,se=T.stencil?oo:Xr,z=T.stencil?ro:zs);let Ve={colorFormat:t.RGBA8,depthFormat:Ae,scaleFactor:r};u=this.getBinding(),f=u.createProjectionLayer(Ve),s.updateRenderState({layers:[f]}),e.setPixelRatio(1),e.setSize(f.textureWidth,f.textureHeight,!1),y=new tn(f.textureWidth,f.textureHeight,{format:mi,type:Ai,depthTexture:new jo(f.textureWidth,f.textureHeight,z,void 0,void 0,void 0,void 0,void 0,void 0,se),stencilBuffer:T.stencil,colorSpace:e.outputColorSpace,samples:T.antialias?4:0,resolveDepthBuffer:f.ignoreDepthValues===!1,resolveStencilBuffer:f.ignoreDepthValues===!1})}else{let se={antialias:T.antialias,alpha:!0,depth:T.depth,stencil:T.stencil,framebufferScaleFactor:r};d=new XRWebGLLayer(s,t,se),s.updateRenderState({baseLayer:d}),e.setPixelRatio(1),e.setSize(d.framebufferWidth,d.framebufferHeight,!1),y=new tn(d.framebufferWidth,d.framebufferHeight,{format:mi,type:Ai,colorSpace:e.outputColorSpace,stencilBuffer:T.stencil,resolveDepthBuffer:d.ignoreDepthValues===!1,resolveStencilBuffer:d.ignoreDepthValues===!1})}y.isXRRenderTarget=!0,this.setFoveation(l),c=null,o=await s.requestReferenceSpace(a),ve.setContext(s),ve.start(),n.isPresenting=!0,n.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(s!==null)return s.environmentBlendMode},this.getDepthTexture=function(){return p.getDepthTexture()};function le(U){for(let X=0;X<U.removed.length;X++){let se=U.removed[X],z=b.indexOf(se);z>=0&&(b[z]=null,_[z].disconnect(se))}for(let X=0;X<U.added.length;X++){let se=U.added[X],z=b.indexOf(se);if(z===-1){for(let Ve=0;Ve<_.length;Ve++)if(Ve>=b.length){b.push(se),z=Ve;break}else if(b[Ve]===null){b[Ve]=se,z=Ve;break}if(z===-1)break}let Ae=_[z];Ae&&Ae.connect(se)}}let Z=new D,Ee=new D;function Ce(U,X,se){Z.setFromMatrixPosition(X.matrixWorld),Ee.setFromMatrixPosition(se.matrixWorld);let z=Z.distanceTo(Ee),Ae=X.projectionMatrix.elements,Ve=se.projectionMatrix.elements,vt=Ae[14]/(Ae[10]-1),B=Ae[14]/(Ae[10]+1),$=(Ae[9]+1)/Ae[5],ee=(Ae[9]-1)/Ae[5],pe=(Ae[8]-1)/Ae[0],ie=(Ve[8]+1)/Ve[0],ce=vt*pe,W=vt*ie,Q=z/(-pe+ie),fe=Q*-pe;if(X.matrixWorld.decompose(U.position,U.quaternion,U.scale),U.translateX(fe),U.translateZ(Q),U.matrixWorld.compose(U.position,U.quaternion,U.scale),U.matrixWorldInverse.copy(U.matrixWorld).invert(),Ae[10]===-1)U.projectionMatrix.copy(X.projectionMatrix),U.projectionMatrixInverse.copy(X.projectionMatrixInverse);else{let he=vt+Q,P=B+Q,E=ce-fe,G=W+(z-fe),J=$*B/P*he,ne=ee*B/P*he;U.projectionMatrix.makePerspective(E,G,J,ne,he,P),U.projectionMatrixInverse.copy(U.projectionMatrix).invert()}}function ze(U,X){X===null?U.matrixWorld.copy(U.matrix):U.matrixWorld.multiplyMatrices(X.matrixWorld,U.matrix),U.matrixWorldInverse.copy(U.matrixWorld).invert()}this.updateCamera=function(U){if(s===null)return;let X=U.near,se=U.far;p.texture!==null&&(p.depthNear>0&&(X=p.depthNear),p.depthFar>0&&(se=p.depthFar)),N.near=w.near=S.near=X,N.far=w.far=S.far=se,(O!==N.near||H!==N.far)&&(s.updateRenderState({depthNear:N.near,depthFar:N.far}),O=N.near,H=N.far),N.layers.mask=U.layers.mask|6,S.layers.mask=N.layers.mask&3,w.layers.mask=N.layers.mask&5;let z=U.parent,Ae=N.cameras;ze(N,z);for(let Ve=0;Ve<Ae.length;Ve++)ze(Ae[Ve],z);Ae.length===2?Ce(N,S,w):N.projectionMatrix.copy(S.projectionMatrix),Me(U,N,z)};function Me(U,X,se){se===null?U.matrix.copy(X.matrixWorld):(U.matrix.copy(se.matrixWorld),U.matrix.invert(),U.matrix.multiply(X.matrixWorld)),U.matrix.decompose(U.position,U.quaternion,U.scale),U.updateMatrixWorld(!0),U.projectionMatrix.copy(X.projectionMatrix),U.projectionMatrixInverse.copy(X.projectionMatrixInverse),U.isPerspectiveCamera&&(U.fov=Yr*2*Math.atan(1/U.projectionMatrix.elements[5]),U.zoom=1)}this.getCamera=function(){return N},this.getFoveation=function(){if(!(f===null&&d===null))return l},this.setFoveation=function(U){l=U,f!==null&&(f.fixedFoveation=U),d!==null&&d.fixedFoveation!==void 0&&(d.fixedFoveation=U)},this.hasDepthSensing=function(){return p.texture!==null},this.getDepthSensingMesh=function(){return p.getMesh(N)},this.getCameraTexture=function(U){return m[U]};let ye=null;function de(U,X){if(h=X.getViewerPose(c||o),x=X,h!==null){let se=h.views;d!==null&&(e.setRenderTargetFramebuffer(y,d.framebuffer),e.setRenderTarget(y));let z=!1;se.length!==N.cameras.length&&(N.cameras.length=0,z=!0);for(let B=0;B<se.length;B++){let $=se[B],ee=null;if(d!==null)ee=d.getViewport($);else{let ie=u.getViewSubImage(f,$);ee=ie.viewport,B===0&&(e.setRenderTargetTextures(y,ie.colorTexture,ie.depthStencilTexture),e.setRenderTarget(y))}let pe=R[B];pe===void 0&&(pe=new Mn,pe.layers.enable(B),pe.viewport=new Wt,R[B]=pe),pe.matrix.fromArray($.transform.matrix),pe.matrix.decompose(pe.position,pe.quaternion,pe.scale),pe.projectionMatrix.fromArray($.projectionMatrix),pe.projectionMatrixInverse.copy(pe.projectionMatrix).invert(),pe.viewport.set(ee.x,ee.y,ee.width,ee.height),B===0&&(N.matrix.copy(pe.matrix),N.matrix.decompose(N.position,N.quaternion,N.scale)),z===!0&&N.cameras.push(pe)}let Ae=s.enabledFeatures;if(Ae&&Ae.includes("depth-sensing")&&s.depthUsage=="gpu-optimized"&&g){u=n.getBinding();let B=u.getDepthInformation(se[0]);B&&B.isValid&&B.texture&&p.init(B,s.renderState)}if(Ae&&Ae.includes("camera-access")&&g){e.state.unbindTexture(),u=n.getBinding();for(let B=0;B<se.length;B++){let $=se[B].camera;if($){let ee=m[$];ee||(ee=new Qo,m[$]=ee);let pe=u.getCameraImage($);ee.sourceTexture=pe}}}}for(let se=0;se<_.length;se++){let z=b[se],Ae=_[se];z!==null&&Ae!==void 0&&Ae.update(z,X,c||o)}ye&&ye(U,X),X.detectedPlanes&&n.dispatchEvent({type:"planesdetected",data:X}),x=null}let ve=new Np;ve.setAnimationLoop(de),this.setAnimationLoop=function(U){ye=U},this.dispose=function(){}}},fr=new fi,Zv=new Et;function Kv(i,e){function t(p,m){p.matrixAutoUpdate===!0&&p.updateMatrix(),m.value.copy(p.matrix)}function n(p,m){m.color.getRGB(p.fogColor.value,Iu(i)),m.isFog?(p.fogNear.value=m.near,p.fogFar.value=m.far):m.isFogExp2&&(p.fogDensity.value=m.density)}function s(p,m,T,M,y){m.isMeshBasicMaterial||m.isMeshLambertMaterial?r(p,m):m.isMeshToonMaterial?(r(p,m),u(p,m)):m.isMeshPhongMaterial?(r(p,m),h(p,m)):m.isMeshStandardMaterial?(r(p,m),f(p,m),m.isMeshPhysicalMaterial&&d(p,m,y)):m.isMeshMatcapMaterial?(r(p,m),x(p,m)):m.isMeshDepthMaterial?r(p,m):m.isMeshDistanceMaterial?(r(p,m),g(p,m)):m.isMeshNormalMaterial?r(p,m):m.isLineBasicMaterial?(o(p,m),m.isLineDashedMaterial&&a(p,m)):m.isPointsMaterial?l(p,m,T,M):m.isSpriteMaterial?c(p,m):m.isShadowMaterial?(p.color.value.copy(m.color),p.opacity.value=m.opacity):m.isShaderMaterial&&(m.uniformsNeedUpdate=!1)}function r(p,m){p.opacity.value=m.opacity,m.color&&p.diffuse.value.copy(m.color),m.emissive&&p.emissive.value.copy(m.emissive).multiplyScalar(m.emissiveIntensity),m.map&&(p.map.value=m.map,t(m.map,p.mapTransform)),m.alphaMap&&(p.alphaMap.value=m.alphaMap,t(m.alphaMap,p.alphaMapTransform)),m.bumpMap&&(p.bumpMap.value=m.bumpMap,t(m.bumpMap,p.bumpMapTransform),p.bumpScale.value=m.bumpScale,m.side===Sn&&(p.bumpScale.value*=-1)),m.normalMap&&(p.normalMap.value=m.normalMap,t(m.normalMap,p.normalMapTransform),p.normalScale.value.copy(m.normalScale),m.side===Sn&&p.normalScale.value.negate()),m.displacementMap&&(p.displacementMap.value=m.displacementMap,t(m.displacementMap,p.displacementMapTransform),p.displacementScale.value=m.displacementScale,p.displacementBias.value=m.displacementBias),m.emissiveMap&&(p.emissiveMap.value=m.emissiveMap,t(m.emissiveMap,p.emissiveMapTransform)),m.specularMap&&(p.specularMap.value=m.specularMap,t(m.specularMap,p.specularMapTransform)),m.alphaTest>0&&(p.alphaTest.value=m.alphaTest);let T=e.get(m),M=T.envMap,y=T.envMapRotation;M&&(p.envMap.value=M,fr.copy(y),fr.x*=-1,fr.y*=-1,fr.z*=-1,M.isCubeTexture&&M.isRenderTargetTexture===!1&&(fr.y*=-1,fr.z*=-1),p.envMapRotation.value.setFromMatrix4(Zv.makeRotationFromEuler(fr)),p.flipEnvMap.value=M.isCubeTexture&&M.isRenderTargetTexture===!1?-1:1,p.reflectivity.value=m.reflectivity,p.ior.value=m.ior,p.refractionRatio.value=m.refractionRatio),m.lightMap&&(p.lightMap.value=m.lightMap,p.lightMapIntensity.value=m.lightMapIntensity,t(m.lightMap,p.lightMapTransform)),m.aoMap&&(p.aoMap.value=m.aoMap,p.aoMapIntensity.value=m.aoMapIntensity,t(m.aoMap,p.aoMapTransform))}function o(p,m){p.diffuse.value.copy(m.color),p.opacity.value=m.opacity,m.map&&(p.map.value=m.map,t(m.map,p.mapTransform))}function a(p,m){p.dashSize.value=m.dashSize,p.totalSize.value=m.dashSize+m.gapSize,p.scale.value=m.scale}function l(p,m,T,M){p.diffuse.value.copy(m.color),p.opacity.value=m.opacity,p.size.value=m.size*T,p.scale.value=M*.5,m.map&&(p.map.value=m.map,t(m.map,p.uvTransform)),m.alphaMap&&(p.alphaMap.value=m.alphaMap,t(m.alphaMap,p.alphaMapTransform)),m.alphaTest>0&&(p.alphaTest.value=m.alphaTest)}function c(p,m){p.diffuse.value.copy(m.color),p.opacity.value=m.opacity,p.rotation.value=m.rotation,m.map&&(p.map.value=m.map,t(m.map,p.mapTransform)),m.alphaMap&&(p.alphaMap.value=m.alphaMap,t(m.alphaMap,p.alphaMapTransform)),m.alphaTest>0&&(p.alphaTest.value=m.alphaTest)}function h(p,m){p.specular.value.copy(m.specular),p.shininess.value=Math.max(m.shininess,1e-4)}function u(p,m){m.gradientMap&&(p.gradientMap.value=m.gradientMap)}function f(p,m){p.metalness.value=m.metalness,m.metalnessMap&&(p.metalnessMap.value=m.metalnessMap,t(m.metalnessMap,p.metalnessMapTransform)),p.roughness.value=m.roughness,m.roughnessMap&&(p.roughnessMap.value=m.roughnessMap,t(m.roughnessMap,p.roughnessMapTransform)),m.envMap&&(p.envMapIntensity.value=m.envMapIntensity)}function d(p,m,T){p.ior.value=m.ior,m.sheen>0&&(p.sheenColor.value.copy(m.sheenColor).multiplyScalar(m.sheen),p.sheenRoughness.value=m.sheenRoughness,m.sheenColorMap&&(p.sheenColorMap.value=m.sheenColorMap,t(m.sheenColorMap,p.sheenColorMapTransform)),m.sheenRoughnessMap&&(p.sheenRoughnessMap.value=m.sheenRoughnessMap,t(m.sheenRoughnessMap,p.sheenRoughnessMapTransform))),m.clearcoat>0&&(p.clearcoat.value=m.clearcoat,p.clearcoatRoughness.value=m.clearcoatRoughness,m.clearcoatMap&&(p.clearcoatMap.value=m.clearcoatMap,t(m.clearcoatMap,p.clearcoatMapTransform)),m.clearcoatRoughnessMap&&(p.clearcoatRoughnessMap.value=m.clearcoatRoughnessMap,t(m.clearcoatRoughnessMap,p.clearcoatRoughnessMapTransform)),m.clearcoatNormalMap&&(p.clearcoatNormalMap.value=m.clearcoatNormalMap,t(m.clearcoatNormalMap,p.clearcoatNormalMapTransform),p.clearcoatNormalScale.value.copy(m.clearcoatNormalScale),m.side===Sn&&p.clearcoatNormalScale.value.negate())),m.dispersion>0&&(p.dispersion.value=m.dispersion),m.iridescence>0&&(p.iridescence.value=m.iridescence,p.iridescenceIOR.value=m.iridescenceIOR,p.iridescenceThicknessMinimum.value=m.iridescenceThicknessRange[0],p.iridescenceThicknessMaximum.value=m.iridescenceThicknessRange[1],m.iridescenceMap&&(p.iridescenceMap.value=m.iridescenceMap,t(m.iridescenceMap,p.iridescenceMapTransform)),m.iridescenceThicknessMap&&(p.iridescenceThicknessMap.value=m.iridescenceThicknessMap,t(m.iridescenceThicknessMap,p.iridescenceThicknessMapTransform))),m.transmission>0&&(p.transmission.value=m.transmission,p.transmissionSamplerMap.value=T.texture,p.transmissionSamplerSize.value.set(T.width,T.height),m.transmissionMap&&(p.transmissionMap.value=m.transmissionMap,t(m.transmissionMap,p.transmissionMapTransform)),p.thickness.value=m.thickness,m.thicknessMap&&(p.thicknessMap.value=m.thicknessMap,t(m.thicknessMap,p.thicknessMapTransform)),p.attenuationDistance.value=m.attenuationDistance,p.attenuationColor.value.copy(m.attenuationColor)),m.anisotropy>0&&(p.anisotropyVector.value.set(m.anisotropy*Math.cos(m.anisotropyRotation),m.anisotropy*Math.sin(m.anisotropyRotation)),m.anisotropyMap&&(p.anisotropyMap.value=m.anisotropyMap,t(m.anisotropyMap,p.anisotropyMapTransform))),p.specularIntensity.value=m.specularIntensity,p.specularColor.value.copy(m.specularColor),m.specularColorMap&&(p.specularColorMap.value=m.specularColorMap,t(m.specularColorMap,p.specularColorMapTransform)),m.specularIntensityMap&&(p.specularIntensityMap.value=m.specularIntensityMap,t(m.specularIntensityMap,p.specularIntensityMapTransform))}function x(p,m){m.matcap&&(p.matcap.value=m.matcap)}function g(p,m){let T=e.get(m).light;p.referencePosition.value.setFromMatrixPosition(T.matrixWorld),p.nearDistance.value=T.shadow.camera.near,p.farDistance.value=T.shadow.camera.far}return{refreshFogUniforms:n,refreshMaterialUniforms:s}}function Jv(i,e,t,n){let s={},r={},o=[],a=i.getParameter(i.MAX_UNIFORM_BUFFER_BINDINGS);function l(T,M){let y=M.program;n.uniformBlockBinding(T,y)}function c(T,M){let y=s[T.id];y===void 0&&(x(T),y=h(T),s[T.id]=y,T.addEventListener("dispose",p));let _=M.program;n.updateUBOMapping(T,_);let b=e.render.frame;r[T.id]!==b&&(f(T),r[T.id]=b)}function h(T){let M=u();T.__bindingPointIndex=M;let y=i.createBuffer(),_=T.__size,b=T.usage;return i.bindBuffer(i.UNIFORM_BUFFER,y),i.bufferData(i.UNIFORM_BUFFER,_,b),i.bindBuffer(i.UNIFORM_BUFFER,null),i.bindBufferBase(i.UNIFORM_BUFFER,M,y),y}function u(){for(let T=0;T<a;T++)if(o.indexOf(T)===-1)return o.push(T),T;return console.error("THREE.WebGLRenderer: Maximum number of simultaneously usable uniforms groups reached."),0}function f(T){let M=s[T.id],y=T.uniforms,_=T.__cache;i.bindBuffer(i.UNIFORM_BUFFER,M);for(let b=0,A=y.length;b<A;b++){let I=Array.isArray(y[b])?y[b]:[y[b]];for(let S=0,w=I.length;S<w;S++){let R=I[S];if(d(R,b,S,_)===!0){let N=R.__offset,O=Array.isArray(R.value)?R.value:[R.value],H=0;for(let L=0;L<O.length;L++){let V=O[L],le=g(V);typeof V=="number"||typeof V=="boolean"?(R.__data[0]=V,i.bufferSubData(i.UNIFORM_BUFFER,N+H,R.__data)):V.isMatrix3?(R.__data[0]=V.elements[0],R.__data[1]=V.elements[1],R.__data[2]=V.elements[2],R.__data[3]=0,R.__data[4]=V.elements[3],R.__data[5]=V.elements[4],R.__data[6]=V.elements[5],R.__data[7]=0,R.__data[8]=V.elements[6],R.__data[9]=V.elements[7],R.__data[10]=V.elements[8],R.__data[11]=0):(V.toArray(R.__data,H),H+=le.storage/Float32Array.BYTES_PER_ELEMENT)}i.bufferSubData(i.UNIFORM_BUFFER,N,R.__data)}}}i.bindBuffer(i.UNIFORM_BUFFER,null)}function d(T,M,y,_){let b=T.value,A=M+"_"+y;if(_[A]===void 0)return typeof b=="number"||typeof b=="boolean"?_[A]=b:_[A]=b.clone(),!0;{let I=_[A];if(typeof b=="number"||typeof b=="boolean"){if(I!==b)return _[A]=b,!0}else if(I.equals(b)===!1)return I.copy(b),!0}return!1}function x(T){let M=T.uniforms,y=0,_=16;for(let A=0,I=M.length;A<I;A++){let S=Array.isArray(M[A])?M[A]:[M[A]];for(let w=0,R=S.length;w<R;w++){let N=S[w],O=Array.isArray(N.value)?N.value:[N.value];for(let H=0,L=O.length;H<L;H++){let V=O[H],le=g(V),Z=y%_,Ee=Z%le.boundary,Ce=Z+Ee;y+=Ee,Ce!==0&&_-Ce<le.storage&&(y+=_-Ce),N.__data=new Float32Array(le.storage/Float32Array.BYTES_PER_ELEMENT),N.__offset=y,y+=le.storage}}}let b=y%_;return b>0&&(y+=_-b),T.__size=y,T.__cache={},this}function g(T){let M={boundary:0,storage:0};return typeof T=="number"||typeof T=="boolean"?(M.boundary=4,M.storage=4):T.isVector2?(M.boundary=8,M.storage=8):T.isVector3||T.isColor?(M.boundary=16,M.storage=12):T.isVector4?(M.boundary=16,M.storage=16):T.isMatrix3?(M.boundary=48,M.storage=48):T.isMatrix4?(M.boundary=64,M.storage=64):T.isTexture?console.warn("THREE.WebGLRenderer: Texture samplers can not be part of an uniforms group."):console.warn("THREE.WebGLRenderer: Unsupported uniform value type.",T),M}function p(T){let M=T.target;M.removeEventListener("dispose",p);let y=o.indexOf(M.__bindingPointIndex);o.splice(y,1),i.deleteBuffer(s[M.id]),delete s[M.id],delete r[M.id]}function m(){for(let T in s)i.deleteBuffer(s[T]);o=[],s={},r={}}return{bind:l,update:c,dispose:m}}var Vc=class{constructor(e={}){let{canvas:t=op(),context:n=null,depth:s=!0,stencil:r=!1,alpha:o=!1,antialias:a=!1,premultipliedAlpha:l=!0,preserveDrawingBuffer:c=!1,powerPreference:h="default",failIfMajorPerformanceCaveat:u=!1,reversedDepthBuffer:f=!1}=e;this.isWebGLRenderer=!0;let d;if(n!==null){if(typeof WebGLRenderingContext<"u"&&n instanceof WebGLRenderingContext)throw new Error("THREE.WebGLRenderer: WebGL 1 is not supported since r163.");d=n.getContextAttributes().alpha}else d=o;let x=new Uint32Array(4),g=new Int32Array(4),p=null,m=null,T=[],M=[];this.domElement=t,this.debug={checkShaderErrors:!0,onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this.toneMapping=ps,this.toneMappingExposure=1,this.transmissionResolutionScale=1;let y=this,_=!1;this._outputColorSpace=hn;let b=0,A=0,I=null,S=-1,w=null,R=new Wt,N=new Wt,O=null,H=new We(0),L=0,V=t.width,le=t.height,Z=1,Ee=null,Ce=null,ze=new Wt(0,0,V,le),Me=new Wt(0,0,V,le),ye=!1,de=new jr,ve=!1,U=!1,X=new Et,se=new D,z=new Wt,Ae={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0},Ve=!1;function vt(){return I===null?Z:1}let B=n;function $(C,q){return t.getContext(C,q)}try{let C={alpha:!0,depth:s,stencil:r,antialias:a,premultipliedAlpha:l,preserveDrawingBuffer:c,powerPreference:h,failIfMajorPerformanceCaveat:u};if("setAttribute"in t&&t.setAttribute("data-engine",`three.js r${"180"}`),t.addEventListener("webglcontextlost",be,!1),t.addEventListener("webglcontextrestored",Le,!1),t.addEventListener("webglcontextcreationerror",_e,!1),B===null){let q="webgl2";if(B=$(q,C),B===null)throw $(q)?new Error("Error creating WebGL context with your selected attributes."):new Error("Error creating WebGL context.")}}catch(C){throw console.error("THREE.WebGLRenderer: "+C.message),C}let ee,pe,ie,ce,W,Q,fe,he,P,E,G,J,ne,te,ke,Te,He,Fe,ge,Ge,Xe,Ye,me,xe;function F(){ee=new p1(B),ee.init(),Ye=new Xv(B,ee),pe=new a1(B,ee,e,Ye),ie=new Gv(B,ee),pe.reversedDepthBuffer&&f&&ie.buffers.depth.setReversed(!0),ce=new x1(B),W=new Pv,Q=new Wv(B,ee,ie,W,pe,Ye,ce),fe=new c1(y),he=new d1(y),P=new Sg(B),me=new r1(B,P),E=new m1(B,P,ce,me),G=new v1(B,E,P,ce),ge=new y1(B,pe,Q),Te=new l1(W),J=new Rv(y,fe,he,ee,pe,me,Te),ne=new Kv(y,W),te=new Lv,ke=new zv(ee),Fe=new s1(y,fe,he,ie,G,d,l),He=new Hv(y,G,pe),xe=new Jv(B,ce,pe,ie),Ge=new o1(B,ee,ce),Xe=new g1(B,ee,ce),ce.programs=J.programs,y.capabilities=pe,y.extensions=ee,y.properties=W,y.renderLists=te,y.shadowMap=He,y.state=ie,y.info=ce}F();let ue=new Ku(y,B);this.xr=ue,this.getContext=function(){return B},this.getContextAttributes=function(){return B.getContextAttributes()},this.forceContextLoss=function(){let C=ee.get("WEBGL_lose_context");C&&C.loseContext()},this.forceContextRestore=function(){let C=ee.get("WEBGL_lose_context");C&&C.restoreContext()},this.getPixelRatio=function(){return Z},this.setPixelRatio=function(C){C!==void 0&&(Z=C,this.setSize(V,le,!1))},this.getSize=function(C){return C.set(V,le)},this.setSize=function(C,q,ae=!0){if(ue.isPresenting){console.warn("THREE.WebGLRenderer: Can't change size while VR device is presenting.");return}V=C,le=q,t.width=Math.floor(C*Z),t.height=Math.floor(q*Z),ae===!0&&(t.style.width=C+"px",t.style.height=q+"px"),this.setViewport(0,0,C,q)},this.getDrawingBufferSize=function(C){return C.set(V*Z,le*Z).floor()},this.setDrawingBufferSize=function(C,q,ae){V=C,le=q,Z=ae,t.width=Math.floor(C*ae),t.height=Math.floor(q*ae),this.setViewport(0,0,C,q)},this.getCurrentViewport=function(C){return C.copy(R)},this.getViewport=function(C){return C.copy(ze)},this.setViewport=function(C,q,ae,oe){C.isVector4?ze.set(C.x,C.y,C.z,C.w):ze.set(C,q,ae,oe),ie.viewport(R.copy(ze).multiplyScalar(Z).round())},this.getScissor=function(C){return C.copy(Me)},this.setScissor=function(C,q,ae,oe){C.isVector4?Me.set(C.x,C.y,C.z,C.w):Me.set(C,q,ae,oe),ie.scissor(N.copy(Me).multiplyScalar(Z).round())},this.getScissorTest=function(){return ye},this.setScissorTest=function(C){ie.setScissorTest(ye=C)},this.setOpaqueSort=function(C){Ee=C},this.setTransparentSort=function(C){Ce=C},this.getClearColor=function(C){return C.copy(Fe.getClearColor())},this.setClearColor=function(){Fe.setClearColor(...arguments)},this.getClearAlpha=function(){return Fe.getClearAlpha()},this.setClearAlpha=function(){Fe.setClearAlpha(...arguments)},this.clear=function(C=!0,q=!0,ae=!0){let oe=0;if(C){let Y=!1;if(I!==null){let Ue=I.texture.format;Y=Ue===lc||Ue===ac||Ue===oc}if(Y){let Ue=I.texture.type,Ke=Ue===Ai||Ue===zs||Ue===so||Ue===ro||Ue===ic||Ue===sc,Qe=Fe.getClearColor(),De=Fe.getClearAlpha(),rt=Qe.r,ht=Qe.g,Se=Qe.b;Ke?(x[0]=rt,x[1]=ht,x[2]=Se,x[3]=De,B.clearBufferuiv(B.COLOR,0,x)):(g[0]=rt,g[1]=ht,g[2]=Se,g[3]=De,B.clearBufferiv(B.COLOR,0,g))}else oe|=B.COLOR_BUFFER_BIT}q&&(oe|=B.DEPTH_BUFFER_BIT),ae&&(oe|=B.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),B.clear(oe)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.dispose=function(){t.removeEventListener("webglcontextlost",be,!1),t.removeEventListener("webglcontextrestored",Le,!1),t.removeEventListener("webglcontextcreationerror",_e,!1),Fe.dispose(),te.dispose(),ke.dispose(),W.dispose(),fe.dispose(),he.dispose(),G.dispose(),me.dispose(),xe.dispose(),J.dispose(),ue.dispose(),ue.removeEventListener("sessionstart",Vt),ue.removeEventListener("sessionend",cn),St.stop()};function be(C){C.preventDefault(),console.log("THREE.WebGLRenderer: Context Lost."),_=!0}function Le(){console.log("THREE.WebGLRenderer: Context Restored."),_=!1;let C=ce.autoReset,q=He.enabled,ae=He.autoUpdate,oe=He.needsUpdate,Y=He.type;F(),ce.autoReset=C,He.enabled=q,He.autoUpdate=ae,He.needsUpdate=oe,He.type=Y}function _e(C){console.error("THREE.WebGLRenderer: A WebGL context could not be created. Reason: ",C.statusMessage)}function re(C){let q=C.target;q.removeEventListener("dispose",re),we(q)}function we(C){Ne(C),W.remove(C)}function Ne(C){let q=W.get(C).programs;q!==void 0&&(q.forEach(function(ae){J.releaseProgram(ae)}),C.isShaderMaterial&&J.releaseShaderCache(C))}this.renderBufferDirect=function(C,q,ae,oe,Y,Ue){q===null&&(q=Ae);let Ke=Y.isMesh&&Y.matrixWorld.determinant()<0,Qe=mt(C,q,ae,oe,Y);ie.setMaterial(oe,Ke);let De=ae.index,rt=1;if(oe.wireframe===!0){if(De=E.getWireframeAttribute(ae),De===void 0)return;rt=2}let ht=ae.drawRange,Se=ae.attributes.position,k=ht.start*rt,$e=(ht.start+ht.count)*rt;Ue!==null&&(k=Math.max(k,Ue.start*rt),$e=Math.min($e,(Ue.start+Ue.count)*rt)),De!==null?(k=Math.max(k,0),$e=Math.min($e,De.count)):Se!=null&&(k=Math.max(k,0),$e=Math.min($e,Se.count));let lt=$e-k;if(lt<0||lt===1/0)return;me.setup(Y,oe,Qe,ae,De);let it,ot=Ge;if(De!==null&&(it=P.get(De),ot=Xe,ot.setIndex(it)),Y.isMesh)oe.wireframe===!0?(ie.setLineWidth(oe.wireframeLinewidth*vt()),ot.setMode(B.LINES)):ot.setMode(B.TRIANGLES);else if(Y.isLine){let Be=oe.linewidth;Be===void 0&&(Be=1),ie.setLineWidth(Be*vt()),Y.isLineSegments?ot.setMode(B.LINES):Y.isLineLoop?ot.setMode(B.LINE_LOOP):ot.setMode(B.LINE_STRIP)}else Y.isPoints?ot.setMode(B.POINTS):Y.isSprite&&ot.setMode(B.TRIANGLES);if(Y.isBatchedMesh)if(Y._multiDrawInstances!==null)qr("THREE.WebGLRenderer: renderMultiDrawInstances has been deprecated and will be removed in r184. Append to renderMultiDraw arguments and use indirection."),ot.renderMultiDrawInstances(Y._multiDrawStarts,Y._multiDrawCounts,Y._multiDrawCount,Y._multiDrawInstances);else if(ee.get("WEBGL_multi_draw"))ot.renderMultiDraw(Y._multiDrawStarts,Y._multiDrawCounts,Y._multiDrawCount);else{let Be=Y._multiDrawStarts,ft=Y._multiDrawCounts,je=Y._multiDrawCount,Ct=De?P.get(De).bytesPerElement:1,At=W.get(oe).currentProgram.getUniforms();for(let Mt=0;Mt<je;Mt++)At.setValue(B,"_gl_DrawID",Mt),ot.render(Be[Mt]/Ct,ft[Mt])}else if(Y.isInstancedMesh)ot.renderInstances(k,lt,Y.count);else if(ae.isInstancedBufferGeometry){let Be=ae._maxInstanceCount!==void 0?ae._maxInstanceCount:1/0,ft=Math.min(ae.instanceCount,Be);ot.renderInstances(k,lt,ft)}else ot.render(k,lt)};function st(C,q,ae){C.transparent===!0&&C.side===_n&&C.forceSinglePass===!1?(C.side=Sn,C.needsUpdate=!0,Re(C,q,ae),C.side=us,C.needsUpdate=!0,Re(C,q,ae),C.side=_n):Re(C,q,ae)}this.compile=function(C,q,ae=null){ae===null&&(ae=C),m=ke.get(ae),m.init(q),M.push(m),ae.traverseVisible(function(Y){Y.isLight&&Y.layers.test(q.layers)&&(m.pushLight(Y),Y.castShadow&&m.pushShadow(Y))}),C!==ae&&C.traverseVisible(function(Y){Y.isLight&&Y.layers.test(q.layers)&&(m.pushLight(Y),Y.castShadow&&m.pushShadow(Y))}),m.setupLights();let oe=new Set;return C.traverse(function(Y){if(!(Y.isMesh||Y.isPoints||Y.isLine||Y.isSprite))return;let Ue=Y.material;if(Ue)if(Array.isArray(Ue))for(let Ke=0;Ke<Ue.length;Ke++){let Qe=Ue[Ke];st(Qe,ae,Y),oe.add(Qe)}else st(Ue,ae,Y),oe.add(Ue)}),m=M.pop(),oe},this.compileAsync=function(C,q,ae=null){let oe=this.compile(C,q,ae);return new Promise(Y=>{function Ue(){if(oe.forEach(function(Ke){W.get(Ke).currentProgram.isReady()&&oe.delete(Ke)}),oe.size===0){Y(C);return}setTimeout(Ue,10)}ee.get("KHR_parallel_shader_compile")!==null?Ue():setTimeout(Ue,10)})};let nt=null;function _t(C){nt&&nt(C)}function Vt(){St.stop()}function cn(){St.start()}let St=new Np;St.setAnimationLoop(_t),typeof self<"u"&&St.setContext(self),this.setAnimationLoop=function(C){nt=C,ue.setAnimationLoop(C),C===null?St.stop():St.start()},ue.addEventListener("sessionstart",Vt),ue.addEventListener("sessionend",cn),this.render=function(C,q){if(q!==void 0&&q.isCamera!==!0){console.error("THREE.WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(_===!0)return;if(C.matrixWorldAutoUpdate===!0&&C.updateMatrixWorld(),q.parent===null&&q.matrixWorldAutoUpdate===!0&&q.updateMatrixWorld(),ue.enabled===!0&&ue.isPresenting===!0&&(ue.cameraAutoUpdate===!0&&ue.updateCamera(q),q=ue.getCamera()),C.isScene===!0&&C.onBeforeRender(y,C,q,I),m=ke.get(C,M.length),m.init(q),M.push(m),X.multiplyMatrices(q.projectionMatrix,q.matrixWorldInverse),de.setFromProjectionMatrix(X,wi,q.reversedDepth),U=this.localClippingEnabled,ve=Te.init(this.clippingPlanes,U),p=te.get(C,T.length),p.init(),T.push(p),ue.enabled===!0&&ue.isPresenting===!0){let Ue=y.xr.getDepthSensingMesh();Ue!==null&&Dn(Ue,q,-1/0,y.sortObjects)}Dn(C,q,0,y.sortObjects),p.finish(),y.sortObjects===!0&&p.sort(Ee,Ce),Ve=ue.enabled===!1||ue.isPresenting===!1||ue.hasDepthSensing()===!1,Ve&&Fe.addToRenderList(p,C),this.info.render.frame++,ve===!0&&Te.beginShadows();let ae=m.state.shadowsArray;He.render(ae,C,q),ve===!0&&Te.endShadows(),this.info.autoReset===!0&&this.info.reset();let oe=p.opaque,Y=p.transmissive;if(m.setupLights(),q.isArrayCamera){let Ue=q.cameras;if(Y.length>0)for(let Ke=0,Qe=Ue.length;Ke<Qe;Ke++){let De=Ue[Ke];j(oe,Y,C,De)}Ve&&Fe.render(C);for(let Ke=0,Qe=Ue.length;Ke<Qe;Ke++){let De=Ue[Ke];vi(p,C,De,De.viewport)}}else Y.length>0&&j(oe,Y,C,q),Ve&&Fe.render(C),vi(p,C,q);I!==null&&A===0&&(Q.updateMultisampleRenderTarget(I),Q.updateRenderTargetMipmap(I)),C.isScene===!0&&C.onAfterRender(y,C,q),me.resetDefaultState(),S=-1,w=null,M.pop(),M.length>0?(m=M[M.length-1],ve===!0&&Te.setGlobalState(y.clippingPlanes,m.state.camera)):m=null,T.pop(),T.length>0?p=T[T.length-1]:p=null};function Dn(C,q,ae,oe){if(C.visible===!1)return;if(C.layers.test(q.layers)){if(C.isGroup)ae=C.renderOrder;else if(C.isLOD)C.autoUpdate===!0&&C.update(q);else if(C.isLight)m.pushLight(C),C.castShadow&&m.pushShadow(C);else if(C.isSprite){if(!C.frustumCulled||de.intersectsSprite(C)){oe&&z.setFromMatrixPosition(C.matrixWorld).applyMatrix4(X);let Ke=G.update(C),Qe=C.material;Qe.visible&&p.push(C,Ke,Qe,ae,z.z,null)}}else if((C.isMesh||C.isLine||C.isPoints)&&(!C.frustumCulled||de.intersectsObject(C))){let Ke=G.update(C),Qe=C.material;if(oe&&(C.boundingSphere!==void 0?(C.boundingSphere===null&&C.computeBoundingSphere(),z.copy(C.boundingSphere.center)):(Ke.boundingSphere===null&&Ke.computeBoundingSphere(),z.copy(Ke.boundingSphere.center)),z.applyMatrix4(C.matrixWorld).applyMatrix4(X)),Array.isArray(Qe)){let De=Ke.groups;for(let rt=0,ht=De.length;rt<ht;rt++){let Se=De[rt],k=Qe[Se.materialIndex];k&&k.visible&&p.push(C,Ke,k,ae,z.z,Se)}}else Qe.visible&&p.push(C,Ke,Qe,ae,z.z,null)}}let Ue=C.children;for(let Ke=0,Qe=Ue.length;Ke<Qe;Ke++)Dn(Ue[Ke],q,ae,oe)}function vi(C,q,ae,oe){let Y=C.opaque,Ue=C.transmissive,Ke=C.transparent;m.setupLightsView(ae),ve===!0&&Te.setGlobalState(y.clippingPlanes,ae),oe&&ie.viewport(R.copy(oe)),Y.length>0&&K(Y,q,ae),Ue.length>0&&K(Ue,q,ae),Ke.length>0&&K(Ke,q,ae),ie.buffers.depth.setTest(!0),ie.buffers.depth.setMask(!0),ie.buffers.color.setMask(!0),ie.setPolygonOffset(!1)}function j(C,q,ae,oe){if((ae.isScene===!0?ae.overrideMaterial:null)!==null)return;m.state.transmissionRenderTarget[oe.id]===void 0&&(m.state.transmissionRenderTarget[oe.id]=new tn(1,1,{generateMipmaps:!0,type:ee.has("EXT_color_buffer_half_float")||ee.has("EXT_color_buffer_float")?wn:Ai,minFilter:Hi,samples:4,stencilBuffer:r,resolveDepthBuffer:!1,resolveStencilBuffer:!1,colorSpace:It.workingColorSpace}));let Ue=m.state.transmissionRenderTarget[oe.id],Ke=oe.viewport||R;Ue.setSize(Ke.z*y.transmissionResolutionScale,Ke.w*y.transmissionResolutionScale);let Qe=y.getRenderTarget(),De=y.getActiveCubeFace(),rt=y.getActiveMipmapLevel();y.setRenderTarget(Ue),y.getClearColor(H),L=y.getClearAlpha(),L<1&&y.setClearColor(16777215,.5),y.clear(),Ve&&Fe.render(ae);let ht=y.toneMapping;y.toneMapping=ps;let Se=oe.viewport;if(oe.viewport!==void 0&&(oe.viewport=void 0),m.setupLightsView(oe),ve===!0&&Te.setGlobalState(y.clippingPlanes,oe),K(C,ae,oe),Q.updateMultisampleRenderTarget(Ue),Q.updateRenderTargetMipmap(Ue),ee.has("WEBGL_multisampled_render_to_texture")===!1){let k=!1;for(let $e=0,lt=q.length;$e<lt;$e++){let it=q[$e],ot=it.object,Be=it.geometry,ft=it.material,je=it.group;if(ft.side===_n&&ot.layers.test(oe.layers)){let Ct=ft.side;ft.side=Sn,ft.needsUpdate=!0,Ie(ot,ae,oe,Be,ft,je),ft.side=Ct,ft.needsUpdate=!0,k=!0}}k===!0&&(Q.updateMultisampleRenderTarget(Ue),Q.updateRenderTargetMipmap(Ue))}y.setRenderTarget(Qe,De,rt),y.setClearColor(H,L),Se!==void 0&&(oe.viewport=Se),y.toneMapping=ht}function K(C,q,ae){let oe=q.isScene===!0?q.overrideMaterial:null;for(let Y=0,Ue=C.length;Y<Ue;Y++){let Ke=C[Y],Qe=Ke.object,De=Ke.geometry,rt=Ke.group,ht=Ke.material;ht.allowOverride===!0&&oe!==null&&(ht=oe),Qe.layers.test(ae.layers)&&Ie(Qe,q,ae,De,ht,rt)}}function Ie(C,q,ae,oe,Y,Ue){C.onBeforeRender(y,q,ae,oe,Y,Ue),C.modelViewMatrix.multiplyMatrices(ae.matrixWorldInverse,C.matrixWorld),C.normalMatrix.getNormalMatrix(C.modelViewMatrix),Y.onBeforeRender(y,q,ae,oe,C,Ue),Y.transparent===!0&&Y.side===_n&&Y.forceSinglePass===!1?(Y.side=Sn,Y.needsUpdate=!0,y.renderBufferDirect(ae,q,oe,Y,C,Ue),Y.side=us,Y.needsUpdate=!0,y.renderBufferDirect(ae,q,oe,Y,C,Ue),Y.side=_n):y.renderBufferDirect(ae,q,oe,Y,C,Ue),C.onAfterRender(y,q,ae,oe,Y,Ue)}function Re(C,q,ae){q.isScene!==!0&&(q=Ae);let oe=W.get(C),Y=m.state.lights,Ue=m.state.shadowsArray,Ke=Y.state.version,Qe=J.getParameters(C,Y.state,Ue,q,ae),De=J.getProgramCacheKey(Qe),rt=oe.programs;oe.environment=C.isMeshStandardMaterial?q.environment:null,oe.fog=q.fog,oe.envMap=(C.isMeshStandardMaterial?he:fe).get(C.envMap||oe.environment),oe.envMapRotation=oe.environment!==null&&C.envMap===null?q.environmentRotation:C.envMapRotation,rt===void 0&&(C.addEventListener("dispose",re),rt=new Map,oe.programs=rt);let ht=rt.get(De);if(ht!==void 0){if(oe.currentProgram===ht&&oe.lightsStateVersion===Ke)return ct(C,Qe),ht}else Qe.uniforms=J.getUniforms(C),C.onBeforeCompile(Qe,y),ht=J.acquireProgram(Qe,De),rt.set(De,ht),oe.uniforms=Qe.uniforms;let Se=oe.uniforms;return(!C.isShaderMaterial&&!C.isRawShaderMaterial||C.clipping===!0)&&(Se.clippingPlanes=Te.uniform),ct(C,Qe),oe.needsLights=Qt(C),oe.lightsStateVersion=Ke,oe.needsLights&&(Se.ambientLightColor.value=Y.state.ambient,Se.lightProbe.value=Y.state.probe,Se.directionalLights.value=Y.state.directional,Se.directionalLightShadows.value=Y.state.directionalShadow,Se.spotLights.value=Y.state.spot,Se.spotLightShadows.value=Y.state.spotShadow,Se.rectAreaLights.value=Y.state.rectArea,Se.ltc_1.value=Y.state.rectAreaLTC1,Se.ltc_2.value=Y.state.rectAreaLTC2,Se.pointLights.value=Y.state.point,Se.pointLightShadows.value=Y.state.pointShadow,Se.hemisphereLights.value=Y.state.hemi,Se.directionalShadowMap.value=Y.state.directionalShadowMap,Se.directionalShadowMatrix.value=Y.state.directionalShadowMatrix,Se.spotShadowMap.value=Y.state.spotShadowMap,Se.spotLightMatrix.value=Y.state.spotLightMatrix,Se.spotLightMap.value=Y.state.spotLightMap,Se.pointShadowMap.value=Y.state.pointShadowMap,Se.pointShadowMatrix.value=Y.state.pointShadowMatrix),oe.currentProgram=ht,oe.uniformsList=null,ht}function et(C){if(C.uniformsList===null){let q=C.currentProgram.getUniforms();C.uniformsList=co.seqWithValue(q.seq,C.uniforms)}return C.uniformsList}function ct(C,q){let ae=W.get(C);ae.outputColorSpace=q.outputColorSpace,ae.batching=q.batching,ae.batchingColor=q.batchingColor,ae.instancing=q.instancing,ae.instancingColor=q.instancingColor,ae.instancingMorph=q.instancingMorph,ae.skinning=q.skinning,ae.morphTargets=q.morphTargets,ae.morphNormals=q.morphNormals,ae.morphColors=q.morphColors,ae.morphTargetsCount=q.morphTargetsCount,ae.numClippingPlanes=q.numClippingPlanes,ae.numIntersection=q.numClipIntersection,ae.vertexAlphas=q.vertexAlphas,ae.vertexTangents=q.vertexTangents,ae.toneMapping=q.toneMapping}function mt(C,q,ae,oe,Y){q.isScene!==!0&&(q=Ae),Q.resetTextureUnits();let Ue=q.fog,Ke=oe.isMeshStandardMaterial?q.environment:null,Qe=I===null?y.outputColorSpace:I.isXRRenderTarget===!0?I.texture.colorSpace:ir,De=(oe.isMeshStandardMaterial?he:fe).get(oe.envMap||Ke),rt=oe.vertexColors===!0&&!!ae.attributes.color&&ae.attributes.color.itemSize===4,ht=!!ae.attributes.tangent&&(!!oe.normalMap||oe.anisotropy>0),Se=!!ae.morphAttributes.position,k=!!ae.morphAttributes.normal,$e=!!ae.morphAttributes.color,lt=ps;oe.toneMapped&&(I===null||I.isXRRenderTarget===!0)&&(lt=y.toneMapping);let it=ae.morphAttributes.position||ae.morphAttributes.normal||ae.morphAttributes.color,ot=it!==void 0?it.length:0,Be=W.get(oe),ft=m.state.lights;if(ve===!0&&(U===!0||C!==w)){let wt=C===w&&oe.id===S;Te.setState(oe,C,wt)}let je=!1;oe.version===Be.__version?(Be.needsLights&&Be.lightsStateVersion!==ft.state.version||Be.outputColorSpace!==Qe||Y.isBatchedMesh&&Be.batching===!1||!Y.isBatchedMesh&&Be.batching===!0||Y.isBatchedMesh&&Be.batchingColor===!0&&Y.colorTexture===null||Y.isBatchedMesh&&Be.batchingColor===!1&&Y.colorTexture!==null||Y.isInstancedMesh&&Be.instancing===!1||!Y.isInstancedMesh&&Be.instancing===!0||Y.isSkinnedMesh&&Be.skinning===!1||!Y.isSkinnedMesh&&Be.skinning===!0||Y.isInstancedMesh&&Be.instancingColor===!0&&Y.instanceColor===null||Y.isInstancedMesh&&Be.instancingColor===!1&&Y.instanceColor!==null||Y.isInstancedMesh&&Be.instancingMorph===!0&&Y.morphTexture===null||Y.isInstancedMesh&&Be.instancingMorph===!1&&Y.morphTexture!==null||Be.envMap!==De||oe.fog===!0&&Be.fog!==Ue||Be.numClippingPlanes!==void 0&&(Be.numClippingPlanes!==Te.numPlanes||Be.numIntersection!==Te.numIntersection)||Be.vertexAlphas!==rt||Be.vertexTangents!==ht||Be.morphTargets!==Se||Be.morphNormals!==k||Be.morphColors!==$e||Be.toneMapping!==lt||Be.morphTargetsCount!==ot)&&(je=!0):(je=!0,Be.__version=oe.version);let Ct=Be.currentProgram;je===!0&&(Ct=Re(oe,q,Y));let At=!1,Mt=!1,$t=!1,Pt=Ct.getUniforms(),jt=Be.uniforms;if(ie.useProgram(Ct.program)&&(At=!0,Mt=!0,$t=!0),oe.id!==S&&(S=oe.id,Mt=!0),At||w!==C){ie.buffers.depth.getReversed()&&C.reversedDepth!==!0&&(C._reversedDepth=!0,C.updateProjectionMatrix()),Pt.setValue(B,"projectionMatrix",C.projectionMatrix),Pt.setValue(B,"viewMatrix",C.matrixWorldInverse);let Nn=Pt.map.cameraPosition;Nn!==void 0&&Nn.setValue(B,se.setFromMatrixPosition(C.matrixWorld)),pe.logarithmicDepthBuffer&&Pt.setValue(B,"logDepthBufFC",2/(Math.log(C.far+1)/Math.LN2)),(oe.isMeshPhongMaterial||oe.isMeshToonMaterial||oe.isMeshLambertMaterial||oe.isMeshBasicMaterial||oe.isMeshStandardMaterial||oe.isShaderMaterial)&&Pt.setValue(B,"isOrthographic",C.isOrthographicCamera===!0),w!==C&&(w=C,Mt=!0,$t=!0)}if(Y.isSkinnedMesh){Pt.setOptional(B,Y,"bindMatrix"),Pt.setOptional(B,Y,"bindMatrixInverse");let wt=Y.skeleton;wt&&(wt.boneTexture===null&&wt.computeBoneTexture(),Pt.setValue(B,"boneTexture",wt.boneTexture,Q))}Y.isBatchedMesh&&(Pt.setOptional(B,Y,"batchingTexture"),Pt.setValue(B,"batchingTexture",Y._matricesTexture,Q),Pt.setOptional(B,Y,"batchingIdTexture"),Pt.setValue(B,"batchingIdTexture",Y._indirectTexture,Q),Pt.setOptional(B,Y,"batchingColorTexture"),Y._colorsTexture!==null&&Pt.setValue(B,"batchingColorTexture",Y._colorsTexture,Q));let qt=ae.morphAttributes;if((qt.position!==void 0||qt.normal!==void 0||qt.color!==void 0)&&ge.update(Y,ae,Ct),(Mt||Be.receiveShadow!==Y.receiveShadow)&&(Be.receiveShadow=Y.receiveShadow,Pt.setValue(B,"receiveShadow",Y.receiveShadow)),oe.isMeshGouraudMaterial&&oe.envMap!==null&&(jt.envMap.value=De,jt.flipEnvMap.value=De.isCubeTexture&&De.isRenderTargetTexture===!1?-1:1),oe.isMeshStandardMaterial&&oe.envMap===null&&q.environment!==null&&(jt.envMapIntensity.value=q.environmentIntensity),Mt&&(Pt.setValue(B,"toneMappingExposure",y.toneMappingExposure),Be.needsLights&&dt(jt,$t),Ue&&oe.fog===!0&&ne.refreshFogUniforms(jt,Ue),ne.refreshMaterialUniforms(jt,oe,Z,le,m.state.transmissionRenderTarget[C.id]),co.upload(B,et(Be),jt,Q)),oe.isShaderMaterial&&oe.uniformsNeedUpdate===!0&&(co.upload(B,et(Be),jt,Q),oe.uniformsNeedUpdate=!1),oe.isSpriteMaterial&&Pt.setValue(B,"center",Y.center),Pt.setValue(B,"modelViewMatrix",Y.modelViewMatrix),Pt.setValue(B,"normalMatrix",Y.normalMatrix),Pt.setValue(B,"modelMatrix",Y.matrixWorld),oe.isShaderMaterial||oe.isRawShaderMaterial){let wt=oe.uniformsGroups;for(let Nn=0,bo=wt.length;Nn<bo;Nn++){let ns=wt[Nn];xe.update(ns,Ct),xe.bind(ns,Ct)}}return Ct}function dt(C,q){C.ambientLightColor.needsUpdate=q,C.lightProbe.needsUpdate=q,C.directionalLights.needsUpdate=q,C.directionalLightShadows.needsUpdate=q,C.pointLights.needsUpdate=q,C.pointLightShadows.needsUpdate=q,C.spotLights.needsUpdate=q,C.spotLightShadows.needsUpdate=q,C.rectAreaLights.needsUpdate=q,C.hemisphereLights.needsUpdate=q}function Qt(C){return C.isMeshLambertMaterial||C.isMeshToonMaterial||C.isMeshPhongMaterial||C.isMeshStandardMaterial||C.isShadowMaterial||C.isShaderMaterial&&C.lights===!0}this.getActiveCubeFace=function(){return b},this.getActiveMipmapLevel=function(){return A},this.getRenderTarget=function(){return I},this.setRenderTargetTextures=function(C,q,ae){let oe=W.get(C);oe.__autoAllocateDepthBuffer=C.resolveDepthBuffer===!1,oe.__autoAllocateDepthBuffer===!1&&(oe.__useRenderToTexture=!1),W.get(C.texture).__webglTexture=q,W.get(C.depthTexture).__webglTexture=oe.__autoAllocateDepthBuffer?void 0:ae,oe.__hasExternalTextures=!0},this.setRenderTargetFramebuffer=function(C,q){let ae=W.get(C);ae.__webglFramebuffer=q,ae.__useDefaultFramebuffer=q===void 0};let Jt=B.createFramebuffer();this.setRenderTarget=function(C,q=0,ae=0){I=C,b=q,A=ae;let oe=!0,Y=null,Ue=!1,Ke=!1;if(C){let De=W.get(C);if(De.__useDefaultFramebuffer!==void 0)ie.bindFramebuffer(B.FRAMEBUFFER,null),oe=!1;else if(De.__webglFramebuffer===void 0)Q.setupRenderTarget(C);else if(De.__hasExternalTextures)Q.rebindTextures(C,W.get(C.texture).__webglTexture,W.get(C.depthTexture).__webglTexture);else if(C.depthBuffer){let Se=C.depthTexture;if(De.__boundDepthTexture!==Se){if(Se!==null&&W.has(Se)&&(C.width!==Se.image.width||C.height!==Se.image.height))throw new Error("WebGLRenderTarget: Attached DepthTexture is initialized to the incorrect size.");Q.setupDepthRenderbuffer(C)}}let rt=C.texture;(rt.isData3DTexture||rt.isDataArrayTexture||rt.isCompressedArrayTexture)&&(Ke=!0);let ht=W.get(C).__webglFramebuffer;C.isWebGLCubeRenderTarget?(Array.isArray(ht[q])?Y=ht[q][ae]:Y=ht[q],Ue=!0):C.samples>0&&Q.useMultisampledRTT(C)===!1?Y=W.get(C).__webglMultisampledFramebuffer:Array.isArray(ht)?Y=ht[ae]:Y=ht,R.copy(C.viewport),N.copy(C.scissor),O=C.scissorTest}else R.copy(ze).multiplyScalar(Z).floor(),N.copy(Me).multiplyScalar(Z).floor(),O=ye;if(ae!==0&&(Y=Jt),ie.bindFramebuffer(B.FRAMEBUFFER,Y)&&oe&&ie.drawBuffers(C,Y),ie.viewport(R),ie.scissor(N),ie.setScissorTest(O),Ue){let De=W.get(C.texture);B.framebufferTexture2D(B.FRAMEBUFFER,B.COLOR_ATTACHMENT0,B.TEXTURE_CUBE_MAP_POSITIVE_X+q,De.__webglTexture,ae)}else if(Ke){let De=q;for(let rt=0;rt<C.textures.length;rt++){let ht=W.get(C.textures[rt]);B.framebufferTextureLayer(B.FRAMEBUFFER,B.COLOR_ATTACHMENT0+rt,ht.__webglTexture,ae,De)}}else if(C!==null&&ae!==0){let De=W.get(C.texture);B.framebufferTexture2D(B.FRAMEBUFFER,B.COLOR_ATTACHMENT0,B.TEXTURE_2D,De.__webglTexture,ae)}S=-1},this.readRenderTargetPixels=function(C,q,ae,oe,Y,Ue,Ke,Qe=0){if(!(C&&C.isWebGLRenderTarget)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let De=W.get(C).__webglFramebuffer;if(C.isWebGLCubeRenderTarget&&Ke!==void 0&&(De=De[Ke]),De){ie.bindFramebuffer(B.FRAMEBUFFER,De);try{let rt=C.textures[Qe],ht=rt.format,Se=rt.type;if(!pe.textureFormatReadable(ht)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}if(!pe.textureTypeReadable(Se)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}q>=0&&q<=C.width-oe&&ae>=0&&ae<=C.height-Y&&(C.textures.length>1&&B.readBuffer(B.COLOR_ATTACHMENT0+Qe),B.readPixels(q,ae,oe,Y,Ye.convert(ht),Ye.convert(Se),Ue))}finally{let rt=I!==null?W.get(I).__webglFramebuffer:null;ie.bindFramebuffer(B.FRAMEBUFFER,rt)}}},this.readRenderTargetPixelsAsync=async function(C,q,ae,oe,Y,Ue,Ke,Qe=0){if(!(C&&C.isWebGLRenderTarget))throw new Error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");let De=W.get(C).__webglFramebuffer;if(C.isWebGLCubeRenderTarget&&Ke!==void 0&&(De=De[Ke]),De)if(q>=0&&q<=C.width-oe&&ae>=0&&ae<=C.height-Y){ie.bindFramebuffer(B.FRAMEBUFFER,De);let rt=C.textures[Qe],ht=rt.format,Se=rt.type;if(!pe.textureFormatReadable(ht))throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.");if(!pe.textureTypeReadable(Se))throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.");let k=B.createBuffer();B.bindBuffer(B.PIXEL_PACK_BUFFER,k),B.bufferData(B.PIXEL_PACK_BUFFER,Ue.byteLength,B.STREAM_READ),C.textures.length>1&&B.readBuffer(B.COLOR_ATTACHMENT0+Qe),B.readPixels(q,ae,oe,Y,Ye.convert(ht),Ye.convert(Se),0);let $e=I!==null?W.get(I).__webglFramebuffer:null;ie.bindFramebuffer(B.FRAMEBUFFER,$e);let lt=B.fenceSync(B.SYNC_GPU_COMMANDS_COMPLETE,0);return B.flush(),await ap(B,lt,4),B.bindBuffer(B.PIXEL_PACK_BUFFER,k),B.getBufferSubData(B.PIXEL_PACK_BUFFER,0,Ue),B.deleteBuffer(k),B.deleteSync(lt),Ue}else throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.")},this.copyFramebufferToTexture=function(C,q=null,ae=0){let oe=Math.pow(2,-ae),Y=Math.floor(C.image.width*oe),Ue=Math.floor(C.image.height*oe),Ke=q!==null?q.x:0,Qe=q!==null?q.y:0;Q.setTexture2D(C,0),B.copyTexSubImage2D(B.TEXTURE_2D,ae,0,0,Ke,Qe,Y,Ue),ie.unbindTexture()};let Ot=B.createFramebuffer(),Yt=B.createFramebuffer();this.copyTextureToTexture=function(C,q,ae=null,oe=null,Y=0,Ue=null){Ue===null&&(Y!==0?(qr("WebGLRenderer: copyTextureToTexture function signature has changed to support src and dst mipmap levels."),Ue=Y,Y=0):Ue=0);let Ke,Qe,De,rt,ht,Se,k,$e,lt,it=C.isCompressedTexture?C.mipmaps[Ue]:C.image;if(ae!==null)Ke=ae.max.x-ae.min.x,Qe=ae.max.y-ae.min.y,De=ae.isBox3?ae.max.z-ae.min.z:1,rt=ae.min.x,ht=ae.min.y,Se=ae.isBox3?ae.min.z:0;else{let qt=Math.pow(2,-Y);Ke=Math.floor(it.width*qt),Qe=Math.floor(it.height*qt),C.isDataArrayTexture?De=it.depth:C.isData3DTexture?De=Math.floor(it.depth*qt):De=1,rt=0,ht=0,Se=0}oe!==null?(k=oe.x,$e=oe.y,lt=oe.z):(k=0,$e=0,lt=0);let ot=Ye.convert(q.format),Be=Ye.convert(q.type),ft;q.isData3DTexture?(Q.setTexture3D(q,0),ft=B.TEXTURE_3D):q.isDataArrayTexture||q.isCompressedArrayTexture?(Q.setTexture2DArray(q,0),ft=B.TEXTURE_2D_ARRAY):(Q.setTexture2D(q,0),ft=B.TEXTURE_2D),B.pixelStorei(B.UNPACK_FLIP_Y_WEBGL,q.flipY),B.pixelStorei(B.UNPACK_PREMULTIPLY_ALPHA_WEBGL,q.premultiplyAlpha),B.pixelStorei(B.UNPACK_ALIGNMENT,q.unpackAlignment);let je=B.getParameter(B.UNPACK_ROW_LENGTH),Ct=B.getParameter(B.UNPACK_IMAGE_HEIGHT),At=B.getParameter(B.UNPACK_SKIP_PIXELS),Mt=B.getParameter(B.UNPACK_SKIP_ROWS),$t=B.getParameter(B.UNPACK_SKIP_IMAGES);B.pixelStorei(B.UNPACK_ROW_LENGTH,it.width),B.pixelStorei(B.UNPACK_IMAGE_HEIGHT,it.height),B.pixelStorei(B.UNPACK_SKIP_PIXELS,rt),B.pixelStorei(B.UNPACK_SKIP_ROWS,ht),B.pixelStorei(B.UNPACK_SKIP_IMAGES,Se);let Pt=C.isDataArrayTexture||C.isData3DTexture,jt=q.isDataArrayTexture||q.isData3DTexture;if(C.isDepthTexture){let qt=W.get(C),wt=W.get(q),Nn=W.get(qt.__renderTarget),bo=W.get(wt.__renderTarget);ie.bindFramebuffer(B.READ_FRAMEBUFFER,Nn.__webglFramebuffer),ie.bindFramebuffer(B.DRAW_FRAMEBUFFER,bo.__webglFramebuffer);for(let ns=0;ns<De;ns++)Pt&&(B.framebufferTextureLayer(B.READ_FRAMEBUFFER,B.COLOR_ATTACHMENT0,W.get(C).__webglTexture,Y,Se+ns),B.framebufferTextureLayer(B.DRAW_FRAMEBUFFER,B.COLOR_ATTACHMENT0,W.get(q).__webglTexture,Ue,lt+ns)),B.blitFramebuffer(rt,ht,Ke,Qe,k,$e,Ke,Qe,B.DEPTH_BUFFER_BIT,B.NEAREST);ie.bindFramebuffer(B.READ_FRAMEBUFFER,null),ie.bindFramebuffer(B.DRAW_FRAMEBUFFER,null)}else if(Y!==0||C.isRenderTargetTexture||W.has(C)){let qt=W.get(C),wt=W.get(q);ie.bindFramebuffer(B.READ_FRAMEBUFFER,Ot),ie.bindFramebuffer(B.DRAW_FRAMEBUFFER,Yt);for(let Nn=0;Nn<De;Nn++)Pt?B.framebufferTextureLayer(B.READ_FRAMEBUFFER,B.COLOR_ATTACHMENT0,qt.__webglTexture,Y,Se+Nn):B.framebufferTexture2D(B.READ_FRAMEBUFFER,B.COLOR_ATTACHMENT0,B.TEXTURE_2D,qt.__webglTexture,Y),jt?B.framebufferTextureLayer(B.DRAW_FRAMEBUFFER,B.COLOR_ATTACHMENT0,wt.__webglTexture,Ue,lt+Nn):B.framebufferTexture2D(B.DRAW_FRAMEBUFFER,B.COLOR_ATTACHMENT0,B.TEXTURE_2D,wt.__webglTexture,Ue),Y!==0?B.blitFramebuffer(rt,ht,Ke,Qe,k,$e,Ke,Qe,B.COLOR_BUFFER_BIT,B.NEAREST):jt?B.copyTexSubImage3D(ft,Ue,k,$e,lt+Nn,rt,ht,Ke,Qe):B.copyTexSubImage2D(ft,Ue,k,$e,rt,ht,Ke,Qe);ie.bindFramebuffer(B.READ_FRAMEBUFFER,null),ie.bindFramebuffer(B.DRAW_FRAMEBUFFER,null)}else jt?C.isDataTexture||C.isData3DTexture?B.texSubImage3D(ft,Ue,k,$e,lt,Ke,Qe,De,ot,Be,it.data):q.isCompressedArrayTexture?B.compressedTexSubImage3D(ft,Ue,k,$e,lt,Ke,Qe,De,ot,it.data):B.texSubImage3D(ft,Ue,k,$e,lt,Ke,Qe,De,ot,Be,it):C.isDataTexture?B.texSubImage2D(B.TEXTURE_2D,Ue,k,$e,Ke,Qe,ot,Be,it.data):C.isCompressedTexture?B.compressedTexSubImage2D(B.TEXTURE_2D,Ue,k,$e,it.width,it.height,ot,it.data):B.texSubImage2D(B.TEXTURE_2D,Ue,k,$e,Ke,Qe,ot,Be,it);B.pixelStorei(B.UNPACK_ROW_LENGTH,je),B.pixelStorei(B.UNPACK_IMAGE_HEIGHT,Ct),B.pixelStorei(B.UNPACK_SKIP_PIXELS,At),B.pixelStorei(B.UNPACK_SKIP_ROWS,Mt),B.pixelStorei(B.UNPACK_SKIP_IMAGES,$t),Ue===0&&q.generateMipmaps&&B.generateMipmap(ft),ie.unbindTexture()},this.initRenderTarget=function(C){W.get(C).__webglFramebuffer===void 0&&Q.setupRenderTarget(C)},this.initTexture=function(C){C.isCubeTexture?Q.setTextureCube(C,0):C.isData3DTexture?Q.setTexture3D(C,0):C.isDataArrayTexture||C.isCompressedArrayTexture?Q.setTexture2DArray(C,0):Q.setTexture2D(C,0),ie.unbindTexture()},this.resetState=function(){b=0,A=0,I=null,ie.reset(),me.reset()},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return wi}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(e){this._outputColorSpace=e;let t=this.getContext();t.drawingBufferColorSpace=It._getDrawingBufferColorSpace(e),t.unpackColorSpace=It._getUnpackColorSpace()}};var zn={cloudSeaY:-2,startHour:17.4,cycleSeconds:300,sunsetHour:18.8,sunriseHour:6.2},Gi=[{id:"crown",name:"Crown Isle",x:0,z:0,top:26,rx:34,rz:32,depth:34,seed:1101,style:"crown",rim:1,priority:10},{id:"harbor",name:"Harbor Rise",x:-70,z:6,top:18,rx:26,rz:24,depth:30,seed:2203,style:"harbor",rim:1,priority:8},{id:"aster",name:"Aster Observatory",x:-38,z:-58,top:25,rx:21,rz:19,depth:28,seed:3307,style:"aster",rim:1,priority:8},{id:"verdant",name:"Verdant Gardens",x:56,z:-28,top:22,rx:25,rz:24,depth:28,seed:4409,style:"verdant",rim:2,priority:8},{id:"ember",name:"Emberworks",x:42,z:52,top:16,rx:24,rz:23,depth:26,seed:5519,style:"ember",rim:1,priority:8},{id:"echo",name:"Echo Rock",x:-96,z:-34,top:36,rx:11,rz:10,depth:22,seed:6631,style:"beacon",rim:0,priority:3},{id:"solace",name:"Solace Knoll",x:88,z:12,top:32,rx:12,rz:11,depth:22,seed:7723,style:"villa",rim:0,priority:3},{id:"drift",name:"Driftlight",x:10,z:-90,top:42,rx:11,rz:10,depth:19,seed:8837,style:"shrine",rim:0,priority:3},{id:"mistral",name:"Mistral Point",x:86,z:62,top:22,rx:10,rz:9,depth:19,seed:9941,style:"windmill",rim:0,priority:2},{id:"westwatch",name:"Westwatch",x:-28,z:74,top:15,rx:9,rz:9,depth:17,seed:10501,style:"lighthouse",rim:0,priority:2}],Wc=Object.fromEntries(Gi.map(i=>[i.id,i])),Bn={spireTopY:90,spireMaxRadius:7,crownTowerMaxTop:56,crownOuterTowerMaxTop:44,outerIslandMaxTop:48,satelliteMaxTop:54,airshipCruiseY:[64,84],balloonCruiseY:[60,88],droneBandY:[61,69],birdBandY:[49,54],fireworksY:[102,126]};function xa(i,e){let t=null;for(let n of Gi){let s=(i-n.x)/n.rx,r=(e-n.z)/n.rz,o=Math.hypot(s,r);o<=1&&(t===null||n.top>t)&&(t=n.top-(o>.9&&n.rim||0))}return t}var jv=[[-86,23,8],[-84,23.8,-6],[-74,25.4,-20],[-64,27.4,-34],[-54,29.8,-44],[-43,30.5,-49],[-28,30.8,-57],[-12,31.2,-59],[4,31,-53],[18,30,-45],[31,29.3,-43],[38,29,-37],[46,28,-24],[63,28.4,-15],[68,27.6,-2],[63,26,12],[61,24.2,28],[54,22.4,40],[43,22,44],[32,22.3,58],[14,23,64],[-8,23.8,63],[-30,24.4,58],[-52,24.8,51],[-74,24.7,42],[-88,24.3,31],[-91,23.8,20]],Qv=[[26,35.5,2],[24.5,35.6,14.5],[14.5,35.8,24],[0,36,27.5],[-14.5,36.2,24.5],[-25.5,36.5,12.5],[-28,36.5,-2],[-25,36.5,-15.5],[-13.5,36.2,-24.5],[1,36,-28],[15.5,35.8,-24],[24,35.6,-12.5]];function Bp(i,e=.5){let t=new rr(i.map(n=>new D(n[0],n[1],n[2])),!0,"centripetal",e);return t.arcLengthDivisions=2400,t.updateArcLengths(),t}var $v=Bp(jv),e_=Bp(Qv),gs=[{id:"harbor",lineId:"aurora",name:"Harbor Terminal",code:"HBR",anchor:[-86,23,8],side:1,dwell:5.2,keepout:12},{id:"aster",lineId:"aurora",name:"Aster Observatory",code:"AST",anchor:[-43,30.5,-49],side:-1,dwell:4.6,keepout:12},{id:"verdant",lineId:"aurora",name:"Verdant Gardens",code:"VRD",anchor:[46,28,-24],side:-1,dwell:4.6,keepout:12},{id:"ember",lineId:"aurora",name:"Emberworks",code:"EMB",anchor:[43,22,44],side:-1,dwell:4.6,keepout:12},{id:"crown-east",lineId:"meridian",name:"Crown East",code:"CE",anchor:[26,35.5,2],side:-1,dwell:4.8,keepout:11},{id:"crown-west",lineId:"meridian",name:"Crown West",code:"CW",anchor:[-28,36.5,-2],side:-1,dwell:4.8,keepout:11}],En={aurora:{id:"aurora",name:"Aurora Loop",short:"AUR",tagline:"Harbor \xB7 Aster \xB7 Verdant \xB7 Emberworks",color:16757844,css:"#ffb454",curve:$v,closed:!0,maxSpeed:20,accel:4,decel:4.6,stationApproachSpeed:8.5,minGap:11,trains:[{id:"AUR-01",name:"Sunward",cars:4,startT:.015,livery:"amber"},{id:"AUR-02",name:"Zephyr",cars:4,startT:.35,livery:"amber"},{id:"AUR-03",name:"Halcyon",cars:4,startT:.69,livery:"amber"}]},meridian:{id:"meridian",name:"Meridian Ring",short:"MER",tagline:"Crown East \xB7 Crown West",color:5826303,css:"#58e6ff",curve:e_,closed:!0,maxSpeed:16,accel:4.4,decel:4.8,stationApproachSpeed:7.5,minGap:10,trains:[{id:"MER-01",name:"Tide",cars:3,startT:.03,livery:"cyan"},{id:"MER-02",name:"Halo",cars:3,startT:.53,livery:"cyan"}]}};var kp=640,ju=new Map;function Xc(i,e=kp){let t=`${i}:${e}`;if(ju.has(t))return ju.get(t);let s=En[i].curve,r=[];for(let o=0;o<e;o++){let a=o/e,l=s.getPointAt(a),c=s.getTangentAt(a).normalize();r.push({t:a,x:l.x,y:l.y,z:l.z,tx:c.x,ty:c.y,tz:c.z,rightX:-c.z,rightZ:c.x})}return ju.set(t,r),r}function t_(i,e,t,n=null,s=kp){let r=Xc(i,s),o=0,a=1/0;for(let h of r){let u=h.x-e,f=h.z-t,d=n===null?0:(h.y-n)*.6,x=u*u+f*f+d*d;x<a&&(a=x,o=h.t)}let l=1/s,c=o;for(let h=-4;h<=4;h++){let u=((o+h*l*.25)%1+1)%1,f=En[i].curve.getPointAt(u),d=f.x-e,x=f.z-t,g=n===null?0:(f.y-n)*.6,p=d*d+x*x+g*g;p<a&&(a=p,c=u)}return c}for(let i of Object.values(En))i.length=i.curve.getLength(),i.stations=[];for(let i of gs){let e=En[i.lineId],t=t_(i.lineId,i.anchor[0],i.anchor[2],i.anchor[1]),n=e.curve.getPointAt(t),s=e.curve.getTangentAt(t).normalize();i.t=t,i.s=t*e.length,i.position=n.clone(),i.tangent=s.clone(),e.stations.push(i)}for(let i of Object.values(En))i.stations.sort((e,t)=>e.s-t.s),i.stations.forEach((e,t)=>{e.index=t,e.next=i.stations[(t+1)%i.stations.length],e.prev=i.stations[(t-1+i.stations.length)%i.stations.length];let n=e.next.s-e.s;n<=0&&(n+=i.length),e.distanceToNext=n});var Qu=new Map;function n_(i){if(Qu.has(i))return Qu.get(i);let e=Xc(i).map(t=>({x:t.x,z:t.z,y:t.y,t:t.t}));return Qu.set(i,e),e}function Bs(i,e){let t={distance:1/0,y:0,t:0,lineId:null};for(let n of Object.keys(En))for(let s of n_(n)){let r=s.x-i,o=s.z-e,a=Math.hypot(r,o);a<t.distance&&(t={distance:a,y:s.y,t:s.t,lineId:n})}return t}function Ii(i,e,t=0,n=4.5,s=1.5){if(Bs(i,e).distance<t+n)return!1;for(let o of gs){let a=(o.keepout||11)+t+s;if(Math.hypot(o.anchor[0]-i,o.anchor[2]-e)<a)return!1}return!0}function Yc(i,e){let t=1/0;for(let n of gs){let s=Math.hypot(n.anchor[0]-i,n.anchor[2]-e);s<t&&(t=s)}return t}function Tn(i){let e=i>>>0;return function(){e|=0,e=e+1831565813|0;let n=Math.imul(e^e>>>15,1|e);return n=n+Math.imul(n^n>>>7,61|n)^n,((n^n>>>14)>>>0)/4294967296}}function at(i,e=0,t=0,n=1){let s=(n|0)^Math.imul(i|0,374761393)^Math.imul(e|0,668265263)^Math.imul(t|0,2147483647);return s=Math.imul(s^s>>>13,1274126177),s^=s>>>16,(s>>>0)/4294967296}function Hp(i){return i*i*(3-2*i)}function qc(i,e,t=1){let n=Math.floor(i),s=Math.floor(e),r=i-n,o=e-s,a=Hp(r),l=Hp(o),c=at(n,s,0,t),h=at(n+1,s,0,t),u=at(n,s+1,0,t),f=at(n+1,s+1,0,t);return c+(h-c)*a+(u-c)*l+(c-h-u+f)*a*l}function mr(i,e,t=1,n=4,s=2,r=.5){let o=.5,a=1,l=0,c=0;for(let h=0;h<n;h++)l+=o*qc(i*a,e*a,t+h*101),c+=o,o*=r,a*=s;return l/c}function Nt(i,e,t){return i<e?e:i>t?t:i}function An(i,e,t){return i+(e-i)*t}function Gn(i,e,t){let n=Nt((t-i)/(e-i),0,1);return n*n*(3-2*n)}var i_=900,Vp=2400,Gp=12.6,Zp=160,s_=7,gr=Zp*s_,$u=14,r_=160,o_=90,Wp=ma.degToRad(52),Jc=zn.sunriseHour,ef=zn.sunsetHour,nf=ef-Jc,Kp=24-nf,a_=Kp/nf,Li=new D(0,45,0),Zc=128,l_=-10,c_=110,ya=330,Kc=5,tf={high:{density:1,shadowMapSize:2048,cloudOctaves:4,skyDetail:2},balanced:{density:.8,shadowMapSize:1536,cloudOctaves:3,skyDetail:1},performance:{density:.55,shadowMapSize:1024,cloudOctaves:2,skyDetail:0}},Xp=new We("#e2e9ff"),Yp=new We("#b6c2ff"),Jp=[.78,.3,.05,-.18,-.62];function Cn(i){return i.map((e,t)=>({s:Jp[t],color:new We(e)}))}function Di(i){return i.map((e,t)=>({s:Jp[t],value:e}))}var Rn={skyTop:Cn(["#1c58c8","#15346e","#14225e","#0d1438","#050a1e"]),skyMid:Cn(["#4585e2","#3e4a9c","#3f2f7c","#231f4f","#0b1230"]),skyHorizon:Cn(["#9fceff","#ff8f4a","#ff6a3a","#944068","#131b3a"]),horizonGlow:Cn(["#ffe4b8","#ff5c2e","#ff4a3a","#b8366c","#1b2552"]),sunDisc:Cn(["#fff6e4","#ffc275","#ff7a40","#ff5c48","#30407a"]),cirrus:Cn(["#e4eefc","#ffbe8c","#ff8478","#63528e","#1a2444"]),fog:Cn(["#84b6e6","#d07a58","#c26455","#3d3562","#0e1630"]),cloudLit:Cn(["#cfe0f8","#ffb066","#ff8a4a","#8570a8","#4a5b95"]),cloudShadow:Cn(["#6e96d8","#5f4d96","#7a4a88","#37336b","#202a58"]),cloudDeep:Cn(["#4b76be","#2c2a60","#2e2a60","#20214e","#111735"]),cloudRim:Cn(["#fff8e8","#ffc46e","#ff8f48","#c886a8","#a9bcff"]),sunLight:Cn(["#fff2de","#ff9f4a","#ff6e3c","#bf5c6c","#4a5a9a"]),hemiSky:Cn(["#9cc4f6","#7d8fe0","#7770c0","#38448e","#2f3f86"]),hemiGround:Cn(["#b4c0d4","#dd9169","#c46c66","#483866","#1a2048"]),fill:Cn(["#a8c6f8","#7a86e0","#7b72cc","#4a55a8","#3f55b8"]),wisp:Cn(["#ffffff","#ffc090","#ff9078","#7c6ea6","#3c4c8e"]),cloudTint:Cn(["#d2e0f2","#f7cba4","#f0a68c","#a9a4c4","#a9b0cf"])},Ni={exposure:Di([1,1.12,1.1,1.1,1.18]),bloom:Di([.22,.52,.62,.76,.9]),fogDensity:Di([8e-4,.0014,.0017,.0016,.0015]),sunIntensity:Di([2.85,3.05,2.3,0,0]),moonIntensity:Di([0,0,0,.9,1.7]),hemiIntensity:Di([1.12,1.32,1.28,1.42,1.9]),fillIntensity:Di([.3,.38,.4,.38,.45]),cloudSun:Di([1,1,.72,.12,0]),cloudMoon:Di([0,0,.08,.45,1]),wispOpacity:Di([.22,.32,.36,.28,.22]),cirrusAmount:Di([.28,.56,.7,.55,.38])},h_=-.22,u_=.06,f_=-.1,d_=.16,p_=.16,m_=.62,g_=-.26,x_=-.02,y_=-.16,v_=.02,__=-.35,M_=-.65;function Pn(i,e,t){if(e>=i[0].s)return t.copy(i[0].color);let n=i[i.length-1];if(e<=n.s)return t.copy(n.color);for(let s=0;s<i.length-1;s++){let r=i[s],o=i[s+1];if(e>=o.s){let a=Gn(o.s,r.s,e);return t.copy(o.color).lerp(r.color,a)}}return t.copy(n.color)}function Ui(i,e){if(e>=i[0].s)return i[0].value;let t=i[i.length-1];if(e<=t.s)return t.value;for(let n=0;n<i.length-1;n++){let s=i[n],r=i[n+1];if(e>=r.s){let o=Gn(r.s,s.s,e);return r.value+(s.value-r.value)*o}}return t.value}var b_=`
varying vec3 vDir;

void main() {
  // The dome is re-centred on the camera every update and never rotated, so
  // the local position is the world-space view direction.
  vDir = position;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`,S_=`
varying vec3 vDir;

uniform vec3 uSkyTop;
uniform vec3 uSkyMid;
uniform vec3 uSkyHorizon;
uniform vec3 uHaze;
uniform vec3 uHorizonGlow;
uniform vec3 uSunColor;
uniform vec3 uMoonColor;
uniform vec3 uCirrusColor;
uniform vec3 uSunDir;
uniform vec3 uMoonDir;
uniform float uTime;
uniform float uGolden;
uniform float uStarAmount;
uniform float uAurora;
uniform float uCirrusAmount;

#ifndef SKY_DETAIL
#define SKY_DETAIL 2
#endif

float hash13(vec3 p3) {
  p3 = fract(p3 * 0.1031);
  p3 += dot(p3, p3.zyx + 31.32);
  return fract((p3.x + p3.y) * p3.z);
}

float hash21(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}

float vnoise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  float a = hash21(i);
  float b = hash21(i + vec2(1.0, 0.0));
  float c = hash21(i + vec2(0.0, 1.0));
  float d = hash21(i + vec2(1.0, 1.0));
  return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
}

float fbm2(vec2 p) {
  return 0.62 * vnoise(p) + 0.38 * vnoise(p * 2.07 + 13.4);
}

float ign(vec2 p) {
  return fract(52.9829189 * fract(dot(p, vec2(0.06711056, 0.00583715))));
}

void main() {
  vec3 dir = normalize(vDir);
  float h = dir.y;
  float hc = max(h, 0.0);

  // --- base vertical gradient: warm horizon -> mid -> deep zenith. The warm
  // band is kept tight so the deeper blue/indigo top claims more of the sky.
  vec3 col = mix(uSkyHorizon, uSkyMid, smoothstep(0.0, 0.12, h));
  col = mix(col, uSkyTop, smoothstep(0.08, 0.42, h));

  // --- horizon haze. At and below the horizon the sky converges on uHaze so
  // the far cloud sea (which fades to the same colour) has no visible seam.
  col = mix(col, uHaze, (1.0 - smoothstep(-0.008, 0.05, h)) * 0.8);
  col = mix(col, uHaze, 1.0 - smoothstep(-0.22, -0.01, h));

  vec2 sf = uSunDir.xz;
  float sfl = length(sf);
  sf = sfl > 1e-4 ? sf / sfl : vec2(1.0, 0.0);
  vec2 df = dir.xz;
  float dfl = length(df);
  df = dfl > 1e-4 ? df / dfl : vec2(1.0, 0.0);
  float sunAz = dot(df, sf);
  float sunNear = max(sunAz, 0.0);

  // --- sunset band / horizon glow, widest and strongest toward the sun
  float glowBand = exp(-hc * 7.0);
  col += uHorizonGlow * (glowBand * (0.16 + 0.84 * pow(sunNear, 2.4)) * 0.72 * uGolden);
  // --- faint anti-solar ("belt of Venus") wash opposite the sun
  col += uHorizonGlow * (exp(-hc * 10.0) * max(-sunAz, 0.0) * 0.16 * uGolden);

#if SKY_DETAIL >= 1
  // --- high-altitude cirrus bands projected on a virtual cloud deck
  if (h > 0.004) {
    vec2 cp = dir.xz / (hc + 0.17);
    float cn = fbm2(cp * vec2(0.8, 2.4) + vec2(uTime * 0.0045, 0.0));
    float cn2 = fbm2(cp * vec2(1.7, 4.6) + vec2(-uTime * 0.0065, 3.7));
    float band = smoothstep(0.50, 0.80, cn * 0.72 + cn2 * 0.28);
    band *= smoothstep(0.004, 0.085, h) * (1.0 - smoothstep(0.40, 0.80, h));
    float sunProx = pow(max(dot(dir, uSunDir), 0.0), 2.0);
    vec3 ccol = mix(uCirrusColor, uSunColor * 1.3, sunProx * 0.65);
    col = mix(col, ccol, band * 0.5 * uCirrusAmount);
  }
#endif

  // --- sun disc + Mie-like halo (hidden as it sinks below the horizon)
  float cosSun = dot(dir, uSunDir);
  float sunVis = smoothstep(-0.085, 0.02, uSunDir.y) * smoothstep(-0.035, 0.025, h);
  float cs = max(cosSun, 0.0);
  float sunDisc = smoothstep(0.99962, 0.99980, cosSun);
  col += uSunColor * (
    sunDisc * 10.0 +
    pow(cs, 300.0) * 1.6 +
    pow(cs, 46.0) * 0.36 +
    pow(cs, 5.0) * 0.11
  ) * sunVis;

  // --- moon disc with a subtle phase darkening, maria mottling and glow
  float cosMoon = dot(dir, uMoonDir);
  float moonVis = smoothstep(-0.03, 0.07, uMoonDir.y) * smoothstep(-0.01, 0.03, h);
  float cm = max(cosMoon, 0.0);
  vec3 mRight = normalize(cross(vec3(0.0, 1.0, 0.0), uMoonDir) + vec3(1e-5, 0.0, 1e-5));
  vec3 mUp = normalize(cross(uMoonDir, mRight) + vec3(1e-5, 0.0, 1e-5));
  vec3 mOffset = normalize(uMoonDir + mRight * 0.0105 + mUp * 0.006);
  float moonDisc = smoothstep(0.99966, 0.99984, cosMoon);
  float moonShadow = smoothstep(0.99966, 0.99984, dot(dir, mOffset));
  float maria = 0.80 + 0.20 * vnoise(dir.xz * 240.0 + dir.y * 120.0);
  float moonA = moonDisc * (1.0 - 0.48 * moonShadow) * maria * moonVis;
  col += uMoonColor * (
    moonA * 3.0 +
    (pow(cm, 220.0) * 0.7 + pow(cm, 16.0) * 0.058) * moonVis
  );

  // --- stars: sparse crisp cells with twinkle, only after dusk
  float starVis = uStarAmount * smoothstep(0.015, 0.22, h);
#if SKY_DETAIL >= 1
  if (starVis > 0.001) {
    vec3 stars = vec3(0.0);

    vec3 sp = dir * 52.0;
    vec3 cell = floor(sp);
    vec3 f = fract(sp) - 0.5;
    float r1 = hash13(cell);
    float r2 = hash13(cell + 19.7);
    float r3 = hash13(cell + 43.1);
    vec3 off = (vec3(hash13(cell + 7.3), hash13(cell + 11.9), hash13(cell + 23.4)) - 0.5) * 0.72;
    float rad = 0.075 + 0.085 * r2;
    float core = smoothstep(rad, 0.0, length(f - off));
    float twinkle = 0.6 + 0.4 * sin(uTime * (1.1 + r3 * 3.4) + r1 * 61.0);
    float bright = step(0.8, r1) * (0.22 + 1.35 * r2 * r2) * core * core * twinkle;
    stars += mix(vec3(0.72, 0.82, 1.0), vec3(1.0, 0.88, 0.72), r3) * bright;

#if SKY_DETAIL >= 2
    vec3 sp2 = dir * 92.0 + 17.0;
    vec3 cell2 = floor(sp2);
    vec3 f2 = fract(sp2) - 0.5;
    float s1 = hash13(cell2 + 3.3);
    float s2 = hash13(cell2 + 8.8);
    vec3 off2 = (vec3(hash13(cell2 + 1.1), hash13(cell2 + 2.2), hash13(cell2 + 3.3)) - 0.5) * 0.7;
    float core2 = smoothstep(0.16, 0.0, length(f2 - off2));
    float twinkle2 = 0.55 + 0.45 * sin(uTime * (1.7 + s2 * 4.0) + s1 * 47.0);
    stars += vec3(0.8, 0.86, 1.0) * (step(0.84, s1) * (0.12 + 0.5 * s2) * core2 * core2 * twinkle2);

    // faint galactic band for depth
    vec3 mwN = normalize(vec3(0.42, 0.58, -0.70));
    float mw = exp(-pow(dot(dir, mwN) * 3.2, 2.0));
    float dust = 0.55 + 0.45 * fbm2(dir.xz * 3.4 + vec2(dir.y * 1.7, 5.1));
    stars += vec3(0.16, 0.19, 0.34) * (mw * dust * 0.34);
#endif

    col += stars * starVis * 1.8;
  }
#endif

#if SKY_DETAIL >= 1
  // --- aurora curtains at deep night, hugging one sector of the sky
  if (uAurora > 0.01 && h > 0.05) {
    vec2 ap = dir.xz / (hc + 0.34);
    float w1 = vnoise(ap * 0.8 + vec2(uTime * 0.018, 0.0));
    float w2 = vnoise(ap * 1.9 + vec2(uTime * 0.012, 4.3));
    // Azimuth drives both the ribbon and the vertical ray streaks, so the
    // curtain reads as hanging folds rather than a broad teal wash.
    float az = atan(dir.x, -dir.z);
    float curtain = 0.5 + 0.5 * sin(az * 9.5 + w1 * 5.0 + w2 * 1.2 + 0.6);
    float ribbon = smoothstep(0.56, 0.92, curtain);
    float streak = 0.30 + 0.70 * pow(0.5 + 0.5 * sin(az * 27.0 + w1 * 11.0 + uTime * 0.18), 1.6);
    float band = smoothstep(0.07, 0.17, h) * (1.0 - smoothstep(0.38, 0.76, h));
    // One localized sector sitting right of the sunset-facing hero view,
    // soft on both edges (azimuth bands are centred on az = -0.28).
    float dAz = az + 0.28;
    dAz = atan(sin(dAz), cos(dAz));
    float sector = smoothstep(-0.52, -0.12, dAz) * (1.0 - smoothstep(0.28, 0.62, dAz));
    float a = ribbon * streak * band * sector;
    vec3 acol = mix(vec3(0.22, 0.95, 0.68), vec3(0.42, 0.36, 1.0), smoothstep(0.16, 0.5, h));
    col += acol * (a * uAurora * 0.27);
  }
#endif

  col = max(col, vec3(0.0));
  // Interleaved-gradient dither kills 8-bit banding in the dark gradients.
  col += (ign(gl_FragCoord.xy) - 0.5) * 0.0035;

  gl_FragColor = vec4(max(col, vec3(0.0)), 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}
`,w_=`
varying vec3 vWorld;

void main() {
  vec4 wp = modelMatrix * vec4(position, 1.0);
  vWorld = wp.xyz;
  gl_Position = projectionMatrix * viewMatrix * wp;
}
`,E_=`
varying vec3 vWorld;

uniform float uTime;
uniform float uWind;
uniform vec3 uSunDir;
uniform vec3 uMoonDir;
uniform vec3 uSunColor;
uniform vec3 uMoonColor;
uniform vec3 uCloudLit;
uniform vec3 uCloudShadow;
uniform vec3 uCloudDeep;
uniform vec3 uCloudRim;
uniform vec3 uHaze;
uniform vec3 uHorizonGlow;
uniform float uSunStrength;
uniform float uMoonStrength;
uniform float uGolden;

#ifndef CS_OCTAVES
#define CS_OCTAVES 4
#endif

float hash21(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}

float vnoise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  float a = hash21(i);
  float b = hash21(i + vec2(1.0, 0.0));
  float c = hash21(i + vec2(0.0, 1.0));
  float d = hash21(i + vec2(1.0, 1.0));
  return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
}

float fbm(vec2 p) {
  float sum = 0.0;
  float amp = 0.5;
  mat2 m = mat2(0.80, -0.60, 0.60, 0.80);
  for (int i = 0; i < CS_OCTAVES; i++) {
    sum += amp * vnoise(p);
    p = m * p * 2.04 + 7.31;
    amp *= 0.5;
  }
  return sum;
}

// Cheap 2-octave variant for the parallax detail layer.
float fbmLow(vec2 p) {
  float sum = 0.5 * vnoise(p);
  p = mat2(0.80, -0.60, 0.60, 0.80) * p * 2.04 + 7.31;
  sum += 0.25 * vnoise(p);
  return sum;
}

void main() {
  vec2 wpos = vWorld.xz;
  vec2 toCam = cameraPosition.xz - wpos;
  float dist = length(toCam);
  vec2 ray = toCam / max(dist, 0.0001);
  float t = uTime * uWind;

  // --- base billow field: slow wind drift + low-frequency domain warp
  vec2 q = wpos * 0.0064 + vec2(t * 0.0115, t * 0.0068);
  vec2 wv = vec2(vnoise(q * 1.35 + 4.7), vnoise(q * 1.35 + 21.3)) - 0.5;
  vec2 qw = q * 2.0 + wv * 0.5;

  float macro = fbm(qw);
  // second layer sampled with parallax toward the camera (as if higher)
  vec2 q2 = (wpos + ray * 26.0) * 0.021 + vec2(t * 0.021, -t * 0.009) + wv * 0.35;
  float detail = fbmLow(q2);
  float h = macro * 0.72 + detail * 0.28;
  float hc = clamp(h, 0.0, 1.0);

  // --- finite-difference normal of the macro relief
  float eps = 14.0;
  float dq = eps * 0.0064 * 2.0;
  float hx = fbm(qw + vec2(dq, 0.0));
  float hz = fbm(qw + vec2(0.0, dq));
  float relief = 92.0;
  vec3 nrm = normalize(vec3(-(hx - macro) * relief / eps, 1.0, -(hz - macro) * relief / eps));

  vec3 viewVec = cameraPosition - vWorld;
  vec3 viewDir = viewVec / max(length(viewVec), 0.0001);

  // --- lighting from the sun and moon: normal-driven diffuse, gated by crest
  // so troughs stay in cool shadow and only ridges catch the light.
  vec3 sDir = normalize(vec3(uSunDir.x, max(uSunDir.y, 0.05), uSunDir.z));
  vec3 mDir = normalize(vec3(uMoonDir.x, max(uMoonDir.y, 0.05), uMoonDir.z));
  float sunDiff = clamp(dot(nrm, sDir) * 0.85 + 0.15, 0.0, 1.0);
  float moonDiff = clamp(dot(nrm, mDir) * 0.85 + 0.15, 0.0, 1.0);
  float crest = 0.10 + 0.90 * smoothstep(0.30, 0.72, hc);
  float sunL = uSunStrength * sunDiff * crest;
  float moonL = uMoonStrength * moonDiff * crest;
  float light = clamp(sunL + moonL + 0.03, 0.0, 1.0);

  vec3 col = mix(uCloudDeep, uCloudShadow, smoothstep(0.02, 0.42, hc));
  col = mix(col, uCloudLit, light);
  col *= 0.68 + 0.32 * smoothstep(0.1, 0.72, hc);

  vec2 sunFlat = uSunDir.xz;
  float sfl = length(sunFlat);
  sunFlat = sfl > 1e-4 ? sunFlat / sfl : vec2(1.0, 0.0);
  vec2 moonFlat = uMoonDir.xz;
  float mfl = length(moonFlat);
  moonFlat = mfl > 1e-4 ? moonFlat / mfl : vec2(-1.0, 0.0);
  // ray points from the cloud toward the camera, so looking toward the sun
  // means dot(ray, sunFlat) is negative.
  float toSun = max(-dot(ray, sunFlat), 0.0);
  float toMoon = max(-dot(ray, moonFlat), 0.2);

  // --- silver lining: half-vector specular plus a glitter path toward the sun
  vec3 hSun = normalize(normalize(uSunDir + vec3(1e-4, 0.0, 0.0)) + viewDir);
  vec3 hMoon = normalize(normalize(uMoonDir + vec3(1e-4, 0.0, 0.0)) + viewDir);
  float specSun = pow(max(dot(nrm, hSun), 0.0), 26.0);
  float specMoon = pow(max(dot(nrm, hMoon), 0.0), 22.0);
  float spark = 0.55 + 0.45 * vnoise(wpos * 0.19 + vec2(t * 0.22, t * 0.15));
  float pathSun = pow(toSun, 22.0) * exp(-dist * 0.0026);
  float pathMoon = pow(toMoon, 26.0) * exp(-dist * 0.0024);
  col += uCloudRim * ((specSun * 1.4 + pathSun * (0.50 + 0.70 * spark)) * uSunStrength);
  col += uMoonColor * ((specMoon * 0.5 + pathMoon * (0.28 + 0.42 * spark)) * uMoonStrength);

  // --- aerial perspective into the shared horizon haze, then the warm band.
  // Haze starts a little later and stays a little thinner so mid-distance
  // billows keep their light/shadow modelling.
  float haze = smoothstep(300.0, 1120.0, dist);
  col = mix(col, uHaze, haze * 0.88);
  float far = smoothstep(260.0, 1020.0, dist);
  col += uHorizonGlow * (pow(toSun, 5.0) * far * 0.32 * uGolden);

  float alpha = 1.0 - smoothstep(1000.0, 1180.0, dist);
  gl_FragColor = vec4(max(col, vec3(0.0)), alpha);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}
`;function T_(){let i=new an(1,1,1,2,2,2),e=i.attributes.position,t=.16,n=.5-t;for(let s=0;s<e.count;s++){let r=e.getX(s),o=e.getY(s),a=e.getZ(s),l=Nt(r,-n,n),c=Nt(o,-n,n),h=Nt(a,-n,n),u=r-l,f=o-c,d=a-h,x=Math.hypot(u,f,d);if(x>1e-6){let g=t/x;e.setXYZ(s,l+u*g,c+f*g,h+d*g)}}return e.needsUpdate=!0,i.computeVertexNormals(),i.computeBoundingSphere(),i}function A_(){if(typeof document>"u"||typeof document.createElement!="function")return null;let i=128,e=document.createElement("canvas");e.width=i,e.height=i;let t=e.getContext("2d");if(!t)return null;t.clearRect(0,0,i,i);let n=[[64,70,62,.5],[42,62,36,.34],[88,64,38,.32],[62,50,30,.3],[54,80,30,.26]];for(let[r,o,a,l]of n){let c=t.createRadialGradient(r,o,0,r,o,a);c.addColorStop(0,`rgba(255,255,255,${l})`),c.addColorStop(.45,`rgba(255,255,255,${l*.5})`),c.addColorStop(1,"rgba(255,255,255,0)"),t.fillStyle=c,t.fillRect(0,0,i,i)}let s=new fs(e);return s.colorSpace=hn,s.needsUpdate=!0,s}function C_(i,e,t){for(let n=0;n<Gi.length;n++){let s=Gi[n],r=(i-s.x)/(s.rx*t),o=(e-s.z)/(s.rz*t);if(r*r+o*o<=1)return!0}return!1}function R_(i){let e=[],t=[],n=new Float32Array(gr),s=new Float32Array(gr),r=new Float32Array(gr),o=[{count:96,rMin:88,rMax:196,scaleMin:.82,scaleMax:1.35,baseMin:.15,baseMax:3.3,angleOffset:0},{count:42,rMin:196,rMax:330,scaleMin:1,scaleMax:1.7,baseMin:.1,baseMax:3,angleOffset:1.31},{count:22,rMin:330,rMax:470,scaleMin:1.7,scaleMax:2.7,baseMin:0,baseMax:2.4,angleOffset:2.62}],a=0,l=0;for(let c=0;c<o.length;c++){let h=o[c];for(let u=0;u<h.count;u++){let f=Tn(i+l*7919>>>0),d=u*2.39996323+h.angleOffset+(f()-.5)*.55,x=h.rMin+(h.rMax-h.rMin)*((u*.7548776662+c*.41)%1),g=Math.cos(d)*x,p=Math.sin(d)*x;for(let O=0;O<12&&C_(g,p,1.14);O++)g*=1.06,p*=1.06;let m=h.scaleMin+(h.scaleMax-h.scaleMin)*f(),T=zn.cloudSeaY+h.baseMin+(h.baseMax-h.baseMin)*f(),M=Math.min(m,1.4),y=(11+f()*10)*m,_=(8+f()*8)*m,b=(3.2+f()*2)*M,A=3+Math.floor(f()*5),I=.9+f()*.12,S={start:a,end:a,angle:Math.atan2(p,g),radius:Math.hypot(g,p),omega:0};e.push(S);let w=[],R=(O,H,L,V,le,Z,Ee)=>{let Ce=H,ze=Ce+le*.5;ze>Gp&&(Ce-=ze-Gp),w.push({lx:O,cy:Ce,lz:L,w:V,h:le,d:Z,sh:Ee})};R((f()-.5)*1.2,T+b*.5,(f()-.5)*1.2,y,b,_,.8);for(let O=1;O<A;O++)if(O===1||O===2&&f()<.55){let L=y*(.38+f()*.2),V=_*(.55+f()*.3),le=b*(.62+f()*.28),Ee=(f()<.5?-1:1)*(y*.34+f()*y*.22),Ce=(f()-.5)*_*.55,ze=T+le*.5+f()*1.1;R(Ee,ze,Ce,L,le,V,.58+f()*.14)}else{let L=y*(.32+f()*.26),V=_*(.34+f()*.24),le=b*(.48+f()*.36),Z=(f()-.5)*y*.52,Ee=(f()-.5)*_*.48,Ce=T+b*.86+le*.5-f()*.5;R(Z,Ce,Ee,L,le,V,.98+f()*.12)}for(let O of w){if(a>=gr)break;n[a]=O.lx,s[a]=O.lz,r[a]=Nt(O.sh*I,.4,1.06),t.push(O),a++}S.end=a;let N=1.05+f()*.75;S.omega=N/Math.max(30,S.radius),l++}}return{clusters:e,boxes:t,localX:n,localZ:s,shade:r,instanceCount:a}}function P_(i){let e=new Ht;e.name="cloudWisps";let t=[],n=A_(),s=null;if(n){s=new Jr({map:n,color:16777215,transparent:!0,opacity:.3,depthWrite:!1,depthTest:!0,fog:!0});for(let r=0;r<$u;r++){let o=Tn(i+r*6151>>>0),a=r*2.39996323+(o()-.5)*.6,l=118+o()*175,c=22+o()*20,h=34+o()*44,u=14+o()*13,f=new Ko(s);f.scale.set(h,u,1),f.renderOrder=3,f.position.set(Math.cos(a)*l,c,Math.sin(a)*l),e.add(f),t.push({sprite:f,angle:a,radius:l,y:c,omega:(.85+o()*.7)/l,phase:o()*Math.PI*2})}}return{group:e,list:t,material:s}}function qp(i){let e=i&&typeof i=="object"?i:{},t=tf[e.tier]?e.tier:"high",n=tf[t];return{tier:t,density:Number.isFinite(e.density)?Nt(e.density,.25,1.6):n.density,shadowMapSize:Number.isFinite(e.shadowMapSize)?Math.round(e.shadowMapSize):n.shadowMapSize,cloudOctaves:n.cloudOctaves,skyDetail:n.skyDetail}}function I_(i){return Nt(Math.round(r_*i),o_,Zp)}function L_(i){return Nt(Math.round($u*i),4,$u)}function jp({renderer:i,quality:e}={}){let t=new Ht;t.name="environment";let n=i&&i.capabilities&&Number.isFinite(i.capabilities.maxTextureSize)?i.capabilities.maxTextureSize:4096,s=qp(e),r=0,o={hour:zn.startHour,night:0,daylight:1,golden:0,sunElevation:.3,sunDir:new D(0,.3,1),moonDir:new D(0,-.3,-1),sunColor:new We("#ffb066"),moonColor:Yp.clone(),skyTop:new We,skyMid:new We,skyHorizon:new We,horizonGlow:new We,fogColor:new We,fogDensity:.0018,fog:null,cloudLit:new We,cloudShadow:new We,exposure:1.12,bloomStrength:.55,keyLightColor:new We,keyLightIntensity:3.5,fillLightIntensity:.6,hemiLightIntensity:2,starAmount:0,aurora:0},a=new We,l=new We,c=new We,h=new We,u=new We,f=new We,d=new We,x=new We,g=new We,p=new We,m=new Yo(0,o.fogDensity);m.name="aureliaFog",o.fog=m;let T={uSkyTop:{value:o.skyTop},uSkyMid:{value:o.skyMid},uSkyHorizon:{value:o.skyHorizon},uHaze:{value:o.fogColor},uHorizonGlow:{value:o.horizonGlow},uSunColor:{value:a},uMoonColor:{value:Xp},uCirrusColor:{value:l},uSunDir:{value:o.sunDir},uMoonDir:{value:o.moonDir},uTime:{value:0},uGolden:{value:0},uStarAmount:{value:0},uAurora:{value:0},uCirrusAmount:{value:.5}},M=new Bt({name:"AureliaSky",uniforms:T,vertexShader:b_,fragmentShader:S_,side:Sn,depthWrite:!1,depthTest:!0,fog:!1,transparent:!1,defines:{SKY_DETAIL:s.skyDetail}}),y=new ut(new ds(i_,48,32),M);y.name="skyDome",y.renderOrder=-1e3,y.frustumCulled=!1,y.matrixAutoUpdate=!0,t.add(y);let _={uTime:{value:0},uWind:{value:1},uSunDir:{value:o.sunDir},uMoonDir:{value:o.moonDir},uSunColor:{value:a},uMoonColor:{value:Xp},uCloudLit:{value:o.cloudLit},uCloudShadow:{value:o.cloudShadow},uCloudDeep:{value:c},uCloudRim:{value:h},uHaze:{value:o.fogColor},uHorizonGlow:{value:o.horizonGlow},uSunStrength:{value:1},uMoonStrength:{value:0},uGolden:{value:0}},b=new Bt({name:"AureliaCloudSea",uniforms:_,vertexShader:w_,fragmentShader:E_,transparent:!0,depthWrite:!1,depthTest:!0,fog:!1,side:_n,defines:{CS_OCTAVES:s.cloudOctaves}}),A=new fn(Vp,Vp,1,1);A.rotateX(-Math.PI/2);let I=new ut(A,b);I.name="cloudSea",I.position.set(0,zn.cloudSeaY,0),I.renderOrder=-10,I.frustumCulled=!1,t.add(I);let S=R_(659946),w=new pi(T_(),new ia({name:"AureliaCloudPuffs",color:16777215}),gr);w.name="voxelCloudBanks",w.instanceMatrix.setUsage(Pi),w.instanceColor=new un(new Float32Array(gr*3),3),w.instanceColor.setUsage(Pi),w.castShadow=!1,w.receiveShadow=!1,w.frustumCulled=!1,w.count=S.instanceCount;let R=w.instanceMatrix.array,N=w.instanceColor.array;for(let ce=0;ce<S.instanceCount;ce++){let W=S.boxes[ce],Q=ce*16;R[Q]=W.w,R[Q+5]=W.h,R[Q+10]=W.d,R[Q+15]=1,R[Q+13]=W.cy,N[ce*3]=1,N[ce*3+1]=1,N[ce*3+2]=1}for(let ce=S.instanceCount;ce<gr;ce++){let W=ce*16;R[W]=0,R[W+5]=0,R[W+10]=0}t.add(w);let O=P_(790741);t.add(O.group);let H=new to(16777215,3.2);H.name="celestialKeyLight",H.castShadow=!0,H.shadow.bias=-5e-4,H.shadow.normalBias=.5,H.shadow.mapSize.set(s.shadowMapSize,s.shadowMapSize),H.target.position.copy(Li),t.add(H),t.add(H.target);let L=new to(16777215,.5);L.name="skyFillLight",L.castShadow=!1,L.target.position.copy(Li),t.add(L),t.add(L.target);let V=new ra(16777215,4473924,2);V.name="skyHemisphereLight",t.add(V);let le=new D(0,1,0),Z=new D(0,1,0),Ee=new D,Ce=new D,ze=new D(0,0,0),Me=0,ye=0,de=0,ve=-1,U=-1,X=-1;function se(ce,W){Ee.crossVectors(nn.DEFAULT_UP,W),Ee.lengthSq()<1e-6?Ee.set(1,0,0):Ee.normalize(),Ce.crossVectors(W,Ee).normalize();let Q=1/0,fe=-1/0,he=1/0,P=-1/0,E=1/0,G=-1/0;for(let ne=0;ne<8;ne++){let te=(ne&1?Zc:-Zc)-Li.x,ke=(ne&2?c_:l_)-Li.y,Te=(ne&4?Zc:-Zc)-Li.z,He=te*Ee.x+ke*Ee.y+Te*Ee.z,Fe=te*Ce.x+ke*Ce.y+Te*Ce.z,ge=te*W.x+ke*W.y+Te*W.z;He<Q&&(Q=He),He>fe&&(fe=He),Fe<he&&(he=Fe),Fe>P&&(P=Fe),ge<E&&(E=ge),ge>G&&(G=ge)}let J=ce.shadow.camera;J.left=Q-Kc,J.right=fe+Kc,J.bottom=he-Kc,J.top=P+Kc,J.near=Math.max(1,ya-G-12),J.far=ya-E+12,J.updateProjectionMatrix(),ce.position.set(Li.x+W.x*ya,Li.y+W.y*ya,Li.z+W.z*ya),ce.target.position.copy(Li),ce.target.updateMatrixWorld()}function z(ce){let W=Math.max(256,Math.min(ce,n));W!==r&&(r=W,H.shadow.map&&(H.shadow.map.dispose(),H.shadow.map=null),H.shadow.mapSize.set(W,W))}function Ae(ce,W){Me=Nt(Math.round(ce),1,S.clusters.length),ye=Nt(Math.round(W),0,O.list.length),w.count=S.clusters[Me-1].end;for(let Q=0;Q<O.list.length;Q++)O.list[Q].sprite.visible=Q<ye}function Ve(ce){let W;if(ce>=Jc&&ce<=ef){let P=(ce-Jc)/nf;W=Wp*Math.sin(Math.PI*P)}else{let P=ce-ef;P<0&&(P+=24);let E=P/Kp;W=-Wp*a_*Math.sin(Math.PI*E)}let Q=(ce-Jc)/24*Math.PI*2,fe=Math.cos(W),he=Math.sin(W);return o.sunDir.set(Math.cos(Q)*fe,he,Math.sin(Q)*fe),o.moonDir.copy(o.sunDir).negate(),he}function vt(ce){o.hour=ce;let W=Ve(ce),Q=1-Gn(h_,u_,W),fe=Gn(f_,d_,W),he=(1-Gn(p_,m_,W))*Gn(g_,x_,W),P=1-Gn(y_,v_,W),E=Gn(__,M_,W);o.night=Q,o.daylight=fe,o.golden=he,o.sunElevation=W,o.starAmount=P,o.aurora=E,Pn(Rn.skyTop,W,o.skyTop),Pn(Rn.skyMid,W,o.skyMid),Pn(Rn.skyHorizon,W,o.skyHorizon),Pn(Rn.horizonGlow,W,o.horizonGlow),Pn(Rn.sunDisc,W,a),Pn(Rn.cirrus,W,l),Pn(Rn.fog,W,o.fogColor),Pn(Rn.cloudLit,W,o.cloudLit),Pn(Rn.cloudShadow,W,o.cloudShadow),Pn(Rn.cloudDeep,W,c),Pn(Rn.cloudRim,W,h),Pn(Rn.sunLight,W,o.sunColor),Pn(Rn.hemiSky,W,u),Pn(Rn.hemiGround,W,f),Pn(Rn.fill,W,d),Pn(Rn.wisp,W,x),Pn(Rn.cloudTint,W,g),o.exposure=Ui(Ni.exposure,W),o.bloomStrength=Ui(Ni.bloom,W),o.fogDensity=Ui(Ni.fogDensity,W);let G;W>=0?(G=Ui(Ni.sunIntensity,W)*Gn(0,.06,W),p.copy(o.sunColor),le.set(o.sunDir.x,Math.max(o.sunDir.y,.03),o.sunDir.z).normalize()):(G=Ui(Ni.moonIntensity,W)*(1-Gn(-.12,0,W)),p.copy(Yp),le.set(o.moonDir.x,Math.max(o.moonDir.y,.03),o.moonDir.z).normalize()),o.keyLightColor.copy(p),o.keyLightIntensity=G;let J=1-Gn(0,.08,Math.abs(W)),ne=Ui(Ni.fillIntensity,W)*(1-.94*J);Z.set(-le.x,.55,-le.z).normalize(),o.fillLightIntensity=ne;let te=Ui(Ni.hemiIntensity,W);return o.hemiLightIntensity=te,T.uGolden.value=he,T.uStarAmount.value=P,T.uAurora.value=E,T.uCirrusAmount.value=Ui(Ni.cirrusAmount,W),_.uSunStrength.value=Ui(Ni.cloudSun,W),_.uMoonStrength.value=Ui(Ni.cloudMoon,W),_.uGolden.value=he,m.color.copy(o.fogColor),m.density=o.fogDensity,H.color.copy(p),H.intensity=G,se(H,le),L.color.copy(d),L.intensity=ne,L.position.copy(Li).addScaledVector(Z,200),L.target.position.copy(Li),L.target.updateMatrixWorld(),V.color.copy(u),V.groundColor.copy(f),V.intensity=te,O.material&&(O.material.color.copy(x),O.material.opacity=Ui(Ni.wispOpacity,W)),W}function B(ce,W){T.uTime.value=ce,_.uTime.value=ce;let Q=S.clusters;for(let fe=0;fe<Me;fe++){let he=Q[fe],P=he.angle+ce*he.omega,E=Math.cos(P)*he.radius,G=Math.sin(P)*he.radius;for(let J=he.start;J<he.end;J++){let ne=J*16;R[ne+12]=E+S.localX[J],R[ne+14]=G+S.localZ[J]}}Me>0&&(w.instanceMatrix.needsUpdate=!0);for(let fe=0;fe<ye;fe++){let he=O.list[fe],P=he.angle+ce*he.omega;he.sprite.position.set(Math.cos(P)*he.radius,he.y+Math.sin(ce*.12+he.phase)*1.6,Math.sin(P)*he.radius)}W>0&&(de+=W)}function $(){if(Math.abs(g.r-ve)+Math.abs(g.g-U)+Math.abs(g.b-X)<.004)return;ve=g.r,U=g.g,X=g.b;let ce=g.r,W=g.g,Q=g.b;for(let fe=0;fe<S.instanceCount;fe++){let he=S.shade[fe],P=fe*3;N[P]=ce*he,N[P+1]=W*he,N[P+2]=Q*he}w.instanceColor.needsUpdate=!0}function ee(ce,W,Q,fe){let he=Number.isFinite(ce)?Nt(ce,0,.25):0,P=Number.isFinite(W)?W:de,E=Number.isFinite(Q)?(Q%24+24)%24:o.hour;if(vt(E),fe&&fe.position){let G=fe.position;Number.isFinite(G.x)&&Number.isFinite(G.y)&&Number.isFinite(G.z)&&ze.set(G.x,G.y,G.z),fe.parent&&fe.parent.isScene&&fe.parent.fog!==m&&(fe.parent.fog=m)}y.position.copy(ze),I.position.set(ze.x,zn.cloudSeaY,ze.z),B(P,he),$()}function pe(){z(s.shadowMapSize),Ae(I_(s.density),L_(s.density)),b.defines.CS_OCTAVES!==s.cloudOctaves&&(b.defines.CS_OCTAVES=s.cloudOctaves,b.needsUpdate=!0),M.defines.SKY_DETAIL!==s.skyDetail&&(M.defines.SKY_DETAIL=s.skyDetail,M.needsUpdate=!0)}function ie(ce){if(ce==null)return;let W=typeof ce=="string"?{tier:ce}:ce,Q=tf[W.tier]?W.tier:s.tier;s=qp({tier:Q,density:W.density,shadowMapSize:W.shadowMapSize}),pe(),$()}return pe(),ee(0,0,zn.startHour),{group:t,update:ee,state:o,setQuality:ie,fog:m,sky:y,cloudSea:I,cloudBanks:w,wisps:O,lights:{key:H,fill:L,hemi:V},getQuality:()=>({...s,clusters:Me,wisps:ye})}}var jc=512,uo=jc,va=10,Qp=(1<<va)-1;function xr(i,e,t){return i+uo<<va*2|e+uo<<va|t+uo}var ks=new We;function D_(i,e){return Array.isArray(i)?(e[0]=i[0],e[1]=i[1],e[2]=i[2]):i&&typeof i=="object"&&i.isColor?(e[0]=i.r,e[1]=i.g,e[2]=i.b):(ks.set(i),e[0]=ks.r,e[1]=ks.g,e[2]=ks.b),e}function zt(i,e=1){return ks.set(i),[ks.r*e,ks.g*e,ks.b*e]}function N_(i,e,t){let n=Math.imul(i|0,374761393)^Math.imul(e|0,668265263)^Math.imul(t|0,2147483647);return n=Math.imul(n^n>>>13,1274126177),n^=n>>>16,(n>>>0)/4294967296}var U_=[{n:[1,0,0],u:[0,1,0],v:[0,0,1],shade:.92},{n:[-1,0,0],u:[0,0,1],v:[0,1,0],shade:.84},{n:[0,1,0],u:[0,0,1],v:[1,0,0],shade:1},{n:[0,-1,0],u:[1,0,0],v:[0,0,1],shade:.62},{n:[0,0,1],u:[1,0,0],v:[0,1,0],shade:.9},{n:[0,0,-1],u:[0,1,0],v:[1,0,0],shade:.8}],$p=[[-1,-1],[1,-1],[1,1],[-1,1]],Qc=class{constructor(e,t){this.world=e,this.name=t,this.cells=new Map}set(e,t,n,s){if(e=Math.round(e),t=Math.round(t),n=Math.round(n),Math.abs(e)>=jc||Math.abs(t)>=jc||Math.abs(n)>=jc)return this;let r=D_(s,[0,0,0]);return this.cells.set(xr(e,t,n),r),this}setIfEmpty(e,t,n,s){return e=Math.round(e),t=Math.round(t),n=Math.round(n),this.cells.has(xr(e,t,n))||this.set(e,t,n,s),this}has(e,t,n){return this.cells.has(xr(e,t,n))}get(e,t,n){return this.cells.get(xr(e,t,n))}remove(e,t,n){return this.cells.delete(xr(e,t,n)),this}box(e,t,n,s,r,o,a){if(e=Math.round(e),t=Math.round(t),n=Math.round(n),s=Math.round(s),r=Math.round(r),o=Math.round(o),s<=0||r<=0||o<=0)return this;for(let l=t;l<t+r;l++)for(let c=n;c<n+o;c++)for(let h=e;h<e+s;h++)this.set(h,l,c,typeof a=="function"?a(h,l,c):a);return this}frame(e,t,n,s,r,o,a){for(let l=t;l<t+r;l++)for(let c=n;c<n+o;c++)for(let h=e;h<e+s;h++)(h===e||h===e+s-1||c===n||c===n+o-1||l===t||l===t+r-1)&&this.set(h,l,c,typeof a=="function"?a(h,l,c):a);return this}cylinder(e,t,n,s,r,o){let a=s*s,l=Math.floor(e-s),c=Math.ceil(e+s),h=Math.floor(n-s),u=Math.ceil(n+s);for(let f=Math.round(t);f<Math.round(t)+Math.round(r);f++)for(let d=h;d<=u;d++)for(let x=l;x<=c;x++){let g=x+.5-e,p=d+.5-n;g*g+p*p<=a&&this.set(x,f,d,typeof o=="function"?o(x,f,d):o)}return this}sphere(e,t,n,s,r){let o=s*s;for(let a=Math.floor(t-s);a<=Math.ceil(t+s);a++)for(let l=Math.floor(n-s);l<=Math.ceil(n+s);l++)for(let c=Math.floor(e-s);c<=Math.ceil(e+s);c++){let h=c+.5-e,u=a+.5-t,f=l+.5-n;h*h+u*u+f*f<=o&&this.set(c,a,l,typeof r=="function"?r(c,a,l):r)}return this}},$c=class{constructor(){this.layers=new Map}layer(e="solid"){let t=this.layers.get(e);return t||(t=new Qc(this,e),this.layers.set(e,t)),t}set(e,t,n,s,r){return this.layer(e).set(t,n,s,r),this}box(e,t,n,s,r,o,a,l){return this.layer(e).box(t,n,s,r,o,a,l),this}totalVoxels(){let e=0;for(let t of this.layers.values())e+=t.cells.size;return e}},eh={solid:{material:"standard",roughness:.82,metalness:.02,variation:.055,faceShade:.13,ao:.62},gloss:{material:"standard",roughness:.32,metalness:.48,variation:.035,faceShade:.1,ao:.38},windows:{material:"basic",toneMapped:!1,variation:.04,faceShade:0,ao:0},glow:{material:"basic",toneMapped:!1,variation:.02,faceShade:0,ao:0},water:{material:"physical",roughness:.12,metalness:0,transparent:!0,opacity:.72,variation:.02,faceShade:.08,ao:.2,depthWrite:!1}};function sf(i,e,t,n){return i.has(xr(e,t,n))}function em(i,e=eh){let t=new Ht,n={};for(let[s,r]of i.layers){let o=e[s];if(!o||r.cells.size===0)continue;let a=tm(r,o,s);a.name=`voxels:${s}`,t.add(a),n[s]=a}return{group:t,meshes:n}}function tm(i,e,t="voxel"){let n=i.cells,s=[],r=[],o=[],a=[],l=e.variation??0,c=e.ao??0,h=e.faceShade??0,u=c>0;for(let[g,p]of n){let m=(g&Qp)-uo,T=(g>>>va&Qp)-uo,M=(g>>>va*2)-uo,y=l>0?1+(N_(M,T,m)-.5)*2*l:1;for(let _=0;_<6;_++){let b=U_[_],A=M+b.n[0],I=T+b.n[1],S=m+b.n[2];if(n.has(xr(A,I,S)))continue;let w=b.u[0],R=b.u[1],N=b.u[2],O=b.v[0],H=b.v[1],L=b.v[2],V=M+.5+b.n[0]*.5,le=T+.5+b.n[1]*.5,Z=m+.5+b.n[2]*.5,Ee=1-h+h*b.shade,Ce=s.length/3;for(let ze=0;ze<4;ze++){let Me=$p[ze][0],ye=$p[ze][1];s.push(V+(w*Me+O*ye)*.5,le+(R*Me+H*ye)*.5,Z+(N*Me+L*ye)*.5),r.push(b.n[0],b.n[1],b.n[2]);let de=1;if(u){let U=sf(n,A+w*Me,I+R*Me,S+N*Me)?1:0,X=sf(n,A+O*ye,I+H*ye,S+L*ye)?1:0,se=sf(n,A+w*Me+O*ye,I+R*Me+H*ye,S+N*Me+L*ye)?1:0,z=U&&X?0:3-(U+X+se);de=1-c*(1-z/3)*.78}let ve=y*Ee*de;o.push(p[0]*ve,p[1]*ve,p[2]*ve)}a.push(Ce,Ce+1,Ce+2,Ce,Ce+2,Ce+3)}}let f=new Kt;f.setAttribute("position",new Dt(s,3)),f.setAttribute("normal",new Dt(r,3)),f.setAttribute("color",new Dt(o,3)),f.setIndex(a),f.computeBoundingSphere(),f.computeBoundingBox();let d;e.materialInstance?d=e.materialInstance:e.material==="basic"?d=new Lt({vertexColors:!0,toneMapped:e.toneMapped??!1}):e.material==="physical"?d=new na({vertexColors:!0,roughness:e.roughness??.3,metalness:e.metalness??0,transparent:e.transparent??!1,opacity:e.opacity??1,depthWrite:e.depthWrite??!0,clearcoat:e.clearcoat??.6,clearcoatRoughness:e.clearcoatRoughness??.2}):(d=new Vn({vertexColors:!0,roughness:e.roughness??.8,metalness:e.metalness??0,emissive:e.emissive??0,emissiveIntensity:e.emissiveIntensity??0}),e.transparent&&(d.transparent=!0,d.opacity=e.opacity??1,d.depthWrite=e.depthWrite??!0)),d.name=e.materialName||`voxel-${t}`;let x=new ut(f,d);return x.name=t,x.castShadow=e.castShadow??(e.material!=="basic"&&t!=="water"),x.receiveShadow=e.receiveShadow??e.material!=="basic",x.matrixAutoUpdate=!1,x.updateMatrix(),x}function Wi(i,e=eh.solid,t="voxel-object"){let n=new Qc(null,t);return i(n),tm(n,e,t)}var Gs=new We;function Ze(i){return Gs.set(i),[Gs.r,Gs.g,Gs.b]}var v={cream:Ze("#f3e3c4"),cream2:Ze("#ead1a4"),cream3:Ze("#fbf0da"),sand:Ze("#d9b787"),sand2:Ze("#c49d6e"),sand3:Ze("#e8cda1"),terracotta:Ze("#c96a44"),terra2:Ze("#a94f33"),terra3:Ze("#e08a5c"),brick:Ze("#a9503a"),brick2:Ze("#86392c"),brick3:Ze("#c56245"),teal:Ze("#2f908b"),teal2:Ze("#1f6b70"),teal3:Ze("#4bb6a8"),tealDeep:Ze("#174c5b"),copper:Ze("#b9643c"),copper2:Ze("#8f4a2f"),patina:Ze("#59a68f"),patina2:Ze("#3f8272"),brass:Ze("#d9a84a"),brass2:Ze("#a97b31"),gold:Ze("#f3c65e"),indigo:Ze("#2c3060"),indigo2:Ze("#1c2046"),indigo3:Ze("#3c4278"),iron:Ze("#3a4054"),iron2:Ze("#262b3a"),steel:Ze("#6a728c"),slate:Ze("#454c6e"),wood:Ze("#8b5a3a"),wood2:Ze("#6a422a"),wood3:Ze("#a9714a"),door:Ze("#4a3226"),glassWhite:Ze("#d6edf2"),glassBlue:Ze("#9fd2e0"),grassA:Ze("#7cae4f"),grassB:Ze("#679c44"),grassC:Ze("#8dbe5c"),grassD:Ze("#54873c"),moss:Ze("#4a7c3a"),lawn:Ze("#7fb254"),flower1:Ze("#f2d05a"),flower2:Ze("#f08fa8"),flower3:Ze("#f6f0e0"),flower4:Ze("#c38bf0"),flower5:Ze("#ff9f6a"),leafA:Ze("#4f9a48"),leafB:Ze("#3f8a45"),leafC:Ze("#65b055"),leafD:Ze("#2f6e3f"),blossomA:Ze("#f4a8c2"),blossomB:Ze("#ffd2de"),blossomC:Ze("#dd7fa4"),trunk:Ze("#6f4d37"),trunk2:Ze("#573a2a"),dirtA:Ze("#7d5a42"),dirtB:Ze("#664838"),rockA:Ze("#8f6f52"),rockB:Ze("#7a5a44"),rockC:Ze("#64483a"),rockD:Ze("#523c46"),rockV1:Ze("#473a6a"),rockV2:Ze("#38305e"),rockV3:Ze("#2b2854"),rockV4:Ze("#22214a"),paveA:Ze("#dccdb0"),paveB:Ze("#c9b696"),paveC:Ze("#b7a184"),plazaA:Ze("#e7d8b8"),plazaB:Ze("#cdbb98"),cobble:Ze("#9c9089"),stoneW:Ze("#b9b0a2"),stoneD:Ze("#93897c"),ash:Ze("#5b5560"),ash2:Ze("#464150"),basalt:Ze("#3c3a48"),emberRock:Ze("#7a4a3a"),waterA:Ze("#3a93b4"),waterB:Ze("#2d7d9e"),waterDeep:Ze("#24617f")},rf=[v.flower1,v.flower2,v.flower3,v.flower4,v.flower5],Hs=[zt("#ffbf66",1.4),zt("#ffd98f",1.28),zt("#ffe9c4",1.18),zt("#ffb054",1.42)],po=[zt("#8fdcff",1.12),zt("#b6ecff",1.05),zt("#7fd0ff",1.15)],tt={cyan:zt("#58e6ff",1.9),amber:zt("#ffb454",1.9),mint:zt("#7ef0c0",1.6),coral:zt("#ff7a6b",1.8),violet:zt("#a78bfa",1.7),forge:zt("#ff8a3c",2.15),ember:zt("#ffd27a",2.25),white:zt("#fff3d6",2),beacon:zt("#ffd98a",2.4),star:zt("#cfe4ff",1.8),crystal:zt("#7fe8ff",1.6),crystalV:zt("#c39bff",1.6)},F_={solid:{material:"standard",roughness:.86,metalness:.02,variation:.06,faceShade:.13,ao:.62,castShadow:!0,receiveShadow:!0},gloss:{material:"standard",roughness:.3,metalness:.52,variation:.035,faceShade:.1,ao:.38,castShadow:!0,receiveShadow:!0},windows:{material:"basic",toneMapped:!1,variation:.05,faceShade:0,ao:0,castShadow:!1,receiveShadow:!1},glow:{material:"basic",toneMapped:!1,variation:.03,faceShade:0,ao:0,castShadow:!1,receiveShadow:!1},water:{...eh.water,roughness:.1,opacity:.8,clearcoat:.9,clearcoatRoughness:.08,castShadow:!1,receiveShadow:!1},glass:{material:"physical",roughness:.08,metalness:.1,transparent:!0,opacity:.34,depthWrite:!1,clearcoat:1,clearcoatRoughness:.06,variation:.02,faceShade:.1,ao:.1,castShadow:!1,receiveShadow:!1}},am={material:"standard",roughness:.5,metalness:.34,variation:.05,faceShade:.14,ao:.5};function Ut(i,e){return(i+512)*1024+(e+512)}function O_(i){let e=i||{};return{tier:e.tier||"high",density:typeof e.density=="number"?Nt(e.density,.2,1.5):1,shadowMapSize:e.shadowMapSize||2048,maxPixelRatio:e.maxPixelRatio||2}}function Vs(i,e,t,n,s){return i[Math.floor(at(e,t,n,s)*i.length)%i.length]}var mo={A:["010","101","111","101","101"],B:["110","101","110","101","110"],C:["011","100","100","100","011"],D:["110","101","101","101","110"],E:["111","100","110","100","111"],F:["111","100","110","100","100"],G:["011","100","101","101","011"],H:["101","101","111","101","101"],I:["111","010","010","010","111"],K:["101","101","110","101","101"],L:["100","100","100","100","111"],M:["101","111","111","101","101"],N:["101","111","111","111","101"],O:["010","101","101","101","010"],P:["110","101","110","100","100"],R:["110","101","110","101","101"],S:["011","100","010","001","110"],T:["111","010","010","010","010"],U:["101","101","101","101","111"],V:["101","101","101","101","010"],W:["101","101","111","111","101"],Y:["101","101","010","010","010"]," ":["000","000","000","000","000"]},ih=[{id:"crown-harbor",from:"crown",to:"harbor",x0:-29,x1:-47,zc:11,top0:26,top1:18,style:"stone",lantern:tt.amber,archBase:10,deckColor:v.paveA},{id:"crown-verdant",from:"crown",to:"verdant",x0:28,x1:43,zc:-11,top0:26,top1:22,style:"stone",lantern:tt.cyan,archBase:13,deckColor:v.paveA}];function uf(i,e,t=2){for(let n of ih){let s=Math.min(n.x0,n.x1)-t,r=Math.max(n.x0,n.x1)+t,o=n.zc-1-t,a=n.zc+1+t;if(i>=s&&i<=r&&e>=o&&e<=a)return!0}return!1}function z_(i){let e=new Set,t=(n,s)=>{let r=Math.floor(n),o=Math.floor(s);for(let a=-2;a<=2;a++)for(let l=-2;l<=2;l++){let c=r+a,h=o+l;Math.hypot((c+.5-i.x)/i.rx,(h+.5-i.z)/i.rz)<=1.06&&e.add(Ut(c,h))}};for(let n of Object.values(En))for(let s of Xc(n.id))Math.hypot((s.x-i.x)/i.rx,(s.z-i.z)/i.rz)<=1&&t(s.x,s.z);for(let n of gs)Math.hypot((n.anchor[0]-i.x)/i.rx,(n.anchor[2]-i.z)/i.rz)<=1&&t(n.anchor[0],n.anchor[2]);return e}function B_(i){let e=new Map,t=z_(i),n=Math.floor(i.x-i.rx*1.1)-1,s=Math.ceil(i.x+i.rx*1.1)+1,r=Math.floor(i.z-i.rz*1.1)-1,o=Math.ceil(i.z+i.rz*1.1)+1;for(let l=n;l<=s;l++)for(let c=r;c<=o;c++){let h=l+.5-i.x,u=c+.5-i.z,f=Math.hypot(h/i.rx,u/i.rz);if(f>1.16)continue;let d=Ut(l,c),x=i.top-(i.rim||0);if(t.has(d)){e.set(d,{x:l,z:c,d:f,top:f>.9?x:i.top});continue}let g=Math.atan2(u/i.rz,h/i.rx),p=mr(Math.cos(g)*1.6+i.seed*.031,Math.sin(g)*1.6-i.seed*.017,i.seed,3),m=mr(l*.14+i.seed*.13,c*.14+i.seed*.07,i.seed+17,3),T=qc(l*.42+i.seed,c*.42,i.seed+53),M=.935+(p-.5)*.15+(m-.5)*.085+(T-.5)*.04;f>.9&&f>M||e.set(d,{x:l,z:c,d:f,top:f>.9?x:i.top})}let a=i.id==="crown"?Bn.crownTowerMaxTop:i.priority>=8?Bn.outerIslandMaxTop:Bn.satelliteMaxTop;return{isl:i,id:i.id,cells:e,occ:new Set,limitTop:a,buildings:[],trees:[],props:[],water:[]}}function sn(i,e,t,n,s){for(let r=e;r<=n;r++)for(let o=t;o<=s;o++)i.occ.add(Ut(r,o))}function qi(i,e,t,n,s){for(let r=e;r<=n;r++)for(let o=t;o<=s;o++)if(i.occ.has(Ut(r,o)))return!1;return!0}function xs(i,e,t,n,s,r=0){for(let o=e-r;o<=n+r;o++)for(let a=t-r;a<=s+r;a++){let l=i.cells.get(Ut(o,a));if(!l||l.top!==i.isl.top)return!1}return!0}function k_(i,e,t,n,s,r={}){let o=r.eave??1,a=r.flatPad??o,l=r.clearPad??1.2,c=e+n/2,h=t+s/2,u=r.radius??Math.hypot(n,s)/2+l;return!(!xs(i,e,t,e+n-1,t+s-1,a)||!qi(i,e-o,t-o,e+n-1+o,t+s-1+o)||!Ii(c,h,u,4.5,1.5))}function of(i,e,t,n){return mr(e*.27+i.seed*.11,t*.27-i.seed*.05,i.seed+61,2)>.58&&n<.66?rf[Math.floor(at(e,5,t,i.seed+3)*rf.length)%rf.length]:null}function H_(i,e,t,n){let s=at(e,11,t,i.seed),r=mr(e*.16+i.seed*.05,t*.16-i.seed*.03,i.seed+13,3),o=e+.5-i.x,a=t+.5-i.z,l=Math.hypot(o,a),c=i.style;if(c==="crown"){if(l<12.9){let g=Math.atan2(a,o),p=Math.floor((g+Math.PI)/(Math.PI/14))%2;return l<11.55?p?v.plazaA:v.plazaB:p?v.cream3:v.paveB}let f=Math.abs(o),d=Math.abs(a);if((f<2.1||d<2.1)&&l>12.9)return s<.2?v.paveB:v.paveA;let x=of(i,e,t,s);return x||(r>.63?s<.55?v.grassC:v.grassA:r<.36?s<.5?v.grassD:v.grassB:s<.3?v.grassA:s<.62?v.grassB:v.grassC)}if(c==="harbor")return n>.82&&r>.52?s<.5?v.grassB:v.dirtA:s<.28?v.paveB:s<.62?v.cobble:v.stoneW;if(c==="aster")return r>.58?s<.5?v.grassD:v.grassB:s<.4?v.stoneW:s<.75?v.paveB:v.stoneD;if(c==="verdant"){let f=of(i,e,t,s);return f||(r>.62?s<.5?v.grassC:v.lawn:r<.38?s<.5?v.grassD:v.moss:s<.34?v.grassA:s<.66?v.grassB:v.grassC)}if(c==="ember")return n>.84?s<.5?v.dirtA:v.emberRock:s<.3?v.ash:s<.55?v.basalt:s<.72?v.ash2:v.cobble;let h=of(i,e,t,s);return h||(Math.hypot(o,a)<Math.min(i.rx,i.rz)*.52?s<.5?v.paveA:v.cobble:r>.6?s<.5?v.grassC:v.grassA:s<.34?v.grassA:s<.66?v.grassB:v.grassD)}function V_(i,e,t,n,s,r){let o=s-1-n,a=qc(e*.21+i.seed*.07,n*.55+t*.21,i.seed+91);if(o<=2)return i.style==="harbor"||i.style==="aster"?e+t+n&1?v.stoneD:v.sand2:i.style==="ember"?e+n+t&1?v.rockD:v.dirtB:e+t+n&1?v.dirtA:v.dirtB;let l=Math.floor((n+a*4)/3)&1,c=o+a*5;return c<9?l?v.rockA:v.rockB:c<16?l?v.rockC:v.rockD:c<25?l?v.rockV1:v.rockV2:l?v.rockV3:v.rockV4}function G_(i,e){let t=e.isl,n=i.L.solid,s=e.cells;for(let r of s.values()){let o=Math.pow(Math.max(0,1-Math.pow(Math.min(1,r.d),2.15)),.62),a=mr(r.x*.19+t.seed*.11,r.z*.19-t.seed*.07,t.seed+31,3),l=mr(r.x*.52+t.seed,r.z*.52,t.seed+71,2),c=o*t.depth*(.66+.5*a)+2+l*2.4;r.d>.94&&(c=Math.min(c,5+l*3.2));let h=Math.max(1,Math.floor(c));r.bottom=Math.max(r.top-1-h,r.top-t.depth-8),r.edgeCol=!1}for(let r of s.values())for(let[o,a]of[[1,0],[-1,0],[0,1],[0,-1]])if(!s.has(Ut(r.x+o,r.z+a))){r.edgeCol=!0,r.outDx=o,r.outDz=a;break}for(let r of s.values()){let o=r.top-1,a=r.bottom;for(let[h,u]of[[1,0],[-1,0],[0,1],[0,-1]]){let f=s.get(Ut(r.x+h,r.z+u));f&&f.bottom>a&&(a=f.bottom)}let l=r.edgeCol?o:Math.max(r.bottom+1,a+1),c=H_(t,r.x,r.z,r.d);for(let h=r.bottom;h<=o;h++)(r.edgeCol||h>=o-1||h<=l)&&n.set(r.x,h,r.z,h===o?c:V_(t,r.x,r.z,h,r.top,r.bottom))}}function W_(i,e,t){let{isl:n,cells:s}=e,r=Math.max(2,Math.round((n.rx+n.rz)*.15*i.density));for(let o=0;o<r;o++){let a=t()*Math.PI*2,l=.18+t()*.62,c=Math.round(n.x+Math.cos(a)*n.rx*l),h=Math.round(n.z+Math.sin(a)*n.rz*l),u=s.get(Ut(c,h));if(!u||u.bottom===void 0||uf(c,h,3))continue;let f=t()<.6?tt.crystal:tt.crystalV,d=2+Math.floor(t()*3);for(let x=0;x<d;x++){let g=x===0?0:Math.round((t()-.5)*2),p=x===0?0:Math.round((t()-.5)*2),m=x===0?1:1+Math.floor(t()*2),T=s.get(Ut(c+g,h+p));T&&i.L.glow.set(c+g,T.bottom-m,h+p,t()<.55?f:tt.cyan)}}}function X_(i,e){let{isl:t}=e;for(let n of e.cells.values()){if(!n.edgeCol)continue;let s=at(n.x,21,n.z,t.seed+5);if(s>.17*i.density||uf(n.x,n.z,3))continue;let r=2+Math.floor(at(n.x,33,n.z,t.seed)*5),o=n.x+n.outDx,a=n.z+n.outDz,l=s<.045;for(let c=0;c<r;c++){let h=n.top-2-c;i.L.solid.set(o,h,a,l?c%2?v.trunk:v.trunk2:c%2?v.leafD:v.leafB)}}}function Y_(i,e,t){let{isl:n}=e,s=Math.max(1,Math.round((3+t()*3)*Math.min(1,i.density+.15)));for(let r=0;r<s;r++){let o=t()*Math.PI*2,a=1.14+t()*.28,l=n.x+Math.cos(o)*n.rx*a,c=n.z+Math.sin(o)*n.rz*a,h=n.top-4-t()*Math.min(14,n.depth*.5);if(Bs(l,c).distance<9||Yc(l,c)<14||uf(Math.round(l),Math.round(c),7))continue;let u=!1;for(let y of Gi)if(y!==n&&Math.hypot((l-y.x)/y.rx,(c-y.z)/y.rz)<1.25){u=!0;break}if(u)continue;let f=1.2+t()*1.7,d=Math.floor(l-f),x=Math.ceil(l+f),g=Math.floor(c-f),p=Math.ceil(c+f),m=Math.floor(h-f*.8),T=Math.ceil(h+f*.45),M=n.seed+r*37;for(let y=m;y<=T;y++)for(let _=d;_<=x;_++)for(let b=g;b<=p;b++){let A=(_+.5-l)/f,I=(y+.5-h)/(f*.78),S=(b+.5-c)/f;if(A*A+I*I+S*S>1)continue;let w=(y+.5-h)/(f*.78),R=at(_,3,b,M+7)<.4?v.rockB:v.rockA;w>.3&&at(_,y,b,M)<.55&&(R=v.moss),at(_,y+9,b,M+13)<.1&&(R=tt.crystal),i.L.solid.set(_,y,b,R)}}}function q_(i,e,t,n=0){switch(i.type){case"flat":return 1+n;case"gable":{let r=(i.ridge?i.ridge==="x":e>=t)?t:e;return Math.floor((r-1)/2)+2+n}case"hip":return Math.floor((Math.min(e,t)-1)/2)+2+n;case"dome":return Math.ceil(Math.min(e,t)/2)+2+n;case"step":return 5+n;default:return 2+n}}function ni(i,e,t,n,s,r,o){let a=s*s,l=Math.floor(e-s),c=Math.ceil(e+s),h=Math.floor(t-s),u=Math.ceil(t+s);for(let f=l;f<=c;f++)for(let d=h;d<=u;d++){let x=f+.5-e,g=d+.5-t;x*x+g*g>a||o&&!o(f,n,d)||i.set(f,n,d,typeof r=="function"?r(f,n,d):r)}}function af(i,e,t,n,s,r,o,a,l){let c=Math.floor(e-s),h=Math.ceil(e+s),u=Math.floor(t-r),f=Math.ceil(t+r),d=Math.floor(n-o),x=Math.ceil(n+o),g=1/s,p=1/r,m=1/o;for(let T=u;T<=f;T++)for(let M=c;M<=h;M++)for(let y=d;y<=x;y++){let _=(M+.5-e)*g,b=(T+.5-t)*p,A=(y+.5-n)*m,I=_*_+b*b+A*A;I>1||I>.7&&at(M,T,y,l)<.24||i.set(M,T,y,a[Math.floor(at(M,T,y,l+7)*a.length)%a.length])}}function Wn(i,e,t){let n=i.L.solid,s=i.L.gloss,r=i.L.windows,o=i.L.glow,a=e.isl,{x0:l,z0:c,w:h,d:u}=t,f=t.eave??1;if(!k_(e,l,c,h,u,{eave:f,flatPad:t.flatPad??t.eave??1,clearPad:t.clearPad??1.4,radius:t.radius}))return null;let d=t.baseY??a.top,x=t.wall||[v.cream,v.cream2],g=t.trim||v.sand2,p=t.roof||{type:"flat",color:v.teal,alt:v.teal2},m=p.glazed===!1?n:s,T=t.winCols||Hs,M=t.coolChance??.07,y=t.floorH??3,_=t.seed??a.seed+l*31+c*17+h*13+u*5,b=t.limitTop??e.limitTop,A=q_(p,h,u,t.roofExtra??0),I=Math.min(t.wallH,b-d-A);I=Math.max(3,I);let S=t.door??null,w=t.doorW??(h>=7||u>=7?3:1),N=Math.floor(((S==="n"||S==="s"?h:u)-w)/2),O=N-1,H=N+w,L=d+I;for(let Me=d;Me<L;Me++){let ye=Me-d,de=ye%y,ve=t.neon&&ye===I-2;for(let U=l;U<l+h;U++)for(let X=c;X<c+u;X++){let se=U===l,z=U===l+h-1,Ae=X===c,Ve=X===c+u-1;if(!se&&!z&&!Ae&&!Ve)continue;let vt=(se||z)&&(Ae||Ve);if(S&&ye<=1){if(S==="s"&&Ve&&U>=l+N&&U<l+N+w){n.set(U,Me,X,v.door);continue}if(S==="n"&&Ae&&U>=l+N&&U<l+N+w){n.set(U,Me,X,v.door);continue}if(S==="e"&&z&&X>=c+N&&X<c+N+w){n.set(U,Me,X,v.door);continue}if(S==="w"&&se&&X>=c+N&&X<c+N+w){n.set(U,Me,X,v.door);continue}}if(S&&ye===2&&(S==="s"&&Ve||S==="n"&&Ae||S==="e"&&z||S==="w"&&se)&&(Ae||Ve?U-l:X-c)===N+(w>>1)){r.set(U,Me,X,Hs[0]);continue}if(vt){t.cornerNeon&&ye>=3&&ye<=I-4?o.set(U,Me,X,t.cornerNeon):n.set(U,Me,X,ye===0?t.base??g:ye===I-1?g:Vs(x,U,Me,X,_+3));continue}if(ye===I-1){n.set(U,Me,X,g);continue}if(ve){o.set(U,Me,X,t.neon.color);continue}let B=Ae||Ve?h:u,$=Ae||Ve?U-l:X-c,ee=$>0&&$<B-1&&$%2===1,pe=ee&&de===1&&ye>0;if(ee&&de===1&&ye===0&&(pe=!(S&&(S==="s"&&Ve||S==="n"&&Ae||S==="e"&&z||S==="w"&&se)&&$>=O&&$<=H)),pe){let ce=Vs(T,U,Me,X,_+71);at(U,Me,X,_+191)<M&&(ce=po[Math.floor(at(U,Me,X,_+5)*po.length)%po.length]),r.set(U,Me,X,ce);continue}let ie;ye===0&&de===0?ie=t.base??g:de===0?ie=g:ie=Vs(x,U,Me,X,_),n.set(U,Me,X,ie)}}let V=L-1,le=p.color||v.teal,Z=p.alt||v.teal2,Ee=(Me,ye,de)=>at(Me,ye,de,_+41)<.5?le:Z;if(p.type==="flat"){for(let Me=l;Me<l+h;Me++)for(let ye=c;ye<c+u;ye++)m.set(Me,L,ye,Ee(Me,L,ye));if(V=L,t.parapet!==!1){for(let Me=l;Me<l+h;Me++)for(let ye=c;ye<c+u;ye++)Me!==l&&Me!==l+h-1&&ye!==c&&ye!==c+u-1||n.set(Me,L+1,ye,t.parapetColor??g);V=L+1}}else if(p.type==="gable"){let Me=p.ridge?p.ridge==="x":h>=u,ye=Me?h:u,de=Me?u:h,ve=Math.floor((de-1)/2);for(let U=0;U<=ve;U++){let X=L+U,se=U,z=de-1-U;for(let Ae=0;Ae<ye;Ae++)for(let Ve=se;Ve<=z;Ve++){let vt=Me?l+Ae:l+Ve,B=Me?c+Ve:c+Ae,$=Ae===0||Ae===ye-1,ee=Ve===se||Ve===z;$&&U<ve?n.set(vt,X,B,Vs(x,vt,X,B,_+3)):m.set(vt,X,B,ee||U===ve?Z:Ee(vt,X,B))}V=X}if(p.eave!==!1)for(let U=1;U<ye-1;U++)for(let X of[-1,de]){let se=Me?l+U:l+X,z=Me?c+X:c+U;m.set(se,L,z,Z)}if(p.finial!==!1){let U=Me?l:l+Math.floor(h/2),X=Me?c+Math.floor(u/2):c,se=Me?l+h-1:U,z=Me?X:c+u-1;s.set(U,V+1,X,v.brass),s.set(se,V+1,z,v.brass),V+=1}}else if(p.type==="hip"){let Me=Math.floor((Math.min(h,u)-1)/2);for(let ye=0;ye<=Me;ye++){let de=L+ye,ve=l+ye,U=l+h-1-ye,X=c+ye,se=c+u-1-ye;if(ve>U||X>se)break;for(let z=ve;z<=U;z++)for(let Ae=X;Ae<=se;Ae++){let Ve=z===ve||z===U||Ae===X||Ae===se;m.set(z,de,Ae,Ve||ye===Me?Z:Ee(z,de,Ae))}V=de}if(p.finial!==!1){let ye=l+Math.floor((h-1)/2),de=c+Math.floor((u-1)/2);s.set(ye,V+1,de,v.brass),h%2===0&&s.set(ye+1,V+1,de,v.brass),u%2===0&&s.set(ye,V+1,de+1,v.brass),V+=1}}else if(p.type==="dome"){for(let se=l;se<l+h;se++)for(let z=c;z<c+u;z++)m.set(se,L,z,Z);V=L;let Me=l+h/2,ye=c+u/2,de=Math.min(h,u)/2-.35,ve=Math.ceil(de);for(let se=0;se<ve;se++){let z=Math.max(.62,Math.sqrt(Math.max(0,de*de-se*se))),Ae=L+1+se;ni(m,Me,ye,Ae,z,se%2?le:Z),V=Math.max(V,Ae)}let U=Math.floor(Me),X=Math.floor(ye);s.set(U,V+1,X,v.brass),o.set(U,V+2,X,p.finialGlow||tt.star),V+=2}else if(p.type==="step"){for(let U=l;U<l+h;U++)for(let X=c;X<c+u;X++)m.set(U,L,X,Z);V=L;let Me=l+1,ye=l+h-2,de=c+1,ve=c+u-2;if(ye>=Me&&ve>=de){for(let U=L+1;U<=L+2;U++){for(let X=Me;X<=ye;X++)for(let se=de;se<=ve;se++){if(!(X===Me||X===ye||se===de||se===ve))continue;let Ae=(X===Me||X===ye)&&(se===de||se===ve),Ve=se===de||se===ve?X-Me:se-de;U===L+1&&!Ae&&Ve%2===1?r.set(X,U,se,Hs[0]):n.set(X,U,se,Ae?g:Vs(x,X,U,se,_+3))}V=U}for(let U=Me;U<=ye;U++)for(let X=de;X<=ve;X++)m.set(U,L+3,X,Ee(U,L+3,X));V=L+3}}let Ce=V+1,ze={name:t.name||"building",x0:l,z0:c,w:h,d:u,top:Ce,eave:f,baseY:d};return e.buildings.push(ze),sn(e,l-f,c-f,l+h-1+f,c+u-1+f),{x0:l,z0:c,w:h,d:u,baseY:d,wallTop:L,wallH:I,topY:Ce,roof:p,roofLayer:m,seed:_,rec:ze,eave:f,cx:l+h/2,cz:c+u/2,roofDeck:L+1}}function lm(i,e,t,n,s,r=!1){let o=i.L.solid,a=i.L.gloss,l=t.wallTop+1;if(l+5>=e.limitTop)return;let c=r?1.7:1.3;for(let[h,u]of[[-1,-1],[1,-1],[-1,1],[1,1]])o.set(n+h,l,s+u,v.iron);ni(o,n+.5,s+.5,l+1,c,(h,u,f)=>at(h,u,f,7)<.5?v.wood:v.wood2),ni(o,n+.5,s+.5,l+2,c,(h,u,f)=>at(h,u,f,11)<.5?v.wood:v.wood3),ni(a,n+.5,s+.5,l+3,c-.4,v.copper),a.set(n,l+4,s,v.brass),t.rec.top=Math.max(t.rec.top,l+5)}function Ma(i,e,t,n,s,r,o=tt.coral,a=null){let l=i.L.solid,c=a??t.wallTop+1,h=Math.max(2,Math.min(r,e.limitTop-c-1));for(let u=0;u<h;u++)l.set(n,c+u,s,u%2?v.steel:v.iron);h>4&&(l.set(n+1,c+h-3,s,v.brass),l.set(n-1,c+h-3,s,v.brass),l.set(n,c+h-3,s+1,v.brass),l.set(n,c+h-3,s-1,v.brass)),i.L.glow.set(n,c+h,s,o),t.rec.top=Math.max(t.rec.top,c+h+1)}function lf(i,e,t,n,s,r,o){let a=i.L.solid,l=i.L.gloss,c=i.L.glow,h=t.roofLayer,u=t.wallTop,f=t.wallTop+1;if(f+3>=e.limitTop)return;let d=i.density;for(let x=n;x<=r;x++)for(let g=s;g<=o;g++){let p=at(x,5,g,t.seed+33),m=p<.5?v.grassB:p<.78?v.grassA:v.moss;t.roofLayer===l?l.set(x,u,g,m):a.set(x,u,g,m),p>.9&&d>.6?(a.set(x,f,g,v.leafB),a.set(x,f+1,g,p<.95?v.leafA:v.blossomA)):p>.76&&d>.55?a.set(x,f,g,p<.82?v.flower2:v.grassC):p<.09&&d>.65&&c.set(x,f,g,tt.amber)}t.rec.top=Math.max(t.rec.top,f+2)}function fo(i,e,t,n,s,r,o,a=!0){let l=i.L.solid,c=t.wallTop+1,h=Math.max(1,Math.min(r,e.limitTop-c-2));for(let u=0;u<h;u++)l.set(n,c+u,s,o[u%o.length]),u===0&&(l.set(n+1,c,s,o[0]),l.set(n,c,s+1,o[0]),l.set(n+1,c,s+1,o[0])),u===1&&(l.set(n+1,c+u,s,o[1%o.length]),l.set(n,c+u,s+1,o[1%o.length]),l.set(n+1,c+u,s+1,o[1%o.length]));l.set(n,c+h,s,v.brass2),l.set(n+1,c+h,s,v.brass2),t.rec.top=Math.max(t.rec.top,c+h+1),a&&i.dyn.smoke.push({x:n+1,y:c+h+1,z:s+.5,spread:.5,rise:7+r*.35,count:7})}function th(i,e,t,n,s,r,o,a=v.indigo2){let l=i.L.glow,c=i.L.solid,h=6,u=r.length*h-1,f=s-u+1;for(let d=0;d<r.length;d++){let x=mo[r[d]]||mo[" "];for(let g=0;g<5;g++)for(let p=0;p<3;p++){if(x[g][p]!=="1")continue;let m=f+(r.length-1-d)*h+(4-g),T=n+p,M,y;e==="s"||e==="n"?(M=T,y=t):(M=t,y=T),c.remove(M,m,y),i.L.windows.remove(M,m,y),l.set(M,m,y,o)}}}function Z_(i,e,t,n,s,r,o={}){let a=i.L.solid,l=i.L.glow,c=i.L.windows,h=r.length*4+1,u=t+h-1;for(let g=t;g<=u;g+=3)if(Bs(g,n).distance<6.5||Yc(g,n)<13)return!1;let f=o.board||[v.indigo2,v.indigo],d=o.layer==="windows"?c:l,x=o.color||tt.amber;for(let g=t;g<=u;g++)for(let p=s;p<s+7;p++)a.set(g,p,n,Vs(f,g,p,n,501)),a.set(g,p,n-1,Vs(f,g,p,n-1,503));for(let g=0;g<r.length;g++){let p=mo[r[g]]||mo[" "],m=t+1+g*4;for(let T=0;T<5;T++)for(let M=0;M<3;M++){if(p[T][M]!=="1")continue;let y=m+M,_=s+1+(4-T);a.remove(y,_,n),d.set(y,_,n,x)}}if(o.legs)for(let g of o.legs)for(let p=o.legGround;p<s;p++)i.L.windows.remove(g,p,n),i.L.glow.remove(g,p,n),a.set(g,p,n,v.iron);return sn(e,t,n-1,u,n+1),!0}function K_(i,e,t,n,s,r,o={}){let a=i.L.solid,l=i.L.glow,c=i.L.windows,h=r.length*4+1,u=n-(h-1);for(let g=n;g>=u;g-=3)if(Bs(t,g).distance<6.5||Yc(t,g)<13)return!1;let f=o.board||[v.indigo2,v.indigo],d=o.layer==="windows"?c:l,x=o.color||tt.amber;for(let g=u;g<=n;g++)for(let p=s;p<s+7;p++){let m=Vs(f,p,g,t,502);a.set(t,p,g,m),a.set(t+1,p,g,m)}for(let g=0;g<r.length;g++){let p=mo[r[g]]||mo[" "],m=u+1+g*4;for(let T=0;T<5;T++)for(let M=0;M<3;M++){if(p[T][M]!=="1")continue;let y=m+M,_=s+1+(4-T);a.remove(t,_,y),d.set(t,_,y,x)}}if(o.legs)for(let g of o.legs)for(let p=o.legGround;p<s;p++)i.L.windows.remove(t,p,g),i.L.glow.remove(t,p,g),a.set(t,p,g,v.iron);return sn(e,t-1,u,t+2,n),!0}function cm(i,e,t,n,s,r,o="glow"){let a=i.L[o],l=[[0,2],[0,1],[0,0],[0,-1],[0,-2],[-1,1],[1,1],[-2,0],[2,0],[-1,-1],[1,-1]];for(let[c,h]of l){let u=n+c,f=s+h,d=e==="s"||e==="n"?u:t,x=e==="s"||e==="n"?t:u;i.L.solid.remove(d,f,x),i.L.windows.remove(d,f,x),a.set(d,f,x,r)}}function ba(i,e=1){return Gs.set(i),new We(Gs.r*e,Gs.g*e,Gs.b*e)}function J_(i,e){let t=i.flagMats.get(e);if(t)return t;let n={amber:["#ffb454","#ff7a6b"],teal:["#58e6ff","#7ef0c0"],crimson:["#ff6b6b","#ffd27a"],violet:["#a78bfa","#ffb454"],cream:["#fff0cf","#ffb454"]},s=n[e]||n.amber;return t=new Bt({uniforms:{uTime:{value:0},uColorA:{value:ba(s[0],.9)},uColorB:{value:ba(s[1],.9)},uWidth:{value:1.7}},vertexShader:`
      uniform float uTime; uniform float uWidth;
      uniform vec3 uColorA; uniform vec3 uColorB;
      varying vec3 vColor;
      void main() {
        vec3 p = position;
        float k = clamp(p.x / uWidth, 0.0, 1.0);
        float w = sin(uTime * 4.2 + p.x * 3.4 + p.y * 1.6) * 0.22 + sin(uTime * 2.4 + p.x * 5.6) * 0.07;
        p.z += w * k * k;
        p.y += sin(uTime * 3.1 + p.x * 2.6) * 0.08 * k;
        vColor = mix(uColorA, uColorB, smoothstep(0.05, 0.95, k));
        gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
      }
    `,fragmentShader:`
      varying vec3 vColor;
      void main() {
        gl_FragColor = vec4(vColor, 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }
    `,side:_n}),t.name=`flag-${e}`,i.flagMats.set(e,t),i.flagMaterials.push(t),t}var nh=null;function j_(){return nh||(nh=new fn(1.7,1,8,3),nh.translate(.85,0,0)),nh}function Q_(i,e,t,n,s,r="amber"){let o=J_(i,r),a=new ut(j_(),o);return a.position.set(e+.5,t,n+.5),a.rotation.y=s,a.frustumCulled=!0,a.name=`flag-${r}`,i.dynGroup.add(a),i.dyn.flags.push(a),a}function gi(i,e,t,n,s,r,o,a){let l=i.L.solid,c=Math.min(r,e.limitTop-s-1);for(let h=0;h<c;h++)l.set(t,s+h,n,h===c-1?v.brass:v.iron);return c>=3&&(l.set(t+1,s,n,v.stoneD),l.set(t-1,s,n,v.stoneD),l.set(t,s,n+1,v.stoneD),l.set(t,s,n-1,v.stoneD)),Q_(i,t,s+c-.15,n,a,o),s+c}function $_(i,e){let t=i.L.solid,n=i.L.gloss,s=i.L.windows,r=i.L.glow,o=i.L.glass,a=26,l=(M,y)=>M>=3&&M<=5&&y>=-1&&y<=1,c=zt("#fff0cf",.92),h=zt("#ffb454",1.18),u=zt("#ffd27a",1.35);for(let M=a;M<=a+4;M++)for(let y=-8;y<8;y++)for(let _=-8;_<8;_++){let b=y+.5,A=_+.5,I=Math.hypot(b,A);if(I>10.45||y>=3&&y<=5&&_>=-1&&_<=1||M<=a+3&&y>=6&&y<=7&&_>=-1&&_<=1)continue;let S;M===a+4?(S=I>10?v.brass:Math.floor((Math.atan2(A,b)+Math.PI)/(Math.PI/12))&1?v.plazaA:v.plazaB,I<7.6&&(S=v.paveB)):M===a?S=v.stoneD:M===a+3?S=v.brass2:S=at(y,M>>1,_,1101)<.5?v.cream:v.cream2,t.set(y,M,_,S)}for(let M=-1;M<=1;M++)r.set(7,a+3,M,tt.cyan);t.remove(6,a+2,-2),r.set(6,a+2,-2,tt.amber),t.remove(6,a+2,2),r.set(6,a+2,2,tt.amber);for(let M=31;M<=39;M++)for(let y=-6;y<6;y++)for(let _=-6;_<6;_++){let b=y===-6||y===5,A=_===-6||_===5;if(!b&&!A||l(y,_))continue;let I=b&&A,S=M===31||M===39;if(I){n.set(y,M,_,S?v.brass:v.sand2);continue}if(S){t.set(y,M,_,v.sand2);continue}let w=A?y+6:_+6;if((M===33||M===36)&&w%2===1){s.set(y,M,_,Hs[(w+M)%Hs.length]);continue}if(w%4===0){t.set(y,M,_,v.sand3);continue}t.set(y,M,_,at(y,M>>1,_,1102)<.5?v.cream:v.cream2)}for(let M=40;M<=49;M++)for(let y=-5;y<5;y++)for(let _=-5;_<5;_++){let b=y===-5||y===4,A=_===-5||_===4;if(!b&&!A)continue;let I=y+.5,S=_+.5;if(I*I+S*S>6.3*6.3||l(y,_))continue;let w=Math.abs(I)>4.3&&Math.abs(S)>4.3,R=M===40||M===49;if(w){n.set(y,M,_,v.brass2);continue}if(R){t.set(y,M,_,v.sand2);continue}let N=A?y+5:_+5;if((M===42||M===45||M===48)&&N%2===1){s.set(y,M,_,Hs[(N*3+M)%Hs.length]);continue}t.set(y,M,_,at(y,M>>1,_,1103)<.5?v.cream:v.cream2)}ni(t,0,0,49,6.25,(M,y,_)=>M+_&1?v.sand2:v.sand3,(M,y,_)=>!l(M,_)),ni(n,0,0,50,7.05,(M,y,_)=>Math.hypot(M+.5,_+.5)>6.3?at(M,50,_,3)<.5?v.brass:v.brass2:M+_&1?v.paveA:v.paveB);for(let M=-8;M<8;M++)for(let y=-8;y<8;y++){let _=M+.5,b=y+.5,A=Math.hypot(_,b);if(A<6.4||A>7.12)continue;let S=Math.atan2(b,_)/(Math.PI/4);Math.abs(S-Math.round(S))<.16?(n.set(M,51,y,v.brass),n.set(M,52,y,v.brass)):o.set(M,51,y,v.glassBlue)}let f=58,d=3.55;for(let M=51;M<=66;M++)for(let y=-5;y<5;y++)for(let _=-5;_<5;_++){let b=y===-5||y===4,A=_===-5||_===4;if(!b&&!A)continue;let I=y+.5,S=_+.5;if(I*I+S*S>6.3*6.3)continue;let w=A?I:S,R=M+.5-f,N=Math.hypot(w,R);if(N<=d){let O;if(N<.75)O=u;else{let H=Math.atan2(w,R),L=Math.PI/6,V=Math.round(H/L)*L;N>=2.3&&N<=3.25&&Math.abs(H-V)<.135||N>=3.15?O=h:O=c}s.set(y,M,_,O);continue}if(N<=d+.68){n.set(y,M,_,v.brass2);continue}if(Math.abs(I)>4.3&&Math.abs(S)>4.3){n.set(y,M,_,v.brass2);continue}if(M===51||M===66){t.set(y,M,_,v.sand2);continue}if(Math.abs(w)<1.6&&(M===53||M===63)){r.set(y,M,_,tt.cyan);continue}if(Math.abs(w)<.62&&(M<=53||M>=63)){s.set(y,M,_,Hs[1]);continue}t.set(y,M,_,at(y,M>>1,_,1104)<.5?v.cream:v.cream2)}let x=[5.15,4.85,4.5,4.1,3.65,3.25,2.85,2.45,2.05,1.65,1.3,.95,.65];for(let M=0;M<x.length;M++){let y=67+M,_=x[M],b=_*_;for(let A=-6;A<6;A++)for(let I=-6;I<6;I++){let S=A+.5,w=I+.5;if(S*S+w*w>b)continue;let R=Math.abs(Math.abs(S)-Math.abs(w))<.55&&Math.hypot(S,w)>1.7,N=3.65*3.65;M===4&&((S+1)*(S+1)+w*w>N||(S-1)*(S-1)+w*w>N||S*S+(w+1)*(w+1)>N||S*S+(w-1)*(w-1)>N)?r.set(A,y,I,tt.cyan):R?n.set(A,y,I,v.brass):n.set(A,y,I,at(A,y,I,1105)<.45?v.teal:at(A,y,I,1106)<.5?v.teal2:v.teal3)}if(M<=6)for(let[A,I]of[[3,3],[-4,3],[3,-4],[-4,-4]])M<=4?n.set(A,y,I,M===4?v.brass:M%2?v.teal2:v.teal):M<=6&&r.set(A,y,I,tt.amber)}for(let M=80;M<=83;M++)for(let y=-2;y<=1;y++)for(let _=-2;_<=1;_++)y===-2||y===1||_===-2||_===1?(y===-2||y===1)&&(_===-2||_===1)||M===80||M===83?n.set(y,M,_,v.brass):o.set(y,M,_,v.glassBlue):M===80||M===83?n.set(y,M,_,v.brass2):r.set(y,M,_,tt.beacon);ni(n,0,0,84,2.45,(M,y,_)=>at(M,y,_,1107)<.5?v.teal:v.teal2),ni(n,0,0,85,1.5,v.teal2);for(let M of[-1,0])for(let y of[-1,0])n.set(M,86,y,v.iron),n.set(M,87,y,v.brass),r.set(M,88,y,tt.beacon);ff(i,0,89.2,0,"#ffd27a",.62,2.1,0);for(let M=26;M<=49;M++)for(let y=3;y<=5;y++)for(let _=-1;_<=1;_++){let b=(y===3||y===5)&&(_===-1||_===1);y===4&&_===0||(b?n.set(y,M,_,M%6===0?v.brass:v.brass2):M%6===0?n.set(y,M,_,v.brass2):o.set(y,M,_,v.glassBlue))}eM(i);let g=new Vn({color:2304072,roughness:.4,metalness:.55}),p=new an(.3,2,.16);p.translate(0,1,0);let m=new an(.2,2.9,.16);m.translate(0,1.45,0);let T=[{ry:0,pos:[0,58,5.17]},{ry:Math.PI/2,pos:[5.17,58,0]},{ry:Math.PI,pos:[0,58,-5.17]},{ry:-Math.PI/2,pos:[-5.17,58,0]}];for(let M of T){let y=new Ht;y.position.set(M.pos[0],M.pos[1],M.pos[2]),y.rotation.y=M.ry;let _=new ut(p,g);_.position.z=.12;let b=new ut(m,g);b.position.z=.24,y.add(_,b),i.dynGroup.add(y),i.dyn.hands.push({hour:_,minute:b})}gi(i,e,5,4,53,5,"amber",-Math.PI/4),gi(i,e,-5,5,53,5,"teal",-Math.PI*.75),gi(i,e,-6,-5,53,5,"amber",Math.PI*.75),gi(i,e,4,-6,53,5,"teal",Math.PI/4),sn(e,-9,-9,8,8),e.buildings.push({name:"Aurelia Spire",x0:-8,z0:-8,w:16,d:16,top:90,eave:1,baseY:26})}function eM(i){let e=new Ht,t=ba("#8fe9ff",1.5),n=new Lt({color:t.clone(),toneMapped:!1}),s=new ut(new an(.62,1.8,.62),n),r=new Vn({color:14264394,roughness:.35,metalness:.6}),o=new ut(new an(.74,.18,.74),r);o.position.y=.98,e.add(s,o),e.position.set(4.5,27.4,.5),i.dynGroup.add(e),i.dyn.cab=e,i.dyn.cabMat=n,i.dyn.cabBase=t}var cf=null;function ff(i,e,t,n,s,r=.55,o=2.2,a=0){cf||(cf=new ds(1,10,8));let l=ba(s,2.4),c=new Lt({color:l.clone(),toneMapped:!1}),h=new ut(cf,c);return h.position.set(e,t,n),h.scale.setScalar(r),h.name="beacon",i.dynGroup.add(h),i.dyn.beacons.push({material:c,base:l,speed:o,phase:a}),h}function tM(i){return i.dyn.beamMat||(i.dyn.beamMat=new Lt({color:ba("#ffe2a0",1.1),transparent:!0,opacity:.1,blending:Ti,depthWrite:!1,side:_n,toneMapped:!1})),i.dyn.beamMat}function hm(i,e,t,n,s=22,r=2.2){let o=tM(i),a=new Ht;a.position.set(e,t,n);let l=new fn(s,r),c=new ut(l,o);c.rotation.x=-Math.PI/2,c.position.x=s/2;let h=new ut(l,o);h.rotation.x=-Math.PI/2,h.position.x=-s/2,a.add(c,h),i.dynGroup.add(a),i.dyn.beams.push({group:a,speed:.75+i.dyn.beams.length*.18,phase:i.dyn.beams.length})}function nM(i,e,t,n,s=1){i.dyn.radarMat||(i.dyn.radarMat=new Vn({color:10134456,roughness:.4,metalness:.6}));let r=new Ht;r.position.set(e,t,n);let o=new ut(new an(1.9*s,.16,.22),i.dyn.radarMat);o.position.y=.64;let a=new ut(new an(.16,.7,.16),i.dyn.radarMat);a.position.y=.34;let l=new ut(new an(.9*s,.55,.14),i.dyn.radarMat);l.position.set(.3,.86,.12),r.add(a,o,l),i.dynGroup.add(r),i.dyn.rotors.push({child:r,axis:"y",speed:.9,phase:0})}function iM(i,e,t,n){let s=Wi(o=>{let a=[v.wood,v.wood2],l=[v.cream,v.cream3];for(let c=0;c<4;c++)for(let h=1;h<=5;h++)for(let u=-1;u<=1;u++){let f,d;c===0?(f=h,d=u):c===1?(f=-u,d=h):c===2?(f=-h,d=-u):(f=u,d=-h);let x=u===-1||u===1||h===5||h===1;!x&&(h+u)%2===0||o.set(f,d,0,x?a[h+c&1]:l[h+u&1])}for(let c=-1;c<=1;c++)for(let h=-1;h<=1;h++)o.set(c,h,0,v.brass2);o.set(0,0,1,v.brass)},am,"windmill-rotor");s.geometry.translate(-.5,-.5,-.5);let r=new Ht;return r.position.set(e,t,n),r.rotation.y=-Math.PI/2,r.add(s),i.dynGroup.add(r),i.dyn.rotors.push({child:s,axis:"z",speed:1.2,phase:0}),r}function sM(i,e,t,n,s=4){let r=Wi(a=>{let l=s,c=Math.ceil(l)+1;for(let h=-c;h<=c;h++)for(let u=-c;u<=c;u++){let f=Math.hypot(h,u),d=Math.atan2(u,h),x=Math.cos(d*8)>.5,g=null;f<=l-.9&&f>=l-1.9?g=v.brass:f<l-1.9&&(Math.abs(h)<.9||Math.abs(u)<.9)?g=v.brass2:f<1.4?g=v.iron:f>l&&f<=l+.9&&x&&(g=v.brass),g&&a.set(h,u,0,g)}a.set(0,0,1,v.brass)},am,"gear-rotor");r.geometry.translate(-.5,-.5,-.5);let o=new Ht;return o.position.set(e,t,n),o.add(r),i.dynGroup.add(o),i.dyn.rotors.push({child:r,axis:"z",speed:-.36,phase:0}),o}function nm(i,e,t,n){let s=i.L.solid,r=i.L.glow,o=e.isl,a=o.top,l=t+2,c=n+2;if(!Ii(l,c,3,4.5,1.5))return!1;for(let g=t;g<t+4;g++)for(let p=n;p<n+4;p++){let m=e.cells.get(Ut(g,p));if(!m||m.top!==a)return!1}if(!qi(e,t-1,n-1,t+4,n+4))return!1;let h=a+10,u=h+3;if(u+5>=e.limitTop)return!1;for(let[g,p]of[[t,n],[t+3,n],[t,n+3],[t+3,n+3]]){s.set(g,a,p,v.stoneD);for(let m=a+1;m<h;m++)s.set(g,m,p,m%4===0?v.brass2:v.iron)}for(let g=a+4;g<h;g+=4){for(let p of[n,n+3])s.set(t+1,g,p,v.iron),s.set(t+2,g,p,v.iron);for(let p of[t,t+3])s.set(p,g,n+1,v.iron),s.set(p,g,n+2,v.iron)}for(let g=t;g<t+4;g++)for(let p=n;p<n+4;p++)s.set(g,h,p,g+p&1?v.steel:v.iron);for(let g=t;g<t+2;g++)for(let p=n+1;p<n+3;p++)s.set(g,h+1,p,g+p&1?v.terra3:v.cream),s.set(g,h+2,p,v.teal2);for(let g=h+1;g<=h+4;g++)for(let p of[t+1,t+2])for(let m of[n+1,n+2])g===h+4&&!(p===t+1&&m===n+1)||s.set(p,g,m,g===h+4?v.brass:v.iron);for(let g=t+2;g<=t+11;g++)for(let p of[n+1,n+2])s.set(g,u,p,g%3===0?v.brass2:g&1?v.steel:v.iron);r.set(t+12,u,n+1,tt.coral),r.set(t+12,u,n+2,tt.coral);for(let g=0;g<=6;g++){let p=h+4-Math.floor(g/2);s.set(t+2+g,p,n+1,v.iron),s.set(t+2+g,p,n+2,v.iron)}let f=t+6;for(let g=u-1;g>=u-5;g--)s.set(f,g,n+1,v.iron2);let d=[v.teal,v.copper,v.terra3],x=d[Math.abs(t+n)%d.length];for(let g=f-1;g<=f+1;g++)for(let p of[n+1,n+2])s.set(g,u-6,p,x),s.set(g,u-7,p,at(g,7,p,t)<.5?x:v.sand2);return sn(e,t-1,n-1,t+4,n+4),e.props.push({type:"crane",x:t,z:n}),!0}function um(i,e,t,n,s={}){let r=i.L.solid,o=i.L.gloss,a=i.L.windows,l=i.L.glow,c=i.L.glass,h=e.isl.top,u=t+2,f=n+2,d=e.limitTop,x=s.baseCol??v.cream,g=s.baseCol2??v.cream2,p=s.band??v.terracotta,m=s.bandB??null;for(let _=h;_<h+3;_++)for(let b=t;b<t+4;b++)for(let A=n;A<n+4;A++)r.set(b,_,A,_===h?v.stoneD:_===h+1?v.stoneW:g);let T=d-h-11,M=Math.max(6,Math.min(s.shaftH??14,T));for(let _=0;_<M;_++){let b=h+3+_,A=Math.floor(_/4)%2===1;for(let I of[t+1,t+2])for(let S of[n+1,n+2])_%3===1&&!A?a.set(I,b,S,po[(_+I+S)%po.length]):r.set(I,b,S,A&&m?m:A?p:x)}let y=h+3+M;for(let _=t-1;_<=t+4;_++)for(let b=n-1;b<=n+4;b++){let A=_+.5-u,I=b+.5-f,S=Math.hypot(A,I);S<=2.95?o.set(_,y,b,S>2?v.brass:v.stoneW):S<=3.3&&c.set(_,y+1,b,v.glassBlue)}for(let _ of[t+1,t+2])for(let b of[n+1,n+2])o.set(_,y+1,b,v.brass),l.set(_,y+2,b,tt.beacon),l.set(_,y+3,b,tt.beacon);return ni(o,u,f,y+4,2.7,(_,b,A)=>at(_,b,A,1201)<.5?v.teal:v.teal2),ni(o,u,f,y+5,1.6,v.teal2),o.set(t+1,y+6,n+1,v.brass),o.set(t+2,y+6,n+2,v.brass),ff(i,u,y+6.95,f,"#ffe2a0",.58,2.4,u*.7),hm(i,u,y+2.7,f),sn(e,t-1,n-1,t+4,n+4),e.buildings.push({name:s.name||"lighthouse",x0:t,z0:n,w:4,d:4,top:y+8,eave:1,baseY:h}),!0}function im(i,e){let t=(e-i.x0)/(i.x1-i.x0);return Math.round(An(i.top0,i.top1,t))}function rM(i,e){let t=i.L.solid,n=i.L.gloss,s=i.L.glow,r=Math.min(e.x0,e.x1),o=Math.max(e.x0,e.x1),a=(e.top0+e.top1)/2-4.5;for(let l=r;l<=o;l++){let c=(l-e.x0)/(e.x1-e.x0),h=im(e,l),u=Math.round(An(e.archBase,a,Math.sin(Math.PI*c)));for(let f=e.zc-1;f<=e.zc+1;f++){t.set(l,h-1,f,f===e.zc?l&1?e.deckColor:v.plazaB:v.stoneW);for(let d=u;d<=h-2;d++){let x=(l===r||l===o||d===u)&&(l+d+f&1)===0;t.set(l,d,f,x?v.stoneD:d%5===0?v.sand2:at(l,d,f,1301)<.5?v.stoneW:v.paveC)}}for(let f of[e.zc-1,e.zc+1]){let d=l-r;d%3===0?n.set(l,h,f,v.brass):t.set(l,h,f,v.stoneW),d%6===3&&s.set(l,h+1,f,e.lantern)}if((l-r)%6===2)for(let f of[e.zc-2,e.zc+2]){let d=im(e,l);t.set(l,d-3,f,v.iron2),s.set(l,d-4,f,e.lantern)}}oM(i,e)}function oM(i,e){for(let t of[e.from,e.to]){let n=i.sites.get(t);n&&n.props.push({type:"bridge",id:e.id})}}function aM(i){return i.waterMat||(i.waterMat=new Bt({uniforms:{uTime:{value:0}},transparent:!0,depthWrite:!1,side:_n,vertexShader:`
      varying vec2 vUv;
      void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }
    `,fragmentShader:`
      uniform float uTime; varying vec2 vUv;
      void main() {
        float x = vUv.x; float y = 1.0 - vUv.y;
        float wob = sin(x * 7.0 + uTime * 1.3) * 0.03 + sin(x * 13.0 - uTime * 0.9) * 0.02;
        float flow = fract(y * 4.5 - uTime * 1.35 + wob * 4.0);
        float streak = smoothstep(0.15, 0.85, flow);
        float fine = 0.5 + 0.5 * sin(x * 30.0 + sin(y * 16.0 + uTime * 2.0) * 1.5);
        float edge = smoothstep(0.0, 0.12, x) * smoothstep(1.0, 0.88, x);
        float fadeTop = smoothstep(0.0, 0.04, y);
        float fadeBot = 1.0 - smoothstep(0.8, 0.98, y);
        vec3 deep = vec3(0.16, 0.48, 0.62);
        vec3 foam = vec3(0.88, 0.97, 1.0);
        vec3 col = mix(deep, foam, clamp(streak * 0.75 + fine * 0.35, 0.0, 1.0));
        float alpha = edge * fadeTop * fadeBot * (0.5 + 0.4 * streak + 0.15 * fine);
        gl_FragColor = vec4(col, alpha);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }
    `}),i.waterMat.name="waterfall"),i.waterMat}function sm(i,e,t,n,s,r){let o=aM(i),a=-5,l=s-a,c=new fn(r,l,1,6),h=new ut(c,o);h.position.set(e,(s+a)/2,t),(n==="w"||n==="e")&&(h.rotation.y=Math.PI/2),h.name="waterfall",i.dynGroup.add(h),i.dyn.waterfalls.push(h),i.dyn.mist.push({x:e,y:-2.2,z:t,count:30})}function hf(i,e,t,n){let s=i.L.solid,r=i.L.water,o=e.isl,a=o.top,l=new Set,c=(h,u,f)=>{let d=e.cells.get(Ut(h,u));return!d||d.top!==a?!1:(s.remove(h,a-1,u),r.set(h,a-1,u,at(h,3,u,o.seed)<.5?v.waterA:v.waterB),f&&(s.remove(h,a-2,u),r.set(h,a-2,u,v.waterDeep)),sn(e,h-1,u-1,h+1,u+1),l.add(Ut(h,u)),e.water.push({x:h,z:u}),!0)};if(t){let h=Math.floor(t.cx-t.rx-1),u=Math.ceil(t.cx+t.rx+1),f=Math.floor(t.cz-t.rz-1),d=Math.ceil(t.cz+t.rz+1);for(let x=h;x<=u;x++)for(let g=f;g<=d;g++){let p=(x+.5-t.cx)/t.rx,m=(g+.5-t.cz)/t.rz,T=Math.hypot(p,m);T>1.05||c(x,g,T<.55)}}if(n){let{dir:h}=n;if(h==="n"||h==="s"){let u=h==="n"?-1:1,f=null;for(let d=n.start;;d+=u){let x=!1;for(let g of n.cols){let p=e.cells.get(Ut(g,d));p&&(x=!0,p.top===a&&!l.has(Ut(g,d))&&c(g,d,!1))}if(!x||(f=d,Math.abs(d-n.start)>40))break}if(f!==null){let d=(n.cols[0]+n.cols[n.cols.length-1]+1)/2,x=h==="n"?f-.12:f+1.12;sm(i,d,x,h,a,n.cols.length+.35)}}else{let u=h==="w"?-1:1,f=null;for(let d=n.start;;d+=u){let x=!1;for(let g of n.rows){let p=e.cells.get(Ut(d,g));p&&(x=!0,p.top===a&&!l.has(Ut(d,g))&&c(d,g,!1))}if(!x||(f=d,Math.abs(d-n.start)>40))break}if(f!==null){let d=(n.rows[0]+n.rows[n.rows.length-1]+1)/2,x=h==="w"?f-.12:f+1.12;sm(i,x,d,h,a,n.rows.length+.35)}}}}function fm(i,e,t,n,s){let r=i.L.solid,o=e.cells.get(Ut(t,n));if(!o||o.top!==e.isl.top)return 0;let a=s==="conifer"?3:s==="cypress"?2:s==="bush"?1:2;for(let u=-a;u<=a;u++)for(let f=-a;f<=a;f++){let d=Ut(t+u,n+f);if(e.occ.has(d)||!e.cells.has(d))return 0}if(!Ii(t+.5,n+.5,a+.6,4.5,1.5))return 0;let l=o.top,c=at(t,3,n,e.isl.seed+909),h;if(s==="conifer"){for(let f=0;f<3;f++)r.set(t,l+f,n,v.trunk2);let u=[v.leafD,v.leafB,v.leafD,v.leafA];for(let f=0;f<5;f++){let d=2.25-f*.42;ni(r,t+.5,n+.5,l+2+f,d,(x,g,p)=>u[Math.floor(at(x,g,p,c)*u.length)%u.length])}r.set(t,l+7,n,v.leafD),h=l+8}else if(s==="cypress")r.set(t,l,n,v.trunk2),af(r,t+.5,l+4.6,n+.5,1.15,4.2,1.15,[v.leafD,v.leafB,v.leafD],c),h=l+9;else if(s==="palm"){for(let u=0;u<5;u++)r.set(t,l+u,n,u&1?v.trunk:v.wood2);for(let[u,f]of[[1,0],[-1,0],[0,1],[0,-1],[1,1],[-1,-1],[1,-1],[-1,1]]){let d=u&&f?2:3;for(let x=1;x<=d;x++){let g=l+5+(x===d?-1:0);r.set(t+u*x,g,n+f*x,x===d?v.leafC:x===1?v.leafA:v.leafB)}}h=l+7}else if(s==="bush"){let u=c<.4?[v.leafA,v.leafB,v.leafC]:[v.leafB,v.leafD,v.leafA];af(r,t+.5,l+.85,n+.5,1.25,.95,1.25,u,c),c>.55&&r.set(t,l+1,n,at(t,9,n,5)<.5?v.flower2:v.flower1),h=l+2}else{let u=s==="blossom",f=u?3:4;for(let g=0;g<f;g++)r.set(t,l+g,n,g&1?v.trunk:v.trunk2);u&&c>.5&&r.set(t+1,l+f-1,n,v.trunk);let d=u?[v.blossomA,v.blossomB,v.blossomC,v.blossomA]:[v.leafA,v.leafB,v.leafC,v.leafB,v.leafD],x=u?2.1:2.35;af(r,t+.5,l+f+.8,n+.5,x,x*.78,x,d,c),h=l+f+Math.ceil(x*.78)+1}return sn(e,t-1,n-1,t+1,n+1),e.trees.push({x:t,z:n,kind:s,top:h}),h}function Xi(i,e,t,n,s){let r=[];for(let l of e.cells.values())l.top===e.isl.top&&l.d<.9&&r.push(l);if(!r.length)return;let o=Math.round(n*Math.min(1.15,i.density+.15)),a=0;for(let l=0;l<o*18&&a<o;l++){let c=r[Math.floor(t()*r.length)],h=s[Math.floor(t()*s.length)];fm(i,e,c.x,c.z,h)&&a++}}function vr(i,e,t,n=1,s=1.7){let r=i.cells.get(Ut(e,t));if(!r||r.top!==i.isl.top)return null;for(let o=-n;o<=n;o++)for(let a=-n;a<=n;a++){let l=Ut(e+o,t+a),c=i.cells.get(l);if(!c||c.top!==i.isl.top||i.occ.has(l))return null}return Ii(e+.5,t+.5,s,4.5,1.5)?r:null}function lM(i,e,t,n){let s=vr(e,t,n,0,1.3);if(!s)return!1;let r=i.L.solid,o=s.top;for(let a=0;a<3;a++)r.set(t,o+a,n,a===0?v.iron2:v.iron);return i.L.glow.set(t,o+3,n,tt.amber),r.set(t,o+4,n,v.brass2),e.occ.add(Ut(t,n)),!0}function cM(i,e,t,n,s="x"){let r=vr(e,t,n,1,1.6);if(!r)return!1;let o=i.L.solid,a=r.top;for(let l=-1;l<=1;l++){let c=s==="x"?t+l:t,h=s==="x"?n:n+l;o.set(c,a,h,l===0?v.stoneD:v.wood2),o.set(c,a+1,h,l===0?v.wood3:v.wood)}return sn(e,t-1,n-1,t+1,n+1),!0}function hM(i,e,t,n,s=1){let r=vr(e,t,n,1,1.6);if(!r)return!1;let o=i.L.solid,a=r.top;return o.set(t,a,n,v.wood),o.set(t,a+1,n,v.wood3),o.set(t+1,a,n,v.wood2),o.set(t+1,a,n+1,v.wood),o.set(t,a,n+1,at(t,3,n,s)<.5?v.teal:v.copper),at(t,5,n,s+3)<.5&&o.set(t,a+2,n,v.wood2),sn(e,t-1,n-1,t+1,n+1),!0}function uM(i,e,t,n){let s=vr(e,t,n,1,2);if(!s)return!1;let r=i.L.solid,o=i.L.glow,a=s.top;for(let[l,c]of[[-1,-1],[1,-1],[-1,1],[1,1]])for(let h=0;h<3;h++)r.set(t+l,a+h,n+c,h===0?v.iron2:v.wood2);for(let l=-1;l<=1;l++)for(let c=-1;c<=1;c++){(l===0||c===0)&&r.set(t+l,a,n+c,v.wood);let h=l+c&1;r.set(t+l,a+3,n+c,h?v.terracotta:v.cream3)}return r.set(t,a+1,n,v.wood3),o.set(t,a+2,n,tt.amber),sn(e,t-1,n-1,t+1,n+1),!0}function fM(i,e,t,n,s,r,o){let a=[];for(let c=0;c<s;c++){let h=r==="x"?t+c:t,u=r==="x"?n:n+c,f=vr(e,h,u,0,1.3);if(!f)break;a.push([h,u,f.top]),e.occ.add(Ut(h,u))}let l=i.L.solid;for(let[c,h,u]of a){let f=at(c,3,h,e.isl.seed+4);l.set(c,u,h,f<.5?v.leafD:v.leafB),l.set(c,u+1,h,f<.5?v.leafB:v.leafA),f>.8&&l.set(c,u+2,h,f>.9?v.flower2:v.leafC)}}function rm(i,e,t,n){let s=i.L.solid,r=i.L.gloss,o=i.L.glow,a=i.L.water,l=e.isl.top;if(!vr(e,t,n,1,2.2))return!1;for(let h=-1;h<=1;h++)for(let u=-1;u<=1;u++)h===0&&u===0?(s.remove(t,l-1,n),a.set(t,l-1,n,v.waterA),s.set(t,l,n,v.brass2),o.set(t,l+1,n,tt.cyan),s.set(t,l+2,n,v.brass)):h===0||u===0?r.set(t+h,l,n+u,v.cream3):(s.set(t+h,l,n+u,v.stoneD),s.set(t+h,l+1,n+u,v.brass2));return sn(e,t-2,n-2,t+2,n+2),!0}function ii(i,e,t,n,s,r,o){let a=vr(e,t,n,0,1.3);return a?(gi(i,e,t,n,a.top,s,r,o),e.occ.add(Ut(t,n)),!0):!1}function Yi(i,e,t,n){let s=[];for(let a of e.cells.values())a.top===e.isl.top&&a.d<.86&&s.push(a);if(!s.length)return;let r=Math.min(1,i.density+.2),o=(a,l,c=1)=>{let h=Math.round(l*c),u=0;for(let f=0;f<Math.max(12,h*22)&&u<h;f++){let d=s[Math.floor(t()*s.length)];a(d.x,d.z)&&u++}};o((a,l)=>lM(i,e,a,l),n.lamps??6,r),o((a,l)=>cM(i,e,a,l,t()<.5?"x":"z"),n.benches??3,r),o((a,l)=>uM(i,e,a,l),n.stalls??2,r),o((a,l)=>hM(i,e,a,l,e.isl.seed+a+l),n.crates??3,r),o((a,l)=>fm(i,e,a,l,"bush"),n.bushes??8,r);for(let a=0;a<(n.hedges??0);a++)for(let l=0;l<20;l++){let c=s[Math.floor(t()*s.length)],h=t()<.5?"x":"z",u=e.trees.length;if(fM(i,e,c.x,c.z,3+Math.floor(t()*3),h,t),e.trees.length>=u)break}}var _a=null;function om(){if(_a)return _a;if(typeof document>"u")return null;let i=document.createElement("canvas");i.width=i.height=32;let e=i.getContext("2d"),t=e.createRadialGradient(16,16,0,16,16,16);return t.addColorStop(0,"rgba(255,255,255,1)"),t.addColorStop(.4,"rgba(255,255,255,0.8)"),t.addColorStop(.75,"rgba(255,255,255,0.28)"),t.addColorStop(1,"rgba(255,255,255,0)"),e.fillStyle=t,e.fillRect(0,0,32,32),_a=new fs(i),_a.colorSpace=Ri,_a}function dM(i){let e=Math.min(1,i.density+.2),t=[];for(let s of i.dyn.smoke){let r=Math.max(2,Math.round(s.count*e));for(let o=0;o<r;o++)t.push({e:s,ph:o/r,jx:(at(o,3,s.x|0,7)-.5)*s.spread*2,jz:(at(o,5,s.z|0,11)-.5)*s.spread*2,sp:.65+at(o,7,s.x|0,13)*.5})}if(t.length){let s=new Float32Array(t.length*3),r=new Kt;r.setAttribute("position",new xn(s,3));let o=om(),a=new $r(r,new sr({color:14209736,size:2.4,sizeAttenuation:!0,transparent:!0,opacity:.3,depthWrite:!1,map:o||null,alphaMap:o||null}));a.frustumCulled=!1,a.name="chimney-smoke",i.dynGroup.add(a),i.dyn.smokePoints={points:a,pos:s,parts:t}}let n=[];for(let s of i.dyn.mist){let r=Math.max(4,Math.round(s.count*e));for(let o=0;o<r;o++)n.push({e:s,ph:at(o,3,Math.round(s.x),17),a:at(o,5,Math.round(s.z),19)*Math.PI*2,r:.4+at(o,7,Math.round(s.x),23)*1.7,sp:.35+at(o,9,Math.round(s.z),29)*.4,rise:2.4+at(o,11,Math.round(s.x),31)*3.2})}if(n.length){let s=new Float32Array(n.length*3),r=new Kt;r.setAttribute("position",new xn(s,3));let o=om(),a=new $r(r,new sr({color:16055295,size:2.6,sizeAttenuation:!0,transparent:!0,opacity:.5,depthWrite:!1,map:o||null,alphaMap:o||null}));a.frustumCulled=!1,a.name="waterfall-mist",i.dynGroup.add(a),i.dyn.mistPoints={points:a,pos:s,parts:n}}}function yr(i,e,t,n,s,r=!0,o=0){let a=i.L.solid,l=e.isl,c=l.top+o,h=[];for(let u=0;u<3;u++)for(let f=0;f<2;f++){let d=r?t+u:t+f,x=r?n+f:n+u,g=e.cells.get(Ut(d,x));if(!g||g.top!==l.top||o===0&&e.occ.has(Ut(d,x)))return!1;h.push([d,x])}for(let[u,f]of h){let d=at(u,3,f,e.isl.seed+8);a.set(u,c,f,d<.5?s:v.iron),a.set(u,c+1,f,d<.5?s:v.sand2),o===0&&e.occ.add(Ut(u,f))}return!0}function pM(i,e,t,n,s,r,o,a,l){let c=i.L.solid,h=i.L.glow,u=e.isl.top;for(let[d,x]of[[t,n],[s,r]]){for(let g=u;g<o;g++)c.set(d,g,x,g===o-1?v.brass:v.iron);c.set(d,u,x,v.stoneD),e.occ.add(Ut(d,x))}let f=Math.max(4,Math.round(Math.hypot(s-t,r-n)));for(let d=1;d<f;d++){let x=d/f,g=Math.round(An(t,s,x)),p=Math.round(An(n,r,x)),m=Math.round(o-.5-a*Math.sin(Math.PI*x));c.set(g,m,p,v.iron2),(d&1)===0&&h.set(g,m-1,p,l)}}function mM(i,e,t,n){let s=i.L.solid,r=i.L.glow,o=e.isl.top,a=0;for(let l=0;l<n*24&&a<n;l++){let c=Math.round(e.isl.x+(t()*2-1)*e.isl.rx*.8),h=Math.round(e.isl.z+(t()*2-1)*e.isl.rz*.8),u=e.cells.get(Ut(c,h));if(!(!u||u.top!==o||e.occ.has(Ut(c,h)))){if(s.remove(c,o-1,h),r.set(c,o-1,h,tt.forge),e.occ.add(Ut(c,h)),t()<.5){let f=e.cells.get(Ut(c+1,h));f&&f.top===o&&!e.occ.has(Ut(c+1,h))&&(s.remove(c+1,o-1,h),r.set(c+1,o-1,h,tt.ember),e.occ.add(Ut(c+1,h)))}a++}}}function gM(i,e,t){let n=[{name:"Crown Hotel",x0:-12,z0:-17,wallH:22,door:"s",wall:[v.cream,v.cream2,v.sand3],trim:v.sand2,roof:{type:"step",color:v.teal,alt:v.teal2}},{name:"Terracotta House",x0:-3,z0:-15,wallH:16,door:"s",wall:[v.terra3,v.terracotta,v.sand3],trim:v.cream,roof:{type:"flat",color:v.teal2,alt:v.teal},roofExtra:3},{name:"Crown Inn",x0:4,z0:-15,wallH:24,door:"s",wall:[v.cream,v.sand3,v.cream3],trim:v.brass2,roof:{type:"step",color:v.teal,alt:v.teal3},neon:{color:tt.cyan}},{name:"Clocktower Bar",x0:11,z0:-13,wallH:20,door:"w",wall:[v.sand,v.cream2,v.sand3],trim:v.sand2,roof:{type:"gable",ridge:"z",color:v.copper,alt:v.copper2}},{name:"Patina Bank",x0:-14,z0:10,wallH:15,door:"n",wall:[v.cream2,v.cream3,v.cream],trim:v.sand2,roof:{type:"hip",color:v.patina,alt:v.teal2}},{name:"Crown Tea Rooms",x0:-7,z0:12,wallH:25,door:"n",wall:[v.cream,v.sand2,v.sand3],trim:v.brass2,roof:{type:"step",color:v.copper,alt:v.copper2},cornerNeon:tt.cyan},{name:"Copper Loft",x0:0,z0:12,wallH:17,door:"n",wall:[v.terra3,v.cream2,v.sand3],trim:v.cream,roof:{type:"gable",ridge:"x",color:v.copper,alt:v.patina}},{name:"Crown Spa",x0:7,z0:12,wallH:21,door:"n",wall:[v.cream,v.cream2,v.cream3],trim:v.sand2,roof:{type:"step",color:v.teal2,alt:v.teal},neon:{color:tt.amber}}],s=[];for(let r=0;r<n.length;r++){let o=n[r],a=Wn(i,e,{...o,w:5,d:5,base:v.stoneD});if(s.push(a),!a)continue;let{x0:l,z0:c}=a;o.roof.type==="step"?(lf(i,e,a,l,c,l+4,c),lf(i,e,a,l+1,c+4,l+3,c+4),r===0&&Ma(i,e,a,l+2,c+2,2,tt.coral,a.wallTop+4),r===2&&gi(i,e,l,c,a.roofDeck,4,"crimson",2.2),r===5&&(nM(i,l+2.5,a.wallTop+3.6,c+2.5,.9),gi(i,e,l+4,c,a.roofDeck,3,"amber",-.7)),r===7&&gi(i,e,l,c+4,a.roofDeck,4,"teal",.6)):o.roof.type==="flat"?(lf(i,e,a,l+1,c+1,l+3,c+3),lm(i,e,a,l+1,c+1),gi(i,e,l+3,c+3,a.roofDeck,4,"amber",.5)):o.roof.type==="gable"?r===3?Ma(i,e,a,l+2,c+2,3,tt.coral,a.topY):gi(i,e,l+2,c+2,a.topY,3,"teal",.4):o.roof.type==="hip"&&Ma(i,e,a,l+2,c+2,3,tt.coral,a.topY)}s[0]&&th(i,"s",s[0].z0+4,s[0].x0+1,s[0].wallTop-3,"SPA",tt.cyan),s[2]&&th(i,"s",s[2].z0+4,s[2].x0+1,s[2].wallTop-3,"INN",tt.coral),s[3]&&th(i,"w",s[3].x0,s[3].z0+1,s[3].wallTop-2,"BAR",tt.amber),s[5]&&th(i,"n",s[5].z0,s[5].x0+1,s[5].wallTop-3,"TEA",tt.mint),rm(i,e,0,20),rm(i,e,0,-20),ii(i,e,3,20,5,"crimson",.6),ii(i,e,-3,20,5,"amber",2.2),ii(i,e,3,-20,5,"teal",.6),ii(i,e,-3,-20,5,"amber",2.2),Xi(i,e,t,16,["round","blossom","round","bush","bush"]),Yi(i,e,t,{lamps:12,benches:8,stalls:4,crates:3,bushes:6,hedges:0})}function xM(i,e,t){let n=e.isl.top,s=Wn(i,e,{name:"Harbor Terminal",x0:-68,z0:13,w:11,d:7,wallH:7,wall:[v.cream,v.cream2,v.sand3],trim:v.sand2,base:v.stoneD,door:"n",doorW:3,roof:{type:"flat",color:v.teal2,alt:v.teal,glazed:!0},roofExtra:3,clearPad:1.6});if(s){lm(i,e,s,s.x0+4,s.z0+2,!0),Ma(i,e,s,s.x0+7,s.z0+3,4,tt.coral);let a=s.wallTop+1;K_(i,e,s.x0-2,s.z0+s.d+2,a,"PORT",{board:[v.indigo2,v.indigo],color:zt("#6fe4ff",1.28),layer:"glow",legs:[s.z0-4,s.z0+1,s.z0+6],legGround:n})&&(s.rec.top=Math.max(s.rec.top,a+7)),gi(i,e,s.x0+2,s.z0+4,s.roofDeck,5,"amber",-Math.PI/2)}let r=Wn(i,e,{name:"Harbor Office",x0:-62,z0:1,w:7,d:7,wallH:12,wall:[v.cream,v.sand3,v.cream3],trim:v.brass2,base:v.stoneD,door:"e",doorW:3,roof:{type:"hip",color:v.teal,alt:v.teal2,glazed:!0},neon:{color:tt.cyan},coolChance:.12});r&&(Ma(i,e,r,r.x0+3,r.z0+3,5,tt.coral,r.topY),ii(i,e,r.x0-4,r.z0+7,6,"teal",-.8));let o=Wn(i,e,{name:"Quay Shed",x0:-71,z0:-3,w:7,d:7,wallH:6,clearPad:1.2,wall:[v.cream2,v.sand,v.cream],trim:v.sand2,base:v.stoneD,door:"e",doorW:1,roof:{type:"gable",ridge:"z",color:v.copper,alt:v.copper2,glazed:!0}});o&&(fo(i,e,o,o.x0+1,o.z0+1,3,[v.brick,v.brick2],!0),ii(i,e,-71,7,5,"amber",.6)),um(i,e,-63,21,{name:"Harbor Light",shaftH:13}),nm(i,e,-77,-8),nm(i,e,-77,21),pM(i,e,-70,10,-56,10,24,2.4,tt.amber),yr(i,e,-54,1,v.teal,!0,0),yr(i,e,-54,4,v.copper,!0,0),yr(i,e,-54,4,v.indigo3,!0,2),yr(i,e,-54,6,v.terra3,!0,0),yr(i,e,-67,22,v.teal,!0,0),yr(i,e,-67,22,v.cream2,!0,2),yr(i,e,-67,24,v.copper,!0,0),Xi(i,e,t,7,["round","bush","palm"]),Yi(i,e,t,{lamps:8,benches:4,stalls:3,crates:6,bushes:5,hedges:0})}function yM(i,e,t){let n=i.L.solid,s=i.L.gloss,r=i.L.windows,o=i.L.glow,a=i.L.glass,l=e.isl.top,c=-43,h=-75,u=-38.5,f=-70.5;if(Ii(u,f,5.6,4.5,1.5)&&xs(e,c,h,c+8,h+8,0)&&qi(e,c,h,c+8,h+8)){for(let b=l;b<=l+1;b++)for(let A=c;A<=c+8;A++)for(let I=h;I<=h+8;I++)Math.hypot(A+.5-u,I+.5-f)>4.95||n.set(A,b,I,b===l?v.stoneD:at(A,b,I,2101)<.5?v.cream:v.cream2);let x=b=>-39+b,g=b=>-71+b;for(let b=l+2;b<=l+8;b++)for(let A=-4;A<=4;A++)for(let I=-4;I<=4;I++){let S=Math.hypot(A,I);if(S>3.9||S<2.7)continue;let w=x(A),R=g(I);if(b===l+2||b===l+8){s.set(w,b,R,v.brass2);continue}if((b===l+4||b===l+6)&&(A+I&1)===0){r.set(w,b,R,po[A+I+b&1?0:1]);continue}if(I===3&&A>=-1&&A<=1&&b<=l+3){n.set(w,b,R,v.door);continue}n.set(w,b,R,at(w,b>>1,R,2102)<.5?v.cream:v.sand3)}ni(s,u,f,l+9,4.35,(b,A,I)=>b+I&1?v.brass2:v.stoneW);for(let b=0;b<5;b++){let A=Math.sqrt(Math.max(.5,19.360000000000003-b*b)),I=l+10+b;for(let S=-5;S<=5;S++)for(let w=-5;w<=5;w++){if(Math.hypot(S,w)>A)continue;let R=x(S),N=g(w),O=S*.55-w*.83,H=S*.83+w*.55,L=b<4?Math.sqrt(Math.max(.5,4.4*4.4-(b+1)*(b+1))):0;if(Math.hypot(S,w)>L&&O>-.4&&Math.abs(H)<.95){b>=2&&Math.abs(H)<.45?(n.remove(R,I,N),o.set(R,I,N,tt.star)):n.set(R,I,N,v.indigo2);continue}s.set(R,I,N,b%2?v.patina:at(R,I,N,2103)<.5?v.teal:v.patina2)}}let p=x(0),m=g(0);s.set(p,l+15,m,v.brass),o.set(p,l+16,m,tt.star);let T=.55,M=.83,y=-.83,_=.55;for(let b=0;b<=8;b++){let A=u+T*(.8+b),I=f+M*(.8+b),S=Math.round(l+12+b*.55);for(let w of[-.45,.45]){let R=Math.floor(A+y*w),N=Math.floor(I+_*w);n.set(R,S,N,b===8?v.brass:b%3===0?v.brass2:v.steel)}if(b===8){let w=Math.floor(A),R=Math.floor(I);o.set(w,S+1,R,tt.star)}}sn(e,c,h,c+8,h+8),e.buildings.push({name:"Aster Observatory",x0:c,z0:h,w:9,d:9,top:l+18,eave:0,baseY:l})}let d=Wn(i,e,{name:"Aster Library",x0:-32,z0:-71,w:5,d:7,wallH:10,wall:[v.cream,v.cream2,v.sand3],trim:v.indigo,base:v.stoneD,door:"s",doorW:1,coolChance:.3,roof:{type:"dome",color:v.patina,alt:v.teal,glazed:!0,finialGlow:tt.star}});if(d&&(cm(i,"s",d.z0+d.d-1,d.x0+2,d.wallTop-4,tt.star),ii(i,e,-25,-65,6,"violet",-.7)),Ii(-24.5,-66.5,2.5,4.5,1.5)&&xs(e,-26,-68,-24,-66,0)&&qi(e,-26,-68,-24,-66)){for(let x=-26;x<=-24;x++)for(let g=-68;g<=-66;g++)n.set(x,l,g,v.stoneD);for(let x=l+1;x<=l+5;x++)n.set(-25,x,-67,x===l+1?v.iron:v.steel);for(let x=-1;x<=1;x++)for(let g=-1;g<=1;g++){let p=Math.hypot(x,g),m=l+6+Math.round(p*.45);x===0&&g===0?(n.set(-25,m,-67,v.brass),o.set(-25,m+1,-67,tt.star)):n.set(-25+x,m,-67+g,p<1.3?v.glassWhite:v.steel)}sn(e,-26,-68,-24,-66),e.props.push({type:"dish",x:-25,z:-67})}for(let x=-36;x<=-24;x++)for(let g=-65;g<=-54;g++){let p=e.cells.get(Ut(x,g));if(!p||p.top!==l)continue;let m=x+.5+30,T=g+.5+60,M=Math.hypot(m,T);if(M>5.4)continue;let y=Math.atan2(T,m),_=Math.abs(Math.cos(y*4))>.84,b;M<1.3?b=v.gold:_&&M<4.6?b=v.brass:M>4.2?b=v.indigo3:b=Math.floor(y/(Math.PI/8))&1?v.plazaA:v.paveB,n.set(x,l-1,g,b)}Xi(i,e,t,13,["conifer","conifer","round","cypress","bush"]),Yi(i,e,t,{lamps:8,benches:4,stalls:2,crates:2,bushes:6,hedges:2})}function vM(i,e,t){let n=i.L.solid,s=i.L.gloss,r=i.L.glass,o=i.L.glow,a=i.L.windows,l=e.isl.top,c=59,h=-43,u=9,f=7,d=c+u/2,x=h+f/2;if(Ii(d,x,Math.hypot(u,f)/2+1.2,4.5,1.5)&&xs(e,c,h,c+u-1,h+f-1,1)&&qi(e,c-1,h-1,c+u,h+f)){for(let _=c;_<c+u;_++)for(let b=h;b<h+f;b++)(_===c||_===c+u-1||b===h||b===h+f-1)&&n.set(_,l,b,_+b&1?v.stoneW:v.cream2);let y=5;for(let _=0;_<y;_++){let b=l+1+_;for(let A=c;A<c+u;A++)for(let I=h;I<h+f;I++){let S=A===c,w=A===c+u-1,R=I===h,N=I===h+f-1;if(!S&&!w&&!R&&!N)continue;let O=(S||w)&&(R||N),H=R||N?A-c:I-h;O||_===y-1||H%3===0?s.set(A,b,I,O||_===y-1?v.brass:v.teal2):N&&A===c+4&&_<=1?n.set(A,b,I,v.door):r.set(A,b,I,v.glassBlue)}}for(let _=0;_<=3;_++){let b=l+1+y+_,A=h+_,I=h+f-1-_;for(let S=c;S<c+u;S++)for(let w=A;w<=I;w++)w===A||w===I||S===c||S===c+u-1||S===c+4||_===3?s.set(S,b,w,_===3?v.brass:v.teal2):r.set(S,b,w,v.glassBlue)}for(let _=c+1;_<c+u-1;_++)for(let b=h+1;b<h+f-1;b++){let A=at(_,5,b,4409);A<.42||(A<.64?(n.set(_,l+1,b,A<.52?v.flower2:v.flower1),n.set(_,l+2,b,v.leafB)):A<.82?(n.set(_,l+1,b,v.leafB),n.set(_,l+2,b,v.leafA),n.set(_,l+3,b,v.leafC)):A<.9&&(n.set(_,l+1,b,v.trunk2),n.set(_,l+2,b,v.leafA),n.set(_,l+3,b,v.blossomA)))}sn(e,c-1,h-1,c+u,h+f),e.buildings.push({name:"Verdant Greenhouse",x0:c,z0:h,w:u,d:f,top:l+11,eave:1,baseY:l})}Wn(i,e,{name:"Potting Shed",x0:47,z0:-43,w:3,d:3,wallH:4,wall:[v.cream,v.cream2],trim:v.sand2,base:v.stoneD,door:"e",doorW:1,clearPad:1.2,roof:{type:"hip",color:v.terracotta,alt:v.terra2,glazed:!1}})&&ii(i,e,45,-44,5,"amber",2);let p=66,m=-30,T=p+2.5,M=m+2.5;if(Ii(T,M,4,4.5,1.5)&&xs(e,p,m,p+4,m+4,1)&&qi(e,p-1,m-1,p+5,m+5)){for(let y=p;y<p+5;y++)for(let _=m;_<m+5;_++)y===p||y===p+4||_===m||_===m+4?s.set(y,l,_,y+_&1?v.plazaA:v.plazaB):n.set(y,l,_,v.plazaA);for(let[y,_]of[[p,m],[p+4,m],[p,m+4],[p+4,m+4]])for(let b=1;b<=4;b++)s.set(y,l+b,_,b===4?v.brass:v.cream3);for(let y=p+1;y<p+4;y++)n.set(y,l+1,m,v.wood2),n.set(y,l+1,m+4,v.wood2);for(let y=m+1;y<m+4;y++)n.set(p,l+1,y,v.wood2),n.set(p+4,l+1,y,v.wood2);for(let y=0;y<=2;y++){let _=l+5+y,b=p-1+y,A=p+5-y,I=m-1+y,S=m+5-y;for(let w=b;w<=A;w++)for(let R=I;R<=S;R++){let N=w===b||w===A||R===I||R===S;s.set(w,_,R,N||y===2?v.teal2:at(w,_,R,4410)<.5?v.teal:v.teal3)}}s.set(p+2,l+8,m+2,v.brass),o.set(p+2,l+9,m+2,tt.amber),o.set(p+2,l+4,m+2,tt.amber),sn(e,p-1,m-1,p+5,m+5),e.buildings.push({name:"Garden Pavilion",x0:p,z0:m,w:5,d:5,top:l+10,eave:1,baseY:l})}ii(i,e,58,-35,5,"teal",-.9),Xi(i,e,t,26,["blossom","blossom","round","round","palm","bush","bush"]),Yi(i,e,t,{lamps:10,benches:6,stalls:3,crates:2,bushes:10,hedges:6})}function _M(i,e,t){let n=i.L.solid,s=i.L.glow,r=e.isl.top;if(Ii(24.5,42.5,2.6,4.5,1.5)&&xs(e,23,41,25,43,0)&&qi(e,23,41,25,43)){for(let h=r;h<=r+18;h++)for(let u=23;u<=25;u++)for(let f=41;f<=43;f++){let d=u===23||u===25||f===41||f===43;!(h<=r+2||h>=r+16)&&!d||n.set(u,h,f,h===r+16?v.iron:h%5===0?v.iron2:at(u,h>>1,f,5522)<.5?v.brick:v.brick2)}for(let h=23;h<=25;h++)for(let u=r+1;u<=r+2;u++)n.remove(h,u,43),s.set(h,u,43,h===24?tt.ember:tt.forge);for(let h of[r+6,r+9,r+12])n.remove(25,h,42),s.set(25,h,42,tt.forge);for(let h=23;h<=25;h++)for(let u=41;u<=43;u++)n.set(h,r+18,u,v.iron2);s.set(24,r+19,42,tt.ember),i.dyn.smoke.push({x:24,y:r+20,z:42,spread:.6,rise:11,count:9}),sn(e,23,41,25,43),e.buildings.push({name:"Forge Tower",x0:23,z0:41,w:3,d:3,top:r+20,eave:0,baseY:r})}let o=Wn(i,e,{name:"Emberworks Foundry",x0:22,z0:46,w:5,d:5,wallH:7,clearPad:1.3,wall:[v.brick,v.brick3,v.brick2],trim:v.iron,base:v.basalt,door:"e",doorW:1,winCols:[zt("#ff8a3c",1.45),zt("#ffd27a",1.35),zt("#ffb454",1.4)],roof:{type:"gable",ridge:"x",color:v.iron,alt:v.slate,glazed:!1},neon:{color:tt.forge}});o&&(fo(i,e,o,o.x0+1,o.z0+1,5,[v.brick2,v.brick,v.iron],!0),fo(i,e,o,o.x0+3,o.z0+1,4,[v.brick,v.brick2],!0));let a=Wn(i,e,{name:"Gear Hall",x0:36,z0:63,w:9,d:7,wallH:8,clearPad:1.4,wall:[v.brick3,v.sand2,v.brick],trim:v.iron,base:v.basalt,door:"n",doorW:3,winCols:[zt("#ffb454",1.4),zt("#ff8a3c",1.45),zt("#ffe2a8",1.25)],roof:{type:"gable",ridge:"x",color:v.copper,alt:v.copper2,glazed:!0},neon:{color:tt.forge}});a&&(sM(i,a.x0+4.5,r+5.4,a.z0+a.d+.56,4),fo(i,e,a,a.x0+6,a.z0+2,4,[v.iron,v.brick2],!0),Z_(i,e,a.x0-5,a.z0+a.d-1,a.wallTop+1,"FORGE",{board:[v.indigo2,v.indigo],color:zt("#ffb45a",1.3),layer:"glow",legs:[a.x0-4,a.x0+5,a.x0+14],legGround:r})&&(a.rec.top=Math.max(a.rec.top,a.wallTop+8)));let l=Wn(i,e,{name:"Boiler House",x0:55,z0:53,w:5,d:5,wallH:8,clearPad:1.3,wall:[v.brick2,v.iron,v.brick],trim:v.steel,base:v.basalt,door:"w",doorW:1,winCols:[zt("#ff8a3c",1.5),zt("#ffd27a",1.35)],roof:{type:"hip",color:v.copper,alt:v.copper2,glazed:!0},neon:{color:tt.forge}});l&&fo(i,e,l,l.x0+1,l.z0+1,5,[v.iron,v.brick],!0);let c=Wn(i,e,{name:"Ember Warehouse",x0:49,z0:60,w:7,d:5,wallH:6,clearPad:1.2,wall:[v.brick,v.brick2,v.sand2],trim:v.iron,base:v.basalt,door:"w",doorW:1,roof:{type:"gable",ridge:"x",color:v.iron,alt:v.slate,glazed:!1}});if(Ii(60.5,49.5,2.4,4.5,1.5)&&xs(e,59,48,61,50,0)&&qi(e,59,48,61,50)){for(let h=r;h<=r+19;h++)for(let u=59;u<=61;u++)for(let f=48;f<=50;f++){let d=u===59||u===61||f===48||f===50;if(!(h>=r+16&&(u===59||u===61)&&(f===48||f===50))){if(h===r+12&&d){n.remove(u,h,f),s.set(u,h,f,tt.forge);continue}n.set(u,h,f,h%5===0?v.iron:at(u,h>>1,f,5523)<.5?v.brick:v.brick2)}}n.set(60,r+20,49,v.iron),s.set(60,r+21,49,tt.ember),i.dyn.smoke.push({x:60,y:r+22,z:49,spread:.9,rise:13,count:10}),sn(e,59,48,61,50),e.buildings.push({name:"Ember Chimney",x0:59,z0:48,w:3,d:3,top:r+22,eave:0,baseY:r})}mM(i,e,t,Math.round(36*Math.min(1,i.density+.2))),Xi(i,e,t,6,["bush","round"]),Yi(i,e,t,{lamps:8,benches:3,stalls:2,crates:6,bushes:2,hedges:0})}function MM(i,e){let t=i.L.solid,n=i.L.gloss,s=i.L.glow,r=i.L.glass;{let o=i.sites.get("echo"),a=o.isl.top,l=Wn(i,o,{name:"Echo Beacon",x0:-99,z0:-38,w:5,d:5,wallH:10,wall:[v.cream,v.stoneW,v.cream2],trim:v.brass2,base:v.stoneD,door:"e",doorW:1,roof:{type:"flat",color:v.teal2,alt:v.teal,glazed:!0},roofExtra:4,clearPad:1.5});if(l){let c=l.x0+2,h=l.z0+2,u=l.wallTop+1;for(let f=-1;f<=1;f++)for(let d=-1;d<=1;d++){let x=c+f,g=h+d,p=f!==0&&d!==0;n.set(x,u,g,p?v.brass:v.stoneW),p?(n.set(x,u+1,g,v.brass),n.set(x,u+2,g,v.brass)):f===0&&d===0?(n.set(x,u+1,g,v.brass2),s.set(x,u+2,g,tt.beacon)):r.set(x,u+1,g,v.glassBlue)}ni(n,c+.5,h+.5,u+3,1.9,(f,d,x)=>at(f,d,x,6631)<.5?v.teal:v.teal2),n.set(c,u+4,h,v.brass),s.set(c,u+5,h,tt.beacon),ff(i,c+.5,u+5.8,h+.5,"#ffe2a0",.5,2.6,1.3),hm(i,c+.5,u+2.8,h+.5,18,1.8),l.rec.top=Math.max(l.rec.top,u+7),gi(i,o,l.x0,l.z0,u,5,"teal",2.3)}Xi(i,o,e,5,["conifer","conifer","bush"]),Yi(i,o,e,{lamps:2,benches:1,stalls:0,crates:1,bushes:2,hedges:0})}{let o=i.sites.get("solace"),a=o.isl.top,l=Wn(i,o,{name:"Solace Villa",x0:85,z0:8,w:7,d:5,wallH:7,wall:[v.cream,v.cream3,v.sand3],trim:v.terra3,base:v.stoneW,door:"s",doorW:1,clearPad:1.3,roof:{type:"hip",color:v.terracotta,alt:v.terra2,glazed:!1}});if(l){for(let c=l.x0+1;c<=l.x0+5;c++)t.set(c,a+4,l.z0+5,v.cream3),t.set(c,a+5,l.z0+5,c===l.x0+3?v.brass:v.iron);for(let c=a+4;c<=a+6;c++)t.set(l.x0+3,c,l.z0+5,v.brass)}if(qi(o,91,15,93,17)&&xs(o,91,15,93,17,0)){for(let[c,h]of[[91,15],[93,15],[91,17],[93,17]])for(let u=a;u<=a+2;u++)t.set(c,u,h,v.stoneW);for(let c=91;c<=93;c++)for(let h of[15,17])t.set(c,a+3,h,v.wood2);for(let c=15;c<=17;c++)for(let h of[91,93])t.set(h,a+3,c,v.wood2);for(let c=91;c<=93;c++)for(let h=15;h<=17;h++){let u=at(c,3,h,7723);u<.45&&t.set(c,a+4,h,u<.22?v.blossomA:v.leafB)}sn(o,91,15,93,17)}ii(i,o,90,14,5,"crimson",-1),Xi(i,o,e,6,["cypress","cypress","blossom","bush","palm"]),Yi(i,o,e,{lamps:2,benches:2,stalls:0,crates:1,bushes:2,hedges:1})}{let o=i.sites.get("drift"),a=o.isl.top,l=Wn(i,o,{name:"Drift Shrine",x0:8,z0:-93,w:5,d:5,wallH:6,wall:[v.cream,v.stoneW,v.cream2],trim:v.terra2,base:v.stoneD,door:"s",doorW:1,clearPad:1.3,roof:{type:"hip",color:v.teal,alt:v.teal3,glazed:!0}});if(l&&(cm(i,"n",l.z0,l.x0+2,l.wallTop-3,tt.star),n.set(l.x0+2,l.topY,l.z0+2,v.brass),s.set(l.x0+2,l.topY+1,l.z0+2,tt.star),l.rec.top=Math.max(l.rec.top,l.topY+2)),qi(o,6,-87,14,-85)&&xs(o,8,-86,12,-86,0)){for(let c=a;c<=a+6;c++)for(let h of[7,13])for(let u of[-87,-86,-85])t.set(h,c,u,c===a?v.stoneD:c&1?v.terracotta:v.terra2);for(let c=6;c<=14;c++)t.set(c,a+7,-86,v.terra2),t.set(c,a+8,-86,v.terracotta);for(let c=6;c<=14;c++)(c<8||c>12)&&t.set(c,a+8,-86,v.brass);t.set(7,a+8,-87,v.brass),t.set(13,a+8,-87,v.brass),t.set(7,a+8,-85,v.brass),t.set(13,a+8,-85,v.brass);for(let c=8;c<=12;c++)t.set(c,a+5,-86,v.terra3);t.remove(10,a+4,-86),s.set(10,a+4,-86,tt.amber),sn(o,6,-87,14,-85),o.props.push({type:"gate",x:10,z:-86})}ii(i,o,9,-88,6,"crimson",.9),Xi(i,o,e,5,["blossom","blossom","cypress","bush"]),Yi(i,o,e,{lamps:2,benches:1,stalls:1,crates:0,bushes:2,hedges:0})}{let o=i.sites.get("mistral"),a=Wn(i,o,{name:"Mistral Windmill",x0:84,z0:58,w:5,d:5,wallH:8,wall:[v.stoneW,v.cream2,v.stoneD],trim:v.brass2,base:v.stoneD,door:"s",doorW:1,clearPad:1.3,roof:{type:"dome",color:v.teal,alt:v.teal2,glazed:!0,finialGlow:tt.amber}});a&&(iM(i,a.x0-.58,a.baseY+9.2,a.z0+2.5),ii(i,o,90,60,6,"teal",-1.2)),Xi(i,o,e,4,["conifer","round","bush","cypress"]),Yi(i,o,e,{lamps:2,benches:1,stalls:0,crates:2,bushes:2,hedges:1})}{let o=i.sites.get("westwatch");um(i,o,-31,72,{name:"Westwatch Light",shaftH:16,band:v.terracotta});let a=Wn(i,o,{name:"Keeper Hut",x0:-25,z0:75,w:3,d:3,wallH:4,wall:[v.cream,v.stoneW],trim:v.sand2,base:v.stoneD,door:"w",doorW:1,clearPad:1.2,roof:{type:"gable",ridge:"x",color:v.terracotta,alt:v.terra2,glazed:!1,finial:!1}});a&&fo(i,o,a,a.x0+1,a.z0+1,2,[v.stoneD,v.stoneW],!0),ii(i,o,-25,72,6,"amber",.8),Xi(i,o,e,4,["conifer","cypress","bush"]),Yi(i,o,e,{lamps:2,benches:1,stalls:0,crates:1,bushes:2,hedges:0})}}function dm({quality:i}={}){let e=O_(i),t=new $c,n={};for(let M of["solid","gloss","windows","glow","water","glass"])n[M]=t.layer(M);let s={q:e,density:e.density,world:t,L:n,sites:new Map,dynGroup:new Ht,flagMats:new Map,flagMaterials:[],waterMat:null,dyn:{hands:[],cab:null,cabMat:null,cabBase:null,flags:[],rotors:[],beacons:[],beams:[],waterfalls:[],smoke:[],mist:[],smokePoints:null,mistPoints:null,beamMat:null,radarMat:null}};s.dynGroup.name="city-animated";for(let M of Gi)s.sites.set(M.id,B_(M));for(let M of s.sites.values())G_(s,M);for(let M of s.sites.values()){let y=Tn(M.isl.seed*7919+13>>>0);W_(s,M,y),X_(s,M)}hf(s,s.sites.get("verdant"),{cx:54.5,cz:-41.5,rx:2.6,rz:2.4},{dir:"n",cols:[54,55],start:-45}),hf(s,s.sites.get("solace"),{cx:83.5,cz:16.5,rx:2.3,rz:1.6},{dir:"w",rows:[16,17],start:80}),hf(s,s.sites.get("mistral"),{cx:82,cz:66.5,rx:2,rz:1.4},{dir:"s",cols:[81,82],start:68});for(let M of ih)for(let y of[M.from,M.to]){let _=s.sites.get(y),b=Math.max(Math.min(M.x0,M.x1)-2,Math.floor(_.isl.x-_.isl.rx)-2),A=Math.min(Math.max(M.x0,M.x1)+2,Math.ceil(_.isl.x+_.isl.rx)+2);b<=A&&sn(_,b,M.zc-2,A,M.zc+2)}let r=s.sites.get("crown");$_(s,r),gM(s,r,Tn(9011)),xM(s,s.sites.get("harbor"),Tn(2203)),yM(s,s.sites.get("aster"),Tn(3307)),vM(s,s.sites.get("verdant"),Tn(4409)),_M(s,s.sites.get("ember"),Tn(5519)),MM(s,Tn(6631));for(let M of ih)rM(s,M);for(let M of s.sites.values())Y_(s,M,Tn(M.isl.seed*3571+7>>>0));dM(s);let{group:o,meshes:a}=em(t,F_);o.name="city-voxels";let l=new Ht;l.name="city",l.add(o),l.add(s.dynGroup);let c=a.windows?a.windows.material:null,h=a.glow?a.glow.material:null,u=0,f=0;for(let M of s.sites.values())u+=M.buildings.length,f+=M.trees.length;let d={night:.2,density:e.density};function x(M){let y=Nt(typeof M=="number"?M:0,0,1.2);d.night=y,c&&c.color.setScalar(An(.46,1.02,y)),h&&h.color.setScalar(An(.84,1,y));let _=s.dyn;_.cabMat&&_.cabMat.color.copy(_.cabBase).multiplyScalar(An(.85,1.22,y)),_.beamMat&&(_.beamMat.opacity=An(.03,.26,y))}x(d.night);function g(M,y,_){let b=typeof y=="number"?y:0;_&&typeof _.night=="number"&&Math.abs(_.night-d.night)>.002&&x(_.night);let A=s.dyn,I=_&&Number.isFinite(_.hour)?_.hour:17.4,S=(I%12+12)%12/12*Math.PI*2,w=(I%1+1)%1*Math.PI*2;for(let O=0;O<A.hands.length;O++)A.hands[O].hour.rotation.z=-S,A.hands[O].minute.rotation.z=-w;if(A.cab){let O=(b%20+20)%20/20,H;O<.42?H=Gn(0,1,O/.42):O<.52?H=1:O<.94?H=1-Gn(0,1,(O-.52)/.42):H=0,A.cab.position.y=An(27.4,48.2,H)}s.waterMat&&(s.waterMat.uniforms.uTime.value=b);for(let O=0;O<s.flagMaterials.length;O++)s.flagMaterials[O].uniforms.uTime.value=b;for(let O=0;O<A.rotors.length;O++){let H=A.rotors[O];H.child.rotation[H.axis]=H.phase+b*H.speed}for(let O=0;O<A.beams.length;O++){let H=A.beams[O];H.group.rotation.y=H.phase+b*H.speed}for(let O=0;O<A.beacons.length;O++){let H=A.beacons[O],L=.5+.5*Math.sin(b*H.speed+H.phase);H.material.color.copy(H.base).multiplyScalar(.35+.75*L*L)}let R=A.smokePoints;if(R){let O=R.pos,H=R.parts;for(let L=0;L<H.length;L++){let V=H[L],le=V.e,Z=((b*.17*V.sp+V.ph)%1+1)%1;O[L*3]=le.x+V.jx*(.4+Z*1.7)+Z*Z*2.4,O[L*3+1]=le.y+Z*le.rise,O[L*3+2]=le.z+V.jz*(.4+Z*1.4)}R.points.geometry.attributes.position.needsUpdate=!0}let N=A.mistPoints;if(N){let O=N.pos,H=N.parts;for(let L=0;L<H.length;L++){let V=H[L],le=V.e,Z=((b*.22*V.sp+V.ph)%1+1)%1,Ee=V.a+Z*1.3;O[L*3]=le.x+Math.cos(Ee)*(V.r+Z*1.7),O[L*3+1]=le.y+Z*V.rise,O[L*3+2]=le.z+Math.sin(Ee)*(V.r*.7+Z*1.2)}N.points.geometry.attributes.position.needsUpdate=!0}}function p(M){let y;typeof M=="string"?y=M==="performance"?.55:M==="balanced"?.8:1:M&&typeof M.density=="number"?y=Nt(M.density,.2,1.5):y=1,d.density=y;let _=Math.min(1,y+.1);s.dyn.smokePoints&&(s.dyn.smokePoints.points.geometry.setDrawRange(0,Math.max(1,Math.floor(s.dyn.smokePoints.parts.length*_))),s.dyn.smokePoints.points.visible=y>.3),s.dyn.mistPoints&&(s.dyn.mistPoints.points.geometry.setDrawRange(0,Math.max(1,Math.floor(s.dyn.mistPoints.parts.length*_))),s.dyn.mistPoints.points.visible=y>.3)}let m={spireTip:new D(0,Bn.spireTopY,0),central:new D(0,50,0)},T={totalVoxels:t.totalVoxels(),buildings:u,trees:f};return{group:l,update:g,setNight:x,setQuality:p,landmarks:m,stats:T,debug:{ctx:s,world:t,sites:s.sites,meshes:a,bridges:ih}}}var gf=3.2,xf=4,bM=.02,Xs=3.7,sh=17,Sa=4.2;var X2=Xs-Sa*.5,SM=1.75,rh=1/120,pm=3600,wM=2.5,EM=10,mm=7,TM=20,_m=.5,AM=96,df=28,CM=2.35;var RM=12,PM=.4,Y2=new D(0,1,0),pf=[[8.2,-4.6],[8.2,-2.3],[8.2,0],[8.2,2.3],[8.2,4.6],[7.6,-4.6],[7.6,-2.3],[7.6,0],[7.6,2.3],[7.6,4.6],[8.8,-3],[8.8,0],[8.8,3],[4.2,-10.2],[4.2,10.2],[3.7,-10.4],[3.7,10.4],[4.6,-10.6],[4.6,10.6],[6.6,-6],[6.6,6]],oh=new We;function Tt(i){return oh.set(i),[oh.r,oh.g,oh.b]}function IM(i,e){return[i[0]*e,i[1]*e,i[2]*e]}function LM(i){return i<0?0:i>1?1:i}function _r(i,e){let t=i%e;return t<0&&(t+=e),t}function Zi(i,e,t){let n=e-i;return n%=t,n<0&&(n+=t),n}function ah(i,e){let t=i%e;return t<0&&(t+=e),t>e*.5&&(t-=e),t}var Ws=[0,0,0];function gm(i,e,t,n,s,r,o){let a=i,l=e,c=t;if(n){let h=Math.cos(n),u=Math.sin(n),f=l*h-c*u;c=l*u+c*h,l=f}if(s){let h=Math.cos(s),u=Math.sin(s),f=a*h+c*u;c=-a*u+c*h,a=f}if(r){let h=Math.cos(r),u=Math.sin(r),f=a*h-l*u;l=a*u+l*h,a=f}return o[0]=a,o[1]=l,o[2]=c,o}var DM=[{o:[-1,0,0],c:[[-1,-1,-1],[-1,1,-1],[-1,1,1],[-1,-1,1]]},{o:[1,0,0],c:[[1,-1,-1],[1,-1,1],[1,1,1],[1,1,-1]]},{o:[0,-1,0],c:[[-1,-1,-1],[1,-1,-1],[1,-1,1],[-1,-1,1]]},{o:[0,1,0],c:[[-1,1,-1],[-1,1,1],[1,1,1],[1,1,-1]]},{o:[0,0,-1],c:[[-1,-1,-1],[-1,1,-1],[1,1,-1],[1,-1,-1]]},{o:[0,0,1],c:[[-1,-1,1],[1,-1,1],[1,1,1],[-1,1,1]]}],xi=class{constructor(){this.pos=[],this.nrm=[],this.col=[],this.idx=[],this.ox=0,this.oy=0,this.oz=0,this.xx=1,this.xy=0,this.xz=0,this.yx=0,this.yy=1,this.yz=0,this.zx=0,this.zy=0,this.zz=1}setFrame(e,t,n,s){this.ox=e.x,this.oy=e.y,this.oz=e.z,this.xx=t.x,this.xy=t.y,this.xz=t.z,this.yx=n.x,this.yy=n.y,this.yz=n.z,this.zx=s.x,this.zy=s.y,this.zz=s.z}resetFrame(){this.ox=0,this.oy=0,this.oz=0,this.xx=1,this.xy=0,this.xz=0,this.yx=0,this.yy=1,this.yz=0,this.zx=0,this.zy=0,this.zz=1}_wx(e,t,n){return this.ox+this.xx*e+this.yx*t+this.zx*n}_wy(e,t,n){return this.oy+this.xy*e+this.yy*t+this.zy*n}_wz(e,t,n){return this.oz+this.xz*e+this.yz*t+this.zz*n}_dx(e,t,n){return this.xx*e+this.yx*t+this.zx*n}_dy(e,t,n){return this.xy*e+this.yy*t+this.zy*n}_dz(e,t,n){return this.xz*e+this.yz*t+this.zz*n}_pushQuad(e,t,n,s,r,o,a,l,c,h,u,f,d,x,g,p,m){let T=s-e,M=r-t,y=o-n,_=a-e,b=l-t,A=c-n,I=M*A-y*b,S=y*_-T*A,w=T*b-M*_,R=Math.hypot(I,S,w);if(R<1e-9)return;if(I/=R,S/=R,w/=R,m&&this._dx(x,g,p)*I+this._dy(x,g,p)*S+this._dz(x,g,p)*w<0){let H=s,L=r,V=o;s=h,r=u,o=f,h=H,u=L,f=V,I=-I,S=-S,w=-w}let N=this.pos.length/3;this.pos.push(e,t,n,s,r,o,a,l,c,h,u,f),this.nrm.push(I,S,w,I,S,w,I,S,w,I,S,w),this.col.push(d[0],d[1],d[2],d[0],d[1],d[2],d[0],d[1],d[2],d[0],d[1],d[2]),this.idx.push(N,N+1,N+2,N,N+2,N+3)}_pushTri(e,t,n,s,r,o,a,l,c,h,u,f,d){let x=s-e,g=r-t,p=o-n,m=a-e,T=l-t,M=c-n,y=g*M-p*T,_=p*m-x*M,b=x*T-g*m,A=Math.hypot(y,_,b);if(A<1e-9)return;y/=A,_/=A,b/=A;let I=this._dx(u,f,d),S=this._dy(u,f,d),w=this._dz(u,f,d);if(I*y+S*_+w*b<0){let N=s,O=r,H=o;s=a,r=l,o=c,a=N,l=O,c=H,y=-y,_=-_,b=-b}let R=this.pos.length/3;this.pos.push(e,t,n,s,r,o,a,l,c),this.nrm.push(y,_,b,y,_,b,y,_,b),this.col.push(h[0],h[1],h[2],h[0],h[1],h[2],h[0],h[1],h[2]),this.idx.push(R,R+1,R+2)}quad(e,t,n,s,r){let o=this._wx(e[0],e[1],e[2]),a=this._wy(e[0],e[1],e[2]),l=this._wz(e[0],e[1],e[2]),c=this._wx(t[0],t[1],t[2]),h=this._wy(t[0],t[1],t[2]),u=this._wz(t[0],t[1],t[2]),f=this._wx(n[0],n[1],n[2]),d=this._wy(n[0],n[1],n[2]),x=this._wz(n[0],n[1],n[2]),g=this._wx(s[0],s[1],s[2]),p=this._wy(s[0],s[1],s[2]),m=this._wz(s[0],s[1],s[2]);this._pushQuad(o,a,l,c,h,u,f,d,x,g,p,m,r,0,0,0,!1)}box(e,t,n,s,r,o,a,l=0,c=0,h=0){let u=s*.5,f=r*.5,d=o*.5,x=l||c||h;for(let g=0;g<6;g++){let p=DM[g],m=[],T=[],M=[];for(let Ee=0;Ee<4;Ee++){let Ce=p.c[Ee],ze=Ce[0]*u,Me=Ce[1]*f,ye=Ce[2]*d;x&&(gm(ze,Me,ye,l,c,h,Ws),ze=Ws[0],Me=Ws[1],ye=Ws[2]),m.push(e+ze),T.push(t+Me),M.push(n+ye)}let y=p.o[0],_=p.o[1],b=p.o[2];x&&(gm(y,_,b,l,c,h,Ws),y=Ws[0],_=Ws[1],b=Ws[2]);let A=this._wx(m[0],T[0],M[0]),I=this._wy(m[0],T[0],M[0]),S=this._wz(m[0],T[0],M[0]),w=this._wx(m[1],T[1],M[1]),R=this._wy(m[1],T[1],M[1]),N=this._wz(m[1],T[1],M[1]),O=this._wx(m[2],T[2],M[2]),H=this._wy(m[2],T[2],M[2]),L=this._wz(m[2],T[2],M[2]),V=this._wx(m[3],T[3],M[3]),le=this._wy(m[3],T[3],M[3]),Z=this._wz(m[3],T[3],M[3]);this._pushQuad(A,I,S,w,R,N,O,H,L,V,le,Z,a,y,_,b,!0)}}prism(e,t,n,s,r,o,a,l,c=0,h=!0,u=!1){let f=Math.PI*2/a;for(let d=0;d<a;d++){let x=c+d*f,g=x+f,p=Math.cos(x),m=Math.sin(x),T=Math.cos(g),M=Math.sin(g),y=[e+n*p,r,t+n*m],_=[e+n*T,r,t+n*M],b=[e+s*T,o,t+s*M],A=[e+s*p,o,t+s*m],I=c+(d+.5)*f;this._pushQuad(this._wx(y[0],y[1],y[2]),this._wy(y[0],y[1],y[2]),this._wz(y[0],y[1],y[2]),this._wx(A[0],A[1],A[2]),this._wy(A[0],A[1],A[2]),this._wz(A[0],A[1],A[2]),this._wx(b[0],b[1],b[2]),this._wy(b[0],b[1],b[2]),this._wz(b[0],b[1],b[2]),this._wx(_[0],_[1],_[2]),this._wy(_[0],_[1],_[2]),this._wz(_[0],_[1],_[2]),l,Math.cos(I),0,Math.sin(I),!0),h&&this._pushTri(this._wx(e,o,t),this._wy(e,o,t),this._wz(e,o,t),this._wx(A[0],A[1],A[2]),this._wy(A[0],A[1],A[2]),this._wz(A[0],A[1],A[2]),this._wx(b[0],b[1],b[2]),this._wy(b[0],b[1],b[2]),this._wz(b[0],b[1],b[2]),l,0,1,0),u&&this._pushTri(this._wx(e,r,t),this._wy(e,r,t),this._wz(e,r,t),this._wx(_[0],_[1],_[2]),this._wy(_[0],_[1],_[2]),this._wz(_[0],_[1],_[2]),this._wx(y[0],y[1],y[2]),this._wy(y[0],y[1],y[2]),this._wz(y[0],y[1],y[2]),l,0,-1,0)}}buildGeometry(){let e=new Kt;return e.setAttribute("position",new Dt(this.pos,3)),e.setAttribute("normal",new Dt(this.nrm,3)),e.setAttribute("color",new Dt(this.col,3)),e.setIndex(this.idx),e.computeBoundingSphere(),e}build(e,t={}){if(this.idx.length===0)return null;let n=new ut(this.buildGeometry(),e);return n.name=t.name||"transit-mesh",n.castShadow=t.castShadow??!1,n.receiveShadow=t.receiveShadow??!0,n}};function qn(i,e,t,n,s){let r=n[0]-t[0],o=n[1]-t[1],a=Math.hypot(r,o)||1,l=-o/a,c=r/a,h=i.pos.length/3,u=e.length;for(let f=0;f<u;f++){let d=e[f],x=d.px+d.rx*t[0],g=d.py+t[1],p=d.pz+d.rz*t[0],m=d.px+d.rx*n[0],T=d.py+n[1],M=d.pz+d.rz*n[0],y=d.rx*l,_=c,b=d.rz*l;i.pos.push(x,g,p,m,T,M),i.nrm.push(y,_,b,y,_,b),i.col.push(s[0],s[1],s[2],s[0],s[1],s[2])}for(let f=0;f<u-1;f++){let d=h+f*2,x=d+2;i.idx.push(d,x,x+1,d,x+1,d+1)}}function NM(i,e,t){let n=Math.max(24,Math.round(e/t)),s=[],r=new D,o=new D;for(let a=0;a<=n;a++){let l=a%n/n;i.getPointAt(l,r),i.getTangentAt(l,o);let c=Math.hypot(o.x,o.z)||1;s.push({px:r.x,py:r.y,pz:r.z,rx:o.z/c,ry:0,rz:-o.x/c,tx:o.x/c,ty:o.y,tz:o.z/c})}return{rows:s,n}}function ys(i,e,t,n){let s=_r(t,e)/e;i.getPointAt(s,n.p),i.getTangentAt(s,n.t),n.t.normalize();let r=Math.hypot(n.t.x,n.t.z)||1;return n.fx=n.t.x/r,n.fz=n.t.z/r,n.rx=n.fz,n.rz=-n.fx,n}function UM(i){let e=i.length,t=i.curve,s=Math.max(16,Math.round(e/.5)),r=e/s,o=new Float32Array(s),a=new D,l=new D,c=1.2;for(let u=0;u<s;u++){let f=u/s,d=f-c/e;d<0&&(d+=1);let x=f+c/e;x>1&&(x-=1),t.getTangentAt(d,a),t.getTangentAt(x,l);let g=Math.max(-1,Math.min(1,a.dot(l))),p=Math.acos(g),m=p>1e-5?2*c/p:1e6,T=Math.sqrt(EM*m);T<mm&&(T=mm),T>i.maxSpeed&&(T=i.maxSpeed),o[u]=T}let h=i.decel*.8;for(let u=0;u<3;u++)for(let f=s-1;f>=0;f--){let d=o[(f+1)%s],x=Math.sqrt(d*d+2*h*r);o[f]>x&&(o[f]=x)}return{n:s,step:r,v:o}}function xm(i,e){let t=e/i.step,n=i.n,s=Math.floor(t),r=t-s;s%=n,s<0&&(s+=n);let o=s+1===n?0:s+1,a=i.v[s];return a+(i.v[o]-a)*r}function FM(i){let e=_m,t=Math.round(AM/e),n=i.decel*.8,s=new Float32Array(t+1);s[0]=0;for(let r=1;r<=t;r++){let o=r*e,a=Math.sqrt(s[r-1]*s[r-1]+2*n*e),l=o<TM?i.stationApproachSpeed:i.maxSpeed;a>l&&(a=l),s[r]=a}return s}function ym(i,e,t){if(e<=0)return 0;let n=i.length-1,s=e/_m;if(s>=n)return t;let r=Math.floor(s),o=i[r];return o+(i[r+1]-o)*(s-r)}function lh(i,e,t){if(i<=0)return 0;let n=t.accel,s=t.decel,r=t.maxSpeed;e=e<0?0:e>r?r:e;let o=r*r/(2*s),a=(r*r-e*e)/(2*n);if(i>=a+o)return(r-e)/n+(i-a-o)/r+r/s;let l=(i+e*e/(2*n))/(1/(2*n)+1/(2*s)),c=Math.sqrt(Math.max(l,e*e));if(c<=e+1e-6){let h=Math.sqrt(Math.max(0,e*e-2*s*i));return(e-h)/s}return(c-e)/n+c/s}function OM(i,e,t){let n=i.length,s=i.stations,r=s.length;if(e.dwelling&&e.nextStationIdx===t)return 0;let o=0,a=e.nextStationIdx,l=e.speed,c=Zi(e.s,s[a].s,n);if(e.dwelling?(o+=Math.max(0,e.dwellLeft),l=0):o+=lh(c,l,i),a===t)return o;for(let h=0;h<r+1;h++){o+=s[a].dwell;let u=(a+1)%r,f=s[a].distanceToNext;if(u===t)return o+lh(f,0,i);o+=lh(f,0,i),a=u}return o}function vm(i,e,t,n){let s=i.length,r=i.trains;for(let o=0;o<r.length;o++){let a=r[o];if(a===t)continue;if(a.dwelling&&a.nextStationIdx===e)return!0;let l=ah(n-a.s,s),c=a.totalLength-gf*.5,h=gf*.5;if(l>=-c-1&&l<=h+1)return!0}return!1}function zM(i,e){let t=i.length,n=i.trains,s=!1;for(let r=0;r<n.length;r++){let o=n[r],a=Zi(e.s,o.s,t);if(a<=df)return"red";let l=Zi(o.s,e.s,t);l>0&&l<=16&&(o.state==="braking"||o.state==="dwelling"||o.state==="holding"||o.speed<i.maxSpeed*.45)&&(s=!0),a>df&&a<=df+22&&(o.state==="braking"||o.state==="dwelling"||o.state==="holding"||o.speed<i.maxSpeed*.55)&&(s=!0)}return s?"amber":"green"}function Mm(){return typeof document<"u"&&document&&typeof document.createElement=="function"}function mf(i,e,t){if(!Mm())return null;let n=document.createElement("canvas");n.width=i,n.height=e;let s=n.getContext&&n.getContext("2d");if(!s)return null;t(s,i,e);let r=new fs(n);return r.colorSpace=hn,r.anisotropy=8,r.minFilter=Hi,r.magFilter=yn,r.needsUpdate=!0,{canvas:n,ctx:s,texture:r}}function bm(i,e,t,n,s,r){let o=Math.min(r,n*.5,s*.5);i.beginPath(),i.moveTo(e+o,t),i.lineTo(e+n-o,t),i.arc(e+n-o,t+o,o,-Math.PI/2,0),i.lineTo(e+n,t+s-o),i.arc(e+n-o,t+s-o,o,0,Math.PI/2),i.lineTo(e+o,t+s),i.arc(e+o,t+s-o,o,Math.PI/2,Math.PI),i.lineTo(e,t+o),i.arc(e+o,t+o,o,Math.PI,Math.PI*1.5),i.closePath()}function BM(i,e,t,n,s){let r=i.createLinearGradient(0,0,e,t);r.addColorStop(0,"#101730"),r.addColorStop(1,"#1d2748"),i.fillStyle=r,i.fillRect(0,0,e,t),i.fillStyle=s.css,i.fillRect(0,0,22,t),i.fillRect(22,t-10,e-22,10);let o=62,a=46,l=214,c=t-92;bm(i,o,a,l,c,26),i.fillStyle=s.css,i.fill(),i.fillStyle="#0d1428",i.textAlign="center",i.textBaseline="middle",i.font='800 106px "JetBrains Mono", "Space Grotesk", ui-monospace, monospace',i.fillText(n.code,o+l/2,a+c/2+4),i.textAlign="left",i.fillStyle="#f7eedb";let h=92;for(i.font=`700 ${h}px "Space Grotesk", "Segoe UI", system-ui, sans-serif`;h>44&&i.measureText(n.name).width>e-370;)h-=4,i.font=`700 ${h}px "Space Grotesk", "Segoe UI", system-ui, sans-serif`;i.fillText(n.name,312,t*.46),i.fillStyle=s.css,i.font='600 34px "JetBrains Mono", "Space Grotesk", ui-monospace, monospace',i.fillText(`${s.short} \xB7 ${s.name.toUpperCase()}`,314,t*.77)}function kM(i,e,t,n,s){i.fillStyle="#101730",i.fillRect(0,0,e,t),i.fillStyle=s.css,i.fillRect(0,0,e,12),bm(i,24,32,e-48,t-86,20),i.fillStyle=s.css,i.fill(),i.textAlign="center",i.textBaseline="middle",i.fillStyle="#0d1428",i.font='800 128px "JetBrains Mono", "Space Grotesk", ui-monospace, monospace',i.fillText(n.code,e/2,34+(t-86)/2+4),i.fillStyle="#f7eedb",i.font='700 30px "JetBrains Mono", ui-monospace, monospace',i.fillText(s.short,e/2,t-22)}function Sm(i,e,t,n,s,r){i.save(),i.scale(e/512,t/256),e=512,t=256,i.fillStyle="#0b1124",i.fillRect(0,0,e,t),i.strokeStyle="rgba(255,255,255,0.10)",i.lineWidth=4,i.strokeRect(2,2,e-4,t-4),i.fillStyle=s.css,i.fillRect(0,0,10,t),i.textBaseline="middle",i.textAlign="left",i.fillStyle=s.css,i.font='700 30px "JetBrains Mono", ui-monospace, monospace',i.fillText(`NEXT ARRIVALS \xB7 ${n.code}`,34,42),i.textAlign="right",i.fillStyle="rgba(247,238,219,0.62)",i.font='600 22px "JetBrains Mono", ui-monospace, monospace',i.fillText(s.short,e-28,42),i.fillStyle="rgba(255,255,255,0.12)",i.fillRect(30,68,e-60,2);for(let o=0;o<2;o++){let a=122+o*76,l=r[o]||null;if(i.textAlign="left",!l){i.fillStyle="rgba(247,238,219,0.4)",i.font='500 30px "Space Grotesk", system-ui, sans-serif',i.fillText("\u2014",42,a);continue}i.fillStyle=s.css,i.font='700 26px "JetBrains Mono", ui-monospace, monospace',i.fillText(l.id,38,a),i.fillStyle="#f7eedb",i.font='700 36px "Space Grotesk", "Segoe UI", system-ui, sans-serif',i.fillText(l.name,190,a),i.textAlign="right";let c=l.eta;i.fillStyle=c<.5?s.css:"#f7eedb",i.font='700 34px "JetBrains Mono", ui-monospace, monospace',i.fillText(c<.5?"NOW":`${Math.max(1,Math.ceil(c))}s`,e-34,a)}i.textAlign="left",i.fillStyle="rgba(247,238,219,0.42)",i.font='600 18px "JetBrains Mono", ui-monospace, monospace',i.fillText("AURELIA TRANSIT \xB7 LIVE",36,t-26),i.restore()}function wm({quality:i}={}){let e=i||{},t=Math.max(.4,Math.min(1,typeof e.density=="number"?e.density:1)),n=new Ht;n.name="transit";let s=new Vn({vertexColors:!0,roughness:.72,metalness:.14});s.name="transit-structure";let r=new Vn({vertexColors:!0,roughness:.42,metalness:.24});r.name="transit-train-body";let o=new Lt({vertexColors:!0,toneMapped:!1}),a=new Lt({vertexColors:!0,toneMapped:!1}),l=new Lt({vertexColors:!0,toneMapped:!1}),c=new Lt({vertexColors:!0,toneMapped:!1}),h={red:new Lt({toneMapped:!1}),amber:new Lt({toneMapped:!1}),green:new Lt({toneMapped:!1})},u=new Lt({color:658710,toneMapped:!1}),f={red:[3.4,.28,.18],amber:[3.6,1.75,.2],green:[.38,3.2,1.3]},d=[];function x($,ee,pe){return $.color.setScalar(ee),d.push({mat:$,day:ee,night:pe}),$}x(o,.9,1.85),x(a,.85,2),x(l,.55,1.4),x(c,1,2);let g={ivory:Tt(15787213),concrete:Tt(14931905),concreteDark:Tt(13220770),stone:Tt(11839118),steel:Tt(3818072),steelDark:Tt(2501956),steelLight:Tt(10134452),navy:Tt(1712448),copper:Tt(11561541),terracotta:Tt(11031610),teal:Tt(2775918),glass:Tt(2838368),wood:Tt(11035708),deck:Tt(15327181),skirt:Tt(13484201),underside:Tt(2239302),tie:Tt(12168341),rail:Tt(12897496),lampWarm:[1.55,1.08,.56]},p=[],m=0;function T($){if(typeof $!="number"||!Number.isFinite($))return;let ee=LM($);m=ee;for(let ie=0;ie<d.length;ie++){let ce=d[ie];ce.mat.color.setScalar(ce.day+(ce.night-ce.day)*ee)}let pe=.82+.42*ee;for(let ie of["red","amber","green"]){let ce=f[ie];h[ie].color.setRGB(ce[0]*pe,ce[1]*pe,ce[2]*pe)}for(let ie=0;ie<p.length;ie++)p[ie].intensity=ee*16}let M=Object.values(En),y=[],_={};for(let $ of M){let ee={id:$.id,name:$.name,short:$.short,tagline:$.tagline,css:$.css,color:$.color,curve:$.curve,length:$.length,maxSpeed:$.maxSpeed,accel:$.accel,decel:$.decel,stationApproachSpeed:$.stationApproachSpeed,minGap:$.minGap,gapBuffer:wM,bComfort:$.decel*.8,stations:$.stations,trains:[],signals:[],pylons:[],activeSignals:0};ee.curveProfile=UM(ee),ee.stopProfile=FM(ee),y.push(ee),_[ee.id]=ee}let b=[],A={},I=[];for(let $ of gs){let ee=$.tangent,pe=Math.hypot(ee.x,ee.z)||1,ie=ee.x/pe,ce=ee.z/pe,W=ce,Q=-ie,fe=-$.side,he=null;for(let E=0;E<pf.length;E++){let G=pf[E][0],J=pf[E][1],ne=fe*G,te=$.position.x+W*ne+ie*J,ke=$.position.z+Q*ne+ce*J,Te=xa(te,ke);if(Te===null)continue;let He=$.position.y-Te;if(He<3||He>15)continue;let Fe=Bs(te,ke).distance;if(Fe<4.4)continue;let ge=Math.hypot(te-$.anchor[0],ke-$.anchor[2]);if(ge>11.3)continue;let Ge=!1;for(let Xe of I)if(Math.hypot(Xe.wx-te,Xe.wz-ke)<8){Ge=!0;break}if(!Ge){he={ax:G,along:J,lx:ne,lz:J,wx:te,wz:ke,groundY:Te,routeDistance:Fe,anchorDistance:ge};break}}if(!he){let G=fe*3.7,J=$.position.x+W*G+ie*-10.5,ne=$.position.z+Q*G+ce*-10.5,te=xa(J,ne);he={ax:3.7,along:-10.5,lx:G,lz:-10.5,wx:J,wz:ne,groundY:te===null?zn.cloudSeaY-2:te,routeDistance:Bs(J,ne).distance,anchorDistance:Math.hypot(J-$.anchor[0],ne-$.anchor[2])}}I.push(he);let P={id:$.id,lineId:$.lineId,name:$.name,code:$.code,s:$.s,index:$.index,position:$.position,tangent:$.tangent,side:$.side,dwell:$.dwell,access:he};b.push(P),A[$.id]=P}let S=new ds(.145,10,8),w=[],R={p:new D,t:new D,fx:0,fz:0,rx:0,rz:0},N=new D,O=new D(0,1,0),H=new D,L=new D;for(let $ of y){let ee=$.length,pe=$.curve,ie=Tt($.color),ce=IM(ie,1),W=.62/t,{rows:Q}=NM(pe,ee,W),fe=new xi,he=new xi;qn(fe,Q,[-1.72,0],[1.72,0],g.deck),qn(fe,Q,[1.72,0],[1.95,-.1],g.skirt),qn(fe,Q,[1.95,-.1],[1.95,-.48],g.steel),qn(fe,Q,[1.95,-.48],[1.7,-.72],g.skirt),qn(fe,Q,[1.7,-.72],[-1.7,-.72],g.underside),qn(fe,Q,[-1.7,-.72],[-1.95,-.48],g.skirt),qn(fe,Q,[-1.95,-.48],[-1.95,-.1],g.steel),qn(fe,Q,[-1.95,-.1],[-1.72,0],g.skirt);for(let me of[-.68,.68])qn(fe,Q,[me-.075,.09],[me+.075,.09],g.rail),qn(fe,Q,[me+.075,.09],[me+.075,0],g.steelLight),qn(fe,Q,[me-.075,0],[me-.075,.09],g.steelLight);qn(he,Q,[-.085,.012],[.085,.012],ce),qn(he,Q,[-1.67,.012],[-1.56,.012],ce),qn(he,Q,[1.56,.012],[1.67,.012],ce);let P=2.4/Math.max(.7,t),E=Math.floor(ee/P);for(let me=0;me<E;me++){let xe=(me+.5)*(ee/E);ys(pe,ee,xe,R),N.set(R.rx,0,R.rz),H.set(R.fx,0,R.fz),L.copy(R.p),fe.setFrame(L,N,O,H),fe.box(-.86,.012,0,1.32,.026,.22,g.tie),fe.box(.86,.012,0,1.32,.026,.22,g.tie),fe.resetFrame()}let J=Math.max(1,Math.round(ee/55));for(let me=0;me<J;me++){let xe=_r((me+.5)*(ee/J),ee);if(ys(pe,ee,xe,R),N.set(R.rx,0,R.rz),H.set(R.fx,0,R.fz),L.copy(R.p),fe.setFrame(L,N,O,H),he.setFrame(L,N,O,H),t>=.65)for(let F of[-1,1])fe.box(F*2,-.3,0,.06,.22,1.25,g.ivory),he.box(F*2.045,-.3,0,.03,.11,.62,ce);fe.resetFrame(),he.resetFrame()}for(let me of $.stations)for(let xe of[-8.1,8.1])ys(pe,ee,me.s+xe,R),N.set(R.rx,0,R.rz),H.set(R.fx,0,R.fz),L.copy(R.p),he.setFrame(L,N,O,H),he.box(0,.03,0,3.36,.03,.42,ce),he.box(1.99,-.28,0,.05,.24,1.5,ce),he.box(-1.99,-.28,0,.05,.24,1.5,ce),he.resetFrame();let ne=new xi;$.pylons.length=0;let te=5.5,ke=$.id==="meridian"?11.6:12;for(let me=te;me<ee-1.5;me+=ke){let xe=!1;for(let St of $.stations)if(Math.abs(ah(me-St.s,ee))<RM){xe=!0;break}if(xe)continue;ys(pe,ee,me,R);let F=R.p.x,ue=R.p.z,be=R.p.y-.72,Le=xa(F,ue),_e=Le!==null,re=_e?Le-.8:zn.cloudSeaY-2,we=be-re;if(we<2)continue;if(N.set(R.rx,0,R.rz),H.set(R.fx,0,R.fz),L.set(F,re,ue),ne.setFrame(L,N,O,H),he.setFrame(L,N,O,H),_e)ne.box(0,1.15*.5,0,2.3,1.15,2.3,g.stone),ne.box(0,1,0,1.6,.4,1.6,g.concreteDark),he.prism(0,0,.78,.78,.98,1.08,8,ce,Math.PI/8,!1,!1),ne.prism(0,0,.62,.4,1.2,Math.max(1.6,we-1.32),8,g.concrete,Math.PI/8,!1,!1);else{ne.box(0,.4,0,2.2,.8,2.2,g.concreteDark),ne.prism(0,0,.66,.4,.7,Math.max(1.2,we-1.32),8,g.concrete,Math.PI/8,!1,!1);let St=Math.floor((we-4)/8.5);for(let Dn=1;Dn<=St;Dn++){let vi=.7+Dn*8.5;if(vi>we-4)break;ne.prism(0,0,.52,.52,vi,vi+.22,8,g.steel,Math.PI/8,!1,!1)}}ne.box(0,we-1.45,0,1.22,.24,1.22,g.steel),ne.box(0,we-1.15,0,4.5,.34,.95,g.steel),ne.box(-1.42,we-.88,0,.64,.36,1.06,g.steelDark),ne.box(1.42,we-.88,0,.64,.36,1.06,g.steelDark);let Ne=Math.max(1.6,we-3.4),st=1.9,nt=we-1.25-Ne,_t=Math.hypot(st,nt),Vt=Math.atan2(nt,st),cn=(we-1.25+Ne)*.5;if(ne.box(-st*.5,cn,0,_t,.17,.2,g.steel,0,0,Vt),ne.box(st*.5,cn,0,_t,.17,.2,g.steel,0,0,-Vt),he.prism(0,0,.5,.5,we-1.78,we-1.62,8,ce,Math.PI/8,!1,!1),he.box(-2.2,we-1.15,0,.24,.26,.52,ce),he.box(2.2,we-1.15,0,.24,.26,.52,ce),we>10){let St=re+(_e?1.9:4.2);St<be-3&&he.prism(0,0,.53,.53,St-re,St-re+.16,8,ce,Math.PI/8,!1,!1)}ne.resetFrame(),he.resetFrame(),$.pylons.push({s:me,x:F,z:ue,footY:re,topY:be,grounded:_e})}let Te=new xi,He=[];for(let me=0;me<$.stations.length;me++){let xe=$.stations[me],F=xe.distanceToNext,ue=F>52?[.3,.68]:[.45];for(let be of ue)He.push({s:_r(xe.s+F*be,ee),nextStation:xe.next})}let Fe=0;for(let me of He){let xe=me.s,F=!1;for(let Ne of[0,3.2,-3.2,6,-6]){let st=_r(me.s+Ne,ee),nt=!1;for(let _t of $.stations)if(Math.abs(ah(st-_t.s,ee))<14){nt=!0;break}if(!nt){for(let _t of $.pylons)if(Math.abs(ah(st-_t.s,ee))<2.8){nt=!0;break}}if(!nt){xe=st,F=!0;break}}if(!F)continue;ys(pe,ee,xe,R);let ue=me.nextStation.side*CM;N.set(R.rx,0,R.rz),H.set(R.fx,0,R.fz),L.copy(R.p),Te.setFrame(L,N,O,H),he.setFrame(L,N,O,H),Te.box(ue,1.45,0,.16,4.9,.16,g.steelDark),Te.box(ue-Math.sign(ue)*.55,-.28,0,1,.14,.16,g.steelDark),Te.box(ue,2.35,-.02,.26,.36,.16,g.ivory),Te.box(ue,3.3,-.06,.42,1.04,.3,g.navy),Te.box(ue,3.88,-.14,.5,.08,.38,g.navy);for(let Ne of[-.3,0,.3])Te.box(ue,3.3+Ne,-.21,.25,.21,.06,[.015,.018,.03]);he.box(ue,2.35,-.1,.16,.2,.04,ce);let be=R.p.x+R.rx*ue-R.fx*.25,Le=R.p.y+3.3,_e=R.p.z+R.rz*ue-R.fz*.25;Te.resetFrame(),he.resetFrame();let re={id:`${$.short}-SIG-${String(Fe+1).padStart(2,"0")}`,s:xe,state:"green",lx:be,ly:Le,lz:_e,lamp:null,_lastState:""},we=new ut(S,u);we.position.set(be,Le,_e),we.name=re.id,we.castShadow=!1,n.add(we),re.lamp=we,$.signals.push(re),Fe++}let ge=fe.build(s,{name:`guideway-${$.id}`,castShadow:!1,receiveShadow:!0});ge&&n.add(ge);let Ge=he.build(o,{name:`guideway-glow-${$.id}`,castShadow:!1,receiveShadow:!1});Ge&&n.add(Ge);let Xe=ne.build(s,{name:`pylons-${$.id}`,castShadow:!0,receiveShadow:!0});Xe&&n.add(Xe);let Ye=Te.build(s,{name:`signals-${$.id}`,castShadow:!1,receiveShadow:!0});Ye&&n.add(Ye)}for(let $ of b){let ee=_[$.lineId],pe=VM($,ee,{structureMat:s,stationGlowMat:a,C:g,density:t,displayBoards:w});n.add(pe)}let V={};for(let $ of y){let ee=$.id==="aurora"?{bodyMain:Tt(15984332),bodyLower:Tt(2305102),roof:Tt(1844288),stripe:Tt(16757844),stripe2:Tt(14711343),equipment:Tt(14207922),dark:Tt(1382956),glassDark:[.045,.06,.09],glassWarm:[1,.66,.3],head:[1.95,1.6,1.05],tail:[1.85,.24,.13],marker:[1,.55,.16],beacon:[1.6,.9,.3]}:{bodyMain:Tt(15594482),bodyLower:Tt(1843526),roof:Tt(1514298),stripe:Tt(5826303),stripe2:Tt(2924477),equipment:Tt(13228254),dark:Tt(1119530),glassDark:[.04,.06,.09],glassWarm:[.9,.72,.44],head:[1.95,1.6,1.05],tail:[1.85,.24,.13],marker:[.4,.95,1.1],beacon:[.6,1.2,1.35]};$.livery=ee;let pe=new xi;pe.box(0,0,0,.055,1.4,.9,ee.bodyMain),pe.box(.036,.34,0,.02,.56,.62,ee.glassDark),pe.box(.036,-.32,0,.02,.14,.82,ee.stripe),pe.box(.036,-.58,0,.02,.16,.86,ee.bodyLower),pe.box(.036,.66,0,.02,.04,.86,ee.bodyLower),V[$.id]=pe.buildGeometry()}let le=[];for(let $ of y){let ee=En[$.id],pe=$.length,ie=$.stations,ce=ee.trains.slice(),W=[];for(let Q=0;Q<ce.length;Q++){let fe=ce[Q],he=(fe.cars-1)*xf+gf,P=[];for(let G=0;G<fe.cars;G++){let J=HM(G,fe.cars,$.livery,V[$.id],{bodyMat:r,windowMat:l,lampMat:c});J.group.name=`${fe.id}-car${G+1}`,n.add(J.group),P.push(J),J.light&&p.push(J.light)}let E={id:fe.id,name:fe.name,lineId:$.id,lineName:$.name,css:$.css,cars:fe.cars,totalLength:he,s:_r(fe.startT*pe,pe),speed:0,speedKmh:0,state:"running",status:"",nextStationIdx:0,dwellLeft:0,doorsOpen:!1,dwelling:!1,gapAhead:0,etaSeconds:0,carList:P,line:$,_isInitialDwell:!1};W.push(E)}if(W.sort((Q,fe)=>Q.s-fe.s),$.id==="aurora"&&W.length>0){let Q=ie.findIndex(fe=>fe.id==="harbor");if(Q>=0){let fe=W[0];fe.s=ie[Q].s,fe.dwelling=!0,fe.doorsOpen=!0,fe.dwellLeft=ie[Q].dwell,fe.nextStationIdx=Q,fe._isInitialDwell=!0}}for(let Q of W){if(!Q._isInitialDwell){let fe=0,he=1/0;for(let P=0;P<ie.length;P++){let E=Zi(Q.s,ie[P].s,pe);E>.6&&E<he&&(he=E,fe=P)}Q.nextStationIdx=fe}for(let fe of Q.carList)fe.light&&(fe.light.name=`${Q.id}-headlight`);$.trains.push(Q),le.push(Q)}}let Z={time:0,acc:0,displayTimer:0};function Ee($,ee){let pe=$.length,ie=$.stations,ce=$.trains,W=ce.length,Q=$.minGap,fe=$.gapBuffer,he=$.bComfort;for(let P=0;P<W;P++){let E=ce[P];if(E.dwelling){E.dwellLeft-=ee,E.dwellLeft<=0&&(E.dwellLeft=0,E.dwelling=!1,E.doorsOpen=!1,E.nextStationIdx=(E.nextStationIdx+1)%ie.length);continue}let G=ie[E.nextStationIdx],J=Zi(E.s,G.s,pe),ne=xm($.curveProfile,E.s),te=ym($.stopProfile,J,$.maxSpeed),ke=ce[(P-1+W)%W],Fe=Zi(E.s,ke.s,pe)-(ke.totalLength+E.totalLength)*.5-Q-fe,ge=Fe>0?Math.sqrt(2*he*Fe):0,Ge=1/0;if(vm($,E.nextStationIdx,E,G.s)){let xe=E.totalLength+Q+fe;J>xe&&(Ge=Math.sqrt(2*he*(J-xe)))}let Xe=$.maxSpeed;ne<Xe&&(Xe=ne),te<Xe&&(Xe=te),ge<Xe&&(Xe=ge),Ge<Xe&&(Xe=Ge);let Ye=E.speed;Ye<Xe?(Ye+=$.accel*ee,Ye>Xe&&(Ye=Xe)):Ye>Xe&&(Ye-=$.decel*ee,Ye<Xe&&(Ye=Xe)),Ye<0&&(Ye=0),E.speed=Ye;let me=Ye*ee;if(me>0)if(me>=J-1e-9)E.s=G.s,E.speed=0,E.dwelling=!0,E.doorsOpen=!0,E.dwellLeft=G.dwell;else{let xe=E.s+me;xe>=pe&&(xe-=pe),E.s=xe,Zi(E.s,G.s,pe)<=.025&&E.speed<=.8&&(E.s=G.s,E.speed=0,E.dwelling=!0,E.doorsOpen=!0,E.dwellLeft=G.dwell)}else J<=.04&&(E.s=G.s,E.dwelling=!0,E.doorsOpen=!0,E.dwellLeft=G.dwell)}for(let P=0;P<4;P++){let E=!1;for(let G=0;G<W;G++){let J=ce[G],ne=ce[(G-1+W)%W];if(Zi(J.s,ne.s,pe)-(ne.totalLength+J.totalLength)*.5<Q-1e-9){let Te=_r(ne.s-(ne.totalLength+J.totalLength)*.5-Q,pe);J.s=Te,J.speed=0,J.dwelling&&(J.dwelling=!1,J.doorsOpen=!1,J.dwellLeft=0),E=!0}}if(!E)break}}function Ce(){for(let $=0;$<y.length;$++){let ee=y[$],pe=ee.length,ie=ee.stations,ce=ee.trains,W=ce.length,Q=ee.maxSpeed;for(let he=0;he<W;he++){let P=ce[he],E=ie[P.nextStationIdx],G=Zi(P.s,E.s,pe),J=ce[(he-1+W)%W],ne=Zi(P.s,J.s,pe);P.gapAhead=ne-(J.totalLength+P.totalLength)*.5,P.speedKmh=P.speed*3.6;let te,ke;if(P.dwelling)te="dwelling",ke=`Dwelling at ${E.name}`;else{let Te=ym(ee.stopProfile,G,Q),He=xm(ee.curveProfile,P.s),Fe=P.gapAhead-ee.minGap-ee.gapBuffer,ge=Fe>0?Math.sqrt(2*ee.bComfort*Fe):0,Ge=vm(ee,P.nextStationIdx,P,E.s),Xe=1/0;if(Ge){let me=P.totalLength+ee.minGap+ee.gapBuffer;G>me&&(Xe=Math.sqrt(2*ee.bComfort*(G-me)))}if((ge<=.25||Xe<=.25)&&P.speed<.15&&G>.3)te="holding",ke=Ge?"Holding for clear platform":"Holding for traffic ahead";else{let me=Math.min(Q,He,Te,ge,Xe),xe=Te<=He+1e-6&&Te<=ge+1e-6&&Te<=Xe+1e-6&&Te<Q-.02,F=ge<Te+1e-6&&ge<=He+1e-6&&ge<=Xe+1e-6&&ge<Q-.02,ue=He<=Te+1e-6&&He<=ge+1e-6&&He<=Xe+1e-6&&He<Q-.02;xe?(te="braking",ke=`Approaching ${E.name}`):F?(te="braking",ke="Slowing for traffic ahead"):ue&&P.speed>me+.05?(te="braking",ke=`En route to ${E.name}`):(te="running",ke=`En route to ${E.name}`)}}P.state=te,P.status=ke,P.etaSeconds=P.dwelling?0:Math.round(lh(G,P.speed,ee)*10)/10}let fe=0;for(let he=0;he<ee.signals.length;he++){let P=ee.signals[he];P.state=zM(ee,P),P.state!=="red"&&fe++}ee.activeSignals=fe}}let ze=new D,Me=new D,ye=new D,de=new D,ve=new D,U=new Et,X={red:.3,amber:0,green:-.3};function se($){for(let ee=0;ee<y.length;ee++){let pe=y[ee],ie=pe.length,ce=pe.curve;for(let W=0;W<pe.trains.length;W++){let Q=pe.trains[W];for(let fe=0;fe<Q.carList.length;fe++){let he=Q.carList[fe],E=_r(Q.s-fe*xf,ie)/ie;ce.getPointAt(E,ze),ce.getTangentAt(E,Me),ye.copy(Me).normalize(),de.set(ye.z,0,-ye.x);let G=de.length();G>1e-6?de.multiplyScalar(1/G):de.set(1,0,0),ve.crossVectors(ye,de).normalize(),U.makeBasis(de,ve,ye),U.setPosition(ze.x,ze.y+bM,ze.z),he.group.matrix.copy(U),he.group.matrixWorldNeedsUpdate=!0;let J=Q.doorsOpen?1:0,ne=he.doorAnim;if(ne!==J){let Te=1-Math.exp(-Math.max(0,$)*10);ne+=(J-ne)*Te,Math.abs(ne-J)<.002&&(ne=J),he.doorAnim=ne}let te=he.doors[0].mesh,ke=he.doors[1].mesh;te.position.set(1.025+.07*ne,1.32,.62*ne),ke.position.set(-1.025-.07*ne,1.32,.62*ne)}}}}function z(){for(let $=0;$<y.length;$++){let ee=y[$];for(let pe=0;pe<ee.signals.length;pe++){let ie=ee.signals[pe];if(ie._lastState===ie.state)continue;ie._lastState=ie.state;let ce=ie.state;ce==="red"?(ie.lamp.material=h.red,ie.lamp.position.y=ie.ly+X.red):ce==="amber"?(ie.lamp.material=h.amber,ie.lamp.position.y=ie.ly+X.amber):ce==="green"?(ie.lamp.material=h.green,ie.lamp.position.y=ie.ly+X.green):ie.lamp.material=u}}}function Ae(){if(w.length!==0)for(let $=0;$<w.length;$++){let ee=w[$],pe=ee.line,ie=ee.station,ce=ie.index,W=[];for(let Q=0;Q<pe.trains.length;Q++){let fe=pe.trains[Q];W.push({id:fe.id,name:fe.name,eta:OM(pe,fe,ce)})}W.sort((Q,fe)=>Q.eta-fe.eta),Sm(ee.ctx,ee.width,ee.height,ie,{short:pe.short,css:pe.css,name:pe.name},W.slice(0,2)),ee.texture.needsUpdate=!0}}function Ve($,ee,pe){pe&&typeof pe.night=="number"&&T(pe.night);let ie=typeof $=="number"&&Number.isFinite($)&&$>0?$:0;if(ie>0){Z.acc+=ie;let ce=0;for(;Z.acc>=rh-1e-9&&ce<pm;){for(let W=0;W<y.length;W++)Ee(y[W],rh);Z.time+=rh,Z.acc-=rh,ce++}ce===pm&&(Z.acc=0),Z.acc<0&&(Z.acc=0)}Ce(),se(ie),z(),w.length>0&&(Z.displayTimer-=ie,Z.displayTimer<=0&&(Z.displayTimer=PM,Ae()))}function vt(){let $=[],ee=[];for(let pe=0;pe<y.length;pe++){let ie=y[pe],ce=[];for(let fe=0;fe<ie.stations.length;fe++){let he=ie.stations[fe];ce.push({id:he.id,name:he.name,code:he.code,s:he.s})}let W=[];for(let fe=0;fe<ie.trains.length;fe++){let he=ie.trains[fe],P=ie.stations[he.nextStationIdx],E={id:he.id,name:he.name,lineId:he.lineId,lineName:he.lineName,css:he.css,cars:he.cars,s:he.s,speed:he.speed,speedKmh:he.speedKmh,state:he.state,status:he.status,nextStation:{id:P.id,name:P.name,code:P.code,etaSeconds:he.dwelling?0:he.etaSeconds},dwellLeft:he.dwellLeft,gapAhead:he.gapAhead,doorsOpen:he.doorsOpen};W.push(E),ee.push(E)}let Q=[];for(let fe=0;fe<ie.signals.length;fe++){let he=ie.signals[fe];Q.push({id:he.id,s:he.s,state:he.state})}$.push({id:ie.id,name:ie.name,short:ie.short,css:ie.css,color:ie.color,length:ie.length,trainCount:ie.trains.length,activeSignals:ie.activeSignals,stations:ce,trains:W,signals:Q})}return{time:Z.time,lines:$,trains:ee}}Ce(),T(0),se(0),z(),w.length>0&&Ae();let B={center:new D(0,32,0),harbor:A.harbor.position.clone(),aster:A.aster.position.clone(),verdant:A.verdant.position.clone(),ember:A.ember.position.clone(),crownEast:A["crown-east"].position.clone(),crownWest:A["crown-west"].position.clone()};return{group:n,update:Ve,getState:vt,setNight:T,lines:y,trains:le,landmarks:B,stations:b}}function HM(i,e,t,n,s){let r=i===0,o=i===e-1,a=new xi,l=new xi,c=new xi,h=t.glassWarm,u=t.glassDark;if(r){a.box(0,.47,-.3,1.74,.16,2.6,t.dark),a.box(0,.26,-.92,1.5,.34,.86,t.dark);for(let M of[-1.2,-.64])a.box(0,.18,M,2,.32,.28,Tt(2764868));a.box(0,.78,-.25,2,.42,2.7,t.bodyLower),a.box(0,1.06,-.25,2.03,.16,2.72,t.stripe),a.box(0,1.62,-.25,2,1.06,2.7,t.bodyMain),a.box(0,1.22,-.25,2.025,.06,2.715,t.stripe2),a.box(0,2.32,-.27,1.9,.36,2.66,t.roof),a.box(0,2.55,-.3,1.62,.12,2.4,t.roof),a.box(0,.78,1.23,2,.42,.26,t.bodyLower),a.box(0,1.06,1.23,2.03,.16,.26,t.stripe),a.box(0,1.58,1.23,1.9,.88,.26,t.bodyMain),a.box(0,.76,1.45,1.86,.38,.18,t.bodyLower),a.box(0,1.03,1.45,1.88,.14,.18,t.stripe),a.box(0,1.36,1.45,1.78,.66,.18,t.bodyMain),a.box(0,.74,1.585,1.9,.34,.09,t.dark),a.box(0,.62,1.64,.42,.16,.08,t.dark),l.box(0,1.87,1.476,1.58,.46,.05,u,-.5,0,0),c.box(-.62,.8,1.61,.3,.15,.07,t.head),c.box(.62,.8,1.61,.3,.15,.07,t.head),c.box(0,.86,1.61,.46,.045,.06,t.marker),c.box(0,2.82,-1.15,.16,.1,.16,t.beacon)}else{a.box(0,.47,0,1.74,.16,3,t.dark),a.box(0,.26,-.92,1.5,.34,.86,t.dark),a.box(0,.26,.92,1.5,.34,.86,t.dark);for(let M of[-1.2,-.64,.64,1.2])a.box(0,.18,M,2,.32,.28,Tt(2764868));a.box(0,.78,0,2,.42,3.2,t.bodyLower),a.box(0,1.06,0,2.03,.16,3.22,t.stripe),a.box(0,1.62,0,2,1.06,3.2,t.bodyMain),a.box(0,1.22,0,2.025,.06,3.215,t.stripe2),a.box(0,2.32,0,1.9,.36,3.14,t.roof),a.box(0,2.55,0,1.62,.12,2.96,t.roof)}a.box(0,1.35,-1.63,1.34,1.42,.1,t.dark),r||a.box(0,1.35,1.63,1.34,1.42,.1,t.dark),r?(a.box(0,2.68,-.45,.9,.16,1.15,t.equipment),a.box(0,2.78,-.45,.52,.03,.86,t.dark),a.box(-.42,2.74,-.95,.06,.24,.06,t.equipment),a.box(-.42,2.86,-.95,.32,.05,.06,t.equipment)):(a.box(0,2.68,.35,.95,.16,1.2,t.equipment),a.box(0,2.78,.35,.55,.03,.9,t.dark),a.box(0,2.68,-.85,.8,.14,.6,t.equipment),a.box(.42,2.75,-1.1,.06,.26,.06,t.equipment),a.box(.42,2.88,-1.1,.34,.05,.06,t.equipment)),a.box(1.004,1.32,0,.02,1.34,.86,t.dark),a.box(-1.004,1.32,0,.02,1.34,.86,t.dark);for(let M of[-1,1]){let y=M*1.012;l.box(y,1.68,-1.02,.028,.62,.86,h),r?l.box(y,1.78,.82,.028,.56,.5,h):l.box(y,1.68,1.02,.028,.62,.86,h)}r||l.box(0,1.68,-1.688,1.1,.5,.028,h),o&&(c.box(-.62,.95,-1.705,.28,.14,.06,t.tail),c.box(.62,.95,-1.705,.28,.14,.06,t.tail),c.box(0,.95,-1.705,.44,.05,.06,t.tail));let f=new Ht;f.matrixAutoUpdate=!1;let d=a.build(s.bodyMat,{name:"body",castShadow:!0,receiveShadow:!0}),x=l.build(s.windowMat,{name:"glass",castShadow:!1,receiveShadow:!1}),g=c.build(s.lampMat,{name:"lamps",castShadow:!1,receiveShadow:!1});d&&f.add(d),x&&f.add(x),g&&f.add(g);let p=new ut(n,s.bodyMat);p.name="door-right",p.castShadow=!1,p.position.set(1.025,1.32,0);let m=new ut(n,s.bodyMat);m.name="door-left",m.castShadow=!1,m.position.set(-1.025,1.32,0),m.rotation.y=Math.PI,f.add(p,m);let T=null;return r&&(T=new oa(16766624,0,10,2),T.position.set(0,1.3,1.5),T.castShadow=!1,f.add(T)),{group:f,doors:[{mesh:p,side:1},{mesh:m,side:-1}],doorAnim:0,light:T}}function VM(i,e,t){let{structureMat:n,stationGlowMat:s,C:r,density:o,displayBoards:a}=t,l=i,c=l.position,h=l.tangent,u=Math.hypot(h.x,h.z)||1,f=h.x/u,d=h.z/u,x=d,g=-f,p=-l.side,m=new Ht;m.name=`station-${l.id}`,m.matrixAutoUpdate=!1;let T=new D(x,0,g),M=new D(0,1,0),y=new D(f,0,d);m.matrix.makeBasis(T,M,y),m.matrix.setPosition(c.x,c.y,c.z),m.matrixWorldNeedsUpdate=!0;let _=new xi,b=new xi,A=Tt(e.color),I=Tt(e.id==="aurora"?16757844:5826303),S=l.lineId==="aurora"?r.terracotta:r.teal,w=e.curve,R=e.length,N=l.s,O=Xs+Sa*.5,H=1;for(let xe of En[l.lineId].trains)H=Math.max(H,xe.cars);let L=-((H-1)*xf)*.5,V=l.access,le=Math.abs(V.lz)>8.6;le&&(V.lz<0?L=Math.max(L,V.lz+1.4+sh*.5):L=Math.min(L,V.lz-1.4-sh*.5));let Z={p:new D,t:new D,fx:0,fz:0,rx:0,rz:0},Ee=new D,Ce=new D,ze=new D,Me=new D,ye={x:0,y:0,z:0};function de(xe,F,ue){let be=ys(w,R,N+xe,Z),Le=be.p.x+be.rx*F,_e=be.p.z+be.rz*F,re=be.p.y+ue,we=Le-c.x,Ne=_e-c.z;return ye.x=we*x+Ne*g,ye.y=re-c.y,ye.z=we*f+Ne*d,ye}function ve(xe){let F=ys(w,R,N+xe,Z);return Math.atan2(F.fx*x+F.fz*g,F.fx*f+F.fz*d)}function U(xe,F,ue,be,Le,_e,re,we,Ne=0){let nt=re>1.9?Math.ceil(re/1.9):1,_t=re/nt;for(let Vt=0;Vt<nt;Vt++){let cn=nt===1?be:be-re*.5+(Vt+.5)*_t,St=ys(w,R,N+cn,Z),Dn=St.p.x-c.x,vi=St.p.z-c.z;Ee.set(Dn*x+vi*g,St.p.y-c.y,Dn*f+vi*d),Ce.set(St.rx*x+St.rz*g,0,St.rx*f+St.rz*d),ze.set(St.t.x*x+St.t.z*g,St.t.y,St.t.x*f+St.t.z*d),Me.crossVectors(ze,Ce).normalize(),xe.setFrame(Ee,Ce,Me,ze),xe.box(F,ue,0,Le,_e,nt===1?re:_t+.14,we,0,0,Ne)}xe.resetFrame()}U(_,p*Xs,.4,L,Sa,.3,sh,r.ivory),U(_,p*1.94,.553,L,.34,.012,16.4,Tt(14263361)),U(_,p*1.63,.42,L,.08,.34,16.8,r.steel),U(b,p*1.6,.47,L,.05,.11,16.6,A),U(b,p*1.72,.562,L,.13,.022,16.4,A),U(_,p*Xs,.42,L-8.47,Sa+.04,.36,.1,r.concreteDark),U(_,p*Xs,.42,L+8.47,Sa+.04,.36,.1,r.concreteDark),U(b,p*Xs,.56,L-8.43,3.5,.03,.07,A),U(b,p*Xs,.56,L+8.43,3.5,.03,.07,A),U(_,p*2.35,.16,L,.26,.26,16.2,r.steel),U(_,p*5.05,.16,L,.26,.26,16.2,r.steel);for(let xe of[-7.5,-4.5,-1.5,1.5,4.5,7.5])U(_,p*Xs,.17,L+xe,3.7,.2,.22,r.steel);for(let xe of[-4.6,4.6]){let F=L+xe,ue=de(F,p*3.9,0),be=ue.x,Le=ue.z,_e=ue.y,re=ys(w,R,N+F,Z),we=re.p.x+re.rx*(p*3.9),Ne=re.p.z+re.rz*(p*3.9),st=xa(we,Ne),_t=(st===null?zn.cloudSeaY-2:st)-c.y-.8,Vt=_e+.28;_.box(be,_t+.475,Le,1.8,1.15,1.8,r.stone),_.prism(be,Le,.54,.38,_t+1,Vt,8,r.concrete,Math.PI/8,!1,!1),_.box(be,_e+.16,Le,2.8,.24,.86,r.steel),b.prism(be,Le,.47,.47,_t+1.75,_t+1.9,8,A,Math.PI/8,!1,!1)}let X=SM;{let xe=X,F=3.8,ue=4.08,be=4.44,Le=p*(F-xe),_e=be-ue,re=Math.hypot(Le,_e),we=Math.atan2(_e,Le);U(_,p*(xe+F)*.5,(ue+be)*.5,L,re,.13,18.4,S,we);let Ne=X,st=4.02,nt=3.8,_t=4.38,Vt=p*(nt-Ne),cn=_t-st,St=Math.hypot(Vt,cn),Dn=Math.atan2(cn,Vt);U(_,p*(Ne+nt)*.5,(st+_t)*.5,L,St,.05,17.8,r.ivory,Dn)}{let Le=p*2.75,_e=3.88-4.44,re=Math.hypot(Le,_e),we=Math.atan2(_e,Le);U(_,p*(3.8+6.55)*.5,(4.44+3.88)*.5,L,re,.13,18.4,S,we);let Ne=3.8,st=4.38,nt=6.55,_t=3.82,Vt=p*(nt-Ne),cn=_t-st,St=Math.hypot(Vt,cn),Dn=Math.atan2(cn,Vt);U(_,p*(Ne+nt)*.5,(st+_t)*.5,L,St,.05,17.8,r.ivory,Dn)}U(_,p*3.8,4.55,L,.3,.18,18.6,r.ivory),U(_,p*6.55,3.9,L,.12,.2,18.5,r.ivory),U(_,p*X,4.08,L,.12,.2,18.5,r.ivory),U(_,p*5.62,3.82,L,.18,.18,17.6,r.steel);let se=o>=.75?[-8.3,-2.77,2.77,8.3]:[-8.3,0,8.3];for(let xe of se){U(_,p*5.62,2.22,L+xe,.22,3.34,.22,r.steel),U(_,p*5.62,.76,L+xe,.34,.42,.34,r.concreteDark),U(b,p*5.62,.96,L+xe,.26,.08,.26,I);let F=5.62,ue=3.52,be=3.95,Le=4.26,_e=p*(be-F),re=Le-ue,we=Math.hypot(_e,re),Ne=Math.atan2(re,_e);U(_,p*(F+be)*.5,(ue+Le)*.5,L+xe,we,.11,.11,r.steel,Ne)}U(b,p*3.4,3.7,L,.16,.08,15.2,A),U(b,p*(X+.15),3.94,L,.1,.06,16.8,A);for(let xe of[-6.2,-3.1,0,3.1,6.2])U(b,p*3.4,3.61,L+xe,.34,.14,.34,r.lampWarm);let z=le?null:de(V.lz,p*O,.55),Ae=z?z.z-L:null,Ve=[];for(let xe=0;xe<se.length-1;xe++){let F=se[xe]+.55,ue=se[xe+1]-.55;Ae!==null&&ue>Ae-1.15&&F<Ae+1.15?(F<Ae-1.15&&Ve.push([F,Math.min(ue,Ae-1.15)]),ue>Ae+1.15&&Ve.push([Math.max(F,Ae+1.15),ue])):Ve.push([F,ue])}for(let[xe,F]of Ve){let ue=L+(xe+F)*.5,be=F-xe;U(_,p*5.66,1,ue,.05,.72,be,r.glass),U(_,p*5.66,1.42,ue,.09,.09,be,r.copper),U(b,p*5.66,1.49,ue,.04,.04,be,A)}let vt=o>=.8?[-1.4,1.6]:[.2];for(let xe of vt){let F=L+xe;U(_,p*4.72,.98,F,.56,.08,1.7,r.wood),U(_,p*4.98,1.22,F,.08,.4,1.7,r.wood),U(_,p*4.72,.76,F-.72,.46,.4,.1,r.steel),U(_,p*4.72,.76,F+.72,.46,.4,.1,r.steel)}let B=L+6,$=L-7.35,ee=L-4.55,pe=3.28,ie=3.05;U(_,p*5.42,pe,B,.14,1.14,5.25,r.navy),U(_,p*5.42,ie,$,.12,.98,1.65,r.navy),U(_,p*4.95,2.13,ee,.12,1.64,3.18,r.navy),U(_,p*4.95,1.65,ee-1.45,.1,2.2,.1,r.steel),U(_,p*4.95,1.65,ee+1.45,.1,2.2,.1,r.steel),U(_,p*4.95,3,ee,.1,.1,3.1,r.steel);let ce=-p*Math.PI*.5;if(Mm()){let xe=(we,Ne,st,nt)=>{let _t=de(Ne,st,nt);we.position.set(_t.x,_t.y,_t.z),we.rotation.y=ce+ve(Ne)},F=mf(1280,256,(we,Ne,st)=>BM(we,Ne,st,l,e));if(F){let we=new Lt({map:F.texture,toneMapped:!1}),Ne=new ut(new fn(5,1),we);xe(Ne,B,p*5.3,pe),Ne.name=`station-sign-${l.id}`,m.add(Ne)}let ue=mf(384,228,(we,Ne,st)=>kM(we,Ne,st,l,e));if(ue){let we=new Lt({map:ue.texture,toneMapped:!1}),Ne=new ut(new fn(1.45,.86),we);xe(Ne,$,p*5.3,ie),Ne.name=`station-code-${l.id}`,m.add(Ne)}let be=640,Le=320,_e=null,re=mf(be,Le,(we,Ne,st)=>Sm(we,Ne,st,l,e,[]));if(re){_e=re.texture;let we=new Lt({map:_e,toneMapped:!1}),Ne=new ut(new fn(3,1.5),we);xe(Ne,ee,p*4.83,2.13),Ne.name=`station-display-${l.id}`,m.add(Ne),a.push({station:l,line:e,ctx:re.ctx,texture:_e,width:be,height:Le})}}let W=V.lx,Q=V.lz,fe=V.groundY-c.y,he=fe-.8,P=.3;_.box(W,.42,Q,2.6,.26,2.6,r.ivory),_.box(W,.28,Q,2.2,.2,2.2,r.concreteDark),b.box(W,.562,Q+1.27,2.3,.022,.06,A),b.box(W,.562,Q-1.27,2.3,.022,.06,A);let E,G,J,ne;if(le){let xe=Math.sign(Q),F=Math.abs(L+xe*(sh*.5))-.15,ue=Math.abs(Q)-1.25,be=(F+ue)*.5;ne=!0,G=xe*be,E=W,J=Math.max(.6,ue-F),_.box(E,.42,G,1.6,.26,J+.3,r.ivory);for(let Le of[-1,1])_.box(W+Le*.84,.98,G,.05,.72,J+.2,r.glass),b.box(W+Le*.84,1.36,G,.05,.05,J+.1,A)}else{let xe=de(V.lz,p*O,.42),F=xe.x,ue=xe.z,be=xe.y,Le=W-Math.sign(W)*1.25,_e=.42,re=Le-F,we=_e-be;ne=!1,E=(F+Le)*.5,G=ue,J=Math.hypot(re,we);let Ne=Math.atan2(we,re),st=(be+_e)*.5;_.box(E,st,G,J+.3,.26,1.6,r.ivory,0,0,Ne);for(let nt of[-1,1])_.box(E,st+.56,G+nt*.84,J+.2,.72,.05,r.glass,0,0,Ne),b.box(E,st+.94,G+nt*.84,J+.1,.05,.05,A,0,0,Ne)}for(let xe of[-.98,.98])for(let F of[-.98,.98])_.box(W+xe,1.95,Q+F,.11,2.8,.11,r.steel);_.box(W,3.46,Q,2.75,.18,2.75,S),_.box(W,3.58,Q,2.2,.1,2.2,r.ivory),_.box(W,3.6,Q,.22,.1,2.6,r.ivory,0,0,0),b.box(W,3.34,Q,1.86,.05,1.86,r.lampWarm),b.box(W,.562,Q+1.3,1.8,.02,.05,A);let te=P-he,ke=(P+he)*.5;_.box(W,ke,Q,1.45,te,1.45,r.glass);for(let xe of[-.73,.73])for(let F of[-.73,.73])_.box(W+xe,ke,Q+F,.16,te,.16,r.copper);let Te=Math.max(1,Math.floor(te/2.4));for(let xe=0;xe<=Te;xe++){let F=he+te*xe/Te;F<.1||_.box(W,F,Q,1.62,.13,1.62,r.copper)}let He=le?Math.sign(Q):p;le?b.box(W,ke,Q+He*.77,.14,te-.5,.05,A):b.box(W+He*.77,ke,Q,.05,te-.5,.14,A),le?(_.box(W,1.35,Q-He*.74,.86,1.48,.06,r.steelDark),b.box(W,2.12,Q-He*.78,.94,.05,.04,A)):(_.box(W-He*.74,1.35,Q,.06,1.48,.86,r.steelDark),b.box(W-He*.78,2.12,Q,.04,.05,.94,A));let Fe=le?Q<0?Math.PI*.5:-Math.PI*.5:p>0?Math.PI:0,ge=fe+.14,Xe=.44-ge;if(Xe>.25){let xe=Math.max(5,Math.round(Xe/.235)),F=Xe/xe,be=Math.PI*2*1.12/xe,Le=Fe+1.9;for(let re=0;re<xe;re++){let we=Le+re*be,Ne=1.16,st=W+Math.cos(we)*Ne,nt=Q+Math.sin(we)*Ne,_t=ge+(re+.5)*F,Vt=re%5===0?r.copper:r.concrete;if(_.box(st,_t,nt,.86,.09,.34,Vt,0,-we,0),o>=.7&&re%5===0){let cn=W+Math.cos(we)*1.62,St=Q+Math.sin(we)*1.62;_.box(cn,_t+.46,St,.06,.95,.06,r.steelDark),b.box(cn,_t+.95,St,.09,.06,.09,A)}}let _e=Le+xe*be;_.box(W+Math.cos(_e)*1.9,fe+.06,Q+Math.sin(_e)*1.9,1.4,.12,1.4,r.stone)}let Ye=_.build(n,{name:`station-body-${l.id}`,castShadow:!0,receiveShadow:!0});Ye&&m.add(Ye);let me=b.build(s,{name:`station-glow-${l.id}`,castShadow:!1,receiveShadow:!1});return me&&m.add(me),m}var ln=Math.PI*2,Em=new D(0,1,0),Tm={high:1,balanced:.8,performance:.55},Af={airshipY:[Bn.airshipCruiseY[0]+6,Bn.airshipCruiseY[1]],airshipMinRadius:34,balloonY:[Bn.balloonCruiseY[0],Bn.balloonCruiseY[1]],balloonMinAnchorRadius:52,birdY:Bn.birdBandY,droneBand:{rMin:22,rMax:30,yMin:Bn.droneBandY[0],yMax:Bn.droneBandY[1]},ringLight:{radius:12.5,y:87},fireworksY:Bn.fireworksY,fireworksXZ:90},Am=Wc.verdant,Cm=Wc.ember,Rm=Wc.harbor,si=[{id:"verdant",name:"Verdant Gardens",x:Am.x-4,y:36,z:Am.z+2,burstY:[110,122],burstJitter:8,riseTime:[1.15,1.7],palettes:["bloom","mint","aurelia"]},{id:"ember",name:"Emberworks",x:Cm.x-2,y:32,z:Cm.z-2,burstY:[108,120],burstJitter:8,riseTime:[1.1,1.65],palettes:["ember","bloom"]},{id:"harbor",name:"Harbor Rise",x:Rm.x+2,y:36,z:Rm.z+2,burstY:[108,120],burstJitter:8,riseTime:[1.15,1.75],palettes:["tide","mint","violet"]},{id:"spire",name:"Spire Sky",x:0,y:92,z:0,burstY:[114,124],burstJitter:6,riseTime:[.7,1.05],palettes:["aurelia","violet","tide"]}],Tf={aurelia:["#ffb454","#f5e9d3","#ff7a6b"],ember:["#ff7a6b","#ffb454","#ff4d6d"],tide:["#58e6ff","#7ef0c0","#f5e9d3"],bloom:["#ff7a6b","#a78bfa","#ffd27a"],mint:["#7ef0c0","#58e6ff","#f5e9d3"],violet:["#a78bfa","#ff7a6b","#ffd27a"]},ch=new We;function Ym(i,e){return Array.isArray(i)?(e[0]=i[0],e[1]=i[1],e[2]=i[2],e):i&&i.isColor?(e[0]=i.r,e[1]=i.g,e[2]=i.b,e):(ch.set(i),e[0]=ch.r,e[1]=ch.g,e[2]=ch.b,e)}var Pm=new Map;function qm(i){let e=Pm.get(i);return e||(e=(Tf[i]||Tf.aurelia).map(n=>Ym(n,[0,0,0])),Pm.set(i,e)),e}function GM(i){return i?typeof i=="string"?Tf[i]?qm(i):null:Array.isArray(i)&&i.length>0?i.map(e=>Ym(e,[0,0,0])):null:null}function Im(i,e,t=.5){let n=i.map(p=>new D(p[0],p[1],p[2])),s=new rr(n,!0,"centripetal",t);s.arcLengthDivisions=2400,s.updateArcLengths();let r=s.getLength(),o=new Float32Array(e),a=new Float32Array(e),l=new Float32Array(e),c=new Float32Array(e),h=new Float32Array(e),u=new Float32Array(e),f=new Float32Array(e),d=new D,x=new D;for(let p=0;p<e;p++){let m=p/e;s.getPointAt(m,d),s.getTangentAt(m,x).normalize(),o[p]=d.x,a[p]=d.y,l[p]=d.z,c[p]=x.x,h[p]=x.y,u[p]=x.z}let g=r/e;for(let p=0;p<e;p++){let m=(p-1+e)%e,T=(p+1)%e,M=Math.atan2(c[m],u[m]),_=Math.atan2(c[T],u[T])-M;_>Math.PI&&(_-=ln),_<-Math.PI&&(_+=ln),f[p]=Nt(-(_/(2*g))*26,-.34,.34)}return{length:r,count:e,x:o,y:a,z:l,tx:c,ty:h,tz:u,bank:f}}var kn={x:0,y:0,z:0,tx:0,ty:0,tz:1,bank:0};function Lm(i,e,t){let n=i.count,s=i.length,r=e%s;r<0&&(r+=s);let o=r/s*n,a=Math.floor(o)%n,l=(a+1)%n,c=o-Math.floor(o);return t.x=i.x[a]+(i.x[l]-i.x[a])*c,t.y=i.y[a]+(i.y[l]-i.y[a])*c,t.z=i.z[a]+(i.z[l]-i.z[a])*c,t.tx=i.tx[a]+(i.tx[l]-i.tx[a])*c,t.ty=i.ty[a]+(i.ty[l]-i.ty[a])*c,t.tz=i.tz[a]+(i.tz[l]-i.tz[a])*c,t.bank=i.bank[a]+(i.bank[l]-i.bank[a])*c,t}var yf=[{id:"aurelia-sky-lines",name:"Aurelia Sky Lines",livery:{base:"#f3e6cf",accent:"#ffb454",dark:"#8a4f1c",keel:"#5c3b20",gondola:"#5a3d26",roof:"#7a4a1e",prop:"#3c3a3e",windows:[2.6,1.55,.62]},speed:5,phase:.02,bobPhase:.4,strobePhase:.12,waypoints:[[120,72,0],[105.66,74,61],[58.5,73,101.33],[0,71,116],[-59.5,72,103.06],[-105.66,75,61],[-120,76,0],[-100.46,74,-58],[-59,72,-102.19],[0,71,-122],[60.5,73,-104.79],[102.19,75,-59]]},{id:"tidewater",name:"Tidewater",livery:{base:"#eef1e8",accent:"#2f9fa6",dark:"#1b5560",keel:"#253b42",gondola:"#3a3f46",roof:"#1b5560",prop:"#343b40",windows:[1.1,2.3,2.6]},speed:5.4,phase:.38,bobPhase:2.1,strobePhase:.56,waypoints:[[141.02,82,37.79],[101.82,80,101.82],[38.82,83,144.89],[-38.3,83.5,142.96],[-101.82,81,101.82],[-141.02,82,37.79],[-144.89,83,-38.82],[-101.82,81,-101.82],[-37.79,82,-141.02],[38.82,83.5,-144.89],[101.82,82,-101.82],[141.02,80,-37.79]]},{id:"emberline",name:"Emberline",livery:{base:"#f7e5d2",accent:"#ff7a6b",dark:"#8a3a30",keel:"#4f2a24",gondola:"#4f3028",roof:"#8a3a30",prop:"#3d3336",windows:[2.6,1.7,.9]},speed:4.6,phase:.55,bobPhase:4,strobePhase:.81,waypoints:[[0,82.5,-58],[26,83,-44],[29.5,82.8,-22],[37.5,82.4,-8],[56,82,8],[24,81.5,30],[6,81.2,50],[-42,81.6,42],[-38,81.8,16],[-26,82.4,-28]]}],WM=[[31.9,52,-16],[24,52,-34.5],[0,52.2,-44],[-26,52,-38],[-42,52,-14],[-37,52,14],[-34,52,34],[-14,52,46],[12,52,41],[24,52,29.5],[40,52,16],[46,52,8],[37.6,52,-8]],In={cx:50,cz:12,ax:9.5,az:8.5,baseY:52,omega:.42},Zn=24,dh=[{id:"coral",x:-12,z:-66,theme:{base:"#ff7a6b",accent:"#f6ead7",dark:"#7a3b3a",trim:"#ffd27a",basket:"#6b4a2e"},driftRadius:3,driftSpeed:.042,yawSpeed:.055},{id:"teal",x:66,z:34,theme:{base:"#2fa3a8",accent:"#f2efe4",dark:"#1f4e57",trim:"#ffe2a6",basket:"#5c4632"},driftRadius:3.2,driftSpeed:.036,yawSpeed:-.047},{id:"gold",x:-56,z:45,theme:{base:"#ffb454",accent:"#fff3d6",dark:"#7a5220",trim:"#fff0c2",basket:"#66452a"},driftRadius:3,driftSpeed:.048,yawSpeed:.064},{id:"violet",x:-64,z:-44,theme:{base:"#a78bfa",accent:"#f1e9ff",dark:"#4b3a7a",trim:"#ffd9a8",basket:"#4f4038"},driftRadius:3,driftSpeed:.034,yawSpeed:-.052},{id:"mint",x:40,z:-62,theme:{base:"#7ef0c0",accent:"#f4fbf3",dark:"#2f6b58",trim:"#ffe6b0",basket:"#5e4a30"},driftRadius:3.2,driftSpeed:.045,yawSpeed:.058},{id:"ivory",x:88,z:44,theme:{base:"#f5e9d3",accent:"#ffb454",dark:"#6b4f35",trim:"#ffd98f",basket:"#60422a"},driftRadius:3,driftSpeed:.038,yawSpeed:-.06},{id:"rose",x:-58,z:64,theme:{base:"#f08fa8",accent:"#fdf0e8",dark:"#7a3b50",trim:"#ffe0b5",basket:"#5a4034"},driftRadius:3,driftSpeed:.05,yawSpeed:.05},{id:"amber",x:2,z:78,theme:{base:"#6f86e8",accent:"#f2f0ff",dark:"#2f3a6b",trim:"#ffd27a",basket:"#4a3a30"},driftRadius:3.2,driftSpeed:.04,yawSpeed:-.055}],vf=68.8,XM=1.15,Ys=36,Mr=12,_f=Af.ringLight.radius,Dm=Af.ringLight.y,hh=dh.length,Rt=2500,YM=10,br=40,Nm=1,Um=2,Mf=3,Fm=4,uh=5;function Om(i,e={}){return{materialInstance:i,variation:.05,faceShade:.12,ao:.55,castShadow:!1,receiveShadow:!1,...e}}function qM(i,e,t){return e!==-6?!1:t===3&&(i===-1||i===0)?!0:i===-2||i===1?t===-4||t===-2||t===0||t===2:!1}function ZM(i,e){for(let o=-13;o<=12;o++){let a=o+.5,l=3.2*Math.sqrt(Math.max(0,1-a/13.5*(a/13.5))),c=l*l+.02;for(let h=-4;h<=3;h++){let u=h+.5;for(let f=-4;f<=3;f++){let d=f+.5;if(d*d+u*u>c)continue;let x=e.base,g=((o+13)%7+7)%7;o>=11?x=e.accent:o<=-12?x=e.dark:g<2?x=e.accent:h<=-3?x=e.keel:h===2&&Math.abs(d)<1&&(x=e.accent),i.set(f,h,o,x)}}}i.set(-1,-1,13,e.accent),i.set(0,-1,13,e.accent),i.set(-1,0,13,e.dark),i.set(0,0,13,e.dark);for(let o=-6;o<=3;o++)for(let a=-7;a<=-5;a++)for(let l=-2;l<=1;l++){if(qM(l,a,o))continue;let c=a===-5?e.roof:a===-7?e.keel:e.gondola;i.set(l,a,o,c)}for(let o=-8;o<=-5;o++)for(let a=-4;a<=-3;a++){for(let l=-5;l<=-3;l++)i.set(l,a,o,a===-3?e.dark:e.keel);for(let l=2;l<=4;l++)i.set(l,a,o,a===-3?e.dark:e.keel)}let s=[4,5,4,3],r=[3,4,3,2];for(let o=-13;o<=-10;o++){let a=o+13;for(let l=1;l<=s[a];l++)i.set(l,0,o,e.accent),i.set(-l-1,0,o,e.accent);for(let l=3;l<3+r[a];l++)i.set(-1,l,o,l===3+r[a]-1?e.dark:e.accent),i.set(0,l,o,l===3+r[a]-1?e.dark:e.accent)}}function KM(i,e){let t=e.windows,n=[t[0],t[1],t[2]];for(let s=-4;s<=2;s+=2)i.set(-2,-6,s,n),i.set(1,-6,s,n);i.set(-1,-6,3,n),i.set(0,-6,3,n)}function JM(i,e){for(let t=-2;t<=1;t++)for(let n=-1;n<=0;n++)i.set(t,n,0,e);for(let t=-2;t<=1;t++)for(let n=-1;n<=0;n++)i.set(n,t,0,e)}function jM(i,e){for(let n=-3;n<=3;n++){let s=(n-.6)/4,r=3.4*Math.sqrt(Math.max(0,1-s*s)),o=r*r+.04;for(let a=-3;a<=2;a++){let l=a+.5;for(let c=-3;c<=2;c++){let h=c+.5;if(l*l+h*h>o)continue;let u;n===3||n===-3?u=e.dark:n===0?u=e.trim:u=Math.floor((Math.atan2(h,l)+Math.PI)/ln*8)%2===0?e.base:e.accent,i.set(a,n,c,u)}}}for(let n=-7;n<=-6;n++)for(let s=-1;s<=0;s++)for(let r=-1;r<=0;r++)i.set(s,n,r,n===-7?e.dark:e.basket)}function QM(i){let e="#232a44",t="#7f88a3";for(let n=-2;n<=1;n++)for(let s=-1;s<=0;s++)i.set(s,0,n,e),i.set(s,-1,n,t);i.set(-1,0,2,"#1c2239"),i.set(0,0,2,"#1c2239"),i.set(-1,-1,2,"#8e96b0"),i.set(0,-1,2,"#8e96b0"),i.set(-1,0,-3,"#2a3150"),i.set(0,0,-3,"#2a3150")}function $M(i){for(let e=0;e<=2;e++)for(let t=-1;t<=0;t++)i.set(e,0,t,e===2?"#1c2239":"#2a3150")}function zm(i,e=1.9,t=.85){let n=i.attributes.color,s=i.attributes.normal;if(!n||!s)return i;for(let r=0;r<n.count;r++){let o=s.getY(r),a=1;o<-.5?a=e:o>.5&&(a=t),a!==1&&n.setXYZ(r,n.getX(r)*a+(o<-.5?.035:0),n.getY(r)*a+(o<-.5?.035:0),n.getZ(r)*a+(o<-.5?.045:0))}return n.needsUpdate=!0,i}function eb(){return new Bt({name:"sky-glow-billboard",uniforms:{uCore:{value:6.5},uHalo:{value:.42}},vertexShader:`
      varying vec3 vGlow;
      varying vec2 vUv;
      void main() {
        vUv = uv;
        #ifdef USE_INSTANCING_COLOR
          vGlow = instanceColor;
        #else
          vGlow = vec3(1.0);
        #endif
        vec3 center = instanceMatrix[3].xyz;
        float sx = length(instanceMatrix[0].xyz);
        float sy = length(instanceMatrix[1].xyz);
        vec4 mv = modelViewMatrix * vec4(center, 1.0);
        mv.xy += position.xy * vec2(sx, sy);
        gl_Position = projectionMatrix * mv;
      }
    `,fragmentShader:`
      uniform float uCore;
      uniform float uHalo;
      varying vec3 vGlow;
      varying vec2 vUv;
      void main() {
        vec2 p = vUv * 2.0 - 1.0;
        float d2 = dot(p, p);
        if (d2 > 1.0) discard;
        float edge = 1.0 - smoothstep(0.70, 1.0, sqrt(d2));
        float glow = exp(-d2 * uCore) + exp(-d2 * 2.6) * uHalo;
        gl_FragColor = vec4(vGlow * glow * edge, 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }
    `,transparent:!0,blending:Ti,depthWrite:!1,depthTest:!0,toneMapped:!0})}var Bm=new D,Sr=new D,bf=new D,km=new D,Hm=new D,wr=new Et,fh=new Yn,Vm=new D,Gm=new Et,Wm=new Et,Sf=new Et,Xm=new Et,j2=new D;function wf(i,e,t,n,s,r){let o=e*16;i[o]=r,i[o+1]=0,i[o+2]=0,i[o+3]=0,i[o+4]=0,i[o+5]=r,i[o+6]=0,i[o+7]=0,i[o+8]=0,i[o+9]=0,i[o+10]=1,i[o+11]=0,i[o+12]=t,i[o+13]=n,i[o+14]=s,i[o+15]=1}function Ef(i,e,t,n,s){let r=e*3;i[r]=t,i[r+1]=n,i[r+2]=s}function Zm({quality:i}={}){let e=new Ht;e.name="sky-traffic";let t=Tn(10543386),n=St(i),s=new Vn({name:"sky-voxel-solid",vertexColors:!0,roughness:.78,metalness:.05}),r=new Lt({name:"sky-voxel-glow",vertexColors:!0,toneMapped:!1}),o=Om(s),a=Om(r,{variation:.02,faceShade:0,ao:0}),l=new Lt({name:"sky-nav-port",color:16724770,toneMapped:!1}),c=new Lt({name:"sky-nav-starboard",color:3407718,toneMapped:!1}),h=new Lt({name:"sky-searchlight",color:16773574,transparent:!0,opacity:.04,blending:Ti,depthWrite:!1,side:_n,toneMapped:!1}),u=new Qr({name:"sky-balloon-rope",color:3352091}),f=new Lt({name:"sky-balloon-burner",color:16777215,transparent:!0,opacity:.9,blending:Ti,depthWrite:!1,toneMapped:!1}),d=[3.3,1.55,.5],x=eb(),g=new an(.42,.42,.42),p=new an(.36,.36,.36),m=new $o(2.8,15,12,1,!0);m.translate(0,-7.5,0);let T=new ea(.46,0),M=new fn(1,1),y=new an(1,1,1),b=Wi(j=>JM(j,"#3c3a3e"),o,"sky-propeller").geometry,A=new Kt;{let j=[],K=[[-.8,-.8],[.8,-.8],[.8,.8],[-.8,.8]];for(let[Ie,Re]of K)j.push(Ie,-3.4,Re,Ie*.75,-5.65,Re*.75);A.setAttribute("position",new Dt(j,3))}let I=[],S=[];for(let j=0;j<yf.length;j++){let K=yf[j],Ie=Im(K.waypoints,720);I.push({id:K.id,name:K.name,...Ie});let Re=new Ht;Re.name=`airship:${K.id}`;let et=Wi(q=>ZM(q,K.livery),o,`airship-body-${K.id}`);Re.add(et);let ct=Wi(q=>KM(q,K.livery),a,`airship-windows-${K.id}`);Re.add(ct);let mt=new ut(g,l);mt.position.set(-3.55,-.2,1),Re.add(mt);let dt=new ut(g,c);dt.position.set(3.55,-.2,1),Re.add(dt);let Qt=new Lt({name:`sky-strobe-${K.id}`,color:16777215,toneMapped:!1}),Jt=new pi(p,Qt,3);Jt.instanceMatrix=new un(new Float32Array(48),16),Jt.frustumCulled=!1;{let q=new Et,ae=[[0,3.55,-2.5],[0,-3.55,1.5],[0,.3,-13.7]];for(let oe=0;oe<3;oe++)q.makeTranslation(ae[oe][0],ae[oe][1],ae[oe][2]),Jt.setMatrixAt(oe,q);Jt.instanceMatrix.needsUpdate=!0}Re.add(Jt);let Ot=new ut(b,s);Ot.position.set(-5.15,-3,-8.55),Ot.scale.setScalar(.62),Re.add(Ot);let Yt=new ut(b,s);Yt.position.set(5.15,-3,-8.55),Yt.scale.setScalar(.62),Re.add(Yt);let C=new ut(m,h);C.position.set(0,-4.4,6.2),C.rotation.x=-Math.PI/2+.26,Re.add(C),Re.traverse(q=>{q.castShadow=!1,q.receiveShadow=!1}),e.add(Re),S.push({def:K,root:Re,propLeft:Ot,propRight:Yt,strobeMat:Qt,searchlight:C,route:Ie,speed:K.speed,phase:K.phase,bobPhase:K.bobPhase,strobePhase:K.strobePhase})}let w=[];for(let j=0;j<dh.length;j++){let K=dh[j],Ie=new Ht;Ie.name=`balloon:${K.id}`;let Re=new Ht;Re.position.y=-.5;let et=Wi(Qt=>jM(Qt,K.theme),o,`balloon-body-${K.id}`);Re.add(et),Ie.add(Re);let ct=new Jo(A,u);Ie.add(ct);let mt=new ut(T,f);mt.position.set(0,-4.75,0),Ie.add(mt),Ie.traverse(Qt=>{Qt.castShadow=!1,Qt.receiveShadow=!1}),e.add(Ie);let dt=j*2.399963%ln;w.push({def:K,root:Ie,flame:mt,phase:dt,ax:K.x,az:K.z,ay:vf,flamePosY:vf-4.75,driftRadius:K.driftRadius,driftSpeed:K.driftSpeed,yawSpeed:K.yawSpeed})}let R=Wi(QM,o,"sky-bird-body"),N=Wi($M,o,"sky-bird-wing"),O=zm(R.geometry,2,.8),H=zm(N.geometry,1.8,.85);O.translate(0,-.5,.5);let L=new pi(O,s,Zn),V=new pi(H,s,Zn*2);L.instanceMatrix=new un(new Float32Array(Zn*16),16),V.instanceMatrix=new un(new Float32Array(Zn*2*16),16),L.instanceColor=new un(new Float32Array(Zn*3),3),V.instanceColor=new un(new Float32Array(Zn*2*3),3),L.frustumCulled=!1,V.frustumCulled=!1,L.name="sky-birds-body",V.name="sky-birds-wings",L.castShadow=!1,V.castShadow=!1,L.receiveShadow=!1,V.receiveShadow=!1,e.add(L),e.add(V);let le=.32,Z=Im(WM,480),Ee=[];for(let j=0;j<Zn;j++){let K=Tn(81+j*977);Ee.push({phase:j/Zn+(K()-.5)*.035,speedFactor:.94+K()*.12,lateral:(K()-.5)*2.1,yOff:(K()-.5)*1.6,yWobblePhase:K()*ln,yWobbleAmp:.32+K()*.26,flapRate:8.6+K()*3.2,flapAmp:.62+K()*.24,flapPhase:K()*ln,tint:.86+K()*.24})}let Ce=[];for(let j=0;j<Zn;j++){let K=Tn(147+j*613);Ce.push({phase:j/12+(K()-.5)*.06,speedFactor:.93+K()*.14,offX:(K()-.5)*2.4,offZ:(K()-.5)*2.4,offY:(K()-.5)*1.4,yWobblePhase:K()*ln,yWobbleAmp:.22+K()*.22,flapRate:9+K()*3.4,flapAmp:.6+K()*.26,flapPhase:K()*ln,tint:.86+K()*.24})}for(let j=0;j<Zn;j++){let K=(Ee[j].tint+Ce[j].tint)*.5,Ie=j*3;L.instanceColor.array[Ie]=K,L.instanceColor.array[Ie+1]=K,L.instanceColor.array[Ie+2]=K*1.02;for(let Re=0;Re<2;Re++){let et=(j*2+Re)*3;V.instanceColor.array[et]=K,V.instanceColor.array[et+1]=K,V.instanceColor.array[et+2]=K*1.02}}L.instanceColor.needsUpdate=!0,V.instanceColor.needsUpdate=!0;let ze=[];for(let j=0;j<Ys;j++){let K=Tn(1905+j*331);ze.push({phase:K()*ln,radius:22+K()*8,orbitSpeed:(.045+K()*.1)*(K()<.25?-1:1),baseY:64.2+K()*2.8,yAmp:1.1+K()*1.5,yRate:.28+K()*.36,wobble:.5+K()*1,wobbleRate:.17+K()*.21,pulseRate:1.1+K()*1.8,size:.4+K()*.2,colorIdx:j%4,riser:j%4===0})}let Me=new Lt({name:"sky-lantern",color:16777215,toneMapped:!1}),ye=new pi(y,Me,Ys+Mr);ye.instanceMatrix=new un(new Float32Array((Ys+Mr)*16),16),ye.instanceColor=new un(new Float32Array((Ys+Mr)*3),3),ye.instanceMatrix.setUsage(Pi),ye.instanceColor.setUsage(Pi),ye.frustumCulled=!1,ye.castShadow=!1,ye.name="sky-lanterns",e.add(ye);let de=Ys+Mr+hh,ve=new pi(M,x,de);ve.instanceMatrix=new un(new Float32Array(de*16),16),ve.instanceColor=new un(new Float32Array(de*3),3),ve.instanceMatrix.setUsage(Pi),ve.instanceColor.setUsage(Pi),ve.frustumCulled=!1,ve.castShadow=!1,ve.receiveShadow=!1,ve.renderOrder=4,ve.name="sky-glow-halos",e.add(ve);let U=[[2.55,1.42,.58],[2.7,1.72,.78],[2.45,1.05,.45],[2.5,1.22,1.02]],X=[.62,2.05,2.65],se=new pi(M,x,Rt);se.instanceMatrix=new un(new Float32Array(Rt*16),16),se.instanceColor=new un(new Float32Array(Rt*3),3),se.instanceMatrix.setUsage(Pi),se.instanceColor.setUsage(Pi),se.frustumCulled=!1,se.castShadow=!1,se.receiveShadow=!1,se.renderOrder=5,se.name="sky-fireworks",e.add(se);let z={px:new Float32Array(Rt),py:new Float32Array(Rt),pz:new Float32Array(Rt),vx:new Float32Array(Rt),vy:new Float32Array(Rt),vz:new Float32Array(Rt),age:new Float32Array(Rt),life:new Float32Array(Rt),drag:new Float32Array(Rt),grav:new Float32Array(Rt),size:new Float32Array(Rt),ar:new Float32Array(Rt),ag:new Float32Array(Rt),ab:new Float32Array(Rt),br:new Float32Array(Rt),bg:new Float32Array(Rt),bb:new Float32Array(Rt),twStart:new Float32Array(Rt),twFreq:new Float32Array(Rt),twPhase:new Float32Array(Rt),childAt:new Float32Array(Rt),childProb:new Float32Array(Rt),kind:new Uint8Array(Rt),childDone:new Uint8Array(Rt),alive:new Uint8Array(Rt),free:new Int32Array(Rt),freeTop:0,capacity:Rt,activeCount:0,lastBurst:{x:0,y:0,z:0}},Ae=[];for(let j=0;j<YM;j++)Ae.push({active:!1,head:-1,t:0,dur:1,sx:0,sy:0,sz:0,bx:0,by:0,bz:0,trailStep:.024,trailAcc:0,palette:null,sparkCount:0,phase:0});let Ve={at:new Float64Array(br),site:new Int16Array(br),mode:new Uint8Array(br),palette:new Array(br).fill(null),head:0,tail:0,count:0},vt=hh,B=Ys,$=Mr,ee=Zn,pe=13,ie=Zn-13;function ce(j){z.freeTop=0;let K=0;for(let Ie=0;Ie<Rt;Ie++)Ie>=j?z.alive[Ie]=0:z.alive[Ie]?K++:z.free[z.freeTop++]=Ie;z.activeCount=K}for(let j=0;j<Rt;j++)z.free[z.freeTop++]=j;function W(j){n=Nt(j,.35,1),vt=Nt(Math.round(hh*n),5,hh),B=Nt(Math.round(Ys*n),20,Ys),$=Nt(Math.round(Mr*n),7,Mr),ee=Nt(Math.round(Zn*n),16,Zn),pe=Math.min(ee-1,Math.round(ee*.56)),ie=ee-pe;for(let K=0;K<w.length;K++)w[K].root.visible=K<vt;L.count=ee,V.count=ee*2,ye.count=B+$,ve.count=B+$+vt,z.capacity=Nt(Math.round(Rt*n),1320,Rt),se.count=z.capacity,ce(z.capacity)}W(n);let Q=new D,fe=new D,he=new D,P=new D,E=new D,G=new D,J=new D,ne=new We;function te(){for(;z.freeTop>0;){let j=z.free[--z.freeTop];if(j<z.capacity&&!z.alive[j])return j}return-1}function ke(j){z.alive[j]&&(z.alive[j]=0,z.activeCount--,j<z.capacity&&z.freeTop<Rt&&(z.free[z.freeTop++]=j))}function Te(j,K,Ie,Re,et,ct,mt){z.ar[j]=K,z.ag[j]=Ie,z.ab[j]=Re,z.br[j]=et,z.bg[j]=ct,z.bb[j]=mt}function He(j,K,Ie,Re,et,ct,mt,dt,Qt,Jt,Ot,Yt,C,q,ae,oe){let Y=te();return Y<0?-1:(z.alive[Y]=1,z.activeCount++,z.kind[Y]=j,z.px[Y]=K,z.py[Y]=Ie,z.pz[Y]=Re,z.vx[Y]=et,z.vy[Y]=ct,z.vz[Y]=mt,z.age[Y]=0,z.life[Y]=dt,z.drag[Y]=Qt,z.grav[Y]=Jt,z.size[Y]=Ot,z.ar[Y]=Yt[0],z.ag[Y]=Yt[1],z.ab[Y]=Yt[2],z.br[Y]=C[0],z.bg[Y]=C[1],z.bb[Y]=C[2],z.twStart[Y]=q,z.twFreq[Y]=ae,z.twPhase[Y]=oe,z.childAt[Y]=1,z.childProb[Y]=0,z.childDone[Y]=0,Y)}let Fe=[0,0,0],ge=[0,0,0];function Ge(j,K){if(K&&K.length)return K;let Ie=j.palettes,Re=Ie[Math.floor(t()*Ie.length)%Ie.length];return qm(Re)}function Xe(j){let K=j.burstJitter,Ie=t()*ln,Re=Math.sqrt(t())*K,et=j.x+Math.cos(Ie)*Re,ct=j.z+Math.sin(Ie)*Re,mt=An(j.burstY[0],j.burstY[1],t());return{x:et,y:mt,z:ct}}function Ye(){let j=t()*2-1,K=t()*ln,Ie=Math.sqrt(Math.max(0,1-j*j));me[0]=Ie*Math.cos(K),me[1]=j,me[2]=Ie*Math.sin(K)}let me=[0,0,0];function xe(j,K,Ie,Re,et){let ct=Ge(Re,et),mt=ct.length,dt=Nt(Math.round((70+t()*50)*n),34,140);z.lastBurst.x=j,z.lastBurst.y=K,z.lastBurst.z=Ie;let Qt=Math.round(8+t()*5);for(let Jt=0;Jt<Qt;Jt++){let Ot=1.2+t()*2.6;Ye(),Fe[0]=4.2+t()*.6,Fe[1]=3.5+t()*.5,Fe[2]=2.5+t()*.5,ge[0]=3.4,ge[1]=1.8,ge[2]=.8,He(Fm,j,K,Ie,me[0]*Ot,me[1]*Ot,me[2]*Ot,.38+t()*.32,3,-1.8,2.4+t()*.9,Fe,ge,1.05,22,t()*ln)}for(let Jt=0;Jt<dt;Jt++){Ye();let Ot=6.4+t()*6.4;t()<.26&&(Ot*=.55);let Yt=2.2+t()*1.3,C=1.22+t()*.48,q=-(5.2+t()*1.3),ae=Math.floor(t()*mt)%mt,oe=ct[ae],Y=ct[(ae+1+Math.floor(t()*2))%mt],Ue=2.25+t()*1.15,Ke=2.6+t()*.9,Qe=oe[0]*Ue,De=oe[1]*Ue,rt=oe[2]*Ue,ht=An(Y[0],1,.22)*Ke,Se=An(Y[1],1,.22)*Ke,k=An(Y[2],1,.22)*Ke;Fe[0]=Qe,Fe[1]=De,Fe[2]=rt,ge[0]=ht,ge[1]=Se,ge[2]=k;let $e=.52+t()*.24,lt=He(Nm,j+me[0]*.35,K+me[1]*.35,Ie+me[2]*.35,me[0]*Ot,me[1]*Ot,me[2]*Ot,Yt,C,q,.95+t()*.78,Fe,ge,$e,16+t()*26,t()*ln);lt>=0&&(z.childAt[lt]=$e+.02+t()*.08,z.childProb[lt]=t()<.52?t()<.32?2:1:0)}}function F(j,K,Ie,Re,et,ct){let mt=2.2+t()*1.2;Fe[0]=3*mt*.5,Fe[1]=1.35*mt*.5,Fe[2]=.42*mt*.5,ge[0]=2.6,ge[1]=.7,ge[2]=.2,He(Mf,j,K,Ie,Re+(t()-.5)*1.2,et+(t()-.5)*1,ct+(t()-.5)*1.2,.34+t()*.34,.9,-3,.6+t()*.45,Fe,ge,.45,30,t()*ln)}function ue(j,K,Ie,Re,et,ct,mt){let dt=.9+t()*.6;Fe[0]=mt[0]*dt,Fe[1]=mt[1]*dt,Fe[2]=mt[2]*dt,ge[0]=4,ge[1]=3.4,ge[2]=2.4,He(Um,j,K,Ie,Re,et,ct,.45+t()*.45,2.5,-2.1,.55+t()*.38,Fe,ge,.2,30+t()*30,t()*ln)}function be(j,K){let Ie=null;for(let mt=0;mt<Ae.length;mt++)if(!Ae[mt].active){Ie=Ae[mt];break}if(!Ie)return!1;let Re=Xe(j),et=He(uh,j.x,j.y,j.z,0,0,0,1,0,0,2,[4,3,1.9],[3.6,1.8,.7],1,20,0);if(et<0)return xe(Re.x,Re.y,Re.z,j,K),!1;let ct=An(j.riseTime[0],j.riseTime[1],t());return Ie.active=!0,Ie.head=et,Ie.t=0,Ie.dur=ct,Ie.sx=j.x,Ie.sy=j.y,Ie.sz=j.z,Ie.bx=Re.x,Ie.by=Re.y,Ie.bz=Re.z,Ie.trailStep=.022,Ie.trailAcc=0,Ie.palette=K||null,Ie.sparkCount=0,Ie.phase=t()*ln,Ie.site=j,!0}function Le(j,K,Ie){if(Ie){let Re=Xe(j);xe(Re.x,Re.y,Re.z,j,K)}else be(j,K)}function _e(j,K,Ie,Re){if(Ve.count>=br)return;let et=Ve.tail;Ve.at[et]=j,Ve.site[et]=K,Ve.mode[et]=Re,Ve.palette[et]=Ie||null,Ve.tail=(Ve.tail+1)%br,Ve.count++}function re(){for(;Ve.count>0;){let j=Ve.head;if(Ve.at[j]>Ne+1e-6)break;let K=si[Ve.site[j]]||si[0];Le(K,Ve.palette[j],Ve.mode[j]===1),Ve.palette[j]=null,Ve.head=(Ve.head+1)%br,Ve.count--}}function we(j){let K=j||{},Ie=Nt(Math.round(Number.isFinite(K.count)?K.count:1),1,5),Re=K.burst!==!1,et=GM(K.palette),ct=-1;typeof K.site=="string"?ct=si.findIndex(dt=>dt.id===K.site):Number.isFinite(K.site)&&(ct=Nt(Math.floor(K.site),0,si.length-1));let mt=Re?1:0;for(let dt=0;dt<Ie;dt++){let Qt=ct>=0?ct:Math.floor(t()*si.length)%si.length,Jt=si[Qt],Ot=et||Ge(Jt,null);if(dt===0)Le(Jt,Ot,Re);else{let Yt=dt*(.3+t()*.24);_e(Ne+Yt,Qt,Ot,mt)}}return Ie}let Ne=0,st=0,nt=3.4+t()*2,_t=0;function Vt(j,K,Ie){let Re=Number.isFinite(j)?Nt(j,0,.25):0;Number.isFinite(K)||(st+=Re,K=st),_t=K;let et=Nt(Ie&&Number.isFinite(Ie.night)?Ie.night:0,0,1),ct=Nt(Ie&&Number.isFinite(Ie.golden)?Ie.golden:0,0,1),mt=An(.22,.72,et)+ct*.04,dt=.72+.78*et;Ne+=Re,l.color.setRGB(3.4*dt,.3*dt,.22*dt),c.color.setRGB(.24*dt,3.5*dt,.6*dt),h.opacity=.025+et*.16+ct*.03;let Qt=(.5+et*1.15)*.92;f.color.setRGB(d[0]*Qt,d[1]*Qt,d[2]*Qt);for(let Se=0;Se<S.length;Se++){let k=S[Se],$e=k.phase*k.route.length+K*k.speed;Lm(k.route,$e,kn);let lt=Math.sin(K*.85+k.bobPhase)*.4+Math.sin(K*2.1+k.bobPhase*1.7)*.1;Q.set(kn.tx,kn.ty,kn.tz),Q.lengthSq()<1e-8&&Q.set(0,0,1),Q.normalize(),fe.crossVectors(Em,Q),fe.lengthSq()<1e-6?fe.set(1,0,0):fe.normalize(),he.crossVectors(Q,fe);let it=kn.bank+Math.sin(K*.55+k.bobPhase)*.03,ot=Math.cos(it),Be=Math.sin(it);P.copy(fe).multiplyScalar(ot).addScaledVector(he,Be),E.copy(he).multiplyScalar(ot).addScaledVector(fe,-Be),wr.makeBasis(P,E,Q),fh.setFromRotationMatrix(wr),k.root.position.set(kn.x,kn.y+lt,kn.z),k.root.quaternion.copy(fh);let ft=K*(17+k.speed*1.5);k.propLeft.rotation.z=ft,k.propRight.rotation.z=-ft*1.04;let je=((K/2.6+k.strobePhase)%1+1)%1,Ct=Math.sin(je*ln),At=Math.sin((je-.085)*ln),Mt=Math.pow(Math.max(0,Ct),16)+.55*Math.pow(Math.max(0,At),16),$t=1.15+et*.8+Mt*(3+et*1.6);k.strobeMat.color.setRGB($t,$t*.95,$t*.86)}for(let Se=0;Se<w.length;Se++){let k=w[Se];if(Se>=vt)continue;let $e=K*k.driftSpeed+k.phase,lt=k.ax+Math.cos($e)*k.driftRadius,it=k.az+Math.sin($e)*k.driftRadius,ot=k.ay+Math.sin(K*.31+k.phase*1.3)*.85+Math.sin(K*.62+k.phase*2.1)*.3;k.root.position.set(lt,ot,it),k.root.rotation.set(Math.sin(K*.37+k.phase)*.035,k.phase+K*k.yawSpeed,Math.cos(K*.29+k.phase)*.035);let Be=.82+.3*Math.sin(K*8.5+k.phase*3.1)+.1*Math.sin(K*17+k.phase);k.flame.scale.set(1+et*.28,(.68+et*.55)*Be+.24,1+et*.28),k.flamePosY=ot-4.75}let Jt=0;for(let Se=0;Se<pe;Se++){let k=Ee[Se],$e=k.phase*Z.length+K*6.4*k.speedFactor;Lm(Z,$e,kn);let lt=kn.tz,it=-kn.tx,ot=Math.hypot(lt,it)||1,Be=k.lateral*(1+.14*Math.sin(K*.7+k.yWobblePhase)),ft=kn.x+lt/ot*Be,je=kn.z+it/ot*Be,Ct=kn.y+k.yOff+Math.sin(K*1.15+k.yWobblePhase)*k.yWobbleAmp,At=Math.cos(K*1.15+k.yWobblePhase)*k.yWobbleAmp*1.15,Mt=Math.cos(K*.7+k.yWobblePhase)*.2,$t=kn.tx+lt/ot*Mt,Pt=kn.tz+it/ot*Mt,jt=.32+Math.sin(K*.9+k.yWobblePhase)*.08,qt=.16+k.flapAmp*Math.sin(K*k.flapRate+k.flapPhase);cn(Jt++,ft,Ct,je,$t,At*.25,Pt,jt,qt)}for(let Se=0;Se<ie;Se++){let k=Ce[Se],$e=(K*In.omega+k.phase*ln)*k.speedFactor+k.phase*.2,lt=Math.cos($e),it=Math.sin($e),ot=In.cx+In.ax*lt+k.offX,Be=In.cz+In.az*Math.sin(2*$e)+k.offZ,ft=In.baseY+.7*Math.sin(2*$e+.7)+k.offY+Math.sin(K*1.3+k.yWobblePhase)*k.yWobbleAmp,je=-In.ax*it,Ct=2*In.az*Math.cos(2*$e),At=Math.hypot(je,Ct)||1,Mt=-In.ax*lt,$t=-4*In.az*it,Pt=(Ct*Mt-je*$t)/(At*At),jt=Nt(-Pt*2.4,-.55,.55),qt=1.4*In.omega*Math.cos(2*$e+.7)+.3*Math.cos(K*1.3+k.yWobblePhase),wt=.16+k.flapAmp*Math.sin(K*k.flapRate+k.flapPhase);cn(Jt++,ot,ft,Be,je,qt,Ct,jt,wt)}L.instanceMatrix.needsUpdate=!0,V.instanceMatrix.needsUpdate=!0;let Ot=0,Yt=0,C=ye.instanceMatrix.array,q=ye.instanceColor.array,ae=ve.instanceMatrix.array,oe=ve.instanceColor.array,Y=.68+.42*dt;for(let Se=0;Se<B;Se++){let k=ze[Se],$e=k.phase+K*k.orbitSpeed,lt=k.radius+Math.sin(K*k.wobbleRate+k.phase*1.7)*k.wobble,it=k.riser?64.6:k.baseY,ot=k.riser?2.3:k.yAmp,Be=k.riser?.34:k.yRate,ft=Math.cos($e)*lt,je=Math.sin($e)*lt,Ct=Nt(it+Math.sin(K*Be+k.phase)*ot,61,69),At=.74+.34*Math.sin(K*k.pulseRate+k.phase*2.3),Mt=U[k.colorIdx],$t=At*Y,Pt=ft,jt=Ct+.02*Math.sin(K*1.7+k.phase),qt=je,wt=Yt*16,Nn=k.size,bo=k.size*1.42,ns=k.size;C[wt]=Nn,C[wt+1]=0,C[wt+2]=0,C[wt+3]=0,C[wt+4]=0,C[wt+5]=bo,C[wt+6]=0,C[wt+7]=0,C[wt+8]=0,C[wt+9]=0,C[wt+10]=ns,C[wt+11]=0,C[wt+12]=Pt,C[wt+13]=jt,C[wt+14]=qt,C[wt+15]=1;let Ih=Yt*3;q[Ih]=Mt[0]*$t,q[Ih+1]=Mt[1]*$t,q[Ih+2]=Mt[2]*$t,Yt++;let A0=(1.55+k.size*1.3)*(.72+.2*At+et*.6);wf(ae,Ot,Pt,jt,qt,A0);let Lh=At*mt*.54;Ef(oe,Ot,Mt[0]*Lh*.76,Mt[1]*Lh*.76,Mt[2]*Lh*.76),Ot++}for(let Se=0;Se<$;Se++){let k=Se/$*ln+K*.075,$e=Math.sin(K*.6+Se*.7)*.35,lt=Math.cos(k)*_f,it=Math.sin(k)*_f,ot=Dm+$e,Be=.8+.24*Math.sin(K*1.6+Se*1.7),ft=Be*(.62+.68*dt),je=Yt*16;C[je]=.3,C[je+1]=0,C[je+2]=0,C[je+3]=0,C[je+4]=0,C[je+5]=.56,C[je+6]=0,C[je+7]=0,C[je+8]=0,C[je+9]=0,C[je+10]=.3,C[je+11]=0,C[je+12]=lt,C[je+13]=ot,C[je+14]=it,C[je+15]=1;let Ct=Yt*3;q[Ct]=X[0]*ft,q[Ct+1]=X[1]*ft,q[Ct+2]=X[2]*ft,Yt++;let At=1.25+.3*Be+et*.55;wf(ae,Ot,lt,ot,it,At);let Mt=Be*mt*.62;Ef(oe,Ot,X[0]*Mt,X[1]*Mt,X[2]*Mt),Ot++}for(let Se=0;Se<w.length;Se++){let k=w[Se];if(Se>=vt)continue;let $e=.55+.45*Math.max(0,Math.sin(K*8.5+k.phase*3.1)),lt=(2.7+et*1.45)*(.82+.18*$e);wf(ae,Ot,k.root.position.x,k.flamePosY,k.root.position.z,lt);let it=$e*mt*.6*(.45+.55*et);Ef(oe,Ot,2.95*it,1.32*it,.42*it),Ot++}if(ye.instanceMatrix.needsUpdate=!0,ye.instanceColor.needsUpdate=!0,ve.instanceMatrix.needsUpdate=!0,ve.instanceColor.needsUpdate=!0,re(),et>.55){if(nt-=Re,nt<=0)if(et>.86&&t()<.34){let k=Math.floor(t()*si.length)%si.length;for(let $e=0;$e<3;$e++){let lt=(k+$e+Math.floor(t()*2))%si.length;_e(Ne+.08+$e*.55,lt,null,0)}nt=6.4+t()*2.2}else{let k=Math.floor(t()*si.length)%si.length;_e(Ne+.06,k,null,0),nt=5.5+t()*3}}else nt<1.8&&(nt=1.8+t()*1.4);let Ue=[3.9,2.9,1.75];for(let Se=0;Se<Ae.length;Se++){let k=Ae[Se];if(!k.active)continue;k.t+=Re;let $e=Math.min(1,k.t/k.dur),lt=k.sx+(k.bx-k.sx)*$e,it=k.sy+(k.by-k.sy)*$e,ot=k.sz+(k.bz-k.sz)*$e,Be=k.head;if(Be>=0&&z.alive[Be]){z.px[Be]=lt,z.py[Be]=it,z.pz[Be]=ot,z.age[Be]=k.t;let Mt=.86+.14*Math.sin(K*34+k.phase);z.ar[Be]=Ue[0]*Mt,z.ag[Be]=Ue[1]*Mt,z.ab[Be]=Ue[2]*Mt,z.br[Be]=3.2,z.bg[Be]=1.5,z.bb[Be]=.5,z.size[Be]=2-.35*$e}k.trailAcc-=Re;let ft=(k.bx-k.sx)/k.dur,je=(k.by-k.sy)/k.dur,Ct=(k.bz-k.sz)/k.dur,At=0;for(;k.trailAcc<=0&&At<4;)F(lt+(t()-.5)*.35,it+(t()-.5)*.35,ot+(t()-.5)*.35,ft*.06,je*.05,Ct*.06),k.trailAcc+=k.trailStep,At++;k.t>=k.dur&&(xe(k.bx,k.by,k.bz,k.site,k.palette),Be>=0&&ke(Be),k.active=!1,k.head=-1)}let Ke=Re>.042?Math.min(4,Math.ceil(Re/.04)):1,Qe=Re>0?Re/Ke:0,De=se.instanceMatrix.array,rt=se.instanceColor.array,ht=z.capacity;for(let Se=0;Se<Ke&&!(Qe<=0);Se++)for(let k=0;k<ht;k++){if(!z.alive[k])continue;let $e=z.kind[k];if($e===uh)continue;z.age[k]+=Qe;let lt=z.age[k],it=z.life[k];if(lt>=it){ke(k);continue}let ot=Math.exp(-z.drag[k]*Qe),Be=z.vx[k]*ot,ft=z.vy[k]*ot+z.grav[k]*Qe,je=z.vz[k]*ot;z.vx[k]=Be,z.vy[k]=ft,z.vz[k]=je;let Ct=z.px[k]+Be*Qe,At=z.py[k]+ft*Qe,Mt=z.pz[k]+je*Qe;if(z.px[k]=Ct,z.py[k]=At,z.pz[k]=Mt,$e===Nm&&!z.childDone[k]&&lt/it>=z.childAt[k]){z.childDone[k]=1;let Pt=z.childProb[k];if(Pt>0){let jt=Pt>=2?2:1;for(let qt=0;qt<jt;qt++){Ye(),Fe[0]=z.br[k],Fe[1]=z.bg[k],Fe[2]=z.bb[k];let wt=1.7+t()*2.5;ue(Ct,At,Mt,Be*.22+me[0]*wt,ft*.22+me[1]*wt,je*.22+me[2]*wt,Fe)}}}}for(let Se=0;Se<ht;Se++){let k=Se*16;if(!z.alive[Se]){De[k]=0,De[k+1]=0,De[k+2]=0,De[k+3]=0,De[k+4]=0,De[k+5]=0,De[k+6]=0,De[k+7]=0,De[k+8]=0,De[k+9]=0,De[k+10]=1,De[k+11]=0,De[k+12]=0,De[k+13]=0,De[k+14]=0,De[k+15]=1;let At=Se*3;rt[At]=0,rt[At+1]=0,rt[At+2]=0;continue}let $e=z.kind[Se],lt=z.life[Se],it=Nt(z.age[Se]/lt,0,1),ot,Be=z.ar[Se],ft=z.ag[Se],je=z.ab[Se];if($e===uh)ot=z.size[Se];else{let At;if($e===Mf)At=(1-it)*(1-it)*Math.min(1,z.age[Se]/.03);else if($e===Fm)At=(1-it)*(1-it)*Math.min(1,z.age[Se]/.025),Be*=1.15,ft*=1.15,je*=1.15;else{let Mt=Math.pow(1-it,1.55)*Math.min(1,z.age[Se]/.045),$t=0;if(it>z.twStart[Se]){let Pt=(it-z.twStart[Se])/Math.max(1e-4,1-z.twStart[Se]),jt=.5+.5*Math.sin(z.age[Se]*z.twFreq[Se]+z.twPhase[Se]);$t=Nt(Pt*1.4,0,1)*(.5+.7*jt*jt);let qt=$t;Be=Be+(z.br[Se]-Be)*qt,ft=ft+(z.bg[Se]-ft)*qt,je=je+(z.bb[Se]-je)*qt}At=Mt*(.62+.85*$t),$e===Um&&(At*=.9)}ot=z.size[Se]*(.55+.45*Math.pow(1-it,.6)),it>.86&&(ot*=Math.max(0,(1-it)/.14)),Be*=At,ft*=At,je*=At}De[k]=ot,De[k+1]=0,De[k+2]=0,De[k+3]=0,De[k+4]=0,De[k+5]=ot,De[k+6]=0,De[k+7]=0,De[k+8]=0,De[k+9]=0,De[k+10]=1,De[k+11]=0,De[k+12]=z.px[Se],De[k+13]=z.py[Se],De[k+14]=z.pz[Se],De[k+15]=1;let Ct=Se*3;rt[Ct]=Be,rt[Ct+1]=ft,rt[Ct+2]=je}se.instanceMatrix.needsUpdate=!0,se.instanceColor.needsUpdate=!0}function cn(j,K,Ie,Re,et,ct,mt,dt,Qt){Bm.set(K,Ie,Re),Q.set(et,ct,mt),Q.lengthSq()<1e-8?Q.set(0,0,1):Q.normalize(),Sr.crossVectors(Em,Q),Sr.lengthSq()<1e-6?Sr.set(1,0,0):Sr.normalize(),bf.crossVectors(Q,Sr);let Jt=Math.cos(dt),Ot=Math.sin(dt);km.copy(Sr).multiplyScalar(Jt).addScaledVector(bf,Ot),Hm.copy(bf).multiplyScalar(Jt).addScaledVector(Sr,-Ot),wr.makeBasis(km,Hm,Q),fh.setFromRotationMatrix(wr),Vm.setScalar(le),wr.compose(Bm,fh,Vm),L.setMatrixAt(j,wr),Wm.makeRotationZ(Qt);for(let Yt=0;Yt<2;Yt++){let C=Yt===0?1:-1;Gm.makeRotationY(C<0?Math.PI:0),Sf.multiplyMatrices(Gm,Wm),Sf.setPosition(C*1.18,-.15,.25),Xm.multiplyMatrices(wr,Sf),V.setMatrixAt(j*2+Yt,Xm)}}function St(j){if(typeof j=="string")return Tm[j]??1;if(j&&typeof j=="object"){if(Number.isFinite(j.density))return j.density;if(typeof j.tier=="string")return Tm[j.tier]??1}return 1}function Dn(j){let K=St(j);return W(K),n}for(let j=0;j<Rt;j++){let K=j*16;tb(se.instanceMatrix.array,K);let Ie=j*3;se.instanceColor.array[Ie]=0,se.instanceColor.array[Ie+1]=0,se.instanceColor.array[Ie+2]=0}se.instanceMatrix.needsUpdate=!0,se.instanceColor.needsUpdate=!0;let vi={envelopes:Af,qualityDensity:()=>n,counts:()=>({balloons:vt,lanterns:B,ringLights:$,birds:ee,flock1:pe,flock2:ie,fireworkCapacity:z.capacity}),airshipRoutes:I,airshipDefs:yf.map(j=>({id:j.id,name:j.name,speed:j.speed,phase:j.phase})),balloons:dh.map((j,K)=>({id:j.id,x:j.x,y:vf,z:j.z,driftRadius:j.driftRadius,bob:XM})),flock1:{route:Z,speed:6.4,lateralMax:1.05*1.14,yMin:50.2,yMax:53.6},flock2:{cx:In.cx,cz:In.cz,ax:In.ax,az:In.az,baseY:In.baseY,omega:In.omega,offsetMax:1.2*Math.SQRT1_2,yMin:50.2,yMax:53.8},lanternBand:{rMin:22-1.5,rMax:30+1.5,yMin:61,yMax:69},ringLight:{radius:_f,y:Dm},launchSites:si,getFireworkStats:()=>({capacity:z.capacity,active:z.activeCount,rockets:Ae.reduce((j,K)=>j+(K.active?1:0),0),pending:Ve.count,lastBurst:{...z.lastBurst}}),getParticleBounds:()=>{let j=1/0,K=-1/0,Ie=1/0,Re=-1/0,et=1/0,ct=-1/0,mt=0;for(let dt=0;dt<z.capacity;dt++)z.alive[dt]&&(mt++,j=Math.min(j,z.py[dt]),K=Math.max(K,z.py[dt]),Ie=Math.min(Ie,z.px[dt]),Re=Math.max(Re,z.px[dt]),et=Math.min(et,z.pz[dt]),ct=Math.max(ct,z.pz[dt]));return{count:mt,minX:Ie,maxX:Re,minY:j,maxY:K,minZ:et,maxZ:ct}},getParticleClassBounds:()=>{let j=()=>({count:0,minX:1/0,maxX:-1/0,minY:1/0,maxY:-1/0,minZ:1/0,maxZ:-1/0}),K=j(),Ie=j();for(let Re=0;Re<z.capacity;Re++){if(!z.alive[Re])continue;let et=z.kind[Re],ct=et===uh||et===Mf?K:Ie;ct.count++,z.px[Re]<ct.minX&&(ct.minX=z.px[Re]),z.px[Re]>ct.maxX&&(ct.maxX=z.px[Re]),z.py[Re]<ct.minY&&(ct.minY=z.py[Re]),z.py[Re]>ct.maxY&&(ct.maxY=z.py[Re]),z.pz[Re]<ct.minZ&&(ct.minZ=z.pz[Re]),z.pz[Re]>ct.maxZ&&(ct.maxZ=z.pz[Re])}return{ascent:K,burst:Ie}},getAirshipState:()=>S.map(j=>({id:j.def.id,x:j.root.position.x,y:j.root.position.y,z:j.root.position.z})),getBalloonState:()=>w.map((j,K)=>({id:j.def.id,x:j.root.position.x,y:j.root.position.y,z:j.root.position.z,active:K<vt})),getBirdState:()=>{let j=L.instanceMatrix.array,K=[];for(let Ie=0;Ie<L.count;Ie++){let Re=Ie*16;K.push({x:j[Re+12],y:j[Re+13],z:j[Re+14],flock:Ie<pe?1:2})}return{birds:K,wingInstances:V.count}},getLanternState:()=>{let j=ye.instanceMatrix.array,K=[],Ie=[];for(let Re=0;Re<B;Re++){let et=Re*16;K.push({x:j[et+12],y:j[et+13],z:j[et+14]})}for(let Re=0;Re<$;Re++){let et=(B+Re)*16;Ie.push({x:j[et+12],y:j[et+13],z:j[et+14]})}return{lanterns:K,ring:Ie,haloInstances:ve.count}},getFireworkResidual:()=>{let j=se.instanceMatrix.array,K=se.instanceColor.array,Ie=0;for(let Re=0;Re<z.capacity;Re++){if(z.alive[Re])continue;let et=Re*16,ct=Re*3;(j[et]!==0||j[et+5]!==0||K[ct]!==0||K[ct+1]!==0||K[ct+2]!==0)&&Ie++}return Ie},getMeshStats:()=>({fireworkInstances:se.count,lanternInstances:ye.count,haloInstances:ve.count,birdBodies:L.count,birdWings:V.count})};return{group:e,update:Vt,launchFireworks:we,setQuality:Dn,debug:vi}}function tb(i,e){i[e]=0,i[e+1]=0,i[e+2]=0,i[e+3]=0,i[e+4]=0,i[e+5]=0,i[e+6]=0,i[e+7]=0,i[e+8]=0,i[e+9]=0,i[e+10]=1,i[e+11]=0,i[e+12]=0,i[e+13]=0,i[e+14]=0,i[e+15]=1}var Km={type:"change"},Rf={type:"start"},jm={type:"end"},ph=new Ds,Jm=new ui,nb=Math.cos(70*ma.DEG2RAD),mn=new D,Kn=2*Math.PI,Xt={NONE:-1,ROTATE:0,DOLLY:1,PAN:2,TOUCH_ROTATE:3,TOUCH_PAN:4,TOUCH_DOLLY_PAN:5,TOUCH_DOLLY_ROTATE:6},Cf=1e-6,mh=class extends la{constructor(e,t=null){super(e,t),this.state=Xt.NONE,this.target=new D,this.cursor=new D,this.minDistance=0,this.maxDistance=1/0,this.minZoom=0,this.maxZoom=1/0,this.minTargetRadius=0,this.maxTargetRadius=1/0,this.minPolarAngle=0,this.maxPolarAngle=Math.PI,this.minAzimuthAngle=-1/0,this.maxAzimuthAngle=1/0,this.enableDamping=!1,this.dampingFactor=.05,this.enableZoom=!0,this.zoomSpeed=1,this.enableRotate=!0,this.rotateSpeed=1,this.keyRotateSpeed=1,this.enablePan=!0,this.panSpeed=1,this.screenSpacePanning=!0,this.keyPanSpeed=7,this.zoomToCursor=!1,this.autoRotate=!1,this.autoRotateSpeed=2,this.keys={LEFT:"ArrowLeft",UP:"ArrowUp",RIGHT:"ArrowRight",BOTTOM:"ArrowDown"},this.mouseButtons={LEFT:Fs.ROTATE,MIDDLE:Fs.DOLLY,RIGHT:Fs.PAN},this.touches={ONE:Os.ROTATE,TWO:Os.DOLLY_PAN},this.target0=this.target.clone(),this.position0=this.object.position.clone(),this.zoom0=this.object.zoom,this._domElementKeyEvents=null,this._lastPosition=new D,this._lastQuaternion=new Yn,this._lastTargetPosition=new D,this._quat=new Yn().setFromUnitVectors(e.up,new D(0,1,0)),this._quatInverse=this._quat.clone().invert(),this._spherical=new no,this._sphericalDelta=new no,this._scale=1,this._panOffset=new D,this._rotateStart=new qe,this._rotateEnd=new qe,this._rotateDelta=new qe,this._panStart=new qe,this._panEnd=new qe,this._panDelta=new qe,this._dollyStart=new qe,this._dollyEnd=new qe,this._dollyDelta=new qe,this._dollyDirection=new D,this._mouse=new qe,this._performCursorZoom=!1,this._pointers=[],this._pointerPositions={},this._controlActive=!1,this._onPointerMove=sb.bind(this),this._onPointerDown=ib.bind(this),this._onPointerUp=rb.bind(this),this._onContextMenu=fb.bind(this),this._onMouseWheel=lb.bind(this),this._onKeyDown=cb.bind(this),this._onTouchStart=hb.bind(this),this._onTouchMove=ub.bind(this),this._onMouseDown=ob.bind(this),this._onMouseMove=ab.bind(this),this._interceptControlDown=db.bind(this),this._interceptControlUp=pb.bind(this),this.domElement!==null&&this.connect(this.domElement),this.update()}connect(e){super.connect(e),this.domElement.addEventListener("pointerdown",this._onPointerDown),this.domElement.addEventListener("pointercancel",this._onPointerUp),this.domElement.addEventListener("contextmenu",this._onContextMenu),this.domElement.addEventListener("wheel",this._onMouseWheel,{passive:!1}),this.domElement.getRootNode().addEventListener("keydown",this._interceptControlDown,{passive:!0,capture:!0}),this.domElement.style.touchAction="none"}disconnect(){this.domElement.removeEventListener("pointerdown",this._onPointerDown),this.domElement.removeEventListener("pointermove",this._onPointerMove),this.domElement.removeEventListener("pointerup",this._onPointerUp),this.domElement.removeEventListener("pointercancel",this._onPointerUp),this.domElement.removeEventListener("wheel",this._onMouseWheel),this.domElement.removeEventListener("contextmenu",this._onContextMenu),this.stopListenToKeyEvents(),this.domElement.getRootNode().removeEventListener("keydown",this._interceptControlDown,{capture:!0}),this.domElement.style.touchAction="auto"}dispose(){this.disconnect()}getPolarAngle(){return this._spherical.phi}getAzimuthalAngle(){return this._spherical.theta}getDistance(){return this.object.position.distanceTo(this.target)}listenToKeyEvents(e){e.addEventListener("keydown",this._onKeyDown),this._domElementKeyEvents=e}stopListenToKeyEvents(){this._domElementKeyEvents!==null&&(this._domElementKeyEvents.removeEventListener("keydown",this._onKeyDown),this._domElementKeyEvents=null)}saveState(){this.target0.copy(this.target),this.position0.copy(this.object.position),this.zoom0=this.object.zoom}reset(){this.target.copy(this.target0),this.object.position.copy(this.position0),this.object.zoom=this.zoom0,this.object.updateProjectionMatrix(),this.dispatchEvent(Km),this.update(),this.state=Xt.NONE}update(e=null){let t=this.object.position;mn.copy(t).sub(this.target),mn.applyQuaternion(this._quat),this._spherical.setFromVector3(mn),this.autoRotate&&this.state===Xt.NONE&&this._rotateLeft(this._getAutoRotationAngle(e)),this.enableDamping?(this._spherical.theta+=this._sphericalDelta.theta*this.dampingFactor,this._spherical.phi+=this._sphericalDelta.phi*this.dampingFactor):(this._spherical.theta+=this._sphericalDelta.theta,this._spherical.phi+=this._sphericalDelta.phi);let n=this.minAzimuthAngle,s=this.maxAzimuthAngle;isFinite(n)&&isFinite(s)&&(n<-Math.PI?n+=Kn:n>Math.PI&&(n-=Kn),s<-Math.PI?s+=Kn:s>Math.PI&&(s-=Kn),n<=s?this._spherical.theta=Math.max(n,Math.min(s,this._spherical.theta)):this._spherical.theta=this._spherical.theta>(n+s)/2?Math.max(n,this._spherical.theta):Math.min(s,this._spherical.theta)),this._spherical.phi=Math.max(this.minPolarAngle,Math.min(this.maxPolarAngle,this._spherical.phi)),this._spherical.makeSafe(),this.enableDamping===!0?this.target.addScaledVector(this._panOffset,this.dampingFactor):this.target.add(this._panOffset),this.target.sub(this.cursor),this.target.clampLength(this.minTargetRadius,this.maxTargetRadius),this.target.add(this.cursor);let r=!1;if(this.zoomToCursor&&this._performCursorZoom||this.object.isOrthographicCamera)this._spherical.radius=this._clampDistance(this._spherical.radius);else{let o=this._spherical.radius;this._spherical.radius=this._clampDistance(this._spherical.radius*this._scale),r=o!=this._spherical.radius}if(mn.setFromSpherical(this._spherical),mn.applyQuaternion(this._quatInverse),t.copy(this.target).add(mn),this.object.lookAt(this.target),this.enableDamping===!0?(this._sphericalDelta.theta*=1-this.dampingFactor,this._sphericalDelta.phi*=1-this.dampingFactor,this._panOffset.multiplyScalar(1-this.dampingFactor)):(this._sphericalDelta.set(0,0,0),this._panOffset.set(0,0,0)),this.zoomToCursor&&this._performCursorZoom){let o=null;if(this.object.isPerspectiveCamera){let a=mn.length();o=this._clampDistance(a*this._scale);let l=a-o;this.object.position.addScaledVector(this._dollyDirection,l),this.object.updateMatrixWorld(),r=!!l}else if(this.object.isOrthographicCamera){let a=new D(this._mouse.x,this._mouse.y,0);a.unproject(this.object);let l=this.object.zoom;this.object.zoom=Math.max(this.minZoom,Math.min(this.maxZoom,this.object.zoom/this._scale)),this.object.updateProjectionMatrix(),r=l!==this.object.zoom;let c=new D(this._mouse.x,this._mouse.y,0);c.unproject(this.object),this.object.position.sub(c).add(a),this.object.updateMatrixWorld(),o=mn.length()}else console.warn("WARNING: OrbitControls.js encountered an unknown camera type - zoom to cursor disabled."),this.zoomToCursor=!1;o!==null&&(this.screenSpacePanning?this.target.set(0,0,-1).transformDirection(this.object.matrix).multiplyScalar(o).add(this.object.position):(ph.origin.copy(this.object.position),ph.direction.set(0,0,-1).transformDirection(this.object.matrix),Math.abs(this.object.up.dot(ph.direction))<nb?this.object.lookAt(this.target):(Jm.setFromNormalAndCoplanarPoint(this.object.up,this.target),ph.intersectPlane(Jm,this.target))))}else if(this.object.isOrthographicCamera){let o=this.object.zoom;this.object.zoom=Math.max(this.minZoom,Math.min(this.maxZoom,this.object.zoom/this._scale)),o!==this.object.zoom&&(this.object.updateProjectionMatrix(),r=!0)}return this._scale=1,this._performCursorZoom=!1,r||this._lastPosition.distanceToSquared(this.object.position)>Cf||8*(1-this._lastQuaternion.dot(this.object.quaternion))>Cf||this._lastTargetPosition.distanceToSquared(this.target)>Cf?(this.dispatchEvent(Km),this._lastPosition.copy(this.object.position),this._lastQuaternion.copy(this.object.quaternion),this._lastTargetPosition.copy(this.target),!0):!1}_getAutoRotationAngle(e){return e!==null?Kn/60*this.autoRotateSpeed*e:Kn/60/60*this.autoRotateSpeed}_getZoomScale(e){let t=Math.abs(e*.01);return Math.pow(.95,this.zoomSpeed*t)}_rotateLeft(e){this._sphericalDelta.theta-=e}_rotateUp(e){this._sphericalDelta.phi-=e}_panLeft(e,t){mn.setFromMatrixColumn(t,0),mn.multiplyScalar(-e),this._panOffset.add(mn)}_panUp(e,t){this.screenSpacePanning===!0?mn.setFromMatrixColumn(t,1):(mn.setFromMatrixColumn(t,0),mn.crossVectors(this.object.up,mn)),mn.multiplyScalar(e),this._panOffset.add(mn)}_pan(e,t){let n=this.domElement;if(this.object.isPerspectiveCamera){let s=this.object.position;mn.copy(s).sub(this.target);let r=mn.length();r*=Math.tan(this.object.fov/2*Math.PI/180),this._panLeft(2*e*r/n.clientHeight,this.object.matrix),this._panUp(2*t*r/n.clientHeight,this.object.matrix)}else this.object.isOrthographicCamera?(this._panLeft(e*(this.object.right-this.object.left)/this.object.zoom/n.clientWidth,this.object.matrix),this._panUp(t*(this.object.top-this.object.bottom)/this.object.zoom/n.clientHeight,this.object.matrix)):(console.warn("WARNING: OrbitControls.js encountered an unknown camera type - pan disabled."),this.enablePan=!1)}_dollyOut(e){this.object.isPerspectiveCamera||this.object.isOrthographicCamera?this._scale/=e:(console.warn("WARNING: OrbitControls.js encountered an unknown camera type - dolly/zoom disabled."),this.enableZoom=!1)}_dollyIn(e){this.object.isPerspectiveCamera||this.object.isOrthographicCamera?this._scale*=e:(console.warn("WARNING: OrbitControls.js encountered an unknown camera type - dolly/zoom disabled."),this.enableZoom=!1)}_updateZoomParameters(e,t){if(!this.zoomToCursor)return;this._performCursorZoom=!0;let n=this.domElement.getBoundingClientRect(),s=e-n.left,r=t-n.top,o=n.width,a=n.height;this._mouse.x=s/o*2-1,this._mouse.y=-(r/a)*2+1,this._dollyDirection.set(this._mouse.x,this._mouse.y,1).unproject(this.object).sub(this.object.position).normalize()}_clampDistance(e){return Math.max(this.minDistance,Math.min(this.maxDistance,e))}_handleMouseDownRotate(e){this._rotateStart.set(e.clientX,e.clientY)}_handleMouseDownDolly(e){this._updateZoomParameters(e.clientX,e.clientX),this._dollyStart.set(e.clientX,e.clientY)}_handleMouseDownPan(e){this._panStart.set(e.clientX,e.clientY)}_handleMouseMoveRotate(e){this._rotateEnd.set(e.clientX,e.clientY),this._rotateDelta.subVectors(this._rotateEnd,this._rotateStart).multiplyScalar(this.rotateSpeed);let t=this.domElement;this._rotateLeft(Kn*this._rotateDelta.x/t.clientHeight),this._rotateUp(Kn*this._rotateDelta.y/t.clientHeight),this._rotateStart.copy(this._rotateEnd),this.update()}_handleMouseMoveDolly(e){this._dollyEnd.set(e.clientX,e.clientY),this._dollyDelta.subVectors(this._dollyEnd,this._dollyStart),this._dollyDelta.y>0?this._dollyOut(this._getZoomScale(this._dollyDelta.y)):this._dollyDelta.y<0&&this._dollyIn(this._getZoomScale(this._dollyDelta.y)),this._dollyStart.copy(this._dollyEnd),this.update()}_handleMouseMovePan(e){this._panEnd.set(e.clientX,e.clientY),this._panDelta.subVectors(this._panEnd,this._panStart).multiplyScalar(this.panSpeed),this._pan(this._panDelta.x,this._panDelta.y),this._panStart.copy(this._panEnd),this.update()}_handleMouseWheel(e){this._updateZoomParameters(e.clientX,e.clientY),e.deltaY<0?this._dollyIn(this._getZoomScale(e.deltaY)):e.deltaY>0&&this._dollyOut(this._getZoomScale(e.deltaY)),this.update()}_handleKeyDown(e){let t=!1;switch(e.code){case this.keys.UP:e.ctrlKey||e.metaKey||e.shiftKey?this.enableRotate&&this._rotateUp(Kn*this.keyRotateSpeed/this.domElement.clientHeight):this.enablePan&&this._pan(0,this.keyPanSpeed),t=!0;break;case this.keys.BOTTOM:e.ctrlKey||e.metaKey||e.shiftKey?this.enableRotate&&this._rotateUp(-Kn*this.keyRotateSpeed/this.domElement.clientHeight):this.enablePan&&this._pan(0,-this.keyPanSpeed),t=!0;break;case this.keys.LEFT:e.ctrlKey||e.metaKey||e.shiftKey?this.enableRotate&&this._rotateLeft(Kn*this.keyRotateSpeed/this.domElement.clientHeight):this.enablePan&&this._pan(this.keyPanSpeed,0),t=!0;break;case this.keys.RIGHT:e.ctrlKey||e.metaKey||e.shiftKey?this.enableRotate&&this._rotateLeft(-Kn*this.keyRotateSpeed/this.domElement.clientHeight):this.enablePan&&this._pan(-this.keyPanSpeed,0),t=!0;break}t&&(e.preventDefault(),this.update())}_handleTouchStartRotate(e){if(this._pointers.length===1)this._rotateStart.set(e.pageX,e.pageY);else{let t=this._getSecondPointerPosition(e),n=.5*(e.pageX+t.x),s=.5*(e.pageY+t.y);this._rotateStart.set(n,s)}}_handleTouchStartPan(e){if(this._pointers.length===1)this._panStart.set(e.pageX,e.pageY);else{let t=this._getSecondPointerPosition(e),n=.5*(e.pageX+t.x),s=.5*(e.pageY+t.y);this._panStart.set(n,s)}}_handleTouchStartDolly(e){let t=this._getSecondPointerPosition(e),n=e.pageX-t.x,s=e.pageY-t.y,r=Math.sqrt(n*n+s*s);this._dollyStart.set(0,r)}_handleTouchStartDollyPan(e){this.enableZoom&&this._handleTouchStartDolly(e),this.enablePan&&this._handleTouchStartPan(e)}_handleTouchStartDollyRotate(e){this.enableZoom&&this._handleTouchStartDolly(e),this.enableRotate&&this._handleTouchStartRotate(e)}_handleTouchMoveRotate(e){if(this._pointers.length==1)this._rotateEnd.set(e.pageX,e.pageY);else{let n=this._getSecondPointerPosition(e),s=.5*(e.pageX+n.x),r=.5*(e.pageY+n.y);this._rotateEnd.set(s,r)}this._rotateDelta.subVectors(this._rotateEnd,this._rotateStart).multiplyScalar(this.rotateSpeed);let t=this.domElement;this._rotateLeft(Kn*this._rotateDelta.x/t.clientHeight),this._rotateUp(Kn*this._rotateDelta.y/t.clientHeight),this._rotateStart.copy(this._rotateEnd)}_handleTouchMovePan(e){if(this._pointers.length===1)this._panEnd.set(e.pageX,e.pageY);else{let t=this._getSecondPointerPosition(e),n=.5*(e.pageX+t.x),s=.5*(e.pageY+t.y);this._panEnd.set(n,s)}this._panDelta.subVectors(this._panEnd,this._panStart).multiplyScalar(this.panSpeed),this._pan(this._panDelta.x,this._panDelta.y),this._panStart.copy(this._panEnd)}_handleTouchMoveDolly(e){let t=this._getSecondPointerPosition(e),n=e.pageX-t.x,s=e.pageY-t.y,r=Math.sqrt(n*n+s*s);this._dollyEnd.set(0,r),this._dollyDelta.set(0,Math.pow(this._dollyEnd.y/this._dollyStart.y,this.zoomSpeed)),this._dollyOut(this._dollyDelta.y),this._dollyStart.copy(this._dollyEnd);let o=(e.pageX+t.x)*.5,a=(e.pageY+t.y)*.5;this._updateZoomParameters(o,a)}_handleTouchMoveDollyPan(e){this.enableZoom&&this._handleTouchMoveDolly(e),this.enablePan&&this._handleTouchMovePan(e)}_handleTouchMoveDollyRotate(e){this.enableZoom&&this._handleTouchMoveDolly(e),this.enableRotate&&this._handleTouchMoveRotate(e)}_addPointer(e){this._pointers.push(e.pointerId)}_removePointer(e){delete this._pointerPositions[e.pointerId];for(let t=0;t<this._pointers.length;t++)if(this._pointers[t]==e.pointerId){this._pointers.splice(t,1);return}}_isTrackingPointer(e){for(let t=0;t<this._pointers.length;t++)if(this._pointers[t]==e.pointerId)return!0;return!1}_trackPointer(e){let t=this._pointerPositions[e.pointerId];t===void 0&&(t=new qe,this._pointerPositions[e.pointerId]=t),t.set(e.pageX,e.pageY)}_getSecondPointerPosition(e){let t=e.pointerId===this._pointers[0]?this._pointers[1]:this._pointers[0];return this._pointerPositions[t]}_customWheelEvent(e){let t=e.deltaMode,n={clientX:e.clientX,clientY:e.clientY,deltaY:e.deltaY};switch(t){case 1:n.deltaY*=16;break;case 2:n.deltaY*=100;break}return e.ctrlKey&&!this._controlActive&&(n.deltaY*=10),n}};function ib(i){this.enabled!==!1&&(this._pointers.length===0&&(this.domElement.setPointerCapture(i.pointerId),this.domElement.addEventListener("pointermove",this._onPointerMove),this.domElement.addEventListener("pointerup",this._onPointerUp)),!this._isTrackingPointer(i)&&(this._addPointer(i),i.pointerType==="touch"?this._onTouchStart(i):this._onMouseDown(i)))}function sb(i){this.enabled!==!1&&(i.pointerType==="touch"?this._onTouchMove(i):this._onMouseMove(i))}function rb(i){switch(this._removePointer(i),this._pointers.length){case 0:this.domElement.releasePointerCapture(i.pointerId),this.domElement.removeEventListener("pointermove",this._onPointerMove),this.domElement.removeEventListener("pointerup",this._onPointerUp),this.dispatchEvent(jm),this.state=Xt.NONE;break;case 1:let e=this._pointers[0],t=this._pointerPositions[e];this._onTouchStart({pointerId:e,pageX:t.x,pageY:t.y});break}}function ob(i){let e;switch(i.button){case 0:e=this.mouseButtons.LEFT;break;case 1:e=this.mouseButtons.MIDDLE;break;case 2:e=this.mouseButtons.RIGHT;break;default:e=-1}switch(e){case Fs.DOLLY:if(this.enableZoom===!1)return;this._handleMouseDownDolly(i),this.state=Xt.DOLLY;break;case Fs.ROTATE:if(i.ctrlKey||i.metaKey||i.shiftKey){if(this.enablePan===!1)return;this._handleMouseDownPan(i),this.state=Xt.PAN}else{if(this.enableRotate===!1)return;this._handleMouseDownRotate(i),this.state=Xt.ROTATE}break;case Fs.PAN:if(i.ctrlKey||i.metaKey||i.shiftKey){if(this.enableRotate===!1)return;this._handleMouseDownRotate(i),this.state=Xt.ROTATE}else{if(this.enablePan===!1)return;this._handleMouseDownPan(i),this.state=Xt.PAN}break;default:this.state=Xt.NONE}this.state!==Xt.NONE&&this.dispatchEvent(Rf)}function ab(i){switch(this.state){case Xt.ROTATE:if(this.enableRotate===!1)return;this._handleMouseMoveRotate(i);break;case Xt.DOLLY:if(this.enableZoom===!1)return;this._handleMouseMoveDolly(i);break;case Xt.PAN:if(this.enablePan===!1)return;this._handleMouseMovePan(i);break}}function lb(i){this.enabled===!1||this.enableZoom===!1||this.state!==Xt.NONE||(i.preventDefault(),this.dispatchEvent(Rf),this._handleMouseWheel(this._customWheelEvent(i)),this.dispatchEvent(jm))}function cb(i){this.enabled!==!1&&this._handleKeyDown(i)}function hb(i){switch(this._trackPointer(i),this._pointers.length){case 1:switch(this.touches.ONE){case Os.ROTATE:if(this.enableRotate===!1)return;this._handleTouchStartRotate(i),this.state=Xt.TOUCH_ROTATE;break;case Os.PAN:if(this.enablePan===!1)return;this._handleTouchStartPan(i),this.state=Xt.TOUCH_PAN;break;default:this.state=Xt.NONE}break;case 2:switch(this.touches.TWO){case Os.DOLLY_PAN:if(this.enableZoom===!1&&this.enablePan===!1)return;this._handleTouchStartDollyPan(i),this.state=Xt.TOUCH_DOLLY_PAN;break;case Os.DOLLY_ROTATE:if(this.enableZoom===!1&&this.enableRotate===!1)return;this._handleTouchStartDollyRotate(i),this.state=Xt.TOUCH_DOLLY_ROTATE;break;default:this.state=Xt.NONE}break;default:this.state=Xt.NONE}this.state!==Xt.NONE&&this.dispatchEvent(Rf)}function ub(i){switch(this._trackPointer(i),this.state){case Xt.TOUCH_ROTATE:if(this.enableRotate===!1)return;this._handleTouchMoveRotate(i),this.update();break;case Xt.TOUCH_PAN:if(this.enablePan===!1)return;this._handleTouchMovePan(i),this.update();break;case Xt.TOUCH_DOLLY_PAN:if(this.enableZoom===!1&&this.enablePan===!1)return;this._handleTouchMoveDollyPan(i),this.update();break;case Xt.TOUCH_DOLLY_ROTATE:if(this.enableZoom===!1&&this.enableRotate===!1)return;this._handleTouchMoveDollyRotate(i),this.update();break;default:this.state=Xt.NONE}}function fb(i){this.enabled!==!1&&i.preventDefault()}function db(i){i.key==="Control"&&(this._controlActive=!0,this.domElement.getRootNode().addEventListener("keyup",this._interceptControlUp,{passive:!0,capture:!0}))}function pb(i){i.key==="Control"&&(this._controlActive=!1,this.domElement.getRootNode().removeEventListener("keyup",this._interceptControlUp,{passive:!0,capture:!0}))}var iE=Math.PI*2,Pf=(i,e)=>(i%e+e)%e,ri=(i,e,t)=>Math.min(t,Math.max(e,i)),_s=(i,e,t)=>i+(e-i)*t,gh=i=>(i=ri(i,0,1),i*i*(3-2*i)),Qm=i=>(i=ri(i,0,1),i*i*i*(i*(i*6-15)+10)),go=new D,$m=new D,If=new D,sE=new D,Ki=new D,Ji=new D;function vs(i,e,t,n){return i.set(_s(e[0],t[0],n),_s(e[1],t[1],n),_s(e[2],t[2],n))}var Jn=[{id:"arrival",title:"Arrival over the Cloud Sea",subtitle:"Golden hour above the archipelago",duration:11.5,fov:43,evaluate(i,e,t){let n=Qm(i);vs(e,[142,74,150],[112,60,128],n),vs(t,[-2,35,0],[0,41,0],n)}},{id:"spire",title:"The Aurelia Spire",subtitle:"Crown Isle \xB7 heart of the city",duration:12,fov:52,evaluate(i,e,t){let n=gh(i),s=_s(-.78,.38,n),r=_s(86,78,n);e.set(Math.cos(s)*r,65+Math.sin(i*Math.PI)*5.5,Math.sin(s)*r),t.set(0,58.5,0)}},{id:"verdant",title:"Verdant Gardens",subtitle:"Terraces, glasshouses and the great falls",duration:11,fov:44,evaluate(i,e,t){let n=gh(i),s=_s(-.9,.28,n),r=_s(59,63,n);e.set(56+Math.cos(s)*r,51-Math.sin(i*Math.PI)*7,-28+Math.sin(s)*r*.95),vs(t,[55,33,-29],[53,30,-28],n)}},{id:"harbor",title:"Harbor Rise",subtitle:"Quays, cranes and the outer loop",duration:10.5,fov:44,evaluate(i,e,t){let n=gh(i);vs(e,[-128,38,54],[-120,44,-2],n),vs(t,[-74,28,10],[-74,31,2],n)}},{id:"skyline",title:"Emberworks & the Low Skyline",subtitle:"Warm forge light under the cloud deck",duration:10.5,fov:47,evaluate(i,e,t){let n=gh(i);vs(e,[96,35,96],[58,42,112],n),vs(t,[42,28,50],[8,40,8],n)}},{id:"pullback",title:"The City Above the Clouds",subtitle:"Aurelia Skyline \xB7 Cloudline Transit in motion",duration:11.5,fov:43,evaluate(i,e,t){let n=Qm(i);vs(e,[34,56,112],[150,94,134],n),vs(t,[0,42,0],[-2,38,0],n)}}];function e0({camera:i,domElement:e,transit:t,onModeChange:n=()=>{},onShotChange:s=()=>{},onTrainChange:r=()=>{}}){i.near=.15,i.far=1800,i.fov=43,i.updateProjectionMatrix();let o=new mh(i,e);o.enabled=!1,o.enableDamping=!0,o.dampingFactor=.065,o.rotateSpeed=.55,o.zoomSpeed=.75,o.panSpeed=.7,o.screenSpacePanning=!0,o.minDistance=9,o.maxDistance=330,o.minPolarAngle=.08,o.maxPolarAngle=Math.PI*.495,o.autoRotate=!1,o.autoRotateSpeed=.26,o.target.set(0,40,0);let a="cinematic",l=0,c=0,h=!0,u=[],f=null,d="",x=10,g=!1,p=!1,m=new D,T=new D,M=!1,y=new D(0,42,0),_=0,b=0,A=de=>{de.button===0&&(_=de.clientX,b=de.clientY,a!=="orbit"&&w("orbit",{keepLook:!0}))};e.addEventListener("pointerdown",A,{capture:!0}),o.addEventListener("start",()=>{x=0,o.autoRotate=!1}),o.addEventListener("end",()=>{x=0});function I(){try{let de=t?.getState?.();if(de?.trains?.length&&(u=de.trains.map(ve=>ve.id),!f||!u.includes(f))){let ve=de.trains.find(U=>U.lineId==="aurora")||de.trains[0];f=ve.id,d=ve.name||ve.id,r(f,d)}}catch(de){console.warn("Transit state unavailable for camera",de)}}I();function S(de,ve){return de?.trains&&(de.trains.find(U=>U.id===ve)||de.trains[0])||null}function w(de,ve={}){if(de===a&&!ve.force){de==="cinematic"&&ve.restart&&(c=0);return}let U=a;U==="orbit"&&y.copy(o.target),a=de,p=!1,o.enabled=!1,o.autoRotate=!1,M=!1,g=!1,a==="cinematic"?(c=0,l=ri(ve.shot??0,0,Jn.length-1),s(Jn[l],l)):a==="orbit"?(ve.keepLook,o.enabled=!0,x=10,o.update()):a==="rail"&&(I(),ve.trainId&&R(ve.trainId,!1)),n(a,U)}function R(de,ve=!0){if(de){f=de;try{let U=t?.getState?.(),X=S(U,de);X&&(d=X.name||X.id)}catch{}g=!1,ve&&r(f,d)}}function N(de){R(de,!0)}function O(de=1){if(I(),!u.length)return;let ve=u.indexOf(f),U=u[(ve+de+u.length)%u.length];R(U,!0)}function H(de){l=ri(de,0,Jn.length-1),c=0,a!=="cinematic"&&w("cinematic",{shot:l}),s(Jn[l],l)}function L(de,ve,U,X,se=!1){if(i.position.copy(de),i.up.set(0,1,0),i.lookAt(ve),U!=null){let z=se?1:1-Math.exp(-X*3.2);i.fov=_s(i.fov,U,z)}i.updateProjectionMatrix(),y.copy(ve)}function V(de){c+=de;let ve=Jn[l];c>=ve.duration&&(c=Pf(c,ve.duration),l=(l+1)%Jn.length,ve=Jn[l],s(ve,l));let U=c/ve.duration;ve.evaluate(U,Ki,Ji),L(Ki,Ji,ve.fov,de)}function le(de,ve){let U=ve*.14+.4,X=62+Math.sin(ve*.11)*3;Ki.set(Math.cos(U)*X,53+Math.sin(ve*.17)*4,Math.sin(U)*X),Ji.set(0,63.5,0),L(Ki,Ji,48,de)}function Z(de){let ve=null;try{ve=t?.getState?.()}catch{ve=null}if(!ve?.trains?.length){L(Ki.copy(i.position),Ji.copy(y),56,de);return}(!f||!ve.trains.some(fe=>fe.id===f))&&I();let U=S(ve,f);if(!U)return;let X=En[U.lineId];if(!X)return;let se=X.length,z=X.curve,Ae=U.speed||0,B=((U.cars||4)-1)*4+1.6+ri(11.5+Ae*.35,11.5,15),$=ri(13+Ae*.25,13,18),ee=Pf(U.s-B,se),pe=Pf(U.s+$,se);z.getPointAt(ee/se,go),z.getTangentAt(ee/se,If);let ie=-If.z,ce=If.x,W=Math.hypot(ie,ce)||1;ie/=W,ce/=W,ie*go.x+ce*go.z<0&&(ie=-ie,ce=-ce);let Q=1.8;if(m.set(go.x+ie*Q,go.y+6.4+ri(Ae*.035,0,.6),go.z+ce*Q),z.getPointAt(pe/se,$m),T.copy($m),T.y+=2.4,!g)Ki.copy(m),Ji.copy(T),g=!0;else{let fe=1-Math.exp(-de*5.5),he=1-Math.exp(-de*6.5);Ki.lerp(m,fe),Ji.lerp(T,he)}L(Ki,Ji,57,de)}function Ee(de){x+=de,x>7&&!o.autoRotate&&(o.autoRotate=!0),o.target.x=ri(o.target.x,-125,125),o.target.y=ri(o.target.y,4,100),o.target.z=ri(o.target.z,-125,125),o.update(de),y.copy(o.target),i.fov=_s(i.fov,48,1-Math.exp(-de*2.5)),i.updateProjectionMatrix()}function Ce(de,ve){p||(a==="cinematic"?V(de):a==="rail"?Z(de):a==="spire"?le(de,ve):a==="orbit"&&Ee(de),a==="orbit"&&!M&&(M=!0,o.target.copy(y),o.update()))}function ze(){}function Me(de,ve){let U=ri(Math.round(de),0,Jn.length-1),X=Jn[U];l=U,c=ri(ve,0,.9999)*X.duration,a="cinematic",o.enabled=!1,o.autoRotate=!1,X.evaluate(ri(ve,0,1),Ki,Ji),L(Ki,Ji,X.fov,0,!0),p=!0,s(X,U),n("cinematic","cinematic")}function ye(de){p=!!de}return w("cinematic",{shot:0}),Ce(0,0),{camera:i,controls:o,scenes:Jn,update:Ce,setMode:w,getMode:()=>a,getShot:()=>({shot:Jn[l],index:l,progress:c/Jn[l].duration}),getShotList:()=>Jn.map((de,ve)=>({id:de.id,title:de.title,index:ve})),goToShot:H,nextShot:()=>H((l+1)%Jn.length),setTrain:N,nextTrain:O,getTrainId:()=>f,getTrainName:()=>d,refreshTrains:I,onResize:ze,setShotProgress:Me,setHold:ye,isHeld:()=>p,dispose(){e.removeEventListener("pointerdown",A,{capture:!0}),o.dispose()}}}var xo={name:"CopyShader",uniforms:{tDiffuse:{value:null},opacity:{value:1}},vertexShader:`

		varying vec2 vUv;

		void main() {

			vUv = uv;
			gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

		}`,fragmentShader:`

		uniform float opacity;

		uniform sampler2D tDiffuse;

		varying vec2 vUv;

		void main() {

			vec4 texel = texture2D( tDiffuse, vUv );
			gl_FragColor = opacity * texel;


		}`};var Xn=class{constructor(){this.isPass=!0,this.enabled=!0,this.needsSwap=!0,this.clear=!1,this.renderToScreen=!1}setSize(){}render(){console.error("THREE.Pass: .render() must be implemented in derived pass.")}dispose(){}},mb=new ar(-1,1,1,-1,0,1),Lf=class extends Kt{constructor(){super(),this.setAttribute("position",new Dt([-1,3,0,-1,-1,0,3,-1,0],3)),this.setAttribute("uv",new Dt([0,2,0,0,2,0],2))}},gb=new Lf,ji=class{constructor(e){this._mesh=new ut(gb,e)}dispose(){this._mesh.geometry.dispose()}render(e){e.render(this._mesh,mb)}get material(){return this._mesh.material}set material(e){this._mesh.material=e}};var qs=class extends Xn{constructor(e,t="tDiffuse"){super(),this.textureID=t,this.uniforms=null,this.material=null,e instanceof Bt?(this.uniforms=e.uniforms,this.material=e):e&&(this.uniforms=ti.clone(e.uniforms),this.material=new Bt({name:e.name!==void 0?e.name:"unspecified",defines:Object.assign({},e.defines),uniforms:this.uniforms,vertexShader:e.vertexShader,fragmentShader:e.fragmentShader})),this._fsQuad=new ji(this.material)}render(e,t,n){this.uniforms[this.textureID]&&(this.uniforms[this.textureID].value=n.texture),this._fsQuad.material=this.material,this.renderToScreen?(e.setRenderTarget(null),this._fsQuad.render(e)):(e.setRenderTarget(t),this.clear&&e.clear(e.autoClearColor,e.autoClearDepth,e.autoClearStencil),this._fsQuad.render(e))}dispose(){this.material.dispose(),this._fsQuad.dispose()}};var wa=class extends Xn{constructor(e,t){super(),this.scene=e,this.camera=t,this.clear=!0,this.needsSwap=!1,this.inverse=!1}render(e,t,n){let s=e.getContext(),r=e.state;r.buffers.color.setMask(!1),r.buffers.depth.setMask(!1),r.buffers.color.setLocked(!0),r.buffers.depth.setLocked(!0);let o,a;this.inverse?(o=0,a=1):(o=1,a=0),r.buffers.stencil.setTest(!0),r.buffers.stencil.setOp(s.REPLACE,s.REPLACE,s.REPLACE),r.buffers.stencil.setFunc(s.ALWAYS,o,4294967295),r.buffers.stencil.setClear(a),r.buffers.stencil.setLocked(!0),e.setRenderTarget(n),this.clear&&e.clear(),e.render(this.scene,this.camera),e.setRenderTarget(t),this.clear&&e.clear(),e.render(this.scene,this.camera),r.buffers.color.setLocked(!1),r.buffers.depth.setLocked(!1),r.buffers.color.setMask(!0),r.buffers.depth.setMask(!0),r.buffers.stencil.setLocked(!1),r.buffers.stencil.setFunc(s.EQUAL,1,4294967295),r.buffers.stencil.setOp(s.KEEP,s.KEEP,s.KEEP),r.buffers.stencil.setLocked(!0)}},xh=class extends Xn{constructor(){super(),this.needsSwap=!1}render(e){e.state.buffers.stencil.setLocked(!1),e.state.buffers.stencil.setTest(!1)}};var yh=class{constructor(e,t){if(this.renderer=e,this._pixelRatio=e.getPixelRatio(),t===void 0){let n=e.getSize(new qe);this._width=n.width,this._height=n.height,t=new tn(this._width*this._pixelRatio,this._height*this._pixelRatio,{type:wn}),t.texture.name="EffectComposer.rt1"}else this._width=t.width,this._height=t.height;this.renderTarget1=t,this.renderTarget2=t.clone(),this.renderTarget2.texture.name="EffectComposer.rt2",this.writeBuffer=this.renderTarget1,this.readBuffer=this.renderTarget2,this.renderToScreen=!0,this.passes=[],this.copyPass=new qs(xo),this.copyPass.material.blending=Ei,this.clock=new aa}swapBuffers(){let e=this.readBuffer;this.readBuffer=this.writeBuffer,this.writeBuffer=e}addPass(e){this.passes.push(e),e.setSize(this._width*this._pixelRatio,this._height*this._pixelRatio)}insertPass(e,t){this.passes.splice(t,0,e),e.setSize(this._width*this._pixelRatio,this._height*this._pixelRatio)}removePass(e){let t=this.passes.indexOf(e);t!==-1&&this.passes.splice(t,1)}isLastEnabledPass(e){for(let t=e+1;t<this.passes.length;t++)if(this.passes[t].enabled)return!1;return!0}render(e){e===void 0&&(e=this.clock.getDelta());let t=this.renderer.getRenderTarget(),n=!1;for(let s=0,r=this.passes.length;s<r;s++){let o=this.passes[s];if(o.enabled!==!1){if(o.renderToScreen=this.renderToScreen&&this.isLastEnabledPass(s),o.render(this.renderer,this.writeBuffer,this.readBuffer,e,n),o.needsSwap){if(n){let a=this.renderer.getContext(),l=this.renderer.state.buffers.stencil;l.setFunc(a.NOTEQUAL,1,4294967295),this.copyPass.render(this.renderer,this.writeBuffer,this.readBuffer,e),l.setFunc(a.EQUAL,1,4294967295)}this.swapBuffers()}wa!==void 0&&(o instanceof wa?n=!0:o instanceof xh&&(n=!1))}}this.renderer.setRenderTarget(t)}reset(e){if(e===void 0){let t=this.renderer.getSize(new qe);this._pixelRatio=this.renderer.getPixelRatio(),this._width=t.width,this._height=t.height,e=this.renderTarget1.clone(),e.setSize(this._width*this._pixelRatio,this._height*this._pixelRatio)}this.renderTarget1.dispose(),this.renderTarget2.dispose(),this.renderTarget1=e,this.renderTarget2=e.clone(),this.writeBuffer=this.renderTarget1,this.readBuffer=this.renderTarget2}setSize(e,t){this._width=e,this._height=t;let n=this._width*this._pixelRatio,s=this._height*this._pixelRatio;this.renderTarget1.setSize(n,s),this.renderTarget2.setSize(n,s);for(let r=0;r<this.passes.length;r++)this.passes[r].setSize(n,s)}setPixelRatio(e){this._pixelRatio=e,this.setSize(this._width,this._height)}dispose(){this.renderTarget1.dispose(),this.renderTarget2.dispose(),this.copyPass.dispose()}};var vh=class extends Xn{constructor(e,t,n=null,s=null,r=null){super(),this.scene=e,this.camera=t,this.overrideMaterial=n,this.clearColor=s,this.clearAlpha=r,this.clear=!0,this.clearDepth=!1,this.needsSwap=!1,this._oldClearColor=new We}render(e,t,n){let s=e.autoClear;e.autoClear=!1;let r,o;this.overrideMaterial!==null&&(o=this.scene.overrideMaterial,this.scene.overrideMaterial=this.overrideMaterial),this.clearColor!==null&&(e.getClearColor(this._oldClearColor),e.setClearColor(this.clearColor,e.getClearAlpha())),this.clearAlpha!==null&&(r=e.getClearAlpha(),e.setClearAlpha(this.clearAlpha)),this.clearDepth==!0&&e.clearDepth(),e.setRenderTarget(this.renderToScreen?null:n),this.clear===!0&&e.clear(e.autoClearColor,e.autoClearDepth,e.autoClearStencil),e.render(this.scene,this.camera),this.clearColor!==null&&e.setClearColor(this._oldClearColor),this.clearAlpha!==null&&e.setClearAlpha(r),this.overrideMaterial!==null&&(this.scene.overrideMaterial=o),e.autoClear=s}};var t0={name:"LuminosityHighPassShader",uniforms:{tDiffuse:{value:null},luminosityThreshold:{value:1},smoothWidth:{value:1},defaultColor:{value:new We(0)},defaultOpacity:{value:0}},vertexShader:`

		varying vec2 vUv;

		void main() {

			vUv = uv;

			gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

		}`,fragmentShader:`

		uniform sampler2D tDiffuse;
		uniform vec3 defaultColor;
		uniform float defaultOpacity;
		uniform float luminosityThreshold;
		uniform float smoothWidth;

		varying vec2 vUv;

		void main() {

			vec4 texel = texture2D( tDiffuse, vUv );

			float v = luminance( texel.xyz );

			vec4 outputColor = vec4( defaultColor.rgb, defaultOpacity );

			float alpha = smoothstep( luminosityThreshold, luminosityThreshold + smoothWidth, v );

			gl_FragColor = mix( outputColor, texel, alpha );

		}`};var yo=class i extends Xn{constructor(e,t=1,n,s){super(),this.strength=t,this.radius=n,this.threshold=s,this.resolution=e!==void 0?new qe(e.x,e.y):new qe(256,256),this.clearColor=new We(0,0,0),this.needsSwap=!1,this.renderTargetsHorizontal=[],this.renderTargetsVertical=[],this.nMips=5;let r=Math.round(this.resolution.x/2),o=Math.round(this.resolution.y/2);this.renderTargetBright=new tn(r,o,{type:wn}),this.renderTargetBright.texture.name="UnrealBloomPass.bright",this.renderTargetBright.texture.generateMipmaps=!1;for(let h=0;h<this.nMips;h++){let u=new tn(r,o,{type:wn});u.texture.name="UnrealBloomPass.h"+h,u.texture.generateMipmaps=!1,this.renderTargetsHorizontal.push(u);let f=new tn(r,o,{type:wn});f.texture.name="UnrealBloomPass.v"+h,f.texture.generateMipmaps=!1,this.renderTargetsVertical.push(f),r=Math.round(r/2),o=Math.round(o/2)}let a=t0;this.highPassUniforms=ti.clone(a.uniforms),this.highPassUniforms.luminosityThreshold.value=s,this.highPassUniforms.smoothWidth.value=.01,this.materialHighPassFilter=new Bt({uniforms:this.highPassUniforms,vertexShader:a.vertexShader,fragmentShader:a.fragmentShader}),this.separableBlurMaterials=[];let l=[3,5,7,9,11];r=Math.round(this.resolution.x/2),o=Math.round(this.resolution.y/2);for(let h=0;h<this.nMips;h++)this.separableBlurMaterials.push(this._getSeparableBlurMaterial(l[h])),this.separableBlurMaterials[h].uniforms.invSize.value=new qe(1/r,1/o),r=Math.round(r/2),o=Math.round(o/2);this.compositeMaterial=this._getCompositeMaterial(this.nMips),this.compositeMaterial.uniforms.blurTexture1.value=this.renderTargetsVertical[0].texture,this.compositeMaterial.uniforms.blurTexture2.value=this.renderTargetsVertical[1].texture,this.compositeMaterial.uniforms.blurTexture3.value=this.renderTargetsVertical[2].texture,this.compositeMaterial.uniforms.blurTexture4.value=this.renderTargetsVertical[3].texture,this.compositeMaterial.uniforms.blurTexture5.value=this.renderTargetsVertical[4].texture,this.compositeMaterial.uniforms.bloomStrength.value=t,this.compositeMaterial.uniforms.bloomRadius.value=.1;let c=[1,.8,.6,.4,.2];this.compositeMaterial.uniforms.bloomFactors.value=c,this.bloomTintColors=[new D(1,1,1),new D(1,1,1),new D(1,1,1),new D(1,1,1),new D(1,1,1)],this.compositeMaterial.uniforms.bloomTintColors.value=this.bloomTintColors,this.copyUniforms=ti.clone(xo.uniforms),this.blendMaterial=new Bt({uniforms:this.copyUniforms,vertexShader:xo.vertexShader,fragmentShader:xo.fragmentShader,blending:Ti,depthTest:!1,depthWrite:!1,transparent:!0}),this._oldClearColor=new We,this._oldClearAlpha=1,this._basic=new Lt,this._fsQuad=new ji(null)}dispose(){for(let e=0;e<this.renderTargetsHorizontal.length;e++)this.renderTargetsHorizontal[e].dispose();for(let e=0;e<this.renderTargetsVertical.length;e++)this.renderTargetsVertical[e].dispose();this.renderTargetBright.dispose();for(let e=0;e<this.separableBlurMaterials.length;e++)this.separableBlurMaterials[e].dispose();this.compositeMaterial.dispose(),this.blendMaterial.dispose(),this._basic.dispose(),this._fsQuad.dispose()}setSize(e,t){let n=Math.round(e/2),s=Math.round(t/2);this.renderTargetBright.setSize(n,s);for(let r=0;r<this.nMips;r++)this.renderTargetsHorizontal[r].setSize(n,s),this.renderTargetsVertical[r].setSize(n,s),this.separableBlurMaterials[r].uniforms.invSize.value=new qe(1/n,1/s),n=Math.round(n/2),s=Math.round(s/2)}render(e,t,n,s,r){e.getClearColor(this._oldClearColor),this._oldClearAlpha=e.getClearAlpha();let o=e.autoClear;e.autoClear=!1,e.setClearColor(this.clearColor,0),r&&e.state.buffers.stencil.setTest(!1),this.renderToScreen&&(this._fsQuad.material=this._basic,this._basic.map=n.texture,e.setRenderTarget(null),e.clear(),this._fsQuad.render(e)),this.highPassUniforms.tDiffuse.value=n.texture,this.highPassUniforms.luminosityThreshold.value=this.threshold,this._fsQuad.material=this.materialHighPassFilter,e.setRenderTarget(this.renderTargetBright),e.clear(),this._fsQuad.render(e);let a=this.renderTargetBright;for(let l=0;l<this.nMips;l++)this._fsQuad.material=this.separableBlurMaterials[l],this.separableBlurMaterials[l].uniforms.colorTexture.value=a.texture,this.separableBlurMaterials[l].uniforms.direction.value=i.BlurDirectionX,e.setRenderTarget(this.renderTargetsHorizontal[l]),e.clear(),this._fsQuad.render(e),this.separableBlurMaterials[l].uniforms.colorTexture.value=this.renderTargetsHorizontal[l].texture,this.separableBlurMaterials[l].uniforms.direction.value=i.BlurDirectionY,e.setRenderTarget(this.renderTargetsVertical[l]),e.clear(),this._fsQuad.render(e),a=this.renderTargetsVertical[l];this._fsQuad.material=this.compositeMaterial,this.compositeMaterial.uniforms.bloomStrength.value=this.strength,this.compositeMaterial.uniforms.bloomRadius.value=this.radius,this.compositeMaterial.uniforms.bloomTintColors.value=this.bloomTintColors,e.setRenderTarget(this.renderTargetsHorizontal[0]),e.clear(),this._fsQuad.render(e),this._fsQuad.material=this.blendMaterial,this.copyUniforms.tDiffuse.value=this.renderTargetsHorizontal[0].texture,r&&e.state.buffers.stencil.setTest(!0),this.renderToScreen?(e.setRenderTarget(null),this._fsQuad.render(e)):(e.setRenderTarget(n),this._fsQuad.render(e)),e.setClearColor(this._oldClearColor,this._oldClearAlpha),e.autoClear=o}_getSeparableBlurMaterial(e){let t=[];for(let n=0;n<e;n++)t.push(.39894*Math.exp(-.5*n*n/(e*e))/e);return new Bt({defines:{KERNEL_RADIUS:e},uniforms:{colorTexture:{value:null},invSize:{value:new qe(.5,.5)},direction:{value:new qe(.5,.5)},gaussianCoefficients:{value:t}},vertexShader:`varying vec2 vUv;
				void main() {
					vUv = uv;
					gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
				}`,fragmentShader:`#include <common>
				varying vec2 vUv;
				uniform sampler2D colorTexture;
				uniform vec2 invSize;
				uniform vec2 direction;
				uniform float gaussianCoefficients[KERNEL_RADIUS];

				void main() {
					float weightSum = gaussianCoefficients[0];
					vec3 diffuseSum = texture2D( colorTexture, vUv ).rgb * weightSum;
					for( int i = 1; i < KERNEL_RADIUS; i ++ ) {
						float x = float(i);
						float w = gaussianCoefficients[i];
						vec2 uvOffset = direction * invSize * x;
						vec3 sample1 = texture2D( colorTexture, vUv + uvOffset ).rgb;
						vec3 sample2 = texture2D( colorTexture, vUv - uvOffset ).rgb;
						diffuseSum += (sample1 + sample2) * w;
						weightSum += 2.0 * w;
					}
					gl_FragColor = vec4(diffuseSum/weightSum, 1.0);
				}`})}_getCompositeMaterial(e){return new Bt({defines:{NUM_MIPS:e},uniforms:{blurTexture1:{value:null},blurTexture2:{value:null},blurTexture3:{value:null},blurTexture4:{value:null},blurTexture5:{value:null},bloomStrength:{value:1},bloomFactors:{value:null},bloomTintColors:{value:null},bloomRadius:{value:0}},vertexShader:`varying vec2 vUv;
				void main() {
					vUv = uv;
					gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
				}`,fragmentShader:`varying vec2 vUv;
				uniform sampler2D blurTexture1;
				uniform sampler2D blurTexture2;
				uniform sampler2D blurTexture3;
				uniform sampler2D blurTexture4;
				uniform sampler2D blurTexture5;
				uniform float bloomStrength;
				uniform float bloomRadius;
				uniform float bloomFactors[NUM_MIPS];
				uniform vec3 bloomTintColors[NUM_MIPS];

				float lerpBloomFactor(const in float factor) {
					float mirrorFactor = 1.2 - factor;
					return mix(factor, mirrorFactor, bloomRadius);
				}

				void main() {
					gl_FragColor = bloomStrength * ( lerpBloomFactor(bloomFactors[0]) * vec4(bloomTintColors[0], 1.0) * texture2D(blurTexture1, vUv) +
						lerpBloomFactor(bloomFactors[1]) * vec4(bloomTintColors[1], 1.0) * texture2D(blurTexture2, vUv) +
						lerpBloomFactor(bloomFactors[2]) * vec4(bloomTintColors[2], 1.0) * texture2D(blurTexture3, vUv) +
						lerpBloomFactor(bloomFactors[3]) * vec4(bloomTintColors[3], 1.0) * texture2D(blurTexture4, vUv) +
						lerpBloomFactor(bloomFactors[4]) * vec4(bloomTintColors[4], 1.0) * texture2D(blurTexture5, vUv) );
				}`})}};yo.BlurDirectionX=new qe(1,0);yo.BlurDirectionY=new qe(0,1);var Ea={name:"OutputShader",uniforms:{tDiffuse:{value:null},toneMappingExposure:{value:1}},vertexShader:`
		precision highp float;

		uniform mat4 modelViewMatrix;
		uniform mat4 projectionMatrix;

		attribute vec3 position;
		attribute vec2 uv;

		varying vec2 vUv;

		void main() {

			vUv = uv;
			gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

		}`,fragmentShader:`

		precision highp float;

		uniform sampler2D tDiffuse;

		#include <tonemapping_pars_fragment>
		#include <colorspace_pars_fragment>

		varying vec2 vUv;

		void main() {

			gl_FragColor = texture2D( tDiffuse, vUv );

			// tone mapping

			#ifdef LINEAR_TONE_MAPPING

				gl_FragColor.rgb = LinearToneMapping( gl_FragColor.rgb );

			#elif defined( REINHARD_TONE_MAPPING )

				gl_FragColor.rgb = ReinhardToneMapping( gl_FragColor.rgb );

			#elif defined( CINEON_TONE_MAPPING )

				gl_FragColor.rgb = CineonToneMapping( gl_FragColor.rgb );

			#elif defined( ACES_FILMIC_TONE_MAPPING )

				gl_FragColor.rgb = ACESFilmicToneMapping( gl_FragColor.rgb );

			#elif defined( AGX_TONE_MAPPING )

				gl_FragColor.rgb = AgXToneMapping( gl_FragColor.rgb );

			#elif defined( NEUTRAL_TONE_MAPPING )

				gl_FragColor.rgb = NeutralToneMapping( gl_FragColor.rgb );

			#elif defined( CUSTOM_TONE_MAPPING )

				gl_FragColor.rgb = CustomToneMapping( gl_FragColor.rgb );

			#endif

			// color space

			#ifdef SRGB_TRANSFER

				gl_FragColor = sRGBTransferOETF( gl_FragColor );

			#endif

		}`};var _h=class extends Xn{constructor(){super(),this.uniforms=ti.clone(Ea.uniforms),this.material=new ta({name:Ea.name,uniforms:this.uniforms,vertexShader:Ea.vertexShader,fragmentShader:Ea.fragmentShader}),this._fsQuad=new ji(this.material),this._outputColorSpace=null,this._toneMapping=null}render(e,t,n){this.uniforms.tDiffuse.value=n.texture,this.uniforms.toneMappingExposure.value=e.toneMappingExposure,(this._outputColorSpace!==e.outputColorSpace||this._toneMapping!==e.toneMapping)&&(this._outputColorSpace=e.outputColorSpace,this._toneMapping=e.toneMapping,this.material.defines={},It.getTransfer(this._outputColorSpace)===kt&&(this.material.defines.SRGB_TRANSFER=""),this._toneMapping===ql?this.material.defines.LINEAR_TONE_MAPPING="":this._toneMapping===Zl?this.material.defines.REINHARD_TONE_MAPPING="":this._toneMapping===Kl?this.material.defines.CINEON_TONE_MAPPING="":this._toneMapping===io?this.material.defines.ACES_FILMIC_TONE_MAPPING="":this._toneMapping===jl?this.material.defines.AGX_TONE_MAPPING="":this._toneMapping===Ql?this.material.defines.NEUTRAL_TONE_MAPPING="":this._toneMapping===Jl&&(this.material.defines.CUSTOM_TONE_MAPPING=""),this.material.needsUpdate=!0),this.renderToScreen===!0?(e.setRenderTarget(null),this._fsQuad.render(e)):(e.setRenderTarget(t),this.clear&&e.clear(e.autoClearColor,e.autoClearDepth,e.autoClearStencil),this._fsQuad.render(e))}dispose(){this.material.dispose(),this._fsQuad.dispose()}};var Ta={name:"SMAAEdgesShader",defines:{SMAA_THRESHOLD:"0.1"},uniforms:{tDiffuse:{value:null},resolution:{value:new qe(1/1024,1/512)}},vertexShader:`

		uniform vec2 resolution;

		varying vec2 vUv;
		varying vec4 vOffset[ 3 ];

		void SMAAEdgeDetectionVS( vec2 texcoord ) {
			vOffset[ 0 ] = texcoord.xyxy + resolution.xyxy * vec4( -1.0, 0.0, 0.0,  1.0 ); // WebGL port note: Changed sign in W component
			vOffset[ 1 ] = texcoord.xyxy + resolution.xyxy * vec4(  1.0, 0.0, 0.0, -1.0 ); // WebGL port note: Changed sign in W component
			vOffset[ 2 ] = texcoord.xyxy + resolution.xyxy * vec4( -2.0, 0.0, 0.0,  2.0 ); // WebGL port note: Changed sign in W component
		}

		void main() {

			vUv = uv;

			SMAAEdgeDetectionVS( vUv );

			gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

		}`,fragmentShader:`

		uniform sampler2D tDiffuse;

		varying vec2 vUv;
		varying vec4 vOffset[ 3 ];

		vec4 SMAAColorEdgeDetectionPS( vec2 texcoord, vec4 offset[3], sampler2D colorTex ) {
			vec2 threshold = vec2( SMAA_THRESHOLD, SMAA_THRESHOLD );

			// Calculate color deltas:
			vec4 delta;
			vec3 C = texture2D( colorTex, texcoord ).rgb;

			vec3 Cleft = texture2D( colorTex, offset[0].xy ).rgb;
			vec3 t = abs( C - Cleft );
			delta.x = max( max( t.r, t.g ), t.b );

			vec3 Ctop = texture2D( colorTex, offset[0].zw ).rgb;
			t = abs( C - Ctop );
			delta.y = max( max( t.r, t.g ), t.b );

			// We do the usual threshold:
			vec2 edges = step( threshold, delta.xy );

			// Then discard if there is no edge:
			if ( dot( edges, vec2( 1.0, 1.0 ) ) == 0.0 )
				discard;

			// Calculate right and bottom deltas:
			vec3 Cright = texture2D( colorTex, offset[1].xy ).rgb;
			t = abs( C - Cright );
			delta.z = max( max( t.r, t.g ), t.b );

			vec3 Cbottom  = texture2D( colorTex, offset[1].zw ).rgb;
			t = abs( C - Cbottom );
			delta.w = max( max( t.r, t.g ), t.b );

			// Calculate the maximum delta in the direct neighborhood:
			float maxDelta = max( max( max( delta.x, delta.y ), delta.z ), delta.w );

			// Calculate left-left and top-top deltas:
			vec3 Cleftleft  = texture2D( colorTex, offset[2].xy ).rgb;
			t = abs( C - Cleftleft );
			delta.z = max( max( t.r, t.g ), t.b );

			vec3 Ctoptop = texture2D( colorTex, offset[2].zw ).rgb;
			t = abs( C - Ctoptop );
			delta.w = max( max( t.r, t.g ), t.b );

			// Calculate the final maximum delta:
			maxDelta = max( max( maxDelta, delta.z ), delta.w );

			// Local contrast adaptation in action:
			edges.xy *= step( 0.5 * maxDelta, delta.xy );

			return vec4( edges, 0.0, 0.0 );
		}

		void main() {

			gl_FragColor = SMAAColorEdgeDetectionPS( vUv, vOffset, tDiffuse );

		}`},Aa={name:"SMAAWeightsShader",defines:{SMAA_MAX_SEARCH_STEPS:"8",SMAA_AREATEX_MAX_DISTANCE:"16",SMAA_AREATEX_PIXEL_SIZE:"( 1.0 / vec2( 160.0, 560.0 ) )",SMAA_AREATEX_SUBTEX_SIZE:"( 1.0 / 7.0 )"},uniforms:{tDiffuse:{value:null},tArea:{value:null},tSearch:{value:null},resolution:{value:new qe(1/1024,1/512)}},vertexShader:`

		uniform vec2 resolution;

		varying vec2 vUv;
		varying vec4 vOffset[ 3 ];
		varying vec2 vPixcoord;

		void SMAABlendingWeightCalculationVS( vec2 texcoord ) {
			vPixcoord = texcoord / resolution;

			// We will use these offsets for the searches later on (see @PSEUDO_GATHER4):
			vOffset[ 0 ] = texcoord.xyxy + resolution.xyxy * vec4( -0.25, 0.125, 1.25, 0.125 ); // WebGL port note: Changed sign in Y and W components
			vOffset[ 1 ] = texcoord.xyxy + resolution.xyxy * vec4( -0.125, 0.25, -0.125, -1.25 ); // WebGL port note: Changed sign in Y and W components

			// And these for the searches, they indicate the ends of the loops:
			vOffset[ 2 ] = vec4( vOffset[ 0 ].xz, vOffset[ 1 ].yw ) + vec4( -2.0, 2.0, -2.0, 2.0 ) * resolution.xxyy * float( SMAA_MAX_SEARCH_STEPS );

		}

		void main() {

			vUv = uv;

			SMAABlendingWeightCalculationVS( vUv );

			gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

		}`,fragmentShader:`

		#define SMAASampleLevelZeroOffset( tex, coord, offset ) texture2D( tex, coord + float( offset ) * resolution, 0.0 )

		uniform sampler2D tDiffuse;
		uniform sampler2D tArea;
		uniform sampler2D tSearch;
		uniform vec2 resolution;

		varying vec2 vUv;
		varying vec4 vOffset[3];
		varying vec2 vPixcoord;

		#if __VERSION__ == 100
		vec2 round( vec2 x ) {
			return sign( x ) * floor( abs( x ) + 0.5 );
		}
		#endif

		float SMAASearchLength( sampler2D searchTex, vec2 e, float bias, float scale ) {
			// Not required if searchTex accesses are set to point:
			// float2 SEARCH_TEX_PIXEL_SIZE = 1.0 / float2(66.0, 33.0);
			// e = float2(bias, 0.0) + 0.5 * SEARCH_TEX_PIXEL_SIZE +
			//     e * float2(scale, 1.0) * float2(64.0, 32.0) * SEARCH_TEX_PIXEL_SIZE;
			e.r = bias + e.r * scale;
			return 255.0 * texture2D( searchTex, e, 0.0 ).r;
		}

		float SMAASearchXLeft( sampler2D edgesTex, sampler2D searchTex, vec2 texcoord, float end ) {
			/**
				* @PSEUDO_GATHER4
				* This texcoord has been offset by (-0.25, -0.125) in the vertex shader to
				* sample between edge, thus fetching four edges in a row.
				* Sampling with different offsets in each direction allows to disambiguate
				* which edges are active from the four fetched ones.
				*/
			vec2 e = vec2( 0.0, 1.0 );

			for ( int i = 0; i < SMAA_MAX_SEARCH_STEPS; i ++ ) { // WebGL port note: Changed while to for
				e = texture2D( edgesTex, texcoord, 0.0 ).rg;
				texcoord -= vec2( 2.0, 0.0 ) * resolution;
				if ( ! ( texcoord.x > end && e.g > 0.8281 && e.r == 0.0 ) ) break;
			}

			// We correct the previous (-0.25, -0.125) offset we applied:
			texcoord.x += 0.25 * resolution.x;

			// The searches are bias by 1, so adjust the coords accordingly:
			texcoord.x += resolution.x;

			// Disambiguate the length added by the last step:
			texcoord.x += 2.0 * resolution.x; // Undo last step
			texcoord.x -= resolution.x * SMAASearchLength(searchTex, e, 0.0, 0.5);

			return texcoord.x;
		}

		float SMAASearchXRight( sampler2D edgesTex, sampler2D searchTex, vec2 texcoord, float end ) {
			vec2 e = vec2( 0.0, 1.0 );

			for ( int i = 0; i < SMAA_MAX_SEARCH_STEPS; i ++ ) { // WebGL port note: Changed while to for
				e = texture2D( edgesTex, texcoord, 0.0 ).rg;
				texcoord += vec2( 2.0, 0.0 ) * resolution;
				if ( ! ( texcoord.x < end && e.g > 0.8281 && e.r == 0.0 ) ) break;
			}

			texcoord.x -= 0.25 * resolution.x;
			texcoord.x -= resolution.x;
			texcoord.x -= 2.0 * resolution.x;
			texcoord.x += resolution.x * SMAASearchLength( searchTex, e, 0.5, 0.5 );

			return texcoord.x;
		}

		float SMAASearchYUp( sampler2D edgesTex, sampler2D searchTex, vec2 texcoord, float end ) {
			vec2 e = vec2( 1.0, 0.0 );

			for ( int i = 0; i < SMAA_MAX_SEARCH_STEPS; i ++ ) { // WebGL port note: Changed while to for
				e = texture2D( edgesTex, texcoord, 0.0 ).rg;
				texcoord += vec2( 0.0, 2.0 ) * resolution; // WebGL port note: Changed sign
				if ( ! ( texcoord.y > end && e.r > 0.8281 && e.g == 0.0 ) ) break;
			}

			texcoord.y -= 0.25 * resolution.y; // WebGL port note: Changed sign
			texcoord.y -= resolution.y; // WebGL port note: Changed sign
			texcoord.y -= 2.0 * resolution.y; // WebGL port note: Changed sign
			texcoord.y += resolution.y * SMAASearchLength( searchTex, e.gr, 0.0, 0.5 ); // WebGL port note: Changed sign

			return texcoord.y;
		}

		float SMAASearchYDown( sampler2D edgesTex, sampler2D searchTex, vec2 texcoord, float end ) {
			vec2 e = vec2( 1.0, 0.0 );

			for ( int i = 0; i < SMAA_MAX_SEARCH_STEPS; i ++ ) { // WebGL port note: Changed while to for
				e = texture2D( edgesTex, texcoord, 0.0 ).rg;
				texcoord -= vec2( 0.0, 2.0 ) * resolution; // WebGL port note: Changed sign
				if ( ! ( texcoord.y < end && e.r > 0.8281 && e.g == 0.0 ) ) break;
			}

			texcoord.y += 0.25 * resolution.y; // WebGL port note: Changed sign
			texcoord.y += resolution.y; // WebGL port note: Changed sign
			texcoord.y += 2.0 * resolution.y; // WebGL port note: Changed sign
			texcoord.y -= resolution.y * SMAASearchLength( searchTex, e.gr, 0.5, 0.5 ); // WebGL port note: Changed sign

			return texcoord.y;
		}

		vec2 SMAAArea( sampler2D areaTex, vec2 dist, float e1, float e2, float offset ) {
			// Rounding prevents precision errors of bilinear filtering:
			vec2 texcoord = float( SMAA_AREATEX_MAX_DISTANCE ) * round( 4.0 * vec2( e1, e2 ) ) + dist;

			// We do a scale and bias for mapping to texel space:
			texcoord = SMAA_AREATEX_PIXEL_SIZE * texcoord + ( 0.5 * SMAA_AREATEX_PIXEL_SIZE );

			// Move to proper place, according to the subpixel offset:
			texcoord.y += SMAA_AREATEX_SUBTEX_SIZE * offset;

			return texture2D( areaTex, texcoord, 0.0 ).rg;
		}

		vec4 SMAABlendingWeightCalculationPS( vec2 texcoord, vec2 pixcoord, vec4 offset[ 3 ], sampler2D edgesTex, sampler2D areaTex, sampler2D searchTex, ivec4 subsampleIndices ) {
			vec4 weights = vec4( 0.0, 0.0, 0.0, 0.0 );

			vec2 e = texture2D( edgesTex, texcoord ).rg;

			if ( e.g > 0.0 ) { // Edge at north
				vec2 d;

				// Find the distance to the left:
				vec2 coords;
				coords.x = SMAASearchXLeft( edgesTex, searchTex, offset[ 0 ].xy, offset[ 2 ].x );
				coords.y = offset[ 1 ].y; // offset[1].y = texcoord.y - 0.25 * resolution.y (@CROSSING_OFFSET)
				d.x = coords.x;

				// Now fetch the left crossing edges, two at a time using bilinear
				// filtering. Sampling at -0.25 (see @CROSSING_OFFSET) enables to
				// discern what value each edge has:
				float e1 = texture2D( edgesTex, coords, 0.0 ).r;

				// Find the distance to the right:
				coords.x = SMAASearchXRight( edgesTex, searchTex, offset[ 0 ].zw, offset[ 2 ].y );
				d.y = coords.x;

				// We want the distances to be in pixel units (doing this here allow to
				// better interleave arithmetic and memory accesses):
				d = d / resolution.x - pixcoord.x;

				// SMAAArea below needs a sqrt, as the areas texture is compressed
				// quadratically:
				vec2 sqrt_d = sqrt( abs( d ) );

				// Fetch the right crossing edges:
				coords.y -= 1.0 * resolution.y; // WebGL port note: Added
				float e2 = SMAASampleLevelZeroOffset( edgesTex, coords, ivec2( 1, 0 ) ).r;

				// Ok, we know how this pattern looks like, now it is time for getting
				// the actual area:
				weights.rg = SMAAArea( areaTex, sqrt_d, e1, e2, float( subsampleIndices.y ) );
			}

			if ( e.r > 0.0 ) { // Edge at west
				vec2 d;

				// Find the distance to the top:
				vec2 coords;

				coords.y = SMAASearchYUp( edgesTex, searchTex, offset[ 1 ].xy, offset[ 2 ].z );
				coords.x = offset[ 0 ].x; // offset[1].x = texcoord.x - 0.25 * resolution.x;
				d.x = coords.y;

				// Fetch the top crossing edges:
				float e1 = texture2D( edgesTex, coords, 0.0 ).g;

				// Find the distance to the bottom:
				coords.y = SMAASearchYDown( edgesTex, searchTex, offset[ 1 ].zw, offset[ 2 ].w );
				d.y = coords.y;

				// We want the distances to be in pixel units:
				d = d / resolution.y - pixcoord.y;

				// SMAAArea below needs a sqrt, as the areas texture is compressed
				// quadratically:
				vec2 sqrt_d = sqrt( abs( d ) );

				// Fetch the bottom crossing edges:
				coords.y -= 1.0 * resolution.y; // WebGL port note: Added
				float e2 = SMAASampleLevelZeroOffset( edgesTex, coords, ivec2( 0, 1 ) ).g;

				// Get the area for this direction:
				weights.ba = SMAAArea( areaTex, sqrt_d, e1, e2, float( subsampleIndices.x ) );
			}

			return weights;
		}

		void main() {

			gl_FragColor = SMAABlendingWeightCalculationPS( vUv, vPixcoord, vOffset, tDiffuse, tArea, tSearch, ivec4( 0.0 ) );

		}`},Mh={name:"SMAABlendShader",uniforms:{tDiffuse:{value:null},tColor:{value:null},resolution:{value:new qe(1/1024,1/512)}},vertexShader:`

		uniform vec2 resolution;

		varying vec2 vUv;
		varying vec4 vOffset[ 2 ];

		void SMAANeighborhoodBlendingVS( vec2 texcoord ) {
			vOffset[ 0 ] = texcoord.xyxy + resolution.xyxy * vec4( -1.0, 0.0, 0.0, 1.0 ); // WebGL port note: Changed sign in W component
			vOffset[ 1 ] = texcoord.xyxy + resolution.xyxy * vec4( 1.0, 0.0, 0.0, -1.0 ); // WebGL port note: Changed sign in W component
		}

		void main() {

			vUv = uv;

			SMAANeighborhoodBlendingVS( vUv );

			gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

		}`,fragmentShader:`

		uniform sampler2D tDiffuse;
		uniform sampler2D tColor;
		uniform vec2 resolution;

		varying vec2 vUv;
		varying vec4 vOffset[ 2 ];

		vec4 SMAANeighborhoodBlendingPS( vec2 texcoord, vec4 offset[ 2 ], sampler2D colorTex, sampler2D blendTex ) {
			// Fetch the blending weights for current pixel:
			vec4 a;
			a.xz = texture2D( blendTex, texcoord ).xz;
			a.y = texture2D( blendTex, offset[ 1 ].zw ).g;
			a.w = texture2D( blendTex, offset[ 1 ].xy ).a;

			// Is there any blending weight with a value greater than 0.0?
			if ( dot(a, vec4( 1.0, 1.0, 1.0, 1.0 )) < 1e-5 ) {
				return texture2D( colorTex, texcoord, 0.0 );
			} else {
				// Up to 4 lines can be crossing a pixel (one through each edge). We
				// favor blending by choosing the line with the maximum weight for each
				// direction:
				vec2 offset;
				offset.x = a.a > a.b ? a.a : -a.b; // left vs. right
				offset.y = a.g > a.r ? -a.g : a.r; // top vs. bottom // WebGL port note: Changed signs

				// Then we go in the direction that has the maximum weight:
				if ( abs( offset.x ) > abs( offset.y )) { // horizontal vs. vertical
					offset.y = 0.0;
				} else {
					offset.x = 0.0;
				}

				// Fetch the opposite color and lerp by hand:
				vec4 C = texture2D( colorTex, texcoord, 0.0 );
				texcoord += sign( offset ) * resolution;
				vec4 Cop = texture2D( colorTex, texcoord, 0.0 );
				float s = abs( offset.x ) > abs( offset.y ) ? abs( offset.x ) : abs( offset.y );

				// WebGL port note: Added gamma correction
				C.xyz = pow(C.xyz, vec3(2.2));
				Cop.xyz = pow(Cop.xyz, vec3(2.2));
				vec4 mixed = mix(C, Cop, s);
				mixed.xyz = pow(mixed.xyz, vec3(1.0 / 2.2));

				return mixed;
			}
		}

		void main() {

			gl_FragColor = SMAANeighborhoodBlendingPS( vUv, vOffset, tColor, tDiffuse );

		}`};var bh=class extends Xn{constructor(){super(),this._edgesRT=new tn(1,1,{depthBuffer:!1,type:wn}),this._edgesRT.texture.name="SMAAPass.edges",this._weightsRT=new tn(1,1,{depthBuffer:!1,type:wn}),this._weightsRT.texture.name="SMAAPass.weights";let e=this,t=new Image;t.src=this._getAreaTexture(),t.onload=function(){e._areaTexture.needsUpdate=!0},this._areaTexture=new vn,this._areaTexture.name="SMAAPass.area",this._areaTexture.image=t,this._areaTexture.minFilter=yn,this._areaTexture.generateMipmaps=!1,this._areaTexture.flipY=!1;let n=new Image;n.src=this._getSearchTexture(),n.onload=function(){e._searchTexture.needsUpdate=!0},this._searchTexture=new vn,this._searchTexture.name="SMAAPass.search",this._searchTexture.image=n,this._searchTexture.magFilter=bn,this._searchTexture.minFilter=bn,this._searchTexture.generateMipmaps=!1,this._searchTexture.flipY=!1,this._uniformsEdges=ti.clone(Ta.uniforms),this._materialEdges=new Bt({defines:Object.assign({},Ta.defines),uniforms:this._uniformsEdges,vertexShader:Ta.vertexShader,fragmentShader:Ta.fragmentShader}),this._uniformsWeights=ti.clone(Aa.uniforms),this._uniformsWeights.tDiffuse.value=this._edgesRT.texture,this._uniformsWeights.tArea.value=this._areaTexture,this._uniformsWeights.tSearch.value=this._searchTexture,this._materialWeights=new Bt({defines:Object.assign({},Aa.defines),uniforms:this._uniformsWeights,vertexShader:Aa.vertexShader,fragmentShader:Aa.fragmentShader}),this._uniformsBlend=ti.clone(Mh.uniforms),this._uniformsBlend.tDiffuse.value=this._weightsRT.texture,this._materialBlend=new Bt({uniforms:this._uniformsBlend,vertexShader:Mh.vertexShader,fragmentShader:Mh.fragmentShader}),this._fsQuad=new ji(null)}render(e,t,n){this._uniformsEdges.tDiffuse.value=n.texture,this._fsQuad.material=this._materialEdges,e.setRenderTarget(this._edgesRT),this.clear&&e.clear(),this._fsQuad.render(e),this._fsQuad.material=this._materialWeights,e.setRenderTarget(this._weightsRT),this.clear&&e.clear(),this._fsQuad.render(e),this._uniformsBlend.tColor.value=n.texture,this._fsQuad.material=this._materialBlend,this.renderToScreen?(e.setRenderTarget(null),this._fsQuad.render(e)):(e.setRenderTarget(t),this.clear&&e.clear(),this._fsQuad.render(e))}setSize(e,t){this._edgesRT.setSize(e,t),this._weightsRT.setSize(e,t),this._materialEdges.uniforms.resolution.value.set(1/e,1/t),this._materialWeights.uniforms.resolution.value.set(1/e,1/t),this._materialBlend.uniforms.resolution.value.set(1/e,1/t)}dispose(){this._edgesRT.dispose(),this._weightsRT.dispose(),this._areaTexture.dispose(),this._searchTexture.dispose(),this._materialEdges.dispose(),this._materialWeights.dispose(),this._materialBlend.dispose(),this._fsQuad.dispose()}_getAreaTexture(){return"data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAKAAAAIwCAIAAACOVPcQAACBeklEQVR42u39W4xlWXrnh/3WWvuciIzMrKxrV8/0rWbY0+SQFKcb4owIkSIFCjY9AC1BT/LYBozRi+EX+cV+8IMsYAaCwRcBwjzMiw2jAWtgwC8WR5Q8mDFHZLNHTarZGrLJJllt1W2qKrsumZWZcTvn7L3W54e1vrXX3vuciLPPORFR1XE2EomorB0nVuz//r71re/y/1eMvb4Cb3N11xV/PP/2v4UBAwJG/7H8urx6/25/Gf8O5hypMQ0EEEQwAqLfoN/Z+97f/SW+/NvcgQk4sGBJK6H7N4PFVL+K+e0N11yNfkKvwUdwdlUAXPHHL38oa15f/i/46Ih6SuMSPmLAYAwyRKn7dfMGH97jaMFBYCJUgotIC2YAdu+LyW9vvubxAP8kAL8H/koAuOKP3+q6+xGnd5kdYCeECnGIJViwGJMAkQKfDvB3WZxjLKGh8VSCCzhwEWBpMc5/kBbjawT4HnwJfhr+pPBIu7uu+OOTo9vsmtQcniMBGkKFd4jDWMSCRUpLjJYNJkM+IRzQ+PQvIeAMTrBS2LEiaiR9b/5PuT6Ap/AcfAFO4Y3dA3DFH7/VS+M8k4baEAQfMI4QfbVDDGIRg7GKaIY52qAjTAgTvGBAPGIIghOCYAUrGFNgzA7Q3QhgCwfwAnwe5vDejgG44o/fbm1C5ZlYQvQDARPAIQGxCWBM+wWl37ZQESb4gImexGMDouhGLx1Cst0Saa4b4AqO4Hk4gxo+3DHAV/nx27p3JziPM2pVgoiia5MdEzCGULprIN7gEEeQ5IQxEBBBQnxhsDb5auGmAAYcHMA9eAAz8PBol8/xij9+C4Djlim4gJjWcwZBhCBgMIIYxGAVIkH3ZtcBuLdtRFMWsPGoY9rN+HoBji9VBYdwD2ZQg4cnO7OSq/z4rU5KKdwVbFAjNojCQzTlCLPFSxtamwh2jMUcEgg2Wm/6XgErIBhBckQtGN3CzbVacERgCnfgLswhnvqf7QyAq/z4rRZm1YglYE3affGITaZsdIe2FmMIpnOCap25I6jt2kCwCW0D1uAD9sZctNGXcQIHCkINDQgc78aCr+zjtw3BU/ijdpw3zhCwcaONwBvdeS2YZKkJNJsMPf2JKEvC28RXxxI0ASJyzQCjCEQrO4Q7sFArEzjZhaFc4cdv+/JFdKULM4px0DfUBI2hIsy06BqLhGTQEVdbfAIZXYMPesq6VoCHICzUyjwInO4Y411//LYLs6TDa9wvg2CC2rElgAnpTBziThxaL22MYhzfkghz6GAs2VHbbdM91VZu1MEEpupMMwKyVTb5ij9+u4VJG/5EgEMMmFF01cFai3isRbKbzb+YaU/MQbAm2XSMoUPAmvZzbuKYRIFApbtlrfFuUGd6vq2hXNnH78ZLh/iFhsQG3T4D1ib7k5CC6vY0DCbtrohgLEIClXiGtl10zc0CnEGIhhatLBva7NP58Tvw0qE8yWhARLQ8h4+AhQSP+I4F5xoU+VilGRJs6wnS7ruti/4KvAY/CfdgqjsMy4pf8fodQO8/gnuX3f/3xi3om1/h7THr+co3x93PP9+FBUfbNUjcjEmhcrkT+8K7ml7V10Jo05mpIEFy1NmCJWx9SIKKt+EjAL4Ez8EBVOB6havuT/rByPvHXK+9zUcfcbb254+9fydJknYnRr1oGfdaiAgpxu1Rx/Rek8KISftx3L+DfsLWAANn8Hvw0/AFeAGO9DFV3c6D+CcWbL8Dj9e7f+T1k8AZv/d7+PXWM/Z+VvdCrIvuAKO09RpEEQJM0Ci6+B4xhTWr4cZNOvhktabw0ta0rSJmqz3Yw5/AKXwenod7cAhTmBSPKf6JBdvH8IP17h95pXqw50/+BFnj88fev4NchyaK47OPhhtI8RFSvAfDSNh0Ck0p2gLxGkib5NJj/JWCr90EWQJvwBzO4AHcgztwAFN1evHPUVGwfXON+0debT1YeGON9Yy9/63X+OguiwmhIhQhD7l4sMqlG3D86Suc3qWZ4rWjI1X7u0Ytw6x3rIMeIOPDprfe2XzNgyj6PahhBjO4C3e6puDgXrdg+/5l948vF3bqwZetZ+z9Rx9zdIY5pInPK4Nk0t+l52xdK2B45Qd87nM8fsD5EfUhIcJcERw4RdqqH7Yde5V7m1vhNmtedkz6EDzUMF/2jJYWbC+4fzzA/Y+/8PPH3j9dcBAPIRP8JLXd5BpAu03aziOL3VVHZzz3CXWDPWd+SH2AnxIqQoTZpo9Ckc6HIrFbAbzNmlcg8Ag8NFDDAhbJvTBZXbC94P7t68EXfv6o+21gUtPETU7bbkLxvNKRFG2+KXzvtObonPP4rBvsgmaKj404DlshFole1Glfh02fE7bYR7dZ82oTewIBGn1Md6CG6YUF26X376oevOLzx95vhUmgblI6LBZwTCDY7vMq0op5WVXgsObOXJ+1x3qaBl9j1FeLxbhU9w1F+Wiba6s1X/TBz1LnUfuYDi4r2C69f1f14BWfP+p+W2GFKuC9phcELMYRRLur9DEZTUdEH+iEqWdaM7X4WOoPGI+ZYD2+wcQ+y+ioHUZ9dTDbArzxmi/bJI9BND0Ynd6lBdve/butBw8+f/T9D3ABa3AG8W3VPX4hBin+bj8dMMmSpp5pg7fJ6xrBFE2WQQEWnV8Qg3FbAWzYfM1rREEnmvkN2o1+acG2d/9u68GDzx91v3mAjb1zkpqT21OipPKO0b9TO5W0nTdOmAQm0TObts3aBKgwARtoPDiCT0gHgwnbArzxmtcLc08HgF1asN0C4Ms/fvD5I+7PhfqyXE/b7RbbrGyRQRT9ARZcwAUmgdoz0ehJ9Fn7QAhUjhDAQSw0bV3T3WbNa59jzmiP6GsWbGXDX2ytjy8+f9T97fiBPq9YeLdBmyuizZHaqXITnXiMUEEVcJ7K4j3BFPurtB4bixW8wTpweL8DC95szWMOqucFYGsWbGU7p3TxxxefP+r+oTVktxY0v5hbq3KiOKYnY8ddJVSBxuMMVffNbxwIOERShst73HZ78DZrHpmJmH3K6sGz0fe3UUj0eyRrSCGTTc+rjVNoGzNSv05srAxUBh8IhqChiQgVNIIBH3AVPnrsnXQZbLTm8ammv8eVXn/vWpaTem5IXRlt+U/LA21zhSb9cye6jcOfCnOwhIAYXAMVTUNV0QhVha9xjgA27ODJbLbmitt3tRN80lqG6N/khgot4ZVlOyO4WNg3OIMzhIZQpUEHieg2im6F91hB3I2tubql6BYNN9Hj5S7G0G2tahslBWKDnOiIvuAEDzakDQKDNFQT6gbn8E2y4BBubM230YIpBnDbMa+y3dx0n1S0BtuG62lCCXwcY0F72T1VRR3t2ONcsmDjbmzNt9RFs2LO2hQNyb022JisaI8rAWuw4HI3FuAIhZdOGIcdjLJvvObqlpqvWTJnnQbyi/1M9O8UxWhBs//H42I0q1Yb/XPGONzcmm+ri172mHKvZBpHkJaNJz6v9jxqiklDj3U4CA2ugpAaYMWqNXsdXbmJNd9egCnJEsphXNM+MnK3m0FCJ5S1kmJpa3DgPVbnQnPGWIDspW9ozbcO4K/9LkfaQO2KHuqlfFXSbdNzcEcwoqNEFE9zcIXu9/6n/ym/BC/C3aJLzEKPuYVlbFnfhZ8kcWxV3dbv4bKl28566wD+8C53aw49lTABp9PWbsB+knfc/Li3eVizf5vv/xmvnPKg5ihwKEwlrcHqucuVcVOxEv8aH37E3ZqpZypUulrHEtIWKUr+txHg+ojZDGlwnqmkGlzcVi1dLiNSJiHjfbRNOPwKpx9TVdTn3K05DBx4psIk4Ei8aCkJahRgffk4YnEXe07T4H2RR1u27E6wfQsBDofUgjFUFnwC2AiVtA+05J2zpiDK2Oa0c5fmAecN1iJzmpqFZxqYBCYhFTCsUNEmUnIcZ6aEA5rQVhEywG6w7HSW02XfOoBlQmjwulOFQAg66SvJblrTEX1YtJ3uG15T/BH1OfOQeuR8g/c0gdpT5fx2SKbs9EfHTKdM8A1GaJRHLVIwhcGyydZsbifAFVKl5EMKNU2Hryo+06BeTgqnxzYjThVySDikbtJPieco75lYfKAJOMEZBTjoITuWHXXZVhcUDIS2hpiXHV9Ku4u44bN5OYLDOkJo8w+xJSMbhBRHEdEs9JZUCkQrPMAvaHyLkxgkEHxiNkx/x2YB0mGsQ8EUWj/stW5YLhtS5SMu+/YBbNPDCkGTUybN8krRLBGPlZkVOA0j+a1+rkyQKWGaPHPLZOkJhioQYnVZ2hS3zVxMtgC46KuRwbJNd9nV2PHgb36F194ecf/Yeu2vAFe5nm/bRBFrnY4BauE8ERmZRFUn0k8hbftiVYSKMEme2dJCJSCGYAlNqh87bXOPdUkGy24P6d1ll21MBqqx48Fvv8ZHH8HZFY7j/uAq1xMJUFqCSUlJPmNbIiNsmwuMs/q9CMtsZsFO6SprzCS1Z7QL8xCQClEelpjTduDMsmWD8S1PT152BtvmIGvUeDA/yRn83u/x0/4qxoPHjx+PXY9pqX9bgMvh/Nz9kpP4pOe1/fYf3axUiMdHLlPpZCNjgtNFAhcHEDxTumNONhHrBduW+vOyY++70WWnPXj98eA4kOt/mj/5E05l9+O4o8ePx67HFqyC+qSSnyselqjZGaVK2TadbFLPWAQ4NBhHqDCCV7OTpo34AlSSylPtIdd2AJZlyzYQrDJ5lcWGNceD80CunPLGGzsfD+7wRb95NevJI5docQ3tgCyr5bGnyaPRlmwNsFELViOOx9loebGNq2moDOKpHLVP5al2cymWHbkfzGXL7kfRl44H9wZy33tvt+PB/Xnf93e+nh5ZlU18wCiRUa9m7kib9LYuOk+hudQNbxwm0AQqbfloimaB2lM5fChex+ylMwuTbfmXQtmWlenZljbdXTLuOxjI/fDDHY4Hjx8/Hrse0zXfPFxbUN1kKqSCCSk50m0Ajtx3ub9XHBKHXESb8iO6E+qGytF4nO0OG3SXzbJlhxBnKtKyl0NwybjvYCD30aMdjgePHz8eu56SVTBbgxJMliQ3Oauwg0QHxXE2Ez/EIReLdQj42Gzb4CLS0YJD9xUx7bsi0vJi5mUbW1QzL0h0PFk17rtiIPfJk52MB48fPx67npJJwyrBa2RCCQRTbGZSPCxTPOiND4G2pYyOQ4h4jINIJh5wFU1NFZt+IsZ59LSnDqBjZ2awbOku+yInunLcd8VA7rNnOxkPHj9+PGY9B0MWJJNozOJmlglvDMXDEozdhQWbgs/U6oBanGzLrdSNNnZFjOkmbi5bNt1lX7JLLhn3vXAg9/h4y/Hg8ePHI9dzQMEkWCgdRfYykYKnkP7D4rIujsujaKPBsB54vE2TS00ccvFY/Tth7JXeq1hz+qgVy04sAJawTsvOknHfCwdyT062HA8eP348Zj0vdoXF4pilKa2BROed+9fyw9rWRXeTFXESMOanvDZfJuJaSXouQdMdDJZtekZcLLvEeK04d8m474UDuaenW44Hjx8/Xns9YYqZpszGWB3AN/4VHw+k7WSFtJ3Qicuqb/NlVmgXWsxh570xg2UwxUw3WfO6B5nOuO8aA7lnZxuPB48fPx6znm1i4bsfcbaptF3zNT78eFPtwi1OaCNOqp1x3zUGcs/PN++AGD1+fMXrSVm2baTtPhPahbPhA71wIHd2bXzRa69nG+3CraTtPivahV/55tXWg8fyRY/9AdsY8VbSdp8V7cKrrgdfM//z6ILQFtJ2nxHtwmuoB4/kf74+gLeRtvvMaBdeSz34+vifx0YG20jbfTa0C6+tHrwe//NmOG0L8EbSdp8R7cLrrQe/996O+ai3ujQOskpTNULa7jOjXXj99eCd8lHvoFiwsbTdZ0a78PrrwTvlo966pLuRtB2fFe3Cm6oHP9kNH/W2FryxtN1nTLvwRurBO+Kj3pWXHidtx2dFu/Bm68Fb81HvykuPlrb7LGkX3mw9eGs+6h1Y8MbSdjegXcguQLjmevDpTQLMxtJ2N6NdyBZu9AbrwVvwUW+LbteULUpCdqm0HTelXbhNPe8G68Gb8lFvVfYfSNuxvrTdTWoXbozAzdaDZzfkorOj1oxVxlIMlpSIlpLrt8D4hrQL17z+c3h6hU/wv4Q/utps4+bm+6P/hIcf0JwQ5oQGPBL0eKPTYEXTW+eL/2DKn73J9BTXYANG57hz1cEMviVf/4tf5b/6C5pTQkMIWoAq7hTpOJjtAM4pxKu5vg5vXeUrtI09/Mo/5H+4z+Mp5xULh7cEm2QbRP2tFIKR7WM3fPf/jZ3SWCqLM2l4NxID5zB72HQXv3jj/8mLR5xXNA5v8EbFQEz7PpRfl1+MB/hlAN65qgDn3wTgH13hK7T59bmP+NIx1SHHU84nLOITt3iVz8mNO+lPrjGAnBFqmioNn1mTyk1ta47R6d4MrX7tjrnjYUpdUbv2rVr6YpVfsGG58AG8Ah9eyUN8CX4WfgV+G8LVWPDGb+Zd4cU584CtqSbMKxauxTg+dyn/LkVgA+IR8KHtejeFKRtTmLLpxN6mYVLjYxwXf5x2VofiZcp/lwKk4wGOpYDnoIZPdg/AAbwMfx0+ge9dgZvYjuqKe4HnGnykYo5TvJbG0Vj12JagRhwKa44H95ShkZa5RyLGGdfYvG7aw1TsF6iapPAS29mNS3NmsTQZCmgTzFwgL3upCTgtBTRwvGMAKrgLn4evwin8+afJRcff+8izUGUM63GOOuAs3tJkw7J4kyoNreqrpO6cYLQeFUd7TTpr5YOTLc9RUUogUOVJQ1GYJaFLAW0oTmKyYS46ZooP4S4EON3xQ5zC8/CX4CnM4c1PE8ApexpoYuzqlP3d4S3OJP8ZDK7cKWNaTlqmgDiiHwl1YsE41w1zT4iRTm3DBqxvOUsbMKKDa/EHxagtnta072ejc3DOIh5ojvh8l3tk1JF/AV6FU6jh3U8HwEazLgdCLYSQ+MYiAI2ltomkzttUb0gGHdSUUgsIYjTzLG3mObX4FBRaYtpDVNZrih9TgTeYOBxsEnN1gOCTM8Bsw/ieMc75w9kuAT6A+/AiHGvN/+Gn4KRkiuzpNNDYhDGFndWRpE6SVfm8U5bxnSgVV2jrg6JCKmneqey8VMFgq2+AM/i4L4RUbfSi27lNXZ7R7W9RTcq/q9fk4Xw3AMQd4I5ifAZz8FcVtm9SAom/dyN4lczJQW/kC42ZrHgcCoIf1oVMKkVItmMBi9cOeNHGLqOZk+QqQmrbc5YmYgxELUUN35z2iohstgfLIFmcMV7s4CFmI74L9+EFmGsi+tGnAOD4Yk9gIpo01Y4cA43BWGygMdr4YZekG3OBIUXXNukvJS8tqa06e+lSDCtnqqMFu6hWHXCF+WaYt64m9QBmNxi7Ioy7D+fa1yHw+FMAcPt7SysFLtoG4PXAk7JOA3aAxBRqUiAdU9Yp5lK3HLSRFtOim0sa8euEt08xvKjYjzeJ2GU7YawexrnKI9tmobInjFXCewpwriY9+RR4aaezFhMhGCppKwom0ChrgFlKzyPKkGlTW1YQrE9HJqu8hKGgMc6hVi5QRq0PZxNfrYNgE64utmRv6KKHRpxf6VDUaOvNP5jCEx5q185My/7RKz69UQu2im5k4/eownpxZxNLwiZ1AZTO2ZjWjkU9uaB2HFn6Q3u0JcsSx/qV9hTEApRzeBLDJQXxYmTnq7bdLa3+uqFrxLJ5w1TehnNHx5ECvCh2g2c3hHH5YsfdaSKddztfjQ6imKFGSyFwlLzxEGPp6r5IevVjk1AMx3wMqi1NxDVjLBiPs9tbsCkIY5we5/ML22zrCScFxnNtzsr9Wcc3CnD+pYO+4VXXiDE0oc/vQQ/fDK3oPESJMYXNmJa/DuloJZkcTpcYE8lIH8Dz8DJMiynNC86Mb2lNaaqP/+L7f2fcE/yP7/Lde8xfgSOdMxvOixZf/9p3+M4hT1+F+zApxg9XfUvYjc8qX2lfOOpK2gNRtB4flpFu9FTKCp2XJRgXnX6olp1zyYjTKJSkGmLE2NjUr1bxFM4AeAAHBUFIeSLqXR+NvH/M9fOnfHzOD2vCSyQJKzfgsCh+yi/Mmc35F2fUrw7miW33W9hBD1vpuUojFphIyvg7aTeoymDkIkeW3XLHmguMzbIAJejN6B5MDrhipE2y6SoFRO/AK/AcHHZHNIfiWrEe/C6cr3f/yOvrQKB+zMM55/GQdLDsR+ifr5Fiuu+/y+M78LzOE5dsNuXC3PYvYWd8NXvphLSkJIasrlD2/HOqQ+RjcRdjKTGWYhhVUm4yxlyiGPuMsZR7sMCHUBeTuNWA7if+ifXgc/hovftHXs/DV+Fvwe+f8shzMiMcweFgBly3//vwJfg5AN4450fn1Hd1Rm1aBLu22Dy3y3H2+OqMemkbGZ4jozcDjJf6596xOLpC0eMTHbKnxLxH27uZ/bMTGs2jOaMOY4m87CfQwF0dw53oa1k80JRuz/XgS+8fX3N9Af4qPIMfzKgCp4H5TDGe9GGeFPzSsZz80SlPTxXjgwJmC45njzgt2vbQ4b4OAdUK4/vWhO8d8v6EE8fMUsfakXbPpFJeLs2ubM/qdm/la3WP91uWhxXHjoWhyRUq2iJ/+5mA73zwIIo+LoZ/SgvIRjAd1IMvvn98PfgOvAJfhhm8scAKVWDuaRaK8aQ9f7vuPDH6Bj47ZXau7rqYJ66mTDwEDU6lLbCjCK0qTXyl5mnDoeNRxanj3FJbaksTk0faXxHxLrssgPkWB9LnA/MFleXcJozzjwsUvUG0X/QCve51qkMDXp9mtcyOy3rwBfdvVJK7D6/ACSzg3RoruIq5UDeESfEmVclDxnniU82vxMLtceD0hGZWzBNPMM/jSPne2OVatiTKUpY5vY7gc0LdUAWeWM5tH+O2I66AOWw9xT2BuyRVLGdoDHUsVRXOo/c+ZdRXvFfnxWyIV4upFLCl9eAL7h8Zv0QH8Ry8pA2cHzQpGesctVA37ZtklBTgHjyvdSeKY/RZw/kJMk0Y25cSNRWSigQtlULPTw+kzuJPeYEkXjQRpoGZobYsLF79pyd1dMRHInbgFTZqNLhDqiIsTNpoex2WLcy0/X6rHcdMMQvFSd5dWA++4P7xv89deACnmr36uGlL69bRCL6BSZsS6c0TU2TKK5gtWCzgAOOwQcurqk9j8whvziZSMLcq5hbuwBEsYjopUBkqw1yYBGpLA97SRElEmx5MCInBY5vgLk94iKqSWmhIGmkJ4Bi9m4L645J68LyY4wsFYBfUg5feP/6gWWm58IEmKQM89hq7KsZNaKtP5TxxrUZZVkNmMJtjbKrGxLNEbHPJxhqy7lAmbC32ZqeF6lTaknRWcYaFpfLUBh/rwaQycCCJmW15Kstv6jRHyJFry2C1ahkkIW0LO75s61+owxK1y3XqweX9m5YLM2DPFeOjn/iiqCKJ+yKXF8t5Yl/kNsqaSCryxPq5xWTFIaP8KSW0RYxqupaUf0RcTNSSdJZGcKYdYA6kdtrtmyBckfKXwqk0pHpUHlwWaffjNRBYFPUDWa8e3Lt/o0R0CdisKDM89cX0pvRHEfM8ca4t0s2Xx4kgo91MPQJ/0c9MQYq0co8MBh7bz1fio0UUHLR4aAIOvOmoYO6kwlEVODSSTliWtOtH6sPkrtctF9ZtJ9GIerBskvhdVS5cFNv9s1BU0AbdUgdK4FG+dRnjFmDTzniRMdZO1QhzMK355vigbdkpz9P6qjUGE5J2qAcXmwJ20cZUiAD0z+pGMx6xkzJkmEf40Hr4qZfVg2XzF9YOyoV5BjzVkUJngKf8lgNYwKECEHrCNDrWZzMlflS3yBhr/InyoUgBc/lKT4pxVrrC6g1YwcceK3BmNxZcAtz3j5EIpqguh9H6wc011YN75cKDLpFDxuwkrPQmUwW4KTbj9mZTwBwLq4aQMUZbHm1rylJ46dzR0dua2n3RYCWZsiHROeywyJGR7mXKlpryyCiouY56sFkBWEnkEB/raeh/Sw4162KeuAxMQpEkzy5alMY5wamMsWKKrtW2WpEWNnReZWONKWjrdsKZarpFjqCslq773PLmEhM448Pc3+FKr1+94vv/rfw4tEcu+lKTBe4kZSdijBrykwv9vbCMPcLQTygBjzVckSLPRVGslqdunwJ4oegtFOYb4SwxNgWLCmD7T9kVjTv5YDgpo0XBmN34Z/rEHp0sgyz7lngsrm4lvMm2Mr1zNOJYJ5cuxuQxwMGJq/TP5emlb8fsQBZviK4t8hFL+zbhtlpwaRSxQRWfeETjuauPsdGxsBVdO7nmP4xvzSoT29pRl7kGqz+k26B3Oy0YNV+SXbbQas1ctC/GarskRdFpKczVAF1ZXnLcpaMuzVe6lZ2g/1ndcvOVgRG3sdUAY1bKD6achijMPdMxV4muKVorSpiDHituH7rSTs7n/4y5DhRXo4FVBN4vO/zbAcxhENzGbHCzU/98Mcx5e7a31kWjw9FCe/zNeYyQjZsWb1uc7U33pN4Mji6hCLhivqfa9Ss6xLg031AgfesA/l99m9fgvnaF9JoE6bYKmkGNK3aPbHB96w3+DnxFm4hs0drLsk7U8kf/N/CvwQNtllna0rjq61sH8L80HAuvwH1tvBy2ChqWSCaYTaGN19sTvlfzFD6n+iKTbvtayfrfe9ueWh6GJFoxLdr7V72a5ZpvHcCPDzma0wTO4EgbLyedxstO81n57LYBOBzyfsOhUKsW1J1BB5vr/tz8RyqOFylQP9Tvst2JALsC5lsH8PyQ40DV4ANzYa4dedNiKNR1s+x2wwbR7q4/4cTxqEk4LWDebfisuo36JXLiWFjOtLrlNWh3K1rRS4xvHcDNlFnNmWBBAl5SWaL3oPOfnvbr5pdjVnEaeBJSYjuLEkyLLsWhKccadmOphZkOPgVdalj2QpSmfOsADhMWE2ZBu4+EEJI4wKTAuCoC4xwQbWXBltpxbjkXJtKxxabo9e7tyhlgb6gNlSbUpMh+l/FaqzVwewGu8BW1Zx7pTpQDJUjb8tsUTW6+GDXbMn3mLbXlXJiGdggxFAoUrtPS3wE4Nk02UZG2OOzlk7fRs7i95QCLo3E0jtrjnM7SR3uS1p4qtS2nJ5OwtQVHgOvArLBFijZUV9QtSl8dAY5d0E0hM0w3HS2DpIeB6m/A1+HfhJcGUq4sOxH+x3f5+VO+Ds9rYNI7zPXOYWPrtf8bYMx6fuOAX5jzNR0PdsuON+X1f7EERxMJJoU6GkTEWBvVolVlb5lh3tKCg6Wx1IbaMDdJ+9sUCc5KC46hKGCk3IVOS4TCqdBNfUs7Kd4iXf2RjnT/LLysJy3XDcHLh/vde3x8DoGvwgsa67vBk91G5Pe/HbOe7xwym0NXbtiuuDkGO2IJDh9oQvJ4cY4vdoqLDuoH9Zl2F/ofsekn8lkuhIlhQcffUtSjytFyp++p6NiE7Rqx/lodgKVoceEp/CP4FfjrquZaTtj2AvH5K/ywpn7M34K/SsoYDAdIN448I1/0/wveW289T1/lX5xBzc8N5IaHr0XMOQdHsIkDuJFifj20pBm5jzwUv9e2FhwRsvhAbalCIuIw3bhJihY3p6nTFFIZgiSYjfTf3aXuOjmeGn4bPoGvwl+CFzTRczBIuHBEeImHc37/lGfwZR0cXzVDOvaKfNHvwe+suZ771K/y/XcBlsoN996JpBhoE2toYxOznNEOS5TJc6Id5GEXLjrWo+LEWGNpPDU4WAwsIRROu+1vM+0oW37z/MBN9kqHnSArwPfgFJ7Cq/Ai3Ie7g7ncmI09v8sjzw9mzOAEXoIHxURueaAce5V80f/DOuuZwHM8vsMb5wBzOFWM7wymTXPAEvm4vcFpZ2ut0VZRjkiP2MlmLd6DIpbGSiHOjdnUHN90hRYmhTnmvhzp1iKDNj+b7t5hi79lWGwQ+HN9RsfFMy0FXbEwhfuczKgCbyxYwBmcFhhvo/7a44v+i3XWcwDP86PzpGQYdWh7csP5dBvZ1jNzdxC8pBGuxqSW5vw40nBpj5JhMwvOzN0RWqERHMr4Lv1kWX84xLR830G3j6yqZ1a8UstTlW+qJPOZ+sZ7xZPKTJLhiNOAFd6tk+jrTH31ncLOxid8+nzRb128HhUcru/y0Wn6iT254YPC6FtVSIMoW2sk727AhvTtrWKZTvgsmckfXYZWeNRXx/3YQ2OUxLDrbHtN11IwrgXT6c8dATDwLniYwxzO4RzuQqTKSC5gAofMZ1QBK3zQ4JWobFbcvJm87FK+6JXrKahLn54m3p+McXzzYtP8VF/QpJuh1OwieElEoI1pRxPS09FBrkq2tWCU59+HdhNtTIqKm8EBrw2RTOEDpG3IKo2Y7mFdLm3ZeVjYwVw11o/oznceMve4CgMfNym/utA/d/ILMR7gpXzRy9eDsgLcgbs8O2Va1L0zzIdwGGemTBuwROHeoMShkUc7P+ISY3KH5ZZeWqO8mFTxQYeXTNuzvvK5FGPdQfuu00DwYFY9dyhctEt+OJDdnucfpmyhzUJzfsJjr29l8S0bXBfwRS9ZT26tmMIdZucch5ZboMz3Nio3nIOsYHCGoDT4kUA9MiXEp9Xsui1S8th/kbWIrMBxDGLodWUQIWcvnXy+9M23xPiSMOiRPqM+YMXkUN3gXFrZJwXGzUaMpJfyRS9ZT0lPe8TpScuRlbMHeUmlaKDoNuy62iWNTWNFYjoxFzuJs8oR+RhRx7O4SVNSXpa0ZJQ0K1LAHDQ+D9IepkMXpcsq5EVCvClBUIzDhDoyKwDw1Lc59GbTeORivugw1IcuaEOaGWdNm+Ps5fQ7/tm0DjMegq3yM3vb5j12qUId5UZD2oxDSEWOZMSqFl/W+5oynWDa/aI04tJRQ2eTXusg86SQVu/nwSYwpW6wLjlqIzwLuxGIvoAvul0PS+ZNz0/akp/pniO/8JDnGyaCkzbhl6YcqmK/69prxPqtpx2+Km9al9sjL+rwMgHw4jE/C8/HQ3m1vBuL1fldbzd8mOueVJ92syqdEY4KJjSCde3mcRw2TA6szxedn+zwhZMps0XrqEsiUjnC1hw0TELC2Ek7uAAdzcheXv1BYLagspxpzSAoZZUsIzIq35MnFQ9DOrlNB30jq3L4pkhccKUAA8/ocvN1Rzx9QyOtERs4CVsJRK/DF71kPYrxYsGsm6RMh4cps5g1DOmM54Ly1ii0Hd3Y/BMk8VWFgBVmhqrkJCPBHAolwZaWzLR9Vb7bcWdX9NyUYE+uB2BKfuaeBUcjDljbYVY4DdtsVWvzRZdWnyUzDpjNl1Du3aloAjVJTNDpcIOVVhrHFF66lLfJL1zJr9PQ2nFJSBaKoDe+sAvLufZVHVzYh7W0h/c6AAZ+7Tvj6q9j68G/cTCS/3n1vLKHZwNi+P+pS0WkZNMBMUl+LDLuiE4omZy71r3UFMwNJV+VJ/GC5ixVUkBStsT4gGKh0Gm4Oy3qvq7Lbmq24nPdDuDR9deR11XzP4vFu3TYzfnIyiSVmgizUYGqkIXNdKTY9pgb9D2Ix5t0+NHkVzCdU03suWkkVZAoCONCn0T35gAeW38de43mf97sMOpSvj4aa1KYUm58USI7Wxxes03bAZdRzk6UtbzMaCQ6IxO0dy7X+XsjoD16hpsBeGz9dfzHj+R/Hp8nCxZRqkEDTaCKCSywjiaoMJ1TITE9eg7Jqnq8HL6gDwiZb0u0V0Rr/rmvqjxKuaLCX7ZWXTvAY+uvm3z8CP7nzVpngqrJpZKwWnCUjIviYVlirlGOzPLI3SMVyp/elvBUjjDkNhrtufFFErQ8pmdSlbK16toBHlt/HV8uHMX/vEGALkV3RJREiSlopxwdMXOZPLZ+ix+kAHpMKIk8UtE1ygtquttwxNhphrIZ1IBzjGF3IIGxGcBj6q8bHJBG8T9vdsoWrTFEuebEZuVxhhClH6P5Zo89OG9fwHNjtNQTpD0TG9PJLEYqvEY6Rlxy+ZZGfL0Aj62/bnQCXp//eeM4KzfQVJbgMQbUjlMFIm6TpcfWlZje7NBSV6IsEVmumWIbjiloUzQX9OzYdo8L1wjw2PrrpimONfmfNyzKklrgnEkSzT5QWYQW40YShyzqsRmMXbvVxKtGuYyMKaU1ugenLDm5Ily4iT14fP11Mx+xJv+zZ3MvnfdFqxU3a1W/FTB4m3Qfsyc1XUcdVhDeUDZXSFHHLQj/Y5jtC7ZqM0CXGwB4bP11i3LhOvzPGygYtiUBiwQV/4wFO0majijGsafHyRLu0yG6q35cL1rOpVxr2s5cM2jJYMCdc10Aj6q/blRpWJ//+dmm5psMl0KA2+AFRx9jMe2WbC4jQxnikd4DU8TwUjRVacgdlhmr3bpddzuJ9zXqr2xnxJfzP29RexdtjDVZqzkqa6PyvcojGrfkXiJ8SEtml/nYskicv0ivlxbqjemwUjMw5evdg8fUX9nOiC/lf94Q2i7MURk9nW1MSj5j8eAyV6y5CN2S6qbnw3vdA1Iwq+XOSCl663udN3IzLnrt+us25cI1+Z83SXQUldqQq0b5XOT17bGpLd6ssN1VMPf8c+jG8L3NeCnMdF+Ra3fRa9dft39/LuZ/3vwHoHrqGmQFafmiQw6eyzMxS05K4bL9uA+SKUQzCnSDkqOGokXyJvbgJ/BHI+qvY69//4rl20NsmK2ou2dTsyIALv/91/8n3P2Aao71WFGi8KKv1fRC5+J67Q/507/E/SOshqN5TsmYIjVt+kcjAx98iz/4SaojbIV1rexE7/C29HcYD/DX4a0rBOF5VTu7omsb11L/AWcVlcVZHSsqGuXLLp9ha8I//w3Mv+T4Ew7nTBsmgapoCrNFObIcN4pf/Ob/mrvHTGqqgAupL8qWjWPS9m/31jAe4DjA+4+uCoQoT/zOzlrNd3qd4SdphFxsUvYwGWbTWtISc3wNOWH+kHBMfc6kpmpwPgHWwqaSUG2ZWWheYOGQGaHB+eQ/kn6b3pOgLV+ODSn94wDvr8Bvb70/LLuiPPEr8OGVWfDmr45PZyccEmsVXZGe1pRNX9SU5+AVQkNTIVPCHF/jGmyDC9j4R9LfWcQvfiETmgMMUCMN1uNCakkweZsowdYobiMSlnKA93u7NzTXlSfe+SVbfnPQXmg9LpYAQxpwEtONyEyaueWM4FPjjyjG3uOaFmBTWDNgBXGEiQpsaWhnAqIijB07Dlsy3fUGeP989xbWkyf+FF2SNEtT1E0f4DYYVlxFlbaSMPIRMk/3iMU5pME2SIWJvjckciebkQuIRRyhUvkHg/iUljG5kzVog5hV7vIlCuBrmlhvgPfNHQM8lCf+FEGsYbMIBC0qC9a0uuy2wLXVbLBaP5kjHokCRxapkQyzI4QEcwgYHRZBp+XEFTqXFuNVzMtjXLJgX4gAid24Hjwc4N3dtVSe+NNiwTrzH4WVUOlDobUqr1FuAgYllc8pmzoVrELRHSIW8ViPxNy4xwjBpyR55I6J220qQTZYR4guvUICJiSpr9gFFle4RcF/OMB7BRiX8sSfhpNSO3lvEZCQfLUVTKT78Ek1LRLhWN+yLyTnp8qWUZ46b6vxdRGXfHVqx3eI75YaLa4iNNiK4NOW7wPW6lhbSOF9/M9qw8e/aoB3d156qTzxp8pXx5BKAsYSTOIIiPkp68GmTq7sZtvyzBQaRLNxIZ+paozHWoLFeExIhRBrWitHCAHrCF7/thhD8JhYz84wg93QRV88wLuLY8zF8sQ36qF1J455bOlgnELfshKVxYOXKVuKx0jaj22sczTQqPqtV/XDgpswmGTWWMSDw3ssyUunLLrVPGjYRsH5ggHeHSWiV8kT33ycFSfMgkoOK8apCye0J6VW6GOYvffgU9RWsukEi2kUV2nl4dOYUzRik9p7bcA4ggdJ53LxKcEe17B1R8eqAd7dOepV8sTXf5lhejoL85hUdhDdknPtKHFhljOT+bdq0hxbm35p2nc8+Ja1Iw+tJykgp0EWuAAZYwMVwac5KzYMslhvgHdHRrxKnvhTYcfKsxTxtTETkjHO7rr3zjoV25lAQHrqpV7bTiy2aXMmUhTBnKS91jhtR3GEoF0oLnWhWNnYgtcc4N0FxlcgT7yz3TgNIKkscx9jtV1ZKpWW+Ub1tc1eOv5ucdgpx+FJy9pgbLE7xDyXb/f+hLHVGeitHOi6A7ybo3sF8sS7w7cgdk0nJaOn3hLj3uyD0Zp5pazFIUXUpuTTU18d1EPkDoX8SkmWTnVIozEdbTcZjoqxhNHf1JrSS/AcvHjZ/SMHhL/7i5z+POsTUh/8BvNfYMTA8n+yU/MlTZxSJDRStqvEuLQKWwDctMTQogUDyQRoTQG5Kc6oQRE1yV1jCA7ri7jdZyK0sYTRjCR0Hnnd+y7nHxNgTULqw+8wj0mQKxpYvhjm9uSUxg+TTy7s2GtLUGcywhXSKZN275GsqlclX90J6bRI1aouxmgL7Q0Nen5ziM80SqMIo8cSOo+8XplT/5DHNWsSUr/6lLN/QQ3rDyzLruEW5enpf7KqZoShEduuSFOV7DLX7Ye+GmXb6/hnNNqKsVXuMDFpb9Y9eH3C6NGEzuOuI3gpMH/I6e+zDiH1fXi15t3vA1czsLws0TGEtmPEJdiiFPwlwKbgLHAFk4P6ZyPdymYYHGE0dutsChQBl2JcBFlrEkY/N5bQeXQ18gjunuMfMfsBlxJSx3niO485fwO4fGD5T/+3fPQqkneWVdwnw/3bMPkW9Wbqg+iC765Zk+xcT98ibKZc2EdgHcLoF8cSOo/Oc8fS+OyEULF4g4sJqXVcmfMfsc7A8v1/yfGXmL9I6Fn5pRwZhsPv0TxFNlAfZCvG+Oohi82UC5f/2IsJo0cTOm9YrDoKhFPEUr/LBYTUNht9zelHXDqwfPCIw4owp3mOcIQcLttWXFe3VZ/j5H3cIc0G6oPbCR+6Y2xF2EC5cGUm6wKC5tGEzhsWqw5hNidUiKX5gFWE1GXh4/Qplw4sVzOmx9QxU78g3EF6wnZlEN4FzJ1QPSLEZz1KfXC7vd8ssGdIbNUYpVx4UapyFUHzJoTOo1McSkeNn1M5MDQfs4qQuhhX5vQZFw8suwWTcyYTgioISk2YdmkhehG4PkE7w51inyAGGaU+uCXADabGzJR1fn3lwkty0asIo8cROm9Vy1g0yDxxtPvHDAmpu+PKnM8Ix1wwsGw91YJqhteaWgjYBmmQiebmSpwKKzE19hx7jkzSWOm66oPbzZ8Yj6kxVSpYjVAuvLzYMCRo3oTQecOOjjgi3NQ4l9K5/hOGhNTdcWVOTrlgYNkEXINbpCkBRyqhp+LdRB3g0OU6rMfW2HPCFFMV9nSp+uB2woepdbLBuJQyaw/ZFysXrlXwHxI0b0LovEkiOpXGA1Ijagf+KUNC6rKNa9bQnLFqYNkEnMc1uJrg2u64ELPBHpkgWbmwKpJoDhMwNbbGzAp7Yg31wS2T5rGtzit59PrKhesWG550CZpHEzpv2NGRaxlNjbMqpmEIzygJqQfjypycs2pg2cS2RY9r8HUqkqdEgKTWtWTKoRvOBPDYBltja2SO0RGjy9UHtxwRjA11ujbKF+ti5cIR9eCnxUg6owidtyoU5tK4NLji5Q3HCtiyF2IqLGYsHViOXTXOYxucDqG0HyttqYAKqYo3KTY1ekyDXRAm2AWh9JmsVh/ccg9WJ2E8YjG201sPq5ULxxX8n3XLXuMInbft2mk80rRGjCGctJ8/GFdmEQ9Ug4FlE1ll1Y7jtiraqm5Fe04VV8lvSVBL8hiPrfFVd8+7QH3Qbu2ipTVi8cvSGivc9cj8yvH11YMHdNSERtuOslM97feYFOPKzGcsI4zW0YGAbTAOaxCnxdfiYUmVWslxiIblCeAYr9VYR1gM7GmoPrilunSxxeT3DN/2eBQ9H11+nk1adn6VK71+5+Jfct4/el10/7KBZfNryUunWSCPxPECk1rdOv1WVSrQmpC+Tl46YD3ikQYcpunSQgzVB2VHFhxHVGKDgMEY5GLlQnP7FMDzw7IacAWnO6sBr12u+XanW2AO0wQ8pknnFhsL7KYIqhkEPmEXFkwaN5KQphbkUmG72wgw7WSm9RiL9QT925hkjiVIIhphFS9HKI6/8QAjlpXqg9W2C0apyaVDwKQwrwLY3j6ADR13ZyUNByQXHQu6RY09Hu6zMqXRaNZGS/KEJs0cJEe9VH1QdvBSJv9h09eiRmy0V2uJcqHcShcdvbSNg5fxkenkVprXM9rDVnX24/y9MVtncvbKY706anNl3ASll9a43UiacVquXGhvq4s2FP62NGKfQLIQYu9q1WmdMfmUrDGt8eDS0cXozH/fjmUH6Jruvm50hBDSaEU/2Ru2LEN/dl006TSc/g7tfJERxGMsgDUEr104pfWH9lQaN+M4KWQjwZbVc2rZVNHsyHal23wZtIs2JJqtIc/WLXXRFCpJkfE9jvWlfFbsNQ9pP5ZBS0zKh4R0aMFj1IjTcTnvi0Zz2rt7NdvQb2mgbju1plsH8MmbnEk7KbK0b+wC2iy3aX3szW8xeZvDwET6hWZYwqTXSSG+wMETKum0Dq/q+x62gt2ua2ppAo309TRk9TPazfV3qL9H8z7uhGqGqxNVg/FKx0HBl9OVUORn8Q8Jx9gFttGQUDr3tzcXX9xGgN0EpzN9mdZ3GATtPhL+CjxFDmkeEU6x56kqZRusLzALXVqkCN7zMEcqwjmywDQ6OhyUe0Xao1Qpyncrg6wKp9XfWDsaZplElvQ/b3sdweeghorwBDlHzgk1JmMc/wiERICVy2VJFdMjFuLQSp3S0W3+sngt2njwNgLssFGVQdJ0tu0KH4ky1LW4yrbkuaA6Iy9oz/qEMMXMMDWyIHhsAyFZc2peV9hc7kiKvfULxCl9iddfRK1f8kk9qvbdOoBtOg7ZkOZ5MsGrSHsokgLXUp9y88smniwWyuFSIRVmjplga3yD8Uij5QS1ZiM4U3Qw5QlSm2bXjFe6jzzBFtpg+/YBbLAWG7OPynNjlCw65fukGNdkJRf7yM1fOxVzbxOJVocFoYIaGwH22mIQkrvu1E2nGuebxIgW9U9TSiukPGU+Lt++c3DJPKhyhEEbXCQLUpae2exiKy6tMPe9mDRBFCEMTWrtwxN8qvuGnt6MoihKWS5NSyBhbH8StXoAz8PLOrRgLtOT/+4vcu+7vDLnqNvztOq7fmd8sMmY9Xzn1zj8Dq8+XVdu2Nv0IIySgEdQo3xVHps3Q5i3fLFsV4aiqzAiBhbgMDEd1uh8qZZ+lwhjkgokkOIv4xNJmyncdfUUzgB4oFMBtiu71Xumpz/P+cfUP+SlwFExwWW62r7b+LSPxqxn/gvMZ5z9C16t15UbNlq+jbGJtco7p8wbYlL4alSyfWdeuu0j7JA3JFNuVAwtst7F7FhWBbPFNKIUORndWtLraFLmMu7KFVDDOzqkeaiN33YAW/r76wR4XDN/yN1z7hejPau06EddkS/6XThfcz1fI/4K736fO48vlxt2PXJYFaeUkFS8U15XE3428xdtn2kc8GQlf1vkIaNRRnOMvLTWrZbElEHeLWi1o0dlKPAh1MVgbbVquPJ5+Cr8LU5/H/+I2QlHIU2ClXM9G8v7Rr7oc/hozfUUgsPnb3D+I+7WF8kNO92GY0SNvuxiE+2Bt8prVJTkzE64sfOstxuwfxUUoyk8VjcTlsqe2qITSFoSj6Epd4KsT6BZOWmtgE3hBfir8IzZDwgV4ZTZvD8VvPHERo8v+vL1DASHTz/i9OlKueHDjK5Rnx/JB1Vb1ioXdBra16dmt7dgik10yA/FwJSVY6XjA3oy4SqM2frqDPPSRMex9qs3XQtoWxMj7/Er8GWYsXgjaVz4OYumP2+9kbxvny/6kvWsEBw+fcb5bInc8APdhpOSs01tEqIkoiZjbAqKMruLbJYddHuHFRIyJcbdEdbl2sVLaySygunutBg96Y2/JjKRCdyHV+AEFtTvIpbKIXOamknYSiB6KV/0JetZITgcjjk5ZdaskBtWO86UF0ap6ozGXJk2WNiRUlCPFir66lzdm/SLSuK7EUdPz8f1z29Skq6F1fXg8+5UVR6bszncP4Tn4KUkkdJ8UFCY1zR1i8RmL/qQL3rlei4THG7OODlnKko4oI01kd3CaM08Ia18kC3GNoVaO9iDh+hWxSyTXFABXoau7Q6q9OxYg/OVEMw6jdbtSrJ9cBcewGmaZmg+bvkUnUUaGr+ZfnMH45Ivevl61hMcXsxYLFTu1hTm2zViCp7u0o5l+2PSUh9bDj6FgYypufBDhqK2+oXkiuHFHR3zfj+9PtA8oR0xnqX8qn+sx3bFODSbbF0X8EUvWQ8jBIcjo5bRmLOljDNtcqNtOe756h3l0VhKa9hDd2l1eqmsnh0MNMT/Cqnx6BInumhLT8luljzQ53RiJeA/0dxe5NK0o2fA1+GLXr6eNQWHNUOJssQaTRlGpLHKL9fD+IrQzTOMZS9fNQD4AnRNVxvTdjC+fJdcDDWQcyB00B0t9BDwTxXgaAfzDZ/DBXzRnfWMFRwuNqocOmX6OKNkY63h5n/fFcB28McVHqnXZVI27K0i4rDLNE9lDKV/rT+udVbD8dFFu2GGZ8mOt0kAXcoX3ZkIWVtw+MNf5NjR2FbivROHmhV1/pj2egv/fMGIOWTIWrV3Av8N9imV9IWml36H6cUjqEWNv9aNc+veb2sH46PRaHSuMBxvtW+twxctq0z+QsHhux8Q7rCY4Ct8lqsx7c6Sy0dl5T89rIeEuZKoVctIk1hNpfavER6yyH1Vvm3MbsUHy4ab4hWr/OZPcsRBphnaV65/ZcdYPNNwsjN/djlf9NqCw9U5ExCPcdhKxUgLSmfROpLp4WSUr8ojdwbncbvCf+a/YzRaEc6QOvXcGO256TXc5Lab9POvB+AWY7PigWYjzhifbovuunzRawsO24ZqQQAqguBtmpmPB7ysXJfyDDaV/aPGillgz1MdQg4u5MYaEtBNNHFjkRlSpd65lp4hd2AVPTfbV7FGpyIOfmNc/XVsPfg7vzaS/3nkvLL593ANLvMuRMGpQIhiF7kUEW9QDpAUbTWYBcbp4WpacHHY1aacqQyjGZS9HI3yCBT9kUZJhVOD+zUDvEH9ddR11fzPcTDQ5TlgB0KwqdXSavk9BC0pKp0WmcuowSw07VXmXC5guzSa4p0UvRw2lbDiYUx0ExJJRzWzi6Gm8cnEkfXXsdcG/M/jAJa0+bmCgdmQ9CYlNlSYZOKixmRsgiFxkrmW4l3KdFKv1DM8tk6WxPYJZhUUzcd8Kdtgrw/gkfXXDT7+avmfVak32qhtkg6NVdUS5wgkru1YzIkSduTW1FDwVWV3JQVJVuieTc0y4iDpFwc7/BvSalvKdQM8sv662cevz/+8sQVnjVAT0W2wLllw1JiMhJRxgDjCjLQsOzSFSgZqx7lAW1JW0e03yAD3asC+GD3NbQhbe+mN5GXH1F83KDOM4n/e5JIuH4NpdQARrFPBVptUNcjj4cVMcFSRTE2NpR1LEYbYMmfWpXgP9KejaPsLUhuvLCsVXznAG9dfx9SR1ud/3hZdCLHb1GMdPqRJgqDmm76mHbvOXDtiO2QPUcKo/TWkQ0i2JFXpBoo7vij1i1Lp3ADAo+qvG3V0rM//vFnnTE4hxd5Ka/Cor5YEdsLVJyKtDgVoHgtW11pWSjolPNMnrlrVj9Fv2Qn60twMwKPqr+N/wvr8z5tZcDsDrv06tkqyzESM85Ycv6XBWA2birlNCXrI6VbD2lx2L0vQO0QVTVVLH4SE67fgsfVXv8n7sz7/85Z7cMtbE6f088wSaR4kCkCm10s6pKbJhfqiUNGLq+0gLWC6eUAZFPnLjwqtKd8EwGvWX59t7iPW4X/eAN1svgRVSY990YZg06BD1ohLMtyFTI4pKTJsS9xREq9EOaPWiO2gpms7397x6nQJkbh+Fz2q/rqRROX6/M8bJrqlVW4l6JEptKeUFuMYUbtCQ7CIttpGc6MY93x1r1vgAnRXvY5cvwWPqb9uWQm+lP95QxdNMeWhOq1x0Db55C7GcUv2ZUuN6n8iKzsvOxibC//Yfs9Na8r2Rlz02vXXDT57FP/zJi66/EJSmsJKa8QxnoqW3VLQ+jZVUtJwJ8PNX1NQCwfNgdhhHD9on7PdRdrdGPF28rJr1F+3LBdeyv+8yYfLoMYet1vX4upNAjVvwOUWnlNXJXlkzk5Il6kqeoiL0C07qno+/CYBXq/+utlnsz7/Mzvy0tmI4zm4ag23PRN3t/CWryoUVJGm+5+K8RJ0V8Hc88/XHUX/HfiAq7t+BH+x6v8t438enWmdJwFA6ZINriLGKv/95f8lT9/FnyA1NMVEvQyaXuu+gz36f/DD73E4pwqpLcvm/o0Vle78n//+L/NPvoefp1pTJye6e4A/D082FERa5/opeH9zpvh13cNm19/4v/LDe5xMWTi8I0Ta0qKlK27AS/v3/r+/x/2GO9K2c7kVMonDpq7//jc5PKCxeNPpFVzaRr01wF8C4Pu76hXuX18H4LduTr79guuFD3n5BHfI+ZRFhY8w29TYhbbLi/bvBdqKE4fUgg1pBKnV3FEaCWOWyA+m3WpORZr/j+9TKJtW8yBTF2/ZEODI9/QavHkVdGFp/Pjn4Q+u5hXapsP5sOH+OXXA1LiKuqJxiMNbhTkbdJTCy4llEt6NnqRT4dhg1V3nbdrm6dYMecA1yTOL4PWTE9L5VzPFlLBCvlG58AhehnN4uHsAYinyJ+AZ/NkVvELbfOBUuOO5syBIEtiqHU1k9XeISX5bsimrkUUhnGDxourN8SgUsCZVtKyGbyGzHXdjOhsAvOAswSRyIBddRdEZWP6GZhNK/yjwew9ehBo+3jEADu7Ay2n8mDc+TS7awUHg0OMzR0LABhqLD4hJEh/BEGyBdGlSJoXYXtr+3HS4ijzVpgi0paWXtdruGTknXBz+11qT1Q2inxaTzQCO46P3lfLpyS4fou2PH/PupwZgCxNhGlj4IvUuWEsTkqMWm6i4xCSMc9N1RDQoCVcuGItJ/MRWefais+3synowi/dESgJjkilnWnBTGvRWmaw8oR15257t7CHmCf8HOn7cwI8+NQBXMBEmAa8PMRemrNCEhLGEhDQKcGZWS319BX9PFBEwGTbRBhLbDcaV3drFcDqk5kCTd2JF1Wp0HraqBx8U0wwBTnbpCadwBA/gTH/CDrcCs93LV8E0YlmmcyQRQnjBa8JESmGUfIjK/7fkaDJpmD2QptFNVJU1bbtIAjjWQizepOKptRjbzR9Kag6xZmMLLjHOtcLT3Tx9o/0EcTT1XN3E45u24AiwEypDJXihKjQxjLprEwcmRKclaDNZCVqr/V8mYWyFADbusiY5hvgFoU2vio49RgJLn5OsReRFN6tabeetiiy0V7KFHT3HyZLx491u95sn4K1QQSPKM9hNT0wMVvAWbzDSVdrKw4zRjZMyJIHkfq1VAVCDl/bUhNKlGq0zGr05+YAceXVPCttVk0oqjVwMPt+BBefx4yPtGVkUsqY3CHDPiCM5ngupUwCdbkpd8kbPrCWHhkmtIKLEetF2499eS1jZlIPGYnlcPXeM2KD9vLS0bW3ktYNqUllpKLn5ZrsxlIzxvDu5eHxzGLctkZLEY4PgSOg2IUVVcUONzUDBEpRaMoXNmUc0tFZrTZquiLyKxrSm3DvIW9Fil+AkhXu5PhEPx9mUNwqypDvZWdKlhIJQY7vn2OsnmBeOWnYZ0m1iwbbw1U60by5om47iHRV6fOgzjMf/DAZrlP40Z7syxpLK0lJ0gqaAK1c2KQKu7tabTXkLFz0sCftuwX++MyNeNn68k5Buq23YQhUh0SNTJa1ioQ0p4nUG2y0XilF1JqODqdImloPS4Bp111DEWT0jJjVv95uX9BBV7eB3bUWcu0acSVM23YZdd8R8UbQUxJ9wdu3oMuhdt929ME+mh6JXJ8di2RxbTi6TbrDquqV4aUKR2iwT6aZbyOwEXN3DUsWr8Hn4EhwNyHuXHh7/pdaUjtR7vnDh/d8c9xD/s5f501eQ1+CuDiCvGhk1AN/4Tf74RfxPwD3toLarR0zNtsnPzmS64KIRk861dMWCU8ArasG9T9H0ZBpsDGnjtAOM2+/LuIb2iIUGXNgl5ZmKD/Tw8TlaAuihaFP5yrw18v4x1898zIdP+DDAX1bM3GAMvPgRP/cJn3zCW013nrhHkrITyvYuwOUkcHuKlRSW5C6rzIdY4ppnF7J8aAJbQepgbJYBjCY9usGXDKQxq7RZfh9eg5d1UHMVATRaD/4BHK93/1iAgYZ/+jqPn8Dn4UExmWrpa3+ZOK6MvM3bjwfzxNWA2dhs8+51XHSPJiaAhGSpWevEs5xHLXcEGFXYiCONySH3fPWq93JIsBiSWvWyc3CAN+EcXoT7rCSANloPPoa31rt/5PUA/gp8Q/jDD3hyrjzlR8VkanfOvB1XPubt17vzxAfdSVbD1pzAnfgyF3ycadOTOTXhpEUoLC1HZyNGW3dtmjeXgr2r56JNmRwdNNWaQVBddd6rh4MhviEB9EFRD/7RGvePvCbwAL4Mx/D6M541hHO4D3e7g6PafdcZVw689z7NGTwo5om7A8sPhccT6qKcl9NJl9aM/9kX+e59Hh1yPqGuCCZxuITcsmNaJ5F7d0q6J3H48TO1/+M57085q2icdu2U+W36Ldllz9Agiv4YGljoEN908EzvDOrBF98/vtJwCC/BF2AG75xxEmjmMIcjxbjoaxqOK3/4hPOZzhMPBpYPG44CM0dTVm1LjLtUWWVz1Bcf8tEx0zs8O2A2YVHRxKYOiy/aOVoAaMu0i7ubu43njjmd4ibMHU1sIDHaQNKrZND/FZYdk54oCXetjq7E7IVl9eAL7t+oHnwXXtLx44czzoRFHBztYVwtH1d+NOMkupZ5MTM+gUmq90X+Bh9zjRlmaQ+m7YMqUL/veemcecAtOJ0yq1JnVlN27di2E0+Klp1tAJ4KRw1eMI7aJjsO3R8kPSI3fUFXnIOfdQe86sIIVtWDL7h//Ok6vj8vwDk08NEcI8zz7OhBy+WwalzZeZ4+0XniRfst9pAJqQHDGLzVQ2pheZnnv1OWhwO43/AgcvAEXEVVpa4db9sGvNK8wjaENHkfFQ4Ci5i7dqnQlPoLQrHXZDvO3BIXZbJOBrOaEbML6sFL798I4FhKihjHMsPjBUZYCMFr6nvaArxqXPn4lCa+cHfSa2cP27g3Z3ziYTRrcbQNGLQmGF3F3cBdzzzX7AILx0IB9rbwn9kx2G1FW3Inic+ZLIsVvKR8Zwfj0l1fkqo8LWY1M3IX14OX3r9RKTIO+d9XzAI8qRPGPn/4NC2n6o4rN8XJ82TOIvuVA8zLKUHRFgBCetlDZlqR1gLKjS39xoE7Bt8UvA6BxuEDjU3tFsEijgA+615tmZkXKqiEENrh41iLDDZNq4pKTWR3LZfnos81LOuNa15cD956vLMsJd1rqYp51gDUQqMYm2XsxnUhD2jg1DM7SeuJxxgrmpfISSXVIJIS5qJJSvJPEQ49DQTVIbYWJ9QWa/E2+c/oPK1drmC7WSfJRNKBO5Yjvcp7Gc3dmmI/Xh1kDTEuiSnWqQf37h+fTMhGnDf6dsS8SQfQWlqqwXXGlc/PEZ/SC5mtzIV0nAshlQdM/LvUtYutrEZ/Y+EAFtq1k28zQhOwLr1AIeANzhF8t9qzTdZf2qRKO6MWE9ohBYwibbOmrFtNmg3mcS+tB28xv2uKd/agYCvOP+GkSc+0lr7RXzyufL7QbkUpjLjEWFLqOIkAGu2B0tNlO9Eau2W1qcOUvVRgKzypKIQZ5KI3q0MLzqTNRYqiZOqmtqloIRlmkBHVpHmRYV6/HixbO6UC47KOFJnoMrVyr7wYz+SlW6GUaghYbY1I6kkxA2W1fSJokUdSh2LQ1GAimRGm0MT+uu57H5l7QgOWxERpO9moLRPgTtquWCfFlGlIjQaRly9odmzMOWY+IBO5tB4sW/0+VWGUh32qYk79EidWKrjWuiLpiVNGFWFRJVktyeXWmbgBBzVl8anPuXyNJlBJOlKLTgAbi/EYHVHxWiDaVR06GnHQNpJcWcK2jJtiCfG2sEHLzuI66sGrMK47nPIInPnu799935aOK2cvmvubrE38ZzZjrELCmXM2hM7UcpXD2oC3+ECVp7xtIuxptJ0jUr3sBmBS47TVxlvJ1Sqb/E0uLdvLj0lLr29ypdd/eMX3f6lrxGlKwKQxEGvw0qHbkbwrF3uHKwVENbIV2wZ13kNEF6zD+x24aLNMfDTCbDPnEikZFyTNttxWBXDaBuM8KtI2rmaMdUY7cXcUPstqTGvBGSrFWIpNMfbdea990bvAOC1YX0qbc6smDS1mPxSJoW4fwEXvjMmhlijDRq6qale6aJEuFGoppYDoBELQzLBuh/mZNx7jkinv0EtnUp50lO9hbNK57lZaMAWuWR5Yo9/kYwcYI0t4gWM47Umnl3YmpeBPqSyNp3K7s2DSAS/39KRuEN2bS4xvowV3dFRMx/VFcp2Yp8w2nTO9hCXtHG1kF1L4KlrJr2wKfyq77R7MKpFKzWlY9UkhYxyHWW6nBWPaudvEAl3CGcNpSXPZ6R9BbBtIl6cHL3gIBi+42CYXqCx1gfGWe7Ap0h3luyXdt1MKy4YUT9xSF01G16YEdWsouW9mgDHd3veyA97H+Ya47ZmEbqMY72oPztCGvK0onL44AvgC49saZKkWRz4veWljE1FHjbRJaWv6ZKKtl875h4CziFCZhG5rx7tefsl0aRT1bMHZjm8dwL/6u7wCRysaQblQoG5yAQN5zpatMNY/+yf8z+GLcH/Qn0iX2W2oEfXP4GvwQHuIL9AYGnaO3zqAX6946nkgqZNnUhx43DIdQtMFeOPrgy/y3Yd85HlJWwjLFkU3kFwq28xPnuPhMWeS+tDLV9Otllq7pQCf3uXJDN9wFDiUTgefHaiYbdfi3b3u8+iY6TnzhgehI1LTe8lcd7s1wJSzKbahCRxKKztTLXstGAiu3a6rPuQs5pk9TWAan5f0BZmGf7Ylxzzk/A7PAs4QPPPAHeFQ2hbFHszlgZuKZsJcUmbDC40sEU403cEjczstOEypa+YxevL4QBC8oRYqWdK6b7sK25tfE+oDZgtOQ2Jg8T41HGcBE6fTWHn4JtHcu9S7uYgU5KSCkl/mcnq+5/YBXOEr6lCUCwOTOM1taOI8mSxx1NsCXBEmLKbMAg5MkwbLmpBaFOPrNSlO2HnLiEqW3tHEwd8AeiQLmn+2gxjC3k6AxREqvKcJbTEzlpLiw4rNZK6oJdidbMMGX9FULKr0AkW+2qDEPBNNm5QAt2Ik2nftNWHetubosHLo2nG4vQA7GkcVCgVCgaDixHqo9UUn1A6OshapaNR/LPRYFV8siT1cCtJE0k/3WtaNSuUZYKPnsVIW0xXWnMUxq5+En4Kvw/MqQmVXnAXj9Z+9zM98zM/Agy7F/qqj2Nh67b8HjFnPP3iBn/tkpdzwEJX/whIcQUXOaikeliCRGUk7tiwF0rItwMEhjkZ309hikFoRAmLTpEXWuHS6y+am/KB/fM50aLEhGnSMwkpxzOov4H0AvgovwJ1iGzDLtJn/9BU+fAINfwUe6FHSLhu83viV/+/HrOePX+STT2B9uWGbrMHHLldRBlhS/CJQmcRxJFqZica01XixAZsYiH1uolZxLrR/SgxVIJjkpQP4PE9sE59LKLr7kltSBogS5tyszzH8Fvw8/AS8rNOg0xUS9fIaHwb+6et8Q/gyvKRjf5OusOzGx8evA/BP4IP11uN/grca5O0lcsPLJ5YjwI4QkJBOHa0WdMZYGxPbh2W2nR9v3WxEWqgp/G3+6VZbRLSAAZ3BhdhAaUL33VUSw9yjEsvbaQ9u4A/gGXwZXoEHOuU1GSj2chf+Mo+f8IcfcAxfIKVmyunRbYQVnoevwgfw3TXXcw++xNuP4fhyueEUNttEduRVaDttddoP0eSxLe2LENk6itYxlrxBNBYrNNKSQmeaLcm9c8UsaB5WyO6675yyQIAWSDpBVoA/gxmcwEvwoDv0m58UE7gHn+fJOa8/Ywan8EKRfjsopF83eCglX/Sfr7OeaRoQfvt1CGvIDccH5BCvw1sWIzRGC/66t0VTcLZQZtm6PlAasbOJ9iwWtUo7biktTSIPxnR24jxP1ZKaqq+2RcXM9OrBAm/AAs7hDJ5bNmGb+KIfwCs8a3jnjBrOFeMjHSCdbKr+2uOLfnOd9eiA8Hvvwwq54VbP2OqwkB48Ytc4YEOiH2vTXqodabfWEOzso4qxdbqD5L6tbtNPECqbhnA708DZH4QOJUXqScmUlks7Ot6FBuZw3n2mEbaUX7kDzxHOOQk8nKWMzAzu6ZZ8sOFw4RK+6PcuXo9tB4SbMz58ApfKDXf3szjNIIbGpD5TKTRxGkEMLjLl+K3wlWXBsCUxIDU+jbOiysESqAy1MGUJpXgwbTWzNOVEziIXZrJ+VIztl1PUBxTSo0dwn2bOmfDRPD3TRTGlfbCJvO9KvuhL1hMHhB9wPuPRLGHcdOWG2xc0U+5bQtAJT0nRTewXL1pgk2+rZAdeWmz3jxAqfNQQdzTlbF8uJ5ecEIWvTkevAHpwz7w78QujlD/Lr491bD8/1vhM2yrUQRrWXNQY4fGilfctMWYjL72UL/qS9eiA8EmN88nbNdour+PBbbAjOjIa4iBhfFg6rxeKdEGcL6p3EWR1Qq2Qkhs2DrnkRnmN9tG2EAqmgPw6hoL7Oza7B+3SCrR9tRftko+Lsf2F/mkTndN2LmzuMcKTuj/mX2+4Va3ki16+nnJY+S7MefpkidxwnV+4wkXH8TKnX0tsYzYp29DOOoSW1nf7nTh2akYiWmcJOuTidSaqESrTYpwjJJNVGQr+rLI7WsqerHW6Kp/oM2pKuV7T1QY9gjqlZp41/WfKpl56FV/0kvXQFRyeQ83xaTu5E8p5dNP3dUF34ihyI3GSpeCsywSh22ZJdWto9winhqifb7VRvgktxp13vyjrS0EjvrRfZ62uyqddSWaWYlwTPAtJZ2oZ3j/Sgi/mi+6vpzesfAcWNA0n8xVyw90GVFGuZjTXEQy+6GfLGLMLL523f5E0OmxVjDoOuRiH91RKU+vtoCtH7TgmvBLvtFXWLW15H9GTdVw8ow4IlRLeHECN9ym1e9K0I+Cbnhgv4Yu+aD2HaQJ80XDqOzSGAV4+4yCqBxrsJAX6ZTIoX36QnvzhhzzMfFW2dZVLOJfo0zbce5OvwXMFaZ81mOnlTVXpDZsQNuoYWveketKb5+6JOOsgX+NTm7H49fUTlx+WLuWL7qxnOFh4BxpmJx0p2gDzA/BUARuS6phR+pUsY7MMboAHx5xNsSVfVZcYSwqCKrqon7zM+8ecCkeS4nm3rINuaWvVNnMRI1IRpxTqx8PZUZ0Br/UEduo3B3hNvmgZfs9gQPj8vIOxd2kndir3awvJ6BLvoUuOfFWNYB0LR1OQJoUySKb9IlOBx74q1+ADC2G6rOdmFdJcD8BkfualA+BdjOOzP9uUhGUEX/TwhZsUduwRr8wNuXKurCixLBgpQI0mDbJr9dIqUuV+92ngkJZ7xduCk2yZKbfWrH1VBiTg9VdzsgRjW3CVXCvAwDd+c1z9dWw9+B+8MJL/eY15ZQ/HqvTwVdsZn5WQsgRRnMaWaecu3jFvMBEmgg+FJFZsnSl0zjB9OqPYaBD7qmoVyImFvzi41usesV0julaAR9dfR15Xzv9sEruRDyk1nb+QaLU67T885GTls6YgcY+UiMa25M/pwGrbCfzkvR3e0jjtuaFtnwuagHTSb5y7boBH119HXhvwP487jJLsLJ4XnUkHX5sLbS61dpiAXRoZSCrFJ+EjpeU3puVfitngYNo6PJrAigKktmwjyQdZpfq30mmtulaAx9Zfx15Xzv+cyeuiBFUs9zq8Kq+XB9a4PVvph3GV4E3y8HENJrN55H1X2p8VyqSKwVusJDKzXOZzplWdzBUFK9e+B4+uv468xvI/b5xtSAkBHQaPvtqWzllVvEOxPbuiE6+j2pvjcKsbvI7txnRErgfH7LdXqjq0IokKzga14GzQ23SSbCQvO6r+Or7SMIr/efOkkqSdMnj9mBx2DRsiY29Uj6+qK9ZrssCKaptR6HKURdwUYeUWA2kPzVKQO8ku2nU3Anhs/XWkBx3F/7wJtCTTTIKftthue1ty9xvNYLY/zo5KSbIuKbXpbEdSyeRyYdAIwKY2neyoc3+k1XUaufYga3T9daMUx/r8z1s10ITknIO0kuoMt+TB8jK0lpayqqjsJ2qtXAYwBU932zinimgmd6mTRDnQfr88q36NAI+tv24E8Pr8zxtasBqx0+xHH9HhlrwsxxNUfKOHQaZBITNf0uccj8GXiVmXAuPEAKSdN/4GLHhs/XWj92dN/uetNuBMnVR+XWDc25JLjo5Mg5IZIq226tmCsip2zZliL213YrTlL2hcFjpCduyim3M7/eB16q/blQsv5X/esDRbtJeabLIosWy3ycavwLhtxdWzbMmHiBTiVjJo6lCLjXZsi7p9PEPnsq6X6wd4bP11i0rD5fzPm/0A6brrIsllenZs0lCJlU4abakR59enZKrKe3BZihbTxlyZ2zl1+g0wvgmA166/bhwDrcn/7Ddz0eWZuJvfSESug6NzZsox3Z04FIxz0mUjMwVOOVTq1CQ0AhdbBGVdjG/CgsfUX7esJl3K/7ytWHRv683praW/8iDOCqWLLhpljDY1ZpzK75QiaZoOTpLKl60auHS/97oBXrv+umU9+FL+5+NtLFgjqVLCdbmj7pY5zPCPLOHNCwXGOcLquOhi8CmCWvbcuO73XmMUPab+ug3A6/A/78Bwe0bcS2+tgHn4J5pyS2WbOck0F51Vq3LcjhLvZ67p1ABbaL2H67bg78BfjKi/jr3+T/ABV3ilLmNXTI2SpvxWBtt6/Z//D0z/FXaGbSBgylzlsEGp+5//xrd4/ae4d8DUUjlslfIYS3t06HZpvfQtvv0N7AHWqtjP2pW08QD/FLy//da38vo8PNlKHf5y37Dxdfe/oj4kVIgFq3koLReSR76W/bx//n9k8jonZxzWTANVwEniDsg87sOSd/z7//PvMp3jQiptGVWFX2caezzAXwfgtzYUvbr0iozs32c3Uge7varH+CNE6cvEYmzbPZ9hMaYDdjK4V2iecf6EcEbdUDVUARda2KzO/JtCuDbNQB/iTeL0EG1JSO1jbXS+nLxtPMDPw1fh5+EPrgSEKE/8Gry5A73ui87AmxwdatyMEBCPNOCSKUeRZ2P6Myb5MRvgCHmA9ywsMifU+AYXcB6Xa5GibUC5TSyerxyh0j6QgLVpdyhfArRTTLqQjwe4HOD9s92D4Ap54odXAPBWLAwB02igG5Kkc+piN4lvODIFGAZgT+EO4Si1s7fjSR7vcQETUkRm9O+MXyo9OYhfe4xt9STQ2pcZRLayCV90b4D3jR0DYAfyxJ+eywg2IL7NTMXna7S/RpQ63JhWEM8U41ZyQGjwsVS0QBrEKLu8xwZsbi4wLcCT+OGidPIOCe1PiSc9Qt+go+vYqB7cG+B9d8cAD+WJPz0Am2gxXgU9IneOqDpAAXOsOltVuMzpdakJXrdPCzXiNVUpCeOos5cxnpQT39G+XVLhs1osQVvJKPZyNq8HDwd4d7pNDuWJPxVX7MSzqUDU6gfadKiNlUFTzLeFHHDlzO4kpa7aiKhBPGKwOqxsBAmYkOIpipyXcQSPlRTf+Tii0U3EJGaZsDER2qoB3h2hu0qe+NNwUooYU8y5mILbJe6OuX+2FTKy7bieTDAemaQyQ0CPthljSWO+xmFDIYiESjM5xKd6Ik5lvLq5GrQ3aCMLvmCA9wowLuWJb9xF59hVVP6O0CrBi3ZjZSNOvRy+I6klNVRJYRBaEzdN+imiUXQ8iVF8fsp+W4JXw7WISW7fDh7lptWkCwZ4d7QTXyBPfJMYK7SijjFppGnlIVJBJBYj7eUwtiP1IBXGI1XCsjNpbjENVpSAJ2hq2LTywEly3hUYazt31J8w2+aiLx3g3fohXixPfOMYm6zCGs9LVo9MoW3MCJE7R5u/WsOIjrqBoHUO0bJE9vxBpbhsd3+Nb4/vtPCZ4oZYCitNeYuC/8UDvDvy0qvkiW/cgqNqRyzqSZa/s0mqNGjtKOoTm14zZpUauiQgVfqtQiZjq7Q27JNaSK5ExRcrGCXO1FJYh6jR6CFqK7bZdQZ4t8g0rSlPfP1RdBtqaa9diqtzJkQ9duSryi2brQXbxDwbRUpFMBHjRj8+Nt7GDKgvph9okW7LX47gu0SpGnnFQ1S1lYldOsC7hYteR574ZuKs7Ei1lBsfdz7IZoxzzCVmmVqaSySzQbBVAWDek+N4jh9E/4VqZrJjPwiv9BC1XcvOWgO8275CVyBPvAtTVlDJfZkaZGU7NpqBogAj/xEHkeAuJihWYCxGN6e8+9JtSegFXF1TrhhLGP1fak3pebgPz192/8gB4d/6WT7+GdYnpH7hH/DJzzFiYPn/vjW0SgNpTNuPIZoAEZv8tlGw4+RLxy+ZjnKa5NdFoC7UaW0aduoYse6+bXg1DLg6UfRYwmhGEjqPvF75U558SANrElK/+MdpXvmqBpaXOa/MTZaa1DOcSiLaw9j0NNNst3c+63c7EKTpkvKHzu6bPbP0RkuHAVcbRY8ijP46MIbQeeT1mhA+5PV/inyDdQipf8LTvMXbwvoDy7IruDNVZKTfV4CTSRUYdybUCnGU7KUTDxLgCknqUm5aAW6/1p6eMsOYsphLzsHrE0Y/P5bQedx1F/4yPHnMB3/IOoTU9+BL8PhtjuFKBpZXnYNJxTuv+2XqolKR2UQgHhS5novuxVySJhBNRF3SoKK1XZbbXjVwWNyOjlqWJjrWJIy+P5bQedyldNScP+HZ61xKSK3jyrz+NiHG1hcOLL/+P+PDF2gOkekKGiNWKgJ+8Z/x8Iv4DdQHzcpZyF4v19I27w9/yPGDFQvmEpKtqv/TLiWMfn4sofMm9eAH8Ao0zzh7h4sJqYtxZd5/D7hkYPneDzl5idlzNHcIB0jVlQ+8ULzw/nc5/ojzl2juE0apD7LRnJxe04dMz2iOCFNtGFpTuXA5AhcTRo8mdN4kz30nVjEC4YTZQy4gpC7GlTlrePKhGsKKgeXpCYeO0MAd/GH7yKQUlXPLOasOH3FnSphjHuDvEu4gB8g66oNbtr6eMbFIA4fIBJkgayoXriw2XEDQPJrQeROAlY6aeYOcMf+IVYTU3XFlZufMHinGywaW3YLpObVBAsbjF4QJMsVUSayjk4voPsHJOQfPWDhCgDnmDl6XIRerD24HsGtw86RMHOLvVSHrKBdeVE26gKB5NKHzaIwLOmrqBWJYZDLhASG16c0Tn+CdRhWDgWXnqRZUTnPIHuMJTfLVpkoYy5CzylHVTGZMTwkGAo2HBlkQplrJX6U+uF1wZz2uwS1SQ12IqWaPuO4baZaEFBdukksJmkcTOm+YJSvoqPFzxFA/YUhIvWxcmSdPWTWwbAKVp6rxTtPFUZfKIwpzm4IoMfaYQLWgmlG5FME2gdBgm+J7J+rtS/XBbaVLsR7bpPQnpMFlo2doWaVceHk9+MkyguZNCJ1He+kuHTWyQAzNM5YSUg/GlTk9ZunAsg1qELVOhUSAK0LABIJHLKbqaEbHZLL1VA3VgqoiOKXYiS+HRyaEKgsfIqX64HYWbLRXy/qWoylIV9gudL1OWBNgBgTNmxA6b4txDT4gi3Ri7xFSLxtXpmmYnzAcWDZgY8d503LFogz5sbonDgkKcxGsWsE1OI+rcQtlgBBCSOKD1mtqYpIU8cTvBmAT0yZe+zUzeY92fYjTtGipXLhuR0ePoHk0ofNWBX+lo8Z7pAZDk8mEw5L7dVyZZoE/pTewbI6SNbiAL5xeygW4xPRuLCGbhcO4RIeTMFYHEJkYyEO9HmJfXMDEj/LaH781wHHZEtqSQ/69UnGpzH7LKIAZEDSPJnTesJTUa+rwTepI9dLJEawYV+ZkRn9g+QirD8vF8Mq0jFQ29js6kCS3E1+jZIhgPNanHdHFqFvPJLHqFwQqbIA4jhDxcNsOCCQLDomaL/dr5lyJaJU6FxPFjO3JOh3kVMcROo8u+C+jo05GjMF3P3/FuDLn5x2M04xXULPwaS6hBYki+MrMdZJSgPHlcB7nCR5bJ9Kr5ACUn9jk5kivdd8tk95SOGrtqu9lr2IhK65ZtEl7ZKrp7DrqwZfRUSN1el7+7NJxZbywOC8neNKTch5vsTEMNsoCCqHBCqIPRjIPkm0BjvFODGtto99rCl+d3wmHkW0FPdpZtC7MMcVtGFQjJLX5bdQ2+x9ypdc313uj8xlsrfuLgWXz1cRhZvJYX0iNVBRcVcmCXZs6aEf3RQF2WI/TcCbKmGU3IOoDJGDdDub0+hYckt6PlGu2BcxmhbTdj/klhccLGJMcqRjMJP1jW2ETqLSWJ/29MAoORluJ+6LPffBZbi5gqi5h6catQpmOT7/OFf5UorRpLzCqcMltBLhwd1are3kztrSzXO0LUbXRQcdLh/RdSZ+swRm819REDrtqzC4es6Gw4JCKlSnjYVpo0xeq33PrADbFLL3RuCmObVmPN+24kfa+AojDuM4umKe2QwCf6EN906HwjujaitDs5o0s1y+k3lgbT2W2i7FJdnwbLXhJUBq/9liTctSmFC/0OqUinb0QddTWamtjbHRFuWJJ6NpqZ8vO3fZJ37Db+2GkaPYLGHs7XTTdiFQJ68SkVJFVmY6McR5UycflNCsccHFaV9FNbR4NttLxw4pQ7wJd066Z0ohVbzihaxHVExd/ay04oxUKWt+AsdiQ9OUyZ2krzN19IZIwafSTFgIBnMV73ADj7V/K8u1MaY2sJp2HWm0f41tqwajEvdHWOJs510MaAqN4aoSiPCXtN2KSi46dUxHdaMquar82O1x5jqhDGvqmoE9LfxcY3zqA7/x3HA67r9ZG4O6Cuxu12/+TP+eLP+I+HErqDDCDVmBDO4larujNe7x8om2rMug0MX0rL1+IWwdwfR+p1TNTyNmVJ85ljWzbWuGv8/C7HD/izjkHNZNYlhZcUOKVzKFUxsxxN/kax+8zPWPSFKw80rJr9Tizyj3o1gEsdwgWGoxPezDdZ1TSENE1dLdNvuKL+I84nxKesZgxXVA1VA1OcL49dFlpFV5yJMhzyCmNQ+a4BqusPJ2bB+xo8V9u3x48VVIEPS/mc3DvAbXyoYr6VgDfh5do5hhHOCXMqBZUPhWYbWZECwVJljLgMUWOCB4MUuMaxGNUQDVI50TQ+S3kFgIcu2qKkNSHVoM0SHsgoZxP2d5HH8B9woOk4x5bPkKtAHucZsdykjxuIpbUrSILgrT8G7G5oCW+K0990o7E3T6AdW4TilH5kDjds+H64kS0mz24grtwlzDHBJqI8YJQExotPvoC4JBq0lEjjQkyBZ8oH2LnRsQ4Hu1QsgDTJbO8fQDnllitkxuVskoiKbRF9VwzMDvxHAdwB7mD9yCplhHFEyUWHx3WtwCbSMMTCUCcEmSGlg4gTXkHpZXWQ7kpznK3EmCHiXInqndkQjunG5kxTKEeGye7jWz9cyMR2mGiFQ15ENRBTbCp+Gh86vAyASdgmJq2MC6hoADQ3GosP0QHbnMHjyBQvQqfhy/BUbeHd5WY/G/9LK/8Ka8Jd7UFeNWEZvzPb458Dn8DGLOe3/wGL/4xP+HXlRt+M1PE2iLhR8t+lfgxsuh7AfO2AOf+owWhSZRYQbd622hbpKWKuU+XuvNzP0OseRDa+mObgDHJUSc/pKx31QdKffQ5OIJpt8GWjlgTwMc/w5MPCR/yl1XC2a2Yut54SvOtMev55Of45BOat9aWG27p2ZVORRvnEk1hqWMVUmqa7S2YtvlIpspuF1pt0syuZS2NV14mUidCSfzQzg+KqvIYCMljIx2YK2AO34fX4GWdu5xcIAb8MzTw+j/lyWM+Dw/gjs4GD6ehNgA48kX/AI7XXM/XAN4WHr+9ntywqoCakCqmKP0rmQrJJEErG2Upg1JObr01lKQy4jskWalKYfJ/EDLMpjNSHFEUAde2fltaDgmrNaWQ9+AAb8I5vKjz3L1n1LriB/BXkG/wwR9y/oRX4LlioHA4LzP2inzRx/DWmutRweFjeP3tNeSGlaE1Fde0OS11yOpmbIp2u/jF1n2RRZviJM0yBT3IZl2HWImKjQOxIyeU325b/qWyU9Moj1o07tS0G7qJDoGHg5m8yeCxMoEH8GU45tnrNM84D2l297DQ9t1YP7jki/7RmutRweEA77/HWXOh3HCxkRgldDQkAjNTMl2Iloc1qN5JfJeeTlyTRzxURTdn1Ixv2uKjs12AbdEWlBtmVdk2k7FFwj07PCZ9XAwW3dG+8xKzNFr4EnwBZpy9Qzhh3jDXebBpYcpuo4fQ44u+fD1dweEnHzI7v0xuuOALRUV8rXpFyfSTQYkhd7IHm07jpyhlkCmI0ALYqPTpUxXS+z4jgDj1Pflvmz5ecuItpIBxyTHpSTGWd9g1ApfD/bvwUhL4nT1EzqgX7cxfCcNmb3mPL/qi9SwTHJ49oj5ZLjccbTG3pRmlYi6JCG0mQrAt1+i2UXTZ2dv9IlQpN5naMYtviaXlTrFpoMsl3bOAFEa8sqPj2WCMrx3Yjx99qFwO59Aw/wgx+HlqNz8oZvA3exRDvuhL1jMQHPaOJ0+XyA3fp1OfM3qObEVdhxjvynxNMXQV4+GJyvOEFqeQBaIbbO7i63rpxCltdZShPFxkjM2FPVkn3TG+Rp9pO3l2RzFegGfxGDHIAh8SteR0C4HopXzRF61nheDw6TFN05Ebvq8M3VKKpGjjO6r7nhudTEGMtYM92HTDaR1FDMXJ1eThsbKfywyoWwrzRSXkc51flG3vIid62h29bIcFbTGhfV+faaB+ohj7dPN0C2e2lC96+XouFByen9AsunLDJZ9z7NExiUc0OuoYW6UZkIyx2YUR2z6/TiRjyKMx5GbbjLHvHuf7YmtKghf34LJfx63Yg8vrvN2zC7lY0x0tvKezo4HmGYDU+Gab6dFL+KI761lDcNifcjLrrr9LWZJctG1FfU1uwhoQE22ObjdfkSzY63CbU5hzs21WeTddH2BaL11Gi7lVdlxP1nkxqhnKhVY6knS3EPgVGg1JpN5cP/hivujOelhXcPj8HC/LyI6MkteVjlolBdMmF3a3DbsuAYhL44dxzthWSN065xxUd55Lmf0wRbOYOqH09/o9WbO2VtFdaMb4qBgtFJoT1SqoN8wPXMoXLb3p1PUEhxfnnLzGzBI0Ku7FxrKsNJj/8bn/H8fPIVOd3rfrklUB/DOeO+nkghgSPzrlPxluCMtOnDL4Yml6dK1r3vsgMxgtPOrMFUZbEUbTdIzii5beq72G4PD0DKnwjmBULUVFmy8t+k7fZ3pKc0Q4UC6jpVRqS9Umv8bxw35flZVOU1X7qkjnhZlsMbk24qQ6Hz7QcuL6sDC0iHHki96Uh2UdvmgZnjIvExy2TeJdMDZNSbdZyAHe/Yd1xsQhHiKzjh7GxQ4yqMPaywPkjMamvqrYpmO7Knad+ZQC5msCuAPWUoxrxVhrGv7a+KLXFhyONdTMrZ7ke23qiO40ZJUyzgYyX5XyL0mV7NiUzEs9mjtbMN0dERqwyAJpigad0B3/zRV7s4PIfXSu6YV/MK7+OrYe/JvfGMn/PHJe2fyUdtnFrKRNpXV0Y2559aWPt/G4BlvjTMtXlVIWCnNyA3YQBDmYIodFz41PvXPSa6rq9lWZawZ4dP115HXV/M/tnFkkrBOdzg6aP4pID+MZnTJ1SuuB6iZlyiox4HT2y3YBtkUKWooacBQUDTpjwaDt5poBHl1/HXltwP887lKKXxNUEyPqpGTyA699UqY/lt9yGdlUKra0fFWS+36iylVWrAyd7Uw0CZM0z7xKTOduznLIjG2Hx8cDPLb+OvK6Bv7n1DYci4CxUuRxrjBc0bb4vD3rN5Zz36ntLb83eVJIB8LiIzCmn6SMPjlX+yNlTjvIGjs+QzHPf60Aj62/jrzG8j9vYMFtm1VoRWCJdmw7z9N0t+c8cxZpPeK4aTRicS25QhrVtUp7U578chk4q04Wx4YoQSjFryUlpcQ1AbxZ/XVMknIU//OGl7Q6z9Zpxi0+3yFhSkjUDpnCIUhLWVX23KQ+L9vKvFKI0ZWFQgkDLvBoylrHNVmaw10zwCPrr5tlodfnf94EWnQ0lFRWy8pW9LbkLsyUVDc2NSTHGDtnD1uMtchjbCeb1mpxFP0YbcClhzdLu6lfO8Bj6q+bdT2sz/+8SZCV7VIxtt0DUn9L7r4cLYWDSXnseEpOGFuty0qbOVlS7NNzs5FOGJUqQpl2Q64/yBpZf90sxbE+//PGdZ02HSipCbmD6NItmQ4Lk5XUrGpDMkhbMm2ZVheNYV+VbUWTcv99+2NyX1VoafSuC+AN6q9bFIMv5X/eagNWXZxEa9JjlMwNWb00akGUkSoepp1/yRuuqHGbUn3UdBSTxBU6SEVklzWRUkPndVvw2PrrpjvxOvzPmwHc0hpmq82npi7GRro8dXp0KXnUQmhZbRL7NEVp1uuZmO45vuzKsHrktS3GLWXODVjw+vXXLYx4Hf7njRPd0i3aoAGX6W29GnaV5YdyDj9TFkakje7GHYzDoObfddHtOSpoi2SmzJHrB3hM/XUDDEbxP2/oosszcRlehWXUvzHv4TpBVktHqwenFo8uLVmy4DKLa5d3RtLrmrM3aMFr1183E4sewf+85VWeg1c5ag276NZrM9IJVNcmLEvDNaV62aq+14IAOGFsBt973Ra8Xv11YzXwNfmft7Jg2oS+XOyoC8/cwzi66Dhmgk38kUmP1CUiYWOX1bpD2zWXt2FCp7uq8703APAa9dfNdscR/M/bZLIyouVxqJfeWvG9Je+JVckHQ9+CI9NWxz+blX/KYYvO5n2tAP/vrlZ7+8/h9y+9qeB/Hnt967e5mevX10rALDWK//FaAT5MXdBXdP0C/BAes792c40H+AiAp1e1oH8HgH94g/Lttx1gp63op1eyoM/Bvw5/G/7xFbqJPcCXnmBiwDPb/YKO4FX4OjyCb289db2/Noqicw4i7N6TVtoz8tNwDH+8x/i6Ae7lmaQVENzJFb3Di/BFeAwz+Is9SjeQySpPqbLFlNmyz47z5a/AF+AYFvDmHqibSXTEzoT4Gc3OALaqAP4KPFUJ6n+1x+rGAM6Zd78bgJ0a8QN4GU614vxwD9e1Amy6CcskNrczLx1JIp6HE5UZD/DBHrFr2oNlgG4Odv226BodoryjGJ9q2T/AR3vQrsOCS0ctXZi3ruLlhpFDJYl4HmYtjQCP9rhdn4suySLKDt6wLcC52h8xPlcjju1fn+yhuw4LZsAGUuo2b4Fx2UwQu77uqRHXGtg92aN3tQCbFexc0uk93vhTXbct6y7MulLycoUljx8ngDMBg1tvJjAazpEmOtxlzclvj1vQf1Tx7QlPDpGpqgtdSKz/d9/hdy1vTfFHSmC9dGDZbLiezz7Ac801HirGZsWjydfZyPvHXL/Y8Mjzg8BxTZiuwKz4Eb8sBE9zznszmjvFwHKPIWUnwhqfVRcd4Ck0K6ate48m1oOfrX3/yOtvAsJ8zsPAM89sjnddmuLuDPjX9Bu/L7x7xpMzFk6nWtyQfPg278Gn4Aekz2ZgOmU9eJ37R14vwE/BL8G3aibCiWMWWDQ0ZtkPMnlcGeAu/Ag+8ZyecU5BPuy2ILD+sQqyZhAKmn7XZd+jIMTN9eBL7x95xVLSX4On8EcNlXDqmBlqS13jG4LpmGbkF/0CnOi3H8ETOIXzmnmtb0a16Tzxj1sUvQCBiXZGDtmB3KAefPH94xcUa/6vwRn80GOFyjEXFpba4A1e8KQfFF+259tx5XS4egYn8fQsLGrqGrHbztr+uByTahWuL1NUGbDpsnrwBfePPwHHIf9X4RnM4Z2ABWdxUBlqQ2PwhuDxoS0vvqB1JzS0P4h2nA/QgTrsJFn+Y3AOjs9JFC07CGWX1oNX3T/yHOzgDjwPn1PM3g9Jk9lZrMEpxnlPmBbjyo2+KFXRU52TJM/2ALcY57RUzjObbjqxVw++4P6RAOf58pcVsw9Daje3htriYrpDOonre3CudSe6bfkTEgHBHuDiyu5MCsc7BHhYDx7ePxLjqigXZsw+ijMHFhuwBmtoTPtOxOrTvYJDnC75dnUbhfwu/ZW9AgYd+peL68HD+0emKquiXHhWjJg/UrkJYzuiaL3E9aI/ytrCvAd4GcYZMCkSQxfUg3v3j8c4e90j5ZTPdvmJJGHnOCI2nHS8081X013pHuBlV1gB2MX1YNmWLHqqGN/TWmG0y6clJWthxNUl48q38Bi8vtMKyzzpFdSDhxZ5WBA5ZLt8Jv3895DduBlgbPYAj8C4B8hO68FDkoh5lydC4FiWvBOVqjYdqjiLv92t8yPDjrDaiHdUD15qkSURSGmXJwOMSxWAXYwr3zaAufJ66l+94vv3AO+vPcD7aw/w/toDvL/2AO+vPcD7aw/wHuD9tQd4f+0B3l97gPfXHuD9tQd4f+0B3l97gG8LwP8G/AL8O/A5OCq0Ys2KIdv/qOIXG/4mvFAMF16gZD+2Xvu/B8as5+8bfllWyg0zaNO5bfXj6vfhhwD86/Aq3NfRS9t9WPnhfnvCIw/CT8GLcFTMnpntdF/z9V+PWc/vWoIH+FL3Znv57PitcdGP4R/C34avw5fgRVUInCwbsn1yyA8C8zm/BH8NXoXnVE6wVPjdeCI38kX/3+Ct9dbz1pTmHFRu+Hm4O9Ch3clr99negxfwj+ER/DR8EV6B5+DuQOnTgUw5rnkY+FbNU3gNXh0o/JYTuWOvyBf9FvzX663HH/HejO8LwAl8Hl5YLTd8q7sqA3wbjuExfAFegQdwfyDoSkWY8swzEf6o4Qyewefg+cHNbqMQruSL/u/WWc+E5g7vnnEXgDmcDeSGb/F4cBcCgT+GGRzDU3hZYburAt9TEtHgbM6JoxJ+6NMzzTcf6c2bycv2+KK/f+l6LBzw5IwfqZJhA3M472pWT/ajKxnjv4AFnMEpnBTPND6s2J7qHbPAqcMK74T2mZ4VGB9uJA465It+/eL1WKhYOD7xHOkr1ajK7d0C4+ke4Hy9qXZwpgLr+Znm/uNFw8xQOSy8H9IzjUrd9+BIfenYaylf9FsXr8fBAadnPIEDna8IBcwlxnuA0/Wv6GAWPd7dDIKjMdSWueAsBj4M7TOd06qBbwDwKr7oleuxMOEcTuEZTHWvDYUO7aHqAe0Bbq+HEFRzOz7WVoTDQkVds7A4sIIxfCQdCefFRoIOF/NFL1mPab/nvOakSL/Q1aFtNpUb/nFOVX6gzyg/1nISyDfUhsokIzaBR9Kxm80s5mK+6P56il1jXic7nhQxsxSm3OwBHl4fFdLqi64nDQZvqE2at7cWAp/IVvrN6/BFL1mPhYrGMBfOi4PyjuSGf6wBBh7p/FZTghCNWGgMzlBbrNJoPJX2mW5mwZfyRffXo7OFi5pZcS4qZUrlViptrXtw+GQoyhDPS+ANjcGBNRiLCQDPZPMHuiZfdFpPSTcQwwKYdRNqpkjm7AFeeT0pJzALgo7g8YYGrMHS0iocy+YTm2vyRUvvpXCIpQ5pe666TJrcygnScUf/p0NDs/iAI/nqDHC8TmQT8x3NF91l76oDdQGwu61Z6E0ABv7uO1dbf/37Zlv+Zw/Pbh8f1s4Avur6657/+YYBvur6657/+YYBvur6657/+YYBvur6657/+aYBvuL6657/+VMA8FXWX/f8zzcN8BXXX/f8zzcNMFdbf93zP38KLPiK6697/uebtuArrr/u+Z9vGmCusP6653/+1FjwVdZf9/zPN7oHX339dc//fNMu+irrr3v+50+Bi+Zq6697/uebA/jz8Pudf9ht/fWv517J/XUzAP8C/BAeX9WCDrUpZ3/dEMBxgPcfbtTVvsYV5Yn32u03B3Ac4P3b8I+vxNBKeeL9dRMAlwO83959qGO78sT769oB7g3w/vGVYFzKE++v6wV4OMD7F7tckFkmT7y/rhHgpQO8b+4Y46XyxPvrugBeNcB7BRiX8sT767oAvmCA9woAHsoT76+rBJjLBnh3txOvkifeX1dswZcO8G6N7sXyxPvr6i340gHe3TnqVfLE++uKAb50gHcXLnrX8sR7gNdPRqwzwLu7Y/FO5Yn3AK9jXCMGeHdgxDuVJ75VAI8ljP7PAb3/RfjcZfePHBB+79dpfpH1CanN30d+mT1h9GqAxxJGM5LQeeQ1+Tb+EQJrElLb38VHQ94TRq900aMIo8cSOo+8Dp8QfsB8zpqE1NO3OI9Zrj1h9EV78PqE0WMJnUdeU6E+Jjyk/hbrEFIfeWbvId8H9oTRFwdZaxJGvziW0Hn0gqYB/wyZ0PwRlxJST+BOw9m77Amj14ii1yGM/txYQudN0qDzGe4EqfA/5GJCagsHcPaEPWH0esekSwmjRxM6b5JEcZ4ww50ilvAOFxBSx4yLW+A/YU8YvfY5+ALC6NGEzhtmyZoFZoarwBLeZxUhtY4rc3bKnjB6TKJjFUHzJoTOozF2YBpsjcyxDgzhQ1YRUse8+J4wenwmaylB82hC5w0zoRXUNXaRBmSMQUqiWSWkLsaVqc/ZE0aPTFUuJWgeTei8SfLZQeMxNaZSIzbII4aE1Nmr13P2hNHjc9E9guYNCZ032YlNwESMLcZiLQHkE4aE1BFg0yAR4z1h9AiAGRA0jyZ03tyIxWMajMPWBIsxYJCnlITU5ShiHYdZ94TR4wCmSxg9jtB5KyPGYzymAYexWEMwAPIsAdYdV6aObmNPGD0aYLoEzaMJnTc0Ygs+YDw0GAtqxBjkuP38bMRWCHn73xNGjz75P73WenCEJnhwyVe3AEe8TtKdJcYhBl97wuhNAObK66lvD/9J9NS75v17wuitAN5fe4D31x7g/bUHeH/tAd5fe4D3AO+vPcD7aw/w/toDvL/2AO+vPcD7aw/w/toDvAd4f/24ABzZ8o+KLsSLS+Pv/TqTb3P4hKlQrTGh+fbIBT0Axqznnb+L/V2mb3HkN5Mb/nEHeK7d4IcDld6lmDW/iH9E+AH1MdOw/Jlu2T1xNmY98sv4wHnD7D3uNHu54WUuOsBTbQuvBsPT/UfzNxGYzwkP8c+Yz3C+r/i6DcyRL/rZ+utRwWH5PmfvcvYEt9jLDS/bg0/B64DWKrQM8AL8FPwS9beQCe6EMKNZYJol37jBMy35otdaz0Bw2H/C2Smc7+WGB0HWDELBmOByA3r5QONo4V+DpzR/hFS4U8wMW1PXNB4TOqYz9urxRV++ntWCw/U59Ty9ebdWbrgfRS9AYKKN63ZokZVygr8GZ/gfIhZXIXPsAlNjPOLBby5c1eOLvmQ9lwkOy5x6QV1j5TYqpS05JtUgUHUp5toHGsVfn4NX4RnMCe+AxTpwmApTYxqMxwfCeJGjpXzRF61nbcHhUBPqWze9svwcHJ+S6NPscKrEjug78Dx8Lj3T8D4YxGIdxmJcwhi34fzZUr7olevZCw5vkOhoClq5zBPZAnygD/Tl9EzDh6kl3VhsHYcDEb+hCtJSvuiV69kLDm+WycrOTArHmB5/VYyP6jOVjwgGawk2zQOaTcc1L+aLXrKeveDwZqlKrw8U9Y1p66uK8dEzdYwBeUQAY7DbyYNezBfdWQ97weEtAKYQg2xJIkuveAT3dYeLGH+ShrWNwZgN0b2YL7qznr3g8JYAo5bQBziPjx7BPZ0d9RCQp4UZbnFdzBddor4XHN4KYMrB2qHFRIzzcLAHQZ5the5ovui94PCWAPefaYnxIdzRwdHCbuR4B+tbiy96Lzi8E4D7z7S0mEPd+eqO3cT53Z0Y8SV80XvB4Z0ADJi/f7X113f+7p7/+UYBvur6657/+YYBvur6657/+aYBvuL6657/+aYBvuL6657/+aYBvuL6657/+aYBvuL6657/+VMA8FXWX/f8z58OgK+y/rrnf75RgLna+uue//lTA/CV1V/3/M837aKvvv6653++UQvmauuve/7nTwfAV1N/3fM/fzr24Cuuv+75nz8FFnxl9dc9//MOr/8/glixwRuUfM4AAAAASUVORK5CYII="}_getSearchTexture(){return"data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAEIAAAAhCAAAAABIXyLAAAAAOElEQVRIx2NgGAWjYBSMglEwEICREYRgFBZBqDCSLA2MGPUIVQETE9iNUAqLR5gIeoQKRgwXjwAAGn4AtaFeYLEAAAAASUVORK5CYII="}};var n0={name:"FXAAShader",uniforms:{tDiffuse:{value:null},resolution:{value:new qe(1/1024,1/512)}},vertexShader:`

		varying vec2 vUv;

		void main() {

			vUv = uv;
			gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

		}`,fragmentShader:`

		uniform sampler2D tDiffuse;
		uniform vec2 resolution;
		varying vec2 vUv;

		#define EDGE_STEP_COUNT 6
		#define EDGE_GUESS 8.0
		#define EDGE_STEPS 1.0, 1.5, 2.0, 2.0, 2.0, 4.0
		const float edgeSteps[EDGE_STEP_COUNT] = float[EDGE_STEP_COUNT]( EDGE_STEPS );

		float _ContrastThreshold = 0.0312;
		float _RelativeThreshold = 0.063;
		float _SubpixelBlending = 1.0;

		vec4 Sample( sampler2D  tex2D, vec2 uv ) {

			return texture( tex2D, uv );

		}

		float SampleLuminance( sampler2D tex2D, vec2 uv ) {

			return dot( Sample( tex2D, uv ).rgb, vec3( 0.3, 0.59, 0.11 ) );

		}

		float SampleLuminance( sampler2D tex2D, vec2 texSize, vec2 uv, float uOffset, float vOffset ) {

			uv += texSize * vec2(uOffset, vOffset);
			return SampleLuminance(tex2D, uv);

		}

		struct LuminanceData {

			float m, n, e, s, w;
			float ne, nw, se, sw;
			float highest, lowest, contrast;

		};

		LuminanceData SampleLuminanceNeighborhood( sampler2D tex2D, vec2 texSize, vec2 uv ) {

			LuminanceData l;
			l.m = SampleLuminance( tex2D, uv );
			l.n = SampleLuminance( tex2D, texSize, uv,  0.0,  1.0 );
			l.e = SampleLuminance( tex2D, texSize, uv,  1.0,  0.0 );
			l.s = SampleLuminance( tex2D, texSize, uv,  0.0, -1.0 );
			l.w = SampleLuminance( tex2D, texSize, uv, -1.0,  0.0 );

			l.ne = SampleLuminance( tex2D, texSize, uv,  1.0,  1.0 );
			l.nw = SampleLuminance( tex2D, texSize, uv, -1.0,  1.0 );
			l.se = SampleLuminance( tex2D, texSize, uv,  1.0, -1.0 );
			l.sw = SampleLuminance( tex2D, texSize, uv, -1.0, -1.0 );

			l.highest = max( max( max( max( l.n, l.e ), l.s ), l.w ), l.m );
			l.lowest = min( min( min( min( l.n, l.e ), l.s ), l.w ), l.m );
			l.contrast = l.highest - l.lowest;
			return l;

		}

		bool ShouldSkipPixel( LuminanceData l ) {

			float threshold = max( _ContrastThreshold, _RelativeThreshold * l.highest );
			return l.contrast < threshold;

		}

		float DeterminePixelBlendFactor( LuminanceData l ) {

			float f = 2.0 * ( l.n + l.e + l.s + l.w );
			f += l.ne + l.nw + l.se + l.sw;
			f *= 1.0 / 12.0;
			f = abs( f - l.m );
			f = clamp( f / l.contrast, 0.0, 1.0 );

			float blendFactor = smoothstep( 0.0, 1.0, f );
			return blendFactor * blendFactor * _SubpixelBlending;

		}

		struct EdgeData {

			bool isHorizontal;
			float pixelStep;
			float oppositeLuminance, gradient;

		};

		EdgeData DetermineEdge( vec2 texSize, LuminanceData l ) {

			EdgeData e;
			float horizontal =
				abs( l.n + l.s - 2.0 * l.m ) * 2.0 +
				abs( l.ne + l.se - 2.0 * l.e ) +
				abs( l.nw + l.sw - 2.0 * l.w );
			float vertical =
				abs( l.e + l.w - 2.0 * l.m ) * 2.0 +
				abs( l.ne + l.nw - 2.0 * l.n ) +
				abs( l.se + l.sw - 2.0 * l.s );
			e.isHorizontal = horizontal >= vertical;

			float pLuminance = e.isHorizontal ? l.n : l.e;
			float nLuminance = e.isHorizontal ? l.s : l.w;
			float pGradient = abs( pLuminance - l.m );
			float nGradient = abs( nLuminance - l.m );

			e.pixelStep = e.isHorizontal ? texSize.y : texSize.x;

			if (pGradient < nGradient) {

				e.pixelStep = -e.pixelStep;
				e.oppositeLuminance = nLuminance;
				e.gradient = nGradient;

			} else {

				e.oppositeLuminance = pLuminance;
				e.gradient = pGradient;

			}

			return e;

		}

		float DetermineEdgeBlendFactor( sampler2D  tex2D, vec2 texSize, LuminanceData l, EdgeData e, vec2 uv ) {

			vec2 uvEdge = uv;
			vec2 edgeStep;
			if (e.isHorizontal) {

				uvEdge.y += e.pixelStep * 0.5;
				edgeStep = vec2( texSize.x, 0.0 );

			} else {

				uvEdge.x += e.pixelStep * 0.5;
				edgeStep = vec2( 0.0, texSize.y );

			}

			float edgeLuminance = ( l.m + e.oppositeLuminance ) * 0.5;
			float gradientThreshold = e.gradient * 0.25;

			vec2 puv = uvEdge + edgeStep * edgeSteps[0];
			float pLuminanceDelta = SampleLuminance( tex2D, puv ) - edgeLuminance;
			bool pAtEnd = abs( pLuminanceDelta ) >= gradientThreshold;

			for ( int i = 1; i < EDGE_STEP_COUNT && !pAtEnd; i++ ) {

				puv += edgeStep * edgeSteps[i];
				pLuminanceDelta = SampleLuminance( tex2D, puv ) - edgeLuminance;
				pAtEnd = abs( pLuminanceDelta ) >= gradientThreshold;

			}

			if ( !pAtEnd ) {

				puv += edgeStep * EDGE_GUESS;

			}

			vec2 nuv = uvEdge - edgeStep * edgeSteps[0];
			float nLuminanceDelta = SampleLuminance( tex2D, nuv ) - edgeLuminance;
			bool nAtEnd = abs( nLuminanceDelta ) >= gradientThreshold;

			for ( int i = 1; i < EDGE_STEP_COUNT && !nAtEnd; i++ ) {

				nuv -= edgeStep * edgeSteps[i];
				nLuminanceDelta = SampleLuminance( tex2D, nuv ) - edgeLuminance;
				nAtEnd = abs( nLuminanceDelta ) >= gradientThreshold;

			}

			if ( !nAtEnd ) {

				nuv -= edgeStep * EDGE_GUESS;

			}

			float pDistance, nDistance;
			if ( e.isHorizontal ) {

				pDistance = puv.x - uv.x;
				nDistance = uv.x - nuv.x;

			} else {

				pDistance = puv.y - uv.y;
				nDistance = uv.y - nuv.y;

			}

			float shortestDistance;
			bool deltaSign;
			if ( pDistance <= nDistance ) {

				shortestDistance = pDistance;
				deltaSign = pLuminanceDelta >= 0.0;

			} else {

				shortestDistance = nDistance;
				deltaSign = nLuminanceDelta >= 0.0;

			}

			if ( deltaSign == ( l.m - edgeLuminance >= 0.0 ) ) {

				return 0.0;

			}

			return 0.5 - shortestDistance / ( pDistance + nDistance );

		}

		vec4 ApplyFXAA( sampler2D  tex2D, vec2 texSize, vec2 uv ) {

			LuminanceData luminance = SampleLuminanceNeighborhood( tex2D, texSize, uv );
			if ( ShouldSkipPixel( luminance ) ) {

				return Sample( tex2D, uv );

			}

			float pixelBlend = DeterminePixelBlendFactor( luminance );
			EdgeData edge = DetermineEdge( texSize, luminance );
			float edgeBlend = DetermineEdgeBlendFactor( tex2D, texSize, luminance, edge, uv );
			float finalBlend = max( pixelBlend, edgeBlend );

			if (edge.isHorizontal) {

				uv.y += edge.pixelStep * finalBlend;

			} else {

				uv.x += edge.pixelStep * finalBlend;

			}

			return Sample( tex2D, uv );

		}

		void main() {

			gl_FragColor = ApplyFXAA( tDiffuse, resolution.xy, vUv );

		}`};var Sh=class extends qs{constructor(){super(n0)}setSize(e,t){this.material.uniforms.resolution.value.set(1/e,1/t)}};var xb={name:"AureliaGradeShader",uniforms:{tDiffuse:{value:null},uTime:{value:0},uVignette:{value:.34},uGrain:{value:.022},uSaturation:{value:1.08},uContrast:{value:1.035},uBalance:{value:.5},uResolution:{value:new qe(1280,720)}},vertexShader:`
    varying vec2 vUv;
    void main() {
      vUv = uv;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `,fragmentShader:`
    precision highp float;
    uniform sampler2D tDiffuse;
    uniform float uTime;
    uniform float uVignette;
    uniform float uGrain;
    uniform float uSaturation;
    uniform float uContrast;
    uniform float uBalance;
    uniform vec2 uResolution;
    varying vec2 vUv;

    float hash12(vec2 p) {
      vec3 p3 = fract(vec3(p.xyx) * 0.1031);
      p3 += dot(p3, p3.yzx + 33.33);
      return fract((p3.x + p3.y) * p3.z);
    }

    void main() {
      vec2 uv = vUv;
      vec3 c = texture2D(tDiffuse, uv).rgb;

      // Subtle soft-clip so specular windows never clip into harsh white.
      c = max(c, 0.0);
      float luma = dot(c, vec3(0.2126, 0.7152, 0.0722));

      // Saturation around luma.
      c = mix(vec3(luma), c, uSaturation);

      // Gentle contrast curve in display space.
      c = (c - 0.5) * uContrast + 0.5;

      // Split tone: cool shadows, warm highlights. uBalance shifts strength.
      float hi = smoothstep(0.45, 0.95, luma);
      float lo = 1.0 - smoothstep(0.05, 0.55, luma);
      c += vec3(-0.012, 0.004, 0.028) * lo * uBalance;
      c += vec3(0.018, 0.008, -0.014) * hi * uBalance;

      // Vignette, biased slightly to the lower third to frame the skyline.
      vec2 q = uv - vec2(0.5, 0.52);
      q.x *= 1.08;
      float r = length(q);
      float vig = smoothstep(0.86, 0.3, r);
      c *= mix(1.0, vig, uVignette);

      // Fine film grain, animated.
      float grain = hash12(gl_FragCoord.xy + fract(uTime) * 173.0) - 0.5;
      c += grain * uGrain * (1.0 - 0.45 * luma);

      gl_FragColor = vec4(clamp(c, 0.0, 1.0), 1.0);
    }
  `};function i0({renderer:i,scene:e,camera:t,quality:n={}}){let s=i.getPixelRatio(),r=i.getSize(new qe),o=new tn(Math.max(1,Math.floor(r.x*s)),Math.max(1,Math.floor(r.y*s)),{type:wn,minFilter:yn,magFilter:yn,depthBuffer:!0,stencilBuffer:!1});o.texture.name="AureliaSceneHDR";let a=new yh(i,o);a.setPixelRatio(s),a.setSize(r.x,r.y);let l=new vh(e,t);a.addPass(l);let c=new yo(new qe(Math.max(1,Math.floor(r.x*.5)),Math.max(1,Math.floor(r.y*.5))),.62,.62,.72);a.addPass(c);let h=new _h;a.addPass(h);let u=new qs(xb);u.uniforms.uResolution.value.set(r.x,r.y),a.addPass(u);let f=new Sh;f.enabled=!1,a.addPass(f);let d=new bh;a.addPass(d);let x=!0,g=n.tier!=="performance",p=!1;return d.enabled=g,{composer:a,renderPass:l,bloomPass:c,outputPass:h,gradePass:u,fxaaPass:f,smaaPass:d,get enabled(){return x},setEnabled(T){x=!!T,x||i.render(e,t)},setBloom(T,M,y){typeof T=="number"&&Number.isFinite(T)&&(c.strength=T),typeof M=="number"&&Number.isFinite(M)&&(c.radius=M),typeof y=="number"&&Number.isFinite(y)&&(c.threshold=y)},setGrade({vignette:T,grain:M,saturation:y,contrast:_,balance:b}={}){typeof T=="number"&&(u.uniforms.uVignette.value=T),typeof M=="number"&&(u.uniforms.uGrain.value=M),typeof y=="number"&&(u.uniforms.uSaturation.value=y),typeof _=="number"&&(u.uniforms.uContrast.value=_),typeof b=="number"&&(u.uniforms.uBalance.value=b)},setSize(T,M,y){let _=y??i.getPixelRatio();i.setPixelRatio(_),a._pixelRatio!==_&&a.setPixelRatio(_),a.setSize(T,M),u.uniforms.uResolution.value.set(T*_,M*_)},setQuality(T,M={}){!!M.software?(g=!1,p=!1):(g=T!=="performance",p=T==="performance"),d.enabled=g,f.enabled=p,u.uniforms.uGrain.value=T==="high"?.02:.026},render(T,M){u.uniforms.uTime.value=M||0,x?a.render(T):i.render(e,t)}}}var Df=i=>440*Math.pow(2,(i-69)/12);function s0(){let i=null,e=null,t=null,n=!1,s=!1,r=null,o=null,a=null,l=null,c=null,h=null,u=null,f=null,d=0,x=.2,g=0;function p(S=4){let w=Math.floor(i.sampleRate*S),R=i.createBuffer(1,w,i.sampleRate),N=R.getChannelData(0),O=0;for(let L=0;L<w;L++){let V=Math.random()*2-1;O=(O+.02*V)/1.02,N[L]=O*3.2}let H=Math.floor(i.sampleRate*.15);for(let L=0;L<H;L++){let V=L/H;N[L]=N[L]*V+N[w-H+L]*(1-V)}return R}function m(S=r){let w=i.createBufferSource();return w.buffer=S,w.loop=!0,w}function T(){t=i.createDynamicsCompressor(),t.threshold.value=-18,t.knee.value=22,t.ratio.value=3,t.attack.value=.08,t.release.value=.6,t.connect(i.destination),e=i.createGain(),e.gain.value=0,e.connect(t),r=p(4.5),o=i.createGain(),o.gain.value=.085;let S=i.createBiquadFilter();S.type="bandpass",S.frequency.value=310,S.Q.value=.55;let w=m();w.connect(S).connect(o).connect(e),w.start();let R=i.createOscillator();R.frequency.value=.055;let N=i.createGain();N.gain.value=110,R.connect(N).connect(S.frequency),R.start();let O=i.createOscillator();O.frequency.value=.071;let H=i.createGain();H.gain.value=.022,O.connect(H).connect(o.gain),O.start(),a=i.createGain(),a.gain.value=.018;let L=i.createBiquadFilter();L.type="bandpass",L.frequency.value=1650,L.Q.value=.9;let V=m();V.connect(L).connect(a).connect(e),V.start();let le=i.createOscillator();le.frequency.value=.09;let Z=i.createGain();Z.gain.value=500,le.connect(Z).connect(L.frequency),le.start();function Ee(de,ve,U){let X=i.createGain();X.gain.value=U;let se=i.createBiquadFilter();se.type="lowpass",se.frequency.value=ve,se.Q.value=.4;let z=i.createOscillator();z.frequency.value=.035+Math.random()*.02;let Ae=i.createGain();Ae.gain.value=ve*.22,z.connect(Ae).connect(se.frequency),z.start();for(let Ve of de)for(let[vt,B,$]of[["triangle",-5,.5],["sine",6,.7]]){let ee=i.createOscillator();ee.type=vt,ee.frequency.value=Df(Ve),ee.detune.value=B;let pe=i.createGain();pe.gain.value=$/de.length;let ie=i.createStereoPanner?i.createStereoPanner():null;ie&&(ie.pan.value=(Ve%2?1:-1)*.28),ee.connect(pe),ie?pe.connect(ie).connect(se):pe.connect(se),ee.start()}return se.connect(X).connect(e),X}l=Ee([50,57,62,66,69],820,0),c=Ee([35,42,47,54,62,66],620,0),h=i.createGain(),h.gain.value=0,u=i.createBiquadFilter(),u.type="lowpass",u.frequency.value=190,u.Q.value=.7;let Ce=m();Ce.connect(u).connect(h).connect(e),Ce.start();let ze=i.createOscillator();ze.type="sawtooth",ze.frequency.value=54;let Me=i.createBiquadFilter();Me.type="lowpass",Me.frequency.value=240;let ye=i.createGain();ye.gain.value=.06,ze.connect(Me).connect(ye).connect(h),ze.start(),f=i.createGain(),f.gain.value=.5,f.connect(e),d=i.currentTime+7}function M(S=[76,81,88],w=.22,R=.12){if(!i||!n)return;let N=i.currentTime+.02;S.forEach((O,H)=>{let L=N+H*w,V=i.createOscillator();V.type="sine",V.frequency.value=Df(O);let le=i.createOscillator();le.type="sine",le.frequency.value=Df(O+12)*1.002;let Z=i.createGain();Z.gain.setValueAtTime(1e-4,L),Z.gain.exponentialRampToValueAtTime(R,L+.015),Z.gain.exponentialRampToValueAtTime(1e-4,L+2.2);let Ee=i.createGain();Ee.gain.value=.25,V.connect(Z),le.connect(Ee).connect(Z),Z.connect(f),V.start(L),le.start(L),V.stop(L+2.3),le.stop(L+2.3)})}function y(){if(!i||!n)return;let S=i.currentTime+.02,w=i.createOscillator();w.type="sine",w.frequency.setValueAtTime(86,S),w.frequency.exponentialRampToValueAtTime(34,S+.45);let R=i.createGain();R.gain.setValueAtTime(1e-4,S),R.gain.exponentialRampToValueAtTime(.35,S+.02),R.gain.exponentialRampToValueAtTime(1e-4,S+.9),w.connect(R).connect(e),w.start(S),w.stop(S+1);let N=m(),O=i.createBiquadFilter();O.type="bandpass",O.frequency.setValueAtTime(1500,S),O.frequency.exponentialRampToValueAtTime(420,S+.55),O.Q.value=.8;let H=i.createGain();H.gain.setValueAtTime(1e-4,S),H.gain.exponentialRampToValueAtTime(.16,S+.03),H.gain.exponentialRampToValueAtTime(1e-4,S+.8),N.connect(O).connect(H).connect(e),N.start(S),N.stop(S+.9)}async function _(){if(n||s)return n;s=!0;try{let S=window.AudioContext||window.webkitAudioContext;if(!S)return!1;i||(i=new S,T()),i.state==="suspended"&&await i.resume(),n=!0;let w=i.currentTime;return e.gain.cancelScheduledValues(w),e.gain.setValueAtTime(Math.max(e.gain.value,1e-4),w),e.gain.exponentialRampToValueAtTime(.9,w+1.6),d=w+5,!0}catch(S){return console.warn("Audio unavailable",S),!1}finally{s=!1}}function b(){if(!i){n=!1;return}n=!1;let S=i.currentTime;e.gain.cancelScheduledValues(S),e.gain.setValueAtTime(Math.max(e.gain.value,1e-4),S),e.gain.exponentialRampToValueAtTime(1e-4,S+.35)}async function A(){return n?(b(),!1):_()}function I(S,w,R={}){if(!i||!n)return;let N=i.currentTime,O=R.night??.2,H=R.railActive?.2+.8*Math.min(1,R.railSpeedNorm??.4):0;x+=(O-x)*(1-Math.exp(-S*.8)),g+=(H-g)*(1-Math.exp(-S*3.5));let L=1-x,V=1-g*.45;if(l.gain.setTargetAtTime(.11*L*L*V,N,.25),c.gain.setTargetAtTime(.125*x*V,N,.25),h.gain.setTargetAtTime(.5*g*g,N,.08),u.frequency.setTargetAtTime(140+160*Math.min(1,R.railSpeedNorm??.4),N,.1),o.gain.setTargetAtTime(.07+.035*x,N,.5),a.gain.setTargetAtTime(.012+.01*x,N,.5),N>=d){let le=[[74,78,81,86],[69,74,78],[78,81,86,90],[66,69,74,78]],Z=le[Math.floor(Math.random()*le.length)];M(Z,.26,.075),d=N+16+Math.random()*12}}return{enable:_,disable:b,toggle:A,update:I,playChime:M,playBoom:y,get enabled(){return n},get contextState(){return i?i.state:"none"}}}var yt=(i,e=document)=>e.querySelector(i),Nf=(i,e=document)=>Array.from(e.querySelectorAll(i)),es=(i,e,t)=>Math.min(t,Math.max(e,i)),Eh=i=>String(i).padStart(2,"0"),Ia=(i,e)=>(i%e+e)%e;function rn(i,e,t){let n=document.createElement(i);return e&&(n.className=e),t!==void 0&&(n.textContent=t),n}function vo(){return new Promise(i=>{requestAnimationFrame(()=>setTimeout(i,0))})}function yb(i){let e=Ia(i,24),t=Math.floor(e*60+1e-4);return`${Eh(Math.floor(t/60)%24)}:${Eh(t%60)}`}function r0(i){if(i==null||!Number.isFinite(i)||i<0||i>999)return"\u2014";if(i<60)return`${Math.max(1,Math.round(i))}s`;let e=Math.floor(i/60),t=Math.round(i%60);return`${e}m ${Eh(t)}s`}function vb(i){return i>=1e6?`${(i/1e6).toFixed(1)}M`:i>=1e3?`${(i/1e3).toFixed(i>=1e4?0:1)}k`:String(i)}function x0(i,e){let t=Ia(i,24),n=e?.night??0,s=e?.golden??0,r=e?.daylight??1;return n>.72?"Night":s>.32?t<12?"First light":"Golden hour":n>.32?t<12?"Dawn":"Twilight":r>.7?t<11?"Morning":t<15?"Midday":"Afternoon":"Soft light"}var li=new URLSearchParams(location.search),Th=yt("#scene");document.body.classList.add("is-loading");var Uf=yt("#loading"),Of=yt("#loading-bar"),o0=yt("#loading-status"),ts={isReady:!1,error:null,ready:null,whenReady(){return ts.ready}};window.__AURELIA__=ts;function Ms(i,e){Of&&(Of.style.width=`${es(i,0,100)}%`),o0&&e&&(o0.textContent=e)}var en;try{en=new Vc({canvas:Th,antialias:!1,alpha:!1,depth:!0,stencil:!1,powerPreference:"high-performance",preserveDrawingBuffer:!1})}catch(i){throw console.error("WebGL init failed",i),ts.error=String(i),Ms(100,"WebGL 2 is not available in this browser. Aurelia needs hardware or software WebGL 2."),Of?.parentElement?.classList.add("is-error"),i}en.toneMapping=io;en.toneMappingExposure=1.05;en.outputColorSpace=hn;en.shadowMap.enabled=!0;en.shadowMap.type=zl;en.info.autoReset=!1;en.setClearColor(new We("#162447"),1);var zf="unknown",Zs=!1;try{let i=en.getContext(),e=i.getExtension("WEBGL_debug_renderer_info");zf=String(e?i.getParameter(e.UNMASKED_RENDERER_WEBGL):i.getParameter(i.RENDERER)||"unknown"),Zs=/swiftshader|llvmpipe|softpipe|swangle|software|basic render/i.test(zf)}catch{}var _b=Math.min(window.innerWidth,window.innerHeight)<620||navigator.maxTouchPoints>1&&window.innerWidth<1e3,Mb=Zs?"performance":_b?"balanced":"high",a0={high:{density:1,shadowMapSize:2048,maxPixelRatio:2},balanced:{density:.8,shadowMapSize:1536,maxPixelRatio:1.35},performance:{density:.55,shadowMapSize:1024,maxPixelRatio:1}},Ca=["auto","high","balanced","performance"];function y0(i){let e=i==="auto"?Mb:i,t=a0[e]||a0.balanced,n=window.devicePixelRatio||1,s=Math.min(n,t.maxPixelRatio);return Zs?s=Math.min(s,e==="performance"?.7:.9):e==="performance"&&(s=Math.min(s,.85)),{mode:i,tier:e,density:t.density,shadowMapSize:t.shadowMapSize,maxPixelRatio:s}}var l0=li.get("quality"),Pe={qualityMode:Ca.includes(l0)?l0:"auto",paused:li.get("paused")==="1",timeFlow:li.get("flow")!=="0",timeSpeed:Number(li.get("speed"))===4?4:1,hour:zn.startHour,simElapsed:0,realElapsed:0,uiHidden:li.get("ui")==="0",panelOpen:li.get("panel")!=="0",helpOpen:!1,soundOn:!1,frameCount:0},wh=li.get("hour")??li.get("time");wh!==null&&wh!==""&&Number.isFinite(Number(wh))&&(Pe.hour=es(Number(wh),0,23.999));var ai=y0(Pe.qualityMode),c0=yt("#ui"),Oe={timeReadout:yt("#time-readout"),timePhase:yt("#time-phase"),timeArcFill:yt("#time-arc-fill"),timeArcKnob:yt("#time-arc-knob"),timePulse:yt("#time-pulse"),ticker:yt("#ticker-text"),qualityLabel:yt("#quality-label"),btnQuality:yt("#btn-quality"),btnSound:yt("#btn-sound"),btnHelp:yt("#btn-help"),btnPanel:yt("#btn-panel"),btnHide:yt("#btn-hide"),btnShowUi:yt("#btn-show-ui"),opsPanel:yt("#ops-panel"),opsBody:yt("#ops-body"),chipTrains:yt("#chip-trains"),chipStations:yt("#chip-stations"),chipHeadway:yt("#chip-headway"),signalBoard:yt("#signal-board"),signalSummary:yt("#signal-summary"),shotCaption:yt("#shot-caption"),shotIndex:yt("#shot-index"),shotTitle:yt("#shot-title"),shotSub:yt("#shot-sub"),modeButtons:Nf("#mode-buttons .seg-btn"),railPicker:yt("#rail-picker"),trainLabel:yt("#train-label"),trainPrev:yt("#train-prev"),trainNext:yt("#train-next"),btnFireworks:yt("#btn-fireworks"),btnShotNext:yt("#btn-shot-next"),btnPause:yt("#btn-pause"),btnTimeflow:yt("#btn-timeflow"),timeSlider:yt("#time-slider"),speedButtons:Nf(".speed-pills button"),toast:yt("#toast"),helpModal:yt("#help-modal"),helpClose:yt("#help-close"),helpStats:Nf("#help-stats b")},h0=0;function Ks(i,e=2300){!Oe.toast||Pe.uiHidden||(Oe.toast.textContent=i,Oe.toast.classList.add("is-show"),clearTimeout(h0),h0=setTimeout(()=>Oe.toast.classList.remove("is-show"),e))}var Qi=new qo,Ln=new Mn(43,window.innerWidth/window.innerHeight,.15,1800);Ln.position.set(150,78,158);Ln.lookAt(0,34,0);var Ft=null,ci=null,jn=null,yi=null,pt=null,Fi=null,$i=s0(),oi={fps:0,frameMs:0,drawCalls:0,triangles:0,frames:0,accumTime:0,lastFps:0},Ra=!1,Ff=-999,Er=null,bs=null,u0="",bb=0,f0=-1,d0=-1,Bf=-1,Ah=-1;function Tr(i=!1){let e=Pe.hour,t=x0(e,Ft?.state);Oe.timeReadout&&(Oe.timeReadout.textContent=yb(e)),Oe.timePhase&&(Oe.timePhase.textContent=t);let n=es(e/24,0,1);if(Oe.timeArcFill&&(Oe.timeArcFill.style.width=`${n*100}%`),Oe.timeArcKnob&&(Oe.timeArcKnob.style.left=`${n*100}%`),Oe.timeSlider&&!Ra){let s=es(Pe.hour,0,24);Math.abs(Number(Oe.timeSlider.value)-s)>.004&&(Oe.timeSlider.value=s.toFixed(2))}Oe.timePulse&&(Oe.timePulse.style.background=Pe.paused?"var(--coral)":Pe.timeFlow?"var(--amber)":"var(--muted)"),Oe.btnTimeflow&&Oe.btnTimeflow.setAttribute("aria-pressed",String(Pe.timeFlow)),Oe.btnPause&&(Oe.btnPause.classList.toggle("is-paused",Pe.paused),Oe.btnPause.setAttribute("aria-pressed",String(Pe.paused)),Oe.btnPause.setAttribute("aria-label",Pe.paused?"Resume simulation":"Pause simulation"),Oe.btnPause.title=Pe.paused?"Resume simulation (Space)":"Pause simulation (Space)");for(let s of Oe.speedButtons)s.classList.toggle("is-active",Number(s.dataset.timespeed)===Pe.timeSpeed);if(Oe.btnQuality){let s=Pe.qualityMode==="auto"?"Auto":Pe.qualityMode[0].toUpperCase()+Pe.qualityMode.slice(1);Oe.qualityLabel&&(Oe.qualityLabel.textContent=s),Oe.btnQuality.title=`Rendering quality: ${Pe.qualityMode==="auto"?`Auto (${ai.tier})`:s} \u2014 click to cycle`}}function Sb(i){bs={lines:{},trains:{},signals:[]},Oe.opsBody.innerHTML="",Oe.signalBoard.innerHTML="";for(let e of i.lines){let t=rn("div","line-block"),n=rn("div","line-head"),s=rn("span","line-badge");s.style.background=e.css,s.style.color=e.css,n.append(s,rn("span","line-name",e.name));let r=rn("span","line-tag",`${e.trains.length} trains`);n.append(r),t.append(n);let o=rn("div","line-route");e.stations.forEach((a,l)=>{l>0&&o.append(rn("span","route-link"));let c=rn("span","route-node");c.append(rn("i"),document.createTextNode(a.code)),o.append(c)}),t.append(o);for(let a of e.trains){let l=rn("div","train-card");l.style.setProperty("--line-color",e.css),l.dataset.state=a.state||"running";let c=rn("div","tc-top"),h=rn("span","tc-id",a.id),u=rn("span","tc-name",a.name||""),f=rn("span","tc-speed","0 km/h");c.append(h,u,f);let d=rn("div","tc-status"),x=rn("span","tc-status-text","");d.append(rn("i"),x);let g=rn("div","tc-meta"),p=rn("span","",""),m=rn("span","","");g.append(p,m),l.append(c,d,g),t.append(l),bs.trains[a.id]={card:l,idEl:h,nameEl:u,speedEl:f,statusEl:x,nextEl:p,gapEl:m}}Oe.opsBody.append(t),bs.lines[e.id]={block:t,tag:r};for(let a of e.signals||[]){let l=rn("span","sig");l.title=`${e.short} signal ${a.id??""}`,Oe.signalBoard.append(l),bs.signals.push({dot:l,lineId:e.id,id:a.id})}}}function Zf(i=Pe.realElapsed,e=!1){if(!e&&i-f0<.24)return;f0=i;let t=null;try{t=jn?.getState?.()||null}catch(c){console.warn("Transit state failed",c);return}if(!t||!t.lines)return;Er=t;let n=t.trains||t.lines.flatMap(c=>c.trains),s=t.lines.flatMap(c=>c.signals||[]),r=t.lines.reduce((c,h)=>c+(h.stations?.length||0),0),o=`${t.lines.map(c=>`${c.id}:${c.trains.map(h=>h.id).join(",")}:${(c.stations||[]).map(h=>h.code).join(",")}:${(c.signals||[]).length}`).join("|")}`;(!bs||o!==u0)&&(u0=o,Sb(t));for(let c of t.lines){let h=bs.lines[c.id];h&&(h.tag.textContent=`${c.trains.length} trains \xB7 ${Math.round(c.length||0)} m`);for(let u of c.trains){let f=bs.trains[u.id];if(!f)continue;f.card.dataset.state=u.state||"running",f.nameEl.textContent=u.name||"",f.speedEl.textContent=`${Math.round(u.speedKmh??(u.speed||0)*3.6)} km/h`,f.statusEl.textContent=u.status||"En route";let d=u.nextStation;if(d&&u.state==="dwelling"){let g=Number.isFinite(u.dwellLeft)?Math.max(0,u.dwellLeft):0;f.nextEl.textContent=`At ${d.code} \xB7 departs ${r0(Math.ceil(g+.01))}`}else f.nextEl.textContent=d?`Next ${d.code} \xB7 ${r0(d.etaSeconds)}`:"Terminating";let x=u.gapAhead;f.gapEl.textContent=Number.isFinite(x)?`Gap ${Math.round(x)} m`:""}}for(let c=0;c<bs.signals.length;c++){let h=bs.signals[c],u=s[c]?.state||"green";h.dot.className=`sig ${u}`}Oe.chipTrains&&(Oe.chipTrains.textContent=String(n.length)),Oe.chipStations&&(Oe.chipStations.textContent=String(r));let a=n.reduce((c,h)=>Number.isFinite(h.gapAhead)?Math.min(c,h.gapAhead):c,1/0);Oe.chipHeadway&&(Oe.chipHeadway.textContent=Number.isFinite(a)?`${Math.round(a)}m`:"\u2014");let l={green:0,amber:0,red:0};for(let c of s)l[c.state]=(l[c.state]||0)+1;Oe.signalSummary&&(s.length===0?Oe.signalSummary.textContent="\u2014":Oe.signalSummary.textContent=`${l.green} clear \xB7 ${l.amber+l.red} held`)}function v0(i,e=!1){if(!e&&i-Bf<2.6)return;Bf=i;let t=Er?.trains||Er?.lines?.flatMap(s=>s.trains)||[];if(!t.length)return;let n=t.find(s=>s.state==="dwelling");n||(n=t.find(s=>s.state==="braking"||s.state==="holding")),n||(n=t[bb++%t.length]),Oe.ticker&&(Oe.ticker.textContent=`${n.id} ${n.name||""} \xB7 ${n.status||"En route"}`)}function Ss(){if(!Oe.trainLabel||!pt)return;let i=pt.getTrainId()||"AUR-01",e=pt.getTrainName()||"";Oe.trainLabel.textContent=e?`${i} \xB7 ${e}`:i}function Kf(){if(!Oe.helpStats.length)return;let i=ci?.stats?.totalVoxels,e=ci?.stats?.buildings,[t,n,s]=Oe.helpStats;if(t&&(t.textContent=`${i?vb(i)+" voxels":"Procedural voxels"}${e?` \xB7 ${e} buildings`:""}`),n){let r=Er?.trains?.length??5,o=Er?.lines?.reduce((a,l)=>a+(l.signals?.length||0),0)??0;n.textContent=`2 loops \xB7 ${r} trains \xB7 ${o} signals, collision-checked`}s&&(s.textContent=`Shader cloud sea \xB7 ${x0(Pe.hour,Ft?.state)} \xB7 ${ai.mode==="auto"?"Auto":ai.tier} quality`)}function kf(i=!1){let e=Pe.realElapsed;Tr(i),Zf(e,i),(i||e-Bf>=2.6)&&v0(e,i),(i||e-Ah>=1)&&(Ah=e,Kf()),Ss()}function _0(i){for(let e of Oe.modeButtons){let t=e.dataset.mode===i;e.classList.toggle("is-active",t),e.setAttribute("aria-pressed",String(t))}Oe.shotCaption&&Oe.shotCaption.classList.toggle("is-hidden",i!=="cinematic"),Oe.railPicker&&(Oe.railPicker.hidden=i!=="rail"),Ss()}function M0(i,e){Oe.shotCaption&&(Oe.shotIndex.textContent=Eh(e+1),Oe.shotTitle.textContent=i.title,Oe.shotSub.textContent=i.subtitle,Oe.shotCaption.classList.remove("is-changing"),Oe.shotCaption.offsetWidth,Oe.shotCaption.classList.add("is-changing"))}function wb(i){if(_0(i),i==="cinematic"){let e=pt?.getShot?.();e&&M0(e.shot,e.index)}}function Eb(i,e){M0(i,e)}function Tb(){Ss()}function ws(i,e={}){pt&&(pt.setMode(i,e),_0(i))}function Ch(i,{syncSlider:e=!0}={}){let t=Number(i);Number.isFinite(t)&&(t=es(t,0,24),Pe.hour=t>=24?23.999:t,Ft?.update(0,Pe.simElapsed,Pe.hour,Ln),e&&Oe.timeSlider&&(Oe.timeSlider.value=Pe.hour.toFixed(2)),Tr(!0))}function Hf(i,{silent:e=!1}={}){Pe.paused=!!i,Tr(!0),e||Ks(Pe.paused?"Simulation paused":"Simulation resumed")}function Vf(i,{silent:e=!1}={}){Pe.timeFlow=!!i,Ft?.update(0,Pe.simElapsed,Pe.hour,Ln),Tr(!0),e||Ks(Pe.timeFlow?"Day/night cycle running":"Day/night cycle paused")}function b0(i){Pe.timeSpeed=Number(i)===4?4:1,Tr(!0)}function Gf(i=3){try{if(!yi?.launchFireworks)throw new Error("Fireworks system unavailable");let e=typeof i=="object"&&i!==null?{...i}:{count:i},t=Math.max(1,Math.min(6,Math.round(Number(e.count)||3)));e.count=t,yi.launchFireworks(e),$i.playBoom(),Ks(`Fireworks launched \xB7 ${t} shell${t===1?"":"s"}`)}catch(e){console.warn("Fireworks failed",e),Ks("Fireworks unavailable")}}function S0(i,{silent:e=!1}={}){Pe.qualityMode=i,ai=y0(i);let t=ai.tier;try{Ft?.setQuality?.(t),ci?.setQuality?.(t),jn?.setQuality?.(t),yi?.setQuality?.(t),Fi?.setQuality?.(t,{software:Zs})}catch(n){console.warn("Quality update partially failed",n)}if(Pa(),Tr(!0),!e){let n=i==="auto"?`Auto (${t})`:t[0].toUpperCase()+t.slice(1);Ks(`Rendering quality \xB7 ${n}`)}}function Wf(i){let e=i;Ca.includes(e)||(e=Ca[(Ca.indexOf(Pe.qualityMode)+1)%Ca.length]),S0(e)}function Rh(i){let e=i===void 0?!Pe.panelOpen:!!i;Pe.panelOpen=e,Oe.opsPanel&&Oe.opsPanel.classList.toggle("is-closed",!e),Oe.btnPanel&&Oe.btnPanel.setAttribute("aria-pressed",String(e))}var p0=0;function Xf(i=3200){document.body.classList.add("ui-reveal"),clearTimeout(p0),p0=setTimeout(()=>document.body.classList.remove("ui-reveal"),i)}function Mo(i,{reveal:e=!0}={}){Pe.uiHidden=!!i,c0&&c0.classList.toggle("is-hidden",Pe.uiHidden),Pe.uiHidden&&e?Xf():document.body.classList.remove("ui-reveal")}function Yf(){Oe.helpModal&&(Oe.helpModal.hidden=!1,Pe.helpOpen=!0,Kf(),Oe.helpClose?.focus())}function _o(){Oe.helpModal&&(Oe.helpModal.hidden=!0,Pe.helpOpen=!1)}async function m0(){let i=await $i.toggle();Pe.soundOn=$i.enabled,Oe.btnSound&&(Oe.btnSound.classList.toggle("is-on",$i.enabled),Oe.btnSound.setAttribute("aria-pressed",String($i.enabled))),Ks($i.enabled?"Ambient sound on":i===!1&&!$i.enabled?"Ambient sound off":"Audio unavailable")}function Pa(){let i=Math.max(1,window.innerWidth),e=Math.max(1,window.innerHeight),t=ai.maxPixelRatio||1;en.setPixelRatio(t),en.setSize(i,e,!1),Ln.aspect=i/e,Ln.updateProjectionMatrix(),Fi&&Fi.setSize(i,e,t)}function Ab(){if(!Ft)return;let i=Ft.state;if(i){let e=Number(i.exposure);Number.isFinite(e)&&(en.toneMappingExposure=e);let t=Number(i.bloomStrength);Number.isFinite(t)&&Fi&&Fi.setBloom(es(t*.5,.08,.46),.38,1.1)}}function Cb(i=!1){if(!Zs||!en?.shadowMap)return;let e=Ft?.state?.hour??Pe.hour;Ff<-100&&(i=!0);let t=Math.abs(e-Ff),n=Math.min(t,24-Math.min(t,24));(i||n>.012)&&(en.shadowMap.needsUpdate=!0,Ff=e)}function Ph(i=0){Ab(),Cb(!1),en.info.reset(),Fi?Fi.render(i,Pe.realElapsed):en.render(Qi,Ln),oi.drawCalls=en.info.render.calls,oi.triangles=en.info.render.triangles}var qf=performance.now(),w0=0;function E0(i){w0=requestAnimationFrame(E0);let e=Math.max(0,(i-qf)/1e3);qf=i;let t=Math.min(e,.1);if(Pe.realElapsed+=t,Pe.frameCount++,oi.frames++,oi.accumTime+=e,oi.frameMs=e*1e3,oi.accumTime>=.5){let o=oi.frames/oi.accumTime;oi.lastFps=Math.round(o),oi.fps=o,oi.frames=0,oi.accumTime=0}let n=Pe.paused?0:t;Pe.paused||(Pe.simElapsed+=t,Pe.timeFlow&&(Pe.hour=Ia(Pe.hour+Pe.timeSpeed*t*(24/zn.cycleSeconds),24))),Ft.update(n,Pe.simElapsed,Pe.hour,Ln),ci.update(n,Pe.simElapsed,Ft.state),jn.update(n,Pe.simElapsed,Ft.state),yi.update(n,Pe.simElapsed,Ft.state),pt.update(t,Pe.realElapsed),Ph(t),Pe.realElapsed-d0>.12&&(d0=Pe.realElapsed,Tr()),Zf(Pe.realElapsed),v0(Pe.realElapsed),Pe.realElapsed-Ah>1&&(Ah=Pe.realElapsed,Kf());let s=pt.getMode()==="rail",r=s?Er?.trains?.find(o=>o.id===pt.getTrainId()):null;$i.update(t,Pe.realElapsed,{night:Ft.state?.night??0,railActive:s,railSpeedNorm:r?es((r.speed||0)/(En[r.lineId]?.maxSpeed||20),0,1):.4})}function Rb(){window.addEventListener("resize",Pa),window.addEventListener("orientationchange",()=>setTimeout(Pa,60));for(let i of Oe.modeButtons)i.addEventListener("click",()=>{let e=i.dataset.mode;e&&pt.getMode()!==e&&ws(e)});Oe.trainPrev?.addEventListener("click",()=>{pt.nextTrain(-1),Ss()}),Oe.trainNext?.addEventListener("click",()=>{pt.nextTrain(1),Ss()}),Oe.btnShotNext?.addEventListener("click",()=>{pt.nextShot(),pt.getMode()!=="cinematic"&&ws("cinematic")}),Oe.btnFireworks?.addEventListener("click",()=>Gf(3)),Oe.btnPause?.addEventListener("click",()=>Hf(!Pe.paused)),Oe.btnTimeflow?.addEventListener("click",()=>Vf(!Pe.timeFlow));for(let i of Oe.speedButtons)i.addEventListener("click",()=>b0(Number(i.dataset.timespeed)));Oe.timeSlider?.addEventListener("pointerdown",()=>{Ra=!0}),Oe.timeSlider?.addEventListener("input",()=>{Pe.timeFlow=Pe.timeFlow,Ch(Number(Oe.timeSlider.value),{syncSlider:!1}),Ft?.update(0,Pe.simElapsed,Pe.hour,Ln)}),Oe.timeSlider?.addEventListener("change",()=>{Ra=!1,Ch(Number(Oe.timeSlider.value))}),window.addEventListener("pointerup",()=>{Ra&&(Ra=!1)}),Oe.btnQuality?.addEventListener("click",()=>Wf()),Oe.btnSound?.addEventListener("click",()=>{m0()}),Oe.btnPanel?.addEventListener("click",()=>Rh()),Oe.btnHelp?.addEventListener("click",()=>Pe.helpOpen?_o():Yf()),Oe.helpClose?.addEventListener("click",_o),Oe.helpModal?.addEventListener("pointerdown",i=>{i.target===Oe.helpModal&&_o()}),Oe.btnHide?.addEventListener("click",()=>Mo(!0)),Oe.btnShowUi?.addEventListener("click",()=>Mo(!1)),window.addEventListener("keydown",i=>{let e=i.target,t=e?.tagName,n=t==="INPUT"||t==="TEXTAREA"||t==="SELECT"||e?.isContentEditable;if(i.metaKey||i.ctrlKey||i.altKey)return;if(i.key==="Escape"){Pe.helpOpen?(_o(),i.preventDefault()):Pe.uiHidden&&(Mo(!1),i.preventDefault());return}if(n&&t!=="BUTTON"||Pe.helpOpen&&i.key!=="?"&&i.key!=="/")return;let s={1:"cinematic",2:"orbit",3:"rail",4:"spire"}[i.key];if(s){ws(s),i.preventDefault();return}switch(i.key.toLowerCase()){case" ":case"spacebar":i.preventDefault(),Hf(!Pe.paused);break;case"f":Gf(3);break;case"t":Vf(!Pe.timeFlow);break;case"o":Rh();break;case"m":m0();break;case"h":Mo(!Pe.uiHidden);break;case"q":Wf();break;case"n":pt.getMode()==="cinematic"?pt.nextShot():ws("cinematic");break;case"?":case"/":Pe.helpOpen?_o():Yf(),i.preventDefault();break;case"arrowleft":pt.getMode()==="rail"?(pt.nextTrain(-1),Ss(),i.preventDefault()):pt.getMode()==="cinematic"&&(pt.goToShot(Ia(pt.getShot().index-1,pt.scenes.length)),i.preventDefault());break;case"arrowright":pt.getMode()==="rail"?(pt.nextTrain(1),Ss(),i.preventDefault()):pt.getMode()==="cinematic"&&(pt.nextShot(),i.preventDefault());break;default:break}}),window.addEventListener("pointermove",()=>{Pe.uiHidden&&Xf(2200)},{passive:!0}),window.addEventListener("pointerdown",()=>{Pe.uiHidden&&Xf(2200)},{passive:!0,capture:!0}),Th.addEventListener("webglcontextlost",i=>{i.preventDefault(),Ks("Graphics context lost \u2014 attempting to recover",4e3)}),Th.addEventListener("webglcontextrestored",()=>{Ks("Graphics context restored"),Pa()})}var T0=new fn(2.5,3.7);T0.rotateX(-Math.PI/2);var Pb=new Lt({color:329746,transparent:!0,opacity:.34,depthWrite:!1,toneMapped:!1,polygonOffset:!0,polygonOffsetFactor:-3,polygonOffsetUnits:-3,fog:!1});function Ib(){en.shadowMap.autoUpdate=!1;let i=0;try{let e=jn?.trains||[];for(let t of e)for(let n of t.carList||[]){let s=n.group;if(s&&(s.traverse(r=>{r.isMesh&&r.name==="body"&&(r.castShadow=!1)}),!n.blobShadow)){let r=new ut(T0,Pb);r.position.set(0,.045,0),r.renderOrder=2,r.frustumCulled=!1,s.add(r),n.blobShadow=r,i++}}}catch(e){console.warn("Software scene optimisation failed",e)}return i}async function Lb(){try{Ms(6,"Charting the skyline\u2026"),await vo(),Ft=jp({renderer:en,quality:ai}),Ft?.group&&Qi.add(Ft.group),Ft?.fog?Qi.fog=Ft.fog:Ft?.state?.fog&&(Qi.fog=Ft.state.fog),Qi.add(Ln),Ms(20,"Raising Crown Isle\u2026"),await vo(),ci=dm({quality:ai}),ci?.group&&Qi.add(ci.group),Ms(48,"Laying the Meridian Ring\u2026"),await vo(),jn=wm({quality:ai}),jn?.group&&Qi.add(jn.group),Zs&&Ib(),Ms(72,"Releasing balloons and sky lanterns\u2026"),await vo(),yi=Zm({quality:ai}),yi?.group&&Qi.add(yi.group),Ms(88,"Opening the signal box\u2026"),await vo(),Fi=i0({renderer:en,scene:Qi,camera:Ln,quality:ai}),Fi.setQuality(ai.tier,{software:Zs}),pt=e0({camera:Ln,domElement:Th,transit:jn,onModeChange:wb,onShotChange:Eb,onTrainChange:Tb}),Rb(),Pa(),Rh(Pe.panelOpen&&window.innerWidth>1020),Mo(Pe.uiHidden),Ft.update(0,0,Pe.hour,Ln),ci.update(0,0,Ft.state),jn.update(0,0,Ft.state),yi.update(0,0,Ft.state);let i=li.get("cam");i==="orbit"?ws("orbit"):i==="spire"?ws("spire"):i==="rail"&&(pt.refreshTrains(),li.get("train")&&pt.setTrain(li.get("train")),ws("rail"));let e=Number(li.get("shot"));Number.isFinite(e)&&e>0&&li.get("shot")!==null&&(ws("cinematic"),pt.goToShot(es(Math.round(e),0,pt.scenes.length-1))),Ms(95,"Waking the city\u2026"),await vo(),kf(!0),Ph(0),qf=performance.now(),w0=requestAnimationFrame(E0),await new Promise(t=>requestAnimationFrame(()=>requestAnimationFrame(t))),Zf(0,!0),Ms(100,"Welcome to Aurelia"),await new Promise(t=>setTimeout(t,180)),document.body.classList.remove("is-loading"),Uf?.classList.add("is-done"),ts.isReady=!0}catch(i){throw console.error("Aurelia init failed",i),ts.error=String(i?.stack||i),Ms(100,`Could not start Aurelia: ${i?.message||i}`),Uf&&Uf.classList.add("is-error"),i}}function g0(){let i=jn?.getState?.()||Er||null,e=Ft?.state||{};return{ready:ts.isReady,error:ts.error,frame:Pe.frameCount,metrics:{...oi},quality:{...ai},gpu:zf,isSoftwareGPU:Zs,state:{hour:Pe.hour,paused:Pe.paused,timeFlow:Pe.timeFlow,timeSpeed:Pe.timeSpeed,simElapsed:Pe.simElapsed,realElapsed:Pe.realElapsed,mode:pt?.getMode?.()||null,shot:pt?.getShot?.()||null,trainId:pt?.getTrainId?.()||null,uiHidden:Pe.uiHidden,panelOpen:Pe.panelOpen,soundOn:$i.enabled},lighting:{hour:e.hour,night:e.night,daylight:e.daylight,golden:e.golden,exposure:e.exposure,bloomStrength:e.bloomStrength,sunDir:e.sunDir?{x:e.sunDir.x,y:e.sunDir.y,z:e.sunDir.z}:null},city:ci?.stats||null,transit:i,camera:{position:Ln.position.toArray(),fov:Ln.fov}}}Object.assign(ts,{setHour:Ch,setTimeOfDay:Ch,setPaused:Hf,setTimeFlow:Vf,setTimeSpeed:b0,setCameraMode:ws,goToShot:i=>pt?.goToShot(i),setShotProgress:(i,e)=>pt?.setShotProgress(i,e),setCameraHold:i=>pt?.setHold(i),nextShot:()=>pt?.nextShot(),setTrain:i=>{pt?.setTrain(i),Ss()},nextTrain:(i=1)=>{pt?.nextTrain(i),Ss()},launchFireworks:Gf,cycleQuality:Wf,setQuality:i=>S0(i,{silent:!0}),togglePanel:Rh,setUiHidden:i=>Mo(i,{reveal:!1}),openHelp:Yf,closeHelp:_o,refreshUI:(i=!0)=>kf(i),getTransitState:()=>jn?.getState?.()||null,getSnapshot:g0,renderOnce:()=>{Ph(0)},advance(i,e=1/60,t={}){let n=es(e,.004166666666666667,.05),s=es(Number(i)||0,0,3600);for(;s>1e-7;){let r=Math.min(n,s);Pe.simElapsed+=r,Pe.timeFlow&&(Pe.hour=Ia(Pe.hour+Pe.timeSpeed*r*(24/zn.cycleSeconds),24)),Ft.update(r,Pe.simElapsed,Pe.hour,Ln),jn.update(r,Pe.simElapsed,Ft.state),t.effects&&(ci.update(r,Pe.simElapsed,Ft.state),yi.update(r,Pe.simElapsed,Ft.state)),s-=r}return t.effects||(ci.update(1/60,Pe.simElapsed,Ft.state),yi.update(1/60,Pe.simElapsed,Ft.state)),t.camera!==!1&&pt.update(.05,Pe.realElapsed),t.refresh!==!1&&kf(!0),t.render!==!1&&Ph(0),g0()},_internals:{scene:Qi,camera:Ln,audio:$i,state:Pe,LINES:En,STATIONS:gs,ISLANDS:Gi,SKYLINE:Bn,get env(){return Ft},get city(){return ci},get transit(){return jn},get sky(){return yi},get cameraDirector(){return pt},get postfx(){return Fi},get renderer(){return en},get live(){return{env:Ft,city:ci,transit:jn,sky:yi,cameraDirector:pt,postfx:Fi,state:Pe}}}});ts.ready=Lb().catch(i=>(ts.error=String(i?.stack||i),null));})();
