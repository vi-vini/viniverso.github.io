// Gerador do manguezal em volta do Felipe Camarão, para o slider de semente do visualizador (roda num Worker).
// O núcleo é o mesmo de manguezal/index.html (bloco NUCLEO), com a lama plana em y=0; a escolha e o corte das árvores
// são os mesmos do GLB que abre a página (semente 0 = o GLB). Unidades em metros, no espaço do GLB da figura.
export function fazGerador(THREE){
// NUCLEO-START
// ---------- utilidades ----------
function rng32(a){return function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const ad=(a,b)=>Math.atan2(Math.sin(a-b),Math.cos(a-b));
const rnd2=(R,a,b)=>a+(b-a)*R();
const clamp=(x,a,b)=>x<a?a:x>b?b:x;
const smooth=(a,b,x)=>{const t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t)};
// relevo do mangue: lama quase plana, com ondulações rasas e dois canais (gamboas) que serpenteiam.
// A mesma conta roda no JS (árvore, câmera, água, bichos) e no shader (chão, água e casca).
const ONDAS=[[4.0,9.2,0.05,0.7,0],[1.2,17,0.08,4.1,0],[5.1,31,0.12,2.9,0],[0.8,63,0.2,1.7,1],[3.3,121,0.32,5.2,1],[2.4,251,0.5,0.4,1]];
// canal: [centro, A1, f1, fase1, A2, f2, fase2, meia-largura, fundura, eixo (0: corre ao longo de x; 1: ao longo de z)]
const CANAIS=[[24,7,0.027,0.6,3,0.071,2.1,6.5,1.5,0],[-42,9,0.019,1.3,4,0.057,0.4,5.0,1.25,1]];
function canal(x,z){let h=0;for(const [c,a1,f1,p1,a2,f2,p2,w,d,e] of CANAIS){const u=e?z:x, v=e?x:z, m=c+a1*Math.sin(u*f1+p1)+a2*Math.sin(u*f2+p2), q=(v-m)/w; h-=d*Math.exp(-q*q)}return h}
function terraBruta(x,z){const m=0.3+0.7*smooth(30,150,Math.hypot(x,z));let h=0;for(const [a,l,A,f,lg] of ONDAS)h+=A*(lg?m:1)*Math.sin((x*Math.cos(a)+z*Math.sin(a))*(6.283185307/l)+f);return h+canal(x,z)}
const TERRA0=terraBruta(0,0);
const terra=(x,z)=>0;
const GLSL_TERRA='float terra(vec2 p){float m=0.3+0.7*smoothstep(30.0,150.0,length(p));float h=0.0;'
  +ONDAS.map(([a,l,A,f,lg])=>`h+=${A.toFixed(4)}${lg?'*m':''}*sin(dot(p,vec2(${Math.cos(a).toFixed(7)},${Math.sin(a).toFixed(7)}))*${(6.283185307/l).toFixed(7)}+${f.toFixed(4)});`).join('')
  +CANAIS.map(([c,a1,f1,p1,a2,f2,p2,w,d,e])=>{const u=e?'p.y':'p.x', v=e?'p.x':'p.y';
    return `{float m_=${c.toFixed(3)}+${a1.toFixed(3)}*sin(${u}*${f1.toFixed(5)}+${p1.toFixed(3)})+${a2.toFixed(3)}*sin(${u}*${f2.toFixed(5)}+${p2.toFixed(3)});float q_=(${v}-m_)/${w.toFixed(3)};h-=${d.toFixed(3)}*exp(-q_*q_);}`}).join('')
  +'return h-('+TERRA0.toFixed(7)+');}';


// ruído de valor que se repete (para texturas sem emenda)
function ruido(seed){
  const R=rng32(seed), T=new Float32Array(65536); for(let i=0;i<65536;i++)T[i]=R();
  const n=(x,y,per,perY)=>{
    const py=perY||per;
    const xi=Math.floor(x), yi=Math.floor(y); let fx=x-xi, fy=y-yi;
    fx=fx*fx*(3-2*fx); fy=fy*fy*(3-2*fy);
    const a=((xi%per)+per)%per, b=(a+1)%per, c=((yi%py)+py)%py, d=(c+1)%py;
    const v00=T[(c&255)*256+(a&255)], v10=T[(c&255)*256+(b&255)], v01=T[(d&255)*256+(a&255)], v11=T[(d&255)*256+(b&255)];
    return v00+(v10-v00)*fx+(v01-v00)*fy+(v00-v10-v01+v11)*fx*fy;
  };
  n.fbm=(x,y,per,oct,g=0.5,perY)=>{let s=0,a=1,t=0,f=1;for(let o=0;o<oct;o++){s+=a*n(x*f,y*f,per*f,(perY||per)*f);t+=a;a*=g;f*=2}return s/t};
  return n;
}
// mapa normal a partir de um mapa de altura (com emenda)
function normalDeAltura(h,W,H,forca){
  const out=new Uint8Array(W*H*4);
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){
    const xl=(x+W-1)%W, xr=(x+1)%W, yu=(y+H-1)%H, yd=(y+1)%H;
    const dx=(h[y*W+xr]-h[y*W+xl])*forca, dy=(h[yd*W+x]-h[yu*W+x])*forca;
    const l=Math.hypot(dx,dy,1), o=(y*W+x)*4;
    out[o]=(-dx/l*0.5+0.5)*255; out[o+1]=(dy/l*0.5+0.5)*255; out[o+2]=(1/l*0.5+0.5)*255; out[o+3]=255;
  }
  return out;
}
// cadeia de mipmaps feita à mão (mantém a cobertura das folhas recortadas)
function mips(rgba,W,H,alfa){
  const lv=[{data:rgba,width:W,height:H}]; let d=rgba,w=W,h=H,k=0;
  while(w>1||h>1){
    const w2=Math.max(1,w>>1), h2=Math.max(1,h>>1), o=new Uint8Array(w2*h2*4); k++;
    for(let y=0;y<h2;y++)for(let x=0;x<w2;x++)for(let c=0;c<4;c++){
      const x0=Math.min(w-1,x*2), x1=Math.min(w-1,x*2+1), y0=Math.min(h-1,y*2), y1=Math.min(h-1,y*2+1);
      let v=(d[(y0*w+x0)*4+c]+d[(y0*w+x1)*4+c]+d[(y1*w+x0)*4+c]+d[(y1*w+x1)*4+c])/4;
      if(alfa&&c===3) v=Math.min(255,v*(1+0.22*k));
      o[(y*w2+x)*4+c]=v;
    }
    lv.push({data:o,width:w2,height:h2}); d=o; w=w2; h=h2;
  }
  return lv;
}

// ---------- texturas procedurais ----------
// Casca do mangue-vermelho (pelas fotos): cinza-amarronzada, quase lisa, com lenticelas claras (poros alongados),
// manchas de líquen esbranquiçado em grupos, rachas rasas no sentido do crescimento e manchas mais avermelhadas.
// Na árvore ela é aplicada pela posição no mundo (projeção nos três eixos), então não há costura entre galhos e raízes.
const TILE_CASCA=0.6; // metros de casca por repetição da textura
function texCasca(N){
  const n=ruido(11), m=ruido(23), f=ruido(37), g=ruido(53);
  const alt=new Float32Array(N*N), cor=new Uint8Array(N*N*4), rug=new Uint8Array(N*N*4);
  // pintas: uma por célula de uma grade que se repete, com tamanho, forma e presença sorteados
  const pintas=(G,seed,rMin,rMax,dens,mask,elMin,elMax)=>{
    const R=rng32(seed), cel=[];
    for(let j=0;j<G;j++)for(let i=0;i<G;i++){
      const cx=(i+0.15+0.7*R())/G, cy=(j+0.15+0.7*R())/G, r=(rMin+(rMax-rMin)*R()*R())/G, anel=R(), lig=R(), el=(elMin??0.75)+((elMax??1.25)-(elMin??0.75))*R(), ang=elMin?(R()-0.5)*0.5:R()*6.283;
      const vis=mask?mask(cx,cy)+0.35*(R()-0.5)>1-dens:R()<dens;
      cel.push({cx,cy,r,anel,lig,el,ang,vis});
    }
    return (u,v)=>{ // devolve [cobertura 0..1, anel 0..1] da pinta mais forte
      const gi=Math.floor(u*G), gj=Math.floor(v*G); let best=0, an=0;
      for(let b=-1;b<=1;b++)for(let a=-1;a<=1;a++){
        const ii=((gi+a)%G+G)%G, jj=((gj+b)%G+G)%G, c=cel[jj*G+ii]; if(!c.vis) continue;
        let dx=u-(c.cx+((gi+a)-ii)/G), dy=v-(c.cy+((gj+b)-jj)/G);
        const ca=Math.cos(c.ang), sa=Math.sin(c.ang), x=(dx*ca+dy*sa)/c.el, y=(-dx*sa+dy*ca)*c.el;
        const d=Math.hypot(x,y)/c.r;
        const w=1-smooth(0.75,1.05,d+0.18*(n(u*G*3+c.lig*9,v*G*3,G*3)-0.5));
        if(w>best){best=w; an=c.anel<0.3?smooth(0.25,0.55,d)*(1-smooth(0.75,0.95,d)):0}
      }
      return [best,an];
    };
  };
  const grupo=(u,v)=>m.fbm(u*3,v*3,3,4,0.55);
  const liqG=pintas(14,101,0.35,1.0,0.5,grupo), liqP=pintas(40,202,0.25,0.7,0.45,grupo);
  const lent=pintas(64,303,0.14,0.32,0.55,null,1.9,3.2);   // lenticelas: poros claros e alongados
  for(let y=0;y<N;y++)for(let x=0;x<N;x++){
    const u=x/N, v=y/N;
    const mancha=n.fbm(u*4,v*4,4,5,0.55);
    const fina=f.fbm(u*24,v*24,24,3,0.5);
    const racha=Math.pow(1-Math.abs(g.fbm(u*14,v*4,14,4,0.5,4)-0.5)*2,14); // rachas rasas ao comprido
    const [lA,aA]=liqG(u,v), [lB,aB]=liqP(u,v), [le]=lent(u,v);
    const liq=Math.max(lA,lB*0.9), anel=Math.max(aA,aB);
    const verm=smooth(0.62,0.78,m.fbm(u*5+2,v*5+5,5,4));
    let r=0.47,g_=0.43,b=0.39;                              // cinza-amarronzado das fotos
    const t=mancha-0.5; r+=t*0.18; g_+=t*0.14; b+=t*0.12;
    const gr=(fina-0.5)*0.08; r+=gr; g_+=gr; b+=gr;
    r=r*(1-verm*0.5)+0.5*verm*0.5; g_=g_*(1-verm*0.5)+0.36*verm*0.5; b=b*(1-verm*0.5)+0.3*verm*0.5; // trechos avermelhados
    r-=racha*0.12; g_-=racha*0.12; b-=racha*0.1;
    const lc=[0.74,0.74,0.69], la=liq*(1-0.45*anel)*0.85;  // líquen claro, às vezes em anel
    r=r*(1-la)+lc[0]*la; g_=g_*(1-la)+lc[1]*la; b=b*(1-la)+lc[2]*la;
    const lt=le*0.75; r=r*(1-lt)+0.68*lt; g_=g_*(1-lt)+0.6*lt; b=b*(1-lt)+0.5*lt; // lenticelas
    const h=0.3*mancha+0.12*fina-0.45*racha+0.3*le+0.15*liq;
    alt[y*N+x]=h;
    const o=(y*N+x)*4;
    cor[o]=clamp(r,0,1)*255; cor[o+1]=clamp(g_,0,1)*255; cor[o+2]=clamp(b,0,1)*255; cor[o+3]=255;
    const ro=0.66+racha*0.2+liq*0.12-le*0.05; rug[o]=255; rug[o+1]=clamp(ro,0,1)*255; rug[o+2]=255; rug[o+3]=255;
  }
  return {cor,normal:normalDeAltura(alt,N,N,8),rug,alt,N};
}
function altCasca(T,u,v){ // amostra o relevo da casca (para deslocar a malha de perto)
  const N=T.N, x=((u%1)+1)%1*N, y=((v%1)+1)%1*N, x0=Math.floor(x)%N, y0=Math.floor(y)%N, x1=(x0+1)%N, y1=(y0+1)%N, fx=x-Math.floor(x), fy=y-Math.floor(y);
  const a=T.alt;
  return a[y0*N+x0]*(1-fx)*(1-fy)+a[y0*N+x1]*fx*(1-fy)+a[y1*N+x0]*(1-fx)*fy+a[y1*N+x1]*fx*fy;
}
// mesmo relevo, lido pela posição no mundo e pela normal (igual ao shader)
function altCasca3(T,px,py,pz,nx,ny,nz){
  let wx=nx*nx, wy=ny*ny, wz=nz*nz; wx*=wx; wy*=wy; wz*=wz; const s=wx+wy+wz||1, k=1/TILE_CASCA;
  return (wx*altCasca(T,pz*k,py*k)+wy*altCasca(T,px*k,pz*k)+wz*altCasca(T,px*k,py*k))/s;
}

// Desenha uma folha de mangue-vermelho: elíptica, grossa, de ponta curta e arredondada, com um pecíolo,
// nervura central clara, laterais apagadas, borda mais escura e o brilho de folha encerada de um lado da nervura.
function pintaFolha(buf,W,H,cx,cy,ang,len,larg,cor,wrap,nrm){
  const ca=Math.cos(ang), sa=Math.sin(ang), mx=cx+ca*len/2, my=cy+sa*len/2, Rx=Math.ceil(Math.abs(ca)*len/2+larg)+2, Ry=Math.ceil(Math.abs(sa)*len/2+larg)+2;
  const pec=0.12; // parte do comprimento que é pecíolo
  for(let py=Math.floor(my-Ry);py<=my+Ry;py++)for(let px=Math.floor(mx-Rx);px<=mx+Rx;px++){
    let X=px, Y=py;
    if(wrap){X=((X%W)+W)%W;Y=((Y%H)+H)%H} else if(X<0||Y<0||X>=W||Y>=H) continue;
    const dx=px+0.5-cx, dy=py+0.5-cy, s=dx*ca+dy*sa, d=-dx*sa+dy*ca, t=s/len;
    if(t<0||t>1) continue;
    let w, a, k=1;
    if(t<pec){ // pecíolo curto e grosso
      w=Math.max(0.6,larg*0.07); const e=w-Math.abs(d); if(e<=-0.5) continue; a=clamp(e+0.5,0,1); k=0.8;
    } else {
      const q=(t-pec)/(1-pec), e2=2*q-1-0.12;               // mais larga um pouco acima do meio
      w=larg*Math.pow(Math.max(0,1-e2*e2/(1-0.12*Math.sign(e2))**2),0.62)+(q>0.97?0:0);
      const e=w-Math.abs(d); if(e<=-0.5) continue; a=clamp(e+0.5,0,1);
      const meio=Math.abs(d)/Math.max(w,1e-3);
      if(Math.abs(d)<Math.max(0.7,larg*0.04)) k=1.32;          // nervura central clara
      else{const vt=(q*len-Math.abs(d)*0.55)/(len*0.09);const fr=Math.abs(vt-Math.round(vt));if(fr<0.06&&meio<0.85)k=1.06}
      k*=0.86+0.12*(1-meio);
      k*=1+0.32*Math.exp(-((d/Math.max(w,1e-3)-0.35)**2)/0.03)*Math.sin(Math.PI*q); // brilho encerado de um lado
      if(meio>0.84) k*=0.78;                                   // borda mais escura e grossa
    }
    const o=(Y*W+X)*4;
    for(let c=0;c<3;c++) buf[o+c]=buf[o+c]*(1-a)+clamp(cor[c]*k,0,1)*255*a;
    buf[o+3]=Math.max(buf[o+3],a*255);
    if(nrm){nrm[Y*W+X]=Math.max(nrm[Y*W+X], (nrm.base||0)+a*0.8)}
  }
}

// Atlas de folhas: dois cartões, cada um com cachos (rosetas) de folhas de mangue-vermelho vistos de cima.
// As folhas saem aos pares, cruzadas, na ponta de cada raminho, como nas fotos. Guarda a posição de cada folha para exportar.
function texFolhas(S){
  const W=S*2, H=S, buf=new Uint8Array(W*H*4);
  for(let i=0;i<W*H;i++){buf[i*4]=40;buf[i*4+1]=72;buf[i*4+2]=26;buf[i*4+3]=0}
  const R=rng32(777), rnd=(a,b)=>a+(b-a)*R(), lay=[[],[]];
  for(let tile=0;tile<2;tile++){
    const ros=tile?[[0.3,0.3],[0.72,0.38],[0.45,0.74]]:[[0.27,0.28],[0.73,0.27],[0.28,0.73],[0.72,0.72]];
    for(const [rx,ry] of ros){
      const pares=3+Math.floor(R()*3), a0=rnd(0,6.28), folhas=[];
      for(let i=0;i<pares;i++){            // pares opostos, cada par girado ~90° do anterior
        const idade=i/pares, base=a0+i*Math.PI/2+rnd(-0.2,0.2);
        for(const lado of [0,Math.PI]){
          const len=S*rnd(0.17,0.22)*(1-0.35*idade), larg=len*rnd(0.24,0.3);
          folhas.push({ang:base+lado+rnd(-0.15,0.15),len,larg,off:S*rnd(0.005,0.02),idade});
        }
      }
      folhas.sort((a,b)=>a.idade-b.idade); // as velhas (de baixo) primeiro, as novas por cima
      for(const f of folhas){
        const cx=S*tile+S*rx+Math.cos(f.ang)*f.off, cy=S*ry+Math.sin(f.ang)*f.off;
        const jov=f.idade>0.66?rnd(0.4,1):0, tp=R(); let c;
        if(tp<0.06) c=[rnd(0.72,0.84),rnd(0.6,0.7),rnd(0.12,0.2)];        // amarela
        else if(tp<0.12) c=[rnd(0.42,0.52),rnd(0.5,0.58),rnd(0.12,0.17)]; // amarelando
        else if(tp<0.32) c=[rnd(0.1,0.15),rnd(0.24,0.3),rnd(0.07,0.1)];   // verde-escura
        else c=[rnd(0.16,0.24),rnd(0.33,0.43),rnd(0.09,0.14)];             // verde lustroso
        c=[c[0]+jov*0.1,c[1]+jov*0.12,c[2]+jov*0.03];
        pintaFolha(buf,W,H,cx,cy,f.ang,f.len,f.larg,c,false);
        lay[tile].push({x:(cx-S*tile)/S-0.5, y:cy/S-0.5, ang:f.ang, len:f.len/S, larg:f.larg/S});
      }
    }
  }
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){const lx=x%S;if(lx<2||lx>S-3||y<2||y>H-3)buf[(y*W+x)*4+3]=0}
  return {rgba:buf,W,H,lay};
}

// Chão: lama de mangue (pelas fotos): silte cinza-amarronzado claro, liso e úmido, com tocas de caranguejo
// cercadas das bolinhas de lama que eles tiram, trilhas de patinhas, conchinhas, gravetos e poucas folhas caídas.
function texChao(N){
  const buf=new Uint8Array(N*N*4), alt=new Float32Array(N*N), n=ruido(91), n2=ruido(97);
  const px=N/4, R=rng32(4242), rnd=(a,b)=>a+(b-a)*R();   // a textura cobre 4 m
  for(let y=0;y<N;y++)for(let x=0;x<N;x++){
    const u=x/N, v=y/N, t=n.fbm(u*8,v*8,8,5), um=n2.fbm(u*3,v*3,3,4), fino=n2.fbm(u*64,v*64,64,2);
    const escoa=Math.pow(1-Math.abs(n.fbm(u*6+3,v*20,6,3,0.5,20)-0.5)*2,18)*0.6; // regos finos de água escorrendo
    const molh=smooth(0.45,0.7,um);                        // manchas mais molhadas e escuras
    let r=0.5+(t-0.5)*0.12, g=0.45+(t-0.5)*0.1, b=0.37+(t-0.5)*0.08;
    const k=1-0.22*molh-0.12*escoa+(fino-0.5)*0.06; r*=k; g*=k; b*=k;
    const o=(y*N+x)*4; buf[o]=clamp(r,0,1)*255; buf[o+1]=clamp(g,0,1)*255; buf[o+2]=clamp(b,0,1)*255; buf[o+3]=255;
    alt[y*N+x]=t*0.25+fino*0.05-escoa*0.25;
  }
  const pinta=(x0,y0,rad,f)=>{ // percorre um disco com emenda
    for(let j=Math.floor(y0-rad-1);j<=y0+rad+1;j++)for(let i=Math.floor(x0-rad-1);i<=x0+rad+1;i++){
      const d=Math.hypot(i+0.5-x0,j+0.5-y0)/rad; if(d>1.25) continue;
      const X=((i%N)+N)%N, Y=((j%N)+N)%N; f(Y*N+X,d);
    }
  };
  // tocas de caranguejo: buraco escuro com borda alta e bolinhas de lama em volta
  const nt=Math.round(260*(N/1024)**2);
  for(let k=0;k<nt;k++){
    const x=rnd(0,N), y=rnd(0,N), rr=px*rnd(0.006,0.016);
    pinta(x,y,rr*2.2,(o,d)=>{const dd=d*2.2; if(dd<1){const e=smooth(0.6,1,dd);for(let c=0;c<3;c++)buf[o*4+c]*=0.25+0.6*e; alt[o]-=0.9*(1-e)} else if(dd<1.6){alt[o]+=0.25*(1-Math.abs(dd-1.25)/0.35)}});
    const nb=Math.floor(R()*14);
    for(let b=0;b<nb;b++){const a=rnd(0,6.283), dd=rr*rnd(2.5,6), bx=x+Math.cos(a)*dd, by=y+Math.sin(a)*dd, br=px*rnd(0.003,0.006);
      pinta(bx,by,br,(o,d)=>{if(d>1)return;const s=1-d*d;for(let c=0;c<3;c++)buf[o*4+c]=Math.min(255,buf[o*4+c]*(1+0.18*s));alt[o]+=0.4*Math.sqrt(s)})}
  }
  // trilhas de patinhas
  for(let k=0;k<70;k++){let x=rnd(0,N), y=rnd(0,N), a=rnd(0,6.283); const L=Math.floor(rnd(10,40));
    for(let s=0;s<L;s++){a+=rnd(-0.35,0.35); x+=Math.cos(a)*px*0.012; y+=Math.sin(a)*px*0.012;
      for(const l of [-1,1]){const bx=x-Math.sin(a)*l*px*0.008, by=y+Math.cos(a)*l*px*0.008;pinta(bx,by,px*0.0022,(o,d)=>{if(d>1)return;for(let c=0;c<3;c++)buf[o*4+c]*=0.82;alt[o]-=0.15})}}}
  // conchinhas e cascas claras
  for(let k=0;k<120;k++){const x=rnd(0,N), y=rnd(0,N), rr=px*rnd(0.004,0.01), c=[rnd(0.78,0.88),rnd(0.74,0.82),rnd(0.66,0.74)];
    pinta(x,y,rr,(o,d)=>{if(d>1)return;const s=0.85+0.15*Math.cos(d*9);for(let q=0;q<3;q++)buf[o*4+q]=c[q]*255*s;alt[o]+=0.3*(1-d)})}
  // gravetos finos
  for(let i=0;i<40;i++){
    const x0=rnd(0,N), y0=rnd(0,N), a=rnd(0,6.283), L=px*rnd(0.08,0.3);
    for(let s=0;s<L;s+=0.5){const X=((Math.round(x0+Math.cos(a)*s)%N)+N)%N, Y=((Math.round(y0+Math.sin(a)*s)%N)+N)%N, o=(Y*N+X)*4;buf[o]*=0.55;buf[o+1]*=0.52;buf[o+2]*=0.5;alt[Y*N+X]+=0.4}
  }
  // poucas folhas caídas: amarelas, alaranjadas e marrons
  alt.base=0;
  for(let i=0;i<70;i++){
    const len=px*rnd(0.08,0.12), larg=len*rnd(0.26,0.32), x=rnd(0,N), y=rnd(0,N), ang=rnd(0,6.283), tipo=R(); let c;
    if(tipo<0.4) c=[rnd(0.74,0.84),rnd(0.6,0.68),rnd(0.16,0.24)];
    else if(tipo<0.65) c=[rnd(0.66,0.74),rnd(0.4,0.46),rnd(0.18,0.22)];
    else if(tipo<0.9) c=[rnd(0.36,0.44),rnd(0.26,0.3),rnd(0.16,0.19)];
    else c=[rnd(0.3,0.38),rnd(0.4,0.46),rnd(0.14,0.18)];
    alt.base=0.3+i/70*0.3;
    pintaFolha(buf,N,N,x+1.2,y+1.2,ang,len,larg*1.05,[0.24,0.21,0.17],true);
    pintaFolha(buf,N,N,x,y,ang,len,larg,c,true,alt);
  }
  for(let i=0;i<N*N;i++)buf[i*4+3]=255;
  return {cor:buf,normal:normalDeAltura(alt,N,N,3),alt,N};
}


