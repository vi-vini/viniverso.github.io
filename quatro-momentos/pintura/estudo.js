import * as T from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import { createPaintGlobalUniforms, createPainterlyMaterial } from './vendor/PainterlyMaterial.js';
import { createPaintTexture } from './vendor/paintTexture.js';
import { createPigmentTexture } from './vendor/pigmentTexture.js';
import { mkCaju, mkCajueiro, applyAO } from './colheita.js';

const $=s=>document.querySelector(s);
const renderer=new T.WebGLRenderer({canvas:$('canvas'),antialias:true});
renderer.shadowMap.enabled=true;
renderer.shadowMap.autoUpdate=false;
renderer.shadowMap.needsUpdate=true;
const scene=new T.Scene(), camera=new T.PerspectiveCamera(58,1,.025,210);
const orbit=new OrbitControls(camera,renderer.domElement);
orbit.minDistance=.28;
orbit.maxDistance=18;
scene.background=new T.Color('#e0c396');
scene.fog=new T.FogExp2('#e0c396',.044);
const sun=new T.DirectionalLight(0xffebd3,2);
sun.target.position.set(-158,-52,199);
sun.position.copy(sun.target.position).add(new T.Vector3(5,9,-4));
sun.castShadow=true;
Object.assign(sun.shadow.camera,{left:-12,right:12,top:12,bottom:-12,near:.5,far:28});
sun.shadow.camera.updateProjectionMatrix();
sun.shadow.mapSize.set(1024,1024);
sun.shadow.normalBias=.02;
scene.add(sun.target);
scene.add(sun,new T.HemisphereLight(0xfff9ed,0xd39d84,1.75));
const globals=createPaintGlobalUniforms(createPaintTexture().texture,createPigmentTexture());
globals.lightDirection.value.copy(sun.position).sub(sun.target.position).normalize();
globals.oilStrength.value=.18;
globals.rimStrength.value=.26;
const palette={dark:'#532939',light:'#eca154',rim:'#ffda93',reflectionLight:'#ffd990',
  reflectionDark:'#9a5745',outline:'#362631',outlineSecondary:'#402934'};
const pairs=[];
function prepare(mesh,atlas=false){
  mesh.castShadow=mesh.receiveShadow=true;
  const g=mesh.geometry, src=mesh.material;
  const colored=!!g.attributes.color, ao=!!g.attributes.aAO;
  const base=new T.MeshStandardMaterial({color:src.color,side:src.side,roughness:.85,vertexColors:colored});
  const paint=createPainterlyMaterial(globals,{palette,surfaceColor:src.color,side:src.side,
    sourceAlbedoWeight:1,texturelessSurface:true,preserveSourceAlbedo:true,triplanarMacro:true,
    objectTextureScale:.34});
  g.setAttribute('aSmoothNormal',g.attributes.normal);
  paint.vertexColors=colored;
  for(const m of [base,paint]){
    const compile=m.onBeforeCompile.bind(m);
    m.customProgramCacheKey=()=>['colheita',m===paint,colored,ao,atlas].join('/');
    m.onBeforeCompile=(sh,r)=>{
      compile(sh,r);
      // Mesmo atlas e oclusão nos dois tratamentos. Não multiplicar a cor duas vezes.
      if(colored){
        sh.vertexShader=sh.vertexShader.replace('#include <color_vertex>',`#include <color_vertex>
          ${atlas?`float pale=min(vColor.r,min(vColor.g,vColor.b));
          float peak=max(vColor.r,max(vColor.g,vColor.b));
          float mask=smoothstep(.2,.4,pale)*(1.-smoothstep(.3,.5,(peak-pale)/max(peak,.001)));
          vColor.rgb=mix(vColor.rgb,vec3(.27,.12,.065)*(.72+.5*peak),mask*.96);`:''}
          ${ao?'vColor.rgb*=mix(.36,1.,smoothstep(0.,1.,aAO));':''}`);
        if(ao)sh.vertexShader='attribute float aAO;\n'+sh.vertexShader;
        if(m===paint)sh.fragmentShader=sh.fragmentShader
          .replace('paintSourceAlbedo = uSurfaceColor','paintSourceAlbedo = vColor.rgb * uSurfaceColor')
          .replace('#include <color_fragment>','');
      }
      // Desquantizar a escala local antes da projeção triplanar.
      if(m===paint)sh.vertexShader=sh.vertexShader.replace('vPaintObjectPosition = position;',
        'vPaintObjectPosition = position * vec3(length(modelMatrix[0].xyz),length(modelMatrix[1].xyz),length(modelMatrix[2].xyz));');
    };
  }
  pairs.push({mesh,base,paint});
}

