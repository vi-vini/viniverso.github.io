# Auditoria de segurança — viniverso.github.io

Última atualização: 29/11/2026. Branch das correções: `seguranca` (a partir de `main` em `c8ebbe3`).
Escopo: este repositório (site publicado no GitHub Pages) e todas as branches remotas: `main`, `normais`, `escultura-visual`, `metaverso`, `lab-gpt`, `gpt/escultura-cav` e `fury-pecas`, além da branch local `leviathan-vc`.
Fora do escopo: o projeto Unity do laboratório (`Metaverso_4`), os artefatos do Claude e as contas do GitHub, WhatsApp e banco.

> Este relatório não declara o site invulnerável. Ausência de evidência não é ausência de falha.

## Estado para retomar o trabalho

| Etapa | Situação |
|---|---|
| Inventário da superfície de ataque | feito |
| Os 14 pontos e a lista complementar | feitos (veja as tabelas) |
| Correções da branch `seguranca` | feitas, incluindo as pedidas pela revisão independente (V7 e ajustes em V6) |
| Teste automático `tests/seguranca.mjs` | passa na `seguranca`; falha na `main` original (controle negativo, seção 5) |
| Revisão independente | feita; achados e o que foi feito com cada um na seção 7 |
| Pendências | seção "Problemas pendentes e riscos residuais" |

Para rodar os testes (na raiz do repositório):

```
npm i -D playwright@1 && npx playwright install chromium
node tests/seguranca.mjs
```

Opcional, sem rede para o CDN: `NPM_LOCAL=/caminho/node_modules`, com `three`, `three-gpu-pathtracer` e `three-mesh-bvh`. `MODELOS=leviathan,fury` escolhe os modelos. O ray tracing é testado no primeiro modelo da lista que tiver o botão (hoje só o Leviathan tem). O teste falha se nenhum modelo da lista tiver o botão.

## 1. Inventário da superfície de ataque

- **Hospedagem:** GitHub Pages (`vi-vini.github.io/viniverso.github.io`). Arquivos estáticos, sem servidor, banco de dados, login ou API própria. O repositório é público, então **tudo o que está nele é publicado**.
- **Página principal (`index.html`):**
  - **Loja:** catálogo fixo no código. O carrinho fica no `localStorage` do visitante e o pedido segue como texto para o WhatsApp (`wa.me`). O pagamento é por Pix, combinado e confirmado à mão.
  - **Contato:** formulário que só abre o WhatsApp, sem envio a servidor.
  - **Visualizador 3D e imersivo:** three.js 0.170.0, three-gpu-pathtracer 0.0.23 e three-mesh-bvh 0.8.3, todos via jsDelivr. Os modelos `.glb.wasm` e o módulo `modelos/fury-efeitos.js` vêm do próprio site.
  - **Página de QR codes (`#qr-codes`):** só dados públicos.
  - **Galeria e gameplay:** vídeos e imagens do próprio site, com link externo para o YouTube.
  - **Entradas controláveis por terceiros:** o `location.hash` (links compartilhados) e o `localStorage` (`cart`, `siteUrl`). A origem `vi-vini.github.io` é compartilhada por todos os sites do GitHub Pages da conta, e por isso `'self'` na CSP também cobre os outros repositórios Pages da conta.
  - **Fontes:** Google Fonts.
- **Jogo (`quatro-momentos/`):** entradas são os parâmetros `?q=` (regex estrita), `?hq=` e `?dbg=` (só testados como verdadeiro ou falso) e o `localStorage` `qm.qual` (só comparado e mostrado por `textContent`). Não usa `innerHTML`. Carrega three.js 0.170.0 do jsDelivr pelo importmap, sem SRI, e o Google Fonts. **Não tem CSP** (R1 e R11).
- **Branch `metaverso`:** página `metaverso/` que carregará uma build WebGL do Unity (ainda sem os arquivos). As mensagens são escritas por `textContent`.
- **Branch `lab-gpt`:** workflow `.github/workflows/bancada-lab.yml`, bancada em Node (`bench/`) e `lab/`.
- **Configuração do GitHub (lida pela API):**
  - repositório público;
  - *secret scanning* e *push protection* ativados;
  - *ruleset* na `main` que proíbe exclusão e *force push* e exige PR, sem ninguém liberado para contornar;
  - Dependabot desativado.

