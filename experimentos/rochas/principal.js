// Pedra e tempo: rochas geradas por semente (GeoloJS, MIT) em three 0.170 / WebGL2.
// Parâmetros do endereço: #forma,semente,tempo  ·  ?expo (sem botões, troca sozinha)  ·  ?medir (números na tela)
import * as T from 'three';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';

const $=id=>document.getElementById(id), q=new URLSearchParams(location.search);
const EXPO=q.has('expo'), MEDIR=q.has('medir'), CEL=matchMedia('(pointer:coarse)').matches;
document.body.classList.toggle('expo',EXPO);

// p = parâmetro do GeoloJS que faz a rocha envelhecer (ou esfriar)
const FORMAS={
  arco:{nome:'Arco do mar',kind:'arch',form:'seaArch',p:'erosion',ini:.5},
  ponte:{nome:'Ponte de arenito',kind:'arch',form:'bridge',p:'erosion',ini:.45},
  alveolos:{nome:'Arenito alveolado',kind:'landform',form:'tafoni',p:'erosion',ini:.6},
  pilar:{nome:'Pilar do mar',kind:'landform',form:'seaStack',p:'erosion',ini:.5},
  colunas:{nome:'Colunas de basalto',kind:'basalt',form:'organ',p:'cooling',ini:.35,rot:'Esfriar'},
  calcada:{nome:'Calçada de basalto',kind:'basalt',form:'causeway',p:'cooling',ini:.35,rot:'Esfriar'},
  matacoes:{nome:'Matacões',kind:'landform',form:'graniteTor',p:'erosion',ini:.6},
  cogumelo:{nome:'Cogumelo',kind:'hoodoo',form:'mushroom',p:'erosion',ini:.5,leve:true},
  laminas:{nome:'Lâminas',kind:'tsingy',form:'corridor',p:'rain',ini:.6,rot:'Chuva'},
  costa:{nome:'Costa inteira',ini:.5}
};
const est={forma:'arco',semente:7,tempo:.5};
function leHash(){const [f,s,t]=location.hash.slice(1).split(',');
  if(Object.hasOwn(FORMAS,f)){est.forma=f;est.tempo=FORMAS[f].ini}
  if(/^\d{1,6}$/.test(s||''))est.semente=+s;
  if(/^(0(\.\d+)?|1)$/.test(t||''))est.tempo=+t}
leHash();
const gravaHash=()=>history.replaceState(null,'',`${location.search}#${est.forma},${est.semente},${est.tempo.toFixed(2)}`);

/* ---------- cena ---------- */
let r;
try{r=new T.WebGLRenderer({canvas:$('c'),antialias:true,powerPreference:'high-performance'})}
catch(e){$('dica').textContent='Este navegador não abriu o 3D (WebGL2).';throw e}
let escala=Math.min(devicePixelRatio,CEL?1.75:2);
r.setPixelRatio(escala);r.shadowMap.enabled=true;r.shadowMap.type=T.PCFSoftShadowMap;r.shadowMap.autoUpdate=false;
r.toneMapping=T.ACESFilmicToneMapping;r.toneMappingExposure=1.02;
const cena=new T.Scene(), cam=new T.PerspectiveCamera(36,1,.1,900);
const SOL=new T.Vector3(-.62,.42,.66).normalize(), ALTO=new T.Color(0x3f7ba6), BAIXO=new T.Color(0xf0cfa6);
cena.fog=new T.Fog(BAIXO,60,420);
const sol=new T.DirectionalLight(0xffdfb4,3.6);sol.castShadow=true;sol.shadow.mapSize.set(CEL?1024:2048,CEL?1024:2048);sol.shadow.bias=-.0004;sol.shadow.normalBias=.04;
cena.add(sol,sol.target,new T.HemisphereLight(0xa9cbe0,0x9a7350,1.5));

const RUIDO=`
float h3(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float n3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);
 return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),
 mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}`;
