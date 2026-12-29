// Moitas, árvores baixas, capim e coqueiros: cartões de folha instanciados, com normal redonda.
import * as T from 'three';
import {sorteio} from './costa.js';
function tela(w,h,f){const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t}
export const texturas=()=>{const a=sorteio(9);return{
 folha:tela(256,256,(g,w)=>{for(let i=0;i<620;i++){const r=Math.sqrt(a())*114*(.62+.38*Math.sin(a()*6)),q=0,t=a()*6.28,x=w/2+Math.cos(t)*r,y=w/2+Math.sin(t)*r,l=5+a()*6.5;g.save();g.translate(x,y);g.rotate(a()*6.28);const k=.40+.60*i/620;
   g.fillStyle=`rgb(${(104+a()*52)*k|0},${(118+a()*36)*k|0},${(58+a()*30)*k|0})`;g.beginPath();g.ellipse(0,0,l,l*.42,0,0,7);g.fill();g.restore()}}),
 capim:tela(128,128,(g,w)=>{for(let i=0;i<46;i++){const x=w/2+(a()-.5)*46,k=.55+.45*a();g.strokeStyle=`rgb(${(150+a()*50)*k|0},${(152+a()*30)*k|0},${66*k|0})`;g.lineWidth=2+a()*2.4;g.beginPath();g.moveTo(x,w);g.quadraticCurveTo(x+(a()-.5)*20,w*.5,x+(a()-.5)*110,w*(.04+a()*.4));g.stroke()}}),
 palma:tela(512,160,(g,w,h)=>{for(let i=0;i<120;i++){const u=i/120,x=u*w*.97,l=h*.48*Math.sin(Math.PI*Math.min(1,u*.86+.13))**.7;for(const s of[-1,1]){const k=.55+.45*a();g.strokeStyle=`rgb(${(112+a()*40)*k|0},${(138+a()*30)*k|0},${58*k|0})`;g.lineWidth=3.2;g.beginPath();g.moveTo(x,h/2);g.lineTo(x+18+a()*16,h/2+s*l*(.86+a()*.14));g.stroke()}}
   g.strokeStyle='#8f8a4a';g.lineWidth=6;g.beginPath();g.moveTo(0,h/2);g.lineTo(w*.97,h/2);g.stroke()})}};
const junta=l=>{const g=new T.BufferGeometry(),p=[],n=[],u=[],i=[],c=[];for(const q of l){const o=p.length/3;p.push(...q.p);n.push(...q.n);u.push(...q.u);c.push(...q.c);for(const k of q.i)i.push(k+o)}
 g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('normal',new T.Float32BufferAttribute(n,3));g.setAttribute('uv',new T.Float32BufferAttribute(u,2));g.setAttribute('color',new T.Float32BufferAttribute(c,3));g.setIndex(i);return g};
// moita: cartões espalhados numa meia esfera; por dentro e por baixo é escuro
export function moita(n,seed){const a=sorteio(seed),l=[];for(let k=0;k<n;k++){const t=a()*6.28,e=Math.acos(1-a()*1.08),R=.50+.42*a(),d=new T.Vector3(Math.sin(e)*Math.cos(t),Math.cos(e),Math.sin(e)*Math.sin(t)),c=d.clone().multiplyScalar(R);c.y=c.y*.85+.12;
  const q=new T.Quaternion().setFromUnitVectors(new T.Vector3(0,0,1),d.clone().add(new T.Vector3(a()-.5,a()-.5,a()-.5).multiplyScalar(1.1)).normalize()),z=.34+.30*a(),P=[],Nn=[],C=[];
  for(const[x,y]of[[-1,-1],[1,-1],[1,1],[-1,1]]){const v=new T.Vector3(x*z,y*z,0).applyQuaternion(q).add(c);P.push(v.x,v.y,v.z);const m=v.clone();m.y+=.25;m.normalize();Nn.push(m.x,m.y,m.z);const s=Math.min(1.1,Math.max(.16,.12+.78*v.y+.35*(v.length()-.55)));C.push(s,s,s)}
  l.push({p:P,n:Nn,u:[0,0,1,0,1,1,0,1],c:C,i:[0,1,2,0,2,3]})}return junta(l)}
export function capim(){const l=[];for(let k=0;k<3;k++){const c=Math.cos(k*1.05),s=Math.sin(k*1.05);l.push({p:[-c*.5,0,-s*.5,c*.5,0,s*.5,c*.6,.8,s*.6,-c*.6,.8,-s*.6],n:[0,1,.3,0,1,.3,0,1,.3,0,1,.3],u:[0,0,1,0,1,1,0,1],c:[.5,.5,.5,.5,.5,.5,1.1,1.1,1.1,1.1,1.1,1.1],i:[0,1,2,0,2,3]})}return junta(l)}
// coqueiro com 8 m: devolve tronco e copa
export function coqueiro(seed){const a=sorteio(seed),torce=(a()-.5)*1.8,topo=y=>[torce*(y/8)**2,(a(),0)],tr={p:[],n:[],u:[],c:[],i:[]};
 for(let j=0;j<=7;j++){const y=j/7*8,[ox]=topo(y),R=.17-.075*j/7+(j===0?.07:0);for(let k=0;k<6;k++){const t=k/6*6.283;tr.p.push(ox+Math.cos(t)*R,y,Math.sin(t)*R);tr.n.push(Math.cos(t),0,Math.sin(t));tr.u.push(0,0);tr.c.push(.42,.36,.30);if(j<7){const o=j*6+k,p=j*6+(k+1)%6;tr.i.push(o,o+6,p,p,o+6,p+6)}}}
 const fr=[];const cx=torce;for(let k=0;k<22;k++){const t=k*2.4+a()*.5,sobe=1.0-1.35*(k/22)+a()*.25,L=2.6+a()*1.1,q={p:[],n:[],u:[],c:[],i:[]};for(let j=0;j<=5;j++){const u=j/5,r=L*u*Math.cos(sobe*.6)*(1-.12*u),y=8+L*(sobe*u-(.75+.35*(1-sobe))*u*u)*.8,w=.52,dx=Math.cos(t),dz=Math.sin(t);
   for(const s of[-1,1]){q.p.push(cx+dx*r-dz*w*s,y-.10*(s?1:0)-Math.abs(s)*.12*u,dz*r+dx*w*s);q.n.push(dx*.35-dz*s*.25,.85,dz*.35+dx*s*.25);q.u.push(u,s*.5+.5);const b=.62+.5*sobe*.5+.15*u;q.c.push(b,b,b)}if(j<5){const o=j*2;q.i.push(o,o+2,o+1,o+1,o+2,o+3)}}fr.push(q)}
 return[junta([tr]),junta(fr)]}