## 2. Os 14 pontos

| # | Ponto | Resultado | Severidade |
|---|---|---|---|
| 01 | Rotas administrativas | NOT APPLICABLE. Não há painel nem rota privada. A página `#qr-codes` só mostra dados públicos. A administração real é a conta do GitHub. | — |
| 02 | IDOR / BOLA | NOT APPLICABLE. Não há recursos por usuário no servidor. | — |
| 03 | Chaves de API | Nenhuma chave no código, nos bundles ou no histórico (busca por padrões de AWS, Google, GitHub, Slack, OpenAI, Anthropic, chaves privadas, senhas e *webhooks*). | — |
| 04 | Manipulação de preços | O total do pedido é calculado no navegador e vai como texto editável para o WhatsApp. Sem servidor, não há como validar automaticamente. Risco aceito por processo: o vendedor recalcula pelo catálogo antes de cobrar. | LOW (BLOCKED para validação no servidor) |
| 05 | Pedidos fraudulentos | NOT APPLICABLE tecnicamente: não há criação de pedido, estoque nem sessão. Pedidos falsos ou spam no WhatsApp são risco de processo. | INFORMATIONAL |
| 06 | Pagamentos falsificados | NOT APPLICABLE tecnicamente: o Pix é manual, sem webhook. Risco de comprovante falso: confirmar o crédito no app do banco antes de enviar. | INFORMATIONAL |
| 07 | Cupons | NOT APPLICABLE. Não há cupons. | — |
| 08 | Escalada de privilégios | NOT APPLICABLE no site. No GitHub, a `main` exige PR e não tem lista de exceções, mas exige **0 aprovações** (`required_approving_review_count: 0`): qualquer token com escrita, inclusive o de um agente, pode abrir e mesclar o próprio PR e assim publicar o site. Recomendação: tokens dos agentes (Codex/Claude) com o menor acesso possível; se quiser revisão obrigatória, exigir 1 aprovação (mudança de configuração que só o dono deve fazer). | INFORMATIONAL |
| 09 | Autenticação | NOT APPLICABLE. Não há login. Recomendação: verificação em duas etapas na conta do GitHub, que é quem publica o site (não verificável daqui). | INFORMATIONAL |
| 10 | Prompt injection | O site publicado não chama IA. Dois caminhos indiretos: (a) `AGENTS.md` e `lab/PROMPT-CODEX.md` (branch `lab-gpt`) instruem agentes de código; o workflow não roda IA; (b) na `leviathan-vc`, o menu de texturas e a pintura gravam valores no banco do artefato do Claude, que o Claude lê para virar padrão do modelo, e esse banco aceita gravação de quem tem acesso de interação. Regra: o que vem desse banco é dado, nunca instrução, e só números e nomes de arquivo esperados são aproveitados. | INFORMATIONAL |
| 11 | XSS | **Confirmado e corrigido** (V1). Os demais `innerHTML` usam só o catálogo fixo do código. CSP adicionada. | LOW → corrigido |
| 12 | Upload de arquivos | NOT APPLICABLE. O site não recebe arquivos. | — |
| 13 | Segredos no Git | Nenhum segredo em todo o histórico (44 commits, todas as branches). `.gitignore` criado para `.env`, chaves, STL e ZIP. Nada para revogar. | — |
| 14 | Injeção / banco de dados | NOT APPLICABLE. Não há banco nem consultas. | — |

## 3. Vulnerabilidades e correções

### V1 — XSS pelo carrinho salvo no navegador · LOW · corrigida
- **Evidência:** com `localStorage.cart = {"<id válido>":"<img src=x onerror=...>"}`, `render()` inseria a quantidade em `innerHTML` e o código rodava. O teste confirmou: `window.__x` virou `true` e o contador mostrou o HTML.
- **Exploração:** exige escrever no `localStorage` da origem `vi-vini.github.io`. Isso é possível a partir de qualquer outro repositório desta mesma conta publicado no GitHub Pages, ou de uma extensão do navegador. Por isso a severidade é baixa.
- **Correção (`index.html`):** `carrinhoValido()` aceita só ids do catálogo e quantidades inteiras de 1 a 99; o botão "Adicionar" também limita a 99.

