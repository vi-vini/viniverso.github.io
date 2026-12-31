// Clara Camarão (modelo clara-VR2, uma peça, com as cores de vértice dela) no mesmo cenário do Pedro Poti com o cajueiro.
// Cópia do visualizador do Pedro Poti (pedro-poti/pedro.js), nos moldes do visualizador do Felipe Camarão (index.html, MODELS["felipe-camarao"]).
// Estúdio de luz, material, luz pré-calculada, tremor PS1, controles e enquadramento seguem o código de lá.
// Diferenças: a escultura é uma peça só (não abre em partes), ocupa 90% da altura da tela e começa sem o tremor
// (a figura e a lança são finas, e o tremor do Felipe rasga o contorno; ?tremor no endereço liga uma versão suave).
// TESTE: um cajueiro procedural (o gerador do site, semente 11, uns 7 m de altura) em escala real logo atrás da escultura, todo no mesmo PLA bege;
// os galhos que cruzariam a figura foram podados, e três galhos e uma raiz se enroscam nela pelas costas e pelos lados, sem passar na frente do corpo.
// Copa de uns 5 m, mais baixa e cheia; casca e folhas com relevo (normal map), na mesma cor da escultura; galhos alargam na base para emendar.
// O cajueiro não entra no enquadramento: a câmera, os limites de zoom e o arraste continuam calculados só pela escultura.
const CFG={
 glb:"modelos/clara-camarao-vr2-cores.glb",leve:"modelos/clara-camarao-vr2-cores.glb",altura:2.0,   // na mesma altura do Pedro (2 m com a base), diante do mesmo cajueiro
 luz:null,
 camera:{az:0,el:3,encher:[.05,.05],lados:.05},   // de frente; folga de 5% em cima, 5% embaixo e 5% de cada lado
 ps1:{hz:12,trem:.3,grade:1.5,rosto:{c:[-.045,1.45,.0],r:[.075,.1,.09]}},   // tremor PS1, só com ?tremor no endereço; o rosto (elipsoide no espaço do GLB) fica de fora
 fundo:0x0e0202,
 cajueiro:{sementes:[0],inicial:0,glb:s=>`modelos/cajueiro-v${s}.glb`,leve:s=>`modelos/cajueiro-leve-v${s}.glb`,cajus:s=>`modelos/cajus-v${s}.json`,casca:"modelos/cajueiro-casca-relevo.jpg",folha:"modelos/cajueiro-folha-relevo.png",cascaM:0.8,cascaForca:1.1,folhaForca:0.9}};   // cajueiro já posicionado: tronco ~1,5 m atrás e 1,6 m à direita do próprio Pedro (esquerda da tela), cortado no chão (y=0)

const POS=(()=>{try{const p=JSON.parse(localStorage.getItem("clara-caju-pos-v1"));if(p&&p.pedro&&p.arvore)return p}catch{}return{pedro:[0,0],arvore:[0,-1.0]}})();   // cajueiro 1 m mais para trás que no Pedro: assim os galhos que abraçam passam atrás do arco dela
const $=s=>document.querySelector(s),canvas=$("#stage"),host=$("#viewer");
const IOS=/iP(hone|ad|od)/.test(navigator.userAgent)||(navigator.platform==="MacIntel"&&navigator.maxTouchPoints>1);
const weak=(navigator.hardwareConcurrency||4)<=4||(navigator.deviceMemory||4)<=2;
const celular=matchMedia("(pointer:coarse)").matches&&Math.min(screen.width,screen.height)<=600;
const versao=new URLSearchParams(location.search).get("versao");   // ?versao=leve ou ?versao=alta força uma das duas
const leve=versao==="leve"||versao!=="alta"&&(weak||celular);
const tremor=new URLSearchParams(location.search).has("tremor")&&!matchMedia("(prefers-reduced-motion: reduce)").matches;

function status(msg,retry){const el=$("#vstatus");el.hidden=!msg;el.replaceChildren();if(!msg)return;const p=document.createElement("span");p.textContent=msg;el.append(p);
 if(retry){const b=document.createElement("button");b.type="button";b.textContent="Tentar de novo";b.onclick=retry;el.append(b)}}

// estúdio: mapa de ambiente equirretangular com caixas de luz (principal, preenchimento, recorte e topo)
function estudio(THREE){const W=512,H=256,d=new Float32Array(W*H*4),R=Math.PI/180;
 const caixas=[[-45,38,48,32,5.2,[1,.94,.86]],[72,12,42,30,.9,[.86,.9,1]],[205,34,34,42,3.4,[1,.9,.8]],[0,84,44,44,1.1,[1,1,1]]];
 const sst=(a,b,x)=>{const t=Math.min(1,Math.max(0,(x-a)/(b-a)));return t*t*(3-2*t)};
 for(let j=0;j<H;j++){const lat=((j+.5)/H-.5)*Math.PI;for(let i=0;i<W;i++){const phi=((i+.5)/W-.5)*2*Math.PI,x=Math.cos(phi)*Math.cos(lat),z=Math.sin(phi)*Math.cos(lat),az=Math.atan2(x,z)/R,el=lat/R;
  const s=Math.sin(lat),amb=s>0?.035+.03*s:.03+.012*s;let r=amb,g=amb*.62,b=amb*.52;
  for(const [a0,e0,w,h,I,c] of caixas){const da=Math.abs(((az-a0)%360+540)%360-180),de=Math.abs(el-e0),k=(1-sst(w/2-4,w/2+2,da))*(1-sst(h/2-4,h/2+2,de));if(k>0){r+=I*c[0]*k;g+=I*c[1]*k;b+=I*c[2]*k}}
  const o=(j*W+i)*4;d[o]=r;d[o+1]=g;d[o+2]=b;d[o+3]=1}}
 const t=new THREE.DataTexture(d,W,H,THREE.RGBAFormat,THREE.FloatType);t.mapping=THREE.EquirectangularReflectionMapping;t.magFilter=t.minFilter=THREE.LinearFilter;t.generateMipmaps=false;t.needsUpdate=true;return t}

// PLA bege, o material do Felipe
const plaBege=THREE=>IOS?new THREE.MeshStandardMaterial({color:0xc89770,metalness:0,roughness:.5}):new THREE.MeshPhysicalMaterial({color:0xc89770,metalness:0,roughness:.5});

