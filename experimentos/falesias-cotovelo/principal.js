// Falésias de Cotovelo (Parnamirim/RN), feitas por código. three 0.170, WebGL2, celular em pé primeiro.
// A parede é calculada na placa de vídeo e assada em duas texturas; só refaz quando o tempo muda.
// Endereço: #semente,chuva  ·  ?expo (sem botões, anda sozinha)  ·  ?medir (números na tela)
import * as T from 'three';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import {RUIDO,FORMA} from './forma.js';

const $=id=>document.getElementById(id),q=new URLSearchParams(location.search);
const EXPO=q.has('expo'),MEDIR=q.has('medir'),CEL=matchMedia('(pointer:coarse)').matches;
document.body.classList.toggle('expo',EXPO);
const est={semente:11,tempo:.35};
function leHash(){const [s,t]=location.hash.slice(1).split(',');if(/^\d{1,3}$/.test(s||''))est.semente=+s;if(/^(0(\.\d+)?|1)$/.test(t||''))est.tempo=+t}
leHash();const gravaHash=()=>history.replaceState(null,'',`${location.search}#${est.semente},${est.tempo.toFixed(2)}`);

let r;try{r=new T.WebGLRenderer({canvas:$('c'),antialias:true,powerPreference:'high-performance'})}
catch(e){$('dica').textContent='Este navegador não abriu o 3D (WebGL2).';throw e}
let escala=Math.min(devicePixelRatio,CEL?1.75:2);r.setPixelRatio(escala);
r.toneMapping=T.NoToneMapping;
const cena=new T.Scene(),cam=new T.PerspectiveCamera(34,1,.5,600);
const SOL=new T.Vector3(.5,.62,.6).normalize();
const linear=h=>{const c=new T.Color(h);return new T.Vector3(c.r,c.g,c.b)};
const u={semente:{value:est.semente},tempo:{value:est.tempo},molhado:{value:0},relogio:{value:0},sol:{value:SOL},
  A:{value:null},B:{value:null},grao:{value:null},ceuT:{value:null},tam:{value:new T.Vector2()}};

/* ---------- grão: um ruído só, repetido em várias escalas ---------- */
{const N=256,d=new Uint8Array(N*N*4);let s=77;const rnd=()=>(s=Math.imul(s,1664525)+1013904223|0,(s>>>8)/16777216);
 const canal=(k,oit)=>{const a=new Float32Array(N*N);let amp=1;for(const f of oit){const g=Array.from({length:f*f},rnd);
   for(let y=0;y<N;y++)for(let x=0;x<N;x++){const u=x/N*f,v=y/N*f,i=u|0,j=v|0;let p=u-i,o=v-j;p=p*p*(3-2*p);o=o*o*(3-2*o);const G=(a,b)=>g[(b%f)*f+a%f];
     a[y*N+x]+=amp*((G(i,j)*(1-p)+G(i+1,j)*p)*(1-o)+(G(i,j+1)*(1-p)+G(i+1,j+1)*p)*o)}amp*=.62}
   let m=1e9,M=-1e9;for(const v of a){m=Math.min(m,v);M=Math.max(M,v)}for(let i=0;i<N*N;i++)d[i*4+k]=(a[i]-m)/(M-m)*255};
 canal(0,[4,8,16,32,64]);canal(1,[16,32,64,128]);canal(2,[32,64,128]);canal(3,[8,16,32]);
 const t=new T.DataTexture(d,N,N);t.wrapS=t.wrapT=T.RepeatWrapping;t.minFilter=T.LinearMipmapLinearFilter;t.magFilter=T.LinearFilter;t.generateMipmaps=true;t.anisotropy=4;t.needsUpdate=true;u.grao.value=t}