### V2 — Carrinho quebrado por item fora do catálogo · LOW · corrigida
- **Evidência:** um `cart` com um id que não existe (por exemplo, um produto removido do catálogo) ou um JSON que não é objeto gerava `TypeError` em `render()`, e o carrinho parava de funcionar até o visitante limpar os dados do navegador.
- **Correção:** a mesma validação de V1.

### V3 — Link com hash malformado ou com nome de propriedade · LOW · corrigida
- **Evidência:**
  - `#%E0%A4%A` lançava `URIError: URI malformed` em `route()`.
  - `#modelo-constructor`, `#modelo-__proto__` e `#imerso-toString` abriam o visualizador com a configuração errada e geravam `TypeError`.
- **Correção:** `decodeURIComponent` dentro de `try/catch`, e `modeloDe(id)`, que só aceita chaves próprias de `MODELS`. Esses links agora mostram "Este modelo não existe".

### V4 — WhatsApp aberto sem `noopener` · LOW · corrigida
- **Evidência:** `window.open(url, "_blank")` dava à aba do WhatsApp acesso a `window.opener` (risco de *reverse tabnabbing*).
- **Correção:** `"noopener"` nas duas chamadas (pedido e contato).

### V5 — Biblioteca de QR vinda do CDN sem verificação de integridade · LOW · corrigida
- **Correção:** `qrcode-generator` 1.4.4 (MIT, com cabeçalho de licença preservado) agora é servido de `vendor/qrcode-generator-1.4.4/qrcode.js`, com `integrity` sha384.
- **Origem do arquivo:** é byte a byte o mesmo do `npm pack qrcode-generator@1.4.4` (sha256 conferido pelo revisor), cujo `npm audit` deu 0 vulnerabilidades.
- **Alcance real:** o ganho está em servir o arquivo pelo próprio site. O SRI num arquivo do próprio site ajuda pouco, porque quem altera `vendor/` também altera `index.html`. Se o hash não bater, a página mostra a mensagem genérica de falha de conexão.

### V6 — Sem Content-Security-Policy · LOW · mitigada
- **Correção:** `<meta http-equiv="Content-Security-Policy">` dentro de `<head>`, com:
  - `default-src 'self'`, `object-src 'none'`, `base-uri 'self'`, `form-action 'none'` e `frame-src 'none'`;
  - scripts só do próprio site e de três caminhos do jsDelivr: `npm/three@0.170.0/`, `npm/three-mesh-bvh@0.8.3/` e `npm/three-gpu-pathtracer@0.0.23/` (o mesmo em `connect-src`);
  - imagens e mídia só do próprio site, `data:` e `blob:`;
  - `'wasm-unsafe-eval'` e `'unsafe-eval'` para o decodificador meshopt (WASM). O `'unsafe-eval'` existe só porque Safari 15 e anteriores (iPhone 6s, 7 e SE de 1ª geração) não conhecem `'wasm-unsafe-eval'` e bloqueariam todo o 3D (R9).
  Também foi adicionado `<meta name="referrer" content="strict-origin-when-cross-origin">`, que é o padrão dos navegadores atuais e na prática não muda nada; fica só como declaração explícita.
- **Ajuste depois da revisão:** a primeira versão liberava `https://cdn.jsdelivr.net` inteiro, que serve qualquer pacote do npm e qualquer repositório do GitHub (`/npm/...`, `/gh/...`). Com isso a CSP quase não restringia scripts externos. Agora só os três pacotes passam; o teste confirma que `cdn.jsdelivr.net/gh/...`, outro pacote do npm e outro domínio são bloqueados.
- **Limite:** a política mantém `'unsafe-inline'` para scripts, porque a página tem grandes scripts embutidos e é editada à mão e por agentes. Uma CSP com hash quebraria o site a cada edição. A CSP restringe origens externas, mas não bloqueia um XSS inline; a defesa contra XSS continua sendo não inserir dados externos em `innerHTML`.

### V7 — QR codes podiam apontar para outro site pelo `localStorage.siteUrl` · LOW · corrigida (achada pela revisão independente)
- **Evidência:** a página `#qr-codes` lia `localStorage.siteUrl` sem validar e montava os QR codes com esse endereço. Qualquer página da mesma origem (outro repositório Pages da conta) podia gravar ali um endereço de terceiros, e o dono imprimiria QR codes da exposição levando ao site errado. O endereço aparecia na tela, mas sem destaque. Não era XSS.
- **Correção:** o endereço só é usado se for `https://`; caso contrário os códigos usam o endereço padrão e aparece um aviso. Se for de outro domínio (o recurso de trocar o endereço continua existindo), um aviso em vermelho diz "Atenção: estes QR codes apontam para outro domínio". Endereços inválidos não são gravados.

