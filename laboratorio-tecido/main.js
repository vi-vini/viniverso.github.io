import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { FBXLoader } from 'three/addons/loaders/FBXLoader.js';

const $ = id => document.getElementById(id);
const canvas = $('cena');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(devicePixelRatio, 1.75));
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.25;
const scene = new THREE.Scene();
scene.background = new THREE.Color('#1a2431');
scene.fog = new THREE.Fog('#1a2431', 10, 24);
const camera = new THREE.PerspectiveCamera(42, 1, .05, 100);
camera.position.set(3.4, 2.4, -5.2);
const orbit = new OrbitControls(camera, canvas);
orbit.target.set(0, 1.25, 0);
orbit.enableDamping = true;
orbit.minDistance = 2;
orbit.maxDistance = 13;
orbit.maxPolarAngle = Math.PI * .49;
scene.add(new THREE.HemisphereLight('#e7efff', '#3f3541', 2.3));
const key = new THREE.DirectionalLight('#ffe3bb', 3.1); key.position.set(3, 6, 4); scene.add(key);
const rim = new THREE.DirectionalLight('#84bbdf', 2); rim.position.set(-4, 3, -4); scene.add(rim);
const floor = new THREE.Mesh(new THREE.CircleGeometry(5, 64), new THREE.MeshStandardMaterial({color:'#27313a',roughness:.95}));
floor.rotation.x = -Math.PI / 2; floor.position.y = -.015; scene.add(floor);
const grid = new THREE.GridHelper(10, 20, '#ab8b78', '#48515a'); grid.position.y = .002; grid.material.transparent = true; grid.material.opacity = .3; scene.add(grid);

const figure = new THREE.Group(); scene.add(figure);
const bronze = new THREE.MeshStandardMaterial({color:'#987665',metalness:.18,roughness:.62});
function part(geometry, x,y,z) { const mesh = new THREE.Mesh(geometry, bronze); mesh.position.set(x,y,z); figure.add(mesh); return mesh; }
part(new THREE.SphereGeometry(.29,20,16),0,2.08,0);
part(new THREE.CylinderGeometry(.35,.25,.82,16),0,1.45,0);
for (const side of [-1,1]) {
  const arm = part(new THREE.CylinderGeometry(.09,.07,.74,12),side*.43,1.61,0); arm.rotation.z = side*.31;
  const leg = part(new THREE.CylinderGeometry(.12,.09,.94,12),side*.17,.48,0); leg.rotation.z = side*.05;
}
let model = null, mixer = null, shoulders = null, cache = null, cacheTime = 0, playing = true;
let wind = Number($('vento').value)/100;
const status = message => { $('estado').textContent = message; };
function focusFigure(){orbit.target.set(0,1.25,0);camera.position.set(3.4,2.4,-5.2);orbit.update();}

const W = 20, H = 24, count = (W+1)*(H+1);
const pos = new Float32Array(count*3), previous = new Float32Array(count*3);
const geometry = new THREE.BufferGeometry();
const attribute = new THREE.BufferAttribute(pos, 3);
attribute.setUsage(THREE.DynamicDrawUsage);
geometry.setAttribute('position', attribute);
const indices = [], uv = [], links = [];
const at = (x,y) => y*(W+1)+x;
for(let y=0;y<=H;y++) for(let x=0;x<=W;x++) uv.push(x/W,y/H);
for(let y=0;y<H;y++) for(let x=0;x<W;x++) {const a=at(x,y),b=at(x+1,y),c=at(x,y+1),d=at(x+1,y+1);indices.push(a,c,b,b,c,d);}
geometry.setIndex(indices); geometry.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
function link(a,b) {links.push([a,b,Math.hypot(pos[3*a]-pos[3*b],pos[3*a+1]-pos[3*b+1],pos[3*a+2]-pos[3*b+2])]);}
const cloth = new THREE.Mesh(geometry,new THREE.MeshStandardMaterial({color:'#cc6e63',side:THREE.DoubleSide,roughness:.7,metalness:.05}));
cloth.frustumCulled = false; scene.add(cloth);
const raycaster = new THREE.Raycaster(), pointer = new THREE.Vector2(), dragPlane = new THREE.Plane(), dragPoint = new THREE.Vector3();
let grabbed = -1, dragPointer = null;
const shoulderLeft = new THREE.Vector3(), shoulderRight = new THREE.Vector3();
const tmp = new THREE.Vector3();

