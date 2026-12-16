// worldgen.worker.js — adaptador do laboratório Viniverso + threejs-worldgen (625146fb58354c77fe884b4553c6bb0583c331ad 2026-12-14T12:32:04-07:00).
// Licença da biblioteca em vendor/licencas/worldgen.LICENSE.txt. Gerado por ferramentas/empacotar.mjs; não editar à mão.
function re(s,t,e=0){let n=Math.imul(s|0,668265261)^Math.imul(t|0,374761393)^Math.imul(e|0,2654435761);return n=Math.imul(n^n>>>15,2246822507),n=Math.imul(n^n>>>13,3266489909),(n^n>>>16)>>>0}function Qt(s){return()=>{s=s+1831565813|0;let t=Math.imul(s^s>>>15,1|s);return t=t+Math.imul(t^t>>>7,61|t)^t,((t^t>>>14)>>>0)/4294967296}}/**
 * @license
 * Copyright 2010-2024 Three.js Authors
 * SPDX-License-Identifier: MIT
 */var qi=0,Yi=1,Zi=2,Ji=3,$i=4,Ki=5,Qi=6,ji=7;var bs=300;var ts=1e3,Tn=1001,es=1002;var _r=1006;var yr=1008;var vr=1009;var Mr=1015;var br=1023;var Fn=2300,fi=2301,ni=2302,ns=2400,is=2401,ss=2402;var Ss="",ee="srgb",ws="srgb-linear",As="linear",di="srgb";var rs=35044;var En=2e3,as=2001,mn=class{addEventListener(t,e){this._listeners===void 0&&(this._listeners={});let n=this._listeners;n[t]===void 0&&(n[t]=[]),n[t].indexOf(e)===-1&&n[t].push(e)}hasEventListener(t,e){if(this._listeners===void 0)return!1;let n=this._listeners;return n[t]!==void 0&&n[t].indexOf(e)!==-1}removeEventListener(t,e){if(this._listeners===void 0)return;let i=this._listeners[t];if(i!==void 0){let r=i.indexOf(e);r!==-1&&i.splice(r,1)}}dispatchEvent(t){if(this._listeners===void 0)return;let n=this._listeners[t.type];if(n!==void 0){t.target=this;let i=n.slice(0);for(let r=0,o=i.length;r<o;r++)i[r].call(this,t);t.target=null}}},It=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"];var $c=Math.PI/180,Kc=180/Math.PI;function zn(){let s=Math.random()*4294967295|0,t=Math.random()*4294967295|0,e=Math.random()*4294967295|0,n=Math.random()*4294967295|0;return(It[s&255]+It[s>>8&255]+It[s>>16&255]+It[s>>24&255]+"-"+It[t&255]+It[t>>8&255]+"-"+It[t>>16&15|64]+It[t>>24&255]+"-"+It[e&63|128]+It[e>>8&255]+"-"+It[e>>16&255]+It[e>>24&255]+It[n&255]+It[n>>8&255]+It[n>>16&255]+It[n>>24&255]).toLowerCase()}function zt(s,t,e){return Math.max(t,Math.min(e,s))}function Sr(s,t){return(s%t+t)%t}function ii(s,t,e){return(1-e)*s+e*t}function hn(s,t){switch(t.constructor){case Float32Array:return s;case Uint32Array:return s/4294967295;case Uint16Array:return s/65535;case Uint8Array:return s/255;case Int32Array:return Math.max(s/2147483647,-1);case Int16Array:return Math.max(s/32767,-1);case Int8Array:return Math.max(s/127,-1);default:throw new Error("Invalid component type.")}}function kt(s,t){switch(t.constructor){case Float32Array:return s;case Uint32Array:return Math.round(s*4294967295);case Uint16Array:return Math.round(s*65535);case Uint8Array:return Math.round(s*255);case Int32Array:return Math.round(s*2147483647);case Int16Array:return Math.round(s*32767);case Int8Array:return Math.round(s*127);default:throw new Error("Invalid component type.")}}var Vt=class s{constructor(t=0,e=0){s.prototype.isVector2=!0,this.x=t,this.y=e}get width(){return this.x}set width(t){this.x=t}get height(){return this.y}set height(t){this.y=t}set(t,e){return this.x=t,this.y=e,this}setScalar(t){return this.x=t,this.y=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;default:throw new Error("index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;default:throw new Error("index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y)}copy(t){return this.x=t.x,this.y=t.y,this}add(t){return this.x+=t.x,this.y+=t.y,this}addScalar(t){return this.x+=t,this.y+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this}subScalar(t){return this.x-=t,this.y-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this}multiply(t){return this.x*=t.x,this.y*=t.y,this}multiplyScalar(t){return this.x*=t,this.y*=t,this}divide(t){return this.x/=t.x,this.y/=t.y,this}divideScalar(t){return this.multiplyScalar(1/t)}applyMatrix3(t){let e=this.x,n=this.y,i=t.elements;return this.x=i[0]*e+i[3]*n+i[6],this.y=i[1]*e+i[4]*n+i[7],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this}clamp(t,e){return this.x=Math.max(t.x,Math.min(e.x,this.x)),this.y=Math.max(t.y,Math.min(e.y,this.y)),this}clampScalar(t,e){return this.x=Math.max(t,Math.min(e,this.x)),this.y=Math.max(t,Math.min(e,this.y)),this}clampLength(t,e){let n=this.length();return this.divideScalar(n||1).multiplyScalar(Math.max(t,Math.min(e,n)))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(t){return this.x*t.x+this.y*t.y}cross(t){return this.x*t.y-this.y*t.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(t){let e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;let n=this.dot(t)/e;return Math.acos(zt(n,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){let e=this.x-t.x,n=this.y-t.y;return e*e+n*n}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this}equals(t){return t.x===this.x&&t.y===this.y}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this}rotateAround(t,e){let n=Math.cos(e),i=Math.sin(e),r=this.x-t.x,o=this.y-t.y;return this.x=r*n-o*i+t.x,this.y=r*i+o*n+t.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}},tt=class s{constructor(t,e,n,i,r,o,a,c,l){s.prototype.isMatrix3=!0,this.elements=[1,0,0,0,1,0,0,0,1],t!==void 0&&this.set(t,e,n,i,r,o,a,c,l)}set(t,e,n,i,r,o,a,c,l){let h=this.elements;return h[0]=t,h[1]=i,h[2]=a,h[3]=e,h[4]=r,h[5]=c,h[6]=n,h[7]=o,h[8]=l,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(t){let e=this.elements,n=t.elements;return e[0]=n[0],e[1]=n[1],e[2]=n[2],e[3]=n[3],e[4]=n[4],e[5]=n[5],e[6]=n[6],e[7]=n[7],e[8]=n[8],this}extractBasis(t,e,n){return t.setFromMatrix3Column(this,0),e.setFromMatrix3Column(this,1),n.setFromMatrix3Column(this,2),this}setFromMatrix4(t){let e=t.elements;return this.set(e[0],e[4],e[8],e[1],e[5],e[9],e[2],e[6],e[10]),this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){let n=t.elements,i=e.elements,r=this.elements,o=n[0],a=n[3],c=n[6],l=n[1],h=n[4],u=n[7],f=n[2],d=n[5],p=n[8],m=i[0],g=i[3],x=i[6],_=i[1],y=i[4],w=i[7],v=i[2],b=i[5],M=i[8];return r[0]=o*m+a*_+c*v,r[3]=o*g+a*y+c*b,r[6]=o*x+a*w+c*M,r[1]=l*m+h*_+u*v,r[4]=l*g+h*y+u*b,r[7]=l*x+h*w+u*M,r[2]=f*m+d*_+p*v,r[5]=f*g+d*y+p*b,r[8]=f*x+d*w+p*M,this}multiplyScalar(t){let e=this.elements;return e[0]*=t,e[3]*=t,e[6]*=t,e[1]*=t,e[4]*=t,e[7]*=t,e[2]*=t,e[5]*=t,e[8]*=t,this}determinant(){let t=this.elements,e=t[0],n=t[1],i=t[2],r=t[3],o=t[4],a=t[5],c=t[6],l=t[7],h=t[8];return e*o*h-e*a*l-n*r*h+n*a*c+i*r*l-i*o*c}invert(){let t=this.elements,e=t[0],n=t[1],i=t[2],r=t[3],o=t[4],a=t[5],c=t[6],l=t[7],h=t[8],u=h*o-a*l,f=a*c-h*r,d=l*r-o*c,p=e*u+n*f+i*d;if(p===0)return this.set(0,0,0,0,0,0,0,0,0);let m=1/p;return t[0]=u*m,t[1]=(i*l-h*n)*m,t[2]=(a*n-i*o)*m,t[3]=f*m,t[4]=(h*e-i*c)*m,t[5]=(i*r-a*e)*m,t[6]=d*m,t[7]=(n*c-l*e)*m,t[8]=(o*e-n*r)*m,this}transpose(){let t,e=this.elements;return t=e[1],e[1]=e[3],e[3]=t,t=e[2],e[2]=e[6],e[6]=t,t=e[5],e[5]=e[7],e[7]=t,this}getNormalMatrix(t){return this.setFromMatrix4(t).invert().transpose()}transposeIntoArray(t){let e=this.elements;return t[0]=e[0],t[1]=e[3],t[2]=e[6],t[3]=e[1],t[4]=e[4],t[5]=e[7],t[6]=e[2],t[7]=e[5],t[8]=e[8],this}setUvTransform(t,e,n,i,r,o,a){let c=Math.cos(r),l=Math.sin(r);return this.set(n*c,n*l,-n*(c*o+l*a)+o+t,-i*l,i*c,-i*(-l*o+c*a)+a+e,0,0,1),this}scale(t,e){return this.premultiply(si.makeScale(t,e)),this}rotate(t){return this.premultiply(si.makeRotation(-t)),this}translate(t,e){return this.premultiply(si.makeTranslation(t,e)),this}makeTranslation(t,e){return t.isVector2?this.set(1,0,t.x,0,1,t.y,0,0,1):this.set(1,0,t,0,1,e,0,0,1),this}makeRotation(t){let e=Math.cos(t),n=Math.sin(t);return this.set(e,-n,0,n,e,0,0,0,1),this}makeScale(t,e){return this.set(t,0,0,0,e,0,0,0,1),this}equals(t){let e=this.elements,n=t.elements;for(let i=0;i<9;i++)if(e[i]!==n[i])return!1;return!0}fromArray(t,e=0){for(let n=0;n<9;n++)this.elements[n]=t[n+e];return this}toArray(t=[],e=0){let n=this.elements;return t[e]=n[0],t[e+1]=n[1],t[e+2]=n[2],t[e+3]=n[3],t[e+4]=n[4],t[e+5]=n[5],t[e+6]=n[6],t[e+7]=n[7],t[e+8]=n[8],t}clone(){return new this.constructor().fromArray(this.elements)}},si=new tt;function wr(s){for(let t=s.length-1;t>=0;--t)if(s[t]>=65535)return!0;return!1}function os(s){return document.createElementNS("http://www.w3.org/1999/xhtml",s)}var Jt={enabled:!0,workingColorSpace:ws,spaces:{},convert:function(s,t,e){return this.enabled===!1||t===e||!t||!e||(this.spaces[t].transfer===di&&(s.r=pe(s.r),s.g=pe(s.g),s.b=pe(s.b)),this.spaces[t].primaries!==this.spaces[e].primaries&&(s.applyMatrix3(this.spaces[t].toXYZ),s.applyMatrix3(this.spaces[e].fromXYZ)),this.spaces[e].transfer===di&&(s.r=on(s.r),s.g=on(s.g),s.b=on(s.b))),s},fromWorkingColorSpace:function(s,t){return this.convert(s,this.workingColorSpace,t)},toWorkingColorSpace:function(s,t){return this.convert(s,t,this.workingColorSpace)},getPrimaries:function(s){return this.spaces[s].primaries},getTransfer:function(s){return s===Ss?As:this.spaces[s].transfer},getLuminanceCoefficients:function(s,t=this.workingColorSpace){return s.fromArray(this.spaces[t].luminanceCoefficients)},define:function(s){Object.assign(this.spaces,s)},_getMatrix:function(s,t,e){return s.copy(this.spaces[t].toXYZ).multiply(this.spaces[e].fromXYZ)},_getDrawingBufferColorSpace:function(s){return this.spaces[s].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(s=this.workingColorSpace){return this.spaces[s].workingColorSpaceConfig.unpackColorSpace}};function pe(s){return s<.04045?s*.0773993808:Math.pow(s*.9478672986+.0521327014,2.4)}function on(s){return s<.0031308?s*12.92:1.055*Math.pow(s,.41666)-.055}var cs=[.64,.33,.3,.6,.15,.06],ls=[.2126,.7152,.0722],hs=[.3127,.329],us=new tt().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),fs=new tt().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);Jt.define({[ws]:{primaries:cs,whitePoint:hs,transfer:As,toXYZ:us,fromXYZ:fs,luminanceCoefficients:ls,workingColorSpaceConfig:{unpackColorSpace:ee},outputColorSpaceConfig:{drawingBufferColorSpace:ee}},[ee]:{primaries:cs,whitePoint:hs,transfer:di,toXYZ:us,fromXYZ:fs,luminanceCoefficients:ls,outputColorSpaceConfig:{drawingBufferColorSpace:ee}}});var Ke,pi=class{static getDataURL(t){if(/^data:/i.test(t.src)||typeof HTMLCanvasElement>"u")return t.src;let e;if(t instanceof HTMLCanvasElement)e=t;else{Ke===void 0&&(Ke=os("canvas")),Ke.width=t.width,Ke.height=t.height;let n=Ke.getContext("2d");t instanceof ImageData?n.putImageData(t,0,0):n.drawImage(t,0,0,t.width,t.height),e=Ke}return e.width>2048||e.height>2048?(console.warn("THREE.ImageUtils.getDataURL: Image converted to jpg for performance reasons",t),e.toDataURL("image/jpeg",.6)):e.toDataURL("image/png")}static sRGBToLinear(t){if(typeof HTMLImageElement<"u"&&t instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&t instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&t instanceof ImageBitmap){let e=os("canvas");e.width=t.width,e.height=t.height;let n=e.getContext("2d");n.drawImage(t,0,0,t.width,t.height);let i=n.getImageData(0,0,t.width,t.height),r=i.data;for(let o=0;o<r.length;o++)r[o]=pe(r[o]/255)*255;return n.putImageData(i,0,0),e}else if(t.data){let e=t.data.slice(0);for(let n=0;n<e.length;n++)e instanceof Uint8Array||e instanceof Uint8ClampedArray?e[n]=Math.floor(pe(e[n]/255)*255):e[n]=pe(e[n]);return{data:e,width:t.width,height:t.height}}else return console.warn("THREE.ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),t}},Ar=0,mi=class{constructor(t=null){this.isSource=!0,Object.defineProperty(this,"id",{value:Ar++}),this.uuid=zn(),this.data=t,this.dataReady=!0,this.version=0}set needsUpdate(t){t===!0&&this.version++}toJSON(t){let e=t===void 0||typeof t=="string";if(!e&&t.images[this.uuid]!==void 0)return t.images[this.uuid];let n={uuid:this.uuid,url:""},i=this.data;if(i!==null){let r;if(Array.isArray(i)){r=[];for(let o=0,a=i.length;o<a;o++)i[o].isDataTexture?r.push(ri(i[o].image)):r.push(ri(i[o]))}else r=ri(i);n.url=r}return e||(t.images[this.uuid]=n),n}};function ri(s){return typeof HTMLImageElement<"u"&&s instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&s instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&s instanceof ImageBitmap?pi.getDataURL(s):s.data?{data:Array.from(s.data),width:s.width,height:s.height,type:s.data.constructor.name}:(console.warn("THREE.Texture: Unable to serialize Texture."),{})}var Tr=0,gn=class s extends mn{constructor(t=s.DEFAULT_IMAGE,e=s.DEFAULT_MAPPING,n=Tn,i=Tn,r=_r,o=yr,a=br,c=vr,l=s.DEFAULT_ANISOTROPY,h=Ss){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:Tr++}),this.uuid=zn(),this.name="",this.source=new mi(t),this.mipmaps=[],this.mapping=e,this.channel=0,this.wrapS=n,this.wrapT=i,this.magFilter=r,this.minFilter=o,this.anisotropy=l,this.format=a,this.internalFormat=null,this.type=c,this.offset=new Vt(0,0),this.repeat=new Vt(1,1),this.center=new Vt(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new tt,this.generateMipmaps=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=h,this.userData={},this.version=0,this.onUpdate=null,this.isRenderTargetTexture=!1,this.pmremVersion=0}get image(){return this.source.data}set image(t=null){this.source.data=t}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}clone(){return new this.constructor().copy(this)}copy(t){return this.name=t.name,this.source=t.source,this.mipmaps=t.mipmaps.slice(0),this.mapping=t.mapping,this.channel=t.channel,this.wrapS=t.wrapS,this.wrapT=t.wrapT,this.magFilter=t.magFilter,this.minFilter=t.minFilter,this.anisotropy=t.anisotropy,this.format=t.format,this.internalFormat=t.internalFormat,this.type=t.type,this.offset.copy(t.offset),this.repeat.copy(t.repeat),this.center.copy(t.center),this.rotation=t.rotation,this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrix.copy(t.matrix),this.generateMipmaps=t.generateMipmaps,this.premultiplyAlpha=t.premultiplyAlpha,this.flipY=t.flipY,this.unpackAlignment=t.unpackAlignment,this.colorSpace=t.colorSpace,this.userData=JSON.parse(JSON.stringify(t.userData)),this.needsUpdate=!0,this}toJSON(t){let e=t===void 0||typeof t=="string";if(!e&&t.textures[this.uuid]!==void 0)return t.textures[this.uuid];let n={metadata:{version:4.6,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(t).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(n.userData=this.userData),e||(t.textures[this.uuid]=n),n}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(t){if(this.mapping!==bs)return t;if(t.applyMatrix3(this.matrix),t.x<0||t.x>1)switch(this.wrapS){case ts:t.x=t.x-Math.floor(t.x);break;case Tn:t.x=t.x<0?0:1;break;case es:Math.abs(Math.floor(t.x)%2)===1?t.x=Math.ceil(t.x)-t.x:t.x=t.x-Math.floor(t.x);break}if(t.y<0||t.y>1)switch(this.wrapT){case ts:t.y=t.y-Math.floor(t.y);break;case Tn:t.y=t.y<0?0:1;break;case es:Math.abs(Math.floor(t.y)%2)===1?t.y=Math.ceil(t.y)-t.y:t.y=t.y-Math.floor(t.y);break}return this.flipY&&(t.y=1-t.y),t}set needsUpdate(t){t===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(t){t===!0&&this.pmremVersion++}};gn.DEFAULT_IMAGE=null;gn.DEFAULT_MAPPING=bs;gn.DEFAULT_ANISOTROPY=1;var Re=class{constructor(t=0,e=0,n=0,i=1){this.isQuaternion=!0,this._x=t,this._y=e,this._z=n,this._w=i}static slerpFlat(t,e,n,i,r,o,a){let c=n[i+0],l=n[i+1],h=n[i+2],u=n[i+3],f=r[o+0],d=r[o+1],p=r[o+2],m=r[o+3];if(a===0){t[e+0]=c,t[e+1]=l,t[e+2]=h,t[e+3]=u;return}if(a===1){t[e+0]=f,t[e+1]=d,t[e+2]=p,t[e+3]=m;return}if(u!==m||c!==f||l!==d||h!==p){let g=1-a,x=c*f+l*d+h*p+u*m,_=x>=0?1:-1,y=1-x*x;if(y>Number.EPSILON){let v=Math.sqrt(y),b=Math.atan2(v,x*_);g=Math.sin(g*b)/v,a=Math.sin(a*b)/v}let w=a*_;if(c=c*g+f*w,l=l*g+d*w,h=h*g+p*w,u=u*g+m*w,g===1-a){let v=1/Math.sqrt(c*c+l*l+h*h+u*u);c*=v,l*=v,h*=v,u*=v}}t[e]=c,t[e+1]=l,t[e+2]=h,t[e+3]=u}static multiplyQuaternionsFlat(t,e,n,i,r,o){let a=n[i],c=n[i+1],l=n[i+2],h=n[i+3],u=r[o],f=r[o+1],d=r[o+2],p=r[o+3];return t[e]=a*p+h*u+c*d-l*f,t[e+1]=c*p+h*f+l*u-a*d,t[e+2]=l*p+h*d+a*f-c*u,t[e+3]=h*p-a*u-c*f-l*d,t}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get w(){return this._w}set w(t){this._w=t,this._onChangeCallback()}set(t,e,n,i){return this._x=t,this._y=e,this._z=n,this._w=i,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(t){return this._x=t.x,this._y=t.y,this._z=t.z,this._w=t.w,this._onChangeCallback(),this}setFromEuler(t,e=!0){let n=t._x,i=t._y,r=t._z,o=t._order,a=Math.cos,c=Math.sin,l=a(n/2),h=a(i/2),u=a(r/2),f=c(n/2),d=c(i/2),p=c(r/2);switch(o){case"XYZ":this._x=f*h*u+l*d*p,this._y=l*d*u-f*h*p,this._z=l*h*p+f*d*u,this._w=l*h*u-f*d*p;break;case"YXZ":this._x=f*h*u+l*d*p,this._y=l*d*u-f*h*p,this._z=l*h*p-f*d*u,this._w=l*h*u+f*d*p;break;case"ZXY":this._x=f*h*u-l*d*p,this._y=l*d*u+f*h*p,this._z=l*h*p+f*d*u,this._w=l*h*u-f*d*p;break;case"ZYX":this._x=f*h*u-l*d*p,this._y=l*d*u+f*h*p,this._z=l*h*p-f*d*u,this._w=l*h*u+f*d*p;break;case"YZX":this._x=f*h*u+l*d*p,this._y=l*d*u+f*h*p,this._z=l*h*p-f*d*u,this._w=l*h*u-f*d*p;break;case"XZY":this._x=f*h*u-l*d*p,this._y=l*d*u-f*h*p,this._z=l*h*p+f*d*u,this._w=l*h*u+f*d*p;break;default:console.warn("THREE.Quaternion: .setFromEuler() encountered an unknown order: "+o)}return e===!0&&this._onChangeCallback(),this}setFromAxisAngle(t,e){let n=e/2,i=Math.sin(n);return this._x=t.x*i,this._y=t.y*i,this._z=t.z*i,this._w=Math.cos(n),this._onChangeCallback(),this}setFromRotationMatrix(t){let e=t.elements,n=e[0],i=e[4],r=e[8],o=e[1],a=e[5],c=e[9],l=e[2],h=e[6],u=e[10],f=n+a+u;if(f>0){let d=.5/Math.sqrt(f+1);this._w=.25/d,this._x=(h-c)*d,this._y=(r-l)*d,this._z=(o-i)*d}else if(n>a&&n>u){let d=2*Math.sqrt(1+n-a-u);this._w=(h-c)/d,this._x=.25*d,this._y=(i+o)/d,this._z=(r+l)/d}else if(a>u){let d=2*Math.sqrt(1+a-n-u);this._w=(r-l)/d,this._x=(i+o)/d,this._y=.25*d,this._z=(c+h)/d}else{let d=2*Math.sqrt(1+u-n-a);this._w=(o-i)/d,this._x=(r+l)/d,this._y=(c+h)/d,this._z=.25*d}return this._onChangeCallback(),this}setFromUnitVectors(t,e){let n=t.dot(e)+1;return n<Number.EPSILON?(n=0,Math.abs(t.x)>Math.abs(t.z)?(this._x=-t.y,this._y=t.x,this._z=0,this._w=n):(this._x=0,this._y=-t.z,this._z=t.y,this._w=n)):(this._x=t.y*e.z-t.z*e.y,this._y=t.z*e.x-t.x*e.z,this._z=t.x*e.y-t.y*e.x,this._w=n),this.normalize()}angleTo(t){return 2*Math.acos(Math.abs(zt(this.dot(t),-1,1)))}rotateTowards(t,e){let n=this.angleTo(t);if(n===0)return this;let i=Math.min(1,e/n);return this.slerp(t,i),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(t){return this._x*t._x+this._y*t._y+this._z*t._z+this._w*t._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let t=this.length();return t===0?(this._x=0,this._y=0,this._z=0,this._w=1):(t=1/t,this._x=this._x*t,this._y=this._y*t,this._z=this._z*t,this._w=this._w*t),this._onChangeCallback(),this}multiply(t){return this.multiplyQuaternions(this,t)}premultiply(t){return this.multiplyQuaternions(t,this)}multiplyQuaternions(t,e){let n=t._x,i=t._y,r=t._z,o=t._w,a=e._x,c=e._y,l=e._z,h=e._w;return this._x=n*h+o*a+i*l-r*c,this._y=i*h+o*c+r*a-n*l,this._z=r*h+o*l+n*c-i*a,this._w=o*h-n*a-i*c-r*l,this._onChangeCallback(),this}slerp(t,e){if(e===0)return this;if(e===1)return this.copy(t);let n=this._x,i=this._y,r=this._z,o=this._w,a=o*t._w+n*t._x+i*t._y+r*t._z;if(a<0?(this._w=-t._w,this._x=-t._x,this._y=-t._y,this._z=-t._z,a=-a):this.copy(t),a>=1)return this._w=o,this._x=n,this._y=i,this._z=r,this;let c=1-a*a;if(c<=Number.EPSILON){let d=1-e;return this._w=d*o+e*this._w,this._x=d*n+e*this._x,this._y=d*i+e*this._y,this._z=d*r+e*this._z,this.normalize(),this}let l=Math.sqrt(c),h=Math.atan2(l,a),u=Math.sin((1-e)*h)/l,f=Math.sin(e*h)/l;return this._w=o*u+this._w*f,this._x=n*u+this._x*f,this._y=i*u+this._y*f,this._z=r*u+this._z*f,this._onChangeCallback(),this}slerpQuaternions(t,e,n){return this.copy(t).slerp(e,n)}random(){let t=2*Math.PI*Math.random(),e=2*Math.PI*Math.random(),n=Math.random(),i=Math.sqrt(1-n),r=Math.sqrt(n);return this.set(i*Math.sin(t),i*Math.cos(t),r*Math.sin(e),r*Math.cos(e))}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._w===this._w}fromArray(t,e=0){return this._x=t[e],this._y=t[e+1],this._z=t[e+2],this._w=t[e+3],this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._w,t}fromBufferAttribute(t,e){return this._x=t.getX(e),this._y=t.getY(e),this._z=t.getZ(e),this._w=t.getW(e),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}},L=class s{constructor(t=0,e=0,n=0){s.prototype.isVector3=!0,this.x=t,this.y=e,this.z=n}set(t,e,n){return n===void 0&&(n=this.z),this.x=t,this.y=e,this.z=n,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;default:throw new Error("index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this}multiplyVectors(t,e){return this.x=t.x*e.x,this.y=t.y*e.y,this.z=t.z*e.z,this}applyEuler(t){return this.applyQuaternion(ds.setFromEuler(t))}applyAxisAngle(t,e){return this.applyQuaternion(ds.setFromAxisAngle(t,e))}applyMatrix3(t){let e=this.x,n=this.y,i=this.z,r=t.elements;return this.x=r[0]*e+r[3]*n+r[6]*i,this.y=r[1]*e+r[4]*n+r[7]*i,this.z=r[2]*e+r[5]*n+r[8]*i,this}applyNormalMatrix(t){return this.applyMatrix3(t).normalize()}applyMatrix4(t){let e=this.x,n=this.y,i=this.z,r=t.elements,o=1/(r[3]*e+r[7]*n+r[11]*i+r[15]);return this.x=(r[0]*e+r[4]*n+r[8]*i+r[12])*o,this.y=(r[1]*e+r[5]*n+r[9]*i+r[13])*o,this.z=(r[2]*e+r[6]*n+r[10]*i+r[14])*o,this}applyQuaternion(t){let e=this.x,n=this.y,i=this.z,r=t.x,o=t.y,a=t.z,c=t.w,l=2*(o*i-a*n),h=2*(a*e-r*i),u=2*(r*n-o*e);return this.x=e+c*l+o*u-a*h,this.y=n+c*h+a*l-r*u,this.z=i+c*u+r*h-o*l,this}project(t){return this.applyMatrix4(t.matrixWorldInverse).applyMatrix4(t.projectionMatrix)}unproject(t){return this.applyMatrix4(t.projectionMatrixInverse).applyMatrix4(t.matrixWorld)}transformDirection(t){let e=this.x,n=this.y,i=this.z,r=t.elements;return this.x=r[0]*e+r[4]*n+r[8]*i,this.y=r[1]*e+r[5]*n+r[9]*i,this.z=r[2]*e+r[6]*n+r[10]*i,this.normalize()}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this}divideScalar(t){return this.multiplyScalar(1/t)}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this}clamp(t,e){return this.x=Math.max(t.x,Math.min(e.x,this.x)),this.y=Math.max(t.y,Math.min(e.y,this.y)),this.z=Math.max(t.z,Math.min(e.z,this.z)),this}clampScalar(t,e){return this.x=Math.max(t,Math.min(e,this.x)),this.y=Math.max(t,Math.min(e,this.y)),this.z=Math.max(t,Math.min(e,this.z)),this}clampLength(t,e){let n=this.length();return this.divideScalar(n||1).multiplyScalar(Math.max(t,Math.min(e,n)))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this.z=t.z+(e.z-t.z)*n,this}cross(t){return this.crossVectors(this,t)}crossVectors(t,e){let n=t.x,i=t.y,r=t.z,o=e.x,a=e.y,c=e.z;return this.x=i*c-r*a,this.y=r*o-n*c,this.z=n*a-i*o,this}projectOnVector(t){let e=t.lengthSq();if(e===0)return this.set(0,0,0);let n=t.dot(this)/e;return this.copy(t).multiplyScalar(n)}projectOnPlane(t){return ai.copy(this).projectOnVector(t),this.sub(ai)}reflect(t){return this.sub(ai.copy(t).multiplyScalar(2*this.dot(t)))}angleTo(t){let e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;let n=this.dot(t)/e;return Math.acos(zt(n,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){let e=this.x-t.x,n=this.y-t.y,i=this.z-t.z;return e*e+n*n+i*i}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)+Math.abs(this.z-t.z)}setFromSpherical(t){return this.setFromSphericalCoords(t.radius,t.phi,t.theta)}setFromSphericalCoords(t,e,n){let i=Math.sin(e)*t;return this.x=i*Math.sin(n),this.y=Math.cos(e)*t,this.z=i*Math.cos(n),this}setFromCylindrical(t){return this.setFromCylindricalCoords(t.radius,t.theta,t.y)}setFromCylindricalCoords(t,e,n){return this.x=t*Math.sin(e),this.y=n,this.z=t*Math.cos(e),this}setFromMatrixPosition(t){let e=t.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this}setFromMatrixScale(t){let e=this.setFromMatrixColumn(t,0).length(),n=this.setFromMatrixColumn(t,1).length(),i=this.setFromMatrixColumn(t,2).length();return this.x=e,this.y=n,this.z=i,this}setFromMatrixColumn(t,e){return this.fromArray(t.elements,e*4)}setFromMatrix3Column(t,e){return this.fromArray(t.elements,e*3)}setFromEuler(t){return this.x=t._x,this.y=t._y,this.z=t._z,this}setFromColor(t){return this.x=t.r,this.y=t.g,this.z=t.b,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){let t=Math.random()*Math.PI*2,e=Math.random()*2-1,n=Math.sqrt(1-e*e);return this.x=n*Math.cos(t),this.y=e,this.z=n*Math.sin(t),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}},ai=new L,ds=new Re,Ve=class{constructor(t=new L(1/0,1/0,1/0),e=new L(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=t,this.max=e}set(t,e){return this.min.copy(t),this.max.copy(e),this}setFromArray(t){this.makeEmpty();for(let e=0,n=t.length;e<n;e+=3)this.expandByPoint(jt.fromArray(t,e));return this}setFromBufferAttribute(t){this.makeEmpty();for(let e=0,n=t.count;e<n;e++)this.expandByPoint(jt.fromBufferAttribute(t,e));return this}setFromPoints(t){this.makeEmpty();for(let e=0,n=t.length;e<n;e++)this.expandByPoint(t[e]);return this}setFromCenterAndSize(t,e){let n=jt.copy(e).multiplyScalar(.5);return this.min.copy(t).sub(n),this.max.copy(t).add(n),this}setFromObject(t,e=!1){return this.makeEmpty(),this.expandByObject(t,e)}clone(){return new this.constructor().copy(this)}copy(t){return this.min.copy(t.min),this.max.copy(t.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(t){return this.isEmpty()?t.set(0,0,0):t.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(t){return this.isEmpty()?t.set(0,0,0):t.subVectors(this.max,this.min)}expandByPoint(t){return this.min.min(t),this.max.max(t),this}expandByVector(t){return this.min.sub(t),this.max.add(t),this}expandByScalar(t){return this.min.addScalar(-t),this.max.addScalar(t),this}expandByObject(t,e=!1){t.updateWorldMatrix(!1,!1);let n=t.geometry;if(n!==void 0){let r=n.getAttribute("position");if(e===!0&&r!==void 0&&t.isInstancedMesh!==!0)for(let o=0,a=r.count;o<a;o++)t.isMesh===!0?t.getVertexPosition(o,jt):jt.fromBufferAttribute(r,o),jt.applyMatrix4(t.matrixWorld),this.expandByPoint(jt);else t.boundingBox!==void 0?(t.boundingBox===null&&t.computeBoundingBox(),Cn.copy(t.boundingBox)):(n.boundingBox===null&&n.computeBoundingBox(),Cn.copy(n.boundingBox)),Cn.applyMatrix4(t.matrixWorld),this.union(Cn)}let i=t.children;for(let r=0,o=i.length;r<o;r++)this.expandByObject(i[r],e);return this}containsPoint(t){return t.x>=this.min.x&&t.x<=this.max.x&&t.y>=this.min.y&&t.y<=this.max.y&&t.z>=this.min.z&&t.z<=this.max.z}containsBox(t){return this.min.x<=t.min.x&&t.max.x<=this.max.x&&this.min.y<=t.min.y&&t.max.y<=this.max.y&&this.min.z<=t.min.z&&t.max.z<=this.max.z}getParameter(t,e){return e.set((t.x-this.min.x)/(this.max.x-this.min.x),(t.y-this.min.y)/(this.max.y-this.min.y),(t.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(t){return t.max.x>=this.min.x&&t.min.x<=this.max.x&&t.max.y>=this.min.y&&t.min.y<=this.max.y&&t.max.z>=this.min.z&&t.min.z<=this.max.z}intersectsSphere(t){return this.clampPoint(t.center,jt),jt.distanceToSquared(t.center)<=t.radius*t.radius}intersectsPlane(t){let e,n;return t.normal.x>0?(e=t.normal.x*this.min.x,n=t.normal.x*this.max.x):(e=t.normal.x*this.max.x,n=t.normal.x*this.min.x),t.normal.y>0?(e+=t.normal.y*this.min.y,n+=t.normal.y*this.max.y):(e+=t.normal.y*this.max.y,n+=t.normal.y*this.min.y),t.normal.z>0?(e+=t.normal.z*this.min.z,n+=t.normal.z*this.max.z):(e+=t.normal.z*this.max.z,n+=t.normal.z*this.min.z),e<=-t.constant&&n>=-t.constant}intersectsTriangle(t){if(this.isEmpty())return!1;this.getCenter(un),Rn.subVectors(this.max,un),Qe.subVectors(t.a,un),je.subVectors(t.b,un),tn.subVectors(t.c,un),Ae.subVectors(je,Qe),Te.subVectors(tn,je),ke.subVectors(Qe,tn);let e=[0,-Ae.z,Ae.y,0,-Te.z,Te.y,0,-ke.z,ke.y,Ae.z,0,-Ae.x,Te.z,0,-Te.x,ke.z,0,-ke.x,-Ae.y,Ae.x,0,-Te.y,Te.x,0,-ke.y,ke.x,0];return!oi(e,Qe,je,tn,Rn)||(e=[1,0,0,0,1,0,0,0,1],!oi(e,Qe,je,tn,Rn))?!1:(Pn.crossVectors(Ae,Te),e=[Pn.x,Pn.y,Pn.z],oi(e,Qe,je,tn,Rn))}clampPoint(t,e){return e.copy(t).clamp(this.min,this.max)}distanceToPoint(t){return this.clampPoint(t,jt).distanceTo(t)}getBoundingSphere(t){return this.isEmpty()?t.makeEmpty():(this.getCenter(t.center),t.radius=this.getSize(jt).length()*.5),t}intersect(t){return this.min.max(t.min),this.max.min(t.max),this.isEmpty()&&this.makeEmpty(),this}union(t){return this.min.min(t.min),this.max.max(t.max),this}applyMatrix4(t){return this.isEmpty()?this:(fe[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(t),fe[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(t),fe[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(t),fe[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(t),fe[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(t),fe[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(t),fe[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(t),fe[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(t),this.setFromPoints(fe),this)}translate(t){return this.min.add(t),this.max.add(t),this}equals(t){return t.min.equals(this.min)&&t.max.equals(this.max)}},fe=[new L,new L,new L,new L,new L,new L,new L,new L],jt=new L,Cn=new Ve,Qe=new L,je=new L,tn=new L,Ae=new L,Te=new L,ke=new L,un=new L,Rn=new L,Pn=new L,Be=new L;function oi(s,t,e,n,i){for(let r=0,o=s.length-3;r<=o;r+=3){Be.fromArray(s,r);let a=i.x*Math.abs(Be.x)+i.y*Math.abs(Be.y)+i.z*Math.abs(Be.z),c=t.dot(Be),l=e.dot(Be),h=n.dot(Be);if(Math.max(-Math.max(c,l,h),Math.min(c,l,h))>a)return!1}return!0}var Er=new Ve,fn=new L,ci=new L,gi=class{constructor(t=new L,e=-1){this.isSphere=!0,this.center=t,this.radius=e}set(t,e){return this.center.copy(t),this.radius=e,this}setFromPoints(t,e){let n=this.center;e!==void 0?n.copy(e):Er.setFromPoints(t).getCenter(n);let i=0;for(let r=0,o=t.length;r<o;r++)i=Math.max(i,n.distanceToSquared(t[r]));return this.radius=Math.sqrt(i),this}copy(t){return this.center.copy(t.center),this.radius=t.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(t){return t.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(t){return t.distanceTo(this.center)-this.radius}intersectsSphere(t){let e=this.radius+t.radius;return t.center.distanceToSquared(this.center)<=e*e}intersectsBox(t){return t.intersectsSphere(this)}intersectsPlane(t){return Math.abs(t.distanceToPoint(this.center))<=this.radius}clampPoint(t,e){let n=this.center.distanceToSquared(t);return e.copy(t),n>this.radius*this.radius&&(e.sub(this.center).normalize(),e.multiplyScalar(this.radius).add(this.center)),e}getBoundingBox(t){return this.isEmpty()?(t.makeEmpty(),t):(t.set(this.center,this.center),t.expandByScalar(this.radius),t)}applyMatrix4(t){return this.center.applyMatrix4(t),this.radius=this.radius*t.getMaxScaleOnAxis(),this}translate(t){return this.center.add(t),this}expandByPoint(t){if(this.isEmpty())return this.center.copy(t),this.radius=0,this;fn.subVectors(t,this.center);let e=fn.lengthSq();if(e>this.radius*this.radius){let n=Math.sqrt(e),i=(n-this.radius)*.5;this.center.addScaledVector(fn,i/n),this.radius+=i}return this}union(t){return t.isEmpty()?this:this.isEmpty()?(this.copy(t),this):(this.center.equals(t.center)===!0?this.radius=Math.max(this.radius,t.radius):(ci.subVectors(t.center,this.center).setLength(t.radius),this.expandByPoint(fn.copy(t.center).add(ci)),this.expandByPoint(fn.copy(t.center).sub(ci))),this)}equals(t){return t.center.equals(this.center)&&t.radius===this.radius}clone(){return new this.constructor().copy(this)}};var me=class s{constructor(t,e,n,i,r,o,a,c,l,h,u,f,d,p,m,g){s.prototype.isMatrix4=!0,this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],t!==void 0&&this.set(t,e,n,i,r,o,a,c,l,h,u,f,d,p,m,g)}set(t,e,n,i,r,o,a,c,l,h,u,f,d,p,m,g){let x=this.elements;return x[0]=t,x[4]=e,x[8]=n,x[12]=i,x[1]=r,x[5]=o,x[9]=a,x[13]=c,x[2]=l,x[6]=h,x[10]=u,x[14]=f,x[3]=d,x[7]=p,x[11]=m,x[15]=g,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new s().fromArray(this.elements)}copy(t){let e=this.elements,n=t.elements;return e[0]=n[0],e[1]=n[1],e[2]=n[2],e[3]=n[3],e[4]=n[4],e[5]=n[5],e[6]=n[6],e[7]=n[7],e[8]=n[8],e[9]=n[9],e[10]=n[10],e[11]=n[11],e[12]=n[12],e[13]=n[13],e[14]=n[14],e[15]=n[15],this}copyPosition(t){let e=this.elements,n=t.elements;return e[12]=n[12],e[13]=n[13],e[14]=n[14],this}setFromMatrix3(t){let e=t.elements;return this.set(e[0],e[3],e[6],0,e[1],e[4],e[7],0,e[2],e[5],e[8],0,0,0,0,1),this}extractBasis(t,e,n){return t.setFromMatrixColumn(this,0),e.setFromMatrixColumn(this,1),n.setFromMatrixColumn(this,2),this}makeBasis(t,e,n){return this.set(t.x,e.x,n.x,0,t.y,e.y,n.y,0,t.z,e.z,n.z,0,0,0,0,1),this}extractRotation(t){let e=this.elements,n=t.elements,i=1/en.setFromMatrixColumn(t,0).length(),r=1/en.setFromMatrixColumn(t,1).length(),o=1/en.setFromMatrixColumn(t,2).length();return e[0]=n[0]*i,e[1]=n[1]*i,e[2]=n[2]*i,e[3]=0,e[4]=n[4]*r,e[5]=n[5]*r,e[6]=n[6]*r,e[7]=0,e[8]=n[8]*o,e[9]=n[9]*o,e[10]=n[10]*o,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromEuler(t){let e=this.elements,n=t.x,i=t.y,r=t.z,o=Math.cos(n),a=Math.sin(n),c=Math.cos(i),l=Math.sin(i),h=Math.cos(r),u=Math.sin(r);if(t.order==="XYZ"){let f=o*h,d=o*u,p=a*h,m=a*u;e[0]=c*h,e[4]=-c*u,e[8]=l,e[1]=d+p*l,e[5]=f-m*l,e[9]=-a*c,e[2]=m-f*l,e[6]=p+d*l,e[10]=o*c}else if(t.order==="YXZ"){let f=c*h,d=c*u,p=l*h,m=l*u;e[0]=f+m*a,e[4]=p*a-d,e[8]=o*l,e[1]=o*u,e[5]=o*h,e[9]=-a,e[2]=d*a-p,e[6]=m+f*a,e[10]=o*c}else if(t.order==="ZXY"){let f=c*h,d=c*u,p=l*h,m=l*u;e[0]=f-m*a,e[4]=-o*u,e[8]=p+d*a,e[1]=d+p*a,e[5]=o*h,e[9]=m-f*a,e[2]=-o*l,e[6]=a,e[10]=o*c}else if(t.order==="ZYX"){let f=o*h,d=o*u,p=a*h,m=a*u;e[0]=c*h,e[4]=p*l-d,e[8]=f*l+m,e[1]=c*u,e[5]=m*l+f,e[9]=d*l-p,e[2]=-l,e[6]=a*c,e[10]=o*c}else if(t.order==="YZX"){let f=o*c,d=o*l,p=a*c,m=a*l;e[0]=c*h,e[4]=m-f*u,e[8]=p*u+d,e[1]=u,e[5]=o*h,e[9]=-a*h,e[2]=-l*h,e[6]=d*u+p,e[10]=f-m*u}else if(t.order==="XZY"){let f=o*c,d=o*l,p=a*c,m=a*l;e[0]=c*h,e[4]=-u,e[8]=l*h,e[1]=f*u+m,e[5]=o*h,e[9]=d*u-p,e[2]=p*u-d,e[6]=a*h,e[10]=m*u+f}return e[3]=0,e[7]=0,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromQuaternion(t){return this.compose(Cr,t,Rr)}lookAt(t,e,n){let i=this.elements;return Wt.subVectors(t,e),Wt.lengthSq()===0&&(Wt.z=1),Wt.normalize(),Ee.crossVectors(n,Wt),Ee.lengthSq()===0&&(Math.abs(n.z)===1?Wt.x+=1e-4:Wt.z+=1e-4,Wt.normalize(),Ee.crossVectors(n,Wt)),Ee.normalize(),In.crossVectors(Wt,Ee),i[0]=Ee.x,i[4]=In.x,i[8]=Wt.x,i[1]=Ee.y,i[5]=In.y,i[9]=Wt.y,i[2]=Ee.z,i[6]=In.z,i[10]=Wt.z,this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){let n=t.elements,i=e.elements,r=this.elements,o=n[0],a=n[4],c=n[8],l=n[12],h=n[1],u=n[5],f=n[9],d=n[13],p=n[2],m=n[6],g=n[10],x=n[14],_=n[3],y=n[7],w=n[11],v=n[15],b=i[0],M=i[4],A=i[8],C=i[12],T=i[1],U=i[5],P=i[9],I=i[13],D=i[2],G=i[6],W=i[10],X=i[14],Y=i[3],st=i[7],pt=i[11],ot=i[15];return r[0]=o*b+a*T+c*D+l*Y,r[4]=o*M+a*U+c*G+l*st,r[8]=o*A+a*P+c*W+l*pt,r[12]=o*C+a*I+c*X+l*ot,r[1]=h*b+u*T+f*D+d*Y,r[5]=h*M+u*U+f*G+d*st,r[9]=h*A+u*P+f*W+d*pt,r[13]=h*C+u*I+f*X+d*ot,r[2]=p*b+m*T+g*D+x*Y,r[6]=p*M+m*U+g*G+x*st,r[10]=p*A+m*P+g*W+x*pt,r[14]=p*C+m*I+g*X+x*ot,r[3]=_*b+y*T+w*D+v*Y,r[7]=_*M+y*U+w*G+v*st,r[11]=_*A+y*P+w*W+v*pt,r[15]=_*C+y*I+w*X+v*ot,this}multiplyScalar(t){let e=this.elements;return e[0]*=t,e[4]*=t,e[8]*=t,e[12]*=t,e[1]*=t,e[5]*=t,e[9]*=t,e[13]*=t,e[2]*=t,e[6]*=t,e[10]*=t,e[14]*=t,e[3]*=t,e[7]*=t,e[11]*=t,e[15]*=t,this}determinant(){let t=this.elements,e=t[0],n=t[4],i=t[8],r=t[12],o=t[1],a=t[5],c=t[9],l=t[13],h=t[2],u=t[6],f=t[10],d=t[14],p=t[3],m=t[7],g=t[11],x=t[15];return p*(+r*c*u-i*l*u-r*a*f+n*l*f+i*a*d-n*c*d)+m*(+e*c*d-e*l*f+r*o*f-i*o*d+i*l*h-r*c*h)+g*(+e*l*u-e*a*d-r*o*u+n*o*d+r*a*h-n*l*h)+x*(-i*a*h-e*c*u+e*a*f+i*o*u-n*o*f+n*c*h)}transpose(){let t=this.elements,e;return e=t[1],t[1]=t[4],t[4]=e,e=t[2],t[2]=t[8],t[8]=e,e=t[6],t[6]=t[9],t[9]=e,e=t[3],t[3]=t[12],t[12]=e,e=t[7],t[7]=t[13],t[13]=e,e=t[11],t[11]=t[14],t[14]=e,this}setPosition(t,e,n){let i=this.elements;return t.isVector3?(i[12]=t.x,i[13]=t.y,i[14]=t.z):(i[12]=t,i[13]=e,i[14]=n),this}invert(){let t=this.elements,e=t[0],n=t[1],i=t[2],r=t[3],o=t[4],a=t[5],c=t[6],l=t[7],h=t[8],u=t[9],f=t[10],d=t[11],p=t[12],m=t[13],g=t[14],x=t[15],_=u*g*l-m*f*l+m*c*d-a*g*d-u*c*x+a*f*x,y=p*f*l-h*g*l-p*c*d+o*g*d+h*c*x-o*f*x,w=h*m*l-p*u*l+p*a*d-o*m*d-h*a*x+o*u*x,v=p*u*c-h*m*c-p*a*f+o*m*f+h*a*g-o*u*g,b=e*_+n*y+i*w+r*v;if(b===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);let M=1/b;return t[0]=_*M,t[1]=(m*f*r-u*g*r-m*i*d+n*g*d+u*i*x-n*f*x)*M,t[2]=(a*g*r-m*c*r+m*i*l-n*g*l-a*i*x+n*c*x)*M,t[3]=(u*c*r-a*f*r-u*i*l+n*f*l+a*i*d-n*c*d)*M,t[4]=y*M,t[5]=(h*g*r-p*f*r+p*i*d-e*g*d-h*i*x+e*f*x)*M,t[6]=(p*c*r-o*g*r-p*i*l+e*g*l+o*i*x-e*c*x)*M,t[7]=(o*f*r-h*c*r+h*i*l-e*f*l-o*i*d+e*c*d)*M,t[8]=w*M,t[9]=(p*u*r-h*m*r-p*n*d+e*m*d+h*n*x-e*u*x)*M,t[10]=(o*m*r-p*a*r+p*n*l-e*m*l-o*n*x+e*a*x)*M,t[11]=(h*a*r-o*u*r-h*n*l+e*u*l+o*n*d-e*a*d)*M,t[12]=v*M,t[13]=(h*m*i-p*u*i+p*n*f-e*m*f-h*n*g+e*u*g)*M,t[14]=(p*a*i-o*m*i-p*n*c+e*m*c+o*n*g-e*a*g)*M,t[15]=(o*u*i-h*a*i+h*n*c-e*u*c-o*n*f+e*a*f)*M,this}scale(t){let e=this.elements,n=t.x,i=t.y,r=t.z;return e[0]*=n,e[4]*=i,e[8]*=r,e[1]*=n,e[5]*=i,e[9]*=r,e[2]*=n,e[6]*=i,e[10]*=r,e[3]*=n,e[7]*=i,e[11]*=r,this}getMaxScaleOnAxis(){let t=this.elements,e=t[0]*t[0]+t[1]*t[1]+t[2]*t[2],n=t[4]*t[4]+t[5]*t[5]+t[6]*t[6],i=t[8]*t[8]+t[9]*t[9]+t[10]*t[10];return Math.sqrt(Math.max(e,n,i))}makeTranslation(t,e,n){return t.isVector3?this.set(1,0,0,t.x,0,1,0,t.y,0,0,1,t.z,0,0,0,1):this.set(1,0,0,t,0,1,0,e,0,0,1,n,0,0,0,1),this}makeRotationX(t){let e=Math.cos(t),n=Math.sin(t);return this.set(1,0,0,0,0,e,-n,0,0,n,e,0,0,0,0,1),this}makeRotationY(t){let e=Math.cos(t),n=Math.sin(t);return this.set(e,0,n,0,0,1,0,0,-n,0,e,0,0,0,0,1),this}makeRotationZ(t){let e=Math.cos(t),n=Math.sin(t);return this.set(e,-n,0,0,n,e,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(t,e){let n=Math.cos(e),i=Math.sin(e),r=1-n,o=t.x,a=t.y,c=t.z,l=r*o,h=r*a;return this.set(l*o+n,l*a-i*c,l*c+i*a,0,l*a+i*c,h*a+n,h*c-i*o,0,l*c-i*a,h*c+i*o,r*c*c+n,0,0,0,0,1),this}makeScale(t,e,n){return this.set(t,0,0,0,0,e,0,0,0,0,n,0,0,0,0,1),this}makeShear(t,e,n,i,r,o){return this.set(1,n,r,0,t,1,o,0,e,i,1,0,0,0,0,1),this}compose(t,e,n){let i=this.elements,r=e._x,o=e._y,a=e._z,c=e._w,l=r+r,h=o+o,u=a+a,f=r*l,d=r*h,p=r*u,m=o*h,g=o*u,x=a*u,_=c*l,y=c*h,w=c*u,v=n.x,b=n.y,M=n.z;return i[0]=(1-(m+x))*v,i[1]=(d+w)*v,i[2]=(p-y)*v,i[3]=0,i[4]=(d-w)*b,i[5]=(1-(f+x))*b,i[6]=(g+_)*b,i[7]=0,i[8]=(p+y)*M,i[9]=(g-_)*M,i[10]=(1-(f+m))*M,i[11]=0,i[12]=t.x,i[13]=t.y,i[14]=t.z,i[15]=1,this}decompose(t,e,n){let i=this.elements,r=en.set(i[0],i[1],i[2]).length(),o=en.set(i[4],i[5],i[6]).length(),a=en.set(i[8],i[9],i[10]).length();this.determinant()<0&&(r=-r),t.x=i[12],t.y=i[13],t.z=i[14],te.copy(this);let l=1/r,h=1/o,u=1/a;return te.elements[0]*=l,te.elements[1]*=l,te.elements[2]*=l,te.elements[4]*=h,te.elements[5]*=h,te.elements[6]*=h,te.elements[8]*=u,te.elements[9]*=u,te.elements[10]*=u,e.setFromRotationMatrix(te),n.x=r,n.y=o,n.z=a,this}makePerspective(t,e,n,i,r,o,a=En){let c=this.elements,l=2*r/(e-t),h=2*r/(n-i),u=(e+t)/(e-t),f=(n+i)/(n-i),d,p;if(a===En)d=-(o+r)/(o-r),p=-2*o*r/(o-r);else if(a===as)d=-o/(o-r),p=-o*r/(o-r);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+a);return c[0]=l,c[4]=0,c[8]=u,c[12]=0,c[1]=0,c[5]=h,c[9]=f,c[13]=0,c[2]=0,c[6]=0,c[10]=d,c[14]=p,c[3]=0,c[7]=0,c[11]=-1,c[15]=0,this}makeOrthographic(t,e,n,i,r,o,a=En){let c=this.elements,l=1/(e-t),h=1/(n-i),u=1/(o-r),f=(e+t)*l,d=(n+i)*h,p,m;if(a===En)p=(o+r)*u,m=-2*u;else if(a===as)p=r*u,m=-1*u;else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+a);return c[0]=2*l,c[4]=0,c[8]=0,c[12]=-f,c[1]=0,c[5]=2*h,c[9]=0,c[13]=-d,c[2]=0,c[6]=0,c[10]=m,c[14]=-p,c[3]=0,c[7]=0,c[11]=0,c[15]=1,this}equals(t){let e=this.elements,n=t.elements;for(let i=0;i<16;i++)if(e[i]!==n[i])return!1;return!0}fromArray(t,e=0){for(let n=0;n<16;n++)this.elements[n]=t[n+e];return this}toArray(t=[],e=0){let n=this.elements;return t[e]=n[0],t[e+1]=n[1],t[e+2]=n[2],t[e+3]=n[3],t[e+4]=n[4],t[e+5]=n[5],t[e+6]=n[6],t[e+7]=n[7],t[e+8]=n[8],t[e+9]=n[9],t[e+10]=n[10],t[e+11]=n[11],t[e+12]=n[12],t[e+13]=n[13],t[e+14]=n[14],t[e+15]=n[15],t}},en=new L,te=new me,Cr=new L(0,0,0),Rr=new L(1,1,1),Ee=new L,In=new L,Wt=new L,ps=new me,ms=new Re,On=class s{constructor(t=0,e=0,n=0,i=s.DEFAULT_ORDER){this.isEuler=!0,this._x=t,this._y=e,this._z=n,this._order=i}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get order(){return this._order}set order(t){this._order=t,this._onChangeCallback()}set(t,e,n,i=this._order){return this._x=t,this._y=e,this._z=n,this._order=i,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(t){return this._x=t._x,this._y=t._y,this._z=t._z,this._order=t._order,this._onChangeCallback(),this}setFromRotationMatrix(t,e=this._order,n=!0){let i=t.elements,r=i[0],o=i[4],a=i[8],c=i[1],l=i[5],h=i[9],u=i[2],f=i[6],d=i[10];switch(e){case"XYZ":this._y=Math.asin(zt(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(-h,d),this._z=Math.atan2(-o,r)):(this._x=Math.atan2(f,l),this._z=0);break;case"YXZ":this._x=Math.asin(-zt(h,-1,1)),Math.abs(h)<.9999999?(this._y=Math.atan2(a,d),this._z=Math.atan2(c,l)):(this._y=Math.atan2(-u,r),this._z=0);break;case"ZXY":this._x=Math.asin(zt(f,-1,1)),Math.abs(f)<.9999999?(this._y=Math.atan2(-u,d),this._z=Math.atan2(-o,l)):(this._y=0,this._z=Math.atan2(c,r));break;case"ZYX":this._y=Math.asin(-zt(u,-1,1)),Math.abs(u)<.9999999?(this._x=Math.atan2(f,d),this._z=Math.atan2(c,r)):(this._x=0,this._z=Math.atan2(-o,l));break;case"YZX":this._z=Math.asin(zt(c,-1,1)),Math.abs(c)<.9999999?(this._x=Math.atan2(-h,l),this._y=Math.atan2(-u,r)):(this._x=0,this._y=Math.atan2(a,d));break;case"XZY":this._z=Math.asin(-zt(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(f,l),this._y=Math.atan2(a,r)):(this._x=Math.atan2(-h,d),this._y=0);break;default:console.warn("THREE.Euler: .setFromRotationMatrix() encountered an unknown order: "+e)}return this._order=e,n===!0&&this._onChangeCallback(),this}setFromQuaternion(t,e,n){return ps.makeRotationFromQuaternion(t),this.setFromRotationMatrix(ps,e,n)}setFromVector3(t,e=this._order){return this.set(t.x,t.y,t.z,e)}reorder(t){return ms.setFromEuler(this),this.setFromQuaternion(ms,t)}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._order===this._order}fromArray(t){return this._x=t[0],this._y=t[1],this._z=t[2],t[3]!==void 0&&(this._order=t[3]),this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._order,t}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}};On.DEFAULT_ORDER="XYZ";var xi=class{constructor(){this.mask=1}set(t){this.mask=(1<<t|0)>>>0}enable(t){this.mask|=1<<t|0}enableAll(){this.mask=-1}toggle(t){this.mask^=1<<t|0}disable(t){this.mask&=~(1<<t|0)}disableAll(){this.mask=0}test(t){return(this.mask&t.mask)!==0}isEnabled(t){return(this.mask&(1<<t|0))!==0}},Pr=0,gs=new L,nn=new Re,de=new me,Dn=new L,dn=new L,Ir=new L,Dr=new Re,xs=new L(1,0,0),_s=new L(0,1,0),ys=new L(0,0,1),vs={type:"added"},Lr={type:"removed"},sn={type:"childadded",child:null},li={type:"childremoved",child:null},cn=class s extends mn{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:Pr++}),this.uuid=zn(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=s.DEFAULT_UP.clone();let t=new L,e=new On,n=new Re,i=new L(1,1,1);function r(){n.setFromEuler(e,!1)}function o(){e.setFromQuaternion(n,void 0,!1)}e._onChange(r),n._onChange(o),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:t},rotation:{configurable:!0,enumerable:!0,value:e},quaternion:{configurable:!0,enumerable:!0,value:n},scale:{configurable:!0,enumerable:!0,value:i},modelViewMatrix:{value:new me},normalMatrix:{value:new tt}}),this.matrix=new me,this.matrixWorld=new me,this.matrixAutoUpdate=s.DEFAULT_MATRIX_AUTO_UPDATE,this.matrixWorldAutoUpdate=s.DEFAULT_MATRIX_WORLD_AUTO_UPDATE,this.matrixWorldNeedsUpdate=!1,this.layers=new xi,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.userData={}}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(t){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(t),this.matrix.decompose(this.position,this.quaternion,this.scale)}applyQuaternion(t){return this.quaternion.premultiply(t),this}setRotationFromAxisAngle(t,e){this.quaternion.setFromAxisAngle(t,e)}setRotationFromEuler(t){this.quaternion.setFromEuler(t,!0)}setRotationFromMatrix(t){this.quaternion.setFromRotationMatrix(t)}setRotationFromQuaternion(t){this.quaternion.copy(t)}rotateOnAxis(t,e){return nn.setFromAxisAngle(t,e),this.quaternion.multiply(nn),this}rotateOnWorldAxis(t,e){return nn.setFromAxisAngle(t,e),this.quaternion.premultiply(nn),this}rotateX(t){return this.rotateOnAxis(xs,t)}rotateY(t){return this.rotateOnAxis(_s,t)}rotateZ(t){return this.rotateOnAxis(ys,t)}translateOnAxis(t,e){return gs.copy(t).applyQuaternion(this.quaternion),this.position.add(gs.multiplyScalar(e)),this}translateX(t){return this.translateOnAxis(xs,t)}translateY(t){return this.translateOnAxis(_s,t)}translateZ(t){return this.translateOnAxis(ys,t)}localToWorld(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(this.matrixWorld)}worldToLocal(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(de.copy(this.matrixWorld).invert())}lookAt(t,e,n){t.isVector3?Dn.copy(t):Dn.set(t,e,n);let i=this.parent;this.updateWorldMatrix(!0,!1),dn.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?de.lookAt(dn,Dn,this.up):de.lookAt(Dn,dn,this.up),this.quaternion.setFromRotationMatrix(de),i&&(de.extractRotation(i.matrixWorld),nn.setFromRotationMatrix(de),this.quaternion.premultiply(nn.invert()))}add(t){if(arguments.length>1){for(let e=0;e<arguments.length;e++)this.add(arguments[e]);return this}return t===this?(console.error("THREE.Object3D.add: object can't be added as a child of itself.",t),this):(t&&t.isObject3D?(t.removeFromParent(),t.parent=this,this.children.push(t),t.dispatchEvent(vs),sn.child=t,this.dispatchEvent(sn),sn.child=null):console.error("THREE.Object3D.add: object not an instance of THREE.Object3D.",t),this)}remove(t){if(arguments.length>1){for(let n=0;n<arguments.length;n++)this.remove(arguments[n]);return this}let e=this.children.indexOf(t);return e!==-1&&(t.parent=null,this.children.splice(e,1),t.dispatchEvent(Lr),li.child=t,this.dispatchEvent(li),li.child=null),this}removeFromParent(){let t=this.parent;return t!==null&&t.remove(this),this}clear(){return this.remove(...this.children)}attach(t){return this.updateWorldMatrix(!0,!1),de.copy(this.matrixWorld).invert(),t.parent!==null&&(t.parent.updateWorldMatrix(!0,!1),de.multiply(t.parent.matrixWorld)),t.applyMatrix4(de),t.removeFromParent(),t.parent=this,this.children.push(t),t.updateWorldMatrix(!1,!0),t.dispatchEvent(vs),sn.child=t,this.dispatchEvent(sn),sn.child=null,this}getObjectById(t){return this.getObjectByProperty("id",t)}getObjectByName(t){return this.getObjectByProperty("name",t)}getObjectByProperty(t,e){if(this[t]===e)return this;for(let n=0,i=this.children.length;n<i;n++){let o=this.children[n].getObjectByProperty(t,e);if(o!==void 0)return o}}getObjectsByProperty(t,e,n=[]){this[t]===e&&n.push(this);let i=this.children;for(let r=0,o=i.length;r<o;r++)i[r].getObjectsByProperty(t,e,n);return n}getWorldPosition(t){return this.updateWorldMatrix(!0,!1),t.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(dn,t,Ir),t}getWorldScale(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(dn,Dr,t),t}getWorldDirection(t){this.updateWorldMatrix(!0,!1);let e=this.matrixWorld.elements;return t.set(e[8],e[9],e[10]).normalize()}raycast(){}traverse(t){t(this);let e=this.children;for(let n=0,i=e.length;n<i;n++)e[n].traverse(t)}traverseVisible(t){if(this.visible===!1)return;t(this);let e=this.children;for(let n=0,i=e.length;n<i;n++)e[n].traverseVisible(t)}traverseAncestors(t){let e=this.parent;e!==null&&(t(e),e.traverseAncestors(t))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale),this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(t){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||t)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,t=!0);let e=this.children;for(let n=0,i=e.length;n<i;n++)e[n].updateMatrixWorld(t)}updateWorldMatrix(t,e){let n=this.parent;if(t===!0&&n!==null&&n.updateWorldMatrix(!0,!1),this.matrixAutoUpdate&&this.updateMatrix(),this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),e===!0){let i=this.children;for(let r=0,o=i.length;r<o;r++)i[r].updateWorldMatrix(!1,!0)}}toJSON(t){let e=t===void 0||typeof t=="string",n={};e&&(t={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},n.metadata={version:4.6,type:"Object",generator:"Object3D.toJSON"});let i={};i.uuid=this.uuid,i.type=this.type,this.name!==""&&(i.name=this.name),this.castShadow===!0&&(i.castShadow=!0),this.receiveShadow===!0&&(i.receiveShadow=!0),this.visible===!1&&(i.visible=!1),this.frustumCulled===!1&&(i.frustumCulled=!1),this.renderOrder!==0&&(i.renderOrder=this.renderOrder),Object.keys(this.userData).length>0&&(i.userData=this.userData),i.layers=this.layers.mask,i.matrix=this.matrix.toArray(),i.up=this.up.toArray(),this.matrixAutoUpdate===!1&&(i.matrixAutoUpdate=!1),this.isInstancedMesh&&(i.type="InstancedMesh",i.count=this.count,i.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(i.instanceColor=this.instanceColor.toJSON())),this.isBatchedMesh&&(i.type="BatchedMesh",i.perObjectFrustumCulled=this.perObjectFrustumCulled,i.sortObjects=this.sortObjects,i.drawRanges=this._drawRanges,i.reservedRanges=this._reservedRanges,i.visibility=this._visibility,i.active=this._active,i.bounds=this._bounds.map(a=>({boxInitialized:a.boxInitialized,boxMin:a.box.min.toArray(),boxMax:a.box.max.toArray(),sphereInitialized:a.sphereInitialized,sphereRadius:a.sphere.radius,sphereCenter:a.sphere.center.toArray()})),i.maxInstanceCount=this._maxInstanceCount,i.maxVertexCount=this._maxVertexCount,i.maxIndexCount=this._maxIndexCount,i.geometryInitialized=this._geometryInitialized,i.geometryCount=this._geometryCount,i.matricesTexture=this._matricesTexture.toJSON(t),this._colorsTexture!==null&&(i.colorsTexture=this._colorsTexture.toJSON(t)),this.boundingSphere!==null&&(i.boundingSphere={center:i.boundingSphere.center.toArray(),radius:i.boundingSphere.radius}),this.boundingBox!==null&&(i.boundingBox={min:i.boundingBox.min.toArray(),max:i.boundingBox.max.toArray()}));function r(a,c){return a[c.uuid]===void 0&&(a[c.uuid]=c.toJSON(t)),c.uuid}if(this.isScene)this.background&&(this.background.isColor?i.background=this.background.toJSON():this.background.isTexture&&(i.background=this.background.toJSON(t).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(i.environment=this.environment.toJSON(t).uuid);else if(this.isMesh||this.isLine||this.isPoints){i.geometry=r(t.geometries,this.geometry);let a=this.geometry.parameters;if(a!==void 0&&a.shapes!==void 0){let c=a.shapes;if(Array.isArray(c))for(let l=0,h=c.length;l<h;l++){let u=c[l];r(t.shapes,u)}else r(t.shapes,c)}}if(this.isSkinnedMesh&&(i.bindMode=this.bindMode,i.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(r(t.skeletons,this.skeleton),i.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){let a=[];for(let c=0,l=this.material.length;c<l;c++)a.push(r(t.materials,this.material[c]));i.material=a}else i.material=r(t.materials,this.material);if(this.children.length>0){i.children=[];for(let a=0;a<this.children.length;a++)i.children.push(this.children[a].toJSON(t).object)}if(this.animations.length>0){i.animations=[];for(let a=0;a<this.animations.length;a++){let c=this.animations[a];i.animations.push(r(t.animations,c))}}if(e){let a=o(t.geometries),c=o(t.materials),l=o(t.textures),h=o(t.images),u=o(t.shapes),f=o(t.skeletons),d=o(t.animations),p=o(t.nodes);a.length>0&&(n.geometries=a),c.length>0&&(n.materials=c),l.length>0&&(n.textures=l),h.length>0&&(n.images=h),u.length>0&&(n.shapes=u),f.length>0&&(n.skeletons=f),d.length>0&&(n.animations=d),p.length>0&&(n.nodes=p)}return n.object=i,n;function o(a){let c=[];for(let l in a){let h=a[l];delete h.metadata,c.push(h)}return c}}clone(t){return new this.constructor().copy(this,t)}copy(t,e=!0){if(this.name=t.name,this.up.copy(t.up),this.position.copy(t.position),this.rotation.order=t.rotation.order,this.quaternion.copy(t.quaternion),this.scale.copy(t.scale),this.matrix.copy(t.matrix),this.matrixWorld.copy(t.matrixWorld),this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrixWorldAutoUpdate=t.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=t.matrixWorldNeedsUpdate,this.layers.mask=t.layers.mask,this.visible=t.visible,this.castShadow=t.castShadow,this.receiveShadow=t.receiveShadow,this.frustumCulled=t.frustumCulled,this.renderOrder=t.renderOrder,this.animations=t.animations.slice(),this.userData=JSON.parse(JSON.stringify(t.userData)),e===!0)for(let n=0;n<t.children.length;n++){let i=t.children[n];this.add(i.clone())}return this}};cn.DEFAULT_UP=new L(0,1,0);cn.DEFAULT_MATRIX_AUTO_UPDATE=!0;cn.DEFAULT_MATRIX_WORLD_AUTO_UPDATE=!0;var Ts={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},Ce={h:0,s:0,l:0},Ln={h:0,s:0,l:0};function hi(s,t,e){return e<0&&(e+=1),e>1&&(e-=1),e<1/6?s+(t-s)*6*e:e<1/2?t:e<2/3?s+(t-s)*6*(2/3-e):s}var At=class{constructor(t,e,n){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(t,e,n)}set(t,e,n){if(e===void 0&&n===void 0){let i=t;i&&i.isColor?this.copy(i):typeof i=="number"?this.setHex(i):typeof i=="string"&&this.setStyle(i)}else this.setRGB(t,e,n);return this}setScalar(t){return this.r=t,this.g=t,this.b=t,this}setHex(t,e=ee){return t=Math.floor(t),this.r=(t>>16&255)/255,this.g=(t>>8&255)/255,this.b=(t&255)/255,Jt.toWorkingColorSpace(this,e),this}setRGB(t,e,n,i=Jt.workingColorSpace){return this.r=t,this.g=e,this.b=n,Jt.toWorkingColorSpace(this,i),this}setHSL(t,e,n,i=Jt.workingColorSpace){if(t=Sr(t,1),e=zt(e,0,1),n=zt(n,0,1),e===0)this.r=this.g=this.b=n;else{let r=n<=.5?n*(1+e):n+e-n*e,o=2*n-r;this.r=hi(o,r,t+1/3),this.g=hi(o,r,t),this.b=hi(o,r,t-1/3)}return Jt.toWorkingColorSpace(this,i),this}setStyle(t,e=ee){function n(r){r!==void 0&&parseFloat(r)<1&&console.warn("THREE.Color: Alpha component of "+t+" will be ignored.")}let i;if(i=/^(\w+)\(([^\)]*)\)/.exec(t)){let r,o=i[1],a=i[2];switch(o){case"rgb":case"rgba":if(r=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(a))return n(r[4]),this.setRGB(Math.min(255,parseInt(r[1],10))/255,Math.min(255,parseInt(r[2],10))/255,Math.min(255,parseInt(r[3],10))/255,e);if(r=/^\s*(\d+)\%\s*,\s*(\d+)\%\s*,\s*(\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(a))return n(r[4]),this.setRGB(Math.min(100,parseInt(r[1],10))/100,Math.min(100,parseInt(r[2],10))/100,Math.min(100,parseInt(r[3],10))/100,e);break;case"hsl":case"hsla":if(r=/^\s*(\d*\.?\d+)\s*,\s*(\d*\.?\d+)\%\s*,\s*(\d*\.?\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(a))return n(r[4]),this.setHSL(parseFloat(r[1])/360,parseFloat(r[2])/100,parseFloat(r[3])/100,e);break;default:console.warn("THREE.Color: Unknown color model "+t)}}else if(i=/^\#([A-Fa-f\d]+)$/.exec(t)){let r=i[1],o=r.length;if(o===3)return this.setRGB(parseInt(r.charAt(0),16)/15,parseInt(r.charAt(1),16)/15,parseInt(r.charAt(2),16)/15,e);if(o===6)return this.setHex(parseInt(r,16),e);console.warn("THREE.Color: Invalid hex color "+t)}else if(t&&t.length>0)return this.setColorName(t,e);return this}setColorName(t,e=ee){let n=Ts[t.toLowerCase()];return n!==void 0?this.setHex(n,e):console.warn("THREE.Color: Unknown color "+t),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(t){return this.r=t.r,this.g=t.g,this.b=t.b,this}copySRGBToLinear(t){return this.r=pe(t.r),this.g=pe(t.g),this.b=pe(t.b),this}copyLinearToSRGB(t){return this.r=on(t.r),this.g=on(t.g),this.b=on(t.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(t=ee){return Jt.fromWorkingColorSpace(Dt.copy(this),t),Math.round(zt(Dt.r*255,0,255))*65536+Math.round(zt(Dt.g*255,0,255))*256+Math.round(zt(Dt.b*255,0,255))}getHexString(t=ee){return("000000"+this.getHex(t).toString(16)).slice(-6)}getHSL(t,e=Jt.workingColorSpace){Jt.fromWorkingColorSpace(Dt.copy(this),e);let n=Dt.r,i=Dt.g,r=Dt.b,o=Math.max(n,i,r),a=Math.min(n,i,r),c,l,h=(a+o)/2;if(a===o)c=0,l=0;else{let u=o-a;switch(l=h<=.5?u/(o+a):u/(2-o-a),o){case n:c=(i-r)/u+(i<r?6:0);break;case i:c=(r-n)/u+2;break;case r:c=(n-i)/u+4;break}c/=6}return t.h=c,t.s=l,t.l=h,t}getRGB(t,e=Jt.workingColorSpace){return Jt.fromWorkingColorSpace(Dt.copy(this),e),t.r=Dt.r,t.g=Dt.g,t.b=Dt.b,t}getStyle(t=ee){Jt.fromWorkingColorSpace(Dt.copy(this),t);let e=Dt.r,n=Dt.g,i=Dt.b;return t!==ee?`color(${t} ${e.toFixed(3)} ${n.toFixed(3)} ${i.toFixed(3)})`:`rgb(${Math.round(e*255)},${Math.round(n*255)},${Math.round(i*255)})`}offsetHSL(t,e,n){return this.getHSL(Ce),this.setHSL(Ce.h+t,Ce.s+e,Ce.l+n)}add(t){return this.r+=t.r,this.g+=t.g,this.b+=t.b,this}addColors(t,e){return this.r=t.r+e.r,this.g=t.g+e.g,this.b=t.b+e.b,this}addScalar(t){return this.r+=t,this.g+=t,this.b+=t,this}sub(t){return this.r=Math.max(0,this.r-t.r),this.g=Math.max(0,this.g-t.g),this.b=Math.max(0,this.b-t.b),this}multiply(t){return this.r*=t.r,this.g*=t.g,this.b*=t.b,this}multiplyScalar(t){return this.r*=t,this.g*=t,this.b*=t,this}lerp(t,e){return this.r+=(t.r-this.r)*e,this.g+=(t.g-this.g)*e,this.b+=(t.b-this.b)*e,this}lerpColors(t,e,n){return this.r=t.r+(e.r-t.r)*n,this.g=t.g+(e.g-t.g)*n,this.b=t.b+(e.b-t.b)*n,this}lerpHSL(t,e){this.getHSL(Ce),t.getHSL(Ln);let n=ii(Ce.h,Ln.h,e),i=ii(Ce.s,Ln.s,e),r=ii(Ce.l,Ln.l,e);return this.setHSL(n,i,r),this}setFromVector3(t){return this.r=t.x,this.g=t.y,this.b=t.z,this}applyMatrix3(t){let e=this.r,n=this.g,i=this.b,r=t.elements;return this.r=r[0]*e+r[3]*n+r[6]*i,this.g=r[1]*e+r[4]*n+r[7]*i,this.b=r[2]*e+r[5]*n+r[8]*i,this}equals(t){return t.r===this.r&&t.g===this.g&&t.b===this.b}fromArray(t,e=0){return this.r=t[e],this.g=t[e+1],this.b=t[e+2],this}toArray(t=[],e=0){return t[e]=this.r,t[e+1]=this.g,t[e+2]=this.b,t}fromBufferAttribute(t,e){return this.r=t.getX(e),this.g=t.getY(e),this.b=t.getZ(e),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}},Dt=new At;At.NAMES=Ts;var Mt=new L,Un=new Vt,ae=class{constructor(t,e,n=!1){if(Array.isArray(t))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,this.name="",this.array=t,this.itemSize=e,this.count=t!==void 0?t.length/e:0,this.normalized=n,this.usage=rs,this.updateRanges=[],this.gpuType=Mr,this.version=0}onUploadCallback(){}set needsUpdate(t){t===!0&&this.version++}setUsage(t){return this.usage=t,this}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}copy(t){return this.name=t.name,this.array=new t.array.constructor(t.array),this.itemSize=t.itemSize,this.count=t.count,this.normalized=t.normalized,this.usage=t.usage,this.gpuType=t.gpuType,this}copyAt(t,e,n){t*=this.itemSize,n*=e.itemSize;for(let i=0,r=this.itemSize;i<r;i++)this.array[t+i]=e.array[n+i];return this}copyArray(t){return this.array.set(t),this}applyMatrix3(t){if(this.itemSize===2)for(let e=0,n=this.count;e<n;e++)Un.fromBufferAttribute(this,e),Un.applyMatrix3(t),this.setXY(e,Un.x,Un.y);else if(this.itemSize===3)for(let e=0,n=this.count;e<n;e++)Mt.fromBufferAttribute(this,e),Mt.applyMatrix3(t),this.setXYZ(e,Mt.x,Mt.y,Mt.z);return this}applyMatrix4(t){for(let e=0,n=this.count;e<n;e++)Mt.fromBufferAttribute(this,e),Mt.applyMatrix4(t),this.setXYZ(e,Mt.x,Mt.y,Mt.z);return this}applyNormalMatrix(t){for(let e=0,n=this.count;e<n;e++)Mt.fromBufferAttribute(this,e),Mt.applyNormalMatrix(t),this.setXYZ(e,Mt.x,Mt.y,Mt.z);return this}transformDirection(t){for(let e=0,n=this.count;e<n;e++)Mt.fromBufferAttribute(this,e),Mt.transformDirection(t),this.setXYZ(e,Mt.x,Mt.y,Mt.z);return this}set(t,e=0){return this.array.set(t,e),this}getComponent(t,e){let n=this.array[t*this.itemSize+e];return this.normalized&&(n=hn(n,this.array)),n}setComponent(t,e,n){return this.normalized&&(n=kt(n,this.array)),this.array[t*this.itemSize+e]=n,this}getX(t){let e=this.array[t*this.itemSize];return this.normalized&&(e=hn(e,this.array)),e}setX(t,e){return this.normalized&&(e=kt(e,this.array)),this.array[t*this.itemSize]=e,this}getY(t){let e=this.array[t*this.itemSize+1];return this.normalized&&(e=hn(e,this.array)),e}setY(t,e){return this.normalized&&(e=kt(e,this.array)),this.array[t*this.itemSize+1]=e,this}getZ(t){let e=this.array[t*this.itemSize+2];return this.normalized&&(e=hn(e,this.array)),e}setZ(t,e){return this.normalized&&(e=kt(e,this.array)),this.array[t*this.itemSize+2]=e,this}getW(t){let e=this.array[t*this.itemSize+3];return this.normalized&&(e=hn(e,this.array)),e}setW(t,e){return this.normalized&&(e=kt(e,this.array)),this.array[t*this.itemSize+3]=e,this}setXY(t,e,n){return t*=this.itemSize,this.normalized&&(e=kt(e,this.array),n=kt(n,this.array)),this.array[t+0]=e,this.array[t+1]=n,this}setXYZ(t,e,n,i){return t*=this.itemSize,this.normalized&&(e=kt(e,this.array),n=kt(n,this.array),i=kt(i,this.array)),this.array[t+0]=e,this.array[t+1]=n,this.array[t+2]=i,this}setXYZW(t,e,n,i,r){return t*=this.itemSize,this.normalized&&(e=kt(e,this.array),n=kt(n,this.array),i=kt(i,this.array),r=kt(r,this.array)),this.array[t+0]=e,this.array[t+1]=n,this.array[t+2]=i,this.array[t+3]=r,this}onUpload(t){return this.onUploadCallback=t,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){let t={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return this.name!==""&&(t.name=this.name),this.usage!==rs&&(t.usage=this.usage),t}};var _i=class extends ae{constructor(t,e,n){super(new Uint16Array(t),e,n)}};var yi=class extends ae{constructor(t,e,n){super(new Uint32Array(t),e,n)}};var ge=class extends ae{constructor(t,e,n){super(new Float32Array(t),e,n)}},Ur=0,Zt=new me,ui=new cn,rn=new L,Xt=new Ve,pn=new Ve,Tt=new L,kn=class s extends mn{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:Ur++}),this.uuid=zn(),this.name="",this.type="BufferGeometry",this.index=null,this.indirect=null,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={}}getIndex(){return this.index}setIndex(t){return Array.isArray(t)?this.index=new(wr(t)?yi:_i)(t,1):this.index=t,this}setIndirect(t){return this.indirect=t,this}getIndirect(){return this.indirect}getAttribute(t){return this.attributes[t]}setAttribute(t,e){return this.attributes[t]=e,this}deleteAttribute(t){return delete this.attributes[t],this}hasAttribute(t){return this.attributes[t]!==void 0}addGroup(t,e,n=0){this.groups.push({start:t,count:e,materialIndex:n})}clearGroups(){this.groups=[]}setDrawRange(t,e){this.drawRange.start=t,this.drawRange.count=e}applyMatrix4(t){let e=this.attributes.position;e!==void 0&&(e.applyMatrix4(t),e.needsUpdate=!0);let n=this.attributes.normal;if(n!==void 0){let r=new tt().getNormalMatrix(t);n.applyNormalMatrix(r),n.needsUpdate=!0}let i=this.attributes.tangent;return i!==void 0&&(i.transformDirection(t),i.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this}applyQuaternion(t){return Zt.makeRotationFromQuaternion(t),this.applyMatrix4(Zt),this}rotateX(t){return Zt.makeRotationX(t),this.applyMatrix4(Zt),this}rotateY(t){return Zt.makeRotationY(t),this.applyMatrix4(Zt),this}rotateZ(t){return Zt.makeRotationZ(t),this.applyMatrix4(Zt),this}translate(t,e,n){return Zt.makeTranslation(t,e,n),this.applyMatrix4(Zt),this}scale(t,e,n){return Zt.makeScale(t,e,n),this.applyMatrix4(Zt),this}lookAt(t){return ui.lookAt(t),ui.updateMatrix(),this.applyMatrix4(ui.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(rn).negate(),this.translate(rn.x,rn.y,rn.z),this}setFromPoints(t){let e=this.getAttribute("position");if(e===void 0){let n=[];for(let i=0,r=t.length;i<r;i++){let o=t[i];n.push(o.x,o.y,o.z||0)}this.setAttribute("position",new ge(n,3))}else{for(let n=0,i=e.count;n<i;n++){let r=t[n];e.setXYZ(n,r.x,r.y,r.z||0)}t.length>e.count&&console.warn("THREE.BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry."),e.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new Ve);let t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){console.error("THREE.BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.",this),this.boundingBox.set(new L(-1/0,-1/0,-1/0),new L(1/0,1/0,1/0));return}if(t!==void 0){if(this.boundingBox.setFromBufferAttribute(t),e)for(let n=0,i=e.length;n<i;n++){let r=e[n];Xt.setFromBufferAttribute(r),this.morphTargetsRelative?(Tt.addVectors(this.boundingBox.min,Xt.min),this.boundingBox.expandByPoint(Tt),Tt.addVectors(this.boundingBox.max,Xt.max),this.boundingBox.expandByPoint(Tt)):(this.boundingBox.expandByPoint(Xt.min),this.boundingBox.expandByPoint(Xt.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&console.error('THREE.BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new gi);let t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){console.error("THREE.BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.",this),this.boundingSphere.set(new L,1/0);return}if(t){let n=this.boundingSphere.center;if(Xt.setFromBufferAttribute(t),e)for(let r=0,o=e.length;r<o;r++){let a=e[r];pn.setFromBufferAttribute(a),this.morphTargetsRelative?(Tt.addVectors(Xt.min,pn.min),Xt.expandByPoint(Tt),Tt.addVectors(Xt.max,pn.max),Xt.expandByPoint(Tt)):(Xt.expandByPoint(pn.min),Xt.expandByPoint(pn.max))}Xt.getCenter(n);let i=0;for(let r=0,o=t.count;r<o;r++)Tt.fromBufferAttribute(t,r),i=Math.max(i,n.distanceToSquared(Tt));if(e)for(let r=0,o=e.length;r<o;r++){let a=e[r],c=this.morphTargetsRelative;for(let l=0,h=a.count;l<h;l++)Tt.fromBufferAttribute(a,l),c&&(rn.fromBufferAttribute(t,l),Tt.add(rn)),i=Math.max(i,n.distanceToSquared(Tt))}this.boundingSphere.radius=Math.sqrt(i),isNaN(this.boundingSphere.radius)&&console.error('THREE.BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){let t=this.index,e=this.attributes;if(t===null||e.position===void 0||e.normal===void 0||e.uv===void 0){console.error("THREE.BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}let n=e.position,i=e.normal,r=e.uv;this.hasAttribute("tangent")===!1&&this.setAttribute("tangent",new ae(new Float32Array(4*n.count),4));let o=this.getAttribute("tangent"),a=[],c=[];for(let A=0;A<n.count;A++)a[A]=new L,c[A]=new L;let l=new L,h=new L,u=new L,f=new Vt,d=new Vt,p=new Vt,m=new L,g=new L;function x(A,C,T){l.fromBufferAttribute(n,A),h.fromBufferAttribute(n,C),u.fromBufferAttribute(n,T),f.fromBufferAttribute(r,A),d.fromBufferAttribute(r,C),p.fromBufferAttribute(r,T),h.sub(l),u.sub(l),d.sub(f),p.sub(f);let U=1/(d.x*p.y-p.x*d.y);isFinite(U)&&(m.copy(h).multiplyScalar(p.y).addScaledVector(u,-d.y).multiplyScalar(U),g.copy(u).multiplyScalar(d.x).addScaledVector(h,-p.x).multiplyScalar(U),a[A].add(m),a[C].add(m),a[T].add(m),c[A].add(g),c[C].add(g),c[T].add(g))}let _=this.groups;_.length===0&&(_=[{start:0,count:t.count}]);for(let A=0,C=_.length;A<C;++A){let T=_[A],U=T.start,P=T.count;for(let I=U,D=U+P;I<D;I+=3)x(t.getX(I+0),t.getX(I+1),t.getX(I+2))}let y=new L,w=new L,v=new L,b=new L;function M(A){v.fromBufferAttribute(i,A),b.copy(v);let C=a[A];y.copy(C),y.sub(v.multiplyScalar(v.dot(C))).normalize(),w.crossVectors(b,C);let U=w.dot(c[A])<0?-1:1;o.setXYZW(A,y.x,y.y,y.z,U)}for(let A=0,C=_.length;A<C;++A){let T=_[A],U=T.start,P=T.count;for(let I=U,D=U+P;I<D;I+=3)M(t.getX(I+0)),M(t.getX(I+1)),M(t.getX(I+2))}}computeVertexNormals(){let t=this.index,e=this.getAttribute("position");if(e!==void 0){let n=this.getAttribute("normal");if(n===void 0)n=new ae(new Float32Array(e.count*3),3),this.setAttribute("normal",n);else for(let f=0,d=n.count;f<d;f++)n.setXYZ(f,0,0,0);let i=new L,r=new L,o=new L,a=new L,c=new L,l=new L,h=new L,u=new L;if(t)for(let f=0,d=t.count;f<d;f+=3){let p=t.getX(f+0),m=t.getX(f+1),g=t.getX(f+2);i.fromBufferAttribute(e,p),r.fromBufferAttribute(e,m),o.fromBufferAttribute(e,g),h.subVectors(o,r),u.subVectors(i,r),h.cross(u),a.fromBufferAttribute(n,p),c.fromBufferAttribute(n,m),l.fromBufferAttribute(n,g),a.add(h),c.add(h),l.add(h),n.setXYZ(p,a.x,a.y,a.z),n.setXYZ(m,c.x,c.y,c.z),n.setXYZ(g,l.x,l.y,l.z)}else for(let f=0,d=e.count;f<d;f+=3)i.fromBufferAttribute(e,f+0),r.fromBufferAttribute(e,f+1),o.fromBufferAttribute(e,f+2),h.subVectors(o,r),u.subVectors(i,r),h.cross(u),n.setXYZ(f+0,h.x,h.y,h.z),n.setXYZ(f+1,h.x,h.y,h.z),n.setXYZ(f+2,h.x,h.y,h.z);this.normalizeNormals(),n.needsUpdate=!0}}normalizeNormals(){let t=this.attributes.normal;for(let e=0,n=t.count;e<n;e++)Tt.fromBufferAttribute(t,e),Tt.normalize(),t.setXYZ(e,Tt.x,Tt.y,Tt.z)}toNonIndexed(){function t(a,c){let l=a.array,h=a.itemSize,u=a.normalized,f=new l.constructor(c.length*h),d=0,p=0;for(let m=0,g=c.length;m<g;m++){a.isInterleavedBufferAttribute?d=c[m]*a.data.stride+a.offset:d=c[m]*h;for(let x=0;x<h;x++)f[p++]=l[d++]}return new ae(f,h,u)}if(this.index===null)return console.warn("THREE.BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;let e=new s,n=this.index.array,i=this.attributes;for(let a in i){let c=i[a],l=t(c,n);e.setAttribute(a,l)}let r=this.morphAttributes;for(let a in r){let c=[],l=r[a];for(let h=0,u=l.length;h<u;h++){let f=l[h],d=t(f,n);c.push(d)}e.morphAttributes[a]=c}e.morphTargetsRelative=this.morphTargetsRelative;let o=this.groups;for(let a=0,c=o.length;a<c;a++){let l=o[a];e.addGroup(l.start,l.count,l.materialIndex)}return e}toJSON(){let t={metadata:{version:4.6,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(t.uuid=this.uuid,t.type=this.type,this.name!==""&&(t.name=this.name),Object.keys(this.userData).length>0&&(t.userData=this.userData),this.parameters!==void 0){let c=this.parameters;for(let l in c)c[l]!==void 0&&(t[l]=c[l]);return t}t.data={attributes:{}};let e=this.index;e!==null&&(t.data.index={type:e.array.constructor.name,array:Array.prototype.slice.call(e.array)});let n=this.attributes;for(let c in n){let l=n[c];t.data.attributes[c]=l.toJSON(t.data)}let i={},r=!1;for(let c in this.morphAttributes){let l=this.morphAttributes[c],h=[];for(let u=0,f=l.length;u<f;u++){let d=l[u];h.push(d.toJSON(t.data))}h.length>0&&(i[c]=h,r=!0)}r&&(t.data.morphAttributes=i,t.data.morphTargetsRelative=this.morphTargetsRelative);let o=this.groups;o.length>0&&(t.data.groups=JSON.parse(JSON.stringify(o)));let a=this.boundingSphere;return a!==null&&(t.data.boundingSphere={center:a.center.toArray(),radius:a.radius}),t}clone(){return new this.constructor().copy(this)}copy(t){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;let e={};this.name=t.name;let n=t.index;n!==null&&this.setIndex(n.clone(e));let i=t.attributes;for(let l in i){let h=i[l];this.setAttribute(l,h.clone(e))}let r=t.morphAttributes;for(let l in r){let h=[],u=r[l];for(let f=0,d=u.length;f<d;f++)h.push(u[f].clone(e));this.morphAttributes[l]=h}this.morphTargetsRelative=t.morphTargetsRelative;let o=t.groups;for(let l=0,h=o.length;l<h;l++){let u=o[l];this.addGroup(u.start,u.count,u.materialIndex)}let a=t.boundingBox;a!==null&&(this.boundingBox=a.clone());let c=t.boundingSphere;return c!==null&&(this.boundingSphere=c.clone()),this.drawRange.start=t.drawRange.start,this.drawRange.count=t.drawRange.count,this.userData=t.userData,this}dispose(){this.dispatchEvent({type:"dispose"})}};function Nr(s){let t={};for(let e in s){t[e]={};for(let n in s[e]){let i=s[e][n];i&&(i.isColor||i.isMatrix3||i.isMatrix4||i.isVector2||i.isVector3||i.isVector4||i.isTexture||i.isQuaternion)?i.isRenderTargetTexture?(console.warn("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),t[e][n]=null):t[e][n]=i.clone():Array.isArray(i)?t[e][n]=i.slice():t[e][n]=i}}return t}function Bt(s){let t={};for(let e=0;e<s.length;e++){let n=Nr(s[e]);for(let i in n)t[i]=n[i]}return t}var Fr=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,Or=`#ifdef USE_ALPHAHASH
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
#endif`,kr=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,Br=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,zr=`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,Vr=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,Hr=`#ifdef USE_AOMAP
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
#endif`,Gr=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,Wr=`#ifdef USE_BATCHING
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
#endif`,Xr=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,qr=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,Yr=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,Zr=`float G_BlinnPhong_Implicit( ) {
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
} // validated`,Jr=`#ifdef USE_IRIDESCENCE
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
#endif`,$r=`#ifdef USE_BUMPMAP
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
#endif`,Kr=`#if NUM_CLIPPING_PLANES > 0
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
#endif`,Qr=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,jr=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,ta=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,ea=`#if defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#elif defined( USE_COLOR )
	diffuseColor.rgb *= vColor;