/* ---------- assar ---------- */
const flutua=r.getContext().getExtension('EXT_color_buffer_float')||r.getContext().getExtension('EXT_color_buffer_half_float');
if(!flutua)$('dica').textContent='Este aparelho não tem o recurso de textura que a falésia usa.';
const alvo=(w,h,tipo)=>new T.WebGLRenderTarget(w,h,{type:tipo,depthBuffer:false,minFilter:T.LinearFilter,magFilter:T.LinearFilter,wrapS:T.ClampToEdgeWrapping,wrapT:T.ClampToEdgeWrapping});
const fino={A:alvo(1536,512,T.HalfFloatType),B:alvo(1536,512,T.UnsignedByteType)},rapido={A:alvo(768,256,T.HalfFloatType),B:alvo(768,256,T.UnsignedByteType)};
const VT='out vec2 st;void main(){st=uv;gl_Position=vec4(position.xy,0.,1.);}';
const passo=f=>new T.ShaderMaterial({glslVersion:T.GLSL3,uniforms:u,depthTest:false,depthWrite:false,vertexShader:VT,fragmentShader:`precision highp float;in vec2 st;out vec4 cor;uniform sampler2D A;uniform vec2 tam;uniform vec3 sol;${RUIDO}${FORMA}
 vec2 lugar(vec2 q){float x=xDe(q.x*2.-1.);return vec2(x,mix(-.6,topo(x),q.y));}${f}`});
const pA=passo(`void main(){vec2 p=lugar(st);float b,f,z=altura(p,b,f);
  float mata=smoothstep(.56,.68,n2(vec2(p.x*.19+3.,p.y*.34+50.))*.55+n2(vec2(p.x*.8,p.y*1.1+53.))*.33+(n2(p*3.1)*.6+n2(p*8.)*.4)*.24-.06+.17*smoothstep(3.6,.0,p.y)-.035*max(p.y-2.5,0.)-.09*tempo)*smoothstep(.1,.8,b);
  // tufos presos na quina, acima do barro
  mata=max(mata,smoothstep(.70,.80,n2(vec2(p.x*.4+60.,p.y*.4))*.8+n2(p*2.3+9.)*.2)*smoothstep(1.2,.1,abs(p.y-pe(p.x)-.1)+(n2(p*3.7)-.4)*1.1));
  z+=mata*(.1+.75*n2(p*1.7)+.5*n2(p*4.2)+.3*n2(p*10.));
  cor=vec4(z,b,f,mata);}`);
const pB=passo(`float le(vec2 q){return texture(A,q).r;}
 void main(){vec2 p=lugar(st);float s=st.x*2.-1.,dx=dxDe(s)*2./tam.x,alt=topo(p.x)+.6,dy=alt/tam.y;
  vec2 m=1./tam;float hx=(le(st+vec2(m.x,0))-le(st-vec2(m.x,0)))/(2.*dx),hy=(le(st+vec2(0,m.y))-le(st-vec2(0,m.y)))/(2.*dy);
  // a textura segue a borda do topo: tira a inclinação que isso causa
  vec3 n=normalize(vec3(-hx,-hy,1.));float h=le(st),ao=0.;
  vec2 k=vec2(1./(2.*dxDe(s)),1./alt);
  for(int i=0;i<16;i++){float a=float(i)*2.399,R=.12+2.1*pow(float(i)/15.,1.6);ao+=clamp((le(st+vec2(cos(a),sin(a))*R*k)-h)/(R+.12)-.12,0.,1.6);}
  ao=exp(-ao/16.*2.5);
  float luz=1.;vec2 dir=sol.xy/sol.z;                       // caminha até o sol pela altura
  for(int i=1;i<=26;i++){float g=.05+.0095*float(i*i);vec2 o=st+dir*g*k;if(o.y>.995)break;luz=min(luz,1.-smoothstep(-.02,.05+g*.1,le(o)-h-g));}
  cor=vec4(n.xy*.5+.5,ao,luz);}`);
const camO=new T.OrthographicCamera(-1,1,1,-1,0,1),quad=new T.Mesh(new T.PlaneGeometry(2,2),pA);quad.frustumCulled=false;
function assa(qual){u.semente.value=est.semente;u.tempo.value=est.tempo;u.tam.value.set(qual.A.width,qual.A.height);
  u.A.value=u.B.value=null;quad.material=pA;r.setRenderTarget(qual.A);r.render(quad,camO);
  u.A.value=qual.A.texture;quad.material=pB;r.setRenderTarget(qual.B);r.render(quad,camO);
  u.B.value=qual.B.texture;r.setRenderTarget(null)}

