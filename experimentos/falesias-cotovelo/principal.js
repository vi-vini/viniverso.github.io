// Praia de Cotovelo: a falésia, a faixa de pedras, a areia e o mar. three 0.170, WebGL2, celular em pé primeiro.
// Tudo que é caro acontece uma vez, ao abrir. Endereço: ?expo (anda sozinha)  ?medir (números)  #alto (vista do alto)
import * as T from 'three';
import * as C from './costa.js';
import {assaPele,grao} from './textura.js';
import * as V from './plantas.js';
import PEDRAS from './pedras.js';
const $=id=>document.getElementById(id),q=new URLSearchParams(location.search),EXPO=q.has('expo'),MEDIR=q.has('medir'),CEL=matchMedia('(pointer:coarse)').matches;
document.body.classList.toggle('expo',EXPO);
let r;try{r=new T.WebGLRenderer({canvas:$('c'),antialias:true,powerPreference:'high-performance'})}catch(e){$('dica').textContent='Este navegador não abriu o 3D (WebGL2).';throw e}
let escala=Math.min(devicePixelRatio,CEL?1.6:1.75);r.setPixelRatio(escala);r.shadowMap.enabled=true;r.shadowMap.autoUpdate=false;r.shadowMap.type=T.PCFShadowMap;
const cena=new T.Scene(),cam=new T.PerspectiveCamera(50,1,.3,1500),NEVOA=new T.Color(0xc4d8e0);cena.fog=new T.Fog(NEVOA,70,620);
const SOL=new T.Vector3(-.66,.60,.46).normalize();
const sol=new T.DirectionalLight(0xfff0d8,3.0);sol.castShadow=true;sol.shadow.mapSize.set(2048,2048);sol.shadow.bias=-.0006;sol.shadow.normalBias=.08;
{const f=C.lugar(118,12);sol.target.position.copy(f);sol.position.copy(f).addScaledVector(SOL,150);Object.assign(sol.shadow.camera,{left:-72,right:72,top:60,bottom:-60,near:10,far:300})}
cena.add(sol,sol.target,new T.HemisphereLight(0xc3dcf0,0xb08d6c,1.45));
const tempo={value:0},G={value:grao()},pele=assaPele(r,2048),dist=C.mapaDistancia(),dU={value:dist.textura},dV={value:new T.Vector4(dist.x0,dist.z0,dist.t,C.BEIRA)};
const troca=(m,f)=>{m.onBeforeCompile=s=>{s.uniforms.G=G;s.uniforms.tempo=tempo;s.uniforms.ceuT={value:pele.ceu};f(s)};return m};
const mundo=s=>{s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vM;').replace('#include <project_vertex>','#include <project_vertex>\n{vec4 q=vec4(transformed,1.);\n#ifdef USE_INSTANCING\nq=instanceMatrix*q;\n#endif\nvM=(modelMatrix*q).xyz;}');s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vM;uniform sampler2D G;uniform float tempo;')};
const geo=(p,i,ex={})=>{const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));for(const[k,[a,n]]of Object.entries(ex))g.setAttribute(k,new T.Float32BufferAttribute(a,n));g.setIndex(i);g.computeVertexNormals();return g};
const grade=(nx,ny,i=[])=>{for(let a=0;a<nx-1;a++)for(let b=0;b<ny-1;b++){const o=a*ny+b;i.push(o,o+ny,o+1,o+1,o+ny,o+ny+1)}return i};
// passos ao longo da costa: finos onde a pessoa anda, largos no fundo
const passos=[];for(let s=0;s<C.S;s+=s>35&&s<175?.5:s<230?1.1:2.2)passos.push(s);