// luz pré-calculada: a irradiância do estúdio, com sombras e rebatimentos traçados na malha alta, vem de uma textura.
// O reflexo segue em tempo real; onde a normal curvada diz que ele bate na própria escultura, mostra a cor do plástico ao redor.
function comLuz(THREE,m,lz,L){const C=THREE.ShaderChunk,a="iblIrradiance += getIBLIrradiance( geometryNormal );",b="radiance += getIBLRadiance( geometryViewDir, geometryNormal, material.roughness );";
 if(!C.lights_fragment_maps.includes(a)||!C.lights_fragment_maps.includes(b))return;
 const U={luzMapa:{value:lz.mp},luzMax:{value:L.max},luzCurva:{value:lz.cv},luzReflexo:{value:lz.rf},luzRMax:{value:L.rmax}};
 m.onBeforeCompile=sh=>{Object.assign(sh.uniforms,U);
  sh.fragmentShader=sh.fragmentShader.replace("#include <common>","#include <common>\nuniform sampler2D luzMapa,luzCurva,luzReflexo;\nuniform float luzMax,luzRMax;")
   .replace("#include <lights_fragment_maps>","float luzOc=1.0;vec3 luzRef=vec3(0.0);\n"+C.lights_fragment_maps
    .replace(a,"iblIrradiance+=luzMax*texture2D(luzMapa,vAoMapUv).rgb*envMapIntensity;")
    .replace(b,`{vec3 cv=texture2D(luzCurva,vAoMapUv).rgb*2.0-1.0;vec3 lr=luzRMax*texture2D(luzReflexo,vAoMapUv).rgb;
 float vis=clamp(length(cv),0.0,1.0);
#ifdef USE_NORMALMAP_TANGENTSPACE
 vec3 bv=normalize(tbn*cv+1e-5);
#else
 vec3 bv=geometryNormal;
#endif
 vec3 rr=reflect(-geometryViewDir,geometryNormal);float cc=sqrt(1.0-vis),lb=0.12+0.5*material.roughness;
 luzOc=smoothstep(cc*0.5-lb,cc*0.5+lb,dot(rr,bv));luzRef=lr*envMapIntensity;
 radiance+=mix(luzRef,getIBLRadiance(geometryViewDir,geometryNormal,material.roughness),luzOc);}`))
   .replace("#include <aomap_fragment>","")};
 m.customProgramCacheKey=()=>"pedro-luz-1"}

async function carregaLuz(THREE){const tl=new THREE.TextureLoader(),L=CFG.luz,v=n=>leve?L[n+"Leve"]:L[n];
 const [mp,cv,rf]=await Promise.all(["mapa","curva","reflexo"].map(n=>tl.loadAsync(v(n))));
 for(const t of [mp,cv,rf]){t.flipY=false;t.anisotropy=4}mp.colorSpace=rf.colorSpace=THREE.SRGBColorSpace;return{mp,cv,rf}}