/* ---------- luz comum ---------- */
const LUZ=`uniform vec3 sol;uniform float molhado,relogio;uniform sampler2D grao;
 vec3 ilumina(vec3 c,vec3 n,float ao,float s){vec3 ceu=mix(vec3(.20,.16,.13),vec3(.30,.36,.46),n.y*.5+.5);
  s*=1.-.72*molhado;return c*(ceu*ao*(1.-.12*molhado)*1.15+vec3(1.28,1.14,.95)*max(dot(n,sol),0.)*s+vec3(.20,.12,.07)*ao*max(.4-n.y,0.));}
 vec3 tom(vec3 c){c*=1.02;return clamp((c*(2.51*c+.03))/(c*(2.43*c+.59)+.14),0.,1.);}
 vec4 fim(vec3 c){c=tom(c);return vec4(mix(c*12.92,1.055*pow(c,vec3(1./2.4))-.055,step(.0031308,c)),1.);}`;
const mat=(vs,fs,extra={})=>new T.ShaderMaterial({glslVersion:T.GLSL3,uniforms:u,vertexShader:`precision highp float;uniform sampler2D A;${RUIDO}${FORMA}${vs}`,fragmentShader:`precision highp float;out vec4 cor;uniform sampler2D A,B;${LUZ}${fs}`,...extra});

/* ---------- a parede ---------- */
const NX=CEL?300:440,NY=CEL?130:190;
const parede=new T.Mesh(new T.PlaneGeometry(1,1,NX,NY),mat(
 `out vec2 st;out vec3 w;void main(){st=uv;float x=xDe(uv.x*2.-1.);w=vec3(x,mix(-.6,topo(x),uv.y),textureLod(A,uv,0.).r);gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`,
 `in vec2 st;in vec3 w;
 vec3 L(float a,float b,float c){return vec3(a,b,c);}
 void main(){vec4 a=texture(A,st),b=texture(B,st);vec2 p=w.xy;
  float g1=texture(grao,p*vec2(.11,.035)).r,g2=texture(grao,p*vec2(.42,.07)+.3).r,g3=texture(grao,vec2(p.x+w.z*.12,p.y-w.z*.62)*.55).g,g4=texture(grao,vec2(p.x+w.z*.12,p.y-w.z*.62)*1.9).b;
  vec3 n;n.xy=b.xy*2.-1.;
  // grão fino também na luz
  float e=.004;vec2 gq=vec2(p.x+w.z*.12,p.y-w.z*.62)*.55;n.xy+=vec2(texture(grao,gq-vec2(e,0)).g-texture(grao,gq+vec2(e,0)).g,texture(grao,gq-vec2(0,e)).g-texture(grao,gq+vec2(0,e)).g)*.9;
  n.xy*=min(1.,.98/max(length(n.xy),.001));n.z=sqrt(max(1.-dot(n.xy,n.xy),.02));n=normalize(n);
  float alto=smoothstep(5.,12.5,p.y+(g1-.5)*5.);
  vec3 ocre=mix(L(.36,.155,.06),L(.46,.25,.135),g2),rosa=mix(L(.39,.18,.12),L(.47,.26,.185),g2),roxo=L(.20,.10,.095);
  vec3 c=mix(rosa,ocre,alto);
  c=mix(c,L(.60,.38,.24),smoothstep(.60,.85,g1)*.5*(1.-a.b));              // manchas claras
  c=mix(c,roxo,smoothstep(.60,.82,texture(grao,p*vec2(.05,.09)+.7).a)*.6*a.g);  // barro arroxeado
  c=mix(c,L(.34,.115,.035),smoothstep(.55,.8,texture(grao,p*vec2(.07,.05)+.2).a)*.55*alto);
  c=mix(c,L(.085,.042,.027),a.b*(.55+.5*g2)*smoothstep(1.1,.45,b.b*.6+g3*.5));                                // faixa escura
  c=mix(c,L(.11,.05,.03),smoothstep(.54,.78,texture(grao,p*vec2(.30,.028)+.55).r)*(.62-.35*a.g)); // escorridos
  float beira=topoD(p);c=mix(c,L(.06,.034,.02),smoothstep(.62,.25,beira+(g3-.5)*.35)*.9);
  c*=.55+.9*g3;c*=.72+.56*g4;c*=mix(1.,smoothstep(.0,.6,b.b),.55);
  vec3 v=mix(L(.010,.016,.004),L(.062,.058,.016),g3*g3*1.4);v=mix(v,L(.10,.055,.02),smoothstep(.42,.7,g1)*.75);v*=.55+.9*g4;
  c=mix(c,v,smoothstep(.35,.6,a.a+(g4-.5)*.45));
  float agua=molhado*(.55+.45*smoothstep(.35,.7,g2));c*=mix(vec3(1.),vec3(.52,.47,.45),agua);
  c=ilumina(c,n,b.b,b.a);
  // água correndo nos sulcos enquanto chove
  float fio=smoothstep(.55,.85,texture(grao,vec2(p.x*1.7,p.y*.06+relogio*.3)).r)*smoothstep(.85,.45,b.b)*(.5+g4);c=mix(c,vec3(.17,.10,.065),fio*molhado*.6*smoothstep(.38,.62,g1)*(1.-smoothstep(.3,.5,a.a)));
  cor=fim(c);}`.replace('void main(){vec4 a','uniform float semente,tempo;in float bordaY;float topoD(vec2 p){return bordaY-p.y;}\n void main(){vec4 a')));