const loader=new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
async function get(url){
  const res=await fetch('../'+url);
  if(!res.ok)throw Error(url+' · '+res.status);
  return res;
}
const data=await (await get('jogo/cenas.json')).json();
const a=data.cenas[0], route=a.rotas[1];
if(route.spline!=='Spline Caju')throw Error('A rota 1.2 mudou');
const chunks=a.hdn.filter(h=>h.r.includes(1)).flatMap(h=>h.p);
await Promise.all(chunks.map(async ({u})=>{
  const [model,ao]=await Promise.all([loader.loadAsync('../'+u),get(u.replace('.glb','.ao')).then(r=>r.arrayBuffer())]);
  applyAO(model.scene,ao);
  model.scene.traverse(m=>{if(m.isMesh)prepare(m,true)});
  scene.add(model.scene);
}));
const fruit=mkCaju();
fruit.position.set(-159.24,-46.772,197.902);
fruit.rotation.set(.35,.6,.15);
fruit.scale.setScalar(1.4);
fruit.traverse(m=>{if(m.isMesh)prepare(m)});
const leaves=await loader.loadAsync('../jogo/arv/PT_Fruit_Tree_01_green_cut_lod0.glb.wasm');
leaves.scene.updateMatrixWorld(true);
const parts=[];
leaves.scene.traverse(m=>{
  if(m.isMesh && /Foliage/.test(m.material.name))
    parts.push({geo:m.geometry.clone().applyMatrix4(m.matrixWorld),mat:new T.MeshBasicMaterial({map:m.material.map,side:T.DoubleSide,alphaTest:.5,color:0xb7cb8f})});
});
if(!parts.length)throw Error('Folhagem indisponível');
const tree=mkCajueiro(fruit.position,data,parts);
prepare(tree.children[0]);
const floor=new T.Mesh(new T.PlaneGeometry(240,240),new T.MeshStandardMaterial({color:0x9a6a51}));
floor.receiveShadow=true;
floor.rotation.x=-Math.PI/2;
floor.position.set(-160,-53.66,198);
scene.add(tree,fruit,floor);

let mode='paint',pending=false;
function draw(){
  pending=false;
  const split=mode==='split',x=Math.round(innerWidth*$('#cut').value/100);
  $('#line').hidden=!split;
  $('#line').style.left=x+'px';
  renderer.setScissorTest(split);
  for(const style of split?['base','paint']:[mode]){
    for(const pair of pairs)pair.mesh.material=pair[style];
    if(split)renderer.setScissor(style==='base'?0:x,0,style==='base'?x:innerWidth-x,innerHeight);
    renderer.render(scene,camera);
  }
  renderer.setScissorTest(false);
}
function redraw(){if(!pending){pending=true;requestAnimationFrame(draw)}}
function resize(){
  renderer.setPixelRatio(Math.min(devicePixelRatio,1.5));
  renderer.setSize(innerWidth,innerHeight);
  renderer.getDrawingBufferSize(globals.viewportSize.value);
  camera.aspect=innerWidth/innerHeight;
  camera.updateProjectionMatrix();
  redraw();
}
function travel(){
  const p=route.pts[Math.round((route.pts.length-1)*$('#route').value/100)];
  camera.position.fromArray(p);
  orbit.target.set(-157.6,-52.1,199.75);
  orbit.update();
  redraw();
}
function style(name){
  mode=name;
  document.querySelectorAll('[data-mode]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.mode===mode)));
  $('#divider').style.display=mode==='split'?'flex':'none';
  redraw();
}
document.querySelectorAll('[data-mode]').forEach(b=>b.onclick=()=>style(b.dataset.mode));
$('#route').oninput=travel;
$('#cut').oninput=redraw;
$('#fruit').onclick=()=>{
  orbit.target.copy(fruit.position);orbit.target.y-=.20;
  camera.position.copy(fruit.position).add(new T.Vector3(1.1,-.55,.62));
  orbit.update();
};
for(const [id,key] of [['brush','brushScale'],['pigment','pigmentVariation'],['relief','impastoStrength']]){
  const control=$('#'+id), initial=globals[key].value;
  control.oninput=()=>{globals[key].value=initial*(id==='brush'?100/control.value:control.value/100);redraw()};
}
function overview(){
  orbit.target.set(-157.8,-52.73,199.6);
  const distance=Math.max(1,.79/camera.aspect);
  camera.position.copy(orbit.target).addScaledVector(new T.Vector3(-3.2,1.85,6.7),distance);
  orbit.update();
}
$('#all').onclick=overview;
$('#reset').onclick=()=>{
  document.querySelectorAll('input').forEach(c=>{c.value=c.defaultValue;c.oninput()});
  overview();style('paint');
};
orbit.addEventListener('change',redraw);
addEventListener('resize',resize);
resize();
overview();
draw();
$('#status').hidden=true;
$('footer').hidden=false;