// ---------- crescimento ----------
// Suaviza uma linha de nós (cotovelos arredondados) e reamostra num passo fixo.
function chaikin(p,it){
  for(let k=0;k<it;k++){
    const q=[p[0]];
    for(let i=0;i<p.length-1;i++){const a=p[i],b=p[i+1];q.push([a[0]*.75+b[0]*.25,a[1]*.75+b[1]*.25,a[2]*.75+b[2]*.25,a[3]*.75+b[3]*.25,a[4]*.75+b[4]*.25],[a[0]*.25+b[0]*.75,a[1]*.25+b[1]*.75,a[2]*.25+b[2]*.75,a[3]*.25+b[3]*.75,a[4]*.25+b[4]*.75])}
    q.push(p[p.length-1]); p=q;
  }
  return p;
}
function reamostra(p,passo){
  const out=[p[0]]; let acc=0;
  for(let i=1;i<p.length;i++){
    const a=p[i-1], b=p[i], L=Math.hypot(b[0]-a[0],b[1]-a[1],b[2]-a[2]); let s=passo-acc;
    while(s<=L){const t=s/L;out.push([a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t,a[3]+(b[3]-a[3])*t,a[4]+(b[4]-a[4])*t]);s+=passo}
    acc=L-(s-passo);
  }
  const l=p[p.length-1], u=out[out.length-1];
  if(Math.hypot(l[0]-u[0],l[1]-u[1],l[2]-u[2])>passo*0.3) out.push(l); else out[out.length-1]=l;
  return out;
}

// Cresce um mangue-vermelho (Rhizophora). Nós = [x,y,z,raio,tempo]. O chão fica em y=0; a lama começa logo abaixo.
// Como uma rede de nós do Houdini: Planta → Tronco → Galhos → Raízes do tronco → Raízes dos galhos → Emaranhado → Plântulas.
// Cada nó tem o próprio sorteio (semente da árvore + semente do nó), então mexer num nó não embaralha os outros.
function gerar(P){
  let R=rng32(P.seed*9973+17); const rnd=(a,b)=>a+(b-a)*R();
  const no=(k,ns)=>{R=rng32((P.seed*9973+17)^Math.imul(k+1,0x9E3779B1)^Math.imul((ns|0)+1,0x85EBCA6B))};
  const onda=(f)=>{const a=[rnd(0.75,1.3)*f,rnd(1.8,2.6)*f,rnd(3.6,5.2)*f],ph=[rnd(0,6.283),rnd(0,6.283),rnd(0,6.283)];
    return s=>(Math.sin(a[0]*s+ph[0])+0.55*Math.sin(a[1]*s+ph[1])+0.3*Math.sin(a[2]*s+ph[2]))/1.85};
  const V=(x,y,z)=>new THREE.Vector3(x,y,z);
  const tubes=[], tips=[], props=[], plantulas=[];
  const mat=P.mat??1, sm=0.35+0.65*mat, saude=P.saude??0.9, doente=1-saude;
  const H=P.height*sm, kink=P.kink??0.45;
  let nCrown=0, nRaiz=0, nGalhos=0, nAereas=0;
  const add=(nos,kind,passo,extra)=>{
    if(nos.length<2) return null;
    const p=reamostra(chaikin(nos,2),passo||0.2);
    if(p.length<2) return null;
    const t={pts:p.map(a=>new THREE.Vector3(a[0],a[1],a[2])),rad:p.map(a=>a[3]),tm:p.map(a=>a[4]),kind};
    if(extra) Object.assign(t,extra);
    tubes.push(t); return t;
  };
  const tmp=V(0,0,0);
  const perp=(d)=>{tmp.set(R()-.5,R()-.5,R()-.5);tmp.addScaledVector(d,-tmp.dot(d));return tmp.normalize()};

  // ---- nó Raízes (função usada por vários nós) ----
  // Raiz-escora (rizóforo): um arco do ponto de saída S até a lama, em curva cúbica. Sai na direção d0,
  // faz a barriga do arco e entra na lama quase na vertical; quanto mais tropismo, mais cedo vira para baixo.
  // No caminho ela pode se abrir em candelabro (filhas que descem para os lados) ou soltar um arco novo do alto,
  // e perto da lama às vezes se divide em pés curtos. É isso que faz o emaranhado das fotos.
  const rCurv=P.rCurv??0.5, rTrop=P.rTrop??0.35, rRam=P.rRam??0.6;
  function raiz(S,d0,D,r0,depth,time,kind,tom){
    if(nRaiz>=(P.maxRaiz||900)||D<0.08||S.y<0.05) return null;
    nRaiz++;
    const az=Math.atan2(d0.z,d0.x)+rnd(-0.2,0.2)*(depth?1:0.5);
    const E=V(S.x+Math.cos(az)*D,-rnd(0.18,0.35),S.z+Math.sin(az)*D);
    const L=Math.hypot(D,S.y-E.y);
    const P1=S.clone().addScaledVector(d0,L*(0.3+0.5*rCurv)*rnd(0.8,1.2));
    const hEnd=Math.max(0.12,(S.y+0.25)*(0.2+0.6*rTrop))*rnd(0.8,1.2), back=(1-rTrop)*0.45*D;
    const P2=V(E.x-Math.cos(az)*back,E.y+hEnd,E.z-Math.sin(az)*back);
    const n=Math.max(6,Math.round(L/0.1)), wl=onda(2.2), wv=onda(2.2), sx=-Math.sin(az), sz=Math.cos(az), amp=kink*0.07*Math.min(L,4);
    const nos=[];
    for(let i=0;i<=n;i++){
      const t=i/n, u=1-t, b0=u*u*u, b1=3*u*u*t, b2=3*u*t*t, b3=t*t*t;
      let x=b0*S.x+b1*P1.x+b2*P2.x+b3*E.x, y=b0*S.y+b1*P1.y+b2*P2.y+b3*E.y, z=b0*S.z+b1*P1.z+b2*P2.z+b3*E.z;
      const env=Math.sin(Math.PI*t), w=env*amp*wl(t*3);
      x+=sx*w; z+=sz*w; y+=env*amp*0.5*wv(t*3);
      const rr=r0*(1-0.16*Math.sin(Math.PI*Math.min(1,t*1.25)))*(t>0.82?1+0.3*(t-0.82)/0.18:1);
      nos.push([x,y,z,rr,time+t*0.45]);
    }
    const tb=add(nos,kind||'raiz',0.11,tom?{tom}:null);
    if(depth>=3||!tb) return tb;
    // filhas: candelabro (descem para os lados) ou arco novo saindo do alto do arco
    const esp=rRam*(depth===0?2.2:depth===1?1.3:0.6);
    const nf=Math.floor(esp)+(R()<esp%1?1:0);
    for(let k=0;k<nf;k++){
      const i=Math.floor(n*rnd(0.28,0.78)), q=nos[i]; if(q[1]<0.28) continue;
      const a=nos[Math.max(0,i-1)], b=nos[Math.min(n,i+1)];
      const tg=V(b[0]-a[0],b[1]-a[1],b[2]-a[2]).normalize();
      const azc=Math.atan2(tg.z,tg.x)+(R()<.5?-1:1)*rnd(0.45,1.15), novoArco=R()<0.42;
      const el=novoArco?rnd(0.1,0.5):Math.min(tg.y,-0.05)*rnd(0.6,1.2)-rnd(0,0.3);
      const dc=V(Math.cos(azc),el,Math.sin(azc)).normalize();
      const resto=Math.hypot(E.x-q[0],E.z-q[2]);
      const Dc=Math.max(0.45+0.6*q[1],(resto*rnd(0.5,1.2)+rnd(0.3,1.0)*sm)*(novoArco?1.2:0.9));
      raiz(V(q[0],q[1],q[2]),dc,Dc,Math.max(0.012,q[3]*rnd(0.62,0.82)),depth+1,q[4],kind,tom);
    }
    // pés: perto da lama a raiz se abre em dois ou três pés curtos
    if(R()<rRam*0.55){
      const i=Math.floor(n*rnd(0.8,0.9)), q=nos[i];
      if(q[1]>0.18&&q[1]<1.1){const npe=2+(R()<0.4?1:0), a0=rnd(0,6.283);
        for(let k=0;k<npe;k++){const a=a0+k*6.283/npe+rnd(-0.4,0.4);
          raiz(V(q[0],q[1],q[2]),V(Math.cos(a)*0.6,-0.8,Math.sin(a)*0.6).normalize(),rnd(0.2,0.55)*(0.5+q[1]),Math.max(0.01,q[3]*0.6),3,q[4],kind,tom)}}
    }
    return tb;
  }

  // ---- nó Tronco ----
  // Uma espinha que sai a uma altura acima da lama (o tronco pode ficar suspenso, só nas raízes), inclina para um lado
  // e entorta devagar. Embaixo dela saem as raízes mais grossas, como se o tronco se desfizesse em pernas.
  no(1,P.nsTronco);
  const R0=0.15*P.thick*Math.pow(sm,0.9);
  const hb=Math.max(0,(P.susp??0.35)*1.4*sm);
  const aInc=rnd(0,6.283), lean0=(P.tInc??0.35)*0.9, tC=P.tCurv??0.5;
  const wa=onda(1.6), wb=onda(1.6), Lt=H*rnd(0.48,0.58);
  const esp=[]; {let x=0,y=hb,z=0,s=0; const ds=0.1;
    if(hb<0.12){y=-0.3} // tronco enterrado: começa dentro da lama, com a base alargada
    while(s<Lt){
      const u=s/Lt, lean=lean0*(1-0.6*tC*u)+tC*0.28*wa(u*3), az=aInc+tC*0.6*wb(u*3);
      esp.push([x,y,z,s]);
      x+=Math.sin(lean)*Math.cos(az)*ds; y+=Math.cos(lean)*ds; z+=Math.sin(lean)*Math.sin(az)*ds; s+=ds;
    }
    esp.push([x,y,z,s]);
  }
  const rT=u=>R0*(1-0.32*u)*(hb<0.12?1+0.8*Math.exp(-u*14):1);
  { const nos=[]; if(hb>=0.12){const e=esp[0];nos.push([e[0],e[1]-0.22,e[2],R0*0.45,-0.62])}
    for(let k=0;k<esp.length;k+=2){const e=esp[k],u=e[3]/Lt;nos.push([e[0],e[1],e[2],rT(u),-0.6+u*0.4])}
    const e=esp[esp.length-1]; nos.push([e[0],e[1],e[2],rT(1),-0.2]);
    add(nos,'tronco',0.14); }
  const topo=esp[esp.length-1], antes=esp[Math.max(0,esp.length-6)];
  const dTopo=V(topo[0]-antes[0],topo[1]-antes[1],topo[2]-antes[2]).normalize();
  const espEm=s=>{const k=Math.max(0,Math.min(esp.length-1,Math.round(s/0.1)));return esp[k]};

  // ---- nó Galhos ----
  // Crescimento simpodial: cada galho sobe em zigue-zague, abre para fora e se divide; a copa fica um domo baixo e denso.
  // Galhos grandes podem estar quebrados (poda) e alguns raminhos secos ficam sem folhas.
  no(2,P.nsGalhos);
  const gAng=P.gAng??0.55, gComp=P.gComp??1, poda=P.poda??0.15, secoE=Math.min(1,(P.seco??0.3)*(0.5+doente*1.5));
  const CR=H*0.5*(0.75+0.5*gAng)*gComp, yC=Lt*0.95;   // raio e base da copa
  const pontos=[];  // pontos de galho para as raízes dos galhos
  function galho(p,dir,len,r,depth,time,morto){
    nCrown++; nGalhos++;
    if(nCrown>P.budget){if(!morto)tips.push({p:p.clone(),d:dir.clone(),time,y:p.y});return}
    const q=p.clone(), d=dir.clone(), nos=[[q.x,q.y,q.z,r,time]];
    const nseg=Math.max(3,Math.round(len/rnd(0.3,0.5)));
    const elA=(1.2-0.95*gAng)-0.14*depth;               // elevação que o galho procura
    const filhosAo=[], dens=depth===0?(P.gMed??0.5):(P.gPeq??0.8);
    let proxF=len*rnd(0.25,0.45);
    for(let i=1;i<=nseg;i++){
      const t=i/nseg;
      d.applyAxisAngle(perp(d),kink*rnd(0.25,0.6));
      const hor=Math.hypot(d.x,d.z)||1, el=Math.atan2(d.y,hor);
      let alvo=elA;
      // domo: perto do teto ou da borda, o galho deita e desce um pouco
      const rq=Math.hypot(q.x,q.z)/CR, hq=(q.y-yC)/Math.max(0.5,H-yC);
      if(hq>0.85-0.3*rq*rq) alvo=-0.25;
      if(rq>1){const ad_=Math.atan2(-q.z,-q.x),k_=Math.min(0.6,(rq-1)*1.5+0.2);d.x+=Math.cos(ad_)*k_;d.z+=Math.sin(ad_)*k_;alvo=Math.min(alvo,-0.35)}
      const nel=el+(alvo-el)*0.3, hh=Math.hypot(d.x,d.z)||1;
      d.set(d.x/hh*Math.cos(nel),Math.sin(nel),d.z/hh*Math.cos(nel)).normalize();
      q.addScaledVector(d,len/nseg);
      nos.push([q.x,q.y,q.z,Math.max(0.006,r*(1-0.3*t)),time+t*0.3]);
      if(t*len>proxF&&t<0.92){proxF+=len*rnd(0.18,0.34)/(0.4+dens); filhosAo.push([q.clone(),d.clone(),r*(1-0.3*t),time+t*0.3,t])}
      if(depth<=1&&r>0.025) pontos.push({p:q.clone(),r:r*(1-0.3*t),time:time+t*0.3,d:d.clone()});
    }
    const kind=morto?'seco':'galho';
    add(nos,kind,r>0.05?0.16:0.22,morto?{tom:1.22}:null);
    const fim=nos[nos.length-1], rr=fim[3], tt=fim[4], pf=V(fim[0],fim[1],fim[2]);
    // galho grande quebrado: fica só o toco
    if(depth===0&&!morto&&dir.__podado) return;
    if(depth>=(P.depthMax||4)||rr<0.008){ if(!morto) tips.push({p:pf,d:d.clone(),time:tt,y:pf.y}); return }
    // laterais ao longo do galho
    for(const [pp,dd,r2,t2] of filhosAo){
      if(R()>0.35+0.6*dens) continue;
      const nd=dd.clone().applyAxisAngle(perp(dd),rnd(0.5,1.1)); nd.y=Math.max(nd.y,-0.2); nd.normalize();
      const m2=morto||(depth>=1&&R()<secoE*0.5);
      galho(pp,nd,len*rnd(0.45,0.7),Math.max(0.006,r2*rnd(0.5,0.7)),depth+1,t2,m2);
    }
    // forquilha na ponta
    const nk=2+(R()<0.35*(P.gPeq??0.8)?1:0);
    for(let j=0;j<nk;j++){
      const nd=d.clone().applyAxisAngle(perp(d),rnd(0.3,0.75)); if(nd.y<-0.2)nd.y=-0.2; nd.normalize();
      const m2=morto||(depth>=1&&R()<secoE*0.35);
      galho(pf,nd,len*rnd(0.55,0.75),rr*rnd(0.75,0.92),depth+1,tt,m2);
    }
    if(!morto&&depth>=2) tips.push({p:pf,d:d.clone(),time:tt,y:pf.y});
  }
  // o líder continua o tronco e os galhos grandes saem do terço de cima
  const nB=Math.max(1,Math.round(1+5*(P.gGrand??0.5)*(0.55+0.45*mat)));
  {const dl=dTopo.clone(); dl.y+=0.6; dl.normalize();
    galho(V(topo[0],topo[1],topo[2]),dl,Math.max(1,(H-topo[1])*0.55)*gComp,rT(1)*0.9,0,-0.2,false);}
  const a0=rnd(0,6.283);
  for(let i=0;i<nB;i++){
    const s=Lt*rnd(0.5,0.97), e=espEm(s), a=a0+i*2.39996+rnd(-0.4,0.4);
    const d=V(Math.cos(a),rnd(0.35,1.1)*(1.1-0.7*gAng),Math.sin(a)).normalize();
    if(R()<poda) d.__podado=true;
    const r=rT(s/Lt)*rnd(0.55,0.75), ofs=rT(s/Lt)*0.6;
    galho(V(e[0]+Math.cos(a)*ofs,e[1],e[2]+Math.sin(a)*ofs),d,CR*rnd(0.38,0.55)*(d.__podado?rnd(0.3,0.6):1),r,0,-0.35+s/Lt*0.15,false);
  }

  // ---- nó Raízes do tronco ----
  // Rizóforos que saem da parte baixa do tronco, mais do lado para onde ele pende, e descem em arco até a lama.
  no(3,P.nsRaizes);
  const mare=P.mare??0.6, zona=hb+(0.5+1.6*mare)*sm, rEsp=P.rEsp??0.6, rAng=P.rAng??0.5;
  const nR=Math.round((5+25*(P.rN??0.7))*(0.45+0.55*mat));
  const rL=(P.rLarg??0.8)*R0*0.42;
  let sMax=0; for(const e of esp) if(e[1]<zona) sMax=e[3];
  sMax=Math.min(Math.max(sMax,0.25),Lt*0.65);
  for(let i=0;i<nR;i++){
    const u=Math.pow(R(),0.85), s=sMax*u, e=espEm(s);
    if(e[1]<0.12) continue;
    const a=lean0>0.15&&R()<0.6?aInc+rnd(-1.5,1.5):rnd(0,6.283);
    const el=(0.62-1.1*rAng)+rnd(-0.22,0.22);
    const d0=V(Math.cos(a)*Math.cos(el),Math.sin(el),Math.sin(a)*Math.cos(el)).normalize();
    const rr=rT(s/Lt)*0.95, S=V(e[0]+Math.cos(a)*rr*0.75,e[1],e[2]+Math.sin(a)*rr*0.75);
    const D=Math.max(0.5+0.7*e[1],(0.6+3.2*rEsp)*sm*rnd(0.55,1.15)*(0.65+0.5*u));
    raiz(S,d0,D,rL*rnd(0.75,1.2)*(1.1-0.35*u),0,-0.45+u*0.2,'raiz');
  }
  // pernas da base: quando o tronco fica suspenso, ele se abre em raízes grossas logo embaixo
  if(hb>=0.12){
    const nb=3+Math.floor(R()*3), e=espEm(0.12);
    for(let k=0;k<nb;k++){const a=k*6.283/nb+rnd(-0.4,0.4);
      raiz(V(e[0]+Math.cos(a)*R0*0.3,e[1],e[2]+Math.sin(a)*R0*0.3),V(Math.cos(a)*0.55,-0.85,Math.sin(a)*0.55).normalize(),rnd(0.35,0.9)*(0.5+hb),R0*rnd(0.5,0.65),2,-0.6,'raiz')}
  }

  // ---- nó Raízes dos galhos ----
  // Dos galhos grandes descem raízes finas: as que chegam na lama se abrem em pés no fim (rizóforos de galho);
  // as outras ficam penduradas, e há cortinas de raízes aéreas bem finas (como o preset “Hanging”).
  no(4,P.nsAereas);
  const aDens=P.aDens??0.5, aComp=P.aComp??0.75, aEsp=P.aEsp??0.6, aPend=P.aPend??0.4;
  const cand=pontos.filter(q=>q.p.y>1.1&&q.p.y<H*0.85);
  for(let i=cand.length-1;i>0;i--){const j=Math.floor(R()*(i+1));[cand[i],cand[j]]=[cand[j],cand[i]]}
  const nA=Math.min(cand.length,Math.round(aDens*45*(0.4+0.6*mat)*(P.aMul??1)));
  for(let i=0;i<nA;i++){
    const c=cand[i], h=c.p.y, rr=Math.max(0.01,Math.min(c.r*0.55,0.04))*rnd(0.7,1.15);
    const S=c.p.clone(); S.y-=c.r*0.6;
    if(R()<aComp){
      // desce até a lama num arco suave para fora e abre os pés
      const a=Math.atan2(c.d.z,c.d.x)+rnd(-0.6,0.6), D=rnd(0.3,1.6)*(0.4+aEsp)*(0.5+h/H);
      const tb=raiz(S,V(Math.cos(a)*0.3,-1,Math.sin(a)*0.3).normalize(),D,rr,2,c.time+0.3,'aerea');
      if(tb){nAereas++;
        const pp=tb.pts, k=pp.findIndex(p=>p.y<rnd(0.35,0.9)); if(k>0){const q=pp[k], npe=2+Math.floor(R()*3*aEsp), a1=rnd(0,6.283);
          for(let m=0;m<npe;m++){const am=a1+m*6.283/npe+rnd(-0.3,0.3);
            raiz(q.clone(),V(Math.cos(am)*(0.3+aEsp),-1,Math.sin(am)*(0.3+aEsp)).normalize(),rnd(0.15,0.5)*(0.4+aEsp),rr*0.65,3,c.time+0.5,'aerea')}}}
    } else {
      // pendurada: desce reta, com uma onda leve, e acaba no ar
      const Lh=h*rnd(0.2,0.7), wl=onda(3), nos=[], n=Math.max(4,Math.round(Lh/0.15)), a=rnd(0,6.283);
      for(let k=0;k<=n;k++){const t=k/n;nos.push([S.x+Math.cos(a)*0.04*wl(t*2)*Lh,S.y-Lh*t,S.z+Math.sin(a)*0.08*wl(t*2+1)*Lh,rr*(1-0.4*t),c.time+0.3+t*0.3])}
      add(nos,'aerea',0.14); nAereas++;
    }
  }
  // cortinas de raízes aéreas finas
  const nP=Math.round(aPend*70*(0.4+0.6*mat)*(P.aMul??1));
  for(let i=0;i<nP&&cand.length;i++){
    const c=cand[Math.floor(R()*cand.length)], S=c.p.clone(); S.y-=c.r*0.5;
    const chega=R()<aComp*0.45, Lh=chega?S.y+0.25:S.y*rnd(0.25,0.8), rr=rnd(0.005,0.011), n=Math.max(4,Math.round(Lh/0.2)), wl=onda(2.5), a=rnd(0,6.283);
    const nos=[]; for(let k=0;k<=n;k++){const t=k/n;nos.push([S.x+Math.cos(a)*0.035*wl(t*3)*Lh,S.y-Lh*t,S.z+Math.sin(a)*0.035*wl(t*3+2)*Lh,rr*(chega?1:1-0.5*t),c.time+0.35+t*0.3])}
    add(nos,'aerea',0.16); nAereas++;
  }

  // ---- nó Emaranhado ----
  // Onde sobra lama sem raiz na zona das raízes, um arco novo sai da raiz mais perto, atravessa o vão e entra na lama
  // do outro lado. Assim o chão fica coberto de arcos que se cruzam, como na foto do mangue de raízes baixas.
  no(5,P.nsEmar);
  const emar=P.emar??1;
  let rz=0.5; for(const t of tubes) if(t.kind==='raiz') for(const p of t.pts) if(p.y<0.05) rz=Math.max(rz,Math.hypot(p.x,p.z));
  if(emar>0){
    const Rf=rz*1.0+0.3, gap=1.7/(0.35+emar), maxF=Math.round((P.maxFill??120)*Math.min(1,emar));
    const cob=new Set(), K=(x,z)=>Math.floor(x/0.5)+','+Math.floor(z/0.5);
    const fontes=new Map(), KF=(x,z)=>Math.floor(x/2)+','+Math.floor(z/2);
    const marca=t=>{for(let i=0;i<t.pts.length;i++){const p=t.pts[i];if(p.y<1.3)cob.add(K(p.x,p.z));
      if((t.kind==='raiz'||t.kind==='aerea')&&i%2===0&&p.y>0.4&&p.y<1.7&&t.rad[i]>0.012){const k=KF(p.x,p.z);let a=fontes.get(k);if(!a)fontes.set(k,a=[]);a.push([p.x,p.y,p.z,t.rad[i],t.tm[i]])}}};
    for(const t of tubes) if(t.kind==='raiz'||t.kind==='aerea'||t.kind==='tronco') marca(t);
    const perto=(x,z,d)=>{const c=Math.ceil(d/0.5);const ix=Math.floor(x/0.5),iz=Math.floor(z/0.5);for(let i=-c;i<=c;i++)for(let j=-c;j<=c;j++){if((i*i+j*j)*0.25>d*d)continue;if(cob.has((ix+i)+','+(iz+j)))return true}return false};
    const fonte=(x,z)=>{let best=null,bd=1e9;for(let i=-3;i<=3;i++)for(let j=-3;j<=3;j++){const a=fontes.get((Math.floor(x/2)+i)+','+(Math.floor(z/2)+j));if(!a)continue;for(const f of a){const d=Math.hypot(f[0]-x,f[2]-z);if(d>0.6&&d<2.6&&d<bd){bd=d;best=f}}}return best};
    const cels=[]; for(let x=-Rf;x<=Rf;x+=0.9)for(let z=-Rf;z<=Rf;z+=0.9){const r=Math.hypot(x,z);if(r<Rf&&r>0.8)cels.push([x+rnd(-.35,.35),z+rnd(-.35,.35)])}
    for(let i=cels.length-1;i>0;i--){const j=Math.floor(R()*(i+1));[cels[i],cels[j]]=[cels[j],cels[i]]}
    let nF=0;
    for(const [gx,gz] of cels){
      if(nF>=maxF) break;
      if(perto(gx,gz,gap)) continue;
      const f=fonte(gx,gz); if(!f) continue;
      nF++;
      const dx=gx-f[0], dz=gz-f[2], L=Math.hypot(dx,dz);
      const d=V(dx/L,rnd(0.25,0.65),dz/L).normalize();
      const tb=raiz(V(f[0],f[1],f[2]),d,L+rnd(0.3,0.9),Math.max(0.03,Math.min(f[3]*0.9,0.06)),2,f[4]+0.2,'raiz');
      if(tb) marca(tb);
    }
  }

  // ---- nó Propágulos e plântulas ----
  // Propágulos (as “canetas” verdes) pendem das pontas; no chão, plântulas novas em volta da árvore,
  // algumas ainda só o propágulo espetado na lama com um par de folhinhas.
  no(6,P.nsProp);
  const pr=P.prop??0.4;
  for(const t of tips){
    if(R()>pr*0.3*mat) continue;
    const nk=1+Math.floor(R()*R()*3);
    for(let k=0;k<nk;k++){
      const L=rnd(0.16,0.36)*(0.6+0.4*mat), d=V(rnd(-0.25,0.25),-1,rnd(-0.25,0.25)).normalize();
      props.push({p:t.p.clone().add(V(rnd(-0.06,0.06),-0.03,rnd(-0.06,0.06))),d,L,time:t.time+0.3,chao:false});
    }
  }
  const nPl=Math.round((P.plant??0.5)*(P.maxPlant??36));
  const pOff=P.pOff??0.6, pEsp=P.pEsp??0.5;
  for(let i=0;i<nPl;i++){
    const a=rnd(0,6.283), r=Math.max(0.6,rz*(0.3+0.9*pOff)+(R()+R()+R()-1.5)*pEsp*rz*0.7), x=Math.cos(a)*r, z=Math.sin(a)*r;
    if(R()<0.3){ // só o propágulo espetado, com um par de folhinhas
      const L=rnd(0.18,0.32), d=V(rnd(-0.12,0.12),-1,rnd(-0.12,0.12)).normalize();
      const top=V(x,L*0.75,z);
      props.push({p:top,d,L,time:0.5,chao:true});
      plantulas.push({p:top.clone(),n:2,esc:0.5,yaw:rnd(0,6.283),time:0.55});
    } else {
      const h=rnd(0.22,0.95), wl=onda(2), nos=[], n=5, b=rnd(0,6.283);
      for(let k=0;k<=n;k++){const t=k/n;nos.push([x+Math.cos(b)*0.05*wl(t)*h,-0.12+(h+0.12)*t,z+Math.sin(b)*0.05*wl(t+1)*h,rnd(0.006,0.011)*(1-0.4*t)+0.002,0.4+t*0.2])}
      add(nos,'plantula',0.06,{tom:[0.82,0.92,0.62]});
      const top=nos[n];
      plantulas.push({p:V(top[0],top[1],top[2]),n:4+2*Math.floor(R()*3),esc:0.7+0.6*h,yaw:rnd(0,6.283),time:0.6});
    }
  }

  let ext=1; for(const t of tubes) for(const p of t.pts) ext=Math.max(ext,Math.hypot(p.x,p.z));
  return {tubes,tips,props,plantulas,nGalhos,nRaiz,nAereas,nCrown,ext,raizExt:rz,frente:aInc+Math.PI/2,H,hb,mareAlta:0.3+1.1*mare*sm};
}