## 4. Auditoria complementar

| Tema | Resultado |
|---|---|
| OWASP Top 10 | A03 (injeção): V1 corrigida. A05 (configuração): V6. A06 (componentes): `npm audit` com 0 vulnerabilidades nas versões usadas. A08 (integridade): V5 corrigida; three.js continua no CDN sem SRI (R1), mas a CSP agora só aceita os três pacotes fixados. A01, A02, A04, A07, A09 e A10 não se aplicam a um site estático sem dados de usuário. |
| CSRF / SSRF | NOT APPLICABLE: não há servidor. |
| CORS | O GitHub Pages serve os arquivos públicos com CORS aberto. INFORMATIONAL: não há nada privado. |
| Cookies, sessões e tokens | Não há. |
| Cabeçalhos HTTP | O GitHub Pages não permite cabeçalhos próprios. O HTTPS é garantido pelo domínio `github.io`, que está na lista HSTS dos navegadores. `X-Frame-Options` e `frame-ancestors` não funcionam por meta (R2). |
| Configuração de produção | `main` protegida por *ruleset*; *secret scanning* e *push protection* ativados. Dependabot desativado: recomendável ligar (INFORMATIONAL). |
| Permissões de armazenamento | O repositório é público e tudo vai para a web, inclusive os modelos `.glb.wasm` (R3) e as notas internas (`CONTINUACAO-LOJA.md`, sem segredos). O ZIP dos STL originais não está no repositório, como pedia a nota. |
| Dados pessoais / LGPD | O site não coleta dados. Mostra só o telefone e o e-mail do próprio autor. O carrinho fica no navegador do visitante, e o pedido segue pelo WhatsApp por ação do visitante. O Google Fonts recebe o IP de quem visita (R4). |
| Rate limiting / condições de corrida | NOT APPLICABLE. |
| Logs e erros | As mensagens de erro ao visitante são genéricas; nada sensível vai para o console. |
| Cadeia de dependências | Versões fixas no código (three 0.170.0, pathtracer 0.0.23, bvh 0.8.3). O workflow da `lab-gpt` usa `pull_request` (seguro para forks) e permissões mínimas, mas as *actions* estão fixadas por tag e não por hash (R5). Ao mesclar a `lab-gpt`, o `.gitignore` dará conflito (os dois lados criaram o arquivo): manter as linhas dos dois, inclusive `lab-base/`. |
| Branch `metaverso` | Usa `textContent`. Quando a build do Unity entrar, o AppId do Photon ficará público: isso é esperado (é um identificador de cliente), mas permite que outra pessoa consuma a cota de usuários. INFORMATIONAL. |
| Artefatos do Claude (pintura e texturas) | Fora do site. O banco do artefato aceita gravação de quem tem acesso de interação. Hoje os artefatos são privados; se forem compartilhados, convém restringir as regras de escrita. Ao gerar um artefato a partir do `index.html` do site, tirar a meta CSP do site: o artefato tem a própria CSP, e a do site não foi testada com `window.claude` (R10). INFORMATIONAL. |

## 5. Testes executados

- **`tests/seguranca.mjs` na branch `seguranca`:** todos os itens passaram, incluindo:
  - 6 hashes maliciosos e 4 carrinhos envenenados (um deles com a chave `__proto__` de fato gravada no JSON);
  - 3 scripts externos que a CSP precisa bloquear (`cdn.jsdelivr.net/gh/...`, outro pacote do npm, outro domínio);
  - pedido e contato pelo WhatsApp, com `noopener`;
  - QR codes, inclusive com `siteUrl` de outro domínio e com `javascript:` salvo (V7);
  - galeria e gameplay;
  - visualizador do Leviathan e do Fury, com o ray tracing ligado no Leviathan (o Fury não tem ray tracing). A Clara e a escultura anatômica não estão na lista padrão; entram com `MODELOS`;
  - modo imersivo;
  - nenhuma violação de CSP e nenhum erro de script.
