/**
 * @license
 * Copyright 2010-2025 Three.js Authors
 * SPDX-License-Identifier: MIT
 */const Vh=2;const kh=2;const vt="srgb",Hn="srgb-linear",Oi="linear",Xe="srgb";const zA="300 es";class Nn{addEventListener(e,t){this._listeners===void 0&&(this._listeners={});const n=this._listeners;n[e]===void 0&&(n[e]=[]),n[e].indexOf(t)===-1&&n[e].push(t)}hasEventListener(e,t){const n=this._listeners;return n===void 0?!1:n[e]!==void 0&&n[e].indexOf(t)!==-1}removeEventListener(e,t){const n=this._listeners;if(n===void 0)return;const A=n[e];if(A!==void 0){const o=A.indexOf(t);o!==-1&&A.splice(o,1)}}dispatchEvent(e){const t=this._listeners;if(t===void 0)return;const n=t[e.type];if(n!==void 0){e.target=this;const A=n.slice(0);for(let o=0,r=A.length;o<r;o++)A[o].call(this,e);e.target=null}}}const Bt=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"];let qA=1234567;const ii=Math.PI/180,oi=180/Math.PI;function Wn(){const i=Math.random()*4294967295|0,e=Math.random()*4294967295|0,t=Math.random()*4294967295|0,n=Math.random()*4294967295|0;return(Bt[i&255]+Bt[i>>8&255]+Bt[i>>16&255]+Bt[i>>24&255]+"-"+Bt[e&255]+Bt[e>>8&255]+"-"+Bt[e>>16&15|64]+Bt[e>>24&255]+"-"+Bt[t&63|128]+Bt[t>>8&255]+"-"+Bt[t>>16&255]+Bt[t>>24&255]+Bt[n&255]+Bt[n>>8&255]+Bt[n>>16&255]+Bt[n>>24&255]).toLowerCase()}function Ge(i,e,t){return Math.max(e,Math.min(t,i))}function RA(i,e){return(i%e+e)%e}function Pr(i,e,t,n,A){return n+(i-e)*(A-n)/(t-e)}function Hr(i,e,t){return i!==e?(t-i)/(e-i):0}function Ai(i,e,t){return(1-t)*i+t*e}function Or(i,e,t,n){return Ai(i,e,1-Math.exp(-t*n))}function Nr(i,e=1){return e-Math.abs(RA(i,e*2)-e)}function Wr(i,e,t){return i<=e?0:i>=t?1:(i=(i-e)/(t-e),i*i*(3-2*i))}function Kr(i,e,t){return i<=e?0:i>=t?1:(i=(i-e)/(t-e),i*i*i*(i*(i*6-15)+10))}function Vr(i,e){return i+Math.floor(Math.random()*(e-i+1))}function kr(i,e){return i+Math.random()*(e-i)}function Jr(i){return i*(.5-Math.random())}function Xr(i){i!==void 0&&(qA=i);let e=qA+=1831565813;return e=Math.imul(e^e>>>15,e|1),e^=e+Math.imul(e^e>>>7,e|61),((e^e>>>14)>>>0)/4294967296}function zr(i){return i*ii}function qr(i){return i*oi}function Zr(i){return(i&i-1)===0&&i!==0}function jr(i){return Math.pow(2,Math.ceil(Math.log(i)/Math.LN2))}function $r(i){return Math.pow(2,Math.floor(Math.log(i)/Math.LN2))}function es(i,e,t,n,A){const o=Math.cos,r=Math.sin,s=o(t/2),a=r(t/2),g=o((e+n)/2),c=r((e+n)/2),u=o((e-n)/2),h=r((e-n)/2),f=o((n-e)/2),d=r((n-e)/2);switch(A){case"XYX":i.set(s*c,a*u,a*h,s*g);break;case"YZY":i.set(a*h,s*c,a*u,s*g);break;case"ZXZ":i.set(a*u,a*h,s*c,s*g);break;case"XZX":i.set(s*c,a*d,a*f,s*g);break;case"YXY":i.set(a*f,s*c,a*d,s*g);break;case"ZYZ":i.set(a*d,a*f,s*c,s*g);break;default:console.warn("THREE.MathUtils: .setQuaternionFromProperEuler() encountered an unknown order: "+A)}}function Yn(i,e){switch(e.constructor){case Float32Array:return i;case Uint32Array:return i/4294967295;case Uint16Array:return i/65535;case Uint8Array:return i/255;case Int32Array:return Math.max(i/2147483647,-1);case Int16Array:return Math.max(i/32767,-1);case Int8Array:return Math.max(i/127,-1);default:throw new Error("Invalid component type.")}}function Ct(i,e){switch(e.constructor){case Float32Array:return i;case Uint32Array:return Math.round(i*4294967295);case Uint16Array:return Math.round(i*65535);case Uint8Array:return Math.round(i*255);case Int32Array:return Math.round(i*2147483647);case Int16Array:return Math.round(i*32767);case Int8Array:return Math.round(i*127);default:throw new Error("Invalid component type.")}}const Jh={DEG2RAD:ii,RAD2DEG:oi,generateUUID:Wn,clamp:Ge,euclideanModulo:RA,mapLinear:Pr,inverseLerp:Hr,lerp:Ai,damp:Or,pingpong:Nr,smoothstep:Wr,smootherstep:Kr,randInt:Vr,randFloat:kr,randFloatSpread:Jr,seededRandom:Xr,degToRad:zr,radToDeg:qr,isPowerOfTwo:Zr,ceilPowerOfTwo:jr,floorPowerOfTwo:$r,setQuaternionFromProperEuler:es,normalize:Ct,denormalize:Yn};class Re{constructor(e=0,t=0){Re.prototype.isVector2=!0,this.x=e,this.y=t}get width(){return this.x}set width(e){this.x=e}get height(){return this.y}set height(e){this.y=e}set(e,t){return this.x=e,this.y=t,this}setScalar(e){return this.x=e,this.y=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;default:throw new Error("index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;default:throw new Error("index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y)}copy(e){return this.x=e.x,this.y=e.y,this}add(e){return this.x+=e.x,this.y+=e.y,this}addScalar(e){return this.x+=e,this.y+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this}subScalar(e){return this.x-=e,this.y-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this}multiply(e){return this.x*=e.x,this.y*=e.y,this}multiplyScalar(e){return this.x*=e,this.y*=e,this}divide(e){return this.x/=e.x,this.y/=e.y,this}divideScalar(e){return this.multiplyScalar(1/e)}applyMatrix3(e){const t=this.x,n=this.y,A=e.elements;return this.x=A[0]*t+A[3]*n+A[6],this.y=A[1]*t+A[4]*n+A[7],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this}clamp(e,t){return this.x=Ge(this.x,e.x,t.x),this.y=Ge(this.y,e.y,t.y),this}clampScalar(e,t){return this.x=Ge(this.x,e,t),this.y=Ge(this.y,e,t),this}clampLength(e,t){const n=this.length();return this.divideScalar(n||1).multiplyScalar(Ge(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(e){return this.x*e.x+this.y*e.y}cross(e){return this.x*e.y-this.y*e.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(e){const t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;const n=this.dot(e)/t;return Math.acos(Ge(n,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){const t=this.x-e.x,n=this.y-e.y;return t*t+n*n}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this}equals(e){return e.x===this.x&&e.y===this.y}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this}rotateAround(e,t){const n=Math.cos(t),A=Math.sin(t),o=this.x-e.x,r=this.y-e.y;return this.x=o*n-r*A+e.x,this.y=o*A+r*n+e.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}}class ve{constructor(e,t,n,A,o,r,s,a,g){ve.prototype.isMatrix3=!0,this.elements=[1,0,0,0,1,0,0,0,1],e!==void 0&&this.set(e,t,n,A,o,r,s,a,g)}set(e,t,n,A,o,r,s,a,g){const c=this.elements;return c[0]=e,c[1]=A,c[2]=s,c[3]=t,c[4]=o,c[5]=a,c[6]=n,c[7]=r,c[8]=g,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(e){const t=this.elements,n=e.elements;return t[0]=n[0],t[1]=n[1],t[2]=n[2],t[3]=n[3],t[4]=n[4],t[5]=n[5],t[6]=n[6],t[7]=n[7],t[8]=n[8],this}extractBasis(e,t,n){return e.setFromMatrix3Column(this,0),t.setFromMatrix3Column(this,1),n.setFromMatrix3Column(this,2),this}setFromMatrix4(e){const t=e.elements;return this.set(t[0],t[4],t[8],t[1],t[5],t[9],t[2],t[6],t[10]),this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){const n=e.elements,A=t.elements,o=this.elements,r=n[0],s=n[3],a=n[6],g=n[1],c=n[4],u=n[7],h=n[2],f=n[5],d=n[8],I=A[0],B=A[3],l=A[6],S=A[1],M=A[4],m=A[7],Q=A[2],F=A[5],D=A[8];return o[0]=r*I+s*S+a*Q,o[3]=r*B+s*M+a*F,o[6]=r*l+s*m+a*D,o[1]=g*I+c*S+u*Q,o[4]=g*B+c*M+u*F,o[7]=g*l+c*m+u*D,o[2]=h*I+f*S+d*Q,o[5]=h*B+f*M+d*F,o[8]=h*l+f*m+d*D,this}multiplyScalar(e){const t=this.elements;return t[0]*=e,t[3]*=e,t[6]*=e,t[1]*=e,t[4]*=e,t[7]*=e,t[2]*=e,t[5]*=e,t[8]*=e,this}determinant(){const e=this.elements,t=e[0],n=e[1],A=e[2],o=e[3],r=e[4],s=e[5],a=e[6],g=e[7],c=e[8];return t*r*c-t*s*g-n*o*c+n*s*a+A*o*g-A*r*a}invert(){const e=this.elements,t=e[0],n=e[1],A=e[2],o=e[3],r=e[4],s=e[5],a=e[6],g=e[7],c=e[8],u=c*r-s*g,h=s*a-c*o,f=g*o-r*a,d=t*u+n*h+A*f;if(d===0)return this.set(0,0,0,0,0,0,0,0,0);const I=1/d;return e[0]=u*I,e[1]=(A*g-c*n)*I,e[2]=(s*n-A*r)*I,e[3]=h*I,e[4]=(c*t-A*a)*I,e[5]=(A*o-s*t)*I,e[6]=f*I,e[7]=(n*a-g*t)*I,e[8]=(r*t-n*o)*I,this}transpose(){let e;const t=this.elements;return e=t[1],t[1]=t[3],t[3]=e,e=t[2],t[2]=t[6],t[6]=e,e=t[5],t[5]=t[7],t[7]=e,this}getNormalMatrix(e){return this.setFromMatrix4(e).invert().transpose()}transposeIntoArray(e){const t=this.elements;return e[0]=t[0],e[1]=t[3],e[2]=t[6],e[3]=t[1],e[4]=t[4],e[5]=t[7],e[6]=t[2],e[7]=t[5],e[8]=t[8],this}setUvTransform(e,t,n,A,o,r,s){const a=Math.cos(o),g=Math.sin(o);return this.set(n*a,n*g,-n*(a*r+g*s)+r+e,-A*g,A*a,-A*(-g*r+a*s)+s+t,0,0,1),this}scale(e,t){return this.premultiply($i.makeScale(e,t)),this}rotate(e){return this.premultiply($i.makeRotation(-e)),this}translate(e,t){return this.premultiply($i.makeTranslation(e,t)),this}makeTranslation(e,t){return e.isVector2?this.set(1,0,e.x,0,1,e.y,0,0,1):this.set(1,0,e,0,1,t,0,0,1),this}makeRotation(e){const t=Math.cos(e),n=Math.sin(e);return this.set(t,-n,0,n,t,0,0,0,1),this}makeScale(e,t){return this.set(e,0,0,0,t,0,0,0,1),this}equals(e){const t=this.elements,n=e.elements;for(let A=0;A<9;A++)if(t[A]!==n[A])return!1;return!0}fromArray(e,t=0){for(let n=0;n<9;n++)this.elements[n]=e[n+t];return this}toArray(e=[],t=0){const n=this.elements;return e[t]=n[0],e[t+1]=n[1],e[t+2]=n[2],e[t+3]=n[3],e[t+4]=n[4],e[t+5]=n[5],e[t+6]=n[6],e[t+7]=n[7],e[t+8]=n[8],e}clone(){return new this.constructor().fromArray(this.elements)}}const $i=new ve;function tr(i){for(let e=i.length-1;e>=0;--e)if(i[e]>=65535)return!0;return!1}function Ni(i){return document.createElementNS("http://www.w3.org/1999/xhtml",i)}function ts(){const i=Ni("canvas");return i.style.display="block",i}const ZA={};function ln(i){i in ZA||(ZA[i]=!0,console.warn(i))}function ns(i,e,t){return new Promise(function(n,A){function o(){switch(i.clientWaitSync(e,i.SYNC_FLUSH_COMMANDS_BIT,0)){case i.WAIT_FAILED:A();break;case i.TIMEOUT_EXPIRED:setTimeout(o,t);break;default:n()}}setTimeout(o,t)})}function is(i){const e=i.elements;e[2]=.5*e[2]+.5*e[3],e[6]=.5*e[6]+.5*e[7],e[10]=.5*e[10]+.5*e[11],e[14]=.5*e[14]+.5*e[15]}function As(i){const e=i.elements;e[11]===-1?(e[10]=-e[10]-1,e[14]=-e[14]):(e[10]=-e[10],e[14]=-e[14]+1)}const jA=new ve().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),$A=new ve().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);function os(){const i={enabled:!0,workingColorSpace:Hn,spaces:{},convert:function(A,o,r){return this.enabled===!1||o===r||!o||!r||(this.spaces[o].transfer===Xe&&(A.r=Xt(A.r),A.g=Xt(A.g),A.b=Xt(A.b)),this.spaces[o].primaries!==this.spaces[r].primaries&&(A.applyMatrix3(this.spaces[o].toXYZ),A.applyMatrix3(this.spaces[r].fromXYZ)),this.spaces[r].transfer===Xe&&(A.r=Pn(A.r),A.g=Pn(A.g),A.b=Pn(A.b))),A},fromWorkingColorSpace:function(A,o){return this.convert(A,this.workingColorSpace,o)},toWorkingColorSpace:function(A,o){return this.convert(A,o,this.workingColorSpace)},getPrimaries:function(A){return this.spaces[A].primaries},getTransfer:function(A){return A===""?Oi:this.spaces[A].transfer},getLuminanceCoefficients:function(A,o=this.workingColorSpace){return A.fromArray(this.spaces[o].luminanceCoefficients)},define:function(A){Object.assign(this.spaces,A)},_getMatrix:function(A,o,r){return A.copy(this.spaces[o].toXYZ).multiply(this.spaces[r].fromXYZ)},_getDrawingBufferColorSpace:function(A){return this.spaces[A].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(A=this.workingColorSpace){return this.spaces[A].workingColorSpaceConfig.unpackColorSpace}},e=[.64,.33,.3,.6,.15,.06],t=[.2126,.7152,.0722],n=[.3127,.329];return i.define({[Hn]:{primaries:e,whitePoint:n,transfer:Oi,toXYZ:jA,fromXYZ:$A,luminanceCoefficients:t,workingColorSpaceConfig:{unpackColorSpace:vt},outputColorSpaceConfig:{drawingBufferColorSpace:vt}},[vt]:{primaries:e,whitePoint:n,transfer:Xe,toXYZ:jA,fromXYZ:$A,luminanceCoefficients:t,outputColorSpaceConfig:{drawingBufferColorSpace:vt}}}),i}const We=os();function Xt(i){return i<.04045?i*.0773993808:Math.pow(i*.9478672986+.0521327014,2.4)}function Pn(i){return i<.0031308?i*12.92:1.055*Math.pow(i,.41666)-.055}let En;class rs{static getDataURL(e){if(/^data:/i.test(e.src)||typeof HTMLCanvasElement>"u")return e.src;let t;if(e instanceof HTMLCanvasElement)t=e;else{En===void 0&&(En=Ni("canvas")),En.width=e.width,En.height=e.height;const n=En.getContext("2d");e instanceof ImageData?n.putImageData(e,0,0):n.drawImage(e,0,0,e.width,e.height),t=En}return t.toDataURL("image/png")}static sRGBToLinear(e){if(typeof HTMLImageElement<"u"&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&e instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&e instanceof ImageBitmap){const t=Ni("canvas");t.width=e.width,t.height=e.height;const n=t.getContext("2d");n.drawImage(e,0,0,e.width,e.height);const A=n.getImageData(0,0,e.width,e.height),o=A.data;for(let r=0;r<o.length;r++)o[r]=Xt(o[r]/255)*255;return n.putImageData(A,0,0),t}else if(e.data){const t=e.data.slice(0);for(let n=0;n<t.length;n++)t instanceof Uint8Array||t instanceof Uint8ClampedArray?t[n]=Math.floor(Xt(t[n]/255)*255):t[n]=Xt(t[n]);return{data:t,width:e.width,height:e.height}}else return console.warn("THREE.ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),e}}let ss=0;class UA{constructor(e=null){this.isSource=!0,Object.defineProperty(this,"id",{value:ss++}),this.uuid=Wn(),this.data=e,this.dataReady=!0,this.version=0}set needsUpdate(e){e===!0&&this.version++}toJSON(e){const t=e===void 0||typeof e=="string";if(!t&&e.images[this.uuid]!==void 0)return e.images[this.uuid];const n={uuid:this.uuid,url:""},A=this.data;if(A!==null){let o;if(Array.isArray(A)){o=[];for(let r=0,s=A.length;r<s;r++)A[r].isDataTexture?o.push(eA(A[r].image)):o.push(eA(A[r]))}else o=eA(A);n.url=o}return t||(e.images[this.uuid]=n),n}}function eA(i){return typeof HTMLImageElement<"u"&&i instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&i instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&i instanceof ImageBitmap?rs.getDataURL(i):i.data?{data:Array.from(i.data),width:i.width,height:i.height,type:i.data.constructor.name}:(console.warn("THREE.Texture: Unable to serialize Texture."),{})}let as=0;class dt extends Nn{constructor(e=dt.DEFAULT_IMAGE,t=dt.DEFAULT_MAPPING,n=1001,A=1001,o=1006,r=1008,s=1023,a=1009,g=dt.DEFAULT_ANISOTROPY,c=""){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:as++}),this.uuid=Wn(),this.name="",this.source=new UA(e),this.mipmaps=[],this.mapping=t,this.channel=0,this.wrapS=n,this.wrapT=A,this.magFilter=o,this.minFilter=r,this.anisotropy=g,this.format=s,this.internalFormat=null,this.type=a,this.offset=new Re(0,0),this.repeat=new Re(1,1),this.center=new Re(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new ve,this.generateMipmaps=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=c,this.userData={},this.version=0,this.onUpdate=null,this.renderTarget=null,this.isRenderTargetTexture=!1,this.pmremVersion=0}get image(){return this.source.data}set image(e=null){this.source.data=e}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}clone(){return new this.constructor().copy(this)}copy(e){return this.name=e.name,this.source=e.source,this.mipmaps=e.mipmaps.slice(0),this.mapping=e.mapping,this.channel=e.channel,this.wrapS=e.wrapS,this.wrapT=e.wrapT,this.magFilter=e.magFilter,this.minFilter=e.minFilter,this.anisotropy=e.anisotropy,this.format=e.format,this.internalFormat=e.internalFormat,this.type=e.type,this.offset.copy(e.offset),this.repeat.copy(e.repeat),this.center.copy(e.center),this.rotation=e.rotation,this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrix.copy(e.matrix),this.generateMipmaps=e.generateMipmaps,this.premultiplyAlpha=e.premultiplyAlpha,this.flipY=e.flipY,this.unpackAlignment=e.unpackAlignment,this.colorSpace=e.colorSpace,this.renderTarget=e.renderTarget,this.isRenderTargetTexture=e.isRenderTargetTexture,this.userData=JSON.parse(JSON.stringify(e.userData)),this.needsUpdate=!0,this}toJSON(e){const t=e===void 0||typeof e=="string";if(!t&&e.textures[this.uuid]!==void 0)return e.textures[this.uuid];const n={metadata:{version:4.6,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(e).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(n.userData=this.userData),t||(e.textures[this.uuid]=n),n}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(e){if(this.mapping!==300)return e;if(e.applyMatrix3(this.matrix),e.x<0||e.x>1)switch(this.wrapS){case 1e3:e.x=e.x-Math.floor(e.x);break;case 1001:e.x=e.x<0?0:1;break;case 1002:Math.abs(Math.floor(e.x)%2)===1?e.x=Math.ceil(e.x)-e.x:e.x=e.x-Math.floor(e.x);break}if(e.y<0||e.y>1)switch(this.wrapT){case 1e3:e.y=e.y-Math.floor(e.y);break;case 1001:e.y=e.y<0?0:1;break;case 1002:Math.abs(Math.floor(e.y)%2)===1?e.y=Math.ceil(e.y)-e.y:e.y=e.y-Math.floor(e.y);break}return this.flipY&&(e.y=1-e.y),e}set needsUpdate(e){e===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(e){e===!0&&this.pmremVersion++}}dt.DEFAULT_IMAGE=null;dt.DEFAULT_MAPPING=300;dt.DEFAULT_ANISOTROPY=1;class At{constructor(e=0,t=0,n=0,A=1){At.prototype.isVector4=!0,this.x=e,this.y=t,this.z=n,this.w=A}get width(){return this.z}set width(e){this.z=e}get height(){return this.w}set height(e){this.w=e}set(e,t,n,A){return this.x=e,this.y=t,this.z=n,this.w=A,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this.w=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setW(e){return this.w=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;case 3:this.w=t;break;default:throw new Error("index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this.w=e.w!==void 0?e.w:1,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this.w+=e.w,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this.w+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this.w=e.w+t.w,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this.w+=e.w*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this.w-=e.w,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this.w-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this.w=e.w-t.w,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this.w*=e.w,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this.w*=e,this}applyMatrix4(e){const t=this.x,n=this.y,A=this.z,o=this.w,r=e.elements;return this.x=r[0]*t+r[4]*n+r[8]*A+r[12]*o,this.y=r[1]*t+r[5]*n+r[9]*A+r[13]*o,this.z=r[2]*t+r[6]*n+r[10]*A+r[14]*o,this.w=r[3]*t+r[7]*n+r[11]*A+r[15]*o,this}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this.w/=e.w,this}divideScalar(e){return this.multiplyScalar(1/e)}setAxisAngleFromQuaternion(e){this.w=2*Math.acos(e.w);const t=Math.sqrt(1-e.w*e.w);return t<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=e.x/t,this.y=e.y/t,this.z=e.z/t),this}setAxisAngleFromRotationMatrix(e){let t,n,A,o;const a=e.elements,g=a[0],c=a[4],u=a[8],h=a[1],f=a[5],d=a[9],I=a[2],B=a[6],l=a[10];if(Math.abs(c-h)<.01&&Math.abs(u-I)<.01&&Math.abs(d-B)<.01){if(Math.abs(c+h)<.1&&Math.abs(u+I)<.1&&Math.abs(d+B)<.1&&Math.abs(g+f+l-3)<.1)return this.set(1,0,0,0),this;t=Math.PI;const M=(g+1)/2,m=(f+1)/2,Q=(l+1)/2,F=(c+h)/4,D=(u+I)/4,y=(d+B)/4;return M>m&&M>Q?M<.01?(n=0,A=.707106781,o=.707106781):(n=Math.sqrt(M),A=F/n,o=D/n):m>Q?m<.01?(n=.707106781,A=0,o=.707106781):(A=Math.sqrt(m),n=F/A,o=y/A):Q<.01?(n=.707106781,A=.707106781,o=0):(o=Math.sqrt(Q),n=D/o,A=y/o),this.set(n,A,o,t),this}let S=Math.sqrt((B-d)*(B-d)+(u-I)*(u-I)+(h-c)*(h-c));return Math.abs(S)<.001&&(S=1),this.x=(B-d)/S,this.y=(u-I)/S,this.z=(h-c)/S,this.w=Math.acos((g+f+l-1)/2),this}setFromMatrixPosition(e){const t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this.w=t[15],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this.w=Math.min(this.w,e.w),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this.w=Math.max(this.w,e.w),this}clamp(e,t){return this.x=Ge(this.x,e.x,t.x),this.y=Ge(this.y,e.y,t.y),this.z=Ge(this.z,e.z,t.z),this.w=Ge(this.w,e.w,t.w),this}clampScalar(e,t){return this.x=Ge(this.x,e,t),this.y=Ge(this.y,e,t),this.z=Ge(this.z,e,t),this.w=Ge(this.w,e,t),this}clampLength(e,t){const n=this.length();return this.divideScalar(n||1).multiplyScalar(Ge(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z+this.w*e.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this.w+=(e.w-this.w)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this.z=e.z+(t.z-e.z)*n,this.w=e.w+(t.w-e.w)*n,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z&&e.w===this.w}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this.w=e[t+3],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e[t+3]=this.w,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this.w=e.getW(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}}class gs extends Nn{constructor(e=1,t=1,n={}){super(),this.isRenderTarget=!0,this.width=e,this.height=t,this.depth=1,this.scissor=new At(0,0,e,t),this.scissorTest=!1,this.viewport=new At(0,0,e,t);const A={width:e,height:t,depth:1};n=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:1006,depthBuffer:!0,stencilBuffer:!1,resolveDepthBuffer:!0,resolveStencilBuffer:!0,depthTexture:null,samples:0,count:1},n);const o=new dt(A,n.mapping,n.wrapS,n.wrapT,n.magFilter,n.minFilter,n.format,n.type,n.anisotropy,n.colorSpace);o.flipY=!1,o.generateMipmaps=n.generateMipmaps,o.internalFormat=n.internalFormat,this.textures=[];const r=n.count;for(let s=0;s<r;s++)this.textures[s]=o.clone(),this.textures[s].isRenderTargetTexture=!0,this.textures[s].renderTarget=this;this.depthBuffer=n.depthBuffer,this.stencilBuffer=n.stencilBuffer,this.resolveDepthBuffer=n.resolveDepthBuffer,this.resolveStencilBuffer=n.resolveStencilBuffer,this._depthTexture=null,this.depthTexture=n.depthTexture,this.samples=n.samples}get texture(){return this.textures[0]}set texture(e){this.textures[0]=e}set depthTexture(e){this._depthTexture!==null&&(this._depthTexture.renderTarget=null),e!==null&&(e.renderTarget=this),this._depthTexture=e}get depthTexture(){return this._depthTexture}setSize(e,t,n=1){if(this.width!==e||this.height!==t||this.depth!==n){this.width=e,this.height=t,this.depth=n;for(let A=0,o=this.textures.length;A<o;A++)this.textures[A].image.width=e,this.textures[A].image.height=t,this.textures[A].image.depth=n;this.dispose()}this.viewport.set(0,0,e,t),this.scissor.set(0,0,e,t)}clone(){return new this.constructor().copy(this)}copy(e){this.width=e.width,this.height=e.height,this.depth=e.depth,this.scissor.copy(e.scissor),this.scissorTest=e.scissorTest,this.viewport.copy(e.viewport),this.textures.length=0;for(let t=0,n=e.textures.length;t<n;t++){this.textures[t]=e.textures[t].clone(),this.textures[t].isRenderTargetTexture=!0,this.textures[t].renderTarget=this;const A=Object.assign({},e.textures[t].image);this.textures[t].source=new UA(A)}return this.depthBuffer=e.depthBuffer,this.stencilBuffer=e.stencilBuffer,this.resolveDepthBuffer=e.resolveDepthBuffer,this.resolveStencilBuffer=e.resolveStencilBuffer,e.depthTexture!==null&&(this.depthTexture=e.depthTexture.clone()),this.samples=e.samples,this}dispose(){this.dispatchEvent({type:"dispose"})}}class fn extends gs{constructor(e=1,t=1,n={}){super(e,t,n),this.isWebGLRenderTarget=!0}}class nr extends dt{constructor(e=null,t=1,n=1,A=1){super(null),this.isDataArrayTexture=!0,this.image={data:e,width:t,height:n,depth:A},this.magFilter=1003,this.minFilter=1003,this.wrapR=1001,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}addLayerUpdate(e){this.layerUpdates.add(e)}clearLayerUpdates(){this.layerUpdates.clear()}}class cs extends dt{constructor(e=null,t=1,n=1,A=1){super(null),this.isData3DTexture=!0,this.image={data:e,width:t,height:n,depth:A},this.magFilter=1003,this.minFilter=1003,this.wrapR=1001,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}}class ci{constructor(e=0,t=0,n=0,A=1){this.isQuaternion=!0,this._x=e,this._y=t,this._z=n,this._w=A}static slerpFlat(e,t,n,A,o,r,s){let a=n[A+0],g=n[A+1],c=n[A+2],u=n[A+3];const h=o[r+0],f=o[r+1],d=o[r+2],I=o[r+3];if(s===0){e[t+0]=a,e[t+1]=g,e[t+2]=c,e[t+3]=u;return}if(s===1){e[t+0]=h,e[t+1]=f,e[t+2]=d,e[t+3]=I;return}if(u!==I||a!==h||g!==f||c!==d){let B=1-s;const l=a*h+g*f+c*d+u*I,S=l>=0?1:-1,M=1-l*l;if(M>Number.EPSILON){const Q=Math.sqrt(M),F=Math.atan2(Q,l*S);B=Math.sin(B*F)/Q,s=Math.sin(s*F)/Q}const m=s*S;if(a=a*B+h*m,g=g*B+f*m,c=c*B+d*m,u=u*B+I*m,B===1-s){const Q=1/Math.sqrt(a*a+g*g+c*c+u*u);a*=Q,g*=Q,c*=Q,u*=Q}}e[t]=a,e[t+1]=g,e[t+2]=c,e[t+3]=u}static multiplyQuaternionsFlat(e,t,n,A,o,r){const s=n[A],a=n[A+1],g=n[A+2],c=n[A+3],u=o[r],h=o[r+1],f=o[r+2],d=o[r+3];return e[t]=s*d+c*u+a*f-g*h,e[t+1]=a*d+c*h+g*u-s*f,e[t+2]=g*d+c*f+s*h-a*u,e[t+3]=c*d-s*u-a*h-g*f,e}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get w(){return this._w}set w(e){this._w=e,this._onChangeCallback()}set(e,t,n,A){return this._x=e,this._y=t,this._z=n,this._w=A,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(e){return this._x=e.x,this._y=e.y,this._z=e.z,this._w=e.w,this._onChangeCallback(),this}setFromEuler(e,t=!0){const n=e._x,A=e._y,o=e._z,r=e._order,s=Math.cos,a=Math.sin,g=s(n/2),c=s(A/2),u=s(o/2),h=a(n/2),f=a(A/2),d=a(o/2);switch(r){case"XYZ":this._x=h*c*u+g*f*d,this._y=g*f*u-h*c*d,this._z=g*c*d+h*f*u,this._w=g*c*u-h*f*d;break;case"YXZ":this._x=h*c*u+g*f*d,this._y=g*f*u-h*c*d,this._z=g*c*d-h*f*u,this._w=g*c*u+h*f*d;break;case"ZXY":this._x=h*c*u-g*f*d,this._y=g*f*u+h*c*d,this._z=g*c*d+h*f*u,this._w=g*c*u-h*f*d;break;case"ZYX":this._x=h*c*u-g*f*d,this._y=g*f*u+h*c*d,this._z=g*c*d-h*f*u,this._w=g*c*u+h*f*d;break;case"YZX":this._x=h*c*u+g*f*d,this._y=g*f*u+h*c*d,this._z=g*c*d-h*f*u,this._w=g*c*u-h*f*d;break;case"XZY":this._x=h*c*u-g*f*d,this._y=g*f*u-h*c*d,this._z=g*c*d+h*f*u,this._w=g*c*u+h*f*d;break;default:console.warn("THREE.Quaternion: .setFromEuler() encountered an unknown order: "+r)}return t===!0&&this._onChangeCallback(),this}setFromAxisAngle(e,t){const n=t/2,A=Math.sin(n);return this._x=e.x*A,this._y=e.y*A,this._z=e.z*A,this._w=Math.cos(n),this._onChangeCallback(),this}setFromRotationMatrix(e){const t=e.elements,n=t[0],A=t[4],o=t[8],r=t[1],s=t[5],a=t[9],g=t[2],c=t[6],u=t[10],h=n+s+u;if(h>0){const f=.5/Math.sqrt(h+1);this._w=.25/f,this._x=(c-a)*f,this._y=(o-g)*f,this._z=(r-A)*f}else if(n>s&&n>u){const f=2*Math.sqrt(1+n-s-u);this._w=(c-a)/f,this._x=.25*f,this._y=(A+r)/f,this._z=(o+g)/f}else if(s>u){const f=2*Math.sqrt(1+s-n-u);this._w=(o-g)/f,this._x=(A+r)/f,this._y=.25*f,this._z=(a+c)/f}else{const f=2*Math.sqrt(1+u-n-s);this._w=(r-A)/f,this._x=(o+g)/f,this._y=(a+c)/f,this._z=.25*f}return this._onChangeCallback(),this}setFromUnitVectors(e,t){let n=e.dot(t)+1;return n<Number.EPSILON?(n=0,Math.abs(e.x)>Math.abs(e.z)?(this._x=-e.y,this._y=e.x,this._z=0,this._w=n):(this._x=0,this._y=-e.z,this._z=e.y,this._w=n)):(this._x=e.y*t.z-e.z*t.y,this._y=e.z*t.x-e.x*t.z,this._z=e.x*t.y-e.y*t.x,this._w=n),this.normalize()}angleTo(e){return 2*Math.acos(Math.abs(Ge(this.dot(e),-1,1)))}rotateTowards(e,t){const n=this.angleTo(e);if(n===0)return this;const A=Math.min(1,t/n);return this.slerp(e,A),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(e){return this._x*e._x+this._y*e._y+this._z*e._z+this._w*e._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let e=this.length();return e===0?(this._x=0,this._y=0,this._z=0,this._w=1):(e=1/e,this._x=this._x*e,this._y=this._y*e,this._z=this._z*e,this._w=this._w*e),this._onChangeCallback(),this}multiply(e){return this.multiplyQuaternions(this,e)}premultiply(e){return this.multiplyQuaternions(e,this)}multiplyQuaternions(e,t){const n=e._x,A=e._y,o=e._z,r=e._w,s=t._x,a=t._y,g=t._z,c=t._w;return this._x=n*c+r*s+A*g-o*a,this._y=A*c+r*a+o*s-n*g,this._z=o*c+r*g+n*a-A*s,this._w=r*c-n*s-A*a-o*g,this._onChangeCallback(),this}slerp(e,t){if(t===0)return this;if(t===1)return this.copy(e);const n=this._x,A=this._y,o=this._z,r=this._w;let s=r*e._w+n*e._x+A*e._y+o*e._z;if(s<0?(this._w=-e._w,this._x=-e._x,this._y=-e._y,this._z=-e._z,s=-s):this.copy(e),s>=1)return this._w=r,this._x=n,this._y=A,this._z=o,this;const a=1-s*s;if(a<=Number.EPSILON){const f=1-t;return this._w=f*r+t*this._w,this._x=f*n+t*this._x,this._y=f*A+t*this._y,this._z=f*o+t*this._z,this.normalize(),this}const g=Math.sqrt(a),c=Math.atan2(g,s),u=Math.sin((1-t)*c)/g,h=Math.sin(t*c)/g;return this._w=r*u+this._w*h,this._x=n*u+this._x*h,this._y=A*u+this._y*h,this._z=o*u+this._z*h,this._onChangeCallback(),this}slerpQuaternions(e,t,n){return this.copy(e).slerp(t,n)}random(){const e=2*Math.PI*Math.random(),t=2*Math.PI*Math.random(),n=Math.random(),A=Math.sqrt(1-n),o=Math.sqrt(n);return this.set(A*Math.sin(e),A*Math.cos(e),o*Math.sin(t),o*Math.cos(t))}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._w===this._w}fromArray(e,t=0){return this._x=e[t],this._y=e[t+1],this._z=e[t+2],this._w=e[t+3],this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._w,e}fromBufferAttribute(e,t){return this._x=e.getX(t),this._y=e.getY(t),this._z=e.getZ(t),this._w=e.getW(t),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}}class R{constructor(e=0,t=0,n=0){R.prototype.isVector3=!0,this.x=e,this.y=t,this.z=n}set(e,t,n){return n===void 0&&(n=this.z),this.x=e,this.y=t,this.z=n,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;default:throw new Error("index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this}multiplyVectors(e,t){return this.x=e.x*t.x,this.y=e.y*t.y,this.z=e.z*t.z,this}applyEuler(e){return this.applyQuaternion(eo.setFromEuler(e))}applyAxisAngle(e,t){return this.applyQuaternion(eo.setFromAxisAngle(e,t))}applyMatrix3(e){const t=this.x,n=this.y,A=this.z,o=e.elements;return this.x=o[0]*t+o[3]*n+o[6]*A,this.y=o[1]*t+o[4]*n+o[7]*A,this.z=o[2]*t+o[5]*n+o[8]*A,this}applyNormalMatrix(e){return this.applyMatrix3(e).normalize()}applyMatrix4(e){const t=this.x,n=this.y,A=this.z,o=e.elements,r=1/(o[3]*t+o[7]*n+o[11]*A+o[15]);return this.x=(o[0]*t+o[4]*n+o[8]*A+o[12])*r,this.y=(o[1]*t+o[5]*n+o[9]*A+o[13])*r,this.z=(o[2]*t+o[6]*n+o[10]*A+o[14])*r,this}applyQuaternion(e){const t=this.x,n=this.y,A=this.z,o=e.x,r=e.y,s=e.z,a=e.w,g=2*(r*A-s*n),c=2*(s*t-o*A),u=2*(o*n-r*t);return this.x=t+a*g+r*u-s*c,this.y=n+a*c+s*g-o*u,this.z=A+a*u+o*c-r*g,this}project(e){return this.applyMatrix4(e.matrixWorldInverse).applyMatrix4(e.projectionMatrix)}unproject(e){return this.applyMatrix4(e.projectionMatrixInverse).applyMatrix4(e.matrixWorld)}transformDirection(e){const t=this.x,n=this.y,A=this.z,o=e.elements;return this.x=o[0]*t+o[4]*n+o[8]*A,this.y=o[1]*t+o[5]*n+o[9]*A,this.z=o[2]*t+o[6]*n+o[10]*A,this.normalize()}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this}divideScalar(e){return this.multiplyScalar(1/e)}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this}clamp(e,t){return this.x=Ge(this.x,e.x,t.x),this.y=Ge(this.y,e.y,t.y),this.z=Ge(this.z,e.z,t.z),this}clampScalar(e,t){return this.x=Ge(this.x,e,t),this.y=Ge(this.y,e,t),this.z=Ge(this.z,e,t),this}clampLength(e,t){const n=this.length();return this.divideScalar(n||1).multiplyScalar(Ge(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this.z=e.z+(t.z-e.z)*n,this}cross(e){return this.crossVectors(this,e)}crossVectors(e,t){const n=e.x,A=e.y,o=e.z,r=t.x,s=t.y,a=t.z;return this.x=A*a-o*s,this.y=o*r-n*a,this.z=n*s-A*r,this}projectOnVector(e){const t=e.lengthSq();if(t===0)return this.set(0,0,0);const n=e.dot(this)/t;return this.copy(e).multiplyScalar(n)}projectOnPlane(e){return tA.copy(this).projectOnVector(e),this.sub(tA)}reflect(e){return this.sub(tA.copy(e).multiplyScalar(2*this.dot(e)))}angleTo(e){const t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;const n=this.dot(e)/t;return Math.acos(Ge(n,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){const t=this.x-e.x,n=this.y-e.y,A=this.z-e.z;return t*t+n*n+A*A}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)+Math.abs(this.z-e.z)}setFromSpherical(e){return this.setFromSphericalCoords(e.radius,e.phi,e.theta)}setFromSphericalCoords(e,t,n){const A=Math.sin(t)*e;return this.x=A*Math.sin(n),this.y=Math.cos(t)*e,this.z=A*Math.cos(n),this}setFromCylindrical(e){return this.setFromCylindricalCoords(e.radius,e.theta,e.y)}setFromCylindricalCoords(e,t,n){return this.x=e*Math.sin(t),this.y=n,this.z=e*Math.cos(t),this}setFromMatrixPosition(e){const t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this}setFromMatrixScale(e){const t=this.setFromMatrixColumn(e,0).length(),n=this.setFromMatrixColumn(e,1).length(),A=this.setFromMatrixColumn(e,2).length();return this.x=t,this.y=n,this.z=A,this}setFromMatrixColumn(e,t){return this.fromArray(e.elements,t*4)}setFromMatrix3Column(e,t){return this.fromArray(e.elements,t*3)}setFromEuler(e){return this.x=e._x,this.y=e._y,this.z=e._z,this}setFromColor(e){return this.x=e.r,this.y=e.g,this.z=e.b,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){const e=Math.random()*Math.PI*2,t=Math.random()*2-1,n=Math.sqrt(1-t*t);return this.x=n*Math.cos(e),this.y=t,this.z=n*Math.sin(e),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}}const tA=new R,eo=new ci;class pn{constructor(e=new R(1/0,1/0,1/0),t=new R(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=e,this.max=t}set(e,t){return this.min.copy(e),this.max.copy(t),this}setFromArray(e){this.makeEmpty();for(let t=0,n=e.length;t<n;t+=3)this.expandByPoint(Qt.fromArray(e,t));return this}setFromBufferAttribute(e){this.makeEmpty();for(let t=0,n=e.count;t<n;t++)this.expandByPoint(Qt.fromBufferAttribute(e,t));return this}setFromPoints(e){this.makeEmpty();for(let t=0,n=e.length;t<n;t++)this.expandByPoint(e[t]);return this}setFromCenterAndSize(e,t){const n=Qt.copy(t).multiplyScalar(.5);return this.min.copy(e).sub(n),this.max.copy(e).add(n),this}setFromObject(e,t=!1){return this.makeEmpty(),this.expandByObject(e,t)}clone(){return new this.constructor().copy(this)}copy(e){return this.min.copy(e.min),this.max.copy(e.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(e){return this.isEmpty()?e.set(0,0,0):e.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(e){return this.isEmpty()?e.set(0,0,0):e.subVectors(this.max,this.min)}expandByPoint(e){return this.min.min(e),this.max.max(e),this}expandByVector(e){return this.min.sub(e),this.max.add(e),this}expandByScalar(e){return this.min.addScalar(-e),this.max.addScalar(e),this}expandByObject(e,t=!1){e.updateWorldMatrix(!1,!1);const n=e.geometry;if(n!==void 0){const o=n.getAttribute("position");if(t===!0&&o!==void 0&&e.isInstancedMesh!==!0)for(let r=0,s=o.count;r<s;r++)e.isMesh===!0?e.getVertexPosition(r,Qt):Qt.fromBufferAttribute(o,r),Qt.applyMatrix4(e.matrixWorld),this.expandByPoint(Qt);else e.boundingBox!==void 0?(e.boundingBox===null&&e.computeBoundingBox(),Bi.copy(e.boundingBox)):(n.boundingBox===null&&n.computeBoundingBox(),Bi.copy(n.boundingBox)),Bi.applyMatrix4(e.matrixWorld),this.union(Bi)}const A=e.children;for(let o=0,r=A.length;o<r;o++)this.expandByObject(A[o],t);return this}containsPoint(e){return e.x>=this.min.x&&e.x<=this.max.x&&e.y>=this.min.y&&e.y<=this.max.y&&e.z>=this.min.z&&e.z<=this.max.z}containsBox(e){return this.min.x<=e.min.x&&e.max.x<=this.max.x&&this.min.y<=e.min.y&&e.max.y<=this.max.y&&this.min.z<=e.min.z&&e.max.z<=this.max.z}getParameter(e,t){return t.set((e.x-this.min.x)/(this.max.x-this.min.x),(e.y-this.min.y)/(this.max.y-this.min.y),(e.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(e){return e.max.x>=this.min.x&&e.min.x<=this.max.x&&e.max.y>=this.min.y&&e.min.y<=this.max.y&&e.max.z>=this.min.z&&e.min.z<=this.max.z}intersectsSphere(e){return this.clampPoint(e.center,Qt),Qt.distanceToSquared(e.center)<=e.radius*e.radius}intersectsPlane(e){let t,n;return e.normal.x>0?(t=e.normal.x*this.min.x,n=e.normal.x*this.max.x):(t=e.normal.x*this.max.x,n=e.normal.x*this.min.x),e.normal.y>0?(t+=e.normal.y*this.min.y,n+=e.normal.y*this.max.y):(t+=e.normal.y*this.max.y,n+=e.normal.y*this.min.y),e.normal.z>0?(t+=e.normal.z*this.min.z,n+=e.normal.z*this.max.z):(t+=e.normal.z*this.max.z,n+=e.normal.z*this.min.z),t<=-e.constant&&n>=-e.constant}intersectsTriangle(e){if(this.isEmpty())return!1;this.getCenter(Jn),fi.subVectors(this.max,Jn),In.subVectors(e.a,Jn),wn.subVectors(e.b,Jn),Mn.subVectors(e.c,Jn),zt.subVectors(wn,In),qt.subVectors(Mn,wn),on.subVectors(In,Mn);let t=[0,-zt.z,zt.y,0,-qt.z,qt.y,0,-on.z,on.y,zt.z,0,-zt.x,qt.z,0,-qt.x,on.z,0,-on.x,-zt.y,zt.x,0,-qt.y,qt.x,0,-on.y,on.x,0];return!nA(t,In,wn,Mn,fi)||(t=[1,0,0,0,1,0,0,0,1],!nA(t,In,wn,Mn,fi))?!1:(di.crossVectors(zt,qt),t=[di.x,di.y,di.z],nA(t,In,wn,Mn,fi))}clampPoint(e,t){return t.copy(e).clamp(this.min,this.max)}distanceToPoint(e){return this.clampPoint(e,Qt).distanceTo(e)}getBoundingSphere(e){return this.isEmpty()?e.makeEmpty():(this.getCenter(e.center),e.radius=this.getSize(Qt).length()*.5),e}intersect(e){return this.min.max(e.min),this.max.min(e.max),this.isEmpty()&&this.makeEmpty(),this}union(e){return this.min.min(e.min),this.max.max(e.max),this}applyMatrix4(e){return this.isEmpty()?this:(Wt[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(e),Wt[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(e),Wt[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(e),Wt[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(e),Wt[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(e),Wt[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(e),Wt[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(e),Wt[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(e),this.setFromPoints(Wt),this)}translate(e){return this.min.add(e),this.max.add(e),this}equals(e){return e.min.equals(this.min)&&e.max.equals(this.max)}}const Wt=[new R,new R,new R,new R,new R,new R,new R,new R],Qt=new R,Bi=new pn,In=new R,wn=new R,Mn=new R,zt=new R,qt=new R,on=new R,Jn=new R,fi=new R,di=new R,rn=new R;function nA(i,e,t,n,A){for(let o=0,r=i.length-3;o<=r;o+=3){rn.fromArray(i,o);const s=A.x*Math.abs(rn.x)+A.y*Math.abs(rn.y)+A.z*Math.abs(rn.z),a=e.dot(rn),g=t.dot(rn),c=n.dot(rn);if(Math.max(-Math.max(a,g,c),Math.min(a,g,c))>s)return!1}return!0}const ls=new pn,Xn=new R,iA=new R;class Kn{constructor(e=new R,t=-1){this.isSphere=!0,this.center=e,this.radius=t}set(e,t){return this.center.copy(e),this.radius=t,this}setFromPoints(e,t){const n=this.center;t!==void 0?n.copy(t):ls.setFromPoints(e).getCenter(n);let A=0;for(let o=0,r=e.length;o<r;o++)A=Math.max(A,n.distanceToSquared(e[o]));return this.radius=Math.sqrt(A),this}copy(e){return this.center.copy(e.center),this.radius=e.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(e){return e.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(e){return e.distanceTo(this.center)-this.radius}intersectsSphere(e){const t=this.radius+e.radius;return e.center.distanceToSquared(this.center)<=t*t}intersectsBox(e){return e.intersectsSphere(this)}intersectsPlane(e){return Math.abs(e.distanceToPoint(this.center))<=this.radius}clampPoint(e,t){const n=this.center.distanceToSquared(e);return t.copy(e),n>this.radius*this.radius&&(t.sub(this.center).normalize(),t.multiplyScalar(this.radius).add(this.center)),t}getBoundingBox(e){return this.isEmpty()?(e.makeEmpty(),e):(e.set(this.center,this.center),e.expandByScalar(this.radius),e)}applyMatrix4(e){return this.center.applyMatrix4(e),this.radius=this.radius*e.getMaxScaleOnAxis(),this}translate(e){return this.center.add(e),this}expandByPoint(e){if(this.isEmpty())return this.center.copy(e),this.radius=0,this;Xn.subVectors(e,this.center);const t=Xn.lengthSq();if(t>this.radius*this.radius){const n=Math.sqrt(t),A=(n-this.radius)*.5;this.center.addScaledVector(Xn,A/n),this.radius+=A}return this}union(e){return e.isEmpty()?this:this.isEmpty()?(this.copy(e),this):(this.center.equals(e.center)===!0?this.radius=Math.max(this.radius,e.radius):(iA.subVectors(e.center,this.center).setLength(e.radius),this.expandByPoint(Xn.copy(e.center).add(iA)),this.expandByPoint(Xn.copy(e.center).sub(iA))),this)}equals(e){return e.center.equals(this.center)&&e.radius===this.radius}clone(){return new this.constructor().copy(this)}}const Kt=new R,AA=new R,pi=new R,Zt=new R,oA=new R,Ci=new R,rA=new R;class bA{constructor(e=new R,t=new R(0,0,-1)){this.origin=e,this.direction=t}set(e,t){return this.origin.copy(e),this.direction.copy(t),this}copy(e){return this.origin.copy(e.origin),this.direction.copy(e.direction),this}at(e,t){return t.copy(this.origin).addScaledVector(this.direction,e)}lookAt(e){return this.direction.copy(e).sub(this.origin).normalize(),this}recast(e){return this.origin.copy(this.at(e,Kt)),this}closestPointToPoint(e,t){t.subVectors(e,this.origin);const n=t.dot(this.direction);return n<0?t.copy(this.origin):t.copy(this.origin).addScaledVector(this.direction,n)}distanceToPoint(e){return Math.sqrt(this.distanceSqToPoint(e))}distanceSqToPoint(e){const t=Kt.subVectors(e,this.origin).dot(this.direction);return t<0?this.origin.distanceToSquared(e):(Kt.copy(this.origin).addScaledVector(this.direction,t),Kt.distanceToSquared(e))}distanceSqToSegment(e,t,n,A){AA.copy(e).add(t).multiplyScalar(.5),pi.copy(t).sub(e).normalize(),Zt.copy(this.origin).sub(AA);const o=e.distanceTo(t)*.5,r=-this.direction.dot(pi),s=Zt.dot(this.direction),a=-Zt.dot(pi),g=Zt.lengthSq(),c=Math.abs(1-r*r);let u,h,f,d;if(c>0)if(u=r*a-s,h=r*s-a,d=o*c,u>=0)if(h>=-d)if(h<=d){const I=1/c;u*=I,h*=I,f=u*(u+r*h+2*s)+h*(r*u+h+2*a)+g}else h=o,u=Math.max(0,-(r*h+s)),f=-u*u+h*(h+2*a)+g;else h=-o,u=Math.max(0,-(r*h+s)),f=-u*u+h*(h+2*a)+g;else h<=-d?(u=Math.max(0,-(-r*o+s)),h=u>0?-o:Math.min(Math.max(-o,-a),o),f=-u*u+h*(h+2*a)+g):h<=d?(u=0,h=Math.min(Math.max(-o,-a),o),f=h*(h+2*a)+g):(u=Math.max(0,-(r*o+s)),h=u>0?o:Math.min(Math.max(-o,-a),o),f=-u*u+h*(h+2*a)+g);else h=r>0?-o:o,u=Math.max(0,-(r*h+s)),f=-u*u+h*(h+2*a)+g;return n&&n.copy(this.origin).addScaledVector(this.direction,u),A&&A.copy(AA).addScaledVector(pi,h),f}intersectSphere(e,t){Kt.subVectors(e.center,this.origin);const n=Kt.dot(this.direction),A=Kt.dot(Kt)-n*n,o=e.radius*e.radius;if(A>o)return null;const r=Math.sqrt(o-A),s=n-r,a=n+r;return a<0?null:s<0?this.at(a,t):this.at(s,t)}intersectsSphere(e){return this.distanceSqToPoint(e.center)<=e.radius*e.radius}distanceToPlane(e){const t=e.normal.dot(this.direction);if(t===0)return e.distanceToPoint(this.origin)===0?0:null;const n=-(this.origin.dot(e.normal)+e.constant)/t;return n>=0?n:null}intersectPlane(e,t){const n=this.distanceToPlane(e);return n===null?null:this.at(n,t)}intersectsPlane(e){const t=e.distanceToPoint(this.origin);return t===0||e.normal.dot(this.direction)*t<0}intersectBox(e,t){let n,A,o,r,s,a;const g=1/this.direction.x,c=1/this.direction.y,u=1/this.direction.z,h=this.origin;return g>=0?(n=(e.min.x-h.x)*g,A=(e.max.x-h.x)*g):(n=(e.max.x-h.x)*g,A=(e.min.x-h.x)*g),c>=0?(o=(e.min.y-h.y)*c,r=(e.max.y-h.y)*c):(o=(e.max.y-h.y)*c,r=(e.min.y-h.y)*c),n>r||o>A||((o>n||isNaN(n))&&(n=o),(r<A||isNaN(A))&&(A=r),u>=0?(s=(e.min.z-h.z)*u,a=(e.max.z-h.z)*u):(s=(e.max.z-h.z)*u,a=(e.min.z-h.z)*u),n>a||s>A)||((s>n||n!==n)&&(n=s),(a<A||A!==A)&&(A=a),A<0)?null:this.at(n>=0?n:A,t)}intersectsBox(e){return this.intersectBox(e,Kt)!==null}intersectTriangle(e,t,n,A,o){oA.subVectors(t,e),Ci.subVectors(n,e),rA.crossVectors(oA,Ci);let r=this.direction.dot(rA),s;if(r>0){if(A)return null;s=1}else if(r<0)s=-1,r=-r;else return null;Zt.subVectors(this.origin,e);const a=s*this.direction.dot(Ci.crossVectors(Zt,Ci));if(a<0)return null;const g=s*this.direction.dot(oA.cross(Zt));if(g<0||a+g>r)return null;const c=-s*Zt.dot(rA);return c<0?null:this.at(c/r,o)}applyMatrix4(e){return this.origin.applyMatrix4(e),this.direction.transformDirection(e),this}equals(e){return e.origin.equals(this.origin)&&e.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}}class qe{constructor(e,t,n,A,o,r,s,a,g,c,u,h,f,d,I,B){qe.prototype.isMatrix4=!0,this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],e!==void 0&&this.set(e,t,n,A,o,r,s,a,g,c,u,h,f,d,I,B)}set(e,t,n,A,o,r,s,a,g,c,u,h,f,d,I,B){const l=this.elements;return l[0]=e,l[4]=t,l[8]=n,l[12]=A,l[1]=o,l[5]=r,l[9]=s,l[13]=a,l[2]=g,l[6]=c,l[10]=u,l[14]=h,l[3]=f,l[7]=d,l[11]=I,l[15]=B,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new qe().fromArray(this.elements)}copy(e){const t=this.elements,n=e.elements;return t[0]=n[0],t[1]=n[1],t[2]=n[2],t[3]=n[3],t[4]=n[4],t[5]=n[5],t[6]=n[6],t[7]=n[7],t[8]=n[8],t[9]=n[9],t[10]=n[10],t[11]=n[11],t[12]=n[12],t[13]=n[13],t[14]=n[14],t[15]=n[15],this}copyPosition(e){const t=this.elements,n=e.elements;return t[12]=n[12],t[13]=n[13],t[14]=n[14],this}setFromMatrix3(e){const t=e.elements;return this.set(t[0],t[3],t[6],0,t[1],t[4],t[7],0,t[2],t[5],t[8],0,0,0,0,1),this}extractBasis(e,t,n){return e.setFromMatrixColumn(this,0),t.setFromMatrixColumn(this,1),n.setFromMatrixColumn(this,2),this}makeBasis(e,t,n){return this.set(e.x,t.x,n.x,0,e.y,t.y,n.y,0,e.z,t.z,n.z,0,0,0,0,1),this}extractRotation(e){const t=this.elements,n=e.elements,A=1/_n.setFromMatrixColumn(e,0).length(),o=1/_n.setFromMatrixColumn(e,1).length(),r=1/_n.setFromMatrixColumn(e,2).length();return t[0]=n[0]*A,t[1]=n[1]*A,t[2]=n[2]*A,t[3]=0,t[4]=n[4]*o,t[5]=n[5]*o,t[6]=n[6]*o,t[7]=0,t[8]=n[8]*r,t[9]=n[9]*r,t[10]=n[10]*r,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromEuler(e){const t=this.elements,n=e.x,A=e.y,o=e.z,r=Math.cos(n),s=Math.sin(n),a=Math.cos(A),g=Math.sin(A),c=Math.cos(o),u=Math.sin(o);if(e.order==="XYZ"){const h=r*c,f=r*u,d=s*c,I=s*u;t[0]=a*c,t[4]=-a*u,t[8]=g,t[1]=f+d*g,t[5]=h-I*g,t[9]=-s*a,t[2]=I-h*g,t[6]=d+f*g,t[10]=r*a}else if(e.order==="YXZ"){const h=a*c,f=a*u,d=g*c,I=g*u;t[0]=h+I*s,t[4]=d*s-f,t[8]=r*g,t[1]=r*u,t[5]=r*c,t[9]=-s,t[2]=f*s-d,t[6]=I+h*s,t[10]=r*a}else if(e.order==="ZXY"){const h=a*c,f=a*u,d=g*c,I=g*u;t[0]=h-I*s,t[4]=-r*u,t[8]=d+f*s,t[1]=f+d*s,t[5]=r*c,t[9]=I-h*s,t[2]=-r*g,t[6]=s,t[10]=r*a}else if(e.order==="ZYX"){const h=r*c,f=r*u,d=s*c,I=s*u;t[0]=a*c,t[4]=d*g-f,t[8]=h*g+I,t[1]=a*u,t[5]=I*g+h,t[9]=f*g-d,t[2]=-g,t[6]=s*a,t[10]=r*a}else if(e.order==="YZX"){const h=r*a,f=r*g,d=s*a,I=s*g;t[0]=a*c,t[4]=I-h*u,t[8]=d*u+f,t[1]=u,t[5]=r*c,t[9]=-s*c,t[2]=-g*c,t[6]=f*u+d,t[10]=h-I*u}else if(e.order==="XZY"){const h=r*a,f=r*g,d=s*a,I=s*g;t[0]=a*c,t[4]=-u,t[8]=g*c,t[1]=h*u+I,t[5]=r*c,t[9]=f*u-d,t[2]=d*u-f,t[6]=s*c,t[10]=I*u+h}return t[3]=0,t[7]=0,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromQuaternion(e){return this.compose(hs,e,us)}lookAt(e,t,n){const A=this.elements;return Mt.subVectors(e,t),Mt.lengthSq()===0&&(Mt.z=1),Mt.normalize(),jt.crossVectors(n,Mt),jt.lengthSq()===0&&(Math.abs(n.z)===1?Mt.x+=1e-4:Mt.z+=1e-4,Mt.normalize(),jt.crossVectors(n,Mt)),jt.normalize(),mi.crossVectors(Mt,jt),A[0]=jt.x,A[4]=mi.x,A[8]=Mt.x,A[1]=jt.y,A[5]=mi.y,A[9]=Mt.y,A[2]=jt.z,A[6]=mi.z,A[10]=Mt.z,this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){const n=e.elements,A=t.elements,o=this.elements,r=n[0],s=n[4],a=n[8],g=n[12],c=n[1],u=n[5],h=n[9],f=n[13],d=n[2],I=n[6],B=n[10],l=n[14],S=n[3],M=n[7],m=n[11],Q=n[15],F=A[0],D=A[4],y=A[8],w=A[12],C=A[1],v=A[5],H=A[9],P=A[13],W=A[2],z=A[6],K=A[10],$=A[14],N=A[3],Ae=A[7],ce=A[11],Ce=A[15];return o[0]=r*F+s*C+a*W+g*N,o[4]=r*D+s*v+a*z+g*Ae,o[8]=r*y+s*H+a*K+g*ce,o[12]=r*w+s*P+a*$+g*Ce,o[1]=c*F+u*C+h*W+f*N,o[5]=c*D+u*v+h*z+f*Ae,o[9]=c*y+u*H+h*K+f*ce,o[13]=c*w+u*P+h*$+f*Ce,o[2]=d*F+I*C+B*W+l*N,o[6]=d*D+I*v+B*z+l*Ae,o[10]=d*y+I*H+B*K+l*ce,o[14]=d*w+I*P+B*$+l*Ce,o[3]=S*F+M*C+m*W+Q*N,o[7]=S*D+M*v+m*z+Q*Ae,o[11]=S*y+M*H+m*K+Q*ce,o[15]=S*w+M*P+m*$+Q*Ce,this}multiplyScalar(e){const t=this.elements;return t[0]*=e,t[4]*=e,t[8]*=e,t[12]*=e,t[1]*=e,t[5]*=e,t[9]*=e,t[13]*=e,t[2]*=e,t[6]*=e,t[10]*=e,t[14]*=e,t[3]*=e,t[7]*=e,t[11]*=e,t[15]*=e,this}determinant(){const e=this.elements,t=e[0],n=e[4],A=e[8],o=e[12],r=e[1],s=e[5],a=e[9],g=e[13],c=e[2],u=e[6],h=e[10],f=e[14],d=e[3],I=e[7],B=e[11],l=e[15];return d*(+o*a*u-A*g*u-o*s*h+n*g*h+A*s*f-n*a*f)+I*(+t*a*f-t*g*h+o*r*h-A*r*f+A*g*c-o*a*c)+B*(+t*g*u-t*s*f-o*r*u+n*r*f+o*s*c-n*g*c)+l*(-A*s*c-t*a*u+t*s*h+A*r*u-n*r*h+n*a*c)}transpose(){const e=this.elements;let t;return t=e[1],e[1]=e[4],e[4]=t,t=e[2],e[2]=e[8],e[8]=t,t=e[6],e[6]=e[9],e[9]=t,t=e[3],e[3]=e[12],e[12]=t,t=e[7],e[7]=e[13],e[13]=t,t=e[11],e[11]=e[14],e[14]=t,this}setPosition(e,t,n){const A=this.elements;return e.isVector3?(A[12]=e.x,A[13]=e.y,A[14]=e.z):(A[12]=e,A[13]=t,A[14]=n),this}invert(){const e=this.elements,t=e[0],n=e[1],A=e[2],o=e[3],r=e[4],s=e[5],a=e[6],g=e[7],c=e[8],u=e[9],h=e[10],f=e[11],d=e[12],I=e[13],B=e[14],l=e[15],S=u*B*g-I*h*g+I*a*f-s*B*f-u*a*l+s*h*l,M=d*h*g-c*B*g-d*a*f+r*B*f+c*a*l-r*h*l,m=c*I*g-d*u*g+d*s*f-r*I*f-c*s*l+r*u*l,Q=d*u*a-c*I*a-d*s*h+r*I*h+c*s*B-r*u*B,F=t*S+n*M+A*m+o*Q;if(F===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);const D=1/F;return e[0]=S*D,e[1]=(I*h*o-u*B*o-I*A*f+n*B*f+u*A*l-n*h*l)*D,e[2]=(s*B*o-I*a*o+I*A*g-n*B*g-s*A*l+n*a*l)*D,e[3]=(u*a*o-s*h*o-u*A*g+n*h*g+s*A*f-n*a*f)*D,e[4]=M*D,e[5]=(c*B*o-d*h*o+d*A*f-t*B*f-c*A*l+t*h*l)*D,e[6]=(d*a*o-r*B*o-d*A*g+t*B*g+r*A*l-t*a*l)*D,e[7]=(r*h*o-c*a*o+c*A*g-t*h*g-r*A*f+t*a*f)*D,e[8]=m*D,e[9]=(d*u*o-c*I*o-d*n*f+t*I*f+c*n*l-t*u*l)*D,e[10]=(r*I*o-d*s*o+d*n*g-t*I*g-r*n*l+t*s*l)*D,e[11]=(c*s*o-r*u*o-c*n*g+t*u*g+r*n*f-t*s*f)*D,e[12]=Q*D,e[13]=(c*I*A-d*u*A+d*n*h-t*I*h-c*n*B+t*u*B)*D,e[14]=(d*s*A-r*I*A-d*n*a+t*I*a+r*n*B-t*s*B)*D,e[15]=(r*u*A-c*s*A+c*n*a-t*u*a-r*n*h+t*s*h)*D,this}scale(e){const t=this.elements,n=e.x,A=e.y,o=e.z;return t[0]*=n,t[4]*=A,t[8]*=o,t[1]*=n,t[5]*=A,t[9]*=o,t[2]*=n,t[6]*=A,t[10]*=o,t[3]*=n,t[7]*=A,t[11]*=o,this}getMaxScaleOnAxis(){const e=this.elements,t=e[0]*e[0]+e[1]*e[1]+e[2]*e[2],n=e[4]*e[4]+e[5]*e[5]+e[6]*e[6],A=e[8]*e[8]+e[9]*e[9]+e[10]*e[10];return Math.sqrt(Math.max(t,n,A))}makeTranslation(e,t,n){return e.isVector3?this.set(1,0,0,e.x,0,1,0,e.y,0,0,1,e.z,0,0,0,1):this.set(1,0,0,e,0,1,0,t,0,0,1,n,0,0,0,1),this}makeRotationX(e){const t=Math.cos(e),n=Math.sin(e);return this.set(1,0,0,0,0,t,-n,0,0,n,t,0,0,0,0,1),this}makeRotationY(e){const t=Math.cos(e),n=Math.sin(e);return this.set(t,0,n,0,0,1,0,0,-n,0,t,0,0,0,0,1),this}makeRotationZ(e){const t=Math.cos(e),n=Math.sin(e);return this.set(t,-n,0,0,n,t,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(e,t){const n=Math.cos(t),A=Math.sin(t),o=1-n,r=e.x,s=e.y,a=e.z,g=o*r,c=o*s;return this.set(g*r+n,g*s-A*a,g*a+A*s,0,g*s+A*a,c*s+n,c*a-A*r,0,g*a-A*s,c*a+A*r,o*a*a+n,0,0,0,0,1),this}makeScale(e,t,n){return this.set(e,0,0,0,0,t,0,0,0,0,n,0,0,0,0,1),this}makeShear(e,t,n,A,o,r){return this.set(1,n,o,0,e,1,r,0,t,A,1,0,0,0,0,1),this}compose(e,t,n){const A=this.elements,o=t._x,r=t._y,s=t._z,a=t._w,g=o+o,c=r+r,u=s+s,h=o*g,f=o*c,d=o*u,I=r*c,B=r*u,l=s*u,S=a*g,M=a*c,m=a*u,Q=n.x,F=n.y,D=n.z;return A[0]=(1-(I+l))*Q,A[1]=(f+m)*Q,A[2]=(d-M)*Q,A[3]=0,A[4]=(f-m)*F,A[5]=(1-(h+l))*F,A[6]=(B+S)*F,A[7]=0,A[8]=(d+M)*D,A[9]=(B-S)*D,A[10]=(1-(h+I))*D,A[11]=0,A[12]=e.x,A[13]=e.y,A[14]=e.z,A[15]=1,this}decompose(e,t,n){const A=this.elements;let o=_n.set(A[0],A[1],A[2]).length();const r=_n.set(A[4],A[5],A[6]).length(),s=_n.set(A[8],A[9],A[10]).length();this.determinant()<0&&(o=-o),e.x=A[12],e.y=A[13],e.z=A[14],Gt.copy(this);const g=1/o,c=1/r,u=1/s;return Gt.elements[0]*=g,Gt.elements[1]*=g,Gt.elements[2]*=g,Gt.elements[4]*=c,Gt.elements[5]*=c,Gt.elements[6]*=c,Gt.elements[8]*=u,Gt.elements[9]*=u,Gt.elements[10]*=u,t.setFromRotationMatrix(Gt),n.x=o,n.y=r,n.z=s,this}makePerspective(e,t,n,A,o,r,s=2e3){const a=this.elements,g=2*o/(t-e),c=2*o/(n-A),u=(t+e)/(t-e),h=(n+A)/(n-A);let f,d;if(s===2e3)f=-(r+o)/(r-o),d=-2*r*o/(r-o);else if(s===2001)f=-r/(r-o),d=-r*o/(r-o);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+s);return a[0]=g,a[4]=0,a[8]=u,a[12]=0,a[1]=0,a[5]=c,a[9]=h,a[13]=0,a[2]=0,a[6]=0,a[10]=f,a[14]=d,a[3]=0,a[7]=0,a[11]=-1,a[15]=0,this}makeOrthographic(e,t,n,A,o,r,s=2e3){const a=this.elements,g=1/(t-e),c=1/(n-A),u=1/(r-o),h=(t+e)*g,f=(n+A)*c;let d,I;if(s===2e3)d=(r+o)*u,I=-2*u;else if(s===2001)d=o*u,I=-1*u;else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+s);return a[0]=2*g,a[4]=0,a[8]=0,a[12]=-h,a[1]=0,a[5]=2*c,a[9]=0,a[13]=-f,a[2]=0,a[6]=0,a[10]=I,a[14]=-d,a[3]=0,a[7]=0,a[11]=0,a[15]=1,this}equals(e){const t=this.elements,n=e.elements;for(let A=0;A<16;A++)if(t[A]!==n[A])return!1;return!0}fromArray(e,t=0){for(let n=0;n<16;n++)this.elements[n]=e[n+t];return this}toArray(e=[],t=0){const n=this.elements;return e[t]=n[0],e[t+1]=n[1],e[t+2]=n[2],e[t+3]=n[3],e[t+4]=n[4],e[t+5]=n[5],e[t+6]=n[6],e[t+7]=n[7],e[t+8]=n[8],e[t+9]=n[9],e[t+10]=n[10],e[t+11]=n[11],e[t+12]=n[12],e[t+13]=n[13],e[t+14]=n[14],e[t+15]=n[15],e}}const _n=new R,Gt=new qe,hs=new R(0,0,0),us=new R(1,1,1),jt=new R,mi=new R,Mt=new R,to=new qe,no=new ci;class Pt{constructor(e=0,t=0,n=0,A=Pt.DEFAULT_ORDER){this.isEuler=!0,this._x=e,this._y=t,this._z=n,this._order=A}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get order(){return this._order}set order(e){this._order=e,this._onChangeCallback()}set(e,t,n,A=this._order){return this._x=e,this._y=t,this._z=n,this._order=A,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(e){return this._x=e._x,this._y=e._y,this._z=e._z,this._order=e._order,this._onChangeCallback(),this}setFromRotationMatrix(e,t=this._order,n=!0){const A=e.elements,o=A[0],r=A[4],s=A[8],a=A[1],g=A[5],c=A[9],u=A[2],h=A[6],f=A[10];switch(t){case"XYZ":this._y=Math.asin(Ge(s,-1,1)),Math.abs(s)<.9999999?(this._x=Math.atan2(-c,f),this._z=Math.atan2(-r,o)):(this._x=Math.atan2(h,g),this._z=0);break;case"YXZ":this._x=Math.asin(-Ge(c,-1,1)),Math.abs(c)<.9999999?(this._y=Math.atan2(s,f),this._z=Math.atan2(a,g)):(this._y=Math.atan2(-u,o),this._z=0);break;case"ZXY":this._x=Math.asin(Ge(h,-1,1)),Math.abs(h)<.9999999?(this._y=Math.atan2(-u,f),this._z=Math.atan2(-r,g)):(this._y=0,this._z=Math.atan2(a,o));break;case"ZYX":this._y=Math.asin(-Ge(u,-1,1)),Math.abs(u)<.9999999?(this._x=Math.atan2(h,f),this._z=Math.atan2(a,o)):(this._x=0,this._z=Math.atan2(-r,g));break;case"YZX":this._z=Math.asin(Ge(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(-c,g),this._y=Math.atan2(-u,o)):(this._x=0,this._y=Math.atan2(s,f));break;case"XZY":this._z=Math.asin(-Ge(r,-1,1)),Math.abs(r)<.9999999?(this._x=Math.atan2(h,g),this._y=Math.atan2(s,o)):(this._x=Math.atan2(-c,f),this._y=0);break;default:console.warn("THREE.Euler: .setFromRotationMatrix() encountered an unknown order: "+t)}return this._order=t,n===!0&&this._onChangeCallback(),this}setFromQuaternion(e,t,n){return to.makeRotationFromQuaternion(e),this.setFromRotationMatrix(to,t,n)}setFromVector3(e,t=this._order){return this.set(e.x,e.y,e.z,t)}reorder(e){return no.setFromEuler(this),this.setFromQuaternion(no,e)}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._order===this._order}fromArray(e){return this._x=e[0],this._y=e[1],this._z=e[2],e[3]!==void 0&&(this._order=e[3]),this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._order,e}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}}Pt.DEFAULT_ORDER="XYZ";class LA{constructor(){this.mask=1}set(e){this.mask=(1<<e|0)>>>0}enable(e){this.mask|=1<<e|0}enableAll(){this.mask=-1}toggle(e){this.mask^=1<<e|0}disable(e){this.mask&=~(1<<e|0)}disableAll(){this.mask=0}test(e){return(this.mask&e.mask)!==0}isEnabled(e){return(this.mask&(1<<e|0))!==0}}let Bs=0;const io=new R,Sn=new ci,Vt=new qe,Ei=new R,zn=new R,fs=new R,ds=new ci,Ao=new R(1,0,0),oo=new R(0,1,0),ro=new R(0,0,1),so={type:"added"},ps={type:"removed"},Fn={type:"childadded",child:null},sA={type:"childremoved",child:null};class lt extends Nn{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:Bs++}),this.uuid=Wn(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=lt.DEFAULT_UP.clone();const e=new R,t=new Pt,n=new ci,A=new R(1,1,1);function o(){n.setFromEuler(t,!1)}function r(){t.setFromQuaternion(n,void 0,!1)}t._onChange(o),n._onChange(r),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:e},rotation:{configurable:!0,enumerable:!0,value:t},quaternion:{configurable:!0,enumerable:!0,value:n},scale:{configurable:!0,enumerable:!0,value:A},modelViewMatrix:{value:new qe},normalMatrix:{value:new ve}}),this.matrix=new qe,this.matrixWorld=new qe,this.matrixAutoUpdate=lt.DEFAULT_MATRIX_AUTO_UPDATE,this.matrixWorldAutoUpdate=lt.DEFAULT_MATRIX_WORLD_AUTO_UPDATE,this.matrixWorldNeedsUpdate=!1,this.layers=new LA,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.userData={}}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(e){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(e),this.matrix.decompose(this.position,this.quaternion,this.scale)}applyQuaternion(e){return this.quaternion.premultiply(e),this}setRotationFromAxisAngle(e,t){this.quaternion.setFromAxisAngle(e,t)}setRotationFromEuler(e){this.quaternion.setFromEuler(e,!0)}setRotationFromMatrix(e){this.quaternion.setFromRotationMatrix(e)}setRotationFromQuaternion(e){this.quaternion.copy(e)}rotateOnAxis(e,t){return Sn.setFromAxisAngle(e,t),this.quaternion.multiply(Sn),this}rotateOnWorldAxis(e,t){return Sn.setFromAxisAngle(e,t),this.quaternion.premultiply(Sn),this}rotateX(e){return this.rotateOnAxis(Ao,e)}rotateY(e){return this.rotateOnAxis(oo,e)}rotateZ(e){return this.rotateOnAxis(ro,e)}translateOnAxis(e,t){return io.copy(e).applyQuaternion(this.quaternion),this.position.add(io.multiplyScalar(t)),this}translateX(e){return this.translateOnAxis(Ao,e)}translateY(e){return this.translateOnAxis(oo,e)}translateZ(e){return this.translateOnAxis(ro,e)}localToWorld(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(this.matrixWorld)}worldToLocal(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(Vt.copy(this.matrixWorld).invert())}lookAt(e,t,n){e.isVector3?Ei.copy(e):Ei.set(e,t,n);const A=this.parent;this.updateWorldMatrix(!0,!1),zn.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?Vt.lookAt(zn,Ei,this.up):Vt.lookAt(Ei,zn,this.up),this.quaternion.setFromRotationMatrix(Vt),A&&(Vt.extractRotation(A.matrixWorld),Sn.setFromRotationMatrix(Vt),this.quaternion.premultiply(Sn.invert()))}add(e){if(arguments.length>1){for(let t=0;t<arguments.length;t++)this.add(arguments[t]);return this}return e===this?(console.error("THREE.Object3D.add: object can't be added as a child of itself.",e),this):(e&&e.isObject3D?(e.removeFromParent(),e.parent=this,this.children.push(e),e.dispatchEvent(so),Fn.child=e,this.dispatchEvent(Fn),Fn.child=null):console.error("THREE.Object3D.add: object not an instance of THREE.Object3D.",e),this)}remove(e){if(arguments.length>1){for(let n=0;n<arguments.length;n++)this.remove(arguments[n]);return this}const t=this.children.indexOf(e);return t!==-1&&(e.parent=null,this.children.splice(t,1),e.dispatchEvent(ps),sA.child=e,this.dispatchEvent(sA),sA.child=null),this}removeFromParent(){const e=this.parent;return e!==null&&e.remove(this),this}clear(){return this.remove(...this.children)}attach(e){return this.updateWorldMatrix(!0,!1),Vt.copy(this.matrixWorld).invert(),e.parent!==null&&(e.parent.updateWorldMatrix(!0,!1),Vt.multiply(e.parent.matrixWorld)),e.applyMatrix4(Vt),e.removeFromParent(),e.parent=this,this.children.push(e),e.updateWorldMatrix(!1,!0),e.dispatchEvent(so),Fn.child=e,this.dispatchEvent(Fn),Fn.child=null,this}getObjectById(e){return this.getObjectByProperty("id",e)}getObjectByName(e){return this.getObjectByProperty("name",e)}getObjectByProperty(e,t){if(this[e]===t)return this;for(let n=0,A=this.children.length;n<A;n++){const r=this.children[n].getObjectByProperty(e,t);if(r!==void 0)return r}}getObjectsByProperty(e,t,n=[]){this[e]===t&&n.push(this);const A=this.children;for(let o=0,r=A.length;o<r;o++)A[o].getObjectsByProperty(e,t,n);return n}getWorldPosition(e){return this.updateWorldMatrix(!0,!1),e.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(zn,e,fs),e}getWorldScale(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(zn,ds,e),e}getWorldDirection(e){this.updateWorldMatrix(!0,!1);const t=this.matrixWorld.elements;return e.set(t[8],t[9],t[10]).normalize()}raycast(){}traverse(e){e(this);const t=this.children;for(let n=0,A=t.length;n<A;n++)t[n].traverse(e)}traverseVisible(e){if(this.visible===!1)return;e(this);const t=this.children;for(let n=0,A=t.length;n<A;n++)t[n].traverseVisible(e)}traverseAncestors(e){const t=this.parent;t!==null&&(e(t),t.traverseAncestors(e))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale),this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(e){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||e)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,e=!0);const t=this.children;for(let n=0,A=t.length;n<A;n++)t[n].updateMatrixWorld(e)}updateWorldMatrix(e,t){const n=this.parent;if(e===!0&&n!==null&&n.updateWorldMatrix(!0,!1),this.matrixAutoUpdate&&this.updateMatrix(),this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),t===!0){const A=this.children;for(let o=0,r=A.length;o<r;o++)A[o].updateWorldMatrix(!1,!0)}}toJSON(e){const t=e===void 0||typeof e=="string",n={};t&&(e={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},n.metadata={version:4.6,type:"Object",generator:"Object3D.toJSON"});const A={};A.uuid=this.uuid,A.type=this.type,this.name!==""&&(A.name=this.name),this.castShadow===!0&&(A.castShadow=!0),this.receiveShadow===!0&&(A.receiveShadow=!0),this.visible===!1&&(A.visible=!1),this.frustumCulled===!1&&(A.frustumCulled=!1),this.renderOrder!==0&&(A.renderOrder=this.renderOrder),Object.keys(this.userData).length>0&&(A.userData=this.userData),A.layers=this.layers.mask,A.matrix=this.matrix.toArray(),A.up=this.up.toArray(),this.matrixAutoUpdate===!1&&(A.matrixAutoUpdate=!1),this.isInstancedMesh&&(A.type="InstancedMesh",A.count=this.count,A.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(A.instanceColor=this.instanceColor.toJSON())),this.isBatchedMesh&&(A.type="BatchedMesh",A.perObjectFrustumCulled=this.perObjectFrustumCulled,A.sortObjects=this.sortObjects,A.drawRanges=this._drawRanges,A.reservedRanges=this._reservedRanges,A.visibility=this._visibility,A.active=this._active,A.bounds=this._bounds.map(s=>({boxInitialized:s.boxInitialized,boxMin:s.box.min.toArray(),boxMax:s.box.max.toArray(),sphereInitialized:s.sphereInitialized,sphereRadius:s.sphere.radius,sphereCenter:s.sphere.center.toArray()})),A.maxInstanceCount=this._maxInstanceCount,A.maxVertexCount=this._maxVertexCount,A.maxIndexCount=this._maxIndexCount,A.geometryInitialized=this._geometryInitialized,A.geometryCount=this._geometryCount,A.matricesTexture=this._matricesTexture.toJSON(e),this._colorsTexture!==null&&(A.colorsTexture=this._colorsTexture.toJSON(e)),this.boundingSphere!==null&&(A.boundingSphere={center:A.boundingSphere.center.toArray(),radius:A.boundingSphere.radius}),this.boundingBox!==null&&(A.boundingBox={min:A.boundingBox.min.toArray(),max:A.boundingBox.max.toArray()}));function o(s,a){return s[a.uuid]===void 0&&(s[a.uuid]=a.toJSON(e)),a.uuid}if(this.isScene)this.background&&(this.background.isColor?A.background=this.background.toJSON():this.background.isTexture&&(A.background=this.background.toJSON(e).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(A.environment=this.environment.toJSON(e).uuid);else if(this.isMesh||this.isLine||this.isPoints){A.geometry=o(e.geometries,this.geometry);const s=this.geometry.parameters;if(s!==void 0&&s.shapes!==void 0){const a=s.shapes;if(Array.isArray(a))for(let g=0,c=a.length;g<c;g++){const u=a[g];o(e.shapes,u)}else o(e.shapes,a)}}if(this.isSkinnedMesh&&(A.bindMode=this.bindMode,A.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(o(e.skeletons,this.skeleton),A.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){const s=[];for(let a=0,g=this.material.length;a<g;a++)s.push(o(e.materials,this.material[a]));A.material=s}else A.material=o(e.materials,this.material);if(this.children.length>0){A.children=[];for(let s=0;s<this.children.length;s++)A.children.push(this.children[s].toJSON(e).object)}if(this.animations.length>0){A.animations=[];for(let s=0;s<this.animations.length;s++){const a=this.animations[s];A.animations.push(o(e.animations,a))}}if(t){const s=r(e.geometries),a=r(e.materials),g=r(e.textures),c=r(e.images),u=r(e.shapes),h=r(e.skeletons),f=r(e.animations),d=r(e.nodes);s.length>0&&(n.geometries=s),a.length>0&&(n.materials=a),g.length>0&&(n.textures=g),c.length>0&&(n.images=c),u.length>0&&(n.shapes=u),h.length>0&&(n.skeletons=h),f.length>0&&(n.animations=f),d.length>0&&(n.nodes=d)}return n.object=A,n;function r(s){const a=[];for(const g in s){const c=s[g];delete c.metadata,a.push(c)}return a}}clone(e){return new this.constructor().copy(this,e)}copy(e,t=!0){if(this.name=e.name,this.up.copy(e.up),this.position.copy(e.position),this.rotation.order=e.rotation.order,this.quaternion.copy(e.quaternion),this.scale.copy(e.scale),this.matrix.copy(e.matrix),this.matrixWorld.copy(e.matrixWorld),this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrixWorldAutoUpdate=e.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=e.matrixWorldNeedsUpdate,this.layers.mask=e.layers.mask,this.visible=e.visible,this.castShadow=e.castShadow,this.receiveShadow=e.receiveShadow,this.frustumCulled=e.frustumCulled,this.renderOrder=e.renderOrder,this.animations=e.animations.slice(),this.userData=JSON.parse(JSON.stringify(e.userData)),t===!0)for(let n=0;n<e.children.length;n++){const A=e.children[n];this.add(A.clone())}return this}}lt.DEFAULT_UP=new R(0,1,0);lt.DEFAULT_MATRIX_AUTO_UPDATE=!0;lt.DEFAULT_MATRIX_WORLD_AUTO_UPDATE=!0;const Yt=new R,kt=new R,aA=new R,Jt=new R,Dn=new R,xn=new R,ao=new R,gA=new R,cA=new R,lA=new R,hA=new At,uA=new At,BA=new At;class Ut{constructor(e=new R,t=new R,n=new R){this.a=e,this.b=t,this.c=n}static getNormal(e,t,n,A){A.subVectors(n,t),Yt.subVectors(e,t),A.cross(Yt);const o=A.lengthSq();return o>0?A.multiplyScalar(1/Math.sqrt(o)):A.set(0,0,0)}static getBarycoord(e,t,n,A,o){Yt.subVectors(A,t),kt.subVectors(n,t),aA.subVectors(e,t);const r=Yt.dot(Yt),s=Yt.dot(kt),a=Yt.dot(aA),g=kt.dot(kt),c=kt.dot(aA),u=r*g-s*s;if(u===0)return o.set(0,0,0),null;const h=1/u,f=(g*a-s*c)*h,d=(r*c-s*a)*h;return o.set(1-f-d,d,f)}static containsPoint(e,t,n,A){return this.getBarycoord(e,t,n,A,Jt)===null?!1:Jt.x>=0&&Jt.y>=0&&Jt.x+Jt.y<=1}static getInterpolation(e,t,n,A,o,r,s,a){return this.getBarycoord(e,t,n,A,Jt)===null?(a.x=0,a.y=0,"z"in a&&(a.z=0),"w"in a&&(a.w=0),null):(a.setScalar(0),a.addScaledVector(o,Jt.x),a.addScaledVector(r,Jt.y),a.addScaledVector(s,Jt.z),a)}static getInterpolatedAttribute(e,t,n,A,o,r){return hA.setScalar(0),uA.setScalar(0),BA.setScalar(0),hA.fromBufferAttribute(e,t),uA.fromBufferAttribute(e,n),BA.fromBufferAttribute(e,A),r.setScalar(0),r.addScaledVector(hA,o.x),r.addScaledVector(uA,o.y),r.addScaledVector(BA,o.z),r}static isFrontFacing(e,t,n,A){return Yt.subVectors(n,t),kt.subVectors(e,t),Yt.cross(kt).dot(A)<0}set(e,t,n){return this.a.copy(e),this.b.copy(t),this.c.copy(n),this}setFromPointsAndIndices(e,t,n,A){return this.a.copy(e[t]),this.b.copy(e[n]),this.c.copy(e[A]),this}setFromAttributeAndIndices(e,t,n,A){return this.a.fromBufferAttribute(e,t),this.b.fromBufferAttribute(e,n),this.c.fromBufferAttribute(e,A),this}clone(){return new this.constructor().copy(this)}copy(e){return this.a.copy(e.a),this.b.copy(e.b),this.c.copy(e.c),this}getArea(){return Yt.subVectors(this.c,this.b),kt.subVectors(this.a,this.b),Yt.cross(kt).length()*.5}getMidpoint(e){return e.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(e){return Ut.getNormal(this.a,this.b,this.c,e)}getPlane(e){return e.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(e,t){return Ut.getBarycoord(e,this.a,this.b,this.c,t)}getInterpolation(e,t,n,A,o){return Ut.getInterpolation(e,this.a,this.b,this.c,t,n,A,o)}containsPoint(e){return Ut.containsPoint(e,this.a,this.b,this.c)}isFrontFacing(e){return Ut.isFrontFacing(this.a,this.b,this.c,e)}intersectsBox(e){return e.intersectsTriangle(this)}closestPointToPoint(e,t){const n=this.a,A=this.b,o=this.c;let r,s;Dn.subVectors(A,n),xn.subVectors(o,n),gA.subVectors(e,n);const a=Dn.dot(gA),g=xn.dot(gA);if(a<=0&&g<=0)return t.copy(n);cA.subVectors(e,A);const c=Dn.dot(cA),u=xn.dot(cA);if(c>=0&&u<=c)return t.copy(A);const h=a*u-c*g;if(h<=0&&a>=0&&c<=0)return r=a/(a-c),t.copy(n).addScaledVector(Dn,r);lA.subVectors(e,o);const f=Dn.dot(lA),d=xn.dot(lA);if(d>=0&&f<=d)return t.copy(o);const I=f*g-a*d;if(I<=0&&g>=0&&d<=0)return s=g/(g-d),t.copy(n).addScaledVector(xn,s);const B=c*d-f*u;if(B<=0&&u-c>=0&&f-d>=0)return ao.subVectors(o,A),s=(u-c)/(u-c+(f-d)),t.copy(A).addScaledVector(ao,s);const l=1/(B+I+h);return r=I*l,s=h*l,t.copy(n).addScaledVector(Dn,r).addScaledVector(xn,s)}equals(e){return e.a.equals(this.a)&&e.b.equals(this.b)&&e.c.equals(this.c)}}const ir={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},$t={h:0,s:0,l:0},Ii={h:0,s:0,l:0};function fA(i,e,t){return t<0&&(t+=1),t>1&&(t-=1),t<1/6?i+(e-i)*6*t:t<1/2?e:t<2/3?i+(e-i)*6*(2/3-t):i}class Ye{constructor(e,t,n){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(e,t,n)}set(e,t,n){if(t===void 0&&n===void 0){const A=e;A&&A.isColor?this.copy(A):typeof A=="number"?this.setHex(A):typeof A=="string"&&this.setStyle(A)}else this.setRGB(e,t,n);return this}setScalar(e){return this.r=e,this.g=e,this.b=e,this}setHex(e,t=vt){return e=Math.floor(e),this.r=(e>>16&255)/255,this.g=(e>>8&255)/255,this.b=(e&255)/255,We.toWorkingColorSpace(this,t),this}setRGB(e,t,n,A=We.workingColorSpace){return this.r=e,this.g=t,this.b=n,We.toWorkingColorSpace(this,A),this}setHSL(e,t,n,A=We.workingColorSpace){if(e=RA(e,1),t=Ge(t,0,1),n=Ge(n,0,1),t===0)this.r=this.g=this.b=n;else{const o=n<=.5?n*(1+t):n+t-n*t,r=2*n-o;this.r=fA(r,o,e+1/3),this.g=fA(r,o,e),this.b=fA(r,o,e-1/3)}return We.toWorkingColorSpace(this,A),this}setStyle(e,t=vt){function n(o){o!==void 0&&parseFloat(o)<1&&console.warn("THREE.Color: Alpha component of "+e+" will be ignored.")}let A;if(A=/^(\w+)\(([^\)]*)\)/.exec(e)){let o;const r=A[1],s=A[2];switch(r){case"rgb":case"rgba":if(o=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(s))return n(o[4]),this.setRGB(Math.min(255,parseInt(o[1],10))/255,Math.min(255,parseInt(o[2],10))/255,Math.min(255,parseInt(o[3],10))/255,t);if(o=/^\s*(\d+)\%\s*,\s*(\d+)\%\s*,\s*(\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(s))return n(o[4]),this.setRGB(Math.min(100,parseInt(o[1],10))/100,Math.min(100,parseInt(o[2],10))/100,Math.min(100,parseInt(o[3],10))/100,t);break;case"hsl":case"hsla":if(o=/^\s*(\d*\.?\d+)\s*,\s*(\d*\.?\d+)\%\s*,\s*(\d*\.?\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(s))return n(o[4]),this.setHSL(parseFloat(o[1])/360,parseFloat(o[2])/100,parseFloat(o[3])/100,t);break;default:console.warn("THREE.Color: Unknown color model "+e)}}else if(A=/^\#([A-Fa-f\d]+)$/.exec(e)){const o=A[1],r=o.length;if(r===3)return this.setRGB(parseInt(o.charAt(0),16)/15,parseInt(o.charAt(1),16)/15,parseInt(o.charAt(2),16)/15,t);if(r===6)return this.setHex(parseInt(o,16),t);console.warn("THREE.Color: Invalid hex color "+e)}else if(e&&e.length>0)return this.setColorName(e,t);return this}setColorName(e,t=vt){const n=ir[e.toLowerCase()];return n!==void 0?this.setHex(n,t):console.warn("THREE.Color: Unknown color "+e),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(e){return this.r=e.r,this.g=e.g,this.b=e.b,this}copySRGBToLinear(e){return this.r=Xt(e.r),this.g=Xt(e.g),this.b=Xt(e.b),this}copyLinearToSRGB(e){return this.r=Pn(e.r),this.g=Pn(e.g),this.b=Pn(e.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(e=vt){return We.fromWorkingColorSpace(ft.copy(this),e),Math.round(Ge(ft.r*255,0,255))*65536+Math.round(Ge(ft.g*255,0,255))*256+Math.round(Ge(ft.b*255,0,255))}getHexString(e=vt){return("000000"+this.getHex(e).toString(16)).slice(-6)}getHSL(e,t=We.workingColorSpace){We.fromWorkingColorSpace(ft.copy(this),t);const n=ft.r,A=ft.g,o=ft.b,r=Math.max(n,A,o),s=Math.min(n,A,o);let a,g;const c=(s+r)/2;if(s===r)a=0,g=0;else{const u=r-s;switch(g=c<=.5?u/(r+s):u/(2-r-s),r){case n:a=(A-o)/u+(A<o?6:0);break;case A:a=(o-n)/u+2;break;case o:a=(n-A)/u+4;break}a/=6}return e.h=a,e.s=g,e.l=c,e}getRGB(e,t=We.workingColorSpace){return We.fromWorkingColorSpace(ft.copy(this),t),e.r=ft.r,e.g=ft.g,e.b=ft.b,e}getStyle(e=vt){We.fromWorkingColorSpace(ft.copy(this),e);const t=ft.r,n=ft.g,A=ft.b;return e!==vt?`color(${e} ${t.toFixed(3)} ${n.toFixed(3)} ${A.toFixed(3)})`:`rgb(${Math.round(t*255)},${Math.round(n*255)},${Math.round(A*255)})`}offsetHSL(e,t,n){return this.getHSL($t),this.setHSL($t.h+e,$t.s+t,$t.l+n)}add(e){return this.r+=e.r,this.g+=e.g,this.b+=e.b,this}addColors(e,t){return this.r=e.r+t.r,this.g=e.g+t.g,this.b=e.b+t.b,this}addScalar(e){return this.r+=e,this.g+=e,this.b+=e,this}sub(e){return this.r=Math.max(0,this.r-e.r),this.g=Math.max(0,this.g-e.g),this.b=Math.max(0,this.b-e.b),this}multiply(e){return this.r*=e.r,this.g*=e.g,this.b*=e.b,this}multiplyScalar(e){return this.r*=e,this.g*=e,this.b*=e,this}lerp(e,t){return this.r+=(e.r-this.r)*t,this.g+=(e.g-this.g)*t,this.b+=(e.b-this.b)*t,this}lerpColors(e,t,n){return this.r=e.r+(t.r-e.r)*n,this.g=e.g+(t.g-e.g)*n,this.b=e.b+(t.b-e.b)*n,this}lerpHSL(e,t){this.getHSL($t),e.getHSL(Ii);const n=Ai($t.h,Ii.h,t),A=Ai($t.s,Ii.s,t),o=Ai($t.l,Ii.l,t);return this.setHSL(n,A,o),this}setFromVector3(e){return this.r=e.x,this.g=e.y,this.b=e.z,this}applyMatrix3(e){const t=this.r,n=this.g,A=this.b,o=e.elements;return this.r=o[0]*t+o[3]*n+o[6]*A,this.g=o[1]*t+o[4]*n+o[7]*A,this.b=o[2]*t+o[5]*n+o[8]*A,this}equals(e){return e.r===this.r&&e.g===this.g&&e.b===this.b}fromArray(e,t=0){return this.r=e[t],this.g=e[t+1],this.b=e[t+2],this}toArray(e=[],t=0){return e[t]=this.r,e[t+1]=this.g,e[t+2]=this.b,e}fromBufferAttribute(e,t){return this.r=e.getX(t),this.g=e.getY(t),this.b=e.getZ(t),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}}const ft=new Ye;Ye.NAMES=ir;let Cs=0;class Cn extends Nn{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:Cs++}),this.uuid=Wn(),this.name="",this.type="Material",this.blending=1,this.side=0,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=204,this.blendDst=205,this.blendEquation=100,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new Ye(0,0,0),this.blendAlpha=0,this.depthFunc=3,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=519,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=7680,this.stencilZFail=7680,this.stencilZPass=7680,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(e){this._alphaTest>0!=e>0&&this.version++,this._alphaTest=e}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(e){if(e!==void 0)for(const t in e){const n=e[t];if(n===void 0){console.warn(`THREE.Material: parameter '${t}' has value of undefined.`);continue}const A=this[t];if(A===void 0){console.warn(`THREE.Material: '${t}' is not a property of THREE.${this.type}.`);continue}A&&A.isColor?A.set(n):A&&A.isVector3&&n&&n.isVector3?A.copy(n):this[t]=n}}toJSON(e){const t=e===void 0||typeof e=="string";t&&(e={textures:{},images:{}});const n={metadata:{version:4.6,type:"Material",generator:"Material.toJSON"}};n.uuid=this.uuid,n.type=this.type,this.name!==""&&(n.name=this.name),this.color&&this.color.isColor&&(n.color=this.color.getHex()),this.roughness!==void 0&&(n.roughness=this.roughness),this.metalness!==void 0&&(n.metalness=this.metalness),this.sheen!==void 0&&(n.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(n.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(n.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(n.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&this.emissiveIntensity!==1&&(n.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(n.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(n.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(n.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(n.shininess=this.shininess),this.clearcoat!==void 0&&(n.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(n.clearcoatRoughness=this.clearcoatRoughness),this.clearcoatMap&&this.clearcoatMap.isTexture&&(n.clearcoatMap=this.clearcoatMap.toJSON(e).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(n.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(e).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(n.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(e).uuid,n.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.dispersion!==void 0&&(n.dispersion=this.dispersion),this.iridescence!==void 0&&(n.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(n.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessRange!==void 0&&(n.iridescenceThicknessRange=this.iridescenceThicknessRange),this.iridescenceMap&&this.iridescenceMap.isTexture&&(n.iridescenceMap=this.iridescenceMap.toJSON(e).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(n.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(e).uuid),this.anisotropy!==void 0&&(n.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(n.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(n.anisotropyMap=this.anisotropyMap.toJSON(e).uuid),this.map&&this.map.isTexture&&(n.map=this.map.toJSON(e).uuid),this.matcap&&this.matcap.isTexture&&(n.matcap=this.matcap.toJSON(e).uuid),this.alphaMap&&this.alphaMap.isTexture&&(n.alphaMap=this.alphaMap.toJSON(e).uuid),this.lightMap&&this.lightMap.isTexture&&(n.lightMap=this.lightMap.toJSON(e).uuid,n.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(n.aoMap=this.aoMap.toJSON(e).uuid,n.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(n.bumpMap=this.bumpMap.toJSON(e).uuid,n.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(n.normalMap=this.normalMap.toJSON(e).uuid,n.normalMapType=this.normalMapType,n.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(n.displacementMap=this.displacementMap.toJSON(e).uuid,n.displacementScale=this.displacementScale,n.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(n.roughnessMap=this.roughnessMap.toJSON(e).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(n.metalnessMap=this.metalnessMap.toJSON(e).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(n.emissiveMap=this.emissiveMap.toJSON(e).uuid),this.specularMap&&this.specularMap.isTexture&&(n.specularMap=this.specularMap.toJSON(e).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(n.specularIntensityMap=this.specularIntensityMap.toJSON(e).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(n.specularColorMap=this.specularColorMap.toJSON(e).uuid),this.envMap&&this.envMap.isTexture&&(n.envMap=this.envMap.toJSON(e).uuid,this.combine!==void 0&&(n.combine=this.combine)),this.envMapRotation!==void 0&&(n.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(n.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(n.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(n.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(n.gradientMap=this.gradientMap.toJSON(e).uuid),this.transmission!==void 0&&(n.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(n.transmissionMap=this.transmissionMap.toJSON(e).uuid),this.thickness!==void 0&&(n.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(n.thicknessMap=this.thicknessMap.toJSON(e).uuid),this.attenuationDistance!==void 0&&this.attenuationDistance!==1/0&&(n.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(n.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(n.size=this.size),this.shadowSide!==null&&(n.shadowSide=this.shadowSide),this.sizeAttenuation!==void 0&&(n.sizeAttenuation=this.sizeAttenuation),this.blending!==1&&(n.blending=this.blending),this.side!==0&&(n.side=this.side),this.vertexColors===!0&&(n.vertexColors=!0),this.opacity<1&&(n.opacity=this.opacity),this.transparent===!0&&(n.transparent=!0),this.blendSrc!==204&&(n.blendSrc=this.blendSrc),this.blendDst!==205&&(n.blendDst=this.blendDst),this.blendEquation!==100&&(n.blendEquation=this.blendEquation),this.blendSrcAlpha!==null&&(n.blendSrcAlpha=this.blendSrcAlpha),this.blendDstAlpha!==null&&(n.blendDstAlpha=this.blendDstAlpha),this.blendEquationAlpha!==null&&(n.blendEquationAlpha=this.blendEquationAlpha),this.blendColor&&this.blendColor.isColor&&(n.blendColor=this.blendColor.getHex()),this.blendAlpha!==0&&(n.blendAlpha=this.blendAlpha),this.depthFunc!==3&&(n.depthFunc=this.depthFunc),this.depthTest===!1&&(n.depthTest=this.depthTest),this.depthWrite===!1&&(n.depthWrite=this.depthWrite),this.colorWrite===!1&&(n.colorWrite=this.colorWrite),this.stencilWriteMask!==255&&(n.stencilWriteMask=this.stencilWriteMask),this.stencilFunc!==519&&(n.stencilFunc=this.stencilFunc),this.stencilRef!==0&&(n.stencilRef=this.stencilRef),this.stencilFuncMask!==255&&(n.stencilFuncMask=this.stencilFuncMask),this.stencilFail!==7680&&(n.stencilFail=this.stencilFail),this.stencilZFail!==7680&&(n.stencilZFail=this.stencilZFail),this.stencilZPass!==7680&&(n.stencilZPass=this.stencilZPass),this.stencilWrite===!0&&(n.stencilWrite=this.stencilWrite),this.rotation!==void 0&&this.rotation!==0&&(n.rotation=this.rotation),this.polygonOffset===!0&&(n.polygonOffset=!0),this.polygonOffsetFactor!==0&&(n.polygonOffsetFactor=this.polygonOffsetFactor),this.polygonOffsetUnits!==0&&(n.polygonOffsetUnits=this.polygonOffsetUnits),this.linewidth!==void 0&&this.linewidth!==1&&(n.linewidth=this.linewidth),this.dashSize!==void 0&&(n.dashSize=this.dashSize),this.gapSize!==void 0&&(n.gapSize=this.gapSize),this.scale!==void 0&&(n.scale=this.scale),this.dithering===!0&&(n.dithering=!0),this.alphaTest>0&&(n.alphaTest=this.alphaTest),this.alphaHash===!0&&(n.alphaHash=!0),this.alphaToCoverage===!0&&(n.alphaToCoverage=!0),this.premultipliedAlpha===!0&&(n.premultipliedAlpha=!0),this.forceSinglePass===!0&&(n.forceSinglePass=!0),this.wireframe===!0&&(n.wireframe=!0),this.wireframeLinewidth>1&&(n.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!=="round"&&(n.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!=="round"&&(n.wireframeLinejoin=this.wireframeLinejoin),this.flatShading===!0&&(n.flatShading=!0),this.visible===!1&&(n.visible=!1),this.toneMapped===!1&&(n.toneMapped=!1),this.fog===!1&&(n.fog=!1),Object.keys(this.userData).length>0&&(n.userData=this.userData);function A(o){const r=[];for(const s in o){const a=o[s];delete a.metadata,r.push(a)}return r}if(t){const o=A(e.textures),r=A(e.images);o.length>0&&(n.textures=o),r.length>0&&(n.images=r)}return n}clone(){return new this.constructor().copy(this)}copy(e){this.name=e.name,this.blending=e.blending,this.side=e.side,this.vertexColors=e.vertexColors,this.opacity=e.opacity,this.transparent=e.transparent,this.blendSrc=e.blendSrc,this.blendDst=e.blendDst,this.blendEquation=e.blendEquation,this.blendSrcAlpha=e.blendSrcAlpha,this.blendDstAlpha=e.blendDstAlpha,this.blendEquationAlpha=e.blendEquationAlpha,this.blendColor.copy(e.blendColor),this.blendAlpha=e.blendAlpha,this.depthFunc=e.depthFunc,this.depthTest=e.depthTest,this.depthWrite=e.depthWrite,this.stencilWriteMask=e.stencilWriteMask,this.stencilFunc=e.stencilFunc,this.stencilRef=e.stencilRef,this.stencilFuncMask=e.stencilFuncMask,this.stencilFail=e.stencilFail,this.stencilZFail=e.stencilZFail,this.stencilZPass=e.stencilZPass,this.stencilWrite=e.stencilWrite;const t=e.clippingPlanes;let n=null;if(t!==null){const A=t.length;n=new Array(A);for(let o=0;o!==A;++o)n[o]=t[o].clone()}return this.clippingPlanes=n,this.clipIntersection=e.clipIntersection,this.clipShadows=e.clipShadows,this.shadowSide=e.shadowSide,this.colorWrite=e.colorWrite,this.precision=e.precision,this.polygonOffset=e.polygonOffset,this.polygonOffsetFactor=e.polygonOffsetFactor,this.polygonOffsetUnits=e.polygonOffsetUnits,this.dithering=e.dithering,this.alphaTest=e.alphaTest,this.alphaHash=e.alphaHash,this.alphaToCoverage=e.alphaToCoverage,this.premultipliedAlpha=e.premultipliedAlpha,this.forceSinglePass=e.forceSinglePass,this.visible=e.visible,this.toneMapped=e.toneMapped,this.userData=JSON.parse(JSON.stringify(e.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(e){e===!0&&this.version++}onBuild(){console.warn("Material: onBuild() has been removed.")}}class Ar extends Cn{constructor(e){super(),this.isMeshBasicMaterial=!0,this.type="MeshBasicMaterial",this.color=new Ye(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new Pt,this.combine=0,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.specularMap=e.specularMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.combine=e.combine,this.reflectivity=e.reflectivity,this.refractionRatio=e.refractionRatio,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.fog=e.fog,this}}const st=new R,wi=new Re;let ms=0;class Lt{constructor(e,t,n=!1){if(Array.isArray(e))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,Object.defineProperty(this,"id",{value:ms++}),this.name="",this.array=e,this.itemSize=t,this.count=e!==void 0?e.length/t:0,this.normalized=n,this.usage=35044,this.updateRanges=[],this.gpuType=1015,this.version=0}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.name=e.name,this.array=new e.array.constructor(e.array),this.itemSize=e.itemSize,this.count=e.count,this.normalized=e.normalized,this.usage=e.usage,this.gpuType=e.gpuType,this}copyAt(e,t,n){e*=this.itemSize,n*=t.itemSize;for(let A=0,o=this.itemSize;A<o;A++)this.array[e+A]=t.array[n+A];return this}copyArray(e){return this.array.set(e),this}applyMatrix3(e){if(this.itemSize===2)for(let t=0,n=this.count;t<n;t++)wi.fromBufferAttribute(this,t),wi.applyMatrix3(e),this.setXY(t,wi.x,wi.y);else if(this.itemSize===3)for(let t=0,n=this.count;t<n;t++)st.fromBufferAttribute(this,t),st.applyMatrix3(e),this.setXYZ(t,st.x,st.y,st.z);return this}applyMatrix4(e){for(let t=0,n=this.count;t<n;t++)st.fromBufferAttribute(this,t),st.applyMatrix4(e),this.setXYZ(t,st.x,st.y,st.z);return this}applyNormalMatrix(e){for(let t=0,n=this.count;t<n;t++)st.fromBufferAttribute(this,t),st.applyNormalMatrix(e),this.setXYZ(t,st.x,st.y,st.z);return this}transformDirection(e){for(let t=0,n=this.count;t<n;t++)st.fromBufferAttribute(this,t),st.transformDirection(e),this.setXYZ(t,st.x,st.y,st.z);return this}set(e,t=0){return this.array.set(e,t),this}getComponent(e,t){let n=this.array[e*this.itemSize+t];return this.normalized&&(n=Yn(n,this.array)),n}setComponent(e,t,n){return this.normalized&&(n=Ct(n,this.array)),this.array[e*this.itemSize+t]=n,this}getX(e){let t=this.array[e*this.itemSize];return this.normalized&&(t=Yn(t,this.array)),t}setX(e,t){return this.normalized&&(t=Ct(t,this.array)),this.array[e*this.itemSize]=t,this}getY(e){let t=this.array[e*this.itemSize+1];return this.normalized&&(t=Yn(t,this.array)),t}setY(e,t){return this.normalized&&(t=Ct(t,this.array)),this.array[e*this.itemSize+1]=t,this}getZ(e){let t=this.array[e*this.itemSize+2];return this.normalized&&(t=Yn(t,this.array)),t}setZ(e,t){return this.normalized&&(t=Ct(t,this.array)),this.array[e*this.itemSize+2]=t,this}getW(e){let t=this.array[e*this.itemSize+3];return this.normalized&&(t=Yn(t,this.array)),t}setW(e,t){return this.normalized&&(t=Ct(t,this.array)),this.array[e*this.itemSize+3]=t,this}setXY(e,t,n){return e*=this.itemSize,this.normalized&&(t=Ct(t,this.array),n=Ct(n,this.array)),this.array[e+0]=t,this.array[e+1]=n,this}setXYZ(e,t,n,A){return e*=this.itemSize,this.normalized&&(t=Ct(t,this.array),n=Ct(n,this.array),A=Ct(A,this.array)),this.array[e+0]=t,this.array[e+1]=n,this.array[e+2]=A,this}setXYZW(e,t,n,A,o){return e*=this.itemSize,this.normalized&&(t=Ct(t,this.array),n=Ct(n,this.array),A=Ct(A,this.array),o=Ct(o,this.array)),this.array[e+0]=t,this.array[e+1]=n,this.array[e+2]=A,this.array[e+3]=o,this}onUpload(e){return this.onUploadCallback=e,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){const e={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return this.name!==""&&(e.name=this.name),this.usage!==35044&&(e.usage=this.usage),e}}class or extends Lt{constructor(e,t,n){super(new Uint16Array(e),t,n)}}class rr extends Lt{constructor(e,t,n){super(new Uint32Array(e),t,n)}}class Et extends Lt{constructor(e,t,n){super(new Float32Array(e),t,n)}}let Es=0;const xt=new qe,dA=new lt,vn=new R,_t=new pn,qn=new pn,ct=new R;class Ot extends Nn{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:Es++}),this.uuid=Wn(),this.name="",this.type="BufferGeometry",this.index=null,this.indirect=null,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={}}getIndex(){return this.index}setIndex(e){return Array.isArray(e)?this.index=new(tr(e)?rr:or)(e,1):this.index=e,this}setIndirect(e){return this.indirect=e,this}getIndirect(){return this.indirect}getAttribute(e){return this.attributes[e]}setAttribute(e,t){return this.attributes[e]=t,this}deleteAttribute(e){return delete this.attributes[e],this}hasAttribute(e){return this.attributes[e]!==void 0}addGroup(e,t,n=0){this.groups.push({start:e,count:t,materialIndex:n})}clearGroups(){this.groups=[]}setDrawRange(e,t){this.drawRange.start=e,this.drawRange.count=t}applyMatrix4(e){const t=this.attributes.position;t!==void 0&&(t.applyMatrix4(e),t.needsUpdate=!0);const n=this.attributes.normal;if(n!==void 0){const o=new ve().getNormalMatrix(e);n.applyNormalMatrix(o),n.needsUpdate=!0}const A=this.attributes.tangent;return A!==void 0&&(A.transformDirection(e),A.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this}applyQuaternion(e){return xt.makeRotationFromQuaternion(e),this.applyMatrix4(xt),this}rotateX(e){return xt.makeRotationX(e),this.applyMatrix4(xt),this}rotateY(e){return xt.makeRotationY(e),this.applyMatrix4(xt),this}rotateZ(e){return xt.makeRotationZ(e),this.applyMatrix4(xt),this}translate(e,t,n){return xt.makeTranslation(e,t,n),this.applyMatrix4(xt),this}scale(e,t,n){return xt.makeScale(e,t,n),this.applyMatrix4(xt),this}lookAt(e){return dA.lookAt(e),dA.updateMatrix(),this.applyMatrix4(dA.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(vn).negate(),this.translate(vn.x,vn.y,vn.z),this}setFromPoints(e){const t=this.getAttribute("position");if(t===void 0){const n=[];for(let A=0,o=e.length;A<o;A++){const r=e[A];n.push(r.x,r.y,r.z||0)}this.setAttribute("position",new Et(n,3))}else{const n=Math.min(e.length,t.count);for(let A=0;A<n;A++){const o=e[A];t.setXYZ(A,o.x,o.y,o.z||0)}e.length>t.count&&console.warn("THREE.BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry."),t.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new pn);const e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){console.error("THREE.BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.",this),this.boundingBox.set(new R(-1/0,-1/0,-1/0),new R(1/0,1/0,1/0));return}if(e!==void 0){if(this.boundingBox.setFromBufferAttribute(e),t)for(let n=0,A=t.length;n<A;n++){const o=t[n];_t.setFromBufferAttribute(o),this.morphTargetsRelative?(ct.addVectors(this.boundingBox.min,_t.min),this.boundingBox.expandByPoint(ct),ct.addVectors(this.boundingBox.max,_t.max),this.boundingBox.expandByPoint(ct)):(this.boundingBox.expandByPoint(_t.min),this.boundingBox.expandByPoint(_t.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&console.error('THREE.BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new Kn);const e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){console.error("THREE.BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.",this),this.boundingSphere.set(new R,1/0);return}if(e){const n=this.boundingSphere.center;if(_t.setFromBufferAttribute(e),t)for(let o=0,r=t.length;o<r;o++){const s=t[o];qn.setFromBufferAttribute(s),this.morphTargetsRelative?(ct.addVectors(_t.min,qn.min),_t.expandByPoint(ct),ct.addVectors(_t.max,qn.max),_t.expandByPoint(ct)):(_t.expandByPoint(qn.min),_t.expandByPoint(qn.max))}_t.getCenter(n);let A=0;for(let o=0,r=e.count;o<r;o++)ct.fromBufferAttribute(e,o),A=Math.max(A,n.distanceToSquared(ct));if(t)for(let o=0,r=t.length;o<r;o++){const s=t[o],a=this.morphTargetsRelative;for(let g=0,c=s.count;g<c;g++)ct.fromBufferAttribute(s,g),a&&(vn.fromBufferAttribute(e,g),ct.add(vn)),A=Math.max(A,n.distanceToSquared(ct))}this.boundingSphere.radius=Math.sqrt(A),isNaN(this.boundingSphere.radius)&&console.error('THREE.BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){const e=this.index,t=this.attributes;if(e===null||t.position===void 0||t.normal===void 0||t.uv===void 0){console.error("THREE.BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}const n=t.position,A=t.normal,o=t.uv;this.hasAttribute("tangent")===!1&&this.setAttribute("tangent",new Lt(new Float32Array(4*n.count),4));const r=this.getAttribute("tangent"),s=[],a=[];for(let y=0;y<n.count;y++)s[y]=new R,a[y]=new R;const g=new R,c=new R,u=new R,h=new Re,f=new Re,d=new Re,I=new R,B=new R;function l(y,w,C){g.fromBufferAttribute(n,y),c.fromBufferAttribute(n,w),u.fromBufferAttribute(n,C),h.fromBufferAttribute(o,y),f.fromBufferAttribute(o,w),d.fromBufferAttribute(o,C),c.sub(g),u.sub(g),f.sub(h),d.sub(h);const v=1/(f.x*d.y-d.x*f.y);isFinite(v)&&(I.copy(c).multiplyScalar(d.y).addScaledVector(u,-f.y).multiplyScalar(v),B.copy(u).multiplyScalar(f.x).addScaledVector(c,-d.x).multiplyScalar(v),s[y].add(I),s[w].add(I),s[C].add(I),a[y].add(B),a[w].add(B),a[C].add(B))}let S=this.groups;S.length===0&&(S=[{start:0,count:e.count}]);for(let y=0,w=S.length;y<w;++y){const C=S[y],v=C.start,H=C.count;for(let P=v,W=v+H;P<W;P+=3)l(e.getX(P+0),e.getX(P+1),e.getX(P+2))}const M=new R,m=new R,Q=new R,F=new R;function D(y){Q.fromBufferAttribute(A,y),F.copy(Q);const w=s[y];M.copy(w),M.sub(Q.multiplyScalar(Q.dot(w))).normalize(),m.crossVectors(F,w);const v=m.dot(a[y])<0?-1:1;r.setXYZW(y,M.x,M.y,M.z,v)}for(let y=0,w=S.length;y<w;++y){const C=S[y],v=C.start,H=C.count;for(let P=v,W=v+H;P<W;P+=3)D(e.getX(P+0)),D(e.getX(P+1)),D(e.getX(P+2))}}computeVertexNormals(){const e=this.index,t=this.getAttribute("position");if(t!==void 0){let n=this.getAttribute("normal");if(n===void 0)n=new Lt(new Float32Array(t.count*3),3),this.setAttribute("normal",n);else for(let h=0,f=n.count;h<f;h++)n.setXYZ(h,0,0,0);const A=new R,o=new R,r=new R,s=new R,a=new R,g=new R,c=new R,u=new R;if(e)for(let h=0,f=e.count;h<f;h+=3){const d=e.getX(h+0),I=e.getX(h+1),B=e.getX(h+2);A.fromBufferAttribute(t,d),o.fromBufferAttribute(t,I),r.fromBufferAttribute(t,B),c.subVectors(r,o),u.subVectors(A,o),c.cross(u),s.fromBufferAttribute(n,d),a.fromBufferAttribute(n,I),g.fromBufferAttribute(n,B),s.add(c),a.add(c),g.add(c),n.setXYZ(d,s.x,s.y,s.z),n.setXYZ(I,a.x,a.y,a.z),n.setXYZ(B,g.x,g.y,g.z)}else for(let h=0,f=t.count;h<f;h+=3)A.fromBufferAttribute(t,h+0),o.fromBufferAttribute(t,h+1),r.fromBufferAttribute(t,h+2),c.subVectors(r,o),u.subVectors(A,o),c.cross(u),n.setXYZ(h+0,c.x,c.y,c.z),n.setXYZ(h+1,c.x,c.y,c.z),n.setXYZ(h+2,c.x,c.y,c.z);this.normalizeNormals(),n.needsUpdate=!0}}normalizeNormals(){const e=this.attributes.normal;for(let t=0,n=e.count;t<n;t++)ct.fromBufferAttribute(e,t),ct.normalize(),e.setXYZ(t,ct.x,ct.y,ct.z)}toNonIndexed(){function e(s,a){const g=s.array,c=s.itemSize,u=s.normalized,h=new g.constructor(a.length*c);let f=0,d=0;for(let I=0,B=a.length;I<B;I++){s.isInterleavedBufferAttribute?f=a[I]*s.data.stride+s.offset:f=a[I]*c;for(let l=0;l<c;l++)h[d++]=g[f++]}return new Lt(h,c,u)}if(this.index===null)return console.warn("THREE.BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;const t=new Ot,n=this.index.array,A=this.attributes;for(const s in A){const a=A[s],g=e(a,n);t.setAttribute(s,g)}const o=this.morphAttributes;for(const s in o){const a=[],g=o[s];for(let c=0,u=g.length;c<u;c++){const h=g[c],f=e(h,n);a.push(f)}t.morphAttributes[s]=a}t.morphTargetsRelative=this.morphTargetsRelative;const r=this.groups;for(let s=0,a=r.length;s<a;s++){const g=r[s];t.addGroup(g.start,g.count,g.materialIndex)}return t}toJSON(){const e={metadata:{version:4.6,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(e.uuid=this.uuid,e.type=this.type,this.name!==""&&(e.name=this.name),Object.keys(this.userData).length>0&&(e.userData=this.userData),this.parameters!==void 0){const a=this.parameters;for(const g in a)a[g]!==void 0&&(e[g]=a[g]);return e}e.data={attributes:{}};const t=this.index;t!==null&&(e.data.index={type:t.array.constructor.name,array:Array.prototype.slice.call(t.array)});const n=this.attributes;for(const a in n){const g=n[a];e.data.attributes[a]=g.toJSON(e.data)}const A={};let o=!1;for(const a in this.morphAttributes){const g=this.morphAttributes[a],c=[];for(let u=0,h=g.length;u<h;u++){const f=g[u];c.push(f.toJSON(e.data))}c.length>0&&(A[a]=c,o=!0)}o&&(e.data.morphAttributes=A,e.data.morphTargetsRelative=this.morphTargetsRelative);const r=this.groups;r.length>0&&(e.data.groups=JSON.parse(JSON.stringify(r)));const s=this.boundingSphere;return s!==null&&(e.data.boundingSphere={center:s.center.toArray(),radius:s.radius}),e}clone(){return new this.constructor().copy(this)}copy(e){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;const t={};this.name=e.name;const n=e.index;n!==null&&this.setIndex(n.clone(t));const A=e.attributes;for(const g in A){const c=A[g];this.setAttribute(g,c.clone(t))}const o=e.morphAttributes;for(const g in o){const c=[],u=o[g];for(let h=0,f=u.length;h<f;h++)c.push(u[h].clone(t));this.morphAttributes[g]=c}this.morphTargetsRelative=e.morphTargetsRelative;const r=e.groups;for(let g=0,c=r.length;g<c;g++){const u=r[g];this.addGroup(u.start,u.count,u.materialIndex)}const s=e.boundingBox;s!==null&&(this.boundingBox=s.clone());const a=e.boundingSphere;return a!==null&&(this.boundingSphere=a.clone()),this.drawRange.start=e.drawRange.start,this.drawRange.count=e.drawRange.count,this.userData=e.userData,this}dispose(){this.dispatchEvent({type:"dispose"})}}const go=new qe,sn=new bA,Mi=new Kn,co=new R,_i=new R,Si=new R,Fi=new R,pA=new R,Di=new R,lo=new R,xi=new R;class bt extends lt{constructor(e=new Ot,t=new Ar){super(),this.isMesh=!0,this.type="Mesh",this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),e.morphTargetInfluences!==void 0&&(this.morphTargetInfluences=e.morphTargetInfluences.slice()),e.morphTargetDictionary!==void 0&&(this.morphTargetDictionary=Object.assign({},e.morphTargetDictionary)),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}updateMorphTargets(){const t=this.geometry.morphAttributes,n=Object.keys(t);if(n.length>0){const A=t[n[0]];if(A!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let o=0,r=A.length;o<r;o++){const s=A[o].name||String(o);this.morphTargetInfluences.push(0),this.morphTargetDictionary[s]=o}}}}getVertexPosition(e,t){const n=this.geometry,A=n.attributes.position,o=n.morphAttributes.position,r=n.morphTargetsRelative;t.fromBufferAttribute(A,e);const s=this.morphTargetInfluences;if(o&&s){Di.set(0,0,0);for(let a=0,g=o.length;a<g;a++){const c=s[a],u=o[a];c!==0&&(pA.fromBufferAttribute(u,e),r?Di.addScaledVector(pA,c):Di.addScaledVector(pA.sub(t),c))}t.add(Di)}return t}raycast(e,t){const n=this.geometry,A=this.material,o=this.matrixWorld;A!==void 0&&(n.boundingSphere===null&&n.computeBoundingSphere(),Mi.copy(n.boundingSphere),Mi.applyMatrix4(o),sn.copy(e.ray).recast(e.near),!(Mi.containsPoint(sn.origin)===!1&&(sn.intersectSphere(Mi,co)===null||sn.origin.distanceToSquared(co)>(e.far-e.near)**2))&&(go.copy(o).invert(),sn.copy(e.ray).applyMatrix4(go),!(n.boundingBox!==null&&sn.intersectsBox(n.boundingBox)===!1)&&this._computeIntersections(e,t,sn)))}_computeIntersections(e,t,n){let A;const o=this.geometry,r=this.material,s=o.index,a=o.attributes.position,g=o.attributes.uv,c=o.attributes.uv1,u=o.attributes.normal,h=o.groups,f=o.drawRange;if(s!==null)if(Array.isArray(r))for(let d=0,I=h.length;d<I;d++){const B=h[d],l=r[B.materialIndex],S=Math.max(B.start,f.start),M=Math.min(s.count,Math.min(B.start+B.count,f.start+f.count));for(let m=S,Q=M;m<Q;m+=3){const F=s.getX(m),D=s.getX(m+1),y=s.getX(m+2);A=vi(this,l,e,n,g,c,u,F,D,y),A&&(A.faceIndex=Math.floor(m/3),A.face.materialIndex=B.materialIndex,t.push(A))}}else{const d=Math.max(0,f.start),I=Math.min(s.count,f.start+f.count);for(let B=d,l=I;B<l;B+=3){const S=s.getX(B),M=s.getX(B+1),m=s.getX(B+2);A=vi(this,r,e,n,g,c,u,S,M,m),A&&(A.faceIndex=Math.floor(B/3),t.push(A))}}else if(a!==void 0)if(Array.isArray(r))for(let d=0,I=h.length;d<I;d++){const B=h[d],l=r[B.materialIndex],S=Math.max(B.start,f.start),M=Math.min(a.count,Math.min(B.start+B.count,f.start+f.count));for(let m=S,Q=M;m<Q;m+=3){const F=m,D=m+1,y=m+2;A=vi(this,l,e,n,g,c,u,F,D,y),A&&(A.faceIndex=Math.floor(m/3),A.face.materialIndex=B.materialIndex,t.push(A))}}else{const d=Math.max(0,f.start),I=Math.min(a.count,f.start+f.count);for(let B=d,l=I;B<l;B+=3){const S=B,M=B+1,m=B+2;A=vi(this,r,e,n,g,c,u,S,M,m),A&&(A.faceIndex=Math.floor(B/3),t.push(A))}}}}function Is(i,e,t,n,A,o,r,s){let a;if(e.side===1?a=n.intersectTriangle(r,o,A,!0,s):a=n.intersectTriangle(A,o,r,e.side===0,s),a===null)return null;xi.copy(s),xi.applyMatrix4(i.matrixWorld);const g=t.ray.origin.distanceTo(xi);return g<t.near||g>t.far?null:{distance:g,point:xi.clone(),object:i}}function vi(i,e,t,n,A,o,r,s,a,g){i.getVertexPosition(s,_i),i.getVertexPosition(a,Si),i.getVertexPosition(g,Fi);const c=Is(i,e,t,n,_i,Si,Fi,lo);if(c){const u=new R;Ut.getBarycoord(lo,_i,Si,Fi,u),A&&(c.uv=Ut.getInterpolatedAttribute(A,s,a,g,u,new Re)),o&&(c.uv1=Ut.getInterpolatedAttribute(o,s,a,g,u,new Re)),r&&(c.normal=Ut.getInterpolatedAttribute(r,s,a,g,u,new R),c.normal.dot(n.direction)>0&&c.normal.multiplyScalar(-1));const h={a:s,b:a,c:g,normal:new R,materialIndex:0};Ut.getNormal(_i,Si,Fi,h.normal),c.face=h,c.barycoord=u}return c}class li extends Ot{constructor(e=1,t=1,n=1,A=1,o=1,r=1){super(),this.type="BoxGeometry",this.parameters={width:e,height:t,depth:n,widthSegments:A,heightSegments:o,depthSegments:r};const s=this;A=Math.floor(A),o=Math.floor(o),r=Math.floor(r);const a=[],g=[],c=[],u=[];let h=0,f=0;d("z","y","x",-1,-1,n,t,e,r,o,0),d("z","y","x",1,-1,n,t,-e,r,o,1),d("x","z","y",1,1,e,n,t,A,r,2),d("x","z","y",1,-1,e,n,-t,A,r,3),d("x","y","z",1,-1,e,t,n,A,o,4),d("x","y","z",-1,-1,e,t,-n,A,o,5),this.setIndex(a),this.setAttribute("position",new Et(g,3)),this.setAttribute("normal",new Et(c,3)),this.setAttribute("uv",new Et(u,2));function d(I,B,l,S,M,m,Q,F,D,y,w){const C=m/D,v=Q/y,H=m/2,P=Q/2,W=F/2,z=D+1,K=y+1;let $=0,N=0;const Ae=new R;for(let ce=0;ce<K;ce++){const Ce=ce*v-P;for(let Qe=0;Qe<z;Qe++){const ze=Qe*C-H;Ae[I]=ze*S,Ae[B]=Ce*M,Ae[l]=W,g.push(Ae.x,Ae.y,Ae.z),Ae[I]=0,Ae[B]=0,Ae[l]=F>0?1:-1,c.push(Ae.x,Ae.y,Ae.z),u.push(Qe/D),u.push(1-ce/y),$+=1}}for(let ce=0;ce<y;ce++)for(let Ce=0;Ce<D;Ce++){const Qe=h+Ce+z*ce,ze=h+Ce+z*(ce+1),k=h+(Ce+1)+z*(ce+1),ee=h+(Ce+1)+z*ce;a.push(Qe,ze,ee),a.push(ze,k,ee),N+=6}s.addGroup(f,N,w),f+=N,h+=$}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new li(e.width,e.height,e.depth,e.widthSegments,e.heightSegments,e.depthSegments)}}function On(i){const e={};for(const t in i){e[t]={};for(const n in i[t]){const A=i[t][n];A&&(A.isColor||A.isMatrix3||A.isMatrix4||A.isVector2||A.isVector3||A.isVector4||A.isTexture||A.isQuaternion)?A.isRenderTargetTexture?(console.warn("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),e[t][n]=null):e[t][n]=A.clone():Array.isArray(A)?e[t][n]=A.slice():e[t][n]=A}}return e}function mt(i){const e={};for(let t=0;t<i.length;t++){const n=On(i[t]);for(const A in n)e[A]=n[A]}return e}function ws(i){const e=[];for(let t=0;t<i.length;t++)e.push(i[t].clone());return e}function sr(i){const e=i.getRenderTarget();return e===null?i.outputColorSpace:e.isXRRenderTarget===!0?e.texture.colorSpace:We.workingColorSpace}const Ms={clone:On,merge:mt};var _s=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,Ss=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`;class tn extends Cn{constructor(e){super(),this.isShaderMaterial=!0,this.type="ShaderMaterial",this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=_s,this.fragmentShader=Ss,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,e!==void 0&&this.setValues(e)}copy(e){return super.copy(e),this.fragmentShader=e.fragmentShader,this.vertexShader=e.vertexShader,this.uniforms=On(e.uniforms),this.uniformsGroups=ws(e.uniformsGroups),this.defines=Object.assign({},e.defines),this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.fog=e.fog,this.lights=e.lights,this.clipping=e.clipping,this.extensions=Object.assign({},e.extensions),this.glslVersion=e.glslVersion,this}toJSON(e){const t=super.toJSON(e);t.glslVersion=this.glslVersion,t.uniforms={};for(const A in this.uniforms){const r=this.uniforms[A].value;r&&r.isTexture?t.uniforms[A]={type:"t",value:r.toJSON(e).uuid}:r&&r.isColor?t.uniforms[A]={type:"c",value:r.getHex()}:r&&r.isVector2?t.uniforms[A]={type:"v2",value:r.toArray()}:r&&r.isVector3?t.uniforms[A]={type:"v3",value:r.toArray()}:r&&r.isVector4?t.uniforms[A]={type:"v4",value:r.toArray()}:r&&r.isMatrix3?t.uniforms[A]={type:"m3",value:r.toArray()}:r&&r.isMatrix4?t.uniforms[A]={type:"m4",value:r.toArray()}:t.uniforms[A]={value:r}}Object.keys(this.defines).length>0&&(t.defines=this.defines),t.vertexShader=this.vertexShader,t.fragmentShader=this.fragmentShader,t.lights=this.lights,t.clipping=this.clipping;const n={};for(const A in this.extensions)this.extensions[A]===!0&&(n[A]=!0);return Object.keys(n).length>0&&(t.extensions=n),t}}class ar extends lt{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new qe,this.projectionMatrix=new qe,this.projectionMatrixInverse=new qe,this.coordinateSystem=2e3}copy(e,t){return super.copy(e,t),this.matrixWorldInverse.copy(e.matrixWorldInverse),this.projectionMatrix.copy(e.projectionMatrix),this.projectionMatrixInverse.copy(e.projectionMatrixInverse),this.coordinateSystem=e.coordinateSystem,this}getWorldDirection(e){return super.getWorldDirection(e).negate()}updateMatrixWorld(e){super.updateMatrixWorld(e),this.matrixWorldInverse.copy(this.matrixWorld).invert()}updateWorldMatrix(e,t){super.updateWorldMatrix(e,t),this.matrixWorldInverse.copy(this.matrixWorld).invert()}clone(){return new this.constructor().copy(this)}}const en=new R,ho=new Re,uo=new Re;class Rt extends ar{constructor(e=50,t=1,n=.1,A=2e3){super(),this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=e,this.zoom=1,this.near=n,this.far=A,this.focus=10,this.aspect=t,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.fov=e.fov,this.zoom=e.zoom,this.near=e.near,this.far=e.far,this.focus=e.focus,this.aspect=e.aspect,this.view=e.view===null?null:Object.assign({},e.view),this.filmGauge=e.filmGauge,this.filmOffset=e.filmOffset,this}setFocalLength(e){const t=.5*this.getFilmHeight()/e;this.fov=oi*2*Math.atan(t),this.updateProjectionMatrix()}getFocalLength(){const e=Math.tan(ii*.5*this.fov);return .5*this.getFilmHeight()/e}getEffectiveFOV(){return oi*2*Math.atan(Math.tan(ii*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(e,t,n){en.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),t.set(en.x,en.y).multiplyScalar(-e/en.z),en.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),n.set(en.x,en.y).multiplyScalar(-e/en.z)}getViewSize(e,t){return this.getViewBounds(e,ho,uo),t.subVectors(uo,ho)}setViewOffset(e,t,n,A,o,r){this.aspect=e/t,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=n,this.view.offsetY=A,this.view.width=o,this.view.height=r,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){const e=this.near;let t=e*Math.tan(ii*.5*this.fov)/this.zoom,n=2*t,A=this.aspect*n,o=-.5*A;const r=this.view;if(this.view!==null&&this.view.enabled){const a=r.fullWidth,g=r.fullHeight;o+=r.offsetX*A/a,t-=r.offsetY*n/g,A*=r.width/a,n*=r.height/g}const s=this.filmOffset;s!==0&&(o+=e*s/this.getFilmWidth()),this.projectionMatrix.makePerspective(o,o+A,t,t-n,e,this.far,this.coordinateSystem),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){const t=super.toJSON(e);return t.object.fov=this.fov,t.object.zoom=this.zoom,t.object.near=this.near,t.object.far=this.far,t.object.focus=this.focus,t.object.aspect=this.aspect,this.view!==null&&(t.object.view=Object.assign({},this.view)),t.object.filmGauge=this.filmGauge,t.object.filmOffset=this.filmOffset,t}}const yn=-90,Tn=1;class Fs extends lt{constructor(e,t,n){super(),this.type="CubeCamera",this.renderTarget=n,this.coordinateSystem=null,this.activeMipmapLevel=0;const A=new Rt(yn,Tn,e,t);A.layers=this.layers,this.add(A);const o=new Rt(yn,Tn,e,t);o.layers=this.layers,this.add(o);const r=new Rt(yn,Tn,e,t);r.layers=this.layers,this.add(r);const s=new Rt(yn,Tn,e,t);s.layers=this.layers,this.add(s);const a=new Rt(yn,Tn,e,t);a.layers=this.layers,this.add(a);const g=new Rt(yn,Tn,e,t);g.layers=this.layers,this.add(g)}updateCoordinateSystem(){const e=this.coordinateSystem,t=this.children.concat(),[n,A,o,r,s,a]=t;for(const g of t)this.remove(g);if(e===2e3)n.up.set(0,1,0),n.lookAt(1,0,0),A.up.set(0,1,0),A.lookAt(-1,0,0),o.up.set(0,0,-1),o.lookAt(0,1,0),r.up.set(0,0,1),r.lookAt(0,-1,0),s.up.set(0,1,0),s.lookAt(0,0,1),a.up.set(0,1,0),a.lookAt(0,0,-1);else if(e===2001)n.up.set(0,-1,0),n.lookAt(-1,0,0),A.up.set(0,-1,0),A.lookAt(1,0,0),o.up.set(0,0,1),o.lookAt(0,1,0),r.up.set(0,0,-1),r.lookAt(0,-1,0),s.up.set(0,-1,0),s.lookAt(0,0,1),a.up.set(0,-1,0),a.lookAt(0,0,-1);else throw new Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: "+e);for(const g of t)this.add(g),g.updateMatrixWorld()}update(e,t){this.parent===null&&this.updateMatrixWorld();const{renderTarget:n,activeMipmapLevel:A}=this;this.coordinateSystem!==e.coordinateSystem&&(this.coordinateSystem=e.coordinateSystem,this.updateCoordinateSystem());const[o,r,s,a,g,c]=this.children,u=e.getRenderTarget(),h=e.getActiveCubeFace(),f=e.getActiveMipmapLevel(),d=e.xr.enabled;e.xr.enabled=!1;const I=n.texture.generateMipmaps;n.texture.generateMipmaps=!1,e.setRenderTarget(n,0,A),e.render(t,o),e.setRenderTarget(n,1,A),e.render(t,r),e.setRenderTarget(n,2,A),e.render(t,s),e.setRenderTarget(n,3,A),e.render(t,a),e.setRenderTarget(n,4,A),e.render(t,g),n.texture.generateMipmaps=I,e.setRenderTarget(n,5,A),e.render(t,c),e.setRenderTarget(u,h,f),e.xr.enabled=d,n.texture.needsPMREMUpdate=!0}}class gr extends dt{constructor(e,t,n,A,o,r,s,a,g,c){e=e!==void 0?e:[],t=t!==void 0?t:301,super(e,t,n,A,o,r,s,a,g,c),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(e){this.image=e}}class Ds extends fn{constructor(e=1,t={}){super(e,e,t),this.isWebGLCubeRenderTarget=!0;const n={width:e,height:e,depth:1},A=[n,n,n,n,n,n];this.texture=new gr(A,t.mapping,t.wrapS,t.wrapT,t.magFilter,t.minFilter,t.format,t.type,t.anisotropy,t.colorSpace),this.texture.isRenderTargetTexture=!0,this.texture.generateMipmaps=t.generateMipmaps!==void 0?t.generateMipmaps:!1,this.texture.minFilter=t.minFilter!==void 0?t.minFilter:1006}fromEquirectangularTexture(e,t){this.texture.type=t.type,this.texture.colorSpace=t.colorSpace,this.texture.generateMipmaps=t.generateMipmaps,this.texture.minFilter=t.minFilter,this.texture.magFilter=t.magFilter;const n={uniforms:{tEquirect:{value:null}},vertexShader:`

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
			`},A=new li(5,5,5),o=new tn({name:"CubemapFromEquirect",uniforms:On(n.uniforms),vertexShader:n.vertexShader,fragmentShader:n.fragmentShader,side:1,blending:0});o.uniforms.tEquirect.value=t;const r=new bt(A,o),s=t.minFilter;return t.minFilter===1008&&(t.minFilter=1006),new Fs(1,10,this).update(e,r),t.minFilter=s,r.geometry.dispose(),r.material.dispose(),this}clear(e,t,n,A){const o=e.getRenderTarget();for(let r=0;r<6;r++)e.setRenderTarget(this,r),e.clear(t,n,A);e.setRenderTarget(o)}}class yi extends lt{constructor(){super(),this.isGroup=!0,this.type="Group"}}const xs={type:"move"};class CA{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new yi,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new yi,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new R,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new R),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new yi,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new R,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new R),this._grip}dispatchEvent(e){return this._targetRay!==null&&this._targetRay.dispatchEvent(e),this._grip!==null&&this._grip.dispatchEvent(e),this._hand!==null&&this._hand.dispatchEvent(e),this}connect(e){if(e&&e.hand){const t=this._hand;if(t)for(const n of e.hand.values())this._getHandJoint(t,n)}return this.dispatchEvent({type:"connected",data:e}),this}disconnect(e){return this.dispatchEvent({type:"disconnected",data:e}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(e,t,n){let A=null,o=null,r=null;const s=this._targetRay,a=this._grip,g=this._hand;if(e&&t.session.visibilityState!=="visible-blurred"){if(g&&e.hand){r=!0;for(const I of e.hand.values()){const B=t.getJointPose(I,n),l=this._getHandJoint(g,I);B!==null&&(l.matrix.fromArray(B.transform.matrix),l.matrix.decompose(l.position,l.rotation,l.scale),l.matrixWorldNeedsUpdate=!0,l.jointRadius=B.radius),l.visible=B!==null}const c=g.joints["index-finger-tip"],u=g.joints["thumb-tip"],h=c.position.distanceTo(u.position),f=.02,d=.005;g.inputState.pinching&&h>f+d?(g.inputState.pinching=!1,this.dispatchEvent({type:"pinchend",handedness:e.handedness,target:this})):!g.inputState.pinching&&h<=f-d&&(g.inputState.pinching=!0,this.dispatchEvent({type:"pinchstart",handedness:e.handedness,target:this}))}else a!==null&&e.gripSpace&&(o=t.getPose(e.gripSpace,n),o!==null&&(a.matrix.fromArray(o.transform.matrix),a.matrix.decompose(a.position,a.rotation,a.scale),a.matrixWorldNeedsUpdate=!0,o.linearVelocity?(a.hasLinearVelocity=!0,a.linearVelocity.copy(o.linearVelocity)):a.hasLinearVelocity=!1,o.angularVelocity?(a.hasAngularVelocity=!0,a.angularVelocity.copy(o.angularVelocity)):a.hasAngularVelocity=!1));s!==null&&(A=t.getPose(e.targetRaySpace,n),A===null&&o!==null&&(A=o),A!==null&&(s.matrix.fromArray(A.transform.matrix),s.matrix.decompose(s.position,s.rotation,s.scale),s.matrixWorldNeedsUpdate=!0,A.linearVelocity?(s.hasLinearVelocity=!0,s.linearVelocity.copy(A.linearVelocity)):s.hasLinearVelocity=!1,A.angularVelocity?(s.hasAngularVelocity=!0,s.angularVelocity.copy(A.angularVelocity)):s.hasAngularVelocity=!1,this.dispatchEvent(xs)))}return s!==null&&(s.visible=A!==null),a!==null&&(a.visible=o!==null),g!==null&&(g.visible=r!==null),this}_getHandJoint(e,t){if(e.joints[t.jointName]===void 0){const n=new yi;n.matrixAutoUpdate=!1,n.visible=!1,e.joints[t.jointName]=n,e.add(n)}return e.joints[t.jointName]}}class cr{constructor(e,t=1,n=1e3){this.isFog=!0,this.name="",this.color=new Ye(e),this.near=t,this.far=n}clone(){return new cr(this.color,this.near,this.far)}toJSON(){return{type:"Fog",name:this.name,color:this.color.getHex(),near:this.near,far:this.far}}}class Xh extends lt{constructor(){super(),this.isScene=!0,this.type="Scene",this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new Pt,this.environmentIntensity=1,this.environmentRotation=new Pt,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}copy(e,t){return super.copy(e,t),e.background!==null&&(this.background=e.background.clone()),e.environment!==null&&(this.environment=e.environment.clone()),e.fog!==null&&(this.fog=e.fog.clone()),this.backgroundBlurriness=e.backgroundBlurriness,this.backgroundIntensity=e.backgroundIntensity,this.backgroundRotation.copy(e.backgroundRotation),this.environmentIntensity=e.environmentIntensity,this.environmentRotation.copy(e.environmentRotation),e.overrideMaterial!==null&&(this.overrideMaterial=e.overrideMaterial.clone()),this.matrixAutoUpdate=e.matrixAutoUpdate,this}toJSON(e){const t=super.toJSON(e);return this.fog!==null&&(t.object.fog=this.fog.toJSON()),this.backgroundBlurriness>0&&(t.object.backgroundBlurriness=this.backgroundBlurriness),this.backgroundIntensity!==1&&(t.object.backgroundIntensity=this.backgroundIntensity),t.object.backgroundRotation=this.backgroundRotation.toArray(),this.environmentIntensity!==1&&(t.object.environmentIntensity=this.environmentIntensity),t.object.environmentRotation=this.environmentRotation.toArray(),t}}class vs extends dt{constructor(e=null,t=1,n=1,A,o,r,s,a,g=1003,c=1003,u,h){super(null,r,s,a,g,c,A,o,u,h),this.isDataTexture=!0,this.image={data:e,width:t,height:n},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}}class Bo extends Lt{constructor(e,t,n,A=1){super(e,t,n),this.isInstancedBufferAttribute=!0,this.meshPerAttribute=A}copy(e){return super.copy(e),this.meshPerAttribute=e.meshPerAttribute,this}toJSON(){const e=super.toJSON();return e.meshPerAttribute=this.meshPerAttribute,e.isInstancedBufferAttribute=!0,e}}const Qn=new qe,fo=new qe,Ti=[],po=new pn,ys=new qe,Zn=new bt,jn=new Kn;class zh extends bt{constructor(e,t,n){super(e,t),this.isInstancedMesh=!0,this.instanceMatrix=new Bo(new Float32Array(n*16),16),this.instanceColor=null,this.morphTexture=null,this.count=n,this.boundingBox=null,this.boundingSphere=null;for(let A=0;A<n;A++)this.setMatrixAt(A,ys)}computeBoundingBox(){const e=this.geometry,t=this.count;this.boundingBox===null&&(this.boundingBox=new pn),e.boundingBox===null&&e.computeBoundingBox(),this.boundingBox.makeEmpty();for(let n=0;n<t;n++)this.getMatrixAt(n,Qn),po.copy(e.boundingBox).applyMatrix4(Qn),this.boundingBox.union(po)}computeBoundingSphere(){const e=this.geometry,t=this.count;this.boundingSphere===null&&(this.boundingSphere=new Kn),e.boundingSphere===null&&e.computeBoundingSphere(),this.boundingSphere.makeEmpty();for(let n=0;n<t;n++)this.getMatrixAt(n,Qn),jn.copy(e.boundingSphere).applyMatrix4(Qn),this.boundingSphere.union(jn)}copy(e,t){return super.copy(e,t),this.instanceMatrix.copy(e.instanceMatrix),e.morphTexture!==null&&(this.morphTexture=e.morphTexture.clone()),e.instanceColor!==null&&(this.instanceColor=e.instanceColor.clone()),this.count=e.count,e.boundingBox!==null&&(this.boundingBox=e.boundingBox.clone()),e.boundingSphere!==null&&(this.boundingSphere=e.boundingSphere.clone()),this}getColorAt(e,t){t.fromArray(this.instanceColor.array,e*3)}getMatrixAt(e,t){t.fromArray(this.instanceMatrix.array,e*16)}getMorphAt(e,t){const n=t.morphTargetInfluences,A=this.morphTexture.source.data.data,o=n.length+1,r=e*o+1;for(let s=0;s<n.length;s++)n[s]=A[r+s]}raycast(e,t){const n=this.matrixWorld,A=this.count;if(Zn.geometry=this.geometry,Zn.material=this.material,Zn.material!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),jn.copy(this.boundingSphere),jn.applyMatrix4(n),e.ray.intersectsSphere(jn)!==!1))for(let o=0;o<A;o++){this.getMatrixAt(o,Qn),fo.multiplyMatrices(n,Qn),Zn.matrixWorld=fo,Zn.raycast(e,Ti);for(let r=0,s=Ti.length;r<s;r++){const a=Ti[r];a.instanceId=o,a.object=this,t.push(a)}Ti.length=0}}setColorAt(e,t){this.instanceColor===null&&(this.instanceColor=new Bo(new Float32Array(this.instanceMatrix.count*3).fill(1),3)),t.toArray(this.instanceColor.array,e*3)}setMatrixAt(e,t){t.toArray(this.instanceMatrix.array,e*16)}setMorphAt(e,t){const n=t.morphTargetInfluences,A=n.length+1;this.morphTexture===null&&(this.morphTexture=new vs(new Float32Array(A*this.count),A,this.count,1028,1015));const o=this.morphTexture.source.data.data;let r=0;for(let g=0;g<n.length;g++)r+=n[g];const s=this.geometry.morphTargetsRelative?1:1-r,a=A*e;o[a]=s,o.set(n,a+1)}updateMorphTargets(){}dispose(){this.dispatchEvent({type:"dispose"}),this.morphTexture!==null&&(this.morphTexture.dispose(),this.morphTexture=null)}}const mA=new R,Ts=new R,Qs=new ve;class hn{constructor(e=new R(1,0,0),t=0){this.isPlane=!0,this.normal=e,this.constant=t}set(e,t){return this.normal.copy(e),this.constant=t,this}setComponents(e,t,n,A){return this.normal.set(e,t,n),this.constant=A,this}setFromNormalAndCoplanarPoint(e,t){return this.normal.copy(e),this.constant=-t.dot(this.normal),this}setFromCoplanarPoints(e,t,n){const A=mA.subVectors(n,t).cross(Ts.subVectors(e,t)).normalize();return this.setFromNormalAndCoplanarPoint(A,e),this}copy(e){return this.normal.copy(e.normal),this.constant=e.constant,this}normalize(){const e=1/this.normal.length();return this.normal.multiplyScalar(e),this.constant*=e,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(e){return this.normal.dot(e)+this.constant}distanceToSphere(e){return this.distanceToPoint(e.center)-e.radius}projectPoint(e,t){return t.copy(e).addScaledVector(this.normal,-this.distanceToPoint(e))}intersectLine(e,t){const n=e.delta(mA),A=this.normal.dot(n);if(A===0)return this.distanceToPoint(e.start)===0?t.copy(e.start):null;const o=-(e.start.dot(this.normal)+this.constant)/A;return o<0||o>1?null:t.copy(e.start).addScaledVector(n,o)}intersectsLine(e){const t=this.distanceToPoint(e.start),n=this.distanceToPoint(e.end);return t<0&&n>0||n<0&&t>0}intersectsBox(e){return e.intersectsPlane(this)}intersectsSphere(e){return e.intersectsPlane(this)}coplanarPoint(e){return e.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(e,t){const n=t||Qs.getNormalMatrix(e),A=this.coplanarPoint(mA).applyMatrix4(e),o=this.normal.applyMatrix3(n).normalize();return this.constant=-A.dot(o),this}translate(e){return this.constant-=e.dot(this.normal),this}equals(e){return e.normal.equals(this.normal)&&e.constant===this.constant}clone(){return new this.constructor().copy(this)}}const an=new Kn,Qi=new R;class PA{constructor(e=new hn,t=new hn,n=new hn,A=new hn,o=new hn,r=new hn){this.planes=[e,t,n,A,o,r]}set(e,t,n,A,o,r){const s=this.planes;return s[0].copy(e),s[1].copy(t),s[2].copy(n),s[3].copy(A),s[4].copy(o),s[5].copy(r),this}copy(e){const t=this.planes;for(let n=0;n<6;n++)t[n].copy(e.planes[n]);return this}setFromProjectionMatrix(e,t=2e3){const n=this.planes,A=e.elements,o=A[0],r=A[1],s=A[2],a=A[3],g=A[4],c=A[5],u=A[6],h=A[7],f=A[8],d=A[9],I=A[10],B=A[11],l=A[12],S=A[13],M=A[14],m=A[15];if(n[0].setComponents(a-o,h-g,B-f,m-l).normalize(),n[1].setComponents(a+o,h+g,B+f,m+l).normalize(),n[2].setComponents(a+r,h+c,B+d,m+S).normalize(),n[3].setComponents(a-r,h-c,B-d,m-S).normalize(),n[4].setComponents(a-s,h-u,B-I,m-M).normalize(),t===2e3)n[5].setComponents(a+s,h+u,B+I,m+M).normalize();else if(t===2001)n[5].setComponents(s,u,I,M).normalize();else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+t);return this}intersectsObject(e){if(e.boundingSphere!==void 0)e.boundingSphere===null&&e.computeBoundingSphere(),an.copy(e.boundingSphere).applyMatrix4(e.matrixWorld);else{const t=e.geometry;t.boundingSphere===null&&t.computeBoundingSphere(),an.copy(t.boundingSphere).applyMatrix4(e.matrixWorld)}return this.intersectsSphere(an)}intersectsSprite(e){return an.center.set(0,0,0),an.radius=.7071067811865476,an.applyMatrix4(e.matrixWorld),this.intersectsSphere(an)}intersectsSphere(e){const t=this.planes,n=e.center,A=-e.radius;for(let o=0;o<6;o++)if(t[o].distanceToPoint(n)<A)return!1;return!0}intersectsBox(e){const t=this.planes;for(let n=0;n<6;n++){const A=t[n];if(Qi.x=A.normal.x>0?e.max.x:e.min.x,Qi.y=A.normal.y>0?e.max.y:e.min.y,Qi.z=A.normal.z>0?e.max.z:e.min.z,A.distanceToPoint(Qi)<0)return!1}return!0}containsPoint(e){const t=this.planes;for(let n=0;n<6;n++)if(t[n].distanceToPoint(e)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}}class Gs extends Cn{constructor(e){super(),this.isLineBasicMaterial=!0,this.type="LineBasicMaterial",this.color=new Ye(16777215),this.map=null,this.linewidth=1,this.linecap="round",this.linejoin="round",this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.linewidth=e.linewidth,this.linecap=e.linecap,this.linejoin=e.linejoin,this.fog=e.fog,this}}const Wi=new R,Ki=new R,Co=new qe,$n=new bA,Gi=new Kn,EA=new R,mo=new R;class Ys extends lt{constructor(e=new Ot,t=new Gs){super(),this.isLine=!0,this.type="Line",this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}computeLineDistances(){const e=this.geometry;if(e.index===null){const t=e.attributes.position,n=[0];for(let A=1,o=t.count;A<o;A++)Wi.fromBufferAttribute(t,A-1),Ki.fromBufferAttribute(t,A),n[A]=n[A-1],n[A]+=Wi.distanceTo(Ki);e.setAttribute("lineDistance",new Et(n,1))}else console.warn("THREE.Line.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.");return this}raycast(e,t){const n=this.geometry,A=this.matrixWorld,o=e.params.Line.threshold,r=n.drawRange;if(n.boundingSphere===null&&n.computeBoundingSphere(),Gi.copy(n.boundingSphere),Gi.applyMatrix4(A),Gi.radius+=o,e.ray.intersectsSphere(Gi)===!1)return;Co.copy(A).invert(),$n.copy(e.ray).applyMatrix4(Co);const s=o/((this.scale.x+this.scale.y+this.scale.z)/3),a=s*s,g=this.isLineSegments?2:1,c=n.index,h=n.attributes.position;if(c!==null){const f=Math.max(0,r.start),d=Math.min(c.count,r.start+r.count);for(let I=f,B=d-1;I<B;I+=g){const l=c.getX(I),S=c.getX(I+1),M=Yi(this,e,$n,a,l,S,I);M&&t.push(M)}if(this.isLineLoop){const I=c.getX(d-1),B=c.getX(f),l=Yi(this,e,$n,a,I,B,d-1);l&&t.push(l)}}else{const f=Math.max(0,r.start),d=Math.min(h.count,r.start+r.count);for(let I=f,B=d-1;I<B;I+=g){const l=Yi(this,e,$n,a,I,I+1,I);l&&t.push(l)}if(this.isLineLoop){const I=Yi(this,e,$n,a,d-1,f,d-1);I&&t.push(I)}}}updateMorphTargets(){const t=this.geometry.morphAttributes,n=Object.keys(t);if(n.length>0){const A=t[n[0]];if(A!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let o=0,r=A.length;o<r;o++){const s=A[o].name||String(o);this.morphTargetInfluences.push(0),this.morphTargetDictionary[s]=o}}}}}function Yi(i,e,t,n,A,o,r){const s=i.geometry.attributes.position;if(Wi.fromBufferAttribute(s,A),Ki.fromBufferAttribute(s,o),t.distanceSqToSegment(Wi,Ki,EA,mo)>n)return;EA.applyMatrix4(i.matrixWorld);const g=e.ray.origin.distanceTo(EA);if(!(g<e.near||g>e.far))return{distance:g,point:mo.clone().applyMatrix4(i.matrixWorld),index:r,face:null,faceIndex:null,barycoord:null,object:i}}const Eo=new R,Io=new R;class qh extends Ys{constructor(e,t){super(e,t),this.isLineSegments=!0,this.type="LineSegments"}computeLineDistances(){const e=this.geometry;if(e.index===null){const t=e.attributes.position,n=[];for(let A=0,o=t.count;A<o;A+=2)Eo.fromBufferAttribute(t,A),Io.fromBufferAttribute(t,A+1),n[A]=A===0?0:n[A-1],n[A+1]=n[A]+Eo.distanceTo(Io);e.setAttribute("lineDistance",new Et(n,1))}else console.warn("THREE.LineSegments.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.");return this}}class Zh extends dt{constructor(e,t,n,A,o,r,s,a,g){super(e,t,n,A,o,r,s,a,g),this.isCanvasTexture=!0,this.needsUpdate=!0}}class lr extends dt{constructor(e,t,n,A,o,r,s,a,g,c=1026){if(c!==1026&&c!==1027)throw new Error("DepthTexture format must be either THREE.DepthFormat or THREE.DepthStencilFormat");n===void 0&&c===1026&&(n=1014),n===void 0&&c===1027&&(n=1020),super(null,A,o,r,s,a,c,n,g),this.isDepthTexture=!0,this.image={width:e,height:t},this.magFilter=s!==void 0?s:1003,this.minFilter=a!==void 0?a:1003,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(e){return super.copy(e),this.source=new UA(Object.assign({},e.image)),this.compareFunction=e.compareFunction,this}toJSON(e){const t=super.toJSON(e);return this.compareFunction!==null&&(t.compareFunction=this.compareFunction),t}}class HA extends Ot{constructor(e=1,t=1,n=1,A=32,o=1,r=!1,s=0,a=Math.PI*2){super(),this.type="CylinderGeometry",this.parameters={radiusTop:e,radiusBottom:t,height:n,radialSegments:A,heightSegments:o,openEnded:r,thetaStart:s,thetaLength:a};const g=this;A=Math.floor(A),o=Math.floor(o);const c=[],u=[],h=[],f=[];let d=0;const I=[],B=n/2;let l=0;S(),r===!1&&(e>0&&M(!0),t>0&&M(!1)),this.setIndex(c),this.setAttribute("position",new Et(u,3)),this.setAttribute("normal",new Et(h,3)),this.setAttribute("uv",new Et(f,2));function S(){const m=new R,Q=new R;let F=0;const D=(t-e)/n;for(let y=0;y<=o;y++){const w=[],C=y/o,v=C*(t-e)+e;for(let H=0;H<=A;H++){const P=H/A,W=P*a+s,z=Math.sin(W),K=Math.cos(W);Q.x=v*z,Q.y=-C*n+B,Q.z=v*K,u.push(Q.x,Q.y,Q.z),m.set(z,D,K).normalize(),h.push(m.x,m.y,m.z),f.push(P,1-C),w.push(d++)}I.push(w)}for(let y=0;y<A;y++)for(let w=0;w<o;w++){const C=I[w][y],v=I[w+1][y],H=I[w+1][y+1],P=I[w][y+1];(e>0||w!==0)&&(c.push(C,v,P),F+=3),(t>0||w!==o-1)&&(c.push(v,H,P),F+=3)}g.addGroup(l,F,0),l+=F}function M(m){const Q=d,F=new Re,D=new R;let y=0;const w=m===!0?e:t,C=m===!0?1:-1;for(let H=1;H<=A;H++)u.push(0,B*C,0),h.push(0,C,0),f.push(.5,.5),d++;const v=d;for(let H=0;H<=A;H++){const W=H/A*a+s,z=Math.cos(W),K=Math.sin(W);D.x=w*K,D.y=B*C,D.z=w*z,u.push(D.x,D.y,D.z),h.push(0,C,0),F.x=z*.5+.5,F.y=K*.5*C+.5,f.push(F.x,F.y),d++}for(let H=0;H<A;H++){const P=Q+H,W=v+H;m===!0?c.push(W,W+1,P):c.push(W+1,W,P),y+=3}g.addGroup(l,y,m===!0?1:2),l+=y}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new HA(e.radiusTop,e.radiusBottom,e.height,e.radialSegments,e.heightSegments,e.openEnded,e.thetaStart,e.thetaLength)}}class hr extends HA{constructor(e=1,t=1,n=32,A=1,o=!1,r=0,s=Math.PI*2){super(0,e,t,n,A,o,r,s),this.type="ConeGeometry",this.parameters={radius:e,height:t,radialSegments:n,heightSegments:A,openEnded:o,thetaStart:r,thetaLength:s}}static fromJSON(e){return new hr(e.radius,e.height,e.radialSegments,e.heightSegments,e.openEnded,e.thetaStart,e.thetaLength)}}class ki extends Ot{constructor(e=[],t=[],n=1,A=0){super(),this.type="PolyhedronGeometry",this.parameters={vertices:e,indices:t,radius:n,detail:A};const o=[],r=[];s(A),g(n),c(),this.setAttribute("position",new Et(o,3)),this.setAttribute("normal",new Et(o.slice(),3)),this.setAttribute("uv",new Et(r,2)),A===0?this.computeVertexNormals():this.normalizeNormals();function s(S){const M=new R,m=new R,Q=new R;for(let F=0;F<t.length;F+=3)f(t[F+0],M),f(t[F+1],m),f(t[F+2],Q),a(M,m,Q,S)}function a(S,M,m,Q){const F=Q+1,D=[];for(let y=0;y<=F;y++){D[y]=[];const w=S.clone().lerp(m,y/F),C=M.clone().lerp(m,y/F),v=F-y;for(let H=0;H<=v;H++)H===0&&y===F?D[y][H]=w:D[y][H]=w.clone().lerp(C,H/v)}for(let y=0;y<F;y++)for(let w=0;w<2*(F-y)-1;w++){const C=Math.floor(w/2);w%2===0?(h(D[y][C+1]),h(D[y+1][C]),h(D[y][C])):(h(D[y][C+1]),h(D[y+1][C+1]),h(D[y+1][C]))}}function g(S){const M=new R;for(let m=0;m<o.length;m+=3)M.x=o[m+0],M.y=o[m+1],M.z=o[m+2],M.normalize().multiplyScalar(S),o[m+0]=M.x,o[m+1]=M.y,o[m+2]=M.z}function c(){const S=new R;for(let M=0;M<o.length;M+=3){S.x=o[M+0],S.y=o[M+1],S.z=o[M+2];const m=B(S)/2/Math.PI+.5,Q=l(S)/Math.PI+.5;r.push(m,1-Q)}d(),u()}function u(){for(let S=0;S<r.length;S+=6){const M=r[S+0],m=r[S+2],Q=r[S+4],F=Math.max(M,m,Q),D=Math.min(M,m,Q);F>.9&&D<.1&&(M<.2&&(r[S+0]+=1),m<.2&&(r[S+2]+=1),Q<.2&&(r[S+4]+=1))}}function h(S){o.push(S.x,S.y,S.z)}function f(S,M){const m=S*3;M.x=e[m+0],M.y=e[m+1],M.z=e[m+2]}function d(){const S=new R,M=new R,m=new R,Q=new R,F=new Re,D=new Re,y=new Re;for(let w=0,C=0;w<o.length;w+=9,C+=6){S.set(o[w+0],o[w+1],o[w+2]),M.set(o[w+3],o[w+4],o[w+5]),m.set(o[w+6],o[w+7],o[w+8]),F.set(r[C+0],r[C+1]),D.set(r[C+2],r[C+3]),y.set(r[C+4],r[C+5]),Q.copy(S).add(M).add(m).divideScalar(3);const v=B(Q);I(F,C+0,S,v),I(D,C+2,M,v),I(y,C+4,m,v)}}function I(S,M,m,Q){Q<0&&S.x===1&&(r[M]=S.x-1),m.x===0&&m.z===0&&(r[M]=Q/2/Math.PI+.5)}function B(S){return Math.atan2(S.z,-S.x)}function l(S){return Math.atan2(-S.y,Math.sqrt(S.x*S.x+S.z*S.z))}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new ki(e.vertices,e.indices,e.radius,e.details)}}class Rs{static triangulate(e,t,n=2){const A=t&&t.length,o=A?t[0]*n:e.length;let r=ur(e,0,o,n,!0);const s=[];if(!r||r.next===r.prev)return s;let a,g,c,u,h,f,d;if(A&&(r=Hs(e,t,r,n)),e.length>80*n){a=c=e[0],g=u=e[1];for(let I=n;I<o;I+=n)h=e[I],f=e[I+1],h<a&&(a=h),f<g&&(g=f),h>c&&(c=h),f>u&&(u=f);d=Math.max(c-a,u-g),d=d!==0?32767/d:0}return ri(r,s,n,a,g,d,0),s}}function ur(i,e,t,n,A){let o,r;if(A===Zs(i,e,t,n)>0)for(o=e;o<t;o+=n)r=wo(o,i[o],i[o+1],r);else for(o=t-n;o>=e;o-=n)r=wo(o,i[o],i[o+1],r);return r&&Ji(r,r.next)&&(ai(r),r=r.next),r}function dn(i,e){if(!i)return i;e||(e=i);let t=i,n;do if(n=!1,!t.steiner&&(Ji(t,t.next)||tt(t.prev,t,t.next)===0)){if(ai(t),t=e=t.prev,t===t.next)break;n=!0}else t=t.next;while(n||t!==e);return e}function ri(i,e,t,n,A,o,r){if(!i)return;!r&&o&&Vs(i,n,A,o);let s=i,a,g;for(;i.prev!==i.next;){if(a=i.prev,g=i.next,o?bs(i,n,A,o):Us(i)){e.push(a.i/t|0),e.push(i.i/t|0),e.push(g.i/t|0),ai(i),i=g.next,s=g.next;continue}if(i=g,i===s){r?r===1?(i=Ls(dn(i),e,t),ri(i,e,t,n,A,o,2)):r===2&&Ps(i,e,t,n,A,o):ri(dn(i),e,t,n,A,o,1);break}}}function Us(i){const e=i.prev,t=i,n=i.next;if(tt(e,t,n)>=0)return!1;const A=e.x,o=t.x,r=n.x,s=e.y,a=t.y,g=n.y,c=A<o?A<r?A:r:o<r?o:r,u=s<a?s<g?s:g:a<g?a:g,h=A>o?A>r?A:r:o>r?o:r,f=s>a?s>g?s:g:a>g?a:g;let d=n.next;for(;d!==e;){if(d.x>=c&&d.x<=h&&d.y>=u&&d.y<=f&&Rn(A,s,o,a,r,g,d.x,d.y)&&tt(d.prev,d,d.next)>=0)return!1;d=d.next}return!0}function bs(i,e,t,n){const A=i.prev,o=i,r=i.next;if(tt(A,o,r)>=0)return!1;const s=A.x,a=o.x,g=r.x,c=A.y,u=o.y,h=r.y,f=s<a?s<g?s:g:a<g?a:g,d=c<u?c<h?c:h:u<h?u:h,I=s>a?s>g?s:g:a>g?a:g,B=c>u?c>h?c:h:u>h?u:h,l=vA(f,d,e,t,n),S=vA(I,B,e,t,n);let M=i.prevZ,m=i.nextZ;for(;M&&M.z>=l&&m&&m.z<=S;){if(M.x>=f&&M.x<=I&&M.y>=d&&M.y<=B&&M!==A&&M!==r&&Rn(s,c,a,u,g,h,M.x,M.y)&&tt(M.prev,M,M.next)>=0||(M=M.prevZ,m.x>=f&&m.x<=I&&m.y>=d&&m.y<=B&&m!==A&&m!==r&&Rn(s,c,a,u,g,h,m.x,m.y)&&tt(m.prev,m,m.next)>=0))return!1;m=m.nextZ}for(;M&&M.z>=l;){if(M.x>=f&&M.x<=I&&M.y>=d&&M.y<=B&&M!==A&&M!==r&&Rn(s,c,a,u,g,h,M.x,M.y)&&tt(M.prev,M,M.next)>=0)return!1;M=M.prevZ}for(;m&&m.z<=S;){if(m.x>=f&&m.x<=I&&m.y>=d&&m.y<=B&&m!==A&&m!==r&&Rn(s,c,a,u,g,h,m.x,m.y)&&tt(m.prev,m,m.next)>=0)return!1;m=m.nextZ}return!0}function Ls(i,e,t){let n=i;do{const A=n.prev,o=n.next.next;!Ji(A,o)&&Br(A,n,n.next,o)&&si(A,o)&&si(o,A)&&(e.push(A.i/t|0),e.push(n.i/t|0),e.push(o.i/t|0),ai(n),ai(n.next),n=i=o),n=n.next}while(n!==i);return dn(n)}function Ps(i,e,t,n,A,o){let r=i;do{let s=r.next.next;for(;s!==r.prev;){if(r.i!==s.i&&Xs(r,s)){let a=fr(r,s);r=dn(r,r.next),a=dn(a,a.next),ri(r,e,t,n,A,o,0),ri(a,e,t,n,A,o,0);return}s=s.next}r=r.next}while(r!==i)}function Hs(i,e,t,n){const A=[];let o,r,s,a,g;for(o=0,r=e.length;o<r;o++)s=e[o]*n,a=o<r-1?e[o+1]*n:i.length,g=ur(i,s,a,n,!1),g===g.next&&(g.steiner=!0),A.push(Js(g));for(A.sort(Os),o=0;o<A.length;o++)t=Ns(A[o],t);return t}function Os(i,e){return i.x-e.x}function Ns(i,e){const t=Ws(i,e);if(!t)return e;const n=fr(t,i);return dn(n,n.next),dn(t,t.next)}function Ws(i,e){let t=e,n=-1/0,A;const o=i.x,r=i.y;do{if(r<=t.y&&r>=t.next.y&&t.next.y!==t.y){const h=t.x+(r-t.y)*(t.next.x-t.x)/(t.next.y-t.y);if(h<=o&&h>n&&(n=h,A=t.x<t.next.x?t:t.next,h===o))return A}t=t.next}while(t!==e);if(!A)return null;const s=A,a=A.x,g=A.y;let c=1/0,u;t=A;do o>=t.x&&t.x>=a&&o!==t.x&&Rn(r<g?o:n,r,a,g,r<g?n:o,r,t.x,t.y)&&(u=Math.abs(r-t.y)/(o-t.x),si(t,i)&&(u<c||u===c&&(t.x>A.x||t.x===A.x&&Ks(A,t)))&&(A=t,c=u)),t=t.next;while(t!==s);return A}function Ks(i,e){return tt(i.prev,i,e.prev)<0&&tt(e.next,i,i.next)<0}function Vs(i,e,t,n){let A=i;do A.z===0&&(A.z=vA(A.x,A.y,e,t,n)),A.prevZ=A.prev,A.nextZ=A.next,A=A.next;while(A!==i);A.prevZ.nextZ=null,A.prevZ=null,ks(A)}function ks(i){let e,t,n,A,o,r,s,a,g=1;do{for(t=i,i=null,o=null,r=0;t;){for(r++,n=t,s=0,e=0;e<g&&(s++,n=n.nextZ,!!n);e++);for(a=g;s>0||a>0&&n;)s!==0&&(a===0||!n||t.z<=n.z)?(A=t,t=t.nextZ,s--):(A=n,n=n.nextZ,a--),o?o.nextZ=A:i=A,A.prevZ=o,o=A;t=n}o.nextZ=null,g*=2}while(r>1);return i}function vA(i,e,t,n,A){return i=(i-t)*A|0,e=(e-n)*A|0,i=(i|i<<8)&16711935,i=(i|i<<4)&252645135,i=(i|i<<2)&858993459,i=(i|i<<1)&1431655765,e=(e|e<<8)&16711935,e=(e|e<<4)&252645135,e=(e|e<<2)&858993459,e=(e|e<<1)&1431655765,i|e<<1}function Js(i){let e=i,t=i;do(e.x<t.x||e.x===t.x&&e.y<t.y)&&(t=e),e=e.next;while(e!==i);return t}function Rn(i,e,t,n,A,o,r,s){return(A-r)*(e-s)>=(i-r)*(o-s)&&(i-r)*(n-s)>=(t-r)*(e-s)&&(t-r)*(o-s)>=(A-r)*(n-s)}function Xs(i,e){return i.next.i!==e.i&&i.prev.i!==e.i&&!zs(i,e)&&(si(i,e)&&si(e,i)&&qs(i,e)&&(tt(i.prev,i,e.prev)||tt(i,e.prev,e))||Ji(i,e)&&tt(i.prev,i,i.next)>0&&tt(e.prev,e,e.next)>0)}function tt(i,e,t){return(e.y-i.y)*(t.x-e.x)-(e.x-i.x)*(t.y-e.y)}function Ji(i,e){return i.x===e.x&&i.y===e.y}function Br(i,e,t,n){const A=Ui(tt(i,e,t)),o=Ui(tt(i,e,n)),r=Ui(tt(t,n,i)),s=Ui(tt(t,n,e));return!!(A!==o&&r!==s||A===0&&Ri(i,t,e)||o===0&&Ri(i,n,e)||r===0&&Ri(t,i,n)||s===0&&Ri(t,e,n))}function Ri(i,e,t){return e.x<=Math.max(i.x,t.x)&&e.x>=Math.min(i.x,t.x)&&e.y<=Math.max(i.y,t.y)&&e.y>=Math.min(i.y,t.y)}function Ui(i){return i>0?1:i<0?-1:0}function zs(i,e){let t=i;do{if(t.i!==i.i&&t.next.i!==i.i&&t.i!==e.i&&t.next.i!==e.i&&Br(t,t.next,i,e))return!0;t=t.next}while(t!==i);return!1}function si(i,e){return tt(i.prev,i,i.next)<0?tt(i,e,i.next)>=0&&tt(i,i.prev,e)>=0:tt(i,e,i.prev)<0||tt(i,i.next,e)<0}function qs(i,e){let t=i,n=!1;const A=(i.x+e.x)/2,o=(i.y+e.y)/2;do t.y>o!=t.next.y>o&&t.next.y!==t.y&&A<(t.next.x-t.x)*(o-t.y)/(t.next.y-t.y)+t.x&&(n=!n),t=t.next;while(t!==i);return n}function fr(i,e){const t=new yA(i.i,i.x,i.y),n=new yA(e.i,e.x,e.y),A=i.next,o=e.prev;return i.next=e,e.prev=i,t.next=A,A.prev=t,n.next=t,t.prev=n,o.next=n,n.prev=o,n}function wo(i,e,t,n){const A=new yA(i,e,t);return n?(A.next=n.next,A.prev=n,n.next.prev=A,n.next=A):(A.prev=A,A.next=A),A}function ai(i){i.next.prev=i.prev,i.prev.next=i.next,i.prevZ&&(i.prevZ.nextZ=i.nextZ),i.nextZ&&(i.nextZ.prevZ=i.prevZ)}function yA(i,e,t){this.i=i,this.x=e,this.y=t,this.prev=null,this.next=null,this.z=0,this.prevZ=null,this.nextZ=null,this.steiner=!1}function Zs(i,e,t,n){let A=0;for(let o=e,r=t-n;o<t;o+=n)A+=(i[r]-i[o])*(i[o+1]+i[r+1]),r=o;return A}class dr{static area(e){const t=e.length;let n=0;for(let A=t-1,o=0;o<t;A=o++)n+=e[A].x*e[o].y-e[o].x*e[A].y;return n*.5}static isClockWise(e){return dr.area(e)<0}static triangulateShape(e,t){const n=[],A=[],o=[];Mo(e),_o(n,e);let r=e.length;t.forEach(Mo);for(let a=0;a<t.length;a++)A.push(r),r+=t[a].length,_o(n,t[a]);const s=Rs.triangulate(n,A);for(let a=0;a<s.length;a+=3)o.push(s.slice(a,a+3));return o}}function Mo(i){const e=i.length;e>2&&i[e-1].equals(i[0])&&i.pop()}function _o(i,e){for(let t=0;t<e.length;t++)i.push(e[t].x),i.push(e[t].y)}class pr extends ki{constructor(e=1,t=0){const n=(1+Math.sqrt(5))/2,A=[-1,n,0,1,n,0,-1,-n,0,1,-n,0,0,-1,n,0,1,n,0,-1,-n,0,1,-n,n,0,-1,n,0,1,-n,0,-1,-n,0,1],o=[0,11,5,0,5,1,0,1,7,0,7,10,0,10,11,1,5,9,5,11,4,11,10,2,10,7,6,7,1,8,3,9,4,3,4,2,3,2,6,3,6,8,3,8,9,4,9,5,2,4,11,6,2,10,8,6,7,9,8,1];super(A,o,e,t),this.type="IcosahedronGeometry",this.parameters={radius:e,detail:t}}static fromJSON(e){return new pr(e.radius,e.detail)}}class Cr extends ki{constructor(e=1,t=0){const n=[1,0,0,-1,0,0,0,1,0,0,-1,0,0,0,1,0,0,-1],A=[0,2,4,0,4,3,0,3,5,0,5,2,1,2,5,1,5,3,1,3,4,1,4,2];super(n,A,e,t),this.type="OctahedronGeometry",this.parameters={radius:e,detail:t}}static fromJSON(e){return new Cr(e.radius,e.detail)}}class Xi extends Ot{constructor(e=1,t=1,n=1,A=1){super(),this.type="PlaneGeometry",this.parameters={width:e,height:t,widthSegments:n,heightSegments:A};const o=e/2,r=t/2,s=Math.floor(n),a=Math.floor(A),g=s+1,c=a+1,u=e/s,h=t/a,f=[],d=[],I=[],B=[];for(let l=0;l<c;l++){const S=l*h-r;for(let M=0;M<g;M++){const m=M*u-o;d.push(m,-S,0),I.push(0,0,1),B.push(M/s),B.push(1-l/a)}}for(let l=0;l<a;l++)for(let S=0;S<s;S++){const M=S+g*l,m=S+g*(l+1),Q=S+1+g*(l+1),F=S+1+g*l;f.push(M,m,F),f.push(m,Q,F)}this.setIndex(f),this.setAttribute("position",new Et(d,3)),this.setAttribute("normal",new Et(I,3)),this.setAttribute("uv",new Et(B,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new Xi(e.width,e.height,e.widthSegments,e.heightSegments)}}class jh extends Cn{constructor(e){super(),this.isMeshStandardMaterial=!0,this.type="MeshStandardMaterial",this.defines={STANDARD:""},this.color=new Ye(16777215),this.roughness=1,this.metalness=0,this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new Ye(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=0,this.normalScale=new Re(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.roughnessMap=null,this.metalnessMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new Pt,this.envMapIntensity=1,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.defines={STANDARD:""},this.color.copy(e.color),this.roughness=e.roughness,this.metalness=e.metalness,this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.emissive.copy(e.emissive),this.emissiveMap=e.emissiveMap,this.emissiveIntensity=e.emissiveIntensity,this.bumpMap=e.bumpMap,this.bumpScale=e.bumpScale,this.normalMap=e.normalMap,this.normalMapType=e.normalMapType,this.normalScale.copy(e.normalScale),this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.roughnessMap=e.roughnessMap,this.metalnessMap=e.metalnessMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.envMapIntensity=e.envMapIntensity,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.flatShading=e.flatShading,this.fog=e.fog,this}}class $h extends Cn{constructor(e){super(),this.isMeshLambertMaterial=!0,this.type="MeshLambertMaterial",this.color=new Ye(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new Ye(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=0,this.normalScale=new Re(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new Pt,this.combine=0,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.emissive.copy(e.emissive),this.emissiveMap=e.emissiveMap,this.emissiveIntensity=e.emissiveIntensity,this.bumpMap=e.bumpMap,this.bumpScale=e.bumpScale,this.normalMap=e.normalMap,this.normalMapType=e.normalMapType,this.normalScale.copy(e.normalScale),this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.specularMap=e.specularMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.combine=e.combine,this.reflectivity=e.reflectivity,this.refractionRatio=e.refractionRatio,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.flatShading=e.flatShading,this.fog=e.fog,this}}class js extends Cn{constructor(e){super(),this.isMeshDepthMaterial=!0,this.type="MeshDepthMaterial",this.depthPacking=3200,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(e)}copy(e){return super.copy(e),this.depthPacking=e.depthPacking,this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this}}class $s extends Cn{constructor(e){super(),this.isMeshDistanceMaterial=!0,this.type="MeshDistanceMaterial",this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(e)}copy(e){return super.copy(e),this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this}}class mr extends lt{constructor(e,t=1){super(),this.isLight=!0,this.type="Light",this.color=new Ye(e),this.intensity=t}dispose(){}copy(e,t){return super.copy(e,t),this.color.copy(e.color),this.intensity=e.intensity,this}toJSON(e){const t=super.toJSON(e);return t.object.color=this.color.getHex(),t.object.intensity=this.intensity,this.groundColor!==void 0&&(t.object.groundColor=this.groundColor.getHex()),this.distance!==void 0&&(t.object.distance=this.distance),this.angle!==void 0&&(t.object.angle=this.angle),this.decay!==void 0&&(t.object.decay=this.decay),this.penumbra!==void 0&&(t.object.penumbra=this.penumbra),this.shadow!==void 0&&(t.object.shadow=this.shadow.toJSON()),this.target!==void 0&&(t.object.target=this.target.uuid),t}}class eu extends mr{constructor(e,t,n){super(e,n),this.isHemisphereLight=!0,this.type="HemisphereLight",this.position.copy(lt.DEFAULT_UP),this.updateMatrix(),this.groundColor=new Ye(t)}copy(e,t){return super.copy(e,t),this.groundColor.copy(e.groundColor),this}}const IA=new qe,So=new R,Fo=new R;class ea{constructor(e){this.camera=e,this.intensity=1,this.bias=0,this.normalBias=0,this.radius=1,this.blurSamples=8,this.mapSize=new Re(512,512),this.map=null,this.mapPass=null,this.matrix=new qe,this.autoUpdate=!0,this.needsUpdate=!1,this._frustum=new PA,this._frameExtents=new Re(1,1),this._viewportCount=1,this._viewports=[new At(0,0,1,1)]}getViewportCount(){return this._viewportCount}getFrustum(){return this._frustum}updateMatrices(e){const t=this.camera,n=this.matrix;So.setFromMatrixPosition(e.matrixWorld),t.position.copy(So),Fo.setFromMatrixPosition(e.target.matrixWorld),t.lookAt(Fo),t.updateMatrixWorld(),IA.multiplyMatrices(t.projectionMatrix,t.matrixWorldInverse),this._frustum.setFromProjectionMatrix(IA),n.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1),n.multiply(IA)}getViewport(e){return this._viewports[e]}getFrameExtents(){return this._frameExtents}dispose(){this.map&&this.map.dispose(),this.mapPass&&this.mapPass.dispose()}copy(e){return this.camera=e.camera.clone(),this.intensity=e.intensity,this.bias=e.bias,this.radius=e.radius,this.mapSize.copy(e.mapSize),this}clone(){return new this.constructor().copy(this)}toJSON(){const e={};return this.intensity!==1&&(e.intensity=this.intensity),this.bias!==0&&(e.bias=this.bias),this.normalBias!==0&&(e.normalBias=this.normalBias),this.radius!==1&&(e.radius=this.radius),(this.mapSize.x!==512||this.mapSize.y!==512)&&(e.mapSize=this.mapSize.toArray()),e.camera=this.camera.toJSON(!1).object,delete e.camera.matrix,e}}class Er extends ar{constructor(e=-1,t=1,n=1,A=-1,o=.1,r=2e3){super(),this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=e,this.right=t,this.top=n,this.bottom=A,this.near=o,this.far=r,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.left=e.left,this.right=e.right,this.top=e.top,this.bottom=e.bottom,this.near=e.near,this.far=e.far,this.zoom=e.zoom,this.view=e.view===null?null:Object.assign({},e.view),this}setViewOffset(e,t,n,A,o,r){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=n,this.view.offsetY=A,this.view.width=o,this.view.height=r,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){const e=(this.right-this.left)/(2*this.zoom),t=(this.top-this.bottom)/(2*this.zoom),n=(this.right+this.left)/2,A=(this.top+this.bottom)/2;let o=n-e,r=n+e,s=A+t,a=A-t;if(this.view!==null&&this.view.enabled){const g=(this.right-this.left)/this.view.fullWidth/this.zoom,c=(this.top-this.bottom)/this.view.fullHeight/this.zoom;o+=g*this.view.offsetX,r=o+g*this.view.width,s-=c*this.view.offsetY,a=s-c*this.view.height}this.projectionMatrix.makeOrthographic(o,r,s,a,this.near,this.far,this.coordinateSystem),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){const t=super.toJSON(e);return t.object.zoom=this.zoom,t.object.left=this.left,t.object.right=this.right,t.object.top=this.top,t.object.bottom=this.bottom,t.object.near=this.near,t.object.far=this.far,this.view!==null&&(t.object.view=Object.assign({},this.view)),t}}class ta extends ea{constructor(){super(new Er(-5,5,5,-5,.5,500)),this.isDirectionalLightShadow=!0}}class tu extends mr{constructor(e,t){super(e,t),this.isDirectionalLight=!0,this.type="DirectionalLight",this.position.copy(lt.DEFAULT_UP),this.updateMatrix(),this.target=new lt,this.shadow=new ta}dispose(){this.shadow.dispose()}copy(e){return super.copy(e),this.target=e.target.clone(),this.shadow=e.shadow.clone(),this}}class na extends Rt{constructor(e=[]){super(),this.isArrayCamera=!0,this.cameras=e,this.index=0}}const Do=new qe;class nu{constructor(e,t,n=0,A=1/0){this.ray=new bA(e,t),this.near=n,this.far=A,this.camera=null,this.layers=new LA,this.params={Mesh:{},Line:{threshold:1},LOD:{},Points:{threshold:1},Sprite:{}}}set(e,t){this.ray.set(e,t)}setFromCamera(e,t){t.isPerspectiveCamera?(this.ray.origin.setFromMatrixPosition(t.matrixWorld),this.ray.direction.set(e.x,e.y,.5).unproject(t).sub(this.ray.origin).normalize(),this.camera=t):t.isOrthographicCamera?(this.ray.origin.set(e.x,e.y,(t.near+t.far)/(t.near-t.far)).unproject(t),this.ray.direction.set(0,0,-1).transformDirection(t.matrixWorld),this.camera=t):console.error("THREE.Raycaster: Unsupported camera type: "+t.type)}setFromXRController(e){return Do.identity().extractRotation(e.matrixWorld),this.ray.origin.setFromMatrixPosition(e.matrixWorld),this.ray.direction.set(0,0,-1).applyMatrix4(Do),this}intersectObject(e,t=!0,n=[]){return TA(e,this,n,t),n.sort(xo),n}intersectObjects(e,t=!0,n=[]){for(let A=0,o=e.length;A<o;A++)TA(e[A],this,n,t);return n.sort(xo),n}}function xo(i,e){return i.distance-e.distance}function TA(i,e,t,n){let A=!0;if(i.layers.test(e.layers)&&i.raycast(e,t)===!1&&(A=!1),A===!0&&n===!0){const o=i.children;for(let r=0,s=o.length;r<s;r++)TA(o[r],e,t,!0)}}function vo(i,e,t,n){const A=ia(n);switch(t){case 1021:return i*e;case 1024:return i*e;case 1025:return i*e*2;case 1028:return i*e/A.components*A.byteLength;case 1029:return i*e/A.components*A.byteLength;case 1030:return i*e*2/A.components*A.byteLength;case 1031:return i*e*2/A.components*A.byteLength;case 1022:return i*e*3/A.components*A.byteLength;case 1023:return i*e*4/A.components*A.byteLength;case 1033:return i*e*4/A.components*A.byteLength;case 33776:case 33777:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*8;case 33778:case 33779:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*16;case 35841:case 35843:return Math.max(i,16)*Math.max(e,8)/4;case 35840:case 35842:return Math.max(i,8)*Math.max(e,8)/2;case 36196:case 37492:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*8;case 37496:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*16;case 37808:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*16;case 37809:return Math.floor((i+4)/5)*Math.floor((e+3)/4)*16;case 37810:return Math.floor((i+4)/5)*Math.floor((e+4)/5)*16;case 37811:return Math.floor((i+5)/6)*Math.floor((e+4)/5)*16;case 37812:return Math.floor((i+5)/6)*Math.floor((e+5)/6)*16;case 37813:return Math.floor((i+7)/8)*Math.floor((e+4)/5)*16;case 37814:return Math.floor((i+7)/8)*Math.floor((e+5)/6)*16;case 37815:return Math.floor((i+7)/8)*Math.floor((e+7)/8)*16;case 37816:return Math.floor((i+9)/10)*Math.floor((e+4)/5)*16;case 37817:return Math.floor((i+9)/10)*Math.floor((e+5)/6)*16;case 37818:return Math.floor((i+9)/10)*Math.floor((e+7)/8)*16;case 37819:return Math.floor((i+9)/10)*Math.floor((e+9)/10)*16;case 37820:return Math.floor((i+11)/12)*Math.floor((e+9)/10)*16;case 37821:return Math.floor((i+11)/12)*Math.floor((e+11)/12)*16;case 36492:case 36494:case 36495:return Math.ceil(i/4)*Math.ceil(e/4)*16;case 36283:case 36284:return Math.ceil(i/4)*Math.ceil(e/4)*8;case 36285:case 36286:return Math.ceil(i/4)*Math.ceil(e/4)*16}throw new Error(`Unable to determine texture byte length for ${t} format.`)}function ia(i){switch(i){case 1009:case 1010:return{byteLength:1,components:1};case 1012:case 1011:case 1016:return{byteLength:2,components:1};case 1017:case 1018:return{byteLength:2,components:4};case 1014:case 1013:case 1015:return{byteLength:4,components:1};case 35902:return{byteLength:4,components:3}}throw new Error(`Unknown texture type ${i}.`)}typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:"174"}}));typeof window<"u"&&(window.__THREE__?console.warn("WARNING: Multiple instances of Three.js being imported."):window.__THREE__="174");/**
 * @license
 * Copyright 2010-2025 Three.js Authors
 * SPDX-License-Identifier: MIT
 */function Ir(){let i=null,e=!1,t=null,n=null;function A(o,r){t(o,r),n=i.requestAnimationFrame(A)}return{start:function(){e!==!0&&t!==null&&(n=i.requestAnimationFrame(A),e=!0)},stop:function(){i.cancelAnimationFrame(n),e=!1},setAnimationLoop:function(o){t=o},setContext:function(o){i=o}}}function Aa(i){const e=new WeakMap;function t(s,a){const g=s.array,c=s.usage,u=g.byteLength,h=i.createBuffer();i.bindBuffer(a,h),i.bufferData(a,g,c),s.onUploadCallback();let f;if(g instanceof Float32Array)f=i.FLOAT;else if(g instanceof Uint16Array)s.isFloat16BufferAttribute?f=i.HALF_FLOAT:f=i.UNSIGNED_SHORT;else if(g instanceof Int16Array)f=i.SHORT;else if(g instanceof Uint32Array)f=i.UNSIGNED_INT;else if(g instanceof Int32Array)f=i.INT;else if(g instanceof Int8Array)f=i.BYTE;else if(g instanceof Uint8Array)f=i.UNSIGNED_BYTE;else if(g instanceof Uint8ClampedArray)f=i.UNSIGNED_BYTE;else throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+g);return{buffer:h,type:f,bytesPerElement:g.BYTES_PER_ELEMENT,version:s.version,size:u}}function n(s,a,g){const c=a.array,u=a.updateRanges;if(i.bindBuffer(g,s),u.length===0)i.bufferSubData(g,0,c);else{u.sort((f,d)=>f.start-d.start);let h=0;for(let f=1;f<u.length;f++){const d=u[h],I=u[f];I.start<=d.start+d.count+1?d.count=Math.max(d.count,I.start+I.count-d.start):(++h,u[h]=I)}u.length=h+1;for(let f=0,d=u.length;f<d;f++){const I=u[f];i.bufferSubData(g,I.start*c.BYTES_PER_ELEMENT,c,I.start,I.count)}a.clearUpdateRanges()}a.onUploadCallback()}function A(s){return s.isInterleavedBufferAttribute&&(s=s.data),e.get(s)}function o(s){s.isInterleavedBufferAttribute&&(s=s.data);const a=e.get(s);a&&(i.deleteBuffer(a.buffer),e.delete(s))}function r(s,a){if(s.isInterleavedBufferAttribute&&(s=s.data),s.isGLBufferAttribute){const c=e.get(s);(!c||c.version<s.version)&&e.set(s,{buffer:s.buffer,type:s.type,bytesPerElement:s.elementSize,version:s.version});return}const g=e.get(s);if(g===void 0)e.set(s,t(s,a));else if(g.version<s.version){if(g.size!==s.array.byteLength)throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");n(g.buffer,s,a),g.version=s.version}}return{get:A,remove:o,update:r}}var oa=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,ra=`#ifdef USE_ALPHAHASH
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
#endif`,sa=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,aa=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,ga=`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,ca=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,la=`#ifdef USE_AOMAP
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
#endif`,ha=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,ua=`#ifdef USE_BATCHING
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
#endif`,Ba=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,fa=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,da=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,pa=`float G_BlinnPhong_Implicit( ) {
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
} // validated`,Ca=`#ifdef USE_IRIDESCENCE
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
#endif`,ma=`#ifdef USE_BUMPMAP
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
#endif`,Ea=`#if NUM_CLIPPING_PLANES > 0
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
#endif`,Ia=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,wa=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,Ma=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,_a=`#if defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#elif defined( USE_COLOR )
	diffuseColor.rgb *= vColor;
#endif`,Sa=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR )
	varying vec3 vColor;
#endif`,Fa=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec3 vColor;
#endif`,Da=`#if defined( USE_COLOR_ALPHA )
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
#endif`,xa=`#define PI 3.141592653589793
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
} // validated`,va=`#ifdef ENVMAP_TYPE_CUBE_UV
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
#endif`,ya=`vec3 transformedNormal = objectNormal;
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
#endif`,Ta=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,Qa=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,Ga=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,Ya=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,Ra="gl_FragColor = linearToOutputTexel( gl_FragColor );",Ua=`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,ba=`#ifdef USE_ENVMAP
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
#endif`,La=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform float flipEnvMap;
	uniform mat3 envMapRotation;
	#ifdef ENVMAP_TYPE_CUBE
		uniform samplerCube envMap;
	#else
		uniform sampler2D envMap;
	#endif
	
#endif`,Pa=`#ifdef USE_ENVMAP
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
#endif`,Ha=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,Oa=`#ifdef USE_ENVMAP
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
#endif`,Na=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,Wa=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,Ka=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,Va=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,ka=`#ifdef USE_GRADIENTMAP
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
}`,Ja=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,Xa=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,za=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,qa=`uniform bool receiveShadow;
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
#endif`,Za=`#ifdef USE_ENVMAP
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
#endif`,ja=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,$a=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,eg=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,tg=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,ng=`PhysicalMaterial material;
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
#endif`,ig=`struct PhysicalMaterial {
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
}`,Ag=`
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
#endif`,og=`#if defined( RE_IndirectDiffuse )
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
#endif`,rg=`#if defined( RE_IndirectDiffuse )
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,sg=`#if defined( USE_LOGDEPTHBUF )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,ag=`#if defined( USE_LOGDEPTHBUF )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,gg=`#ifdef USE_LOGDEPTHBUF
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,cg=`#ifdef USE_LOGDEPTHBUF
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,lg=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,hg=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,ug=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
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
#endif`,Bg=`#if defined( USE_POINTS_UV )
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
#endif`,fg=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,dg=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,pg=`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,Cg=`#if defined( USE_MORPHCOLORS )
	vColor *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,mg=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,Eg=`#ifdef USE_MORPHTARGETS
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
#endif`,Ig=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,wg=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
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
vec3 nonPerturbedNormal = normal;`,Mg=`#ifdef USE_NORMALMAP_OBJECTSPACE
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
#endif`,_g=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,Sg=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,Fg=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
	#endif
#endif`,Dg=`#ifdef USE_NORMALMAP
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
#endif`,xg=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,vg=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,yg=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,Tg=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,Qg=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,Gg=`vec3 packNormalToRGB( const in vec3 normal ) {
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
}`,Yg=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,Rg=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,Ug=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,bg=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,Lg=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,Pg=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,Hg=`#if NUM_SPOT_LIGHT_COORDS > 0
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
		return step( compare, unpackRGBAToDepth( texture2D( depths, uv ) ) );
	}
	vec2 texture2DDistribution( sampler2D shadow, vec2 uv ) {
		return unpackRGBATo2Half( texture2D( shadow, uv ) );
	}
	float VSMShadow (sampler2D shadow, vec2 uv, float compare ){
		float occlusion = 1.0;
		vec2 distribution = texture2DDistribution( shadow, uv );
		float hard_shadow = step( compare , distribution.x );
		if (hard_shadow != 1.0 ) {
			float distance = compare - distribution.x ;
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
#endif`,Og=`#if NUM_SPOT_LIGHT_COORDS > 0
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
#endif`,Ng=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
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
#endif`,Wg=`float getShadowMask() {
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
}`,Kg=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,Vg=`#ifdef USE_SKINNING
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
#endif`,kg=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,Jg=`#ifdef USE_SKINNING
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
#endif`,Xg=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,zg=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,qg=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,Zg=`#ifndef saturate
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
vec3 CustomToneMapping( vec3 color ) { return color; }`,jg=`#ifdef USE_TRANSMISSION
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
#endif`,$g=`#ifdef USE_TRANSMISSION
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
#endif`,ec=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,tc=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,nc=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,ic=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`;const Ac=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,oc=`uniform sampler2D t2D;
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
}`,rc=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,sc=`#ifdef ENVMAP_TYPE_CUBE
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
}`,ac=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,gc=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,cc=`#include <common>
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
}`,lc=`#if DEPTH_PACKING == 3200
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
	float fragCoordZ = 0.5 * vHighPrecisionZW[0] / vHighPrecisionZW[1] + 0.5;
	#if DEPTH_PACKING == 3200
		gl_FragColor = vec4( vec3( 1.0 - fragCoordZ ), opacity );
	#elif DEPTH_PACKING == 3201
		gl_FragColor = packDepthToRGBA( fragCoordZ );
	#elif DEPTH_PACKING == 3202
		gl_FragColor = vec4( packDepthToRGB( fragCoordZ ), 1.0 );
	#elif DEPTH_PACKING == 3203
		gl_FragColor = vec4( packDepthToRG( fragCoordZ ), 0.0, 1.0 );
	#endif
}`,hc=`#define DISTANCE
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
}`,uc=`#define DISTANCE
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
}`,Bc=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,fc=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,dc=`uniform float scale;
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
}`,pc=`uniform vec3 diffuse;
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
}`,Cc=`#include <common>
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
}`,mc=`uniform vec3 diffuse;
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
}`,Ec=`#define LAMBERT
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
}`,Ic=`#define LAMBERT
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
}`,wc=`#define MATCAP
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
}`,Mc=`#define MATCAP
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
}`,_c=`#define NORMAL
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
}`,Sc=`#define NORMAL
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
}`,Fc=`#define PHONG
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
}`,Dc=`#define PHONG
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
}`,xc=`#define STANDARD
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
}`,vc=`#define STANDARD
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
}`,yc=`#define TOON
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
}`,Tc=`#define TOON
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
}`,Qc=`uniform float size;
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
}`,Gc=`uniform vec3 diffuse;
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
}`,Yc=`#include <common>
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
}`,Rc=`uniform vec3 color;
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
}`,Uc=`uniform float rotation;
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
}`,bc=`uniform vec3 diffuse;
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
}`,Te={alphahash_fragment:oa,alphahash_pars_fragment:ra,alphamap_fragment:sa,alphamap_pars_fragment:aa,alphatest_fragment:ga,alphatest_pars_fragment:ca,aomap_fragment:la,aomap_pars_fragment:ha,batching_pars_vertex:ua,batching_vertex:Ba,begin_vertex:fa,beginnormal_vertex:da,bsdfs:pa,iridescence_fragment:Ca,bumpmap_pars_fragment:ma,clipping_planes_fragment:Ea,clipping_planes_pars_fragment:Ia,clipping_planes_pars_vertex:wa,clipping_planes_vertex:Ma,color_fragment:_a,color_pars_fragment:Sa,color_pars_vertex:Fa,color_vertex:Da,common:xa,cube_uv_reflection_fragment:va,defaultnormal_vertex:ya,displacementmap_pars_vertex:Ta,displacementmap_vertex:Qa,emissivemap_fragment:Ga,emissivemap_pars_fragment:Ya,colorspace_fragment:Ra,colorspace_pars_fragment:Ua,envmap_fragment:ba,envmap_common_pars_fragment:La,envmap_pars_fragment:Pa,envmap_pars_vertex:Ha,envmap_physical_pars_fragment:Za,envmap_vertex:Oa,fog_vertex:Na,fog_pars_vertex:Wa,fog_fragment:Ka,fog_pars_fragment:Va,gradientmap_pars_fragment:ka,lightmap_pars_fragment:Ja,lights_lambert_fragment:Xa,lights_lambert_pars_fragment:za,lights_pars_begin:qa,lights_toon_fragment:ja,lights_toon_pars_fragment:$a,lights_phong_fragment:eg,lights_phong_pars_fragment:tg,lights_physical_fragment:ng,lights_physical_pars_fragment:ig,lights_fragment_begin:Ag,lights_fragment_maps:og,lights_fragment_end:rg,logdepthbuf_fragment:sg,logdepthbuf_pars_fragment:ag,logdepthbuf_pars_vertex:gg,logdepthbuf_vertex:cg,map_fragment:lg,map_pars_fragment:hg,map_particle_fragment:ug,map_particle_pars_fragment:Bg,metalnessmap_fragment:fg,metalnessmap_pars_fragment:dg,morphinstance_vertex:pg,morphcolor_vertex:Cg,morphnormal_vertex:mg,morphtarget_pars_vertex:Eg,morphtarget_vertex:Ig,normal_fragment_begin:wg,normal_fragment_maps:Mg,normal_pars_fragment:_g,normal_pars_vertex:Sg,normal_vertex:Fg,normalmap_pars_fragment:Dg,clearcoat_normal_fragment_begin:xg,clearcoat_normal_fragment_maps:vg,clearcoat_pars_fragment:yg,iridescence_pars_fragment:Tg,opaque_fragment:Qg,packing:Gg,premultiplied_alpha_fragment:Yg,project_vertex:Rg,dithering_fragment:Ug,dithering_pars_fragment:bg,roughnessmap_fragment:Lg,roughnessmap_pars_fragment:Pg,shadowmap_pars_fragment:Hg,shadowmap_pars_vertex:Og,shadowmap_vertex:Ng,shadowmask_pars_fragment:Wg,skinbase_vertex:Kg,skinning_pars_vertex:Vg,skinning_vertex:kg,skinnormal_vertex:Jg,specularmap_fragment:Xg,specularmap_pars_fragment:zg,tonemapping_fragment:qg,tonemapping_pars_fragment:Zg,transmission_fragment:jg,transmission_pars_fragment:$g,uv_pars_fragment:ec,uv_pars_vertex:tc,uv_vertex:nc,worldpos_vertex:ic,background_vert:Ac,background_frag:oc,backgroundCube_vert:rc,backgroundCube_frag:sc,cube_vert:ac,cube_frag:gc,depth_vert:cc,depth_frag:lc,distanceRGBA_vert:hc,distanceRGBA_frag:uc,equirect_vert:Bc,equirect_frag:fc,linedashed_vert:dc,linedashed_frag:pc,meshbasic_vert:Cc,meshbasic_frag:mc,meshlambert_vert:Ec,meshlambert_frag:Ic,meshmatcap_vert:wc,meshmatcap_frag:Mc,meshnormal_vert:_c,meshnormal_frag:Sc,meshphong_vert:Fc,meshphong_frag:Dc,meshphysical_vert:xc,meshphysical_frag:vc,meshtoon_vert:yc,meshtoon_frag:Tc,points_vert:Qc,points_frag:Gc,shadow_vert:Yc,shadow_frag:Rc,sprite_vert:Uc,sprite_frag:bc},te={common:{diffuse:{value:new Ye(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new ve},alphaMap:{value:null},alphaMapTransform:{value:new ve},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new ve}},envmap:{envMap:{value:null},envMapRotation:{value:new ve},flipEnvMap:{value:-1},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new ve}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new ve}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new ve},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new ve},normalScale:{value:new Re(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new ve},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new ve}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new ve}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new ve}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new Ye(16777215)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMap:{value:[]},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotShadowMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMap:{value:[]},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null}},points:{diffuse:{value:new Ye(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new ve},alphaTest:{value:0},uvTransform:{value:new ve}},sprite:{diffuse:{value:new Ye(16777215)},opacity:{value:1},center:{value:new Re(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new ve},alphaMap:{value:null},alphaMapTransform:{value:new ve},alphaTest:{value:0}}},Ht={basic:{uniforms:mt([te.common,te.specularmap,te.envmap,te.aomap,te.lightmap,te.fog]),vertexShader:Te.meshbasic_vert,fragmentShader:Te.meshbasic_frag},lambert:{uniforms:mt([te.common,te.specularmap,te.envmap,te.aomap,te.lightmap,te.emissivemap,te.bumpmap,te.normalmap,te.displacementmap,te.fog,te.lights,{emissive:{value:new Ye(0)}}]),vertexShader:Te.meshlambert_vert,fragmentShader:Te.meshlambert_frag},phong:{uniforms:mt([te.common,te.specularmap,te.envmap,te.aomap,te.lightmap,te.emissivemap,te.bumpmap,te.normalmap,te.displacementmap,te.fog,te.lights,{emissive:{value:new Ye(0)},specular:{value:new Ye(1118481)},shininess:{value:30}}]),vertexShader:Te.meshphong_vert,fragmentShader:Te.meshphong_frag},standard:{uniforms:mt([te.common,te.envmap,te.aomap,te.lightmap,te.emissivemap,te.bumpmap,te.normalmap,te.displacementmap,te.roughnessmap,te.metalnessmap,te.fog,te.lights,{emissive:{value:new Ye(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:Te.meshphysical_vert,fragmentShader:Te.meshphysical_frag},toon:{uniforms:mt([te.common,te.aomap,te.lightmap,te.emissivemap,te.bumpmap,te.normalmap,te.displacementmap,te.gradientmap,te.fog,te.lights,{emissive:{value:new Ye(0)}}]),vertexShader:Te.meshtoon_vert,fragmentShader:Te.meshtoon_frag},matcap:{uniforms:mt([te.common,te.bumpmap,te.normalmap,te.displacementmap,te.fog,{matcap:{value:null}}]),vertexShader:Te.meshmatcap_vert,fragmentShader:Te.meshmatcap_frag},points:{uniforms:mt([te.points,te.fog]),vertexShader:Te.points_vert,fragmentShader:Te.points_frag},dashed:{uniforms:mt([te.common,te.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:Te.linedashed_vert,fragmentShader:Te.linedashed_frag},depth:{uniforms:mt([te.common,te.displacementmap]),vertexShader:Te.depth_vert,fragmentShader:Te.depth_frag},normal:{uniforms:mt([te.common,te.bumpmap,te.normalmap,te.displacementmap,{opacity:{value:1}}]),vertexShader:Te.meshnormal_vert,fragmentShader:Te.meshnormal_frag},sprite:{uniforms:mt([te.sprite,te.fog]),vertexShader:Te.sprite_vert,fragmentShader:Te.sprite_frag},background:{uniforms:{uvTransform:{value:new ve},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:Te.background_vert,fragmentShader:Te.background_frag},backgroundCube:{uniforms:{envMap:{value:null},flipEnvMap:{value:-1},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new ve}},vertexShader:Te.backgroundCube_vert,fragmentShader:Te.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:Te.cube_vert,fragmentShader:Te.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:Te.equirect_vert,fragmentShader:Te.equirect_frag},distanceRGBA:{uniforms:mt([te.common,te.displacementmap,{referencePosition:{value:new R},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:Te.distanceRGBA_vert,fragmentShader:Te.distanceRGBA_frag},shadow:{uniforms:mt([te.lights,te.fog,{color:{value:new Ye(0)},opacity:{value:1}}]),vertexShader:Te.shadow_vert,fragmentShader:Te.shadow_frag}};Ht.physical={uniforms:mt([Ht.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new ve},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new ve},clearcoatNormalScale:{value:new Re(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new ve},dispersion:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new ve},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new ve},sheen:{value:0},sheenColor:{value:new Ye(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new ve},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new ve},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new ve},transmissionSamplerSize:{value:new Re},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new ve},attenuationDistance:{value:0},attenuationColor:{value:new Ye(0)},specularColor:{value:new Ye(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new ve},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new ve},anisotropyVector:{value:new Re},anisotropyMap:{value:null},anisotropyMapTransform:{value:new ve}}]),vertexShader:Te.meshphysical_vert,fragmentShader:Te.meshphysical_frag};const bi={r:0,b:0,g:0},gn=new Pt,Lc=new qe;function Pc(i,e,t,n,A,o,r){const s=new Ye(0);let a=o===!0?0:1,g,c,u=null,h=0,f=null;function d(M){let m=M.isScene===!0?M.background:null;return m&&m.isTexture&&(m=(M.backgroundBlurriness>0?t:e).get(m)),m}function I(M){let m=!1;const Q=d(M);Q===null?l(s,a):Q&&Q.isColor&&(l(Q,1),m=!0);const F=i.xr.getEnvironmentBlendMode();F==="additive"?n.buffers.color.setClear(0,0,0,1,r):F==="alpha-blend"&&n.buffers.color.setClear(0,0,0,0,r),(i.autoClear||m)&&(n.buffers.depth.setTest(!0),n.buffers.depth.setMask(!0),n.buffers.color.setMask(!0),i.clear(i.autoClearColor,i.autoClearDepth,i.autoClearStencil))}function B(M,m){const Q=d(m);Q&&(Q.isCubeTexture||Q.mapping===306)?(c===void 0&&(c=new bt(new li(1,1,1),new tn({name:"BackgroundCubeMaterial",uniforms:On(Ht.backgroundCube.uniforms),vertexShader:Ht.backgroundCube.vertexShader,fragmentShader:Ht.backgroundCube.fragmentShader,side:1,depthTest:!1,depthWrite:!1,fog:!1})),c.geometry.deleteAttribute("normal"),c.geometry.deleteAttribute("uv"),c.onBeforeRender=function(F,D,y){this.matrixWorld.copyPosition(y.matrixWorld)},Object.defineProperty(c.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),A.update(c)),gn.copy(m.backgroundRotation),gn.x*=-1,gn.y*=-1,gn.z*=-1,Q.isCubeTexture&&Q.isRenderTargetTexture===!1&&(gn.y*=-1,gn.z*=-1),c.material.uniforms.envMap.value=Q,c.material.uniforms.flipEnvMap.value=Q.isCubeTexture&&Q.isRenderTargetTexture===!1?-1:1,c.material.uniforms.backgroundBlurriness.value=m.backgroundBlurriness,c.material.uniforms.backgroundIntensity.value=m.backgroundIntensity,c.material.uniforms.backgroundRotation.value.setFromMatrix4(Lc.makeRotationFromEuler(gn)),c.material.toneMapped=We.getTransfer(Q.colorSpace)!==Xe,(u!==Q||h!==Q.version||f!==i.toneMapping)&&(c.material.needsUpdate=!0,u=Q,h=Q.version,f=i.toneMapping),c.layers.enableAll(),M.unshift(c,c.geometry,c.material,0,0,null)):Q&&Q.isTexture&&(g===void 0&&(g=new bt(new Xi(2,2),new tn({name:"BackgroundMaterial",uniforms:On(Ht.background.uniforms),vertexShader:Ht.background.vertexShader,fragmentShader:Ht.background.fragmentShader,side:0,depthTest:!1,depthWrite:!1,fog:!1})),g.geometry.deleteAttribute("normal"),Object.defineProperty(g.material,"map",{get:function(){return this.uniforms.t2D.value}}),A.update(g)),g.material.uniforms.t2D.value=Q,g.material.uniforms.backgroundIntensity.value=m.backgroundIntensity,g.material.toneMapped=We.getTransfer(Q.colorSpace)!==Xe,Q.matrixAutoUpdate===!0&&Q.updateMatrix(),g.material.uniforms.uvTransform.value.copy(Q.matrix),(u!==Q||h!==Q.version||f!==i.toneMapping)&&(g.material.needsUpdate=!0,u=Q,h=Q.version,f=i.toneMapping),g.layers.enableAll(),M.unshift(g,g.geometry,g.material,0,0,null))}function l(M,m){M.getRGB(bi,sr(i)),n.buffers.color.setClear(bi.r,bi.g,bi.b,m,r)}function S(){c!==void 0&&(c.geometry.dispose(),c.material.dispose(),c=void 0),g!==void 0&&(g.geometry.dispose(),g.material.dispose(),g=void 0)}return{getClearColor:function(){return s},setClearColor:function(M,m=1){s.set(M),a=m,l(s,a)},getClearAlpha:function(){return a},setClearAlpha:function(M){a=M,l(s,a)},render:I,addToRenderList:B,dispose:S}}function Hc(i,e){const t=i.getParameter(i.MAX_VERTEX_ATTRIBS),n={},A=h(null);let o=A,r=!1;function s(C,v,H,P,W){let z=!1;const K=u(P,H,v);o!==K&&(o=K,g(o.object)),z=f(C,P,H,W),z&&d(C,P,H,W),W!==null&&e.update(W,i.ELEMENT_ARRAY_BUFFER),(z||r)&&(r=!1,m(C,v,H,P),W!==null&&i.bindBuffer(i.ELEMENT_ARRAY_BUFFER,e.get(W).buffer))}function a(){return i.createVertexArray()}function g(C){return i.bindVertexArray(C)}function c(C){return i.deleteVertexArray(C)}function u(C,v,H){const P=H.wireframe===!0;let W=n[C.id];W===void 0&&(W={},n[C.id]=W);let z=W[v.id];z===void 0&&(z={},W[v.id]=z);let K=z[P];return K===void 0&&(K=h(a()),z[P]=K),K}function h(C){const v=[],H=[],P=[];for(let W=0;W<t;W++)v[W]=0,H[W]=0,P[W]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:v,enabledAttributes:H,attributeDivisors:P,object:C,attributes:{},index:null}}function f(C,v,H,P){const W=o.attributes,z=v.attributes;let K=0;const $=H.getAttributes();for(const N in $)if($[N].location>=0){const ce=W[N];let Ce=z[N];if(Ce===void 0&&(N==="instanceMatrix"&&C.instanceMatrix&&(Ce=C.instanceMatrix),N==="instanceColor"&&C.instanceColor&&(Ce=C.instanceColor)),ce===void 0||ce.attribute!==Ce||Ce&&ce.data!==Ce.data)return!0;K++}return o.attributesNum!==K||o.index!==P}function d(C,v,H,P){const W={},z=v.attributes;let K=0;const $=H.getAttributes();for(const N in $)if($[N].location>=0){let ce=z[N];ce===void 0&&(N==="instanceMatrix"&&C.instanceMatrix&&(ce=C.instanceMatrix),N==="instanceColor"&&C.instanceColor&&(ce=C.instanceColor));const Ce={};Ce.attribute=ce,ce&&ce.data&&(Ce.data=ce.data),W[N]=Ce,K++}o.attributes=W,o.attributesNum=K,o.index=P}function I(){const C=o.newAttributes;for(let v=0,H=C.length;v<H;v++)C[v]=0}function B(C){l(C,0)}function l(C,v){const H=o.newAttributes,P=o.enabledAttributes,W=o.attributeDivisors;H[C]=1,P[C]===0&&(i.enableVertexAttribArray(C),P[C]=1),W[C]!==v&&(i.vertexAttribDivisor(C,v),W[C]=v)}function S(){const C=o.newAttributes,v=o.enabledAttributes;for(let H=0,P=v.length;H<P;H++)v[H]!==C[H]&&(i.disableVertexAttribArray(H),v[H]=0)}function M(C,v,H,P,W,z,K){K===!0?i.vertexAttribIPointer(C,v,H,W,z):i.vertexAttribPointer(C,v,H,P,W,z)}function m(C,v,H,P){I();const W=P.attributes,z=H.getAttributes(),K=v.defaultAttributeValues;for(const $ in z){const N=z[$];if(N.location>=0){let Ae=W[$];if(Ae===void 0&&($==="instanceMatrix"&&C.instanceMatrix&&(Ae=C.instanceMatrix),$==="instanceColor"&&C.instanceColor&&(Ae=C.instanceColor)),Ae!==void 0){const ce=Ae.normalized,Ce=Ae.itemSize,Qe=e.get(Ae);if(Qe===void 0)continue;const ze=Qe.buffer,k=Qe.type,ee=Qe.bytesPerElement,fe=k===i.INT||k===i.UNSIGNED_INT||Ae.gpuType===1013;if(Ae.isInterleavedBufferAttribute){const oe=Ae.data,we=oe.stride,Ke=Ae.offset;if(oe.isInstancedInterleavedBuffer){for(let _e=0;_e<N.locationSize;_e++)l(N.location+_e,oe.meshPerAttribute);C.isInstancedMesh!==!0&&P._maxInstanceCount===void 0&&(P._maxInstanceCount=oe.meshPerAttribute*oe.count)}else for(let _e=0;_e<N.locationSize;_e++)B(N.location+_e);i.bindBuffer(i.ARRAY_BUFFER,ze);for(let _e=0;_e<N.locationSize;_e++)M(N.location+_e,Ce/N.locationSize,k,ce,we*ee,(Ke+Ce/N.locationSize*_e)*ee,fe)}else{if(Ae.isInstancedBufferAttribute){for(let oe=0;oe<N.locationSize;oe++)l(N.location+oe,Ae.meshPerAttribute);C.isInstancedMesh!==!0&&P._maxInstanceCount===void 0&&(P._maxInstanceCount=Ae.meshPerAttribute*Ae.count)}else for(let oe=0;oe<N.locationSize;oe++)B(N.location+oe);i.bindBuffer(i.ARRAY_BUFFER,ze);for(let oe=0;oe<N.locationSize;oe++)M(N.location+oe,Ce/N.locationSize,k,ce,Ce*ee,Ce/N.locationSize*oe*ee,fe)}}else if(K!==void 0){const ce=K[$];if(ce!==void 0)switch(ce.length){case 2:i.vertexAttrib2fv(N.location,ce);break;case 3:i.vertexAttrib3fv(N.location,ce);break;case 4:i.vertexAttrib4fv(N.location,ce);break;default:i.vertexAttrib1fv(N.location,ce)}}}}S()}function Q(){y();for(const C in n){const v=n[C];for(const H in v){const P=v[H];for(const W in P)c(P[W].object),delete P[W];delete v[H]}delete n[C]}}function F(C){if(n[C.id]===void 0)return;const v=n[C.id];for(const H in v){const P=v[H];for(const W in P)c(P[W].object),delete P[W];delete v[H]}delete n[C.id]}function D(C){for(const v in n){const H=n[v];if(H[C.id]===void 0)continue;const P=H[C.id];for(const W in P)c(P[W].object),delete P[W];delete H[C.id]}}function y(){w(),r=!0,o!==A&&(o=A,g(o.object))}function w(){A.geometry=null,A.program=null,A.wireframe=!1}return{setup:s,reset:y,resetDefaultState:w,dispose:Q,releaseStatesOfGeometry:F,releaseStatesOfProgram:D,initAttributes:I,enableAttribute:B,disableUnusedAttributes:S}}function Oc(i,e,t){let n;function A(g){n=g}function o(g,c){i.drawArrays(n,g,c),t.update(c,n,1)}function r(g,c,u){u!==0&&(i.drawArraysInstanced(n,g,c,u),t.update(c,n,u))}function s(g,c,u){if(u===0)return;e.get("WEBGL_multi_draw").multiDrawArraysWEBGL(n,g,0,c,0,u);let f=0;for(let d=0;d<u;d++)f+=c[d];t.update(f,n,1)}function a(g,c,u,h){if(u===0)return;const f=e.get("WEBGL_multi_draw");if(f===null)for(let d=0;d<g.length;d++)r(g[d],c[d],h[d]);else{f.multiDrawArraysInstancedWEBGL(n,g,0,c,0,h,0,u);let d=0;for(let I=0;I<u;I++)d+=c[I]*h[I];t.update(d,n,1)}}this.setMode=A,this.render=o,this.renderInstances=r,this.renderMultiDraw=s,this.renderMultiDrawInstances=a}function Nc(i,e,t,n){let A;function o(){if(A!==void 0)return A;if(e.has("EXT_texture_filter_anisotropic")===!0){const D=e.get("EXT_texture_filter_anisotropic");A=i.getParameter(D.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else A=0;return A}function r(D){return!(D!==1023&&n.convert(D)!==i.getParameter(i.IMPLEMENTATION_COLOR_READ_FORMAT))}function s(D){const y=D===1016&&(e.has("EXT_color_buffer_half_float")||e.has("EXT_color_buffer_float"));return!(D!==1009&&n.convert(D)!==i.getParameter(i.IMPLEMENTATION_COLOR_READ_TYPE)&&D!==1015&&!y)}function a(D){if(D==="highp"){if(i.getShaderPrecisionFormat(i.VERTEX_SHADER,i.HIGH_FLOAT).precision>0&&i.getShaderPrecisionFormat(i.FRAGMENT_SHADER,i.HIGH_FLOAT).precision>0)return"highp";D="mediump"}return D==="mediump"&&i.getShaderPrecisionFormat(i.VERTEX_SHADER,i.MEDIUM_FLOAT).precision>0&&i.getShaderPrecisionFormat(i.FRAGMENT_SHADER,i.MEDIUM_FLOAT).precision>0?"mediump":"lowp"}let g=t.precision!==void 0?t.precision:"highp";const c=a(g);c!==g&&(console.warn("THREE.WebGLRenderer:",g,"not supported, using",c,"instead."),g=c);const u=t.logarithmicDepthBuffer===!0,h=t.reverseDepthBuffer===!0&&e.has("EXT_clip_control"),f=i.getParameter(i.MAX_TEXTURE_IMAGE_UNITS),d=i.getParameter(i.MAX_VERTEX_TEXTURE_IMAGE_UNITS),I=i.getParameter(i.MAX_TEXTURE_SIZE),B=i.getParameter(i.MAX_CUBE_MAP_TEXTURE_SIZE),l=i.getParameter(i.MAX_VERTEX_ATTRIBS),S=i.getParameter(i.MAX_VERTEX_UNIFORM_VECTORS),M=i.getParameter(i.MAX_VARYING_VECTORS),m=i.getParameter(i.MAX_FRAGMENT_UNIFORM_VECTORS),Q=d>0,F=i.getParameter(i.MAX_SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:o,getMaxPrecision:a,textureFormatReadable:r,textureTypeReadable:s,precision:g,logarithmicDepthBuffer:u,reverseDepthBuffer:h,maxTextures:f,maxVertexTextures:d,maxTextureSize:I,maxCubemapSize:B,maxAttributes:l,maxVertexUniforms:S,maxVaryings:M,maxFragmentUniforms:m,vertexTextures:Q,maxSamples:F}}function Wc(i){const e=this;let t=null,n=0,A=!1,o=!1;const r=new hn,s=new ve,a={value:null,needsUpdate:!1};this.uniform=a,this.numPlanes=0,this.numIntersection=0,this.init=function(u,h){const f=u.length!==0||h||n!==0||A;return A=h,n=u.length,f},this.beginShadows=function(){o=!0,c(null)},this.endShadows=function(){o=!1},this.setGlobalState=function(u,h){t=c(u,h,0)},this.setState=function(u,h,f){const d=u.clippingPlanes,I=u.clipIntersection,B=u.clipShadows,l=i.get(u);if(!A||d===null||d.length===0||o&&!B)o?c(null):g();else{const S=o?0:n,M=S*4;let m=l.clippingState||null;a.value=m,m=c(d,h,M,f);for(let Q=0;Q!==M;++Q)m[Q]=t[Q];l.clippingState=m,this.numIntersection=I?this.numPlanes:0,this.numPlanes+=S}};function g(){a.value!==t&&(a.value=t,a.needsUpdate=n>0),e.numPlanes=n,e.numIntersection=0}function c(u,h,f,d){const I=u!==null?u.length:0;let B=null;if(I!==0){if(B=a.value,d!==!0||B===null){const l=f+I*4,S=h.matrixWorldInverse;s.getNormalMatrix(S),(B===null||B.length<l)&&(B=new Float32Array(l));for(let M=0,m=f;M!==I;++M,m+=4)r.copy(u[M]).applyMatrix4(S,s),r.normal.toArray(B,m),B[m+3]=r.constant}a.value=B,a.needsUpdate=!0}return e.numPlanes=I,e.numIntersection=0,B}}function Kc(i){let e=new WeakMap;function t(r,s){return s===303?r.mapping=301:s===304&&(r.mapping=302),r}function n(r){if(r&&r.isTexture){const s=r.mapping;if(s===303||s===304)if(e.has(r)){const a=e.get(r).texture;return t(a,r.mapping)}else{const a=r.image;if(a&&a.height>0){const g=new Ds(a.height);return g.fromEquirectangularTexture(i,r),e.set(r,g),r.addEventListener("dispose",A),t(g.texture,r.mapping)}else return null}}return r}function A(r){const s=r.target;s.removeEventListener("dispose",A);const a=e.get(s);a!==void 0&&(e.delete(s),a.dispose())}function o(){e=new WeakMap}return{get:n,dispose:o}}const Un=4,yo=[.125,.215,.35,.446,.526,.582],Bn=20,wA=new Er,To=new Ye;let MA=null,_A=0,SA=0,FA=!1;const un=(1+Math.sqrt(5))/2,Gn=1/un,Qo=[new R(-un,Gn,0),new R(un,Gn,0),new R(-Gn,0,un),new R(Gn,0,un),new R(0,un,-Gn),new R(0,un,Gn),new R(-1,1,-1),new R(1,1,-1),new R(-1,1,1),new R(1,1,1)],Vc=new R;class Go{constructor(e){this._renderer=e,this._pingPongRenderTarget=null,this._lodMax=0,this._cubeSize=0,this._lodPlanes=[],this._sizeLods=[],this._sigmas=[],this._blurMaterial=null,this._cubemapMaterial=null,this._equirectMaterial=null,this._compileMaterial(this._blurMaterial)}fromScene(e,t=0,n=.1,A=100,o={}){const{size:r=256,position:s=Vc}=o;MA=this._renderer.getRenderTarget(),_A=this._renderer.getActiveCubeFace(),SA=this._renderer.getActiveMipmapLevel(),FA=this._renderer.xr.enabled,this._renderer.xr.enabled=!1,this._setSize(r);const a=this._allocateTargets();return a.depthBuffer=!0,this._sceneToCubeUV(e,n,A,a,s),t>0&&this._blur(a,0,0,t),this._applyPMREM(a),this._cleanup(a),a}fromEquirectangular(e,t=null){return this._fromTexture(e,t)}fromCubemap(e,t=null){return this._fromTexture(e,t)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=Uo(),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=Ro(),this._compileMaterial(this._equirectMaterial))}dispose(){this._dispose(),this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose()}_setSize(e){this._lodMax=Math.floor(Math.log2(e)),this._cubeSize=Math.pow(2,this._lodMax)}_dispose(){this._blurMaterial!==null&&this._blurMaterial.dispose(),this._pingPongRenderTarget!==null&&this._pingPongRenderTarget.dispose();for(let e=0;e<this._lodPlanes.length;e++)this._lodPlanes[e].dispose()}_cleanup(e){this._renderer.setRenderTarget(MA,_A,SA),this._renderer.xr.enabled=FA,e.scissorTest=!1,Li(e,0,0,e.width,e.height)}_fromTexture(e,t){e.mapping===301||e.mapping===302?this._setSize(e.image.length===0?16:e.image[0].width||e.image[0].image.width):this._setSize(e.image.width/4),MA=this._renderer.getRenderTarget(),_A=this._renderer.getActiveCubeFace(),SA=this._renderer.getActiveMipmapLevel(),FA=this._renderer.xr.enabled,this._renderer.xr.enabled=!1;const n=t||this._allocateTargets();return this._textureToCubeUV(e,n),this._applyPMREM(n),this._cleanup(n),n}_allocateTargets(){const e=3*Math.max(this._cubeSize,112),t=4*this._cubeSize,n={magFilter:1006,minFilter:1006,generateMipmaps:!1,type:1016,format:1023,colorSpace:Hn,depthBuffer:!1},A=Yo(e,t,n);if(this._pingPongRenderTarget===null||this._pingPongRenderTarget.width!==e||this._pingPongRenderTarget.height!==t){this._pingPongRenderTarget!==null&&this._dispose(),this._pingPongRenderTarget=Yo(e,t,n);const{_lodMax:o}=this;({sizeLods:this._sizeLods,lodPlanes:this._lodPlanes,sigmas:this._sigmas}=kc(o)),this._blurMaterial=Jc(o,e,t)}return A}_compileMaterial(e){const t=new bt(this._lodPlanes[0],e);this._renderer.compile(t,wA)}_sceneToCubeUV(e,t,n,A,o){const a=new Rt(90,1,t,n),g=[1,-1,1,1,1,1],c=[1,1,1,-1,-1,-1],u=this._renderer,h=u.autoClear,f=u.toneMapping;u.getClearColor(To),u.toneMapping=0,u.autoClear=!1;const d=new Ar({name:"PMREM.Background",side:1,depthWrite:!1,depthTest:!1}),I=new bt(new li,d);let B=!1;const l=e.background;l?l.isColor&&(d.color.copy(l),e.background=null,B=!0):(d.color.copy(To),B=!0);for(let S=0;S<6;S++){const M=S%3;M===0?(a.up.set(0,g[S],0),a.position.set(o.x,o.y,o.z),a.lookAt(o.x+c[S],o.y,o.z)):M===1?(a.up.set(0,0,g[S]),a.position.set(o.x,o.y,o.z),a.lookAt(o.x,o.y+c[S],o.z)):(a.up.set(0,g[S],0),a.position.set(o.x,o.y,o.z),a.lookAt(o.x,o.y,o.z+c[S]));const m=this._cubeSize;Li(A,M*m,S>2?m:0,m,m),u.setRenderTarget(A),B&&u.render(I,a),u.render(e,a)}I.geometry.dispose(),I.material.dispose(),u.toneMapping=f,u.autoClear=h,e.background=l}_textureToCubeUV(e,t){const n=this._renderer,A=e.mapping===301||e.mapping===302;A?(this._cubemapMaterial===null&&(this._cubemapMaterial=Uo()),this._cubemapMaterial.uniforms.flipEnvMap.value=e.isRenderTargetTexture===!1?-1:1):this._equirectMaterial===null&&(this._equirectMaterial=Ro());const o=A?this._cubemapMaterial:this._equirectMaterial,r=new bt(this._lodPlanes[0],o),s=o.uniforms;s.envMap.value=e;const a=this._cubeSize;Li(t,0,0,3*a,2*a),n.setRenderTarget(t),n.render(r,wA)}_applyPMREM(e){const t=this._renderer,n=t.autoClear;t.autoClear=!1;const A=this._lodPlanes.length;for(let o=1;o<A;o++){const r=Math.sqrt(this._sigmas[o]*this._sigmas[o]-this._sigmas[o-1]*this._sigmas[o-1]),s=Qo[(A-o-1)%Qo.length];this._blur(e,o-1,o,r,s)}t.autoClear=n}_blur(e,t,n,A,o){const r=this._pingPongRenderTarget;this._halfBlur(e,r,t,n,A,"latitudinal",o),this._halfBlur(r,e,n,n,A,"longitudinal",o)}_halfBlur(e,t,n,A,o,r,s){const a=this._renderer,g=this._blurMaterial;r!=="latitudinal"&&r!=="longitudinal"&&console.error("blur direction must be either latitudinal or longitudinal!");const c=3,u=new bt(this._lodPlanes[A],g),h=g.uniforms,f=this._sizeLods[n]-1,d=isFinite(o)?Math.PI/(2*f):2*Math.PI/(2*Bn-1),I=o/d,B=isFinite(o)?1+Math.floor(c*I):Bn;B>Bn&&console.warn(`sigmaRadians, ${o}, is too large and will clip, as it requested ${B} samples when the maximum is set to ${Bn}`);const l=[];let S=0;for(let D=0;D<Bn;++D){const y=D/I,w=Math.exp(-y*y/2);l.push(w),D===0?S+=w:D<B&&(S+=2*w)}for(let D=0;D<l.length;D++)l[D]=l[D]/S;h.envMap.value=e.texture,h.samples.value=B,h.weights.value=l,h.latitudinal.value=r==="latitudinal",s&&(h.poleAxis.value=s);const{_lodMax:M}=this;h.dTheta.value=d,h.mipInt.value=M-n;const m=this._sizeLods[A],Q=3*m*(A>M-Un?A-M+Un:0),F=4*(this._cubeSize-m);Li(t,Q,F,3*m,2*m),a.setRenderTarget(t),a.render(u,wA)}}function kc(i){const e=[],t=[],n=[];let A=i;const o=i-Un+1+yo.length;for(let r=0;r<o;r++){const s=Math.pow(2,A);t.push(s);let a=1/s;r>i-Un?a=yo[r-i+Un-1]:r===0&&(a=0),n.push(a);const g=1/(s-2),c=-g,u=1+g,h=[c,c,u,c,u,u,c,c,u,u,c,u],f=6,d=6,I=3,B=2,l=1,S=new Float32Array(I*d*f),M=new Float32Array(B*d*f),m=new Float32Array(l*d*f);for(let F=0;F<f;F++){const D=F%3*2/3-1,y=F>2?0:-1,w=[D,y,0,D+2/3,y,0,D+2/3,y+1,0,D,y,0,D+2/3,y+1,0,D,y+1,0];S.set(w,I*d*F),M.set(h,B*d*F);const C=[F,F,F,F,F,F];m.set(C,l*d*F)}const Q=new Ot;Q.setAttribute("position",new Lt(S,I)),Q.setAttribute("uv",new Lt(M,B)),Q.setAttribute("faceIndex",new Lt(m,l)),e.push(Q),A>Un&&A--}return{lodPlanes:e,sizeLods:t,sigmas:n}}function Yo(i,e,t){const n=new fn(i,e,t);return n.texture.mapping=306,n.texture.name="PMREM.cubeUv",n.scissorTest=!0,n}function Li(i,e,t,n,A){i.viewport.set(e,t,n,A),i.scissor.set(e,t,n,A)}function Jc(i,e,t){const n=new Float32Array(Bn),A=new R(0,1,0);return new tn({name:"SphericalGaussianBlur",defines:{n:Bn,CUBEUV_TEXEL_WIDTH:1/e,CUBEUV_TEXEL_HEIGHT:1/t,CUBEUV_MAX_MIP:`${i}.0`},uniforms:{envMap:{value:null},samples:{value:1},weights:{value:n},latitudinal:{value:!1},dTheta:{value:0},mipInt:{value:0},poleAxis:{value:A}},vertexShader:OA(),fragmentShader:`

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
		`,blending:0,depthTest:!1,depthWrite:!1})}function Ro(){return new tn({name:"EquirectangularToCubeUV",uniforms:{envMap:{value:null}},vertexShader:OA(),fragmentShader:`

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
		`,blending:0,depthTest:!1,depthWrite:!1})}function Uo(){return new tn({name:"CubemapToCubeUV",uniforms:{envMap:{value:null},flipEnvMap:{value:-1}},vertexShader:OA(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			uniform float flipEnvMap;

			varying vec3 vOutputDirection;

			uniform samplerCube envMap;

			void main() {

				gl_FragColor = textureCube( envMap, vec3( flipEnvMap * vOutputDirection.x, vOutputDirection.yz ) );

			}
		`,blending:0,depthTest:!1,depthWrite:!1})}function OA(){return`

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
	`}function Xc(i){let e=new WeakMap,t=null;function n(s){if(s&&s.isTexture){const a=s.mapping,g=a===303||a===304,c=a===301||a===302;if(g||c){let u=e.get(s);const h=u!==void 0?u.texture.pmremVersion:0;if(s.isRenderTargetTexture&&s.pmremVersion!==h)return t===null&&(t=new Go(i)),u=g?t.fromEquirectangular(s,u):t.fromCubemap(s,u),u.texture.pmremVersion=s.pmremVersion,e.set(s,u),u.texture;if(u!==void 0)return u.texture;{const f=s.image;return g&&f&&f.height>0||c&&f&&A(f)?(t===null&&(t=new Go(i)),u=g?t.fromEquirectangular(s):t.fromCubemap(s),u.texture.pmremVersion=s.pmremVersion,e.set(s,u),s.addEventListener("dispose",o),u.texture):null}}}return s}function A(s){let a=0;const g=6;for(let c=0;c<g;c++)s[c]!==void 0&&a++;return a===g}function o(s){const a=s.target;a.removeEventListener("dispose",o);const g=e.get(a);g!==void 0&&(e.delete(a),g.dispose())}function r(){e=new WeakMap,t!==null&&(t.dispose(),t=null)}return{get:n,dispose:r}}function zc(i){const e={};function t(n){if(e[n]!==void 0)return e[n];let A;switch(n){case"WEBGL_depth_texture":A=i.getExtension("WEBGL_depth_texture")||i.getExtension("MOZ_WEBGL_depth_texture")||i.getExtension("WEBKIT_WEBGL_depth_texture");break;case"EXT_texture_filter_anisotropic":A=i.getExtension("EXT_texture_filter_anisotropic")||i.getExtension("MOZ_EXT_texture_filter_anisotropic")||i.getExtension("WEBKIT_EXT_texture_filter_anisotropic");break;case"WEBGL_compressed_texture_s3tc":A=i.getExtension("WEBGL_compressed_texture_s3tc")||i.getExtension("MOZ_WEBGL_compressed_texture_s3tc")||i.getExtension("WEBKIT_WEBGL_compressed_texture_s3tc");break;case"WEBGL_compressed_texture_pvrtc":A=i.getExtension("WEBGL_compressed_texture_pvrtc")||i.getExtension("WEBKIT_WEBGL_compressed_texture_pvrtc");break;default:A=i.getExtension(n)}return e[n]=A,A}return{has:function(n){return t(n)!==null},init:function(){t("EXT_color_buffer_float"),t("WEBGL_clip_cull_distance"),t("OES_texture_float_linear"),t("EXT_color_buffer_half_float"),t("WEBGL_multisampled_render_to_texture"),t("WEBGL_render_shared_exponent")},get:function(n){const A=t(n);return A===null&&ln("THREE.WebGLRenderer: "+n+" extension not supported."),A}}}function qc(i,e,t,n){const A={},o=new WeakMap;function r(u){const h=u.target;h.index!==null&&e.remove(h.index);for(const d in h.attributes)e.remove(h.attributes[d]);h.removeEventListener("dispose",r),delete A[h.id];const f=o.get(h);f&&(e.remove(f),o.delete(h)),n.releaseStatesOfGeometry(h),h.isInstancedBufferGeometry===!0&&delete h._maxInstanceCount,t.memory.geometries--}function s(u,h){return A[h.id]===!0||(h.addEventListener("dispose",r),A[h.id]=!0,t.memory.geometries++),h}function a(u){const h=u.attributes;for(const f in h)e.update(h[f],i.ARRAY_BUFFER)}function g(u){const h=[],f=u.index,d=u.attributes.position;let I=0;if(f!==null){const S=f.array;I=f.version;for(let M=0,m=S.length;M<m;M+=3){const Q=S[M+0],F=S[M+1],D=S[M+2];h.push(Q,F,F,D,D,Q)}}else if(d!==void 0){const S=d.array;I=d.version;for(let M=0,m=S.length/3-1;M<m;M+=3){const Q=M+0,F=M+1,D=M+2;h.push(Q,F,F,D,D,Q)}}else return;const B=new(tr(h)?rr:or)(h,1);B.version=I;const l=o.get(u);l&&e.remove(l),o.set(u,B)}function c(u){const h=o.get(u);if(h){const f=u.index;f!==null&&h.version<f.version&&g(u)}else g(u);return o.get(u)}return{get:s,update:a,getWireframeAttribute:c}}function Zc(i,e,t){let n;function A(h){n=h}let o,r;function s(h){o=h.type,r=h.bytesPerElement}function a(h,f){i.drawElements(n,f,o,h*r),t.update(f,n,1)}function g(h,f,d){d!==0&&(i.drawElementsInstanced(n,f,o,h*r,d),t.update(f,n,d))}function c(h,f,d){if(d===0)return;e.get("WEBGL_multi_draw").multiDrawElementsWEBGL(n,f,0,o,h,0,d);let B=0;for(let l=0;l<d;l++)B+=f[l];t.update(B,n,1)}function u(h,f,d,I){if(d===0)return;const B=e.get("WEBGL_multi_draw");if(B===null)for(let l=0;l<h.length;l++)g(h[l]/r,f[l],I[l]);else{B.multiDrawElementsInstancedWEBGL(n,f,0,o,h,0,I,0,d);let l=0;for(let S=0;S<d;S++)l+=f[S]*I[S];t.update(l,n,1)}}this.setMode=A,this.setIndex=s,this.render=a,this.renderInstances=g,this.renderMultiDraw=c,this.renderMultiDrawInstances=u}function jc(i){const e={geometries:0,textures:0},t={frame:0,calls:0,triangles:0,points:0,lines:0};function n(o,r,s){switch(t.calls++,r){case i.TRIANGLES:t.triangles+=s*(o/3);break;case i.LINES:t.lines+=s*(o/2);break;case i.LINE_STRIP:t.lines+=s*(o-1);break;case i.LINE_LOOP:t.lines+=s*o;break;case i.POINTS:t.points+=s*o;break;default:console.error("THREE.WebGLInfo: Unknown draw mode:",r);break}}function A(){t.calls=0,t.triangles=0,t.points=0,t.lines=0}return{memory:e,render:t,programs:null,autoReset:!0,reset:A,update:n}}function $c(i,e,t){const n=new WeakMap,A=new At;function o(r,s,a){const g=r.morphTargetInfluences,c=s.morphAttributes.position||s.morphAttributes.normal||s.morphAttributes.color,u=c!==void 0?c.length:0;let h=n.get(s);if(h===void 0||h.count!==u){let w=function(){D.dispose(),n.delete(s),s.removeEventListener("dispose",w)};h!==void 0&&h.texture.dispose();const f=s.morphAttributes.position!==void 0,d=s.morphAttributes.normal!==void 0,I=s.morphAttributes.color!==void 0,B=s.morphAttributes.position||[],l=s.morphAttributes.normal||[],S=s.morphAttributes.color||[];let M=0;f===!0&&(M=1),d===!0&&(M=2),I===!0&&(M=3);let m=s.attributes.position.count*M,Q=1;m>e.maxTextureSize&&(Q=Math.ceil(m/e.maxTextureSize),m=e.maxTextureSize);const F=new Float32Array(m*Q*4*u),D=new nr(F,m,Q,u);D.type=1015,D.needsUpdate=!0;const y=M*4;for(let C=0;C<u;C++){const v=B[C],H=l[C],P=S[C],W=m*Q*4*C;for(let z=0;z<v.count;z++){const K=z*y;f===!0&&(A.fromBufferAttribute(v,z),F[W+K+0]=A.x,F[W+K+1]=A.y,F[W+K+2]=A.z,F[W+K+3]=0),d===!0&&(A.fromBufferAttribute(H,z),F[W+K+4]=A.x,F[W+K+5]=A.y,F[W+K+6]=A.z,F[W+K+7]=0),I===!0&&(A.fromBufferAttribute(P,z),F[W+K+8]=A.x,F[W+K+9]=A.y,F[W+K+10]=A.z,F[W+K+11]=P.itemSize===4?A.w:1)}}h={count:u,texture:D,size:new Re(m,Q)},n.set(s,h),s.addEventListener("dispose",w)}if(r.isInstancedMesh===!0&&r.morphTexture!==null)a.getUniforms().setValue(i,"morphTexture",r.morphTexture,t);else{let f=0;for(let I=0;I<g.length;I++)f+=g[I];const d=s.morphTargetsRelative?1:1-f;a.getUniforms().setValue(i,"morphTargetBaseInfluence",d),a.getUniforms().setValue(i,"morphTargetInfluences",g)}a.getUniforms().setValue(i,"morphTargetsTexture",h.texture,t),a.getUniforms().setValue(i,"morphTargetsTextureSize",h.size)}return{update:o}}function el(i,e,t,n){let A=new WeakMap;function o(a){const g=n.render.frame,c=a.geometry,u=e.get(a,c);if(A.get(u)!==g&&(e.update(u),A.set(u,g)),a.isInstancedMesh&&(a.hasEventListener("dispose",s)===!1&&a.addEventListener("dispose",s),A.get(a)!==g&&(t.update(a.instanceMatrix,i.ARRAY_BUFFER),a.instanceColor!==null&&t.update(a.instanceColor,i.ARRAY_BUFFER),A.set(a,g))),a.isSkinnedMesh){const h=a.skeleton;A.get(h)!==g&&(h.update(),A.set(h,g))}return u}function r(){A=new WeakMap}function s(a){const g=a.target;g.removeEventListener("dispose",s),t.remove(g.instanceMatrix),g.instanceColor!==null&&t.remove(g.instanceColor)}return{update:o,dispose:r}}const wr=new dt,bo=new lr(1,1),Mr=new nr,_r=new cs,Sr=new gr,Lo=[],Po=[],Ho=new Float32Array(16),Oo=new Float32Array(9),No=new Float32Array(4);function Vn(i,e,t){const n=i[0];if(n<=0||n>0)return i;const A=e*t;let o=Lo[A];if(o===void 0&&(o=new Float32Array(A),Lo[A]=o),e!==0){n.toArray(o,0);for(let r=1,s=0;r!==e;++r)s+=t,i[r].toArray(o,s)}return o}function at(i,e){if(i.length!==e.length)return!1;for(let t=0,n=i.length;t<n;t++)if(i[t]!==e[t])return!1;return!0}function gt(i,e){for(let t=0,n=e.length;t<n;t++)i[t]=e[t]}function zi(i,e){let t=Po[e];t===void 0&&(t=new Int32Array(e),Po[e]=t);for(let n=0;n!==e;++n)t[n]=i.allocateTextureUnit();return t}function tl(i,e){const t=this.cache;t[0]!==e&&(i.uniform1f(this.addr,e),t[0]=e)}function nl(i,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(i.uniform2f(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(at(t,e))return;i.uniform2fv(this.addr,e),gt(t,e)}}function il(i,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(i.uniform3f(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else if(e.r!==void 0)(t[0]!==e.r||t[1]!==e.g||t[2]!==e.b)&&(i.uniform3f(this.addr,e.r,e.g,e.b),t[0]=e.r,t[1]=e.g,t[2]=e.b);else{if(at(t,e))return;i.uniform3fv(this.addr,e),gt(t,e)}}function Al(i,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(i.uniform4f(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(at(t,e))return;i.uniform4fv(this.addr,e),gt(t,e)}}function ol(i,e){const t=this.cache,n=e.elements;if(n===void 0){if(at(t,e))return;i.uniformMatrix2fv(this.addr,!1,e),gt(t,e)}else{if(at(t,n))return;No.set(n),i.uniformMatrix2fv(this.addr,!1,No),gt(t,n)}}function rl(i,e){const t=this.cache,n=e.elements;if(n===void 0){if(at(t,e))return;i.uniformMatrix3fv(this.addr,!1,e),gt(t,e)}else{if(at(t,n))return;Oo.set(n),i.uniformMatrix3fv(this.addr,!1,Oo),gt(t,n)}}function sl(i,e){const t=this.cache,n=e.elements;if(n===void 0){if(at(t,e))return;i.uniformMatrix4fv(this.addr,!1,e),gt(t,e)}else{if(at(t,n))return;Ho.set(n),i.uniformMatrix4fv(this.addr,!1,Ho),gt(t,n)}}function al(i,e){const t=this.cache;t[0]!==e&&(i.uniform1i(this.addr,e),t[0]=e)}function gl(i,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(i.uniform2i(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(at(t,e))return;i.uniform2iv(this.addr,e),gt(t,e)}}function cl(i,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(i.uniform3i(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else{if(at(t,e))return;i.uniform3iv(this.addr,e),gt(t,e)}}function ll(i,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(i.uniform4i(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(at(t,e))return;i.uniform4iv(this.addr,e),gt(t,e)}}function hl(i,e){const t=this.cache;t[0]!==e&&(i.uniform1ui(this.addr,e),t[0]=e)}function ul(i,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(i.uniform2ui(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(at(t,e))return;i.uniform2uiv(this.addr,e),gt(t,e)}}function Bl(i,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(i.uniform3ui(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else{if(at(t,e))return;i.uniform3uiv(this.addr,e),gt(t,e)}}function fl(i,e){const t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(i.uniform4ui(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(at(t,e))return;i.uniform4uiv(this.addr,e),gt(t,e)}}function dl(i,e,t){const n=this.cache,A=t.allocateTextureUnit();n[0]!==A&&(i.uniform1i(this.addr,A),n[0]=A);let o;this.type===i.SAMPLER_2D_SHADOW?(bo.compareFunction=515,o=bo):o=wr,t.setTexture2D(e||o,A)}function pl(i,e,t){const n=this.cache,A=t.allocateTextureUnit();n[0]!==A&&(i.uniform1i(this.addr,A),n[0]=A),t.setTexture3D(e||_r,A)}function Cl(i,e,t){const n=this.cache,A=t.allocateTextureUnit();n[0]!==A&&(i.uniform1i(this.addr,A),n[0]=A),t.setTextureCube(e||Sr,A)}function ml(i,e,t){const n=this.cache,A=t.allocateTextureUnit();n[0]!==A&&(i.uniform1i(this.addr,A),n[0]=A),t.setTexture2DArray(e||Mr,A)}function El(i){switch(i){case 5126:return tl;case 35664:return nl;case 35665:return il;case 35666:return Al;case 35674:return ol;case 35675:return rl;case 35676:return sl;case 5124:case 35670:return al;case 35667:case 35671:return gl;case 35668:case 35672:return cl;case 35669:case 35673:return ll;case 5125:return hl;case 36294:return ul;case 36295:return Bl;case 36296:return fl;case 35678:case 36198:case 36298:case 36306:case 35682:return dl;case 35679:case 36299:case 36307:return pl;case 35680:case 36300:case 36308:case 36293:return Cl;case 36289:case 36303:case 36311:case 36292:return ml}}function Il(i,e){i.uniform1fv(this.addr,e)}function wl(i,e){const t=Vn(e,this.size,2);i.uniform2fv(this.addr,t)}function Ml(i,e){const t=Vn(e,this.size,3);i.uniform3fv(this.addr,t)}function _l(i,e){const t=Vn(e,this.size,4);i.uniform4fv(this.addr,t)}function Sl(i,e){const t=Vn(e,this.size,4);i.uniformMatrix2fv(this.addr,!1,t)}function Fl(i,e){const t=Vn(e,this.size,9);i.uniformMatrix3fv(this.addr,!1,t)}function Dl(i,e){const t=Vn(e,this.size,16);i.uniformMatrix4fv(this.addr,!1,t)}function xl(i,e){i.uniform1iv(this.addr,e)}function vl(i,e){i.uniform2iv(this.addr,e)}function yl(i,e){i.uniform3iv(this.addr,e)}function Tl(i,e){i.uniform4iv(this.addr,e)}function Ql(i,e){i.uniform1uiv(this.addr,e)}function Gl(i,e){i.uniform2uiv(this.addr,e)}function Yl(i,e){i.uniform3uiv(this.addr,e)}function Rl(i,e){i.uniform4uiv(this.addr,e)}function Ul(i,e,t){const n=this.cache,A=e.length,o=zi(t,A);at(n,o)||(i.uniform1iv(this.addr,o),gt(n,o));for(let r=0;r!==A;++r)t.setTexture2D(e[r]||wr,o[r])}function bl(i,e,t){const n=this.cache,A=e.length,o=zi(t,A);at(n,o)||(i.uniform1iv(this.addr,o),gt(n,o));for(let r=0;r!==A;++r)t.setTexture3D(e[r]||_r,o[r])}function Ll(i,e,t){const n=this.cache,A=e.length,o=zi(t,A);at(n,o)||(i.uniform1iv(this.addr,o),gt(n,o));for(let r=0;r!==A;++r)t.setTextureCube(e[r]||Sr,o[r])}function Pl(i,e,t){const n=this.cache,A=e.length,o=zi(t,A);at(n,o)||(i.uniform1iv(this.addr,o),gt(n,o));for(let r=0;r!==A;++r)t.setTexture2DArray(e[r]||Mr,o[r])}function Hl(i){switch(i){case 5126:return Il;case 35664:return wl;case 35665:return Ml;case 35666:return _l;case 35674:return Sl;case 35675:return Fl;case 35676:return Dl;case 5124:case 35670:return xl;case 35667:case 35671:return vl;case 35668:case 35672:return yl;case 35669:case 35673:return Tl;case 5125:return Ql;case 36294:return Gl;case 36295:return Yl;case 36296:return Rl;case 35678:case 36198:case 36298:case 36306:case 35682:return Ul;case 35679:case 36299:case 36307:return bl;case 35680:case 36300:case 36308:case 36293:return Ll;case 36289:case 36303:case 36311:case 36292:return Pl}}class Ol{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.setValue=El(t.type)}}class Nl{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.size=t.size,this.setValue=Hl(t.type)}}class Wl{constructor(e){this.id=e,this.seq=[],this.map={}}setValue(e,t,n){const A=this.seq;for(let o=0,r=A.length;o!==r;++o){const s=A[o];s.setValue(e,t[s.id],n)}}}const DA=/(\w+)(\])?(\[|\.)?/g;function Wo(i,e){i.seq.push(e),i.map[e.id]=e}function Kl(i,e,t){const n=i.name,A=n.length;for(DA.lastIndex=0;;){const o=DA.exec(n),r=DA.lastIndex;let s=o[1];const a=o[2]==="]",g=o[3];if(a&&(s=s|0),g===void 0||g==="["&&r+2===A){Wo(t,g===void 0?new Ol(s,i,e):new Nl(s,i,e));break}else{let u=t.map[s];u===void 0&&(u=new Wl(s),Wo(t,u)),t=u}}}class Hi{constructor(e,t){this.seq=[],this.map={};const n=e.getProgramParameter(t,e.ACTIVE_UNIFORMS);for(let A=0;A<n;++A){const o=e.getActiveUniform(t,A),r=e.getUniformLocation(t,o.name);Kl(o,r,this)}}setValue(e,t,n,A){const o=this.map[t];o!==void 0&&o.setValue(e,n,A)}setOptional(e,t,n){const A=t[n];A!==void 0&&this.setValue(e,n,A)}static upload(e,t,n,A){for(let o=0,r=t.length;o!==r;++o){const s=t[o],a=n[s.id];a.needsUpdate!==!1&&s.setValue(e,a.value,A)}}static seqWithValue(e,t){const n=[];for(let A=0,o=e.length;A!==o;++A){const r=e[A];r.id in t&&n.push(r)}return n}}function Ko(i,e,t){const n=i.createShader(e);return i.shaderSource(n,t),i.compileShader(n),n}const Vl=37297;let kl=0;function Jl(i,e){const t=i.split(`
`),n=[],A=Math.max(e-6,0),o=Math.min(e+6,t.length);for(let r=A;r<o;r++){const s=r+1;n.push(`${s===e?">":" "} ${s}: ${t[r]}`)}return n.join(`
`)}const Vo=new ve;function Xl(i){We._getMatrix(Vo,We.workingColorSpace,i);const e=`mat3( ${Vo.elements.map(t=>t.toFixed(4))} )`;switch(We.getTransfer(i)){case Oi:return[e,"LinearTransferOETF"];case Xe:return[e,"sRGBTransferOETF"];default:return console.warn("THREE.WebGLProgram: Unsupported color space: ",i),[e,"LinearTransferOETF"]}}function ko(i,e,t){const n=i.getShaderParameter(e,i.COMPILE_STATUS),A=i.getShaderInfoLog(e).trim();if(n&&A==="")return"";const o=/ERROR: 0:(\d+)/.exec(A);if(o){const r=parseInt(o[1]);return t.toUpperCase()+`

`+A+`

`+Jl(i.getShaderSource(e),r)}else return A}function zl(i,e){const t=Xl(e);return[`vec4 ${i}( vec4 value ) {`,`	return ${t[1]}( vec4( value.rgb * ${t[0]}, value.a ) );`,"}"].join(`
`)}function ql(i,e){let t;switch(e){case 1:t="Linear";break;case 2:t="Reinhard";break;case 3:t="Cineon";break;case 4:t="ACESFilmic";break;case 6:t="AgX";break;case 7:t="Neutral";break;case 5:t="Custom";break;default:console.warn("THREE.WebGLProgram: Unsupported toneMapping:",e),t="Linear"}return"vec3 "+i+"( vec3 color ) { return "+t+"ToneMapping( color ); }"}const Pi=new R;function Zl(){We.getLuminanceCoefficients(Pi);const i=Pi.x.toFixed(4),e=Pi.y.toFixed(4),t=Pi.z.toFixed(4);return["float luminance( const in vec3 rgb ) {",`	const vec3 weights = vec3( ${i}, ${e}, ${t} );`,"	return dot( weights, rgb );","}"].join(`
`)}function jl(i){return[i.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":"",i.extensionMultiDraw?"#extension GL_ANGLE_multi_draw : require":""].filter(ni).join(`
`)}function $l(i){const e=[];for(const t in i){const n=i[t];n!==!1&&e.push("#define "+t+" "+n)}return e.join(`
`)}function eh(i,e){const t={},n=i.getProgramParameter(e,i.ACTIVE_ATTRIBUTES);for(let A=0;A<n;A++){const o=i.getActiveAttrib(e,A),r=o.name;let s=1;o.type===i.FLOAT_MAT2&&(s=2),o.type===i.FLOAT_MAT3&&(s=3),o.type===i.FLOAT_MAT4&&(s=4),t[r]={type:o.type,location:i.getAttribLocation(e,r),locationSize:s}}return t}function ni(i){return i!==""}function Jo(i,e){const t=e.numSpotLightShadows+e.numSpotLightMaps-e.numSpotLightShadowsWithMaps;return i.replace(/NUM_DIR_LIGHTS/g,e.numDirLights).replace(/NUM_SPOT_LIGHTS/g,e.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,e.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,t).replace(/NUM_RECT_AREA_LIGHTS/g,e.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,e.numPointLights).replace(/NUM_HEMI_LIGHTS/g,e.numHemiLights).replace(/NUM_DIR_LIGHT_SHADOWS/g,e.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,e.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,e.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,e.numPointLightShadows)}function Xo(i,e){return i.replace(/NUM_CLIPPING_PLANES/g,e.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,e.numClippingPlanes-e.numClipIntersection)}const th=/^[ \t]*#include +<([\w\d./]+)>/gm;function QA(i){return i.replace(th,ih)}const nh=new Map;function ih(i,e){let t=Te[e];if(t===void 0){const n=nh.get(e);if(n!==void 0)t=Te[n],console.warn('THREE.WebGLRenderer: Shader chunk "%s" has been deprecated. Use "%s" instead.',e,n);else throw new Error("Can not resolve #include <"+e+">")}return QA(t)}const Ah=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function zo(i){return i.replace(Ah,oh)}function oh(i,e,t,n){let A="";for(let o=parseInt(e);o<parseInt(t);o++)A+=n.replace(/\[\s*i\s*\]/g,"[ "+o+" ]").replace(/UNROLLED_LOOP_INDEX/g,o);return A}function qo(i){let e=`precision ${i.precision} float;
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
#define LOW_PRECISION`),e}function rh(i){let e="SHADOWMAP_TYPE_BASIC";return i.shadowMapType===1?e="SHADOWMAP_TYPE_PCF":i.shadowMapType===2?e="SHADOWMAP_TYPE_PCF_SOFT":i.shadowMapType===3&&(e="SHADOWMAP_TYPE_VSM"),e}function sh(i){let e="ENVMAP_TYPE_CUBE";if(i.envMap)switch(i.envMapMode){case 301:case 302:e="ENVMAP_TYPE_CUBE";break;case 306:e="ENVMAP_TYPE_CUBE_UV";break}return e}function ah(i){let e="ENVMAP_MODE_REFLECTION";if(i.envMap)switch(i.envMapMode){case 302:e="ENVMAP_MODE_REFRACTION";break}return e}function gh(i){let e="ENVMAP_BLENDING_NONE";if(i.envMap)switch(i.combine){case 0:e="ENVMAP_BLENDING_MULTIPLY";break;case 1:e="ENVMAP_BLENDING_MIX";break;case 2:e="ENVMAP_BLENDING_ADD";break}return e}function ch(i){const e=i.envMapCubeUVHeight;if(e===null)return null;const t=Math.log2(e)-2,n=1/e;return{texelWidth:1/(3*Math.max(Math.pow(2,t),112)),texelHeight:n,maxMip:t}}function lh(i,e,t,n){const A=i.getContext(),o=t.defines;let r=t.vertexShader,s=t.fragmentShader;const a=rh(t),g=sh(t),c=ah(t),u=gh(t),h=ch(t),f=jl(t),d=$l(o),I=A.createProgram();let B,l,S=t.glslVersion?"#version "+t.glslVersion+`
`:"";t.isRawShaderMaterial?(B=["#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,d].filter(ni).join(`
`),B.length>0&&(B+=`
`),l=["#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,d].filter(ni).join(`
`),l.length>0&&(l+=`
`)):(B=[qo(t),"#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,d,t.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",t.batching?"#define USE_BATCHING":"",t.batchingColor?"#define USE_BATCHING_COLOR":"",t.instancing?"#define USE_INSTANCING":"",t.instancingColor?"#define USE_INSTANCING_COLOR":"",t.instancingMorph?"#define USE_INSTANCING_MORPH":"",t.useFog&&t.fog?"#define USE_FOG":"",t.useFog&&t.fogExp2?"#define FOG_EXP2":"",t.map?"#define USE_MAP":"",t.envMap?"#define USE_ENVMAP":"",t.envMap?"#define "+c:"",t.lightMap?"#define USE_LIGHTMAP":"",t.aoMap?"#define USE_AOMAP":"",t.bumpMap?"#define USE_BUMPMAP":"",t.normalMap?"#define USE_NORMALMAP":"",t.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",t.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",t.displacementMap?"#define USE_DISPLACEMENTMAP":"",t.emissiveMap?"#define USE_EMISSIVEMAP":"",t.anisotropy?"#define USE_ANISOTROPY":"",t.anisotropyMap?"#define USE_ANISOTROPYMAP":"",t.clearcoatMap?"#define USE_CLEARCOATMAP":"",t.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",t.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",t.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",t.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",t.specularMap?"#define USE_SPECULARMAP":"",t.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",t.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",t.roughnessMap?"#define USE_ROUGHNESSMAP":"",t.metalnessMap?"#define USE_METALNESSMAP":"",t.alphaMap?"#define USE_ALPHAMAP":"",t.alphaHash?"#define USE_ALPHAHASH":"",t.transmission?"#define USE_TRANSMISSION":"",t.transmissionMap?"#define USE_TRANSMISSIONMAP":"",t.thicknessMap?"#define USE_THICKNESSMAP":"",t.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",t.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",t.mapUv?"#define MAP_UV "+t.mapUv:"",t.alphaMapUv?"#define ALPHAMAP_UV "+t.alphaMapUv:"",t.lightMapUv?"#define LIGHTMAP_UV "+t.lightMapUv:"",t.aoMapUv?"#define AOMAP_UV "+t.aoMapUv:"",t.emissiveMapUv?"#define EMISSIVEMAP_UV "+t.emissiveMapUv:"",t.bumpMapUv?"#define BUMPMAP_UV "+t.bumpMapUv:"",t.normalMapUv?"#define NORMALMAP_UV "+t.normalMapUv:"",t.displacementMapUv?"#define DISPLACEMENTMAP_UV "+t.displacementMapUv:"",t.metalnessMapUv?"#define METALNESSMAP_UV "+t.metalnessMapUv:"",t.roughnessMapUv?"#define ROUGHNESSMAP_UV "+t.roughnessMapUv:"",t.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+t.anisotropyMapUv:"",t.clearcoatMapUv?"#define CLEARCOATMAP_UV "+t.clearcoatMapUv:"",t.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+t.clearcoatNormalMapUv:"",t.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+t.clearcoatRoughnessMapUv:"",t.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+t.iridescenceMapUv:"",t.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+t.iridescenceThicknessMapUv:"",t.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+t.sheenColorMapUv:"",t.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+t.sheenRoughnessMapUv:"",t.specularMapUv?"#define SPECULARMAP_UV "+t.specularMapUv:"",t.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+t.specularColorMapUv:"",t.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+t.specularIntensityMapUv:"",t.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+t.transmissionMapUv:"",t.thicknessMapUv?"#define THICKNESSMAP_UV "+t.thicknessMapUv:"",t.vertexTangents&&t.flatShading===!1?"#define USE_TANGENT":"",t.vertexColors?"#define USE_COLOR":"",t.vertexAlphas?"#define USE_COLOR_ALPHA":"",t.vertexUv1s?"#define USE_UV1":"",t.vertexUv2s?"#define USE_UV2":"",t.vertexUv3s?"#define USE_UV3":"",t.pointsUvs?"#define USE_POINTS_UV":"",t.flatShading?"#define FLAT_SHADED":"",t.skinning?"#define USE_SKINNING":"",t.morphTargets?"#define USE_MORPHTARGETS":"",t.morphNormals&&t.flatShading===!1?"#define USE_MORPHNORMALS":"",t.morphColors?"#define USE_MORPHCOLORS":"",t.morphTargetsCount>0?"#define MORPHTARGETS_TEXTURE_STRIDE "+t.morphTextureStride:"",t.morphTargetsCount>0?"#define MORPHTARGETS_COUNT "+t.morphTargetsCount:"",t.doubleSided?"#define DOUBLE_SIDED":"",t.flipSided?"#define FLIP_SIDED":"",t.shadowMapEnabled?"#define USE_SHADOWMAP":"",t.shadowMapEnabled?"#define "+a:"",t.sizeAttenuation?"#define USE_SIZEATTENUATION":"",t.numLightProbes>0?"#define USE_LIGHT_PROBES":"",t.logarithmicDepthBuffer?"#define USE_LOGDEPTHBUF":"",t.reverseDepthBuffer?"#define USE_REVERSEDEPTHBUF":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","	attribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","	attribute vec3 instanceColor;","#endif","#ifdef USE_INSTANCING_MORPH","	uniform sampler2D morphTexture;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","	attribute vec2 uv1;","#endif","#ifdef USE_UV2","	attribute vec2 uv2;","#endif","#ifdef USE_UV3","	attribute vec2 uv3;","#endif","#ifdef USE_TANGENT","	attribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","	attribute vec4 color;","#elif defined( USE_COLOR )","	attribute vec3 color;","#endif","#ifdef USE_SKINNING","	attribute vec4 skinIndex;","	attribute vec4 skinWeight;","#endif",`
`].filter(ni).join(`
`),l=[qo(t),"#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,d,t.useFog&&t.fog?"#define USE_FOG":"",t.useFog&&t.fogExp2?"#define FOG_EXP2":"",t.alphaToCoverage?"#define ALPHA_TO_COVERAGE":"",t.map?"#define USE_MAP":"",t.matcap?"#define USE_MATCAP":"",t.envMap?"#define USE_ENVMAP":"",t.envMap?"#define "+g:"",t.envMap?"#define "+c:"",t.envMap?"#define "+u:"",h?"#define CUBEUV_TEXEL_WIDTH "+h.texelWidth:"",h?"#define CUBEUV_TEXEL_HEIGHT "+h.texelHeight:"",h?"#define CUBEUV_MAX_MIP "+h.maxMip+".0":"",t.lightMap?"#define USE_LIGHTMAP":"",t.aoMap?"#define USE_AOMAP":"",t.bumpMap?"#define USE_BUMPMAP":"",t.normalMap?"#define USE_NORMALMAP":"",t.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",t.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",t.emissiveMap?"#define USE_EMISSIVEMAP":"",t.anisotropy?"#define USE_ANISOTROPY":"",t.anisotropyMap?"#define USE_ANISOTROPYMAP":"",t.clearcoat?"#define USE_CLEARCOAT":"",t.clearcoatMap?"#define USE_CLEARCOATMAP":"",t.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",t.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",t.dispersion?"#define USE_DISPERSION":"",t.iridescence?"#define USE_IRIDESCENCE":"",t.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",t.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",t.specularMap?"#define USE_SPECULARMAP":"",t.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",t.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",t.roughnessMap?"#define USE_ROUGHNESSMAP":"",t.metalnessMap?"#define USE_METALNESSMAP":"",t.alphaMap?"#define USE_ALPHAMAP":"",t.alphaTest?"#define USE_ALPHATEST":"",t.alphaHash?"#define USE_ALPHAHASH":"",t.sheen?"#define USE_SHEEN":"",t.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",t.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",t.transmission?"#define USE_TRANSMISSION":"",t.transmissionMap?"#define USE_TRANSMISSIONMAP":"",t.thicknessMap?"#define USE_THICKNESSMAP":"",t.vertexTangents&&t.flatShading===!1?"#define USE_TANGENT":"",t.vertexColors||t.instancingColor||t.batchingColor?"#define USE_COLOR":"",t.vertexAlphas?"#define USE_COLOR_ALPHA":"",t.vertexUv1s?"#define USE_UV1":"",t.vertexUv2s?"#define USE_UV2":"",t.vertexUv3s?"#define USE_UV3":"",t.pointsUvs?"#define USE_POINTS_UV":"",t.gradientMap?"#define USE_GRADIENTMAP":"",t.flatShading?"#define FLAT_SHADED":"",t.doubleSided?"#define DOUBLE_SIDED":"",t.flipSided?"#define FLIP_SIDED":"",t.shadowMapEnabled?"#define USE_SHADOWMAP":"",t.shadowMapEnabled?"#define "+a:"",t.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",t.numLightProbes>0?"#define USE_LIGHT_PROBES":"",t.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",t.decodeVideoTextureEmissive?"#define DECODE_VIDEO_TEXTURE_EMISSIVE":"",t.logarithmicDepthBuffer?"#define USE_LOGDEPTHBUF":"",t.reverseDepthBuffer?"#define USE_REVERSEDEPTHBUF":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",t.toneMapping!==0?"#define TONE_MAPPING":"",t.toneMapping!==0?Te.tonemapping_pars_fragment:"",t.toneMapping!==0?ql("toneMapping",t.toneMapping):"",t.dithering?"#define DITHERING":"",t.opaque?"#define OPAQUE":"",Te.colorspace_pars_fragment,zl("linearToOutputTexel",t.outputColorSpace),Zl(),t.useDepthPacking?"#define DEPTH_PACKING "+t.depthPacking:"",`
`].filter(ni).join(`
`)),r=QA(r),r=Jo(r,t),r=Xo(r,t),s=QA(s),s=Jo(s,t),s=Xo(s,t),r=zo(r),s=zo(s),t.isRawShaderMaterial!==!0&&(S=`#version 300 es
`,B=[f,"#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+B,l=["#define varying in",t.glslVersion===zA?"":"layout(location = 0) out highp vec4 pc_fragColor;",t.glslVersion===zA?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+l);const M=S+B+r,m=S+l+s,Q=Ko(A,A.VERTEX_SHADER,M),F=Ko(A,A.FRAGMENT_SHADER,m);A.attachShader(I,Q),A.attachShader(I,F),t.index0AttributeName!==void 0?A.bindAttribLocation(I,0,t.index0AttributeName):t.morphTargets===!0&&A.bindAttribLocation(I,0,"position"),A.linkProgram(I);function D(v){if(i.debug.checkShaderErrors){const H=A.getProgramInfoLog(I).trim(),P=A.getShaderInfoLog(Q).trim(),W=A.getShaderInfoLog(F).trim();let z=!0,K=!0;if(A.getProgramParameter(I,A.LINK_STATUS)===!1)if(z=!1,typeof i.debug.onShaderError=="function")i.debug.onShaderError(A,I,Q,F);else{const $=ko(A,Q,"vertex"),N=ko(A,F,"fragment");console.error("THREE.WebGLProgram: Shader Error "+A.getError()+" - VALIDATE_STATUS "+A.getProgramParameter(I,A.VALIDATE_STATUS)+`

Material Name: `+v.name+`
Material Type: `+v.type+`

Program Info Log: `+H+`
`+$+`
`+N)}else H!==""?console.warn("THREE.WebGLProgram: Program Info Log:",H):(P===""||W==="")&&(K=!1);K&&(v.diagnostics={runnable:z,programLog:H,vertexShader:{log:P,prefix:B},fragmentShader:{log:W,prefix:l}})}A.deleteShader(Q),A.deleteShader(F),y=new Hi(A,I),w=eh(A,I)}let y;this.getUniforms=function(){return y===void 0&&D(this),y};let w;this.getAttributes=function(){return w===void 0&&D(this),w};let C=t.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return C===!1&&(C=A.getProgramParameter(I,Vl)),C},this.destroy=function(){n.releaseStatesOfProgram(this),A.deleteProgram(I),this.program=void 0},this.type=t.shaderType,this.name=t.shaderName,this.id=kl++,this.cacheKey=e,this.usedTimes=1,this.program=I,this.vertexShader=Q,this.fragmentShader=F,this}let hh=0;class uh{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(e){const t=e.vertexShader,n=e.fragmentShader,A=this._getShaderStage(t),o=this._getShaderStage(n),r=this._getShaderCacheForMaterial(e);return r.has(A)===!1&&(r.add(A),A.usedTimes++),r.has(o)===!1&&(r.add(o),o.usedTimes++),this}remove(e){const t=this.materialCache.get(e);for(const n of t)n.usedTimes--,n.usedTimes===0&&this.shaderCache.delete(n.code);return this.materialCache.delete(e),this}getVertexShaderID(e){return this._getShaderStage(e.vertexShader).id}getFragmentShaderID(e){return this._getShaderStage(e.fragmentShader).id}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(e){const t=this.materialCache;let n=t.get(e);return n===void 0&&(n=new Set,t.set(e,n)),n}_getShaderStage(e){const t=this.shaderCache;let n=t.get(e);return n===void 0&&(n=new Bh(e),t.set(e,n)),n}}class Bh{constructor(e){this.id=hh++,this.code=e,this.usedTimes=0}}function fh(i,e,t,n,A,o,r){const s=new LA,a=new uh,g=new Set,c=[],u=A.logarithmicDepthBuffer,h=A.vertexTextures;let f=A.precision;const d={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distanceRGBA",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function I(w){return g.add(w),w===0?"uv":`uv${w}`}function B(w,C,v,H,P){const W=H.fog,z=P.geometry,K=w.isMeshStandardMaterial?H.environment:null,$=(w.isMeshStandardMaterial?t:e).get(w.envMap||K),N=$&&$.mapping===306?$.image.height:null,Ae=d[w.type];w.precision!==null&&(f=A.getMaxPrecision(w.precision),f!==w.precision&&console.warn("THREE.WebGLProgram.getParameters:",w.precision,"not supported, using",f,"instead."));const ce=z.morphAttributes.position||z.morphAttributes.normal||z.morphAttributes.color,Ce=ce!==void 0?ce.length:0;let Qe=0;z.morphAttributes.position!==void 0&&(Qe=1),z.morphAttributes.normal!==void 0&&(Qe=2),z.morphAttributes.color!==void 0&&(Qe=3);let ze,k,ee,fe;if(Ae){const Je=Ht[Ae];ze=Je.vertexShader,k=Je.fragmentShader}else ze=w.vertexShader,k=w.fragmentShader,a.update(w),ee=a.getVertexShaderID(w),fe=a.getFragmentShaderID(w);const oe=i.getRenderTarget(),we=i.state.buffers.depth.getReversed(),Ke=P.isInstancedMesh===!0,_e=P.isBatchedMesh===!0,ot=!!w.map,et=!!w.matcap,Ue=!!$,x=!!w.aoMap,St=!!w.lightMap,be=!!w.bumpMap,Le=!!w.normalMap,me=!!w.displacementMap,je=!!w.emissiveMap,pe=!!w.metalnessMap,_=!!w.roughnessMap,p=w.anisotropy>0,U=w.clearcoat>0,J=w.dispersion>0,q=w.iridescence>0,V=w.sheen>0,de=w.transmission>0,re=p&&!!w.anisotropyMap,le=U&&!!w.clearcoatMap,He=U&&!!w.clearcoatNormalMap,j=U&&!!w.clearcoatRoughnessMap,he=q&&!!w.iridescenceMap,Me=q&&!!w.iridescenceThicknessMap,Se=V&&!!w.sheenColorMap,ue=V&&!!w.sheenRoughnessMap,Pe=!!w.specularMap,ye=!!w.specularColorMap,Ze=!!w.specularIntensityMap,T=de&&!!w.transmissionMap,ne=de&&!!w.thicknessMap,O=!!w.gradientMap,X=!!w.alphaMap,ae=w.alphaTest>0,se=!!w.alphaHash,xe=!!w.extensions;let nt=0;w.toneMapped&&(oe===null||oe.isXRRenderTarget===!0)&&(nt=i.toneMapping);const ut={shaderID:Ae,shaderType:w.type,shaderName:w.name,vertexShader:ze,fragmentShader:k,defines:w.defines,customVertexShaderID:ee,customFragmentShaderID:fe,isRawShaderMaterial:w.isRawShaderMaterial===!0,glslVersion:w.glslVersion,precision:f,batching:_e,batchingColor:_e&&P._colorsTexture!==null,instancing:Ke,instancingColor:Ke&&P.instanceColor!==null,instancingMorph:Ke&&P.morphTexture!==null,supportsVertexTextures:h,outputColorSpace:oe===null?i.outputColorSpace:oe.isXRRenderTarget===!0?oe.texture.colorSpace:Hn,alphaToCoverage:!!w.alphaToCoverage,map:ot,matcap:et,envMap:Ue,envMapMode:Ue&&$.mapping,envMapCubeUVHeight:N,aoMap:x,lightMap:St,bumpMap:be,normalMap:Le,displacementMap:h&&me,emissiveMap:je,normalMapObjectSpace:Le&&w.normalMapType===1,normalMapTangentSpace:Le&&w.normalMapType===0,metalnessMap:pe,roughnessMap:_,anisotropy:p,anisotropyMap:re,clearcoat:U,clearcoatMap:le,clearcoatNormalMap:He,clearcoatRoughnessMap:j,dispersion:J,iridescence:q,iridescenceMap:he,iridescenceThicknessMap:Me,sheen:V,sheenColorMap:Se,sheenRoughnessMap:ue,specularMap:Pe,specularColorMap:ye,specularIntensityMap:Ze,transmission:de,transmissionMap:T,thicknessMap:ne,gradientMap:O,opaque:w.transparent===!1&&w.blending===1&&w.alphaToCoverage===!1,alphaMap:X,alphaTest:ae,alphaHash:se,combine:w.combine,mapUv:ot&&I(w.map.channel),aoMapUv:x&&I(w.aoMap.channel),lightMapUv:St&&I(w.lightMap.channel),bumpMapUv:be&&I(w.bumpMap.channel),normalMapUv:Le&&I(w.normalMap.channel),displacementMapUv:me&&I(w.displacementMap.channel),emissiveMapUv:je&&I(w.emissiveMap.channel),metalnessMapUv:pe&&I(w.metalnessMap.channel),roughnessMapUv:_&&I(w.roughnessMap.channel),anisotropyMapUv:re&&I(w.anisotropyMap.channel),clearcoatMapUv:le&&I(w.clearcoatMap.channel),clearcoatNormalMapUv:He&&I(w.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:j&&I(w.clearcoatRoughnessMap.channel),iridescenceMapUv:he&&I(w.iridescenceMap.channel),iridescenceThicknessMapUv:Me&&I(w.iridescenceThicknessMap.channel),sheenColorMapUv:Se&&I(w.sheenColorMap.channel),sheenRoughnessMapUv:ue&&I(w.sheenRoughnessMap.channel),specularMapUv:Pe&&I(w.specularMap.channel),specularColorMapUv:ye&&I(w.specularColorMap.channel),specularIntensityMapUv:Ze&&I(w.specularIntensityMap.channel),transmissionMapUv:T&&I(w.transmissionMap.channel),thicknessMapUv:ne&&I(w.thicknessMap.channel),alphaMapUv:X&&I(w.alphaMap.channel),vertexTangents:!!z.attributes.tangent&&(Le||p),vertexColors:w.vertexColors,vertexAlphas:w.vertexColors===!0&&!!z.attributes.color&&z.attributes.color.itemSize===4,pointsUvs:P.isPoints===!0&&!!z.attributes.uv&&(ot||X),fog:!!W,useFog:w.fog===!0,fogExp2:!!W&&W.isFogExp2,flatShading:w.flatShading===!0,sizeAttenuation:w.sizeAttenuation===!0,logarithmicDepthBuffer:u,reverseDepthBuffer:we,skinning:P.isSkinnedMesh===!0,morphTargets:z.morphAttributes.position!==void 0,morphNormals:z.morphAttributes.normal!==void 0,morphColors:z.morphAttributes.color!==void 0,morphTargetsCount:Ce,morphTextureStride:Qe,numDirLights:C.directional.length,numPointLights:C.point.length,numSpotLights:C.spot.length,numSpotLightMaps:C.spotLightMap.length,numRectAreaLights:C.rectArea.length,numHemiLights:C.hemi.length,numDirLightShadows:C.directionalShadowMap.length,numPointLightShadows:C.pointShadowMap.length,numSpotLightShadows:C.spotShadowMap.length,numSpotLightShadowsWithMaps:C.numSpotLightShadowsWithMaps,numLightProbes:C.numLightProbes,numClippingPlanes:r.numPlanes,numClipIntersection:r.numIntersection,dithering:w.dithering,shadowMapEnabled:i.shadowMap.enabled&&v.length>0,shadowMapType:i.shadowMap.type,toneMapping:nt,decodeVideoTexture:ot&&w.map.isVideoTexture===!0&&We.getTransfer(w.map.colorSpace)===Xe,decodeVideoTextureEmissive:je&&w.emissiveMap.isVideoTexture===!0&&We.getTransfer(w.emissiveMap.colorSpace)===Xe,premultipliedAlpha:w.premultipliedAlpha,doubleSided:w.side===2,flipSided:w.side===1,useDepthPacking:w.depthPacking>=0,depthPacking:w.depthPacking||0,index0AttributeName:w.index0AttributeName,extensionClipCullDistance:xe&&w.extensions.clipCullDistance===!0&&n.has("WEBGL_clip_cull_distance"),extensionMultiDraw:(xe&&w.extensions.multiDraw===!0||_e)&&n.has("WEBGL_multi_draw"),rendererExtensionParallelShaderCompile:n.has("KHR_parallel_shader_compile"),customProgramCacheKey:w.customProgramCacheKey()};return ut.vertexUv1s=g.has(1),ut.vertexUv2s=g.has(2),ut.vertexUv3s=g.has(3),g.clear(),ut}function l(w){const C=[];if(w.shaderID?C.push(w.shaderID):(C.push(w.customVertexShaderID),C.push(w.customFragmentShaderID)),w.defines!==void 0)for(const v in w.defines)C.push(v),C.push(w.defines[v]);return w.isRawShaderMaterial===!1&&(S(C,w),M(C,w),C.push(i.outputColorSpace)),C.push(w.customProgramCacheKey),C.join()}function S(w,C){w.push(C.precision),w.push(C.outputColorSpace),w.push(C.envMapMode),w.push(C.envMapCubeUVHeight),w.push(C.mapUv),w.push(C.alphaMapUv),w.push(C.lightMapUv),w.push(C.aoMapUv),w.push(C.bumpMapUv),w.push(C.normalMapUv),w.push(C.displacementMapUv),w.push(C.emissiveMapUv),w.push(C.metalnessMapUv),w.push(C.roughnessMapUv),w.push(C.anisotropyMapUv),w.push(C.clearcoatMapUv),w.push(C.clearcoatNormalMapUv),w.push(C.clearcoatRoughnessMapUv),w.push(C.iridescenceMapUv),w.push(C.iridescenceThicknessMapUv),w.push(C.sheenColorMapUv),w.push(C.sheenRoughnessMapUv),w.push(C.specularMapUv),w.push(C.specularColorMapUv),w.push(C.specularIntensityMapUv),w.push(C.transmissionMapUv),w.push(C.thicknessMapUv),w.push(C.combine),w.push(C.fogExp2),w.push(C.sizeAttenuation),w.push(C.morphTargetsCount),w.push(C.morphAttributeCount),w.push(C.numDirLights),w.push(C.numPointLights),w.push(C.numSpotLights),w.push(C.numSpotLightMaps),w.push(C.numHemiLights),w.push(C.numRectAreaLights),w.push(C.numDirLightShadows),w.push(C.numPointLightShadows),w.push(C.numSpotLightShadows),w.push(C.numSpotLightShadowsWithMaps),w.push(C.numLightProbes),w.push(C.shadowMapType),w.push(C.toneMapping),w.push(C.numClippingPlanes),w.push(C.numClipIntersection),w.push(C.depthPacking)}function M(w,C){s.disableAll(),C.supportsVertexTextures&&s.enable(0),C.instancing&&s.enable(1),C.instancingColor&&s.enable(2),C.instancingMorph&&s.enable(3),C.matcap&&s.enable(4),C.envMap&&s.enable(5),C.normalMapObjectSpace&&s.enable(6),C.normalMapTangentSpace&&s.enable(7),C.clearcoat&&s.enable(8),C.iridescence&&s.enable(9),C.alphaTest&&s.enable(10),C.vertexColors&&s.enable(11),C.vertexAlphas&&s.enable(12),C.vertexUv1s&&s.enable(13),C.vertexUv2s&&s.enable(14),C.vertexUv3s&&s.enable(15),C.vertexTangents&&s.enable(16),C.anisotropy&&s.enable(17),C.alphaHash&&s.enable(18),C.batching&&s.enable(19),C.dispersion&&s.enable(20),C.batchingColor&&s.enable(21),w.push(s.mask),s.disableAll(),C.fog&&s.enable(0),C.useFog&&s.enable(1),C.flatShading&&s.enable(2),C.logarithmicDepthBuffer&&s.enable(3),C.reverseDepthBuffer&&s.enable(4),C.skinning&&s.enable(5),C.morphTargets&&s.enable(6),C.morphNormals&&s.enable(7),C.morphColors&&s.enable(8),C.premultipliedAlpha&&s.enable(9),C.shadowMapEnabled&&s.enable(10),C.doubleSided&&s.enable(11),C.flipSided&&s.enable(12),C.useDepthPacking&&s.enable(13),C.dithering&&s.enable(14),C.transmission&&s.enable(15),C.sheen&&s.enable(16),C.opaque&&s.enable(17),C.pointsUvs&&s.enable(18),C.decodeVideoTexture&&s.enable(19),C.decodeVideoTextureEmissive&&s.enable(20),C.alphaToCoverage&&s.enable(21),w.push(s.mask)}function m(w){const C=d[w.type];let v;if(C){const H=Ht[C];v=Ms.clone(H.uniforms)}else v=w.uniforms;return v}function Q(w,C){let v;for(let H=0,P=c.length;H<P;H++){const W=c[H];if(W.cacheKey===C){v=W,++v.usedTimes;break}}return v===void 0&&(v=new lh(i,C,w,o),c.push(v)),v}function F(w){if(--w.usedTimes===0){const C=c.indexOf(w);c[C]=c[c.length-1],c.pop(),w.destroy()}}function D(w){a.remove(w)}function y(){a.dispose()}return{getParameters:B,getProgramCacheKey:l,getUniforms:m,acquireProgram:Q,releaseProgram:F,releaseShaderCache:D,programs:c,dispose:y}}function dh(){let i=new WeakMap;function e(r){return i.has(r)}function t(r){let s=i.get(r);return s===void 0&&(s={},i.set(r,s)),s}function n(r){i.delete(r)}function A(r,s,a){i.get(r)[s]=a}function o(){i=new WeakMap}return{has:e,get:t,remove:n,update:A,dispose:o}}function ph(i,e){return i.groupOrder!==e.groupOrder?i.groupOrder-e.groupOrder:i.renderOrder!==e.renderOrder?i.renderOrder-e.renderOrder:i.material.id!==e.material.id?i.material.id-e.material.id:i.z!==e.z?i.z-e.z:i.id-e.id}function Zo(i,e){return i.groupOrder!==e.groupOrder?i.groupOrder-e.groupOrder:i.renderOrder!==e.renderOrder?i.renderOrder-e.renderOrder:i.z!==e.z?e.z-i.z:i.id-e.id}function jo(){const i=[];let e=0;const t=[],n=[],A=[];function o(){e=0,t.length=0,n.length=0,A.length=0}function r(u,h,f,d,I,B){let l=i[e];return l===void 0?(l={id:u.id,object:u,geometry:h,material:f,groupOrder:d,renderOrder:u.renderOrder,z:I,group:B},i[e]=l):(l.id=u.id,l.object=u,l.geometry=h,l.material=f,l.groupOrder=d,l.renderOrder=u.renderOrder,l.z=I,l.group=B),e++,l}function s(u,h,f,d,I,B){const l=r(u,h,f,d,I,B);f.transmission>0?n.push(l):f.transparent===!0?A.push(l):t.push(l)}function a(u,h,f,d,I,B){const l=r(u,h,f,d,I,B);f.transmission>0?n.unshift(l):f.transparent===!0?A.unshift(l):t.unshift(l)}function g(u,h){t.length>1&&t.sort(u||ph),n.length>1&&n.sort(h||Zo),A.length>1&&A.sort(h||Zo)}function c(){for(let u=e,h=i.length;u<h;u++){const f=i[u];if(f.id===null)break;f.id=null,f.object=null,f.geometry=null,f.material=null,f.group=null}}return{opaque:t,transmissive:n,transparent:A,init:o,push:s,unshift:a,finish:c,sort:g}}function Ch(){let i=new WeakMap;function e(n,A){const o=i.get(n);let r;return o===void 0?(r=new jo,i.set(n,[r])):A>=o.length?(r=new jo,o.push(r)):r=o[A],r}function t(){i=new WeakMap}return{get:e,dispose:t}}function mh(){const i={};return{get:function(e){if(i[e.id]!==void 0)return i[e.id];let t;switch(e.type){case"DirectionalLight":t={direction:new R,color:new Ye};break;case"SpotLight":t={position:new R,direction:new R,color:new Ye,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":t={position:new R,color:new Ye,distance:0,decay:0};break;case"HemisphereLight":t={direction:new R,skyColor:new Ye,groundColor:new Ye};break;case"RectAreaLight":t={color:new Ye,position:new R,halfWidth:new R,halfHeight:new R};break}return i[e.id]=t,t}}}function Eh(){const i={};return{get:function(e){if(i[e.id]!==void 0)return i[e.id];let t;switch(e.type){case"DirectionalLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Re};break;case"SpotLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Re};break;case"PointLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Re,shadowCameraNear:1,shadowCameraFar:1e3};break}return i[e.id]=t,t}}}let Ih=0;function wh(i,e){return(e.castShadow?2:0)-(i.castShadow?2:0)+(e.map?1:0)-(i.map?1:0)}function Mh(i){const e=new mh,t=Eh(),n={version:0,hash:{directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1,numLightProbes:-1},ambient:[0,0,0],probe:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0,numLightProbes:0};for(let g=0;g<9;g++)n.probe.push(new R);const A=new R,o=new qe,r=new qe;function s(g){let c=0,u=0,h=0;for(let w=0;w<9;w++)n.probe[w].set(0,0,0);let f=0,d=0,I=0,B=0,l=0,S=0,M=0,m=0,Q=0,F=0,D=0;g.sort(wh);for(let w=0,C=g.length;w<C;w++){const v=g[w],H=v.color,P=v.intensity,W=v.distance,z=v.shadow&&v.shadow.map?v.shadow.map.texture:null;if(v.isAmbientLight)c+=H.r*P,u+=H.g*P,h+=H.b*P;else if(v.isLightProbe){for(let K=0;K<9;K++)n.probe[K].addScaledVector(v.sh.coefficients[K],P);D++}else if(v.isDirectionalLight){const K=e.get(v);if(K.color.copy(v.color).multiplyScalar(v.intensity),v.castShadow){const $=v.shadow,N=t.get(v);N.shadowIntensity=$.intensity,N.shadowBias=$.bias,N.shadowNormalBias=$.normalBias,N.shadowRadius=$.radius,N.shadowMapSize=$.mapSize,n.directionalShadow[f]=N,n.directionalShadowMap[f]=z,n.directionalShadowMatrix[f]=v.shadow.matrix,S++}n.directional[f]=K,f++}else if(v.isSpotLight){const K=e.get(v);K.position.setFromMatrixPosition(v.matrixWorld),K.color.copy(H).multiplyScalar(P),K.distance=W,K.coneCos=Math.cos(v.angle),K.penumbraCos=Math.cos(v.angle*(1-v.penumbra)),K.decay=v.decay,n.spot[I]=K;const $=v.shadow;if(v.map&&(n.spotLightMap[Q]=v.map,Q++,$.updateMatrices(v),v.castShadow&&F++),n.spotLightMatrix[I]=$.matrix,v.castShadow){const N=t.get(v);N.shadowIntensity=$.intensity,N.shadowBias=$.bias,N.shadowNormalBias=$.normalBias,N.shadowRadius=$.radius,N.shadowMapSize=$.mapSize,n.spotShadow[I]=N,n.spotShadowMap[I]=z,m++}I++}else if(v.isRectAreaLight){const K=e.get(v);K.color.copy(H).multiplyScalar(P),K.halfWidth.set(v.width*.5,0,0),K.halfHeight.set(0,v.height*.5,0),n.rectArea[B]=K,B++}else if(v.isPointLight){const K=e.get(v);if(K.color.copy(v.color).multiplyScalar(v.intensity),K.distance=v.distance,K.decay=v.decay,v.castShadow){const $=v.shadow,N=t.get(v);N.shadowIntensity=$.intensity,N.shadowBias=$.bias,N.shadowNormalBias=$.normalBias,N.shadowRadius=$.radius,N.shadowMapSize=$.mapSize,N.shadowCameraNear=$.camera.near,N.shadowCameraFar=$.camera.far,n.pointShadow[d]=N,n.pointShadowMap[d]=z,n.pointShadowMatrix[d]=v.shadow.matrix,M++}n.point[d]=K,d++}else if(v.isHemisphereLight){const K=e.get(v);K.skyColor.copy(v.color).multiplyScalar(P),K.groundColor.copy(v.groundColor).multiplyScalar(P),n.hemi[l]=K,l++}}B>0&&(i.has("OES_texture_float_linear")===!0?(n.rectAreaLTC1=te.LTC_FLOAT_1,n.rectAreaLTC2=te.LTC_FLOAT_2):(n.rectAreaLTC1=te.LTC_HALF_1,n.rectAreaLTC2=te.LTC_HALF_2)),n.ambient[0]=c,n.ambient[1]=u,n.ambient[2]=h;const y=n.hash;(y.directionalLength!==f||y.pointLength!==d||y.spotLength!==I||y.rectAreaLength!==B||y.hemiLength!==l||y.numDirectionalShadows!==S||y.numPointShadows!==M||y.numSpotShadows!==m||y.numSpotMaps!==Q||y.numLightProbes!==D)&&(n.directional.length=f,n.spot.length=I,n.rectArea.length=B,n.point.length=d,n.hemi.length=l,n.directionalShadow.length=S,n.directionalShadowMap.length=S,n.pointShadow.length=M,n.pointShadowMap.length=M,n.spotShadow.length=m,n.spotShadowMap.length=m,n.directionalShadowMatrix.length=S,n.pointShadowMatrix.length=M,n.spotLightMatrix.length=m+Q-F,n.spotLightMap.length=Q,n.numSpotLightShadowsWithMaps=F,n.numLightProbes=D,y.directionalLength=f,y.pointLength=d,y.spotLength=I,y.rectAreaLength=B,y.hemiLength=l,y.numDirectionalShadows=S,y.numPointShadows=M,y.numSpotShadows=m,y.numSpotMaps=Q,y.numLightProbes=D,n.version=Ih++)}function a(g,c){let u=0,h=0,f=0,d=0,I=0;const B=c.matrixWorldInverse;for(let l=0,S=g.length;l<S;l++){const M=g[l];if(M.isDirectionalLight){const m=n.directional[u];m.direction.setFromMatrixPosition(M.matrixWorld),A.setFromMatrixPosition(M.target.matrixWorld),m.direction.sub(A),m.direction.transformDirection(B),u++}else if(M.isSpotLight){const m=n.spot[f];m.position.setFromMatrixPosition(M.matrixWorld),m.position.applyMatrix4(B),m.direction.setFromMatrixPosition(M.matrixWorld),A.setFromMatrixPosition(M.target.matrixWorld),m.direction.sub(A),m.direction.transformDirection(B),f++}else if(M.isRectAreaLight){const m=n.rectArea[d];m.position.setFromMatrixPosition(M.matrixWorld),m.position.applyMatrix4(B),r.identity(),o.copy(M.matrixWorld),o.premultiply(B),r.extractRotation(o),m.halfWidth.set(M.width*.5,0,0),m.halfHeight.set(0,M.height*.5,0),m.halfWidth.applyMatrix4(r),m.halfHeight.applyMatrix4(r),d++}else if(M.isPointLight){const m=n.point[h];m.position.setFromMatrixPosition(M.matrixWorld),m.position.applyMatrix4(B),h++}else if(M.isHemisphereLight){const m=n.hemi[I];m.direction.setFromMatrixPosition(M.matrixWorld),m.direction.transformDirection(B),I++}}}return{setup:s,setupView:a,state:n}}function $o(i){const e=new Mh(i),t=[],n=[];function A(c){g.camera=c,t.length=0,n.length=0}function o(c){t.push(c)}function r(c){n.push(c)}function s(){e.setup(t)}function a(c){e.setupView(t,c)}const g={lightsArray:t,shadowsArray:n,camera:null,lights:e,transmissionRenderTarget:{}};return{init:A,state:g,setupLights:s,setupLightsView:a,pushLight:o,pushShadow:r}}function _h(i){let e=new WeakMap;function t(A,o=0){const r=e.get(A);let s;return r===void 0?(s=new $o(i),e.set(A,[s])):o>=r.length?(s=new $o(i),r.push(s)):s=r[o],s}function n(){e=new WeakMap}return{get:t,dispose:n}}const Sh=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,Fh=`uniform sampler2D shadow_pass;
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
}`;function Dh(i,e,t){let n=new PA;const A=new Re,o=new Re,r=new At,s=new js({depthPacking:3201}),a=new $s,g={},c=t.maxTextureSize,u={0:1,1:0,2:2},h=new tn({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new Re},radius:{value:4}},vertexShader:Sh,fragmentShader:Fh}),f=h.clone();f.defines.HORIZONTAL_PASS=1;const d=new Ot;d.setAttribute("position",new Lt(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));const I=new bt(d,h),B=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=1;let l=this.type;this.render=function(F,D,y){if(B.enabled===!1||B.autoUpdate===!1&&B.needsUpdate===!1||F.length===0)return;const w=i.getRenderTarget(),C=i.getActiveCubeFace(),v=i.getActiveMipmapLevel(),H=i.state;H.setBlending(0),H.buffers.color.setClear(1,1,1,1),H.buffers.depth.setTest(!0),H.setScissorTest(!1);const P=l!==3&&this.type===3,W=l===3&&this.type!==3;for(let z=0,K=F.length;z<K;z++){const $=F[z],N=$.shadow;if(N===void 0){console.warn("THREE.WebGLShadowMap:",$,"has no shadow.");continue}if(N.autoUpdate===!1&&N.needsUpdate===!1)continue;A.copy(N.mapSize);const Ae=N.getFrameExtents();if(A.multiply(Ae),o.copy(N.mapSize),(A.x>c||A.y>c)&&(A.x>c&&(o.x=Math.floor(c/Ae.x),A.x=o.x*Ae.x,N.mapSize.x=o.x),A.y>c&&(o.y=Math.floor(c/Ae.y),A.y=o.y*Ae.y,N.mapSize.y=o.y)),N.map===null||P===!0||W===!0){const Ce=this.type!==3?{minFilter:1003,magFilter:1003}:{};N.map!==null&&N.map.dispose(),N.map=new fn(A.x,A.y,Ce),N.map.texture.name=$.name+".shadowMap",N.camera.updateProjectionMatrix()}i.setRenderTarget(N.map),i.clear();const ce=N.getViewportCount();for(let Ce=0;Ce<ce;Ce++){const Qe=N.getViewport(Ce);r.set(o.x*Qe.x,o.y*Qe.y,o.x*Qe.z,o.y*Qe.w),H.viewport(r),N.updateMatrices($,Ce),n=N.getFrustum(),m(D,y,N.camera,$,this.type)}N.isPointLightShadow!==!0&&this.type===3&&S(N,y),N.needsUpdate=!1}l=this.type,B.needsUpdate=!1,i.setRenderTarget(w,C,v)};function S(F,D){const y=e.update(I);h.defines.VSM_SAMPLES!==F.blurSamples&&(h.defines.VSM_SAMPLES=F.blurSamples,f.defines.VSM_SAMPLES=F.blurSamples,h.needsUpdate=!0,f.needsUpdate=!0),F.mapPass===null&&(F.mapPass=new fn(A.x,A.y)),h.uniforms.shadow_pass.value=F.map.texture,h.uniforms.resolution.value=F.mapSize,h.uniforms.radius.value=F.radius,i.setRenderTarget(F.mapPass),i.clear(),i.renderBufferDirect(D,null,y,h,I,null),f.uniforms.shadow_pass.value=F.mapPass.texture,f.uniforms.resolution.value=F.mapSize,f.uniforms.radius.value=F.radius,i.setRenderTarget(F.map),i.clear(),i.renderBufferDirect(D,null,y,f,I,null)}function M(F,D,y,w){let C=null;const v=y.isPointLight===!0?F.customDistanceMaterial:F.customDepthMaterial;if(v!==void 0)C=v;else if(C=y.isPointLight===!0?a:s,i.localClippingEnabled&&D.clipShadows===!0&&Array.isArray(D.clippingPlanes)&&D.clippingPlanes.length!==0||D.displacementMap&&D.displacementScale!==0||D.alphaMap&&D.alphaTest>0||D.map&&D.alphaTest>0){const H=C.uuid,P=D.uuid;let W=g[H];W===void 0&&(W={},g[H]=W);let z=W[P];z===void 0&&(z=C.clone(),W[P]=z,D.addEventListener("dispose",Q)),C=z}if(C.visible=D.visible,C.wireframe=D.wireframe,w===3?C.side=D.shadowSide!==null?D.shadowSide:D.side:C.side=D.shadowSide!==null?D.shadowSide:u[D.side],C.alphaMap=D.alphaMap,C.alphaTest=D.alphaTest,C.map=D.map,C.clipShadows=D.clipShadows,C.clippingPlanes=D.clippingPlanes,C.clipIntersection=D.clipIntersection,C.displacementMap=D.displacementMap,C.displacementScale=D.displacementScale,C.displacementBias=D.displacementBias,C.wireframeLinewidth=D.wireframeLinewidth,C.linewidth=D.linewidth,y.isPointLight===!0&&C.isMeshDistanceMaterial===!0){const H=i.properties.get(C);H.light=y}return C}function m(F,D,y,w,C){if(F.visible===!1)return;if(F.layers.test(D.layers)&&(F.isMesh||F.isLine||F.isPoints)&&(F.castShadow||F.receiveShadow&&C===3)&&(!F.frustumCulled||n.intersectsObject(F))){F.modelViewMatrix.multiplyMatrices(y.matrixWorldInverse,F.matrixWorld);const P=e.update(F),W=F.material;if(Array.isArray(W)){const z=P.groups;for(let K=0,$=z.length;K<$;K++){const N=z[K],Ae=W[N.materialIndex];if(Ae&&Ae.visible){const ce=M(F,Ae,w,C);F.onBeforeShadow(i,F,D,y,P,ce,N),i.renderBufferDirect(y,null,P,ce,F,N),F.onAfterShadow(i,F,D,y,P,ce,N)}}}else if(W.visible){const z=M(F,W,w,C);F.onBeforeShadow(i,F,D,y,P,z,null),i.renderBufferDirect(y,null,P,z,F,null),F.onAfterShadow(i,F,D,y,P,z,null)}}const H=F.children;for(let P=0,W=H.length;P<W;P++)m(H[P],D,y,w,C)}function Q(F){F.target.removeEventListener("dispose",Q);for(const y in g){const w=g[y],C=F.target.uuid;C in w&&(w[C].dispose(),delete w[C])}}}const xh={0:1,2:6,4:7,3:5,1:0,6:2,7:4,5:3};function vh(i,e){function t(){let T=!1;const ne=new At;let O=null;const X=new At(0,0,0,0);return{setMask:function(ae){O!==ae&&!T&&(i.colorMask(ae,ae,ae,ae),O=ae)},setLocked:function(ae){T=ae},setClear:function(ae,se,xe,nt,ut){ut===!0&&(ae*=nt,se*=nt,xe*=nt),ne.set(ae,se,xe,nt),X.equals(ne)===!1&&(i.clearColor(ae,se,xe,nt),X.copy(ne))},reset:function(){T=!1,O=null,X.set(-1,0,0,0)}}}function n(){let T=!1,ne=!1,O=null,X=null,ae=null;return{setReversed:function(se){if(ne!==se){const xe=e.get("EXT_clip_control");ne?xe.clipControlEXT(xe.LOWER_LEFT_EXT,xe.ZERO_TO_ONE_EXT):xe.clipControlEXT(xe.LOWER_LEFT_EXT,xe.NEGATIVE_ONE_TO_ONE_EXT);const nt=ae;ae=null,this.setClear(nt)}ne=se},getReversed:function(){return ne},setTest:function(se){se?oe(i.DEPTH_TEST):we(i.DEPTH_TEST)},setMask:function(se){O!==se&&!T&&(i.depthMask(se),O=se)},setFunc:function(se){if(ne&&(se=xh[se]),X!==se){switch(se){case 0:i.depthFunc(i.NEVER);break;case 1:i.depthFunc(i.ALWAYS);break;case 2:i.depthFunc(i.LESS);break;case 3:i.depthFunc(i.LEQUAL);break;case 4:i.depthFunc(i.EQUAL);break;case 5:i.depthFunc(i.GEQUAL);break;case 6:i.depthFunc(i.GREATER);break;case 7:i.depthFunc(i.NOTEQUAL);break;default:i.depthFunc(i.LEQUAL)}X=se}},setLocked:function(se){T=se},setClear:function(se){ae!==se&&(ne&&(se=1-se),i.clearDepth(se),ae=se)},reset:function(){T=!1,O=null,X=null,ae=null,ne=!1}}}function A(){let T=!1,ne=null,O=null,X=null,ae=null,se=null,xe=null,nt=null,ut=null;return{setTest:function(Je){T||(Je?oe(i.STENCIL_TEST):we(i.STENCIL_TEST))},setMask:function(Je){ne!==Je&&!T&&(i.stencilMask(Je),ne=Je)},setFunc:function(Je,yt,Nt){(O!==Je||X!==yt||ae!==Nt)&&(i.stencilFunc(Je,yt,Nt),O=Je,X=yt,ae=Nt)},setOp:function(Je,yt,Nt){(se!==Je||xe!==yt||nt!==Nt)&&(i.stencilOp(Je,yt,Nt),se=Je,xe=yt,nt=Nt)},setLocked:function(Je){T=Je},setClear:function(Je){ut!==Je&&(i.clearStencil(Je),ut=Je)},reset:function(){T=!1,ne=null,O=null,X=null,ae=null,se=null,xe=null,nt=null,ut=null}}}const o=new t,r=new n,s=new A,a=new WeakMap,g=new WeakMap;let c={},u={},h=new WeakMap,f=[],d=null,I=!1,B=null,l=null,S=null,M=null,m=null,Q=null,F=null,D=new Ye(0,0,0),y=0,w=!1,C=null,v=null,H=null,P=null,W=null;const z=i.getParameter(i.MAX_COMBINED_TEXTURE_IMAGE_UNITS);let K=!1,$=0;const N=i.getParameter(i.VERSION);N.indexOf("WebGL")!==-1?($=parseFloat(/^WebGL (\d)/.exec(N)[1]),K=$>=1):N.indexOf("OpenGL ES")!==-1&&($=parseFloat(/^OpenGL ES (\d)/.exec(N)[1]),K=$>=2);let Ae=null,ce={};const Ce=i.getParameter(i.SCISSOR_BOX),Qe=i.getParameter(i.VIEWPORT),ze=new At().fromArray(Ce),k=new At().fromArray(Qe);function ee(T,ne,O,X){const ae=new Uint8Array(4),se=i.createTexture();i.bindTexture(T,se),i.texParameteri(T,i.TEXTURE_MIN_FILTER,i.NEAREST),i.texParameteri(T,i.TEXTURE_MAG_FILTER,i.NEAREST);for(let xe=0;xe<O;xe++)T===i.TEXTURE_3D||T===i.TEXTURE_2D_ARRAY?i.texImage3D(ne,0,i.RGBA,1,1,X,0,i.RGBA,i.UNSIGNED_BYTE,ae):i.texImage2D(ne+xe,0,i.RGBA,1,1,0,i.RGBA,i.UNSIGNED_BYTE,ae);return se}const fe={};fe[i.TEXTURE_2D]=ee(i.TEXTURE_2D,i.TEXTURE_2D,1),fe[i.TEXTURE_CUBE_MAP]=ee(i.TEXTURE_CUBE_MAP,i.TEXTURE_CUBE_MAP_POSITIVE_X,6),fe[i.TEXTURE_2D_ARRAY]=ee(i.TEXTURE_2D_ARRAY,i.TEXTURE_2D_ARRAY,1,1),fe[i.TEXTURE_3D]=ee(i.TEXTURE_3D,i.TEXTURE_3D,1,1),o.setClear(0,0,0,1),r.setClear(1),s.setClear(0),oe(i.DEPTH_TEST),r.setFunc(3),be(!1),Le(1),oe(i.CULL_FACE),x(0);function oe(T){c[T]!==!0&&(i.enable(T),c[T]=!0)}function we(T){c[T]!==!1&&(i.disable(T),c[T]=!1)}function Ke(T,ne){return u[T]!==ne?(i.bindFramebuffer(T,ne),u[T]=ne,T===i.DRAW_FRAMEBUFFER&&(u[i.FRAMEBUFFER]=ne),T===i.FRAMEBUFFER&&(u[i.DRAW_FRAMEBUFFER]=ne),!0):!1}function _e(T,ne){let O=f,X=!1;if(T){O=h.get(ne),O===void 0&&(O=[],h.set(ne,O));const ae=T.textures;if(O.length!==ae.length||O[0]!==i.COLOR_ATTACHMENT0){for(let se=0,xe=ae.length;se<xe;se++)O[se]=i.COLOR_ATTACHMENT0+se;O.length=ae.length,X=!0}}else O[0]!==i.BACK&&(O[0]=i.BACK,X=!0);X&&i.drawBuffers(O)}function ot(T){return d!==T?(i.useProgram(T),d=T,!0):!1}const et={100:i.FUNC_ADD,101:i.FUNC_SUBTRACT,102:i.FUNC_REVERSE_SUBTRACT};et[103]=i.MIN,et[104]=i.MAX;const Ue={200:i.ZERO,201:i.ONE,202:i.SRC_COLOR,204:i.SRC_ALPHA,210:i.SRC_ALPHA_SATURATE,208:i.DST_COLOR,206:i.DST_ALPHA,203:i.ONE_MINUS_SRC_COLOR,205:i.ONE_MINUS_SRC_ALPHA,209:i.ONE_MINUS_DST_COLOR,207:i.ONE_MINUS_DST_ALPHA,211:i.CONSTANT_COLOR,212:i.ONE_MINUS_CONSTANT_COLOR,213:i.CONSTANT_ALPHA,214:i.ONE_MINUS_CONSTANT_ALPHA};function x(T,ne,O,X,ae,se,xe,nt,ut,Je){if(T===0){I===!0&&(we(i.BLEND),I=!1);return}if(I===!1&&(oe(i.BLEND),I=!0),T!==5){if(T!==B||Je!==w){if((l!==100||m!==100)&&(i.blendEquation(i.FUNC_ADD),l=100,m=100),Je)switch(T){case 1:i.blendFuncSeparate(i.ONE,i.ONE_MINUS_SRC_ALPHA,i.ONE,i.ONE_MINUS_SRC_ALPHA);break;case 2:i.blendFunc(i.ONE,i.ONE);break;case 3:i.blendFuncSeparate(i.ZERO,i.ONE_MINUS_SRC_COLOR,i.ZERO,i.ONE);break;case 4:i.blendFuncSeparate(i.ZERO,i.SRC_COLOR,i.ZERO,i.SRC_ALPHA);break;default:console.error("THREE.WebGLState: Invalid blending: ",T);break}else switch(T){case 1:i.blendFuncSeparate(i.SRC_ALPHA,i.ONE_MINUS_SRC_ALPHA,i.ONE,i.ONE_MINUS_SRC_ALPHA);break;case 2:i.blendFunc(i.SRC_ALPHA,i.ONE);break;case 3:i.blendFuncSeparate(i.ZERO,i.ONE_MINUS_SRC_COLOR,i.ZERO,i.ONE);break;case 4:i.blendFunc(i.ZERO,i.SRC_COLOR);break;default:console.error("THREE.WebGLState: Invalid blending: ",T);break}S=null,M=null,Q=null,F=null,D.set(0,0,0),y=0,B=T,w=Je}return}ae=ae||ne,se=se||O,xe=xe||X,(ne!==l||ae!==m)&&(i.blendEquationSeparate(et[ne],et[ae]),l=ne,m=ae),(O!==S||X!==M||se!==Q||xe!==F)&&(i.blendFuncSeparate(Ue[O],Ue[X],Ue[se],Ue[xe]),S=O,M=X,Q=se,F=xe),(nt.equals(D)===!1||ut!==y)&&(i.blendColor(nt.r,nt.g,nt.b,ut),D.copy(nt),y=ut),B=T,w=!1}function St(T,ne){T.side===2?we(i.CULL_FACE):oe(i.CULL_FACE);let O=T.side===1;ne&&(O=!O),be(O),T.blending===1&&T.transparent===!1?x(0):x(T.blending,T.blendEquation,T.blendSrc,T.blendDst,T.blendEquationAlpha,T.blendSrcAlpha,T.blendDstAlpha,T.blendColor,T.blendAlpha,T.premultipliedAlpha),r.setFunc(T.depthFunc),r.setTest(T.depthTest),r.setMask(T.depthWrite),o.setMask(T.colorWrite);const X=T.stencilWrite;s.setTest(X),X&&(s.setMask(T.stencilWriteMask),s.setFunc(T.stencilFunc,T.stencilRef,T.stencilFuncMask),s.setOp(T.stencilFail,T.stencilZFail,T.stencilZPass)),je(T.polygonOffset,T.polygonOffsetFactor,T.polygonOffsetUnits),T.alphaToCoverage===!0?oe(i.SAMPLE_ALPHA_TO_COVERAGE):we(i.SAMPLE_ALPHA_TO_COVERAGE)}function be(T){C!==T&&(T?i.frontFace(i.CW):i.frontFace(i.CCW),C=T)}function Le(T){T!==0?(oe(i.CULL_FACE),T!==v&&(T===1?i.cullFace(i.BACK):T===2?i.cullFace(i.FRONT):i.cullFace(i.FRONT_AND_BACK))):we(i.CULL_FACE),v=T}function me(T){T!==H&&(K&&i.lineWidth(T),H=T)}function je(T,ne,O){T?(oe(i.POLYGON_OFFSET_FILL),(P!==ne||W!==O)&&(i.polygonOffset(ne,O),P=ne,W=O)):we(i.POLYGON_OFFSET_FILL)}function pe(T){T?oe(i.SCISSOR_TEST):we(i.SCISSOR_TEST)}function _(T){T===void 0&&(T=i.TEXTURE0+z-1),Ae!==T&&(i.activeTexture(T),Ae=T)}function p(T,ne,O){O===void 0&&(Ae===null?O=i.TEXTURE0+z-1:O=Ae);let X=ce[O];X===void 0&&(X={type:void 0,texture:void 0},ce[O]=X),(X.type!==T||X.texture!==ne)&&(Ae!==O&&(i.activeTexture(O),Ae=O),i.bindTexture(T,ne||fe[T]),X.type=T,X.texture=ne)}function U(){const T=ce[Ae];T!==void 0&&T.type!==void 0&&(i.bindTexture(T.type,null),T.type=void 0,T.texture=void 0)}function J(){try{i.compressedTexImage2D(...arguments)}catch(T){console.error("THREE.WebGLState:",T)}}function q(){try{i.compressedTexImage3D(...arguments)}catch(T){console.error("THREE.WebGLState:",T)}}function V(){try{i.texSubImage2D(...arguments)}catch(T){console.error("THREE.WebGLState:",T)}}function de(){try{i.texSubImage3D(...arguments)}catch(T){console.error("THREE.WebGLState:",T)}}function re(){try{i.compressedTexSubImage2D(...arguments)}catch(T){console.error("THREE.WebGLState:",T)}}function le(){try{i.compressedTexSubImage3D(...arguments)}catch(T){console.error("THREE.WebGLState:",T)}}function He(){try{i.texStorage2D(...arguments)}catch(T){console.error("THREE.WebGLState:",T)}}function j(){try{i.texStorage3D(...arguments)}catch(T){console.error("THREE.WebGLState:",T)}}function he(){try{i.texImage2D(...arguments)}catch(T){console.error("THREE.WebGLState:",T)}}function Me(){try{i.texImage3D(...arguments)}catch(T){console.error("THREE.WebGLState:",T)}}function Se(T){ze.equals(T)===!1&&(i.scissor(T.x,T.y,T.z,T.w),ze.copy(T))}function ue(T){k.equals(T)===!1&&(i.viewport(T.x,T.y,T.z,T.w),k.copy(T))}function Pe(T,ne){let O=g.get(ne);O===void 0&&(O=new WeakMap,g.set(ne,O));let X=O.get(T);X===void 0&&(X=i.getUniformBlockIndex(ne,T.name),O.set(T,X))}function ye(T,ne){const X=g.get(ne).get(T);a.get(ne)!==X&&(i.uniformBlockBinding(ne,X,T.__bindingPointIndex),a.set(ne,X))}function Ze(){i.disable(i.BLEND),i.disable(i.CULL_FACE),i.disable(i.DEPTH_TEST),i.disable(i.POLYGON_OFFSET_FILL),i.disable(i.SCISSOR_TEST),i.disable(i.STENCIL_TEST),i.disable(i.SAMPLE_ALPHA_TO_COVERAGE),i.blendEquation(i.FUNC_ADD),i.blendFunc(i.ONE,i.ZERO),i.blendFuncSeparate(i.ONE,i.ZERO,i.ONE,i.ZERO),i.blendColor(0,0,0,0),i.colorMask(!0,!0,!0,!0),i.clearColor(0,0,0,0),i.depthMask(!0),i.depthFunc(i.LESS),r.setReversed(!1),i.clearDepth(1),i.stencilMask(4294967295),i.stencilFunc(i.ALWAYS,0,4294967295),i.stencilOp(i.KEEP,i.KEEP,i.KEEP),i.clearStencil(0),i.cullFace(i.BACK),i.frontFace(i.CCW),i.polygonOffset(0,0),i.activeTexture(i.TEXTURE0),i.bindFramebuffer(i.FRAMEBUFFER,null),i.bindFramebuffer(i.DRAW_FRAMEBUFFER,null),i.bindFramebuffer(i.READ_FRAMEBUFFER,null),i.useProgram(null),i.lineWidth(1),i.scissor(0,0,i.canvas.width,i.canvas.height),i.viewport(0,0,i.canvas.width,i.canvas.height),c={},Ae=null,ce={},u={},h=new WeakMap,f=[],d=null,I=!1,B=null,l=null,S=null,M=null,m=null,Q=null,F=null,D=new Ye(0,0,0),y=0,w=!1,C=null,v=null,H=null,P=null,W=null,ze.set(0,0,i.canvas.width,i.canvas.height),k.set(0,0,i.canvas.width,i.canvas.height),o.reset(),r.reset(),s.reset()}return{buffers:{color:o,depth:r,stencil:s},enable:oe,disable:we,bindFramebuffer:Ke,drawBuffers:_e,useProgram:ot,setBlending:x,setMaterial:St,setFlipSided:be,setCullFace:Le,setLineWidth:me,setPolygonOffset:je,setScissorTest:pe,activeTexture:_,bindTexture:p,unbindTexture:U,compressedTexImage2D:J,compressedTexImage3D:q,texImage2D:he,texImage3D:Me,updateUBOMapping:Pe,uniformBlockBinding:ye,texStorage2D:He,texStorage3D:j,texSubImage2D:V,texSubImage3D:de,compressedTexSubImage2D:re,compressedTexSubImage3D:le,scissor:Se,viewport:ue,reset:Ze}}function yh(i,e,t,n,A,o,r){const s=e.has("WEBGL_multisampled_render_to_texture")?e.get("WEBGL_multisampled_render_to_texture"):null,a=typeof navigator>"u"?!1:/OculusBrowser/g.test(navigator.userAgent),g=new Re,c=new WeakMap;let u;const h=new WeakMap;let f=!1;try{f=typeof OffscreenCanvas<"u"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch{}function d(_,p){return f?new OffscreenCanvas(_,p):Ni("canvas")}function I(_,p,U){let J=1;const q=pe(_);if((q.width>U||q.height>U)&&(J=U/Math.max(q.width,q.height)),J<1)if(typeof HTMLImageElement<"u"&&_ instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&_ instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&_ instanceof ImageBitmap||typeof VideoFrame<"u"&&_ instanceof VideoFrame){const V=Math.floor(J*q.width),de=Math.floor(J*q.height);u===void 0&&(u=d(V,de));const re=p?d(V,de):u;return re.width=V,re.height=de,re.getContext("2d").drawImage(_,0,0,V,de),console.warn("THREE.WebGLRenderer: Texture has been resized from ("+q.width+"x"+q.height+") to ("+V+"x"+de+")."),re}else return"data"in _&&console.warn("THREE.WebGLRenderer: Image in DataTexture is too big ("+q.width+"x"+q.height+")."),_;return _}function B(_){return _.generateMipmaps}function l(_){i.generateMipmap(_)}function S(_){return _.isWebGLCubeRenderTarget?i.TEXTURE_CUBE_MAP:_.isWebGL3DRenderTarget?i.TEXTURE_3D:_.isWebGLArrayRenderTarget||_.isCompressedArrayTexture?i.TEXTURE_2D_ARRAY:i.TEXTURE_2D}function M(_,p,U,J,q=!1){if(_!==null){if(i[_]!==void 0)return i[_];console.warn("THREE.WebGLRenderer: Attempt to use non-existing WebGL internal format '"+_+"'")}let V=p;if(p===i.RED&&(U===i.FLOAT&&(V=i.R32F),U===i.HALF_FLOAT&&(V=i.R16F),U===i.UNSIGNED_BYTE&&(V=i.R8)),p===i.RED_INTEGER&&(U===i.UNSIGNED_BYTE&&(V=i.R8UI),U===i.UNSIGNED_SHORT&&(V=i.R16UI),U===i.UNSIGNED_INT&&(V=i.R32UI),U===i.BYTE&&(V=i.R8I),U===i.SHORT&&(V=i.R16I),U===i.INT&&(V=i.R32I)),p===i.RG&&(U===i.FLOAT&&(V=i.RG32F),U===i.HALF_FLOAT&&(V=i.RG16F),U===i.UNSIGNED_BYTE&&(V=i.RG8)),p===i.RG_INTEGER&&(U===i.UNSIGNED_BYTE&&(V=i.RG8UI),U===i.UNSIGNED_SHORT&&(V=i.RG16UI),U===i.UNSIGNED_INT&&(V=i.RG32UI),U===i.BYTE&&(V=i.RG8I),U===i.SHORT&&(V=i.RG16I),U===i.INT&&(V=i.RG32I)),p===i.RGB_INTEGER&&(U===i.UNSIGNED_BYTE&&(V=i.RGB8UI),U===i.UNSIGNED_SHORT&&(V=i.RGB16UI),U===i.UNSIGNED_INT&&(V=i.RGB32UI),U===i.BYTE&&(V=i.RGB8I),U===i.SHORT&&(V=i.RGB16I),U===i.INT&&(V=i.RGB32I)),p===i.RGBA_INTEGER&&(U===i.UNSIGNED_BYTE&&(V=i.RGBA8UI),U===i.UNSIGNED_SHORT&&(V=i.RGBA16UI),U===i.UNSIGNED_INT&&(V=i.RGBA32UI),U===i.BYTE&&(V=i.RGBA8I),U===i.SHORT&&(V=i.RGBA16I),U===i.INT&&(V=i.RGBA32I)),p===i.RGB&&U===i.UNSIGNED_INT_5_9_9_9_REV&&(V=i.RGB9_E5),p===i.RGBA){const de=q?Oi:We.getTransfer(J);U===i.FLOAT&&(V=i.RGBA32F),U===i.HALF_FLOAT&&(V=i.RGBA16F),U===i.UNSIGNED_BYTE&&(V=de===Xe?i.SRGB8_ALPHA8:i.RGBA8),U===i.UNSIGNED_SHORT_4_4_4_4&&(V=i.RGBA4),U===i.UNSIGNED_SHORT_5_5_5_1&&(V=i.RGB5_A1)}return(V===i.R16F||V===i.R32F||V===i.RG16F||V===i.RG32F||V===i.RGBA16F||V===i.RGBA32F)&&e.get("EXT_color_buffer_float"),V}function m(_,p){let U;return _?p===null||p===1014||p===1020?U=i.DEPTH24_STENCIL8:p===1015?U=i.DEPTH32F_STENCIL8:p===1012&&(U=i.DEPTH24_STENCIL8,console.warn("DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.")):p===null||p===1014||p===1020?U=i.DEPTH_COMPONENT24:p===1015?U=i.DEPTH_COMPONENT32F:p===1012&&(U=i.DEPTH_COMPONENT16),U}function Q(_,p){return B(_)===!0||_.isFramebufferTexture&&_.minFilter!==1003&&_.minFilter!==1006?Math.log2(Math.max(p.width,p.height))+1:_.mipmaps!==void 0&&_.mipmaps.length>0?_.mipmaps.length:_.isCompressedTexture&&Array.isArray(_.image)?p.mipmaps.length:1}function F(_){const p=_.target;p.removeEventListener("dispose",F),y(p),p.isVideoTexture&&c.delete(p)}function D(_){const p=_.target;p.removeEventListener("dispose",D),C(p)}function y(_){const p=n.get(_);if(p.__webglInit===void 0)return;const U=_.source,J=h.get(U);if(J){const q=J[p.__cacheKey];q.usedTimes--,q.usedTimes===0&&w(_),Object.keys(J).length===0&&h.delete(U)}n.remove(_)}function w(_){const p=n.get(_);i.deleteTexture(p.__webglTexture);const U=_.source,J=h.get(U);delete J[p.__cacheKey],r.memory.textures--}function C(_){const p=n.get(_);if(_.depthTexture&&(_.depthTexture.dispose(),n.remove(_.depthTexture)),_.isWebGLCubeRenderTarget)for(let J=0;J<6;J++){if(Array.isArray(p.__webglFramebuffer[J]))for(let q=0;q<p.__webglFramebuffer[J].length;q++)i.deleteFramebuffer(p.__webglFramebuffer[J][q]);else i.deleteFramebuffer(p.__webglFramebuffer[J]);p.__webglDepthbuffer&&i.deleteRenderbuffer(p.__webglDepthbuffer[J])}else{if(Array.isArray(p.__webglFramebuffer))for(let J=0;J<p.__webglFramebuffer.length;J++)i.deleteFramebuffer(p.__webglFramebuffer[J]);else i.deleteFramebuffer(p.__webglFramebuffer);if(p.__webglDepthbuffer&&i.deleteRenderbuffer(p.__webglDepthbuffer),p.__webglMultisampledFramebuffer&&i.deleteFramebuffer(p.__webglMultisampledFramebuffer),p.__webglColorRenderbuffer)for(let J=0;J<p.__webglColorRenderbuffer.length;J++)p.__webglColorRenderbuffer[J]&&i.deleteRenderbuffer(p.__webglColorRenderbuffer[J]);p.__webglDepthRenderbuffer&&i.deleteRenderbuffer(p.__webglDepthRenderbuffer)}const U=_.textures;for(let J=0,q=U.length;J<q;J++){const V=n.get(U[J]);V.__webglTexture&&(i.deleteTexture(V.__webglTexture),r.memory.textures--),n.remove(U[J])}n.remove(_)}let v=0;function H(){v=0}function P(){const _=v;return _>=A.maxTextures&&console.warn("THREE.WebGLTextures: Trying to use "+_+" texture units while this GPU supports only "+A.maxTextures),v+=1,_}function W(_){const p=[];return p.push(_.wrapS),p.push(_.wrapT),p.push(_.wrapR||0),p.push(_.magFilter),p.push(_.minFilter),p.push(_.anisotropy),p.push(_.internalFormat),p.push(_.format),p.push(_.type),p.push(_.generateMipmaps),p.push(_.premultiplyAlpha),p.push(_.flipY),p.push(_.unpackAlignment),p.push(_.colorSpace),p.join()}function z(_,p){const U=n.get(_);if(_.isVideoTexture&&me(_),_.isRenderTargetTexture===!1&&_.version>0&&U.__version!==_.version){const J=_.image;if(J===null)console.warn("THREE.WebGLRenderer: Texture marked for update but no image data found.");else if(J.complete===!1)console.warn("THREE.WebGLRenderer: Texture marked for update but image is incomplete");else{k(U,_,p);return}}t.bindTexture(i.TEXTURE_2D,U.__webglTexture,i.TEXTURE0+p)}function K(_,p){const U=n.get(_);if(_.version>0&&U.__version!==_.version){k(U,_,p);return}t.bindTexture(i.TEXTURE_2D_ARRAY,U.__webglTexture,i.TEXTURE0+p)}function $(_,p){const U=n.get(_);if(_.version>0&&U.__version!==_.version){k(U,_,p);return}t.bindTexture(i.TEXTURE_3D,U.__webglTexture,i.TEXTURE0+p)}function N(_,p){const U=n.get(_);if(_.version>0&&U.__version!==_.version){ee(U,_,p);return}t.bindTexture(i.TEXTURE_CUBE_MAP,U.__webglTexture,i.TEXTURE0+p)}const Ae={1e3:i.REPEAT,1001:i.CLAMP_TO_EDGE,1002:i.MIRRORED_REPEAT},ce={1003:i.NEAREST,1004:i.NEAREST_MIPMAP_NEAREST,1005:i.NEAREST_MIPMAP_LINEAR,1006:i.LINEAR,1007:i.LINEAR_MIPMAP_NEAREST,1008:i.LINEAR_MIPMAP_LINEAR},Ce={512:i.NEVER,519:i.ALWAYS,513:i.LESS,515:i.LEQUAL,514:i.EQUAL,518:i.GEQUAL,516:i.GREATER,517:i.NOTEQUAL};function Qe(_,p){if(p.type===1015&&e.has("OES_texture_float_linear")===!1&&(p.magFilter===1006||p.magFilter===1007||p.magFilter===1005||p.magFilter===1008||p.minFilter===1006||p.minFilter===1007||p.minFilter===1005||p.minFilter===1008)&&console.warn("THREE.WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device."),i.texParameteri(_,i.TEXTURE_WRAP_S,Ae[p.wrapS]),i.texParameteri(_,i.TEXTURE_WRAP_T,Ae[p.wrapT]),(_===i.TEXTURE_3D||_===i.TEXTURE_2D_ARRAY)&&i.texParameteri(_,i.TEXTURE_WRAP_R,Ae[p.wrapR]),i.texParameteri(_,i.TEXTURE_MAG_FILTER,ce[p.magFilter]),i.texParameteri(_,i.TEXTURE_MIN_FILTER,ce[p.minFilter]),p.compareFunction&&(i.texParameteri(_,i.TEXTURE_COMPARE_MODE,i.COMPARE_REF_TO_TEXTURE),i.texParameteri(_,i.TEXTURE_COMPARE_FUNC,Ce[p.compareFunction])),e.has("EXT_texture_filter_anisotropic")===!0){if(p.magFilter===1003||p.minFilter!==1005&&p.minFilter!==1008||p.type===1015&&e.has("OES_texture_float_linear")===!1)return;if(p.anisotropy>1||n.get(p).__currentAnisotropy){const U=e.get("EXT_texture_filter_anisotropic");i.texParameterf(_,U.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(p.anisotropy,A.getMaxAnisotropy())),n.get(p).__currentAnisotropy=p.anisotropy}}}function ze(_,p){let U=!1;_.__webglInit===void 0&&(_.__webglInit=!0,p.addEventListener("dispose",F));const J=p.source;let q=h.get(J);q===void 0&&(q={},h.set(J,q));const V=W(p);if(V!==_.__cacheKey){q[V]===void 0&&(q[V]={texture:i.createTexture(),usedTimes:0},r.memory.textures++,U=!0),q[V].usedTimes++;const de=q[_.__cacheKey];de!==void 0&&(q[_.__cacheKey].usedTimes--,de.usedTimes===0&&w(p)),_.__cacheKey=V,_.__webglTexture=q[V].texture}return U}function k(_,p,U){let J=i.TEXTURE_2D;(p.isDataArrayTexture||p.isCompressedArrayTexture)&&(J=i.TEXTURE_2D_ARRAY),p.isData3DTexture&&(J=i.TEXTURE_3D);const q=ze(_,p),V=p.source;t.bindTexture(J,_.__webglTexture,i.TEXTURE0+U);const de=n.get(V);if(V.version!==de.__version||q===!0){t.activeTexture(i.TEXTURE0+U);const re=We.getPrimaries(We.workingColorSpace),le=p.colorSpace===""?null:We.getPrimaries(p.colorSpace),He=p.colorSpace===""||re===le?i.NONE:i.BROWSER_DEFAULT_WEBGL;i.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,p.flipY),i.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,p.premultiplyAlpha),i.pixelStorei(i.UNPACK_ALIGNMENT,p.unpackAlignment),i.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,He);let j=I(p.image,!1,A.maxTextureSize);j=je(p,j);const he=o.convert(p.format,p.colorSpace),Me=o.convert(p.type);let Se=M(p.internalFormat,he,Me,p.colorSpace,p.isVideoTexture);Qe(J,p);let ue;const Pe=p.mipmaps,ye=p.isVideoTexture!==!0,Ze=de.__version===void 0||q===!0,T=V.dataReady,ne=Q(p,j);if(p.isDepthTexture)Se=m(p.format===1027,p.type),Ze&&(ye?t.texStorage2D(i.TEXTURE_2D,1,Se,j.width,j.height):t.texImage2D(i.TEXTURE_2D,0,Se,j.width,j.height,0,he,Me,null));else if(p.isDataTexture)if(Pe.length>0){ye&&Ze&&t.texStorage2D(i.TEXTURE_2D,ne,Se,Pe[0].width,Pe[0].height);for(let O=0,X=Pe.length;O<X;O++)ue=Pe[O],ye?T&&t.texSubImage2D(i.TEXTURE_2D,O,0,0,ue.width,ue.height,he,Me,ue.data):t.texImage2D(i.TEXTURE_2D,O,Se,ue.width,ue.height,0,he,Me,ue.data);p.generateMipmaps=!1}else ye?(Ze&&t.texStorage2D(i.TEXTURE_2D,ne,Se,j.width,j.height),T&&t.texSubImage2D(i.TEXTURE_2D,0,0,0,j.width,j.height,he,Me,j.data)):t.texImage2D(i.TEXTURE_2D,0,Se,j.width,j.height,0,he,Me,j.data);else if(p.isCompressedTexture)if(p.isCompressedArrayTexture){ye&&Ze&&t.texStorage3D(i.TEXTURE_2D_ARRAY,ne,Se,Pe[0].width,Pe[0].height,j.depth);for(let O=0,X=Pe.length;O<X;O++)if(ue=Pe[O],p.format!==1023)if(he!==null)if(ye){if(T)if(p.layerUpdates.size>0){const ae=vo(ue.width,ue.height,p.format,p.type);for(const se of p.layerUpdates){const xe=ue.data.subarray(se*ae/ue.data.BYTES_PER_ELEMENT,(se+1)*ae/ue.data.BYTES_PER_ELEMENT);t.compressedTexSubImage3D(i.TEXTURE_2D_ARRAY,O,0,0,se,ue.width,ue.height,1,he,xe)}p.clearLayerUpdates()}else t.compressedTexSubImage3D(i.TEXTURE_2D_ARRAY,O,0,0,0,ue.width,ue.height,j.depth,he,ue.data)}else t.compressedTexImage3D(i.TEXTURE_2D_ARRAY,O,Se,ue.width,ue.height,j.depth,0,ue.data,0,0);else console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()");else ye?T&&t.texSubImage3D(i.TEXTURE_2D_ARRAY,O,0,0,0,ue.width,ue.height,j.depth,he,Me,ue.data):t.texImage3D(i.TEXTURE_2D_ARRAY,O,Se,ue.width,ue.height,j.depth,0,he,Me,ue.data)}else{ye&&Ze&&t.texStorage2D(i.TEXTURE_2D,ne,Se,Pe[0].width,Pe[0].height);for(let O=0,X=Pe.length;O<X;O++)ue=Pe[O],p.format!==1023?he!==null?ye?T&&t.compressedTexSubImage2D(i.TEXTURE_2D,O,0,0,ue.width,ue.height,he,ue.data):t.compressedTexImage2D(i.TEXTURE_2D,O,Se,ue.width,ue.height,0,ue.data):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):ye?T&&t.texSubImage2D(i.TEXTURE_2D,O,0,0,ue.width,ue.height,he,Me,ue.data):t.texImage2D(i.TEXTURE_2D,O,Se,ue.width,ue.height,0,he,Me,ue.data)}else if(p.isDataArrayTexture)if(ye){if(Ze&&t.texStorage3D(i.TEXTURE_2D_ARRAY,ne,Se,j.width,j.height,j.depth),T)if(p.layerUpdates.size>0){const O=vo(j.width,j.height,p.format,p.type);for(const X of p.layerUpdates){const ae=j.data.subarray(X*O/j.data.BYTES_PER_ELEMENT,(X+1)*O/j.data.BYTES_PER_ELEMENT);t.texSubImage3D(i.TEXTURE_2D_ARRAY,0,0,0,X,j.width,j.height,1,he,Me,ae)}p.clearLayerUpdates()}else t.texSubImage3D(i.TEXTURE_2D_ARRAY,0,0,0,0,j.width,j.height,j.depth,he,Me,j.data)}else t.texImage3D(i.TEXTURE_2D_ARRAY,0,Se,j.width,j.height,j.depth,0,he,Me,j.data);else if(p.isData3DTexture)ye?(Ze&&t.texStorage3D(i.TEXTURE_3D,ne,Se,j.width,j.height,j.depth),T&&t.texSubImage3D(i.TEXTURE_3D,0,0,0,0,j.width,j.height,j.depth,he,Me,j.data)):t.texImage3D(i.TEXTURE_3D,0,Se,j.width,j.height,j.depth,0,he,Me,j.data);else if(p.isFramebufferTexture){if(Ze)if(ye)t.texStorage2D(i.TEXTURE_2D,ne,Se,j.width,j.height);else{let O=j.width,X=j.height;for(let ae=0;ae<ne;ae++)t.texImage2D(i.TEXTURE_2D,ae,Se,O,X,0,he,Me,null),O>>=1,X>>=1}}else if(Pe.length>0){if(ye&&Ze){const O=pe(Pe[0]);t.texStorage2D(i.TEXTURE_2D,ne,Se,O.width,O.height)}for(let O=0,X=Pe.length;O<X;O++)ue=Pe[O],ye?T&&t.texSubImage2D(i.TEXTURE_2D,O,0,0,he,Me,ue):t.texImage2D(i.TEXTURE_2D,O,Se,he,Me,ue);p.generateMipmaps=!1}else if(ye){if(Ze){const O=pe(j);t.texStorage2D(i.TEXTURE_2D,ne,Se,O.width,O.height)}T&&t.texSubImage2D(i.TEXTURE_2D,0,0,0,he,Me,j)}else t.texImage2D(i.TEXTURE_2D,0,Se,he,Me,j);B(p)&&l(J),de.__version=V.version,p.onUpdate&&p.onUpdate(p)}_.__version=p.version}function ee(_,p,U){if(p.image.length!==6)return;const J=ze(_,p),q=p.source;t.bindTexture(i.TEXTURE_CUBE_MAP,_.__webglTexture,i.TEXTURE0+U);const V=n.get(q);if(q.version!==V.__version||J===!0){t.activeTexture(i.TEXTURE0+U);const de=We.getPrimaries(We.workingColorSpace),re=p.colorSpace===""?null:We.getPrimaries(p.colorSpace),le=p.colorSpace===""||de===re?i.NONE:i.BROWSER_DEFAULT_WEBGL;i.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,p.flipY),i.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,p.premultiplyAlpha),i.pixelStorei(i.UNPACK_ALIGNMENT,p.unpackAlignment),i.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,le);const He=p.isCompressedTexture||p.image[0].isCompressedTexture,j=p.image[0]&&p.image[0].isDataTexture,he=[];for(let X=0;X<6;X++)!He&&!j?he[X]=I(p.image[X],!0,A.maxCubemapSize):he[X]=j?p.image[X].image:p.image[X],he[X]=je(p,he[X]);const Me=he[0],Se=o.convert(p.format,p.colorSpace),ue=o.convert(p.type),Pe=M(p.internalFormat,Se,ue,p.colorSpace),ye=p.isVideoTexture!==!0,Ze=V.__version===void 0||J===!0,T=q.dataReady;let ne=Q(p,Me);Qe(i.TEXTURE_CUBE_MAP,p);let O;if(He){ye&&Ze&&t.texStorage2D(i.TEXTURE_CUBE_MAP,ne,Pe,Me.width,Me.height);for(let X=0;X<6;X++){O=he[X].mipmaps;for(let ae=0;ae<O.length;ae++){const se=O[ae];p.format!==1023?Se!==null?ye?T&&t.compressedTexSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+X,ae,0,0,se.width,se.height,Se,se.data):t.compressedTexImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+X,ae,Pe,se.width,se.height,0,se.data):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()"):ye?T&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+X,ae,0,0,se.width,se.height,Se,ue,se.data):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+X,ae,Pe,se.width,se.height,0,Se,ue,se.data)}}}else{if(O=p.mipmaps,ye&&Ze){O.length>0&&ne++;const X=pe(he[0]);t.texStorage2D(i.TEXTURE_CUBE_MAP,ne,Pe,X.width,X.height)}for(let X=0;X<6;X++)if(j){ye?T&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+X,0,0,0,he[X].width,he[X].height,Se,ue,he[X].data):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+X,0,Pe,he[X].width,he[X].height,0,Se,ue,he[X].data);for(let ae=0;ae<O.length;ae++){const xe=O[ae].image[X].image;ye?T&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+X,ae+1,0,0,xe.width,xe.height,Se,ue,xe.data):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+X,ae+1,Pe,xe.width,xe.height,0,Se,ue,xe.data)}}else{ye?T&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+X,0,0,0,Se,ue,he[X]):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+X,0,Pe,Se,ue,he[X]);for(let ae=0;ae<O.length;ae++){const se=O[ae];ye?T&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+X,ae+1,0,0,Se,ue,se.image[X]):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+X,ae+1,Pe,Se,ue,se.image[X])}}}B(p)&&l(i.TEXTURE_CUBE_MAP),V.__version=q.version,p.onUpdate&&p.onUpdate(p)}_.__version=p.version}function fe(_,p,U,J,q,V){const de=o.convert(U.format,U.colorSpace),re=o.convert(U.type),le=M(U.internalFormat,de,re,U.colorSpace),He=n.get(p),j=n.get(U);if(j.__renderTarget=p,!He.__hasExternalTextures){const he=Math.max(1,p.width>>V),Me=Math.max(1,p.height>>V);q===i.TEXTURE_3D||q===i.TEXTURE_2D_ARRAY?t.texImage3D(q,V,le,he,Me,p.depth,0,de,re,null):t.texImage2D(q,V,le,he,Me,0,de,re,null)}t.bindFramebuffer(i.FRAMEBUFFER,_),Le(p)?s.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,J,q,j.__webglTexture,0,be(p)):(q===i.TEXTURE_2D||q>=i.TEXTURE_CUBE_MAP_POSITIVE_X&&q<=i.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&i.framebufferTexture2D(i.FRAMEBUFFER,J,q,j.__webglTexture,V),t.bindFramebuffer(i.FRAMEBUFFER,null)}function oe(_,p,U){if(i.bindRenderbuffer(i.RENDERBUFFER,_),p.depthBuffer){const J=p.depthTexture,q=J&&J.isDepthTexture?J.type:null,V=m(p.stencilBuffer,q),de=p.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,re=be(p);Le(p)?s.renderbufferStorageMultisampleEXT(i.RENDERBUFFER,re,V,p.width,p.height):U?i.renderbufferStorageMultisample(i.RENDERBUFFER,re,V,p.width,p.height):i.renderbufferStorage(i.RENDERBUFFER,V,p.width,p.height),i.framebufferRenderbuffer(i.FRAMEBUFFER,de,i.RENDERBUFFER,_)}else{const J=p.textures;for(let q=0;q<J.length;q++){const V=J[q],de=o.convert(V.format,V.colorSpace),re=o.convert(V.type),le=M(V.internalFormat,de,re,V.colorSpace),He=be(p);U&&Le(p)===!1?i.renderbufferStorageMultisample(i.RENDERBUFFER,He,le,p.width,p.height):Le(p)?s.renderbufferStorageMultisampleEXT(i.RENDERBUFFER,He,le,p.width,p.height):i.renderbufferStorage(i.RENDERBUFFER,le,p.width,p.height)}}i.bindRenderbuffer(i.RENDERBUFFER,null)}function we(_,p){if(p&&p.isWebGLCubeRenderTarget)throw new Error("Depth Texture with cube render targets is not supported");if(t.bindFramebuffer(i.FRAMEBUFFER,_),!(p.depthTexture&&p.depthTexture.isDepthTexture))throw new Error("renderTarget.depthTexture must be an instance of THREE.DepthTexture");const J=n.get(p.depthTexture);J.__renderTarget=p,(!J.__webglTexture||p.depthTexture.image.width!==p.width||p.depthTexture.image.height!==p.height)&&(p.depthTexture.image.width=p.width,p.depthTexture.image.height=p.height,p.depthTexture.needsUpdate=!0),z(p.depthTexture,0);const q=J.__webglTexture,V=be(p);if(p.depthTexture.format===1026)Le(p)?s.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,i.DEPTH_ATTACHMENT,i.TEXTURE_2D,q,0,V):i.framebufferTexture2D(i.FRAMEBUFFER,i.DEPTH_ATTACHMENT,i.TEXTURE_2D,q,0);else if(p.depthTexture.format===1027)Le(p)?s.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,i.DEPTH_STENCIL_ATTACHMENT,i.TEXTURE_2D,q,0,V):i.framebufferTexture2D(i.FRAMEBUFFER,i.DEPTH_STENCIL_ATTACHMENT,i.TEXTURE_2D,q,0);else throw new Error("Unknown depthTexture format")}function Ke(_){const p=n.get(_),U=_.isWebGLCubeRenderTarget===!0;if(p.__boundDepthTexture!==_.depthTexture){const J=_.depthTexture;if(p.__depthDisposeCallback&&p.__depthDisposeCallback(),J){const q=()=>{delete p.__boundDepthTexture,delete p.__depthDisposeCallback,J.removeEventListener("dispose",q)};J.addEventListener("dispose",q),p.__depthDisposeCallback=q}p.__boundDepthTexture=J}if(_.depthTexture&&!p.__autoAllocateDepthBuffer){if(U)throw new Error("target.depthTexture not supported in Cube render targets");we(p.__webglFramebuffer,_)}else if(U){p.__webglDepthbuffer=[];for(let J=0;J<6;J++)if(t.bindFramebuffer(i.FRAMEBUFFER,p.__webglFramebuffer[J]),p.__webglDepthbuffer[J]===void 0)p.__webglDepthbuffer[J]=i.createRenderbuffer(),oe(p.__webglDepthbuffer[J],_,!1);else{const q=_.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,V=p.__webglDepthbuffer[J];i.bindRenderbuffer(i.RENDERBUFFER,V),i.framebufferRenderbuffer(i.FRAMEBUFFER,q,i.RENDERBUFFER,V)}}else if(t.bindFramebuffer(i.FRAMEBUFFER,p.__webglFramebuffer),p.__webglDepthbuffer===void 0)p.__webglDepthbuffer=i.createRenderbuffer(),oe(p.__webglDepthbuffer,_,!1);else{const J=_.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,q=p.__webglDepthbuffer;i.bindRenderbuffer(i.RENDERBUFFER,q),i.framebufferRenderbuffer(i.FRAMEBUFFER,J,i.RENDERBUFFER,q)}t.bindFramebuffer(i.FRAMEBUFFER,null)}function _e(_,p,U){const J=n.get(_);p!==void 0&&fe(J.__webglFramebuffer,_,_.texture,i.COLOR_ATTACHMENT0,i.TEXTURE_2D,0),U!==void 0&&Ke(_)}function ot(_){const p=_.texture,U=n.get(_),J=n.get(p);_.addEventListener("dispose",D);const q=_.textures,V=_.isWebGLCubeRenderTarget===!0,de=q.length>1;if(de||(J.__webglTexture===void 0&&(J.__webglTexture=i.createTexture()),J.__version=p.version,r.memory.textures++),V){U.__webglFramebuffer=[];for(let re=0;re<6;re++)if(p.mipmaps&&p.mipmaps.length>0){U.__webglFramebuffer[re]=[];for(let le=0;le<p.mipmaps.length;le++)U.__webglFramebuffer[re][le]=i.createFramebuffer()}else U.__webglFramebuffer[re]=i.createFramebuffer()}else{if(p.mipmaps&&p.mipmaps.length>0){U.__webglFramebuffer=[];for(let re=0;re<p.mipmaps.length;re++)U.__webglFramebuffer[re]=i.createFramebuffer()}else U.__webglFramebuffer=i.createFramebuffer();if(de)for(let re=0,le=q.length;re<le;re++){const He=n.get(q[re]);He.__webglTexture===void 0&&(He.__webglTexture=i.createTexture(),r.memory.textures++)}if(_.samples>0&&Le(_)===!1){U.__webglMultisampledFramebuffer=i.createFramebuffer(),U.__webglColorRenderbuffer=[],t.bindFramebuffer(i.FRAMEBUFFER,U.__webglMultisampledFramebuffer);for(let re=0;re<q.length;re++){const le=q[re];U.__webglColorRenderbuffer[re]=i.createRenderbuffer(),i.bindRenderbuffer(i.RENDERBUFFER,U.__webglColorRenderbuffer[re]);const He=o.convert(le.format,le.colorSpace),j=o.convert(le.type),he=M(le.internalFormat,He,j,le.colorSpace,_.isXRRenderTarget===!0),Me=be(_);i.renderbufferStorageMultisample(i.RENDERBUFFER,Me,he,_.width,_.height),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+re,i.RENDERBUFFER,U.__webglColorRenderbuffer[re])}i.bindRenderbuffer(i.RENDERBUFFER,null),_.depthBuffer&&(U.__webglDepthRenderbuffer=i.createRenderbuffer(),oe(U.__webglDepthRenderbuffer,_,!0)),t.bindFramebuffer(i.FRAMEBUFFER,null)}}if(V){t.bindTexture(i.TEXTURE_CUBE_MAP,J.__webglTexture),Qe(i.TEXTURE_CUBE_MAP,p);for(let re=0;re<6;re++)if(p.mipmaps&&p.mipmaps.length>0)for(let le=0;le<p.mipmaps.length;le++)fe(U.__webglFramebuffer[re][le],_,p,i.COLOR_ATTACHMENT0,i.TEXTURE_CUBE_MAP_POSITIVE_X+re,le);else fe(U.__webglFramebuffer[re],_,p,i.COLOR_ATTACHMENT0,i.TEXTURE_CUBE_MAP_POSITIVE_X+re,0);B(p)&&l(i.TEXTURE_CUBE_MAP),t.unbindTexture()}else if(de){for(let re=0,le=q.length;re<le;re++){const He=q[re],j=n.get(He);t.bindTexture(i.TEXTURE_2D,j.__webglTexture),Qe(i.TEXTURE_2D,He),fe(U.__webglFramebuffer,_,He,i.COLOR_ATTACHMENT0+re,i.TEXTURE_2D,0),B(He)&&l(i.TEXTURE_2D)}t.unbindTexture()}else{let re=i.TEXTURE_2D;if((_.isWebGL3DRenderTarget||_.isWebGLArrayRenderTarget)&&(re=_.isWebGL3DRenderTarget?i.TEXTURE_3D:i.TEXTURE_2D_ARRAY),t.bindTexture(re,J.__webglTexture),Qe(re,p),p.mipmaps&&p.mipmaps.length>0)for(let le=0;le<p.mipmaps.length;le++)fe(U.__webglFramebuffer[le],_,p,i.COLOR_ATTACHMENT0,re,le);else fe(U.__webglFramebuffer,_,p,i.COLOR_ATTACHMENT0,re,0);B(p)&&l(re),t.unbindTexture()}_.depthBuffer&&Ke(_)}function et(_){const p=_.textures;for(let U=0,J=p.length;U<J;U++){const q=p[U];if(B(q)){const V=S(_),de=n.get(q).__webglTexture;t.bindTexture(V,de),l(V),t.unbindTexture()}}}const Ue=[],x=[];function St(_){if(_.samples>0){if(Le(_)===!1){const p=_.textures,U=_.width,J=_.height;let q=i.COLOR_BUFFER_BIT;const V=_.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,de=n.get(_),re=p.length>1;if(re)for(let le=0;le<p.length;le++)t.bindFramebuffer(i.FRAMEBUFFER,de.__webglMultisampledFramebuffer),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+le,i.RENDERBUFFER,null),t.bindFramebuffer(i.FRAMEBUFFER,de.__webglFramebuffer),i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0+le,i.TEXTURE_2D,null,0);t.bindFramebuffer(i.READ_FRAMEBUFFER,de.__webglMultisampledFramebuffer),t.bindFramebuffer(i.DRAW_FRAMEBUFFER,de.__webglFramebuffer);for(let le=0;le<p.length;le++){if(_.resolveDepthBuffer&&(_.depthBuffer&&(q|=i.DEPTH_BUFFER_BIT),_.stencilBuffer&&_.resolveStencilBuffer&&(q|=i.STENCIL_BUFFER_BIT)),re){i.framebufferRenderbuffer(i.READ_FRAMEBUFFER,i.COLOR_ATTACHMENT0,i.RENDERBUFFER,de.__webglColorRenderbuffer[le]);const He=n.get(p[le]).__webglTexture;i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0,i.TEXTURE_2D,He,0)}i.blitFramebuffer(0,0,U,J,0,0,U,J,q,i.NEAREST),a===!0&&(Ue.length=0,x.length=0,Ue.push(i.COLOR_ATTACHMENT0+le),_.depthBuffer&&_.resolveDepthBuffer===!1&&(Ue.push(V),x.push(V),i.invalidateFramebuffer(i.DRAW_FRAMEBUFFER,x)),i.invalidateFramebuffer(i.READ_FRAMEBUFFER,Ue))}if(t.bindFramebuffer(i.READ_FRAMEBUFFER,null),t.bindFramebuffer(i.DRAW_FRAMEBUFFER,null),re)for(let le=0;le<p.length;le++){t.bindFramebuffer(i.FRAMEBUFFER,de.__webglMultisampledFramebuffer),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+le,i.RENDERBUFFER,de.__webglColorRenderbuffer[le]);const He=n.get(p[le]).__webglTexture;t.bindFramebuffer(i.FRAMEBUFFER,de.__webglFramebuffer),i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0+le,i.TEXTURE_2D,He,0)}t.bindFramebuffer(i.DRAW_FRAMEBUFFER,de.__webglMultisampledFramebuffer)}else if(_.depthBuffer&&_.resolveDepthBuffer===!1&&a){const p=_.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT;i.invalidateFramebuffer(i.DRAW_FRAMEBUFFER,[p])}}}function be(_){return Math.min(A.maxSamples,_.samples)}function Le(_){const p=n.get(_);return _.samples>0&&e.has("WEBGL_multisampled_render_to_texture")===!0&&p.__useRenderToTexture!==!1}function me(_){const p=r.render.frame;c.get(_)!==p&&(c.set(_,p),_.update())}function je(_,p){const U=_.colorSpace,J=_.format,q=_.type;return _.isCompressedTexture===!0||_.isVideoTexture===!0||U!==Hn&&U!==""&&(We.getTransfer(U)===Xe?(J!==1023||q!==1009)&&console.warn("THREE.WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType."):console.error("THREE.WebGLTextures: Unsupported texture color space:",U)),p}function pe(_){return typeof HTMLImageElement<"u"&&_ instanceof HTMLImageElement?(g.width=_.naturalWidth||_.width,g.height=_.naturalHeight||_.height):typeof VideoFrame<"u"&&_ instanceof VideoFrame?(g.width=_.displayWidth,g.height=_.displayHeight):(g.width=_.width,g.height=_.height),g}this.allocateTextureUnit=P,this.resetTextureUnits=H,this.setTexture2D=z,this.setTexture2DArray=K,this.setTexture3D=$,this.setTextureCube=N,this.rebindTextures=_e,this.setupRenderTarget=ot,this.updateRenderTargetMipmap=et,this.updateMultisampleRenderTarget=St,this.setupDepthRenderbuffer=Ke,this.setupFrameBufferTexture=fe,this.useMultisampledRTT=Le}function Th(i,e){function t(n,A=""){let o;const r=We.getTransfer(A);if(n===1009)return i.UNSIGNED_BYTE;if(n===1017)return i.UNSIGNED_SHORT_4_4_4_4;if(n===1018)return i.UNSIGNED_SHORT_5_5_5_1;if(n===35902)return i.UNSIGNED_INT_5_9_9_9_REV;if(n===1010)return i.BYTE;if(n===1011)return i.SHORT;if(n===1012)return i.UNSIGNED_SHORT;if(n===1013)return i.INT;if(n===1014)return i.UNSIGNED_INT;if(n===1015)return i.FLOAT;if(n===1016)return i.HALF_FLOAT;if(n===1021)return i.ALPHA;if(n===1022)return i.RGB;if(n===1023)return i.RGBA;if(n===1024)return i.LUMINANCE;if(n===1025)return i.LUMINANCE_ALPHA;if(n===1026)return i.DEPTH_COMPONENT;if(n===1027)return i.DEPTH_STENCIL;if(n===1028)return i.RED;if(n===1029)return i.RED_INTEGER;if(n===1030)return i.RG;if(n===1031)return i.RG_INTEGER;if(n===1033)return i.RGBA_INTEGER;if(n===33776||n===33777||n===33778||n===33779)if(r===Xe)if(o=e.get("WEBGL_compressed_texture_s3tc_srgb"),o!==null){if(n===33776)return o.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(n===33777)return o.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(n===33778)return o.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(n===33779)return o.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null;else if(o=e.get("WEBGL_compressed_texture_s3tc"),o!==null){if(n===33776)return o.COMPRESSED_RGB_S3TC_DXT1_EXT;if(n===33777)return o.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(n===33778)return o.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(n===33779)return o.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null;if(n===35840||n===35841||n===35842||n===35843)if(o=e.get("WEBGL_compressed_texture_pvrtc"),o!==null){if(n===35840)return o.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(n===35841)return o.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(n===35842)return o.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(n===35843)return o.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null;if(n===36196||n===37492||n===37496)if(o=e.get("WEBGL_compressed_texture_etc"),o!==null){if(n===36196||n===37492)return r===Xe?o.COMPRESSED_SRGB8_ETC2:o.COMPRESSED_RGB8_ETC2;if(n===37496)return r===Xe?o.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:o.COMPRESSED_RGBA8_ETC2_EAC}else return null;if(n===37808||n===37809||n===37810||n===37811||n===37812||n===37813||n===37814||n===37815||n===37816||n===37817||n===37818||n===37819||n===37820||n===37821)if(o=e.get("WEBGL_compressed_texture_astc"),o!==null){if(n===37808)return r===Xe?o.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:o.COMPRESSED_RGBA_ASTC_4x4_KHR;if(n===37809)return r===Xe?o.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:o.COMPRESSED_RGBA_ASTC_5x4_KHR;if(n===37810)return r===Xe?o.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:o.COMPRESSED_RGBA_ASTC_5x5_KHR;if(n===37811)return r===Xe?o.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:o.COMPRESSED_RGBA_ASTC_6x5_KHR;if(n===37812)return r===Xe?o.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:o.COMPRESSED_RGBA_ASTC_6x6_KHR;if(n===37813)return r===Xe?o.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:o.COMPRESSED_RGBA_ASTC_8x5_KHR;if(n===37814)return r===Xe?o.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:o.COMPRESSED_RGBA_ASTC_8x6_KHR;if(n===37815)return r===Xe?o.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:o.COMPRESSED_RGBA_ASTC_8x8_KHR;if(n===37816)return r===Xe?o.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:o.COMPRESSED_RGBA_ASTC_10x5_KHR;if(n===37817)return r===Xe?o.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:o.COMPRESSED_RGBA_ASTC_10x6_KHR;if(n===37818)return r===Xe?o.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:o.COMPRESSED_RGBA_ASTC_10x8_KHR;if(n===37819)return r===Xe?o.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:o.COMPRESSED_RGBA_ASTC_10x10_KHR;if(n===37820)return r===Xe?o.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:o.COMPRESSED_RGBA_ASTC_12x10_KHR;if(n===37821)return r===Xe?o.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:o.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null;if(n===36492||n===36494||n===36495)if(o=e.get("EXT_texture_compression_bptc"),o!==null){if(n===36492)return r===Xe?o.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:o.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(n===36494)return o.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(n===36495)return o.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null;if(n===36283||n===36284||n===36285||n===36286)if(o=e.get("EXT_texture_compression_rgtc"),o!==null){if(n===36492)return o.COMPRESSED_RED_RGTC1_EXT;if(n===36284)return o.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(n===36285)return o.COMPRESSED_RED_GREEN_RGTC2_EXT;if(n===36286)return o.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null;return n===1020?i.UNSIGNED_INT_24_8:i[n]!==void 0?i[n]:null}return{convert:t}}const Qh=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,Gh=`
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

}`;class Yh{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(e,t,n){if(this.texture===null){const A=new dt,o=e.properties.get(A);o.__webglTexture=t.texture,(t.depthNear!==n.depthNear||t.depthFar!==n.depthFar)&&(this.depthNear=t.depthNear,this.depthFar=t.depthFar),this.texture=A}}getMesh(e){if(this.texture!==null&&this.mesh===null){const t=e.cameras[0].viewport,n=new tn({vertexShader:Qh,fragmentShader:Gh,uniforms:{depthColor:{value:this.texture},depthWidth:{value:t.z},depthHeight:{value:t.w}}});this.mesh=new bt(new Xi(20,20),n)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}}class Rh extends Nn{constructor(e,t){super();const n=this;let A=null,o=1,r=null,s="local-floor",a=1,g=null,c=null,u=null,h=null,f=null,d=null;const I=new Yh,B=t.getContextAttributes();let l=null,S=null;const M=[],m=[],Q=new Re;let F=null;const D=new Rt;D.viewport=new At;const y=new Rt;y.viewport=new At;const w=[D,y],C=new na;let v=null,H=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(k){let ee=M[k];return ee===void 0&&(ee=new CA,M[k]=ee),ee.getTargetRaySpace()},this.getControllerGrip=function(k){let ee=M[k];return ee===void 0&&(ee=new CA,M[k]=ee),ee.getGripSpace()},this.getHand=function(k){let ee=M[k];return ee===void 0&&(ee=new CA,M[k]=ee),ee.getHandSpace()};function P(k){const ee=m.indexOf(k.inputSource);if(ee===-1)return;const fe=M[ee];fe!==void 0&&(fe.update(k.inputSource,k.frame,g||r),fe.dispatchEvent({type:k.type,data:k.inputSource}))}function W(){A.removeEventListener("select",P),A.removeEventListener("selectstart",P),A.removeEventListener("selectend",P),A.removeEventListener("squeeze",P),A.removeEventListener("squeezestart",P),A.removeEventListener("squeezeend",P),A.removeEventListener("end",W),A.removeEventListener("inputsourceschange",z);for(let k=0;k<M.length;k++){const ee=m[k];ee!==null&&(m[k]=null,M[k].disconnect(ee))}v=null,H=null,I.reset(),e.setRenderTarget(l),f=null,h=null,u=null,A=null,S=null,ze.stop(),n.isPresenting=!1,e.setPixelRatio(F),e.setSize(Q.width,Q.height,!1),n.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function(k){o=k,n.isPresenting===!0&&console.warn("THREE.WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function(k){s=k,n.isPresenting===!0&&console.warn("THREE.WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return g||r},this.setReferenceSpace=function(k){g=k},this.getBaseLayer=function(){return h!==null?h:f},this.getBinding=function(){return u},this.getFrame=function(){return d},this.getSession=function(){return A},this.setSession=async function(k){if(A=k,A!==null){if(l=e.getRenderTarget(),A.addEventListener("select",P),A.addEventListener("selectstart",P),A.addEventListener("selectend",P),A.addEventListener("squeeze",P),A.addEventListener("squeezestart",P),A.addEventListener("squeezeend",P),A.addEventListener("end",W),A.addEventListener("inputsourceschange",z),B.xrCompatible!==!0&&await t.makeXRCompatible(),F=e.getPixelRatio(),e.getSize(Q),typeof XRWebGLBinding<"u"&&"createProjectionLayer"in XRWebGLBinding.prototype){let fe=null,oe=null,we=null;B.depth&&(we=B.stencil?t.DEPTH24_STENCIL8:t.DEPTH_COMPONENT24,fe=B.stencil?1027:1026,oe=B.stencil?1020:1014);const Ke={colorFormat:t.RGBA8,depthFormat:we,scaleFactor:o};u=new XRWebGLBinding(A,t),h=u.createProjectionLayer(Ke),A.updateRenderState({layers:[h]}),e.setPixelRatio(1),e.setSize(h.textureWidth,h.textureHeight,!1),S=new fn(h.textureWidth,h.textureHeight,{format:1023,type:1009,depthTexture:new lr(h.textureWidth,h.textureHeight,oe,void 0,void 0,void 0,void 0,void 0,void 0,fe),stencilBuffer:B.stencil,colorSpace:e.outputColorSpace,samples:B.antialias?4:0,resolveDepthBuffer:h.ignoreDepthValues===!1,resolveStencilBuffer:h.ignoreDepthValues===!1})}else{const fe={antialias:B.antialias,alpha:!0,depth:B.depth,stencil:B.stencil,framebufferScaleFactor:o};f=new XRWebGLLayer(A,t,fe),A.updateRenderState({baseLayer:f}),e.setPixelRatio(1),e.setSize(f.framebufferWidth,f.framebufferHeight,!1),S=new fn(f.framebufferWidth,f.framebufferHeight,{format:1023,type:1009,colorSpace:e.outputColorSpace,stencilBuffer:B.stencil,resolveDepthBuffer:f.ignoreDepthValues===!1,resolveStencilBuffer:f.ignoreDepthValues===!1})}S.isXRRenderTarget=!0,this.setFoveation(a),g=null,r=await A.requestReferenceSpace(s),ze.setContext(A),ze.start(),n.isPresenting=!0,n.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(A!==null)return A.environmentBlendMode},this.getDepthTexture=function(){return I.getDepthTexture()};function z(k){for(let ee=0;ee<k.removed.length;ee++){const fe=k.removed[ee],oe=m.indexOf(fe);oe>=0&&(m[oe]=null,M[oe].disconnect(fe))}for(let ee=0;ee<k.added.length;ee++){const fe=k.added[ee];let oe=m.indexOf(fe);if(oe===-1){for(let Ke=0;Ke<M.length;Ke++)if(Ke>=m.length){m.push(fe),oe=Ke;break}else if(m[Ke]===null){m[Ke]=fe,oe=Ke;break}if(oe===-1)break}const we=M[oe];we&&we.connect(fe)}}const K=new R,$=new R;function N(k,ee,fe){K.setFromMatrixPosition(ee.matrixWorld),$.setFromMatrixPosition(fe.matrixWorld);const oe=K.distanceTo($),we=ee.projectionMatrix.elements,Ke=fe.projectionMatrix.elements,_e=we[14]/(we[10]-1),ot=we[14]/(we[10]+1),et=(we[9]+1)/we[5],Ue=(we[9]-1)/we[5],x=(we[8]-1)/we[0],St=(Ke[8]+1)/Ke[0],be=_e*x,Le=_e*St,me=oe/(-x+St),je=me*-x;if(ee.matrixWorld.decompose(k.position,k.quaternion,k.scale),k.translateX(je),k.translateZ(me),k.matrixWorld.compose(k.position,k.quaternion,k.scale),k.matrixWorldInverse.copy(k.matrixWorld).invert(),we[10]===-1)k.projectionMatrix.copy(ee.projectionMatrix),k.projectionMatrixInverse.copy(ee.projectionMatrixInverse);else{const pe=_e+me,_=ot+me,p=be-je,U=Le+(oe-je),J=et*ot/_*pe,q=Ue*ot/_*pe;k.projectionMatrix.makePerspective(p,U,J,q,pe,_),k.projectionMatrixInverse.copy(k.projectionMatrix).invert()}}function Ae(k,ee){ee===null?k.matrixWorld.copy(k.matrix):k.matrixWorld.multiplyMatrices(ee.matrixWorld,k.matrix),k.matrixWorldInverse.copy(k.matrixWorld).invert()}this.updateCamera=function(k){if(A===null)return;let ee=k.near,fe=k.far;I.texture!==null&&(I.depthNear>0&&(ee=I.depthNear),I.depthFar>0&&(fe=I.depthFar)),C.near=y.near=D.near=ee,C.far=y.far=D.far=fe,(v!==C.near||H!==C.far)&&(A.updateRenderState({depthNear:C.near,depthFar:C.far}),v=C.near,H=C.far),D.layers.mask=k.layers.mask|2,y.layers.mask=k.layers.mask|4,C.layers.mask=D.layers.mask|y.layers.mask;const oe=k.parent,we=C.cameras;Ae(C,oe);for(let Ke=0;Ke<we.length;Ke++)Ae(we[Ke],oe);we.length===2?N(C,D,y):C.projectionMatrix.copy(D.projectionMatrix),ce(k,C,oe)};function ce(k,ee,fe){fe===null?k.matrix.copy(ee.matrixWorld):(k.matrix.copy(fe.matrixWorld),k.matrix.invert(),k.matrix.multiply(ee.matrixWorld)),k.matrix.decompose(k.position,k.quaternion,k.scale),k.updateMatrixWorld(!0),k.projectionMatrix.copy(ee.projectionMatrix),k.projectionMatrixInverse.copy(ee.projectionMatrixInverse),k.isPerspectiveCamera&&(k.fov=oi*2*Math.atan(1/k.projectionMatrix.elements[5]),k.zoom=1)}this.getCamera=function(){return C},this.getFoveation=function(){if(!(h===null&&f===null))return a},this.setFoveation=function(k){a=k,h!==null&&(h.fixedFoveation=k),f!==null&&f.fixedFoveation!==void 0&&(f.fixedFoveation=k)},this.hasDepthSensing=function(){return I.texture!==null},this.getDepthSensingMesh=function(){return I.getMesh(C)};let Ce=null;function Qe(k,ee){if(c=ee.getViewerPose(g||r),d=ee,c!==null){const fe=c.views;f!==null&&(e.setRenderTargetFramebuffer(S,f.framebuffer),e.setRenderTarget(S));let oe=!1;fe.length!==C.cameras.length&&(C.cameras.length=0,oe=!0);for(let _e=0;_e<fe.length;_e++){const ot=fe[_e];let et=null;if(f!==null)et=f.getViewport(ot);else{const x=u.getViewSubImage(h,ot);et=x.viewport,_e===0&&(e.setRenderTargetTextures(S,x.colorTexture,h.ignoreDepthValues?void 0:x.depthStencilTexture),e.setRenderTarget(S))}let Ue=w[_e];Ue===void 0&&(Ue=new Rt,Ue.layers.enable(_e),Ue.viewport=new At,w[_e]=Ue),Ue.matrix.fromArray(ot.transform.matrix),Ue.matrix.decompose(Ue.position,Ue.quaternion,Ue.scale),Ue.projectionMatrix.fromArray(ot.projectionMatrix),Ue.projectionMatrixInverse.copy(Ue.projectionMatrix).invert(),Ue.viewport.set(et.x,et.y,et.width,et.height),_e===0&&(C.matrix.copy(Ue.matrix),C.matrix.decompose(C.position,C.quaternion,C.scale)),oe===!0&&C.cameras.push(Ue)}const we=A.enabledFeatures;if(we&&we.includes("depth-sensing")&&A.depthUsage=="gpu-optimized"&&u){const _e=u.getDepthInformation(fe[0]);_e&&_e.isValid&&_e.texture&&I.init(e,_e,A.renderState)}}for(let fe=0;fe<M.length;fe++){const oe=m[fe],we=M[fe];oe!==null&&we!==void 0&&we.update(oe,ee,g||r)}Ce&&Ce(k,ee),ee.detectedPlanes&&n.dispatchEvent({type:"planesdetected",data:ee}),d=null}const ze=new Ir;ze.setAnimationLoop(Qe),this.setAnimationLoop=function(k){Ce=k},this.dispose=function(){}}}const cn=new Pt,Uh=new qe;function bh(i,e){function t(B,l){B.matrixAutoUpdate===!0&&B.updateMatrix(),l.value.copy(B.matrix)}function n(B,l){l.color.getRGB(B.fogColor.value,sr(i)),l.isFog?(B.fogNear.value=l.near,B.fogFar.value=l.far):l.isFogExp2&&(B.fogDensity.value=l.density)}function A(B,l,S,M,m){l.isMeshBasicMaterial||l.isMeshLambertMaterial?o(B,l):l.isMeshToonMaterial?(o(B,l),u(B,l)):l.isMeshPhongMaterial?(o(B,l),c(B,l)):l.isMeshStandardMaterial?(o(B,l),h(B,l),l.isMeshPhysicalMaterial&&f(B,l,m)):l.isMeshMatcapMaterial?(o(B,l),d(B,l)):l.isMeshDepthMaterial?o(B,l):l.isMeshDistanceMaterial?(o(B,l),I(B,l)):l.isMeshNormalMaterial?o(B,l):l.isLineBasicMaterial?(r(B,l),l.isLineDashedMaterial&&s(B,l)):l.isPointsMaterial?a(B,l,S,M):l.isSpriteMaterial?g(B,l):l.isShadowMaterial?(B.color.value.copy(l.color),B.opacity.value=l.opacity):l.isShaderMaterial&&(l.uniformsNeedUpdate=!1)}function o(B,l){B.opacity.value=l.opacity,l.color&&B.diffuse.value.copy(l.color),l.emissive&&B.emissive.value.copy(l.emissive).multiplyScalar(l.emissiveIntensity),l.map&&(B.map.value=l.map,t(l.map,B.mapTransform)),l.alphaMap&&(B.alphaMap.value=l.alphaMap,t(l.alphaMap,B.alphaMapTransform)),l.bumpMap&&(B.bumpMap.value=l.bumpMap,t(l.bumpMap,B.bumpMapTransform),B.bumpScale.value=l.bumpScale,l.side===1&&(B.bumpScale.value*=-1)),l.normalMap&&(B.normalMap.value=l.normalMap,t(l.normalMap,B.normalMapTransform),B.normalScale.value.copy(l.normalScale),l.side===1&&B.normalScale.value.negate()),l.displacementMap&&(B.displacementMap.value=l.displacementMap,t(l.displacementMap,B.displacementMapTransform),B.displacementScale.value=l.displacementScale,B.displacementBias.value=l.displacementBias),l.emissiveMap&&(B.emissiveMap.value=l.emissiveMap,t(l.emissiveMap,B.emissiveMapTransform)),l.specularMap&&(B.specularMap.value=l.specularMap,t(l.specularMap,B.specularMapTransform)),l.alphaTest>0&&(B.alphaTest.value=l.alphaTest);const S=e.get(l),M=S.envMap,m=S.envMapRotation;M&&(B.envMap.value=M,cn.copy(m),cn.x*=-1,cn.y*=-1,cn.z*=-1,M.isCubeTexture&&M.isRenderTargetTexture===!1&&(cn.y*=-1,cn.z*=-1),B.envMapRotation.value.setFromMatrix4(Uh.makeRotationFromEuler(cn)),B.flipEnvMap.value=M.isCubeTexture&&M.isRenderTargetTexture===!1?-1:1,B.reflectivity.value=l.reflectivity,B.ior.value=l.ior,B.refractionRatio.value=l.refractionRatio),l.lightMap&&(B.lightMap.value=l.lightMap,B.lightMapIntensity.value=l.lightMapIntensity,t(l.lightMap,B.lightMapTransform)),l.aoMap&&(B.aoMap.value=l.aoMap,B.aoMapIntensity.value=l.aoMapIntensity,t(l.aoMap,B.aoMapTransform))}function r(B,l){B.diffuse.value.copy(l.color),B.opacity.value=l.opacity,l.map&&(B.map.value=l.map,t(l.map,B.mapTransform))}function s(B,l){B.dashSize.value=l.dashSize,B.totalSize.value=l.dashSize+l.gapSize,B.scale.value=l.scale}function a(B,l,S,M){B.diffuse.value.copy(l.color),B.opacity.value=l.opacity,B.size.value=l.size*S,B.scale.value=M*.5,l.map&&(B.map.value=l.map,t(l.map,B.uvTransform)),l.alphaMap&&(B.alphaMap.value=l.alphaMap,t(l.alphaMap,B.alphaMapTransform)),l.alphaTest>0&&(B.alphaTest.value=l.alphaTest)}function g(B,l){B.diffuse.value.copy(l.color),B.opacity.value=l.opacity,B.rotation.value=l.rotation,l.map&&(B.map.value=l.map,t(l.map,B.mapTransform)),l.alphaMap&&(B.alphaMap.value=l.alphaMap,t(l.alphaMap,B.alphaMapTransform)),l.alphaTest>0&&(B.alphaTest.value=l.alphaTest)}function c(B,l){B.specular.value.copy(l.specular),B.shininess.value=Math.max(l.shininess,1e-4)}function u(B,l){l.gradientMap&&(B.gradientMap.value=l.gradientMap)}function h(B,l){B.metalness.value=l.metalness,l.metalnessMap&&(B.metalnessMap.value=l.metalnessMap,t(l.metalnessMap,B.metalnessMapTransform)),B.roughness.value=l.roughness,l.roughnessMap&&(B.roughnessMap.value=l.roughnessMap,t(l.roughnessMap,B.roughnessMapTransform)),l.envMap&&(B.envMapIntensity.value=l.envMapIntensity)}function f(B,l,S){B.ior.value=l.ior,l.sheen>0&&(B.sheenColor.value.copy(l.sheenColor).multiplyScalar(l.sheen),B.sheenRoughness.value=l.sheenRoughness,l.sheenColorMap&&(B.sheenColorMap.value=l.sheenColorMap,t(l.sheenColorMap,B.sheenColorMapTransform)),l.sheenRoughnessMap&&(B.sheenRoughnessMap.value=l.sheenRoughnessMap,t(l.sheenRoughnessMap,B.sheenRoughnessMapTransform))),l.clearcoat>0&&(B.clearcoat.value=l.clearcoat,B.clearcoatRoughness.value=l.clearcoatRoughness,l.clearcoatMap&&(B.clearcoatMap.value=l.clearcoatMap,t(l.clearcoatMap,B.clearcoatMapTransform)),l.clearcoatRoughnessMap&&(B.clearcoatRoughnessMap.value=l.clearcoatRoughnessMap,t(l.clearcoatRoughnessMap,B.clearcoatRoughnessMapTransform)),l.clearcoatNormalMap&&(B.clearcoatNormalMap.value=l.clearcoatNormalMap,t(l.clearcoatNormalMap,B.clearcoatNormalMapTransform),B.clearcoatNormalScale.value.copy(l.clearcoatNormalScale),l.side===1&&B.clearcoatNormalScale.value.negate())),l.dispersion>0&&(B.dispersion.value=l.dispersion),l.iridescence>0&&(B.iridescence.value=l.iridescence,B.iridescenceIOR.value=l.iridescenceIOR,B.iridescenceThicknessMinimum.value=l.iridescenceThicknessRange[0],B.iridescenceThicknessMaximum.value=l.iridescenceThicknessRange[1],l.iridescenceMap&&(B.iridescenceMap.value=l.iridescenceMap,t(l.iridescenceMap,B.iridescenceMapTransform)),l.iridescenceThicknessMap&&(B.iridescenceThicknessMap.value=l.iridescenceThicknessMap,t(l.iridescenceThicknessMap,B.iridescenceThicknessMapTransform))),l.transmission>0&&(B.transmission.value=l.transmission,B.transmissionSamplerMap.value=S.texture,B.transmissionSamplerSize.value.set(S.width,S.height),l.transmissionMap&&(B.transmissionMap.value=l.transmissionMap,t(l.transmissionMap,B.transmissionMapTransform)),B.thickness.value=l.thickness,l.thicknessMap&&(B.thicknessMap.value=l.thicknessMap,t(l.thicknessMap,B.thicknessMapTransform)),B.attenuationDistance.value=l.attenuationDistance,B.attenuationColor.value.copy(l.attenuationColor)),l.anisotropy>0&&(B.anisotropyVector.value.set(l.anisotropy*Math.cos(l.anisotropyRotation),l.anisotropy*Math.sin(l.anisotropyRotation)),l.anisotropyMap&&(B.anisotropyMap.value=l.anisotropyMap,t(l.anisotropyMap,B.anisotropyMapTransform))),B.specularIntensity.value=l.specularIntensity,B.specularColor.value.copy(l.specularColor),l.specularColorMap&&(B.specularColorMap.value=l.specularColorMap,t(l.specularColorMap,B.specularColorMapTransform)),l.specularIntensityMap&&(B.specularIntensityMap.value=l.specularIntensityMap,t(l.specularIntensityMap,B.specularIntensityMapTransform))}function d(B,l){l.matcap&&(B.matcap.value=l.matcap)}function I(B,l){const S=e.get(l).light;B.referencePosition.value.setFromMatrixPosition(S.matrixWorld),B.nearDistance.value=S.shadow.camera.near,B.farDistance.value=S.shadow.camera.far}return{refreshFogUniforms:n,refreshMaterialUniforms:A}}function Lh(i,e,t,n){let A={},o={},r=[];const s=i.getParameter(i.MAX_UNIFORM_BUFFER_BINDINGS);function a(S,M){const m=M.program;n.uniformBlockBinding(S,m)}function g(S,M){let m=A[S.id];m===void 0&&(d(S),m=c(S),A[S.id]=m,S.addEventListener("dispose",B));const Q=M.program;n.updateUBOMapping(S,Q);const F=e.render.frame;o[S.id]!==F&&(h(S),o[S.id]=F)}function c(S){const M=u();S.__bindingPointIndex=M;const m=i.createBuffer(),Q=S.__size,F=S.usage;return i.bindBuffer(i.UNIFORM_BUFFER,m),i.bufferData(i.UNIFORM_BUFFER,Q,F),i.bindBuffer(i.UNIFORM_BUFFER,null),i.bindBufferBase(i.UNIFORM_BUFFER,M,m),m}function u(){for(let S=0;S<s;S++)if(r.indexOf(S)===-1)return r.push(S),S;return console.error("THREE.WebGLRenderer: Maximum number of simultaneously usable uniforms groups reached."),0}function h(S){const M=A[S.id],m=S.uniforms,Q=S.__cache;i.bindBuffer(i.UNIFORM_BUFFER,M);for(let F=0,D=m.length;F<D;F++){const y=Array.isArray(m[F])?m[F]:[m[F]];for(let w=0,C=y.length;w<C;w++){const v=y[w];if(f(v,F,w,Q)===!0){const H=v.__offset,P=Array.isArray(v.value)?v.value:[v.value];let W=0;for(let z=0;z<P.length;z++){const K=P[z],$=I(K);typeof K=="number"||typeof K=="boolean"?(v.__data[0]=K,i.bufferSubData(i.UNIFORM_BUFFER,H+W,v.__data)):K.isMatrix3?(v.__data[0]=K.elements[0],v.__data[1]=K.elements[1],v.__data[2]=K.elements[2],v.__data[3]=0,v.__data[4]=K.elements[3],v.__data[5]=K.elements[4],v.__data[6]=K.elements[5],v.__data[7]=0,v.__data[8]=K.elements[6],v.__data[9]=K.elements[7],v.__data[10]=K.elements[8],v.__data[11]=0):(K.toArray(v.__data,W),W+=$.storage/Float32Array.BYTES_PER_ELEMENT)}i.bufferSubData(i.UNIFORM_BUFFER,H,v.__data)}}}i.bindBuffer(i.UNIFORM_BUFFER,null)}function f(S,M,m,Q){const F=S.value,D=M+"_"+m;if(Q[D]===void 0)return typeof F=="number"||typeof F=="boolean"?Q[D]=F:Q[D]=F.clone(),!0;{const y=Q[D];if(typeof F=="number"||typeof F=="boolean"){if(y!==F)return Q[D]=F,!0}else if(y.equals(F)===!1)return y.copy(F),!0}return!1}function d(S){const M=S.uniforms;let m=0;const Q=16;for(let D=0,y=M.length;D<y;D++){const w=Array.isArray(M[D])?M[D]:[M[D]];for(let C=0,v=w.length;C<v;C++){const H=w[C],P=Array.isArray(H.value)?H.value:[H.value];for(let W=0,z=P.length;W<z;W++){const K=P[W],$=I(K),N=m%Q,Ae=N%$.boundary,ce=N+Ae;m+=Ae,ce!==0&&Q-ce<$.storage&&(m+=Q-ce),H.__data=new Float32Array($.storage/Float32Array.BYTES_PER_ELEMENT),H.__offset=m,m+=$.storage}}}const F=m%Q;return F>0&&(m+=Q-F),S.__size=m,S.__cache={},this}function I(S){const M={boundary:0,storage:0};return typeof S=="number"||typeof S=="boolean"?(M.boundary=4,M.storage=4):S.isVector2?(M.boundary=8,M.storage=8):S.isVector3||S.isColor?(M.boundary=16,M.storage=12):S.isVector4?(M.boundary=16,M.storage=16):S.isMatrix3?(M.boundary=48,M.storage=48):S.isMatrix4?(M.boundary=64,M.storage=64):S.isTexture?console.warn("THREE.WebGLRenderer: Texture samplers can not be part of an uniforms group."):console.warn("THREE.WebGLRenderer: Unsupported uniform value type.",S),M}function B(S){const M=S.target;M.removeEventListener("dispose",B);const m=r.indexOf(M.__bindingPointIndex);r.splice(m,1),i.deleteBuffer(A[M.id]),delete A[M.id],delete o[M.id]}function l(){for(const S in A)i.deleteBuffer(A[S]);r=[],A={},o={}}return{bind:a,update:g,dispose:l}}class iu{constructor(e={}){const{canvas:t=ts(),context:n=null,depth:A=!0,stencil:o=!1,alpha:r=!1,antialias:s=!1,premultipliedAlpha:a=!0,preserveDrawingBuffer:g=!1,powerPreference:c="default",failIfMajorPerformanceCaveat:u=!1,reverseDepthBuffer:h=!1}=e;this.isWebGLRenderer=!0;let f;if(n!==null){if(typeof WebGLRenderingContext<"u"&&n instanceof WebGLRenderingContext)throw new Error("THREE.WebGLRenderer: WebGL 1 is not supported since r163.");f=n.getContextAttributes().alpha}else f=r;const d=new Uint32Array(4),I=new Int32Array(4);let B=null,l=null;const S=[],M=[];this.domElement=t,this.debug={checkShaderErrors:!0,onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this._outputColorSpace=vt,this.toneMapping=0,this.toneMappingExposure=1;const m=this;let Q=!1,F=0,D=0,y=null,w=-1,C=null;const v=new At,H=new At;let P=null;const W=new Ye(0);let z=0,K=t.width,$=t.height,N=1,Ae=null,ce=null;const Ce=new At(0,0,K,$),Qe=new At(0,0,K,$);let ze=!1;const k=new PA;let ee=!1,fe=!1;this.transmissionResolutionScale=1;const oe=new qe,we=new qe,Ke=new R,_e=new At,ot={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0};let et=!1;function Ue(){return y===null?N:1}let x=n;function St(E,G){return t.getContext(E,G)}try{const E={alpha:!0,depth:A,stencil:o,antialias:s,premultipliedAlpha:a,preserveDrawingBuffer:g,powerPreference:c,failIfMajorPerformanceCaveat:u};if("setAttribute"in t&&t.setAttribute("data-engine","three.js r174"),t.addEventListener("webglcontextlost",X,!1),t.addEventListener("webglcontextrestored",ae,!1),t.addEventListener("webglcontextcreationerror",se,!1),x===null){const G="webgl2";if(x=St(G,E),x===null)throw St(G)?new Error("Error creating WebGL context with your selected attributes."):new Error("Error creating WebGL context.")}}catch(E){throw console.error("THREE.WebGLRenderer: "+E.message),E}let be,Le,me,je,pe,_,p,U,J,q,V,de,re,le,He,j,he,Me,Se,ue,Pe,ye,Ze,T;function ne(){be=new zc(x),be.init(),ye=new Th(x,be),Le=new Nc(x,be,e,ye),me=new vh(x,be),Le.reverseDepthBuffer&&h&&me.buffers.depth.setReversed(!0),je=new jc(x),pe=new dh,_=new yh(x,be,me,pe,Le,ye,je),p=new Kc(m),U=new Xc(m),J=new Aa(x),Ze=new Hc(x,J),q=new qc(x,J,je,Ze),V=new el(x,q,J,je),Se=new $c(x,Le,_),j=new Wc(pe),de=new fh(m,p,U,be,Le,Ze,j),re=new bh(m,pe),le=new Ch,He=new _h(be),Me=new Pc(m,p,U,me,V,f,a),he=new Dh(m,V,Le),T=new Lh(x,je,Le,me),ue=new Oc(x,be,je),Pe=new Zc(x,be,je),je.programs=de.programs,m.capabilities=Le,m.extensions=be,m.properties=pe,m.renderLists=le,m.shadowMap=he,m.state=me,m.info=je}ne();const O=new Rh(m,x);this.xr=O,this.getContext=function(){return x},this.getContextAttributes=function(){return x.getContextAttributes()},this.forceContextLoss=function(){const E=be.get("WEBGL_lose_context");E&&E.loseContext()},this.forceContextRestore=function(){const E=be.get("WEBGL_lose_context");E&&E.restoreContext()},this.getPixelRatio=function(){return N},this.setPixelRatio=function(E){E!==void 0&&(N=E,this.setSize(K,$,!1))},this.getSize=function(E){return E.set(K,$)},this.setSize=function(E,G,b=!0){if(O.isPresenting){console.warn("THREE.WebGLRenderer: Can't change size while VR device is presenting.");return}K=E,$=G,t.width=Math.floor(E*N),t.height=Math.floor(G*N),b===!0&&(t.style.width=E+"px",t.style.height=G+"px"),this.setViewport(0,0,E,G)},this.getDrawingBufferSize=function(E){return E.set(K*N,$*N).floor()},this.setDrawingBufferSize=function(E,G,b){K=E,$=G,N=b,t.width=Math.floor(E*b),t.height=Math.floor(G*b),this.setViewport(0,0,E,G)},this.getCurrentViewport=function(E){return E.copy(v)},this.getViewport=function(E){return E.copy(Ce)},this.setViewport=function(E,G,b,L){E.isVector4?Ce.set(E.x,E.y,E.z,E.w):Ce.set(E,G,b,L),me.viewport(v.copy(Ce).multiplyScalar(N).round())},this.getScissor=function(E){return E.copy(Qe)},this.setScissor=function(E,G,b,L){E.isVector4?Qe.set(E.x,E.y,E.z,E.w):Qe.set(E,G,b,L),me.scissor(H.copy(Qe).multiplyScalar(N).round())},this.getScissorTest=function(){return ze},this.setScissorTest=function(E){me.setScissorTest(ze=E)},this.setOpaqueSort=function(E){Ae=E},this.setTransparentSort=function(E){ce=E},this.getClearColor=function(E){return E.copy(Me.getClearColor())},this.setClearColor=function(){Me.setClearColor(...arguments)},this.getClearAlpha=function(){return Me.getClearAlpha()},this.setClearAlpha=function(){Me.setClearAlpha(...arguments)},this.clear=function(E=!0,G=!0,b=!0){let L=0;if(E){let Y=!1;if(y!==null){const Z=y.texture.format;Y=Z===1033||Z===1031||Z===1029}if(Y){const Z=y.texture.type,ie=Z===1009||Z===1014||Z===1012||Z===1020||Z===1017||Z===1018,ge=Me.getClearColor(),Be=Me.getClearAlpha(),Fe=ge.r,De=ge.g,Ee=ge.b;ie?(d[0]=Fe,d[1]=De,d[2]=Ee,d[3]=Be,x.clearBufferuiv(x.COLOR,0,d)):(I[0]=Fe,I[1]=De,I[2]=Ee,I[3]=Be,x.clearBufferiv(x.COLOR,0,I))}else L|=x.COLOR_BUFFER_BIT}G&&(L|=x.DEPTH_BUFFER_BIT),b&&(L|=x.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),x.clear(L)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.dispose=function(){t.removeEventListener("webglcontextlost",X,!1),t.removeEventListener("webglcontextrestored",ae,!1),t.removeEventListener("webglcontextcreationerror",se,!1),Me.dispose(),le.dispose(),He.dispose(),pe.dispose(),p.dispose(),U.dispose(),V.dispose(),Ze.dispose(),T.dispose(),de.dispose(),O.dispose(),O.removeEventListener("sessionstart",NA),O.removeEventListener("sessionend",WA),nn.stop()};function X(E){E.preventDefault(),console.log("THREE.WebGLRenderer: Context Lost."),Q=!0}function ae(){console.log("THREE.WebGLRenderer: Context Restored."),Q=!1;const E=je.autoReset,G=he.enabled,b=he.autoUpdate,L=he.needsUpdate,Y=he.type;ne(),je.autoReset=E,he.enabled=G,he.autoUpdate=b,he.needsUpdate=L,he.type=Y}function se(E){console.error("THREE.WebGLRenderer: A WebGL context could not be created. Reason: ",E.statusMessage)}function xe(E){const G=E.target;G.removeEventListener("dispose",xe),nt(G)}function nt(E){ut(E),pe.remove(E)}function ut(E){const G=pe.get(E).programs;G!==void 0&&(G.forEach(function(b){de.releaseProgram(b)}),E.isShaderMaterial&&de.releaseShaderCache(E))}this.renderBufferDirect=function(E,G,b,L,Y,Z){G===null&&(G=ot);const ie=Y.isMesh&&Y.matrixWorld.determinant()<0,ge=Gr(E,G,b,L,Y);me.setMaterial(L,ie);let Be=b.index,Fe=1;if(L.wireframe===!0){if(Be=q.getWireframeAttribute(b),Be===void 0)return;Fe=2}const De=b.drawRange,Ee=b.attributes.position;let Oe=De.start*Fe,Ve=(De.start+De.count)*Fe;Z!==null&&(Oe=Math.max(Oe,Z.start*Fe),Ve=Math.min(Ve,(Z.start+Z.count)*Fe)),Be!==null?(Oe=Math.max(Oe,0),Ve=Math.min(Ve,Be.count)):Ee!=null&&(Oe=Math.max(Oe,0),Ve=Math.min(Ve,Ee.count));const rt=Ve-Oe;if(rt<0||rt===1/0)return;Ze.setup(Y,L,ge,b,Be);let it,Ne=ue;if(Be!==null&&(it=J.get(Be),Ne=Pe,Ne.setIndex(it)),Y.isMesh)L.wireframe===!0?(me.setLineWidth(L.wireframeLinewidth*Ue()),Ne.setMode(x.LINES)):Ne.setMode(x.TRIANGLES);else if(Y.isLine){let Ie=L.linewidth;Ie===void 0&&(Ie=1),me.setLineWidth(Ie*Ue()),Y.isLineSegments?Ne.setMode(x.LINES):Y.isLineLoop?Ne.setMode(x.LINE_LOOP):Ne.setMode(x.LINE_STRIP)}else Y.isPoints?Ne.setMode(x.POINTS):Y.isSprite&&Ne.setMode(x.TRIANGLES);if(Y.isBatchedMesh)if(Y._multiDrawInstances!==null)ln("THREE.WebGLRenderer: renderMultiDrawInstances has been deprecated and will be removed in r184. Append to renderMultiDraw arguments and use indirection."),Ne.renderMultiDrawInstances(Y._multiDrawStarts,Y._multiDrawCounts,Y._multiDrawCount,Y._multiDrawInstances);else if(be.get("WEBGL_multi_draw"))Ne.renderMultiDraw(Y._multiDrawStarts,Y._multiDrawCounts,Y._multiDrawCount);else{const Ie=Y._multiDrawStarts,ht=Y._multiDrawCounts,ke=Y._multiDrawCount,Tt=Be?J.get(Be).bytesPerElement:1,mn=pe.get(L).currentProgram.getUniforms();for(let wt=0;wt<ke;wt++)mn.setValue(x,"_gl_DrawID",wt),Ne.render(Ie[wt]/Tt,ht[wt])}else if(Y.isInstancedMesh)Ne.renderInstances(Oe,rt,Y.count);else if(b.isInstancedBufferGeometry){const Ie=b._maxInstanceCount!==void 0?b._maxInstanceCount:1/0,ht=Math.min(b.instanceCount,Ie);Ne.renderInstances(Oe,rt,ht)}else Ne.render(Oe,rt)};function Je(E,G,b){E.transparent===!0&&E.side===2&&E.forceSinglePass===!1?(E.side=1,E.needsUpdate=!0,ui(E,G,b),E.side=0,E.needsUpdate=!0,ui(E,G,b),E.side=2):ui(E,G,b)}this.compile=function(E,G,b=null){b===null&&(b=E),l=He.get(b),l.init(G),M.push(l),b.traverseVisible(function(Y){Y.isLight&&Y.layers.test(G.layers)&&(l.pushLight(Y),Y.castShadow&&l.pushShadow(Y))}),E!==b&&E.traverseVisible(function(Y){Y.isLight&&Y.layers.test(G.layers)&&(l.pushLight(Y),Y.castShadow&&l.pushShadow(Y))}),l.setupLights();const L=new Set;return E.traverse(function(Y){if(!(Y.isMesh||Y.isPoints||Y.isLine||Y.isSprite))return;const Z=Y.material;if(Z)if(Array.isArray(Z))for(let ie=0;ie<Z.length;ie++){const ge=Z[ie];Je(ge,b,Y),L.add(ge)}else Je(Z,b,Y),L.add(Z)}),l=M.pop(),L},this.compileAsync=function(E,G,b=null){const L=this.compile(E,G,b);return new Promise(Y=>{function Z(){if(L.forEach(function(ie){pe.get(ie).currentProgram.isReady()&&L.delete(ie)}),L.size===0){Y(E);return}setTimeout(Z,10)}be.get("KHR_parallel_shader_compile")!==null?Z():setTimeout(Z,10)})};let yt=null;function Nt(E){yt&&yt(E)}function NA(){nn.stop()}function WA(){nn.start()}const nn=new Ir;nn.setAnimationLoop(Nt),typeof self<"u"&&nn.setContext(self),this.setAnimationLoop=function(E){yt=E,O.setAnimationLoop(E),E===null?nn.stop():nn.start()},O.addEventListener("sessionstart",NA),O.addEventListener("sessionend",WA),this.render=function(E,G){if(G!==void 0&&G.isCamera!==!0){console.error("THREE.WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(Q===!0)return;if(E.matrixWorldAutoUpdate===!0&&E.updateMatrixWorld(),G.parent===null&&G.matrixWorldAutoUpdate===!0&&G.updateMatrixWorld(),O.enabled===!0&&O.isPresenting===!0&&(O.cameraAutoUpdate===!0&&O.updateCamera(G),G=O.getCamera()),E.isScene===!0&&E.onBeforeRender(m,E,G,y),l=He.get(E,M.length),l.init(G),M.push(l),we.multiplyMatrices(G.projectionMatrix,G.matrixWorldInverse),k.setFromProjectionMatrix(we),fe=this.localClippingEnabled,ee=j.init(this.clippingPlanes,fe),B=le.get(E,S.length),B.init(),S.push(B),O.enabled===!0&&O.isPresenting===!0){const Z=m.xr.getDepthSensingMesh();Z!==null&&Zi(Z,G,-1/0,m.sortObjects)}Zi(E,G,0,m.sortObjects),B.finish(),m.sortObjects===!0&&B.sort(Ae,ce),et=O.enabled===!1||O.isPresenting===!1||O.hasDepthSensing()===!1,et&&Me.addToRenderList(B,E),this.info.render.frame++,ee===!0&&j.beginShadows();const b=l.state.shadowsArray;he.render(b,E,G),ee===!0&&j.endShadows(),this.info.autoReset===!0&&this.info.reset();const L=B.opaque,Y=B.transmissive;if(l.setupLights(),G.isArrayCamera){const Z=G.cameras;if(Y.length>0)for(let ie=0,ge=Z.length;ie<ge;ie++){const Be=Z[ie];VA(L,Y,E,Be)}et&&Me.render(E);for(let ie=0,ge=Z.length;ie<ge;ie++){const Be=Z[ie];KA(B,E,Be,Be.viewport)}}else Y.length>0&&VA(L,Y,E,G),et&&Me.render(E),KA(B,E,G);y!==null&&D===0&&(_.updateMultisampleRenderTarget(y),_.updateRenderTargetMipmap(y)),E.isScene===!0&&E.onAfterRender(m,E,G),Ze.resetDefaultState(),w=-1,C=null,M.pop(),M.length>0?(l=M[M.length-1],ee===!0&&j.setGlobalState(m.clippingPlanes,l.state.camera)):l=null,S.pop(),S.length>0?B=S[S.length-1]:B=null};function Zi(E,G,b,L){if(E.visible===!1)return;if(E.layers.test(G.layers)){if(E.isGroup)b=E.renderOrder;else if(E.isLOD)E.autoUpdate===!0&&E.update(G);else if(E.isLight)l.pushLight(E),E.castShadow&&l.pushShadow(E);else if(E.isSprite){if(!E.frustumCulled||k.intersectsSprite(E)){L&&_e.setFromMatrixPosition(E.matrixWorld).applyMatrix4(we);const ie=V.update(E),ge=E.material;ge.visible&&B.push(E,ie,ge,b,_e.z,null)}}else if((E.isMesh||E.isLine||E.isPoints)&&(!E.frustumCulled||k.intersectsObject(E))){const ie=V.update(E),ge=E.material;if(L&&(E.boundingSphere!==void 0?(E.boundingSphere===null&&E.computeBoundingSphere(),_e.copy(E.boundingSphere.center)):(ie.boundingSphere===null&&ie.computeBoundingSphere(),_e.copy(ie.boundingSphere.center)),_e.applyMatrix4(E.matrixWorld).applyMatrix4(we)),Array.isArray(ge)){const Be=ie.groups;for(let Fe=0,De=Be.length;Fe<De;Fe++){const Ee=Be[Fe],Oe=ge[Ee.materialIndex];Oe&&Oe.visible&&B.push(E,ie,Oe,b,_e.z,Ee)}}else ge.visible&&B.push(E,ie,ge,b,_e.z,null)}}const Z=E.children;for(let ie=0,ge=Z.length;ie<ge;ie++)Zi(Z[ie],G,b,L)}function KA(E,G,b,L){const Y=E.opaque,Z=E.transmissive,ie=E.transparent;l.setupLightsView(b),ee===!0&&j.setGlobalState(m.clippingPlanes,b),L&&me.viewport(v.copy(L)),Y.length>0&&hi(Y,G,b),Z.length>0&&hi(Z,G,b),ie.length>0&&hi(ie,G,b),me.buffers.depth.setTest(!0),me.buffers.depth.setMask(!0),me.buffers.color.setMask(!0),me.setPolygonOffset(!1)}function VA(E,G,b,L){if((b.isScene===!0?b.overrideMaterial:null)!==null)return;l.state.transmissionRenderTarget[L.id]===void 0&&(l.state.transmissionRenderTarget[L.id]=new fn(1,1,{generateMipmaps:!0,type:be.has("EXT_color_buffer_half_float")||be.has("EXT_color_buffer_float")?1016:1009,minFilter:1008,samples:4,stencilBuffer:o,resolveDepthBuffer:!1,resolveStencilBuffer:!1,colorSpace:We.workingColorSpace}));const Z=l.state.transmissionRenderTarget[L.id],ie=L.viewport||v;Z.setSize(ie.z*m.transmissionResolutionScale,ie.w*m.transmissionResolutionScale);const ge=m.getRenderTarget();m.setRenderTarget(Z),m.getClearColor(W),z=m.getClearAlpha(),z<1&&m.setClearColor(16777215,.5),m.clear(),et&&Me.render(b);const Be=m.toneMapping;m.toneMapping=0;const Fe=L.viewport;if(L.viewport!==void 0&&(L.viewport=void 0),l.setupLightsView(L),ee===!0&&j.setGlobalState(m.clippingPlanes,L),hi(E,b,L),_.updateMultisampleRenderTarget(Z),_.updateRenderTargetMipmap(Z),be.has("WEBGL_multisampled_render_to_texture")===!1){let De=!1;for(let Ee=0,Oe=G.length;Ee<Oe;Ee++){const Ve=G[Ee],rt=Ve.object,it=Ve.geometry,Ne=Ve.material,Ie=Ve.group;if(Ne.side===2&&rt.layers.test(L.layers)){const ht=Ne.side;Ne.side=1,Ne.needsUpdate=!0,kA(rt,b,L,it,Ne,Ie),Ne.side=ht,Ne.needsUpdate=!0,De=!0}}De===!0&&(_.updateMultisampleRenderTarget(Z),_.updateRenderTargetMipmap(Z))}m.setRenderTarget(ge),m.setClearColor(W,z),Fe!==void 0&&(L.viewport=Fe),m.toneMapping=Be}function hi(E,G,b){const L=G.isScene===!0?G.overrideMaterial:null;for(let Y=0,Z=E.length;Y<Z;Y++){const ie=E[Y],ge=ie.object,Be=ie.geometry,Fe=L===null?ie.material:L,De=ie.group;ge.layers.test(b.layers)&&kA(ge,G,b,Be,Fe,De)}}function kA(E,G,b,L,Y,Z){E.onBeforeRender(m,G,b,L,Y,Z),E.modelViewMatrix.multiplyMatrices(b.matrixWorldInverse,E.matrixWorld),E.normalMatrix.getNormalMatrix(E.modelViewMatrix),Y.onBeforeRender(m,G,b,L,E,Z),Y.transparent===!0&&Y.side===2&&Y.forceSinglePass===!1?(Y.side=1,Y.needsUpdate=!0,m.renderBufferDirect(b,G,L,Y,E,Z),Y.side=0,Y.needsUpdate=!0,m.renderBufferDirect(b,G,L,Y,E,Z),Y.side=2):m.renderBufferDirect(b,G,L,Y,E,Z),E.onAfterRender(m,G,b,L,Y,Z)}function ui(E,G,b){G.isScene!==!0&&(G=ot);const L=pe.get(E),Y=l.state.lights,Z=l.state.shadowsArray,ie=Y.state.version,ge=de.getParameters(E,Y.state,Z,G,b),Be=de.getProgramCacheKey(ge);let Fe=L.programs;L.environment=E.isMeshStandardMaterial?G.environment:null,L.fog=G.fog,L.envMap=(E.isMeshStandardMaterial?U:p).get(E.envMap||L.environment),L.envMapRotation=L.environment!==null&&E.envMap===null?G.environmentRotation:E.envMapRotation,Fe===void 0&&(E.addEventListener("dispose",xe),Fe=new Map,L.programs=Fe);let De=Fe.get(Be);if(De!==void 0){if(L.currentProgram===De&&L.lightsStateVersion===ie)return XA(E,ge),De}else ge.uniforms=de.getUniforms(E),E.onBeforeCompile(ge,m),De=de.acquireProgram(ge,Be),Fe.set(Be,De),L.uniforms=ge.uniforms;const Ee=L.uniforms;return(!E.isShaderMaterial&&!E.isRawShaderMaterial||E.clipping===!0)&&(Ee.clippingPlanes=j.uniform),XA(E,ge),L.needsLights=Rr(E),L.lightsStateVersion=ie,L.needsLights&&(Ee.ambientLightColor.value=Y.state.ambient,Ee.lightProbe.value=Y.state.probe,Ee.directionalLights.value=Y.state.directional,Ee.directionalLightShadows.value=Y.state.directionalShadow,Ee.spotLights.value=Y.state.spot,Ee.spotLightShadows.value=Y.state.spotShadow,Ee.rectAreaLights.value=Y.state.rectArea,Ee.ltc_1.value=Y.state.rectAreaLTC1,Ee.ltc_2.value=Y.state.rectAreaLTC2,Ee.pointLights.value=Y.state.point,Ee.pointLightShadows.value=Y.state.pointShadow,Ee.hemisphereLights.value=Y.state.hemi,Ee.directionalShadowMap.value=Y.state.directionalShadowMap,Ee.directionalShadowMatrix.value=Y.state.directionalShadowMatrix,Ee.spotShadowMap.value=Y.state.spotShadowMap,Ee.spotLightMatrix.value=Y.state.spotLightMatrix,Ee.spotLightMap.value=Y.state.spotLightMap,Ee.pointShadowMap.value=Y.state.pointShadowMap,Ee.pointShadowMatrix.value=Y.state.pointShadowMatrix),L.currentProgram=De,L.uniformsList=null,De}function JA(E){if(E.uniformsList===null){const G=E.currentProgram.getUniforms();E.uniformsList=Hi.seqWithValue(G.seq,E.uniforms)}return E.uniformsList}function XA(E,G){const b=pe.get(E);b.outputColorSpace=G.outputColorSpace,b.batching=G.batching,b.batchingColor=G.batchingColor,b.instancing=G.instancing,b.instancingColor=G.instancingColor,b.instancingMorph=G.instancingMorph,b.skinning=G.skinning,b.morphTargets=G.morphTargets,b.morphNormals=G.morphNormals,b.morphColors=G.morphColors,b.morphTargetsCount=G.morphTargetsCount,b.numClippingPlanes=G.numClippingPlanes,b.numIntersection=G.numClipIntersection,b.vertexAlphas=G.vertexAlphas,b.vertexTangents=G.vertexTangents,b.toneMapping=G.toneMapping}function Gr(E,G,b,L,Y){G.isScene!==!0&&(G=ot),_.resetTextureUnits();const Z=G.fog,ie=L.isMeshStandardMaterial?G.environment:null,ge=y===null?m.outputColorSpace:y.isXRRenderTarget===!0?y.texture.colorSpace:Hn,Be=(L.isMeshStandardMaterial?U:p).get(L.envMap||ie),Fe=L.vertexColors===!0&&!!b.attributes.color&&b.attributes.color.itemSize===4,De=!!b.attributes.tangent&&(!!L.normalMap||L.anisotropy>0),Ee=!!b.morphAttributes.position,Oe=!!b.morphAttributes.normal,Ve=!!b.morphAttributes.color;let rt=0;L.toneMapped&&(y===null||y.isXRRenderTarget===!0)&&(rt=m.toneMapping);const it=b.morphAttributes.position||b.morphAttributes.normal||b.morphAttributes.color,Ne=it!==void 0?it.length:0,Ie=pe.get(L),ht=l.state.lights;if(ee===!0&&(fe===!0||E!==C)){const pt=E===C&&L.id===w;j.setState(L,E,pt)}let ke=!1;L.version===Ie.__version?(Ie.needsLights&&Ie.lightsStateVersion!==ht.state.version||Ie.outputColorSpace!==ge||Y.isBatchedMesh&&Ie.batching===!1||!Y.isBatchedMesh&&Ie.batching===!0||Y.isBatchedMesh&&Ie.batchingColor===!0&&Y.colorTexture===null||Y.isBatchedMesh&&Ie.batchingColor===!1&&Y.colorTexture!==null||Y.isInstancedMesh&&Ie.instancing===!1||!Y.isInstancedMesh&&Ie.instancing===!0||Y.isSkinnedMesh&&Ie.skinning===!1||!Y.isSkinnedMesh&&Ie.skinning===!0||Y.isInstancedMesh&&Ie.instancingColor===!0&&Y.instanceColor===null||Y.isInstancedMesh&&Ie.instancingColor===!1&&Y.instanceColor!==null||Y.isInstancedMesh&&Ie.instancingMorph===!0&&Y.morphTexture===null||Y.isInstancedMesh&&Ie.instancingMorph===!1&&Y.morphTexture!==null||Ie.envMap!==Be||L.fog===!0&&Ie.fog!==Z||Ie.numClippingPlanes!==void 0&&(Ie.numClippingPlanes!==j.numPlanes||Ie.numIntersection!==j.numIntersection)||Ie.vertexAlphas!==Fe||Ie.vertexTangents!==De||Ie.morphTargets!==Ee||Ie.morphNormals!==Oe||Ie.morphColors!==Ve||Ie.toneMapping!==rt||Ie.morphTargetsCount!==Ne)&&(ke=!0):(ke=!0,Ie.__version=L.version);let Tt=Ie.currentProgram;ke===!0&&(Tt=ui(L,G,Y));let mn=!1,wt=!1,kn=!1;const $e=Tt.getUniforms(),Ft=Ie.uniforms;if(me.useProgram(Tt.program)&&(mn=!0,wt=!0,kn=!0),L.id!==w&&(w=L.id,wt=!0),mn||C!==E){me.buffers.depth.getReversed()?(oe.copy(E.projectionMatrix),is(oe),As(oe),$e.setValue(x,"projectionMatrix",oe)):$e.setValue(x,"projectionMatrix",E.projectionMatrix),$e.setValue(x,"viewMatrix",E.matrixWorldInverse);const It=$e.map.cameraPosition;It!==void 0&&It.setValue(x,Ke.setFromMatrixPosition(E.matrixWorld)),Le.logarithmicDepthBuffer&&$e.setValue(x,"logDepthBufFC",2/(Math.log(E.far+1)/Math.LN2)),(L.isMeshPhongMaterial||L.isMeshToonMaterial||L.isMeshLambertMaterial||L.isMeshBasicMaterial||L.isMeshStandardMaterial||L.isShaderMaterial)&&$e.setValue(x,"isOrthographic",E.isOrthographicCamera===!0),C!==E&&(C=E,wt=!0,kn=!0)}if(Y.isSkinnedMesh){$e.setOptional(x,Y,"bindMatrix"),$e.setOptional(x,Y,"bindMatrixInverse");const pt=Y.skeleton;pt&&(pt.boneTexture===null&&pt.computeBoneTexture(),$e.setValue(x,"boneTexture",pt.boneTexture,_))}Y.isBatchedMesh&&($e.setOptional(x,Y,"batchingTexture"),$e.setValue(x,"batchingTexture",Y._matricesTexture,_),$e.setOptional(x,Y,"batchingIdTexture"),$e.setValue(x,"batchingIdTexture",Y._indirectTexture,_),$e.setOptional(x,Y,"batchingColorTexture"),Y._colorsTexture!==null&&$e.setValue(x,"batchingColorTexture",Y._colorsTexture,_));const Dt=b.morphAttributes;if((Dt.position!==void 0||Dt.normal!==void 0||Dt.color!==void 0)&&Se.update(Y,b,Tt),(wt||Ie.receiveShadow!==Y.receiveShadow)&&(Ie.receiveShadow=Y.receiveShadow,$e.setValue(x,"receiveShadow",Y.receiveShadow)),L.isMeshGouraudMaterial&&L.envMap!==null&&(Ft.envMap.value=Be,Ft.flipEnvMap.value=Be.isCubeTexture&&Be.isRenderTargetTexture===!1?-1:1),L.isMeshStandardMaterial&&L.envMap===null&&G.environment!==null&&(Ft.envMapIntensity.value=G.environmentIntensity),wt&&($e.setValue(x,"toneMappingExposure",m.toneMappingExposure),Ie.needsLights&&Yr(Ft,kn),Z&&L.fog===!0&&re.refreshFogUniforms(Ft,Z),re.refreshMaterialUniforms(Ft,L,N,$,l.state.transmissionRenderTarget[E.id]),Hi.upload(x,JA(Ie),Ft,_)),L.isShaderMaterial&&L.uniformsNeedUpdate===!0&&(Hi.upload(x,JA(Ie),Ft,_),L.uniformsNeedUpdate=!1),L.isSpriteMaterial&&$e.setValue(x,"center",Y.center),$e.setValue(x,"modelViewMatrix",Y.modelViewMatrix),$e.setValue(x,"normalMatrix",Y.normalMatrix),$e.setValue(x,"modelMatrix",Y.matrixWorld),L.isShaderMaterial||L.isRawShaderMaterial){const pt=L.uniformsGroups;for(let It=0,ji=pt.length;It<ji;It++){const An=pt[It];T.update(An,Tt),T.bind(An,Tt)}}return Tt}function Yr(E,G){E.ambientLightColor.needsUpdate=G,E.lightProbe.needsUpdate=G,E.directionalLights.needsUpdate=G,E.directionalLightShadows.needsUpdate=G,E.pointLights.needsUpdate=G,E.pointLightShadows.needsUpdate=G,E.spotLights.needsUpdate=G,E.spotLightShadows.needsUpdate=G,E.rectAreaLights.needsUpdate=G,E.hemisphereLights.needsUpdate=G}function Rr(E){return E.isMeshLambertMaterial||E.isMeshToonMaterial||E.isMeshPhongMaterial||E.isMeshStandardMaterial||E.isShadowMaterial||E.isShaderMaterial&&E.lights===!0}this.getActiveCubeFace=function(){return F},this.getActiveMipmapLevel=function(){return D},this.getRenderTarget=function(){return y},this.setRenderTargetTextures=function(E,G,b){pe.get(E.texture).__webglTexture=G,pe.get(E.depthTexture).__webglTexture=b;const L=pe.get(E);L.__hasExternalTextures=!0,L.__autoAllocateDepthBuffer=b===void 0,L.__autoAllocateDepthBuffer||be.has("WEBGL_multisampled_render_to_texture")===!0&&(console.warn("THREE.WebGLRenderer: Render-to-texture extension was disabled because an external texture was provided"),L.__useRenderToTexture=!1)},this.setRenderTargetFramebuffer=function(E,G){const b=pe.get(E);b.__webglFramebuffer=G,b.__useDefaultFramebuffer=G===void 0};const Ur=x.createFramebuffer();this.setRenderTarget=function(E,G=0,b=0){y=E,F=G,D=b;let L=!0,Y=null,Z=!1,ie=!1;if(E){const Be=pe.get(E);if(Be.__useDefaultFramebuffer!==void 0)me.bindFramebuffer(x.FRAMEBUFFER,null),L=!1;else if(Be.__webglFramebuffer===void 0)_.setupRenderTarget(E);else if(Be.__hasExternalTextures)_.rebindTextures(E,pe.get(E.texture).__webglTexture,pe.get(E.depthTexture).__webglTexture);else if(E.depthBuffer){const Ee=E.depthTexture;if(Be.__boundDepthTexture!==Ee){if(Ee!==null&&pe.has(Ee)&&(E.width!==Ee.image.width||E.height!==Ee.image.height))throw new Error("WebGLRenderTarget: Attached DepthTexture is initialized to the incorrect size.");_.setupDepthRenderbuffer(E)}}const Fe=E.texture;(Fe.isData3DTexture||Fe.isDataArrayTexture||Fe.isCompressedArrayTexture)&&(ie=!0);const De=pe.get(E).__webglFramebuffer;E.isWebGLCubeRenderTarget?(Array.isArray(De[G])?Y=De[G][b]:Y=De[G],Z=!0):E.samples>0&&_.useMultisampledRTT(E)===!1?Y=pe.get(E).__webglMultisampledFramebuffer:Array.isArray(De)?Y=De[b]:Y=De,v.copy(E.viewport),H.copy(E.scissor),P=E.scissorTest}else v.copy(Ce).multiplyScalar(N).floor(),H.copy(Qe).multiplyScalar(N).floor(),P=ze;if(b!==0&&(Y=Ur),me.bindFramebuffer(x.FRAMEBUFFER,Y)&&L&&me.drawBuffers(E,Y),me.viewport(v),me.scissor(H),me.setScissorTest(P),Z){const Be=pe.get(E.texture);x.framebufferTexture2D(x.FRAMEBUFFER,x.COLOR_ATTACHMENT0,x.TEXTURE_CUBE_MAP_POSITIVE_X+G,Be.__webglTexture,b)}else if(ie){const Be=pe.get(E.texture),Fe=G;x.framebufferTextureLayer(x.FRAMEBUFFER,x.COLOR_ATTACHMENT0,Be.__webglTexture,b,Fe)}else if(E!==null&&b!==0){const Be=pe.get(E.texture);x.framebufferTexture2D(x.FRAMEBUFFER,x.COLOR_ATTACHMENT0,x.TEXTURE_2D,Be.__webglTexture,b)}w=-1},this.readRenderTargetPixels=function(E,G,b,L,Y,Z,ie){if(!(E&&E.isWebGLRenderTarget)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let ge=pe.get(E).__webglFramebuffer;if(E.isWebGLCubeRenderTarget&&ie!==void 0&&(ge=ge[ie]),ge){me.bindFramebuffer(x.FRAMEBUFFER,ge);try{const Be=E.texture,Fe=Be.format,De=Be.type;if(!Le.textureFormatReadable(Fe)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}if(!Le.textureTypeReadable(De)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}G>=0&&G<=E.width-L&&b>=0&&b<=E.height-Y&&x.readPixels(G,b,L,Y,ye.convert(Fe),ye.convert(De),Z)}finally{const Be=y!==null?pe.get(y).__webglFramebuffer:null;me.bindFramebuffer(x.FRAMEBUFFER,Be)}}},this.readRenderTargetPixelsAsync=async function(E,G,b,L,Y,Z,ie){if(!(E&&E.isWebGLRenderTarget))throw new Error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");let ge=pe.get(E).__webglFramebuffer;if(E.isWebGLCubeRenderTarget&&ie!==void 0&&(ge=ge[ie]),ge){const Be=E.texture,Fe=Be.format,De=Be.type;if(!Le.textureFormatReadable(Fe))throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.");if(!Le.textureTypeReadable(De))throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.");if(G>=0&&G<=E.width-L&&b>=0&&b<=E.height-Y){me.bindFramebuffer(x.FRAMEBUFFER,ge);const Ee=x.createBuffer();x.bindBuffer(x.PIXEL_PACK_BUFFER,Ee),x.bufferData(x.PIXEL_PACK_BUFFER,Z.byteLength,x.STREAM_READ),x.readPixels(G,b,L,Y,ye.convert(Fe),ye.convert(De),0);const Oe=y!==null?pe.get(y).__webglFramebuffer:null;me.bindFramebuffer(x.FRAMEBUFFER,Oe);const Ve=x.fenceSync(x.SYNC_GPU_COMMANDS_COMPLETE,0);return x.flush(),await ns(x,Ve,4),x.bindBuffer(x.PIXEL_PACK_BUFFER,Ee),x.getBufferSubData(x.PIXEL_PACK_BUFFER,0,Z),x.deleteBuffer(Ee),x.deleteSync(Ve),Z}else throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.")}},this.copyFramebufferToTexture=function(E,G=null,b=0){E.isTexture!==!0&&(ln("WebGLRenderer: copyFramebufferToTexture function signature has changed."),G=arguments[0]||null,E=arguments[1]);const L=Math.pow(2,-b),Y=Math.floor(E.image.width*L),Z=Math.floor(E.image.height*L),ie=G!==null?G.x:0,ge=G!==null?G.y:0;_.setTexture2D(E,0),x.copyTexSubImage2D(x.TEXTURE_2D,b,0,0,ie,ge,Y,Z),me.unbindTexture()};const br=x.createFramebuffer(),Lr=x.createFramebuffer();this.copyTextureToTexture=function(E,G,b=null,L=null,Y=0,Z=null){E.isTexture!==!0&&(ln("WebGLRenderer: copyTextureToTexture function signature has changed."),L=arguments[0]||null,E=arguments[1],G=arguments[2],Z=arguments[3]||0,b=null),Z===null&&(Y!==0?(ln("WebGLRenderer: copyTextureToTexture function signature has changed to support src and dst mipmap levels."),Z=Y,Y=0):Z=0);let ie,ge,Be,Fe,De,Ee,Oe,Ve,rt;const it=E.isCompressedTexture?E.mipmaps[Z]:E.image;if(b!==null)ie=b.max.x-b.min.x,ge=b.max.y-b.min.y,Be=b.isBox3?b.max.z-b.min.z:1,Fe=b.min.x,De=b.min.y,Ee=b.isBox3?b.min.z:0;else{const Dt=Math.pow(2,-Y);ie=Math.floor(it.width*Dt),ge=Math.floor(it.height*Dt),E.isDataArrayTexture?Be=it.depth:E.isData3DTexture?Be=Math.floor(it.depth*Dt):Be=1,Fe=0,De=0,Ee=0}L!==null?(Oe=L.x,Ve=L.y,rt=L.z):(Oe=0,Ve=0,rt=0);const Ne=ye.convert(G.format),Ie=ye.convert(G.type);let ht;G.isData3DTexture?(_.setTexture3D(G,0),ht=x.TEXTURE_3D):G.isDataArrayTexture||G.isCompressedArrayTexture?(_.setTexture2DArray(G,0),ht=x.TEXTURE_2D_ARRAY):(_.setTexture2D(G,0),ht=x.TEXTURE_2D),x.pixelStorei(x.UNPACK_FLIP_Y_WEBGL,G.flipY),x.pixelStorei(x.UNPACK_PREMULTIPLY_ALPHA_WEBGL,G.premultiplyAlpha),x.pixelStorei(x.UNPACK_ALIGNMENT,G.unpackAlignment);const ke=x.getParameter(x.UNPACK_ROW_LENGTH),Tt=x.getParameter(x.UNPACK_IMAGE_HEIGHT),mn=x.getParameter(x.UNPACK_SKIP_PIXELS),wt=x.getParameter(x.UNPACK_SKIP_ROWS),kn=x.getParameter(x.UNPACK_SKIP_IMAGES);x.pixelStorei(x.UNPACK_ROW_LENGTH,it.width),x.pixelStorei(x.UNPACK_IMAGE_HEIGHT,it.height),x.pixelStorei(x.UNPACK_SKIP_PIXELS,Fe),x.pixelStorei(x.UNPACK_SKIP_ROWS,De),x.pixelStorei(x.UNPACK_SKIP_IMAGES,Ee);const $e=E.isDataArrayTexture||E.isData3DTexture,Ft=G.isDataArrayTexture||G.isData3DTexture;if(E.isDepthTexture){const Dt=pe.get(E),pt=pe.get(G),It=pe.get(Dt.__renderTarget),ji=pe.get(pt.__renderTarget);me.bindFramebuffer(x.READ_FRAMEBUFFER,It.__webglFramebuffer),me.bindFramebuffer(x.DRAW_FRAMEBUFFER,ji.__webglFramebuffer);for(let An=0;An<Be;An++)$e&&(x.framebufferTextureLayer(x.READ_FRAMEBUFFER,x.COLOR_ATTACHMENT0,pe.get(E).__webglTexture,Y,Ee+An),x.framebufferTextureLayer(x.DRAW_FRAMEBUFFER,x.COLOR_ATTACHMENT0,pe.get(G).__webglTexture,Z,rt+An)),x.blitFramebuffer(Fe,De,ie,ge,Oe,Ve,ie,ge,x.DEPTH_BUFFER_BIT,x.NEAREST);me.bindFramebuffer(x.READ_FRAMEBUFFER,null),me.bindFramebuffer(x.DRAW_FRAMEBUFFER,null)}else if(Y!==0||E.isRenderTargetTexture||pe.has(E)){const Dt=pe.get(E),pt=pe.get(G);me.bindFramebuffer(x.READ_FRAMEBUFFER,br),me.bindFramebuffer(x.DRAW_FRAMEBUFFER,Lr);for(let It=0;It<Be;It++)$e?x.framebufferTextureLayer(x.READ_FRAMEBUFFER,x.COLOR_ATTACHMENT0,Dt.__webglTexture,Y,Ee+It):x.framebufferTexture2D(x.READ_FRAMEBUFFER,x.COLOR_ATTACHMENT0,x.TEXTURE_2D,Dt.__webglTexture,Y),Ft?x.framebufferTextureLayer(x.DRAW_FRAMEBUFFER,x.COLOR_ATTACHMENT0,pt.__webglTexture,Z,rt+It):x.framebufferTexture2D(x.DRAW_FRAMEBUFFER,x.COLOR_ATTACHMENT0,x.TEXTURE_2D,pt.__webglTexture,Z),Y!==0?x.blitFramebuffer(Fe,De,ie,ge,Oe,Ve,ie,ge,x.COLOR_BUFFER_BIT,x.NEAREST):Ft?x.copyTexSubImage3D(ht,Z,Oe,Ve,rt+It,Fe,De,ie,ge):x.copyTexSubImage2D(ht,Z,Oe,Ve,Fe,De,ie,ge);me.bindFramebuffer(x.READ_FRAMEBUFFER,null),me.bindFramebuffer(x.DRAW_FRAMEBUFFER,null)}else Ft?E.isDataTexture||E.isData3DTexture?x.texSubImage3D(ht,Z,Oe,Ve,rt,ie,ge,Be,Ne,Ie,it.data):G.isCompressedArrayTexture?x.compressedTexSubImage3D(ht,Z,Oe,Ve,rt,ie,ge,Be,Ne,it.data):x.texSubImage3D(ht,Z,Oe,Ve,rt,ie,ge,Be,Ne,Ie,it):E.isDataTexture?x.texSubImage2D(x.TEXTURE_2D,Z,Oe,Ve,ie,ge,Ne,Ie,it.data):E.isCompressedTexture?x.compressedTexSubImage2D(x.TEXTURE_2D,Z,Oe,Ve,it.width,it.height,Ne,it.data):x.texSubImage2D(x.TEXTURE_2D,Z,Oe,Ve,ie,ge,Ne,Ie,it);x.pixelStorei(x.UNPACK_ROW_LENGTH,ke),x.pixelStorei(x.UNPACK_IMAGE_HEIGHT,Tt),x.pixelStorei(x.UNPACK_SKIP_PIXELS,mn),x.pixelStorei(x.UNPACK_SKIP_ROWS,wt),x.pixelStorei(x.UNPACK_SKIP_IMAGES,kn),Z===0&&G.generateMipmaps&&x.generateMipmap(ht),me.unbindTexture()},this.copyTextureToTexture3D=function(E,G,b=null,L=null,Y=0){return E.isTexture!==!0&&(ln("WebGLRenderer: copyTextureToTexture3D function signature has changed."),b=arguments[0]||null,L=arguments[1]||null,E=arguments[2],G=arguments[3],Y=arguments[4]||0),ln('WebGLRenderer: copyTextureToTexture3D function has been deprecated. Use "copyTextureToTexture" instead.'),this.copyTextureToTexture(E,G,b,L,Y)},this.initRenderTarget=function(E){pe.get(E).__webglFramebuffer===void 0&&_.setupRenderTarget(E)},this.initTexture=function(E){E.isCubeTexture?_.setTextureCube(E,0):E.isData3DTexture?_.setTexture3D(E,0):E.isDataArrayTexture||E.isCompressedArrayTexture?_.setTexture2DArray(E,0):_.setTexture2D(E,0),me.unbindTexture()},this.resetState=function(){F=0,D=0,y=null,me.reset(),Ze.reset()},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return 2e3}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(e){this._outputColorSpace=e;const t=this.getContext();t.drawingBufferColorspace=We._getDrawingBufferColorSpace(e),t.unpackColorSpace=We._getUnpackColorSpace()}}const Ph=[288,252],Hh=249,Oh=207,Nh="xAVgBQIFFAUCBSgFFgUSBdwEFAVMBRQFFAUSBewE6gSKBIgEYAQmBEwEOgQkBAIEngSEBdYFbgWaBlAGKgYoBs4FTgbuBZAFKgbyBfAFAgbwBRQGogUABgIG/AUWBdgEkASKBVoGhAV4BsYGngYYBtwF8gVmBo4GfAaiBqgGGAccB3QH/gjeB2AJkgo4CyAM4AogCrIIhAgCCFgI1gcQCKgI+ggSCSIJdAiQCJYHAgdGCAoJAAkkCqAKPAv4CM4JhAiGBxIILAd4BoAF3AVQBiwGPgYaBkAGVAZABkAG3gW2BbYF3AXeBT4G2AbMBT4FPAViBUAFnAVCBRYFtgQCBYwFigUqBRYFOgUYBSgF3AQUBcAFigVkBWIFAgXIBFwFigRKBEgEIgTsAwIEcgRiBEAEwgRgBBYE9AQ4BNYD+gMSBNIE1gV+B0QINgbyBT4GYAawBS4FagUCBgwHTAbSBY4GkAYuBhoGMAZqBpwGGgbuBR4FYgXIBPYErgXoBZYFQAUABdwEJgUUBdoE2ATYBMIEngSwBGIEYARMBDgEOAQkBOoDEARKBE4EUASwBOwE7ATuBE4FagUaBhAGTge2BjQGRgdcBhwEhgRiBKAE2gTwBEAFQAX+BcwFyAX2BfAGNgdCCNYIGAc8BvYH/ggSCtYKoAU+BSoFKgU6BTwFPAU8BToFPAUEBRQFFAUSBbAEigRiBK4EwgRQBGAEqgQ8BJ4ENgXgBEAFKAbCBvgFdAYWBrgF8AWiBZAFYgYaBgQGBAYEBhgG3gVQBiwG3AUcBU4F3AQEBWoFOgYOB1YGGAbIBXoFogU8BlQGVAZWBo4Gpga+BgQIkAh4B2YJjAnECsoLPgrgCDoIPgjOCIQImAisCCIJQAnICSIKxgiCCOQHJgf4B+AItAgeCrYKCAlOCHAImgcOBzAHpgZUBtwFpAXuBdwFFgYEBvIFPgYYBhgGBAbwBcoF8AXyBSIGwAeABmgFPAVSBa4FegViBcoExgQoBRAGyAWMBXgFaAXoBYwFKAUoBWIFFgUmBRQF2ATYBA4FYAQABP4DJASYBNYEEgU4BRIFxAQGBJgEmgT+A9QD1APoAwAEaASMBfAFUgV4BdQFZgUuBeoFNgbKBVgGWAfSBZ4GwgYGBtoFaAVoBaAFQAXwBBAFogS0BGwFCAcwCDQGsgU+BU4FKAUUBfwEngSKBHYEdAR2BIYEcgQ4BBAEEAQQBPwD/gM8BOgEEgUABRQFFAUEBVwFcgZeCAYIugjoB24H4gaoBNwDOAR0BBAFUgWkBeQGqgUABxoHSAYgByAI1AhMCSYK1Ab6BzYKoAs+DUQOtAV4BXgFnAU8BRYFUAV2BVIFdgVQBWIFKAXaBHgEdgR2BI4ESgUSBWYETgQ+BEoFiAVMBQgFJgb0BfAF3AWkBQIGJgaiBbYFeAZmBiwGKgYaBlAG8gUYBj4GAgbaBfwFUgU8BT4FtAXwBaQFjAVUBVYFfAXeBVIGVgZoBlYGfAa6Bm4HBAjsBkIILAhqCRwJ+AlwCWYIfgkOCWgIkgnaCFYJxAqeC4QLPgl0CFgI0Ad0BygI0gjcCNgITAhGCB4IqAdEBxoHfgZmBgQGyAV6BUIF2AXuBcoFFgYEBgQGBAYYBjwGPAYcBroG7AemB6QFPgVQBXgFdgVkBWAF7gQEBeoF2gW0BbIFtAUABtgFPAUWBToF2gSeBMIErgSGBCoEEgQQBBAEAgTABCgFjAWkBYwFJgWeBOgEUAQABNYD1APWA+gD7AMqBHgEZgSgBKYEpATuBIYFQgUIBQAGiAakBcoFkgWOBZ4FPgUoBTwFJAWgBLIExgQGBZ4GyggqCDYHuAVkBXYFPAUkBbIEnATABJoEYgR0BGAEJgT+A/wD6gPsAyQEOgTCBPIEmgVSBSwFQAWqBUIHsAjoCEAH+gU2BaoENgQEBEoEKAQ+BCYFTAZYBmoH5gVkB5gIMAcaCY4JhAoMCsAKkAhoCdoL/gzGDsIQ7gVWBZ4FngUGBSgFigWwBWQFeAV4BXgFeAUYBQIF6gT+BD4FaAWoBfwEYgRkBEoFhgUEBWYFTAbeBcoFogW2BRIGkgW2BcwFjAZ6BhoGGAY+BhoGKgYYBhgG3AWiBdoFoAVQBVAFeAWMBYoFVgXIBU4G4gX0BVQGxAZ6BjAGbAbiBmwHMgfoBnAHFgiKB7YHggnQCZAI7gngCF4JDgouCcAK8gsoDYoMygmuCIIIMgjYB3wJ+Ag+CUAI+gf4B+QHqAceB8wGWAYcBhYG2gVmBRgFLAXWBXwF3AXcBd4F8gUGBgQG8gVCBkgHkgaqBVIFPAU8BTwFKgUsBYgFFAUCBXYFjAWMBYwFegWgBXgFGAUUBTgF6ARgBBQEAAQABCQEOAQ4BHIEOgRABEoFEgb4BjwGUgUWBQAFxATABEwEAAT+AxQESgQUBDwEZATKBJwFQAXwBOIEmgUGBSwFeAVABbAFigVkBVIFPAUCBQAFsgSeBMQEAAViBd4FogbSBZIFPgUqBXQFJgXGBIoEnASIBHYEigScBHQEOAQQBP4DJARMBHQEQAQUBZ4FyAXaBdwF+AUwB7oITAiEBlwFHgWIBSwFYAXsBOoEsgSSBKYEXAb2BroFSAVKBhwIVglQCq4LrAtmDE4MDgoeC0oNEg9YENgRzAXGBaAFngVQBRgFiAV4BT4FZgWMBaAFEgYUBtYF8gTyBEQGIAamBHYEdgSaBMYE2gTyBMYFAgbeBSYGtgXIBaQFyAU6Bi4GoAZoBkAGGAYsBiwGGgY+BhYGtAVWBXwF+gVABSwFZAVkBSwFoAVQBtwGKAekBhwGGAYGBkYGHAeAB0oIsgbEB1QH7gY4B8QHIgkGCvAI8gj6CfYJhAqACfAKcAzKDSYN9AmwCJgINggCCFYKzgtkDOwJFAjkB+QHzgcyB+AGyAZUBswF2gXEBXYFBgVkBXoFyAXIBfAFKgZOBsoFkAUCBvYFuAWMBVAFPAU8BTwFFgWGBWQFAgXaBPAEYAV2BXgFeAV4BWQFYAUABdYEdAQmBBIEEAQkBEwETARiBK4ErgROBFQE9AROBigGaAXmBVAFAAUUBdgEsATCBOQEiARiBP4EUAXGBa4GxAa6BbQFEAZ4BTwFKgUoBSoFKgVQBXYFUAUmBRAFsgToBMQEAAViBUAFjgVABVAFKgUCBQAFoASwBHYEiASIBHgEDgX+BNYEYAQoBE4EaAS2BEwFGAW4BSoGBAYGBl4GbgdQCHgGwAVWBXoF2AXaBewFJAZqBWoFkgXgBuQEpgQWBc4ExAV+BlIHTglACwwNDg5WDrINigtKDYoPHhGaEjoUFgbIBWoFoAWgBSwFLAV2BVIFnAV4BXoFyAVgBhYGQAXyBC4FYAWKBD4E9gSOBMYExgRkBRIGkgXIBdwFtgXuBbQFpAUYBlIGaAZCBj4GGgZCBowGLAYYBvAFyAXYBXwFfAWKBXgFegV4BUIFyAVABpgGjAcYBxoGuAXgBQIHEgioB0YHvAZiB4wGEgiMCO4Isgg8Cc4JXAkCC/gL4ArkCTQL6g0cDigN4gl4CLwIXAjGB+AIRAsODNYKVgjAB9AH4Ad8B+IGuAZoBvIFogWOBZ4FPgUYBZ4FxgW0BdwFBAYWBtwFpAUCBvAFtAWeBVAFKgU8BWAF8AQqBYgF7gSyBNgEtgQUBXQFUAU8BWIFTAWyBE4EFAQ4BEwEOgRyBIYEdASaBNYE1gR2BGQE7AScBdYFPAViBSgFGAW+BTwFOAUQBaAEiASKBJgFDga2BRwGbAewBgQGygXEBWQFFgUCBSYFBAU8BZoFYgXuBKAEwgSwBIwEtAQ6BTwFZgVSBVAFYgXwBMQEngSwBJwEiASIBIoE/gQABegEVgS6BDIFGAZkBggG0gWGB94GEAZ2BkYIfAmWCZwGcAVCBaAF2gXIBcwFQAamBhoH2AYgCEoGagSKBAAFyAUCB3wI7gl6DBwPeBDuDkoNdgywDzAS5BMyFUQWBAbKBcYFtgU2BsQFPgU8BTwFiAVkBXgFaAXcBWAGzAWkBT4FtASaBEwEQAQ2BUgFpASaBSQGkAXsBcoF8AXwBbgF8AVUBh4GVAZCBhoGGgZ8BpAGLgYYBvQFygXKBf4FogWiBaQF8AXwBdwFPgaABkAHkAcGBxwGpgXeBVYGHAfUB84GbAZwBuIGNgcqB5AHrgheCaIJMAs6DI4MyAveCrgLng1qDewMCAqQCNII4ghcCJgI5AiACogLrgn8B7wHlAcyB/QG3gaiBkAGtgWiBbIFngU+BYoFtAWiBdwFyAWiBbYF3AXwBQAGkAWeBWQFPAU8BQIFAAU8BZwFFAWyBNYExASyBAAF7ASgBOoE1gSaBDoEYASaBJwEmgR0BIgEdgR2BJ4E1gSeBMIEoASiBMgEjgSyBLQEKAVQBTwFJgXuBNYEdgRQBOwEdgWMBaAFpgWmBbQFoAWgBWQFKgUEBRYFTgU8BQQFJgXaBLIEsgTEBOoE7AQoBUAF1gWeBUAFmgVKBbIEnAQOBdYEiASGBGYEEgUiBX4EagWUB7QHSgjMB1gHyAZUCCoHcAe6CBIKxgnsB4oHEgfcBbYF3AW4BQgGdgZkCDoJDAnUB2oFUgRiBP4EKgXABQoI7glwDLYPPhDeD94QVBDEEZ4ULhWgFJgUKgYUBtwF3AW2BWgFYgUoBRYFKgU+BYoFigVYBRYGrgZEB/4FogR0BDgEFgRYBe4ExgQEBWgFegWQBdwFYAYqBgQGLgbsBsgGpAbaBlQGMAbcBgIHRAZoBrAG9AUEBvAF3AViBlQGjgZWBkAGjgbyBlQHVgf2BpAGMAb0BfIFQAYiBloGwAYeB94HMAi2CAoJXAlgCWIJ1AmoC5wMsAuACmQLUgzCC3IMigqWCZ4Icgg2CHIIBAkiCw4NgArIB4QHpAcKB7wGkgakBsQGBgbcBY4FwgUqBVIF1gWgBfwFsAVmBcYF7AWiBaAFngWMBWQFKgU6BdoE6gQEBcAFKAXEBLAE6ASKBLIE1gRkBDwEJgQUBE4ErgTqBMQEwgR4BJwExATWBJ4ExATEBMYE6gT+BAAF/gTYBMgETAUoBQIF7gTsBLQEwgR2BFIE2gQoBVIFZgWyBaAFegV6BYwFZgWIBXgFjAWaBRYFAgUSBdoE/gTIBCQF8AROBXoF7AXGBWQFFgXGBGIEUATEBMIEUARQBMIENAV6BJYExAYmCNAHtgc8CBAJXgkWCg4J+giyCWQIYgdiBoAGDgeoBcoFLgYMBhoHXgiKCBQIuAYOBWgEcgRiBMQE3gS2BYAHiAmKDB4PhhDsDwgRZBIQFHwUjhNyE1QV3AXIBbYFAga2BYwFZAUoBRQFTgV2BXgFegWKBXwFgAVKBngFsgR0BEwEEgQ8BIoE7ARQBdgF2gW2Bd4F8gXyBT4GZAZqBrQGfga0BkIGQgbuBgIHRAZ6BrQGQAYsBgIGpgVCBswGLAfyBn4GbAYEB/YG/AZYBx4HiAfYBuIF4gVoBgoHrAisB+IHHghOCEgJYAlOCWQJeAriDMILFgoWCvwJFAsYC4QLgAk4CdIIcAg2CIgINgmiCTwK8AjGB7wHkgcwB1AHpAZWBkIGPgYCBo4FZAXwBGAFigUqBQQF3gQqBbIFtAWMBWgFegWgBWQFKAUoBdgEZgT+BDwFAAWeBHYErgRSBPoE2ATABDgE7AMmBJwE2ATsBMYExAToBOoE7ATsBLQE6gTsBAAFAAUABSYFKAUCBSYFKAUWBRYFOgUoBRYFKAXuBKAE7AQWBZwFoAXGBbQFjgWgBcYFoAVoBcQFjAVkBRQFAAXsBOwEAAUUBSoFYAVkBa4FfAV4BWIFEgWyBHYEdgSuBJ4EnAR2BMIEjAR8BNgFFgc6B9IHdgkYCv4KAgucCY4JNAl2CA4IgAe6BhwG9AXQBVYGTAcGB2AHFAfSBTIFggSKBJoEdARiBMQEAAV8BZYGOgi6CmINXhC8EQIRZBFKEh4SahIqFEgWpAW0BdwFTgYEBtwFsgUqBQIFKgV4BYwFngWMBZ4FYgXgBNgEdgRiBHQEAAQSBHQEEgV4BcgF3gU8Bj4GBgYEBgQG9AUGBlgGfgZ8BlYGVAZqBpAGMAZCBlYGVAZABgQGzAV8BlIHjgdoB+IGqAbOBugGBggeCJQHQgdwBi4GLga6BloHsAjSB5gH0gdeCG4JYgl0CXYJ+AnWDKYNkAtUCsQKNAoaCl4KLAkkCcAINghMCP4IFgliCWQJNgnQCCAISgcKB+IGkAZCBggGQAYYBtwFPgXaBNoEFgUoBQAF3ARiBbIFoAWgBbIFtgUABo4FKgUoBf4EVgTqBCYFNgV6BE4EdAQ8BIgE+ARyBOwDEgSIBAAFYgVQBQIF2gTGBNoEAAUABRIF7gQABRQFOAXwBCYFPAU8BSgF8gRQBYoFeAVABaAF/gXEBU4FBAUWBbAFtAW2BQIG7gXIBcgFtAV6BYwFigUWBfAEAgXsBMYE7AROBYgFPgU+BSwFiAVkBRYF2gTEBLAEsASeBNYE1gSKBMIExATcBC4GOAfsB1oHUAjoB/AHBAmwB0YH9gh2CCIICAhYB/4F+AXqBgAHJgecBpIF9gSiBIwEnASIBHQETgSIBNgEFAVoBVYGqgcQCngMag8wEcISkBIqEiATNBMMFYQXogV8BcoFKgYEBhYG7gVSBRgFYgV4BYwFjAV6BZoFFgXuBJQEjASuBPYEOgQ4BE4ExgR2BbQF8AU+Bj4GLgYqBgYGKgYIBuwG9AamBqQGagZWBmoGaAZoBmoGQgZABvQFBgZoBt4GHAcwB1QHPgcIB4AHtAjgCAgI/AYGB5AGRgZgB2YHOAeUB5YHvgdeCGAJrgmICYoJBAq0C04MCgzoCYQLugvyCWgJTglaCZgIFAjGCFYKLAoECrwJZglMCYgIrgdYB+IGuAZqBi4GZgZABmAGeAW0BJ4EEAU6BRYFKAWKBaAFjgW0BbYFAgYWBuwFUgUoBTwFOAXaBLQE/ATmBGIEhgRyBCgEXATGA/4DiAT+BFIFzgUuBqIFTgUCBSgFYAUqBUAFYgU8BRYFKAUoBQQFPgViBVAFeAW2BQQGuAW4BT4GPgbwBY4FigVABVQFxAXwBVAGFga2BaIFtAXEBXoFeAUsBVAFmgUqBdwE3ARgBVIFYgV0BQYFUgV0BQIF2gQQBewE2ATEBLIEsAR2BJwE6ATkBHYHPgkwB64F5gUyBm4GrAagBtYHvgl2CbIIYgiUCLYH7gbEBvIFWAUGBdoExASKBNIEsASKBIgEdAScBOwEKAV6BRgGrAZICHIJPAwODLAN2BH4EmIUthU4F5IZAAbwBfAFBAYEBioGFga0BYoFUgWcBYoFeAWIBQIFtgR4BXwGcgV6BHYEYAROBHQEoAQ8BaAF7gXyBQYGmgYsBgQGFgbyBZIGiAccBwQHkgaiBrYGpAbKBhIHfgaeBkAGUgYKBkQGuAbyBgYH0AbOBjIHdgeOCOQHbge0B94GHgaQBnIG1AaSB7oHwAeYCPQJwgmaCdYJ4AmqCmAJTApYCa4KSgsICsgJmgkSCXYIYAiCCWoKIAzeC9wM3gp0CgwK1gjoB/oGBgfuBhwGPAbyBSgGnAW0BGQEngTsBDgFOgWIBXgFjAXsBdwFFAYoBrQFUAUqBWIFiAU8BdoEZgSGBEwEcgRwBBAE2AOwAzgE1gRCBeoFyAeGCIQGfgVQBVAFUgWgBRAG2gVkBSgFHAWyBWYFoAV8BVQFyAV4Bv4GpgamBrYGVgYsBgQGAgYABpAFbAXuBTwGBAbIBbQFoAV8BXgFeAWKBZ4FxAWuBYYFGAU8BT4FMAV6BZ4FigU6Be4EEgXsBNgEAAUkBewE6gSwBHYEtAQ+BTQHLAe+BWgFjgXwBVQGkgbIB1oJVguQCyQKhAn2CcgH5AVoBfIE2gTEBHgEnASKBGQEigSwBJwEnASKBP4EKAV6BS4GYAbuBrAIeArMCl4LGg2sEhoVuBecGXwb4AVOBgYGKgYYBhgG8AW0BXgFGgU8BRYFFgUWBcYEtASIBbIFugR4BHQEYgSIBJ4EEAU6BWQFogXyBd4FBAYCBsoFyAXKBVQG3gYEB+AGkgZ+Bt4GzAZ+BmoGZgb2BS4GjgaOBkQGVgZ+BpQG3gbOBmgHpAeEB3AHzAfKB84GVgZaBkAHygfOB74HwAdiCEoJOgkECQIK9gqiCbQIpgkACRwJTAoICxgL1glMCSAJiggCCcIKlgy+C9oMHgu0CnYKDgowCXYHDAfwBh4GzAV8BZ4FBAXYBJwEdgRkBJ4EtAQSBU4FdgWeBZ4FjgWiBYwFUAUoBTwFZgWwBYQFrgQCBO4D6gPYA+gDEAQQBE4EzASMBogIHgmeCWQIDgaOBWYFngW0BcoFNgZoBUgFPgbCBvQFLAZQBsoFqAVWBsIGkgfsB0IHpgZ6Bi4GLAY+BmIGPAaoBd4FFAbKBaIFtAXYBbIFZgV4BYgFLAXwBPAEmAVmBcYFOgZQBhQGeAWSBNoEAAXsBMYE7AQoBSYFAAWwBHgEDgXcBEIFRAVSBWQFjgXwBSwGMAbCBtIIpAqSCrYJxggiB6oFPgXuBNgEsASKBIgEwgTmBIoEwgTWBLAEsAR4BOwEFgVsBXIHcAiyBxIJVAo0CpgKOAxGEeQVwhg4G1QbGAYGBgYGLAZABmQGBAagBWYFmgU8BdwEOAU4BbYE7gQuBZ4FcgUOBWQEiATCBMQE7ATuBAQFxgWYBhgGygWiBaIFkgW2BQQGGgZ8Bu4GtgZsBt4GAgd+BlYGQAYuBlYG3Aa4BqIGRAZ+BvAGBgfOBi4HagdGB2oHfgdCB8wGfAamBn4HvAe8BywISAhECToJXgk+CZwKEAtiCRgImgj6CCIJBAkGCSoJ7gj+CFoJ+giMCNoJhgvsCmQNXAvKCqIKPArCCR4J1Af8BsYGHAaUBT4FAgUEBQAFngRmBNIErAR4BOoEAAUCBSoFigWyBaAFUgUoBSgFZAWMBSwFjAR0BLoEIgTWA+oDNgQkBHYEhgW2BugIJglKCKAIHgf2BaIFoAW0BaIFcAXiBRAHiAfiBloG3gbMBpIGfgYeB4QIUAhuBywHzAaABmgGQgYuBlYGxgaKBhgG4AUABsgFtAXGBaAFeAVQBSoFOgXsBMYEBAVSBdwFUAZQBvAFsAUWBSgFPAUWBRIF8ARgBTwFFAXEBIoE1gTEBNoEFAU8BVQFogUYBmYGQgamBiYI5AfqBjgGqgUwBfAE2gS0BNgEsgSwBIoEngSeBIoEngSwBLAEwgSeBOwETgWOBWoGggfMCPQJcAy0C8ILaA7wEMQUbhkeHKAbZgYsBkAGVAZmBkAG3AVUBVIFdgU8Be4ExgTKBCgFrgXWBcQFPAXGBJ4EwgSgBPwEEgUmBRYFaAXwBQAGtAXIBQQGYgYEBtwFtgXgBXwGpAakBsoGuAaiBnwGVAZ6BmoG8Aa4BsoGoga2Bt4G8AZ+BqYGBgcuBwoH+gauBpIGagaUBqAHyAckBz4HFAiUCWIJjAmECTQLggtmCYQIJgiKCCAJOAnsCPwI6gj8CA4J0ghQCCoJhApWCmAL6gsIC2ALogoUCuYJLgkICLAGXgcKB1QFBgUuBooFKAXsBGYEAgQmBIgEnASyBO4EPAVmBcYFsgU+BRYFUgUABuoFxgROBCQEsAPCAyAENgQSBE4E/AQgBbAGNgYSBtwHUAjOBuAFpAWmBQgGjgbuBvgGDAcaBxwHfgekB4wHHAd4BzQHHAeUBoAGuAYEB8oGogZoBkIGaAZoBkAGGAa6BewFtAWOBYwFZgUqBRQFFAUABcYEJgV4BcgFAgbKBY4FVAUsBYgFngWeBQYFKAVQBSgFFAXsBLAEsgSeBO4EKgVmBcgFKgZ+Bm4GRAb0BeQFugVWBSoF8ATGBNoEEgXsBOwE2ATsBOwEEgUABewExgTWBJ4ExATEBBIFKgVWBdIF2gZaCDwLGg7kDwYRlBJIEzgWoBlUGwgbMgYsBlIGegZUBhgG7gWMBXgFUAUqBSYF2gQmBT4FVAVSBWIFJgWgBNYExATUBKAE7AQ4BTwFnAXGBXwFegWOBSgGwAbeBXwFfAXyBWoGfgZ+BpIGkgZqBnoGVAZ4BlYGpAamBrgGfgaQBpAGagZGBlYGkga8BugGMAgaCNQGugaUBuAG+AaSB4wI+AjOCaAJzgquC0gKQAuGCUwIRAgqCewI4AlMCeoICgniCIYIrAi+CDgJeAkICmoMpAvyCk4LSAs4CsIJ2AhsCDIHRgamBRoFFAX0BBgFrgXUBSIFKAQmBDgEYAScBPwEFAU+BfwF2gV4BRYFZAVOBjYGtAQ4BOwDwAPAA+gDEgRKBDgEUASuBOAEBAUyBaoGgAhSBzAGQAaOBi4HQgfmBpAHkAfmBlgHuAeiBwoHugamBpAGaAYuBkAGtgYUB7gGfAZoBkIGMAYwBnoGigYEBsoFtAWgBaAFxAVkBSgF3AQSBdoEFAVkBbIFogXYBXwFngWcBVIFfAUQBrIFVAWKBSoFAAXsBMQE6gTIBFAF6gUEBkIGXAbCB8YHXgfyBVQFKgUUBe4E/gTGBP4EAAUABewE7AQSBRQFKAUoBToFKAUCBdoE2gTGBBYFagUKBgoH4AiaCu4LcA7kET4VxBY6FwIZqhuAG/Ya/gYuBhgGQAZ2BgQG2gWgBYwFZgWIBU4F8AR4BcgFDgYaBdwE2gSeBLAEigScBJwE1gSiBP4EPAWcBWYFeAVmBY4FygWgBXwF8AV8BhYHBgfOBvIG3gZ+BmoGQAbkBVQGpgb0BhoHpAZWBmgGWgYUB4AGfgYGB3AHmAlQCYgHjgcaB4IGpgYwB64HqAj+CHAJZAmSCbQJGAnOCJgHwgbMBz4IdAmSCb4I5geYBwoIkAg6CGQJOgmKCYALNgtSCgQKBAriCH4JsAiSCOwHVgaYBdYFPgUGBTgFPgWaBf4EYgRwBBYETAR0BHgEEgUoBXgF2AWMBRYFGgUSBngFiAQUBEgE2AOaA64DIAQ4BBIEEgQ8BMIE7gRkBTwGcAY4BmgGbga+BiYIFghIB8oH3Af6BmgHRgf4BqYGfAZABvQF8AXKBcoFLgYyBlYGVgZoBnwGtAaOBmgGQgY+BigG3AV8BcYF7AWMBTwFAgUUBQAF8ARiBYoFZgVoBbQFtAV6BVQFngW2BewFxgXEBWIFFgUABcYE7AQ6BYwF9gWiBioH6AZoBywHfAaQBTwFFAUABQAFEgUABRQFJgUCBf4E2gQUBSgFUgV6BWoFlAW8BYIFbgUiBVoFrgbmB7AHUgnQC7wOehHMExgWNhkeG1obohwMHGwbUgbeBbYF3gUEBsoFegV6BcQF1gWKBRYFGAXYBSgG8AWKBfAEEgXsBIwEnASIBIoEwgScBKAE7gRQBbAFfgVWBYoFoAV8BfAFZAbIBvQGeAccB0IHMgfOBs4GlAYeBmoGBgd8B3wHzAZuBoAG4gZ8BywHlAbgBjQH/AdwCGwIvgcwB7wGlga+Bn4HRAhKCNIIxgiOCeoKeAisB0IHxgUWBsYINgqwCAgIhgZuBggHhAeuB4wHzAgeCEoJVAm+CSAJyArKCE4ItggMCA4HJgYyBxwGbAX6BdAEuATaBGQEYAR0BIQEKgSEBGIE+gT+BMwEvgWaBRYFGAX4BdoEAgQQBF4EzATYA4YDsAMmBEwEAAQmBGQE7AQ+BZIFWgaaB/wGjgcyBzIHRAcyBzoHbAccB0QHWAcKB5AGUAbgBRYGtgWOBaIFUAZUBo4GegZ8Bo4GfAZCBlIGQAYYBgQG8AXIBaIF2AV6BWQFTgV0BWAFFgU8BUAFeAW0BSYGygW0BbQFkAWOBZAFoAV4BT4FPAUUBewE7AQWBaIF2AbmBlwHSgjSBgoG3AV4BSoFFAUABQAFAAUUBRQFKAU6BfAE8ARABVQF8gWUBvwG0geUCEoIaAgSCOwG/AUwB1oISApUDeYPwhOGF3QZaBuWHNQcIB1cHNAbjgV6BaIF3AUWBiYGegVSBVQFZAU8BQQFPgXuBSgGygXWBTwFJgU2BbIE1AScBLAEsgSeBMQE/gQEBaYFCgcUBjAFngWkBT4GHAZqBqQG4AYcB24HPghuB7oHKAjQBqQGCAeQB2gHwAY+B2gHogfMBwwHqgaoBkIHYgc6CCgJRggmB8wHygciBwAHpgeaB24I6gh4CuYJ+gcQB8QHKgfoBWoHDAi+B1gH9gXgBUgGggecCBoHUgjYCMwHtgjWCJgJogqOCaIHigeiB64HLge6BqIGHgZkBiQGsgVMBWQEUASIBK4EhAQUBAAEOgSIBLAEogTGBNgEAAXuBHYEEgT8AxIETAQgBHQDtAPEBDIFPgSaBJ4E/gR2BcoF/gbqB/IHLgi0B64GngaYB44IvAf6Bm4HCAjYB0QGbgXGBSYGyAXEBZIFUAZUBmYGLgZmBmgGVAYuBhgGGAYYBhgGFgbuBbQFjgWcBWIFFgUEBQQFPAVQBZwFkAXcBRYG3AXKBSgGFgbwBdoFfAU+BVAFTgUCBe4EAgUIBagFIAcMCB4IygeiBsoFZgU+BSoFKAUUBe4EAgViBTwFKgV2BX4F5gXIBiAGPgfCCMgJlAqgC+4K2gnCCLoGvgWsBrIHggiADQ4SeBUCGe4bSh1MHk4etB2yHDYcYgV4BewF8AUCBrQFZgWKBYoFUgUWBToFQAXaBfAFtAV2BQIF2ASOBNQEsgSeBOoEEgXwBNwE7ATwBOoFrAbuBXgFfAU8BsYGMAaMBmgGWAbOBoAHrghgB+IH1AhWB4IGGAdkB9AGGgcMBzIHNgccCK4H8gfsBkYHHAg4CRoIugjGB6YIXghaCEAIJgc2B+IHOAj6CPQIJgeoBvYGvAfUBZAG9AYwB9AHqgXwBYIG5gfOCPAHHAaeB7IH7AbkBwQJeAhACGQIsghkCgIKmAc6BkwHhAcyBvIFJAaKBbQE1ASaBHYEdAReBCIE7ANKBJgEiARiBJwE6ATCBDoEEgT8AyIESAT4A2gD6ATQBSYFZgQMBewEtgRgBXoFuAXEBT4HNggmB0gHLAgGCUIJ1AcyB+AHogiAB0AGegUsBaAFngVCBbQFKgYYBiwG8gUYBiwGQAZ2BvQFKgZQBjwGAgbIBZ4FZAU8BQQFOgU6BSoFZAUaBaAFJgZQBvAFpAUYBkAGZgZ2BhgG7AVkBTwFKAUCBRYFigUEBuYGqggICuAIiAbgBY4FZAVkBXYFKgVOBSoFPgXUBXgFGgWCBeYG2ggQCQ4HrgZyB+IIRAreCuwIPAcSBrwFDAbkB5oJLAtGDRQRBhZCG9IdBB8EIBogrB/IHSQdBAU+BcQF/gXqBXgFGgWcBWYFrgUqBVAFjAXcBdwFngXwBMQEsgTWBKAE2ATYBLQEYAXkBcAFGAXcBDwFLgUsBWQFfAVQBuwGagYwBkAGMAaQBvYGggcyBzAHMgeSBjAGaAZqBm4GMAemB5IHOAegCPAIBAlUCE4HggfEBzYIQAmuCB4J6gj+CNQIxge+B2IHzgfWBx4ISAeqBkgGRAYABhgGQgZYBlYGRAXMBTAHBAkcCfgHxgV0BUIGRgb0BjwH8gdQCdwKqAm0CgIKzgd+BiAGxgZoBuAFyAWeBSgFtARABIgEdgQqBAAExgPYAxIEcgRMBCgEiATABAIEfgSwA64DvgNkAwQEugWuBdwEVASeBDgFFgUoBXYFegXqBb4FOAZ4B94HIgjkCGYJ5gfQBiIHwggwB7oFTgXuBE4FYgU+BcYFAgbwBQIG8AXcBcoF3AUWBgIG8AXcBbYFoAV4BT4FPAUoBRQFAgU8BZ4FSgaOBWYFtgVMBsgFkgV0BmoGkgYwBgYGygU+BRYFPAUEBVYFugXOBnAITgqwC8IISgbuBWYFUgWgBbAFPgV2BXgFigVWBXwFygWsBuYIZgoSCbAHNAfABsYG5gdeCHIHlAb0BfQFvAYsCTgLVg2eD3wRrBX0Gp4fFiGqIfIhfCB8HtgdPgUqBfIE8gQEBSgFKgWKBWQFYgUEBWQF2AXwBQAGVgXcBKAE7AQmBQAFOgUUBXwExgS4BCgFhAUUBcgE7AQCBTwFiAWiBSwGwgaKBi4GVAZWBroGsgcsB6QGjgYcBggGCAYcBpQGfgcqCMwHXAdQB5wH/AdcCDAIYge+B0gIwAjUCOwImgkiCgwKbgkwCUYIigeWB/gHLgjIB9oGuAUwBaAFBAayBmAGMgXyBUIHKAnkCO4I1geqBToGZgZcBuQHGAoKC14L0AokCHgHsAZCBqYFvAWcBjwGkgW0BcYFiAXwBO4EEgX+BOgEmAQQBMYDSARKBCYEYATSBOwD1gOYA4IDTAOMA2gFUAX0BBQFEAVqBIAFhAXwBDoFPAVmBbQFUAbcBkAHBAg2CIIIGAj+BVgGxgfiBqQF3ASMBNgEyAQUBXgFtAWgBbYF2gXIBdgFjgWOBaIFjgWMBWQFUgU+BSoFPAUoBRYFKAVQBXoFJgbaBVQFZgXGBZAFpAUsBpIG0Ae6BrQGOgYsBQQFdAVoBdIGqgaaB+oJCAwQC6gIWgbKBVQFeAXYBXoFUgV4BXoFoAW0BTwGlgZcCNgKvAqeCSYJwAiwB7YGygaoB2wHpgZCBkQG0gYuCMAKCA7YETITTBYGG7gekCH2Imgj7CD6HiweZAV2BWYFZgUqBQIFKAVQBTwFBAUCBWIFjgXuBSoGSgZ0Be4ETgV0BSwFeAWcBSgF7ASyBMgEFAUABdgE2gQABd4E9AQIBUQFgAW2BQIGZAYwBmoGFAdWBuIF8gUIBowGaAaQBiwHfAdIB0oHKghUCPgH1gfACOQINgj6B0gIwAgMCRIJ6gmECioKjgmaCZIIuAiwBy4IaAhuB1oGpAVSBQYFZgWCBmwFsgUsBnAG7gdMB6gH+AdeBYAFPgbmBdwHvAnuCTIKMAvuCLIHuAe6BuQFzgUsBuAF8AXyBRYG7gXEBXYFZAWaBU4F6ARMBNgDxAMOBBIEPgT6BBQEngM+AzgDOgMSBCYFKgViBXgFrAXsBDIEsgTEBP4EAgViBYoFkAW0BYIFygbqBwgIOAgeBoYFxgYyB/4FtARiBIgEigTYBE4FeAVmBaAFsgVmBWYFYgVABfoFjAVABT4FZAViBT4FiAUqBTwFUgWKBVQFyAUABnwFZAVoBdwFPAYGBjAG8AbIBsYGAgYsBTwFUAUgBd4GHAhACC4LAgysCZYHRAbcBY4FoAXGBYwFVAV6BdgFygW6BX4GOAcuCb4JUgkQCuYKxAo8Cq4JEgk8CMAH+gaUBuAGmgdECXQM0hAQFIoWThd+G4AfuiHeIgAksiKaIIQfeAWgBQIGmAbaBRgFFgUWBTwFJgUEBVAFigWgBdgF/AUGBe4EYAVSBXYFoAXaBZwFAgXYBOwEOgU8BfAE7gQoBYoFFAY8BjwG7gV8BWoFFgaGBvQFBgaqBSgGCAaMBsoGtgZsBvQGMAdEB1gHhAdCCB4IOggECoAJ0AhKCFwIvgjECBIJ/Ak+CvYKLArACpQKdglKCHoH9gdsB7gGDAbIBToFuASIBRoFxgV0BhwGzgZ+BnwGQAZWBdoF0gY2BSYGUAkuCUoK9AoqCvIIsAi2BxgHyAZUBuAFdgZoBgYGFgYCBnwFngVkBRQFjAROBEgE1AOiAzwE1gRKBcQEwATiBNgDtAPiBEwFdgWMBZ4FngWEBcQEiASIBJ4E2gQ8BUAFrAUWBaQEUgWCBZIGygbyBQ4GVgVABdwEnAQmBCgEdgSgBCYFYgV2BXgFigUsBWIFGAUYBXoFegWKBYoFngVUBXgFZAU+BVQFoAW0BY4FkgUoBgAGaAVmBQIGsAYuBvQF4gXyBSgGagUqBTwFeAW6BRQH1gn8CHQKNgkoB1oGBgbuBcYFfAWOBbIFsgWiBfAFUAZGBg4HkAgaCU4IBgiKCWoL/AvgDDAM6AssCjwJNAj8BhIH6AhkC6gOjBH+FVgZuBrAG4YeqiECJPAlmiXgIjYiZgWOBdwFPgYkBlYFrgVkBTwFGAV2BWgFVAUEBZIEygQUBRQFPAU8BU4FjAXYBbIFUAUCBRYFZAWwBXYFYgUqBaIFnAbGBmgGPga2BYwFkAWkBbgF9gVQBh4GaAakBvQG4AaSBswG9gYKBzIHSAeEB3QHcgjMCUQITghuCDoIrAj8CBQJwgkACioKPAqyCtgKggreCJYISgjCB0wHDAhWBgoFjATaBCgFjAUUBs4F6AbOBaQFagUWBVYF9AZmBTwFfAg6CUwJsgiKB/wG5AbQBhoHygZUBvQFQgZGBy4G8gUUBqAFngV4BSYF6AR2BEwEygN0BDIFBAVKBcYExgSABbIEiARABJ4EcAWKBWIFOAXGBPoEZARiBJwE7AQ4BUoF7ATCBHgE6ASqBGAGzgUIBVIFuASgBJwEmgQmBDoE/AQQBaIEAAU6BSoFYgUqBWQFZAWMBcYFxgVmBVIFjAWgBcQFegWOBQAGKgYGBvIFKgYsBj4G2gVoBaQFUAZmBmQGKAZ8BWwFtAWMBVAFfAWWBroIJgpABwAHrAYeBgQGyAWiBXwFsgXGBaIFyAW2BfIFagZCB2IIyAggCIgHHgjkCAgJ+AnUCxIOlg00DLAL2AnMB/4HegnoC7IPchO0Fhgbsh6MH1Ag1iEQJRgofieuJJYjxgW2BZIFyAV8BYwFsgV4BWQFPgW0BTwGKAagBRQF2gQ2BdoEEgXsBLYEPgWOBXoFUgViBVAFegWgBXoFYgUaBbQFVAZoBkIGVAY6BqYFygXMBVQGFgfgBhYHugbiBlIHGAemBqgGQAdYB5YHCAjQB6wHhAimCSIJ5AiYCKoI6AhwCYoJsgn+CdoJFgqcCp4K1ApaCkwJWgl6CYQIMAjSBjwGzATEBAAFTgWeBZAFYAa2BagFEAa6BMoE2gWqBHwFUghOCsoIgAi2BmAG/gV6BiYHfgYuBk4G8gVSBgQGyAW0BXoFZgWEBZAEeATABIgEsARuBQYFcAWkBJ4EsgTeBEwFXAWeBBoEeAQgBdQEYgTgA5oEhgRgBIoE1gSwBDwE7AMoBFIEaAQ6BdAGhAb2BMAFmAXMBJ4EdAQ4BDoEDAX8BHgExATGBO4EYAVQBYoFjgXaBQIGyAVmBWYFoAWgBY4FoAXaBRgGVAaMBnwGVgZWBmYG8gWkBZAFygVQBi4GBgaQBQQGdgY4BjAFtgWIB5QJvAmcBkAGBgbcBcgFpAUABuwFpAW2Be4FAgbwBRoGpAaKB2wHEAcyBzIHcAfsB6QIBgrkC2oOxg9kDtAN1gseCkYJkArUDIQQZhUuGbYcViCmIkgklCUAKEoqGikYJzQmFgYqBkwGygWOBcYFogWgBYwFegW4BdQGjAY6BnYF3AS0BJ4EyATsBPAErgXsBdgFoAWgBY4F2AXsBcYFQAVkBbQFZAZUBlQGjAYcBj4GeAaOBroGrgccBxwHLAcaBwgHvAamBswGQgeUB2YIfgjoB9AHEAj4CDIJrgiYCJoI/AiICTgKAAruCdoJJAruCbYJ7gn4CeoI1Aj6CPQIcAi6B3IHVAWOBMQEyAQ8BYwFpAWmBb4GmAYYBYIEUAbuBLoEggauCU4J5gimCIgITgdkBVAGYgY8BsoFVAVUBY4FtAWyBYwFdgUWBbIErgR0BEAENAU6BTwFPAUUBe4EFAVgBVAFPgUmBQwFBgS4A7QDOASqBHYEdAROBJoE1gSsBNoDjgOqBGoF2ASSBGQFmgWkBE4FYgXwBSAFYARIBBQEQARiBFAEnATEBOoE3gQsBYoFtAUCBvAF2gWOBdoF2gV8BaAFtAXcBRgGegaQBt4G8gYCB6YGagZkBvAFpgUcBqoGpAbQBZoGVgYGBmYFUgWCBRAGXAbyBbYFogWiBbQFyAW2BdwFAgbwBQQGBgYwBjAGaAaCBqYGzgYIB0QHhAemCBoKJgtUDJ4Nzg+cEFQQtA/QDX4LdAt4DcIRIhg0HYog3CJeJLYldigaK/Qs+itsKv4oGgY+BhgG3gXcBe4F2gW0BcYF2AWSBT4GKgbcBWQFKAXsBI4ESgVOBTwFaAWQBaIFogW0BbQFkAWkBSIGegWwBZAFPAZCBmgGfAZCBlQGjgaiBpIGzgbMBvIGvAaoBs4G4AbyBrwGHAeAB9IHVghCCJoHrgcmCHQImAiYCMAI6ghQCboKUAoqCtoJ2gnECbAJmAnoCBYIIggQCDYIogjOBxYHfAW2BJ4E6gQoBZ4F/gXcBbgFkgWuBRYFvAR4BFAE1ASmB/4JtggICTQIIAfiBUgFQgXGBewFZgVABbIFyAV8BXgFPgUABegEdgROBHYEtATKBE4FPgViBWIFZAV4BXgFigViBQQFDgW+BLYDEgTkBMIEmgROBHQEiASGBDgE2AM4BMQENAUiBcYEVASuBAwFUAQEBOADzAO6A2gEJgV4BIoEtATIBN4ELAWwBXwF2gXwBdwFpAXIBRQG8AW2BY4FogXaBQYGVAaQBvIGBgfiBgYHGAeiBiwGGga8Bt4ISAhqBhwGogbCBn4FVAVkBXoFtAW0BY4FoAW0BbQF2gXIBfAFBAYEBhwGggZkB/IGgAakBpQGugb4BiIHggfsB/AIwgqWCxgNwg16DYwOIhDWEJQQQg34DR4SWhcuHSojxiZkKAApAitoLXgv+C6CLTArKgYYBgYGGAYqBsoF2gW0BaIFxgWiBe4FtgVoBVQFeAUWBbIEJgU8BWQF2gUWBvIF3gXwBSoG8AWiBY4FLAV2BWYFtgVOBmYGjgagBmYGaAZ6BnwGogaABqgG8gYYBxwHHAccB9AG5AZ+B4AHmAfkB9AHNAiqCKwI0AiYCNII6AjuCMgJfAr6CgIK6gnECZoJEAkqCGwINAgKCHIHpAcqBwoGxgWqBcYEngSiBCgFjAXqBbIFoAXGBdgFrAW0BFAEVAR2BSQJ/AiICEYI4AcIB2gGHAVSBbIFeAVSBbQFAAa0BZ4FUAXaBMIEZAR4BNoEOgV0BXgFeAWKBYwFigVkBXgFigWKBWIFKAU4BcAE3gNeBNAETgRMBE4EdARiBHIEJAS2AxQEYgS0BMAEJgRIBBIEtAPwA0QFLgaCBYgGzAa8BOwElgWwBegFEgbsBaAFtgXuBe4FyAXcBfIFPgYYBtwFtAWkBTwGfAZ+BrgGzgbiBi4HQAeSBh4GaAaUBugGrAYcBtYF8gbeBggG3gV6BXgFjAWyBYwFoAWiBbQFyAXcBd4FBAYIBqwGBghCCEYH0AYaB1YHSAcICDQIEghOCM4I/AlwC9ALVg2SD+IR3BNiEioV7BLcDhoRphVYGmofpiSWKAQq7ioeLNAt4C4mL8wsGgYaBkAGZAY+BtwFygXcBaQFkAWOBdoFkAXIBdwFOAbABbQE7AQYBXoFFAZmBrAGQAZABngGPgYUBqAFGAU+BWQFQgW2BQIGPAZQBuAFGAYGBhoGfAamBvIGCAf2BkIHMAdWB0AH5AZ8B1gHWAemB74HtggICdAIlgheCMAI6AgSCdoJgAvsCu4JsAmICXIJ6ghKCG4INAjQBxoHNgbWBaYFfAU8BbIEngTEBLQEFAVSBUQFoAWkBcYFoAVMBbAEdgSWBFYHbgmaCCAICgjgByQIhgUEBWQFZgV4BaAF7gWgBWQFTAXEBIwEsAQUBZoFigV4BZ4FegV4BYoFUgVQBVAFUAU8BTwFKAUWBSQFXARUAzYEEgROBIgEwgR4BMAEYgSqBJgEHgRCBUwEwgOIA4oDJARwBDAEAAbSB6AHagZoBRgFCAWcBVYF3AWABY4FtgXcBcoFtgUCBgYGVAawBgYG3AW4BQYGsgZ+Bt4G4gYaBwgHGgeCBqIGzgYOBzgHEAdeBjwH/gc2B8AGDAeCBXoFigV6BYwFxgXIBdwF3AXeBQQG9AWABooIYgkCCUoHHAcyB7oHDAisCG4JsAnOCRQLvAw2Dv4OcA8iEygVlhdwFVoV5BaSEy4SPhQAGMAbmB8MJDIm9icQKcopwCp+LPwsoAaOBlQG9AUWBqYF8AU+BmIGKAaQBewF3AUUBu4FxgUsBWoEAgW0BdwF3gVABlYGVAZUBnoGPgbwBYwFUgV4BYwFfAW0BVYFVgVoBXwF3AXuBcwFjgYCB+IGGgcIBzAHHAcwBy4H5AZUBwgHCAceByAHqgcwCDIIDgg2CMAIwAjWCLAJLgsqCp4JcgkACW4JMAlcCFgIHAjuB5oGmgZwB5wGLgZYBdwEtAQgBbIEogRgBQ4G3gUmBqQFngUoBXgEhgSMBM4FIAeoCMwHpAeCB+IIAgcKBU4FmgV2BaAF3AWIBSYFsgRoBOwE7gRgBZ4FjAVmBaIF2gWOBYwFZAV2BWQFUAUYBWIFPgVOBUoFXAQ8AwoE7gOsBLIEWgWyBNQEUAR0BHgEZgXkBKADdgOcA9gD8gSYBN4DDAUgCLQHagZQBgAGigV0BR4FcAZkBvIF8AUWBvAF3gUqBkIGfAZ6BvQF8gUUBvIFVAaQBtAGQAdCB+YGHgdAB+YGhAfmCNoJFgp4BzAHkgd2CKQIdgZkBsgFZgVkBXoFtAXcBdwF8AUGBj4GLgaUBiYI1AfQB0YHRgeAB/YHcAgACe4JigueDHAMgA8GERYS+hBCEywXzhoQGCgV0BakGOAXVBaYFtAYohtGHwwiRCOAJEwleCaiKOwqfAZ6BmYG8gXyBQQGUAYsBkAGLAaiBZAF7gW4BaAFVgV4BSgFUgWoBjwGugWcBrQGfAZoBmYG8gXcBWgFjAXGBaQFJgY6BqIFjAWiBdwFuAWkBbYFQAa4BvQGHAcKBxwH9gb0BuQG4gbQBqoGvAb2BvgG6AYiB3AHvAcOCBgJvgiGCLIIPAkoCUoJNAmcCKwISgiuB3IHNgfYBvwGTAhyCyIKzAe6BpIFLAWQBLAEwgS2BGYFAAYoBrYFngU6BXgEPARUBGAFgAXOBcwFKAYeBgYHEAcyBf4E2AS0BFAFfgbOBFAEaAQ4Ba4FUAUqBVAFeAV6BRAGEgagBXgFZAV4BWQFUgV2BXgFdAUoBeoE2AMAA5oDSASsBHgEDgVkBIgEdAQ6BBIENgSQA8QDbgReBBQEPAQ+BMoDtgQkB94G0gVOBiYGGgXMBIgF4gWgBngG8gXyBfIFUAYcBqIG3gZ0BkYGRAYIBgQGGga2BngHVgceB34Hzge+B5wHUgiQCqIN7gvYCLAGUAZCB64GygboBrgFZgV4BaAF3AUEBgYGQAZmBlQGVAZWBqoG9gZEB1gHgAe6B+gHwAiyCVgKWgyqDrYPEhGOE1IV2BREFKQXiBsAG6IYuBYsGUwcWhq+GBIYIBrWHHYeVCByISoiLCMaJZYneAYKBiwGBgYqBhYGBgYYBmYGiAbeBbYFKAbwBaQFAAYWBp4F9ATqBaIFogUGBngGegZ6BlIG4AXuBY4FxgXaBcgFBAY8BhYGzgVkBowGeAZQBswFCAakBggHMgdEB1YHCgfSBlYHfAdWB0QHDAdGB+4HgAdsB5IHXAeEB/wHNghwCIQIwAjoCNYIwAhgCDoIOAgKCNAHvAf0B+oHQgniDFYNjAveCAgH4gbgBLAEsASOBGAFpAUABrQFaAUqBdgEaAT8BCgFhgXIBC4EaAQEBbwFTgasBUAEOgQ6BFQE4AXoBAoE/gScBbIFjAVQBSwFigWeBXoFjAV6BXgFUgWcBZ4FZgWMBXgFKAXuBNYE1gP+AoYDIAQmBCYEvAQCBE4ElgRsBNIDQAMABIgE/ATWBK4EngSiBYwECgQQBnYGyAWiBegFGgXeBJ4FBgagBlYGGgYqBuAFPAZCBroGpAewCKoHwAeQBhoGCAZWBioHQgcOB84HNAj4CEwJ9gkWDDgPrg1eClAHLAcEBzYGtgb2BbQFegWyBdwFFgYsBnoGjgZoBlQGVAZWBpAGlgb0BjAHbgeqBxIIFgk0CzwLXg2yED4TnBPSE/QVxhfaF34aBh7qHfQcXBrMGXgdXB98HewZ1hkSHLYe3CHmI7YkwiQcJTInaAZ6Bi4GLAYYBuAFBAYGBggGIAbkBcwFKAYoBsoFKgaKBgAG4ATeBD4FeAWkBfQFLAZABkIGUgbyBcgF3AXKBdwF8AW8BRoGigZ8BpAGfAZUBvIFQga8BpAHpAdaB34HXAckB4AHbAdaB8wHBAiqB74H4AeUB7oHuge8ByAINghKCEwIhgjCCNIImgiqCAoJUAk4CPoHEAiuCO4IQAouDJ4MwgoSCOAGdgYWBXgEiATEBDwF1gWiBaIF2AWyBVAFXAVKBe4EIgWqBOoDEgS4BJAGjAVGBfAD/gP+A/AD9AMMBDgFnAV8BaAFsgWcBT4FUAVQBT4FZgWeBbIFZAU+BXgFoAW0BdYF4ATuBBAFNgQSA7wD1APoA9YDEATqA1wE/ANiAxYDxgOSBUwFFAX+BLAEQAQ4BboFDATeBOgFHAUsBeIErAVkBaIFZAZoBmYGQAYqBt4FzgVCBqYGcAdOCTIIEgeEBkQGUAYcBm4GCgeABzAILAiGCaQKYAx0D64P4Aw6CsYHaAdwBqYGNgfiBdoFogW0Be4F4AUuBrIGaAZCBlQGVAZ8BqQGBAfUBiQHvAcmCDgJ0gkqDHwNqg3YEXQVfhZiFaQWYBlyGiQd0iBYIeggKB6WG7wcgCDwICwcUBpeHMoe5CEOJbYnKCjoJzApagagBlYGQAZABiwGZgZmBn4G1AeuBzIGzAXKBcgFzAWKBiwGaAXwBDoFZAXaBTwGLAZUBnwGjgYqBpIF7gUEBggGVAaOBqAGfAZ8BpAGkAZoBgoGyAYwB94HlgeAB5oHtgiiCOIHlAduB7wH0gfiB/YH4geEB5YHlgfAB4AIvAiqCNII2AhICdgIhgh0CGIIUAiECDgImggGCiwKZgteDPwLZAnoBvYFyAU6BYoEPgSsBOwEZAWMBaAF3AXIBVAFoARQBGAEJASyA3QDsAMeBfAF+APkAxgEGgSOBCQF8gSwBUwGBAbIBY4FngVSBTwFUAUqBTwFrgWMBZ4FUAUYBXYFsgWgBfwFUAUUBSAFRATwAqoDdAOaA4gD5gPWAyIErAM2A4QDlgT0BT4F7gTGBMQETgRqBBwG/ASgBFAFMAUgBjQFpAWoBcwFeAZYBlgGQAb0BQYGQgbKBuIG/gbeCGII2AcICAgHHgZGBvQGNgf2B2QIhAkmCnQMIA8EEDwNsgpWCV4IlAd0BgQHkgbeBbYF7AW2BdwFBAZSBmgGVAZUBlYGaAZsBqgGEAcKCG4IGgiGCboK4gvYDOwONg7yEOYTXBbEF6AZmBt2HeIeyiKUJIwjCCLOHgYdJiDcIk4e0BrwHJwe5CBMIzAlZid0KCgqpAaABrQGVgZABlQGZgZABkYGjgd+B8gG4AUEBsgFkgVQBq4GlgZkBfAEPgW0BQIGBgZoBtwG8AYuBpIF3gUyBsgGtgbcBpAGfAaQBpAGkAagBmgGygZUB8gHogeCBzII4AhECIQHkgdIB6gH4gfQB+IH4gfQB84HqgfkB4IIvAh0CPwIrAnCCYYJwgj4CPgIsgh0CZ4IxAiyCRQLIAyyCu4K+AgUBqQFsgUqBdgEYgTcAyoEIgVQBYwF7gUSBpoFQAQOBOYDdAOsA3ADJgPUA6oDCAS+BUgG/gUmBnQGPgZ4BnoGYgbeBaIFjAUsBRgFUAVQBRgFUAVSBWQFPAUUBVAFeAVSBXoFZAUmBRQEBAOCA+gDsAPCA64DnAPWA0QEmgP8AkoD7gPsBDoFNgXsBCIFPgRSBNIFaAR6BHgFygUsBvoGLgeOB1AGqgbkBhoHfgYuBnwGBAd6B8YHNgeoCMYJygnuCaoHTAYuBxwITAgyCLAJXAoaDdYP7BGWD3gMfAs+ChIJ7AeEB34HgAYIBsoF3AXuBbgFKAYuBmYGVgZ8BpAGpAbiBmwHbAiWCTYKvAn8CmQNlg5mDqQOYA+KD04RehPcFRwYBBrAHJYfYCOoJnAm1CU2IjofWiLAI9QeDBuKGxQd0B/kIBwiuCQcJ5gozAbKBrgGogZWBlQGVAYsBjAGFgdQB7YGCAZgBtwFoAWQBZAFjAXwBNoEPAWMBcgFGAZWBqgGOgd6BuAFaAaEBxgHSAZ8BlYGfgZ+BpIGkgZqBgoGRAa0Bm4GcAZGB4wIaghMB1oHbAcyB4AHpgduB1wHugfQB+QH0AfSB0YIXgh0CCYJJAosCiQKuAjYCNgIegnSC3wJ7gh8CUgL1At4C14LxAhMBvYF8AVUBSoF6AQABP4DigQmBYwFogWQBVQFwgR6AxAD6gLyA14DNgNsA/oEiAVOBmYGGgYaBp4GfAZ6Bi4GBgbyBe4F2gV6BXgFsgWgBT4F8ARgBTwFAAXaBCgFZAUsBXYFeAWWBQAEAAPiA5IEpgSABP4D1gP6A+gDzAPWAjoDOASwBPwEoASyBEgFwARsBAoGWATIBEgG6gagBTQGygeSCcYIVAh6CF4IzgZoBn4G4AYIBxwH5gaoBzgIVgjcCbIH0gZyB/gIbgoECwYMzAueDlAS3BHKDUoMiAxSCyYKKgk4CZYIDgcAB/QF3gXwBd4F8gUYBmYGfAakBrgG9AZ8B/oH7Ah2Co4LbAzkDb4OEBHKENQPPhBoEJAQqBEiEz4V1hcaHJIgSiOaJp4pCCneJDQj+iSEJLwgzBx4G34b4BxcHnIgeiKiJBgm4AbgBroGtgZqBlQGVAYsBhgGHAZUBkAGBAbyBcoFoAWOBUAFBgUABe4EPAVkBbYFLAa0BtoGkAZWBi4GjgaoBqYGfgZYBn4GKAf0BuAG8AbsBlQGQAYcBkAGRAbeBlgHfAf4BnoHegceB2gHRAcyB1YHgAe8BwgI0AfkByAIcAisCDwJiApICzQLqgnGCUIJpAkoC2gKegmwCQIKsAkaCxwMPglcB3YHkgYIBtwFSgVKBLADOASOBNQFFgY8BjQGbgVuBAADxALMA3IDoAMMBf4FGAYaBkAGLAYYBkAGVAZCBi4GLAY+BvgF4AXcBdwF3gUGBtgF8AQABe4E2ASiBDoFrgVABWQFUgWGBUwE2gLqAngDNgRcBEYE/APoA6gD7ALKAsYDCgXEBI4EegSMBNgEcARoBUwG8gQWBXAFiAeKB0gG0AZwB6YHqAfKBw4HkgZqBpAG3gbiBuIG9Ab8BtAHpgjICcoIiAckCPQIHguADRoPjg6MD5oR+g5qC+ILjAymC6wK9AqYC+YJegcaB0IGBgYsBioG8gUYBkAGfAa4Bs4GCgdwB3YI7AlEC+YMig5kELoRNBNcE24S3hCYEVoTPBQUFA4WEhmqHtQiyCU2J3Yq0ivwKHompibEJbIi6h7+HMAclhwEHiYgRiFOIiwj4AbgBt4GzAa2BlgGQgYsBhYGtgV+BdwF3AXeBRIGpAUQBrYFoAUWBe4EPgVWBcgFUAaMBjAGCgayBpAGtga4Bt4G8ga4BqYGCgdAB84GgAZsBhwGUAYIBlIGQgYgBnwGWAZYBt4GvAbyBtAGvgYsBwoHIAeUB7wHvgcKCCAIcAjCCHQJTgpaCuQKMgz+C+QKrAq8C4IMWArcCRYKggpaCxIMzAmKB8wHfAcaB9YGlgTaA2YDMgSGBCoFMgYOBhYFLgRuBHAD+gJIA5wDwASKBWIGjAZoBkAGGgbgBdAFMAZsBpQGOgZ2BoIHsgZOBhAGVgb6BnAGBAXsBBAF2ATYBO4EYgVyBVAFTgVgBdAETAPqApgDNARGBDIE6APQAxQDPgMGBW4FKAXuBCgFhAXgBFYFeAYoByIHNAWuBVwFmgdcCGQGvAZwBloGugaoBpIGogZqBqQG0AYeB+YG9gYwBzQHhAcOCA4IRgiACW4K+Ay6DwwR8BAgD5oNqgtKCrALMAy8DOoMhA2IDagK0ggkB24GVgZUBlQGLAYGBiwGaAbMBi4HpgfWB7wJOguCDJgOtBBuEjYUjBU6Fj4VQBOCErAVJhigF6AXrBuoIIYlMijQKfYqhC2uLEwpEigkJnYh7B00He4dCh8OHqgenB+wIH4h4AbgBrgGpAa4BsgGjgZABhgG3AWkBfAF8AXcBbgFtAWSBVIGdAZqBfIEwAU0BgIGzgX0BSwGHAaiBsoGpAakBroGPAe6BrwGVAd+BzAHzgYSBxwGGgYsBh4G2AZ8BiAGLgYuBlgGgAa6BuAG4gYIB/gGIAeAB6gHvgf4ByAIXAiwCMIJZgoCC5oLFgz8DDoNMg1wDVINQAsYCnAK8ghmCEwImgdeB8oHbAd+B2AHjAV2BPoDZAPUA2AEagRmBCgEAARaBHID5gLqAhAEIAVUBQQGfAa2BnwGVAZWBpoGOAfGB7AIsggWCUYLEgqqCWgI4AYIBmoF2gSwBLQE2ATsBNoENgW2BAIF7gT+BK4ErgMmA6wDQAQcBOYD0ANMAzoDbASmBXgFLgUuBXYFogUIBpgGJgjyB94G7gWeBWYFDAaMB7oHSAgEBxAGqgaqBqoGkAZ8BswGegcWCAIIcAeEB1oHRgdIB2AHxAdqCa4MpA4WEHwQfg++DJYKbAnWCXwKiAsGDjoQahDSDvILdAkuCFYHQge+BmwGQAYaBiwGQga4BjIHFgjaB3oJWAs0DYoPdhIiFIwVdBdGGGYYVBaoE9QWvBpMHJwbOB60IionLCkmKXApCiwQLmQshClsJZAgnB58H/4edCCwH7IeqCBCIQwiygbMBqYGkgaSBqQGfAZABiwGBAYqBj4GFgbMBQAGyAWmBdQGjgZcBhgF8gQaBbQFFgYaBkAGZgaiBrYGpAakBrgGuga6Bi4HWAekB2oHvga2BhwGQAZABkIG3AYYBwIHXAaCBrwGCgcMBzAHRAdGB6YH3ge8B9IHDAjqBwwIXAj6CAoKvAoKCxoKMAoOC9IMGg9GD6oNNAv2CaYK1ghMB94FXgbEB0gH5gZUB/IGtAXEBDYEhgMoA+gDvgRkBCgEEgT8A4ID1AL+AmwExARkBQIGZgbIBqQGqAbaBnoJUAr0CrIMPAz4CuoK8AuQDGwJiAbyBZoFxgR2BOgE2ATqBMQEoASyBFoF/gSyBL4E2AN0A3YDqgOWA3QDPAO2ApYD/gNWBMAFUAZoBpIFvAXqB34ITAg6CDYGogU+BRYFMgVqBuYHVgdeBvoGoAgyCBAIpAZUBmoG5AZOB4oHJAjSCAIIiAdgByAI+AcgCtAM1g2eDKoMUAwuCsoIeggGCfgJ9guSDZQPDhHeD1gMzghyB/4GPgg8CBwHfgZCBi4GVAaSBiwHSgcQCEwKgAxWDYQPUBJ2FHAVvhZAGa4aPhk2Fi4YCBy4H2IitiKKJSQodCeQJkAncimSLPwsmilSJWwgOiAMI3ohViHCHwQgNiPGJOQklAa4BsoGuga4BrgGbAZABhoGBgZQBkAGGAbwBd4FzAWUBTwGAgaOBQIFAAXwBLIFPgZmBooGLgZEBpAGfgakBsoGpgbMBj4HHgdqB2oHPgemBmgGjgaOBlYGfgbeBvYGVgfuB+AHGggsCJYHuAeoB9AH0AfCB2oIgggCCQAI6Ac2CHQItAgGCfQIVgmACowMrA9wECYO9AtCCjgKsAjOB4QGqAZUB1YHHgcuB7YGaAXWBEwE5AMkA2ID4AQ0Bf4EdgT+A2AD6AL+AjAEPARIBbAF8AVkBoQGsAdaCAQLdg0ODkYMMArsCAYIoAhaCQoIyAYWBioFnAQWBIYEiAScBKAEsgTEBLQEeAR2BHgEXgQMBKoD5gKAAgYDOgM2A+QD6gMmBAYFJAeACDoGygU4CNAJNAmGBxwGoAUsBTAFVAVEBQoGWAasBggIqgm2CDAHrgWQBUIGVgcACQAJ6gkiC4oKOAlYCMYJLgpwCPAJSAssCrQJ8gg+CCgINgkCCh4Lbg0CEDYRIBEID6AMGAk8B/wGLggsCCIHCAeSBlgGagakBvQGMgfqBxgKUgrECgAN6A8gEW4SZBWgF/IYxhm0Ge4ZdByUHxQjsiU6Jtom0iX+JLAlCihWKwIsaChsJGIgLCF+JOAkiiIgIE4i8iVWKNon3AaABswGTgcGByoH8AZEBkAGGAYYBhgGBAbyBVIGDgdiBsoFagUYBQIF7gTaBFIFFAYqBgYGHAa0BrgGuAbKBrgGpAaSBqgGzgbmBkAH5AbeBn4GogZqBo4GfgamBuIGkAfgB+IH+AdCCJYHcAe8B/YHDAiOCCIIFgiuCLgI7AfqBwQIYghwCTIKKgowCwYO4BDAEQgPcAyECiQKnAgeCLYHeAd0BvQGaAcIB64GZAWeBDgEwANIA/wCRAPsBLwFbAW+BAwENgMOA4QDwAMmBJwEKAWABTYHEgsmDPIM5A6IDkQMDgmQBxIH6AbkBh4GuAUOBu4EdAQmBDoEYgSOBDoFdAUYBf4EngSeBPoEhgScA3IDBgNgAqIC8gIkA+QDIgQaBH4E/gW4CFAIGggOCmQLTgq+B/gFogWqBQ4HYAYyBQgGTga2BwoIZgdoB04GhgYyBQYG+gbkCGYKFAsMDX4NtgroCqIMUgv0ByQIYggSCNoHtgc4CHgI5gkmC0oMEg5aE4wVLhRGEGgMgAkOCDoH5geMB5gHugdEBxoHzAbMBuIGHAeUBxIIaAjsCcYLOA2cDpIR3hNOFEgUChYYGMwYuhg6GwAguCO8I/ojjCRWJKIk2CdcK8ArYCh+JEgiYCJ4JFgmUCSeIdYjpihsK+YquAakBmwGfgakBswGzAZWBlIGLAYGBhgGGAYEBhoGjAb0BZgFNgZ4BTwFJgXuBBgFngXIBfIFegYAB8wGuAa6BqYGuAakBswGCAdWByAH4gbgBpIGkAZ+BqQGygbgBrwGDAdaB3AHvgf4B7wHlgfQB/gH5gfUBw4IPglWCZwI9AjGCBYK3ggWCcoJTgrkCv4Mlg8KE4YRVg22C04KnAgeCIIHHgeWBswGaAfiBnIFygSKBEwEsgNKA+oCrgNYBbwEMATwA9YDXgP6Ag4DSgNyA5wDYAQcBTQHbAvyDUgM9gsMDAwNfArUCCgIvAYuBi4FBAVMBZwETgROBD4E6gSEBdYF2gX+BT4FtAS0BAAF0gRQAxgDSgOmAsQCBANKA64DYgQEBhQF8gYWCioMmAv0CsAJGAiUB0oG8AUwB+gH5gWaBXwHRAh+CK4IWAd4BhgH1Ab4BAIG9AYwCMoIBAreC6QNEA6qDogMeAmIB0oHTAdOB0YICAk6CWQJkgkGCzgOXBDKE6YXwhbSEsgOcgv2CEIIUAl0CQAJdgi+B1QHzgbMBvQG9gYMB5QHDAiwCLoJnAviDggRBhH0EIwQihLmFKwVyBT6FiIcaCGCItoiZiPOI/QkfCesKWwq4Cd8IxAhciGMIwgm9CUyJA4mSCpMLO4q8gbMBqIGRAZWBrYGFgd+BkIGLAYsBiwGKgYYBioGCAYMBvgG9gVUBTwFPAUoBToFLAWgBQAGLAZYBqQGqAZiB7wGzAa4BqgGMAcCCMwHMgdSB84GvAbMBvAGvAY+BxwHWAe6B9AHIAhWCOYH5AcOCEgI/AfCB64HKAh0CEwIjAiCCZYKJArgCdgKIgr6ChANuA9yEy4Txg56DD4KiAj0B0gHVAcqB3IGyAcgCIwGDAXwBLAEugTkA/4CeANcBTIGYAXqBKwE/AMAA/oCWgMgA8QCfgMCBSQGiAngDOIKDAmaCfIM0gsSCSQHfgZMBqgE1gScBAIEFAT6BOoE3AQYBY4F3gViBtwFMAWYBXQFIAViA/ICGgPIAvgCGgOEA9QDMAQqBl4HfgZSCKoMaAzkCLwHoAcmCDQI7gj+CNoH2gUKB0IJ+gkOCOwGxgbcB8QHCAaoBNoFoAZGB5QILAloCngN3BBaD6gKlAdIB5QHMgjsB5oIYgmWCi4LJAo0DkwRMhNGFWgYMBkkFWYRog5MC+YKcgzeCzgLjgqCCOoGzgbiBi4HQAfmBkYHmAckCDwJiAvGDTQOjg3+DVIOFBAeEYgRRBIcFYIYuhxsIOwh2CL2I/4j0CSWJtAnYCZ2ISoeEh8UIo4ixCNQJIImSCr6K4QpzgbeBsoGfAZCBjIGyAbcBnwGVAZABiwGBgb0BS4GaAb+BvAGiAaiBVIFfAVkBRYFAgVQBY4F8AV4BqIGpgYcB9AGBgfMBroGMgesB+QHbAcyB+QGdgcaB7oGpgYKBx4HgAf2B/oHaggOCOYHEAiYCPoI+AgKCQII0ggiCXgINAkGCXAKjgo6C5YM1gskDHgNoA+SEvoRng4ODAQKdAg4By4HvgbKBlwGZAfSBtYGcAY0BgIFhgTAA/4CcgOeBB4GQAUWBTYFrAS+A/4CfgMgA9wCLAWaBXAFigesC8oKXAeKCCQLjAvMCIgGagYqBgQFwAQUBOoDFgQSBTwFTgWMBcgFBAaIBq4GOAZ6BRYF6gRUAzoDBgPKAjwDpgPAAwAE7ASKBmoIfAiWClQN/Ao8CIYJagmQCpwJfAnoB3gGugbqB+4JmggYBwAHCgiKCEAHogWkBKoFXgUWBiIIpgl0DJoOoA4cDBYJTgdaB64HTglWCUwJsAksCpYK1A1cEQ4TphQcF9YYGhlKFdwRWg+4DcQNkg7YDaQLAApeCFoHHgceBx4HRgdqB5QHzgfmB1AIyAliC0QLDguGCz4MaA1ADvgOPhHIE3IX2hteIEwiLCLgIcYg3CG6I9IlaCR0H0oc0h1eH5gfHCEWIs4kiiisKt4o3gbMBuAGygZYBkAGMga2BoAGWgZCBkIGUgZUBo4GfAZWBmYG5AXcBX4FqgbcBVIFFgUqBWYFtgU+BnwGzgaMBxwHCAfgBuIGkgd8CH4ImAdqBxwHHAfOBrgGvAZoB4AH0AdYCEYI/gc0CEoIzgggCZQJLgk8CtwIggkuCuIIzAkqCcgJnAqsCjQMlg4sDhQPIBOgE4AP0A08DDwK5ghKB+QG8AZWBogGkAZkBkYFHAV6BTwFKgSaAw4DJAMSBDYFFgU6BQAFwgT8A+4CNAP4Au4CLgV0BXgFxAVYCDYJxgaWB6AJGAlCBoAG2AZOBl4FBgTYAyQEsAROBWQFVAXIBRQGyAVYBcYFngU8BQAFgAWCBFIDpAL4AhwDUgP4A0wE2ARiBVwFrAb4CZAMfAzyCVAMVgx0CwQK6ghmByAHXgcsCaQJ8gcyCHgIIAm+Bw4GGAV2BMwEQAaoB9YIGAtaDK4MHgtQCY4HvgfkB+QHxgdiCFgJ2gnmCgIOUBHcEoAUchbWGCwauhl4F+wTUBEYEeIQ4A++DX4LZAnqB1wHgAemB4QHlAduB6gH5Af4ByIInghkCZQJIgpKCwYNmg2WDe4NYBMQF8AaRh2KHxYgHB+eHnQdKCDSIQwjgiFKHsoagBvGG1gdPh5YH7Qi4CdiKRoowAbOBuAGGAfKBkQGaAbOBo4HtAeqBpAGQgZoBqIGegYaBhoGeAZSBpgFnAYEBrIFeAVkBYwFxgXeBUAGzAaQB/gGLgf0BtAGbAcyCH4I5AduBzIHCgfOBrgG4AZoB2wHvAdGCCQISgiWCIQIhgiwCGQJ6AmQCVAJCgkECiYKfgl4CfAJyAouCwAMcg6uEEYSkhRAET4M0AvgCgIKDAmGB0AHtAZuBVgFtgX+BRgF3gTqBX4GjgTAAzQD2AKaA1AE6ARMBcoEDgVuBCwD/AKwAvwC7AOeBHQFaAWEBfgFGAYgBhQHDAaoBS4HLAaKBdYENgTqAzwEJgWMBXoFkAUWBiQGeAXuBNgE2ASwBGQEDAXMBM4D1gKqAvgCCgOqA34EhAQoBN4D5gQoCNAICAtcDAAL5goUC7wKRAkMCUQI7AfgCIgIggjGCPIG6AZgB5YGSAXiA8gEAAdqCc4IxggqCYwJEAl8B2QHlgi6CCIInAeCCEII2gneC/wNTBAyEcQSsBS4FpIYBhkSGPQUnBNuE8oQlA5sDcALTAnoB6gHvgcyCJAICgiWB74HCggyCDYIrAjyCCoKtAuiDHQNGg+6EG4Sehc6G2AcVB22HgAeWBy+GwQbnB24Hxgh1B84HDgZmBkMGRQa1huyHzQkFihmKZ4osgcaB7wG9AYYB6YGlAYeB/YHRAhKB+AGaAZUBmgGLgYYBhoGoAYAB8QGMAYEBrYFtAVoBbIFaAW0BfQFzAbEB/gGPgf0BrwGMge+ByAIHAiWB4AHagcaB7oGugYIBx4HpgdGCKoIrAj4CMAImgjYCEQKXgqeCp4KRgqwCwAMtApmCsgKUgu+C9IM/g1YEVwUrhN+D+wLLgtmCiQK6AiqBwgHfAakBYoFaAWeBRQFkASeBVoGEAXqA04DEAPSAzgEQAQgBSQFDgWkBL4DrALqAiQDwAMoBHAFmgUEBRgFiAVMBaYEVgTIBJwFKAWcBLQDiAP8A9YEigUSBvAFFgZMBiwF2gTCBAQEOgQiBOYDwgNkA2QDQANsA7oCpgK+AlwD1APUA5wDUAQaBkIHXAuuDQwMWgt0ChwKGgtKCgwIGAlKCMAHIgh8CGgH5gVuBaIE8gMWBFYEygUsB54GNAeEBwwIHgjQB5gIGAoYCaYI6gcmCWQIuAlgDKYNwA6AD4oRthHYE+wVphamFuYUkBQ0EuIPtA6gDEIKZAjSB4YH+AdICKYINAi+BwgI1gcQCGAIEAmgCSgLxAywDCYOwBFIFOIXjBo6G6gaNhrKGwAdThyaGToZ1BuIHuAfrB2EGhYYBheCF+oZXB2aIgAoMisSK0wpPAfgBrgG4Ab0BvQGRAe8B1wIBgl6CCIHXAZUBlQGUgYsBhoGHAaMBkIGPgbyBfIFAgbaBcYFegW0BfIFjgbgBs4Gvga+Bh4HWAfOB0QI/AeqB6YHbAcwBwgHzga8BqoGHgdACOAI5gj6CM4IkgiGCMwJbAmWC8oL+Au8DJoNEgsWC2YLlAsADTgOZhCIEtYTBBFyDtQLKguuCR4K0giYB+IGvAbwBWYFdgVkBUwFoATsBBQFrAQUBEYEUAPoA7wEYAQYBM4ElgQiBP4DxgLCAoIDvgPqA8IE/gT6BJwErgQsBEwEJgQ4BD4ETATWA4QDBgO0A+oEngUWBhYGBAYSBm4EeASsBOwDMAR0AxIDNgMWA9AD4AOGAwADWgOyAnACzAOIA5oD3ANQBcAG0gp8DiQNlA0UDQ4K2ApsC9IIRAnWBxQHTAi+B1gHRAb2BfID4gOkBQgFCgUYBn4GAgeoBvQG5AY2B9AIfgqyCigIhAfmBzwINAqwCy4M1gxwDtQPyg8eEdQSjBSkFrYVuBP+EA4P8AuCCr4JOAjAB/gHWgiCCEoIMgjCByIIYgigCFIJagl6CgwLuAw0DWgN0BHyFD4YAhoeGqoZShcEGCYaBBsuGHwY4hrIHagdkBuqGSIX8BUoGPQbvCC0JDopkCzgKlooDAZYBpQG4AYIBzAHpgdaCOII0AhICBYIPgdsBmgGVAYwBp4GQAYYBuAFCAYGBnYGHAb0BcwFkAXIBfAFIAaWBggHUgdqB+wHWAeUB2oIogjAB5YHlAduB24HagdqB+YGmgb6BqoHfgjsCJoHGAdoBygIzAhwC54MDg7YDaQOCAxQC4ILggsEDKAOQBJuFXISMg32DLwLags8C6YJTgi6B8IGVAgKBiwFKAVMBUoFnAQ8BFoEagNuBCoF6gOyA4IEXAQOBLQDGgQCBJQDzAK4AhoDPgOsA/wD/gP+A+oD2AMQBDYEDgTWAyAEwgNyA4YDegSYBBIFeAUABgQG8gU4BjwFsgSIBNgDdgNIAxIDYAMeBCIECgTOA7QDbgPoAqAC4AOcA9ID2AOQBKoFaAgIDVINWgscC1gJ8gn4C3IKbgkeCPYGmgYsB9AHiAY8BdADNgXwBagGlgXwBcIGkAYcBggGDAbOBvoHSAnsCYoHRgdKByAIgAkCCkgKfAuUDLgNKg2aDoYPHhI4FIAS+hDwEOYNDgvaCYwIDgjoB24IhAiUCDYIEghQCPAITgp+ChgMSAtiDKIL1gwoDpIPDBPmFewWIhZ2Fl4YWBamFCAXHBgGFlwXuBk+HFQbbBgcF1oVThVyGOgbTCAOJR4qiCs8KgQoWAbOBhoHHAdYB0YHXAdoCIAI+geWB44Hqga2BmwGegZoBrIGUAa4BfIFsAZWBpAGuAYWB7YG9AXcBeAF/gbSBy4HvgYGBywHmgb6BtIHSAgICLwHvgcyCEIIvgccCC4Itge+BqoG5gYOB+wGigheCZwIygg6CsYKmgyaDpAQeA9ADmINZgy6DBAPpBKgFt4T+AwaDOoL/gtmDQwLkAimBzgGXAcCBu4EngRmBK4EhAToA3QDOgPCA0gErgOKA1AEPgTQA3gDuAPwA2oDtALAAg4DcgOaA8ADrAOGA4YD0gPUA8IDmgNyA5gDcgNIAzgDnANMBPwEGAWyBQIG7gXIBZ4FPAXaBGAE1ANOA9ID8AO+BCYEDgTiA8YDHgOAAvoC8APoA/oDEgQKBXoFxgZ4CoINCA18C/YI4gg4DGgKhAjqB8QGaAa8BZ4F3ASIBGgE5gUuBkYG+AaaBb4FVAZWBgoGGAZYBlYH+gfWB1AHeAd2B04HyAcmCTQKZgq4CooLogooDIgNdg8QEDQO3A1mDhAM2gr6CWIIIggkCKoImAheCGAIEgk8CuoKNg0WDPAL5gzoDYYOXg4YEEwRChRmFVoUXBJsEyIWShUSE9IVXhZyFIgVMhmkG/gZUBZYFE4T/BTkF/IbhCGQJjwqRimaKNgmkAfeB6YHTAfeB34HIAdyB6gHkAfiBlwGVgYSB8oGMAYsBj4G3gWkBQQGjAaOBsoGLgfGB44HkgYYBsoFqgVWBmgGjAZ8BmAGUAd8BwoIegh0B7oH0gfsCDQI0gcgCJYIMAjqBsAGqgboBg4HdgcACOgImgmUCYALIgz2Ds4Q1BKOEswQQg+sD8gRKhUEGAAW0A/aDkYOjA14DAQK5AnkB+QFbAUWBZ4EYAQmBBQE2AOuA3QDlgN0A7wDPgMaA2IDIANQA2ADQANyA/ACuALUAg4DQAN0A7wDiANyA3IDhgOsA74DhgMoA14DggM2AzQDKAP+A5wEEAVSBbQFjgV8BY4FjAXABRIFAATCA6oEbgVgBUIE/gPAA3ID/AJwAswCQAPgA3QDrgMCBNwEMgZ+CAoMog7oDIoJYAdWClILqAqMCYQIZgaCBdADyAPeAyIFogXmBqIGBAfKBn4GugYaBxQH/AU0BtQGBgikB1wJzgroCVAIxgfgCCQJcgl4CaYJ7gpsDA4MZA16DCAM4gtuC8oKFApyCWIIYAjQCNQI0giGCKQIUAp6DDIOig+uD34OAg8KELQRIhLEEhYT2hMOEn4Q9g+6EQIUkBNsEYATwhNOEyAUWBd8GaoXJhVeEsQTeha4GfAdCiNyJ74oDii0JlIl/ghMCPwHVggeCHIHNAfIB1wHCgdcBkAG9gVWBsQGGgbKBaQFogXuBSoGHAZCBmwGGAcyB6AHKAdCBgIGygXcBcoFzAXiBfwG3gboBgIIqAdIB4AHhgfUB9IHwAc4CGwJ1ghMCHoITAeyCIIIRggoCJYJ4AqmCeIJtgoGDvwQIhQAFiYU5hG8E8gVshf6FtYVkBPCEZYPyAwOCzYMMgs6CB4GQAWiBHYETgQ6BF4EEgQSBNQDmANMAxYDBgP2AsoCvALwAoADGgMIA7ACxgIGAwwDZgNiA2QDYgNiA2IDdAOYA5wDqgOGAxoDOAPuAgAD4AMyBCYEZAQmBawFegX8BdoFtAWgBc4FOgRkAxQESgVGBpYFdAT4AxwDyAJuAtoC7AI6AxADbgOaA4YEFgaYCPwL7gxIDI4JIAd8B/oIWApSB7QG0AQYBA4EXARiBBQFHAXgBQoGkgZkB2oHcAfgB4IHaAdqB7oHSgjICMIKYg0qDBYKZgjKBzQITggwCQQJkgpUCvoJGgtACxgLgAowCv4JKgnaCNoINAkQCdQIwgjuCBAKJAusDZQQmhI8E5wRZhHGEowUUhbIFn4VDhKqDloMtgxGD3gQpBDgDzoRIBF2EUwTshWGF2oV7BI+ESwTQhaOGx4gKCNkJq4mXiZ4JjAl1gg0CZwIvAg0CC4IlAdwB7gHegfwBlYGLAYGBj4G8AWQBbYFogW2BfIFKgZUBnwG3gbMBpYGkgZSBvQFGAbKBcgFyAXKBfQF+AXKBmYHDgdEB6YHGAgICOQHHghiCAIK2gkSCpAJQgfICFIJhgh2COQI+gp2CjAK9gvwD4wSQBXmFpAXlBX+FQwZXhm8Fm4U8hO8ESQPug2qDawNKgv2CIQGxAUABbIEnASKBNYEsAT4BDgE5gOWAzoDGAMMAx4D1ALGAhYD7ALoAs4CuALoAvoCHgPEA8ADUgNAA1IDYgN0A7YDmAPIAywD4gIAAyQDhAOaA7ADSASaBKIEFAV4BcIFigUqBSIFSgSIA7ADMATABToFYgQMBBoDngKCAooCtgLAAtYC5gL8Aj4DzgQQCHYLTgo6CpoKcgkAB0AGPAfABR4F1gQUBGYDTgTcBJwFfgUoBkQGfgYyB8AHfgi+CP4HxAcSCCgIOAkUCj4KOAyiDQoMdgrGCNwH2AcECFAI3ggoCdQJFAo8ClIKiAp0CqIJPAlSCTgKsAk4CdYItAiaCfAKAg1UDjoQ3BJIFUAVlBW8Fn4XehqoGsYViBBgDYoKWAr0CyQNsg5UDSoO3A5gEAASAhMeFfgT/BDSD5IT2he2HPQfJCOaJcgl5CQEJUwkago2Cl4JrAjYBwgIXAdYB44HCAemBnwGQAbyBd4FuAX0BXgG9gUEBhgGCAZWBo4GpgamBpIGkAZCBlYGsgbMBcgFygXKBd4FBgZWBpYGGAcwB1oHggeEB9AHDAiCCJgIwgouDMoJoAc+B24IngjSCVQKPguYCnQKjgvqDj4RmhJoFPwW7hf4F8wYwBcmFmYT8hIkEvoQUhCaDzYNKAqICPQGlAUqBRQFAAX+BBIFEgU0BSoE6gOcAzwDPgNSAw4E3APyAuAC0gLgAqoCtALiAgIDZgOCBOYEqgM+A3gDbAOMA5ADIgNQA04DPAOGA4YDTgNgA3QDxgMSBE4E1gQ4BQQFAgXEBBoEyAPCA9oDrARaBbIEXATEA/ID6gKCAu4CjAJ0AqAC4gL2AvwCLAQICJYJZApQB3QHPgi+B1AGAAUMBpwF3ATwBIIDNgXqBRgGYgYgBhAHYAaAB5IIpAgCCoAJNgkwCoIJWAr0C9IMlA2UD5AOCAxgCm4J6giECXQJhgnICBYJUgl4CewJKApgCgAKtglWCvALPApOCdgISgmQCfgKcA0AECAS1hQsF6YYvhkOG2QbcBwqGx4Vwg+YDCgKMAg4CXoKwgtYC8QMqAx0DWgORBDGEkgSEg9oELIVIhp0HfgfoiKaI+gjPiOqI8Aiegt8CrQJ6ggOCPQHRgccB/YGpgZ+BowGLAYIBvIF9AXGBnIH7AZEBowGkAa0BoAGygYaBxgHpgZ+BuAGGAcKBsoFPgZSBvYFigZ+BqYG5AYeB7YHqAeoB9IHAAiuCIYJ3gpEDfYK6AhCB+gHIglQCi4Mtgz4DDYNQg1aDnYPHhAEEl4U1hdYGLIXhBaqFJoR3g8MDwgP6A1eDeYNRgwKCWIHHAa0BVIFPAUUBcgEtgSgBIgEhgRsBMQD3gNmA9ADogMkA+oCCgPGApQCggLIAg4DNAPMA6AEpgMAAxoDKgMuAy4DMAMgAxwDmgNaBHAEEgTqAxAEqAROBBQEUgSOBN4EYAUGBSQFsAScBHYEZAQYBCQE1AOYA6YD6AK+AgwD+gLEArAChAIwAjAC7gLyBMIGwAk8CIwFAgaSBYYFtgQABYQFCAX0A2QEnAUoBmQGjAZ+BgYHGge8Bx4J2gnaCPwIBgkSC5wMxAyWDhQQYBG8EeAP0AySCngJLgn0Cj4KpgpECcwJFgp6CcYJ7gkECmQKuArkC3YLuAlgCRQJdgkECpQLtA0CEVwTohUKGOwZfBtIHcIcJBwyGuwU2A8iDIoJ2gZoBmQIcgicCBoKpgkqC64L0g0IENYO+gzcEYIXIhvgHsAgwiDoIEQhxCCSIYghDAs8CwoLzAnYB6oHRAfOBt4GpAZ8BlYGDAYmB1oGLgaOBpIGWAZoBn4Gyga4BrgGqAY+BxwHzgbMBmgHtAfeBtQFjgbuBqIGXAYWBzAHZgcgB5QHvAfABygIIAk4CWIJSApwDRIN2AkyCbwHMgkSCpwK+AyOD4QQOBESEXwSghIyEtQTaBY6GKAYxBaAFmQUuBDKDaILrApOCugL0gsYC5IJ/gZSBrYFsgVmBT4FqgUABcQEiAQ8BDQEfAMyAyQDPgMWA9ICwALAApACcALAAgQDQgMkA/wCsAK4AsYC4gIaAwID4gM0BLIDEgTUBBAFIAWcBCoEiATABIoENgViBbAFygX+BbIFKgVgBWIFSAVgBMIDUAMUA/4CDgNIA5YDhgOEAzQD0gKAAjACMAKMA/gE+geoB84EUgRiBFAEpgTMA1oERgPyA4IFoAXIBbgF5AXKBsAG1AZgB6YIhAjGB3IIVAlICygOBA8UEE4ScBOYEdYOrAwWC8YJlglIC0QKZgq8CoYMEAwuClIKeApECvAK7AtwC9wKyAmKCbIJyglCCngM0g5qEdYT9BUAGEoaHhwyHPgZMBlIGWoT7g0UDIQJwAbgBc4FbgWqBW4G2gZWCYAJCgv8DIQL8A0wFaoa/BxiHpQfOiAMH8wejh7eHtwebApGC1QK2gjWB+QHkAeYBmwGfAZEBrYGggawB0AHXAZUBi4GLgaQBsoGugbMBvAGqAbiBngH9AaqBnwHpgdoB94GlAbMBswGugYyB5IHSAciB84H5gdMCMoJVAqWCRYJ9AmCDMAOrAyWChoJmAi0CeIK1AyeD4ARShOYFFIVChWeFE4WIhkIGhoYFheIFQAU/BDkDVAL7AlaCQgJgghMCW4KQghIBvIFBAbsBWYFUAUqBSYF1gSuBIYEZgTyA9ID2ANiA/wCvgLMAp4CdgKoAuwCyAK4ApgClgKkAsYCrAK2Au4CcgMoBEYEhgTEBOwEJgUkBZ4EZgSKBJ4EFgWMBd4FUAYuBgQGfAVoBegFKAVQBO4DNgQOBIoDkAPcAxQEZASmBK4DOgOEAjACMAKmA4YEKgUCBQAEnAOaA6wDwgOsA8AD7AMwBcAFZAVkBewFdgZ2ByIIzAcYCCAIwAe8B2AISApuDO4NmA2WD1AS8BLSDnwMqgwSC3gJXgt2C7gKqAp4DCYO7AxmClALWAt6C04L3gzCDM4KFgrKCdYKKAtOCjoLJg6KEegTKhZKGOAYIBmIGDgX7Bb2F4oTXg4oC+4IvAawBbQEUgSuBLgENAVoB6YIJAmoCfgKthB+FloZ/hqyHcQfSB8sHjodQhzsHGAdMgf8CdAKtAgkCFgIggdAB4AGagZ+BjoH0AZEB8YHUAdsBlQGWAYWB/QG4AYEB9IGCgfOBggHBge8BjAHRAdEB0IHHAcKBwoHMge6By4I4gfOBx4IIgiWCFgJ7ghYCMwIzAkyDEIPYBCwDdALGgtiCqYLtgzcD4QSXBUiF4YYPBkKGdoZYBwaG/QY3hWoErYQmA7aDJwNKg1QC0IJAghUB9gH3AdeBh4GegYqBlAFFgWqBZQFigS+BLoEeARCBN4DgAMsA+QCsAKgArICmAKMArACrgK0AvQCHgN+A0ID4gKqAr4CxgIGA7ADTgSeBNgEAAUmBQAFNAXIBJAEPAXaBS4GoAaiBnoGFgbKBcgFUAWiBLYEPAX2BCAFYgZ2BnQFMgb0BFYEJgUOAzACMAISA7wDZAOGA24DWgNGAyIDSgNcAxQDQgSKBAQF7gSyBEoFQgUaBqQGGgdKByoIbAc4B/IHHAlMCjwMTA6UEEQR6g9aDSYLcArICUALygwQC0ILxgq4DKwOagxWDEwM4AzSDCINQg6wDMAKrgpCCmQLvgzQDAYLTg1mEC4TGhUmFcwUDBWyFYQUQBX+FcQU5BAEDZgJogbIBO4DxAPYAzYEegSSBVAHcgc6CHoMGBOGFc4WDBoGHsYgkCAEHjoccBv6G7wctAbsCVoL6AiSCLoIhAdWB/IGpAaSBuIGQAfmBuQGBAeUBn4GygYGB84GzgbkBmoHJgj6BqgG8gbOBgoHHgcyByIHygfgB7gHugfSBx4ICAisBzQIOAhQCFQIKgnsCdAKFAqOC0IOZBGoEJAOJA4qDVANfg14ECQT5hUmGt4bfB7EHooftB+SHDIYLhQMEpQRfg8QEC4SZg98DCoLKgn8B2IHVAdcBwgHFAdOBuAEUgTABHQEjAPUA+YDAgQUBKYDTgMYA/ICrgK0AggDrAKYAo4CtAK6AvACJANOA0QDggNIAwwDrgLIAvoD0gTqBAAFEgXcBAIFGAWGBVAFVAUWBqAGpAamBtwGVgYsBggG0AXQBVgGIAe+ByQI9gj4CKAI1gaKBrQFMgUCAzACMAIIAxwD+gLWArQCkgJyApICCAM6A+4CdAMCBH4FEAW4A94DeAR0BTQFQgYaB7AHjAbYB0QKuApGC0gNng5QD2oNwgxYC6YLJgviC/4Mygt8CyoNgAzcCxgOoA0iDmAOKg5mDqwO5g/cDsALfgpUCuIKhAueDKoLHA1GD+oQkBHWEBgRTBJIE9wSiBPIEwQT3A+WDMYIAAUCBMID+APSA3YDNAR8BMoFoAZ+CcAONhJaE2wWDhqSHNgduh60HWwbSBosG6obMAikC8QMYgumC04JmgcMB+IG4AbiBh4HhAdsB74GlgYaB7wGpgbMBuAGCgdoB4AHLAiOB74GzgbiBnoHbAeSB2wHzgfiB4QHqgccCA4IwgfEB94IAAn2CVQJ0ApCC/gL7AziDRQP7A9iEWYRkhE0EeoQjg6uENwTNha6GX4cyB0yHgQg2CDgHRwayhayFIAUlBNiFMQV9hHYDzoNHAs0CfIIbgqkCWAHyga2BSQFGATYA6wDXAMqAy4DQgO0A1IDHgP6AuACugKUAqoCjgKeAqwC/ALEAr4CzgK8Au4CXgN6A3IDKgNOA1wEsATYBAAFFAUCBVAFrgXEBaAFtgVABqQGugbyBhoHrAaOBmAHwgceCIAIQApQC44L7AoOC1oKUgiUB3gGkATKAzACMAKoAqwCrAIwAjACMAKOAqgC/AIMAxgDTgPoA9YEMgXcAyoEfgQKBVYFCAbqBkwG6gZQCcgL/AziC6oKbAtADEwLygv+DHYNzg0QDswNEA5eDhAPRg72C3gNzA/UDxQRUBCEEaASohGoD6YMvApsCnQLgAtkDDoLeAtiDIgNbg7oDSgQ1BBSEe4RGhIoEwgR2A7+DDoJEgUkBJwDqANcAyIDcgNMBIAFhAe+ClgNRg+QEqwVyhjmGiIblBv4Gl4Z6BgUGp4bFAy6D0wSfg+CDdYJ8AdsB/gGQgdGB+YHBgm0CGwHwAbcB6gH2AbOBggHaAd+BzQHfgcOBxoHBgfQBlYHlAemB24Hcgf2B74HrgcQCLAIsAhyCEAI4AnKCuIJ9gqKDIwNCA3IDooQQhF2EcYSzBTiFVwUNhFeEkIWwhboFq4Y/BmaGcAbEh4GHX4cRBveGcgZmBh2FywYnhbKEi4Qrg1ODFALjg3GCgAIggYyBSYF9gSwA0oDOAMaA/4CDgNoA0IDMgP4AtACvAKyApQChgJ0Ao4CwALOAswC2gLcAtQC1AIyA5oD0gMiBIgE1gQABSYFTgU8BWAFZAVkBXoFFgaQBgYHCgcSB2QHYggACg4L9grwCYoIiApcCtAK/gqmC0YL2gogCQYHyAQ6A2YCMAKsAqgCMAIwAjACMAKWAsQC+gIMA/wCXgOcA3IEqgQIBAoGdAYeB6AGWAYkBkAG4AdWB/gIdgm4CHoI3gjaCUgKwAn4C1AMHA/QEKgQehB+EDARNBBEDagNnhDGEg4U9BNwFfwVABPgDgIMNAv8Cl4LuguEDNgMrAyOC2oLogu4DOgPaBFOErgT0hJKEkQPYg0sDJoKIAYYBKgD/gIKA9ICxgLYAyQGVAheCroLYg1iEGASLBXAF24ZnhkOGmYZdBk+HIoedA62EQwV9BOCELQMwAmuBwwHpAeqB6YIeAleCJQHDAf4B/II3AgYB+IGRAeQB0QHDAcwB0IHCgfQBh4H3AemB5QH0AdWCDIIagiwCLIK4grCCaAIyAhYCcgKuAtADBAOkA5uEMgRyhLeErIUZhXMGJ4XuhV8FtoWahQmE/AUOBaAFT4YnBksGXIZlBsqHq4bAhhUFTYVvBa+Fn4Tcg8mDcwN4g5wC0IJlAeCBfAEmASsAw4DBAP8Au4C7gI2AyADIgPAAswCjAKKAoICdAJuAsQC9AIaAy4DCgPgAsYC0AKSAxwE2gM6BJwE2AQmBQIFKAVMBdwEAAXwBEAFGAaoBkwHFAhwCfAJDAvGDXgNxgtmCJ4GQgfWBn4HRgkoCRIJzgk6Cl4HZAVgAzACMAIwAoYCMAIwAjACMALEAtgCxgLSAtoC9gK8A0gEtgNUBFwGeAZ+BsAGXAeqBwYJCgo6B6QGZAeOBzQI8AeICFAIYghqCVoL1A6cEdIPyA2SDTIQMhHoDvoO3BBsE8IWjBdKF2wVzhGcDlYM7gycDcoNLgwYDpIQmg+8DQAOUAwWDXwPzBHgEygVhBIOEGYOrgz2ChIJkAaKBCgDCgPAAggDQgMoA+4EQAdmCRYKWAu8DTAPtBFeFSYXJhcYGE4ZyBqQHNAd3A9OEpoUTBOyEBgNxAkMCA4Hpge+BzQITAj4B6AHwgbiBw4J8gkqCdwGHAcyBwwHMAdCBx4HVAcIBwoHWAciB5IHqgf6BwoI1AeACGIJ3gpyCq4JTAmkCVQM5gwyDsAPdBC4D6IRMBOwFEAXJBcMGYAY4Be2FXATdBI8EbARCBKIE1IXDha0FY4XehvkHrAb1Bc2FRATgBNsFQYVuhLMENoNxg3EDBIM6AioBlIFFgRwA/oC5gLSAqICtgK+AuICwgKOApoCdAKEAo4CgAKkArQCFANIA1IDKgMIA7gCvgJCA5AEdATCBNgE7AQWBSgFKAUoBdoEAAXwBFQFSAasBzQJUgrKC6oMvg2cDAYKKgg+B0YFpgTABBIHEAiSB5oG8gaWCewHQAZiAzACMAIwAjACMAIwAjACpgK6AsQC0gLgAuoC4AIoA0AEoAMeBQoGbAVGBnYIcAmmCMYJXgkuB6oHgAj8CAwJrggsCQ4IyAdKCHgKLA6ID/wMGgswC7gNSBGmEbYR+hP0FeoYLhmuFgoTrg9wDR4OsBCoEfYPOg2uELoTShIqEVIPVA1WDvoPshGWE9IU6BFsD8wOUg1yC2gIgAYCBS4D1ALgApwCugJ2AoYDOgWCBh4IPAlQC8YMoA9mEp4TSBV4F7YY0hpSGwAbRBAYFBQW4BNOEJoLagiEBwwHlAfSB1oINAiUB5oGlgZwB8wIcAmMCeQHSAdsB34HWgdEBzAHHAcIBxwHHgdEB5QH0AcaCIQHSAdeB54HlghMCuoJYgmOCdQKzg24DnwQyhGcEZQQpBGAFFAWphfAGVgXQBVgFFYSjhGsEEgQnhCuE9wUDBPuEyoWoBqWHtAd/Bo+FxoTWBGwElAU5hPCEFIMdgroCkwKHAm0B0wGKgQSA+YC2ALGAsACuAKwAs4CtAKQAmYCZgJ4AqACogKMAoACyAI2A2oDPgMMAxoD7AJQA3AEsATaBBQFFgWGBU4FKAUoBQIFKAV2BdQFIAiMCZgKuAwqDqQPzg0ACjYHGAakBRAFtgMCBLgF1gT+BUIF3AUQB6QF2gMwAjACMAIwAjACMAIwAjACwgLKAtIC5AIOAyoD7gL6AiYDYAMiBCwEjAQUBkQI/gcyBtoH+glmCKwI7gjWCogJHAmSCKAHEAmaCmAMAA2+C1QKsAsADCQNwBBkFHwVFhZWF6QYgBp4GJwTsA8uDmYRUBSwEwwQEg4sEZ4U1hQaFCoRYg4OEeISfhNgEtQRahHaDjgNRAwACy4JvAYQBgIF7AK0An4CaAKSAhQCNgN2BDgGCgewCCgLtg3CDvIPvBRcFWAYRhmCGfgY6BDsE2IVzhKCD+QKOgiCBzQHqAcyCKYIbgi4B9IGHgc2B6wHSAg2CMAHqAeWB7wH4AdsBx4HCgcKB0IHQgcyB4AH4gf2B1oHWAdsB3YHkAlSC8wJPgmyCS4KBAuuCxYN4g68ERgTGBKQEuQTxBWCGCQZChZ2EyITuhN+EeQPkg+iEOYQvhCYEdoVShnUG6gbYBxkF1ATiBBWEM4QhhF8D7gLPAmECBoIhgfeBvwFcgQmA+gCzAK6AroCrAKgAqgCqgJkAm4CigKmAkADfANMA+QCGAOEA2wDbAMcA/4CKgNSA3IEJgVSBYwFeAUuBSgFGAWEBRgFYgWUBTIHnAqSDMwNGA+2EQASbA7KCpgI0AdcBbgEtAN0A44DfAMMBeIDFASKBGoEjAIwAjACMAIwAjACMAKUAq4C2AL0AjQDjAOGA4wDrgP+AjQDXAOGA5oDjAM+BCwF8ARUBsgHnggCCo4J+ggKChoJuAcAB8YHGAqEC2wMzAqqCVYK7AvKDpYPJBLgFEgVYBaSF6wZMhxmGXQT8BA2EXATmhY4FCgQ0g44EHoTvBbSFaIRGA+KEWQVzhSYEUIPFA6cDQQMcAsOCjII4gVwBRAE1gKkApYCYgIwAtgBrAEmApoDogRYBpwI0gqiCroNNhGOEmAVLBZIFkoXSA+CEJgSFhHEDegJugeGB5YH6AdECFgIdgj+BkQHYgguCIYHmgfSB1YIMggKCNIH4geUB0YHMAcwB0IHHgcwB1gHugfOB0gHfge4B5gHaAjMCoAKVglwCqgKxgx+DhIQmBFWEzIV1hOsEt4TxhW6FwQZ6hZIFbgS7hEmETIQkg4aDsQOwA4iEUAVOhcMGEgYUBtEGGwTIhAKDlgN2g6aEEgOrguiChQJXgfiBZIEOASWAzYDGgO6AooCcgJgAmwCiAJkAoACxgIKBGAEKgTCA44DAgNYAywDVAPyAu4C6gJQA4YEmAX8BTwGFgbYBUAFPgUuBXgFfAUwBnYHWgmKC+4O1BB8EaYQPA2+CsgI8gb+BVYGqgR2AwYELAMoBXAEBAM2A+QCMAIwAjACMAIwAjACMAKmArwC5gL8AuACLAOeAxoFygWkAyoDOANwA4QDcgOwAz4E0AWqBl4G9gdMCXgH0AYkCQwLQgngBnQIWghQCnYKLgkgCQQLgA2GEJgSEhQ0FB4Wahg8GtocDh6OGWQUYBP+E2oTnBZ+FUYREhBUEMgT+BeKF3oTqBACE74WgBWyEAwN4AocCgIJ4ghWCBIHuATaAyQD2gLQAqACngJUAmIC0AFIAcIB1AJkBNoGVAgaCOwJwAx0ELQS1hLcEkQUcgxADeoOtg9uDd4KbgmWCF4I7AjQB/4GEAfSBgwHlgdSCCAIIAjWBwwIIAgMCB4I5AeoB5IHbAdEBx4HHAcwBwwHfgemB1oHNAdcB9AHJgg6CXYJVAlkCuIK5gxOD6YRJBUSFw4XKBUKFa4UkBQ8FpwYgBisFUITahIIE1QS8g7eDFwN3g2IEGoSFBMWFK4VrhkkGagUDBHcDaYLPAzCDmYQCg/QDUYLWggeBmgEDgSEA0gDHAPGAooChAJYAmQCfAJuAqICJgPuAyQE+APmAyQEQAPuAu4CAAMsAyIDHgNQAzYEtAQeBSgGPgYWBrYF8gXOBTwG9gX6Bn4J6AosDHwNjAwODbYN0gyUDIAKUglICMoFugPeAuwDygJoA4oEPgOoAogCMAIwAjACMAIwAjACMAK8AtAC/AIcAxYDOAMiBFwElAZkBbAEtANMA14DvAPmA9oD5gTiBIIFOgf8Bs4GNAe6CIQJPglsBzgHvAjoCoYJmAhAClALeg3gEJYRehJyFA4XshhCGzIemh+sGgQWeBRwF5IW9BfaFVQU/BLeEYQURhhiGYIVeBKGFLwYQhasEeINqAvkCGwGnAXcBcwExANKA+YCwgLeAp4CjAJ+Aj4COgLKAYgBhAGsAoYEtAWuBqwJugwaDoIP/g8IEGIRgArAC3YLUA3WDDgLKAlgCLYIIgg6BzQHAgikB2wHHgcAB3oICAm6COwHDAgMCDII5AeWB1oHbAdqBzAHHAcwBzAHMgeAB8wHcAeEByAIXgjUCBYJJgriChALLA2QD2ARjhPqFI4WFBgwGVIY4hbAFjAWOBZIF9YUhBQeFPoQNA+ODDgM6Ay+DooPgg/eD7YSnBZKGNgWkBJ2DgYMsgomDXgQ0g8cDZoKWghQB94EngNcA/gCCgPqAowCegJYAkwCXAKKAuACbAPSA/4D/gP+A9gDYgMKAwwD8AJAA0gE2gNAA9ID4gS+BQQGUAY8BhwGdAc0BwIHYAawBzIK8goCDFgMYAm+CPYJCgyCC5YIRgisB1gF8ARcA2oCxAOsA7QDKgMwAjACMAIwAjACMAIwAjACMALSAsQC2gIAAyIDrAPiBC4FKgemBk4GPgWQA4QDhgPmA+gD8APYBAwGHgZ6BkgGdgeEBxwIWgdIBjYGbgfcCOAH2gnYDFIOSg56D7AQEBLEEhoVVBiCG2QeWiAaHVQYnhUCGnIb1hrQGGQYnBXyEtYWsBkwGwAYyhVUF+waXhjkEj4QAg4IC4AHIgXIBE4EYgNIA/gCvAKuApgCZgJSAkoCQAIoAt4BWAFwAaoCMAOyBYgISgmUCfIKKgyyDMwO1ggYCRwJrAr2CVQKUAjaB+oHDAjOB14H9AeKBxQIHgewBpgH4gjGCLAIPAgmCBAIsAe6B4IHbAdGB0QHMAceBzAHRAdcB/oHEAhICMAIDAnqCGIJ4AoSDTYMVgueDPQNnA8kEZQUzhcwGCQZXhdeFDYTnBTsF5oXtBQgEaQPZg5gDQAM1gt2DNwMsA0gDv4Q/BIyFaYUFhLyDfoKdAkuDPoOfhB0DxgN+gpMCKYFtAM0A14CmgKsAtwC0gJcAk4CZAKiAkQDegMiBJYEQASyBIgE1ANyA0ADTgNAAxoEFgQYA54CKgOsBJoFsgVoBcAF+gdYCRoHwgfcCHwKDgsSC0QKPAjcBsAHpAluCRQI2AYUBZoE/AMkA4YCtAKGA8gCMAIwAjACMAIwAjACMAKyAtACCgMuA/oCxgLmAjgDtgOOBKYFvgjmB0wHpgcWBbIDhgOaA+gDEARiBPAE6gUqBmoGuAaqBhgHMgbyBQYGVgZ0BhgHngoUDlwPng1KDgAOng6KEJgSbhXeF6gagB2yHoQakhd2GvYeIB3yHC4bahaQFFoXThv2HK4aqBkIG4wchhiuFI4RJA5KCpoH8gXwBJgErgNeA0gDqgPSAogCegJcAkACPAI2AiwC8AGGAdABXALoA64F+AWSBtQGyAcaCiQNUApkCBIIcggGCAII2gfeCIQIJgheCBYIBAikCIoHSgekBxYH8gguCpgKHAqmCWgJxAi2B9IHqgdcB0YHRgdYB2wHbgesBxgJVgnECJAJOgnuCBwJkAvqDvYOkgziCwQNaA8OErQUVhScFAoXGhUmEyIS8BRcGI4YrBVYEUwP9A5wD2gNiAyEDJwMEg2aDRwOSA9iETIRwhBmDgQLxAjGCiQNaA+0DXIN3AvqCUIHWAQ4A0oCWgKoAjID9AJeAlQCgALUAmIDmgSeBKIEbAWOBp4FAgROA3IDjgMgAyIDIAPgAoYC5gJkA3YEAgUaBTYGqAnyCDAITApsC9QMHA4qDkYLiAiUBmQFkgY2B1gJcgiOBcoDCgOQA5YCMAIUAzACMAIwAjACMAIwAjACMALeAvICkAMkBKgDAAM4AzQEbAVWBXQFCAlaCR4J3gfGBQAEwgOcA9QDIgQmBCwEAAV+BRwHMgaMBlQGzAXwBQYGMAYyBmQHNgtsDdAMrAuiDcAPGA+MEfITmhT0FeYXXhoGHHAdxhtMHPggaCFYICQcNBgYFzQWlhiYHEge+ByOHoAczhdqFMYRqA6sCzgIkAYuBcQEEASEAyIDPgPUAqYChAJkAjoCIgIcAiICIgIIAu4B5gEQAtgCQgQ4BBgE6gQ+COIJYgggCLAHuAfSCE4IjAhACTAJIAkGCqwK8AnWCYgIJAjaCCoHoAccCXoLig0kDdIMNgu2CfAIiAgiCNQHlgeUB6gHqAfUB3YIBAniCBAJBAoSCogJhAvaDrYRZBCODtANvA8oE1ATuhFgEjIUZBO4EUwSqBQ0FuYULBXsE+QQbBBeEk4QFg6sDawNwA3ADXQNLA2SDWYOCg+GDAgKHgnYCGQMXA76C+gKLgyeC4II8AUSBMICsAI6AywD+AJwAlwClgI8A6oDYgSCBU4FPAjOCQQHdgQSAwQDDAPuAvwC6gLOAr4CDAOIA4oEFgVGBWIGTgnECj4KAA18DiYQvBDyEDgNPAmqBgwFqATCBBgHtgeWBUYE2gSsA4ACMAIwAjACMAIwAjACMAIwAjAC9gJEA3ADkAPsA7QDRASKAwwE2gVUB1QFQgaeCU4KTAewBfQDYARgBMQD/gM4BGAEngQEBaIF3AU6BqQFjgXKBVwG8gY6BvAH9Ao6CuIKFA1GD1gSvBHqEL4TaBYSGLoYchqKHEQe5B9UH4YiGiVYIuId4BrQF2YXhhf6GageFCHOIfYd+hi8FCQQKA24CiYIBAfKBSYFOgSsAyID8gLgAsoCigJuAkACJgIOAggCEgIWAhQC+gHwAZQBwAEyAnICmgPMBV4FsgcGCMIIjAniClgJdAr8C9gM1AxoDfYMMAzAC4AJ8gg4CRYIGAjsCRQMAhA+EfoR1A+SDH4LjgqACQ4JRgi+B7wHvgdGCCgJHgu0C3wMpgy2CzIMHgx0D9ISnBPKEewPdBBMD94PDBEuEHQRbhOgEZYRnhJME9gRlBGwEygVuBQwFQYSZg9mDoYOhA5IDqoN+gyuDCgNIA4ADHAJuAeGCDQLIgwmCo4IPAnWCdAIAAf8BE4D6gIgAyoDBAOUAm4CogJaA6wE+ARWBaQGrAlwCgoHUgTqAuoCJgPYAsgCogK4AtICEAP6A1wF3AX4BhII1gquDRQObg6cDnAOrg8KDnoLZAl0BzwGEgUcBIQFIAgkB84FcgSUAzACMAIwAjACMAIwAjACMAIwAjACtAK8AnADfgUQBeQE+gQcBPQF/AUqB6YHQgaMCE4K6gb8BFgEXgWqBeADIgRMBJoExAQQBRYFPgWMBWYFZgXEBUwIegjyBuQJpAquCUwNghBcEkATyhRUE6ISBBRGF54ahhwEHxQhviJOI/YjlCTiIzgg2B2QGVwaZBnEG7oe0iOeIxoeDBgAE6wPIg2gCjoI6gZ2BngFigT8A4IDDgPqAt4CpgKGAlgCNgIUAvwB9AH0AfwBDgIUAgwCsAFSAR4BqgF0AvoCmgnECmwKoAt0DIQKAAtoDMgO0hAoEEgP5g3kDJQLGAvuCigKmAmaCngNHhAiFPoV+hNWEX4OYA3CDFYKRgjIB8IHwgcACHIJUAt8DagPAhDcDw4QWA7+DpoRihTGEwITJhEkDWwMwg7GELIPRBFsEnQQAhJuEowPMBAqFMAVWBRYE+4RYA86DwIPxA5gDoQNqgxcDG4NUg+EDpQLpgfeBggJpAlUB2QGFgc+CcIIZga4BAIE2gMkBPADOAOCAmQCigLMAlgE2ARgBVAG8AfoCLYGZgSeArwCjgKmApgCggLCAh4DgAOQAzgFEAaCCaIJ9AoUD2AONgqQCm4KdgueCtIIUAqACXwG2gQYBEAFuAdoBgwEEgOaAjACMAIwAjACpgMwAjACMAIGA8ICugJaA+QF5AbeBPgDagXSBFoGsgdWBjgHvge+CYIKVgeQBvwFfgXwBoIEFAReBHQEigSeBMYE7gQoBVAFbgX0BgYJXAleBwIIUgjuCLoMLhIoFj4Vuhb4FkQWBBUYFvgXBBowHXAhWiXMJsAmYCZqJSgjgh7QG7ocphxEH4IiAiWkJTQgkhkSFVARgg2ACt4IWAiIBuAF8AQWBHQDIAP+At4CxgK6AoQCbAIsAgQC6AHWAdIB3gH0AQgCEgIEAswBfgE+ASABggscDowMWg3SDSQMAgqyCiQNjA/GETIQvA50DqwN7gzyDOgL/AzCDMQM8g9eE/wVIBeoFUgSYBCYDrYMvApKCgAJ5gguCNoIOApSDaARQhNmE2ITFBGcEGwRPhTeFc4TqBFyDX4KDAy2Dm4PgA/KEKoOWhDED1wO1hDCEr4RqhDcD94QgBCuD9APNg/IDjwNNAxwC5YMJA/WDTQLighUBr4GLgeQBjAGlgYMCFoGnAQ0BV4FfgXCBL4DOAOMAlwCbAKWAgIDpgMQBIoECAXgBfwFKgXoAnACbgKoAqwCmgL2Ag4DPgNgBEIFhAZGCUgLfA2oEIINSgkECJ4H6gfQB/QGHAl2BzYFPATqA64EuAXQBmgEyAIwAjACMAIwAi4DTgRMBDACMAL6AioDZAMOBRoHbAfeBFAEmgSgBlgI7AkaCM4IcAjECj4MmgnyB6oFIgXaBhYGgAQuBGIEwgTEBMYE7AQCBSwFKAaWB1YJhgsaC/AIQgjqCngOBBRCGNQYTBleG4waVBjaFwwZChs2HcwhXCb6KRoqrimAJyAkRh8EH9QeRCDsIswlYCZaI84fihpWFRYRuAzGCt4KWgoaCJYHbgaIBSgEPAP8AtIC8ALkArgChgJOAhQC6gHIAbIBqgGsAbwB1gH0AQwCEgIEAtgBIg00D+gO7g5yDKALHgtwC1YMfA6AEBIS5BB8EOYPEhCODlYNIA4MEIIP8g+wEn4UJhhcGIwUhBF+D/INUg0mDPwJagocChIJ/goSDvoP+BCsE+wUfBSwE7wTohVcFoASqg/8DOoJYAlqC2gNMA6SDRQM6g3qDAoNqg8QEDIOBA4YD5oQEBN6EjYT3BIUER4OXAxOCuIKPg2EDn4MUgraB/YFigW6BSoGKgZuBXIFxAR6BEgFCgUABC4D8AKKAmQCRgKIAqACugJCA2QDwANeBIAEhgOGApgCvgKwAoQDNgP6AigDKASWBTwGKAciCPQJCg0MEBgNsAlwB14GMgboBdgGFApyCOQFKgQoA1ADWAQsB6wF1gIwAjACMAIwAkQEXgU4B4IFZgOiAr4CfANABfgEMAZEBPwE7AXCB1IJFgtiCkQKLAuACyIMWAqaCOYFhgWcByQIfAaSBeIEAAXwBAQFKgUsBRoFiAV8CIQL9g2kDB4KOgjwCvgOnhMkF6gblh2mHxofrBt8GTYcghz+HmIgvCP2KFwtViz8KBwkXCFEItwh8iJCJuIl+iJMHxod3hkeFbQPbg0sDQQOBAwWCzAK6gjKBk4FYAToA04DMAMwA/YCqAJwAigC9AHIAaYBjgGCAYABhgGWAawByAHmAf4BWg/oEOYPNA9qD0wOHA10DTwORg+mEG4TBBPIEmQTphNKESAQjBEgE84TvBL8E7YWsBg+GfIVehJCEYQQLA7WDDwMAg5sDpALWgmyC64M7g3QD7QSfBQWFtAWmBemF8ITxg/QDTwLugiACKAKagwOCuQIOgp6Ci4NQg64DTQMGgz6Dr4RPhQqFgAXFhX8EiARrg3OCuwIRgoQDZQN0gz4CpwJjgfqBSoGEAZKBOIDpgQCBF4EQARUAzAD4AKIAlwCbgJ6AngC8gJ8A+gCSgIIA1ICYAKuAp4DjgOmA7IFSgQYA1oEpAWMBdwF9AV0BvoINgwQDiYL4AjwBlYGBAaEBWQHLAu0Cn4H2gQAA8ICtAN+BooGFAMwAjACMAIwApQDcAR0BdoFwAPgAs4CngQUBLQDggSkA34EpgXwBQ4HyAmeC7oMPg7YDAALTAhCBiAGuAYqB34Ijgf6B5oGWAW2BQgGLAaIBhgGAAagB34LNA56DvoMbgmgCfAMWhDGFXgcYCAyIigiyB6wGwAe4h/gILAjkiXuKbYvri5oKmAniiRSJQol4CRoJ2wjHB+OHFoZzBZ8EvoPfBAgEU4R6A+EDSwKOggaB6YFOAXmBEgErgMwAwADzAJ2AjoCAALOAaYBhgFwAWIBXAFcAWIBbAF8AY4B9BJmEuASchHWEOYQGBFOELAQ6hGcFLgW8hYmFugXchcuFAYSEhPgFVQXxhaIF4IYmhrOGSoXXBM+EuQRmg80DtoO6g+CD2oNpgp2CX4KuAt4DLQOGBFEE/oUvhX4FsIUthF0DsQL/AjkBjgI3AlMCMoGagdwCnoNRgyqCgoKaAuQDSwP+hG2FCIWphaQFP4R5g7yC0AJRgg4CoAKFgzQCmQJ7AdqByoGAAbyBSwExAOqA3YDdAMSAzADDAPCAnYCWgJiAnYCtAIEA3wCUgJKAoQC5gKqA/YGkAasBUwGxgSOAxAE1AQSBXQFUgWkBbQGeAlKDMoLggqkCKYG3AWsBYII6gsWCwYIPgU8A3QC7AKSBKIE5AIwAjACMAIaAzoEpAZgBjQFEgMWAwIDCgR0AzYDVAM6BOAFtAewB+gIWApADAYObgzKC6AJvAb0BpYHSAj+CNgJJApACBIG1gUGB+gHCgfgBq4GOAgcB7YIPgvoDp4N/AmMCsgN5BCeFmIdXiJKJcYkeCEUHzogvCSOJPwm/ijqLPoy5jFELroqOicEKJ4olCiGJ8oiHh+2HJobThlwFSoUgBPkEVgPag4uDJAJEghqBxoGBgXEBGAEWgSoA0ADAgOQAkQCCgLYAawBiAFsAVgBSgFCATwBPAE8AUAB1BIkFR4WMBTwE9oUeBUYFRIVoBQmGLAaiBowGdYZzhkKFyAUchMeFYIW/BYuF5oXshgOGY4XeBXAFG4VXhNiEbQRtBEIEFYO7AvcCcYJCAo4ClALDg30DqYRbhToFAIVYhJkDsYK4AhuB04GrAY8B8gGTgbACFYLCgsoCRwI1AkYC0QM3g9iEOwSkBUaE2IQXg4qDLAJggcUCKwHfAjmB34FyAToBJYE2gRsBagEhgMkAzwDLgNSA+oCsAKsAowCUAJWAmQCjAJoAmoCUgKCAlgDcAM4BiQKMAoUCWwHqAWwBIADsAMoBNQEsgQWBT4GnAdwCnIMggqOCEQGagW8Bb4IAgpeCMwGcAX6A6wCygL0A5ADMAIwAjACMAL6AvwDegYwBuYE1AMWBF4DggOSAwIDHgTUBMwHpAngCb4KAgwwDMIL6AmOCygKygdGB1wJ9AkCC24LXgkaB9YGVAhgCBII1AeGB8wHYAmYCJ4H7AryDkwNMgpiDeYQTBT0GFggoCVyKKwoJCXuIpIhaiasKfYqCi7uMUw2BDbeMoAtgiqsK2YsripoJowijB+uHaQbYhhiF7ATMhHQDjwNEAzeCnYJggjKB5AGagXGBE4ESgQWBI4DEgOuAlICFgLiAbgBkgF0AVwBSAE6ATABJgEeARgBuhV+F0gY2BbEFoYY1BmMGdIY/hemGAIb7hhKF1QW7hbqFEoSwhB0EZQSrhNeFVYW9Bf8GKoa4hm4GHIYmBZwFBQTEhM0EYoN+ApmCWgJUgqUCjgLBA4SEHQSFhNGEbAS+hDCDjQM+ApMCBIGNgVqBdgFugX0BuYHRAiUB+oG/Af0CG4LzAw0DU4Q7BQMFCwRgg00CxAK9gi0COYICAkmB8IFGAZ6BsQF+AOQA5oDNgMiA/oC7gKwArYClAKEAnYCQAI8AkICUAJwAmgCeAKGAuQDBAZYCtgLDAyCCXAIsAcyBhQFaAPAAyIE/gNSBE4F9gV0B0AJHgheBkYFCAXMBKoF4Ab2BT4FLgTgA7QCMAIaAw4DjAIwAjACMAIwAuQCigNcAwYEjgNUAyADpAI8AzwDHgS4BsAJYAraCIoJwgj2B84IkAegCbYLNAr4CYQLCg30DHQMkAhQCGgIlgrQCnoJhgkMCXILvAxCClgJnA1aEW4P7Ar+DBgRchVIGqAg4CTsJ7QpPimwJp4khCgsLkAx3jOyNsg5HDq4Ncgv1C7GL4IvDCyUJ3Yi9B3iGXAXdBWGFMIRJA/YDYYMbgsgCkAJUAhOBy4HnAbyBDoEEATAA2oDGgPAAmACIALwAcYBoAGAAWYBUAE+ATABIgEUAQgBdhhqGR4XMBUmFaAXdhnkGSoblhqOGeAZYBcQFZAUZBQsEuYPEg4mD0AS2BOIFqQYfhrUG+IcTBvcGMwXYhbkFLQTPhJiEN4M4ArkCOoJxAuaDKYLGA2WD24RFBEiDyAQcBFEDzoNpgvQCdoH5AX4BMwEKAWeBUgFzAUcBkYGIAcICKIIwgkiDI4PFBQEFRISrg98DxYOrAzcCgYK2AlmCNgHtAd8CFQHZAX0A1IDNAPwAsACugK8ArgCjgJyAl4CQgIsAjACQgJUAoACugKWAvYCTgb8CeYMHg2OCwwJwAfICC4HGAROA0oDOgMeBGIE2gTYBR4GBgbGBbIFbgaCBFYE3gXKBMAERgQWA5ICMAIwAuoCMAIwAjACMAIwAjACMAIwAtAEtgTgA7wCIgRIBUIExAUECLAIlgfwBuoFHAYwBo4GhgV6CJ4LjgkYCcIK1Az4DeoNcAsCC4YKbgzyC+YKjAs+CwwOXg/OCxYNxhFmFcYRYA3oC/wPnBN+F54cYiDiIzYniirCKmwp5iuuMDw1HDm+Ox4+Fj0kOFQ0aDOcMl4xVC10JyYi1h06GjIXSBRaEhARVA/sDeoMWAyyC8IK4glwCMwHOgeaBSgEwgOGAyAD9ALCAmYCLAICAtgBsgGSAXYBXgFKATYBJgEUAQQBYBfSFhQVhBIGFI4UWBV4FlYZQhqCGf4XjBbSE3oTwBM2EpIPkg3sDpgRDBOyFVAYmhlGG64b4hpMGJgV6BNsErwQkg+SD6gNugtECVYJbgxsDXYODg5GDYgO9A5sDRgP3BEcEVgP3AyoCX4HWAfGBiQFugSoBLgEpgSIBSgG/AaEBpoHnAmUC0IOVhJcFcgT3BJ4EfYOLg0gDNgL4gscCzwLLgtcCvIITAZUBuYEOgPSArQCogKaAooCggJoAlYCRAImAioCPgJiArwC6gLkAiYDDAVUCS4M6AqWCYgHfgbgBsoFHgSOAyQD/AJwA9IDsgMoBIgEwgRoBPYEfAeOBcoDtAOuA8ID4gP8AooCMAIwAqQCMAIwAjACMAIwAjACMAIwAvgDWAPWA8YCggW8BwgFpAW+BHYFhgS6BFYEyAQaBToFUAdaCYwKZgi6ByQIuAnICpINLg46DTINkgzoDP4M2A2UDv4Q4hBMDc4PlhQyF1YS1g2qC9QNohGqFlYbfB6GIWAkDigiLbovUDHwMzw3+jpQP3RBID86PHg5sDfwNLgwwizgJn4hdhycGKAWBhWYE4gSPBCGDgQOdA0ADMQK5gm6CJIHjAb0BCgE1ANgAywDxgKkAm4CRAIcAvQBzAGoAYoBcAFYAUIBLgEaAQgB7BR+Ff4SOhDeEHwRphHeE2wWdhccGDoWJBVOE1ITOBSgEwoQCg1uDaIOUhCqE2QVkhamFyAY6BfkFzgUZhAEDw4ODg2ODYgNUA3uCQ4IIgssDYAOKg/wDHAMDgwSDAAOMg+AD1APDA0KCzQJWAkmCNoHXgaMBjwG+ASWBN4EjAVsBQoHVgkmC6QNAhDmEpYV+BN8EmwRABB+DbgL2ApGCUYJBgvQCrIJQAe4BVYFYAPoArgCqgKiAo4CgAJcAkwCNAIiAigCNgJiAtoCpALSAkwDFARiB4YKNAuiC2gL+AhiBn4FEgboBaoD/AIOA2wDSgNwAzoDcgPWA5AEgAcKB/ADEgP8AigDYANGA9QCMAIwAjACgAIwAjACMAIwAjACMAJ+AxgD5gKaA8wCeAUyBvADeAMYA2wDaASiBUAEZgRyBdwFcgeuCRoI4gekCfgJ/giMCjAONhDgD+AP8g9KD9QPShH6EkoUjBFcDrQRKBeAFuwQxgxeDaoOohGUFjgbfB3aH0IjFifgKyQykjbyOT49SkBMQnRDjkGwP8Y7gjeKMrYtFikkJEIfmBuuGaoYLBaME4YRag94DYQMugskCnoJwAi8B4AGhgVmBYoE+ANcA9YCtgKqAnwCYAI8AhYC7AHEAaIBggFmAUwBNgEgAQwBvBIuE3YR0g1WDUQO9g9iEsoUfhY8F6YV5hJ0EWQTEhWEFHARKA3yCq4Mtg/AER4S5BJQExYUphR+FUgStA7wCwQLcAnkCbIJsgpcCfwGxgjAC1oN7g5kDR4LHArMCkYKHgt0C+wM8Ay8DbAM5goKCsAJnAgiCLAHZgcCBsoEsgSmBDwGSgekCGILpgwaEPYT1hJCEaIPWg5+DJQKkAn8CHQIoghqCcQHVgbeBCYEOAPaAroCrgKcAowCagJaAkQCMgIWAiACMgJSApACmgK8AlAEAgaiBwwKOg3uDdoMoApgB0AFfgd0CHgGPgPQAp4CDAM2A/gCnAJuA/IDLAbeBsgD6gLOArwCyAJGA14DMAIwAjACcgIwAjACMAIwAjACygK2ApYCMALAAsoCvgRKBOwC7gLKA4AEwAVgBT4EUAQoBZoFNgjGCI4HegmKCjwL1ArQDMAOGhImE2oTphSoE8gU9hVsF5AVwBAUEVoUXhgmFvAQ1g0OD/4QEhO6FrYaMB5qIBgjniaoK+Qw9DUUOi4+fEFaRK5FckSOQfQ++DkqNIYv4Cn+I/Qglh5UHcAayBYMFBQSpg9mDegLQAsKC5oJ7gfGBiYGpgZCByYFZgNGA+wCqAKaAooCdAJuAkYCFALoAbwBlgF0AVYBPAEkARABBBByEHIPfgyuCx4NPg9AEngUyBWaFUYSrA4aDjwQ+hFSEWYQ3gxiCdYKMgzMDewNkA6SD54QYhIiE3IQDA2ICroIbgdABeoENAVeBNoDpgbyCMoLuA30CwwKighmB1IH+AjwCAgJJAr4DEYO4g2cDcQLUgtsCswKaAkKBxoFUARQBCoFQgaqB04JUAuIDYAQOhKMD+ANHgw6C2YKcgmaCA4I+Af2B1QHLAagBNQDJAPAArgCmgKWAoICZgJQAkYCNAIUAhgCKgI6AlYCygIWBFIGdAfWBdoGAgr8CZII6AgQCSIGbgXYBdYEFAOUAowCygKgAwYDpgIUA/4DNAZiBSADlgKiAp4CMAIqA1wDogIwAjACMAIwAjACMAIwAjACMAIwAjACMAIwAjACXgPWAowCBgTaBo4H6AYcBT4EUgRgBSYGygaeBjwH8ggQC4QM9gwMD2oR+hSMFxIYsBigGIwZohqYGVIVTBH+E14YrBqIFpwSlg+2DuYQVhNCFmwafh0QIPYiHiY+KhAvEjRkN846KD8MQ1xF+kReQxo/xjh6M2QvJCuwKKYl9CKSH6Yb8BiEFrYURBGuDiYMhArcCWwJAAliCOwHJAjwBrIEOgMgA+QCsAKMApACegJ2Al4COgISAt4BrAGCAV4BQAEmAQ4BZAz6DBQO7gxiCugKHA4+EagQyhBiEH4O7gpMClQMRA3UDAINXAvyB6AHxAiiCTgKoguADXAPVBKIE7IRRA9EDGYJwAYWBKADiANMA0IDsgXkB8AKwAksBtYG7Af6BdIFogcaCNIGfAmeDegPeg/eDugOFA44DeILrAk2CMYFKgTsA2QEjgXyBogH5AgKCz4PrBJCEUAPGA4MDegKAglGCKoHagfQBnwGWAacBIYD4ALeAsICoAKGAnoCbgJYAkQCKgIQAhICJAIuAlgCgAPmAzoEfgSMBJYElgV4BtYFRAdACeoGRAR8A2IDJgPYAsACGANGA9QCogLOAlQDcgSqA8QCMAKgAjACMALSAugCegIwAjACMAIwAjACMAIwAjACMAIwAjACMAIwAjACwAJMAiYD/AX+BQQGUgbEBaAEoAQGBUQF0gXiBrYIUgp8CjgL+gxOD0YSmhboGvgcch2gHQAeXBxoGHQUxhH2FHoZIBxoGFQUfBE4ERwSTBWqGB4cUB9UIbgkxCggK8guzjHANJ45HD8ORKRGAkaORK4/9jnoNUgyPDD2LE4pYiW8InAfAhwqGR4V4BGmD5wNWgs8CWQHvgZsBnwGJAeYBiwEOAMOA/oCIAMgA+oCnAJoAl4CWgI8Av4BwgGMAWABPgEiAQoBrAlICS4LegwECtAIUgsODsIMnAsMCwQKYAicB84I6Ah8CE4JxgiwBpgFagZSB4wJagzyDjgQDhJcEhwRGA/kDXILQAiwBigEJgP6AjgDsAQ+BkQHUAdIBYIFegcgBZgEegaIB8QGcgmsDO4NNg06DD4N8AyGDNAJIAh+BvAE7APUA+4D8ARgBrIGgglgDAgPJhMOE3IQeg1UC5gJjAh0B3IH3AZUBm4FpATCAyADsAKaAqACngJ0AmgCaAJaAkQCNAIaAggCDgIcAkwCygKmAsIC4gMiBFgEtgPeAyoE3gRgBogFEgRMA0wDHAPEArgC3gIqA+gC3ALgAuYC1gOaA+ACMAIwAjACMAIwAooCMAIwAjACMAIwAjACMAIwAjACMAIwAjACMAIwAjACMAIwAgwDagSkA+YDIgYmBvgEaAUWBuQFqAYUBxII4AhiCnoL5gysDooRIBVCGeYdICL0IugfuBsoGRIWNBP6FUoYkBoMGLYVuhRkFJoUnBV6GZQdhiEeJNwlkCeSKiYuwDHINRQ6sD5IQ3BHVkiaRlhBdD1YOCo26DM6L7Yr0Ci0JIAgYhz4GCwWBBXmEVoQmg16Cd4GnAUOBaoEvAQiBSQEhANKA3ID2AM4BFgE5AMUA5oCdAJoAiYC2AGUAWABOAEYAQABfgYiBxoJuglKCbQG1geaCdIJZgggCDIHLAb4BPgEIAWcBUwHDgkcB3IEqgTOBmAJ4gxwDoAO5A4QDsoMdgo6C+oLrgqkCEIEJAP4AvoCiANyBKIEFgXoBKQEigUkBY4EigU+BkoGRgj6CboKZAv6CZoKLAoEC0gJaAYiBXoExAOIA+gDwgRqBagG+ghGCxIPehN+EuwPfg7KDVoL+AmAB/gEMAVIBrQGwAQoA9QCtAKOAowClgKIAm4CagJYAkYCPAI+AgAC/AEKAigCUAKsArwCLgM8AzYDJANKA6gDPgPuA/4D5gNOAz4DHAPSAqICxgLcAowClAK+AvYCQgMwA84CwAIwAjACMAIwAjACMAIwAjACMAIwAjACMAIwAjACMAIwAjACMAIwAjACMAIwAogCngI2AxAEvAUwBoAGBAdkB0oHtggyCQIJegk0CgYLBg1wEIgSxhSEGLwdaCSQJGIgFB1UGlAVxhKCFHoWQBnWGvIZnhg2F4QZQhqmGnYdICF6JHglyCb4KCosVDASNJ43rDtmP0hE9kdMRiZDcEBwPVo7JjeUMpYvzirsJVQhgh36GgYZuBXaEt4QPA2QCTAJggfUBp4FkgTkA+wDtAN6AxwErAVkBaYE2ATiBJ4DrgJcAkYC7AGaAVwBLgEMAfQACgQEBQIGhgXKBboE+ARoBigHMAYCBgYFZgTuA9gD4gMMBTgH9gdWCNAEMASGBjIIMArOCVIK/AoSCmAI/gY2B5oHAgi0BpYDDgPkAuQCCgPYAigDxAMABEwEYgROBDoEegRiBQAGuAbgBuQIhgrqCJoH3AbCB9oIgAcyBpYFTASuA5oDOgQqBYwGDAjWCRgOIBEOEvwRPBHED1YNgArkB/IGoAQiBMAEnAP6AsYCuAK2AqoCkAJ8AnACagJuAnQCUgM0AvQB7AH0ARACLAJoAroC1ALEAr4CJgMUAyID2AJKAxoDlgMwAx4DHgO4Ap4CuAKaAogCfAKMAtQC3gLEAp4ClAIwAjACMAIwAjACMAIwAjACMAIwAjACMAIwAjACMAIIBKQDdAQkBaAE7gTkBM4DnALSAmAD6gMCB54I8gcoB6YIQgnSCt4KDAvKDIAO/g4mETYUDBc2GpgeNiSuJV4i3h6GGbIVIhRaFfQW/hnwHd4e/ByAGzQeuh94HsIhhCXiJmAnSCdQKKQqei14MDI0VjjKPORBBkSEQeA9JD6WPnI8ADpENj4xjiyMKEwkkiDiHR4aMBZUFHwSlg64DO4K0giwBvoFhAZ4BcAEigUOBaIGlAf8BlgGugXKBeIFjAN4AlgC/gGcAVQBIAH+AOQA1gPaAwIE3APwA/4D2gMGBEIEUAQYBNoD1gPUA9gDmgQ8BroFhAaGBxYFagOwBBQGAgdKBoIG0gakBtYEWARWBG4E1gTIBUAE8gLSAs4CmAKsAlgD9APmA/wD/AP+A/4DEAQqBMgE7gVYBmwGIgfEB7AFogXCBaAHeAiwB/4EKASWA0oD+gMgBaYFEAfICaAL7AxoDgwR3hJ2EaQOhgxEC+wJ0AfcBIoD1gIKAzwD1gLKArACogJ8AnICjgJ+BNYCJAIAAuAB1gHYAeoBCAImAkwCXgJmAqgCxgLSAtIC7AIeAz4DagNEAxQDBgPMAp4CqAKMApICjAJ8AngCkAKUAjACMAIwAjACMAIwAjACMAIwAjACMAIwAjACMAIwAwIFcAOOBUgGlAbaB8YG4gdGBsoD6ALWArADsAT0B4YJngeKB14J2grCCwYN4gwkDlARihOAE7oU1hjUHOog2CUUKM4jph5YGgIX2hWIF6QZ4Bx0IFAiACFiIF4i3CNcIgImvCjiKAAqRirYKmosVC+sMno1rjl4PoI/Zj7IOwA56Di0Obg3fjbwNDYvTCr4JgQlPCKUH7IcUBnAFkQUIhHEDkIM6gmyB2gHWAeyBrgHMgikB0AJDguYCiQJdgfmBjgHRAVmAkACAgKYAUgBEgHuANYAMgTuA9wD8APaA9YD1APUA9YD1gPUA9QD1APUA9YDDgQCBBwEWgbqBu4E3AL+AmYDFATwAwYEWAS2BCYE6APoAyYEKAU0B7gGugQCA64CZAJ4AqYC9gIsA5YDwAMMBA4E1gPYAwQEcgXuBoYE5gSMBl4F9AQ+BbAFFAgyCFoGxAT4AqAC2AIOBCgFrAY6B/4IHAqSCx4NrhBAEhgRxg4CCywJRge4BAIDqgLIAloE1AT+A6oDDgO0AmgCZgJOAhwC/AHeAcYBuAG4AcIB2gH4ARQCMAJGAmQCdgKmAuAC9AIcA0QDEgP2AuQC4gK6AnoCigKUAoYCfgJwAmICYAKMAogCMAIwAjACMAIwAjACMAIwAjACMAIwAjACMAKwBfQGZgVWBN4Gqgh+CqgJsAhSBYYEhgNkA/YEygfgCcoI4AcuCCAKvgywDlwPThEkEiITThY6F0AYUhp0H5gjNieUJwQj1B5OG4QY5hc6Gkocsh2qIVol/iXaJI4mbCb6JOIomitQK/ArYC1iLggvGjC0M4I3rDt+PRw6AjkkNzw0bDSINSQzHjEkMYItHCguI+Ag/h/uHZIcXBvSGUwYVBQSERANXgo0CaQH3ghICToKmAueC0gNSg4wDf4LTAqeCAAIggVAAiYC/AGQATgBAAHeAMgApgZGBVYF2AUMBTQEBATWA9QD1APUA9QD1APUA/YDSAPEAjoDsgR8BloFxgJwApYC+AISA34DyAQSBcYDXgMkA3QDjgRSBxIG7APuAtACkAKqAnoCeALeAvACMAOaA+YD+AMeBNQDugNWBfIDggQyB0gHcAX2BEIFHAduBWwExgUqBfYDxALaAh4EfgTMBVwHlggaCQoLGA5aD+IOOA6SDFwK+gfGBVADdgK4A0QEwgRCBZAD3gK2AkgCKAIUAvQB2AG8AaYBmgGYAaABtAHQAewBDAIoAj4CYAJ+ArACwAKyAtIC1ALyAuIC0ALQApYCggJkAlgCaAJYAlwCTgJaAmQCMAIwAjACMAIwAjACMAIwAjACMAIwAjACwATGB0YHOgciBuoHYgpqDL4KdgiOBuwEygMQBFQHbgoIDEgKcgpKCvoM4g8QE/YSzhTwFvQWGhkQHK4cFh18IQ4lpia+JbAi9CAEHtwbRhu8GxIg/CDSIgQnbClkKRAqmikOKLApPi10Lr4uCDDgMIAxjjGAMwQ3KjruOK41EjOQMh4v3C4uMdow4CxeLPoqVifeIiQflhzyG9oaEhpmGjgabBfIEYgNmgxkCqoI5giICu4LXg10DGwNpA7cDkgNBgy+CrAHogT+AQgC9AF+ASYB8ADOALoAsgmiB94H9AfUCJgH4gXwA9oD2APWA9YD1APkA2wDZgKIAsQCUAMqBPAE7AKAAkYCXgI4AzYFDAduBgAEEAPSAugCaAOMBYwEggMmA9oCggKIAoACgAKgAsYC/gJKA3ADMANOA0oDSgOuA4oD+AR2BnAHSgf8BX4EJgUoBPICngP6A7oDCAOYAuoC1gMWBeoGegd0B24JyAqcC2wK3AnmCdwJ+giUBqwDZAJWA/oFPAZwBPYCkgJkAioCCgLsAdABtAGaAYgBfAF6AYQBlgGuAcoB5AEAAhICLgJOAmQChgK8AsQCxgIGAyYD6AKuApgCeAJeAk4CTAJKAkYCQgJAAkoCWgIwAjACMAIwAjACMAIwAjACMAIwAjACOASKBo4H9gdEB3YJ7gvADPwJBgkoB/gE9ARaBhQJSAwcDWoMMgyGDEwQBhRmFroXQhlIHDQcchyyH+QhmiHUInAlRidmJp4leiMsIZwgXh7wHZ4gHCTsJKoniis0LCIsrisgK04rVi28MOAxADK6MZQylDJmMhgz5jXmNDYxCC5MLfYrMCr+LOouSCsOKMImLCUKI1gffhsCGY4XCBZUFhwY+Be+E/wP7gwuC7ILnAsiC/oLSg1IDXgMFA1oDioOYA16DBQJ1AS2ARgC4gFmARIB3gDAAK4AWg38CmQJgAjuCcAHzgRMBDwFAgUgBIoEAAS6A4wCUAJ4Ao4C3gJuAwwEPgOkAiwCQgJOA54F8gdKBtgDIAPWAswCUAMEBLID8gL4AsQCZAJyAnICiAKKAswC+AIIAywDDAMQAxoD8gLWAugCngPUBCAF5gamBfoDJgT2Aw4D6AIMA74CXAJsAqoCXANMBKwFogWmBfIGzgcgCAwHxgUMBnwGXgZiBJ4COgKQAjYDCgPGAoYCUgIoAgYC6AHMAbABlAF8AWwBYgFiAWoBfAGUAa4BygEIAggCGAIsAkgCZgJ4ApICrALcAgADugKYApQCeAJeAk4CRAI8AkICRgJGAlICcAIwAjACMAIwAjACMAIwAjACMAIwAjACJgP0BB4HZAkOCkQLjA0wDQQLeghWBq4FyAbYCC4LnAwICs4IdAmcDLARaBYyGQAbVB0wIDwhsCHkIgYkHiVEJognOilKKewnvCZaJZAkBiN0ImQiTibsJyAqzi3GLkQuFi52LYosPi3CL8IuHCu4KkItnCwoLBwtcjBmL/4rgiegJ+wnhCUmKc4rNikIJVgjZiKuIoggZh3qGbIW0BRKFBYWzhbyEw4QfA64DgoOxAyYDBQN4A72DgQNnAzSDCQMRguECtoHZgN2AQgCwgFIAfwAzACyAKQA1g/iCyALRApyCoIJ+AfIB/QHfgeGBowGvgRAA34CigKQAqoClgKuAtQC9gISA7YCogKEA3YFqAasBA4DiAJwAogC0gLWAugC0gKoAogCOgJOAlYCVAJ+ApYCsgLOAg4DDAMCA64CqAK6At4CIANiA+gDUAbQBrgF/gMqA+wC+gLWAogCNgI0AkYCmAI2A+oDJATwA1YEvgTmBcoEFATIA7IDPgOOApICaAKKAooCaAJQAjgCGgIAAuQByAGuAZQBegFmAVYBTgFOAVgBagGAAZoBtAHOAeQB/AESAjACPAJwAo4CyAK2AuwCzgKWArQCfgJqAmACRgJMAmICwgKOAmoCggJyAjACMAIwAjACMAIwAjACMAIwAjACMALCBMoG+AgOC7YMyA6cDjgM9gnaCLIH3gaUB8YJkgk6B1QGwgiMDMQQ3hQ8FjwXpBm+HJQfRCJgJJAmzijsKEwpfCuMK+gpail4KSIpDCisJpIloic+Khosei96MegwgjCqL7Qs3Ct8KnwnkCRqJNwneCZ4JWAmMivyKjooPiTMIiAiZCDQJNwnaCbYIxghqh+0H6AfQhxIGf4WZhRUE6IT6BPuEQIQQhB4EKAPag5iDsgOWg+UEMoOhg3IDOoLKgqUCBIGdAK8AQYCkgEoAeQAvACmAJoAABGqDvoO6AzMCmwK1gniCOoFaAW8BcgEDAQeA+ACwgKCAogCiAKIAogCnALuAsoCzgLwAqYDAAT4AqwChgJ+AooCoALEArQCnAKAAmQCSgJGAkYCRgJaAlYCagJyApAClgKeAogCggKUAqYCeAIsAy4FtAbUBWYEbAP6AxwE0gNCBBoE5gKWAkoCgAKEAuYC/gJwA9ID6APEA3AD6AL4ApoCggK8AogCXgJmAkYCLgIWAgYC8AHaAcIBrAGWAYABagFWAUYBPgFAAUoBXAFyAYwBpAG8AdQB7AEEAh4CNgJaApICtAK0AtYCwAKMAsQCiAJkAl4CUgJYApgCmgXWAmQCaAJ2AjACMAIwAjACMAIwAjACMAIwAjACMAPwA7YFwAc4CiAMYg5kDXQKGAgqCDoHDgX4BGYGQgZGBWwFOAdoCgYOsBHcEdgT/hXQGHAaEB0gH5wioCYkKsIrxC3OLHosLiwoLUIskCuSKsYp5ikQLKAuEjGEM4YzpDIaMIArgCi2JcwhDCCUH5oj6iG8H2AhAiZmJywlfiI2H4YcphyeIswksiLoISwg+BzyG3IcQhk8FqIUGBPGEsoSdhL+EQgSeBJ6EqgRLBFYEBQRMBG0ESYRZg4kC4YKbAmWBvoDhgH4AeABXgEEAc4ArACaAJAA0BD4EWIP3gtSCrII4AZABlQEWAOeA2AD8gLuAiwDrAKQAmYCbgJyAmYCYAJ2AogCjgKkAqICuAK+AroCogJ2AnQCigKOApACkgJoAmwCVAJGAkQCQAJSAlQCWAJOAlwCYAJaAngCdgKMArwCuAIsA8AD2gNoA9oD5ATQBMgDtgMEBGwEXgMkA9ICMAJGAqICxAIeAzIDHgO+Al4CMAKsAsoChgJ2Am4CUgIyAhYC/AHqAdgBxAG0AaQBlgGGAXIBXgFMATwBNAE2AUABUAFmAYABmAGwAcgB4gECAigCOAJ0AqACrAKuAu4C8ALQAtYClAKUAngCTgJKAsAC+gXKAkwCUgJcAjACMAIwAjACMAIwAjACMAIwAjACMAL8A/oELgfeCCAMEA0QC0QHfgbyBeYFPgTGAwQEdgSeBAQFWgbyCDoNZA9aDpgQsBNGFDYWdBhkGkQeFiLwJW4pSi2ALzww1i8QLhItji3uLQIsviuELVow7DIeNWw0yDIEMWIsfibsIIAcJhu4G1ofdB4AHMQesiEgJJAhQh8qHTIZ3BouIHAhCB5wHGwbgBsIGtwYUhdaFKQSZBKGE2YUoBK4EvASghLQEkATIhOiEVoScBLwEdIORAxsCToIlgiABZoBrAECApgBKgHkALgAngCQAIYAWgyiD94P+gyMCr4IFAcaBe4DmANcA/oCygIMA/oCqgJ8AnoCYgKMAnQCVAJaAn4CbAJwAm4CkgKeAogCiAJiAlwCfAKMAooCfAJcAmICSgJCAjICMgJEAj4CPAI2AjYCOgIwAjQCRgJgAo4CpgLSAswCtAKgAjoEvgW4BGoEWgWqBZAEqAPIBL4DlAI6Aj4COAJaAoQCaAJoAkQChAKqAnACdgJGAjoCIAL+AeYBzgG8AawBngGWAY4BhgF6AWwBWgFGATgBLgEuATgBSAFeAXYBkAGoAcQB4gEGAjICUAKSApYCtALAAp4DcARwA9wCnAKuAnoCOAJCApYCRgOMAjACQgI2AhICMAIwAjACMAIwAjACMAIwAsoDEASQBFgGpgYOCLgKvAqACKoFAAXkAyYEmgNcAzoDnAMkBIIE7AUICEwLygv6CmYOag+sEPYSYhSiF9gbuB4oIHIjpCjsLmgymjHkMJAwLjDYLhIupC/CMPIxAjQyNI4xJi5oLR4qwiIYHQQYrBaYGFIcqBtiGWIbZh8gI5IgShzgGUYXKhm2HNYdeBmYFoAVIheEGHQWvhSIE94ROhIIFG4UihJUEd4RJhEwEqISphFgD0QPhA8cDiwKzAUqBKoF7gVmAmwBBgLCAUwB+gDGAKQAkgCGAHwAPAoYDHYP8A3+CToIAAaiBO4D2ANOAyAD3gLwAg4DugJ8ApgCZgJQAloCXgJKAlgCVAJQAkYCYAJYAmgCdgJiAlgCiAKiAqYCiAJYAloCTAI6Aj4COAI6AjgCLgIgAhYCEAIQAhICHgI4AkQCbgKAAnwCaAImAzQF0AauBRYGcgV6Bh4GagUsBZwEugOKAn4CUAJqAlICkAJ+AnYCmgKMAm4CTgIiAggC8AHUAbwBqAGWAYoBggF+AXwBegFyAWYBVgFEATQBLAEqATQBRAFYAXABigGmAcYB6gEQAjYCQAJqAngCgAKMAsgDXAUKBMoCmAJ+AmQCQgJAAkoCcAJ8AjwCIAIMAvIB7AH2ARICMAIwAjACMAIwAgwEIgXGBYAFpgWqBmQItAeABS4EFAQeBIYDDgMMAzQDcAO2A/oFWgiICSoKGgnqCWoLPAwODoQPchIeFvgXbBlQG9ge7iPWKpwwYDJUMlYybjLWMeYwHjMuNL4z6jBsLQgsDCqWKLAnHiGeGlIWehQ2F2AbpBrmFnwY1hwkIpIgqhzqFywVKBYoGeIa3hfCFGASnBPwFFwVyBNqEy4S0BE2E34UVhOUEaoQbhBSESAR3hCYDmgNKAwMCwAHKALEAUoCIAKGAQwC1gFiAQwB0ACqAJQAhAB6AHAANgiQCqwOWg56C3QJfAfsBKwEXgVwBJgDTgMqA9YCxgKYAnwCdgJUAloCXAJGAkACOgI8AjwCPgJAAjoCSgJSAkoCcgKEAmwCZAJiAlICVgJUAj4CPgI0AigCGAIOAv4B8AHuAfIB+gEQAiQCQgJkAnIC+gIIBJIE/gZOCKAI3AYMCDAJDAjiBvYFIATOAnwCbgKGAmYCegJaAmQCTAI2AigCGAIIAugBzgG2AaABjAF+AXIBbgFuAXABcAFsAWIBVAFCATIBKgEoATIBQgFWAXABigGoAcwB9gEyAmICSAKiArQCfAMOBSgFtgQQBFADEAOkAmYCSgI4AmoCYgTUBY4CCALuAdoB2AHoAQYCHgJOAjACMAIwAp4DPAVmBxIGBgXkBXoFMgR8A5wDDAS+AzQDwALSAvoCOAOwA0wFwgbMBnQGsAYOCHQJwgpeCzgNJBAgEloTchXWF1IcliHwKOQugi/IL6gwBjN8NKY0tjSqM9ovZio6Ji4ldCZkJUImIB9uGcoVrhKmFCwYOBgkFLIUnBmoHsAdPh3UGBwU6hP0FlwYYhhQFWwRQBAYEkoTTBLwEUYQyA8kEo4TPhIQEVwQIhBGEJwQZhFcEIQOggsECPgClgF6AS4BeAEEAtYBZgEQAdQArACUAIIAdgBsAGIAPgqKDNoMhAu4C2oK0ghyBxAIRge4BLADcgMQAxwDIgOcAqACfAJEAkQCUgJOAjQCLgIiAiACIgIqAiQCKAIuAj4CRgJUAl4CeAJiAmgCZgJSAlQCRgI4AioCFAIAAu4B4AHYAdYB3gHuAQgCJgJaAowCKAOIA1AEDAZ4CF4K9AjcCYIMxgrMCEQFsAPQAoACigJ6AmYCUAI4AjICKgIYAgoC/AHmAdABugGkAZABfAFuAWQBYAFiAWYBaAHCAWgBTgE+ATABKAEoATIBQgFYAXIBkAGwAdgBBgJIAogCbALWAvYEsgbuBxYHaAWYBHgDMgOeAnICRgI8Al4CcgXEBWYC6gHOAcABxgHiAQgCKgJ6AgADMAJ0A2AE1ASGBt4EAATsA7IDhANcA5YD0ANKA8wCAgPwAkYDkgNeA9gDLgSkBAgFuAW6BqwHsgikCf4K8gysDu4QqBNuF5obWiFSKCwq1iiAKlwsiDDCMnQzVDEqLhorziX2IRogyiGMIo4iTB2QGJYU6BAqEr4VahWoEPoQahWSGTYZDBoAGQYVnBKWFXQW7Bf8FWoSiA4ADi4OYgxyCx4KDgt+DhASRhP4EZYRvBEWEKoNwg3oD6gP5gxYCZAEUgEaAZIBAALSAQEADAHQAKgAjgB+AHIAZgBcAFIAvAjWCXwKuAjuCJwIoAlACRQJDAcGBeoDTgMAAzwDOgPUAtwCigJoAlACTgIyAioCIgIUAhQCFAIeAiQCLgI6AkQCTgJaAnACfgKGAngCegJoAl4CVgJUAjgCEgL2AeQB0gHGAcIBxgHUAe4BEAJSAo4C1AIKAxIEHgZUBpQJdgvSCpoLhAjoBYgEUAO2ApQChAJcAkoCQgIqAh4CFAIEAvgB6AHWAcIBrgGaAYYBdgFoAV4BWgFaAV4BYAFeAWIBSAE4ASwBJgEoATQBRgFeAXgBmAG8AegBGAJYAoICdAKoAqQFBAlyClQITAasBHgD1gKUAkwCOgI2AioCJAIKAuYByAGwAaYBtgHgARICqALeA9YE+gQsBcwFkgayBmgEYgMiAwwD1AL6AvQCXAPsArIC7ALcAsQCEAMQA3ID6AN0BAAFoAUaBrwG6AeYCSoLKA2aDhYRwhN2FrYapB8oJBgjJCIyJTQpFCx+LGouNCwYKDwn/CMCH64b/BusHHAcEhuaGIYVtBDgDw4U6hLiDVIPzhECFl4WFhZcF+oUhhF8E9AVGheaFZgS0g0oCgoJugemB7QI2gr8DC4P4BAWEtwSihC+C6YHqghmCwAM1grWCbgGOgKkAQAC1gFeAQEAyACgAIYAdgBqAGAAVgBMAAEAwgXUBh4HmAbUB3gGOAgKCEAIYAfkBSAErALwAgYD6gKiAooCegJiAmYCWAI4AiACFgIOAggCBgIOAhwCLgJEAlICWAJoAnQCdgKEAnoCdAJwAnACXgJYAjYCDgLwAdgBxAG2Aa4BsAG8AdYB/AFMAsQCxALqAogD6ARuBWgIWgrwB6YH0AV4BNIDzAKgAnwCbAJSAkACLgIiAhoCCgL8Ae4B4AHQAb4BqgGYAYYBdAFmAVoBVgFUAVYBVgFUAUwBQAEyASgBJAEqATgBTAFmAYIBogHIAfgBKgJ+AvQCigJCA7YGZgqoCmgHIgWUA/IDRgOuAkoCNgIeAgYC8gHcAcABpAGSAZIBrAHiASACpgJeBDAFrgVWBxoIdgnYB7QEXgOsAqwCqgK6AsICrgKUAqACxgLiAtIC+AIiA0oDmgM4BMYEdAW4BUYGhAf+CD4KTAsWDd4PVhMYFuwYCh7gH+AcNByKH2AkNCa4JjAp0CdcJCIiTCK+Hq4Z7BbkF4oXoBecGOoViBDyDYwRThBuDDINmBDQFF4ViBMOFZIUNBEWE+YWiBdgFMoPlguQCDoHBAYIB1wIOApgDAIOrA4aENgP0AsCCBYFIAZ2CPgHNAc6B3wFJAL8AeYBagEIAcYAAQB8AGoAYABWAE4ARgABAAEA8ARqBjAFggSsBc4EQAXcBbwGsAVQBGYDKgMEA/gC4AJ6AogCjAJsAmICRAIwAhwCDAIEAgACCAIQAh4CKAJEAmQCeALSAuQCrgKUAoACggJwAmoCXgJEAiYCCALqAc4BuAGoAZ4BnAGmAbwB4gEsAowCiAJ4AvoC1gNUBEwGyAZaBQQFXgRiAxoD7gKCAmACTgI4AioCIgIcAhQCDAL+Ae4B4AHQAb4BrAGaAYgBdgFoAVwBVAFQAU4BTAFKAUABNAEqASIBIgEsATwBVAFuAYoBrAHSAQYCQgJ+AtoCvAJQBA4HyAp8C/YIVAZYBNIDPgNwAkACHAIIAuoB0gG4AZwBhgF6AYIBqAHqASgCcALiA+gDqgM6BSAI6ArSB1gEDgNyAt4CigKIAqACsAKcApYC9AIyA24DcgOYA0wDrgNKBLAE5gQOBsQGsAfqCMgJbAvADDoOdhEMFRYZkB2gGzoXGheMG4ogcCGmIVoknCNcIdweqB+cHbIYehSAE8oT/BSgF4AWdBCKDMQN5g5UC4wMVhCaFIAUHBKMEsYT8BBAEuQWGBhaExANsgk+COYHvgYiBnQHRgheCWAKxgqwC9YKxgeiBdwDAgREBfQDsgPiA8ICBgLyAX4BGAHOAJoAAQABAFYATABEAD4AAQABAAEAIgScBIAEjAPYAx4EPgM+A2YDZAMsAxwD7gKYArICkgJWAlACTAJSAkQCNAIgAhYCCgIAAv4BAgIMAiACPAJaAoYClgLuAjQD+AIAA5YCggKIAoACagJMAjYCEgLmAcgBrAGYAYwBiAGQAaQBxgH8AToCTAK0An4DvAO+A+wD8APoA5oDFAMGA+4C1gJ6Ak4COgIuAiICHAIYAhICCAL+AfAB5AHUAcIBsAGeAYwBegFqAVwBUgEEAUYBQAE6ATIBKAEgAR4BIgEuAUIBWgF2AZQBtAHYAQYCPAKMAtYCIAMOBdAHpAn8CkwJFgdiBtoDpAJyAkICHAL0AdABsgGYAYABbAFoAXoBqAHyASACqAL0AgQDBASqBWgIiAtaCGwE1AJaAmoClAKQAoIClAJ6AqoC0gIeA4IDtAPMA74D1AMSBNAEcgYmCfoJNAnGCVoJbAiMCFoLUhEwFVoZDhweGJITIhX4GXweQB2EHQYgzh90HqQc7BvCGpQX1hO0EKIQshO6FzwXEhEqDSQLTAw4ChgMzA+qEgATYBECERYTcBDSEHQVAhdAErwMyApqCeQJZgiCBYIEYgXeBTAGEgYsB6QGLAWeA3ICEAL+AZgBggG+AQQC8gGKASgB3ACkAH4AAQABAAEAPAA2AAEAAQABAAEAXAM4AxID+gLWAgwDmgK+AqQC9gLAAqwCrAKaAnoCbgJeAl4CZgJiAjoCJAIaAg4CAAL6AfYBAAISAiICQgJyApoCvgIIA8gDqANAA7oC4AK6AqgCegJgAkACEgLoAcQBpAGMAXwBdgF6AYwBqgHWAQgCSAKqAh4DQgPOAuICAgMEA+QC7ALuAqwCdAJeAj4CKAIeAhYCEgIUAgwCBgIAAvQB5gHYAcgBtgGkAZIBfgFuAV4BUAFGAT4BNgEuASYBHgEaARoBIAEwAUYBYAF8AZoBuAHaAQYCMgJuApQC5AJ+BBoFLgYSB24FogRyBNgCggJkAjYCAALaAbYBmgGAAWoBXAFcAXYBsAH8ATQCnAIUAzoEfAViB7YK6gvaCMYEYgJiAnoChgJ6AmwClAKAAogCsgKyAjIDhAPeA5oD9gP4A+oGVgnmCQQJMAiyB+wHNghaCIAL6hG+FagYXBisE5gQUhL8FfgZcBnGGgQeXB3sGmYX+BWIFwoWWhLADnIO0hEsFkYWwBFGDrgMdgrOCP4IoAw8DtIPEhE2EGIPnA7sECQVBBVSEE4NTAvSCtwLUAlABcwCoALsAjoDKANmA3oDhAPOAuIBjAHCAe4BAAIGAtwBggEuAeoAsgCKAGwAVgABAAEAAQABAAEAAQABAAEA3gLyAhQD8gLQAsICtAKqAr4C4gL2AsACrAKkAoYCagJgAlYCYgJgAkoCJgIUAgoC+AH2AfIB/AESAjICWgKgAsACyAKOAzwGDgWGBFgEpgMeA9ICngJ8AjwCHALuAcQBoAGCAXABaAFoAXYBkAG0AeIBJAKGArgC3ALEAoYCqgLuAuAC2gKwApICYgI+AiwCFAIMAgoCDgIKAgoCBgL+AfYB6gHcAcoBugGoAZQBggFwAV4BTgFCATYBLAEkARwBFgEUARgBIgE0AUoBZgGCAZwBuAHYAfoBHAJEAnwClgIQA0QDjgNqAy4DHAPUAngClAJSAhoC6AHCAaIBhgFuAVoBUgFaAXoBugEIAkAC4ALAA5gFIAfKCcgKkAngBuwDNgJcAloCVAJWAloCdAJ8AogCqgKeAtICAgMOA/wCYgN0BGAHUAdIBmIF5AX2BjIIsgioCeoNvBEUFKoUYhNWEUYPEhBYE04XuBZyGVQcpBvaFmYSTBKCE7gSShAYDcwMXg+IE4IVRBKMEF4O7Av+CKIHvAlgCpYKCgw2DVwLbg7yEfASEBPYEFIOSA3wDOYL/gdIBK4CRALSAQoC5AHoAYIC0gIOAvABAAIeAhQC5AGmAWIBIgHsALwAlgB4AGAATAABAAEAAQABAAEAAQABAAEA3gLgAtIC0gLEAsQCrAKsAqQC6ALyAqoCogKGAmYCYAJYAk4CSgI6AjgCJgIUAgIC8gHsAewB+gESAjgCcgKeAqIC6gKeBJAGsgV6BVYFgASMAyID4ALWAmQCNAL8AcwBoAGAAWgBXAFcAWQBeAGWAb4B7gEkAkoCeAKcAowCmAK0ArACnAKIAlYCSgIkAhICBAL8Af4BAAICAgQC/gH8AfIB6AHcAcwBvAGqAZYBhAFwAV4BTgE+ATIBJgEeARgBFAEUARoBJgE4AVABagGEAZ4BuAHQAe4BDgIsAkICagK0AvYC/AK0AqoCiAJcAnQCUAIiAvQB0AGuAZABeAFiAVIBTgFcAYIByAEUAlQCCgN+A7gFRgi+CooIEAYKBZ4CBAJwAmwCXgJSAlYCZAJgAmwChAKIAqQCzALIAt4CFgMAA5IDGAQsBJwEAgVUBp4I2AlOCsoMTA5SDzgQsA+sDlQNqg7wEt4VYBTGFuYXNhjUFBoQiA4eEAAP6AxMCxIMmA5AE9QW2BRCEtAPDAw4CFYGXAbsBZgGigf2CPwIbAygD+AOAg/eD2oPVA6uDVILrgfGBMICHAJaAcIBwAH6AcICggI6AhoC9gHOAZgBZAE2AQoB4AC8AJwAggBsAFgARgA4AAEAAQABAAEAAQABAAEAugK2AqAClAKUAqQCrAK6Ar4CwgLUAsYCigJqAmICZgJcAl4CQAI6Ai4CIgIMAvgB7AHmAegB9gESAj4CYAJ4AuACVgSWBdIEAASWAxQFeAUeBUwETAP4AowCSAIQAtYBpgGCAWgBWAFUAVgBZgF8AZoBvgHoAQgCLAJOAlwCXAJyAnoCXAJKAjICIAIOAv4B9AHwAfAB9AH6Af4B+AH0AewB5AHYAcoBvAGqAZgBhAFwAV4BTAE8AS4BJAEaARYBFAEWAR4BLAFAAVYBbgGGAZ4BsgHIAd4B9gEQAiwCUAJ2AoICgAKAAsACjAJOAkICIgL+AdgBuAGcAYIBbAFaAU4BTgFgAYwB1AEgAkQC4gK+BG4GFAlUCb4H1AOeAiACPAJcAl4CRAI6Aj4CbgJoAmwChgKMApYCoALcAu4C+ALGAtIC/gJyAwwE3AOmBNYGPgekCP4KQgtEC3ALcAuAC5oLaA1EEa4T7hEyE5YTcBNAEpwPFAyCDE4MEgoSCjwMoA+gFRgaBBd8EqQPNA3GCmAIiAXmAy4EogTIBLgHngqcDJgL3AomDO4NaAwwDGgLFAiuBL4C6gHeARACRAJUAnICJgLoAbYBhAFWAS4BCgHqAM4AtACcAIYAcgBiAFAAQAAyAAEAAQABAAEAAQABAAEArAKqApQCkAKMAowCkAKgAo4CigKSApACbAJeAmICXAJWAm4CUAIsAiQCGgIGAvgB6AHgAeIB8gEKAjICbALMAqoDCAWCBKwDpgLcA8oFIAfiBiYG6AMWA+ACaAIgAuIBsAGIAWwBWAFQAVABVgFmAXwBlgG0AdQB9AEQAigCNAI8AjgCKgIcAhgCCAL6AfAB6AHmAeQB6AHsAe4B7AHqAeQB3AHSAcYBuAGoAZgBhAFyAV4BTAE8AS4BIgEaARYBFgEaASQBNAFGAVwBcgGIAZoBrAG8AcwB3gHwAQYCGgIuAj4CTAJMAlgCPAIoAhIC9gHaAb4BpAGMAXYBYgFUAUwBUgFoAZgB4AFAAqwCJANUBaoHsAi8BnQFggMuAk4CWAJmAkYCNgI6Aj4CXAJuAn4CiAJ4An4ClAKuAtIC6AK4Ar4CHAM0A1wDYAP+A64E8AZ8COIJ/ggICHgI3ghqCZgK0Ay+EMYQ0A7uDqIO3A5eD/IO/AwUCmoJHgn0CgAOihKuGJAbqhisE/oPLg4eDaQLWgccBMIDhgNqA9wFJAkMCq4JaAlYCpoMjAwOC6oJ+AWoAvgBEgI8AiICAgLiAb4BmAFyAUoBJgEEAeYAzgC6AKYAlACEAHQAZgBWAEgAOgAsAAEAAQABAAEAAQABAAEAlgKOAnYCaAJkAl4CagJqAnYCbAJcAloCWAJaAlYCSgJSAlQCOAI0AiACEgIAAvIB5AHaAdwB7AEIAigCcAIQA1oFbgR0A0wCTAOGBYQHogYIBU4EtATkA6ADxgIwAu4BuAGQAXIBXAFQAUoBSgFSAWABdAGMAaYBwgHcAfABAgIMAhACDAIEAgAC+AHuAeQB3gHcAdoB3AHcAd4B3gHcAdgB0AHIAcABtAGmAZYBhgFyAWABTgE8AS4BIgEaARgBGAEeASoBOgFMAWABdAGGAZYBpAGyAbwByAHUAeAB7gH+AQwCGAIaAhYCEAIEAvAB2gHCAaoBlAF+AWwBXAFQAUwBVAFwAaIB6gFWAgQDgAPeAywGhAdaBM4CngJGAlgCTAI8AjICSAJ+AnYCVgJcAmoCagJsApACtAK6ArQCpAKSAqoCvAKsAvgCNgPEA+wErAaiBuoIcgcSB4wHVAhICXYL4A6uEEwOOAyCC5gK1AroC1gMYAvQCVoINAlyC3wP+BTIGZIYFBbUEtoQfhAmDxQNwghsBJgDDgPWAmgDQgXuBmwHigjSCE4KLAwMDLoIVAWaAtoBUgIcAuABpAF6AVgBPAEeAQAB5ADMALYApgCWAIoAfgBwAGQAWABMAD4AMgABAAEAAQABAAEAAQABAAEAeAJiAlYCUgJUAkwCTgJcAlwCUgJGAkwCUAJiAloCTAJIAkYCOgIwAiACCgL8Ae4B4AHYAdgB5gECAi4CcAIcA9ADmgOgAjACnAMqBlwIjgbgAyADvgMIBIwErAIsAu4BvAGUAXYBYAFQAUYBQAFCAUgBVgFoAYABmgG0AcwB3gHqAfAB8AHwAfAB6gHiAdoB1AHQAc4BzgHQAdAB0AHMAcoBxAG+AbYBrgGkAZYBhgF0AWIBTgE+AS4BIgEcARgBGgEiAS4BPAFOAWABcgGCAZABnAGmAa4BtgG8AcQBzAHWAeIB7AHyAfQB8gHoAdgBxgGyAZ4BiAF2AWQBVgFOAUwBWAF2AaoB7gE2AqAClAM+A4wFUAeSA14COgJIAkoCOAIsAkYCsAKuBNYC5AKoArQCxAKiAqACxAIYAyoD4ALqAtYCrgKqAr4C+gKuA3YEVAVWBnYHPAZyBxgJlgrYCz4O5A/mDYILMgrCCVgI+gjuCiILgAjoB0IJzgu2DG4QZhWUF3IUPhKmEJgOgg/QDDIJJAYGBGAD6AL0ApoC7gLIA7IEZAVsBeAGCAjyB3gGzASSAjICIgLaAYoBUgEsARAB+ADiAMwAtgCkAJQAhgB8AHIAaABeAFQASgA+ADQAAQABAAEAAQABAAEAAQABAAEAUgJGAkACPgI8AjoCNgIyAjYCMgI2AlQCYAJoAmACVAJQAkACQAIwAiICFAICAvAB4AHWAdYB4gH6ASAClgLSAs4C1gIuAkwCsgPABlwInAa4A9wCygIQA+QCbAIaAuYBuAGUAXYBYAFOAUABNgEyATQBPAFMAWIBegGWAa4BwgHQAdoB3gHgAeAB3gHWAdABygHGAcIBwAHAAcABvgG8AboBtgGyAa4BqAGgAZYBiAF2AWQBUAE+AS4BIgEaARYBGAEgASwBPAFOAWABcAF+AYoBlAGcAaIBpgGqAawBsAG4AcIBzgHYAeAB4gHcAc4BvgGqAZYBggFwAV4BUgFMAU4BXgF+AbAB8gE+AswCKASsAwQFAAYyAyQCKAJAAjICIgIkAl4CzgRMBs4DoAPsAgADzgLGAqwCjgLoAhIDTAOABHQEygNAA+wC/ALmA0wE7gQgBvQFOgboCMgMLA/KD6QOVg3yCvwIlgmWCN4HwgliC3oKcgdWCToL/gtkDkgRbhPcFIYSThBwD/4MZAsICwYIjgWUBOoDIAOYApICggKYArAC1gKkArAD8APIA2ADegJWAiYC5AGKAUQBFAH0ANwAyAC2AKQAkgCEAHYAbABkAFwAVgBOAEQAPAABAAEAAQABAAEAAQABAAEAAQABAAEAQAI0AjACJgIiAiACIgIYAhQCEAIYAi4CQAJUAlQCVgJCAkwCQgJAAj4CKgIMAvYB5AHYAdQB3AHwAQwCTAKSAn4CXAIYArgC2AMyBg4HIAYaBMgCggKcAnoCNgL+AdIBrAGOAXIBXAFIATgBLAEkASIBKAE2AUoBYgF+AZYBrAG8AcgBzgHSAdIB0AHMAcYBwAG6AbYBsgGwAbABrgGqAagBpgGkAaIBoAGaAZQBiAF4AWYBUgFAAS4BIAEWARIBFAEcASoBOgFKAVwBagF2AYIBigGQAZYBmAGaAZoBngGkAbABvgHMAdYB3AHYAc4BvgGoAZQBfgFsAVwBUAFMAVABYgGEAbgB+AFAApICZAMoA8wCugJeAi4CKgIaAggCAgIUAlQCmgWCBL4CvAKwAsYClAKAAsgCYAPcAsQCrgNOBewG9AaYBowEKgP4A/4DdATGBAgF1gYmCYILOA3IDEoMnAo0CJIIIgn0BhIIbApUCOgHJAd8CGoIaAj4C1QPmBAmEdQQ+A/4DcgLtgl8CEoJZghaB/wEEgNuAlgCNAJaAlgCMgIeAiICPAIWAi4CUgIqAugBkAFGAQ4B5gDKALQAogCSAIIAdABoAAEAAQABAEgAQgA8ADQAAQABAAEAAQABAAEAAQABAAEAAQABAAEAJgIgAhQCDgIGAgIC/gH4AfAB7gH4AQYCHAIwAjoCPgJKAlACVAJQAkoCMgIaAv4B5gHWAc4B0gHiAf4BNgJoAmACRAJiAuQCNAOUA9IDfgMqA7YCaAJIAiYC/gHaAbgBmgGAAWoBVAFCATABIgEYARQBGAEkATgBUAFsAYYBmgGsAbgBvgHCAcQBwgG+AbgBsgGsAagBpAGgAZ4BnAGYAZYBlAGUAZQBlAGUAZABhgF4AWYBUgE+ASwBHAESAQ4BDgEYASQBNAFEAVQBZAFuAXgBgAGGAYoBjAGMAYwBkAGWAaQBtAHGAdYB3gHcAdIBwAGqAZIBfAFoAVgBUAFMAVQBagGOAcIBAAI0AnYCqALAAngCVAJCAh4CAgLoAdwB4gH4ASgCrAJyAnACagJuAnYCVgK8AkwEBgXMA3QDtAPcBQAJWArmCDYGjgPQA7ADDgQABE4EzAR2BYYHaAmmB/oHvAcKB94GTAamBkgILAg+BtIG2AYwB8IIpgh4CqoL8gs4DDQN8g3OC7oJugi4BnAH9gg+B3oE6AJsAmYCQgJGAkACYAJWAlwCPAJKAjgCGALeAZABSgEQAeQAwgCoAJQAhAB2AGgAWgABAAEAAQABADYAMgAsAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEADgIEAvgB8gHsAeYB4AHaAdQB1AHaAegB/gEUAiYCMAI8AlQCbAJQAkQCPgI2AgYC6gHWAcgByAHQAegBkAMgAiQCIAJSAqQCxAKoApYChAKMAnYCOgISAvIB0gG2AZwBhgFyAV4BSgE4ASYBGAEOAQoBDgEaASwBRAFgAXgBjgGeAaoBsAG0AbYBtAGyAawBpgGgAZoBlgGSAY4BigGGAYQBggGCAYYBiAGMAYoBhAF4AWYBUgE8ASgBFgEMAQYBCAEQAR4BLgE+AU4BXAFoAXABeAF+AYABgAGAAYABhAGMAZwBsAHEAdgB4gHgAdQBwgGoAZABeAFkAVYBUAFQAVwBdAGaAdABCAI2Aq4CKATGBIACNgIUAvQB0AG6AbQBwAHYAfoBGAI0AkoCRAJGAkICZAKaA6QFGAd+BsQE4gOqBfwIVgmAB7AFeANOA5gDwAPCA+wDPgSSBDQFdAa4BP4EfgWiBUQFQgWQBdIF2AX4BY4HJgloCZALCAqCCYgKfAsIDW4OrgxKCvAIxAeoBsQFxga4BigErgJGAlQCfAKIAmYCcgJwAlYCPgIiAvYBwgGEAUoBFAHoAMQApgCQAHwAbABeAFIAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEA+AHsAeAB2AHSAcoBwgG8AbYBtgG8AcoB3gH4ARACIgIwAkoCZgJUAlYCWAI8AggC7AHSAcABugG8AcYBBAPkAfAB+AEKAiYCPAI4AkICQgI0AhoC+AHYAb4BpgGSAYABcAFiAVIBQAEuAR4BEAEGAQIBBgESASYBPgFYAXABhAGSAZ4BpAGoAagBqAGkAaABmgGUAY4BiAGEAX4BegF0AXABcAFwAXQBegGAAYIBgAF0AWQBTgE4ASIBEAEEAf4AAAEKARgBKAE4AUgBVgFgAWgBbgF0AXYBdgF0AXYBegGEAZQBqgHAAdYB4gHgAdQBvgGkAYoBcgFgAVQBUAFUAWQBggGsAeABFgJCAooC9AMqBGYCGgLyAcoBqAGWAZYBogG6AdYB8gEQAigCNgJkAoACfgLkAtgDcAX8BXQFaAQCBpYHGgjuBaYEZgOeA7YDeAOcA2QECAW4BU4F5gQcBtIFNAU2BUIFMgWUBeoF8gZcBhIHvAigC44NJAx+ChoNKg+GEUgRog3ICv4JwghOBwwGZAREBIwD+gJIAiACOgJsAlwCPgIeAgwC7AHIAZ4BcAFCARYB7gDMAKwAkgB8AGoAWgBKAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEA4AHSAcYBvAG0Aa4BpgGgAZoBmgGgAa4BwgHcAfgBEgIkAj4CVgJeAmoCXAI2Ag4C7AHMAbYBqgGkAagBrAG0AbwBxAHOAdgB5AHsAfAB6AHcAcoBtAGgAY4BfgFyAWgBXgFSAUQBNgEmARYBCgECAQABBAEQASQBPAFUAWoBfAGKAZIBmAGaAZwBmgGYAZQBjgGIAYIBfgF4AXIBagFkAV4BXAFeAWQBbAF0AXgBeAFuAV4BSgEyARwBCgH8APgA+gAEARIBJAE0AUQBUAFYAWQBZAFoAWoBaAFoAWgBbgF4AYgBoAG2AcwBhgKeAvgDsgGYAX4BaAFaAVIBUgFcAXIBlAHCAfYBJgJiArICkARoA0oCAALUAaoBjAGAAYIBkAGmAcAB3AH6ARgCLgJOApQCmgIsAnYCLgPIBJoFXAQWBnYHSgiwBw4GHgSWBUwG0ATyA9AFcgcQCYAJhgnsCSAJDgcuCOoGNAfAB3IIUgk8B9gHwArWDWAQQBBMDRwP2hJgFQYU+A+aDVALvgoqCpQI3AX8BOAEEgTCAigCQgJGAjwCHALuAcgBogGAAVwBOAEWAfQA1AC4AJwAhABuAFoASgABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAyAG4AaoBoAGYAZIBjAGEAYABgAGGAZQBqgHGAeIBAgIeAjgCWAJcAmoCTgIiAgQC5AHGAawBmgGOAYoBigGKAYwBkAGUAZoBoAGkAaQBoAGWAYoBfAFwAWYBXgFaAVQBTgFEAToBLAEeARABBAH+AP4ABAESASQBPAFSAWYBdgGCAYoBjgGQAZABjgGMAYoBhAGAAXoBdAFuAWYBXgFWAU4BTAFMAVIBXAFmAW4BbgFmAVgBQgEqARQBAgH2APIA9gAAAQ4BIAEwAT4BSAFQAVYBWAFaAVoBWgFaAVoBXgFoAXoBjgGmAbgBxAF0BDoEngGGAW4BXAFSAVABVgFoAYQBrAHcARACOgJqAtoCUAWOAiQC6AG6AZIBfAF0AXoBiAGeAbgB1gH2AR4CPgJkApAC0gJOAz4DIAM+BXYG1gQ4BvgJLgqaB4AFzgTkBdoEyAPIA+IE3gYyCQQMcg2qDh4NvAt+DGQJHAqUCmYLkAs2CFIImgpQDFYPjhLAEDgRVBSSFkYWphLsEIAOzA5EDowL9gnQCLwIMAYUBKICGAI2AiYC/gHIAZoBcgFQATIBFAH4AN4AwgCqAJAAeABiAE4APgABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEArgGeAZABhgF+AXgBcgFsAWoBagFyAYABmAG0AdIB9AEQAiYCPAJOAk4CNAIUAvoB2gG8AaQBigF6AXABagFoAWYBZAFmAWgBagFqAWoBZgFgAVgBUgFMAUgBRgFEAUIBQAE4AS4BIgEWAQoBAAH8AP4ABgEUASgBPAFSAWQBcgF8AYABhAGEAYYBhAGEAYABfgF4AXQBbgFmAV4BVAFKAUIBPAE+AUQBTgFYAWABYgFcAU4BOgEiAQwB+gDwAOwA8AD8AAwBHgEsATgBQgFGAUoBSgFKAUoBSAFIAUoBTgFWAWQBeAGMAZwBpAHWAZYBhAFuAVwBUAFKAVABXgF4AZwBygH6ASACTgKSArYETgQ4AgAC0AGiAYQBdAFyAXwBjAGiAb4B3gEEAjACVgJ+Ar4CDARkBpIGXAXmBpoIjgbgBsYJYAtCCHYF1AVeBcoDigNyBHAFhAU8By4KRA0cEDQQPA+2D54NEg/WDroO0gyiCggJ9glIDFIPyhLeE7wSFhM8FaAXZhZYE74R4hAIDlwMUAuoCn4JegigBZADvAJuAioC6gGuAXoBUgEyARQB/ADkAM4AtgCeAIYAcABYAEQAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAlgGEAXYBagFkAV4BWgFYAVgBWgFkAXQBjAGqAcoB7AEMAh4CLAI+Aj4CIgIMAvIB0AGwAZQBfAFoAVwBUgFKAUYBRAFCAUIBQgFAAT4BPAE4ATYBMgEyATIBMgE0ATQBMgEuASQBGgEQAQQB/gD8AP4ACAEWASoBPgFSAWIBbgF2AXoBegF8AXwBfAF6AXgBdgFyAW4BaAFgAVgBTAFCATgBMgEwATYBQAFKAVQBVgFSAUQBMAEaAQYB9ADqAOgA7gD6AAoBGgEoATIBOAE8ATwBPAE6ATgBNgE2ATYBOgFAAU4BXAFsAXoBgAF+AXQBZAFUAUgBQgFGAVIBagGMAbgB5gESAjQCSgKgAjgFfAIQAuYBuAGQAXgBcAF2AYQBqAGyAdAB8gEYAkgCZAJOAnICwAPkBQwHsAd2CXIK3AnQCVQLDguEB5QGtgWSBMQDnANyBFoFCgWSBl4JcgxaEJIRXhGQEZwP4hBkEqIR8g4ADeoJRgqGDGYPLhMKFlYWJBYqF/gZYhr0FoAUyBACD3oNaAv8CeIHxAVsBvgFNgS+A0QC1gGUAWABOAEYAf4A6ADUAMAAqgCUAH4AZgBQAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAgAFuAV4BUgFMAUYBRAFGAUgBTgFaAWwBhAGkAcQB5gEIAh4CLgI0AjICHgIAAuQBxAGmAYgBbgFaAUoBPAE0AS4BKgEoASYBJgEkASIBIAEeARwBHAEeASABJAEmASgBJgEiARwBEgEIAQAB/AD6AAABCgEYASoBPgFQAV4BaAFuAXIBcgFyAXIBcgFyAXIBcAFsAWgBZAFcAVIBSAE8ATIBKgEoASoBMgE+AUYBSAFEAToBKAESAf4A7gDmAOQA6gD4AAgBFgEkASwBMAEwATABLAEqASgBJAEiASIBJgEqATQBQAFOAVgBXAFaAVIBRgE6ATQBNgFCAVgBeAGiAdQBBAI4AmACxgKuBNADNAL4AcwBoAGAAXIBcgF+AZIBrAHKAewBEAIwAloClgLaAnQCxgKAAyoE7gXKCDAMTA0qDnYOiAucCcAIagaWBRYEsAPEAyoE2gReBcgH4gsoEMATYhTgFAgSFhM4FSwVbBHeDXALKAtwDe4OUhKiFrQZFhrYGRAcTByyGKwVfBIcEK4MoApECfwFwAOMBPgF1gO0AugCtgF0AUIBHgECAeoA2ADGALQAoACKAHQAXABIAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAagFYAUoBPgE2ATQBMgE2ATwBRAFUAWgBggGgAcAB4gECAhoCJgIyAi4CGAL4AdgBugGaAX4BYgFMAToBLAEiARoBFgEUARIBEgEQARABDgEMAQwBDgEQARQBGAEaARwBHAEYARIBCgECAfwA+AD6AP4ACgEYASoBPAFMAVgBYgFmAWgBaAFqAWoBagFqAWoBaAFmAWQBXgFYAVABRAE6AS4BJgEiASIBKAEwATgBPAE4AS4BHgEKAfgA6gDiAOIA6AD0AAQBGAEeASYBKAEoASQBIgEeARoBFgEUARIBEgEWAR4BJgEwATYBOgE4ATIBKgEkASQBLgFCAWABiAG4AeoBJAKmAzAEGAUgBKACFgLeAa4BiAFyAWwBdAGGAaIBwAHmARYCMgJUAm4C8AKCBO4DygPMBAYGTAeUCXgLQA2yD8QQlg20CsgHDAYGBdAEEASwA+4DIgWUBXYHegt2D4ITzha4FwIUkhV2GOgXrBP+DwgNAg0UD6IREhPeFmgb7h1kHZAcchnWFfoToBF2DqALBAmYCMgFLgPGAqwD5gI0AtQBiAFOASIBAgHqANgAxgC2AKYAkgB+AGgAUgABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAWAFGATgBLAEmASIBJAEoATIBPgFQAWYBgAGeAbwB3AH4AQwCGAIgAhoCDALuAc4BsAGQAXQBWAFAASwBHAESAQoBBgEEAQQBBAEEAQIBAgECAQIBAgEGAQgBDAEQARQBFAEQAQoBBAH8APgA9gD4AP4ACAEWASYBOAFGAVIBWgFeAWABYAFgAWABYgFiAWIBYgFiAV4BWgFWAU4BRAE6AS4BJgEgAR4BIAEmASwBLgEsASIBFAEEAfQA5gDeAN4A5gDyAAABDgEaASABIgEgAR4BGgEWARABDAEIAQYBBAEGAQoBEAEWARwBHAEaARYBEgESARgBKAFCAWgBlgHIAfgBOAJWBGAGiANSAiYC7gG6AY4BcAFkAWYBdgGOAbAB1gEIAjwCWgKMArYCngLiBCwGKgaIB4wIPgk8CbYJdgpSDewQCA+yC14IxAYWBT4E6gP8A+4D2gQGBjwHfAo8DnQSpBbYGOAVGhfqGrAZeBQKEEAPBA8iEO4TVhaSGRoeeCBgHeIYvhWSE3wRmA/IDJoJ+AbeBXgFfAMsAlICMgLgAZABUAEgAfwA5ADSAMIAtACmAJYAhABwAFoARgABAAEAAQABAAEAAQABAAEAAQABAAEAsACmAJYAAQABAAEAAQABAAEAAQABAI4AigABAAEASgE4ASoBHgEYARYBGAEeASoBOAFMAWQBfgGaAbgB1AHuAQQCDgIQAgoC+gHgAcQBpgGIAWoBUAE2ASIBEAEEAfwA+gD4APgA+gD6APoA+gD6APoA+gD+AAABBgEKAQ4BDgEMAQYBAAH6APQA9AD2APwABgESASIBMgFAAUoBUAFUAVYBVgFWAVgBWAFaAVwBXAFcAVoBWAFSAUwBRAE8ATABKAEgARwBHAEeASIBJAEiARoBDgH+APAA5ADeANwA5ADuAPwACgEUARoBHAEcARoBFgESAQwBCAECAf4A+gD6APwAAAECAQQBBgEEAQABAAEEAQ4BJAFEAW4BngHQAQQCPALMBIoFHAMeAvIBwgGSAW4BWAFUAV4BdgGWAbwB5gEWAk4CegL8AtQChALUA2QF2gbeB24IwggkCU4J4AkkDDwQzg5UC7QHvgW0BEwE/gNKBFAEBgXuBsgH6gmyDUwSVBdgGlIYLBmuG6wZpBRUEuARdBDMEL4TSBhCHHAfXh3cGRwWUBI4D9YNoAzYCXgGSAT0AlAC0AEUAh4C5gGOAUgBFgHwANYAxAC4AKwAogCUAIQAdABgAEwAAQABAAEAAQABAAEAAQABAAEAxgDkAPQAqgEABNIAAQABAAEAAQABAAEAAQDEAFQC9AKoAAEAPAEsAR4BFAEOAQwBEAEYASQBNAFKAWIBfAGYAbQBzgHmAfoBAgIEAvwB7AHUAboBnAGAAWIBSAEuARgBCAH6APIA8ADuAPAA8gD0APYA9gD0APQA9AD2APoAAAEGAQoBDAEKAQYBAAH4APQA8gDyAPgAAgEOAR4BLAE4AUIBSgFMAU4BTgFOAVABUgFSAVQBVgFWAVYBVAFQAUwBRgE+ATQBKgEiARwBGgEaARwBHAEaARQBCAH8AO4AoADcANwA4gDsAPgABAEMAaIBFgEYARYBFAESAQwBBgH+APgA9ADyAPAA8gDyAPIA8gDwAPAA8gD4AAgBIgFGAXABngGkAlwEOAI4AhoCEALoAbwBkAFoAU4BQgFEAVYBcgGYAcYB+AEkAlwCsgIcBJADjALeAo4EZAZGBzIIvggiCTgJaAkSC5YPcA4yCxQIMAbcBDwEFgRmBO4EcAWGBw4KqgsQDp4SABiAGv4YwBqsHQgbrheWFYgUuBJ6ExYV2hlyHrAeFBusFkoT4g/uDMAKQgl2B6QFSgQgAwoCygEUAuwBjAE+AQYB3gDEALIApgCeAJYAjACAAHIAYgBQAAEAAQABAAEAAQABAAEAAQABAAEARAECAwEASAE8Ah4BAQABAAEA7gD2AAIBDAEBAAYB5gMiAbAAMAEiARYBDAEGAQYBCgEUASABMgFIAWABegGUAa4BxgHcAewB+AH8AfAB3gHKAbABlAF4AVwBQgEoARIBAgH0AOwA6gDoAOoA7gDwAPIA8gDwAPAA8ADyAPYA/gAGAQwBEAEOAQoBAgH6APQA8ADwAPQA/gAKARgBJgE0AT4BRAFIAUgBSAFIAUgBSgFMAU4BUAFSAVIBUAFOAUwBRgFAATgBMAEmAR4BGgEYARgBGAEWARABBgH6AO4A4gDcANoA3gDoAPIA/AAGAQwBEAEUARQBFAEQAQwBBAH8APQA7gDqAOYA5ADkAOIA4gDiAOIA5gDyAAYBIgFGAXABMgKOBTYC4gHkAdoBxgGmAYIBXgFCATABLAE2AU4BbgGYAcoB/gE4AqACIAMUBJADXgP6AxIFLAYIB6oHSgj6CAAJUAk2CsoNDA8wDEAJCgdCBX4E/gR6BTwG6AbWCNYLIg7eEKYTxBcgG6wa1hyiH/4cAhpeGUoXQBXeFkgX5hoCHwocyBeWE/IPkg5ODLQJSgiaB44F7gMwA3ICDAL6AZIBOAH2AMoArACaAJAAiACEAH4AeABsAGAAUAABAAEAAQABAAEAAQABAAEAAQABACgBKgNCAqoBqgEWAoABAQABAAEAXgFoAXABAQBoAXAC6gN8AdIAJgEaAQ4BBgECAQIBCAESASABMgFIAV4BeAGSAaoBwAHUAeIB7AHuAeQB1AHAAagBjAFwAVYBPAEkAQ4B/gDyAOoA5gDmAOgA7ADuAPAA8ADuAOwA7ADuAPQA/AAIARABFgEWARABCAH+APQA8ADuAPIA+gAGARYBJAEyATwBQgFEAUQBRAFCAUIBRAFGAUgBSgFMAUwBTAFKAUgBRgFAAToBMgEoASABGgEWARYBFgEUAQ4BBgH6AO4A5ADcANoA3ADiAOwA9gD+AAQBCgEOARABEAEOAQoBAgH6APAA6ADiAN4A2gDWANYA1ADWANoA4gDwAAgBJgFKAW4BjgFsA7ABsgGqAZoBggFoAUoBMgEeARYBGAEqAUQBagGWAcoBAAI4AqYCKgSABCIFxgNcBDgFBAbgBqgHOAjWCEwJjgnkCbgLPg36DEgLKAgmBt4FvAWcBuYGxgikCewLng8IE6gVBBkAHIAbrh7wIaofFh5AHVoarBgsGgob8BwIHeYZaBYWE2wPMgwQCnoI6gYIBkoF5gPKAqYCHgKuAUIB9AC+AJoAhAB4AHAAbgBsAGgAYgBYAEwAQAABAAEAAQABAAEAAQABAAEAAQABAIABzAH+AQwCHgIeAvIBAQABAAEA6gH8AfIBAQDWARIEdAE0AQEAHAESAQgBAgEAAQIBCAESASABMgFIAWABeAGQAagBvAHOAdoB4gHiAdoBygG2AZ4BhAFqAU4BNgEeAQwB/ADwAOoA5gDmAOgA6gDuAO4A7gDsAOgA6ADqAPIA/AAKARYBHAEeARgBDgECAfYA8ADsAPAA+AAEARQBJAEyATwBQgFEAUIBQAE+AT4BPgFAAUIBRAFEAUQBRAFCAUIBQAE8ATgBMAEoAR4BGAEUARQBEgEYAQwBHgF2Ae4A5ADcANgA2gDeAOYA7gD2AP4ABAEIAQwBDAEKAQQB/gD0AOwA4gDcANYA0ADMAMoAygDOANYA4gD2ABABMAFSAXABhgGQAYwBggFwAVwBRgEwARwBCgECAQABCgEeATwBYgGQAcQBBAIyAn4CEgO2BEIEZAOuA6AE3AUIBwwI5giECc4JRAuWCggKBAv6CrgLNApcCGwHCAfUBjoHtgjyClANuhD4E/oXtBvgHUgdIB+MIhgj1CFWIL4dqBz8HUAeKB5AHCIaehhuFKQQgA3wCnoJGAcqBSYEXAPSAloC3AFgAQIBvgCQAHQAYgBaAFYAVABUAFAATABEAAEAAQABAAEAAQABAAEAAQABAAEAAQABAOYBWAJyAvACGAM2AtoBAQABAOQBKgJMAtIB4gFEAg4CvgEBABYBFAEKAQQBAAEAAQIBCgEUASQBNgFKAWABeAGQAaYBugHKAdQB2gHYAdABwgGuAZYBfAFiAUgBMAEaAQgB+gDwAOoA6ADoAOoA7ADuAO4A7ADqAOYA5ADoAPAA/AAMARgBLAEuAR4BEgEEAfgA8ADsAPAA+AAGARYBJgE0AT4BRAFEAUIBPgE6ATgBOAE4AToBOgE6ATgBNgE2ATYBNAEyAS4BKAEgARgBFAEQAQ4BGAEYAQgBAAH2AOwA4gDaANYA1gDaAOAA6ADwAPYA/gACAQYBBgEEAf4A9gDuAOYA3gDWANAAygDGAMQAxgDOANoA7AAEASIBRAFkAXoBhAGAAXABWgFAASgBFAECAfYA7gDsAPIAAAEWATYBXAGIAbgB9AEuAmoC2gJsA04DfAO8AtgE9gWQB6YIcAnaCRwLPgvICMAI6AlKCvgJiArSCWYITgh4CMgIVgqMDJIPxhKiFjQaOB4EIDwgtB+CIlwkAiFQH1IeZB0uHR4eTByaGWgXLBUgE/oQbg2aCloIBgYCBEgDBgOwAgwCjgEiAdAAlgBuAFYASABCAAEAPgA+ADwAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAEICEgXABLAFcAQ2Ah4BQAHIAXoCoAOSA1wCvAHKAl4CCgKcATgBCgEGAQIBAAECAQYBDAEYASYBOAFMAWABeAGOAaIBtgHEAc4B0gHQAcgBugGmAZABdAFaAUABKAEUAQYB+gDyAOwA6gDqAOwA7gDwAPAA7gDqAOQA4gDkAOwA+gAKARoBJgEoASABFAEGAfgA8ADsAPAA+gAIARgBKAE2AUABRAFEAUABOgE0ATABLgEsASwBKgEoASYBJAEiASIBIAEgARwBGAESAQwBCAEGAQQBBAEYAf4A+ADwAOgA4ADYANQA1ADWANwA4gDqAPIA+AD8AAABAAH8APgA8gDqAOQA3gDYANAAzADIAMYAygDUAOYA/gAcAUABYgF+AQwC0gN8AWABPgEeAQIB7gDiANoA2gDeAOgA+gASATABVAF8AagB2AEQAmACkgKCAmACUgI8AwwGugayB1YIZgneCfAJqAgoBiwGuAg6CcgJMgvWClAKkArSCxALjgwUEOgSbhWEGKgd0iGCIkIijiD8IbAjgCCGHL4afBnSGMIZnhfUFPISnhEGEZQPVAxqCKYGNAXYAuwBqAJWAsgBTgHuAKYAdAABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQACAtwCkASsBqgIpAZCA9oARAKgBAQFugWiBWgEtgMUBEQFlALSAWABBAEAAQABAAEEAQgBEAEaASgBOAFKAV4BdAGKAZ4BsAG+AcgBzAHKAcQBtgGiAYoBbgFSATgBIgEQAQIB+ADyAPAA7gDwAPIA9AD2APQA8gDsAOYA4gDkAOwA+AAIAS4BIAEkARwBEgEEAfgA8ADsAPAA+gAKARoBKgE4AUIBRAFCATwBNAEsASYBIgEeARoBFgEQAQwBCAEGAQYBBgEGAQQBAgH+APoA+AD2APYA9gAYAfIA7ADmAOAA2gDWANIA0gDUANgA3gDmAO4A9AD4APwA+gD4APQA8ADsAOgA5ADgANoA1gDSANIA2ADmAPwAGgE+AWYBigGkAdoBmgKEAVwBMAEKAewA2ADMAMoAzADWAOQA+AAQAS4BTAFwAZQBvAHkARQCNAJGAoAC1AL+A94GVAfgBRYG2gbyBpYGGAbCBKwFsAe4CJ4JUgqECoALzAzgDQAO9A9KE2gWABnmG/ofuCOaJKojtCFoIWwi0CBqHOoX8BXCFfAWHBUgEnIQaA8aD2gN2gpuB94EYgMgAvYBbAIOAoYBGgHGAAEAAQA+AAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEA/gFmAl4EuAUIBcQFCgWQAo4BFAMiBkwI5AlYCeoHGgeEBpQExAL4AQEA/AD8AP4AAAEEAQoBEgEcASgBNgFIAVoBbAGAAZQBpgG0AcABxgHGAcABtAGgAYYBagFOATQBHgEMAQAB+AD0APIA9AD2APoA/AD+AP4A+gDyAOwA5gDmAOwA9gAEARABGAEaARYBDAEAAfYA7gDuAPIA/AAMARwBLAE4AUABQgE8ATYBLAEiARoBEgEKAQIB+gDyAOwA5gDkAOIA5ADmAOYA5gDkAOQA5ADkAOQA5ADkAOIA3gDcANgA1ADSANAA0ADSANYA3ADiAOoA8AD2APgA+gD6APgA9gD2APYA9gD0APAA6gDmAOgA8AAAARwBQAFqAZQBuAHaAcACGAKUAWIBLgECAeIAzADCAMAAxgDSAOIA+AAQASoBRgFiAYABoAHCAeYBDAI0AloC9gKIBOoEZgRSAwQDegMYBLAEfgQcBdYGSgkGCw4KggoaDGoNNA7qDvYP+hJ6FogZJhxKHiAf9B+WIcYjMCMKIsAhXB8cG2wXlhTiE1gVvBSUEuAPfA2eC1YKtglEBn4DhgK+AQACPALKAVAB8AABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAXAI0BJ4F8AS+A0oD/gISBOQDOAQ6BpII0AnmC+oL/gn4Br4ELgMcAgEA9gD4APwAAAEEAQoBEgEaASYBMgFAAVABYgF0AYgBmgGqAbYBwAHCAb4BsgGeAYYBaAFKATABGgEKAQAB+gD4APgA+gD+AAQBCAEMAQoBBgH+APYA7gDsAO4A9gAAAQoBEAESAQ4BBgH8APQA7gDuAPIA/gAMARwBKgE2AToBOgE0ASwBIAEUAQgB/gDyAOgA3ADQAMgAwAC+AL4AvgDCAMQAxgDIAMoAzADOANAA0gDSANAA0ADOAM4AzgDMAMwAzgDQANQA2ADeAOYA7gD0APoA/gAAAQQBCAEOARIBFAGGAQ4BCgEGAQYBEAEkAUQBbAGaAcgB6gH+AeICDgKqAXABNgEEAeAAygC+AL4AxADSAOIA+AAQASgBQAFYAXABiAGiAcIB5gEOAjoCdgK6AkYDGgMkAvgBJALoAsIDVAQeBnQJ7goyDFgM6guQDYQO3g5wDyYR3BTQGNwbNhzuG0QbGBuAHZ4hOCJMIL4exhwWGYIVXBPqETYS8BK+EuwP+g2ICvQHQghcBaAD1gL8ARoCBgKSASYBAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAPoB1AJEBvoH1AW0BagFmgVkByYFCggqCZoIOgv+DCYL1ggMB/4DEgLuAQEA8gD0APgA/gACAQgBDgEWASIBtAI2AUQBVAFmAXgBigGcAawBtgG8AboBsAGcAYQBZgFKAS4BGgEKAQAB/AD8AP4AAgEKARABGAEcARwBGAEOAQIB+gD0APIA9gD+AAYBCgEKAQgBAAH4APAA7ADsAPIA/AAKARgBJAEuATABLgEoAR4BEAECAfYA5gDYAMoAugCuAKIAnACYAJgAmgCeAKIApgCqALAAtAC4ALwAvgDAAMAAwgDSANIAxgDIAMoAzADOANIA1gDcAOQA7gD2AAABCgEUAR4BKAEyATgBPAE8ATYBMAEqASwBOAFOAXABngHOAQQCJgI0AuICAgLCAYIBQgEOAeYAzgDCAMAAxgDUAOQA+AAOASQBOgFOAWABdAGIAaIBxAHqAQ4CLgJCAnACwAISAtABCgKqAnQD2gTQBmgJHAyoDgoPaA3MDRoPshB0Ec4SSBYGGoIajhhyF/gWRheeGn4f+h6MG6oZ6BhOF6QTshBqD94OPg9oEBgO3ArUB1QGjgg2BoQE0gQ0AywC0gFkAQYBuAABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAMYB4AJ+BtAJUAeCB6wJWgmuCH4FkAi6CkAK6AvKCT4JcgfWBBICRAEBAAEA7gDyAPYA+gD+AAQBCgEQARgBIAEqATYBRAFUAWYBegGMAZ4BqgGyAbIBqgGYAYABZAFIAS4BGgEKAQIB/gAAAQQBCgEUAR4BKAEuATABKgEgARQBBgH+APoA+gD+AAIBBgEEAQIB/AD0AO4A7ADsAPIA+gAGARIBGgEgASIBHgEWAQoB/ADuAN4AzgC8AKwAmgCMAIAAegB2AHYAeAB+AIIAiACOAJYAnACiAKgArACwALIA0gDSANIAwADEAMYAygDMANAA1ADcAOYA8gAAARABIgE0AUYBVgFiAWwBbgFqAXIBWgFUAVYBZAF+AaIB0AEAAjwCoAKCAmgDIgLaAZYBUgEaAfAA1gDIAMYAygDWAOYA+gAMASABMgFEAVQBZAF2AYoBpgHIAfABHAJOAqQCXgIYAi4CRALkAowDjgUSCOAKfA1YEVYR0g/OD6QQRBJ8FJ4VJhgkGjQYVBXuEiQSnhSeGXYeUBzcF4IV3BRKFLISjA98DfgLKgvCDHoKcgegBK4FkgY6BJoCGgPCAgYCmAE6AegAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAFIBOgNCByAL6AjAB9AKvguCCLYF/geGC1gK4gg4BiwFsgNYAuIAAQABAPwB6gDuAPQA+AD8AAIBBgEMARIBGAEgASgBNAFCAVQBaAF8AY4BnAGkAaYBoAGQAXoBYAFGAS4BGgEMAQQBAgECAQgBEAEeASoBSgFEAUIBTAE8ASIBFAEIAQIBAAEAAdYBAgEAAf4A+ADyAO4A6gDqAO4A9gD+AAYBDAEOAQ4BCAH+APIA5ADUAMQAsgCgAI4AfgBuAGQAXgBaAFoAXgBiAGgAcAB4AIAAiACQAJgAngCiAKgA0gCyALgAvADCAMYAtADMANAA2ADiAO4AAAEWAS4BSAFkAX4BkgGiAagBpgGcAcwBqAGAAYQBlAGwAdQB+gE0ArwDoAQ+BS4EOgLsAaYBYgEqAf4A4gDSAM4A0gDaAOgA+AAKARoBLAE6AUoBWAFoAXoBkAGuAdAB+gEuApwCygKIAkYCNAIMAygEcAaWCoQNQhCQE4YU2hJGEj4RMBL+FLoVMhaaF84V0hFCDngPwBMmGNga3Bj4ExARfBDWEPgPZg16CTQJ6gikCeIHaAUcAxwEiANUAtYBIAIQApgDqAQQA8oAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAFoB6gOmBwgLpglCCQoLTAp0B9wFyAcUCugHqgUABE4CDgFuAFYA0AAKAgQD6ADuAPIA+AD+AAIBCAEMARABFAEaASABKAE0AUQBVgFqAXwBigGUAZYBkgGEAXIBXAFEAS4BHAEOAQYBAgEEAQoBFgEkATIB2gGeAZoBugGaATABIAESAQgBBAECAXwBAAH+APoA9gDwAOwA6gDoAOwA8AD0APgA+gD4APQA7ADiANYAyAC4AKgAlgCEAHQAZABWAE4ASABGAEYASgBOAFYAXgBmAG4AeACCAIoAkgCaAKIAqgCwALgAyADIAMYAtADQANYA4ADwAAIBHAE6AVwBggGkAcQB2gHsAWoE5AHQAb4BsAGsAbIBxgHiAQ4CLgJIAroCEAMaA6wCUAL6AbYBcgE6AQ4B8ADgANgA2gDgAOoA+AAGARYBJAEyAUABTgFeAW4BggGcAbgB3AEIAkACcgJ2AlICRgIiA4wEKAcCDBoQyBJuFVAUlBEGEH4OVg+eERISbhPyE5QRPA6uC3gO/BH8E3YVzhS8EHIMKgtSDCoMPAqqB9QF9gU+BpoFMAQCAlwCZALgAQIC6gGkAUgDrgPiAKoAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQCYAdABUgToBw4Mkgu+CqYKEAoMB2YHFAqGCEIG8AO4AjIBXAByAIYBJAOQBE4G5gDuAPYA/AAEAQoBDgEUARYBGAEaARwBIgEsATgBSAFaAWoBeAGAAYQBggF4AWoBWAFEATABHgEQAQgBBAEGAQwBFgEmATYBRgFQAVYBUgFGATYBJgEYAQwBBgECAQAB/gD6APYA8gDuAOoA5gDmAOYA5gDoAOgA5ADgANgAzgDCALYAqACaAIwAfABsAFwAUABEADwAOAA2ADgAPABCAEoAUgBcAGgAcgB8AIYAkACaAKQArgC4AMIAyADMAM4A0gAYAeQA9AAMASgBSgFyAZ4BygH2AQwCEAI+AkICHAL2AeQB2AHWAd4B9AEcAloCWAKmAp4ChgKEAnYCXgIIAsABgAFIAR4BAAHuAOYA5ADoAO4A+AAEARABHgEsAToBSAFYAWgBegGOAagBxgHsASACSAJkAioCWgJcA+QEhgigDMgPjBICEy4RPg8KDsoLdgzUDaQOEhD6DwwOtgrqCtQNUA5qD5IQJhGWDqYKhgf+B3wIegfWBW4DHgSGA4oCMALAAfoBGgL4AbwBeAFAARAB4AABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQCEAWACGgW4CEIOSA7KDTgMnAv4CO4J5AsMCPAEvgIiAawAcgHqArYEwgUyBXoE5gDwAPoABAEOARYBHAEgASIBIgEgASABIgEoATABPAFKAVgBZAFuAXIBcgFsAWIBVAFEATIBIgEUAQoBBgEGAQoBFgEkATQBRAFQAVYBUgFIAToBKAEaAQ4BBgEAAfwA+AD2APIA7gDqAOYA4gDgAN4A3ADYANQAzgDEALoArgCiAJYAigB+AHAAZABWAEoAQAA4ADIALgAuADAANgA+AEYAUgBeAGoAeACEAI4AmgCmALIAwADMANYA3ADeAN4A4gDsAP4AFgE4AWABjAG+Ae4BLAKUAooCZgKKAm4CVAIkAgQC/AH8AQYCHgJEAqoCWALiAoQDIgOYAowCWgIQAsoBjAFWAS4BEgEAAfQA8ADwAPQA+gACAQwBGAEmATQBRAFUAWQBdAGGAZwBtgHYAQoCOgJUAhYCNgJQAxoG+AmcDIwPwhHCD84NeAy4C1wKAAvECjwMoAxwC/wKhgh8Cv4KwAowDMYMKg48DJQJOAb+BJYEGARwA9gBMALiAWwBwgEWAgYCyAF+AUABAQDqAMYApgABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEABgIMAxYEpgZiCkgPkhCyD54Okg02C84LAAviBsQDqgGcAOYB/ANMBl4FDgS8A+IC5ADyAAABDgEaASQBLAEyATQBMgEuASwBKAEqASwBNAE+AUgBUgFaAWABYgFiAVwBUgFGATYBKAEYAQ4BBgEGAQoBEgEgATABQAFMAVABTgFEATYBJgEYAQwBAgH8APgA9ADwAO4A6gDmAOIA3gDYANQAzgDIAMAAtgCqAJ4AkgCGAHoAbgBkAFoAUABGADwANAAuACoAKAAqAC4ANgBAAEwAXABsAH4AjACaAKYAsgDAANAA4gDwAPoA/gD8APoA/AAIASIBRgF0AagB2gH+ARICKgKkAggFmgNIA+4CKgRcAhoCEgIaAiwCZAKCAtACcAJyAvgCXgP4Aq4CWgISAtABlgFmAUABJAEQAQYB/gD6APoA/AACAQoBFgEiATIBQgFSAWIBcAGAAZIBqgHKAfYBLAJOAqQC9AJoA5IG4ArADeIP2BG4DyANyAsiCoAJjgnOCUwJDgncB1AIsgYoCHoHdAiuCTIKYAu8CDAHyAUyBfgDmAIIAkYBjgHmAfgBBALiAZgBUgEWAQEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAKoAsgABAAEAAQABAAEAJAJ0A7YFdgdGCn4NwBAOEXQROg/oDOIK1AcCBbwC7AB0AawDMgaqBsoElAU8BqIF3gDyAAQBFAEkATIBPAFCAUYBRAFAAToBNAEwAS4BMAE0ATwBRAFMAVIBVgFYAVgBUgFIATwBLAEsARIBCAEEAQgBEAEcASoBOgFEAUgBSAE+ATIBIgEUAQgB/gD2APIA7gDqAOgA5ADgANwA1gDQAMgAwAC2AKwAoACSAIQAeABsAGIAWABQAEgAQAA4ADIALAAoACYAJgAqADAAPABKAF4AdACKAKIAtADEANIA4ADwAAQBFgEoAcIBOgEqASIBIgEwAVABgAG6AfQBOAJaAnQCQALUAl4FLgZABGIFVAR+AiQCKgJYAnICCANyA4wDIAMKA54CvgLsArICTAISAtYBogF0AVIBOAEkARYBDgEGAQIBAgEEAQoBFAEiATABQAFQAV4BbgF8AYwBoAHAAewBIAJkAnAD+AJkA04GZgkoC/gMnA6EDDwLYAqGCrYKDAlIB0YG4gWQBTIFGgV+BaoF4AawBxQJrgqCB64EvgTkA4QCWgFaAcoBBAIOAgAC1AGQAUwBDgHaAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQDkABgBMAH+AAEAAQA4AZwB/gEuApYDBgWWBxYKYgzCDqAPAgxuCqoHBAXsApABngGmA1AFAAdUBmAHVgniCAAH1gDsAAABFgEoATgBRgFQAVYBVAFQAUoBQAE2ATABLgEuATIBOAE+AUYBTAFSAVQBUgFMAUABMgEiARQBCgEEAQYBDAEYASYBMgE8AUIBQAE4ASwBHgEOAQIB+ADwAOwA6ADkAOIA3gDaANQAzgDEALwAsACkAJgAigB+AHAAZABaAFIASgBCADwANAAwACoAKAAkACQAKAAuADgASABeAHoAmgC6ANgA8gAGARYBJgE4AU4BZAF2AQ4EvAJoAVgBUgFgAYIBugH6AU4CegPMAnoDMAPqAx4GHAZaA/QCzAJeAi4CLgJcAsQCTAPWBJAF/AMKBKIDpAKUApYCTgIUAt4BrgGGAWYBTAE6ASoBHgESAQwBCAEIAQwBFAEgAS4BPgFOAVwBagF4AYYBnAG6AegBIAKYAt4CFgLAAmAE4AVgB/IJXgoUCQwIHAd6CXYJ3AfoBOAD2gMmBCgEUARsBAoF0AXQBsYI8AiaBmoDIAMAAugBYAHAAQQCCgIEAu4BwgGEAUABAAHGAJYAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQBCAbABXARWAUYBRAFkAbgB9gFQAYQB7gJABWQH/AmeDcAN9AnaBu4ElAIKAoADeAMEBQYHSAgACRYLHg1QC0QIyADgAPYADgEkATYBRgFUAVwBXgFcAVQBSAE+ATIBLAEqASoBMAE2ATwBRAFMAVABUgFMAUQBNgEmARgBDAEGAQQBCgEUASABLgE4ATwBOgE0ASgBGAEKAfwA8gDqAOYA4gDgANwA2ADUAMwAxAC6AK4AogCUAIgAegBuAGIAWABQAEgAQAA6ADQAMAAqACgAJgAmACYALAA2AEQAXAB6AKIAzAD6ACIBQgFcAXIBhgGeAbgB0AHiATYC1gG6AZ4BjAGQAbIB6gFIAvIC0gSqA9QFKAaUBU4FsgMgA34CQAIkAiwCPgI8An4C2AKGA3oEugWwBKgD1AJ+AloCNgIQAugBwAGcAX4BZgFSAUABMAEiARYBDgEMAQ4BFAEeASwBPAFKAVoBaAF2AYYBmgG8AeoBIAJOAjQCyAEiArYCWgNYBAYGfgZQBvoEOAVaB8QFRAY6BCYDJAN2A8wDgASOBV4GcgYiBjIH4gZeBIoCMALQAWgBpAHmAfgB+gH6AfwB8AHAAXIBIgHYAJ4AAQABAAEAAQABAAEAAQABAAEAAQABAAEAoAABAAEAAQABAAEAAQC4AdAB2gQ2AqABjgGcAdgB8gFUARoBTAJEBOwGLAroDDAL3gh8BVgD3gJ2BEoGmgX4BtYIGApaCywO0g/EDcoLtADMAOYA/gAUASoBPgFOAVgBXgFeAbABygFAATQBKgEmASYBKAEuATYBPgFGAUwBTgFMAUQBOAEqARwBDgEGAQQBCAEQARwBKgE0ATgBOAEwASQBFgEGAfgA7gDmAOAA3gDaANYA0gDMAMQAugCuAKIAlACGAHoAbgBiAFoAUgBKAEQAPgA4ADIALgAqACgAKAAoAC4ANgBEAFgAdgCgANIACgFCAXYBogHGAeQB9AH+AQoCDAI6AmgCNAIOAugByAG+AdQBEAIyBawG8AYkB8wG5gNKA+YChgJIAi4CMgIuAkoCtgJuAkQCfAICAz4EvAQUBDID3gKEAkwCTgIeAvoB1gG2AZoBggFuAVgBRAEyASIBFgEQARABFAEeASoBOAFIAVYBZgF0AYYBoAHCAfQBKAJiAqACOALmAloEiASAA5YD5AMMBNAD4gToBFwDtAP+AtICJANaBMAFRgdWBygGbAU+Bp4HmgdcBXICTgG+AZoB0AEYAtABtgHSAdQB7gH+AdQBbAEMAQEAAQABAAEAAQABAAEAAQABAAEAAQABAMQA7gAUAQEAAQABANYB+AEWApwCOAVGAvgB4AHeAfYB4AEmAeQAvgJmBeIItgvKDPgJ2gYkBLoDpAQIB4wJ8AimCaALrAyKDa4PAA96DKoKngC0AMwA5gD+ABQBKgE8AUwBVAFYAVQBSgE8ATIBKAEkASIBJgEqATIBOAFAAUYBSAFGAUABNgEqAR4BEAEIAQQBBgEOARoBKAEyATgBOAEwASQBFAEEAfYA6gDiANwA2ADWANIAzADGALwAsgCkAJYAiAB6AG4AZABcAFYAUABKAEQAPgA4ADQAMAAsACwALgAyADoARgBYAHQAmADKAAYBSgGQAdgBJgRUAmACEgIWAiQC/gFOAh4DsgKkAlACAALgAeIBGgJyBn4Hzgd+B2oEwAJeAi4CEgIQAiQCNAJAAk4CzALmAkwCpgLoAuYD1gTeAyADrAJmAngCdAJGAh4C+AHYAb4BpgGOAXYBXAFGATABIgEYARQBFgEeASgBNgFEAVQBZAF2AYwBqAHQAQgCOAJSAhYCNgJ6A8IF+AYMBfIEVAXEBfwEgAMYA5wDRATWAqoCIgPCA4QFJgdmBVgEwgQuBe4GYgd0BUACWgGEAYABegEoAqICJgK0A3oDbAOgAhAC1AFYAQEAAQABAAEAAQABAAEAAQABAAEAAQABAAEATAGgAbYBAQAIAoYCwAICA74DdgNgAvgBDAIuAjoC1AECASABDgMCBvoJZg78DpwLnAdOBeIF/gZkCXQM4gxYDZgOOhCwD+ANbAvyCEoHhACaALAAyADgAPgADgEkATQBQgFGAUYBQAE2ASwBJgEiASIBJAEoAS4BNAE4AT4BQAE+AToBMgEoARwBEAEIAQQBBgEOARoBKAE0AToBOgEyASQBEgECAfIA5gDeANgA1ADQAMwAxgDAALYAqgCcAI4AfgByAGgAXgBYAFQAUABMAEgARAA+ADgANgA0ADYAPABEAFIAYgB4AJgAwgD4ADoBhgH0ASgFeAOMAioCQgLYApwC8AKiA84ErgMQBN4CDgLuAeAB8gEuAvoCsgMcBcQCZgIkAg4CDAIaAigCaALUAnoC8gJiA24C3gJkBKIElgRAA5ICfgJeArACzAJyAjoCFgL+AegB0AG2AZgBegFeAUQBMAEkARwBHAEgASgBNAFEAVQBZAF6AZIBtAHkARwCQgI+AhoCxAI2BegG7giuB4IH4gfwB0IGfARWA7QEPAUAA5ACRAOoAlADyAMYA5QDxANUBDgGIge6BZwCXgE0ARABGAFAAQgDAATaBVIHcgcQBbwCIAKyAQEA2gCiAAEAAQABAAEAAQABAAEAAQAcAWYBsgECAhgCJgL4AdwCzAMGBqYGiATwAiwC7gGUAjwDdgISAdAB3gJIBWAJIA2YDywMagj+B/wIZAoQDGQPUBBuD/APJhCqDZoKigi6BqgEbAB+AJIAqAC+ANYA7gAEARgBJgEwATIBMAEqASYBJAEiASQBJgEqASwBMAEyATQBNAEyATABKgEiARoBEgEGAQQBBgEQAR4BLAE4AT4BPAEyASQBEgEAAfAA5ADaANQA0ADMAMgAwgC6ALAAogCUAIYAeABsAGIAXABYAFYAVABSAE4ASgBEAEAAQABCAEgAVABiAHYAjACmAMYA8AAmAWgBoAIIBQwGsAR2A6YCggMyBLoDKAXkBgwGuAVyBbwCDAL2AdgBzAHaAfQBEgIiAhwCDAIAAv4BDgIuAkwCbgIgA+QCLAPMAwoDtgIqBF4E+gP+AmQCWgJ4AuICEgOyAlQCNAIkAhgCBgLmAcIBngF8AV4BRgE2ASwBKAEqATABOgFIAVYBagGAAZwBwgH0AUQCaAJIAngCxgNaBlQJ8ApaCh4KeArYCTgIlAYSBPQCIATcAoQCwAKcAtwCXgOcAogCRgP4A7IE3gWSBNACegHWAMQA8AH2AnAD8gUoCPQKtAoyB3AElgL6AQEAFgHaAAEAAQABAAEAmAABAAEAAQBcAfgBKALEAloCEgLuAsACQgSKBhIH9gXIAxID1gHgATADAgOcAQgDXgS+BQIJ4gx2DyIMKAmwCqwLpg3UDhoQCBDcDdQM3AxmC4QJwgYYBQgEVABkAHYAiACeALQAzADiAPYABgESARgBHAEeAR4BIAEkASgBKgEqASwBKgEqASgBJgEmASIBIAEaARIBCgEEAQIBCAESASIBMgE+AUIBPgE0ASQBEAH8AOwA4ADWANAAzADIAMQAvgC2AKoAngCOAIAAcgBmAF4AWgBYAFgAVgBWAFQAUABOAEwAUABWAGQAeACQAKwAyADkAAQBKAFWAZAB2AFqBEoGYgQOBNgDRARSBRgGQAcYCawINgiuBcYCAgL4AcgBngGUAZ4BrAG6AcIByAHUAeoBFgJMAnACqgJKAwYEFgP2A4YD9AJmBOYDEAO8AlwCnAKYAiIDTAPMAnACTAJWAmICRgIiAvgBygGiAYABZAFQAUQBPAE8AUABSAFSAWABcgGIAaYB0AEIAnQCogKSAr4DNAVCCFAKfgpoCs4JeAkYCHoGqAX0Az4CfAJ6AnICfAJuAmoDiAOIAq4CjALeAgoDagM8A0IC0ADiAOABVAKuBDIGnAiOC+gNpgykCFYEGgL2AQEAAQABAAEAAQABANIAzAABAAEAOgGUAToFAga+BfIDYAKaAlQE/AWGB8wGSAUGBZIDtAHGAboBmgN6ApwDUAV2Bp4JWA0QEOgMtgoKDSAPSBB4EDAOCA7WDGIJYAnoCEwIIgasA+oBQABMAFwAbAB+AJQAqAC+ANIA5ADyAP4ACAEQARYBHgEkASoBLAEsASoBJgEiAR4BGgEWARQBEgEOAQgBAgEAAQIBCgEYASgBOAFEAUYBQAEyASABDAH4AOgA2gDSAMwAyADEAMAAugCyAKYAmACKAHoAbgBiAFwAWABYAFoAWgBaAFoAWgBaAF4AZgB2AJAArgDSAPgAGgE2AVABaAGIAbIB5gE2ArICsgLGAkQFIgdeB1QI5AesCmYLzghCBaQCBAL6AbgBdAFWAU4BVgFiAXIBiAGmAdABBAI4AqQCeAMyBGIF+gPCBBIEeANwBMgDngOkA9wC+gLGAgYDvAMsA6ACZAKSAvgCtgJcAigC+gHSAawBjgF4AWgBXgFaAVwBYAFoAXIBgAGUAbAB2AESAlYCdgLUApAElge6CWwIEgccB/QG0AV+BGYD3AKSAkYCngKAAmQCZAJgAoYCWAI+AogCUgPEBJ4E0APWAigBVgHWAZQDRAS8BkwJhAsoD7APRAyoCOoEWALcAQEAkAFeAUgBOgEoARQBAgEBAB4BXAHyAQQEtgTeBlYGfANcApIDEAaOB1gH8gV8BFYD3gPcAngBZgM8BHwE2AaSCB4Kng3oD9YNygw4D2gRMBH8DrwMWAsCCz4HXAacBggFYAPSAQgBLgA4AEQAVABkAHYAiACcALAAwgDSAOIA8AD+AAwBHAEiASoBLAEqASYBHgEYARIBDAEIAQYBAgEAAfwA+gD6AAABDAEcAS4BPgFIAUgBQAEwARwBBgHyAOAA1ADMAMYAwgDAALwAtgCsAKIAlACEAHYAagBgAAEAWABaAFwAXgBgAGIAZABqAHYAiACkAMwA+gAsAVoBggGcAawBtAG+AdAB7AEMAi4CKgKqAu4EfgiuCRoKpglGDCgMyghQBWQCCAIAAqwBVAEmARQBFgEkATwBXAGIAcAB/AFQAlwDdgX6BQwHxgawBhYFTgQcBfYE7ATOA7YCvAKyAvICqAMcA4ACZgLuAqgDcgPQAnICJgIIAuQBxgGuAZwBkAGKAYYBhgGIAYwBlAGiAboB3gEKAjgCbAKUAvgDjAaIB5QFVgQcBNYE/gPUAvYB/AE4AlICoAJsAlwCXAK8ArYCdAKSAmgDygRuBbQElAOQAkwBMgKaA7AFIAeQCcwM/g48EZAPtAvQBz4EjALwAfQBvgGcAZIBkgKMAVYBOAEqAToBcgHQARgCgAJIBYoGfgV0BeYEigXUBxIJGgdmBX4EFgV2AngBKgLkAjIFTgdaCcIKDAx0DSQOtg6WEKwQWA++DFIKegjOB1wF5gOSBGwDmgHmADIBAQABAAEAPgBMAFoAbAB+AJAAogC0AMYA2ADsAP4AEgEcASIBJgEkAR4BFgEMAQQB/gD6APYA9ADyAPAA8AD0APwADAEeATIBwAGeAUYBOgEoARIB/ADoANgAzADEAL4AvAC4ALQArgC4AJoAjAB+AHAAZgBeAFoAWABaAF4AYABmAGwAdACCAJgAuADkABwBWgGaAdIB/gEyAhYCBgL+AewB8gEGAh4CMgKcAtoDCAaWB2gJgApADJAJxAbsBNgCDAIGAqQBQgEKAfAA8AD+ABwBRAF4AbYBAAKAAiQDsgN2BFgGHgg+CKQF+gP0A9wDjAPeAkgDYAMIAy4DVgN+A34CbAIUA8gEJgT4AngCRgI4AiQCCgLyAeIB1AHKAcIBugG0AbABrgG0AcQB4AEMAjYCXAKMApQDygWaBcYDxAIAA8wDNAMsAvYBHAJYAlACVAJcAkwCUAJwAmwCtgIgA2IFsAYuBEoDDgJyAfQBJAMYBV4HBgpsDTQQxhGmEJANDAp6BhQD3gHmAfgB2gHMAVwDvAUsBZABZgFKAU4BfAHUASoCEAIeBGwHAghWCDAIuAf2CeIJjAcEBogGXgXkAmADMgSYBP4DagVSCWgKIgtiDIgOahB8EHIOJAzUCvgH7AboBUwFYANSAtIBNAHSAb4CAQABAAEAAQA4AEQAUgBiAHIAhACWAKoAvgDUAOoAAAEQARYBGgEWARABCAEAAfgA8ADsAOoA5gDmAOYA6ADuAPoACgEeATYBQgPOAz4BMAEcAQYB8ADcAMwAwAC4ALQAsgCwALAApACcAJAAhAB4AGwAYgBcAFgAWgBcAGAAZgBuAHoAjACkAMgA+AA2AYABzgEIAnACQgMCBaACXgJMAgoC+AEEAhYCLAJgAkoD5gR+BawGHAgWC8QIRAbCBNACJgIQAp4BOAH6AN4A3gDuABABPAFwAa4B8AE+AmoC3gKGBHoGIAa0BQIG/gWyBfQEeAR2A04DCAQGA+IDQAQ4A4gCEANOBC4G7gQyA3ICNgJGAmgCZAI0AiwCIgIQAgIC9gHoAdgBzAHGAcwB4gEEAi4CXgKkAogD4ATOA54CIAIUA6gCfAIGAgoCKAI+AjwCNgI+AkoCbAJoAlwC/gLsAzIG6AWcAxICbgFGATYCdgQgBywKdA0uEfIROBDgDQoK1AZMBKoBDAHeAfYB5AHuAdYEygdYBsQBjAFmAWABhAHUATQCIAJCA3YGeAgkChYL7goIDKgKAAo2CT4IngUEBcIFWAWaBsIFEgc+CUwL0Av4DAgP0A8YDsQL9AmUCEgI6gcqBn4FBgOsAuoBrgEEAyIDAQABAAEAAQABAAEAPgBMAFoAagB8AJAApAC8ANIA5gD4AAIBBgEGAQAB+ADwAOoA5ADgANwA3ADaANwA4ADoAPQABgEaASwBNgE4ATABIgEMAfYA4ADMAL4AsgCsAKgApgCkAKAAmgCQAIYAfABwAGYAXgBaAFgAWgBeAGYAbgB8AJAArgDUAAoBTAGcAe4BEgIyAtQCEAV0BjgD3ALMAigCAgIKAiwCOgIqAngCXgMoBFgFzAdmCh4J/gWgBBAE5gIgApYBMgH0ANgA2ADsAA4BOAH6AQQE2gEMAjoCoAIoA2QD4AKkA+oFzgZqB2wHrgbCBI4DoAQWA5gDDAQUAxAD6gOkBXoIlAaKA1QCEgJcAs4CoAJcAmICTAJKAkACOAIiAgQC6gHYAdIB3AH0ARgCQgJ2AjADxgPYAjgCSAIeA2YCOgIuAnQCaAJGAkYCVgI2Ak4CxgJsA9YC7AIYBG4GKgU+AwwCkAFaAYgC3AW+CYINRBGOEgQQcg3wCugH0gR6ArAATgHyAfIB6AECAu4EAAiuBeoBsAGGAXYBlAHcARYCRAJSAi4FYAZcB9AJFAw4DHIMwgzqC0gJ6AfuBsYHsAaKCK4IDAqECtALkgyODEoO0g4UDmoLXAnaCN4IHgfmBC4ExgNsBLoD2AK2AwoDAQABAAEAAQABAAEAAQA4AEYAVABkAHgAjACiALgAzgDeAOoA8ADwAO4A6ADiANwA1gDUANIA0gDSANQA2ADiAO4AAAESASABKAEoAR4BDgH4AOIAzgC6AKwAogCcAJoApACWAJIAjACEAHwAcgABAAEAXABYAFoAXABiAGwAfACSALAA3AAUAVoBsAEMAl4CjALOAgYFdgZmBXYDaAP0AjYCEAIGAiQCWAJ2Am4CdAJgA5AEcAZqCbQJJgdmBIID9AIKAoQBKAHwANgA2ADuAA4BNgFgAbACtgHgAQwCRgJQAlACxgIQAzIDjgOABB4GjAf2BKQDIgQmA5wDYgTcA7gDVgTYBqgIpgVQA34CBgL4AjgESgNgAlQCjALCAqoCvAKcAkgCBgLkAdQB0gHiAf4BMAKAAswEJgWuAioCPgJwAjgCPAKCApADWANKA5wD6gL6ARACrAL0AyIEygPKBAoHaAUuBEYCggGYAcoCgAY8C14QnhKwENINGAuGCOoGIAUiA/YBngH4Ae4B5gEEAoQELgZgAwYC1gGwAQEAuAHsAfYBVAL8AYgCqgLUA8oGBgluCSQLjg32DaYM+ApOCqgJzgcmCeYKVAzGDawN0g2wDXAO2A0+DA4Lxgr+CfoIHAcyBcgE3gSqBXoEFATmA8wCAQABAAEAAQABAAEAAQABADYAQgBSAGQAdgCKAKAAsgDEANAA2ADaANgA1gDSAM4AzADKAMgAygDKAM4A0gDcAOgA9gAGARIBGAEUAQoB+ADkAM4AuACoAJoAkgCMAIwAigABAAEAAQABAAEAagBkAF4AWgBaAFwAYABqAHgAkACwANwAGAFiAboBEAJSAu4CHATSBIIGDgjiBQoEogRGA3QCIgIIAhYCQAJyAoQCqgJwA+QE+gXcCDoJDAbGA4oCXgLgAWoBGAHoANQA2ADuAAwBLgFQAYYBigGmAcIB4gEAAhYCVgJgAkIClAK8AjYE9gXyBdwE0gRWA0AESgb2BU4GZgUOBx4IPAVcAzoCwAK8BAQGjgN2AgwDjgOkA8YDygT2A1gCEgLoAdABxgHMAeAB/gEuAmoDnAJCAiQCKgIwAjICRgKKAnoDzAUwBkIE4AIQAiAC6gIEBE4FfAXCBT4H8AWeAxIC6gGyAqgDMAc8CyAPRhCuDRYLgAiABQYE5AOsA7QBxgH6AfAB8AEAAkoCDgNiAgoC9gHmAd4B6gEEAhwCeALyAioC+gIaA0QEnAVMCJgLFg4SEAQQlA4+DRwLBgquCf4Kkg1GDzoPAA/GDgQP6A4oDSIMKgwACzYJSAc2BiIGjgZqBqgF0gVmBFAEAQABAAEAAQABAAEAAQABAAEANgBEAFIAZAB2AIgAmgCqALYAwADEAMYAxADEAMIAwADAAMIAwgDEAMgAzgDWAOAA7AD4AAABBAH+APIA4gDMALgApACSAIYAgAB8AAEAAQB8AHoAdgBwAGwAZgBiAF4AXABcAGAAaAB2AIoAqgDYABQBYAG6ASgCfgK8AvICMgVgB+YIGgnoB1oGVgUyA4oCOAIOAhYCPAJoAqgCzgIoAxQEuAXwB/oHhgWQA4gCJgKwAUgBAgHaAM4A4ADoAAQBHgGaAUoBWAFmAXYBiAGiAcIB5gEIAhgCSgJ2AroCFAMCBPIFfAVOBM4FQgioCPoI2AgiCaoG5gPGAmQCFANyBdIGkgQaBNgEegXqBYoGegXEAlACEALkAcQBsgGyAb4B0gHmAfwB/gEAAgQCCAIUAiwCQgJwAjAD6gXMB0gFBAQiA3gCDAR8BQgHRAjeCOYIMAe0A6ACogO8BaoFnAdiCnQOGA7cCtQHVAXyAtwBtAGuAUgBxAH6AfwB/AESAioCXgKUAlgCDAL2AfYB9AHqAVQC6gHKA44DhgTEBFYEdARWB+YJugsMDt4PUhDADnwM3gzmDEANgA5OEEIQPhAYEMYQsBAAD6ANfg3IC0QJqAe+CAoJTghuCKYHFAcgBVoFAQABAAEAAQABAAEAAQABAAEAAQA4AEYAVgBmAHYAhgCUAKAAqgCwALQAtgC2ALYAuAC6ALoAvADAAMQAyADQANgA4gDqAPAA8ADoANwAygC2AKIAjgB+AHQAAQABAG4AcABwAHAAbABqAGYAYgBgAGAAYABiAGgAcgCGAKQAzgAKAVQBsAEmAtoC1gM6BFoD8ASSB6AHDAnKBgAFWgPQAmoCMgIQAhACLAJYAogCogL6AmoD0AVoByQFtAP+AkIC5AF2ASAB6ADKAMIAygDeAEYB6AFaASIBKAEsATIBOgFIAV4BfgGmAdoBCgIsAjgCIgLcAigFvAeMB34HHAb0BfAGAgjICLAG9gTwAxAEuAOmBeAHMAbqBjIHXgYcBhYEBgPQAj4C/AHSAbABnAGWAZwBqAG4AcQBzAHSAdgB4gH6ARoCQgJ2AgIDCgUyCOQH1AaMBBoDegSGB0oJ7goqCnQHjAUyAxIErAZiCPAHDgkWDNIN0gvEB/gEIgNYAqACEAOYApQBlgHYAeYB5AHeAQICfgJMAwIDkgIYAsgB8gGuASoCeAKCBNIFfgYUByoGHgVoBnYHHAmQC+4MDA/mDwYP+g54EHYRfhG+EagRIBHUEPARPhKaELoPDA9+DDQLAAqwC64LkgoAC8AIvAeoBlIGAQABAAEAAQABAAEAAQABAAEAAQAwADwATABaAGgAdgCEAI4AmACgAKQAqACsAK4AsACyALYAuAC8AL4AxADKANAA1gDcAN4A3ADUAMgAtgCiAI4AegBsAAEAXgBeAGAAvABwAWYAZABiAGAAYABgAGAAZABoAHIAggCcAMQA+gBCAZwB/gFOAnACCgNyBRYFvAR2BZYHAAeEBOYDygJaAlYCNgIiAhQCOgKCAugCrgKAAi4DsATyBHQDegJIAvwBnAE+AfgAzAC2ALIAvADMAN4A7gD4APwA/AD8APoA/gAEARIBKAFKAXoBvAEAAhoCMgLgApoEXAi0CKIFaAPgAu4DAAVgCPIIzgf+BSgG/ATEBlQHeAbaB7IGMASyA9QCdgJwAhoC4AG2AZYBhAF+AYABiAGUAZ4BpgGsAbYByAHkAQwCOAKYAoQDFgWwBnIG8AfqBS4EiASGBwAL6gpsCb4GhgSmA24E9gfiCVALogziDf4LdAgWBRYE3gRoBTwGiAb6BPICKAFMAXgBrAHoAVQC9gLkA6wD9AJ2AqoCggJ0Ag4DQAR+BGoG6ggqCX4HrAXgBcAGgggECn4LLA00EPgRfBKeEywU+BPAE0oTrhImEkISmhO8E/QS5hAAEOgO/g1uDgINjgz0Cs4IZAhgCMwIAQABAAEAAQABAAEAAQABAAEAAQAqADYARABSAF4AagB2AIAAigCSAJgAnACiAKYAqgCuALAAtAC4ALwAvgDEAMgAzADOAM4AygDCALQAogCOAHoAagABAFIAUABQAFIAVgBYAFoAWgBaAFoAXABeAGIAaABwAH4AlAC2AOYAKgF+AeIBMgIWAxQD2gP0BC4HQAYSBkoGFAX4A+4CygKAAswCZAIqAhQCKAI+AnICmgJwAtYCGAOoA+ACOgIEArABVAEKAdQAsgCkAKIArAC6AMgA0gDaANoA2gDWANQA1ADWAN4A7gAIATIBbgG+AQgCOgKyAuIEtAfGBWYDEAK+AVACLgRIB3YKogpWCcAIHgc0Bz4HHAgICQIGRAN2AnYCQAIcAuoBugGUAXwBbgFoAWwBdAF+AYgBkAGaAagBvAHaAQQCLAJOAhYDaATsBGgFFAbCBVYFbgYuCAIL7gpMCO4GHAaSBRIFDAa6CfgNxA7GDHgJEAZQBZwHcAj6CJYJzAmWBvoCwAC8AEIB6gEuA+QDJgTWBMIEOATEAx4EiAOqA+gDhgQqBfQGZgn0CWoIygbUBeQG6gdeCUQKagzYDnwRXhNaEw4UxhTuFLAUdBQ2FK4UiBXyFboVvhLKEpQRLBF2EbgPcA4gDJgKVAquCgoKAQABAAEAAQABAAEAAQABAAEAAQABADAAPgBKAFYAYgBsAHYAfgCGAIwAlACaAKAApACoAK4AsAC0ALgAugC+AMAAwgDCAMAAugCwAKIAkAB+AGoAAQBOAEYAQgBCAEYASABMAE4ATgBQAFIAVgBcAGIAbAB2AIgApgDOAAoBVgG0ARwCRAI4A6AEHgYkBWwHIgcsBQQEKAPEAnQCtAKgAnoCSAIgAggCBAIQAi4CbgJeAkgCbAKSAkIC+gG0AWIBGAHeALQAnACSAJQAnACoALQAvADAAMIAwgC+ALwAugC8AMAAygDcAP4ANAF8AdgBIgK2AhQE0gRMA1wCrgFaASICYAQaB+wJiApqCRAIKgjICEoJwAiGB4IEpgI6AjgCGALoAbgBkAF2AWQBXAFcAWIBbAF4AYQBkAGcAawBwAHcAQACIgI6AmwCxAIyA0QFQgQ0BIwGMAnwCmQNCg18C8QJQAgICVoI1AcYC1oO/g7YCiYIeggyBy4KRAwcDNQLEglcBSwC/gD0ARgDKANgBGAFkAUoBgIGeAU8BWAF/gR2BDwEGgQYBZgGnAjcCdgHrAaYBggIOAjECLYJ/Ap0DX4QQBHEEHYSoBUSFkAVIhVUFG4V9BX2F0AXlhXeFKAT3hIaFKASPBBwDcwNiAyEDCQMAQABAAEAAQABAAEAAQABAAEAAQABAAEAOgBGAFIAXABkAGwAdAB8AIQAjACSAJoAoACmAKoArgCyALQAuAC6ALwAvAC6ALYArgCiAJQAggBuAAEATABCADoANgA4ADoAPABAAEIARABGAEoAUABYAGIAbAB8AJIAtADkACYBeAH4AV4CpAKsA14FugfEBdQFcgYwBCQDsAJeA5YDkgPqAm4CQgIOAvIB5gHsAfwBEAISAg4CGAIKAtwBpAFkASIB6AC6AJoAigCEAIYAjgCaAKQArACwALQAtAC0ALIAsACwALIAuADEAOAADAFMAaAB+gFaAtACrgNoAxgDEAJqAeABDgQyBrYGxAaQB8AGggaGB14HfgVKBOQCTgIoAhQC5AGwAYgBbAFaAVIBUgFYAWQBcgGCAZQBpAG0AcQB1gHsAQYCJAI4AkICZgJQA4QFsgO4A8gG6AoUDeAP6g/uDrAM2goODAoLWAt2DNYPxg74CvwJsArOCYoKyg0GD9oNzAlWBkADhAI4A04EAAXYBcoGVAdsB0IHkgZ8BmYGGAZ6BXQFqgSmBW4HgAlOCWAITgeuB6QJJgmmCDQKJguMDOoNXA/4DpoQihP0FdwUFhSME7gTyBSMFtoXvhjIF+YVAhVaFqwTuBE6ECQRYg/aD74PAQABAAEAAQABAAEAAQABAAEAAQABAAEANgBCAEwAVgBeAGYAbAB0AHwAhACMAJQAmgCiAKYAqgCuALIAtAC2ALYAtgC0AK4ApACYAIgAdgBiAAEAQgA4ADIALgAuADAAMgA0ADYAOAA8AEIASgBSAF4AbAB+AJgAvgDyADYBnAHOAs4DQgP4A/YFXAjqB0gGKAaaBO4CFAO8BAoEVgPEAm4CNgICAtwByAHAAcABxAHIAcgBwAGqAYgBWgEmAfIAxACgAIgAfAB6AH4AhgCQAJoAogCqAK4AsACyALIAsACwALAAsgC8AM4A8gAoAXABxgEmArgCmgWKBAADiAIAAv4BSAPkA6oD3gQ2BnwGFAVQBNYD3gKuAkwCRAIMAtoBpAF8AWABUAFIAUoBUAFeAXABiAGeAbYBzAHcAewB/AEUAiQCKgI6Aj4CTALCAloDeAIWAxIFagjAC/YMmg2OD9AQpg4sDroNCA+cDfAPlBHgDuYN0g0wDZIMAA8+EVQPsAuWB6IEpgMoBSwGygZ2BkIIrAgKCawIsAeUB1gHQgeSBo4GegasBpoItgrMCeQJsAh8CM4KXAqWCWYJZgn4CZQLiA3YDYoPHhK6FAAUPhP6EtQS4BK6E5YV7hfaGIIYGBmqGGAXaBYWFKAUABQoE1ISAQABAAEAAQABAAEAAQABAAEAAQABAAEANAA+AEgAUABYAF4AZABsAHQAfACGAI4AlgCcAKIApgCqAK4AsACyALIAsgCuAKgAngCQAH4AbAABAEgAOgAwACoAKAAmACgAKAAqAC4AMAA0ADoAQgBMAFoAagB+AJoAwAD0ADYBiAEUAkgDYAW4BK4FOAfiB9QGaAaGBEADxAOSBIgFjgOoAloCGgLoAcIBpgGWAY4BigGGAYABdgFiAUQBHgH0AMwAqACOAHwAdAB0AHgAgACMAJYAoACoALAAtAC2ALgAuAC2ALQAtgC6AMgA5AAOAUoBkgHgATgCvAJyAwQDzgJ6Ag4CKgJiAlgDQgR8A4gDKgPyARACMgKEAkAC/gHMAZgBcAFWAUYBQAFCAUoBWgFwAYoBqgHKAeoBBAIOAiwCOgJoAo4CSgJAAkYCPgIcAiICmAJoAxwG/AjWCRYKkgqoDEoQ/hIQEtgR6hKKELgQ/BOgEngQ/hCCD4APghCSEcQOIAw0CJQFTAXYBzYI4ghSCKoJKAo+CpgKoAnqCEoIbAiYB0oHlgfcBwAKAgvOCiYLOgp+CVQLEgrgCHwJjggCCZwJ2AkCDCgN+A9mEyYTZhP+EfIRsBJSEhIUbhXoFnoYRBosGl4brBv2GXAZ5hicFyIXAQABAAEAAQABAAEAAQABAAEAAQABAAEAMgA8AEQATABSAFgAXgBkAGwAdAB+AIYAjgCWAJwAoACkAKgAqgCsAK4ArACqAKIAmACKAHgAZAABAEIANAAsACYAIgAiACIAIgAkACYAKgAuADQAPABGAFQAZAB6AJYAvADsACgBbgG+ASACiALgAh4D8ANiBNYDjgNoA1gE6gTcBCwECAOYAkACAgLSAaYBhgFwAWIBVgFOAUYBOAEmAQ4B8ADOALAAlACAAHQAcABwAHYAgACKAJYAogCsALYAvADAAMIAwgDAAL4AvgDCAMoA3gD+ACwBZgGkAeABEgJEAmYCVAJkAioCJAJaAoACkAJcAlICOgIIAh4CIgIQAuQBtgGKAWYBTgE+ATgBPAFEAVQBbAGKAa4B2AECAkQCgAI8AmICXAKaApoCUAJKAlQCTAI2AiICIgOiBMYHXAuMDAoMzAvgDHYOfhLWFWIWOhYGFP4SvBWkFOgTvBO2EkoTeBPiEMINEgqQB0YG1AcKCj4KxAqKCsoK+AumC8wLEAyMCi4JcgkACdgIFgnOCUwMIgxoDDwMTAtMCmAKQgn4CFAIXggaCVAIoAjsCfQKNA+mEvYRPBLqEAoP9A/qEKASQhS8FQgVShXYFTYYtBoaG3IcOh0YHGgcAQABAAEAAQABAAEACgAOAAEAAQABAAEAMAA4AEAARgBMAAEAVgBcAGIAbAB0AHwAhgCMAJIAlgCaAJ4AoACkAKYApgCiAJwAkgCEAHIAXgABADwAMAAoACIAIAAeAB4AHgAgACIAJAAoAC4ANgBAAE4AXgB0AI4AsADaAA4BSAGIAcwBCAIyAmQCegKiAogCdgLIAsoDYgYEBmQDqAJeAigC7gG6AY4BbAFSAT4BLgEiARYBCgH6AOQAzgC0AJwAiAB6AHIAcAByAHgAggCOAJwAqAC0AL4AxADKAMwAzADMAMoAygDMANIA3gD0ABYBQgFyAaAByAHgAewB8gHqAeYB7AH4AQQCEgISAggCBAL8Ae4B1gG2AZQBdAFaAUYBOgE2AToBRAFSAWgBhgGsAdgBDAJWAjQD2gJMAlwCgAKeAowClAKiAmwCVgJWAkwCqgOmBaYG1Ai8CkgOFhCGECwPWBFqFUoZXBmeF3wW5hcgFwoWchXKFjoXihU+EbwNzgqACRIK3goGDEYMfgwIDDgLnAsqDRANtA0eDJYKugoYCywLWAsSDLQOMg54DTwMegowCawJzgnWCDYI1AdGCJwHaghsCOgKbg3MD3QPqA/oDcALPA4gERQTcBT8EowRRhJoEo4UQBYUFm4XkBpMHVYeAQABAAEAAQABAAEADAAQAAEAAQABAAEAAQABAAEARAABAAEAAQABAFwAYgBqAHIAeAB+AIQAiACMAJAAlACWAJoAmgCYAJQA4AB8AGoAWAABADgALAAmACAAHgAcABwAHAAcAB4AIAAkACoAMgA8AEoAWgBsAIQAogDEAOwAGgFMAYABtgHoAQ4CMgJQAkACXgKSAsoCoANkA84CeAI+AgwC2AGoAXwBWAE6ASQBEAEAAfQA5gDYAMgAtgCiAJIAhAB6AHYAdAB4AH4AiACUAKIArgC6AMYAzADSANQA1gDWANYA2ADYANwA5ADyAAgBJgFIAWoBiAGaAaABngGWAZIBkAGWAaABqgGwAbABqgGeAZABfgFqAVgBSgE+ATgBOAE+AUgBWAFuAYgBqgHWAQACOAL6AlIDqgK4AmQD5ALaAroDqAMqA2gCXgJUAkoCIgNwBOIEmAbkCNYMnBDcExYS4BLGFfAZhhzOG0gb/BsIGkAYlhdcGtoZQBReDyAMmgsyDFYNDA5gDq4OdA78DVgNrgz6DUwOmg4gDpoM+gxgDZoNAA7IDpAQCA9kDOQKxAnWCIgICgmWCDIIZAfyB3AH0gfYBxgJFgsaDIgLLgyMC1IKKg3aDkAQJBEUEKgOZA/AD94RghJsErwUShisG0gcAQABAAEAAQABAAEAAQAUABgAHgAkACwAMgA6AD4ARABGAEoAAQABAAEAAQBeAGQAagBuAHIAdgB6AH4AggCGAIoAjACMAIYAgABwAGIAUAABADQAKgAkAB4AHAAaABoAGgAaABwAHgAiACYALgA4AEQAVABmAHoAkgCuAMwA7gASATgBYgGOAboB4gEGAhoCXgJSAmACmAKaAngCTAIkAvoBygGcAXABTAEsARIB/ADsANwA0ADCALYAqACaAI4AhAB+AHwAfgCCAIgAkgCcAKgAtADCAAQB1ADYANwA3gDgAOIA5ADmAOgA7AD0AAABEgEoAUABUgGeAWIBXgFUAUwBRgFGAUoBUAFUAVYBVAFQAUoBQgE8ATgBNAE2AToBRAFSAWQBegGUAbIB2AEQAiACTAIqA/YDNgRgA0AFNATSA8IEpAO4AmICYAJWAmwCrAIWAyYEhgUgCc4MrA/uE6IUYBXyFwgcrB46H4QfHh+CHWwbXhquGboXKhMQDxoNdg3QDowPeBDwEPQQtBAAEK4ObA0eD7APxg8GEEQOlg+AEC4QABFeEeYQbA68DPIKHAlQCKIHDAjCB0AIKghKB0wHGgj+B04IYAmyCUIJegkcCdYJ6ApmDdAN8AycDGAM7AweDiIPRA8MEJgSphUUGTgZAQABAAEAAQABAAEAEAAWABwAIgAoADAANgA8AEAARABIAEoATABMAE4AUgBUAAEAAQBeAGAAZABmAGoAcAB0AHgAegB6AHYAbgBkAFYAAQABADAAKAAiAB4AHAAaABoAGgAaABwAHAAgACQALAA2AEIAUABgAHIAhACaALAAygDkAAIBJAFIAXABmgHIAfABEgIeAj4CUgJWAkoCNgIeAvYBxgGYAW4BSAEmAQoB8gDgANAAxAC4AK4ApACcAJIAjACKAIgAigCQAJQAnACmALAAvADGANAA2ADeAOIA5gDqAO4A8AD0APYA+AD8AAABCgEUASIBLAEyATIBLAEkARoBFAESARIBFgEaARwBHgEeASABIAEkASgBMAE8AUwBXgF0AY4BqAHGAeQBBgI2AiQCNgL6At4DdgU2BbwHtgbSBSAF9gJwAkoCXAJOAswCCgNcA9wDagWoCOYM6g+aE1oX6Bi+GoQeKiGmIYoh8h84IGQdeBqoGOoWPhNIEC4Pig9mEH4RShIyE0ATfBJ2EWwP8A5CD9AQaBAIEKIPLhAsERQSYhJoETQQuA9gDWwLSgpqCaIIrAeUByYHbgcOBwII6AfcCDwITghiCJgI0Ag+COwI3gn6C8gL5AriCh4L2gtgCyQM+gzcDQoQ+BJIFTQVAQABAAEAAQABAAwAEgAYAB4AJgAsADQAOgBAAEQASABKAEoATABKAEoASgBKAEwAAQABAAEAAQABAFgAXABgAGQAZgBmAGQAXgBUAEoAAQA0ACwAJgAgAB4AHAAaABoAGgAaABwAHAAgACQAKgA0AEAATgBcAGwAfACMAJ4AsADGAOAA/gAgAUoBeAGsAd4B/gEaAmYCTgJYAkQCKAImAgIC1AGkAXYBTgEoAQoB8ADcAM4AwgC4ALIAqgCkAJ4AmgCYAJoAnACgAKQAqgCwALgAwgDKANQA2gDiAOgA7ADyAPgA/AAAAQQBBgEGAQYBCAEMARABFAEWARQBDgEGAf4A+AD0APQA9gD6AP4AAgEGAQoBEgEcASgBOgFOAWYBggGgAcAB3gH8ARgCNAJYAjoC7AEyAiwDmgV4BwwJHgh8BsQDZgJUAkICHgI0AqwCAAN6Ay4EDgVWBvwJDA7YEmgXBBsaHVwgSiNEI4whgh58HqQbZBjEFbYUuBOaEQgRvhCGERATYBTAFMgTohJ6EYgQdhBiD14QwBAGEboQ4BDEEPYRrhGuEGAQdA94DiYMyAlUCNoHcgeUB1wHpAfmBqIHigeECEIJdAhGCNQH6AdICNIIJAm0CVgJtAlgCqAK7ApWCrgKWgs0DOoNAhD0EAIRAQABAAEAAQABAAEAEgAYACAAKAAwADYAPgBEAEgATABMAEwATABKAEYARABCAEAAQAA+AD4AQAABAAEAAQBOAFIAVABUAFIATABGAAEANgAuACgAJAAgAB4AHAAcABwAHAAcAB4AHgAgACYALAA2AEAATgBcAGoAdgCEAJQApAC6ANIA8gAYAUgBgAG+AfQBGAIoAjQCNgIuAiQCLgIsAhYC8gHAAYwBXAEyARAB9gDgANIAyADCALwAuAC0ALAArgCsAKwAsACyALYAugC+AMIAyADQANYA3gDmAOwA9AD6AAIBCAEOARIBFAESARIBEAEOAQ4BDAEKAQQB/gD4APIA7ADqAOoA6gDsAPAA9gD8AAQBEAEeATIBTAFqAYoBrgHSAfQBKgJEAmwCpAI6A8IC4gFWAjAD3AQSCHwHNAXIA3ICQAJOAkACBAKEAqoDdgSyBZQGyAfUBoYK5A4yE2oW+BjaG/oeHCLMI+YfShykG04ZphYOFBwTphKIEr4SeBJ4EwQVghYEFnwVFhWEFGwTxBF0EaIS3BIOEtARvhH4Ec4SBhOAEXAPPg5YDa4KIgkYCRAJTgjcBxwIFgi+BuoGQAg6CLgJsAjYB5YHqAf6B7gIGghECcYIEgl4CdoJAAraCSoKsgrQChAMgg06DVoNAQABAAEAAQABAAEAEgAYACAAKAAyADoAQgBIAEwATgBOAE4ASgBGAEIAPgA6ADgANAA0ADIANAA2ADgAPAABAAEAAQABAAEAAQA6ADQALgAqACYAIgAgACAAIAAgACAAIAAgACIAIgAkACgALgA4AEQAUABeAGwAeACEAJIApAC6ANYA/AAsAWYBrgHyARwCJgJGAm4CnAJqAj4CNAI4AjQCGALmAaoBcgFCARwBAAHsAN4A1gDSANAAzADKAMgAxADEAMQAxgDIAMoAzADOAM4A0gDWANwA5ADsAPIA+gACAQoBEgEaAR4BIAEgASABHAEYARQBEAEKAQQB/gD4APQA7gDsAOwA7ADsAPAA9AD8AAYBFgEqAUYBZgGKAbIB4AEIAjQClALQAkwDnAMEBJgCxAE4AyAGLggUCaIG8gOwAigCPgJGAi4CIAL4AqgEuAXMB6wJ0AowCUgJ2A0yE4wVBhmIHKQfOCC6IfweDByAGbAWrhTWE+QTPBQUFIgUtBS2FcQWqBaEFuQWBBdSFgIVihOoE4gTXhPCEq4S5hJmEtwS8BO2ElYQRA4CDXgLDguwCxYLTgoWClAImAeKBlQHiAjMBwQKqgmsCJoHTAfiByAINgjSCK4IxgiECZoJPAlkCdgJ3glaCtoLOAxwCioKAQABAAEAAQABAAEAAQAYACAAKgAyADwARABKAE4AUABQAEwASABEAD4AOAA0ADAALAAqAAEAAQAsAC4AMAA0ADQANgA2ADQAMgAwACwAKgAmACQAIgAiACIAJAAkACYAJgAoACgAKAAqAC4ANAA+AEoAWABmAHIAgACMAJoArADEAOYAFAFSAZ4B8gEaAjgCngJaA7ACzgNOA04CNgPOAnYCVAIaAtQBkAFYAS4BEAH6APAA6gDoAOgA6ADmAOIA4ADcANwA3ADeAN4A3gDeAN4A3gDgAOYA7AD0APwABAEMARQBHAEkASoBLgEuAS4BKgEmASABHAEWAQ4BCAEEAf4A+gD4APYA9AD0APYA/AAEARIBJAE+AV4BhAGwAd4BHAJiAnQC+AKCA8QEDgQEA9IBxgGwA2QHLAuyCZgFnAOoAjICPgI6AjACRgLaAqYE5AYwCYoMCA7mDKIL3Aw0EKQSLBYeGhge+h60HYQcdhtSGR4VxhTmFg4XJhYeFagVXhaeFx4XshZMF24Y1hdCFxIWVhQsFJoUyhNoE7YTXBRaFOwTsBPmEpgRehA+D/YORA7aDZwMKgsECiQJbgikB5oGAAf4Bz4J2gmuCW4I1AeIB8AHEgiuCNIIIglKCSQJAAmECdQJAAoMC4ILhgreCCoIAQABAAEAAQABAAEAAQABACAAKAA0AD4ARgBMAFAAUABOAEoARAA+ADgANAAuACoAKAAmACQAAQAmACgAKgAsACwALAAsACoAKgAoACYAJgAkACQAJAAmACgAKgAsADAAMAAyADIAMgAyADQAPABGAFIAYABwAH4AjACYAKgAugDWAP4AOAGEAeoBQAI8AoACLgTSBAwErAX2BAwDkAQ8Az4D7AJeAv4BsgFyAUIBIgEOAQYBAgEEAQQBBgEEAQAB/AD4APYA9AD0APQA9ADwAO4A7gDuAPIA+AAAAQYBDgEWAR4BJgEsATIBOAE6AToBOAE2ATIBLAEmASABGgEUARABDAEIAQQBAgEAAQIBCAESASQBOgFaAYABrAHcARICeALIAvYCEAPYAsgCYAJiAmwC2AFCA24GJAqeCAYFJANcAkgCgAJGAkQCcAKgA2gGBAkcDBgP7BFqEf4PYBGEFAIWxhbOGPAbgh2gGhwazhlkF44VvBa4F/oWJBbuFZAXjBgMGPIWDBi0GBwaNBlyF1AV+BT0FHgVUhVmFZoV4BS0FLAU7hM6E1YTahIIEa4QQA94DcwLJAuCCsgJ3AhCCOgGigfQB/4FkgaSBjgI0gioCAAIzghmCXgIZgnECMQI6gjuCAQJLgnUCYYJLAiOCKAHAQABAAEAAQABAAEAAQABAAEAAQA0AD4ARgBMAFAAUABMAEYAQAA6ADQALgAqACYAJAAiACIAIgAkACYAJgAoACgAKAAmACQAJAAiACIAIgAkACYAKAAsADAANAA6AD4AQABAAEAAPgA+AEAARgBQAF4AbgB+AI4AnACqALoAzgDsABoBXgG6AT4CGgOUAu4CXgVWBtIG2AfCBSAFmAbqBQgGCATeAiQC0gGMAVgBNgEkAR4BHgEiASYBJgEkASABGgEUARABDAEMAQoBCAEEAQAB/gAAAQIBCAEOARQBGgEgASYBLAEyATgBPgFCAUQBRAFEAUABPAE4ATIBLAEoASIBHgEaARQBEgESARQBHAEqAT4BXAGAAawB3AEUAkoCpgIyA1oDuAKCApACBgPWAvAChgJCBFAGlghsBgIEsAJKAtICgAOYAm4CsgLKBFoISAxcD7oSXBaMFugU6hXWGLwYThjGGIIZeBrkGGQYWBd+FjgXtBhOGHgXThfiFyYYmhjwF/AX4BgoGoYaeBlIGFQWFhc2FhAWShbeFlQWohUcFRYVZBRoE6oTWBOyEVwRNBEED0oOqg1IDcQLygpACCIHEAZYBYoDggSyBhoKKgqgCdwIaAhgCNoHOghQCBIJnAm0CSgKJAqoCO4HygY2B0oIAQABAAEAAQABAAEAAQABAAEAKAAyAD4ARgBMAE4ATgBKAEIAPAA0AC4AKgAmAAEAIgAgACAAIgAkACYAJgAmACYAJAAiACIAIAAgACAAIgAkACgALgA0ADwARABMAFIAVgBWAFQAUgBQAFAAVABeAGwAfACOAJ4AsAC+ANAA5gAGATgBggHmAVAChgP4A9QDoAaqCEQKQAoeCPgH8gfSBlQGEgSwAi4C6gGiAWwBTAE8ATgBPAFCAUgBSgFIAUIBOgEwASoBJgEiASABHAEYARQBEgESARQBGgEeASIBJgEqASwBMgE2ATwBQgFGAUoBTgFOAU4BTAFIAUQBPgE6ATQBMAEqASYBJAEmASoBNgFKAWQBigG2AeQBDAIuAmICWgIkAiACvgK2AkwCEgM8BFYCgALuAtgEZAYqBWYDFAPqAngDAgVKA64CYgP+BVoJzgyiENwUWBq4Gw4axBpKG7oZeBk8GfIY9BjaGC4YXhg+GDIZGhm+GTgZ+higGMgYKBnOGAAaEBtcG0Yashn6GBYYuhjoF+oXWhgcGHYWvBX+FYgV6hQOFC4TqBMeE5ISuhE2EF4QSA/IDGALbgp6Cc4I6gaoBUQEugTACCgMngy8CywLKgqmCIgIrAjWCDAKrgoWC6ALrgtyCvgI8AeeBuQGAQABAAEAAQABAAEAAQABAAEAKAAyAD4ARgBMAE4ATABGAEAAOAAyACwAJgAkACIAIAAgACIAIgAkACYAJgAmACYAJAAiACAAHgAeACAAIgAmACwANgBAAEwAWABkAG4AcgB0AHIAbABoAGQAZgBuAHwAjACeALIAxADWAOgA/gAeAVIBoAEAAjYCsgL8BFgG9AfsCkIM3AoaCPgFhgQEBIgDfgJAAj4C/AG0AX4BXgFSAVIBWgFkAWoBbgFqAWQBWgFQAUYBPgE6ATYBMAEsASgBJgEmASgBKgEuATABMgEyATIBNAE4AT4BRAFKAU4BUgFWAVgBWAFWAVIBTgFIAUQBQAE8AToBOgE+AUgBWgF0AZoByAH4AS4CZgKIArgC4gJMAvgBbAJMArICKgRiBdwDfAI+AsoD9gW2BIYD+gRsBAQFfgV4A/4CYgNCBcAIqAzeEKYVCBpAHsge6h2uHLYajhqYGaIZahnqGSwZLBkOGt4ZAhrgGe4ZfBmyGSoadhowGhobIBt4GrYaohmGGMAZZBm6GNQZ6hkSGfQX/BUkFYQUGhSOE3ITOhNaE64SRhK4EWQRPBAaDiANbAzcC6QKdgkWCNIFiAOqBtIK0A1SDvYNzAziCgAKFAnYCFgJkgqoC44MLgzqCqIIoAeyB+QGAQABAAEAAQABAAEAAQABAAEAAQABAD4ARgBMAEwASgBEAD4ANgAwACoAJgAiACIAIAAgACIAJAAmACYAKAAoACYAJAAiACAAHgAeACAAJAAqADQAQABQAGAAcgCEAJAAmACaAJYAjgCGAIAAfgCCAIwAnACuAMIA2ADsAP4AFgE2AWYBtgEKAh4C2AI4BrIJkgv0DQIMNAgGBu4EZATuAl4CYAJGA8wCHAK8AYgBbAFkAWoBdAGCAYwBkAGOAYgBfAFwAWQBWgFSAUwBRgFAATwBOAE4AToBPAE8ATwBOgE4ATgBOAE6AT4BRAFKAVABVgFaAV4BYAFgAVwBWgFWAVIBTgFOAU4BUgFcAW4BiAGuAdwBDAI2AqoCCgNqAzAD/AGuAVwC2AJQA2wE4AbQCAwH5gQkA1QEwgVuBdAFagduB7YHLgW6A+gDkAMiBIQHJAziD7ISRhY8HGIgsCB8H/wd8huEGyAbvhrQGlYa0BnGGmoauBqSGswabBo4GhgbIhtOG7wcwBxsHOob+hkKGgQbNBrmGfIaKBu6GYgYFhe8FuAV3hQCFFITFBP+EvgSchLkEUgRKhGaELgOKA4gDkQNagxKCTAFrgK0BFoIsguIDuwPbA+CDWwL8AkuCawKEAwUDWYN7gz2CmwJBgl6BygHAQABAAEAAQABAAEAAQABAAEAAQABAAEARgBMAEwASgBEADwANgAuACoAJgAkACIAIgAiACIAJAAmACgAKAAoACYAJAAiACAAIAAgACIAKAAwADwATgBiAHoAkgCqALoAxgDGAMAAtgCqAJ4AmACYAKAArAC8ANIA6AD+ABQBKgFIAXYBwAEGAhwC1AK6BWgKvA74DvQLgggiCIAIDgZoA1YCQgPKBNoCEAK+AY4BdgFyAXwBjAGeAaoBsAGyAawBoAGUAYYBegFuAWYBXgFWAVABTAFKAUoBSgFIAUYBQgE+ATwBOgE+AUIBRgFMAVQBWgFgAWQBZgFoAWYBZAFgAV4BXgFgAWQBcAGCAZwBwgH2ASQCRAJaApwCJAQqBHYCJAKcAgwEJgW6BXAHCApOCv4GxAVkBogGxgWoBwAJGguqCjQHAAWeBY4FeAVgBNgFsgnaDFwQ1hQMGbweHCKUIgQh+B5QHpwdOB38HOQbwhpsG+wathsmG0IcNhxaHBgcDB2gHfYelh5sHUIbihrgGxodNhwQHKQcRBw+G2AZUBnUGEoXLhaoFPITsBMUE/wSMBM0EoIRRhHqEfIQPhAiECAPggysBtQEPAM4ArAFdAh+C0YObBD6D2INHAuqCV4KdAs8DMYMIA3+C5gLlgkWCewIAQABAAEAAQABAAEAAQABAAEAAQA6AEIASABMAEwASABCADwANgAuACoAJgAkACQAIgAiACQAJAAmACgAKAAoACgAJgAkACIAIgAkACYALgA4AEgAXgB4AJYAtgDSAOgA9ACeAfAA4gDSAMIAtgCwALIAugDIANwA8gAMASQBPAF+AYABwgEGAv4BZgKeBOIHEAuGDCIM0gkcClwJfgUoBUoE/AMEAzwC9gG6AYwBegF6AYgBngGyAcQB0AHWAdIByAG8AawBngGQAYIBeAFuAWYBYAFcAVgBVAFQAUwBRgFCAUABQAFCAUYBTAFUAVoBYAFmAWoBbgFwAXABbgFsAWwBbgFyAX4BkAGsAdIBBAJEAloCZgJUArQCNASKA3gCNAM4BAwFVgecCI4KqAx8CjwHZggyCawHQgdcCngMQg3sCXwGbgamB64HPgi0BmYFPgjOCxgPkhI6F6Ic7h9GIcIiZiJGIdQfuB/OH6odHBwwHa4cnBxSHMAdPB6cHmYeqB4QINwftB5wHSIdVBwsHcweBh42HlQdAh2IHOYb7BvkGpYYnBdMFnIViBSaE9oSMBP+EZQR/BCkETgSRBHOEKgQuAtmBroHDAW6ASgDBAbqCOoLIBBqEkwQoAwSC/wMuA1gDsAOnA5SDrAM5gvcCzILAQABAAEAAQABAAEAAQABAAEANgA+AEYATABOAEwASABCADwANgAwACwAKAAmACQAJAAkACQAJAAmACgAKAAoACgAKAAmACYAJgAoACwANABCAFYAcACQALQA2gD6ABQBMANYAx4BEAH8AOgA1gDKAMQAxgDQAOIA+gAUAS4BHgJkAYQBvAH+AQgCDAIQAxYF5AZ4CPYKkAt+CsIHNgdsBwYFRANAAhQC7gGwAYgBegGAAZIBrAHGAeAB8AEAAgAC9AHoAdgBxgG2AaQBlgGIAX4BdAFsAWQBXgFWAVABSgFGAUYBSAFMAVIBWgFgAWgBbgFyAXgBegF6AXoBegF4AXoBfgGIAZgBtAHYAQICLgI8Ap4CBAP8ArgEhgXUBKYDIAQuBpAHTgr2C8ANGg+IDFgKZgkwCNAIfAkKDDAPUg0wCQoHVAhwCmgKBgskCPIFhgiGC6wOMhIEFnQaQB56H04hNiMYJHwiMiLaILQdZB7sHrQe1h4IHmYfeiCoIPggDiGQIcggKh/+HxwfGh+yH3IfKCACIEIfPB8QH0Ie+hxyGhgX4hX0FKIUrBR4E9gS5BIkEsARahGyEHwRnhFcEaAORgsmCKgJ2AXIAQYBogP4BoIKGg88E/oS7g4sDCINTg6kEGQQKBD6DqQO5g6IDhIOAQABAAEAAQABAAEAAQABADIAPABEAEoATgBOAEwARgBCADoANgAwACwAKgAoACYAJgAkACQAJgAmACYAKAAqACoAKgAqACoALAAuADQAPgBOAGYAggCoANAAGgEeATwBogN2AUoBOAEiAQoB9ADiANQA0ADWAOYA/AAYATQBTgFqAYgBuAHyARYC/gEKAvwC8ANKBZAIVgpQCYgJcgm4B1YGpAM2Ag4C3AGiAYIBegGEAZwBugHcAfoBDgIuAjoCMAIWAgoC8gHeAcoBtgGkAZQBiAF6AXABZgFcAVQBUAFOAVABVgFeAWgBcAF6AYABhgGKAYwBjgGMAYoBiAGGAYgBkAGcAbIB1gESAjIClgJEA6QC8AMaA9gEBgf8BZIGUAeKCTwM/A2iD1gRdhIcEAwOAAwICfQIdAuqDbIPCA04CUQJJgy4DTgNKA24CcAGJAlSDWQRfhXyF8YbRiD0IPYgviMAJWwlWiSgIVIfxiCWIG4g2iCcHwghWCJ4IoYjmCNgIrwgJCHyIRQh4iHoITwhhCE0IbwgoiA2IKYdEBpIGBwWThQiFBAUZBTGExATihLCErwS+BE0EW4Q+g+SEOANSgwoC5wKGgZwAsQArgIIBlAKpg/AFEwUVhBoDXgNEA4MES4RihGuEZgRUhFkEXIRAQABAAEAAQABAAEAAQAuADoAQgBKAE4AUABOAEoARgBAADoANAAwAC4ALAAqACgAJgAmACYAJgAmACgAKgAsAC4ALgAwADIANAA4AEAATABcAHYAlgC+AOgAdgFsAVwBbgF0AW4BXAFGASoBEgH4AOQA2gDcAOgA/gAaAToBWAF0AZIBugHsARYCBgLIAegBXgKKA7oFlgiIB0wHagiaBqIEpAIoAgICxgGUAXwBfAGMAagBzAHwAQ4CLAJaAmACUgJGAj4CIgIOAvYB2AHAAaoBmAGIAXgBbAFiAVwBWgFcAWQBbgF6AYgBlgGiAaoBrgGwAa4BqgGmAaABmgGYAZoBoAGwAcoB9AHiAm4CtgLgAz4DWgTQA8AEwgYmCAAK/Av+DEIQuBG8E4gVGhb8E84QnA0GCkgJGgziDuAPxAwGCk4L0A4iEZAQCBCyDLgIGAgyDQgSjBbcGtQe6CEeIvAhgCPoJAYlyiSuI24huiLAIhYiMiI+IfAhhiMeJMQlwCWCI2QjxCNAI0IjGCToJBQkhiOGIvQhDiEQIO4bHhjIFcQUChVmFrIWTBXGFAwT+BLqE1wTdBJ+ErAQUA9CD6QOEg7YDNIJtAVKAqwAwgEKBTgJQg3KEH4THBGGDhAPsg+4EBoR6hA2ERQR0BFEEkoSAQABAAEAAQABAAEAAQA2AEAASABOAFAAUABMAEgAQgA8ADgANAAwAC4ALAAqACoAKAAoACYAJgAoACoALAAwADIANgA6ADwAQABGAE4AWgBuAIgAqgDSAP4ALAFUAXYBigGQAYwBegFiAWoBJgEKAfQA5gDiAOwAAgEgAUIBZgGGAagBzgH0ASICJgLUAZYBlAEkAqADuAWuBqIFkgR4A6wCPgIgAu4BsAGIAXoBgAGWAboB4AEIAiYCQAJmApoCjAKeAngCagJMAhgC9gHYAb4BpgGSAYIBdAFsAWoBbAF0AYIBlAGoAbwB0AHeAeYB7AHmAeAB1AHIAbwBsgGsAaoBsAG+AdoBAgJgAsoC2gKcBFIEPgWcBlAHmglqC3ANDg9yDx4SzBNWFrQYBBcwE2YPIAyCCfAJVgxCD5IQGA6kDHYOChHoE4oTBhL0DU4KeAgADTgSqhVcGAgcSB1+HV4egCBsI5YkXCVoJfQj0COcJBQkWCNUI94jcCQIJhwnXiYEJbolUiYAJc4lSCaOJn4lniT0IswhuCGAIPYbyhfuFdIVQBaOGJgY/BeqFgAV8BVCFoAT0BJ4FCATzhEeEAgR6BBMDYYIfgTYAagAFgFGBWIILgrcDNAQzhFkEOYPbBDUEAIR5BGEEnYSmhKAEnITAQABAAEAAQAaACQAMAA6AEQATABQAFAAUABMAEYAQAA6ADQAMgAuAC4ALAAsACwAKgAqACgAKAAqACwAMAA2ADoAQABEAEgATgBUAF4AbACAAJwAvgDoABQBQgFsAYwBogGqAaYBlAF6AVwBOgEcAQIB8gDuAPYADAEuAVQBfgGoAdIB+AEWAkICWgL6Aa4BcgG+AegCwARyBWAE2AL+AQQCIgIMAtgBoAGCAXwBiAGmAcwB+AEoAloCeAKeAgIDAgPiAsACvAKAAkYCDgLuAcwBsAGaAYoBgAF+AYABigGaAbIBzAHoARACKAIeAiICKgIoAh4CCgL2AeABzgHAAbwBvgHKAeQBCgJQAt4CSAOSBH4FGAZsCPgKugzoDjwRMhK0EqIUqhaOGNYXlhOCENIN4gocCeAJ1gsyDrQQVBC+D0IRHBNCFGQTWhD4DJIJEgnADXAQHhLME0oWlhhEGvgcViGQJfolTidqJygmhiXeJSgloCUEJlgmKiZ0J3Io3Cf8J/AnvCh4JyQocChQJ0QmACXsJGAjxiHGHwgbzhfYF7oXNhm6GVwakhtkGUAYshiUFmIUkBQYFbYUPhSCFEQUEBAiCwIHCgSmAtAA2AB2BKYFYgdSCloNpA+WENgRWhLoEkYTKBNIFPgUVBQUFRYVAQABAAEAFAAeACgANAA+AEgATgBQAFAATgBIAEIAPAABAAEAMAAuAC4ALAAsACwALAAsACwALAAuADIANgA8AEQASgBSAFgAXgBmAHAAgACWALIA1gAAAS4BXAGEAaYBvAHGAcABrgGSAXABTgEuARQBBAEAAQoBIgFGAXYBqgHgARICMgI8AjYCaAIwAsABygG+AZgC6gOaBHQDWgL6AQYCKAIEAsgBlgGAAYABkgG0AeABFgJUAp4CygIyA6oDNgS8BMIDOgOWAkoCHgL4AdIBtgGiAZYBkgGYAaQBugHWAfgBEAIqAl4CXgJAAlQCagJwApYCRgIeAgQC7gHWAcwBygHSAegBCAIqAl4CVAKuArQDXgXYCOIM0g5mEXQUchV+FrIXFBrmGXgW7hHeDkYM4gkaCXwKUg3sD+YSnBLSEjYT9BNWE94RDBDYC2YIvgnoC+YMKg4SEGgSpBdmG3odECGmIQgizCEGJNQkCiM4IuwiJCbmJh4ofChgKSoqqCksKvYpYCokKRgqBCqwKHAmBidyJj4kUCOSICQdNBwSGyIbHhz+G1gdZh06G4Ab5BnmFtIWvhbQFpYWbhb0FvgTLA50CogHPAVqAyABqAD8AXwDuAVqCP4JNAseDboRvhP4FKAU6BPEFNIVehU8FzAXAQABAAEAAQABACwANgBCAEoATgBQAFAATABGAEAAOgA0ADAAAQAsACwALgAuAC4ALgAwADAAMAA0ADgAPgBGAE4AVgBeAGYAbgB2AIQAlACsAMwA8gAeAU4BfAGmAcgB3gHoAd4BygGsAYgBZAFEASoBHAEcASgBRgFwAaoB6AEkAloCdgJEAiICkAIyAyYC+AEeArACTARGBYYDDgLoAUACLgICAsYBlgGCAYYBnAHAAe4BMgLKAqYEjgMeBKQFGgXMBdwDHAOSAlwCJAL6AdgBvgGuAagBsAHCAdwB/AEoAlQCagI4AjACWgKGAngCyAJSA3ADsAJOAiICCgLwAd4B5gHaAeoBBgIoAoQCAAPeAS4D3gVYCfQLvg7CEfwTaBZyGbAadBqUF3YUHBH6DeYKfAl8CXIK5gw4EEATKBUMFRAUUhPkEA4POg+cDB4JagiWCHAJCAtKD8wShBZaGEYZlBt0HOocjhy2HYoeIh3oHEoe5iBSIggkbCakKYYrUCtYLNArLCuCK/gr8Cv2KVIozieKJYYjSCLWIR4hACFGH0Afqh9gHqgfLB76HCwcsBlAGeYZAhkAGfgYXBiWF8wUghDkDCgJCAZiA0gBpAD8AFADlgQ4BqoG3AfOCuoO2A8CEaIRPhLYE7IU4hPqExwVAQABAAEAAQABACwAOABCAEoATgBQAE4ASgBEAD4ANgAyAC4ALAAsACwALgAwADAAMgAyADQANgA4AD4ARABMAFYAYABqAHIAfACGAJQAqADEAOgAFAFEAXYBqAHSAe4BCgJgAmIC7gHKAaQBgAFiAUwBQgFGAVoBfAGwAfABJgJIAq4CtgOCAg4C6gK4BPgDwgKwArIDLgVEBrYDKgLiAqQCMgIKAtABngGKAYwBogHIAfYBKgKGAhwDJAR2BF4EEARmBHQD4AKYAmoCLAL+AdwBxgG+AcYB2gH4ASICQgJOAmACYAIcAkYCxAI2A9wCXARaBZwECgNkAkgCIgIGAvAB5gHiAeoBAgImAkQCEALCAmYERga8CKQKIA2SD2IS1hVAGJAYzBY+FEYS8A/CDEYKvAkIC0QMWgzWDg4SEhQyFdATFBGwDm4NWgx0C4oKqgm4CCIJ/goWDmQRmhPOFAwWhhfCGDYZQhgGGSYaBBqQGr4bdh3MHk4gqCJgJrYqNC1CLvgsiC0sLTot5CxUK7IpOihoJn4lIiQaJNojfiQqI7oimiGmIUQhkB8QHoQcEBtYGz4c/BoEGy4akBmOGboXwBNQD0ILUAc0BLwBpAC4AFgB1gE2AwQEqAWUCDoKhgr4Cw4NLg0QD+gP9A6qDp4QAQABAAEAAQABAC4AOgBCAEoATgBOAEwASABCADwANAAwACwALAAsACwALgAwADQANgA4ADgAOgA+AEIASgBSAFwAZgByAHwAhgCSAKQAvADcAAYBOAFwAagB3AEKAhYCMAJQAkYCFgLwAcoBqAGMAXwBeAGEAZ4ByAH8ASwCVALOAmQD4gTAA3wC5APwBSYFpgPuA4wFnAcuBwYFegN8A2ACLAIeAuYBsAGUAZIBpgHIAfwBMAJOAnQCyAIqA0gDIATGBTQEHgOoAnACOgIAAuQB1gHYAewBCAIsAkYCWAJMAi4CTAJOAtIDEAU0BUoEDgagBQQE3gJgAlQCPgIYAv4B7gHmAe4BAgIiAioCPgJEBNwGTge8B4YJYAuIDnwR4hN2FmYVABP6EMwPag9qDAAKDAtsDRQPXg4EEXYSbhNeFPASUBEwEMQPLA5CDYQLrgl0CogLDA0WDhQPCBG8EoYTZhSMFcYVqhRCFeIVbha+FxQZyhrsG/AdWiBwI+4lFioyLrQuwi86L44u7CzCKn4pbCjyKKon6CbSJkwl5CVeJmok7CL6IxAjqCAeHsgcdBwAHYAeiB0cHdAb7BpiGfIW1hGkDDAJAAaWA8ABpADYAAoB0gAiAWwC7AOUBl4GNAdiCKwJoAl8ChoLPAucChoMAQABAAEAAQABADAAOgBEAEoATgBOAEoARgBAADoANAAuACwAKgAqACwAMAAyADYAOgA8AD4AQABCAEYATgBWAGAAbAB2AIAAjACcALAAzADyACIBXgGeAdwBEgJGAkwCSgJUAlwCPAIYAvYB2gHGAbwBwgHWAfQBFAIyAhYCLgKcAhQEagZEBboDhAOiBY4GzgVyBSQH4AlwCVoHUgWeA2ACNgI4AgICxAGgAZgBpAHCAe4BIAJMAogCkgKYAuACRAOUA6IDUgPWAmACJgIGAvIB7AH6ARQCMAJsAqoCtAJMAiADaAS2A0AFWAeEBvAGdgfABoYElgKIAmQCUAJIAiICAgL4AfwBDgIgAiwCQAKoA8wFNAaIBcIH5gqSDVQQyhP4FQoT9g88DqINFA46C8AK5gymD7wP3BBkE+gUvhW2FNwTphM8ElISMhF4DjAK+AoSC3YL+grsCgYMwA6GEGwQRhEyEkgS1hEQEl4SkBJiFEIWOBjkGSAc6B1wH5YhaCUkKrQuJjAmL+IrsCjqJdwk8iOWJFYjhCTeJVomIifoJ0wmMCb6JUwlFiJ2H/wdLh6aHq4gsh9uHgQdEBvGGSoXUhEkDMAJwgdSBvQCqgA4AawBrgFcAegA+gHOA+wDoATaBaAGXAZCByIHTgcICFAIAQABAAEAAQABAAEAPABEAEoATABMAEoARAA+ADgAMgAuACoAKgAqACwAMAA0ADgAPABAAEIARABGAEoAUABYAGIAbAB2AIIAjgCgALYA1gACATwBfgHGARICbAKMAp4CkgKSAoYCZgJCAiwCEAIEAgICDgIsAkICRgIIAtgBDAJcA+IEbgfqCAYHUAXWBhoJ+ghUCIQJnAyMDAAKjAeOBOoCVAJMAhgC3AGsAZwBogG8AeABCAIwAnICogK0ArwC4AIGAywD9gLGAlgCKAIUAgwCDAIcAiwCTAKeAlYDfgQsA+oDlgVKBRwHEghyCKIIvAdoBjAE1AIkAlICXAJUAjQCHAIWAhICGgIsAi4CCgIAAtQCPAMGBIwGsAg0C4QOnBFMEo4P1gxoC9wMRAzWCtYLrA5sEfoQHBFCE04W8BZ+FTYVChVWFLATnBF8DQgKLAouCtwKmAqAClYLvgzkDVgNsA5QD2YPjA+OD7YPmg+iEAgTNBbiGKoauhrAHPAfxCM0KFosNit0KqQn+iKoIPQeRh4CH/odGh/uHzQieCMSJqon1CiaKCAnhCToInQhNiGGIbIifCCuHTQcahzwGnoYLBN4D5gNQAryBVACqgB8AfoBCgIGAtwBcAGkAfYBXgJaA9IDtAN0BGYE2gRSBYAFAQABAAEAAQABAAEAAQBGAEoATABKAEgAQgA+ADYAMgAuACoAKgAqAC4AMgA2ADwAQABEAEgASgBKAE4AUgBYAGIAagB0AIAAjACeALgA3AAMAUoBlAGcAqwD1gQmAzYDZAN8A9wCsAKIAloCPAIwAiwCNAJUAmwCiAIIAtABhAIqBCgHwgm8C+4JeAhoCcILQAz6C6oNqA8cELAMjAi8BQ4EkAIsAigC8AG6AaABoAG0AdYB/AEqAoQC4gL8AlAD6gLUAhoDzgJ8Ak4CPAIsAiQCLgI2AkQCngLEA8IF3ga2BIQEWAbWB9QJnArQCloJYgjmBrAF1gN0AoYCwAKaAkQCMgIwAioCMgI0AjICIgLMAVIBwAH8AsgEMAfSCTIM8A6CDpAMDAoaCnwMiAt2C5gNlA/AEQoTxBN0FLQXLBjAFfgTwBPoEugRIhG8DrAMcAoyCj4LlAwKC6oKWgsIDNQLqgzEDO4MdA16DfQNvA7UDwISthWKFv4XmBrIHWwhYiX6KBwpQibyJFwiKh6wGjQZkBmOGsIZrBraG0AeZB4KIgoouCr+KhYpgCdyJZAkBiQ8JBwkKCGCH34e6h0iHHAZJhUaETwO+AkyBWQCagGuAQoC8AHkAfgBCgL0AaQBQAEYAUoBCAKAAoYCDAMmA9QDAQABAAEAAQA0ADoAQgBGAEoASgBKAEYAQgA8ADYAMAAsACoAKgAqAC4AMgA4AD4ARABIAEwATgBOAFAAVABYAGAAZgBwAHoAiACaALQA2gAMAU4BmAFYAlwCcgSoBbwFQAZ4BrQDNAPEAoYCZAJkAkYCegLQAj4DTAOiA04C/gICBTQIWAyWDs4MBAuYDDgOXA8cD+gQVBE2D/4MLgp0B6AE5gJ0AjgCBgLIAaYBoAGuAcwB9AEYAkoCjgK8AhID/gI2AyYDogJcAk4CZAJQAkACTAI+ApICYgOQBWwHagfqBboGeAgUC8YMpgwqDIYM0gqiCPYGvAQAAxgDMAPkAlYCQgJIAkYCQAI6AjICKAL6AXgBWgF+AooDeAU4B9YJ5AvcClwJigewB/4JWgw4DWQP3BG4E2oUhBayFkIZphkKF+gTVhKgEdYQ6g7aDfYMcAsIC+gK0AyWCy4LegtGC1wLrAsMDDYMrgxODbIOKBDUELgRUhPKFQQZ7BsoH+ghMiVgJuIkviIwIN4dIBnGFYYUYBWaF/oWzhfQGC4ZZBqWHsIkSik8LGIqECnmJy4nWCZOJqIkRiIQIqYhHiB4HhAajBVCEaIMfAjmBE4DogL4AQQCuAGKAYoBrAHcAQACCgL0AcQBmgFYAZwB6AH2AWoCJAAmACwAMgA4AD4ARABGAEgASABGAEQAQAA6ADYAMAAsACoAKgAsAC4ANAA6AEAARgBKAE4AUABSAFQAVABYAFwAYgBqAHIAgACSAKwA0AACAUIBjAHcAUICngRWBSoEngNWBWAFQgMcA/4CmAJwAm4CqgJ6A9IEogTUBBoDZgNEBWIIVgykDywPlA6uEDAR+BH+EYYSCBDODIIKcAhSBvIEDANKAkYCGALWAa4BogGsAcQB7AEcAjwCXgKWAgADdgNqAwIDuAJYAmYCtgKIAk4CWgI+AoACMAP0AzIGrgg2CLgIegtADhAPgA6uD4AORgtwB9wEKANwAkACeAJaAnYCZAJKAkACnALMApgClAKoAmICgAGWAagC7gOmBYwHRAh+B9QFeAUUBSgHwgqCDqQQrBIuFJoVaBesGNwZphp8GNYVehMWExQT1A8ODmgN+gycDBILwgueDKoLvAvUC1oMSAxwDMAMSA3+DcIPtBGgE4gUHhaKGJQbiB74H/AhHiOsImYhZh4QG4oYfhUcEgIRXBJyEzgTehPSFIwULBdSG+wg3CbaKcAoZig4KGInECeqJhgldiTqJIQk7iIoH8wYshRMEZwNNgm+BYIEKgMIAvgBigFKATYBPgFaAX4BqAHSAfIBBgIKAgIC5gHEAagBLAAuADIANgA8AEAARABGAEYARgBEAEAAPAA4ADQAMAAsACoAKgAsADAANAA6AEIASABOAFIAVABWAFYAVgBYAFoAXgBiAGoAdgCGAKAAwgDwACoBbgG2AQoCdAKiAroC4AIcA0gDGgPOA64DmgNuA64D4gNCBZIG1AY6BxwFmgRcBhIJYAysEFQSNhLcExYUYhVsFRQTWBBuDT4K2AY0BN4CXAIcAlQCKALkAbgBpgGqAcAB4AEUAj4CfgKsAuACVgNmA+YCAAP6ArgCxAKIAmICRgIsAsIBYAJ6A/AFpAjWCTAL7A3CEKoRLhGeD/gLIgkCBgYDOgJYAhoCcAKCAnoCNgJqAqIClgLAAzQEVARwBL4DNgJsAcABXANQBboEKAV4BLQDxgNoBNgFygeAC0QNWg+qEQIU9ha8GYoaWBrQFxIVTBR2FdQU8hEgEYoQGg+gDF4MwAxuDXwMIA3ODUQOeA2cDR4O3A1EDiYPOhG8E7IVehg6G0oesCEOId4fJCACH5Ad/hoWF1oU9hLoDyQOiA/sD/YOWA8+EOARNBWcGVQeTiR0JWYkjCN0IxAj/iIeI2wjWiQOJogljCPaHDgXoBK8DsALogieBpQE8AH+AeYBagEgAQAB+gAGARgBMAFKAWYBhAGkAcQB5AH+AQoCMgA0ADYAOgA8AEAAQgBCAEIAQgBAADwAOgA2ADIALgAsACoAKgAsADAANgA8AEIASgBQAFQAVgBYAFgAWABYAFgAWgBcAGIAbAB8AJIAsADYAAoBRAGEAcIB/gEwAkgCfgKiApQC1AKOA4oFEAXUBEoGOgesCJwJYArqCWQHyAdeCNAJIg2aESoVoBS+FEoWkhjCF64UjBHYDcYKNgeyBBIDdgKmAn4CNALwAcQBrgGuAbwB2AH6ATACdgKWAqoC2gIoA6oDJASoA9wC6AKSAuICngIOAuYB4AIMBIAFOAi4CnYN5hDGElwRpg+UDJwJkgbcAzwCkAKAAgoCDgKqAmIC0AHCAgQEjAO8BAoF9ARIBQwEmgK4AYgBlAI4AygDXAOyAsACAgO4BP4HtgqMCxQN5g3ED1gS+hXyGdIazhhsFowVrBYqGAYXLhXKFOgSHA8aDVQOXg5CD0APiA7EDnQPdg+ID/YOpg/yEKoRdhLOEs4UwBcuG0wffCBEHqQbyhvsGugX3BYSFBoR/hACD7oMvgyoDMYLogzsDmYRIhT8FjgbUiCIIHgfrB0QHqQdOB4yHWYeTCCgIFYg4h+GGmIVhhEqDqQLMAlUBmYDRAH+AcwBUAEGAeAA1ADUANwA6AD4AAgBGgEuAUYBYgGCAaYBNgA4ADgAOgA8AD4APgA+AD4APAA6ADgANgAyADAALgAsACwALAAuADAANgA8AEQATABSAFYAWgBaAFoAWABYAFYAVgBYAFwAZgByAIYAoADAAOoAGAFMAX4BsAHcAf4BIgI2AkICVgKYAvgCOAPABPQG4gfIBx4IeAmMCUoJKgkECpQLHA0yEG4SlBH8EbAUCBhCGNgUkhGEDnoLEAj+BM4DQgTgA4wCOgL+AdIBuAG0Ab4B1AHyARICOAJeAogC3ALKA84FKgYKBcgD0APcAvAD2AIYAzQCcgJYA7wFDglmDD4QFBI6EFINFAx2CRgHUgR6AiQCZALmAiYCIgJCA/4C1gKsA3IE4gToBFQEMARmBMID2gL2AeQBKALsAgQDXgJaAqoCPAMWBcAHlgusDqYPtA8eEYoTAhZCGc4a9BlYGN4XbBlMGlYYMhe0FaISCA+KDdwO0g7WDvoOxA4GD4QQAhEcERIRXhLoE7AUVhWoE5YUsBa0GYwcyBwUGfoXTBdSF/gUgBLQEDwPeg6yDgQNxAowClYKuAuEDUIPlBH+Ey4ZdBvsGVQaaBm4GNAYMBoiGAgZ2Bq0GewauhwEGnYVVhEiDrALlgjaBfID9AEMAqoBNgHyAM4AvgC6ALwAwgDIANIA3ADoAPgACgEiAT4BOgA6ADgAOAA4AAEAOAA4ADgANgA0ADIAMgAwAC4ALAAsACwALAAuADIANgA8AEQATABSAFgAWgBcAFwAWgBYAFYAVABWAFoAYABsAHwAkgCsAMwA8AAYAUABaAGMAawBygHmAQACGgJIAoQCtAKkA7IDVgRWBPIE3gX0BRgGJAaKB5QJZgpCDLoNTg3kDUARNBR+FaQT/hBWDugLbAlkBy4GhgR0A5YCQgIQAuQBygHAAcYB1gHwARACMgJSAp4C6gLWA6wEogSSBWoF6gTQA5QEeAN6AyoCogLkBPYGfgliDLwPZA8kDegJSghWBjIEvgLaAmYDhgTUBL4DggIQBOYEdgTWBMgEggTQBCAFtAWsBWwE3gIaAh4CYALKAiwCHgJsAtQC+gMcBSgHNgo0Du4PSBDYESYVRBiKG5Ad+hzIG0IaDBqUGEQWjBTAErYQmA7IDCQNmA3EDcoNUA4oDw4QmBHqEu4TQBW8FswWRBbOFGwVhBYiGMYZMBrMFYQTBBPoEwAU7BA4DtgMIAwcDDYM+gq6CBgJngoGDKYNHg8uEuIWnhcwFcYW0hVMFEIVIhY0FNIUnhYaFZAXVhigFpAT6g8YDYIKVgdCBMwC5AEAAoABHAHgAMAAsgCsAKwArgCyALYAvADCAMwA2ADoAPwAOgA4ADYANgA0AAEANAAyADIAMAAuAC4ALAAsACwAKgAqACoALAAuADIANgA8AEQATABSAFgAXABeAFwAWgBYAFYAVABWAFgAXgBoAHYAiACeALgA1ADyABABLgFKAWYBgAGcAbwB3gEOAjQCRAJ0AlgCtAKiAtoCqgM+Ay4DoATMBuAGNgcoCHIJfAmCCiYN7g90ETwQRA6kC8AJnggQBygFwgPmAooCRAIoAgAC5AHYAdgB4gH2ARICNAJcArgC3gIOAyoDiAPKA1gEJAZ0BmwF1AQyA7IDTgTYBEgImgv2DQQQgg7IC3AITAXEAx4E6gRSBWIG7gZeBzgFPAWOBa4GwAUaBjIG3gZ4B0YI+AdyBroEzAIOAjoCRAJWAjICMgKEAiQDPgQGBiQIMgvqDvQQnBHOEpQVcBisHEwg7h/aHYobDhn4FYwT0BHiD0IOOg2YDHAMnAzMDUYOrA5mD0QRchN2FeAWCBg6FhgUaBP2FHwWhhbqFZgX/BjiFCwReA8wENYRlBHaDvALEgo2CYwJFAoCCJQISAm0CeQKag28EW4T0hOoEW4T6BMIERoS9BF2EOQRZBOoERwU7BNsErYPUAwSCoYHUAVCA0IB/AHUAVYBAgHSALgAqgCmAKQApgCmAKgArACwALQAvADGANQAOAA2ADQAMgAwADAAAQAuACwALAAqACoAKgAqACoAKgAqACoALAAuADAANgA8AEQATABSAFgAXABeAF4AXABaAFYAVgBWAFoAYABqAHYAhgCYAK4AxADcAPQACgEgATYBTAFkAX4BngHCAeoBDAIkAiwCPgJAAjQCUAJEAjYCIAOeA94DoARmBRwGmgYQCBgKXAyEDX4MegpMCP4FCgVABHQD0gJuAmgCXAJAAiQCCgL8AfYB+AEIAiICPgJaAoACngKwAuYCSgPYA7wE9gZmCIAHZgYOBYgGagaMBrIJNAyUDlAPKA38Cb4GYAS4BPQGFgdoB3YI7AcUCeQHzAfuBmQIfAgQCH4I3AhICHQHqgYwBaIDagIUAjgCQAJGAioCgAJGA/4DQgUeBywJugz2EFYTLBQyFRoX/hocHoQfXB4eHJgaNhemExQRgA/0DWYN7AzUDIQMmAz8DFANyg0uDwQSCBVgF/AYSBeyE9YQJhAeEoATvhN+E7IVoBe8FJIQ7A26DDwOChA6ELQNEgsiCbIHTAeoBgoHMgeIB+YI3gyQD+gPMhGuDuwP/A9SDrAOYg4cDcIO5g+YDtYQnBBmDtoMPgoWB1AFXgNeAaQBBgKSASwB6gDEALAApgCiAKIAogCiAKIApACmAKoArgC0ALwANgA0ADAALgAuACwAKgABAAEAKAAmACYAJgAmACgAKAAqACoALAAuADAANAA6AEIASgBQAFYAWgBcAF4AXABaAFgAWABYAFwAZABuAHoAigCcALAAxgDaAO4AAAESASIBMgFEAVoBdAGSAbYB3AEAAhwCLgIuAgICyAGYAboB+AE2AoYC2AJQAxoEMAVQBvgH8AqMC0QJTAfiBVgEtAMmA64CcAIyAjQCWAJUAkwCNgIqAiYCHgImAjgCTAJmAooCwgLKAiIDjgO4BMgGCAlaCoIJ2Ad2BywJ6AgICRYM9g2wDt4M8glAB3wFlgXmBWwHiAfsB+gI7AisCXYJHAr+CPAIHgr8CZwJQAk4CXAIVAf4BWQEMgImAkICQgJOAj4CqAJ0A9gE7AZiCGYKLA3+EOwUVBdkGMwZOhxuHlYevBs0GYAY7hXAEjIQ3g4GDs4ODg4GDiINIA0ADRwOdg4eD+oQkBNuFg4WihO4EPINVA04D4wP3g/MELwS5BPSEhYPyAuWCkgL0AxiDugM/An4Bz4HXAZwBf4FfgUyBnIIKgwCDOYNeg4EDOAMDAw2CyoMOAyYCrgLjAykC74Nag30CgwJ/AjwBXQDLgJGAQYCygFUAQYB1AC6AKwApACiAKAAoACgAKAAogCiAKQApgCqAK4ANAAwADAALgAsACoAKgAoAAEAJgAkACQAJgAmACYAKAAoACoAKgAsADAANAA6AEAASABOAFQAWgBcAFwAXABaAFoAWgBcAGAAagB0AIQAlgCqAMAA1gDsAAABEgEgAS4BOgFIAVgBagGAAZ4BwgHqAQ4CKgIoAvoBsgFwAX4B4gEiAoQCwALyAigEtgXIB04JBgxcC2AIogU0BcYESgRiAw4D9AJIAhwCFAJgAmoCXgJaAlACSAJGAlACYgJ2AqwC/AI6A+4DYgW0BtoHKgo0DPYKCAoqCgIL4AqGC3gONg+8DPgJ6AeQB+wHzghiCHAJYgm0CXYKQAoeCmoKZAukCkAK8gpiC7wK7gocC8oJGgdUBI4CAAJKAkwCZAJSAiwC0gIiBDQFqgdqCmgLOg8gEwgXOho8HKAcvB7AHmIcShkIF1IWthNQEawPCA/wDoAPFA7SDUwN0A2uDcoNSA8uEDwRgBN4FAASPBDCDV4LwAroDNQLvgsADYIPihC4DsINAAsACTQJfgl+C8oJFgdwBXAFHAeCBaQELAS4BMgGQAluCZIMfguYCc4KLAmgCEoJ/ggYCOoIaAliCngMIAsWCM4GUAY2BIoBHAHwAe4BeAEgAeYAxACwAKgAogCgAKAAoACgAKAAoACgAKIAogCkAKgAMgAwAC4ALgAsACwAKgAoACYAJgAkACQAJAAmACYAKAAqACoAKgAsAC4AMgA4AD4ARABMAFIAVgBaAFoAWgBaAFoAXABgAGYAcACAAJIAqADCAN4A+gAUASwBQAFSAV4BagFyAX4BigGaAbIB0gH0ARICJAISAtQBegFuAaoBNAI2A3YDpAPEBNIERgY2CAAKjAukCjAIoAY4B+AF5ARgBK4DXAPSAkgCCgJGAnoCCAO4AlgCXAJkAmQCdgKKAqgCTAMuBEgF1AYCCNwJwAvADTQN8gymDBwNJA3GDXgPqg38CjoJ4gnyCrQL7AuqCo4LhAsMDKgMXAw0DOoLPA2iDKoLQAykDIwMIgzSCjwJdAZiA9wBIAJaAlwCdgJwAsAC3AKiBOwGiAgaCxgOrhCOFNIY1hz2HlQfrCBuH2ocKhnKFsgUxBLMEe4QUhAyEEoPAg6KDVANXA6qDkAOHg92EegSxBIsEfIO+gxkCyoJVghqChIJ9AeyCWQLbg60C2YKqAhQBiAGvgZqCOYIHgb4A7IE1AboBpwE3gNqAwoEBAYWB4oKkgmgB0AI/AbgBs4GzgaUBvgGlAeaB2wItAfyBX4EEAS8AjYB3gH+AZYBNgH2AM4AtgCqAKQAogCgAKAAoACgAKAAoACgAKAAogCiAKQAMgAyADIAMgAwADAALgAsACoAKAABAAEAJgAmACgAKAAqACoALAAsAC4AMgA2ADwAQgBIAE4AUgBWAFgAWABaAFoAXgBkAG4AegCOAKYAwgDmAAoBMAFWAXYBkgGoAbgBxAHMAdIB2gHiAfIBCAIUAigCGALQAdIB+AG6AtgCRAOWBeAFSAbwB4oHAggqCeAKXAx+DMoKLAmsCHwHjge6BYAE8APEA0oDdAJwAgwDpgMQAzACPgJQAmQCegKMAoQCjALsAiYE0AVGBlgIngpiDeQOoA7WDeAOuA8KEDQPbAwCC2ILtg34DjYPlg4sDRIOwA4kD4QPTg9+DwIOIA7QDfoMDA2KDbAMHgtMCAoGYARMAtwBTAJkAnQCigKGAh4D7APeBboHOgmQC1QODhMWFjoZPB0wIPogViGwHmwbbhjsFBgT2BFGEboQhBD0Di4OdA6WDrYN5A4oD3YPkg82EV4RjA/GDegMvgn4COgGGAZOCLoGOgXaBooJHAygCiwITAYmBRoELgRUBXIGvAV6A0QD2AUaCEoHxAWABDoDlAO0BRAIlgaUBcYFUgVOBaQEKgUsBcgFYAZqBQQFvgPoA04DrgIkAvIBBAKoAUgBBAHYALwArgCmAKIAoACgAKAAoACgAKAAoACgAKAAogCiAKQANgA2ADgAOgA4ADgANAAyAC4AKgAoAAEAKAAoACgAKgAqACoALAAsAC4AMAA0ADgAPgBEAEoATgBSAFQAVgBYAFoAYABoAHYAiACgAMAA6AAWAUoBgAG0AeABAAIUAiYCMAIqAjICKgIaAhoCHgIiAkIC/gE0AvwCKANwBKwFIAbSB/oIVgmIC6QLoAvuCgwNRg+mD7INZgyuCogL0ArgB0QH6AUqBj4F3gMYA+gDJARQA64COgIaAjACmAIaA5IC0AKsAtgCRANoBOYFgggOCxwMPA1WDSAOBA9MEDQPYg5oDbAOMBAoEhoSmBBUEBYRMBFaETQRGhFIEegPqA6EDtANLA2wDNQKJAgEBqgDmgLgARgCbAJkAnwCoAKMAsYC+gRuB5AIsAmCC3QODBLiFUIY5Bq0Hv4eCh+cHfQZ8hbMFO4SChJmEWoQMg/IDnwOOA9wD3oOtg60D4YQ8g8KD1AOaAwOC5wJFgfcBlgFVAW8BrYElgMkBmIIUAk8ChwIygW4AzYDEAMUA2QDCAQuA4YCAgSYBkQHNgYQBGQC1AJOBOQFoAQABLADwAPSA1IDbAQkBJoEwAQkBHADTgKGArID1AIMAgICsgFWARAB4ADEALIAqACkAKIAoACgAKAAoACgAKAAoACgAKIAogCkAKgAPABAAEQARgBGAEQAQAA6ADQAMAAsAAEAAQAqACoAKgAsACwALAAsAC4AMAAyADYAPABAAEYASgBOAFAAVABWAFwAZABwAIIAmgC6AOYAHAFcAaIB8AE+AkICPgJgApICXAIeAgwCCgLgATgCqAGwATACXAKEA54FPAWCBZAHbgnuCp4M/gwyD6wPSg/4DTIP7hH6ERgRBg+CDVIPmg1wC+YK+AhuCSQIOAfABEAF7gVkBYYEFAM2AhACuAJmBGQDvAM8AwID0gMsBHQEIgYACEAJDgoAC5QMvg5UEZYRQhFyEPQROBOeFOQUPBO2EpoTxhM4FIQTNhLsEBQQlBAMD6ANbAtyCuoHSAXgA6QDIgICAjoCZAJuAoQCrAKYAvoCPARiBpYHPAmSC/4NkhDmEp4UChhMHOIbBBtIGs4YhBdOFS4TjBGeELgQXg9aD6wPyA/aD2YPIA9mEOgQKBEKD54NNAyICmwHhgUUBSgEPAQIBRYDngI4BDYFZAcWCBQHiAWwA5oCugI0Au4BTgLQAZ4BrgIWBHIERgVoAwYCEgJWA5oDEAPkAkoCbgJgAtQCVgOOAlgD3gL+AkYC/gE8AggDrgIGAqwBWgEaAeoAygC2AKoApACiAKAAoACgAKAAoACgAKAAoACiAKIApACoAK4A",Fr={origin:Ph,width:Hh,height:Oh,data:Nh},Au=()=>0,{origin:[Dr,xr],width:gi,height:qi}=Fr,Wh=Uint8Array.from(atob(Fr.data),i=>i.charCodeAt(0)),Kh=new DataView(Wh.buffer),Vi=new Float32Array(gi*qi),vr=new Uint8Array(gi*qi);for(let i=0;i<Vi.length;i++){const e=Kh.getInt16(i*2,!0),t=(e>>1)/10;vr[i]=e&1,Vi[i]=2.4*t/(1+t/640)}const yr=Vi.reduce((i,e)=>Math.max(i,e),0),er=(i,e)=>i<0?0:i>=e?e-1:i,Tr=(i,e)=>er(e-xr,qi)*gi+er(i-Dr,gi),ou=(i,e)=>vr[Tr(i,e)]===1;function GA(i,e){const t=i/100,n=e/100,A=Math.floor(t),o=Math.floor(n),r=t-A,s=n-o,a=h=>[(1-h)**3/6,(3*h**3-6*h**2+4)/6,(-3*h**3+3*h**2+3*h+1)/6,h**3/6],g=a(r),c=a(s);let u=0;for(let h=0;h<4;h++)for(let f=0;f<4;f++)u+=g[f]*c[h]*Vi[Tr(A+f-1,o+h-1)];return u}const bn=25,YA=gi*4+1,Qr=qi*4+1,xA=new Float32Array(YA*Qr).fill(NaN);function ei(i,e){const t=i-(Dr*4-2),n=e-(xr*4-2);if(t<0||n<0||t>=YA||n>=Qr)return GA(i*bn,e*bn);const A=n*YA+t;return Number.isNaN(xA[A])&&(xA[A]=GA(i*bn,e*bn)),xA[A]}const Ln=(i,e)=>{const t=i/bn,n=e/bn,A=Math.floor(t),o=Math.floor(n),r=t-A,s=n-o;if(!r&&!s)return ei(A,o);const a=ei(A+1,o),g=ei(A,o+1);return r+s<=1?ei(A,o)*(1-r-s)+a*r+g*s:ei(A+1,o+1)*(r+s-1)+a*(1-s)+g*(1-r)},ru=(i,e)=>{let t=0;for(let n=-2;n<=2;n++)for(let A=-2;A<=2;A++)t+=GA(i+A*350,e+n*350)*(3-Math.abs(A))*(3-Math.abs(n));return t/81};function su(i,e){return Math.hypot(Ln(i+50,e)-Ln(i-50,e),Ln(i,e+50)-Ln(i,e-50))/100}const ti=[1060,1560,2140];function au(i,e,t=1){const n=Math.hypot(ti[0],ti[2]),A=ti[1]/n,o=Ln(i,e)+t;for(let r=10;o+r*A<yr;r+=10)if(Ln(i+ti[0]/n*r,e+ti[2]/n*r)>o+r*A)return!0;return!1}function gu(i,e,t,n=yr){if(e.y>=0)return null;const A=Math.hypot(e.x,e.z),o=Math.min(6/(A||1),20/-e.y),r=u=>i.y+e.y*u-t(i.x+e.x*u,i.z+e.z*u);let s=(n+1-i.y)/e.y;const a=(-1-i.y)/e.y;for(;s<a&&r(s)>0;)s+=o;let g=s-o,c=s;for(let u=0;u<24;u++){const h=(g+c)/2;r(h)>0?g=h:c=h}return{x:i.x+e.x*c,y:i.y+e.y*c,z:i.z+e.z*c}}export{qh as A,Ot as B,Ye as C,kh as D,dr as E,Et as F,yi as G,eu as H,zh as I,tn as J,Gs as K,bn as L,bt as M,Rt as N,lt as O,Xi as P,nu as R,vt as S,R as V,iu as W,$h as a,ou as b,Jh as c,su as d,Zh as e,jh as f,HA as g,hr as h,pr as i,Cr as j,li as k,ti as l,qe as m,au as n,Ar as o,Lt as p,Au as q,Er as r,Ln as s,Re as t,gu as u,Xh as v,ru as w,cr as x,tu as y,Vh as z};
