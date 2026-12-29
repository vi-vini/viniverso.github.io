// Pele da falésia: uma textura de 48 m × a altura toda, que se repete ao longo da costa. Calculada UMA vez na placa, ao abrir.
import * as T from 'three';
const RUIDO=`
float h(vec2 p,float per,float k){p.x=mod(p.x,per);vec3 q=fract(vec3(p.xyx+k*7.31)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
// N(células na volta inteira, posição vertical já escalada)
float N(float u,float c,float y,float k){vec2 x=vec2(u*c,y),i=floor(x),f=fract(x);f=f*f*f*(f*(f*6.-15.)+10.);
 return mix(mix(h(i,c,k),h(i+vec2(1,0),c,k),f.x),mix(h(i+vec2(0,1),c,k),h(i+vec2(1,1),c,k),f.x),f.y);}
float C(float n){return 1.-abs(2.*n-1.);}
float V(float n){return 1.-pow(C(n),2.6);}                    // sulco: vale estreito entre colunas largas
`;
const VT='out vec2 st;void main(){st=uv;gl_Position=vec4(position.xy,0.,1.);}';
export function assaPele(r,larg=2048){
  const alt=larg/2,quad=new T.Mesh(new T.PlaneGeometry(2,2)),cam=new T.OrthographicCamera(-1,1,1,-1,0,1);quad.frustumCulled=false;
  const alvo=(tipo,mip)=>{const a=new T.WebGLRenderTarget(larg,alt,{type:tipo,depthBuffer:false,wrapS:T.RepeatWrapping,magFilter:T.LinearFilter,minFilter:mip?T.LinearMipmapLinearFilter:T.LinearFilter,generateMipmaps:mip});a.texture.anisotropy=mip?Math.min(8,r.capabilities.getMaxAnisotropy()):1;return a};
  const passa=(a,fs,u={})=>{quad.material=new T.ShaderMaterial({glslVersion:T.GLSL3,uniforms:u,depthTest:false,depthWrite:false,vertexShader:VT,fragmentShader:`precision highp float;in vec2 st;out vec4 cor;${RUIDO}${fs}`});r.setRenderTarget(a);r.render(quad,cam);r.setRenderTarget(null);quad.material.dispose()};
  const forma=alvo(T.HalfFloatType,false),cor=alvo(T.UnsignedByteType,true),nor=alvo(T.UnsignedByteType,true);
  // relevo fino (metros), cortina, branco escorrido, buracos
  passa(forma,`void main(){float y=st.y*14.,u=st.x+(N(st.x,30.,y*.16,1.)-.5)*.009+(N(st.x,110.,y*.9,2.)-.5)*.0034+(N(st.x,420.,y*3.,19.)-.5)*.0016;
   float f1=V(N(u,38.,y*.13,3.)),f2=V(N(u,104.,y*.34,4.)),f3=V(N(u,270.,y*.9,5.));
   float m=smoothstep(.25,.65,N(u,16.,y*.22,6.));                       // onde os sulcos aparecem
   float t1=N(u,150.,y*2.1,7.),t2=N(u,400.,y*6.,8.),t3=N(u,950.,y*17.,9.);
   // a cortina ocre desce do topo; cada sulco termina numa altura
   float borda=.47+.50*(N(u,7.,0.5,10.)-.5)+.24*(N(u,34.,.5,11.)-.5)+.20*(N(u,120.,.5,12.)-.5)+.11*(N(u,280.,.5,13.)-.5)+.05*(t1-.5);
   float K=smoothstep(borda-.012,borda+.03,st.y);
   float P=smoothstep(.50,.72,N(u,150.,y*.34,14.)*.5+N(u,330.,y*.8,15.)*.5)*smoothstep(.36,.66,N(u,11.,y*.12,16.));  // escorridos claros
   float furo=smoothstep(.62,.95,N(u,210.,y*2.2,17.)*.7+t2*.3)*smoothstep(.45,.7,N(u,20.,y*.3,18.));
   float z=(f1*.24*smoothstep(.35,.7,N(u,23.,y*.35,20.))+f2*.17*smoothstep(.3,.65,N(u,31.,y*.5,21.))+f3*.085)*(.45+.55*m)+(t1-.5)*.17+(t2-.5)*.11+(t3-.5)*.045+K*.12*(.4+t1)-furo*.05;
   cor=vec4(z,K,P,furo);}`);
  const u={F:{value:forma.texture},px:{value:new T.Vector2(1/larg,1/alt)}};
  passa(cor,`uniform sampler2D F;uniform vec2 px;
   vec3 q(int r,int g,int b){return vec3(r,g,b)/255.;}
   void main(){vec4 f=texture(F,st);float y=st.y*14.,z=f.x,media=0.,perto=0.;
    for(int i=0;i<20;i++){float a=float(i)*2.4,R=2.+34.*float(i)/19.;float v=texture(F,st+vec2(cos(a),sin(a)*1.0)*R*px).x;media+=v;if(i<8)perto+=v;}
    float fundo=clamp((media/20.-z)*5.,-1.,1.),fio=clamp((perto/8.-z)*9.,-1.,1.);
    float g=N(st.x,9.,y*.12,30.),g2=N(st.x,40.,y*.5,31.),g3=N(st.x,220.,y*.2,32.),g4=N(st.x,500.,y*8.,33.);
    // alto: ocre, castanho e amarelo
    vec3 a=mix(q(218,172,124),q(184,132,90),g3);a=mix(a,q(228,186,118),smoothstep(.58,.82,N(st.x,14.,y*.3,34.))*.5);a=mix(a,q(196,130,92),smoothstep(.5,.85,g)*.6);
    a=mix(a,q(248,230,206),f.z*.9*smoothstep(1.,.8,st.y));
    // baixo: rosado, creme e branco escorrido, manchas arroxeadas
    vec3 b=mix(q(240,206,186),q(224,178,158),g2);b=mix(b,q(250,238,222),smoothstep(.42,.70,N(st.x,95.,y*.16,35.)*.6+g3*.4)*.85);
    b=mix(b,q(192,148,140),smoothstep(.55,.8,N(st.x,18.,y*.35,36.))*.55);b=mix(b,q(204,140,96),smoothstep(.66,.86,N(st.x,26.,y*.22,37.))*.45);
    vec3 c=mix(b,a,f.y);
    c=mix(c,q(112,72,46),f.y*smoothstep(.09,.0,st.y-(.40+.5*(N(st.x,7.,.5,10.)-.5)))*.25);
    c=mix(c,q(104,68,44),smoothstep(.62,.86,N(st.x,170.,y*.3,38.))*.24);   // fios escuros de água velha
    vec3 som=1.-(.44*max(fundo,0.)+.36*max(fio,0.))*vec3(.82,1.,1.12);c*=max(som,vec3(.42,.34,.30));c*=1.+.10*max(-fundo,0.)+.14*max(-fio,0.);
    c*=1.-.22*f.w;c*=.80+.22*g4+.18*N(st.x,900.,y*15.,39.);
    c=mix(c,q(92,58,36),smoothstep(.955,.985,st.y+(g3-.5)*.03)*.8);          // solo escuro na crista
    c*=.92+.20*(N(st.x,6.,y*.25,41.)-.3);c=mix(c,mix(q(252,232,212),q(232,200,160),f.y),.20);
    cor=vec4(clamp(c,0.,1.),1.);}`,u);
  passa(nor,`uniform sampler2D F;uniform vec2 px;void main(){float l=texture(F,st-vec2(px.x,0)).x,r=texture(F,st+vec2(px.x,0)).x,b=texture(F,st-vec2(0,px.y)).x,t=texture(F,st+vec2(0,px.y)).x;
    vec3 n=normalize(vec3((l-r)/(2.*48.*px.x),(b-t)/(2.*14.*px.y),0.72));cor=vec4(n*.5+.5,1.);}`,u);
  forma.dispose();
  // céu, com nuvens de verão; também uma vez só
  const ceu=new T.WebGLRenderTarget(1536,512,{depthBuffer:false,wrapS:T.RepeatWrapping,minFilter:T.LinearFilter});
  passa(ceu,`float fb(vec2 p,float c,float k){float a=0.,m=.5;for(int i=0;i<7;i++){a+=m*N(p.x,c,p.y,k+float(i));c*=2.;p.y=p.y*2.+3.;m*=.53;}return a;}
   float nu(vec2 q){float w=fb(vec2(q.x,q.y*9.),12.,60.)-.5;return fb(vec2(q.x+w*.03,q.y*9.+w*1.3),13.,40.);}
   void main(){float a=nu(st),b=nu(st+vec2(-.006,.028)),teto=.545+.10*st.y+.05*smoothstep(.10,.0,st.y),m=smoothstep(teto,teto+.10,a),luz=clamp(.70+(a-b)*3.4,0.,1.);
    vec3 az=mix(vec3(.74,.86,.92),vec3(.44,.67,.87),smoothstep(0.,.22,st.y));az=mix(az,vec3(.17,.40,.70),smoothstep(.15,1.,st.y));
    vec3 c=mix(az,mix(vec3(.66,.71,.77),vec3(1.,.995,.98),luz),m*.95);c=mix(c,vec3(.80,.88,.92),smoothstep(.07,.0,st.y)*.8);cor=vec4(c,1.);}`);
  quad.geometry.dispose();
  return{alvos:[cor,nor,ceu],cor:cor.texture,normal:nor.texture,ceu:ceu.texture}}