// ---------- malha dos galhos ----------
function quadros(t){
  const P=t.pts,n=P.length,N=[],T=new THREE.Vector3(),Tp=new THREE.Vector3(),Nn=new THREE.Vector3(),q=new THREE.Quaternion(),d=new THREE.Vector3();
  const tans=[];
  for(let i=0;i<n;i++){
    if(i===0)T.subVectors(P[1],P[0]);else if(i===n-1)T.subVectors(P[i],P[i-1]);else T.subVectors(P[i+1],P[i-1]);
    T.normalize();
    if(i===0){Nn.set(0,1,0);if(Math.abs(T.y)>0.9)Nn.set(1,0,0);Nn.sub(d.copy(T).multiplyScalar(Nn.dot(T))).normalize()}
    else{q.setFromUnitVectors(Tp,T);Nn.applyQuaternion(q);Nn.sub(d.copy(T).multiplyScalar(Nn.dot(T))).normalize()}
    Tp.copy(T); N.push(Nn.clone()); tans.push(T.clone());
  }
  const len=[0]; for(let i=1;i<n;i++)len.push(len[i-1]+P[i].distanceTo(P[i-1]));
  t.N=N; t.T=tans; t.len=len;
}
let SEGF=null;const setSeg=f=>{SEGF=f};const segBaixo=r=>SEGF?SEGF(r):(r>0.3?12:r>0.12?9:r>0.05?6:r>0.03?4:3);
const segAlto=r=>r>0.3?26:r>0.12?18:r>0.05?12:r>0.025?8:6;
// Constrói a malha de pedaços de tubos. alto=true: mais anéis, mais lados e relevo de verdade na superfície.
function malhaTubos(pecas,alto,TC,chaoF){
  chaoF=chaoF||terra;
  const verts=[], P=[];
  let nv=0, ni=0;
  const plano=[];
  for(const pc of pecas){
    const t=pc.t, s=(alto?segAlto:segBaixo)(t.rad[pc.a]), sub=alto?2:1;
    const anel=[];
    for(let i=pc.a;i<=pc.b;i++){
      if(i===pc.b||sub===1){anel.push([i,0]);continue}
      for(let k=0;k<sub;k++) anel.push([i,k/sub]);
    }
    plano.push({pc,s,anel}); nv+=anel.length*(s+1); ni+=(anel.length-1)*s*6;
    if(pc.capa) {nv+=1; ni+=s*3}
  }
  const pos=new Float32Array(nv*3), nor=new Float32Array(nv*3), uv=new Float32Array(nv*2), col=new Float32Array(nv*3), at=new Float32Array(nv), idx=(nv>65535?new Uint32Array(ni):new Uint16Array(ni));
  let v=0,k=0;
  const p=new THREE.Vector3(), Tn=new THREE.Vector3(), Nn=new THREE.Vector3(), B=new THREE.Vector3(), d=new THREE.Vector3();
  const cr=(a,b,c,e,t)=>{const t2=t*t,t3=t2*t;return 0.5*((2*b)+(-a+c)*t+(2*a-5*b+4*c-e)*t2+(-a+3*b-3*c+e)*t3)};
  for(const {pc,s,anel} of plano){
    const t=pc.t, n=t.pts.length, base=v;
    const voltas=Math.max(1,Math.round(2*Math.PI*t.rad[0]/0.45));
    const tint=0.88+((t.pts[0].x*12.9898+t.pts[0].z*78.233)%1+1)%1*0.2;
    for(const [i,f] of anel){
      const i0=Math.max(0,i-1), i2=Math.min(n-1,i+1), i3=Math.min(n-1,i+2);
      const A=t.pts[i0],Bp=t.pts[i],C=t.pts[i2],E=t.pts[i3];
      if(f===0) p.copy(Bp); else p.set(cr(A.x,Bp.x,C.x,E.x,f),cr(A.y,Bp.y,C.y,E.y,f),cr(A.z,Bp.z,C.z,E.z,f));
      const r=t.rad[i]+(t.rad[i2]-t.rad[i])*f, tm=t.tm[i]+(t.tm[i2]-t.tm[i])*f, L=t.len[i]+(t.len[i2]-t.len[i])*f;
      Tn.copy(t.T[i]).lerp(t.T[i2],f).normalize(); Nn.copy(t.N[i]).lerp(t.N[i2],f); Nn.sub(d.copy(Tn).multiplyScalar(Nn.dot(Tn))).normalize();
      B.crossVectors(Tn,Nn);
      const vv=L/0.5;
      let escuro=1; const gy=p.y-chaoF(p.x,p.z); if(gy<0.5) escuro=0.72+0.28*Math.max(0,gy)/0.5;
      for(let j=0;j<=s;j++){
        const a=j/s*Math.PI*2, ca=Math.cos(a), sa=Math.sin(a);
        d.set(Nn.x*ca+B.x*sa,Nn.y*ca+B.y*sa,Nn.z*ca+B.z*sa);
        let rr=r;
        if(alto&&TC) rr=r*(1+(altCasca3(TC,p.x+d.x*r,p.y+d.y*r,p.z+d.z*r,d.x,d.y,d.z)-0.12)*Math.min(0.1,0.016/Math.max(r,0.02)*1.2));
        pos[v*3]=p.x+d.x*rr; pos[v*3+1]=p.y+d.y*rr; pos[v*3+2]=p.z+d.z*rr;
        nor[v*3]=d.x; nor[v*3+1]=d.y; nor[v*3+2]=d.z;
        uv[v*2]=j/s*voltas; uv[v*2+1]=vv;
        const c=tint*escuro, tm_=t.tom; if(Array.isArray(tm_)){col[v*3]=c*tm_[0];col[v*3+1]=c*tm_[1];col[v*3+2]=c*tm_[2]} else {const k=c*(tm_||1);col[v*3]=k;col[v*3+1]=k;col[v*3+2]=k*0.98} at[v]=tm; v++;
      }
    }
    for(let i=0;i<anel.length-1;i++)for(let j=0;j<s;j++){
      const a=base+i*(s+1)+j, b=a+1, c=a+s+1, e=c+1;
      idx[k++]=a;idx[k++]=b;idx[k++]=c;idx[k++]=b;idx[k++]=e;idx[k++]=c;
    }
    if(pc.capa){ // ponta afinada fechada
      const ult=t.pts[pc.b], ctr=v, last=base+(anel.length-1)*(s+1);
      Tn.copy(t.T[pc.b]);
      pos[v*3]=ult.x+Tn.x*t.rad[pc.b]*0.8; pos[v*3+1]=ult.y+Tn.y*t.rad[pc.b]*0.8; pos[v*3+2]=ult.z+Tn.z*t.rad[pc.b]*0.8;
      nor[v*3]=Tn.x;nor[v*3+1]=Tn.y;nor[v*3+2]=Tn.z; uv[v*2]=0; uv[v*2+1]=0; col[v*3]=col[v*3+1]=col[v*3+2]=0.9; at[v]=t.tm[pc.b]; v++;
      for(let j=0;j<s;j++){idx[k++]=ctr;idx[k++]=last+j;idx[k++]=last+j+1}
    }
  }
  const g=new THREE.BufferGeometry();
  g.setAttribute('position',new THREE.BufferAttribute(pos,3));
  g.setAttribute('normal',new THREE.BufferAttribute(nor,3));
  g.setAttribute('uv',new THREE.BufferAttribute(uv,2));
  g.setAttribute('color',new THREE.BufferAttribute(col,3));
  g.setAttribute('aT',new THREE.BufferAttribute(at,1));
  g.setIndex(new THREE.BufferAttribute(idx,1));
  g.computeBoundingSphere();
  return g;
}
// Divide os tubos em pedaços e os pedaços em células de uma grade, para o nível de detalhe por distância.
function particionar(tubes,cel){
  const celulas=new Map();
  for(const t of tubes){
    quadros(t);
    const n=t.pts.length, max=16;
    for(let a=0;a<n-1;a+=max){
      const b=Math.min(n-1,a+max+1), m=t.pts[Math.min(n-1,a+(b-a>>1))];
      const key=Math.floor(m.x/cel)+','+Math.floor(m.z/cel);
      if(!celulas.has(key))celulas.set(key,{key,pecas:[],c:new THREE.Vector3(),n:0,raio:0});
      const C=celulas.get(key); C.pecas.push({t,a,b,capa:b===n-1&&t.kind!=='raiz'});
      for(let i=a;i<=b;i++){C.c.add(t.pts[i]);C.n++}
    }
  }
  for(const C of celulas.values()){
    C.c.divideScalar(C.n); let rr=0;
    for(const pc of C.pecas)for(let i=pc.a;i<=pc.b;i++)rr=Math.max(rr,pc.t.pts[i].distanceTo(C.c)+pc.t.rad[i]);
    C.raio=rr;
  }
  return [...celulas.values()];
}

// ---------- folhas, propágulos e plântulas ----------
function geoCartao(){
  const g=new THREE.PlaneGeometry(1,1); g.rotateX(-Math.PI/2); // plano XZ, normal para cima
  return g;
}
// folha elíptica solta (exportação e plântulas): do pecíolo em x=0 até a ponta em x=1
function geoFolha(){
  const s=new THREE.Shape();
  s.moveTo(0,0); s.lineTo(0.1,0.02); s.bezierCurveTo(0.25,0.15,0.55,0.16,0.8,0.12); s.bezierCurveTo(0.95,0.09,1.0,0.03,1.0,0);
  s.bezierCurveTo(1.0,-0.03,0.95,-0.09,0.8,-0.12); s.bezierCurveTo(0.55,-0.16,0.25,-0.15,0.1,-0.02); s.lineTo(0,0);
  const g=new THREE.ShapeGeometry(s,6); g.rotateX(-Math.PI/2);
  // um pouco dobrada pela nervura, como folha grossa
  const p=g.attributes.position; for(let i=0;i<p.count;i++){const x=p.getX(i), z=p.getZ(i); p.setY(i,0.9*z*z+0.04*Math.sin(Math.PI*x))}
  g.deleteAttribute('uv'); g.computeVertexNormals(); return g;
}
// Propágulo: pendurado em y=0 pelo cálice marrom, corpo verde que engrossa embaixo e termina em ponta. Comprimento 1.
function geoPropagulo(lados){
  const pr=[[0,0.02],[0.03,0.01],[0.045,-0.02],[0.04,-0.06],[0.026,-0.08],[0.028,-0.2],[0.034,-0.45],[0.042,-0.7],[0.045,-0.82],[0.036,-0.92],[0.016,-0.98],[0,-1]].map(([x,y])=>new THREE.Vector2(x,y));
  const g=new THREE.LatheGeometry(pr,lados||10), p=g.attributes.position, c=[];
  for(let i=0;i<p.count;i++){const y=p.getY(i);
    if(y>-0.075) c.push(0.4,0.27,0.16);                                   // cálice
    else {const t=(-y-0.08)/0.92; c.push(0.32-0.05*t,0.46-0.1*t*t,0.16-0.03*t)} } // verde, escurecendo na ponta
  g.setAttribute('color',new THREE.Float32BufferAttribute(c,3));
  g.deleteAttribute('uv'); g.deleteAttribute('normal'); g.computeVertexNormals(); return g;
}

// Cachos de folhas: cada cartão traz rosetas de folhas desenhadas na textura. Saúde baixa e desfolha tiram cartões
// e deixam mais folhas amarelas. Devolve também os propágulos pendurados e as folhinhas das plântulas.
function folhagem(P,G){
  const R=rng32(P.seed*31+5), rnd=(a,b)=>a+(b-a)*R();
  const mats=[], cores=[], tiles=[], tempos=[], pmats=[], pcores=[], ptempos=[], fmats=[], fcores=[], ftempos=[];
  const saude=P.saude??0.9, doente=1-saude;
  const defol=Math.min(0.92,(P.defol??0.1)+doente*0.75), amar=Math.min(0.9,(P.amar??0.08)+doente*0.55);
  const m=new THREE.Matrix4(), q=new THREE.Quaternion(), s=new THREE.Vector3(), X=new THREE.Vector3(), Y=new THREE.Vector3(), Z=new THREE.Vector3(), c=new THREE.Color(), pp=new THREE.Vector3();
  // cor do cartão: verde-escuro lustroso, com manchas da copa mais amareladas ou mais azuladas
  const tinta=(hs,val)=>{c.setRGB((1+0.45*hs)*val,(1+0.06*hs)*val,Math.max(0.25,1-0.5*hs)*val)};
  const nc=P.leaves/10, ls=P.leafScale??1;
  const poe=(x,y,z,nx,ny,nz,sc,t,amarela)=>{
    Y.set(nx,ny,nz).normalize(); X.set(R()-.5,0,R()-.5); X.addScaledVector(Y,-X.dot(Y)); if(X.lengthSq()<1e-6)X.set(1,0,0); X.normalize(); Z.crossVectors(X,Y);
    m.makeBasis(X,Y,Z).scale(s.set(sc,sc,sc)).setPosition(pp.set(x,y,z));
    mats.push(m.clone()); cores.push(c.r,c.g,c.b); tiles.push(R()<0.5?0:1); tempos.push(t);
  };
  for(const t of G.tips){
    const pn=Math.sin(t.p.x*0.31+1.7)*Math.sin(t.p.z*0.37+0.3)+0.5*Math.sin((t.p.x+t.p.z)*0.6);
    const hs0=0.3*pn+rnd(-0.35,0.25), val0=rnd(0.72,1.15), amarela=R()<amar*0.45;
    const nk=Math.floor(nc)+(R()<nc%1?1:0);
    for(let k=0;k<nk;k++){
      if(R()<defol) continue;
      if(amarela) c.setRGB(rnd(1.5,1.8),rnd(1.15,1.3),rnd(0.45,0.6)); else tinta(hs0+rnd(-0.1,0.1),val0*rnd(0.9,1.1));
      const sc=0.56*ls*rnd(0.8,1.2), o=0.16*ls;
      poe(t.p.x+rnd(-o,o)+t.d.x*0.05*k,t.p.y+rnd(-o,o)*0.6-k*0.04*ls,t.p.z+rnd(-o,o)+t.d.z*0.05*k,(R()-.5)*1.4+t.d.x*0.5,1,(R()-.5)*1.4+t.d.z*0.5,sc,t.time);
    }
  }
  // a copa fecha: onde o domo tem vão entre as pontas, cartões preenchem por cima e descem um pouco pela borda
  if(G.tips.length&&P.leaves>0){
    const CEL=1.6, mapa=new Map(), ch=(x,z)=>Math.floor(x/CEL)+','+Math.floor(z/CEL);
    let hmax=0; for(const t of G.tips){const k=ch(t.p.x,t.p.z);let l=mapa.get(k);if(!l)mapa.set(k,l=[]);l.push(t);hmax=Math.max(hmax,t.p.y)}
    const perto=(x,z)=>{let mel=null,md=1.7*1.7;const ix=Math.floor(x/CEL),iz=Math.floor(z/CEL);
      for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++){const l=mapa.get((ix+a)+','+(iz+b));if(!l)continue;for(const t of l){const d=(t.p.x-x)**2+(t.p.z-z)**2;if(d<md){md=d;mel=t}}}return mel};
    let lim=1; for(const t of G.tips) lim=Math.max(lim,Math.hypot(t.p.x,t.p.z));
    const PASSO=(P.budget||9000)<6000?1.0:0.8, fol=Math.min(1.5,P.leaves/18);
    for(let gx=-lim;gx<=lim;gx+=PASSO)for(let gz=-lim;gz<=lim;gz+=PASSO){
      const x=gx+rnd(-0.5,0.5)*PASSO, z=gz+rnd(-0.5,0.5)*PASSO;
      const t=perto(x,z); if(!t||R()<defol) continue;
      const pn=Math.sin(x*0.31+1.7)*Math.sin(z*0.37+0.3), hs=0.3*pn+rnd(-0.35,0.25), val=rnd(0.7,1.1);
      const nk=Math.round((1.6+R()*1.4)*fol);
      for(let k=0;k<nk;k++){
        if(R()<amar*0.25) c.setRGB(rnd(1.5,1.8),rnd(1.15,1.3),rnd(0.45,0.6)); else tinta(hs+rnd(-0.1,0.1),val*rnd(0.9,1.1));
        const y=t.p.y+rnd(-0.15,0.35)-k*rnd(0.15,0.35)*ls;
        poe(x+rnd(-0.4,0.4),y,z+rnd(-0.4,0.4),(R()-.5)*1.2,1,(R()-.5)*1.2,0.6*ls*rnd(0.85,1.2),t.time+0.15);
      }
    }
  }
  // propágulos pendurados e espetados na lama
  for(const pr of G.props){
    q.setFromUnitVectors(new THREE.Vector3(0,-1,0),pr.d); q.multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0,1,0),rnd(0,6.283)));
    m.compose(pr.p,q,s.set(pr.L,pr.L,pr.L));
    const v=rnd(0.85,1.1); pmats.push(m.clone()); pcores.push(v,v*rnd(0.95,1.05),v); ptempos.push(pr.time);
    pr.M=m.clone();
  }
  // folhinhas das plântulas (folhas soltas de verdade, para ver de perto)
  for(const pl of G.plantulas){
    const pares=Math.max(1,pl.n>>1);
    for(let i=0;i<pares;i++)for(const lado of [0,Math.PI]){
      const a=pl.yaw+i*Math.PI/2+lado+rnd(-0.2,0.2), sc=0.11*pl.esc*(1-0.18*i)*rnd(0.85,1.15), sobe=rnd(0.2,0.6);
      q.setFromEuler(new THREE.Euler(0,-a,sobe,'YZX'));
      m.compose(pp.set(pl.p.x,pl.p.y-i*0.02,pl.p.z),q,s.set(sc,sc,sc));
      fmats.push(m.clone()); const g=rnd(0.85,1.15); fcores.push(0.2*g,0.42*g,0.12*g); ftempos.push(pl.time);
    }
  }
  return {mats,cores,tiles,tempos,pmats,pcores,ptempos,fmats,fcores,ftempos};
}

