// A costa: uma linha em curva. Tudo se mede por s (metros ao longo da falésia) e d (metros do pé da falésia até o mar).
import * as T from 'three';
export const BEIRA=33;                                   // onde a areia encontra o nível do mar
const curva=new T.CatmullRomCurve3([[104,92],[84,66],[60,38],[34,17],[5,4],[-25,-3],[-60,-13],[-100,-30],[-145,-44],[-195,-40],[-240,-14],[-275,24]].map(p=>new T.Vector3(p[0],0,p[1])),false,'centripetal');
export const S=Math.floor(curva.getLength());
const N=S+1,px=new Float32Array(N),pz=new Float32Array(N),nx=new Float32Array(N),nz=new Float32Array(N);
for(let i=0;i<N;i++){const p=curva.getPointAt(i/S);px[i]=p.x;pz[i]=p.z}
for(let i=0;i<N;i++){const a=Math.max(0,i-3),b=Math.min(N-1,i+3),x=px[b]-px[a],z=pz[b]-pz[a],l=Math.hypot(x,z);nx[i]=z/l;nz[i]=-x/l}  // normal para o mar
export function lugar(s,d,alvo=new T.Vector3()){s=Math.min(S-.001,Math.max(0,s));const i=s|0,f=s-i,m=(a)=>a[i]*(1-f)+a[i+1]*f;return alvo.set(m(px)+m(nx)*d,0,m(pz)+m(nz)*d)}
export function normal(s){s=Math.min(S-1,Math.max(0,s))|0;return[nx[s],nz[s]]}

// ruído em JS, para a malha
let semente=5;export const poeSemente=v=>{semente=v};
const h=(x,y)=>{let n=Math.imul(x|0,374761393)+Math.imul(y|0,668265263)+Math.imul(semente,1274126177)|0;n=Math.imul(n^n>>>13,1274126177);return((n^n>>>16)>>>0)/4294967296};
export function n2(x,y=0){const i=Math.floor(x),j=Math.floor(y);let f=x-i,g=y-j;f=f*f*(3-2*f);g=g*g*(3-2*g);return(h(i,j)*(1-f)+h(i+1,j)*f)*(1-g)+(h(i,j+1)*(1-f)+h(i+1,j+1)*f)*g}
export const sorteio=s=>()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const lisa=(a,b,x)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x)};

export const altura=s=>13.6+4.4*(n2(s/38,1)-.5)+2.2*(n2(s/10,2)-.5)+1.7*(lisa(.35,.65,n2(s/4.2,3))-.5)*lisa(.3,.7,n2(s/14,4))+1.0*(n2(s/1.0,5)-.5);
// monte de barro caído no pé: altura dele na parede
export const monte=s=>Math.max(0,13*(n2(s/14,6)-.44)+2.2*(n2(s/2.7,7)-.35))*lisa(.2,.55,n2(s/33,60)+.2);
export function parede(s,y,H){const v=y/H,m=monte(s);
  let o=1.5*Math.pow(1-v,1.7)+3.4*(n2(s/19,8)-.5)+(3.4*(n2(s/6.5+v*.25,9)-.5)+1.7*(n2(s/2.4+v*.6,10)-.5))*(.6+.4*lisa(1,.7,v))+.55*(n2(s/2.3,y/2.6)-.5);
  o-=lisa(.965,1,v)*.35;
  const solto=lisa(-.35,.5,m-y);if(m>y)o+=(m-y)*(.95+.35*(n2(s/3.3,11)-.5))+.4*(n2(s/1.3,y/1.1+40)-.5);
  return[o,solto]}
export const areia=(s,d)=>{const base=d<BEIRA?1.7*Math.pow(1-d/BEIRA,1.25):-(d-BEIRA)*.045;return base+.12*(n2(s/9,d/6+20)-.5)*lisa(60,20,d)};
// largura da faixa de pedras escuras
export const faixa=s=>9+10*n2(s/27,12)+3.5*(n2(s/6,13)-.5);

// textura: distância até a falésia em qualquer ponto do mapa (para mar e espuma)
export function mapaDistancia(){const M=192,x0=-300,z0=-80,t=440,a=new Float32Array(M*M);
  for(let j=0;j<M;j++)for(let i=0;i<M;i++){const x=x0+(i+.5)/M*t,z=z0+(j+.5)/M*t;let m=1e9,k=0;
    for(let q=0;q<N;q+=3){const e=(px[q]-x)**2+(pz[q]-z)**2;if(e<m){m=e;k=q}}
    const lado=(x-px[k])*nx[k]+(z-pz[k])*nz[k];a[j*M+i]=lado>=0?Math.sqrt(m):-1}
  const b=new Uint16Array(M*M);for(let i=0;i<b.length;i++)b[i]=T.DataUtils.toHalfFloat(a[i]);
  const g=new T.DataTexture(b,M,M,T.RedFormat,T.HalfFloatType);g.minFilter=g.magFilter=T.LinearFilter;g.needsUpdate=true;return{textura:g,x0,z0,t}}
