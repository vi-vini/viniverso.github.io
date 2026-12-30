// Recorte do jogo em e5dcc7a. Copa e fruto repetíveis para comparação A/B.
import * as THREE from 'three';
const aves=[], hEx=()=>-53.9;
const getBarkMat=()=>new THREE.MeshStandardMaterial({vertexColors:true,roughness:1});
const CJ_BASE=[-159.24,197.902];
const TREE_TONS=[[.86,.97,.86],[1.02,.98,.74],[.84,.95,1.0],[1.04,1.04,.72],[.74,.84,.74],[.95,.92,.8]];
const _hsh=(x,y,z)=>{const s=Math.sin(x*127.1+y*311.7+z*74.7)*43758.5453;return s-Math.floor(s)};
const SL=v=>Math.pow(Math.max(0,v),2.2);
export function applyAO(root,buf){if(!buf)return 0;try{const dv=new DataView(buf),hl=dv.getUint32(0,true),hd=JSON.parse(new TextDecoder().decode(new Uint8Array(buf,4,hl)));let off=4+hl;off+=(4-off%4)%4;
 const q=hd.map(h=>{const r={mat:h.mat,n:h.n,off,used:false};off+=h.n;return r});let k=0;
 root.traverse(o=>{if(!o.isMesh)return;const mn=(o.material&&o.material.name)||"",n=o.geometry.attributes.position.count,e=q.find(r=>!r.used&&r.mat===mn&&r.n===n);if(!e)return;e.used=true;
  o.geometry.setAttribute("aAO",new THREE.BufferAttribute(new Uint8Array(buf,e.off,n),1,true));k++});return k}catch(e){console.log("ao:",e.message);return 0}}
function mergeParts(parts){let n=0;const gs=parts.map(p=>{const g=p.g.index?p.g.toNonIndexed():p.g;n+=g.attributes.position.count;return g});
 const P=new Float32Array(n*3),N=new Float32Array(n*3),C=new Float32Array(n*3),UV=new Float32Array(n*2),PI_=new Float32Array(n);let o=0;
 parts.forEach((p,i)=>{const g=gs[i],pa=g.attributes.position,na=g.attributes.normal,k=pa.count,jt=p.jit||0,c=p.c;
  for(let j=0;j<k;j++){const x=pa.getX(j),y=pa.getY(j),z=pa.getZ(j),q=o+j,f=1+jt*(_hsh(x*3.1,y*3.1,z*3.1)-.5)*2,gy=1+(p.gr||0)*(y*.05);
   PI_[q]=p.pid||0;if(g.attributes.uv){UV[q*2]=g.attributes.uv.getX(j);UV[q*2+1]=g.attributes.uv.getY(j)}P[q*3]=x;P[q*3+1]=y;P[q*3+2]=z;N[q*3]=na.getX(j);N[q*3+1]=na.getY(j);N[q*3+2]=na.getZ(j);C[q*3]=SL(Math.min(1,c[0]*f*gy));C[q*3+1]=SL(Math.min(1,c[1]*f*gy));C[q*3+2]=SL(Math.min(1,c[2]*f*gy))}o+=k});
 const out=new THREE.BufferGeometry();out.setAttribute("position",new THREE.BufferAttribute(P,3));out.setAttribute("normal",new THREE.BufferAttribute(N,3));out.setAttribute("color",new THREE.BufferAttribute(C,3));out.setAttribute("uv",new THREE.BufferAttribute(UV,2));out.setAttribute("aPart",new THREE.BufferAttribute(PI_,1));return out}
function blob(cx,cy,cz,r,sy,amp,seed,det){const g=new THREE.IcosahedronGeometry(1,det),pa=g.attributes.position,na=new Float32Array(pa.count*3);
 for(let i=0;i<pa.count;i++){const x=pa.getX(i),y=pa.getY(i),z=pa.getZ(i),l=Math.hypot(x,y,z),nx=x/l,ny=y/l,nz=z/l,d=1+amp*(_hsh(nx*2.7+seed,ny*2.7,nz*2.7+seed)-.5)*2;pa.setXYZ(i,cx+nx*r*d,cy+ny*r*d*sy,cz+nz*r*d);na[i*3]=nx;na[i*3+1]=ny*.9+.25;na[i*3+2]=nz}
 g.setAttribute("normal",new THREE.BufferAttribute(na,3));return g}