function distEnquadrar(cam,center,dir,pts,fill){
  const p=new THREE.Vector3();
  const m=dist=>{
    cam.position.copy(center).addScaledVector(dir,dist); cam.lookAt(center); cam.updateMatrixWorld(); cam.updateProjectionMatrix();
    let mx=0;
    for(const v of pts){ p.copy(v).applyMatrix4(cam.matrixWorldInverse); if(-p.z<cam.near) return 1e9; p.applyMatrix4(cam.projectionMatrix); mx=Math.max(mx,Math.abs(p.x),Math.abs(p.y)); }
    return mx;
  };
  let lo=0.5, hi=5000;
  for(let i=0;i<50;i++){const mid=(lo+hi)/2; if(m(mid)>fill) lo=mid; else hi=mid}
  m(hi); return hi;
}

// ---------- mundo (cena, materiais, nível de detalhe) ----------
function criarMundo(renderer,opt){
  opt=opt||{}; const MOB=!!opt.mobile;
  const scene=new THREE.Scene();
  const CEU=new THREE.Color('#dfeee9');
  scene.fog=new THREE.Fog(CEU,40,200);
  const aniso=Math.min(8,renderer.capabilities.getMaxAnisotropy());
  const dtex=(data,W,H,srgb,rep,lv)=>{
    const t=new THREE.DataTexture(data,W,H,THREE.RGBAFormat);
    if(lv){t.mipmaps=lv;t.generateMipmaps=false}else t.generateMipmaps=true;
    t.wrapS=t.wrapT=rep?THREE.RepeatWrapping:THREE.ClampToEdgeWrapping;
    t.minFilter=THREE.LinearMipmapLinearFilter; t.magFilter=THREE.LinearFilter; t.anisotropy=aniso;
    if(srgb) t.colorSpace=THREE.SRGBColorSpace;
    t.needsUpdate=true; return t;
  };
  const TC=texCasca(512), TF=texFolhas(MOB?256:512), TG=texChao(MOB?512:1024);
  const tCasca=dtex(TC.cor,512,512,true,true), nCasca=dtex(TC.normal,512,512,false,true), rCasca=dtex(TC.rug,512,512,false,true);
  const tFolha=dtex(TF.rgba,TF.W,TF.H,true,false,mips(TF.rgba,TF.W,TF.H,true));
  const tChao=dtex(TG.cor,TG.N,TG.N,true,true), nChao=dtex(TG.normal,TG.N,TG.N,false,true);
  // relevo das folhas secas, para deslocar a malha do chão perto da câmera
  const dd=new Uint8Array(TG.N*TG.N*4);
  {let lo=1e9,hi=-1e9;for(const v of TG.alt){if(v<lo)lo=v;if(v>hi)hi=v}for(let i=0;i<TG.alt.length;i++){const q=(TG.alt[i]-lo)/(hi-lo||1)*255;dd[i*4]=dd[i*4+1]=dd[i*4+2]=q;dd[i*4+3]=255}}
  const tDisp=dtex(dd,TG.N,TG.N,false,true); tDisp.generateMipmaps=false; tDisp.minFilter=THREE.LinearFilter; tDisp.anisotropy=1;

  // ruído e segunda amostra girada: quebram a repetição do chão sem criar costura
  const GLSL_RUIDO=`float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.0-2.0*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
vec2 uvB(vec2 w){const float c=0.6967,s=0.7174;return mat2(c,s,-s,c)*w/3.3+vec2(0.37,0.61);}
float pesoB(vec2 w){return smoothstep(0.38,0.62,vn(w*0.12)*0.7+vn(w*0.37)*0.3);}
vec3 rotN(vec3 n){const float c=0.6967,s=0.7174;return vec3(mat2(c,-s,s,c)*n.xy,n.z);}
`;
  const uGrow={value:1e9};
  const U={nivel:{value:-0.35},mareAlta:{value:1.0},ceuTopo:{value:new THREE.Color('#8fc0e0')},ceuHor:{value:new THREE.Color('#dfeee9')},tempo:{value:0},vento:{value:1},perto:{value:new THREE.Vector3(0,0,0)},ext:{value:60},fade:{value:new THREE.Vector2(MOB?45:72,MOB?58:90)},fora:{value:new THREE.Vector4(0,0,0,0)},raio:{value:60},molhado:{value:0}};
  const DITHER='fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(0.06711056,0.00583715))))';
  const CORREDOR=`if(uFora.w>0.5){vec3 dA=uFora.xyz-cameraPosition;float L=length(dA);dA/=L;vec3 rl=cI-cameraPosition;float tt=dot(rl,dA);float lat=length(rl-dA*tt);if(tt>-4.0&&tt<L-uRaio*0.5&&lat<uRaio*1.15+6.0)vFade=0.0;if(distance(cI.xz,uFora.xz)<uRaio+6.0)vFade=0.0;}`;
  // o: inst (instâncias), tile (atlas de folhas), vento, viz (cajueiros vizinhos: some com a distância), terraLocal (pé acompanha o terreno)
  const cresce=(mat,o)=>{
    o=o||{};
    mat.onBeforeCompile=sh=>{
      Object.assign(sh.uniforms,{uGrow,uTempo:U.tempo,uVento:U.vento,uFade:U.fade,uFora:U.fora,uRaio:U.raio});
      let vd='attribute float aT;\nvarying float vT;\nvarying float vFade;\nuniform float uTempo;\nuniform float uVento;\nuniform vec2 uFade;\nuniform vec4 uFora;\nuniform float uRaio;';
      if(o.tile) vd+='\nattribute float aTile;';
      if(o.vento) vd+='\nattribute float aFase;';
      if(o.terraLocal) vd+='\n'+GLSL_TERRA;
      let bv='#include <begin_vertex>\nvT=aT;\nvFade=1.0;';
      if(o.vento) bv+=`\n{float ph=aFase*6.2832;float s1=sin(uTempo*1.6+ph),s2=sin(uTempo*2.7+ph*1.3);transformed+=vec3(s1*0.6,s2*0.35,cos(uTempo*1.2+ph))*${o.ampV}*uVento;transformed.y+=sin(uTempo*5.5+ph*3.0+uv.x*3.0)*${o.ampF}*uVento*(uv.x-0.5);}`;
      if(o.viz){
        bv+='\n{\n#ifdef USE_INSTANCING\nmat4 mI=modelMatrix*instanceMatrix;\n#else\nmat4 mI=modelMatrix;\n#endif\nvec3 cI=(mI*vec4(0.0,0.0,0.0,1.0)).xyz;';
        if(o.terraLocal) bv+='\nvec3 wv=(mI*vec4(transformed,1.0)).xyz;float wg=1.0-smoothstep(0.4,3.0,transformed.y);transformed.y+=(terra(wv.xz)-terra(cI.xz))*wg/length(mI[1].xyz);';
        bv+='\nfloat dC=distance(cI.xz,cameraPosition.xz);vFade=1.0-smoothstep(uFade.x,uFade.y,dC);'+CORREDOR+'}';
      }
      sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\n'+vd).replace('#include <begin_vertex>',bv);
      if(o.tile) sh.vertexShader=sh.vertexShader.replace('#include <uv_vertex>','#include <uv_vertex>\n#ifdef USE_MAP\nvMapUv.x=vMapUv.x*0.5+aTile*0.5;\n#endif\n#ifdef USE_EMISSIVEMAP\nvEmissiveMapUv.x=vEmissiveMapUv.x*0.5+aTile*0.5;\n#endif');
      sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nuniform float uGrow;\nvarying float vT;\nvarying float vFade;').replace('#include <clipping_planes_fragment>','#include <clipping_planes_fragment>\nif(vT>uGrow) discard;'+(o.viz?'\nif(vFade<'+DITHER+') discard;':''));
      if(o.tile) sh.fragmentShader=sh.fragmentShader.replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\ntotalEmissiveRadiance*=gl_FrontFacing?0.12:1.0;\n#if defined(USE_COLOR)||defined(USE_COLOR_ALPHA)\ntotalEmissiveRadiance*=vColor.rgb;\n#endif');
    };
    mat.customProgramCacheKey=()=>'cresce'+JSON.stringify(o);
    return mat;
  };
  const pCasca={map:tCasca,normalMap:nCasca,normalScale:new THREE.Vector2(1.1,1.1),roughnessMap:rCasca,roughness:1,vertexColors:true};
  const pFolha={map:tFolha,alphaTest:0.5,side:THREE.DoubleSide,roughness:0.36,emissive:new THREE.Color('#ffffff'),emissiveMap:tFolha,emissiveIntensity:0.45};
  const VENTO={vento:true,ampV:'0.045',ampF:'0.05'};
  const matCasca=cresce(new THREE.MeshStandardMaterial(pCasca));
  const matFolha=cresce(new THREE.MeshStandardMaterial(pFolha),{inst:true,tile:true,...VENTO});
  // propágulo: cores do próprio vértice (cálice marrom, corpo verde) vezes a cor da instância
  const matProp=cresce(new THREE.MeshStandardMaterial({vertexColors:true,roughness:0.42}),{inst:true});
  // folhinhas das plântulas: folhas de verdade, verde brilhante
  const matFolhaS=cresce(new THREE.MeshStandardMaterial({roughness:0.36,side:THREE.DoubleSide}),{inst:true});
  const depCasca=cresce(new THREE.MeshDepthMaterial({depthPacking:THREE.RGBADepthPacking}));
  const depFolha=cresce(new THREE.MeshDepthMaterial({depthPacking:THREE.RGBADepthPacking,map:tFolha,alphaTest:0.5}),{inst:true,tile:true,...VENTO});
  // cajueiros vizinhos
  const VV={vento:true,ampV:'0.035',ampF:'0.04'};
  const matCascaV=cresce(new THREE.MeshStandardMaterial(pCasca),{viz:true,terraLocal:true});
  // casca: lida pela posição no mundo, projetada nos três eixos e misturada pela normal (triplanar).
  // Assim a textura continua igual de um galho para o outro, nas junções e onde o galho afina: não há costura.
  // Com chuva, escurece e brilha.
  const GLSL_TRI=`#define TRI_K ${(1/TILE_CASCA).toFixed(5)}
vec3 triW(vec3 n){vec3 w=abs(n);w*=w;w*=w;return w/(w.x+w.y+w.z);}
vec4 tri(sampler2D t,vec3 p,vec3 w){p*=TRI_K;return texture2D(t,p.zy+vec2(0.31,0.17))*w.x+texture2D(t,p.xz)*w.y+texture2D(t,p.xy+vec2(0.57,0.43))*w.z;}
`;
  const casca=mat=>{const ob=mat.onBeforeCompile, ck=mat.customProgramCacheKey;
    mat.onBeforeCompile=sh=>{ob(sh); sh.uniforms.uMolhado=U.molhado; sh.uniforms.uNivel=U.nivel; sh.uniforms.uMareAlta=U.mareAlta;
      sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vWc;\nvarying vec3 vWn;').replace('#include <project_vertex>','#include <project_vertex>\n{\n#ifdef USE_INSTANCING\nmat4 mW_=modelMatrix*instanceMatrix;\n#else\nmat4 mW_=modelMatrix;\n#endif\nvWc=(mW_*vec4(transformed,1.0)).xyz;vWn=normalize(mat3(mW_)*objectNormal);\n}');
      sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nuniform float uMolhado;\nuniform float uNivel;\nuniform float uMareAlta;\nvarying vec3 vWc;\nvarying vec3 vWn;\n'+GLSL_RUIDO+GLSL_TRI+GLSL_TERRA)
        .replace('#include <clipping_planes_fragment>','#include <clipping_planes_fragment>\nvec3 nW_=normalize(vWn), wT_=triW(nW_);\nfloat wet_=0.0;')
        .replace('#include <map_fragment>','#ifdef USE_MAP\ndiffuseColor*=tri(map,vWc,wT_);\n#endif\ndiffuseColor.rgb*=0.9+0.2*vn(vWc.xz*0.35+vWc.y*0.27);\ndiffuseColor.rgb*=1.0-0.4*uMolhado;\n{float hg_=vWc.y-terra(vWc.xz);float lama_=1.0-smoothstep(0.03,0.28+0.22*vn(vWc.xz*2.7+vWc.y*1.3),hg_);float mare_=1.0-smoothstep(uMareAlta-0.15,uMareAlta+0.15,hg_+0.3*(vn(vWc.xz*1.7+vWc.y*0.9)-0.5));diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(0.7,0.69,0.62),mare_);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(0.37,0.32,0.26),lama_*0.85);wet_=1.0-smoothstep(uNivel-0.05,uNivel+0.45,vWc.y);diffuseColor.rgb*=1.0-0.3*wet_;}')
        .replace('#include <normal_fragment_maps>',`#ifdef USE_NORMALMAP
{vec3 p_=vWc*TRI_K;
 vec3 tX=texture2D(normalMap,p_.zy+vec2(0.31,0.17)).xyz*2.0-1.0, tY=texture2D(normalMap,p_.xz).xyz*2.0-1.0, tZ=texture2D(normalMap,p_.xy+vec2(0.57,0.43)).xyz*2.0-1.0;
 tX.xy*=normalScale; tY.xy*=normalScale; tZ.xy*=normalScale;
 tX=vec3(tX.xy+nW_.zy,abs(tX.z)*nW_.x); tY=vec3(tY.xy+nW_.xz,abs(tY.z)*nW_.y); tZ=vec3(tZ.xy+nW_.xy,abs(tZ.z)*nW_.z);
 vec3 wn_=normalize(tX.zyx*wT_.x+tY.xzy*wT_.y+tZ.xyz*wT_.z);
 normal=normalize((viewMatrix*vec4(wn_,0.0)).xyz);}
#endif`)
        .replace('#include <roughnessmap_fragment>','float roughnessFactor = roughness;\n#ifdef USE_ROUGHNESSMAP\nroughnessFactor*=tri(roughnessMap,vWc,wT_).g;\n#endif\nroughnessFactor*=1.0-0.6*max(uMolhado,wet_);');
      if(!sh.fragmentShader.includes('tri(map,vWc')||!sh.fragmentShader.includes('tX.zyx')||!sh.fragmentShader.includes('tri(roughnessMap')) console.warn('casca: trechos do shader mudaram');
    };
    mat.customProgramCacheKey=()=>ck()+'casca3';
  };
  casca(matCasca); casca(matCascaV);
  const matFolhaV=cresce(new THREE.MeshStandardMaterial({...pFolha,vertexColors:true}),{tile:true,viz:true,...VV});
  const matFolhaA=cresce(new THREE.MeshStandardMaterial({...pFolha,vertexColors:true}),{tile:true,...VV});

  // céu
  const sky=new THREE.SphereGeometry(1500,32,16), sc=[], top=new THREE.Color('#8fc0e0'), hor=CEU.clone();
  for(let i=0;i<sky.attributes.position.count;i++){const y=sky.attributes.position.getY(i)/1500;const c=hor.clone().lerp(top,Math.max(0,y)**0.5);sc.push(c.r,c.g,c.b)}
  sky.setAttribute('color',new THREE.Float32BufferAttribute(sc,3));
  scene.add(new THREE.Mesh(sky,new THREE.MeshBasicMaterial({vertexColors:true,side:THREE.BackSide,fog:false,depthWrite:false})));

  // chão: altura do terreno calculada no shader (a mesma conta de terra() no JS)
  const matChao=(perto)=>{
    const m=new THREE.MeshStandardMaterial({map:tChao,normalMap:nChao,normalScale:new THREE.Vector2(1.2,1.2),roughness:0.95});
    if(!perto){m.polygonOffset=true;m.polygonOffsetFactor=2;m.polygonOffsetUnits=6}
    m.onBeforeCompile=sh=>{
      Object.assign(sh.uniforms,{uPerto:U.perto,uExt:U.ext,uDisp:{value:tDisp},uMasc:U.masc,uRM:U.rm,uMolhado:U.molhado,uNivel:U.nivel});
      sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\n'+GLSL_TERRA+'\n'+GLSL_RUIDO+'\nuniform vec3 uPerto;\nuniform float uExt;\nuniform sampler2D uDisp;\nvarying vec2 vW;\nvarying float vH;')
        .replace('#include <beginnormal_vertex>','vec2 pw=(modelMatrix*vec4(position,1.0)).xz;\nfloat hc=terra(pw);\nconst float e_=0.35;\nvec3 objectNormal=normalize(vec3(terra(pw-vec2(e_,0.0))-terra(pw+vec2(e_,0.0)),2.0*e_,terra(pw-vec2(0.0,e_))-terra(pw+vec2(0.0,e_))));\n#ifdef USE_TANGENT\nvec3 objectTangent=vec3(1.0,0.0,0.0);\n#endif')
        .replace('#include <begin_vertex>','vec3 transformed=vec3(position.x,position.y+hc,position.z);\nfloat q_=max(abs(pw.x-uPerto.x),abs(pw.y-uPerto.y));\n'
          +(perto?'float fd_=1.0-smoothstep(uPerto.z*0.4,uPerto.z-2.5,q_);\ntransformed.y+=(mix(texture2D(uDisp,pw/4.0).r,texture2D(uDisp,uvB(pw)).r,pesoB(pw))-0.25)*0.09*fd_;\n'
                 :'if(uPerto.z>0.0) transformed.y-=0.22*(1.0-smoothstep(uPerto.z-3.5,uPerto.z-2.0,q_));\n')
          +'#ifdef USE_MAP\nvMapUv=pw/4.0;\n#endif\n#ifdef USE_NORMALMAP\nvNormalMapUv=pw/4.0;\n#endif\nvW=pw;vH=hc;');
      const mapA='texture2D( map, vMapUv )', nA='vec3 mapN = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;';
      if(!THREE.ShaderChunk.map_fragment.includes(mapA)||!THREE.ShaderChunk.normal_fragment_maps.includes(nA)) console.warn('chão: trechos do shader mudaram');
      const mapF=THREE.ShaderChunk.map_fragment.replace(mapA,'mix(texture2D( map, vMapUv ),texture2D( map, uvB(vW) ),pesoB(vW))')
        +'\n{float mv=vn(vW*0.045)*0.6+vn(vW*0.17+7.3)*0.4;diffuseColor.rgb*=mix(vec3(0.86,0.84,0.86),vec3(1.1,1.06,0.98),mv);}';
      const norF=THREE.ShaderChunk.normal_fragment_maps.replace(nA,'vec3 mapN = mix(texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0, rotN(texture2D( normalMap, uvB(vW) ).xyz * 2.0 - 1.0), pesoB(vW));');
      sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nvarying vec2 vW;\nvarying float vH;\nuniform float uNivel;\nuniform sampler2D uMasc;\nuniform float uRM;\nuniform float uMolhado;\n'+GLSL_RUIDO).replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\n{float wt_=1.0-smoothstep(uNivel+0.02,uNivel+0.6,vH);roughnessFactor*=1.0-0.5*uMolhado-0.6*wt_;diffuseColor.rgb*=1.0-0.3*uMolhado-0.3*wt_;}').replace('#include <normal_fragment_maps>',norF).replace('#include <map_fragment>',mapF+'\n{float fo=texture2D(uMasc,vW/(2.0*uRM)+0.5).r;float ar=(1.0-fo)*(0.3+0.12*sin(vW.x*0.031+1.3)*sin(vW.y*0.027+0.4));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(0.55,0.5,0.42)*(0.96+0.08*diffuseColor.g),ar);}');
    };
    m.customProgramCacheKey=()=>'chao'+perto;
    return m;
  };
  // longe: malha em anéis, fina embaixo da árvore e mais aberta até o horizonte
  const gLonge=(()=>{
    const raios=[0]; let r=0; while(r<60){r+=0.6;raios.push(r)} while(r<1500){r*=MOB?1.045:1.03;raios.push(r)}
    const S=MOB?160:256, pos=[], uv=[], idx=[];
    pos.push(0,0,0); uv.push(0,0);
    for(let i=1;i<raios.length;i++)for(let j=0;j<S;j++){const a=j/S*Math.PI*2;pos.push(Math.cos(a)*raios[i],0,Math.sin(a)*raios[i]);uv.push(0,0)}
    for(let j=0;j<S;j++)idx.push(0,1+(j+1)%S,1+j);
    for(let i=1;i<raios.length-1;i++)for(let j=0;j<S;j++){const a=1+(i-1)*S+j,b=1+(i-1)*S+(j+1)%S,c=a+S,d=b+S;idx.push(a,b,c,b,d,c)}
    const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3)); g.setAttribute('normal',new THREE.Float32BufferAttribute(pos.map((v,i)=>i%3===1?1:0),3)); g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
    g.setIndex(idx); g.boundingSphere=new THREE.Sphere(new THREE.Vector3(),1600); return g;
  })();
  const chao=new THREE.Mesh(gLonge,matChao(false)); chao.receiveShadow=true; chao.frustumCulled=false; scene.add(chao);
  // perto: grade fina que acompanha a câmera, presa a múltiplos do espaçamento para não "nadar"
  const LP=MOB?24:36, NP=MOB?128:256, PASSO=LP/NP;
  const gPerto=new THREE.PlaneGeometry(LP,LP,NP,NP); gPerto.rotateX(-Math.PI/2);
  const perto=new THREE.Mesh(gPerto,matChao(true)); perto.receiveShadow=true; perto.frustumCulled=false; scene.add(perto);


  // água: um plano no nível da maré. Cor e transparência saem da fundura (nível menos o terreno, a mesma conta do chão),
  // com ondinhas que andam e o reflexo do céu quando se olha de lado.
  const matAgua=new THREE.MeshStandardMaterial({color:'#ffffff',roughness:0.07,metalness:0,transparent:true,depthWrite:false});
  matAgua.onBeforeCompile=sh=>{
    Object.assign(sh.uniforms,{uNivel:U.nivel,uTempo:U.tempo,uCeuT:U.ceuTopo,uCeuH:U.ceuHor});
    sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nvarying vec2 vA;').replace('#include <begin_vertex>','#include <begin_vertex>\nvA=(modelMatrix*vec4(position,1.0)).xz;');
    sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\n'+GLSL_TERRA+'\n'+GLSL_RUIDO+'\nvarying vec2 vA;\nuniform float uNivel;\nuniform float uTempo;\nuniform vec3 uCeuT;\nuniform vec3 uCeuH;')
      .replace('#include <color_fragment>',`#include <color_fragment>
float fu_=uNivel-terra(vA);
if(fu_<-0.03) discard;
diffuseColor.rgb=mix(vec3(0.4,0.36,0.26),vec3(0.2,0.19,0.13),smoothstep(0.0,0.9,fu_));
diffuseColor.a=0.3+0.62*smoothstep(0.0,0.75,fu_);`)
      .replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
{vec2 q_=vA*1.3+vec2(uTempo*0.15,uTempo*0.09), q2_=vA*3.3-vec2(uTempo*0.21,-uTempo*0.13); const float e_=0.06;
 float h0_=vn(q_)+0.5*vn(q2_), hx_=vn(q_+vec2(e_,0.0))+0.5*vn(q2_+vec2(e_,0.0)), hz_=vn(q_+vec2(0.0,e_))+0.5*vn(q2_+vec2(0.0,e_));
 vec3 nw_=normalize(vec3(-(hx_-h0_)/e_*0.06,1.0,-(hz_-h0_)/e_*0.06));
 normal=normalize((viewMatrix*vec4(nw_,0.0)).xyz);}`)
      .replace('#include <opaque_fragment>',`{float fr_=pow(1.0-max(dot(normal,normalize(vViewPosition)),0.0),5.0)*0.42+0.03;
 vec3 ceu_=mix(uCeuH,uCeuT,0.3); outgoingLight=mix(outgoingLight,ceu_,fr_); diffuseColor.a=max(diffuseColor.a,fr_*0.92);}
#include <opaque_fragment>`);
    if(!sh.fragmentShader.includes('fu_')||!sh.fragmentShader.includes('nw_')||!sh.fragmentShader.includes('fr_')) console.warn('água: trechos do shader mudaram');
  };
  matAgua.customProgramCacheKey=()=>'agua1';
  const agua=new THREE.Mesh(gLonge,matAgua); agua.frustumCulled=false; agua.receiveShadow=true; agua.renderOrder=2; agua.position.y=U.nivel.value; scene.add(agua);

  const hemi=new THREE.HemisphereLight('#eaf3ff','#9c8c72',1.3); scene.add(hemi);
  const sol=new THREE.DirectionalLight('#fff0d2',3.4); sol.castShadow=true;
  const SM=MOB?2048:4096; sol.shadow.mapSize.set(SM,SM); sol.shadow.bias=-0.0003; sol.shadow.normalBias=0.03;
  scene.add(sol,sol.target);
  const dirSol=new THREE.Vector3(0.45,1,0.3).normalize();

  const gCart=geoCartao(), gFol=geoFolha(), gProp=geoPropagulo(10);
  const GFIX=[gCart,gFol,gProp];

  // ---------- mangues vizinhos: quatro modelos, repetidos com outra rotação e tamanho ----------
  const VARS=[{seed:11,height:7,tInc:0.25,susp:0.3,rN:0.6,rEsp:0.5,gGrand:0.5},
    {seed:23,height:8.5,tInc:0.6,susp:0.7,rN:0.75,rEsp:0.65,gAng:0.45,aDens:0.5},
    {seed:37,height:6,tInc:0.15,susp:0.15,rN:0.5,rEsp:0.45,gAng:0.7,aPend:0.35},
    {seed:53,height:9,tInc:0.45,susp:0.5,rN:0.85,rEsp:0.7,gGrand:0.7,aDens:0.3}];
  const BASEV={mat:0.9,saude:0.9,thick:1,tCurv:0.5,gMed:0.45,gPeq:0.65,gAng:0.55,gComp:1,poda:0.1,seco:0.25,rLarg:0.8,rAng:0.5,rCurv:0.5,rTrop:0.35,rRam:0.45,mare:0.6,
    aComp:0.7,aEsp:0.6,aDens:0.3,aPend:0.15,emar:0.35,maxFill:30,leaves:MOB?16:22,leafScale:1,amar:0.08,defol:0.1,prop:0,plant:0,budget:MOB?800:1300,maxRaiz:MOB?130:220,depthMax:4,kink:0.45,cel:10};
  const variantes=VARS.map(p=>{
    const P={...BASEV,...p}, G=gerar(P), pecas=particionar(G.tubes,1000).flatMap(C=>C.pecas);
    const gT=malhaTubos(pecas,false,null,()=>0); gT.attributes.aT.array.fill(-1);
    const F=folhagem(P,G), n=F.mats.length, cp=gCart.attributes.position, cu=gCart.attributes.uv, ci=gCart.index, nv=cp.count;
    const pos=new Float32Array(n*nv*3), nor=new Float32Array(n*nv*3), uv=new Float32Array(n*nv*2), col=new Float32Array(n*nv*3), til=new Float32Array(n*nv), fas=new Float32Array(n*nv), at=new Float32Array(n*nv).fill(-1), idx=new Uint32Array(n*ci.count);
    const v=new THREE.Vector3(), nm=new THREE.Matrix3(), R=rng32(p.seed);
    for(let i=0;i<n;i++){
      const M=F.mats[i]; nm.getNormalMatrix(M); const f=R();
      for(let j=0;j<nv;j++){const o=i*nv+j;v.fromBufferAttribute(cp,j).applyMatrix4(M);pos.set([v.x,v.y,v.z],o*3);v.set(0,1,0).applyMatrix3(nm).normalize();nor.set([v.x,v.y,v.z],o*3);uv[o*2]=cu.getX(j);uv[o*2+1]=cu.getY(j);col.set([F.cores[i*3],F.cores[i*3+1],F.cores[i*3+2]],o*3);til[o]=F.tiles[i];fas[o]=f}
      for(let j=0;j<ci.count;j++)idx[i*ci.count+j]=ci.getX(j)+i*nv;
    }
    const gF=new THREE.BufferGeometry();
    for(const [k,a,s] of [['position',pos,3],['normal',nor,3],['uv',uv,2],['color',col,3],['aTile',til,1],['aFase',fas,1],['aT',at,1]]) gF.setAttribute(k,new THREE.BufferAttribute(a,s));
    gF.setIndex(new THREE.BufferAttribute(idx,1)); gF.computeBoundingSphere();
    gT.computeBoundingBox(); gF.computeBoundingBox();
    const bb=gT.boundingBox.clone().union(gF.boundingBox);
    const R0=Math.max(bb.max.x,-bb.min.x,bb.max.z,-bb.min.z)+0.5;
    return {gT,gF,R:R0,top:bb.max.y,tris:gT.index.count/3+n*2};
  });
  const CAP=MOB?110:240;
  const viz=variantes.map(V=>{
    const t=new THREE.InstancedMesh(V.gT,matCascaV,CAP), f=new THREE.InstancedMesh(V.gF,matFolhaV,CAP);
    for(const m of [t,f]){m.count=0;m.frustumCulled=false;m.receiveShadow=true;scene.add(m)}
    return {t,f};
  });
  // atlas de billboards: cada modelo fotografado de 8 lados, com a mesma luz
  const NA=8, TW=MOB?128:256, TH=TW/2, LINHAS=4;
  const rt=new THREE.WebGLRenderTarget(NA*TW,LINHAS*TH,{minFilter:THREE.LinearMipmapLinearFilter,magFilter:THREE.LinearFilter,generateMipmaps:true});
  {
    const cena=new THREE.Scene(), h=new THREE.HemisphereLight('#eaf3ff','#b09c78',1.3), s=new THREE.DirectionalLight('#fff0d2',3.4);
    s.position.copy(dirSol).multiplyScalar(60); s.castShadow=true; s.shadow.mapSize.set(1024,1024); s.shadow.bias=-0.0004; s.shadow.normalBias=0.04;
    Object.assign(s.shadow.camera,{left:-30,right:30,top:30,bottom:-30,near:1,far:200}); s.shadow.camera.updateProjectionMatrix();
    cena.add(h,s,s.target);
    const cc=new THREE.Color(), ca=renderer.getClearAlpha(); renderer.getClearColor(cc);
    renderer.setClearColor(0x000000,0);
    variantes.forEach((V,vi)=>{
      const mt=new THREE.Mesh(V.gT,matCasca), mf=new THREE.Mesh(V.gF,matFolhaA); mt.castShadow=mt.receiveShadow=mf.castShadow=mf.receiveShadow=true; mf.customDepthMaterial=depFolha; cena.add(mt,mf);
      const R=V.R, cam=new THREE.OrthographicCamera(-R,R,R-0.6,-0.6,1,400);
      for(let k=0;k<NA;k++){
        const a=k/NA*Math.PI*2; cam.position.set(Math.sin(a)*150,0,Math.cos(a)*150); cam.lookAt(0,0,0); cam.updateMatrixWorld();
        rt.viewport.set(k*TW,vi*TH,TW,TH); rt.scissor.set(k*TW,vi*TH,TW,TH); rt.scissorTest=true;
        renderer.setRenderTarget(rt); renderer.clear(); renderer.render(cena,cam);
      }
      cena.remove(mt,mf);
    });
    renderer.setRenderTarget(null); renderer.setClearColor(cc,ca);
    s.shadow.map&&s.shadow.map.dispose();
  }
  const gBB=new THREE.InstancedBufferGeometry(); {const q=new THREE.PlaneGeometry(1,1); q.translate(0,0.5,0); gBB.index=q.index; gBB.setAttribute('position',q.attributes.position); gBB.setAttribute('uv',q.attributes.uv); gBB.setAttribute('normal',q.attributes.normal)}
  const matBB=new THREE.MeshBasicMaterial({map:rt.texture,alphaTest:0.45,side:THREE.DoubleSide});
  matBB.onBeforeCompile=sh=>{
    Object.assign(sh.uniforms,{uFade:U.fade,uFora:U.fora,uRaio:U.raio});
    sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nattribute vec3 aPos;\nattribute vec2 aDim;\nattribute float aRot;\nattribute float aVar;\nuniform vec2 uFade;\nuniform vec4 uFora;\nuniform float uRaio;\nvarying float vFade;')
      .replace('#include <uv_vertex>',`#include <uv_vertex>\n{vec3 tc=cameraPosition-aPos;float an=atan(tc.x,tc.z)-aRot;float k=mod(floor(an/6.2831853*${NA}.0+0.5),${NA}.0);vMapUv=(uv+vec2(k,aVar))/vec2(${NA}.0,${LINHAS}.0);}`)
      .replace('#include <project_vertex>','vec3 cw=cameraPosition-aPos;vec3 rg=normalize(vec3(cw.z,0.0,-cw.x));vec3 wp=aPos+rg*(position.x*aDim.x)+vec3(0.0,position.y*aDim.y,0.0);vec4 mvPosition=viewMatrix*vec4(wp,1.0);gl_Position=projectionMatrix*mvPosition;\n{vec3 cI=aPos;float dC=distance(cI.xz,cameraPosition.xz);vFade=smoothstep(uFade.x,uFade.y,dC);'+CORREDOR+'}');
    sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nvarying float vFade;').replace('#include <clipping_planes_fragment>','#include <clipping_planes_fragment>\nif(vFade<'+DITHER+') discard;');
  };
  matBB.customProgramCacheKey=()=>'bb';
  const bb=new THREE.Mesh(gBB,matBB); bb.frustumCulled=false; scene.add(bb);
  let lugares=[], ultViz=new THREE.Vector3(1e9,0,0), quadroViz=0;
  const NM=MOB?512:1024, RM=MOB?700:1150, mascDados=new Uint8Array(NM*NM*4);
  const tMasc=new THREE.DataTexture(mascDados,NM,NM,THREE.RGBAFormat); tMasc.magFilter=tMasc.minFilter=THREE.LinearFilter; tMasc.generateMipmaps=false;
  U.masc={value:tMasc}; U.rm={value:RM};
  function pintaMasc(ext){
    mascDados.fill(0); const px=NM/(2*RM);
    const roda=(x,z,r)=>{const cx=(x/(2*RM)+0.5)*NM, cz=(z/(2*RM)+0.5)*NM, rr=r*px;
      for(let j=Math.max(0,Math.floor(cz-rr-2));j<=Math.min(NM-1,cz+rr+2);j++)for(let i=Math.max(0,Math.floor(cx-rr-2));i<=Math.min(NM-1,cx+rr+2);i++){
        const d=Math.hypot(i-cx,j-cz)/rr, v=255*(1-smooth(0.7,1.05,d)), o=(j*NM+i)*4; if(v>mascDados[o])mascDados[o]=v}};
    roda(0,0,ext*0.95);
    for(const L of lugares) roda(L.x,L.z,variantes[L.v].R*L.s*0.85);
    tMasc.needsUpdate=true;
  }
  function plantar(P,ext){
    // vizinhos: mangue fechado, com árvores a cada 8 a 10 m que se encostam e cruzam as raízes;
    // nos canais (água funda) não nasce árvore, e um campo de ruído abre poucas clareiras
    const R=rng32(P.seed*7+3), C=MOB?10:8, RMAX=MOB?380:520, f1=R()*6.28, f2=R()*6.28;
    const campo=(x,z)=>0.5+0.32*Math.sin(x*0.011+f1)*Math.sin(z*0.013+f2)+0.18*Math.sin((x-z)*0.031+f2)*Math.sin((x+z)*0.027+f1);
    lugares=[];
    const poe=(x,z,v,s,rot)=>{const r=Math.hypot(x,z); if(r>RMAX||r<Math.max(5.5,ext*0.62)) return; if(terra(x,z)<-0.55) return; lugares.push({x,z,y:terra(x,z),v,s,rot})};
    for(let gx=-RMAX;gx<RMAX;gx+=C)for(let gz=-RMAX;gz<RMAX;gz+=C){
      const x=gx+R()*C*0.9, z=gz+R()*C*0.9, c=campo(x,z), sorte=R(), v=Math.floor(R()*variantes.length), rot=R()*Math.PI*2;
      if(sorte>0.4+0.75*c) continue;
      poe(x,z,v,(0.75+R()*0.4)*(0.85+0.4*c),rot);
    }
    const n=lugares.length, aPos=new Float32Array(n*3), aDim=new Float32Array(n*2), aRot=new Float32Array(n), aVar=new Float32Array(n);
    lugares.forEach((L,i)=>{const V=variantes[L.v];aPos.set([L.x,L.y-0.6*L.s,L.z],i*3);aDim.set([2*V.R*L.s,V.R*L.s],i*2);aRot[i]=L.rot;aVar[i]=L.v});
    gBB.setAttribute('aPos',new THREE.InstancedBufferAttribute(aPos,3)); gBB.setAttribute('aDim',new THREE.InstancedBufferAttribute(aDim,2));
    gBB.setAttribute('aRot',new THREE.InstancedBufferAttribute(aRot,1)); gBB.setAttribute('aVar',new THREE.InstancedBufferAttribute(aVar,1));
    gBB.instanceCount=n; ultViz.set(1e9,0,0);
    pintaMasc(ext);
  }
  const mq=new THREE.Matrix4(), qq=new THREE.Quaternion(), vs=new THREE.Vector3(), vp=new THREE.Vector3(), Y=new THREE.Vector3(0,1,0);
  function atualizaViz(cam){
    const lim=U.fade.value.y+40; const cont=viz.map(()=>0);
    for(const L of lugares){
      if(Math.hypot(L.x-cam.position.x,L.z-cam.position.z)>lim) continue;
      const i=cont[L.v]; if(i>=CAP) continue;
      qq.setFromAxisAngle(Y,L.rot); mq.compose(vp.set(L.x,L.y,L.z),qq,vs.set(L.s,L.s,L.s));
      viz[L.v].t.setMatrixAt(i,mq); viz[L.v].f.setMatrixAt(i,mq); cont[L.v]++;
    }
    viz.forEach((m,k)=>{m.t.count=m.f.count=cont[k];m.t.instanceMatrix.needsUpdate=m.f.instanceMatrix.needsUpdate=true});
    ultViz.copy(cam.position);
  }

  let arv=null, est=null, ultFora=null;
  // ---------- clima e hora do dia ----------
  // A hora move o sol de leste (6h) a oeste (18h); nuvens e chuva acinzentam o céu, tiram a sombra do sol e aproximam a névoa.
  const SKYC=sky.attributes.color, SKYP=sky.attributes.position;
  const PAL={};
  for(const [k,v] of Object.entries({dTop:'#8fc0e0',dHor:'#dfeee9',sTop:'#6c86b2',sHor:'#f1b78b',nTop:'#18213b',nHor:'#434d68',gTop:'#9ba5ab',gHor:'#c8cccb',rTop:'#6e7980',rHor:'#a2a9ab',solD:'#fff0d2',solB:'#ff9f55',hemD:'#eaf3ff',hemB:'#f4d3b2',hemN:'#7c8bad',hemG:'#d9dee2',bbB:'#ffc792'})) PAL[k]=new THREE.Color(v);
  const CL={hora:10.4,nuvem:0,chuva:0,molhado:0,alvo:{hora:10.4,nuvem:0,chuva:0},hor:CEU.clone(),topo:new THREE.Color(),fs:1,dia:1,nevoa:{near:60,far:260}};
  let somb=null;
  const cA=new THREE.Color(), cB=new THREE.Color(), cS=new THREE.Color();
  // chuva: riscos finos numa caixa que acompanha a câmera; a queda é feita no shader
  const NCH=MOB?1600:3400, BXC=34, BYC=20;
  const gCh=new THREE.BufferGeometry();
  {const R=rng32(515), pos=new Float32Array(NCH*6), ae=new Float32Array(NCH*2);
   for(let i=0;i<NCH;i++){const x=R()*BXC,y=R()*BYC,z=R()*BXC;pos.set([x,y,z,x,y,z],i*6);ae[i*2+1]=1}
   gCh.setAttribute('position',new THREE.BufferAttribute(pos,3)); gCh.setAttribute('aE',new THREE.BufferAttribute(ae,1));}
  const matCh=new THREE.ShaderMaterial({transparent:true,depthWrite:false,
    uniforms:{uT:{value:0},uChuva:{value:0},uCor:{value:new THREE.Color(0.75,0.78,0.8)}},
    vertexShader:`attribute float aE;uniform float uT;uniform float uChuva;varying float vA;
void main(){vec3 c=cameraPosition;vec3 p=position;float sp=8.5+fract(p.x*7.13+p.z*3.1)*3.0;
float y=mod(p.y-uT*sp,${BYC}.0);float x=p.x+uT*sp*0.09,z=p.z+uT*sp*0.05;
vec3 w=vec3(c.x-${BXC/2}.0+mod(x-(c.x-${BXC/2}.0),${BXC}.0),c.y-7.0+y,c.z-${BXC/2}.0+mod(z-(c.z-${BXC/2}.0),${BXC}.0));
w-=vec3(0.09,-1.0,0.05)*0.42*aE;
float d=length(w-c);vA=uChuva*(0.42+0.3*fract(p.z*3.7))*(1.0-smoothstep(9.0,17.0,d))*smoothstep(0.4,1.2,d)*(aE>0.5?0.15:1.0);
gl_Position=projectionMatrix*viewMatrix*vec4(w,1.0);}`,
    fragmentShader:`uniform vec3 uCor;varying float vA;void main(){gl_FragColor=vec4(uCor,vA);}`});
  const chuvaM=new THREE.LineSegments(gCh,matCh); chuvaM.frustumCulled=false; chuvaM.visible=false; chuvaM.renderOrder=5; scene.add(chuvaM);

  const SOMBRA=new THREE.Color('#6d7756');
  function aplicaClima(){
    const a=(CL.hora-6)/12*Math.PI;
    dirSol.set(Math.cos(a),Math.sin(a)*0.97,0.27).normalize();
    const y=dirSol.y, dia=smooth(-0.12,0.3,y), baixo=1-smooth(0.08,0.5,y), noite=1-smooth(-0.14,0.04,y), nb=CL.nuvem, ch=CL.chuva;
    const top=CL.topo.copy(PAL.dTop).lerp(PAL.sTop,baixo*0.75).lerp(PAL.nTop,noite);
    const hor=CL.hor.copy(PAL.dHor).lerp(PAL.sHor,baixo*0.85*(1-noite*0.5)).lerp(PAL.nHor,noite);
    cA.copy(PAL.gTop).lerp(PAL.rTop,ch).multiplyScalar(0.3+0.7*dia); top.lerp(cA,nb);
    cA.copy(PAL.gHor).lerp(PAL.rHor,ch).multiplyScalar(0.3+0.7*dia); hor.lerp(cA,nb);
    const fs=smooth(-0.04,0.18,y)*(1-0.87*nb);
    sol.intensity=3.4*fs; sol.color.copy(PAL.solD).lerp(PAL.solB,baixo);
    // brilho em volta do sol no céu
    cS.copy(sol.color);
    for(let i=0;i<SKYP.count;i++){
      const px=SKYP.getX(i)/1500, py=SKYP.getY(i)/1500, pz=SKYP.getZ(i)/1500;
      cB.copy(hor).lerp(top,Math.pow(Math.max(0,py),0.5));
      const g=Math.pow(Math.max(0,px*dirSol.x+py*dirSol.y+pz*dirSol.z),10)*(1-0.85*nb)*(0.18+0.6*baixo)*smooth(-0.2,0.05,y);
      cB.lerp(cS,Math.min(1,g));
      SKYC.setXYZ(i,cB.r,cB.g,cB.b);
    }
    SKYC.needsUpdate=true;
    hemi.intensity=1.3*(0.16+0.84*dia)*(1-0.12*ch);
    hemi.color.copy(PAL.hemD).lerp(PAL.hemB,baixo*0.6*(1-nb)).lerp(PAL.hemN,noite);
    cA.copy(PAL.hemG).multiplyScalar(0.45+0.55*dia); hemi.color.lerp(cA,nb*0.6);
    scene.fog.color.copy(hor); U.ceuTopo.value.copy(top); U.ceuHor.value.copy(hor);
    // por dentro, a névoa ganha o verde-sombra da copa
    if(CL.nevoa.dentro){cA.copy(SOMBRA).multiplyScalar(0.3+0.7*dia*(1-0.35*nb)); scene.fog.color.lerp(cA,0.55)}
    scene.fog.near=CL.nevoa.near*(1-0.5*ch); scene.fog.far=CL.nevoa.far*(1-0.55*ch)*(1-0.15*nb);
    // as imagens dos cajueiros distantes têm a luz do meio da manhã: ganham a cor e o brilho da hora
    const lum=0.42*fs+0.58*hemi.intensity/1.3;
    matBB.color.setRGB(lum,lum,lum).lerp(cA.copy(PAL.bbB).multiplyScalar(lum),0.55*baixo*(1-nb));
    for(const m of [matFolha,matFolhaV,matFolhaA]) m.emissiveIntensity=0.45*(0.3+0.7*fs);
    if(somb){sol.position.copy(somb.c).addScaledVector(dirSol,somb.r*2); sol.target.position.copy(somb.c)}
    CL.fs=fs; CL.dia=dia;
    U.molhado.value=CL.molhado;
    chuvaM.visible=ch>0.01; matCh.uniforms.uChuva.value=ch; matCh.uniforms.uCor.value.copy(hemi.color).multiplyScalar(0.35+0.4*dia);
  }

  // ---------- vida: folhas caindo, pássaros, caranguejos, aratus e propágulos caindo ----------
  const VR=rng32(4242), vr=(a,b)=>a+(b-a)*VR();
  // altura do chão como a malha fina de perto desenha: terreno + relevo das folhas secas (a mesma conta do shader)
  const NDI=TG.N, fr_=x=>x-Math.floor(x);
  const h21=(x,y)=>{let a=fr_(x*123.34),b=fr_(y*456.21);const d=a*(a+45.32)+b*(b+45.32);a+=d;b+=d;return fr_(a*b)};
  const vnJ=(x,y)=>{const ix=Math.floor(x),iy=Math.floor(y);let fx=x-ix,fy=y-iy;fx=fx*fx*(3-2*fx);fy=fy*fy*(3-2*fy);const a=h21(ix,iy),b=h21(ix+1,iy),c=h21(ix,iy+1),d=h21(ix+1,iy+1);const m0=a+(b-a)*fx,m1=c+(d-c)*fx;return m0+(m1-m0)*fy};
  const texD=(u,v)=>{const x=u*NDI-0.5,y=v*NDI-0.5,x0=Math.floor(x),y0=Math.floor(y),fx=x-x0,fy=y-y0,m=k=>((k%NDI)+NDI)%NDI,X0=m(x0),X1=m(x0+1),Y0=m(y0),Y1=m(y0+1),g=(i,j)=>dd[(j*NDI+i)*4]/255;return (g(X0,Y0)*(1-fx)+g(X1,Y0)*fx)*(1-fy)+(g(X0,Y1)*(1-fx)+g(X1,Y1)*fx)*fy};
  const dispJ=(x,z)=>{const c=0.6967,s=0.7174,bx=(c*x-s*z)/3.3+0.37,bz=(s*x+c*z)/3.3+0.61;const w=smooth(0.38,0.62,vnJ(x*0.12,z*0.12)*0.7+vnJ(x*0.37,z*0.37)*0.3);return ((texD(x/4,z/4)*(1-w)+texD(bx,bz)*w)-0.25)*0.09};
  const chaoV=(x,z)=>{
    const Pp=U.perto.value; let h=terra(x,z);
    if(Pp.z>0){const q=Math.max(Math.abs(x-Pp.x),Math.abs(z-Pp.y)), fd=1-smooth(Pp.z*0.4,Pp.z-2.5,q);
      if(fd>0){const gx=x/PASSO,gz=z/PASSO,ix=Math.floor(gx),iz=Math.floor(gz),fx=gx-ix,fz=gz-iz,Dd=(i,j)=>dispJ(i*PASSO,j*PASSO);
        h+=((Dd(ix,iz)*(1-fx)+Dd(ix+1,iz)*fx)*(1-fz)+(Dd(ix,iz+1)*(1-fx)+Dd(ix+1,iz+1)*fx)*fz)*fd}}
    return h;
  };
  const M4=new THREE.Matrix4(), Q4=new THREE.Quaternion(), V3=new THREE.Vector3(), S3=new THREE.Vector3(), E3=new THREE.Euler(0,0,0,'YXZ'), C3=new THREE.Color();
  const corS=(h)=>new THREE.Color(h);
  // junta geometrias soltas numa só (posição, normal e atributos extras por pedaço)
  const junta=(partes)=>{
    const P=[],N=[],X={};
    for(const [g0,extra] of partes){const g=g0.index?g0.toNonIndexed():g0;if(!g0.index||!g.attributes.normal)g.computeVertexNormals();
      const p=g.attributes.position,n=g.attributes.normal;
      for(let i=0;i<p.count;i++){P.push(p.getX(i),p.getY(i),p.getZ(i));N.push(n.getX(i),n.getY(i),n.getZ(i));
        for(const [k,f] of Object.entries(extra||{})){const A=(X[k]=X[k]||[]);if(f==='manter'){const at=g.attributes[k];for(let c=0;c<at.itemSize;c++)A.push(at.getComponent(i,c))}else A.push(...f(p.getX(i),p.getY(i),p.getZ(i)))}}}
    const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute(P,3)); g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));
    for(const [k,a] of Object.entries(X)) g.setAttribute(k,new THREE.Float32BufferAttribute(a,a.length/(P.length/3)));
    return g;
  };

  // folhas que caem: uma folha clara pintada à mão, tingida por instância (verde, amarela, cor de bronze, marrom)
  const NFC=MOB?60:130;
  const fbuf=new Uint8Array(64*64*4); pintaFolha(fbuf,64,64,3,32,0,58,11,[0.94,0.91,0.84],false);
  const tFC=dtex(fbuf,64,64,true,false,mips(fbuf,64,64,true));
  const gFC=new THREE.PlaneGeometry(0.15,0.15);
  const matFC=new THREE.MeshStandardMaterial({map:tFC,alphaTest:0.5,side:THREE.DoubleSide,roughness:0.75});
  const imFC=new THREE.InstancedMesh(gFC,matFC,NFC); imFC.frustumCulled=false; imFC.receiveShadow=true; scene.add(imFC);
  const CFC=[[0.82,0.7,0.2],[0.88,0.74,0.26],[0.76,0.52,0.2],[0.62,0.4,0.2],[0.5,0.56,0.2],[0.42,0.3,0.18],[0.8,0.62,0.16]];
  const FC=[]; for(let i=0;i<NFC;i++){const c=CFC[i%CFC.length];imFC.setColorAt(i,C3.setRGB(c[0]*vr(0.85,1.1),c[1]*vr(0.85,1.1),c[2]*vr(0.85,1.1),THREE.SRGBColorSpace));FC.push({p:new THREE.Vector3(),vy:0,f:vr(0,6.3),g:vr(-1,1),chao:false,t:0,dur:0,yaw:0,esc:1,viva:false})}

  // pássaros: corpo com costas, barriga e bico; asas batendo (bem-te-vi, martim-pescador-pequeno e sabiá-da-praia)
  const ESP=[{costas:'#6e5a43',barriga:'#f0c419',esc:0.95,chao:0.3},{costas:'#2f6a5e',barriga:'#c9733c',esc:0.85,chao:0.05},{costas:'#8a8378',barriga:'#d8d2c4',esc:0.9,chao:0.6}];
  const bel=(x,y,z)=>[1-smooth(-0.02,0.008,y),0];
  const gAveC=(()=>{
    const corpo=new THREE.SphereGeometry(1,12,8); corpo.scale(0.042,0.04,0.095);
    const cab=new THREE.SphereGeometry(0.03,10,8); cab.translate(0,0.03,0.085);
    const bico=new THREE.ConeGeometry(0.008,0.032,6); bico.rotateX(Math.PI/2); bico.translate(0,0.026,0.128);
    const cauda=new THREE.BoxGeometry(0.045,0.006,0.08); cauda.translate(0,0.012,-0.125); cauda.rotateX(-0.12);
    const olho=new THREE.SphereGeometry(0.0055,6,4), oE=olho.clone().translate(0.024,0.038,0.1), oD=olho.clone().translate(-0.024,0.038,0.1);
    const pe=new THREE.CylinderGeometry(0.0025,0.0025,0.035,4), pE=pe.clone().translate(0.014,-0.048,0.005), pD=pe.clone().translate(-0.014,-0.048,0.005);
    const esc=()=>[0,1];
    return junta([[corpo,{aPt:bel}],[cab,{aPt:(x,y,z)=>[1-smooth(0.005,0.03,y),0]}],[bico,{aPt:esc}],[cauda,{aPt:()=>[0,0.25]}],[oE,{aPt:esc}],[oD,{aPt:esc}],[pE,{aPt:()=>[0,0.8]}],[pD,{aPt:()=>[0,0.8]}]]);
  })();
  const gAsa=(()=>{const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute([0,0,0.045, 0.17,0,-0.03, 0,0,-0.04, 0,0,0.045, 0.12,0,0.028, 0.17,0,-0.03],3));g.computeVertexNormals();return g})();
  const matAve=new THREE.MeshStandardMaterial({roughness:0.85});
  matAve.onBeforeCompile=sh=>{
    sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nattribute vec2 aPt;\nattribute vec3 aCorB;\nvarying vec2 vPt;\nvarying vec3 vCB;').replace('#include <begin_vertex>','#include <begin_vertex>\nvPt=aPt;vCB=aCorB;');
    sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nvarying vec2 vPt;\nvarying vec3 vCB;').replace('#include <color_fragment>','#include <color_fragment>\ndiffuseColor.rgb=mix(mix(diffuseColor.rgb,vCB,vPt.x),vec3(0.035,0.03,0.028),vPt.y);');
  };
  matAve.customProgramCacheKey=()=>'ave1';
  const matAsa=new THREE.MeshStandardMaterial({roughness:0.85,side:THREE.DoubleSide});
  const NAV=MOB?5:8;
  const gAveI=gAveC.clone(); gAveI.setAttribute('aCorB',new THREE.InstancedBufferAttribute(new Float32Array(NAV*3),3));
  const imAve=new THREE.InstancedMesh(gAveI,matAve,NAV), imAsa=new THREE.InstancedMesh(gAsa,matAsa,NAV*2);
  for(const m of [imAve,imAsa]){m.frustumCulled=false;m.castShadow=true;m.receiveShadow=true;scene.add(m)}
  const AV=[];
  for(let i=0;i<NAV;i++){const e=ESP[i%3];const cc=corS(e.costas),cb=corS(e.barriga);imAve.setColorAt(i,cc);imAsa.setColorAt(i*2,cc);imAsa.setColorAt(i*2+1,cc);gAveI.attributes.aCorB.setXYZ(i,cb.r,cb.g,cb.b);
    AV.push({e,p:new THREE.Vector3(),v:new THREE.Vector3(),W:new THREE.Vector3(),est:'voo',fase:vr(0,6),plana:false,tp:vr(0,2),tc:0,th:0,hop:null,bico:0,yaw:0,pitch:0,asa:0,viva:false})}

  // caranguejo chama-maré (uns 3 cm de carapaça, uma garra grande clara) e aratu (o mesmo corpo maior e avermelhado,
  // que sobe nas raízes). As patas mexem quando andam; andam de lado, como caranguejo.
  const gCar=(()=>{
    const cor=(c)=>()=>c;
    const corpo=new THREE.SphereGeometry(1,14,8); corpo.scale(0.016,0.0065,0.0115); corpo.translate(0,0.009,0);
    const garraG=new THREE.SphereGeometry(1,10,6); garraG.scale(0.013,0.0055,0.006); garraG.rotateY(-0.5); garraG.translate(0.016,0.008,0.016);
    const dedo=new THREE.BoxGeometry(0.014,0.003,0.003); dedo.rotateY(-0.9); dedo.translate(0.022,0.0075,0.025);
    const garraP=new THREE.SphereGeometry(1,8,5); garraP.scale(0.004,0.003,0.004); garraP.translate(-0.011,0.007,0.014);
    const olho=new THREE.CylinderGeometry(0.0012,0.0012,0.009,4), oE=olho.clone().translate(0.004,0.017,0.01), oD=olho.clone().translate(-0.004,0.017,0.01);
    const bola=new THREE.SphereGeometry(0.0022,6,4), bE=bola.clone().translate(0.004,0.022,0.01), bD=bola.clone().translate(-0.004,0.022,0.01);
    const partes=[[corpo,{color:cor([0.62,0.48,0.42]),aPerna:cor([0])}],[garraG,{color:cor([1.0,0.93,0.74]),aPerna:cor([0])}],[dedo,{color:cor([0.98,0.9,0.72]),aPerna:cor([0])}],[garraP,{color:cor([0.7,0.55,0.45]),aPerna:cor([0])}],
      [oE,{color:cor([0.5,0.4,0.35]),aPerna:cor([0])}],[oD,{color:cor([0.5,0.4,0.35]),aPerna:cor([0])}],[bE,{color:cor([0.08,0.07,0.07]),aPerna:cor([0])}],[bD,{color:cor([0.08,0.07,0.07]),aPerna:cor([0])}]];
    for(const lado of [1,-1]) for(let k=0;k<4;k++){
      const b=new THREE.BoxGeometry(0.019,0.0024,0.0024); b.translate(0.0095,0,0); b.rotateZ(-0.55); b.rotateY((k-1.5)*0.42);
      if(lado<0) b.scale(-1,1,1); b.translate(lado*0.012,0.008,(k-1.5)*0.0055);
      partes.push([b,{color:cor([0.58,0.47,0.4]),aPerna:cor([(k%2?1:-1)])}]);
    }
    return junta(partes);
  })();
  const matCar=new THREE.MeshStandardMaterial({vertexColors:true,roughness:0.42});
  matCar.onBeforeCompile=sh=>{
    sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nattribute float aOnda;\nattribute float aAnda;\nattribute float aPerna;')
      .replace('#include <begin_vertex>','#include <begin_vertex>\nif(aPerna!=0.0){float s_=sin(aOnda*aPerna+abs(position.z)*300.0);transformed.y+=max(0.0,s_)*0.003*aAnda*smoothstep(0.012,0.03,abs(position.x));transformed.z+=s_*0.002*aAnda;}');
  };
  matCar.customProgramCacheKey=()=>'car1';
  const NCR=MOB?16:30, NAR=MOB?4:7;
  const mkCar=(n,sombra)=>{const g=gCar.clone();g.setAttribute('aOnda',new THREE.InstancedBufferAttribute(new Float32Array(n),1));g.setAttribute('aAnda',new THREE.InstancedBufferAttribute(new Float32Array(n),1));
    const m=new THREE.InstancedMesh(g,matCar,n);m.frustumCulled=false;m.castShadow=sombra;m.receiveShadow=true;scene.add(m);return m};
  const imLag=mkCar(NCR,false), imCal=mkCar(NAR,true);
  const LG=[], CLG=[];
  const CORL=['#d6c6c0','#c9b3a6','#e0cfc2','#b9a49a','#d2c0b4'], CORC=['#c0503a','#b4452f','#cf5d3f','#a83f2c','#c85a40'];
  for(let i=0;i<NCR;i++){imLag.setColorAt(i,corS(CORL[i%CORL.length]));LG.push({p:new THREE.Vector3(),yaw:0,est:'parado',t:vr(0,3),vel:0,onda:vr(0,6),anda:0,esc:0,lado:1,s:vr(0.85,1.2),viva:false})}
  for(let i=0;i<NAR;i++){imCal.setColorAt(i,corS(CORC[i%CORC.length]));CLG.push({tb:null,s:0,dir:1,est:'parado',t:vr(0,3),bob:0,onda:0,anda:0,esc:vr(1.25,1.6),viva:false})}
  let candCal=[];

  // propágulos que caem: soltam da árvore, caem quase em pé e se espetam na lama; na água, boiam deitados
  const NCJ=10;
  const imCjA=(()=>{const gg=gProp.clone();gg.setAttribute('aT',new THREE.InstancedBufferAttribute(new Float32Array(NCJ),1));
    const im=new THREE.InstancedMesh(gg,matProp,NCJ);im.count=0;im.setColorAt(0,C3.setRGB(1,1,1));im.frustumCulled=false;im.castShadow=true;im.receiveShadow=true;scene.add(im);return im})();
  let modelos=[], CJ=[], proxCaju=vr(3,8);
  const MI=new THREE.Matrix4(), QQ=new THREE.Quaternion(), PP=new THREE.Vector3(), SS=new THREE.Vector3();

  let T=0, ultModo=null;
  const vida={};
  vida.iniciar=(E)=>{
    // raízes e tronco por onde um aratu consegue andar
    candCal=[];
    for(const t of E.G.tubes){ if(t.kind!=='raiz'&&t.kind!=='tronco'&&t.kind!=='aerea') continue; const P_=t.pts;
      for(let i=1;i<P_.length-2;i+=2){const a=P_[i],r=t.rad[i]; if(r<0.028||r>0.45) continue; const hb=a.y-terra(a.x,a.z); if(hb<0.2||hb>2.4) continue; candCal.push({t,i})}}
    modelos=E.G.props.filter(p=>!p.chao&&p.M);
    CJ=[]; for(const L of LG)L.viva=false; for(const C of CLG)C.viva=false; for(const F of FC)F.viva=false; for(const A of AV)A.viva=false;
  };
  const fw=new THREE.Vector3(), anel=(cam,r0,r1,cone)=>{ // ponto no chão em volta de quem olha, de preferência na frente
    cam.getWorldDirection(fw); const ya=Math.atan2(fw.x,fw.z)+(cone?vr(-cone,cone):vr(-Math.PI,Math.PI)), r=vr(r0,r1);
    return [cam.position.x+Math.sin(ya)*r, cam.position.z+Math.cos(ya)*r];
  };
  const dist2=(p,c)=>Math.hypot(p.x-c.x,p.z-c.z);
  const seca=(x,z,m)=>chaoV(x,z)>U.nivel.value+(m||0.03);

  // folhiço em 3D perto de você: folhas secas de verdade, curvadas, por cima da textura do chão.
  // Cada célula de 1 m tem sempre as mesmas folhas (sorteio pela posição), então nada pisca quando você anda.
  const RFS=MOB?4.5:6.5, DFS=MOB?5:9, NFS=Math.ceil(Math.PI*(RFS+1.5)**2*DFS);
  const gFS=(()=>{const g=new THREE.PlaneGeometry(0.15,0.066,5,2); g.rotateX(-Math.PI/2);
    const p=g.attributes.position, uv=g.attributes.uv;
    for(let i=0;i<p.count;i++){const x=p.getX(i)/0.075, z=p.getZ(i)/0.033;
      p.setY(i,0.009*z*z+0.006*Math.max(0,x)*x*x+0.003*Math.sin(x*2.2)); uv.setY(i,0.28+0.44*uv.getY(i))}
    g.computeVertexNormals(); return g})();
  const imFS=new THREE.InstancedMesh(gFS,matFC,NFS); imFS.frustumCulled=false; imFS.receiveShadow=true; imFS.count=0; scene.add(imFS);
  const CFS=[[0.8,0.66,0.2,0.35],[0.7,0.44,0.2,0.25],[0.42,0.3,0.18,0.25],[0.52,0.56,0.22,0.1],[0.6,0.55,0.48,0.05]];
  imFS.setColorAt(0,C3.setRGB(1,1,1));
  const fsEm=new THREE.Vector3(1e9,0,0); let fsFora=null;
  function montaFolhico(cx,cz){
    let n=0; const c0x=Math.floor(cx-RFS-1), c1x=Math.floor(cx+RFS+1), c0z=Math.floor(cz-RFS-1), c1z=Math.floor(cz+RFS+1), ext=mundo.est?mundo.est.ext+4:60;
    for(let ix=c0x;ix<=c1x;ix++)for(let iz=c0z;iz<=c1z;iz++){
      const dc=Math.hypot(ix+0.5-cx,iz+0.5-cz); if(dc>RFS+1) continue;
      const fora_=Math.hypot(ix,iz)>ext; if(fora_) continue;
      let sd=(Math.imul(ix,73856093)^Math.imul(iz,19349663))>>>0; const rr=()=>{sd=(Math.imul(sd,1664525)+1013904223)>>>0;return sd/4294967296};
      const k=Math.round(DFS*(0.6+0.8*rr()));
      for(let j=0;j<k&&n<NFS;j++){
        const x=ix+rr(), z=iz+rr(), d=Math.hypot(x-cx,z-cz), r1=rr(), r2=rr(), r3=rr(), r4=rr(), r5=rr(), r6=rr(), r7=rr();
        if(d>RFS||chaoV(x,z)<U.nivel.value+0.01) continue;
        const fade=1-smooth(RFS-1.5,RFS,d), sc=(0.75+0.7*r1)*(0.25+0.75*fade);
        E3.set((r2-0.5)*0.5,r3*6.283,(r4<0.15?Math.PI:0)+(r5-0.5)*0.4);
        M4.compose(V3.set(x,chaoV(x,z)+0.006+0.004*j/k,z),Q4.setFromEuler(E3),S3.set(sc,sc,sc)); imFS.setMatrixAt(n,M4);
        let t=r6,q=0; while(q<CFS.length-1&&t>CFS[q][3]){t-=CFS[q][3];q++}
        const cc=CFS[q], v=0.85+0.25*r7; imFS.setColorAt(n,C3.setRGB(cc[0]*v,cc[1]*v,cc[2]*v,THREE.SRGBColorSpace)); n++;
      }
    }
    imFS.count=n; imFS.instanceMatrix.needsUpdate=true; if(imFS.instanceColor) imFS.instanceColor.needsUpdate=true;
  }
  function passoFolhico(cam,fora){
    if(fora){imFS.count=0; fsEm.set(1e9,0,0); return}
    const p=cam.position, ch_=U.perto.value.x+','+U.perto.value.y+','+Math.round(U.nivel.value*20); if(Math.hypot(p.x-fsEm.x,p.z-fsEm.z)<0.5&&fsFora===ch_) return;
    fsEm.set(p.x,0,p.z); fsFora=ch_; montaFolhico(p.x,p.z);
  }
  vida.folhico=()=>({n:imFS.count,max:NFS});

  function passoFolhas(dt,cam,fora){
    if(fora){imFC.count=0;return}
    const vel=1+0.7*CL.chuva; let n=0;
    for(let i=0;i<NFC;i++){const F=FC[i];
      if(!F.viva||dist2(F.p,cam.position)>17){
        const [x,z]=anel(cam,1.5,14,F.viva?1.4:0); const g=chaoV(x,z);
        F.p.set(x,F.viva?g+vr(4,7.5):g+vr(0.2,7),z); F.vy=vr(0.3,0.5); F.chao=false; F.esc=1; F.yaw=vr(0,6.3); F.viva=true;
        if(!ultModo&&VR()<0.3){F.p.y=Math.max(g,U.nivel.value)+0.004;F.chao=true;F.agua=g<U.nivel.value;F.t=vr(0,30);F.dur=vr(30,60)}
      }
      if(!F.chao){
        const ph=T+F.f;
        F.p.y-=F.vy*vel*dt*(0.8+0.4*Math.sin(ph*2.3));
        F.p.x+=(Math.sin(ph*1.3)*0.35+0.12)*dt; F.p.z+=Math.cos(ph*0.9+F.g)*0.25*dt; F.yaw+=F.g*1.5*dt;
        E3.set(-Math.PI/2+Math.sin(ph*2.1)*0.8,F.yaw,Math.cos(ph*1.7)*0.55,'YXZ');
        const g0=chaoV(F.p.x,F.p.z), g=Math.max(g0,U.nivel.value)+0.006; if(F.p.y<=g){F.p.y=g;F.chao=true;F.agua=g0<U.nivel.value;F.t=0;F.dur=vr(25,60)}
      } else {
        F.t+=dt; E3.set(-Math.PI/2+F.g*0.08,F.yaw,F.g*0.06,'YXZ');
        if(F.agua){F.p.x+=0.06*dt;F.p.z+=0.03*dt;F.yaw+=F.g*0.1*dt;F.p.y=Math.max(chaoV(F.p.x,F.p.z),U.nivel.value)+0.004}
        if(F.t>F.dur){F.esc-=dt; if(F.esc<=0){F.esc=0;F.viva=false}}
      }
      Q4.setFromEuler(E3); M4.compose(F.p,Q4,S3.setScalar(Math.max(0.001,F.esc)*(0.85+0.3*((i*0.618)%1)))); imFC.setMatrixAt(i,M4); n++;
    }
    imFC.count=n; imFC.instanceMatrix.needsUpdate=true;
  }

  function alvoAve(A,cam,centro,fora,ext){
    if(!fora&&VR()<A.e.chao*(1-0.8*CL.chuva)){const [x,z]=anel(cam,2.5,11,1.2);if(seca(x,z)){A.W.set(x,chaoV(x,z),z);A.est='desce';return}}
    const r=fora?vr(4,ext*0.9):vr(3,22), a=vr(0,6.283), x=centro.x+Math.sin(a)*r, z=centro.z+Math.cos(a)*r;
    A.W.set(x,terra(x,z)+(fora?vr(10,24):vr(3.5,12)),z); A.est='voo';
  }
  function passoAves(dt,cam,fora,centro,ext){
    for(let i=0;i<NAV;i++){const A=AV[i], es=A.e.esc;
      if(!A.viva||dist2(A.p,centro)>(fora?ext+60:45)){
        const r=fora?vr(10,ext):vr(6,20), a=vr(0,6.283);A.p.set(centro.x+Math.sin(a)*r,0,centro.z+Math.cos(a)*r);A.p.y=terra(A.p.x,A.p.z)+(fora?vr(12,22):vr(5,11));
        A.v.set(vr(-1,1),0,vr(-1,1)).setLength(4);A.viva=true;alvoAve(A,cam,centro,fora,ext);if(A.est==='desce')alvoAve(A,cam,centro,true,ext*0+22)
      }
      if(A.est==='chao'){
        A.tc-=dt; A.th-=dt; A.bico=Math.max(0,A.bico-dt); A.asa=-1.25;
        if(A.hop){A.hop.t+=dt;const k=Math.min(1,A.hop.t/0.22);A.p.lerpVectors(A.hop.a,A.hop.b,k);A.p.y=chaoV(A.p.x,A.p.z)+Math.sin(k*Math.PI)*0.05;if(k>=1)A.hop=null}
        else {A.p.y=chaoV(A.p.x,A.p.z);
          if(A.th<0){A.yaw+=vr(-1.3,1.3);const d=vr(0.05,0.15);A.hop={t:0,a:A.p.clone(),b:A.p.clone().add(V3.set(Math.sin(A.yaw)*d,0,Math.cos(A.yaw)*d))};A.th=vr(0.4,1.6)}
          else if(A.bico<=0&&VR()<dt*1.4)A.bico=0.35}
        A.pitch=A.bico>0?Math.sin(A.bico/0.35*Math.PI)*0.75:0;
        const perto=!fora&&dist2(A.p,cam.position)<1.5;
        if(A.tc<0||perto||fora||CL.chuva>0.6&&VR()<dt*0.3){
          A.est='voo'; A.W.copy(A.p); if(perto){V3.subVectors(A.p,cam.position).setY(0).setLength(6);A.W.add(V3)} A.W.y+=vr(5,10); A.v.set(0,2.5,0); A.hop=null;
          if(mundo.aoSom) mundo.aoSom('ave',A.p);
        }
      } else {
        const d=V3.subVectors(A.W,A.p), dist=d.length(), desce=A.est==='desce';
        const cruz=5.5, sp=desce?Math.min(cruz,0.5+dist*1.3):cruz;
        d.multiplyScalar(sp/Math.max(dist,1e-3)); A.v.lerp(d,Math.min(1,dt*(desce?2.5:1.6))); A.p.addScaledVector(A.v,dt);
        A.tp-=dt; if(A.tp<0){A.plana=!A.plana&&!desce&&A.v.y<0.6;A.tp=A.plana?vr(0.6,1.6):vr(0.8,2.4)}
        if(desce&&dist<2.2)A.plana=false;
        A.fase+=dt*(A.plana?0:desce&&dist<2.2?24:16);
        A.asa=A.plana?0.12:Math.sin(A.fase)*0.95;
        const vl=A.v.length(); if(vl>0.05){A.yaw=Math.atan2(A.v.x,A.v.z);A.pitch=-Math.asin(Math.max(-1,Math.min(1,A.v.y/vl)))*0.6}
        if(desce&&dist<0.1){A.est='chao';A.p.copy(A.W);A.v.set(0,0,0);A.tc=vr(4,14);A.th=vr(0.3,1);A.pitch=0}
        else if(!desce&&dist<2.5) alvoAve(A,cam,centro,fora,ext);
        else if(desce&&fora) alvoAve(A,cam,centro,fora,ext);
      }
      // corpo e asas
      const sobe=A.est==='chao'?0.045*es:0;
      E3.set(A.pitch,A.yaw,0,'YXZ'); Q4.setFromEuler(E3);
      PP.copy(A.p); PP.y+=sobe; M4.compose(PP,Q4,S3.setScalar(es)); imAve.setMatrixAt(i,M4);
      const dob=A.est==='chao'?0.55:1;
      for(const lado of [1,-1]){
        MI.makeRotationZ(A.asa*(A.est==='chao'?1:1)); MI.premultiply(new THREE.Matrix4().makeScale(lado,1,dob)); MI.premultiply(new THREE.Matrix4().makeTranslation(0.028*lado,0.022,0.01));
        MI.premultiply(M4); imAsa.setMatrixAt(i*2+(lado>0?0:1),MI);
      }
    }
    imAve.instanceMatrix.needsUpdate=true; imAsa.instanceMatrix.needsUpdate=true;
  }

  // chama-marés: aparecem saindo da toca na lama descoberta, andam de lado aos trancos, param acenando
  // e se enfiam na toca quando você chega perto ou quando a água sobe
  function passoLagartos(dt,cam,fora){
    if(fora){imLag.count=0;return} imLag.count=NCR;
    const on=imLag.geometry.attributes.aOnda, an=imLag.geometry.attributes.aAnda;
    for(let i=0;i<NCR;i++){const L=LG[i];
      const dc=dist2(L.p,cam.position);
      if(!L.viva||dc>10){
        let ok=false;
        for(let k=0;k<8&&!ok;k++){const [x,z]=anel(cam,1.6,L.viva?7:8,L.viva?1.2:0); if(seca(x,z)){L.p.set(x,0,z);ok=true}}
        L.viva=ok; L.esc=0; L.yaw=vr(0,6.3); L.est='parado'; L.t=vr(0.3,4);
      }
      if(!L.viva){M4.makeScale(0,0,0);imLag.setMatrixAt(i,M4);continue}
      if(L.est==='toca'){L.esc=Math.max(0,L.esc-dt*4); L.anda=0; L.t-=dt; if(L.t<0&&dc>2.6&&seca(L.p.x,L.p.z)){L.est='parado';L.t=vr(1,4)}}
      else{
        L.esc=Math.min(1,L.esc+dt*2.5);
        if(L.est==='parado'){
          L.t-=dt; L.anda=Math.max(0,L.anda-dt*5);
          if(dc<1.4){ // foge de lado, para longe de você
            L.est='corre'; L.t=vr(0.5,0.9); L.vel=vr(0.55,0.85);
            const ax=L.p.x-cam.position.x, az=L.p.z-cam.position.z; L.lado=(ax*Math.cos(L.yaw)-az*Math.sin(L.yaw))>=0?1:-1;
          } else if(L.t<0){L.est='corre';L.t=vr(0.2,0.7);L.yaw+=vr(-0.8,0.8);L.vel=vr(0.25,0.5);L.lado=VR()<0.5?1:-1}
        } else {
          L.t-=dt; const nx=L.p.x+Math.cos(L.yaw)*L.lado*L.vel*dt, nz=L.p.z-Math.sin(L.yaw)*L.lado*L.vel*dt;
          if(seca(nx,nz,0.01)){L.p.x=nx;L.p.z=nz} else L.lado=-L.lado;
          L.onda+=dt*55; L.anda=1;
          if(L.t<0){if(dc<2.2&&VR()<0.6){L.est='toca';L.t=vr(4,10)} else {L.est='parado';L.t=vr(0.6,5)}}
        }
        if(!seca(L.p.x,L.p.z,0.005)){L.est='toca';L.t=vr(3,8)}
      }
      L.p.y=chaoV(L.p.x,L.p.z)+0.001;
      E3.set(0,L.yaw,0,'YXZ'); Q4.setFromEuler(E3); M4.compose(L.p,Q4,S3.setScalar(Math.max(0.0001,L.esc*L.s))); imLag.setMatrixAt(i,M4);
      on.array[i]=L.onda; an.array[i]=L.anda;
    }
    imLag.instanceMatrix.needsUpdate=true; on.needsUpdate=an.needsUpdate=true;
  }

  const XV=new THREE.Vector3();
  // ponto na superfície de uma raiz, do lado de cima (ou do lado de fora, se a raiz estiver em pé)
  const ptT=(C,out)=>{const P_=C.tb.pts,i=Math.max(0,Math.min(P_.length-2,Math.floor(C.s))),f=Math.min(1,Math.max(0,C.s-i)),a=P_[i],b=P_[i+1],r=C.tb.rad[i]+(C.tb.rad[i+1]-C.tb.rad[i])*f;
    out.lerpVectors(a,b,f); V3.subVectors(b,a); const L=V3.length(); V3.divideScalar(L||1);
    const up=SS.set(0,1,0).addScaledVector(V3,-V3.y); if(up.lengthSq()<0.04){up.set(out.x,0,out.z);if(up.lengthSq()<1e-6)up.set(1,0,0);up.addScaledVector(V3,-up.dot(V3))}
    up.normalize(); out.addScaledVector(up,r*0.96); return {i,L,r,up};};
  // aratus: sobem e descem pelas raízes e pelo tronco, param, e voltam quando a raiz fica fina ou entra na água
  function passoCalangos(dt,cam,fora){
    if(fora||!candCal.length){imCal.count=0;return} imCal.count=NAR;
    const on=imCal.geometry.attributes.aOnda, an=imCal.geometry.attributes.aAnda;
    for(let k=0;k<NAR;k++){const C=CLG[k];
      if(C.viva){ptT(C,PP); if(dist2(PP,cam.position)>24) C.viva=false}
      if(!C.viva){
        let melhor=null;
        for(let tent=0;tent<60;tent++){const c=candCal[Math.floor(VR()*candCal.length)],p=c.t.pts[c.i],d=dist2(p,cam.position);if(d>2&&d<11&&p.y>U.nivel.value+0.1){melhor=c;break}if(!melhor||Math.abs(d-7)<Math.abs(dist2(melhor.t.pts[melhor.i],cam.position)-7))melhor=c}
        C.tb=melhor.t; C.s=melhor.i+VR(); C.dir=VR()<0.5?1:-1; C.est='parado'; C.t=vr(1,5); C.viva=true;
      }
      const info=ptT(C,PP);
      if(C.est==='parado'){
        C.t-=dt; C.anda=Math.max(0,C.anda-dt*3);
        if(C.t<0){C.est='anda';C.t=vr(1,4)}
        if(dist2(PP,cam.position)<1.2){C.est='anda';C.t=vr(1,2);C.fuga=true}
      } else {
        C.s+=C.dir*(C.fuga?0.45:0.22)*dt/Math.max(info.L,0.02); C.onda+=dt*40; C.anda=1; C.t-=dt;
        const P_=C.tb.pts, j=Math.max(0,Math.min(P_.length-1,Math.round(C.s)));
        const ruim=C.s<0.5||C.s>P_.length-1.5||C.tb.rad[j]<0.022||P_[j].y<U.nivel.value+0.05||P_[j].y-terra(P_[j].x,P_[j].z)>2.6;
        if(ruim){C.dir*=-1;C.s+=C.dir*0.6}
        if(C.t<0){C.est='parado';C.t=vr(2,8);C.fuga=false}
      }
      const inf=ptT(C,PP), P_=C.tb.pts, i=inf.i; V3.subVectors(P_[i+1],P_[i]).normalize().multiplyScalar(C.dir);
      // corpo deitado na casca: frente no sentido em que anda, barriga para a raiz
      XV.crossVectors(inf.up,V3).normalize(); MI.makeBasis(XV,inf.up,V3); Q4.setFromRotationMatrix(MI);
      M4.compose(PP,Q4,S3.setScalar(C.esc)); imCal.setMatrixAt(k,M4);
      on.array[k]=C.onda; an.array[k]=C.anda*0.7;
    }
    imCal.instanceMatrix.needsUpdate=true; on.needsUpdate=an.needsUpdate=true;
  }

  function passoCajus(dt,cam,fora){
    proxCaju-=dt*(1+0.8*CL.chuva);
    if(proxCaju<0&&!fora&&modelos.length){
      proxCaju=vr(6,16);
      let m=null; for(let t=0;t<40;t++){const c=modelos[Math.floor(VR()*modelos.length)],d=Math.hypot(c.p.x-cam.position.x,c.p.z-cam.position.z);if(d>2&&d<13){m=c;break}}
      if(m){
        if(CJ.length>=NCJ){const k=CJ.findIndex(c=>c.chao);CJ.splice(k<0?0:k,1)}
        const p=new THREE.Vector3(),q=new THREE.Quaternion(),s=new THREE.Vector3(); m.M.decompose(p,q,s);
        CJ.push({m,p,q,s,v:new THREE.Vector3(vr(-0.15,0.15),0,vr(-0.15,0.15)),w:new THREE.Vector3(vr(-1,1),0,vr(-1,1)).normalize(),wv:vr(0.3,1.2),chao:false,agua:false,t:0,esc:1});
      }
    }
    let n=0;
    for(let k=CJ.length-1;k>=0;k--){const c=CJ[k];
      if(!c.chao){
        c.v.y-=9.8*dt; c.p.addScaledVector(c.v,dt); Q4.setFromAxisAngle(c.w,c.wv*dt); c.q.premultiply(Q4);
        V3.set(0,-c.s.y,0).applyQuaternion(c.q).add(c.p);       // a ponta de baixo
        const g=chaoV(V3.x,V3.z), niv=U.nivel.value;
        if(V3.y<=Math.max(g,niv)){
          c.chao=true; c.t=0; const forca=-c.v.y;
          if(g>=niv){ // espeta na lama, quase em pé
            c.p.y+=g-V3.y-0.08*c.s.y; c.agua=false;
          } else { // boia deitado
            c.agua=true; c.q.setFromEuler(new THREE.Euler(Math.PI/2+vr(-0.1,0.1),vr(0,6.3),0,'YXZ')); c.p.y=niv+0.012;
          }
          if(mundo.aoSom&&!fora) mundo.aoSom('prop',c.p,forca,c.agua);
        }
      } else {
        c.t+=dt;
        if(c.agua){c.p.x+=0.05*dt; c.p.z+=0.025*dt; c.p.y=U.nivel.value+0.012+0.004*Math.sin(T*1.7+k)}
        if(c.t>120){c.esc-=dt*0.7; if(c.esc<=0){CJ.splice(k,1);continue}}
      }
    }
    for(const c of CJ){M4.compose(c.p,c.q,SS.copy(c.s).multiplyScalar(c.esc)); imCjA.setMatrixAt(n,M4); imCjA.setColorAt(n,C3.setRGB(1,1,1)); n++}
    imCjA.count=fora?0:n; imCjA.instanceMatrix.needsUpdate=true; if(imCjA.instanceColor) imCjA.instanceColor.needsUpdate=true;
  }

  vida.passo=(dt,cam,alvoFora)=>{
    T+=dt; matCh.uniforms.uT.value=T;
    const al=CL.alvo, ap=(v,a,r)=>v+Math.sign(a-v)*Math.min(Math.abs(a-v),r*dt);
    const n0=CL.nuvem,c0=CL.chuva,m0=CL.molhado,h0=CL.hora;
    CL.nuvem=ap(CL.nuvem,al.nuvem,0.3); CL.chuva=ap(CL.chuva,al.chuva,0.35); CL.hora=ap(CL.hora,al.hora,3);
    CL.molhado=ap(CL.molhado,CL.chuva>0.3?1:0,CL.chuva>0.3?0.1:0.025);
    if(n0!==CL.nuvem||c0!==CL.chuva||m0!==CL.molhado||h0!==CL.hora) aplicaClima();
    if(!mundo.est) return;
    if(!vida.liga&&vida.liga!==undefined) passoFolhico(cam,!!alvoFora);
    const vis=vida.liga!==false; imAve.visible=imAsa.visible=imLag.visible=imCal.visible=imFC.visible=imCjA.visible=vis;
    if(!vis) return;
    const fora=!!alvoFora, ext=mundo.est.ext, centro=fora?alvoFora:cam.position;
    if(fora!==ultModo){for(const A of AV)A.viva=A.viva&&!fora&&A.est!=='chao'?A.viva:false}
    passoFolhico(cam,fora); passoFolhas(dt,cam,fora); passoAves(dt,cam,fora,centro,ext); passoLagartos(dt,cam,fora); passoCalangos(dt,cam,fora); passoCajus(dt,cam,fora);
    ultModo=fora;
  };
  vida.chaoV=chaoV;

  const mundo={scene,sol,hemi,uGrow,U,materiais:{matCasca,matFolha},TF,TC,variantes};

  mundo.construir=(P)=>{
    const t0=performance.now();
    if(arv){scene.remove(arv);arv.traverse(o=>{if(o.geometry&&!GFIX.includes(o.geometry))o.geometry.dispose()})}
    arv=new THREE.Group();
    const G=gerar(P);
    // a árvore pousa no terreno: cada ponto sobe ou desce com o chão embaixo dele (as raízes continuam entrando na lama)
    for(const t of G.tubes) for(const p of t.pts) p.y+=terra(p.x,p.z);
    for(const t of G.tips) t.p.y+=terra(t.p.x,t.p.z);
    for(const p of G.props) p.p.y+=terra(p.p.x,p.p.z);
    for(const p of G.plantulas) p.p.y+=terra(p.p.x,p.p.z);
    const cel=particionar(G.tubes,P.cel||8);
    for(const C of cel){
      C.lo=new THREE.Mesh(malhaTubos(C.pecas,false),matCasca); C.lo.castShadow=C.lo.receiveShadow=true; C.lo.customDepthMaterial=depCasca;
      arv.add(C.lo); C.hi=null;
    }
    const F=folhagem(P,G);
    const n=F.mats.length;
    const g=gCart.clone();
    g.setAttribute('aT',new THREE.InstancedBufferAttribute(new Float32Array(F.tempos.length?F.tempos:[0]),1));
    g.setAttribute('aTile',new THREE.InstancedBufferAttribute(new Float32Array(F.tiles.length?F.tiles:[0]),1));
    {const fa=new Float32Array(Math.max(1,n));for(let i=0;i<n;i++)fa[i]=(i*0.6180339)%1;g.setAttribute('aFase',new THREE.InstancedBufferAttribute(fa,1))}
    const fol=new THREE.InstancedMesh(g,matFolha,Math.max(1,n)); fol.count=n;
    for(let i=0;i<n;i++){fol.setMatrixAt(i,F.mats[i]);fol.setColorAt(i,C3.setRGB(F.cores[i*3],F.cores[i*3+1],F.cores[i*3+2]))}
    if(!n) fol.setColorAt(0,C3.setRGB(1,1,1));
    fol.castShadow=true; fol.receiveShadow=true; fol.customDepthMaterial=depFolha; fol.frustumCulled=false; arv.add(fol);
    // propágulos (pendurados e espetados na lama) e as folhinhas das plântulas: poucos, então vão na malha detalhada
    const mkI=(geo,mat,M,cores,tempos,sombra)=>{const k=M.length, gg=geo.clone();
      gg.setAttribute('aT',new THREE.InstancedBufferAttribute(new Float32Array(k?tempos:[0]),1));
      const im=new THREE.InstancedMesh(gg,mat,Math.max(1,k)); im.count=k;
      for(let i=0;i<k;i++){im.setMatrixAt(i,M[i]);im.setColorAt(i,C3.setRGB(cores[i*3],cores[i*3+1],cores[i*3+2]))}
      if(!k) im.setColorAt(0,C3.setRGB(1,1,1));
      im.castShadow=sombra; im.receiveShadow=true; im.frustumCulled=false; arv.add(im); return im};
    const imP=mkI(gProp,matProp,F.pmats,F.pcores,F.ptempos,true), imS=mkI(gFol,matFolhaS,F.fmats,F.fcores,F.ftempos,false);
    scene.add(arv);
    let ext=0; for(const t of G.tubes)for(const p of t.pts)ext=Math.max(ext,Math.hypot(p.x,p.z));
    U.ext.value=ext; U.raio.value=ext; U.mareAlta.value=G.mareAlta;
    plantar(P,ext);
    // amostras para enquadrar de fora: tronco, galhos, raízes acima da lama e as folhas
    const am=[];
    for(const t of G.tubes){ if(t.kind==='plantula') continue; for(let i=0;i<t.pts.length;i+=4){const p=t.pts[i]; if(p.y>terra(p.x,p.z)-0.05) am.push(p)}}
    const lf=0.3*(P.leafScale??1);
    for(let i=0;i<G.tips.length;i+=Math.max(1,Math.floor(G.tips.length/3000))){const p=G.tips[i].p;am.push(p.clone().add(new THREE.Vector3(0,lf,0)),p.clone().add(new THREE.Vector3(lf,0,0)),p.clone().add(new THREE.Vector3(-lf,0,0)))}
    const box=new THREE.Box3().setFromPoints(am);
    let tmax=0; for(const t of G.tubes)tmax=Math.max(tmax,t.tm[t.tm.length-1]);
    const triG=g=>(g.index?g.index.count:g.attributes.position.count)/3;
    let tris=0; for(const C of cel)tris+=C.lo.geometry.index.count/3; tris+=n*2+F.pmats.length*triG(gProp)+F.fmats.length*triG(gFol);
    est={G,cel,F,fol,imP,imS,am,box,ext,tmax,tris,ms:performance.now()-t0,P,nViz:lugares.length};
    vida.iniciar(est);
    mundo.est=est;
    return est;
  };
  // vista de dentro: um ponto de lama descoberta a 4–10 m do tronco, olhando para ele, sem raiz encostando e com a frente mais livre
  mundo.inicio=()=>{
    let best=null; const niv=U.nivel.value;
    for(let d=4;d<=10;d+=1.5)for(let k=0;k<16;k++){
      const a=k/16*Math.PI*2, x=Math.sin(a)*d, z=Math.cos(a)*d, g=terra(x,z);
      if(g<niv+0.05) continue;
      const yaw=Math.atan2(x,z), fx=-Math.sin(yaw), fz=-Math.cos(yaw), ey=g+1.6;
      let sc=Math.abs(d-6.5)*0.3;
      for(const t of est.G.tubes){ if(t.rad[0]<0.012) continue;
        for(let i=0;i<t.pts.length;i+=2){const p=t.pts[i],dx=p.x-x,dz=p.z-z,dy=p.y-ey,f=dx*fx+dz*fz;
          if(Math.hypot(dx,dz)<0.55&&p.y<g+1.9) sc+=5;
          if(f<-0.5||f>3) continue; const lat=Math.abs(dx*fz-dz*fx); if(lat<1.0+Math.max(0,f)*0.4&&Math.abs(dy)<1.4) sc+=t.rad[i]*(4-f)*3}}
      if(!best||sc<best.sc) best={x,z,yaw,pitch:0.06,sc};
    }
    if(!best){const a=est.G.frente, d=Math.max(6,est.ext*0.8), x=Math.cos(a)*d, z=Math.sin(a)*d; best={x,z,yaw:Math.atan2(x,z),pitch:0.06}}
    return best;
  };

  mundo.chaoY=(x,z)=>terra(x,z);
  mundo.agua=agua;
  // sombra: cobre a árvore toda (de fora) ou uma área em volta de quem anda (de dentro)
  mundo.sombra=(centro,raio)=>{
    const S=raio; somb={c:centro.clone(),r:raio};
    sol.position.copy(centro).addScaledVector(dirSol,S*2); sol.target.position.copy(centro);
    Object.assign(sol.shadow.camera,{left:-S,right:S,top:S,bottom:-S,near:0.5,far:S*4}); sol.shadow.camera.updateProjectionMatrix();
  };
  // nível de detalhe por blocos: perto da câmera os galhos ganham mais anéis, mais lados e relevo de verdade
  mundo.lod=(cam,raio,maxPorQuadro)=>{
    if(!est) return 0;
    let feitos=0;
    const lista=est.cel.map(C=>({C,d:C.c.distanceTo(cam.position)-C.raio})).sort((a,b)=>a.d-b.d);
    for(const {C,d} of lista){
      if(d<raio){
        if(!C.hi&&feitos<maxPorQuadro){C.hi=new THREE.Mesh(malhaTubos(C.pecas,true,TC),matCasca);C.hi.castShadow=C.hi.receiveShadow=true;C.hi.customDepthMaterial=depCasca;arv.add(C.hi);feitos++}
        if(C.hi){C.hi.visible=true;C.lo.visible=false}
      } else if(C.hi){
        if(d>raio*1.6){arv.remove(C.hi);C.hi.geometry.dispose();C.hi=null}
        else C.hi.visible=false;
        C.lo.visible=true;
      }
    }
    return est.cel.filter(C=>C.hi&&C.hi.visible).length;
  };
  // a cada quadro: vento, chão fino embaixo de quem olha, vizinhos em 3D perto e billboards longe
  mundo.quadro=(cam,t,alvoFora)=>{
    U.tempo.value=t;
    if(alvoFora){U.fora.value.set(alvoFora.x,alvoFora.y,alvoFora.z,1);perto.visible=false;U.perto.value.set(0,0,0)}
    else{
      U.fora.value.w=0; perto.visible=true;
      const px=Math.round(cam.position.x/PASSO)*PASSO, pz=Math.round(cam.position.z/PASSO)*PASSO;
      perto.position.set(px,0,pz); U.perto.value.set(px,pz,LP/2);
    }
    if(++quadroViz%20===0||cam.position.distanceTo(ultViz)>4) atualizaViz(cam);
    agua.position.y=U.nivel.value;
  };
  mundo.nevoa=(pertoN,longe,dentro)=>{CL.nevoa.near=pertoN;CL.nevoa.far=longe;CL.nevoa.dentro=!!dentro;aplicaClima()};
  mundo.geo={gCart,gFol,gProp};
  mundo.nivel=(v)=>{U.nivel.value=v;agua.position.y=v};
  // bichos, folhas e propágulos caindo e clima: chamar a cada quadro com o tempo passado
  mundo.vida=(dt,cam,alvoFora)=>vida.passo(dt,cam,alvoFora);
  mundo.chaoV=chaoV;
  mundo.bichosLiga=(v)=>{vida.liga=!!v};
  const TIPOS={sol:[0,0],nublado:[0.85,0],chuva:[1,1]};
  mundo.clima=(o)=>{o=o||{};
    if(o.hora!=null){CL.alvo.hora=o.hora; if(o.ja!==false) CL.hora=o.hora}
    if(o.tipo&&TIPOS[o.tipo]){CL.alvo.nuvem=TIPOS[o.tipo][0];CL.alvo.chuva=TIPOS[o.tipo][1];CL.tipo=o.tipo;
      if(o.ja){CL.nuvem=CL.alvo.nuvem;CL.chuva=CL.alvo.chuva;CL.molhado=CL.chuva}}
    aplicaClima(); return {hora:CL.hora,tipo:CL.tipo||'sol',chuva:CL.chuva,nuvem:CL.nuvem,dia:CL.dia};
  };
  mundo.estadoClima=()=>({hora:CL.hora,alvo:{...CL.alvo},chuva:CL.chuva,nuvem:CL.nuvem,molhado:CL.molhado,dia:CL.dia,fs:CL.fs});
  mundo.bichos=()=>({folhas:imFC.count,aves:AV.filter(a=>a.viva).length,avesNoChao:AV.filter(a=>a.est==='chao').length,caranguejos:LG.filter(l=>l.viva&&l.est!=='toca').length,folhico:imFS.count,aratus:imCal.count,raizesAratu:candCal.length,propCaindo:CJ.filter(c=>!c.chao).length,propNaLama:CJ.filter(c=>c.chao&&!c.agua).length,propBoiando:CJ.filter(c=>c.agua).length});
  aplicaClima();
  return mundo;
}
// NUCLEO-END