/* ---------- falésia ---------- */
{const p=[],uv=[],c=[],so=[],R=27,v=new T.Vector3(),ant=new T.Vector3();let volta=0;C.lugar(0,0,ant);
 for(const s of passos){const H=C.altura(s);C.lugar(s,C.parede(s,H*.6,H)[0],v);volta+=v.distanceTo(ant);ant.copy(v);const t=C.n2(s/46,30),k=C.n2(s/12,31),verm=[1.0-.02*k,.87+.05*k,.79+.07*k],pal=[1.06,1.05,1.03],m=T.MathUtils.smoothstep(t,.30,.56);
  for(let j=0;j<R;j++){const a=j/(R-1),y=H*a,[o,z]=C.parede(s,y,H);C.lugar(s,o,v);p.push(v.x,y-.3*(1-a),v.z);uv.push(volta/48,a);so.push(z);for(let e=0;e<3;e++)c.push((verm[e]*(1-m)+pal[e]*m)*(1.06+.14*C.n2(s/7,y/5+50)))}}
 const g=geo(p,grade(passos.length,R),{uv:[uv,2],color:[c,3],solto:[so,1]});
 const m=troca(new T.MeshLambertMaterial({map:pele.cor,normalMap:pele.normal,normalScale:new T.Vector2(1,1),vertexColors:true,side:T.DoubleSide}),s=>{mundo(s);
  s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute float solto;varying float vS;').replace('#include <begin_vertex>','#include <begin_vertex>\nvS=solto;');
  s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying float vS;').replace('#include <map_fragment>',`vec3 pc=texture2D(map,vMapUv).rgb;
   vec3 gb=texture2D(G,vM.xz*.09+vM.y*.05).rgb,gf=texture2D(G,vec2(vM.x*.83+vM.z*.55,vM.y*1.1-vM.z*.5+vM.x*.21)*.47).rgb;
   vec3 mo=mix(vec3(.70,.49,.37),vec3(.86,.70,.57),gb.r)*(.55+.72*gf.g);mo=mix(mo,vec3(.86,.76,.67),smoothstep(.62,.8,gf.r)*.5);
   float mm=smoothstep(.35,.65,vS+(gf.r-.5)*.6);mo*=.80+.4*texture2D(G,vec2(vM.x*.8+vM.z*.6,vM.y-vM.z*.5+vM.x*.3)*.115).a;pc=mix(pc,mo,mm);diffuseColor.rgb*=pc*pc*(pc*.305306011+.682171111)+pc*.012522878;`)
  .replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\nnormal=normalize(mix(normal,nonPerturbedNormal+vec3(gf.g-.5,gf.b-.5,0.)*.9,mm));')});
 const f=new T.Mesh(g,m);f.castShadow=f.receiveShadow=true;f.name='falesia';cena.add(f)}

/* ---------- alto da falésia ---------- */
const alto=(s,b)=>{const H=C.altura(s);return H-.12+Math.min(b,3)*.10+(5.5*T.MathUtils.smoothstep(b,2,45)-16*T.MathUtils.smoothstep(b,55,130))*(.25+C.n2(s/50,33))+.5*(C.n2(s/8,b/7+70)-.5)*Math.min(1,b/3)};
{const p=[],c=[],bs=[0,1,3,7,15,30,60,130],v=new T.Vector3(),ss=passos.filter((_,i)=>i%2===0);for(const s of ss)for(const b of bs){const o=C.parede(s,C.altura(s),C.altura(s))[0];C.lugar(s,o-b,v);p.push(v.x,alto(s,b),v.z);const k=C.n2(s/6,b/4+80);c.push(...(b<1?[.24,.13,.07]:[.22+.14*k,.21+.07*k,.075+.03*k]))}
 const g=geo(p,grade(ss.length,bs.length).reverse(),{color:[c,3]});const f=new T.Mesh(g,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}));f.receiveShadow=true;cena.add(f)}

/* ---------- areia ---------- */
{const p=[],D=[],ds=[-3,0,2,4,7,10,14,18,22,26,30,33,36,42,55,80],v=new T.Vector3(),ss=passos.filter((_,i)=>i%3===0);
 for(const s of ss)for(const d of ds){C.lugar(s,d,v);p.push(v.x,C.areia(s,Math.max(d,0)),v.z);D.push(d,C.faixa(s))}
 const m=troca(new T.MeshLambertMaterial({color:0xffffff,side:T.DoubleSide}),s=>{mundo(s);s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute vec2 onde;varying vec2 vD;').replace('#include <begin_vertex>','#include <begin_vertex>\nvD=onde;');
  s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec2 vD;uniform sampler2D ceuT;').replace('#include <color_fragment>',`
   vec3 a=texture2D(G,vM.xz*.022).rgb,b=texture2D(G,vM.xz*.17).rgb,c=texture2D(G,vM.xz*1.9).rgb;
   vec3 seca=mix(vec3(.62,.50,.33),vec3(.72,.61,.43),b.r)*(.90+.2*c.b);
   float lim=25.+(a.r-.5)*11.,onda=30.5+1.6*sin(tempo*.42+vM.x*.05)+(b.r-.5)*2.;
   float mol=smoothstep(lim-3.,lim+3.,vD.x);mol=max(mol,.35*smoothstep(.36,.28,a.r)*smoothstep(8.,16.,vD.x));
   vec3 col=mix(seca,seca*vec3(.55,.52,.50),mol);
   float ped=smoothstep(vD.y+2.,vD.y-3.,vD.x+(b.r-.5)*6.);col=mix(col,vec3(.075,.045,.032)*(.6+b.g),ped*.92);
   float agua=smoothstep(onda-.35,onda+.1,vD.x);
   diffuseColor.rgb=col;`).replace('#include <opaque_fragment>',`{vec3 v=normalize(vM-cameraPosition);float fr=pow(1.-clamp(-v.y,0.,1.),4.);vec3 rf=vec3(v.x,abs(v.y)+.02,v.z);
   vec3 ce=texture2D(ceuT,vec2(atan(rf.z,rf.x)/6.2831+.5,asin(rf.y)*.7+(b.r-.5)*.012)).rgb;ce*=ce;float pe=smoothstep(4.,16.,C0);outgoingLight=mix(outgoingLight,ce*.92,(1.-ped)*mol*(.05+.62*fr));
   float esp=smoothstep(.5,.0,abs(vD.x-onda-.15))*smoothstep(.35,.6,c.g+b.b*.3);outgoingLight=mix(outgoingLight,vec3(.92),esp*.8);}\n#include <opaque_fragment>`.replace('float pe=smoothstep(4.,16.,C0);',''))});
 const f=new T.Mesh(geo(p,grade(ss.length,ds.length).reverse(),{onde:[D,2]}),m);f.receiveShadow=true;cena.add(f)}

/* ---------- mar ---------- */
{const g=new T.PlaneGeometry(2600,2600,1,1).rotateX(-Math.PI/2);
 const m=new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{G,tempo,ceuT:{value:pele.ceu},dU,dV,sol:{value:SOL},nev:{value:NEVOA}},vertexShader:'varying vec3 w;void main(){w=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}',
 fragmentShader:`varying vec3 w;uniform sampler2D G,ceuT,dU;uniform vec4 dV;uniform float tempo;uniform vec3 sol,nev;
 void main(){vec2 u=(w.xz-dV.xy)/dV.z;float d=all(greaterThan(u,vec2(.003)))&&all(lessThan(u,vec2(.997)))?texture2D(dU,u).r:400.;if(d<dV.w-3.)discard;
  float f=d-dV.w;vec3 v=w-cameraPosition;float l=length(v);v/=l;
  vec2 p=w.xz;vec3 a=texture2D(G,p*.031+vec2(0.,tempo*.010)).rgb,b=texture2D(G,p*.11-vec2(tempo*.018,tempo*.012)).rgb,c=texture2D(G,p*.43+vec2(tempo*.03,0.)).rgb;
  float k=1./(1.+l*.018);vec3 n=normalize(vec3((a.r-.5)*.5+(b.g-.5)*.45*k+(c.g-.5)*.3*k,1.6,(a.g-.5)*.5+(b.r-.5)*.45*k+(c.r-.5)*.3*k));
  vec3 rf=reflect(v,n);rf.y=abs(rf.y);vec3 ce=texture2D(ceuT,vec2(atan(rf.z,rf.x)/6.2831+.5,asin(min(rf.y,1.))*.63)).rgb;ce*=ce;
  float fr=.03+.97*pow(1.-max(dot(-v,n),0.),5.);
  vec3 raso=vec3(.30,.47,.42),meio=vec3(.055,.27,.31),fundo=vec3(.018,.145,.235);vec3 co=mix(raso,meio,smoothstep(0.,14.,f+(a.r-.5)*8.));co=mix(co,fundo,smoothstep(25.,170.,f+(a.r-.5)*60.));
  co=mix(co,ce,fr*.62);co+=vec3(1.,.95,.85)*pow(max(dot(rf,sol),0.),180.)*.8;
  // ondas que chegam: cristas paralelas à praia
  float fase=f/10.5+tempo*.075+(a.r-.5)*1.5+(b.r-.5)*.25,x=fract(fase),id=floor(fase);float vivo=smoothstep(44.,8.,f)*smoothstep(-1.,3.,f);
  float forca=.55+.45*sin(id*2.4+p.x*.05);float cr=smoothstep(.0,.05,x)*smoothstep(.42,.05,x)*vivo*forca;float ren=smoothstep(.40,.68,b.b*.55+c.g*.55);
  float esp=cr*(.35+.95*ren)+smoothstep(12.,0.,f)*smoothstep(.50,.72,b.r*.5+c.g*.5)*.55;co*=1.-.22*smoothstep(.95,.80,x)*smoothstep(.62,.80,x)*vivo;
  co=mix(co,vec3(.90,.93,.93),clamp(esp,0.,1.));
  float al=mix(.35,1.,smoothstep(-.5,6.,f));al=max(al,clamp(esp,0.,1.))*smoothstep(-3.,.2,f+1.4*sin(tempo*.42+w.x*.05));
  co=mix(co,nev,smoothstep(120.,900.,l)*.75);gl_FragColor=vec4(co,al);
  #include <colorspace_fragment>
  }`});const f=new T.Mesh(g,m);f.position.y=.03;f.renderOrder=2;cena.add(f)}

