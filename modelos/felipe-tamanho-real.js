// felipe.js · Felipe Camarão em tamanho real (versões em VR e no celular)
// Carrega a escultura impressa (a malha do site, com a luz assada como lightMap), põe na escala pedida (1,60 m),
// corta nas 3 peças de impressão, tampa os cortes com a frase pintada ("Kó oré retama" em cima, "esta é a nossa terra"
// embaixo) e aplica o tremor PS1 contínuo sem tocar no rosto.
// Medidas no espaço do GLB: altura 2,6593, base em y = 0, frente para +Z.
export const GLB={altura:2.6593,cortes:[1.4545,1.926],rosto:{c:[-0.06,2.285,-0.07],r:[.12,.14,.12]}};
const COR=0xc89770;   // PLA bege

export async function felipe(THREE,{GLTFLoader,MeshoptDecoder},op={}){
 const altura=op.altura??1.6,modo=op.tremor??'tela';
 const loader=new GLTFLoader().setMeshoptDecoder(MeshoptDecoder),tl=new THREE.TextureLoader();
 const [gltf,luz]=await Promise.all([loader.loadAsync(op.url??'modelos/felipe-camarao-pbr.glb.wasm',op.progresso),tl.loadAsync(op.luz??'modelos/felipe-camarao-pbr-luz.jpg')]);
 luz.flipY=false;luz.colorSpace=THREE.SRGBColorSpace;luz.anisotropy=4;
 const root=gltf.scene;let src=null;root.traverse(o=>{if(!src&&o.isMesh)src=o});
 const m0=src.material;
 // a luz do estúdio, traçada na malha alta, vem da textura (mesma conta do site: irradiância = máx × textura)
 const mat=new THREE.MeshStandardMaterial({name:'pla-bege',color:COR,roughness:.5,metalness:0,normalMap:m0.normalMap||null,lightMap:luz,lightMapIntensity:(op.luzMax??2.162)*(op.luzGanho??1.3)});
 if(m0.normalMap)mat.normalScale.copy(m0.normalScale);
 src.material=mat;src.geometry=floatGeo(THREE,src.geometry);src.updateMatrix();
 const inv=src.matrix.clone().invert(),esc=altura/GLB.altura,escLocal=esc*(src.scale.x||1);   // metros por unidade da malha

 // uniformes do tremor (compartilhados por todos os materiais da escultura)
 const U={uJit:{value:op.ps1===false?0:1},uSnap:{value:new THREE.Vector2(130,90)},uOff:{value:new THREE.Vector2()},uOff3:{value:new THREE.Vector3()},
  uSeed:{value:0},uTrem:{value:op.trem??.7},uGrade:{value:(op.grade??.0065)/escLocal},
  uFaceC:{value:new THREE.Vector3().fromArray(GLB.rosto.c).applyMatrix4(inv)},uFaceR:{value:new THREE.Vector3().fromArray(GLB.rosto.r).divideScalar(src.scale.x||1)}};

 const pecas=corta(THREE,src,GLB.cortes,op);
 const mats=new Set([mat]);for(const p of pecas.lista)p.o.traverse(o=>{if(o.material)mats.add(o.material)});
 for(const m of mats)ps1(m,U,modo);
 const grupo=new THREE.Group();grupo.name='felipe';grupo.add(root);grupo.scale.setScalar(esc);

 let passo=-1;const hz=op.hz??12;
 const eio=t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;
 const F={grupo,U,pecas:pecas.lista,alvos:pecas.lista.map(p=>p.o),escala:esc,
  // toque numa peça: a de cima desliza para a esquerda, a do meio fica, a de baixo desliza para a direita; de novo, volta
  toca(obj){let o=obj;while(o&&!pecas.lista.some(p=>p.o===o))o=o.parent;const p=pecas.lista.find(q=>q.o===o);if(!p)return null;
   if(p.dir){p.aberta=!p.aberta;p.de=p.val;p.para=p.aberta?p.dir*p.s:0;p.t=0}return p},
  tick(dt,t){const s=Math.floor(t*hz);
   if(s!==passo){passo=s;U.uSeed.value=(s*13.37)%61;U.uOff.value.set(Math.random(),Math.random());U.uOff3.value.set(Math.random(),Math.random(),Math.random())}
   let mexe=false;for(const p of pecas.lista)if(p.t<1){p.t=Math.min(1,p.t+dt/.95);p.val=p.de+(p.para-p.de)*eio(p.t);p.o.position.x=p.x0+p.val;mexe=true}return mexe},
  ajustaTela(w,h){U.uSnap.value.set(Math.max(40,Math.round(w/3)),Math.max(30,Math.round(h/3)))},
  // pontos de amostra no mundo (enquadramento); fechada=true ignora as peças abertas
  pontos(fechada=true){grupo.updateMatrixWorld(true);const out=[],M=new THREE.Matrix4(),P=new THREE.Vector3();
   for(const p of pecas.lista){M.compose(P.set(p.x0+(fechada?0:p.val),p.o.position.y,p.o.position.z),p.o.quaternion,p.o.scale).premultiply(p.o.parent.matrixWorld);
    const a=p.am;for(let i=0;i<a.length;i+=3)out.push(new THREE.Vector3(a[i],a[i+1],a[i+2]).applyMatrix4(M))}return out},
  get aberta(){return pecas.lista.some(p=>p.aberta)}};
 if(document.fonts)document.fonts.load('100px "Permanent Marker"').then(()=>pecas.repinta()).catch(()=>{});
 return F}