const ARV0=[{"seed":2026,"x":0.4,"z":-3.6,"rot":200,"h":7.5},
 {"seed":311,"x":-2.9,"z":-2.3,"rot":110,"h":6.2,"inc":0.55},
 {"seed":4242,"x":3.1,"z":-1.9,"rot":-60,"h":6.6,"inc":0.5},
 {"seed":77,"x":-1.4,"z":-6.6,"rot":30,"h":8.5,"emar":0.6},
 {"seed":905,"x":2.6,"z":-6.2,"rot":150,"h":7.8,"emar":0.6}];
// semente 0: as árvores do GLB; outra semente: as mesmas posições, cada árvore com uma semente própria
const arvores=s=>ARV0.map((a,i)=>s?{...a,seed:1+((s*7919+(i+1)*104729)%99991),h:a.h*(0.88+0.24*(((s*31+i*17)%97)/96))}:a);
function gerarMangue(LEVE,semente){const ARV=arvores(semente|0);
const NOSD={mat:1,saude:.9,height:8,thick:1,tInc:.35,tCurv:.5,susp:.35,gGrand:.5,gMed:.5,gPeq:.8,gAng:.55,gComp:1,poda:.15,seco:.3,rN:.7,rLarg:.8,rAng:.5,rCurv:.5,rTrop:.35,rEsp:.6,rRam:.6,mare:.6,aDens:.4,aComp:.75,aEsp:.6,aPend:.25,emar:1,leaves:26,leafScale:1,amar:.08,defol:.1,prop:.4,plant:0,pEsp:.5,pOff:.6};
const BASE={...NOSD,nsTronco:0,nsGalhos:0,nsRaizes:0,nsAereas:0,nsEmar:0,nsProp:0,budget:LEVE?2600:3400,maxRaiz:LEVE?300:380,maxFill:70,maxPlant:0,depthMax:4,cel:8};
// árvores: posição do tronco (x,z), giro, semente e altura

const C=new THREE.Vector3(0,1.56,4.4);   // câmera de frente (az 0, el 3°) a ~4,4 m
function proibido(p,folga=0){
 const r=Math.hypot(p.x,p.z);
 if(r<1.15+folga&&p.y<3.4)return true;                        // a figura e uma folga em volta
 if(Math.abs(p.z)<0.85+folga&&Math.abs(p.x)<2.15+folga&&p.y<3.1)return true;   // as peças deslizam para os lados
 if(p.z>1.0-folga)return true;                                 // nada na frente dele
 if(p.z>-1.6&&p.z<C.z){const s=C.z/(C.z-p.z),xs=C.x+(p.x-C.x)*s,ys=C.y+(p.y-C.y)*s;if(Math.abs(xs)<0.9+folga&&ys<2.95+folga)return true}   // nada entre a câmera e a silhueta
 return false}
const tubos=[],cartoes=[];let props=[];
for(const a of ARV){const longe=Math.hypot(a.x,a.z)>5.5;const P={...BASE,aDens:longe?.15:.28,aPend:longe?.1:.2,seed:a.seed,height:a.h,tInc:a.inc??.35,emar:a.emar??.8,leaves:a.leaves??(LEVE?11:15)};
 const G=gerar(P),F=folhagem(P,G);
 const M=new THREE.Matrix4().makeRotationY(a.rot*Math.PI/180).setPosition(a.x,0,a.z);
 for(const t of G.tubes){if(t.kind==='plantula'||t.kind==='seco')continue;t.pts.forEach(p=>p.applyMatrix4(M));t.arv=a;tubos.push(t)}
 const m=new THREE.Matrix4();for(const [im,mm] of F.mats.entries()){m.multiplyMatrices(M,mm);cartoes.push({m:m.clone(),arv:a,t:F.tempos[im]})}
 if(!LEVE)for(const [ip,pm] of F.pmats.entries()){if(ip%3)continue;m.multiplyMatrices(M,pm);const pm2=m.clone();pm2.t=F.ptempos[ip];props.push(pm2)}}
// menos anéis: ao longo de cada tubo, um ponto a cada 2 (3 nas árvores do fundo na versão leve), sempre com o primeiro e o último
for(const t of tubos){if(t.kind==='tronco')continue;const L=Math.hypot(t.arv.x,t.arv.z)>5.5,st=LEVE?(L?3:2):(L?2:(t.kind==='galho'?1:2));if(st<2||t.pts.length<5)continue;
 const keep=[];for(let i=0;i<t.pts.length;i++)if(i%st===0||i===t.pts.length-1)keep.push(i);t.pts=keep.map(i=>t.pts[i]);t.rad=keep.map(i=>t.rad[i]);t.tm=keep.map(i=>t.tm[i])}
// corta: cada tubo fica só até o primeiro ponto proibido; depois tira os galhos que ficaram soltos no ar
let vivos=[];for(const t of tubos){let n=t.pts.length;for(let i=0;i<t.pts.length;i++)if(proibido(t.pts[i],t.rad[i])){n=i;break}
 if(n<2)continue;if(n<t.pts.length){t.pts.length=n;t.rad.length=n;t.tm.length=n;t.cortado=true}vivos.push(t)}
const CEL=.25,hash=new Map(),hk=(x,y,z)=>Math.floor(x/CEL)+','+Math.floor(y/CEL)+','+Math.floor(z/CEL);
for(let it=0;it<8;it++){hash.clear();vivos.forEach((t,ti)=>t.pts.forEach((p,i)=>{const k=hk(p.x,p.y,p.z);let l=hash.get(k);if(!l)hash.set(k,l=[]);l.push([ti,p,t.rad[i]])}));
 const preso=(t,ti)=>{const p=t.pts[0];if(t.kind==='tronco'||p.y<.06)return true;for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++)for(let c=-1;c<=1;c++){const l=hash.get(hk(p.x+a*CEL,p.y+b*CEL,p.z+c*CEL));if(l)for(const [tj,q,r] of l)if(tj!==ti&&q.distanceTo(p)<r+.04)return true}return false};
 const antes=vivos.length;vivos=vivos.filter((t,ti)=>preso(t,ti));if(vivos.length===antes)break}