function tube(pts,r0,r1,rs,ts){const cv=new THREE.CatmullRomCurve3(pts.map(p=>new THREE.Vector3(p[0],p[1],p[2]))),g=new THREE.TubeGeometry(cv,ts,1,rs,false),pa=g.attributes.position,ring=rs+1;
 for(let i=0;i<=ts;i++){const c=cv.getPointAt(i/ts),r=r0+(r1-r0)*(i/ts);for(let j=0;j<ring;j++){const k=i*ring+j;pa.setXYZ(k,c.x+(pa.getX(k)-c.x)*r,c.y+(pa.getY(k)-c.y)*r,c.z+(pa.getZ(k)-c.z)*r)}}g.computeVertexNormals();return g}
export function mkCaju(){
 const g=new THREE.Group(),inner=new THREE.Group(),H=.46,rnd=(a,b)=>{const s=Math.sin(a*127.1+b*311.7)*43758.5453;return s-Math.floor(s)};
 // pseudofruto (o "caju"): perfil suave em forma de sino/pera, base côncava onde nasce a castanha
 const prof=[[0,.016],[.02,.004],[.055,.0],[.1,.02],[.13,.06],[.148,.13],[.157,.23],[.154,.34],[.142,.47],[.12,.6],[.093,.73],[.067,.85],[.05,.94],[.04,.985],[.026,1],[0,1.006]];
 const sp=new THREE.SplineCurve(prof.map(([r,t])=>new THREE.Vector2(r,t*H))),pts=sp.getPoints(70).map(p=>new THREE.Vector2(Math.max(0,p.x),p.y));
 const ag=new THREE.LatheGeometry(pts,72),pos=ag.attributes.position,n=pos.count,col=new Float32Array(n*3),c=new THREE.Color(),red=new THREE.Color("#c8180d"),org=new THREE.Color("#ee5a14"),yel=new THREE.Color("#f9b91c");
 for(let i=0;i<n;i++){let x=pos.getX(i),y=pos.getY(i),z=pos.getZ(i);const t=Math.min(1,Math.max(0,y/H)),a=Math.atan2(z,x);
  const lump=1+.022*Math.sin(a*3+t*5.1)+.016*Math.sin(a*5-t*9.3+1.7)+.012*Math.sin(a*2+t*13);
  x*=lump;z*=lump;x+=.03*t*t*H;y+=Math.sin(a*2+1)*.004*t;pos.setXYZ(i,x,y,z);
  const st=.5+.5*Math.sin(a*4+t*7+rnd(Math.floor(a*3),1)*3);
  c.copy(red).lerp(org,Math.min(1,st*.5+t*.55)).lerp(yel,Math.pow(t,2.2)*.65+(1-st)*.12*t);
  c.offsetHSL(0,0,(rnd(i,3)-.5)*.025);col[i*3]=c.r;col[i*3+1]=c.g;col[i*3+2]=c.b}
 ag.setAttribute("color",new THREE.BufferAttribute(col,3));ag.computeVertexNormals();
 const apple=new THREE.Mesh(ag,new THREE.MeshPhysicalMaterial({vertexColors:true,roughness:.5,metalness:0,clearcoat:.12,clearcoatRoughness:.45,emissive:new THREE.Color(.09,.012,.006)}));apple.castShadow=true;inner.add(apple);
 // castanha: forma reniforme (rim) com curva, lado côncavo voltado para o pseudofruto e leve crista dorsal
 const L=.19,Rb=L/2/.95,ng=new THREE.SphereGeometry(1,48,32),np=ng.attributes.position,nc=new Float32Array(np.count*3),cc=new THREE.Color(),gA=new THREE.Color("#6c7150"),gB=new THREE.Color("#8d8962"),gC=new THREE.Color("#4e4b33");
 for(let i=0;i<np.count;i++){let x=np.getX(i),y=np.getY(i),z=np.getZ(i);
  const body=Math.pow(Math.max(0,1-x*x),.42);                       // afinamento nas pontas
  let px=x*L/2,py=y*.068*body,pz=z*.05*body;
  if(py>0)py*=.55;                                                     // lado côncavo mais achatado
  py-=.012*Math.exp(-Math.pow(z*2.2,2))*Math.max(0,y)*(1-x*x);         // sulco no lado côncavo
  const th=px/Rb,cx=Rb*Math.sin(th),cy=Rb*(1-Math.cos(th)),nx=-Math.sin(th),ny=Math.cos(th);
  const bump=1+.035*Math.sin(x*17+z*11)+.025*Math.sin(y*13-x*7);
  np.setXYZ(i,(cx+py*nx)*bump,(cy+py*ny)*bump,pz*bump);
  const m=rnd(Math.floor(x*9),Math.floor(z*9)+Math.floor(y*5));cc.copy(gA).lerp(gB,m*.7).lerp(gC,Math.max(0,-y)*.35+(1-body)*.3);col_set(nc,i,cc)}
 function col_set(a,i,k){a[i*3]=k.r;a[i*3+1]=k.g;a[i*3+2]=k.b}
 ng.setAttribute("color",new THREE.BufferAttribute(nc,3));ng.computeVertexNormals();
 ng.translate(L/2*.0+(-Rb*Math.sin(-.95)),0,0);                       // ponta de fixação em x≈0
 ng.translate(0,-(Rb*(1-Math.cos(-.95))),0);
 const nut=new THREE.Mesh(ng,new THREE.MeshStandardMaterial({vertexColors:true,roughness:.62,metalness:0}));nut.castShadow=true;
 nut.rotation.set(0,.35,-.95);nut.position.set(.01,.004,0);inner.add(nut);
 // anel de inserção entre fruto e castanha
 const ring=new THREE.Mesh(new THREE.TorusGeometry(.03,.011,10,24),new THREE.MeshStandardMaterial({color:"#8d6d3b",roughness:.8}));ring.rotation.x=Math.PI/2;ring.position.set(0,.006,0);inner.add(ring);
 // pedúnculo curvo + cálice e uma folha
 const tube=new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([new THREE.Vector3(.045*H,H-.01,0),new THREE.Vector3(.045*H+.004,H+.03,0),new THREE.Vector3(.045*H+.026,H+.07,.004),new THREE.Vector3(.045*H+.05,H+.092,.012)]),14,.013,8),new THREE.MeshStandardMaterial({color:"#6b4a2a",roughness:.85}));inner.add(tube);
 const cap=new THREE.Mesh(new THREE.SphereGeometry(.03,16,10),new THREE.MeshStandardMaterial({color:"#7a5a30",roughness:.8}));cap.scale.set(1,.55,1);cap.position.set(.045*H,H-.004,0);inner.add(cap);
 const lf=new THREE.Shape();lf.moveTo(0,0);lf.bezierCurveTo(.03,.025,.1,.055,.17,.0);lf.bezierCurveTo(.1,-.055,.03,-.025,0,0);
 const lg=new THREE.ShapeGeometry(lf,12),lp=lg.attributes.position;for(let i=0;i<lp.count;i++){const x=lp.getX(i);lp.setZ(i,Math.pow(x/.17,2)*.05+Math.abs(lp.getY(i))*.3)}lg.computeVertexNormals();
 const leaf=new THREE.Mesh(lg,new THREE.MeshStandardMaterial({color:"#4f7d2c",roughness:.55,side:THREE.DoubleSide}));leaf.position.set(.045*H+.05,H+.092,.012);leaf.rotation.set(.3,.5,.6);inner.add(leaf);
 inner.position.y=-H*.48;g.add(inner);
