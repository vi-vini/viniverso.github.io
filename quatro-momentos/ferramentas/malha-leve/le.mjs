import {NodeIO} from '@gltf-transform/core'
import {ALL_EXTENSIONS} from '@gltf-transform/extensions'
import {MeshoptDecoder} from 'meshoptimizer'
import fs from 'fs'
await MeshoptDecoder.ready
export const io=new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({'meshopt.decoder':MeshoptDecoder})
const B='/tmp/c2/quatro-momentos/jogo/hdn/b/'
// devolve malhas em metros do jogo, com cor e oclusão por vértice
export async function le(nome){const d=await io.readBinary(new Uint8Array(fs.readFileSync(B+nome+'.glb')));const ao=fs.readFileSync(B+nome+'.ao'),hl=ao.readUInt32LE(0),hd=JSON.parse(ao.slice(4,4+hl));let off=4+hl;off+=(4-off%4)%4;const fila=hd.map(h=>{const r={...h,off};off+=h.n;return r})
 const o=[];for(const n of d.getRoot().listNodes()){const m=n.getMesh();if(!m)continue;const t=n.getTranslation(),s=n.getScale()[0];for(const p of m.listPrimitives()){const a=p.getAttribute('POSITION'),c=p.getAttribute('COLOR_0'),nn=a.getCount(),pos=new Float64Array(nn*3),q=a.getArray();for(let i=0;i<nn*3;i++)pos[i]=q[i]*s*(a.getNormalized()?1/65535:1)+t[i%3]
  const N=p.getAttribute('NORMAL').getArray(),st=N.length/nn,nor=new Float32Array(nn*3);for(let i=0;i<nn;i++)for(let k=0;k<3;k++)nor[i*3+k]=N[i*st+k]/127
  const e=fila.find(f=>!f.u&&f.n===nn);if(e)e.u=1;o.push({nome,mat:p.getMaterial().getName(),n:nn,passo:s,pos,nor,cor:c?c.getArray().slice():null,ao:e?new Uint8Array(ao.buffer,ao.byteOffset+e.off,nn).slice():null,idx:Uint32Array.from(p.getIndices().getArray())})}}
 return o}
