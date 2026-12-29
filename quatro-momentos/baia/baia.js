// A praia e as falésias da cena 2, por código. Referência: falésias de Cotovelo (Parnamirim/RN), trazidas para a Baía da Traição.
// O que é caro (pele da falésia, céu, malhas) acontece uma vez, ao abrir a cena. Medidas e decisões: LEIA-ME.md.
import * as T from 'three';
import * as C from './costa.js';
import {assaPele,grao} from './textura.js';
import * as V from './plantas.js';
import PEDRAS from './pedras.js';
const {MAR}=C,lisa=T.MathUtils.smoothstep;
export const SOL=new T.Vector3(.62,.62,-.40).normalize(),NEVOA=new T.Color(0xc4d8e0);
// a chegada: do alto do promontório, a câmera avança devagar até a beira
// os dois personagens que assistem à chegada, no topo da falésia: clareira no mato e chão na altura da base deles
export const VIGIAS=[147.5,-38.72,188.4];
export const CHEGADA={pts:[[148,MAR+22.4,186],[149.3,MAR+20.2,177.6]],yaw:.44,pitch:-.15,dur:26};
export const NAVIOS=[[97,14,.5],[78,-110,1.3],[150,-40,.2],[104,-240,.9],[250,40,2.4]];

export function criaBaia(r,{leve,chao}){
 const CEL=leve,raiz=new T.Group(),fundo=new T.Group(),lixo=[],tempo={value:0},guarda=x=>{lixo.push(x);return x};raiz.name='baia';
 const pele=assaPele(r,2048),dist=C.mapaDistancia(),G={value:guarda(grao())};lixo.push(...pele.alvos,dist.textura);
 const dU={value:dist.textura},dV={value:new T.Vector4(dist.x0,dist.z0,dist.t,C.BEIRA)},ceuT={value:pele.ceu};
 const cascos=Array.from({length:6},(_,i)=>new T.Vector3(i<5?1e5:C.BOTE[0],i<5?1e5:C.BOTE[1],i<5?13:1.6));
 const troca=(m,f)=>{guarda(m);m.onBeforeCompile=s=>{s.uniforms.G=G;s.uniforms.tempo=tempo;s.uniforms.ceuT=ceuT;f(s)};const k='baia'+lixo.length;m.customProgramCacheKey=()=>k;return m};
 const mundo=s=>{s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vM;').replace('#include <project_vertex>','#include <project_vertex>\n{vec4 q=vec4(transformed,1.);\n#ifdef USE_INSTANCING\nq=instanceMatrix*q;\n#endif\nvM=(modelMatrix*q).xyz;}');s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vM;uniform sampler2D G;uniform float tempo;')};
 const geo=(p,i,ex={})=>{const g=guarda(new T.BufferGeometry());g.setAttribute('position',new T.Float32BufferAttribute(p,3));for(const[k,[a,n]]of Object.entries(ex))g.setAttribute(k,new T.Float32BufferAttribute(a,n));g.setIndex(i);g.computeVertexNormals();return g};
 const grade=(nx,ny,i=[])=>{for(let a=0;a<nx-1;a++)for(let b=0;b<ny-1;b++){const o=a*ny+b;i.push(o,o+ny,o+1,o+1,o+ny,o+ny+1)}return i};
 const poeMalha=(g,m,nome,sombra=true)=>{const f=new T.Mesh(g,m);f.name=nome;f.receiveShadow=sombra;f.frustumCulled=false;raiz.add(f);return f};
 // finos perto da cena, largos ao longe
 const passo=s=>{const d=C.perto(s);return d<95?.7:d<190?1.3:d<330?2.6:5},passos=[];for(let s=0;s<C.S;s+=passo(s))passos.push(s);
 // perto das esculturas o chão continua o original, para os pés não afundarem
 const solo=(s,d,v)=>{C.lugar(s,d,v);let y=MAR+C.areia(s,Math.max(d,0));const e=Math.hypot(v.x-C.ENCONTRO[0],v.z-C.ENCONTRO[1]);if(e<15){const o=chao(v.x,v.z);if(o>-70)y=T.MathUtils.lerp(o,y,lisa(e,5,14))}return y};
 const livre=(x,z)=>Math.hypot(x-C.ENCONTRO[0],z-C.ENCONTRO[1])>7&&Math.hypot(x-C.BOTE[0],z-C.BOTE[1])>7;

 /* falésia */
 {const p=[],uv=[],c=[],so=[],R=CEL?20:26,v=new T.Vector3(),ant=new T.Vector3();let volta=0;C.lugar(0,0,ant);
  for(const s of passos){const H=C.altura(s);C.lugar(s,C.parede(s,H*.6,H)[0],v);volta+=v.distanceTo(ant);ant.copy(v);const t=C.n2(s/46,30),k=C.n2(s/12,31),verm=[1.02-.02*k,.86+.05*k,.77+.07*k],pal=[1.06,1.05,1.03],m=lisa(t,.32,.62);
   for(let j=0;j<R;j++){const a=j/(R-1),y=H*a,[o,z]=C.parede(s,y,H);C.lugar(s,o,v);p.push(v.x,MAR+1.6+y-1.2*(1-a),v.z);uv.push(volta/48,a);so.push(z);for(let e=0;e<3;e++)c.push((verm[e]*(1-m)+pal[e]*m)*(.93+.14*C.n2(s/7,y/5+50)))}}
  const m=troca(new T.MeshLambertMaterial({map:pele.cor,normalMap:pele.normal,vertexColors:true,side:T.DoubleSide}),s=>{mundo(s);
   s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute float solto;varying float vS;').replace('#include <begin_vertex>','#include <begin_vertex>\nvS=solto;');
   s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying float vS;').replace('#include <map_fragment>',`vec3 pc=texture2D(map,vMapUv).rgb;
    vec3 gb=texture2D(G,vM.xz*.09+vM.y*.05).rgb,gf=texture2D(G,vec2(vM.x*.83+vM.z*.55,vM.y*1.1-vM.z*.5+vM.x*.21)*.47).rgb;
    vec3 mo=mix(vec3(.70,.49,.37),vec3(.86,.70,.57),gb.r)*(.55+.72*gf.g);mo=mix(mo,vec3(.86,.76,.67),smoothstep(.62,.8,gf.r)*.5);
    float mm=smoothstep(.35,.65,vS+(gf.r-.5)*.6);pc=mix(pc,mo,mm);diffuseColor.rgb*=pc*pc*(pc*.305306011+.682171111)+pc*.012522878;`)
   .replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\nnormal=normalize(mix(normal,nonPerturbedNormal+vec3(gf.g-.5,gf.b-.5,0.)*.9,mm));')});
  poeMalha(geo(p,grade(passos.length,R),{uv:[uv,2],color:[c,3],solto:[so,1]}),m,'baia-falesia')}

 /* alto da falésia: chapada com mato, que desce ao longe */
 const alto=(s,b)=>MAR+1.6+C.altura(s)-.12+Math.min(b,3)*.10+(5.5*lisa(b,6,50)-12*lisa(b,70,160))*(.25+C.n2(s/50,33))+.5*(C.n2(s/8,b/7+70)-.5)*Math.min(1,b/3);
 let terra;{const p=[],c=[],bs=[0,1,3,7,14,26,48,90,160],v=new T.Vector3(),ss=passos.filter((_,i)=>i%2===0);
  for(const s of ss)for(const b of bs){const H=C.altura(s),o=C.parede(s,H,H)[0];C.lugar(s,o-b,v);const w=1-lisa(Math.hypot(v.x-VIGIAS[0],v.z-VIGIAS[2]),2.4,5.5);p.push(v.x,T.MathUtils.lerp(alto(s,b),VIGIAS[1],w),v.z);const k=C.n2(s/6,b/4+80);c.push(...(b<1?[.24,.13,.07]:[.22+.14*k,.21+.07*k,.075+.03*k]))}
  const m=troca(new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}),s=>{mundo(s);s.fragmentShader=s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
   {vec3 a=texture2D(G,vM.xz*.06).rgb,b=texture2D(G,vM.xz*.42).rgb,c=texture2D(G,vM.xz*2.3).rgb;float barro=smoothstep(.50,.66,a.r*.7+b.g*.3);
   diffuseColor.rgb=mix(diffuseColor.rgb*(.30+1.0*b.g*c.g*1.6),vec3(.40,.20,.095)*(.55+.8*c.g),barro*.85);}`)});
  terra=poeMalha(geo(p,grade(ss.length,bs.length).reverse(),{color:[c,3]}),m,'baia-alto')}

 /* areia */
 let areal;{const p=[],D=[],ds=[-3,0,1.5,3,5,7.5,10,13,16,19,22,25,28,30.5,33,37,45,60,90],v=new T.Vector3(),ss=passos.filter((_,i)=>i%2===0);
  for(const s of ss)for(const d of ds){const y=solo(s,d,v);p.push(v.x,y,v.z);const e=Math.hypot(v.x-C.ENCONTRO[0],v.z-C.ENCONTRO[1]);D.push(d,C.faixa(s)*lisa(e,6,16)-3*(1-lisa(e,6,16)))}
  const m=troca(new T.MeshLambertMaterial({color:0xffffff,side:T.DoubleSide}),s=>{mundo(s);s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute vec2 onde;varying vec2 vD;').replace('#include <begin_vertex>','#include <begin_vertex>\nvD=onde;');
   s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec2 vD;uniform sampler2D ceuT;').replace('#include <color_fragment>',`
    vec3 a=texture2D(G,vM.xz*.022).rgb,b=texture2D(G,vM.xz*.17).rgb,c=texture2D(G,vM.xz*1.9).rgb;
    vec3 e2=texture2D(G,vec2(vD.x*.55+b.r*.9,(vM.x-vM.z)*.055)).rgb;
    vec3 seca=mix(vec3(.43,.335,.21),vec3(.56,.455,.305),b.r*.6+a.b*.4)*(.72+.38*c.b)*(.86+.28*e2.r);seca=mix(seca,vec3(.36,.215,.13),smoothstep(17.,6.,vD.x+(b.r-.5)*8.)*.5);
    float lim=23.+(a.r-.5)*10.,onda=29.4+1.6*sin(tempo*.42+vM.z*.05)+(b.r-.5)*2.;
    float mol=smoothstep(lim-3.,lim+3.,vD.x);vec3 col=mix(seca,seca*vec3(.55,.52,.50),mol);
    float ped=smoothstep(vD.y+2.,vD.y-3.,vD.x+(b.r-.5)*6.);col=mix(col,vec3(.075,.045,.032)*(.6+b.g),ped*.92);diffuseColor.rgb=col;`).replace('#include <opaque_fragment>',`{vec3 v=normalize(vM-cameraPosition);float fr=pow(1.-clamp(-v.y,0.,1.),4.);vec3 rf=vec3(v.x,abs(v.y)+.02,v.z);
    vec3 ce=texture2D(ceuT,vec2(atan(rf.z,rf.x)/6.2831+.5,asin(min(rf.y,1.))*.63+(b.r-.5)*.012)).rgb;ce*=ce;outgoingLight=mix(outgoingLight,ce*.92,(1.-ped)*mol*(.05+.62*fr));
    float esp=smoothstep(.5,.0,abs(vD.x-onda-.15))*smoothstep(.35,.6,c.g+b.b*.3);outgoingLight=mix(outgoingLight,vec3(.92),esp*.8);}\n#include <opaque_fragment>`)});
  areal=poeMalha(geo(p,grade(ss.length,ds.length).reverse(),{onde:[D,2]}),m,'baia-areia')}

 /* mar: um plano só; as ondas seguem a distância da costa */
 {const m=guarda(new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{G,tempo,ceuT,dU,dV,casco:{value:cascos},sol:{value:SOL},nev:{value:NEVOA}},vertexShader:'varying vec3 w;void main(){w=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}',
  fragmentShader:`varying vec3 w;uniform sampler2D G,ceuT,dU;uniform vec4 dV;uniform float tempo;uniform vec3 sol,nev,casco[6];
  void main(){vec2 u=(w.xz-dV.xy)/dV.z;float d=all(greaterThan(u,vec2(.003)))&&all(lessThan(u,vec2(.997)))?texture2D(dU,u).r:400.;if(d<dV.w-3.)discard;
   float f=d-dV.w;vec3 v=w-cameraPosition;float l=length(v);v/=l;
   vec2 p=w.xz;vec3 a=texture2D(G,p*.031+vec2(0.,tempo*.010)).rgb,b=texture2D(G,p*.11-vec2(tempo*.018,tempo*.012)).rgb,c=texture2D(G,p*.43+vec2(tempo*.03,0.)).rgb,g=texture2D(G,p*.0071+vec2(tempo*.0016,0.)).rgb;
   float k=1./(1.+l*.018);vec3 n=normalize(vec3((a.r-.5)*.5+(b.g-.5)*.45*k+(c.g-.5)*.3*k,1.6,(a.g-.5)*.5+(b.r-.5)*.45*k+(c.r-.5)*.3*k));
   vec3 rf=reflect(v,n);rf.y=abs(rf.y);vec3 ce=texture2D(ceuT,vec2(atan(rf.z,rf.x)/6.2831+.5,asin(min(rf.y,1.))*.63)).rgb;ce*=ce;
   float fr=.03+.97*pow(1.-max(dot(-v,n),0.),5.);
   vec3 raso=vec3(.30,.47,.42),meio=vec3(.055,.27,.31),fundo=vec3(.018,.145,.235);vec3 co=mix(raso,meio,smoothstep(0.,14.,f+(a.r-.5)*8.));co=mix(co,fundo,smoothstep(25.,170.,f+(g.r-.5)*120.));
   co=mix(co,ce,fr*.62);co+=vec3(1.,.95,.85)*pow(max(dot(rf,sol),0.),180.)*.8;
   float fase=f/10.5+tempo*.075+(a.r-.5)*1.5+(b.r-.5)*.25,x=fract(fase),id=floor(fase),vivo=smoothstep(44.,8.,f)*smoothstep(-1.,3.,f),forca=.55+.45*sin(id*2.4+(p.x+p.y)*.05);
   float cr=smoothstep(.0,.05,x)*smoothstep(.42,.05,x)*vivo*forca,ren=smoothstep(.40,.68,b.b*.55+c.g*.55);
   float esp=cr*(.35+.95*ren)+smoothstep(12.,0.,f)*smoothstep(.50,.72,b.r*.5+c.g*.5)*.55;co*=1.-.22*smoothstep(.95,.80,x)*smoothstep(.62,.80,x)*vivo;
   esp+=smoothstep(.72,.86,a.r*.45+b.g*.55)*smoothstep(.45,.65,c.g)*smoothstep(40.,90.,f)*k*.55;           // carneirinhos ao largo
   for(int i=0;i<6;i++){float q=length(p-casco[i].xy)/casco[i].z+(b.r-.5)*.3;co*=1.-.62*smoothstep(1.35,.55,q);esp+=smoothstep(.22,.0,abs(q-1.05))*smoothstep(.38,.62,c.g)*.55;}   // sombra e espuma dos cascos
   co=mix(co,vec3(.90,.93,.93),clamp(esp,0.,1.));
   float al=max(mix(.35,1.,smoothstep(-.5,6.,f)),clamp(esp,0.,1.))*smoothstep(-3.,.2,f+1.4*sin(tempo*.42+w.z*.05));
   co=mix(co,nev,smoothstep(150.,1100.,l)*.75);gl_FragColor=vec4(co,al);
   #include <colorspace_fragment>
   }`})),g=guarda(new T.PlaneGeometry(3200,3200).rotateX(-Math.PI/2)),f=new T.Mesh(g,m);f.position.set(0,MAR,0);f.frustumCulled=false;f.renderOrder=2;f.name='baia-mar';raiz.add(f)}

 /* céu */
 {const f=new T.Mesh(guarda(new T.SphereGeometry(1000,40,20)),guarda(new T.ShaderMaterial({side:T.BackSide,depthWrite:false,depthTest:false,uniforms:{ceuT,tempo},vertexShader:'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:'varying vec3 d;uniform sampler2D ceuT;uniform float tempo;void main(){vec3 v=normalize(d);vec2 u=vec2(atan(v.z,v.x)/6.2831+.5+tempo*.0002,clamp(asin(v.y)*.63,.002,.998));gl_FragColor=vec4(textureGrad(ceuT,u,vec2(.0005),vec2(.0005)).rgb,1.);}'})));f.frustumCulled=false;f.renderOrder=-4;f.onBeforeRender=(_,__,c)=>{f.position.copy(c.position);f.updateMatrixWorld();f.modelViewMatrix.multiplyMatrices(c.matrixWorldInverse,f.matrixWorld)};fundo.add(f)}

 /* pedras */
 {const a=C.sorteio(21),M=new T.Matrix4(),Q=new T.Quaternion(),E=new T.Euler(),v=new T.Vector3(),e=new T.Vector3(),cor=new T.Color(),listas=PEDRAS.map(()=>({perto:[],longe:[]}));
  const poe=(s,d,t,af=.25)=>{const y=solo(s,d,v);if(!livre(v.x,v.z))return;E.set((a()-.5)*.9,a()*6.28,(a()-.5)*.7);Q.setFromEuler(E);e.set(t*(.8+a()*.6),t*(.7+a()*.45),t*(.8+a()*.5));v.y=y+t*(.30-af);const k=a();
    listas[a()*6|0][C.perto(s)<75&&t>.8?'perto':'longe'].push([M.compose(v,Q,e).clone(),d<C.faixa(s)*.72?[.125+.08*k,.066+.04*k,.045+.028*k]:[.05+.05*k,.038+.032*k,.034+.026*k]])};
  for(let s=2;s<C.S-2;){const p=C.perto(s),F=C.faixa(s),n=p<95?(CEL?7:11):p<220?4:p<420?2:0;for(let i=0;i<n;i++)poe(s+a(),-.5+a()**1.25*F*(1+.12*a()),(p<95?.42:p<220?.8:1.3)+a()**2.6*1.9);s+=p<95?1:p<220?1.6:2.6}
  for(let i=0;i<(CEL?200:320);i++){const s=a()*C.S;if(C.perto(s)>150||C.n2(s/9,90)<.36)continue;poe(s,C.faixa(s)+a()**1.4*24,.18+a()**3*1.25,.18)}
  const mat=troca(new T.MeshLambertMaterial({flatShading:true}),s=>{mundo(s);s.fragmentShader=s.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\nvec3 gp=texture2D(G,(vM.xy+vM.zy*.8)*.55).rgb,gq=texture2D(G,(vM.zx+vM.y*.7)*1.6).rgb;diffuseColor.rgb*=.35+1.5*gp.g*(.4+gq.b);').replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\nnormal=normalize(normal+(vec3(gp.g,gq.g,gq.b)-.5)*1.1);')});
  PEDRAS.forEach((P,k)=>{for(const n of['perto','longe']){const L=listas[k][n];if(!L.length)continue;const g=geo(P[n].p.map(x=>x/1000),P[n].i),m=guarda(new T.InstancedMesh(g,mat,L.length));L.forEach(([x,c],i)=>{m.setMatrixAt(i,x);m.setColorAt(i,cor.setRGB(...c))});m.castShadow=n==='perto';m.receiveShadow=true;m.frustumCulled=false;m.name='baia-pedra';raiz.add(m)}})}

 /* mata do alto e mato dos montes de barro */
 {const tx=V.texturas();Object.values(tx).forEach(guarda);const a=C.sorteio(33),v=new T.Vector3(),M=new T.Matrix4(),Q=new T.Quaternion(),E=new T.Euler(),e=new T.Vector3(),cor=new T.Color(),p=new T.Vector3();
  const folha=map=>troca(new T.MeshLambertMaterial({map,vertexColors:true,alphaTest:.45,side:T.DoubleSide}),s=>{mundo(s);s.fragmentShader=s.fragmentShader.replace('#include <normal_fragment_begin>','vec3 normal=normalize(vNormal);vec3 nonPerturbedNormal=normal;').replace('#include <opaque_fragment>','outgoingLight+=diffuseColor.rgb*.16;\n#include <opaque_fragment>');
    s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nuniform float tempo;').replace('#include <begin_vertex>','#include <begin_vertex>\n#ifdef USE_INSTANCING\nfloat fz=instanceMatrix[3].x*.7+instanceMatrix[3].z;transformed.x+=sin(tempo*1.3+fz+position.y)*.018*position.y;transformed.z+=cos(tempo*1.1+fz)*.012*position.y;\n#endif')});
  const inst=(g,m,L)=>{guarda(g);if(!L.length)return;const i=guarda(new T.InstancedMesh(g,m,L.length));L.forEach(([x,c],k)=>{i.setMatrixAt(k,x);i.setColorAt(k,cor.setRGB(...c))});i.frustumCulled=false;i.name='baia-mata';raiz.add(i)};
  const mo=[[],[]],ca=[],verde=()=>{const k=a();return[.72+.45*k,.80+.3*k,.55+.4*a()]},[c0,c1]=CHEGADA.pts;
  // o olhar da chegada fica limpo: nada alto entre a câmera e a beira
  const tapa=(x,z,t)=>{if(Math.hypot(x-VIGIAS[0],z-VIGIAS[2])<3.4+t*1.2)return true;const d0=Math.hypot(x-c0[0],z-c0[2]),d1=Math.hypot(x-c1[0],z-c1[2]);return z<c0[2]+3&&Math.min(d0,d1)<6+t*2||Math.abs(x-c1[0])<11&&z<c0[2]+4&&z>160};
  const poe=(L,x,y,z,sx,sy,c,inc=0)=>{E.set((a()-.5)*inc,a()*6.28,(a()-.5)*inc);Q.setFromEuler(E);v.set(x,y,z);e.set(sx,sy,sx*(.85+a()*.3));L.push([M.compose(v,Q,e).clone(),c])},mata=s=>lisa(C.n2(s/21,95),.38,.64);
  for(let s=4;s<C.S-4;){const pe=C.perto(s),H=C.altura(s),o=C.parede(s,H,H)[0],k=mata(s),n=pe<190?3:2;
   for(let i=0;i<n;i++){if(a()>k*.74+.06)continue;const b=a()**1.2*(pe<190?26:42)-(.1+.6*k*a());C.lugar(s,o-b,p);const t=(.55+a()**1.8*2.3)*(.6+.75*k)*(b>5?1.4:1)*(pe>330?2:pe>190?1.4:1);if(tapa(p.x,p.z,t))continue;poe(mo[i%2],p.x,alto(s,Math.max(b,0))-.25-(b<0?.7:0),p.z,t,t*(.7+a()*.65),verde(),.3)}
   if(pe<190&&a()<.8){const b=a()*3;C.lugar(s,o-b,p);poe(ca,p.x,alto(s,b)-.05,p.z,.5+a()*.7,.35+a()*.45,[1,.95+.2*a(),.8],.2)}s+=pe<190?.8:pe<330?1.8:4}
  for(let i=0;i<(CEL?700:1100);i++){const s=a()*C.S,m=C.monte(s);if(C.perto(s)>190||m<.6||C.n2(s/7,97)<.44)continue;const y=a()**1.3*m*.85,H=C.altura(s),o=C.parede(s,y,H)[0];C.lugar(s,o+.02,p);if(a()<.45){const t=.3+a()*.55;poe(mo[i%2],p.x,MAR+1.5+y-.1,p.z,t,t*.7,[1.05,1.12,.62],.4)}else poe(ca,p.x,MAR+1.5+y-.08,p.z,.5+a()*.6,.45+a()*.6,[1.05,1.12,.7],.3)}
  const mf=folha(tx.folha);inst(V.moita(CEL?18:28,4),mf,mo[0]);inst(V.moita(CEL?18:28,8),mf,mo[1]);inst(V.capim(),folha(tx.capim),ca)}
 return{raiz,fundo,terreno:[areal,terra],casco(i,x,z){if(i<5)cascos[i].set(x,z,13)},anda(t){tempo.value=t},
  // os navios chegam: vêm do largo e param na baía
  navio(i,t,o){const n=NAVIOS[i%NAVIOS.length],k=1-Math.exp(-t/45),v=26*(1-k);return o.set(n[0]+v*Math.sin(n[2])*.6,0,n[1]-v*2.6)},
  solta(){lixo.forEach(x=>x&&x.dispose&&x.dispose())}}}
