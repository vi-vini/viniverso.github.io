import * as THREE from "three";
import {GLTFLoader} from "three/addons/loaders/GLTFLoader.js";
import {MeshoptDecoder} from "three/addons/libs/meshopt_decoder.module.js";
import {RoomEnvironment} from "three/addons/environments/RoomEnvironment.js";
import {MindARThree} from "../../vendor/mind-ar-1.2.5/mindar-image-three.prod.js";
import {comLuz,vestir,carregaLuz,IOS} from "./luz.js";
{
const $=i=>document.getElementById(i),aviso=$("aviso"),box=$("ar");
// a mesma escultura e a mesma luz pré-calculada do visualizador do site (versão leve, 2 MB)
const CFG={glb:"../../modelos/felipe-camarao-pbr-1k.glb.wasm",material:"pla-bege",
 luz:{mapa:"../../modelos/felipe-camarao-pbr-1k-luz.jpg",curva:"../../modelos/felipe-camarao-pbr-1k-curva.jpg",reflexo:"../../modelos/felipe-camarao-pbr-1k-reflexo.jpg",max:2.1620,rmax:0.3178,chao:"../../modelos/felipe-camarao-pbr-chao.jpg"}};
// tamanhos em larguras da placa-marcador (o quadrado de imagens = 1): na parede a escultura tem 2,2 placas de altura
const ALTURA={parede:2.2,mesa:1.6};
let modo="parede",fator=1,emAR=false,yaw=0,pitch=0,pediu=false;

const mind=new MindARThree({container:box,imageTargetSrc:"felipe-camarao.mind",uiLoading:"no",uiScanning:"no",uiError:"no",warmupTolerance:3,missTolerance:10});
const {renderer}=mind;
renderer.setPixelRatio(Math.min(2,devicePixelRatio));renderer.toneMapping=THREE.NeutralToneMapping;renderer.setClearColor(0x000000,0);
const anchor=mind.addAnchor(0);

// luz como no visualizador: ambiente de estúdio + luz-chave (no iPhone, luzes simples)
let env=null;
if(!IOS){const pm=new THREE.PMREMGenerator(renderer),room=new RoomEnvironment();env=pm.fromScene(room,.04).texture;room.dispose();pm.dispose()}
for(const s of [mind.scene]){if(env){s.environment=env;s.environmentIntensity=.7}}
const cena0=new THREE.Scene();if(env){cena0.environment=env;cena0.environmentIntensity=.7}

// base (lugar em relação à placa) > giro (dedo) > escultura (altura 1, centro na origem)
const base=new THREE.Group(),giro=new THREE.Group(),escultura=new THREE.Group();base.add(giro);giro.add(escultura);
const key=new THREE.DirectionalLight(0xffffff,.9);key.position.set(2,3,2);base.add(key,key.target);
if(IOS){base.add(new THREE.HemisphereLight(0xfff1e6,0x3a1410,1.6));const f=new THREE.DirectionalLight(0xffffff,.8);f.position.set(-2,1.5,3);base.add(f,f.target)}
cena0.add(base);
let fundoRel=.4,largRel=.45;   // profundidade e largura sobre a altura da escultura, medidas ao carregar

// prévia antes da câmera: de frente (3° acima), a escultura enche 90% da altura da tela
const cam0=new THREE.PerspectiveCamera(35,1,.01,50);
function enquadra(){const w=innerWidth,h=innerHeight,a=w/h;cam0.aspect=a;
 const t=Math.tan(THREE.MathUtils.degToRad(cam0.fov/2)),d=Math.max((1/.9)/2/t,(largRel/.9)/2/t/a);   // 90% da altura; numa tela muito estreita, cabe pela largura
 const el=THREE.MathUtils.degToRad(3);cam0.position.set(0,d*Math.sin(el),d*Math.cos(el));cam0.lookAt(0,0,0);cam0.updateProjectionMatrix();
 if(!emAR){renderer.setSize(w,h);renderer.domElement.style.width=w+"px";renderer.domElement.style.height=h+"px"}}
addEventListener("resize",enquadra);enquadra();

function posiciona(){const H=ALTURA[modo]*fator;base.scale.setScalar(emAR?H:1);
 if(!emAR){base.position.set(0,0,0);base.rotation.set(0,0,0);return}
 if(modo==="parede"){base.rotation.set(0,0,0);base.position.set(0,0,H*fundoRel/2+.06)}   // em pé na frente da placa, centrada nela
 else{base.rotation.set(Math.PI/2,0,0);base.position.set(0,0,H/2)}}                     // em pé sobre a placa deitada
function gira(){giro.rotation.set(pitch,yaw,0,"YXZ")}

// carrega o modelo
const loader=new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
Promise.all([loader.loadAsync(CFG.glb),carregaLuz(THREE,CFG,false)]).then(([g,lz])=>{
 const root=g.scene,bx=new THREE.Box3().setFromObject(root),sz=bx.getSize(new THREE.Vector3()),c=bx.getCenter(new THREE.Vector3());
 root.position.sub(c);vestir(THREE,root,CFG.material);
 root.traverse(o=>{if(o.isMesh&&o.material.aoMap)comLuz(THREE,o.material,lz,CFG.luz)});
 escultura.add(root);escultura.scale.setScalar(1/sz.y);fundoRel=sz.z/sz.y;largRel=sz.x/sz.y;enquadra();
 aviso.textContent="";$("entrar").disabled=false;
}).catch(e=>{console.error(e);aviso.textContent="Não consegui carregar a escultura ("+(e&&e.message||e)+"). Recarregue a página."});

renderer.setAnimationLoop(()=>{if(emAR)renderer.render(mind.scene,mind.camera);else renderer.render(cena0,cam0)});

// abrir a câmera
$("entrar").addEventListener("click",async()=>{
 $("entrar").disabled=true;aviso.textContent="Abrindo a câmera…";
 try{await mind.start()}catch(e){console.error(e);mind.video?.remove();aviso.textContent=pediu?"A câmera não está disponível aqui. Abra este link no navegador (Safari ou Chrome), não dentro do app do Claude.":"Se apareceu um pedido de câmera, permita e toque de novo em Abrir câmera.";pediu=true;$("entrar").disabled=false;return}
 if(!mind.video||!mind.video.srcObject){aviso.textContent="A câmera não abriu. Permita a câmera para este site e tente de novo.";$("entrar").disabled=false;return}
 emAR=true;anchor.group.add(base);yaw=pitch=0;gira();posiciona();
 $("baixo").hidden=true;$("mais").hidden=false;aviso.textContent="Aponte para a placa inteira, com as imagens em volta";
});
anchor.onTargetFound=()=>{aviso.textContent=""};
anchor.onTargetLost=()=>{aviso.textContent="Aponte para a placa inteira, com as imagens em volta"};

// girar com o dedo: para o lado gira, para cima e para baixo inclina (para ver o topo)
let arr=null;
box.addEventListener("pointerdown",e=>{arr={x:e.clientX,y:e.clientY};box.setPointerCapture(e.pointerId)});
box.addEventListener("pointermove",e=>{if(!arr)return;const k=4/Math.min(innerWidth,innerHeight);yaw+=(e.clientX-arr.x)*k;pitch=Math.max(-.35,Math.min(1.3,pitch+(e.clientY-arr.y)*k));arr={x:e.clientX,y:e.clientY};gira()});
for(const t of ["pointerup","pointercancel"])box.addEventListener(t,()=>{arr=null});

// menu ···, fechado ao abrir
$("mais").addEventListener("click",()=>{const m=$("menu"),abre=m.hidden;m.hidden=!abre;$("mais").setAttribute("aria-expanded",abre)});
$("sala").addEventListener("click",()=>{const preto=box.classList.toggle("preto");$("sala").textContent=preto?"Ver a sala":"Fundo preto"});
$("modo").addEventListener("click",()=>{modo=modo==="parede"?"mesa":"parede";$("modo").textContent=modo==="parede"?"Placa na mesa":"Placa na parede";posiciona()});
$("maior").addEventListener("click",()=>{fator=Math.min(2.5,fator*1.2);posiciona()});
$("menor").addEventListener("click",()=>{fator=Math.max(.4,fator/1.2);posiciona()});
$("frente").addEventListener("click",()=>{yaw=pitch=0;gira()});
}