function anchorPair() {
  if (shoulders) {
    shoulders[0].getWorldPosition(shoulderLeft);
    shoulders[1].getWorldPosition(shoulderRight);
    if (shoulderLeft.distanceTo(shoulderRight) > .18) return [shoulderLeft,shoulderRight];
  }
  return [shoulderLeft.set(-.48,1.92,-.14),shoulderRight.set(.48,1.92,-.14)];
}
function pinTop() {
  const [left,right]=anchorPair();
  for(let x=0;x<=W;x++) {const i=3*at(x,0),t=x/W;pos[i]=previous[i]=THREE.MathUtils.lerp(left.x,right.x,t);pos[i+1]=previous[i+1]=THREE.MathUtils.lerp(left.y,right.y,t);pos[i+2]=previous[i+2]=THREE.MathUtils.lerp(left.z,right.z,t)-.12;}
}
function resetCloth() {
  const [left,right]=anchorPair();
  for(let y=0;y<=H;y++) for(let x=0;x<=W;x++) {
    const i=3*at(x,y),t=x/W;
    pos[i]=previous[i]=THREE.MathUtils.lerp(left.x,right.x,t)*(1+y/H*.45);
    pos[i+1]=previous[i+1]=THREE.MathUtils.lerp(left.y,right.y,t)-y/H*1.55;
    pos[i+2]=previous[i+2]=THREE.MathUtils.lerp(left.z,right.z,t)-.12-y/H*.22;
  }
  links.length=0;
  for(let y=0;y<=H;y++) for(let x=0;x<=W;x++) {
    if(x<W)link(at(x,y),at(x+1,y)); if(y<H)link(at(x,y),at(x,y+1));
    if(x<W&&y<H){link(at(x,y),at(x+1,y+1));link(at(x+1,y),at(x,y+1));}
  }
  geometry.computeVertexNormals(); geometry.computeBoundingSphere(); attribute.needsUpdate=true;
}
resetCloth();
function simulate(dt,time) {
  pinTop();
  const gust=Math.sin(time*1.7)*.8+Math.sin(time*3.1)*.25;
  for(let y=1;y<=H;y++) for(let x=0;x<=W;x++) {
    const i=3*at(x,y);
    if(at(x,y)===grabbed){pos[i]=dragPoint.x;pos[i+1]=dragPoint.y;pos[i+2]=dragPoint.z;continue;}
    for(let k=0;k<3;k++){const next=pos[i+k],v=(next-previous[i+k])*.985;previous[i+k]=next;pos[i+k]=next+v;}
    pos[i+1]-=7.5*dt*dt; pos[i]+=wind*gust*dt*dt*3; pos[i+2]+=wind*dt*dt*2.3;
  }
  for(let iteration=0;iteration<4;iteration++) {
    for(const [a,b,rest] of links){
      const ai=3*a,bi=3*b,dx=pos[bi]-pos[ai],dy=pos[bi+1]-pos[ai+1],dz=pos[bi+2]-pos[ai+2];
      const len=Math.hypot(dx,dy,dz)||1,delta=(len-rest)/len*.48;
      const af=a<=W||a===grabbed, bf=b<=W||b===grabbed;
      if(!af){pos[ai]+=dx*delta*(bf?2:1);pos[ai+1]+=dy*delta*(bf?2:1);pos[ai+2]+=dz*delta*(bf?2:1);}
      if(!bf){pos[bi]-=dx*delta*(af?2:1);pos[bi+1]-=dy*delta*(af?2:1);pos[bi+2]-=dz*delta*(af?2:1);}
    }
    pinTop();
    for(let y=1;y<=H;y++) for(let x=0;x<=W;x++) {
      const i=3*at(x,y);
      if(pos[i+1]<.035)pos[i+1]=.035;
      // Corpo aproximado para o modo ao vivo; o cache NeDO já contém suas colisões.
      const dx=pos[i],dy=pos[i+1]-1.46,dz=pos[i+2],r=.37,d=Math.hypot(dx,dy,dz);
      if(d<r&&d>1e-5){const s=r/d;pos[i]=dx*s;pos[i+1]=1.46+dy*s;pos[i+2]=dz*s;}
    }
  }
}
function finalizeCloth(){
  // Só o último estado dos passos de física é desenhado neste quadro.
  geometry.attributes.position.needsUpdate=true; geometry.computeVertexNormals(); geometry.computeBoundingSphere();
}
function screenPoint(event){const rect=canvas.getBoundingClientRect();pointer.set((event.clientX-rect.left)/rect.width*2-1,-(event.clientY-rect.top)/rect.height*2+1);raycaster.setFromCamera(pointer,camera);}
canvas.addEventListener('pointerdown',event=>{
  if(cache||!playing)return;
  screenPoint(event); const hit=raycaster.intersectObject(cloth,false)[0]; if(!hit)return;
  const vertices=[hit.face.a,hit.face.b,hit.face.c];
  grabbed=vertices.reduce((best,i)=>tmp.fromBufferAttribute(geometry.attributes.position,i).distanceToSquared(hit.point)<tmp.fromBufferAttribute(geometry.attributes.position,best).distanceToSquared(hit.point)?i:best);
  dragPoint.copy(hit.point);dragPlane.setFromNormalAndCoplanarPoint(camera.getWorldDirection(tmp),hit.point);
  dragPointer=event.pointerId; orbit.enabled=false;canvas.setPointerCapture(event.pointerId);status('Tecido em suas mãos · solte para continuar.');
});
canvas.addEventListener('pointermove',event=>{if(event.pointerId!==dragPointer)return;screenPoint(event);raycaster.ray.intersectPlane(dragPlane,dragPoint);});
function release(event){if(event.pointerId!==dragPointer)return;dragPointer=null;grabbed=-1;orbit.enabled=true;status('Tecido solto · arraste novamente ou gire a câmera.');}
canvas.addEventListener('pointerup',release);canvas.addEventListener('pointercancel',release);canvas.addEventListener('lostpointercapture',release);