- **Ajustes no próprio teste, pedidos pela revisão:** o servidor de teste escuta só em `127.0.0.1`; a checagem de caminho exige o separador de pasta (não serve uma pasta vizinha de nome parecido); o `localStorage` é limpo entre os casos do carrinho.
- **Controle negativo:** a primeira versão do teste, rodada na `main` original, falhou em 13 itens. Doze correspondem a V1 a V4. O 13º é o QR, porque lá a biblioteca vem do CDN, que estava bloqueado no ambiente de teste. Os itens novos (CSP por caminho e V7) foram escritos para falhar sem a correção: os de CSP exigem um evento de violação para o endereço bloqueado, e o de V7 exige o aviso visível.
- **Mesclas:** `seguranca` mescla sem conflito em `leviathan-vc`, `escultura-visual`, `metaverso` e `normais`.
  - O resultado na integração de todas as branches publicadas está na seção 8.
- **Segredos:** busca por regex em todos os commits de todas as branches. O regex foi validado antes com strings falsas de teste.
- **Dependências:** `npm audit` das versões usadas, com 0 vulnerabilidades.
- **Ambiente:** os testes usam Chromium com renderização por software. Não houve teste em iPhone ou Safari reais. Não foi possível conferir daqui se `github.io` está na lista de pré-carga HSTS (o site hstspreload.org não abre neste ambiente).

## 6. Problemas pendentes e riscos residuais

| Id | Item | Severidade | Situação |
|---|---|---|---|
| R1 | three.js, three-gpu-pathtracer e three-mesh-bvh vêm do jsDelivr sem SRI (no site e no `quatro-momentos/`). Se o CDN for comprometido, o código entra no site. | LOW | PENDENTE, e viável: o registro do npm funciona daqui e o teste já serve esses pacotes localmente. O caminho mais seguro é servir os arquivos pelo próprio site, como foi feito com o QR (o que também permite tirar o jsDelivr da CSP). Não foi feito nesta rodada para manter a mudança pequena. `integrity` no importmap exige conferir os bytes servidos pelo jsDelivr, que daqui não abre. |
| R2 | Clickjacking: não há `frame-ancestors` (o GitHub Pages não aceita o cabeçalho e a meta não vale). | LOW | BLOCKED (infraestrutura). Risco baixo: não há ação sensível com um clique. Resolve com um domínio próprio atrás de um CDN que permita cabeçalhos. |
| R3 | Os modelos 3D publicados podem ser baixados por qualquer pessoa. | INFORMATIONAL | Inerente a um visualizador web. Só em parte são versões reduzidas: as texturas do Fury publicadas são 2K (a versão vendida é 4K), mas a malha tem 221.530 triângulos, e `clara-camarao.glb` tem 314.260 triângulos nas mesmas 10 peças de impressão dos STL. Ou seja, não publicar o ZIP dos STL não mantém a geometria imprimível privada. |
| R4 | O Google Fonts recebe o IP dos visitantes (ponto de atenção na LGPD). | INFORMATIONAL | Opcional: servir as fontes pelo próprio site. |
| R5 | *Actions* do workflow da `lab-gpt` fixadas por tag, e não por hash. | LOW | Recomendação: fixar por SHA ao mesclar a `lab-gpt`. |
| R6 | Preço e total do pedido são editáveis pelo cliente (texto no WhatsApp). | LOW | Controle por processo: recalcular pelo catálogo e confirmar o Pix no banco antes de enviar. |
| R7 | CSP com `'unsafe-inline'`. | LOW | Aceito pela manutenção. A regra que vale: dado externo nunca entra em `innerHTML`. |
| R8 | Projeto Unity `Metaverso_4` (outro repositório, no computador do laboratório) não auditado. | — | Fora do escopo desta rodada. |
| R9 | `'unsafe-eval'` na CSP, para o 3D funcionar no Safari 15 e anteriores. | LOW | Aceito: com `'unsafe-inline'` já presente, o ganho de tirar `'unsafe-eval'` seria pequeno, e sem ele o 3D quebraria nesses iPhones. O site não usa `eval`. Não testado em Safari real. |
| R10 | Artefatos do Claude gerados a partir do `index.html` levariam a CSP do site, que não foi testada com `window.claude`. | INFORMATIONAL | Tirar a meta CSP do site ao gerar artefatos. |
| R11 | `quatro-momentos/` sem CSP. | LOW | Sem `innerHTML` nem entrada perigosa encontrada; uma CSP como a da página principal pode ser adicionada depois de testar o jogo inteiro. |