/* ---------- céu ---------- */
{const f=new T.Mesh(new T.SphereGeometry(1200,40,20),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,uniforms:{ceuT:{value:pele.ceu},tempo},vertexShader:'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:'varying vec3 d;uniform sampler2D ceuT;uniform float tempo;void main(){vec3 v=normalize(d);vec2 u=vec2(atan(v.z,v.x)/6.2831+.5+tempo*.0002,clamp(asin(v.y)*.63,.002,.998));gl_FragColor=vec4(textureGrad(ceuT,u,vec2(.0005),vec2(.0005)).rgb,1.);}'}));f.renderOrder=-1;f.onBeforeRender=()=>f.position.copy(cam.position);f.frustumCulled=false;cena.add(f)}

/* ---------- pedras escuras (formas do GeoloJS) ---------- */
{const a=C.sorteio(21),M=new T.Matrix4(),Q=new T.Quaternion(),E=new T.Euler(),v=new T.Vector3(),e=new T.Vector3(),cor=new T.Color(),listas=PEDRAS.map(()=>({perto:[],longe:[]}));
 const poe=(s,d,t,af=.25)=>{C.lugar(s,d,v);const y=C.areia(s,d);E.set((a()-.5)*.9,a()*6.28,(a()-.5)*.7);Q.setFromEuler(E);e.set(t*(.8+a()*.6),t*(.7+a()*.45),t*(.8+a()*.5));v.y=y+t*(.30-af);const k=a(),l=listas[a()*6|0][s>45&&s<170&&t>.75?'perto':'longe'];
   l.push([M.compose(v,Q,e).clone(),d<faixaSeca(s)?[.125+.08*k,.066+.04*k,.045+.028*k]:[.05+.05*k,.038+.032*k,.034+.026*k]])};
 const faixaSeca=s=>C.faixa(s)*.72;
 for(let s=2;s<C.S-2;){const perto=s>35&&s<175,F=C.faixa(s),n=perto?(CEL?10:14):4;for(let i=0;i<n;i++){const u=a()**1.25;poe(s+a(),-.5+u*F*(1+.12*a()),(perto?.42:.9)+a()**2.6*(perto?1.9:1.9))}s+=perto?1:1.6}
 for(let i=0;i<(CEL?190:300);i++){const s=30+a()*160,g=C.n2(s/9,90);if(g<.36)continue;poe(s,C.faixa(s)+a()**1.4*24,.18+a()**3*1.25,.18)}
 for(let i=0;i<90;i++){const s=40+a()*120,m=C.monte(s);if(m>1)poe(s,m*.9*a()+1.5,.15+a()**2*.35,.1)}
 const mat=troca(new T.MeshLambertMaterial({flatShading:true}),s=>{mundo(s);s.fragmentShader=s.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\nvec3 gp=texture2D(G,(vM.xy+vM.zy*.8)*.55).rgb,gq=texture2D(G,(vM.zx+vM.y*.7)*1.6).rgb;diffuseColor.rgb*=.35+1.5*gp.g*(.4+gq.b);').replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\nnormal=normalize(normal+(vec3(gp.g,gq.g,gq.b)-.5)*1.1);')});
 PEDRAS.forEach((P,k)=>{for(const n of['perto','longe']){const L=listas[k][n];if(!L.length)continue;const g=geo(P[n].p.map(x=>x/1000),P[n].i),m=new T.InstancedMesh(g,mat,L.length);L.forEach(([x,c],i)=>{m.setMatrixAt(i,x);m.setColorAt(i,cor.setRGB(...c))});m.castShadow=n==='perto';m.receiveShadow=true;m.frustumCulled=false;m.name='pedra';cena.add(m)}})}

/* ---------- plantas ---------- */
{const tx=V.texturas(),a=C.sorteio(33),v=new T.Vector3(),M=new T.Matrix4(),Q=new T.Quaternion(),E=new T.Euler(),e=new T.Vector3(),cor=new T.Color();
 const folha=(map,o={})=>troca(new T.MeshLambertMaterial({map,vertexColors:true,alphaTest:.45,side:T.DoubleSide,...o}),s=>{mundo(s);s.fragmentShader=s.fragmentShader.replace('#include <normal_fragment_begin>','vec3 normal=normalize(vNormal);vec3 nonPerturbedNormal=normal;')
   .replace('#include <opaque_fragment>','outgoingLight+=diffuseColor.rgb*.16;\n#include <opaque_fragment>');
   s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nuniform float tempo;').replace('#include <begin_vertex>','#include <begin_vertex>\n#ifdef USE_INSTANCING\nfloat fz=instanceMatrix[3].x*.7+instanceMatrix[3].z;transformed.x+=sin(tempo*1.3+fz+position.y)*.018*position.y;transformed.z+=cos(tempo*1.1+fz)*.012*position.y;\n#endif')});
 const inst=(g,m,L,sombra=true)=>{if(!L.length)return;const i=new T.InstancedMesh(g,m,L.length);L.forEach(([x,c],k)=>{i.setMatrixAt(k,x);i.setColorAt(k,cor.setRGB(...c))});i.castShadow=sombra;i.receiveShadow=false;i.frustumCulled=false;i.name='planta';cena.add(i)};
 const mo=[[],[]],ca=[],co=[[],[]],verde=()=>{const k=a();return[.72+.45*k,.80+.3*k,.55+.4*a()]};
 const poe=(L,x,y,z,sx,sy,c,inc=0)=>{E.set((a()-.5)*inc,a()*6.28,(a()-.5)*inc);Q.setFromEuler(E);v.set(x,y,z);e.set(sx,sy,sx*(.85+a()*.3));L.push([M.compose(v,Q,e).clone(),c])},p=new T.Vector3();
 const mata=s=>T.MathUtils.smoothstep(C.n2(s/21,95),.42,.70);
 for(let s=4;s<C.S-4;s+=s<190?.8:1.7){const o=C.parede(s,C.altura(s),C.altura(s))[0],k=mata(s),n=s<190?3:2;
   for(let i=0;i<n;i++){if(a()>k*.72+.05)continue;const b=a()**1.2*26-(.1+.6*k*a());C.lugar(s,o-b,p);const t=(.55+a()**1.8*2.3)*(.6+.75*k)*(b>5?1.4:1);poe(mo[i%2],p.x,alto(s,Math.max(b,0))-.25-(b<0?.7:0),p.z,t,t*(.7+a()*.65),verde(),.3)}
   if(a()<.7){const b=a()*2.2;C.lugar(s,o-b,p);poe(ca,p.x,alto(s,b)-.05,p.z,.5+a()*.7,.4+a()*.6,[1,.95+.2*a(),.8],.2)}}
 // mato agarrado nos montes de barro e no pé
 for(let i=0;i<(CEL?420:700);i++){const s=30+a()*170,m=C.monte(s),g=C.n2(s/7,97);if(m<.6||g<.44)continue;const y=a()**1.3*m*.85,H=C.altura(s),o=C.parede(s,y,H)[0];C.lugar(s,o+.02,p);if(a()<.45){const t=.3+a()*.55;poe(mo[i%2],p.x,y-.1,p.z,t,t*.7,[1.05,1.12,.62],.4)}else poe(ca,p.x,y-.08,p.z,.5+a()*.6,.45+a()*.6,[1.05,1.12,.7],.3)}
 for(let i=0;i<64;i++){const s=12+a()*(C.S-30),b=3+a()*26;if(mata(s)<.35&&a()<.7)continue;C.lugar(s,-b,p);const t=.85+a()*.55;poe(co[i%2],p.x,alto(s,b)-.3,p.z,t,t,[1,1,1],.12)}
 const mf=folha(tx.folha);inst(V.moita(CEL?20:28,4),mf,mo[0]);inst(V.moita(CEL?20:28,8),mf,mo[1]);inst(V.capim(),folha(tx.capim),ca,false);
 const mt=new T.MeshLambertMaterial({vertexColors:true}),mp=folha(tx.palma,{alphaTest:.3});[5,6].forEach((k,i)=>{const[t,c]=V.coqueiro(k);inst(t,mt,co[i]);inst(c,mp,co[i])})}
r.shadowMap.needsUpdate=true;

/* ---------- andar e olhar ---------- */
const VISTA={areia:{d:30.5,y:2.6,gira:.17,pitch:.075},alto:{d:58,y:17,gira:.52,pitch:-.07}};
let modo=location.hash==='#alto'?'alto':'areia',s=58,sv=0,yaw=0,pit=0,anda=0,mist=modo==='alto'?1:0,toque=performance.now(),fixa=null;
const p0=new T.Vector3(),p1=new T.Vector3();
function camera(dt){const m=T.MathUtils,alvo=modo==='alto'?1:0;mist+=(alvo-mist)*Math.min(1,dt*2.2);if(fixa){cam.position.fromArray(fixa.p);cam.lookAt(...fixa.a);return}
 const f=mist*mist*(3-2*mist),A=VISTA.areia,B=VISTA.alto,d=m.lerp(A.d,B.d,f),y=m.lerp(A.y,B.y,f),gi=m.lerp(A.gira,B.gira,f);
 sv+=(anda*m.lerp(3.2,8,f)-sv)*Math.min(1,dt*3);s+=sv*dt;if(s>205||s<48){s=m.clamp(s,48,205);sv=0}
 C.lugar(s,d,p0);p0.y=Math.max(C.areia(s,d),0)+y+(Math.abs(sv)>.2&&!parado?Math.sin(tempo.value*7)*.025*(1-f):0);
 C.lugar(s+20,d,p1);const n=C.normal(s+8),tx=p1.x-p0.x,tz=p1.z-p0.z,l=Math.hypot(tx,tz),b=Math.atan2(-n[1]*Math.sin(gi)+tz/l*Math.cos(gi),-n[0]*Math.sin(gi)+tx/l*Math.cos(gi))+yaw,k=m.lerp(A.pitch,B.pitch,f)+pit;
 cam.position.copy(p0);cam.lookAt(p0.x+Math.cos(b)*Math.cos(k),p0.y+Math.sin(k),p0.z+Math.sin(b)*Math.cos(k))}
function tamanho(){const L=innerWidth,A=innerHeight,P=EXPO?0:$('painel').offsetHeight;r.setSize(L,A,false);cam.aspect=L/A;cam.fov=A>L?58:46;cam.setViewOffset(L,A,0,P*.45,L,A);cam.updateProjectionMatrix()}
addEventListener('resize',tamanho);
let ini=null;const c=$('c');c.addEventListener('pointerdown',e=>{if(!e.isPrimary)return;ini=[e.clientX,e.clientY,yaw,pit];toque=performance.now();c.setPointerCapture(e.pointerId);dica('')});
c.addEventListener('pointermove',e=>{if(!ini||!e.isPrimary)return;toque=performance.now();const k=cam.fov*Math.PI/180/innerHeight*1.15;yaw=ini[2]-(e.clientX-ini[0])*k;pit=T.MathUtils.clamp(ini[3]+(e.clientY-ini[1])*k,-.75,.85)});
for(const n of['pointerup','pointercancel'])c.addEventListener(n,()=>{ini=null});
for(const[id,v]of[['frente',1],['tras',-1]]){const b=$(id);b.addEventListener('pointerdown',e=>{b.setPointerCapture(e.pointerId);anda=v;toque=performance.now();dica('')});for(const n of['pointerup','pointercancel','lostpointercapture','blur'])b.addEventListener(n,()=>{anda=0});b.addEventListener('keydown',e=>{if(e.key===' '||e.key==='Enter'){e.preventDefault();anda=v}});b.addEventListener('keyup',()=>{anda=0});b.addEventListener('contextmenu',e=>e.preventDefault())}
const mostraVista=()=>{$('vista').textContent=modo==='alto'?'Descer':'Ver do alto'};$('vista').onclick=()=>{modo=modo==='alto'?'areia':'alto';yaw=pit=0;mostraVista()};mostraVista();
let some=0;function dica(t){clearTimeout(some);const d=$('dica');if(t){d.textContent=t;d.style.opacity=1;some=setTimeout(()=>d.style.opacity=0,6500)}else d.style.opacity=0}

/* ---------- quadro ---------- */
const parado=matchMedia('(prefers-reduced-motion:reduce)').matches,med=(a,p)=>[...a].sort((x,y)=>x-y)[Math.min(a.length-1,Math.floor(a.length*p))];
let antes=performance.now(),dts=[],rod=0,ida=1;
function quadro(t){requestAnimationFrame(quadro);const ms=t-antes;antes=t;if(document.hidden)return;const dt=Math.min(ms,100)/1000;if(!parado)tempo.value=(tempo.value+dt)%5000;
 if(EXPO&&t-toque>12000){anda=.32*ida;yaw*=1-dt;pit*=1-dt;if(s>=204)ida=-1;if(s<=49)ida=1}else if(EXPO)anda=0;
 camera(dt);r.render(cena,cam);if(ms<500)dts.push(ms);
 if(dts.length>=90){const a=med(dts,.5),b=med(dts,.95);dts=[];rod++;if(rod>1&&a>24&&escala>.85){escala=Math.max(.85,escala*.82);r.setPixelRatio(escala);tamanho()}
  if(MEDIR){$('medida').hidden=false;$('medida').textContent=`p50 ${a.toFixed(1)} ms  p95 ${b.toFixed(1)} ms\n${r.info.render.calls} chamadas  ${r.info.render.triangles.toLocaleString('pt-BR')} triângulos\npixel ${escala.toFixed(2)}`}}}
c.addEventListener('webglcontextlost',e=>{e.preventDefault();setTimeout(()=>location.reload(),1200)});
if(q.has('teste'))window.__fal={r,cena,cam,lugar:C.lugar,set(p,a,fov){fixa={p,a};cam.fov=fov;cam.clearViewOffset();cam.updateProjectionMatrix()},vai(x){s=x},pronto:true};
tamanho();requestAnimationFrame(quadro);dica('Arraste para olhar em volta. Segure a seta para andar.');