let S=null;
async function init(){
 const [THREE,{OrbitControls},{GLTFLoader},{MeshoptDecoder}]=await Promise.all([import("three"),import("three/addons/controls/OrbitControls.js"),import("three/addons/loaders/GLTFLoader.js"),import("three/addons/libs/meshopt_decoder.module.js")]);
 let renderer;try{renderer=new THREE.WebGLRenderer({canvas,antialias:!IOS,powerPreference:IOS?"default":"high-performance",logarithmicDepthBuffer:true})}catch(e){throw new Error("webgl")}
 let pr=Math.min(window.devicePixelRatio||1,IOS?2:weak?1.5:2);
 renderer.localClippingEnabled=true;   // corta as raízes do cajueiro no nível do chão da escultura
 // profundidade logarítmica: os galhos do cajueiro se cruzam de propósito, e no iPhone a profundidade comum não separa as superfícies a 5–15 m, então elas tremiam ao girar
 renderer.setPixelRatio(pr);renderer.toneMapping=THREE.NeutralToneMapping;renderer.toneMappingExposure=1.2;
 const scene=new THREE.Scene();scene.background=new THREE.Color(CFG.fundo);scene.environment=estudio(THREE);scene.environmentIntensity=1.3;
 if(IOS){scene.add(new THREE.HemisphereLight(0xfff1e6,0x3a1410,1.6));const f=new THREE.DirectionalLight(0xffffff,.8);f.position.set(-2,1.5,3);scene.add(f)}   // como no Felipe
 const camera=new THREE.PerspectiveCamera(35,1,.01,100),controls=new OrbitControls(camera,canvas);
 controls.enableDamping=true;controls.dampingFactor=.09;controls.enablePan=true;controls.screenSpacePanning=true;controls.panSpeed=.9;controls.rotateSpeed=.85;
 controls.touches={ONE:THREE.TOUCH.ROTATE,TWO:THREE.TOUCH.DOLLY_PAN};   // dois dedos: pinça aproxima, arrastar sem pinçar move a câmera

 // tremor PS1: os vértices encaixam numa grade de baixa resolução, que muda 12 vezes por segundo
 const PS={uSnap:{value:new THREE.Vector2(130,90)},uJit:{value:tremor?1:0},uSeed:{value:0},uOff:{value:new THREE.Vector2()},uTrem:{value:CFG.ps1.trem},uFaceC:{value:new THREE.Vector3()},uFaceR:{value:new THREE.Vector3()}};
 function ps1Patch(m){const antes=m.onBeforeCompile,chave=m.customProgramCacheKey();
  m.onBeforeCompile=(sh,r)=>{antes.call(m,sh,r);Object.assign(sh.uniforms,PS);
   sh.vertexShader=sh.vertexShader.replace("#include <common>","#include <common>\nuniform vec2 uSnap,uOff;\nuniform float uJit,uSeed,uTrem;\nuniform vec3 uFaceC,uFaceR;")
    .replace("#include <project_vertex>",`#include <project_vertex>
{vec2 psN=gl_Position.xy/gl_Position.w,psG=uSnap*0.5;
 float psK=uJit*smoothstep(1.0,1.8,length((transformed-uFaceC)/max(uFaceR,vec3(1e-5))));   // rosto: sem tremor, com transição suave
 vec2 psH=vec2(fract(sin(dot(transformed+uSeed,vec3(12.9898,78.233,37.719)))*43758.5453),fract(sin(dot(transformed.zxy-uSeed,vec3(39.346,11.135,83.155)))*24634.6345))-0.5;
 vec2 psO=uOff+psH*uTrem;vec2 psQ=(floor(psN*psG+0.5+psO)-psO)/psG;gl_Position.xy=mix(gl_Position.xy,psQ*gl_Position.w,psK);}`)};
  m.customProgramCacheKey=()=>chave+"|ps1";m.needsUpdate=true}
 let psPasso=-1,psTimer=0;
 function psTick(t){if(PS.uJit.value<.5||document.hidden)return;const s=Math.floor(t/1000*CFG.ps1.hz);
  if(s!==psPasso){psPasso=s;PS.uSeed.value=(s*13.37)%61;PS.uOff.value.set(Math.random(),Math.random())}
  clearTimeout(psTimer);psTimer=setTimeout(request,Math.max(4,(s+1)*1000/CFG.ps1.hz-t))}

 let raf=0,lastT=0,slow=0,pts=null,mexeu=false,anim=null,base=null;const tgt=new THREE.Vector3(),dims=new THREE.Vector3(1,1,1);

 // enquadramento exato: projeta os pontos e ajusta distância e centro até a escultura ocupar a faixa pedida da tela
 function encaixe(dir,mt,mb,ml){const cam=camera.clone(),box=new THREE.Box3().setFromPoints(pts),c=box.getCenter(new THREE.Vector3());
  const v=THREE.MathUtils.degToRad(cam.fov),th=Math.tan(v/2),asp=cam.aspect;let d=box.getSize(new THREE.Vector3()).length()/2/Math.sin(Math.min(v/2,Math.atan(th*asp)));
  const up=new THREE.Vector3(),rt=new THREE.Vector3(),q=new THREE.Vector3(),ty1=1-2*mt,ty0=-1+2*mb,tx=1-2*ml;
  for(let it=0;it<14;it++){cam.position.copy(c).addScaledVector(dir,d);cam.up.set(0,1,0);cam.lookAt(c);cam.updateMatrixWorld(true);
   let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9;for(const p of pts){q.copy(p).project(cam);if(q.x<x0)x0=q.x;if(q.x>x1)x1=q.x;if(q.y<y0)y0=q.y;if(q.y>y1)y1=q.y}
   const k=Math.max((y1-y0)/(ty1-ty0),(x1-x0)/(2*tx));rt.setFromMatrixColumn(cam.matrixWorld,0);up.setFromMatrixColumn(cam.matrixWorld,1);
   c.addScaledVector(up,((y1+y0)/2-(ty1+ty0)/2)*d*th).addScaledVector(rt,(x1+x0)/2*d*th*asp);d*=k}
  return{pos:c.clone().addScaledVector(dir,d),alvo:c,d}}
 function pose(){const g=THREE.MathUtils.degToRad,az=g(CFG.camera.az),el=g(CFG.camera.el);
  return encaixe(new THREE.Vector3(Math.sin(az)*Math.cos(el),Math.sin(el),Math.cos(az)*Math.cos(el)),CFG.camera.encher[0],CFG.camera.encher[1],CFG.camera.lados)}
 function limites(P){base=P;tgt.copy(P.alvo);controls.minDistance=P.d*.3;controls.maxDistance=P.d*4}
 function enquadra(){if(!pts)return;const P=pose();anim=null;controls.enabled=true;limites(P);camera.position.copy(P.pos);controls.target.copy(P.alvo);controls.update();request()}
 function recentra(){if(!pts)return;const P=pose();limites(P);mexeu=false;anim={t:0,p0:camera.position.clone(),a0:controls.target.clone(),P};controls.enabled=false;request()}
 const eio=t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;

 function size(){const r=host.getBoundingClientRect();if(r.width<2||r.height<2)return;renderer.setSize(Math.round(r.width),Math.round(r.height),false);camera.aspect=r.width/r.height;camera.updateProjectionMatrix();
  PS.uSnap.value.set(Math.max(40,Math.round(r.width/CFG.ps1.grade)),Math.max(30,Math.round(r.height/CFG.ps1.grade)));if(!mexeu)enquadra();request()}
 function request(){if(!raf)raf=requestAnimationFrame(tick)}
 function tick(t){raf=0;if(!pts)return;const dt=Math.min(.1,(t-lastT)/1000||.016);
  if(anim){anim.t=Math.min(1,anim.t+dt/1.15);const e=eio(anim.t);camera.position.lerpVectors(anim.p0,anim.P.pos,e);controls.target.lerpVectors(anim.a0,anim.P.alvo,e);camera.lookAt(controls.target);
   if(anim.t>=1){anim=null;controls.enabled=true;controls.update()}else request()}
  else controls.update(dt);
  psTick(t);renderer.render(scene,camera);
  // se o aparelho passar de ~34 ms por quadro durante um movimento contínuo, reduz a resolução (os passos do tremor, de 83 ms, não contam)
  const q=t-lastT;if(lastT&&q<70){if(q>34){if(++slow>=24&&pr>1){pr=Math.max(1,pr-.5);renderer.setPixelRatio(pr);slow=0;size()}}else slow=Math.max(0,slow-1)}
  lastT=t}
 // o arraste com dois dedos não deixa a escultura sair da tela: o alvo fica preso numa caixa em volta dela
 const lo=new THREE.Vector3(),hi=new THREE.Vector3();
 controls.addEventListener("change",()=>{if(pts&&!anim){lo.set(dims.x*.4,dims.y*.45,dims.x*.4);hi.copy(tgt).add(lo);lo.subVectors(tgt,lo);const a=controls.target.clone();controls.target.clamp(lo,hi);camera.position.add(controls.target.clone().sub(a))}request()});
 new ResizeObserver(size).observe(host);
 document.addEventListener("visibilitychange",()=>{if(!document.hidden)request()});
 canvas.addEventListener("webglcontextlost",e=>{e.preventDefault();status("O aparelho pausou o gráfico 3D. Volte para esta tela para continuar.")});
 canvas.addEventListener("webglcontextrestored",()=>{status("");request()});

 // dois toques rápidos voltam ao enquadramento inicial
 {let t0=0,x0=0,y0=0,moveu=false,ultimo=0;const ids=new Set();
  canvas.addEventListener("pointerdown",e=>{ids.add(e.pointerId);if(ids.size===1){t0=performance.now();x0=e.clientX;y0=e.clientY;moveu=false}else moveu=mexeu=true});
  canvas.addEventListener("pointermove",e=>{if(ids.has(e.pointerId)&&!moveu&&Math.hypot(e.clientX-x0,e.clientY-y0)>9)moveu=mexeu=true});
  canvas.addEventListener("pointerup",e=>{if(!ids.delete(e.pointerId)||ids.size||moveu||performance.now()-t0>450)return;const ag=performance.now();if(ag-ultimo<400){recentra();ultimo=0}else ultimo=ag});
  canvas.addEventListener("pointercancel",e=>ids.delete(e.pointerId));
  canvas.addEventListener("wheel",()=>{mexeu=true},{passive:true})}

 const loader=new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
 async function mostra(){
  const gltf=await loader.loadAsync(leve?CFG.leve:CFG.glb);
  const root=gltf.scene;let malha=null;root.traverse(o=>{if(!malha&&o.isMesh)malha=o});escMalha=malha;escRoot=root;
  const m=new THREE.MeshStandardMaterial({vertexColors:true,color:0xffffff,roughness:.62,metalness:0});malha.material=m;ps1Patch(m);   // as cores de vértice que vieram no FBX dela
  {root.updateMatrixWorld(true);const bb=new THREE.Box3().setFromObject(root),k=CFG.altura/(bb.max.y-bb.min.y);root.scale.setScalar(k);root.position.set(-(bb.min.x+bb.max.x)/2*k,-bb.min.y*k,-(bb.min.z+bb.max.z)/2*k)}
  root.updateMatrixWorld(true);const inv=malha.matrixWorld.clone().invert(),R=CFG.ps1.rosto;PS.uFaceC.value.fromArray(R.c).applyMatrix4(inv);PS.uFaceR.value.fromArray(R.r).divideScalar(malha.scale.x||1);
  const p=malha.geometry.attributes.position;pts=[];for(let i=0;i<p.count;i++)pts.push(new THREE.Vector3().fromBufferAttribute(p,i).applyMatrix4(malha.matrixWorld));
  new THREE.Box3().setFromPoints(pts).getSize(dims);root.position.x+=POS.pedro[0];root.position.z+=POS.pedro[1];root.updateMatrixWorld(true);scene.add(root);await renderer.compileAsync(scene,camera);size();status("");
  cajueiro()}
 // relevo da casca: normal map projetado pela posição no mundo, de três lados (sem costura, contínuo nas emendas dos galhos)
 function cascaTriplanar(m,tx){const U={uCasca:{value:tx},uEsc:{value:CFG.cajueiro.cascaM},uForca:{value:CFG.cajueiro.cascaForca}};
  m.onBeforeCompile=sh=>{Object.assign(sh.uniforms,U);
   sh.vertexShader=sh.vertexShader.replace("#include <common>","#include <common>\nvarying vec3 vTriPos;varying vec3 vTriN;")
    .replace("#include <project_vertex>","#include <project_vertex>\nvTriPos=(modelMatrix*vec4(transformed,1.0)).xyz;vTriN=normalize(mat3(modelMatrix)*objectNormal);");
   sh.fragmentShader=sh.fragmentShader.replace("#include <common>","#include <common>\nuniform sampler2D uCasca;uniform float uEsc,uForca;varying vec3 vTriPos;varying vec3 vTriN;")
    .replace("#include <normal_fragment_maps>",`{vec3 n=normalize(vTriN);vec3 b=pow(abs(n),vec3(4.0));b/=(b.x+b.y+b.z);vec3 p=vTriPos/uEsc;
 vec3 tx=texture2D(uCasca,p.zy).xyz*2.0-1.0,ty=texture2D(uCasca,p.xz).xyz*2.0-1.0,tz=texture2D(uCasca,p.xy).xyz*2.0-1.0;
 tx.xy*=uForca;ty.xy*=uForca;tz.xy*=uForca;
 vec3 nx=vec3(tx.xy+n.zy,abs(tx.z)*n.x),ny=vec3(ty.xy+n.xz,abs(ty.z)*n.y),nz=vec3(tz.xy+n.xy,abs(tz.z)*n.z);
 vec3 nw=normalize(nx.zyx*b.x+ny.xzy*b.y+nz.xyz*b.z);normal=normalize((viewMatrix*vec4(nw,0.0)).xyz);}`)};
  m.customProgramCacheKey=()=>"cajueiro-casca-1"}
 // o cajueiro carrega depois da escultura; se falhar, a escultura continua como está.
 // Cada posição do controle é uma variação leve do mesmo cajueiro (a 0 é a árvore aprovada): muda um pouco a dobra dos galhos, a altura e os galhos que abraçam a figura.
 let texC=null,chao=null,arvore=null,pedido=0;const cache=new Map();
 async function cajueiro(){try{const C=CFG.cajueiro,tl=new THREE.TextureLoader();
  const [tc,tf]=await Promise.all([tl.loadAsync(C.casca),tl.loadAsync(C.folha)]);chao=[new THREE.Plane(new THREE.Vector3(0,1,0),0)];
  for(const t of [tc,tf]){t.anisotropy=4;t.colorSpace=THREE.NoColorSpace}tc.wrapS=tc.wrapT=THREE.RepeatWrapping;texC={tc,tf};
  await semente(C.inicial);chaoDeFolhas()}catch(e){console.error("cajueiro:",e)}}
 // só na cena da Clara: o cajueiro nas cores naturais da versão procedural original (casca cinza-amarronzada, folhas verdes variadas, cajus vermelho-alaranjados)
 const natural=(c,r)=>new THREE.MeshStandardMaterial({color:c,roughness:r,metalness:0});
 function folhasVariadas(m){m.onBeforeCompile=sh=>{sh.vertexShader=sh.vertexShader.replace("#include <common>","#include <common>\nvarying vec3 vFolhaW;").replace("#include <project_vertex>","#include <project_vertex>\nvFolhaW=(modelMatrix*vec4(transformed,1.0)).xyz;");
  sh.fragmentShader=sh.fragmentShader.replace("#include <common>","#include <common>\nvarying vec3 vFolhaW;").replace("vec4 diffuseColor = vec4( diffuse, opacity );",`float fh=fract(sin(dot(floor(vFolhaW*2.5),vec3(12.9898,78.233,37.719)))*43758.5453),fg=fract(sin(dot(floor(vFolhaW*.45),vec3(39.3,11.1,83.2)))*24634.63);
 vec3 fc=mix(vec3(.13,.24,.035),vec3(.3,.38,.06),fh);fc=mix(fc,fc*vec3(1.15,1.05,.7),step(.6,fg)*.6);if(fh>.95)fc=vec3(.55,.42,.08);   // cachos com tons próprios, manchas mais amareladas e algumas folhas amarelando
 vec4 diffuseColor=vec4(fc,opacity);`)};m.customProgramCacheKey=()=>"cajueiro-folhas-cor-1"}
 async function semente(s){const C=CFG.cajueiro,n=++pedido,w=document.getElementById("semente");if(w)w.classList.add("carregando");
  try{let g=cache.get(s);if(!g){g=(await loader.loadAsync(leve?C.leve(s):C.glb(s))).scene;
    g.traverse(o=>{if(!o.isMesh)return;const fo=o.material.side===THREE.DoubleSide,m=fo?natural(0x5e7f2c,.6):natural(0x8d8577,.88);m.clippingPlanes=chao;
     if(fo){m.side=THREE.DoubleSide;m.normalMap=texC.tf;m.normalScale.set(C.folhaForca,C.folhaForca);folhasVariadas(m)}   // folhas: nervuras pelo UV de cada folha
     else cascaTriplanar(m,texC.tc);   // tronco, galhos e raízes
     o.material=m});cache.set(s,g)}
   if(n!==pedido)return;   // outra semente foi pedida enquanto esta carregava
   if(arvore)scene.remove(arvore);arvore=g;g.position.set(POS.arvore[0],0,POS.arvore[1]);scene.add(g);await renderer.compileAsync(scene,camera);request();
   fetch(C.cajus(s)).then(r=>r.json()).then(l=>{if(n===pedido)poeCajus(l)}).catch(e=>console.error("cajus:",e))}catch(e){console.error("cajueiro "+s+":",e)}
  finally{if(n===pedido){const w=document.getElementById("semente");if(w)w.classList.remove("carregando")}}}
 // cajus: pendurados nos galhos, com um brilho leve para serem achados. Um toque faz o caju cair para um dos lados da tela;
 // no ar ele vira, e pousa de pé sobre a parte larga, com a castanha em cima. Ao pousar ele não quica: só a polpa
 // (o pseudofruto) amassa e fica amassada; a castanha é dura e não deforma. Um toque no caju caído amassa mais um pouco.
 // Forma tirada do cajueiro de Pirangi, feito das fotos de caju que você mandou: polpa larga no lado da haste,
 // afinando até a ponta, com gomos rasos e um lado mais cheio; castanha em forma de rim, presa pela reentrância do meio.
 const CJ=[];let escRoot=null,modoMover=false,geoHaste=null,geoPolpa=null,geoCast=null,matPolpa=null,matCast=null,raio=null,cajuAnim=false,ultT=0,escMalha=null,pe=null;
 const LP=.066;   // comprimento da polpa (m); polpa menor e castanha grande, como ele pediu
 function feitio(){if(geoPolpa)return;
  const pr=[[0,0],[.010,-.0004],[.019,-.0018],[.025,-.0055],[.0275,-.012],[.0282,-.022],[.0272,-.036],[.0246,-.048],[.0205,-.060],[.0152,-.071],[.0098,-.079],[.006,-.085],[0,-.088]].map(([x,y])=>[x*.75,y*.75]).reverse().map(([x,y])=>new THREE.Vector2(x,y));   // de baixo para cima, para as faces ficarem para fora
  geoPolpa=new THREE.LatheGeometry(pr,24);const p=geoPolpa.attributes.position;
  for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),a=Math.atan2(z,x),u=-y/LP;
   const k=1+.045*Math.cos(5*a+.4)*Math.sin(Math.PI*Math.min(1,u*1.1))+.07*Math.cos(a)*Math.sin(Math.PI*u);   // gomos rasos e um lado mais cheio
   p.setXYZ(i,x*k+.004*Math.sin(Math.PI*u),y,z*k)}                                                         // leve curva, como nas fotos
  geoPolpa.computeVertexNormals();
  // castanha: rim bem marcado, curvado em C, deitado sob a ponta da polpa e preso pela reentrância do meio;
  // é ela que define o caju, então é grande (≈5,6 cm) e com a silhueta nítida
  {const NU=48,NV=22,L=.058,Te=56*Math.PI/180,Ra=L/(2*Math.sin(Te)),W=.0135,T=.0092,P=[],I=[];
   const w=u=>Math.sqrt(Math.max(0,1-(2*u-1)**2))*(1+.12*(2*u-1)**2);   // pontas redondas e cheias, como um rim
   for(let a=0;a<=NU;a++){const u=a/NU,th=-Te+2*Te*u,cx=Ra*Math.sin(th),cy=Ra*(1-Math.cos(th)),nx=-Math.sin(th),ny=Math.cos(th);   // normal no plano, para fora da curva
    const k=w(u),pinc=1-.3*Math.exp(-(((u-.5)/.12)**2));   // a reentrância do meio
    for(let b=0;b<NV;b++){const f=b/NV*2*Math.PI,ca=Math.cos(f),sa=Math.sin(f),r=W*k*(ca>0?pinc:1);P.push(cx+nx*r*ca,cy+ny*r*ca,T*k*sa)}}
   for(let a=0;a<NU;a++)for(let b=0;b<NV;b++){const p=a*NV+b,q=a*NV+(b+1)%NV,r=(a+1)*NV+b,t=(a+1)*NV+(b+1)%NV;I.push(p,r,q,q,r,t)}
   geoCast=new THREE.BufferGeometry();geoCast.setAttribute("position",new THREE.Float32BufferAttribute(P,3));geoCast.setIndex(I);
   geoCast.translate(0,-W*.84,0);geoCast.computeVertexNormals();
  }
  matPolpa=natural(0xe0481a,.45);matPolpa.emissive=new THREE.Color(0xff7a30);matPolpa.emissiveIntensity=.22;   // o brilho que chama o toque
  matCast=natural(0x8a5a33,.62);geoHaste=new THREE.CylinderGeometry(.0025,.0035,.03,6);geoHaste.translate(0,.014,0);                                                          // mesma cor da escultura, mais fosca
  raio=new THREE.Raycaster()}
 function poeCajus(lista){feitio();for(const c of CJ)scene.remove(c.g);CJ.length=0;
  lista.forEach(([x,y,z],i)=>{x+=POS.arvore[0];z+=POS.arvore[1];const g=new THREE.Group(),m=new THREE.Mesh(geoPolpa,matPolpa),n=new THREE.Mesh(geoCast,matCast),alvo=new THREE.Mesh(new THREE.SphereGeometry(.16,8,6),new THREE.MeshBasicMaterial({visible:false}));
   n.position.y=-LP+.004;alvo.position.y=-.05;const hs=new THREE.Mesh(geoHaste,matCast);g.add(m,n,alvo,hs);g.position.set(x,y,z);g.rotation.y=Math.random()*6.28;g.scale.setScalar(1.3);scene.add(g);
   const c={g,m,n,alvo,hs,i,est:"galho",s:1,sAlvo:1,vs:0};CJ.push(c);viraCast(c)});
  request()}
 // onde o caju pousa: perto da borda da tela (alternando esquerda e direita), na parte de baixo do quadro, no chão
 const _v=new THREE.Vector3(),_n=new THREE.Vector2(),plano=new THREE.Plane(new THREE.Vector3(0,1,0),0);
 function pouso(c){const lado=c.i%2?1:-1;
  for(const f of [[.78,-.74],[.7,-.68],[.62,-.6],[.5,-.55]]){_n.set(lado*(f[0]+Math.random()*.06),f[1]-Math.random()*.06);raio.setFromCamera(_n,camera);
   if(!raio.ray.intersectPlane(plano,_v))continue;if(pe&&Math.hypot(_v.x-pe.x,_v.z-pe.z)<pe.r+.12)continue;
   if(_v.distanceTo(camera.position)>12)continue;return _v.clone()}
  return null}
 function tocaCaju(e){if(!CJ.length)return false;const r=canvas.getBoundingClientRect();_n.set((e.clientX-r.left)/r.width*2-1,-((e.clientY-r.top)/r.height)*2+1);
  raio.setFromCamera(_n,camera);const hit=raio.intersectObjects(CJ.map(c=>c.alvo),false)[0];if(!hit)return false;const c=CJ.find(c=>c.alvo===hit.object);
  if(c.est==="galho"){const g=c.g,p0=g.position.clone(),alvo=pouso(c)||new THREE.Vector3(p0.x,0,p0.z);alvo.y=FOLHA_Y+.004;
   const vy=.8,h=p0.y-alvo.y,T=(vy+Math.sqrt(vy*vy+2*9.8*h))/9.8;   // tempo de voo de um lançamento leve para cima até o chão
   const yaw=new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0,1,0),Math.atan2(alvo.x-p0.x,alvo.z-p0.z));
   c.voo={p0,alvo,vy,T,t:0,q0:g.quaternion.clone(),q1:yaw.multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1,0,0),Math.PI))};c.est="caindo"}
  else if(c.est==="chao"){c.sAlvo=Math.max(.8,c.sAlvo-.04)}   // caído: cada toque amassa mais um pouco, sem pular
  if(!cajuAnim){cajuAnim=true;ultT=performance.now();requestAnimationFrame(passoCajus)}return true}
 // a castanha gira no próprio eixo para mostrar o C de perfil para a câmera
 const _l=new THREE.Vector3();function viraCast(c){c.g.updateMatrixWorld();_l.copy(camera.position);c.g.worldToLocal(_l);c.n.rotation.y=Math.atan2(_l.x,_l.z)}
 function passoCajus(t){const dt=Math.min(.07,(t-ultT)/1000);ultT=t;let vivo=false;
  for(const c of CJ){const g=c.g;
   if(c.est==="caindo"){const V=c.voo;V.t=Math.min(V.T,V.t+dt);const f=V.t/V.T;vivo=true;
    g.position.set(V.p0.x+(V.alvo.x-V.p0.x)*f,V.p0.y+V.vy*V.t-4.9*V.t*V.t,V.p0.z+(V.alvo.z-V.p0.z)*f);
    g.quaternion.slerpQuaternions(V.q0,V.q1,Math.min(1,f*1.15));
    if(V.t>=V.T){g.position.copy(V.alvo);g.quaternion.copy(V.q1);c.est="chao";c.sAlvo=.9;c.vs=0;c.hs.visible=false}}   // pousa de pé: polpa embaixo, castanha em cima
   if(Math.abs(c.s-c.sAlvo)>.001||Math.abs(c.vs)>.001){const k=1600,amort=2*Math.sqrt(k);c.vs+=(k*(c.sAlvo-c.s)-amort*c.vs)*dt;c.s+=c.vs*dt;   // mola criticamente amortecida: amassa sem voltar nem quicar
    if(c.s<c.sAlvo&&c.vs<0){c.s=c.sAlvo;c.vs=0}vivo=true}else c.s=c.sAlvo;
   const b=1/Math.sqrt(c.s);c.m.scale.set(b,c.s,b);c.n.position.y=(-LP+.004)*c.s;viraCast(c)}   // só a polpa deforma; a castanha só acompanha a altura
  renderer.render(scene,camera);if(vivo)requestAnimationFrame(passoCajus);else{cajuAnim=false;request()}}

 // chão de folhas secas de cajueiro: arrastar o dedo sobre elas varre as folhas; arrastar fora delas move a câmera como antes
 const FOLHA_Y=.006;let folhas=null;
 function chaoDeFolhas(){if(folhas||!pts)return;
  let y0=1e9;for(const p of pts)if(p.y<y0)y0=p.y;let cx=0,cz=0,n=0;for(const p of pts)if(p.y<y0+.06){cx+=p.x;cz+=p.z;n++}cx/=n||1;cz/=n||1;
  let r=0;for(const p of pts)if(p.y<y0+.06)r=Math.max(r,Math.hypot(p.x-cx,p.z-cz));pe={x:cx,z:cz,r};
  const s=new THREE.Shape();s.moveTo(0,0);s.bezierCurveTo(.18,.07,.5,.27,.78,.25);s.bezierCurveTo(1.02,.22,1.04,-.22,.78,-.25);s.bezierCurveTo(.5,-.27,.18,-.07,0,0);   // folha obovada, mais larga perto da ponta
  const geo=new THREE.ShapeGeometry(s,6);geo.rotateX(-Math.PI/2);geo.translate(-.5,0,0);{const q=geo.attributes.position;
   for(let i=0;i<q.count;i++){const x=q.getX(i),z=q.getZ(i);q.setY(i,.09*Math.abs(z)+.06*x*x)}}   // nervura dobrada e folha um pouco curvada
  geo.computeVertexNormals();
  const N=leve?600:1100,m=natural(0xffffff,.8);m.side=THREE.DoubleSide;
  const im=new THREE.InstancedMesh(geo,m,N);im.frustumCulled=false;const L=[];
  // espalhadas no chão em volta da escultura e do cajueiro, mais densas embaixo da copa
  const tr={x:cx-1.6+POS.arvore[0],z:cz-1.5+POS.arvore[1]};let i=0,tent=0;
  while(i<N&&tent<N*20){tent++;const sob=Math.random()<.45,ang=Math.random()*6.283,rr=sob?Math.sqrt(Math.random())*2.4:Math.sqrt(Math.random())*3.4;
   const x=(sob?tr.x:cx)+Math.cos(ang)*rr,z=(sob?tr.z:cz+.6)+Math.sin(ang)*rr;if(Math.hypot(x-cx,z-cz)<r+.04)continue;
   L.push({x,z,y:FOLHA_Y+Math.random()*.006,yaw:Math.random()*6.283,inc:(Math.random()-.5)*.25,rol:(Math.random()-.5)*.4,e:.1+Math.random()*.06,vx:0,vz:0,vy:0,vr:0,vivo:false});i++}
  {const cs=[0x8b7a4c,0x9a7d45,0x7d6b3e,0x6f7a3a,0xa58a52,0x8f6a3c],cc=new THREE.Color();for(let k=0;k<L.length;k++)im.setColorAt(k,cc.setHex(cs[(Math.random()*cs.length)|0]).multiplyScalar(.85+Math.random()*.3));if(im.instanceColor)im.instanceColor.needsUpdate=true}   // folhas secas: marrons e verde-oliva
  im.count=L.length;folhas={im,L,ativas:new Set(),N:L.length};for(let k=0;k<L.length;k++)poeFolha(k);im.instanceMatrix.needsUpdate=true;scene.add(im);request()}
 const _m=new THREE.Matrix4(),_q=new THREE.Quaternion(),_e=new THREE.Euler(),_p=new THREE.Vector3(),_s=new THREE.Vector3();
 function poeFolha(k){const f=folhas.L[k];_e.set(f.inc,f.yaw,f.rol,"YXZ");_q.setFromEuler(_e);_p.set(f.x,f.y,f.z);_s.set(f.e,f.e,f.e);folhas.im.setMatrixAt(k,_m.compose(_p,_q,_s))}
 function chaoNoPonto(cx,cy){const r=canvas.getBoundingClientRect();_n.set((cx-r.left)/r.width*2-1,-((cy-r.top)/r.height)*2+1);raio.setFromCamera(_n,camera);
  if(!raio.ray.intersectPlane(plano,_v))return null;return _v.clone()}
 function naFolhagem(p){if(!p||!folhas)return false;for(const f of folhas.L)if((f.x-p.x)**2+(f.z-p.z)**2<.09)return true;return false}
 function varre(p,dx,dz,dt){const R=.26,vel=Math.hypot(dx,dz)/Math.max(dt,.008);if(vel<.02)return;const ux=dx/Math.hypot(dx,dz),uz=dz/Math.hypot(dx,dz);
  for(let k=0;k<folhas.L.length;k++){const f=folhas.L[k],ex=f.x-p.x,ez=f.z-p.z,d2=ex*ex+ez*ez;if(d2>R*R)continue;const w=1-Math.sqrt(d2)/R,v=Math.min(3.2,vel)*w;
   const lat=(ex*uz-ez*ux)>0?1:-1;f.vx+=(ux*.85+uz*lat*.35)*v;f.vz+=(uz*.85-ux*lat*.35)*v;f.vy=Math.max(f.vy,.5*w*Math.min(1,vel));f.vr+=(Math.random()-.5)*8*w;
   if(!f.vivo){f.vivo=true;folhas.ativas.add(k)}}
  if(!folhaAnim){folhaAnim=true;ultF=performance.now();requestAnimationFrame(passoFolhas)}}
 let folhaAnim=false,ultF=0;
 function passoFolhas(t){const dt=Math.min(.06,(t-ultF)/1000);ultF=t;const A=folhas.ativas;
  for(const k of A){const f=folhas.L[k];f.x+=f.vx*dt;f.z+=f.vz*dt;f.y+=f.vy*dt;f.vy-=3.2*dt;const amort=Math.exp(-(f.y>FOLHA_Y+.01?1.6:5.5)*dt);
   f.vx*=amort;f.vz*=amort;f.yaw+=f.vr*dt;f.vr*=Math.exp(-4*dt);f.rol+=f.vr*.15*dt;
   if(f.y<=FOLHA_Y){f.y=FOLHA_Y+Math.random()*.004;f.vy=0;f.rol*=.6}
   if(pe){const ex=f.x-pe.x,ez=f.z-pe.z,d=Math.hypot(ex,ez);if(d<pe.r+.03){f.x=pe.x+ex/d*(pe.r+.03);f.z=pe.z+ez/d*(pe.r+.03)}}   // não entram na base da escultura
   poeFolha(k);if(Math.hypot(f.vx,f.vz)<.01&&f.y<=FOLHA_Y+.006&&Math.abs(f.vr)<.05){f.vivo=false;A.delete(k)}}
  folhas.im.instanceMatrix.needsUpdate=true;renderer.render(scene,camera);if(A.size)requestAnimationFrame(passoFolhas);else{folhaAnim=false;request()}}
 // gestos: começar o arrasto sobre as folhas varre as folhas (a câmera fica parada); começar fora delas move a câmera; um toque no caju o derruba
 {let x0=0,y0=0,t0=0,arr=null,ult=null,tUlt=0,desliguei=false;
  host.addEventListener("pointerdown",e=>{x0=e.clientX;y0=e.clientY;t0=performance.now();if(modoMover||arr!==null||!folhas||anim||e.target!==canvas)return;
   if(!e.isPrimary)return;const r=canvas.getBoundingClientRect();_n.set((e.clientX-r.left)/r.width*2-1,-((e.clientY-r.top)/r.height)*2+1);raio.setFromCamera(_n,camera);
   const p=chaoNoPonto(e.clientX,e.clientY);if(!naFolhagem(p))return;
   if(escMalha){const h=raio.intersectObject(escMalha,false)[0];if(h&&h.distance<raio.ray.origin.distanceTo(p))return}   // a escultura está na frente: é a câmera
   arr=e.pointerId;ult=p;tUlt=performance.now();if(controls.enabled){controls.enabled=false;desliguei=true}},true);
  host.addEventListener("pointermove",e=>{if(e.pointerId!==arr)return;const p=chaoNoPonto(e.clientX,e.clientY);if(!p)return;const ag=performance.now();
   varre(p,p.x-ult.x,p.z-ult.z,(ag-tUlt)/1000);ult=p;tUlt=ag},true);
  const fim=e=>{if(e.pointerId!==arr)return;arr=null;if(desliguei&&!anim)controls.enabled=true;desliguei=false};
  host.addEventListener("pointerup",fim,true);host.addEventListener("pointercancel",fim,true);
  canvas.addEventListener("pointerup",e=>{if(Math.hypot(e.clientX-x0,e.clientY-y0)<10&&performance.now()-t0<400)tocaCaju(e)})}

 // modo de posicionar (no menu "…"): arrastar o Pedro ou o cajueiro pelo chão, só na horizontal, sem mudar a altura.
 // A câmera fica parada enquanto se arrasta uma peça. As posições aparecem no painel e ficam guardadas neste aparelho.
 function salvaPos(){try{localStorage.setItem("clara-caju-pos-v1",JSON.stringify(POS))}catch{}mostraPos()}
 function mostraPos(){const f=v=>(v>=0?"+":"")+v.toFixed(2).replace(".",",");const a=document.getElementById("pos-pedro"),b=document.getElementById("pos-arvore");
  if(a)a.textContent=`lado ${f(POS.pedro[0])} m · frente ${f(POS.pedro[1])} m`;if(b)b.textContent=`lado ${f(POS.arvore[0])} m · frente ${f(POS.arvore[1])} m`}
 function moveObj(qual,dx,dz){if(!dx&&!dz)return;if(qual==="pedro"){POS.pedro[0]+=dx;POS.pedro[1]+=dz;escRoot.position.x+=dx;escRoot.position.z+=dz;escRoot.updateMatrixWorld(true);if(pe){pe.x+=dx;pe.z+=dz}}
  else{POS.arvore[0]+=dx;POS.arvore[1]+=dz;arvore.position.x+=dx;arvore.position.z+=dz;arvore.updateMatrixWorld(true);for(const c of CJ)if(c.est==="galho"){c.g.position.x+=dx;c.g.position.z+=dz}}
  request()}
 const altura=new THREE.Plane(new THREE.Vector3(0,1,0),0);   // plano horizontal na altura onde o dedo tocou a peça
 function noPlano(cx,cy){const r=canvas.getBoundingClientRect();_n.set((cx-r.left)/r.width*2-1,-((cy-r.top)/r.height)*2+1);raio.setFromCamera(_n,camera);return raio.ray.intersectPlane(altura,new THREE.Vector3())}
 {let arr=null,qual=null,ult=null,desliguei=false;
  host.addEventListener("pointerdown",e=>{if(!modoMover||arr!==null||e.target!==canvas||!e.isPrimary)return;const r=canvas.getBoundingClientRect();_n.set((e.clientX-r.left)/r.width*2-1,-((e.clientY-r.top)/r.height)*2+1);raio.setFromCamera(_n,camera);
   const hs=[];if(escRoot){const h=raio.intersectObject(escRoot,true)[0];if(h)hs.push(["pedro",h.distance])}if(arvore){const h=raio.intersectObject(arvore,true)[0];if(h)hs.push(["arvore",h.distance])}
   if(!hs.length)return;hs.sort((a,b)=>a[1]-b[1]);qual=hs[0][0];altura.constant=-raio.ray.at(hs[0][1],_v).y;ult=noPlano(e.clientX,e.clientY);if(!ult)return;arr=e.pointerId;
   if(controls.enabled){controls.enabled=false;desliguei=true}e.stopPropagation()},true);
  host.addEventListener("pointermove",e=>{if(e.pointerId!==arr)return;const p=noPlano(e.clientX,e.clientY);if(!p)return;moveObj(qual,p.x-ult.x,p.z-ult.z);ult=p;mostraPos()},true);
  const fim=e=>{if(e.pointerId!==arr)return;arr=null;if(desliguei&&!anim)controls.enabled=true;desliguei=false;salvaPos()};
  host.addEventListener("pointerup",fim,true);host.addEventListener("pointercancel",fim,true)}
 {const bt=document.getElementById("mais"),pn=document.getElementById("painel"),mv=document.getElementById("mover"),cp=document.getElementById("copiar"),zr=document.getElementById("zerar");
  if(bt){bt.addEventListener("click",()=>{const ab=pn.hidden;pn.hidden=!ab;bt.setAttribute("aria-expanded",String(ab))});
   mv.addEventListener("change",()=>{modoMover=mv.checked;host.classList.toggle("movendo",modoMover)});
   cp.addEventListener("click",async()=>{const t=`Pedro: lado ${POS.pedro[0].toFixed(3)} m, frente ${POS.pedro[1].toFixed(3)} m; Cajueiro: lado ${POS.arvore[0].toFixed(3)} m, frente ${POS.arvore[1].toFixed(3)} m (deslocamento em relação à prévia)`;
    try{await navigator.clipboard.writeText(t);cp.textContent="Copiado"}catch{cp.textContent="Não deu para copiar"}setTimeout(()=>cp.textContent="Copiar posições",1600)});
   zr.addEventListener("click",()=>{moveObj("pedro",-POS.pedro[0],-POS.pedro[1]);if(arvore)moveObj("arvore",-POS.arvore[0],-POS.arvore[1]);salvaPos()});
   mostraPos()}}
 if(/[?&]teste/.test(location.search))window.__pedro={camera,controls,THREE,renderer,scene,PS,leve,get pts(){return pts},get mexeu(){return mexeu},request,recentra,CJ,get folhas(){return folhas},get pe(){return pe}};   // testes locais
 return{mostra}}

async function abre(){status("Carregando a escultura…");
 try{if(!S)S=await init()}catch(e){console.error("visualizador:",e);
  return status(e.message==="webgl"?"Este aparelho ou navegador não conseguiu iniciar o gráfico 3D. Tente abrir o link no Chrome ou no Safari.":"Não foi possível carregar o visualizador. Verifique a conexão e tente de novo.",()=>location.reload())}
 try{await S.mostra()}catch(e){console.error("modelo:",e);status("Não foi possível carregar a escultura. Tente de novo em instantes.",abre)}}
abre();