parede.material.vertexShader=parede.material.vertexShader.replace('out vec2 st;','out vec2 st;out float bordaY;').replace('st=uv;float x=xDe(uv.x*2.-1.);','st=uv;float x=xDe(uv.x*2.-1.);bordaY=topo(x);');
parede.frustumCulled=false;cena.add(parede);

/* ---------- mato: tufos que leem a mesma textura ---------- */
{const g=new T.InstancedBufferGeometry(),pos=[],idx=[],ponta=[];
 for(let i=0;i<9;i++){const a=i*2.4,c=Math.cos(a),s=Math.sin(a),l=.45+.25*((i*37%10)/10),o=pos.length/3,h=.55+.45*((i*53%10)/10);
  pos.push(-s*.05,0,c*.05, s*.05,0,-c*.05, c*l*.55-s*.035,h*.62,s*l*.55+c*.035, c*l*.55+s*.035,h*.62,s*l*.55-c*.035, c*l,h*.8,s*l);ponta.push(0,0,.6,.6,1);idx.push(o,o+1,o+2,o+1,o+3,o+2,o+2,o+3,o+4)}
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('ponta',new T.Float32BufferAttribute(ponta,1));g.setIndex(idx);
 const N=CEL?3800:9000,d=new Float32Array(N*4);let s=5;const rnd=()=>(s=Math.imul(s,1664525)+1013904223|0,(s>>>8)/16777216);
 for(let i=0;i<N;i++){const beira=i<N*.16;d.set([.5+(rnd()-.5)*(beira?.94:.86),beira?.998:rnd()**1.5*.58,rnd(),beira?1:0],i*4)}
 g.setAttribute('onde',new T.InstancedBufferAttribute(d,4));g.instanceCount=N;
 const m=new T.Mesh(g,mat(`in vec4 onde;in float ponta;uniform float relogio,molhado;uniform sampler2D B;out vec3 k;out float luz;
  void main(){vec4 a=textureLod(A,onde.xy,0.);vec4 b=textureLod(B,onde.xy,0.);float x=xDe(onde.x*2.-1.),y=mix(-.6,topo(x),onde.y);
   float vai=onde.w>.5?step(.70,n2(vec2(x*.45,77.))+onde.z*.22)*.9:smoothstep(.42,.6,a.a);
   float an=onde.z*6.28,t=(.16+.30*fract(onde.z*17.))*vai;vec3 p=position;p.xz=mat2(cos(an),-sin(an),sin(an),cos(an))*p.xz;
   p*=t;p.x+=sin(relogio*1.7+x*1.3+y)*.07*ponta*(1.+molhado);p.y-=ponta*ponta*.15*t;
   k=mix(vec3(.012,.02,.005),mix(vec3(.055,.064,.017),vec3(.105,.064,.024),step(.66,fract(onde.z*7.))),ponta*.8+.1);luz=mix(b.b,1.,.35)*(.45+.55*b.a);
   gl_Position=projectionMatrix*viewMatrix*vec4(vec3(x,y,a.r-.08)+p,1.);}`,
  `in vec3 k;in float luz;void main(){cor=fim(ilumina(k*1.5*(1.-.35*molhado),normalize(vec3(.1,.8,.5)),luz,luz));}`,{side:T.DoubleSide}));
 m.frustumCulled=false;cena.add(m)}