// pontas cortadas: a raiz cortada perto do chão desce até a lama, as outras afinam e fecham
// malha dos tubos
const pecas=vivos.map(t=>{quadros(t);return{t,a:0,b:t.pts.length-1,capa:t.kind!=='raiz'||t.cortado}});
setSeg(LEVE?(r=>r>0.3?10:r>0.12?8:r>0.05?6:r>0.02?5:4):(r=>r>0.3?14:r>0.12?10:r>0.05?8:r>0.02?6:5));const g=malhaTubos(pecas,false,null,()=>0);
// cartões de folhas: só perto de um galho que ficou e fora da área proibida
hash.clear();vivos.forEach((t,ti)=>t.pts.forEach((p,i)=>{if(t.rad[i]>.05)return;const k=hk(p.x,p.y,p.z);let l=hash.get(k);if(!l)hash.set(k,l=[]);l.push(p)}));
const perto=p=>{for(let a=-2;a<=2;a++)for(let b=-2;b<=2;b++)for(let c=-2;c<=2;c++){const l=hash.get(hk(p.x+a*CEL,p.y+b*CEL,p.z+c*CEL));if(l)for(const q of l)if(q.distanceTo(p)<.45)return true}return false};
const pv=new THREE.Vector3(),qv=new THREE.Quaternion(),sv=new THREE.Vector3();
const cart=cartoes.filter(c=>{c.m.decompose(pv,qv,sv);return !proibido(pv,.3)&&perto(pv)});
// folha de Rhizophora simples: oval com a nervura dobrada (6 vértices, 4 triângulos), do pecíolo x=0 até a ponta x=1
const FL=[[0,0,0],[.3,.03,.14],[.7,.02,.12],[1,0,0],[.7,.02,-.12],[.3,.03,-.14]],FT=[[0,1,5],[1,2,4],[1,4,5],[2,3,4]];
const lp=[],ln=[],lc=[],li=[],lt=[];const R=rng32(77),rnd=(a,b)=>a+(b-a)*R();
const e=new THREE.Euler(),q2=new THREE.Quaternion(),mm=new THREE.Matrix4(),mf=new THREE.Matrix4(),v=new THREE.Vector3(),nn=new THREE.Vector3(),nm=new THREE.Matrix3();
const NF=LEVE?5:7;
for(const c of cart){c.m.decompose(pv,qv,sv);const sc=sv.x;
 for(let i=0;i<NF;i++){const a=i/NF*Math.PI*2+rnd(-.3,.3),len=sc*rnd(.26,.34),sobe=rnd(.25,.6);
  e.set(0,-a,sobe,'YZX');q2.setFromEuler(e);
  // cada folha da roseta sai um pouco fora do centro e numa altura própria (nenhuma no mesmo plano da outra)
  const off=new THREE.Vector3(Math.cos(a)*.05*sc,i*.012*sc+.004,Math.sin(a)*.05*sc);
  mf.compose(off,q2,new THREE.Vector3(len,len,len));mm.compose(pv,qv,new THREE.Vector3(1,1,1)).multiply(mf);nm.getNormalMatrix(mm);
  const b=lp.length/3,tom=rnd(.86,1.06);
  for(const f of FL){v.set(f[0],f[1],f[2]).applyMatrix4(mm);lp.push(v.x,v.y,v.z);lc.push(tom,tom,tom);lt.push(c.t)}
  for(const t of FT)li.push(b+t[0],b+t[1],b+t[2])}}