#endif`,na=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR )
	varying vec3 vColor;
#endif`,ia=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec3 vColor;
#endif`,sa=`#if defined( USE_COLOR_ALPHA )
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
#endif`,ra=`#define PI 3.141592653589793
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
} // validated`,aa=`#ifdef ENVMAP_TYPE_CUBE_UV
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
#endif`,oa=`vec3 transformedNormal = objectNormal;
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
#endif`,ca=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,la=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,ha=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,ua=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,fa="gl_FragColor = linearToOutputTexel( gl_FragColor );",da=`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,pa=`#ifdef USE_ENVMAP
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
#endif`,ma=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform float flipEnvMap;
	uniform mat3 envMapRotation;
	#ifdef ENVMAP_TYPE_CUBE
		uniform samplerCube envMap;
	#else
		uniform sampler2D envMap;
	#endif
	
#endif`,ga=`#ifdef USE_ENVMAP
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
#endif`,xa=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,_a=`#ifdef USE_ENVMAP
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
#endif`,ya=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,va=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,Ma=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,ba=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,Sa=`#ifdef USE_GRADIENTMAP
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
}`,wa=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,Aa=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,Ta=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,Ea=`uniform bool receiveShadow;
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
#endif`,Ca=`#ifdef USE_ENVMAP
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
#endif`,Ra=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,Pa=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,Ia=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,Da=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,La=`PhysicalMaterial material;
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
#endif`,Ua=`struct PhysicalMaterial {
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
}`,Na=`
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
#endif`,Fa=`#if defined( RE_IndirectDiffuse )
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
#endif`,Oa=`#if defined( RE_IndirectDiffuse )
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,ka=`#if defined( USE_LOGDEPTHBUF )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,Ba=`#if defined( USE_LOGDEPTHBUF )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,za=`#ifdef USE_LOGDEPTHBUF
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,Va=`#ifdef USE_LOGDEPTHBUF
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,Ha=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,Ga=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,Wa=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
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
#endif`,Xa=`#if defined( USE_POINTS_UV )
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
#endif`,qa=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,Ya=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,Za=`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,Ja=`#if defined( USE_MORPHCOLORS )
	vColor *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,$a=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,Ka=`#ifdef USE_MORPHTARGETS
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
#endif`,Qa=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,ja=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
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
vec3 nonPerturbedNormal = normal;`,to=`#ifdef USE_NORMALMAP_OBJECTSPACE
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
#endif`,eo=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,no=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,io=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
	#endif
