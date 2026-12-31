// Visualizador do Pedro Poti, nos moldes do visualizador do Felipe Camarão (index.html, MODELS["felipe-camarao"]).
// Estúdio de luz, material, luz pré-calculada, tremor PS1, controles e enquadramento seguem o código de lá.
// Diferenças: a escultura é uma peça só (não abre em partes), ocupa 90% da altura da tela e começa sem o tremor
// (a figura e a lança são finas, e o tremor do Felipe rasga o contorno; ?tremor no endereço liga uma versão suave).
// TESTE: um cajueiro procedural (o gerador do site, semente 11, uns 7 m de altura) em escala real logo atrás da escultura, todo no mesmo PLA bege;
// os galhos que cruzariam a figura foram podados, e três galhos e uma raiz se enroscam nela pelas costas e pelos lados, sem passar na frente do corpo.
// Copa de uns 5 m, mais baixa e cheia; casca e folhas com relevo (normal map), na mesma cor da escultura; galhos alargam na base para emendar.
// O cajueiro não entra no enquadramento: a câmera, os limites de zoom e o arraste continuam calculados só pela escultura.
const CFG={
 glb:"modelos/pedro-poti.glb",leve:"modelos/pedro-poti-leve.glb",
 luz:{mapa:"modelos/pedro-poti-luz.jpg",mapaLeve:"modelos/pedro-poti-leve-luz.jpg",curva:"modelos/pedro-poti-curva.jpg",curvaLeve:"modelos/pedro-poti-leve-curva.jpg",reflexo:"modelos/pedro-poti-reflexo.jpg",reflexoLeve:"modelos/pedro-poti-leve-reflexo.jpg",max:2.3357,rmax:0.3556},
 camera:{az:0,el:3,encher:[.05,.05],lados:.05},   // de frente; folga de 5% em cima, 5% embaixo e 5% de cada lado
 ps1:{hz:12,trem:.3,grade:1.5,rosto:{c:[-.045,1.45,.0],r:[.075,.1,.09]}},   // tremor PS1, só com ?tremor no endereço; o rosto (elipsoide no espaço do GLB) fica de fora
 fundo:0x0e0202,
 cajueiro:{sementes:[0,2,3,4,6,7,8,9,12],inicial:0,glb:s=>`modelos/cajueiro-v${s}.glb`,leve:s=>`modelos/cajueiro-leve-v${s}.glb`,cajus:s=>`modelos/cajus-v${s}.json`,casca:"modelos/cajueiro-casca-relevo.jpg",folha:"modelos/cajueiro-folha-relevo.png",cascaM:0.8,cascaForca:1.1,folhaForca:0.9}};   // cajueiro já posicionado: tronco ~1,5 m atrás e 1,6 m à direita do próprio Pedro (esquerda da tela), cortado no chão (y=0)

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
  const [gltf,lz]=await Promise.all([loader.loadAsync(leve?CFG.leve:CFG.glb),carregaLuz(THREE)]);
  const root=gltf.scene;let malha=null;root.traverse(o=>{if(!malha&&o.isMesh)malha=o});
  const src=malha.material,m=plaBege(THREE);m.normalMap=src.normalMap;m.normalScale.copy(src.normalScale);m.aoMap=src.aoMap;malha.material=m;comLuz(THREE,m,lz,CFG.luz);ps1Patch(m);
  root.updateMatrixWorld(true);const inv=malha.matrixWorld.clone().invert(),R=CFG.ps1.rosto;PS.uFaceC.value.fromArray(R.c).applyMatrix4(inv);PS.uFaceR.value.fromArray(R.r).divideScalar(malha.scale.x||1);
  const p=malha.geometry.attributes.position;pts=[];for(let i=0;i<p.count;i++)pts.push(new THREE.Vector3().fromBufferAttribute(p,i).applyMatrix4(malha.matrixWorld));
  new THREE.Box3().setFromPoints(pts).getSize(dims);scene.add(root);await renderer.compileAsync(scene,camera);size();status("");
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
  controleSemente();await semente(C.inicial)}catch(e){console.error("cajueiro:",e)}}
 async function semente(s){const C=CFG.cajueiro,n=++pedido,w=document.getElementById("semente");if(w)w.classList.add("carregando");
  try{let g=cache.get(s);if(!g){g=(await loader.loadAsync(leve?C.leve(s):C.glb(s))).scene;
    g.traverse(o=>{if(!o.isMesh)return;const m=plaBege(THREE);m.clippingPlanes=chao;
     if(o.material.side===THREE.DoubleSide){m.side=THREE.DoubleSide;m.normalMap=texC.tf;m.normalScale.set(C.folhaForca,C.folhaForca)}   // folhas: nervuras pelo UV de cada folha
     else cascaTriplanar(m,texC.tc);   // tronco, galhos e raízes
     o.material=m});cache.set(s,g)}
   if(n!==pedido)return;   // outra semente foi pedida enquanto esta carregava
   if(arvore)scene.remove(arvore);arvore=g;scene.add(g);await renderer.compileAsync(scene,camera);request();
   fetch(C.cajus(s)).then(r=>r.json()).then(l=>{if(n===pedido)poeCajus(l)}).catch(e=>console.error("cajus:",e))}catch(e){console.error("cajueiro "+s+":",e)}
  finally{if(n===pedido){const w=document.getElementById("semente");if(w)w.classList.remove("carregando")}}}
 // cajus: pendurados nos galhos, com um brilho leve para serem achados; um toque faz o caju cair com gravidade,
 // quicar e amassar um pouco no chão, como um corpo mole; um toque no caju caído o faz pular de novo.
 const CJ=[];let geoCaju=null,geoCast=null,matCaju=null,raio=null,cajuAnim=false,ultT=0;
 function feitio(){if(geoCaju)return;
  const pr=[[0,0],[.14,-.005],[.25,-.04],[.3,-.13],[.31,-.32],[.295,-.55],[.26,-.75],[.2,-.9],[.12,-.98],[0,-1]].map(([x,y])=>new THREE.Vector2(x,y));
  geoCaju=new THREE.LatheGeometry(pr,16);geoCaju.scale(.1,.1,.1);
  geoCast=new THREE.SphereGeometry(.5,14,8);{const p=geoCast.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i)*2,y=p.getY(i)*1.05,z=p.getZ(i)*.85,yy=y+.42*x*x-.62-.18*Math.max(0,y)*(1-x*x);p.setXYZ(i,x*.5,yy*.5,z*.5)}geoCast.computeVertexNormals();geoCast.scale(.065,.065,.065);geoCast.translate(0,-.1,0)}
  matCaju=plaBege(THREE);matCaju.emissive=new THREE.Color(0xffb070);matCaju.emissiveIntensity=.28;   // o brilho que chama o toque
  raio=new THREE.Raycaster()}
 function poeCajus(lista){feitio();for(const c of CJ)scene.remove(c.g);CJ.length=0;
  for(const [x,y,z] of lista){const g=new THREE.Group(),m=new THREE.Mesh(geoCaju,matCaju),n=new THREE.Mesh(geoCast,matCaju),alvo=new THREE.Mesh(new THREE.SphereGeometry(.16,8,6),new THREE.MeshBasicMaterial({visible:false}));
   alvo.position.y=-.05;g.add(m,n,alvo);g.position.set(x,y,z);g.rotation.y=Math.random()*6.28;scene.add(g);CJ.push({g,alvo,y0:y,x0:x,z0:z,v:0,est:"galho",am:0,va:0,t:0})}
  request()}
 function tocaCaju(e){if(!CJ.length)return false;const r=canvas.getBoundingClientRect(),q=new THREE.Vector2((e.clientX-r.left)/r.width*2-1,-((e.clientY-r.top)/r.height)*2+1);
  raio.setFromCamera(q,camera);const hit=raio.intersectObjects(CJ.map(c=>c.alvo),false)[0];if(!hit)return false;const c=CJ.find(c=>c.alvo===hit.object);
  if(c.est==="galho"){c.est="caindo";c.v=0}else{c.est="caindo";c.v=2.2+Math.random()*.6}   // caído: pula de novo
  if(!cajuAnim){cajuAnim=true;ultT=performance.now();requestAnimationFrame(passoCajus)}return true}
 function passoCajus(t){const dt=Math.min(.04,(t-ultT)/1000);ultT=t;let vivo=false;const chaoY=.05;
  for(const c of CJ){const g=c.g;
   if(c.est==="caindo"){c.v-=9.8*dt;g.position.y+=c.v*dt;g.rotation.z+=dt*2;vivo=true;
    if(g.position.y<=chaoY){g.position.y=chaoY;const imp=Math.min(1,-c.v/6);c.am=Math.max(c.am,.45*imp);c.va=0;   // amassa conforme a força da queda
     if(-c.v>1.2){c.v=-c.v*.32}else{c.v=0;c.est="chao";g.rotation.z=Math.PI/2*.9}}}
   if(c.am>.002||Math.abs(c.va)>.002){const k=180,amort=9;c.va+=(-k*c.am-amort*c.va)*dt;c.am+=c.va*dt;vivo=true}else c.am=0;   // mola amortecida: o corpo mole volta à forma
   const s=1-c.am;g.scale.set(1/Math.sqrt(Math.max(.3,s)),s,1/Math.sqrt(Math.max(.3,s)))}
  renderer.render(scene,camera);if(vivo)requestAnimationFrame(passoCajus);else{cajuAnim=false;request()}}
 {let x0=0,y0=0,t0=0;canvas.addEventListener("pointerdown",e=>{x0=e.clientX;y0=e.clientY;t0=performance.now()});
  canvas.addEventListener("pointerup",e=>{if(Math.hypot(e.clientX-x0,e.clientY-y0)<10&&performance.now()-t0<400)tocaCaju(e)})}
 // controle vertical, de baixo para cima, na lateral direita: cada posição é uma semente.
 // Feito à mão (trilho e bolinha com eventos de ponteiro) porque o controle nativo girado não responde bem ao toque no iPhone.
 function controleSemente(){const C=CFG.cajueiro,w=document.getElementById("semente");if(!w)return;const tr=w.querySelector(".trilho"),bo=w.querySelector(".bolinha"),num=document.getElementById("semente-n"),N=C.sementes.length;
  let i=C.sementes.indexOf(C.inicial),t=0,arr=null;
  const mostra=()=>{bo.style.bottom=`calc(10px + ${i/(N-1)} * (100% - 20px))`;num.textContent=i;tr.setAttribute("aria-valuenow",i);tr.setAttribute("aria-valuetext","semente "+i)};
  const muda=k=>{k=Math.max(0,Math.min(N-1,k));if(k===i)return;i=k;mostra();clearTimeout(t);t=setTimeout(()=>semente(C.sementes[i]),150)};
  const deY=e=>{const r=tr.getBoundingClientRect();return Math.round((1-(e.clientY-r.top)/r.height)*(N-1))};   // de baixo (primeira) para cima (última)
  tr.addEventListener("pointerdown",e=>{arr=e.pointerId;tr.setPointerCapture(e.pointerId);muda(deY(e));e.preventDefault()});
  tr.addEventListener("pointermove",e=>{if(e.pointerId===arr)muda(deY(e))});
  const solta=e=>{if(e.pointerId===arr)arr=null};tr.addEventListener("pointerup",solta);tr.addEventListener("pointercancel",solta);
  tr.addEventListener("keydown",e=>{const k={ArrowUp:1,ArrowRight:1,ArrowDown:-1,ArrowLeft:-1}[e.key];if(k){muda(i+k);e.preventDefault()}else if(e.key==="Home"){muda(0);e.preventDefault()}else if(e.key==="End"){muda(N-1);e.preventDefault()}});
  tr.setAttribute("aria-valuemin",0);tr.setAttribute("aria-valuemax",N-1);mostra();w.hidden=false}
 if(/[?&]teste/.test(location.search))window.__pedro={camera,controls,THREE,renderer,scene,PS,leve,get pts(){return pts},get mexeu(){return mexeu},request,recentra};   // testes locais
 return{mostra}}

async function abre(){status("Carregando a escultura…");
 try{if(!S)S=await init()}catch(e){console.error("visualizador:",e);
  return status(e.message==="webgl"?"Este aparelho ou navegador não conseguiu iniciar o gráfico 3D. Tente abrir o link no Chrome ou no Safari.":"Não foi possível carregar o visualizador. Verifique a conexão e tente de novo.",()=>location.reload())}
 try{await S.mostra()}catch(e){console.error("modelo:",e);status("Não foi possível carregar a escultura. Tente de novo em instantes.",abre)}}
abre();