function floatGeo(THREE,g){const n=new THREE.BufferGeometry(),get=['getX','getY','getZ','getW'];
 for(const k in g.attributes){const a=g.attributes[k],s=a.itemSize,f=new Float32Array(a.count*s);for(let i=0;i<a.count;i++)for(let j=0;j<s;j++)f[i*s+j]=a[get[j]](i);n.setAttribute(k,new THREE.BufferAttribute(f,s))}
 n.setIndex(g.index);g.dispose();return n}

// corta a malha única nos planos de corte: os triângulos que cruzam um plano são divididos e os vértices novos interpolam
// posição, normal, UV e tangente; cada corte ganha duas tampas (o contorno da fatia triangulado)
function corta(THREE,src,cortesGLB,op){
 const g=src.geometry,inv=src.matrix.clone().invert(),cl=cortesGLB.map(Y=>new THREE.Vector3(0,Y,0).applyMatrix4(inv).y);
 const nomes=Object.keys(g.attributes),A={},S={};for(const n of nomes){S[n]=g.attributes[n].itemSize;A[n]=Array.from(g.attributes[n].array)}
 const pos=A.position;let nv=g.attributes.position.count;const cache=new Map();
 function cortaAresta(a,b,k){const key=(a<b?a+'_'+b:b+'_'+a)+'_'+k;const r0=cache.get(key);if(r0!==undefined)return r0;
  const ya=pos[a*3+1],yb=pos[b*3+1],t=(cl[k]-ya)/(yb-ya);
  for(const n of nomes){const s=S[n],ar=A[n];for(let j=0;j<s;j++)ar.push(ar[a*s+j]+(ar[b*s+j]-ar[a*s+j])*t);
   if(n==='normal'||n==='tangent'){const o=nv*s,l=Math.hypot(ar[o],ar[o+1],ar[o+2])||1;ar[o]/=l;ar[o+1]/=l;ar[o+2]/=l;if(s===4)ar[o+3]=ar[a*s+3]}}
  pos[nv*3+1]=cl[k];cache.set(key,nv);return nv++}
 function divide(poly,k){const ab=[],ac=[],seg=[],c=cl[k];
  for(let i=0;i<poly.length;i++){const a=poly[i],b=poly[(i+1)%poly.length],da=pos[a*3+1]<c,db=pos[b*3+1]<c;
   (da?ab:ac).push(a);if(da!==db){const m=cortaAresta(a,b,k);ab.push(m);ac.push(m);seg.push(m)}}
  return[ab,ac,seg]}
 const ix=g.index.array,pcs=[[],[],[]],segs=[[],[]];
 const emite=(p,i)=>{for(let j=1;j+1<p.length;j++)pcs[i].push(p[0],p[j],p[j+1])};
 for(let f=0;f<ix.length;f+=3){const [b0,a0,s0]=divide([ix[f],ix[f+1],ix[f+2]],0);if(s0.length===2)segs[0].push(s0);emite(b0,0);
  if(a0.length>=3){const [b1,a1,s1]=divide(a0,1);if(s1.length===2)segs[1].push(s1);emite(b1,1);emite(a1,2)}}
 const at={};for(const n of nomes)at[n]=new THREE.BufferAttribute(new Float32Array(A[n]),S[n]);
 const nomesP=['peca-baixo','peca-meio','peca-cima'],dirs=[1,0,-1];
 const pecas=pcs.map((p,i)=>{const gg=new THREE.BufferGeometry();for(const n of nomes)gg.setAttribute(n,at[n]);gg.setIndex(new THREE.BufferAttribute(new Uint32Array(p),1));
  gg.computeBoundingSphere();const m=new THREE.Mesh(gg,src.material);m.name=nomesP[i];m.position.copy(src.position);m.quaternion.copy(src.quaternion);m.scale.copy(src.scale);return m});
 // a malha tem vértices repetidos nas costuras de UV: os segmentos se ligam pela posição, não pelo índice
 const ek=(a,b)=>a<b?a+'_'+b:b+'_'+a;
 function lacos(sg){const kp=new Map(),pk=i=>{const k=Math.round(pos[i*3]*1e6)+','+Math.round(pos[i*3+2]*1e6);if(!kp.has(k))kp.set(k,new THREE.Vector2(pos[i*3],pos[i*3+2]));return k};
  const adj=new Map(),add=(a,b)=>{let l=adj.get(a);if(!l)adj.set(a,l=[]);l.push(b)};const sk=sg.map(([a,b])=>[pk(a),pk(b)]).filter(([a,b])=>a!==b);for(const [a,b] of sk){add(a,b);add(b,a)}
  const usado=new Set(),L=[];for(const [a0,b0] of sk){if(usado.has(ek(a0,b0)))continue;usado.add(ek(a0,b0));const lp=[a0];let cur=b0;
   while(cur!==a0&&lp.length<2e5){lp.push(cur);const nx=(adj.get(cur)||[]).find(v=>!usado.has(ek(cur,v)));if(nx===undefined)break;usado.add(ek(cur,nx));cur=nx}
   if(cur===a0&&lp.length>=3)L.push(lp.map(k=>kp.get(k)))}
  return L}
 const area=p=>{let s=0;for(let i=0;i<p.length;i++){const a=p[i],b=p[(i+1)%p.length];s+=a.x*b.y-b.x*a.y}return s/2};
 const dentro=(pt,p)=>{let d=false;for(let i=0,j=p.length-1;i<p.length;j=i++){const a=p[i],b=p[j];if((a.y>pt.y)!==(b.y>pt.y)&&pt.x<(b.x-a.x)*(pt.y-a.y)/(b.y-a.y)+a.x)d=!d}return d};
 const alt=(()=>{let y0=1e9,y1=-1e9;for(let i=1;i<pos.length;i+=3){if(pos[i]<y0)y0=pos[i];if(pos[i]>y1)y1=pos[i]}return y1-y0})();
 const frase=op.frase??{0:['ORÉ','RETAMA'],1:['KÓ']},traducao=op.traducao??{0:['A NOSSA','TERRA'],1:['ESTA É']},tinta=op.tinta??'#15171b';
 const pintores=[];
 const tampas=cl.map((c,k)=>{let L=lacos(segs[k]).map(p=>p.filter((v,i)=>v.distanceToSquared(p[(i+1)%p.length])>1e-12)).filter(p=>p.length>=3);
  const mx=Math.max(0,...L.map(p=>Math.abs(area(p))));L=L.filter(p=>Math.abs(area(p))>mx*.02).sort((a,b)=>Math.abs(area(b))-Math.abs(area(a)));
  const fora=[];for(const p of L){const pai=fora.find(o=>dentro(p[0],o.c));if(pai)pai.h.push(p);else fora.push({c:p,h:[]})}
  if(!fora.length)return{W:0,D:0};
  let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;for(const o of fora)for(const v of o.c){x0=Math.min(x0,v.x);x1=Math.max(x1,v.x);z0=Math.min(z0,v.y);z1=Math.max(z1,v.y)}
  const W=x1-x0,D=z1-z0;let cx=0,cz=0,ar=0;   // centróide do maior contorno: o centro da frase
  {const p=fora[0].c;for(let i=0;i<p.length;i++){const a=p[i],b=p[(i+1)%p.length],cr=a.x*b.y-b.x*a.y;ar+=cr;cx+=(a.x+b.x)*cr;cz+=(a.y+b.y)*cr}cx/=3*ar;cz/=3*ar}
  // em cima a frase lê de frente e de cima; embaixo, de frente e de baixo (o lado da frente fica no alto da vista)
  const geo=cima=>{const P2=[],N=[],UV=[],I=[];let base=0;
   for(const o of fora){const tri=THREE.ShapeUtils.triangulateShape(o.c,o.h),pts=[...o.c,...o.h.flat()];
    for(const v of pts){P2.push(v.x,c,v.y);N.push(0,cima?1:-1,0);UV.push((v.x-x0)/W,cima?(z1-v.y)/D:(v.y-z0)/D)}
    for(const [a,b,d] of tri){const pa=pts[a],pb=pts[b],pd=pts[d],cy=(pb.y-pa.y)*(pd.x-pa.x)-(pb.x-pa.x)*(pd.y-pa.y);
     if((cy>0)===cima)I.push(base+a,base+b,base+d);else I.push(base+a,base+d,base+b)}base+=pts.length}
   const gg=new THREE.BufferGeometry();gg.setAttribute('position',new THREE.Float32BufferAttribute(P2,3));gg.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));gg.setAttribute('uv',new THREE.Float32BufferAttribute(UV,2));gg.setIndex(I);gg.computeBoundingSphere();return gg};
  const mapa=(linhas,cima)=>{const cv=document.createElement('canvas');cv.width=1024;cv.height=Math.max(64,Math.round(1024*D/W));const t=new THREE.CanvasTexture(cv);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;
   const pinta=()=>{pintaFrase(cv,linhas,(cx-x0)/W*cv.width,(cima?cz-z0:z1-cz)/D*cv.height,tinta);t.needsUpdate=true};pinta();pintores.push(pinta);return t};
  // tampas sem luz própria: a de cima clara (luz do estúdio vem de cima), a de baixo na sombra
  const mat=cima=>{const L=cima?frase[k]:traducao[k];return new THREE.MeshBasicMaterial({name:'tampa',color:new THREE.Color(COR).multiplyScalar(cima?(op.luzCima??.95):(op.luzBaixo??.5)),map:L?mapa(L,cima):null})};
  const up=new THREE.Mesh(geo(true),mat(true)),dn=new THREE.Mesh(geo(false),mat(false));up.name='tampa-'+k+'-cima';dn.name='tampa-'+k+'-baixo';
  pecas[k].add(up);pecas[k+1].add(dn);return{W,D}});
 src.parent.add(...pecas);src.parent.remove(src);src.geometry.dispose();
 const am=pecas.map(m=>{const id=m.geometry.index.array,out=[],ps=Math.max(1,Math.floor(id.length/2400));for(let i=0;i<id.length;i+=ps){const v=id[i];out.push(pos[v*3],pos[v*3+1],pos[v*3+2])}return out});
 const mg=(op.folga??.04)*alt,sx=src.scale.x;
 return{lista:pecas.map((o,i)=>({o,nome:o.name,x0:o.position.x,dir:dirs[i],s:(i===2?tampas[1].W+mg:i===0?tampas[0].W+mg:0)*sx,aberta:false,de:0,para:0,t:1,val:0,am:am[i]})),
  repinta(){pintores.forEach(f=>f())}}}