const ceu=new T.Mesh(new T.SphereGeometry(600,32,16),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,fog:false,
  uniforms:{alto:{value:ALTO},baixo:{value:BAIXO},sol:{value:SOL}},
  vertexShader:'varying vec3 d;void main(){d=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`uniform vec3 alto,baixo,sol;varying vec3 d;${RUIDO}
  void main(){vec3 v=normalize(d);float h=max(v.y,0.);vec3 c=mix(baixo,alto,pow(smoothstep(0.,.42,h),.7));
  vec2 p=v.xz/(h+.12);float n=n3(vec3(p*1.1,1.))*.6+n3(vec3(p*2.7,4.))*.3+n3(vec3(p*6.,9.))*.1;
  c=mix(c,vec3(1.,.93,.84),smoothstep(.5,.8,n)*smoothstep(.02,.25,h)*.55);
  c+=vec3(1.,.72,.42)*pow(max(dot(v,sol),0.),24.)*.35;gl_FragColor=vec4(c,1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
  }`}));
cena.add(ceu);

// praia: sobe na direção de quem olha; a rocha fica na água rasa
const areiaH=(x,z)=>-.35+T.MathUtils.smoothstep(z,2,26)*1.5+Math.sin(x*.21+z*.13)*.09+Math.sin(x*.07-z*.31)*.07-.2-T.MathUtils.smoothstep(-z,-3,26)*6;
{const g=new T.PlaneGeometry(320,200,160,120);g.rotateX(-Math.PI/2);const p=g.attributes.position;
 for(let i=0;i<p.count;i++)p.setY(i,areiaH(p.getX(i),p.getZ(i)));g.computeVertexNormals();
 const m=new T.MeshStandardMaterial({color:0xcdb08a,roughness:.95});poePele(m,'areia');
 const a=new T.Mesh(g,m);a.receiveShadow=true;cena.add(a)}

const mare={value:.05}, relogio={value:0};
function poePele(m,tipo){
  m.onBeforeCompile=s=>{s.uniforms.mare=mare;s.uniforms.relogio=relogio;
    s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vMundo;').replace('#include <begin_vertex>','#include <begin_vertex>\nvMundo=(modelMatrix*vec4(position,1.)).xyz;');
    s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>\nvarying vec3 vMundo;uniform float mare,relogio;${RUIDO}
      float relevo(vec3 p){return ${tipo==='areia'?'n3(p*vec3(1.1,1.,2.6)+n3(p*.7)*2.)*.045+n3(p*16.)*.008':'n3(p*2.3)*.09+n3(p*6.7)*.04+n3(p*19.)*.018+n3(p*41.)*.006'};}`)
    .replace('#include <color_fragment>',`#include <color_fragment>
      float man=n3(vMundo*.9)*.6+n3(vMundo*4.1)*.4;diffuseColor.rgb*=${tipo==='areia'?'.86+.24*man':'1.05+.75*man'};
      float molhado=1.-smoothstep(mare+.12,mare+${tipo==='areia'?'.42':'.75'},vMundo.y+.25*man);
      diffuseColor.rgb*=mix(1.,.45,molhado);`)
    .replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=mix(roughnessFactor,.28,molhado);')
    .replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
      {float dist=length(vViewPosition),forca=1.-smoothstep(25.,90.,dist);
      vec3 sx=dFdx(-vViewPosition),sy=dFdy(-vViewPosition);float b=relevo(vMundo),bx=dFdx(b),by=dFdy(b);
      vec3 r1=cross(sy,normal),r2=cross(normal,sx);float det=dot(sx,r1);
      normal=normalize(abs(det)*normal-forca*sign(det)*(bx*r1+by*r2));}`)};
}
// água: reflexo do céu, transparência no raso e espuma na beira
const agua=new T.Mesh(new T.PlaneGeometry(900,500).rotateX(-Math.PI/2),new T.ShaderMaterial({transparent:true,depthWrite:false,
  uniforms:{mare,relogio,alto:{value:ALTO},baixo:{value:BAIXO},sol:{value:SOL}},
  vertexShader:'varying vec3 w;void main(){w=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}',
  fragmentShader:`uniform float mare,relogio;uniform vec3 alto,baixo,sol;varying vec3 w;${RUIDO}
  float areia(vec2 p){return -.35+smoothstep(2.,26.,p.y)*1.5+sin(p.x*.21+p.y*.13)*.09+sin(p.x*.07-p.y*.31)*.07-.2-smoothstep(-3.,26.,-p.y)*6.;}
  float onda(vec2 p){return n3(vec3(p*.5+vec2(0,relogio*.35),relogio*.2))*.5+n3(vec3(p*1.7+vec2(relogio*.3,relogio*.5),relogio*.35))*.22;}
  void main(){vec3 v=normalize(cameraPosition-w);float d=length(cameraPosition-w),k=1./(1.+d*.035);
  float e=.08,a=onda(w.xz);vec3 n=normalize(vec3((a-onda(w.xz+vec2(e,0)))/e*.32*k,1.,(a-onda(w.xz+vec2(0,e)))/e*.32*k));
  vec3 rf=reflect(-v,n);float f=.03+.97*pow(1.-max(dot(n,v),0.),5.);
  vec3 c=mix(vec3(.045,.17,.18),mix(baixo,alto,pow(smoothstep(0.,.55,max(rf.y,0.)),.6)),clamp(f*1.1,0.,1.));
  c+=vec3(1.,.8,.55)*pow(max(dot(rf,sol),0.),260.)*2.2;
  float fundo=mare-areia(w.xz),raso=smoothstep(0.,1.1,fundo);
  float esp=smoothstep(.13,.0,fundo+(n3(vec3(w.xz*2.2,relogio*.4))-.5)*.14)*smoothstep(.35,.62,n3(vec3(w.xz*5.,relogio*.5)));
  c=mix(c,vec3(.96,.93,.87),esp*.8);
  c=mix(c,baixo,smoothstep(60.,420.,d));
  gl_FragColor=vec4(c,max(mix(.16,.93,raso)*step(0.,fundo),esp*.8*step(-.05,fundo)));
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
  }`}));
cena.add(agua);

/* ---------- rocha ---------- */
const pele=new T.MeshStandardMaterial({vertexColors:true,roughness:.9});poePele(pele,'rocha');
const rocha=new T.Group();cena.add(rocha);
let nivel=CEL?'mid':'near', bom=true;
const sorteio=s=>()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const EM_PE=()=>innerHeight>innerWidth;
// tela em pé: a pedra cresce para cima, para encher o celular
const TAM={arco:[10.5,11.5,5],ponte:[11,11.5,4],alveolos:[6,6.6,3.2],pilar:[8.5,12,6],colunas:[7.5,10,3.4],calcada:[7.6,3.4,8.5],matacoes:[8,9,5.5],cogumelo:[4,5.2,4],laminas:[7,9,6]};
function pedido(lod){const f=FORMAS[est.forma],t=est.tempo,s=est.semente,pe=EM_PE();
  if(est.forma!=='costa')return{seed:s,lod,formations:[{id:'pedra',kind:f.kind,form:f.form,[f.p]:t,seed:s,...(pe?{size:TAM[est.forma]}:{})}],pieces:soltas(s,8,4.5,7)};
  // a costa: um arco ao centro, pilares e colunas dos lados, tudo da mesma semente
  const a=sorteio(s),v=n=>1-.18*n+a()*.36*n,F=pe?[
    {id:'arco',kind:'arch',form:'seaArch',erosion:t,size:[11*v(1),11*v(1),5],x:(a()-.5)*2,z:-3,yaw:(a()-.5)*.3},
    {id:'pilarE',kind:'landform',form:'seaStack',erosion:t,size:[8,17*v(1),6],x:-7-a()*2,z:-17-a()*4,yaw:a()*3},
    {id:'pilarD',kind:'landform',form:'seaStack',erosion:t,size:[9,24*v(1),7],x:7+a()*3,z:-30-a()*6,yaw:a()*3},
    {id:'colunas',kind:'basalt',form:'organ',cooling:t,size:[6,5*v(1),3],x:5+a(),z:7,yaw:-.45},
    {id:'laje',kind:'basalt',form:'causeway',cooling:t,size:[6,1.7,6],x:-4.6-a(),z:9,yaw:a()*.8}]:[
    {id:'arco',kind:'arch',form:'seaArch',erosion:t,size:[15*v(1),8.6*v(1),5.4],x:(a()-.5)*3,z:-2,yaw:(a()-.5)*.3},
    {id:'pilarE',kind:'landform',form:'seaStack',erosion:t,size:[8,8*v(1),6],x:-15-a()*3,z:-6-a()*4,yaw:a()*3},
    {id:'pilarD',kind:'landform',form:'seaStack',erosion:t,size:[7,5.6*v(1),5.4],x:15+a()*4,z:-8-a()*5,yaw:a()*3},
    {id:'colunas',kind:'basalt',form:'organ',cooling:t,size:[11,6.4*v(1),3.6],x:19+a()*3,z:3,yaw:-.45},
    {id:'laje',kind:'basalt',form:'causeway',cooling:t,size:[9,1.8,7],x:-13-a()*2,z:5,yaw:a()*.8}];
  return{seed:s,lod:lod==='near'?'mid':lod,formations:F.map((o,i)=>({...o,seed:s+i*31})),pieces:pe?soltas(s,16,6,12):soltas(s,26,17,9)}}
function soltas(s,n,larg,prof){const a=sorteio(s^0x51),rock={arco:'limestone',alveolos:'sandstone',ponte:'sandstone',matacoes:'granite',cogumelo:'badland',laminas:'karst'}[est.forma]||'basalt',o=[];
  for(let i=0;i<n;i++){const t=.25+a()*a()*1.1;o.push({id:'solta'+i,kind:'boulder',rock,x:(a()*2-1)*larg*1.25,z:1.5+a()*prof*.7,size:[t,t*.65,t*.8],yaw:a()*6,embed:t*.18-.0,detailCap:'mid'})}
  return o}

let fio=null,local=null,n=0,ocupado=false,fila=null,primeira=true;
try{fio=new Worker(new URL('./gerador.js',import.meta.url),{type:'module'});
  fio.onmessage=({data})=>recebe(data);
  fio.onerror=()=>{fio=null;ocupado=false;gera(ultimo)}}catch{fio=null}
let ultimo=null;
async function gera(op){ultimo=op;if(ocupado){fila=op;return}
  ocupado=true;const ped=pedido(FORMAS[est.forma].leve?'near':op.lod||nivel);n++;
  if(fio){fio.postMessage({n,pedido:ped});return}
  try{local??=await import('./geolojs.min.js');recebe({n,cells:local.compile(ped).cells})}catch(e){recebe({n,erro:e.message})}}
let enquadra=true;
function recebe(d){ocupado=false;
  if(d.erro){console.error('Rocha:',d.erro);dica('Esta pedra não se formou. Toque em Outra pedra.',true)}
  else{for(const m of [...rocha.children]){rocha.remove(m);m.geometry.dispose()}
    for(const c of d.cells){const g=new T.BufferGeometry();
      g.setAttribute('position',new T.BufferAttribute(c.positions,3));g.setAttribute('normal',new T.BufferAttribute(c.normals,3));g.setAttribute('color',new T.BufferAttribute(c.colors,3));g.setIndex(new T.BufferAttribute(c.indices,1));
      const m=new T.Mesh(g,pele);m.castShadow=m.receiveShadow=true;rocha.add(m)}
    rocha.position.y=-.3;rocha.updateMatrixWorld(true);r.shadowMap.needsUpdate=true;
    if(enquadra){enquadra=false;mexeu=false;encaixa()}
    if(primeira){primeira=false;dica(EXPO||CEL?'Segure a pedra para o tempo passar':'Segure a pedra para o tempo passar. Arraste para girar.')}}
  if(fila){const f=fila;fila=null;gera(f)}}

/* ---------- câmera: a rocha de frente, ocupando 90% da área livre ---------- */
const ctl=new OrbitControls(cam,$('c'));ctl.enableDamping=true;ctl.enablePan=false;ctl.maxPolarAngle=1.53;ctl.minPolarAngle=.5;ctl.minDistance=4;ctl.maxDistance=160;
let mexeu=false;ctl.addEventListener('start',()=>{ultimoToque=performance.now()});
function encaixa(){const L=innerWidth,A=innerHeight,P=EXPO?0:$('painel').offsetHeight,livre=(A-P)/A;
  const cx=new T.Box3(),pts=[],v=new T.Vector3();
  for(const m of rocha.children){const p=m.geometry.attributes.position,passo=Math.max(1,Math.floor(p.count/900));
    for(let i=0;i<p.count;i+=passo){v.fromBufferAttribute(p,i);v.y+=rocha.position.y;if(v.y>mare.value-.1){pts.push(v.clone());cx.expandByPoint(v)}}}
  if(!pts.length)return;
  const c=cx.getCenter(new T.Vector3()),t=cx.getSize(new T.Vector3()),R=Math.max(t.x,t.y,t.z);
  sol.target.position.copy(c);sol.position.copy(c).addScaledVector(SOL,R*2.2);const sc=sol.shadow.camera,k=R*.95;Object.assign(sc,{left:-k,right:k,top:k,bottom:-k,near:.5,far:R*5});sc.updateProjectionMatrix();r.shadowMap.needsUpdate=true;
  cam.aspect=L/A;cam.setViewOffset(L,A,0,P/2,L,A);
  const dir=new T.Vector3(0,A>L?.17:.11,1).normalize();let d=R*2.2;const alvo=c.clone();
  for(let i=0;i<14;i++){cam.position.copy(alvo).addScaledVector(dir,d);cam.lookAt(alvo);cam.clearViewOffset();cam.updateProjectionMatrix();cam.updateMatrixWorld();
    let x0=9,x1=-9,y0=9,y1=-9;for(const p of pts){v.copy(p).project(cam);x0=Math.min(x0,v.x);x1=Math.max(x1,v.x);y0=Math.min(y0,v.y);y1=Math.max(y1,v.y)}
    const alt=Math.tan(cam.fov*Math.PI/360)*d;alvo.x+=(x0+x1)/2*alt*cam.aspect;alvo.y+=(y0+y1)/2*alt;
    d*=Math.max((x1-x0)/2/.9,(y1-y0)/2/(.9*livre))}
  d=Math.max(d,5);cam.position.copy(alvo).addScaledVector(dir,d);cam.position.y=Math.max(cam.position.y,1.1);
  cam.setViewOffset(L,A,0,P/2,L,A);cam.updateProjectionMatrix();ctl.target.copy(alvo);ctl.update()}
function tamanho(){r.setSize(innerWidth,innerHeight,false);if(!mexeu&&rocha.children.length)encaixa();
  else{const P=EXPO?0:$('painel').offsetHeight;cam.aspect=innerWidth/innerHeight;cam.setViewOffset(innerWidth,innerHeight,0,P/2,innerWidth,innerHeight);cam.updateProjectionMatrix()}}
let pe0=EM_PE();addEventListener('resize',()=>{if(pe0!==EM_PE()){pe0=!pe0;enquadra=true;gera({})}tamanho()});

/* ---------- segurar a pedra: o tempo passa ---------- */
const raio=new T.Raycaster();let segura=0,ini=null,passando=false,ultimoToque=performance.now(),sentido=1;
$('c').addEventListener('pointerdown',e=>{ultimoToque=performance.now();
  if(!e.isPrimary){solta();return}
  raio.setFromCamera(new T.Vector2(e.clientX/innerWidth*2-1,1-e.clientY/innerHeight*2),cam);
  if(!raio.intersectObjects(rocha.children).length)return;
  ini=[e.clientX,e.clientY];segura=setTimeout(()=>{passando=true;ctl.enabled=false;sentido=est.tempo>=.99?-1:1;dica('')},260)});
addEventListener('pointermove',e=>{if(ini&&!passando&&Math.hypot(e.clientX-ini[0],e.clientY-ini[1])>8){clearTimeout(segura);ini=null;mexeu=true}else if(!ini&&e.buttons)mexeu=true});
function solta(){clearTimeout(segura);ini=null;if(passando){passando=false;ctl.enabled=true;gera({});gravaHash()}}
addEventListener('pointerup',solta);addEventListener('pointercancel',solta);addEventListener('blur',solta);
$('c').addEventListener('contextmenu',e=>e.preventDefault());
let sumir=0;function dica(t,fica){clearTimeout(sumir);const d=$('dica');if(t){d.textContent=t;d.style.opacity=1;if(!fica)sumir=setTimeout(()=>d.style.opacity=0,6000)}else d.style.opacity=0}

/* ---------- controles ---------- */
for(const [k,f] of Object.entries(FORMAS)){const b=document.createElement('button');b.textContent=f.nome;b.dataset.f=k;b.onclick=()=>troca(k);$('formas').append(b)}
function mostra(){for(const b of $('formas').children)b.setAttribute('aria-pressed',b.dataset.f===est.forma);
  $('rotulo').textContent=FORMAS[est.forma].rot||'Tempo';$('tempo').value=est.tempo;
  const b=$('formas').querySelector(`[data-f=${est.forma}]`);$('formas').scrollLeft=b.offsetLeft-$('formas').offsetLeft-($('formas').clientWidth-b.offsetWidth)/2}
function troca(k,s=est.semente){est.forma=k;est.semente=s;est.tempo=FORMAS[k].ini;enquadra=true;mostra();gravaHash();gera({});}
$('tempo').oninput=()=>{est.tempo=+$('tempo').value;gera({lod:'mid'})};
$('tempo').onchange=()=>{gera({});gravaHash()};
$('outra').onclick=()=>{est.semente=1+Math.floor(Math.random()*99999);enquadra=!mexeu;gravaHash();gera({})};
$('baixar').onclick=async()=>{const {GLTFExporter}=await import('three/addons/exporters/GLTFExporter.js');
  const g=await new GLTFExporter().parseAsync(rocha,{binary:true}),a=document.createElement('a');
  a.href=URL.createObjectURL(new Blob([g],{type:'model/gltf-binary'}));a.download=`${est.forma}-${est.semente}.glb`;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),4e3)};
addEventListener('hashchange',()=>{leHash();enquadra=true;mostra();gera({})});

/* ---------- quadro, qualidade automática e modo exposição ---------- */
let antes=performance.now(),dts=[],acum=0,trocaEm=0,quadros=0;
const mediana=(a,p)=>{const b=[...a].sort((x,y)=>x-y);return b[Math.min(b.length-1,Math.floor(b.length*p))]};
const parado=matchMedia('(prefers-reduced-motion:reduce)').matches;
function quadro(t){requestAnimationFrame(quadro);const ms=t-antes;antes=t;if(document.hidden)return;const dt=Math.min(ms,100)/1000;
  if(!parado){relogio.value+=dt;mare.value=.05+Math.sin(relogio.value*.12)*.1}
  const ocioso=EXPO&&t-ultimoToque>12000;
  if(passando||ocioso){est.tempo=Math.min(1,Math.max(0,est.tempo+dt*(ocioso?.035:.16)*sentido));$('tempo').value=est.tempo;acum+=dt;
    if(acum>.045&&!ocupado){acum=0;gera({lod:'mid'})}
    if(ocioso){if(est.tempo>=1&&!trocaEm)trocaEm=t+4000;if(trocaEm&&t>trocaEm){trocaEm=0;sentido=1;const ks=Object.keys(FORMAS);troca(ks[(ks.indexOf(est.forma)+1)%ks.length],1+Math.floor(Math.random()*99999));est.tempo=.05}}}
  ctl.update();r.render(cena,cam);
  if(ms<500)dts.push(ms);
  if(dts.length>=90){const p50=mediana(dts,.5),p95=mediana(dts,.95);dts=[];quadros++;
    if(quadros>1&&p50>30&&bom){if(nivel==='near'){nivel='mid';gera({})}else if(escala>1){escala=Math.max(1,escala*.75);r.setPixelRatio(escala)}else{bom=false;r.shadowMap.enabled=false;pele.needsUpdate=true}}
    if(MEDIR){$('medida').hidden=false;$('medida').textContent=`p50 ${p50.toFixed(1)} ms  p95 ${p95.toFixed(1)} ms\n${r.info.render.calls} chamadas  ${r.info.render.triangles.toLocaleString('pt-BR')} triângulos\ndetalhe ${nivel}  pixel ${escala.toFixed(2)}`}}}
$('c').addEventListener('webglcontextlost',e=>{e.preventDefault();dica('A imagem caiu. Recarregando…',true);setTimeout(()=>location.reload(),1500)});
if(q.has('teste'))window.__pedra={est,rocha,cam,ctl,r,get ocupado(){return ocupado},get fio(){return !!fio}};
mostra();tamanho();gera({});requestAnimationFrame(quadro);
