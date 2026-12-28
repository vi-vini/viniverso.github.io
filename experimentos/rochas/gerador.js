// Gera a rocha fora da linha principal, para a imagem não travar.
import {compile} from './geolojs.min.js';
self.onmessage=({data})=>{
  try{
    const r=compile(data.pedido);
    const cells=r.cells.map(c=>({material:c.material,positions:c.positions,normals:c.normals,colors:c.colors,indices:c.indices}));
    self.postMessage({n:data.n,cells},cells.flatMap(c=>[c.positions.buffer,c.normals.buffer,c.colors.buffer,c.indices.buffer]));
  }catch(e){self.postMessage({n:data.n,erro:e.message})}
};