// letra pintada à mão (pincel de tinta de jenipapo) sobre o plástico; linhas finas a 45° lembram o preenchimento da impressão
function pintaFrase(cv,linhas,cx,cy,tinta){const c=cv.getContext('2d'),w=cv.width,h=cv.height;c.globalAlpha=1;c.fillStyle='#fff';c.fillRect(0,0,w,h);
 c.strokeStyle='rgba(110,86,60,.13)';c.lineWidth=Math.max(1,w/420);const e=w/34;c.beginPath();for(let x=-h;x<w+h;x+=e){c.moveTo(x,0);c.lineTo(x+h,h)}c.stroke();
 const fam='"Permanent Marker",sans-serif',mw=w*.6,mh=h*.52;let fs=mh/(linhas.length*1.02);c.font=`${fs}px ${fam}`;
 const larg=Math.max(...linhas.map(l=>c.measureText(l).width));if(larg>mw)fs*=mw/larg;c.font=`${fs}px ${fam}`;c.textAlign='center';c.textBaseline='middle';
 const lh=fs*1.02,y0=cy-(linhas.length-1)*lh/2;c.fillStyle=tinta;
 for(const [dx,dy,a] of [[0,0,.93],[w*.0016,-w*.0011,.32],[-w*.0012,w*.0013,.28]]){c.globalAlpha=a;linhas.forEach((l,i)=>c.fillText(l,cx+dx,y0+i*lh+dy))}
 c.globalAlpha=1}