// grão repetido, para areia, pedra e espuma
export function grao(){const N=256,d=new Uint8Array(N*N*4);let s=77;const rnd=()=>(s=Math.imul(s,1664525)+1013904223|0,(s>>>8)/16777216);
 const canal=(k,oit)=>{const a=new Float32Array(N*N);let amp=1;for(const f of oit){const g=Array.from({length:f*f},rnd);
   for(let y=0;y<N;y++)for(let x=0;x<N;x++){const u=x/N*f,v=y/N*f,i=u|0,j=v|0;let p=u-i,o=v-j;p=p*p*(3-2*p);o=o*o*(3-2*o);const G=(a,b)=>g[(b%f)*f+a%f];
     a[y*N+x]+=amp*((G(i,j)*(1-p)+G(i+1,j)*p)*(1-o)+(G(i,j+1)*(1-p)+G(i+1,j+1)*p)*o)}amp*=.62}
   let m=1e9,M=-1e9;for(const v of a){m=Math.min(m,v);M=Math.max(M,v)}for(let i=0;i<N*N;i++)d[i*4+k]=(a[i]-m)/(M-m)*255};
 canal(0,[4,8,16,32,64]);canal(1,[16,32,64,128]);canal(2,[32,64,128]);canal(3,[8,16,32]);
 const t=new T.DataTexture(d,N,N);t.wrapS=t.wrapT=T.RepeatWrapping;t.minFilter=T.LinearMipmapLinearFilter;t.magFilter=T.LinearFilter;t.generateMipmaps=true;t.anisotropy=4;t.needsUpdate=true;return t}
