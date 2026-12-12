# Bancada WebGPU das nuvens da Baía

Experimento **isolado** da cena 2 de *Quatro momentos da vida de Felipe Camarão*. Adapta a [receita vanilla](https://github.com/johnfewell/three-clouds-webgpu/tree/v0.1.0-alpha.10/recipes/vanilla) de `three-clouds-webgpu` `0.1.0-alpha.10` (MIT; [licença](THIRD_PARTY_LICENSE) e [créditos](THIRD_PARTY_NOTICES.md)). Não troca o `WebGLRenderer` do jogo, não altera o oceano e não roda sobre os navios ou malhas reais. A biblioteca pede Three.js **0.187.0** e WebGPU nativo; o jogo continua em Three.js **0.170.0** e WebGL2.

## Referência e parâmetros

O vídeo pessoal `IMG_5825.mov` foi inspecionado apenas como referência, sem cópia de quadros ou uso como textura. Em `0–3 s` aparecem estratocúmulos cinza/lilás grandes, bordas irregulares e luz amarela filtrada por baixo; em `4–8 s`, uma cobertura ampla no alto e grupos menores abaixo de uma abertura clara junto ao horizonte. A bancada começa com `stratocumulusDeck`, sol baixo `Vector3(1,0.12,0.2)`, câmera a 80 m de altitude, inclinação de `0,16 rad` e qualidade `low`. O usuário pode arrastar a câmera e comparar `overcastSheet` e `mixedSky` por `?tipo=...`; `?q=lowEnd` seleciona a qualidade mínima. A troca de formação ou qualidade recarrega o grafo deliberadamente. A iluminação e o terreno são de bancada, **não** uma reprodução da cena 2.

## Reproduzir

Requer Node 24, pnpm 11 e Chrome com WebGPU nativo. Os três tarballs não são versionados no jogo; [prepare-vendor.sh](prepare-vendor.sh) baixa as versões fixadas e verifica SHA-256. Depois:

```sh
sh prepare-vendor.sh
pnpm install --frozen-lockfile
pnpm build
pnpm dev
```

O build em 12/12/2026 passou `tsc --noEmit` e Vite (47 módulos). Saída: **1,628 MB de JavaScript bruto / 445 KB gzip**, mais **2,859 MB** em quatro texturas/volumes (`shape.bin` sozinho: 2,097 MB). O panorama atual do modo `nuvens=4` tem **48.438 bytes** em WebP. Os números de download e build não medem FPS, memória de GPU nem consumo de energia; os cenários também ainda não são equivalentes.

## Primeira verificação

- Chromium local sem WebGPU: o backend WebGL2 é recusado pela biblioteca; a interface mostra a falha, desativa controles e oferece o link para o céu leve. Conferido em 1280 × 720 e celular emulado 390 × 844, sem erro JavaScript da página.
- Chromium local com Dawn/SwiftShader: o navegador expõe um adaptador WebGPU, mas perde o dispositivo ao iniciar o desenho. Um teste **mínimo de limpar uma textura de 16 × 16** também falhou em quatro combinações de flags. Portanto, não atribuí o problema à biblioteca, nem obtive imagem ou medição confiável do modo volumétrico nesta máquina. A interface mostra a perda do dispositivo em vez de afirmar que está renderizando.
- O intervalo entre quadros na interface é a mediana de 60 callbacks após o aquecimento inicial; **não é tempo de GPU**. Uma conclusão de desempenho exige aparelho com GPU física, mesmo brilho, resolução, DPR e cena.

## Próximo loop

No aparelho físico: abrir `?tipo=stratocumulusDeck&q=low`, esperar estabilizar, arrastar do horizonte ao zênite, registrar captura, intervalo entre quadros, temperatura e memória; repetir com `overcastSheet`, `mixedSky` e `q=lowEnd`. Comparar os recortes cinza/lilás, a abertura clara e a luz sob as nuvens com o vídeo, sem publicá-lo. Se a aparência e o custo forem adequados, migrar uma **cópia isolada** da cena 2 para Three.js 0.187/WebGPU e fazer A/B com o panorama no mesmo percurso, navios, oceano e dispositivo. A bancada atual não permite essa comparação de custo integrada.
