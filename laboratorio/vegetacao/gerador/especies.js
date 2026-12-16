// Viniverso · Presets. Cada preset é só um conjunto de parâmetros sobre o PADRAO: o motor é o mesmo para árvores,
// cactos, corais, estruturas anatômicas e esculturas. Unidades em metros; cores em RGB linear aproximado (0–1).
// As referências botânicas descrevem o hábito geral da espécie; não são medições de indivíduos.

export const PADRAO = {
  algoritmo: 'colonizacao', seed: 734, altura: 10, alturaFuste: 0.35, raioTronco: 0.22, raioPonta: 0.008, expoenteRaio: 2.4, colo: 0.3,
  troncos: 1, aberturaTroncos: 0.35, inclinacao: 0.05, ramos: 1, profundidade: 6, tortuosidade: 0.25, frequenciaTortuosidade: 0.7, curvatura: 0,
  angulo: 40, distribuicao: 0.5, passoRel: 0.03,
  copa: { forma: 'elipsoide', raio: 0.36, altura: 0.6, lobos: 4 },
  pontos: 1400, influencia: 0.2, morte: 0.035, iteracoes: 180, tropismo: [0, 0.06, 0], jitter: 0.12,
  raizes: [{ tipo: 'superficiais', quantidade: 6, comprimento: 1, espalhamento: 0.6, profundidade: 0.25, subRaizes: 1 }],
  raizesQuantidade: 1, raizesComprimento: 1,
  cipos: { quantidade: 0, espessura: 0.03, folhas: true },
  epifitas: 0,
  folhas: { densidade: 1, distribuicao: 0.3, tamanho: 0.14, aspecto: 0.4, forma: 'oval', cor: [0.15, 0.29, 0.09], variacao: 0.18, dome: 0.6, fototropismo: 0.25 },
  casca: { cor: [0.33, 0.26, 0.2], escalaTextura: 0.6, nervuras: 0 },
  malha: { modo: 'tubos', resolucao: 1, colar: 0.6, suavizacaoSDF: 0.55, alturaRegiaoSDF: 0.12, voxel: 0 },
  lsystem: {
    axioma: 'A(H*0.3, R)', iteracoes: 6, angulo: 32, tropismo: [0, -1, 0], suscetibilidade: 0.08,
    regras: `# árvore genérica: um eixo que se reparte em dois a três ramos por nível
A(l,w) : w > R*0.05 -> F(l,w) /(137.5) [ &(A*0.8+rnd()*15) A(l*0.78,w*0.68) ] /(137.5) [ &(A+rnd()*15) A(l*0.72,w*0.62) ] A(l*0.8,w*0.75)
A(l,w) : w <= R*0.05 -> F(l,w)`,
  },
  weberpenn: {
    niveis: 4, troncoRelativo: 1, forma: 'afunilada', rotacao: 140,
    nivel: [
      { curva: 6, curvaVar: 12, ramos: 0, comprimento: 1, anguloVar: 10 },
      { curva: -25, curvaVar: 35, ramos: 16, comprimento: 0.42, anguloVar: 14 },
      { curva: -15, curvaVar: 40, ramos: 8, comprimento: 0.45, anguloVar: 18 },
      { curva: 0, curvaVar: 40, ramos: 6, comprimento: 0.45, anguloVar: 20 },
    ],
  },
  agua: null,
};

