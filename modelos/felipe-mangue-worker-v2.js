// Worker do slider de semente do mangue do Felipe Camarão: gera as árvores fora da tela, sem travar o tremor nem o giro.
import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js";
import {fazGerador} from "./felipe-mangue-gerador-v2.js";
const G=fazGerador(THREE);
onmessage=e=>{const {id,leve,semente}=e.data;
 try{const r=G.gerarMangue(leve,semente),tr=[];for(const o of Object.values(r))if(o)tr.push(o.pos.buffer,o.nor.buffer,o.col.buffer,o.idx.buffer);postMessage({id,r},tr)}
 catch(err){postMessage({id,erro:String(err)})}};