/* ---------- praia: areia clara, poças e a sombra do pé da falésia ---------- */
const praia=new T.Mesh(new T.PlaneGeometry(150,70).rotateX(-Math.PI/2).translate(0,0,34),mat(
 `out vec3 w;void main(){w=position;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`,
 `in vec3 w;uniform sampler2D ceuT;void main(){float g=texture(grao,w.xz*.045).r,h=texture(grao,w.xz*.35).g,f=texture(grao,w.xz*2.3).b;
  vec3 c=mix(vec3(.20,.165,.115),vec3(.31,.26,.185),h)*(.85+.3*f);c=mix(c,vec3(.27,.135,.08),smoothstep(17.,7.,w.z+(g-.5)*9.)*.75);
  float poca=smoothstep(.44,.36,g+.05*h-molhado*.10)*smoothstep(8.,12.,w.z);c*=mix(1.,.55,max(poca,molhado*.7));
  c=ilumina(c,normalize(vec3((h-.5)*.25,1.,(f-.5)*.2)),smoothstep(3.,14.,w.z)*.6+.4,smoothstep(5.,9.,w.z));
  vec3 v=normalize(w-cameraPosition);float fr=.04+.96*pow(1.-max(-v.y,0.),5.);c=mix(c,mix(vec3(.42,.50,.60),vec3(.33,.35,.37),molhado),poca*clamp(fr*1.6+.12,0.,1.));
  cor=fim(c);}`));cena.add(praia);

/* ---------- pedras escuras (GeoloJS) ---------- */
const pedras=new T.Group();cena.add(pedras);
const pedraM=mat(`in vec3 color;out vec3 w,nn;void main(){w=position;nn=normal;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`,
 `in vec3 w,nn;void main(){float g=texture(grao,(w.xy+w.zz*.7)*.6).g,h=texture(grao,(w.zy+w.xx*.6)*1.7).b;vec3 n=normalize(nn+vec3(g-.5,h-.5,g-h)*2.2);
  vec3 c=mix(vec3(.012,.008,.007),vec3(.075,.045,.034),g*h*1.8);c*=1.-.4*molhado;float s=pow(max(dot(reflect(-sol,n),normalize(cameraPosition-w)),0.),18.);
  cor=fim(ilumina(c,n,.35+.65*smoothstep(-.1,.7,w.y),1.)+vec3(.09)*s*(1.+molhado));}`);
let fio=null,nPed=0;
function pedePedras(){let s=est.semente*7919|0;const a=()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
  const ps=[],N=CEL?130:170;for(let i=0;i<N;i++){const t=.28+a()**2.6*1.75,grupo=Math.floor(a()*7);
    ps.push({id:'p'+i,kind:'boulder',rock:'basalt',x:(grupo-3)*5.4+(a()+a()-1)*4.8,z:7.2+a()**2.1*11,size:[t*1.25,t*.62,t],yaw:a()*6,tilt:(a()-.5)*.35,embed:t*.16,detailCap:t>1.2?'near':'mid'})}
  const pedido={seed:est.semente,lod:'near',pieces:ps},n=++nPed;
  const poe=cells=>{if(n!==nPed)return;for(const m of [...pedras.children]){pedras.remove(m);m.geometry.dispose()}
    for(const c of cells){const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(c.positions,3));g.setAttribute('normal',new T.BufferAttribute(c.normals,3));g.setAttribute('color',new T.BufferAttribute(c.colors,3));g.setIndex(new T.BufferAttribute(c.indices,1));pedras.add(new T.Mesh(g,pedraM))}};
  const aqui=()=>import('./geolojs.min.js').then(m=>poe(m.compile(pedido).cells)).catch(e=>console.error('Pedras:',e));
  try{fio??=new Worker(new URL('./gerador.js',import.meta.url),{type:'module'});
    fio.onmessage=({data})=>data.erro?console.error('Pedras:',data.erro):poe(data.cells);fio.onerror=()=>{fio=null;aqui()};fio.postMessage({n,pedido})}catch{aqui()}}