export const ESPECIES = {
  'mangue-vermelho': {
    nome: 'Mangue-vermelho', cientifico: 'Rhizophora mangle', bioma: 'Manguezal',
    nota: 'Rizóforos em arco saindo do tronco e dos galhos baixos até a lama; copa irregular de folhas coriáceas.',
    altura: 8, alturaFuste: 0.42, raioTronco: 0.16, tortuosidade: 0.3, curvatura: -0.1,
    copa: { forma: 'irregular', raio: 0.42, altura: 0.6, lobos: 5 }, pontos: 1300,
    raizes: [{ tipo: 'escora', quantidade: 18, comprimento: 1, altura: 1, dosGalhos: 0.3, bifurcacao: 0.6, espessura: 1 }],
    folhas: { densidade: 1.1, distribuicao: 0.25, tamanho: 0.11, aspecto: 0.42, forma: 'oval', cor: [0.09, 0.22, 0.07], variacao: 0.12, dome: 0.6, fototropismo: 0.35 },
    casca: { cor: [0.36, 0.3, 0.25], corRaiz: [0.4, 0.33, 0.26], escalaTextura: 0.5 },
    malha: { modo: 'tubos', resolucao: 1, colar: 0.7 }, agua: 0.35,
  },
  'mangue-preto': {
    nome: 'Mangue-preto', cientifico: 'Avicennia schaueriana', bioma: 'Manguezal',
    nota: 'Vários fustes, raízes-cabo rasas com centenas de pneumatóforos verticais; folhas lanceoladas acinzentadas.',
    altura: 7, troncos: 2, aberturaTroncos: 0.3, alturaFuste: 0.3, raioTronco: 0.13, tortuosidade: 0.4,
    copa: { forma: 'irregular', raio: 0.45, altura: 0.6, lobos: 4 }, pontos: 1200,
    raizes: [
      { tipo: 'pneumatoforos', quantidade: 10, comprimento: 0.7, densidade: 7, alturaRespiradouro: 0.24, raioRespiradouro: 0.009 },
      { tipo: 'superficiais', quantidade: 4, comprimento: 0.5, profundidade: 0.15, subRaizes: 0 },
    ],
    folhas: { densidade: 1, distribuicao: 0.3, tamanho: 0.09, aspecto: 0.3, forma: 'lanceolada', cor: [0.17, 0.24, 0.13], variacao: 0.12, dome: 0.6 },
    casca: { cor: [0.24, 0.22, 0.2], escalaTextura: 0.5 }, malha: { modo: 'tubos', colar: 0.7 }, agua: 0.12,
  },
  'jurema-preta': {
    nome: 'Jurema-preta', cientifico: 'Mimosa tenuiflora', bioma: 'Caatinga',
    nota: 'Arvoreta de vários fustes tortuosos, copa em guarda-chuva irregular e folhas compostas miúdas; perde as folhas na seca.',
    altura: 5, troncos: 3, aberturaTroncos: 0.42, alturaFuste: 0.28, raioTronco: 0.1, tortuosidade: 0.75, frequenciaTortuosidade: 1.3, angulo: 50,
    copa: { forma: 'guardachuva', raio: 0.55, altura: 0.55 }, pontos: 1100, distribuicao: 0.65,
    raizes: [{ tipo: 'superficiais', quantidade: 5, comprimento: 0.8, profundidade: 0.2, subRaizes: 1 }],
    folhas: { densidade: 0.75, distribuicao: 0.45, tamanho: 0.12, aspecto: 0.36, forma: 'composta', cor: [0.25, 0.33, 0.11], variacao: 0.2, dome: 0.5 },
    casca: { cor: [0.22, 0.16, 0.13], escalaTextura: 0.35 },
    malha: { modo: 'hibrido', colar: 0.7, alturaRegiaoSDF: 0.1, suavizacaoSDF: 0.7 },
  },
  'mandacaru': {
    nome: 'Mandacaru', cientifico: 'Cereus jamacaru', bioma: 'Caatinga',
    nota: 'Cacto colunar em candelabro: braços que saem na horizontal e sobem; seção com costelas.',
    algoritmo: 'lsystem', altura: 6, raioTronco: 0.17, raioPonta: 0.09, tortuosidade: 0.06, ramos: 1, profundidade: 3,
    lsystem: {
      axioma: 'F(H*0.26,R) C(round(3*N+1))', iteracoes: 8, angulo: 30, tropismo: [0, 1, 0], suscetibilidade: 0.06,
      regras: `# candelabro: cada braço sai quase na horizontal e curva para cima
C(n) : n > 0 -> /(127+rnd()*40) [ &(84) F(R*3.6,R*0.82) ^(30) F(R*1.1,R*0.82) ^(30) F(R*1.1,R*0.82) ^(22) F(H*(0.2+rnd()*0.28),R*0.8) ] F(H*(0.04+rnd()*0.05),R*0.97) C(n-1)
C(n) : n <= 0 -> F(H*0.3,R*0.94)`,
    },
    folhas: { densidade: 0 }, raizes: [{ tipo: 'superficiais', quantidade: 3, comprimento: 0.25, profundidade: 0.35, subRaizes: 0 }],
    casca: { cor: [0.38, 0.6, 0.47], corRaiz: [0.33, 0.27, 0.2], escalaTextura: 0.25, nervuras: 7, profundidadeNervura: 0.24 },
    malha: { modo: 'tubos', resolucao: 1.2, colar: 0.25 },
  },
  'jequitiba-rosa': {
    nome: 'Jequitibá-rosa', cientifico: 'Cariniana legalis', bioma: 'Mata Atlântica',
    nota: 'Emergente de fuste longo e reto, sapopemas na base, copa em guarda-chuva acima do dossel; cipós e bromélias.',
    altura: 24, alturaFuste: 0.55, raioTronco: 0.7, tortuosidade: 0.18, angulo: 45, expoenteRaio: 2.3,
    copa: { forma: 'guardachuva', raio: 0.36, altura: 0.5 }, pontos: 2000, distribuicao: 0.6,
    raizes: [{ tipo: 'sapopemas', quantidade: 6, comprimento: 1, altura: 1 }],
    cipos: { quantidade: 4, espessura: 0.05, folhas: true, pendor: 1.4 }, epifitas: 14,
    folhas: { densidade: 1, distribuicao: 0.3, tamanho: 0.2, aspecto: 0.42, forma: 'oval', cor: [0.1, 0.25, 0.08], variacao: 0.15, dome: 0.65 },
    casca: { cor: [0.36, 0.3, 0.25], escalaTextura: 0.9 },
    malha: { modo: 'hibrido', colar: 0.6, alturaRegiaoSDF: 0.1, suavizacaoSDF: 0.6 },
  },
  'figueira-mata-pau': {
    nome: 'Figueira-mata-pau', cientifico: 'Ficus spp.', bioma: 'Mata Atlântica',
    nota: 'Tronco largo com sapopemas baixas e cortinas de raízes aéreas que descem dos galhos; copa larga.',
    altura: 14, alturaFuste: 0.3, raioTronco: 0.55, tortuosidade: 0.35, angulo: 55, curvatura: -0.15,
    copa: { forma: 'guardachuva', raio: 0.58, altura: 0.5 }, pontos: 1800, distribuicao: 0.45,
    raizes: [{ tipo: 'sapopemas', quantidade: 7, comprimento: 0.7, altura: 0.6 }, { tipo: 'pendentes', quantidade: 26, tocam: 0.45, espessura: 1 }],
    folhas: { densidade: 1, distribuicao: 0.3, tamanho: 0.16, aspecto: 0.45, forma: 'oval', cor: [0.12, 0.27, 0.08], variacao: 0.15, dome: 0.65 },
    casca: { cor: [0.42, 0.39, 0.33], escalaTextura: 0.9 },
    malha: { modo: 'hibrido', colar: 0.6, alturaRegiaoSDF: 0.12, suavizacaoSDF: 0.7 },
  },
  'ipe-amarelo': {
    nome: 'Ipê-amarelo', cientifico: 'Handroanthus albus', bioma: 'Mata Atlântica / Cerrado',
    nota: 'Floração na seca, sem folhas: cachos amarelos nas pontas. Gerado pelo modelo recursivo (Weber–Penn).',
    algoritmo: 'weberpenn', altura: 11, alturaFuste: 0.38, raioTronco: 0.26, angulo: 42, tortuosidade: 0.35, curvatura: 0.15,
    weberpenn: { niveis: 4, troncoRelativo: 1, forma: 'hemisferica', rotacao: 140, nivel: [
      { curva: 8, curvaVar: 14, ramos: 0, comprimento: 1, anguloVar: 10 },
      { curva: -18, curvaVar: 30, ramos: 11, comprimento: 0.5, anguloVar: 14 },
      { curva: -10, curvaVar: 40, ramos: 7, comprimento: 0.42, anguloVar: 18 },
      { curva: 0, curvaVar: 40, ramos: 5, comprimento: 0.4, anguloVar: 20 }] },
    folhas: { densidade: 1.4, distribuicao: 0.2, tamanho: 0.1, aspecto: 0.5, forma: 'flor', cor: [0.95, 0.72, 0.06], variacao: 0.1, dome: 0.5, fototropismo: 0.6 },
    casca: { cor: [0.3, 0.26, 0.22] }, malha: { modo: 'tubos', colar: 0.6 },
  },
  'coral-de-fogo': {
    nome: 'Coral-de-fogo', cientifico: 'Millepora alcicornis', bioma: 'Recifes do Nordeste',
    nota: 'Colônia ramificada de pontas rombudas; toda a malha fundida por SDF.',
    altura: 0.6, alturaFuste: 0.06, troncos: 3, aberturaTroncos: 0.9, raioTronco: 0.026, raioPonta: 0.009, expoenteRaio: 2.3,
    copa: { forma: 'cupula', raio: 0.6 }, pontos: 520, influencia: 0.22, morte: 0.065, passoRel: 0.04, tortuosidade: 0.2, jitter: 0.2,
    tropismo: [0, 0.15, 0], raizes: [], folhas: { densidade: 0 },
    casca: { cor: [0.78, 0.55, 0.18], escalaTextura: 0.08 },
    malha: { modo: 'sdf', resolucao: 1, suavizacaoSDF: 0.7 },
  },
  'gorgonia': {
    nome: 'Gorgônia-leque', cientifico: 'Phyllogorgia dilatata', bioma: 'Recifes (endêmica do Brasil)',
    nota: 'Leque plano de ramos finos e densos; colonização num disco fino e fusão volumétrica.',
    altura: 0.8, alturaFuste: 0.08, raioTronco: 0.014, raioPonta: 0.0026, expoenteRaio: 2.8,
    copa: { forma: 'leque', raio: 0.55, base: 0.05 }, pontos: 2600, influencia: 0.1, morte: 0.02, passoRel: 0.016, tortuosidade: 0.15, jitter: 0.08,
    tropismo: [0, 0.03, 0], raizes: [], folhas: { densidade: 0 },
    casca: { cor: [0.42, 0.13, 0.45], escalaTextura: 0.05 },
    malha: { modo: 'sdf', resolucao: 1, suavizacaoSDF: 0.7, voxel: 0.0019, maxVoxels: 3.2e6 },
  },
  'arvore-bronquica': {
    nome: 'Árvore brônquica', cientifico: 'estrutura anatômica (esquemática)', bioma: 'Anatomia',
    nota: 'Bifurcações dicotômicas com a lei de Murray (r³ = r₁³ + r₂³) e giro de 90° por geração; junções fundidas.',
    algoritmo: 'lsystem', altura: 1.2, raioTronco: 0.07, raioPonta: 0.006, tortuosidade: 0.05, curvatura: 0, profundidade: 12,
    lsystem: {
      axioma: 'F(H*0.25,R) A(H*0.16,R*0.85,0)', iteracoes: 9, angulo: 36, tropismo: [0, 1, 0], suscetibilidade: 0,
      regras: `# dicotomia assimétrica: 0,83³ + 0,72³ ≈ 0,95 (lei de Murray) e alternância de plano
A(l,w,g) : w > R*0.06 -> F(l,w) /(90) [ &(A+rnd()*8) A(l*0.84,w*0.83,g+1) ] [ ^(A*1.25+rnd()*8) A(l*0.7,w*0.72,g+1) ]
A(l,w,g) : w <= R*0.06 -> F(l*0.6,w)`,
    },
    raizes: [], folhas: { densidade: 0 },
    casca: { cor: [0.78, 0.42, 0.42], escalaTextura: 0.1 },
    malha: { modo: 'sdf', resolucao: 1, suavizacaoSDF: 0.6 },
  },
  'escultura-biomorfica': {
    nome: 'Escultura biomórfica', cientifico: 'forma autoral', bioma: 'Escultura',
    nota: 'Colonização num toro, fusão volumétrica com raio de concordância grande: ramos que derretem uns nos outros.',
    altura: 2, alturaFuste: 0.08, raioTronco: 0.09, raioPonta: 0.016, expoenteRaio: 2.2, troncos: 2, aberturaTroncos: 0.6,
    copa: { forma: 'toro', raio: 0.5 }, pontos: 700, influencia: 0.2, morte: 0.05, passoRel: 0.035, tortuosidade: 0.4, jitter: 0.25, tropismo: [0, 0, 0],
    raizes: [], folhas: { densidade: 0 },
    casca: { cor: [0.55, 0.38, 0.2], escalaTextura: 0.2 },
    malha: { modo: 'sdf', resolucao: 1, suavizacaoSDF: 1.4 },
  },
  'controle': {
    nome: 'Árvore de controle', cientifico: 'folhosa genérica', bioma: 'Comparação',
    nota: 'Folhosa genérica de 10 m usada para comparar os geradores em condições iguais.',
    altura: 10, raizes: [{ tipo: 'superficiais', quantidade: 6, comprimento: 1, profundidade: 0.25, subRaizes: 1 }],
  },
};

const objeto = v => v && typeof v === 'object' && !Array.isArray(v);
export function mesclar(a, b) {
  const out = { ...a };
  for (const k in b) out[k] = objeto(b[k]) && objeto(a[k]) ? mesclar(a[k], b[k]) : b[k];
  return out;
}

/** Junta PADRAO + preset + ajustes do usuário (controles universais). */
export function completar(especie, ajustes = {}) {
  const preset = ESPECIES[especie] || ESPECIES.controle;
  const op = mesclar(mesclar(PADRAO, preset), ajustes);
  op.passo = op.passo ?? op.passoRel * op.altura;
  op.especie = especie;
  return op;
}
