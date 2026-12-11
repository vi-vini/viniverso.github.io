// FFT, espectro JONSWAP/TMA e espuma adaptados de ABYSSAL, por Sacha (@squall01337).
// MIT: veja oceano-abyssal.LICENSE. https://github.com/squall01337/abyssal-ocean
import * as THREE from "three";

export function createAbyssalOcean(renderer, {resolution=128, seaLevel=-56.6, sun, horizon, top, camera}) {
  const gl=renderer.getContext();
  if(!renderer.capabilities.isWebGL2||!gl.getExtension("EXT_color_buffer_float"))
    throw new Error("O oceano FFT requer WebGL2 e EXT_color_buffer_float");
  const N=[128,256].includes(resolution)?resolution:128;
  const LOG2N=Math.round(Math.log2(N)), CASC=2;
  const CASC_L=[768,121], BOUND=2*Math.PI*6/CASC_L[1];
  const CUT_LO=[.0001,BOUND],CUT_HI=[BOUND,9999];
  const P={windSpeed:6.0,windDir:38,fetch:100,depth:40,swell:.65,spread:.62,
    shortWaves:.0075,amplitude:.55,choppiness:1.1,
    foamThreshold:.72,foamStrength:1.05,foamDecay:.42};
const GL_HEAD = `
precision highp float;
precision highp int;
#define PI 3.141592653589793
vec2 cmul(vec2 a, vec2 b){ return vec2(a.x*b.x - a.y*b.y, a.x*b.y + a.y*b.x); }
float sat(float x){ return clamp(x, 0.0, 1.0); }
vec3  sat3(vec3 x){ return clamp(x, 0.0, 1.0); }
`;

const QUAD_VS = `${GL_HEAD}
in vec3 position;
out vec2 vUv;
void main(){ vUv = position.xy*0.5 + 0.5; gl_Position = vec4(position.xy, 0.0, 1.0); }`;

const quadGeom = new THREE.PlaneGeometry(2,2);
const quadCam  = new THREE.Camera();

function makePass(fs, uniforms, opts){
  opts = opts || {};
  const mat = new THREE.RawShaderMaterial({
    glslVersion: THREE.GLSL3, vertexShader: QUAD_VS, fragmentShader: fs,
    uniforms, depthTest: !!opts.depthTest, depthWrite: !!opts.depthWrite
  });
  if (opts.depthFunc) mat.depthFunc = opts.depthFunc;
  const mesh = new THREE.Mesh(quadGeom, mat);
  mesh.frustumCulled = false;
  const scn = new THREE.Scene(); scn.add(mesh);
  return {
    mat, u: uniforms,
    to(target){ renderer.setRenderTarget(target); renderer.render(scn, quadCam); }
  };
}

function rtRaw(w, h, count){
  const rt = new THREE.WebGLRenderTarget(w, h, {
    type: THREE.FloatType, format: THREE.RGBAFormat,
    minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter,
    depthBuffer: false, stencilBuffer: false, count: count || 1, generateMipmaps: false
  });
  rt.textures.forEach(t => { t.generateMipmaps = false;
    t.minFilter = THREE.NearestFilter; t.magFilter = THREE.NearestFilter; });
  return rt;
}
function rtSmooth(w, h, count){
  const rt = new THREE.WebGLRenderTarget(w, h, {
    type: THREE.HalfFloatType, format: THREE.RGBAFormat,
    minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter,
    wrapS: THREE.RepeatWrapping, wrapT: THREE.RepeatWrapping,
    depthBuffer: false, stencilBuffer: false, count: count || 1, generateMipmaps: false
  });
  rt.textures.forEach(t => { t.generateMipmaps = false;
    t.minFilter = THREE.LinearFilter; t.magFilter = THREE.LinearFilter;
    t.wrapS = THREE.RepeatWrapping; t.wrapT = THREE.RepeatWrapping; });
  return rt;
}
function makeButterflyTexture(n){
  const stages = Math.round(Math.log2(n));
  const rev = new Int32Array(n);
  for (let i = 0; i < n; i++){
    let x = i, r = 0;
    for (let b = 0; b < stages; b++){ r = (r << 1) | (x & 1); x >>= 1; }
    rev[i] = r;
  }
  const data = new Float32Array(stages*n*4);
  for (let s = 0; s < stages; s++){
    for (let y = 0; y < n; y++){
      const k    = (y * (n >> (s+1))) % n;
      const ang  = 2.0*Math.PI*k/n;               // +i : inverse transform
      const span = 1 << s;
      const top  = (y % (1 << (s+1))) < span;
      let z, w;
      if (s === 0){
        if (top){ z = rev[y];   w = rev[y+1]; }
        else    { z = rev[y-1]; w = rev[y];   }
      } else {
        if (top){ z = y;        w = y + span; }
        else    { z = y - span; w = y;        }
      }
      const o = (y*stages + s)*4;
      data[o] = Math.cos(ang); data[o+1] = Math.sin(ang); data[o+2] = z; data[o+3] = w;
    }
  }
  const t = new THREE.DataTexture(data, stages, n, THREE.RGBAFormat, THREE.FloatType);
  t.minFilter = t.magFilter = THREE.NearestFilter;
  t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping;
  t.needsUpdate = true;
  return t;
}
const butterflyTex = makeButterflyTexture(N);

/* ══════════════════════════════════════════════════════════════════════
   SIMULATION TARGETS
   ══════════════════════════════════════════════════════════════════════ */
const ppA = rtRaw(N, N, 2), ppB = rtRaw(N, N, 2);            // FFT ping-pong (2 MRT slots)
const h0RT     = [], resRT = [], foamRT = [];
for (let c = 0; c < CASC; c++){
  h0RT.push(rtRaw(N, N, 1));                                  // h0(k) | conj(h0(-k))
  resRT.push(rtSmooth(N, N, 2));                              // [0]=displacement+J  [1]=derivatives
  foamRT.push([ rtSmooth(N, N, 1), rtSmooth(N, N, 1) ]);      // temporal foam ping-pong
}
let foamIdx = 0;
const h0Pass = makePass(`${GL_HEAD}
uniform float uN, uL, uWind, uFetch, uDepth, uSwell, uSpread, uShort, uCutLo, uCutHi, uAmp;
uniform vec2  uWindDir;
uniform int   uSeed;
layout(location=0) out vec4 oH0;
const float G = 9.81;

uint pcg(uint v){ uint s = v*747796405u + 2891336453u;
  uint w = ((s >> ((s >> 28u) + 4u)) ^ s)*277803737u; return (w >> 22u) ^ w; }
float rnd(uint s){ return float(pcg(s))*(1.0/4294967296.0); }
vec2 gauss2(int nx, int nz){
  uint h = pcg(uint(nx + 262144)*1973u + uint(nz + 262144)*9277u + uint(uSeed)*26699u);
  float u1 = max(1e-7, rnd(h));
  float u2 = rnd(h ^ 0x9E3779B9u);
  float r  = sqrt(-2.0*log(u1));
  return vec2(r*cos(2.0*PI*u2), r*sin(2.0*PI*u2));
}
float disp(float k){ return sqrt(G*k*tanh(min(k*uDepth, 20.0))); }
float dispD(float k){
  float a  = min(k*uDepth, 20.0);
  float th = tanh(a), ch = cosh(a);
  float w  = max(sqrt(G*k*th), 1e-6);
  return G*(uDepth*k/(ch*ch) + th)/(2.0*w);
}
float jonswap(float w, float wp, float alpha){
  float sg = (w <= wp) ? 0.07 : 0.09;
  float r  = exp(-(w-wp)*(w-wp)/(2.0*sg*sg*wp*wp));
  float iw = 1.0/max(w, 1e-4);
  float p  = wp*iw; p = p*p*p*p;
  return alpha*G*G*pow(iw, 5.0)*exp(-1.25*p)*pow(3.3, r);
}
float tma(float w){
  float wh = w*sqrt(uDepth/G);
  if (wh <= 1.0) return 0.5*wh*wh;
  if (wh <  2.0) return 1.0 - 0.5*(2.0-wh)*(2.0-wh);
  return 1.0;
}
float normFac(float s){
  float s2 = s*s, s3 = s2*s, s4 = s3*s;
  if (s < 5.0) return -0.000564*s4 + 0.00776*s3 - 0.044*s2 + 0.192*s + 0.163;
  return -4.80e-8*s4 + 1.07e-5*s3 - 9.53e-4*s2 + 5.90e-2*s + 3.93e-1;
}
float cos2s(float th, float s){ return normFac(s)*pow(abs(cos(0.5*th)), 2.0*s); }
float spreadPow(float w, float wp){ return (w > wp) ? 9.77*pow(w/wp, -2.5) : 6.97*pow(w/wp, 5.0); }
float dirSpectrum(float th, float w, float wp){
  float s = spreadPow(w, wp) + 16.0*tanh(min(w/wp, 20.0))*uSwell*uSwell;
  float c = cos(th);
  return mix((2.0/PI)*c*c*step(0.0, c), cos2s(th, s), uSpread);
}
void main(){
  ivec2 id = ivec2(gl_FragCoord.xy);
  int nx = id.x - int(uN)/2;
  int nz = id.y - int(uN)/2;
  float dk = 2.0*PI/uL;
  vec2  k  = vec2(float(nx), float(nz))*dk;
  float kl = length(k);
  vec2 a = vec2(0.0), b = vec2(0.0);
  if (kl > 1e-6 && kl >= uCutLo && kl < uCutHi){
    float U     = max(uWind, 0.6);
    float F     = max(uFetch, 100.0);
    float wp    = 22.0*pow(G*G/(U*F), 1.0/3.0);
    float alpha = 0.076*pow(U*U/(F*G), 0.22);
    float w     = disp(kl);
    float base  = jonswap(w, wp, alpha)*tma(w)
                * exp(-kl*kl*uShort*uShort)
                * abs(dispD(kl))/kl * dk*dk;
    float thK = atan(k.y, k.x);
    float thW = atan(uWindDir.y, uWindDir.x);
    float dth = thK - thW;
    /* Tessendorf  h0 = (xi_r + i·xi_i)·sqrt(P).  KCAL is calibrated so that
       uAmp = 1 reproduces the Hasselmann fetch-limited law
       Hs = 0.0016·sqrt(gF)/U · U²/g  to within 2% over the whole UI range. */
    const float KCAL = 0.13;
    a = gauss2( nx,  nz)*sqrt(KCAL*max(base*dirSpectrum(dth,      w, wp), 0.0))*uAmp;
    b = gauss2(-nx, -nz)*sqrt(KCAL*max(base*dirSpectrum(dth + PI, w, wp), 0.0))*uAmp;
  }
  oH0 = vec4(a, b.x, -b.y);
}`, {
  uN:{value:N}, uL:{value:1}, uWind:{value:1}, uFetch:{value:1}, uDepth:{value:1},
  uSwell:{value:0}, uSpread:{value:0}, uShort:{value:0}, uCutLo:{value:0}, uCutHi:{value:0},
  uAmp:{value:1}, uWindDir:{value:new THREE.Vector2(1,0)}, uSeed:{value:1337}
});

/* ── PASS 2 : time evolution → 4 packed complex spectra ──────────────── */
const specPass = makePass(`${GL_HEAD}
uniform sampler2D uH0;
uniform float uN, uL, uTime, uDepth;
layout(location=0) out vec4 o0;
layout(location=1) out vec4 o1;
void main(){
  ivec2 id = ivec2(gl_FragCoord.xy);
  vec2  k  = (vec2(id) - uN*0.5)*(2.0*PI/uL);
  float kl = length(k);
  if (kl < 1e-6){ o0 = vec4(0.0); o1 = vec4(0.0); return; }
  vec4  h0 = texelFetch(uH0, id, 0);
  float w  = sqrt(9.81*kl*tanh(min(kl*uDepth, 20.0)));
  float c  = cos(w*uTime), s = sin(w*uTime);
  vec2  h  = cmul(h0.xy, vec2(c, s)) + cmul(h0.zw, vec2(c, -s));
  vec2  kn = k/kl;
  // Pack1 = Dx + i·Dz | Pack2 = Dy + i·dDx/dz | Pack3 = dDy/dx + i·dDy/dz | Pack4 = dDx/dx + i·dDz/dz
  o0 = vec4( cmul(h, vec2(kn.y, -kn.x)),        cmul(h, vec2(1.0, k.x*k.y/kl)) );
  o1 = vec4( cmul(h, vec2(-k.y, k.x)),          cmul(h, vec2(k.x*k.x/kl, k.y*k.y/kl)) );
}`, { uH0:{value:null}, uN:{value:N}, uL:{value:1}, uTime:{value:0}, uDepth:{value:1} });

/* ── PASS 3 : Cooley-Tukey butterfly (2 MRT slots at once) ───────────── */
const bfPass = makePass(`${GL_HEAD}
uniform sampler2D uSrc0, uSrc1, uBf;
uniform int uStage, uDir;
layout(location=0) out vec4 o0;
layout(location=1) out vec4 o1;
void main(){
  ivec2 id = ivec2(gl_FragCoord.xy);
  int   ix = (uDir == 0) ? id.x : id.y;
  vec4  bf = texelFetch(uBf, ivec2(uStage, ix), 0);
  ivec2 pa = (uDir == 0) ? ivec2(int(bf.z), id.y) : ivec2(id.x, int(bf.z));
  ivec2 pb = (uDir == 0) ? ivec2(int(bf.w), id.y) : ivec2(id.x, int(bf.w));
  vec2  tw = bf.xy;
  vec4 a0 = texelFetch(uSrc0, pa, 0), b0 = texelFetch(uSrc0, pb, 0);
  vec4 a1 = texelFetch(uSrc1, pa, 0), b1 = texelFetch(uSrc1, pb, 0);
  o0 = vec4(a0.rg + cmul(tw, b0.rg), a0.ba + cmul(tw, b0.ba));
  o1 = vec4(a1.rg + cmul(tw, b1.rg), a1.ba + cmul(tw, b1.ba));
}`, { uSrc0:{value:null}, uSrc1:{value:null}, uBf:{value:butterflyTex},
      uStage:{value:0}, uDir:{value:0} });

/* ── PASS 4 : unpack, normalise, fft-shift, build Jacobian ───────────── */
const asmPass = makePass(`${GL_HEAD}
uniform sampler2D uSrc0, uSrc1;
uniform float uN, uChop;
layout(location=0) out vec4 oDisp;
layout(location=1) out vec4 oDeriv;
void main(){
  ivec2 id = ivec2(gl_FragCoord.xy);
  float perm = (mod(float(id.x + id.y), 2.0) < 0.5) ? 1.0 : -1.0;
  float inv  = perm;               // the butterfly IS the unnormalised centred IDFT
  vec4 A = texelFetch(uSrc0, id, 0)*inv;   // A = (Dx, Dz, Dy, dDx/dz)
  vec4 B = texelFetch(uSrc1, id, 0)*inv;   // B = (dDy/dx, dDy/dz, dDx/dx, dDz/dz)
  float lam  = uChop;
  float dxdx = B.z*lam, dzdz = B.w*lam, dxdz = A.w*lam;
  float J    = (1.0 + dxdx)*(1.0 + dzdz) - dxdz*dxdz;   // < 0 ⇒ surface folds ⇒ breaking
  oDisp  = vec4(A.x*lam, A.z, A.y*lam, J);
  oDeriv = vec4(B.x, B.y, dxdx, dzdz);
}`, { uSrc0:{value:null}, uSrc1:{value:null}, uN:{value:N}, uChop:{value:1} });

/* ── PASS 5 : temporal foam accumulation (inject + diffuse + decay) ──── */
const foamPass = makePass(`${GL_HEAD}
uniform sampler2D uDisp, uPrev;
uniform float uN, uThresh, uStrength, uDecay, uDt;
layout(location=0) out vec4 oFoam;
void main(){
  vec2 uv = gl_FragCoord.xy/uN;
  float J  = texture(uDisp, uv).w;
  float inj = sat((uThresh - J)*uStrength);
  float t = 1.0/uN;
  float p = texture(uPrev, uv).r*0.40
          + (texture(uPrev, uv + vec2( t, 0.0)).r + texture(uPrev, uv + vec2(-t, 0.0)).r
          +  texture(uPrev, uv + vec2(0.0, t)).r + texture(uPrev, uv + vec2(0.0,-t)).r)*0.12
          + (texture(uPrev, uv + vec2( t, t)).r + texture(uPrev, uv + vec2( t,-t)).r
          +  texture(uPrev, uv + vec2(-t, t)).r + texture(uPrev, uv + vec2(-t,-t)).r)*0.03;
  p *= exp(-uDecay*uDt);
  oFoam = vec4(max(p - 0.03*uDt, inj));
}`, { uDisp:{value:null}, uPrev:{value:null}, uN:{value:N},
      uThresh:{value:0.6}, uStrength:{value:1}, uDecay:{value:0.4}, uDt:{value:0.016} });

let h0Dirty = true;
function rebuildSpectrum(){
  const ang = P.windDir*Math.PI/180;
  for (let c = 0; c < CASC; c++){
    const u = h0Pass.u;
    u.uL.value = CASC_L[c]; u.uWind.value = P.windSpeed; u.uFetch.value = P.fetch*1000;
    u.uDepth.value = P.depth; u.uSwell.value = P.swell; u.uSpread.value = P.spread;
    u.uShort.value = P.shortWaves; u.uCutLo.value = CUT_LO[c]; u.uCutHi.value = CUT_HI[c];
    u.uAmp.value = P.amplitude; u.uWindDir.value.set(Math.cos(ang), Math.sin(ang));
    h0Pass.to(h0RT[c]);
  }
  h0Dirty = false;
}

function simulate(t, dt){
  if (h0Dirty) rebuildSpectrum();
  for (let c = 0; c < CASC; c++){
    specPass.u.uH0.value = h0RT[c].texture;
    specPass.u.uL.value = CASC_L[c];
    specPass.u.uTime.value = t;
    specPass.u.uDepth.value = P.depth;
    specPass.to(ppA);

    let src = ppA, dst = ppB;
    for (let d = 0; d < 2; d++){
      for (let s = 0; s < LOG2N; s++){
        bfPass.u.uSrc0.value = src.textures[0];
        bfPass.u.uSrc1.value = src.textures[1];
        bfPass.u.uStage.value = s;
        bfPass.u.uDir.value = d;
        bfPass.to(dst);
        const tmp = src; src = dst; dst = tmp;
      }
    }
    asmPass.u.uSrc0.value = src.textures[0];
    asmPass.u.uSrc1.value = src.textures[1];
    asmPass.u.uChop.value = P.choppiness;
    asmPass.to(resRT[c]);

    foamPass.u.uDisp.value = resRT[c].textures[0];
    foamPass.u.uPrev.value = foamRT[c][foamIdx].texture;
    foamPass.u.uThresh.value = P.foamThreshold;
    foamPass.u.uStrength.value = P.foamStrength;
    foamPass.u.uDecay.value = P.foamDecay;
    foamPass.u.uDt.value = dt;
    foamPass.to(foamRT[c][1 - foamIdx]);
  }
  foamIdx = 1 - foamIdx;
}

  // A espuma acumula histórico; os alvos precisam começar transparentes.
  const initialTarget=renderer.getRenderTarget();
  try{for(const pair of foamRT)for(const target of pair){renderer.setRenderTarget(target);renderer.clear(true,false,false)}}
  finally{renderer.setRenderTarget(initialTarget)}
  const u={
    uD0:{value:resRT[0].textures[0]},uD1:{value:resRT[1].textures[0]},
    uV0:{value:resRT[0].textures[1]},uV1:{value:resRT[1].textures[1]},
    uF0:{value:foamRT[0][0].texture},uF1:{value:foamRT[1][0].texture},
    uHm:{value:null},uHmOrigin:{value:new THREE.Vector2()},uHmSize:{value:new THREE.Vector2(1,1)},
    uL0:{value:CASC_L[0]},uL1:{value:CASC_L[1]},uSea:{value:seaLevel},
    uTime:{value:0},uSun:{value:sun},uHorizon:{value:horizon},uTop:{value:top},
    uCam:{value:camera.position},uFogColor:{value:new THREE.Color(0xaaaaaa)},uFogDensity:{value:0}
  };
  let hmTex=null;
  const material=new THREE.ShaderMaterial({glslVersion:THREE.GLSL3,side:THREE.DoubleSide,
    uniforms:u,vertexShader:`
      uniform sampler2D uD0,uD1,uHm;
      uniform vec2 uHmOrigin,uHmSize;
      uniform float uL0,uL1,uSea;
      out vec3 vW; out float vShore;
      float bedAt(vec2 p){vec2 uv=(p-uHmOrigin)/uHmSize;
        if(any(lessThan(uv,vec2(0.)))||any(greaterThan(uv,vec2(1.))))return -1000.;
        return textureLod(uHm,uv,0.).r;}
      void main(){
        vec3 w=(modelMatrix*vec4(position,1.)).xyz;
        float bed=bedAt(w.xz);
        float shoal=smoothstep(0.,6.,uSea-bed);
        vec3 d=textureLod(uD0,w.xz/uL0,0.).xyz+textureLod(uD1,w.xz/uL1,0.).xyz;
        w.xz+=d.xz*mix(.08,1.,shoal);
        w.y=uSea+d.y*mix(.12,1.,shoal);
        vW=w;vShore=1.-smoothstep(0.,3.2,w.y-bed);
        gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);
      }`,fragmentShader:`
      uniform sampler2D uD0,uD1,uV0,uV1,uF0,uF1;
      uniform vec3 uSun,uHorizon,uTop,uCam,uFogColor;
      uniform float uL0,uL1,uTime,uFogDensity;
      in vec3 vW;in float vShore;
      out vec4 pc_fragColor;
      #define gl_FragColor pc_fragColor
      void main(){
        vec4 a=texture(uV0,vW.xz/uL0)+texture(uV1,vW.xz/uL1);
        float j=min(texture(uD0,vW.xz/uL0).w,texture(uD1,vW.xz/uL1).w);
        // Reamostra a cascata curta perto da câmera para revelar ondulações sem outro passe FFT.
        float nearRip=1.-smoothstep(3.,65.,length(uCam-vW));
        vec2 rip=texture(uV1,vW.xz/(uL1*.25)+vec2(uTime*.012,-uTime*.007)).xy*nearRip;
        vec3 N=normalize(vec3(-(a.x*1.8+rip.x*1.3)/(1.+a.z),1.,-(a.y*1.8+rip.y*1.3)/(1.+a.w)));
        vec3 V=normalize(uCam-vW), R=reflect(-V,N);
        float fr=.025+.55*pow(1.-max(dot(V,N),0.),4.);
        vec3 reflected=mix(uHorizon*.72,uTop*.85,smoothstep(-.05,.7,R.y));
        vec3 base=vec3(.012,.11,.17)*(.7+.3*max(dot(N,uSun),0.));
        float sunGlint=pow(max(dot(R,normalize(uSun)),0.),45.)*1.45;
        vec3 col=mix(base,reflected,fr)+uHorizon*sunGlint;
        float foamHistory=texture(uF0,vW.xz/uL0).r*.55+texture(uF1,vW.xz/uL1).r;
        float whitecap=clamp((.75-j)*.8+foamHistory,0.,1.);
        float shore=vShore*(.55+.45*sin(vW.x*.19+vW.z*.16-uTime*1.7));
        float foam=clamp(whitecap+shore,0.,.9);
        col=mix(col,vec3(.76,.84,.75),foam);
        float dist=length(uCam-vW);
        float fog=1.-exp(-dist*dist*uFogDensity*uFogDensity);
        gl_FragColor=vec4(mix(col,uFogColor,clamp(fog,0.,1.)),1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`});
  // Uma leitura assíncrona pequena mantém os navios na mesma onda sem bloquear cada quadro.
  const probeRT=new THREE.WebGLRenderTarget(8,1,{format:THREE.RGBAFormat,type:THREE.UnsignedByteType,
    minFilter:THREE.NearestFilter,magFilter:THREE.NearestFilter,depthBuffer:false,stencilBuffer:false});
  const shipPositions=Array.from({length:8},()=>new THREE.Vector2());
  const probePass=makePass(`${GL_HEAD}
    uniform sampler2D uD0,uD1;uniform float uL0,uL1;
    uniform vec2 uPos[8];layout(location=0) out vec4 oC;
    void main(){int i=int(gl_FragCoord.x);vec2 p=uPos[i];
      float h=texture(uD0,p/uL0).y+texture(uD1,p/uL1).y;
      float v=floor(clamp((h+4.)/8.,0.,1.)*65535.+.5);
      oC=vec4(floor(v/256.)/255.,mod(v,256.)/255.,0.,1.);}
  `,{uD0:{value:resRT[0].textures[0]},uD1:{value:resRT[1].textures[0]},
      uL0:{value:CASC_L[0]},uL1:{value:CASC_L[1]},uPos:{value:shipPositions}});
  let probePending=false,lastProbe=-Infinity,disposed=false;
  return {
    material,resolution:N,passesPerFrame:CASC*(2*LOG2N+3),
    setTerrain(hm){
      if(hmTex)hmTex.dispose();
      const data=new Float32Array(hm.D.length);
      for(let i=0;i<data.length;i++)data[i]=hm.D[i]>-1e8?hm.D[i]:-1000;
      hmTex=new THREE.DataTexture(data,hm.N+1,hm.N+1,THREE.RedFormat,THREE.FloatType);
      hmTex.minFilter=hmTex.magFilter=THREE.NearestFilter;
      hmTex.generateMipmaps=false;hmTex.needsUpdate=true;
      u.uHm.value=hmTex;u.uHmOrigin.value.set(hm.x0,hm.z0);
      u.uHmSize.value.set(hm.N/hm.isx,hm.N/hm.isz);
    },
    setFog(fog){u.uFogColor.value.copy(fog?.color||new THREE.Color(0xaaaaaa));
      u.uFogDensity.value=fog?.isFogExp2?Math.max(0,fog.density):0;},
    update(t,dt){
      const old=renderer.getRenderTarget();
      try{simulate(t,dt);}finally{renderer.setRenderTarget(old);}
      u.uF0.value=foamRT[0][foamIdx].texture;u.uF1.value=foamRT[1][foamIdx].texture;
      u.uTime.value=t;
    },
    sampleShips(ships,t){
      if(!ships.length||probePending||t-lastProbe<.25||disposed)return;
      lastProbe=t;probePending=true;
      ships.slice(0,8).forEach((s,i)=>shipPositions[i].set(s.base.x,s.base.z));
      const old=renderer.getRenderTarget();
      try{probePass.to(probeRT)}finally{renderer.setRenderTarget(old)}
      const pixels=new Uint8Array(8*4);
      renderer.readRenderTargetPixelsAsync(probeRT,0,0,8,1,pixels).then(()=>{
        if(disposed)return;
        ships.slice(0,8).forEach((s,i)=>{s.wave=((pixels[i*4]*256+pixels[i*4+1])/65535)*8-4});
      }).catch(e=>console.warn('sonda assíncrona do oceano:',e)).finally(()=>{probePending=false});
    },
    dispose(){
      disposed=true;material.dispose();hmTex?.dispose();butterflyTex.dispose();quadGeom.dispose();probeRT.dispose();
      [ppA,ppB,...h0RT,...resRT,...foamRT.flat()].forEach(rt=>rt.dispose());
      [h0Pass,specPass,bfPass,asmPass,foamPass,probePass].forEach(p=>p.mat.dispose());
    }
  };
}