/* ---------- céu: nuvens assadas uma vez ---------- */
{const alvoC=new T.WebGLRenderTarget(1024,512,{depthBuffer:false,wrapS:T.MirroredRepeatWrapping,minFilter:T.LinearFilter});
 quad.material=new T.ShaderMaterial({glslVersion:T.GLSL3,uniforms:{semente:{value:3}},depthTest:false,vertexShader:VT,fragmentShader:`precision highp float;in vec2 st;out vec4 cor;${RUIDO}
  float fb(vec2 p){float a=0.,k=.5;for(int i=0;i<7;i++){a+=k*n2(p);p=mat2(1.6,1.2,-1.2,1.6)*p+7.;k*=.52;}return a;}
  float nu(vec2 q){vec2 p=vec2(q.x*13.,q.y*12.);p+=.55*vec2(fb(p*1.3),fb(p*1.3+9.));return fb(p)+.15*(1.-q.y*1.6);}
  void main(){float a=nu(st),b=nu(st+vec2(.012,.03)),m=smoothstep(.50,.66,a);float luz=clamp(.62+(a-b)*4.2,0.,1.);
  vec3 az=mix(vec3(.40,.55,.76),vec3(.13,.27,.55),smoothstep(0.,.8,st.y));
  cor=vec4(mix(az,mix(vec3(.36,.40,.46),vec3(.76,.78,.80),luz),m*.96),1.);}`});
 r.setRenderTarget(alvoC);r.render(quad,camO);r.setRenderTarget(null);u.ceuT.value=alvoC.texture;
 const ceu=new T.Mesh(new T.PlaneGeometry(900,300).translate(0,120,-150),mat(`out vec2 st;void main(){st=uv;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}`,
  `in vec2 st;uniform sampler2D ceuT;void main(){vec3 c=texture(ceuT,vec2(st.x*2.6+relogio*.0012,(st.y-.08)*1.5)).rgb;c=mix(c,vec3(dot(c,vec3(.33)))*vec3(.62,.66,.72),molhado*.8);cor=vec4(c,1.);}`,{depthWrite:false}));
 ceu.renderOrder=-1;ceu.frustumCulled=false;cena.add(ceu)}