function findShoulders(root){let left=null,right=null;root.traverse(o=>{if(!o.isBone)return;const n=o.name.toLowerCase();if(/(leftshoulder|leftarm)$/.test(n))left=o;if(/(rightshoulder|rightarm)$/.test(n))right=o;});return left&&right?[left,right]:null;}
function clearImported(){if(mixer)mixer.stopAllAction();mixer=null;shoulders=null;if(model){scene.remove(model);model.traverse(o=>{if(o.geometry)o.geometry.dispose();if(o.material){for(const m of Array.isArray(o.material)?o.material:[o.material])m.dispose();}});model=null;}figure.visible=true;}
function clearCache(){if(!cache)return;scene.remove(cache.mesh);cache.mesh.geometry.dispose();cache.mesh.material.dispose();cache=null;}
async function loadModel(file){
  if(!file)return;
  if(!/\.(fbx|glb)$/i.test(file.name))throw Error('Use um arquivo .fbx ou .glb.');
  if(file.size>60e6)throw Error('Arquivo grande demais; limite de 60 MB.');
  const url=URL.createObjectURL(file);
  try{
    const fbx=/\.fbx$/i.test(file.name);
    const loaded=await (fbx?new FBXLoader():new GLTFLoader()).loadAsync(url);
    const root=fbx?loaded:loaded.scene,clips=fbx?loaded.animations:loaded.animations;
    root.updateMatrixWorld(true);const box=new THREE.Box3().setFromObject(root),height=box.max.y-box.min.y;
    if(!Number.isFinite(height)||height<=0)throw Error('Modelo sem geometria visível.');
    clearImported();clearCache();cloth.visible=true;
    const wrapper=new THREE.Group();wrapper.add(root);
    const scale=2.2/height;wrapper.scale.setScalar(scale);
    wrapper.position.set(-(box.min.x+box.max.x)*scale/2,-box.min.y*scale,-(box.min.z+box.max.z)*scale/2);
    scene.add(wrapper);model=wrapper;figure.visible=false;shoulders=findShoulders(root);
    if(clips.length){mixer=new THREE.AnimationMixer(root);mixer.clipAction(clips[0]).play();}
    resetCloth();focusFigure();
    status(`${file.name} importado · ${clips.length} animação(ões) · ${shoulders?'ombros conectados':'capa em posição padrão'}.`);
  }finally{URL.revokeObjectURL(url);}
}
async function loadAnimation(file){
  if(!file)return;
  if(!model)throw Error('Importe um personagem antes da animação.');
  if(!/\.(fbx|glb)$/i.test(file.name))throw Error('Use uma animação .fbx ou .glb.');
  if(file.size>60e6)throw Error('Arquivo grande demais; limite de 60 MB.');
  const url=URL.createObjectURL(file);
  try{
    const loaded=await (/\.fbx$/i.test(file.name)?new FBXLoader():new GLTFLoader()).loadAsync(url);
    const root=model.children[0],clips=loaded.animations||[];
    if(!clips.length)throw Error('Este arquivo não contém animação.');
    const clip=clips[0];
    const matching=clip.tracks.filter(track=>{
      const name=THREE.PropertyBinding.parseTrackName(track.name).nodeName;
      return !name||root.name===name||!!root.getObjectByName(name);
    });
    if(!matching.length)throw Error('A animação não corresponde aos ossos ou nós do personagem.');
    mixer?.stopAllAction();mixer=new THREE.AnimationMixer(root);
    mixer.clipAction(new THREE.AnimationClip(clip.name,clip.duration,matching)).play();
    status(`${file.name} aplicada · ${matching.length} ${matching.length===1?'trilha ligada':'trilhas ligadas'} ao personagem.`);
  }finally{URL.revokeObjectURL(url);}
}
function loadCache(file){
  if(!file)return Promise.resolve();
  if(file.size>45e6)throw Error('Cache grande demais; exporte menos quadros ou vértices (45 MB).');
  return file.text().then(text=>{
    const data=JSON.parse(text);
    if(data.format!=='nedo-rollout-v1'||!Array.isArray(data.faces)||!Array.isArray(data.frames)||data.frames.length<2||data.frames.length>900||data.faces.length>50000||!Number.isFinite(data.fps)||data.fps<=0||data.fps>120)throw Error('Formato NeDO inválido.');
    const vertexCount=data.frames[0]?.length;
    if(!vertexCount||vertexCount>25000||data.frames.some(frame=>frame.length!==vertexCount||frame.some(p=>p.length!==3||p.some(v=>!Number.isFinite(v)))))throw Error('Quadros NeDO inválidos.');
    if(data.faces.some(face=>face.length!==3||face.some(i=>!Number.isInteger(i)||i<0||i>=vertexCount)))throw Error('Faces NeDO inválidas.');
    const vertices=new Float32Array(vertexCount*3),faces=data.faces.flat();
    const meshGeometry=new THREE.BufferGeometry();meshGeometry.setAttribute('position',new THREE.BufferAttribute(vertices,3));meshGeometry.setIndex(faces);
    clearCache();
    cache={mesh:new THREE.Mesh(meshGeometry,new THREE.MeshStandardMaterial({color:'#b7c9d3',side:THREE.DoubleSide,roughness:.7})),frames:data.frames,fps:data.fps};
    cache.mesh.frustumCulled=false;scene.add(cache.mesh);cacheTime=0;showCache(0);cloth.visible=false;figure.visible=false;if(model)model.visible=false;
    const bounds=new THREE.Box3();for(const p of data.frames[0])bounds.expandByPoint(tmp.set(...p));
    const center=bounds.getCenter(new THREE.Vector3());orbit.target.copy(center);camera.position.copy(center).add(new THREE.Vector3(2.6,1.7,3.8).multiplyScalar(Math.max(.6,bounds.getSize(tmp).length()/3)));
    status(`Simulação NeDO · ${data.frames.length} quadros · ${vertexCount} vértices.`);
  });
}
function showCache(time){const frame=cache.frames[Math.floor(time*cache.fps)%cache.frames.length],array=cache.mesh.geometry.attributes.position.array;for(let i=0;i<frame.length;i++){array[3*i]=frame[i][0];array[3*i+1]=frame[i][1];array[3*i+2]=frame[i][2];}cache.mesh.geometry.attributes.position.needsUpdate=true;cache.mesh.geometry.computeVertexNormals();}
for(const [id,fn] of [['modelo',loadModel],['animacao',loadAnimation],['cache',loadCache]])$(id).addEventListener('change',async event=>{try{await fn(event.target.files?.[0]);}catch(error){console.error(error);status(error.message||'Não foi possível abrir o arquivo.');}event.target.value='';});
$('vento').addEventListener('input',event=>{wind=Number(event.target.value)/100;$('ventoValor').textContent=`${event.target.value}%`;});
$('pausa').onclick=()=>{playing=!playing;$('pausa').textContent=playing?'Pausar':'Continuar';status(playing?'Animação retomada.':'Animação pausada.');};
$('reiniciar').onclick=()=>{if(cache){cacheTime=0;showCache(0);status('Simulação reiniciada.');}else{resetCloth();status('Tecido reiniciado.');}};
$('remover').onclick=()=>{clearCache();clearImported();cloth.visible=true;figure.visible=true;focusFigure();resetCloth();status('Cena padrão restaurada.');};
function resize(){const w=innerWidth,h=innerHeight;renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();}
addEventListener('resize',resize);resize();
let last=performance.now(),accumulator=0,elapsed=0;
function animate(now){requestAnimationFrame(animate);const dt=Math.min((now-last)/1000,.05);last=now;if(playing){elapsed+=dt;if(mixer)mixer.update(dt);if(cache){cacheTime+=dt;showCache(cacheTime);}else{accumulator+=dt;let steps=0;while(accumulator>=1/60&&steps<3){simulate(1/60,elapsed);accumulator-=1/60;steps++;}if(steps)finalizeCloth();}}orbit.update();renderer.render(scene,camera);}
requestAnimationFrame(animate);
status('Pronto · arraste o tecido ou importe uma animação.');
window.__clothLab={get mode(){return cache?'nedo':model?'mixamo':'default';},get playing(){return playing;},get vertexCount(){return cache?cache.frames[0].length:count;}};