#endif`,so=`#ifdef USE_NORMALMAP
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
#endif`,ro=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,ao=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,oo=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,co=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,lo=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,ho=`vec3 packNormalToRGB( const in vec3 normal ) {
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
}`,uo=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,fo=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,po=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,mo=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,go=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,xo=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,_o=`#if NUM_SPOT_LIGHT_COORDS > 0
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
#endif`,yo=`#if NUM_SPOT_LIGHT_COORDS > 0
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
#endif`,vo=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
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
#endif`,Mo=`float getShadowMask() {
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
}`,bo=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,So=`#ifdef USE_SKINNING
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
#endif`,wo=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,Ao=`#ifdef USE_SKINNING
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
#endif`,To=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,Eo=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,Co=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,Ro=`#ifndef saturate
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
vec3 CustomToneMapping( vec3 color ) { return color; }`,Po=`#ifdef USE_TRANSMISSION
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
#endif`,Io=`#ifdef USE_TRANSMISSION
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
#endif`,Do=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,Lo=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,Uo=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,No=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`,Fo=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,Oo=`uniform sampler2D t2D;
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
}`,ko=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,Bo=`#ifdef ENVMAP_TYPE_CUBE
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
}`,zo=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,Vo=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Ho=`#include <common>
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
}`,Go=`#if DEPTH_PACKING == 3200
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
}`,Wo=`#define DISTANCE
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
}`,Xo=`#define DISTANCE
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
}`,qo=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,Yo=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Zo=`uniform float scale;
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
}`,Jo=`uniform vec3 diffuse;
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
}`,$o=`#include <common>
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
}`,Ko=`uniform vec3 diffuse;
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
}`,Qo=`#define LAMBERT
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
}`,jo=`#define LAMBERT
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
}`,tc=`#define MATCAP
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
}`,ec=`#define MATCAP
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
}`,nc=`#define NORMAL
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
}`,ic=`#define NORMAL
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
}`,sc=`#define PHONG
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
}`,rc=`#define PHONG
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
}`,ac=`#define STANDARD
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
}`,oc=`#define STANDARD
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
}`,cc=`#define TOON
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
}`,lc=`#define TOON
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
}`,hc=`uniform float size;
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
}`,uc=`uniform vec3 diffuse;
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
}`,fc=`#include <common>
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
}`,dc=`uniform vec3 color;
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
}`,pc=`uniform float rotation;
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
}`,mc=`uniform vec3 diffuse;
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
}`,nt={alphahash_fragment:Fr,alphahash_pars_fragment:Or,alphamap_fragment:kr,alphamap_pars_fragment:Br,alphatest_fragment:zr,alphatest_pars_fragment:Vr,aomap_fragment:Hr,aomap_pars_fragment:Gr,batching_pars_vertex:Wr,batching_vertex:Xr,begin_vertex:qr,beginnormal_vertex:Yr,bsdfs:Zr,iridescence_fragment:Jr,bumpmap_pars_fragment:$r,clipping_planes_fragment:Kr,clipping_planes_pars_fragment:Qr,clipping_planes_pars_vertex:jr,clipping_planes_vertex:ta,color_fragment:ea,color_pars_fragment:na,color_pars_vertex:ia,color_vertex:sa,common:ra,cube_uv_reflection_fragment:aa,defaultnormal_vertex:oa,displacementmap_pars_vertex:ca,displacementmap_vertex:la,emissivemap_fragment:ha,emissivemap_pars_fragment:ua,colorspace_fragment:fa,colorspace_pars_fragment:da,envmap_fragment:pa,envmap_common_pars_fragment:ma,envmap_pars_fragment:ga,envmap_pars_vertex:xa,envmap_physical_pars_fragment:Ca,envmap_vertex:_a,fog_vertex:ya,fog_pars_vertex:va,fog_fragment:Ma,fog_pars_fragment:ba,gradientmap_pars_fragment:Sa,lightmap_pars_fragment:wa,lights_lambert_fragment:Aa,lights_lambert_pars_fragment:Ta,lights_pars_begin:Ea,lights_toon_fragment:Ra,lights_toon_pars_fragment:Pa,lights_phong_fragment:Ia,lights_phong_pars_fragment:Da,lights_physical_fragment:La,lights_physical_pars_fragment:Ua,lights_fragment_begin:Na,lights_fragment_maps:Fa,lights_fragment_end:Oa,logdepthbuf_fragment:ka,logdepthbuf_pars_fragment:Ba,logdepthbuf_pars_vertex:za,logdepthbuf_vertex:Va,map_fragment:Ha,map_pars_fragment:Ga,map_particle_fragment:Wa,map_particle_pars_fragment:Xa,metalnessmap_fragment:qa,metalnessmap_pars_fragment:Ya,morphinstance_vertex:Za,morphcolor_vertex:Ja,morphnormal_vertex:$a,morphtarget_pars_vertex:Ka,morphtarget_vertex:Qa,normal_fragment_begin:ja,normal_fragment_maps:to,normal_pars_fragment:eo,normal_pars_vertex:no,normal_vertex:io,normalmap_pars_fragment:so,clearcoat_normal_fragment_begin:ro,clearcoat_normal_fragment_maps:ao,clearcoat_pars_fragment:oo,iridescence_pars_fragment:co,opaque_fragment:lo,packing:ho,premultiplied_alpha_fragment:uo,project_vertex:fo,dithering_fragment:po,dithering_pars_fragment:mo,roughnessmap_fragment:go,roughnessmap_pars_fragment:xo,shadowmap_pars_fragment:_o,shadowmap_pars_vertex:yo,shadowmap_vertex:vo,shadowmask_pars_fragment:Mo,skinbase_vertex:bo,skinning_pars_vertex:So,skinning_vertex:wo,skinnormal_vertex:Ao,specularmap_fragment:To,specularmap_pars_fragment:Eo,tonemapping_fragment:Co,tonemapping_pars_fragment:Ro,transmission_fragment:Po,transmission_pars_fragment:Io,uv_pars_fragment:Do,uv_pars_vertex:Lo,uv_vertex:Uo,worldpos_vertex:No,background_vert:Fo,background_frag:Oo,backgroundCube_vert:ko,backgroundCube_frag:Bo,cube_vert:zo,cube_frag:Vo,depth_vert:Ho,depth_frag:Go,distanceRGBA_vert:Wo,distanceRGBA_frag:Xo,equirect_vert:qo,equirect_frag:Yo,linedashed_vert:Zo,linedashed_frag:Jo,meshbasic_vert:$o,meshbasic_frag:Ko,meshlambert_vert:Qo,meshlambert_frag:jo,meshmatcap_vert:tc,meshmatcap_frag:ec,meshnormal_vert:nc,meshnormal_frag:ic,meshphong_vert:sc,meshphong_frag:rc,meshphysical_vert:ac,meshphysical_frag:oc,meshtoon_vert:cc,meshtoon_frag:lc,points_vert:hc,points_frag:uc,shadow_vert:fc,shadow_frag:dc,sprite_vert:pc,sprite_frag:mc},O={common:{diffuse:{value:new At(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new tt},alphaMap:{value:null},alphaMapTransform:{value:new tt},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new tt}},envmap:{envMap:{value:null},envMapRotation:{value:new tt},flipEnvMap:{value:-1},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new tt}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new tt}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new tt},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new tt},normalScale:{value:new Vt(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new tt},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new tt}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new tt}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new tt}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new At(16777215)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMap:{value:[]},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotShadowMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMap:{value:[]},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null}},points:{diffuse:{value:new At(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new tt},alphaTest:{value:0},uvTransform:{value:new tt}},sprite:{diffuse:{value:new At(16777215)},opacity:{value:1},center:{value:new Vt(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new tt},alphaMap:{value:null},alphaMapTransform:{value:new tt},alphaTest:{value:0}}},Ms={basic:{uniforms:Bt([O.common,O.specularmap,O.envmap,O.aomap,O.lightmap,O.fog]),vertexShader:nt.meshbasic_vert,fragmentShader:nt.meshbasic_frag},lambert:{uniforms:Bt([O.common,O.specularmap,O.envmap,O.aomap,O.lightmap,O.emissivemap,O.bumpmap,O.normalmap,O.displacementmap,O.fog,O.lights,{emissive:{value:new At(0)}}]),vertexShader:nt.meshlambert_vert,fragmentShader:nt.meshlambert_frag},phong:{uniforms:Bt([O.common,O.specularmap,O.envmap,O.aomap,O.lightmap,O.emissivemap,O.bumpmap,O.normalmap,O.displacementmap,O.fog,O.lights,{emissive:{value:new At(0)},specular:{value:new At(1118481)},shininess:{value:30}}]),vertexShader:nt.meshphong_vert,fragmentShader:nt.meshphong_frag},standard:{uniforms:Bt([O.common,O.envmap,O.aomap,O.lightmap,O.emissivemap,O.bumpmap,O.normalmap,O.displacementmap,O.roughnessmap,O.metalnessmap,O.fog,O.lights,{emissive:{value:new At(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:nt.meshphysical_vert,fragmentShader:nt.meshphysical_frag},toon:{uniforms:Bt([O.common,O.aomap,O.lightmap,O.emissivemap,O.bumpmap,O.normalmap,O.displacementmap,O.gradientmap,O.fog,O.lights,{emissive:{value:new At(0)}}]),vertexShader:nt.meshtoon_vert,fragmentShader:nt.meshtoon_frag},matcap:{uniforms:Bt([O.common,O.bumpmap,O.normalmap,O.displacementmap,O.fog,{matcap:{value:null}}]),vertexShader:nt.meshmatcap_vert,fragmentShader:nt.meshmatcap_frag},points:{uniforms:Bt([O.points,O.fog]),vertexShader:nt.points_vert,fragmentShader:nt.points_frag},dashed:{uniforms:Bt([O.common,O.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:nt.linedashed_vert,fragmentShader:nt.linedashed_frag},depth:{uniforms:Bt([O.common,O.displacementmap]),vertexShader:nt.depth_vert,fragmentShader:nt.depth_frag},normal:{uniforms:Bt([O.common,O.bumpmap,O.normalmap,O.displacementmap,{opacity:{value:1}}]),vertexShader:nt.meshnormal_vert,fragmentShader:nt.meshnormal_frag},sprite:{uniforms:Bt([O.sprite,O.fog]),vertexShader:nt.sprite_vert,fragmentShader:nt.sprite_frag},background:{uniforms:{uvTransform:{value:new tt},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:nt.background_vert,fragmentShader:nt.background_frag},backgroundCube:{uniforms:{envMap:{value:null},flipEnvMap:{value:-1},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new tt}},vertexShader:nt.backgroundCube_vert,fragmentShader:nt.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:nt.cube_vert,fragmentShader:nt.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:nt.equirect_vert,fragmentShader:nt.equirect_frag},distanceRGBA:{uniforms:Bt([O.common,O.displacementmap,{referencePosition:{value:new L},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:nt.distanceRGBA_vert,fragmentShader:nt.distanceRGBA_frag},shadow:{uniforms:Bt([O.lights,O.fog,{color:{value:new At(0)},opacity:{value:1}}]),vertexShader:nt.shadow_vert,fragmentShader:nt.shadow_frag}};Ms.physical={uniforms:Bt([Ms.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new tt},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new tt},clearcoatNormalScale:{value:new Vt(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new tt},dispersion:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new tt},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new tt},sheen:{value:0},sheenColor:{value:new At(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new tt},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new tt},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new tt},transmissionSamplerSize:{value:new Vt},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new tt},attenuationDistance:{value:0},attenuationColor:{value:new At(0)},specularColor:{value:new At(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new tt},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new tt},anisotropyVector:{value:new Vt},anisotropyMap:{value:null},anisotropyMapTransform:{value:new tt}}]),vertexShader:nt.meshphysical_vert,fragmentShader:nt.meshphysical_frag};var ze=(1+Math.sqrt(5))/2,an=1/ze,Qc=[new L(-ze,an,0),new L(ze,an,0),new L(-an,0,ze),new L(an,0,ze),new L(0,ze,-an),new L(0,ze,an),new L(-1,1,-1),new L(1,1,-1),new L(-1,1,1),new L(1,1,1)];var jc=new Float32Array(16),tl=new Float32Array(9),el=new Float32Array(4);var nl={[qi]:Yi,[Zi]:Qi,[$i]:ji,[Ji]:Ki,[Yi]:qi,[Qi]:Zi,[ji]:$i,[Ki]:Ji};function Nn(s,t,e){return!s||!e&&s.constructor===t?s:typeof t.BYTES_PER_ELEMENT=="number"?new t(s):Array.prototype.slice.call(s)}function gc(s){return ArrayBuffer.isView(s)&&!(s instanceof DataView)}var ln=class{constructor(t,e,n,i){this.parameterPositions=t,this._cachedIndex=0,this.resultBuffer=i!==void 0?i:new e.constructor(n),this.sampleValues=e,this.valueSize=n,this.settings=null,this.DefaultSettings_={}}evaluate(t){let e=this.parameterPositions,n=this._cachedIndex,i=e[n],r=e[n-1];n:{t:{let o;e:{i:if(!(t<i)){for(let a=n+2;;){if(i===void 0){if(t<r)break i;return n=e.length,this._cachedIndex=n,this.copySampleValue_(n-1)}if(n===a)break;if(r=i,i=e[++n],t<i)break t}o=e.length;break e}if(!(t>=r)){let a=e[1];t<a&&(n=2,r=a);for(let c=n-2;;){if(r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(n===c)break;if(i=r,r=e[--n-1],t>=r)break t}o=n,n=0;break e}break n}for(;n<o;){let a=n+o>>>1;t<e[a]?o=a:n=a+1}if(i=e[n],r=e[n-1],r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(i===void 0)return n=e.length,this._cachedIndex=n,this.copySampleValue_(n-1)}this._cachedIndex=n,this.intervalChanged_(n,r,i)}return this.interpolate_(n,r,t,i)}getSettings_(){return this.settings||this.DefaultSettings_}copySampleValue_(t){let e=this.resultBuffer,n=this.sampleValues,i=this.valueSize,r=t*i;for(let o=0;o!==i;++o)e[o]=n[r+o];return e}interpolate_(){throw new Error("call to abstract method")}intervalChanged_(){}},vi=class extends ln{constructor(t,e,n,i){super(t,e,n,i),this._weightPrev=-0,this._offsetPrev=-0,this._weightNext=-0,this._offsetNext=-0,this.DefaultSettings_={endingStart:ns,endingEnd:ns}}intervalChanged_(t,e,n){let i=this.parameterPositions,r=t-2,o=t+1,a=i[r],c=i[o];if(a===void 0)switch(this.getSettings_().endingStart){case is:r=t,a=2*e-n;break;case ss:r=i.length-2,a=e+i[r]-i[r+1];break;default:r=t,a=n}if(c===void 0)switch(this.getSettings_().endingEnd){case is:o=t,c=2*n-e;break;case ss:o=1,c=n+i[1]-i[0];break;default:o=t-1,c=e}let l=(n-e)*.5,h=this.valueSize;this._weightPrev=l/(e-a),this._weightNext=l/(c-n),this._offsetPrev=r*h,this._offsetNext=o*h}interpolate_(t,e,n,i){let r=this.resultBuffer,o=this.sampleValues,a=this.valueSize,c=t*a,l=c-a,h=this._offsetPrev,u=this._offsetNext,f=this._weightPrev,d=this._weightNext,p=(n-e)/(i-e),m=p*p,g=m*p,x=-f*g+2*f*m-f*p,_=(1+f)*g+(-1.5-2*f)*m+(-.5+f)*p+1,y=(-1-d)*g+(1.5+d)*m+.5*p,w=d*g-d*m;for(let v=0;v!==a;++v)r[v]=x*o[h+v]+_*o[l+v]+y*o[c+v]+w*o[u+v];return r}},Mi=class extends ln{constructor(t,e,n,i){super(t,e,n,i)}interpolate_(t,e,n,i){let r=this.resultBuffer,o=this.sampleValues,a=this.valueSize,c=t*a,l=c-a,h=(n-e)/(i-e),u=1-h;for(let f=0;f!==a;++f)r[f]=o[l+f]*u+o[c+f]*h;return r}},bi=class extends ln{constructor(t,e,n,i){super(t,e,n,i)}interpolate_(t){return this.copySampleValue_(t-1)}},ne=class{constructor(t,e,n,i){if(t===void 0)throw new Error("THREE.KeyframeTrack: track name is undefined");if(e===void 0||e.length===0)throw new Error("THREE.KeyframeTrack: no keyframes in track named "+t);this.name=t,this.times=Nn(e,this.TimeBufferType),this.values=Nn(n,this.ValueBufferType),this.setInterpolation(i||this.DefaultInterpolation)}static toJSON(t){let e=t.constructor,n;if(e.toJSON!==this.toJSON)n=e.toJSON(t);else{n={name:t.name,times:Nn(t.times,Array),values:Nn(t.values,Array)};let i=t.getInterpolation();i!==t.DefaultInterpolation&&(n.interpolation=i)}return n.type=t.ValueTypeName,n}InterpolantFactoryMethodDiscrete(t){return new bi(this.times,this.values,this.getValueSize(),t)}InterpolantFactoryMethodLinear(t){return new Mi(this.times,this.values,this.getValueSize(),t)}InterpolantFactoryMethodSmooth(t){return new vi(this.times,this.values,this.getValueSize(),t)}setInterpolation(t){let e;switch(t){case Fn:e=this.InterpolantFactoryMethodDiscrete;break;case fi:e=this.InterpolantFactoryMethodLinear;break;case ni:e=this.InterpolantFactoryMethodSmooth;break}if(e===void 0){let n="unsupported interpolation for "+this.ValueTypeName+" keyframe track named "+this.name;if(this.createInterpolant===void 0)if(t!==this.DefaultInterpolation)this.setInterpolation(this.DefaultInterpolation);else throw new Error(n);return console.warn("THREE.KeyframeTrack:",n),this}return this.createInterpolant=e,this}getInterpolation(){switch(this.createInterpolant){case this.InterpolantFactoryMethodDiscrete:return Fn;case this.InterpolantFactoryMethodLinear:return fi;case this.InterpolantFactoryMethodSmooth:return ni}}getValueSize(){return this.values.length/this.times.length}shift(t){if(t!==0){let e=this.times;for(let n=0,i=e.length;n!==i;++n)e[n]+=t}return this}scale(t){if(t!==1){let e=this.times;for(let n=0,i=e.length;n!==i;++n)e[n]*=t}return this}trim(t,e){let n=this.times,i=n.length,r=0,o=i-1;for(;r!==i&&n[r]<t;)++r;for(;o!==-1&&n[o]>e;)--o;if(++o,r!==0||o!==i){r>=o&&(o=Math.max(o,1),r=o-1);let a=this.getValueSize();this.times=n.slice(r,o),this.values=this.values.slice(r*a,o*a)}return this}validate(){let t=!0,e=this.getValueSize();e-Math.floor(e)!==0&&(console.error("THREE.KeyframeTrack: Invalid value size in track.",this),t=!1);let n=this.times,i=this.values,r=n.length;r===0&&(console.error("THREE.KeyframeTrack: Track is empty.",this),t=!1);let o=null;for(let a=0;a!==r;a++){let c=n[a];if(typeof c=="number"&&isNaN(c)){console.error("THREE.KeyframeTrack: Time is not a valid number.",this,a,c),t=!1;break}if(o!==null&&o>c){console.error("THREE.KeyframeTrack: Out of order keys.",this,a,c,o),t=!1;break}o=c}if(i!==void 0&&gc(i))for(let a=0,c=i.length;a!==c;++a){let l=i[a];if(isNaN(l)){console.error("THREE.KeyframeTrack: Value is not a valid number.",this,a,l),t=!1;break}}return t}optimize(){let t=this.times.slice(),e=this.values.slice(),n=this.getValueSize(),i=this.getInterpolation()===ni,r=t.length-1,o=1;for(let a=1;a<r;++a){let c=!1,l=t[a],h=t[a+1];if(l!==h&&(a!==1||l!==t[0]))if(i)c=!0;else{let u=a*n,f=u-n,d=u+n;for(let p=0;p!==n;++p){let m=e[u+p];if(m!==e[f+p]||m!==e[d+p]){c=!0;break}}}if(c){if(a!==o){t[o]=t[a];let u=a*n,f=o*n;for(let d=0;d!==n;++d)e[f+d]=e[u+d]}++o}}if(r>0){t[o]=t[r];for(let a=r*n,c=o*n,l=0;l!==n;++l)e[c+l]=e[a+l];++o}return o!==t.length?(this.times=t.slice(0,o),this.values=e.slice(0,o*n)):(this.times=t,this.values=e),this}clone(){let t=this.times.slice(),e=this.values.slice(),n=this.constructor,i=new n(this.name,t,e);return i.createInterpolant=this.createInterpolant,i}};ne.prototype.TimeBufferType=Float32Array;ne.prototype.ValueBufferType=Float32Array;ne.prototype.DefaultInterpolation=fi;var He=class extends ne{constructor(t,e,n){super(t,e,n)}};He.prototype.ValueTypeName="bool";He.prototype.ValueBufferType=Array;He.prototype.DefaultInterpolation=Fn;He.prototype.InterpolantFactoryMethodLinear=void 0;He.prototype.InterpolantFactoryMethodSmooth=void 0;var Si=class extends ne{};Si.prototype.ValueTypeName="color";var wi=class extends ne{};wi.prototype.ValueTypeName="number";var Ai=class extends ln{constructor(t,e,n,i){super(t,e,n,i)}interpolate_(t,e,n,i){let r=this.resultBuffer,o=this.sampleValues,a=this.valueSize,c=(n-e)/(i-e),l=t*a;for(let h=l+a;l!==h;l+=4)Re.slerpFlat(r,0,o,l-a,o,l,c);return r}},Bn=class extends ne{InterpolantFactoryMethodLinear(t){return new Ai(this.times,this.values,this.getValueSize(),t)}};Bn.prototype.ValueTypeName="quaternion";Bn.prototype.InterpolantFactoryMethodSmooth=void 0;var Ge=class extends ne{constructor(t,e,n){super(t,e,n)}};Ge.prototype.ValueTypeName="string";Ge.prototype.ValueBufferType=Array;Ge.prototype.DefaultInterpolation=Fn;Ge.prototype.InterpolantFactoryMethodLinear=void 0;Ge.prototype.InterpolantFactoryMethodSmooth=void 0;var Ti=class extends ne{};Ti.prototype.ValueTypeName="vector";var Ei=class{constructor(t,e,n){let i=this,r=!1,o=0,a=0,c,l=[];this.onStart=void 0,this.onLoad=t,this.onProgress=e,this.onError=n,this.itemStart=function(h){a++,r===!1&&i.onStart!==void 0&&i.onStart(h,o,a),r=!0},this.itemEnd=function(h){o++,i.onProgress!==void 0&&i.onProgress(h,o,a),o===a&&(r=!1,i.onLoad!==void 0&&i.onLoad())},this.itemError=function(h){i.onError!==void 0&&i.onError(h)},this.resolveURL=function(h){return c?c(h):h},this.setURLModifier=function(h){return c=h,this},this.addHandler=function(h,u){return l.push(h,u),this},this.removeHandler=function(h){let u=l.indexOf(h);return u!==-1&&l.splice(u,2),this},this.getHandler=function(h){for(let u=0,f=l.length;u<f;u+=2){let d=l[u],p=l[u+1];if(d.global&&(d.lastIndex=0),d.test(h))return p}return null}}},xc=new Ei,Ci=class{constructor(t){this.manager=t!==void 0?t:xc,this.crossOrigin="anonymous",this.withCredentials=!1,this.path="",this.resourcePath="",this.requestHeader={}}load(){}loadAsync(t,e){let n=this;return new Promise(function(i,r){n.load(t,i,e,r)})}parse(){}setCrossOrigin(t){return this.crossOrigin=t,this}setWithCredentials(t){return this.withCredentials=t,this}setPath(t){return this.path=t,this}setResourcePath(t){return this.resourcePath=t,this}setRequestHeader(t){return this.requestHeader=t,this}};Ci.DEFAULT_MATERIAL_NAME="__DEFAULT";var Pi="\\[\\]\\.:\\/",_c=new RegExp("["+Pi+"]","g"),Ii="[^"+Pi+"]",yc="[^"+Pi.replace("\\.","")+"]",vc=/((?:WC+[\/:])*)/.source.replace("WC",Ii),Mc=/(WCOD+)?/.source.replace("WCOD",yc),bc=/(?:\.(WC+)(?:\[(.+)\])?)?/.source.replace("WC",Ii),Sc=/\.(WC+)(?:\[(.+)\])?/.source.replace("WC",Ii),wc=new RegExp("^"+vc+Mc+bc+Sc+"$"),Ac=["material","materials","bones","map"],Ri=class{constructor(t,e,n){let i=n||gt.parseTrackName(e);this._targetGroup=t,this._bindings=t.subscribe_(e,i)}getValue(t,e){this.bind();let n=this._targetGroup.nCachedObjects_,i=this._bindings[n];i!==void 0&&i.getValue(t,e)}setValue(t,e){let n=this._bindings;for(let i=this._targetGroup.nCachedObjects_,r=n.length;i!==r;++i)n[i].setValue(t,e)}bind(){let t=this._bindings;for(let e=this._targetGroup.nCachedObjects_,n=t.length;e!==n;++e)t[e].bind()}unbind(){let t=this._bindings;for(let e=this._targetGroup.nCachedObjects_,n=t.length;e!==n;++e)t[e].unbind()}},gt=class s{constructor(t,e,n){this.path=e,this.parsedPath=n||s.parseTrackName(e),this.node=s.findNode(t,this.parsedPath.nodeName),this.rootNode=t,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}static create(t,e,n){return t&&t.isAnimationObjectGroup?new s.Composite(t,e,n):new s(t,e,n)}static sanitizeNodeName(t){return t.replace(/\s/g,"_").replace(_c,"")}static parseTrackName(t){let e=wc.exec(t);if(e===null)throw new Error("PropertyBinding: Cannot parse trackName: "+t);let n={nodeName:e[2],objectName:e[3],objectIndex:e[4],propertyName:e[5],propertyIndex:e[6]},i=n.nodeName&&n.nodeName.lastIndexOf(".");if(i!==void 0&&i!==-1){let r=n.nodeName.substring(i+1);Ac.indexOf(r)!==-1&&(n.nodeName=n.nodeName.substring(0,i),n.objectName=r)}if(n.propertyName===null||n.propertyName.length===0)throw new Error("PropertyBinding: can not parse propertyName from trackName: "+t);return n}static findNode(t,e){if(e===void 0||e===""||e==="."||e===-1||e===t.name||e===t.uuid)return t;if(t.skeleton){let n=t.skeleton.getBoneByName(e);if(n!==void 0)return n}if(t.children){let n=function(r){for(let o=0;o<r.length;o++){let a=r[o];if(a.name===e||a.uuid===e)return a;let c=n(a.children);if(c)return c}return null},i=n(t.children);if(i)return i}return null}_getValue_unavailable(){}_setValue_unavailable(){}_getValue_direct(t,e){t[e]=this.targetObject[this.propertyName]}_getValue_array(t,e){let n=this.resolvedProperty;for(let i=0,r=n.length;i!==r;++i)t[e++]=n[i]}_getValue_arrayElement(t,e){t[e]=this.resolvedProperty[this.propertyIndex]}_getValue_toArray(t,e){this.resolvedProperty.toArray(t,e)}_setValue_direct(t,e){this.targetObject[this.propertyName]=t[e]}_setValue_direct_setNeedsUpdate(t,e){this.targetObject[this.propertyName]=t[e],this.targetObject.needsUpdate=!0}_setValue_direct_setMatrixWorldNeedsUpdate(t,e){this.targetObject[this.propertyName]=t[e],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_array(t,e){let n=this.resolvedProperty;for(let i=0,r=n.length;i!==r;++i)n[i]=t[e++]}_setValue_array_setNeedsUpdate(t,e){let n=this.resolvedProperty;for(let i=0,r=n.length;i!==r;++i)n[i]=t[e++];this.targetObject.needsUpdate=!0}_setValue_array_setMatrixWorldNeedsUpdate(t,e){let n=this.resolvedProperty;for(let i=0,r=n.length;i!==r;++i)n[i]=t[e++];this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_arrayElement(t,e){this.resolvedProperty[this.propertyIndex]=t[e]}_setValue_arrayElement_setNeedsUpdate(t,e){this.resolvedProperty[this.propertyIndex]=t[e],this.targetObject.needsUpdate=!0}_setValue_arrayElement_setMatrixWorldNeedsUpdate(t,e){this.resolvedProperty[this.propertyIndex]=t[e],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_fromArray(t,e){this.resolvedProperty.fromArray(t,e)}_setValue_fromArray_setNeedsUpdate(t,e){this.resolvedProperty.fromArray(t,e),this.targetObject.needsUpdate=!0}_setValue_fromArray_setMatrixWorldNeedsUpdate(t,e){this.resolvedProperty.fromArray(t,e),this.targetObject.matrixWorldNeedsUpdate=!0}_getValue_unbound(t,e){this.bind(),this.getValue(t,e)}_setValue_unbound(t,e){this.bind(),this.setValue(t,e)}bind(){let t=this.node,e=this.parsedPath,n=e.objectName,i=e.propertyName,r=e.propertyIndex;if(t||(t=s.findNode(this.rootNode,e.nodeName),this.node=t),this.getValue=this._getValue_unavailable,this.setValue=this._setValue_unavailable,!t){console.warn("THREE.PropertyBinding: No target node found for track: "+this.path+".");return}if(n){let l=e.objectIndex;switch(n){case"materials":if(!t.material){console.error("THREE.PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!t.material.materials){console.error("THREE.PropertyBinding: Can not bind to material.materials as node.material does not have a materials array.",this);return}t=t.material.materials;break;case"bones":if(!t.skeleton){console.error("THREE.PropertyBinding: Can not bind to bones as node does not have a skeleton.",this);return}t=t.skeleton.bones;for(let h=0;h<t.length;h++)if(t[h].name===l){l=h;break}break;case"map":if("map"in t){t=t.map;break}if(!t.material){console.error("THREE.PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!t.material.map){console.error("THREE.PropertyBinding: Can not bind to material.map as node.material does not have a map.",this);return}t=t.material.map;break;default:if(t[n]===void 0){console.error("THREE.PropertyBinding: Can not bind to objectName of node undefined.",this);return}t=t[n]}if(l!==void 0){if(t[l]===void 0){console.error("THREE.PropertyBinding: Trying to bind to objectIndex of objectName, but is undefined.",this,t);return}t=t[l]}}let o=t[i];if(o===void 0){let l=e.nodeName;console.error("THREE.PropertyBinding: Trying to update property for track: "+l+"."+i+" but it wasn't found.",t);return}let a=this.Versioning.None;this.targetObject=t,t.needsUpdate!==void 0?a=this.Versioning.NeedsUpdate:t.matrixWorldNeedsUpdate!==void 0&&(a=this.Versioning.MatrixWorldNeedsUpdate);let c=this.BindingType.Direct;if(r!==void 0){if(i==="morphTargetInfluences"){if(!t.geometry){console.error("THREE.PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.",this);return}if(!t.geometry.morphAttributes){console.error("THREE.PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.morphAttributes.",this);return}t.morphTargetDictionary[r]!==void 0&&(r=t.morphTargetDictionary[r])}c=this.BindingType.ArrayElement,this.resolvedProperty=o,this.propertyIndex=r}else o.fromArray!==void 0&&o.toArray!==void 0?(c=this.BindingType.HasFromToArray,this.resolvedProperty=o):Array.isArray(o)?(c=this.BindingType.EntireArray,this.resolvedProperty=o):this.propertyName=i;this.getValue=this.GetterByBindingType[c],this.setValue=this.SetterByBindingTypeAndVersioning[c][a]}unbind(){this.node=null,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}};gt.Composite=Ri;gt.prototype.BindingType={Direct:0,EntireArray:1,ArrayElement:2,HasFromToArray:3};gt.prototype.Versioning={None:0,NeedsUpdate:1,MatrixWorldNeedsUpdate:2};gt.prototype.GetterByBindingType=[gt.prototype._getValue_direct,gt.prototype._getValue_array,gt.prototype._getValue_arrayElement,gt.prototype._getValue_toArray];gt.prototype.SetterByBindingTypeAndVersioning=[[gt.prototype._setValue_direct,gt.prototype._setValue_direct_setNeedsUpdate,gt.prototype._setValue_direct_setMatrixWorldNeedsUpdate],[gt.prototype._setValue_array,gt.prototype._setValue_array_setNeedsUpdate,gt.prototype._setValue_array_setMatrixWorldNeedsUpdate],[gt.prototype._setValue_arrayElement,gt.prototype._setValue_arrayElement_setNeedsUpdate,gt.prototype._setValue_arrayElement_setMatrixWorldNeedsUpdate],[gt.prototype._setValue_fromArray,gt.prototype._setValue_fromArray_setNeedsUpdate,gt.prototype._setValue_fromArray_setMatrixWorldNeedsUpdate]];var il=new Float32Array(1);typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:"170"}}));typeof window<"u"&&(window.__THREE__?console.warn("WARNING: Multiple instances of Three.js being imported."):window.__THREE__="170");var We=class{data;length=0;constructor(t=1024){this.data=new Float32Array(t)}reserve(t){if(this.length+t<=this.data.length)return;let e=new Float32Array(Math.max(this.data.length*2,this.length+t));e.set(this.data.subarray(0,this.length)),this.data=e}push1(t){this.reserve(1),this.data[this.length++]=t}push2(t,e){this.reserve(2),this.data[this.length++]=t,this.data[this.length++]=e}push3(t,e,n){this.reserve(3),this.data[this.length++]=t,this.data[this.length++]=e,this.data[this.length++]=n}toArray(){return this.data.slice(0,this.length)}},Di=class{data=new Uint32Array(1024);length=0;push3(t,e,n){if(this.length+3>this.data.length){let i=new Uint32Array(this.data.length*2);i.set(this.data),this.data=i}this.data[this.length++]=t,this.data[this.length++]=e,this.data[this.length++]=n}toArray(t){let e=this.data.subarray(0,this.length);return t<=65536?Uint16Array.from(e):e.slice()}};function Pe(){return{positions:new We,normals:new We,uvs:new We,colors:new We,indices:new Di,cards:new We(256)}}function Nt(s,t,e,n,i,r,o,a,c,l,h,u,f){s.positions.push3(t,e,n),s.normals.push3(i,r,o),s.uvs.push2(a,c),s.colors.push3(l,h,u),s.cards.push1(f)}function vt(s,t,e,n){let i=t.length;if(i<2)return;let r=Math.max(3,Math.round(n.segments)),o=s.positions.length/3,a=Li(t,0),c=Math.abs(a[1])<.9?it(Ct(a,[0,1,0])):it(Ct(a,[1,0,0])),l=0,h=1/(2*Math.PI*Math.max(e[0],.01));for(let f=0;f<i;f++){let d=t[f];if(f>0){a=Li(t,f);let _=Xe(c,a);c=it([c[0]-a[0]*_,c[1]-a[1]*_,c[2]-a[2]*_]),l+=Math.hypot(d[0]-t[f-1][0],d[1]-t[f-1][1],d[2]-t[f-1][2])}let p=Ct(a,c),m=n.closeEnd&&f===i-1?0:e[f],g=n.shade?n.shade(f,d):1,x=n.card??-1;for(let _=0;_<=r;_++){let y=_/r*Math.PI*2,w=Math.cos(y),v=Math.sin(y),b=c[0]*w+p[0]*v,M=c[1]*w+p[1]*v,A=c[2]*w+p[2]*v,C=m*(n.shape?n.shape(f,y,d):1),T=g*(n.vertexShade?n.vertexShade(f,y,d):1);Nt(s,d[0]+b*C,d[1]+M*C,d[2]+A*C,b,M,A,_/r,l*h,n.color[0]*T,n.color[1]*T,n.color[2]*T,x)}}let u=r+1;if(n.shape){let f=s.positions.data,d=s.normals.data;for(let p=0;p<i;p++){if(n.closeEnd&&p===i-1)continue;let m=Math.max(0,p-1),g=Math.min(i-1,p+1);for(let x=0;x<=r;x++){let _=x%r,y=(_-1+r)%r,w=(_+1)%r,v=(o+p*u+y)*3,b=(o+p*u+w)*3,M=(o+m*u+_)*3,A=(o+g*u+_)*3,C=f[b]-f[v],T=f[b+1]-f[v+1],U=f[b+2]-f[v+2],P=f[A]-f[M],I=f[A+1]-f[M+1],D=f[A+2]-f[M+2],G=T*D-U*I,W=U*P-C*D,X=C*I-T*P,Y=Math.hypot(G,W,X);if(Y>1e-8){let st=(o+p*u+x)*3;d[st]=G/Y,d[st+1]=W/Y,d[st+2]=X/Y}}}}for(let f=0;f<i-1;f++)for(let d=0;d<r;d++){let p=o+f*u+d,m=p+u;s.indices.push3(p,p+1,m),s.indices.push3(p+1,m+1,m)}}function xe(s,t,e){let n=t.length;if(n<2)return;let i=s.positions.length/3;for(let r=0;r<n;r++){let o=t[r],a=Li(t,r),c=Ct(a,[0,1,0]);Math.hypot(...c)<1e-4&&(c=[1,0,0]),c=it(c);let l=it(Ct(c,a)),h=r/(n-1),u=e.width(h)/2,f=u*(e.fold??.25),d=e.card??.5;for(let p=-1;p<=1;p++){let m=p===0?f:0,g=l[0]-c[0]*p*.35,x=l[1]-c[1]*p*.35,_=l[2]-c[2]*p*.35,y=Math.hypot(g,x,_)||1;Nt(s,o[0]+c[0]*u*p+l[0]*m,o[1]+c[1]*u*p+l[1]*m,o[2]+c[2]*u*p+l[2]*m,g/y,x/y,_/y,(p+1)/2,h,e.color[0],e.color[1],e.color[2],d)}}for(let r=0;r<n-1;r++){let o=i+r*3;s.indices.push3(o,o+1,o+3),s.indices.push3(o+1,o+4,o+3),s.indices.push3(o+1,o+2,o+4),s.indices.push3(o+2,o+5,o+4)}}function Vn(s){let t=new kn,e=s.positions.length/3;return t.setAttribute("position",new ge(s.positions.toArray(),3)),t.setAttribute("normal",new ge(s.normals.toArray(),3)),t.setAttribute("uv",new ge(s.uvs.toArray(),2)),t.setAttribute("color",new ge(s.colors.toArray(),3)),t.setAttribute("cardRandom",new ge(s.cards.toArray(),1)),t.setIndex(new ae(s.indices.toArray(e),1)),t.computeBoundingBox(),t.computeBoundingSphere(),t}function et(s){let t=new At(s);return[t.r,t.g,t.b]}function Li(s,t){let e=s[Math.max(0,t-1)],n=s[Math.min(s.length-1,t+1)];return it([n[0]-e[0],n[1]-e[1],n[2]-e[2]])}function Ct(s,t){return[s[1]*t[2]-s[2]*t[1],s[2]*t[0]-s[0]*t[2],s[0]*t[1]-s[1]*t[0]]}function Xe(s,t){return s[0]*t[0]+s[1]*t[1]+s[2]*t[2]}function it(s){let t=Math.hypot(s[0],s[1],s[2]);return t>1e-12?[s[0]/t,s[1]/t,s[2]/t]:[0,1,0]}var Tc={size:1.2,elongation:1.2,flatness:.25,roughness:.18,facets:.12,noiseScale:1.6,detail:3,baseCut:.25,color:"#7c776f",colorVariation:.2,moss:0,mossColor:"#56662f",spacing:6},xn=s=>({...Tc,...s}),ol={boulder:xn({size:3,elongation:1.3,flatness:.2,roughness:.2,facets:.14,detail:4,baseCut:.3,moss:.35,spacing:18}),rock:xn({}),pebble:xn({size:.25,elongation:1.4,flatness:.45,roughness:.08,facets:.04,detail:2,baseCut:.15,color:"#8a857c",spacing:.9}),scree:xn({size:.6,elongation:1.5,flatness:.35,roughness:.12,facets:.3,noiseScale:2.2,detail:2,baseCut:.2,color:"#77736d",spacing:1.6}),cliffChunk:xn({size:7,elongation:1.6,flatness:.1,roughness:.25,facets:.28,noiseScale:2,detail:4,baseCut:.35,color:"#6e6a63",moss:.15,spacing:30})};function Ui(s){let t=(1+Math.sqrt(5))/2,e=[],n=(r,o,a)=>{let c=Math.hypot(r,o,a);return e.push(r/c,o/c,a/c),e.length/3-1};for(let[r,o,a]of[[-1,t,0],[1,t,0],[-1,-t,0],[1,-t,0],[0,-1,t],[0,1,t],[0,-1,-t],[0,1,-t],[t,0,-1],[t,0,1],[-t,0,-1],[-t,0,1]])n(r,o,a);let i=[0,11,5,0,5,1,0,1,7,0,7,10,0,10,11,1,5,9,5,11,4,11,10,2,10,7,6,7,1,8,3,9,4,3,4,2,3,2,6,3,6,8,3,8,9,4,9,5,2,4,11,6,2,10,8,6,7,9,8,1];for(let r=0;r<s;r++){let o=new Map,a=(l,h)=>{let u=l<h?l*1e6+h:h*1e6+l,f=o.get(u);return f===void 0&&(f=n(e[l*3]+e[h*3],e[l*3+1]+e[h*3+1],e[l*3+2]+e[h*3+2]),o.set(u,f)),f},c=[];for(let l=0;l<i.length;l+=3){let[h,u,f]=[i[l],i[l+1],i[l+2]],d=a(h,u),p=a(u,f),m=a(f,h);c.push(h,d,m,u,p,d,f,m,p,d,p,m)}i=c}return{positions:e,indices:i}}function _n(s,t,e,n){let i=[];for(let r=0;r<=n;r++){let o=r/n,a=1-o;i.push([a*a*s[0]+2*a*o*t[0]+o*o*e[0],a*a*s[1]+2*a*o*t[1]+o*o*e[1],a*a*s[2]+2*a*o*t[2]+o*o*e[2]])}return i}function qt(s,t,e,n,i){let r=[s],o=it(t),a=e/i;for(let c=0;c<i;c++){let l=r[r.length-1];r.push([l[0]+o[0]*a,l[1]+o[1]*a,l[2]+o[2]*a]),o=it([o[0],o[1]-n*a/Math.max(e,.001)*3,o[2]])}return r}var Ni=Math.PI*(3-Math.sqrt(5)),Ie=(s,t,e=3)=>Math.max(e,Math.round(s*(.4+.6*t)));function Es(s,t,e,n,i,r=e){let o=s.trunkLean*(.4+.6*t()),a=t()*Math.PI*2,c=[Math.sin(o)*Math.cos(a)*s.height,s.height*Math.cos(o*.6),Math.sin(o)*Math.sin(a)*s.height],l=[c[0]*.25,s.height*.5,c[2]*.25],h=Math.max(6,Math.round(s.height/.35*e)),u=_n([0,-.3,0],l,c,h),f=u.map((m,g)=>{let x=g/h;return s.baseRadius*(1.25-.4*x)*(1+.07*Math.sin(x*s.height*9))*(g===0?1.3:1)});vt(n,u,f,{segments:Ie(s.radialSegments,e),color:et(s.barkColor),shade:m=>.75+.25*(m/h)});let d=Math.max(3,Math.round(s.leafDensity*(.5+.5*r))),p=et(s.leafColor);for(let m=0;m<d;m++){let g=m*Ni+t()*.3,x=m/d,_=.95-x*1.35+(t()-.5)*.2,y=[Math.cos(g)*Math.cos(_),Math.sin(_),Math.sin(g)*Math.cos(_)],w=s.leafSize*(.75+.25*t()),v=1+(t()*2-1)*s.leafColorVariation,b=1-x*.25;xe(i,qt(c,y,w,.6+x,Math.max(4,Math.round(10*e))),{width:M=>w*.42*Math.sin(Math.PI*Math.min(1,M*.9+.08)),color:[p[0]*v*b,p[1]*v*b,p[2]*v*b],fold:.3,card:t()})}}function Cs(s,t,e,n){let i=et(s.barkColor),r=12,o=(h,u)=>1+.08*Math.cos(u*r),a=Ie(s.radialSegments,e,8),c=(h,u)=>{let f=h[h.length-1],d=h.slice(0,-1),p=d.map(()=>u);for(let m=0;m<=4;m++){let g=m/4*(Math.PI/2);d.push([f[0],f[1]-u+Math.sin(g)*u,f[2]]),p.push(Math.max(u*Math.cos(g),.001))}vt(n,d,p,{segments:a,color:i,shape:o,shade:(m,g)=>.8+.2*Math.min(1,g[1]/s.height)})},l=Math.max(4,Math.round(s.height/.5));c(Array.from({length:l+1},(h,u)=>[0,-.3+u/l*(s.height+.3),0]),s.baseRadius);for(let h=0;h<Math.round(s.stems);h++){let u=h/Math.max(1,s.stems)*Math.PI*2+t()*1.5,f=s.height*(.3+.3*t()),d=s.baseRadius*(2+t()),p=s.height*(.2+.25*t()),m=Math.cos(u),g=Math.sin(u),x=[];for(let y=0;y<=8;y++){let v=y/8*Math.PI/2;x.push([m*d*Math.sin(v),f+d*(1-Math.cos(v))*.9,g*d*Math.sin(v)])}let _=x[x.length-1];for(let y=1;y<=4;y++)x.push([_[0],_[1]+p*y/4,_[2]]);c(x,s.baseRadius*.72)}}function Rs(s,t,e,n,i,r=e){vt(n,[[0,-.05,0],[0,.06,0]],[s.baseRadius*4,s.baseRadius*2],{segments:4,color:et(s.barkColor),closeEnd:!0});let o=Math.max(3,Math.round(s.leafDensity*(.5+.5*r))),a=et(s.leafColor);for(let c=0;c<o;c++){let l=c*Ni+t()*.4,h=.75+t()*.45,u=[Math.cos(l)*Math.cos(h),Math.sin(h),Math.sin(l)*Math.cos(h)],f=s.leafSize*(.7+.3*t())*(s.height/.9),d=1+(t()*2-1)*s.leafColorVariation;xe(i,qt([0,.04,0],u,f,.7,Math.max(4,Math.round(8*e))),{width:()=>f*.42,color:[a[0]*d,a[1]*d,a[2]*d],fold:.2,card:t()})}}function Ps(s,t,e,n,i,r=e){let o=et(s.barkColor),a=et("#4a3222"),c=et(s.leafColor),l=Math.max(1,Math.round(s.stems*(.5+.5*r)));for(let h=0;h<l;h++){let u=t()*Math.PI*2,f=Math.sqrt(t())*.35,d=Math.cos(u)*f,p=Math.sin(u)*f,m=s.height*(.7+.35*t()),g=[d*.25+(t()-.5)*.15,1,p*.25+(t()-.5)*.15],x=[d+g[0]*m,m,p+g[2]*m];if(vt(n,[[d,-.1,p],[(d+x[0])/2,m/2,(p+x[2])/2],x],[s.baseRadius,s.baseRadius*.8,s.baseRadius*.3],{segments:3,color:o}),t()<.5){let y=w=>[d+g[0]*m*w,m*w,p+g[2]*m*w];vt(n,[y(.76),y(.78),y(.9),y(.92)],[s.baseRadius,s.baseRadius*3.5,s.baseRadius*3.5,s.baseRadius],{segments:5,color:a})}let _=Math.max(1,Math.round(s.leafDensity));for(let y=0;y<_;y++){let w=u+(t()-.5)*2.5,v=s.leafSize*(.6+.4*t()),b=[Math.cos(w)*.35,1,Math.sin(w)*.35],M=1+(t()*2-1)*s.leafColorVariation;xe(i,qt([d,0,p],b,v,.5+t()*.6,Math.max(3,Math.round(6*e))),{width:A=>v*.08*(1-A*.5),color:[c[0]*M,c[1]*M,c[2]*M],fold:.4,card:t()})}}}var Ec=Ui(1),Cc=Ui(0);function Is(s,t,e,n,i,r=!1){let o=s.positions.length/3,a=r?Cc:Ec,c=a.positions;for(let h=0;h<c.length;h+=3){let u=.75+.25*Math.max(0,c[h+1]);Nt(s,t[0]+c[h]*e,t[1]+c[h+1]*e*.9,t[2]+c[h+2]*e,c[h],c[h+1],c[h+2],.5+c[h]*.5,.5+c[h+1]*.5,n[0]*u,n[1]*u,n[2]*u,i)}let l=a.indices;for(let h=0;h<l.length;h+=3)s.indices.push3(o+l[h],o+l[h+1],o+l[h+2])}function Ds(s,t,e,n,i,r,o,a){let c=it(e),l=it(Math.abs(c[1])<.9?Ct(c,[0,1,0]):Ct(c,[1,0,0])),h=Ct(c,l),u=et("#d6a21e"),f=(m,g,x)=>{let _=Math.cos(g)*m,y=Math.sin(g)*m;return[t[0]+l[0]*_+h[0]*y+c[0]*x,t[1]+l[1]*_+h[1]*y+c[1]*x,t[2]+l[2]*_+h[2]*y+c[2]*x]},d=(m,g)=>(Nt(s,m[0],m[1],m[2],c[0],c[1],c[2],.5,.5,g[0],g[1],g[2],a),s.positions.length/3-1),p=d(f(0,0,n*.08),u);for(let m=0;m<r;m++){let g=m/r*Math.PI*2,x=Math.PI/r,_=d(f(n*.18,g-x*.5,0),i),y=d(f(n*.7,g-x*.9,n*o*.5),i),w=d(f(n,g,n*o),i.map(M=>M*1.08)),v=d(f(n*.7,g+x*.9,n*o*.5),i),b=d(f(n*.18,g+x*.5,0),i);s.indices.push3(p,_,y),s.indices.push3(p,y,w),s.indices.push3(p,w,v),s.indices.push3(p,v,b)}}function yn(s,t){let e=et(s[Math.floor(t()*s.length)%s.length]??"#ffffff"),n=.9+.2*t();return[e[0]*n,e[1]*n,e[2]*n]}function Ls(s,t,e,n,i,r,o=e){let a=et(s.barkColor),c=et(s.leafColor),l=Math.max(1,Math.round(s.stems*(.5+.5*o)));for(let h=0;h<l;h++){let u=t()*Math.PI*2,f=Math.sqrt(t())*.12,d=[Math.cos(u)*f,-.02,Math.sin(u)*f],p=s.height*(.6+.4*t()),m=[Math.cos(u)*.25+(t()-.5)*.3,1,Math.sin(u)*.25+(t()-.5)*.3],g=qt(d,m,p,.15,4);if(vt(n,g,g.map((x,_)=>s.baseRadius*(1-_*.12)),{segments:3,color:a,card:t()}),t()<s.fruit){let x=g[g.length-1];Ds(r,x,[m[0]*.6,1,m[2]*.6],s.fruitSize*(.7+.5*t()),yn(s.fruitColors,t),5+Math.floor(t()*4),.25,t())}for(let x=0;x<Math.round(s.leafDensity);x++){let _=t()*Math.PI*2,y=s.leafSize*(.6+.4*t());xe(i,qt(d,[Math.cos(_)*.5,1,Math.sin(_)*.5],y,.8,4),{width:()=>y*.1,color:c,fold:.4,card:t()})}}}function Us(s,t,e,n,i,r=e){vt(n,[[0,-.05,0],[0,.04,0]],[s.baseRadius*4,s.baseRadius*3],{segments:4,color:et(s.barkColor),closeEnd:!0});let o=et(s.leafColor),a=Math.max(3,Math.round(s.leafDensity*(.4+.6*r)));for(let c=0;c<a;c++){let l=t()*Math.PI*2,h=.15+t()*.5,u=s.leafSize*(.55+.45*t())*(s.height/.9),f=1+(t()*2-1)*s.leafColorVariation,d=t()<.15?1.25:1;xe(i,qt([Math.cos(l)*.04,0,Math.sin(l)*.04],[Math.cos(l)*h,1,Math.sin(l)*h],u,.4+t()*.8,Math.max(3,Math.round(5*e))),{width:p=>u*.035*(1-p*.6),color:[o[0]*f*d,o[1]*f,o[2]*f*(2-d)],fold:.5,card:t()})}}function Ns(s,t,e,n,i=e){let r=et(s.barkColor),o=Math.max(5,Math.round(s.leafDensity*(.5+.5*i)));for(let a=0;a<o;a++){let c=1-a/o,l=a*Ni,h=.25+(1-c)*1,u=[Math.cos(l)*Math.cos(h),Math.sin(h),Math.sin(l)*Math.cos(h)],f=s.leafSize*(.45+.55*c)*(s.height/.3),d=qt([0,.02+(1-c)*.03,0],u,f,.15,5),p=s.baseRadius*(.7+.6*c)*(s.height/.3),m=d.map((x,_)=>p*Math.sin(Math.PI*Math.min(.98,.25+_/(d.length-1)*.75))),g=.85+.25*(1-c);vt(n,d,m,{segments:Ie(s.radialSegments,e,4),color:[r[0]*g,r[1]*g,r[2]*g],shape:(x,_)=>.55+.45*Math.abs(Math.cos(_)),closeEnd:!0,card:t()})}}function Fs(s,t,e,n,i,r=e){let o=et(s.barkColor),a=et(s.leafColor),c=Qt(Math.floor(t()*4294967296)),l=1/(.4+.6*e),h=Math.max(1,Math.round(s.stems*(.5+.5*r)));for(let u=0;u<h;u++){let f=t()*Math.PI*2,d=Math.sqrt(t())*.9,p=[Math.cos(f)*d,-.2,Math.sin(f)*d],m=s.height*(.6+.4*t()),g=[Math.cos(f)*.08+(t()-.5)*.06,1,Math.sin(f)*.08+(t()-.5)*.06],x=qt(p,g,m,.25,Math.max(8,Math.round(m/.3))),_=e<1?qt(p,g,m,.25,Math.max(8,Math.round(m/.3*e))):x,y=.35+t()*.15,w=s.baseRadius*(.7+.5*t()),v=0,b=_.map((A,C)=>{C&&(v+=Math.hypot(A[0]-_[C-1][0],A[1]-_[C-1][1],A[2]-_[C-1][2]));let T=Math.abs(v/y%1-.5)>.44?1.12:1;return w*(1-.5*(C/_.length))*T}),M=.85+.3*t();vt(n,_,b,{segments:Ie(s.radialSegments,e),color:[o[0]*M,o[1]*M,o[2]*M],closeEnd:!0,card:t()});for(let A=Math.floor(x.length*.45);A<x.length;A++)for(let C=0;C<Math.round(s.leafDensity*(.4+.6*e));C++){if(c()>.5)continue;let T=c()*Math.PI*2,U=s.leafSize*(.7+.5*c()),P=[Math.cos(T),.3+c()*.4,Math.sin(T)];xe(i,qt(x[A],P,U,1.2,e<.5?2:3),{width:I=>U*.16*l*Math.sin(Math.PI*Math.min(1,I*.85+.15)),color:a,fold:.3,card:c()})}}}function Os(s,t,e,n,i){let r=et(s.barkColor),o=Math.max(1,Math.round(s.leafDensity)),a=Math.max(8,Math.round(20*e));for(let c=0;c<o;c++){let l=t()*Math.PI*2,h=Math.sqrt(t())*s.leafSize*1.6,u=[Math.cos(l)*h,.01+t()*.01,Math.sin(l)*h],f=s.leafSize/2*(.6+.4*t()),d=t()*Math.PI*2,p=.85+.3*t(),m=[r[0]*p,r[1]*p,r[2]*p],g=t(),x=n.positions.length/3;Nt(n,u[0],u[1],u[2],0,1,0,.5,.5,m[0]*.8,m[1]*.8,m[2]*.8,g);for(let _=0;_<=a;_++){let y=d+.25+_/a*(Math.PI*2-.5),w=f*(1+.04*Math.sin(y*7));Nt(n,u[0]+Math.cos(y)*w,u[1]+.005,u[2]+Math.sin(y)*w,0,1,0,.5+Math.cos(y)*.5,.5+Math.sin(y)*.5,m[0],m[1],m[2],g),_&&n.indices.push3(x,x+_+1,x+_)}t()<s.fruit&&Ds(i,[u[0]+f*.2,u[1]+.03,u[2]],[0,1,0],s.fruitSize*(.8+.4*t()),yn(s.fruitColors,t),12,.9,t())}}var Bs=Math.PI*(3-Math.sqrt(5)),Rc=(s,t,e)=>{let n=Math.min(1,Math.max(0,(e-s)/(t-s)));return n*n*(3-2*n)},zs=s=>Math.min(1,Math.max(0,s.age??.5));function Vs(s,t,e,n){if(e<=0)return;let i=s.positions.data,r=s.normals.data,o=s.colors.data;for(let a=t*3;a<s.positions.length;a+=3){let c=.5+.5*Math.sin(i[a]*7.1+i[a+2]*5.3)*Math.sin(i[a+1]*6.7-i[a]*3.1),l=Math.min(1,e*Rc(-.15,.6,r[a+1]-.3*r[a+2])*(.35+.65*c)),h=.8+.4*c;for(let u=0;u<3;u++)o[a+u]=o[a+u]*(1-l)+n[u]*h*l}}function Fi(s,t,e,n,i,r,o,a,c){let l=it(e),h=it(Math.abs(l[1])<.9?Ct(l,[0,1,0]):Ct(l,[1,0,0])),u=Ct(l,h),f=s.positions.length/3,d=a*n*(.4+.8*c());Nt(s,t[0]+l[0]*d,t[1]+l[1]*d,t[2]+l[2]*d,l[0],l[1],l[2],.5,.5,...r,-1);for(let p=0;p<=i;p++){let m=p/i*Math.PI*2,g=Math.cos(m),x=Math.sin(m),_=p===i?0:a*n*.7*c()**2;Nt(s,t[0]+(h[0]*g+u[0]*x)*n+l[0]*_,t[1]+(h[1]*g+u[1]*x)*n+l[1]*_,t[2]+(h[2]*g+u[2]*x)*n+l[2]*_,l[0],l[1],l[2],.5+g*.5,.5+x*.5,...o,-1)}for(let p=0;p<i;p++)s.indices.push3(f,f+1+p,f+2+p)}function Pc(s,t,e,n,i,r){let o=it([e[0],0,e[2]]),a=[-o[2],0,o[0]],c=s.positions.length/3;Nt(s,t[0],t[1]+n*.25,t[2],0,1,0,.5,.5,i[0],i[1],i[2],r);let l=.78;for(let h=0;h<=6;h++){let u=-Math.PI/2+h/6*Math.PI,f=Math.cos(u)*n,d=Math.sin(u)*n,p=[t[0]+o[0]*f+a[0]*d,t[1]-n*.05,t[2]+o[2]*f+a[2]*d],m=it([o[0]*f+a[0]*d,n*1.5,o[2]*f+a[2]*d]);Nt(s,...p,...m,.5+f/n/2,.5+d/n/2,..._e(i,l),r)}for(let h=0;h<6;h++)s.indices.push3(c,c+1+h,c+2+h)}var _e=(s,t)=>[s[0]*t,s[1]*t,s[2]*t];function Hs(s,t,e,n,i){for(let r=0;r<n;r++){let[o,a]=i(e);Pc(s,o,a,t.fruitSize/2*(.6+.8*e()),yn(t.fruitColors,e),e())}}function Gs(s,t,e,n,i,r=e){let o=zs(s),a=s.trunkHeight,c=s.baseRadius,l=et(s.barkColor),h=_e(et("#a8845a"),1-.45*o),u=et(s.leafColor),f=Math.max(1,Math.round(s.stems)),d=f>1?a*.05:0,p=(a-d*(f-1))/f,m=Ie(s.radialSegments,e,5),g=Math.max(2,Math.round(p/(c*2.2)*(.4+.6*e))),x=(t()-.5)*.06*a,_=t()*Math.PI*2,y=b=>c*(1-.4*b),w=(b,M)=>{let A=y(b),C=f>1?(M-(f-1)/2)*.12*A:0;return[(b-.5)*a,A*(1-.15-.35*o)-.3*o*A*Math.sin(Math.PI*b),x*Math.sin(Math.PI*b)+C]};for(let b=0;b<f;b++){let M=b*(p+d)/a,A=M+p/a,C=[],T=[];for(let I=0;I<=g;I++){let D=M+(A-M)*(I/g);C.push(w(D,b)),T.push(y(D))}let U=n.positions.length/3;vt(n,C,T,{segments:m,color:l,shape:(I,D)=>1-.12*o*(.5+.5*Math.cos(3*D+_)),shade:(I,D)=>.7+.3*Math.min(1,Math.max(0,D[1]/(2*c)))});let P=[[C[0],ks(C[0],C[1]),T[0],b>0],[C[g],ks(C[g],C[g-1]),T[g],b<f-1||o<.3]];for(let[I,D,G,W]of P)Fi(n,I,D,G*(1-.12*o)*.97,m,h,_e(h,.8),W?.6:.08,t);Vs(n,U,o*1.3,u)}let v=Math.round(a*1.4*(1-o)*(.5+.5*r));for(let b=0;b<v;b++){let M=.25+.7*t(),A=w(M,Math.min(f-1,Math.floor(M*f))),C=y(M),T=(t()-.5)*2.2,U=it([.35,Math.cos(T),Math.sin(T)]),P=C*(.5+.9*t());vt(n,[[A[0]+U[0]*C*.6,A[1]+U[1]*C*.6,A[2]+U[2]*C*.6],[A[0]+U[0]*(C+P),A[1]+U[1]*(C+P),A[2]+U[2]*(C+P)]],[C*.16,C*.09],{segments:4,color:_e(l,.9),closeEnd:!0,card:t()})}Hs(i,s,t,Math.round(s.fruit*a*o*(.5+.5*r)),b=>{let M=.1+.8*b(),A=w(M,Math.min(f-1,Math.floor(M*f))),C=b()<.5?-1:1,T=y(M)*(1-.12*o);return[[A[0],A[1]+T*(b()-.4)*.8,A[2]+C*T*.95],[0,0,C]]})}var ks=(s,t)=>[s[0]-t[0],s[1]-t[1],s[2]-t[2]];function Ws(s,t,e,n,i,r=e){let o=zs(s),a=s.baseRadius,c=Math.min(1,Math.max(0,s.jitter)),l=Math.max(a*.3,s.height-c*a*.9),h=et(s.barkColor),u=_e(et("#c9a77a"),1-.35*o),f=_e(et("#9a6f45"),1-.6*o),d=et(s.leafColor),p=Ie(s.radialSegments,e,6),m=Math.max(3,Math.round(5*(.4+.6*e))),g=a*1.2,x=t()*Math.PI*2,_=[];for(let v=0;v<=m;v++)_.push([0,-.25+v/m*(l+.25),0]);let y=n.positions.length/3;vt(n,_,_.map(()=>a),{segments:p,color:h,shape:(v,b,M)=>(1+s.rootFlare*Math.exp(-Math.max(0,M[1])/g)*(.75+.25*Math.cos(4*b+x)))*(1-.1*o*(.5+.5*Math.cos(5*b-x))),shade:(v,b)=>.6+.4*Math.min(1,Math.max(0,(b[1]+.1)/.6))}),Fi(n,_[m],[0,1,0],a*(1-.1*o)*.97,p,f,u,c,t);let w=Math.max(2,Math.round((3+t()*3)*(.5+.5*r)));for(let v=0;v<w;v++){let b=v/w*Math.PI*2+x+(t()-.5)*.6,M=a*(2+1.4*t()),A=Math.cos(b),C=Math.sin(b),T=_n([A*a*.5,a*.5,C*a*.5],[A*a*1.5,.04,C*a*1.5],[A*M,-.12,C*M],4);vt(n,T,T.map((U,P)=>a*(.34-.06*P)),{segments:Math.max(4,p-3),color:_e(h,.85),closeEnd:!0})}Vs(n,y,o*1.2,d),Hs(i,s,t,Math.round(s.fruit*3*o*(.5+.5*r)),v=>{let b=v()*Math.PI*2,M=l*(.25+.6*v()),A=a*(1+s.rootFlare*Math.exp(-M/g))*.95;return[[Math.cos(b)*A,M,Math.sin(b)*A],[Math.cos(b),0,Math.sin(b)]]})}function Xs(s,t,e,n,i,r=e){let o=et(s.barkColor),a=_e(o,.85),c=Math.max(1,Math.round(s.stems*(.5+.5*r))),l=Ie(8,e,5);for(let h=0;h<c;h++){let u=h*Bs+t()*.5,f=h===0?0:Math.sqrt(t())*s.crownRadius,d=Math.cos(u)*f,p=Math.sin(u)*f,m=s.height*(h===0?1:.45+.5*t()),g=s.fruitSize/2*(.7+.4*t())*Math.sqrt(m/s.height),x=[Math.cos(u)*.12*m,0,Math.sin(u)*.12*m],_=[d+x[0],m-g*.45,p+x[2]],y=g*.24;vt(n,[[d,-.02,p],[d+x[0]*.4,m*.5,p+x[2]*.4],_],[y*1.25,y,y*.9],{segments:Math.max(4,l-2),color:o,card:t()});let w=yn(s.fruitColors,t),v=t(),b=[0,.2,.34,.45].map(M=>[_[0],_[1]+M*g,_[2]]);vt(i,b,[g,g*.86,g*.58,g*.2],{segments:l,color:w,closeEnd:!0,card:v,shape:()=>1,shade:M=>.85+.05*M}),Fi(i,_,[0,-1,0],g*.98,l,_e(a,.8),a,0,t)}}function qs(s,t,e,n,i,r=e){let o=et(s.barkColor),a=et(s.leafColor),c=Math.max(2,Math.round(s.leafDensity*(.5+.5*r))),l=Math.max(3,Math.round(6*e));for(let h=0;h<c;h++){let u=h*Bs+t()*.4,f=.25+.45*t(),d=qt([Math.cos(u)*s.baseRadius,0,Math.sin(u)*s.baseRadius],[Math.cos(u)*f,1,Math.sin(u)*f],s.trunkHeight*(.65+.35*t()),.25,3);vt(n,[[d[0][0],-.02,d[0][2]],...d],[s.baseRadius,s.baseRadius,s.baseRadius*.9,s.baseRadius*.75,s.baseRadius*.6],{segments:3,color:o,card:t()});let p=s.leafSize*(.75+.25*t()),m=.15+.35*t(),g=1+(t()*2-1)*s.leafColorVariation;xe(i,qt(d[d.length-1],[Math.cos(u),m,Math.sin(u)],p,.55,l),{width:x=>p*.5*Math.sin(Math.PI*Math.min(1,.12+.88*x)**.75),color:[a[0]*g,a[1]*g,a[2]*g],fold:.18,card:t()})}}function Ht(s,t){if(t<0||t>1)return 0;switch(s){case"cone":return Math.min(1,(1-t)*1.08);case"hemisphere":return Math.sqrt(1-t*t);case"column":return Math.sqrt(Math.max(0,1-(2*t-1)**8))*(1-.35*t);case"flame":{let e=Math.pow(Math.sin(Math.min(1,t/.13)*(Math.PI/2)),.65),n=Math.pow(Math.max(0,1-Math.max(0,t-.13)/.87),.56),i=Math.min(1,Math.max(0,(1-t)/.06));return e*(.12+.88*n)*(.15+.85*i)}case"umbrella":return t**.35;case"vase":return .25+.75*t**.7;default:return Math.sqrt(Math.max(0,1-(2*t-1)*(2*t-1)))}}function vn(s){let t=s.crownShape==="sphere"?s.crownRadius*2:s.crownHeight;return{bottom:s.height-t,height:t}}function Oi(s,t,e,n){let i=t.R*Ht(s.crownShape,Math.max(0,Math.min(1,n)));if(t.irreg<=1e-4)return i;if(s.crownShape==="flame"){let o=s.leafShape==="cypress"?.42:1,a=.55*Math.sin(2*e+t.ph1)*Math.sin(Math.PI*(.2+.7*n))+.3*Math.sin(3*e+t.ph3+.6*n)+.15*Math.cos(4*e-t.ph2);return Math.max(0,i*o*(1+t.irreg*.24*a))}let r=.5*Math.sin(2*e+t.ph1)*Math.sin(Math.PI*(.15+.85*n)+t.ph2*.35)+.32*Math.sin(3*e+t.ph3)*Math.cos(Math.PI*1.6*n+t.ph4)+.18*Math.cos(5*e-t.ph2)*Math.sin(Math.PI*2.2*n+t.ph1);return Math.max(0,i*(1+t.irreg*.44*r))}function Ic(s,t,e,n){let{bottom:i,height:r}=vn(s),o=s.crownRadius,a=Math.max(0,Math.min(1,s.crownIrregularity??.35)),c=Math.max(0,Math.round(s.crownLobes??5)),l=Math.max(0,Math.min(1,s.crownGaps??.28)),h=Math.max(0,Math.round(s.scaffoldBranches??0)),u=s.scaffoldAngle??.72,f=t()*Math.PI*2,d=t()*Math.PI*2,p=t()*Math.PI*2,m=t()*Math.PI*2,g=(t()*2-1)*o*.12*a,x=(t()*2-1)*o*.12*a,_=[],y=[];if(c>0&&a>.05)if(s.leader){let b=t()*Math.PI*2;for(let M=0;M<c;M++){let A=.07+(M+.25+.5*t())/c*.86,C=Math.max(o*.18,o*Ht(s.crownShape,A)),T=b+M*2.39996+(t()-.5)*.7,U=C*(.14+.34*t())*a,P=C*(.62+.34*t()),I=r*(.12+.1*t()),D=C*(.62+.34*t());_.push({x:e+g*A+Math.cos(T)*U,y:i+A*r,z:n+x*A+Math.sin(T)*U,rx:P,ry:I,rz:D,az:T,t:A,lateral:!0,weight:P*I*D})}}else{let b=c>=5?c>=7?2:1:0,M=Math.max(3,c-b),A=t()*Math.PI*2,C=u<.55||s.crownShape==="hemisphere"||s.crownShape==="umbrella",T=Math.PI*2/M,U=[];for(let P=0;P<M;P++){let I=A+P*T+(t()-.5)*T*(.42+.26*a);U.push(I);let D=P%2===0?.28+.24*t():.44+.3*t(),G=C?Math.max(.2,D*.82):Math.min(.8,D),X=Math.max(o*.32,o*Ht(s.crownShape,G))*((C?.52:.44)+(.28+.12*a)*t()),Y=1-.24*l,st=o*(.31+.16*t())*Y,pt=r*(C?.22+.14*t():.2+.15*t())*(1-.18*l),ot=o*(.31+.16*t())*Y;_.push({x:e+g+Math.cos(I)*X,y:i+G*r,z:n+x+Math.sin(I)*X,rx:st,ry:pt,rz:ot,az:I,t:G,lateral:!0,weight:st*pt*ot})}for(let P=0;P<b;P++){let I=A+P*Math.PI+(t()-.5)*1.4,D=.72+.16*t(),W=Math.max(o*.22,o*Ht(s.crownShape,D))*(.14+.28*t())*(.5+.5*a),X=o*(.28+.14*t())*(1-.2*l),Y=r*(.18+.1*t()),st=o*(.28+.14*t())*(1-.2*l);_.push({x:e+g+Math.cos(I)*W,y:i+D*r,z:n+x+Math.sin(I)*W,rx:X,ry:Y,rz:st,az:I,t:D,lateral:!1,weight:X*Y*st})}if(h===0&&i>s.trunkHeight-s.segmentLength){let P=Math.min(o*.45,Math.max(s.influenceDistance*.7,o*.25)),I=r*.35;_.push({x:e,y:i+r*.22,z:n,rx:P,ry:I,rz:P,az:0,t:.22,lateral:!1,weight:P*I*P*.45})}if(l>.08){let P=[...U].sort((G,W)=>G-W),I=Math.min(P.length,Math.max(2,Math.round(2+l*4.5))),D=Math.floor(t()*P.length);for(let G=0;G<I;G++){let W=(G+D)%P.length,X=P[W],Y=W+1<P.length?P[W+1]:P[0]+Math.PI*2,st=(X+Y)*.5+(t()-.5)*.2,pt=.28+.48*t(),xt=Math.max(o*.3,o*Ht(s.crownShape,pt))*(.42+.4*t()),bt=o*(.16+.13*t())*(.55+.65*l),$t=r*(.13+.1*t())*(.6+.55*l);y.push({x:e+g+Math.cos(st)*xt,y:i+pt*r,z:n+x+Math.sin(st)*xt,rx:bt,ry:$t,rz:bt})}}}let w=!s.leader&&h>0?o*(.24+.24*l):0,v=!s.leader&&h>0?.46:.34;return{cx:e,cz:n,bottom:i,height:r,R:o,irreg:a,gaps:l,ph1:f,ph2:d,ph3:p,ph4:m,leanX:g,leanZ:x,lobes:_,voids:y,vaultRadius:w,vaultTopT:v}}function Ys(s,t,e,n){let i=(t-n.bottom)/Math.max(n.height,1e-4);if(n.vaultRadius>0&&i<n.vaultTopT){let r=n.vaultRadius*(1-i/(n.vaultTopT*1.12)),o=s-(n.cx+n.leanX*.35),a=e-(n.cz+n.leanZ*.35);if(o*o+a*a<r*r)return!0}for(let r=0;r<n.voids.length;r++){let o=n.voids[r],a=(s-o.x)/o.rx,c=(t-o.y)/o.ry,l=(e-o.z)/o.rz;if(a*a+c*c+l*l<1)return!0}return!1}function Dc(s,t,e){let{bottom:n,height:i,R:r,cx:o,cz:a,lobes:c,irreg:l,gaps:h}=t,u=new Float32Array(s.attractionPoints*3),f=0;if(c.length===0||l<=.05){for(let g=0;f<s.attractionPoints&&g<s.attractionPoints*50;g++){let x=(e()*2-1)*r,_=(e()*2-1)*r,y=e(),w=Math.atan2(_,x);if(Math.hypot(x,_)>Oi(s,t,w,y))continue;let v=o+x,b=n+y*i,M=a+_;Ys(v,b,M,t)||(u[f*3]=v,u[f*3+1]=b,u[f*3+2]=M,f++)}return u.subarray(0,f*3)}let d=0;for(let g=0;g<c.length;g++)d+=c[g].weight;let p=s.leader?.72:Math.min(.95,.62+.35*h),m=s.attractionPoints*65;for(let g=0;f<s.attractionPoints&&g<m;g++){let x,_,y;if(e()<p){let w=e()*d,v=c[c.length-1];for(let D=0;D<c.length;D++)if(w-=c[D].weight,w<=0){v=c[D];break}let b=e()*2-1,M=e()*Math.PI*2,A=Math.sqrt(Math.max(0,1-b*b)),C=Math.pow(e(),s.leader?.35:.27);if(x=v.x+Math.cos(M)*A*C*v.rx,_=v.y+b*C*v.ry,y=v.z+Math.sin(M)*A*C*v.rz,_<n+i*.02||_>n+i*1.03)continue;let T=Math.max(0,Math.min(1,(_-n)/Math.max(i,1e-4))),U=x-(o+t.leanX*(s.leader?T:1)),P=y-(a+t.leanZ*(s.leader?T:1)),I=Oi(s,t,Math.atan2(P,U),T)*(s.leader?1.06:1.08);if(Math.hypot(U,P)>I)continue}else{let w=(e()*2-1)*r*(1+.35*l),v=(e()*2-1)*r*(1+.35*l),b=e(),M=Math.atan2(v,w);if(Math.hypot(w,v)>Oi(s,t,M,b))continue;x=o+t.leanX*(s.leader?b:1)+w,_=n+b*i,y=a+t.leanZ*(s.leader?b:1)+v}Ys(x,_,y,t)||(u[f*3]=x,u[f*3+1]=_,u[f*3+2]=y,f++)}return u.subarray(0,f*3)}function Zs(s,t){let e=s.segmentLength,n=[],i=[],r=[],o=[],a=[],c=[],l=(S,k,E,R,q=0,N=0,F=0,V=!0)=>(n.push(S),i.push(k),r.push(E),o.push(R),a.push(q,N,F),c.push(V?1:0),n.length-1),h=(S,k,E,R)=>{let q=S+(t()*2-1)*R,N=k+(t()*2-1)*R,F=E+(t()*2-1)*R,V=Math.hypot(q,N,F)||1;return[q/V,N/V,F/V]},u=vn(s),f=Math.max(1,Math.round(s.stems)),d=!s.leader&&f===1?Math.max(0,Math.round(s.scaffoldBranches??0)):0,p=s.scaffoldSpread??.55,m=s.scaffoldAngle??.72,g=Math.max(0,Math.min(1,s.pendulous??0));l(0,0,0,-1,0,1,0,!1);let x=d>0?Math.min(1.4,u.height*.14):0,_=s.leader?s.height*.97:s.trunkHeight+x,y=s.leader?u.bottom-e*.4:s.trunkHeight>=2?s.trunkHeight*.96:s.trunkHeight*.85,w=0,v=0,b=[],M=[];for(let S=0;S<f;S++){let k=S/f*Math.PI*2+t()*1.2,E=s.trunkLean*(f>1?.6+.4*t():t()),R=[Math.sin(E)*Math.cos(k),Math.cos(E),Math.sin(E)*Math.sin(k)],q=f>1?Math.max(e,_*(.7+.3*t())):_,N=Math.max(1,Math.round(q/e)),F=0;for(let V=0;V<N;V++){let J=s.leader?s.jitter*(.12+.1*(V/N)):s.jitter*.15;R=h(R[0],R[1]+(s.leader?.28:0),R[2],J);let $=q/N,Z=n[F]+R[0]*$,j=i[F]+R[1]*$,K=r[F]+R[2]*$,Q=s.leader?j>=y:d>0?V===N-1:j>=y||V===N-1;F=l(Z,j,K,F,R[0],R[1],R[2],Q),S===0&&j>=s.trunkHeight*.97&&b.push(F)}M.push(F),S===0&&(w=n[F],v=r[F])}let A=f>1?0:w,C=f>1?0:v,T=Ic(s,t,A,C);if(d>0&&b.length>0&&T.lobes.length>0){let S=T.lobes.filter(N=>N.lateral),k=S.length?S:T.lobes,E=Math.min(d,k.length),R=[...k].sort((N,F)=>N.t-F.t).slice(0,E),q=(N,F,V,J,$,Z)=>{let j=Math.hypot(V,J),K=Math.max(2,Math.round(j/e)),Q=j/K,ct=N,ht=-1,at=[Math.cos(F),.3,Math.sin(F)],ut=Math.atan2(J,Math.max(V,.001));for(let _t=0;_t<K;_t++){let Lt=(_t+.5)/K,Gt=ut+(m<.55?(.35-Lt)*.32:(.45-Lt)*.18),Rt=Math.max(.08,Math.min(1.38,Gt)),ft=Math.cos(F)*Math.cos(Rt),ce=Math.sin(Rt),rt=Math.sin(F)*Math.cos(Rt),[lt,dt,mt]=h(ft,ce,rt,s.jitter*.38),St=n[ct]+lt*Q,Pt=Math.max(s.trunkHeight*.96,i[ct]+dt*Q),Et=r[ct]+mt*Q,yt=Lt>=$;ct=l(St,Pt,Et,ct,lt,dt,mt,yt),Z&&K>=5&&_t===Math.floor(K*.52)&&(ht=ct,at=[lt,dt,mt])}if(ht>=0){let _t=t()<.5?-1:1,Lt=Math.atan2(at[2],at[0])+_t*(.48+.32*t());q(ht,Lt,V*(.38+.16*t()),J*(.42+.18*t()),.35,!1)}};for(let N=0;N<R.length;N++){let F=R[N],V=Math.min(b.length-1,Math.floor(N/Math.max(1,R.length-1)*(b.length-1))),J=b[V],$=F.x-n[J],Z=F.z-r[J],j=Math.hypot($,Z),K=j>.001?Math.atan2(Z,$):F.az,Q=Math.max(e*2,Math.min(j*.95,s.crownRadius*p*(.76+.36*t()))),ct=m*(.82+.36*t()),ht=Q*Math.tan(Math.min(1.26,ct)),at=Math.max(e,F.y-i[J]),ut=Math.max(e,ht*.65+at*.35);q(J,K,Q,ut,.42,!0)}}let U=Dc(s,T,t),P=U.length/3,I=new Uint8Array(P).fill(1),D=new Int32Array(P).fill(-1),G=new Float64Array(P).fill(1/0),W=s.influenceDistance*s.influenceDistance,X=s.killDistance*s.killDistance,Y=Math.max(s.influenceDistance,.001),st=new Map,pt=(S,k,E)=>((S+512)*1024+(k+512))*1024+(E+512),ot=(S,k,E)=>pt(Math.floor(S/Y),Math.floor(k/Y),Math.floor(E/Y));for(let S=0;S<P;S++){let k=ot(U[S*3],U[S*3+1],U[S*3+2]),E=st.get(k);E?E.push(S):st.set(k,[S])}let xt=S=>{let k=Math.floor(n[S]/Y),E=Math.floor(i[S]/Y),R=Math.floor(r[S]/Y);for(let q=-1;q<=1;q++)for(let N=-1;N<=1;N++)for(let F=-1;F<=1;F++){let V=st.get(pt(k+q,E+N,R+F));if(!V)continue;let J=n[S],$=i[S],Z=r[S],j=0;for(let K=0;K<V.length;K++){let Q=V[K];if(!I[Q])continue;let ct=U[Q*3]-J,ht=U[Q*3+1]-$,at=U[Q*3+2]-Z,ut=ct*ct+ht*ht+at*at;if(ut<X){I[Q]=0;continue}ut<G[Q]&&(G[Q]=ut,D[Q]=S),V[j++]=Q}V.length=j}};for(let S=0;S<n.length;S++)c[S]&&xt(S);let bt=!1;for(let S=0;S<P;S++)if(I[S]&&G[S]<=W){bt=!0;break}if(!bt)for(let S of M)xt(S);let[$t,qe,Ye]=s.tropism,H=new Map,B=!s.leader&&s.trunkHeight>=2?s.trunkHeight*.94:-1/0;for(let S=0;S<s.iterations;S++){H.clear();for(let E=0;E<P;E++){if(!I[E]||G[E]>W)continue;let R=D[E],q=Math.sqrt(G[E]),N=H.get(R)??[0,0,0];N[0]+=(U[E*3]-n[R])/q,N[1]+=(U[E*3+1]-i[R])/q,N[2]+=(U[E*3+2]-r[R])/q,H.set(R,N)}if(!H.size)break;let k=n.length;for(let[E,R]of H){let q=Math.hypot(R[0],R[1],R[2])||1,[N,F,V]=h(R[0]/q+$t,R[1]/q+qe,R[2]/q+Ye,s.jitter*.5),J=E*3;if(N*a[J]+F*a[J+1]+V*a[J+2]>.9995&&Lc(o,E,k))continue;let $=i[E]+F*e;$<B||(l(n[E]+N*e,$,r[E]+V*e,E,N,F,V,!0),a[J]=N,a[J+1]=F,a[J+2]=V)}if(n.length===k)break;for(let E=k;E<n.length;E++)xt(E)}if(g>.05){let S=n.length,k=new Int32Array(S);for(let R=1;R<S;R++)k[o[R]]++;let E=s.trunkHeight+Math.max(.55,e*2);for(let R=1;R<S;R++){if(k[R]!==0||i[R]<E+e*1.5)continue;let q=n[R]-A,N=r[R]-C,F=Math.hypot(q,N);if(F<s.crownRadius*.24||t()>.35+.55*g)continue;let V=2+Math.floor(t()*(1+Math.round(g*3.5))),J=q/(F||1),$=N/(F||1),Z=a[R*3]||J,j=a[R*3+1]||0,K=a[R*3+2]||$,Q=R;for(let ct=0;ct<V;ct++){let ht=(ct+1)/V,at=h(Z*(1-.5*ht)+J*.22,j*(1-.65*ht)-(.55+.65*g)*ht,K*(1-.5*ht)+$*.22,s.jitter*.28);Z=at[0],j=at[1],K=at[2];let ut=e*.82,_t=i[Q]+j*ut;if(_t<E)break;Q=l(n[Q]+Z*ut,_t,r[Q]+K*ut,Q,Z,j,K,!1)}}}return Uc(n,i,r,o,s,[A+T.leanX*.5,u.bottom+u.height*.5,C+T.leanZ*.5])}function Lc(s,t,e){for(let n=e-1;n>t;n--)if(s[n]===t)return!0;return!1}function Uc(s,t,e,n,i,r){let o=s.length,a=Int32Array.from(n),c=new Int32Array(o);for(let g=1;g<o;g++)c[a[g]]++;let l=new Float32Array(o*3);for(let g=0;g<o;g++)l[g*3]=s[g],l[g*3+1]=t[g],l[g*3+2]=e[g];let h=new Int32Array(o).fill(-1);for(let g=1;g<o;g++)c[a[g]]===1&&(h[a[g]]=g);for(let g=1;g<o;g++){let x=h[g];if(x<0)continue;let _=a[g];l[g*3]=(s[_]+2*s[g]+s[x])/4,l[g*3+1]=(t[_]+2*t[g]+t[x])/4,l[g*3+2]=(e[_]+2*e[g]+e[x])/4}let u=new Int32Array(o),f=new Int32Array(o).fill(1<<30);for(let g=o-1;g>=0;g--){c[g]===0&&(u[g]=1,f[g]=0);let x=a[g];x>=0&&(u[x]+=u[g],f[x]=Math.min(f[x],f[g]+1))}let d=new Float32Array(o),p=Math.max(1,u[0]),m=1/Math.max(.5,i.radiusExponent);for(let g=0;g<o;g++)d[g]=Math.max(i.tipRadius,i.baseRadius*(u[g]/p)**m);return{count:o,positions:l,parent:a,radius:d,tipDistance:f,tips:u,crownCenter:r}}var Js={broad:1,oak:.96,maple:1.05,beech:.96,birch:.92,apple:.96,cypress:.8,needle:.62,palm:1,fern:1,blade:.12,none:1};function ki(s,t,e,n,i=1,r=!1){if(e.leafShape==="none"||e.leafDensity<=0)return;let o=Math.min(1,Math.max(r?.002:.2,i)),a=e.leafSize/Math.min(1.8,Math.sqrt(o)),c=Js[e.leafShape],l=e.leafShape==="needle",h=e.leafShape==="cypress",u=l||h;if(h){Nc(s,t,e,n,i,r);return}let f=Math.max(0,Math.min(1,e.leafClump??.45)),d=Math.max(0,Math.min(1,e.pendulous??0)),p=et(e.leafColor),[m,g,x]=t.crownCenter,_=Math.max(e.crownRadius,.1),y=Math.max(e.crownShape==="sphere"?_:e.crownHeight/2,.1),w=vn(e),v=t.positions,b=!l&&e.trunkHeight>=2||h,M=l?w.bottom-e.segmentLength:b?e.trunkHeight*.98:e.trunkHeight*.78,A=b?e.trunkHeight*.95:e.trunkHeight*.62,C=u?1/0:Math.max(e.tipRadius*3.5,e.baseRadius*(.17-.065*f));for(let T=1;T<t.count;T++){let U=t.tipDistance[T],P=[v[T*3],v[T*3+1],v[T*3+2]];if(P[1]<M||t.radius[T]>C)continue;let I=[(P[0]-m)/_,(P[1]-g)/y,(P[2]-x)/_],D=Math.min(1,Math.hypot(...I)),G=!u&&D>.72&&t.radius[T]<C*.55,W=G?e.leafDepth+2:e.leafDepth;if(U>W)continue;let X=1;!u&&f>0&&(U===0?X=1+.55*f:U===1?X=1+.36*f:U===2?X=Math.max(.5,.94-.28*f):X=Math.max(G?.38:.14,(.76-.52*f)/(1+(U-2)*.72)));let Y=e.leafDensity*o*X,st=r?1.1*o:1.1;G&&Y<st&&(Y=st);let pt=t.parent[T],ot=it([P[0]-v[pt*3],P[1]-v[pt*3+1],P[2]-v[pt*3+2]]),xt=it(I),bt=Math.max(0,Math.min(1,(P[1]-w.bottom)/Math.max(w.height,.1))),$t=Math.hypot(P[0]-m,P[2]-x),qe=n()*Math.PI*2,Ye=!u&&d>.1&&ot[1]<-.2,H=b&&P[1]<e.trunkHeight+a*1.15,B=0;for(;Y>0&&!(Y<1&&n()>Y);){Y--;let S=[n()*2-1,n()*2-1,n()*2-1],k=qe+B*2.39996+(n()-.5)*.5;B++;let E,R;if(l){E=it([ot[0]+S[0]*.3,ot[1]*.6+S[1]*.2,ot[2]+S[2]*.3]);let rt=[S[0]*.5,1,S[2]*.5];R=it(Mn(rt,bn(E,Xe(rt,E))))}else if(h){let rt=$t>.08?(P[0]-m)/$t:Math.cos(k),lt=$t>.08?(P[2]-x)/$t:Math.sin(k),dt=-lt,mt=rt,St=bt>.14?-.15*bt:.07*(1-bt/.14),Pt=Math.cos(k)*.15;E=it([rt*St+dt*Pt+S[0]*.07,.96+S[1]*.06,lt*St+mt*Pt+S[2]*.07]);let Et=(B%2===0?1:-1)*(.24+.38*n()),yt=Math.cos(Et),wt=Math.sin(Et),Ft=[rt*yt+dt*wt+S[0]*.12,.18+S[1]*.12,lt*yt+mt*wt+S[2]*.12];R=it(Mn(Ft,bn(E,Xe(Ft,E))))}else if(Ye){E=it([ot[0]*.72+Math.cos(k)*.3+S[0]*.18,Math.min(-.22,ot[1]*.78-.22)+S[1]*.16,ot[2]*.72+Math.sin(k)*.3+S[2]*.18]);let rt=it([xt[0]*.78+Math.cos(k+1.1)*.28+S[0]*.22,.42+xt[1]*.25+S[1]*.2,xt[2]*.78+Math.sin(k+1.1)*.28+S[2]*.22]);R=it(Mn(rt,bn(E,Xe(rt,E))))}else{let rt=Math.cos(k),lt=Math.sin(k),dt=Math.cos(k+1.15),mt=Math.sin(k+1.15),St=Math.max(0,xt[1]),Pt=.38+.3*D+.16*St,Et=.84+St*.16,yt=it([xt[0]*Pt+dt*.42+S[0]*.16,Et+S[1]*.12,xt[2]*Pt+mt*.42+S[2]*.16]);yt[1]<.62?yt=it([yt[0]*.65,.72,yt[2]*.65]):D>.52&&yt[1]>.8&&(yt=it([xt[0]*.54+dt*.42,.72,xt[2]*.54+mt*.42])),R=yt;let wt=.58-.18*f,Ft=H?.2:-.02,Yt=[ot[0]*.52+rt*wt+S[0]*.24,Math.max(-.22,ot[1]*.4+S[1]*.22+Ft),ot[2]*.52+lt*wt+S[2]*.24],Ut=Mn(Yt,bn(R,Xe(Yt,R)));E=Math.hypot(Ut[0],Ut[1],Ut[2])>1e-4?it(Ut):it(Ct(R,[0,1,0]))}let q=it(Ct(E,R)),N=a*(.78+.42*n()),F=N*c,V=l?-.15*N:(-.32+.1*n())*N;r&&(V=V*Math.sqrt(o)+.5*N*(Math.sqrt(o)-1));let J=u?N*.06:N*.028,$=[P[0]+E[0]*V+Math.cos(k)*J,P[1]+E[1]*V+(H?Math.abs(S[1])*J:S[1]*J*.45),P[2]+E[2]*V+Math.sin(k)*J],Z=(l?.14:.145)*(.88+.24*n()),j=(l?.12:.04)*(.88+.24*n()),K=l?-.1*N*(.85+.3*n()):.055*N*(.85+.3*n()),Q=(n()*2-1)*.025*F,ct=Z*F,ht=j*N,at=[[0,0,0,-.22,-.14],[1,0,0,.22,-.14],[0,.5,ht*.3-Q*.4,-.28,.03],[.5,.5,ht+ct,0,.05],[1,.5,ht*.3+Q*.4,.28,.03],[0,1,K+Q,-.18,.12],[1,1,K-Q,.18,.12]],ut=0;if(b){let rt=1/0;for(let lt=0;lt<at.length;lt++){let[dt,mt,St]=at[lt],Pt=(dt-.5)*F,Et=mt*N,yt=$[1]+q[1]*Pt+E[1]*Et+R[1]*St;yt<rt&&(rt=yt)}rt<A&&(ut=A-rt)}let _t=1+(n()*2-1)*e.leafColorVariation,Lt=(n()*2-1)*e.leafColorVariation*.6,Gt=h?Math.min(1.04,.44+.42*D**1.15+.16*bt):Math.min(1.06,.52+.34*D**1.25+.16*bt),Rt=n(),ft=[p[0]*_t*Gt*(1+Lt),p[1]*_t*Gt,p[2]*_t*Gt*(1-Lt)],ce=l?[[q,R],[R,q]]:[[q,R]];for(let[rt,lt]of ce){let dt=s.positions.length/3;for(let mt of r?Ks:$s){let[St,Pt,Et,yt,wt]=at[mt],Ft=(St-.5)*F,Yt=Pt*N,Ut=$[0]+rt[0]*Ft+E[0]*Yt+lt[0]*Et,Ot=$[1]+ut+rt[1]*Ft+E[1]*Yt+lt[1]*Et,ve=$[2]+rt[2]*Ft+E[2]*Yt+lt[2]*Et,le=lt[0]+rt[0]*yt+E[0]*wt,Me=lt[1]+rt[1]*yt+E[1]*wt,be=lt[2]+rt[2]*yt+E[2]*wt,Le=Math.hypot(le,Me,be)||1,Ue=Ut-P[0],Ne=Ot-P[1]+N*.25,Kt=ve-P[2],he=Math.hypot(Ue,Ne,Kt)||1;Ue/=he,Ne/=he,Kt/=he;let ie=(Ut-m)/_,ue=(Ot-g)/y,se=(ve-x)/_,Fe=Math.hypot(ie,ue,se)||1;ie/=Fe,ue/=Fe,se/=Fe;let Se=h?.26:.28,we=l?.28:h?.26:.38,Oe=1-Se-we,Ze=le/Le*Se+Ue*we+ie*Oe,Je=Me/Le*Se+Ne*we+ue*Oe+(h?.08:.14),Sn=be/Le*Se+Kt*we+se*Oe,$e=Math.hypot(Ze,Je,Sn)||1;Nt(s,Ut,Ot,ve,Ze/$e,Je/$e,Sn/$e,St,Pt,ft[0],ft[1],ft[2],Rt)}Qs(s,dt,r)}}}}var Mn=(s,t)=>[s[0]-t[0],s[1]-t[1],s[2]-t[2]],$s=[0,1,2,3,4,5,6],Ks=[0,1,5,6];function Qs(s,t,e){if(e){s.indices.push3(t,t+1,t+3),s.indices.push3(t,t+3,t+2);return}s.indices.push3(t,t+1,t+3),s.indices.push3(t,t+3,t+2),s.indices.push3(t+1,t+4,t+3),s.indices.push3(t+2,t+3,t+5),s.indices.push3(t+3,t+4,t+6),s.indices.push3(t+3,t+6,t+5)}var bn=(s,t)=>[s[0]*t,s[1]*t,s[2]*t];function Nc(s,t,e,n,i,r){let o=Math.min(1,Math.max(r?.002:.2,i)),a=et(e.leafColor),c=vn(e),l=Math.max(e.trunkHeight*.99,c.bottom),h=c.bottom+c.height,u=Math.max(h-l,.5),f=Math.max(e.crownRadius,.2),[d,p,m]=t.crownCenter,g=Js.cypress,x=e.leafSize/Math.min(1.6,Math.sqrt(o)),_=e.trunkHeight*.96,y=n()*Math.PI*2,w=n()*Math.PI*2,v=n()*Math.PI*2,b=Math.max(0,Math.min(.4,e.crownIrregularity??.14)),M=(H,B)=>{let S=Math.max(0,Math.min(1,H)),k=S<.1?.045+S*.55:S,E=Ht(e.crownShape,k),R=.52*Math.sin(2*B+y+.4*S)+.3*Math.sin(3*B+w-.7*S)+.18*Math.cos(B+v+1.1*S);return f*E*(1+(.09+b*.28)*R*Math.sin(Math.PI*S))},A=H=>{let B=Math.max(0,Math.min(1,(H-l)/u));return[d*(.4+.6*B),m*(.4+.6*B)]},C=(H,B,S,k,E,R,q,N,F,V,J,$,Z,j,K,Q,ct,ht,at,ut,_t)=>{let Lt=-E,Gt=k,Rt=[n()*2-1,n()*2-1,n()*2-1],ft=it([k*(R+Q)+Lt*(ct+Rt[0]*.16),.95+Rt[1]*.06,E*(R+Q)+Gt*(ct+Rt[2]*.16)]),ce=Math.cos(q),rt=Math.sin(q),lt=[k*ce+Lt*rt+Rt[0]*.12,.16+Rt[1]*.1,E*ce+Gt*rt+Rt[2]*.12],dt=it(Mn(lt,bn(ft,Xe(lt,ft)))),mt=it(Ct(ft,dt)),St=r?-.34*F*Math.sqrt(o)+.5*F*(Math.sqrt(o)-1):-.34*F,Pt=H+ft[0]*St,Et=B+ft[1]*St,yt=S+ft[2]*St,wt=.13*K*N*(.82+.36*n()),Ft=.075*F*(.82+.36*n()),Yt=.03*F*(.82+.36*n()),Ut=(n()*2-1)*.028*N,Ot=[[0,0,-wt*.22,-.24,-.14],[1,0,-wt*.22,.24,-.14],[0,.5,Ft*.3-wt*.18-Ut*.4,-.32,.03],[.5,.5,Ft+wt*.62,0,.06],[1,.5,Ft*.3-wt*.18+Ut*.4,.32,.03],[0,1,-Yt-wt*.15+Ut,-.22,.2],[1,1,-Yt-wt*.15-Ut,.22,.2]],ve=0,le=1/0;for(let Kt=0;Kt<Ot.length;Kt++){let[he,ie,ue]=Ot[Kt],se=Et+mt[1]*((he-.5)*N)+ft[1]*(ie*F)+dt[1]*ue;se<le&&(le=se)}le<_&&(ve=_-le);let Me=1+(n()*2-1)*e.leafColorVariation*.9,be=j+(n()*2-1)*e.leafColorVariation*.45,Le=n()<.5,Ue=n(),Ne=s.positions.length/3;for(let Kt of r?Ks:$s){let[he,ie,ue,se,Fe]=Ot[Kt],Se=(he-.5)*N,we=ie*F,Oe=Pt+mt[0]*Se+ft[0]*we+dt[0]*ue,Ze=Et+ve+mt[1]*Se+ft[1]*we+dt[1]*ue,Je=yt+mt[2]*Se+ft[2]*we+dt[2]*ue,Sn=Le?1-he:he,$e=dt[0]+mt[0]*se+ft[0]*Fe,Vi=dt[1]+mt[1]*se+ft[1]*Fe,Hi=dt[2]+mt[2]*se+ft[2]*Fe,Gn=Math.hypot($e,Vi,Hi)||1,Wn=Oe-ht,Xn=(Ze-at)*.42,qn=Je-ut,Yn=Math.hypot(Wn,Xn,qn)||1;Wn/=Yn,Xn/=Yn,qn/=Yn;let Zn=(Oe-d)/f,Jn=(Ze-p)/(u*.5)*.3,$n=(Je-m)/f,Kn=Math.hypot(Zn,Jn,$n)||1;Zn/=Kn,Jn/=Kn,$n/=Kn;let wn=.3,An=_t,Qn=Math.max(.1,1-wn-An),Gi=$e/Gn*wn+Wn*An+Zn*Qn,Wi=Vi/Gn*wn+Xn*An+Jn*Qn+.14,Xi=Hi/Gn*wn+qn*An+$n*Qn,jn=Math.hypot(Gi,Wi,Xi)||1,ti=V+(J-V)*ie**.8,ei=$*ie**1.05,mr=(1+be+.34*ei-.18*Z)*Me*ti,gr=(1+.05*be+.22*ei-.05*Z)*Me*ti,xr=(1-be*.9-.32*ei+.1*Z)*Me*ti;Nt(s,Oe,Ze,Je,Gi/jn,Wi/jn,Xi/jn,Sn,ie,Math.max(0,a[0]*mr),Math.max(0,a[1]*gr),Math.max(0,a[2]*xr),Ue)}Qs(s,Ne,r)},T=e.leafDensity/4.2*o,U=128,P=new Float64Array(U+1);for(let H=1;H<=U;H++){let B=(H-.5)/U;P[H]=P[H-1]+Math.max(.14,Ht(e.crownShape,B))}let I=P[U]||1,D=H=>{let B=Math.max(0,Math.min(1,H))*I,S=0,k=U;for(;S+1<k;){let R=S+k>>1;P[R]<=B?S=R:k=R}let E=P[k]-P[S]||1;return(S+(B-P[S])/E)/U},G=Math.round(520*T);for(let H=0;H<G;H++){let B=Math.min(.95,Math.max(.015,D((H+n())/G))),S=n()*Math.PI*2,k=l+B*u,[E,R]=A(k),N=M(B,S)*(.24+.36*n()),F=Math.cos(S),V=Math.sin(S),J=.62+.44*(1-.5*B),$=x*J*(1+.4*n()),Z=$*g*(1.05+.2*n()),j=.2+.1*B+.06*n();C(E+F*N,k,R+V*N,F,V,-.05,(n()-.5)*.7,Z,$,j*.85,j*1.15,0,.85,-.06,.8,0,(n()-.5)*.14,E,k,R,.15)}let W=Math.round(520*T);for(let H=0;H<W;H++){let B=Math.min(.955,Math.max(.012,D((H+n())/W))),S=n()*Math.PI*2,k=l+B*u,[E,R]=A(k),N=M(B,S)*(.64+.2*n()),F=Math.cos(S),V=Math.sin(S),J=.56+.44*(1-.48*B),$=x*J*(.94+.42*n()),Z=$*g*(1.02+.24*n()),j=.24+.12*B+.06*n();C(E+F*N,k,R+V*N,F,V,-.04,(n()-.5)*.65,Z,$,j*.78,j*1.12,.02,.78,-.05,.8,.01,(n()-.5)*.14,E,k,R,.22)}let X=[],Y=8,st=[6,6,6,6,5,5,4,4];for(let H=0;H<Y;H++){let B=H/Y*.85,S=st[H],k=n()*Math.PI*2,E=[],R=0;for(let N=0;N<S;N++){let F=.42+n()**1.45*1.5;E.push(F),R+=F}let q=k;for(let N=0;N<S;N++){let F=q+(n()-.5)*.22;q+=E[N]/R*Math.PI*2;let V=H===0?.005*n():Math.max(0,Math.min(.84,B+(n()-.35)*.12)),$=n()<.45?.2+.16*n():.11+.11*n(),Z=Math.min(.975-V,$*(1.06-.32*V));if(Z<.07)continue;let j=(.24+.3*n())*(1.04-.22*V),K=n()<.56,Q=K?.99+.15*n():.76+.14*n(),ct=(n()*2-1)*.2,ht=(n()*2-1)*.1+(K?.06:-.05),at=.74+.56*n(),ut=V+Z*.5,_t=Math.max(.18,Ht(e.crownShape,ut));X.push({t0:V,span:Z,theta:F,angHalf:j,depthMul:Q,leanAz:ct,warmth:ht,sizeScale:at,weight:Z*j*_t*(.78+.44*Q),isProud:K})}}let pt=0;for(let H=0;H<X.length;H++)pt+=X[H].weight;let ot=Math.round(1840*T);for(let H=0;H<X.length;H++){let B=X[H],S=Math.max(10,Math.round(B.weight/Math.max(pt,1e-4)*ot)),k=Math.min(.96,B.t0+B.span*.44),E=l+k*u,[R,q]=A(E),F=M(k,B.theta)*(B.depthMul*.66),V=R+Math.cos(B.theta)*F,J=q+Math.sin(B.theta)*F;for(let $=0;$<S;$++){let Z=Math.max(.01,Math.min(.99,($+n())/S)),j=Math.sin(Math.PI*Z**.72)**.6,K=Math.min(.985,Math.max(.008,B.t0+Z*B.span)),Q=l+K*u,[ct,ht]=A(Q),at=(n()+n()-1)*1.12,ut=Math.min(1,Math.abs(at)),_t=B.theta+B.leanAz*Z+at*B.angHalf*(.28+.72*j),Lt=M(K,_t),Gt=Math.cos(ut*Math.PI*.5),Rt=K<.14?Math.max(j,.86):j,ft=.72+(B.depthMul-.72)*Rt*(.36+.64*Gt),ce=.25+.75*n()**.42,rt=K<.12?.55+.45*ce:ce,lt=.7+(ft-.7)*rt,dt=Lt*(lt+(n()-.5)*.055),mt=Math.cos(_t),St=Math.sin(_t),Pt=Ht(e.crownShape,Math.max(0,K-.025)),Et=Ht(e.crownShape,Math.min(1,K+.025)),yt=Math.max(-.34,Math.min(.32,(Et-Pt)/.05*(f/u))),wt=.52+.48*(1-.5*K),Ft=1.08-.34*Z**1.25,Yt=x*wt*B.sizeScale*Ft*(.68+.58*n()),Ut=Yt*g*(.82+.38*n()),Ot=Math.max(0,Math.min(1,(lt-.74)/.38)),ve=Ot*(.45+.55*Gt)*(.35+.65*Z),le=Math.max(.24,.32+.28*Ot+.1*K-.14*ut),Me=Math.min(1.24,.54+.46*Ot+.2*Z+.12*K-.14*ut),be=Math.max(0,Math.min(1,ve*(.6+.4*K))),Le=Math.max(0,(1-Ot)*.55+ut*.3),Ue=at*.42+(n()-.5)*.36,Ne=.02+.09*Ot*(.35+.65*Z)+(n()-.5)*.04,Kt=-at*.12*(1-Z*.5)+B.leanAz*.28;C(ct+mt*dt,Q,ht+St*dt,mt,St,yt,Ue,Ut,Yt,le,Me,be,Le,B.warmth,.72+.3*Ot,Ne,Kt,V,E,J,.48)}}let xt=X.filter(H=>H.isProud&&H.t0+H.span*.65<.92),bt=Math.min(xt.length,Math.max(12,Math.round(20*o)));for(let H=0;H<bt;H++){let B=xt[Math.floor(H/Math.max(1,bt)*xt.length)],S=.36+.34*n(),k=Math.sin(Math.PI*S**.72)**.6,E=Math.min(.92,Math.max(.08,B.t0+S*B.span)),R=l+E*u,[q,N]=A(R),F=B.theta+B.leanAz*S+(n()-.5)*B.angHalf*.3,V=M(E,F),J=.72+(B.depthMul-.72)*k,$=V*(J*(.8+.1*n())),Z=Math.cos(F),j=Math.sin(F),K=Ht(e.crownShape,Math.max(0,E-.025)),Q=Ht(e.crownShape,Math.min(1,E+.025)),ct=Math.max(-.32,Math.min(.3,(Q-K)/.05*(f/u))),ht=.5+.44*(1-.5*E),at=x*ht*(.56+.32*n()),ut=at*g*(.76+.22*n()),_t=.54+.16*E,Lt=Math.min(1.26,1.06+.16*E+.06*n()),Gt=.16+.14*n(),Rt=(n()-.5)*.22;for(let ft of[-1,1])C(q+Z*$,R,N+j*$,Z,j,ct,Rt+ft*.32,ut,at*(ft>0?1:.88),_t,Lt,.9+.1*n(),0,.08+.06*n(),.7,Gt,ft*.07,q+Z*V*.65,R-at*.25,N+j*V*.65,.38)}let $t=Math.max(12,Math.round(22*o)),[qe,Ye]=A(h);for(let H=0;H<$t;H++){let B=H<4,S=B?H/4*Math.PI*2+n()*.7:n()*Math.PI*2,k=B?.89+.06*n():.92+.072*(H/$t),E=l+k*u,R=f*Math.max(.025,Ht(e.crownShape,k))*(B?.78+.35*n():.3+.5*n()),q=Math.cos(S),N=Math.sin(S),F=x*(.48-.12*Math.max(0,(k-.92)/.08))*(.78+.38*n()),V=F*g*(B?.66:.76),J=.72+.12*n(),$=Math.min(1.22,1.04+.16*n());C(qe+q*R,E,Ye+N*R,q,N,-.1,(n()-.5)*.55,V,F,J,$,.75+.25*n(),0,.06,.72,B?.12+.08*n():.03,(n()-.5)*.16,qe,E-F*.3,Ye,.3)}}function Bi(s,t,e,n,i=1,r=!1){if(e.fruit<=0)return;let o=t.positions,a=Math.min(1,Math.max(r?.002:.3,i)),c=r?1/Math.sqrt(a):1,l=e.trunkHeight>=2?e.trunkHeight*.96:e.trunkHeight*.72;for(let h=1;h<t.count;h++){if(t.tipDistance[h]>Math.min(2,e.leafDepth)||o[h*3+1]<l||n()>e.fruit*a)continue;let u=e.fruitSize/2*(.8+.4*n())*c,f=[o[h*3]+(n()-.5)*e.leafSize*.4,o[h*3+1]-u*1.6,o[h*3+2]+(n()-.5)*e.leafSize*.4],d=e.fruitColors.length?e.fruitColors:["#b3261e"],p=et(d[Math.floor(n()*d.length)%d.length]),m=.85+.3*n();Is(s,f,u,[p[0]*m,p[1]*m,p[2]*m],n(),r)}}var zi={kind:"colonization",height:14,trunkHeight:3.5,crownShape:"ellipsoid",crownRadius:6,crownHeight:10.5,crownTiers:0,trunkBulge:0,crownIrregularity:.35,crownLobes:5,crownGaps:.28,scaffoldBranches:0,scaffoldSpread:.55,scaffoldAngle:.72,pendulous:0,leafClump:.45,attractionPoints:2200,segmentLength:.35,killDistance:.7,influenceDistance:2.8,iterations:140,tropism:[0,.04,0],jitter:.25,leader:!1,stems:1,trunkLean:.06,radiusExponent:2.3,baseRadius:.4,tipRadius:.012,rootFlare:.35,buttress:0,propRoots:0,radialSegments:9,leafShape:"broad",leafStyle:"default",leafSize:.75,leafDensity:2,leafDepth:3,barkColor:"#5a4a3c",barkContrast:.6,barkMarks:0,barkStyle:"furrowed",leafColor:"#4a6b2a",leafColorVariation:.15,leafTranslucency:.26,fruit:0,fruitSize:.08,fruitColors:["#b3261e"],spacing:9,scaleRange:[.8,1.2],hueVariation:.08,saturationVariation:.12,leanVariation:.03,densityVariation:.25},z=s=>({...zi,...s}),oe={oak:z({height:14.5,trunkHeight:3,crownShape:"ellipsoid",crownRadius:7.5,crownHeight:11.4,crownIrregularity:.46,crownLobes:6,crownGaps:.4,scaffoldBranches:5,scaffoldSpread:.72,scaffoldAngle:.36,leafClump:.45,attractionPoints:2900,killDistance:.64,influenceDistance:2.55,jitter:.3,radiusExponent:1.98,baseRadius:.48,tipRadius:.016,rootFlare:.55,buttress:.22,radialSegments:12,leafShape:"oak",leafStyle:"oak",leafSize:.9,leafDensity:2.9,leafDepth:4,leafColor:"#436427",leafColorVariation:.22,leafTranslucency:.22,barkColor:"#54463a",barkContrast:.78,barkStyle:"furrowed"}),beech:z({height:19,trunkHeight:5,crownShape:"ellipsoid",crownRadius:6.2,crownHeight:13.8,crownIrregularity:.48,crownLobes:6,crownGaps:.32,scaffoldBranches:5,scaffoldSpread:.48,scaffoldAngle:.92,leafClump:.5,radiusExponent:2.1,baseRadius:.44,rootFlare:.5,buttress:.18,radialSegments:12,barkColor:"#86847c",barkContrast:.22,barkStyle:"smooth",leafShape:"beech",leafStyle:"beech",leafColor:"#4d702a",leafColorVariation:.2,leafSize:.9,leafDensity:4,leafDepth:4,leafTranslucency:.28,jitter:.18,tropism:[0,.08,0],attractionPoints:2900}),maple:z({height:15,trunkHeight:3.1,crownShape:"ellipsoid",crownRadius:5.3,crownHeight:11.4,crownIrregularity:.48,crownLobes:7,crownGaps:.32,scaffoldBranches:5,scaffoldSpread:.48,scaffoldAngle:.82,leafClump:.55,radiusExponent:2.15,baseRadius:.42,rootFlare:.48,buttress:.14,radialSegments:11,barkColor:"#5d544c",barkContrast:.55,barkStyle:"furrowed",leafShape:"maple",leafStyle:"maple",leafColor:"#487025",leafColorVariation:.22,leafSize:.86,leafDensity:3,leafDepth:4,leafTranslucency:.3,attractionPoints:2350}),birch:z({height:15.5,trunkHeight:3.4,crownShape:"ellipsoid",crownRadius:3.3,crownHeight:11.8,crownIrregularity:.48,crownLobes:6,crownGaps:.26,scaffoldBranches:4,scaffoldSpread:.34,scaffoldAngle:1.08,pendulous:.78,leafClump:.4,baseRadius:.23,tipRadius:.008,rootFlare:.45,buttress:.1,radialSegments:11,tropism:[0,.02,0],attractionPoints:2350,influenceDistance:2.4,barkColor:"#dedad0",barkContrast:.3,barkMarks:.9,barkStyle:"birch",leafShape:"birch",leafStyle:"birch",leafColor:"#5c7e2f",leafColorVariation:.22,leafSize:.84,leafDensity:5,leafDepth:6,leafTranslucency:.34,spacing:6,segmentLength:.3,killDistance:.6}),spruce:z({height:22,trunkHeight:1.5,crownShape:"cone",crownRadius:4,crownHeight:20.5,crownTiers:5,crownIrregularity:.18,crownLobes:0,crownGaps:.08,leafClump:.2,leader:!0,attractionPoints:1400,segmentLength:.35,killDistance:.7,influenceDistance:2,tropism:[0,-.28,0],jitter:.12,radiusExponent:2.1,baseRadius:.36,tipRadius:.01,radialSegments:9,leafShape:"needle",leafStyle:"spruce",leafSize:1.2,leafDensity:2.4,leafDepth:8,leafTranslucency:.16,barkColor:"#4b3a2f",barkStyle:"plated",leafColor:"#2b4a2b",leafColorVariation:.1,spacing:5}),pine:z({height:19,trunkHeight:8.5,crownShape:"umbrella",crownRadius:4.8,crownHeight:10.5,crownLobes:4,crownTiers:3,attractionPoints:1400,tropism:[0,.12,0],jitter:.34,trunkLean:.14,baseRadius:.38,leafShape:"needle",leafStyle:"pine",leafSize:1.15,leafDensity:2.6,leafDepth:5,leafTranslucency:.16,barkColor:"#7a4f35",barkContrast:.8,barkStyle:"plated",leafColor:"#3c5a2c",spacing:7,segmentLength:.35,killDistance:.7,influenceDistance:2.5}),fir:z({height:20,trunkHeight:1.2,crownShape:"cone",crownRadius:3.4,crownHeight:18.8,crownTiers:5,leader:!0,attractionPoints:1300,segmentLength:.33,killDistance:.66,influenceDistance:1.9,tropism:[0,-.1,0],jitter:.08,radiusExponent:2.1,baseRadius:.32,tipRadius:.01,radialSegments:9,leafShape:"needle",leafStyle:"spruce",leafSize:1.1,leafDensity:2.5,leafDepth:9,leafTranslucency:.16,barkColor:"#5b5149",barkContrast:.35,barkStyle:"plated",leafColor:"#264238",leafColorVariation:.08,spacing:4.5}),redwood:z({height:48,trunkHeight:13,crownShape:"column",crownRadius:5.2,crownHeight:35,crownLobes:3,crownTiers:7,leader:!0,attractionPoints:2800,segmentLength:.6,killDistance:1.2,influenceDistance:3.2,tropism:[0,-.18,0],jitter:.18,radiusExponent:2,baseRadius:1.5,tipRadius:.015,rootFlare:.55,radialSegments:14,leafShape:"needle",leafStyle:"redwood",leafSize:1.75,leafDensity:2.4,leafDepth:6,leafTranslucency:.18,barkColor:"#7b3f2a",barkContrast:.9,barkStyle:"fibrous",leafColor:"#33502d",spacing:14}),acacia:z({height:8,trunkHeight:3,crownShape:"umbrella",crownRadius:6.5,crownHeight:2.4,crownLobes:4,crownTiers:2,attractionPoints:1200,segmentLength:.35,killDistance:.7,influenceDistance:3.5,tropism:[0,.1,0],jitter:.35,trunkLean:.15,baseRadius:.27,radiusExponent:2.1,leafStyle:"acacia",leafSize:.72,leafDensity:3,leafDepth:3,barkColor:"#4a3e33",leafColor:"#69803a",spacing:22}),baobab:z({height:16,trunkHeight:9.5,crownShape:"umbrella",crownRadius:7.2,crownHeight:6.2,crownLobes:4,crownTiers:2,trunkBulge:.38,attractionPoints:450,segmentLength:.6,killDistance:1.2,influenceDistance:5,tropism:[0,.22,0],jitter:.36,trunkLean:.08,radiusExponent:1.55,baseRadius:1.7,tipRadius:.06,rootFlare:.25,radialSegments:12,leafStyle:"acacia",leafSize:.85,leafDensity:2.3,leafDepth:3,barkColor:"#9a8b7a",barkContrast:.3,barkStyle:"smooth",leafColor:"#5d7a2f",spacing:30}),palm:z({kind:"palm",height:10,baseRadius:.2,trunkLean:.3,radialSegments:8,leafShape:"palm",leafSize:4.6,leafDensity:14,barkColor:"#8a7560",barkContrast:.5,barkStyle:"ringed",leafColor:"#4f7a2a",spacing:7}),jungleEmergent:z({height:42,trunkHeight:27,crownShape:"umbrella",crownRadius:11.5,crownHeight:14,crownLobes:5,crownTiers:2,attractionPoints:2800,segmentLength:.6,killDistance:1.2,influenceDistance:5.2,tropism:[0,.12,0],jitter:.28,baseRadius:1,rootFlare:.5,buttress:.9,radialSegments:14,leafSize:1.1,leafDensity:1.6,leafDepth:2,barkColor:"#8d8270",barkContrast:.35,barkStyle:"smooth",leafColor:"#3e6a25",spacing:18}),olive:z({height:6,trunkHeight:1.3,crownRadius:3.6,crownHeight:4.5,crownLobes:3,attractionPoints:900,segmentLength:.25,killDistance:.5,influenceDistance:1.8,jitter:.65,trunkLean:.35,stems:2,radiusExponent:2.1,baseRadius:.32,leafStyle:"olive",leafSize:.45,leafDensity:2.3,barkColor:"#6b6359",barkContrast:.85,leafColor:"#7b8a5b",leafColorVariation:.1,spacing:8}),cypress:z({height:22,trunkHeight:4.2,crownShape:"flame",crownRadius:1.85,crownHeight:17.8,crownIrregularity:.14,crownLobes:0,crownGaps:0,leafClump:.15,leader:!0,attractionPoints:1100,segmentLength:.3,killDistance:.52,influenceDistance:1.3,tropism:[0,.68,0],jitter:.14,radiusExponent:2.7,baseRadius:.52,tipRadius:.008,rootFlare:.78,buttress:.65,radialSegments:16,leafShape:"cypress",leafSize:.82,leafDensity:4.2,leafDepth:8,leafTranslucency:.18,barkColor:"#736457",barkContrast:.65,barkStyle:"fibrous",leafColor:"#3d5d2f",leafColorVariation:.14,spacing:8}),mangrove:z({height:7,trunkHeight:2.6,crownShape:"hemisphere",crownRadius:4,crownHeight:4.4,attractionPoints:900,segmentLength:.3,killDistance:.6,influenceDistance:2.2,jitter:.35,baseRadius:.2,propRoots:11,leafSize:.5,leafDensity:1.8,barkColor:"#5e5248",leafColor:"#3d5f2a",spacing:6}),deadSnag:z({height:12,trunkHeight:5,crownRadius:3,crownHeight:7,attractionPoints:90,segmentLength:.55,killDistance:1.1,influenceDistance:3,jitter:.55,baseRadius:.35,tipRadius:.035,leafShape:"none",leafDensity:0,barkColor:"#8f877c",barkContrast:.7,spacing:25}),cactus:z({kind:"cactus",height:6,baseRadius:.28,stems:3,radialSegments:20,leafShape:"none",leafDensity:0,barkColor:"#4f6b3a",barkContrast:.3,spacing:10}),shrub:z({height:1.8,trunkHeight:.15,crownShape:"hemisphere",crownRadius:1.4,crownHeight:1.65,attractionPoints:500,segmentLength:.12,killDistance:.24,influenceDistance:.7,stems:4,trunkLean:.5,baseRadius:.05,tipRadius:.005,rootFlare:0,radialSegments:5,leafSize:.38,leafDensity:2.2,leafDepth:3,leafColor:"#4d6b2a",spacing:3}),dwarfShrub:z({height:.5,trunkHeight:.04,crownShape:"hemisphere",crownRadius:.6,crownHeight:.46,attractionPoints:300,segmentLength:.05,killDistance:.1,influenceDistance:.3,stems:5,trunkLean:.8,jitter:.4,baseRadius:.02,tipRadius:.003,rootFlare:0,radialSegments:4,leafSize:.16,leafDensity:2.2,leafDepth:3,leafColor:"#5e6e35",barkColor:"#4a3a30",spacing:1.2}),thornShrub:z({height:2.2,trunkHeight:.3,crownShape:"vase",crownRadius:1.6,crownHeight:1.9,attractionPoints:400,segmentLength:.14,killDistance:.28,influenceDistance:.9,stems:3,trunkLean:.4,jitter:.6,baseRadius:.06,tipRadius:.006,rootFlare:0,radialSegments:5,leafSize:.26,leafDensity:.9,leafDepth:2,barkColor:"#5b4a3d",leafColor:"#6b7a3a",spacing:4}),fern:z({kind:"fern",height:.9,baseRadius:.012,radialSegments:4,leafShape:"fern",leafSize:1,leafDensity:9,barkColor:"#4a5a2a",leafColor:"#4a7a2c",spacing:1.6}),reed:z({kind:"reed",height:2.2,baseRadius:.01,stems:12,radialSegments:4,leafShape:"blade",leafSize:1.4,leafDensity:2,barkColor:"#8a7a50",leafColor:"#7a8a45",spacing:.9,leanVariation:.15}),apple:z({height:5.8,trunkHeight:1.65,crownShape:"hemisphere",crownRadius:3.4,crownHeight:3.9,crownIrregularity:.58,crownLobes:6,crownGaps:.42,scaffoldBranches:5,scaffoldSpread:.7,scaffoldAngle:.3,leafClump:.62,attractionPoints:1750,segmentLength:.22,killDistance:.44,influenceDistance:1.85,jitter:.54,trunkLean:.16,tropism:[0,.02,0],radiusExponent:1.98,baseRadius:.24,tipRadius:.007,rootFlare:.45,buttress:.14,radialSegments:10,leafShape:"apple",leafSize:.6,leafDensity:3.5,leafDepth:4,leafTranslucency:.26,barkColor:"#5c493a",barkContrast:.74,barkStyle:"furrowed",leafColor:"#4a7029",leafColorVariation:.22,fruit:.48,fruitSize:.095,fruitColors:["#b3261e","#c8412a","#a51d2d","#d9a23a","#9fb33a"],spacing:6,scaleRange:[.85,1.15]}),berryBush:z({height:1.4,trunkHeight:.1,crownShape:"hemisphere",crownRadius:1.1,crownHeight:1.3,attractionPoints:420,segmentLength:.1,killDistance:.2,influenceDistance:.6,stems:5,trunkLean:.5,jitter:.35,baseRadius:.035,tipRadius:.004,rootFlare:0,radialSegments:4,leafSize:.3,leafDensity:2.4,leafDepth:3,barkColor:"#4e3d33",leafColor:"#3f6a2a",fruit:.7,fruitSize:.03,fruitColors:["#c0182a","#a3142a","#2a1f5c"],spacing:2.2,scaleRange:[.7,1.3]}),flowers:z({kind:"flowers",height:.45,stems:7,baseRadius:.004,radialSegments:3,leafShape:"blade",leafSize:.25,leafDensity:2,barkColor:"#4d7a2e",leafColor:"#4d7a2e",fruit:.9,fruitSize:.06,fruitColors:["#f2d43a","#ecebf2","#d9467a","#8a5cd6","#f08a2c","#e23b3b"],spacing:.6,scaleRange:[.7,1.3],hueVariation:.15,leanVariation:.1}),tallGrassTuft:z({kind:"tuft",height:.9,baseRadius:.01,leafShape:"blade",leafSize:.9,leafDensity:22,barkColor:"#6d7a3a",leafColor:"#7d8f45",leafColorVariation:.2,spacing:.7,scaleRange:[.6,1.3],hueVariation:.12,leanVariation:.1}),succulent:z({kind:"succulent",height:.3,baseRadius:.03,radialSegments:6,leafShape:"none",leafSize:.24,leafDensity:18,barkColor:"#6f9a7a",barkContrast:.15,spacing:.8,scaleRange:[.6,1.4],hueVariation:.15}),bamboo:z({kind:"bamboo",height:9,stems:14,baseRadius:.05,radialSegments:7,leafShape:"blade",leafSize:.32,leafDensity:5,barkColor:"#7f9a3e",barkContrast:.2,barkStyle:"ringed",leafColor:"#5f8a35",spacing:4,scaleRange:[.75,1.15],leanVariation:.05}),lilyPad:z({kind:"lilyPad",height:.05,leafShape:"none",leafSize:.35,leafDensity:5,barkColor:"#3f6b2a",barkContrast:.15,fruit:.3,fruitSize:.12,fruitColors:["#f4f1ee","#f2b6c8","#f7e27a"],spacing:1.2,scaleRange:[.7,1.4],leanVariation:0}),sagebrush:z({height:.95,trunkHeight:.14,crownShape:"hemisphere",crownRadius:.72,crownHeight:.82,crownIrregularity:.55,crownLobes:5,crownGaps:.35,leafClump:.55,attractionPoints:360,segmentLength:.075,killDistance:.15,influenceDistance:.52,iterations:120,tropism:[0,.06,0],jitter:.62,stems:3,trunkLean:.55,radiusExponent:2,baseRadius:.042,tipRadius:.004,rootFlare:.25,radialSegments:6,leafShape:"broad",leafStyle:"olive",leafSize:.22,leafDensity:2.6,leafDepth:3,barkColor:"#8b8378",barkContrast:.38,barkStyle:"fibrous",leafColor:"#8d9e85",leafColorVariation:.14,leafTranslucency:.18,spacing:1.8,scaleRange:[.75,1.25],hueVariation:.06,saturationVariation:.1,leanVariation:.08}),rabbitbrush:z({height:1.05,trunkHeight:.1,crownShape:"hemisphere",crownRadius:.78,crownHeight:.95,crownIrregularity:.38,crownLobes:6,crownGaps:.2,leafClump:.4,attractionPoints:420,segmentLength:.08,killDistance:.16,influenceDistance:.55,iterations:120,tropism:[0,.14,0],jitter:.34,stems:5,trunkLean:.45,radiusExponent:2.1,baseRadius:.044,tipRadius:.003,rootFlare:0,radialSegments:5,leafShape:"broad",leafStyle:"acacia",leafSize:.24,leafDensity:2.8,leafDepth:3,barkColor:"#787363",barkContrast:.45,barkStyle:"fibrous",leafColor:"#9ea550",leafColorVariation:.24,leafTranslucency:.2,spacing:2,scaleRange:[.75,1.25],hueVariation:.12,saturationVariation:.14,leanVariation:.06}),creosote:z({height:1.45,trunkHeight:.18,crownShape:"vase",crownRadius:1.05,crownHeight:1.28,crownIrregularity:.48,crownLobes:5,crownGaps:.55,leafClump:.62,attractionPoints:300,segmentLength:.12,killDistance:.24,influenceDistance:.85,iterations:120,tropism:[0,.28,0],jitter:.36,stems:6,trunkLean:.52,radiusExponent:2.15,baseRadius:.036,tipRadius:.004,rootFlare:0,radialSegments:5,leafShape:"broad",leafStyle:"acacia",leafSize:.24,leafDensity:1.35,leafDepth:2,barkColor:"#786e60",barkContrast:.36,barkStyle:"furrowed",leafColor:"#5a6b2c",leafColorVariation:.16,leafTranslucency:.16,spacing:3.5,scaleRange:[.78,1.24],hueVariation:.08,saturationVariation:.1,leanVariation:.07}),yucca:z({kind:"palm",height:.98,trunkHeight:.25,baseRadius:.055,trunkLean:.14,radialSegments:8,leafShape:"blade",leafSize:.65,leafDensity:34,barkColor:"#8d7f6a",barkContrast:.35,barkStyle:"fibrous",leafColor:"#7a9440",leafColorVariation:.18,leafTranslucency:.16,spacing:2.4,scaleRange:[.78,1.25],hueVariation:.08,saturationVariation:.12,leanVariation:.06}),savannahGrass:z({kind:"tuft",height:.96,baseRadius:.012,leafShape:"blade",leafSize:1.04,leafDensity:26,barkColor:"#8d7c46",leafColor:"#9e9346",leafColorVariation:.22,leafTranslucency:.32,spacing:.8,scaleRange:[.75,1.2],hueVariation:.12,saturationVariation:.14,leanVariation:.1}),bunchgrass:z({kind:"tuft",height:.58,baseRadius:.008,leafShape:"blade",leafSize:1.05,leafDensity:18,barkColor:"#7d7b58",leafColor:"#94996b",leafColorVariation:.22,leafTranslucency:.24,spacing:.65,scaleRange:[.7,1.25],hueVariation:.1,saturationVariation:.12,leanVariation:.1}),juniper:z({height:4.1,trunkHeight:.95,crownShape:"hemisphere",crownRadius:2.2,crownHeight:3.2,crownIrregularity:.6,crownLobes:6,crownGaps:.38,scaffoldBranches:4,scaffoldSpread:.65,scaffoldAngle:.55,leafClump:.6,attractionPoints:950,segmentLength:.18,killDistance:.36,influenceDistance:1.35,tropism:[0,.08,0],jitter:.56,trunkLean:.28,radiusExponent:2,baseRadius:.21,tipRadius:.008,rootFlare:.45,radialSegments:9,leafShape:"broad",leafStyle:"redwood",leafSize:.52,leafDensity:3,leafDepth:3,barkColor:"#8a7364",barkContrast:.45,barkStyle:"fibrous",leafColor:"#4c6d5c",leafColorVariation:.18,leafTranslucency:.16,spacing:6,scaleRange:[.78,1.22],hueVariation:.08,saturationVariation:.1,leanVariation:.06}),pinyon:z({height:4.8,trunkHeight:1.3,crownShape:"hemisphere",crownRadius:2.7,crownHeight:3.5,crownTiers:2,crownIrregularity:.52,crownLobes:5,crownGaps:.34,scaffoldBranches:4,scaffoldSpread:.68,scaffoldAngle:.48,leafClump:.5,attractionPoints:850,segmentLength:.2,killDistance:.4,influenceDistance:1.6,tropism:[0,.1,0],jitter:.42,trunkLean:.18,radiusExponent:2.05,baseRadius:.23,tipRadius:.009,rootFlare:.4,radialSegments:9,leafShape:"needle",leafStyle:"pine",leafSize:.72,leafDensity:2.1,leafDepth:3,barkColor:"#7a6454",barkContrast:.45,barkStyle:"plated",leafColor:"#3f5f34",leafColorVariation:.16,leafTranslucency:.16,spacing:6.5,scaleRange:[.78,1.22],hueVariation:.07,saturationVariation:.1,leanVariation:.04}),scrubOak:z({height:3.5,trunkHeight:.65,crownShape:"hemisphere",crownRadius:2.3,crownHeight:2.85,crownIrregularity:.55,crownLobes:6,crownGaps:.36,leafClump:.5,attractionPoints:1100,segmentLength:.17,killDistance:.34,influenceDistance:1.3,tropism:[0,.08,0],jitter:.46,stems:3,trunkLean:.38,radiusExponent:2,baseRadius:.13,tipRadius:.007,rootFlare:.25,radialSegments:8,leafShape:"oak",leafStyle:"oak",leafSize:.55,leafDensity:2.8,leafDepth:4,barkColor:"#736c63",barkContrast:.72,barkStyle:"furrowed",leafColor:"#5d742b",leafColorVariation:.24,leafTranslucency:.24,spacing:4.5,scaleRange:[.75,1.25],hueVariation:.1,saturationVariation:.14,leanVariation:.06}),cottonwood:z({height:10.5,trunkHeight:2.6,crownShape:"ellipsoid",crownRadius:5,crownHeight:7.9,crownIrregularity:.48,crownLobes:6,crownGaps:.34,scaffoldBranches:5,scaffoldSpread:.66,scaffoldAngle:.52,leafClump:.48,attractionPoints:1750,segmentLength:.28,killDistance:.56,influenceDistance:2.2,tropism:[0,.06,0],jitter:.3,trunkLean:.12,radiusExponent:2.05,baseRadius:.38,tipRadius:.011,rootFlare:.5,buttress:.15,radialSegments:11,leafShape:"birch",leafStyle:"birch",leafSize:.78,leafDensity:3.2,leafDepth:4,barkColor:"#847d73",barkContrast:.85,barkStyle:"furrowed",leafColor:"#6d8f2d",leafColorVariation:.25,leafTranslucency:.32,spacing:9,scaleRange:[.78,1.24],hueVariation:.1,saturationVariation:.14,leanVariation:.04}),deadfall:z({kind:"log",height:.55,trunkHeight:7,baseRadius:.3,stems:1,age:.55,radialSegments:9,leafShape:"none",leafDensity:0,leafColor:"#55702c",barkColor:"#5b4b3d",barkContrast:.7,fruit:.5,fruitSize:.16,fruitColors:["#c9a46b","#8a5a32","#ddd0b0"],spacing:9,scaleRange:[.6,1.3],hueVariation:.03,leanVariation:0,densityVariation:0}),stump:z({kind:"stump",height:.6,baseRadius:.3,rootFlare:.55,jitter:.5,age:.4,radialSegments:10,leafShape:"none",leafDensity:0,leafColor:"#55702c",barkColor:"#54463a",barkContrast:.75,fruit:.7,fruitSize:.14,fruitColors:["#c9a46b","#8a5a32","#ddd0b0"],spacing:8,scaleRange:[.7,1.4],hueVariation:.03,leanVariation:0,densityVariation:0}),fungi:z({kind:"fungi",height:.12,crownRadius:.12,stems:6,leafShape:"none",leafDensity:0,barkColor:"#e3d8c2",barkContrast:.15,barkStyle:"smooth",fruit:1,fruitSize:.08,fruitColors:["#a8642c","#8b5a2b","#c49a62","#b0291d"],spacing:1.5,scaleRange:[.6,1.4],hueVariation:.04,leanVariation:.05,densityVariation:0}),forestHerb:z({kind:"herb",height:.15,trunkHeight:.13,baseRadius:.004,radialSegments:3,leafShape:"blade",leafSize:.22,leafDensity:9,leafColor:"#4c7a2c",leafColorVariation:.12,barkColor:"#5f7d36",spacing:.9,scaleRange:[.7,1.3],leanVariation:.05}),hazel:z({height:4.5,trunkHeight:.5,crownShape:"vase",crownRadius:2.3,crownHeight:4.1,crownLobes:4,stems:7,trunkLean:.32,attractionPoints:900,segmentLength:.22,killDistance:.42,influenceDistance:1.3,tropism:[0,.14,0],jitter:.25,baseRadius:.05,tipRadius:.006,rootFlare:0,radialSegments:5,leafSize:.45,leafDensity:2.2,leafDepth:3,leafColor:"#4e7330",barkColor:"#7a6552",barkContrast:.25,barkStyle:"smooth",spacing:4,scaleRange:[.7,1.2]}),rhododendron:z({height:2.6,trunkHeight:.25,crownShape:"hemisphere",crownRadius:1.8,crownHeight:2.35,stems:5,trunkLean:.5,attractionPoints:520,segmentLength:.16,killDistance:.3,influenceDistance:.9,jitter:.35,baseRadius:.05,tipRadius:.006,rootFlare:0,radialSegments:5,leafSize:.4,leafDensity:2.6,leafDepth:3,leafColor:"#2f5424",leafColorVariation:.1,barkColor:"#5a4a3f",fruit:.3,fruitSize:.13,fruitColors:["#c2417a","#a33d8f","#d96aa0"],spacing:3.2,scaleRange:[.7,1.25]}),bilberry:z({height:.35,trunkHeight:.02,crownShape:"hemisphere",crownRadius:.45,crownHeight:.33,stems:6,trunkLean:.6,attractionPoints:140,segmentLength:.035,killDistance:.07,influenceDistance:.22,jitter:.35,baseRadius:.012,tipRadius:.002,rootFlare:0,radialSegments:3,leafSize:.1,leafDensity:2.4,leafDepth:3,leafColor:"#4f7a2c",barkColor:"#4b6a2f",fruit:.5,fruitSize:.012,fruitColors:["#24264f","#2c2f63","#1c1d3a"],spacing:.9,scaleRange:[.7,1.3]}),treeFern:z({kind:"palm",height:4.2,baseRadius:.13,trunkLean:.12,radialSegments:8,leafShape:"fern",leafSize:2.4,leafDensity:14,leafColor:"#3f7a2a",barkColor:"#4a3a2c",barkContrast:.8,barkStyle:"fibrous",spacing:4.5,scaleRange:[.7,1.3]}),tropicalHerb:z({kind:"herb",height:1,trunkHeight:1.1,baseRadius:.018,radialSegments:3,leafShape:"blade",leafSize:.9,leafDensity:7,leafColor:"#2f6b24",leafColorVariation:.1,barkColor:"#4d7a2e",spacing:2.2,scaleRange:[.7,1.3],leanVariation:.05}),understoryPalm:z({kind:"palm",height:2.2,baseRadius:.035,trunkLean:.25,radialSegments:6,leafShape:"palm",leafSize:1.3,leafDensity:9,leafColor:"#2f6a26",barkColor:"#5a6b3a",barkStyle:"ringed",spacing:2.6,scaleRange:[.7,1.3]}),bramble:z({height:1.3,trunkHeight:.05,crownShape:"hemisphere",crownRadius:1.5,crownHeight:1.25,stems:7,trunkLean:.9,tropism:[0,-.18,0],pendulous:.6,attractionPoints:420,segmentLength:.12,killDistance:.24,influenceDistance:.7,jitter:.4,baseRadius:.02,tipRadius:.004,rootFlare:0,radialSegments:4,leafSize:.28,leafDensity:2.2,leafDepth:3,leafColor:"#3d5f2a",barkColor:"#6a3f3a",barkContrast:.2,barkStyle:"smooth",fruit:.35,fruitSize:.022,fruitColors:["#1c1424","#2a1424","#8a1a2a"],spacing:2.4,scaleRange:[.7,1.3]}),hawthorn:z({height:5,trunkHeight:1,crownShape:"sphere",crownRadius:2.4,crownHeight:3.8,crownIrregularity:.55,crownLobes:4,scaffoldBranches:4,scaffoldSpread:.6,scaffoldAngle:.5,stems:2,trunkLean:.25,attractionPoints:1e3,segmentLength:.18,killDistance:.34,influenceDistance:1.3,jitter:.55,baseRadius:.12,tipRadius:.005,rootFlare:.2,radialSegments:6,leafShape:"oak",leafSize:.32,leafDensity:2.6,leafDepth:3,leafColor:"#3f6526",barkColor:"#5d544b",barkContrast:.5,fruit:.08,fruitSize:.02,fruitColors:["#a8161c","#c0262a","#8c1418"],spacing:4.5,scaleRange:[.75,1.2]}),bracken:z({kind:"fern",height:1.4,baseRadius:.012,radialSegments:4,leafShape:"fern",leafSize:1.15,leafDensity:7,barkColor:"#5a5a2a",leafColor:"#5b7f2e",leafColorVariation:.18,spacing:1.4,scaleRange:[.7,1.3]}),fireweed:z({kind:"flowers",height:1.2,stems:6,baseRadius:.006,radialSegments:3,leafShape:"blade",leafSize:.3,leafDensity:3,barkColor:"#6a4a3a",leafColor:"#3f6a2a",fruit:1,fruitSize:.07,fruitColors:["#c2337a","#d9479a","#b0306e"],spacing:.9,scaleRange:[.75,1.25],leanVariation:.06}),gorse:z({height:1.5,trunkHeight:.05,crownShape:"hemisphere",crownRadius:1.1,crownHeight:1.4,stems:6,trunkLean:.4,attractionPoints:460,segmentLength:.1,killDistance:.2,influenceDistance:.6,jitter:.45,baseRadius:.03,tipRadius:.004,rootFlare:0,radialSegments:4,leafShape:"needle",leafSize:.2,leafDensity:2.6,leafDepth:4,leafColor:"#3c5a22",barkColor:"#5a4a35",fruit:.15,fruitSize:.018,fruitColors:["#f2c418","#e8b310","#f7d43a"],spacing:2.2,scaleRange:[.7,1.3]}),willow:z({height:9,trunkHeight:1.6,crownShape:"sphere",crownRadius:4.2,crownHeight:7,crownIrregularity:.5,scaffoldBranches:5,scaffoldSpread:.65,scaffoldAngle:.75,pendulous:.75,stems:2,trunkLean:.22,attractionPoints:1900,segmentLength:.3,killDistance:.55,influenceDistance:2.1,tropism:[0,.02,0],jitter:.3,baseRadius:.3,tipRadius:.01,rootFlare:.4,radialSegments:9,leafShape:"birch",leafStyle:"birch",leafSize:.6,leafDensity:2.6,leafDepth:4,leafColor:"#6c8a45",leafColorVariation:.15,barkColor:"#5e5246",barkContrast:.7,spacing:7,scaleRange:[.7,1.15]}),alder:z({height:14,trunkHeight:3,crownShape:"ellipsoid",crownRadius:3.6,crownHeight:11,crownLobes:5,leader:!0,attractionPoints:1900,segmentLength:.32,killDistance:.6,influenceDistance:2.3,tropism:[0,.05,0],baseRadius:.28,radiusExponent:2.2,tipRadius:.01,rootFlare:.3,radialSegments:9,leafShape:"beech",leafStyle:"beech",leafSize:.65,leafDensity:2.6,leafDepth:3,leafColor:"#2f4d22",barkColor:"#4f4a46",barkContrast:.45,barkStyle:"smooth",fruit:.1,fruitSize:.025,fruitColors:["#3a2a20"],spacing:6,scaleRange:[.75,1.15]}),sedge:z({kind:"tuft",height:.6,baseRadius:.012,leafShape:"blade",leafSize:.65,leafDensity:26,barkColor:"#4f5f2a",leafColor:"#58702f",leafColorVariation:.12,spacing:.6,scaleRange:[.7,1.3],hueVariation:.06,leanVariation:.08}),maquis:z({height:2,trunkHeight:.15,crownShape:"hemisphere",crownRadius:1.5,crownHeight:1.85,crownIrregularity:.5,stems:5,trunkLean:.45,attractionPoints:480,segmentLength:.13,killDistance:.26,influenceDistance:.8,jitter:.45,baseRadius:.05,tipRadius:.005,rootFlare:0,radialSegments:5,leafStyle:"olive",leafSize:.24,leafDensity:2.6,leafDepth:3,leafColor:"#45572f",leafColorVariation:.18,barkColor:"#5a4c40",fruit:.06,fruitSize:.02,fruitColors:["#7a1a2a","#3a2a4a"],spacing:3,scaleRange:[.7,1.3]}),agave:z({kind:"succulent",height:1,baseRadius:.035,radialSegments:6,leafShape:"none",leafSize:.32,leafDensity:22,barkColor:"#7f9e95",barkContrast:.15,spacing:2.4,scaleRange:[.6,1.3],hueVariation:.08}),cushionPlant:z({height:.12,trunkHeight:.01,crownShape:"hemisphere",crownRadius:.3,crownHeight:.11,stems:8,trunkLean:.9,attractionPoints:150,segmentLength:.02,killDistance:.04,influenceDistance:.12,jitter:.3,baseRadius:.006,tipRadius:.0015,rootFlare:0,radialSegments:3,leafSize:.05,leafDensity:3,leafDepth:4,leafColor:"#4d6b2c",barkColor:"#4b5a2f",fruit:.2,fruitSize:.012,fruitColors:["#d9579a","#e07ab0","#f2f0f0"],spacing:.8,scaleRange:[.7,1.5]}),cottonGrass:z({kind:"flowers",height:.4,stems:8,baseRadius:.003,radialSegments:3,leafShape:"blade",leafSize:.25,leafDensity:2,barkColor:"#6b7a3a",leafColor:"#6d7f3a",fruit:1,fruitSize:.03,fruitColors:["#f4f3ee","#eceae2"],spacing:.5,scaleRange:[.7,1.3],leanVariation:.08})},Ml={maple:{...oe.maple,height:14,trunkHeight:2.9,crownRadius:4.9,crownHeight:10.8,baseRadius:.42},oak:{...oe.oak,height:15.5,trunkHeight:2.9,crownRadius:7.9,crownHeight:12.5,baseRadius:.54},beech:{...oe.beech,height:17.5,trunkHeight:3,crownRadius:5.9,crownHeight:14.3,baseRadius:.46},birch:{...oe.birch,height:13.5,trunkHeight:2.8,crownRadius:3.25,crownHeight:10.4,baseRadius:.23},apple:{...oe.apple,height:10.2,trunkHeight:2.75,crownRadius:5.5,crownHeight:7.2,baseRadius:.34,segmentLength:.28,killDistance:.56,influenceDistance:2.3,leafColor:"#4e752c",leafSize:.72,fruitSize:.115},cypress:{...oe.cypress,height:16,trunkHeight:2.75,crownRadius:1.55,crownHeight:13.2,crownIrregularity:.12,crownLobes:0,crownGaps:0,baseRadius:.36,tipRadius:.008,radiusExponent:2.7,rootFlare:.55,buttress:.32,attractionPoints:1050,segmentLength:.28,killDistance:.48,influenceDistance:1.2,tropism:[0,.68,0],jitter:.12,leafColor:"#436433",leafSize:.76,leafDensity:4.3,leafDepth:8}};function Fc(s,t){if(!Number.isFinite(t)||t<=0||t===1)return s;for(let n of[s.trunk,s.leaves,s.fruit]){if(!n)continue;let i=n.getAttribute("position").array;for(let r=0;r<i.length;r++)i[r]*=t;n.getAttribute("position").needsUpdate=!0,n.computeBoundingBox(),n.computeBoundingSphere()}let e=s.trunk.boundingBox.clone();return s.leaves&&e.union(s.leaves.boundingBox),s.fruit&&e.union(s.fruit.boundingBox),s.bounds.copy(e),s}function er(s,t=1,e={}){return Oc(s,t,[{detail:e.detail,maxTriangles:e.maxTriangles}],e)[0]}function Oc(s,t,e,n={}){let i=kc({...zi,...s}),r=i.kind==="colonization"?Zs(i,Qt(re(t,32485))):null;return e.map(o=>{let{detail:a=1,maxTriangles:c}=typeof o=="number"?{detail:o}:o,l=Math.min(1,Math.max(.05,a)),{trunk:h,leaves:u,fruit:f}=c!==void 0&&c>0?Bc(i,r,t,l,c):nr(i,r,t,l),d=Vn(h),p=u.positions.length?Vn(u):null,m=f.positions.length?Vn(f):null,g=d.boundingBox.clone();p&&g.union(p.boundingBox),m&&g.union(m.boundingBox);let x={trunk:d,leaves:p,fruit:m,bounds:g},_=1;return n.height!==void 0&&n.height>0&&g.max.y>1e-4&&(_*=n.height/g.max.y),n.scale!==void 0&&n.scale>0&&(_*=n.scale),_===1?x:Fc(x,_)})}function kc(s){let t=s.age??1;if(s.kind!=="colonization"||!(t<1))return s;let e=.08+.92*Math.max(0,t),n=Math.sqrt(e);return{...s,age:1,height:s.height*e,trunkHeight:s.trunkHeight*e,crownRadius:s.crownRadius*e*(.75+.25*e),crownHeight:s.crownHeight*e,baseRadius:s.baseRadius*e**1.5,tipRadius:s.tipRadius*Math.max(.5,e),rootFlare:s.rootFlare*e,buttress:s.buttress*e,propRoots:Math.round(s.propRoots*e),attractionPoints:Math.max(80,Math.round(s.attractionPoints*e)),segmentLength:s.segmentLength*n,killDistance:s.killDistance*n,influenceDistance:s.influenceDistance*n,scaffoldBranches:Math.round(s.scaffoldBranches*e),crownTiers:s.crownTiers?Math.max(2,Math.round(s.crownTiers*e)):s.crownTiers,leafSize:s.leafSize*(.55+.45*e),radialSegments:Math.max(4,Math.round(s.radialSegments*(.5+.5*e))),spacing:s.spacing*e}}var De=s=>s.indices.length/3;function nr(s,t,e,n,i=n){let r=Qt(re(e,32485)),o=Qt(re(e,7855)),a=Pe(),c=Pe(),l=Pe();switch(s.kind){case"palm":Es(s,r,n,a,c,i);break;case"cactus":Cs(s,r,n,a);break;case"fern":Rs(s,r,n,a,c,i);break;case"reed":Ps(s,r,n,a,c,i);break;case"flowers":Ls(s,r,n,a,c,l,i);break;case"tuft":Us(s,r,n,a,c,i);break;case"succulent":Ns(s,r,n,a,i);break;case"bamboo":Fs(s,r,n,a,c,i);break;case"lilyPad":Os(s,r,n,a,l);break;case"log":Gs(s,r,n,a,l,i);break;case"stump":Ws(s,r,n,a,l,i);break;case"fungi":Xs(s,r,n,a,l,i);break;case"herb":qs(s,r,n,a,c,i);break;default:ir(a,t,s,n),s.propRoots>0&&sr(a,t,s,Qt(re(e,36871)),n),ki(c,t,s,o,n),Bi(l,t,s,Qt(re(e,62465)),n)}return{trunk:a,leaves:c,fruit:l}}function Bc(s,t,e,n,i){if(!t)for(let u=n,f=1;;){let d=nr(s,null,e,u,f),p=De(d.trunk)+De(d.leaves)+De(d.fruit);if(p<=i||f<=.05)return d;u>.05?u=Math.max(.05,u*Math.min(.9,i/p)):f=Math.max(.05,f*Math.min(.9,i/p))}let r=tr(i*.1,n,(u,f)=>Bi(u,t,s,Qt(re(e,62465)),f,!0)),o=tr(i*.7-De(r),n,(u,f)=>ki(u,t,s,Qt(re(e,7855)),f,!0)),a=i-De(o)-De(r),c=s.tipRadius*(1+(1-n)*5),l=Pe(),h=null;for(let u=0;u<40;u++){l=Pe();let f=u===0?0:c*1.4**Math.max(0,u-3);if(ir(l,t,s,n,{prune:f,stride:Math.min(3,Math.max(1,u))}),s.propRoots>0&&sr(l,t,s,Qt(re(e,36871)),Math.min(n,.4)),h??=l,De(l)<=a)break}return zc(o,h,l),{trunk:l,leaves:o,fruit:r}}function zc(s,t,e){let n=js(t),i=js(e),r=n.area-i.area;if(r<=0||s.positions.length===0)return;let o=s.positions.data,a=[1/0,1/0,1/0],c=[-1/0,-1/0,-1/0];for(let p=0;p<s.positions.length;p++)a[p%3]=Math.min(a[p%3],o[p]),c[p%3]=Math.max(c[p%3],o[p]);let l=Math.PI/4*(c[1]-a[1])*Math.max(c[0]-a[0],c[2]-a[2]),h=r/Math.PI,u=.5*h/(h+l),f=[0,1,2].map(p=>(n.color[p]*n.area-i.color[p]*i.area)/r),d=s.colors.data;for(let p=0;p<s.colors.length;p+=3)for(let m=0;m<3;m++)d[p+m]=d[p+m]*(1-u)+Math.max(0,f[m])*u}function js(s){let t=s.positions.data,e=s.colors.data,n=s.indices.data,i=0,r=[0,0,0];for(let o=0;o<s.indices.length;o+=3){let a=n[o]*3,c=n[o+1]*3,l=n[o+2]*3,h=t[c]-t[a],u=t[c+1]-t[a+1],f=t[c+2]-t[a+2],d=t[l]-t[a],p=t[l+1]-t[a+1],m=t[l+2]-t[a+2],g=Math.hypot(u*m-f*p,f*d-h*m,h*p-u*d)/2;i+=g;for(let x=0;x<3;x++)r[x]+=(e[a+x]+e[c+x]+e[l+x])/3*g}return{area:i,color:r.map(o=>i>0?o/i:0)}}function tr(s,t,e){for(let n=t;n>1e-4;){let i=Pe();e(i,n);let r=De(i);if(r<=s)return i;n*=Math.min(.95,s/r*.97)}return Pe()}function ir(s,t,e,n,i){let r=t.positions,o=Array.from({length:t.count},()=>[]);for(let m=1;m<t.count;m++)o[t.parent[m]].push(m);let a=o.map(m=>m.length?m.reduce((g,x)=>t.tips[x]>t.tips[g]?x:g):-1),c=i?i.prune:n>=.8?0:e.tipRadius*(1+(1-n)*5),l=et(e.barkColor),h=m=>[r[m*3],r[m*3+1],r[m*3+2]],u=i?e.buttress>0?10:6:e.buttress>0?Math.max(20,Math.round(Math.max(e.radialSegments,24)*(.65+.35*n))):e.rootFlare>0?Math.max(10,Math.round(Math.max(e.radialSegments,12)*(.6+.4*n))):Math.max(3,Math.round(e.radialSegments*(.45+.55*n))),f=(r[3]*7.1+r[5]*3.3)%(Math.PI*2),d=[[-1,0]],p=0;for(;d.length;){let[m,g]=d.pop();if(m>=0&&t.radius[g]<c)continue;let x=m>=0?[m,g]:[g],_=g;for(;;){for(let D of o[_])D!==a[_]&&d.push([_,D]);let I=a[_];if(I<0||t.radius[I]<c)break;x.push(I),_=I}if(i&&i.stride>1){let I=x.splice(0);for(let D=0;D<I.length;D++)(D===0||D===I.length-1||D%i.stride===0)&&x.push(I[D])}if(x.length<2)continue;let y=x.map(h),w=x.map((I,D)=>D===0&&m>=0?t.radius[x[1]]:t.radius[I]),v=p++===0,b=0,M=0,A=t.radius[0];if(v){let I=Math.max(1.2,A*4.5+.4),D=[[y[0][0],y[0][1]-.35,y[0][2]],y[0]],G=[w[0],w[0]];for(let W=0;W<y.length-1;W++){let X=y[W],Y=y[W+1],st=w[W],pt=w[W+1],ot=i?1:X[1]<I*.45?4:X[1]<I?2:1;for(let xt=1;xt<=ot;xt++){let bt=xt/ot;D.push([X[0]+(Y[0]-X[0])*bt,X[1]+(Y[1]-X[1])*bt,X[2]+(Y[2]-X[2])*bt]),G.push(st+(pt-st)*bt)}}y.length=0,y.push(...D),w.length=0,w.push(...G)}else{let I=t.radius[m],D=w[1];if(b=Math.min(1,D/Math.max(e.tipRadius*3,1e-4)),b>0){let G=y[0],W=y[1],X=Math.hypot(W[0]-G[0],W[1]-G[1],W[2]-G[2]);if(w[0]=Math.min(I*.96,D*(1+.55*b)),n>=.6&&D>e.tipRadius*2.2&&X>1e-4){let Y=Math.min(.45,Math.max(.22,(I*.8+D*.9)/X));y.splice(1,0,[G[0]+(W[0]-G[0])*Y,G[1]+(W[1]-G[1])*Y,G[2]+(W[2]-G[2])*Y]),w.splice(1,0,Math.min(I*.94,D*(1+.34*b))),w[2]=Math.min(I*.92,D*(1+.08*b)),M=2}else M=1}w.length>=3&&(w[w.length-2]=Math.max(e.tipRadius*.7,w[w.length-2]*.85))}let C=v?u:i?3:Math.max(3,Math.round(e.radialSegments*Math.sqrt(w[0]/Math.max(A,1e-4))*(.45+.55*n))),T=.88+.12*(x[0]*.6180339%1),U=A*1.45+.14,P=A*2.4+.25;vt(s,y,w,{segments:C,card:v?-1:re(g,46247)/4294967296,color:[l[0]*T,l[1]*T,l[2]*T],closeEnd:!0,shape:v?(I,D,G)=>{let W=Math.max(0,G[1]),X=1+e.rootFlare*Math.exp(-W/U),Y=e.rootFlare>0?1+.14*e.rootFlare*(.5+.5*Math.cos(D*4+f+.4*Math.sin(D*2-f)))*Math.exp(-W/(U*.85)):1,st=e.buttress>0?1+e.buttress*1.35*(.86+.14*Math.sin(D*2+f*1.7))*(.5+.5*Math.cos(D*5+f+.25*Math.sin(D*2)))**2.4*Math.exp(-W/P):1,pt=(e.trunkBulge??0)>0?1+e.trunkBulge*Math.sin(Math.PI*Math.min(1,W/Math.max(e.trunkHeight,.5)))**1.3:1;return X*Y*st*pt}:M>0?(I,D)=>I<=M?1+.12*b*(1-I/(M+1))*(.5+.5*Math.cos(D*2)):1:void 0,shade:v?(I,D)=>{let G=Math.max(0,D[1]),W=.56+.44*Math.min(1,G/1.55),X=e.barkMarks>0?1-e.barkMarks*.42*Math.exp(-G/.6):1;return W*X}:M>0?I=>I===0?.82:I===1?.92:1:void 0,vertexShade:v&&(e.buttress>0||e.rootFlare>.25)?(I,D,G)=>{let W=Math.max(0,G[1]),X=Math.exp(-W/(P*.7));return X<.02?1:1-(1-(e.buttress>0?.5+.5*Math.cos(D*5+f+.25*Math.sin(D*2)):.5+.5*Math.cos(D*4+f+.4*Math.sin(D*2-f))))*X*(.08+.14*e.buttress)}:void 0})}}function sr(s,t,e,n,i){let r=et(e.barkColor).map(a=>a*.8),o=Math.max(4,Math.round(10*i));for(let a=0;a<e.propRoots;a++){let c=a/e.propRoots*Math.PI*2+n()*.5,l=e.trunkHeight*(.25+.5*n()),h=0;for(;h+1<t.count&&t.parent[h+1]===h&&t.positions[h*3+1]<l;)h++;let u=[t.positions[h*3],t.positions[h*3+1],t.positions[h*3+2]],f=e.crownRadius*(.35+.35*n())+l*.3,d=[u[0]+Math.cos(c)*f,-.4,u[2]+Math.sin(c)*f],p=[u[0]+Math.cos(c)*f*.45,u[1]+.35,u[2]+Math.sin(c)*f*.45],m=_n(u,p,d,o),g=e.baseRadius*.32;vt(s,m,m.map((x,_)=>g*(1-.35*(_/o))),{segments:Math.max(3,Math.round(6*i)),color:r})}}var Vc="viniverso.vegetacao/1",Hc=["oval","lanceolada","composta","grande","acicular","flor","bromelia","escama","ramo-oval","ramo-lanceolada","ramo-composta","ramo-grande","ramo-flor","ramo-acicular","ramo-escama","vazio"];function Hn(s,{cor:t=[1,1,1],matriz:e=null}={}){let n=s.attributes.position;if(!n||!n.count)return null;let i=n.count,r=new Float32Array(i*3),o=new Float32Array(i*3),a=new Float32Array(i*2),c=new Float32Array(i*3);for(let p=0;p<i;p++)r[p*3]=n.getX(p),r[p*3+1]=n.getY(p),r[p*3+2]=n.getZ(p);let l=s.attributes.normal;l||(s.computeVertexNormals(),l=s.attributes.normal);for(let p=0;p<i;p++)o[p*3]=l.getX(p),o[p*3+1]=l.getY(p),o[p*3+2]=l.getZ(p);let h=s.attributes.uv;if(h)for(let p=0;p<i;p++)a[p*2]=h.getX(p),a[p*2+1]=h.getY(p);let u=s.attributes.color;for(let p=0;p<i;p++){let m=u?[u.getX(p),u.getY(p),u.getZ(p)]:[1,1,1];c[p*3]=m[0]*t[0],c[p*3+1]=m[1]*t[1],c[p*3+2]=m[2]*t[2]}let f;if(s.index){f=new Uint32Array(s.index.count);for(let p=0;p<s.index.count;p++)f[p]=s.index.getX(p)}else{f=new Uint32Array(i);for(let p=0;p<i;p++)f[p]=p}let d={position:r,normal:o,uv:a,color:c,index:f};return e&&Gc(d,e),d}function Gc(s,t){let e=s.position,n=s.normal;for(let i=0;i<e.length;i+=3){let r=e[i],o=e[i+1],a=e[i+2];e[i]=t[0]*r+t[4]*o+t[8]*a+t[12],e[i+1]=t[1]*r+t[5]*o+t[9]*a+t[13],e[i+2]=t[2]*r+t[6]*o+t[10]*a+t[14];let c=n[i],l=n[i+1],h=n[i+2],u=t[0]*c+t[4]*l+t[8]*h,f=t[1]*c+t[5]*l+t[9]*h,d=t[2]*c+t[6]*l+t[10]*h,p=Math.hypot(u,f,d)||1;n[i]=u/p,n[i+1]=f/p,n[i+2]=d/p}return s}function ar(s,t){let e=new Int32Array(s.position.length/3).fill(-1),n=0;for(let r of t)for(let o=0;o<3;o++){let a=s.index[r*3+o];e[a]<0&&(e[a]=n++)}let i={position:new Float32Array(n*3),normal:new Float32Array(n*3),uv:new Float32Array(n*2),color:new Float32Array(n*3),index:new Uint32Array(t.length*3)};for(let r=0;r<e.length;r++){let o=e[r];o<0||(i.position.set(s.position.subarray(r*3,r*3+3),o*3),i.normal.set(s.normal.subarray(r*3,r*3+3),o*3),i.uv.set(s.uv.subarray(r*2,r*2+2),o*2),i.color.set(s.color.subarray(r*3,r*3+3),o*3))}return t.forEach((r,o)=>{i.index[o*3]=e[s.index[r*3]],i.index[o*3+1]=e[s.index[r*3+1]],i.index[o*3+2]=e[s.index[r*3+2]]}),i}function or(s,t="oval"){let e=Math.max(0,Hc.indexOf(t)),n=e%4*.25,i=Math.floor(e/4)*.25;for(let r=0;r<s.uv.length;r+=2){let o=Math.min(1,Math.max(0,s.uv[r])),a=Math.min(1,Math.max(0,s.uv[r+1]));s.uv[r]=n+.003+o*.244,s.uv[r+1]=i+.003+a*.244}return s}function cr(s){let t=[1/0,1/0,1/0],e=[-1/0,-1/0,-1/0];for(let n in s){let i=s[n].position;for(let r=0;r<i.length;r+=3)for(let o=0;o<3;o++)i[r+o]<t[o]&&(t[o]=i[r+o]),i[r+o]>e[o]&&(e[o]=i[r+o])}return{mn:t,mx:e}}function lr(s,t){let n=cr(s).mx[1];if(!(n>0)||!t)return 1;let i=t/n;for(let r in s){let o=s[r].position;for(let a=0;a<o.length;a++)o[a]*=i}return i}var rr={tronco:[.42,.33,.25],galhos:[.42,.33,.25],raizes:[.44,.35,.27],cipos:[.36,.33,.2],folhas:[.17,.33,.1]};function Wc(s,t){let e=s.color,n=e.length/3,i=0,r=new Float32Array(n);for(let a=0;a<n;a++)r[a]=.2126*e[a*3]+.7152*e[a*3+1]+.0722*e[a*3+2],i+=r[a];let o=i/Math.max(1,n)||1;for(let a=0;a<n;a++){let c=Math.min(1.4,Math.max(.6,r[a]/o));e[a*3]=t[0]*c,e[a*3+1]=t[1]*c,e[a*3+2]=t[2]*c}return s}function hr({gerador:s,especie:t,nome:e,seed:n,lods:i,meta:r,tempos:o,info:a,paleta:c=!0}){let l=i.map(h=>{for(let d of Object.keys(h))(!h[d]||!h[d].index.length)&&delete h[d];if(c)for(let d in h)rr[d]&&Wc(h[d],rr[d]);let u=0,f=0;for(let d in h)u+=h[d].index.length/3,f+=h[d].position.length/3;return{partes:h,triangulos:u,vertices:f}});return{formato:Vc,gerador:s,especie:t,nome:e,seed:n,lods:l,esqueleto:null,meta:{...r,caixa:cr(l[0].partes)},tempos:o,info:a}}function Xc(s){let t=new Set;for(let e of s.lods)for(let n in e.partes)for(let i of Object.values(e.partes[n]))i&&i.buffer&&t.add(i.buffer);return[...t]}function ur(s){self.onmessage=async t=>{let e=t.data;try{if(e.tipo==="catalogo"){self.postMessage({id:e.id,ok:!0,catalogo:s.info});return}let n=performance.now(),i=await s.gerar(e.especie,e.ajustes||{},e.opcoes||{});i.tempos={...i.tempos||{},total:performance.now()-n},self.postMessage({id:e.id,ok:!0,asset:i},Xc(i))}catch(n){self.postMessage({id:e.id,ok:!1,erro:String(n&&n.stack||n)})}}}var ye=(s,t,e=1)=>s[t]==null?e:s[t];function qc(s){let t=s.position.length/3,e=new Int32Array(t);for(let a=0;a<t;a++)e[a]=a;let n=a=>{for(;e[a]!==a;)e[a]=e[e[a]],a=e[a];return a},i=(a,c)=>{a=n(a),c=n(c),a!==c&&(e[a]=c)};for(let a=0;a<s.index.length;a+=3)i(s.index[a],s.index[a+1]),i(s.index[a],s.index[a+2]);let r=new Map;for(let a=0;a<t;a++){let c=Math.round(s.position[a*3]*2e3)+","+Math.round(s.position[a*3+1]*2e3)+","+Math.round(s.position[a*3+2]*2e3),l=r.get(c);l===void 0?r.set(c,a):i(a,l)}let o=new Int32Array(t);for(let a=0;a<t;a++)o[a]=n(a);return o}function fr(s,{altura:t,alturaFuste:e=.35}={}){let n=s.position,i=s.index.length/3,r=t;if(!r){r=0;for(let _=1;_<n.length;_+=3)r=Math.max(r,n[_])}let o=qc(s),a=new Map;for(let _=0;_<i;_++){let y=s.index[_*3],w=o[y],v=a.get(w);v||a.set(w,v={tris:0,minY:1/0,maxY:-1/0}),v.tris++;for(let b=0;b<3;b++){let M=n[s.index[_*3+b]*3+1];v.minY=Math.min(v.minY,M),v.maxY=Math.max(v.maxY,M)}}let c=-1,l=-1/0;for(let[_,y]of a){let w=(y.minY<r*.05?1:0)*1e6+(y.maxY-y.minY)*1e3+y.tris*.001;w>l&&(l=w,c=_)}let h=24,u=r*Math.max(.25,e)*1.25,f=[],d=0,p=0,m=1/0;for(let _=0;_<h;_++){let y=_/h*u,w=(_+1)/h*u,v=[],b=[];for(let T=0;T<n.length;T+=3){if(o[T/3]!==c)continue;let U=n[T+1];U<y||U>=w||Number.isFinite(m)&&Math.hypot(n[T]-d,n[T+2]-p)>m*2.5||(v.push(n[T]),b.push(n[T+2]))}if(v.length<6){f.push({cx:d,cz:p,r:m});continue}let M=T=>{let U=[...T].sort((P,I)=>P-I);return U[U.length>>1]};d=M(v),p=M(b);let A=v.map((T,U)=>Math.hypot(T-d,b[U]-p)),C=M(A);m=Number.isFinite(m)?Math.min(C,m*1.15):C,f.push({cx:d,cz:p,r:m})}let g={tronco:[],galhos:[],raizes:[]};for(let _=0;_<i;_++){let y=s.index[_*3],w=s.index[_*3+1],v=s.index[_*3+2],b=(n[y*3]+n[w*3]+n[v*3])/3,M=(n[y*3+1]+n[w*3+1]+n[v*3+1])/3,A=(n[y*3+2]+n[w*3+2]+n[v*3+2])/3,C=a.get(o[y]);if(o[y]!==c){g[C.minY<r*.04&&C.maxY<r*.5?"raizes":"galhos"].push(_);continue}if(M<-r*.004){g.raizes.push(_);continue}if(M>u){g.galhos.push(_);continue}let T=f[Math.max(0,Math.min(h-1,Math.floor(M/u*h)))],U=Math.hypot(b-T.cx,A-T.cz);g[U<=T.r*1.6?"tronco":M<r*.06?"raizes":"galhos"].push(_)}let x={};for(let _ in g)g[_].length&&(x[_]=ar(s,g[_]));return x}var dr=["mangrove","jungleEmergent","acacia","thornShrub","cactus","baobab","palm","treeFern","bamboo","oak","beech","maple","willow","pine","redwood","olive","agave"],pr=[...dr.filter(s=>oe[s]),...Object.keys(oe).filter(s=>!dr.includes(s))],Yc={id:"worldgen",nome:"threejs-worldgen (trees)",licenca:"Apache-2.0",repositorio:"https://github.com/AskAlice/threejs-worldgen",motor:"three.js \u22650.186 (WebGPU); geometria compat\xEDvel com 0.170",especies:pr.map(s=>({id:s,nome:s})),controles:["seed","altura","ramos","tortuosidade","curvatura","angulo","raizesQuantidade","folhasDensidade","resolucao"],partes:{tronco:"heuristica",galhos:"heuristica",raizes:"heuristica",folhas:"exata"}};async function Zc(s,t){let e=performance.now(),n=oe[pr.includes(s)?s:"oak"],i={...n};i.attractionPoints&&(i.attractionPoints=Math.max(20,Math.round(i.attractionPoints*ye(t,"ramos")))),i.scaffoldBranches&&(i.scaffoldBranches=Math.max(1,Math.round(i.scaffoldBranches*ye(t,"ramos")))),i.crownIrregularity!=null&&(i.crownIrregularity=Math.min(1,i.crownIrregularity*ye(t,"tortuosidade"))),i.scaffoldAngle!=null&&(i.scaffoldAngle=i.scaffoldAngle*ye(t,"angulo")),i.pendulous!=null&&(i.pendulous=Math.max(0,Math.min(1,i.pendulous-ye(t,"curvatura",0)*.5))),i.propRoots!=null&&(i.propRoots=Math.round(i.propRoots*ye(t,"raizesQuantidade"))),i.leafClump!=null&&(i.leafClump=i.leafClump*ye(t,"folhasDensidade"));let r=t.seed??734,o=er(i,r,{detail:Math.min(1,Math.max(.05,ye(t,"resolucao"))),height:t.altura||void 0}),a=performance.now(),c=Hn(o.trunk),l=fr(c,{altura:t.altura||n.height,alturaFuste:(n.trunkHeight||3)/(n.height||10)});return o.leaves&&(l.folhas=Hn(o.leaves),or(l.folhas,"oval")),o.fruit&&(l.extras=Hn(o.fruit)),t.altura||lr(l,0),hr({gerador:"worldgen",especie:s,nome:s,seed:r,lods:[l],meta:{folha:"oval",uvFolha:"atlas-lab",algoritmo:n.kind||"colonizacao",modoMalha:"tubos",nota:"Coloniza\xE7\xE3o do espa\xE7o com tubos e cart\xF5es; inclui manguezal com ra\xEDzes de escora e emergente de selva."},tempos:{crescimento:a-e,malha:[performance.now()-a]},info:{kind:n.kind}})}ur({info:Yc,gerar:Zc});export{Zc as gerar,Yc as info};
