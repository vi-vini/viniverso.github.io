// Refaz a versão leve da cena 2 a partir das malhas originais (jogo/hdn/b), com orçamento por figura.
import {io,le} from './le.mjs';import {pecas} from './comum.mjs';import fs from 'fs'
import {MeshoptSimplifier as S,MeshoptEncoder} from 'meshoptimizer'
import {EXTMeshoptCompression,KHRMeshQuantization} from '@gltf-transform/extensions';import {quantize,prune} from '@gltf-transform/functions'
await S.ready;await MeshoptEncoder.ready;io.registerDependencies({'meshopt.encoder':MeshoptEncoder})
const FIG=+(process.argv[2]||16000),BOTE=+(process.argv[3]||30000),OUT=process.argv[4]
const saida={}// mat -> [{pos,nor,cor,ao,idx,nl}]
const add=(mat,x)=>(saida[mat]??=[]).push(x);let rel=[]
function junta(m,nor,q){ // solda por posição: média de normal, cor e luz
 const r=pecas(m.pos,m.idx,q),k=r.k,P=new Float32Array(k*3),N=new Float32Array(k*3),C=new Float32Array(k*3),A=new Float32Array(k),w=new Float32Array(k);
 for(let i=0;i<m.n;i++){const v=r.id[i];w[v]++;for(let d=0;d<3;d++){P[v*3+d]=m.pos[i*3+d];N[v*3+d]+=nor[i*3+d];C[v*3+d]+=m.cor?m.cor[i*4+d]/255:0}A[v]+=m.ao?m.ao[i]/255:1}
 for(let v=0;v<k;v++){const l=Math.hypot(N[v*3],N[v*3+1],N[v*3+2])||1;for(let d=0;d<3;d++){N[v*3+d]/=l;C[v*3+d]/=w[v]}A[v]/=w[v]}
 return{r,P,N,C,A}}
for(const [f,nl] of [['g0_0',0],['g0_1',0],['g0_2',0],['g1_0',1],['g2_0',2]])for(const m of await le(f)){
 const J=junta(m,m.nor,m.passo<1e-3?.0004:m.passo);const {P,N,C,A,r}=J;
 const o=new Float32Array(P);// origem local para precisão
 for(const e of r.l){const t=e.tri.length;let ix=new Uint32Array(t*3),h=0;for(const i of e.tri){const a=r.id[m.idx[i]],b=r.id[m.idx[i+1]],c=r.id[m.idx[i+2]];if(a===b||b===c||a===c)continue;ix[h++]=a;ix[h++]=b;ix[h++]=c}ix=ix.slice(0,h);if(!h)continue
  const alt=Math.max(e.b[0]-e.a[0],e.b[1]-e.a[1],e.b[2]-e.a[2]);
  if(alt>30)continue // navio solto: a frota já usa a cópia da baía
  const mapa=new Map(),lv=[];for(let i=0;i<h;i++){let v=mapa.get(ix[i]);if(v===undefined){mapa.set(ix[i],v=lv.length);lv.push(ix[i])}ix[i]=v}
  const n=lv.length,p=new Float32Array(n*3),at=new Float32Array(n*7);for(let i=0;i<n;i++){const v=lv[i];for(let d=0;d<3;d++){p[i*3+d]=P[v*3+d]-e.a[d];at[i*7+d]=N[v*3+d];at[i*7+3+d]=C[v*3+d]}at[i*7+6]=A[v]}
  const teto=alt>1.1?(nl===1?BOTE:nl===2?FIG*3:FIG):alt>.45?6000:alt>.15?2500:300,alvo=Math.min(h/3,teto)
  let [res,err]=h/3>alvo?S.simplifyWithAttributes(ix,p,3,at,7,[.25,.25,.25,.5,.5,.5,.15],null,alvo*3,.05,[]):[ix,0]
  if(res.length/3>alvo*1.01||err*alt>.03){ // malha com dobras que travam a redução: tira faces repetidas e passa antes por uma grade fina
   const vis=new Set(),lim=[];for(let i=0;i<h;i+=3){const s=[ix[i],ix[i+1],ix[i+2]].sort((a,b)=>a-b),c=s[0]+'_'+s[1]+'_'+s[2];if(vis.has(c))continue;vis.add(c);lim.push(ix[i],ix[i+1],ix[i+2])}
   const lx=new Uint32Array(lim);let [a,e1]=S.simplifyWithAttributes(lx,p,3,at,7,[.25,.25,.25,.5,.5,.5,.15],null,alvo*3,.05,['Permissive']);
   console.log('dobras',f,t,'únicas',lx.length/3,'permissivo',a.length/3,(e1*alt*1000).toFixed(1)+'mm');
   if(a.length/3>alvo*1.01||e1*alt>.03){const [g,e2]=S.simplifySloppy(lx,p,3,null,Math.min(lx.length,360000),.02);const [b,e3]=S.simplifyWithAttributes(g,p,3,at,7,[.25,.25,.25,.5,.5,.5,.15],null,alvo*3,.05,['Permissive']);console.log('  grade',g.length/3,(e2*alt*1000).toFixed(1),'→',b.length/3,(e3*alt*1000).toFixed(1)+'mm');if(e3<e1){a=b;e1=e3}}
   if(e1<err){res=a;err=e1}}
  let [rm,nu]=S.compactMesh(res);const PP=new Float32Array(nu*3),NN=new Int8Array(nu*4),CC=new Uint8Array(nu*4),AA=new Uint8Array(nu);
  for(let i=0;i<n;i++){const v=rm[i];if(v===0xffffffff)continue;for(let d=0;d<3;d++){PP[v*3+d]=p[i*3+d]+e.a[d];NN[v*4+d]=Math.round(at[i*7+d]*127);CC[v*4+d]=Math.round(Math.min(1,at[i*7+3+d])*255)}CC[v*4+3]=255;AA[v]=Math.round(at[i*7+6]*255)}
  if(t>1000)rel.push([f,t,'→',res.length/3,'erro',(err*alt*1000).toFixed(1)+'mm',e.a.map(v=>v.toFixed(1)).join(' ')].join(' '))
  add(m.cor?'tudo-atlas':m.mat,{P:PP,N:NN,C:m.cor?CC:null,A:AA,ix:res,nl})}}