/* ---------- chuva ---------- */
const NCH=CEL?420:800,chuva=new T.LineSegments(new T.BufferGeometry(),mat(`in vec4 gota;uniform float relogio;out float a;void main(){float y=fract(gota.y-relogio*(1.3+gota.w*.5));
  vec3 p=vec3((gota.x-.5)*44.+y*1.2,y*30.-1.,12.+gota.z*26.);p+=position.x*vec3(.045,1.05,0.);a=position.x;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
 `in float a;void main(){cor=vec4(vec3(.80,.84,.90),.30*molhado*a);}`,{transparent:true,depthWrite:false}));
{const p=new Float32Array(NCH*6),g=new Float32Array(NCH*8);for(let i=0;i<NCH;i++){const v=[Math.random(),Math.random(),Math.random(),Math.random()];p[i*6+3]=1;g.set(v,i*8);g.set(v,i*8+4)}
 chuva.geometry.setAttribute('position',new T.BufferAttribute(p,3));chuva.geometry.setAttribute('gota',new T.BufferAttribute(g,4));chuva.frustumCulled=false;chuva.visible=false;cena.add(chuva)}

/* ---------- câmera ---------- */
const ctl=new OrbitControls(cam,$('c'));Object.assign(ctl,{enableDamping:true,enablePan:false,minAzimuthAngle:-.62,maxAzimuthAngle:.62,minPolarAngle:1.38,maxPolarAngle:1.68,rotateSpeed:.55});
const painel=()=>EXPO?0:$('painel').offsetHeight;
function encaixa(){const L=innerWidth,A=innerHeight,P=painel(),pe=A>L;cam.aspect=L/A;
  const alto=pe?22.5:19.5,d=alto*A/(A-P)/2/Math.tan(cam.fov*Math.PI/360);
  ctl.target.set(0,pe?7.6:7.9,4);ctl.minDistance=d*.32;ctl.maxDistance=d*1.12;cam.position.set(0,ctl.target.y+d*.02,4+d);
  cam.setViewOffset(L,A,0,P/2,L,A);cam.updateProjectionMatrix();ctl.update()}
let mexeu=false;
function tamanho(){r.setSize(innerWidth,innerHeight,false);if(!mexeu)encaixa();else{const P=painel();cam.aspect=innerWidth/innerHeight;cam.setViewOffset(innerWidth,innerHeight,0,P/2,innerWidth,innerHeight);cam.updateProjectionMatrix()}}
let largura=0;addEventListener('resize',()=>{if(innerWidth!==largura){largura=innerWidth;mexeu=false}tamanho()});largura=innerWidth;

/* ---------- segurar: chove e o tempo passa ---------- */
let segura=0,ini=null,chove=false,toque=performance.now(),volta=false,sujo=true,fina=0;
$('c').addEventListener('pointerdown',e=>{toque=performance.now();if(!e.isPrimary){solta();return}ini=[e.clientX,e.clientY];
  segura=setTimeout(()=>{if(!ini)return;chove=true;ctl.enabled=false;volta=est.tempo>=.995;dica('')},260)});
addEventListener('pointermove',e=>{if(ini&&!chove&&Math.hypot(e.clientX-ini[0],e.clientY-ini[1])>8){clearTimeout(segura);ini=null;mexeu=true}});
function solta(){clearTimeout(segura);ini=null;if(chove){chove=false;ctl.enabled=true;gravaHash()}}
addEventListener('pointerup',solta);addEventListener('pointercancel',solta);addEventListener('blur',solta);
$('c').addEventListener('contextmenu',e=>e.preventDefault());
let some=0;function dica(t){clearTimeout(some);const d=$('dica');if(t){d.textContent=t;d.style.opacity=1;some=setTimeout(()=>d.style.opacity=0,6500)}else d.style.opacity=0}
$('tempo').value=est.tempo;
$('tempo').oninput=()=>{est.tempo=+$('tempo').value;sujo=true};$('tempo').onchange=gravaHash;
function outro(){est.semente=1+Math.floor(Math.random()*998);sujo=true;gravaHash();pedePedras()}
$('outra').onclick=outro;
addEventListener('hashchange',()=>{leHash();$('tempo').value=est.tempo;sujo=true;pedePedras()});

/* ---------- quadro ---------- */
const parado=matchMedia('(prefers-reduced-motion:reduce)').matches,med=(a,p)=>[...a].sort((x,y)=>x-y)[Math.min(a.length-1,Math.floor(a.length*p))];
let antes=performance.now(),dts=[],rodadas=0,assou=0;
function quadro(t){requestAnimationFrame(quadro);const ms=t-antes;antes=t;if(document.hidden)return;const dt=Math.min(ms,100)/1000;
  if(!parado)u.relogio.value=(u.relogio.value+dt)%3600;
  const so=EXPO&&t-toque>12000,ch=chove||so&&est.tempo<1;
  if(ch){est.tempo=Math.max(0,Math.min(1,est.tempo+dt*(volta?-.5:so?.04:.12)));if(volta&&est.tempo<=0)volta=false;$('tempo').value=est.tempo;sujo=true}
  else if(so){est.tempo=0;outro()}
  u.molhado.value+=((ch&&!volta?1:0)-u.molhado.value)*Math.min(1,dt*(ch?2.2:.7));chuva.visible=u.molhado.value>.02;
  if(sujo&&t-assou>30){assa(rapido);assou=t;sujo=false;fina=t+140}else if(fina&&t>fina&&!ch){assa(fino);fina=0}
  ctl.update();r.render(cena,cam);
  if(ms<500)dts.push(ms);
  if(dts.length>=90){const a=med(dts,.5),b=med(dts,.95);dts=[];rodadas++;
    if(rodadas>1&&a>30&&escala>.9){escala=Math.max(.9,escala*.8);r.setPixelRatio(escala);tamanho()}
    if(MEDIR){$('medida').hidden=false;$('medida').textContent=`p50 ${a.toFixed(1)} ms  p95 ${b.toFixed(1)} ms\n${r.info.render.calls} chamadas  ${r.info.render.triangles.toLocaleString('pt-BR')} triângulos\npixel ${escala.toFixed(2)}`}}}
$('c').addEventListener('webglcontextlost',e=>{e.preventDefault();setTimeout(()=>location.reload(),1200)});
if(q.has('teste'))window.__fal={est,r,u,cam,ctl,pedras,get pronto(){return !sujo&&!fina&&pedras.children.length>0}};
tamanho();pedePedras();if(flutua)dica(EXPO||CEL?'Segure para a chuva cair':'Segure para a chuva cair. Arraste para girar.');requestAnimationFrame(quadro);