return g}
export function mkCajueiro(cp,DATA,fol){
 let seed=271;
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 const g0=hEx(CJ_BASE[0]-4.6,CJ_BASE[1]+.6);if(g0<-1e8)return null;const B=new THREE.Vector3(CJ_BASE[0]-4.6,g0-.15,CJ_BASE[1]+.6);
 const C=cp.clone().sub(B);C.y+=.55;  // ponto do galho logo acima do caju
 const L=(a)=>a.map(p=>[p[0],p[1],p[2]]),T0=[1.0,3.0,.1];
 const limbs=[
  {p:L([[0,0,0],[.5,.55,.4],[.9,1.05,-.05],[.45,1.55,-.55],[.2,2.05,-.1],[.7,2.5,.45],[1.0,3.0,.1]]),r:[.52,.33]},
  {p:L([[.45,1.55,-.55],[.0,2.3,-1.0],[-.6,3.2,-.7],[-.9,4.2,-1.3],[-1.9,5.4,-1.5],[-3.0,6.5,-1.0]]),r:[.27,.1]},
  {p:L([T0,[2.0,4.6,-.35],[C.x-1.2,C.y-.4,C.z+.1],[C.x,C.y,C.z],[C.x+2.6,C.y+.5,C.z+.5],[C.x+5.2,C.y+.2,C.z+1.2]]),r:[.3,.07]},
  {p:L([T0,[.2,4.4,1.9],[-1.6,5.9,4.4],[-2.6,6.9,7.4],[-3.4,7.0,9.6]]),r:[.28,.07]},
  {p:L([T0,[2.0,4.1,2.4],[4.1,5.6,5.0],[6.4,6.8,7.6],[8.2,7.1,9.0]]),r:[.27,.07]},
  {p:L([T0,[.6,4.5,-2.5],[1.6,6.0,-5.4],[2.4,7.0,-8.4],[3.0,7.2,-10.0]]),r:[.27,.07]},
  {p:L([T0,[-.8,4.2,-1.0],[-3.6,5.8,-2.6],[-7.0,7.0,-3.2],[-9.4,7.3,-3.6]]),r:[.28,.07]},
  {p:L([T0,[1.3,4.9,.5],[.9,7.0,1.1],[1.4,8.6,.4]]),r:[.24,.06]}];
 limbs.forEach((l,li)=>{if(li===0)return;const q=[l.p[0]];for(let i=1;i<l.p.length;i++){const a=l.p[i-1],b=l.p[i],m=[(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2],dx=b[0]-a[0],dz=b[2]-a[2],dl=Math.hypot(dx,dz)||1,w=(rand()-.5)*.9;
  if(!(li===1&&i>=2&&i<=3))q.push([m[0]-dz/dl*w,m[1]+(rand()-.5)*.35,m[2]+dx/dl*w]);q.push(b)}l.p=q});
 // galhos secundários
 const sub=[];limbs.slice(1).forEach((l,li)=>{const cv=new THREE.CatmullRomCurve3(l.p.map(p=>new THREE.Vector3(...p)));for(const t of [.42,.68]){const a=cv.getPointAt(t),tg=cv.getTangentAt(t),sd=new THREE.Vector3(-tg.z,0,tg.x).normalize().multiplyScalar((li+(t>.5?1:0))%2?1:-1);
  const b=a.clone().addScaledVector(sd,1.6).addScaledVector(tg,1.2).add(new THREE.Vector3(0,.9,0)),c=b.clone().addScaledVector(sd,1.4).addScaledVector(tg,.9).add(new THREE.Vector3(0,.6,0));sub.push({p:[a.toArray(),b.toArray(),c.toArray()],r:[.11,.04]})}});
 // saia: como os cajueiros velhos, galhos que se abrem e descem quase até o chão, fechando a vista dos outros núcleos;
 // nenhum galho ou tufo passa a menos de ~3 m do caminho de qualquer câmera da cena
 const allR=[];DATA.cenas[0].rotas.forEach(r=>r.pts.forEach((p,i)=>{if(i%2===0)allR.push(new THREE.Vector3(p[0]-B.x,p[1]-B.y,p[2]-B.z))}));
 const livre=(v,m)=>allR.every(r=>Math.hypot(v.x-r.x,v.z-r.z)>(m||3.2)||v.y-r.y>2.4);
 const gy=(x,z)=>{const h=hEx(B.x+x,B.z+z);return h<-1e8?0:h-B.y};
 const droop=[];for(let k=0;k<22;k++){const a=k/22*6.283+(rand()-.5)*.2,r0=5.5+rand()*2,r1=10.5+rand()*3,ca=Math.cos(a),sa=Math.sin(a),cx=1.2;
  const P=[[r0,6.9+rand()*.6],[r0+1.8,6.4],[r0+3.2,5.0],[r1-1.1,3.0],[r1,1.3+rand()*.5]].map(([r,y])=>[cx+ca*r,y,sa*r]);
  P.forEach(q=>{q[1]=Math.max(q[1],gy(q[0],q[2])+.7)});
  if(P.every(q=>livre(new THREE.Vector3(q[0],q[1],q[2]),3.6)))droop.push({p:P,r:[.17,.05]})}
 const parts=[],bc=[.27,.21,.17];[...limbs,...sub,...droop].forEach(l=>parts.push({g:tube(l.p,l.r[0],l.r[1],8,Math.max(8,l.p.length*7)),c:bc,jit:.12}));
 parts.push({g:blob(T0[0],T0[1],T0[2],.48,1,.2,4,2),c:bc,jit:.12});parts.push({g:blob(.1,.25,0,.62,.6,.25,7,2),c:bc,jit:.12});           // nó da forquilha e colo do tronco
 parts.push({g:tube([[C.x,C.y,C.z],[C.x-.05,C.y-.3,C.z],[cp.x-B.x,cp.y-B.y+.2,cp.z-B.z]],.015,.012,4,3),c:[.3,.24,.12]});           // pedúnculo do caju
 const grp=new THREE.Group();grp.position.copy(B);const wood=new THREE.Mesh(mergeParts(parts),getBarkMat());wood.castShadow=true;wood.receiveShadow=true;grp.add(wood);
 // tufos de folhagem: pontos ao longo dos galhos + domo que fecha o céu, longe do caminho da câmera
 const route=DATA.cenas[0].rotas[1].pts.map(p=>new THREE.Vector3(p[0]-B.x,p[1]-B.y,p[2]-B.z)),cl=[];const okP=v=>route.every(r=>{const dy=v.y-r.y;if(dy>2.9)return true;return Math.hypot(v.x-r.x,v.z-r.z)>3.3})&&v.distanceTo(C)>2.4&&aves.every(a=>a.b.position.distanceTo(v)>1.7);
 [...limbs.slice(1),...sub].forEach(l=>{const cv=new THREE.CatmullRomCurve3(l.p.map(p=>new THREE.Vector3(...p))),len=cv.getLength();for(let s=len*.3;s<len;s+=1.25){const v=cv.getPointAt(s/len).add(new THREE.Vector3((rand()-.5)*.8,.5+rand()*.6,(rand()-.5)*.8));if(okP(v))cl.push([v,.5+rand()*.25])}});
 droop.forEach(l=>{const cv=new THREE.CatmullRomCurve3(l.p.map(p=>new THREE.Vector3(...p))),len=cv.getLength();for(let s=len*.22;s<=len;s+=.55)for(let j=0;j<2;j++){const v=cv.getPointAt(Math.min(1,s/len)).add(new THREE.Vector3((rand()-.5)*2.2,(rand()-.35)*1.1,(rand()-.5)*2.2));   // folhagem presa aos galhos que descem
  if(v.y>gy(v.x,v.z)+.35&&livre(v)&&v.distanceTo(C)>2.4&&cl.every(c=>c[0].distanceTo(v)>.7))cl.push([v,.55+rand()*.35])}});
 for(let i=0;i<260&&cl.length<520;i++){const a=rand()*6.283,r=Math.sqrt(rand())*10.5,x=Math.cos(a)*r+1.5,z=Math.sin(a)*r,y=9.4-r*r*.025+(rand()-.5)*.9;const v=new THREE.Vector3(x,y+.6,z);if(okP(v)&&cl.every(c=>c[0].distanceTo(v)>1.25))cl.push([v,.55+rand()*.3])}
  cl.splice(0,cl.length,...cl.filter(([v],i)=>i%5===0 && (v.y+B.y>-47 || v.x+B.x<-159 && v.z+B.z<199)));
  const bb=new THREE.Box3();fol.forEach(p=>{p.geo.computeBoundingBox();bb.union(p.geo.boundingBox)});const ctr=bb.getCenter(new THREE.Vector3());
  fol.forEach(p=>{const geo=p.geo.clone();geo.translate(-ctr.x,-ctr.y,-ctr.z);const m=p.mat,im=new THREE.InstancedMesh(geo,m,cl.length),T=new THREE.Object3D(),col=new THREE.Color();
   cl.forEach((c,i)=>{T.position.copy(c[0]);T.rotation.set((rand()-.5)*.5,rand()*6.28,(rand()-.5)*.5);T.scale.set(c[1]*(1+rand()*.3),c[1]*(.7+rand()*.25),c[1]*(1+rand()*.3));T.updateMatrix();im.setMatrixAt(i,T.matrix);
    const tn=TREE_TONS[(rand()*3)|0],k=.85+rand()*.25;col.setRGB(tn[0]*k,tn[1]*k,tn[2]*k);im.setColorAt(i,col)});
   im.castShadow=true;im.receiveShadow=true;im.frustumCulled=false;grp.add(im)});
return grp}