const lg=new THREE.BufferGeometry();lg.setAttribute('position',new THREE.Float32BufferAttribute(lp,3));lg.setAttribute('color',new THREE.Float32BufferAttribute(lc,3));lg.setAttribute('aT',new THREE.Float32BufferAttribute(lt,1));lg.setIndex(li);lg.computeVertexNormals();
// propágulos (só na versão cheia)
let pg=null;if(props.length){const base=geoPropagulo(6),parts=[];for(const m of props){m.decompose(pv,qv,sv);if(proibido(pv,.2)||!perto(pv))continue;const g2=base.clone();g2.applyMatrix4(m);g2.userData.t=m.t;parts.push(g2)}
 if(parts.length){const P2=[],C2=[],I2=[],T2=[];let o=0;for(const p of parts){const a=p.attributes.position.array;for(let i=0;i<a.length;i++)P2.push(a[i]);for(let i=0;i<p.attributes.position.count;i++)C2.push(.9,.9,.9),T2.push(p.userData.t);const ix=p.index.array;for(const k of ix)I2.push(k+o);o+=p.attributes.position.count}
  pg=new THREE.BufferGeometry();pg.setAttribute('position',new THREE.Float32BufferAttribute(P2,3));pg.setAttribute('color',new THREE.Float32BufferAttribute(C2,3));pg.setAttribute('aT',new THREE.Float32BufferAttribute(T2,1));pg.setIndex(I2);pg.computeVertexNormals()}}