console.log(rel.join('\n'))
// base: tudo o que não é figura continua como estava
const d=await io.readBinary(new Uint8Array(fs.readFileSync('/tmp/c2/quatro-momentos/jogo/cena-b.glb.wasm'))),buf=d.getRoot().listBuffers()[0]
const aob=fs.readFileSync('/tmp/c2/quatro-momentos/jogo/cena-b.ao.wasm'),hl=aob.readUInt32LE(0),hd=JSON.parse(aob.slice(4,4+hl));let off=4+hl;off+=(4-off%4)%4;const aoV={};for(const h of hd){aoV[h.mat]=aob.subarray(off,off+h.n);off+=h.n}
const nAO=[],nNL=[]
for(const m of d.getRoot().listMeshes())for(const p of m.listPrimitives()){const nm=p.getMaterial().getName();if(!saida[nm]&&nm!=='tudo-atlas'){if(aoV[nm])nAO.push([nm,Buffer.from(aoV[nm])]);continue}
 if(nm==='tudo-atlas'){const pos=p.getAttribute('POSITION').getArray(),nor=p.getAttribute('NORMAL'),c=p.getAttribute('COLOR_0').getArray(),ix=p.getIndices().getArray();
  for(const e of pecas(pos,ix,.001).l){const x=(e.a[0]+e.b[0])/2,z=(e.a[2]+e.b[2])/2;if(x<200||e.tri.length<=6)continue // sai o que foi refeito e os farrapos
   const mp=new Map(),lv=[],ii=[];for(const t of e.tri)for(let j=0;j<3;j++){const o=ix[t+j];let v=mp.get(o);if(v===undefined){mp.set(o,v=lv.length);lv.push(o)}ii.push(v)}
   const q=[0,0,0],P=new Float32Array(lv.length*3),N=new Int8Array(lv.length*4),C=new Uint8Array(lv.length*4),A=new Uint8Array(lv.length);lv.forEach((o,i)=>{nor.getElement(o,q);for(let k=0;k<3;k++){P[i*3+k]=pos[o*3+k];N[i*4+k]=Math.round(q[k]*127)}C.set(c.subarray(o*4,o*4+4),i*4);A[i]=aoV[nm][o]});saida[nm].push({P,N,C,A,ix:new Uint32Array(ii),nl:255})}}
 const l=saida[nm],tv=l.reduce((s,x)=>s+x.A.length,0),ti=l.reduce((s,x)=>s+x.ix.length,0),P=new Float32Array(tv*3),N=new Float32Array(tv*3),C=l[0].C?new Uint8Array(tv*4):null,A=new Uint8Array(tv),L=new Uint8Array(tv),I=new Uint32Array(ti);let v=0,i=0;
 for(const x of l){P.set(x.P,v*3);if(C)C.set(x.C,v*4);A.set(x.A,v);L.fill(x.nl,v,v+x.A.length);for(let k=0;k<x.A.length;k++)for(let q=0;q<3;q++)N[(v+k)*3+q]=x.N[k*4+q]/127;for(const y of x.ix)I[i++]=y+v;v+=x.A.length}
 const [rm,nu]=MeshoptEncoder.reorderMesh(I,true,true);const mv=(s,k)=>{const o=new s.constructor(nu*k);for(let a=0;a<tv;a++)if(rm[a]!==0xffffffff)for(let b=0;b<k;b++)o[rm[a]*k+b]=s[a*k+b];return o}
 const acc=(arr,t,n)=>d.createAccessor().setArray(arr).setType(t).setNormalized(!!n).setBuffer(buf);p.setAttribute('POSITION',acc(mv(P,3),'VEC3')).setAttribute('NORMAL',acc(mv(N,3),'VEC3')).setIndices(acc(I,'SCALAR'));if(C)p.setAttribute('COLOR_0',acc(mv(C,4),'VEC4',true))
 nAO.push([nm,Buffer.from(mv(A,1))]);nNL.push([nm,Buffer.from(mv(L,1))]);console.log(nm,'tri',ti/3,'verts',nu)}
await d.transform(prune());for(const e of d.getRoot().listExtensionsUsed())console.log('ext',e.extensionName)
// posição em 32 bits como antes; normal em 8 bits
await d.transform(quantize({pattern:/^NORMAL$/,quantizeNormal:8}))
d.createExtension(EXTMeshoptCompression).setRequired(true).setEncoderOptions({method:EXTMeshoptCompression.EncoderMethod.FILTER})
fs.writeFileSync(OUT+'/cena-b.glb.wasm',await io.writeBinary(d))
const grava=(f,l)=>{let h=Buffer.from(JSON.stringify(l.map(([mat,b])=>({mat,n:b.length}))));const a=Buffer.alloc(4);a.writeUInt32LE(h.length);const pad=Buffer.alloc((4-(4+h.length)%4)%4);fs.writeFileSync(f,Buffer.concat([a,h,pad,...l.map(x=>x[1])]))}
grava(OUT+'/cena-b.ao.wasm',nAO);grava(OUT+'/cena-b.nl.wasm',nNL)