// tremor PS1 contínuo: a grade de encaixe e um desvio por vértice mudam ~12 vezes por segundo, então treme mesmo parado.
// 'tela': encaixa na grade da tela (o visual do site); 'mundo': encaixa numa grade 3D na própria escultura, igual nos dois
// olhos do VR (na tela, cada olho tremeria diferente). O rosto (elipsoide) fica de fora, com transição suave.
function ps1(m,U,modo){const antes=m.onBeforeCompile;
 m.onBeforeCompile=(sh,r)=>{if(antes)antes.call(m,sh,r);Object.assign(sh.uniforms,U);
  sh.vertexShader=sh.vertexShader.replace('#include <common>',`#include <common>
uniform vec2 uSnap,uOff;uniform float uJit,uSeed,uTrem,uGrade;uniform vec3 uFaceC,uFaceR,uOff3;
float psPeso(vec3 p){return uJit*smoothstep(1.0,1.8,length((p-uFaceC)/max(uFaceR,vec3(1e-5))));}
vec2 psHash(vec3 p){return vec2(fract(sin(dot(p+uSeed,vec3(12.9898,78.233,37.719)))*43758.5453),fract(sin(dot(p.zxy-uSeed,vec3(39.346,11.135,83.155)))*24634.6345))-0.5;}`);
  if(modo==='mundo')sh.vertexShader=sh.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
{float k=psPeso(transformed);vec3 o=uOff3+vec3(psHash(transformed),psHash(transformed.yzx).x)*uTrem;transformed=mix(transformed,(floor(transformed/uGrade+0.5+o)-o)*uGrade,k);}`);
  else sh.vertexShader=sh.vertexShader.replace('#include <project_vertex>',`#include <project_vertex>
{float k=psPeso(transformed);vec2 n=gl_Position.xy/gl_Position.w,g=uSnap*0.5,o=uOff+psHash(transformed)*uTrem;gl_Position.xy=mix(gl_Position.xy,(floor(n*g+0.5+o)-o)/g*gl_Position.w,k);}`)};
 m.customProgramCacheKey=()=>'ps1-'+modo+'-'+m.type;m.needsUpdate=true}