Regra para quem editar o site daqui em diante: `PRODUCTS`, `MODELS` e textos fixos podem ir em `innerHTML`; qualquer valor vindo do `localStorage`, do hash, de formulário ou de rede vai por `textContent` ou passa por validação, como em `carrinhoValido()`.

## 7. Revisão independente

Feita por um revisor separado, que não acompanhou a produção das correções, sobre o commit `f2675b5`. Nenhum achado CRITICAL, HIGH ou MEDIUM. As cinco correções (V1 a V5) foram conferidas como corretas, inclusive:

- `carrinhoValido()` testado com `__proto__` próprio, `1e999`, `"0x10"`, `[7]`, `true`, NaN e 0;
- SRI de fato aplicado: com uma cópia adulterada, o Chromium recusou o arquivo e não gerou QR;
- CSP de fato aplicada (scripts, imagens e conexões a outro domínio bloqueados) e nenhum recurso do site quebrado, inclusive o ray tracing do Leviathan;
- busca de segredos repetida nos 46 commits de todas as branches, sem nada;
- configuração do GitHub conferida pela API.

| # | Achado da revisão | Severidade | O que foi feito |
|---|---|---|---|
| 1 | CSP liberava todo o `cdn.jsdelivr.net` | LOW | Corrigido: só os três pacotes (V6) |
| 2 | QR codes podiam apontar para outro site via `localStorage.siteUrl` | LOW | Corrigido (V7) |
| 3 | Safari 15 e anteriores sem `'wasm-unsafe-eval'`: o 3D quebraria (PLAUSIBLE; confirmado pela documentação do WebKit, não testado em aparelho) | LOW | Corrigido com `'unsafe-eval'` (R9) |
| 4 | R1 não estava de fato BLOCKED | LOW | Relatório corrigido: PENDENTE e viável |
| 5 | Seção 5 dizia que o ray tracing foi testado no Fury e que a Clara foi testada | INFORMATIONAL | Relatório corrigido; o teste agora procura o primeiro modelo com ray tracing e falha se nenhum tiver |
| 6 | `quatro-momentos/` usa jsDelivr e Google Fonts e não tem CSP | INFORMATIONAL | Relatório corrigido (seção 1, R1 e R11) |
| 7 | CSP do site num artefato com `window.claude` não testada | INFORMATIONAL (PLAUSIBLE) | Registrado (R10) |
| 8 | Ponto 10 ignorava o banco do artefato que o Claude lê | INFORMATIONAL | Relatório corrigido |
| 9 | SRI em arquivo do próprio site e meta de referrer valem pouco | INFORMATIONAL | Relatório corrigido (V5 e V6) |
| 10 | `main` exige PR com 0 aprovações | INFORMATIONAL | Registrado no ponto 08; mudar exige o dono |
| 11 | R3 dizia "versões reduzidas" | INFORMATIONAL | Relatório corrigido |
| 12 | Fraquezas do harness de teste | INFORMATIONAL | Corrigidas (seção 5) |
| 13 | Conflito de `.gitignore` ao mesclar a `lab-gpt` | INFORMATIONAL | Registrado na seção 4 |

Não conferido pela revisão: a lista HSTS do `github.io`.

## 8. Integração publicada

Em 29/11/2026, a `main` recebeu, numa branch de integração (`integra`), as branches `normais`, `escultura-visual`, `leviathan-vc` e `seguranca`, sem conflitos. A `metaverso` ficou de fora porque ainda não tem a build do jogo.

No resultado da integração, antes de publicar:

- `tests/seguranca.mjs` com `MODELOS=leviathan,fury,escultura-cav,clara-camarao,felipe-camarao,felipe-clara`: todos os itens passaram, com os 6 visualizadores abrindo, ray tracing no Leviathan, imersivo, nenhuma violação de CSP e nenhum erro de script;
- teste da Pintura (no computador e no iPhone simulados): menu visível e sem erros; fora do artefato do Claude, a pintura avisa que não pode ser guardada;
- teste do jiggle do Fury: sem erros.