// tom: tudo na cor da escultura; o que está longe e perto do chão escurece um pouco, para a figura ler na frente
function tom(geo,gris){const p=geo.attributes.position,c=geo.attributes.color;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i);
  let k=gris?(c.getX(i)+c.getY(i)+c.getZ(i))/3:c.getX(i);const d=Math.hypot(x,z),lon=Math.min(1,Math.max(0,(d-2)/9));k*=0.78-0.38*lon*lon*(3-2*lon);c.setXYZ(i,k,k,k)}}
tom(g,true);tom(lg,false);if(pg)tom(pg,false);
// abaixo da lama: triângulos todos abaixo de y=0 saem; o resto fica preso em y>=0
function corteChao(geo){const p=geo.attributes.position,ix=geo.index.array,keep=[];for(let i=0;i<ix.length;i+=3){if(p.getY(ix[i])<0&&p.getY(ix[i+1])<0&&p.getY(ix[i+2])<0)continue;keep.push(ix[i],ix[i+1],ix[i+2])}
 for(let i=0;i<p.count;i++)if(p.getY(i)<0)p.setY(i,0);geo.setIndex(keep)}
corteChao(g);

// lama: malha radial em volta da figura, mais densa perto dela (tesselação por distância), com relevo de verdade:
// ondulações da maré, poças rasas, montinhos onde as raízes entram na lama e sombra de contato embaixo delas.
// A base da escultura fica plana em y=0. A cor some no fundo da página com a distância (aFade), sem linha de horizonte.
function lama(){const N=LEVE?90:130,M=LEVE?150:240,RM=13,PW=1.9;
 const raiz=[],CL=.5,hr=new Map(),hk2=(x,z)=>Math.floor(x/CL)+','+Math.floor(z/CL);
 for(const t of vivos)for(let i=0;i<t.pts.length;i++){const p=t.pts[i];if(p.y<.6){const e=[p.x,p.z,p.y,t.rad[i]];const k=hk2(p.x,p.z);let l=hr.get(k);if(!l)hr.set(k,l=[]);l.push(e)}}
 for(const [x,z] of [[0.35,-2.35],[1.3,-1.95]]){const k=hk2(x,z);let l=hr.get(k);if(!l)hr.set(k,l=[]);l.push([x,z,0,.045])}
 const RR=rng32(911),ond=[];for(let i=0;i<6;i++)ond.push([RR()*6.283,0.35+RR()*2.2*(i+1),RR()*6.283,0.012/(1+i*.6)]);
 const n=(N+1)*(M+1),pos=new Float32Array(n*3),col=new Float32Array(n*3),uv=new Float32Array(n*2),fade=new Float32Array(n),idx=new Uint32Array(N*M*6);
 for(let i=0;i<=N;i++){const r=RM*Math.pow(i/N,PW);for(let j=0;j<=M;j++){const a=j/M*Math.PI*2,x=Math.cos(a)*r,z=Math.sin(a)*r,v=i*(M+1)+j;
  let h=0;for(const [ang,f,ph,A] of ond)h+=A*Math.sin((x*Math.cos(ang)+z*Math.sin(ang))*f*6.283/2+ph);
  const poca=Math.sin(x*.9+1.3)*Math.sin(z*.8-.4)+.5*Math.sin((x-z)*1.7);if(poca>.9)h-=.018*Math.min(1,(poca-.9)*4);
  let ao=0,mo=0;const ix=Math.floor(x/CL),iz=Math.floor(z/CL);for(let da=-1;da<=1;da++)for(let db=-1;db<=1;db++){const l=hr.get((ix+da)+','+(iz+db));if(!l)continue;for(const [px,pz,py,pr] of l){const d2=(px-x)**2+(pz-z)**2;
   if(py<.08)mo=Math.max(mo,(pr*.9+.02)*Math.exp(-d2/((pr*4+.05)**2)));ao=Math.max(ao,Math.exp(-d2/((pr*3+.12)**2))*(1-py/.6))}}
  const plano=Math.min(1,Math.max(0,(r-.62)/.35));h=(h+mo)*plano;
  pos[v*3]=x;pos[v*3+1]=h;pos[v*3+2]=z;uv[v*2]=x/.7;uv[v*2+1]=z/.7;
  let k=.5*(1-.42*ao)*(poca>.9?.82:1)*(1+h*4);col[v*3]=col[v*3+1]=col[v*3+2]=k;
  const fr=Math.min(1,Math.max(0,(r-4.5)/(RM-4.5)));fade[v]=1-fr*fr*(3-2*fr)}}
 let q=0;for(let i=0;i<N;i++)for(let j=0;j<M;j++){const a=i*(M+1)+j,b=a+1,c=a+M+1,d=c+1;idx[q++]=a;idx[q++]=c;idx[q++]=b;idx[q++]=b;idx[q++]=c;idx[q++]=d}
 const gg=new THREE.BufferGeometry();gg.setAttribute('position',new THREE.BufferAttribute(pos,3));gg.setIndex(new THREE.BufferAttribute(idx,1));gg.computeVertexNormals();
 return {pos,nor:new Float32Array(gg.attributes.normal.array),col,uv,fade,idx,grade:{N,M,RM,PW}}}
const sai=geo=>({pos:new Float32Array(geo.attributes.position.array),nor:new Float32Array((geo.attributes.normal||(geo.computeVertexNormals(),geo.attributes.normal)).array),col:new Float32Array(geo.attributes.color.array),t:new Float32Array(geo.attributes.aT.array),idx:new Uint32Array(geo.index.array)});
return {galhos:sai(g),folhas:sai(lg),propagulos:pg?sai(pg):null,chao:lama()}}
return {gerarMangue};
}
